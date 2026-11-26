// Build the Sites deployment: embed every file under web/ into the Worker (dist/server/index.js).
// The local app and the Mac bundle serve web/ directly and do not need this step.
import { readFile, writeFile, mkdir, copyFile, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.dirname(fileURLToPath(import.meta.url));
const web = path.join(root, 'web');
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.json': 'application/json; charset=utf-8' };

async function walk(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...await walk(full));
    else if (TYPES[path.extname(entry.name)]) out.push(full);
  }
  return out;
}

const assets = {};
for (const file of await walk(web)) {
  const key = '/' + path.relative(web, file).split(path.sep).join('/');
  assets[key] = { type: TYPES[path.extname(file)], body: await readFile(file, 'utf8') };
}
const source = await readFile(path.join(root, 'worker.mjs'), 'utf8');
const marker = '/* EMBEDDED_ASSETS */ {}';
if (source.split(marker).length !== 2) throw new Error('Worker asset marker missing or duplicated.');
const embedded = JSON.stringify(assets).replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
await mkdir(path.join(root, 'dist', 'server'), { recursive: true });
await mkdir(path.join(root, 'dist', '.openai'), { recursive: true });
await writeFile(path.join(root, 'dist', 'server', 'index.js'), source.replace(marker, () => embedded));
await copyFile(path.join(root, '.openai', 'hosting.json'), path.join(root, 'dist', '.openai', 'hosting.json'));
console.log(`Built Worker with ${Object.keys(assets).length} embedded assets → dist/server/index.js`);
