# Orca Worker 4 Spec: Full-Flow English Voiceover System (`voiceover.mjs`, Multi-Voice Audio Pack & Table Dialogue Integration)

## Strict Workspace & File Ownership Rules
- You are running in `/Users/xzmini98/Documents/Codex/2026-10-16/new-chat/outputs/river-lab`.
- **NEVER run `git checkout`, `git reset`, `git clean`, or `git stash`**.
- **ONLY create or modify these exact files**:
  1. `web/ui/voiceover.mjs` (new module — Full-Flow English Voiceover controller)
  2. `web/core/story/voiceover-en.mjs` (new module — complete idiomatic English VO line dictionary & dynamic resolver)
  3. `web/ui/dialogue.mjs` (update `小陈` -> `Justin`, add Grand Slam legends to `BUST_LINES` & `VOICES`, emit spoken English table talk to `voiceover`)
  4. `tools/generate-voiceover.mjs` (new build script)
  5. `web/assets/voice/` (`manifest.json` + compact `.m4a` pre-rendered English voice clips)
- Do **NOT** modify `web/main.mjs`, `web/index.html`, `web/core/career.mjs`, `web/core/story/stages-*.mjs`, `web/core/story/world-feed.mjs`, `web/ui/phone*.mjs`, or `web/ui/broadcast-studio.mjs`.

---

## Architectural Goal: Full-Flow English Voiceover (全流程英文配音)

Deliver an authentic, broadcast-grade **Full-Flow English Voiceover** system across **all spoken channels** of River Lab (while keeping text SMS/WeChat chats silent except for tactile iOS typing/send SFX):
1. **3D Cutscenes (`cutscenes.mjs`)**: Every shot beat (`beat.voEn` or resolved from `beat.lines` via `voiceover-en.mjs`) speaks in natural character-specific English voiceover, cancelling cleanly when advancing/skipping shots.
2. **In-Person 3D Stage Dialogue (`stages-act1-3.mjs`, `stages-act4-5.mjs`, `stages-act6-9.mjs`)**: Every `inPersonBeats` arrival, mid-match, and exit beat + player choice `reply` & `speakerReply` across all 16 stages (`1-1`..`5-4`) has idiomatic, poker-authentic English VO mapped by `beat.id` (and choice index) in `web/core/story/voiceover-en.mjs`!
3. **FaceTime Video Calls (`screenlife.mjs` `FACETIME_CALL_SCRIPTS` & `phone-apps.mjs` `CALLS`)**: Speaks English VO lines during live 3D FaceTime calls (`mom_act1`, `danny_vegas`, `sora_19f_call`, `mom_grand_slam_home`, plus interactive `CALLS` presets) and exposes `isSpeaking()` / `onSpeakingChange` so 3D FaceTime / Cinema busts can animate lip-sync (`speaking = true`)!
4. **Live Broadcast Dual-Booth Commentary (`broadcast-studio.mjs`)**: `broadcast-studio.mjs` already dispatches `document.dispatchEvent(new CustomEvent('broadcast:commentary', { detail }))` AND calls `globalThis.riverLabVoiceover?.speakCommentary?.(detail)` where `detail = { speaker: 'Lon' | 'Nick', en, zh, priority, stageId, eventType }`! Implement `speakCommentary(detail)` with distinct **Lon** (excited play-by-play) and **Nick** (calm analytical pro) voices!
5. **Poker Table Dealer Calls & Character Table Talk (`dialogue.mjs` & `PRO_TABLE_TALK_EN`)**:
   - Dealer announcements (`"Shuffle up and deal"`, `"Check"`, `"Call"`, `"Raise"`, `"Three-bet"`, `"Four-bet"`, `"All-in"`, `"All-in and a call"`, `"Showdown"`, `"Seat open"` — suppressed on `dealerType === 'none'` online tables and throttled so routine checks/folds never spam!).
   - Character Table Talk: `web/core/story/table-talk.mjs` already exports `PRO_TABLE_TALK_EN`! When `dialogue.mjs` displays a `.seat-speech` or coach bubble (or bust line), resolve its idiomatic English counterpart (from `PRO_TABLE_TALK_EN` or a crisp dynamic English spot generator in `voiceover-en.mjs`, e.g. `"Four spades out there, and you still make it twenty-four blinds?"`) and speak it in that character's voice!

