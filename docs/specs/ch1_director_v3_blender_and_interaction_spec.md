# 《River Lab》第 1-1 章 · 总导演 v3 返修规范：Blender 3D 外景天际线建模与手机逐拍微交互

> **执行工作区（严禁切分支/子工作树）**：`/Users/xzmini98/Documents/Codex/2026-10-16/new-chat/outputs/river-lab`（主工作树 `river-lab-v2`）
> **Blender CLI 已就绪**：`/Users/xzmini98/.local/bin/blender`（Blender 4.3.2 Apple Silicon `arm64`，支持后台无头 `blender -b -P tools/blender-ch1-scenes.py` + Metal GPU Cycles 物理渲染）
> **你（`gpt-6.2-astra`）独占负责修改/新建的文件边界（严禁触碰边界外文件，避免与主程并行冲突）**：
> - `tools/blender-ch1-scenes.py`（新建：可复现的 Blender 4.3 Python 3D 建模与 Cycles 物理光照渲染脚本）
> - `web/assets/backdrops/`（新建目录：输出高精度 16:9 外景/车库渲染底图 `.jpg`，单张控制在 `95KB–175KB` 高画质区间，确保 Worker 打包轻快且画面锐利）
> - `web/ui/art/cutscene-cg.mjs`
> - `web/ui/art/scene-painters.mjs`
> - `web/ui/screenlife-ch1-views.mjs`
> - `web/css/screenlife-ch1.css`
>
> *(注：`web/ui/phone-screenlife.mjs`、`web/ui/phone.mjs`、`web/core/story/screenlife.mjs`、`web/core/story/cutscenes.mjs`、`web/main.mjs` 由总导演同步修改，请勿触碰！)*

---

## 一、核心审美与总导演铁律（为什么上一版被打回？）

1. **彻底清除粗糙积木室内建模**：
   - 上一版在 `cutscene-cg.mjs` 新增的 `cottage`（火柴盒后院小屋+棒棒糖树）、`sofa`（积木块沙发+奇怪车削招财猫坨）、`apartment`（粗糙室内盒子）、`dingbat`（积木公寓盒）观感粗糙，**必须全部移除或彻底替换为高精度资产**！
2. **凡是“躺在家里 / 坐在阳台或窗边玩手机 / 放空”的镜头，一律看外景（城市天际线、雨夜街景、山脉晚霞、棕榈树影），绝不怼着室内简陋家具拍！**
   - 当人躺在阳台上或靠在窗边沙发上发呆时，第一人称视野是：**前景仅有极克制的深色建筑剪影边缘（阳台铁艺护栏一角、半拉开的百叶窗框、护栏边半罐冷饮剪影），中远景是开阔、有纵深、有呼吸感的城市天际线与自然天光**！
3. **能复用的高精资产继续复用，不能复用的用 Blender 4.3 Cycles 真 3D 重新建模渲染 + Canvas/WebGL 动态光效叠合**：
   - **必须保留并复用的既有高精 3D 场景（严禁破坏原版测试断言）**：`cg_lab_layoff`、`cg_sgv_bedroom_desk`、`cg_danny_doorway`、`cg_valley_accord_drive`、`cg_sgv_club_cage`、`cg_act3_mojave_dawn`、`cg_act9_main_tunnel` 等全部保留！
   - **必须用 `/Users/xzmini98/.local/bin/blender -b -P tools/blender-ch1-scenes.py`（Cycles 渲染器 + Nishita/物理天空 + 真实建筑体块窗户发光材质 + 体积雾雾气 + 湿路面粗糙度贴图 + 景深相机）重新建模渲染以下 8 张 16:9（`1600×900` JPEG）电影级外景/实景底图**，并在 `cutscene-cg.mjs` / `scene-painters.mjs` 中加载底图后**叠加实时 60fps 动态层**（雨丝、挡风玻璃滑落水珠、雨刮器摆动、远处高速流动车灯、天际线呼吸灯火、飞机航行灯闪烁、微风棕榈叶轻晃、车库门缝暖光浮动）！
     - *无头 Node 测试兼容要求*：在 Node 测试环境（无 `Image` 或图片尚未 `complete` 时），painter 必须无缝回退到 `renderSceneMesh` 或渐变光斑兜底，确保 `tests/e2e-endgame-art.test.mjs` 100% 秒过！

---

## 二、逐场景外景建模与动态合成清单（8 张 Blender 3D 实景渲染 + WebGL/Canvas 动态层）

