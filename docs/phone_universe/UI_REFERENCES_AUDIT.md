# Chapter 1-1 & 1-2 Phone & App UI References Audit (`docs/phone_universe/UI_REFERENCES_AUDIT.md`)

> **Scope**: Real-world iOS 18 & App UI reference audit for Milestone M2 / M3 (Requirement R2, Acceptance Criteria §1).
> Covers system chrome (Status Bar, Dynamic Island, Lock Screen, Sleep Focus, Notification Banners), Apple Messages (iMessage & SMS), Chase Mobile (Total Checking & Zelle Confirmation), Instagram (Feed, Profile, Story Highlights, Live, `User not found`), and Apple FaceTime (Incoming, Active Call, PiP, Sleep Focus DND), along with codebase mismatch locations and the file-to-spec implementation matrix.

---

## §1 Online Real-World Sources Registry

Consulted via `search_web` on 2026-11-30 prior to modifying UI/CSS code:

| Domain | Topic | Reference URL |
|---|---|---|
| Apple HIG / iMore / Infinum / AppStoreGuidelines (`apple.com`, `imore.com`, `infinum.com`, `appstoreguidelines.com`) | iOS 18 Status Bar, Dynamic Island, Lock Screen, Live Activities & Notification Banners | https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQH8ajqBZDb8awgW_3o0Ei4Qx_vXonIMQxvh0DdqLcPFBuX57uOtqrLW-JOnMf9A-K4pUBEd3oRvdzNuTPTlQHH1kBu21eHY3oY36H2FbYHlL1eAaHo9SJim6H3GOwPmxJ6IdeMpVfhu31hAUnTl8I--LvYSOf2mTr4RIHwhAuAy |
| Apple HIG / Infinum | iOS 18 Dynamic Island & Safe Area Geometry | https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQHC5f372YNyBRzGO5VBfTIDelQiyu4I5eigk6msUA0Zc4OrRQ_UlSrX3fO25e1w5en0loInKSdo6iPuKq5OXkYJgfwLAPeY11gOSli0jEOl7SdAWmnUcER8zkwUA6GpcbkY7pTtO2UULStjzoQEdSAUkrPe92UT19Q6-pps4LPo5KheDw== |
| Apple HIG / AppStoreGuidelines | iOS 18 Lock Screen & Transient Banners | https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQHqzpToJhIa-cdgSXrnP_BdQa_2vKcEcyTdeAQjQW7ump6gEqzyUKnmFZFqnzBecgDoEDD0-9vSRi5H02qWIuXLrm9zCTnWOTStu-qvKD693v57QscCaIlBAthbcHrgViUTQGueOne_-YeBBegEIvz8xKgCI_gmu6FldavnWafT4S8= |
| Apple Support / iOS 18 (`apple.com`, `reddit.com`) | Sleep Focus Lock Screen Dimming & Control Center Pill | https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQEJO-ygJShz6MCuFVgA5d1uAAuuZ9AdrRX4Qi5zH4ovmKRlKwVU05ZSz-Ki3H0XazS0guLh3L08OS2i17gQPZmp6a08z-hdV63IIuDHNLllXCsoyYBoKIGbWJSi2Whm1-yCHaYe |
| Apple Support / iOS 18 (`apple.com`, `reddit.com`) | iOS 18 Messages Share Focus Status (`"Notifications Silenced"` footer above composer) | https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQFRW19aMYml6j1J5VC-LbCHWlfJqe92t1PRELcLIQpNBkCmNntIpLKWP9X43vhwQ_ow-dKkmKbY4IEI6p_4GXLFxaO3dEdrPt9czztLYhy9lrPRogxJRDAbt1np74WGlV6bW3ZP-3vKCFNdIJkj9PzIaUZlyzfMyGd4-ykNbQJdlI18nrsLLA9P |
| Apple Support / MacRumors / Gizmodo / LaptopMag (`apple.com`, `macrumors.com`, `gizmodo.com`, `laptopmag.com`) | Apple Messages iMessage/SMS, Bubble Tails, Grouping & Composer Send `↑` | https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQEPDMs-wgWEuhdSBdLSU_0LzNpqwG8yxe9xHXN4Tf4aPR8H6Gt1zflRXnK9EmFk28Fb_R242PlVhFr2gESxn8Iqt5yGshcvuZrpxsRDln9stWHbuJiQ0TqwwpCyFybXIjiLDIzjNKDIXF75n4Y2nClB2qnJRZ73V-5yNFLcJM3iHjL3sVSDm1tOCWlV8P12se9hkLRGTfU= |
| MacRumors / Apple Messages | Messages Timestamps, Typing Indicator & Read Receipts | https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQGgBYpVRZU6CcSyi1r4Fi57pqIwDqmH65EX9wLLkhFxZVgbqng_sLm7yEISj1AGNQ1n_z2KNI9bRDs6WXv3ofB9fO3jsTtDOtENznTWnQxhrl1_spKJHIWLxQ5BOr0FZ1Ix9g0RoA== |
| Gizmodo / LaptopMag | iOS 18 RCS/SMS Green vs iMessage Blue Composer | https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQFwA4uJv-oOZUZwyKHNh-GpdoEcJpt4wqEyKx6J3-wjTsSRhpuCENGmsyMR9glpz3SmJ848DFDE9bClDBQ49TvupYY4VXYNA0V6MhBkdXOOWilOCFTVTM62c0p6RLbcCRoJAGrjxnXX0iSAIInsylL1mDER3BE76UBmlmSt4PLikoN5r7OMO5RdbOEd2DA= |
| Chase Mobile / DesignRush / PrattSI (`chase.com`, `designrush.com`, `prattsi.org`) | Chase Total Checking Summary, Available vs Current & Zelle Confirmation UI | https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQFqpzS31-wfnGr0BEInmXr9xAB3SViqkmtdG4iF8jiawLH8sGaDDKOfs4-tyMErqi-jtrpg13IaJWBj6AMmgHHe5Fz3VJJhlkoLf6YkZcoaqwEu6X78aEmiAyhAig8UcjbcOomYXs9LJFoDEvPdaQ== |
| Chase Mobile / ImageToTable (`imagetotable.ai`, `prattsi.org`) | Chase Account Activity Date Grouping & White/Blue Palette (`#005EB8` / `#117ACA`) | https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQGok93ibFLsNd05LzQNWxXtzJwKc642z_4MURQ_pzvuc79Iq9itb0l2gpTgo_AaaNBvPHdyWpQAF08fYgxnfkrpWrCom_PrdScrIGUnIp-EkKZKQCvSZyow8Wy8AWpq7qs4CZPRGU4ivvzQUljuzhExgiUbDqi0 |
| Chase / Reddit (`reddit.com`) | Chase Zelle Confirmation Screen Details (`You sent`, `To`, `From ...4092`, `Confirmation #`, `Done`) | https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQHO7MM-_tonV42tTn2G6Ynngn2TMVYy6yPqjowND_yfgtD1xMKIqQzjWyK6xqu_s5DAnR2VK_dZSfcOY3DurxuPO0-JV9YJ4CTS5rSPrC078HXR3vivPkX7Vag13-OV_sJullnJ25xVAbRpwE9u6hJdpPDZ_nUAT9JKUH0l-juS |
| SlidyCreator / Business Insider (`slidycreator.com`, `businessinsider.com`) | Instagram iOS Layout: Feed, 3-Col Profile, Story Highlights, Live HUD & `User not found` | https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQGZxGoH3y6K3yjvu4G2QsscO3LR0uxjpxOuS5dqsb4HHAPK-0cYUcT-GLOpOCUvBNuBKeO-IuyuFcqsAU-7ixcqP7AQmgw7CxjGdAjI7tfJizszimZKJ3tGv8H81J3fFNO-VQk2d9FSY7Sgy_oMEqnTrUuUw-o= |
| SlidyCreator | Instagram Carousel Dots, Bookmark Icon & Story Progress Bars | https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQGonupiOKXBwPEdhbyJKKGBRR022zJnjxWAVIh5SNu3WUWo2QJsE2t20HyaLZxSGEB63RXjQJ1EpUHMGj3LF8Sikwaa0R1uBBcVMGmOL3Xu5qkjzQYxtYrorrRx-LTmYdOjlPFrAhD5zLxZPu3wuiWvjhOm9tzRaMg= |
| Apple Support (`apple.com`, `youtube.com`) | Apple FaceTime iOS 18: Compact Incoming Banner, Active Controls Capsule & PiP Self-View | https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQFu8y0mP_8lQoJ2HqZ_ablWVMhn5b9UDXMi503eutRUx109d2INVzshn2GKysenTlp2OlcfhwN5dgib_HeFEDf3kawK8rAWzPlErdBHumed4dUgteDxhbLI6f6KBtGwZLSyvLqBAgiZ2L2VZ77tYMudZuxzyIOzTwYfsQNlXTA-PZatgORR7EiN-d0en4g= |
| Apple FaceTime Guide | FaceTime PiP Corner Geometry & Subtitle Clearance | https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQE00DcYnWhbZpdJ1DixvYB4XKTn0zctExtu988C4w-fgt6ZybZK381SIbIipT1S5_nZByHvAOdAyB04mZ1KewxCP2Wd9N5W59ok9PGq-dWISnYVAaraGmZnvZffdwann4e9c-gQCkrES9NLOFV065EoycnQVFBktXk= |

