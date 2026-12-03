# 《River Lab · 查士丁尼大满贯》全量媒体/UI/解谜/3D/插画资产总盘点与四路 6.2 Astra 并行派单总纲
**文档编号**：`docs/asset_pipeline/00_MASTER_ASSET_MANIFEST_AND_DISPATCH_PLAN.md`  
**编审签发**：文学总编审与连续性审校官（`@verifier`）  
**对齐基准**：`CLAUDE.md (v3)` × `docs/story_master_outline.md` × `docs/project_requirements_charter.md` × `docs/ART_COLLABORATION.md` × `docs/scripts/1-1.md & 1-2.md` × `docs/phone_universe/00`～`05`（全六卷定盘剧本宇宙）  
**最高视觉母本**：Axis Studios **《The Tall Grass / 高草丛》**（Netflix《Love, Death + Robots》S2E5，艺术总监 Bram Sels）  
- **必看基准参考原图**：`https://www.animationmagazine.net/wordpress/wp-content/uploads/AxisStudios_TallGrass_002-1-1000x600.jpg`

---

## 一、四卷工程与美术施工规范终审结论（Sign-Off Certificate）

经对 `docs/asset_pipeline/01`～`04` 全量逐行交叉核验、本地磁盘物理资产比对（Diff）及自动化违禁词/文件名集合扫描，四卷规范全部一次性达到 **100% 生产级派单标准**：

| 卷号 | 施工规范文件 | 责任主创 | 行数 | 对口执行单元 (`gpt-6.2-astra` `xhigh`) | 终审状态 |
| :---: | :--- | :--- | :---: | :--- | :---: |
| **01** | `docs/asset_pipeline/01_ASTRA_SPEC_PHONE_OS_AND_APPS.md` | `@platform-architect` | 326 | **Worker 1 (`astra-phone-apps`)** | **PASS · 已签发** |
| **02** | `docs/asset_pipeline/02_ASTRA_SPEC_PUZZLE_CAMERA_AND_AUDIO.md` | `@mystery-architect` | 337 | **Worker 2 (`astra-puzzle-mechanics`)** | **PASS · 已签发** |
| **03** | `docs/asset_pipeline/03_ASTRA_SPEC_3D_CHARACTERS_AND_SCENES.md` | `@writer-world` | 308 | **Worker 3 (`astra-3d-cast-and-scenes`)** | **PASS · 已签发** |
| **04** | `docs/asset_pipeline/04_GEMINI_IMAGE_PROMPT_BIBLE.md` | `@writer-strangers-social` | 325 | **Worker 4 (`astra-tallgrass-illustrations`)** | **PASS · 已签发** |

### 1.1 五大硬指标交叉审计核验结果
1. **置顶「先联网搜真实原型再施工（Mandatory Web Reference Gate · `#30`）」100% 落地**：
   - 四卷均在首章置顶强制要求 `6.2 Astra` 动工前先联网拉取拆解 `AxisStudios_TallGrass_002-1-1000x600.jpg`，并逐项检索真实世界官方界面与实物原型（iOS 18 `Messages / Camera / Photos EXIF / Phone / Locked Notes`、`Chase & Zelle®`、`PokerAtlas`、`TwoPlusTwo`、`Instagram / X`、`Tronscan / Etherscan`、Citadel 古亚述人首翼牛浮雕墙、Baker `134 英尺` 三柱温度计、Barstow Harvey House、阿罕布拉 Dingbat 架空车库公寓、加州 DMV AB-516 纸临牌、范奈斯机库贴、1985 版《英华大词典》双栏内页、好市多 `$4.99` 烤鸡盒、Triton 三叉戟、WSOP 母舰舞台、1990s 老沙丘赌场粘土泥码等），杜绝闭门盲做。
