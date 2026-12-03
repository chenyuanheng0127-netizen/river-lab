// Generate the prologue keyframes (docs/scripts/0-prologue.md) through Codex CLI image generation.
// Usage: node tools/gen-prologue-keyframes.mjs [frameId ...] [--concurrency=3] [--force]
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { BIBLE_FRAMES } from './prologue-bible.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT_DIR = path.join(ROOT, 'web/assets/cg/prologue');
const ref = p => path.join(ROOT, 'web/assets/photos', p);

const PREFIX = 'In the signature painted visual style of Axis Studios\' "The Tall Grass" (Love, Death + Robots): stylized American neo-noir oil illustration, every frame a painting. Sculpted angular planar geometry, chiseled facial and architectural facets, rich visible impasto brushwork and dry-brush canvas texture, dramatic chiaroscuro rim lighting with warm sodium-amber (#E88B28 / #F4A940) and tungsten gold cutting against deep Prussian indigo (#0D1B2A) and slate teal (#1B3A4B). Tactile 35mm film grain, atmospheric haze. Match the brushwork, palette and faceting of the attached style reference images. Strictly NO anime, NO cel-shading, NO glossy airbrushed skin, NO flat vector art, NO watermark, NO extra text beyond what is specified.';
const JUSTIN = 'Justin Chen, a lean 29-year-old East Asian man with angular cheekbones, slightly messy short black hair, thin black rectangular glasses, wearing a plain charcoal crewneck knit sweater with no logos or sponsor patches and a black lanyard with a WSOP player credential; same face as the attached Justin reference image';
const ZOEY = 'Zoey Wang, a 29-year-old East Asian woman with dark wavy hair in a loose low bun with a ballpoint pen pushed through it, thin gold round wire glasses, a black button-up shirt with sleeves rolled to the forearm, a blue MEDIA credential lanyard; same face as the attached Zoey reference image';

const WIDE = 'Anamorphic 2.39:1 widescreen cinematic frame: keep the top 15% and bottom 15% of the image as plain dark negative space that will be cropped away, with every subject inside the central horizontal band. Low-key noir lighting: about 70% of the frame falls into deep shadow; a single motivated warm amber source cuts against cold teal-blue darkness; desaturated, muted, gloomy, quiet. Restrained naturalistic acting: neutral faces, nobody smiles, no exaggerated expressions, no gestures. Any background crowd is far away, dark, out of focus and completely still. Shallow depth of field with anamorphic lens character, oval bokeh, subtle horizontal flare.';

const STYLE_REFS = [ref('vegas_convention_corridor.jpg'), ref('wsop_bracelet_dawn.jpg')];
const JUSTIN_REF = ref('justin_6max_river_call_35mm.jpg');
const ZOEY_REF = ref('ig_zoey_newsroom_late.jpg');

