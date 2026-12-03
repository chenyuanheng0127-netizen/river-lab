# 《River Lab · 查士丁尼大满贯》面向 GPT (`6.2 Astra`) 全量插画与照片绘制施工规范（04）
## —— Axis Studios《The Tall Grass》美式厚涂油画视觉圣经、本地 103 项既有资产防覆盖映射与 77 项增量缺失资产精确绘制单

- **文档编号**：`docs/asset_pipeline/04_GEMINI_IMAGE_PROMPT_BIBLE.md`（按主创 `#27`、`#29`、`#30` 最新指令升级为 **GPT / `6.2 Astra` Worker 4 专属绘制施工圣经**）
- **对口执行单元**：**Astra Worker 4 (`astra-tallgrass-illustrations` · `gpt-6.2-astra` `xhigh`)**
- **必看最高视觉基准参考图（主创钦定原链接，生成与绘制前必须先联网拉取拆解此原图画风）**：  
  👉 **`https://www.animationmagazine.net/wordpress/wp-content/uploads/AxisStudios_TallGrass_002-1-1000x600.jpg`**  
  *(出处：Netflix《Love, Death + Robots》S2E5《The Tall Grass / 高草丛》，Axis Studios 出品，艺术总监 Bram Sels)*

---

## 零、最高工程铁律：先搜原型再施工、独占文件边界与“零覆盖”死锁契约

> [!CAUTION]
> **红线一：100% 保护本地已有媒体资产，严禁覆盖任何既有文件！（主创 `#29` 最高指令）**
> 经全量扫描，当前仓库已存在 **`81` 个 `web/assets/photos/*` 文件** 与 **`22` 个 `web/assets/backdrops/*` 文件**（合计 **103 项本地既有视觉资产**），以及 `10` 首 BGM 与 `1,139` 条配音文件。
> 1. **严禁修改或重新运行旧脚本 `tools/generate-story-photos.mjs`**（该脚本会无条件重写既有照片！）。
> 2. **Astra Worker 4 必须新建独立增量脚本 `tools/generate-tallgrass-illustrations.mjs`**，仅针对本规范第二、三章列出的 **本地尚不存在的增量缺失资产（`61` 张 `photos` + `16` 张 `backdrops` = `77` 张 Net-New 主资产，与 `01/02/03` 路径及 UV 热点 100% 像素级合龙）** 执行绘制落盘。
> 3. **代码级强制防覆盖锁**：写入任何目标路径前，必须执行 `if (fs.existsSync(outPath)) { console.log('[SKIP PROTECTED]', outPath); continue; }`，并在脚本首尾对既有 103 个文件做 SHA-256 哈希快照比对，确保既有资产 **0 字节变动**！

> [!IMPORTANT]
> **红线二：先联网搜真实原型再下笔（Mandatory Web Reference Gate · 主创 `#30` 硬性铁律）**
> **严禁凭记忆或刻板印象盲画任何物体、地标或单据！** `6.2 Astra` 在编写绘制代码或生成每一张插画之前，**必须先联网搜索（Web Search / Fetch）**：
> 1. 先拉取并拆解主创钦定视觉母版原图 `https://www.animationmagazine.net/wordpress/wp-content/uploads/AxisStudios_TallGrass_002-1-1000x600.jpg`（Bram Sels 硬朗雕塑块面、方向性厚涂油画笔触、暖琥珀提灯 vs 普鲁士深靛暗部强光比）；
> 2. 对每张待绘资产中的现实物体逐一联网查证真实原型版式与结构比例——包括但不限于：**五号公路 Citadel Outlets 古亚述带翼公牛浮雕墙、加州 DMV AB-516 纸质临时牌照版式、范奈斯私人机库通行贴、约书亚树 Cholla 仙人掌与里程牌、1985 年上海译文版《英华大词典》双栏排版、加州 Baker 134 英尺三柱式巨型温度计、Barstow Harvey House 红砖拱廊、90 年代老沙丘赌场粘土泥码、港式明炉挂鸭档、好市多 `$4.99` 黑色底座透明盖烤鸡盒、Tacos El Gordo 旋转烤猪肉柱**——在工作日志核实真实特征后再下笔绘制！

> [!IMPORTANT]
> **红线三：四路 Astra Worker 独占文件边界（100% 零交集 `Disjoint Ownership`）**
> - **Worker 4 (`astra-tallgrass-illustrations`) 唯一合法写入范围**：
>   - `tools/generate-tallgrass-illustrations.mjs` *(新建增量生成与校验工具)*
>   - `web/assets/photos/<仅限增量缺失新文件名>.jpg` *(61 张主图 + 2 枚跨卷兼容软别名)*
>   - `web/assets/backdrops/<仅限增量缺失新文件名>.jpg` *(16 张)*
> - **Worker 4 绝对禁区**：严禁触碰 `web/ui/**`（归属 Worker 1/2/3）、`web/css/**`、`web/core/**`、`tools/generate-story-photos.mjs`、`web/assets/bgm/**`、`web/assets/voice/**` 及任何 `docs/**` 文件；全卷资产严守 `CLAUDE.md` v3 铁律（**100% 原生 iOS 信息生态，画面内严禁出现任何国内绿色社交软件 UI、二维码、红包或旧版废弃人名**）。

---

### 0.1 Axis Studios《The Tall Grass》统一美式油画视觉母版指令（Master Style Prompt）

所有增量绘制的 2D 照片附件、IG 帖子/头像、取证原图与章节底图，统一注入以下视觉母版前缀（针对纯手机屏幕截图类卡片则采用同色板暗调高质感渲染 + 真实屏幕像素微距亚像素肌理）：

#### 【英文母版前缀 `TALL_GRASS_MASTER_PREFIX_EN`】
```text
Reference aesthetic: https://www.animationmagazine.net/wordpress/wp-content/uploads/AxisStudios_TallGrass_002-1-1000x600.jpg — In the signature painted visual style of Axis Studios' "The Tall Grass" (Art Director Bram Sels): stylized American neo-noir & Southwest road-movie oil illustration, every frame a painting. Sculpted angular planar geometry, chiseled architectural and facial facets, rich visible impasto brushwork and dry-brush canvas texture, dramatic chiaroscuro rim lighting contrasting warm sodium-amber (#E88B28 / #F4A940) and tungsten gold against deep Prussian indigo (#0D1B2A), slate teal (#1B3A4B), and asphalt shadow. Tactile 35mm film grain, atmospheric haze, gritty contemporary realism. Strictly NO anime, NO cel-shading, NO glossy plastic airbrushed skin, NO flat vector clipart, NO watermarks.
```

#### 【中文美术把关要诀 `TALL_GRASS_STYLE_RULES_ZH`】
1. **体块如刀削、笔触可见**：像美式图像小说与经典油画概念图一样，用果断的冷暖色块转折塑造车体、山脊、桌面筹码与人物侧影，保留粗粝油画刀与干刷笔触，拒绝光滑塑料 AI 感。
2. **黄金琥珀 × 普鲁士深蓝强光比**：无论是北湾雨夜车窗、莫哈韦黄昏公路、维加斯后街霓虹、山谷大道防弹玻璃加油窗还是北京凌晨手电筒书桌，始终用一束明确的暖光切开深冷暗部。
3. **解谜关键文字 100% 锐利可读（Forensic Sharpness Override）**：凡属 **Tier P0 取证与解谜原图**，画面中的里程牌、白板工单号、加州纸临牌、机库贴纸、怀表指针与词典批注必须在高清局部放大（`2.5x–4.0x`）下边缘清晰、拼写零错误！

### 0.2 `tools/generate-tallgrass-illustrations.mjs` 标准防覆盖工程骨架

Worker 4 编写生成脚本时，必须内建以下防覆盖校验与双模式回退管线（优先调用环境中可用的 OpenAI Image API `gpt-image-1` 结合参考图风格指令生成高精原图；若在离线沙盒运行，则使用高密度分层 SVG 几何油画笔触滤镜 `feTurbulence + feDisplacementMap + 多层冷暖硬边体块光影` 经 macOS 原生 `sips` 编译为高锐度真 JPEG，绝不输出空白占位框）：

```javascript
import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';

const sha256 = (p) => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');

export function snapshotExistingAssets(dirs) {
  const lockMap = new Map();
  for (const dir of dirs) {
    if (!fs.existsSync(dir)) continue;
    for (const f of fs.readdirSync(dir)) {
      const full = path.join(dir, f);
      if (fs.statSync(full).isFile()) lockMap.set(full, sha256(full));
    }
  }
  return lockMap;
}

export function verifyProtectedAssets(lockMap) {
  for (const [file, digest] of lockMap.entries()) {
    if (!fs.existsSync(file) || sha256(file) !== digest) {
      throw new Error(`[FATAL] Protected existing asset was modified or deleted: ${file}`);
    }
  }
}
```

---

## 一、本地既有 103 项媒体资产全量盘点与只读保护映射表（Read-Only Reuse · 严禁覆盖）

### 1.1 `web/assets/photos/` 本地已有全部 81 个文件核验与剧本绑定表

以下 **81 个文件已存在于 `web/assets/photos/`**，Worker 1/2/3 直接按路径引用，**Worker 4 严禁覆盖或重生成**：