---

## §2 Domain-by-Domain Audit & Target Specifications

### 2.1 iOS 18 System Chrome: Status Bar, Dynamic Island, Lock Screen, Focus & Banners
- **Real-World Spec**:
  1. **Single Clock on Lock Screen**: On iOS Lock Screens, the top-left status bar (`#iosSbLeft`) displays the cellular carrier (`AT&T`), never a second clock directly above the large Lock Screen clock. Home indicator (`#iosHomeBar`) remains visible on Lock Screen and only hides when the display turns completely off (`.ch-locked`).
  2. **Sleep Focus Chrome**: When Sleep Focus is active, the Lock Screen dims/tints and shows a compact Focus pill (`🌙 睡眠专注模式`) above the bottom actions, while Dynamic Island carries a compact moon glyph indicator (`.is-sleep-focus`).
  3. **Notification Banners & Slack**: Top banners show the actual originating app icon (e.g., 4-color Slack `#` pinwheel for Slack notifications, not a bank glyph) and dismiss/transition smoothly without blocking bottom CTAs or forcing redundant second clicks.
- **Codebase Mismatches Found**:
  - `web/ui/phone-screenlife.mjs:1133` (`.sl-lock`) and `web/ui/screenlife-ch1-views.mjs` / `screenlife-ch1-2-views.mjs` (`.ch-lockscreen`) left `#iosSbLeft` displaying `HH:MM`, producing dual clocks.
  - `web/ui/phone-screenlife.mjs:331-336` (`noticeMarkup`) lacked a `slack` icon branch (`screenlife.mjs:663` set `app: 'bank'` for Slack), rendering `▰` instead of Slack's mark; `banner()` (`1182-1199`) awaited `glideCursor(b)` (`360ms`) before `mirrorBtn` & `activate(b)`, causing first-click stalls, and `b.remove()` had no exit transition.
  - `web/ui/phone.mjs:1796-1820` lacked Sleep Focus Lock Screen pill & Dynamic Island indicator.
