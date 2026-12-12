# IK 私有云（Altare）

一个 Node 22 单进程服务，同时提供：

- `/fps` 3D 枪战公网单挑；房主用开发者密码开房，朋友只凭 6 位房间码加入，房间最多 2 人。
- `/ww` 世界大战私有云存档；客户端持随机 key，服务端只存 SHA-256 哈希。
- `/admin` 开发者运营后台；实时在线、今日/7 日活跃、工具排行、版本分布、3D 房间状态。
- `/api/ping`、`/api/event` 匿名统计；只收安装哈希、版本、工具 ID、机型、时间。

## 本地运行

```bash
npm ci
ADMIN_PASSWORD='换成你的强密码' PORT=8787 node server.js
```

打开 `http://127.0.0.1:8787/`，后台在 `/admin`。

## 环境变量

| 变量 | 作用 | 默认 |
|---|---|---|
| `PORT` | 监听端口 | `8787` |
| `ADMIN_PASSWORD` | 后台与房主开房的开发者密码 | 无，必须设置 |
| `DATA_DIR` | SQLite 数据目录 | `./data` |
| `TOKEN_SECRET` | 令牌签名密钥 | 自动生成并持久化 |

## Docker

```bash
docker build -t ik-altare .
docker run -d -p 8080:8080 -v ik-data:/data \
  -e ADMIN_PASSWORD='换成你的强密码' \
  -e TOKEN_SECRET='一串随机长字符串' \
  ik-altare
```

## Altare 部署

1. Altare 控制台创建应用，类型选 Docker/容器，端口 `8080`。
2. 挂载持久卷到 `/data`，设置 `ADMIN_PASSWORD`、`TOKEN_SECRET`。
3. 应用启动后把公网域名写入 `ik-tools/docs/cloud.json` 的 `base` 字段；APK 和插件会自动读取，不需要重新打包。
4. 后台地址：`https://你的域名/admin`。

## 安全边界

- 开发者密码只给本人；朋友只能拿临时房间码加入，不能开房、不能进后台。
- 房间 2 小时过期，最多 2 人，消息单条 8KB。
- 登录 8 次/10 分钟限速；ping/event 每分钟限速。
- 世界大战存档最大 3MB；服务端不保存明文存档 key。
