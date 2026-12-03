# Cover scene 2 — `workbench` · 「工作台」

Read `docs/asset_pipeline/COVER_SCENE_CONTRACT.md` first. It is binding. This file only adds what is specific to you.

- Scene id / file: `workbench` → `web/ui/cover/scenes/workbench.mjs`
- `meta = { id: 'workbench', name: '工作台', duration: 21 }`
- Writable: `web/ui/cover/scenes/workbench.mjs`, `web/assets/cover/workbench/**`, `tools/cover/workbench/**`,
  `docs/asset_pipeline/cover_review/workbench/**`. Nothing else.

## The user's words

> 可以是在非常混乱但是又有序的工作台上转笔。

## The shot

Night. A poker player's study desk seen from the player's own eyes, a little above and behind the right hand, looking
down the desk at about 35° below horizontal. One brass-shaded desk lamp (or a banker's lamp with a warm bulb) is the
only warm source; a monitor out of frame to the left spills prussian blue across the far side of the desk; the window
behind is a strip of cold dusk bokeh.

The **right hand spins a pen** — the real trick, the *Thumbaround*: the pen rests between thumb, index and middle;
the middle finger flicks it; it makes one full revolution around the thumb, lying flat on the back of the thumb as it
goes; the index and thumb catch it again. Then two or three seconds of the pen simply being held and tapped or
rolled between the fingers, then again. Not a metronome: vary the rest (use a small table of rest lengths indexed by
cycle number, so it stays a pure function of `t`). Study real slow-motion reference of a Thumbaround before you
animate: the pen's centre stays almost on the thumb's first knuckle, the thumb itself barely moves, the fingers open
to let it pass and close to catch. The pen is a rigid body: derive its transform in closed form per phase (held →
push → orbit about the thumb axis → caught), and solve thumb, index and middle onto the pen's real surface with
`hand.reach(..., { pad: 1 })` in the held and caught phases. During the orbit the fingers are free and open. A pen
that passes through a finger is a failed shot — check it from a second debug camera.

Pen: a real one. A matte black metal barrel with a brass clip and knurled grip (Rotring 600 or a Kaweco are good
references), ~140 mm × 8–9 mm, hexagonal barrel so the highlight turns visibly as it spins.

## The desk — "非常混乱但是又有序"

Chaos that someone clearly navigates daily: everything is squared to something, stacked by kind, within reach.
It is the desk of a person who studies poker the way an engineer debugs. Dress it densely — at least thirty distinct
props, most of them out of focus:

- an open A5 grid notebook under the hand with hand-drawn range grids (13×13 cells, some filled in), pot-odds sums and
  crossed-out lines — **drawn as marks, never legible sentences**; a second closed notebook with an elastic band
- loose index cards fanned in a row, a stack of printed hand histories with a bulldog clip, sticky notes in a strict
  grid on the desk edge (muted mustard, not neon)
- three or four squared-off stacks of poker chips used as paperweights (`kit.ChipField`), a deck of cards with two
  cards face up (`kit.cardMesh`, textures in `web/assets/cover/card_*.jpg`)
- a mechanical keyboard pushed back at an angle with a few keycaps catching the lamp, a coiled cable, a small
  calculator, a loupe or a brass ruler, a ceramic mug with a cold coffee ring on the paper beside it, a glass ashtray
  or a dish of paper clips, a pencil cup, a roll of tape, a phone face down, wired earphones in a loose coil
- the lamp itself in frame top-right or just out of it, its shade edge glowing; dust motes in its cone
  (`kit.lightCone`, `kit.bokehPoints`)
- desk surface: dark oiled walnut with wear at the front edge, or a leather desk mat on wood

No readable text anywhere, no logos, no screens facing the camera.

## Camera

Start slightly wide of the hand and **push in slowly while drifting right-to-left by a few centimetres**, with focus
held on the pen; at about 60 % of the shot let focus breathe to the notebook grid for two seconds and return.
FOV 30–36°. The hand sits right of centre (55–80 % of the width); the notebook and the fanned index cards trail off
into the soft left side; the monitor's blue glow is an unfocused wash at far left, never a bright rectangle.

## What will make or break it

1. The spin must look like the real trick at full speed (~0.45 s per revolution) with motion that eases in and out;
   shoot it at 0.03 s steps through one revolution and look at every frame.
2. The desk must read as a real person's desk, not a product layout: overlap things, rotate them by a few degrees,
   let paper curl (bend the planes), put wear and dust where hands go.
3. Warm pool against cold dark. Outside the lamp's pool the desk falls to near black with blue edges.
