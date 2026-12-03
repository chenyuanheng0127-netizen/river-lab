# 老地方 · Trattoria

A friend says a few words with one hand while slowly turning a glass with the other. They pinch a piece from the heel in the bread basket, lift it during a pause, set it down, then let their fingers settle on the linen. The diner nearest the lens keeps two fingers on their own glass foot and taps the cloth twice. The friend's shirt cuff slips back enough to show a worn gold band.

The candle burns in yesterday's straw-wrapped Chianti bottle. Its light catches a second, inverted image of the wick in the wine. The plates carry two different servings of spaghetti, with crushed tomato, basil and Parmesan. The near plate shows the path of a fork through the sauce. A half carafe, water tumblers, a paddle grater, oil dish, shakers, striped linen and scattered bread crumbs fill out the two-top. Behind it are the oxblood booth, bentwood chairs, silver prints, a kitchen pass and a cold street window.

## Camera and light

Over 22 seconds the camera moves about 5 cm right and 6 cm forward, dropping 2 cm. Focus leaves the flame and near table setting from 1.3 seconds and reaches the friend's fingers by 10.6 seconds. The vertical field of view is 34.3° at 16:10 and 4:3, tightening to 30.4° for the wide frame. The near sleeve exits through the lower right. The neighbouring booth and its chair carry the title area on the left.

The flame, candle point light, shadowed candlelight and warm bounce from the linen share one flicker signal. A pendant brings up the plate rims, and the window gives the glass a cool edge. The scene uses one 1024² shadow map. The food, cloth, wax, wood, prints and glass are procedural. Local helpers form the draped surfaces, batch static props by finish and keep the sleeves joined to the elbows.

## Review stills

The counts below come from the cover lab, including its shadow and film passes. Each link opens the original PNG.

| Time | Frame | Draw calls | Triangles |
| ---: | --- | ---: | ---: |
| 0 s | [Candle in focus · 1440 × 900](trattoria-t0.png) | 150 | 363,502 |
| 5.5 s | [Conversation · 1440 × 900](trattoria-t5_5.png) | 150 | 363,502 |
| 11 s | [Reaching for the bread · 1440 × 900](trattoria-t11.png) | 150 | 363,502 |
| 16.5 s | [Lowering the piece · 1440 × 900](trattoria-t16_5.png) | 154 | 363,582 |
| 21 s | [Hand at rest · 1440 × 900](trattoria-t21.png) | 154 | 363,582 |
| 13.5 s | [Bread lifted · 1720 × 720](trattoria-wide-t13_5.png) | 153 | 371,312 |

The 4:3 check at 1200 × 900 covered the opening, the lift and the final rest. Both of the friend's hands and the candle stay in frame. The near hand and the cheese board crop at the right edge. Those frames ranged from 149 to 153 calls and 361,934 to 362,014 triangles.

At the 1440 × 900 viewport, the director rendered internally at 1872 × 1170. A short headless Metal playback sample measured 16.7 ms at both the median and the 90th percentile after ten warm-up frames. A fresh browser sought to 21, 0, 11 and 5.5 seconds in that order. All four PNGs matched the delivered frames byte-for-byte.

## Hand contact

A lab-only probe sampled 1,321 poses from 0 through 22 seconds at 60 Hz. The values are the largest pad-to-target errors in millimetres. Bread targets were raycast onto the torn mesh. The bread and resting-hand rows cover the intervals when the fingers have fully acquired their targets.

| Contact | Thumb | Index | Middle | Ring | Little |
| --- | ---: | ---: | ---: | ---: | ---: |
| Friend turning the stem | 0.089 | 0.194 | 0.114 | — | — |
| Friend holding the bread | 0.294 | 0.227 | 0.145 | — | — |
| Friend resting on the linen | 0.016 | 0.032 | 0.106 | 0.018 | 0.279 |
| Diner at the glass foot and cloth | — | 0.018 | 0.046 | 0.012 | — |

## Photographic references

- The white-clothed two-tops, dark joinery and accumulated candle wax at John's of 12th Street set the scale of the room. [Dining-room photograph](https://s3-media0.fl.yelpcdn.com/bphoto/rNXPPZ2EQ94Htobs-vs5GQ/l.jpg)
- The Bistro Vilja table photograph shows where old wax follows a bottle's shoulder and leaves dark glass exposed between runs. [Bistro Vilja photograph](https://images.squarespace-cdn.com/content/v1/60a2bd0c9b793028c1f42d07/465738eb-29b7-4522-881c-a48abcec2d7f/Bistro%2BVilja-14.jpg)
- Plumm's photograph supplied the low stem grip, curved bowl and resting fingertips. The Akub bread photograph supplied the pinch across the crust and exposed crumb. [Plumm glass photograph](https://cdn11.bigcommerce.com/s-qg2qbcgulh/products/119/images/763/Plumm_Product_Images_PLUMM_Handmade_Vintage_-_White_B_1110_x_1340_2__53982.1731987001.1280.1280.jpg?c=1) · [Akub bread photograph](https://images.squarespace-cdn.com/content/v1/65a474d3ba92613516fe5d06/1905d180-5d4f-4172-ae0e-000148c08e7d/221214_Akub1789.jpg?format=1000w)
- Eataly's plated pomodoro informed the cooked strand diameter, crushed tomato caught between turns, and the scale of the basil. [Eataly recipe and serving photograph](https://www.eataly.com/recipes/spaghetti-al-pomodoro.html)
- The lamp-lit carriage in *The Tall Grass* informed the separation of the warm practical from blue-black cloth. The canonical Animation Magazine image returned a verification page, so the episode still supplied the visual reference. [Episode still](https://m.media-amazon.com/images/M/MV5BYTc5MWE4MTctNWJmMC00ZDAwLTk1MjEtNTlhOTVmNzIzMDlmXkEyXkFqcGc%40._V1_.jpg) · [Axis Studios final stills](https://axisstudios.artstation.com/projects/ZanyAm)

## Remaining limitations

The bread separates as a rigid piece. A few crumb fibres stretching briefly across the tear would give the release more weight. Glass refraction is an optical approximation of the flame, window and counter. Distortion of nearby cutlery through the carafe is limited. A practical-light position on the shared glass material would let other scenes reuse the reflected and refracted highlights developed here.