const FRAMES = [
  {
    id: 'w04_handoff_wide', refs: [JUSTIN_REF, ZOEY_REF, ...STYLE_REFS],
    prompt: `${WIDE} Wide two-shot, 40mm, camera low and still: at a press rail in a dark poker arena, brass stanchions and a black velvet rope cross the frame. ${JUSTIN} stands on the left side of the rope holding a black smartphone out at waist height; ${ZOEY} stands on the other side looking down at the phone, not taking it yet. Both small in the frame, framed by darkness. Far behind them, the blurred amber glow of the final table stage. Cold teal light on her, a thin amber rim on him.`,
  },
  {
    id: 'w05_arena_threshold', refs: [JUSTIN_REF, ...STYLE_REFS],
    prompt: `${WIDE} Wide shot from behind ${JUSTIN}, a dark silhouette standing at a gap in towering black curtains, looking into a vast dark arena. Far ahead, a single nine-seat poker final table glows under a ring of amber light; everything else, the bleachers and LED walls, is sunk in near-black cold blue, the seated crowd only faint, blurred, motionless shapes.`,
  },
  {
    id: 'w06_table_dolly', refs: STYLE_REFS,
    prompt: `${WIDE} Long lateral dolly view along the edge of a televised poker final table at eye level: four seated players in a row, seen in near-profile, perfectly still and quiet under hard amber top light, faces calm and unreadable: a pale German man in a grey hoodie stacking chips, a composed Spanish woman with hair pulled back, a heavy-set Texan in a worn trucker cap sitting quietly, and a silver-haired 63-year-old with reading glasses on a cord, hands folded motionless on the rail. Beyond the pool of light the arena is black; spectators are dark blurred shapes.`,
  },
  {
    id: 'k01_eyes_dark', refs: [JUSTIN_REF, ...STYLE_REFS],
    prompt: `Extreme close-up 85mm of ${JUSTIN}: only his eyes and the bridge of his glasses emerge from near-total darkness. A single thin horizontal line of hot amber light leaking from a curtain seam crosses the bridge of his glasses; tiny specks of distant LED light glint in the lenses. Eyes just opening, calm, focused. Everything else falls into deep Prussian indigo black.`,
  },
  {
    id: 'k02_corridor_walk', refs: [JUSTIN_REF, ...STYLE_REFS],
    prompt: `Wide 24mm lateral tracking frame, strict side profile: ${JUSTIN} walks from frame left to frame right through a narrow backstage corridor formed by towering black stage curtains, mid-stride at the instant his front heel strikes the bare concrete floor (taped cable runs on the floor). His body is outlined only by a thin amber rim light from a curtain seam; his face is mostly in shadow. Deep indigo darkness, haze.`,
  },
  {
    id: 'k04_zoey_eyes', refs: [ZOEY_REF, ...STYLE_REFS],
    prompt: `Extreme close-up 85mm of ${ZOEY}: her eyes behind thin gold round glasses, her gaze sliding past the camera toward something behind the viewer's shoulder. Cool slate-teal light on her face, a sliver of warm tungsten-gold spill on one cheekbone, out-of-focus amber LED bokeh behind. Calm, unreadable.`,
  },
  {
    id: 'k05_justin_eyes', refs: [JUSTIN_REF, ...STYLE_REFS],
    prompt: `Extreme close-up 85mm of ${JUSTIN}: his eyes behind thin black rectangular glasses looking just off-camera at someone very close, waiting. Small reflections of distant amber LED stage lights in the lenses, warm amber rim light on one side of his face, the rest in indigo shadow. Still, restrained.`,
  },
  {
    id: 'k07_brenner', refs: STYLE_REFS,
    prompt: 'Portrait 85mm at a televised poker final table under hard amber top light: Lukas Brenner, a pale German player in his early thirties with a tight jaw and a grey hoodie, looking down while mechanically stacking a tall wall of chips. Out-of-focus LED walls and dark bleachers behind.',
  },
  {
    id: 'k08_vidal', refs: STYLE_REFS,
    prompt: 'Portrait 85mm at a televised poker final table under hard amber top light: Ana Vidal, a composed Spanish woman around forty with her hair pulled back perfectly, twisting open a plain bottle of water and looking calmly off-camera. Out-of-focus LED walls and dark bleachers behind.',
  },
  {
    id: 'k09_coleman', refs: STYLE_REFS,
    prompt: 'Medium shot 50mm at a televised poker final table: Rusty Coleman, a big fifty-year-old Texan amateur in a worn trucker cap, turning in his chair to raise a hand toward the packed rail behind him, laughing; behind him a crowd of hometown supporters cheering, out of focus, warm amber light. No readable signs.',
  },
  {
    id: 'k10_hale', refs: STYLE_REFS,
    prompt: 'Portrait 85mm at a televised poker final table under hard amber top light: Walter Hale, a 63-year-old silver-haired American poker legend, reading glasses hanging on a thin cord, both hands folded and resting perfectly still on the table rail like a carved wooden statue; only his eyes are alive, watching someone across the table. Deep indigo background.',
  },
  {
    id: 'k11_seat_seven', refs: [JUSTIN_REF, ...STYLE_REFS],
    prompt: `Medium shot 50mm at a televised poker final table under a massive overhead ring of amber LED light: ${JUSTIN} has just sat down in his seat behind an acrylic name placard that reads exactly "JUSTIN CHEN", a neat stack of chips in front of him. He does not look at the crowd; his eyes are on the felt. Blurred bleachers and LED walls behind him.`,
  },
  {
    id: 'p01_backstage_start', refs: [JUSTIN_REF, ...STYLE_REFS],
    prompt: `Wide low-angle 24mm cinematic frame. Backstage behind towering black curtain walls of the WSOP Main Event final table arena at Horseshoe Las Vegas, 9:50 AM. Bare concrete floor with taped cable runs, a row of black road cases with worn white stencil text "WSOP MAIN EVENT · FINAL TABLE", a folding table holding a handheld security metal-detector wand and an empty grey plastic bin. A single vertical seam in the curtain leaks a blade of hot amber LED light across the floor. ${JUSTIN} walks toward camera out of deep indigo shadow, half his face cut by the amber blade of light. Dust hangs in the beam.`,
  },
  {
    id: 'p02_rule64_start', refs: STYLE_REFS,
    prompt: 'Close-up 50mm insert. Side of a black road case with a laminated printed notice taped on it, sharp black text reading exactly "RULE 64", "FINAL THREE TABLES", "ALL ELECTRONIC DEVICES MUST BE REMOVED". Below it, a grey plastic bin full of sealed clear plastic phone pouches, each holding a smartphone and labelled with handwritten masking tape "SEAT 2", "SEAT 5", "SEAT 8". A man\'s hand in a charcoal knit sleeve enters from the right holding a black smartphone, hovering above the bin. Amber rim light from the left, indigo shadows.',
  },
  {
    id: 'p03_zoey_rail_start', refs: [ZOEY_REF, ...STYLE_REFS],
    prompt: `Medium close-up 50mm. At the press rail of a poker arena: brass stanchions with black velvet rope. ${ZOEY} stands behind the rope looking down at an open laptop, its cool blue screen glow lighting her chin and glasses. Behind her, out-of-focus spectator bleachers and amber LED bokeh. Her expression is focused and unreadable.`,
  },
  {
    id: 'p04_handoff_start', refs: [JUSTIN_REF, ZOEY_REF, ...STYLE_REFS],
    prompt: `Over-the-shoulder two-shot 35mm. Foreground left: ${JUSTIN}, seen from behind at three-quarter angle, extending a black smartphone across a black velvet rope. Right of frame: ${ZOEY}, standing behind the rope, not yet taking the phone, looking at it. Warm tungsten-gold spill from the arena on his shoulder, cool slate-teal on her face. Out-of-focus brass stanchion in foreground.`,
  },
  {
    id: 'p04_handoff_end', refs: [JUSTIN_REF, ZOEY_REF, ...STYLE_REFS], after: 'p04_handoff_start',
    prompt: 'Same composition and lighting as the attached p04_handoff_start frame: over-the-shoulder two-shot across a black velvet rope. Now her hand has closed around the black smartphone; his fingertips still rest on its edge. She looks up at his face. Tension in the small gap between their hands.',
  },
  {
    id: 'p05_black_glass_start', refs: STYLE_REFS,
    prompt: 'Macro 100mm. A black smartphone lying face-up in a woman\'s open palm, screen dark and glossy like a black mirror, reflecting a ring of amber LED stage lights and the distant silhouette of a man walking away. Her thumb rests on the side button without pressing. Rolled black shirt cuff, a gold line of light along the glass edge.',
  },
  {
    id: 'p06_spotlight_start', refs: [JUSTIN_REF, ...STYLE_REFS],
    prompt: `Medium-wide 35mm from behind a press rail. ${JUSTIN} seen from behind walking toward a gap in towering black curtains; a stagehand in black is pulling the curtain open, and blinding amber-white LED light pours through, turning him into a crisp silhouette with glowing rim light. Haze in the beam, indigo darkness around.`,
  },
  {
    id: 'p06_spotlight_end', refs: [...STYLE_REFS], after: 'p06_spotlight_start',
    prompt: 'Same angle as the attached p06_spotlight_start frame: the man is now a small sharp silhouette standing at the threshold of the blazing amber-white light, the black curtain swinging closed behind him, the gap narrowing. Haze, lens bloom, deep indigo surroundings.',
  },
  {
    id: 'p07_mothership_start', refs: STYLE_REFS,
    prompt: 'Epic high wide crane shot. The new WSOP Main Event final table arena at Horseshoe Las Vegas, July 2027: a circular stage with one nine-seat poker table under a massive overhead ring of LED light, surrounded by LED video walls and packed spectator bleachers sunk in deep indigo shadow. In front of the table, a glass display plinth holding a gold diamond-studded championship bracelet beside a neat pyramid of banded cash bricks. A dealer in a black vest waits at the table. Hot amber top light on the felt, haze in the air.',
  },
  {
    id: 'p08_lockscreen_start', refs: STYLE_REFS,
    prompt: 'Close-up 50mm. On a press desk at the rail: a black smartphone lying face-up beside a silver laptop keyboard. The phone\'s lock screen glows with a single notification banner that is completely out of focus and unreadable. The laptop screen shows a word-processor document whose title line reads "JUSTINIAN" with a blinking cursor; the body text is soft and unreadable. Cool screen light against warm amber spill from the arena.',
  },
  {
    id: 'p09_first_hand_start', refs: STYLE_REFS,
    prompt: 'Overhead macro 100mm. Green-teal poker felt under a hard amber top light. A dealer\'s hand has just slid two face-down playing cards (dark red backs) toward an acrylic name placard reading "JUSTIN CHEN". A man\'s fingers in a charcoal knit sleeve press the card corners and lift them slightly; the card faces are not visible. A short stack of chips at the edge of frame.',
  },
];

