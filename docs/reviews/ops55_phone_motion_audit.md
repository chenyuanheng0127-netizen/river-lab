# Ops5.5 · River Lab 第一章手机动效排查与 1-1 Screenlife 修复报告

- 作者：Claude Opus 5.5（`Ops5.5`）· 任务 `task_8bf86bd786db`
- 快照时间：2026-11-29 21:45（`screenlife-ch1-2-views.mjs` 与 `screenlife-ch1.css` 正由 `6.2Astra` 并行编辑，§3 里这两个文件的行号以此快照为准，合并时请按函数名或选择器重新定位）
- 本次只改了两个文件：`web/ui/screenlife-ch1-views.mjs`（重写，1912 行）和本报告。没有动其他文件，也没有运行 build 或 git 写操作。

---

## 0. 结论

用户说「拒信一股脑全部弹出来（之前是一条一条弹出来）」，查下来是**两个根因叠加**：

| # | 根因 | 位置 | 现象 | 处理 |
|---|---|---|---|---|
| ① | 每封邮件都调用 `page()`，`screen.innerHTML` 整页重建 | 旧 `screenlife-ch1-views.mjs:591-595` | 前面所有 `.ch-notice` 被销毁再插入，CSS `ch-drop` 全部重播，看起来整列一起闪 | **已彻底修复**：收件箱只渲染一次，之后每封只 `prepend` 一个新节点 |
| ② | 宿主的「跳过」开关一旦打开就不再关闭 | `phone-screenlife.mjs:480-487` 把 `fast=true`，要到 `:1608` 下一个 step 才复位 | 整个 `s6_job_hunt` 是一个 step。拒信播放时玩家点一下屏幕，剩下的拒信全部在同一帧落地 | **本文件内已兜底**：`ui.hold(ms, floor)` 保证每封至少间隔 320ms。宿主侧根治只需加 1 行，见 §3.1-P0 |

**修复前后对比（headless Chrome 实测，记录 `.ch-mail-card/.ch-notice` 每次被插入 DOM 的时刻）**

| 场景 | 修复前（旧文件，3 封） | 修复后（新文件，5 封） |
|---|---|---|
| 正常播放 | t=2978 插入 1 个 → 4131 插入 **2 个** → 5292 插入 **3 个**（旧卡片每次跟着重建重播） | t=3529 / 4493 / 5521 / 6426 / 7413，**每次只插 1 个**，间隔 906–1029ms |
| 玩家点屏触发跳过（`beat` 立即返回） | t=667 / 671 / 678：**3 封在 11ms 内全部落地** | t=913 / 1237 / 1563 / 1887 / 2210，仍然**逐封落地**，间隔约 325ms |

---

## 1. `web/ui/screenlife-ch1-views.mjs` 改动清单

### 1.1 `mount(ctx)` 过渡与微交互引擎（1-1 和 1-2 共用）