- **Target Fix Spec**:
  - Switch `#iosSbLeft` to carrier (`AT&T`) whenever `.sl-lock` or `.ch-lockscreen` is mounted (`phone-screenlife.mjs`, `screenlife-ch1-views.mjs`), matching `phone.mjs:2225`.
  - Detect Slack in `noticeMarkup()` via `app === 'slack' || /slack/i.test(title + contact)` and render crisp 4-color Slack SVG; mount `mirrorBtn` and `activate(b)` immediately in `banner()`, add `.sl-banner.sl-banner-exit` transition, and allow single-target `.sl-frame` clicks when `pending.mode === 'next'`.
  - Render `.lock-focus-pill` on Lock Screen and `.is-sleep-focus` on `#iosIsland` when Sleep Focus is active.

### 2.2 Apple Messages (iMessage & SMS)
- **Real-World Spec**:
  1. **Header & Avatars**: Thread nav header shows contact avatar (`.ios-av.hdr`), contact name, and service subtitle separated by clear whitespace (`"老妈 短信"`, `"阿杰 iMessage"`, `"Danny iMessage"`). `1-on-1` threads do **not** put an avatar beside every message bubble; only group chats show speaker labels and a trailing cluster avatar.
  2. **Bubble Grouping & Tail-on-Last-Bubble-Only**: Consecutive same-sender bubbles cluster tightly (`2–4px` gap vs `9–10px` across turns). **Only the final bubble in each cluster** renders the bottom-corner tail (`.tail` / `.ch-msg-cluster-end` / `.sl-cluster-end` / `.ic-cluster-end`).
  3. **Organic Timestamps & Read Receipts**: Centered gray time dividers appear only on session start or gaps `>= 12–15 min`, never on every 1-minute tick or hardcoded `+ 2 min` receipts. `Delivered` / `Read` status appears only under the final outgoing bubble.
  4. **Share Focus Status**: In iMessage (blue) threads when the recipient is in Sleep Focus (`Zoey`, `01:30–05:30 PT` / `04:30–08:30 ET`), a muted `.ios-focus-status` bar (`"🌙 Zoey 已开启睡眠专注模式 · 对方通知已静音"`) sits directly above the composer.
  5. **Composer Send Button (`↑`)**: Stays muted/idle when no draft is staged; turns active blue (`#007AFF`) / green (`#30B84F`) ONLY when a reply draft is staged (`.ready`), and sends on tap when the reply sheet is open.
