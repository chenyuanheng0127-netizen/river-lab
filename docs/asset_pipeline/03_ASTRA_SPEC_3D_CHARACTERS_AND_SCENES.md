# 《River Lab · 查士丁尼大满贯》3D+简笔画人物建模、FaceTime 3D 镜头与美式《Tall Grass》3D 场景/牌桌施工总规范
**文档编号**：`docs/asset_pipeline/03_ASTRA_SPEC_3D_CHARACTERS_AND_SCENES.md`  
**目标执行单元**：**`Astra Worker 3`（`astra-3d-cast-and-scenes` · `gpt-6.2-astra` `--effort xhigh`）**  
**对齐基准**：`CLAUDE.md (v3)` × `docs/story_master_outline.md (v3)` × `docs/ART_COLLABORATION.md` × `docs/phone_universe/00`～`05` 定盘剧本库  
**最高视觉参考母本**：Axis Studios **《The Tall Grass / 高草丛》**（Netflix《爱，死亡和机器人》S2E5，艺术总监 Bram Sels）  
- **必看基准参考图原链接**：`https://www.animationmagazine.net/wordpress/wp-content/uploads/AxisStudios_TallGrass_002-1-1000x600.jpg`

---

## 零、置顶最高施工红线：先搜真实原型再动工 × 本地既有资产保护 × 独占文件契约

### 0.0A 铁律 A：先搜真实世界原型再施工（Mandatory Web Reference Gate）

> [!IMPORTANT]
> **严禁凭记忆或刻板印象盲做！** `Astra Worker 3`（`gpt-6.2-astra`）在动手编写任何一行 WebGL2 着色器、3D 建筑/道具网格或牌桌 CSS 之前，**必须先执行联网搜索与拉取（Web Search / Fetch）**，在工作记录中核实以下 **9 组真实世界视觉母本与地标几何比例** 后方可动工：
> 1. **总美术母本原图（必先 Fetch 拆解）**：拉取并逐层拆解 `https://www.animationmagazine.net/wordpress/wp-content/uploads/AxisStudios_TallGrass_002-1-1000x600.jpg`（Axis Studios《The Tall Grass》艺术总监 Bram Sels 设定图），提取其硬朗折面雕刻、琥珀煤油暖光切普鲁士蓝暗部（Chiaroscuro）与干刷厚涂体积雾参数；
> 2. **五号公路 Citadel Outlets（加州 Commerce）**：查证其仿古亚述王宫（萨尔贡二世王宫）米黄色长城墙、城垛齿口与**人首翼牛像（Lamassu）浮雕**的真实立面比例；
> 3. **加州 Baker 世界最高温度计（World's Tallest Thermometer）**：查证 `I-15` 公路旁 **134 英尺（41 米）三柱钢桁架塔身**、顶部圆弧温度刻度冠与竖排红色数字灯牌的真实几何构造；
> 4. **巴斯托老车站（Barstow Casa del Desierto / Harvey House）**：查证红砖墙面、米白石材连续半圆拱廊（Spanish Renaissance Colonnade）与双塔楼屋顶结构；
> 5. **南加州 1960 年代阿罕布拉 Dingbat 公寓**：查证圣盖博谷典型二层灰泥外墙、二楼外挑铁栏杆走廊，以及**一楼架空车位/波纹铁皮卷帘门车库（Tuck-under Garage）**的真实开间比例；
> 6. **永利 Encore 北侧落客廊与加州纸质临牌**：查证 Wynn / Encore Las Vegas 落客廊暖金顶棚柱廊比例，以及加州 DMV 2019+ **白底黑粗体纸质临时牌照（Temporary Paper License Plate）**真实版式（对应宾利临牌 `BD94K21`）；
> 7. **巴塞罗那奥林匹克港（Port Olímpic）**：查证海滨纯白几何防波堤、游艇桅杆林与弗兰克·盖里（Frank Gehry）**巨型金色网格鱼形雕塑（El Peix）**的海岸天际线特征；
> 8. **Triton 三叉戟与 WSOP 马蹄铁“母舰舞台（Mothership Stage）”**：查证 Triton Poker 纯金流线型**三叉戟奖杯（Trident Trophy）**与 8 座位发光 RFID 感应边框，以及拉斯维加斯 Horseshoe / Paris **WSOP 主赛 Final Nine 环形剧场灯阵主舞台**、10K 黄金主赛手链与百万美金现金砖陈列方式；
> 9. **1990 年代老沙丘赌场（Dunes Casino）泥码与硬壳方格本**：查证老拉斯维加斯 **Dunes `$500` 压缩黏土筹码（Compression-Molded Clay Chip）**边缘六组齿纹（Edge Spots）与中心圆标比例，以及 **Leuchtturm1917 / Moleskine A5 黑色硬壳方格本**（松紧绑带、圆角封皮、`5mm` 浅灰点阵/方格纸内页）真实细节。

### 0.0B 铁律 B：本地既有资产保护清单 vs `6.2 Astra` 增量新建 Diff 总表

> [!CAUTION]
> **严禁覆盖或重复造本地已有媒体与第一幕既有代码资产！** 经全仓扫描盘点，`Astra Worker 3` 必须严格区分 **`[本地已有 · 直接复用严禁覆盖]`** 与 **`[本地缺失 · 6.2 Astra 增量新建]`**：
> - **`[本地已有 · 直接复用严禁覆盖]` 的静态媒体与第一幕视图**：
>   1. **`web/assets/backdrops/`（共 22 张现成底图 · 100% 保留复用）**：`title_cover_ghibli.jpg`；`1-1` 底图 13 张（`ch1_alhambra_balcony_day.jpg`、`ch1_alhambra_balcony_night_skyline.jpg`、`ch1_alhambra_balcony_sunset.jpg`、`ch1_bay_campus_rain_windshield.jpg`、`ch1_campus_rearview_rain.jpg`、`ch1_i5_central_valley_road.jpg`、`ch1_sunnyvale_balcony_dusk.jpg`、`ch1_sunnyvale_balcony_night.jpg`、`ch1_sunnyvale_porch_knock.jpg`、`ch1_tejon_la_basin_skyline.jpg`、`ch1_turnstile_red_lobby.jpg`、`ch1_valley_blvd_garage_exterior.jpg`、`ch1_zhou_garage_interior.jpg`）；`1-2` 底图 8 张（`ch1_2_alhambra_fedex_strip.jpg`、`ch1_2_citadel_i5_drive.jpg`、`ch1_2_commerce_floor_panorama.jpg`、`ch1_2_commerce_rooftop_night.jpg`、`ch1_2_montage_cage_cashout.jpg`、`ch1_2_montage_graveyard_racks.jpg`、`ch1_2_montage_yellow_pot.jpg`、`ch1_2_savoy_valley_noon.jpg`）。`cutscene-cg.mjs` 中既有 `plate(...)` 镜头必须原封不动复用这 21 张第 1 幕底图并保留其 3D 光影叠加层！
>   2. **`web/assets/photos/`（81 个文件）、`web/assets/bgm/`（10 首 `.m4a` 配乐：`bgm_101_red_light.m4a`～`bgm_ig_rooftop_bar.m4a`）、`web/assets/voice/`（1,139 条配音音频）** 以及 **`web/ui/screenlife-ch1-views.mjs`、`web/ui/screenlife-ch1-2-views.mjs`** —— 严禁触碰任何既有媒体文件或破坏既有场景/角色/配乐索引键名！
> - **`Astra Worker 3` 6 个独占模块内的 `[本地已有 · 无损保留]` vs `[本地缺失 · 增量新建]` 精确边界**：
>   - `cast-models.mjs`：**`[本地已有 · 保留]`** 31 组基底模型 / 106 个预设键名、12 组 `CAST_POSES` 与 `BEAUTY_GLSL`；**`[增量新建]`** `Justin/陈廷/Justinian`（3 套阶段装）、`DannyHaggard`、`烧腊陈叔/UncleChen`、`老妈/Mom`、`zoey_koreatown`/`zoey_mojave_dawn`、`Sora_vault`/`Sora_barcelona`/`Sora_jeju`、`Victor Hale`/`Victor_jeju`、`Marcus Cole`、`Mark Miller`、`Kevin`、`物流老赵`/`贴膜阿强`/`月嫂林姐`、`谈轩`、`Clara Vance`/`Prof. Hal`/`Kurt`。
>   - `facetime-3d.mjs`：**`[本地已有 · 保留]`** 14 组 `FACETIME_PRESETS` 与 6 组 `SELF_PIP_PRESETS`；**`[增量新建]`** 3 组远端通话（`zoey_ny_rain_window`、`zoey_atlantic_night`、`mom_dad_mojave_carplay`）+ 4 组支持 `flipped: true` 后置镜头的主角自拍（`vegas_suite_neon`、`taipei_trophy_desk`、`barcelona_balcony`、`mojave_civic_dawn`）。
>   - `cutscene-cg.mjs` & `scene-painters.mjs`：**`[本地已有 · 保留]`** 全部 31 组 `CUTSCENE_CG_PAINTERS`、13 组 `chapterRooms`、`paintZhouGarageRoom` 与 35 组 `cuts`；**`[校准修复]`** `STAGE_SCENE_MAP` 的 `2-2`/`2-3` 顺序倒置与《Tall Grass》明暗色板；**`[增量新建]`** 第 1 幕末至第 5 幕缺失的 **13 组纯 3D WebGL2 关键叙事镜头**。
>   - `table-themes.mjs` & `table-themes.css`：**`[本地已有 · 保留]`** 21 套牌桌主题 ID；**`[校准修复]`** 彻底清零 `wspt_tv_baller` 旧版洛杉矶秀场废弃标题并归位 `2-2`/`2-3` 映射；**`[增量新建]`** `gardena_local`、`bicycle_yellow_chip`、`wsop_mothership_final` 3 套新牌桌及 CSS 材质样式。

