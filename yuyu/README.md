# 鱼游 YUYU

一个可以多人画金鱼、放进共享鱼缸自由游泳的单页网页。

- 鼠标/手指绘画，8种颜色、画笔、橡皮擦与撤销。
- 金鱼模板、名字及作者署名，透明背景画作进入鱼缸。
- 自动游泳、点击查看署名、喂食、水声和全屏。
- SQLite持久保存画作，约4秒同步给其他访客。

## 运行

需要 Node.js 24 或更高版本。

```sh
npm ci
npm run build
npm start
```

打开 http://localhost:8838/ 。可用 `PORT` 指定端口，`YUYU_DATA_DIR` 指定画作数据库目录，`YUYU_PUBLIC_DIR` 指定静态文件目录。默认数据库在 `local-app/data/`，不要将该目录提交到GitHub。

## Docker 部署

```sh
docker build -t yuyu .
docker run -d --name yuyu -p 8838:8838 -v yuyu-data:/data --restart unless-stopped yuyu
```

## 线上版

[点击打开线上多人鱼缸](https://goldfish-garden-20261202.sptstudio.chatgpt.site)。

GitHub保存前端和服务端源码；实际画作由运行中的服务保存。线上版与本机版数据独立。云端适配源码见 `../yuyu-cloud`。

## 数据

网页展示最新100条访客画作，以及6条内置示例鱼。喂食动作只影响当前访客的画面。服务与页面同源运行，无需公开数据库凭据。
