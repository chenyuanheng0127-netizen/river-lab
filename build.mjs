import { readFile, writeFile, mkdir, copyFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.dirname(fileURLToPath(import.meta.url));
const files = {
  'index.html': 'text/html; charset=utf-8',
  'style.css': 'text/css; charset=utf-8',
  'app.mjs': 'text/javascript; charset=utf-8',
  'engine.mjs': 'text/javascript; charset=utf-8',
  'strategy.mjs': 'text/javascript; charset=utf-8',
  'coach.mjs': 'text/javascript; charset=utf-8',
};
const assets = {};
for (const [file, type] of Object.entries(files)) {
  assets[`/${file}`] = { type, body: await readFile(path.join(root, 'dist', file), 'utf8') };
}
const source = await readFile(path.join(root, 'worker.mjs'), 'utf8');
const marker = '/* EMBEDDED_ASSETS */ {}';
if (source.split(marker).length !== 2) throw new Error('Worker asset marker missing or duplicated.');
const embedded = JSON.stringify(assets).replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
await mkdir(path.join(root, 'dist', 'server'), { recursive: true });
await mkdir(path.join(root, 'dist', '.openai'), { recursive: true });
await writeFile(path.join(root, 'dist', 'server', 'index.js'), source.replace(marker, () => embedded));
await copyFile(path.join(root, '.openai', 'hosting.json'), path.join(root, 'dist', '.openai', 'hosting.json'));
console.log(`Built Worker with ${Object.keys(files).length} embedded assets.`);
