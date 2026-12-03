// Generate the prologue bible sheets and long-take keyframes (docs/scripts/0-prologue.md) through Codex CLI image generation.
// Usage: node tools/gen-prologue-keyframes.mjs [frameId ...] [--concurrency=3] [--force]
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { BIBLE_FRAMES, SHOTS, REAL_SET_REFS } from './prologue-bible.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function runFrame(frame, force) {
  const target = path.join(frame.dir, `${frame.id}.png`);
  if (existsSync(target) && !force) return Promise.resolve({ id: frame.id, skipped: true });
  const instruction = [
    'Generate exactly one image with your built-in image generation tool. Do not write code, scripts or any other files.',
    'The attached images are binding references: match the Tall Grass stills for rendering, palette and character stylization, and match any attached character model sheet or set master exactly for faces, wardrobe, props and set layout.',
    ...(frame.refs.some(r => REAL_SET_REFS.includes(r))
      ? ['The attached real photographs of the WSOP arena are set references only: reproduce their stage, table, LED screens, lighting rig, sponsor signage, crowd and broadcast cameras faithfully, but render everything in the Tall Grass painted look, never photographically.']
      : []),
    'Landscape 1536x1024.',
    `Image prompt: ${frame.prompt}`,
    `When the image is generated, copy the generated PNG file to exactly this path, overwriting it: ${target}`,
    'Reply with only that path.',
  ].join('\n');
  const args = ['exec', '--skip-git-repo-check', '-s', 'workspace-write', '-C', ROOT, '--add-dir', frame.dir];
  for (const r of frame.refs) args.push('-i', r);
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
const queue = [...BIBLE_FRAMES, ...SHOTS].filter(f => !wanted.length || wanted.includes(f.id));
for (const f of queue) mkdirSync(f.dir, { recursive: true });

const missing = queue.flatMap(f => f.refs.filter(r => !existsSync(r)).map(r => `${f.id}: ${path.relative(ROOT, r)}`));
if (missing.length) {
  console.error(`missing references:\n${missing.join('\n')}`);
  process.exit(1);
}

const results = [];
const pending = [...queue];
const worker = async () => {
  while (pending.length) {
    const r = await runFrame(pending.shift(), force);
    results.push(r);
    console.log(`${r.skipped ? '·' : r.ok ? '✓' : '✗'} ${r.id}${r.ok || r.skipped ? '' : `  ${r.tail}`}`);
  }
};
await Promise.all(Array.from({ length: Math.max(1, Math.min(concurrency, pending.length)) }, worker));
process.exitCode = results.every(r => r.ok || r.skipped) ? 0 : 1;