2. **本地既有资产零覆盖保护锁（Read-Only Asset Diff · `#29`）100% 闭环**：
   - 物理扫描锁死本地已有 **`81` 个 `web/assets/photos/*`**、**`22` 个 `web/assets/backdrops/*`**（合计 **103 项既有视觉资产**）、**`10` 首 `web/assets/bgm/*.m4a`**、**`1,139` 个 `web/assets/voice/**` 文件**、以及第 1 幕已精调视图 `web/ui/screenlife-ch1-views.mjs`、`web/ui/screenlife-ch1-2-views.mjs`、`web/ui/phone-screenlife.mjs` 与核心引擎 `web/ui/cast.mjs`、`web/ui/arm.mjs`。
   - Worker 4 禁用旧脚本 `tools/generate-story-photos.mjs`，新建独立增量脚本 `tools/generate-tallgrass-illustrations.mjs`，强制内置 `if (fs.existsSync(outPath)) continue;` 与运行前后全量 SHA-256 哈希零篡改校验。
3. **四路 Worker 可写文件集合 100% 两两零交集（Pairwise Disjoint File Ownership · `#26` & `#27`）**：
   - 四路可写路径集合 $W_1, W_2, W_3, W_4$ 满足 $\forall i \neq j,\; W_i \cap W_j = \emptyset$，且无任何一路触碰公共入口文件（`web/index.html`、`package.json`、`build.mjs`、`tests/**`），支持在同一工作区直接四路并行无锁合龙。
4. **跨工种接口、文件名与归一化 UV 热点 100% 字节级合龙**：
   - `01` §5.1 惰性桥接器与 `02` §1 `createPhonePuzzleTools` + `ensurePhonePuzzleStyles` 的 6 组 `render*Markup / mount*` 签名逐字符一致；
   - `01` 引用的 13 张增量新图与 `02` 引用的 10 张增量取证图，在 `04` 的 61 张增量照片清单中缺失差集均为 `set()`（**0 遗漏**），且全部 10 组解谜 UV 热点坐标 `{x, y, r}` 1:1 精确对齐。
5. **v3 剧本红线与美术一致性 100% 纯净**：
   - 正则扫描全四卷：国内非原生社交软件字样命中数为 **`0`**；主角统一为 `Justin（陈廷 / Justinian）`；第 1 幕 `0` `Sora`、`0` 半山剧透、`0` `Hustler`（且 Worker 3 专项修复 `table-themes.mjs` 旧版 `Hustler` 残留与 `2-2 / 2-3` 倒置）；`3-2` Sora 关闭已读回执（`已送达`）+ IG `User not found`；`5-4` Danny `[!] 未送达（Not Delivered）`；人物建模 100% 复用 `cast.mjs` 的 **WebGL2 Raymarched 3D SDF + 极细建筑钢笔勾线（`3D + 简笔画`）**。

---

## 二、全仓资产总账本：`[本地既有资产保护清单]` vs `[6.2 Astra 四路增量新建清单]`

### 2.1 本地既有资产保护清单（Read-Only / Reuse · 严禁任何 Worker 覆盖、删除或重生成！）

| 资产大类 | 本地路径范围 | 现存物理数量 | 保护等级与复用规则 |
| :--- | :--- | :---: | :--- |
| **既有手机照片与 GIF** | `web/assets/photos/*` | **81 个文件** | **SHA-256 死锁只读**。含 `@zoey.w` 14 项（头像、`tv/bar/hotel` `.gif`、法院台阶、深夜编辑部、2023 南加大红卫衣与红马克杯）、`@kevin.infra` 工牌照、`@sora.35mm` 6 张胶片照（第 2 幕起解锁）、`mom_*` / `dad_*` 7 张家庭照、公路与五幕赛场相册 48 张，以及 5 张历史兼容防 404 图。Worker 1/2 直接按原文件名引用，Worker 4 脚本遇到同名文件强制跳过。 |
| **既有第 1 幕宽银幕底图** | `web/assets/backdrops/*` | **22 个文件** | **SHA-256 死锁只读**。含 `title_cover_ghibli.jpg`、13 张 `ch1_*.jpg`（北湾雨晨、红灯翼闸、I-5、阿罕布拉日/暮/夜、一楼车库内外）与 8 张 `ch1_2_*.jpg`（FedEx、Savoy、Citadel 亚述城墙广角、Commerce 大厅/筹码/收银笼/天台）。Worker 3 保留全部既有 `plate(...)` 混合镜头，Worker 4 仅生成 `1-3`～`5-4` 缺失底图。 |
| **既有原创配乐库** | `web/assets/bgm/*.m4a` | **10 首** | **100% 只读保护**（`title_velvet`、`ch1_rain_silicon`、`ch1_i5_south`、`ch1_valley_garage`、`ch1_commerce_grind`、`vegas_neon`、`beverly_trap`、`grind_pulse`、`tour_horizon`、`final_crown`）。 |
| **既有角色配音库** | `web/assets/voice/**` | **1,139 个文件** | **100% 只读保护**（`manifest.json` + 1,138 条 `.mp3` 语音切片及 `web/ui/voiceover.mjs` 闪避调度器）。 |
| **既有第 1 幕精调视图与核心 3D 着色器** | `web/ui/phone-screenlife.mjs`<br/>`web/ui/screenlife-ch1-views.mjs`<br/>`web/ui/screenlife-ch1-2-views.mjs`<br/>`web/css/screenlife-ch1.css`<br/>`web/ui/cast.mjs` & `web/ui/arm.mjs`<br/>`web/ui/art/webgl-scene-engine.mjs`<br/>`web/core/story/extra-puzzles.mjs`<br/>`tools/generate-story-photos.mjs` | **9 核心模块** | **100% 只读禁区**。严禁任何 Worker 修改一行代码，严禁重新运行 `tools/generate-story-photos.mjs`。 |

