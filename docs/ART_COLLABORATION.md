# River Lab Art Collaboration Contract (V3.0 — Axis Studios "The Tall Grass" Chiaroscuro × 5.2 Fable 3D+Fine-Line Heritage)

## 1. Unified Master Visual Benchmark: Axis Studios *The Tall Grass* × 5.2 Fable 3D+Fine-Line

### 1.1 Master Painting & Lighting Reference (Mandatory Fetch Before Any Art/Shader/UI Work)
- **Canonical Reference Image**: `https://www.animationmagazine.net/wordpress/wp-content/uploads/AxisStudios_TallGrass_002-1-1000x600.jpg`
  *(Source: Netflix "Love, Death + Robots" S2E5 — "The Tall Grass", Axis Studios, Art Director Bram Sels)*
- **Four Non-Negotiable Visual Pillars Across All 2D Illustrations, Blender Plates, Real-Time WebGL2 3D Scenes & UI**:
  1. **Chiseled Planar Geometry（刀削般的几何块面结构）**: Architectural facades, highway landforms, vehicles, props, and facial structures are built with decisive, sculptural angular planes and crisp bevelled arrises — never puffy, rounded, or plastic.
  2. **Visible Impasto & Dry-Brush Texture（肉眼可见的厚涂与干刷笔触）**: Surfaces, clouds, puddles, and shadow transitions retain directional oil-knife impasto and tactile micro-bump relief. Aggressive AI smoothing or uncompensated `OPENIMAGEDENOISE` plastic wipe-out is strictly forbidden.
  3. **High-Contrast Chiaroscuro Rim Lighting（极高反差的戏剧明暗光比与冷暖色温对撞）**: Suppress flat diffuse ambient fill; carve forms with fierce warm sodium-amber / tungsten-gold key & rim light (`#E88B28` / `#F4A940`) slicing sharply across deep Prussian indigo (`#0D1B2A`) and cold slate-teal (`#1B3A4B`) shadows.
  4. **Gritty Americana Noir 35mm Film Grain（粗粝的美式黑色公路 35mm 胶片颗粒感）**: Every rendered plate (Blender Cycles Compositor), every real-time 3D viewport (`web/ui/art/webgl-scene-engine.mjs`), and every 2D photo/illustration must pass through an S-curve filmic contrast grade + organic multi-scale 35mm silver-halide film grain + subtle optical halation on bright practicals.
- **100% Banned Visual Failure Modes**:
  - Strictly NO anime / cel-shaded manga styling, NO glossy airbrushed plastic skin, NO flat low-contrast daylight photography without painterly chiaroscuro, and NO flat 2D Canvas clip-art doodles (`box()`, `oval()`, jagged 2D stroke skylines).

### 1.2 Signature Character & Prop Modeling Rule: 5.2 Fable `3D + 简笔画` (`3e9620a` Heritage)
- **Keep & Honor `cast.mjs` & `arm.mjs` Core Pipeline**:
  - All characters (table opponents, human dealers, FaceTime 3D callers & self-PiP, dialogue portraits) MUST use this project's signature **WebGL2 Raymarched 3D SDF sculptural forms + razor-thin (`1px–1.5px`) architectural pen contours** (`Silhouette + Crease + Material Border` in `web/ui/cast.mjs` and `web/ui/arm.mjs`), calibrated to chiseled American graphic-novel facial/body proportions (`cast-models.mjs`, `facetime-3d.mjs`).
  - Keep `web/css/table.css`, `seats.css`, `dock.css`, and `pad.css` physical material craft (warm-obsidian room, stitched leather rail, conic brushed brass/gold trim, woven felt) intact; never insert crude block/cylinder stick-figure mannequins into first-person architectural scenes (`cutscene-cg.mjs`).

