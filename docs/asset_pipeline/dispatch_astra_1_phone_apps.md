Astra Worker 1 (astra-phone-apps): iOS 18 System Shell, Native Messages & Full Standalone Apps Suite

## 0. Mandatory Pre-Implementation Gate: Live Web Reference Research & Required Reading

### 0.1 Mandatory Web Reference Gate (HARD BLOCK — DO THIS BEFORE WRITING ANY CODE)
You MUST NOT invent UI layouts, typography hierarchies, or visual palettes from memory or stereotypes. Before editing or creating a single line of JS/CSS, you MUST perform live web searches / fetches (`search_web` / URL fetch) for ALL 6 real-world prototypes below and record the verified structural details in your final report:
1. **Master Visual Benchmark (Axis Studios' *The Tall Grass*, Art Director Bram Sels)**: Fetch and inspect `https://www.animationmagazine.net/wordpress/wp-content/uploads/AxisStudios_TallGrass_002-1-1000x600.jpg` — extract its sculpted angular planar geometry, visible painterly impasto texture, and dramatic chiaroscuro contrast between warm sodium-amber (`#E5A94E` / `#D4762C`) and deep Prussian indigo / cold slate shadow (`#090C12` / `#111722` / `#17202E`).
2. **iOS 18 Native `Messages` Dark Mode**: Verify real iOS 18 inbox dual-SIM badge (`[副]`), iMessage blue (`#007AFF`) vs SMS green (`#30B84F`) bubble styling, the red exclamation badge + **`Not Delivered`（未送达）** error layout beneath a failed bubble, and MMS group chat multi-avatar cluster + per-sender nameplates.
3. **`Chase Mobile & Zelle®` Receipt & Checking Account Cards**: Verify real Chase Checking card fields, `Zelle® Payment Sent / Received` confirmation rows (`Recipient`, `Date`, `Memo`, `From: ...` sub-account disclosure), and credit card `Cash Advance APR (29.99%)` disclosure layout.
4. **`PokerAtlas / Bravo Poker Live` California Cardroom Boards**: Verify real Los Angeles cardroom cash waitlist columns (`Game`, `Stakes`, `Buy-In Min–Max`, `Tables Running`, `Waitlist Count`) for Commerce / Bicycle / Gardens and live tournament blind clock layouts (`Level`, `Blinds`, `Big Blind Ante`, `Players Remaining`, `Avg Stack`).
5. **`TwoPlusTwo (2+2)` Poker Forum (`News, Views, and Gossip`)**: Verify authentic thread post headers (`Post #1`, timestamp, author `Join Date / Posts`), nested `[Quote: Originally Posted by ...]` blocks, and PokerTracker / Holdem Manager green net-won + red non-showdown EV graph axes.
6. **`Instagram` Dark Mode (including `User not found`) & `X` Thread UI**: Verify Instagram 3-column profile stats, Stories rainbow ring vs `Close Friends` green ring, the exact `User not found` deactivated/blocked empty state, and `X` multi-post thread vertical connector lines.

### 0.2 Mandatory Local Spec & Story Reading (Read in Full Before Coding)
Working directory: `/Users/xzmini98/Documents/Codex/2026-10-16/new-chat/outputs/river-lab`
Read these authoritative documents first:
1. `CLAUDE.md` (v3 canonical rules — 100% native iOS ecosystem, zero non-native domestic chat apps, protagonist strictly `Justin / 陈廷 / Justinian`, Act 1 zero `Sora` / zero Beverly Hills spoilers / zero `Hustler`, `125ms` tactile press highlight + explicit navigation back to Home/Inbox)
2. `docs/asset_pipeline/01_ASTRA_SPEC_PHONE_OS_AND_APPS.md` (**your complete line-by-line engineering specification — implement every section §§0–5 in full**)
3. `docs/phone_universe/00_MASTER_INDEX_AND_AUDIT.md` & `docs/phone_universe/01_timeline_and_multimedia_system.md` (18-month timeline `2026-02-11`–`2027-07-18`, blue vs green SMS routing, rich attachment schemas)
4. Cross-reference `docs/phone_universe/03_trees_zoey_sora_family.md`, `04_trees_danny_mentors_rivals.md`, and `05_strangers_ig_x_ecosystem.md` for authentic character voice, IG/X/2+2 posts, and ledger entries.
5. Read existing `web/ui/phone.mjs`, `web/ui/phone-apps.mjs`, `web/ui/screenlife-icons.mjs`, `web/css/phone-apps.css`, and `tests/e2e-phone-ui-layout.test.mjs` before making edits.

---

## 1. Strict Disjoint File Ownership & Read-Only Asset Protection Lock

### 1.1 Exclusive Writable File Allowlist (ONLY THESE 6 FILES)
You are running in parallel with 3 other Astra workers in the shared workspace. You may **ONLY edit or create** these exact **6 files**:
- `web/ui/phone.mjs` *(incremental upgrade)*
- `web/ui/phone-apps.mjs` *(incremental upgrade)*
- `web/ui/phone-social-apps.mjs` *(net-new module)*
- `web/ui/screenlife-icons.mjs` *(incremental upgrade — preserve all existing exports!)*
- `web/css/phone-apps.css` *(incremental upgrade)*
- `web/css/phone-social-apps.css` *(net-new stylesheet — inject dynamically via `<link>` inside JS guarded by `typeof document !== 'undefined'` using `new URL('../css/phone-social-apps.css', import.meta.url).href`; **NEVER edit `web/index.html`**!)*

### 1.2 Local Existing Assets Protection List (Read-Only / Reuse — ZERO OVERWRITE)
- **Strictly Forbidden Paths**: Do NOT touch `web/index.html`, `package.json`, `build.mjs`, `tests/**`, `docs/**`, `web/ui/phone-screenlife.mjs`, `web/ui/screenlife-ch1-views.mjs`, `web/ui/screenlife-ch1-2-views.mjs`, `web/css/screenlife-ch1.css`, Worker 2 files (`web/ui/phone-puzzle-tools.mjs`, `web/css/phone-puzzle-tools.css`, `web/core/phone-puzzles-data.mjs`, `web/ui/sound.mjs`), Worker 3 files (`web/ui/art/**`, `web/ui/cast.mjs`, `web/css/table-themes.css`), or Worker 4 files (`tools/**`, `web/assets/**`).
- **Reuse Existing 81 Photos & 22 Backdrops Read-Only**: Bind existing local paths in `web/assets/photos/` (`ig_zoey_avatar.jpg`, `ig_zoey_tv.gif`, `ig_zoey_bar.gif`, `ig_zoey_bar_1.jpg`, `ig_zoey_hotel.gif`, `ig_zoey_courthouse_steps.jpg`, `ig_zoey_brooklyn_diner.jpg`, `ig_zoey_newsroom_late.jpg`, `ig_zoey_pier_camera.jpg`, `ig_zoey_usc_hoodie_2023.jpg`, `zoey_usc_mug_2023.jpg`, `zoey_courthouse_coffee.jpg`, `ig_kevin_openai_lobby.jpg`, `sora_*`, `mom_*`, `dad_*`, `online_4table_hud.jpg`, `twoplustwo_redline_graph.jpg`, `justinian_escrow_receipt.jpg`, etc.) and `web/assets/backdrops/ch1_*.jpg` **1:1 without modifying any media file**.
- **Net-New Photo Bindings + Graceful Painterly Fallback**: For net-new images being drawn by Worker 4 (`ig_mojave_exit130_rain.jpg`, `ig_mojave_bulletproof_gas.jpg`, `pz_cam_baker_thermometer.jpg`, `ig_dealer_graveyard_rack.jpg`, `ig_sgv_688_roast_duck.jpg`, `ig_books_carver_rain.jpg`, `zoey_wynn_bentley_200mm.jpg`, `danny_fake_blowout_tire.jpg`, `x_null_bldg4_whiteboard.jpg`, `str_wu_stove_macro.jpg`, `equinox_joshua_tree_mile114.jpg`, `dad_1985_dict_checkraise.jpg`, `mojave_ghost_chip_1998.jpg`, plus `ig_*_avatar.jpg`), attach a unified `onerror` handler that swaps in `.pa-photo-fallback` (*Tall Grass* amber-to-Prussian-indigo painterly gradient + crisp inline SVG film frame + narrative `alt` caption — zero broken image icons, zero Emojis).

---

## 2. Core Engineering Scope (Implement `01_ASTRA_SPEC_PHONE_OS_AND_APPS.md` in Full)

1. **v3 Legacy Purge (`phone.mjs` & `phone-apps.mjs`)**:
   - Purge all obsolete names from UI output: map any incoming `'Elena' / 'elena'` in `normalizeContact` to `'Sora'`, replace `CONTACT_CADENCE.busyContacts` `'Elena'` → `'Sora'`, replace `'林小北 North'` in `ROUTE_THREADS` → `'老 Ray'`, fix `CALLS.sora_ice_19f.contact` → `'Sora'`, and update `isPhoneContactReachable` so `'Sora'` vanishes after `3-2` on her old US line/IG (`User not found`) yet reconnects in `Messages` from `4-3` (`stage.order >= 11`) onward via her `+34` Barcelona number.
   - Zero non-native domestic messaging app strings, zero obsolete protagonist names, **zero Emoji characters anywhere in phone UI templates** (100% crisp inline SVG in `screenlife-icons.mjs`, using sculpted American planar facets + `1.1px` architectural ink lines).
2. **iOS 18 Hardware Shell, 16-Stage Clock/Carrier Matrix & 125ms Tactile Navigation**:
   - Implement the full 16-stage `STAGE_CLOCK_TABLE` (`2026-02-11` through `2027-07-18`, preserving `STORY_CLOCK[city]` fallback), dual-SIM `[主 AT&T / 副 Mint 5G]` status indicator, Faraday bag `无服务 / 屏蔽袋已锁` mode (`3-1`, `3-2`, `5-1`, `5-3`), `3-2` `11%` red low-battery state, and `4-4` `T8 风球` badge.
   - Implement `pressFeedback(el, cb)` (`100ms` press + `25ms` release = `125ms` with `sound?.play('ios_tap')`, bypassing to **synchronous `0ms` immediate execution** whenever `typeof window?.requestAnimationFrame !== 'function'` so Node headless tests pass instantaneously) and explicit slide/zoom transitions back to Inbox (`‹ 信息`) or Home (`‹ 主屏幕` / `#iosHomeBar`).
3. **Native `Messages` Full Operators & 6 Rich Bubble Cards (`phone.mjs`)**:
   - **Strict SMS Green (`#30B84F`, `短信 · SMS`, no typing indicator, no read receipts)** for `'老 Ray'`, `'老妈'`/`'妈'`, `'老陈头'`, `'周叔'`, `'烧腊陈叔'`, `'房东吴太'`, `'Clara Vance'`, `'Prof. Hal'`, `'Kurt'`, `'Evelyn'`, `'当铺 Sal'`, `'Vince'`, `'Eli'`, `'Marty'`, `'Archipelago Clearing'`, `'Mr. Bell'`, and all `+1`/`+63`/`+855`/`+86`/bank shortcodes; **iMessage Blue (`#007AFF`)** for `Danny`, `Zoey`, `Sora`, `Victor Hale`, `Marcus Cole`, `Tony Lin`, `老臧`, `Mark Miller`, `阿杰`, `Kevin`, `Oliver`, `Noah`, `Jason`, `0xKraken`; `[副 · Mint 0149]` pill on secondary-line threads.
   - Implement `hesitateDraft` (type-hold-backspace in `#icField`), `read_receipt_toggle` (forcing `'已送达'` for `Sora` in `3-2` before Faraday bag open and for `Danny` when `FLAG_AUDIT_TRAP` is active), red exclamation badge **`[!] 未送达（Not Delivered）`** (`notDelivered: true` or blocked `Danny` in `5-3`/`5-4` or vanished `Sora` in `3-2`), 14-person SGV MMS group (`山谷大道老街坊短信群 (14人)`), and all 6 rich attachment cards (`transfer`, `multisig_auth`, `map_route`, `voice`, `cloudops`, `photo`).
4. **Six Complete Standalone Apps (`phone-social-apps.mjs` & `phone-apps.mjs`)**:
   - **`Instagram` (`mode: 'instagram'`)**: 7 accounts (`@zoey.w` with 2023 USC red-mug double-tap accidental like setting `c.axes.zoeyInsLike = 'accidental_2023'`, `@kevin.infra`, `@sora.35mm` **100% hidden when `stage.order < 5`** and switching to `User not found` once `hasSoraVanished(c)` is true, `@mojave.grain` unlocking `MYS_FOUND_EXIT130_CLUE`, `@graveyard.dealer`, `@sgv.wokhei`, `@last.exit.books`) + Stories viewer + Compose & Discard draft sheet.
   - **`X` (`mode: 'x'`)**: Stage-aware For You / Poker & Markets / Search tabs, `1-2` 6-post `SEC-FOIA` acrostic thread + `@null_pointer_409` header whiteboard zoom (`JIRA-RISK-8841`), `1-3` `@barstow_scanner` `088°F` clue, `2-3` `@PokerGO` dynamic clip reading `c.answeredThreads['reeftok-baller']`, `5-1` Zoey's `Vespera Ridge LP` investigative exposé (`G3` branch-aware), `5-4` WSOP coronation feed.
   - **`TwoPlusTwo` (`mode: 'twoplustwo'`)**: NVG & High Stakes boards, archive search for `DesertRail_99` / `Artie`, interactive threads for `1-3` `[C3.1]` timing-tell thread and `4-1` `[C9.1]` `$1,000,000` Heads-Up Challenge (`$300,000` escrow + SVG red/green EV lines).
   - **`Chase / Apple Wallet / Action Staking` (`mode: 'wallet'`)**: Live `c.bankroll` (`$23.20` at `1-2` bust, `$140.00` at `3-2`), `USCIS Form I-539 B-2 Reserve · $12,000.00 [已冻结]` card (`stage.order` 3..9), `29.99% APR` cash advance record when `ORIGIN_FUND === 'FUND_CARD'`, 5-act high-contrast narrative bank ledgers (`-$1,200 NAD+ IV` next to `-$11.50 Tacos El Gordo` in `2-2`; `$175.00 DECLINED` gas + `-$85.00 Motel` + `-$4.99 Costco Rotisserie` in `3-2`; `+$10,000,000.00 WSOP` in `5-4`), progressive Apple Wallet passes/boarding passes, and `C9.2` staking ledger (`[AGENT REVOKED]` when `C14.1-A`).
   - **`PokerAtlas` (`mode: 'pokeratlas'`)**: City-locked live cash waitlists & green tournament blind clocks (Act 1 strictly Gardena / Bicycle `$5/$5` yellow-chip / Commerce 240-table floor & `$400` Deepstack clock — **zero high-stakes stream rooms in Act 1**; Act 2/5 Bellagio, Wynn, WSOP Rule 64; Act 4/5 Taipei, Barcelona, Macau, Jeju).
   - **`Settings` (`mode: 'settings'`) & Persistent Silicon Valley Apps**: Wi-Fi panel with `Room206_Fiber_5G` password prompt (`Hammer2004` → sets `c.axes.unlockedRoom206Wifi = true`, saves, triggers `Prof. Hal`), Dual-SIM `Cellular` info, Read-Receipt status, persistent `CloudOps (us-west-2)` (`mode: 'cloudops'`), and `EquiView / Slack / Calendar / LinkedIn` museum views.
5. **1:1 Loose-Coupled Bridge to Worker 2 (`phone-puzzle-tools.mjs`)**:
   - Implement the exact lazy loader in `01` §5.1 checking `globalThis.riverLabPuzzleTools` and `import('./phone-puzzle-tools.mjs').catch(() => null)` so `camera`, `photos` (`#iosPhotoViewer`), `keypad`, `notes`, `safari`, and `settings` delegate seamlessly to `createPhonePuzzleTools(...)` when present, while gracefully falling back to built-in views when Worker 1 runs standalone tests.

---

## 3. Mandatory Regression Invariants (`tests/e2e-phone-ui-layout.test.mjs` & `tests/run.mjs`)

Do NOT break any existing automated assertions:
- `phone.mjs` MUST NOT contain `#phoneFab` or `if (isRoomOpen && !isRoomOpen()) return;`; MUST retain `'phone-overlay peeking'`, `'phoneEdgeGlow'`, `'lock'`/`'list'`/`'thread'`, `'im-photo-bubble'`, `'iosPhotoViewer'`, `'deliverSideThread'`, `'deliverCurrentStageSides'`, `'triggerProactivePeek'`, `#icSend`, `#phoneOverlay`, `#iosHardware`, `#iosStatusbar`, `#iosSbLeft`, `#iosBatFill`, `#iosViewport`, `#iosChatScroll`, `#iosReplySheet`, `#tableSmsBanner`, `[data-open-thread]`, `[data-opt-pick]`, and `[data-nav]`.
- Both `phone.mjs` and `phone-apps.mjs` MUST retain support for all 10 existing mode strings `['home', 'safari', 'notes', 'mail', 'alarms', 'video', 'wallet', 'photos', 'reeftok', 'camera']` alongside the new modes (`'instagram'`, `'x'`, `'twoplustwo'`, `'pokeratlas'`, `'settings'`, `'keypad'`, `'cloudops'`), retain `.pa-home`, never reintroduce `.pa-voy`, and render synchronously in pure-Node Mock DOM without `window.requestAnimationFrame`.

---

## 4. Verification Commands (Must All Pass 100% Before Completion)

Run all of the following in `/Users/xzmini98/Documents/Codex/2026-10-16/new-chat/outputs/river-lab`:
```bash
# 1. Verify ONLY your 6 allowed files were modified/created (zero web/assets/** or other files touched)
git status --short

# 2. Static scan for banned v3 tokens (non-native domestic chat strings, obsolete display names) and zero Emojis
node -e '
const fs = require("fs");
const files = ["web/ui/phone.mjs","web/ui/phone-apps.mjs","web/ui/phone-social-apps.mjs","web/ui/screenlife-icons.mjs","web/css/phone-apps.css","web/css/phone-social-apps.css"];
const bad = new RegExp(["\\u5fae\\u4fe1","We"+"Chat","\\u9648\\u9ed8","\\u963f\\u54f2","\\u6797\\u5c0f\\u5317"].join("|"), "i");
const emoji = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
for (const f of files) {
  const t = fs.readFileSync(f, "utf8");
  if (bad.test(t)) throw new Error("Banned legacy token in " + f);
  if (emoji.test(t)) throw new Error("Banned emoji character in " + f);
}
console.log("WORKER_1_PURITY_SCAN_OK");
'

# 3. Run full unit, layout E2E, campaign script E2E, and bundle build
node tests/run.mjs
node tests/e2e-phone-ui-layout.test.mjs
node tests/e2e-campaign-script.test.mjs
node build.mjs
```

Placement: this machine (local), the user named it.