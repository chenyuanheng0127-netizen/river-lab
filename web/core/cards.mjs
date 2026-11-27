// Cards, combos and a fast allocation-free hand evaluator.
//
// Card encoding (kept from earlier versions so old saves stay readable):
//   card 0..51, rank index r = card % 13 (0 = deuce … 12 = ace), suit s = floor(card / 13)
//   suits: 0 ♠, 1 ♥, 2 ♦, 3 ♣
//
// Hand scores are integers: category << 20 | five 4-bit rank nibbles (highest first).
// Larger is better; equal scores tie. Category 0 high card … 8 straight flush.

import { HAND_CATEGORIES } from './terms.mjs';

export const SUITS = ['♠', '♥', '♦', '♣'];
export const RANK_CHARS = '23456789TJQKA';
/** Category names shown to the player, by category index (see terms.mjs). */
export const HAND_NAMES = HAND_CATEGORIES;
/** Same list as HAND_NAMES (the UI is English for hand names now); kept for older imports. */
export const HAND_NAMES_EN = HAND_NAMES;

export const rankOf = card => card % 13;
export const suitOf = card => (card / 13) | 0;
export const rankValue = card => card % 13 + 2; // 2..14, used by older modules

export function cardText(card) {
  if (!Number.isInteger(card) || card < 0 || card > 51) return '—';
  const r = card % 13;
  return `${r === 8 ? '10' : RANK_CHARS[r]}${SUITS[suitOf(card)]}`;
}

export function cardCode(card) {
  return RANK_CHARS[card % 13] + 'shdc'[suitOf(card)];
}

export function parseCard(text) {
  const t = String(text).trim();
  const m = /^(10|[2-9TJQKA])\s*([shdc♠♥♦♣])$/i.exec(t);
  if (!m) return -1;
  const r = RANK_CHARS.indexOf(m[1] === '10' ? 'T' : m[1].toUpperCase());
  const s = 'shdc♠♥♦♣'.indexOf(m[2].toLowerCase()) % 4;
  return s * 13 + r;
}

// ---------------------------------------------------------------- lookup tables
const POP = new Uint8Array(8192);
const STRAIGHT_TOP = new Int8Array(8192);
const TOP5 = new Int32Array(8192);
for (let m = 0; m < 8192; m++) {
  let pop = 0;
  for (let b = m; b; b &= b - 1) pop++;
  POP[m] = pop;
  let top = -1;
  for (let t = 12; t >= 4; t--) {
    const w = 31 << (t - 4);
    if ((m & w) === w) { top = t; break; }
  }
  if (top < 0 && (m & 0x100f) === 0x100f) top = 3; // A-2-3-4-5: five-high
  STRAIGHT_TOP[m] = top;
  let packed = 0, n = 0;
  for (let r = 12; r >= 0 && n < 5; r--) if (m & (1 << r)) { packed = (packed << 4) | r; n++; }
  TOP5[m] = packed << (4 * (5 - n));
}

const counts = new Uint8Array(13);

// Score any 1–7 distinct cards given as separate arguments (hot path, no allocation).
function scoreMasks(m0, m1, m2, m3) {
  // Flush (or straight flush). With ≤7 cards a flush cannot coexist with quads or a full house.
  let fm = POP[m0] >= 5 ? m0 : POP[m1] >= 5 ? m1 : POP[m2] >= 5 ? m2 : POP[m3] >= 5 ? m3 : 0;
  if (fm) {
    const sf = STRAIGHT_TOP[fm];
    return sf >= 0 ? (8 << 20) | (sf << 16) : (5 << 20) | TOP5[fm];
  }
  const all = m0 | m1 | m2 | m3;
  let quad = -1, trip1 = -1, trip2 = -1, pair1 = -1, pair2 = -1, pair3 = -1;
  for (let r = 12; r >= 0; r--) {
    const c = counts[r];
    if (c < 2) continue;
    if (c === 4) quad = r;
    else if (c === 3) { if (trip1 < 0) trip1 = r; else if (trip2 < 0) trip2 = r; }
    else if (pair1 < 0) pair1 = r; else if (pair2 < 0) pair2 = r; else if (pair3 < 0) pair3 = r;
  }
  if (quad >= 0) return (7 << 20) | (quad << 16) | ((TOP5[all & ~(1 << quad)] >> 16) << 12);
  if (trip1 >= 0 && (trip2 >= 0 || pair1 >= 0)) return (6 << 20) | (trip1 << 16) | (Math.max(trip2, pair1) << 12);
  const st = STRAIGHT_TOP[all];
  if (st >= 0) return (4 << 20) | (st << 16);
  if (trip1 >= 0) return (3 << 20) | (trip1 << 16) | ((TOP5[all & ~(1 << trip1)] >> 12) << 8);
  if (pair2 >= 0) return (2 << 20) | (pair1 << 16) | (pair2 << 12) | ((TOP5[all & ~(1 << pair1) & ~(1 << pair2)] >> 16) << 8);
  if (pair1 >= 0) return (1 << 20) | (pair1 << 16) | ((TOP5[all & ~(1 << pair1)] >> 8) << 4);
  return TOP5[all];
}

