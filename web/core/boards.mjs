// Board tables: everything the strategy needs to know about a public board, computed once
// per board and shared by every observer (it uses public cards only).
//
// For a board we enumerate (turn/river) or deterministically sample (flop) the remaining
// runouts, score all 1326 hole-card combos on each runout and keep them sorted. Equity of
// every combo against any weighted range then costs O(combos × runouts) with exact card
// removal, which makes range-versus-range reasoning cheap enough for every decision.

import { COMBOS, COMBO_A, COMBO_B, boardMasks, scoreWithBoard, mulberry32, suitOf, rankOf } from './cards.mjs';

const CACHE_LIMIT = 10;
const cache = new Map();

export function boardKey(board) {
  return [...board].sort((a, b) => a - b).join(',');
}

function buildRunouts(board) {
  const used = new Set(board), rest = [];
  for (let c = 0; c < 52; c++) if (!used.has(c)) rest.push(c);
  if (board.length === 5) return [[]];
  if (board.length === 4) return rest.map(c => [c]);
  // Flop: stratified sample — every turn card twice, rivers drawn from a board-seeded generator,
  // so all observers (and reloads) see the identical table.
  let seed = 2166136261;
  for (const c of [...board].sort((a, b) => a - b)) seed = Math.imul(seed ^ (c + 1), 16777619) >>> 0;
  const rng = mulberry32(seed), runouts = [];
  for (const turn of rest) for (let k = 0; k < 2; k++) {
    let river;
    do river = rest[Math.floor(rng() * rest.length)]; while (river === turn || runouts.some(r => r[0] === turn && r[1] === river));
    runouts.push([turn, river]);
  }
  return runouts;
}

const packBuffer = new Float64Array(COMBOS);

function sortedByScore(scores, valid) {
  let n = 0;
  for (let k = 0; k < COMBOS; k++) if (valid[k]) packBuffer[n++] = scores[k] * 2048 + k;
  const view = packBuffer.subarray(0, n).sort();
  const order = new Int16Array(n);
  for (let i = 0; i < n; i++) order[i] = view[i] % 2048;
  return order;
}

/** Build (or fetch) the table for a 3-, 4- or 5-card board. */
export function getBoardTable(board) {
  if (![3, 4, 5].includes(board.length)) throw new Error('board table needs 3–5 cards');
  const key = boardKey(board);
  const hit = cache.get(key);
  if (hit) { cache.delete(key); cache.set(key, hit); return hit; }

  const onBoard = new Uint8Array(52);
  for (const c of board) onBoard[c] = 1;
  const live = new Uint8Array(COMBOS);
  for (let k = 0; k < COMBOS; k++) live[k] = onBoard[COMBO_A[k]] || onBoard[COMBO_B[k]] ? 0 : 1;

  const runouts = buildRunouts(board), scores = [], orders = [];
  const valid = new Uint8Array(COMBOS);
  for (const extra of runouts) {
    const bm = boardMasks([...board, ...extra]);
    const s = new Int32Array(COMBOS).fill(-1);
    for (let k = 0; k < COMBOS; k++) {
      const a = COMBO_A[k], b = COMBO_B[k];
      valid[k] = live[k] && !extra.includes(a) && !extra.includes(b) ? 1 : 0;
      if (valid[k]) s[k] = scoreWithBoard(bm, a, b);
    }
    scores.push(s); orders.push(sortedByScore(s, valid));
  }
  // Current (made-hand) strength uses only the cards already on the board.
  const nowMasks = boardMasks(board), nowScore = new Int32Array(COMBOS).fill(-1);
  for (let k = 0; k < COMBOS; k++) if (live[k]) nowScore[k] = scoreWithBoard(nowMasks, COMBO_A[k], COMBO_B[k]);
  const nowOrder = sortedByScore(nowScore, live);

  const table = { key, board: [...board], street: board.length === 3 ? 'flop' : board.length === 4 ? 'turn' : 'river', live, runouts, scores, orders, nowScore, nowOrder };
  const uniform = new Float64Array(COMBOS);
  for (let k = 0; k < COMBOS; k++) uniform[k] = live[k];
  table.hsNow = massEquity(nowOrder, nowScore, uniform);
  table.ehs = equityVsRange(table, uniform);
  table.ehsOrder = Int16Array.from([...Array(COMBOS).keys()].filter(k => live[k]).sort((a, b) => table.ehs[a] - table.ehs[b] || a - b));
  table.boardScore = board.length === 5 ? scoreBoardOnly(board) : -1;
  table.texture = describeTexture(board);
  table.nutBlock = nutFlushBlockers(board);
  cache.set(key, table);
  if (cache.size > CACHE_LIMIT) cache.delete(cache.keys().next().value);
  return table;
}