### 0.1 `Astra Worker 3`（`astra-3d-cast-and-scenes`）唯一独占可写文件清单（共 6 个文件）
1. `web/ui/art/cast-models.mjs` —— 全五幕角色 3D SDF 雕塑体块参数、美式硬朗五官比例、服装材质与对话姿态预设库（`EXTRA_CAST_PRESETS` / `CAST_POSES` / `BEAUTY_GLSL`）。
2. `web/ui/art/facetime-3d.mjs` —— 全剧 3D FaceTime 远端视频角色与动态建筑房间着色器、自拍/后置翻转画中画（PiP）渲染器（`FACETIME_PRESETS` / `SELF_PIP_PRESETS` / `renderFaceTimeRemote` / `renderFaceTimeSelf` / `pauseFaceTimeRenderer`）。
3. `web/ui/art/cutscene-cg.mjs` —— 全五幕 16 章第一人称电影级 3D 过场镜头、公路驾驶舱、建筑外景与特写叙事静物（`CUTSCENE_CG_PAINTERS` / `getCutscenePainter` / `paintZhouGarageRoom` / `paintChapterRoom`）。
4. `web/ui/art/scene-painters.mjs` —— 牌桌与过场背后的实时 3D WebGL2 建筑/山脉/雨雾天际线驱动器及《Tall Grass》明暗油画调色盘（`SCENE_PAINTERS` / `getScenePainter` / `renderWebGLScene`）。
5. `web/ui/art/table-themes.mjs` —— 全五幕 16 章物理牌桌主题、v3 场馆映射修复（修正旧版 `2-2`/`2-3` 错位并彻底清零第一幕/第二幕 `Hustler` 字样）、台呢/扶手/镶边与桌上 3D 道具挂点（`TABLE_THEMES` / `resolveTableTheme` / `applyTableTheme` / `getTableTheme`）。
6. `web/css/table-themes.css` —— 与 `table-themes.mjs` 1:1 配套的物理皮革缝线、胡桃木瘤纹、拉丝黄铜/黑曜石金属锥形高光与梭织台呢材质样式扩展。

### 0.2 绝对禁区（只读调用，严禁修改哪怕一行！）
- **严禁修改底层共享着色器与机械臂引擎**：`web/ui/cast.mjs`（核心 SDF 光线步进与极细钢笔轮廓 Pass 签名严禁改动！）、`web/ui/arm.mjs`、`web/ui/dealer.mjs`、`web/ui/art/webgl-scene-engine.mjs`、`web/ui/art/table-montage-3d.mjs`、`web/css/table.css`、`web/css/seats.css`、`web/ui/screenlife-ch1-views.mjs`、`web/ui/screenlife-ch1-2-views.mjs`。
- **严禁触碰其他三路 Worker 独占域与 `web/assets/**` 静态媒体目录**：
  - Worker 1（手机系统与社媒 App）：`web/ui/phone.mjs`、`web/ui/phone-apps.mjs`、`web/ui/phone-social-apps.mjs`、`web/ui/screenlife-icons.mjs`、`web/css/phone-apps.css`、`web/css/phone-social-apps.css`；
  - Worker 2（相机扫描/EXIF/DTMF/方格本/音效）：`web/ui/phone-puzzle-tools.mjs`、`web/css/phone-puzzle-tools.css`、`web/core/phone-puzzles-data.mjs`、`web/ui/sound.mjs`；
  - Worker 4（GPT `6.2 Astra` 2D 插画与增量照片资产生成）：`tools/*photos*.mjs`、`tools/*illustrations*.mjs`、`web/assets/photos/**`、`web/assets/backdrops/**`。
- **向后兼容硬约束**：上述 6 个独占文件中所有现有导出的函数名、常量名及旧版阶段别名键（Legacy Alias Keys）**必须 100% 保留可解析**，确保现有单元与 E2E 测试集零回归报错。

---

## 一、总美术基调：Axis Studios《The Tall Grass》× 5.2 Fable「3D + 极细钢笔勾线」融合法则

### 1.1《The Tall Grass / 高草丛》四大美式视觉基因转化标准
对照基准图 `AxisStudios_TallGrass_002-1-1000x600.jpg`，将 Bram Sels 的表现主义厚涂美学转化为本项目的实时 WebGL2 3D 语言：

| 视觉维度 | 《The Tall Grass》核心美学特征 | 在本项目 3D WebGL2 管线中的工程落地规范 | 严令禁止的劣化表现（100% BANNED） |
| :--- | :--- | :--- | :--- |
| **1. 几何体块折面**<br/>*(Sculptural Planar Chisel)* | 人物面部、山脊岩石与建筑立面均呈刀劈斧凿般的硬朗块面转折（Chiseled Planes），拒绝圆滑充气感 | • `cast-models.mjs` 强化颧骨、下颌角（`jawWidth`）与眉弓（`browTilt`）折面对比；<br/>• `cutscene-cg.mjs` / `scene-painters.mjs` 使用带精确倒角（`bevel`）与硬法线棱线（arris）的几何体块构建建筑与山体 | 严禁圆球充气娃娃脸、日漫尖下巴大眼睛、或扁平 2D Canvas `box()/oval()` 简笔涂鸦框线 |
| **2. 戏剧性冷暖明暗切割**<br/>*(Chiaroscuro Split Lighting)* | 一侧是滚烫的煤油提灯琥珀黄 / 落日烧灼金红，另一侧直接切入浓重深邃的普鲁士蓝 / 冷青煤烟暗部，明暗交界线如刀锋般干脆 | • 充分利用 `cast.mjs` 既有的单刀明暗交界线（`smoothstep(-0.03, 0.05, lit)`）与边缘轮廓光（`uRim` + `uBounce`）；<br/>• 场景主光统一拉大冷暖色温差：暖源 `#eba04e / #d96538` ↔ 暗部环境天光 `#0d1826 / #16283a` | 严禁灰蒙蒙无主次光的平涂照明、严禁高饱和赛博朋克粉紫乱闪霓虹 |
| **3. 厚涂笔触与颗粒肌理**<br/>*(Painterly Impasto & Film Grain)* | 阴影与高光过渡处带有干刷油画笔触肌理、空气烟尘体积光束（Tyndall Shafts）与粗粝胶片颗粒 | • 在 `scene-painters.mjs` 与 `facetime-3d.mjs` 背景层叠加强方向性油画笔触噪波（Anisotropic Brush-Stroke FBM）与体积雾光柱；<br/>• 无 WebGL2 降级兜底必须为无黑框的厚涂明暗色块渐变 + 柔和散景光斑 | 严禁塑料高光磨皮感、严禁生硬纯色 CSS 线性渐变敷衍了事 |
| **4. 5.2 Fable 标志性「3D + 简笔画」统一性** | 人物并非写实恐怖谷网格，而是 **雕塑感 3D SDF 实体 + 恒定极细建筑钢笔墨线（Silhouette + Crease + Material Border）** | • 所有牌桌对手、荷官、过场出场角色及 FaceTime 通话角色，100% 走 SDF Raymarching + 细墨线轮廓管线；<br/>• 第一人称场景 CG（`cutscene-cg.mjs`）以光影建筑、车辆驾驶舱与叙事静物为主角，严禁塞入低模木偶人 | 严禁在 `cutscene-cg.mjs` 用方块圆柱拼凑丑陋的火柴人/木偶假人；严禁改写 `cast.mjs` 核心轮廓线算法 |

### 1.2 全五幕《The Tall Grass》标准冷暖光影色板（`scene-painters.mjs` `paint` 升级基准）

```js
// [0: Zenith 天顶冷暗, 1: Horizon 地平线油画雾, 2: Key Practical 戏剧主暖/冷源, 3: Lamp 高光芯, 4: Felt 台呢主调, 5: Architecture 墙体固有色]
export const TALL_GRASS_PALETTES = {
  bay_rain:   ['#0b1522', '#263849', '#d9483b', '#ffcf96', '#24473a', '#3a424a'], // 1-1 北湾冷雨与翼闸闷红灯
  i5_highway: ['#1d354d', '#c98850', '#e89b48', '#ffe6b3', '#2e5944', '#7a634b'], // 1-1/1-2 五号公路枯黄牧场与琥珀斜阳
  la:         ['#121f30', '#6e3b49', '#e07a45', '#ffdca8', '#245940', '#584c44'], // 1-1/1-2 阿罕布拉紫红晚霞与山谷大道烧腊暖霓虹
  online:     ['#09111c', '#1e2f42', '#52a8b8', '#f0b878', '#263946', '#3e3a36'], // 1-3/4-1 暗室裂屏冷青荧光切暖黄台灯
  vegas:      ['#18273c', '#b86843', '#e69d45', '#ffe4a8', '#234a3a', '#8c735b'], // 2-1~2-3/5-3~5-4 莫哈韦荒漠热浪与赌城琥珀金黑
  beverly:    ['#0e1621', '#3d3538', '#c87d4b', '#ffd59e', '#4f2c30', '#6b5b4e'], // 3-1 穆赫兰道浓雾与半山红酒暖琥珀陷阱
  motel:      ['#0a121c', '#29222b', '#d94b38', '#ffb870', '#38463a', '#594a42'], // 3-2 暴雨防弹夜窗钠灯与 $85 汽车旅馆残破红霓虹
  taipei:     ['#10222e', '#3c525c', '#df5b43', '#ffdfa8', '#2e544d', '#5d584f'], // 4-2 台北十一月湿冷青灰雨巷与八德路牛肉面炉火
  europe:     ['#284b6e', '#d8a67e', '#e59a54', '#fff0cc', '#243c54', '#b8a289'], // 4-3 巴塞罗那刺眼白墙、地中海钴蓝与金暮色
  macau:      ['#0f1a2c', '#4b4754', '#c98a4b', '#ffd996', '#522933', '#6b5b4b'], // 4-4 澳门八号风球铅灰海雾与茶席老班章琥珀汤色
  jeju:       ['#182936', '#586c73', '#64a6b0', '#f5dca8', '#26444b', '#434648'], // 5-1/5-2 济州岛西归浦黑色玄武岩与 RFID 冷白聚光灯
};
```