请在 `tools/blender-ch1-scenes.py` 中用精细几何细分、倒角（Bevel Modifier）、阵列建筑群、参数化窗户发光阵列（Emission Shader 随机冷暖色温）、棕榈树/桉树树冠曲线、湿润沥青/混凝土微凹凸噪波材质与 Cycles 降噪渲染生成至 `web/assets/backdrops/`：

1. **`ch1_bay_campus_rain_windshield.jpg`（用于 `cg_1_1_parking_rain` / `s1_car_rain_lot` 手机背景）**
   - **镜头思考**：08:07 坐在车里看前挡风玻璃外景。前景底部是深色中控台与方向盘上沿剪影；窗外是阴雨连绵的北湾科技园露天停车场、湿润反光的沥青车位线、挂雨的冷杉树，中景是亮着冷白灯带的四层现代玻璃幕墙研发楼（Building 4），远景是低垂铅灰雨云下的硅谷天际线。
   - **实时动态层**：挡风玻璃滑落雨珠、缓慢往复刮水的雨刮器、远处玻璃楼内微弱冷光与雨丝。
   - *注*：`S2` 大堂刷红灯镜头（`cg_1_1_turnstile_red`）请直接复用并微调原版高精 `layoff` 建筑资产（带红灯翼闸与雨中玻璃连廊），`cg_1_1_campus_rearview` 采用雨中驶离林荫园区大道、后视镜内玻璃研发楼远去的外景构图。

2. **`ch1_sunnyvale_balcony_dusk.jpg`（用于 `S3` 傍晚回家玩手机背景 `ch1_sunnyvale_dusk_skyline`）**
   - **镜头思考**：17:48 刚从园区淋雨回到桑尼维尔住处，斜躺在二楼小阳台躺椅上看外景。前景左下/底部是湿漉漉的深色金属阳台栏杆与屋檐滴水边缘；视野开阔望向雨后初歇的硅谷黄昏天际线——近处湿润的桉树与红木树梢、错落的电线杆剪影，中远景是 101 高速蜿蜒的车流光带与硅谷低层科技园区渐次亮起的冷白/琥珀灯火，天空是冷蓝向暗紫过渡的雨后暮云。
   - **实时动态层**：101 高速远景红白车灯缓慢流动、树梢微风轻摆、空气中细微雨雾微粒。

3. **`ch1_sunnyvale_balcony_night.jpg`（用于 `S4` 深夜躺着放空空镜 `cg_1_1_sunnyvale_adu_night` & `S4-SMS` 手机背景 `ch1_sunnyvale_night_skyline`）**
   - **镜头思考**：“我就躺在那里，大脑一片空白，嗡嗡的。”——**仰躺/半躺在暗夜窗边露台躺椅上看出去的硅谷深夜城市天际线外景**！前景极暗（仅有一角百叶窗框与阳台护栏暗影），外面是深邃墨蓝的北湾夜空，远处山景城与圣何塞连绵但冷清的天际线灯火在薄雾中微微晕开，远处立交桥偶有孤零零的车灯滑过。
   - **实时动态层**：极克制的固定机位呼吸感，天际线零星灯光微闪，一架夜航客机的红白航行灯极其缓慢地横穿夜空，手机锁屏微光偶而映在栏杆边缘。

4. **`ch1_sunnyvale_porch_knock.jpg`（用于 `S4B` 房东敲门 `cg_1_1_landlord_door`）**
   - **镜头思考**：23:05 拉开半扇木门往门外看外景。门廊顶上一盏暖黄吸顶灯照亮潮湿的水泥台阶、铁艺护栏与院外湿漉漉的桑尼维尔夜间街巷、路灯晕光与路边停着的深色轿车剪影。

5. **`ch1_tejon_la_basin_skyline.jpg`（用于 `S5` 翻出山口俯瞰南加州全景 `cg_1_1_tejon_la_basin`）**
   - **镜头思考**：开出五号公路葡萄藤山口（Tejon Pass）高坡的定场大远景！告别北湾阴雨，金灿灿的南加州午后阳光刺破薄霾，前景两侧是苍黄山脊与高挑的加州华盛顿棕榈树（Mexican Fan Palms）剪影，下方高速公路汇入一望无际的洛杉矶盆地网格街区，天际线尽头清晰耸立着 Downtown LA 摩天大楼群轮廓！
   - **实时动态层**：体积阳光丁达尔光束缓慢舒展、盆地薄雾浮动、远方高速车流微光移动。