function scoreBoardOnly(board) {
  // the "playing the board" score: compare with combos whose score equals this (no hole card helps)
  const bm = boardMasks(board.slice(0, 3));
  return scoreWithBoard(bm, board[3], board[4]);
}

// ---------------------------------------------------------------- equity kernels
const belowCard = new Float64Array(52), tieCard = new Float64Array(52), totalCard = new Float64Array(52);

/**
 * One runout: equity of every valid combo against weights W (exact card removal, ties split).
 * Adds into `out` and increments `count` for combos that were valid on this runout.
 */
function accumulateRunout(order, scores, W, out, count) {
  belowCard.fill(0); totalCard.fill(0);
  let total = 0;
  for (let i = 0; i < order.length; i++) {
    const k = order[i], w = W[k];
    if (w > 0) { total += w; totalCard[COMBO_A[k]] += w; totalCard[COMBO_B[k]] += w; }
  }
  let below = 0;
  for (let i = 0; i < order.length;) {
    const s = scores[order[i]];
    let j = i, tie = 0;
    while (j < order.length && scores[order[j]] === s) {
      const k = order[j], w = W[k];
      if (w > 0) { tie += w; tieCard[COMBO_A[k]] += w; tieCard[COMBO_B[k]] += w; }
      j++;
    }
    for (let t = i; t < j; t++) {
      const k = order[t], a = COMBO_A[k], b = COMBO_B[k], w = W[k];
      const denom = total - totalCard[a] - totalCard[b] + w;
      if (denom > 1e-12) {
        const lower = below - belowCard[a] - belowCard[b];
        const ties = tie - tieCard[a] - tieCard[b] + w;
        out[k] += (lower + 0.5 * ties) / denom;
      } else out[k] += 0.5;
      count[k]++;
    }
    for (let t = i; t < j; t++) {
      const k = order[t], w = W[k];
      if (w > 0) { const a = COMBO_A[k], b = COMBO_B[k]; belowCard[a] += w; belowCard[b] += w; tieCard[a] = 0; tieCard[b] = 0; }
    }
    below += tie; i = j;
  }
}

function massEquity(order, scores, W) {
  const out = new Float64Array(COMBOS), count = new Uint16Array(COMBOS);
  accumulateRunout(order, scores, W, out, count);
  for (let k = 0; k < COMBOS; k++) out[k] = count[k] ? out[k] / count[k] : 0;
  return out;
}

/** Equity (all-in, to the river) of every combo against the weighted range W. */
export function equityVsRange(table, W) {
  const out = new Float64Array(COMBOS), count = new Uint16Array(COMBOS);
  for (let r = 0; r < table.orders.length; r++) accumulateRunout(table.orders[r], table.scores[r], W, out, count);
  for (let k = 0; k < COMBOS; k++) out[k] = count[k] ? out[k] / count[k] : 0;
  return out;
}

/**
 * Equity of one combo against several ranges at once (multiway). Per runout the chance of
 * beating every opponent is approximated by the product of head-to-head chances
 * (card removal between opponents ignored), then averaged across runouts.
 */
export function equityVsRanges(table, combo, ranges) {
  if (!table.live[combo]) return 0;
  if (ranges.length === 1) return equityVsRange(table, ranges[0])[combo];
  const a = COMBO_A[combo], b = COMBO_B[combo];
  let sum = 0, n = 0;
  for (let r = 0; r < table.orders.length; r++) {
    const scores = table.scores[r], mine = scores[combo];
    if (mine < 0) continue;
    let product = 1;
    for (const W of ranges) {
      let win = 0, tot = 0;
      const order = table.orders[r];
      for (let i = 0; i < order.length; i++) {
        const k = order[i], w = W[k];
        if (!(w > 0)) continue;
        const ka = COMBO_A[k], kb = COMBO_B[k];
        if (ka === a || ka === b || kb === a || kb === b) continue;
        tot += w;
        const s = scores[k];
        if (s < mine) win += w; else if (s === mine) win += w * 0.5;
      }
      product *= tot > 0 ? win / tot : 0.5;
    }
    sum += product; n++;
  }
  return n ? sum / n : 0;
}