---

## Detailed Requirements

### 1. Pre-Rendered Multi-Voice `.m4a` Pack + Seamless WebSpeech Hybrid (`tools/generate-voiceover.mjs` -> `web/assets/voice/`)
- Write `tools/generate-voiceover.mjs` using macOS built-in `say` + `afconvert -f m4af -d aac -b 40000 -c 1` (mono 22.05kHz/24kHz AAC `.m4a` so each clip is ultra-crisp and tiny, `~6–18 KB`!) to pre-generate **80–120 core signature `.m4a` clips** + `web/assets/voice/manifest.json` (keyed by clip ID and normalized English text hash/slug):
  - Core Dealer calls (`check`, `call`, `raise`, `three_bet`, `four_bet`, `all_in`, `all_in_call`, `showdown`, `seat_open`, `shuffle_up`);
  - All `CUTSCENE_SCRIPTS` `voEn` beats across `1-1`..`5-4` (~33 beats!);
  - All `FACETIME_CALL_SCRIPTS` lines (`mom_act1`, `danny_vegas`, `sora_19f_call`, `mom_grand_slam_home` — ~9 lines!);
  - Key stage arrival/climax `inPersonBeats` (`1-1`, `1-3`, `2-2` unmasking, `2-3` Strip Live, `3-2` Elena vault reveal & parting, `4-1` challenge, `4-3` Elena Barcelona reunion, `5-1` Marcus reckoning, `5-2` Trident, `5-4` Negreanu & Phil Ivey heads-up climax!) and signature Broadcast stingers!
- Use distinct macOS English voices installed on the system (query `say -v '?' | grep en_` first in your script and map distinct male/female/British/American voices cleanly for `Justin`, `Danny`, `Sora/Elena`, `Mom`, `Dad`, `Old Ray`, `Arron Zang`, `Phil Ivey`, `Daniel Negreanu`, `Stephen Chidwick`, `Lon`, `Nick`, `Dealer`!).
- For dynamic lines not in `manifest.json` (such as procedural `broadcast-studio.mjs` play-by-play with dynamic pot numbers, choice sub-replies, and dynamic `dialogue.mjs` spot remarks), `voiceover.mjs` seamlessly speaks them via browser `window.speechSynthesis` with per-character voice selection (`en-US`, `en-GB`, etc.), custom `pitch` (0.82–1.16) & `rate` (0.94–1.08), and safe fallback if `speechSynthesis` is unavailable (headless Node tests).

### 2. Memory-Managed, Priority-Queued `web/ui/voiceover.mjs`
Export `createVoiceover({ music = null, getSettings = null } = {})` and register the singleton on `globalThis.riverLabVoiceover`:
- **Strict Memory Hygiene (Zero Leaks)**:
  - Lazy-load `web/assets/voice/manifest.json` once on first unlock/use; **NEVER preload all `.m4a` files upfront**.
  - Maintain a **bounded LRU cache of at most 24 decoded `AudioBuffer`s** (evicting oldest entries when `cache.size > 24`).
  - Use an `AbortController` for in-flight `fetch()` requests so if a line is preempted before download finishes, the fetch aborts cleanly.
  - On every `AudioBufferSourceNode`, wire `src.onended = () => { try { src.disconnect(); gainNode.disconnect(); } catch {} }` so zero WebAudio nodes leak across 100+ hands.
- **Priority Preemption Queue**:
  - `P4` (`cutscene`, `facetime`): Immediately interrupts lower-priority speech and speaks now.
  - `P3` (`in_person`, `broadcast-critical` where `priority >= 4` like `all-in` / `hero-call`): Interrupts `P1`/`P2`, queues behind active `P4`.
  - `P2` (`broadcast` normal play-by-play/color): Plays if idle or interrupts `P1`; drops stale `P2` items older than 2.5s so commentary never lags behind the current street!
  - `P1` (`tabletalk`, `dealer`): Plays only when idle (never talks over broadcast commentary or story dialogue!).