6. **`ch1_alhambra_balcony_day.jpg` & `ch1_alhambra_balcony_sunset.jpg` & `ch1_alhambra_balcony_night_skyline.jpg`（用于 `S6`–`S9` 在 Danny 家阳台躺椅上看南加州外景天际线的三段昼夜变化！）**
   - **镜头思考**：阿罕布拉二楼外廊/阳台视角（绝不画粗糙室内沙发！）。前景近处仅露出六十年代公寓二楼铁艺栏杆上沿、阳台边一角折叠躺椅扶手与半罐气泡水剪影；往外望去是极具南加州辨识度的**圣盖博谷连绵街区、高耸错落的棕榈树群、远处横亘天际的圣盖博山脉（San Gabriel Mountains）以及右远方隐约可见的洛杉矶市中心天际线（DTLA Skyline）**！
     - **午后白昼版（`ch1_alhambra_balcony_day.jpg`）**：用于 `cg_1_1_danny_sofa_welcome`（站在二楼外廊看阳光下的南加街景喘气）以及 `S6 海投简历`、`S7 下午两点视频面试` 背景。清透刺眼的加州阳光、淡蓝天空与清晰山脉。
     - **日落晚霞版（`ch1_alhambra_balcony_sunset.jpg`）**：用于 `S8 傍晚跟 Danny 发微信聊想回国` 背景（`ch1_alhambra_sunset_skyline`）。漫天橙红紫金的加州日落晚霞把棕榈树染成纯黑剪影，城市街灯刚刚亮起第一批暖光。
     - **凌晨一点半夜色天际线版（`ch1_alhambra_balcony_night_skyline.jpg`）**：用于 `S9 凌晨 01:38 躺在阳台上刷前女友 Ins 与领英` 背景（`ch1_alhambra_night_skyline`）。深蓝静谧的南加凌晨夜空下，从阿罕布拉一直铺展到远方 DTLA 高楼群的璀璨金色/冷白灯海天际线，棕榈树影随夜风轻晃，偶有警用/新闻直升机微弱光点掠过远方天际。

7. **`ch1_valley_blvd_garage_exterior.jpg`（用于 `S10` 夜景空镜 `cg_1_1_alhambra_dingbat_night` 与二楼外廊邀约 `cg_1_1_danny_sofa_doorway`）**
   - **镜头思考**：20:20 换了一座城市的南加州华人区夜街空镜。湿润温热的阿罕布拉街角，棕榈树下远处 Valley Blvd 亮着“烧腊”、“参茸药行”红绿霓虹招牌光晕；近景是一栋真实质感的六十年代双层灰白砂浆公寓（带二楼外挂铁梯与外廊暖灯），**一楼最左侧的金属卷帘门只拉下三分之二，离地半米的门缝底下透出浓烈温暖的橘黄灯光，水泥车道上拉出折叠椅腿与人脚的晃动影子**！

8. **`ch1_zhou_garage_interior.jpg`（用于 `cg_1_1_zhou_garage_table` 与 `paintZhouGarageRoom`）**
   - **镜头思考**：走进周叔一楼家用卷帘门车库的真实生活空间。用 Blender Cycles 精细建模：两侧墙上的金属卷帘门导轨、裸露镀锌线管、重型钢制储物架（摆满工具箱、纸箱、大桶洗衣液）、夹在铁架横杆上的铝罩暖黄工作灯（核心主光源）、角落嗡嗡响的旧双门冰箱（门微开露出红罐王老吉）、工作台上的电热水壶与大红“美心月饼”铁盒、正中央支开的 6 英尺折叠长桌（深绿绒布由黑色长尾夹绷紧在白塑料桌沿上，散落红白绿塑料筹码、两副旧扑克与四把红黑折叠椅）。

### `scene-painters.mjs` 与 `cutscene-cg.mjs` 导出接口要求：
- 在 `SCENE_PAINTERS` 中新增以下可直接传给 `cinema.showRoom({ sceneId })` 的外景 painter 键（同时保留原有全部 9 城与 >=36 个场馆键名不变！）：
  - `ch1_car_rain_lot`（对应 `ch1_bay_campus_rain_windshield.jpg` + 动态雨刮/雨滴）
  - `ch1_sunnyvale_dusk_skyline`（对应 `ch1_sunnyvale_balcony_dusk.jpg` + 动态车流光点）
  - `ch1_sunnyvale_night_skyline`（对应 `ch1_sunnyvale_balcony_night.jpg` + 夜航灯/呼吸天际线）
  - `ch1_i5_central_valley`（复用 `cg_act3_mojave_dawn` 动态公路外景）
  - `ch1_alhambra_day_skyline`（对应 `ch1_alhambra_balcony_day.jpg` + 棕榈微风/阳光浮尘）
  - `ch1_alhambra_sunset_skyline`（对应 `ch1_alhambra_balcony_sunset.jpg` + 暮色渐暗流光）
  - `ch1_alhambra_night_skyline`（对应 `ch1_alhambra_balcony_night_skyline.jpg` + 城市天际线闪烁与远空直升机航灯）
