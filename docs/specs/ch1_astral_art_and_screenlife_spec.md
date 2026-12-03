# Chapter 1-1 (`1-1` ·《一楼卷帘门》) Art & Screen Life Assets Specification for `gpt-6.2-astra`

## 1. Mission & Context
Rebuild all **3D CG / Empty-Shot Architectural Sets**, **Alhambra Downstairs Roll-Up Garage Room & Table Materials**, **FaceTime 3D Camera Presets**, **Screen Life Interactive Multi-App Views**, and **Photo Attachments** for **Chapter 1 (`1-1`: Sunnyvale Layoff → I-5 South → Alhambra Sofa → Downstairs Garage `$1/$2` Table)**.

Before coding, read:
1. `docs/scripts/1-1.md` — Director script (`S1` through `S10`) & BGM/emotion cue table.
2. `docs/ART_COLLABORATION.md` — **5.2 Fable Minimalist Modern 3D Heritage** visual standard (WebGL2 `#version 300 es` architectural geometry & lighting via `renderSceneMesh` in `web/ui/art/webgl-scene-engine.mjs`; **zero flat 2D cartoon stick-art or black outline doodles**).
3. `web/ui/phone-screenlife.mjs` (lines 1335–1380) — Exact `renderCh1ScreenlifeView(ctx)` contract already wired into the live Chapter `1-1` pipeline.
4. `web/core/story/cutscenes.mjs` (lines 5–280) & `web/core/story/screenlife.mjs` (lines 512–890) — Exact painter IDs and `viewKind`s already wired in `web/main.mjs`.

---

## 2. Strict File Ownership Boundary (Main Worktree)
You are working directly in `/Users/xzmini98/Documents/Codex/2026-10-16/new-chat/outputs/river-lab`.
You may **ONLY** create or modify these files:
- `web/ui/art/cutscene-cg.mjs`
- `web/ui/art/scene-painters.mjs`
- `web/ui/art/table-themes.mjs`
- `web/css/table-themes.css`
- `web/ui/art/facetime-3d.mjs`
- `web/ui/screenlife-ch1-views.mjs` (**CREATE NEW**)
- `web/css/screenlife-ch1.css` (**CREATE NEW**)
- `tools/generate-story-photos.mjs` & generated `.jpg` outputs in `web/assets/photos/`

**DO NOT touch** `web/main.mjs`, `web/ui/music.mjs`, `web/ui/phone-screenlife.mjs`, `web/ui/cinema.mjs`, `web/core/**`, `docs/scripts/**`, or `tests/**` (except running existing tests to verify).

---

## 3. Deliverable A — 10 Chapter `1-1` 3D Cutscene & Empty-Shot Painters (`web/ui/art/cutscene-cg.mjs` + Garage Room/Table)

Keep all existing `CUTSCENE_CG_PAINTERS` keys intact for Acts 1–5, and add dedicated, high-craft 3D architectural sets for all 10 Chapter `1-1` painters:

1. `cg_1_1_parking_rain` (`S2` Shot 1):
   - First-person view inside a parked Honda Accord in a rainy Silicon Valley campus lot: rain-beaded windshield, angled wiper blades, dark steering wheel rim, unlit lanyard badge on passenger seat, wet asphalt & blurred evergreens outside.
2. `cg_1_1_turnstile_red` (`S2` Shot 2):
   - Corporate Building 4 glass lobby: brushed stainless-steel optical turnstile lanes; foreground turnstile glowing with a sharp crimson `ACCESS DENIED` status ring while adjacent lane glows green; wet lobby floor reflections, cold overcast daylight.
3. `cg_1_1_campus_rearview` (`S2` Shot 3):
   - Car interior framing the wide rearview mirror: inside the mirror reflection, a cold 4-story glass tech office building recedes behind rain-wet trees and red stoplight bokeh.
