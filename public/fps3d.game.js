
(function(){
'use strict';

var scene, camera, renderer, clock;
var walls = [], enemies = [], teammates = [], enemyBullets = [], tracers = [];
var MAP_HALF = 44, MAP_LIMIT = MAP_HALF - 0.95;
var yaw = 0, pitch = 0;
var moveF = 0, moveR = 0;          // 前后 / 左右，范围 -1..1
var running = false, dead = false;

var BODY_DMG = 42, HEAD_MULT = 2.5, MATCH_TARGET = 20;
var MODE = 'arena', LAN_TARGET = 10, LAN_PORT = 45873, LAN_SPAWN = 8;
var allyScore = 0, enemyScore = 0, matchEnded = false, playerRespawnTimer = null, invulnT = 0;
var HP_MAX = 100, hp = HP_MAX, kills = 0, shots = 0, hitsCount = 0;
var score = 0, pickups = [], keys = {}, reloadTimeout = null, pointerLocked = false;
var AMMO_MAX = 30, ammo = AMMO_MAX, reloading = false;
var wave = 1, waveKills = 0;
var lanRole = null, lanManualClose = false, lanConnected = false, lanStatus = 'idle', lanPeer = '', lanRemote = null, lanKills = 0, lanDeaths = 0, lanSendAcc = 0, lanPollAcc = 0, lanRespawnTimer = null, lanStarted = false;
var CLOUD = { ws: null, code: '', role: '', connected: false, peer: false, hostToken: '', base: '', manualClose: false, retryTimer: null };
var jumpY = 0, jumpV = 0, jumpCd = 0, crouched = false, eyeH = 1.7;
var _botBulletGeo = null, _botBulletMatAlly = null, _botBulletMatEnemy = null;

var gunGroup, muzzleFlash, muzzleLight, recoil = 0;
var firing = false, lastShot = 0, paused = false, shake = 0, combo = 0, comboT = 0, sens = 1.0;
var adsOn = false, ads = 0;   // 开镜：FOV 收窄 + 灵敏度/后坐力下降
var reloadT = 0, headshots = 0;
var viewKickX = 0, viewKickY = 0; // 枪口上跳/横向抖动，射击后自然回正
var burstN = 0, lastShotPrev = 0;   // 连发计数，用于后坐力递减
var moveFS = 0, moveRS = 0;         // 平滑后的移动输入
var landPunch = 0;                  // 落地镜头下沉
var spawnTimers = [], corpses = [], particles = [], quality = 1;
var muzzleTimeout = null;
var GUN_BASE_Y = -0.19, GUN_BASE_Z = -0.62;
var audioCtx = null;
var radarCv = null, radarCtx = null;
var enemyNearDamageAcc = 0, fpsAcc = 0, fpsN = 0, radarAcc = 0;
// 复用向量/射线，避免每帧给 GC 造垃圾
var _vFwd = new THREE.Vector3(), _vRight = new THREE.Vector3(), _vPos = new THREE.Vector3();
var _vEnemy = new THREE.Vector3(), _vPrev = new THREE.Vector3(), _vFrom = new THREE.Vector3();
var _vTo = new THREE.Vector3(), _vDir = new THREE.Vector3();
var _raySee = new THREE.Raycaster(), _rayBullet = new THREE.Raycaster();
var _targetPos = new THREE.Vector3(), _targetObj = null, _targetDist = 0, _targetKind = 0;

// ---------- 音效（纯 WebAudio 合成，无外部文件） ----------
function initAudio(){
  if (audioCtx){
    try { if (audioCtx.state === 'suspended') audioCtx.resume(); } catch(e){}
    return;
  }
  try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch(e){ audioCtx = null; }
  try { if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume(); } catch(e){}
}
function sfxShot(){
  if(!audioCtx) return;
  var t = audioCtx.currentTime;
  var buf = audioCtx.createBuffer(1, 200, audioCtx.sampleRate);
  var d = buf.getChannelData(0);
  for (var i=0;i<200;i++) d[i] = (Math.random()*2-1) * (1 - i/200);
  var src = audioCtx.createBufferSource(); src.buffer = buf;
  var g = audioCtx.createGain(); g.gain.setValueAtTime(0.9, t);
  g.gain.exponentialRampToValueAtTime(0.01, t+0.12);
  var lp = audioCtx.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=1600;
  src.connect(lp); lp.connect(g); g.connect(audioCtx.destination); src.start(t);
  var osc = audioCtx.createOscillator(); osc.type='sine';
  osc.frequency.setValueAtTime(220, t); osc.frequency.exponentialRampToValueAtTime(70, t+0.1);
  var og = audioCtx.createGain(); og.gain.setValueAtTime(0.35, t);
  og.gain.exponentialRampToValueAtTime(0.01, t+0.1);
  osc.connect(og); og.connect(audioCtx.destination); osc.start(t); osc.stop(t+0.12);
}
function sfxHit(){
  if(!audioCtx) return;
  var t = audioCtx.currentTime;
  var osc = audioCtx.createOscillator(); osc.type='square';
  osc.frequency.setValueAtTime(880, t); osc.frequency.exponentialRampToValueAtTime(1320, t+0.06);
  var g = audioCtx.createGain(); g.gain.setValueAtTime(0.18, t);
  g.gain.exponentialRampToValueAtTime(0.01, t+0.08);
  osc.connect(g); g.connect(audioCtx.destination); osc.start(t); osc.stop(t+0.09);
}
function sfxHurt(){
  if(!audioCtx) return;
  var t = audioCtx.currentTime;
  var osc = audioCtx.createOscillator(); osc.type='sawtooth';
  osc.frequency.setValueAtTime(180, t); osc.frequency.exponentialRampToValueAtTime(60, t+0.22);
  var g = audioCtx.createGain(); g.gain.setValueAtTime(0.3, t);
  g.gain.exponentialRampToValueAtTime(0.01, t+0.24);
  osc.connect(g); g.connect(audioCtx.destination); osc.start(t); osc.stop(t+0.25);
}
function sfxReload(){
  if(!audioCtx) return;
  var t = audioCtx.currentTime;
  [0, 0.18].forEach(function(off){
    var osc = audioCtx.createOscillator(); osc.type='triangle';
    osc.frequency.setValueAtTime(320, t+off);
    var g = audioCtx.createGain(); g.gain.setValueAtTime(0.22, t+off);
    g.gain.exponentialRampToValueAtTime(0.01, t+off+0.1);
    osc.connect(g); g.connect(audioCtx.destination); osc.start(t+off); osc.stop(t+off+0.12);
  });
}

// ---------- 场景 ----------
function init(){
  scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xaecddd, 30, 105);
  scene.background = makeSkyTexture();

  camera = new THREE.PerspectiveCamera(75, innerWidth/innerHeight, 0.05, 200);
  camera.rotation.order = 'YXZ';
  camera.position.set(0, 1.7, 0);

  var dpr = devicePixelRatio || 1;
  try {
    // 高 DPR 手机本身像素够密，关闭 MSAA 省填充率；桌面/低 DPR 仍开抗锯齿
    renderer = new THREE.WebGLRenderer({antialias:dpr < 2.0, powerPreference:'high-performance'});
  } catch (err) {
    var startEl = document.getElementById('start');
    if (startEl) {
      startEl.innerHTML = '<div style="max-width:560px;padding:26px;border-radius:18px;background:rgba(10,18,28,.9);border:1px solid rgba(255,110,110,.55);color:#ffd6d6;line-height:1.8;font-size:16px">此设备的 WebView 未开启 WebGL，3D 枪战无法渲染。<br>请在系统设置中开启硬件加速，或更新 Android System WebView 后重试。</div>';
    }
    return false;
  }
  // 按设备内存/核心数先给一档上限，低端机不硬撑 1.75
  var prCap = 1.75;
  try {
    var devMem = navigator.deviceMemory || 4;
    var cores = navigator.hardwareConcurrency || 4;
    if (devMem <= 3 || cores <= 4) prCap = 1.3;
    else if (devMem <= 4 || cores <= 6) prCap = 1.55;
  } catch(e) {}
  window.__PR_CAP = prCap;
  renderer.setPixelRatio(Math.min(dpr, prCap));
  renderer.setSize(innerWidth, innerHeight);
  renderer.shadowMap.enabled = false;
  document.body.insertBefore(renderer.domElement, document.body.firstChild);
  // WebGL 上下文被系统回收时给出明确提示，不留下黑屏
  renderer.domElement.addEventListener('webglcontextlost', function(ev){
    try { ev.preventDefault(); } catch(e){}
    var se = document.getElementById('start');
    if (se){
      se.style.display = 'flex';
      se.innerHTML = '<div style="max-width:560px;padding:26px;border-radius:18px;background:rgba(10,18,28,.9);border:1px solid rgba(255,110,110,.55);color:#ffd6d6;line-height:1.8;font-size:16px">3D 渲染被系统中断（WebGL 上下文丢失）。<br>退出重进 3D 枪战即可恢复，已保存的最高纪录不会丢。</div>';
    }
  }, false);
  renderer.domElement.addEventListener('webglcontextrestored', function(){
    try {
      var se2 = document.getElementById('start');
      if (se2) se2.style.display = 'none';
      if (hemiRef) hemiRef.intensity = 0.85;
      renderer.setSize(innerWidth, innerHeight);
      bgHidden = false;
      var st0 = document.getElementById('start') && document.getElementById('start').style.display === 'none';
      if (!running && !st0) { if (se2) se2.style.display = 'flex'; }
      renderer.render(scene, camera);
      banner('画面已恢复', '#86efac');
    } catch(e){}
  }, false);

  clock = new THREE.Clock();
  radarCv = document.getElementById('radar');
  if (radarCv) { radarCv.width = 192; radarCv.height = 192; radarCtx = radarCv.getContext('2d'); }

  hemiRef = new THREE.HemisphereLight(0xbfe3ff, 0x3a4a35, 0.85);
  scene.add(hemiRef);
  sunRef = new THREE.DirectionalLight(0xfff1d0, 0.85);
  sunRef.position.set(28, 46, 18);
  scene.add(sunRef);

  buildGround();
  buildArena();
  buildWalls();
  buildGun();
  buildFarScenery();

  setupControls();
  addEventListener('resize', onResize);
  requestAnimationFrame(loop);
  return true;
}

function makeSkyTexture(){
  var c = document.createElement('canvas');
  c.width = 4; c.height = 256;
  var ctx = c.getContext('2d');
  var g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0.00, '#3f7cb8');
  g.addColorStop(0.45, '#7bb0d8');
  g.addColorStop(0.78, '#bcd8e6');
  g.addColorStop(1.00, '#dce8ea');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 4, 256);
  var tex = new THREE.CanvasTexture(c);
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  return tex;
}

function buildGround(){
  var g = new THREE.Mesh(
    new THREE.PlaneGeometry(220, 220),
    new THREE.MeshLambertMaterial({color:0x55694a})
  );
  g.rotation.x = -Math.PI/2;
  scene.add(g);

  // 地砖纹理感：撒一批深色方块，色差克制
  var mat1 = new THREE.MeshLambertMaterial({color:0x51654a});
  var mat2 = new THREE.MeshLambertMaterial({color:0x576b4e});
  var geo = new THREE.PlaneGeometry(7, 7);
  for (var i=0;i<110;i++){
    var p = new THREE.Mesh(geo, Math.random()>0.5?mat1:mat2);
    p.rotation.x = -Math.PI/2;
    p.position.set(Math.floor((Math.random()-0.5)*18)*7, 0.008, Math.floor((Math.random()-0.5)*18)*7);
    scene.add(p);
  }
}

function makeArenaGridTexture(){
  var c = document.createElement('canvas'); c.width = 128; c.height = 128;
  var ctx = c.getContext('2d');
  ctx.fillStyle = 'rgba(12,20,18,.24)'; ctx.fillRect(0,0,128,128);
  ctx.strokeStyle = 'rgba(148,163,184,.24)'; ctx.lineWidth = 2;
  ctx.strokeRect(1,1,126,126);
  ctx.strokeStyle = 'rgba(148,163,184,.10)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(64,0); ctx.lineTo(64,128); ctx.moveTo(0,64); ctx.lineTo(128,64); ctx.stroke();
  var tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(11,11);
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  return tex;
}

function buildArena(){
  // 竞技场地面：外圈保留草地，内圈是带网格的硬化地面
  var floor = new THREE.Mesh(
    new THREE.PlaneGeometry(MAP_HALF*2, MAP_HALF*2),
    new THREE.MeshLambertMaterial({color:0x35443a})
  );
  floor.rotation.x = -Math.PI/2;
  floor.position.y = 0.012;
  scene.add(floor);

  var grid = new THREE.Mesh(
    new THREE.PlaneGeometry(MAP_HALF*2, MAP_HALF*2),
    new THREE.MeshBasicMaterial({map:makeArenaGridTexture(), transparent:true, opacity:0.9, depthWrite:false})
  );
  grid.rotation.x = -Math.PI/2;
  grid.position.y = 0.022;
  scene.add(grid);

  // 中心出生广场：环形标线 + 弱化的 5V5 地标
  var ring = new THREE.Mesh(
    new THREE.RingGeometry(7.3, 7.7, 64),
    new THREE.MeshBasicMaterial({color:0x38bdf8, transparent:true, opacity:0.38, depthWrite:false, side:THREE.DoubleSide})
  );
  ring.rotation.x = -Math.PI/2;
  ring.position.y = 0.032;
  scene.add(ring);

  var markCv = document.createElement('canvas'); markCv.width = 512; markCv.height = 256;
  var markCtx = markCv.getContext('2d');
  markCtx.clearRect(0,0,512,256);
  markCtx.fillStyle = 'rgba(125,211,252,.30)';
  markCtx.font = '900 118px system-ui,-apple-system,sans-serif';
  markCtx.textAlign = 'center'; markCtx.textBaseline = 'middle';
  markCtx.fillText('5 V 5', 256, 128);
  var markTex = new THREE.CanvasTexture(markCv);
  var mark = new THREE.Mesh(
    new THREE.PlaneGeometry(12, 6),
    new THREE.MeshBasicMaterial({map:markTex, transparent:true, opacity:0.9, depthWrite:false})
  );
  mark.rotation.x = -Math.PI/2;
  mark.position.y = 0.034;
  scene.add(mark);

  // 四边实体边界墙：统一进入 walls，玩家、AI、子弹和视线全部会被挡住
  var wallMat = new THREE.MeshLambertMaterial({color:0x3b4a58});
  var topMat = new THREE.MeshBasicMaterial({color:0xf59e0b});
  var sideMat = new THREE.MeshLambertMaterial({color:0x26323d});
  var span = MAP_HALF*2 + 1.6;
  var wallsDef = [
    [0, -MAP_HALF, span, 2.25, 0.8],
    [0,  MAP_HALF, span, 2.25, 0.8],
    [-MAP_HALF, 0, 0.8, 2.25, span],
    [ MAP_HALF, 0, 0.8, 2.25, span]
  ];
  for (var i=0;i<wallsDef.length;i++){
    var d = wallsDef[i];
    addWall(d[0], d[1], d[2], d[3], d[4], 0, wallMat);
    var cap = new THREE.Mesh(new THREE.BoxGeometry(d[2]+0.04, 0.08, d[4]+0.04), topMat);
    cap.position.set(d[0], 2.27, d[1]);
    scene.add(cap);
    var base = new THREE.Mesh(new THREE.BoxGeometry(d[2]+0.16, 0.16, d[4]+0.16), sideMat);
    base.position.set(d[0], 0.08, d[1]);
    scene.add(base);
  }

  // 边界灯柱，给远处一个可读的轮廓，也提示这里是地图尽头
  var lampGeo = new THREE.BoxGeometry(0.18, 0.72, 0.18);
  var lampMat = new THREE.MeshBasicMaterial({color:0xfbbf24});
  for (var n=-5;n<=5;n++){
    var p = n*8;
    if (Math.abs(p) > MAP_HALF-1) continue;
    for (var side=0;side<2;side++){
      var lz = side === 0 ? -MAP_HALF+0.02 : MAP_HALF-0.02;
      var l1 = new THREE.Mesh(lampGeo, lampMat); l1.position.set(p, 2.67, lz); scene.add(l1);
      var l2 = new THREE.Mesh(lampGeo, lampMat); l2.position.set(lz, 2.67, p); scene.add(l2);
    }
  }
}

function buildWalls(){
  var matA = new THREE.MeshLambertMaterial({color:0x8b7d68});
  var matB = new THREE.MeshLambertMaterial({color:0x6f6a5e});
  var matC = new THREE.MeshLambertMaterial({color:0x9a8b74});

  // 对称布置：中心出生区留空，内圈四向矮墙，中圈集装箱，外圈残墙
  var layout = [
    [10,-10,5.0,2.6,1.3,0.35], [-10,10,5.0,2.6,1.3,-0.35],
    [10,10,1.3,2.6,5.0,-0.35], [-10,-10,1.3,2.6,5.0,0.35],
    [-24,-16,2.6,2.3,7.2,0.25], [24,16,2.6,2.3,7.2,0.25],
    [24,-18,2.6,2.3,7.2,-0.20], [-24,18,2.6,2.3,7.2,-0.20],
    [0,-31,8.0,3.0,2.0,0], [0,31,8.0,3.0,2.0,0],
    [-31,0,2.0,3.0,8.0,0], [31,0,2.0,3.0,8.0,0],
    [-29,9,3.0,2.4,5.0,0.30], [29,-9,3.0,2.4,5.0,-0.30],
    [9,29,5.0,2.4,3.0,0.20], [-9,-29,5.0,2.4,3.0,-0.20],
    [18,6,1.6,1.5,1.6,0.12], [-18,-6,1.6,1.5,1.6,-0.12],
    [6,18,1.6,1.5,1.6,-0.10], [-6,-18,1.6,1.5,1.6,0.10]
  ];
  for (var i=0;i<layout.length;i++){
    var L = layout[i];
    addWall(L[0], L[1], L[2], L[3], L[4], L[5], [matA,matB,matC][i%3]);
  }
}

function addWall(x, z, w, h, d, rotY, mat){
  var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, h/2, z);
  m.rotation.y = rotY;
  scene.add(m);
  // 只算一次 AABB，供碰撞使用
  m.updateMatrixWorld(true);
  var box = new THREE.Box3().setFromObject(m);
  m.userData.aabb = box;
  walls.push(m);
  return m;
}

function buildFarScenery(){
  // 远景只保留树线，山体交给雾色
  var treeMat = new THREE.MeshLambertMaterial({color:0x2f4a2c});
  var trunkMat = new THREE.MeshLambertMaterial({color:0x4a3728});
  for (var i=0;i<64;i++){
    var a = Math.random()*Math.PI*2;
    var r = 46 + Math.random()*38;
    var x = Math.cos(a)*r, z = Math.sin(a)*r;
    var th = 3 + Math.random()*3.5;
    var trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22,0.3,th,6), trunkMat);
    trunk.position.set(x, th/2, z);
    scene.add(trunk);
    var crown = new THREE.Mesh(new THREE.ConeGeometry(1.5 + Math.random()*0.8, 3.0 + Math.random()*2.0, 7), treeMat);
    crown.position.set(x, th + 1.4, z);
    scene.add(crown);
  }
}

// ---------- 枪械视图模型 ----------
function buildGun(){
  gunGroup = new THREE.Group();
  gunGroup.position.set(0.22, -0.19, -0.62);
  gunGroup.rotation.y = 0.30;
  gunGroup.scale.setScalar(0.62);
  camera.add(gunGroup);
  scene.add(camera);

  var bodyMat  = new THREE.MeshPhongMaterial({color:0x4c535d, shininess:30, specular:0x9aa4b0});
  var darkMat  = new THREE.MeshPhongMaterial({color:0x1c2025, shininess:16, specular:0x4e5761});
  var metalMat = new THREE.MeshPhongMaterial({color:0xb3bcc7, shininess:120, specular:0xffffff});
  var skinMat  = new THREE.MeshPhongMaterial({color:0xd8a87d, shininess:12, specular:0x8d7358});

  // 机匣
  var body = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.085, 0.36), bodyMat);
  body.position.set(0, 0, 0.04);
  gunGroup.add(body);

  // 上导轨
  var rail = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.014, 0.30), darkMat);
  rail.position.set(0, 0.048, 0.02);
  gunGroup.add(rail);

  // 枪管
  var barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.0125, 0.0135, 0.34, 10), metalMat);
  barrel.rotation.x = Math.PI/2;
  barrel.position.set(0, 0.008, -0.30);
  gunGroup.add(barrel);
  gunGroup.userData.barrel = barrel;

  // 护木
  var handguard = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.046, 0.24), darkMat);
  handguard.position.set(0, 0.004, -0.15);
  gunGroup.add(handguard);

  // 弹匣
  var mag = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.15, 0.058), darkMat);
  mag.position.set(0, -0.095, 0.0);
  mag.rotation.x = -0.12;
  gunGroup.add(mag);

  // 握把
  var grip = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.125, 0.052), darkMat);
  grip.position.set(0, -0.075, 0.15);
  grip.rotation.x = 0.30;
  gunGroup.add(grip);

  // 枪托
  var stock = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.07, 0.17), bodyMat);
  stock.position.set(0, -0.012, 0.245);
  gunGroup.add(stock);

  // 机械瞄具
  var sightF = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.03, 0.012), metalMat);
  sightF.position.set(0, 0.062, -0.24);
  gunGroup.add(sightF);
  var sightR = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.024, 0.016), metalMat);
  sightR.position.set(0, 0.06, 0.12);
  gunGroup.add(sightR);

  // 右手（握把）
  var handR = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.07, 4, 8), skinMat);
  handR.position.set(0.006, -0.085, 0.15);
  handR.rotation.x = 0.30;
  gunGroup.add(handR);

  // 左手（护木）
  var handL = new THREE.Mesh(new THREE.CapsuleGeometry(0.034, 0.075, 4, 8), skinMat);
  handL.position.set(-0.004, -0.018, -0.16);
  handL.rotation.z = Math.PI/2;
  handL.rotation.y = 0.15;
  gunGroup.add(handL);

  // 枪口闪光
  muzzleFlash = new THREE.Mesh(
    new THREE.SphereGeometry(0.045, 8, 6),
    new THREE.MeshBasicMaterial({color:0xffd25e, transparent:true, opacity:0})
  );
  muzzleFlash.position.set(0, 0.008, -0.47);
  gunGroup.add(muzzleFlash);

  var flash2 = new THREE.Mesh(
    new THREE.ConeGeometry(0.05, 0.14, 6),
    new THREE.MeshBasicMaterial({color:0xffb43c, transparent:true, opacity:0})
  );
  flash2.rotation.x = -Math.PI/2;
  flash2.position.set(0, 0.008, -0.53);
  gunGroup.add(flash2);
  muzzleFlash.userData.cone = flash2;

  muzzleLight = new THREE.PointLight(0xffbb44, 0, 7);
  muzzleLight.position.copy(muzzleFlash.position);
  gunGroup.add(muzzleLight);
}

// ---------- 敌人 ----------
function spawnEnemy(){ spawnBot('enemy'); }
function spawnTeammate(){ spawnBot('ally'); }
var BOT_GEO = {};
function botGeo(key, make){
  var g = BOT_GEO[key];
  if (!g){
    g = make();
    g.userData.shared = true;
    BOT_GEO[key] = g;
  }
  return g;
}

function spawnBot(team){
  var type = team === 'ally' ? 'ally' : 'grunt';
  if (team !== 'ally' && wave >= 3 && Math.random() < 0.26) type = 'heavy';
  else if (team !== 'ally' && wave >= 2 && Math.random() < 0.40) type = 'runner';

  var cfg = {
    grunt: {hp:100, speed:2.10, dmg:9, color:0xc2332f, vest:0x3a3f44, scale:1.00, fireMin:1.10, fireMax:2.60},
    runner:{hp:72,  speed:3.55, dmg:6,  color:0xf59e0b, vest:0x4a3520, scale:0.92, fireMin:0.70, fireMax:1.70},
    heavy: {hp:230, speed:1.30, dmg:14, color:0x7f1d1d, vest:0x24282d, scale:1.24, fireMin:2.10, fireMax:3.30},
    ally:  {hp:120, speed:2.55, dmg:8,  color:0x2563eb, vest:0x0b2545, scale:1.00, fireMin:1.15, fireMax:2.35}
  }[type];

  if (team !== 'ally' && window.__v59Curve) {
    cfg = { hp: Math.round(cfg.hp * window.__v59Curve), speed: cfg.speed * Math.min(1.45, 0.97 + 0.03 * wave),
            dmg: cfg.dmg, color: cfg.color, vest: cfg.vest, scale: cfg.scale,
            fireMin: Math.max(0.55, cfg.fireMin * 0.95), fireMax: Math.max(1.0, cfg.fireMax * 0.95) };
  }

  var g = new THREE.Group();
  g.userData.uid = (spawnBot._uid = (spawnBot._uid || 0) + 1);
  g.scale.setScalar(cfg.scale);

  var bodyMat = new THREE.MeshLambertMaterial({color: cfg.color});
  var headMat = new THREE.MeshLambertMaterial({color: 0xe0b489});
  var vestMat = new THREE.MeshLambertMaterial({color: cfg.vest});
  var legMat  = new THREE.MeshLambertMaterial({color: 0x2a2e33});

  var body = new THREE.Mesh(botGeo('body', function(){
    return new THREE.CapsuleGeometry(0.35, 0.82, 4, 8);
  }), bodyMat);
  body.position.y = 1.05;
  g.add(body);

  var vest = new THREE.Mesh(botGeo('vest', function(){
    return new THREE.BoxGeometry(0.60, 0.48, 0.41);
  }), vestMat);
  vest.position.y = 1.16;
  g.add(vest);

  var head = new THREE.Mesh(botGeo('head', function(){
    return new THREE.SphereGeometry(0.235, 10, 8);
  }), headMat);
  head.position.y = 1.83;
  head.userData.isHead = true;
  g.add(head);

  // 头盔/帽子，区分兵种
  var helmetMat = new THREE.MeshLambertMaterial({color: team === 'ally' ? 0x1e3a8a : (type === 'heavy' ? 0x111827 : (type === 'runner' ? 0x78350f : 0x374151))});
  var helmet = new THREE.Mesh(botGeo('helmet', function(){
    return new THREE.SphereGeometry(0.255, 10, 6, 0, Math.PI*2, 0, Math.PI/2);
  }), helmetMat);
  helmet.position.y = 1.88;
  helmet.userData.isHead = true;
  g.add(helmet);

  // 双腿（可摆动）
  var legGeo = botGeo('leg', function(){ return new THREE.BoxGeometry(0.16, 0.64, 0.22); });
  var leftLeg = new THREE.Mesh(legGeo, legMat);
  leftLeg.position.set(-0.13, 0.36, 0);
  g.add(leftLeg);
  var rightLeg = new THREE.Mesh(legGeo, legMat);
  rightLeg.position.set(0.13, 0.36, 0);
  g.add(rightLeg);

  // 双臂
  var armGeo = botGeo('arm', function(){ return new THREE.BoxGeometry(0.14, 0.52, 0.16); });
  var leftArm = new THREE.Mesh(armGeo, bodyMat);
  leftArm.position.set(-0.34, 1.16, -0.03);
  leftArm.rotation.z = 0.22;
  g.add(leftArm);
  var rightArm = new THREE.Mesh(armGeo, bodyMat);
  rightArm.position.set(0.34, 1.16, -0.05);
  rightArm.rotation.x = -0.42;
  rightArm.rotation.z = -0.18;
  g.add(rightArm);

  var gun = new THREE.Mesh(botGeo('gun', function(){ return new THREE.BoxGeometry(0.08, 0.09, 0.46); }),
    new THREE.MeshLambertMaterial({color:0x1d2126}));
  gun.position.set(0.32, 1.24, -0.30);
  g.add(gun);

  var muzzle = new THREE.Mesh(
    botGeo('muzzle', function(){ return new THREE.SphereGeometry(0.075, 6, 5); }),
    new THREE.MeshBasicMaterial({color:0xffcc44, transparent:true, opacity:0})
  );
  muzzle.position.set(0.32, 1.24, -0.56);
  muzzle.raycast = function(){};
  g.add(muzzle);

  // 生命条
  var barBg = new THREE.Mesh(botGeo('bar', function(){ return new THREE.PlaneGeometry(0.7, 0.07); }),
    new THREE.MeshBasicMaterial({color:0x221111, transparent:true, opacity:0.7}));
  barBg.position.y = 2.12;
  g.add(barBg);
  var barFg = new THREE.Mesh(botGeo('bar', function(){ return new THREE.PlaneGeometry(0.7, 0.07); }),
    new THREE.MeshBasicMaterial({color: team === 'ally' ? 0x34d399 : (type === 'heavy' ? 0xf97316 : 0xef4444)}));
  barFg.position.y = 2.12;
  barFg.position.z = 0.001;
  // 血条只是 HUD，不参与射线命中，避免挡住头部判定
  barBg.raycast = function(){};
  barFg.raycast = function(){};
  g.add(barFg);
  g.userData.bar = barFg;

  // 敌人距玩家 18~38；队友出生在玩家周围 4~8，立刻形成 5V5 阵型
  var x, z, tries = 0;
  do {
    var a = Math.random()*Math.PI*2;
    var r = team === 'ally' ? (4 + Math.random()*4) : (18 + Math.random()*20);
    x = camera.position.x + Math.cos(a)*r;
    z = camera.position.z + Math.sin(a)*r;
    tries++;
  } while ((insideWall(x, z, 1.2) || outsideArena(x, z, 1.6)) && tries < 40);
  x = Math.max(-(MAP_HALF-2.2), Math.min(MAP_HALF-2.2, x));
  z = Math.max(-(MAP_HALF-2.2), Math.min(MAP_HALF-2.2, z));
  g.position.set(x, 0, z);
  resolveCollision(g.position, 0.55);
  g.userData.type = type;
  g.userData.speed = cfg.speed;
  g.userData.dmg = cfg.dmg;
  g.userData.fireMin = cfg.fireMin;
  g.userData.fireMax = cfg.fireMax;
  g.userData.hp = cfg.hp + (wave-1)*22;
  g.userData.maxHp = g.userData.hp;
  g.userData.fireCd = 1.0 + Math.random()*1.8;
  g.userData.dead = false;
  g.userData.phase = Math.random() * Math.PI * 2;
  g.userData.team = team;
  g.userData.leftLeg = leftLeg;
  g.userData.rightLeg = rightLeg;
  g.userData.leftArm = leftArm;
  g.userData.muzzle = muzzle;
  scene.add(g);
  if (team === 'ally') teammates.push(g); else enemies.push(g);
  return g;
}