---

## 二、全五幕人物 3D SDF 建模参数与姿态全表（`web/ui/art/cast-models.mjs`）

### 2.1 核心规范与 `v3` 命名对齐要求
1. **保持 `cast.mjs` 统一参数签名不变**：
   - 普通角色：`figure(skin, hair, cloth, kind, face, tone)` + 可选 `{ smile, gaze, sideLean }`；
     - `kind = [hairStyle, outfitStyle, accessory, build]`（`hairStyle`: `0` 短飞机头, `1` 侧分, `2` 中分长发, `3` 低发髻, `4` 硬朗寸头, `5` 鸭舌帽, `6` 光头/极短茬, `7` 齐耳短发, `8` 侧分大波浪；`outfitStyle`: `0` 圆领T恤, `1` 连帽卫衣, `2` 西装领带, `3` 立领夹克/衬衫, `4` 敞怀夹克/围裙叠穿, `6/7/8` 女性西装/礼服斜肩/羊绒大衣, `9` 老爸针织V领背心；`accessory`: `0` 无, `1` 墨镜, `2` 细框眼镜, `3` 头戴耳机, `4` 金属圆环耳环, `5` 垂坠耳饰；`build`: `-0.45..+0.65` 肩宽体格）。
     - `face = [beard (0无 / 1修剪胡茬 / 2浓密络腮胡), jawWidth (-0.4..+0.45), browTilt (-0.8..+0.3), partSide (-1|1)]`。
   - 女性精雕角色（`Zoey`、`Sora` 及女性配角）：启用 `beauty: true` 走 `BEAUTY_GLSL`，并在 `beautyFaceInk` / `beautyLook` 中保持美式图像小说的立体鼻梁、颧骨阴影面与克制哑光唇色（严禁网红尖下巴）。
2. **彻底落实 `v3` 角色正名，同时兼容旧键防崩**：
   - 必须新增/校准 **`Justin` / `陈廷` / `Justinian`**、**`烧腊陈叔` / `UncleChen`**、**`老妈` / `Mom`**、**`Victor Hale`**、**`Marcus Cole`**、**`Mark Miller`**、**`Kevin`**、**`物流老赵`**、**`贴膜阿强`**、**`月嫂林姐`**、**`Clara Vance`**、**`Prof. Hal`**、**`Kurt`** 等完整预设；
   - `Sora` 全五幕统一使用 `Sora` 系列预设（包括 `4-3` 巴塞罗那 `Sora_barcelona` 与 `5-2` 济州岛 `Sora_jeju`），同时保留旧键 `Elena` / `elena_barcelona` 指向同一套 `Sora` 预设，确保旧测试脚本零报错而视觉 100% 统一。

### 2.2 全剧 16 章角色 3D 模型预设全量清单（`EXTRA_CAST_PRESETS` 必含条目）

| 角色组 | 标准预设键名 (`data-fig` / Preset Key) | 登场幕次 | 美式体块结构与服装/配饰参数设计 (`kind` / `face` / `cloth` / `tone`) | 角色神态与专属姿态 (`CAST_POSES`) |
| :--- | :--- | :---: | :--- | :--- |
| **1. 男主角**<br/>`Justin`（陈廷 / `Justinian`） | `Justin`, `陈廷`, `Justinian`, `justin_hoodie`, `justin_vegas`, `justin_champion` | `1-1`～`5-4` | 28 岁自律清瘦工程师体格（`build: 0.04`），利落侧分短发（`hs: 1`），棱角分明的下颌（`jaw: 0.08`），冷静微压眉弓（`brow: -0.18`）。<br/>• `justin_hoodie` (`1-1~1-3`/`4-1`): 深炭灰连帽卫衣 `#262d36` (`outfit: 1`)；<br/>• `justin_vegas` (`2-1~3-2`): 暗夜黑立领夹克 `#1a1e26` (`outfit: 3`)；<br/>• `justin_champion` (`4-2~5-4`): 剪裁锋利的深黑曜石西装敞领 `#14171f` (`outfit: 2/3`)，琥珀金轮廓反光 `#d8a25e`。 | `sitting` / `dialogue_serious` / `dialogue_cold` |
| **2. 死党→经纪人**<br/>`Danny`（周丹尼） | `Danny`, `danny`, `DannyHome`, `DannyVegas`, `DannySuit`, `DannyHaggard` | `1-1`～`5-4` | 微壮圆润体型（`build: 0.22`），短蓬松碎发（`hs: 0`），外八字讨好/焦躁眉（`brow: +0.16` → 后期 `-0.22`）。<br/>• `DannyHome` (`1-1~1-3`): 洗旧藏蓝南加大卫衣 `#2d3b4e` (`outfit: 1`)；<br/>• `DannyVegas` (`2-1~3-2`): 花哨紫褐敞怀夹克 `#3e2c46` (`outfit: 4`)；<br/>• `DannySuit` (`4-1~5-2`): 紧绷商务西装 `#232938` (`outfit: 2`)；<br/>• **`DannyHaggard` (`5-3~5-4` 新增)**: 憔悴胡茬（`beard: 1`）、眼窝暗影、皱巴巴褪色灰卫衣 `#42454a`，用于 `5-3` 决裂与 `5-4` 后街退场。 | `coach_standing` / `dialogue_lean` / `corridor_lean` |
| **3. 前女友·记者**<br/>`Zoey`（`@zoey.w`） | `Zoey`, `zoey`, `zoey_pier_sunset`, `zoey_ny_hotel`, `zoey_tv_studio`, `zoey_rooftop_bar`, `zoey_koreatown`, `zoey_mojave_dawn` | `1-1`～`5-4` | `beauty: true`。知性立体的鼻梁与下颌线（`jaw: -0.28`），干练微挑眉（`brow: 0.10`），深栗色侧分长卷发 + 极简金属圆环耳环（`[8, 6/8, 4, -0.38]`）。<br/>• `zoey_pier_sunset` (`1-2`): 卡其驼色海风风衣 `#b98f68`，落日金红轮廓光 `#e88a5a`；<br/>• `zoey_koreatown` (`3-1`): 曼哈顿深藏青调查记者西装 `#1e2d42`；<br/>• `zoey_mojave_dawn` (`5-4` 真结局): 晨光米白亚麻衬衫外套 `#d8cbb8`，柔和玫瑰金反光。 | `dialogue_warm` / `dialogue_serious` |
| **4. 商学院老同学**<br/>`Sora` | `Sora`, `sora`, `SoraVegas`, `Sora_vault`, `Sora_barcelona`, `Sora_jeju` *(兼容别名 `Elena`, `elenaVault`, `elena_barcelona`)* | **`2-2` 起登场**<br/>*(第 1 幕严禁渲染)* | `beauty: true`。雕塑感冷艳高级脸（`jaw: -0.34`），乌黑侧分大波浪遮单肩、露单侧垂坠金耳饰（`[8, 7/8, 5, -0.42]`）。<br/>• `SoraVegas` (`2-2~2-3`): 永利午夜香槟紫灰斜肩礼服 `#383544` (`outfit: 7`)；<br/>• `Sora_vault` (`3-2` 四号位处刑): 冰冷炭黑羊绒高领 `#1e2028` (`outfit: 8`, `brow: -0.26`)；<br/>• `Sora_barcelona` / `Sora_jeju` (`4-3` / `5-2` 阳光单飞): 干净米白/浅灰风衣 `#9c968e` (`outfit: 8`)，地中海清透天光反光 `#7fa6b8`。 | `dialogue_smirk` / `trap_watch` / `corridor_lean` |
| **5. 北京父母**<br/>`老妈` & `老陈头` | `老妈`, `Mom`, `老陈头`, `老爸`, `Dad` | `1-1`～`5-4` | • **`老妈`（新增牌桌/对话通用预设）**: 温厚低挽发髻（`hs: 3`），枣红针织开衫配围裙/立领 `#8c534b` (`[3, 3, 2, 0.24]`)，老花镜（`ac: 2`），暖汤橙反光 `#d88b52`；<br/>• **`老陈头`**: 半白侧分短发 `#78736a`，标志性针织 V 领毛背心叠穿白衬衫（`outfit: 9`）+ 细框老花镜（`ac: 2`），倔强微蹙眉（`[0, 0.22, 0.12, -1]`）。 | `dialogue_warm` / `dialogue_mentor` |
| **6. 626 广东老街坊**<br/>`周叔` & `烧腊陈叔` | `周叔`, `UncleZhou`, **`烧腊陈叔`**, **`UncleChen`**, `物流老赵`, `贴膜阿强`, `月嫂林姐`, `阿Ken` | `1-1`、`1-2`、`4-1`、`5-3`、`5-4` | • **`周叔`**: 62 岁精干寸头灰发（`hs: 4`），深褐唐装立领夹克 `#3d352e` + 细框老花镜（`[4, 3, 2, 0.30]`），慈祥稳重；<br/>• **`烧腊陈叔`（重点新增！）**: 60 岁阔肩壮实烧腊师傅（`build: 0.44`），方下颌（`jaw: 0.34`），侧分花白短发（`hs: 1`），暗枣红明炉工装敞领衬衫 `#542924` (`[1, 3, 0, 0.44]`)，明炉烤鸭麦芽糖暖橘反光 `#df8448`；<br/>• 补齐车库八人桌固定街坊：`物流老赵`（棒球帽壮汉 `hs: 5`）、`贴膜阿强`（窄脸连帽衫）、`月嫂林姐`（低发髻温和女长辈 `hs: 3`）。 | `sitting` / `dialogue_warm` |
| **7. 赌城退伍老江湖**<br/>`老 Ray` | `老 Ray`, `OldRay`, `OldRay_table`, `OldRay_coat` | `2-1`、`2-2`、`3-1`、`5-3`、`5-4` | **美式西部硬汉雕塑脸**：花白侧分背头 `#8a8378`（`hs: 1`），浓密修剪花白络腮胡（`beard: 2`），刀削宽下颌（`jaw: 0.34`），深陷锐利眉弓（`brow: -0.24`），旧沙色退伍野战夹克 `#4c473e` + 飞行员墨镜/素脸变体（`[1, 3, 0/1, 0.36]`），荒漠风沙金反光 `#c8ae7e`。 | `dialogue_mentor` / `sitting` |
| **8. 比佛利伙牌双煞**<br/>`Victor Hale` & `Marcus Cole` | `Victor`, `Victor Hale`, `VictorHost`, `Victor_jeju`, `Marcus`, `Marcus Cole`, `MarcusVault` | `2-2`、`2-3`、`3-1`、`3-2`、`5-1` | • **`Victor Hale`**: 44 岁比佛利私募合伙人，银灰鬓角背头（`hs: 1`），精致修剪短须（`beard: 1`），温和假笑嘴角（`smile: 0.35`）配阴鸷眉角（`brow: -0.26`），勃艮第酒红羊绒西装 `#3d2026` (`[1, 2, 0, 0.34]`)；`Victor_jeju` (`5-1` 崩溃态) `smile: -0.2, brow: -0.45`；<br/>• **`Marcus Cole`**: 36 岁前华尔街高频量化杀手，锋利窄下颌，极度冷酷压眉（`brow: -0.40`），哑光枪黑高领西装 `#14171d` (`[1, 2, 0, 0.24]`)，冷钢蓝反光 `#6c87a6`。 | `dialogue_host` / `trap_watch` / `dialogue_cold` |
| **9. 阳光豪客宗师**<br/>`Tony Lin` & `老臧` | `Tony Lin`, `TonyLin`, `老臧`, `LaoZang`, `Arron` | `2-3`、`4-2`、`4-3`、`4-4`、`5-1`～`5-4` | • **`Tony Lin`**: 清爽阳光高额赛名将，利落微翘短发（`hs: 0`），黑色巡回赛拉链卫衣叠穿 `#1d2430` (`[0, 4, 0, 0.10]`, `smile: 0.45`)；<br/>• **`老臧`**: 气度沉凝的传奇前辈，稳重背头（`hs: 1`），墨绿黑中式立领定制衬衫 `#222c28` + 无框眼镜（`[1, 3, 2, 0.24]`），老班章茶汤暖金反光 `#c9a25d`。 | `sitting` / `dialogue_mentor` |
| **10. 硅谷职场与世界大赛群雄** | `Mark Miller`, `Ryan`, `阿杰`, `Kevin`, `Oliver`, `Linus`, `Galfond`, `Jungleman`, `Adrian Mateos`, `Stephen Chidwick`, `Fedor Holz`, `Jason Koon`, `Elton Tsang`, `谈轩`, `Phil Ivey`, `Daniel Negreanu` | `1-1`、`1-2`、`4-1`～`5-4` | 保留并微调 `cast-models.mjs` 既有 11 位世界名将预设的光影对比度（如 `Ivey` 侧倾凝视 `sideLean: 0.18, gaze: 0.45`、`Chidwick` 冷峻微胡茬、`Jungleman` 压迫感盯人），补齐 `Mark Miller`（北湾白人研发经理）、`Kevin`（硅谷新贵蓝衬衫）与 `谈轩`（兼容 `谭轩` 双键名）。 | `sitting` / `dialogue_guard` |

