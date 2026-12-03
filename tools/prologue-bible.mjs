// Fixed prompt blocks for the prologue and the 5-4 final table (docs/scripts/0-prologue-bible.md).
// Every keyframe prompt must be assembled from these blocks; shots may only add camera and action.
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const BIBLE_DIR = path.join(ROOT, 'web/assets/cg/prologue/bible');
export const TALL_GRASS_REF = path.join(ROOT, 'web/assets/photos/ref_tallgrass_incg_cover.jpg');
export const sheetPath = id => path.join(BIBLE_DIR, `char_${id}_sheet.png`);
export const setPath = id => path.join(BIBLE_DIR, `set_${id}_master.png`);

export const STYLE = 'A frame from a stylized 3D animated short film, rendered in the exact look of Axis Studios\' "The Tall Grass" (Love, Death + Robots, 2021, art director Bram Sels), as in the attached Tall Grass reference stills. Characters are sculpted animated-feature designs with clear, planar bone structure; supporting characters are caricatured (elongated heads, large noses, gaunt cheeks, big bony hands), while the two young leads are good-looking in a specific, characterful way without distortion; no face is a generic AI-handsome or AI-pretty face. All surfaces use hand-painted textures seen through a painterly shader: soft, broad oil-paint brush strokes in the light-to-shadow transitions, edges dissolving into the shadows, warm lit skin turning teal-green in shadow. Lighting follows the location description exactly: backstage is a cold, near-black night lit only by tiny sources; the arena is a bright, fully lit live-television stage. Restrained acting, subtle film grain. NOT photorealistic, NOT anime, NOT cel-shaded, NOT low-poly, NOT mosaic or faceted-crystal brushwork, NOT glossy, no beauty retouching, no watermark, no text unless specified.';

export const WIDE = 'Compose for an anamorphic 2.39:1 widescreen crop: the top 15% and bottom 15% of the image must be plain dark negative space; every head, hand and key object sits inside the central horizontal band. About 70% of the frame is in deep shadow. Anamorphic lens character: oval bokeh, faint horizontal flare.';

