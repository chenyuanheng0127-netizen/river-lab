# 《River Lab · 查士丁尼大满贯》6.2 Astra 施工规范（卷二）：跨媒体解谜工具链、光学相机、方格本与 WebAudio 音效引擎
**文档编号**：`docs/asset_pipeline/02_ASTRA_SPEC_PUZZLE_CAMERA_AND_AUDIO.md`  
**对应施工单元**：**Astra Worker 2 (`astra-puzzle-mechanics`)**  
**主责设计师**：`@mystery-architect`  
**上游定盘基准**：`CLAUDE.md (v3)` · `docs/story_master_outline.md` · `docs/phone_universe/00_MASTER_INDEX_AND_AUDIT.md` · `01_timeline_and_multimedia_system.md` · `02_gta5_research_and_phone_mysteries.md`

---

## 零、最高前置门禁、美术基调与零重叠文件边界契约

### 0.0 【最高铁律：先联网搜真实原型再施工（Mandatory Web Reference Gate）】

> [!IMPORTANT]
> **严禁凭印象或刻板想象盲写任何一行 UI/CSS、取景器 HUD、区块链页面或笔记本材质！**  
> `gpt-6.2-astra`（Worker 2）在动手编写代码前，**必须先调用联网搜索（Web Search / Fetch）查阅并核实以下 7 组真实世界原型与官方界面参考**，并在提交记录中逐项确认已对齐真实字段与视觉结构：
> 1. **美术光影总母版**：必先拉取主创指定参考图 `https://www.animationmagazine.net/wordpress/wp-content/uploads/AxisStudios_TallGrass_002-1-1000x600.jpg`（Axis Studios《The Tall Grass》，艺术总监 Bram Sels），对齐美式厚涂油画硬朗块面与“暖琥珀切深普鲁士蓝”强明暗比；
> 2. **iOS 18 `Camera` 真实取景框**：必搜 iOS 18 原生相机弧形光学变焦拨盘（`0.5 / 1× / 2 / 3` 金色刻度扇区）、黄色 `AE/AF LOCK` 对焦方框与右侧小太阳曝光滑动标尺；
> 3. **iOS 18 `Photos` 上滑 EXIF 元数据抽屉**：必搜 iOS 18 相册上滑详情卡片真实排版（顶部拍摄日期时间、设备与镜头灰底标题栏如 `Sony ILCE-7RM5 · FE 70-200mm F2.8 GM OSS II`、中部 `ISO / 焦距mm / EV / 光圈f / 快门s` 五格参数条、底部地图定位框）；
> 4. **iOS 18 `Phone` 拨号键盘与 `Visual Voicemail`**：必搜 iOS 原生 12 键圆形磨砂拨号盘（数字字重与副标字母间距）、通话中切换小键盘及视觉语音信箱声波进度条 + 实时转写（Live Voicemail Transcript）真实布局；
> 5. **iOS 18 `Notes` 加密备忘录锁屏页**：必搜 iOS 原生“此备忘录已锁定（This note is locked）”挂锁图标、提示语与查看备忘录密码输入弹窗；
> 6. **`Tronscan` / `Etherscan` 真实链上交易详情页**：必搜真实区块浏览器 `Transaction Details` 字段结构（`Transaction Hash`、`Result/Status: Confirmed`、`Block`、`Timestamp (UTC / Local)`、`From / To` 地址标签胶囊、`TRC-20 / ERC-20 USDT Token Transfers` 高亮行）；
> 7. **`Leuchtturm1917` / `Moleskine` 黑色硬壳方格本 + 美式自助仓电话门禁 + 北美电信 `SIT` 空号音**：必搜真实 `5mm` 点阵/方格内页纸色、书脊折痕、页码角标，以及北美 Bellcore 标准三连空号音（`950Hz -> 1400Hz -> 1800Hz`）真实时序。

### 0.1 视觉与质感总纲（对标 Axis Studios《The Tall Grass / 高草丛》）
- **UI 与工具界面美学落地要求**：
  1. **美式黑色硬派工业与油画明暗比（Chiaroscuro Instrument UI）**：解谜工具一律采用深普鲁士蓝黑（`#0B0F17` / `#111722`）底色配暖琥珀/落日金红（`#E59A3C` / `#D96B27`）高光刻度与冷青色（`#5CC8D6`）光学基准线；具有真实的金属拉丝、亚麻硬壳纸张颗粒与微弱暗角，**严禁做成扁平卡通小游戏、二次元日漫风或廉价荧光赛博风**。
  2. **100% 原生 iOS 生态铁律**：所有通讯与通知挂钩均严格走 iOS 原生 `Messages（iMessage 蓝气泡 / SMS 绿气泡）`、`Phone（原生电话与语音信箱）`、`Chase Zelle® / Apple Cash / USDT 多签冷钱包`，**代码注释、UI 文案与图标中严禁出现任何非原生国内社交软件字样**。
  3. **显式切屏与 `125ms` 物理按压手感**：所有工具顶栏统一提供显式返回动作（`‹ 主屏幕` 或 `‹ 返回会话`），按钮按下触发 `transform: scale(0.95)` 持续 `125ms` 回弹及 `sound.play('ios_tap')`。

### 0.2 严格独占文件边界与既有资产只读保护锁（100% 零交集）

> [!CAUTION]
> **多路 `gpt-6.2-astra` 并行施工红线：Worker 2 仅允许新建/修改以下 4 个文件，严禁触碰任何其他代码或覆盖本地已有媒体资产！**