| 序号 | 本地已有文件名 (`web/assets/photos/`) | 字节数 | 状态标记 | 对应章节 / App / 剧情复用映射说明 |
| :-: | :--- | :---: | :---: | :--- |
| 1–12 | `ig_zoey_avatar.jpg`, `ig_zoey_courthouse_steps.jpg`, `ig_zoey_newsroom_late.jpg`, `ig_zoey_brooklyn_diner.jpg`, `ig_zoey_pier_camera.jpg`, `ig_zoey_usc_hoodie_2023.jpg`, `ig_zoey_bar.gif`, `ig_zoey_bar_1.jpg`, `ig_zoey_hotel.gif`, `ig_zoey_hotel_1.jpg`, `ig_zoey_tv.gif`, `ig_zoey_tv_1.jpg` | `29KB–2.89MB` | **`[本地已有·严禁覆盖]`** | `1-1` S9 至 `5-4` `@zoey.w` 头像、法院台阶、深夜编辑部、2023 南加大红卫衣旧照及 3D 视频动态帧（注：缺失的 `ig_zoey_bar_2.jpg` 已列入第二章增量补齐！） |
| 13–15 | `zoey_courthouse_coffee.jpg`, `zoey_usc_mug_2023.jpg`, `ig_kevin_openai_lobby.jpg` | `115KB–200KB` | **`[本地已有·严禁覆盖]`** | `1-1` S9 `@zoey.w` 咖啡/红马克杯照与 `@kevin.infra` 入职胸牌照（`SOC_IG_1_1_KEVIN_BADGE` 直接复用 `ig_kevin_openai_lobby.jpg`！） |
| 16–24 | `layoff_box_badge.jpg`, `accord_odometer_160k.jpg`, `alhambra_balcony_dawn_beers.jpg`, `sgv_99ranch_rain.jpg`, `sgv_folding_chair_chips.jpg`, `danny_taco_truck.jpg`, `danny_chip_rack.jpg`, `la_rent_money_order.jpg`, `commerce_ante_structure_sheet.jpg` | `74KB–126KB` | **`[本地已有·严禁覆盖]`** | 第 1 幕 `1-1` 阿杰副驾湿工牌纸箱照、旧雅阁里程表、阿罕布拉锁屏壁纸、一楼车库折叠椅筹码、山谷大道餐车、`1-2` 房租回执与 Commerce 盲注表 |
| 25–31 | `mom_braised_ribs.jpg`, `mom_dad_parcel.jpg`, `mom_sausage_balcony.jpg`, `mom_typhoon_tv.jpg`, `mom_winter_balcony.jpg`, `dad_nvidia_loss_crop.jpg`, `dad_oxford_notes.jpg` | `56KB–115KB` | **`[本地已有·严禁覆盖]`** | `1-1` 至 `4-4` 老妈排骨、晒腊肠、老爸包裹、台风电视预报、冬季阳台及老陈头期权亏损/历史笔记基础图 |
| 32–42 | `online_4table_hud.jpg`, `cajon_pass_sunrise.jpg`, `vegas_i15_dawn.jpg`, `wsop_seat_card_table42.jpg`, `vegas_convention_corridor.jpg`, `wspt_feature_lights.jpg`, `hcl_rfid_seat1_felt.jpg`, `justin_6max_river_call_35mm.jpg`, `danny_stream_tv.jpg`, `bay101_rain_neon.jpg`, `vegas_19f_ice_machine_35mm.jpg` | `58KB–119KB` | **`[本地已有·严禁覆盖]`** | `1-3` 四桌终端壁纸、`2-1` 卡洪山口晨光、`I-15` 黎明、42 号桌座位卡、马蹄铁长廊、`2-2/2-3` 直播灯与 `6-Max` 抓鸡胶片、19 楼制冰机 |
| 43–48 | `sora_vegas_neon_profile.jpg`, `sora_mulholland_dusk.jpg`, `sora_contax_mirror.jpg`, `sora_darkroom_ruby.jpg`, `sora_19f_soda.jpg`, `sora_barcelona_wind.jpg` | `86KB–117KB` | **`[本地已有·严禁覆盖]`** | 第 2～4 幕 `Sora`（`@sora.35mm`）六宫格胶片照与巴塞罗那海风照（严守第 1 幕锁定不可见、`3-2` 后主页清空！） |
| 49–56 | `beverly_champagne_chips.jpg`, `beverly_dark_ridge_gate.jpg`, `beverly_gate_rain.jpg`, `beverly_arm_patent.jpg`, `motel_204_neon.jpg`, `el_monte_laundromat.jpg`, `twoplustwo_redline_graph.jpg`, `justinian_escrow_receipt.jpg` | `53KB–104KB` | **`[本地已有·严禁覆盖]`** | 第 3 幕半山香槟筹码、雨夜铁门、发牌臂铭牌、`$85` 旅馆 204 霓虹、投币洗衣房，及 `4-1` 14.28 万手红线图与 `$300K` 锁仓回执 |
| 57–72 | `pacific_wing_dawn.jpg`, `taipei_raohe_lanterns.jpg`, `taipei_beef_noodle.jpg`, `taipei_trophy_case.jpg`, `barcelona_cafe_croissant.jpg`, `barcelona_port_dusk.jpg`, `ept_golden_envelopes.jpg`, `macau_ferry_ticket.jpg`, `macau_cotai_storm.jpg`, `macau_main_bracelet.jpg`, `jeju_basalt_fog.jpg`, `jeju_tangerine_tea.jpg`, `jeju_squid_plaque.jpg`, `kpc_hu_obsidian_trophy.jpg`, `wsop_bracelet_dawn.jpg`, `cousin_steak_group_crop.jpg` | `46KB–148KB` | **`[本地已有·严禁覆盖]`** | 第 4～5 幕跨太平洋机翼晨曦、台北夜市/牛肉面/奖杯、巴塞可颂/海港、澳门船票/台风、济州玄武岩/橘子茶、WSOP 晨光金手链及 `4-3` 表哥借口配图 |
| 73–76 | `monaco_marina_night.jpg`, `oceanside_pier_fog.jpg`, `phoenix_desert_sunset.jpg`, `reno_snow_lodge.jpg` | `71KB–131KB` | **`[本地已有·严禁覆盖]`** | 公路旅途相册环境沉积层与陌生人摄影号 `@mojave.grain` 历史九宫格填充复用图！ |
| 77–81 | `chen_offer_crop.jpg`, `douyin_vegas_rumor_crop.jpg`, `lin_window_leak.jpg`, `north_collusion_chart.jpg`, `north_solver_3am.jpg` | `57KB–113KB` | **`[本地已有·只读保留防404]`** | 旧稿历史兼容文件：磁盘原样保留严禁删除修改，但 v3 新 UI 与新对话树不再主动绑定旧文件名（均已由第二章纯净新资产替代） |

### 1.2 `web/assets/backdrops/` 本地已有全部 22 个第 1 幕底图保护表
以下 **22 个第 1 幕场景底图**全部原样保留复用，**严禁覆盖**：
`ch1_bay_campus_rain_windshield.jpg`, `ch1_turnstile_red_lobby.jpg`, `ch1_campus_rearview_rain.jpg`, `ch1_sunnyvale_balcony_dusk.jpg`, `ch1_sunnyvale_balcony_night.jpg`, `ch1_sunnyvale_porch_knock.jpg`, `ch1_i5_central_valley_road.jpg`, `ch1_tejon_la_basin_skyline.jpg`, `ch1_alhambra_balcony_day.jpg`, `ch1_alhambra_balcony_sunset.jpg`, `ch1_alhambra_balcony_night_skyline.jpg`, `ch1_valley_blvd_garage_exterior.jpg`, `ch1_zhou_garage_interior.jpg`, `ch1_2_alhambra_fedex_strip.jpg`, `ch1_2_savoy_valley_noon.jpg`, `ch1_2_citadel_i5_drive.jpg`, `ch1_2_commerce_floor_panorama.jpg`, `ch1_2_montage_graveyard_racks.jpg`, `ch1_2_montage_yellow_pot.jpg`, `ch1_2_montage_cage_cashout.jpg`, `ch1_2_commerce_rooftop_night.jpg`, `title_cover_ghibli.jpg`。

---

## 二、派发 `6.2 Astra`（Worker 4）增量新建清单 A：`web/assets/photos/` 缺失照片与证物绘制规格（61 张 Net-New Only · 与 `01` & `02` 路径及 UV 热点 100% 锁死！）

### Tier P0：跨媒体悬疑解谜与主线核心铁证高分原图（15 张 · 先搜真实原型，严格锁死 `02` 归一化 UV 热点坐标 `{x, y, r}`！）

> **Tier P0 动笔前强制联网查证真实原型清单（Web Search Queries）**：
> - `P0-01`: `"Citadel Outlets Commerce CA Neo-Assyrian winged bull relief wall I-5"`
> - `P0-02`: `"California DMV AB-516 paper temporary license plate layout"` + `"Wynn Encore North VIP valet porte-cochere"` + `"Van Nuys Airport KVNY hangar windshield decal"`
> - `P0-03`: `"corporate glass breakroom erased dry-erase whiteboard marker ghosting"`
> - `P0-04`: `"run-flat tire shredded sidewall on hydraulic shop lift"`
> - `P0-05`: `"Leuchtturm1917 dotted/squared notebook poker hand diagram fountain pen"`
> - `P0-06`: `"1985 上海译文出版社 英华大词典 内页 双栏排版"`（1985 Shanghai Translation Publishing House English-Chinese Dictionary two-column page）
> - `P0-07`: `"Joshua Tree 29 Palms blooming cholla cactus green milepost sign"`
> - `P0-08 ~ P0-15`: `"Los Angeles Superior Court pleading paper header"` / `"Baker California 134ft World's Tallest Thermometer brass plaque"` / `"vintage tarnished pocket watch cracked crystal"` / `"hotel room Gideons Bible Psalm 37 page"` / `"1990s Dunes Casino Las Vegas clay $5000 poker chip"` / `"Caltech Palomar Pasadena astronomy dome sunrise"` / `"Citadel Outlets Neo-Assyrian stone pillar base sunset shadow"`

