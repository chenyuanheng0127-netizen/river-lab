// Preflop knowledge: hand ordering, position ranges, class-vs-class equities and
// equity realization. Pure data + small helpers; the decisions live in strategy.mjs.

import DATA from './probability-data.mjs';
import { COMBOS, COMBO_A, COMBO_B, COMBO_CLASS, CLASS_COMBOS, classInfo, classFromName, className } from './cards.mjs';

// ---------------------------------------------------------------- equity matrix
// EQ[i * 169 + j]: all-in equity of class i against class j (suit-averaged, ties split).
export const EQ = new Float32Array(169 * 169);
{
  const map = DATA.classes.map(name => classFromName(name.toUpperCase().replace(/^(..)(.)$/, (m, r, s) => r + s.toLowerCase())));
  for (let i = 0; i < 169; i++) for (let j = 0; j < 169; j++) {
    const [win, tie] = DATA.matrix[i][j];
    EQ[map[i] * 169 + map[j]] = win + tie / 2;
  }
}
export const EQ_VS_RANDOM = new Float32Array(169);
for (const row of DATA.ranking) EQ_VS_RANDOM[classFromName(row.name)] = row.equityVsRandom;

// ---------------------------------------------------------------- opening priority
// Approximate solver opening priority for 8-max 100bb: earlier = opened from earlier seats.
const ORDER_TEXT = `AA KK QQ AKs JJ AQs AKo TT AJs KQs 99 ATs AQo KJs 88 QJs KTs A9s AJo 77 JTs QTs A8s KQo A5s 66
A7s A4s T9s K9s ATo 55 A6s A3s KJo Q9s 98s J9s A2s 44 QJo KTo 87s T8s K8s 33 A9o 22 J8s 97s K7s 76s Q8s JTo
QTo 65s K6s 86s K5s A8o T7s 54s 75s K9o K4s Q7s A7o J7s 96s 64s K3s A5o Q9o Q6s J9o T9o K2s A6o 53s 85s Q5s
A4o 98o T8o J8o 43s Q4s 74s A3o K8o T6s 63s J6s 95s 87o Q3s A2o 97o Q8o Q2s 84s J5s 52s K7o 76o 86o J4s T5s
42s 73s K6o J3s 65o T7o 94s Q7o K5o J2s 62s T4s 75o 96o 93s 32s J7o 54o K4o 83s T3s Q6o 64o 85o K3o 92s T2s
82s Q5o 53o J6o K2o 72s 74o Q4o T6o 95o 43o J5o Q3o 63o 84o 52o J4o Q2o 73o T5o 42o J3o 94o 62o T4o J2o 93o
32o T3o 83o 92o T2o 82o 72o`;
export const OPEN_ORDER = (() => {
  const listed = ORDER_TEXT.split(/\s+/).filter(Boolean).map(classFromName);
  const seen = new Set(listed);
  const rest = [...Array(169).keys()].filter(c => !seen.has(c)).sort((a, b) => EQ_VS_RANDOM[b] - EQ_VS_RANDOM[a]);
  return [...listed.filter((c, i) => listed.indexOf(c) === i), ...rest];
})();
/** Midpoint percentile of every class in the opening order (0 = best). */
export const OPEN_PCT = new Float64Array(169);
{
  let cum = 0;
  for (const c of OPEN_ORDER) { const n = classInfo(c).combos; OPEN_PCT[c] = (cum + n / 2) / COMBOS; cum += n; }
}

// Ordering for continuing against a raise: hands that play well against strength first.
// Equity against a tight range rewards pairs and big aces; playability rewards suited hands.
export const DEFEND_PCT = (() => {
  const tight = topClasses(0.16);
  const score = new Float64Array(169);
  for (let c = 0; c < 169; c++) {
    const info = classInfo(c);
    let s = classEquityVsClassWeights(c, tight);
    if (info.suited) s += 0.035;
    if (!info.pair && info.hi - info.lo <= 2 && info.lo >= 3) s += 0.015;
    if (!info.pair && !info.suited && info.lo < 8) s -= 0.03;
    score[c] = s;
  }
  const order = [...Array(169).keys()].sort((a, b) => score[b] - score[a]);
  const pct = new Float64Array(169);
  let cum = 0;
  for (const c of order) { const n = classInfo(c).combos; pct[c] = (cum + n / 2) / COMBOS; cum += n; }
  return pct;
})();

function topClasses(width) {
  const w = new Float64Array(169);
  for (let c = 0; c < 169; c++) w[c] = OPEN_PCT[c] <= width ? 1 : 0;
  return w;
}

function classEquityVsClassWeights(c, weights) {
  let num = 0, den = 0;
  for (let j = 0; j < 169; j++) {
    const w = weights[j] * classInfo(j).combos;
    if (w > 0) { num += w * EQ[c * 169 + j]; den += w; }
  }
  return den ? num / den : 0.5;
}

// ---------------------------------------------------------------- ranges
export const smoothStep = (x, edge) => 1 / (1 + Math.exp(-x / edge));

/** Combo weights of the top `width` fraction of hands by a percentile table. */
export function topRange(width, pct = OPEN_PCT, edge = 0.012, floor = 0) {
  const W = new Float64Array(COMBOS);
  for (let k = 0; k < COMBOS; k++) W[k] = floor + (1 - floor) * smoothStep(width - pct[COMBO_CLASS[k]], edge);
  return W;
}