| 权限级别 | 精确文件路径 | 动作类型 | 职责与边界约束 |
| :---: | :--- | :---: | :--- |
| **独占可写** | `web/core/phone-puzzles-data.mjs` | **新建** | 全剧 4 条跨媒体悬疑线 + 主线取证单元的全部静态配置表、`T0` 限幅结算函数。 |
| **独占可写** | `web/ui/phone-puzzle-tools.mjs` | **新建** | 6 大可玩解谜与工具视图渲染及事件挂载器，导出标准工厂函数与无侵入桥接钩子。 |
| **独占可写** | `web/css/phone-puzzle-tools.css` | **新建** | 美式暗调《Tall Grass》光影样式表（命名空间统一使用 `.pz-*`，绝不污染 `.pa-*`）。 |
| **独占可写** | `web/ui/sound.mjs` | **无损增量扩展** | **严禁删除或改写既有 `createSound` 签名及原有 24 个音效键（`arm_deal` 至 `camera_shutter`）！** 仅在 `SOUNDS` 字典内增量追加 16 个新合成音效。 |
| **只读保护** | `web/assets/bgm/*.m4a`（已有 10 首）<br/>`web/assets/voice/**`（已有 1,139 文件）<br/>`web/assets/backdrops/*.jpg`（已有 22 张）<br/>`web/ui/screenlife-ch1*-views.mjs`<br/>`web/core/story/extra-puzzles.mjs` | **严禁覆盖/修改** | **本地既有成熟媒体与第 1 幕实机演出逻辑 100% 保留复用**，严禁删除、重编码或破坏任何已有索引！ |
| **严禁触碰** | `web/ui/phone.mjs`、`web/ui/phone-apps.mjs`、`web/ui/phone-social-apps.mjs`、`web/css/phone-apps*.css` | **只读禁改** | 归属 **Astra Worker 1 (`astra-phone-apps`)**。 |
| **严禁触碰** | `web/ui/cast.mjs`、`web/ui/art/**`、`web/css/table-themes.css` | **只读禁改** | 归属 **Astra Worker 3 (`astra-3d-cast-and-scenes`)**。 |
| **严禁触碰** | `tools/*photos*.mjs`、`web/assets/photos/**`（已有 81 文件 + 增量新图） | **只读禁改** | 归属 **Astra Worker 4 (`astra-tallgrass-illustrations`)**。已有照片直接按原路径读取；增量新图未落盘时由 `phone-puzzle-tools.mjs` 内置 Canvas 油画块面底图优雅兜底！ |

---

## 一、跨 Worker 模块桥接契约（Integration API Contract with Worker 1）

为确保 Worker 1（`phone.mjs` / `phone-apps.mjs`）与 Worker 2（`phone-puzzle-tools.mjs`）并行开发后零摩擦合龙，`web/ui/phone-puzzle-tools.mjs` 必须精确导出以下标准 API，并同时挂载 `globalThis.riverLabPuzzleTools` 供动态探测：

```js
// web/ui/phone-puzzle-tools.mjs 标准导出契约
export function ensurePhonePuzzleStyles(); // 动态幂等注入 ../css/phone-puzzle-tools.css (#iosPuzzleStyles)

export function createPhonePuzzleTools({
  getCareer,        // () => careerState
  getStage,         // (stageId) => stageObj
  getClock,         // () => { time: '17:42', date: '2026-03-28', tz: 'PDT' }
  sound,            // createSound() 实例
  save,             // () => void 持久化存档
  applyEffects,     // (effectsObj) => void (内部强制过 clampT0Effects 护栏！)
  unlockThread,     // (threadId, opts) => void 触发后续原生短信树
  navigateHome,     // () => void 显式退回 iOS 主屏幕 (125ms 反馈)
  openThread,       // (contactOrNumber) => void 显式跳转信息会话
} = {}) {
  return {
    // 1. 升级版光学相机 (替代或增强原 cameraView)
    renderCameraMarkup(state),
    mountCamera(root, state),

    // 2. 相册单图 EXIF 验尸与双指/滚轮热点放大器
    renderPhotoExifMarkup(photoId, state),
    mountPhotoExif(root, photoId, state),

    // 3. 原生电话拨号盘 (DTMF) + 隐藏号码路由 + 视觉语音信箱
    renderPhoneKeypadMarkup(tab /* 'keypad' | 'voicemail' | 'recents' */),
    mountPhoneKeypad(root),
    dialNumber(rawNumber),

    // 4. 加密备忘录密码盾 + 3-2 钟面死张交互画板 + 黑色硬壳方格本翻页器
    renderLockedNoteMarkup(noteId),
    mountLockedNote(root, noteId),
    renderClockTellBoardMarkup(),
    mountClockTellBoard(root),
    renderBlackNotebookMarkup(pageIndex),
    mountBlackNotebook(root),

    // 5. 链上区块浏览器 TxHash 时间戳与水房前缀比对器
    renderLedgerExplorerMarkup(txOrCaseId),
    mountLedgerExplorer(root, txOrCaseId),

    // 6. Wi-Fi 路由暗语与 X 藏头诗纯函数核验接口
    verifyWifiCipher(ssid, passwordInput),
    inspectAcrosticPost(postId),
  };
}
```

### `T0` 数值护栏硬编码约束（写入 `web/core/phone-puzzles-data.mjs`）
```js
// 严格执行 01 §3.2：任何非主线 C* 解谜奖励单次变动钳制在 [-3, +3]，且绝对禁止触碰 FAMILY！
export function sanitizePuzzleEffects(raw = {}, { isMainlineChoice = false } = {}) {
  const out = { ...raw };
  if (!isMainlineChoice) {
    delete out.FAMILY;
    delete out.family;
    for (const axis of ['EGO', 'ZOEY', 'DANNY', 'REP', 'ego', 'zoey', 'danny', 'rep']) {
      if (typeof out[axis] === 'number') {
        out[axis] = Math.max(-3, Math.min(3, Math.trunc(out[axis])));
      }
    }
  }
  return out;
}
```

---

## 二、六大实机跨媒体解谜与工具组件全量规格

### 组件 ①：光学侦探相机（`CAMERA_OPTICAL_SCAN`）

将 `phone-apps.mjs` 原本仅有 `0.5x / 1x / 2x` 静态缩放的简陋取景框，升级为致敬《GTA5》戈多山时间窗口显影的**实时光学破译相机**。

#### 1. 交互与视觉规格
- **取景器 HUD（`.pz-cam-finder`）**：
  - 顶部状态条：闪光灯状态、实时曝光补偿标尺（`-2 .. 0 .. +2 EV`）、当前物理时钟与光线仰角标签（如 `17:42 PDT · LOW SUN 12°`）。
  - 光学变焦弧形拨盘（`.pz-cam-zoom-arc`）：支持点击档位 **`0.5× (13mm)` / `1.0× (24mm)` / `2.0× (48mm)` / `3.0× (77mm Tele)`** 及横向拖拽平滑无级变焦（`0.5`–`3.5`），每次跨整档播放机械阻尼声 `sound.play('camera_zoom_detent')`。
  - **对焦显影机制**：当玩家处于目标场景（`stageId / sceneId`）、满足时间窗口（`timeWindow`）且变焦倍率 `zoom >= minZoom`，将准星拖拽/点击进入目标热点圆 `(hx, hy, hr)` 保持 **`1.2 秒`**：
    1. 金色取景方框（`#E59A3C`）收缩锁死，播放 `sound.play('camera_focus_pip')`；
    2. 叠加上层高反差斜阳阴影/微距清晰图层（Canvas 局部锐化与琥珀轮廓光渲染），浮现破译文本浮层 `[光学字迹已提取 → 存入相册与方格本]`；
    3. 按下快门播放 `sound.play('camera_shutter')`，自动写入对应解锁 Flag。
  - **非窗口期真实物理反馈（绝不生硬弹窗报错）**：若在 `1-2` 正午或深夜扫亚述城墙，Canvas 渲染刺眼顶光反白或钠灯暗影，底部浮现克制内心的独白小字：`光线角度不对，铁牌上的冲压浅痕全糊在反光里——得等傍晚太阳贴着山脊斜照过来再看。`