---

### 2.2 四路 `6.2 Astra` 增量新建与无损升级总清单（Net-New / Additive Only）

#### A. Worker 1 (`astra-phone-apps`) —— 手机系统壳层、原生 `Messages` 与 6 大独立 App
- **增量升级 4 文件**：`web/ui/phone.mjs`、`web/ui/phone-apps.mjs`、`web/ui/screenlife-icons.mjs`、`web/css/phone-apps.css`
- **全新创建 2 文件**：`web/ui/phone-social-apps.mjs`、`web/css/phone-social-apps.css`（通过 `ensurePhoneAppStyles()` 动态注入 `<link>`，零改动 `web/index.html`）
- **核心新增数字资产**：
  1. 16 章真实历法状态栏（`2026-02-11`～`2027-07-18`）、7 大跨国运营商、双卡 `[副 · Mint 0149]` 角标、屏蔽袋 `无服务` 态、`3-2` `11%` 低电量告警、`4-4` `T8 风球` 角标；
  2. 125ms 物理按压高光回弹（无头测试环境 `0ms` 同步直通）与显式退回主屏/收件箱切屏动画；
  3. 原生 `Messages` 全制式路由（`老 Ray`/父母/626 街坊/陌生人/马尼拉水房强制走 **SMS 绿气泡**，无输入提示无已读）、`hesitate_type` 逐字输入退格、`read_receipt_toggle`（`3-2` Sora 提前 95 分钟关已读变 `已送达`）、`5-4` 红色感叹号 `[!] 未送达（Not Delivered）`、14 人山谷大道老街坊混合群，以及 6 类富媒体气泡卡（`Chase Zelle® / Apple Cash / 电汇 / USDT`、`C9.2` 多签授权卡、`Apple Maps` 路线卡、语音残缺转写卡、`CloudOps` 守护进程卡、支持 EXIF 桥接的照片查看器）；
  4. 六大完整独立 App：① **7 账号完整版 `Instagram`**（`@zoey.w` 含 2023 南加大红马克杯双击误赞、`@kevin.infra`、`@sora.35mm` 第 1 幕严禁出现 + `3-2` 变 `User not found`、`@mojave.grain`、`@graveyard.dealer`、`@sgv.wokhei`、`@last.exit.books` + 草稿放弃发布流）、② **`X (Twitter)`**（时代热搜、6 连推 `SEC-FOIA` 藏头帖、`@null_pointer_409` 白板横幅放大入口、`@PokerGO` 动态复盘手牌切片、Zoey `5-1` 深度调查长文）、③ **`TwoPlusTwo (2+2)` 论坛**（承载 `C3.1`、`C9.1` 盖楼与 `DesertRail_99` 历史检索）、④ **`Chase / Apple Wallet / Action Staking`**（实时 `bankroll`、`I-539` `$12,000` 冻结子账户、`29.99% APR` 套现水单、五幕高反差消费流水、跨洋登机牌/船票/参赛证）、⑤ **专业版 `PokerAtlas`**（洛杉矶平民场 Gardena / Bicycle / Commerce 排桌大盘与绿底盲注钟、维加斯与跨洋主赛实况）、⑥ **`设置 Settings`**（`Room206_Fiber_5G` 输入 `Hammer2004` 解锁千兆网）与常驻 `CloudOps / EquiView / Slack / 日历 / 领英` 视图；
  5. 14 枚美式硬朗块面 + `1.1px` 极细钢笔勾线联系人 SVG 头像与 5 枚新增矢量 App 图标（100% 零 Emoji）。

