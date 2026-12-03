Astra Worker 4 (astra-tallgrass-illustrations): Axis Studios Tall Grass Painterly Illustrations & Forensic Photos Suite

## 0. Mandatory Pre-Implementation Gate: Live Web Reference Research & Zero-Overwrite Contract

### 0.1 Mandatory Web Reference Gate (HARD BLOCK — DO THIS BEFORE WRITING CODE OR GENERATING ANY IMAGE)
You MUST NOT draw landmarks, license plates, dictionaries, casino artifacts, or food/receipt props from memory or guesswork. Before writing `tools/generate-tallgrass-illustrations.mjs` or rendering a single asset, you MUST perform live web fetches / searches (`search_web` / URL fetch) for ALL items below and record your verified visual notes in your final report:
1. **Mandatory Master Visual Reference Image (MUST FETCH & DISSECT FIRST)**:
   Fetch `https://www.animationmagazine.net/wordpress/wp-content/uploads/AxisStudios_TallGrass_002-1-1000x600.jpg` (Netflix *Love, Death + Robots* S2E5 **《The Tall Grass / 高草丛》**, Axis Studios, Art Director Bram Sels).
   - **Required Visual DNA Across Every Asset**: Stylized American neo-noir & Southwest road-movie thick-impasto oil illustration ("every frame a painting") — chiseled angular planar geometry, visible directional oil-knife & dry-brush canvas strokes, dramatic chiaroscuro rim lighting contrasting warm sodium-amber (`#E88B28` / `#F4A940`) and tungsten gold against deep Prussian indigo (`#0D1B2A`), slate teal (`#1B3A4B`), and asphalt shadow, tactile 35mm film grain. **Strictly NO anime, NO cel-shading, NO plastic airbrushed skin, NO flat clip-art vector doodles, NO watermarks.**
2. **Real-World Object & Landmark Prototypes (Verify via Web Search Before Drawing)**:
   - Citadel Outlets I-5 (Commerce, CA) Neo-Assyrian winged-bull (Lamassu) stone relief wall;
   - California DMV AB-516 white paper temporary license plate layout + Wynn Encore North VIP valet porte-cochere + Van Nuys Airport (`KVNY`) hangar windshield decal;
   - Baker, CA 134-foot three-pole World's Tallest Thermometer & brass plaque + Barstow Casa del Desierto (Harvey House) red-brick arched colonnade;
   - 1985 Shanghai Translation Publishing House (*上海译文出版社*) hardcover two-column *English-Chinese Dictionary* (*英华大词典*) interior typography;
   - Joshua Tree / 29 Palms blooming yellow cholla cactus & green reflective highway milepost + 1990s Dunes Casino Las Vegas clay `$5,000` chip with edge spots;
   - Cantonese stainless-steel roast duck oven + Savoy Kitchen Alhambra `CASH ONLY` sign + Costco `$4.99` black-base clear-dome rotisserie chicken container + Tacos El Gordo vertical *al pastor* pork spit + The Commerce Casino red/gold player card + Leuchtturm1917 `5mm` squared black hardcover notebook.

### 0.2 Mandatory Local Spec Reading
Working directory: `/Users/xzmini98/Documents/Codex/2026-10-16/new-chat/outputs/river-lab`
Read these authoritative documents in full before coding:
1. `docs/asset_pipeline/04_GEMINI_IMAGE_PROMPT_BIBLE.md` (**your complete asset-by-asset specification — contains all 103 protected filenames, all 61+2 net-new `photos` specs, all 16 net-new `backdrops` specs, exact prompts, dimensions, and UV hotspot coordinates!**)
2. `CLAUDE.md` (v3 rules: 100% native iOS ecosystem — strictly zero non-native domestic chat UI, QR codes, red-packet graphics, or obsolete character names inside any image).

---

## 1. Strict Disjoint File Ownership & SHA-256 Zero-Overwrite Hard Lock

### 1.1 Exclusive Writable File Allowlist
You are running in parallel with 3 other Astra workers in the shared workspace. You may **ONLY create**:
- `tools/generate-tallgrass-illustrations.mjs` *(net-new incremental generator & validator script)*
- **Net-new missing `.jpg` files ONLY** inside `web/assets/photos/` (**61 primary files + 2 non-overwriting alias copies = 63 files**)
- **Net-new missing `.jpg` files ONLY** inside `web/assets/backdrops/` (**16 files**)