#### 2. 全剧 4 大光学扫描靶点配置表（`CAMERA_SCAN_TARGETS`）

| Target ID | 章节与锁步时间窗 | 场景与对应底图 (`web/assets/photos/`) | 最低变焦 | 归一化热点 `{x, y, r}` | 光学显影提取内容 | 写入状态 Flag 与连锁反应 |
| :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| **`SCAN_I5_WINGED_BULL`** | `1-2`<br/>`2026-03-28`<br/>**`17:15–18:15 PDT`** | `1.0×` 广角直接复用 `[本地已有]` `assets/backdrops/ch1_2_citadel_i5_drive.jpg`；<br/>`3.0×` 长焦切入增量特写 `assets/photos/pz_cam_i5_assyrian_wall.jpg` | **`3.0×`** | `{x: 0.31, y: 0.68, r: 0.14}` | 斜阳 12° 阴影切出钢钉凿痕：<br/>`760-555-0198`<br/>`* PIN = TALLEST °F + FROZEN NIGHT #` | `mys1_saw_dial_760 = true`<br/>自动在拨号盘备忘与方格本记录荒漠 760 座机号 |
| **`SCAN_BAKER_THERMOMETER`** | `1-3`<br/>`2026-04-28`<br/>`08:00–11:30 PDT` | `I-15` 贝克镇 134 英尺世界最高温度计底座<br/>`pz_cam_baker_thermometer.jpg` | **`2.0×`** | `{x: 0.50, y: 0.78, r: 0.15}` | 黄铜纪念铭牌微距：<br/>`HEIGHT: 134 FEET — 134°F RECORD (1913)` | `mys1_saw_134 = true`<br/>结合 `@barstow_scanner` 的 `088` 拼出完整 PIN `*134088#` |
| **`SCAN_ROOM204_BIBLE`** | `2-1`<br/>`2026-05-04`<br/>`00:30–04:30 PDT` | 维加斯 `$69` 老旅馆 204 房床头《基甸圣经》<br/>`pz_cam_room204_bible.jpg` | **`2.0×`** | `{x: 0.62, y: 0.24, r: 0.16}` | 《诗篇 37:21》天头针管笔字迹：<br/>`Pass = [Worst Hand] + [Year Binion's Lost WSOP]` | `mys3_saw_bible_cipher = true`<br/>指向 `Settings -> Wi-Fi` 输入 `Hammer2004` |
| **`SCAN_VEGAS_PAWN_WATCH`** | `2-1`<br/>`2026-05-07`<br/>`06:30–10:30 PDT` | 维加斯大道后街 `Silver Dollar` 典当行防弹橱窗<br/>`pz_cam_pawn_hamilton_0419.jpg` | **`2.5×`** | `{x: 0.22, y: 0.76, r: 0.13}` | 裂纹汉密尔顿铜怀表停在 `04:19`，底下红联当票：<br/>`TICKET #LV-0919 · SMS +1 (702) 555-0173` | `mys1_saw_pawn_0919 = true`<br/>解锁当铺掌柜 `Sal` 4 层对暗语短信树 |

---

### 组件 ②：相册 `EXIF` 元数据验尸与局部放大器（`PHOTO_EXIF_INSPECT`）

服务于主角前大厂风控工程师的“数字验尸”直觉，支持对相册原图、短信收到图片及社媒保存图进行**双指/滚轮 `1.0×–4.0×` 局部平移放大**与**上滑 `EXIF` 元数据破绽高亮**。

#### 全剧 6 张核心取证原图元数据与热点表（`FORENSIC_PHOTOS`）

