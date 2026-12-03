# 《River Lab · 查士丁尼大满贯》仓库既有 103 项视觉资产《The Tall Grass》画风一致性全量审计与 Blender/WebGL 重打光改造方案
**文档编号**：`docs/asset_pipeline/05_INCONSISTENT_ASSETS_AUDIT_AND_RELIGHT.md`  
**审计签发**：文学总编审与连续性审校官（`@verifier`）  
**最高对齐基准**：[CLAUDE.md §5](file:///Users/xzmini98/Documents/Codex/2026-10-16/new-chat/outputs/river-lab/CLAUDE.md) × [docs/ART_COLLABORATION.md (V3.0)](file:///Users/xzmini98/Documents/Codex/2026-10-16/new-chat/outputs/river-lab/docs/ART_COLLABORATION.md)  
**视觉母本原图**：`https://www.animationmagazine.net/wordpress/wp-content/uploads/AxisStudios_TallGrass_002-1-1000x600.jpg`（Axis Studios《The Tall Grass / 高草丛》，艺术总监 Bram Sels）

---

## 一、审计总览：103 项本地既有视觉资产三档分流结论

对照《The Tall Grass》四大核心视觉支柱——**① 刀削般的几何块面结构（Chiseled Planar Geometry）**、**② 肉眼可见的厚涂与干刷笔触（Visible Impasto & Dry-Brush）**、**③ 极高反差的暖钠灯琥珀金（`#E88B28/#F4A940`）切普鲁士深靛蓝（`#0D1B2A/#1B3A4B`）明暗光比**、**④ 粗粝美式黑色公路 35mm 胶片颗粒感（Gritty Americana Noir Grain）**——经对 `web/assets/photos/`（81 项）与 `web/assets/backdrops/`（22 项）共 **103 项本地既有资产** 逐项核验生成批次、字节特征与渲染管线源码，审计结果如下：

| 审计分档 | 物理位置与生成批次 | 精确数量 | 画风一致性判定与处置策略 |
| :--- | :--- | :---: | :--- |
| **A 档：已完全达标基准集**<br/>*(`Tall Grass` Gold Standard)* | `backdrops/title_cover_ghibli.jpg` (1)<br/>+ `photos/` `2026-11-30` 批次 (14) | **15 项** | **100% 符合《The Tall Grass》厚涂块面与琥珀/深靛强光比**。永久锁定只读保护，严禁任何脚本覆盖或篡改。 |
| **B 档：第一批画风不一致旧图**<br/>*(Smooth Photographic Legacy Photos)* | `web/assets/photos/`<br/>`2026-11-28` (51) + `2026-11-29` (16) | **67 项**<br/>*(62 现役 + 5 废弃)* | **明显不一致**：属早期生成的平滑写实摄影风图像，过渡圆润柔和，缺乏刀削几何体块、油画刀厚涂笔触与琥珀/深靛戏剧光比。建议在 Worker 4 完成 77 张缺失新图后，按本报告第三章清单分批执行《The Tall Grass》风格重绘替换。 |
| **C 档：第二批打光过平无颗粒 3D 底图**<br/>*(Flat-Lit Denoised Blender Plates)* | `web/assets/backdrops/`<br/>`2026-11-29` `ch1_*` (13) + `ch1_2_*` (8) | **21 项** | **明显不一致**：几何建模扎实，但世界环境光过平、水泥/灰泥色温寡淡，且 `OPENIMAGEDENOISE` 将表面抹成光滑塑料感、Compositor 仅挂单节点 `FOG_GLOW` 无任何胶片颗粒。**立即派发 Astra Worker 5 (`dispatch_astra_5_blender_relight.md`) 升级灯光与合成器重渲全部 21 张（并同步升级 `webgl-scene-engine.mjs` 实时 3D 着色器）！** |

> **账目闭环校验**：`15 (A档达标) + 67 (B档旧照片) + 21 (C档第1幕Blender底图) = 103 项`（`photos: 14 + 67 = 81`；`backdrops: 1 + 21 = 22`），零遗漏、零重算。

---

## 二、A 档：已完全对齐《The Tall Grass》画风的 15 项达标资产（永久只读保护）

以下 **15 项** 资产均于 `2026-11-30` 按最新美术母本生成，兼具刀削光影块面、油画笔触肌理与琥珀/普鲁士蓝冷暖对撞，作为全项目视觉标尺 **100% 原样锁死**：

1. **封面主视觉底图（1 项）**：
   - `web/assets/backdrops/title_cover_ghibli.jpg`（`296,916 B` · `2026-11-30 09:29`）
2. **第 1 幕 `@zoey.w` 与 `@kevin.infra` 标杆照片与动态帧（14 项）**：
   - 静态厚涂插画照（8 张）：`ig_zoey_avatar.jpg`、`ig_zoey_courthouse_steps.jpg`、`ig_zoey_brooklyn_diner.jpg`、`ig_zoey_newsroom_late.jpg`、`ig_zoey_pier_camera.jpg`、`ig_zoey_usc_hoodie_2023.jpg`、`zoey_courthouse_coffee.jpg`、`ig_kevin_openai_lobby.jpg`
   - Stories 动态切片与首帧（6 项）：`ig_zoey_bar.gif`、`ig_zoey_bar_1.jpg`、`ig_zoey_hotel.gif`、`ig_zoey_hotel_1.jpg`、`ig_zoey_tv.gif`、`ig_zoey_tv_1.jpg`

---

## 三、B 档（不一致第一批）：`web/assets/photos/` 67 张平滑写实旧图逐项盘点与重绘指南

### 3.1 视觉违和根因诊断
`2026-11-28`（51 张）与 `2026-11-29`（16 张）批次生成的旧照片体积集中在 `46KB–148KB`，普遍呈现**普通手机随手拍/平滑写实图库质感**：
- 阴影呈中性灰黑而非普鲁士深靛蓝（`#0D1B2A`）或冷青暗部（`#1B3A4B`），高光缺乏滚烫的钠灯琥珀金（`#E88B28/#F4A940`）硬切边缘；
- 物体表面（桌面、食物、车窗、人物面部与手部）平滑连续，无 Bram Sels 标志性的**硬朗几何块面转折**与**可见油画刀干刷笔触**；
- 缺乏统一的 35mm 粗粝黑色电影银盐颗粒。

### 3.2 现役剧情绑定的 62 张待升级旧图分幕清单与《Tall Grass》重绘规格

*(注：当前阶段 Worker 1/2 仍可正常读取这 62 张现役文件保证零 404；待首轮四路施工落定后，可新建专用升级批次按 `TALL_GRASS_MASTER_PREFIX_EN` 逐批原地升级画风。)*

| 分组与幕次 | 现存不一致旧图文件名（共 62 张现役） | 生成日期 | 《The Tall Grass》块面厚涂重绘替换要点 |
| :--- | :--- | :---: | :--- |
| **1. 第 1 幕：硅谷裁员、五号公路与山谷大道车库 (10 张)** | `layoff_box_badge.jpg`, `accord_odometer_160k.jpg`, `alhambra_balcony_dawn_beers.jpg`, `sgv_99ranch_rain.jpg`, `sgv_folding_chair_chips.jpg`, `danny_taco_truck.jpg`, `danny_chip_rack.jpg`, `danny_stream_tv.jpg`, `la_rent_money_order.jpg`, `commerce_ante_structure_sheet.jpg` | `11-28` | 先联网核实旧本田雅阁仪表盘、大华超市雨夜招牌、美式邮政汇票与 Commerce 结构单版式；用深靛蓝雨夜暗部对撞暖琥珀路灯/钨丝灯泡，车库折叠椅与纸箱强化硬朗刀削折面与厚涂笔触。 |
| **2. 跨幕核心亲密关系：北京爸妈家常与词典笔记 (7 张)** | `mom_braised_ribs.jpg`, `mom_dad_parcel.jpg`, `mom_sausage_balcony.jpg`, `mom_typhoon_tv.jpg`, `mom_winter_balcony.jpg`, `dad_nvidia_loss_crop.jpg`, `dad_oxford_notes.jpg` | `11-28`<br/>`11-29` | 保留北京老宅烟火气实物细节，改用厚涂暖钨丝厨房/阳台阳光硬切深青蓝室内暗影；排骨釉光、阳台腊肠与泛黄笔记纸面做出明显油画刮刀肌理与 35mm 颗粒。 |
| **3. Zoey 2023 马克杯与 4-3 表哥借口图 (2 张)** | `zoey_usc_mug_2023.jpg`, `cousin_steak_group_crop.jpg` | `11-29` | 使 `zoey_usc_mug_2023.jpg` 与已重绘的 `ig_zoey_usc_hoodie_2023.jpg` 完全统一 Doheny 图书馆琥珀斜阳油画笔触；牛排聚餐照改美式暗调餐厅暖烛光厚涂块面。 |
| **4. 第 1-3 至第 2 幕：线上封王与维加斯霓虹/焦点台 (11 张)** | `online_4table_hud.jpg`, `cajon_pass_sunrise.jpg`, `vegas_i15_dawn.jpg`, `wsop_seat_card_table42.jpg`, `vegas_convention_corridor.jpg`, `wspt_feature_lights.jpg`, `hcl_rfid_seat1_felt.jpg` *(含旧前缀名)*, `justin_6max_river_call_35mm.jpg`, `bay101_rain_neon.jpg`, `vegas_19f_ice_machine_35mm.jpg` *(计 10)* + `twoplustwo_redline_graph.jpg` *(计 11)* | `11-28`<br/>`11-29` | 荒漠黎明（`cajon_pass_sunrise` / `vegas_i15_dawn`）拉满燃烧金红切普鲁士紫蓝山脊；`19f_ice_machine` 与 `6max_river_call` 强化高反差胶片颗粒与刀削人物侧影；`hcl_rfid_seat1_felt.jpg` 重绘时抹除任何旧秀场字样，纯展示暗金 RFID 感应槽与厚涂筹码堆。 |
| **5. 第 2～4 幕：`@sora.35mm` 六宫格胶片集 (6 张)** | `sora_vegas_neon_profile.jpg`, `sora_mulholland_dusk.jpg`, `sora_contax_mirror.jpg`, `sora_darkroom_ruby.jpg`, `sora_19f_soda.jpg`, `sora_barcelona_wind.jpg` | `11-29` | 以 Contax T2 高反差黑色电影油画风重绘：暗房红宝石安全灯、穆赫兰道暮色紫蓝雾海、巴塞罗那刺眼白墙与深海蓝，面部与手部采用硬朗美式图像小说折面，彻底告别柔和摄影糖水感。 |
| **6. 第 3～4 幕：比佛利杀猪局、汽车旅馆谷底与锁仓回执 (7 张)** | `beverly_champagne_chips.jpg`, `beverly_dark_ridge_gate.jpg`, `beverly_gate_rain.jpg`, `beverly_arm_patent.jpg`, `motel_204_neon.jpg`, `el_monte_laundromat.jpg`, `justinian_escrow_receipt.jpg` | `11-28`<br/>`11-29` | **重点升级项**：`motel_204_neon.jpg`（同时被 `02` 解谜引作 204 房门外底图）与 `beverly_gate_rain.jpg` 必须做成暴雨普鲁士深蓝夜色被残缺红琥珀霓虹/铁门射灯劈开的极致黑色油画质感！ |
| **7. 第 4～5 幕：台北/巴塞/澳门/济州/WSOP 大满贯征途 (15 张)** | `pacific_wing_dawn.jpg`, `taipei_raohe_lanterns.jpg`, `taipei_beef_noodle.jpg`, `taipei_trophy_case.jpg`, `barcelona_cafe_croissant.jpg`, `barcelona_port_dusk.jpg`, `ept_golden_envelopes.jpg`, `macau_ferry_ticket.jpg`, `macau_cotai_storm.jpg`, `macau_main_bracelet.jpg`, `jeju_basalt_fog.jpg`, `jeju_tangerine_tea.jpg`, `jeju_squid_plaque.jpg`, `kpc_hu_obsidian_trophy.jpg`, `wsop_bracelet_dawn.jpg` | `11-28`<br/>`11-29` | 先联网核实饶河街牌楼、Port Olímpic、金光飞航船票、济州六棱玄武岩与 WSOP 主赛金手链真实结构；统一用浓烈厚涂笔触与琥珀金 vs 深海靛青高反差光影重塑史诗公路巡回感。 |
| **8. 公路旅途环境沉积层 (`@mojave.grain` 复用图 · 4 张)** | `monaco_marina_night.jpg`, `oceanside_pier_fog.jpg`, `phoenix_desert_sunset.jpg`, `reno_snow_lodge.jpg` | `11-28` | 统一刷成美西荒漠/海岸中画幅油画胶片质感（深青晨雾、灼热琥珀落日、粗粝笔触颗粒）。 |

### 3.3 旧稿历史废弃保留文件（5 张 · 仅防旧引用 404，v3 新树已停用）
- `chen_offer_crop.jpg`、`douyin_vegas_rumor_crop.jpg`、`lin_window_leak.jpg`、`north_collusion_chart.jpg`、`north_solver_3am.jpg`（均含旧版废角或非美区短视频元素；现已被 Worker 4 新建的 `notebook_p19_clock_muck.jpg` 等纯净资产全面替代，无需重绘，后续清理旧引用后可直接归档退役）。

---

## 四、C 档（不一致第二批）：21 张第 1 幕 Blender 建模底图与 WebGL2 实时场景引擎根因诊断及改造规格

### 4.1 涉及的全部 21 张第 1 幕 Blender 场景底图清单（`web/assets/backdrops/`）
1. **第 `1-1` 章（13 张）**：
   - `ch1_bay_campus_rain_windshield.jpg`、`ch1_turnstile_red_lobby.jpg`、`ch1_campus_rearview_rain.jpg`、`ch1_sunnyvale_balcony_dusk.jpg`、`ch1_sunnyvale_balcony_night.jpg`、`ch1_sunnyvale_porch_knock.jpg`、`ch1_i5_central_valley_road.jpg`、`ch1_tejon_la_basin_skyline.jpg`、`ch1_alhambra_balcony_day.jpg`、`ch1_alhambra_balcony_sunset.jpg`、`ch1_alhambra_balcony_night_skyline.jpg`、`ch1_valley_blvd_garage_exterior.jpg`、`ch1_zhou_garage_interior.jpg`
2. **第 `1-2` 章（8 张）**：
   - `ch1_2_alhambra_fedex_strip.jpg`、`ch1_2_savoy_valley_noon.jpg`、`ch1_2_citadel_i5_drive.jpg`、`ch1_2_commerce_floor_panorama.jpg`、`ch1_2_commerce_rooftop_night.jpg`、`ch1_2_montage_cage_cashout.jpg`、`ch1_2_montage_yellow_pot.jpg`、`ch1_2_montage_graveyard_racks.jpg`

### 4.2 代码级病灶精确定位（为什么当前 3D 底图与实时场景显得“平、塑料、无颗粒”？）

经逐行审计 [blender-ch1-scenes.py](file:///Users/xzmini98/Documents/Codex/2026-10-16/new-chat/outputs/river-lab/tools/blender-ch1-scenes.py) 与 [webgl-scene-engine.mjs](file:///Users/xzmini98/Documents/Codex/2026-10-16/new-chat/outputs/river-lab/web/ui/art/webgl-scene-engine.mjs)，锁定五大工程病灶：

1. **漫射天光过亮且色温发灰（`blender-ch1-scenes.py` L214–246 & `webgl-scene-engine.mjs` L463）**：
   - Blender `SKIES` 使用了低饱和灰粉/灰蓝天色（如 `'rain': ('9aa5ac', '546879')`、`'dusk': ('bda0a6', '495d86')`），且 `physical.inputs[1]` 世界背景漫射强度达 `0.095–0.21`，把所有背光暗部填平了；
   - WebGL2 `SURFACE` 第 463 行 `vec3 ambient = mix(horizon*.35+vec3(.054), zenith*.65+vec3(.14), ...)` 硬加了灰白常数底光，导致暗部永远沉不到《The Tall Grass》的普鲁士深靛蓝（`#0D1B2A`）。
2. **固有色偏中性水泥灰、凹凸笔触被 `OPENIMAGEDENOISE` 抹成塑料（`blender-ch1-scenes.py` L78–80, L317–336, L3440–3441）**：
   - 低采样（`20–40 samples`）直接全量开启 `OPENIMAGEDENOISE`，把墙面灰泥、柏油路、木纹与金属表面全部涂抹成了毫无笔触肌理的光滑塑料面！
3. **Blender 合成器（Compositor）仅有单节点 `FOG_GLOW`，零调色、零胶片颗粒（`blender-ch1-scenes.py` L3453–3460）**：
   - 当前合成树只有 `RLayers → Glare(FOG_GLOW) → Composite` 三颗节点，完全没有冷暖分离调色（Lift/Gamma/Gain Split-Toning）、没有高反差 S 曲线、更没有任何 35mm 胶片颗粒叠加！
4. **JPEG 字节上限死锁可能压碎胶片颗粒（`blender-ch1-scenes.py` L3464–3486）**：
   - 原脚本硬性要求输出文件落在 `97KB–180KB` 之间，一旦加入真实高频 35mm 胶片颗粒，二分查找会把 JPEG 质量压低到 `Q45–Q60`（产生严重 8×8 马赛克块并抹平颗粒）甚至直接抛 `RuntimeError: outside budget`！
5. **WebGL2 实时后处理颗粒振幅仅 `1/205` 肉眼完全不可见（`webgl-scene-engine.mjs` L679–682）**：
   - `FINISH` 着色器第 681 行 `float grain = (hash(...) - .5) / 205.;` 幅度仅 `±0.0024`（不足半个 8-bit 色阶），且为单像素白噪点而非双尺度聚簇 35mm 银盐胶片颗粒，同时缺少琥珀高光 / 普鲁士深靛暗部的 Split-Toning 映射。

### 4.3 第 5 路并行改造闭环（`Astra Worker 5 · astra-blender-relight`）
已据此编制独立零冲突的 Orca 直派任务单 [dispatch_astra_5_blender_relight.md](file:///Users/xzmini98/Documents/Codex/2026-10-16/new-chat/outputs/river-lab/docs/asset_pipeline/dispatch_astra_5_blender_relight.md)，仅独占修改 `tools/blender-ch1-scenes.py`（重渲全部 21 张第 1 幕底图，严保 `title_cover_ghibli.jpg` 与 Worker 4 新底图不动）与 `web/ui/art/webgl-scene-engine.mjs`（保持全部导出接口不变，一次性点亮全五幕实时 3D 场景的《The Tall Grass》打光与 35mm 颗粒质感），与正在运行的 Worker 1～4 实现 **100% 零文件重叠并行合龙**！
