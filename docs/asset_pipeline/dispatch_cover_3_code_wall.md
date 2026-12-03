# Cover scene 3 — `code-wall` · 「屏幕墙」

Read `docs/asset_pipeline/COVER_SCENE_CONTRACT.md` first. It is binding. This file only adds what is specific to you.

- Scene id / file: `code-wall` → `web/ui/cover/scenes/code-wall.mjs`
- `meta = { id: 'code-wall', name: '屏幕墙', duration: 22 }`
- Writable: `web/ui/cover/scenes/code-wall.mjs`, `web/assets/cover/code-wall/**`, `tools/cover/code-wall/**`,
  `docs/asset_pipeline/cover_review/code-wall/**`. Nothing else.

## The user's words

> 可以是翘着腿吸着烟，然后非常大的串联屏幕上跑着代码。

## The shot

A dark room at 3 a.m. Someone sits low in a worn leather lounge chair, **one leg crossed over the other**, smoking,
in front of a **very large wall of daisy-chained monitors** on which code and solver output are running. We are in
their eyes, slumped back: the bottom-right of the frame is their own crossed leg — the thigh and knee in dark wool
trousers running away from the camera, the shin, the ankle with a sock, and a leather shoe hanging in the air and
bobbing very slightly. The **right hand rests on the raised knee holding a lit cigarette** between index and middle
fingers; smoke climbs from it through the light of the screens. Twice during the shot the hand lifts the cigarette up
and out of the top-right of the frame (toward the mouth we never see), the screens' glow dims for a beat under an
exhaled cloud that rolls in from the top edge, and the hand comes back to the knee. That is the whole performance.

No torso, no face, no reflection of a face. Only leg, shoe, hand, sleeve.

### The leg and shoe — this is the hard part

"翘着腿" must read instantly and must not look like tubes. Model it properly:

- Trouser leg: a swept surface along thigh → knee → shin with an elliptical, changing cross-section, a sharp front
  crease, real drape — compression folds behind the knee, tension folds radiating from the knee cap, the hem breaking
  over the ankle. Displace the mesh (hundreds of rings, not a bump map alone) and use `kit.clothMaterial` wool.
- Shoe: a real oxford or derby — lathe/loft the last from profile curves, with a separate welt and sole, heel block,
  toe cap seam, eyelets and laces, a polished toe that catches the screens as a moving cold highlight. Worn creases
  across the vamp. `kit.leatherMaterial`.
- A strip of sock and the hint of the other knee underneath.
- Proportions from life (shoe ≈ 30 cm, shin ≈ 43 cm, knee width ≈ 12 cm). Look at photographs of a seated person's
  own crossed legs taken from their eye position before modelling — the foreshortening is extreme and specific.

### The wall

"非常大的串联屏幕": at least **fifteen displays**, mixed sizes and orientations (ultrawides, portrait panels, a couple
of old 4:3s), on arms and a pipe rack, tilted toward the chair, with visible bezels, stands, cable bundles looping
between them (the daisy chain should be visible: one cable hopping from panel to panel), power bricks, a rack with
blinking LEDs below, a desk edge with a keyboard and a mug as silhouettes. The wall is 2.2–3 m away and overflows the
top and right of the frame.

The screens are **alive and all different**: scrolling monospace code with syntax colour, a terminal tailing logs, a
13×13 poker range heat-map that refines step by step, an equity curve that keeps drawing, a hex dump, a progress
matrix, one panel that drops to a blinking cursor and restarts. Render them procedurally in the fragment shader
(glyph cells from hashed bit patterns + per-line indentation/length from a hash of the line index, scrolled by
`t`; a pure function of `t`) or with one shared `bake`d glyph atlas. They are **out of focus** in the final frame —
focus is on the cigarette hand — so they must read as texture and rhythm, not text: nothing legible, no real words.
Each panel is an emissive surface with a little glass reflection and bloom; the wall is the scene's key light, so
drive two or three coloured area-ish lights from the wall's average colour so the leg, shoe and smoke flicker with it.

Palette: the wall is prussian/teal/cold white with **one or two amber panels** (the heat-map, a warning log). The
only other warm thing in the room is the cigarette ember (emissive, brighter on the drag) and a small banker's lamp
or a standby LED far left, low.

## Camera

Seated eye height, FOV 34–40°, a slow sink-and-drift: the head settles back a few centimetres over the shot and
rolls to the right by a degree or two, as if sliding deeper into the chair; focus is on the cigarette hand and racks
softly to the wall for ~2.5 s in the middle of the shot (the code almost resolves, then goes soft again).
The leg/hand occupy the lower right (50–90 % of the width, lower 55 % of the height). The **left 42 %** is the darker
end of the wall falling off into the room — fewer, dimmer panels there, angled away, never a bright rectangle.

## Smoke

`kit.smokePlume` from the cigarette tip (it must follow the tip), plus a slow layered haze in front of the wall
(a few large soft additive cards with scrolling noise) that the screens light from behind. The exhale is another soft
volume entering from the top edge. Keep it thin; smoke that looks like a solid ribbon is worse than none.

## What will make or break it

1. The crossed leg and the shoe reading as a real person at first glance.
2. The cigarette hand: index and middle fingers solved onto the cigarette (`hand.reach(..., { pad: 1 })`), the others
   relaxed; the wrist resting with weight on the knee.
3. The wall feeling enormous and busy but staying behind the title: check the left 42 % in every still.