/** Class-level likelihood helper (169 values) for "top width" behaviour. */
export function topClassLikelihood(width, pct = OPEN_PCT, edge = 0.012) {
  const L = new Float64Array(169);
  for (let c = 0; c < 169; c++) L[c] = smoothStep(width - pct[c], edge);
  return L;
}

// Classes that make good light 3-bets / 4-bets: blockers and playability, not calling hands.
export const BLUFF_3BET = new Set(['A5s', 'A4s', 'A3s', 'A2s', 'K9s', 'K8s', 'K7s', 'K6s', 'K5s', 'Q9s', 'Q8s', 'J9s', 'T8s', '97s', '86s', '76s', '65s', '54s', 'A9s', 'A8s', 'A7s', 'A6s', 'KJo', 'QJo', 'ATo', 'KTo'].map(classFromName));
export const BLUFF_4BET = new Set(['A5s', 'A4s', 'A3s', 'KQs', 'AJs', 'ATs', 'K9s', 'A2s'].map(classFromName));

// ---------------------------------------------------------------- equity
/** Equity of one specific combo against combo-level range weights (exact card removal). */
export function comboEquityVsRange(combo, W) {
  const a = COMBO_A[combo], b = COMBO_B[combo], row = COMBO_CLASS[combo] * 169;
  let num = 0, den = 0;
  for (let k = 0; k < COMBOS; k++) {
    const w = W[k];
    if (!(w > 0)) continue;
    const c = COMBO_A[k], d = COMBO_B[k];
    if (c === a || c === b || d === a || d === b) continue;
    num += w * EQ[row + COMBO_CLASS[k]]; den += w;
  }
  return den ? num / den : 0.5;
}

/** Equity against several opponents: product of head-to-head chances, gently corrected. */
export function comboEquityVsRanges(combo, ranges) {
  if (!ranges.length) return 1;
  const parts = ranges.map(W => comboEquityVsRange(combo, W));
  if (parts.length === 1) return parts[0];
  // Independence understates how often the best hand survives several weak callers; shrink the error.
  const product = parts.reduce((p, e) => p * e, 1);
  const fair = 1 / (parts.length + 1);
  return Math.max(0, Math.min(1, product + (product - fair) * 0.08 + 0.02 * (parts.length - 1) * product));
}

/** Equity of every class (169) against a range — for range-level preflop reasoning. */
export function classEquitiesVsRange(W) {
  const classWeight = new Float64Array(169);
  for (let k = 0; k < COMBOS; k++) if (W[k] > 0) classWeight[COMBO_CLASS[k]] += W[k];
  const out = new Float64Array(169);
  for (let c = 0; c < 169; c++) {
    let num = 0, den = 0;
    for (let j = 0; j < 169; j++) {
      const w = classWeight[j];
      if (w > 0) { num += w * EQ[c * 169 + j]; den += w; }
    }
    out[c] = den ? num / den : 0.5;
  }
  return out;
}

// ---------------------------------------------------------------- realization
/**
 * Share of raw equity a hand turns into pot share when it does not get all-in now.
 * Position, suitedness, connectivity and depth matter; dominated offsuit hands realize least.
 */
export function realization(cls, { inPosition, deep = 1, players = 2, closing = false }) {
  const { hi, lo, pair, suited } = classInfo(cls);
  const gap = hi - lo;
  const d = Math.max(0, Math.min(1, (deep - 1) / 2)); // 0 at 100bb, 1 at 300bb+
  let r = inPosition ? 0.97 : 0.80;
  if (closing) r += 0.03;
  if (suited) r += 0.06 + (gap <= 2 || hi === 12 ? 0.03 * d : 0);
  if (pair) r += -0.02 + 0.06 * Math.min(1, deep) + 0.04 * d; // set value needs depth
  if (!pair && gap <= 2 && lo >= 2) r += 0.03;
  if (!pair && !suited) {
    if (hi >= 9 && lo >= 8) r -= inPosition ? 0.02 : 0.05; // broadway offsuit: playable but often dominated
    else if (lo < 7) r -= inPosition ? 0.07 : 0.11;
    else r -= 0.04;
    r -= 0.04 * d; // reverse implied odds grow with depth
  }
  if (hi === 12 && !pair) r += 0.02; // ace-high makes top pair top kicker
  r -= Math.max(0, players - 2) * 0.03;
  // Shallow stacks get all-in early: every hand's realization converges toward its raw equity.
  const shallow = Math.max(0, Math.min(1, (0.6 - deep) / 0.5));
  r += (1 - r) * shallow * 0.7;
  return Math.max(0.55, Math.min(1.12, r));
}

// ---------------------------------------------------------------- position defaults
// Position index: 0 BTN, 1 SB, 2 BB, 3 UTG, 4 UTG+1, 5 LJ, 6 HJ, 7 CO.
export const RFI_WIDTH = [0.46, 0.38, 0.40, 0.145, 0.17, 0.205, 0.25, 0.31];

/** Approximate Nash-style open-shove width for an effective stack in big blinds. */
export function shoveWidth(position, stackBB) {
  const base = [0.40, 0.55, 0.5, 0.14, 0.16, 0.19, 0.23, 0.29][position];
  return Math.max(0.04, Math.min(0.8, base * Math.pow(10 / Math.max(3, stackBB), 0.95)));
}

export function describeClass(cls) { return className(cls); }