- 保持 `sgv_rainy_cardroom` 指向升级后的 `paintZhouGarageRoom`（服务 `1-1` 正赛牌桌背景）。

---

## 三、`web/ui/screenlife-ch1-views.mjs` + `web/css/screenlife-ch1.css` 手机逐拍微交互重制要求

### 通用交互与引擎契约（极其重要！）：
1. **所有等待动画一律调用入参 `await beat(ms)`，严禁在异步流程里裸写不可跳过的 `new Promise(r => setTimeout(r, ms))`**！
   - 原因：真人玩家不点背景时，`beat(ms)` 会完整播放导演慢节奏（如 `1300ms` 打字、`2200ms` 沉默审视）；而自动化 E2E 测试点击 `.sl-frame` 时，`beat(ms)` 会立即唤醒推进，保证全流程测试绝不超时！
2. **同步状态栏时钟**：每次时间推进时，同步更新 `shell?.querySelector('#iosSbLeft').textContent = currentClock`！
3. **消息时间戳与弹选项自动上推（修复手机三大 Bug）**：
   - 所有聊天界面（`S3` 的 iMessage/微信、`S7` 的创业公司短信与面试对话流）每段对话顶部必须有清晰的时间分割条（`.ch-stamp`，如 `昨日 17:42`、`13:20`、`17:46`、`17:49`、`11:30`），气泡旁或状态行同步时间。
   - **当底部 `.ch-foot` 弹出选项或按钮导致 `.ch-body` 高度缩小时，必须通过 `ResizeObserver`（监听 `.ch-body` 与 `.ch-foot`）+ `requestAnimationFrame` 自动将 `.ch-body.scrollTop = .ch-body.scrollHeight`**，把之前的消息顺滑顶上去，绝不能遮挡最后几条消息！
4. **外景动态切换钩子**：`renderCh1ScreenlifeView` 入参会额外传入 `onSceneShift?.(sceneId, city)`，当手机内时间变化（例如 `S6` 午后 → `S7` 下午 → `S9` 凌晨 01:38）时，主动调用 `onSceneShift?.(...)` 切换背后的阳台外景！
5. **自动化测试前进保证**：任何时刻界面上带有 `data-screenlife-choice="0"` 或 `data-screenlife-next` 的主交互按钮被连续点击时，**必须稳定向前推进流程直至该 view 结束返回 `true`**，绝不能陷入死循环（例如在 `s3_home_hub` 主屏上，`data-screenlife-next` 只挂在**下一个尚未查看的关键 App** 上，查看过股权或关键消息后挂在“按侧边键把手机关了”上！同时无论玩家是否点开老妈微信，`s3_home_hub` 初始化或退出前都确保通过 `recordChat('老妈', { dir: 'in', time: '17:46', attach: { type: 'photo', src: 'assets/photos/mom_sausage_balcony.jpg', alt: '阳台上挂满广式腊肠' } }, 'mom-photo')` 写入老妈照片记录，保障主手机相册/短信一致，且使用幂等 `slot` 不重复写入！）。

---

### 各幕具体分步微交互设计（拒绝一屏全出！必须一步步演出来！）：

