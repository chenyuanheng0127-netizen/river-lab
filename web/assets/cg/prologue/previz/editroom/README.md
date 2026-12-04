# Editroom — 序幕白模剪辑台

当前[七号位无声白模](./chip-oner/七号位_无声白模.mp4)以右手翻筹码起幅和收尾。00:14 起步，01:14 回应 Zoey，01:24–01:32 留给她回忆雨天的画外音，随后交手机。此版只含画面。

## 本机状态

- App: `/Applications/Editroom.app`（v1.2.6）
- MCP: `http://127.0.0.1:47920/mcp`（Streamable HTTP，仅本机）
- Cursor 全局配置: `~/.cursor/mcp.json` → `editroom`
- 备选 stdio: `"/Applications/Editroom.app/Contents/MacOS/Editroom" --mcp`
- AI Agents 默认开；若断连：Editroom 菜单 → Settings → Magic / AI Agents

## 白模职责边界（导演定稿）

白模只负责：

1. **镜头节奏**（起幅 / 停顿 / 穿幕 / 切断的秒数）
2. **运镜**（推、跟、横移、高低）
3. **人物大致动作**（走、停、交手、坐下——幅度不必细）
4. **叙事剪辑**（谁先出现、何时停、何时硬切）

细节（脸、材质、灯光冷暖渲染、动作集合）交给提示词 + Seedance / 引擎 C 侧。
人物用**不同颜色胶囊**区分即可。

## 素材

`../clips/` 下 `L1`–`L9` 单镜 + `_reel_prologue_whitebox.mp4` 全长拼接。

## 30 秒审片剪目标骨架

| 秒 | 内容 | 源 |
| -- | -- | -- |
| 0–3 | 纯黑 + 眼睛 | L1 |
| 3–8 | 走廊走 | L2/L3 压短 |
| 8–18 | 交手机（含停顿） | L4 + L4a/b |
| 18–23 | 穿幕冷→暖 | L5 |
| 23–28 | 扫桌 | L6/L7 |
| 28–30 | 发牌硬切 | L9 |

## Agent 操作顺序

1. 确认 Editroom 已打开且 `get_project` 通
2. `import_media` 导入 `clips/`
3. `set_sequence` 成 2560×1080 / 24fps（或 21:9）
4. 按上表 `add_clip` + `trim_clip` 搭叙事轨
5. `get_frame` 自检黑帧/缺口
6. `export` 到 `editroom/prologue_30s_cut.mp4`