### 1.2 Hard Read-Only Protection Lock on All 103 Existing Visual Assets (ZERO BYTES MODIFIED!)
- `web/assets/photos/` already contains **81 protected files** (`ig_zoey_*`, `ig_kevin_openai_lobby.jpg`, `zoey_*`, `sora_*`, `mom_*`, `dad_*`, `danny_*`, `taipei_*`, `barcelona_*`, `macau_*`, `jeju_*`, `wsop_*`, etc.) and `web/assets/backdrops/` already contains **22 protected Act 1 backdrops** (`title_cover_ghibli.jpg`, `ch1_*`, `ch1_2_*`).
- **CRITICAL PROHIBITIONS**:
  1. **NEVER modify or execute `tools/generate-story-photos.mjs`** (it overwrites existing files!).
  2. **NEVER touch** `web/ui/**`, `web/css/**`, `web/core/**`, `web/index.html`, `package.json`, `build.mjs`, `tests/**`, `docs/**`, `web/assets/bgm/**` (10 `.m4a` files), or `web/assets/voice/**` (1,139 files).
  3. Inside `tools/generate-tallgrass-illustrations.mjs`, you MUST:
     - Snapshot SHA-256 digests of every pre-existing file in `web/assets/photos` and `web/assets/backdrops` at startup;
     - Guard every single output path with `if (fs.existsSync(outPath)) { console.log('[SKIP PROTECTED]', outPath); continue; }`;
     - Re-verify all pre-existing SHA-256 digests at completion and throw `[FATAL]` if even 1 byte changed!

---

## 2. Complete Net-New Asset Manifest to Generate (`04_GEMINI_IMAGE_PROMPT_BIBLE.md` §§2–4)

Use OpenAI Image generation (`gpt-image-1` if API key & network are available in environment) or a high-craft multi-layer *Tall Grass* oil-impasto procedural renderer (directional planar facets, chiaroscuro lighting gradients, anisotropic brush-stroke FBM / SVG `feTurbulence` + `feDisplacementMap` + crisp forensic typography rasterized to real high-bitrate JPEG `> 25KB` via macOS `/usr/bin/sips` or HTML5/CoreGraphics — **never output blank placeholder boxes or tiny stub JPEGs, and ensure every forensic clue string is razor-sharp and 100% legible at its exact normalized UV `{x, y, r}` coordinate!**):

