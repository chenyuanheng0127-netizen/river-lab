// Generate the prologue score, commentary, dialogue and sound effects (docs/scripts/0-prologue.md) with ElevenLabs.
// Usage: node tools/gen-prologue-audio.mjs [music|vo|sfx] [id ...] [--force]
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ELEVENLABS_CAST } from '../web/core/story/voiceover-en.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'web/assets/cg/prologue/audio');
const API = 'https://api.elevenlabs.io/v1';
const KEY = (process.env.ELEVENLABS_API_KEY || readFileSync(path.join(os.homedir(), '.elevenlabs_key'), 'utf8')).trim();

const MUSIC = {
  id: 'm00_purple_robe',
  plan: {
    positive_global_styles: ['dark restrained cinematic orchestral score', 'D Dorian', '66 BPM', '4/4', 'melancholic', 'calm', 'lyrical', 'neo-noir', 'felt piano', 'solo cello', 'string orchestra'],
    negative_global_styles: ['epic trailer drums', 'electronic beats', 'synth arpeggios', 'electric guitar', 'pop', 'vocals with lyrics', 'happy', 'major key'],
    sections: [
      {
        section_name: 'A - Darkness',
        positive_local_styles: ['sparse felt piano single notes D and A', 'long reverb', 'deep sub-bass drone', 'very quiet', 'lots of silence'],
        negative_local_styles: ['melody', 'percussion', 'strings'],
        duration_ms: 6000, lines: [],
      },
      {
        section_name: 'B - The Walk',
        positive_local_styles: ['quiet felt piano quarter-note walking pulse at 66 BPM', 'solo cello melancholic lyrical melody starting on a falling fourth in its low-middle register', 'violas add a counter-line', 'string tremolo slowly thickening', 'gradual build'],
        negative_local_styles: ['drums', 'brass', 'choir', 'sudden changes'],
        duration_ms: 24000, lines: [],
      },
      {
        section_name: 'C - The Pause',
        positive_local_styles: ['almost silence', 'a single barely audible high violin harmonic held pianissimo', 'sub-bass drone very faint'],
        negative_local_styles: ['melody', 'piano', 'percussion', 'chords', 'cello'],
        duration_ms: 28000, lines: [],
      },
      {
        section_name: 'D - The Mothership',
        positive_local_styles: ['sudden full orchestral entrance in D minor', 'strings restate the cello melody an octave higher', 'four French horns underneath', 'wordless alto choir holding long notes', 'timpani roll only on the downbeat of every four bars', 'relentless steady crescendo to the loudest peak at the very end'],
        negative_local_styles: ['trailer hits', 'electronic', 'fade out', 'ending cadence', 'diminuendo'],
        duration_ms: 31000, lines: [],
      },
    ],
  },
};

const cast = name => ELEVENLABS_CAST[name];
const VO = [
  { id: 'c01_lon_bed', speaker: 'Lon', text: 'Good morning, everybody, and welcome to the Horseshoe in Las Vegas. Ten thousand and forty-one entries, and we are down to the last nine. In just a few minutes the players will make their way out to the final table.' },
  { id: 'c02_nick_bed', speaker: 'Nick', text: 'And you can feel it in the room this morning. Somebody in here is about to have a very, very long day.' },
  { id: 'c03_lon_walkout', speaker: 'Lon', text: 'And the players are making their way out now.' },
  { id: 'c04_lon_welcome', speaker: 'Lon', text: 'Welcome to the Horseshoe in Las Vegas. Ten thousand and forty-one entries. Nine players left.' },
  { id: 'c05_lon_brenner', speaker: 'Lon', text: 'Seat one, the chip leader, Lukas Brenner.' },
  { id: 'c06_nick_vidal', speaker: 'Nick', text: "Ana Vidal. The only one here who's sat at this table before." },
  { id: 'c07_lon_coleman', speaker: 'Lon', text: "Rusty Coleman, and that's most of his hometown on the rail." },
  { id: 'c08_nick_hale', speaker: 'Nick', text: "Walter Hale. Two bracelets. Watch his hands. They don't move." },
  { id: 'c09_lon_justinian', speaker: 'Lon', text: 'And in seat seven, a former software engineer from the Bay Area. Online, he plays as Justinian.' },
  { id: 'c10_nick_seventeen', speaker: 'Nick', text: "Seventeen months ago, he'd never played a hand of live poker.", settings: { stability: 0.7, style: 0.1 } },
  { id: 'z01_zoey_bag', speaker: 'Zoey', text: 'Not putting it in the bag?', settings: { stability: 0.6, style: 0.2 } },
  { id: 'j01_justin_hold', speaker: 'Justin', text: 'Hold this for me.', settings: { stability: 0.7, style: 0.1 } },
  { id: 'j02_justin_passcode', speaker: 'Justin', text: 'Same passcode.', settings: { stability: 0.7, style: 0.1 } },
  { id: 'z02_zoey_know', speaker: 'Zoey', text: '...I know.', settings: { stability: 0.65, style: 0.15 } },
  { id: 'd01_dealer_shuffle', speaker: 'Dealer', text: 'Shuffle up and deal.' },
  { id: 'd02_dealer_action', speaker: 'Dealer', text: 'Action on seat seven.' },
];