---

#### `P0-01`｜`web/assets/photos/ig_mojave_exit130_rain.jpg`
- **归属章节与模块**：`1-1` 末 ～ `1-2` ｜ `Instagram` `@mojave.grain` 2025-09-14 置顶九宫格第 3 张（1:1 锁死 `01` L92 & `02` `PHOTO_IG_MOJAVE_EXIT130`）
- **尺寸与画幅**：`1080 × 1350 px`（`4:5` 高清胶片竖图，供双指 `2.2x–4.0x` 放大检视）
- **构图、色调与《Tall Grass》光影**：暴雨初歇的洛杉矶东区五号州际公路辅路低角度贴地构图。上方为深靛灰雨云裂开一道滚烫的琥珀金红落日（`17:45` 斜射角），下方为柏油路积水洼，水中如油画刀刮擦般倒映着古亚述王宫带翼公牛（Lamassu）米黄色浮雕城墙。
- **硬性解谜像素与 UV 热点对齐（必须精准落位在左下角 `{x: 0.18, y: 0.74, r: 0.12}`！）**：
  1. 左下角 `{x: 0.18, y: 0.74}` 积水倒影与护栏检修桩清晰印着：**`EXIT 130 · LA-130-19`**；
  2. 紧邻石柱下方锈蚀公路测量铁牌边缘，有手写黑色油性马克笔字迹：**`WING-L4 // 17:45 SUNSET SHADOW`**。
- **GPT (`6.2 Astra`) 绘制指令 Prompt**：
  > `[TALL_GRASS_MASTER_PREFIX_EN]` Low-angle 4:5 vertical medium-format film composition along Interstate 5 East LA after a rainstorm at 17:45 sunset. Massive carved Neo-Assyrian winged bull (Lamassu) stone palace relief wall glowing in fierce golden-amber low sunlight against deep Prussian-blue storm clouds, reflected upside-down in a wide oil-sheen asphalt puddle. At exact lower-left UV region (x=0.18, y=0.74): a highway sign and yellow milepost reading "EXIT 130 · LA-130-19" alongside a weathered survey plate marked in sharp black ink "WING-L4 // 17:45 SUNSET SHADOW". Heavy impasto puddle ripples and gritty highway texture.

---

#### `P0-02`｜`web/assets/photos/zoey_wynn_bentley_200mm.jpg`
- **归属章节与模块**：`2-2` `2026-06-13 01:15 PDT` ｜ `iMessage` `Zoey` 原图对峙（1:1 锁死 `01` L94 & `02` `PHOTO_ZOEY_WYNN_VALET`）
- **尺寸与画幅**：`1440 × 960 px`（`3:2` 200mm 长焦压缩景深高感夜拍原图）
- **构图、色调与《Tall Grass》光影**：隔着双车道灌木暗影偷拍的 `70-200mm @ 200mm f/2.8` 侦探视角。永利 Encore 北侧 VIP 落客区暖琥珀顶棚灯光切开午夜深蓝阴影：左侧穿合身暗纹黑衬衫的年轻华人男子（Justin）正俯身替酒红露背丝绸礼服的女子（Sora）拉住一辆**黑色宾利（Black Bentley）**车门；后窗半降露出 **Victor Hale** 半张温和却算计的笑脸。
- **硬性解谜像素与三处归一化 UV 热点锁死（100% 匹配 `02` L158 & L300！）**：
  1. **UV `{x: 0.72, y: 0.66, r: 0.11}`（宾利右侧车尾牌照区）**：加州白纸临时牌照清晰可读 **`CA TEMP · BD94K21`**，牌照框小字 **`VESPERA FLEET LLC // COLDWATER CYN`**；
  2. **UV `{x: 0.54, y: 0.41, r: 0.09}`（挡风/侧窗角）**：菱形反光通行贴纸清晰可读 **`KVNY - HANGAR 7`**；
  3. **UV `{x: 0.33, y: 0.58, r: 0.09}`（左侧男主搭门左手背）**：贴着刚拔掉 `$1,200 NAD+` 静脉针留下的**白色医用止血圆棉签贴**。
- **GPT (`6.2 Astra`) 绘制指令 Prompt**：
  > `[TALL_GRASS_MASTER_PREFIX_EN]` Candid 3:2 200mm f/2.8 telephoto surveillance photograph at 1:11 AM outside Wynn North VIP valet lane, warm tungsten-amber canopy light slicing into deep indigo night. At left-center (x=0.33, y=0.58), a 28-year-old East Asian man in a dark shirt holds open the door of a Black Bentley for a woman in a crimson backless silk gown, with a small white circular IV medical tape pad clearly visible on the back of his left hand; silver-haired financier smiling in rear window shadow. At wind-corner (x=0.54, y=0.41), a crisp decal reads "KVNY - HANGAR 7". At rear bumper right (x=0.72, y=0.66), a California temporary paper plate sharply reads "CA TEMP BD94K21" framed by "VESPERA FLEET LLC // COLDWATER CYN".

---

#### `P0-03`｜`web/assets/photos/x_null_bldg4_whiteboard.jpg`
- **归属章节与模块**：`1-2/1-3` ｜ `X` `@null_pointer_409` 主页背景白板图（1:1 锁死 `01` L94 & `02` `PHOTO_RISK8841_BOARD`）
- **尺寸与画幅**：`2048 × 1152 px`（`16:9` 高清横图）
- **构图与硬性 UV 热点（精准落位右下角 `{x: 0.81, y: 0.79, r: 0.13}`！）**：硅谷北湾 4 号楼凌晨空荡荡的玻璃茶水间，冷青玻璃雨痕与咖啡机孤零零的琥珀待机灯；墙上大白板布满仓促板擦抹痕，**右下角 `{x: 0.81, y: 0.79}` 未擦净的深蓝马克笔残影**放大清晰可读：**`JIRA-RISK-8841 // BOT_TRAFFIC_31%_UNBILLED`**。
- **GPT (`6.2 Astra`) 绘制指令 Prompt**：
  > `[TALL_GRASS_MASTER_PREFIX_EN]` Wide 16:9 cinematic oil-painted photograph (2048x1152) of an empty Silicon Valley Bldg 4 office breakroom at 3:30 AM. Cold slate-blue rain on glass walls, an espresso machine glowing with a lone amber LED on the left, and a wall whiteboard smeared with eraser streaks. At exact bottom-right UV (x=0.81, y=0.79), un-erased dark-blue marker text remains sharply legible: "JIRA-RISK-8841 // BOT_TRAFFIC_31%_UNBILLED".

---

#### `P0-04`｜`web/assets/photos/danny_fake_blowout_tire.jpg`
- **归属章节与模块**：`3-1` `2026-07-19 15:35 PDT` ｜ `iMessage` `Danny` 谎报补胎截留 `$800` 的盗图（1:1 锁死 `01` L94 & `02` `PHOTO_DANNY_FAKE_TIRE`）
- **尺寸与画幅**：`1280 × 960 px`（`4:3` 手机盗图）
- **构图与硬性 UV 破绽热点（精准落位右下背景 `{x: 0.65, y: 0.72, r: 0.15}`！）**：汽修铺举升机上撕裂的防爆轮胎；**在 `{x: 0.65, y: 0.72}` 处埋入铁证破绽**：修理厂背景墙挂着**俄亥俄州（OHIO）旧车牌**且地面散落着**干燥红黄秋枫叶**（配合 EXIF `Samsung Galaxy S23 Ultra · 2025-11-08 · i.redd.it/tire_blowout_mechanic_99.jpg` 双杀抓包！）。
- **GPT (`6.2 Astra`) 绘制指令 Prompt**：
  > `[TALL_GRASS_MASTER_PREFIX_EN]` 4:3 smartphone photo inside a roadside tire garage under harsh amber worklamps: a shredded run-flat tire on a hydraulic lift. At lower-right background UV (x=0.65, y=0.72), unmistakable visual tells appear: dry autumn red maple leaves on dry concrete and an "OHIO" license plate nailed to the brick wall, proving it was stolen from a Midwest autumn post.

---

#### `P0-05`｜`web/assets/photos/notebook_p19_clock_muck.jpg`
- **归属章节与模块**：`3-2` `2026-07-26 02:55 PDT` → `08:55 PDT` ｜ 暴雨夜 `$85` 汽车旅馆复盘死张处刑手绘页（检定门 `G1` 产出 `CLUE_CLOCK_TELL`、`02` 单元 2C、`03` `Tree Z-06`）
- **尺寸与画幅**：`1080 × 1350 px`（`4:5` 微距俯拍）
- **构图与硬性细节**：老汽车旅馆昏黄床头灯与窗外红蓝霓虹余光下，翻开的**黑色硬壳方格本第 19 页**（纸角沾着半滴好市多 `$4.99` 烤鸡留下的琥珀色油印）。黑色钢笔凌厉画出椭圆牌桌与钟面刻度：`Seat 4 (Sora): Muck @ 12:00 -> A♠ DEAD`、`Seat 2 (Victor): Muck @ 03:00 -> J♠ DEAD`、`Board: T♠ 7♠ 3♣ 2♠ 5♦`、`Seat 6 (Marcus): K♠ 8♠ = 100% NUTS`。
- **GPT (`6.2 Astra`) 绘制指令 Prompt**：
  > `[TALL_GRASS_MASTER_PREFIX_EN]` Overhead macro illustration of an open black hardbound graph-paper notebook (marked "P.19") on a cheap motel table at 3 AM, lit by a warm amber bedside bulb and deep blue rain shadows. Drawn in sharp black ink: an oval poker table overlaid with a clock face labeled "12:00 = A♠ DEAD (Seat 4)", "03:00 = J♠ DEAD (Seat 2)", "Board: T♠ 7♠ 3♣ 2♠ 5♦", and "K♠ 8♠ -> 100% NUTS vs Q♠ 9♠", with a faint amber grease smudge at corner.

