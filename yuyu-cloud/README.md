# 鱼游云端版本

在线入口：https://goldfish-garden-20261202.sptstudio.chatgpt.site

此目录保存已部署云端版本的完整前端、API、D1数据库模型、迁移和构建源码。采用 Vinext/React 与 Cloudflare D1，通过 Sites 发布。它与 `../yuyu` 中的独立 Node.js/SQLite 服务共用同一绘画交互设计。

## 结构

- `app/page.tsx`、`DrawingBoard.tsx`、`Tank.tsx`：单页绘画和游泳画面。
- `app/api/fish/route.ts`：画作读取与写入接口。
- `db/`、`drizzle/`：持久存储模型与迁移。
- `.openai/hosting.json`：当前云端项目绑定配置，项目ID不是访问凭据。

## 开发与构建

```sh
npm ci
npm run build
```

发布需通过已授权的 Sites 项目工作流；迁移到自己的项目时创建新的站点绑定与数据库。公开仓库不包含令牌、数据库文件或本机用户画作。Docker/普通服务器部署请使用 `../yuyu`。