function insideWall(x, z, radius){
  for (var i=0;i<walls.length;i++){
    var b = walls[i].userData.aabb;
    if (x > b.min.x - radius && x < b.max.x + radius && z > b.min.z - radius && z < b.max.z + radius) return true;
  }
  return false;
}

function outsideArena(x, z, radius){
  return Math.abs(x) > MAP_HALF - radius || Math.abs(z) > MAP_HALF - radius;
}

// 圆 vs AABB 解算（把玩家/敌人推出墙体）
function resolveCollision(pos, radius){
  for (var i=0;i<walls.length;i++){
    var b = walls[i].userData.aabb;
    var cx = Math.max(b.min.x, Math.min(pos.x, b.max.x));
    var cz = Math.max(b.min.z, Math.min(pos.z, b.max.z));
    var dx = pos.x - cx, dz = pos.z - cz;
    var d2 = dx*dx + dz*dz;
    if (d2 < radius*radius){
      if (d2 > 0.0001){
        var d = Math.sqrt(d2);
        pos.x = cx + dx/d*radius;
        pos.z = cz + dz/d*radius;
      } else {
        // 圆心在盒内：沿最近边推出
        var toL = pos.x - b.min.x, toR = b.max.x - pos.x;
        var toB = pos.z - b.min.z, toT = b.max.z - pos.z;
        var m = Math.min(toL, toR, toB, toT);
        if (m === toL) pos.x = b.min.x - radius;
        else if (m === toR) pos.x = b.max.x + radius;
        else if (m === toB) pos.z = b.min.z - radius;
        else pos.z = b.max.z + radius;
      }
    }
  }
}

// ---------- 控制 ----------
var joyId = null, lookId = null, lookPrev = {x:0, y:0};
var gyroCtl = null, gyroOn = false, gyroInv = false, gyroHInv = false;
var gyroH = 3.0, gyroV = 1.2;

function setupGyro(){
  try { gyroCtl = window.IKGyro || null; } catch(e){ gyroCtl = null; }
  var box = document.getElementById('gyro');
  var state = document.getElementById('gyrostate');
  if (!box || !state) return;
  var avail = false;
  try { avail = !!(gyroCtl && gyroCtl.available()); } catch(e){ avail = false; }
  if (!avail){
    box.disabled = true;
    var quickUnavailable = document.getElementById('gyroquick');
    if (quickUnavailable) quickUnavailable.style.display = 'none';
    box.checked = false;
    state.textContent = '本机不支持';
    state.style.color = '#94a3b8';
    var advBox = document.getElementById('advbox'); if (advBox) advBox.style.display = 'none';
    ['gyrohinvwrap','gyrohwrap','gyroinvwrap','gyrovwrap','gyrocal','gyrocalstate'].forEach(function(id){
      var el = document.getElementById(id); if (el) el.style.display = 'none';
    });
    return;
  }
  var saved = false;
  try { saved = localStorage.getItem('ik_fps_gyro') === '1'; } catch(e){}
  box.checked = saved;
  gyroOn = saved;
  var quick = document.getElementById('gyroquick');
  if (quick) quick.style.display = gyroOn ? 'flex' : 'none';
  state.textContent = gyroOn ? '开' : '关';
  try { gyroCtl.setEnabled(gyroOn); } catch(e){}
  var invBox = document.getElementById('gyroinv');
  try { gyroInv = localStorage.getItem('ik_fps_gyro_inv') === '1'; } catch(e){ gyroInv = false; }
  if (invBox) {
    invBox.checked = gyroInv;
    invBox.addEventListener('change', function(){
      gyroInv = invBox.checked;
      try { localStorage.setItem('ik_fps_gyro_inv', gyroInv ? '1' : '0'); } catch(e){}
      try { gyroCtl.reset(); } catch(e){}
      state.textContent = gyroOn ? (gyroInv ? '开·反转' : '开') : '关';
    });
  }
  var hInvBox = document.getElementById('gyrohinv');
  // 5.0.1 修复左右反向 + 默认灵敏度太低：老用户只迁移一次，之后仍可自己反转/调灵敏度
  try {
    if (localStorage.getItem('ik_fps_gyro_v501') !== '1') {
      gyroHInv = false;
      gyroH = 3.0;
      localStorage.setItem('ik_fps_gyro_hinv', '0');
      localStorage.setItem('ik_fps_gyro_h', '3.0');
      localStorage.setItem('ik_fps_gyro_v501', '1');
    }
  } catch(e){}
  try { gyroHInv = localStorage.getItem('ik_fps_gyro_hinv') === '1'; } catch(e){ gyroHInv = false; }
  if (hInvBox) {
    hInvBox.checked = gyroHInv;
    hInvBox.addEventListener('change', function(){
      gyroHInv = hInvBox.checked;
      try { localStorage.setItem('ik_fps_gyro_hinv', gyroHInv ? '1' : '0'); } catch(e){}
      try { gyroCtl.reset(); } catch(e){}
    });
  }
  var hEl = document.getElementById('gyroh'), hVal = document.getElementById('gyrohval');
  try { var hv = parseFloat(localStorage.getItem('ik_fps_gyro_h')); if (hv >= 0.5 && hv <= 8.0) gyroH = hv; } catch(e){}
  if (hEl) {
    hEl.value = gyroH; if (hVal) hVal.textContent = gyroH.toFixed(1);
    hEl.addEventListener('input', function(){
      gyroH = parseFloat(hEl.value) || 3.0;
      if (hVal) hVal.textContent = gyroH.toFixed(1);
      try { localStorage.setItem('ik_fps_gyro_h', gyroH); } catch(e){}
    });
  }
  var vEl = document.getElementById('gyrov'), vVal = document.getElementById('gyrovval');
  try { var vv = parseFloat(localStorage.getItem('ik_fps_gyro_v')); if (vv >= 0.5 && vv <= 5.0) gyroV = vv; } catch(e){}
  if (vEl) {
    vEl.value = gyroV; if (vVal) vVal.textContent = gyroV.toFixed(1);
    vEl.addEventListener('input', function(){
      gyroV = parseFloat(vEl.value) || 1.2;
      if (vVal) vVal.textContent = gyroV.toFixed(1);
      try { localStorage.setItem('ik_fps_gyro_v', gyroV); } catch(e){}
    });
  }
  var cal = document.getElementById('gyrocal');
  var calState = document.getElementById('gyrocalstate');
  if (cal) cal.addEventListener('click', function(e){
    e.preventDefault();
    try { gyroCtl.reset(); } catch(e){}
    state.textContent = gyroOn ? (gyroInv ? '开·反转' : '开') : '关';
    if (calState) calState.textContent = '当前姿势已设为零点';
    cal.textContent = '已校准';
    if (quick) quick.textContent = '✓';
    setTimeout(function(){ cal.textContent = '校准归零'; if (calState) calState.textContent = ''; if (quick) quick.textContent = '校准'; }, 1800);
  });
  if (quick) quick.addEventListener('click', function(e){
    e.preventDefault();
    try { gyroCtl.reset(); } catch(e){}
    quick.textContent = '✓';
    setTimeout(function(){ quick.textContent = '校准'; }, 1200);
  });
  box.addEventListener('change', function(){
    gyroOn = box.checked;
    if (quick) quick.style.display = gyroOn ? 'flex' : 'none';
    state.textContent = gyroOn ? (gyroInv ? '开·反转' : '开') : '关';
    try { gyroCtl.setEnabled(gyroOn); gyroCtl.reset(); } catch(e){}
    try { localStorage.setItem('ik_fps_gyro', gyroOn ? '1' : '0'); } catch(e){}
  });
}

function setupControls(){
  setupGyro();
  var joy = document.getElementById('joystick');
  var stick = document.getElementById('stick');
  var fireBtn = document.getElementById('fire');
  var reloadBtn = document.getElementById('reload');
  var maxR = 38;

  joy.addEventListener('touchstart', function(e){
    e.preventDefault();
    var t = e.changedTouches[0];
    joyId = t.identifier;
    updateStick(t);
  }, {passive:false});

  function updateStick(t){
    var r = joy.getBoundingClientRect();
    var dx = t.clientX - (r.left + r.width/2);
    var dy = t.clientY - (r.top + r.height/2);
    var d = Math.sqrt(dx*dx + dy*dy);
    if (d > maxR){ dx = dx/d*maxR; dy = dy/d*maxR; }
    stick.style.left = (38 + dx) + 'px';
    stick.style.top  = (38 + dy) + 'px';
    // 死区 + 曲线：轻推不出手抖，推到边缘才提速
    var nx = dx / maxR, ny = -dy / maxR;
    var mag = Math.sqrt(nx*nx + ny*ny);
    var DEAD = 0.09;
    if (mag < DEAD){ nx = 0; ny = 0; }
    else {
      var tMag = (mag - DEAD) / (1 - DEAD);
      var k = Math.pow(tMag, 1.25) / mag;
      nx *= k; ny *= k;
    }
    moveR = Math.max(-1, Math.min(1, nx));   // 右为正
    moveF = Math.max(-1, Math.min(1, ny));   // 上为正（前进）
  }

  document.addEventListener('touchstart', function(e){
    initAudio();
    var tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
    if (tag === 'button' || tag === 'input' || (e.target && e.target.closest &&
        e.target.closest('#start,#over,#paused,#down,#joystick,#fire,#reload,#pause,#gyroquick,#jump,#crouch,#lanbox'))) return;
    for (var i=0;i<e.changedTouches.length;i++){
      var t = e.changedTouches[i];
      if (t.identifier === joyId) continue;
      if (lookId === null && v59InLookZone(t.clientX)){
        lookId = t.identifier;
        lookPrev.x = t.clientX; lookPrev.y = t.clientY;
      }
    }
  }, {passive:true});

  var sensEl = document.getElementById('sens');
  var sensVal = document.getElementById('sensval');
  try { var sv = parseFloat(localStorage.getItem('ik_fps_sens')); if (sv >= 0.5 && sv <= 1.6) sens = sv; } catch(e) {}
  if (sensEl) {
    sensEl.value = sens; if (sensVal) sensVal.textContent = sens.toFixed(1);
    sensEl.addEventListener('input', function(){
      sens = parseFloat(sensEl.value) || 1.0;
      if (sensVal) sensVal.textContent = sens.toFixed(1);
      try { localStorage.setItem('ik_fps_sens', sens); } catch(e) {}
    }, {passive:true});
  }

  document.addEventListener('touchmove', function(e){
    for (var i=0;i<e.changedTouches.length;i++){
      var t = e.changedTouches[i];
      if (t.identifier === joyId){
        updateStick(t);
      } else if (t.identifier === lookId && !pointerLookFree){
        var dx = t.clientX - lookPrev.x;
        var dy = t.clientY - lookPrev.y;
        lookPrev.x = t.clientX; lookPrev.y = t.clientY;
        var sk = Math.pow(sens, 1.25) * (1 - 0.42 * ads);   // 开镜时视角更稳
        yaw   -= dx * 0.0038 * sk;
        pitch -= dy * 0.0032 * sk;
        pitch = Math.max(-1.15, Math.min(1.15, pitch));
      }
    }
  }, {passive:true});

  function endTouch(e){
    for (var i=0;i<e.changedTouches.length;i++){
      var t = e.changedTouches[i];
      if (t.identifier === joyId){
        joyId = null; moveF = 0; moveR = 0;
        stick.style.left = '38px'; stick.style.top = '38px';
      }
      if (t.identifier === lookId) lookId = null;
    }
  }
  document.addEventListener('touchend', endTouch, {passive:true});
  document.addEventListener('touchcancel', endTouch, {passive:true});

  fireBtn.addEventListener('touchstart', function(e){ e.preventDefault(); e.stopPropagation(); firing = true; shoot(); }, {passive:false});
  fireBtn.addEventListener('touchend', function(e){ e.preventDefault(); e.stopPropagation(); firing = false; }, {passive:false});
  fireBtn.addEventListener('touchcancel', function(){ firing = false; });

  document.getElementById('pause').addEventListener('touchstart', function(e){
    e.preventDefault(); e.stopPropagation(); setPaused(true);
  }, {passive:false});
  document.getElementById('pause').addEventListener('click', function(e){
    e.preventDefault(); e.stopPropagation(); setPaused(true);
  });
  document.getElementById('btnresume').addEventListener('click', function(){ setPaused(false); });
  document.getElementById('btnreset').addEventListener('click', function(){ setPaused(false); restartGame(); });
  reloadBtn.addEventListener('touchstart', function(e){ e.preventDefault(); e.stopPropagation(); startReload(); }, {passive:false});
  reloadBtn.addEventListener('click', function(e){ e.preventDefault(); e.stopPropagation(); startReload(); });

  var jumpBtn = document.getElementById('jump');
  if (jumpBtn){
    jumpBtn.addEventListener('touchstart', function(e){ e.preventDefault(); e.stopPropagation(); doJump(); }, {passive:false});
    jumpBtn.addEventListener('click', function(e){ e.preventDefault(); e.stopPropagation(); doJump(); });
  }
  var crouchBtn = document.getElementById('crouch');
  if (crouchBtn){
    crouchBtn.addEventListener('touchstart', function(e){ e.preventDefault(); e.stopPropagation(); toggleCrouch(); }, {passive:false});
    crouchBtn.addEventListener('click', function(e){ e.preventDefault(); e.stopPropagation(); toggleCrouch(); });
  }

  var adsBtn = document.getElementById('ads');
  if (adsBtn){
    adsBtn.addEventListener('touchstart', function(e){ e.preventDefault(); e.stopPropagation(); toggleAds(); }, {passive:false});
    adsBtn.addEventListener('click', function(e){ e.preventDefault(); e.stopPropagation(); toggleAds(); });
  }

  document.getElementById('btnstart').addEventListener('click', function(){
    if (MODE === 'lan' || (typeof V55 !== 'undefined' && V55.mode === 'lan') || CLOUD.ws) startLanGame();
    else startGame();
  });
  document.getElementById('btnrestart').addEventListener('click', restartGame);
  setupDesktopControls();
  setupLanUI();
}

function onResize(){
  camera.aspect = innerWidth/innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
}
window.IKResize = onResize;

// 桌面 / OTG 键鼠：WebView 里也能用鼠标转向、左键射击、R 换弹
function setupDesktopControls(){
  var canvas = renderer.domElement;

  function togglePause(){
    if (!running || dead) return;
    setPaused(!paused);
  }

  document.addEventListener('keydown', function(e){
    var k = e.key ? e.key.toLowerCase() : '';
    keys[k] = true;
    if (!running || dead) return;
    if (k === 'r'){ e.preventDefault(); startReload(); }
    else if (k === 'v'){ e.preventDefault(); doJump(); }
    else if (k === 'c'){ e.preventDefault(); toggleCrouch(); }
    else if (k === 'escape'){ e.preventDefault(); togglePause(); }
    else if (k === ' '){ e.preventDefault(); firing = true; shoot(); }
    else if (k === 'w' || k === 'a' || k === 's' || k === 'd' || k === 'shift'){ e.preventDefault(); }
  });
  document.addEventListener('keyup', function(e){
    var k = e.key ? e.key.toLowerCase() : '';
    keys[k] = false;
    if (k === ' ') firing = false;
  });

  canvas.addEventListener('contextmenu', function(e){ e.preventDefault(); });

  var mouseLook = false, mousePrevX = 0, mousePrevY = 0;

  canvas.addEventListener('pointerdown', function(e){
    if (!running || dead || paused) return;
    e.preventDefault();
    if (e.pointerType !== 'mouse') return;
    if (e.button === 2){
      // 指针锁定不可用时，右键拖动也能转视角
      mouseLook = true; mousePrevX = e.clientX; mousePrevY = e.clientY;
      return;
    }
    if (e.button !== 0) return;
    if (!pointerLocked && canvas.requestPointerLock){
      try { canvas.requestPointerLock(); } catch(err) {}
    }
    firing = true; shoot();
  });
  document.addEventListener('pointerup', function(e){
    if (e.pointerType !== 'mouse') return;
    if (e.button === 0) firing = false;
    if (e.button === 2) mouseLook = false;
  });
  document.addEventListener('pointercancel', function(){ firing = false; mouseLook = false; });

  document.addEventListener('mousemove', function(e){
    if (!running || dead || paused) return;
    if (pointerLocked){
      yaw -= (e.movementX || 0) * 0.0022 * sens;
      pitch -= (e.movementY || 0) * 0.0019 * sens;
      pitch = Math.max(-1.15, Math.min(1.15, pitch));
    } else if (mouseLook){
      yaw -= (e.clientX - mousePrevX) * 0.0032 * sens;
      pitch -= (e.clientY - mousePrevY) * 0.0028 * sens;
      pitch = Math.max(-1.15, Math.min(1.15, pitch));
      mousePrevX = e.clientX; mousePrevY = e.clientY;
    }
  });

  document.addEventListener('pointerlockchange', function(){
    pointerLocked = (document.pointerLockElement === canvas);
    if (!pointerLocked) firing = false;
  });

  document.addEventListener('visibilitychange', function(){
    if (document.hidden && running && !dead && !paused) setPaused(true);
  });
  window.addEventListener('blur', function(){
    keys = {}; firing = false; mouseLook = false;
  });
}

// ---------- 射击 ----------
function findAimTarget(origin, dir){
  var best = null, bestDot = 0.982;
  for (var i=0;i<enemies.length;i++){
    var e = enemies[i];
    var chest = new THREE.Vector3(e.position.x, 1.25, e.position.z);
    var to = chest.clone().sub(origin);
    var d = to.length();
    if (d < 2 || d > 55) continue;
    to.normalize();
    var dot = dir.dot(to);
    if (dot > bestDot){
      var ray = new THREE.Raycaster(origin, to, 0, Math.max(0, d - 0.4));
      if (ray.intersectObjects(walls, false).length === 0){
        bestDot = dot; best = chest;
      }
    }
  }
  return best;
}

function flashEnemy(root){
  root.traverse(function(o){
    if (o.material && o.material.emissive) o.material.emissive.setHex(0xffffff);
  });
  setTimeout(function(){
    root.traverse(function(o){
      if (o.material && o.material.emissive) o.material.emissive.setHex(0x000000);
    });
  }, 70);
}

function showHeadshot(){
  var el = document.getElementById('headshot');
  el.style.opacity = '1';
  if (showHeadshot._t) clearTimeout(showHeadshot._t);
  showHeadshot._t = setTimeout(function(){ el.style.opacity = '0'; }, 420);
}

function shoot(){
  if (!running || dead || paused) return;
  if (reloading){
    // 有弹时开火直接打断换弹，避免贴脸时被 1.1 秒动画卡死
    if (ammo > 0){
      reloading = false;
      reloadT = 0;
      var rb0 = document.getElementById('reloadbar');
      if (rb0) rb0.style.opacity = '0';
      updateAmmoHud();
    } else return;
  }
  if (ammo <= 0){ startReload(); return; }
  var now = performance.now();
  if (now - lastShot < 105) return;
  lastShot = now;

  ammo--; shots++;
  updateAmmoHud();
  sfxShot();
  if (navigator.vibrate) navigator.vibrate(18);

  // 后坐力曲线：第一发最抬，连发逐发递减，左右交替更好压枪；蹲下更稳
  var gap = now - lastShotPrev;
  burstN = gap < 300 ? burstN + 1 : 0;
  lastShotPrev = now;
  var kickScale = (1 / (1 + burstN * 0.22)) * (crouched ? 0.78 : 1) * (1 - 0.35 * ads) * (window.__v59Recoil || 1);
  recoil = 1;
  shake = Math.min(0.055, shake + 0.017 * kickScale);
  viewKickX = Math.min(0.026, viewKickX + 0.0072 * kickScale);
  var sway = (burstN % 2 === 0 ? 1 : -1) * 0.0036 * kickScale + (Math.random()-0.5) * 0.0016;
  viewKickY = Math.max(-0.010, Math.min(0.010, viewKickY + sway));
  muzzleFlash.material.opacity = (window.__v59Flash === undefined ? 1 : window.__v59Flash);
  if (muzzleFlash.userData.cone) muzzleFlash.userData.cone.material.opacity = 0.85;
  muzzleLight.intensity = 2.6 * (window.__v59Flash || 1);
  spawnShell();
  gunHeat = Math.min(1, gunHeat + 0.055);
  if (a11yOn) cue('开火');
  if (muzzleTimeout) clearTimeout(muzzleTimeout);
  muzzleTimeout = setTimeout(function(){
    muzzleFlash.material.opacity = 0;
    if (muzzleFlash.userData.cone) muzzleFlash.userData.cone.material.opacity = 0;
    muzzleLight.intensity = 0;
  }, 65);

  camera.updateMatrixWorld(true);
  scene.updateMatrixWorld(true);

  var origin = camera.position.clone();
  var dir = new THREE.Vector3(0,0,-1).applyQuaternion(camera.quaternion);
  var assist = findAimTarget(origin, dir);
  if (assist){
    var toTarget = assist.sub(origin).normalize();
    dir.lerp(toTarget, 0.32).normalize();
  }
  var ray = new THREE.Raycaster(origin, dir, 0, 120);

  // 局域网：只打真人对手，墙体遮挡优先；命中/击倒由射击方计算后发消息
  if (MODE === 'lan'){
    var lanHits = (lanRemote && lanRemote.visible) ? ray.intersectObject(lanRemote, true) : [];
    var lanWalls = ray.intersectObjects(walls, false);
    var lanPoint = null, lanHead = false;
    if (lanHits.length > 0 && (lanWalls.length === 0 || lanHits[0].distance < lanWalls[0].distance)){
      lanPoint = lanHits[0].point;
      lanHead = (lanHits[0].object.userData.isHead === true);
      var lanDmg = BODY_DMG * (lanHead ? HEAD_MULT : 1);
      hitsCount++;
      if (lanHead) headshots++;
      showHitmarker(lanHead);
      popDamage(lanDmg, lanHead, 'lan');
      if (lanHead) showHeadshot();
      sfxHit();
      if (navigator.vibrate) navigator.vibrate(lanHead ? [12, 20, 18] : 8);
      spawnImpact(lanPoint);
      if (lanRemote) flashEnemy(lanRemote);
      lanHitRemote(lanDmg, lanHead, lanPoint);
    } else if (lanWalls.length > 0){
      lanPoint = lanWalls[0].point;
      spawnImpact(lanPoint);
    }
    if (lanPoint) spawnTracer(muzzleWorldPos(), lanPoint);
    updateAcc();
    if (ammo === 0) startReload();
    return;
  }

  var hitEnemy = null, hitPoint = null, enemyDist = Infinity, headshot = false;
  var hits = ray.intersectObjects(enemies, true);
  if (hits.length > 0){
    var hitMesh = hits[0].object;
    var root = hitMesh;
    while (root && root.parent && root.userData.maxHp === undefined) root = root.parent;
    hitEnemy = root;
    hitPoint = hits[0].point;
    enemyDist = hits[0].distance;
    if (hitMesh.userData.isHead) headshot = true;
  }

  var wallHit = ray.intersectObjects(walls, false);
  if (wallHit.length > 0 && wallHit[0].distance < enemyDist){
    hitEnemy = null;
    hitPoint = wallHit[0].point;
    spawnImpact(hitPoint);
  }

  if (hitEnemy && hitPoint){
    var dmg = BODY_DMG * (headshot ? HEAD_MULT : 1);
    hitEnemy.userData.hp -= dmg;
    hitsCount++;
    if (headshot) headshots++;
    showHitmarker(headshot);
    popDamage(dmg, headshot, hitEnemy.userData.uid || 'e');
    if (headshot) showHeadshot();
    sfxHit();
    if (navigator.vibrate) navigator.vibrate(headshot ? [12, 20, 18] : 8);
    spawnImpact(hitPoint);
    flashEnemy(hitEnemy);

    var ratio = Math.max(0, hitEnemy.userData.hp) / hitEnemy.userData.maxHp;
    hitEnemy.userData.bar.scale.x = Math.max(0.001, ratio);
    hitEnemy.userData.bar.position.x = -(0.7 * (1 - ratio)) / 2;

    if (hitEnemy.userData.hp <= 0) killEnemy(hitEnemy, headshot);
    else if (headshot) hitEnemy.userData.fireCd = Math.max(hitEnemy.userData.fireCd, 1.1);
  }

  if (hitPoint) spawnTracer(muzzleWorldPos(), hitPoint);
  updateAcc();
  if (ammo === 0) startReload();
}

function muzzleWorldPos(){
  var v = new THREE.Vector3();
  muzzleFlash.getWorldPosition(v);
  return v;
}

function disposeObj(root){
  if (!root) return;
  root.traverse(function(o){
    if (o.geometry && !(o.geometry.userData && o.geometry.userData.shared)) o.geometry.dispose();
    if (o.material && !(o.material.userData && o.material.userData.shared)){
      if (o.material.map) o.material.map.dispose();
      o.material.dispose();
    }
  });
}

var tracerPool = [], impactPool = [];
var impactGeo = null, impactMat = null;

function spawnTracer(a, b){
  var line = tracerPool.pop();
  if (!line){
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(6), 3));
    line = new THREE.Line(geo, new THREE.LineBasicMaterial({color:0xffe07a, transparent:true, opacity:0.85}));
    line.frustumCulled = false;
  }
  var arr = line.geometry.attributes.position.array;
  arr[0]=a.x; arr[1]=a.y; arr[2]=a.z; arr[3]=b.x; arr[4]=b.y; arr[5]=b.z;
  line.geometry.attributes.position.needsUpdate = true;
  line.material.opacity = 0.85;
  scene.add(line);
  tracers.push({obj:line, life:0.08, pooled:'tracer'});
}

function spawnImpact(p){
  var s = impactPool.pop();
  if (!s){
    if (!impactGeo) impactGeo = new THREE.SphereGeometry(0.09, 6, 5);
    if (!impactMat) impactMat = new THREE.MeshBasicMaterial({color:0xffb444});
    s = new THREE.Mesh(impactGeo, impactMat);
    s.scale.setScalar(1);
  }
  s.position.copy(p);
  scene.add(s);
  tracers.push({obj:s, life:0.16, shrink:true, pooled:'impact'});
  addDecal(p);
}

var dmgPool = [], dmgIdx = 0;
function popDamage(n, headshot){
  try {
    var box = document.getElementById('dmgpop');
    if (!box) return;
    var el = dmgPool[dmgIdx % 5];
    if (!el){
      el = document.createElement('div');
      el.className = 'dmgnum';
      box.appendChild(el);
      dmgPool[dmgIdx % 5] = el;
    }
    dmgIdx++;
    el.textContent = (headshot ? '爆头 ' : '') + Math.round(n);
    el.style.color = headshot ? '#fbbf24' : '';
    el.style.marginLeft = (Math.random() * 26 - 13).toFixed(1) + 'px';
    // 用 animation 重播代替增删节点
    el.style.animation = 'none';
    void el.offsetWidth;
    el.style.animation = '';
    if (el._t) clearTimeout(el._t);
    el._t = setTimeout(function(){ el.style.opacity = '0'; }, 760);
    el.style.opacity = '1';
  } catch(e){}
}

function showHitmarker(headshot){
  var hm = document.getElementById('hitmarker');
  hm.style.opacity = '1';
  if (headshot){
    for (var i=0;i<hm.children.length;i++) hm.children[i].style.background = '#fbbf24';
  } else {
    for (var j=0;j<hm.children.length;j++) hm.children[j].style.background = '#fff';
  }
  hm.style.transform = 'translate(-50%,-50%) rotate(45deg) scale(1.5)';
  requestAnimationFrame(function(){
    hm.style.transform = 'translate(-50%,-50%) rotate(45deg) scale(1)';
  });
  if (showHitmarker._t) clearTimeout(showHitmarker._t);
  showHitmarker._t = setTimeout(function(){ hm.style.opacity = '0'; }, headshot ? 180 : 110);
}