- **Codebase Mismatches Found**:
  - `web/ui/phone.mjs:2152, 2132`, `web/ui/phone-screenlife.mjs:765, 770`, and `web/ui/screenlife-ch1-views.mjs:140` rendered per-bubble avatars in 1-on-1 threads, while `web/css/career.css:1050` hid `.ios-av.hdr`.
  - `web/css/screenlife-ch1.css:148-152` and `web/ui/phone-screenlife.mjs:77-80` drew tails on every bubble; `phone-screenlife.mjs:781` attached `.sl-delivered` to every outgoing bubble.
  - `web/ui/screenlife-ch1-views.mjs:1037, 2061` concatenated `${who}<span class="ch-nav-sub">` without spacing.
  - `web/ui/phone.mjs:2203, 2328-2338` kept `#icSend.ready` blue even when nothing was staged and did nothing when `replySheetOpen === true`; `phone.mjs:636, 1563, 2035` used static/hardcoded `+2` timestamps and 1-min dividers.
- **Target Fix Spec**:
  - Export `computeTypingMs(text, persona, opts)`, `advanceClockOrganic(clockStr, minStep, maxStep, opts)`, `clockGapMinutes(prevTimeStr, nextTimeStr)` from `phone-screenlife.mjs` and apply across `phone-screenlife.mjs` & `phone.mjs`.
  - Implement 3-state `#icSend` (`idle` -> open sheet / stage option `0` -> `.ready` -> send) while keeping `[data-opt-pick]` synchronous commit intact.
  - Show `.ios-av.hdr` in `.ios-contact-center`, remove 1-on-1 per-bubble avatars, enforce `.ch-msg-cluster-end` / `.sl-cluster-end` / `.ic-cluster-end` tail-on-last-bubble-only, add header spacing, and show `.ios-focus-status` in `Zoey` thread during Sleep Focus.