/** Score an array (or array-like) of distinct cards. */
export function scoreCards(cards, n = cards.length) {
  counts.fill(0);
  let m0 = 0, m1 = 0, m2 = 0, m3 = 0;
  for (let i = 0; i < n; i++) {
    const c = cards[i], r = c % 13, bit = 1 << r;
    counts[r]++;
    switch ((c / 13) | 0) { case 0: m0 |= bit; break; case 1: m1 |= bit; break; case 2: m2 |= bit; break; default: m3 |= bit; }
  }
  return scoreMasks(m0, m1, m2, m3);
}

// Board-prefixed scoring: precompute the board masks once, then add two hole cards.
export function boardMasks(board) {
  const m = new Int32Array(4), c = new Uint8Array(13);
  for (const card of board) { m[(card / 13) | 0] |= 1 << (card % 13); c[card % 13]++; }
  return { m, c, n: board.length };
}

/** Score two hole cards on a prepared board (boardMasks). */
export function scoreWithBoard(bm, a, b) {
  counts.set(bm.c);
  const m = bm.m;
  let m0 = m[0], m1 = m[1], m2 = m[2], m3 = m[3];
  const ra = a % 13, rb = b % 13;
  counts[ra]++; counts[rb]++;
  switch ((a / 13) | 0) { case 0: m0 |= 1 << ra; break; case 1: m1 |= 1 << ra; break; case 2: m2 |= 1 << ra; break; default: m3 |= 1 << ra; }
  switch ((b / 13) | 0) { case 0: m0 |= 1 << rb; break; case 1: m1 |= 1 << rb; break; case 2: m2 |= 1 << rb; break; default: m3 |= 1 << rb; }
  return scoreMasks(m0, m1, m2, m3);
}

export const categoryOf = score => score >> 20;

/** Compatible rich evaluation: { score, category, name, kickers (2..14) }. */
export function evaluate(cards) {
  if (!Array.isArray(cards) || cards.length > 7 || cards.some(c => !Number.isInteger(c) || c < 0 || c > 51) || new Set(cards).size !== cards.length) throw new Error('无效的扑克牌');
  const score = scoreCards(cards);
  const category = score >> 20;
  const length = Math.min(cards.length, [5, 4, 3, 3, 1, 5, 2, 2, 1][category]);
  const kickers = [];
  for (let i = 0; i < length; i++) kickers.push(((score >> (16 - i * 4)) & 15) + 2);
  return { score, category, name: HAND_NAMES[category], kickers };
}

/** The five cards that make the best hand (for highlighting at showdown). */
export function bestFive(cards) {
  if (cards.length <= 5) return [...cards];
  const best = scoreCards(cards);
  const n = cards.length, pick = [];
  const rec = (start, chosen) => {
    if (pick.length) return;
    if (chosen.length === 5) { if (scoreCards(chosen) === best) pick.push(...chosen); return; }
    for (let i = start; i <= n - (5 - chosen.length); i++) rec(i + 1, [...chosen, cards[i]]);
  };
  rec(0, []);
  return pick;
}

// Rank words for hand descriptions: "A", "10" (like the cards on the table), plural "Js", "10s".
const rankWord = r => r === 8 ? '10' : RANK_CHARS[r];
const ranksWord = r => `${rankWord(r)}s`;