---

## 三、全剧 3D FaceTime 视频通话与画中画（PiP）预设全表（`web/ui/art/facetime-3d.mjs`）

### 3.1 技术升级要点
- **坚守零照片贴图扭曲铁律**：`renderFaceTimeRemote` 与 `renderFaceTimeSelf` 全程采用双 Pass WebGL2 着色器——Pass 1（`ROOM_FRAG`）渲染带《Tall Grass》明暗体积光与动态道具（转动的吊扇阴影、圣莫尼卡摩天轮、炖汤蒸汽、澳门台风横雨、北京除夕/夏夜吊灯）的 3D 空间；Pass 2 渲染与 `cast.mjs` 同源的 3D SDF 细墨线人物并实时驱动呼吸、眨眼、说话口型（`cadence`）与手持拍摄微晃（`sway`）。
- **无 WebGL2 降级保证**：Headless 测试环境下必须绘出带清晰角色剪影与环境光影色块的 2D 兜底帧，严禁白屏或报错。

### 3.2 远端呼叫方预设全表（`FACETIME_PRESETS` · 共 17 个预设键：既有 14 个保留 + 增量新建 3 个）

| 预设 ID (`preset`) | 触发章节与剧本节点 | 远端角色 (`rig` + `guest`) | 3D 房间建筑与动态环境光影细节 (`ROOM_FRAG` 必做视觉锚点) |
| :--- | :--- | :--- | :--- |
| **`interviewer_ryan`** `[本地已有·保留]` | `1-1` S7 (`2026-03-09 13:59 PDT` · `C1.1`) | 面试官 `Ryan`（疲惫多疑神态 `tired: true`） | 居家办公灰白百叶窗背景，**头顶三叶吊扇实时旋转投下周期性掠过墙面与肩膀的冷灰扇叶阴影**，营造十四分钟审讯式压迫感。 |
| **`mom_kitchen`** `[本地已有·保留]` | `1-1` S5 CarPlay 语音头像 / 日常晚间 | `老妈`（端白瓷汤碗 `prop: 1`） | 北京海淀老宅暖黄瓷砖厨房，砂锅咕嘟冒出三缕动态上升白蒸汽，窗外清晨/傍晚冷蓝天色与室内暖钨丝灯强烈冷暖对撞。 |
| **`mom_balcony_day`** `[本地已有·保留]` | `3-2` (`C8.1-C` 谷底报平安 · 京白昼 vs 美西凌晨) | `老妈` | 北京晴朗冬/夏日封闭阳台，晒着暖粉色棉被与花盆里随风微晃的四株青葱，明亮天光与主角右下角昏暗霓虹旅馆自拍形成残酷反差。 |
| **`zoey_pier_sunset`** `[本地已有·升级摩天轮]` | `1-2` S4 (`2026-04-02 18:08 PDT` · `C2.3`) | `Zoey`（驼色风衣海风拂发） | **圣莫尼卡木栈桥黄昏**：烧成金红与紫罗兰色的太平洋晚霞，身后远处 **太平洋公园摩天轮（Ferris Wheel）轮廓灯缓缓转动**，海浪波光反射。 |
| **`zoey_ny_rain_window`** **`[增量新建]`** | `1-2` S1 聊透支线 / `1-3` 跨美东晚间连线 | `Zoey`（深藏青毛衣，手捧热茶 `prop: 3`） | **曼哈顿雨夜公寓窗边**：玻璃上滑落晶莹雨痕，窗外中城高楼暖琥珀与普鲁士蓝散景光斑，室内一盏暖黄绿罩银行家台灯切亮半边侧脸。 |
| **`zoey_tv_studio`** `[本地已有·保留]` | `1-1` S9 `@zoey.w` IG Story 财经直播台切片 | `Zoey`（职业深蓝西装） | 纽约财经演播厅冷蓝 LED 矩阵背景与演播桌硬轮廓光（机身微晃极小 `sway: 0.28`，三脚架固定机位感）。 |
| **`zoey_rooftop_bar`** `[本地已有·保留]` | `1-1` S9 `@zoey.w` IG Story 下东区酒吧切片 | `Zoey` + 闺蜜 `chloeFriend` 双人同框 | 曼哈顿下东区露天屋顶酒吧，暖黄串灯散景摇曳，手持微晃明显（`sway: 1.75`），举冰饮碰杯。 |
| **`zoey_ny_hotel`** `[本地已有·保留]` | `1-1` S9 / `2-2` 出差酒店深夜 | `Zoey`（酒红卫衣） | 芝加哥/赌城出差酒店昏暗暖褐床头阅读灯与落地窗外城市冷蓝夜景。 |
| **`danny_corridor`** `[本地已有·保留]` | `2-1` / `2-3` / `4-4` 赛场外廊连线 | `Danny`（卫衣胸牌挂绳晃动，端外带咖啡 `prop: 2`） | 锦标赛会展走廊，头顶暖黄筒灯池与蓝色赛事导视牌。 |
| **`sora_ice_19f`** `[本地已有·保留]` | `2-2` (`2026-06-12` 永利/马蹄铁 19 楼制冰机 · `C5.1`) | `Sora`（香槟羊绒披肩，端冰桶/苏打 `prop: 4`） | 19 楼幽暗酒店走廊壁灯与不锈钢制冰机冷蓝指示灯交织，《Tall Grass》式深褐红暗部与暖金侧逆光。 |
| **`sora_darkroom`** `[本地已有·保留]` | `3-1` / `3-2` 暗红酒窖外廊预警连线 | `Sora`（深红暗房微光） | 穆赫兰道暗红安全灯阴影，压抑危险气息。 |
| **`mom_dad_home`** `[本地已有·保留]` | **`4-2` (`2026-11-20 20:00 CST` · `C10.3` 台北零时差晒首冠)** | **`老妈` + `老陈头` 双人挤在镜头前** (`guest: dad`) | 北京餐厅暖橙吊灯下木纹餐桌，老陈头戴老花镜从老妈肩膀后探头眯眼看你的奖杯，热气腾腾的家常菜暖光。 |
| **`sora_port`** `[本地已有·保留]` *(含兼容键 `elena_barcelona`)* | `4-3` 巴塞罗那奥林匹克港黄昏海风 | `Sora`（米白风衣单飞态） | 巴塞罗那旧港（Port Vell）深蓝海面波光、白色游艇桅杆阵列与绿色航标灯闪烁。 |
| **`zoey_atlantic_night`** **`[增量新建]`** | `4-3` (`2027-03-05 23:30 CET / 17:30 EST` · `C11.2` 定情) | `Zoey`（温柔卸防神态 `mood: 'warm'`） | 纽约布鲁克林褐石公寓傍晚斜阳窗台，金琥珀夕照穿过书架尘埃体积光。 |
| **`arron_macau`** `[本地已有·保留]` | `4-4` 澳门八号风球夜茶席连线 | `老臧`（端青瓷功夫茶杯 `prop: 3`） | 路氹高楼层 VIP 套房，窗外狂风暴雨横扫玻璃，室内紫砂茶海升起袅袅白雾与沉稳暖金顶光。 |
| **`mom_dad_mojave_carplay`** **`[增量新建]`** | **`5-4` (`G5` 真结局 `FAMILY ≥ 2` 车载双线彩蛋 & 结局三越洋归家)** | **`老妈`（又哭又笑）+ `老陈头`（偷抹眼角）** | 北京夏夜（`20:45 CST`）灯火通明的客厅餐桌，桌上摆着刚出锅冒白气的 **酸菜猪肉饺子大瓷盘**，与莫哈韦晨光公路遥相呼应！ |

