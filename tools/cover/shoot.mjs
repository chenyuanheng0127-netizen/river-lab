// Photographs fixed frames of a live cover scene with a real GPU (headless Chrome + Metal).
// Usage: node tools/cover/shoot.mjs <outDir> scene=after-hours t=0,2.5,5 [w=1440] [h=900] [name=prefix] [q=extra&query] [eval=js]
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const [outDir, ...rest] = process.argv.slice(2);
const arg = (k, d) => rest.find(a => a.startsWith(k + '='))?.slice(k.length + 1) ?? d;
const scene = arg('scene', 'after-hours'), times = arg('t', '0').split(',').map(Number);
const W = Number(arg('w', 1440)), H = Number(arg('h', 900)), prefix = arg('name', scene), extra = arg('q', ''), probe = arg('eval', '');
process.env.CDP_GPU ||= '--use-angle=metal --enable-gpu --ignore-gpu-blocklist';

const { startLocalServer } = await import(path.join(ROOT, 'server/local-server.mjs'));
const { openPage } = await import(path.join(ROOT, 'tools/cdp.mjs'));
await mkdir(outDir, { recursive: true });
const app = await startLocalServer({ port: 0, lanPort: 0, discovery: false, quiet: true });
const page = await openPage(`http://127.0.0.1:${app.port}/ui/cover/lab.html?scene=${scene}&t=${times[0]}${extra ? '&' + extra : ''}`, { width: W, height: H });
try {
  const ok = await page.waitFor('window.__coverReady || window.__coverError', 40000);
  const error = await page.eval('window.__coverError || (window.__coverReady === true ? "" : String(window.__coverReady))');
  if (!ok || error) throw new Error(error || 'cover did not start');
  for (const t of times) {
    const t0 = Date.now();
    const info = await page.eval(`window.__cover.seek(${JSON.stringify(scene)}, ${t}).then(i => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r(i)))))`);
    const file = path.join(outDir, `${prefix}-t${String(t).replace('.', '_')}.png`);
    await page.shot(file);
    console.log(file, JSON.stringify(info), `${Date.now() - t0}ms`);
    if (probe) console.log('  eval:', JSON.stringify(await page.eval(probe)));
  }
} catch (e) {
  console.log('FAILED:', e.message);
  process.exitCode = 1;
} finally {
  const bad = page.logs.filter(l => /error|exception|warn/i.test(l)).slice(0, 12);
  if (bad.length) console.log(bad.join('\n').slice(0, 3000));
  await page.close();
  await app.close();
}
