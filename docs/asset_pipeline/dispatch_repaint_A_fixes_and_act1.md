Astra Repaint Worker A (astra-repaint-fixes-act1): Bentley Valet Redesign, Fine-Nib Handwriting Fixes & Act 1/Family Legacy Photo Repaint

## 0. Mandatory Pre-Implementation Gate: Live Web Reference Research & Visual DNA
1. **Master Reference Image (MUST FETCH FIRST)**:
   Fetch `https://www.animationmagazine.net/wordpress/wp-content/uploads/AxisStudios_TallGrass_002-1-1000x600.jpg` (Axis Studios *The Tall Grass*, Art Director Bram Sels).
   - Every output JPEG MUST embody all 4 pillars: (1) Chiseled angular planar geometry, (2) Visible thick-impasto oil brushwork & dry-brush texture, (3) High-contrast chiaroscuro rim lighting — warm sodium-amber (`#E88B28`/`#F4A940`) slicing deep Prussian indigo (`#0D1B2A`/`#1B3A4B`) shadows, (4) Gritty 35mm Americana noir film grain.
2. **CRITICAL DIRECTOR FEEDBACK ON HANDWRITING & BENTLEY SHOT (MUST OBEY 100%)**:
   - **Handwriting Must Be SMALL & HAIRLINE-THIN (`0.35mm–0.5mm` pen/pencil nib)**: Previously generated handwritten notes (`dad_1985_dict_checkraise.jpg`, `notebook_p1_uncle_chen_seatmap.jpg`, `notebook_p19_clock_muck.jpg`, `danny_handwritten_iou.jpg`, `zhou_street_iou_ledger.jpg`, etc.) had **oversized letters with thick marker-like strokes**. Real pens/pencils do NOT write that thick or huge! Every handwritten word/diagram MUST have **delicate hairline strokes (`~1–2px` stroke width at 1080p, matching a real `0.38mm` gel pen, fine fountain nib, or sharpened `HB` pencil)** and **small, understated human letter size** (fitting neatly within **a single `5mm` grid square height** on notebooks, or matching the tiny `8pt–9pt` printed dictionary/Bible text beside it, with generous blank paper breathing room!).
   - **Bentley Valet Shot (`zoey_wynn_bentley_200mm.jpg`) Complete Redesign**: Previously looked stiff and fake (giant `KVNY - HANGAR 7` banner across the rear glass, oversized license plate, stiff standing mannequins). Search real paparazzi/investigative `200mm f/2.8` night valet telephoto candid shots, real **2-inch corner windshield aviation FBO decals**, and real **California temporary paper license plates** first! Compose from across the lane framed through dark foreground oleander/hedges & blurred passing car roof bokeh: a sleek Black Bentley angled in the warm-amber Encore valet lane; Justin naturally half-turned holding the open rear passenger door as Sora (crimson backless silk gown, seen three-quarter from behind) steps in toward the dimly lit rear cabin where silver-haired Victor Hale sits partially shadowed. Keep the 3 forensic details subtle, realistic in scale, and positioned inside their UV zones:
     * `{x:0.72, y:0.66, r:0.11}`: realistic normal-scale rear bumper plate `CA TEMP · BD94K21` (tiny frame text `VESPERA FLEET LLC`);
     * `{x:0.54, y:0.41, r:0.09}`: small realistic corner glass decal `KVNY - HANGAR 7` (NOT a giant banner!);
     * `{x:0.33, y:0.58, r:0.09}`: tiny realistic white round IV cotton-tape dot on the back of Justin's left hand resting on the door edge.
3. **Web Search Real Prototypes First**: Search real prototypes for every item in your slice (Honda Accord 160k cluster, 99 Ranch Market SGV rainy sign, USPS/Western Union money order, Commerce Casino blind structure sheet, Beijing braised pork ribs & lotus root claypot, Cantonese lap cheong balcony sausages, Leuchtturm1917 5mm grid pages with `0.38mm` fine ink notes) before generating images with your `imagegen` skill / OpenAI image pipeline!

