# Orca Worker 3 Spec: Remove Felt Dashed Lines + Livestream Broadcast Studio Set, Cameras, Chyron HUD & Dual-Booth Commentary

## Strict Workspace & File Ownership Rules
- You are running in the shared repository `/Users/xzmini98/Documents/Codex/2026-10-16/new-chat/outputs/river-lab` alongside sibling workers.
- **NEVER run `git checkout`, `git reset`, `git clean`, or `git stash`**.
- **ONLY create or modify these exact files**:
  1. `web/ui/table-view.mjs`
  2. `web/css/table.css`
  3. `web/ui/broadcast-studio.mjs` (new module)
  4. `web/css/broadcast.css` (new stylesheet — auto-injected by `broadcast-studio.mjs` or `table-view.mjs` so you do NOT touch `web/index.html`!)
- Do NOT touch `web/index.html`, `web/main.mjs`, `web/ui/phone*.mjs`, `web/ui/codex.mjs`, `web/ui/cast*.mjs`, `web/ui/sound.mjs`, or `web/core/*`.

---

## Task 1: Completely Remove Dashed Card-to-Board Connecting Lines (`table-view.mjs` & `table.css`)

1. In `web/ui/table-view.mjs`:
   - Disable/empty `paintMatchSvg` completely so **zero SVG curves or dashed lines (`match-pair`, `match-flush`, `match-line`) are ever drawn between hero hole cards and community board cards**!
   - Also remove the per-street `stage.getBoundingClientRect()` / `centerOf()` card measurement calls inside `paintMatchSvg` to eliminate layout thrashing.
2. In `web/css/table.css`:
   - Remove `.match-svg .match-line` dashed stroke (`stroke-dasharray: 6 5`) and `@keyframes match-dash`;
   - Change `.rail-stitch` (`web/css/table.css:39`) from `border: 1px dashed rgba(228, 198, 152, 0.2)` to a subtle solid leather groove (`border: 1px solid rgba(228, 198, 152, 0.09)`), so there are zero dashed lines anywhere on the poker table.

---

## Task 2: Livestream Broadcast Studio Set & Cameras (`broadcast-studio.mjs` + `broadcast.css` + `table-view.mjs`)

### When Broadcast Mode Activates
Activate Broadcast Studio Mode whenever ANY of the following holds on `vs` / `stage` / `currentTheme`:
- `Boolean(vs?.careerStage?.broadcast || vs?.tournament?.broadcast || vs?.broadcast)`
- OR `['2-3', '4-3', '5-1', '5-2', '5-3', '5-4'].includes(vs?.careerStage?.id || vs?.tournament?.stageId || vs?.stageId)`
- OR `['wspt_tv_baller', 'europe_ect', 'jeju_gpc', 'jeju_gpc_squid', 'macau_titan_main'].includes(currentTheme?.id)`
- OR `game?.squidMode`

### Studio Set & Physical Broadcast Hardware Around the Table
Render an atmospheric, GPU-friendly (CSS 3D / crisp SVG / lightweight paused-when-hidden canvas — **zero memory leaks!**) livestream studio rig around `.stage`:
1. **Top-Left Articulated Broadcast Jib Camera (`摇臂摄像机`)**:
   - Sleek matte-black cinema jib boom extending subtly from the upper-left corner of the studio space, matte box lens hood aimed toward the table center, glowing red `● ON AIR` tally LED, and slow, organic breathing pan (`transform` GPU-only animation).
2. **Far-Rail PTZ Robo-Cam & Studio Softbox Light Cones**:
   - Compact broadcast rail camera silhouette behind the dealer/top rail + subtle volumetric overhead studio beam wash appropriate to the venue:
     - `2-3`: **`STRIP HIGH STAKES LIVE · $50/$100 (+200 STRADDLE)`** (warm crimson-gold Vegas studio vibe, `DELAY 15:00`)
     - `4-3`: **`EPT BARCELONA · €5,300 MAIN EVENT FEATURE TABLE`** (Mediterranean royal-blue TV stage)
     - `5-1`: **`TRITON JEJU · $50,000 SHR OPENER · RFID LIVE`** (sleek obsidian-sapphire)
     - `5-2`: **`TRITON POKER SERIES · $100,000 MAIN EVENT`** (gold-and-navy Trident championship stage)
     - `5-3` / `5-4`: **`WSOP LAS VEGAS · $10,000 MAIN EVENT TV TABLE`** (iconic championship gold-and-crimson arena)