function banner(txt, color){
  var el = document.getElementById('banner');
  el.textContent = txt;
  if (color) el.style.color = color;
  el.style.opacity = '1';
  el.style.transform = 'translate(-50%,-50%) scale(1)';
  clearTimeout(banner._t);
  banner._t = setTimeout(function(){
    el.style.opacity = '0';
    el.style.transform = 'translate(-50%,-50%) scale(.92)';
  }, 1300);
}


function pushFeed(html, color){
  var box = document.getElementById('feed');
  if (!box) return;
  var el = document.createElement('div');
  el.className = 'fi';
  el.innerHTML = html;
  if (color) el.style.color = color;
  box.insertBefore(el, box.firstChild);
  while (box.children.length > 3) box.removeChild(box.lastChild);
  setTimeout(function(){
    el.style.transition = 'opacity .35s, transform .35s';
    el.style.opacity = '0';
    el.style.transform = 'translateX(10px)';
    setTimeout(function(){ if (el.parentNode) el.parentNode.removeChild(el); }, 380);
  }, 3000);
}

function comboText(n){
  if (n === 2) return '双杀';
  if (n === 3) return '三杀';
  if (n === 4) return '四杀';
  if (n >= 5) return n + ' 连杀';
  return '';
}

function scheduleSpawn(ms){
  var id = setTimeout(function(){
    spawnTimers = spawnTimers.filter(function(x){ return x !== id; });
    if (!running || matchEnded) return;
    if (paused){ scheduleSpawn(900); return; }
    if (enemies.length < 5) spawnEnemy();
  }, ms);
  spawnTimers.push(id);
}

function clearSpawnTimers(){
  for (var i=0;i<spawnTimers.length;i++) clearTimeout(spawnTimers[i]);
  spawnTimers.length = 0;
}

function addCorpse(e){
  e.userData.dead = true;
  corpses.push({obj:e, life:0.8, max:0.8, spin:(Math.random()-0.5)*1.2});
}

function burstAt(x, y, z){
  for (var i=0;i<12;i++){
    var m = new THREE.Mesh(
      new THREE.BoxGeometry(0.05,0.05,0.05),
      new THREE.MeshBasicMaterial({color: i%3===0 ? 0xff5544 : 0xffb444})
    );
    m.position.set(x, y, z);
    scene.add(m);
    particles.push({
      obj:m, life:0.65, max:0.65,
      vx:(Math.random()-0.5)*4.0, vy:1.2+Math.random()*3.0, vz:(Math.random()-0.5)*4.0
    });
  }
}

function updateParticles(dt){
  for (var i=particles.length-1;i>=0;i--){
    var p = particles[i];
    p.life -= dt;
    p.vy -= 5.0 * dt;
    p.obj.position.x += p.vx * dt;
    p.obj.position.y += p.vy * dt;
    p.obj.position.z += p.vz * dt;
    p.obj.scale.setScalar(Math.max(0.05, p.life / p.max));
    if (p.life <= 0){ disposeObj(p.obj); scene.remove(p.obj); particles.splice(i,1); }
  }
}

function scheduleAllyRespawn(ms){
  var id = setTimeout(function(){
    spawnTimers = spawnTimers.filter(function(x){ return x !== id; });
    if (!running || matchEnded) return;
    if (paused){ scheduleAllyRespawn(900); return; }
    if (teammates.length < 4) spawnTeammate();
  }, ms);
  spawnTimers.push(id);
}

function killEnemyByAlly(e){
  burstAt(e.position.x, 1.15, e.position.z);
  addCorpse(e);
  enemies = enemies.filter(function(x){ return x !== e; });
  allyScore++;
  advanceWave();
  pushFeed('队友 击倒 <b>敌人</b>', '#34d399');
  score += 35;
  updateScoreHud();
  updateWaveHud();
  if (allyScore >= MATCH_TARGET){ endMatch(true); return; }
  scheduleSpawn(2400);
}

function damageEnemyByAlly(e, dmg, src){
  if (!e || e.userData.dead) return;
  e.userData.hp -= dmg;
  var ratio = Math.max(0, e.userData.hp) / e.userData.maxHp;
  e.userData.bar.scale.x = Math.max(0.001, ratio);
  e.userData.bar.position.x = -(0.7 * (1 - ratio)) / 2;
  if (e.userData.hp <= 0) killEnemyByAlly(e);
}

function damageAlly(a, dmg, src){
  if (!a || a.userData.dead) return;
  a.userData.hp -= dmg;
  var ratio = Math.max(0, a.userData.hp) / a.userData.maxHp;
  a.userData.bar.scale.x = Math.max(0.001, ratio);
  a.userData.bar.position.x = -(0.7 * (1 - ratio)) / 2;
  if (a.userData.hp <= 0) killAlly(a);
}

function killAlly(a){
  burstAt(a.position.x, 1.15, a.position.z);
  addCorpse(a);
  teammates = teammates.filter(function(x){ return x !== a; });
  enemyScore++;
  pushFeed('队友 阵亡', '#f59e0b');
  updateWaveHud();
  if (enemyScore >= MATCH_TARGET){ endMatch(false); return; }
  scheduleAllyRespawn(2800);
}

function advanceWave(){
  waveKills++;
  if (waveKills >= 4 && wave < 6){
    waveKills = 0;
    wave++;
    hp = Math.min(HP_MAX, hp + 8);
    updateHpHud();
    banner('难度提升 · 第 ' + wave + ' 波', '#fbbf24');
    pushFeed('战场升级 · 第 ' + wave + ' 波', '#fbbf24');
  }
}

function killEnemy(e, headshot){
  burstAt(e.position.x, 1.15, e.position.z);
  bloodPuff(e.position.x, 1.15, e.position.z);
  addCorpse(e);
  try { var cc = corpses[corpses.length-1]; if (cc){ cc.life = 4.0; cc.max = 4.0; } } catch(e2){}
  enemies = enemies.filter(function(x){ return x !== e; });
  kills++; allyScore++;
  advanceWave();
  document.getElementById('kills').textContent = kills;
  pushFeed('你 击倒 <b>' + (e.userData.type === 'heavy' ? '重装兵' : (e.userData.type === 'runner' ? '突击兵' : '敌人')) + '</b>' + (headshot ? ' · 爆头' : ''), headshot ? '#fbbf24' : '#7dd3fc');

  combo = (comboT > 0) ? combo + 1 : 1;
  comboT = 1.6;
  var mult = 1 + Math.max(0, combo - 1) * 0.25;
  score += Math.round((headshot ? 150 : 100) * mult);
  updateScoreHud();

  var ct = comboText(combo);
  if (ct){
    var el = document.getElementById('combo');
    el.textContent = ct;
    el.style.opacity = '1';
    clearTimeout(killEnemy._ct);
    killEnemy._ct = setTimeout(function(){ el.style.opacity = '0'; }, 900);
  }

  maybeDrop(e.position.x, e.position.z);
  updateWaveHud();

  if (allyScore >= MATCH_TARGET){ endMatch(true); return; }
  scheduleSpawn(2400);
}

function updateScoreHud(){
  var sc = document.getElementById('score');
  var st = document.getElementById('streak');
  if (sc) sc.textContent = score;
  if (st) st.textContent = combo > 1 ? combo : 0;
}

function updateWaveHud(){
  var el = document.getElementById('wave');
  if (!el) return;
  if (MODE === 'lan'){
    el.textContent = '单挑 · 你 ' + lanKills + ' : ' + lanDeaths + ' 对手 · 先到 ' + LAN_TARGET + ' 杀';
  } else {
    el.textContent = '我方 ' + allyScore + ' : ' + enemyScore + ' 敌方 · 友 ' + teammates.length + ' · 难度 ' + wave;
  }
}

function spawnPickup(x, z, type){
  if (pickups.length > 8) return;
  var color = type === 'ammo' ? 0x38bdf8 : 0x34d399;
  var m = new THREE.Mesh(
    new THREE.BoxGeometry(0.38, 0.38, 0.38),
    new THREE.MeshPhongMaterial({color:color, emissive:color, emissiveIntensity:0.45, shininess:70})
  );
  m.position.set(x, 0.6, z);
  m.rotation.y = Math.random() * Math.PI;
  scene.add(m);
  pickups.push({obj:m, type:type, baseY:0.6, phase:Math.random() * Math.PI * 2, life:18});
}

function maybeDrop(x, z){
  x = Math.max(-(MAP_LIMIT-0.6), Math.min(MAP_LIMIT-0.6, x));
  z = Math.max(-(MAP_LIMIT-0.6), Math.min(MAP_LIMIT-0.6, z));
  var r = Math.random();
  if (r < 0.18) spawnPickup(x, z, 'ammo');
  else if (r < 0.31) spawnPickup(x, z, 'health');
}

function updatePickups(dt){
  for (var i=pickups.length-1;i>=0;i--){
    var p = pickups[i];
    p.life -= dt;
    p.obj.rotation.y += dt * 2.4;
    p.obj.position.y = p.baseY + Math.sin(clock.elapsedTime * 2.2 + p.phase) * 0.08;
    var dx = p.obj.position.x - camera.position.x;
    var dz = p.obj.position.z - camera.position.z;
    var d2 = dx*dx + dz*dz;
    // 2.6m 内自动吸附，不用精准踩点
    if (!dead && d2 > 1.35 && d2 < 6.8){
      var pull = Math.min(1, dt * 6.5);
      p.obj.position.x -= dx * pull;
      p.obj.position.z -= dz * pull;
    }
    if (!dead && d2 < 1.35){
      if (p.type === 'ammo'){
        ammo = Math.min(AMMO_MAX, ammo + 10);
        updateAmmoHud();
        banner('+10 弹药', '#7dd3fc');
        score += 20;
      } else {
        hp = Math.min(HP_MAX, hp + 25);
        updateHpHud();
        banner('+25 生命', '#86efac');
        score += 20;
      }
      updateScoreHud();
      disposeObj(p.obj); scene.remove(p.obj); pickups.splice(i,1);
      sfxReload();
      continue;
    }
    if (p.life <= 0){ disposeObj(p.obj); scene.remove(p.obj); pickups.splice(i,1); }
  }
}

function drawRadar(){
  if (!radarOn){ if (radarCtx) radarCtx.clearRect(0,0,192,192); return; }
  if (!radarCtx || !radarCv) return;
  var w = radarCv.width, h = radarCv.height, cx = w/2, cy = h/2, R = w/2 - 6;
  var ctx = radarCtx;
  ctx.clearRect(0,0,w,h);
  ctx.beginPath(); ctx.arc(cx,cy,R,0,Math.PI*2); ctx.fillStyle='rgba(8,18,26,.78)'; ctx.fill();
  ctx.strokeStyle='rgba(125,211,252,.25)'; ctx.lineWidth=1; ctx.stroke();
  ctx.beginPath(); ctx.arc(cx,cy,R*0.55,0,Math.PI*2); ctx.strokeStyle='rgba(125,211,252,.12)'; ctx.stroke();
  // 地图边界环：和 88×88 实体边界对应
  ctx.save(); ctx.setLineDash([4,4]); ctx.beginPath(); ctx.arc(cx,cy,R*0.9,0,Math.PI*2); ctx.strokeStyle='rgba(251,191,36,.52)'; ctx.lineWidth=1.4; ctx.stroke(); ctx.restore();
  ctx.beginPath(); ctx.moveTo(cx,cy); ctx.lineTo(cx,cy-R*0.92); ctx.strokeStyle='rgba(125,211,252,.35)'; ctx.stroke();

  if (running && !dead){
    var cyaw = Math.cos(yaw), syaw = Math.sin(yaw), radarRange = MAP_HALF;
    // 雷达障碍物：四周边界用虚线环表示，这里只画场内掩体
    ctx.save();
    ctx.beginPath(); ctx.arc(cx,cy,R*0.9,0,Math.PI*2); ctx.clip();
    ctx.fillStyle = 'rgba(148,163,184,.24)';
    for (var wi=0;wi<walls.length;wi++){
      var wb = walls[wi].userData.aabb;
      if (!wb || (wb.max.x - wb.min.x) > 60 || (wb.max.z - wb.min.z) > 60) continue;
      var pts = [
        [wb.min.x, wb.min.z], [wb.max.x, wb.min.z],
        [wb.max.x, wb.max.z], [wb.min.x, wb.max.z]
      ];
      ctx.beginPath();
      for (var pi=0;pi<4;pi++){
        var wx = pts[pi][0] - camera.position.x, wz = pts[pi][1] - camera.position.z;
        var rx = cx + (wx * cyaw - wz * syaw) / radarRange * R * 0.9;
        var ry = cy + (wx * syaw + wz * cyaw) / radarRange * R * 0.9;
        if (pi === 0) ctx.moveTo(rx, ry); else ctx.lineTo(rx, ry);
      }
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    for (var i=0;i<enemies.length;i++){
      var e = enemies[i];
      var dx = e.position.x - camera.position.x;
      var dz = e.position.z - camera.position.z;
      var d = Math.sqrt(dx*dx + dz*dz);
      if (d > radarRange) continue;
      var sx = (dx * cyaw - dz * syaw) / radarRange * R * 0.9;
      var sy = (dx * syaw + dz * cyaw) / radarRange * R * 0.9;
      var ex = cx + sx, ey = cy + sy;
      ctx.beginPath(); ctx.arc(ex, ey, e.userData.type === 'heavy' ? 4.2 : 3.0, 0, Math.PI*2);
      ctx.fillStyle = e.userData.type === 'heavy' ? '#f97316' : (e.userData.type === 'runner' ? '#fbbf24' : '#ef4444');
      ctx.fill();
    }
    for (var t=0;t<teammates.length;t++){
      var a = teammates[t];
      var adx = a.position.x - camera.position.x;
      var adz = a.position.z - camera.position.z;
      if (adx*adx + adz*adz > radarRange*radarRange) continue;
      var ax = cx + (adx * cyaw - adz * syaw) / radarRange * R * 0.9;
      var ay = cy + (adx * syaw + adz * cyaw) / radarRange * R * 0.9;
      ctx.beginPath(); ctx.arc(ax, ay, 2.8, 0, Math.PI*2);
      ctx.fillStyle = '#38bdf8'; ctx.fill();
      ctx.beginPath(); ctx.arc(ax, ay, 4.4, 0, Math.PI*2);
      ctx.strokeStyle = 'rgba(56,189,248,.45)'; ctx.lineWidth = 1; ctx.stroke();
    }
    if (MODE === 'lan' && lanRemote && lanRemote.visible){
      var ldx = lanRemote.position.x - camera.position.x;
      var ldz = lanRemote.position.z - camera.position.z;
      if (ldx*ldx + ldz*ldz <= radarRange*radarRange){
        var lx = cx + (ldx * cyaw - ldz * syaw) / radarRange * R * 0.9;
        var ly = cy + (ldx * syaw + ldz * cyaw) / radarRange * R * 0.9;
        ctx.beginPath(); ctx.arc(lx, ly, 4.2, 0, Math.PI*2); ctx.fillStyle = '#ef4444'; ctx.fill();
        ctx.beginPath(); ctx.arc(lx, ly, 6.4, 0, Math.PI*2); ctx.strokeStyle = 'rgba(239,68,68,.55)'; ctx.lineWidth = 1.2; ctx.stroke();
      }
    }
    for (var j=0;j<pickups.length;j++){
      var p = pickups[j];
      var pdx = p.obj.position.x - camera.position.x;
      var pdz = p.obj.position.z - camera.position.z;
      if (pdx*pdx + pdz*pdz > radarRange*radarRange) continue;
      var px = cx + (pdx * cyaw - pdz * syaw) / radarRange * R * 0.9;
      var py = cy + (pdx * syaw + pdz * cyaw) / radarRange * R * 0.9;
      ctx.beginPath(); ctx.arc(px, py, 2.6, 0, Math.PI*2);
      ctx.fillStyle = p.type === 'ammo' ? '#38bdf8' : '#34d399'; ctx.fill();
    }
  }
  ctx.beginPath(); ctx.moveTo(cx, cy-7); ctx.lineTo(cx-5, cy+5); ctx.lineTo(cx+5, cy+5); ctx.closePath();
  ctx.fillStyle = '#e0f2fe'; ctx.fill();
}

function startReload(){
  if (reloading || ammo === AMMO_MAX || !running || dead || paused) return;
  reloading = true;
  reloadT = 1.1 * (window.__v59Reload || 1);
  sfxReload();
  var ammoEl = document.getElementById('ammo');
  ammoEl.innerHTML = '...';
  var rb = document.getElementById('reloadbar');
  if (rb) { rb.style.opacity = '1'; var fill = rb.querySelector('i'); if (fill) fill.style.width = '0%'; }
}

function updateAmmoHud(){
  document.getElementById('ammo').innerHTML = ammo + '<small>/' + AMMO_MAX + '</small>';
  if (!reloading) { var rb = document.getElementById('reloadbar'); if (rb) rb.style.opacity = '0'; }
}
function updateAcc(){
  var acc = shots > 0 ? Math.round(hitsCount/shots*100) : 0;
  document.getElementById('acc').textContent = acc + '%';
}
function updateHpHud(){
  var pct = Math.max(0, hp)/HP_MAX*100;
  document.getElementById('hpbar').style.width = pct + '%';
  document.getElementById('hpbar').style.background = pct > 55
    ? 'linear-gradient(90deg,#22c55e,#16a34a)'
    : (pct > 25 ? 'linear-gradient(90deg,#f59e0b,#d97706)' : 'linear-gradient(90deg,#ef4444,#b91c1c)');
  document.getElementById('hptext').textContent = Math.max(0, Math.round(hp)) + ' / ' + HP_MAX;
  var low = document.getElementById('lowhp');
  if (low) low.style.display = (hp > 0 && hp < 35) ? 'block' : 'none';
}

// 敌人开火
function hurtPlayer(dmg, src){
  if (dead || invulnT > 0) return;
  hp -= dmg;
  updateHpHud();
  sfxHurt();
  shake = Math.max(shake, 0.045);
  if (src){
    var dx = src.x - camera.position.x;
    var dz = src.z - camera.position.z;
    var ang = Math.atan2(dx, -dz) - yaw;
    var el = document.getElementById('hitdir');
    el.style.transform = 'rotate(' + ang + 'rad)';
    el.style.opacity = '1';
    clearTimeout(hurtPlayer._t);
    hurtPlayer._t = setTimeout(function(){ el.style.opacity = '0'; }, 700);
  }
  var d = document.getElementById('damage');
  d.style.opacity = '1';
  setTimeout(function(){ d.style.opacity = '0'; }, 180);
  if (hp <= 0){ if (MODE === 'lan') lanDownPlayer(); else downPlayer(); }
}

function downPlayer(){
  if (dead || matchEnded) return;
  dead = true; firing = false; hp = 0; viewKickX = 0; viewKickY = 0;
  updateHpHud();
  enemyScore++;
  pushFeed('你被击倒', '#f87171');
  updateWaveHud();
  var el = document.getElementById('down');
  if (el) el.style.display = 'flex';
  document.getElementById('pause').style.display = 'none';
  banner('你被击倒', '#f87171');
  if (enemyScore >= MATCH_TARGET){ endMatch(false); return; }
  if (playerRespawnTimer) clearTimeout(playerRespawnTimer);
  playerRespawnTimer = setTimeout(respawnPlayer, 2600);
}

function respawnPlayer(){
  playerRespawnTimer = null;
  if (!running || matchEnded) return;
  hp = HP_MAX; ammo = AMMO_MAX; reloading = false; reloadT = 0;
  if (reloadTimeout){ clearTimeout(reloadTimeout); reloadTimeout = null; }
  dead = false; firing = false; shake = 0; invulnT = 1.4; viewKickX = 0; viewKickY = 0;
  resetStance();
  var x, z, tries = 0;
  do {
    var a = Math.random() * Math.PI * 2;
    var r = 2 + Math.random() * 6;
    x = Math.cos(a) * r;
    z = Math.sin(a) * r;
    tries++;
  } while (insideWall(x, z, 0.8) && tries < 40);
  camera.position.set(x, 1.7, z);
  try { if (gyroCtl) gyroCtl.reset(); } catch(e){}
  yaw = Math.random() * Math.PI * 2;
  pitch = 0;
  updateHpHud();
  updateAmmoHud();
  var el = document.getElementById('down');
  if (el) el.style.display = 'none';
  document.getElementById('pause').style.display = 'flex';
  banner('重新投入战斗', '#7dd3fc');
}

// ---------- 主循环 ----------
function loop(){
  requestAnimationFrame(loop);
  var dt = Math.min(clock.getDelta(), 0.05);
  if (bgHidden){ clock.getDelta(); return; }
  tickExtras(dt);

  if (running && !paused){
    if (!dead){
      if (firing && performance.now() - lastShot > 108) shoot();
      updatePlayer(dt);
      updatePickups(dt);
      if (comboT > 0){
        comboT -= dt;
        if (comboT <= 0){ combo = 0; updateScoreHud(); }
      }
    }
    // 玩家倒地后，队友仍在打，敌方也会转火队友
    updateEnemies(dt);
    updateAllies(dt);
    updateBullets(dt);
    updateLan(dt);
  }

  if (invulnT > 0) invulnT = Math.max(0, invulnT - dt);
  updateTracers(dt);
  radarAcc += dt;
  if (radarAcc >= 0.05) { drawRadar(); radarAcc = 0; }
  updateGun(dt);
  updateCorpses(dt);
  updateParticles(dt);

  if (running && !dead && !paused && enemyNearDamageAcc > 0){
    enemyNearDamageAcc -= dt;
    if (enemyNearDamageAcc <= 0){
      hurtPlayer(6);
      enemyNearDamageAcc = 0.8;
    }
  }

  // 动态分辨率：连续掉帧就降采样，优先保证流畅
  fpsAcc += dt; fpsN++;
  if (fpsAcc >= 1.2){
    var fps = fpsN / fpsAcc;
    if (fps < 42 && quality > 0.72){
      quality = Math.max(0.72, quality - 0.14);
      renderer.setPixelRatio(Math.min(devicePixelRatio || 1, window.__PR_CAP || 1.55) * quality);
    } else if (fps > 56 && quality < 1.0){
      quality = Math.min(1.0, quality + 0.08);
      renderer.setPixelRatio(Math.min(devicePixelRatio || 1, window.__PR_CAP || 1.55) * quality);
    }
    fpsAcc = 0; fpsN = 0;
  }

  var rz = 0;
  if (shake > 0.001){
    rz = (Math.random() - 0.5) * shake;
    camera.rotation.z = rz + leanRoll;
    shake *= 0.88;
  } else {
    camera.rotation.z = leanRoll;
  }
  var fovWant = adsOn ? 52 : 75;
  if (Math.abs(camera.fov - fovWant) > 0.01){
    ads += ((adsOn ? 1 : 0) - ads) * Math.min(1, dt * 11);
    camera.fov = 75 - 23 * ads;
    camera.updateProjectionMatrix();
  }
  renderer.render(scene, camera);
  camera.rotation.z = 0;
}


function updateCorpses(dt){
  for (var i=corpses.length-1;i>=0;i--){
    var c = corpses[i];
    c.life -= dt;
    var k = Math.max(0, c.life / c.max);
    c.obj.rotation.x = (1 - k) * 1.45;
    c.obj.rotation.z += c.spin * dt * (1 - k);
    c.obj.position.y = -(1 - k) * 0.12;
    c.obj.traverse(function(o){
      if (o.material){
        o.material.transparent = true;
        o.material.opacity = k;
      }
    });
    if (c.life <= 0){
      disposeObj(c.obj);
      scene.remove(c.obj);
      corpses.splice(i,1);
    }
  }
}

function applyGyro(){
  if (!gyroOn || !gyroCtl) return;
  try {
    var v = gyroCtl.read();
    if (!v) return;
    var p = v.split(',');
    if (p.length < 2) return;
    var dy = parseFloat(p[0]) || 0;
    var dp = parseFloat(p[1]) || 0;
    // 死区：手抖和传感器噪声不带动视角
    if (Math.abs(dy) < 0.02 && Math.abs(dp) < 0.02) return;
    if (Math.abs(dy) < 0.05) dy = 0;
    if (Math.abs(dp) < 0.05) dp = 0;
    // 默认修正左右方向：手机向右转，视角向右；只有反向机型才勾「左右反转」
    yaw += (gyroHInv ? 1 : -1) * dy * sens * gyroH;
    // 默认抬头映射抬枪口；反向机型勾「上下反转」
    pitch += (gyroInv ? -dp : dp) * sens * gyroV;
    pitch = Math.max(-1.15, Math.min(1.15, pitch));
  } catch(e){}
}

function updatePlayer(dt){
  applyGyro();
  // 后坐力回正：不用线性归零，松开后先快后慢，手感更接近真实枪械
  var recover = Math.pow(0.035, dt);
  viewKickX *= recover;
  viewKickY *= recover;
  if (Math.abs(viewKickX) < 0.00015) viewKickX = 0;
  if (Math.abs(viewKickY) < 0.00015) viewKickY = 0;
  camera.rotation.y = yaw + viewKickY;
  camera.rotation.x = Math.max(-1.22, Math.min(1.22, pitch + viewKickX));

  // 蹲下降低视高与移速；跳跃用重力积分，落地不穿透地面
  jumpCd = Math.max(0, jumpCd - dt);
  if (jumpY > 0 || jumpV !== 0){
    jumpV -= 4.6 * dt;
    jumpY += jumpV * dt;
    if (jumpY <= 0){
      if (jumpV < -1.2) landPunch = Math.min(0.14, Math.abs(jumpV) * 0.045);
      jumpY = 0; jumpV = 0;
    }
  }
  var targetEye = crouched ? 1.10 : 1.70;
  eyeH += (targetEye - eyeH) * Math.min(1, dt * 11);
  var speed = (keys['shift'] || keys['shiftleft'] || keys['shiftright']) ? 6.1 : 4.4;
  if (crouched && slideT <= 0) speed *= 0.62;
  var kf = (keys['w'] ? 1 : 0) - (keys['s'] ? 1 : 0);
  var kr = (keys['d'] ? 1 : 0) - (keys['a'] ? 1 : 0);
  var mf = Math.max(-1, Math.min(1, moveF + kf));
  var mr = Math.max(-1, Math.min(1, moveR + kr));
  var mlen = Math.sqrt(mf*mf + mr*mr);
  if (mlen > 1){ mf /= mlen; mr /= mlen; } // 斜向不加速
  if (sprintT > 0 && mf > 0.25) speed *= 1.45;
  if (slideT > 0) speed = Math.max(speed, 6.2 + 3.4 * (slideT / SLIDE_DUR));
  // 输入平滑：摇杆回中不硬跳，起步和收步都更顺
  var ls = Math.min(1, dt * 10);
  moveFS += (mf - moveFS) * ls;
  moveRS += (mr - moveRS) * ls;
  var sy = Math.sin(yaw), cy = Math.cos(yaw);
  _vFwd.set(-sy, 0, -cy);
  _vRight.set(cy, 0, -sy);
  _vPos.copy(camera.position);
  _vPos.addScaledVector(_vFwd, moveFS * speed * dt);
  _vPos.addScaledVector(_vRight, moveRS * speed * dt);
  var p = _vPos;

  // 竞技场边界：四周围墙 + 硬夹紧双保险，不能走出地图
  p.x = Math.max(-MAP_LIMIT, Math.min(MAP_LIMIT, p.x));
  p.z = Math.max(-MAP_LIMIT, Math.min(MAP_LIMIT, p.z));

  resolveCollision(p, 0.55);
  // 玩家不能被 AI 穿过：和敌人/队友保持一个身位
  for (var bi=0;bi<enemies.length;bi++){
    var bx = p.x - enemies[bi].position.x, bz = p.z - enemies[bi].position.z;
    var bd = Math.sqrt(bx*bx + bz*bz);
    if (bd > 0.0001 && bd < 0.92){ p.x = enemies[bi].position.x + bx/bd*0.92; p.z = enemies[bi].position.z + bz/bd*0.92; }
  }
  for (var ti=0;ti<teammates.length;ti++){
    var tx = p.x - teammates[ti].position.x, tz = p.z - teammates[ti].position.z;
    var td = Math.sqrt(tx*tx + tz*tz);
    if (td > 0.0001 && td < 0.92){ p.x = teammates[ti].position.x + tx/td*0.92; p.z = teammates[ti].position.z + tz/td*0.92; }
  }
  resolveCollision(p, 0.55);
  p.x = Math.max(-MAP_LIMIT, Math.min(MAP_LIMIT, p.x));
  p.z = Math.max(-MAP_LIMIT, Math.min(MAP_LIMIT, p.z));
  // 移动时轻微镜头晃动，叠加蹲下视高与跳跃高度
  var m = Math.min(1, Math.abs(moveFS) + Math.abs(moveRS));
  var bob = Math.sin(clock.elapsedTime * 9) * 0.018 * m;
  landPunch *= Math.pow(0.02, dt);
  camera.position.set(p.x + leanX * Math.cos(yaw), eyeH + jumpY + bob - landPunch,
                      p.z - leanX * Math.sin(yaw));
}

function acquireTarget(bot, team){
  _targetObj = null; _targetKind = 0; _targetDist = 1e9;
  if (team === 'ally'){
    for (var i=0;i<enemies.length;i++){
      var e = enemies[i];
      var d = Math.sqrt((e.position.x-bot.position.x)*(e.position.x-bot.position.x) + (e.position.z-bot.position.z)*(e.position.z-bot.position.z));
      if (d < _targetDist){ _targetDist = d; _targetObj = e; _targetKind = 2; _targetPos.set(e.position.x, 1.25, e.position.z); }
    }
  } else {
    for (var j=0;j<teammates.length;j++){
      var a = teammates[j];
      var ad = Math.sqrt((a.position.x-bot.position.x)*(a.position.x-bot.position.x) + (a.position.z-bot.position.z)*(a.position.z-bot.position.z));
      if (ad < _targetDist){ _targetDist = ad; _targetObj = a; _targetKind = 1; _targetPos.set(a.position.x, 1.25, a.position.z); }
    }
    if (!dead){
      var pd = Math.sqrt((camera.position.x-bot.position.x)*(camera.position.x-bot.position.x) + (camera.position.z-bot.position.z)*(camera.position.z-bot.position.z));
      if (pd < _targetDist){ _targetDist = pd; _targetObj = null; _targetKind = 0; _targetPos.set(camera.position.x, 1.40, camera.position.z); }
    }
  }
  return _targetDist < 1e8;
}

function botCanSee(bot, targetPos){
  _vFrom.set(bot.position.x, 1.35, bot.position.z);
  _vTo.copy(targetPos);
  var d = _vFrom.distanceTo(_vTo);
  _vDir.copy(_vTo).sub(_vFrom).normalize();
  _raySee.set(_vFrom, _vDir, 0.2, Math.max(0.2, d - 0.25));
  return _raySee.intersectObjects(walls, false).length === 0;
}

function botShoot(bot, targetPos, team){
  _vFrom.set(bot.position.x, 1.35, bot.position.z);
  _vTo.copy(targetPos);
  var d = _vFrom.distanceTo(_vTo);
  if (d > 42) return;
  _vDir.copy(_vTo).sub(_vFrom).normalize();
  _raySee.set(_vFrom, _vDir, 1, d + 1);
  if (_raySee.intersectObjects(walls, false).length > 0) return;

  var spread = bot.userData.type === 'heavy' ? 0.030 : (bot.userData.type === 'runner' ? 0.062 : (bot.userData.type === 'ally' ? 0.050 : 0.048));
  var dirCopy = _vDir.clone();
  dirCopy.x += (Math.random()-0.5) * spread;
  dirCopy.y += (Math.random()-0.5) * spread * 0.7;
  dirCopy.z += (Math.random()-0.5) * spread;
  dirCopy.normalize();

  sfxShot();
  if (bot.userData.muzzle){
    bot.userData.muzzle.material.opacity = 1;
    setTimeout(function(){ if (bot.userData.muzzle) bot.userData.muzzle.material.opacity = 0; }, 70);
  }
  if (!_botBulletGeo) {
    _botBulletGeo = new THREE.SphereGeometry(0.11, 6, 5);
    _botBulletMatAlly = new THREE.MeshBasicMaterial({color:0x7dd3fc});
    _botBulletMatEnemy = new THREE.MeshBasicMaterial({color:0xff5544});
  }
  var mesh = new THREE.Mesh(_botBulletGeo, team === 'ally' ? _botBulletMatAlly : _botBulletMatEnemy);
  mesh.position.copy(_vFrom);
  scene.add(mesh);
  enemyBullets.push({obj:mesh, dir:dirCopy, speed:24, life:2.8, dmg:(bot.userData.dmg||10), team:team, shared:true});
}

// 2D 线段与掩体 AABB 的首次相交检测，给 AI 提供绕障航点
function segFirstWall(x, z, tx, tz, margin){
  var sx = tx - x, sz = tz - z;
  var bestT = 1.02, bestWall = null;
  for (var i=0;i<walls.length;i++){
    var b = walls[i].userData.aabb;
    if (!b) continue;
    var minx = b.min.x - margin, maxx = b.max.x + margin;
    var minz = b.min.z - margin, maxz = b.max.z + margin;
    var tmin = 0, tmax = 1;
    if (Math.abs(sx) < 1e-6){ if (x < minx || x > maxx) continue; }
    else {
      var t1 = (minx - x) / sx, t2 = (maxx - x) / sx;
      if (t1 > t2){ var tt = t1; t1 = t2; t2 = tt; }
      tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2);
      if (tmin > tmax) continue;
    }
    if (Math.abs(sz) < 1e-6){ if (z < minz || z > maxz) continue; }
    else {
      var t3 = (minz - z) / sz, t4 = (maxz - z) / sz;
      if (t3 > t4){ var tq = t3; t3 = t4; t4 = tq; }
      tmin = Math.max(tmin, t3); tmax = Math.min(tmax, t4);
      if (tmin > tmax) continue;
    }
    if (tmin >= 0 && tmin <= 1 && tmin < bestT){ bestT = tmin; bestWall = walls[i]; }
  }
  return bestWall ? {t:bestT, wall:bestWall} : null;
}