#### B. Worker 2 (`astra-puzzle-mechanics`) —— 6 大实机跨媒体解谜工具与 WebAudio 合成音效包
- **全新创建 3 文件**：`web/core/phone-puzzles-data.mjs`、`web/ui/phone-puzzle-tools.mjs`、`web/css/phone-puzzle-tools.css`（通过 `ensurePhonePuzzleStyles()` 动态注入 `<link>`）
- **无损追加 1 文件**：`web/ui/sound.mjs`（100% 保留既有 24 个音效键签名不变，增量追加 16 个新程序化音效）
- **核心新增数字资产**：
  1. **`CAMERA_OPTICAL_SCAN`**：`0.5×–3.0×` 弧形变焦拨盘与金色 `AE/AF` 对焦框，1.2 秒驻留显影 `1-2` 五号公路亚述翼牛斜阳暗码 `760-555-0198`、`1-3` 贝克 `134 FT` 铜牌、`2-1` 204 房基甸圣经 `Psalms 37:21`、维加斯当铺 `04:19` 汉密尔顿裂纹怀表；
  2. **`PHOTO_EXIF_INSPECT`**：iOS 18 上滑五格 EXIF 抽屉 + 归一化 UV `{x, y, r}` 热点放大验尸（覆盖 `@mojave.grain` `EXIT 130`、吴太 `2024` 旧照抓包、`JIRA-RISK-8841` 白板、永利 `200mm f/2.8` 宾利三热点 `BD94K21 / KVNY - HANGAR 7 / NAD+ 止血贴`、Danny 俄亥俄秋叶盗图爆胎照、老陈头 `1985` 词典手电筒照）；
  3. **`KEYPAD_BLIND_DIAL`**：ITU-T 真双频正弦波 DTMF 12 键拨号盘，盲拨 `760-555-0198` 接通后键入 `*134088#` 解锁巴斯托 19 号自助仓 Artie 绝笔语音留言，`3-2` 起拨打销号 Sora 触发北美电信 SIT 三连空号音（`950/1400/1800Hz`）；
  4. **`LOCKED_NOTE_CIPHER` + `CLOCK_TELL_BOARD` + `BLACK_GRID_NOTEBOOK`**：`AA8819` 密码锁备忘录、`3-2` 汽车旅馆 `12点 A♠ / 3点 J♠` 钟面护牌交互推演画板（产出 `CLUE_CLOCK_TELL`）、以及贯穿 `1-2` 车库至 `5-4` 母舰决赛桌 + `ITEM_MOJAVE_GHOST_CHIP` 压牌角的 **8 页动态手绘黑色硬壳方格本**；
  5. **`LEDGER_HASH_DIFF`** + `sanitizePuzzleEffects` 硬编码 `T0` 护栏（支线解谜单次加减分锁死在 `[-3, +3]` 且严禁触碰 `FAMILY`）；
  6. **16 项新增 WebAudio 合成音效**（`dtmf`、`sit_disconnected`、`timer_48s_pip`、`faraday_seal`、`faraday_open`、`camera_focus_pip`、`camera_zoom_detent`、`notebook_page`、`pen_sketch`、`ghost_chip_clink`、`radiator_tap`、`ios_send_fail`、`wifi_handshake`、`desert_voicemail_bed`、`ledger_alert`、`cipher_unlock`）及 5 段窄带滤波电话转写脚本。