| 能力 | 位置 | 说明 |
|---|---|---|
| `ui.page(theme, title, content, controls, nav, opts = {})` | `:442` | 新增第 6 个参数，旧的 4–5 参数调用全部兼容。根据前后页面推断过渡类型（`inferTransition`，`:358`），也可用 `opts.transition` 指定 |
| 过渡推断规则 | `:358-369` | 主屏进 App → `open`；App 回主屏 → `home`；最近一次被采纳的点击是 `.ch-back` → `pop`；`nav` 里含 `.ch-back` → `push`；同主题同标题重绘 → `refresh`（140ms 淡入）；启动页（splash）之后 → `fade`；主题自带 `ch-anim-*`（Astra 的 1-2 写法）→ `css`，引擎不插手 |
| 过渡曲线 | `PAGE_MOTION` `:213` | open：`scale(.94)→1`，240ms；push：`translateX(22px)→0`，230ms；pop：`translateX(-18px)→0`，230ms；另有 home / sheet / zoom / fade / refresh。统一用 `cubic-bezier(0.22, 1, 0.36, 1)` |
| `.ch-anim-<kind>` 类 | `:454` | 推断出的过渡会挂到 `screen` 上 |
| 与 CSS 关键帧去重 | `runPageMotion` `:371` | 如果 `getComputedStyle(.ch-body).animationName` 不为 `none`（Astra 已为 open/push/pop/sheet/fade 写了 keyframes），body 只由 CSS 驱动，避免两条曲线互相抢 transform。标题和底栏的淡入仍由 WAAPI 负责 |
| `ui.prepend(html, selector)` | `:410` | 用 `insertAdjacentHTML('afterbegin')`，返回新插入的首个元素 |
| `ui.append()` 返回新节点 | `:400` | 原来返回 `undefined`，现在返回 `lastElementChild`；找不到容器时返回 `null` 而不是抛错 |
| `ui.flip(items, mutate)` | `:417` | FLIP 位移：插入新卡片后，旧节点从原位置平滑滑到新位置，不会跳 |
| `ui.hold(ms, floor)` | `:502` | 允许被点击缩短的 beat，但缩短后不低于 `floor` 毫秒，用来保证逐条级联不塌缩 |
| `ui.tapOrWait(ms)` | `:513` | 「等 ms 毫秒，或玩家点任意按钮，先到先走」。不经过 `.sl-frame`，所以不会把宿主切进全程跳过 |
| `ui.sfx(name, gap)` | `:531` | 限频音效。逐字打字在跳过模式下不会一帧叠出十几个键盘声 |
| `ui.motion(el, frames, opts)` | — | 对外暴露的安全 WAAPI 封装，1-2 视图也可以直接用 |
| 触控反馈 | `pressDown` `:302` / `tapFeedback` `:319` | 手指按下（`pointerdown`）时，按钮缩到 `scale(.965)` 或给 App 图标加 `.ch-icon-pressed`，松手时回弹。键盘和程序 `.click()` 只播一个 170ms 的轻微下压，**不阻塞、不延迟 resolve**，测试脚本 150ms 连点不受影响 |
| 选择后复位跳过模式 | `:483` | `ui.input()` 采纳点击时调用 `ctx.resetSkip?.()`。宿主目前没提供这个函数，所以暂时是空操作，见 §3.1 |
| Node Mock 安全 | 全文件 | `animate?.`、`requestAnimationFrame?.`、`matchMedia?.`、`MutationObserver`、`getComputedStyle` 全部判空。rAF 不存在时 `scrollEnd` 会同步执行，`videoStream` 停在第一帧而不会递归 |
| 减弱动态效果 | `reducedMotion()` | 用户开启 `prefers-reduced-motion` 时，所有 WAAPI 直接跳过 |
| 零特异性兜底样式 | `FALLBACK_CSS` `:146` | 往页面注入 `<style id="ch1MotionFallback">`，全部选择器包在 `:where()` 里，**特异性为 0**，CSS 文件里任何规则都能覆盖它。作用只是保证本次新增的类名在 CSS 合并前也能正常排版。按 §4 合并进 `screenlife-ch1.css` 后，可以把这一段删掉 |

### 1.2 `s6_job_hunt`：拒信逐封落地（最高优先级）

- **收件箱只调用一次 `ui.page`**（`:1361`）。页面结构依次是：搜索栏、宽限期倒计时胶囊 `.ch-day` 加 `.ch-mail-count`、`.ch-mail-list`。iOS 横幅槽 `.ch-mail-toast-slot` 以绝对定位放在导航栏里（`TOAST_SLOT` `:1247`），横幅只盖住标题和搜索栏，**不会挡住倒计时和正在落下的那封邮件**。
- **5 封拒信**（`REJECTIONS` `:1167`），时间线：第 7 天 09:14 Stripe → 第 11 天 09:08 Databricks → 第 16 天 14:02 Cloudflare → 第 20 天 11:27 Scale AI → 第 24 天 16:42 Snowflake。主题行与任务要求逐字一致，并补了真实的邮件预览摘要。Snowflake 那封沿用导演脚本里的细节：模板变量没替换，`Dear {{CANDIDATE_FIRST_NAME}}`。
- **每封邮件落地时**（`landMail` `:1284`），全部原地更新，不重绘：
  - 播放 `ios_notif`；
  - `ui.status(time, 64 - day)`，电量和旧版计算一致；
  - `.ch-day` 文字更新为「第 N 天 / 60（剩余 X 天）」，并弹跳一下；同时写入 `--ch-urgency` 变量（0–1），供 CSS 做逐渐变红的效果；
  - `.ch-mail-count` 计数加一并弹跳；
  - 顶部横幅 `.ch-mail-toast` 用弹簧曲线滑落；
  - 旧邮件的时间标签从「09:14」改成「2月18日」，和 Mail 处理旧邮件的方式一样；
  - `ui.flip` 包住 `ui.prepend`，**只插入新的这一张** `<article class="ch-notice ch-mail-card ch-unread">`。新卡片用 `DROP_IN`（340ms，`cubic-bezier(0.22, 1, 0.36, 1)`，带 2px 回落）砸下来，并闪一下未读底色；旧卡片平滑下移。
