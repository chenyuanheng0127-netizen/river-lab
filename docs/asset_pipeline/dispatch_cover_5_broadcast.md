# Cover scene 5 — `broadcast` · 「直播厅」

Read `docs/asset_pipeline/COVER_SCENE_CONTRACT.md` first. It is binding. This file only adds what is specific to you.

- Scene id / file: `broadcast` → `web/ui/cover/scenes/broadcast.mjs`
- `meta = { id: 'broadcast', name: '直播厅', duration: 20 }`
- Writable: `web/ui/cover/scenes/broadcast.mjs`, `web/assets/cover/broadcast/**`, `tools/cover/broadcast/**`,
  `docs/asset_pipeline/cover_review/broadcast/**`. Nothing else.

## The user's words

> 可以是直播厅里，面对众多摄像机眩晕的第一人称。

## The shot

A televised poker final table, from the seat of the player everyone is waiting on. First person. We are looking up
from the felt into **a wall of cameras and lights**, and we are not well: the heart is loud, the room swims, the
lights smear. "眩晕" is the subject of this shot — the vertigo of being watched.

In front of us, low in the frame, the edge of the feature table: a strip of dark felt, the padded rail, our two hole
cards face down with a card protector on them, a few tall stacks of chips (`kit.ChipField`, `kit.cardMesh`), a small
table microphone, the glowing strip of the RFID card reader under the felt, the lens of a hole-card camera set into
the rail. Our **left hand lies on the felt beside the cards**, fingers pressed a little too hard, and trembles — a
fine 8–10 Hz tremor of a millimetre or so on top of slow breathing (closed-form sines; `mirror: true` for a left
hand, sleeve out of frame).

Beyond the table, filling the upper two thirds:

- **at least nine cameras, all pointed at us**: two or three big studio cameras on pedestals with box lenses, matte
  boxes, teleprompter hoods and viewfinders; a jib/crane arm sweeping very slowly overhead with a remote head; a
  slider camera on the rail level; shoulder-mount ENG cameras held at different heights (operators are only dark
  shapes behind the lights — headphone silhouettes at most, lost in the black); a row of robotic PTZ heads on a truss
- every lens is a dark glass eye with coated reflections (concentric coloured reflections of the lights in the front
  element — this is the image the shot is built on), and **each has a red tally light**; the tallies come on one
  after another through the shot until most of them are lit
- a lighting grid overhead: fresnels with barn doors, a ring of LED panels, two hard back-lights aimed straight into
  our eyes that flare and halate; haze in the air so every beam is visible (`kit.lightCone`)
- behind the cameras: darkness with scattered points — audience phones, exit signs, control-room monitors, the red
  countdown digits of a shot clock (shapes, never readable text) — as `kit.bokehPoints`
- cables on the floor, sandbags on stands, gaffer-tape marks, a boom pole

Model the cameras as real equipment with real proportions (look at photographs of a broadcast studio pedestal camera,
a box lens, a jib head, a PTZ camera, a fresnel). Instancing is fine for repeats, but vary them.

## The dizziness — do it in the lens, not with cartoon effects

All from `t`, all continuous:

- camera roll: a slow figure-of-eight sway, ±1.5–2.5°, never symmetrical; a tiny vertical bob on a heartbeat rhythm
  (two beats, pause; ~95 bpm) of a millimetre or two
- `look.ghost = [du, dv, amount]`: the displaced second exposure. Let it breathe in and out with the sway (amount
  0 → ~0.35 at the worst moment, offsets of 1–2.5 % of the frame), so the camera lenses double and re-merge
- focus that hunts: starts on our own hand and cards (the cameras a field of huge soft discs), drifts out to the
  lenses (hand goes soft), overshoots, comes half-way back; aperture wide, `maxBlur` high
- exposure and bloom pulse faintly with the heartbeat; halation up; a little extra `aberration` at the peaks
- one moment, about two thirds through, where it all crests — the back-lights bloom, the ghost is widest, the tremor
  strongest — and then eases as if after a breath. The shot cuts before it resolves.

Keep it queasy and slow, not shaky-cam. No strobing, no flashes faster than ~2 Hz (photosensitivity), no hard cuts.

## Camera

Seated eye height at the rail, FOV 38–44° (the widest of the reel), pitched up a little from the felt. The move is a
slow push forward of a few centimetres combined with the sway above. Composition: the densest cluster of cameras and
the two hard back-lights sit right of centre (50–90 % of the width); our hand and cards at lower centre-right. The
**left 42 %** is the darker side of the studio: a camera or two farther away and under-lit, haze, bokeh — and no
back-light pointing into the lens on that side. Tally lights there are fine (small red points behind the title read
beautifully) but nothing large and bright.

## Light and colour

This is the coldest scene in the reel: hard prussian/steel-blue studio light and black, with **warm amber only where
we are** — the felt in front of us under a warm table light, our hand, the chips — and the red of the tallies. The
table felt should relate to the game's felt (deep green, `kit.feltMaterial`), but it sits in shadow at the frame's
bottom. Skin under the warm table light: pale warm key, see the contract's skin note.

## What will make or break it

1. Lenses that look like glass — layered coated reflections, depth inside the barrel, the tally beside each one.
2. Dizziness that a viewer feels in the stomach within three seconds, without it ever looking like a filter.
3. Count and variety: it must feel like *众多* cameras, an inescapable semicircle, not three props.
