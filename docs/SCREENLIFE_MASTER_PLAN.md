# SCREENLIFE & ANTI-AI MULTI-AGENT TECHNICAL CONTRACT

This document is the binding contract shared across all `gpt-6.2-astra` (`xhigh`) Orca workers and `Gemini 4 Carbon High` narrative workflow agents.

## 1. Strict File Ownership Boundaries (Zero Overlap)

- **Astra Worker A (`facetime-3d`)**:
  - Owns ONLY: `web/ui/art/facetime-3d.mjs` (new file).
- **Astra Worker B (`cutscene-3d-and-cinema`)**:
  - Owns ONLY: `web/ui/art/cutscene-cg.mjs`, `web/ui/art/webgl-scene-engine.mjs`, `web/ui/cinema.mjs`, `web/ui/cast.mjs`.
- **Astra Worker C (`ios18-phone-core`)**:
  - Owns ONLY: `web/ui/phone.mjs`, `web/ui/phone-apps.mjs`, `web/css/phone-apps.css`, `web/css/career.css`.
- **Astra Worker D (`screenlife-choreographer`)**:
  - Owns ONLY: `web/ui/phone-screenlife.mjs` (new file).
- **Carbon High 38-Agent Narrative Pipeline**:
  - Owns ONLY: `web/core/story/stages-act1-3.mjs`, `web/core/story/stages-act4-5.mjs`, `web/core/story/stages-act6-9.mjs`, `web/core/story/world-feed.mjs`, `web/core/story/cutscenes.mjs`, `web/core/story/screenlife.mjs` (new), `web/core/story/table-talk.mjs`, `web/core/story/index.mjs`.
- **Coordinator (`main.mjs` & tests)**:
  - Owns: `web/main.mjs`, `web/ui/dev-mode.mjs`, `tests/*.mjs`.

---

## 2. Module API Contracts

### 2.1 `web/ui/art/facetime-3d.mjs` (Astra Worker A)
 Dedicated high-detail WebGL2 close-up smartphone video-call renderer (NEVER uses `cast.mjs` `<canvas class="figure">`).
```js
export const FACETIME_PRESETS = [
  'mom_kitchen',      // Warm Chinese home dining/kitchen at night, soup pot steam, pendant lamp, maternal cardigan & reading glasses
  'mom_balcony_day',  // Bright morning Chinese apartment balcony with plants & sunlight (contrasts against Hero's dark 01:48 AM Motel 204!)
  'danny_corridor',   // Bustling tournament concourse, swinging credential lanyard, hoodie, handheld coffee cup
  'sora_port',        // Barcelona Port Vell dusk, harbor water reflections, yacht masts, light trench coat & breeze
  'arron_macau',      // Cotai high-floor VIP suite rain window at night, warm kungfu tea steam, dark tailored shirt
];

export const SELF_PIP_PRESETS = [
  'car_rain',         // Dark rain-streaked Accord interior dashboard glow
  'sgv_desk',         // Dual-monitor blue glow in dark SGV bedroom
  'motel_dark',       // Route 10 Motel 204 amber/red neon venetian blinds
  'macau_suite',      // Warm Cotai hotel suite lamp light
];

/**
 * Render the remote caller's live 3D close-up handheld video frame into a 2D canvas context.
 * @param {CanvasRenderingContext2D} ctx2d
 * @param {number} width
 * @param {number} height
 * @param {number} timeSec - elapsed seconds
 * @param {object} state - { preset, speaking: boolean, mood: 'warm'|'worried'|'excited'|'calm', signalQuality?: number }
 * @returns {boolean} true if WebGL2 rendered, false if clean 2D shaded portrait fallback rendered (must ALWAYS paint a rich frame even in headless/fallback!)
 */
export function renderFaceTimeRemote(ctx2d, width, height, timeSec, state = {});

/**
 * Render Chen Mo's live 3D PiP self-camera (or rear-camera room view when `flipped: true`).
 * @param {CanvasRenderingContext2D} ctx2d
 * @param {number} width
 * @param {number} height
 * @param {number} timeSec
 * @param {object} state - { selfPreset, flipped: boolean, blur: boolean, muted: boolean }
 */
export function renderFaceTimeSelf(ctx2d, width, height, timeSec, state = {});

/** Release offscreen WebGL2 framebuffers/resources when call ends (keep context reusable). */
export function pauseFaceTimeRenderer();
```