### 3.3 主角自拍与后置翻转画中画预设全表（`SELF_PIP_PRESETS` · 共 10 组，全面支持 `flipped: true` 后置镜头！）

| 自拍预设 ID (`selfPreset`) | 适用章节 | 前置自拍画面 (`flipped: false`) | 后置翻转镜头画面 (`flipped: true` · 展示主角眼前实物！) |
| :--- | :---: | :--- | :--- |
| `car_rain` | `1-1` S1/S5 | 旧雅阁车内幽暗仪表盘冷青绿微光映在 Justin 下颌 | 雨刮器刮过的北湾园区冷雨挡风玻璃 / `I-5` 牧场公路 |
| `alhambra_sofa` | `1-1` S7/S8 | 阿罕布拉客厅沙发，**右侧阳台强烈南加阳光切亮左脸**（完美解释面试往右瞥窗！） | 掉漆二楼铁栏杆与外面摇晃的棕榈树影、圣盖博山脊 |
| `sgv_desk` | `1-3` / `4-1` | 暗室双显示器 / 裂屏笔记本冷蓝光打在专注冷峻的眉眼上 | 屏幕上跳动的 12 桌锦标赛矩阵与右下角 `4.80s` 计时器 |
| `vegas_suite_neon` *(新增)* | `2-2` / `5-3` | 高楼层套房落地窗前，赌城大道琥珀与绯红霓虹流光掠过侧脸 | 脚下荒漠里绵延十英里的拉斯维加斯大道灯海 |
| `motel_dark` | `3-2` | **`$85` 霓虹汽车旅馆**：坏了一半的红琥珀色霓虹透过塑料百叶窗在脸上切出囚笼条纹 | 桌上锡纸盒里漏了一桌咸油的 `$4.99` 烤鸡残骸与雨夜窗缝 |
| `hero_plane` | `4-1 → 4-2` | `LAX ✈ TPE` 夜航机舱椭圆形舷窗，北太平洋破晓深蓝晨曦映亮侧脸 | 舷窗外三万英尺高空翻涌的靛青云海与金色日出线 |
| `taipei_trophy_desk` *(新增)* | `4-2` (`C10.3`) | 信义区酒店暖灯下卸下防备微露笑意的 Justin | **后置镜头对准书桌上熠熠生辉的亚洲主赛首冠银质奖杯！**（供北京爸妈截屏当锁屏） |
| `barcelona_balcony` *(新增)* | `4-3` (`C11.2`) | 奥林匹克港海风吹动额发，身后地中海月光与港口琥珀灯火 | 巴塞罗那夜晚拍岸的白色浪花与远处帆船灯影 |
| `macau_suite` | `4-4` | 路氹套房暖黄壁灯与窗外八号风球闪电冷光交替 | 被台风彻底封锁、空无一车的跨海大桥雨雾奇观 |
| `mojave_civic_dawn` *(新增)* | `5-4` (`G5`) | **白色旧思域副驾/主驾晨光**：莫哈韦玫瑰金色朝阳洒满车厢，嘴角终于松弛下来的微笑 | 中控杯架两杯热美式、腕间一闪而过的 **WSOP 主赛黄金手链** 与前方笔直通向地平线的 `I-15` 沙漠公路！ |

---

## 四、全五幕 16 章美式公路与黑色光影 3D 场景、牌桌与关键 3D 道具全表

### 4.1 逐幕 3D 过场与环境背景资产清单（`cutscene-cg.mjs` & `scene-painters.mjs`）

> **[工程实现准则]**：全部通过 `webgl-scene-engine.mjs` 的 `createSceneMesh()` + `renderSceneMesh()` 构建真实三维透视建筑、地形、水面折射、挡风玻璃雨滴与《Tall Grass》明暗体积光（严禁任何 2D 扁平简笔线条景物！）。对于 `1-1` / `1-2` 已有 `plate(...)` 混合镜头，确保在底图未加载或纯 3D 模式下均有完整的厚涂光影几何体兜底。