---

#### `P0-06`｜`web/assets/photos/dad_1985_dict_checkraise.jpg`
- **归属章节与模块**：`5-3` `2027-07-16 23:48 PDT`（北京 `03:40 CST` 发）｜ `老陈头` 凌晨手电筒查词典实拍图（1:1 锁死 `01` L94 & `02` `PHOTO_DAD_DICT_1985`）
- **尺寸与画幅**：`1080 × 1440 px`（`3:4` 竖幅）
- **构图与硬性 UV 热点（中央 `{x: 0.48, y: 0.52, r: 0.18}`！）**：深靛青色的北京老式书房凌晨暗影中，一束暖白手电筒光斑正中 `{x: 0.48, y: 0.52}` 照亮泛黄卷边的 **1985 年版《英华大词典》**，木头铅笔在 `check (检查)` 与 `raise (举起)` 旁画着歪扭星号与横线；旁边压着黑框老花镜与半张香烟盒银锡纸，圆珠笔写着：**`check-raise = 检查并举起`**。
- **GPT (`6.2 Astra`) 绘制指令 Prompt**：
  > `[TALL_GRASS_MASTER_PREFIX_EN]` Vertical chiaroscuro oil-painted photograph of an elderly father's wooden study desk in Beijing at 3:40 AM. Dark Prussian-blue room pierced by a single warm-amber flashlight beam centered at (x=0.48, y=0.52) illuminating a yellowed 1985 hardcover "English-Chinese Dictionary". Wooden pencil underlines and stars mark "check (检查)" and "raise (举起)". Beside it sit vintage black-rimmed reading glasses and a flattened silver-foil cigarette liner with earnest ballpoint Chinese notes "check-raise = 检查并举起".

---

#### `P0-07`｜`web/assets/photos/equinox_joshua_tree_mile114.jpg`
- **归属章节与模块**：`1-2` `2026-03-20 20:44 PDT` ｜ `SMS/MMS` `+1 (760) 555-0194` Evelyn 春分纪念日错发彩信（1:1 锁死 `01` L94 & `05` `SOC_STR_EQUINOX_JOSHUA_TREE`）
- **尺寸与画幅**：`1280 × 960 px`（`4:3` 横幅公路夜景）
- **构图与硬性细节**：莫哈韦沙漠边缘约书亚树 29 Palms 紫黑色的春分苍穹与厚涂星河；前景是掉漆 1998 款福特 Ranger 皮卡放平的后挡板，搁着**两只磕瘪的旧铝制露营杯**；车灯暖金光束照亮绿底白字反光路牌 **`MILE 114`** 与盛开鹅黄花朵的仙人掌。
- **GPT (`6.2 Astra`) 绘制指令 Prompt**：
  > `[TALL_GRASS_MASTER_PREFIX_EN]` Horizontal American Southwest night landscape in Joshua Tree / 29 Palms on the spring equinox. Deep indigo-violet starry sky painted with bold expressive strokes. Foreground weathered pickup tailgate holds two dented vintage aluminum camping mugs steaming faintly; warm amber headlight beams illuminate a green highway milepost reading "MILE 114" beside blooming yellow cholla cactus flowers.

---

#### `P0-08` ～ `P0-15`｜其余 8 张跨媒体相机变焦显影（`CAMERA_OPTICAL_SCAN`）与反伙牌证物原图

| 编号 | 精确文件名 (`web/assets/photos/`) | 章节 / 模块与锁死 UV 热点 | 尺寸画幅 | 构图光影与硬性可读像素细节 + GPT (`6.2 Astra`) 核心 Prompt 指令 |
| :-: | :--- | :---: | :---: | :--- |
| **`P0-08`** | `zoey_vespera_court_redacted.jpg` | `2-2` `Tree Z-04`<br/>Zoey 撤诉回执缩略图 | `960×1280`<br/>(`3:4`) | **硬性要求（零剧透铁律！）**：粗黑马克笔涂掉原告人名，仅清晰可读 `SUPERIOR COURT OF CALIFORNIA · COUNTY OF LOS ANGELES` 与关联方 `VESPERA FLEET LLC`（**严禁出现 Cayman / Vespera Ridge / $400k！**）。<br/>**Prompt**: `[TALL_GRASS_MASTER_PREFIX_EN] Noir close-up of a California Superior Court legal filing under warm amber lamp light, black marker redactions, sharp text reading "SUPERIOR COURT OF CALIFORNIA" and "VESPERA FLEET LLC".` |
| **`P0-09`** | `zoey_cayman_vespera_flow.jpg` | `4-1` `[C9.3]`<br/>开曼白手套资金链图 | `1280×960`<br/>(`4:3`) | **硬性要求**：圣盖博牛腩面桌角调查拓扑图：`VESPERA FLEET LLC (CA)` → `VESPERA RIDGE LP (CAYMAN ISLANDS)` → `ARCHIPELAGO CLEARING (MANILA)`。<br/>**Prompt**: `[TALL_GRASS_MASTER_PREFIX_EN] Investigative financial flow diagram on a humble diner table under warm tungsten light connecting "VESPERA FLEET LLC (CA)" -> "VESPERA RIDGE LP (CAYMAN)" -> "ARCHIPELAGO CLEARING (MANILA)".` |
| **`P0-10`** | `pz_cam_baker_thermometer.jpg` | `1-3` `02` `SCAN_BAKER_THERMOMETER`<br/>**UV `{x:0.50, y:0.78, r:0.15}`** | `1080×1920`<br/>(`9:16`) | **硬性要求（1:1 锁死 `01` & `02`）**：`I-15` 贝克镇三柱式 134 英尺巨型温度计仰拍，**底部中央 `{x:0.50, y:0.78}` 黄铜纪念铭牌清晰可读 `HEIGHT: 134 FEET — 134°F RECORD (1913)`**。<br/>**Prompt**: `[TALL_GRASS_MASTER_PREFIX_EN] Vertical 9:16 low-angle desert painting of the 3-pole 134-foot World's Tallest Thermometer in Baker CA against cobalt-indigo sky; at bottom-center (x=0.50, y=0.78), a weathered brass plaque sharply reads "HEIGHT: 134 FEET — 134°F RECORD (1913)".` |
| **`P0-11`** | `pz_cam_pawn_hamilton_0419.jpg` | `2-1` `02` `SCAN_VEGAS_PAWN_WATCH`<br/>**UV `{x:0.22, y:0.76, r:0.13}`** | `1280×960`<br/>(`4:3`) | **硬性要求（1:1 锁死 `02`）**：维加斯后街 `Silver Dollar` 当铺防弹橱窗微距，**左下角 `{x:0.22, y:0.76}` 裂纹汉密尔顿铜怀表停在 `04:19`，底下压着红联当票 `TICKET #LV-0919 · SMS +1 (702) 555-0173`**。<br/>**Prompt**: `[TALL_GRASS_MASTER_PREFIX_EN] 4:3 macro painting through pawnshop security mesh: at lower-left (x=0.22, y=0.76), a cracked tarnished brass Hamilton pocket watch frozen at 4:19 resting on a red pawn ticket reading "TICKET #LV-0919 · SMS +1 (702) 555-0173".` |
| **`P0-12`** | `pz_cam_room204_bible.jpg` | `2-1` `02` `SCAN_ROOM204_BIBLE`<br/>**UV `{x:0.62, y:0.24, r:0.16}`** | `1280×960`<br/>(`4:3`) | **硬性要求（1:1 锁死 `02`）**：204 房床头翻开的《基甸圣经》，高亮 `Psalms 37:21`，**右上页眉天头 `{x:0.62, y:0.24}` 针管笔清晰写着公式 `Pass = [Worst Hand] + [Year Binion's Lost WSOP]`**（解为 `Hammer2004`）。<br/>**Prompt**: `[TALL_GRASS_MASTER_PREFIX_EN] 4:3 overhead noir painting of an open motel Gideons Bible at "Psalms 37:21" striped with neon blinds; at upper-right margin (x=0.62, y=0.24), sharp black fineliner handwriting reads "Pass = [Worst Hand] + [Year Binion's Lost WSOP]".` |
| **`P0-13`** | `mojave_ghost_chip_1998.jpg` | `2-3/5-4` `01/02` 传奇护牌信物<br/>`ITEM_MOJAVE_GHOST_CHIP` | `1080×1080`<br/>(`1:1`) | **硬性要求**：巴斯托老哈维屋红砖斜阳下打开的蓝色铁皮饼干盒，内躺厚重沧桑的 **1998 旧沙丘银芯粘土泥码压牌器（`DESERT MIRAGE 1998 · $5,000`）**。<br/>**Prompt**: `[TALL_GRASS_MASTER_PREFIX_EN] Square oil-painted close-up in warm desert sunset light: an open vintage blue tin box holding a battle-scarred 1998 silver-inlay clay $5,000 Las Vegas poker chip engraved "1998 $5,000".` |
| **`P0-14`** | `clara_caltech_dome_dawn.jpg` | `5-4` `02` 谜案一终章<br/>帕萨迪纳天文台晨光 | `1280×960`<br/>(`4:3`) | **硬性要求**：WSOP 决赛清晨 `06:30 PDT`，Clara Vance 从帕萨迪纳天文圆顶发来的金琥珀破晓照，窗台放着归还的 `04:19` 旧怀表。<br/>**Prompt**: `[TALL_GRASS_MASTER_PREFIX_EN] Dawn breaking over a Pasadena observatory dome in warm amber gold and deep indigo, a vintage brass pocket watch resting on the sunlit sill.` |
| **`P0-15`** | `pz_cam_i5_assyrian_wall.jpg` | `1-2` `02` `SCAN_I5_WINGED_BULL`<br/>**UV `{x:0.31, y:0.68, r:0.14}`** | `1280×720`<br/>(`16:9`) | **硬性要求（`3.0×` 光学长焦切入特写，锁死 `02` L140 & L294！）**：`17:42` 夕阳 12° 极低掠射角切过五号公路古亚述翼牛浮雕第四根石柱底部，**在 `{x:0.31, y:0.68}` 处斜阳阴影切出钢钉凿痕与铁牌刻字 `760-555-0198 / * PIN = TALLEST °F + FROZEN NIGHT #`**。<br/>**Prompt**: `[TALL_GRASS_MASTER_PREFIX_EN] 16:9 3.0x telephoto close-up of the carved Assyrian winged-bull stone pillar base along I-5 in raking 12-degree golden-amber sunset light; at lower-left-center (x=0.31, y=0.68), deep raking shadow reveals chiseled steel-plate markings reading "760-555-0198" and "* PIN = TALLEST °F + FROZEN NIGHT #".` |