#### C. Worker 3 (`astra-3d-cast-and-scenes`) —— `3D+简笔画` 人物建模、FaceTime 3D 镜头与《Tall Grass》3D 场景/牌桌
- **增量升级 6 文件**：`web/ui/art/cast-models.mjs`、`web/ui/art/facetime-3d.mjs`、`web/ui/art/cutscene-cg.mjs`、`web/ui/art/scene-painters.mjs`、`web/ui/art/table-themes.mjs`、`web/css/table-themes.css`
- **核心新增 3D 资产**：
  1. **`cast-models.mjs`**：在 100% 保留既有 106 个预设键名（含单测兼容键 `DannyCoach`、`elenaTrap`、`marcusTrap`、`llin`、`ghostK`、`房东林叔`）基础上，增量新建美式硬朗块面 + `cast.mjs` 极细钢笔勾线角色预设：`Justin / 陈廷 / Justinian`（3 套阶段装）、`DannyHaggard`、`烧腊陈叔 / UncleChen`、`老妈 / Mom`、`Victor Hale / Victor_jeju`、`Marcus Cole`、`Sora_vault / Sora_barcelona / Sora_jeju`（第 1 幕零渲染）、`zoey_koreatown / zoey_mojave_dawn`、`Mark Miller`、`Kevin` 及车库老街坊；
  2. **`facetime-3d.mjs`**：保留既有 14 远端 + 6 自拍预设，增量新建 3 组远端通话（`zoey_ny_rain_window`、`zoey_atlantic_night`、`mom_dad_mojave_carplay` 北京夏夜酸菜猪肉饺子双人连线）与 4 组支持 `flipped: true` 后置翻转的主角镜头（`vegas_suite_neon`、`taipei_trophy_desk` 后置晒首冠银杯、`barcelona_balcony`、`mojave_civic_dawn` 白色旧思域 + WSOP 金手链）；
  3. **`cutscene-cg.mjs` & `scene-painters.mjs`**：保留既有 31 组 `CUTSCENE_CG_PAINTERS` 与第 1 幕 22 张底图混合镜头，注入 11 组 `TALL_GRASS_PALETTES`，增量新建 **13 组纯 3D WebGL2 关键叙事镜头**（含 `1-3` 贝克温度计、`2-1` 抽干泳池 204 房 / 春山路拉面老 Ray Zippo / 百乐宫 5 楼、`2-2` 州界樱桃派夜餐馆 / 永利落客廊黑色宾利 `BD94K21`、`2-3` 巴斯托 19 号自助仓、`3-2` 暴雨夜防弹玻璃加油窗 `$10` 湿钞与 `DECLINED`、`4-1` 裂屏笔记本苦修、`5-4` `05:12 AM` 马蹄铁后街洒水车水雾丁达尔光 + 母舰主舞台 + 莫哈韦白色旧思域日出终章）；
  4. **`table-themes.mjs` & `table-themes.css`**：彻底清除旧版 `Hustler` 字样，校准 `2-2`（`wspt_tv_baller · STRIP STUDIO LIVE $50/$100`）与 `2-3`（`wspt_6max · WSOP $3,000 6-MAX`）顺序，新增 `gardena_local`、`bicycle_yellow_chip`、`wsop_mothership_final` 三套物理牌桌主题与 **6 件 3D 特写道具**（`ITEM_MOJAVE_GHOST_CHIP` 1998 老沙丘银芯泥码、黑色硬壳方格本、8 只黑铁长尾票夹与美心月饼盒、墨绿屏蔽袋 vs 红封条防拆袋、`3-2` `12点/3点` 钟面护牌大码、四大满贯奖杯金手链）。

