# 直播厅 · Broadcast

The shot opens on the player’s left hand, two face-down cards and a worn brass protector. As the player looks up, the white discs above the rail resolve into studio lamps. A row of those same lamps is reflected, twice and at different scales, inside camera three’s front element. Its red tally is already on. The others join it one by one.

## The set and the take

Thirteen cameras face the seat. Three pedestal cameras carry box zooms, four shoulder cameras sit at different heights, four robotic heads share a truss, a low camera rides twin slider rails, and a remote head hangs from a moving jib. The nearest pedestal carries a tapered eight-sided hood, an engraved retaining ring, a return-feed connector panel and looped leads. The second has a deeper prompter hood and angled splitter glass.

The warm table light picks out the player’s knuckles, the raised edge of the protector and the edges of the clay chips. The reader slot glows through the cloth beside the cards. A recessed hole-card lens sits in the stitched rail. Beyond the bet, the gooseneck microphone leads the eye up to the camera wall. Fresnels, a ring of LED banks, control-room feeds, a partially obscured countdown and phone lights recede into haze.

The 43° lens advances 4.7 cm in 20 seconds. It tips up from the cards and rolls between about −1.76° and +2.05°. Focus leaves the hand at roughly 0.8 m, crosses the near zoom at 1.9 m, carries on past 3 m, then comes partway back. A 95 bpm double pulse moves the eye vertically and modulates exposure and bloom. Around 13.4 seconds the displaced exposure reaches about 2.3% of frame width. The hand and background resolve at different times as the pulse subsides.

## Final stills

| Still | What to look for | Draw calls | Triangles |
| --- | --- | ---: | ---: |
| [0 s · 1440 × 900](broadcast-t0.png) | Fingertips on the cloth, brass protector, one live tally | 214 | 323,386 |
| [5 s · 1440 × 900](broadcast-t5.png) | Focus crossing the table microphone | 214 | 323,386 |
| [10 s · 1440 × 900](broadcast-t10.png) | Coating reflections, hood edges and the red tally lenses | 214 | 323,386 |
| [15 s · 1440 × 900](broadcast-t15.png) | The crane and tally lamps still carry a second image | 214 | 323,386 |
| [19 s · 1440 × 900](broadcast-t19.png) | Focus returning toward the bet | 214 | 323,386 |
| [13.35 s · 1720 × 720](broadcast-wide-t13_35.png) | The crest, with the outer shoulder camera visible | 216 | 323,558 |

## Verification

Ten screenshot rounds took the set from blocking through hand contact, lens coating, shadow, haze and framing. The final 4:3 check at 1200 × 900 used 212 calls and 322,954 triangles at 0, 7, 13.35 and 19 seconds. Camera three, both backlights, the hand and the cards stay in frame. The left side stays quiet without the title scrim.

A 20.2-second live lab playback on an Apple M4 yielded 1,213 animation-frame samples. Both the median and 95th-percentile frame intervals were 16.7 ms. The director held its 1872 × 1170 internal render size for the 1440 × 900 viewport. The table key uses a 2048² shadow map. The stationary equipment light uses a cached 1024² map.

The 8.87 Hz wrist tremor grows from 0.63 mm to 1.32 mm. All five pad targets stay on the felt. Each update starts the solver from the same calibrated pose. Maximum sampled pad-target misses during playback were 0.298 mm for the thumb, 0.281 mm for the index, 0.294 mm for the middle, 0.299 mm for the ring and 0.299 mm for the little finger. A reverse-order reshoot of 10 and 0 seconds reproduced the delivered images within one 8-bit level in at most two colour channels across the entire frame.

## Photographic references

- The hood, monitor offset and hanging returns follow Sony’s studio installation photograph. The telescoping columns, steering wheels and caster bases follow the rental-floor photograph of several assembled pedestals. [Sony CTV studio](https://pro.sony/ue_US/press/CTV-HXCFB80-Case-Study) · [Vinten Osprey Elite](https://www.hdrental.com/vinten-osprey-pedestal-rentals.php)
- The front-element treatment comes from the DFL close-up of a Fujinon box zoom. Its lamp bank repeats at several depths, with different colours and sizes across a largely black aperture. [DFL broadcast lens photograph](https://media.dfl.de/sites/3/2023/10/BLI_Network4_Hungary_dfl_en-1200x675.jpg)
- The jib’s cable stays, hanging yoke and return loop follow the Stanton assembly. The robotic heads use the UE150’s offset arm and separate rotating base. [Stanton Triangle jib](https://www.troupevideo.it/jimmy-jib.htm) · [Panasonic AW-UE150](https://streamoptics.de/en/products/panasonic-aw-ue150-ptz-kamera)
- The ribbed light housings, suspension yokes, stepped lenses and four barn doors follow the ARRI 650 Plus. [ARRI fixture photograph](https://www.kamera-licht-ton.de/images/content/artikel/ARRI_650_Plus.jpg)
- Joe Giron’s poker photograph guided the interval between the wrist, cards and betting stacks. The RFID feature-table photograph informed the little patch of player-side illumination. [PokerNews table photograph](https://pnimg.net/w/articles/0/593/5baf573a5b.jpg) · [RFID feature table](https://vaiderpoker.com/products/rfid-poker-table-rental-for-tv-live-stream-events)
- The night-train frame from *The Tall Grass* supplied the blue-black shadow reference. The contract’s Animation Magazine image endpoint returned an access challenge, so I used the episode frame and the live *After Hours* renders for the grade. [Episode frame](https://s3.us-west-1.wasabisys.com/cap-that.com/shorts/love-death-and-robots/205/images/ldr2x05_0028.jpg)

## Review notes

At 4:3, part of the far-right prompter hood falls outside the frame. The hole-card lens also reads as a small dark fitting once focus leaves the hand. The hero box lens carries most of the identifiable glass detail.

The existing kit covered the shared film, hand and table work. The optical coatings, sunshade profiles, set batching and localized haze live in the scene module. No shared-kit change is needed.
