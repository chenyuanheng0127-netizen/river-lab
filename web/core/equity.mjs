// All-in equity for known hands (TV-style percentages during an all-in runout).
import { scoreCards } from './cards.mjs';

/**
 * holes: array of [a,b] per contender, board: 0–5 cards, dead: other known cards.
 * Exact enumeration with ≤2 cards to come; Monte Carlo otherwise.
 */
export function showdownEquity(holes, board, dead = [], { samples = 6000, rng = Math.random } = {}) {
  const used = new Set([...holes.flat(), ...board, ...dead]);
  const rest = [];
  for (let c = 0; c < 52; c++) if (!used.has(c)) rest.push(c);
  const need = 5 - board.length;
  const shares = new Float64Array(holes.length);
  let total = 0;
  const settle = full => {
    let best = -1, winners = [];
    holes.forEach((h, i) => {
      const s = scoreCards([h[0], h[1], ...full]);
      if (s > best) { best = s; winners = [i]; } else if (s === best) winners.push(i);
    });
    for (const w of winners) shares[w] += 1 / winners.length;
    total++;
  };
  if (need === 0) settle(board);
  else if (need === 1) for (const a of rest) settle([...board, a]);
  else if (need === 2) for (let i = 0; i < rest.length; i++) for (let j = i + 1; j < rest.length; j++) settle([...board, rest[i], rest[j]]);
  else {
    const pool = rest.slice();
    for (let t = 0; t < samples; t++) {
      for (let k = 0; k < need; k++) { const j = k + Math.floor(rng() * (pool.length - k)); [pool[k], pool[j]] = [pool[j], pool[k]]; }
      settle([...board, ...pool.slice(0, need)]);
    }
  }
  return Array.from(shares, s => s / Math.max(1, total));
}