3. **Seat RFID Reader Bezels**:
   - Subtle glowing inlaid RFID sensor strips along the inner rail in front of active seats; briefly pulse cyan/amber when cards are dealt (`animateDeal`) or revealed at all-in/showdown!

---

## Task 3: Authentic TV Broadcast Graphics Package & Live Dual-Booth Commentary Engine (`broadcast-studio.mjs`)

1. **Top Broadcast Bug & Stream Ticker**:
   - Crisp HCL / Triton / PokerGO-style broadcast bug showing show logo, `● LIVE`, blinds/stage info, viewer count (e.g. `👁 37.4K WATCHING` on `2-3`, `👁 142.8K` on `5-2`, `👁 318.5K` on `5-4`), andPot / SPR badge.
2. **RFID Hole-Card & Live Equity Chyron Strip**:
   - During Hero hands on broadcast tables (especially when facing big bets, all-in runouts, or showdowns), render a sleek compact broadcast graphic card (positioned cleanly without blocking `.action-dock`, hero cards, or seats) displaying `JUSTINIAN` vs active main villain, action badge (`3-BET`, `4-BET`, `OVERBET`, `ALL-IN`), pot size, and live equity % bar when all-in/showdown!
3. **Dynamic Dual-Booth Live Commentary (`Lon` Play-by-Play + `Nick` Pro Color Analyst)**:
   - Render a refined broadcast commentary caption bar (`#tvCommentaryBar`) with speaker tag (`🎙️ LON` / `🎙️ NICK`), subtle animated voice waveform bars, **authentic natural English broadcast call**, and **concise Chinese subtitle** underneath!
   - Built-in event-driven commentary generator triggered automatically from `table-view.mjs` on:
     - **Hand start / Feature intros** (recognizing famous names at the table: `Justinian`, `Tony Lin`, `Phil Ivey`, `Daniel Negreanu`, `Stephen Chidwick`, `Fedor Holz`, `Adrian Mateos`, `Aaron Zang / 老臧`, `Elton Tsang`, `Elena`, `Marcus`, `Victor`, `烨哥`, `老 Ray`);
     - **Preflop 3-Bet / Squeeze / Cold 4-Bet**: e.g., Nick breaking down dead-money squeeze math, range advantage, or polarized 4-bet bluffs;
     - **Flop / Turn C-Bet, Check-Back (Capped Range!), or Overbet**: e.g., `"Interesting check-back on the turn — that really caps his range against Justinian."` / `"这一手转牌随后过牌很微妙，等于把自己的范围封顶了。"`;
     - **River Big Bet / Overbet Jam / Hero Call / All-In Runout / Showdown**: dramatic, authentic poker TV calls (`"He puts the whole stack in! Justinian is in the blender for his tournament life..."`, `"SNAP CALL! What a read by Justinian — holding the key blocker at the very top of his defending range!"`);
   - **Global Voiceover Hook**: Whenever commentary fires, emit `globalThis.riverLabVoiceover?.speakCommentary?.({ speaker, en, zh, priority, stageId, eventType })` AND dispatch `document.dispatchEvent(new CustomEvent('broadcast:commentary', { detail: { speaker, en, zh, priority, stageId, eventType } }))` so the Full-Flow English Voiceover engine can speak every commentary line aloud with zero coupling!
   - **Clean Disposal API**: Export `destroy()` / `setHidden(true)` in `broadcast-studio.mjs` that cancels all timers/RAFs immediately when leaving a broadcast table.

Verify `web/ui/table-view.mjs` and `web/ui/broadcast-studio.mjs` pass `node --check` and do not break non-broadcast stages (`1-1`, `1-2`, `1-3`, `2-1`, `2-2`, `3-1`, `3-2`, `4-1`, `4-2`, `4-4`) before calling `worker_done`.
