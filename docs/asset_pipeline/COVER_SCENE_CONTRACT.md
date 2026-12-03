# Live cover — scene contract (read this before your scene brief)

The title screen of 《第五街》/ FIFTH STREET is no longer a painting. It is a reel of **live Three.js shots**: several
hyper-real, densely dressed 3D sets, each seen through a slowly moving first-person (or partial-body) camera, cut
together with dips to black. The user's direction, verbatim:

> 封面是各种动态的，视角在不同的三维场景里面慢慢移动。渲染氛围要和我们的美术风格一致。不同的超写实的复杂场景的ThreeJS。

Scene 1 (`web/ui/cover/scenes/after-hours.mjs`, a hand riffling two chip stacks at an emptied table) is finished and
is **the reference for quality, structure and tone**. Read it top to bottom first, then shoot it once to see the bar:

```
node tools/cover/shoot.mjs /tmp/cover-ref scene=after-hours t=0.2,1.75,12
```

You are building exactly one more scene. Your brief names it.

## 1. Files

| Path | You may |
| --- | --- |
| `web/ui/cover/scenes/<your-id>.mjs` | **create and edit — this is your only source file** |
| `web/assets/cover/<your-id>/**` | create (only if you truly need a baked asset; prefer procedural) |
| `tools/cover/<your-id>/**` | create (helper scripts, if any) |
| `docs/asset_pipeline/cover_review/<your-id>/**` | create (stills + `REPORT.md`) |
| `web/ui/cover/kit.mjs`, `hand.mjs`, `post.mjs`, `director.mjs`, `lab.html`, `tools/cover/shoot.mjs`, `tools/cdp.mjs` | **read only** |
| everything else in the repo | **do not touch** |

Three other workers are building the other scenes in this same working tree at the same time, each with its own
disjoint list. Most of this tree is untracked: there is no git safety net, so never run `git checkout/restore/stash/
clean/reset/commit`, never `npm install`, never reformat files you do not own. If you need something from the kit that
is not there, write it as a local helper inside your scene file and mention it in your report. No new dependencies,
no CDN or network assets at runtime, no downloaded models or textures. Vendored three.js r170 is the only library.

## 2. The module you write

```js
export const meta = { id: '<your-id>', name: '<name from your brief>', duration: 20 };   // seconds on screen
export async function create({ THREE, kit, renderer, LOOK, hand: H, loadHand, asset }) {
  // build scene, lights, camera …
  return { scene, camera, look, update(t, dt, view) { … }, dispose() { … } };
}
```

- `update(t, dt, view)` must be a **pure function of `t`** (seconds since the shot began). Any frame must be
  re-shootable by seeking: no accumulating state, no `Math.random()` per frame, no reliance on `dt` except to smooth
  an IK warm start. Animation is closed-form (see `shuffle(t)` in the reference). `update(0, 0, view)` is called once
  before shaders compile, so it must work at `t = 0`. `view = { width, height, aspect, scale }` in device pixels.
- `look` is your own copy of `LOOK` (`{ ...LOOK, … }`, see `post.mjs` for every field): focus distance in metres,
  aperture, maxBlur, exposure, bloom, halation, split tone, contrast, saturation, vignette, grain, aberration,
  `ghost: [du, dv, amount]` (a displaced second exposure), fade. Mutate it in `update` (focus pulls etc.). The lens,
  depth of field, glow, halation, filmic print, amber/prussian split and 35 mm grain are done by `post.mjs` — never
  write your own post, never set `renderer.toneMapping`.
- The camera is a `PerspectiveCamera`; the director sets its aspect. Near plane ≥ 0.03.
- `dispose()` frees what `kit.disposeTree(scene)` cannot reach (environment map, hands).
- The lab loads `./scenes/<file name>.mjs` straight from the query, so you can shoot before anything is registered.
  Registration in `director.mjs` is done by the art director after review — do not edit it.

## 3. What the kit gives you (`web/ui/cover/kit.mjs` — read the file, it is short and commented)

Maths `clamp lerp smooth ease easeOut rng(seed) drift(t, seed)` (drift = slow organic wander in −1…1, use it for the
head and hands) · `NOISE_GLSL` · `bake(renderer, { size, body, normal, srgb })` (procedural textures and normal maps
on the GPU; a baked texture must **not** be `.clone()`d — bake again or share it) · `canvasTexture(w, h, draw)` ·
`loadTexture(url)` · materials `feltMaterial leatherMaterial woodMaterial metalMaterial clothMaterial glassMaterial` ·
poker chips and cards (`chipMesh`, `ChipField`, `cardMesh`, real dimensions) · `makeEnvironment(renderer, panels)`
(a small studio of emissive panels turned into an environment map — every scene needs one for believable speculars) ·
`contactShadow(radius, strength)` · `smokePlume({ height, width, color, strength, seed })` (additive, call
`mesh.userData.tick(t)`) · `lightCone` · `bokehPoints(items, look, { drift, softness })` (far practicals and dust
that defocus properly; call `userData.tick(t, view.height)`) · `lathe(points)` · `disposeTree`.

Units are metres. Hex colours are sRGB. `SpotLight` intensity is roughly candela: illuminance = I / d².