function botWaypoint(x, z, tx, tz){
  var hit = segFirstWall(x, z, tx, tz, 0.62);
  if (!hit) return null;
  var b = hit.wall.userData.aabb;
  var m = 0.95, best = null, bestScore = 1e9;
  var corners = [
    [b.min.x - m, b.min.z - m], [b.max.x + m, b.min.z - m],
    [b.max.x + m, b.max.z + m], [b.min.x - m, b.max.z + m]
  ];
  for (var i=0;i<corners.length;i++){
    var cx = Math.max(-MAP_LIMIT + 0.45, Math.min(MAP_LIMIT - 0.45, corners[i][0]));
    var cz = Math.max(-MAP_LIMIT + 0.45, Math.min(MAP_LIMIT - 0.45, corners[i][1]));
    var sub = segFirstWall(x, z, cx, cz, 0.50);
    if (sub && sub.wall !== hit.wall && sub.t < 0.92) continue;
    var score = Math.sqrt((cx-x)*(cx-x)+(cz-z)*(cz-z)) + Math.sqrt((cx-tx)*(cx-tx)+(cz-tz)*(cz-tz));
    if (score < bestScore){ bestScore = score; best = {x:cx, z:cz}; }
  }
  return best;
}

function botMoveStep(bot, tx, tz, speed, dt, side, phase){
  var wp = botWaypoint(bot.position.x, bot.position.z, tx, tz);
  var gx = wp ? wp.x : tx, gz = wp ? wp.z : tz;
  var gdx = gx - bot.position.x, gdz = gz - bot.position.z;
  var gd = Math.sqrt(gdx*gdx + gdz*gdz);
  if (gd < 0.01) return false;
  var nx = bot.position.x + gdx/gd * speed * dt;
  var nz = bot.position.z + gdz/gd * speed * dt;
  // 沿墙横移一点，避免正对墙角反复顶死
  if (wp){
    nx += (-gdz/gd) * speed * dt * 0.28 * side;
    nz += ( gdx/gd) * speed * dt * 0.28 * side;
  }
  _vEnemy.set(nx, 0, nz);
  resolveCollision(_vEnemy, 0.5);
  bot.position.x = _vEnemy.x;
  bot.position.z = _vEnemy.z;
  return true;
}

function updateEnemies(dt){
  var anyNear = false;
  var doBar = !updateEnemies._bt || performance.now() - updateEnemies._bt > 66;
  if (doBar) updateEnemies._bt = performance.now();
  for (var i=0;i<enemies.length;i++){
    var e = enemies[i];
    if (!acquireTarget(e, 'enemy')) continue;
    var dx = _targetPos.x - e.position.x;
    var dz = _targetPos.z - e.position.z;
    var dist = _targetDist;

    e.lookAt(_targetPos.x, e.position.y, _targetPos.z);

    var canSee = botCanSee(e, _targetPos);
    var movingNow = dist > 7 || !canSee;
    if (movingNow){
      var v = e.userData.speed || 2.1;
      var sx = -dz / dist, sz = dx / dist;
      var side = Math.sin(clock.elapsedTime * 1.4 + i * 2.1) > 0 ? 1 : -1;
      botMoveStep(e, _targetPos.x, _targetPos.z, v, dt, side, i);
    }

    var swing = movingNow ? Math.sin(clock.elapsedTime * 6.8 + e.userData.phase) * 0.55 : 0;
    if (e.userData.leftLeg){
      e.userData.leftLeg.rotation.x = swing;
      e.userData.rightLeg.rotation.x = -swing;
      e.userData.leftArm.rotation.x = -swing * 0.7;
      e.position.y = movingNow ? Math.abs(Math.sin(clock.elapsedTime * 6.8 + e.userData.phase)) * 0.035 : 0;
    }

    // 敌人之间、敌人与队友之间都不重叠（按 1.6m 网格取邻居，避免全量 O(n²)）
    var near = v59Neighbors(i);
    for (var jj=0;jj<near.length;jj++){
      var j = near[jj];
      if (j === i) continue;
      var ox = e.position.x - enemies[j].position.x;
      var oz = e.position.z - enemies[j].position.z;
      var od = Math.sqrt(ox*ox + oz*oz);
      if (od > 0.0001 && od < 1.05){
        var push = (1.05 - od) * 0.6;
        e.position.x += ox/od * push;
        e.position.z += oz/od * push;
      }
    }
    for (var k=0;k<teammates.length;k++){
      var tx = e.position.x - teammates[k].position.x;
      var tz = e.position.z - teammates[k].position.z;
      var td = Math.sqrt(tx*tx + tz*tz);
      if (td > 0.0001 && td < 1.0){
        var tp = (1.0 - td) * 0.5;
        e.position.x += tx/td * tp;
        e.position.z += tz/td * tp;
      }
    }
    resolveCollision(e.position, 0.5);
    // 中距离交火时横向拉枪线，别站桩当靶子
    if (dist < 18 && dist > 4 && canSee){
      var es = Math.sin(clock.elapsedTime * 2.2 + i * 1.7) > 0 ? 1 : -1;
      e.position.x += (-dz / dist) * e.userData.speed * dt * 0.45 * es;
      e.position.z += ( dx / dist) * e.userData.speed * dt * 0.45 * es;
      resolveCollision(e.position, 0.5);
    }

    if (_targetKind === 0 && dist < 2.2 && botCanSee(e, _targetPos)) anyNear = true;

    e.userData.fireCd -= dt;
    if (e.userData.fireCd <= 0 && dist < 36){
      e.userData.fireCd = (e.userData.fireMin || 1.1) + Math.random() * ((e.userData.fireMax || 2.6) - (e.userData.fireMin || 1.1));
      botShoot(e, _targetPos, 'enemy');
    }

    // 血条朝向 15Hz 更新就够，别每帧 8 次矩阵重算
    if (doBar) e.userData.bar.lookAt(camera.position);
  }
  enemyNearDamageAcc = anyNear ? enemyNearDamageAcc : 0;
  if (anyNear && enemyNearDamageAcc <= 0) enemyNearDamageAcc = 0.05;
}

function updateAllies(dt){
  for (var i=0;i<teammates.length;i++){
    var a = teammates[i];
    if (!acquireTarget(a, 'ally')) continue;
    if (allyMode === 'hold'){
      var hd0 = Math.sqrt((a.position.x-allyAnchor.x)*(a.position.x-allyAnchor.x) + (a.position.z-allyAnchor.z)*(a.position.z-allyAnchor.z));
      if (hd0 > 2.6) botMoveStep(a, allyAnchor.x, allyAnchor.z, (a.userData.speed||2.4), dt, 1, i);
    } else if (allyMode === 'follow'){
      var pd0 = Math.sqrt((a.position.x-camera.position.x)*(a.position.x-camera.position.x) + (a.position.z-camera.position.z)*(a.position.z-camera.position.z));
      if (pd0 > 6.5) botMoveStep(a, camera.position.x, camera.position.z, (a.userData.speed||2.4)*1.15, dt, 1, i);
    }
    var dx = _targetPos.x - a.position.x;
    var dz = _targetPos.z - a.position.z;
    var dist = _targetDist;
    if (dist < 0.001) continue;

    a.lookAt(_targetPos.x, a.position.y, _targetPos.z);

    var canSee = botCanSee(a, _targetPos);
    var advance = (dist > 11 || !canSee) ? 1 : 0;
    var sx = -dz / dist, sz = dx / dist;
    var strafe = (dist > 4 && dist < 12) ? Math.sin(clock.elapsedTime * 1.7 + i * 1.9) * 0.5 : 0;
    var v = a.userData.speed || 2.4;
    if (Math.abs(advance) > 0.1){
      var side = Math.sin(clock.elapsedTime * 1.2 + i * 2.4) > 0 ? 1 : -1;
      botMoveStep(a, _targetPos.x, _targetPos.z, v, dt, side, i+6);
    }
    var movingNow = Math.abs(advance) > 0.1 || Math.abs(strafe) > 0.05;
    var swing = movingNow ? Math.sin(clock.elapsedTime * 6.4 + a.userData.phase) * 0.5 : 0;
    if (a.userData.leftLeg){
      a.userData.leftLeg.rotation.x = swing;
      a.userData.rightLeg.rotation.x = -swing;
      a.userData.leftArm.rotation.x = -swing * 0.65;
      a.position.y = movingNow ? Math.abs(Math.sin(clock.elapsedTime * 6.4 + a.userData.phase)) * 0.03 : 0;
    }

    for (var j=0;j<teammates.length;j++){
      if (j === i) continue;
      var ox = a.position.x - teammates[j].position.x;
      var oz = a.position.z - teammates[j].position.z;
      var od = Math.sqrt(ox*ox + oz*oz);
      if (od > 0.0001 && od < 1.05){
        var push = (1.05 - od) * 0.55;
        a.position.x += ox/od * push;
        a.position.z += oz/od * push;
      }
    }

    var asx = -dz / dist, asz = dx / dist;
    if (!advance && Math.abs(strafe) > 0.15 && dist > 2.2){
      a.position.x += asx * strafe * v * dt;
      a.position.z += asz * strafe * v * dt;
      resolveCollision(a.position, 0.5);
    }
    resolveCollision(a.position, 0.5);
    a.userData.fireCd -= dt;
    if (a.userData.fireCd <= 0 && dist < 34 && botCanSee(a, _targetPos)){
      a.userData.fireCd = (a.userData.fireMin || 1.15) + Math.random() * ((a.userData.fireMax || 2.35) - (a.userData.fireMin || 1.15));
      botShoot(a, _targetPos, 'ally');
    }

    a.userData.bar.lookAt(camera.position);
  }
}

function updateBullets(dt){
  for (var i=enemyBullets.length-1;i>=0;i--){
    var b = enemyBullets[i];
    var step = b.speed * dt;
    _vPrev.copy(b.obj.position);
    b.obj.position.addScaledVector(b.dir, step);
    b.life -= dt;

    _rayBullet.set(_vPrev, b.dir, 0, step + 0.15);
    if (_rayBullet.intersectObjects(walls, false).length > 0){
      spawnImpact(b.obj.position);
      scene.remove(b.obj);
      enemyBullets.splice(i,1);
      continue;
    }

    var hit = false;
    if (b.team === 'ally'){
      for (var j=0;j<enemies.length;j++){
        var e = enemies[j];
        var edx = b.obj.position.x - e.position.x;
        var edz = b.obj.position.z - e.position.z;
        var edy = b.obj.position.y - 1.30;
        if (edx*edx + edz*edz < 0.38 && Math.abs(edy) < 1.05){
          damageEnemyByAlly(e, b.dmg || 10, b.obj.position);
          hit = true; break;
        }
      }
    } else {
      if (!dead){
        var dx = b.obj.position.x - camera.position.x;
        var dz = b.obj.position.z - camera.position.z;
        var dy = b.obj.position.y - 1.40;
        if (dx*dx + dz*dz < 0.38 && Math.abs(dy) < 1.1){
          hurtPlayer(b.dmg || 11, b.obj.position);
          hit = true;
        }
      }
      if (!hit){
        for (var k=0;k<teammates.length;k++){
          var a = teammates[k];
          var adx = b.obj.position.x - a.position.x;
          var adz = b.obj.position.z - a.position.z;
          var ady = b.obj.position.y - 1.28;
          if (adx*adx + adz*adz < 0.38 && Math.abs(ady) < 1.05){
            damageAlly(a, b.dmg || 10, b.obj.position);
            hit = true; break;
          }
        }
      }
    }

    if (hit || b.life <= 0){ scene.remove(b.obj); enemyBullets.splice(i,1); }
  }
}

function updateTracers(dt){
  for (var i=tracers.length-1;i>=0;i--){
    var t = tracers[i];
    t.life -= dt;
    if (t.shrink){
      var s = Math.max(0.001, t.life / 0.16);
      t.obj.scale.setScalar(s);
    } else {
      t.obj.material.opacity = Math.max(0, t.life / 0.08 * 0.85);
    }
    if (t.life <= 0){
      scene.remove(t.obj);
      if (t.pooled === 'tracer'){
        if (tracerPool.length < 24) tracerPool.push(t.obj);
      } else if (t.pooled === 'impact'){
        if (impactPool.length < 16) impactPool.push(t.obj);
      } else {
        disposeObj(t.obj);
      }
      tracers.splice(i,1);
    }
  }
}

function updateGun(dt){
  if (!gunGroup) return;
  recoil = Math.max(0, recoil - dt * 6.5);
  if (reloading){
    if (running && !paused && !dead){
      reloadT = Math.max(0, reloadT - dt);
      var rfill = document.querySelector('#reloadbar i');
      if (rfill) rfill.style.width = Math.round((1 - reloadT / 1.1) * 100) + '%';
      if (reloadT <= 0){
        ammo = AMMO_MAX;
        reloading = false;
        updateAmmoHud();
      }
    }
  } else if (reloadT > 0) {
    reloadT = Math.max(0, reloadT - dt);
  }
  var kick = recoil * 0.07;
  gunGroup.position.z = GUN_BASE_Z + kick;

  // 换弹动作：枪身下沉、侧转、再回位
  if (reloadT > 0){
    var k = 1 - reloadT / 1.1;
    var dip = Math.sin(k * Math.PI);
    gunGroup.position.y = GUN_BASE_Y - dip * 0.20;
    gunGroup.rotation.x = -dip * 0.38;
    gunGroup.rotation.z = dip * 0.55;
    gunGroup.position.x = 0.22 + dip * 0.06;
  } else {
    gunGroup.position.y = GUN_BASE_Y + ((moveF !== 0 || moveR !== 0)
      ? Math.sin(clock.elapsedTime * 9) * 0.010 : 0);
    gunGroup.rotation.x = -recoil * 0.20;
    gunGroup.rotation.z = 0;
    gunGroup.position.x = 0.22;
  }
}

function loadBest(){
  try {
    var b = JSON.parse(localStorage.getItem('ik_fps_best') || '{}');
    if (b && typeof b.kills === 'number') return {kills:b.kills, wave:b.wave || 1, score:b.score || 0};
  } catch(e) {}
  return {kills:0, wave:1, score:0};
}

function updateBestLabel(){
  var b = loadBest();
  var el = document.getElementById('best');
  if (el) el.textContent = (b.kills > 0 || b.score > 0) ? ('最高纪录：得分 ' + b.score + ' · 击杀 ' + b.kills) : '最高纪录：--';
}

// ---------- 游戏界面显隐 ----------
function setPlayUi(on){
  var ids = ['hud','radar','feed','crosshair','hitmarker','damage','hitdir','lowhp','banner','combo','headshot','joystick','reload','fire','jump','crouch','ads','gyroquick','pause','dmgpop'];
  for (var i=0;i<ids.length;i++){
    var el = document.getElementById(ids[i]);
    if (el) el.style.display = on ? '' : 'none';
  }
}

// ---------- 跳跃 / 蹲下 ----------
function resetStance(){
  jumpY = 0; jumpV = 0; jumpCd = 0; crouched = false; eyeH = 1.7;
  var cb = document.getElementById('crouch');
  if (cb) cb.classList.remove('on');
  if (typeof resetAds === 'function') resetAds();
}
function toggleAds(){
  if (!running || dead || paused || matchEnded) return;
  adsOn = !adsOn;
  var b = document.getElementById('ads');
  if (b) b.classList.toggle('on', adsOn);
  if (navigator.vibrate) navigator.vibrate(8);
}

function doJump(){
  if (!running || dead || paused || matchEnded) return;
  if (jumpCd > 0 || jumpY > 0.02) return;
  jumpV = 2.9; jumpCd = 0.55;
  if (navigator.vibrate) navigator.vibrate(10);
}
function toggleCrouch(){
  if (!running || dead || paused || matchEnded) return;
  crouched = !crouched;
  var cb = document.getElementById('crouch');
  if (cb) cb.classList.toggle('on', crouched);
  if (navigator.vibrate) navigator.vibrate(8);
}


// ---------- 局域网单挑 ----------
function lanApi(){
  try { return window.IKLan || null; } catch(e){ return null; }
}
function lanAvailable(){
  var a = lanApi();
  try { return !!(a && a.startHost && a.join && a.poll && a.send); } catch(e){ return false; }
}
var LANWS = { sock: null, ip: '', connected: false };

