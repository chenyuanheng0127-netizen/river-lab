// Board tables: compare the fast kernels with brute-force enumeration.
import assert from 'node:assert/strict';
import { getBoardTable, equityVsRange, equityVsRanges, percentilesInRange } from '../web/core/boards.mjs';
import { COMBOS, COMBO_A, COMBO_B, scoreCards, mulberry32, shuffled, comboIndex } from '../web/core/cards.mjs';

const rng = mulberry32(7);
function brute(board, combo, W, runouts) {
  const a = COMBO_A[combo], b = COMBO_B[combo];
  let num = 0, den = 0;
  for (const extra of runouts) {
    if (extra.includes(a) || extra.includes(b)) continue;
    const full = [...board, ...extra];
    const mine = scoreCards([a, b, ...full]);
    let win = 0, tot = 0;
    for (let k = 0; k < COMBOS; k++) {
      const c = COMBO_A[k], d = COMBO_B[k], w = W[k];
      if (!(w > 0) || full.includes(c) || full.includes(d) || c === a || c === b || d === a || d === b) continue;
      const s = scoreCards([c, d, ...full]);
      tot += w; win += s < mine ? w : s === mine ? w / 2 : 0;
    }
    if (tot > 0) { num += win / tot; den++; }
  }
  return num / den;
}

for (const len of [5, 4, 3]) {
  const deck = shuffled(rng), board = deck.slice(0, len);
  const t0 = performance.now();
  const table = getBoardTable(board);
  const ms = performance.now() - t0;
  const W = new Float64Array(COMBOS);
  for (let k = 0; k < COMBOS; k++) W[k] = table.live[k] ? (rng() < 0.3 ? rng() : 0) : 0;
  const eq = equityVsRange(table, W);
  for (let t = 0; t < 6; t++) {
    let combo;
    do combo = Math.floor(rng() * COMBOS); while (!table.live[combo]);
    const b = brute(board, combo, W, table.runouts);
    assert.ok(Math.abs(eq[combo] - b) < 1e-9, `len ${len} combo ${combo}: ${eq[combo]} vs ${b}`);
  }
  // multiway with one range equals heads-up
  const someCombo = table.ehsOrder[table.ehsOrder.length - 1];
  assert.ok(Math.abs(equityVsRanges(table, someCombo, [W]) - eq[someCombo]) < 1e-9);
  const q = percentilesInRange(table, W);
  assert.ok(q.every(v => v >= 0 && v <= 1));
  console.log(`board ${len}: table ${ms.toFixed(1)} ms, runouts ${table.runouts.length}, texture ${JSON.stringify(table.texture)}`);
  const t1 = performance.now();
  for (let i = 0; i < 20; i++) equityVsRange(table, W);
  console.log(`  equityVsRange: ${((performance.now() - t1) / 20).toFixed(2)} ms`);
}
// sanity: on a flop the nut hand has very high ehs; ehs vs random of AA preflop-like
const P = s => s.split(' ').map(x => 'shdc'.indexOf(x[1]) * 13 + '23456789TJQKA'.indexOf(x[0]));
const t = getBoardTable(P('Ks 7d 2c'));
const kk = comboIndex(...P('Kh Kd')), sevtwo = comboIndex(...P('7h 2h')), air = comboIndex(...P('4h 3h'));
assert.ok(t.ehs[kk] > 0.95 && t.ehs[sevtwo] > 0.8 && t.ehs[air] < 0.45, `${t.ehs[kk]} ${t.ehs[sevtwo]} ${t.ehs[air]}`);
console.log('Board table checks passed.');