| Photo ID & 资产路径 | 章节与时间戳 | 上滑 `EXIF` 抽屉精确字段（含异常标红 `anomalyFields`） | 局部放大热点 `{x, y, r}` (`zoom >= 2.2x`) | 破译产出与状态写入 |
| :--- | :--- | :--- | :--- | :--- |
| **`PHOTO_IG_MOJAVE_EXIT130`**<br/>`assets/photos/ig_mojave_exit130_rain.jpg` | `1-1 / 1-2`<br/>原摄于 `2025-09-14 21:18 PDT` | `Camera: Leica M6 (35mm Scan · Cinestill 800T)`<br/>`Location: 34.0059° N, 118.1518° W (Citadel / I-5 S)` | `{x: 0.18, y: 0.74, r: 0.12}` 路面积水倒影与护栏检修桩 | 识别 `EXIT 130 · LA-130-19` 与马克笔字 `WING-L4 // 17:45 SUNSET SHADOW` → `mys1_saw_exit130_shadow = true` |
| **`PHOTO_WU_STOVE_DISPUTE`**<br/>`assets/photos/str_wu_stove_macro.jpg` | `1-1`<br/>`2026-03-02`（房东吴太扣押金照） | `Device: iPhone 13` · **`Date: 2024-08-19 14:03 PDT` [⚠️ 异常：拍摄于你入住前一年半！]** | `{x: 0.50, y: 0.50, r: 0.20}` 炉头旧油渍 | 铁证戳穿吴太拿前任租客旧照讹 `$1,580` 押金 → `wuExifCaught = true`（联动 `05` `SOC_STR_WU_DEPOSIT`） |
| **`PHOTO_RISK8841_BOARD`**<br/>`assets/photos/x_null_bldg4_whiteboard.jpg` | `1-2`<br/>`2026-03-26 23:48 PDT` | `Device: Strip-EXIF Anonymous Upload`<br/>`Resolution: 2048 × 1152` | `{x: 0.81, y: 0.79, r: 0.13}` 茶水间白板右下角残影 | 识别未擦净工单 `JIRA-RISK-8841 // BOT_TRAFFIC_31%_UNBILLED` → `mys4_saw_risk8841 = true` |
| **`PHOTO_ZOEY_WYNN_VALET`**<br/>`assets/photos/zoey_wynn_bentley_200mm.jpg` | **`2-2`**<br/>**`2026-06-13 01:11:18 PDT`** | `Device: Sony ILCE-7RM5`<br/>`Lens: FE 70-200mm F2.8 GM OSS II (200mm, f/2.8, 1/320s, ISO 6400)`<br/>`GPS: 36.1265° N, 115.1657° W (Wynn North Valet · Dist ~68m)` | ① `{x: 0.72, y: 0.66, r: 0.11}` 宾利车尾：`CA TEMP · BD94K21` + `VESPERA FLEET LLC // COLDWATER CYN`<br/>② `{x: 0.54, y: 0.41, r: 0.09}` 前窗：`KVNY - HANGAR 7`<br/>③ `{x: 0.33, y: 0.58, r: 0.09}` 男主左手背 `$1,200 NAD+` 止血贴 | 写入 **`FORENSIC_2A_TEMP_PLATE = true`**（严守 `2-2` 边界：仅现冷水峡谷空壳车队，零开曼母基金与四十万旧债剧透！） |
| **`PHOTO_DANNY_FAKE_TIRE`**<br/>`assets/photos/danny_fake_blowout_tire.jpg` | **`3-1`**<br/>`2026-07-19 15:35 PDT` 接收 | **`Device: Samsung Galaxy S23 Ultra` [⚠️ 异常：Danny 自用机为 iPhone 15 Pro]**<br/>**`Original Date: 2025-11-08 19:22:04 EST` [⚠️ 异常：去年美东网图]**<br/>**`Source: i.redd.it/tire_blowout_mechanic_99.jpg`** | `{x: 0.65, y: 0.72, r: 0.15}` 背景修理厂墙面印着俄亥俄州车牌与干燥枫叶 | 写入 **`FORENSIC_2B_EXIF_CAUGHT = true`**（配合链上哈希双重钉死 `[C7.1]` Danny 偷截 `$800`） |
| **`PHOTO_DAD_DICT_1985`**<br/>优先读增量特写 `assets/photos/dad_1985_dict_checkraise.jpg`，若未生成则直接复用 `[本地已有]` `assets/photos/dad_oxford_notes.jpg` | **`5-3`**<br/>`2027-07-16 23:48 PDT` 开机接收 | `Device: HUAWEI Mate 60 (SMS MMS Compressed)`<br/>`Timestamp: 2027-07-17 03:38:12 CST (Beijing UTC+8)` | `{x: 0.48, y: 0.52, r: 0.18}` 手电筒光斑下泛黄纸页铅笔横线 | 看清老陈头用木头铅笔分别在 `check (检查)` 与 `raise (举起)` 旁画的歪扭星号 → `sawDadDictZoom = true` |

---

### 组件 ③：原生电话拨号盘（DTMF）与视觉语音信箱（`KEYPAD_BLIND_DIAL`）

补齐 iOS 原生 **「电话」（`Phone`）** 完整体验：底部切换 `最近通话` / `拨号键盘` / `语音信箱`。

#### 1. 拨号盘与双音多频交互
- 12 枚圆形暗灰磨砂按键（`1–9, *, 0, #`，含美式字母副标 `2:ABC .. 9:WXYZ`），每按一键实时合成标准 ITU-T 双频正弦音 `sound.play('dtmf', { key })`。
- 通话接通后支持展开 **通话内小键盘（In-Call DTMF Pad）**：当拨通 `+1 (760) 555-0198` 播放自助仓前台语音时，玩家在滴声结束前依次键入 **`* 1 3 4 0 8 8 #`**，立即触发继电器吸合声 `sound.play('relay_latch')`，切入 Artie Vance 48 秒荒漠绝笔留言并同步存入「语音信箱」列表。

#### 2. 全剧隐藏与剧情号码路由全表（`PHONE_DIAL_ROUTES`）

| 拨打号码（自动忽略 `+1` 与连字符） | 对应身份与章节 | 接通反馈与声学表现 | 状态解锁与分支联动 |
| :--- | :--- | :--- | :--- |
| **`7605550198`** | 巴斯托 66 号公路自助仓储 19 号柜语音台（`1-2` 扫出，`1-3` 破译） | 播放英文 IVR 提示音；通话中输入 **`*134088#`** 触发继电器吸合 + 荒漠风声窄带滤波 + Artie 48 秒遗言字幕与波形。 | `mys1_heard_artie_voicemail = true`<br/>解锁当铺 `04:19` 怀表与 `AA8819` 备忘录线索 |
| **`7025550149`** | Artie 死人开关中继端（`1-1` 末） | 2 秒老式调制解调器载波忙音后自动挂断，弹出提示 `该中继号仅接收 SMS 短信指令`。 | 引导回原生 `Messages` 与 Clara 对话 |
| **`7025550173`** | 维加斯后街 `Silver Dollar` 当铺夜班台（`2-1`） | 背景老式挂钟滴答声 + 沙哑男声录音：`"Silver Dollar Pawn. Window inquiries by text only. Don't waste my breath."` | 引导发 `SMS` 对暗语 `慢了四分钟的表` |
| **`7025550112`** | 206 房博弈论老怪才 `Prof. Hal`（`2-1`） | 一声响铃后切入留言：`"I don't pick up voice calls after midnight, 204. Text me—or knock on the steam pipe."` | 贴合 C 线冷战刺猬人设 |
| **`8005550199`** | `1-1` S2 白发保安递来的 800 离职热线 | 冰冷企业女声 IVR：`"Thank you for calling People Ops Separation Support. Your corporate SSO and RSU vestings have been terminated..."` | 沉浸式冷雨细节（`EGO` 无改动，写 `dialedHr800 = true`） |
| **`3105550350`** *(Sora 旧号)* | 第 2 幕可通语音箱；**`3-2`（`hasSoraVanished(c)` 为真）后** | 严格播放北美标准 **三连空号音 `sound.play('sit_disconnected')` (`950->1400->1800Hz`)** + 运营商机械女声 `"We're sorry; you have reached a number that has been disconnected or is no longer in service."` | 与 IG `User not found` 形成视听双重断崖冲击！ |
| **`639175550184`** | 马尼拉帕赛市 `Archipelago VIP Clearing` 水房（`5-1`） | 东南亚国际长途回铃音 + 赌场筹码背景嘈杂声 + 英文合规自动语音台：`"Archipelago Clearing Cage Desk. All lien settlements require multi-sig wire reference."` | 强化 `5-1` 跨洋黑金压迫感 |