/* ---------- 私有云端中转 ---------- */
function cloudNormalizeBase(s){
  s = String(s || '').trim().replace(/\/+$/, '');
  if (!s) return '';
  if (!/^https?:\/\//i.test(s)) s = 'https://' + s;
  return s;
}
function cloudBase(){
  if (CLOUD.base) return CLOUD.base;
  var s = '';
  try { s = window.IK_CLOUD_BASE || ''; } catch (e) {}
  if (!s) { try { s = localStorage.getItem('ik_cloud_base') || ''; } catch (e) {} }
  if (!s && (location.protocol === 'http:' || location.protocol === 'https:')) s = location.origin;
  CLOUD.base = cloudNormalizeBase(s);
  return CLOUD.base;
}
function cloudLoadConfig(){
  if (cloudBase()) return;
  if (CLOUD.configLoading) return;
  CLOUD.configLoading = true;
  fetch('https://3115703202.github.io/ik-tools/cloud.json', { cache: 'no-store' })
    .then(function(r){ return r.json(); })
    .then(function(j){
      if (j && j.base) {
        cloudSetBase(j.base);
        var el = document.getElementById('lancloud');
        if (el) el.value = CLOUD.base;
        if (typeof refreshLanStatus === 'function') refreshLanStatus();
      }
    })
    .catch(function(){})
    .then(function(){ CLOUD.configLoading = false; });
}
function cloudSetBase(s){
  var v = cloudNormalizeBase(s);
  CLOUD.base = v;
  try { window.IK_CLOUD_BASE = v; } catch (e) {}
  try { if (v) localStorage.setItem('ik_cloud_base', v); } catch (e) {}
  try { var a = lanApi(); if (a && a.setCloudBase) a.setCloudBase(v); } catch (e) {}
}
function cloudApi(path){ return cloudBase() + path; }
function cloudWsUrl(base, code, role){
  var ws = String(base || '').replace(/^https:/i, 'wss:').replace(/^http:/i, 'ws:');
  return ws + '/fps/ws?code=' + encodeURIComponent(code) + '&role=' + encodeURIComponent(role);
}
function cloudHostToken(){
  try { return localStorage.getItem('ik_host_token') || ''; } catch (e) { return ''; }
}
function cloudSetHostToken(t){
  try { if (t) localStorage.setItem('ik_host_token', t); else localStorage.removeItem('ik_host_token'); } catch (e) {}
}
function cloudPost(path, body, token){
  return fetch(cloudApi(path), {
    method: 'POST',
    headers: token ? { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token } : { 'Content-Type': 'application/json' },
    body: JSON.stringify(body || {})
  }).then(function (r) {
    return r.json().catch(function () { return {}; }).then(function (j) {
      j._status = r.status;
      return j;
    });
  });
}
function cloudDisconnect(){
  CLOUD.manualClose = true;
  if (CLOUD.retryTimer) { clearTimeout(CLOUD.retryTimer); CLOUD.retryTimer = null; }
  try { if (CLOUD.ws) CLOUD.ws.close(); } catch (e) {}
  CLOUD.ws = null; CLOUD.connected = false; CLOUD.peer = false;
  lanConnected = false;
}
function cloudCreateRoom(){
  var base = cloudBase();
  if (!base) { setLanMsg('先填服务器地址，例如 https://你的应用.altare.gg', true); return; }
  var pwdEl = document.getElementById('lanpwd');
  var pwd = pwdEl ? String(pwdEl.value || '').trim() : '';
  var token = cloudHostToken();
  setLanMsg('正在开房…', false);
  var go = function (tk) {
    return cloudPost('/api/fps/room', {}, tk).then(function (j) {
      if (!j.ok) {
        if (j._status === 401) {
          cloudSetHostToken('');
          setLanMsg('开发者密码不对或已过期，请重新填写', true);
          return;
        }
        setLanMsg(j.error || '开房失败', true);
        return;
      }
      if (pwdEl) pwdEl.value = '';
      CLOUD.code = j.code; CLOUD.role = 'host'; CLOUD.hostToken = tk;
      lanRole = 'host';
      cloudConnect(j.code, 'host');
      setLanMsg('房间已创建：' + j.code + '，把房间码发给朋友', false);
    });
  };
  var run = function () {
    if (pwd) {
      return cloudPost('/api/auth', { password: pwd }).then(function (j) {
        if (!j.ok || !j.hostToken) { setLanMsg(j.error || '开发者密码不对', true); return; }
        cloudSetHostToken(j.hostToken);
        token = j.hostToken;
        return go(token);
      });
    }
    if (!token) { setLanMsg('第一次开房要填开发者密码；之后会自动记住令牌', true); return; }
    return go(token);
  };
  run().catch(function (e) { setLanMsg('开房失败：' + (e.message || e), true); });
}
function cloudJoinRoom(){
  var base = cloudBase();
  if (!base) { setLanMsg('先填服务器地址，例如 https://你的应用.altare.gg', true); return; }
  var el = document.getElementById('lanaddr');
  var code = String(el ? el.value : '').trim().toUpperCase();
  if (!code || code.length < 4) { setLanMsg('请输入房主给你的房间码', true); return; }
  setLanMsg('正在加入房间 ' + code + '…', false);
  cloudPost('/api/fps/join', { code: code }).then(function (j) {
    if (!j.ok) { setLanMsg(j.error || '加入失败', true); return; }
    CLOUD.code = j.code; CLOUD.role = 'guest'; CLOUD.hostToken = '';
    lanRole = 'guest';
    cloudConnect(j.code, 'guest');
    setLanMsg('已加入房间 ' + j.code + '，等房主开始', false);
  }).catch(function (e) { setLanMsg('加入失败：' + (e.message || e), true); });
}
function cloudConnect(code, role){
  cloudDisconnect();
  CLOUD.manualClose = false;
  CLOUD.code = code; CLOUD.role = role;
  CLOUD.connected = false; CLOUD.peer = false;
  var base = cloudBase();
  var ws;
  try { ws = new WebSocket(cloudWsUrl(base, code, role)); } catch (e) { setLanMsg('连接中转失败：' + e, true); return; }
  CLOUD.ws = ws;
  ws.onopen = function () {
    CLOUD.connected = true;
    if (role === 'host') {
      var tk = CLOUD.hostToken || cloudHostToken();
      if (tk) { try { ws.send(JSON.stringify({ t: 'auth', token: tk })); } catch (e) {} }
    }
    refreshLanStatus();
    setLanMsg(role === 'host' ? '已连上中转，等待朋友加入…' : '已连上中转，等待房主开始…', false);
  };
  ws.onmessage = function (ev) {
    var m;
    try { m = JSON.parse(ev.data); } catch (e) { return; }
    if (m && m.t === 'sys') {
      if (m.ev === 'peer') {
        CLOUD.peer = true; lanConnected = true; lanPeer = '房间 ' + CLOUD.code;
        refreshLanStatus();
        setLanMsg('对手已加入房间 ' + CLOUD.code + ' · 可以开始', false);
        banner('对手已加入', '#86efac');
      } else if (m.ev === 'waiting') {
        CLOUD.peer = false; lanConnected = false;
        refreshLanStatus();
      } else if (m.ev === 'peer-left') {
        CLOUD.peer = false; lanConnected = false;
        refreshLanStatus();
        setLanMsg('对手已离开，房间还在，等他重新加入', true);
      } else if (m.ev === 'room-closed') {
        CLOUD.connected = false; CLOUD.peer = false; lanConnected = false;
        refreshLanStatus();
        setLanMsg(m.reason || '房间已关闭', true);
      } else if (m.ev === 'error') {
        setLanMsg(m.reason || '中转提示错误', true);
      } else if (m.ev === 'authed') {
        setLanMsg('开发者身份已确认，等待朋友加入…', false);
      }
      return;
    }
    try { handleLanMessage(m); } catch (e) {}
  };
  ws.onclose = function () {
    CLOUD.connected = false; CLOUD.peer = false; lanConnected = false;
    CLOUD.ws = null;
    refreshLanStatus();
    if (CLOUD.manualClose) return;
    setLanMsg('中转已断开，正在重连…', true);
    if (CLOUD.code) {
      CLOUD.retryTimer = setTimeout(function () {
        if (!CLOUD.manualClose && CLOUD.code) cloudConnect(CLOUD.code, CLOUD.role);
      }, 2000);
    }
  };
  ws.onerror = function () { setLanMsg('连不上中转，检查服务器地址和网络', true); };
}
function netSendRaw(str){
  try {
    if (CLOUD.ws && CLOUD.ws.readyState === 1) { CLOUD.ws.send(str); return; }
  } catch (e) {}
  try {
    if (LANWS.sock && LANWS.sock.readyState === 1) { LANWS.sock.send(str); return; }
  } catch (e) {}
  var a = lanApi();
  try { if (a) a.send(str); } catch (e) {}
}
function lanConnect(ip){
  var host = String(ip || '').trim();
  if (!host) { setLanMsg('IP 为空', true); return; }
  if (CLOUD.ws) cloudDisconnect();
  lanManualClose = true;
  try { if (LANWS.sock) { LANWS.sock.onclose = null; LANWS.sock.close(); } } catch (e) {}
  lanManualClose = false;
  LANWS.ip = host; LANWS.connected = false;
  try {
    var ws = new WebSocket('ws://' + host + ':45873/');
    LANWS.sock = ws;
    ws.onopen = function () {
      LANWS.connected = true;
      lanConnected = true; lanPeer = host;
      setLanMsg('已连接 ' + host, false);
      refreshLanStatus();
    };
    ws.onmessage = function (ev) {
      try { handleLanMessage(JSON.parse(ev.data)); } catch (e) {}
    };
    ws.onclose = function () {
      LANWS.connected = false;
      var was = lanConnected;
      lanConnected = false;
      refreshLanStatus();
      if (was && !lanManualClose){
        setLanMsg('连接断开，正在重连…', true);
        setTimeout(function(){ if (!lanConnected && !lanManualClose) lanConnect(ip); }, 1500);
      } else {
        setLanMsg('连接已断开', true);
      }
    };
    ws.onerror = function () { setLanMsg('连接失败：确认同一 Wi-Fi、房间码正确', true); };
  } catch (e) { setLanMsg('连接失败：' + e, true); }
}
window.IKLanOn = function (json) {
  try { handleLanMessage(JSON.parse(json)); } catch (e) {}
};
function lanSend(o){
  try { netSendRaw(JSON.stringify(o)); } catch(e){}
}
function setLanMsg(text, err){
  var el = document.getElementById('lanmsg');
  if (!el) return;
  el.textContent = text;
  if (err) el.classList.add('err'); else el.classList.remove('err');
}
function refreshLanStatus(){
  var a = lanApi();
  var raw = 'idle', detail = '', st = 'idle';
  if (a){
    try { raw = a.status() || 'idle'; } catch(e){ raw = 'idle'; }
  }
  var parts = String(raw).split('|');
  st = parts[0] || 'idle';
  detail = parts[1] || '';
  if (CLOUD.ws && CLOUD.connected) {
    st = CLOUD.peer ? 'connected' : (CLOUD.role === 'host' ? 'hosting' : 'connecting');
    detail = '房间 ' + CLOUD.code;
  } else if (LANWS.connected) {
    st = 'connected'; detail = LANWS.ip;
  }
  lanStatus = st;
  lanConnected = (st === 'connected');
  lanPeer = detail;

  var badge = document.getElementById('lanbadge');
  if (badge){
    var map = {idle:'未连接', hosting:'等待对手', connecting:'连接中', connected:'已连接', closed:'已断开', error:'连接失败'};
    badge.textContent = CLOUD.ws ? (CLOUD.peer ? '已连接' : (CLOUD.connected ? '等待对手' : '重连中')) : (map[st] || st);
    badge.classList.toggle('ok', st === 'connected');
  }
  var ipEl = document.getElementById('lanip');
  if (ipEl){
    if (CLOUD.ws || CLOUD.code){
      ipEl.textContent = CLOUD.code ? ('房间 ' + CLOUD.code) : '--';
    } else if (st === 'hosting'){
      var ip = '';
      try { ip = a ? a.localIp() : ''; } catch(e){}
      var port = LAN_PORT;
      try { if (a && a.port) port = a.port(); } catch(e){}
      ipEl.textContent = (ip || '本机 IP 获取失败') + ':' + port;
    } else if (detail){
      ipEl.textContent = detail;
    } else if (!lanConnected){
      ipEl.textContent = '--';
    }
  }
  if (CLOUD.ws && CLOUD.connected) {
    if (st === 'connected') setLanMsg('对手已加入房间 ' + CLOUD.code + ' · 可以开始单挑', false);
    else if (st === 'hosting') setLanMsg('房间 ' + CLOUD.code + ' 已创建，把房间码发给朋友', false);
    else setLanMsg('正在进入房间 ' + CLOUD.code + '…', false);
  } else if (CLOUD.code && !CLOUD.manualClose) {
    setLanMsg('中转断开，正在重连房间 ' + CLOUD.code + '…', true);
  } else if (!lanAvailable()) {
    setLanMsg('浏览器预览没有局域网通道；公网单挑请填服务器地址和房间码。', true);
  } else if (st === 'error'){
    setLanMsg('连接失败：' + (detail || '检查两台手机是否在同一 Wi-Fi'), true);
  } else if (st === 'connected'){
    setLanMsg('已连接 ' + (detail || '对手') + ' · 可以开始单挑', false);
  } else if (st === 'hosting'){
    setLanMsg('房间已创建，等待另一台手机输入上面的地址加入…', false);
  } else if (st === 'connecting'){
    setLanMsg('正在连接主机…', false);
  } else if (st === 'closed'){
    setLanMsg('连接已断开，重新创建或加入房间', true);
  }

  var btn = document.getElementById('btnstart');
  var hint = document.getElementById('startHint');
  if (MODE === 'lan'){
    if (btn) btn.disabled = !lanConnected;
    if (hint) hint.textContent = lanConnected ? '点击开始 · 先到 10 杀' : '先创建或加入房间';
  } else {
    if (btn) btn.disabled = false;
    if (hint) hint.textContent = '按住红色按钮连发';
  }
}
function setGameMode(m){
  MODE = (m === 'lan') ? 'lan' : 'arena';
  var a = document.getElementById('modeArena');
  var l = document.getElementById('modeLan');
  var box = document.getElementById('lanbox');
  if (a) a.classList.toggle('on', MODE === 'arena');
  if (l) l.classList.toggle('on', MODE === 'lan');
  if (box) box.classList.toggle('on', MODE === 'lan');
  var startEl = document.getElementById('start');
  if (startEl) startEl.classList.toggle('lanmode', MODE === 'lan');
  var qT = document.getElementById('qTarget');
  var qA = document.getElementById('qAlly');
  var qE = document.getElementById('qEnemy');
  var qH = document.getElementById('qHead');
  var qAL = document.getElementById('qAllyL');
  var qEL = document.getElementById('qEnemyL');
  var qHL = document.getElementById('qHeadL');
  if (MODE === 'lan'){
    if (qT) qT.textContent = '10';
    if (qA) qA.textContent = '0';
    if (qE) qE.textContent = '1';
    if (qH) qH.textContent = '2.5×';
    if (qAL) qAL.textContent = 'AI 队友';
    if (qEL) qEL.textContent = '真人对手';
    if (qHL) qHL.textContent = '爆头伤害';
  } else {
    if (qT) qT.textContent = '20';
    if (qA) qA.textContent = '4';
    if (qE) qE.textContent = '5';
    if (qH) qH.textContent = '2.5×';
    if (qAL) qAL.textContent = 'AI 队友';
    if (qEL) qEL.textContent = 'AI 敌人';
    if (qHL) qHL.textContent = '爆头伤害';
  }
  refreshLanStatus();
}
function setupLanUI(){
  var arenaBtn = document.getElementById('modeArena');
  var lanBtn = document.getElementById('modeLan');
  var hostBtn = document.getElementById('lanhost');
  var joinBtn = document.getElementById('lanjoin');
  var addr = document.getElementById('lanaddr');
  var baseEl = document.getElementById('lancloud');
  if (baseEl) {
    var b = cloudBase();
    if (b) baseEl.value = b;
    else cloudLoadConfig();
    baseEl.addEventListener('change', function(){ cloudSetBase(baseEl.value); });
  }
  if (arenaBtn) arenaBtn.addEventListener('click', function(e){ e.preventDefault(); setGameMode('arena'); if (typeof v55PickMode === 'function') v55PickMode('arena'); });
  if (lanBtn) lanBtn.addEventListener('click', function(e){ e.preventDefault(); setGameMode('lan'); if (typeof v55PickMode === 'function') v55PickMode('lan'); });
  if (hostBtn) hostBtn.addEventListener('click', function(e){
    e.preventDefault();
    if (baseEl && baseEl.value) cloudSetBase(baseEl.value);
    cloudCreateRoom();
  });
  if (joinBtn) joinBtn.addEventListener('click', function(e){
    e.preventDefault();
    if (baseEl && baseEl.value) cloudSetBase(baseEl.value);
    cloudJoinRoom();
  });
  setInterval(function(){
    if (MODE === 'lan' && !running) refreshLanStatus();
  }, 1200);
  refreshLanStatus();
}
function startLanGame(fromRemote){
  if (!fromRemote && !lanConnected){
    setLanMsg('还没连上对手，先创建或加入房间。', true);
    return;
  }
  initAudio();
  document.getElementById('start').style.display = 'none';
  document.getElementById('over').style.display = 'none';
  MODE = 'lan';
  lanStarted = true;
  setPlayUi(true);
  resetRun();
  running = true; paused = false; dead = false;
  document.getElementById('pause').style.display = 'flex';
  clock.start();
  sendLanState();
  if (!fromRemote) lanSend({t:'begin'});
}
function sendLanState(){
  if (MODE !== 'lan' || !lanConnected) return;
  lanSend({
    t:'s',
    x:Number(camera.position.x.toFixed(2)),
    z:Number(camera.position.z.toFixed(2)),
    yaw:Number(yaw.toFixed(3)),
    pitch:Number(pitch.toFixed(3)),
    hp:hp,
    c:crouched ? 1 : 0,
    j:jumpY > 0 ? 1 : 0,
    d:dead ? 1 : 0
  });
}
function spawnLanAvatar(){
  if (lanRemote) return;
  lanRemote = spawnBot('enemy');
  if (!lanRemote) { setLanMsg('对手模型创建失败，请重开房间', true); return; }
  enemies = enemies.filter(function(x){ return x !== lanRemote; });
  lanRemote.userData.type = 'lan';
  lanRemote.userData.hp = 100;
  lanRemote.userData.maxHp = 100;
  lanRemote.userData.dead = false;
  var z = (lanRole === 'guest') ? LAN_SPAWN : -LAN_SPAWN;
  lanRemote.position.set(0, 0, z);
  lanRemote.rotation.y = (lanRole === 'guest') ? 0 : Math.PI;
  resolveCollision(lanRemote.position, 0.55);
  lanRemote.visible = false;
  scene.add(lanRemote);
}
function respawnLanRemote(){
  if (!running || matchEnded) return;
  if (!lanRemote) spawnLanAvatar();
  if (!lanRemote) return;
  var z = (lanRole === 'guest') ? LAN_SPAWN : -LAN_SPAWN;
  lanRemote.position.set(0, 0, z);
  lanRemote.rotation.y = (lanRole === 'guest') ? 0 : Math.PI;
  lanRemote.userData.hp = 100;
  lanRemote.userData.maxHp = 100;
  lanRemote.userData.dead = false;
  lanRemote.visible = true;
  if (lanRemote.userData.bar){
    lanRemote.userData.bar.scale.x = 1;
    lanRemote.userData.bar.position.x = 0;
  }
}
function lanHitRemote(dmg, headshot, point){
  if (!lanRemote || !lanRemote.visible || lanRemote.userData.dead) return;
  lanRemote.userData.hp -= dmg;
  var ratio = Math.max(0, lanRemote.userData.hp) / (lanRemote.userData.maxHp || 100);
  if (lanRemote.userData.bar){
    lanRemote.userData.bar.scale.x = Math.max(0.001, ratio);
    lanRemote.userData.bar.position.x = -(0.7 * (1 - ratio)) / 2;
  }
  lanSend({t:'hit', d:Math.round(dmg), hs:headshot ? 1 : 0, fx:Number(camera.position.x.toFixed(2)), fz:Number(camera.position.z.toFixed(2))});
  if (lanRemote.userData.hp <= 0){
    lanRemote.userData.dead = true;
    lanRemote.visible = false;
    kills++; lanKills++; score += headshot ? 120 : 100;
    updateScoreHud();
    pushFeed('你 击倒 <b>对手</b>' + (headshot ? ' · 爆头' : ''), headshot ? '#fbbf24' : '#7dd3fc');
    banner('击倒对手', '#fbbf24');
    lanSend({t:'ko'});
    if (lanKills >= LAN_TARGET){ endMatch(true); return; }
    if (lanRespawnTimer) clearTimeout(lanRespawnTimer);
    lanRespawnTimer = setTimeout(respawnLanRemote, 2200);
  }
}
function lanDownPlayer(){
  if (dead || matchEnded) return;
  dead = true; firing = false; hp = 0; viewKickX = 0; viewKickY = 0;
  lanDeaths++;
  updateHpHud();
  pushFeed('你被对手击倒', '#f87171');
  updateWaveHud();
  var el = document.getElementById('down');
  if (el) el.style.display = 'flex';
  document.getElementById('pause').style.display = 'none';
  banner('你被击倒', '#f87171');
  lanSend({t:'s', x:Number(camera.position.x.toFixed(2)), z:Number(camera.position.z.toFixed(2)), yaw:Number(yaw.toFixed(3)), hp:0, d:1});
  if (lanDeaths >= LAN_TARGET){ endMatch(false); return; }
  if (playerRespawnTimer) clearTimeout(playerRespawnTimer);
  playerRespawnTimer = setTimeout(lanRespawnPlayer, 2200);
}
function lanRespawnPlayer(){
  playerRespawnTimer = null;
  if (!running || matchEnded) return;
  hp = 100; ammo = AMMO_MAX; reloading = false; reloadT = 0;
  if (reloadTimeout){ clearTimeout(reloadTimeout); reloadTimeout = null; }
  dead = false; firing = false; shake = 0; invulnT = 1.4; viewKickX = 0; viewKickY = 0;
  resetStance();
  var z = (lanRole === 'guest') ? -LAN_SPAWN : LAN_SPAWN;
  camera.position.set(0, 1.7, z);
  yaw = (lanRole === 'guest') ? Math.PI : 0;
  pitch = 0;
  updateHpHud();
  updateAmmoHud();
  var el = document.getElementById('down');
  if (el) el.style.display = 'none';
  document.getElementById('pause').style.display = 'flex';
  banner('重新投入战斗', '#7dd3fc');
  sendLanState();
}
function handleLanMessage(m){
  if (!m || !m.t) return;
  if (m.t === 's'){
    if (!lanRemote) spawnLanAvatar();
    if (!lanRemote) return;
    // 只记录目标点，渲染时插值，12.5Hz 也不会一跳一跳
    lanRemote.userData.tx = Number(m.x) || 0;
    lanRemote.userData.tz = Number(m.z) || 0;
    lanRemote.userData.tyaw = Number(m.yaw) || 0;
    if (!lanRemote.userData.inited){
      lanRemote.position.x = lanRemote.userData.tx;
      lanRemote.position.z = lanRemote.userData.tz;
      lanRemote.rotation.y = lanRemote.userData.tyaw;
      lanRemote.userData.inited = true;
    }
    lanRemote.userData.hp = Number(m.hp);
    lanRemote.visible = (Number(m.hp) > 0 && !m.d);
    if (lanRemote.userData.bar){
      var ratio = Math.max(0, Math.min(1, Number(m.hp) / (lanRemote.userData.maxHp || 100)));
      lanRemote.userData.bar.scale.x = Math.max(0.001, ratio);
      lanRemote.userData.bar.position.x = -(0.7 * (1 - ratio)) / 2;
    }
  } else if (m.t === 'hit'){
    if (dead || matchEnded) return;
    var d = Math.max(1, Math.min(100, Number(m.d) || 20));
    hurtPlayer(d, {x:Number(m.fx) || camera.position.x, z:Number(m.fz) || camera.position.z});
  } else if (m.t === 'ko'){
    lanDownPlayer();
  } else if (m.t === 'begin'){
    if (!running && lanConnected) { MODE = 'lan'; lanStarted = true; startLanGame(true); }
  }
}
function updateLan(dt){
  if (MODE !== 'lan') return;
  lanPollAcc += dt;
  if (lanPollAcc >= 0.05){
    lanPollAcc = 0;
    var a = lanApi();
    var raw = '';
    try { raw = a ? (a.poll() || '') : ''; } catch(e){ raw = ''; }
    if (raw){
      var lines = String(raw).split('\n');
      for (var i=0;i<lines.length;i++){
        var line = lines[i];
        if (!line) continue;
        try { handleLanMessage(JSON.parse(line)); } catch(e){}
      }
    }
  }
  if (lanRemote && lanRemote.userData.inited && lanRemote.visible){
    var lerp = Math.min(1, dt * 12);
    lanRemote.position.x += (lanRemote.userData.tx - lanRemote.position.x) * lerp;
    lanRemote.position.z += (lanRemote.userData.tz - lanRemote.position.z) * lerp;
    var dyaw = lanRemote.userData.tyaw - lanRemote.rotation.y;
    while (dyaw > Math.PI) dyaw -= Math.PI * 2;
    while (dyaw < -Math.PI) dyaw += Math.PI * 2;
    lanRemote.rotation.y += dyaw * Math.min(1, dt * 10);
  }
  if (running && !matchEnded && lanConnected){
    lanSendAcc += dt;
    if (lanSendAcc >= 0.08){ lanSendAcc = 0; sendLanState(); }
  }
}

// ---------- 游戏流程 ----------
function setPaused(v){
  if (!running || dead) return;
  paused = v;
  firing = false;
  document.getElementById('paused').style.display = v ? 'flex' : 'none';
  document.getElementById('pause').style.display = v ? 'none' : 'flex';
  if (v) { try { if (gyroCtl) gyroCtl.reset(); } catch(e){} }
  if (v && document.pointerLockElement && document.exitPointerLock) document.exitPointerLock();
}

window.IKPause = function(){
  if (running && !dead && !paused) setPaused(true);
};

function clearWorld(){
  if (playerRespawnTimer){ clearTimeout(playerRespawnTimer); playerRespawnTimer = null; }
  for (var i=enemies.length-1;i>=0;i--){ disposeObj(enemies[i]); scene.remove(enemies[i]); }
  enemies.length = 0;
  for (var a=teammates.length-1;a>=0;a--){ disposeObj(teammates[a]); scene.remove(teammates[a]); }
  teammates.length = 0;
  for (var j=enemyBullets.length-1;j>=0;j--){ scene.remove(enemyBullets[j].obj); }
  enemyBullets.length = 0;
  for (var k=tracers.length-1;k>=0;k--){ disposeObj(tracers[k].obj); scene.remove(tracers[k].obj); }
  tracers.length = 0;
  for (var c=corpses.length-1;c>=0;c--){ disposeObj(corpses[c].obj); scene.remove(corpses[c].obj); }
  corpses.length = 0;
  for (var q=particles.length-1;q>=0;q--){ disposeObj(particles[q].obj); scene.remove(particles[q].obj); }
  particles.length = 0;
  for (var pk=pickups.length-1;pk>=0;pk--){ disposeObj(pickups[pk].obj); scene.remove(pickups[pk].obj); }
  pickups.length = 0;
  if (lanRespawnTimer){ clearTimeout(lanRespawnTimer); lanRespawnTimer = null; }
  if (lanRemote){ disposeObj(lanRemote); scene.remove(lanRemote); lanRemote = null; }
  clearSpawnTimers();
}

function resetTransientTimers(){
  if (banner._t) clearTimeout(banner._t);
  if (killEnemy._ct) clearTimeout(killEnemy._ct);
  if (hurtPlayer._t) clearTimeout(hurtPlayer._t);
  if (showHeadshot._t) clearTimeout(showHeadshot._t);
  if (showHitmarker._t) clearTimeout(showHitmarker._t);
  if (muzzleTimeout) clearTimeout(muzzleTimeout);
  muzzleTimeout = null;
}

function resetRun(){
  clearWorld();
  resetTransientTimers();
  hp = HP_MAX; kills = 0; shots = 0; hitsCount = 0; headshots = 0; reloadT = 0;
  ammo = AMMO_MAX; reloading = false; score = 0; combo = 0; comboT = 0;
  wave = 1; waveKills = 0; dead = false; matchEnded = false;
  allyScore = 0; enemyScore = 0;
  if (MODE === 'lan'){ lanKills = 0; lanDeaths = 0; }
  yaw = 0; pitch = 0; moveF = 0; moveR = 0;
  resetStance();
  try { if (gyroCtl) gyroCtl.reset(); } catch(e){}
  firing = false; shake = 0; lastShot = 0; keys = {}; viewKickX = 0; viewKickY = 0;
  joyId = null; lookId = null; moveF = 0; moveR = 0;
  var st = document.getElementById('stick'); if (st){ st.style.left = '38px'; st.style.top = '38px'; }
  enemyNearDamageAcc = 0; fpsAcc = 0; fpsN = 0; quality = 1; invulnT = 0;
  if (reloadTimeout){ clearTimeout(reloadTimeout); reloadTimeout = null; }
  if (renderer) renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
  if (document.pointerLockElement && document.exitPointerLock) document.exitPointerLock();
  var spawnZ = (MODE === 'lan') ? ((lanRole === 'guest') ? -LAN_SPAWN : LAN_SPAWN) : 0;
  camera.position.set(0, 1.7, spawnZ);
  if (MODE === 'lan' && lanRole === 'guest') yaw = Math.PI;
  camera.rotation.set(0,0,0);
  camera.rotation.order = 'YXZ';

  document.getElementById('kills').textContent = '0';
  document.getElementById('acc').textContent = '0%';
  document.getElementById('wave').textContent = (MODE === 'lan') ? '单挑 · 你 0 : 0 对手' : '我方 0 : 0 敌方 · 友 4 · 难度 1';
  document.getElementById('combo').style.opacity = '0';
  updateScoreHud();
  document.getElementById('headshot').style.opacity = '0';
  document.getElementById('damage').style.opacity = '0';
  var dp = document.getElementById('dmgpop'); if (dp) dp.innerHTML = '';
  var fd = document.getElementById('feed'); if (fd) fd.innerHTML = '';
  document.getElementById('paused').style.display = 'none';
  document.getElementById('down').style.display = 'none';
  updateHpHud();
  updateAmmoHud();
  if (MODE === 'lan'){
    spawnLanAvatar();
  } else {
    for (var n=0;n<4;n++) spawnTeammate();
    for (var m=0;m<5;m++) spawnEnemy();
  }
  updateWaveHud();
  banner((MODE === 'lan') ? '单挑 · 先到 10 杀' : '5V5 · 先到 20 杀', '#7dd3fc');
}

function resetAds(){
  adsOn = false; ads = 0;
  var b = document.getElementById('ads');
  if (b) b.classList.remove('on');
  if (camera) { camera.fov = 75; camera.updateProjectionMatrix(); }
}

function startGame(){
  initAudio();
  resetAds();
  setPlayUi(true);
  MODE = 'arena'; lanStarted = false;
  document.getElementById('start').style.display = 'none';
  document.getElementById('over').style.display = 'none';
  resetRun();
  running = true; paused = false; dead = false;
  document.getElementById('pause').style.display = 'flex';
  clock.start();
}

function restartGame(){
  try {
    for (var di=0;di<decals.length;di++) scene.remove(decals[di]);
    decals.length = 0;
    for (var si=0;si<shells.length;si++) scene.remove(shells[si].obj);
    shells.length = 0;
    sprintT = 0; slideT = 0; leanDir = 0; leanX = 0; leanRoll = 0; gunHeat = 0;
  } catch(e){}
  if (MODE === 'lan'){ startLanGame(); return; }
  resetAds();
  setPlayUi(true);
  document.getElementById('over').style.display = 'none';
  resetRun();
  running = true; paused = false; dead = false;
  document.getElementById('pause').style.display = 'flex';
  clock.start();
}

function endMatch(win){
  if (matchEnded) return;
  setPlayUi(false);
  matchEnded = true; running = false; paused = false; dead = true; firing = false;
  clearSpawnTimers();
  if (playerRespawnTimer){ clearTimeout(playerRespawnTimer); playerRespawnTimer = null; }
  document.getElementById('pause').style.display = 'none';
  document.getElementById('paused').style.display = 'none';
  document.getElementById('down').style.display = 'none';
  if (document.pointerLockElement && document.exitPointerLock) document.exitPointerLock();

  var oldBest = loadBest();
  var isBest = (MODE !== 'lan') && (score > oldBest.score || (score === oldBest.score && kills > oldBest.kills));
  if (isBest){
    try { localStorage.setItem('ik_fps_best', JSON.stringify({kills:kills, wave:wave, score:score})); } catch(e) {}
  }
  updateBestLabel();

  var title = document.getElementById('overtitle');
  title.textContent = win ? '胜利' : '战败';
  title.style.color = win ? '#34d399' : '#f87171';

  var lanLine = (MODE === 'lan')
    ? ('单挑 · 你 ' + lanKills + ' : ' + lanDeaths + ' 对手<br>')
    : ('我方 ' + allyScore + ' : ' + enemyScore + ' 敌方<br>');
  document.getElementById('overscore').innerHTML =
    lanLine +
    '得分 ' + score + ' · 击杀 ' + kills + ' · 爆头 ' + headshots + '<br>命中率 ' +
    (shots>0?Math.round(hitsCount/shots*100):0) + '%' +
    (isBest ? '<br><span style="color:#fbbf24">新纪录</span>' : '');

  document.getElementById('over').style.display = 'flex';
}


// ================= 5.0.52 · 十四项增强 =================
var sprintT = 0, slideT = 0, SLIDE_DUR = 0.55, lastFwdTap = 0, prevMoveF = 0;
var sprintOn = true, slideOn = true;
var leanX = 0, leanRoll = 0, leanDir = 0, leanOn = true;
var gunHeat = 0, shells = [], decals = [], DECAL_MAX = 20, smokes = [];
var allyMode = 'auto', allyAnchor = new THREE.Vector3();
var bgHidden = false, lightPreset = 'dusk', hemiRef = null, sunRef = null;
var a11yOn = false, a11yCue = true;
var lanRounds = 10, lanTimeLimit = 0, lanTimeLeft = 0, radarOn = true;
var pointerLookFree = false;

var LIGHT_PRESETS = {
  dusk:   {fog:0xaecddd, near:30, far:105, hs:0.85, ss:0.85, hemi:0xbfe3ff, ground:0x3a4a35, sun:0xfff1d0},
  night:  {fog:0x080d18, near:18, far:80,  hs:0.40, ss:0.30, hemi:0x5b7bd5, ground:0x121826, sun:0x9fc0ff},
  indoor: {fog:0x2b2622, near:10, far:62,  hs:0.68, ss:0.55, hemi:0xffe3bd, ground:0x241b14, sun:0xffd9a0}
};

function applyLightPreset(k){
  var pz = LIGHT_PRESETS[k]; if (!pz) return;
  lightPreset = k;
  try {
    if (scene.fog){ scene.fog.color.setHex(pz.fog); scene.fog.near = pz.near; scene.fog.far = pz.far; }
    if (hemiRef){ hemiRef.intensity = pz.hs; hemiRef.color.setHex(pz.hemi); hemiRef.groundColor.setHex(pz.ground); }
    if (sunRef){ sunRef.intensity = pz.ss; sunRef.color.setHex(pz.sun); }
  } catch(e){}
  try { localStorage.setItem('ik_fps_light', k); } catch(e){}
}

/* 抛壳 */
var _shellGeo = null, _shellMat = null;
function spawnShell(){
  try {
    if (!_shellGeo){ _shellGeo = new THREE.CylinderGeometry(0.011, 0.011, 0.034, 6); _shellMat = new THREE.MeshPhongMaterial({color:0xd4a92a, shininess:90, specular:0xfff3b0}); }
    if (!gunGroup) return;
    var w = new THREE.Vector3(0.06, -0.02, 0.12);
    gunGroup.localToWorld(w);
    var m = new THREE.Mesh(_shellGeo, _shellMat);
    m.position.copy(w);
    scene.add(m);
    var right = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion);
    var v = right.multiplyScalar(0.8 + Math.random()*0.5);
    v.y = 1.1 + Math.random()*0.4;
    shells.push({obj:m, v:v, life:0.85 + Math.random()*0.25});
    if (shells.length > 16){ var o = shells.shift(); scene.remove(o.obj); }
  } catch(e){}
}
function updateShells(dt){
  for (var i = shells.length-1; i >= 0; i--){
    var o = shells[i];
    o.v.y -= 3.4 * dt;
    o.obj.position.addScaledVector(o.v, dt);
    o.obj.rotation.x += dt * 11; o.obj.rotation.z += dt * 7;
    o.life -= dt;
    if (o.life <= 0){ scene.remove(o.obj); shells.splice(i,1); }
  }
}