export const CHAR = {
  justin: 'Justin Chen, a 29-year-old Chinese man who looks about 25: tall (183 cm), lean but solid, level shoulders, standing perfectly upright with a straight back; a young, clean face of normal proportions, neither long nor gaunt, a straight nose bridge, a clear jawline, narrow single-lidded eyes with a calm, steady gaze and only a trace of sleepless shadow beneath them, straight eyebrows, thin lips with corners turned faintly down; black hair two weeks overdue for a cut, a few strands sticking up at the crown and a fringe falling to his brows; thin black rectangular glasses; long fingers. Wardrobe: a charcoal fine-gauge crewneck sweater with slightly pilled cuffs, dark grey straight trousers, black canvas sneakers with yellowed white rubber toe caps, a black lanyard with a white WSOP player credential on his chest. No logos or sponsor patches anywhere.',
  zoey: 'Zoey Wang, a 29-year-old Chinese woman who looks about 25: fairly short (162 cm), slender, very straight posture; a young, beautiful, distinctive face that is short in length with a small chin, yet definitely not chubby — clear cheekbones and a defined jawline; very slightly upturned phoenix eyes, the outer corners lifted only a little, bright and alert with a hint of tiredness; a small straight nose, full lips habitually pressed together, straight black eyebrows, a small mole under her left eye; her beauty comes from a sharp, clear-headed expression, not from a generic influencer face; long very dark brown hair worn down, falling past her shoulder blades with a slight wave, a blue ballpoint pen tucked behind her left ear; thin gold round wire-frame glasses. Wardrobe: a black button-up shirt with sleeves rolled to mid-forearm, dark grey trousers, a thin silver watch on her left wrist, a blue lanyard with a white press credential printed "MEDIA".',
  brenner: 'Lukas Brenner, a 31-year-old German man: a long pale thin face, straight ash-blond hair cut short with an already receding hairline, no glasses, very light eyelashes, his left ear slightly larger than the right, a faint white old scar on his chin; wearing a navy quarter-zip pullover.',
  park: 'Park Ji-ho, a 27-year-old Korean man: a round face with a very wide jaw, single-lidded eyes, a close-cropped buzz cut, a break in the middle of his right eyebrow; wearing a black hoodie with the hood down, hands in the front pocket.',
  vidal: 'Ana Vidal, a 44-year-old Spanish woman: a long face with a long humped nose, deep nasolabial lines, short dark hair streaked with grey; wearing a black turtleneck; holding a plastic water-bottle cap between her fingers.',
  rocha: 'Mateus Rocha, a 35-year-old Brazilian man: a broad forehead, a once-broken slightly crooked nose, a short trimmed full beard, heavy eyelids; wearing a dark green polo shirt.',
  kowalski: 'Dale Kowalski, a 52-year-old amateur from Ohio: heavy-set, ruddy rosacea cheeks, permanently squinting eyes, a soft jaw, a wedding ring hanging on a chain around his neck; wearing a faded navy work shirt; sitting far back with both big hands flat on the table rail.',
  gallagher: 'Niamh Gallagher, a 38-year-old Irish woman: heavily freckled, sharp cheekbones, auburn hair cut at the jaw, a small gap between her front teeth; wearing a dark grey blazer over a white T-shirt.',
  hale: 'Walter Hale, a 40-year-old white American poker pro in his physical prime, two WSOP bracelets: broad shoulders, a thick back and neck, a square jaw, a small old scar across the bridge of his nose, light brown hair cut short at the sides, neat stubble, steady pale grey eyes; wearing a fitted charcoal T-shirt under a dark brown leather jacket; both hands folded and resting completely still on the table rail.',
  haddad: 'Samir Haddad, a 46-year-old French man: bald with a fold of skin at the back of his head, a sharp pointed nose, drooping eyes, a precisely trimmed short grey beard; wearing a black suit and a white shirt with no tie.',
  dealer: 'The dealer, an American woman in her forties: black hair pulled into a tight bun, a square face with downturned mouth corners; wearing a black vest, white shirt and black bow tie.',
};

export const REAL_SET_REFS = ['ref_wsop2026_ft_set.jpg', 'ref_wsop2026_feature_felt.jpg', 'ref_wsop2026_ft_rail.jpg']
  .map(f => path.join(ROOT, 'web/assets/photos', f));

