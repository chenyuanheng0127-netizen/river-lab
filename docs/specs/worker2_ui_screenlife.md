# Orca Worker 2 Spec: Unified HUD Chrome, Evolved Pro Dossier, Deep Tree Chat Engine & Searching-Style Screen Life

## Strict Workspace & File Ownership Rules
- You are running in the shared repository `/Users/xzmini98/Documents/Codex/2026-10-16/new-chat/outputs/river-lab` alongside sibling workers.
- **NEVER run `git checkout`, `git reset`, `git clean`, or `git stash`**.
- **ONLY create or modify these exact files**:
  1. `web/index.html`
  2. `web/css/shell.css`
  3. `web/css/career.css`
  4. `web/css/phone-apps.css`
  5. `web/ui/codex.mjs`
  6. `web/ui/phone.mjs`
  7. `web/ui/phone-apps.mjs`
  8. `web/ui/phone-screenlife.mjs`
  9. `web/ui/cinema.mjs`
- Do NOT touch `web/main.mjs`, `web/ui/table-view.mjs`, `web/css/table.css`, `web/ui/cast*.mjs`, `web/ui/art/*`, or `web/core/*`.

---

## Task 1: Unified Persistent System Controls Across ALL Modes (`index.html`, `shell.css`, `career.css`, `cinema.mjs`)

### Current Bug
On the initial practice screen, `.topbar` shows `#soundBtn` (音效), `#speedBtn` (加速 `1×/2×/4×`), `#railBtn` (教练/复盘栏), and `#settingsBtn` (设置). On the Title screen (`cinema.mjs`), there is only `.title-gear` ("设置"). Once Career Mode activates `body.mode-immersive`, `web/css/career.css:5` (`body.mode-immersive .topbar { display: none; }`) hides the entire topbar! Inside Career Rooms (`cinema.mjs` `showRoom`), Cutscenes, and Career Poker Tables (`#gameHud`), **Speed (`加速 1×/2×/4×`), Audio/Voice toggle (`音效`), Review/Coach toggle, and Settings (`设置`) completely disappear!**

### Required Upgrade
1. Build a sleek, minimalist **Unified Top-Right Quick Control Bar** (`#quickSysBar` or integrated cleanly in `#gameHud .gh-right` + `cinema.mjs` room/title/cutscene chrome, positioned safely to the left of `#devInspector` and clear of the right-edge `#phoneOverlay` peek tab, e.g., `top: 14px; right: 168px` or cleanly anchored in HUD):
   - **`⚡ 1× / 2× / 4×` Speed Toggle**: proxies directly to `#speedBtn` (`click()` / syncs `#speedLabel` state so zero changes to `main.mjs` wiring are needed, OR exposes a clean `window.dispatchEvent` / delegates click to `#speedBtn`!). *Crucial*: Since `main.mjs` binds listeners to `#soundBtn`, `#speedBtn`, `#railBtn`, `#settingsBtn`, delegating clicks from immersive quick-buttons to those exact DOM buttons (and mirroring their `aria-pressed` / `#speedLabel` text via lightweight sync or keeping `.tool-row` visible as a floating minimalist strip in `body.mode-immersive`!) guarantees **100% instant compatibility with `main.mjs` without touching `main.mjs`**!
   - Think how clean CSS repositioning of `.tool-row` (or mirroring buttons) is: in `body.mode-immersive`, if you keep `.topbar` brand/tabs/purse hidden (`body.mode-immersive .topbar > :not(.tool-row) { display: none }`) and float `.topbar` / `.tool-row` as a compact, translucent architectural pill cluster at top-right (`z-index: 95`, `position: fixed; top: 14px; right: 172px`, compact 28px buttons with crisp labels `1×`/`2×`/`4×`, `音效`, `复盘`, `设置`, hiding `#railBtn`/`#speedBtn` only when on Title if inappropriate, or keeping `音效` + `加速` + `设置` everywhere and `复盘/教练` when `#view-table` is visible), then `#speedBtn`, `#soundBtn`, `#railBtn`, `#settingsBtn` work natively across **Career Table, Broadcast Table, Room View, Cutscenes, AND Practice Mode**! Also remove the duplicate `.title-gear` or unify its style with the same bar.