4. `cg_1_1_sunnyvale_adu_night` (**`S4` Empty Shot #1 — Wide Nocturnal Courtyard**):
   - Fixed wide exterior shot across a wet concrete garden path and dark lemon tree toward a small 20m² backyard cottage (ADU) at night. The slatted blinds of its single window are pitch-dark, with a subtle periodic faint pale-blue phone screen glow pulsing softly inside the dark room every several seconds (`timeSec` driven) and fading back to black. Deep quiet atmosphere.
5. `cg_1_1_landlord_door` (`S4` Shot 2):
   - View from inside the unlit dark studio through a half-opened wooden door & mesh screen door: warm amber porch motion-sensor light overhead illuminating wet eaves, brass key ring silhouette, rain-dampened night air.
6. `cg_1_1_tejon_la_basin` (`S5` Cresting the Pass):
   - Expansive highway windshield vista emerging from grey mountain ridge shadows at Tejon Pass (`I-5 South`) into blinding golden Southern California afternoon sunlight flooding the vast Los Angeles basin, distant palm silhouettes, highway lane markers leading forward.
7. `cg_1_1_danny_sofa_welcome` (`S6` Alhambra `2B` Living Room):
   - Lived-in 1960s Alhambra apartment living room bathed in slatted afternoon sunlight: deep brown L-shaped corduroy sofa draped with a folded grey Target quilt and a crimson lucky-cat pillowcase, low wooden coffee table with aluminum cans, lanyard tossed on entryway shoe cabinet.
8. `cg_1_1_alhambra_dingbat_night` (**`S10` Empty Shot #2 — Symmetric Pair to `S4`**):
   - Wide night street shot from across `S Chapel Ave` facing a classic 1960s Southern California two-story stucco tuck-under ("dingbat") apartment building. Down the block (`Valley Blvd`), warm red and jade traditional Chinese neon signs (`烧腊 / 药行`) glow softly under tall Washingtonia palms. Upstairs `2B` window glows warm amber; **downstairs on the far-left enclosed garage bay, the corrugated iron roll-up door is pulled down to knee-height (`~40cm` gap), spilling a bright warm golden strip of light onto the concrete driveway**.
9. `cg_1_1_danny_sofa_doorway` (`S10` Shot 2):
   - Dim evening `2B` living room viewed from the low sofa looking toward the warm light spilling out of the half-open master bedroom doorway.
10. `cg_1_1_zhou_garage_table` (`S10` Shot 3 — Uncle Zhou's 1st-Floor Garage Game):
    - Inside an 18m² single-car garage converted for neighborhood social poker: a 6-foot white folding banquet table covered in dark-green cloth stretched taut by **8 black metal binder clips** along the edges; a metal clamp work-lamp clipped to steel storage shelving casting a warm cone onto red/white/green plastic chip stacks; an old mini-fridge stocked with red `王老吉` cans in the corner; rice cooker & red-gold `美心` mooncake tin holding `$5` bills on a toolbox; white foam box with roast duck; plastic stools; and **a smartphone lying face-down beside a black binder clip**.

Also refine:
- `sgv_rainy_cardroom` (and alias `sgv_alley_rain`) in `web/ui/art/scene-painters.mjs` + `sgv_daily` in `web/ui/art/table-themes.mjs` & `web/css/table-themes.css` so Stage `1-1`'s live background room and poker table carry the exact physical warmth of Uncle Zhou's Alhambra 1st-floor garage folding green-felt table (dark green clipped speed-cloth, matte folded table rim, warm clamp-lamp specular roll, garage concrete floor shadow) while keeping 5.2 Fable material elegance and readability.

---

## 4. Deliverable B — FaceTime 3D Camera Presets (`web/ui/art/facetime-3d.mjs`)
Ensure `renderFaceTimeRemote` and `renderFaceTimeSelf` support:
- `interviewer_ryan`: Low-angle laptop webcam view looking slightly upward at an exhausted mid-30s engineer with stubble and dark under-eye circles in a grey sweatshirt, **with a 4-blade wooden ceiling fan rotating steadily overhead** (`timeSec` driven) in a plain home-office room!
- `car_rain` / `alhambra_sofa` self-view presets for Justin.

---

## 5. Deliverable C — Chapter `1-1` Interactive Screen Life Views (`web/ui/screenlife-ch1-views.mjs` + `web/css/screenlife-ch1.css`)

Export `async function renderCh1ScreenlifeView(ctx)` matching the exact call signature in `web/ui/phone-screenlife.mjs`:
`ctx = { viewKind, step, layer, actions, shell, career, music, sound, onEffect, recordChat, guard, beat }`

### Critical Compatibility & UX Rules for ALL 5 Views:
- Inject `css/screenlife-ch1.css` idempotently (`id="ch1ScreenlifeStyles"`).
- Fit cleanly inside `#slStageLayer` (`height: 100%; overflow: hidden; display: flex; flex-direction: column`) with zero clipped buttons at both `1440×900` and `900×760`.
- **Automated Test & Keyboard Accessibility**: At any point where the view waits for user input to progress, ensure at least one visible button carries `.sl-hotspot-active` AND either `data-screenlife-next` or `data-screenlife-choice="0"` so both human players and headless E2E runners can progress cleanly without hanging! Always respect `ctx.guard()` if cancelled/stopped.
- **Zero narrator preaching**: Show everything through authentic iOS/CarPlay UI, timestamps, battery %, cursor typing & deleting, and app state!

### The 5 Required `viewKind`s:

1. **`viewKind === 's3_home_hub'` (`S3` · 桑尼维尔傍晚自由翻手机)**:
   - Renders an authentic iOS home screen in a dim room (`17:48 · 61%`) with 7 tappable app icons + red notification badges:
     - **短信 `iMessage` (`11`)**: Shows two threads:
       - `阿杰`: `廷哥 你在名单上吗` / `卧槽 刚看内网你头像灰了` / `咱们组十一个人干掉六个` / `晚上出来吃顿饭？我去山景城打包羊蝎子过去？` (optional quick reply `不用 今天想歇会儿` / `替我看看机械键盘打包没` / back).
       - `Danny`: `卧槽` / `我刚起床刷 Blind 看到北湾大开杀戒了` / `[未接语音通话]` / `回个句号 证明还喘气就行` (optional tap `活着` → Danny replies `操 吓死爹了` / `我这边威尼斯分部一个没动` / `北湾那破后院房三千多别硬扛了` / `下来阿罕布拉 客厅沙发给你留着`, saved via `ctx.recordChat('Danny', ...)`).
     - **微信 `WeChat` (`3`)**: `老妈` thread with photo `assets/photos/mom_sausage_balcony.jpg` (`今年自己灌的 放了高度汾酒。。` / `你那边这几天冷不冷！！`). Auto-plays cursor typing `妈 我今天公司` → pause → backspacing to empty → sending `不冷`! **IMPORTANT**: Always record Mom's photo (`attach: { type: 'photo', src: 'assets/photos/mom_sausage_balcony.jpg', alt: '阳台上挂着自灌广式腊肠' }`) and messages into `ctx.recordChat('老妈', ...)` (even if the player exits after checking other apps, ensure `老妈` has that photo recorded before resolving so the Messages app history stays complete!).
     - **`EquiView` 股权账户**:
       - **CRITICAL AUDIO TRIGGER**: The exact instant the player taps open `EquiView`, immediately call:
         `ctx.music?.playDirectorCue?.('amb_fridge_hum', { hardCut: true });`
       - Shows `Unvested RSUs: 312 Units ($58,656.00)`, `Next Vest: 03/15/2026` (progress bar stuck at `89%` slashed through in grey), and status badge **`已作废 · FORFEITED (02/11/2026)`**, with a pull-to-refresh button that spins and changes nothing.
     - **`Slack`**: Modal/card `你已被移出工作区 corp-ads-infra`.
     - **`日历`**: Empty white schedule for the rest of this week; toggle to "上周" reveals packed colorful engineering blocks.
     - **`Blind` (`99+`)**: `[MegaThread] 2/11 Layoff Check-in` (`离 3/15 RSU 归属差一个月` / `H-1B 倒计时 60 天从今天开始算` / `老婆下个月预产期`).
     - **`领英 LinkedIn`**: Pops `#OpenToWork` neon-green avatar ring prompt; clicking `✕` closes it.
   - Footer shows a persistent or progressive **`按侧边键把手机关了`** button (`class="sl-next sl-hotspot-active" data-screenlife-next`) — highlighted once `EquiView` + 1 chat app are viewed (and clickable anytime for E2E runners, making sure if clicked early it still ensures `老妈` photo record + `amb_fridge_hum` cue!). Clicking it plays a crisp iOS lock-screen black-out transition and resolves.

2. **`viewKind === 's5_carplay'` (`S5` · 五号公路南下 CarPlay + 老妈三层来电)**:
   - Renders an Apple CarPlay dashboard view inside `#slStageLayer`:
     - Top/Left: Dark-mode highway route map `Sunnyvale → Alhambra` (`I-5 South · 剩余 219 mi`), status pills (`Harris Ranch · 空调已切换内循环`, `Kettleman City In-N-Out · -$6.45`), animated Now Playing equalizer (`五号公路`).
     - Incoming WeChat Audio Call banner from **`老妈`**:
       - Choice 1: **`接听车载免提`** → calls `ctx.music?.setVoiceDuck?.(true, 0.38)` and steps through the **3-Layer Call**:
         - **门口**: Mom asks if he's driving/working → `没下 在开车去办点事` (continues to 屋里) OR `正忙着呢 妈我回头打给你` (ends at 门口, `parentsKnowLayoff: false`);
         - **屋里**: Mom complains about `老陈头` secretly cashing `50,000` RMB fixed deposit onto his HK card to buy `MU` (`美光`) weekly call options before earnings and losing every cent → `他私房钱赔光就老实了 别跟着上火`;
         - **地下室**: Mom sighs *"幸好你在美国大公司旱涝保收，三月份股票该发下来了吧？"* → Player chooses:
           - `妈 我昨天被裁了 正在开车去洛杉矶投奔同学` → 3s silence, Mom softens (*“……人没事吧？钱够不够？”*), calls `ctx.onEffect({ family: 1, parentsKnowLayoff: true })`;
           - `挺稳的 下个月就发 你别操心我了` → calls `ctx.onEffect({ ego: 2, parentsKnowLayoff: false })`.
         - Restores `ctx.music?.setVoiceDuck?.(false)` on hangup and resolves!
       - Choice 2: **`静音不接，专心看路`** → lets call ring out, shows two preview banners (`在上班开会啊？？` / `周末有空给妈回个话！！`), calls `ctx.onEffect({ parentsKnowLayoff: false })`, resolves.

3. **`viewKind === 's6_job_hunt'` (`S6` · 借住沙发六十天海投减法配乐蒙太奇)**:
   - Interactive 4-stage mobile job-application montage on Danny's sofa:
     - **Stage 1 (`第 3 天 / 60 · 电量 88%`)**: LinkedIn `Senior Backend Engineer ($210K-$265K)` → Player clicks **`一键申请 Easy Apply`** (`ctx.music?.setCueStemStage?.(0)`).
     - **Stage 2 (`第 9 天 / 60 · 电量 64%`)**: Cramped mobile `Workday` form (`密码需含12位大小写及特殊字符`) scrolled to mandatory radio question:
       `你现在或将来是否需要雇主提供 H-1B 工作签证担保？`
       Player must click **`◉ 是（Yes — Require Sponsorship）`** → Two rejection banners (`Stripe` / `Databricks`) drop in → **`ctx.music?.setCueStemStage?.(1)`** (melody stem drops out!).
     - **Stage 3 (`第 17 天 / 60 · 已投递 84 家 · 电量 41%`)**: Another form → Player clicks **`◉ 是（Yes）`** → Clock jumps 4 minutes (`14:02 → 14:06`), instant ATS auto-rejection drops in → **`ctx.music?.setCueStemStage?.(2)`** (bass stem drops out!).
     - **Stage 4 (`第 26 天 / 60 · 凌晨 03:12 · 电量 19%`)**: `Dear {{CANDIDATE_FIRST_NAME}}` broken-template batch rejection lands → **`ctx.music?.setCueStemStage?.(3)`** (drums drop out, leaving only dry solitary metronome tick!) → `Arroyo AI Infra — Technical Video Screen Invitation` pops up beneath it → Player clicks **`接下第 27 天视频面试 →`**, resolving into `S7`!

4. **`viewKind === 's7_facetime_interview'` (`S7` · 14分09秒尴尬 FaceTime 面试 `[C1.1]` + 第 31 天套壳厂补刀)**:
   - Top half renders live 3D FaceTime canvas (`interviewer_ryan` from `facetime-3d.mjs` with spinning overhead fan + small PiP self-view); bottom half shows shared mobile coding pad (`Distributed Sliding-Window Rate Limiter · 10m 50s · 14/14 Tests PASSED`).
   - Dialogue bubble from `Ryan`: *“十分钟零失误？不好意思打断一下——你手机右边还摆着别的显示器吗？你的视线一直在往右上偏十五度，我们上周刚抓了四个开隐形屏幕插件代写的候选人。”*
   - Presents **`[C1.1 · T1]`** choices:
     - `右边是客厅窗户。你现场改个条件，我把双手放进镜头重写一遍。` (`ctx.onEffect({ ego: -5 })`)
     - `反作弊引擎我写了两年半。十分钟写完中档题，在你们那儿就算作弊？` (`ctx.onEffect({ ego: 5 })`)
   - Shows awkward hangup screen **`通话结束 · 14 分 09 秒（原定 45 分钟）`** + rejection mail banner (`由于对评估独立性与诚信度存有顾虑，决定不再推进`).
   - Transitions to **`第 31 天 / 60（H-1B 仅剩 29 天）`**: `iMessage` from `+1 (415) 890-XXXX` (`周末两天能来打个免费试用项目吗 没报酬但能看合不合拍！另外 H-1B 我们满 90 天转正后再评估哈`). Animated cursor types `我身份只剩 29 天` into composer, holds 800ms, backspaces to empty, then player clicks **`关掉页面`** to resolve into `S8`!

5. **`viewKind === 's9_night_scroll'` (`S9` · 01:38 AM 深夜刷 `@zoey.w` Ins 动态 + 领英加关注烦躁锁屏)**:
   - Dark-mode late-night phone (`01:38 · 27%`) with two tabs/phases:
     - **Phase 1 — Instagram (`@zoey.w`)**:
       - Feed card showing `assets/photos/zoey_courthouse_coffee.jpg` (courthouse granite steps, paper coffee cup, corner of press badge), caption: **`第三天。`**
       - Button to tap into `@zoey.w` profile (`独立商业与灰产调查撰稿人｜南加大安纳伯格新闻学院 '21 · 47 篇帖子`, **zero message button** — viewing only!) scrolling down past nocturnal parking structures & case files to a `2023年4月` post `assets/photos/zoey_usc_mug_2023.jpg` (crimson `USC Annenberg` mug on library table with a corner of a grey hoodie sleeve!).
       - Interactive like options (or direct heart buttons + continue to LinkedIn):
         - Leave unliked (`zoeyInsLike: 'none'`)
         - Tap ♥ on today's `第三天。` post (`zoeyInsLike: 'recent', zoey: 2`)
         - Double-tap `2023` USC mug photo → heart pops up → 0.45s later panic-unlikes back to outline heart (`zoeyInsLike: 'accidental_2023', zoey: 3`)!
     - **Phase 2 — LinkedIn (`领英`)**:
       - Feed posts: ex-coworker (`激动宣布加入 OpenAI 基础架构团队！`), ex-director (`职业生涯最心碎的一天 · 1,140 赞`), influencer (`被裁是老天最好的礼物 · 7 条感悟`).
       - **`推荐关注` interactive cards** (`Sarah Jenkins · AI 猎头`, `王浩 · 南加大校友 @ Meta`, `Elena Rostova · 种子轮合伙人`, `David Kim · H-1B 简历导师`) — player can click **`+ 关注`** on any/all of them; each turns grey **`✓ 已关注`** with zero notifications or DMs!
       - Notification row `本周有 3 位招聘人员查看了你的档案` → clicking reveals a blurred gold **`升级 LinkedIn Premium ($39.99/月) 查看访客`** paywall!
       - Bottom exit button **`按侧边键锁屏`**: The exact millisecond the player clicks it, call **`ctx.music?.hardStop?.()`**, snap `#slStageLayer` to pure `#000`, call `ctx.onEffect(...)` with the recorded `zoeyInsLike` state, wait 280ms, and resolve!

---

## 6. Deliverable D — Reproducible Story Photos (`tools/generate-story-photos.mjs` & `web/assets/photos/`)
Extend `tools/generate-story-photos.mjs` (keeping all existing generated photos intact!) to generate 3 crisp, moody, realistic 720×540 JPEGs into `web/assets/photos/`:
1. `mom_sausage_balcony.jpg`: Beijing enclosed apartment balcony in crisp winter sunlight with two rows of glossy cured Cantonese sausages hanging on twine, bare winter branches outside.
2. `zoey_courthouse_coffee.jpg`: LA County Superior Courthouse grey granite steps at dusk, a half-drunk paper black coffee cup resting on redacted legal filing pages beside the corner of a press credential lanyard.
3. `zoey_usc_mug_2023.jpg`: Warm library study table close-up of a dark-crimson `USC ANNENBERG` ceramic mug with coffee ring stain, and the soft-focus cuff of a heather-grey hoodie sleeve resting at the bottom-left corner.

Run `node tools/generate-story-photos.mjs` so the actual `.jpg` files exist in `web/assets/photos/`.

---

## 7. Verification Gate Before Reporting `worker_done`
1. Run `node tools/generate-story-photos.mjs` and verify all `.jpg` files exist and are non-empty.
2. Run `node build.mjs` — must exit `0` with zero syntax or bundling errors.
3. Run `node tests/e2e-campaign-script.test.mjs`, `node tests/career.test.mjs`, `node tests/e2e-endgame-art.test.mjs`, and `node tests/e2e-phone-ui-layout.test.mjs` — all must exit `0` (a non-zero exit means the task is NOT done; fix any failure within your owned files before finishing).
4. Report completion via `worker_done` summarizing all created/updated painters, Screen Life views, photos, and test results.