---

### Tier P1：全五幕原生 `Messages (iMessage / SMS)` 聊天实拍附件与单据照片（29 张 Net-New Only）

> [!NOTE]
> **每张图片动笔前强制执行「先联网查证真实原型（Web Reference Gate）」**：Worker 4 绘制下列每张生活实拍图与单据前，必须先联网搜索表中指定的现实物体版式（如加州 `THE COMMERCE CASINO` 玩家卡真实外观、上海译文 1985 版双栏词典、好市多黑色底座透明盖烤鸡盒、Tacos El Gordo 旋转烤肉柱、DoorDash 骑手黑色结算页等），核实结构比例后再结合《The Tall Grass》厚涂冷暖光影下笔，严禁凭想象臆造！

| 编号 | 精确新建路径 (`web/assets/photos/`) | 章节 / 剧本节点绑定 | 画幅尺寸 | 必搜现实原型关键词 (`Web Search Query`) & 《The Tall Grass》构图光影 + GPT 绘制 Prompt |
| :-: | :--- | :---: | :---: | :--- |
| **`P1-01`** | `str_wu_stove_macro.jpg` | `1-1` `01/02/05` `PHOTO_WU_STOVE_DISPUTE`<br/>房东吴太扣押金旧油点照 | `1280×960`<br/>(`4:3`) | **必搜原型**：`stainless steel stove burner microwave grease dot macro flash`。<br/>**规格 & UV `{x:0.50, y:0.50, r:0.20}`**：`[TALL_GRASS_MASTER_PREFIX_EN]` Harsh smartphone flash macro close-up of a stainless-steel kitchen appliance surface; cold metallic reflections contrasting with a tiny amber-brown grease dot at center (x=0.50, y=0.50), paired with EXIF date `2024-08-19` proving landlord fraud. |
| **`P1-02`** | `notebook_p1_uncle_chen_seatmap.jpg` | `1-2` `S3` 复仇战前<br/>黑色方格本第 1 页 | `1080×1350`<br/>(`4:5`) | **必搜原型**：`Leuchtturm1917 black hardcover squared notebook open page fountain pen`。<br/>**规格 & Prompt**：`[TALL_GRASS_MASTER_PREFIX_EN]` Overhead shot of Page 1 of a brand-new black hardbound squared notebook on an Alhambra balcony iron table at dusk; warm sunset amber against indigo shadow; fountain-pen 8-handed garage table diagram with "Seat 3: #688 Uncle Chen — Sticky on 6/8, ZERO BLUFF, 3x Pot Value" underlined, beside a $3.50 stationery receipt. |
| **`P1-03`** | `ajie_frozen_dumplings_cursor.jpg` | `1-2` `05` `Tree 1.1`<br/>阿杰空厨房与终端 | `1280×960`<br/>(`4:3`) | **必搜原型**：`frozen Chinese dumplings bag frost kitchen counter MacBook dark IDE`。<br/>**规格 & Prompt**：`[TALL_GRASS_MASTER_PREFIX_EN]` Late-night Sunnyvale apartment kitchen counter: cold blue refrigerator light hitting a half-empty frosted bag of frozen dumplings beside an open silver laptop glowing with warm amber/green AI coding terminal lines, packed cardboard moving boxes in dark background. |
| **`P1-04`** | `ajie_robinhood_cancelled.jpg` | `1-2` `05` `Tree 1.1 B4`<br/>撤单保住遣散费截图 | `960×1280`<br/>(`3:4`) | **必搜原型**：`Robinhood dark mode options order cancelled confirmation screen UI`。<br/>**规格 & Prompt**：Dark-mode US brokerage mobile screen capture with subtle OLED subpixel texture and Tall Grass slate-indigo/amber palette: header `NVDA $155 Call · Weekly Expiration`, bold badge `ORDER CANCELLED`, bottom row `Buying Power Restored: $19,840.00`. |
| **`P1-05`** | `justin_notebook_wanglaoji.jpg` | `1-2` `05` `Tree 1.1 C4`<br/>方格本公式与冰王老吉 | `1080×1080`<br/>(`1:1`) | **必搜原型**：`red can Wong Lo Kat herbal tea condensation droplets`。<br/>**规格 & Prompt**：`[TALL_GRASS_MASTER_PREFIX_EN]` Tight square still-life on a dark wooden desk at midnight: corner of an open black graph-paper notebook showing clean pot-odds equity equations in black ink, next to an ice-cold crimson herbal tea can beaded with amber-lit condensation droplets. |
| **`P1-06`** | `danny_commerce_card_worn.jpg` | `1-2` `04` `TREE-DANNY`<br/>磨边 Commerce 会员卡 | `1280×960`<br/>(`4:3`) | **必搜原型**：`The Commerce Casino Los Angeles players club card red gold`。<br/>**规格 & Prompt**：`[TALL_GRASS_MASTER_PREFIX_EN]` Frayed-edge dark crimson and gold "THE COMMERCE CASINO — PLAYER CARD" slapped onto a Cantonese cafe table under noon sunlit window blinds, beside a glass of iced lemon tea and plastic chopsticks. |
| **`P1-07`** | `zoey_ny_2am_desk_rain.jpg` | `1-2/1-3` `03` `Tree Z-01`<br/>Zoey 曼哈顿雨夜书桌 | `1280×960`<br/>(`4:3`) | **必搜原型**：`Joan Didion Slouching Towards Bethlehem Vintage paperback white cover` + `Manhattan rainy window yellow cab taillights`。<br/>**规格 & Prompt**：`[TALL_GRASS_MASTER_PREFIX_EN]` View across a journalist's cluttered Manhattan desk at 2 AM: through rain-streaked venetian blinds, blurred warm-amber and red taillights of 6th Ave yellow cabs glow in deep indigo rain; foreground shows half a plastic tub of cold edamame, a voice recorder in its red-lit charging dock, and a worn white-cover paperback of Joan Didion. |
| **`P1-08`** | `zoey_ifc_ticket_stub.jpg` | `1-3` `03` `Tree Z-02`<br/>IFC 独立影院《德州巴黎》票根 | `960×1280`<br/>(`3:4`) | **必搜原型**：`IFC Center 6th Ave NYC cinema ticket stub West 4th subway entrance`。<br/>**规格 & Prompt**：`[TALL_GRASS_MASTER_PREFIX_EN]` Close-up of slender fingers in a trench coat sleeve holding a slightly crumpled thermal paper cinema stub printed "IFC CENTER NYC · PARIS, TEXAS (35MM) · 21:30", against wet dark-green NYC subway iron railings and warm streetlamp bokeh. |
| **`P1-09`** | `kevin_sf_fog_tums.jpg` | `1-3` `05` `Tree 1.2`<br/>旧金山浓雾街角嚼胃药 | `1280×960`<br/>(`4:3`) | **必搜原型**：`San Francisco Mission District dense night fog streetlamp` + `Tums antacid bottle dashboard`。<br/>**规格 & Prompt**：`[TALL_GRASS_MASTER_PREFIX_EN]` POV from inside a parked electric sedan at 2:42 AM on a deserted, fog-choked San Francisco street; hazard lights casting rhythmic warm amber flashes into thick Prussian-blue fog outside the windshield; a half-empty bottle of Tums antacid tablets sitting on the dashboard ledge. |
| **`P1-10`** | `dad_justinian_corpus_book.jpg` | `1-3` `03` `Tree F-02`<br/>老陈头书柜抽《查士丁尼法典》 | `1080×1350`<br/>(`4:5`) | **必搜原型**：`vintage Chinese hardcover translation Corpus Juris Civilis Gibbon Decline and Fall taped spine`。<br/>**规格 & Prompt**：`[TALL_GRASS_MASTER_PREFIX_EN]` Warm late-afternoon Beijing sunlight slanting across a glass-door wooden bookcase; an older man's steady, age-spotted hand pulls out a thick, yellowed hardcover volume of "Corpus Juris Civilis / 查士丁尼法典" with clear-tape repaired spine and a kraft-paper handwritten ex-libris label. |
| **`P1-11`** | `danny_duffel_monitors_packed.jpg` | `1-3` `04` `TREE-DANNY`<br/>塞爆帆布包与裹浴巾双屏 | `1280×960`<br/>(`4:3`) | **必搜原型**：`overstuffed canvas duffel bag dual monitor arm wrapped in towels car trunk`。<br/>**规格 & Prompt**：`[TALL_GRASS_MASTER_PREFIX_EN]` Early-morning Alhambra apartment hallway lit by golden dawn: an overstuffed olive canvas duffel bag straining at the zipper beside two 27-inch monitors wrapped protectively in striped bath towels, ready for the I-15 Mojave drive. |
| **`P1-12`** | `ray_mojave_cherry_pie.jpg` | `2-1` `04` `TREE-RAY-02`<br/>老 Ray 凌晨四点樱桃派与黑咖 | `1280×960`<br/>(`4:3`) | **必搜原型**：`classic American 24-hour desert diner cracked red vinyl booth slice of cherry pie thick white ceramic diner mug`。<br/>**规格 & Prompt**：`[TALL_GRASS_MASTER_PREFIX_EN]` Edward Hopper meets Tall Grass 4:15 AM desert diner still life: cracked oxblood-red vinyl booth under warm tungsten bulb, a slice of glossy crimson canned cherry pie on a heavy stoneware plate beside a thick white diner mug of pitch-black coffee; pitch-dark Mojave highway outside the window. |
| **`P1-13`** | `mom_zygocactus_balcony.jpg` | `2-1` `03` `Tree M-01`<br/>老妈北京阳台紫红蟹爪兰 | `1080×1350`<br/>(`4:5`) | **必搜原型**：`blooming magenta Christmas cactus Schlumbergera wrought iron balcony stand Beijing`。<br/>**规格 & Prompt**：`[TALL_GRASS_MASTER_PREFIX_EN]` Crisp morning sunlight on a spotless Beijing apartment south balcony: two lush terracotta pots of vibrant magenta-crimson zygocactus (Christmas cactus) in full bloom on a black wrought-iron stand, warm domestic serenity painted with rich oil strokes. *(注：同树图一排骨汤直接复用本地已有 `mom_braised_ribs.jpg`！)* |
| **`P1-14`** | `sora_tacos_heels_35mm.jpg` | `2-2` `03` `Tree S-01`<br/>拎细高跟排街头烤肉摊 | `1080×1350`<br/>(`4:5`) | **必搜原型**：`Tacos El Gordo Las Vegas Strip late night al pastor vertical spit trompo` + `Contax T2 direct flash 35mm`。<br/>**规格 & Prompt**：`[TALL_GRASS_MASTER_PREFIX_EN]` High-contrast 35mm direct-flash aesthetic at 2:36 AM on the Las Vegas Strip: hem of a crimson silk evening gown, manicured fingers casually hooking silver stiletto heels by the straps over bare ankles on gritty pavement; in the warm amber background, a sizzling orange al pastor pork spit and tourists in Hawaiian shirts queuing. |
| **`P1-15`** | `noah_48s_kde_plot.jpg` | `2-3` `05` `SOC_STR_SOLVERMONK`<br/>`4.80s` 核密度尖峰图 | `1280×960`<br/>(`4:3`) | **必搜原型**：`Python Matplotlib Seaborn darkgrid kernel density plot sharp spike`。<br/>**规格 & Prompt**：Authentic academic data-science notebook plot on dark slate background (`#0F172A`): X-axis `Decision Time (seconds, 0.0s – 15.0s)`, Y-axis `Density (n = 814 hands)`, showing a razor-sharp needle-like amber-red impulse spike centered at `μ = 4.802s, σ = 0.038s` with annotation `Justinian Sunday $525 PKO Sample`. |
| **`P1-16`** | `danny_medline_termination.jpg` | `2-3` `[C6.2]` `04`<br/>42 天零打卡辞退邮件截图 | `960×1280`<br/>(`3:4`) | **必搜原型**：`corporate Outlook mobile dark mode HR termination notice email`。<br/>**规格 & Prompt**：iOS Mail dark-mode screenshot card: From `HR Compliance <compliance@medlinewest.com>`, Subject `NOTICE OF TERMINATION FOR CAUSE — Effective Immediately`, body citing `42 consecutive business days with zero physical badge swipe & unauthorized automated script access`. |
| **`P1-17`** | `uncle_chen_space_roaster_ducks.jpg` | `2-2/2-3` `04` `TREE-SGV`<br/>688 号新换太空炉明炉烧鸭 | `1080×1350`<br/>(`4:5`) | **必搜原型**：`Cantonese roast duck stainless steel Apollo oven hanging glistening maltose glaze`。<br/>**规格 & Prompt**：`[TALL_GRASS_MASTER_PREFIX_EN]` Mouthwatering chiaroscuro oil-painted close-up inside #688 Valley Blvd roast meat kitchen: a row of freshly roasted Cantonese ducks hanging on stainless-steel hooks in front of a gleaming new cylindrical steel roaster, mahogany-amber crispy skin dripping golden maltose glaze against deep kitchen shadow. |
| **`P1-18`** | `mom_summer_iced_watermelon.jpg` | `3-2` `02` 单元 2C<br/>老妈晒北京夏夜冰镇西瓜 | `1080×1080`<br/>(`1:1`) | **必搜原型**：`chilled halved watermelon stainless spoon vintage enamel basin summer night`。<br/>**规格 & Prompt**：`[TALL_GRASS_MASTER_PREFIX_EN]` Nostalgic Beijing summer evening table under warm yellow lamp: half a ruby-red chilled watermelon with a silver spoon tucked in the center, sitting inside a classic white-and-blue rimmed basin beaded with cold water droplets; stark emotional contrast to the hero's $140 rainy motel night. |
| **`P1-19`** | `marty_final_draft_monitor.jpg` | `4-1` `05` `SOC_STR_CRAIGSLIST`<br/>老编剧点亮二手 27 寸屏 | `1280×960`<br/>(`4:3`) | **必搜原型**：`Final Draft Courier 12pt screenplay format on 27 inch Dell monitor noir apartment`。<br/>**规格 & Prompt**：`[TALL_GRASS_MASTER_PREFIX_EN]` Dimly lit Pasadena bungalow desk with dusty venetian blinds: the newly bought 27-inch 4K monitor glowing crisp warm white with Courier 12pt screenplay page "PAGE 84 — EXT. GAS STATION — NIGHT (ALL IS LOST)", flanked by a heavy vintage brass paperweight and an unlit cigarette pack. |
| **`P1-20`** | `danny_doordash_90days.jpg` | `4-1` `[C9.2]` `04`<br/>Danny 九十天外卖结算单 | `960×1280`<br/>(`3:4`) | **必搜原型**：`DoorDash Dasher app earnings summary screen dark mode deliveries count`。<br/>**规格 & Prompt**：Dark-mode courier driver earnings summary screenshot: `90-Day Summary (Jul 28 – Oct 24)` · `Total Deliveries: 1,142` · `Active Hours: 518h` · `Net Payout: $6,840.50`, worn screen protector glare at edge. |

