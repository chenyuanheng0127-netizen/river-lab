// Fixed prompt blocks for the prologue and the 5-4 final table (docs/scripts/0-prologue-bible.md).
// Every keyframe prompt must be assembled from these blocks; shots may only add camera and action.
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const BIBLE_DIR = path.join(ROOT, 'web/assets/cg/prologue/bible');
export const TALL_GRASS_REF = path.join(ROOT, 'web/assets/photos/ref_tallgrass_incg_cover.jpg');
export const sheetPath = id => path.join(BIBLE_DIR, `char_${id}_sheet.png`);
export const setPath = id => path.join(BIBLE_DIR, `set_${id}_master.png`);

export const STYLE = 'A frame from a stylized 3D animated short film, rendered in the exact look of Axis Studios\' "The Tall Grass" (Love, Death + Robots, 2021, art director Bram Sels), as in the attached Tall Grass reference stills. Characters are sculpted animated-feature designs with clear, planar bone structure; supporting characters are caricatured (elongated heads, large noses, gaunt cheeks, big bony hands), while the two young leads are good-looking in a specific, characterful way without distortion; no face is a generic AI-handsome or AI-pretty face. All surfaces use hand-painted textures seen through a painterly shader: soft, broad oil-paint brush strokes in the light-to-shadow transitions, edges dissolving into the shadows, warm lit skin turning teal-green in shadow. Lighting is dim and motivated by small practical sources with fast falloff; the world is desaturated teal, green and indigo, with warm amber only near the light source. Restrained acting, subtle film grain. NOT photorealistic, NOT anime, NOT cel-shaded, NOT low-poly, NOT mosaic or faceted-crystal brushwork, NOT glossy, no beauty retouching, no watermark, no text unless specified.';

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

export const SET = {
  backstage: 'Backstage corridor of the WSOP Main Event final table arena at Horseshoe Las Vegas: a straight corridor running west to east, about 3 m wide and 20 m long, walled on both sides by 8 m tall black stage curtains; bare concrete floor with bundled black cable runs taped down with black gaffer tape. At the east end, the heavy black entrance curtain hangs half open in a narrow vertical gap about half a metre wide; warm amber light from the arena leaks through that gap and spills westward along the concrete floor, fading with distance. Along the south side midway: a row of black road cases with worn white stencil text "WSOP MAIN EVENT · FINAL TABLE", and a folding table with a handheld metal-detector wand and a grey plastic bin of sealed clear phone pouches. A few dim cold-teal safety lights overhead. No other light.',
  vestibule: 'The vestibule at the east end of the backstage corridor, right in front of the half-open black entrance curtain: on the north side, a press pen made of brass stanchions and black velvet rope, about 6 by 3 m, enclosing a long black press table with several open laptops; the north curtain wall behind it. The only warm light is the amber glow leaking through the vertical gap in the entrance curtain to the east; laptop screens add small cold-white glows; everything else is cold teal darkness. A stagehand dressed in black stands beside the curtain gap.',
  arena: 'The new WSOP Main Event final table arena at Horseshoe Las Vegas ("the mothership"), a vast dark round hall: at the centre, a 14 m circular stage two steps high with a glossy black floor and a thin amber LED strip along its edge; on it a racetrack-shaped nine-seat poker table with dark teal-green felt and a black leather rail; hanging about 6 m above the table, a single 12 m circular lighting truss ring that casts warm amber light straight down — the only key light in the hall. Three tiers of bleachers on the north, east and south sides sit in cold blue-black darkness, the seated audience reduced to dim, blurred, motionless shapes; dark LED video walls above them show only faint deep-blue movement, no text. South of the stage, about 3 m from the steps, a waist-high black plinth with a glass case holds a gold championship bracelet on a dark red velvet pad and a pyramid of banded cash bricks. On the west wall, the heavy black entrance curtain with a narrow vertical gap of light.',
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
    id: 'set_arena_master', dir: BIBLE_DIR, refs: [TALL_GRASS_REF],
    prompt: `${STYLE} ${WIDE} Wide establishing shot from high in the south bleachers looking north over the whole hall, ten minutes before play: ${SET.arena} ${TABLE_LAYOUT} The nine chairs are still empty; only the dealer is seated. ${CHAR.dealer}`,
  },
  {
    id: 'set_backstage_master', dir: BIBLE_DIR, refs: [TALL_GRASS_REF],
    prompt: `${STYLE} ${WIDE} Wide empty establishing shot from the west end of the corridor looking east toward the entrance curtain, camera low: ${SET.backstage} At the far end, the corridor widens into the vestibule: ${SET.vestibule} Nobody in the corridor; only the stagehand and, far away behind the press-pen rope, the small dark figure of one journalist.`,
  },
];
