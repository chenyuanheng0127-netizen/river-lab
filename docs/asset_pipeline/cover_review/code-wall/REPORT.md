# 屏幕墙 · Code Wall

The amber point on the cigarette sits just above a ridge of charcoal wool. Behind it, twenty displays keep running while the player takes two drags. The hand leaves through the upper right, a breath crosses the glass, and the hand settles back onto the raised knee. [Opening still](code-wall-t0.png) · [Ultrawide still](code-wall-wide-t13_5.png)

## Set and camera

The right ankle rests across the left knee. The raised trouser leg has 216 longitudinal intervals, an elliptical section, a pressed front crease, bias folds through the knee and a broken hem over a ribbed sock. The 298 mm derby has a lofted upper, tongue, five pairs of eyelets, laces, a stitched cap, welt, sole and heel lift. A small ankle rotation moves a cold reflection across the vamp.

The wall bends around the seat in three tiers. Short leads link the housings below their chins. A seven-unit rack, power strip, a small stack of marked index cards, coffee mug, cabled keyboard and mouse, and a used ashtray occupy the desk and the space underneath it. The screen feeds share a character atlas. Their layouts include a refining 13 × 13 range, a growing equity curve, logs, a hex dump, a progress matrix and a terminal that clears to a blinking cursor. The amber range and the cold lower panels also reflect in the desk varnish.

The 39° camera sinks 32 mm, moves 38 mm back and 16 mm sideways, and rolls about 1.3° over 22 seconds. Focus stays near the resting hand at roughly 0.86–0.89 m, including when the smoker lifts it away. From 9.77 to 12.57 s the lens pulls to 2.21 m and back. The smoke starts at the end of the ash. A separate expanding layer enters from above on each exhale.

## Final stills

The counts include the lab's shadows and post-processing. The PNG dimensions are the requested viewport sizes. The director rendered the standard frames internally at 1872 × 1170 and the wide frame at 2236 × 936.

| Time | PNG | Draw calls | Triangles |
| --- | --- | ---: | ---: |
| 0 s | [1440 × 900 · hand resting](code-wall-t0.png) | 184 | 226,050 |
| 5.5 s | [1440 × 900 · first lift](code-wall-t5_5.png) | 182 | 218,050 |
| 11 s | [1440 × 900 · focus on the solver](code-wall-t11.png) | 184 | 226,050 |
| 16.5 s | [1440 × 900 · second drag above frame](code-wall-t16_5.png) | 177 | 215,442 |
| 21 s | [1440 × 900 · return to the knee](code-wall-t21.png) | 184 | 226,050 |
| 13.5 s | [1720 × 720 · wide view of the rack](code-wall-wide-t13_5.png) | 198 | 227,904 |

## Verification

Nine screenshot rounds followed the reference shoot. The material revisions reduced the wool weave, opened the view onto the shoe, seated the sock inside its collar and separated the smoke from the fingertips. Across the final captures at 1440 × 900, 1720 × 720 and 1200 × 900, the 95th percentile of the leftmost 42% stayed at or below 29/255 in displayed luma. The 4:3 checks covered the rest pose, lift, exhale, focus pull and second drag. They ranged from 173 to 181 calls and 213,902 to 224,902 triangles.

The index and middle finger use pad IK on opposite surfaces of the 7.7 mm cigarette. A rigid wrist transform carries the solved grip through both drags. The measured pad errors round to **0.0854 mm for the index and 0.0835 mm for the middle finger**. Independent captures sought 16.5 s and then 0 s in reverse order. Both matched the corresponding forward-sequence images pixel for pixel.

A 22.2-second playback check on Apple M4 with Chrome/Metal recorded 1,311 animation-frame intervals after warm-up. Median and 95th-percentile intervals were both 16.7 ms. The internal width stayed at 1872 pixels, and the ember crossed the top edge twice.

One 1024² shadow map covers the foreground. The largest scene-baked texture is 1024². All scene-specific geometry, materials and screen content are generated locally. The articulated hand uses the project's shared mesh.

## References

- The overhead seated view established the ankle-over-knee overlap, the splay of the raised knee and the direction of the suspended shoe. [Seated figure-four photograph](https://a.top4top.io/p_2680q60nv0.jpg)
- The wearer's view of Paraboot Arles shoes supplied the rolled trouser break, sock exposure, lacing and bands of reflection across creased leather. [Natoriya fitting photographs](https://natoriya.livedoor.blog/archives/57258548.html)
- The trade-desk install photograph supplied the angled returns, stacked landscape displays and the shallow strip of visible desk below them. [Daytrade PC installation](https://ameblo.jp/daytradepc/entry-12262426105.html)
- Bogdan Cotos's smoking-hand photograph supplied the short, coherent thread close to the tip and its breakup higher against a lighter background. [Cotos photograph](https://unsplash.com/photos/a-person-holding-a-cigarette-in-their-hand-RxJUAcytVNo)
- The three prescribed shots of *After Hours* set the hand scale, grain and focus falloff. The train-corridor still from *The Tall Grass* supplied the local warm highlight surrounded by cool black. The contract's Animation Magazine image returned a browser-verification page. [After Hours scene](../../../../web/ui/cover/scenes/after-hours.mjs) · [Train-corridor still](https://m.media-amazon.com/images/M/MV5BMWVmY2UyNTItMzhhZS00M2Y1LTkyNjQtM2QwZDM1ZjJjZDYxXkEyXkFqcGc%40._V1_FMjpg_UX1000_.jpg)

## Remaining visual limits

The laces and toe stitching merge into the leather highlight in the wide shot. The exhale has convincing edges in motion, though its centre stays flatter than a deep volume. An optional fine-filament profile in `kit.smokePlume` would let the shared kit supply the split thread used here. This scene implements that part locally.
