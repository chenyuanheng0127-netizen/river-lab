Astra Worker 2 (astra-puzzle-mechanics): GTA5-Style Optical Camera, EXIF Forensics, DTMF Keypad, Black Grid Notebook & WebAudio Suite

## 0. Mandatory Pre-Implementation Gate: Live Web Reference Research & Required Reading

### 0.1 Mandatory Web Reference Gate (HARD BLOCK — DO THIS BEFORE WRITING ANY CODE)
You MUST NOT invent camera viewfinders, EXIF metadata drawers, blockchain explorers, notebook grids, or telecom audio frequencies from memory or guesswork. Before writing a single line of JS/CSS, you MUST perform live web searches / fetches (`search_web` / URL fetch) for ALL 7 real-world prototypes below and document the verified details in your final report:
1. **Master Visual Benchmark (Axis Studios' *The Tall Grass*, Art Director Bram Sels)**: Fetch and inspect `https://www.animationmagazine.net/wordpress/wp-content/uploads/AxisStudios_TallGrass_002-1-1000x600.jpg` — align all `.pz-*` UI panels, fallback canvas renderings, and lighting accents to its sculpted angular planar facets and warm amber (`#E59A3C` / `#D4762C`) vs deep Prussian indigo (`#090D14` / `#121A26`) chiaroscuro palette.
2. **iOS 18 Native `Camera` Viewfinder**: Verify the curved optical zoom dial (`0.5×` / `1×` / `2×` / `3×` focal markings in mm), yellow/amber `AE/AF LOCK` square reticle with exposure sun slider (`-2 .. +2 EV`), and top HUD bar layout.
3. **iOS 18 Native `Photos` Swipe-Up EXIF Info Drawer**: Verify the real 5-cell camera metadata strip (`Device Model`, `Lens mm`, `Aperture f/`, `Shutter s`, `ISO`), file size/resolution header, and mini GPS map coordinate footer.
4. **iOS 18 `Phone` 12-Key Keypad & Visual Voicemail**: Verify the circular `3×4` keypad layout with `ABC / DEF` sub-labels, in-call keypad toggle for entering `*134088#` extension PINs, and Visual Voicemail live-transcription card layout.
5. **iOS `Notes` Password-Locked Note Gate & `Leuchtturm1917 / Moleskine` 5mm Squared Black Hardcover Notebook**: Verify the locked note padlock screen (`This note is locked. View Note`) and real `5mm` dot/squared cream paper grid proportions, page numbering (`P.1`–`P.19`), and fountain-pen ink diagram aesthetics.
6. **`Tronscan / Etherscan` Transaction Hash Detail Page**: Verify real blockchain explorer fields (`Transaction Hash`, `Result / Status`, `Block`, `Timestamp (UTC)` + relative delta, `From`, `To`, `Value USDT`, `Method / Memo`) for `LEDGER_HASH_DIFF`.
7. **ITU-T Q.23 Dual-Tone Multi-Frequency (DTMF) & Bellcore North American SIT Disconnected Tone**: Verify exact row/column frequencies (`697/770/852/941 Hz` × `1209/1336/1477 Hz`) and North American Special Information Tone (`950 Hz → 1400 Hz → 1800 Hz` three-burst cadence before disconnected announcement).

### 0.2 Mandatory Local Spec & Story Reading (Read in Full Before Coding)
Working directory: `/Users/xzmini98/Documents/Codex/2026-10-16/new-chat/outputs/river-lab`
Read these authoritative documents first:
1. `CLAUDE.md` (v3 canonical rules — 100% native iOS ecosystem, protagonist `Justin / 陈廷 / Justinian`, Act 1 zero `Sora` / zero Beverly Hills spoilers, `125ms` tactile press feedback)
2. `docs/asset_pipeline/02_ASTRA_SPEC_PUZZLE_CAMERA_AND_AUDIO.md` (**your complete line-by-line engineering specification — implement every section §§0–5 in full**)
3. `docs/phone_universe/02_gta5_research_and_phone_mysteries.md` & `docs/phone_universe/00_MASTER_INDEX_AND_AUDIT.md` (complete cross-media mystery chains, `T0` guardrail rules, `G1–G5` gates)
4. Read existing `web/ui/sound.mjs` and `web/core/story/extra-puzzles.mjs` (read-only reference) before making edits.

---

## 1. Strict Disjoint File Ownership & Read-Only Asset Protection Lock

### 1.1 Exclusive Writable File Allowlist (ONLY THESE 4 FILES)
You are running in parallel with 3 other Astra workers in the shared workspace. You may **ONLY create or edit** these exact **4 files**:
- `web/core/phone-puzzles-data.mjs` *(net-new pure data & validation module)*
- `web/ui/phone-puzzle-tools.mjs` *(net-new interactive UI module — also assign exports to `globalThis.riverLabPuzzleTools`)*
- `web/css/phone-puzzle-tools.css` *(net-new `.pz-*` namespaced stylesheet — inject idempotently via `ensurePhonePuzzleStyles()` guarded by `typeof document !== 'undefined'` using `new URL('../css/phone-puzzle-tools.css', import.meta.url).href`; **NEVER edit `web/index.html`**!)*
- `web/ui/sound.mjs` *(**strictly additive upgrade ONLY** — keep 100% of existing 24+ sound keys from `arm_deal` through `camera_shutter` and `createSound` signature intact, and append the 16 new synthesized sound recipes!)*

### 1.2 Local Existing Assets Protection List (Read-Only / Reuse — ZERO OVERWRITE)
- **Strictly Forbidden Paths**: Do NOT touch `web/index.html`, `package.json`, `build.mjs`, `tests/**`, `docs/**`, `web/core/story/extra-puzzles.mjs`, `web/ui/voiceover.mjs`, `web/ui/screenlife-ch1*-views.mjs`, Worker 1 files (`web/ui/phone*.mjs`, `web/ui/screenlife-icons.mjs`, `web/css/phone-apps*.css`), Worker 3 files (`web/ui/art/**`, `web/ui/cast.mjs`, `web/css/table-themes.css`), or Worker 4 files (`tools/**`, `web/assets/**`).
- **Protect & Reuse Existing Local Media**:
  - `web/assets/bgm/*.m4a` (10 BGM tracks) and `web/assets/voice/**` (1,139 voice files) are 100% read-only.
  - Reuse existing local images directly where specified in `02` §4.1: `assets/backdrops/ch1_2_citadel_i5_drive.jpg` (`1.0×` wide base for Assyrian wall scan), `assets/photos/motel_204_neon.jpg`, `assets/photos/justinian_escrow_receipt.jpg`, `assets/photos/twoplustwo_redline_graph.jpg`, `assets/photos/dad_oxford_notes.jpg` (fallback if `dad_1985_dict_checkraise.jpg` is not yet on disk), `assets/photos/wsop_seat_card_table42.jpg`, `assets/photos/wsop_bracelet_dawn.jpg`.
- **Exact Normalized UV Hotspot Alignment with Worker 4 (Plus Painterly Canvas Fallback)**:
  Bind these exact 10 net-new filenames and normalized UV `{x, y, r}` coordinates (matching `04` Tier P0/P1 byte-for-byte), and render a high-contrast *Tall Grass* painterly Canvas vector fallback layer if an image file has not yet landed on disk so every puzzle is 100% playable standalone:
  1. `assets/photos/ig_mojave_exit130_rain.jpg` → `{x: 0.18, y: 0.74, r: 0.12}` (`EXIT 130 · LA-130-19 · 17:45 SUNSET`)
  2. `assets/photos/pz_cam_i5_assyrian_wall.jpg` → `{x: 0.31, y: 0.68, r: 0.14}` (`760-555-0198` + `* PIN = TALLEST °F + FROZEN NIGHT #`)
  3. `assets/photos/pz_cam_baker_thermometer.jpg` → `{x: 0.50, y: 0.78, r: 0.15}` (`HEIGHT: 134 FEET — 134°F RECORD (1913)`)
  4. `assets/photos/pz_cam_room204_bible.jpg` → `{x: 0.62, y: 0.24, r: 0.16}` (`Psalms 37:21` → `Hammer2004`)
  5. `assets/photos/pz_cam_pawn_hamilton_0419.jpg` → `{x: 0.22, y: 0.76, r: 0.13}` (`04:19` + `TICKET #LV-0919 · +1 702-555-0173`)
  6. `assets/photos/str_wu_stove_macro.jpg` → `{x: 0.50, y: 0.50, r: 0.20}` (EXIF `2024-08-19` landlord deposit fraud catch)
  7. `assets/photos/x_null_bldg4_whiteboard.jpg` → `{x: 0.81, y: 0.79, r: 0.13}` (`JIRA-RISK-8841 // BOT_TRAFFIC_31%_UNBILLED`)
  8. `assets/photos/zoey_wynn_bentley_200mm.jpg` → 3 hotspots: `{x: 0.72, y: 0.66, r: 0.11}` (`CA TEMP BD94K21 · VESPERA FLEET LLC`), `{x: 0.54, y: 0.41, r: 0.09}` (`KVNY - HANGAR 7`), `{x: 0.33, y: 0.58, r: 0.09}` (`$1,200 NAD+ IV` cotton tape pad; strict Act 2 rule: zero Cayman / `$400k` spoilers!)
  9. `assets/photos/danny_fake_blowout_tire.jpg` → `{x: 0.65, y: 0.72, r: 0.15}` (dry autumn maple leaves + `OHIO` plate + EXIF `Samsung Galaxy S23 Ultra · 2025-11-08 · i.redd.it/tire_blowout_mechanic_99.jpg`)
  10. `assets/photos/dad_1985_dict_checkraise.jpg` → `{x: 0.48, y: 0.52, r: 0.18}` (1985 dictionary `check-raise = 检查并举起`, graceful fallback to `assets/photos/dad_oxford_notes.jpg`)

---

## 2. Core Engineering Scope (Implement `02_ASTRA_SPEC_PUZZLE_CAMERA_AND_AUDIO.md` in Full)

1. **Exact Worker 1 ↔ Worker 2 Bridge Contract (`web/ui/phone-puzzle-tools.mjs`)**:
   Export `ensurePhonePuzzleStyles()` and `createPhonePuzzleTools(deps)` returning the exact 13 methods wired in Worker 1 (`01` §5.1 & `02` §1):
   - `renderCameraMarkup(state)`, `mountCamera(root, state)`
   - `renderPhotoExifMarkup(photoId, state)`, `mountPhotoExif(root, photoId, state)`
   - `renderPhoneKeypadMarkup(tab)`, `mountPhoneKeypad(root)`, `dialNumber(rawNumber)`
   - `renderLockedNoteMarkup(noteId)`, `mountLockedNote(root, noteId)`
   - `renderClockTellBoardMarkup()`, `mountClockTellBoard(root)`
   - `renderBlackNotebookMarkup(pageIndex)`, `mountBlackNotebook(root)`
   - `renderLedgerExplorerMarkup(txOrCaseId)`, `mountLedgerExplorer(root, txOrCaseId)`
   - `verifyWifiCipher(ssid, passwordInput)`, `inspectAcrosticPost(postId)`
   And register `{ ensurePhonePuzzleStyles, createPhonePuzzleTools }` on `globalThis.riverLabPuzzleTools`.
2. **Hardcoded `T0` Axis Guardrail (`web/core/phone-puzzles-data.mjs`)**:
   Export `sanitizePuzzleEffects(raw, { isMainlineChoice = false })` clamping non-mainline `EGO / ZOEY / DANNY / REP` deltas to integers in `[-3, +3]` and unconditionally stripping `FAMILY / family`.
3. **Six Interactive Mystery Tools & 8-Page Black Grid Notebook**:
   - `CAMERA_OPTICAL_SCAN` (`0.5×`–`3.0×` zoom arc, time-window raking sunlight check, `1.2s` focus lock pip, non-window atmospheric inner monologue).
   - `PHOTO_EXIF_INSPECT` (swipe-up 5-cell EXIF drawer + pinch/wheel/click zoom up to `3.5×` with hotspot lock rings).
   - `KEYPAD_BLIND_DIAL` (authentic dual-sine DTMF synth, dialing `760-555-0198` + `*134088#` unlocking Barstow Unit 19 Artie Vance 46s voicemail transcript, dialing vanished `Sora` in `3-2`+ playing SIT 3-tone + disconnected banner, plus full hidden-number directory from `02`).
   - `LOCKED_NOTE_CIPHER` (`AA8819` Dead Man's Hand + Unit 19 cipher) + `CLOCK_TELL_BOARD` (`3-2` motel interactive `12:00 = A♠ DEAD` Seat 4 & `03:00 = J♠ DEAD` Seat 2 deduction board unlocking `CLUE_CLOCK_TELL` for `G1`) + `BLACK_GRID_NOTEBOOK` (8 progressive hand-drawn `5mm` squared pages from `1-2` Page 1 `#688 Uncle Chen` seatmap to `5-4` Mothership Final Nine + `ITEM_MOJAVE_GHOST_CHIP` `1998` silver-core clay chip corner weight).
   - `LEDGER_HASH_DIFF` (`3-1` `Δt = 5m 35s` sportsbook hash anomaly, `4-1` `$300K` escrow verification, `5-1` `C9_2_AUTH` 3-way Manila `Archipelago Clearing` ledger diff) + `Room206_Fiber_5G` (`Hammer2004`) & `SEC-FOIA` validators.
4. **16 New Procedural WebAudio Recipes (`web/ui/sound.mjs`)**:
   Add `dtmf` (supporting digit arg or default `'5'`), `sit_disconnected`, `timer_48s_pip`, `faraday_seal`, `faraday_open`, `camera_focus_pip`, `camera_zoom_detent`, `notebook_page`, `pen_sketch`, `ghost_chip_clink`, `radiator_tap` (`-.-.` quarter-coin Morse rhythm on cast-iron pipe), `ios_send_fail`, `wifi_handshake`, `desert_voicemail_bed`, `ledger_alert`, `cipher_unlock` — zero external `.mp3/.wav` dependencies, headless Node safe (no crash when `AudioContext` is absent), zero Emoji characters in all UI markup.

---

## 3. Verification Commands (Must All Pass 100% Before Completion)

Run all of the following in `/Users/xzmini98/Documents/Codex/2026-10-16/new-chat/outputs/river-lab`:
```bash
# 1. Verify ONLY your 4 allowed files were modified/created
git status --short

# 2. Verify ES module exports, T0 guardrail, all 13 bridge methods, and old + new sound keys
node --input-type=module -e "
  import * as data from './web/core/phone-puzzles-data.mjs';
  import * as tools from './web/ui/phone-puzzle-tools.mjs';
  import { createSound } from './web/ui/sound.mjs';
  const safe = data.sanitizePuzzleEffects({ REP: 9, EGO: -8, FAMILY: 2 });
  if (safe.FAMILY !== undefined || safe.REP !== 3 || safe.EGO !== -3) throw new Error('T0 guardrail failed');
  const pz = tools.createPhonePuzzleTools({});
  for (const m of ['renderCameraMarkup','mountCamera','renderPhotoExifMarkup','mountPhotoExif','renderPhoneKeypadMarkup','mountPhoneKeypad','dialNumber','renderLockedNoteMarkup','mountLockedNote','renderClockTellBoardMarkup','mountClockTellBoard','renderBlackNotebookMarkup','mountBlackNotebook','renderLedgerExplorerMarkup','mountLedgerExplorer','verifyWifiCipher','inspectAcrosticPost']) {
    if (typeof pz[m] !== 'function') throw new Error('Missing bridge method: ' + m);
  }
  if (!pz.verifyWifiCipher('Room206_Fiber_5G', 'Hammer2004')?.ok && pz.verifyWifiCipher('Room206_Fiber_5G', 'Hammer2004') !== true) {
    throw new Error('Room206 Hammer2004 cipher check failed');
  }
  const snd = createSound({ muted: false });
  for (const k of ['arm_deal','ios_tap','camera_shutter','dtmf','sit_disconnected','timer_48s_pip','faraday_seal','faraday_open','camera_focus_pip','camera_zoom_detent','notebook_page','pen_sketch','ghost_chip_clink','radiator_tap','ios_send_fail','wifi_handshake','desert_voicemail_bed','ledger_alert','cipher_unlock']) {
    if (!snd.names.includes(k)) throw new Error('Missing sound key: ' + k);
  }
  console.log('ASTRA_WORKER_2_CONTRACTS_OK', snd.names.length);
"

# 3. Static scan for banned v3 tokens and Emojis + full test suite
node -e '
const fs = require("fs");
const bad = new RegExp(["\\u5fae\\u4fe1","We"+"Chat","\\u9648\\u9ed8","\\u963f\\u54f2","Ele"+"na"].join("|"), "i");
const emoji = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
for (const f of ["web/core/phone-puzzles-data.mjs","web/ui/phone-puzzle-tools.mjs","web/css/phone-puzzle-tools.css","web/ui/sound.mjs"]) {
  const t = fs.readFileSync(f, "utf8");
  if (bad.test(t)) throw new Error("Banned token in " + f);
  if (emoji.test(t)) throw new Error("Banned emoji in " + f);
}
console.log("WORKER_2_PURITY_CLEAN");
'
node tests/run.mjs
```

Placement: this machine (local), the user named it.