### 2.1 Net-New `web/assets/photos/` — Tier P0 Forensic & Optical Scan Originals (15 Files · Exact UV Lock!)
1. `ig_mojave_exit130_rain.jpg` (`1080×1350`) — I-5 Assyrian winged-bull puddle reflection at 17:45 sunset; UV `{x:0.18, y:0.74, r:0.12}` crisp text: `EXIT 130 · LA-130-19` & `WING-L4 // 17:45 SUNSET SHADOW`.
2. `zoey_wynn_bentley_200mm.jpg` (`1440×960`) — 200mm f/2.8 night valet shot of Black Bentley with Justin, Sora (crimson backless silk), and Victor Hale in rear window; **3 exact UV hotspots**: `{x:0.72, y:0.66, r:0.11}` CA paper temp plate `CA TEMP · BD94K21` (`VESPERA FLEET LLC // COLDWATER CYN`), `{x:0.54, y:0.41, r:0.09}` windshield decal `KVNY - HANGAR 7`, `{x:0.33, y:0.58, r:0.09}` white circular IV medical tape pad on back of Justin's left hand.
3. `x_null_bldg4_whiteboard.jpg` (`2048×1152`) — 3:30 AM Silicon Valley Bldg 4 breakroom whiteboard; UV `{x:0.81, y:0.79, r:0.13}` un-erased blue marker: `JIRA-RISK-8841 // BOT_TRAFFIC_31%_UNBILLED`.
4. `danny_fake_blowout_tire.jpg` (`1280×960`) — Shredded run-flat tire on lift; UV `{x:0.65, y:0.72, r:0.15}` dry autumn red maple leaves + `OHIO` license plate on brick wall.
5. `notebook_p19_clock_muck.jpg` (`1080×1350`) — Black 5mm squared notebook `P.19` with amber chicken-grease smudge & black ink clock-face poker diagram: `12:00 = A♠ DEAD (Seat 4)`, `03:00 = J♠ DEAD (Seat 2)`, `Board: T♠ 7♠ 3♣ 2♠ 5♦`, `K♠ 8♠ -> 100% NUTS vs Q♠ 9♠`.
6. `dad_1985_dict_checkraise.jpg` (`1080×1440`) — 3:40 AM Beijing study desk pierced by warm flashlight beam; UV `{x:0.48, y:0.52, r:0.18}` 1985 *English-Chinese Dictionary* with pencil marks on `check` & `raise` + cigarette silver-foil note `check-raise = 检查并举起` + black-rimmed reading glasses.
7. `equinox_joshua_tree_mile114.jpg` (`1280×960`) — Joshua Tree night sky, 1998 pickup tailgate with two dented steaming aluminum mugs, headlights hitting green milepost `MILE 114` & yellow cholla blossoms.
8. `zoey_vespera_court_redacted.jpg` (`960×1280`) — Heavily redacted filing reading `SUPERIOR COURT OF CALIFORNIA · COUNTY OF LOS ANGELES` & `VESPERA FLEET LLC` (**strictly NO Cayman / Vespera Ridge / $400k text!**).
9. `zoey_cayman_vespera_flow.jpg` (`1280×960`) — SGV diner table diagram linking `VESPERA FLEET LLC (CA)` → `VESPERA RIDGE LP (CAYMAN)` → `ARCHIPELAGO CLEARING (MANILA)`.
10. `pz_cam_baker_thermometer.jpg` (`1080×1920`) — 3-pole 134ft Baker Thermometer; UV `{x:0.50, y:0.78, r:0.15}` brass plaque: `HEIGHT: 134 FEET — 134°F RECORD (1913)`.
11. `pz_cam_pawn_hamilton_0419.jpg` (`1280×960`) — Silver Dollar Pawn mesh window; UV `{x:0.22, y:0.76, r:0.13}` cracked brass Hamilton pocket watch stopped at `04:19` on red pawn ticket `TICKET #LV-0919 · SMS +1 (702) 555-0173`.
12. `pz_cam_room204_bible.jpg` (`1280×960`) — Motel 204 open Gideons Bible at `Psalms 37:21`; UV `{x:0.62, y:0.24, r:0.16}` fineliner margin formula: `Pass = [Worst Hand] + [Year Binion's Lost WSOP]`.
13. `mojave_ghost_chip_1998.jpg` (`1080×1080`) — Open blue tin box in desert sunset holding weathered 1998 silver-inlay clay chip `DESERT MIRAGE 1998 · $5,000`.
14. `clara_caltech_dome_dawn.jpg` (`1280×960`) — Pasadena observatory dome at golden dawn with restored `04:19` brass pocket watch on windowsill.
15. `pz_cam_i5_assyrian_wall.jpg` (`1280×720`) — `3.0×` raking sunset close-up of Assyrian winged-bull pillar base; UV `{x:0.31, y:0.68, r:0.14}` shadow-revealed chiseled plate: `760-555-0198` & `* PIN = TALLEST °F + FROZEN NIGHT #`.

### 2.2 Net-New `web/assets/photos/` — Tier P1 Native `Messages` Attachments (29 Files)
`str_wu_stove_macro.jpg` (`1280×960`, UV `{x:0.50, y:0.50, r:0.20}` tiny grease dot on stainless steel), `notebook_p1_uncle_chen_seatmap.jpg` (`1080×1350`), `ajie_frozen_dumplings_cursor.jpg` (`1280×960`), `ajie_robinhood_cancelled.jpg` (`960×1280`), `justin_notebook_wanglaoji.jpg` (`1080×1080`), `danny_commerce_card_worn.jpg` (`1280×960`), `zoey_ny_2am_desk_rain.jpg` (`1280×960`), `zoey_ifc_ticket_stub.jpg` (`960×1280`), `kevin_sf_fog_tums.jpg` (`1280×960`), `dad_justinian_corpus_book.jpg` (`1080×1350`), `danny_duffel_monitors_packed.jpg` (`1280×960`), `ray_mojave_cherry_pie.jpg` (`1280×960`), `mom_zygocactus_balcony.jpg` (`1080×1350`), `sora_tacos_heels_35mm.jpg` (`1080×1350`), `noah_48s_kde_plot.jpg` (`1280×960`), `danny_medline_termination.jpg` (`960×1280`), `uncle_chen_space_roaster_ducks.jpg` (`1080×1350`), `mom_summer_iced_watermelon.jpg` (`1080×1080`), `marty_final_draft_monitor.jpg` (`1280×960`), `danny_doordash_90days.jpg` (`960×1280`), `danny_taipei_fake_invoice.jpg` (`960×1280`), `danny_handwritten_iou.jpg` (`960×1280`), `zoey_quarter_coin_gaudi.jpg` (`1080×1080`), `zoey_wallet_quarter_kept.jpg` (`1080×1080`), `sora_jeju_triton_35mm_leak.jpg` (`1280×960`), `zhou_sgv_14group_scam_shot.jpg` (`960×1280`), `zhou_street_iou_ledger.jpg` (`1080×1350`), `zhou_688_champion_watch_party.jpg` (`1280×960`), `marty_whiskey_salute_tv.jpg` (`1280×960`).