---

### 组件 ④：加密备忘录、钟面死张推演板与黑色硬壳方格本

#### 4A. iOS 加密备忘录密码盾（`LOCKED_NOTE_CIPHER`）
- 渲染暗金色挂锁图标、笔记标题、密码提示（Hint）与 6 格等宽密码输入框。
- 核心实例 **`NOTE_BARSTOW_19`**：
  - 标题：`🔒 [Shared] BARSTOW_UNIT_19_INVENTORY`
  - 提示：`Wild Bill's Black Pair ×2 + Unit # (6 chars)`
  - 正确密码：**`AA8819`**（大小写不敏感）→ 播放 `sound.play('lock_click_open')`，展开上层 Clara `$18,400` 完税国债清单与下层《西海岸地下私局做局实录》休斯顿钟面护牌古法摘要，写入 `mys1_unlocked_note = true`。输错播放 `sound.play('ios_error_buzz')` 并触发左右抖动动画。

#### 4B. `3-2` 暴雨夜汽车旅馆「钟面护牌死张推演画板」（`CLOCK_TELL_BOARD`）
- **触发节点**：`3-2` `2026-07-26 02:55 PDT` 山谷大道 `$85` 旅馆（当玩家通过检定门 **`G1`：`ZOEY >= 35 || EGO <= 45`** 时进入可玩推演；未过门则展示被暴怒划烂的残页）。
- **三步硬核德扑数学交互**：
  1. **桌面还原区**：Canvas 绘制深绿混合油渍纸张肌理的九人桌草图，公共牌 `T♠ 7♠ 3♣ 2♠ 5♦`，8 号位 Hero `Q♠ 9♠` vs 6 号位 Marcus `K♠ 8♠`（`2x Pot` 极化全下）。
  2. **第一步（点选缺失的坚果阻断牌）**：从黑桃牌列 `A♠ K♠ Q♠ J♠ T♠ 9♠ 8♠ 7♠` 中选出比 `K♠` 更大、以及夹在 `K♠` 与 `Q♠` 之间的两张关键死张 → 锁定 **`A♠`** 与 **`J♠`**。
  3. **第二步（拨动钟面护牌筹码环）**：4 号位（Sora）与 2 号位（Victor）牌背浮现 12 刻度表盘虚线（若持有 `mys1_unlocked_note` 或 `rayMentorBond`，右上角自动贴出泛黄便签提示：`12点=Ace, 3点=Jack, 6点=Ten`）。玩家将 4 号位护牌码拨至 **`12 点`**、2 号位护牌码拨至 **`3 点`**！
  4. **锁死真相**：画板红笔连线穿透三张座位，弹出结论印章 **`[数学死刑闭环：A♠ / J♠ 已确认弃死 → Marcus K♠8♠ 胜率 100%]`**，播放低沉震撼弦音，正式写入核心硬证物 **`CLUE_CLOCK_TELL = true`**，并无缝唤起 `02` 单元 2C 的三向四层分叉短信树！

#### 4C. 贯穿全五幕的「黑色硬壳方格本」翻页器（`BLACK_GRID_NOTEBOOK`）
- 区别于普通电子备忘录，主屏或备忘录顶栏提供独立入口 **「📓 黑色硬壳方格本」**（自 `1-2` `2026-03-21 19:40` 花 `$3.50` 买下后解锁）。
- 采用《Tall Grass》明暗油画桌面切光 + `5mm` 灰点方格纸 + 钢笔/红蓝圆珠笔手绘 SVG 图层，每次翻页播放纸张摩擦声 `sound.play('notebook_page_turn')`，随章节推进自动生长出 **8 页动态演进手稿**：
  1. **P1 · 一楼卷帘门（`1-2`）**：8 人折叠桌草图，3 号位陈叔旁重重划掉 `诈唬`，红笔写 `门牌 688 · 见 6/8 跟死三条街`。
  2. **P2 · 四点八秒律令（`1-3`）**：Python `4.80s` 蜂鸣节拍图、凯利破产阈值表、*(若完成奇案四)* 批注 `绝不打抽水 80% 的期权外行桌`。
  3. **P3 · 赌城老江湖（`2-1`）**：老 Ray 批注“戒掉抓诈捏顶码”；*(若完成 204 房奇案三)* 贴入 `Prof. Hal` 的蠢货/强盗二分法或鱼群时刻表。
  4. **P4 · 比佛利断头台（`3-2`）**：边缘染着 `$4.99` 烤鸡浅黄油印渍的 `12点 A♠ / 3点 J♠` 死张解剖图（或 `G1-1B` 线的钢笔划痕）。
  5. **P5 · 裂屏十四万手（`4-1`）**：14.28 万手垂直红线关键节点与 Linus / Galfond / Jungleman 三大天王极化频率笔记。
  6. **P6 · 君子拆股与防线（`4-2 ~ 4-4`）**：台北老臧 `15%`、澳门八号风球 `25%` 口头拆股记录，以及按 `C9_2_AUTH` 标注的财务防火墙。
  7. **P7 · 西归浦八路镜头（`5-1`）**：济州岛 RFID 直播台座位图，圈出失去暗号喂牌后 Marcus 在转牌圈的频率坍塌点。
  8. **P8 · 母舰舞台终章（`5-4`）**：马蹄铁 WSOP 主赛九人决赛桌手写座位表；若持有 **`ITEM_MOJAVE_GHOST_CHIP`**，书页右下角渲染那枚 **1998 旧沙丘银芯泥码（`NEVER FOLD TO THIEVES`）** 压住纸角的立体投影（点击泥码播放清越银芯碰撞声 `sound.play('ghost_chip_clink')`）！

---

### 组件 ⑤：链上区块浏览器与跨境水房比对器（`LEDGER_HASH_DIFF`）

从加密钱包或短信里的蓝色哈希胶囊（如 `TxHash: 0x94a1...c802`）一键呼出的深色专业链上审计面板：
1. **`CASE_3_1_DANNY_800U`（`3-1` `2026-07-19 15:40 PDT`）**：
   - 渲染三条带精确秒级时间戳的链上流转卡片：
     - `02:14:09 PDT`：`0xVictor_Cage_HotWallet` → `0xDanny_Relay_88` (**`+34,000.00 USDT`**)
     - `02:19:44 PDT`：`0xDanny_Relay_88` → `0x77dE...991A` (**`-800.00 USDT`** · 红色风险标签 `[SoCal_SportsBook_LiveRoll 地下滚球盘充值热地址]`)
     - `15:32:51 PDT`：`0xDanny_Relay_88` → `0xJustin_Main_Vault` (**`+33,200.00 USDT`**)
   - 玩家点击高亮第二笔 `Δt = 5m 35s` 异常分流条目，生成可一键转发进 `Danny` 会话的取证截屏卡，写入 **`FORENSIC_2B_HASH_CAUGHT = true`**。