- **Automatic BGM Ducking**:
  - While speaking, smoothly duck background music (`music?.setVoiceDuck?.(true)` or temporarily scale music volume by `0.38×` and restore `1.0×` 180ms after speech ends!).
- **Clean Public API**:
  - `unlock()` — resumes shared/internal `AudioContext` & warms `speechSynthesis.getVoices()` on user gesture
  - `setEnabled(bool)` / `setVolume(v)` / `setMuted(bool)` (respects `settings.voiceover !== false && settings.sound !== false`)
  - `speak({ text, speaker, category, priority, clipId, lang, onStart, onEnd })`
  - `speakCutsceneBeat(beat, shot)`
  - `speakInPersonBeat(beat, stageId)` / `speakInPersonChoice(beat, choice, stageId)`
  - `speakFaceTimeLine({ speaker, text, voEn, callId, lineIndex })`
  - `speakCommentary(detail)` (also auto-bound to `document.addEventListener('broadcast:commentary', ...)` with deduplication so if both event and direct call fire for the same `(stageId, eventType, en)` within 250ms, it only speaks once!)
  - `speakTableTalk({ speaker, text, en, seat, category })`
  - `speakDealer(callKey, game)`
  - `stop(categoryFilter = null)` / `stopAll()` — immediately stops active WebAudio buffer source + `speechSynthesis.cancel()` + restores BGM ducking!
  - `isSpeaking()` — boolean for 3D lip-sync!

### 3. Complete Idiomatic English VO Mapping (`web/core/story/voiceover-en.mjs`)
- Export `IN_PERSON_VO_EN` covering **every `inPersonBeats` item (and its `choices` `reply` + `speakerReply`) across all 16 stages (`1-1`..`5-4`)** in natural, idiomatic spoken poker English (matching the character's personality: Danny streetwise LA buddy, Old Ray weathered Vegas rounder, Sora/Elena cool *onee-san* poise, Phil Ivey terse killer, Negreanu lively chatter, Chidwick British calm, Arron Zang smooth high-roller mentor).
- Export `resolveInPersonVo(beat, stageId)`, `resolveChoiceVo(beat, choice, choiceIdx)`, `resolveTableTalkVo(speaker, zhText, spot)`, and `DEALER_VO_LINES`.

### 4. `web/ui/dialogue.mjs` Clean Upgrade
- Replace remaining `'小陈'` strings on lines 131–132 with `'Justin'`, and update `'林小北 North'` fallback cleanly.
- Add `BUST_LINES` & `VOICES` entries for all new Grand Slam legends (`Linus Loeliger`, `Phil Galfond`, `Jungleman`, `Adrian Mateos`, `Stephen Chidwick`, `Fedor Holz`, `Jason Koon`, `Phil Ivey`, `Daniel Negreanu`).
- Whenever `say(seat, text, ms)` triggers a visible speech bubble on table (`seat > 0` or `'coach'`), invoke `globalThis.riverLabVoiceover?.speakTableTalk?.({ speaker, text, spot, seat })` so opponents and Coach Danny actually voice their table talk in English!

### Verification Before `worker_done`
1. Run `node tools/generate-voiceover.mjs` and verify `web/assets/voice/manifest.json` and all `.m4a` files exist, are non-empty, and total audio folder size stays compact (`< 3.5 MB`).
2. Run `node --check` on `web/ui/voiceover.mjs`, `web/core/story/voiceover-en.mjs`, `web/ui/dialogue.mjs`, and `tools/generate-voiceover.mjs`.
3. Write and run a quick Node smoke check verifying that every single `inPersonBeats` ID across all 16 `STAGE_SCRIPTS` (`1-1`..`5-4`) and every `CUTSCENE_SCRIPTS` beat resolves to a non-empty idiomatic English string via `voiceover-en.mjs`, and `createVoiceover()` runs cleanly in headless Node without throwing!