export const SET = {
  backstage: 'Backstage corridor of the WSOP Main Event final table arena at Horseshoe Las Vegas, cold as a winter night: a straight corridor running west to east, about 3 m wide and 20 m long, walled on both sides by 8 m tall black stage curtains; bare concrete floor with bundled black cable runs taped down with black gaffer tape. At the east end, the heavy black entrance curtain hangs open only in a narrow vertical gap about half a metre wide; hot warm-white stage light blazes through that gap, now and then tinted teal or purple as a moving light sweeps past, and spills westward along the concrete floor, fading fast with distance; through the gap, a sliver of an over-bright stage is just visible. Along the south side midway: a row of black road cases with worn white stencil text "WSOP MAIN EVENT · FINAL TABLE", and a folding table with a handheld metal-detector wand and a grey plastic bin of sealed clear phone pouches. A few dim cold-teal safety lights overhead. No other light: everything else is near-black Prussian blue.',
  vestibule: 'The vestibule at the east end of the backstage corridor, right in front of the entrance curtain gap: on the north side, a press pen made of brass stanchions and black velvet rope, about 6 by 3 m, enclosing a long black press table with several open laptops; the north curtain wall behind it. The only warm light is the hot white-gold glow blazing through the vertical gap in the entrance curtain to the east; laptop screens add small cold-white glows; everything else is cold teal darkness. A stagehand dressed in black with an earpiece stands beside the curtain gap.',
  arena: 'The real WSOP Main Event final table arena at Horseshoe Las Vegas ("the mothership"), reproduced faithfully from the attached real photographs, ten minutes before play, fully lit for live television: a vast windowless hall. At the centre, a 14 m circular stage two steps high with a glossy black floor reflecting the lights and alternating teal and purple LED strips along its edge. On it, a single black oval nine-seat tournament table: a padded black leather rail with a glowing teal LED strip hidden under it so the table seems to float; deep green felt printed with a white WSOP chip logo in the centre and the word "GGPOKER" in front of the dealer; a dealer tablet set into the rail at the dealer position; a small dark hole-card camera window in the rail in front of every seat; clear acrylic name placards; tall stacks of multicoloured tournament chips; nine black high-back leather chairs. Hanging about 6 m above the table, a 12 m two-tier ring-shaped LED video screen whose outer face shows white "WORLD SERIES OF POKER" lettering, the WSOP chip logo, "MAIN EVENT · FINAL TABLE", and "GGPOKER" and "CAESARS SPORTSBOOK" logos; under it a lighting truss with a ring of moving-head fixtures pouring bright warm-white key light straight down onto the felt, the brightest place in the hall, with a few beams slanting through light haze. Large LED video walls above the north and south bleachers and behind the east standing rail glow teal with purple and white graphics of player headshots and chip counts (unreadable at distance). Three tiers of bleachers on the north and south sides, full; family-and-friends seating with yellow wristbands on both sides of the west entrance; at the east end, behind seat 7, a packed standing rail of player supporters in matching T-shirts and caps holding German, Korean, Spanish, Brazilian, American, Irish and French flags, some holding up phones. The audience is lit by stage spill, clearly real people, but always out of focus, chatting, finding seats, filming — nobody screaming or mugging. Broadcast crew: three tripod TV cameras with red tally lights and ESPN tags at the stage edge, a camera crane whose long arm reaches from the south over the table, a Steadicam operator in the north-east corner. South of the stage, about 3 m from the steps, a waist-high black plinth with a lit glass case holds a gold championship bracelet on a dark red velvet pad and a pyramid of banded cash bricks. On the west wall, the heavy black entrance curtain with a narrow vertical gap of darkness behind it.',
};

export const TABLE_LAYOUT = 'Seating, fixed for every shot: the dealer sits at the middle of the south long side facing north; seats run clockwise from the dealer\'s left — seat 1 south side left of the dealer, seat 2 at the west end, seats 3, 4, 5 and 6 along the north side from west to east, seat 7 at the east end facing west, seat 8 on the south side east part, seat 9 immediately right of the dealer.';

const sheet = (id, extra = '') => ({
  id: `char_${id}_sheet`, dir: BIBLE_DIR, refs: [TALL_GRASS_REF],
  prompt: `${STYLE} Character model sheet on a plain mid-grey background with soft, even studio light so the sculpted forms read clearly: the same character shown four times side by side — full body front view, full body three-quarter view, full body side profile, and a head close-up — neutral relaxed expression, standing still with arms down. ${CHAR[id]} ${extra} No text, no labels.`,
});

export const BIBLE_FRAMES = [
  sheet('justin', 'In one hand he holds a black iPhone with no case.'),
  sheet('zoey', 'She carries a closed silver laptop under one arm.'),
  sheet('hale'),
  sheet('brenner'),
  sheet('park'),
  sheet('vidal'),
  sheet('rocha'),
  sheet('kowalski'),
  sheet('gallagher'),
  sheet('haddad'),
  sheet('dealer'),
  {
    id: 'set_arena_master', dir: BIBLE_DIR, refs: [TALL_GRASS_REF, ...REAL_SET_REFS],
    prompt: `${STYLE} Compose for an anamorphic 2.39:1 widescreen crop: the top 15% and bottom 15% of the image are plain negative space; everything important sits inside the central horizontal band. Wide establishing shot from high in the south bleachers looking north over the whole hall: ${SET.arena} ${TABLE_LAYOUT} The nine chairs are still empty; only the dealer is seated. ${CHAR.dealer}`,
  },
  {
    id: 'set_backstage_master', dir: BIBLE_DIR, refs: [TALL_GRASS_REF],
    prompt: `${STYLE} ${WIDE} Wide empty establishing shot from the west end of the corridor looking east toward the entrance curtain, camera low: ${SET.backstage} At the far end, the corridor widens into the vestibule: ${SET.vestibule} Nobody in the corridor; only the stagehand and, far away behind the press-pen rope, the small dark figure of one journalist.`,
  },
];