- 卡片结构按 Astra 的 `.ch-mail-card` 约定：`.ch-unread-dot`、`header > b + time`、`div.ch-mail-subject`、`span.ch-mail-preview`。没有头像列，和 Apple Mail 一致。
- 每封之间的间隔是 `ui.hold(gap, 320)`，gap 依次为 960 / 1020 / 900 / 980 / 1150ms。最后一封之后横幅上滑消失。
- **Workday 页**：4 条投递记录（Distributed Infra / Storage Platform / Core RPC Runtime / Traffic Engineering），状态用 `.ch-status-pill`。每隔 `ui.hold(520, 200)` 翻一行为 `Not Selected · 已淘汰`（保留 `.ch-rejected` 类名），同时播 `ios_tap`、整行左右微震 320ms、胶囊弹出。
- **面试邀请**：回到收件箱时，旧的 5 封作为已读历史静态渲染（行内 `animation:none`，不重播入场）。420ms 后 Arroyo AI 邀请伴随 `ios_notif` 单独砸到顶部，高亮底色、带「面试邀请」小标签、内阴影脉冲两次；横幅也是高亮版本。
- 邀请详情页：发件人头像 `A`、`to me ▾`、时间戳。点「接受」后播 `ios_tap`，并提示「✓ 已加入日历 · 3 月 10 日 周二 14:00」。日期按第 4 天 = 2/15（周日）推算，第 27 天正好是 3/10（周二），和导演脚本对得上。
- LinkedIn 职位卡补了公司、薪资区间、发布时间和申请人数。Easy Apply 用 `sheet` 过渡；勾选 Yes 时单选项弹跳；提交成功播 `ios_send`，对勾弹出。

### 1.3 `s3_home_hub`：主屏、微信、Shareworks

- 桌面 9 个 App 图标全部换成内联 `<svg viewBox="0 0 24 24" class="ch-app-mark">`（`MARKS` `:66`、`appMark` `:90`）：信息、微信、邮件、Workday、Ins、领英、Slack、券商股权，日历是整块的白底图标，写着「星期三 11」。图标只画图案，底色和圆角沿用 `.ch-icon.<id>`，和 Astra 的做法一致。
- 微信和短信改为头像行 `.ch-msg-row` / `.ch-msg-avatar[data-who]` / `.ch-bubble`。头像标签分别是 妈 / D / 杰 / J / 爸，`data-who` 的取值和 Astra 的 `contactAvatar` 用的键一致。
- **回复老妈「不冷」、Danny「活着」**（`sendReply` `:610`）：底部切成输入框，逐字上屏并伴随 `ios_key`，输入框出现聚焦光圈，发送键变蓝；然后 `ios_send`，气泡从输入框位置弹起（360° 回弹曲线）。对方先显示三点「正在输入」，再弹出气泡。**回复结束后只替换底栏按钮，不重绘整个聊天**；旧版会整页重建。
- 「正在输入」统一成三点结构：`<div class="ch-typing"><span class="ch-typing-dots"><i></i><i></i><i></i></span><small>…</small></div>`。
- **Shareworks**：
  - Face ID 改成 SVG 扫描框（`startFaceIdScan` `:708`）：四角括号加脸部轮廓，扫描时呼吸脉冲，成功后脸部淡出、绿色对勾描边画出。
  - 新增券商账户卡：`GOOG · Alphabet Inc. · Class C · NASDAQ`。
  - 新增归属时间轴：授予 → 1 年 Cliff → 雇佣终止（离下一批次只差 32 天）→ 下一批次 2026.03.15。
  - 归属明细页：进度条从 0 涨到 89%，接着「已作废」印章旋转砸下（保留 CSS 的 -2° 倾斜）。
  - **下拉刷新**（`pullToRefresh` `:729`）改为原地进行：刷新区先拉到 62px 再回弹到 46px，iOS 风格 8 齿菊花转动，然后收起。旧版是整页重绘。
- Slack 的 401 弹窗带缩放入场并播 `ios_notif`；查看照片用 `zoom` 过渡；从各子页返回主屏用 `home` 过渡（轻微缩放）。

### 1.4 `s5_carplay`

- **CarPlay 只绘制一次**（`drive` `:1007`）。之后每次推进都在原地完成：导航箭头沿路线平滑移动 1.1s，剩余里程淡入更新，路况标签更新，电台卡片滑动换台，额外信息槽里的通知横幅逐条掉落。旧版每次推进都整屏重建，地图会闪。
- Dock 换成 SVG 图标（导航、音乐、电话、九宫格），当前 App（音乐）加 `.on`。
- 点击「切掉播客」后先播 `ios_tap` 并立即换台，700ms 后才到 13:48、出现 Danny 的消息。
- Danny 的消息、未接来电、老妈的微信改为带 App 图标的车载横幅 `.ch-notice.ch-car-banner`，伴随 `ios_notif`。
- 老妈来电：头像加呼吸脉冲环（WAAPI `boxShadow`，1.4s 循环）。接听后的免提页加了 9 根 SVG 声波条，用 WAAPI `scaleY` 做错相循环。字幕气泡改为带头像的行（妈 / J / 爸），逐条弹出。
- **修了一个已有的 bug**：旧版「收到，继续南下」（`advance-beat`）会触发 `.sl-frame` 点击，把宿主切进全程跳过，于是后面整段免提通话的 2.2s / 2.9s 语音间隔全部被吞，母亲的台词互相打断。现在改用 `ui.tapOrWait(1350)`。实测：点了之后，语音依旧按 1514 → 3718 → 6621ms 的正常节奏播放。