2. Update `web/index.html` title from `RIVER LAB · 德州算力训练` to `RIVER LAB · 查士丁尼大满贯`, and in `cinema.mjs` line 3015 update `'九幕二十八关 · 牌手生涯'` to `'五幕十六关 · 大满贯牌手生涯'`.

---

## Task 2: Dynamic Evolution of `随身手记` -> `牌手档案 · Dossier` (`index.html`, `career.css`, `codex.mjs`)

### Current Problem
`#codexPeekBtn` and `codex.mjs` always say `随身手记` (a rookie hand-rank cheat sheet) even when the player is playing `$100,000` Triton Super High Rollers and the WSOP Main Event Final Table! Also `.cpb-cover::before` has a cheap `border: 1px dashed ...`, and `CAST_META` hardcodes `与陈默` and outdated KPC/Tom Dwan lore.

### Required Upgrade
1. Remove the dashed border on `.cpb-cover::before` (use a subtle solid brass hairline `1px solid rgba(228, 198, 152, 0.16)` or none).
2. **Stage-Aware Identity**:
   - When `stage.order <= 2` (`1-1` & `1-2` beginner LA stages) or in Free Practice before career `1-3`: keep title **`随身手记`** (`牌型与新手指南` primary tab + `人物档案` second tab).
   - Once `career?.started && (curStage?.order >= 3 || (career?.completedStages?.length >= 2))` (`1-3` `Justinian` online grind through `5-4` WSOP Finale):
     - Automatically update `#codexPeekBtn .cpb-title` to **`牌手档案`** (sleek obsidian-and-brass pro dossier look via `.codex-peek-booklet.is-dossier`);
     - Inside `#codexDrawer`, header becomes **`Justinian · 职业牌手档案`** with 3 tabs:
       1. **`大满贯与生涯` (Default Tab in Pro Mode)**: Displays Hero (`Justin / ID: Justinian`), current Bankroll, Stages cleared (`X / 16`), and the **4 Modern Poker Grand Slam Crowns** status cards:
          - Crown 1 (`4-2` cleared): **WPT/APT 台北主赛冠军**（亚洲王冠）
          - Crown 2 (`4-3` cleared): **EPT 巴塞罗那主赛冠军**（欧洲王冠）
          - Crown 3 (`5-2` cleared): **Triton $100K 超级豪客主赛**（三叉戟金杯）
          - Crown 4 (`5-4` cleared): **WSOP $10,000 世界锦标赛主赛**（世界冠军金手链）
       2. **`对手情报库` (`cast`)**: Updated spoiler-free `CAST_META` with **zero `陈默`** (use `与 Justin`), reflecting the new 5-Act Grand Slam cast (`Danny`, `老 Ray`, `Sora`, `Tony Lin`, `烨哥`, `Marcus`, `Victor`, `Elena`, `Linus Loeliger`, `Phil Galfond`, `Jungleman`, `老臧`, `Elton Tsang`, `Adrian Mateos`, `Stephen Chidwick`, `Fedor Holz`, `Phil Ivey`, `Daniel Negreanu`).
       3. **`牌型速查` (`hands`)**: Preserves the live hand evaluator & 10-rank ladder cleanly as the 3rd reference tab!

---

## Task 3: True Non-Converging Branching Chat Tree Support (`phone.mjs`, `phone-apps.mjs`)

### Current Limitation
1. `phone.mjs` (`getMsgTurns` lines 128, 140 and `availableOptions` line 1395) slices choices with `.slice(0, 2)` — cutting off 3rd choices!
2. `phone.mjs` assumes linear `turnIndex + 1` and renders all `turns[0..turnIndex]`, which breaks true branching trees where `turns` contains sibling nodes (`id: 'MA1'`, `id: 'MB1'`, `id: 'MC_COOL'`)!

