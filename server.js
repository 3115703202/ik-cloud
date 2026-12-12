'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { DatabaseSync } = require('node:sqlite');
const { WebSocketServer } = require('ws');

const ROOT = __dirname;
const PUBLIC = path.join(ROOT, 'public');
const DATA = process.env.DATA_DIR || path.join(ROOT, 'data');
fs.mkdirSync(DATA, { recursive: true });

const PORT = Number(process.env.PORT || process.env.SERVER_PORT || 8787);
const ADMIN_PASSWORD = (() => {
  if (process.env.ADMIN_PASSWORD) return process.env.ADMIN_PASSWORD;
  const f = path.join(DATA, 'admin-password.txt');
  try {
    const old = fs.readFileSync(f, 'utf8').trim();
    if (old) return old;
  } catch (_) {}
  const p = crypto.randomBytes(12).toString('hex');
  fs.writeFileSync(f, p + '\n', { mode: 0o600 });
  console.log('[ik-altare] 未设置 ADMIN_PASSWORD，已生成开发者密码：' + p);
  console.log('[ik-altare] 密码保存在 ' + f);
  return p;
})();

const SECRET = process.env.TOKEN_SECRET || crypto.createHash('sha256')
  .update('ik-altare|' + ADMIN_PASSWORD).digest('hex');