/** Percentile of each combo inside range W, ordered by all-in equity vs a random hand. */
export function percentilesInRange(table, W) {
  const q = new Float64Array(COMBOS);
  let total = 0;
  const order = table.ehsOrder;
  for (let i = 0; i < order.length; i++) total += W[order[i]] > 0 ? W[order[i]] : 0;
  if (total <= 0) return q;
  let cum = 0;
  for (let i = 0; i < order.length;) {
    // group equal ehs values so identical-strength combos share a percentile
    let j = i, group = 0;
    const e = table.ehs[order[i]];
    while (j < order.length && Math.abs(table.ehs[order[j]] - e) < 1e-9) { const w = W[order[j]]; if (w > 0) group += w; j++; }
    const mid = (cum + group / 2) / total;
    for (let t = i; t < j; t++) q[order[t]] = mid;
    cum += group; i = j;
  }
  return q;
}

/** Same idea, ordered by current made-hand strength (used to judge showdown value). */
export function madePercentiles(table, W) {
  const q = new Float64Array(COMBOS);
  let total = 0;
  const order = table.nowOrder, scores = table.nowScore;
  for (let i = 0; i < order.length; i++) total += W[order[i]] > 0 ? W[order[i]] : 0;
  if (total <= 0) return q;
  let cum = 0;
  for (let i = 0; i < order.length;) {
    let j = i, group = 0;
    const s = scores[order[i]];
    while (j < order.length && scores[order[j]] === s) { const w = W[order[j]]; if (w > 0) group += w; j++; }
    const mid = (cum + group / 2) / total;
    for (let t = i; t < j; t++) q[order[t]] = mid;
    cum += group; i = j;
  }
  return q;
}

// ---------------------------------------------------------------- texture
export function describeTexture(board) {
  const ranks = board.map(rankOf), suits = board.map(suitOf);
  const suitCounts = [0, 0, 0, 0];
  for (const s of suits) suitCounts[s]++;
  const maxSuit = Math.max(...suitCounts);
  const unique = [...new Set(ranks)].sort((a, b) => b - a);
  const paired = unique.length < ranks.length;
  const trips = ranks.some(r => ranks.filter(x => x === r).length >= 3);
  // connectedness: how many board ranks fit in the best 5-rank window (wheel aware)
  const set = new Set(unique.flatMap(r => r === 12 ? [12, -1] : [r]));
  let window = 0;
  for (let lo = -1; lo <= 8; lo++) { let n = 0; for (let r = lo; r < lo + 5; r++) if (set.has(r)) n++; window = Math.max(window, n); }
  const high = unique[0], broadway = ranks.filter(r => r >= 8).length;
  const flushPossible = maxSuit >= 3, flushDraw = maxSuit === 2 && board.length < 5;
  const straightPossible = window >= 3;
  // wetness 0..1: drawiness and nut volatility
  let wet = 0;
  if (maxSuit >= 3) wet += .45; else if (maxSuit === 2 && board.length < 5) wet += .22;
  if (window >= 4) wet += .35; else if (window === 3) wet += .22; else if (window === 2 && board.length === 3) wet += .06;
  if (paired) wet -= .08;
  return {
    high, paired, trips, maxSuit, window, broadway, flushPossible, flushDraw, straightPossible,
    monotone: board.length === 3 && maxSuit === 3, rainbow: maxSuit === 1,
    wet: Math.max(0, Math.min(1, wet)), dry: wet < .2,
  };
}

/** For boards with 3+ of a suit: the highest unseen rank of that suit is the nut blocker. */
function nutFlushBlockers(board) {
  const suits = [0, 0, 0, 0];
  for (const c of board) suits[suitOf(c)]++;
  const s = suits.findIndex(n => n >= 3);
  if (s < 0) return -1;
  for (let r = 12; r >= 0; r--) { const card = s * 13 + r; if (!board.includes(card)) return card; }
  return -1;
}

export function clearBoardCache() { cache.clear(); }
