# Ops5.5 · Ch1 phone interactions, round 2 (1-1 & 1-2)

Files touched: `web/ui/screenlife-ch1-views.mjs`, `web/ui/screenlife-ch1-2-views.mjs`,
`web/css/screenlife-ch1.css`, `web/ui/phone-screenlife.mjs`.

## 1. 高光标注 + 按下去 (every hand-tapped phone button)

**Annotation hierarchy** (`screenlife-ch1.css`, "高光标注" block; player pages in `phone-screenlife.mjs` `styles`)
- **Primary forward tap** (`[data-screenlife-next]`, `.ch-cue-target`): 2px gold/amber rim, an inner
  highlight line, a breathing amber halo with a faint cyan aura (`ch-cue-breathe`), and a slow diagonal
  edge sheen (`::after`, `ch-cue-sheen`). App tiles get the same ring on the icon, a 2.5px float
  (`ch-cue-float`), and a lit label.
- **Every other live tap** (choices, thread rows, carousel pills, rule cards, memo pill, the Xianyu card, unvisited
  app tiles): a crisp cyan rim, with no motion. Unvisited hub apps also get the iOS blue "new" dot.
- Theme-aware: dark themes use a bright gold ring, and light themes (`ch-paper/ch-wechat/ch-equity/ch-fedex/
  ch-notes-warm`) switch to a deeper amber so the ring still reads on white.
- Two inherited styles were fighting this: `phone-apps.css` pulses *every* `.sl-hotspot-active`, and
  `style.css` dims every `button:disabled` to .38. Chapter 1 now cancels the generic pulse, and the current
  tab of a segmented control (`[aria-current]`) stays at full opacity.

**Physical press**
- `screenlife-ch1-views.mjs` `mount()`: on `pointerdown` the button sinks immediately. On `click` the press is
  committed: `ios_tap` plays, `.ch-is-pressed` is applied (`translateY(2.5px) scale(.935)`, collapsed shadow,
  `inset 0 2px 5px rgba(0,0,0,.38)`, contact flash ring), or `.ch-icon-pressed` for app icons (`scale(.90)`).
  The button holds for **125ms**, springs back during the last 25ms, and only then is the id handed to `ui.input()`.
  A `pressing` lock swallows double taps. App icons stay down through the launch, like iOS.
- `phone-screenlife.mjs` `advance()` → `pressAndWake()`: the same 125ms `.sl-is-pressed` hold before
  `wake()`. A stale ticket (stop/new wait) is never woken.
- **Test guard**: the hold only applies when `document.defaultView.requestAnimationFrame` exists and reduced
  motion is off. In a Node mock DOM it resolves synchronously with no timers.
- The `ui.sound` proxy drops a view's own `ios_tap` within 320ms of the physical tap, so there are no double clicks.

## 2. 1-1 S3 · mandatory full-app gate

`REQUIRED_HUB_KEYS = msg_ajie, wx_danny, wx_mom, slack, equity, calendar, linkedin`.
- The home screen has no lock button until all 7 are done. Until then a progress capsule shows
  `主屏待确认 n / 6 · 先看完未读短信与手机里的应用` (with an unread line and a meter). Done tiles dim; todo
  tiles keep their badges, the blue dot and a rim.
- `data-screenlife-next` moves deterministically: messages → wechat → slack → equity → calendar →
  linkedin → `所有消息都看完了，按侧边键把手机关了`.
- WeChat list cue: Danny → 老妈 → exit. After one WeChat reply the footer routes back to the list (`老妈还在等你回`).
- Equity batch: `胸口发闷，退回主屏幕` until everything is done, then `所有应用都看过了，按侧边键锁屏`.
  Every terminal page uses the same rule, and `lock` is refused unless all 7 are done.
- Thread-list avatars now use `renderMsgAvatar` (`contactAvatar` portraits for Danny/老妈, iOS monogram for
  阿杰), with unread count badges. Note: `contactAvatar` takes a single argument, so size comes from CSS (38px).
- Clock ticks one minute per reply (Ajie 17:49 → Danny 17:50, matching the S4 seed → Mom 17:51).