### 2.3 Chase Mobile (Total Checking & Zelle Confirmation)
- **Real-World Spec**:
  1. **Light Surface + Chase Blue (`#005EB8` / `#117ACA`)**: Clean `#F5F6F8` background and `#FFFFFF` summary cards with Chase's 4-wedge octagon logo, `CHASE TOTAL CHECKING (...4092)`, **Available balance** vs **Current balance**, quick-action pills, and date-grouped transactions.
  2. **Zelle Confirmation Screen**: White confirmation sheet (`.ch-chase-sheet` / `.ch-chase-zelle-confirm`) with prominent checkmark, `"You sent $X"`, structured `To` / `From Total Checking (...4092)` / `Confirmation #` / `Date & time` rows, and solid Chase Blue `"Done"` button.
- **Codebase Mismatches Found**:
  - `web/ui/phone-apps.mjs:455-460` rendered a single dark `.pa-debit` card without Available vs Current split, date grouping, or Chase light surface / Zelle confirmation view.
  - `web/css/screenlife-ch1.css:424-443` styled `.ch-bank` in dark navy (`#0b192e`) with purple `.ch-zelle-badge`; `web/css/career.css:1180` colored `.im-att-card.transfer.zelle` in purple gradient; `web/ui/screenlife-icons.mjs:17` used uneven opacities on Chase's octagon.
- **Target Fix Spec**:
  - Upgrade Chase 4-wedge icon (`screenlife-icons.mjs`), style `.pa-wallet.pa-chase-theme` (`phone-apps.mjs` + `phone-apps.css`), `.ch-chase-sheet` / `.ch-chase-zelle-confirm` (`screenlife-ch1.css`), and `.im-att-card.transfer.zelle` (`career.css`) in crisp White + Chase Blue (`#005EB8` / `#117ACA`), keeping `.ch-bank-dead` `$23.20` warning legible with a Chase Blue header + red alert accent.

### 2.4 Instagram iOS App (`@zoey.w`, Highlights, Live, `User not found`)
- **Real-World Spec**:
  - 3-column profile stats (`Posts / Followers / Following`), circular avatar with gradient Story ring, horizontal Story Highlights tray, `1:1`/`4:5` 3-column grid, feed action bar (`Heart`, `Comment`, `Share` left; `Bookmark` right) with carousel dots, Live HUD (`LIVE` pill + viewer count + live comments), and clean `"User not found"` unavailable state (`--` counters).
- **Codebase Mismatches Found**:
  - `web/ui/phone-apps.mjs:298-312` (`instagramProfileMarkup`) rendered `statsLine` as a flat string and omitted Story Highlights, Live HUD, carousel dots, and Bookmark icon, and had no defensive `ig_zoey_bar_2.jpg -> ig_zoey_bar_1.jpg` normalization.
- **Target Fix Spec**:
  - Upgrade `instagramProfileMarkup` (`phone-apps.mjs` + `phone-apps.css`) to render 3-column stats, Story Highlights, Live HUD badge, carousel dots, Bookmark icon, crisp `"User not found"` state, and defensive `safePhoto` mapping (`ig_zoey_bar_2.jpg` -> `ig_zoey_bar_1.jpg`).

### 2.5 Apple FaceTime iOS 18 (Incoming, Active Call, PiP, Sleep Focus)
- **Real-World Spec**:
  - Unlocked incoming call uses a compact top banner rather than obscuring the entire screen when inside another context; active call keeps bottom translucent control capsule (`.pa-controls`) + subtitles (`.pa-call-bottom`) compact so `.pa-pip` corner self-view never overlaps or crowds on narrow `334px` viewports.
  - Sleep Focus blocks outbound calls to `Zoey` during `01:30–05:30 PT` (`04:30–08:30 ET`).
