# RIVER LAB · 德州算力训练

八人虚拟筹码无限注德州练习桌，盲注 10/20、起始 2,000 筹码。七名电脑玩家采用不同的休闲策略；性格设定不在界面或 AI 牌谱中公开。你可从真实行动统计建立判断。

- 每次决策可选做一道底池赔率或下注额心算题，答案与提示由你主动揭晓。
- 每手结束后自动请求 gemini-4-argon 复盘；连接失败时仍有本地算术复盘。
- 支持全下、短码加注权限、边池、平分池、未跟注退回、轮转按钮与破产补码。
- 筹码、训练统计与最近 30 手牌谱保存在当前浏览器。可复制或导出牌谱发给 Codex 继续讨论。

## 本地运行

用静态服务器提供 `dist` 文件夹，例如 `python3 -m http.server 8080 --directory dist`。本地静态预览可玩并使用本地教练；服务端 AI 复盘由部署的 Worker 提供。

## 检查与部署构建

```sh
node engine.test.mjs
node coach.test.mjs
node server.test.mjs
node build.mjs
```

构建产物为 `dist/server/index.js` 和 `dist/.openai/hosting.json`，通过 Sites 私有部署。`worker.mjs` 中没有密钥；运行时配置 `REVIEW_API_KEY`、`REVIEW_API_URL`、`REVIEW_MODEL`，只通过 Sites 的服务端环境变量管理。不要把密钥放在源代码、浏览器存储或托管清单里。

计算提示为均匀随机未知手牌的摊牌权益抽样，包含分池概率；不是对手真实范围或最优策略。对涉及边池的简化赔率会明确说明限制。AI 只收到本手公开行动、玩家自己的手牌与合法摊牌信息，不收到牌堆、已弃牌对手暗牌或隐藏性格。
