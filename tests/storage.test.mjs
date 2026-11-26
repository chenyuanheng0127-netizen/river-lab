// Save migration: a real v36 session (generated with the old engine) must load into the new
// controller without losing chips, hands, reads or settings, and keep playing.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createLocalController } from '../web/ui/local.mjs';
import { legalActions } from '../web/core/table.mjs';

const fixture = await readFile(new URL('./fixtures/v36-session.json', import.meta.url), 'utf8');
const old = JSON.parse(fixture);

function memoryStorage(initial = {}) {
  const data = new Map(Object.entries(initial));
  return { getItem: k => data.has(k) ? data.get(k) : null, setItem: (k, v) => data.set(k, String(v)), removeItem: k => data.delete(k), data };
}

const storage = memoryStorage({ 'river-lab-v2': fixture });
const heroTotal = old.game.players[0].stack + old.game.players[0].total;
const ctl = createLocalController({ storage, view: { idle: () => Promise.resolve() }, onToast: () => {} });
const s = ctl.session;
assert.equal(s.version, 3);
assert.equal(s.migratedFrom, 'v36');
assert.equal(s.hands.length, old.hands.length, 'hand history kept');
assert.equal(s.hands.find(h => h.ai?.status === 'done')?.ai.text, '旧复盘文本', 'saved AI reviews kept');
assert.equal(s.stats.hands, 6); assert.equal(s.stats.correct, 2);
assert.equal(s.settings.speed, 'fast', '4× mode carries over');
assert.ok(Array.isArray(s.game.stats) && s.game.stats.length === 8, 'public reads migrated to stats');
assert.equal(s.game.stats[1].hands, old.game.publicReads[1].hands);
assert.equal(s.game.tableLevel, 'advanced');
assert.equal(s.game.players[0].stack + s.game.players[0].total, heroTotal, 'hero chips intact');
assert.equal(storage.getItem('river-lab-v2'), fixture, 'old save left untouched as a backup');

// The in-progress hand from the old version plays out under the new engine and bots.
let guard = 0;
while (ctl.game.street !== 'complete' && guard++ < 200) {
  const g = ctl.game;
  if (g.actor === 0) ctl.act(legalActions(g).canCheck ? 'check' : 'fold');
  else { const { botAction, act } = await import('../web/core/table.mjs'); const a = botAction(g); act(g, a.type, a.amount); }
}
assert.equal(ctl.game.street, 'complete');
const total = ctl.game.players.reduce((sum, p) => sum + p.stack, 0);
const before = old.game.players.reduce((sum, p) => sum + p.stack + p.total, 0);
assert.equal(total, before, 'chips conserved across the version change');
ctl.stop();
// next hand starts normally and persists under the new key
ctl.next(); ctl.stop();
assert.ok(storage.getItem('river-lab-v3'), 'new save written');
const reloaded = createLocalController({ storage, view: { idle: () => Promise.resolve() } });
assert.equal(reloaded.session.id, s.id);
assert.equal(reloaded.game.handNo, ctl.game.handNo);
reloaded.stop();

// A brand-new player gets a fresh table.
const fresh = createLocalController({ storage: memoryStorage(), view: { idle: () => Promise.resolve() } });
assert.equal(fresh.game.players[0].stack, 2000); assert.equal(fresh.game.tableLevel, 'normal');
fresh.stop();

console.log('Storage checks passed: v36 save migrated (chips, hands, AI reviews, reads, speed), in-progress hand finished, new key persisted, old key untouched.');