2. **`CASE_4_1_1M_ESCROW`（`4-1` `2026-10-18`）**：展示查士丁尼百万单挑赛 `2-of-3 Multi-Sig Escrow` 锁仓 `$300,000.00 USDT` 验证绿标。
3. **`CASE_5_1_ARCHIPELAGO_LINK`（`5-1` `2027-06-05 23:18 KST`）**：支持将马尼拉发信方 `+63 917-555-0184` 与 `4-1` 备忘录存档的 `Vespera Ridge LP -> Archipelago VIP Clearing` 结算拓扑图同屏连线比对，并严格按 **`C9_2_AUTH`（`full_power / limited_audit / salary_only`）** 渲染对应的留置通知、私押催收或**无权骗贷被拒之风控异常询证函**！

### 组件 ⑥：Wi-Fi 暗语与藏头诗纯逻辑核验器（供 `Settings` 与 `X` 直接调用）
- `verifyWifiCipher('Psalms_37_21_NoRake', input)`：校验 `input.trim() === 'Hammer2004'` → 写入 `BUFF_204_FIBER = true` 并解锁 `+1 (702) 555-0112`（`Prof. Hal`）首条网关欢迎短信。
- `inspectAcrosticPost('SOC_X_RISK8841')`：返回 6 条推文分钟数 `[04, 08, 15, 16, 23, 42]` 与句首字母高亮序列 `S-E-C-F-O-I-A`，写入 `mys4_decoded_sec_foia = true`。

---

## 三、全剧程序化音效扩展规范（`web/ui/sound.mjs` 增量清单）与语音台账

### 3.1 `web/ui/sound.mjs` 新增 16 项纯 WebAudio 合成音效表（零外部音频文件依赖）

在保留现有 24 个键名原封不动的基础上，于 `SOUNDS` 对象内增量添加以下精确合成配方：

| 新增 Sound Key | 触发场景与物理听感设计 | 精确 WebAudio 合成参数规范（基于内置 `tone / burst / clack`） |
| :--- | :--- | :--- |
| **`dtmf`** | 电话拨号盘 12 键实时按键音（`opts.key`） | 标准 ITU-T 双正弦叠加（`dur: 0.11, gain: 0.065`）：行频 `{1..3:697, 4..6:770, 7..9:852, '*':941, 0:941, '#':941}` + 列频 `{'147*':1209, '2580':1336, '369#':1477}` |
| **`sit_disconnected`** | `3-2` 起拨打已销号 `Sora` 或空号 | 北美电信标准三连音（Special Information Tone）：`t+0: 950Hz (0.32s)` → `t+0.33: 1400Hz (0.32s)` → `t+0.66: 1800Hz (0.36s)`，接窄带底噪切止 |
| **`timer_48s_pip`** | `1-3` 双屏与 `2-3` 焦点桌 `4.80 秒` 蜂鸣器 | 极克制的石英压电双脉冲：`t+0: 2048Hz sine (0.018s, gain 0.04)` + `t+0.20: 2730Hz sine (0.028s, gain 0.065)` |
| **`faraday_seal`** | `3-1 / 3-2 / 5-1` 手机锁入磁吸氯丁橡胶屏蔽袋 | 磁铁厚闷吸合 `tone(110->38Hz, 0.14s)` + 高频射频底噪 `burst(bandpass 3800->220Hz, 0.18s)` 骤然归零 |
| **`faraday_unseal_avalanche`** | `3-2` 路肩拆袋 / `5-3` 决赛前夜 34 通爆雷开机 | 尼龙撕拉 `burst(highpass 2600Hz, 0.09s)` + 连续 5 记错落加速的 `ios_notif / ios_recv`（间隔 `140ms, 110ms, 85ms, 70ms`）制造信息雪崩压迫感 |
| **`ios_send_fail`** | **`5-4` `05:12 PDT` Danny 红色感叹号 `[!] 未送达`** | 令人心口发闷的下行小三度钝响：`tone(312Hz, triangle, 0.11s)` → `tone(248->185Hz, triangle, 0.24s, gain 0.11)` + 极短干涩震动低频 `68Hz` |
| **`ios_backspace_tick`** | `hesitate_type` 逐字退格删空真心话 | 比 `ios_type` 更轻闷的橡胶退格声：`burst(bandpass 2100Hz, q:3.2, dur:0.009, gain:0.022)` + `tone(260->150Hz, dur:0.016)` |
| **`camera_focus_pip`** | 光学相机 `1.2s` 锁定亚述翼牛/临牌/怀表 | 单反/微单合焦清脆双短音：`1760Hz (0.025s)` + `t+0.045: 2349.3Hz (0.035s, gain 0.045)` |
| **`camera_zoom_detent`** | 拨动 `0.5x ~ 3.0x` 变焦环刻度 | 精密机械拨轮微咔哒：`burst(highpass 4800Hz, dur:0.006, gain:0.05)` + `tone(1400->600Hz, dur:0.01)` |
| **`relay_latch`** | 巴斯托 19 号仓输入 `*134088#` 继电器吸合 | 老式电话交换机电磁铁咔哒两声：`clack(t, 0.7)` + `tone(180->92Hz, 0.06s)` + 磁带底噪切入 |
| **`desert_voicemail_bed`** | Artie 48 秒荒漠留言窄带电话风声纹 | 模拟 `300–3200Hz` PSTN 电话线带通滤波风噪 `burst(bandpass 950->620Hz, q:1.4, dur:1.1s, attack:0.25)` + 哮喘喷雾短促白噪两下 |
| **`radiator_tap`** | `2-1` 204 房与 206 房硬币敲铸铁暖气管（`opts.taps`） | 按 `opts.taps (1|2|3)` 循环（间隔 `0.19s`）：25 美分硬币撞击空心铸铁管非谐泛音 `1840Hz + 2715Hz + 3980Hz` 叠加 `0.38s` 走廊混响衰减 |
| **`lock_click_open`** | 解开 `AA8819` 加密备忘录挂锁 | 黄铜锁梁弹开：`clack(t, 0.65)` + 上扬泛音 `glassChime(1174.66Hz, dur:0.18, gain:0.06)` |
| **`ios_error_buzz`** | 密码锁或 Wi-Fi 密码输错三次震动 | iOS 触感引擎三连低频震动模拟：`[0, 0.075, 0.15]` 处三次 `tone(82Hz, sine, dur:0.05, gain:0.14)` |
| **`notebook_page_turn`** | 翻动黑色硬壳方格本重磅纸页 | 双层滤波噪声扫频模拟厚道林纸翻页：`burst(bandpass 1600->2900Hz, dur:0.14, attack:0.04, gain:0.09)` |
| **`ghost_chip_clink`** | 点击/放置 1998 旧沙丘银芯幽灵泥码护牌器 | 比普通塑料码更沉甸温润的银芯泥码声：`clack(t, 0.85)` + 银质内圈长余韵 `glassChime(2180Hz, dur:0.52, gain:0.055, shimmer:0.2)` |