### 1.5 `s7_facetime_interview`

- `videoStream` 的 3D 渲染逻辑原样保留，只把 rAF 换成了判空封装。视频窗口入场时有缩放淡入。
- 共享代码板加了 IDE 标签栏（`limiter.ts` / `limiter.test.ts` 加共享标识）。代码板入场上滑；对白逐条上浮；14/14 全部通过时弹跳。
- 挂断页用 `zoom` 过渡。拒信页先播 `ios_notif`，再用 `open` 打开 Gmail 详情：头像 `A`、`to me ▾`、时间戳、主题、署名。
- 第 31 天的陌生号码短信：加了 iOS 的「此发件人不在你的通讯录中 · 报告垃圾信息」提示；对方消息用陌生人轮廓头像，逐条打字后弹出。
- 草稿「我身份只剩 29 天」：先聚焦输入框，逐字输入并伴随 `ios_key`，发送键亮起；停 1750ms；再逐字删除（每两个字一声 `ios_key`）；最后失焦、发送键熄灭。

### 1.6 `s9_night_scroll`

- @kevin.infra 和 @zoey.w 的帖子补齐：
  - 顶栏 `.ch-ig-head`：渐变圈头像、用户名、地点、`•••`；
  - 底栏 `.ch-ig-bar`：心形、评论、转发、收藏，均为 SVG；
  - 点赞数、带用户名的配文、发布时间。
- **「面无表情往上滑」改成真实的信息流滚动**：Zoey 的帖子接在 Kevin 下面，`scrollTo({behavior:'smooth'})` 滑上来。旧版是整页替换。
- 点赞「法院台阶」：如果从信息流选，就**在原帖上原地**点赞；心形填红并弹跳（1→1.32→0.92→1），赞数 142→143。如果是从主页选的，先 push 进帖子页再点赞。
- 误触 2023 马克杯：放大进入，中央弹出 ♥，底栏心形填红，赞数 85；650ms 后取消，心形缩回、赞数回到 84；两次操作各配一声 `ios_tap`。
- @zoey.w 主页：补了 `Posts 214 / Followers 3,862 / Following 511` 数据栏。进页先停在头部，700ms 后平滑滚到 2023 那张图（不阻塞选择）。因此 `scrollEnd` 的自动贴底名单里去掉了 `.ch-archive`，这个类只有这一页在用。
- 领英推荐人脉：补全真实职位副标题。点 Connect 时逐个切成「已关注 / 待通过」，按钮做 0.86→1.08→1 的回弹，并播 `ios_tap`。访客提示上浮并播 `ios_notif`，Premium 付费墙从下方滑入。

### 1.7 契约核验（全部通过）

- `button()` / `next()` / `choice()` 三个辅助函数逐字未改，所有可点按钮都保留 `sl-hotspot-active`、`data-ch1`、`data-screenlife-next` 或 `data-screenlife-choice="0|1|2"`。
- `...CH1_2_VIEWS` 合并导出不变，`renderCh1ScreenlifeView(ctx)` 签名不变。
- 用 Node 正则把新旧文件里的剧情相关调用逐条抽出比对，**内容完全一致，顺序也一致**：`onSceneShift` 6 处、`onEffect` 4 处、`recordChat` 5 处、`ui.music` 8 处、`ui.voiceover` 7 处、`speakCall/speakFt` 13 处、`record(who…)` 3 处、21 个配音 clip ID。
- 所有分支实际写入的 `onEffect` 值与旧版一致：`parentsKnowLayoff` 真话/隐瞒/未接、`ego ±5`、`zoeyInsLike` none / recent / accidental_2023 及对应的 `zoey` 值。

---

## 2. 验证方式