#### 1. `s3_home_hub`（17:48 · 回家还没缓过神的主屏幕）
- **外景联动**：进入时调用 `onSceneShift?.('ch1_sunnyvale_dusk_skyline', 'la')`。状态栏时钟 `17:48`。
- **主屏细节**：真实 iOS 主屏图标网格（`信息` 角标 `1`、`微信` 角标 `2`、`Slack` 灰暗感叹号、`券商股权`、`日历`、`领英`），顶部有刚落下的半透明通知摘要。
- **分步微交互**：
  - 点 **`微信`** → 先看会话列表（带时间戳：`老妈 17:46 [图片]`、`Danny 13:20 [3条]`）。
    - 点进 **`Danny`**：看到 `13:20` 时间戳与他的询问；玩家点底部选项 **`活着`** → 发出气泡（标 `17:49`）→ 出现 `对方正在输入…` 动画（`await beat(1250)`）→ **逐条**弹出 Danny 三句话（每条之间 `await beat(1150)` 打字动画 + `await beat(450)` 阅读停顿）：`我这边威尼斯分部一个没动` / `北湾那破后院房三千多别硬扛了` / `下来阿罕布拉 客厅沙发给你留着`！（用固定幂等 slot `recordChat('Danny', ..., 'danny-in-1')` 记录，含 `time: '17:49'`）。
    - 点进 **`老妈`**：看到 `17:46` 阳台晒广式腊肠实拍图（可点按放大预览再关闭）与 `今年自己灌的 放了高度汾酒。。你那边冷不冷！！`；玩家点 **`不冷`** → `对方正在输入…`（`await beat(1300)`）→ 老妈回 `那就好 少喝冰水 早点休息`。
  - 点 **`信息`** → 看 `阿杰`（`14:15`）：`刚看大群名单 有你们组` / `你没事吧`（不回，点返回）。
  - 点 **`Slack`** → 先显示白底加载骨架与转圈 `正在连接 corp-ads-infra...`（`await beat(950)`），再弹 `账号已停用 · Session Revoked (401)`。
  - 点 **`券商股权（Shareworks）`** → 先显示 `Face ID 面容识别中…` 扫描框动画（`await beat(850)`）→ 进入账户页，已归属余额显示，玩家点 **`展开下月归属批次（3月15日）`** → 进度条卡死在 `89%`，盖上醒目灰红章 **`312 股未归属 RSU · 已作废 (Forfeited upon termination)`**；玩家若点 **`下拉刷新`**，转圈 `await beat(800)` 后依然是 `$0.00`；底部浮现 **`没心情看了，按侧边键锁屏`**。
  - 点 **`按侧边键锁屏`** → 播放电视关机/iOS 锁屏收缩黑场动画（`await beat(750)`）后结束返回 `true`。

#### 2. `s5_carplay`（13:20 → 14:05 · 五号公路南下 CarPlay 车载屏）
- **外景联动**：调用 `onSceneShift?.('ch1_i5_central_valley', 'la')`。
- **绝不能一进去直接弹老妈电话！分 4 拍推进**：
  - **拍 1（13:20 · 上高速巡航）**：左侧 CarPlay Dock 栏，主屏是精致动态 SVG 路线导航（`I-5 S · 距阿罕布拉 312 mi · 预计 16:35`），右侧卡片正在播科技播客《Silicon Valley Weekly: Big Tech 6% Cuts...》波形跳动。底部操作按钮：**`切掉裁员播客，换公路纯音乐电台`**（带 `data-screenlife-next`）。
  - **拍 2（13:48 · 路过中央山谷牧场）**：点击后电台切为 `I-5 Road Instrumental`，导航车辆图标往前推进，里程跳到 `剩余 238 mi · 途经 Coalinga / Harris Ranch`，车载顶部滑入一条通知横幅 `Danny (微信)：钥匙塞门口消防栓盒里了 密码 0824 路上慢点开`。等待 `await beat(1350)` 或玩家点击 **`收到，继续南下`**。
  - **拍 3（14:02 · 老妈来电响铃）**：里程跳到 `剩余 196 mi`，音乐波形压低，车载屏滑入全宽来电卡 **`老妈 · 微信语音通话来电…`**（绿色呼吸接听键 + 红色挂断键）。
    - 选项 0（`data-screenlife-choice="0"`）：**`接听车载免提`**
    - 选项 1（`data-screenlife-choice="1"`）：**`盯着前面大货车并线，让铃声自己响完`**（若选不接：响铃 2 拍 `await beat(1300)` 后显示 `未接来电 · 老妈`，随后老妈发来一条微信横幅 `在开车还是上班呢？有空回妈一句`，设 `parentsKnowLayoff: false` 后点 **`继续往南开`** 结束）。
  - **拍 4（接听后的逐句对话过程）**：
    - 通话计时 `00:01 → 00:06 → 00:14` 实时跳表！
    - 老妈第 1 句浮现：*“喂儿子？这会儿没开会吧？跟你说个气人的事——”*（`await beat(1400)`）
    - 老妈第 2 句浮现：*“你爸背着我拿养老金买什么美光末日期权，一晚上跌没了两万八！早上还偷偷在拼多多买六十八块钱的假鱼饵！”*（`await beat(1650)`）
    - 老妈第 3 句浮现：*“对了，我刷抖音老看见说美国硅谷大裁员，你们组稳当吧？”*
    - 此时底部弹出玩家分支选择（自动把上面通话字幕顶上去）：
      - 选项 A：**`妈，跟你说实话吧，我昨天刚被裁了，正开车去洛杉矶投奔同学`**（`effects: { family: 1, parentsKnowLayoff: true }`）→ 玩家台词浮现 → 沉默 `await beat(1400)` → 老妈急切回话 + 老爸凑过来插话 *“人没事就行！卡里钱够不够？不够爸把钓鱼竿退了给你汇过去！”* → 点 **`眼眶发热，安抚两句挂断电话`**。
      - 选项 B：**`稳当着呢妈，刚休两天年假自驾去南加州玩一趟`**（`effects: { ego: 2, parentsKnowLayoff: false }`）→ 玩家台词浮现 → `await beat(1300)` → 老妈松口气叮嘱少喝冰美式 → 点 **`挂断电话，握紧方向盘继续南下`**。