### 2.2 `web/ui/cast.mjs`, `web/ui/cinema.mjs`, `web/ui/art/cutscene-cg.mjs` (Astra Worker B)
1. **`cast.mjs`**:
   - `<canvas class="figure">` and `<canvas class="squid3d">` are ONLY scanned/painted inside poker table seats (`.stage`), `#dannyCoachRig`, and `#codexDrawer`!
   - NEVER scan or paint `<canvas class="figure">` inside `.cine-world` or `#phoneOverlay`.
2. **`cinema.mjs`**:
   - Remove `<canvas class="figure">` portrait box from `.cine-dialogue-card`! Render sleek widescreen cinema dialogue / subtitle typography (speaker badge + natural line spacing + crisp action/choice buttons) so the 3D WebGL2 scene and 3D scene actors command the full frame.
   - Preserve `playCutscene`, `isCutsceneOpen`, `showTitle`, `showRoom`, `showInPersonDialogue`, `hideInPersonDialogue`, `revealRoomExit`, `hideRoomExit`, `hideWorld`, `isWorldOpen`, `isRoomOpen`, `isTitleOpen`, `isCurtainOpen`, `isFinaleOpen`, `setTableCamera`, `playLongTakeEntry`, `playCurtain`, `playSlash`, `showStageFinale`, `hideFinale`, `enterClimax`, `riverBeat`, `exitClimax`.
   - Preserve `.cine-dialogue-card`, `[data-cdc-choice]`, `[data-cdc-next]`, `[data-cutscene-skip]`, `[data-cutscene-phone]` selectors so E2E tests and keyboard/mouse navigation work seamlessly!
3. **`cutscene-cg.mjs` & `webgl-scene-engine.mjs`**:
   - Upgrade key 3D Cutscene CG shots (`cg_lab_layoff`, `cg_sgv_bedroom_desk`, `cg_danny_doorway`, `cg_valley_accord_drive`, `cg_sgv_club_cage`, `cg_act2_online_monitors`, `cg_act3_mojave_dawn`, `cg_act4_beverly_rain_crash`, `cg_act5_motel_204`, `cg_act6_taipei_rain_alley`, `cg_act7_barcelona_port`, `cg_act8_jeju_basalt`, `cg_act9_main_tunnel`) with articulated 3D human actors / expressive props in the 3D scene itself (e.g., Danny standing in the doorway tossing the clay chip onto the desk, Elena seated across the spotlighted table, Arron pouring tea by the rain window).

### 2.3 `web/ui/phone.mjs`, `web/ui/phone-apps.mjs`, `web/css/phone-apps.css` (Astra Worker C)
1. **Remove `Voyago` completely!** Replace `APP_MODES` with authentic 1:1 iOS 18 apps:
   `const APP_MODES = new Set(['home', 'video', 'wallet', 'photos', 'reeftok', 'camera']);`
   (Also keep `'lock'`, `'list'`, `'thread'` in `phone.mjs`!).
2. **1:1 iOS 18 Home Screen (`.pa-home`)**:
   - Crisp blurred city wallpaper, top 2-column iOS Widgets (**Chase · 4092** live bankroll widget + **下一站赛程 / 备忘** widget), 4-column authentic iOS squircle app grid (`信息`, `FaceTime`, `钱包`, `相册`, `ReefTok`, `相机`) with live red notification badges, and frosted glass bottom iOS Dock (`信息`, `FaceTime`, `钱包`, `相机`).
3. **Zero Static `SIDE_THREADS` Inbox Pre-Dump in `renderList`**:
   - In `phone.mjs`, a `SIDE_THREADS` entry `t` is shown in `renderList` / `openThread` ONLY IF:
     `stage.order > t.unlockOrder || Boolean(c.deliveredSideIds?.[t.id]) || Boolean(c.sideState?.[t.id]?.read) || c.answeredThreads?.[\`side-${t.id}\`] !== undefined`
   - Note: When `stage.order > t.unlockOrder` (e.g., past completed acts, or Act 9 `9-2` where `stage.order === 28 > 27`), past `SIDE_THREADS` ARE included chronologically (satisfying `e2e-campaign-script.test.mjs` T4.1!), whereas for the **current** stage (`t.unlockOrder === stage.order`), it does NOT pre-dump into the inbox until `phone.deliverSideThread(t.id)` or `night_return` delivers it live!
   - Expose `deliverSideThread(sideId, { peek = true } = {})` and `startIncomingCall(callSpec, { onComplete } = {})` on `createPhoneUI`'s return object!
