# 《River Lab · 查士丁尼大满贯》6.2 Astra 工程施工规范（卷一）：iOS 18 手机系统壳层、原生信息与全媒体独立 App 矩阵
**文档编号**：`docs/asset_pipeline/01_ASTRA_SPEC_PHONE_OS_AND_APPS.md`  
**派发目标 Worker**：**Astra Worker 1 (`astra-phone-apps`)** · 模型档位 `gpt-6.2-astra (xhigh)`  
**上游基准**：`CLAUDE.md (v3)` × `docs/story_master_outline.md` × `docs/scripts/1-1.md & 1-2.md` × `docs/phone_universe/00`～`05`（全六卷定盘剧本宇宙）

---

## 零、最高铁律：先搜真实原型再施工、独占文件边界、本地已有资产保护锁与《The Tall Grass》视觉总纲

### 0.0 置顶前置门禁：严禁凭印象盲写 UI！必须先联网搜索真实 App 原型（Mandatory Web Reference Gate）

> [!IMPORTANT]
> **动笔写任何一行 HTML/JS/CSS 之前的硬性前置步骤**：`6.2 Astra` **严禁凭记忆或刻板印象臆造系统与第三方 App 外观**！在开始编码前，必须先执行联网检索（Web Search / Fetch）核实以下 6 组真实世界官方界面原型，并在施工日志中对齐真实布局字段、字号层级、按钮圆角与交互细节：
> 1. **美术光影母版必拉取参考原图**：`https://www.animationmagazine.net/wordpress/wp-content/uploads/AxisStudios_TallGrass_002-1-1000x600.jpg`（Axis Studios《The Tall Grass》，核实美式厚涂块面转折与暖琥珀 vs 深靛青冷暖光比）；
> 2. **iOS 18 `Messages` 原生界面原型**：联网核实 iOS 18 深色模式收件箱、双卡副号角标 `[副]`、iMessage 蓝气泡 vs SMS 绿气泡色值、气泡右下角红色圆圈感叹号与 **`Not Delivered`（未送达）** 真实排版、以及 iOS 混合短信群聊（MMS Group）多头像簇与发言人姓名牌位置；
> 3. **`Chase Mobile & Zelle®` 真实水单与网银页**：联网核实 Chase Checking 账户详情卡片、`Zelle® Payment Sent / Received` 确认页真实字段（收付款人、日期、Memo 附言行、`From: ...` 扣款子户展示）与信用卡 `Cash Advance APR` 披露样式；
> 4. **`PokerAtlas / Bravo Poker Live` 真实加州牌室排桌大盘**：联网核实洛杉矶本地牌室（Commerce / Bicycle / Gardens）在 `PokerAtlas` App 上的真实列字段（`Game`、`Stakes`、`Buy-In Min–Max`、`Tables Running`、`Waitlist Count`）及锦标赛实时盲注钟（Tournament Clock：`Level`、`Blinds`、`Big Blind Ante`、`Players Remaining`、`Avg Stack`）专业版式；
> 5. **`TwoPlusTwo (2+2)` 扑克论坛经典 UI**：联网核实 `forumserver.twoplustwo.com`（`News, Views, and Gossip` 板块）真实帖子头部（发帖时间、楼层号 `#1`、左侧/顶部作者信息 `Join Date / Posts`、内嵌 `[Quote: Originally Posted by ...]` 引用框样式与 PokerTracker/HEM 净赢绿线 + 非摊牌红线 EV 图坐标轴）；
> 6. **`Instagram`（含 `User not found` 注销态）与 `X` 串推界面**：联网核实 IG 暗黑模式个人主页三栏统计、Stories 彩虹圈 vs 密友绿圈（`Close Friends`）、账号注销/拉黑后的真实空白页排版，以及 `X` 多条连推（Thread）左侧纵向连接细线与时间戳布局。

---

### 0.1 Astra Worker 1 独占修改与新建文件清单（100% 零交集锁死）

> [!CAUTION]
> **四路并行施工绝对红线（Disjoint File Ownership）**：总控将同时启动 4 个并行 `6.2 Astra` Worker。**Worker 1 仅允许修改或新建以下 6 个文件，严禁触碰仓库内任何其他文件！**

| 操作类型 | 文件精确路径 | 核心职责与改造定位 |
| :---: | :--- | :--- |
| **增量升级** | `web/ui/phone.mjs` | 手机硬件外壳、7 大跨国时区/运营商与双卡（`Mint 5G`）状态栏、屏蔽袋 `无服务` 态、显式退回主屏/收件箱路由、原生 `Messages` 蓝绿气泡（含 `老 Ray` 绿气泡）、`hesitate_type`、`read_receipt_toggle`、`[!] 未送达（Not Delivered）`、14 人老街坊混合群及全套富媒体气泡卡片 |
| **增量升级** | `web/ui/phone-apps.mjs` | iOS 主屏幕 4×4 图标矩阵与实时小组件、强化版 `Chase / Apple Wallet / Action Staking`（含 `I-539` `$12,000` 冻结子账户、`29.99%` 套现弹窗、五幕高反差环境流水）、`设置 Settings`（含 204 房 `Hammer2004` Wi-Fi 解谜连接器）、`CloudOps` 常驻面板，以及对 `phone-social-apps.mjs` 与 Worker 2 `phone-puzzle-tools.mjs` 的无损动态挂载 |
| **全新创建** | `web/ui/phone-social-apps.mjs` | 独立承载全剧重头社媒与行业 App：① **完整版 `Instagram`**（7 大账号主页、Stories 环、2023 旧照双击误赞、`3-2` `@sora.35mm` `User not found` 空态、草稿放弃发布、背景热点放大桥接）、② **`X (Twitter)`**（串推线、6 连推 `SEC-FOIA` 藏头帖、回复交互）、③ **`TwoPlusTwo (2+2)` 扑克论坛**（盖楼树承载 `C3.1` & `C9.1`、红蓝双线 EV 图、`DesertRail_99` 档案检索）、④ **专业版 `PokerAtlas`**（洛杉矶/维加斯/跨洋赛场实时排桌大盘与盲注结构钟）、⑤ **`EquiView / Slack / 日历 / 领英 / Workday`** 局内常驻复查视图 |
| **增量升级** | `web/ui/screenlife-icons.mjs` | 新增缺失的矢量 App 图标（`x`、`twoplustwo`、`settings`、`keypad`、`flighty`）及全剧新增核心联系人美式块面+极细钢笔勾线头像（`Sora`、`烧腊陈叔`、`老 Ray`、`Victor Hale`、`Marcus Cole`、`Tony Lin`、`老臧`、`Kevin`、`Oliver`、`Clara Vance`、`Prof. Hal`、`Kurt`、`Evelyn`、`房东吴太`），严保既有导出签名不变 |
| **增量升级** | `web/css/phone-apps.css` | 升级《The Tall Grass》美式暗调油画质感 UI 变量、125ms 物理下压回弹（`.sl-is-pressed` / `.pa-is-pressed`）、显式切屏过渡动画、Messages 富媒体卡片与状态栏双卡/断网样式 |
| **全新创建** | `web/css/phone-social-apps.css` | 独立承载 `Instagram`、`X`、`TwoPlusTwo`、`PokerAtlas`、`Settings`、`CloudOps` 与硅谷职场微应用的专属样式表（由 `ensurePhoneAppStyles()` 自动注入 `<link>`） |