#### 第一幕：硅谷冷雨、五号公路南下与阿罕布拉一楼卷帘门车库（`1-1` ～ `1-3`）
| 章节 | 场景 / 镜头 ID (`sceneId` / `cgId`) | 空间构图、《Tall Grass》冷暖光影与核心三维叙事细节 |
| :-: | :--- | :--- |
| **`1-1`** | `cg_1_1_parking_rain` / `ch1_car_rain_lot` | 北湾桑尼维尔园区雨雾露天停车场（第一人称车内视角）：雨刮器慢速扫过玻璃水痕，**副驾杯架里搁着冰块化透分层为淡褐水的半杯美式**，远处四层冷白玻璃办公楼淹在普鲁士蓝冷雨里。 |
| **`1-1`** | `cg_1_1_turnstile_red` | 四号楼挑高混凝土玻璃大堂：**不锈钢翼闸刷卡区爆出刺眼闷红光（`signalLamp` `#e6392e`）**，地面湿漉漉倒映着冷白顶灯与红色警戒光晕。 |
| **`1-1`** | `cg_1_1_campus_rearview` | 驶离园区大道：湿工牌挂绳塞在副驾储物格缝隙，车内后视镜特写框住渐渐被灰蓝雨雾吞没的四层硅谷玻璃楼。 |
| **`1-1`** | `cg_1_1_sunnyvale_adu_night` / `ch1_sunnyvale_night_skyline` / `cg_1_1_landlord_door` | 雨停后冷如铁锅的北湾后院小屋（ADU）折叠躺椅夜景；门廊湿黄壁灯下闪烁的黄铜门锁。 |
| **`1-1`** | `ch1_i5_cockpit` / `ch1_i5_central_valley` / `cg_1_1_tejon_la_basin` | **公路片第一乐章（`I-5 South` 342 英里）**：定速 75 英里第一人称本田雅阁驾驶舱，两侧掠过帕切科山口厚涂金赭色枯黄牧场与山脊上**缓慢旋转的白色风力发电机阵列**；翻越葡萄藤山口瞬间，漫无边际的南加州琥珀色阳光倾泻砸满挡风玻璃，俯瞰灰金色洛杉矶盆地。 |
| **`1-1`** | `ch1_alhambra_day_skyline` / `ch1_alhambra_sunset_skyline` / `ch1_alhambra_night_skyline` / `cg_1_1_danny_sofa_welcome` | 阿罕布拉 60 年代老式二层公寓（Dingbat）掉漆铁栏杆外廊与客厅灯芯绒沙发（搭着带折痕的蓝色 Target 新被子，茶几冒白气的冰气泡水罐）；锁步支持 **正午白光 → 圣盖博山脊烧成紫红色的落日火烧云 → 山谷大道橘红繁体霓虹夜景** 三态无缝切换！ |
| **`1-1` & `1-2`** | `cg_1_1_alhambra_dingbat_night` / `cg_1_1_zhou_garage_table` / `paintZhouGarageRoom` | **起点圣地：自家一楼周叔卷帘门车库**：半拉起的波纹铁皮卷帘门，门缝泻出暖黄钨丝灯泡光；车库内 **八只黑色长尾铁票夹（`binder_clips`）将深绿绒布死死绷在长条折叠桌上**，角落旧海尔小冰箱发着幽绿指示灯，塑料折叠椅旁放着 **红色美心月饼铁盒（塞着 `$5` 美钞糖水钱）** 与油纸包着的半只明炉烧鸭！ |
| **`1-2`** | `cg_1_2_fedex_strip` / `cg_1_2_savoy_noon` | 山谷大道午后快递店外景；夏蕙西餐（Savoy）红色塑料卡座、白瓷盘海南鸡油饭与收银台醒目的红底黄字 **`CASH ONLY`** 牌。 |
| **`1-2`** | `cg_1_2_citadel_drive` (`ch1_2_citadel_drive`) | **公路片地标 + 解谜联动（`I-5 Exit 130`）**：`17:42 PDT` 低角度琥珀斜阳下，五号公路左侧掠过半英里长的 **古亚述王宫带翼公牛浮雕米黄城墙**，斜阳将公牛双翼阴影精准投向第 19 块里程护栏（视觉呼应 `02` 谜案一 `Exit 130` 线索！）。 |
| **`1-2`** | `cg_1_2_commerce_floor` / `cg_1_2_commerce_rooftop` | 洛杉矶本地两百桌无老虎机平民大厅拱顶；**凌晨 `01:50 AM` 停车楼顶层水泥护栏**：冷青夜风中俯瞰脚下 `I-5` 高速如熔岩长河般奔涌的红色尾灯与白色头灯流！ |
| **`1-3`** | `online_bounty_desk` / `cg_act2_online_monitors` / **`cg_1_3_baker_thermometer` *(新增)*** | 次卧暗室双显示器 12 桌同屏蓝青冷光与杯中浓茶；以及 `04-28` 清晨驶上 `I-15` 莫哈韦沙漠，公路边耸立入靛蓝晨空的 **134 英尺贝克巨型温度计（数字灯牌亮着橙红 `088°F`）** 与荒废过山车剪影！ |

#### 第二幕：荒漠霓虹、老赌城暗角、永利酒廊与 WSOP 焦点台（`2-1` ～ `2-3`）
| 章节 | 场景 / 镜头 ID (`sceneId` / `cgId`) | 空间构图、《Tall Grass》冷暖光影与核心三维叙事细节 |
| :-: | :--- | :--- |
| **`2-1`** | `cg_act3_mojave_dawn` / **`cg_2_1_drained_pool_motel` *(新增)*** | 莫哈韦约书亚树黎明公路；维加斯后街 `$69` 老酒店 204 房：**窗外是被抽干水、刷着刺眼浅蓝水泥漆的空泳池底**，屋内昏暗棕褐床头柜上搁着一本黑皮《基甸圣经》（呼应 `02` 奇案三！）。 |
| **`2-1`** | **`cg_2_1_spring_mtn_ramen` *(新增)*** / **`cg_2_1_bellagio_garage_5f` *(新增)*** | 春山路凌晨 `02:35` 暖黄木格拉面吧台，白瓷碗清汤牛肉雾气旁立着老 Ray 落下的 **旧黄铜 Zippo 打火机**；百乐宫立体停车场五楼露天顶层，水泥防撞墩与远处大道金色热浪雾霭。 |
| **`2-2`** | **`cg_2_2_mojave_exit1_diner` *(新增)*** | **州界 `Exit 1` 24 小时沙漠铁板烧餐馆**：磨破暗红人造革卡座，钨丝吊灯投下一圈浓郁琥珀暖光，照亮白瓷碟里暗红晶亮的**罐头樱桃派**与焦黑美式咖啡，大玻璃窗外是一望无际的普鲁士蓝莫哈韦荒原。 |
| **`2-2`** | `aria_baller_studio` / **`cg_2_2_wynn_lounge_and_valet` *(新增)*** | 维加斯大道 `$50/$100` 演播室暗金聚光灯穹顶；永利深红丝绒禁拍私密酒廊（水晶香槟杯与理查德米勒表盒暗影）；Encore 北侧落客车道夜色中停靠的 **黑色宾利（车尾纸质临牌 `BD94K21`）**。 |
| **`2-3`** | `wspt_main_hall` / `wspt_amazon_6max` / **`cg_2_3_barstow_harvey_locker19` *(新增)*** | 马蹄铁/巴黎会展大厅电视焦点六人台（金属桁架聚光灯束切过墨青台呢）；回程途经 **巴斯托老哈维屋红砖拱廊车站与 66 号自助仓第 19 号绿色烤漆铁皮储物柜**（夕阳金红长影）。 |

#### 第三幕：穆赫兰道迷雾、地下玻璃酒窖处刑与 `$140` 暴雨防弹夜窗（`3-1` ～ `3-2`）
| 章节 | 场景 / 镜头 ID (`sceneId` / `cgId`) | 空间构图、《Tall Grass》冷暖光影与核心三维叙事细节 |
| :-: | :--- | :--- |
| **`3-1`** | `cg_act4_mulholland_gate` / `beverly_mansion_warm` | 冷水峡谷盘山浓雾铁门（安保回旋车道叠停豪车）；半山悬挑玻璃客厅，胡桃木长桌醒酒器盛着深红啸鹰红酒，托盘里整齐摆放着 **墨绿色氯丁橡胶磁吸屏蔽袋（Green Faraday Pouches）**。 |
| **`3-2`** | `beverly_underground_cold` / `cg_act4_beverly_rain_crash` | **Oak Haven 地下恒温玻璃酒窖房（`#4088`）**：整面落地玻璃外是狂暴抽打山谷的普鲁士蓝夜雨，室内只有一盏冷白锥形射灯垂直钉在枪灰色台呢中央，冷冽如解剖台。 |
| **`3-2`** | **`cg_3_2_bulletproof_gas_window` *(新增)*** | **⚡ 第一高潮名场面：东区山谷大道暴雨夜防弹玻璃加油窗**：凌晨 `02:08 AM` 倾盆大雨，76 号老加油站惨黄高压钠灯下，布满划痕的发黄厚防弹玻璃与不锈钢凹槽推盘，凹槽里塞着一张湿透揉皱的 **`$10` 美钞**，旁边油泵屏幕刺眼红字 `DECLINED`！ |
| **`3-2`** | `cg_act5_motel_204` (`cg_motel_rain_neon`) | **山谷大道 `$85` 霓虹老汽车旅馆**：窗外坏了一半的 `VACANCY` 红色霓虹灯管穿过歪斜百叶窗，在潮湿地毯与廉价木桌上切出明暗斑马纹，桌上敞开的超市塑料盒里躺着漏满咸油的 **`$4.99` 烤鸡**。 |

#### 第四幕：裂屏九十天苦修与台北、巴塞罗那、澳门跨洋三冠（`4-1` ～ `4-4`）
| 章节 | 场景 / 镜头 ID (`sceneId` / `cgId`) | 空间构图、《Tall Grass》冷暖光影与核心三维叙事细节 |
| :-: | :--- | :--- |
| **`4-1`** | **`cg_4_1_cracked_laptop_grind` *(新增)*** / `online_dawn_grind` | 阿罕布拉十平米小次卧：**屏幕左上角带蛛网裂痕的旧笔记本电脑** 在黑夜里发着幽青冷光，旁边摊开着 **黑色硬壳方格本**，窗外天色从深靛蓝一帧帧熬成鱼肚白（配合 14.28 万手蒙太奇）。 |
| **`4-2`** | `cg_act6_taipei_rain_alley` / `taipei_grand_hyatt` | **台北冬雨**：湿亮柏油巷道倒映着竖排繁体霓虹与成排机车尾灯，远处信义区竹节摩天楼隐入雨雾；八德路牛肉面摊腾起暖白蒸汽；青瓷绿调实名锦标赛主厅。 |
| **`4-3`** | `cg_act7_barcelona_port` / `barcelona_main_tv_stage` | **巴塞罗那阳光**：刺眼地中海纯白混凝土防波堤、钴蓝海水与林立帆船桅杆，高反差金色阳光切出硬朗几何阴影；EPT 皇家深蓝电视直播决赛台。 |
| **`4-4`** | `cg_act8_macau_typhoon` / `macau_titan_masters` | **澳门八号风球孤岛**：路氹高空套房整幅防爆玻璃被狂风暴雨打出斜向水幕，远处跨海大桥彻底封闭只剩零星红色航标灯；近景乌木茶盘上紫砂壶与青瓷杯泛着温润琥珀光泽。 |