function runFrame(frame, force) {
  const dir = frame.dir || OUT_DIR;
  const target = path.join(dir, `${frame.id}.png`);
  if (existsSync(target) && !force) return Promise.resolve({ id: frame.id, skipped: true });
  const refs = [...frame.refs];
  if (frame.after) refs.unshift(path.join(OUT_DIR, `${frame.after}.png`));
  const bible = Boolean(frame.dir);
  const instruction = [
    'Generate exactly one image with your built-in image generation tool. Do not write code, scripts or any other files.',
    bible
      ? 'The attached images are binding references: match the Tall Grass stills for rendering, palette and character stylization, and match any attached character model sheet or set master exactly for faces, wardrobe, props and set layout.'
      : 'Use the attached images only as references for painting style and, where named, for the characters\' faces.',
    bible ? 'Landscape 1536x1024.' : 'Landscape 1536x1024. Keep every important subject inside the central 84% of the image height (it will be center-cropped to 16:9).',
    `Image prompt: ${bible ? '' : `${PREFIX} `}${frame.prompt}`,
    `When the image is generated, copy the generated PNG file to exactly this path, overwriting it: ${target}`,
    'Reply with only that path.',
  ].join('\n');
  const args = ['exec', '--skip-git-repo-check', '-s', 'workspace-write', '-C', ROOT, '--add-dir', dir];
  for (const r of refs) args.push('-i', r);
  args.push('--', instruction);
  return new Promise(resolve => {
    const child = spawn('codex', args, { stdio: ['ignore', 'pipe', 'pipe'] });
    let log = '';
    child.stdout.on('data', d => { log += d; });
    child.stderr.on('data', d => { log += d; });
    child.on('close', code => resolve({ id: frame.id, ok: code === 0 && existsSync(target), code, tail: log.trim().split('\n').slice(-3).join(' | ') }));
  });
}