#### 严禁触碰的只读保护区（Read-Only Boundaries）
1. **严禁修改过场演出已定盘文件**：`web/ui/phone-screenlife.mjs`、`web/ui/screenlife-ch1-views.mjs`、`web/ui/screenlife-ch1-2-views.mjs`、`web/css/screenlife-ch1.css` 已完成第 1 幕精调并有 E2E 覆盖，**100% 保持只读**（Worker 1 的任务是让局内实机手机 `phone.mjs` 具备同等乃至更完整的五幕常驻交互能力，实现过场与实机 100% 同步）。
2. **严禁触碰其他 Worker 独占域**：
   - Worker 2 独占：`web/ui/phone-puzzle-tools.mjs`、`web/css/phone-puzzle-tools.css`、`web/core/phone-puzzles-data.mjs`、`web/ui/sound.mjs`；
   - Worker 3 独占：`web/ui/art/**`、`web/ui/cast.mjs`、`web/css/table-themes.css`；
   - Worker 4 独占：`web/assets/photos/**`、`web/assets/backdrops/**`、`tools/*photos*.mjs`（**Worker 1 严禁生成、重写或覆盖任何 `.jpg/.gif/.png` 图片文件！**）。
3. **严禁破坏 `createPhoneUI` 与 `createPhoneApps` 既有公共导出与测试钩子**：`tests/e2e-phone-ui-layout.test.mjs` 与 `tests/e2e-campaign-script.test.mjs` 依赖 `#phoneOverlay`、`#iosHardware`、`#iosStatusbar`、`#iosSbLeft`、`#iosBatFill`、`#iosViewport`、`#iosChatScroll`、`#iosReplySheet`、`#tableSmsBanner`、`[data-open-thread]`、`[data-opt-pick]`、`[data-nav]` 等选择器，必须 100% 向下兼容。

---

### 0.2 美术视觉总纲：Axis Studios《The Tall Grass》美式厚涂明暗美学落地

- **核心视觉参考基准**：`https://www.animationmagazine.net/wordpress/wp-content/uploads/AxisStudios_TallGrass_002-1-1000x600.jpg`（Netflix《爱，死亡和机器人》S2E5《The Tall Grass》，艺术总监 Bram Sels）。
- **UI 与矢量头像转化四原则**：
  1. **深靛青冷暗底板 × 暖琥珀提灯高光**：摒弃灰扑扑的默认纯黑或刺眼荧光色。系统级深色背景采用带普鲁士蓝与煤烟冷调的多层暗面（`--tg-obsidian: #090c12`、`--tg-slate: #111722`、`--tg-card: #17202e`），交互焦点、未读提示、PokerAtlas 金牌与高光引导环统一采用《高草丛》标志性的暖琥珀提灯金（`--tg-amber: #e5a94e`、`--tg-ember: #d4762c`、`--tg-parchment: #f3ece0`）。
  2. **雕塑感块面转折头像（`screenlife-icons.mjs`）**：所有新增 SVG 联系人小头像必须遵循**“美式硬朗几何骨相块面 + 明暗双色调硬切阴影 + `1.1px` 建筑钢笔细墨线勾勒”**（呼应 `cast.mjs` 的 `3D + 简笔画` 基因），严禁日系大眼萌系、严禁圆滑塑料渐变、**全手机 UI 严禁出现任何 Emoji 表情字符（Zero Emojis）**。
  3. **粗粝胶片噪点与纸张肌理**：在 `TwoPlusTwo` 论坛、`Notes` 备忘录、`Wallet` 登机牌/赛事证与主屏小组件上，使用极低透明度 CSS 噪点/斜纹渐变模拟美西公路灰尘与热敏纸票据质感。
  4. **优雅离线占位兜底（Graceful Missing-Photo Fallback）**：凡引用尚未由 Worker 4 落盘的增量照片路径，`<img>` 必须绑定统一 `onerror` 降级逻辑——自动切换为 `.pa-photo-fallback`（《Tall Grass》暖琥珀切深靛蓝斜向笔触渐变底 + SVG 胶片取景框图标 + `alt` 叙事图注，绝不显示浏览器破损裂图图标）。

---

### 0.3 历史旧稿残留强制清扫清单（v3 纯净度死命令）

Worker 1 动工第一步，必须在独占文件内彻底清除以下旧版残留：
1. **`web/ui/phone.mjs`**：
   - 第 216 行 `CONTACT_CADENCE.busyContacts`：将旧名 `'Elena'` 替换为 **`'Sora'`**；
   - 第 258 行与第 1005 行 `ROUTE_THREADS`：彻底移除旧版废角 **`'林小北 North'`**，替换为定盘角色 **`'老 Ray'`**（文案对齐老 Ray 硬汉直译口吻）；
   - 第 12–13 行 `normalizeContact`：增加兜底映射 `if (raw === 'Elena' || raw === 'elena') return 'Sora';`（确保即使外部 `state-graph.mjs` 传入旧键名，UI 层 100% 显示为 **`Sora`**，零旧名泄露！）；
   - 第 15–25 行 `STORY_CLOCK`：全面对齐 `01_timeline_and_multimedia_system.md` §1.3 的 **18 个月真实历法（`2026-02-11` ～ `2027-07-18`）**（彻底替换旧版 11月/8月/9月/10月 错乱测试日期，详见 §1.2 表）。
2. **`web/ui/phone-apps.mjs`**：
   - 第 159 行 `CALLS.sora_ice_19f`：将 `contact: 'Elena'` 修正为 **`contact: 'Sora'`**；
   - 第 181–186 行 `canVideoCall` 与联系人可达性包装：新增 `isPhoneContactReachable(contact, c)`——在 `3-2` `hasSoraVanished(c)` 之后，虽然 `@sora.35mm` IG 永久注销且旧美区号失联，但当剧情推进至 **`4-3`（`stage.order >= 11`）及 `5-2`** 时，允许 `'Sora'` 通过西班牙 `+34` 新号在 `Messages` 正常收发 `Tree S-05` / `Tree S-06`！
3. **100% 原生 iOS 纯净检查**：6 个文件内（含注释与类名）严禁出现任何国内非原生绿色聊天软件的中英文字样。

---

## 一、本地已有图片资产 vs 增量缺失资产全量盘点去重表（Asset Diff）

> [!IMPORTANT]
> **严禁重复造轮子与覆盖本地资产！** 经扫描 `web/assets/photos/`（现有 **81** 个文件）与 `web/assets/backdrops/`（现有 **22** 个文件），Worker 1 在编写 `Instagram`、`X`、`2+2`、`Messages`、`Photos` 与主屏壁纸代码时，**凡属 `[本地已有 · 直接复用]` 的资产必须 1:1 精确绑定现有路径；凡属 `[增量缺失 · 待 Worker 4 绘制]` 的资产绑定约定新路径并挂好 `.pa-photo-fallback` 兜底**。