#### 3. `s6_job_hunt`（第 4 天 → 第 26 天 · 手机投简历与签证死循环）
- **外景联动**：调用 `onSceneShift?.('ch1_alhambra_day_skyline', 'la')`，时钟 `10:15`。
- **分 4 拍让玩家亲手操作手机找工作**：
  - **拍 1（第 4 天 / 60 · 领英刷岗）**：顶部醒目灰色倒计时胶囊 `H-1B Grace Period · 第 4 天 / 60（剩余 56 天）`。LinkedIn 职位流展示 2 个基础设施岗，玩家点击 **`点开 Distributed Infra Engineer · Easy Apply`**。
  - **拍 2（亲手勾选签证担保单选框）**：展开手机投递表单，简历 `Justin_Chen_Infra_2026.pdf` 已附好，卡在必填项 `Will you now or in the future require visa sponsorship (H-1B)?` —— 玩家点击 **`勾选「Yes · 需要 H-1B 签证担保」并提交申请`** → 按钮变加载态 `Submitting...`（`await beat(900)`）→ 显示 `Application Sent (#19)`。
  - **拍 3（第 11 天 → 第 24 天 · 拒信雪崩与 Workday 变灰）**：伴随 `music?.setCueStemStage?.(1)` → `(2)`，倒计时翻滚推进（`第 11 天` → `第 18 天` → `第 24 天 · 剩余 36 天`），顶部接连滑入 3 条真实的拒信邮件横幅（每条间隔 `await beat(1150)`）：`Unfortunately, we cannot sponsor visas at this time...` / `Hiring freeze update...`；页面切到 Workday 已投递列表，3 行绿色 `In Review` 在玩家眼前逐行翻成刺眼的灰色 **`Not Selected（已淘汰 · 共投递 94 家）`**！玩家点击 **`往下翻收件箱`**。
  - **拍 4（第 26 天 17:12 · 唯一的一束光）**：`music?.setCueStemStage?.(3)`，顶部叮的一声滑下蓝底高亮邮件通知 **`Arroyo AI Recruiting：Technical Video Interview Invitation — Tomorrow 14:00 PT`**！玩家点开邮件正文阅读，点击 **`接受邀请并加入明天 14:00 日历`** 结束本幕！