### 1.3 Mandatory Web Reference Gate（强制先联网搜真实原型再施工）
- Before writing any UI/CSS, WebGL2/Blender 3D geometry, puzzle viewfinder, or 2D illustration, every agent MUST first perform live web searches / fetches (`search_web` / URL fetch) for:
  1. The *Tall Grass* reference URL above; and
  2. Authentic real-world prototypes of every depicted interface, landmark, trophy, document, license plate, or physical object (e.g., iOS 18 native `Messages / Camera / Photos EXIF`, `Chase & Zelle®`, `PokerAtlas`, `TwoPlusTwo`, Citadel Outlets Neo-Assyrian Lamassu wall, Baker 134ft 3-pole thermometer, Barstow Harvey House, Alhambra 1960s Dingbat tuck-under garage, CA DMV AB-516 temporary plate, Triton Trident, WSOP Mothership stage, 1990s Dunes clay chips, 1985 *English-Chinese Dictionary*). Never fabricate structures from vague memory.

---

## 2. Unified 3D Scene & Plate Relight Architecture (Blender Cycles + WebGL2)

1. **Real-Time WebGL2 3D Engine (`web/ui/art/webgl-scene-engine.mjs`)**:
   - Preserves all public exports (`MATERIAL`, `createSceneMesh`, `releaseWebGLSceneTargets`, `renderSceneMesh`, `renderWebGLScene`).
   - Enforces *Tall Grass* lighting & post-processing across all 5 acts: deep Prussian-indigo shadow ambient floor (`#0D1B2A` / `#1B3A4B`), crisp directional key/rim specular separation, subtle anisotropic brush-stroke surface modulation, S-curve filmic toe/shoulder contrast, split-toning (warm amber highlights vs Prussian-indigo shadows), practical halation, and visible organic 35mm luminance grain.
2. **Chapter 1 Blender Cycles Location Plates (`tools/blender-ch1-scenes.py` → `web/assets/backdrops/ch1_*.jpg` & `ch1_2_*.jpg`)**:
   - Lowers diffuse sky/world fill to prevent washed-out shadows; drives strong warm sodium-amber / sunset-gold key & rim practicals (`#E88B28` / `#F4A940`) against deep Prussian-blue / cold-teal shadow fill (`#0D1B2A` / `#1B3A4B`).
   - Retains tactile micro-surface bump/brush relief (preventing `OPENIMAGEDENOISE` from wiping surfaces into smooth plastic) and runs a multi-stage Blender Compositor chain: **Practical Halation (`FOG_GLOW`) → Split-Tone Lift/Gamma/Gain & S-Curve Contrast → Organic 35mm Film Grain Overlay**, saved at high-integrity JPEG quality so film grain is crisp without DCT blockiness.
3. **2D Photos & Act 2–5 Widescreen Backdrops (`tools/generate-tallgrass-illustrations.mjs`)**:
   - All net-new and future-upgraded `web/assets/photos/*.jpg` and `web/assets/backdrops/ch1_3_*`–`ch5_4_*.jpg` follow the exact *Tall Grass* thick-impasto oil brushwork + chiaroscuro color script + forensic text sharpness rules in `docs/asset_pipeline/04_GEMINI_IMAGE_PROMPT_BIBLE.md`.

---

## 3. Parallel Worker Non-Overlap Discipline & Preserved Module Contract
- Never modify `web/ui/cast.mjs` or `web/ui/arm.mjs` core contour shaders when extending character presets (`EXTRA_CAST_PRESETS`, `CAST_POSES`) or 3D environments (`SCENE_PAINTERS`, `getScenePainter`).
- Preserve all table theme contract exports in `web/ui/art/table-themes.mjs` (`TABLE_THEMES`, `resolveTableTheme`, `applyTableTheme`, `getTableTheme`) and theme selectors in `web/css/table-themes.css`.
- Every parallel Orca worker (`astra-phone-apps`, `astra-puzzle-mechanics`, `astra-3d-cast-and-scenes`, `astra-tallgrass-illustrations`, `astra-blender-relight`) must strictly obey its assigned disjoint writable file allowlist in `docs/asset_pipeline/dispatch_astra_1`–`5.md`.