#### 第五幕：济州岛玄武岩 RFID 审判、马蹄铁后街水雾与母舰大满贯（`5-1` ～ `5-4`）
| 章节 | 场景 / 镜头 ID (`sceneId` / `cgId`) | 空间构图、《Tall Grass》冷暖光影与核心三维叙事细节 |
| :-: | :--- | :--- |
| **`5-1` & `5-2`** | `cg_act8_jeju_basalt` / `jeju_main_broadcast` / `macau_headsup_arena` | **济州岛西归浦火山岩海岸**：黑色六棱柱玄武岩矮墙拍起冷白海浪与海雾；赛场内 **8 路 RFID 直播主舞台**，黑金镶边台面嵌有发光玻璃底牌感应窗，上方悬挂聚光灯环，正中奖杯台陈列纯金镜面 **三叉戟（Trident）**。 |
| **`5-3`** | `macau_penthouse_blackgold` / `wspt_convention_deep` | 七月酷暑重返拉斯维加斯马蹄铁主赛 Day 7 泡沫决胜厅：高密度金色追光灯柱切开幽暗观众席看台。 |
| **`5-4`** | **`cg_5_4_horseshoe_backstreet_mist` *(新增)*** | **⚡ Danny 终局退场专属 3D 镜头（`05:12 AM`）**：马蹄铁后街装卸巷道，黎明前最冷的深靛蓝空气里，市政洒水车刚驶过喷起漫天水雾，昏黄路灯穿透水雾形成《Tall Grass》式丁达尔光束；远处巨幅电子屏亮着 `JUSTINIAN` 决战海报，近景湿柏油路上留着一道歪斜行李箱轮子的水迹。 |
| **`5-4`** | `cg_act9_main_tunnel` / **`cg_5_4_mothership_arena` *(新增)*** | **WSOP 主赛九人决赛桌“母舰舞台（Mothership Stage）”**：穿过幽暗黑金选手通道迎面撞上环形剧场级琥珀金巨型灯阵，桌面正中堆叠成山的百元美钞金砖与 **世界冠军黄金手链**。 |
| **`5-4`** | **`cg_5_4_mojave_white_civic_dawn` *(新增 · 检定门 `G5` 终局镜)*** | **莫哈韦晨光公路终章**：`05:45 AM` 十五号州际公路路肩/疾驰视角，洗得干干净净的 **白色旧本田思域** 迎着玫瑰金与燃烧琥珀色的沙漠日出驶向远方，后视镜里整座拉斯维加斯不夜城缩成一粒微弱星火（并支持孤高寒峰顶层落地窗俯瞰沙漠日出变体 `cg_5_4_penthouse_solitude`！）。 |

---

### 4.2 全五幕 16 章物理牌桌主题校准与修正表（`table-themes.mjs` & `table-themes.css`）

> [!WARNING]
> **必须修复的既有代码错位（v3 铁律强校验！）**：
> 1. 现有 `table-themes.mjs` 第 59 行残留了 `'HUSTLER LIVE' / 'LOS ANGELES'` 废弃字样——**必须彻底清除 `HUSTLER / HCL` 字眼**！
> 2. 现有 `table-themes.mjs` 第 177–178 行与 `scene-painters.mjs` 第 9–10 行将 `2-2` 与 `2-3` 顺序写反了——按 v3 总大纲与 `00_MASTER_INDEX_AND_AUDIT.md`，**`2-2` 是维加斯大道 `$50/$100` 直播演播厅（击败 Victor 轰 `$138k` 巨池），`2-3` 才是 WSOP `$3,000` 六人桌焦点台（`4.8 秒` 被 Tony Lin 认出掉马）**！本次必须一并校准归位！
> 3. 为 `1-2` 跨洛杉矶三大本地平民牌桌 3D 运镜蒙太奇补齐 **Gardena 松绿桌 (`gardena_local`)**、**Bicycle 皇家宝石蓝 `$5/$5` 黄筹码桌 (`bicycle_yellow_chip`)** 与 **Commerce 墨绿镶金 `$400` 深筹决赛桌 (`commerce_deepstack`)** 三套独立可切换主题！

| 关卡 / 蒙太奇键 | 绑定 `theme.id` | 台面印字 (`title` / `sub` / `badge`) | 5.2 Fable ×《Tall Grass》物理台呢、扶手皮革与金属镶边配方 | 荷官与桌面挂点 (`dealerType` / `props`) |
| :---: | :--- | :--- | :--- | :--- |
| **`1-1`** | `sgv_daily` | `S CHAPEL AVE` · `$1 / $2 · ALHAMBRA` · `一楼车库` | 粗纹深松绿绒布 `#286346 → #091b15`；折叠桌黑灰硬胶包边 + 钢质边框；廉价红白蓝塑料码 | `human` ｜ `binder_clips`（8只黑铁票夹）、`mooncakes_tin` |
| **`1-2` 上半** | `sgv_night_mtt_gold` | `S CHAPEL AVE` · `$1 / $2 · DEEP NIGHT` · `车库深码夜` | 暗墨绿绒布 `#21573c → #06130d`；磨旧棕鞍皮扶手 + 缎面旧黄铜嵌条 | `human` ｜ `binder_clips`、`grid_notebook_closed` |
| **`1-2` 蒙太奇①** | `gardena_local` *(新增)* | `GARDENA CLUB` · `$2 / $3 · NO-LIMIT` · `GARDENA` | 经典美式平民牌室草木松绿台呢 `#2f7a55 → #0d291c`；深棕粗缝线人造革扶手 | `human` ｜ `plastic_water_cup`、`flat_drop_ plaque` |
| **`1-2` 蒙太奇②** | `bicycle_yellow_chip` *(新增)* | `THE BICYCLE` · `$5 / $5 · BELL GARDENS` · `黄筹码主力场` | **皇家宝石蓝梭织台呢 `#1f4f9a → #0b1d3d`**；黑胡桃木配亮黄铜嵌线；高亮明黄 `$5` 筹码堆 | `human` ｜ `yellow_chip_rack` |
| **`1-2` 蒙太奇③** | `commerce_deepstack` *(校准)* | `THE COMMERCE` · `$400 WEEKEND DEEPSTACK` · `FINAL TABLE` | 深褐墨绿镶金赛事台呢 `#245c45 → #0a1f16`；古铜铆钉鞍皮扶手 | `human` ｜ `ante_ring`、`mustard_cash_strap` |
| **`1-3`** | `online_dark_desk` | `INTERNATIONAL` · `$525 SUNDAY BOUNTY` · `JUSTINIAN` | 石板冷青数字极简界面 `#354956 → #111e26`；磨砂锡灰边框 + `4.8s` 蜂鸣灯条 | `none` (`flat`) ｜ `hud_strip`、`timer_48s_led` |
| **`2-1`** | `wspt_convention` | `LAS VEGAS STRIP` · `$10 / $25 · CASH MAIN` · `VEGAS $10/$25` | 赌城经典森林绿羊毛呢 `#315b45 → #0b2019`；胡桃木与鞍皮拼接扶手 | `human` ｜ `chip_rack`、`zippo_lighter` |
| **`2-2`** *(校准!)* | `wspt_tv_baller` | **`STRIP STUDIO LIVE`** · `LAS VEGAS · $50/$100 FEATURE` · **`STRIP · ON AIR`** | **彻底清除 Hustler 字样**！暗紫黑丝绒演播厅台呢 `#46394d → #130f1a`；熏黑镀铬枪灰金属包边 + RFID 底牌暗槽 | `human` ｜ `hole_cam_slot`、`studio_rig` |
| **`2-3`** *(校准!)* | `wspt_6max` | **`WSOP VEGAS`** · `$3,000 · SIX-MAX FEATURE` · **`WSOP 6-MAX`** | 深青松石赛事台呢 `#2c5551 → #0a1e1b`；电光蓝宝石细嵌条 + 磨砂绒面革 | `human` ｜ `wspt_badge`、`shot_clock_ring` |
| **`3-1`** | `beverly_private` | `MULHOLLAND` · `$100 / $200 · PRIVATE LEDGER` · `PRIVATE` | 勃艮第暗红酒庄台呢 `#5b383b → #190f11`；整块北美胡桃木瘤纹宽檐 + 嵌黄铜线 + 精密机械发牌臂 | `arm` ｜ `crystal_glass`、`faraday_pouch_green` |
| **`3-2`** | `beverly_private_cold` | `OAK HAVEN` · `CLOSED VAULT SESSION` · `VAULT #4088` | **处刑台**：冰冷深海枪铁青台呢 `#38494d → #0e1719`；炭黑胡桃木配枪黑冷钢边，支持 **4号位 `12点` / 1号位 `3点` 护牌筹码特写锚点** | `arm` ｜ `cold_cone`、`clock_tell_protectors` |
| **`4-1`** | `road_cardroom_tech` | `JUSTINIAN $1M` · `HEADS-UP CHALLENGE · 4 TABLES` · `$1,000,000 HU` | 极夜深海蓝扁平高帧率擂台 `#244554 → #0b1921`；拉丝青钢细框 | `none` (`flat`) ｜ `hu_ring_glow`、`grid_notebook_open` |
| **`4-2`** | `taipei_tour` | `APT / WPT TAIPEI` · `ASIAN MAIN EVENT` · `TAIPEI CROWN 1` | 温润汝窑青瓷绿台呢 `#3d645d → #112420`；青瓷哑光嵌边 + 棕鞍皮 | `human` ｜ `celadon_cup`、`tea_coaster` |
| **`4-3`** | `europe_ect` | `EPT BARCELONA` · `PORT OLÍMPIC MAIN EVENT` · `EPT CROWN 2` | 地中海皇家普鲁士蓝台呢 `#2f4863 → #0d1929`；香槟金拉丝银嵌条 + 浅麂皮扶手 | `human` ｜ `ect_crest`、`silver_inlay` |
| **`4-4`** | `macau_titan` | `MACAU HIGH ROLLER` · `$25,000 · COTAI SERIES` · `MACAU $25K` | 路氹深绯紫金丝台呢 `#5e3540 → #1e0f15`；24K 拉丝金嵌胡桃木 + 金领带荷官 | `human` (`goldTie: true`) ｜ `gold_protector`、`puerh_cup` |
| **`5-1`** | `jeju_gpc` | `TRITON JEJU` · `$50,000 · 8-CAM RFID LIVE` · `RFID · LIVE` | 西归浦玄武岩深青黑台呢 `#294952 → #0d1a21`；缎面香槟金配 8 座位独立发光 RFID 感应框 | `human` (`goldTie: true`) ｜ `rfid_bezel_glow`、`tamper_seal_bag` |
| **`5-2`** | `macau_titan_main` | `TRITON JEJU` · `$100,000 · SUPER HIGH ROLLER` · `TRIDENT CROWN 3` | 帝王暗红鎏金台呢 `#643843 → #1f0d15`；24K 冠军金嵌黑胡桃木 | `human` (`goldTie: true`) ｜ `trident_trophy_mount`、`spotlight_array` |
| **`5-3`** | `wspt_convention_deep` | `WSOP MAIN EVENT` · `HORSESHOE · DAY 7 BUBBLE` · `WSOP · DAY 7` | 马蹄铁传统深墨绿冠军呢 `#2b4c40 → #0a1813`；深黄铜嵌老胡桃木 | `human` (`goldTie: true`) ｜ `wspt_badge`、`deep_stack_marker` |
| **`5-4`** | `wsop_mothership_final` *(新增并绑定 `5-4`，原 `jeju_gpc_squid` 保留给 `kpc-squid` 模式!)* | **`WSOP FINAL NINE`** · `$10,000 WORLD CHAMPIONSHIP` · **`MOTHERSHIP · LIVE`** | **终局母舰王座台**：暖黑曜石底配深皇家红金双织台呢 `#54292e → #170a0c`；手工缝制深鞍皮扶手 + 锥形高光 24K 黄金铭牌嵌边 | `human` (`goldTie: true`) ｜ `wsop_bracelet_case`、`cash_bricks_10m`、`ghost_chip_slot`、`grid_notebook_final` |