const SFX = [
  { id: 'x01_breath_close', seconds: 22, text: 'Close-miked slow, controlled male breathing through the nose in a silent dark room, calm and intimate, no voice, no music.' },
  { id: 'x02_arena_muffled', seconds: 30, text: 'A large arena crowd murmur and a PA announcer heard muffled through a thick stage curtain, low, indistinct and distant.' },
  { id: 'x03_footsteps_concrete', seconds: 12, text: 'Slow steady footsteps of canvas sneakers on a bare concrete floor, one step every 0.9 seconds, dry and close, no reverb.' },
  { id: 'x04_metal_detector', seconds: 1.5, text: 'A single short electronic chirp of a handheld security metal detector wand.' },
  { id: 'x05_plastic_pouch', seconds: 2.5, text: 'Soft crinkle of sealed clear plastic pouches shifting in a plastic bin.' },
  { id: 'x06_curtain_open', seconds: 4, text: 'A heavy stage curtain pulled open with a whoosh, followed by a sudden swell of a large indoor arena crowd.' },
  { id: 'x07_crowd_swell', seconds: 14, text: 'A large indoor arena crowd cheering and applauding, swelling up and then settling down to an excited murmur.' },
  { id: 'x08_phone_buzz', seconds: 1.2, text: 'A single soft smartphone vibration on a desk.' },
  { id: 'x09_shuffle', seconds: 4, text: 'A professional casino dealer riffle shuffling a deck of cards on felt, close.' },
  { id: 'x10_card_slide', seconds: 1.5, text: 'Two playing cards sliding across a felt table and stopping.' },
  { id: 'x11_room_tone', seconds: 16, text: 'Near-silent room tone of a huge air-conditioned arena, faint HVAC hum, one distant cough in the bleachers.' },
  { id: 'x12_chip_click', seconds: 0.8, text: 'A single clay poker chip set down on felt with a soft click.' },
  { id: 'x13_rain_car_roof', seconds: 16, text: 'Heavy cold rain drumming on a car roof, heard from inside the car, steady.' },
];

async function post(url, body) {
  for (let attempt = 1; attempt <= 4; attempt++) {
    const res = await fetch(url, { method: 'POST', headers: { 'xi-api-key': KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (res.ok) return Buffer.from(await res.arrayBuffer());
    const msg = await res.text();
    if (res.status !== 429 && res.status < 500) throw new Error(`${res.status} ${msg.slice(0, 300)}`);
    await new Promise(r => setTimeout(r, 4000 * attempt));
  }
  throw new Error('retries exhausted');
}

async function save(id, fn, force) {
  const file = path.join(OUT, `${id}.mp3`);
  if (existsSync(file) && !force) return console.log(`· ${id}`);
  try {
    writeFileSync(file, await fn());
    console.log(`✓ ${id}`);
  } catch (err) {
    process.exitCode = 1;
    console.log(`✗ ${id}  ${err.message}`);
  }
}

const argv = process.argv.slice(2);
const force = argv.includes('--force');
const kinds = ['music', 'vo', 'sfx'].filter(k => argv.includes(k));
const ids = argv.filter(a => !a.startsWith('--') && !['music', 'vo', 'sfx'].includes(a));
const want = (kind, id) => (!kinds.length || kinds.includes(kind)) && (!ids.length || ids.includes(id));
mkdirSync(OUT, { recursive: true });

const jobs = [];
if (want('music', MUSIC.id)) {
  jobs.push(() => save(MUSIC.id, () => post(`${API}/music?output_format=mp3_44100_128`, { composition_plan: MUSIC.plan, model_id: 'music_v1', respect_sections_durations: true }), force));
}
for (const line of VO.filter(v => want('vo', v.id))) {
  const c = cast(line.speaker);
  jobs.push(() => save(line.id, () => post(`${API}/text-to-speech/${c.voiceId}?output_format=mp3_44100_128`, {
    text: line.text,
    model_id: 'eleven_v3',
    language_code: 'en',
    voice_settings: { stability: c.stability, similarity_boost: c.similarity_boost, style: c.style, use_speaker_boost: true, ...(line.settings || {}) },
  }), force));
}
for (const fx of SFX.filter(s => want('sfx', s.id))) {
  jobs.push(() => save(fx.id, () => post(`${API}/sound-generation?output_format=mp3_44100_128`, { text: fx.text, duration_seconds: fx.seconds, prompt_influence: 0.6 }), force));
}

const pending = [...jobs];
await Promise.all(Array.from({ length: 3 }, async () => { while (pending.length) await pending.shift()(); }));