- **Codebase Mismatches Found**:
  - `web/ui/phone-apps.mjs:220` checked `nyH >= 1 && nyH < 9` (`22:00–05:59 PT`) instead of `01:30–05:30 PT` (`04:30–08:30 ET`) and didn't consult `story.getChapterClockContext?.()`.
  - `web/css/phone-apps.css:156-162` allowed `.pa-call-bottom` (`max-height: 64%`) to crowd `.pa-pip` at `334px` viewport width; `phone-apps.mjs:819` always rendered full-screen `.pa-ringing`.
- **Target Fix Spec**:
  - Align `resolveNewYorkClockForZoey` to `01:30–05:30 PT` (`04:30–08:30 ET`) preferring `story.getChapterClockContext?.()`, add `.pa-ringing-compact` for in-app incoming calls (preserving `canvas.pa-ft-remote` and `[data-call]` E2E hooks), and constrain `.pa-call-bottom` (`max-height: 52%`, 3-line subtitle clamp) + `.pa-pip` (`84x118px`) for zero overlap at `334px` width.

---

## §3 File-to-Spec Implementation Matrix

| Audit Item | M2 Files | M3 Follow-On (`screenlife-ch1-2-views.mjs`, `ch1-2-nodes.mjs`) |
|---|---|---|
| Single clock on Lock Screen + Sleep Focus pill & Dynamic Island | `phone-screenlife.mjs`, `screenlife-ch1-views.mjs`, `phone.mjs`, `career.css`, `screenlife-ch1.css` | Reuse `.ch-lockscreen` + `.ch-lock-focus-pill` |
| Slack icon + zero-stall `banner_interrupt` | `phone-screenlife.mjs`, `screenlife-icons.mjs`, `screenlife-ch1-views.mjs`, `screenlife-ch1.css` | Inherits fixed `phone-screenlife.mjs` engine |
| `#icSend` 3-state machine & `.sl-send` | `phone.mjs`, `phone-screenlife.mjs`, `career.css` | Inherits fixed `#icSend` / `.sl-send` |
| Organic typing/timestamps, cluster tails & 1-on-1 avatar removal | `phone-screenlife.mjs`, `phone.mjs`, `screenlife-ch1-views.mjs`, `career.css`, `phone-apps.css`, `screenlife-ch1.css` | Call `computeTypingMs`, `advanceClockOrganic`, `clockGapMinutes` & `.ch-msg-cluster-end` |
| Header spacing (`"老妈 短信"`, `"Danny iMessage"`) | `screenlife-ch1-views.mjs`, `phone.mjs` | Apply space before `.ch-nav-sub` in `1-2` custom threads |
| Sleep Focus (`01:30–05:30 PT` / `04:30–08:30 ET`) & `.ios-focus-status` | `phone-apps.mjs`, `phone.mjs`, `career.css`, `phone-apps.css`, `screenlife-ch1.css` | Wire `Zoey` `1-2` threads & `18:08 PT` / `19:30 PT` calls |
| Chase White + Blue UI & `.ch-chase-zelle-confirm` | `phone-apps.mjs`, `screenlife-icons.mjs`, `phone-apps.css`, `screenlife-ch1.css`, `career.css` | Apply `.ch-chase-sheet` / `.ch-chase-zelle-confirm` in `1-2 S2A/S4/S6` |
| Instagram 3-col / Highlights / Live / `User not found` | `phone-apps.mjs`, `phone-apps.css`, `screenlife-ch1.css` | Reuse `instagramProfileMarkup` + Live/IG hooks |
| FaceTime compact incoming & PiP clearance (`334px`) | `phone-apps.mjs`, `phone-apps.css` | `runZoeyPierFaceTime` inherits non-overlapping layout |
| Headphone Splash `#000000`, Cover & Audio Framing | `web/index.html`, `web/css/shell.css`, `cinema.mjs`, `music.mjs`, `sound.mjs`, `screenlife-ch1-views.mjs` | Cue `1-2` BGM tracks & `setStemStage` |