## 3. Instagram 本人照片 (1-1 S9)

- @kevin.infra: the real `ig_kevin_openai_lobby.jpg` onboarding photo (4:5) with an `OpenAI · Infrastructure`
  tag, plus a face-crop avatar cut from the same photo (watched-story grey ring).
- @zoey.w: `ig_zoey_avatar.jpg` with the IG story ring in post headers and the profile header.
- Courthouse post: an interactive 3-photo carousel (`steps → newsroom → zoey_courthouse_coffee`) with a `1/3`
  counter, prev/next pills, dots in the action bar, and swipe support. Browsing is never the decision.
- Profile grid in the specified 9-photo order (tile #9 `ig_zoey_usc_hoodie_2023.jpg` = `2023 · USC 图书馆`, which is
  the accidental-like button), plus three story highlights.
- `accidental_2023` now lands the double-tap heart on the hoodie portrait (red USC mug in frame, `1/2` memory).

## 4. 1-2 S7 · ledger removed

The SVG curve and 3-week entry loop are gone (and their CSS). The view opens at **01:52** on
`Chase · 牌本资金袋`: a $16,200 total card, a Commerce cage cash-out slip ($12,000 = 120 × $100), and a kraft
cash envelope plus Chase checking ($4,200) summing to $16,200. Tapping `核对现钞封条，锁进扶手箱暗格` folds the
flap shut, stamps `已封存 · 扶手箱暗格`, sets `bankroll = max(bankroll, 16200)`, and applies `rep +8`. Then
`驱车回到阿罕布拉二楼阳台（02:18 AM） →` leads into the untouched 02:18 loan plea → 02:26 Zelle (−$3,000 →
$13,200) → 02:34 Justinian plan.
Note: the loan is booked through the existing `onEffect({ dannyDebt: 3000 })`. There is no `career.dannyLoan`
field anywhere in the codebase, so none was added.
`web/core/story/screenlife.mjs` (not mine) still describes this step as a "曲线" in `title` / `navTitle` /
`fallbackSummary`.

## 5. Story micro-interactions

| Where | Interaction |
|---|---|
| 1-1 S3 信息 · 阿杰 | Two numb replies (`一上午坐在 B4 车里没缓过来 刚到家` / `整个组连根拔了`). Ajie answers with a branch opener, then `你 H-1B 那 60 天倒计时千万盯紧` / `有内推表我第一时间发你`. |
| 1-1 S3 日历 | The corp calendar syncs out live: 10:30 Standup, 14:00 1:1, and 16:00 Q1 Promo Packet Review are struck one by one (`Organizer cancelled · Access revoked`), with key-tick haptics, until `今天没有剩余日程`. |
| 1-1 S3 领英 | Previewing the green #OPENTOWORK frame on the `J` avatar lights up `Mark Miller、Kevin 等 4 位前同事在线`. The only way out is `算了，先摘掉绿圈…`, which animates the frame off. |
| 1-1 S7 Gmail | The 16:18 rejection is filed instead of just closed: `归档进「Rejected」文件夹`. The mail swipes off, the label ticks 43 → 44, and a snackbar confirms. |
| 1-2 S2 老陈头 | Dad forwards the 闲鱼 share card (¥2,800, matching Mom's "两千八"). Tapping it opens the item sheet: 已卖出, 浏览 49 · 想要 2, 北京 · 朝阳, and `老伴不知情，同城自提优先`. |
| 1-2 S4 PokerAtlas | Cash ⇄ Tournaments is a real segmented control, with an optional `＋ 加入 $400 深筹赛参赛备忘` toggle. Rule cards are now tappable in any order; the footer cue always points at the first unchecked card. |

All optional taps are free of `data-screenlife-next`, and the forward path is unchanged for the e2e bot.

## Verification

- `node --check` passes on all three modules.
- Real-Chrome drive of `sl_1_1_s3_home_apps` (bot path): 22 taps covering all 7 milestones, then lock. No page errors.
- `e2e-phone-ui-layout` T4 career drive through the whole 1-1 chain: **25.6s of the 34s budget**
  (baseline 20.9s). Any more *mandatory* taps added to 1-1 will eat into this.