#### D. Worker 4 (`astra-tallgrass-illustrations`) —— 《The Tall Grass》厚涂油画风格增量照片与场景底图绘制
- **全新创建 1 脚本 + 77 张增量主图（+2 兼容拷贝别名）**：
  - `tools/generate-tallgrass-illustrations.mjs`（内置 `fs.existsSync` 防覆盖跳过锁 + 103 项既有资产运行前后 SHA-256 零变动断言）；
  - `web/assets/photos/<new>.jpg`：**61 张 Net-New 主照片**（`Tier P0` 15 张高分取证与相机变焦特写图 + `Tier P1` 29 张原生 `Messages` 聊天实拍与单据图 + `Tier P2` 17 张 IG 头像、陌生人世界号主图及修复 `state-graph.mjs:284` 悬空引用的 `ig_zoey_bar_2.jpg`）+ 2 枚兼容别名拷贝（`citadel_puddle_reflection.jpg`、`wynn_valet_telephoto.jpg`）；
  - `web/assets/backdrops/<new>.jpg`：**16 张 Net-New `1280×720` 宽银幕厚涂底图**（覆盖 `1-3` 至 `5-4` 公路、旅馆、当铺、永利酒廊、巴斯托哈维屋、穆赫兰道浓雾玻璃房、防弹玻璃暴雨加油站、`$85` 旅馆烤鸡、裂屏苦修、台北骑楼、巴塞奥林匹克港、澳门八号风球、济州岛玄武岩、马蹄铁母舰舞台与莫哈韦白色旧思域破晓公路）。

---

## 三、四路并行文件独占矩阵与跨模块合龙契约（Zero-Conflict Matrix）

### 3.1 四路可写文件严格隔离矩阵（100% Pairwise Disjoint）

| Worker 代号 | 派单 Spec 文件 | 唯一合法可写文件集合（Writable Allowlist） | 严禁触碰禁区 |
| :--- | :--- | :--- | :--- |
| **Worker 1**<br/>`astra-phone-apps` | `docs/asset_pipeline/dispatch_astra_1_phone_apps.md` | • `web/ui/phone.mjs`<br/>• `web/ui/phone-apps.mjs`<br/>• `web/ui/phone-social-apps.mjs` *(new)*<br/>• `web/ui/screenlife-icons.mjs`<br/>• `web/css/phone-apps.css`<br/>• `web/css/phone-social-apps.css` *(new)* | `web/index.html`、`screenlife-ch1*.mjs`、`phone-screenlife.mjs`、Worker 2/3/4 全部文件、`web/assets/**` |
| **Worker 2**<br/>`astra-puzzle-mechanics` | `docs/asset_pipeline/dispatch_astra_2_puzzles_audio.md` | • `web/core/phone-puzzles-data.mjs` *(new)*<br/>• `web/ui/phone-puzzle-tools.mjs` *(new)*<br/>• `web/css/phone-puzzle-tools.css` *(new)*<br/>• `web/ui/sound.mjs` *(additive only)* | `web/index.html`、Worker 1/3/4 全部文件、`extra-puzzles.mjs`、`voiceover.mjs`、`web/assets/**` |
| **Worker 3**<br/>`astra-3d-cast-and-scenes` | `docs/asset_pipeline/dispatch_astra_3_3d_cast_scenes.md` | • `web/ui/art/cast-models.mjs`<br/>• `web/ui/art/facetime-3d.mjs`<br/>• `web/ui/art/cutscene-cg.mjs`<br/>• `web/ui/art/scene-painters.mjs`<br/>• `web/ui/art/table-themes.mjs`<br/>• `web/css/table-themes.css` | `web/index.html`、`cast.mjs`、`arm.mjs`、`dealer.mjs`、`webgl-scene-engine.mjs`、Worker 1/2/4 全部文件、`web/assets/**` |
| **Worker 4**<br/>`astra-tallgrass-illustrations` | `docs/asset_pipeline/dispatch_astra_4_tallgrass_illustrations.md` | • `tools/generate-tallgrass-illustrations.mjs` *(new)*<br/>• `web/assets/photos/<61+2 net-new files>.jpg`<br/>• `web/assets/backdrops/<16 net-new files>.jpg` | 既有 81 张 `photos/*`、既有 22 张 `backdrops/*`、`tools/generate-story-photos.mjs`、`bgm/**`、`voice/**`、`web/ui/**`、`web/css/**`、`web/core/**` |

