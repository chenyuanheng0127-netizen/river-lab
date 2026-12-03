# River Lab — 无界面 Ink 高阶对话与微反应管线规范 (`ink` + `inkjs` + MCP)

> **核心原则**：前端 UI（`web/ui/phone.mjs`、`web/ui/screenlife-*.mjs` 的 iOS 18 原生组件与 `web/ui/dialogue.mjs` 牌桌气泡）**100% 保持本项目自研视觉不变**。`.ink` 仅在底层承担无界面的**纯文本剧本管理、潜台词选项门控、跨章自动历史记忆与语境池（Storylets）筛选**。

---

## 1. 目录与数据流架构

1. **纯文本剧本源 (`story/ink/*.ink`)**
   - [ch1_2_funding.ink](../../story/ink/ch1_2_funding.ink)：`1-2` 盗刷老爸私行美金副卡 `$20,000` 查出末日期权爆仓 `-$4.62M` 后的父子短信暗战、跨场还款微反应回响、以及 `Zoey` 退回 `$100` 利息（“我又不开当铺”）。
   - [table_storylets.ink](../../story/ink/table_storylets.ink)：牌桌人物（烧腊陈叔、老 Ray、Sora、老臧）基于底池大小、`4.8s` 节拍器与隐藏剧情标记的**不重复语境池（Storylets）**。
2. **CLI 编译、死分支穷举与 MCP 服务 (`tools/ink-pipeline.mjs`)**
   - `npm run ink:compile`：将 `story/ink/*.ink` 编译为纯 ES Module（`web/core/story/compiled/*.ink.mjs`），零浏览器端构建负担、零 `fetch` 跨域开销。
   - `npm run ink:check`：执行编译检查、多路径状态穷举测试、死节点（Dead Knots）检测、以及 [CLAUDE.md](../../CLAUDE.md) 语感红线扫描（严禁微信字样、严禁中文句内空格断句、校验 `#tag` 合法性）。
   - `npm run ink:mcp`（或 `.mcp.json` 中的 `river-lab-inkcheck`）：标准 JSON-RPC 2.0 stdio MCP 服务，向 Agent 暴露 `ink_compile_all` 与 `ink_check_qa` 工具。
3. **零依赖浏览器/Node 运行时与前端桥接**
   - `web/vendor/ink.mjs`：零外部依赖的纯 ESM `inkjs` 运行时。
   - [ink-runtime.mjs](../../web/core/story/ink-runtime.mjs)：解析角色声口、`#tag` 富属性实体，并将 `ink` 状态快照自动持久化至 `career.inkStates`。
   - [ink-screenlife-bridge.mjs](../../web/ui/ink-screenlife-bridge.mjs)：将结构化对话拍子直接喂给现有 iOS 18 手机渲染原语（`incoming`、`sendDraft`、`hesitateDraft`、`dropBanner`、`incomingCard`）。

---

## 2. 支持的行级 `#tag` 演出指令表

| 标签语法 | 作用（驱动自研 iOS 18 前端） |
| :--- | :--- |
| `# contact: 老陈头` | 绑定当前原生「信息」会话对象 |
| `# draft_erase: 你券商账上那四百六十万怎么没的` | 在输入框逐字敲出潜台词草稿、停顿后按退格键逐字删空（`Fi` 潜台词外化） |
| `# hesitate_ms: 1050` | 退格删除前的光标悬停毫秒数 |
| `# delay_ms: 1500` | 对方输入状态或短信送达延迟毫秒数 |
| `# time: 09:45` | 推进手机顶栏与消息时间戳 |
| `# slot: dad-swipe-c1-1` | 唯一槽位 ID，实时同步写入右侧实机手机 `career.chatLog` |
| `# banner: chase :: Chase · Zelle® :: ...` | 触发顶部原生通知横幅滑落（用 `::` 分隔以避开 `ink` 内联 `\|` 语法） |
| `# card: zelle_in_100` | 插入自研原生卡片组件（如 Zelle 转账单、银行回执） |
| `# tapback: 👍` / `# tapback_last: 👍` | 挂载 iOS 18 气泡表情回应角标 |
| `# effect: ego=2,dadPact=cold_ledger` | 触发四轴权重与离散状态落盘（`ui.onEffect`） |