4. **Bug-Free Multi-Turn 3D FaceTime (`video`)**:
   - Uses `renderFaceTimeRemote` and `renderFaceTimeSelf` from `./art/facetime-3d.mjs` (ZERO `canvas.figure`!).
   - Supports two states:
     * **`ringing`**: Authentic iOS full-screen incoming FaceTime overlay (`老妈 · FaceTime 视频通话`, blurred 3D preview, pulsing green `接听` button `[data-call="accept"]` & red `稍后回拨` button `[data-call="decline"]`).
     * **`connected`**: Live 60fps/30fps 3D remote caller canvas + draggable/corner 3D PiP self canvas (`[data-call="flip"]` toggles front/rear camera, `[data-call="blur"]` toggles portrait blur, `[data-call="mic"]` toggles mute with a clear toast/hint if muted while still letting `[data-say]` auto-unmute & speak so buttons NEVER feel dead!).
     * **Multi-turn dialogue**: `call.turns` array (3–4 turns). Picking `[data-say="i"]` shows your spoken line briefly, switches remote caller `speaking: true` for 1.8s with their realistic spoken response, then advances `turnIdx++` until the final turn shows a warm `"挂断并继续 →"` (`[data-call="end"]`) that logs `[FaceTime 视频通话 00:48]` into `chatLog`, marks `c.answeredThreads['call-' + call.id] = true`, and fires `onCallEnded?.(call)`!
5. **Apple Wallet (`wallet`) & Photos (`photos`) & In-Chat Rich Cards**:
   - `wallet` renders realistic iOS Apple Wallet stack: Chase Sapphire/Debit `••• 4092` card (live `$bankroll`, recent ledger entries) + unlocked **Boarding Passes / Ferry Tickets** ONLY for actual flight/ferry acts (`6-1` LAX→TPE, `7-1` TPE/LAX→BCN, `8-1` BCN→CJU, `9-1` HKG→MFM Cotai Jet)!
   - `photos` renders iOS Camera Roll grid of unlocked real `.jpg` photos (`assets/photos/*.jpg`), tapping any opens `#iosPhotoViewer`.
   - `renderAttachment` in `phone.mjs` supports rich in-thread interactive cards:
     * `type: 'photo'` -> real `<img class="im-photo-bubble">`
     * `type: 'transfer'` -> Apple Cash / Zelle card (`$1,450 已收款/已转账`)
     * `type: 'map_route'` -> Apple Maps route card (e.g. `San Gabriel → Las Vegas · I-15 N · 262 mi`) with in-chat carpool choice pills!
     * `type: 'video_clip'` -> Embedded ReefTok video preview card (tapping opens `reeftok` directly on that clip!)
     * `type: 'wallet_pass'` -> Apple Wallet boarding pass / ferry pass card (tapping opens `wallet`!).

### 2.4 `web/ui/phone-screenlife.mjs` (Astra Worker D)
Interactive *Modern Family* *"Connection Lost"* Screenlife Sequence Choreographer:
```js
/**
 * Plays a scripted first-person Screenlife sequence right inside #phoneOverlay (auto-centering the phone in `.screenlife-focus` mode).
 * Supports step types:
 * - { kind: 'lock_push', app, title, body, time, delayMs } -> pushes live notification onto iOS Lock Screen with haptic/sound
 * - { kind: 'unlock_to_thread', contact, delayMs } -> swipe-up unlock transition into `contact` thread
 * - { kind: 'incoming_msg', contact, text, attachment, delayMs } -> shows 3-dot typing indicator then pops incoming bubble
 * - { kind: 'hesitate_type', draftText, pauseMs, backspaceMs } -> animates protagonist typing `draftText` character-by-character into `#iosComposer .ic-field`, pausing, then backspacing it character-by-character!
 * - { kind: 'player_choice', promptHint, choices: [{ label, sendText, replyBeats, effects, followAttachment }] } -> lets player tap & send their real reply
 * - { kind: 'top_banner_interrupt', contact, title, body, ctaLabel, autoOpenThread } -> drops urgent iOS top banner while player is looking at current screen; tapping (or CTA) switches thread or triggers scene transition!
 * - { kind: 'incoming_facetime', callSpec } -> triggers incoming 3D FaceTime call via `phone.startIncomingCall`
 * - { kind: 'wallet_pass_pop', passSpec } -> slides up Apple Wallet boarding pass sheet with Face ID / check confirmation
 */