### 3.2 关键跨模块合龙协议速查
1. **零 `web/index.html` 改动下的动态样式表注入**：
   - `build.mjs` 自动递归内联 `web/` 下所有资源；Worker 1 的 `phone-social-apps.mjs` 与 Worker 2 的 `phone-puzzle-tools.mjs` 均在 `typeof document !== 'undefined'` 守卫下通过 `new URL('../css/<name>.css', import.meta.url).href` 幂等挂载 `<link rel="stylesheet">`，既无需触碰 `web/index.html`，又保证纯 Node 无头单测零报错。
2. **Worker 1 ↔ Worker 2 运行时惰性桥接**：
   - Worker 2 导出 `ensurePhonePuzzleStyles()` 与 `createPhonePuzzleTools(deps)` 并同步挂载 `globalThis.riverLabPuzzleTools`；
   - Worker 1 在 `web/ui/phone-apps.mjs` 内通过 `import('./phone-puzzle-tools.mjs').catch(() => null)` 惰性加载，独立跑单测时优雅回退内置基础视图，双路合入后自动激活光学变焦相机、上滑 EXIF 验尸、DTMF 盲拨、钟面死张画板、8 页黑色方格本与区块哈希核查器。
3. **Worker 1/2 ↔ Worker 4 解谜图片归一化 UV 热点对齐锁**：
   - `ig_mojave_exit130_rain.jpg` → `{x:0.18, y:0.74, r:0.12}`（`EXIT 130 · 17:45 SUNSET`）
   - `pz_cam_i5_assyrian_wall.jpg` → `{x:0.31, y:0.68, r:0.14}`（`760-555-0198`）
   - `pz_cam_baker_thermometer.jpg` → `{x:0.50, y:0.78, r:0.15}`（`134 FEET · 1913`）
   - `pz_cam_pawn_hamilton_0419.jpg` → `{x:0.22, y:0.76, r:0.13}`（`04:19 · #LV-0919`）
   - `pz_cam_room204_bible.jpg` → `{x:0.62, y:0.24, r:0.16}`（`Psalms 37:21` → `Hammer2004`）
   - `str_wu_stove_macro.jpg` → `{x:0.50, y:0.50, r:0.20}`（EXIF `2024-08-19`）
   - `x_null_bldg4_whiteboard.jpg` → `{x:0.81, y:0.79, r:0.13}`（`JIRA-RISK-8841`）
   - `zoey_wynn_bentley_200mm.jpg` → `{x:0.72, y:0.66}` (`BD94K21`)、`{x:0.54, y:0.41}` (`KVNY - HANGAR 7`)、`{x:0.33, y:0.58}` (`NAD+ 止血贴`)
   - `danny_fake_blowout_tire.jpg` → `{x:0.65, y:0.72, r:0.15}`（干燥秋枫叶 + `OHIO` 车牌）
   - `dad_1985_dict_checkraise.jpg` → `{x:0.48, y:0.52, r:0.18}`（1985《英华大词典》铅笔圈 `check-raise`）

---

## 四、总控四路 Orca 直派命令参考（Orchestration Launch Plan）

以下 4 份独立自包含的 Orca `--spec-file` 已全部就绪，末尾均严格锁定 `Placement: this machine (local), the user named it.`，可在主工作区四路并行直接派发给 `gpt-6.2-astra` (`xhigh`)：

1. **路一（手机系统壳层、原生 `Messages` 与 6 大独立 App）**：  
   `docs/asset_pipeline/dispatch_astra_1_phone_apps.md`
2. **路二（6 大跨媒体解谜工具与 WebAudio 合成音效）**：  
   `docs/asset_pipeline/dispatch_astra_2_puzzles_audio.md`
3. **路三（`3D+简笔画` 人物建模、FaceTime 3D 镜头与《Tall Grass》3D 场景/牌桌）**：  
   `docs/asset_pipeline/dispatch_astra_3_3d_cast_scenes.md`
4. **路四（《The Tall Grass》美式厚涂油画风格增量照片与底图绘制）**：  
   `docs/asset_pipeline/dispatch_astra_4_tallgrass_illustrations.md`

### 四路合龙后总体验收命令
```bash
npm test && node tests/e2e-phone-ui-layout.test.mjs && node tests/e2e-campaign-script.test.mjs && node tests/e2e-endgame-art.test.mjs && node build.mjs
```
