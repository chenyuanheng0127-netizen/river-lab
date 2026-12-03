# 工作台 · FIFTH STREET

A player pauses over a marked poker range, rolls a drafting pen between three fingers, and sends it once around the right thumb. The brightest part of the desk is the page immediately behind the pen. The worn notebook, calculator and index cards trail into the monitor light on the title side.

## The desk and the shot

The open A5 notebook has two separately curved leaves, a sewn gutter, three hand-hatched 13 × 13 ranges, crossed-out arithmetic, page flags and a ribbon. Four chip stacks weight the working papers. Two face-up cards sit behind the notebook near a clipped printout with a coffee ring. Around them are a squared deck, a closed elastic-bound notebook, five fanned index cards, six mustard notes, a receipt, a brass straightedge, a checking pencil and a sleeved eraser. The keyboard has staggered, sculpted keycaps and a coiled lead. The mug has an exposed stoneware foot, a glazed lip and a low coffee surface. A pencil cup, clip dish, tape roll, pocket calculator, face-down phone and wired earbuds fill the edges.

A spun brass shade supplies the warm pool and the long moving hand shadow. The window track catches the cold light behind the keyboard. Everything is live geometry or a locally generated material apart from the shared hand and card assets.

The 34° lens travels about 7 cm over 21 seconds, including 2.5 cm to the player's left. Focus follows the barrel contact, eases onto the large grid on the left leaf at 11.8 s, holds there from 12.65 to 13.65 s, and returns to the pen by 14.55 s.

## Stills and render cost

These are the scene director's counters from the delivered exposures. The PNG dimensions were checked separately. Chrome rendered the 1440 × 900 stills from a 1872 × 1170 drawing buffer.

| Still | Seconds | PNG dimensions | Draw calls | Triangles |
| --- | ---: | ---: | ---: | ---: |
| [Opening hold](workbench-t0.png) | 0 | 1440 × 900 | 255 | 207,110 |
| [Quarter](workbench-t5_25.png) | 5.25 | 1440 × 900 | 254 | 206,790 |
| [Half](workbench-t10_5.png) | 10.50 | 1440 × 900 | 252 | 206,458 |
| [Three quarters](workbench-t15_75.png) | 15.75 | 1440 × 900 | 251 | 206,446 |
| [Last second](workbench-t20.png) | 20 | 1440 × 900 | 248 | 203,182 |
| [Wide, during the first turn](workbench-wide-t1_62.png) | 1.62 | 1720 × 720 | 255 | 211,410 |

The separate 1200 × 900 check covered the opening, the focus pull at 12.9 s, and the last second. Those frames used 240–249 calls and 191,590–202,486 triangles. The scene uses one 2048² shadow map. On an Apple M4, a 150-frame live playback check at a 1440 × 900 viewport kept the full drawing-buffer resolution. After ten warm-up frames, median and 95th-percentile animation-frame intervals both rounded to 16.7 ms.

## The turn and the contact check

The rigid 140 mm pen has a hexagonal metal body, diamond-knurled grip, steel cone, sprung brass clip and clicker. The 0.45 s turn starts with the middle-finger push. The index extends to clear the long end while the shaft rides over the thumb joint, then the fingers close around it. Seven different waits range from 2.08 to 2.91 s. The grip, turn and recovery are evaluated from shot time.

The release-to-catch strip runs from 1.40 to 1.85 s in 0.03 s steps. The main view shows the silhouette. The alternate views expose the contact hidden by the hand. The lab accepts `q=workbenchView=side` and `q=workbenchView=overhead` with the standard shoot command.

The held solve targets the actual hex flat under each pad. Sampling the whole shot at 120 Hz gave maximum pad-target misses of **0.30 mm** for the thumb, index and middle finger. A separate surface check sampled all seven turns at 161 instants per revolution, with a sample on each side of the turn. It tested the deformed skin against the barrel profile and tested the clip triangles against the skin triangles. The clip cleared the hand at every sample. Reversing seek order reproduced the pen and bone matrices exactly at six comparison times.

## References

- Raphael Henrique Figueira's filmed ThumbAround supplied the release order, stationary thumb, extended index and catch. I stepped through the 54-frame source to inspect the short interval when the barrel crosses the thumb. [ThumbAround Normal](https://commons.wikimedia.org/wiki/File:Pen_spinning_-_ThumbAround_Normal.gif)
- The rOtring 600 supplied the break between the hex flats and the round grip, the clip return, and the scale of the exposed clicker. [Manufacturer's description](https://www.rotring.com/pens-pencils/ballpoint-pens/rotring-600-ballpoint-pen/SP_1532012.html) · [Multiple photographic views](https://coloradopen.com/cdn/shop/files/Rotring-600-BP-1.jpg?v=1738262994&width=1445)
- The Kaiser idell 6556-T supplied the bell profile, bent support and low weighted base. The green mug, brass finish and relative desk spacing are specific to this set. [Fritz Hansen](https://www.fritzhansen.com/en/categories/by-series/kaiser-idell/kaiser-idell-6556-t) · [Lamp photograph](https://assets.manufactum.de/p/043/043566/43566_02.jpg/tischleuchte-kaiser-idell-6556.jpg)
- An open Midori MD notebook supplied the shallow binding trough, page tone and ribbon. A working desktop supplied the way a calculator, notebook, pen and mug occupy the same patch of desk. The HHKB photograph informed the key profiles and cable. [Open notebook](https://shop.stlartsupply.com/cdn/shop/products/midorimdnotebookgridblockbeauty.jpg?v=1679278962&width=1000) · [Desk photograph](https://cdn.roomclip.jp/v1/w/640/roomclip-mag/img_640/54e1c5e1d06a247d1c247c66e96eed5eb3787823.jpg) · [Keyboard photograph](https://cdn.mos.cms.futurecdn.net/TyteW2hcJWkkeKYfHBRZrf.jpg)
- The warm edge against a blue-black window follows the carriage still from *The Tall Grass*. The lens and hand scale were compared with fresh renders of the project's *After Hours* at 0.2, 1.75 and 12 s. [Axis Studios carriage still](https://i0.wp.com/www.animationmagazine.net/wordpress/wp-content/uploads/AxisStudios_TallGrass_002-1-1000x600.jpg?w=750&ssl=1)

## Remaining compromise

The hand rig models a rigid skin surface at the fingertip. The closest sampled barrel contact overlaps the middle pad by **0.49 mm** at the catch, standing in for compression of the skin. The tightest 4:3 crop gives the lamp head room for its lip and part of its shell. The wide still shows its profile most clearly. A kit helper for a deformable fingertip pad would be my one request for a closer future shot.