### 1.1 `[本地已有 · 直接复用严禁覆盖]` 核心手机图片绑定表（精选高频项）

| 所属 App / 角色 | 本地已存在精确路径 (`web/assets/...`) | 绑定章节与 UI 位置 |
| :--- | :--- | :--- |
| **`@zoey.w` (IG 主页与动态)** | `assets/photos/ig_zoey_avatar.jpg`<br/>`assets/photos/ig_zoey_tv.gif` / `ig_zoey_tv_1.jpg`<br/>`assets/photos/ig_zoey_courthouse_steps.jpg`<br/>`assets/photos/ig_zoey_bar.gif` / `ig_zoey_bar_1.jpg` *(注：修正旧码 `bar_2` 笔误！)*<br/>`assets/photos/ig_zoey_brooklyn_diner.jpg`<br/>`assets/photos/ig_zoey_hotel.gif` / `ig_zoey_hotel_1.jpg`<br/>`assets/photos/ig_zoey_newsroom_late.jpg`<br/>`assets/photos/ig_zoey_pier_camera.jpg`<br/>`assets/photos/ig_zoey_usc_hoodie_2023.jpg` & `zoey_usc_mug_2023.jpg`<br/>`assets/photos/zoey_courthouse_coffee.jpg` | `@zoey.w` 头像、Stories 动态帧（`.gif`）、九宫格帖子及 **2023.05 南加大 Doheny 图书馆红马克杯卫衣旧照**（承载 `1-1` `zoeyInsLike` 双击误赞！） |
| **`@kevin.infra` (IG)** | `assets/photos/ig_kevin_openai_lobby.jpg` | `1-1` 新厂工牌大厅照（当 `1-3` `kevinUnmaskedAI === true` 时从九宫格置顶动态移除，显示“已归档隐藏”） |
| **`@sora.35mm` (第 2 幕起！)** | `assets/photos/sora_vegas_neon_profile.jpg` (头像)<br/>`assets/photos/sora_contax_mirror.jpg`<br/>`assets/photos/sora_darkroom_ruby.jpg`<br/>`assets/photos/sora_19f_soda.jpg` & `vegas_19f_ice_machine_35mm.jpg`<br/>`assets/photos/justin_6max_river_call_35mm.jpg`<br/>`assets/photos/sora_mulholland_dusk.jpg`<br/>`assets/photos/sora_barcelona_wind.jpg` | **第 1 幕严禁加载！** `2-2` 解锁 `@sora.35mm` 九宫格与 `Close Friends` 绿环 Story；`3-2` 零点切 `User not found`；`sora_barcelona_wind.jpg` 用于 `4-3` 相册重逢记忆 |
| **`老妈 & 老陈头` 附件** | `assets/photos/mom_sausage_balcony.jpg`、`mom_braised_ribs.jpg`、`mom_winter_balcony.jpg`、`mom_dad_parcel.jpg`、`mom_typhoon_tv.jpg`、`dad_nvidia_loss_crop.jpg`、`dad_oxford_notes.jpg` | `Messages` 家庭彩信附件与相册同步（含老陈头期权亏损截图与牛津/英汉词典笔记照！） |
| **`2+2` & 线上封王** | `assets/photos/online_4table_hud.jpg`、`twoplustwo_redline_graph.jpg`、`justinian_escrow_receipt.jpg` | `1-3` 双屏终端、`2+2` 红线贴图、`4-1` `$300,000` 百万单挑锁仓回执 |
| **五幕公路与赛场相册 (`ROLL`)** | `layoff_box_badge.jpg`、`accord_odometer_160k.jpg`、`alhambra_balcony_dawn_beers.jpg`、`sgv_folding_chair_chips.jpg`、`sgv_99ranch_rain.jpg`、`danny_taco_truck.jpg`、`danny_chip_rack.jpg`、`danny_stream_tv.jpg`、`la_rent_money_order.jpg`、`commerce_ante_structure_sheet.jpg`、`cajon_pass_sunrise.jpg`、`vegas_i15_dawn.jpg`、`vegas_convention_corridor.jpg`、`wsop_seat_card_table42.jpg`、`wspt_feature_lights.jpg`、`beverly_champagne_chips.jpg`、`beverly_arm_patent.jpg`、`beverly_dark_ridge_gate.jpg`、`beverly_gate_rain.jpg`、`motel_204_neon.jpg`、`el_monte_laundromat.jpg`、`pacific_wing_dawn.jpg`、`taipei_raohe_lanterns.jpg`、`taipei_beef_noodle.jpg`、`taipei_trophy_case.jpg`、`barcelona_cafe_croissant.jpg`、`barcelona_port_dusk.jpg`、`ept_golden_envelopes.jpg`、`macau_ferry_ticket.jpg`、`macau_cotai_storm.jpg`、`macau_main_bracelet.jpg`、`jeju_tangerine_tea.jpg`、`jeju_basalt_fog.jpg`、`jeju_squid_plaque.jpg`、`wsop_bracelet_dawn.jpg` | 按 `stage.order` (1..16) 渐进解锁进 `Photos` 相册与主屏章节壁纸（严禁跨章提前曝光未来城市照片！）；第 1 幕主屏壁纸优先复用 `assets/backdrops/ch1_alhambra_balcony_sunset.jpg` 等已有底图 |

### 1.2 `[增量缺失 · 绑定约定路径并挂 Fallback，由 Worker 4 绘制]` 清单

以下剧本新增图片在 UI 代码中按标准文件名引用（与 `02` 解谜卷和 `04` 插画卷 1:1 锁定同一路径；若本地文件尚未生成，自动渲染 `.pa-photo-fallback` 油画色块卡片或复用本地近义底图，绝不报错）：
- `@mojave.grain` 公路摄影号：`assets/photos/ig_mojave_exit130_rain.jpg`（2025 雨夜亚述翼牛积水倒影 `EXIT 130`）、`assets/photos/ig_mojave_bulletproof_gas.jpg`（`3-1` 防弹加油窗预兆）、`assets/photos/pz_cam_baker_thermometer.jpg`；
- `@graveyard.dealer` / `@sgv.wokhei` / `@last.exit.books`：`assets/photos/ig_dealer_graveyard_rack.jpg`、`assets/photos/ig_sgv_688_roast_duck.jpg`、`assets/photos/ig_books_carver_rain.jpg`；
- 悬疑与陌生人关键配图：`assets/photos/zoey_wynn_bentley_200mm.jpg`（`2-2` 永利北门黑色宾利 `BD94K21` + `KVNY - HANGAR 7` + `$1,200 NAD+` 止血贴）、`assets/photos/danny_fake_blowout_tire.jpg`（`3-1` 盗图爆胎照）、`assets/photos/x_null_bldg4_whiteboard.jpg`（`@null_pointer_409` 4号楼白板背景图 `JIRA-RISK-8841`）、`assets/photos/str_wu_stove_macro.jpg`（`1-1` 吴太 `2024` 炉头旧油点照）、`assets/photos/equinox_joshua_tree_mile114.jpg`（`Evelyn` 春分仙人掌铝杯）、`assets/photos/dad_1985_dict_checkraise.jpg`（`5-3` 老陈头手电筒照 1985 词典圈出 `check-raise`，未落盘时优雅回退本地已有 `dad_oxford_notes.jpg`）、`assets/photos/mojave_ghost_chip_1998.jpg`（`ITEM_MOJAVE_GHOST_CHIP`）。

