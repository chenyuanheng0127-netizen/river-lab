// Prints the card sheets used by the title-cover render (tools/title-cover/bake.py).
//   node tools/title-cover/make-textures.mjs
// The faces are the game's real card CSS, so the cards on the cover are the cards you play with.
import path from 'node:path';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { openPage } from '../cdp.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, 'textures');
await mkdir(OUT, { recursive: true });

const W = 1016, H = 1422; // 63.5 × 88.9 mm at 16 px/mm
const page = await openPage(pathToFileURL(path.join(HERE, 'cards.html')).href, { width: W, height: H, log: true });
try {
  await page.waitFor('Array.isArray(window.sheetNames) && document.fonts.status === "loaded"', 8000, 100);
  const names = await page.eval('window.sheetNames');
  for (const name of names) {
    await page.eval(`window.showSheet(${JSON.stringify(name)})`);
    await page.sleep(120);
    await page.shot(path.join(OUT, `${name}.png`), { x: 0, y: 0, width: W, height: H });
    console.log('sheet', name);
  }
} finally {
  await page.close();
}
