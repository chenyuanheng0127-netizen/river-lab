// Strategy sanity scenarios: hand-built spots where any competent player has an obvious answer.
// These guard against regressions that statistics would hide.
import assert from 'node:assert/strict';
import { createGame, startHand, act, botAction, legalActions } from '../web/core/table.mjs';
import { mulberry32 } from '../web/core/cards.mjs';

const C = s => s.split(' ').map(x => 'shdc'.indexOf(x.at(-1)) * 13 + '23456789TJQKA'.indexOf(x[0]));

/** Fresh hand with chosen holes for some seats and a fixed board order. Button at seat 0. */
function rig({ holes = {}, board = [], stacks = {}, stats = null, seed = 1, level = 'normal' }) {
  const g = createGame({ seed });
  g.sessionKey = `scenario-${seed}-${Math.random()}`;
  if (level === 'advanced') g.players[0].stack = 10000;
  for (const [seat, s] of Object.entries(stacks)) g.players[seat].stack = s;
  startHand(g);
  // inject observations after the table change (each table keeps its own reads)
  if (stats) g.stats = stats.map(x => ({ ...Object.fromEntries(Object.keys(g.stats[0]).map(k => [k, 0])), ...x }));
  const used = new Set([...Object.values(holes).flat(), ...board]);
  const rest = Array.from({ length: 52 }, (_, i) => i).filter(c => !used.has(c));
  for (let s = 0; s < 8; s++) g.players[s].hole = holes[s] ? [...holes[s]] : [rest.pop(), rest.pop()];
  const [f1, f2, f3, t, r] = board;
  const tail = board.length === 5 ? [r, rest.pop(), t, rest.pop(), f3, f2, f1, rest.pop()] : [];
  g.deck = [...rest, ...tail];
  return g;
}

const N = 40;
function frequency(make, seat, predicate) {
  let hits = 0;
  for (let i = 0; i < N; i++) {
    const g = make(i);
    assert.equal(g.actor, seat, `expected seat ${seat} to act, got ${g.actor}`);
    const a = botAction(g, mulberry32(1000 + i));
    if (predicate(a, g)) hits++;
  }
  return hits / N;
}

const results = {};
// 1) AA facing an all-in shove calls
results.aaCallsShove = frequency(i => {
  const g = rig({ holes: { 4: C('As Ad') }, seed: i + 1 });
  act(g, 'raise', g.players[3].stack); // UTG (seat 3) shoves
  return g;
}, 4, a => a.type === 'call' || a.type === 'raise');
assert.equal(results.aaCallsShove, 1, 'AA must never fold to a shove');

// 2) 72o under the gun folds
results.sevenTwoFolds = frequency(i => rig({ holes: { 3: C('7c 2d') }, seed: i + 50 }), 3, a => a.type === 'fold');
assert.ok(results.sevenTwoFolds >= 0.9, `72o UTG should fold (${results.sevenTwoFolds})`);

// 3) KK facing an open never folds
results.kkContinues = frequency(i => {
  const g = rig({ holes: { 5: C('Kh Kd') }, seed: i + 100 });
  act(g, 'raise', 60); act(g, 'fold');
  return g;
}, 5, a => a.type !== 'fold');
assert.equal(results.kkContinues, 1, 'KK must continue against an open');

// helper: limp/check everyone to the flop, heads-up between two seats
function headsUpTo(street, g, seats, actionsBySeat = {}) {
  // fold everyone except the given seats preflop; seats call/check
  while (g.street === 'preflop') {
    const s = g.actor;
    if (!seats.includes(s)) act(g, 'fold'); else act(g, legalActions(g).toCall ? 'call' : 'check');
  }
  const order = ['flop', 'turn', 'river'];
  while (order.indexOf(g.street) < order.indexOf(street)) {
    const s = g.actor;
    const fn = actionsBySeat[g.street]?.[s];
    if (fn) fn(g); else act(g, legalActions(g).toCall ? 'call' : 'check');
  }
  return g;
}