---

## 二、iOS 18 系统壳层、双卡/断网状态栏与显式切屏引擎规范

### 2.1 全 16 章标准状态栏矩阵（替换 `phone.mjs` `STORY_CLOCK`）

更新 `web/ui/phone.mjs` 中的 `STAGE_CLOCK_TABLE`（支持按 `stage.id` 精确索引，同时保留 `STORY_CLOCK[city]` 兼容兜底），并升级 `#iosStatusbar` 支持**双卡角标**、**屏蔽袋断网态**与**台风预警态**：

| 章节 ID | 默认锁步时间 (`time`) | 标准日期 (`date`) | 主运营商 (`carrier`) | 副卡 / 特殊网络角标 (`subSim / netMode`) | 默认电量 (`bat`) |
| :---: | :---: | :--- | :--- | :--- | :---: |
| `1-1` | `08:32` *(随剧情推至 `20:25`)* | `2月11日 星期三` → `3月14日 星期六` | `AT&T 5G` *(I-5 段 `AT&T LTE`)* | 凌晨 `03:17` 后激活双卡阶梯信号：**`主 AT&T / 副 Mint 5G`** | `41%` → `68%` |
| `1-2` | `17:35` *(破产夜 `23:52`)* | `3月18日 星期三` → `4月12日 星期日` | `AT&T 5G` | 双卡在线（`Mint` 尾号 `0149`） | `64%` *(破产夜 `22%`)* |
| `1-3` | `02:15` | `4月20日 星期一` | `AT&T 5G` | Wi-Fi 在线 | `79%` |
| `2-1` | `02:35` | `5月6日 星期三` | `T-Mobile 5G` | 204 房初态 `1格`；若 `c.axes?.unlockedRoom206Wifi` 则亮满格 **`Wi-Fi (千兆)`** | `58%` |
| `2-2` | `01:15` | `6月13日 星期六` | `T-Mobile 5G` | 5G 满格 | `84%` |
| `2-3` | `19:45` | `6月25日 星期四` | `T-Mobile 5G` | 5G 满格 | `72%` |
| `3-1` | `20:50` / `15:40` | `7月18日 星期六` | 盘山局内 **`无服务`** / 下山 `AT&T 5G` | `c.inFaradayBag === true` 时信号格全空心 + 琥珀盾标 `屏蔽袋已锁` | `52%` |
| `3-2` | `01:42` | `7月26日 星期日` | 局内 **`无服务`** → 拆袋 `AT&T LTE` | **红色低电量告警态**（`bat <= 20` 触发 `#iosBatFill.low` 猩红） | **`11%`** |
| `4-1` | `19:20` | `10月25日 星期日` | `AT&T 5G` *(登机切 `✈`)* | 正常 / 航程离线 | `88%` |
| `4-2` | `20:00` | `11月20日 星期五` | `中華電信 5G` | 国际漫游 `UTC+8`（与北京 **0h 零时差**） | `76%` |
| `4-3` | `00:45` | `3月4日 星期四` | `Orange 5G` | 国际漫游 `CET UTC+1` | `91%` |
| `4-4` | `21:10` | `5月16日 星期日` | `CTM 5G` | 状态栏右侧微标 **`T8 风球`** | `85%` |
| `5-1` | `21:04` | `6月5日 星期六` | 赛中 **`无服务`** → 拆袋 `SKT 5G` | 国际漫游 `KST UTC+9` | `63%` |
| `5-2` | `23:05` | `6月12日 星期六` | `SKT 5G` | 国际漫游 `KST UTC+9` | `74%` |
| `5-3` | `23:48` | `7月16日 星期五` | 赛中 **`无服务`** → 开机 `T-Mobile 5G` | 后台开机瞬间未读角标暴涨 | `37%` |
| `5-4` | `05:12` → `05:45` | `7月17日` → `7月18日` | `T-Mobile 5G` | 莫哈韦破晓满电启程 | `94%` |

### 2.2 125ms 物理按压手感与显式切屏铁律（`CLAUDE.md` §4）

1. **统一物理按压反馈（`pressFeedback(el, cb)`）**：
   - 在实机手机（`#iosViewport`）点击任何主屏 App 图标、收件箱联系人行、`‹ 主屏幕` / `‹ 信息` 返回键或回复选项按钮时：
     - 若处于无头测试环境（`typeof window?.requestAnimationFrame !== 'function'`）或开启 `prefers-reduced-motion`，**同步零延迟立即执行 `cb()`**（确保所有单元测试与 E2E 断言零超时！）；
     - 在真实浏览器交互中，为按钮添加 `.pa-is-pressed`（`transform: translateY(2px) scale(0.94); filter: brightness(0.88)`），保持 `100ms` 后切 `.pa-is-released` 回弹 `25ms`（合计 **`125ms`**），伴随 `sound?.play('ios_tap')`，再执行页面切屏动画。
2. **显式路径切屏（Zero In-Place Teleport）**：
   - 会话窗（`thread`）顶部绝不放置“直接下拉切另一个人”的偷懒菜单；切换联系人必须点左上角 **`‹ 信息`**（触发 `.pa-anim-pop` 右滑退回收件箱列表 `list`），再点击新联系人行（`.pa-anim-push` 左滑推入）；
   - 从任意非 `Messages` App 切往另一 App，必须点左上角 **`‹ 主屏幕`** 或底部 `#iosHomeBar`（触发 `.pa-anim-home` 缩放退回 4×4 图标桌面），再按压目标图标打开。

---

## 三、原生 `Messages` 全量交互组件与富媒体气泡规范（`phone.mjs`）

### 3.1 蓝绿气泡精确路由（含 `老 Ray` 绿气泡铁律）

在 `phone.mjs` 中升级 `isSmsContact(contact)` 判定函数（对齐 `00_MASTER_INDEX_AND_AUDIT.md` §3.2）：
- **强制走 `SMS 绿气泡`（`#30B84F` · 顶部副标题显示 `短信 · SMS` · 彻底禁用 `...` 正在输入气泡与 `已读` 回执）**：
  - 跨洋父母：`'老妈'`、`'妈'`、`'老陈头'`；
  - 维加斯硬汉前辈：**`'老 Ray'`**（贴电工胶布的老式翻盖机 `+1 702-555-0147`）；
  - 南加华人街坊与房东：`'周叔'`、`'烧腊陈叔'`、`'房东吴太'`；
  - 公路解谜、奇遇陌生人与马尼拉水房：`'Clara Vance'`、`'Prof. Hal'`、`'Kurt'`、`'Evelyn'`、`'当铺 Sal'`、`'Vince'`、`'Eli'`、`'Marty'`、`'Archipelago Clearing'`、`'Mr. Bell'`，以及所有以 `+1`、`+63`、`+855`、`+86` 开头的号码会话与银行/系统短号（`Chase · 尾号4092`、`USCIS`、`FedEx`）。
