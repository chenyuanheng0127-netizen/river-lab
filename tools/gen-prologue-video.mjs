// Turn the prologue long-take keyframes into Seedance 2.5 clips (docs/scripts/0-prologue.md §四).
// Key: ~/.seedance_key. References must be public HTTPS URLs: upload web/assets/cg/prologue/{shots,bible}/ somewhere
// readable and pass its base with --host=https://.../prologue (the tool appends shots/<id>.png and bible/<file>.png).
// Usage:
//   node tools/gen-prologue-video.mjs [shotId ...] --host=URL            dry run: prints payloads and cost
//   node tools/gen-prologue-video.mjs [shotId ...] --host=URL --submit   creates jobs, polls, downloads
//   node tools/gen-prologue-video.mjs --resume                           polls jobs already in jobs.json
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SHOTS, BIBLE_DIR } from './prologue-bible.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT_DIR = path.join(ROOT, 'web/assets/cg/prologue/video');
const JOBS = path.join(OUT_DIR, 'jobs.json');
const API = 'https://yioapp.top/openapi/v1';
const MODEL = 'model-383098755454392198';
const POINTS_PER_JOB = 35;

const argv = process.argv.slice(2);
const opt = name => (argv.find(a => a.startsWith(`--${name}=`)) || '').split('=').slice(1).join('=');
const host = opt('host').replace(/\/$/, '');
// --urls=map.json: { "<shotId>.png" | "char_<id>_sheet.png": "https://…" or a local .jpg/.png path, sent inline as base64 }.
const urlMap = opt('urls') ? JSON.parse(readFileSync(opt('urls'), 'utf8')) : null;
const inline = file => `data:image/${file.endsWith('.png') ? 'png' : 'jpeg'};base64,${readFileSync(file).toString('base64')}`;
const urlFor = (folder, file) => {
  if (!urlMap) return `${host}/${folder}/${file}`;
  const v = urlMap[file];
  return v && !v.startsWith('https://') && existsSync(v) ? inline(v) : v;
};
const model = opt('model') || MODEL;
const submit = argv.includes('--submit');
const resume = argv.includes('--resume');
const wanted = argv.filter(a => !a.startsWith('--'));

const key = () => readFileSync(path.join(os.homedir(), '.seedance_key'), 'utf8').trim();
const api = async (method, route, body) => {
  const res = await fetch(`${API}${route}`, {
    method,
    headers: { Authorization: `Bearer ${key()}`, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`${method} ${route} → ${res.status} ${text.slice(0, 300)}`);
  return JSON.parse(text);
};

// The keyframe is @图片1 and fixes composition; the character sheets after it only pin faces and wardrobe.
function payload(shot) {
  const keyframe = urlFor('shots', `${shot.id}.png`);
  const sheets = shot.refs
    .filter(r => r.startsWith(BIBLE_DIR) && path.basename(r).startsWith('char_'))
    .map(r => urlFor('bible', path.basename(r)));
  if (![keyframe, ...sheets].every(u => u && /^(https:|data:image\/)/.test(u))) throw new Error(`${shot.id}: reference URL missing`);
  const sheetNote = sheets.length
    ? ` @图片2${sheets.length > 1 ? `–@图片${sheets.length + 1}` : ''} are character model sheets: keep every face, hairstyle and costume exactly as on them.`
    : '';
  return {
    model,
    prompt: `@图片1 is the first frame of this shot: start exactly on it and keep its composition, lighting, palette and painterly Tall Grass rendering for the whole clip.${sheetNote} ${shot.motion} Anamorphic 2.39:1 framing, dark and quiet, cold teal shadows with warm amber only near the light source, subtle film grain. No text overlays, no subtitles, no added people.`,
    duration: shot.seconds,
    ratio: '21:9',
    resolution: '720p',
    image_urls: [keyframe, ...sheets],
  };
}

const loadJobs = () => (existsSync(JOBS) ? JSON.parse(readFileSync(JOBS, 'utf8')) : {});
const saveJobs = jobs => writeFileSync(JOBS, `${JSON.stringify(jobs, null, 2)}\n`);
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function poll(id, job) {
  for (;;) {
    const t = await api('GET', `/videos/${job.task}`);
    if (t.status === 'completed') {
      const res = await fetch(`${API}/videos/${job.task}/content`, { headers: { Authorization: `Bearer ${key()}` } });
      if (!res.ok) throw new Error(`download ${id} → ${res.status}`);
      const file = path.join(OUT_DIR, `${id}.mp4`);
      writeFileSync(file, Buffer.from(await res.arrayBuffer()));
      return { ...job, status: 'completed', file: path.relative(ROOT, file) };
    }
    if (t.status === 'failed') return { ...job, status: 'failed', reason: t.failure_reason, paymentStatus: t.paymentStatus };
    await sleep(20000);
  }
}

mkdirSync(OUT_DIR, { recursive: true });
const jobs = loadJobs();

if (resume) {
  const open = Object.entries(jobs).filter(([, j]) => j.status === 'submitted');
  await Promise.all(open.map(async ([id, j]) => {
    jobs[id] = await poll(id, j);
    saveJobs(jobs);
    console.log(`${jobs[id].status === 'completed' ? '✓' : '✗'} ${id} ${jobs[id].reason || jobs[id].file}`);
  }));
} else {
  if (!urlMap && !host.startsWith('https://')) {
    console.error('pass --host=https://… where shots/ and bible/ are publicly readable, or --urls=map.json');
    process.exit(1);
  }
  const queue = SHOTS.filter(s => !wanted.length || wanted.includes(s.id));
  const missing = queue.filter(s => !existsSync(path.join(s.dir, `${s.id}.png`)));
  if (missing.length) {
    console.error(`keyframes missing: ${missing.map(s => s.id).join(', ')}`);
    process.exit(1);
  }
  console.log(`${queue.length} clips × ${POINTS_PER_JOB} points ≈ ${queue.length * POINTS_PER_JOB} points (${model})`);
  if (!submit) {
    for (const s of queue) {
      const p = payload(s);
      console.log(JSON.stringify({ ...p, image_urls: p.image_urls.map(u => u.slice(0, 60)) }, null, 2));
    }
  } else {
    const { balance } = await api('GET', '/account');
    if (balance < queue.length * POINTS_PER_JOB) {
      console.error(`balance ${balance} points is not enough`);
      process.exit(1);
    }
    for (const s of queue) {
      const t = await api('POST', '/videos', payload(s));
      jobs[s.id] = { task: t.id || t.task_id, status: 'submitted', model, at: new Date().toISOString() };
      saveJobs(jobs);
      console.log(`→ ${s.id} ${jobs[s.id].task}`);
    }
    await Promise.all(queue.map(async s => {
      jobs[s.id] = await poll(s.id, jobs[s.id]);
      saveJobs(jobs);
      console.log(`${jobs[s.id].status === 'completed' ? '✓' : '✗'} ${s.id} ${jobs[s.id].reason || jobs[s.id].file}`);
    }));
  }
}