/** English description of a score: "Pair of Js", "Two Pair, As & 7s", "Full House, Ks full of 7s", "Royal Flush"… */
export function describeScore(score) {
  const cat = score >> 20, r = i => (score >> (16 - i * 4)) & 15;
  const one = i => rankWord(r(i)), many = i => ranksWord(r(i));
  switch (cat) {
    case 8: return r(0) === 12 ? 'Royal Flush' : `${HAND_NAMES[8]}, ${one(0)} high`;
    case 7: return `${HAND_NAMES[7]} ${many(0)}`;
    case 6: return `${HAND_NAMES[6]}, ${many(0)} full of ${many(1)}`;
    case 5: return `${HAND_NAMES[5]}, ${one(0)} high`;
    case 4: return `${HAND_NAMES[4]}, ${one(0)} high`;
    case 3: return `${HAND_NAMES[3]} ${many(0)}`;
    case 2: return `${HAND_NAMES[2]}, ${many(0)} & ${many(1)}`;
    case 1: return `${HAND_NAMES[1]} of ${many(0)}`;
    default: return `${HAND_NAMES[0]} ${one(0)}`;
  }
}

/**
 * describeScore for a player whose hole cards are known: three of a kind made with a pocket pair
 * is a set ("Set of 8s"); with one hole card and a paired board it stays trips ("Trips 8s").
 * Pass `score` when it is already computed.
 */
export function describeHand(hole, board, score = scoreCards([...(hole || []), ...(board || [])])) {
  const pocket = hole?.length === 2 && hole[0] % 13 === hole[1] % 13 ? hole[0] % 13 : -1;
  if (score >> 20 === 3 && ((score >> 16) & 15) === pocket) return `Set of ${ranksWord(pocket)}`;
  return describeScore(score);
}

// ---------------------------------------------------------------- combos & classes
// 1326 two-card combos (a < b). COMBO_INDEX[a * 52 + b] for either order.
export const COMBOS = 1326;
export const COMBO_A = new Uint8Array(COMBOS);
export const COMBO_B = new Uint8Array(COMBOS);
export const COMBO_INDEX = new Int16Array(52 * 52).fill(-1);
// 13×13 grid class of each combo: AA top-left, suited above the diagonal, offsuit below.
export const COMBO_CLASS = new Uint8Array(COMBOS);
{
  let k = 0;
  for (let a = 0; a < 52; a++) for (let b = a + 1; b < 52; b++) {
    COMBO_A[k] = a; COMBO_B[k] = b;
    COMBO_INDEX[a * 52 + b] = k; COMBO_INDEX[b * 52 + a] = k;
    COMBO_CLASS[k] = classOf(a, b);
    k++;
  }
}

export function comboIndex(a, b) { return COMBO_INDEX[a * 52 + b]; }

export function classOf(a, b) {
  const ra = a % 13, rb = b % 13, hi = Math.max(ra, rb), lo = Math.min(ra, rb);
  if (hi === lo) return (12 - hi) * 13 + (12 - hi);
  return suitOf(a) === suitOf(b) ? (12 - hi) * 13 + (12 - lo) : (12 - lo) * 13 + (12 - hi);
}

export function classInfo(cls) {
  const row = (cls / 13) | 0, col = cls % 13;
  if (row === col) return { hi: 12 - row, lo: 12 - row, pair: true, suited: false, combos: 6 };
  if (row < col) return { hi: 12 - row, lo: 12 - col, pair: false, suited: true, combos: 4 };
  return { hi: 12 - col, lo: 12 - row, pair: false, suited: false, combos: 12 };
}

export function className(cls) {
  const { hi, lo, pair, suited } = classInfo(cls);
  return pair ? RANK_CHARS[hi] + RANK_CHARS[hi] : RANK_CHARS[hi] + RANK_CHARS[lo] + (suited ? 's' : 'o');
}

export function classFromName(name) {
  const m = /^([2-9TJQKA])([2-9TJQKA])([so]?)$/i.exec(String(name).trim());
  if (!m) return -1;
  const a = RANK_CHARS.indexOf(m[1].toUpperCase()), b = RANK_CHARS.indexOf(m[2].toUpperCase());
  const hi = Math.max(a, b), lo = Math.min(a, b);
  if (hi === lo) return (12 - hi) * 13 + (12 - hi);
  return m[3].toLowerCase() === 's' ? (12 - hi) * 13 + (12 - lo) : (12 - lo) * 13 + (12 - hi);
}

/** Combos of a class (array of combo indexes). */
export const CLASS_COMBOS = Array.from({ length: 169 }, () => []);
for (let k = 0; k < COMBOS; k++) CLASS_COMBOS[COMBO_CLASS[k]].push(k);

// ---------------------------------------------------------------- deterministic RNG
export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffled(rng, cards = Array.from({ length: 52 }, (_, i) => i)) {
  const deck = [...cards];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}