#### 4. `s7_facetime_interview`（第 27 天 14:00 · FaceTime 技术视频面试全流程 8 拍慢演！）
- **外景联动**：保持 `ch1_alhambra_day_skyline`，时钟从 `13:59` 实时推进。
- **严禁一进去就显示 `14/14 PASSED` 和作弊指控！必须严格按以下 8 拍层层展开**：
  - **拍 1（13:59 → 14:00 · 响铃待接）**：先显示深色 FaceTime 视频呼入全屏页（背景是前置摄像头模糊自拍预览，顶部 `Arroyo AI · Ryan K. 邀请你进行视频通话` 脉冲响铃），玩家点击绿色 **`接听视频面试`**。
  - **拍 2（00:02–00:28 · 接通与冷淡出题）**：顶部接通实时视频画布（继续使用 `facetime-3d.mjs` 绘制头顶转着吊扇、低头看简历的面试官 Ryan + 右下角 Justin 小窗，通话秒表每秒递增！）。字幕区先显示 `[连接成功 · 录音与共享代码板已开启]` → `await beat(1200)` → Ryan 第 1 句：*“Justin 是吧？我两点半还有个架构评审，咱们不废话直接写题。”* → `await beat(1350)` → 中部展开深色共享代码板（初始只有函数签名 `export class SlidingWindowLimiter { ... }` 和 `0 / 14 Tests`），Ryan 第 2 句：*“实现一个支持突发权重的分布式滑动窗口限流器，写完跑通底下 14 个并发单测。”* → 底部出现操作按钮 **`点击代码板，开始敲核心算法`**。
  - **拍 3（00:35 → 05:40 · 实时敲代码动画）**：点击后，通话计时平滑快进跳变（`01:12 → 03:45 → 05:40`），代码框内**逐行打字浮现**环形时间桶与原子扣减代码（6–8 行精炼真实 JS/TS 代码，每行间隔 `await beat(320)` 并触发轻微打字音效 `sound?.play?.('ios_type')`），写完主体后底部弹出按钮 **`补齐边界时钟漂移锁，运行 14 个单测`**。
  - **拍 4（05:45 → 10:50 · 单测逐项跑通）**：点击后，再敲入最后 3 行代码，底部终端测试条逐阶段滚动：
    - `Running unit suite (4 / 14)... ✓ window_rollover PASS`（`await beat(650)`）
    - `Running unit suite (9 / 14)... ✓ burst_concurrency PASS`（`await beat(650)`）
    - `Running unit suite (14 / 14)... ✓ ALL 14 / 14 TESTS PASSED in 18ms`（变翠绿色徽章！通话时间定格在 `10:50`）。
  - **拍 5（10:52 → 11:18 · 窒息沉默与凑近指控）**：先不弹任何按钮！视频里的 Ryan 切换到审视状态（前倾盯镜头），字幕区先出现 `Ryan 停住了敲键盘的手，凑近摄像头盯了你足足三秒。`（`await beat(1850)` 留足尴尬空气感！）→ 接着 Ryan 第 1 句浮现：*“……十分钟五十秒，一次编译全过？”*（`await beat(1450)`）→ Ryan 第 2 句浮现：*“我能问一下，你手机右边还架着另一块屏幕吗？从第三分钟起，你的视线每隔几秒就往右上偏十五度——现在市面上那种隐形 AI 面试作弊插件，也是这个眼神轨迹。”*（`await beat(900)`）。
  - **拍 6（11:20 · 弹出玩家回应选项 `C1.1`）**：底部 `.ch-foot` 弹出两个选项（`ResizeObserver` 自动将上方对话记录顶到最上方可见处）：
    - 选项 0：**`右边是阳台窗户，想边界条件时习惯看外面。现在换道题，我把双手举进镜头重写。`**（`effects: { ego: -5 }`）
    - 选项 1：**`一道中档滑动窗口十分钟写完，在你们那儿就算开作弊器？`**（`effects: { ego: 5 }`）
  - **拍 7（13:55 → 14:09 挂断 → 16:18 秒拒信）**：
    - 玩家选完后，先在对话流追加 Justin 的原话气泡（`await beat(1250)`）；
    - Ryan 冷淡敷衍一句浮现：*“不用麻烦了，代码录像我已经归档，我们内部有标准评估流程，HR 会邮件通知你。”*（`await beat(1500)`）；
    - 视频画面啪地黑掉，红字显示 **`通话已结束 · 时长 14:09`**，同步调用 `music?.hardStop?.()` 掐断吊扇声！（`await beat(1300)`）
    - 状态栏时间跳至 **`16:18`**，顶部掉下 Gmail 拒信卡片 **`Arroyo AI Recruiting：Update on your candidacy`**（*“After careful consideration, we have decided not to move forward...”*），玩家点击 **`关掉邮件（翻过四天）`**。
  - **拍 8（第 31 天 11:30 · 套壳创业公司吸血短信）**：
    - 状态栏时钟跳至 **`11:30`**，打开陌生短信会话 `+1 (415) 890-4412`，顶部时间戳 `第 31 天 / 60 · 11:30`；
    - **逐条带 `•••` 输入气泡**（每条 `await beat(1150)`）弹出 3 条短句：
      1. `Hey Justin 在领英看到你背景很强 我们是旧金山做 AI 套壳网关的初创团队`
      2. `这周末能先无薪试工两天帮我们把限流网关搭出来吗`
      3. `跑通的话下个月先给实习补贴 干满 90 天再看情况谈 H-1B 挂靠`
    - 底部输入框自动聚焦，一个字一个字慢速敲出草稿 `我身份只剩 29 天`（每个字 `await beat(95)`），停住闪烁光标 `await beat(1750)`，再一个字一个字退格删空（每个字 `await beat(55)`）！
    - 底部浮现按钮 **`一句话不想回，切去微信`**，点击结束 `s7`（进入 `S8` Danny 微信树）。