- **走 `iMessage 蓝气泡`（`#007AFF` · 支持 `...` 正在输入呼吸气泡、`已送达 / 已读 HH:MM`、撤回残影、右上角 `FaceTime` 入口）**：
  - `'Danny'`、`'Zoey'`、`'Sora'`（含 `4-3` `+34` 巴塞罗那号）、`'Victor Hale'` / `'Victor'`、`'Marcus Cole'` / `'Marcus'`、`'Tony Lin'`、`'老臧'`、`'Mark Miller'`、`'阿杰'`、`'Kevin'`、`'Oliver'`、`'Noah'`、`'Jason'`、`'0xKraken'`。
- **双卡副号标记**：当会话对象为 `Clara Vance`、`Evelyn`、`Eli`、`Marty`、杀猪盘或带 `simLine: 'sub'` 标记的线程时，顶部导航栏姓名下方额外渲染灰底胶囊 `[副 · Mint 0149]`。

### 3.2 四大高级叙事算子实装规格

1. **草稿犹豫退格（`hesitateDraft` / `hesitate_type`）**：
   - 当某轮消息或选项带 `hesitateDraft: { text, holdMs = 1500, eraseMs = 45 }` 时，在玩家点选回复前（或点选瞬间），底部 `#icField` 自动逐字敲入那句没能说出口的真心话（如 `5-3` 对 Danny 敲入 `那床十九块九的被子 我一直记得`），发送键轻微抖动 `1.5s`，随后逐字退格删空，再发出最终冷硬短句，并写入对应 `effects`。
2. **动态已读回执开关（`read_receipt_toggle`）**：
   - 在 `renderThread` 渲染最后一条发出的蓝气泡状态时：
     - 默认显示 `已读 · HH:MM`；
     - 若 `c.readReceiptsOff?.[contact]` 为真，**或处于 `3-2` 上山前夕（`stage.id === '3-2'` 且 `contact === 'Sora'` 且未拆袋）**，状态文字强制退化为冰冷单薄的 **`已送达`**（还原 `03` 卷封神伏笔：Sora 在死张行刑前 95 分钟关掉了已读回执！）；
     - 若 `4-2` 触发了 `FLAG_AUDIT_TRAP`，`Danny` 会话同样退化为 `已送达`。
3. **红色感叹号 `[!] 未送达（Not Delivered）` 与拉黑拦截**：
   - 支持两种触发态：① 消息事件显式携带 `notDelivered: true` 或 `status: '未送达 · Not Delivered'`；② `contact === 'Danny' && c.axes?.dannyBlocked`（`5-3` `C15.1` 后）或 `contact === 'Sora' && hasSoraVanished(c) && stage.order < 11`（`3-2` 路肩暴雨发旧号）。
   - 视觉样式（`phone-apps.css`）：气泡右侧紧贴 `20px` 猩红实心圆感叹号徽章 `<i class="im-fail-bang" aria-label="发送失败">!</i>`，气泡本体执行 `400ms` 水平阻尼震动，气泡右下方渲染 `#ff453a` 加粗小字：**`[!] 未送达（Not Delivered）`**。
4. **14 人老街坊混合短信群（`山谷大道老街坊短信群 (14人)` · `5-3` `4B` 线）**：
   - 升级 `isGroupThread(name)`：匹配 `/群|三人组|小分队|\(\d+人\)/`。
   - 群聊头部显示三头像叠放簇 + 副标题 `14 人 · 混合短信群组`；群内发言人（`烧腊陈叔：...`、`周叔：...`、`月嫂林姐：...`、`五金老赵：...`、`Danny：...`）自动提取姓名牌与独立矢量头像。

### 3.3 全套富媒体气泡卡片（`renderAttachment` 扩展）

在 `phone.mjs` 中完整支持以下 6 类原生富媒体气泡（全部采用《Tall Grass》深色金属/票据质感，零 Emoji）：
1. **`type: 'transfer'`（`Chase · Zelle®` / `Apple Cash` / `中国银行跨境电汇水单` / `USDT 链上交割回执`）**：
   - 展示服务商徽标、`+`/`−` 金额大字、收付款方、状态胶囊（`已入账` / `已发送` / `周末清算待处理`），以及**底部高亮斜体备注栏 `memo / sourceAccount`**（如 `From: Tax & Car Ins Reserve`、`East West Bank US Stock Acct`、`TxHash: 0x9f4a...88c1`）。
2. **`type: 'multisig_auth'`（`4-1` `[C9.2]` 跨国经纪人权限卡）**：
   - 琥珀金镶边深石板蓝卡片，清晰展示当前签署的权限档位徽章（`FULL POWER · 全权代签买入金与拆股` / `LIMITED AUDIT · 主私钥自留每站凭单对账` / `SALARY ONLY · 仅领月薪严禁触碰资金池`）与 `Justin` 手写笔迹 SVG 签名戳。
3. **`type: 'map_route'`（`Apple Maps` 公路与坐标图钉卡）**：
   - 内嵌深色等高线公路矢量缩略图 + 路线标题 + 州际公路号与英里耗时（如 `I-5 South · 342 mi`、`Bellagio Garage Lv.5`、`Mulholland Gate #4088`、`Barstow Harvey House`）。
4. **`type: 'voice'`（原生语音条 + iOS 残缺转写卡）**：
   - 左侧圆形播放键 + 24 根高低错落的动态声波柱 + 秒数 `0:42`，气泡下方紧接半透明折叠块 `<small class="im-voice-trans">语音转文字：……</small>`。
5. **`type: 'cloudops'`（`1-2` `[C2.1]` 云端守护进程状态卡）**：
   - 终端等宽字体卡片：`us-west-2 · hospital-bid-watcher-agent` + 绿点 `RUNNING` + 当前托管模式标签，点击可直接跳转 `CloudOps` App。
6. **`type: 'photo'`（支持 EXIF 与局部热点放大的实况照片气泡）**：
   - 点击缩略图打开增强版 `#iosPhotoViewer`：若 Worker 2 的 `phone-puzzle-tools.mjs` 已加载，则在查看器底部自动挂载其 `PHOTO_EXIF_INSPECT` 抽屉（上滑看 `200mm f/2.8` / GPS / 三星盗图 EXIF，点击热点放大识别 `BD94K21` 等）；若独立运行，则提供平滑 `1x / 2.5x` 坐标缩放与 `alt` 图注展示。

---

## 四、六大新建/重构独立 App 详细功能规格（`phone-social-apps.mjs` & `phone-apps.mjs`）

### 4.1 独立 App ①：`Instagram` 多账号时间线与考古系统（`phone-social-apps.mjs`）

重构升级现有单账号简易版 `instagram()`，提供 **顶部探索切换栏（`Feed 动态流` + `7 大账号主页快捷切换胶囊` + `+ 发帖草稿测试`）**：

