Astra Worker 3 (astra-3d-cast-and-scenes): 3D+Fine-Line Cast Models, FaceTime 3D & Tall Grass 3D Scenes/Tables

## 0. Mandatory Pre-Implementation Gate: Live Web Reference Research & Required Reading

### 0.1 Mandatory Web Reference Gate (HARD BLOCK — DO THIS BEFORE WRITING ANY CODE)
You MUST NOT invent real-world landmarks, casino stages, trophies, or visual lighting from memory or stereotypes. Before editing a single line of WebGL2 / JS / CSS, you MUST perform live web searches / fetches (`search_web` / URL fetch) for ALL 9 real-world references below and document the verified geometric/material details in your final report:
1. **Master Visual Benchmark (Axis Studios' *The Tall Grass*, Art Director Bram Sels)**: Fetch and inspect `https://www.animationmagazine.net/wordpress/wp-content/uploads/AxisStudios_TallGrass_002-1-1000x600.jpg` — extract its chiseled planar facets, visible painterly impasto & atmospheric volumetric shafts, and dramatic chiaroscuro split lighting (warm sodium-amber `#EBA04E` / `#D96538` slicing into deep Prussian blue / cold slate `#0D1826` / `#16283A`).
2. **Citadel Outlets along I-5 (Commerce, CA)**: Verify the Neo-Assyrian Palace of Sargon II sand-ochre battlement wall and carved **winged bull (Lamassu)** relief proportions (`1-2` `Exit 130` sunset shadow landmark).
3. **World's Tallest Thermometer (Baker, CA)**: Verify the **134-foot three-pole steel truss tower** along I-15, curved top degree crown, and vertical red digital bulb column (`1-3`).
4. **Casa del Desierto / Harvey House (Barstow, CA)**: Verify the Spanish Renaissance red-brick facade, cream stone arched colonnade, and twin towers (`2-3`).
5. **1960s Alhambra / SGV Dingbat Apartment**: Verify the two-story stucco overhang supported by thin pipe columns over a ground-floor **tuck-under corrugated roll-up garage** (`1-1` & `1-2` Uncle Zhou's garage).
6. **Wynn / Encore Las Vegas North Porte-Cochere & California DMV AB-516 Paper Temporary Plate**: Verify the warm gold valet canopy geometry and white-paper temporary plate layout (`BD94K21` on the Black Bentley in `2-2`).
7. **Port Olímpic (Barcelona)**: Verify the bright Mediterranean white seawall, marina masts, and Frank Gehry's giant **golden mesh fish sculpture (*El Peix*)** (`4-3`).
8. **Triton Poker Trident Trophy & WSOP Horseshoe "Mothership" Final Table Stage**: Verify the mirror-gold sculptural Trident trophy + 8-seat glowing RFID bezels (`5-1`/`5-2`) and the circular arena lighting rig, 10K gold Main Event bracelet, and `$10M` cash bricks of the WSOP Mothership stage (`5-4`).
9. **1990s Dunes Casino Compression-Molded Clay Chips & `Leuchtturm1917 / Moleskine` A5 Black Hardbound 5mm Grid Notebook**: Verify the 6-spot edge inlays and recessed center medallion of vintage Vegas `$500` clay chips (`ITEM_MOJAVE_GHOST_CHIP`) and the elastic-band rounded black cover + cream `5mm` squared paper of the Black Grid Notebook.

### 0.2 Mandatory Local Spec & Codebase Reading (Read in Full Before Coding)
Working directory: `/Users/xzmini98/Documents/Codex/2026-10-16/new-chat/outputs/river-lab`
Read these authoritative files first:
1. `CLAUDE.md` & `docs/ART_COLLABORATION.md` (v3 canonical rules + 5.2 Fable 3D SDF + fine architectural pen contour pipeline)
2. `docs/asset_pipeline/03_ASTRA_SPEC_3D_CHARACTERS_AND_SCENES.md` (**your complete line-by-line engineering specification — implement every section §§0–5 in full**)
3. `docs/phone_universe/00_MASTER_INDEX_AND_AUDIT.md` (16-stage timeline, character roster, `G1–G5` visual gates)
4. Read read-only core shaders `web/ui/cast.mjs`, `web/ui/arm.mjs`, `web/ui/art/webgl-scene-engine.mjs`, all 6 of your target files (`web/ui/art/cast-models.mjs`, `facetime-3d.mjs`, `cutscene-cg.mjs`, `scene-painters.mjs`, `table-themes.mjs`, `web/css/table-themes.css`), and `tests/e2e-endgame-art.test.mjs` before editing.

---

## 1. Strict Disjoint File Ownership & Read-Only Asset Protection Lock

### 1.1 Exclusive Writable File Allowlist (ONLY THESE 6 FILES)
You are running in parallel with 3 other Astra workers in the shared workspace. You may **ONLY edit** these exact **6 files**:
- `web/ui/art/cast-models.mjs`
- `web/ui/art/facetime-3d.mjs`
- `web/ui/art/cutscene-cg.mjs`
- `web/ui/art/scene-painters.mjs`
- `web/ui/art/table-themes.mjs`
- `web/css/table-themes.css`

### 1.2 Local Existing Assets & Core Engine Protection List (Read-Only / Reuse — ZERO OVERWRITE)
- **Strictly Forbidden Core & Sibling Files**: Do NOT touch `web/ui/cast.mjs` (keep core Raymarched SDF + `1px–1.5px` silhouette/crease/border pen shader untouched!), `web/ui/arm.mjs`, `web/ui/dealer.mjs`, `web/ui/art/webgl-scene-engine.mjs`, `web/ui/art/table-montage-3d.mjs`, `web/css/table.css`, `web/css/seats.css`, `web/ui/screenlife-ch1*-views.mjs`, `web/index.html`, `package.json`, `build.mjs`, `tests/**`, `docs/**`, Worker 1/2/4 files, or **any file inside `web/assets/**`**.
- **Preserve All Existing Local Media References**: All 22 existing Act 1 backdrops in `web/assets/backdrops/` (`title_cover_ghibli.jpg`, 13 `ch1_*.jpg`, 8 `ch1_2_*.jpg`) and their existing `plate(...)` hybrid scene bindings in `cutscene-cg.mjs` MUST remain 100% intact and functional (and you may bind Worker 4's net-new `ch1_3_*`–`ch5_4_*` backdrop paths only with full procedural 3D WebGL2 mesh + painterly fallback so missing image files never cause errors or blank frames).

---

## 2. Core Engineering Scope (Implement `03_ASTRA_SPEC_3D_CHARACTERS_AND_SCENES.md` in Full)

1. **`cast-models.mjs` — `3D + 简笔画` Sculpted American Planar Cast Library**:
   - Strictly use `cast.mjs`'s `figure(skin, hair, cloth, kind, face, tone)` & `BEAUTY_GLSL` parameters with chiseled cheekbones, jawlines, and chiaroscuro rim tones.
   - Add/calibrate full v3 presets: `Justin` / `陈廷` / `Justinian` (`justin_hoodie`, `justin_vegas`, `justin_champion`), `Danny` (`DannyHome`, `DannyVegas`, `DannySuit`, plus haggard Act 5 `DannyHaggard`), `Zoey` (`zoey_pier_sunset`, `zoey_ny_hotel`, `zoey_tv_studio`, `zoey_rooftop_bar`, `zoey_koreatown`, `zoey_mojave_dawn`), `Sora` (**strictly Act 2+ only — zero Act 1 rendering**: `SoraVegas`, `Sora_vault`, `Sora_barcelona`, `Sora_jeju`), `老妈` / `Mom`, `老陈头` / `Dad`, `周叔` / `UncleZhou`, **`烧腊陈叔` / `UncleChen`**, `物流老赵`, `贴膜阿强`, `月嫂林姐`, `老 Ray` / `OldRay`, `Victor Hale` / `Victor_jeju`, `Marcus Cole` / `MarcusVault`, `Tony Lin`, `老臧`, `Mark Miller`, `Ryan`, `阿杰`, `Kevin`, `Oliver`, `谈轩` (plus `谭轩` alias), and world pros (`Linus`, `Galfond`, `Jungleman`, `Adrian Mateos`, `Stephen Chidwick`, `Fedor Holz`, `Jason Koon`, `Phil Ivey`, `Daniel Negreanu`).
2. **`facetime-3d.mjs` — Dual-Pass 3D Room + 3D SDF Character Video Calls & Rear-Flip PiP**:
   - Preserve all 14 existing `FACETIME_PRESETS` (including rotating ceiling-fan shadow in `interviewer_ryan` and rotating Santa Monica Ferris wheel lights in `zoey_pier_sunset`) and 6 `SELF_PIP_PRESETS`.
   - Add 3 net-new remote presets: `zoey_ny_rain_window`, `zoey_atlantic_night`, and **`mom_dad_mojave_carplay`** (`5-4` `G5` Beijing summer night dining room with steaming pickled-cabbage pork dumplings + Mom & Dad together on screen).
   - Add 4 net-new `SELF_PIP_PRESETS` with full `flipped: true` rear-camera 3D object views: `vegas_suite_neon`, **`taipei_trophy_desk`** (`4-2` rear camera showing first Asian Main Event silver trophy on desk), `barcelona_balcony`, and **`mojave_civic_dawn`** (`5-4` clean white Honda Civic cockpit + two hot Americanos + WSOP gold bracelet glinting in Mojave sunrise).
3. **`cutscene-cg.mjs` & `scene-painters.mjs` — *Tall Grass* Palettes & 13 Net-New Pure 3D WebGL2 Shots**:
   - Upgrade `TALL_GRASS_PALETTES` across all 11 regional keys (`bay_rain` through `jeju`), fix the inverted `2-2` / `2-3` stage-scene mapping, and **never use flat 2D `box()/oval()` cartoon outlines or low-poly stick-figure mannequins** (first-person architectural/vehicular/still-life 3D geometry via `createSceneMesh` + `renderSceneMesh`, plus clean borderless painterly chiaroscuro 2D canvas fallback when WebGL2 context is unavailable in headless tests).
   - Implement all **13 net-new 3D narrative CG painters** specified in `03` §4.1: `cg_1_3_baker_thermometer` (`088°F`), `cg_2_1_drained_pool_motel` (204 room + Gideon Bible), `cg_2_1_spring_mtn_ramen` (Old Ray's brass Zippo), `cg_2_1_bellagio_garage_5f`, `cg_2_2_mojave_exit1_diner` (4 AM cherry pie & black coffee), `cg_2_2_wynn_lounge_and_valet` (Black Bentley `BD94K21`), `cg_2_3_barstow_harvey_locker19`, **`cg_3_2_bulletproof_gas_window`** (2 AM torrential rain, scratched yellow bulletproof drawer with wet `$10` bill & red `DECLINED` pump), `cg_4_1_cracked_laptop_grind` (spiderweb-cracked screen + Black Grid Notebook), **`cg_5_4_horseshoe_backstreet_mist`** (`05:12 AM` street-sweeper water mist Tyndall shafts + suitcase wheel track), `cg_5_4_mothership_arena`, `cg_5_4_mojave_white_civic_dawn`, and `cg_5_4_penthouse_solitude`.
4. **`table-themes.mjs` & `table-themes.css` — v3 Venue Calibration, 3 New Tables & 6 Signature 3D Props**:
   - **Purge every trace of `Hustler / HCL`** (`wspt_tv_baller` → `STRIP STUDIO LIVE · LAS VEGAS · $50/$100 FEATURE` on `2-2`), calibrate `2-3` → `wspt_6max` (`WSOP VEGAS · $3,000 · SIX-MAX FEATURE`), keep `jeju_gpc_squid` intact for `kpc-squid` mode, and add `gardena_local`, `bicycle_yellow_chip` (royal sapphire felt + bright yellow `$5` racks), and `wsop_mothership_final` (bound to `5-4`) with matching physical CSS leather/wood/metal rules.
   - Implement the 6 signature 3D props (`ITEM_MOJAVE_GHOST_CHIP` `1998` weathered clay silver-core `$500` card-guard rendered when `career.flags?.itemGhostChip` or `ITEM_MOJAVE_GHOST_CHIP` is truthy, Black Hardcover Grid Notebook, 8 black binder clips + Maxim's red mooncake tin, green magnetic Faraday pouch vs red tamper-evident bag, `3-2` `12:00` Seat 4 & `3:00` Seat 1 clock-tell card protectors, and the 4 Grand Slam trophies/bracelet).

---

## 3. Mandatory Regression Invariants (`tests/e2e-endgame-art.test.mjs` & `tests/run.mjs`)

Keep 100% backward compatibility with all existing automated tests:
- `cast-models.mjs`: Keep `EXTRA_CAST_PRESETS` (`>= 14` entries, **retaining legacy compatibility alias keys `['DannyCoach', 'elenaTrap', 'marcusTrap', 'llin', 'ghostK', '房东林叔']` pointing to valid `Sora`/mentor/villain presets so `e2e-endgame-art.test.mjs` passes**) and `CAST_POSES` (`['sitting', 'coach_standing', 'trap_watch', 'corridor_lean']` + dialogue poses).
- `cutscene-cg.mjs`: Retain `['cg_lab_layoff', 'cg_sgv_bedroom_desk', 'cg_danny_doorway', 'cg_valley_accord_drive', 'cg_sgv_club_cage', 'cg_act9_main_tunnel']`, `paintZhouGarageRoom`, `paintChapterRoom`, `CUTSCENE_CG_PAINTERS`, and `getCutscenePainter`.
- `facetime-3d.mjs`: Retain `renderFaceTimeRemote`, `renderFaceTimeSelf`, `pauseFaceTimeRenderer`, `SELF_PIP_PRESETS`, and `FACETIME_PRESETS`.
- `scene-painters.mjs`: Retain `SCENE_PAINTERS` (`>= 36` non-city keys covering every `CITIES`, `STAGES[].sceneId`, and `STAGE_SCRIPTS[].sceneId`) and `getScenePainter`, safely callable on a mock 2D canvas context without WebGL2.
- `table-themes.mjs` & `table-themes.css`: Retain `TABLE_THEMES` (`>= 12`), `resolveTableTheme`, `getTableTheme`, `applyTableTheme`, required fields `['id', 'title', 'sub', 'felt', 'rail', 'chipSet', 'badge', 'props', 'dealerType', 'lightingKey', 'cssClass']`, distinct theme IDs across `1-1`/`1-2`/`1-3`, `2-3`/`3-2`, `5-2`/`5-4`, and `.table[data-theme=` + `.stage[data-theme=` CSS selectors.

---

## 4. Verification Commands (Must All Pass 100% Before Completion)

Run all of the following in `/Users/xzmini98/Documents/Codex/2026-10-16/new-chat/outputs/river-lab`:
```bash
# 1. Verify ONLY your 6 allowed files were modified (0 changes in web/assets/** or cast.mjs/arm.mjs)
git status --short

# 2. Verify module exports, stage 2-2/2-3 fix, new presets/CGs, and zero banned Hustler/non-native chat/obsolete protagonist strings
node -e '
import("node:fs").then(async (fs) => {
  const cm = await import("./web/ui/art/cast-models.mjs");
  const ft = await import("./web/ui/art/facetime-3d.mjs");
  const cg = await import("./web/ui/art/cutscene-cg.mjs");
  const sp = await import("./web/ui/art/scene-painters.mjs");
  const tt = await import("./web/ui/art/table-themes.mjs");
  for (const k of ["Justin","烧腊陈叔","Victor Hale","Marcus Cole","老 Ray","Sora","DannyHaggard","DannyCoach","elenaTrap","marcusTrap","llin","ghostK","房东林叔"]) {
    if (!cm.EXTRA_CAST_PRESETS[k]) throw new Error("Missing cast preset: " + k);
  }
  for (const k of ["zoey_pier_sunset","zoey_ny_rain_window","zoey_atlantic_night","mom_dad_mojave_carplay"]) {
    if (!ft.FACETIME_PRESETS.includes(k)) throw new Error("Missing FaceTime preset: " + k);
  }
  for (const k of ["taipei_trophy_desk","mojave_civic_dawn"]) {
    if (!ft.SELF_PIP_PRESETS.includes(k)) throw new Error("Missing Self PiP preset: " + k);
  }
  if (tt.resolveTableTheme("2-2").id !== "wspt_tv_baller" || /hustler/i.test(tt.resolveTableTheme("2-2").title)) throw new Error("2-2 theme calibration failed");
  if (tt.resolveTableTheme("2-3").id !== "wspt_6max") throw new Error("2-3 theme calibration failed");
  if (tt.resolveTableTheme("5-4").id !== "wsop_mothership_final") throw new Error("5-4 mothership theme missing");
  if (typeof cg.getCutscenePainter("cg_5_4_horseshoe_backstreet_mist") !== "function") throw new Error("Missing new CG painter");
  const banned = new RegExp(["hustler","We"+"Chat","\\u5fae\\u4fe1","\\u9648\\u9ed8","\\u963f\\u54f2"].join("|"), "i");
  for (const f of ["web/ui/art/cast-models.mjs","web/ui/art/facetime-3d.mjs","web/ui/art/cutscene-cg.mjs","web/ui/art/scene-painters.mjs","web/ui/art/table-themes.mjs","web/css/table-themes.css"]) {
    if (banned.test(fs.readFileSync(f, "utf8"))) throw new Error("Banned legacy token in " + f);
  }
  console.log("ASTRA_WORKER_3_ALL_CONTRACTS_OK");
});
'

# 3. Run unit tests, endgame art E2E suite, and bundle build
node tests/run.mjs
node tests/e2e-endgame-art.test.mjs
node build.mjs
```

Placement: this machine (local), the user named it.