### Required Upgrade
1. Allow **up to 4 choices** (`.slice(0, 4)` instead of `.slice(0, 2)`) in `getMsgTurns`, `availableOptions`, and reply sheet UI!
2. **True Tree Node Routing via `id` & `nextId`**:
   - Each entry in `turns[]` may optionally carry `id: string` (e.g. `{ id: 'MA1', beats: [...], choices: [...] }`).
   - Each choice in `choices[]` may carry:
     - `nextId: string` (jumps directly to `turns.findIndex(t => t.id === ch.nextId)`!)
     - `endChat: true` (ends the conversation cleanly)
     - `triggerSideId: string | string[]` (when this choice is picked, after a 1.2s realistic beat, automatically calls `deliverSideThread(sideId)` — e.g., triggering Dad's emergency DM `side-dad-nvidia` mid-conversation with Mom!)
   - Track `visitedTurns: number[]` on `msg` / `sideState` (starting with `[0]`, pushing each `nextIdx` visited, and falling back cleanly to `[0..turnIndex]` for legacy linear threads without `visitedTurns`) so ONLY the actual branch path taken by the player is rendered in the scrollable thread history — **never leaking unchosen sibling branch bubbles**!
3. Replace all hardcoded `陈默` / `CHEN MO` strings in `phone.mjs`, `phone-apps.mjs`, and `phone-screenlife.mjs` with `Justin` / `JUSTIN` (`Justinian`).

---

## Task 4: *Searching (《网络谜踪》)* Auto-Timeline + Locked Highlighted Hotspot Screen Life Engine (`phone-screenlife.mjs`, `phone-apps.mjs`, `phone-apps.css`)

### Current Problem
`phone-screenlife.mjs` stops on almost every step to show a generic blue bottom `.sl-next` button (`继续`), breaking the illusion that Justin is fluidly operating his own iPhone, OR leaves surrounding areas ambiguous.

### Required Upgrade
1. **Seamless Auto-Timeline + Locked-UI Highlighted Hotspots**:
   - When a step has `autoAdvance: true` (or for narrative motion steps like `open_thread`, `incoming`, `outgoing`, `draft_erase`, `hesitate_type`, `ghost_typing` when `hotspot` is not requested), auto-play smoothly after a natural reading beat (`step.holdMs || 950ms`) without spawning a generic `.sl-next` button!
   - When player agency IS required (`choice`, `lock_push` final unlock, `apple_pay` confirm, `mail_action` sign, `alarms_focus` DND switch, `wallet_pass`, `forum_thread` post action, `staking_sheet` sign, `facetime_call`), **lock all non-target UI** and apply a unmistakable **pulsing gold/cyan diegetic hotspot ring & subtle label** (`.sl-hotspot-active`) directly on the interactive target (e.g. the DND toggle switch itself, the `[签署协议]` button, the `[确认电汇 $85,000]` button, the `[发布战书]` button, or the choice pills) so the player clicks the actual phone control like *Modern Family / Searching*! Keep keyboard `Space/Enter/1-4` accessibility working seamlessly.
2. **Two New Screen Life Step Kinds (`forum_thread` & `staking_sheet`)**:
   - `case 'forum_thread'`: Renders an authentic dark-mode **TwoPlusTwo / Reddit `r/poker` Forum Thread** inside `#slStageLayer` (and accessible in Safari tabs):
     - Supports `forum: 'TwoPlusTwo' | 'r/poker'`, `threadTitle`, `author` (e.g. `Justinian`), `badge`, `statsLine` (e.g. `142,800 Hands · NL25 → NL20000`), **an animated SVG Bankroll & Red-Line EV Chart** (`step.graphPoints` or procedural curve animating from `$500` to `$520,000` with glowing crimson Red Line & emerald Net Line!), scrolling community comments (`step.comments: [{ user, text, score }]`), optional live composer typing (`step.composeReply` typed char-by-char into reply box), and a highlighted hotspot CTA (`[发布战书 · Lock $300K Escrow]`).
   - `case 'staking_sheet'`: Renders a crisp **Action Staking / Escrow Ledger Sheet** (`step.title`, `step.totalAmount`, `step.rows: [{ holder, pct, amount, status }]`, `step.terms`, and an interactive hotspot `[签名确认 · Justin]` that animates a handwritten-style `Justin` signature stroke + stamp!).
3. **100% State Sync with Right-Edge Phone (`#phoneOverlay`)**:
   - Ensure every message sent/received, wallet pass added, mail signed/trashed, alarm/DND toggled, or note appended during `playSequence` persists into `career` (`chatLog`, `walletPasses`, `mailFolders`, `alarmSwitches`) and triggers `phone?.render?.()` / `phone?.refreshBadge?.()` on `finish()` so opening the right-hand iPhone afterward shows the exact synchronized state!

Verify all modified `.mjs` files pass `node --check` and run existing phone/UI tests if applicable before calling `worker_done`.