*(补充归档并入 P1 批次的 9 张轻量单据/温情细节小图，合计 29 张共凑满全卷零遗漏：)*
- **`P1-21`** `danny_taipei_fake_invoice.jpg`（`4-2` `[C10.2]` `960×1280`：涂改痕迹明显的台北酒店套房升级水单与重复八德路餐票，虚增 `$8,000`）
- **`P1-22`** `danny_handwritten_iou.jpg`（`4-2` `[C10.2]` `960×1280`：酒店便签纸上圆珠笔手写摁手印的 `$8,000` 认错归还承诺书）
- **`P1-23`** `zoey_quarter_coin_gaudi.jpg` & **`P1-24`** `zoey_wallet_quarter_kept.jpg`（`4-3` `[C11.2]` `1080×1080`：窗台旧 25 美分硬币配圣家堂明信片 / 硬币妥帖收进皮夹透明夹层特写）
- **`P1-25`** `sora_jeju_triton_35mm_leak.jpg`（`5-2` `CLOSURE` 线 `1280×960`：西归浦黑色玄武岩白浪与 Triton 第五名支票回执，右上角经典 35mm 橙红胶片漏光）
- **`P1-26`** `zhou_sgv_14group_scam_shot.jpg`、**`P1-27`** `zhou_street_iou_ledger.jpg`、**`P1-28`** `zhou_688_champion_watch_party.jpg`（`5-3/5-4` `04` `TREE-SGV`：14 人老街坊短信群冒名集资截图、圆珠笔手写陈叔/周叔/老赵/林姐八万刀血汗钱账单、以及夺冠夜 688 号烧腊铺贴红纸围看小电视欢呼油画图！）
- **`P1-29`** `marty_whiskey_salute_tv.jpg`（`5-4` `1280×960`：老编剧 Marty 在帕萨迪纳单间对着 27 寸显示器里的世界冠军 Justin 举起琥珀色波本威士忌致敬）

---

### Tier P2：`Instagram` 缺失头像、动态补缺与四大陌生人世界号主图（17 张 Net-New Only · 凑齐 61 张 `photos` 增量包！）

*(注：Zoey 既有头像与前期 5 帖、Kevin 入职胸牌帖、Sora 基础 6 帖本地均已存在且严禁覆盖；以下仅列出代码引用缺失项与 `01/05` 新增账号必需项！)*