const db = new DatabaseSync(path.join(DATA, 'ik-altare.db'));
db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA synchronous = NORMAL;
  CREATE TABLE IF NOT EXISTS presence (
    id TEXT PRIMARY KEY, last INTEGER NOT NULL, v TEXT, tool TEXT, model TEXT
  );
  CREATE TABLE IF NOT EXISTS events (
    id TEXT NOT NULL, ts INTEGER NOT NULL, day TEXT NOT NULL,
    v TEXT, tool TEXT, ev TEXT NOT NULL, dur INTEGER DEFAULT 0
  );
  CREATE INDEX IF NOT EXISTS idx_events_day ON events(day);
  CREATE INDEX IF NOT EXISTS idx_events_ts ON events(ts);
  CREATE INDEX IF NOT EXISTS idx_events_tool ON events(tool, ev);
  CREATE TABLE IF NOT EXISTS ww_saves (
    hash TEXT PRIMARY KEY, updated INTEGER NOT NULL, size INTEGER NOT NULL, snap TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS online_history (
    ts INTEGER PRIMARY KEY, online INTEGER NOT NULL
  );
`);
db.exec(`DELETE FROM events WHERE ts < ${Date.now() - 90 * 86400000};`);

const ONLINE_WINDOW = 90 * 1000;
const startAt = Date.now();

// ---------------- 基础工具 ----------------
const b64u = (v) => Buffer.from(v).toString('base64url');
function hmac(s) {
  return crypto.createHmac('sha256', SECRET).update(s).digest('base64url');
}
function issueToken(scope, ttlMs) {
  const p = b64u(JSON.stringify({ s: scope, e: Date.now() + ttlMs, r: crypto.randomBytes(6).toString('hex') }));
  return p + '.' + hmac(p);
}
function verifyToken(token, scope) {
  try {
    const [p, sig] = String(token || '').split('.');
    if (!p || !sig) return false;
    const want = hmac(p);
    if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(want))) return false;
    const o = JSON.parse(Buffer.from(p, 'base64url').toString('utf8'));
    return o.s === scope && Number(o.e) > Date.now();
  } catch (_) { return false; }
}
function safeEqual(a, b) {
  const x = Buffer.from(String(a));
  const y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}
function dayKey(ts) {
  const d = new Date(Number(ts) + 8 * 3600000);
  return d.toISOString().slice(0, 10);
}
function daysBack(n) {
  const out = [];
  for (let i = n - 1; i >= 0; i--) out.push(dayKey(Date.now() - i * 86400000));
  return out;
}
function clean(v, max) {
  return String(v == null ? '' : v).replace(/[^\x20-\x7E\u4e00-\u9fa5]/g, '').slice(0, max);
}
const rate = new Map();
function limited(ip, key, max, windowMs) {
  const now = Date.now();
  const k = key + '|' + ip;
  let r = rate.get(k);
  if (!r || r.reset <= now) { r = { n: 0, reset: now + windowMs }; rate.set(k, r); }
  r.n++;
  return r.n > max;
}
setInterval(() => {
  const now = Date.now();
  for (const [k, r] of rate) if (r.reset <= now) rate.delete(k);
}, 60000).unref();

function cors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
}

function sendJson(res, code, obj) {
  cors(res);
  const body = JSON.stringify(obj);
  res.writeHead(code, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Content-Length': Buffer.byteLength(body),
  });
  res.end(body);
}
function sendText(res, code, text, type) {
  const body = Buffer.from(text);
  res.writeHead(code, {
    'Content-Type': type || 'text/plain; charset=utf-8',
    'Cache-Control': 'no-store',
    'Content-Length': body.length,
  });
  res.end(body);
}
function readBody(req, max) {
  return new Promise((resolve, reject) => {
    let n = 0;
    const chunks = [];
    req.on('data', (c) => {
      n += c.length;
      if (n > max) { reject(new Error('body too large')); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => {
      if (!chunks.length) return resolve({});
      try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8'))); }
      catch (e) { reject(new Error('bad json')); }
    });
    req.on('error', reject);
  });
}

// ---------------- 3D 枪战中转 ----------------
const rooms = new Map();
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function newCode() {
  for (let tries = 0; tries < 20; tries++) {
    let s = '';
    const rnd = crypto.randomBytes(6);
    for (let i = 0; i < 6; i++) s += CODE_CHARS[rnd[i] % CODE_CHARS.length];
    if (!rooms.has(s)) return s;
  }
  throw new Error('room code exhausted');
}
function roomView(r) {
  return {
    code: r.code,
    created: r.created,
    host: !!r.host,
    guest: !!r.guest,
    players: (r.host ? 1 : 0) + (r.guest ? 1 : 0),
  };
}
function closeRoom(r, reason) {
  for (const ws of [r.host, r.guest]) {
    if (ws && ws.readyState === 1) {
      try { ws.send(JSON.stringify({ t: 'sys', ev: 'room-closed', reason: reason || '房间已关闭' })); } catch (_) {}
      try { ws.close(1000, 'room closed'); } catch (_) {}
    }
  }
  rooms.delete(r.code);
}
setInterval(() => {
  const now = Date.now();
  for (const r of rooms.values()) {
    if (now - r.lastActive > 2 * 3600000) closeRoom(r, '房间超时');
  }
  const online = db.prepare('SELECT COUNT(*) AS n FROM presence WHERE last >= ?').get(now - ONLINE_WINDOW).n;
  db.prepare('INSERT OR REPLACE INTO online_history(ts, online) VALUES (?, ?)')
    .run(Math.floor(now / 60000) * 60000, online);
  db.exec(`DELETE FROM online_history WHERE ts < ${now - 30 * 86400000}`);
}, 60000).unref();

// ---------------- 静态文件 ----------------
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8', '.md': 'text/plain; charset=utf-8',
};
function serveFile(res, file, noStore) {
  const full = path.resolve(PUBLIC, file);
  if (!full.startsWith(PUBLIC + path.sep)) return sendText(res, 403, 'forbidden');
  fs.readFile(full, (err, buf) => {
    if (err) return sendText(res, 404, 'not found');
    res.writeHead(200, {
      'Content-Type': MIME[path.extname(full)] || 'application/octet-stream',
      'Cache-Control': noStore ? 'no-store' : 'public, max-age=300',
      'Content-Length': buf.length,
    });
    res.end(buf);
  });
}

// ---------------- HTTP 路由 ----------------
const server = http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://localhost');
  const p = u.pathname;
  const ip = (req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();

  if (req.method === 'OPTIONS') { cors(res); res.writeHead(204); return res.end(); }

  try {
    // 登录
    if (p === '/api/auth' && req.method === 'POST') {
      if (limited(ip, 'auth', 8, 10 * 60000)) return sendJson(res, 429, { ok: false, error: '尝试过多，稍后再试' });
      const b = await readBody(req, 8192);
      if (!safeEqual(b.password || '', ADMIN_PASSWORD)) return sendJson(res, 401, { ok: false, error: '密码不对' });
      const token = issueToken('admin', 12 * 3600000);
      const hostToken = issueToken('host', 30 * 86400000);
      res.setHeader('Set-Cookie', `ik_admin=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=43200`);
      return sendJson(res, 200, { ok: true, token, hostToken });
    }

    // 3D 开房（只有开发者密码换来的 host token 可以）
    if (p === '/api/fps/room' && req.method === 'POST') {
      const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
      if (!verifyToken(token, 'host') && !verifyToken(token, 'admin')) {
        return sendJson(res, 401, { ok: false, error: '开发者身份失效，请重新输入密码' });
      }
      if (limited(ip, 'room', 30, 10 * 60000)) return sendJson(res, 429, { ok: false, error: '开房太频繁' });
      const code = newCode();
      const r = { code, created: Date.now(), lastActive: Date.now(), host: null, guest: null };
      rooms.set(code, r);
      return sendJson(res, 200, { ok: true, code, expires: 2 * 3600000 });
    }

    if (p === '/api/fps/join' && req.method === 'POST') {
      if (limited(ip, 'join', 40, 10 * 60000)) return sendJson(res, 429, { ok: false, error: '加入太频繁' });
      const b = await readBody(req, 4096);
      const code = clean(b.code, 8).toUpperCase();
      const r = rooms.get(code);
      if (!r) return sendJson(res, 404, { ok: false, error: '房间不存在或已关闭' });
      if (r.guest) return sendJson(res, 409, { ok: false, error: '房间已满（最多 2 人）' });
      return sendJson(res, 200, { ok: true, code });
    }

    if (p === '/api/fps/room' && req.method === 'GET') {
      const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
      if (!verifyToken(token, 'admin') && !verifyToken(token, 'host')) return sendJson(res, 401, { ok: false });
      const code = clean(u.searchParams.get('code'), 8).toUpperCase();
      const r = rooms.get(code);
      return sendJson(res, 200, r ? { ok: true, room: roomView(r) } : { ok: false, error: '房间不存在' });
    }

    // 在线心跳
    if (p === '/api/ping' && req.method === 'POST') {
      if (limited(ip, 'ping', 120, 10 * 60000)) return sendJson(res, 429, { ok: false });
      const b = await readBody(req, 4096);
      const id = String(b.id || '');
      if (!/^[a-f0-9]{16,64}$/i.test(id)) return sendJson(res, 400, { ok: false });
      const now = Date.now();
      db.prepare(`INSERT INTO presence(id, last, v, tool, model) VALUES(?,?,?,?,?)
        ON CONFLICT(id) DO UPDATE SET last=excluded.last, v=excluded.v, tool=excluded.tool, model=excluded.model`)
        .run(id, now, clean(b.v, 20), clean(b.tool, 24), clean(b.model, 40));
      return sendJson(res, 200, { ok: true, online: db.prepare('SELECT COUNT(*) AS n FROM presence WHERE last >= ?').get(now - ONLINE_WINDOW).n });
    }

    // 工具打开/关闭事件
    if (p === '/api/event' && req.method === 'POST') {
      if (limited(ip, 'event', 120, 10 * 60000)) return sendJson(res, 429, { ok: false });
      const b = await readBody(req, 8192);
      const id = String(b.id || '');
      if (!/^[a-f0-9]{16,64}$/i.test(id)) return sendJson(res, 400, { ok: false });
      const ev = b.ev === 'close' ? 'close' : 'open';
      const ts = Date.now();
      db.prepare('INSERT INTO events(id, ts, day, v, tool, ev, dur) VALUES(?,?,?,?,?,?,?)')
        .run(id, ts, dayKey(ts), clean(b.v, 20), clean(b.tool, 24), ev, Math.max(0, Math.min(86400, Number(b.dur) || 0)));
      db.prepare(`INSERT INTO presence(id, last, v, tool, model) VALUES(?,?,?,?,?)
        ON CONFLICT(id) DO UPDATE SET last=excluded.last, v=excluded.v, tool=excluded.tool`)
        .run(id, ts, clean(b.v, 20), clean(b.tool, 24), '');
      return sendJson(res, 200, { ok: true });
    }

    // 世界大战云存档：客户端持有随机 key，服务端只存 hash
    if (p === '/api/ww/save' && req.method === 'POST') {
      if (limited(ip, 'wwsave', 60, 10 * 60000)) return sendJson(res, 429, { ok: false, error: '保存太频繁' });
      const b = await readBody(req, 4 * 1024 * 1024);
      const key = String(b.key || '');
      if (!/^[A-Za-z0-9_-]{24,80}$/.test(key)) return sendJson(res, 400, { ok: false, error: '存档密钥无效' });
      const snap = JSON.stringify(b.snap);
      if (snap.length > 3 * 1024 * 1024) return sendJson(res, 413, { ok: false, error: '存档太大' });
      const hash = crypto.createHash('sha256').update(key).digest('hex');
      const now = Date.now();
      db.prepare(`INSERT INTO ww_saves(hash, updated, size, snap) VALUES(?,?,?,?)
        ON CONFLICT(hash) DO UPDATE SET updated=excluded.updated, size=excluded.size, snap=excluded.snap`)
        .run(hash, now, snap.length, snap);
      return sendJson(res, 200, { ok: true, updated: now, size: snap.length });
    }

    if (p === '/api/ww/load' && req.method === 'GET') {
      const key = String(u.searchParams.get('key') || '');
      if (!/^[A-Za-z0-9_-]{24,80}$/.test(key)) return sendJson(res, 400, { ok: false, error: '存档密钥无效' });
      const hash = crypto.createHash('sha256').update(key).digest('hex');
      const row = db.prepare('SELECT updated, size, snap FROM ww_saves WHERE hash=?').get(hash);
      if (!row) return sendJson(res, 404, { ok: false, error: '云端还没有存档' });
      try { return sendJson(res, 200, { ok: true, updated: row.updated, size: row.size, snap: JSON.parse(row.snap) }); }
      catch (_) { return sendJson(res, 500, { ok: false, error: '存档损坏' }); }
    }

    if (p === '/api/ww/delete' && req.method === 'POST') {
      const b = await readBody(req, 4096);
      const key = String(b.key || '');
      if (!/^[A-Za-z0-9_-]{24,80}$/.test(key)) return sendJson(res, 400, { ok: false, error: '存档密钥无效' });
      const hash = crypto.createHash('sha256').update(key).digest('hex');
      db.prepare('DELETE FROM ww_saves WHERE hash=?').run(hash);
      return sendJson(res, 200, { ok: true });
    }

    // 后台数据
    if (p === '/api/admin/stats' && req.method === 'GET') {
      const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '') || cookieToken(req);
      if (!verifyToken(token, 'admin')) return sendJson(res, 401, { ok: false, error: '请先登录' });
      return sendJson(res, 200, adminStats());
    }

    if (p.startsWith('/api/admin/room/') && p.endsWith('/close') && req.method === 'POST') {
      const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
      if (!verifyToken(token, 'admin')) return sendJson(res, 401, { ok: false });
      const code = clean(p.split('/')[4], 8).toUpperCase();
      const r = rooms.get(code);
      if (!r) return sendJson(res, 404, { ok: false, error: '房间不存在' });
      closeRoom(r, '开发者关闭');
      return sendJson(res, 200, { ok: true });
    }

    // 页面
    if (p === '/admin' || p === '/admin/') return serveFile(res, 'admin.html', true);
    if (p === '/fps' || p === '/fps/') return serveFile(res, 'fps3d.html', true);
    if (p === '/ww' || p === '/ww/') return serveFile(res, 'worldwar.html', true);
    if (p === '/') return serveFile(res, 'index.html', false);
    if (p === '/health') return sendJson(res, 200, { ok: true, uptime: Date.now() - startAt, rooms: rooms.size });
    return serveFile(res, p.replace(/^\//, ''), false);
  } catch (e) {
    return sendJson(res, 400, { ok: false, error: e.message || '请求失败' });
  }
});

function cookieToken(req) {
  const c = req.headers.cookie || '';
  const m = c.match(/ik_admin=([^;]+)/);
  return m ? decodeURIComponent(m[1]) : '';
}

function adminStats() {
  const now = Date.now();
  const online = db.prepare('SELECT COUNT(*) AS n FROM presence WHERE last >= ?').get(now - ONLINE_WINDOW).n;
  const list = db.prepare('SELECT id, last, v, tool FROM presence WHERE last >= ? ORDER BY last DESC LIMIT 60')
    .all(now - ONLINE_WINDOW).map((x) => ({ id: x.id.slice(0, 6) + '…', last: x.last, v: x.v, tool: x.tool }));
  const today = dayKey(now);
  const dau = db.prepare("SELECT COUNT(DISTINCT id) AS n FROM events WHERE day=? AND ev='open'").get(today).n;
  const weekStart = dayKey(now - 6 * 86400000);
  const wau = db.prepare("SELECT COUNT(DISTINCT id) AS n FROM events WHERE day>=? AND ev='open'").get(weekStart).n;
  const tools = db.prepare(`SELECT tool, COUNT(DISTINCT id) AS users, COUNT(*) AS opens
    FROM events WHERE day>=? AND ev='open' AND tool<>'' GROUP BY tool ORDER BY users DESC, opens DESC LIMIT 20`)
    .all(weekStart);
  const versions = db.prepare(`SELECT v, COUNT(DISTINCT id) AS users FROM events
    WHERE day>=? AND ev='open' AND v<>'' GROUP BY v ORDER BY users DESC LIMIT 10`).all(weekStart);
  const daily = daysBack(7).map((d) => ({
    day: d,
    users: db.prepare("SELECT COUNT(DISTINCT id) AS n FROM events WHERE day=? AND ev='open'").get(d).n,
  }));
  const history = db.prepare('SELECT ts, online FROM online_history WHERE ts>=? ORDER BY ts').all(now - 24 * 3600000);
  const ww = db.prepare('SELECT COUNT(*) AS n, COALESCE(SUM(size),0) AS bytes FROM ww_saves').get();
  return {
    ok: true,
    now,
    cards: { online, dau, wau, rooms: rooms.size, wwSaves: ww.n, wwBytes: ww.bytes },
    onlineList: list,
    tools,
    versions,
    daily,
    history,
    rooms: [...rooms.values()].map(roomView),
    uptime: now - startAt,
  };
}

// ---------------- WebSocket ----------------
const wss = new WebSocketServer({ noServer: true });
server.on('upgrade', (req, socket, head) => {
  const u = new URL(req.url, 'http://localhost');
  if (u.pathname !== '/fps/ws') { socket.destroy(); return; }
  wss.handleUpgrade(req, socket, head, (ws) => wss.emit('connection', ws, req, u));
});

wss.on('connection', (ws, req, u) => {
  const code = clean(u.searchParams.get('code'), 8).toUpperCase();
  const role = u.searchParams.get('role') === 'guest' ? 'guest' : 'host';
  const r = rooms.get(code);
  if (!r) { ws.close(4004, 'room not found'); return; }
  if (role === 'host' && r.host) { ws.close(4009, 'host already connected'); return; }
  if (role === 'guest' && r.guest) { ws.close(4009, 'room full'); return; }

  ws.isAlive = true;
  ws.role = role;
  ws.code = code;
  ws.authed = role === 'guest';
  ws.on('pong', () => { ws.isAlive = true; });

  if (role === 'host') r.host = ws; else r.guest = ws;
  r.lastActive = Date.now();

  const send = (o) => { try { if (ws.readyState === 1) ws.send(JSON.stringify(o)); } catch (_) {} };
  send({ t: 'sys', ev: 'connected', role, code });
  if (r.host && r.guest) {
    send({ t: 'sys', ev: 'peer', role: 'guest' });
    try { r.host.send(JSON.stringify({ t: 'sys', ev: 'peer', role: 'host' })); } catch (_) {}
  } else {
    send({ t: 'sys', ev: 'waiting' });
    const other = role === 'host' ? r.guest : r.host;
    if (other) { try { other.send(JSON.stringify({ t: 'sys', ev: 'peer', role })); } catch (_) {} }
  }

  ws.on('message', (raw) => {
    if (raw.length > 8192) { ws.close(4008, 'message too large'); return; }
    let m;
    try { m = JSON.parse(raw.toString('utf8')); } catch (_) { return; }
    if (!m || !m.t) return;
    r.lastActive = Date.now();

    if (m.t === 'auth') {
      if (role !== 'host') return;
      if (!verifyToken(String(m.token || ''), 'host') && !verifyToken(String(m.token || ''), 'admin')) {
        send({ t: 'sys', ev: 'error', reason: '开发者身份失效，请重新输入密码' });
        ws.close(4003, 'auth failed');
        return;
      }
      ws.authed = true;
      send({ t: 'sys', ev: 'authed' });
      return;
    }
    if (!ws.authed) { send({ t: 'sys', ev: 'error', reason: '未授权' }); return; }

    const peer = role === 'host' ? r.guest : r.host;
    if (peer && peer.readyState === 1) {
      try { peer.send(JSON.stringify(m)); } catch (_) {}
    }
  });

  ws.on('close', () => {
    r.lastActive = Date.now();
    if (role === 'host') {
      r.host = null;
      closeRoom(r, '房主已离开');
    } else {
      r.guest = null;
      if (r.host && r.host.readyState === 1) {
        try { r.host.send(JSON.stringify({ t: 'sys', ev: 'peer-left' })); } catch (_) {}
      }
    }
  });
});

setInterval(() => {
  for (const ws of wss.clients) {
    if (!ws.isAlive) { try { ws.terminate(); } catch (_) {} continue; }
    ws.isAlive = false;
    try { ws.ping(); } catch (_) {}
  }
}, 30000).unref();

server.listen(PORT, () => {
  console.log(`[ik-altare] listening on ${PORT}`);
  console.log('[ik-altare] /fps  /ww  /admin');
});
