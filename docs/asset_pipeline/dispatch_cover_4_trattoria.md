# Cover scene 4 — `trattoria` · 「老地方」

Read `docs/asset_pipeline/COVER_SCENE_CONTRACT.md` first. It is binding. This file only adds what is specific to you.

- Scene id / file: `trattoria` → `web/ui/cover/scenes/trattoria.mjs`
- `meta = { id: 'trattoria', name: '老地方', duration: 22 }`
- Writable: `web/ui/cover/scenes/trattoria.mjs`, `web/assets/cover/trattoria/**`, `tools/cover/trattoria/**`,
  `docs/asset_pipeline/cover_review/trattoria/**`. Nothing else.

## The user's words

> 可以是在昏暗的意大利餐厅跟友人吃饭

## The shot

A dim, old Italian restaurant late in the evening — the kind with a red-sauce menu, dark wood booths and a candle in
a wax-crusted Chianti bottle. We sit at a small two-top, in the eyes of the diner, looking across the table. **A
friend is opposite, and we never see their face**: the frame cuts them at the chest. What we see of them is two
forearms in rolled shirt sleeves or a dark jacket, and their hands — one turning the stem of a wine glass on the
cloth, the other gesturing a little as they talk, then tearing a piece of bread, then resting. Their torso above the
table is a dark, soft, out-of-focus shape of jacket and shirt front (a properly modelled cloth form with lapels and a
shirt placket, far enough out of focus and under-lit enough that it is a presence, not a mannequin). In the bottom
of the frame, close and soft, is **our own right hand** on the tablecloth with a fork resting in it, or the fingers
on the foot of our own glass.

It is a conversation between old friends, remembered. Warm, low, unhurried.

### The table — the plane of focus

White (aged, slightly creased) tablecloth over a small square table, lit by **one candle** whose flame flickers
(closed-form flicker from a few sines + `drift`; drive a warm point light and the flame mesh with the same value):

- two plates of pasta — one half-eaten — with real geometry: nests of spaghetti (swept tubes, instanced or merged),
  sauce, a basil leaf, grated cheese; rims with a glaze highlight
- two wine glasses with red wine (`kit.glassMaterial`, a wine volume with a meniscus, the candle refracting as a hot
  point), a half-empty Chianti bottle in its straw fiasco or a plain carafe, water tumblers
- a bread basket with a cloth and torn bread, a small dish of olive oil, salt and pepper, a grater with a wedge of
  parmesan, crumbs, a wine ring on the cloth, a folded napkin, cutlery with real tines and bevels
- the candle: wax runs down the bottle neck, a pool of molten wax, a wick, an emissive teardrop flame with a blue
  root, a soft halo

### The room — background, all bokeh

A banquette of oxblood leather with brass tacks behind the friend, dark wood panelling with framed black-and-white
photographs hung close together (blurred tonal rectangles; no faces you can read), shelves of bottles catching points
of light, a pass-through to the kitchen as a warm slit far right, other tables as dark shapes each with its own tiny
candle (use `kit.bokehPoints` for the far flames and the bottles' glints), a window at far left with a cold blue
street and one red neon blur outside — the only cold in the frame. A waiter's passing shadow may cross the back wall
once. Ceiling pendants with small warm shades, dim.

## Hands

Three hands: the friend's left and right (one `Hand` with `mirror: true`, one without, both rotated to face us) and
our own right hand at the bottom. Sleeves from `H.makeSleeve` must run out of frame or into the dark torso form.
The friend's hand on the glass: thumb and two fingers solved onto the stem with `hand.reach(..., { pad: 1 })` while
the glass turns a few degrees back and forth; the gesturing hand is posed by keyframes (`hand.set` values
interpolated with `kit.ease`, `drift` layered on top) — small movements, from the wrist, the way people talk with
their hands when they are relaxed. Our own hand barely moves: a finger taps the cloth once or twice.
The friend's hands are ~0.8 m away and in focus; ours is close and soft. Give the friend a detail that makes them a
person: a wristwatch with a leather strap, or a ring.

## Camera

Seated eye height looking slightly down across the table, FOV 30–36°. One slow move: **a gentle lean in toward the
candle while sliding a few centimetres to the right**, as if leaning forward to listen. Focus starts on the candle
and the near glass and settles onto the friend's hands by the middle of the shot. Shallow depth of field throughout.
Composition: the candle and the friend's hands sit at 55–80 % of the width; the **left 42 %** is the dark banquette,
the edge of the cloth falling away, and the cold window far off — no bright plates, no hard highlights there (put the
second plate and the bottle right of centre).

## Light

The candle is the key: warm, low, from below face height, so hands and glasses are lit from underneath and in front
— it is what makes the picture feel like memory. Pale-warm candle colour (`#ffcf9a`-ish; the print adds amber), with
real fall-off (the far side of the table already dimmer). A faint warm top light from a pendant so the cloth is not
black, a cold rim from the window on the left edges of glasses and sleeves. Everything else falls to deep
prussian-brown shadow. Mind the skin note in the contract: candle light turns the stock skin orange very fast.

## What will make or break it

1. The friend reading as a living person through hands alone: timing, weight, small pauses.
2. Glass and wine: refraction and the candle's hot point inside the glass are the hyper-real cue here.
3. Food that looks like food at soft focus — silhouette, sheen and colour matter more than detail.