/* 弹孔贴花：最多 20 个，超出循环复用 */
var _decalGeo = null, _decalMat = null;
function addDecal(pt){
  try {
    if (!_decalGeo){ _decalGeo = new THREE.CircleGeometry(0.075, 9); _decalMat = new THREE.MeshBasicMaterial({color:0x0b0d12, transparent:true, opacity:0.9, depthWrite:false, side:THREE.DoubleSide}); }
    var m = new THREE.Mesh(_decalGeo, _decalMat);
    m.position.copy(pt);
    var n = new THREE.Vector3(0,0,1).applyQuaternion(camera.quaternion);
    m.position.addScaledVector(n, 0.014);
    m.lookAt(camera.position);
    m.rotation.z = Math.random() * Math.PI;
    m.scale.setScalar(0.8 + Math.random()*0.5);
    scene.add(m);
    decals.push(m);
    if (decals.length > DECAL_MAX){ var old = decals.shift(); scene.remove(old); }
  } catch(e){}
}

/* 血雾 */
function bloodPuff(x, y, z){
  try {
    var mat = new THREE.MeshBasicMaterial({color:0xb51d2a, transparent:true, opacity:0.85});
    for (var i=0;i<10;i++){
      var m = new THREE.Mesh(new THREE.BoxGeometry(0.06,0.06,0.06), mat.clone());
      m.position.set(x + (Math.random()-0.5)*0.4, y + (Math.random()-0.3)*0.5, z + (Math.random()-0.5)*0.4);
      scene.add(m);
      tracers.push({obj:m, life:0.28 + Math.random()*0.2, shrink:true});
    }
  } catch(e){}
}

/* 无障碍提示音 */
function cue(text){
  if (!a11yCue) return;
  try {
    var el = document.getElementById('a11ycue');
    if (!el){
      el = document.createElement('div');
      el.id = 'a11ycue';
      el.style.cssText = 'position:fixed;left:50%;bottom:118px;transform:translateX(-50%);z-index:16;pointer-events:none;padding:5px 12px;border-radius:999px;background:rgba(8,16,26,.82);border:1px solid rgba(125,211,252,.45);color:#dbeafe;font:600 12px/1.4 system-ui,-apple-system,sans-serif;opacity:0;transition:opacity .16s';
      document.body.appendChild(el);
    }
    el.textContent = text;
    el.style.opacity = '1';
    clearTimeout(cue._t);
    cue._t = setTimeout(function(){ el.style.opacity = '0'; }, 700);
  } catch(e){}
}

/* 探身 */
function setLean(d){
  if (!leanOn) return;
  leanDir = (leanDir === d) ? 0 : d;
  try { navigator.vibrate && navigator.vibrate(8); } catch(e){}
}

/* 队友指令 */
function allyCmd(mode, label){
  allyMode = mode;
  if (mode === 'hold') allyAnchor.set(camera.position.x, 0, camera.position.z);
  if (label) banner('队友指令 · ' + label, '#93c5fd');
  cue(label || '');
}

/* 后台暂停 */
document.addEventListener('visibilitychange', function(){
  bgHidden = document.hidden;
  try { if (bgHidden) clock.getDelta(); } catch(e){}
});

/* 低延迟瞄准：pointerrawupdate + 合并触摸事件 */
(function(){
  var pid = null, px = 0, py = 0, lastT = 0;
  function isUi(t){
    return !!(t && t.closest && t.closest('#start,#over,#paused,#down,#joystick,#fire,#reload,#pause,#gyroquick,#jump,#crouch,#lanbox,#extras,#twheel,#leanL,#leanR,#allybar'));
  }
  function down(e){
    if (e.pointerType !== 'touch') return;
    if (!running || paused || dead) return;
    if (isUi(e.target)) return;
    if (e.clientX <= innerWidth * 0.38) return;
    pid = e.pointerId; px = e.clientX; py = e.clientY;
    pointerLookFree = true;
  }
  function move(e){
    if (pid === null || e.pointerId !== pid) return;
    if (!running || paused || dead) return;
    var evs = (e.getCoalescedEvents ? e.getCoalescedEvents() : null) || [e];
    var sk = Math.pow(sens, 1.25) * (1 - 0.42 * ads);
    for (var i=0;i<evs.length;i++){
      var ev = evs[i];
      var dx = ev.clientX - px, dy = ev.clientY - py;
      px = ev.clientX; py = ev.clientY;
      if (!dx && !dy) continue;
      yaw -= dx * 0.0038 * sk;
      pitch -= dy * 0.0032 * sk;
      pitch = Math.max(-1.15, Math.min(1.15, pitch));
    }
  }
  function up(e){ if (e.pointerId === pid){ pid = null; pointerLookFree = false; } }
  document.addEventListener('pointerdown', down, {passive:true});
  document.addEventListener('pointermove', move, {passive:true});
  document.addEventListener('pointerup', up, {passive:true});
  document.addEventListener('pointercancel', up, {passive:true});
})();

/* 键盘：探身 Q/E */
document.addEventListener('keydown', function(e){
  var k = (e.key || '').toLowerCase();
  if (k === 'q') setLean(-1);
  if (k === 'e') setLean(1);
});

/* 每帧扩展逻辑 */
function tickExtras(dt){
  // 枪管余温
  gunHeat = Math.max(0, gunHeat - dt * 0.9);
  try {
    if (gunGroup && gunGroup.userData.barrel){
      var bm = gunGroup.userData.barrel.material;
      if (bm && bm.emissive){ bm.emissive.setRGB(gunHeat*0.85, gunHeat*0.16, gunHeat*0.04); }
    }
  } catch(e){}

  // 冲刺：摇杆前推双击
  if (sprintOn && moveF > 0.8 && prevMoveF <= 0.8){
    var nowT = performance.now();
    if (nowT - lastFwdTap < 420) sprintT = 1.5;
    lastFwdTap = nowT;
  }
  prevMoveF = moveF;
  if (sprintT > 0) sprintT = Math.max(0, sprintT - dt);
  // 滑铲：冲刺中按下蹲
  if (slideOn && crouched && sprintT > 0.5 && slideT <= 0){
    slideT = SLIDE_DUR; sprintT = 0;
    try { navigator.vibrate && navigator.vibrate(12); } catch(e){}
  }
  if (slideT > 0) slideT = Math.max(0, slideT - dt);

  // 探身缓动
  var wantX = leanDir * 0.34, wantR = -leanDir * 0.20;
  leanX += (wantX - leanX) * Math.min(1, dt * 9);
  leanRoll += (wantR - leanRoll) * Math.min(1, dt * 9);
  if (!leanOn){ leanX = 0; leanRoll = 0; leanDir = 0; }

  updateShells(dt);
  for (var smi=smokes.length-1; smi>=0; smi--){
    var sk = smokes[smi];
    sk.t -= dt;
    if (sk.t <= 0){
      scene.remove(sk.obj);
      try { sk.obj.geometry.dispose(); sk.obj.material.dispose(); } catch(e){}
      smokes.splice(smi,1);
      continue;
    }
    var kk = sk.t / sk.max;
    sk.obj.material.opacity = 0.42 * Math.min(1, kk * 2);
    sk.obj.scale.setScalar(1 + (1 - kk) * 0.35);
  }

  // 探身按钮可见性
  var lb = document.getElementById('leanL'), rb = document.getElementById('leanR');
  if (lb && rb){
    var show = running && !paused && !dead && leanOn;
    lb.style.display = show ? 'flex' : 'none';
    rb.style.display = show ? 'flex' : 'none';
  }
  var ab = document.getElementById('allybar');
  if (ab) ab.style.display = (running && !paused && !dead && MODE !== 'lan') ? 'flex' : 'none';

  // LAN 计时
  if (MODE === 'lan' && lanTimeLimit > 0 && lanTimeLeft > 0 && running && !paused){
    lanTimeLeft -= dt;
    if (lanTimeLeft <= 0){
      lanTimeLeft = 0;
      endMatch(lanKills >= lanDeaths);
    }
  }
}

/* ---------- 扩展 UI ---------- */
function buildExtrasUI(){
  // 探身按钮
  var l = document.createElement('div'), r = document.createElement('div');
  function mkLean(el, txt, dir, rightSide){
    el.id = dir < 0 ? 'leanL' : 'leanR';
    el.style.cssText = 'position:fixed;bottom:138px;' + (rightSide ? 'right:104px;' : 'left:104px;') +
      'width:54px;height:54px;border-radius:16px;display:none;align-items:center;justify-content:center;' +
      'color:#dbeafe;font:700 12px system-ui,-apple-system,sans-serif;z-index:14;user-select:none;' +
      'background:linear-gradient(180deg,rgba(255,255,255,.16),rgba(8,16,26,.5));border:1px solid rgba(255,255,255,.18);backdrop-filter:blur(10px)';
    el.textContent = txt;
    el.addEventListener('touchstart', function(e){ e.preventDefault(); e.stopPropagation(); setLean(dir); }, {passive:false});
    el.addEventListener('click', function(e){ e.preventDefault(); e.stopPropagation(); setLean(dir); });
    document.body.appendChild(el);
  }
  mkLean(l, '左探', -1, false);
  mkLean(r, '右探', 1, true);

  // 队友指令三条
  var bar = document.createElement('div');
  bar.id = 'allybar';
  bar.style.cssText = 'position:fixed;left:50%;top:64px;transform:translateX(-50%);display:none;gap:6px;z-index:14';
  [['跟我上','follow'],['守点','hold'],['突击','auto']].forEach(function(it){
    var b = document.createElement('div');
    b.textContent = it[0];
    b.style.cssText = 'padding:6px 12px;border-radius:999px;color:#dbeafe;font:700 11px system-ui,sans-serif;' +
      'background:linear-gradient(180deg,rgba(255,255,255,.14),rgba(8,16,26,.52));border:1px solid rgba(255,255,255,.18);backdrop-filter:blur(10px)';
    b.addEventListener('touchstart', function(e){ e.preventDefault(); e.stopPropagation(); allyCmd(it[1], it[0]); }, {passive:false});
    b.addEventListener('click', function(e){ e.preventDefault(); e.stopPropagation(); allyCmd(it[1], it[0]); });
    bar.appendChild(b);
  });
  document.body.appendChild(bar);

  // 战术轮盘
  var wheel = document.createElement('div');
  wheel.id = 'twheel';
  wheel.style.cssText = 'position:fixed;left:50%;bottom:92px;transform:translateX(-50%);width:196px;height:196px;' +
    'border-radius:50%;display:none;z-index:15;background:radial-gradient(circle,rgba(12,22,34,.42),rgba(8,16,26,.72));' +
    'border:1px solid rgba(147,197,253,.28);backdrop-filter:blur(14px)';
  var items = [['撤退','hold',6,64],['集合','follow',78,64],['掩护','auto',6,120],['冲锋','push',78,120]];
  items.forEach(function(it){
    var b = document.createElement('div');
    b.textContent = it[0];
    b.style.cssText = 'position:absolute;left:' + it[2] + 'px;top:' + it[3] + 'px;width:56px;height:40px;border-radius:12px;' +
      'display:flex;align-items:center;justify-content:center;color:#e5edff;font:700 12px system-ui,sans-serif;' +
      'background:rgba(255,255,255,.10);border:1px solid rgba(255,255,255,.20)';
    b.addEventListener('touchstart', function(e){
      e.preventDefault(); e.stopPropagation();
      allyCmd(it[1], it[0]);
      wheel.style.display = 'none';
    }, {passive:false});
    wheel.appendChild(b);
  });
  document.body.appendChild(wheel);

  var tbtn = document.createElement('div');
  tbtn.id = 'cmdBtn';
  tbtn.textContent = '指令';
  tbtn.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:48px;width:58px;height:34px;border-radius:999px;' +
    'display:flex;align-items:center;justify-content:center;color:#dbeafe;font:700 11px system-ui,sans-serif;z-index:15;' +
    'background:linear-gradient(180deg,rgba(255,255,255,.14),rgba(8,16,26,.55));border:1px solid rgba(255,255,255,.18);backdrop-filter:blur(10px)';
  tbtn.addEventListener('touchstart', function(e){
    e.preventDefault(); e.stopPropagation();
    wheel.style.display = wheel.style.display === 'block' ? 'none' : 'block';
  }, {passive:false});
  document.body.appendChild(tbtn);

  // 设置卡：光照 / 色弱 / 冲刺 / 探身 / 战术轮盘 / 配置
  var start = document.getElementById('start');
  if (start){
    var card = document.createElement('div');
    card.className = 'settingcard';
    card.id = 'extras';
    card.innerHTML =
      '<div class="shead"><span>体验增强</span><em>5.0.52</em></div>' +
      '<div class="grid2">' +
      '  <div><label>光照预设</label><select id="xlight" style="width:100%;background:rgba(255,255,255,.10);color:#e5edff;border:1px solid rgba(255,255,255,.18);border-radius:10px;padding:8px">' +
      '    <option value="dusk">黄昏</option><option value="night">夜晚</option><option value="indoor">室内</option></select></div>' +
      '  <div><label><input id="xa11y" type="checkbox"><span>色弱 / 敌方高亮</span></label></div>' +
      '  <div><label><input id="xsprint" type="checkbox" checked><span>冲刺 + 滑铲</span></label></div>' +
      '  <div><label><input id="xlean" type="checkbox" checked><span>贴墙探身按钮</span></label></div>' +
      '  <div><label><input id="xradar" type="checkbox" checked><span>雷达显示</span></label></div>' +
      '  <div><label><input id="xwheel" type="checkbox" checked><span>战术轮盘</span></label></div>' +
      '</div>' +
      '<div class="lanrow" style="margin-top:8px;gap:8px">' +
      '  <button id="xexport" type="button" style="flex:1">导出配置</button>' +
      '  <button id="ximport" type="button" style="flex:1">导入配置</button>' +
      '  <input id="xfile" type="file" accept="application/json,.json" style="display:none">' +
      '</div>';
    var anchor = document.getElementById('best');
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(card, anchor);
    else start.appendChild(card);

    try {
      var lg = localStorage.getItem('ik_fps_light'); if (lg) lightPreset = lg;
      var ab2 = localStorage.getItem('ik_fps_a11y'); if (ab2 === '1') a11yOn = true;
      var sp = localStorage.getItem('ik_fps_sprint'); if (sp === '0') sprintOn = false;
      var ln = localStorage.getItem('ik_fps_lean'); if (ln === '0') leanOn = false;
      var rd = localStorage.getItem('ik_fps_radar'); if (rd === '0') radarOn = false;
      var wh = localStorage.getItem('ik_fps_wheel'); if (wh === '0'){ /* 轮盘按钮仍显示，设置仅为记录 */ }
    } catch(e){}

    var sel = document.getElementById('xlight');
    if (sel){ sel.value = lightPreset; sel.addEventListener('change', function(){ applyLightPreset(sel.value); }); }
    var cbA = document.getElementById('xa11y');
    if (cbA){ cbA.checked = a11yOn; cbA.addEventListener('change', function(){ setA11y(cbA.checked); }); }
    var cbS = document.getElementById('xsprint');
    if (cbS){ cbS.checked = sprintOn; cbS.addEventListener('change', function(){ sprintOn = cbS.checked; save('ik_fps_sprint', cbS.checked?'1':'0'); }); }
    var cbL = document.getElementById('xlean');
    if (cbL){ cbL.checked = leanOn; cbL.addEventListener('change', function(){ leanOn = cbL.checked; save('ik_fps_lean', cbL.checked?'1':'0'); }); }
    var cbR = document.getElementById('xradar');
    if (cbR){ cbR.checked = radarOn; cbR.addEventListener('change', function(){ radarOn = cbR.checked; save('ik_fps_radar', cbR.checked?'1':'0'); }); }
    var cbW = document.getElementById('xwheel');
    if (cbW){ cbW.addEventListener('change', function(){ tbtn.style.display = cbW.checked ? 'flex' : 'none'; save('ik_fps_wheel', cbW.checked?'1':'0'); }); }
    var ex = document.getElementById('xexport');
    if (ex) ex.addEventListener('click', exportConfig);
    var im = document.getElementById('ximport');
    var fi = document.getElementById('xfile');
    if (im && fi){
      im.addEventListener('click', function(){ fi.click(); });
      fi.addEventListener('change', function(){ if (fi.files && fi.files[0]) importConfig(fi.files[0]); });
    }
  }

  // LAN 房间设置
  var lanbox = document.getElementById('lanbox');
  if (lanbox){
    var row = document.createElement('div');
    row.className = 'lanrow';
    row.innerHTML = '<span>回合</span><input id="lanrounds" type="number" min="1" max="30" value="10" style="width:52px;background:rgba(255,255,255,.10);color:#e5edff;border:1px solid rgba(255,255,255,.18);border-radius:8px;padding:4px 6px">' +
      '<span>限时</span><input id="lantime" type="number" min="0" max="30" value="0" style="width:52px;background:rgba(255,255,255,.10);color:#e5edff;border:1px solid rgba(255,255,255,.18);border-radius:8px;padding:4px 6px"><span>分</span>';
    var msg = document.getElementById('lanmsg');
    if (msg && msg.parentNode) msg.parentNode.insertBefore(row, msg);
    var hostBtn = document.getElementById('lanhost');
    if (hostBtn){
      hostBtn.addEventListener('click', function(){
        var rr = parseInt((document.getElementById('lanrounds')||{}).value || '10', 10);
        var tt = parseInt((document.getElementById('lantime')||{}).value || '0', 10);
        if (rr > 0){ LAN_TARGET = rr; }
        lanTimeLimit = (tt > 0) ? tt * 60 : 0;
        lanTimeLeft = lanTimeLimit;
        var t1 = document.getElementById('qTarget'); if (t1) t1.textContent = String(LAN_TARGET);
        banner('房间设置：先到 ' + LAN_TARGET + ' 杀' + (lanTimeLimit ? (' · 限时 ' + tt + ' 分') : ''), '#93c5fd');
      });
    }
  }
  // 恢复预设与无障碍
  applyLightPreset(lightPreset);
  if (a11yOn) setA11y(true);
}

function save(k, v){ try { localStorage.setItem(k, v); } catch(e){} }

function setA11y(on){
  a11yOn = !!on;
  save('ik_fps_a11y', on ? '1' : '0');
  try {
    for (var i=0;i<enemies.length;i++){
      enemies[i].traverse(function(o){
        if (o.material && o.material.emissive && o.material.emissive.setHex){
          o.material.emissive.setHex(on ? 0x1d4ed8 : 0x000000);
        }
      });
    }
  } catch(e){}
  banner(on ? '色弱模式已开 · 敌人轮廓高亮' : '色弱模式已关', '#86efac');
}

function exportConfig(){
  var data = {
    app:'IK工具箱', type:'fps3d-config', version:'5.0.52',
    sens: sens, gyroH: (typeof gyroH !== 'undefined' ? gyroH : null),
    gyroV: (typeof gyroV !== 'undefined' ? gyroV : null),
    light: lightPreset, a11y: a11yOn,
    sprint: sprintOn, lean: leanOn, radar: radarOn
  };
  try {
    var txt = JSON.stringify(data, null, 2);
    var blob = new Blob([txt], {type:'application/json'});
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'ik-fps3d-config.json';
    a.click();
    setTimeout(function(){ URL.revokeObjectURL(a.href); }, 1200);
    banner('配置已导出', '#86efac');
  } catch(e){ banner('导出失败：' + e.message, '#f87171'); }
}

function importConfig(file){
  try {
    var fr = new FileReader();
    fr.onload = function(){
      try {
        var d = JSON.parse(String(fr.result));
        if (d.sens){ sens = Math.max(0.5, Math.min(1.6, parseFloat(d.sens) || 1.0));
          var se = document.getElementById('sens'); if (se) se.value = sens;
          var sv2 = document.getElementById('sensval'); if (sv2) sv2.textContent = sens.toFixed(1);
          save('ik_fps_sens', sens); }
        if (d.light && LIGHT_PRESETS[d.light]){ applyLightPreset(d.light);
          var ls = document.getElementById('xlight'); if (ls) ls.value = d.light; }
        if (typeof d.a11y === 'boolean'){ setA11y(d.a11y); var ca = document.getElementById('xa11y'); if (ca) ca.checked = d.a11y; }
        if (typeof d.sprint === 'boolean'){ sprintOn = d.sprint; save('ik_fps_sprint', sprintOn?'1':'0'); var cs = document.getElementById('xsprint'); if (cs) cs.checked = sprintOn; }
        if (typeof d.lean === 'boolean'){ leanOn = d.lean; save('ik_fps_lean', leanOn?'1':'0'); var cl = document.getElementById('xlean'); if (cl) cl.checked = leanOn; }
        if (typeof d.radar === 'boolean'){ radarOn = d.radar; save('ik_fps_radar', radarOn?'1':'0'); var cr = document.getElementById('xradar'); if (cr) cr.checked = radarOn; }
        banner('配置已导入', '#86efac');
      } catch(err){ banner('导入失败：文件格式不对', '#f87171'); }
    };
    fr.readAsText(file);
  } catch(e){ banner('导入失败', '#f87171'); }
}


/* ====================== v5.0.55 3D 100 项 ====================== */
/* ====================== v5.0.55 · 3D 增强（第一批） ====================== */
var V55 = {
  mode: 'arena',
  s: {
    shadow: false, res: 1.0, fps: 0, fog: true, hud: 1.0, dmgNum: true, hitDir: true,
    lowHp: true, adsSens: 0.75, curve: 'linear', master: 1.0, sfx: 1.0, voice: true,
    melee: true, breath: true, assist: 0.32, safe: true, tutorial: true, exitConfirm: true
  },
  gun: 0, armor: 0, helmet: false,
  nade: { frag: 2, flash: 1, smoke: 1, sel: 'frag' },
  stats: { kills: 0, deaths: 0, shots: 0, hits: 0, heads: 0, wins: 0, matches: 0, time: 0, bestStreak: 0, range: 0 },
  ach: {}, tasks: { d: '', k: 0, h: 0, w: 0 }, hist: [], season: 1,
  lastFrame: 0, ping: 0, chatOpen: false, killer: null, killT: 0,
  modeT: 0, zoneScore: 0, bombT: -1, bombPlanted: false, challengeT: 0, challengeHeads: 0,
  streakBest: 0, master: {}, lastKillT: 0
};

var V55_GUNS = [
  { id: 'rifle', name: '步枪', dmg: 42, rpm: 600, mag: 30, pellets: 1, auto: true, ads: 0.75 },
  { id: 'smg', name: '冲锋枪', dmg: 27, rpm: 900, mag: 35, pellets: 1, auto: true, ads: 0.85 },
  { id: 'shotgun', name: '霰弹枪', dmg: 20, rpm: 75, mag: 8, pellets: 5, auto: false, ads: 1.0 }
];

function v55el(id) { return document.getElementById(id); }

function v55Save() {
  try { localStorage.setItem('ik_fps_v55', JSON.stringify({ s: V55.s, stats: V55.stats, ach: V55.ach, tasks: V55.tasks, hist: V55.hist.slice(-20), season: V55.season, master: V55.master })); } catch (e) {}
}
function v55Load() {
  try {
    var o = JSON.parse(localStorage.getItem('ik_fps_v55') || '{}');
    if (o.s) for (var k in o.s) if (V55.s.hasOwnProperty(k)) V55.s[k] = o.s[k];
    if (o.stats) for (var k2 in o.stats) if (V55.stats.hasOwnProperty(k2)) V55.stats[k2] = o.stats[k2] || 0;
    if (o.ach) V55.ach = o.ach;
    if (o.tasks) V55.tasks = o.tasks;
    if (o.hist) V55.hist = o.hist;
    if (o.season) V55.season = o.season;
    if (o.master) V55.master = o.master;
  } catch (e) {}
}
v55Load();

/* ---------- 样式 ---------- */
(function v55css() {
  var css = document.createElement('style');
  css.textContent = [
    '#v55sb{position:fixed;inset:0;z-index:19;display:none;flex-direction:column;align-items:center;justify-content:center;background:rgba(4,9,15,.86);backdrop-filter:blur(8px);font-size:12px;color:#e2e8f0}',
    '#v55sb h3{font-size:16px;letter-spacing:2px;margin-bottom:10px;color:#7dd3fc}',
    '#v55sb table{border-collapse:collapse;min-width:min(92vw,460px)}',
    '#v55sb td,#v55sb th{padding:5px 10px;border-bottom:1px solid rgba(148,197,255,.16);text-align:left}',
    '#v55sb tr.me td{color:#7dd3fc;font-weight:700}',
    '#v55sb .hint{margin-top:10px;opacity:.55;font-size:11px}',
    '#v55obj{position:fixed;top:calc(14px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:13;padding:6px 12px;border-radius:12px;background:rgba(4,10,18,.55);border:1px solid rgba(125,211,252,.3);font-size:11px;color:#bae6fd;display:none;letter-spacing:.5px}',
    '#v55guns{position:fixed;right:calc(16px + env(safe-area-inset-right));bottom:calc(300px + env(safe-area-inset-bottom));z-index:14;display:flex;flex-direction:column;gap:6px}',
    '#v55guns button{width:58px;height:30px;border-radius:9px;border:1px solid rgba(148,197,255,.3);background:rgba(6,14,24,.6);color:#cfe3ff;font-size:11px;font-weight:700}',
    '#v55guns button.on{background:linear-gradient(135deg,#38bdf8,#a78bfa);color:#04101c;border-color:transparent}',
    '#v55nade{position:fixed;right:calc(150px + env(safe-area-inset-right));bottom:calc(196px + env(safe-area-inset-bottom));z-index:14;width:56px;height:56px;border-radius:50%;border:1px solid rgba(251,191,36,.45);background:rgba(30,20,4,.55);color:#fbbf24;font-size:11px;font-weight:700;backdrop-filter:blur(6px)}',
    '#v55nade small{display:block;font-size:9px;opacity:.75}',
    '#v55set{margin-top:12px}',
    '#v55set .row{display:flex;align-items:center;gap:8px;font-size:12px;opacity:.9;margin-top:8px;flex-wrap:wrap}',
    '#v55set select,#v55set input[type=range]{flex:1;min-width:90px;accent-color:#38bdf8}',
    '#v55set select{background:rgba(10,18,28,.8);color:#dbeafe;border:1px solid rgba(125,211,252,.3);border-radius:8px;padding:5px}',
    '#v55set .cap{color:#7dd3fc;font-weight:700;margin-top:12px;font-size:12px;letter-spacing:1px}',
    '#v55ach{position:fixed;right:14px;bottom:calc(84px + env(safe-area-inset-bottom));z-index:15;display:flex;flex-direction:column;gap:6px;pointer-events:none}',
    '#v55ach .a{padding:7px 12px;border-radius:10px;background:rgba(8,16,26,.86);border:1px solid rgba(251,191,36,.5);color:#fde68a;font-size:11px;animation:v55in .25s ease-out}',
    '@keyframes v55in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}',
    'body.hud-compact #hud{transform:scale(.86);transform-origin:top left}',
    'body.v55-safe #hud{padding-top:calc(16px + env(safe-area-inset-top))}'
  ].join('');
  document.head.appendChild(css);
})();

/* ---------- 画质 / 性能 ---------- */
function v55ApplyGraphics() {
  try {
    var dpr = Math.min(devicePixelRatio || 1, 1.75);
    if (renderer) {
      renderer.setPixelRatio(dpr * V55.s.res);
      renderer.shadowMap.enabled = !!V55.s.shadow;
      if (V55.s.shadow) {
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        if (sunRef) {
          sunRef.castShadow = true;
          sunRef.shadow.mapSize.width = 1024;
          sunRef.shadow.mapSize.height = 1024;
          var sc = sunRef.shadow.camera;
          sc.left = -46; sc.right = 46; sc.top = 46; sc.bottom = -46; sc.far = 140;
          sc.updateProjectionMatrix();
        }
        scene.traverse(function (o) {
          if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; }
        });
        if (hemiRef) hemiRef.intensity = 0.7;
      } else if (sunRef) {
        sunRef.castShadow = false;
      }
    }
    if (scene) {
      if (V55.s.fog) {
        if (!scene.fog) scene.fog = new THREE.Fog(0xaecddd, 30, 105);
      } else scene.fog = null;
    }
    if (camera) { camera.fov = camera.fov; camera.updateProjectionMatrix(); }
    // 材质细节：贴图各向异性 + 轻微对比
    try {
      scene.traverse(function (o) {
        if (o.isMesh && o.material) {
          var ms = Array.isArray(o.material) ? o.material : [o.material];
          for (var i = 0; i < ms.length; i++) {
            var m = ms[i];
            if (m.map && renderer) m.map.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
          }
        }
      });
    } catch (e) {}
  } catch (e) {}
}