- 运行 `node --check web/ui/screenlife-ch1-views.mjs`，零错误。
- 在仓库外（`/tmp/ch1-harness/`）写了一个临时测试架：静态服务器托管仓库的 `web/`，用 headless Chrome（CDP，和 `tests/e2e-phone-ui-layout.test.mjs` 同样的启动方式）加载一个模拟手机外壳，真实调用 `renderCh1ScreenlifeView`，自动点击按钮，用 MutationObserver 记录卡片插入时刻并截图。仓库里**没有留下任何测试文件**。
- 结果：**19 个场景全部 PASS，页面报错 0 条**。
  - 1-1 全部分支：s3 主路径、老妈+图片、Slack/日历/领英/阿杰/下拉刷新；s5 真话、隐瞒、未接，以及提前点击；s6 正常速度和跳过模式；s7 冷静、反驳；s9 只看、信息流点赞、主页点赞、误触。
  - Astra 当前版本的 1-2 全部 6 个视图，跑在新的 `mount()` 上。
- 截图逐张检查过：主屏 SVG 图标、微信头像行、Face ID、股权卡和时间轴、作废印章、CarPlay 横幅和来电脉冲、免提声波、收件箱逐封落地、Workday 翻牌、邀请高亮、IDE 代码板、陌生号码草稿、IG 信息流和主页、领英 Connect。
- 现有 e2e 测试只覆盖 `sl_1_1_layoff_car`（内置步骤），不会进入这些 custom view，所以本次改动不影响 `tests/`。

---

## 3. 需要总控合并的改进建议（按文件）

优先级：P0 = 直接影响用户反馈的问题；P1 = 明显的动效、节奏或一致性问题；P2 = 打磨。

### 3.1 `web/ui/phone-screenlife.mjs`

**P0 · 跳过模式一旦打开，要到下一个 step 才关闭**

- 位置：`:480-487`（`advance()` 里 `fast = true`）、`:1608`（只在每个 step 开头复位）、`customCh1View` 传给视图的 ctx 在 `:1486-1505`。
- 影响：一个 custom view 就是一个 step，覆盖整场手机戏。任何一次点击空白处、frame 或「推进」按钮，都会让这场戏剩下的所有 beat 归零。具体表现有三处：拒信同帧落地；车载通话语音互相截断；1-2 里 Danny 的八卦、老爸求救等连发消息瞬间刷屏。
- 内置步骤为什么没这个问题：`receive()` 每条消息都会复位，见 `:762`、`:770`。
- 建议补丁（1 行），在 `customCh1View` 传给 `renderCh1ScreenlifeView` 的对象里加上：
  ```js
  resetSkip: () => { fast = false; },
  ```
  本文件的 `ui.input()` 已经在每次采纳点击时调用 `ctx.resetSkip?.()`，合并后立即生效：「点一下只跳过到下一个选择」，而不是「跳过到这场戏结束」。

**P1 · 打开会话时，所有历史气泡一起重播入场动画**

- 位置：`thread()` `:634-683` 里每次重建都走 `showPage()`（`:546` `layer.innerHTML = html`），再对全部历史调用 `bubble(ev)`（`:676-683`）；而 `.sl-bubble` 自带 `animation:sl-rise`（`:67`）。
- 触发场景：`banner()` 收尾时的 `thread(who,'')`（`:1032`）、图片预览替换（`:745`）都会整段重建。
- 建议：历史气泡加 `sl-static`，比如 `bubble(ev, { static: true })` 在元素上加类；CSS 加 `#slStageLayer .sl-static{animation:none}`。只有 `record()` 新收到的气泡才播 `sl-rise`。

**P1 · 页面之间是硬切**

- 位置：`showPage()` `:540-550`。`.sl-page` 自带 `sl-rise`（`:39`），但 `.sl-thread` 和 `.sl-lock` 没有入场，切会话时是直接硬切。
- 建议：在 `showPage(name, html)` 末尾按照「主屏 → App = 缩放」「列表 → 会话 = push」做 WAAPI 过渡，可以直接照搬本文件的 `PAGE_MOTION` 参数。

**P2 · 几处细节**

- `banner()` `:1010-1033`：横幅入场有 `sl-drop`（`.sl-notice`，`:51`），但点完是 `b.remove()` 瞬间消失。建议先上滑淡出：`translateY(-110%)`，180ms，再 remove。
- `typing()` 与 `receive()` `:750-771`：先移除三点气泡、再插入消息，消息列表高度会跳一下。建议让三点气泡原地变成消息气泡，或者把两步包进 FLIP。
- `choose()` `:792-811`：选完后 `actions.textContent=''` 让选项瞬间清空。建议先给选项做 120ms 淡出再清空。
- `edit()` `:772-791`：跳过模式下整段文字瞬间写满，可以接受；但建议统一改用限频的 `ios_key`。

### 3.2 `web/ui/phone.mjs`

**P1 · 逐条揭示会话时，每条消息都整页重建，而且新气泡没有入场动画**