// 4) River nut flush, checked to the bot in position: value bets
results.nutsBetIP = frequency(i => {
  const g = rig({ holes: { 6: C('Ah Kh'), 2: C('9c 9s') }, board: C('2h 7h Jh 4c 8d'), seed: i + 200 });
  headsUpTo('river', g, [2, 6]);
  act(g, 'check'); // BB (seat 2) is out of position on the river
  return g;
}, 6, a => a.type === 'raise');
assert.ok(results.nutsBetIP >= 0.9, `nut flush in position must bet the river (${results.nutsBetIP})`);

// 5) River nuts facing a bet never folds
results.nutsNeverFold = frequency(i => {
  const g = rig({ holes: { 6: C('Ah Kh'), 2: C('9c 9s') }, board: C('2h 7h Jh 4c 8d'), seed: i + 300 });
  headsUpTo('river', g, [2, 6]);
  act(g, 'raise', 40 + Math.round(g.pot * 0.75 / 10) * 10);
  return g;
}, 6, a => a.type !== 'fold');
assert.equal(results.nutsNeverFold, 1, 'the nuts never fold');

// 6) Top set on a dry flop facing a bet never folds
results.setContinues = frequency(i => {
  const g = rig({ holes: { 6: C('Kc Kd'), 2: C('Qs Js') }, board: C('Ks 7d 2c 9h 3s'), seed: i + 400 });
  headsUpTo('flop', g, [2, 6]);
  act(g, 'raise', Math.round(g.pot * 0.66 / 10) * 10);
  return g;
}, 6, a => a.type !== 'fold');
assert.equal(results.setContinues, 1, 'top set must continue on a dry flop');

// 7) Pure air facing a pot-sized river bet from a proven value-only nit folds
const nit = { hands: 300, vpip: 30, pfr: 24, threeBetOpp: 120, threeBet: 2, betOpp: 200, bets: 30, faceBet: 120, foldToBet: 80, raiseToBet: 3, riverWeakShows: 0, riverValueShows: 14 };
const stats = Array.from({ length: 8 }, (_, s) => s === 2 ? nit : {});
results.airFoldsToNit = frequency(i => {
  const g = rig({ holes: { 6: C('5c 4d'), 2: C('Ad Ac') }, board: C('Ks Qh 9d 2c Js'), stats: structuredClone(stats), seed: i + 500, level: 'advanced' });
  headsUpTo('river', g, [2, 6]);
  act(g, 'raise', Math.round(g.pot / 100) * 100 || 100);
  return g;
}, 6, a => a.type === 'fold');
assert.ok(results.airFoldsToNit >= 0.85, `air should fold to a value-only nit (${results.airFoldsToNit})`);

// 8) A tiny bet does not push a reasonable pair out
results.pairVsMinBet = frequency(i => {
  const g = rig({ holes: { 6: C('9c 9h'), 2: C('Ad 5d') }, board: C('Ks 7d 2c 4h 3s'), seed: i + 600 });
  headsUpTo('flop', g, [2, 6]);
  act(g, 'raise', 20);
  return g;
}, 6, a => a.type !== 'fold');
assert.ok(results.pairVsMinBet >= 0.95, `a pair must not fold to a min-bet (${results.pairVsMinBet})`);

// 9) Short stack on the button shoves a decent ace when folded to
results.shortShove = frequency(i => {
  const g = rig({ holes: { 0: C('Ah 5c') }, stacks: { 0: 160 }, seed: i + 700 });
  for (const s of [3, 4, 5, 6, 7]) { assert.equal(g.actor, s); act(g, 'fold'); }
  return g;
}, 0, (a, g) => a.type === 'raise' && a.amount === legalActions(g).maxRaiseTo);
assert.ok(results.shortShove >= 0.7, `8bb A5o on the button should shove (${results.shortShove})`);