| 编号 | 精确新建路径 (`web/assets/photos/`) | 对应账号 / 章节 | 尺寸画幅 | 必搜现实原型 & 《The Tall Grass》画面规格指令 |
| :-: | :--- | :---: | :---: | :--- |
| **`P2-01`** | `ig_zoey_bar_2.jpg` | `@zoey.w`<br/>*(修复 `state-graph.mjs:284` 悬空引用！)* | `1080×1080`<br/>(`1:1`) | **必搜原型**：`Lower East Side Orchard Street rooftop bar Manhattan night skyline two wine glasses`。<br/>**规格**：曼哈顿下东区 Orchard St 屋顶酒吧深蓝夜空与暖黄串灯，两只碰在一起的酒杯与远处帝国大厦轮廓，无缝补齐 `state-graph.mjs` 第 284 行既有引用！ |
| **`P2-02`～`07`** | `ig_kevin_avatar.jpg`<br/>`ig_sora_avatar.jpg`<br/>`ig_mojave_grain_avatar.jpg`<br/>`ig_graveyard_dealer_avatar.jpg`<br/>`ig_sgv_wokhei_avatar.jpg`<br/>`ig_last_exit_books_avatar.jpg` | 6 大 IG 账号专属圆形头像底座 | `512×512`<br/>(`1:1`) | **统一《Tall Grass》肖像/徽标微缩油画**：<br/>• `kevin`: 旧金山金门大桥晨雾前穿 Patagonia 背心的硅谷工程师侧影；<br/>• `sora`: Contax T2 钛银镜头反光遮住半张脸的冷艳剪影（第 1 幕锁定隐藏）；<br/>• `mojave_grain`: Mamiya 7 中画幅取景器对准荒漠落日；<br/>• `graveyard_dealer`: 深蓝暗影里的荷官白衬衫黑领结与指尖扇形扑克；<br/>• `sgv_wokhei`: 橘红霓虹勾勒的铁锅爆火苗徽章；<br/>• `last_exit_books`: 绿色银行家台灯与旧平装书堆。 |
| **`P2-08`** | `ig_sgv_688_roast_duck.jpg` | `@sgv.wokhei` (`1-2` · 锁死 `01` L93)<br/>`SOC_IG_1_2_SGV_WOKHEI` | `1080×1080`<br/>(`1:1`) | **必搜原型**：`Savoy Kitchen Alhambra CASH ONLY sign Hainan chicken rice` + `Cantonese roast duck chopping block`。<br/>**规格**：双联拼图质感——左半为陈叔戴老花镜一刀斩落脆皮鸭腿溅起油花，右半为夏蕙西餐收银台刺眼的荧光黄手写牌 **`CASH ONLY · NO CARD`**。 |
| **`P2-09`** | `ig_dealer_graveyard_rack.jpg` | `@graveyard.dealer` (`2-1` · 锁死 `01` L93)<br/>`SOC_IG_2_1_GRAVEYARD_DEALER` | `1080×1080`<br/>(`1:1`) | **必搜原型**：`white Monster Zero Ultra can casino dealer breakroom lockers chip rack finger tape`。<br/>**规格**：维加斯赌场后台灰蓝铁皮更衣柜与空筹码架前，半罐白色无糖氮泵饮料旁摆着两卷磨毛边的荷官护指白胶布。 |
| **`P2-10`** | `ig_sora_story_30k_cash_bricks.jpg` | `@sora.35mm` (`2-3` Stories)<br/>塞现钞报名赛前限时动态 | `1080×1920`<br/>(`9:16`) | **必搜原型**：`three $10,000 USD mustard yellow currency straps $100 bills hotel keycard`。<br/>**规格**：高颗粒黑白 Ilford HP5 胶片油画感，三捆扎着银行封条的厚实美钞斜压在一张巴黎酒店房卡上，底部极简白字 `Good luck at the feature table.` |
| **`P2-11`** | `ig_mojave_bulletproof_gas.jpg` | `@mojave.grain` (`3-1` · 锁死 `01` L92)<br/>`SOC_IG_3_1_MOJAVE_GAS_WINDOW` | `1080×1080`<br/>(`1:1`) | **必搜原型**：`late night gas station bulletproof teller drawer window $10 bill rain`。<br/>**规格**：凌晨两点东洛杉矶细雨中的 76 号加油站，三厘米厚发黄防弹玻璃后守夜店员疲惫剪影，不锈钢推槽里塞着一张揉皱的 `$10` 纸币，橙红雨夜反光。 |
| **`P2-12`** | `ig_books_carver_rain.jpg` | `@last.exit.books` (`4-1` · 锁死 `01` L93)<br/>`SOC_IG_4_1_LAST_EXIT_BOOKS` | `1080×1080`<br/>(`1:1`) | **必搜原型**：`vintage bookstore wooden table Raymond Carver Joan Didion open page pencil underline`。<br/>**规格**：回声公园旧书店暖黄射灯与雨窗前翻开的卡佛/狄迪恩泛黄书页，铅笔划线清晰指向圣安娜焚风段落，页角压着一枚 35mm 胶卷暗盒。 |
| **`P2-13`** | `ig_zoey_barcelona_two_coffees.jpg` | `@zoey.w` (`4-3`)<br/>`SOC_IG_4_3_ZOEY_BARCELONA` | `1080×1080`<br/>(`1:1`) | **必搜原型**：`Port Olimpic Barcelona Mediterranean white stone parapet two cortado cups`。<br/>**规格**：巴塞罗那地中海刺眼白墙与普鲁士深蓝海面，石栏杆上两只小玻璃杯浓缩咖啡，杯托旁露出一截蓝色 `EPT PLAYER` 挂绳边角。 |
| **`P2-14`** | `ig_zoey_jeju_frontpage.jpg` | `@zoey.w` & `X` (`5-1`)<br/>`SOC_IG_5_1_ZOEY_EXPOSE` | `1080×1350`<br/>(`4:5`) | **必搜原型**：`Financial Times / Bloomberg Businessweek investigative longform digital cover noir illustration`。<br/>**规格**：美式深度财经调查数字特稿头版长图，标题 **`THE CLOCKWORK MUCK`**，主视觉为厚涂油画风格的穆赫兰道玻璃豪宅悬崖与化作表盘指针的扑克黑桃死张。 |
| **`P2-15`** | `ig_kevin_wsop_tv_tribute.jpg` | `@kevin.infra` (`5-4`)<br/>`SOC_IG_5_4_KEVIN_TRIBUTE` | `1080×1350`<br/>(`4:5`) | **必搜原型**：`living room 75 inch OLED TV ESPN WSOP Main Event champion bracelet stacks of cash`。<br/>**规格**：帕洛阿尔托昏暗客厅里，75 寸大电视发出耀眼暖金舞台光——定格在手戴金手链的 Justin 与桌角那本磨白边的黑色硬壳方格本；电视柜前一只装着威士忌的玻璃杯举杯致意。 |
| **`P2-16`** | `ig_zoey_barcelona_notebook.jpg` | `@zoey.w` (`4-3` 战友线变体)<br/>`SOC_IG_4_3_ZOEY_BARCELONA` | `1080×1080`<br/>(`1:1`) | **必搜原型**：`Port Olimpic Barcelona stone parapet espresso cup reporter spiral steno notebook`。<br/>**规格**：当 `ZOEY_ROMANCE === false`（阳光战友线）时切换显示——地中海白墙石栏杆上两杯浓缩咖啡旁放着一本合上的财经记者速记本与钢笔，清爽坦荡。 |
| **`P2-17`** | `ig_kevin_3am_pagerduty.jpg` | `@kevin.infra` (`2-1`)<br/>硅谷幻灭期机房告警自嘲帖 | `1080×1080`<br/>(`1:1`) | **必搜原型**：`server rack red LED alarm dark data center aisle empty paper coffee cup 3am`。<br/>**规格**：凌晨三点深青冷暗的数据中心机柜走廊，一排刺眼的琥珀红故障告警灯闪烁，地面摆着一只捏瘪的空咖啡纸杯。 |

---

## 三、派发 `6.2 Astra`（Worker 4）增量新建清单 B：`web/assets/backdrops/` 第 1-3 至第 5 幕及解谜取景底图（16 张 Net-New Only）

由于本地 `web/assets/backdrops/` 现有的 **22 张底图全部集中在 `1-1` 与 `1-2`**（已全部列入只读保护），为支撑 `1-3` 至 `5-4` 全剧 3D 外景锁步叠化（`01` §1.1）与 `02` `CAMERA_OPTICAL_SCAN` 实时取景破译，Worker 4 需按 **《The Tall Grass》16:9 宽银幕电影厚涂油画标准（`1280 × 720 px`）** 增量绘制以下 **16 张跨幕核心舞台底图**：