- 位置：揭示循环 `:1260-1295` 每拍调用 `render()`；`render()` 在 `:2129` 用 `vp.innerHTML = …` 重建整个视口；打字指示切换（`typingNow`）也会重建一次。
- `renderThread()` 揭示初始消息时走 `pushIn(text)`，在 `:1960` 和 `:1982` 附近，**没有带 `fresh`**。所以新揭示的气泡不会触发 `.im-row.fresh` 的 `bbl-rise`（`career.css:1064`），是直接出现的。
- 建议（低风险）：给本次新揭示的那一条打上标记，例如 `pushIn(text, { fresh: initialCursor === initialRevealed - 1 && revealingThreadKey === key })`。
- 建议（长期）：会话页改成只追加 DOM，参照 `ui.append` 加 WAAPI 的做法，避免图片气泡每拍重新解码而闪一下。

**P2 · 几处 `requestAnimationFrame` 没有判空**

- 位置：`:686`、`:989`、`:1221`、`:1627`、`:2161`、`:2319`。浏览器里没问题，但如果以后要在 Node Mock 里测试 `phone.mjs`，建议统一写成 `globalThis.requestAnimationFrame?.(…)`。

### 3.3 `web/ui/screenlife-ch1-2-views.mjs`（Astra 进行中）

**P1 · 微信双窗口来回切换时，全部历史消息一起重播**

- 位置：`balconyThreads` 中切 `tabsMarkup('mom'/'dad')` 时，用 `chatPage(…momLog.join(''))` 整段重绘（快照 `:300-350`）。而 CSS `.ch-msg-row` 自带 `ch-msg-in` 动画，见 §3.4-P0。
- 建议：历史行渲染时加 `style="animation:none"` 或 `.ch-static`（本文件 `mailCard({fresh:false})` 是同样做法），只让新到的消息入场。

**P1 · 打字节奏和发送动效**

- 位置：`sendDraft` 快照 `:50-66`。不管句子多长都切成 7 段上屏，长句会一卡一卡地出现，每段配一声 `ios_key`。
- 建议：改为逐字输入，并用 `ui.sfx('ios_key')` 防止叠音；输入框加 `ch-composer-focus` / `ch-has-text`；发送后用 `ui.motion(row, …)` 让气泡从输入框弹起。可直接复用本文件 `typeDraft` / `sendReply` 的写法。

**P1 · 跳过模式下连发消息会塌缩**

- 位置：`dannyGossip`（`:156`）、`teapotShock`（`:271`）、`dadPleas`（`:310`）、`zhouLines`（`:468`）、`loanPleas`（`:1018`）。
- 建议：消息之间的 `ui.beat(280~320)` 换成 `ui.hold(300, 220)`，保证即使玩家点了跳过，仍然一条一条出现。

**P1 · 金额应读游戏实时值（用户的既定口径）**

- 位置：备忘录里写死了 `+$3,800.00`（快照 `:492`）和 `可用净牌本：$13,200.00`（`:1112`）。
- 建议：改为从 `ui.career.bankroll` 计算，例如 `$${Number(ui.career?.bankroll ?? 0).toLocaleString('en-US')}.00`，或者用 `preLoanBal - 3000`。否则玩家实际牌本和备忘录对不上。

**P2 · 同一会话原地重绘也在播 push**

- 位置：`chatPage` 默认带 `ch-anim-push`，同一个会话原地重绘（例如 `while (alibiPick === 'tab-dad')` 循环）也会再播一次 push。
- 建议：这种情况传 `motion=''`，交给引擎自动推断为 `refresh`（140ms 淡入）。

### 3.4 `web/css/screenlife-ch1.css`（Astra 进行中）

**P0 · `.ch-msg-row` 默认带入场动画**

- 位置：`:124` `.ch-msg-row{animation:ch-msg-in .24s both}`。
- 影响：任何整页重绘都会让全部历史气泡一起入场，和「拒信一股脑」是同一种问题。
- 建议：去掉默认动画，新消息的入场交给引擎（本文件 `bubbleIn` 已做 WAAPI）。或者至少加一个退出开关：`#slStageLayer .ch-static{animation:none!important}`。

**P1 · `#slStageLayer .ch-notice{animation:ch-drop .26s both}`**

- 位置：`:214`。邮件卡片继承了这条动画，静态重绘时同样会整列重播。本文件目前靠行内 `animation:none` 规避。
- 建议：把动画挪到 `.ch-notice.ch-enter` 上，或者直接删掉（WAAPI 已负责入场）。

**P1 · `#slStageLayer .ch-job .ch-day{…animation:ch-drop .25s both}`**

- 位置：`:282`。现在倒计时胶囊是原地更新，这条动画只会在每次切页时多闪一下，建议删除。
- 同时建议加上紧迫感配色：
  ```css
  background:color-mix(in srgb,#e3e7ea,#f3c9c4 calc(var(--ch-urgency,0)*100%))
  ```