## 1. Strict Disjoint File Ownership (Writable Allowlist ONLY)
You are running concurrently with Repaint Workers B and C. You may **ONLY overwrite/write these exact 29 files** in `/Users/xzmini98/Documents/Codex/2026-10-16/new-chat/outputs/river-lab` (plus temporary scratch files in `/tmp`):

### Batch A1 — Bentley Redesign & Fine-Nib Handwriting Repaints (12 Files in `web/assets/photos/`):
1. `zoey_wynn_bentley_200mm.jpg` (`1440×960` — redesigned candid 200mm telephoto shot per §0.2, then copy byte-for-byte to `wynn_valet_telephoto.jpg`)
2. `wynn_valet_telephoto.jpg` (exact alias copy of #1)
3. `dad_1985_dict_checkraise.jpg` (`1080×1440` — 3:40 AM Beijing desk, warm flashlight beam vs Prussian-blue night window; at UV `{x:0.48, y:0.52, r:0.18}`, `check` & `raise` faintly underlined in thin `0.4mm` grey graphite pencil, and a small crumpled cigarette foil scrap with **tiny, thin, natural Chinese dad pencil handwriting** `check-raise = 检查并举起` — strokes strictly as thin as the sharpened pencil tip beside it!)
4. `notebook_p1_uncle_chen_seatmap.jpg` (`1080×1350` — Leuchtturm 5mm squared notebook on Alhambra sunset balcony; **delicate hairline `0.38mm` ink sketch** of 8-seat oval table & compact 1-grid-tall notes `P.1`, `Seat 3: #688 Uncle Chen — sticky 6/8, 0 bluff, 3x value` occupying natural small scale with lots of empty grid squares!)
5. `notebook_p19_clock_muck.jpg` (`1080×1350` — Motel `204` brass keytag, chicken-grease smudge at corner, **fine hairline `0.38mm` ballpoint ink** clock-face table diagram & small compact 1-grid-tall notes `12:00 = A♠ dead (S4)`, `03:00 = J♠ dead (S2)`, `T♠ 7♠ 3♣ 2♠ 5♦`, `K♠8♠ nuts vs Q♠9♠`!)
6. `justin_notebook_wanglaoji.jpg` (`1080×1080` — Garage corner: red Wanglaoji can beside open black 5mm grid notebook with **tiny hairline `0.38mm` pen range table notes**)
7. `ig_zoey_barcelona_notebook.jpg` (`1080×1080` — Mediterranean sunlit café table: espresso cup & reporter's spiral steno pad with **small, thin `0.38mm` cursive shorthand lines**)
8. `zoey_cayman_vespera_flow.jpg` (`1280×960` — SGV beef-noodle diner table: yellow legal pad with **small, fine `0.4mm` ballpoint investigative arrow notes** `Vespera Fleet LLC (CA) -> Vespera Ridge LP (Cayman) -> Archipelago Clearing (Manila)`)
9. `pz_cam_room204_bible.jpg` (`1280×960` — Motel 204 open Gideons Bible at `Psalms 37:21`; at UV `{x:0.62, y:0.24, r:0.16}`, **very small, hairline-thin `0.35mm` ballpoint margin note** `Pass = [Worst Hand] + [Year Binion's Lost WSOP]` matching the tiny printed Bible font size!)
10. `danny_handwritten_iou.jpg` (`960×1280` — Creased Taipei hotel notepad sheet under warm lamp; **small, cramped, thin `0.5mm` blue ballpoint handwriting** `I owe Justin $8,000. Will pay back in full. — Danny` + small red thumbprint, proportional to the pen cap!)
11. `zhou_street_iou_ledger.jpg` (`1080×1350` — Cantonese BBQ shop counter worn red-bound lined ledger; **small, neat, thin `0.5mm` blue ballpoint Chinese entries** fitting strictly inside single narrow ledger rows: `陈叔 $30,000` / `周叔 $25,000` / `老赵 $15,000` / `林姐 $10,000` / `合计 $80,000`!)
12. `ig_mojave_exit130_rain.jpg` (`1080×1350` — keep rich Tall Grass puddle reflection of Assyrian winged bull at sunset, refine UV `{x:0.18, y:0.74, r:0.12}` `EXIT 130 · LA-130-19` & subtle small `0.6mm` weathered marker `WING-L4 // 17:45 SUNSET SHADOW`, then copy to `citadel_puddle_reflection.jpg` as file #12b — **13 files total in Batch A1**).

### Batch A2 — Legacy Photorealistic → *Tall Grass* Painterly Repaints (Groups 1 & 2: 17 Files in `web/assets/photos/`):
Repaint all 17 formerly photorealistic photos below into unmistakable Axis Studios *The Tall Grass* chiseled planar thick-impasto oil illustrations (warm sodium-amber vs deep Prussian-indigo chiaroscuro + 35mm grain, keeping any text small & hairline-thin!):
13. `layoff_box_badge.jpg` (`1280×960` — Rain-streaked Accord passenger seat, cardboard box with headphones, mug, succulent & clipped lanyard badge; small thin marker label, strong moody blue-indigo rain vs amber dashboard/streetlamp glint)
14. `accord_odometer_160k.jpg` (`1280×960` — 2012 Honda Accord amber-backlit dashboard cluster reading `160,412 MI` on dark I-5 highway)
15. `alhambra_balcony_dawn_beers.jpg` (`1280×960` — Alhambra stucco balcony railing at indigo dawn with two empty beer cans & warm horizon line)
16. `sgv_99ranch_rain.jpg` (`1280×960` — Rainy San Gabriel Valley plaza night with glowing warm-amber & green 99 Ranch neon reflected on wet asphalt)
17. `sgv_folding_chair_chips.jpg` (`1280×960` — Uncle Zhou's garage folding metal chair & green-felt corner with red/white/green plastic chip stacks under warm clamp bulb)
18. `danny_taco_truck.jpg` (`1280×960` — East LA late-night chrome taco truck wreathed in grill smoke & fierce sodium-amber awning light against deep indigo night)
19. `danny_chip_rack.jpg` (`1280×960` — Acrylic 100-chip rack of worn yellow `$5` and red `$5` California casino chips held on felt)
20. `danny_stream_tv.jpg` (`1280×960` — Living room wall TV glowing with poker livestream table graphics in a dark indigo room)
21. `la_rent_money_order.jpg` (`1280×960` — `$1,450.00` US money order stub on dark wood table under warm tungsten lamp, small realistic printed/fine-pen text)
22. `commerce_ante_structure_sheet.jpg` (`1080×1350` — Creased `$400` weekend deepstack tournament blind structure sheet beside a stack of chips, crisp small print)
23. `mom_braised_ribs.jpg` (`1280×960` — Beijing home wooden dining table under warm pendant lamp cutting cool evening shadows: steaming claypot lotus-root soup & glossy braised pork ribs painted in rich thick oil brushstrokes!)
24. `mom_dad_parcel.jpg` (`1280×960` — Taped international EMS cardboard parcel from Beijing opened on apartment floor with dried tea tins & vacuum-packed snacks)
25. `mom_sausage_balcony.jpg` (`1080×1350` — Beijing winter apartment balcony with glossy Cantonese pork sausages hanging against golden afternoon sun & deep slate courtyard shadows)
26. `mom_typhoon_tv.jpg` (`1280×960` — Beijing living room TV showing satellite typhoon vortex over South China Sea, teacup on table)
27. `mom_winter_balcony.jpg` (`1080×1350` — Potted winter plants on sunny Beijing glass-enclosed balcony, thick painterly brushstrokes)
28. `dad_nvidia_loss_crop.jpg` (`960×1280` — Close-up smartphone brokerage options screen in a dim room showing deep-red `-94.8%` weekly call option wipeout reflected in reading glasses)
29. `dad_oxford_notes.jpg` (`1080×1080` — Worn hardcover English-Chinese dictionary under warm brass desk lamp beside lined notebook with **small, thin `0.4mm` ballpoint dad handwriting** `3-bet = 再加注`, `All-in = 全推`, `Justinian = 咱儿子` — small delicate strokes matching the pen tip!).

**DO NOT touch any other file in the repository!** Verify all 30 JPEGs (`> 20KB`, valid `0xFFD8..0xFFD9` headers, exact dimensions) and report completion via `worker_done`.

Placement: this machine (local), the user named it.