export const SHOTS_DIR = path.join(ROOT, 'web/assets/cg/prologue/shots');
export const SILENT = 'Every mouth is closed; nobody is speaking.';
export const SILENT_MOTION = 'Mouths closed, no lip movement, nobody speaks. Slow, restrained, cinematic; no camera shake.';

const BACKSTAGE = setPath('backstage');
const ARENA = setPath('arena');
const FIELD = ['brenner', 'park', 'vidal', 'rocha', 'kowalski', 'gallagher', 'hale', 'haddad'];

export const WIDE_ARENA = 'Compose for an anamorphic 2.39:1 widescreen crop: the top 15% and bottom 15% of the image are plain negative space; every head, hand and key object sits inside the central horizontal band. Bright, high-key live-television lighting, saturated teal and purple LED colour against warm-white key light; deep blacks only in the far ceiling. Anamorphic lens character: oval bokeh, horizontal flares from the stage lights.';

// One entry per long take: `prompt` paints the opening keyframe, `motion` drives the image-to-video clip.
const shot = ({ id, chars = [], set, seconds, prompt, motion }) => ({
  id, dir: SHOTS_DIR, seconds,
  refs: [TALL_GRASS_REF, ...chars.map(sheetPath), ...(set ? [set] : []), ...(set === ARENA ? REAL_SET_REFS : [])],
  prompt: `${STYLE} ${set === ARENA ? WIDE_ARENA : WIDE} ${prompt} ${SILENT}`,
  motion: `${motion} ${SILENT_MOTION}`,
});