---

### 3.2 电话语音信箱与 IVR 预录/TTS 台词清单（对接 `voiceover.mjs` 窄带滤波通道）

若主工程启用英文/双语语音包（`web/assets/voice/`），本模块涉及以下 5 段电话线窄带（`300Hz–3400Hz` Bandpass + 轻微压缩失真）语音条目；当音频文件缺省时，自动降级为 `desert_voicemail_bed` 声学底床 + 实时逐句滚动转写字幕（100% 不阻塞流程）：

| Voice ID | 角色与归属节点 | 时长估算 | 英文原声台词（美式黑色公路母语质感） | 屏幕同步中文转写字幕 |
| :--- | :--- | :---: | :--- | :--- |
| `vo_ivr_hr800` | `1-1` S2 离职热线自动女声 | `7s` | *"People Operations Separation Line. Corporate SSO and unvested equity grants were terminated at 3:00 AM Pacific. Return hardware via FedEx within five business days."* | `[自动语音] 人事离职专线：您的企业单点登录与待归属股权已于太平洋时间凌晨三点终止……` |
| `vo_ivr_barstow19` | `1-3` 巴斯托 19 号仓前台提示 | `5s` | *"You have reached Barstow Route 66 Self-Storage, Unit Line 19. Leave a message after the tone."* | `[自动语音] 这里是巴斯托 66 号公路自助仓储 19 号柜专线，请在滴声后留言。` *(此时可按 `*134088#`)* |
| `vo_vm_artie_last` | `1-3` **Artie Vance 荒漠绝笔留言** | `46s` | *"(Two inhaler clicks, distant train horn) Clara—or whoever cracked these six digits... Chest feels like a hot lead plate tonight, probably won't clear I-15. Listen close: Barstow Route 66 Storage, Unit 19, paid in cash through twenty-seven. The brass key's tucked inside that cracked Hamilton pocket watch stopped at 4:19 in the window of Silver Dollar Pawn behind the Strip. Text one-eyed Sal: 'Redeeming the watch that runs four minutes slow.' Top tin's EE bonds for my girl's tuition. Bottom leather book's every dirty tell those vest-wearing sharks run. Never trade it to a Strip broker. Cloud note's locked—Dead Man's Hand plus the locker. Playing my last street."* | 完整同步 `02` 阶段二 48 秒逐句转写文本（含 `[识别不清的风声]` 真实转写毛边感） |
| `vo_sit_sora_dead` | `3-2` 起拨打已销号 `Sora` | `6s` | *"(3-tone SIT) We're sorry; you have reached a number that has been disconnected or is no longer in service."* | `[运营商提示] 您拨打的号码已注销或暂停服务。` |
| `vo_vm_ray_3_1` | `3-2` 拆开屏蔽袋收到的老 Ray 漏接留言 | `14s` | *"Kid, it's Ray. You didn't text back, which means your phone's already in a rubber bag up Mulholland. If two seats fold early and park their chips on the rim of their cards like a watch face—get the hell up and walk."* | `[未接语音转文字 · 老 Ray 21:40]` 小子，没回信说明手机已经进半山橡胶袋了。要是桌上有人提前弃牌把护牌码摆成表盘刻度——立刻起身走人。 |

---

## 四、全量本地既有资产去重盘点表（`[本地已有·严禁覆盖]` vs `[本地缺失·增量新建]`）

已对本地仓库 `web/assets/photos/`（81 文件）、`web/assets/backdrops/`（22 文件）、`web/assets/bgm/`（10 文件）、`web/assets/voice/`（1,139 文件）及 `web/ui/`、`web/core/` 执行 100% 物理扫描去重：

### 4.1 `[本地已有 · 直接复用 · 严禁覆盖或重生成]` 资产清单

| 资产类别 | 本地已存在精确路径 | 在本解谜/音频规范中的复用方式 |
| :--- | :--- | :--- |
| **既有合成音效 (24 项)** | `web/ui/sound.mjs`（`arm_deal`、`wire_thud`、`ios_tap`、`deal`、`flip`、`chip`、`collect`、`check`、`fold`、`allin`、`win`、`turn`、`tick`、`shuffle`、`button`、`squid`、`notify`、`ios_notif`、`ios_send`、`ios_recv`、`ios_type`、`ios_key`、`ios_pay`、`chip_stack`、`ios_lock`、`camera_shutter`） | **原样保留全部键名与合成参数**；相机快门直接调 `camera_shutter`，按钮回弹直接调 `ios_tap`，Zelle 到账直接调 `ios_pay`。 |
| **既有配乐与语音库** | `web/assets/bgm/*.m4a`（全部 10 首）<br/>`web/assets/voice/manifest.json` 及全部 1,138 条配音音频 | **100% 只读保护**；`voiceover.mjs` 既有调度与闪避（Ducking）机制零改动。 |
| **既有公路与解谜关联图** | • `web/assets/backdrops/ch1_2_citadel_i5_drive.jpg`（五号公路亚述城墙 `1.0×` 广角底图）<br/>• `web/assets/photos/motel_204_neon.jpg`（204 房门外粉蓝霓虹底图）<br/>• `web/assets/photos/justinian_escrow_receipt.jpg`（`4-1` `$300K` 多签锁仓回执，供 `CASE_4_1_1M_ESCROW` 复用）<br/>• `web/assets/photos/twoplustwo_redline_graph.jpg`（`4-1` 14.28 万手垂直红线图，供方格本 P5 复用）<br/>• `web/assets/photos/beverly_arm_patent.jpg` & `north_collusion_chart.jpg`（半山/复盘参考图）<br/>• `web/assets/photos/dad_oxford_notes.jpg`（老陈头词典笔记照，作为 `PHOTO_DAD_DICT_1985` 本地现成兜底）<br/>• `web/assets/photos/wsop_seat_card_table42.jpg` & `wsop_bracelet_dawn.jpg`（`2-3 / 5-4` 座位卡与金手链） | **直接按原路径读取展示，严禁任何脚本覆盖！** |
| **既有牌桌残局与第 1 幕视图** | `web/core/story/extra-puzzles.mjs`（12 道职业牌桌残局）<br/>`web/ui/screenlife-ch1-views.mjs` & `screenlife-ch1-2-views.mjs` | 与新增手机跨媒体解谜 `phone-puzzles-data.mjs` 命名彻底隔离，**零覆盖、零冲突**。 |

