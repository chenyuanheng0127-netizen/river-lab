// Render whitebox previz clips for prologue long takes (Forma GLB + Three.js cameras).
// Usage:
//   node tools/prologue-previz/render-previz.mjs [shotId ...]
//   node tools/prologue-previz/render-previz.mjs --all
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import puppeteer from 'puppeteer-core';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const PREVIZ = path.join(ROOT, 'web/assets/cg/prologue/previz');
const FRAMES = path.join(PREVIZ, 'frames');
const CLIPS = path.join(PREVIZ, 'clips');
const GLB = path.join(PREVIZ, 'set_whitebox.glb');
const VIEWER = path.join(ROOT, 'tools/prologue-previz/viewer.html');
const FFMPEG = process.env.FFMPEG || '/tmp/bin/ffmpeg';
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.glb': 'model/gltf-binary',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.json': 'application/json',
};

function serve(root) {
  return new Promise(resolve => {
    const server = createServer((req, res) => {
      const url = new URL(req.url, 'http://127.0.0.1');
      let rel = decodeURIComponent(url.pathname);
      if (rel === '/') rel = '/tools/prologue-previz/viewer.html';
      const file = path.join(root, rel.replace(/^\//, ''));
      if (!file.startsWith(root) || !existsSync(file)) {
        res.writeHead(404); res.end('missing'); return;
      }
      const ext = path.extname(file);
      res.writeHead(200, { 'Content-Type': mime[ext] || 'application/octet-stream' });
      res.end(readFileSync(file));
    });
    server.listen(0, '127.0.0.1', () => resolve(server));
  });
}

async function main() {
  if (!existsSync(GLB)) throw new Error(`missing ${GLB}; build scene.forma first`);
  if (!existsSync(CHROME)) throw new Error(`Chrome not found at ${CHROME}`);
  if (!existsSync(FFMPEG)) throw new Error(`ffmpeg not found at ${FFMPEG}`);

  mkdirSync(FRAMES, { recursive: true });
  mkdirSync(CLIPS, { recursive: true });

  const server = await serve(ROOT);
  const port = server.address().port;
  const glbHttp = `http://127.0.0.1:${port}/web/assets/cg/prologue/previz/set_whitebox.glb`;
  const pageUrl = `http://127.0.0.1:${port}/tools/prologue-previz/viewer.html?glb=${encodeURIComponent(glbHttp)}`;

  const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: 'new',
    args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-webgl', '--window-size=1536,800'],
  });
  const page = await browser.newPage();
  page.on('console', m => console.log(`[browser:${m.type()}]`, m.text()));
  page.on('pageerror', e => console.log('[pageerror]', e.message));
  await page.setViewport({ width: 1536, height: 658, deviceScaleFactor: 1 });
  await page.goto(pageUrl, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.waitForFunction(() => window.__previzReady === true || document.getElementById('hud')?.textContent?.includes('failed'), { timeout: 120000 });
  const hud = await page.evaluate(() => document.getElementById('hud')?.textContent || '');
  if (!hud.includes('ready')) throw new Error(`previz not ready: ${hud}`);

  const all = await page.evaluate(() => window.__previz.shots);
  const meta = await page.evaluate(() => {
    const m = {};
    for (const id of window.__previz.shots) m[id] = { frames: window.__previz.meta[id].frames, label: window.__previz.meta[id].label };
    return m;
  });

  const wanted = process.argv.slice(2).filter(a => a !== '--all');
  const queue = wanted.length ? wanted : all;

  for (const id of queue) {
    if (!meta[id]) throw new Error(`unknown shot ${id}`);
    const dir = path.join(FRAMES, id);
    mkdirSync(dir, { recursive: true });
    const n = meta[id].frames;
    console.log(`→ ${id}  ${n} frames  ${meta[id].label}`);
    for (let i = 0; i < n; i++) {
      const t = n === 1 ? 0 : i / (n - 1);
      await page.evaluate((shotId, tt) => window.__previz.render(shotId, tt), id, t);
      const buf = Buffer.from(await page.screenshot({ type: 'png', omitBackground: false }));
      writeFileSync(path.join(dir, `f${String(i).padStart(4, '0')}.png`), buf);
    }
    const out = path.join(CLIPS, `${id}.mp4`);
    await new Promise((resolve, reject) => {
      const args = [
        '-y', '-framerate', '12',
        '-i', path.join(dir, 'f%04d.png'),
        '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18',
        '-r', '24',
        out,
      ];
      const child = spawn(FFMPEG, args, { stdio: ['ignore', 'pipe', 'pipe'] });
      let err = '';
      child.stderr.on('data', d => { err += d; });
      child.on('close', code => (code === 0 ? resolve() : reject(new Error(err.slice(-400)))));
    });
    console.log(`✓ ${path.relative(ROOT, out)}`);
  }

  await browser.close();
  server.close();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