// 10) Adaptation: bluff the folder more than the station; value-bet thin against the station more than the nit.
const folder = { hands: 300, vpip: 60, pfr: 40, threeBetOpp: 100, threeBet: 6, betOpp: 200, bets: 50, faceBet: 160, foldToBet: 120, raiseToBet: 4, riverWeakShows: 0, riverValueShows: 5 };
const station = { hands: 300, vpip: 170, pfr: 15, threeBetOpp: 100, threeBet: 2, betOpp: 200, bets: 40, faceBet: 160, foldToBet: 15, raiseToBet: 3, riverWeakShows: 2, riverValueShows: 2 };
function riverSpot(holes, board, oppStats, seed) {
  const st = Array.from({ length: 8 }, (_, s) => s === 2 ? structuredClone(oppStats) : {});
  const g = rig({ holes, board, stats: st, seed, level: 'advanced' });
  // seat 6 raises preflop, barrels flop and turn; BB (seat 2) calls down and checks the river
  while (g.street === 'preflop') {
    const s = g.actor;
    if (s === 6 && !g.history.some(h => h.type === 'raise')) act(g, 'raise', 250);
    else if (s === 2) act(g, 'call'); else act(g, 'fold');
  }
  for (const street of ['flop', 'turn']) {
    while (g.street === street) {
      const s = g.actor;
      if (s === 6) act(g, legalActions(g).toCall ? 'call' : 'raise', Math.round(g.pot * 0.6 / 100) * 100 || 100);
      else act(g, legalActions(g).toCall ? 'call' : 'check');
    }
  }
  act(g, 'check'); // BB checks the river to the aggressor
  return g;
}
const missedDraw = { 6: C('8h 7h'), 2: C('Qs Qc') }, missedBoard = C('Ah Kh 2c 5s 9d');
results.bluffVsFolder = frequency(i => riverSpot(missedDraw, missedBoard, folder, 2000 + i), 6, a => a.type === 'raise');
results.bluffVsStation = frequency(i => riverSpot(missedDraw, missedBoard, station, 3000 + i), 6, a => a.type === 'raise');
assert.ok(results.bluffVsFolder > results.bluffVsStation, `bluff the folder more (${results.bluffVsFolder} vs ${results.bluffVsStation})`);
assert.ok(results.bluffVsStation < 0.5, `rarely bluff a station (${results.bluffVsStation})`);
assert.ok(results.bluffVsFolder > 0.05, `missed draws do bluff sometimes (${results.bluffVsFolder})`);
const middlePair = { 6: C('Kc Td'), 2: C('9c 9s') }, mpBoard = C('Kd 7s 2c 4h 3s');
results.thinVsStation = frequency(i => riverSpot(middlePair, mpBoard, station, 4000 + i), 6, a => a.type === 'raise');
results.thinVsNit = frequency(i => riverSpot(middlePair, mpBoard, nit, 5000 + i), 6, a => a.type === 'raise');
assert.ok(results.thinVsStation > results.thinVsNit, `value bet thinner against stations (${results.thinVsStation} vs ${results.thinVsNit})`);