#### 5. `s9_night_scroll`（01:38 AM · 躺在阳台上刷前女友 Ins 动态与领英加关注）
- **外景联动**：一进入立刻调用 `onSceneShift?.('ch1_alhambra_night_skyline', 'la')`，让手机背后的画面切换为**凌晨一点半的南加州夜色城市天际线外景**！状态栏时钟同步为 `01:38`。
- **分 4 拍细化真实刷手机微操作**：
  - **拍 1（01:38 · Instagram 信息流下滑）**：先看到 Instagram 暗黑模式首页信息流，第 1 条是北湾前同事晒新入职包裹（`Joined OpenAI Infra! 🚀`），玩家点击 **`面无表情往上滑`** → 顺滑滚入第 2 条：**`@zoey.w`**（`New York, NY · 6 小时前`）发在曼哈顿法院台阶上的冰美式照片（`assets/photos/zoey_courthouse_coffee.jpg`），配文 *“连蹲三周庭审卷宗，证人终于松口了。”*。
  - **拍 2（点进 `@zoey.w` 主页翻旧照 / 点赞抉择）**：玩家可选择直接互动或先点 **`点进 @zoey.w 主页看看近况`** → 看到她的调查记者简介与置顶九宫格（含 2023 年南加大图书馆两个马克杯旧照 `assets/photos/zoey_usc_mug_2023.jpg`）。底部弹出 3 个细腻微操作选项（自动把旧照顶到可视区）：
    - 选项 0：**`只看不点，默默退出来切去领英`**（`effects: { zoeyInsLike: 'none' }`）
    - 选项 1：**`给她六小时前那条法院台阶动态点个赞 ♥，再切去领英`**（演示红心亮起 `142 → 143 次赞` 动效，`await beat(950)`，`effects: { zoeyInsLike: 'recent', zoey: 2 }`）
    - 选项 2：**`点开三年前南加大马克杯旧照放大看，拇指一滑误触双击点赞又秒取消`**（演示照片中央炸开大白心 `♥` → `84 → 85` → 停顿 `await beat(650)` → 慌乱点掉变回空心 `♡ 84`，`await beat(850)`，`effects: { zoeyInsLike: 'accidental_2023', zoey: 3 }`）
  - **拍 3（01:44 · 切去 LinkedIn 加关注 + 撞上付费墙）**：状态栏跳至 `01:44`，进入 LinkedIn 暗色页。先展示“为你推荐的招聘负责人与校友（3 人）”，玩家亲手点 **`一键加关注 / Connect（连点 3 人）`** → 三个按钮依次翻转成灰色的 `已关注` / `待通过`（`await beat(850)`），页面一片死寂毫无回音；紧接着下方亮起一条金色提示条 **`👀 过去 24 小时内有 1 位来自互联网行业的人查看了你的档案`** → 玩家点 **`查看是谁访问了我`** → 砰地弹出一张模糊马赛克头像 + **`升级 LinkedIn Premium Career（$39.99/月）即可解锁全部访客身份`** 付费墙！
  - **拍 4（01:46 · 烦躁按灭屏幕）**：玩家点击底部 **`烦躁划掉，把手机扣在阳台栏杆上`** → 调用 `music?.hardStop?.()` 瞬间掐断合成器低音，播放黑屏收束动画（`await beat(650)`）后返回 `true`！

---

## 四、自检与交付标准

1. 运行 `/Users/xzmini98/.local/bin/blender -b -P tools/blender-ch1-scenes.py`，确认 `web/assets/backdrops/` 下全部 8 张 16:9 实景 3D 渲染图生成成功、非空、构图有纵深且无低模穿帮。
2. 确认你只修改/创建了上述授权文件，未触碰 `phone-screenlife.mjs`、`phone.mjs`、`screenlife.mjs`、`cutscenes.mjs`、`main.mjs`。
3. 运行 `node --check web/ui/art/cutscene-cg.mjs && node --check web/ui/art/scene-painters.mjs && node --check web/ui/screenlife-ch1-views.mjs` 确认零语法错误，且 `tests/e2e-endgame-art.test.mjs` 单独运行全绿通过！