1. **7 大定盘账号库与严格幕次门禁（严禁跨幕剧透！）**：
   - **`@zoey.w`**（第 1～5 幕全程可见）：头像绑定 `ig_zoey_avatar.jpg`，Stories 圆环播放 `ig_zoey_tv.gif` / `ig_zoey_bar.gif` / `ig_zoey_hotel.gif`；九宫格完整铺开现有 8 张照片，**最后一张固定为 `2023年5月` `ig_zoey_usc_hoodie_2023.jpg`（Doheny 图书馆红马克杯旧照）**——支持双击图片弹出红心动画并记录 `c.axes.zoeyInsLike = 'accidental_2023'`（若点完立刻再点红心取消赞，顶部浮现微提示 `对方锁屏推送已发出`！）；第 4、5 幕随 `stage.order` 追加巴塞罗那海风与 `5-1` 深度调查头版帖。
   - **`@kevin.infra`**（第 1～5 幕可见）：展示 `ig_kevin_openai_lobby.jpg` 等硅谷精英动态；当 `c.axes?.kevinUnmaskedAI === true`（`1-3` 凌晨深聊后）时，置顶工牌照自动消失，简介变为低调状态。
   - **`@sora.35mm`（最高隔离红线：`stage.order < 5` 即 `2-2` 之前在搜索、推荐栏与主页列表中 100% 隐藏不可见！）**：
     - **`2-2` ～ `3-1` 活跃期**：展示 `sora_vegas_neon_profile.jpg` 头像、密友绿圈 `Close Friends` Story（`sora_19f_soda.jpg`）及 35mm 胶片九宫格（`sora_contax_mirror.jpg`、`sora_darkroom_ruby.jpg`、`justin_6max_river_call_35mm.jpg`、`sora_mulholland_dusk.jpg`）；
     - **`3-2` 拆袋后（`hasSoraVanished(c) === true`）永久断崖态**：头像变虚线空心灰圆，统计栏锁定 `-- 帖子 · -- 粉丝 · -- 关注`，居中渲染 `⊘ 用户不存在 · User not found（该账号可能已被注销或屏蔽了你）`；点击 `发消息` 进入死信窗，输入框下方灰字显示 `无法向该用户发送消息（Not Delivered）`。
   - **`@mojave.grain`（公路胶片摄影师 Liam · 咬合 `02` 谜案一）**：第 1 幕起可见！九宫格含 `2025-09-14` 五号公路古亚述翼牛积水倒影帖（点击放大触发线索检视，写入 `MYS_FOUND_EXIT130_CLUE`）与 `3-1` 防弹玻璃加油窗夜色帖。
   - **`@graveyard.dealer`**（维加斯夜班荷官树洞，`2-1` 起置顶新帖）、**`@sgv.wokhei`**（626 锅气夜宵志，含陈叔 688 号明炉琵杷鸭专访）、**`@last.exit.books`**（独立书店胶片签，`4-1` 苦修期更新卡佛与东罗马书摘）。
2. **草稿犹豫放弃流（`Compose & Discard`）**：点击右上角 `+` 可选一张本阶段赛场/公路照，预设半行自嘲草稿，点击返回弹出 iOS 底部毛玻璃抽屉 **`放弃发布（不保存草稿）`**。

---

### 4.2 独立 App ②：`X (Twitter)` 时代舆论场与串推系统（`phone-social-apps.mjs`）

在主屏幕新增深色斜十字图标 **`X`**（`mode: 'x'`），采用美式深岩灰界面（`#0b0e14`），支持 **`为你推荐 (For You)` / `牌圈热搜 (Poker & Markets)` / `账号搜索`** 三栏：
1. **按 `stage.order` 动态推演的真实时代流**：
   - `1-1`：`@sf_eng_confess` 硅谷 AI Agent 互发 PIP 宕机热帖、`Layoffs.fyi` 北湾风控裁员播报、美光 `MU` 末日看涨期权 `-95%` 散户哀嚎帖；
   - `1-2`：**完整实装 `02` 奇案四 & `05` 吹哨谜面**——`@bayarea_layoff_leak` 转发西雅图 VP 凌晨 **`03:04 / 03:08 / 03:15 / 03:16 / 03:23 / 03:42 AM`** 六连企业鸡汤串推（首字母纵读 `SEC-FOIA`），评论区 `@null_pointer_409` 留白提示“看我主页背景”，点击 `@null_pointer_409` 头像打开其个人主页即可点击放大顶部 Banner 图 `x_null_bldg4_whiteboard.jpg`，提取 **`JIRA-RISK-8841 // BOT_TRAFFIC_31%_UNBILLED`** 写入解谜状态！
   - `1-3`：**`@barstow_scanner`** 历史推文（记录 `2025-09-19` 贝克镇 134 英尺温度计寒流故障卡死在 `088°F` 及巴斯托银色皮卡弃车，供 `KEYPAD_BLIND_DIAL` 拼出 `*134088#`！）；
   - `2-2` & `2-3`：`@StripHighStakes` 战报（击败 `Victor Hale` 赢 `$138,000` 巨池）；`@PokerGO` 疯传切片（Tony Lin 当场拍桌认出 `4.8 秒` `Justinian`，**动态读取 `c.answeredThreads['reeftok-baller']` 展示玩家在 `2-3` 真实打出的手牌号与河牌跟注/加注动作**！）；
   - `4-1`：`@PhilGalfond`、`@junglemandan` 围观百万单挑战书热帖；
   - `5-1`：**Zoey Wang (`@zoey_wang_nyt` / `@zoey.w`) 万字深度调查长文引爆全网**（配发 `Vespera Ridge LP` 开曼架构与比佛利死张内幕，根据检定门 `G3` 结果动态切换“检方与金管局联合冻结账户” `3A` 热搜 vs “律所发函否认” `3B` 舆论拉锯）；
   - `5-4`：WSOP 官方号加冕 `Justinian` 世界冠军大满贯沸腾时间线。
2. **轻量互动反馈**：每条关键热帖支持点心收藏、转发或从 2 个符合人设的匿名/实名短评中选择回复（遵循 `T0` 限幅护栏）。

---

### 4.3 独立 App ③：`TwoPlusTwo (2+2)` 职业扑克论坛（`phone-social-apps.mjs`）

在主屏幕新增琥珀黑金筹码碑图标 **`2+2 论坛`**（`mode: 'twoplustwo'`，同时与 `Safari` 论坛标签页互通）：
1. **板块列表与关键词归档搜索**：
   - 包含 `News, Views, and Gossip (NVG)` 与 `High Stakes Online / Hu Challenge` 两大板块；
   - 顶部搜索框输入 **`DesertRail_99`** 或 **`Artie`**，即可检出失踪老牌手 `Arthur "Artie" Vance` 2023 年留下的莫哈韦公路牌局旧帖（无缝闭环 `02` 谜案一！）。
2. **两大主线抉择盖楼大帖（支持实机回复落盘）**：
   - **`1-3`《[NVG] Who is "Justinian"? Crushed Sunday $525 Bounty in 9h — Weird 4.80s Timing Tell Graph》**：内嵌动态绘制的 SVG 双折线图，若主线尚未结算 `C3.1` 或在此复看，清晰展示 `[C3.1 · T2]` 锁战绩隐身 vs 小号狂言盖楼回帖及其引发的百楼跟帖反应；
   - **`4-1`《[Official Challenge] The Justinian $1,000,000 Heads-Up Challenge — $300,000 Escrow Verified》**：展示 14.28 万手 `$500 → $520,000` 陡峭红线图、`justinian_escrow_receipt.jpg` 锁仓证明、Linus / Galfond 战果更新，以及对 Jungleman 叫阵的 `[C9.1 · T1]` 回应楼层。