// 11) Stack depth: deep stacks change how much gets in with one pair and how much small pairs are worth.
function deepGame(seed, stack) {
  const g = createGame({ seed }); g.sessionKey = `deep-${seed}-${stack}-${Math.random()}`;
  g.players[0].stack = 10000;
  startHand(g); // advanced table, 50/100
  // re-deal stacks for this hand only
  for (const p of g.players) { const put = p.total; p.stack = stack - put; }
  g.startingStacks = g.players.map(p => p.stack + p.total);
  return g;
}
// QQ facing a 4-bet with 1,000bb behind does not put the whole stack in
results.deepQQNoJam = frequency(i => {
  const g = deepGame(6000 + i, 100000);
  const used = new Set(C('Qh Qd'));
  g.players[4].hole = C('Qh Qd');
  for (const s of [0, 1, 2, 3, 5, 6, 7]) { const free = Array.from({ length: 52 }, (_, c) => c).filter(c => !used.has(c)); g.players[s].hole = [free[s * 2], free[s * 2 + 1]]; g.players[s].hole.forEach(c => used.add(c)); }
  act(g, 'raise', 250);     // UTG opens
  act(g, 'raise', 900);     // seat 4 (QQ) 3-bets
  for (const s of [5, 6, 7, 0, 1, 2]) act(g, 'fold');
  act(g, 'raise', 2400);    // UTG 4-bets
  return g;
}, 4, (a, g) => !(a.type === 'raise' && a.amount === legalActions(g).maxRaiseTo));
assert.ok(results.deepQQNoJam >= 0.95, `QQ must not stack off 1,000bb against a 4-bet (${results.deepQQNoJam})`);
// speculative hands (suited connectors) play more when deep: implied odds; shallow stacks kill them
const pairCall = stack => frequency(i => {
  const g = deepGame(7000 + i, stack);
  g.players[0].hole = C('7h 6h');
  const used = new Set(C('7h 6h'));
  for (const s of [1, 2, 3, 4, 5, 6, 7]) { const free = Array.from({ length: 52 }, (_, c) => c).filter(c => !used.has(c)); g.players[s].hole = [free[s * 2], free[s * 2 + 1]]; g.players[s].hole.forEach(c => used.add(c)); }
  act(g, 'raise', 250);      // UTG opens
  for (const s of [4, 5, 6, 7]) act(g, 'fold');
  return g;
}, 0, a => a.type !== 'fold');
results.setMineDeep = pairCall(50000); results.setMineShort = pairCall(2500);
assert.ok(results.setMineDeep >= results.setMineShort + 0.1, `76s plays more deep than short (${results.setMineDeep} vs ${results.setMineShort})`);
// top pair, weak kicker, facing a huge raise with 500bb behind: mostly folds
results.deepTopPairFoldsToJamRaise = frequency(i => {
  const g = rig({ holes: { 6: C('Kc 4d'), 2: C('7s 7c') }, board: C('Kd 9s 7h 2c 3s'), seed: 8000 + i, level: 'advanced' });
  for (const p of g.players) p.stack = 50000 - p.total;
  g.startingStacks = g.players.map(p => p.stack + p.total);
  headsUpTo('flop', g, [2, 6]);
  act(g, 'check');
  act(g, 'raise', Math.round(g.pot * 0.6 / 100) * 100); // bot seat 6 bets... we force it
  act(g, 'raise', legalActions(g).maxRaiseTo);          // BB check-raises all-in (500bb)
  return g;
}, 6, a => a.type === 'fold');
assert.ok(results.deepTopPairFoldsToJamRaise >= 0.7, `top pair weak kicker should not stack 500bb into a check-raise jam (${results.deepTopPairFoldsToJamRaise})`);

// 12) Every bot action across many random spots is legal and fast
{
  const rng = mulberry32(99);
  let n = 0, slow = 0;
  for (let t = 0; t < 120; t++) {
    const g = createGame({ seed: 900 + t }); g.sessionKey = 'legal-' + t;
    startHand(g);
    while (g.street !== 'complete') {
      const L = legalActions(g);
      const t0 = performance.now();
      const a = botAction(g, rng);
      if (performance.now() - t0 > 150) slow++;
      assert.ok(['fold', 'check', 'call', 'raise'].includes(a.type));
      if (a.type === 'raise') { assert.ok(L.canRaise && a.amount >= L.minRaiseTo && a.amount <= L.maxRaiseTo && a.amount % 10 === 0, JSON.stringify({ a, L })); }
      if (a.type === 'check') assert.ok(L.canCheck);
      act(g, a.type, a.amount); n++;
    }
  }
  results.legalActions = n; results.slowDecisions = slow;
  assert.ok(slow <= n * 0.02, 'decisions should be fast');
}

console.log('Strategy scenario checks passed:', JSON.stringify(results));