function v55Crosshair() {
  var ch = document.getElementById('crosshair');
  if (!ch) return;
  ch.style.opacity = V55.s.crosshair === false ? '0' : '1';
  if (V55.s.crosshairColor) {
    var is = ch.getElementsByTagName('i');
    for (var i = 0; i < is.length - 1; i++) is[i].style.background = V55.s.crosshairColor;
  }
  var sz = V55.s.crosshairSize || 1;
  ch.style.transform = 'translate(-50%,-50%) scale(' + sz + ')';
}

/* ---------- 设置面板 ---------- */
function v55BuildSettings() {
  var card = document.querySelector('#start .settingcard');
  if (!card || document.getElementById('v55set')) return;
  var box = document.createElement('div');
  box.id = 'v55set';
  box.innerHTML =
    '<div class="shead" style="margin-top:14px"><span>画面与性能</span><em>自动保存</em></div>' +
    '<div class="row"><span>画质档</span><select id="v55res"><option value="0.7">流畅 0.7</option><option value="0.85">均衡 0.85</option><option value="1">清晰 1.0</option></select></div>' +
    '<div class="row"><span>帧率上限</span><select id="v55fps"><option value="0">跟随屏幕</option><option value="60">60</option><option value="90">90</option><option value="120">120</option></select></div>' +
    '<div class="row"><label><input type="checkbox" id="v55shadow"> 阴影</label><label><input type="checkbox" id="v55fog"> 远景雾</label></div>' +
    '<div class="row"><span>HUD 缩放</span><input id="v55hud" type="range" min="0.8" max="1.3" step="0.05"><span id="v55hudv">1.0</span></div>' +
    '<div class="row"><span>准星</span><select id="v55cross"><option value="#ffffff">白色</option><option value="#22d3ee">青色</option><option value="#4ade80">绿色</option><option value="#f472b6">粉色</option></select><input id="v55crossSize" type="range" min="0.7" max="1.6" step="0.1"></div>' +
    '<div class="cap">操作</div>' +
    '<div class="row"><span>开镜灵敏度</span><input id="v55adsSens" type="range" min="0.3" max="1.2" step="0.05"><span id="v55adsv">0.75</span></div>' +
    '<div class="row"><span>灵敏度曲线</span><select id="v55curve"><option value="linear">线性</option><option value="accel">加速</option><option value="stable">稳定</option></select></div>' +
    '<div class="row"><label><input type="checkbox" id="v55breath"> 开镜屏息</label><label><input type="checkbox" id="v55melee"> 近战攻击</label></div>' +
    '<div class="cap">音频</div>' +
    '<div class="row"><span>主音量</span><input id="v55master" type="range" min="0" max="1" step="0.05"><span id="v55masterv">1.0</span></div>' +
    '<div class="row"><label><input type="checkbox" id="v55sfx"> 音效</label><label><input type="checkbox" id="v55voice"> 语音播报</label></div>' +
    '<div class="row"><label><input type="checkbox" id="v55dmg"> 伤害数字</label><label><input type="checkbox" id="v55hitdir"> 受击方向</label></div>' +
    '<div class="row"><span>辅助瞄准</span><input id="v55assist" type="range" min="0" max="0.6" step="0.05"><span id="v55assistv">0.32</span></div>' +
    '<div class="row"><span id="v55rec"></span></div>';
  card.appendChild(box);

  function bind(id, key, isCheck, isNum) {
    var e = v55el(id);
    if (!e) return;
    if (isCheck) e.checked = !!V55.s[key];
    else e.value = V55.s[key];
    e.addEventListener('change', function () {
      V55.s[key] = isCheck ? e.checked : (isNum ? parseFloat(e.value) : e.value);
      v55Save(); v55ApplyGraphics(); v55Crosshair(); v55SyncLabels();
      if (id === 'v55hud') document.body.classList.toggle('hud-compact', V55.s.hud < 0.95);
    });
    if (e.type === 'range') e.addEventListener('input', function () { v55SyncLabels(); });
  }
  bind('v55res', 'res', false, true);
  bind('v55fps', 'fps', false, true);
  bind('v55shadow', 'shadow', true);
  bind('v55fog', 'fog', true);
  bind('v55hud', 'hud', false, true);
  bind('v55cross', 'crosshairColor', false);
  bind('v55crossSize', 'crosshairSize', false, true);
  bind('v55adsSens', 'adsSens', false, true);
  bind('v55curve', 'curve', false);
  bind('v55breath', 'breath', true);
  bind('v55melee', 'melee', true);
  bind('v55master', 'master', false, true);
  bind('v55sfx', 'sfx', true);
  bind('v55voice', 'voice', true);
  bind('v55dmg', 'dmgNum', true);
  bind('v55hitdir', 'hitDir', true);
  bind('v55assist', 'assist', false, true);

  var rec = v55el('v55rec');
  if (rec) {
    rec.innerHTML = '累计 ' + V55.stats.matches + ' 局 · 击杀 ' + V55.stats.kills + ' · 爆头率 '
      + (V55.stats.kills ? Math.round(V55.stats.heads / V55.stats.kills * 100) : 0) + '%';
  }
  v55SyncLabels();
}

function v55SyncLabels() {
  var map = { v55hudv: V55.s.hud.toFixed(2), v55adsv: V55.s.adsSens.toFixed(2), v55masterv: V55.s.master.toFixed(2), v55assistv: V55.s.assist.toFixed(2) };
  for (var k in map) { var e = v55el(k); if (e) e.textContent = map[k]; }
}

/* ---------- 武器与手雷 HUD ---------- */
function v55BuildGunUI() {
  if (document.getElementById('v55guns')) return;
  var box = document.createElement('div');
  box.id = 'v55guns';
  for (var i = 0; i < V55_GUNS.length; i++) {
    (function (idx) {
      var b = document.createElement('button');
      b.textContent = V55_GUNS[idx].name;
      b.onclick = function () { v55SwitchGun(idx); };
      box.appendChild(b);
    })(i);
  }
  document.body.appendChild(box);
  var nb = document.createElement('button');
  nb.id = 'v55nade';
  nb.innerHTML = '手雷<small>破片</small>';
  nb.onclick = function () { v55ThrowNade(); };
  document.body.appendChild(nb);
  var obj = document.createElement('div');
  obj.id = 'v55obj';
  document.body.appendChild(obj);
  var sb = document.createElement('div');
  sb.id = 'v55sb';
  sb.innerHTML = '<h3>战术记分板</h3><div id="v55sbBody"></div><div class="hint">松开 Tab 关闭 · 数据为本地统计</div>';
  document.body.appendChild(sb);
  v55SyncGunUI();
}

function v55SyncGunUI() {
  var box = document.getElementById('v55guns');
  if (!box) return;
  var bs = box.getElementsByTagName('button');
  for (var i = 0; i < bs.length; i++) bs[i].className = i === V55.gun ? 'on' : '';
  var nb = document.getElementById('v55nade');
  if (nb) nb.innerHTML = '手雷<small>' + V55.nade.sel + ' ×' + V55.nade[V55.nade.sel] + '</small>';
}

function v55SwitchGun(i) {
  if (!running || dead) return;
  V55.gun = i;
  var g = V55_GUNS[i];
  AMMO_MAX = g.mag;
  ammo = g.mag;
  reloading = false;
  if (reloadTimeout) { clearTimeout(reloadTimeout); reloadTimeout = null; }
  updateAmmoHud();
  v55SyncGunUI();
  banner('切换 · ' + g.name, '#7dd3fc');
  sfxReload();
}

/* ---------- 手雷 ---------- */
var v55Nades = [];
function v55ThrowNade() {
  if (!running || dead || paused) return;
  var key = V55.nade.sel;
  if (!V55.nade[key]) { banner('没有' + key + '了', '#f87171'); return; }
  V55.nade[key]--;
  var geo = new THREE.SphereGeometry(0.12, 10, 8);
  var mat = new THREE.MeshLambertMaterial({ color: key === 'flash' ? 0xfef08a : (key === 'smoke' ? 0x94a3b8 : 0x4b5563) });
  var m = new THREE.Mesh(geo, mat);
  var dir = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
  m.position.copy(camera.position).add(dir.clone().multiplyScalar(0.4));
  scene.add(m);
  v55Nades.push({ mesh: m, v: dir.multiplyScalar(16).add(new THREE.Vector3(0, 3.2, 0)), t: key === 'smoke' ? 1.2 : 2.0, type: key });
  v55SyncGunUI();
  if (navigator.vibrate) navigator.vibrate(12);
}

function v55UpdateNades(dt) {
  for (var i = v55Nades.length - 1; i >= 0; i--) {
    var n = v55Nades[i];
    n.v.y -= 18 * dt;
    n.mesh.position.addScaledVector(n.v, dt);
    var p = n.mesh.position;
    if (p.y < 0.15) { p.y = 0.15; n.v.y *= -0.35; n.v.x *= 0.7; n.v.z *= 0.7; }
    n.t -= dt;
    if (n.t <= 0) {
      v55Explode(p, n.type);
      scene.remove(n.mesh);
      try { n.mesh.geometry.dispose(); n.mesh.material.dispose(); } catch (e) {}
      v55Nades.splice(i, 1);
    }
  }
}

function v55Explode(pos, type) {
  if (type === 'frag') {
    burstAt(pos.x, pos.y, pos.z);
    var list = enemies.slice();
    for (var i = 0; i < list.length; i++) {
      var e = list[i];
      if (!e || !e.userData || e.userData.dead) continue;
      var d = e.position.distanceTo(pos);
      if (d < 6.5) {
        var dmg = Math.round(120 * (1 - d / 6.5)) + 10;
        try {
          e.userData.hp -= dmg;
          popDamage(dmg, false);
          if (e.userData.hp <= 0) killEnemy(e, false);
        } catch (err) {}
      }
    }
    if (camera.position.distanceTo(pos) < 6) hurtPlayer(18);
    sfxHit();
  } else if (type === 'flash') {
    if (camera.position.distanceTo(pos) < 14) {
      var ov = document.getElementById('damage');
      if (ov) { ov.style.background = '#fff'; ov.style.opacity = '0.92'; setTimeout(function () { ov.style.background = ''; ov.style.opacity = '0'; }, 420); }
      yaw += (Math.random() - 0.5) * 0.5;
      banner('闪光致盲', '#fef08a');
    }
  } else {
    // 烟雾：一团灰雾遮挡视野 6 秒
    var sm = new THREE.Mesh(new THREE.SphereGeometry(4.2, 12, 10),
      new THREE.MeshBasicMaterial({ color: 0x9ca3af, transparent: true, opacity: 0.42, depthWrite: false }));
    sm.position.copy(pos); sm.position.y = 1.2;
    scene.add(sm);
    smokes.push({ obj: sm, t: 6.0, max: 6.0 });
  }
  spawnImpact(pos);
}

/* ---------- 准星 / 记分板 / 目标 ---------- */
function v55ToggleBoard(on) {
  var sb = document.getElementById('v55sb');
  if (!sb) return;
  sb.style.display = on ? 'flex' : 'none';
  if (on) v55RenderBoard();
}
function v55RenderBoard() {
  var body = document.getElementById('v55sbBody');
  if (!body) return;
  var acc = V55.stats.shots ? Math.round(V55.stats.hits / V55.stats.shots * 100) : 0;
  body.innerHTML = '<table>' +
    '<tr><th>项目</th><th>本局</th><th>累计</th></tr>' +
    '<tr class="me"><td>击杀</td><td>' + kills + '</td><td>' + V55.stats.kills + '</td></tr>' +
    '<tr><td>爆头</td><td>' + headshots + '</td><td>' + V55.stats.heads + '</td></tr>' +
    '<tr><td>命中率</td><td>' + (shots ? Math.round(hitsCount / shots * 100) : 0) + '%</td><td>' + acc + '%</td></tr>' +
    '<tr><td>阵亡</td><td>' + (V55.stats.deaths) + '</td><td>' + V55.stats.deaths + '</td></tr>' +
    '<tr><td>得分</td><td>' + score + '</td><td>-</td></tr>' +
    '<tr><td>比分</td><td>' + allyScore + ' : ' + enemyScore + '</td><td>-</td></tr>' +
    '<tr><td>延迟</td><td>' + (V55.ping ? V55.ping + ' ms' : '本机') + '</td><td>-</td></tr>' +
    '</table>';
}

/* ---------- 成就 / 任务 ---------- */
var V55_ACH = [
  { id: 'first', name: '首杀', test: function () { return V55.stats.kills >= 1; } },
  { id: 'ten', name: '十人斩', test: function () { return V55.stats.kills >= 10; } },
  { id: 'hundred', name: '百人斩', test: function () { return V55.stats.kills >= 100; } },
  { id: 'head20', name: '爆头专家', test: function () { return V55.stats.heads >= 20; } },
  { id: 'win5', name: '五胜', test: function () { return V55.stats.wins >= 5; } },
  { id: 'streak8', name: '八连杀', test: function () { return V55.streakBest >= 8; } }
];
function v55AchCheck() {
  for (var i = 0; i < V55_ACH.length; i++) {
    var a = V55_ACH[i];
    if (!V55.ach[a.id] && a.test()) {
      V55.ach[a.id] = Date.now();
      v55Toast('成就解锁 · ' + a.name);
      v55Save();
    }
  }
}
function v55Toast(text) {
  var box = document.getElementById('v55ach');
  if (!box) { box = document.createElement('div'); box.id = 'v55ach'; document.body.appendChild(box); }
  var d = document.createElement('div');
  d.className = 'a'; d.textContent = text;
  box.appendChild(d);
  setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 3200);
}
function v55TaskTick(kind, n) {
  var today = new Date().toISOString().slice(0, 10);
  if (V55.tasks.d !== today) { V55.tasks = { d: today, k: 0, h: 0, w: 0 }; }
  V55.tasks[kind] = (V55.tasks[kind] || 0) + n;
  if (V55.tasks.k >= 20 && V55.tasks.h >= 5 && V55.tasks.w >= 1 && !V55.tasks.done) {
    V55.tasks.done = true;
    v55Toast('每日挑战完成 · 击杀20 / 爆头5 / 胜1');
    score += 200;
    v55Save();
  }
}

/* ====================== v5.0.55 · 3D 增强（第二批：模式 / 钩子 / 联机） ====================== */
var v55Zone = null, v55BombSite = null, v55Noise = 0, v55LastStep = 0, v55Heart = 0;
var v55LastPing = 0, v55LastRetry = 0, v55BotNadeAt = 0, v55SurvAt = 0;

function v55Banner(t, c) { try { banner(t, c || '#7dd3fc'); } catch (e) {} }

/* ---------- 模式 UI ---------- */
function v55BuildModeUI() {
  var tabs = document.querySelector('#start .modetabs');
  if (!tabs || document.getElementById('modeKoth')) return;
  var defs = [['koth', '占点'], ['bomb', '爆破'], ['survival', '生存'], ['range', '靶场'], ['challenge', '60秒挑战']];
  for (var i = 0; i < defs.length; i++) {
    (function (id, label) {
      var b = document.createElement('button');
      b.className = 'mtab';
      b.id = 'mode' + id.charAt(0).toUpperCase() + id.slice(1);
      b.textContent = label;
      b.addEventListener('click', function (e) { e.preventDefault(); v55PickMode(id); });
      tabs.appendChild(b);
    })(defs[i][0], defs[i][1]);
  }
  var lb = document.getElementById('lanbox');
  if (lb) {
    var chat = document.createElement('div');
    chat.className = 'lanrow';
    chat.innerHTML = '<span>快捷</span><button id="v55c1">报点</button><button id="v55c2">集合</button><button id="v55c3">撤退</button>';
    lb.appendChild(chat);
    v55el('v55c1').onclick = function () { v55QuickChat('注意这里'); };
    v55el('v55c2').onclick = function () { v55QuickChat('向我集合'); };
    v55el('v55c3').onclick = function () { v55QuickChat('先撤退'); };
  }
}

function v55PickMode(mode) {
  V55.mode = mode;
  var tabs = document.querySelectorAll('.modetabs .mtab');
  for (var i = 0; i < tabs.length; i++) tabs[i].classList.remove('on');
  var map = { arena: 'modeArena', lan: 'modeLan', koth: 'modeKoth', bomb: 'modeBomb', survival: 'modeSurvival', range: 'modeRange', challenge: 'modeChallenge' };
  var btn = v55el(map[mode]);
  if (btn) btn.classList.add('on');
  var lb = v55el('lanbox');
  if (lb) lb.style.display = mode === 'lan' ? 'block' : 'none';
  var lede = document.querySelector('#start .lede');
  if (lede) {
    var txt = {
      arena: '5V5：你 + 4 名 AI 队友 vs 5 名 AI 敌人，先到目标击杀数。',
      lan: '私有中转：你开房，朋友只输 6 位房间码，最多 2 人，先到 10 杀。',
      koth: '占点：站进圆环持续得分，先到 200 分，敌方也会抢点。',
      bomb: '爆破：到点位长按 E 安放炸弹，守住 30 秒即胜。',
      survival: '生存：没有队友，敌人一波接一波，看你撑多久。',
      range: '靶场：不动靶 + 移动靶，练枪不扣血。',
      challenge: '60 秒挑战：只算爆头，时间到结算。'
    };
    lede.textContent = txt[mode] || txt.arena;
  }
  if (mode === 'lan') refreshLanStatus();
}

/* ---------- 房间码 ---------- */
function v55EncodeRoom(ip) {
  try {
    var p = String(ip).split('.');
    if (p.length !== 4) return '';
    var n = ((+p[0] << 24) >>> 0) + (+p[1] << 16) + (+p[2] << 8) + (+p[3]);
    var s = n.toString(36).toUpperCase();
    while (s.length < 7) s = '0' + s;
    return s.slice(-7);
  } catch (e) { return ''; }
}
function v55DecodeRoom(code) {
  try {
    var n = parseInt(code, 36);
    if (!isFinite(n)) return null;
    return [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.');
  } catch (e) { return null; }
}

/* ---------- 模式搭建 ---------- */
function v55AfterStart() {
  try {
    v55ClearModeWorld();
    V55.modeT = 0; V55.zoneScore = 0; V55.bombT = -1; V55.bombPlanted = false;
    V55.challengeT = 60; V55.challengeHeads = 0;
    var m = V55.mode;
    if (m === 'arena' || m === 'lan') return;
    MODE = m;
    if (m === 'survival' || m === 'range' || m === 'challenge') {
      for (var i = teammates.length - 1; i >= 0; i--) {
        var t = teammates[i];
        try { scene.remove(t); } catch (e) {}
        teammates.splice(i, 1);
      }
    }
    if (m === 'koth') {
      v55Zone = new THREE.Mesh(new THREE.RingGeometry(6.2, 7, 42),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.45, side: THREE.DoubleSide }));
      v55Zone.rotation.x = -Math.PI / 2; v55Zone.position.set(0, 0.06, 0);
      scene.add(v55Zone);
      banner('占点 · 站进圆环得分', '#38bdf8');
    }
    if (m === 'bomb') {
      v55BombSite = new THREE.Mesh(new THREE.RingGeometry(1.4, 1.9, 28),
        new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.6, side: THREE.DoubleSide }));
      v55BombSite.rotation.x = -Math.PI / 2; v55BombSite.position.set(0, 0.06, -24);
      scene.add(v55BombSite);
      banner('爆破 · 到黄圈长按 E 安包', '#fbbf24');
    }
    if (m === 'range') {
      for (var k = enemies.length - 1; k >= 0; k--) { try { scene.remove(enemies[k]); } catch (e) {} }
      enemies.length = 0;
      for (var r = 0; r < 8; r++) {
        spawnBot('enemy');
        var e = enemies[enemies.length - 1];
        if (e) {
          e.position.set(-14 + (r % 4) * 9, 0, -18 - Math.floor(r / 4) * 8);
          e.userData.frozen = true;
          e.userData.hp = 80;
        }
      }
      banner('靶场 · 打靶练枪，不扣血', '#34d399');
    }
    if (m === 'challenge') {
      banner('60 秒 · 只算爆头', '#f472b6');
    }
    if (m === 'survival') {
      banner('生存 · 没有队友，撑住', '#f87171');
    }
  } catch (e) {}
}

function v55ClearModeWorld() {
  try {
    if (v55Zone) { scene.remove(v55Zone); v55Zone.geometry.dispose(); v55Zone.material.dispose(); v55Zone = null; }
    if (v55BombSite) { scene.remove(v55BombSite); v55BombSite.geometry.dispose(); v55BombSite.material.dispose(); v55BombSite = null; }
    for (var i = v55Nades.length - 1; i >= 0; i--) { scene.remove(v55Nades[i].mesh); }
    v55Nades.length = 0;
    var obj = v55el('v55obj'); if (obj) obj.style.display = 'none';
  } catch (e) {}
}

/* ---------- 每帧逻辑 ---------- */
function v55Tick(dt) {
  if (!running || paused) { v55UpdateNades(dt); return; }
  v55UpdateNades(dt);
  if (v55Noise > 0) v55Noise = Math.max(0, v55Noise - dt * 1.6);

  // 脚步与心跳
  try {
    var moving = Math.abs(moveF) + Math.abs(moveR) > 0.2;
    if (moving && performance.now() - v55LastStep > (crouched ? 520 : 340)) {
      v55LastStep = performance.now();
      if (V55.s.sfx) v55Spatial(camera.position, 160, 0.035, 'step');
    }
    if (hp > 0 && hp < 32 && performance.now() - v55Heart > 900) {
      v55Heart = performance.now();
      if (V55.s.sfx) v55Thump();
    }
  } catch (e) {}

  // 护甲与头盔（击杀累积补给）
  try {
    if (V55.armor > 0) { var da = Math.min(V55.armor, 60); }
  } catch (e) {}

  var m = V55.mode;
  if (m === 'koth' && v55Zone) {
    var dx = camera.position.x, dz = camera.position.z;
    var inside = (dx * dx + dz * dz) < 40;
    if (inside && !dead) V55.zoneScore += dt * 14; else enemyScore += dt * 5;
    if (allyScore >= 200) { allyScore = 200; }
    allyScore = Math.min(200, Math.floor(V55.zoneScore));
    var ob = v55el('v55obj');
    if (ob) {
      ob.style.display = 'block';
      ob.textContent = '占点 ' + Math.floor(V55.zoneScore) + ' / 200 · ' + (inside ? '正在占领' : '进入圆环');
    }
    if (V55.zoneScore >= 200) endMatch(true);
    if (enemyScore >= 200) endMatch(false);
  } else if (m === 'bomb') {
    var ob2 = v55el('v55obj');
    if (ob2) {
      ob2.style.display = 'block';
      if (V55.bombPlanted) ob2.textContent = '炸弹已安放 · 守住 ' + Math.ceil(V55.bombT) + ' 秒';
      else ob2.textContent = '到黄圈长按 E 安包';
    }
    if (V55.bombPlanted) {
      V55.bombT -= dt;
      if (V55.bombT <= 0) { endMatch(true); }
    }
  } else if (m === 'challenge') {
    V55.challengeT -= dt;
    var ob3 = v55el('v55obj');
    if (ob3) {
      ob3.style.display = 'block';
      ob3.textContent = '剩余 ' + Math.ceil(V55.challengeT) + 's · 爆头 ' + V55.challengeHeads;
    }
    if (V55.challengeT <= 0) endMatch(V55.challengeHeads >= 8);
  } else if (m === 'survival') {
    V55.modeT += dt;
    v59SurvivalTick(dt);
    var ob4 = v55el('v55obj');
    if (ob4) { ob4.style.display = 'block'; ob4.textContent = '生存 ' + Math.floor(V55.modeT) + 's · 击杀 ' + kills; }
  } else {
    var ob5 = v55el('v55obj');
    if (ob5) ob5.style.display = 'none';
  }

  // 敌方投掷手雷
  if (m !== 'range' && enemies.length && performance.now() - v55BotNadeAt > 15000) {
    v55BotNadeAt = performance.now();
    var cand = null;
    for (var i = 0; i < enemies.length; i++) {
      var e = enemies[i];
      if (e && e.position.distanceTo(camera.position) < 26) { cand = e; break; }
    }
    if (cand) {
      var tx = camera.position.x, tz = camera.position.z;
      v55Banner('敌方投掷手雷！', '#fbbf24');
      setTimeout(function () {
        if (!running || dead) return;
        var d = Math.sqrt((camera.position.x - tx) * (camera.position.x - tx) + (camera.position.z - tz) * (camera.position.z - tz));
        if (d < 5.5) hurtPlayer(Math.round(70 * (1 - d / 5.5)) + 10);
        burstAt(tx, 0.4, tz);
        sfxHurt();
      }, 1700);
    }
  }

  // 死亡视角 / 观战
  if (dead) {
    try { v59DeadCamera(); } catch (e) {}
  }

  // 联机心跳 / 重连
  if (MODE === 'lan') {
    if (performance.now() - v55LastPing > 2000) {
      v55LastPing = performance.now();
      lanSend({ t: 'ping', ts: Date.now() });
    }
    if (lanStarted && !lanConnected && lanPeer && performance.now() - v55LastRetry > 5000) {
      v55LastRetry = performance.now();
      try { lanConnect(lanPeer); } catch (e) {}
    }
  }
  v55SyncArmorHud();
}

function v55SyncArmorHud() {
  try {
    var meta = document.querySelector('#left #meta');
    if (!meta) return;
    var base = '得分 <b id="score">' + score + '</b> · 连杀 <b id="streak">' + combo + '</b>';
    if (V55.armor > 0) base += ' · 护甲 ' + Math.round(V55.armor);
    meta.innerHTML = base;
  } catch (e) {}
}

/* ---------- 3D 音效 ---------- */
function v55Spatial(pos, freq, vol, kind) {
  try {
    if (!audioCtx) return;
    if (typeof StereoPannerNode === 'undefined') return;
    var dx = pos.x - camera.position.x, dz = pos.z - camera.position.z;
    var dist = Math.sqrt(dx * dx + dz * dz);
    if (dist > 45) return;
    var pan = Math.max(-1, Math.min(1, dx / Math.max(0.001, dist)) * 0.8);
    var o = audioCtx.createOscillator(), g = audioCtx.createGain(), p = audioCtx.createStereoPanner();
    o.type = kind === 'step' ? 'triangle' : 'square';
    o.frequency.value = freq;
    p.pan.value = pan;
    g.gain.value = Math.max(0.01, vol * V55.s.master * (1 - dist / 50));
    o.connect(g); g.connect(p); p.connect(audioCtx.destination);
    var t = audioCtx.currentTime;
    g.gain.setValueAtTime(g.gain.value, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + (kind === 'step' ? 0.09 : 0.16));
    o.start(t); o.stop(t + 0.2);
  } catch (e) {}
}
function v55Thump() {
  try {
    if (!audioCtx) return;
    var o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = 'sine'; o.frequency.value = 62;
    g.gain.value = 0.05 * V55.s.master;
    o.connect(g); g.connect(audioCtx.destination);
    var t = audioCtx.currentTime;
    o.start(t); o.stop(t + 0.22);
  } catch (e) {}
}

/* ---------- 快捷语音 ---------- */
function v55QuickChat(msg) {
  lanSend({ t: 'chat', m: msg });
  pushFeed('你 · ' + msg, '#7dd3fc');
  v55Banner(msg, '#7dd3fc');
}