---

### 4.3 关键叙事 3D 特写道具建模规格（`cutscene-cg.mjs` & `#view-table` 挂点）

以下 6 件核心叙事道具在 `00`～`05` 剧本中承担关键跨幕闭环功能，需在 `cutscene-cg.mjs` / `table-themes.css` 中以精细车削几何体（`m.lathe` / `m.block` 带倒角与物理材质）实现：

1. **`ITEM_MOJAVE_GHOST_CHIP`（1998 旧沙丘赌场 `$500` 银芯泥码护牌器 · 贯通 `02` 巴斯托谜案与 `5-4` 决赛桌）**：
   - **三维形态**：直径 `39mm`、厚 `3.3mm` 加重复古压缩黏土筹码；外圈为风化暗赤陶色（`#9e4b38`）嵌六道褪色象牙白边缘齿纹，边缘带两处真实磕碰缺口；中心内嵌直径 `20mm` 氧化拉丝纯银圆片（`MATERIAL.metal` `#c4c9cc`），刻有极细 `DUNES · 1998 · $500` 字样。
   - **状态联动**：当 `career.flags?.itemGhostChip` 或 `ITEM_MOJAVE_GHOST_CHIP === true` 时，在 `#view-table` 主角手牌右上侧渲染该枚泥码压住底牌角（呼应 `5-4` 老 Ray 短信“镜头扫过你手边老 Artie 的旧泥码了”！）。
2. **黑色硬壳方格本（Black Hardcover Grid Notebook · `1-2` 至 `5-4` 宿命闭环）**：
   - **三维形态**：`140mm × 210mm` 圆角硬壳荔枝纹黑皮封面（`MATERIAL.leather` `#18181a`），黑色松紧绑带，摊开为 `MATERIAL.gridPaper` 米白 `5mm` 浅灰方格内页；第一页为八边形一楼车库手绘座位图（红笔圈出 3 号位 `688`），最后一页为马蹄铁母舰九人桌座位图。
3. **八只黑铁长尾票夹与美心月饼铁盒（`1-1` / `1-2` 一楼周叔车库灵魂物象）**：
   - `binder_clips`：哑光黑烤漆三角弹簧夹体 + 翻折镀镍银色钢丝手柄，死死咬合在折叠桌沿绿绒布四周；旁边配圆角正红烫金铁皮月饼盒，盒盖半敞露出五美金零钞。
4. **穆赫兰道墨绿色氯丁橡胶磁吸屏蔽袋 & 济州岛/WSOP 一次性防拆密封袋（对称锁机物象）**：
   - `3-1 / 3-2`：厚实墨绿色哑光橡胶袋（`#1f4236`），顶部黑色磁吸封口条压印银色法拉第盾标；`5-1 / 5-3`：半透明磨砂防静电塑料袋，封口处带红色 `VOID IF BROKEN` 锯齿热封条。
5. **钟面死张报信护牌大码（`3-2` Oak Haven 死张处刑核心视觉线索）**：
   - 在 `3-2` 终局大锅演出与复盘镜头中，4 号位（`Sora`）弃牌前将一枚香槟金大码精准压在底牌正上方 **`12 点钟方向`**（代表 $\text{A}\spadesuit$ 死张），1 号位（`Victor`）压在右侧 **`3 点钟方向`**（代表 $\text{J}\spadesuit$ 死张），几何方位在镜头中一目了然！
6. **查士丁尼四大满贯冠军信物组（`4-2`～`5-4`）**：
   - ① 台北亚洲主赛青瓷底座银杯；② 巴塞罗那 EPT 重型银质黑桃奖杯；③ 济州岛 Triton **纯金镜面三叉戟（24K Mirror-Gold Trident）**；④ 拉斯维加斯 WSOP 主赛 **10K 黄金镶钻世界冠军金手链**与十捆百万美金现金砖墙！

---

## 五、验收测试与自检命令清单（供 `Astra Worker 3` 交付前必跑）

`Astra Worker 3` 完成全部 6 个独占文件的代码实装后，必须在交付前逐项核验以下 **原型查证记录 + 四道自动化自检门**：

1. **前置原型联网查证门（Mandatory Web Reference Check）**：确认已在施工日志中列出 §0.0A 全部 9 组真实世界地标/道具与 `AxisStudios_TallGrass_002-1-1000x600.jpg` 的联网核验要点，严禁跳过检索盲写模型。
2. **本地命令门（零越界、零破坏本地媒体、零导出缺失、零旧版违禁词条）**：

```bash
# 1. 严格校验 git 变更范围：必须仅限于本规范授权的 6 个独占文件（web/assets/** 必须 0 修改）！
git status --short

# 2. 校验模块加载、全部导出符号完整性与零旧版违禁词条污染
node -e "
  import('node:fs').then(async (fs) => {
    const cm = await import('./web/ui/art/cast-models.mjs');
    const ft = await import('./web/ui/art/facetime-3d.mjs');
    const cg = await import('./web/ui/art/cutscene-cg.mjs');
    const sp = await import('./web/ui/art/scene-painters.mjs');
    const tt = await import('./web/ui/art/table-themes.mjs');
    console.assert(cm.EXTRA_CAST_PRESETS['烧腊陈叔'] && cm.EXTRA_CAST_PRESETS['Victor Hale'] && cm.EXTRA_CAST_PRESETS['Justin'], 'Missing v3 cast presets');
    console.assert(ft.FACETIME_PRESETS.includes('zoey_pier_sunset') && ft.FACETIME_PRESETS.includes('mom_dad_mojave_carplay'), 'Missing FaceTime presets');
    console.assert(ft.SELF_PIP_PRESETS.includes('taipei_trophy_desk') && ft.SELF_PIP_PRESETS.includes('mojave_civic_dawn'), 'Missing Self PiP presets');
    console.assert(tt.resolveTableTheme('2-2').id === 'wspt_tv_baller' && !/hustler/i.test(tt.resolveTableTheme('2-2').title), '2-2 must be Strip Studio Live');
    console.assert(tt.resolveTableTheme('2-3').id === 'wspt_6max', '2-3 must be WSOP 6-Max');
    console.assert(typeof sp.getScenePainter('1-1') === 'function' && typeof cg.getCutscenePainter('cg_5_4_horseshoe_backstreet_mist') === 'function', 'Missing scene/CG painters');
    const banned = new RegExp('hustler|\\\\x77\\\\x65\\\\x63\\\\x68\\\\x61\\\\x74|\\\\u5fae\\\\u4fe1|\\\\u9648\\\\u9ed8', 'i');
    for (const f of ['web/ui/art/cast-models.mjs','web/ui/art/facetime-3d.mjs','web/ui/art/cutscene-cg.mjs','web/ui/art/scene-painters.mjs','web/ui/art/table-themes.mjs','web/css/table-themes.css']) {
      const txt = fs.readFileSync(f, 'utf8');
      console.assert(!banned.test(txt), 'Legacy banned term found in ' + f);
    }
    console.log('ALL ASTRA WORKER 3 MODULE & PURITY CONTRACTS PASSED');
  });
"

# 3. 运行项目既有单元测试套件确保零回归
npm test
```