### 2.3 Net-New `web/assets/photos/` — Tier P2 Instagram Avatars & World Feeds (17 Files + 2 Safe Alias Copies)
- **17 Primary IG Files**: `ig_zoey_bar_2.jpg` (`1080×1080`, fixing `state-graph.mjs:284`), `ig_kevin_avatar.jpg` (`512×512`), `ig_sora_avatar.jpg` (`512×512`), `ig_mojave_grain_avatar.jpg` (`512×512`), `ig_graveyard_dealer_avatar.jpg` (`512×512`), `ig_sgv_wokhei_avatar.jpg` (`512×512`), `ig_last_exit_books_avatar.jpg` (`512×512`), `ig_sgv_688_roast_duck.jpg` (`1080×1080`), `ig_dealer_graveyard_rack.jpg` (`1080×1080`), `ig_sora_story_30k_cash_bricks.jpg` (`1080×1920`), `ig_mojave_bulletproof_gas.jpg` (`1080×1080`), `ig_books_carver_rain.jpg` (`1080×1080`), `ig_zoey_barcelona_two_coffees.jpg` (`1080×1080`), `ig_zoey_jeju_frontpage.jpg` (`1080×1350`, `THE CLOCKWORK MUCK`), `ig_kevin_wsop_tv_tribute.jpg` (`1080×1350`), `ig_zoey_barcelona_notebook.jpg` (`1080×1080`), `ig_kevin_3am_pagerduty.jpg` (`1080×1080`).
- **2 Safe Compatibility Alias Copies** (only if target does not exist): copy `ig_mojave_exit130_rain.jpg` → `citadel_puddle_reflection.jpg` and `zoey_wynn_bentley_200mm.jpg` → `wynn_valet_telephoto.jpg`.

### 2.4 Net-New `web/assets/backdrops/` — Stages `1-3` Through `5-4` Widescreen Backdrops (16 Files · `1280×720`)
`ch1_3_alhambra_dual_monitor_night.jpg`, `ch1_3_mojave_baker_thermometer.jpg`, `ch2_1_vegas_drained_pool_motel.jpg`, `ch2_1_vegas_pawnshop_night.jpg`, `ch2_2_wynn_private_salon_gold.jpg`, `ch2_3_barstow_harvey_house_dusk.jpg`, `ch3_1_mulholland_fog_glasshouse.jpg`, `ch3_2_valley_76_bulletproof_rain.jpg`, `ch3_2_valley_star_motel_chicken.jpg`, `ch4_1_cracked_laptop_90days_dawn.jpg`, `ch4_2_taipei_bade_rain_arcade.jpg`, `ch4_3_barcelona_port_olimpic_sun.jpg`, `ch4_4_macau_typhoon8_bridge.jpg`, `ch5_1_jeju_seogwipo_basalt_rfid.jpg`, `ch5_4_wsop_mothership_final_stage.jpg`, `ch5_4_mojave_white_civic_highway_dawn.jpg`.

---

## 3. Verification Commands (Must All Pass 100% Before Completion)

Run all of the following in `/Users/xzmini98/Documents/Codex/2026-10-16/new-chat/outputs/river-lab`:
```bash
# 1. Run incremental generator (with built-in pre/post SHA-256 lock on all 103 pre-existing files)
node tools/generate-tallgrass-illustrations.mjs

# 2. Verify ZERO tracked existing media files or legacy scripts were modified
git diff --name-only web/assets/photos web/assets/backdrops tools/generate-story-photos.mjs

# 3. Validate every new JPEG header (0xFFD8..0xFFD9), file size (> 15KB), and exact total counts (81+63=144 in photos, 22+16=38 in backdrops)
node -e '
const fs = require("fs"), path = require("path");
for (const dir of ["web/assets/photos", "web/assets/backdrops"]) {
  for (const f of fs.readdirSync(dir)) {
    if (!f.endsWith(".jpg")) continue;
    const b = fs.readFileSync(path.join(dir, f));
    if (b.length < 15000 || b.readUInt16BE(0) !== 0xffd8 || b.readUInt16BE(b.length - 2) !== 0xffd9) {
      throw new Error("Invalid or undersized JPEG: " + dir + "/" + f + " (" + b.length + " bytes)");
    }
  }
}
console.log("WORKER_4_ASSETS_OK — photos:", fs.readdirSync("web/assets/photos").length, "backdrops:", fs.readdirSync("web/assets/backdrops").length);
'
```

Placement: this machine (local), the user named it.