### 4.2 `[本地缺失 · 交由 Worker 4 增量绘制（带 fs.existsSync 防覆盖锁）]` 解谜特写图 UV 对齐表

以下 **9 张** 高精度局部线索特写图经扫描确认当前不在 `web/assets/photos/` 81 个文件内，统一由 **Worker 4 (`astra-tallgrass-illustrations`)** 按《The Tall Grass》油画强光比风格增量生成落盘（Worker 2 在代码里对同一归一化 UV `{x, y, r}` 做热点监听，并内置 Canvas 油画块面矢量回退层，确保未落盘前亦 100% 可交互）：

1. `web/assets/photos/ig_mojave_exit130_rain.jpg` `[本地缺失·增量新建]`（`4:5` 竖图）：左下角 `{x:0.18, y:0.74, r:0.12}` 积水倒影与检修桩含 `EXIT 130` 与 `17:45 SUNSET`。
2. `web/assets/photos/pz_cam_i5_assyrian_wall.jpg` `[本地缺失·增量新建]`（`16:9` `3.0×` 长焦特写）：`{x:0.31, y:0.68, r:0.14}` 翼牛石柱下方锈铁牌斜阳阴影刻字 `760-555-0198`。
3. `web/assets/photos/pz_cam_baker_thermometer.jpg` `[本地缺失·增量新建]`（`9:16` 仰拍）：底部中央 `{x:0.50, y:0.78, r:0.15}` 黄铜铭牌 `134 FEET · 1913`。
4. `web/assets/photos/pz_cam_room204_bible.jpg` `[本地缺失·增量新建]`（`4:3` 俯拍）：右上页眉 `{x:0.62, y:0.24, r:0.16}` 针管笔密码公式，`Psalms 37:21` 高亮。
5. `web/assets/photos/pz_cam_pawn_hamilton_0419.jpg` `[本地缺失·增量新建]`（`4:3` 橱窗微距）：左下角 `{x:0.22, y:0.76, r:0.13}` 裂纹汉密尔顿铜怀表停在 `04:19` + 红当票 `#LV-0919`。
6. `web/assets/photos/str_wu_stove_macro.jpg` `[本地缺失·增量新建]`（`4:3` 炉头旧油点照）：供 `1-1` 吴太押金 EXIF `2024-08-19` 异常抓包。
7. `web/assets/photos/x_null_bldg4_whiteboard.jpg` `[本地缺失·增量新建]`（`16:9` 横图）：右下角 `{x:0.81, y:0.79, r:0.13}` 半擦除马克笔字 `JIRA-RISK-8841`。
8. `web/assets/photos/zoey_wynn_bentley_200mm.jpg` `[本地缺失·增量新建]`（`3:2` 200mm 长焦夜拍）：`{x:0.72, y:0.66}` 黑色宾利车尾加州纸临牌 `BD94K21 / VESPERA FLEET LLC`；`{x:0.54, y:0.41}` 挡风玻璃 `KVNY - HANGAR 7`；`{x:0.33, y:0.58}` 男主左手背 `$1,200 NAD+` 止血贴。
9. `web/assets/photos/danny_fake_blowout_tire.jpg` `[本地缺失·增量新建]`（`4:3` 盗图网图）：`{x:0.65, y:0.72, r:0.15}` 干燥枫叶与外州修理厂背景。

---

## 五、Astra Worker 2 自动化验收测试指令（Verification Commands）

`gpt-6.2-astra` 完成本模块施工后，必须依序通过以下三道验收门禁（**含原型查证核验、模块功能单测、既有资产零污染与 v3 零违禁词校验**）：

```bash
# 0. 施工前已执行联网搜真实原型确认 (iOS 18 Camera/Photos EXIF/Phone/Locked Notes, Etherscan/Tronscan, Leuchtturm1917, Axis Studios Tall Grass)

# 1. 语法、ES Module 导出、T0 护栏与新旧 WebAudio 音效全键名校验
node --input-type=module -e "
  import * as data from './web/core/phone-puzzles-data.mjs';
  import * as tools from './web/ui/phone-puzzle-tools.mjs';
  import { createSound } from './web/ui/sound.mjs';
  if (typeof tools.createPhonePuzzleTools !== 'function') throw new Error('Missing createPhonePuzzleTools');
  if (typeof data.sanitizePuzzleEffects !== 'function') throw new Error('Missing T0 guardrail');
  const safe = data.sanitizePuzzleEffects({ REP: 9, EGO: -8, FAMILY: 2 });
  if (safe.FAMILY !== undefined || safe.REP !== 3 || safe.EGO !== -3) throw new Error('T0 guardrail failed');
  const snd = createSound({ muted: false });
  for (const k of ['arm_deal','ios_tap','camera_shutter','dtmf','sit_disconnected','timer_48s_pip','faraday_seal','ios_send_fail','radiator_tap','ghost_chip_clink']) {
    if (!snd.names.includes(k)) throw new Error('Missing sound key: ' + k);
  }
  console.log('ASTRA_WORKER_2_OK', snd.names.length);
"

# 2. v3 铁律违禁词零残留 & 独占文件边界零越界校验
node -e "
  const fs = require('fs');
  const re = new RegExp(['\\u5fae\\u4fe1','We'+'Chat','\\u9648\\u9ed8','\\u963f\\u54f2','Ele'+'na'].join('|'), 'i');
  for (const f of ['web/core/phone-puzzles-data.mjs','web/ui/phone-puzzle-tools.mjs','web/css/phone-puzzle-tools.css','web/ui/sound.mjs']) {
    if (re.test(fs.readFileSync(f, 'utf8'))) throw new Error('Banned token in ' + f);
  }
  console.log('V3_COMPLIANCE_AND_BOUNDARY_CLEAN');
"
```