**P1 · 旧 `.ch-invite` 规则会把邀请卡染成深蓝色块**

- 位置：`:288-289`（`background:#175488; color:white; padding:0 10px`），会和 `.ch-mail-card.ch-invite` 冲突。本文件目前用行内样式 `background:#eef5ff; margin:0; border-radius:0` 覆盖。
- 建议：
  - 改为 `#slStageLayer .ch-mail-card.ch-invite{background:#eef5ff}`；
  - 旧规则收窄成 `.ch-invite:not(.ch-mail-card)`；
  - 补上 `.ch-invite-chip` 的样式，见 §4。

**P1 · `.ch-anim-*` 时长与任务规格不一致**

- 位置：`:562-566`。CSS 时长是 .34 / .29 / .26 / .32 / .22s，任务规格是 open 240ms、push 230ms、pop 230ms。
- 引擎检测到 CSS 关键帧后会让 CSS 接管 body。建议把时长对齐到规格，并补上 `ch-anim-home`、`ch-anim-zoom`、`ch-anim-refresh` 三个关键帧（不补的话，WAAPI 兜底也能正常工作）。

**P2 · 其他**

- `.ch-faceid` 虚线框（`:269`、`:392`）在 1-1 已不使用，现在用的是 `.ch-faceid-scan` 加 SVG。建议补一个 `.ch-faceid-ok` 成功态配色。
- CarPlay 播放卡里的 `.ch-wave` 是字符拼出来的波形，在新 CSS 下几乎是平的（实测截图可见）。建议改用 SVG 柱状条，参照本文件 `voiceWave` 加 `animateVoiceWave` 的写法。
- 建议加 `.ch-car-dock i.on{box-shadow:0 0 0 2px #ffffff66}` 标出当前 App。
- `prefers-reduced-motion` 段（`:584-589`）只管得到 CSS 动画；WAAPI 已由引擎自己判断，无需改动。

---

## 4. CSS 合并补丁（可直接粘到 `screenlife-ch1.css` 末尾）

下面这些类目前**只靠 JS 里的零特异性兜底**在撑，`screenlife-ch1.css` 还没有对应规则。合并后可以删除 `screenlife-ch1-views.mjs` 里 `FALLBACK_CSS` 的对应行，删光的话可以把注入整段去掉。`.ch-msg-row`、`.ch-typing*`、`.ch-ig-head/.ch-ig-bar/.ch-ig-avatar`、`.ch-status-pill` 这些 Astra 已经有了，不在下表里。

