# Orca Worker 1 Spec: Sora/Elena 御姐 3D Beauty Overhaul, World Legends Cast & 35mm Film Photo Assets

## Strict Workspace & File Ownership Rules
- You are running in the shared repository `/Users/xzmini98/Documents/Codex/2026-10-16/new-chat/outputs/river-lab` alongside sibling workers.
- **NEVER run `git checkout`, `git reset`, `git clean`, or `git stash`**.
- **ONLY create or modify these exact files**:
  1. `web/ui/art/cast-models.mjs`
  2. `web/ui/cast.mjs`
  3. `web/ui/art/facetime-3d.mjs`
  4. `web/core/personalities.mjs`
  5. `tools/generate-story-photos.mjs` (new script)
  6. New `.jpg` files in `web/assets/photos/` listed below (do NOT delete existing `.jpg` files).
- Do NOT touch `web/index.html`, `web/main.mjs`, `web/ui/phone*.mjs`, `web/ui/table-view.mjs`, `web/ui/codex.mjs`, or `web/core/story/*.mjs`.

---

## Task 1: Glamorous *Onee-san* (御姐) 3D Overhaul for Sora / Elena (`cast.mjs`, `cast-models.mjs`, `facetime-3d.mjs`)

### Current Problem
In `web/ui/art/cast-models.mjs` (lines 14-16), `soraCamera` uses `[3, 4, 0, -0.44]` (Mom's low-bun + kitchen apron!) and in `web/ui/cast.mjs` & `web/ui/art/facetime-3d.mjs`, female characters share the exact male boxy skull, thick neck, wide shoulders, plain dot eyes, and unpainted mouth. As a result, Sora/Elena looks plain/masculine instead of a captivating, high-fashion *onee-san* (成熟冷艳御姐) whom players can fall in love with.

### Required Upgrade
1. **Feminine Silhouette & Facial Sculpting (in both `web/ui/cast.mjs` and `web/ui/art/facetime-3d.mjs` SDF/shader logic)**:
   - Support a feminine beauty flag / rig morphology (activated for `sora`, `Sora*`, `elena`, `Elena*`, and `sora_port` / `sora_darkroom` / `elena_barcelona` FaceTime presets):
     - **Refined V-tapered lower jaw & softly sculpted high cheekbones**, narrower chin, smaller delicate nose bridge;
     - **Slender swan neck & narrower sloped shoulders** with subtle collarbone / V-neck lapel or silk blouse drape;
     - **Expressive *onee-san* eye & lip ink**: almond-shaped eyes with a crisp winged upper-lash ink stroke (`眼尾微挑眼线/长睫毛`), subtle warm eye catchlight, arched slender eyebrows, and a tasteful muted rose-berry lip tint (`冷调玫瑰豆沙唇色`, still clean Fable 5.2 cel-ink aesthetic — zero uncanny photorealistic teeth);
     - **Voluminous glamorous hair silhouettes**:
       - `soraCamera` / `Sora` / `sora_port`: effortless asymmetric side-parted long wavy dark espresso hair (`微卷侧分大波浪长发`) cascading past one shoulder + subtle champagne-gold ear cuff / small hoop earring, dressed in a tailored charcoal blazer over a black silk camisole;
       - `elena` / `Elena` / `elenaTrap`: sleek, high-status dark obsidian tailored suit / off-shoulder evening lapel with side-swept glamorous waves + subtle gold drop earring, rose-berry lip.
2. **New FaceTime Presets in `web/ui/art/facetime-3d.mjs`**:
   - Keep all existing `FACETIME_PRESETS` (`'mom_kitchen'`, `'mom_balcony_day'`, `'danny_corridor'`, `'sora_port'`, `'arron_macau'`) working, upgrade `'sora_port'` with the new *onee-san* Sora rig, AND add:
     - `'sora_ice_19f'`: Horseshoe 19F warm-lit hotel corridor at 3:14 AM with stainless ice machine glow & Sora in a draped cashmere cardigan holding iced soda;
     - `'mom_dad_home'`: Warm Beijing dining/kitchen view for the Grand Slam Finale FaceTime call where Mom is in front and Dad (`老爸` with reading glasses) peeks warmly beside/behind her!
   - Also update comments/labels from `陈默` to `Justin`.

---

## Task 2: Real-World Poker Grand Slam Legends in `personalities.mjs` & `cast-models.mjs`

Keep all existing keys in `CAREER_CAST` and `EXTRA_CAST_PRESETS` intact for backwards compatibility, and add complete, distinct entries + 3D bust presets for:
- `llinus` / `'Linus Loeliger'` / `'LLinusLLove'` — Swiss online NLHE balance god (blonde/light-brown side-part, minimalist hoodie, laser-focused gaze);
- `galfond` / `'Phil Galfond'` / `'OMGClayAiken'` — American HU philosopher & RIO founder (warm composed expression, smart casual);
- `jungleman` / `'Jungleman'` / `'Dan Cates'` — Intense wild-eyed HU legend (sharp intense brow, bold street/luxury jacket);
- `mateos` / `'Adrian Mateos'` — Spanish tournament prodigy (`3-bet/squeeze` machine);
- `chidwick` / `'Stephen Chidwick'` — Stoic British high-roller boss (trimmed beard, icy posture, `icmSkill: 0.99`);
- `fedor` / `'Fedor Holz'` — German golden boy (clean modern jacket, fearless blocker bluffer);
- `koon` / `'Jason Koon'` — Athletic American Triton multi-champion;
- `ivey` / `'Phil Ivey'` — 10-bracelet Goat legend (shaved head/buzz, dark skin tone, iconic intense side-lean stare, `blockerSkill: 1.0`, `tellExploit: 1.0`);
- `negreanu` / `'Daniel Negreanu'` — 6-bracelet charismatic talker (bearded grin, vest/jacket, `thin: 0.05`, `tellExploit: 0.95`);
- `'老陈头'` / `'老爸'` — Justin's dad (reading glasses, casual knit vest).

---

## Task 3: Generate 14 High-Craft Story & `@sora.35mm` *Onee-san* Film `.jpg` Assets (`tools/generate-story-photos.mjs` -> `web/assets/photos/*.jpg`)

Write a clean Node script `tools/generate-story-photos.mjs` (using pure JS JPEG encoder or macOS/Canvas/SVG->sips pipeline available locally) and execute it to generate real, rich, artistic 35mm film-grain `.jpg` files (~640x640 or 720x540, optimized <120KB each for low memory footprint) into `web/assets/photos/`:

### A. 6 Glamorous `@sora.35mm` *Onee-san* Portraits (stylized 35mm Kodak Portra / Vision3 500T film aesthetic, warm halation, fine grain, genuinely attractive mature feminine composition):
1. `sora_contax_mirror.jpg` — Hotel convex/vanity mirror 35mm flash selfie: wavy dark hair, black silk shirt with collar slightly open, champagne-silver Contax T2 held near jawline, alluring cool eyes.
2. `sora_darkroom_ruby.jpg` — Amber-red darkroom safelight half-body silhouette: tying up long wavy hair, black knit camisole, hanging 35mm film strips glistening.
3. `sora_vegas_neon_profile.jpg` — Las Vegas Strip midnight rain-speckled glass window reflection, Sora's elegant profile in tailored charcoal blazer.
4. `sora_mulholland_dusk.jpg` — Golden-violet dusk on Mulholland Drive overlook, wind-swept hair over shoulder, city lights below.
5. `sora_barcelona_wind.jpg` — Sunlit Port Olímpic Barcelona marina, Elena in sand-beige trench coat leaning on yacht railing, Mediterranean sea breeze.
6. `sora_19f_soda.jpg` — Horseshoe 19th-floor warm sconce corridor at 3:15 AM, Elena in trench/cardigan holding two frosted cans of club soda by the stainless ice machine, Contax T2 on strap.

### B. 8 Narrative & Humor Chat Attachment Photos:
7. `justin_6max_river_call_35mm.jpg` — `2-2` rail-angle 35mm shot: dark-framed glasses silhouette pushing a single 5,000 chip across the felt line under warm spotlight.
8. `twoplustwo_redline_graph.jpg` — PokerTracker-style dark chart showing `$500` climbing past `$520,000` over `142,800` hands with a sky-piercing crimson Non-Showdown Red Line.
9. `justinian_escrow_receipt.jpg` — Clean high-stakes escrow confirmation card: `THE JUSTINIAN CHALLENGE · $300,000 LOCKED · 3:1 ODDS · ZERO EXCEPTIONS`.
10. `dad_nvidia_loss_crop.jpg` — Funny phone screenshot from Dad: brokerage app showing `NVDA Weekly Call -54.8%` next to a fishing lure shopping cart.
11. `douyin_vegas_rumor_crop.jpg` — Hilarious clickbait short-video frame with dramatic red banner `昔日硅谷大厂高材生流落赌城？！` over a blurry tournament rail clip.
12. `cousin_steak_group_crop.jpg` — Family WeChat group chat crop (`相亲相爱一家人(32)`) boasting about visiting LA and eating Beverly Hills steak.
13. `dad_oxford_notes.jpg` — Warm desk lamp photo of an open worn Oxford English-Chinese dictionary beside handwritten notes: `3-bet = 再加注`, `All-in = 全推`, `Justinian = 咱儿子`.
14. `wsop_bracelet_dawn.jpg` — Gold-and-diamond WSOP Main Event championship bracelet resting beside a worn room key in Las Vegas desert dawn light.

Verify all modified `.mjs` modules parse cleanly (`node --check ...`) and all 14 `.jpg` files exist and are valid non-empty JPEGs before calling `worker_done`.