const argv = process.argv.slice(2);
const force = argv.includes('--force');
const concurrency = Number((argv.find(a => a.startsWith('--concurrency=')) || '--concurrency=3').split('=')[1]);
const wanted = argv.filter(a => !a.startsWith('--'));
const queue = [...BIBLE_FRAMES, ...FRAMES].filter(f => !wanted.length || wanted.includes(f.id));
mkdirSync(OUT_DIR, { recursive: true });
for (const f of queue) if (f.dir) mkdirSync(f.dir, { recursive: true });

const results = [];
async function runPool(frames) {
  const pending = [...frames];
  const worker = async () => {
    while (pending.length) {
      const frame = pending.shift();
      if (frame.after && !existsSync(path.join(OUT_DIR, `${frame.after}.png`))) {
        results.push({ id: frame.id, ok: false, tail: `needs ${frame.after} first` });
        console.log(`✗ ${frame.id}  needs ${frame.after} first`);
        continue;
      }
      const r = await runFrame(frame, force);
      results.push(r);
      console.log(`${r.skipped ? '·' : r.ok ? '✓' : '✗'} ${r.id}${r.ok || r.skipped ? '' : `  ${r.tail}`}`);
    }
  };
  await Promise.all(Array.from({ length: Math.max(1, Math.min(concurrency, pending.length)) }, worker));
}
await runPool(queue.filter(f => !f.after));
await runPool(queue.filter(f => f.after));
process.exitCode = results.every(r => r.ok || r.skipped) ? 0 : 1;