export function createScreenlifePlayer({ phone, getShell, sound, music, onEffect, onComplete });
```
- Must always include a discreet `"跳过手机演出 →"` (`[data-screenlife-skip]`) pill outside top-right of the phone bezel so impatient players or automated E2E loops can skip cleanly at any moment!
- Also responds to `.cine-dialogue-card` / `[data-screenlife-choice="0"]` / `[data-screenlife-next]` so keyboard & test automation can step through deterministically.

### 2.5 `web/core/story/screenlife.mjs` & Story Modules (Carbon High 38-Agent Pipeline)
Exports `SCREENLIFE_SEQUENCES` and `getScreenlifeSequence(id)` covering key narrative transitions across Acts 1–9:
1. `sl_1_1_layoff_car` (Act 1 Prologue: Rainy car Okta revoke + Chase `$3,200` + Mom rib soup photo + typing `"妈，我们组今天被裁了"` & backspacing + Danny `"开门开门"` top-banner interrupt!)
2. `sl_2_1_rent_and_solver` (Act 2 Intro: Paying Landlord Lin `$1,450` rent in-chat + North dropping 3 AM dual-monitor solver screenshot & lobby ping)
3. `sl_3_1_vegas_roadtrip` (Act 3 Intro: Danny sending I-15 Apple Maps route card + picking Accord vs Hybrid carpool right inside chat — ZERO flights!)
4. `sl_4_1_viral_and_invite` (Act 4 Intro: Layoff group chat forwarding your `3-4` televised river clip + Elena's Mulholland Dr gate code `#4088` DM interrupting!)
5. `sl_5_motel_mom_call` (Act 5 Motel: Chase `$140.00` low-balance alert -> incoming 3D FaceTime call from `老妈` -> 3 survival lifelines arriving one by one!)
6. `sl_6_1_taipei_pass` (Act 6 Intro: LAX -> TPE Apple Wallet boarding pass + Danny/Sora arrival messages)
7. `sl_7_1_barcelona_pass` (Act 7 Intro: BCN Apple Wallet pass + Sora Port Vell 3D FaceTime / voice note)
8. `sl_8_1_jeju_pass` (Act 8 Intro: CJU Apple Wallet pass + GPC Obsidian Squid briefing)
9. `sl_9_2_macau_finale` (Act 9 Finale: HKG -> MFM Cotai Jet VIP pass + Mom's quiet pre-finals text `"不管输赢早点回家吃饭"` + Arron tunnel ping).

---

## 3. Preserved Test & Gameplay Invariants (DO NOT BREAK)
1. `9` Acts, `36` Stages (`1-1`..`9-2` including `5A/5B/5C-1..4`), `STAGE_SCRIPTS` has all `36` keys with `introMessages: []`, `outroMessages: []`, non-empty `inPersonBeats`, `phoneEvents`, `tableMilestones`.
2. Zero infringing real-world tour/pro names (`WSOP`, `WPT`, `EPT`, `Triton`, `PokerStars`, `Phil Ivey`, `Tom Dwan`, `Negreanu`, `Hellmuth`, etc.).
3. Spatial isolation: characters physically at the table (`isPresentInScene`) NEVER send `phoneEvents` during `room_quiet`, `hand_shuffle`, `blind_up`, `bubble_key` (only `night_return`).
4. Unified `老妈` contact (`from: "老妈"`, never `"妈"`), `BACKSTORY_THREADS.length <= 3`, `SIDE_THREADS` has contiguous integer `unlockOrder` `1..28` with >= 9 `老妈` entries spanning Acts 1–9.
5. Protagonist `陈默` (`小陈` / `陈`), never `阿哲`, never `老陈` (except `老陈头` in `5C-3` or Mom referring to Dad), `老臧` (never `老张`), `老 Ray` (with space).
6. Total Chinese story corpus >= 70,000 CJK chars; zero fake text-described photos (`type: 'photo'` always uses real `assets/photos/*.jpg`).
7. CSS invariants: `--side-rail-w: 0px`, right-edge `translate(calc(100% - 24px), -50%)` on closed `.ios-hardware`, z-index hierarchy `50 < .codex-peek-booklet < .codex-drawer < .table-sms-banner < .phone-overlay < .dev-inspector`.