| 序号 | 精确新建路径 (`web/assets/backdrops/`) | 锁步章节与场景 ID | 必搜现实地标原型 (`Web Search Query`) & 《The Tall Grass》宽银幕构图光影规格 |
| :-: | :--- | :---: | :--- |
| **1** | `ch1_3_alhambra_dual_monitor_night.jpg` | `1-3` 双屏暗室九小时封王 | **原型**：`dim bedroom dual 27 inch monitors poker tables glow venetian blinds night`。<br/>冷青双显示器强光照亮暗室桌面与右下角 `4.8s` 计时终端，百叶窗缝透进山谷大道暖琥珀霓虹。 |
| **2** | `ch1_3_mojave_baker_thermometer.jpg` | `1-3` 莫哈韦贝克巨型温度计<br/>*(兼 `Camera` 变焦取景底图)* | **原型**：`World's Tallest Thermometer Baker California three steel poles I-15 desert`。<br/>真实三柱式 134 英尺电子温度计矗立在枯黄荒漠与深钴蓝天空下，老本田雅阁驶过 `I-15` 热浪海市蜃楼。 |
| **3** | `ch2_1_vegas_drained_pool_motel.jpg` | `2-1` 后街 `$69` 抽干泳池旅馆 | **原型**：`vintage Las Vegas off-strip two-story motel empty drained concrete swimming pool`。<br/>正午刺眼白光与深蓝阴影切过抽干见底、刷着斑驳蓝漆的水泥空泳池，二楼 `204 / 206` 铁栏杆外廊荒诞孤寂。 |
| **4** | `ch2_1_vegas_pawnshop_night.jpg` | `2-1` 后街 24 小时典当行橱窗<br/>*(兼 `Camera` 怀表取景底图)* | **原型**：`downtown Las Vegas vintage pawn shop neon window security bars night`。<br/>深靛青夜色下 `SILVER DOLLAR PAWN` 残缺琥珀红霓虹闪烁，防盗网橱窗陈列着赌客典当的旧劳力士与黄铜怀表。 |
| **5** | `ch2_2_wynn_private_salon_gold.jpg` | `2-2` 永利禁拍私密高额酒廊 | **原型**：`Wynn Encore Las Vegas high limit private salon warm gold velvet chandelier`。<br/>极致奢靡的暗金丝绒与深红木护墙板，水晶壁灯切出刀锋般明暗交界，香槟冰桶与深不见底的名利场暗影。 |
| **6** | `ch2_3_barstow_harvey_house_dusk.jpg` | `2-3/3-1` 巴斯托老哈维屋车站 | **原型**：`Casa del Desierto Harvey House Barstow brick arches railroad tracks sunset`。<br/>西班牙复兴式红砖拱廊车站沐浴在莫哈韦血橙色落日中，铁轨延伸进普鲁士蓝荒漠远山。 |
| **7** | `ch3_1_mulholland_fog_glasshouse.jpg` | `3-1` 穆赫兰道半山浓雾玻璃房 | **原型**：`Mulholland Drive cantilevered modern glass house Beverly Hills night fog`。<br/>盘山悬崖浓雾笼罩的现代悬挑玻璃豪宅，室内暖黄射灯如捕虫灯般浮在深青色山谷雾海之上，车道叠停着黑色豪车。 |
| **8** | `ch3_2_valley_76_bulletproof_rain.jpg` | `3-2` 暴雨夜防弹玻璃十元加油 | **原型**：`rainy night Los Angeles gas station glowing canopy bulletproof night pay window`。<br/>⚡ **爆点 #1 灵魂底图**：倾盆冷青暴雨中孤岛般的加油站顶棚，发黄防弹玻璃夜窗透出惨淡暖光，旧雅阁油表亮红灯停在积水里。 |
| **9** | `ch3_2_valley_star_motel_chicken.jpg` | `3-2` `$85` 霓虹旅馆漏油烤鸡 | **原型**：`Costco rotisserie chicken plastic container cheap motel table neon rain window`。<br/>204 房昏暗桌面上摆着撕开的好市多 `$4.99` 塑料盒烤鸡与黑色硬壳方格本，窗外湿透的红色 `VACANCY` 霓虹刺破雨夜。 |
| **10** | `ch4_1_cracked_laptop_90days_dawn.jpg` | `4-1` 裂屏旧本九十天百万擂台 | **原型**：`MacBook cracked top left corner screen dark room dawn light`。<br/>左上角玻璃裂出蛛网纹的 14 寸旧笔记本独自亮在清晨微光的小次卧书桌上，屏幕红线一路斜刺苍穹。 |
| **11** | `ch4_2_taipei_bade_rain_arcade.jpg` | `4-2` 台北十一月冬雨骑楼牛肉面 | **原型**：`Taipei rainy night arcade骑楼 beef noodle shop steam neon scooters`。<br/>湿冷青灰的台北十一月冬雨骑楼与停满的机车，老牛肉面馆掀开的布帘后腾起滚烫琥珀色牛骨汤白雾。 |
| **12** | `ch4_3_barcelona_port_olimpic_sun.jpg` | `4-3` 巴塞罗那奥林匹克港白墙 | **原型**：`Port Olimpic Casino Barcelona Frank Gehry golden fish sculpture Mediterranean sun`。<br/>耀眼的地中海金铜色巨鱼雕塑与刺眼白墙，深蓝海风吹拂棕榈树影，一扫地下私局阴霾。 |
| **13** | `ch4_4_macau_typhoon8_bridge.jpg` | `4-4` 澳门八号风球封桥孤岛茶席 | **原型**：`Macau Sai Van Bridge Typhoon Signal No 8 storm suite window kungfu tea`。<br/>落地窗外狂风暴雨席卷封锁空荡的跨海大桥与铅灰海面；室内紫砂功夫茶席暖光氤氲，静水流深。 |
| **14** | `ch5_1_jeju_seogwipo_basalt_rfid.jpg` | `5-1/5-2` 济州岛火山岩与三叉戟舞台 | **原型**：`Jeju Seogwipo black hexagonal basalt cliffs storm waves` + `Triton Poker black gold stage`。<br/>西归浦刀劈斧削般的黑色六角玄武岩海岸与雪白浪花，叠化黑金配色的超级豪客 RFID 聚光灯决战台。 |
| **15** | `ch5_4_wsop_mothership_final_stage.jpg` | `5-3/5-4` 马蹄铁母舰世界冠军主舞台 | **原型**：`WSOP Main Event Final Table Horseshoe Las Vegas Mothership TV stage lights`。<br/>环形剧院式“母舰主舞台”十数道琥珀金与冰蓝追光灯柱直刺穹顶，中央九人桌摆放着金手链与成垛美钞砖。 |
| **16** | `ch5_4_mojave_white_civic_highway_dawn.jpg`| `5-4` 真结局莫哈韦晨光白思域公路 | **原型**：`clean white Honda Civic driving I-15 Mojave Desert golden sunrise rearview Las Vegas`。<br/>辽阔无垠的莫哈韦沙漠破晓金红晨光铺满双向州际公路，一辆洗得干干净净的白色旧思域向朝阳驶去，后视镜里整座不夜城缩成一粒微尘。 |

---

## 四、跨工种路径对齐契约与自动化防覆盖验收命令（Verification Suite）

### 4.1 四路 Astra Worker 资产消费接口承诺与跨卷兼容别名
- **Worker 1 (`astra-phone-apps`)** 在 `phone-apps.mjs` / `phone-social-apps.mjs` 中绑定 IG 帖子、头像与短信图片附件时，**100% 直接使用本规范第一章（81 张既有）与第二章（61 张新建）锁定的 `assets/photos/<filename>.jpg` 标准路径**（已与 `01_ASTRA_SPEC_PHONE_OS_AND_APPS.md` L92–L94 逐字符完全一致！）。
- **Worker 2 (`astra-puzzle-mechanics`)** 在 `phone-puzzles-data.mjs` 中配置 `PHOTO_EXIF_INSPECT` 与 `CAMERA_OPTICAL_SCAN` 热点坐标时，直接绑定 **`P0-01` 至 `P0-15` 及 `P1-01`** 文件名与完全一致的归一化 UV `{x, y, r}`。
- **Worker 3 (`astra-3d-cast-and-scenes`)** 在 `cutscene-cg.mjs` / `scene-painters.mjs` 中引用第 1-3 至第 5 幕外景底图时，直接消费第 3 章 **`16` 张 `web/assets/backdrops/ch*.jpg`**，且严禁改动既有第 1 幕 22 张底图。
- **跨卷文档别名无损拷贝保险**：为兼容第一阶段 `phone_universe/01` 示例卡曾用名，`tools/generate-tallgrass-illustrations.mjs` 生成完主图后自动顺手拷贝两枚只读兼容别名（均带 `existsSync` 防覆盖锁）：`citadel_puddle_reflection.jpg` ← `ig_mojave_exit130_rain.jpg`、`wynn_valet_telephoto.jpg` ← `zoey_wynn_bentley_200mm.jpg`，实现全仓库任意模块引用 100% 零 404！

### 4.2 Worker 4 完工必跑硬性验收脚本命令
```bash
# 1. 运行增量生成脚本（内部自动跳过全部 103 个本地已有文件并做 SHA-256 零篡改断言）
node tools/generate-tallgrass-illustrations.mjs

# 2. 验证 git 状态：确保已跟踪的任何旧媒体文件与旧脚本修改数为 0，仅新增未跟踪的新图片与新工具脚本！
git diff --name-only web/assets/photos web/assets/backdrops tools/generate-story-photos.mjs | wc -l
# 期望输出：0

# 3. 验证新增 JPEG 文件头尾合法性（0xFFD8 .. 0xFFD9）与非空体积（> 25KB）
node -e '
const fs = require("fs"), path = require("path");
for (const dir of ["web/assets/photos", "web/assets/backdrops"]) {
  for (const f of fs.readdirSync(dir)) {
    if (!f.endsWith(".jpg")) continue;
    const b = fs.readFileSync(path.join(dir, f));
    if (b.length < 10000 || b.readUInt16BE(0) !== 0xffd8) throw new Error("Bad JPEG: " + f);
  }
}
console.log("ALL ASSETS VALIDATED OK — Photos:", fs.readdirSync("web/assets/photos").length, "Backdrops:", fs.readdirSync("web/assets/backdrops").length);
'
```