/* ---------- 钩子 ---------- */
function v55HookAll() {
  // 射击：按武器改伤害/弹匣/射速，霰弹一次 5 颗
  var _shoot = shoot;
  shoot = function () {
    try {
      if (!running || dead || paused || reloading) { _shoot(); return; }
      var g = V55_GUNS[V55.gun];
      var now = performance.now();
      if (now - lastShot < (60000 / g.rpm) - 8) return;
      var savedDmg = BODY_DMG;
      BODY_DMG = g.dmg;
      if (g.pellets > 1) {
        if (ammo <= 0) { startReload(); BODY_DMG = savedDmg; return; }
        var add = Math.min(g.pellets - 1, ammo - 1);
        for (var i = 0; i <= add; i++) { lastShot = now - 220 - i; _shoot(); }
        ammo = Math.min(AMMO_MAX, ammo + add);
        shots = Math.max(0, shots - add);
        updateAmmoHud();
      } else {
        lastShot = now - 220;
        _shoot();
      }
      BODY_DMG = savedDmg;
      v55Noise = 1.6;
    } catch (e) { try { _shoot(); } catch (e2) {} }
  };

  // 受伤：护甲/头盔、死亡统计、装甲补给
  var _hurt = hurtPlayer;
  hurtPlayer = function (dmg, src) {
    try {
      if (V55.mode === 'range') return;
      if (V55.armor > 0) {
        var absorb = Math.min(V55.armor, dmg * 0.55);
        V55.armor -= absorb;
        dmg = Math.max(1, dmg - absorb);
      }
      if (V55.helmet && dmg > 34) dmg = Math.round(dmg * 0.78);
      var before = hp;
      _hurt(dmg, src);
      if (before > 0 && hp <= 0) {
        V55.stats.deaths++;
        V55.streakBest = Math.max(V55.streakBest, combo);
        v55Save();
        v55Banner('被击倒 · 观战 2.6 秒', '#f87171');
        if (V55.mode === 'survival') { try { endMatch(false); } catch (e) {} }
      }
    } catch (e) { try { _hurt(dmg, src); } catch (e2) {} }
  };

  // 击杀：统计、成就、任务、熟练度、护甲
  var _kill = killEnemy;
  killEnemy = function (e, headshot) {
    try {
      var wasDead = !e || !e.userData || e.userData.hp > 0;
      _kill(e, headshot);
      if (wasDead) return;
      V55.stats.kills++;
      if (headshot) { V55.stats.heads++; if (V55.mode === 'challenge') V55.challengeHeads++; }
      var gid = V55_GUNS[V55.gun].id;
      V55.master[gid] = (V55.master[gid] || 0) + 1;
      v55TaskTick('k', 1);
      if (headshot) v55TaskTick('h', 1);
      if (kills > 0 && kills % 5 === 0) { V55.armor = Math.min(100, V55.armor + 50); v55Banner('拾取护甲 +50', '#38bdf8'); }
      if (kills >= 8) V55.helmet = true;
      v55AchCheck();
      v55Save();
    } catch (err) { try { _kill(e, headshot); } catch (e2) {} }
  };

  // 波次：Boss 波 + 生存增援
  var _wave = advanceWave;
  advanceWave = function () {
    _wave();
    try {
      if (V55.mode === 'survival') return;
      if (wave >= 6 && enemies.length && Math.random() < 0.5) {
        var boss = enemies[enemies.length - 1];
        if (boss && !boss.userData.boss) {
          boss.userData.boss = true;
          boss.scale.setScalar(1.45);
          boss.userData.hp = 620;
          boss.userData.maxHp = 620;
          v55Banner('Boss 出现', '#f87171');
        }
      }
    } catch (e) {}
  };

  // AI：听觉、包抄、狙击手、靶场冻结
  var _see = botCanSee;
  botCanSee = function (bot, targetPos) {
    try {
      if (V55.mode === 'range') return false;
      var d = bot.position.distanceTo(targetPos);
      if (v55Noise > 0 && d < 20) return true;
      return _see(bot, targetPos);
    } catch (e) { return false; }
  };
  var _way = botWaypoint;
  botWaypoint = function (x, z, tx, tz) {
    try {
      var p = _way(x, z, tx, tz);
      if (V55.mode === 'range') return p;
      if (p && Math.random() < 0.35) {
        var ang = Math.atan2(tz - z, tx - x) + (Math.random() < 0.5 ? 1 : -1) * 1.1;
        p.x = Math.max(-MAP_LIMIT, Math.min(MAP_LIMIT, x + Math.cos(ang) * 7));
        p.z = Math.max(-MAP_LIMIT, Math.min(MAP_LIMIT, z + Math.sin(ang) * 7));
      }
      return p;
    } catch (e) { return { x: tx, z: tz }; }
  };
  var _botShoot = botShoot;
  botShoot = function (bot, targetPos, team) {
    _botShoot(bot, targetPos, team);
    try { if (V55.s.sfx) v55Spatial(bot.position, 520, 0.06, 'shot'); } catch (e) {}
  };
  var _botMove = botMoveStep;
  botMoveStep = function (bot, tx, tz, speed, dt, side, phase) {
    if (V55.mode === 'range' || (bot && bot.userData && bot.userData.frozen)) return;
    return _botMove(bot, tx, tz, speed, dt, side, phase);
  };
  var _spawn = spawnBot;
  spawnBot = function (team) {
    _spawn(team);
    try {
      var b = (team === 'ally' ? teammates : enemies)[(team === 'ally' ? teammates : enemies).length - 1];
      if (b && team === 'enemy' && wave >= 2 && Math.random() < 0.18) {
        b.userData.type = 'sniper';
        b.userData.speed = 1.5;
      }
    } catch (e) {}
  };

  // 尸体/贴花上限
  var _corpse = addCorpse;
  addCorpse = function (e) {
    _corpse(e);
    try { while (corpses.length > 14) { var c = corpses.shift(); if (c && c.obj) { scene.remove(c.obj); } } } catch (err) {}
  };

  // 开局/重开
  var _start = startGame;
  startGame = function () {
    _start();
    try { v55SwitchGun(0); V55.armor = 0; V55.helmet = false; v55AfterStart(); v55Tutorial(); } catch (e) {}
  };
  var _restart = restartGame;
  restartGame = function () {
    _restart();
    try { v55SwitchGun(0); V55.armor = 0; V55.helmet = false; v55AfterStart(); } catch (e) {}
  };

  // 结算：写入统计、成就、战绩、分享卡
  var _end = endMatch;
  endMatch = function (win) {
    _end(win);
    try {
      var acc = shots ? Math.round(hitsCount / shots * 100) : 0;
      V55.stats.matches++;
      if (win) { V55.stats.wins++; v55TaskTick('w', 1); }
      V55.stats.shots += shots; V55.stats.hits += hitsCount;
      V55.stats.time += Math.max(0, Math.floor(V55.modeT));
      V55.streakBest = Math.max(V55.streakBest, combo);
      V55.hist.push({ d: new Date().toISOString().slice(0, 16).replace('T', ' '), m: V55.mode, k: kills, h: headshots, a: acc, w: win ? 1 : 0, s: score });
      if (V55.hist.length > 20) V55.hist.shift();
      v55AchCheck(); v55Save();
      var os = v55el('overscore');
      if (os) {
        os.innerHTML += '<br><span style="opacity:.65;font-size:12px">命中 ' + acc + '% · 累计击杀 ' + V55.stats.kills
          + ' · 累计胜场 ' + V55.stats.wins + '</span>';
        var btn = document.createElement('button');
        btn.className = 'btn';
        btn.style.marginTop = '8px';
        btn.textContent = '复制战绩卡';
        btn.onclick = function () {
          var txt = '【IK 3D枪战】' + V55.mode + ' · ' + (win ? '胜' : '负') + '\n击杀 ' + kills + ' · 爆头 ' + headshots + ' · 命中 ' + acc + '%\n得分 ' + score + ' · 来自 IK工具箱';
          try {
            if (navigator.share) navigator.share({ text: txt });
            else if (navigator.clipboard) navigator.clipboard.writeText(txt);
            v55Banner('战绩卡已复制', '#86efac');
          } catch (e) {}
        };
        os.appendChild(btn);
      }
    } catch (e) {}
  };

  // 语音播报开关
  var _cue = cue;
  cue = function (t) { if (V55.s.voice) _cue(t); };

  // 换弹中跳跃取消
  var _jump = doJump;
  doJump = function () {
    try { if (reloading) { reloading = false; if (reloadTimeout) { clearTimeout(reloadTimeout); reloadTimeout = null; } banner('换弹取消', '#fbbf24'); } } catch (e) {}
    _jump();
  };

  // 联机消息扩展
  var _msg = handleLanMessage;
  handleLanMessage = function (m) {
    try {
      if (m && m.t === 'ping') { lanSend({ t: 'pong', ts: m.ts }); return; }
      if (m && m.t === 'pong') { V55.ping = Math.max(0, Date.now() - Number(m.ts || Date.now())); return; }
      if (m && m.t === 'chat') { pushFeed('对手 · ' + String(m.m || '').slice(0, 30), '#fbbf24'); v55Banner('对手：' + String(m.m || '').slice(0, 20), '#fbbf24'); return; }
    } catch (e) {}
    _msg(m);
  };

  // 主循环：帧率上限 + 模式 tick
  var _loop = loop;
  loop = function () {
    var now = performance.now();
    if (V55.s.fps) {
      var iv = 1000 / V55.s.fps;
      if (now - V55.lastFrame < iv - 1.5) { requestAnimationFrame(loop); return; }
    }
    var dt = V55.lastFrame ? Math.min(0.05, (now - V55.lastFrame) / 1000) : 0.016;
    V55.lastFrame = now;
    _loop();
    try { v55Tick(dt); } catch (e) {}
  };
}

/* ---------- 键盘 / 触屏扩展 ---------- */
function v55BindKeys() {
  window.addEventListener('keydown', function (e) {
    var k = e.key;
    if (k === '1' || k === '2' || k === '3') { v55SwitchGun(+k - 1); }
    else if (k === 'g' || k === 'G') { e.preventDefault(); v55ThrowNade(); }
    else if (k === 'Tab') { e.preventDefault(); v55ToggleBoard(true); }
    else if (k === 'f' || k === 'F') { v55Melee(); }
    else if (k === 'e' || k === 'E') { v55Plant(); }
    else if (k === 'b' || k === 'B') { v55Breath(); }
  });
  window.addEventListener('keyup', function (e) {
    if (e.key === 'Tab') { v55ToggleBoard(false); }
  });
}

function v55Melee() {
  if (!running || dead || paused || !V55.s.melee) return;
  camera.updateMatrixWorld(true);
  var origin = camera.position.clone();
  var dir = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
  var ray = new THREE.Raycaster(origin, dir, 0, 2.4);
  var list = [];
  for (var i = 0; i < enemies.length; i++) list.push(enemies[i]);
  var hit = ray.intersectObjects(list, true);
  if (hit.length) {
    var e = hit[0].object;
    while (e && !e.userData.hp && e.parent) e = e.parent;
    if (e && e.userData.hp) {
      e.userData.hp -= 70;
      popDamage(70, false);
      sfxHit();
      if (e.userData.hp <= 0) killEnemy(e, false);
    }
  }
  sfxReload();
  if (navigator.vibrate) navigator.vibrate(15);
}

function v55Plant() {
  if (V55.mode !== 'bomb' || !running || dead || V55.bombPlanted) return;
  if (!v55BombSite) return;
  var d = camera.position.distanceTo(v55BombSite.position);
  if (d > 3.2) { v55Banner('离安包点太远', '#fbbf24'); return; }
  V55.bombPlanted = true;
  V55.bombT = 30;
  v55Banner('炸弹已安放 · 守住 30 秒', '#f59e0b');
  pushFeed('你 安放了炸弹', '#f59e0b');
}

function v55Breath() {
  if (!adsOn || !V55.s.breath) return;
  V55.s.adsSens = Math.max(0.3, V55.s.adsSens * 0.85);
  v55Banner('屏息 · 稳定 3 秒', '#7dd3fc');
  setTimeout(function () { V55.s.adsSens = Math.min(1.2, V55.s.adsSens / 0.85); }, 3000);
}

/* ---------- 首次引导 ---------- */
function v55Tutorial() {
  if (!V55.s.tutorial || localStorage.getItem('ik_fps_tut') === '1') return;
  localStorage.setItem('ik_fps_tut', '1');
  var d = document.createElement('div');
  d.style.cssText = 'position:fixed;inset:0;z-index:30;background:rgba(4,9,15,.9);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;text-align:center;color:#e2e8f0;font-size:14px;line-height:2';
  d.innerHTML = '<div style="font-size:18px;font-weight:800;letter-spacing:2px;margin-bottom:10px">30 秒上手</div>' +
    '左下摇杆走位 · 右侧红键开火<br>开镜更准 · 换弹按 ⟳<br>手雷键 G / 屏幕右下 · 近战 F<br>Tab 看记分板 · Esc 暂停<button class="btn" style="margin-top:18px">知道了</button>';
  d.querySelector('button').onclick = function () { d.remove(); };
  document.body.appendChild(d);
}

/* ---------- 性能自动降级（Java 侧温度/电量触发） ---------- */
window.IKPerf = function (level, why) {
  try {
    if (level !== 'low') return;
    V55.s.quality = 0;
    V55.s.shadows = false;
    V55.s.fps = Math.min(V55.s.fps || 60, 45);
    v55ApplyGraphics();
    v55Banner((why || '性能模式') + '，已自动降画质', '#fbbf24');
    v55Save();
  } catch (e) {}
};

/* ---------- 启动 ---------- */

/* ====================== v5.0.59 · 收尾项（配件 / 训练场 / 回放 / 补偿 / 分区） ====================== */
var V59 = {
  att: { muzzle: 'none', grip: 'none', mag: 'std' },
  preset: 'high',
  lefty: false, lookEdge: 0.38,
  spectate: 0, killer: null, killT: 0,
  dmg: {}, hist: [], ping: 60
};
try {
  var _o59 = JSON.parse(localStorage.getItem('ik_fps_v59') || '{}');
  if (_o59.att) for (var _ak in V59.att) if (_o59.att[_ak] !== undefined) V59.att[_ak] = _o59.att[_ak];
  if (_o59.preset) V59.preset = _o59.preset;
  if (_o59.lefty !== undefined) V59.lefty = !!_o59.lefty;
  if (_o59.lookEdge) V59.lookEdge = _o59.lookEdge;
} catch (e) {}
function v59Save() {
  try {
    localStorage.setItem('ik_fps_v59', JSON.stringify({ att: V59.att, preset: V59.preset, lefty: V59.lefty, lookEdge: V59.lookEdge }));
  } catch (e) {}
}
function v59AttEffect() {
  var m = V59.att.muzzle, g = V59.att.grip, mg = V59.att.mag;
  return {
    recoil: (m === 'comp' ? 0.82 : 1) * (g === 'grip' ? 0.85 : 1),
    flash: (m === 'supp' ? 0.12 : 1),
    reload: (g === 'grip' ? 0.86 : 1) * (mg === 'ext' ? 1.12 : 1),
    mag: (mg === 'ext' ? 1.3 : 1)
  };
}
function v59ApplyAtt() {
  var e = v59AttEffect();
  window.__v59Recoil = e.recoil;
  window.__v59Flash = e.flash;
  window.__v59Reload = e.reload;
  AMMO_MAX = v59MaxAmmo();
  if (ammo > AMMO_MAX) ammo = AMMO_MAX;
  updateAmmoHud();
}
function v59MaxAmmo() {
  var g = V55_GUNS[V55.gun] || V55_GUNS[0];
  return Math.round(g.mag * v59AttEffect().mag);
}

/* ---------- 触控分区 ---------- */
function v59InLookZone(x) {
  var e = V59.lookEdge || 0.38;
  return V59.lefty ? (x < innerWidth * (1 - e)) : (x > innerWidth * e);
}
function v59ApplyLayout() {
  document.body.classList.toggle('v59-lefty', !!V59.lefty);
  window.__v59LookEdge = V59.lookEdge;
}

/* ---------- 空间网格（敌人分离 O(n)） ---------- */
var _v59cell = {};
function v59BuildGrid() {
  _v59cell = {};
  for (var i = 0; i < enemies.length; i++) {
    var e = enemies[i];
    if (!e) continue;
    var k = Math.floor(e.position.x / 1.6) + ',' + Math.floor(e.position.z / 1.6);
    if (!_v59cell[k]) _v59cell[k] = [];
    _v59cell[k].push(i);
  }
}
function v59Neighbors(i) {
  var e = enemies[i];
  if (!e) return [];
  var cx = Math.floor(e.position.x / 1.6), cz = Math.floor(e.position.z / 1.6);
  var out = [];
  for (var a = -1; a <= 1; a++) {
    for (var b = -1; b <= 1; b++) {
      var arr = _v59cell[(cx + a) + ',' + (cz + b)];
      if (arr) for (var n = 0; n < arr.length; n++) out.push(arr[n]);
    }
  }
  return out;
}

/* ---------- 波次曲线 ---------- */
function v59SurvivalTick(dt) {
  var w = Math.min(20, 1 + Math.floor(kills / 6));
  if (w !== wave) {
    wave = w;
    banner('第 ' + wave + ' 波 · 敌人更强', '#fbbf24');
    updateWaveHud();
  }
  window.__v59Curve = 1 + 0.16 * (wave - 1);
  var gap = Math.max(2.4, 7.5 - wave * 0.45);
  if (V55.modeT - v55SurvAt > gap) {
    v55SurvAt = V55.modeT;
    if (enemies.length < Math.min(9, 4 + Math.floor(wave / 2))) spawnEnemy();
  }
}

/* ---------- 延迟补偿 ---------- */
function v59CompPos() {
  if (!V59.hist.length) return null;
  var target = performance.now() - Math.min(180, V59.ping / 2);
  var pick = V59.hist[0];
  for (var i = V59.hist.length - 1; i >= 0; i--) {
    if (V59.hist[i].t <= target) { pick = V59.hist[i]; break; }
  }
  return { x: pick.x, z: pick.z };
}

/* ---------- 死亡：击杀回放 + 观战切换 ---------- */
function v59DeadCamera() {
  var now = performance.now();
  if (V59.killer && now - V59.killT < 1700) {
    var k = V59.killer;
    var px = camera.position.x, pz = camera.position.z;
    var dx = k.position.x - px, dz = k.position.z - pz;
    var d = Math.max(0.001, Math.sqrt(dx * dx + dz * dz));
    var kx = k.position.x + dx / d * 2.6, kz = k.position.z + dz / d * 2.6;
    var t = Math.min(1, (now - V59.killT) / 260);
    camera.position.set(px + (kx - px) * t, 1.75, pz + (kz - pz) * t);
    camera.lookAt(px, 1.2, pz);
    var dnK = document.getElementById('down');
    if (dnK) { var pK = dnK.querySelector('p'); if (pK) pK.textContent = '击杀回放 · 击倒你的是敌方单位'; }
    return true;
  }
  if (teammates.length) {
    var t2 = teammates[V59.spectate % teammates.length];
    if (t2) {
      var back = new THREE.Vector3(0, 2.4, 3.6).applyAxisAngle(new THREE.Vector3(0, 1, 0), t2.rotation.y);
      camera.position.copy(t2.position).add(back);
      camera.lookAt(t2.position.x, 1.4, t2.position.z);
      var dn = document.getElementById('down');
      if (dn) {
        var p = dn.querySelector('p');
        if (p) p.textContent = '观战中 · 队友 ' + ((V59.spectate % teammates.length) + 1) + ' · 点击屏幕换人';
      }
      return true;
    }
  }
  return false;
}

/* ---------- 训练场 ---------- */
function v59TrainHud() {
  var el = document.getElementById('v59train');
  if (!el) return;
  if (V55.mode !== 'range') { el.style.display = 'none'; return; }
  el.style.display = 'block';
  var acc = shots ? Math.round(hitsCount / shots * 100) : 0;
  el.textContent = '训练场 · 命中 ' + hitsCount + ' / ' + shots + ' · ' + acc + '% · 弹药无限 · 靶子 0.7 秒复位';
}

/* ---------- 界面 ---------- */
(function v59css() {
  var css = document.createElement('style');
  css.textContent = [
    'body.v59-lefty #joystick{left:auto;right:calc(24px + env(safe-area-inset-right))}',
    'body.v59-lefty #fire{right:auto;left:calc(28px + env(safe-area-inset-left))}',
    'body.v59-lefty #reload{right:auto;left:calc(142px + env(safe-area-inset-left))}',
    'body.v59-lefty #ads{right:auto;left:calc(206px + env(safe-area-inset-left))}',
    'body.v59-lefty #jump{right:auto;left:calc(206px + env(safe-area-inset-left))}',
    'body.v59-lefty #crouch{right:auto;left:calc(206px + env(safe-area-inset-left))}',
    'body.v59-lefty #v55guns{right:auto;left:calc(16px + env(safe-area-inset-left))}',
    '#v59train{position:fixed;top:calc(52px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:13;padding:5px 12px;border-radius:10px;background:rgba(4,10,18,.62);border:1px solid rgba(94,234,212,.35);color:#a7f3d0;font-size:11px;display:none}'
  ].join('');
  document.head.appendChild(css);
})();

function v59BuildUI() {
  var card = document.querySelector('#start .settingcard');
  if (!card || document.getElementById('v59panel')) return;
  var box = document.createElement('div');
  box.id = 'v59panel';
  box.innerHTML =
    '<div class="shead" style="margin-top:14px"><span>配件 · 训练场 · 操作</span><em>自动保存</em></div>' +
    '<div class="row"><span>枪口</span><select id="v59muzzle"><option value="none">无</option><option value="comp">补偿器（后坐 -18%）</option><option value="supp">消音器（火光减弱）</option></select></div>' +
    '<div class="row"><span>握把</span><select id="v59grip"><option value="none">无</option><option value="grip">垂直握把（后坐 -15% / 换弹 -14%）</option></select></div>' +
    '<div class="row"><span>弹匣</span><select id="v59mag"><option value="std">标准</option><option value="ext">扩容（+30% 容量 / 换弹 +12%）</option></select></div>' +
    '<div class="row"><span>画质预设</span><select id="v59preset"><option value="low">低（省电 / 稳帧）</option><option value="mid">中（均衡）</option><option value="high">高（清晰 / 阴影）</option></select></div>' +
    '<div class="row"><span>持机手</span><select id="v59hand"><option value="right">右手（摇杆左 / 开火右）</option><option value="left">左手（镜像布局）</option></select></div>' +
    '<div class="row"><span>视角区起点</span><input id="v59edge" type="range" min="0.30" max="0.55" step="0.02"><span id="v59edgev">0.38</span></div>' +
    '<div class="row"><label><input type="checkbox" id="v59merge"> 伤害数字合并</label><span id="v59ping" style="opacity:.6"></span></div>';
  card.appendChild(box);
  var tr = document.createElement('div');
  tr.id = 'v59train';
  document.body.appendChild(tr);

  function sync() {
    v55el('v59muzzle').value = V59.att.muzzle;
    v55el('v59grip').value = V59.att.grip;
    v55el('v59mag').value = V59.att.mag;
    v55el('v59preset').value = V59.preset;
    v55el('v59hand').value = V59.lefty ? 'left' : 'right';
    v55el('v59edge').value = V59.lookEdge;
    v55el('v59edgev').textContent = Number(V59.lookEdge).toFixed(2);
    v55el('v59merge').checked = V55.s.mergeDmg !== false;
  }
  v55el('v59muzzle').onchange = function () { V59.att.muzzle = this.value; v59ApplyAtt(); v59Save(); };
  v55el('v59grip').onchange = function () { V59.att.grip = this.value; v59ApplyAtt(); v59Save(); };
  v55el('v59mag').onchange = function () { V59.att.mag = this.value; v59ApplyAtt(); v59Save(); };
  v55el('v59preset').onchange = function () { V59.preset = this.value; v59ApplyPreset(V59.preset); v59Save(); };
  v55el('v59hand').onchange = function () { V59.lefty = this.value === 'left'; v59ApplyLayout(); v59Save(); };
  v55el('v59edge').oninput = function () {
    V59.lookEdge = parseFloat(this.value) || 0.38;
    v55el('v59edgev').textContent = V59.lookEdge.toFixed(2);
    v59ApplyLayout(); v59Save();
  };
  v55el('v59merge').onchange = function () { V55.s.mergeDmg = this.checked; v55Save(); };
  sync();
  setInterval(function () {
    var e = v55el('v59ping');
    if (e) e.textContent = '联机延迟 ' + Math.round(V59.ping) + 'ms · 已按半程补偿';
  }, 2000);
}

function v59ApplyPreset(k) {
  var p = {
    low: { res: 0.7, shadow: false, fog: false, fps: 60 },
    mid: { res: 0.85, shadow: false, fog: true, fps: 90 },
    high: { res: 1.0, shadow: true, fog: true, fps: 0 }
  }[k];
  if (!p) return;
  V55.s.res = p.res; V55.s.shadow = p.shadow; V55.s.fog = p.fog; V55.s.fps = p.fps;
  v55Save();
  var r = v55el('v55res'), f = v55el('v55fps'), sh = v55el('v55shadow'), fo = v55el('v55fog');
  if (r) r.value = String(p.res);
  if (f) f.value = String(p.fps);
  if (sh) sh.checked = p.shadow;
  if (fo) fo.checked = p.fog;
  v55ApplyGraphics();
  banner('画质预设 · ' + ({ low: '低', mid: '中', high: '高' }[k] || k), '#7dd3fc');
}

/* ---------- 钩子 ---------- */
function v59Boot() {
  try {
    v59ApplyLayout();
    v59BuildUI();
    v59ApplyAtt();

    var _sw = v55SwitchGun;
    v55SwitchGun = function (i) {
      _sw(i);
      AMMO_MAX = v59MaxAmmo();
      ammo = Math.min(ammo, AMMO_MAX);
      updateAmmoHud();
    };

    var _rel = startReload;
    startReload = function () {
      _rel();
      if (reloading) reloadT = 1.1 * v59AttEffect().reload;
    };

    // 伤害数字合并（同目标 320ms 内累加）
    var _pop = popDamage;
    popDamage = function (n, hs, key) {
      var k = key || '-';
      var now = performance.now();
      var rec = V59.dmg[k];
      if (V55.s.mergeDmg !== false && rec && now - rec.t < 320 && rec.el && rec.el.parentNode) {
        rec.sum += n; rec.t = now;
        rec.el.textContent = (hs ? '爆头 ' : '') + Math.round(rec.sum);
        rec.el.style.animation = 'none'; void rec.el.offsetWidth; rec.el.style.animation = '';
        rec.el.style.opacity = '1';
        if (rec.el._t) clearTimeout(rec.el._t);
        rec.el._t = setTimeout(function () { rec.el.style.opacity = '0'; }, 760);
        return;
      }
      _pop(n, hs);
      var el = dmgPool[(dmgIdx - 1 + 5) % 5];
      if (el) V59.dmg[k] = { el: el, sum: n, t: now };
    };

    // 射击：训练场无限弹 + 联机延迟补偿
    var _sh = shoot;
    shoot = function () {
      var range = (V55.mode === 'range');
      if (range && ammo <= 0) { ammo = AMMO_MAX; updateAmmoHud(); }
      var comp = null;
      if (MODE === 'lan' && lanRemote && lanRemote.visible) {
        comp = v59CompPos();
        if (comp) {
          lanRemote.userData._sx = lanRemote.position.x;
          lanRemote.userData._sz = lanRemote.position.z;
          lanRemote.position.x = comp.x; lanRemote.position.z = comp.z;
          lanRemote.updateMatrixWorld(true);
        }
      }
      _sh();
      if (comp && lanRemote) {
        lanRemote.position.x = lanRemote.userData._sx;
        lanRemote.position.z = lanRemote.userData._sz;
        lanRemote.updateMatrixWorld(true);
      }
      if (range) { ammo = AMMO_MAX; updateAmmoHud(); }
      v59TrainHud();
    };

    // 训练场靶子自动复位
    var _kill = killEnemy;
    killEnemy = function (e, hs) {
      _kill(e, hs);
      if (V55.mode === 'range') setTimeout(function () { if (running && !matchEnded) spawnEnemy(); }, 700);
      v59TrainHud();
    };

    // 联机：ping/pong + 位置历史
    var _lanMsg = handleLanMessage;
    handleLanMessage = function (m) {
      if (m && m.t === 'ping' && m.ts) { lanSend({ t: 'pong', ts: m.ts }); return; }
      if (m && m.t === 'pong' && m.ts) { V59.ping = Math.max(12, Math.min(400, Date.now() - m.ts)); return; }
      if (m && m.t === 's') {
        V59.hist.push({ t: performance.now(), x: Number(m.x) || 0, z: Number(m.z) || 0 });
        if (V59.hist.length > 48) V59.hist.shift();
      }
      _lanMsg(m);
    };

    // 死亡：记录击杀者（最近敌人）
    var _down = downPlayer;
    downPlayer = function () {
      try {
        var best = null, bd = 1e9;
        for (var i = 0; i < enemies.length; i++) {
          var d = enemies[i].position.distanceTo(camera.position);
          if (d < bd) { bd = d; best = enemies[i]; }
        }
        V59.killer = best;
        V59.killT = performance.now();
        V59.spectate = 0;
      } catch (e) {}
      _down();
    };

    // 观战：死亡时点屏幕换人
    document.addEventListener('touchstart', function (e) {
      if (!dead || !running) return;
      if (V59.killer && performance.now() - V59.killT < 1700) return;
      V59.spectate++;
      if (navigator.vibrate) navigator.vibrate(6);
    }, { passive: true });

    // 敌人网格每帧重建
    var _updE = updateEnemies;
    updateEnemies = function (dt) { v59BuildGrid(); _updE(dt); };

    v59TrainHud();
  } catch (e) {}
}

function v55Boot() {
  try {
    v55HookAll();
    v55BuildSettings();
    v55BuildGunUI();
    v55BuildModeUI();
    v55BindKeys();
    v59Boot();
    v55ApplyGraphics();
    v55Crosshair();
    document.body.classList.toggle('hud-compact', V55.s.hud < 0.95);
    document.body.classList.add('v55-safe');
    // 恢复上次模式高亮
    v55PickMode(V55.mode || 'arena');
  } catch (e) {}
}


// ---------- 启动 ----------
if (init()) {
  buildExtrasUI();
  v55Boot();
  setPlayUi(false);
  resetRun();
  updateBestLabel();
  updateScoreHud();
  updateWaveHud();
  var sk = document.getElementById('bootsk');
  if (sk) { sk.classList.add('done'); setTimeout(function () { try { sk.remove(); } catch (e) {} }, 320); }
} else {
  var sk2 = document.getElementById('bootsk');
  if (sk2) { var sm = sk2.querySelector('small'); if (sm) sm.textContent = 'WebGL 初始化失败，请更新系统 WebView'; }
}

})();