## 4. Hands (`web/ui/cover/hand.mjs`)

The cover never shows a face or a whole person. It shows **hands, forearms in sleeves, and at most a knee or a shoe**.

```js
const data = await loadHand();
const hand = new H.Hand(data, { material: H.skinMaterial(renderer), mirror: false });   // mirror: true = left hand
hand.root.add(H.makeSleeve({ jacket: kit.clothMaterial(renderer, { color: '#101319' }), shirt: kit.clothMaterial(renderer, { color: '#8e887c', repeat: 60, sheen: .2 }), length: .5 }));
```

- `hand.root` frame: origin at the wrist, fingers point −Z, back of the hand +Y, thumb on −X (right hand).
- Pose by hand: `hand.set('index', { a, b, c, s })` (knuckle curl, middle joint, last joint, sideways; radians, positive
  toward the palm), `hand.curl(amount)`, `hand.cup`, then `hand.apply()`.
- Or by target: place the wrist, `hand.apply(); parent.updateMatrixWorld(true);` then for 3 passes (14 on the first
  frame) `hand.reach(finger, worldTarget, { pad: 1 })` for each finger, then `hand.apply()` again. `pad: 1` lands the
  soft underside of the fingertip on the target. `reach` returns the miss in metres — print it while you work (see the
  `orbit` debug in the reference) and keep every contact under ~3 mm. Fingers that hold something must be solved to
  the object's real surface, every frame, or the hand will read as a mannequin.
- The mesh is light (1 360 vertices). It holds up at the size and softness used in the reference (hand ≈ a third of
  the frame width, shallow depth of field). Do not go to a sharp macro on fingertips.
- Skin goes plastic and orange under a saturated key. Use a pale warm key (`#ffd3a4`-ish) and let the print add the
  amber. Sleeves must leave the frame; never show where an arm ends.

## 5. The picture

House style is `docs/ART_COLLABORATION.md` V3.0 (read it): *The Tall Grass* chiaroscuro — one motivated warm practical
(`#E88B28` / `#F4A940`) against prussian and slate-teal dark (`#0D1B2A` / `#1B3A4B`), deep blacks, visible material
texture, gritty 35 mm grain, halation on practicals. Banned: anime/cel shading, glossy airbrushed plastic, flat
low-contrast daylight, flat clip-art, and **crude block/cylinder stand-ins for people or props**. That document's
Web Reference Gate applies: look at real photographic reference for your set, props and the hand action before you
model, and list what you used in your report.

Composition rules that the title UI depends on:

1. **The left ~42 % of the frame belongs to the title lockup and menu.** Keep it calm: dark to mid values, soft focus,
   no bright hard-edged shapes, no fast motion, nothing that reads as text. The subject lives between 50 % and 85 % of
   the width. A scrim darkens the far left, but do not rely on it.
2. The shot is one slow, continuous camera move — "视角…慢慢移动": a drift, an arc, a push or a rack of focus that
   still feels unfinished when the shot cuts at `meta.duration` (18–24 s). Roughly ≤ 5 cm/s and ≤ 1.5°/s, plus a
   little `drift` so the head is alive. No cuts inside a scene, no orbiting showcase moves.
3. Shallow depth of field with a deliberate plane of focus; far practicals as bokeh; a real foreground, middle and
   background. Dense, specific set dressing — the user asked for "超写实的复杂场景". Every prop is modelled with bevels,
   real dimensions and a material that has texture; nothing is a bare primitive.
4. It must hold at 16:10 (1440×900), 21:9 (1720×720) and 4:3 (1200×900). Check all three.
5. Something small is always moving besides the camera (smoke, a screen, a flame, dust, a hand).

## 6. Budget

At 1440×900 on an Apple-silicon laptop it must stay smooth: **≤ 450 k triangles, ≤ 300 draw calls**, at most two
shadow-casting lights (one 2048², one 1024²), textures ≤ 2048² and procedural where possible, instancing for anything
repeated. `shoot.mjs` prints `calls` and `triangles` for each frame — put them in your report.

## 7. How to work

```
node tools/cover/shoot.mjs "<out dir>" scene=<your-id> t=0,5,10,15,19 [w=1440] [h=900] [name=prefix] [q=extra&query] [eval=js]
```

This starts the local server, opens `web/ui/cover/lab.html?scene=<your-id>` in headless Chrome on the real GPU,
seeks to each `t`, saves a PNG per frame and prints console errors. **Look at your frames.** Work in rounds:
block the set and the camera → light it → dress it densely → animate → grade → critique each frame against section 5
as a photographer would, fix, and shoot again. Expect at least eight rounds. Add your own lab-only query switches
(like the reference's `orbit=`) if they help you inspect; they must be inert without the query.

Deliver, in `docs/asset_pipeline/cover_review/<your-id>/`:
- six stills from the final scene: `t` = 0, 25 %, 50 %, 75 %, the last second (all 1440×900) and one 1720×720;
- `REPORT.md`: what is in the scene, the camera move, the references you used, `calls`/`triangles`, any hand contact
  misses, what you are not satisfied with, and any kit change you would ask for.

Then stop. Do not commit, do not register the scene, do not touch the title screen.