---

### 4.4 独立 App ④：升级版 `Chase 网银 / Apple Wallet / Action Staking`（`phone-apps.mjs`）

重构 `wallet(c, stage)` 为三页签金融中枢（`[Chase •••• 4092]` ｜ `[Apple Wallet 票夹]` ｜ `[多签股份账本]`）：
1. **`Chase Checking (•••• 4092)` 实时账户与冻结专户双栏**：
   - **主可用牌本（Liquid Balance）**：100% 实时读取 `c.bankroll`（在 `1-2` S2A 破产点精准呈现 `$23.20`，在 `3-2` 暴雨夜精准呈现 `$140.00`）；
   - **`I-539` 备签资金冻结子户（Frozen Visa Escrow）**：当进入 `1-2` S6 至 `4-1` 离境前（`stage.order` 为 3..9），在支票卡下方显式展示带琥珀锁标的独立卡片：**`USCIS Form I-539 B-2 Reserve · $12,000.00 [已冻结 · 不可用于牌桌买入]`**（直观解释为何主角在 `1-3` 明明赢了一万六却只能拿四千二活钱打线上！）；
   - **`29.99% APR` 信用卡紧急取现留痕（若 `ORIGIN_FUND === 'FUND_CARD'`）**：展示 `Chase Sapphire Cash Advance · Principal $2,000.00 · 29.99% APR` 结清状态回执；
   - **全五幕高反差环境叙事流水表（`STAGE_BANK_LEDGERS[stage.id]`）**：按当前章节渲染极具文学刺痛感的真实消费记录：
     - `1-1`：`Target Alhambra -$19.99 (Quilt)`、`Chevron I-5 Kettleman -$46.20`、`Employer Payroll Final +$0.00`；
     - `1-2`：`FedEx Office Valley Blvd $0.00 (Prepaid Return)`、`Savoy Kitchen (ATM/Zelle Rent Split) -$1,450.00`、以及对应 `ORIGIN_FUND` 的 `+$2,000.00` 入账与 `-$2,000.00` 归还水单；
     - `2-2`（名利场虚火）：**`REVIV WYNN SUITE NAD+ IV DRIP -$1,200.00`**、`WYNN ESPLANADE ATELIER -$6,800.00`、`ENCORE XS TABLE -$12,500.00`、紧挨着凌晨 `02:48` 的 **`TACOS EL GORDO LAS VEGAS -$11.50`**！
     - `3-2`（云泥断崖）：**`76 GAS #4109 PRE-AUTH $175.00 [DECLINED · 交易拒绝]`**、**`VALLEY STAR MOTEL -$85.00`**、**`COSTCO WHSE #0428 ROTISSERIE -$4.99`**！
     - `4-2` ～ `5-4`：台北/巴塞/澳门/济州参赛买入交割单与 `5-4` **`WSOP MAIN EVENT 1ST PLACE WIRE +$10,000,000.00`**。
2. **`Apple Wallet` 公路与跨洋票券夹**：按 `stage.order` 渐进收纳 `The Commerce Casino 会员红卡`、`WSOP Seat 42 参赛证`、`长荣航空 BR11 (LAX → TPE)`、`Iberia (BCN)`、`金光飞航船票 (HKG → MFM)`、`Triton Jeju 黑金通行证` 与 `WSOP Main Event Final Table 选手证`（附带动态条形码/二维码）。
3. **`Action Staking` 多签股份账本**：集中展示 `4-1` `[C9.2]` 经纪人权限状态、`4-2` 老臧 15% 平水换股单、`4-4` 济州岛 25% 直签备忘单，以及 `5-2/5-3` 若触发 `C14.1-A` 时的红色印章 **`[AGENT REVOKED · 代理权已法务终止]`**。

---

### 4.5 独立 App ⑤：专业版 `PokerAtlas` 实时排桌与盲注钟大盘（`phone-social-apps.mjs`）

在主屏幕挂载墨绿罗盘黑桃图标 **`PokerAtlas`**（`mode: 'pokeratlas'`），彻底告别生硬规则说明，按玩家当前所在城市（`stage.city`）实时渲染专业牌室大盘：
- **第 1 幕洛杉矶本地牌室大盘（严禁在 Act 1 列出高额直播私局！）**：
  - `Larry's / Gardena Card Club`（`$1/$2 NLH` 6 桌 · Waitlist 2；`$2/$3 NLH ($100–$300)` 9 桌 · `$6+$2 Drop`）；
  - `The Bicycle Casino · Bell Gardens`（`$2/$3 NLH` 14 桌；**`$5/$5 NLH ($300–$1,000) ★ 黄筹码主力场`** 11 桌 · Waitlist 5；`EZ Baccarat` 旁注警示）；
  - `The Commerce Casino`（`240 Tables · Zero Slot Machines`；`$5/$5 NLH` 28 桌；切页签可看 **`$400 Weekend Deepstack` 实时绿底盲注钟结构表** `Lv.14: 2,000/4,000/4,000 BBA · Avg Stack 148,000`）。
- **第 2 / 5 幕拉斯维加斯大道大盘**：`Bellagio ($10/$25 Uncapped · Time Rake $8/30m)`、`Wynn / Encore ($10/$25, $50/$100 Feature Table By Invite)`、`Horseshoe & Paris WSOP (Rule 64: Electronic Solver Assistance Strictly Prohibited At Rail)`。
- **第 4 / 5 幕跨洋巡回赛站点**：自动随台北、巴塞罗那、澳门、济州岛切换当地主赛盲注钟与剩余人数实况。

---

### 4.6 独立 App ⑥：`设置 Settings`（含 `Hammer2004` Wi-Fi 解谜）与职场微应用常驻集

1. **`设置 Settings`（`mode: 'settings'`）**：
   - **无线局域网（`Wi-Fi`）交互面板**：
     - 在 `2-1` 维加斯后街老酒店阶段（`stage.city === 'vegas'`），列表显示：
       - `Paradise_Motel_Guest`（信号 1 格 · 已限速 `512 kbps`）；
       - **`Room206_Fiber_5G`**（满格锁标 `WPA2 Enterprise`）——点击弹出原生密码输入框！当玩家根据 `02` 奇案三床头《基甸圣经·诗篇 37:21》线索输入 **`Hammer2004`** 时，校验通过切换为蓝色 `✓ 已连接（1,000 Mbps 低延迟光纤）`，立即写入 `c.axes.unlockedRoom206Wifi = true`、`onSave?.()`，并通过 `pushDynamicEvent` 触发隔壁 206 房 `Prof. Hal` 的破冰短信！
   - **蜂窝网络（`Cellular`）**：清晰展示 `主卡：AT&T (+1 408-555-0183)` 与 `副卡：Mint Mobile (+1 702-555-0149 · 接收二手交易与历史换绑短信)`。
   - **信息（`Messages`）回执状态**：直观展示当前已对哪些联系人关闭 `发送已读回执`。
