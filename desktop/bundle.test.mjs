// Mac bundle smoke test: the bundled Node runs the bundled game server, serves the new UI, and passes strict codesign verification.
import assert from 'node:assert/strict';
import { spawn, execFileSync } from 'node:child_process';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { access } from 'node:fs/promises';

const root = path.dirname(fileURLToPath(import.meta.url));
const appBundle = path.join(root, "Justinian's Chips.app");
const resources = path.join(appBundle, 'Contents/Resources');
await access(path.join(resources, 'node'));
await access(path.join(resources, 'cloudflared'));
execFileSync('/usr/bin/codesign', ['--verify', '--deep', '--strict', appBundle]);
const free = (host = '127.0.0.1') => new Promise(resolve => { const s = net.createServer(); s.listen(0, host, () => { const p = s.address().port; s.close(() => resolve(p)); }); });
const port = await free('127.0.0.1'), lanPort = await free('0.0.0.0');
const child = spawn(path.join(resources, 'node'), ['local-server.mjs', '--no-ai'], { cwd: path.join(resources, 'game'), env: { ...process.env, RIVER_LAB_PORT: String(port), RIVER_LAB_LAN_PORT: String(lanPort), RIVER_LAB_DISCOVERY_PORT: 'off' }, stdio: ['ignore', 'pipe', 'pipe'] });
try {
  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('bundled backend did not start')), 10000);
    child.once('exit', code => { clearTimeout(timer); reject(new Error('backend exited ' + code)); });
    child.stdout.on('data', d => { if (String(d).includes('RIVER LAB ready')) { clearTimeout(timer); resolve(); } });
  });
  const base = `http://127.0.0.1:${port}`;
  const config = await (await fetch(base + '/api/config')).json();
  assert.equal(config.version, 40); assert.equal(config.backend, 2); assert.equal(config.aiAvailable, false); assert.equal(config.lan, true); assert.equal(config.tunnel, true);
  assert.match(await (await fetch(base + '/')).text(), /JUSTINIAN'S CHIPS|查士丁尼的筹码|HIGH LIMIT ROOM|RIVER LAB|FIFTH STREET/);
  for (const file of ['/main.mjs', '/style.css', '/css/lan.css', '/css/career.css', '/core/strategy.mjs', '/core/terms.mjs', '/core/tournament.mjs', '/core/career.mjs', '/core/puzzles.mjs', '/ui/table-view.mjs', '/ui/cast.mjs', '/ui/arm.mjs', '/ui/dealer.mjs', '/ui/cinema.mjs', '/ui/dialogue.mjs', '/ui/music.mjs', '/ui/phone.mjs', '/ui/vault.mjs', '/ui/sound.mjs', '/ui/qr.mjs', '/join.html']) {
    assert.equal((await fetch(base + file)).status, 200, file);
  }
  const room = await (await fetch(base + '/api/lan/create', { method: 'POST', headers: { 'content-type': 'application/json', origin: base }, body: '{}' })).json();
  assert.equal(room.open, true);
  assert.equal((await fetch(`http://127.0.0.1:${room.port}/join`)).status, 200);
  console.log('Bundle checks passed: codesign valid, bundled Node + game server, UI assets, LAN room from the app backend.');
} finally { child.kill(); }
