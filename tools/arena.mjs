// Headless arena: play hands with the production engine and bots.
// Usage: node tools/arena.mjs [hands] [seed] [level]
import { createGame, startHand, act, botAction } from '../web/core/table.mjs';
import { mulberry32 } from '../web/core/cards.mjs';

export function playHands({ hands = 200, seed = 1, level = 'normal', policies = {}, onHand, game } = {}) {
  const rng = mulberry32(seed);
  const g = game || createGame({ seed, rng });
  g.sessionKey = `arena-${seed}`;
  if (level === 'advanced') { g.players[0].stack = 10000; }
  const timings = [];
  for (let h = 0; h < hands; h++) {
    // keep the hero seat at the requested table (the arena studies one table at a time)
    if (level === 'normal') for (const p of g.players) if (p.stack >= 9000) p.stack = 2000;
    if (level === 'advanced' && g.players[0].stack < 10000 && g.handNo === 0) g.players[0].stack = 10000;
    if (level === 'advanced' && g.players[0].stack <= 0) g.players[0].stack = 10000;
    if (level === 'kpc') { g.squidMode = true; g.kpcTable = true; if (g.players[0].stack < 10000) g.players[0].stack = g.kpcBuyIn || 200000; }
    startHand(g);
    let guard = 0;
    while (g.street !== 'complete') {
      if (g.street === 'runout') throw new Error('runout without handler');
      const seat = g.actor;
      const t0 = performance.now();
      const policy = policies[seat];
      const a = policy ? policy(g, seat, rng) : botAction(g, rng);
      timings.push({ ms: performance.now() - t0, street: g.street });
      act(g, a.type, a.amount);
      if (++guard > 400) throw new Error('hand did not finish');
    }
    onHand?.(g, h);
  }
  return { g, timings };
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  const hands = Number(process.argv[2] || 100), seed = Number(process.argv[3] || 1), level = process.argv[4] || 'normal';
  const t0 = performance.now();
  let chips = null, problems = 0;
  const { g, timings } = playHands({ hands, seed, level, onHand: g => {
    const total = g.players.reduce((s, p) => s + p.stack, 0);
    if (chips === null) chips = total;
  } });
  const byStreet = {};
  for (const t of timings) (byStreet[t.street] ||= []).push(t.ms);
  console.log(`${hands} hands in ${((performance.now() - t0) / 1000).toFixed(1)}s`);
  for (const [s, arr] of Object.entries(byStreet)) { arr.sort((a, b) => a - b); console.log(s, 'n', arr.length, 'mean', (arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(1), 'p95', arr[Math.floor(arr.length * .95)].toFixed(1), 'max', arr.at(-1).toFixed(1)); }
  console.log('stacks', g.players.map(p => `${p.name}:${p.stack}`).join(' '));
  void problems;
}