```css
/* Ops5.5 · 1-1 新增结构（由 screenlife-ch1-views.mjs 产出） */
#slStageLayer .ch-composer-send{display:grid;place-items:center;width:26px;height:26px;border-radius:50%;background:#c4c9cf;color:#fff;transition:background .15s}
#slStageLayer .ch-composer.ch-has-text .ch-composer-send{background:#1f7cf2}
#slStageLayer .ch-composer.ch-composer-focus .ch-draft{border-color:#5aa7ff;box-shadow:0 0 0 3px #5aa7ff2e}
#slStageLayer .ch-mail-toast{display:grid;grid-template-columns:26px minmax(0,1fr);gap:9px;align-items:center;font-size:12px;line-height:1.3}
#slStageLayer .ch-mail-toast-text>header{display:flex;justify-content:space-between;font-size:10px;color:#6b7280}
#slStageLayer .ch-mail-toast-text>:is(strong,span){display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#slStageLayer .ch-mail-toast.ch-toast-invite{box-shadow:0 0 0 2px #3d8bff,0 10px 26px #00000036}
#slStageLayer .ch-mail-meta{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:2px 0 10px}
#slStageLayer .ch-mail-search{display:flex;align-items:center;gap:6px;padding:7px 10px;border-radius:10px;background:#e7e9ed;color:#8a9099;font-size:12px;margin-bottom:10px}
#slStageLayer .ch-mail-card header b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
#slStageLayer .ch-mail-preview{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
#slStageLayer .ch-mail-card.ch-invite{background:#eef5ff;margin:0;border-radius:0}
#slStageLayer .ch-invite-chip{flex:none;font-style:normal;font-size:10px;font-weight:650;color:#fff;background:#1f7cf2;border-radius:8px;padding:1px 6px}
#slStageLayer .ch-mail-avatar{display:grid;place-items:center;width:34px;height:34px;border-radius:50%;background:#8e99a6;color:#fff;font:600 13px/1 -apple-system,system-ui,sans-serif}
#slStageLayer .ch-mail-open{display:grid;grid-template-columns:34px minmax(0,1fr) auto;gap:9px;align-items:center}
#slStageLayer .ch-mail-open small{display:block}
#slStageLayer .ch-mail-open time{flex:none;font-size:10px;color:#8a9099}
#slStageLayer .ch-wd-role small{display:block}
#slStageLayer .ch-ig-more{margin-left:auto;font-style:normal;letter-spacing:1px}
#slStageLayer .ch-ig-post>:is(p,small,button){margin-inline:12px}
#slStageLayer .ch-ig-post>img{display:block;width:100%;height:auto;aspect-ratio:4/3;object-fit:cover}
#slStageLayer .ch-ig-avatar.ch-ig-avatar-lg{width:66px;height:66px;font-size:24px}
#slStageLayer .ch-ig-profile{display:flex;align-items:center;gap:14px;padding:4px 12px 0}
#slStageLayer .ch-ig-stats{flex:1;display:grid;grid-template-columns:repeat(3,1fr);text-align:center}
#slStageLayer .ch-ig-stats b{display:block;font-size:15px;font-variant-numeric:tabular-nums}
#slStageLayer .ch-follow-who{flex:1;min-width:0;padding:4px 0}
#slStageLayer .ch-follow-who small{display:block}
#slStageLayer .ch-broker-card{padding:12px 14px;border-radius:14px;background:#fff;box-shadow:0 2px 10px #14282314}
#slStageLayer .ch-broker-card header{display:flex;align-items:baseline;gap:8px}
#slStageLayer .ch-ticker{padding:1px 6px;border-radius:5px;background:#233e3a;color:#fff;font:700 11px/1.4 ui-monospace,monospace}
#slStageLayer .ch-vest-track{list-style:none;margin:12px 0 4px;padding:0 0 0 14px;border-left:2px solid #c9d3cf}
#slStageLayer .ch-vest-track li{position:relative;padding:3px 0 8px 6px}
#slStageLayer .ch-vest-track li::before{content:"";position:absolute;left:-20px;top:7px;width:10px;height:10px;border-radius:50%;background:#c9d3cf}
#slStageLayer .ch-vest-track li.done::before{background:#27685a}
#slStageLayer .ch-vest-track li.cut::before{background:#b4483b}
#slStageLayer .ch-vest-track small{display:block}
#slStageLayer .ch-faceid-scan{display:grid;place-items:center;margin:15% auto 10px;color:#367f6d}
#slStageLayer .ch-car-banner{display:flex;gap:8px;align-items:flex-start}
#slStageLayer .ch-ide-tabs{display:flex;align-items:center;gap:6px;margin-bottom:3px}
#slStageLayer .ch-ide-tab{padding:2px 7px;border-radius:5px 5px 0 0;color:#8b97a3;font:10px/1.4 ui-monospace,monospace}
#slStageLayer .ch-ide-tab.on{background:#1c2327;color:#e6edf3}
#slStageLayer .ch-ide-tabs small{margin-left:auto}
#slStageLayer .ch-unknown-sender{display:block;text-align:center;margin:-4px 0 8px}
/* 建议同步删除/收窄的旧规则见 §3.4：.ch-msg-row 默认动画、.ch-notice/.ch-job .ch-day 的 ch-drop、旧 .ch-invite */
```

另外有三处**结构性的行内样式**是刻意保留的，合并 CSS 后也不建议删：

1. 导航栏里横幅槽的绝对定位（`TOAST_SLOT`）；
2. 收件箱里倒计时胶囊和计数的 `margin:0`，用来抵消 `.ch-job .ch-day` 的下边距，让两者在一行里对齐；
3. IG 配文的 `margin-inline:12px`。游戏全局的 `p{margin:0}` 会覆盖任何零特异性兜底，所以必须写成行内。

---

## 5. 已知限制

- 宿主的 `resetSkip` 还没合并（§3.1-P0）。合并之前，玩家在 1-1 的其他 beat 上点屏，仍会让当场剩下的 beat 归零。拒信级联（`hold` 兜底）和车载「收到」按钮（`tapOrWait`）已经单独处理。
- `screenlife-icons.mjs`（Astra）已经提供 `appIcon` / `uiIcon` / `contactAvatar`。按本任务要求，1-1 的图标自带在本文件里。两边的 SVG 都挂 `ch-app-mark` / `ch-symbol` 类，Astra 的 CSS 尺寸规则对两边都生效。等 Astra 的 API 稳定后，总控可以把本文件的 `MARKS` 换成 `appIcon()`，实现 1-1 和 1-2 共用一套图标。
- 按任务要求没有运行 `node build.mjs` 和打包脚本；`tests/run.mjs` 的现有用例不覆盖这些 custom view。