export const SHOTS = [
  shot({
    id: 'L1_eyes', chars: ['justin'], set: BACKSTAGE, seconds: 8,
    prompt: `Extreme close-up, 85mm, locked off, in the dark backstage corridor. Only his eyes and the bridge of his nose are visible: a single thin horizontal line of warm amber light leaking from the curtain gap to the east cuts across his glasses frame and the bridge of his nose; tiny amber specular points in the lenses; everything else is near-black cold teal. His eyes are closed. ${CHAR.justin}`,
    motion: 'His eyes open slowly and stay open, looking straight ahead past the camera. The tiny highlights on the lenses tremble very slightly. Nothing else moves.',
  }),
  shot({
    id: 'L2_corridor_lateral', chars: ['justin'], set: BACKSTAGE, seconds: 10,
    prompt: `Wide lateral tracking shot, 24mm, camera low on the south side of the corridor facing north, so west is frame left and east is frame right. ${SET.backstage} Justin walks from frame left toward frame right, in full-body side view, at a steady unhurried pace, back straight, a black iPhone with no case in his right hand. He is lit only by a thin warm amber rim from the east (frame right); his front is otherwise in darkness. In the out-of-focus foreground, the black silhouettes of the south-side road cases and the folding table pass between camera and subject. ${CHAR.justin}`,
    motion: 'The camera trucks right at the same speed as he walks, keeping him centred, while the dark foreground road cases slide past faster (parallax). One even step per beat. He does not look at the camera.',
  }),
  shot({
    id: 'L3_corridor_leading', chars: ['justin'], set: BACKSTAGE, seconds: 14,
    prompt: `Leading shot, 35mm: the camera is in front of him at chest height facing west, backing away as he walks toward it, so the south side of the corridor is frame left and the north side is frame right. ${SET.backstage} Justin walks toward camera, medium-wide, the warm amber light from behind the camera (east) on his face and chest; the corridor behind him falls away into darkness. On frame left, the folding table with the grey bin of sealed phone pouches and a small printed sign "RULE 64 · ALL ELECTRONIC DEVICES MUST BE SURRENDERED". The black iPhone in his right hand. Calm, neutral face. ${CHAR.justin}`,
    motion: 'He keeps walking toward the camera while the camera steadily backs away, the warm light growing on his face. In the last two seconds he slows and stops, and turns his eyes, then his head, toward frame right.',
  }),
  shot({
    id: 'L4_vestibule_wide', chars: ['justin', 'zoey'], set: BACKSTAGE, seconds: 28,
    prompt: `Wide two-shot, 40mm, camera at the west side of the vestibule at waist height looking east along the black velvet rope of the press pen; the rope and brass stanchions recede from the foreground into depth. ${SET.vestibule} The half-open entrance curtain gap is at the far end, in the exact centre of the frame: the only warm light, backlighting both figures with thin amber rims. Zoey stands on the north side of the rope (frame left) in profile facing south, the press table and glowing laptops behind her. Justin stands on the south side of the rope (frame right) in profile facing north, holding out the black iPhone over the rope in his right hand. She has not taken it; her hands are at her sides. Both faces neutral. ${CHAR.zoey} ${CHAR.justin}`,
    motion: 'Very slow push-in along the rope. A long stillness: he holds the phone out, she looks at it and at him. After a long pause she raises her left hand and takes the phone. His hand stays a moment, then lets go. He turns and walks away from the camera along the rope toward the bright curtain gap, becoming a silhouette; she stays still, the phone in her hand.',
  }),
  shot({
    id: 'L4a_zoey_eyes', chars: ['zoey', 'justin'], set: BACKSTAGE, seconds: 6,
    prompt: `Close-up, 85mm, over Justin's out-of-focus right shoulder (dark charcoal sweater, frame right, his head out of frame) onto Zoey's face behind the velvet rope. Amber rim from the curtain gap on her right cheek and the edge of her gold glasses; cold teal on the rest of her face; the blue pen behind her left ear, the small mole under her left eye. Her eyes look past his shoulder toward frame right (toward the bin of phone pouches down the corridor). Lips pressed together. ${CHAR.zoey}`,
    motion: 'Her eyes move from the distant phone bin back to his face and hold there. A slow blink. Nothing else moves.',
  }),
  shot({
    id: 'L4b_hands', chars: ['justin', 'zoey'], set: BACKSTAGE, seconds: 6,
    prompt: `Macro insert, 100mm, side view at rope height: the black velvet rope runs horizontally across the lower frame. Justin's right hand (charcoal pilled sweater cuff, long fingers) from frame right holds a black iPhone with no case above the rope. Zoey's left hand (black shirt sleeve rolled to mid-forearm, thin silver watch) enters from frame left. Amber rim on the knuckles and the phone edge, everything else dark teal. No faces in frame.`,
    motion: 'Her fingers close around the phone. His fingers stay on the edge for a moment, then slowly slide away and leave frame right. Her hand holds still.',
  }),
  shot({
    id: 'L4c_black_glass', chars: ['zoey', 'justin'], set: BACKSTAGE, seconds: 5,
    prompt: `Macro insert, 100mm, looking down at the black iPhone lying in Zoey's open left palm (thin silver watch at her wrist). The dark screen acts as a mirror: in it, small and distorted, the reflection of Justin's back walking away toward the bright vertical curtain gap. Her thumb rests on the side button, not pressing it. Cold teal shadows, the amber gap glowing in the reflection only.`,
    motion: 'In the reflection his small figure keeps walking away into the light gap. Her thumb stays on the side button without pressing. The screen stays black.',
  }),
  shot({
    id: 'L5_threshold', chars: ['justin'], set: ARENA, seconds: 14,
    prompt: `Follow shot, 35mm, from just behind Justin's back at the entrance curtain on the west wall of the arena, looking east. Hard contrast: the foreground edge of the frame — the black curtain, the stagehand in black holding it open on frame left, Justin's back — is still in cold backstage darkness, while through the opening the whole hall blazes with light. Beyond him: ${SET.arena} ${TABLE_LAYOUT} Seen from the west: the west end of the table (seat 2) is nearest; the glass plinth is on frame right (south); the packed standing rail with flags is at the far east end behind the empty seat 7. Eight players and the dealer already seated. ${CHAR.justin}`,
    motion: 'The curtain finishes opening; the exposure blooms and settles. The camera follows him out of the dark into the light and slowly cranes up as the bright hall unfolds ahead; he walks toward the stage. In the soft-focus crowd people turn their heads and raise phones; flags stir; nobody screams.',
  }),
  shot({
    id: 'L6_table_south', chars: ['dealer', 'park', 'vidal', 'rocha', 'kowalski', 'gallagher'], set: ARENA, seconds: 10,
    prompt: `Lateral tracking shot, 50mm, at table height from the south side of the stage looking north, so west is frame left and east is frame right. ${TABLE_LAYOUT} In the out-of-focus foreground, the back of the dealer's head and shoulders (black vest, tight bun) and the edge of the dealer tablet in the rail. Across the brightly lit green felt with its WSOP logo, the teal glow under the black rail, seated players from frame left to right: Park Ji-ho at the west end (seat 2), then Ana Vidal (seat 3), Mateus Rocha (seat 4), Dale Kowalski (seat 5), Niamh Gallagher (seat 6) along the north side, each behind an acrylic name placard and a tall chip stack. Behind them, out of focus, the full north bleachers lit by stage spill and the teal-and-purple LED wall above; a tripod TV camera with a red tally light at the stage edge. ${CHAR.park} ${CHAR.vidal} ${CHAR.rocha} ${CHAR.kowalski} ${CHAR.gallagher}`,
    motion: 'The camera trucks slowly right (west to east) along the table. Each player sits still; at most one of them raises their eyes. Kowalski\'s hands stay flat on the rail.',
  }),
  shot({
    id: 'L7_table_north', chars: ['brenner', 'dealer', 'haddad', 'hale', 'justin'], set: ARENA, seconds: 10,
    prompt: `Reverse lateral tracking shot, 50mm, at table height from the north side of the stage looking south, so east is frame left and west is frame right. ${TABLE_LAYOUT} The out-of-focus backs of the north-side players in the foreground. Across the brightly lit green felt, from frame right to frame left: Lukas Brenner (seat 1, west of the dealer), the dealer facing camera behind her tablet with "GGPOKER" printed on the felt in front of her, Samir Haddad (seat 9), Walter Hale (seat 8) with both hands folded completely still on the rail, and at frame left, at the east end, Justin in seat 7 who has just sat down, an acrylic name placard "JUSTIN CHEN" in front of him; he does not look at the crowd. Behind them, out of focus: the lit glass plinth with the bracelet and cash, the long arm of the camera crane, the full south bleachers under the teal LED wall, and at frame left behind Justin the edge of the standing rail with flags. ${CHAR.brenner} ${CHAR.dealer} ${CHAR.haddad} ${CHAR.hale} ${CHAR.justin}`,
    motion: 'The camera trucks slowly toward frame left (west to east) past Brenner, the dealer, Haddad and Hale, and comes to rest on Justin at the east end. Hale\'s hands never move. Justin settles into the chair and looks down at the felt.',
  }),
  shot({
    id: 'L8_lockscreen', chars: [], set: BACKSTAGE, seconds: 4,
    prompt: `Insert, 100mm, locked off, on the press table in the vestibule: the black iPhone with no case lies face-up beside an open silver laptop. Cold laptop glow, a faint amber spill from the curtain gap. The phone screen is dark.`,
    motion: 'The phone lock screen lights up with a single notification banner that is completely out of focus and unreadable, the phone buzzes once very faintly, then the screen goes dark again.',
  }),
  shot({
    id: 'L9_first_hand', chars: ['justin', 'dealer'], set: ARENA, seconds: 7,
    prompt: `Overhead macro, 100mm, locked off, looking straight down at the brightly lit green felt under the warm-white key light, the teal LED glow at the black rail's edge and the small dark hole-card camera window in the rail. The dealer's hand (white shirt cuff, black vest edge) has just slid two face-down playing cards with dark red backs to rest in front of an acrylic name placard reading "JUSTIN CHEN". A man's hand in a charcoal pilled sweater cuff rests at the felt edge beside a tall stack of multicoloured tournament chips.`,
    motion: 'The dealer\'s hand withdraws. His fingers press down on the card corners and lift them slightly; the card faces are never visible. Then everything holds perfectly still.',
  }),
];