2. **`CloudOps 云控制台`（`mode: 'cloudops'`）与第 1 幕硅谷职场微应用常驻化**：
   - **`CloudOps (us-west-2)`**：展示 `hospital-bid-watcher-agent` 容器运行日志与 `[C2.1]` 设定的模式；进入 `2-3` 后自动变为红底告警态 `CRITICAL: Upstream Hospital SSO Token Revoked (42d Zero Badge-In)`。
   - **`EquiView 券商` / `Slack` / `日历` / `领英`**：在实机主屏幕第 2 页或底部文件夹保留常驻入口，第 1 幕展示 `$42,000 Unvested RSU Forfeited` + `MU (美光) 实时行情`、`Slack SSO Access Revoked`、被清空的周会日历与领英 `$39.99/月` 访客付费墙；第 2 幕后自动加上“前司已封存 / 已转型职业牌手”时间印记，让整部手机成为贯穿 18 个月的人生博物馆。

---

## 五、Worker 1 ↔ Worker 2 零冲突动态插件桥接契约与验收标准

### 5.1 与 Worker 2 (`phone-puzzle-tools.mjs`) 的 1:1 标准工厂桥接契约

为了确保 **Worker 1 与 Worker 2 互不修改对方任何一行代码，且各自单独运行测试 100% 通过、合入后零摩擦合龙**，`web/ui/phone-apps.mjs` 按 `02` 卷 §1 锁定的标准工厂签名惰性实例化 `createPhonePuzzleTools`：

```javascript
// web/ui/phone-apps.mjs 内部惰性桥接器（对齐 02_ASTRA_SPEC §1 标准导出签名，独立运行时零报错回退）
let puzzleInstance = null;
let puzzleLoading = null;

function getPuzzleTools() {
  if (puzzleInstance) return puzzleInstance;
  const mod = globalThis.riverLabPuzzleTools;
  if (mod?.createPhonePuzzleTools) {
    mod.ensurePhonePuzzleStyles?.();
    puzzleInstance = mod.createPhonePuzzleTools(puzzleHostDeps);
    return puzzleInstance;
  }
  puzzleLoading ||= import('./phone-puzzle-tools.mjs').then(m => {
    m.ensurePhonePuzzleStyles?.();
    puzzleInstance = m.createPhonePuzzleTools(puzzleHostDeps);
    render();
    return puzzleInstance;
  }).catch(() => null);
  return null;
}
// 其中 puzzleHostDeps = { getCareer, getStage, getClock, sound, save, applyEffects, unlockThread, navigateHome: () => navigate('home'), openThread }
```
- **六大标准方法精确对接点（与 `02` 卷 §1 返回方法名 100% 字节级一致）**：
  1. **`camera` 模式**：优先调用 `pz.renderCameraMarkup(camera)` 与 `pz.mountCamera(root, camera)`（激活 `0.5x~3.0x` 光学变焦显影扫描），未加载时回退内置 `cameraView()`；
  2. **`photos` / `#iosPhotoViewer`**：优先调用 `pz.renderPhotoExifMarkup(photoId, state)` 与 `pz.mountPhotoExif(root, photoId, state)`（上滑 EXIF 五格抽屉 + UV 热点放大检视）；
  3. **`keypad`（电话拨号盘与视觉语音信箱 App）**：主屏幕新增绿色电话图标 `电话 (keypad)`；优先调用 `pz.renderPhoneKeypadMarkup(tab)` 与 `pz.mountPhoneKeypad(root)`（真双频 DTMF 盲打 `760-555-0198` + `*134088#` 及北美 SIT 空号三连音），否则回退内置通话与留言列表；
  4. **`notes`（加密备忘录、钟面死张画板与黑色硬壳方格本）**：内置备忘录顶部提供页签切换，直接挂载 `pz.renderLockedNoteMarkup(noteId)` / `pz.mountLockedNote`（`AA8819`）、`pz.renderClockTellBoardMarkup()` / `pz.mountClockTellBoard`（`3-2` `12点 A♠ / 3点 J♠`）与 `pz.renderBlackNotebookMarkup(pageIdx)` / `pz.mountBlackNotebook`（`1-2`～`5-4` 8 页手绘黑色硬壳方格本）；
  5. **`safari` 链上区块浏览器**：点击或搜索 `TxHash` / 水房结算单号时，挂载 `pz.renderLedgerExplorerMarkup(txOrCaseId)` 与 `pz.mountLedgerExplorer(root, txOrCaseId)`；
  6. **`settings` Wi-Fi 密码与 `X` 藏头诗校验**：优先调用 `pz.verifyWifiCipher(ssid, input)`（并内置 `ssid === 'Room206_Fiber_5G' && input.trim() === 'Hammer2004'` 本地双保险）与 `pz.inspectAcrosticPost(postId)`。

---

### 5.2 交付自检与自动化验收命令清单（Acceptance Criteria）

Worker 1 完成上述 6 个文件的编码后，必须逐项执行并通过以下硬核校验：

0. **真实原型联网考据核验（Web Reference Gate）**：
   - 确认已联网检索并对齐 `AxisStudios_TallGrass` 参考图及 iOS 18 `Messages`（含 `Not Delivered` 红叹号与混合群聊）、`Chase & Zelle®`、`PokerAtlas` 排桌列字段与盲注钟、`TwoPlusTwo` 引用框与红线图、`Instagram User not found` 与 `X` 串推连接线的真实官方布局字段，杜绝闭门臆造。
1. **文件边界与本地已有媒体资产零覆盖检查**：
   - `git status --short` 变更列表 **只能包含** `web/ui/phone.mjs`、`web/ui/phone-apps.mjs`、`web/ui/phone-social-apps.mjs`、`web/ui/screenlife-icons.mjs`、`web/css/phone-apps.css`、`web/css/phone-social-apps.css` 这 6 个文件；严禁修改或覆盖 `web/assets/photos/**`（已有 81 张图片）、`web/assets/backdrops/**`（已有 22 张底图）及 `screenlife-ch1*.mjs`！
2. **v3 红线与零 Emoji 静态扫描**：
   - 扫描 6 个文件：旧版废名（`Elena`、`林小北`、`陈默`、`阿哲`）作为展示文案命中数为 **`0`**；国内非原生绿色聊天软件字样命中数为 **`0`**；第 1 幕（`stage.order <= 3`）下 `@sora.35mm` 曝光数为 **`0`**；UI 模板内 Emoji 字符数为 **`0`**（全部采用 crisp inline SVG）。
3. **全量单元测试与布局 E2E 回归零报错**：
   - 运行 `node tests/run.mjs` —— 全部核心单测 `100% PASS`；
   - 运行 `node tests/e2e-phone-ui-layout.test.mjs` —— 侧边栏手机唤醒、未读气泡、显式切屏、Mock DOM 无头同步渲染与响应式布局断言 `100% PASS`；
   - 运行 `node tests/e2e-campaign-script.test.mjs` —— 全战役流程与第 1 幕 Screenlife 衔接 `100% PASS`；
   - 运行 `node build.mjs` —— 打包构建零语法与静态引用错误。
