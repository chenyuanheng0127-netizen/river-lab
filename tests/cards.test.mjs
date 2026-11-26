// Evaluator correctness: compare the fast evaluator against the previous (slow, well-tested) one.
import assert from 'node:assert/strict';
import { scoreCards, evaluate, boardMasks, scoreWithBoard, bestFive, mulberry32, shuffled, COMBOS, COMBO_A, COMBO_B, comboIndex, classOf, className, classFromName, CLASS_COMBOS, describeScore } from '../web/core/cards.mjs';

let legacy;
try { legacy = (await import('./fixtures/legacy-evaluate.mjs')).evaluate; } catch { legacy = null; }

const rng = mulberry32(20261126);
const sign = n => n > 0 ? 1 : n < 0 ? -1 : 0;
let compared = 0;
if (legacy) {
  for (let t = 0; t < 40000; t++) {
    const n = 5 + (t % 3), deck = shuffled(rng);
    const a = deck.slice(0, n), b = deck.slice(n, 2 * n);
    const la = legacy(a), lb = legacy(b), na = scoreCards(a), nb = scoreCards(b);
    assert.equal(na >> 20, la.category, `category ${a}`);
    assert.equal(sign(na - nb), sign(la.score - lb.score), `order ${a} vs ${b}`);
    // same board, different holes: the realistic comparison
    const board = deck.slice(0, 5), h1 = deck.slice(5, 7), h2 = deck.slice(7, 9);
    const l1 = legacy([...h1, ...board]).score, l2 = legacy([...h2, ...board]).score;
    const bm = boardMasks(board);
    assert.equal(sign(scoreWithBoard(bm, ...h1) - scoreWithBoard(bm, ...h2)), sign(l1 - l2));
    assert.equal(scoreWithBoard(bm, ...h1), scoreCards([...h1, ...board]));
    compared++;
  }
}

// Hand-picked checks
const P = s => s.split(' ').map(x => { const r = '23456789TJQKA'.indexOf(x[0]); const su = 'shdc'.indexOf(x[1]); return su * 13 + r; });
const cat = s => scoreCards(P(s)) >> 20;
assert.equal(cat('As Ks Qs Js Ts 2d 3c'), 8);
assert.equal(cat('As 2s 3s 4s 5s Kd Kc'), 8); // steel wheel
assert.ok(scoreCards(P('6s 2s 3s 4s 5s')) > scoreCards(P('As 2s 3s 4s 5s')));
assert.equal(cat('Ah 2d 3c 4s 5h 9d Td'), 4);
assert.equal(cat('Ah Ad Ac Kd Kc Ks 2d'), 6);
assert.ok(scoreCards(P('Ah Ad Ac Kd Kc Ks 2d')) > scoreCards(P('Kh Kd Kc Ad Ac 2s 3d')));
assert.equal(cat('9h 9d 9c 9s 2d 3c 4d'), 7);
assert.ok(scoreCards(P('9h 9d 9c 9s Ad 3c 4d')) > scoreCards(P('9h 9d 9c 9s Kd Qc Jd')));
assert.equal(cat('2h 2d 3c 3s 4d 4c 9d'), 2);
assert.ok(scoreCards(P('2h 2d 3c 3s 4d 4c Ad')) > scoreCards(P('2h 2d 3c 3s 4d 4c Kd')));
assert.equal(evaluate(P('As Ks Qs Js Ts')).name, '同花顺');
assert.deepEqual(evaluate(P('Ah Ad 7c 5s 3d 2c 9h')).kickers, [14, 9, 7, 5]);
assert.equal(describeScore(scoreCards(P('As Ks Qs Js Ts'))), '皇家同花顺');
assert.deepEqual(bestFive(P('As Ks Qs Js Ts 2d 3c')).sort((a, b) => a - b), P('As Ks Qs Js Ts').sort((a, b) => a - b));
assert.equal(bestFive(P('Ah Ad 7c 5s 3d 2c 9h')).length, 5);

// combos & classes
assert.equal(COMBOS, 1326);
for (let k = 0; k < COMBOS; k++) assert.equal(comboIndex(COMBO_A[k], COMBO_B[k]), k);
assert.equal(CLASS_COMBOS.reduce((s, c) => s + c.length, 0), 1326);
assert.equal(className(classOf(P('As')[0], P('Ks')[0])), 'AKs');
assert.equal(className(classOf(P('As')[0], P('Kd')[0])), 'AKo');
assert.equal(className(classOf(P('7s')[0], P('7d')[0])), '77');
assert.equal(classFromName('AKs'), 1);
assert.equal(classFromName('AKo'), 13);
assert.equal(classFromName('AA'), 0);
for (let c = 0; c < 169; c++) assert.equal(classFromName(className(c)), c);

// speed
const deck = shuffled(rng), t0 = performance.now();
let x = 0;
for (let i = 0; i < 300000; i++) { const o = (i * 7) % 45; x ^= scoreCards(deck, 7) + o; deck.push(deck.shift()); }
const ns = (performance.now() - t0) / 300000 * 1e6;
console.log(`Cards checks passed: ${compared} legacy comparisons, ~${ns.toFixed(0)} ns per 7-card score.`);
