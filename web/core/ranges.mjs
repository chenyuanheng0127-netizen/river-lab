// Public range model.
//
// Every player's possible holdings are a weight per combo (1326). Starting uniform, each public
// action multiplies the weights by a likelihood: how often a player with that hand would take
// that action in that spot. Frequencies come from poker structure (position, price, bet size,
// initiative) and are calibrated by each player's observed tendencies, so a player who bets
// constantly is believed to bet wide, and a player who rarely bets is believed when he does.
//
// Only public information is used: the board, the action history and the public statistics.
// Each observer removes its own hole cards when it evaluates (card removal), not here.

import { COMBOS, COMBO_CLASS, COMBO_A, COMBO_B } from './cards.mjs';
import { getBoardTable, percentilesInRange } from './boards.mjs';
import { OPEN_PCT, DEFEND_PCT, RFI_WIDTH, BLUFF_3BET, BLUFF_4BET, shoveWidth, smoothStep } from './preflop.mjs';

const EPS = 0.035;      // nobody's range is ever exactly zero: people make mistakes and mix
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));

// ---------------------------------------------------------------- tendencies
/** Smoothed public tendencies from observed counters (see stats.mjs). */
export function tendencies(read = {}) {
  const n = k => Number.isFinite(read?.[k]) ? Math.max(0, read[k]) : 0;
  const rate = (hits, opps, prior, weight) => (Math.min(n(hits), n(opps)) + prior * weight) / (n(opps) + weight);
  const vpip = rate('vpip', 'hands', 0.26, 14), pfr = rate('pfr', 'hands', 0.19, 14);
  const threeBet = rate('threeBet', 'threeBetOpp', 0.07, 10), foldTo3Bet = rate('foldTo3Bet', 'foldTo3BetOpp', 0.55, 8);
  const postAgg = rate('bets', 'betOpp', 0.40, 14), foldToBet = rate('foldToBet', 'faceBet', 0.45, 14), raiseToBet = rate('raiseToBet', 'faceBet', 0.09, 14);
  const cbet = rate('cbet', 'cbetOpp', 0.6, 8), foldToCbet = rate('foldToCbet', 'foldToCbetOpp', 0.45, 8);
  const shown = n('riverWeakShows') + n('riverValueShows');
  const bluffShow = (n('riverWeakShows') + 0.3 * 6) / (shown + 6);
  const evidence = Math.min(1, n('hands') / 60);
  const bigTotal = n('bigBetValue') + n('bigBetWeak');
  const bigValueRate = (n('bigBetValue') + 0.65 * 4) / (bigTotal + 4);
  const turnGiveUp = rate('flopCbetTurnCheck', 'flopCbetTurnOpp', 0.42, 6);
  const foldToOverbet = rate('foldToOverbet', 'faceOverbet', 0.52, 6);
  const limpRate = rate('limps', 'limpOpp', .13, 14);
  const limpCall = rate('limpCalls', 'limpFaceRaise', .48, 12);
  return {
    vpip, pfr, threeBet, foldTo3Bet, postAgg, foldToBet, raiseToBet, cbet, foldToCbet, bluffShow, shown, evidence, faceBets: n('faceBet'),
    riverBet: rate('riverBets', 'riverBetOpp', .36, 18), jamRate: rate('allInPre', 'hands', .015, 30),
    foldToOpen: rate('foldToOpen', 'defendOpenOpp', .37, 20),
    foldToRaise: rate('foldToPostRaise', 'facePostRaise', .43, 16), facedRaise: n('facePostRaise'),
    foldAfterCheck: rate('missedBarrelFolds', 'missedBarrelFaced', foldToBet, 14),
    missedBarrelsFaced: n('missedBarrelFaced'),
    flopFold: rate('flopFolds', 'flopFaced', foldToBet, 18),
    turnFold: rate('turnFolds', 'turnFaced', foldToBet, 18),
    riverFold: rate('riverFolds', 'riverFaced', foldToBet, 18),
    bigValueRate, bigSamples: bigTotal, turnGiveUp, foldToOverbet, limpRate, limpCall,
    foldTo4Bet: rate('foldTo4Bet', 'face4Bet', .47, 16),
    smallFolds: n('foldToSmallBet'), smallFaced: n('faceSmallBet'),
    bigFolds: n('foldToBigBet'), bigFaced: n('faceBigBet'),
    overFolds: n('foldToOverbet'), overFaced: n('faceOverbet'),
    looseMult: clamp(vpip / 0.26, 0.45, 3.2),
    aggMult: clamp(pfr / 0.19, 0.35, 3.6),
    threeBetMult: clamp(threeBet / 0.07, 0.3, 4.5),
    postAggMult: clamp(postAgg / 0.40, 0.4, 2.4),
    foldMult: clamp(foldToBet / 0.45, 0.35, 2.0),
    raiseMult: clamp(raiseToBet / 0.09, 0.3, 4),
    bluffMult: clamp(bluffShow / 0.3, 0.5, 2.6),
    // How much of this player's betting is air: passive, tight players who only show value bluff little.
    bluffiness: clamp(
      Math.pow(clamp(postAgg / 0.40, 0.3, 2.4), 1.15) * Math.pow(clamp(bluffShow / 0.3, 0.35, 2.6), 0.8) * Math.pow(clamp(vpip / 0.26, 0.4, 3), 0.35),
      0.12, 3),
  };
}

/** Shrink each sizing bucket toward this player's overall fold rate at that price. */
export function responseFoldRate(size, t) {
  const anchor = size <= .45 ? .33 : size >= 1 ? 1.25 : size >= .8 ? .9 : .65;
  const [hits, trials] = size <= .45 ? [t.smallFolds, t.smallFaced] : size >= 1 ? [t.overFolds, t.overFaced]
    : size >= .8 ? [t.bigFolds, t.bigFaced] : [0, 0];
  const base = anchor / (1 + anchor);
  const prior = clamp(base + (t.foldToBet - .45) * .92, .035, .93);
  const observed = (Math.min(hits || 0, trials || 0) + prior * 18) / ((trials || 0) + 18);
  const odds = observed / (1 - observed) * size / anchor;
  return clamp(odds / (1 + odds), .015, .994);
}

const missedCache = new WeakMap();
const straightWindows = Array.from({ length: 10 }, (_, i) => i === 0 ? 4111 : 31 << (i - 1));

/** Private-card flush and straight draws on the turn that actually missed this river. */
export function missedDraws(table, board) {
  let byRiver = missedCache.get(table);
  if (!byRiver) missedCache.set(table, byRiver = new Map());
  if (byRiver.has(board[4])) return byRiver.get(board[4]);
  const weights = new Float32Array(COMBOS);
  const suits = [0, 0, 0, 0];
  let ranks = 0;
  for (const card of board.slice(0, 4)) { suits[Math.floor(card / 13)]++; ranks |= 1 << (card % 13); }
  const riverRank = 1 << (board[4] % 13), riverSuit = Math.floor(board[4] / 13);
  for (const k of table.nowOrder) {
    if ((table.nowScore[k] >> 20) >= 4) continue;
    const a = COMBO_A[k], b = COMBO_B[k], sa = Math.floor(a / 13), sb = Math.floor(b / 13);
    if ((sa !== riverSuit && suits[sa] + 1 + (sb === sa) === 4) ||
        (sb !== riverSuit && suits[sb] + 1 + (sa === sb) === 4)) weights[k] = 1;
    const hand = ranks | (1 << (a % 13)) | (1 << (b % 13));
    let outs = 0;
    for (const window of straightWindows) {
      const missing = window & ~hand;
      if (missing && !(missing & (missing - 1)) && (window & ~ranks & hand)) outs |= missing;
    }
    if (outs && !(outs & riverRank)) weights[k] = Math.max(weights[k], (outs & (outs - 1)) ? .85 : .45);
  }
  byRiver.set(board[4], weights);
  return weights;
}

// ---------------------------------------------------------------- preflop likelihoods
// The "mistake floor" must scale with how narrow the action is: nobody 4-bets 72o as often as they limp it.
function classLikelihood(fn, eps = EPS) {
  const L = new Float64Array(169);
  for (let c = 0; c < 169; c++) L[c] = clamp(fn(c), 0, 1) * (1 - eps) + eps;
  return L;
}

function preflopLikelihood(type, ctx, t) {
  const { pos, raises, limpers, bb, effBB } = ctx;
  if (type === 'check') {
    // big blind / straddle option: would have raised the top
    const W = clamp(0.09 * t.aggMult, 0.03, 0.3);
    return classLikelihood(c => 1 - 0.75 * smoothStep(W - OPEN_PCT[c], 0.015));
  }
  const shove = ctx.allIn && ctx.raiseTo >= Math.min(ctx.startStack * 0.9, 12 * bb) || ctx.raiseTo >= ctx.startStack * 0.6;
  if (raises === 0) {
    if (type === 'raise') {
      if (shove && effBB > 8) {
        const W = clamp(shoveWidth(pos, effBB) * Math.sqrt(t.aggMult), 0.02, 0.85);
        return classLikelihood(c => smoothStep(W - OPEN_PCT[c], 0.02), clamp(.16 / effBB, .0003, .01));
      }
      const big = ctx.raiseTo > (4.2 + limpers) * ctx.unit;
      const opening = ctx.headsUp && pos === 0 ? .69 : RFI_WIDTH[pos];
      const aggression = ctx.headsUp ? clamp(1 + (t.pfr - .19 - .16 * t.evidence) * 1.8, .48, 1.5) : Math.pow(t.aggMult, .8) * Math.pow(t.looseMult, .25);
      const W = clamp(opening * aggression * (limpers ? 0.72 : 1) * (big ? 0.85 : 1), 0.03, 0.95);
      return classLikelihood(c => smoothStep(W - OPEN_PCT[c], 0.013), 0.02);
    }
    // limp / complete / overlimp
    const limpStyle = clamp(t.vpip - t.pfr, 0.02, 0.6);
    const sbComplete = pos === 1 || ctx.headsUp ? 0.22 : 0;
    const W = clamp(RFI_WIDTH[pos] * 0.6 + limpStyle * 1.1 + sbComplete + limpers * 0.05, 0.05, 0.95);
    const strong = clamp(RFI_WIDTH[pos] * 0.35 * t.aggMult, 0.02, 0.4);
    return classLikelihood(c => smoothStep(W - OPEN_PCT[c], 0.02) * (1 - 0.7 * smoothStep(strong - OPEN_PCT[c], 0.012)));
  }
  if (raises === 1) {
    const price = ctx.toCall / Math.max(1, ctx.potBefore + ctx.toCall);
    if (type === 'call') {
      const base = ctx.isBB ? 0.50 - price * 0.55 : ctx.inPosition ? 0.18 : 0.12;
      const W = clamp((base + limpers * 0.02 + ctx.callers * 0.02) * t.looseMult, 0.04, 0.85);
      const v3 = clamp(0.03 * t.threeBetMult, 0.01, 0.15);
      return classLikelihood(c => smoothStep(W - DEFEND_PCT[c], 0.02) * (1 - 0.8 * smoothStep(v3 - DEFEND_PCT[c], 0.008)), 0.025);
    }
    if (shove && effBB <= 30) {
      const W = clamp(0.12 * Math.pow(25 / Math.max(6, effBB), 0.9) * Math.sqrt(t.threeBetMult), 0.03, 0.6);
      return classLikelihood(c => smoothStep(W - DEFEND_PCT[c], 0.02), 0.01);
    }
    if (shove) {
      const width = clamp((.024 + t.jamRate * .48) * Math.sqrt(t.threeBetMult) * Math.min(1, 100 / effBB), .008, .15);
      return classLikelihood(c => smoothStep(width - DEFEND_PCT[c], .004), clamp(t.jamRate * .05, .0003, .01));
    }
    const v = clamp(0.038 * t.threeBetMult, 0.015, 0.3), bluff = clamp(0.35 * t.threeBetMult, 0.05, 1);
    return classLikelihood(c => Math.max(smoothStep(v - DEFEND_PCT[c], 0.01), BLUFF_3BET.has(c) ? bluff * 0.5 : 0), clamp(0.006 * t.threeBetMult, 0.003, 0.03));
  }
  if (raises === 2) {
    if (type === 'call') {
      const W = clamp(0.085 * t.looseMult, 0.03, 0.4);
      return classLikelihood(c => smoothStep(W - DEFEND_PCT[c], 0.012) * (1 - 0.7 * smoothStep(0.022 - DEFEND_PCT[c], 0.006)), 0.008);
    }
    const v = clamp(0.024 * t.threeBetMult, 0.012, 0.15);
    return classLikelihood(c => Math.max(smoothStep(v - DEFEND_PCT[c], 0.006), BLUFF_4BET.has(c) ? 0.18 * Math.min(2, t.threeBetMult) : 0), clamp(0.003 * t.threeBetMult, 0.0015, 0.02));
  }
  // 5-bet and beyond: essentially the top of the deck
  const W = type === 'call' ? 0.035 : 0.022;
  return classLikelihood(c => smoothStep(W * Math.sqrt(t.threeBetMult) - DEFEND_PCT[c], 0.006), clamp(0.0015 * t.threeBetMult, 0.001, 0.015));
}

// ---------------------------------------------------------------- postflop likelihoods
/**
 * Expected share of a range that bets when nobody has bet yet, by role.
 * aggressor: had the initiative from the previous street; position matters for stabs.
 */
function betFrequency(ctx, t) {
  const { street, aggressor, inPosition, checkedTo, players } = ctx;
  let f;
  if (aggressor) f = street === 'flop' ? t.cbet : street === 'turn' ? 1 - t.turnGiveUp : 0.45;
  else if (checkedTo && inPosition) f = street === 'flop' ? 0.45 : 0.42;
  else f = street === 'flop' ? 0.16 : 0.22; // leading into the aggressor
  f *= Math.pow(0.72, Math.max(0, players - 2));
  const frequency = street === 'river' ? Math.sqrt(t.postAggMult * (t.riverBet ?? .36) / .36) : Math.pow(t.postAggMult, aggressor ? .24 : .9);
  return clamp(f * frequency, 0.04, 0.95);
}

export function bluffShare(street, s, t) {
  // Theory says a river bet of s×pot can hold s/(1+2s) bluffs; real players under-bluff, most of all
  // with big sizes. Start from that population prior and let the player's shown behaviour move it.
  const theory = s / (1 + 2 * s);
  const river = Math.min(theory * 0.8, 0.22 + 0.06 * Math.min(1, s));
  const base = street === 'river' ? river : street === 'turn' ? river + 0.09 : river + 0.17;
  const shown = Math.pow(t.bluffiness, 0.5 + 0.5 * t.evidence);
  return clamp(base * shown, 0.03, 0.7);
}

/** Choose λ so that Σ w·min(1, λ·score) equals the target mass. */
function scaleToMass(score, W, mask, target) {
  let lo = 0, hi = 1;
  const massAt = lambda => { let m = 0; for (let k = 0; k < COMBOS; k++) if (mask[k] && W[k] > 0) m += W[k] * Math.min(1, lambda * score[k]); return m; };
  while (massAt(hi) < target && hi < 1e6) hi *= 2;
  for (let i = 0; i < 28; i++) { const mid = (lo + hi) / 2; if (massAt(mid) < target) lo = mid; else hi = mid; }
  return hi;
}

/**
 * Likelihood of a postflop action for every combo. W = range before the action.
 * Returns Float64Array(1326).
 */
export function postflopLikelihood(type, ctx, t, table, W) {
  const L = new Float64Array(COMBOS);
  const q = percentilesInRange(table, W);
  const ehs = table.ehs, now = table.hsNow;
  let total = 0;
  for (let k = 0; k < COMBOS; k++) if (table.live[k] && W[k] > 0) total += W[k];
  if (total <= 0) return L.fill(1);
  const potential = k => Math.max(0, ehs[k] - now[k]);
  if (!ctx.facingBet) {
    const s = type === 'raise' ? ctx.size : 0.6;
    const f = betFrequency(ctx, t) / (1 + .55 * Math.max(0, s - 1));
    const sizeTell = ctx.street === 'river' && s >= .85 ? 1 - (t.bigValueRate - .65) * 1.65 : 1;
    const rho = clamp(bluffShare(ctx.street, s, t) * sizeTell, .015, .75);
    const missed = ctx.street === 'river' ? missedDraws(table, ctx.board || table.board) : null;
    const v = f * (1 - rho), b = f * rho;
    // Nobody bets every strong hand: leads are a small slice of strong hands (most check-raise or check-call),
    // in-position stabs and continuation bets take more. Spread the value region accordingly.
    const cap = ctx.aggressor ? 0.85 : ctx.checkedTo && ctx.inPosition ? 0.75 : 0.35;
    const region = Math.min(0.95, v / cap);
    const value = new Float64Array(COMBOS), mask = new Uint8Array(COMBOS), score = new Float64Array(COMBOS);
    const valueEdge = clamp(region * 0.25, 0.005, 0.035); // a narrow region needs a sharp boundary
    for (let k = 0; k < COMBOS; k++) {
      if (!table.live[k]) continue;
      value[k] = smoothStep(q[k] - (1 - region), valueEdge) * cap;
      mask[k] = 1;
      // bluffs: low showdown value, preferably with equity to improve (draws) or blockers
      const blocker = table.nutBlock >= 0 && (table.nutBlock === COMBO_A[k] || table.nutBlock === COMBO_B[k]) ? 0.25 : 0;
      score[k] = (1 - value[k]) * (0.25 * (1 - q[k]) + potential(k) * 2.4 + blocker + (missed ? missed[k] * .8 * (1 - q[k]) : 0));
    }
    const lambda = scaleToMass(score, W, mask, b * total);
    const trap = 0; // the cap above already keeps strong hands in the checking range
    // The "unexpected" floor scales with how common the action is: rare actions carry fewer accidents.
    const eps = type === 'raise' ? clamp(0.25 * f / (1 + 0.5 * Math.max(0, (ctx.size || 0) - 1)), 0.004, EPS) : EPS;
    for (let k = 0; k < COMBOS; k++) {
      if (!table.live[k]) continue;
      const bet = Math.min(1, value[k] * (1 - trap) + Math.min(1, lambda * score[k]));
      const p = type === 'raise' ? bet : 1 - bet;
      L[k] = p * (1 - eps) + eps;
    }
    return L;
  }
  // facing a bet: continue ≈ minimum defence adjusted by the player's observed folding
  const s = ctx.size; // bet relative to the pot before it
  const mdf = 1 / (1 + s);
  // Blend the structural prior with what this player actually does when bet into, by sample size.
  const seen = clamp(t.faceBets / 40, 0, 0.8);
  const cont = clamp(mdf * 0.92 * (1 - seen) + (1 - responseFoldRate(s, t)) * seen, 0.02, 0.98);
  const raise = clamp((ctx.street === 'river' ? 0.06 : 0.10) * t.raiseMult * (ctx.raisesThisStreet > 1 ? 0.6 : 1), 0.02, 0.4);
  const big = clamp((ctx.raiseSize || 0) - 0.8, 0, 4); // raise beyond ~pot: tighter, fewer semi-bluffs
  const rv = raise * 0.68 / (1 + 0.35 * big), rb = raise * 0.32 / (1 + 0.7 * big);
  const draws = new Float64Array(COMBOS);
  let drawMass = 0;
  for (let k = 0; k < COMBOS; k++) if (table.live[k] && W[k] > 0) { draws[k] = potential(k); drawMass += W[k] * draws[k]; }
  const drawScale = drawMass > 0 ? Math.min(6, rb * total / drawMass) : 0;
  const eps = type === 'raise' ? clamp(0.20 * (rv + rb) / Math.max(1, ctx.raiseSize || 0), .00008, EPS) : clamp(0.25 * cont, 0.01, EPS);
  const raiseEdge = clamp(rv * 0.25, 0.003, 0.03);
  for (let k = 0; k < COMBOS; k++) {
    if (!table.live[k]) continue;
    const raiseValue = smoothStep(q[k] - (1 - rv), raiseEdge);
    const continues = smoothStep(q[k] - (1 - cont), 0.045);
    const drawContinue = ctx.street === 'river' ? 0 : Math.min(1, draws[k] * 3.2);
    let p;
    if (type === 'raise') p = Math.min(1, raiseValue + Math.min(1, drawScale * draws[k]) * (1 - raiseValue));
    else p = Math.max(continues, drawContinue) * (1 - raiseValue * 0.85);
    L[k] = p * (1 - eps) + eps;
  }
  return L;
}

// ---------------------------------------------------------------- tracker
const POSTFLOP_ORDER = (seat, button) => (seat - button + 7) % 8; // SB first … BTN last

/**
 * Replays the public history of the current hand into range weights for every seat.
 * `game` needs: players (folded flags, stacks), history, button, bigBlind, straddle, startingStacks.
 * `reads` is an array of public counters per seat (stats.mjs).
 */
export class RangeTracker {
  constructor(game, reads = []) {
    this.handKey = handKey(game);
    this.reads = reads;
    this.t = game.players.map((_, seat) => tendencies(reads[seat]));
    this.weights = game.players.map(() => new Float64Array(COMBOS).fill(1));
    this.folded = game.players.map((p, i) => !!(p.busted || p.out || (game.startingStacks ? game.startingStacks[i] <= 0 : false)));
    this.allIn = game.players.map(() => false);
    this.cursor = 0;
    this.bets = Array(8).fill(0);
    this.currentBet = 0; this.pot = 0; this.street = 'preflop'; this.board = [];
    this.raises = 0; this.limpers = 0; this.callers = 0;
    this.preflopAggressor = -1; this.streetAggressor = -1; this.prevAggressor = -1;
    this.checks = 0; this.unit = Math.max(game.bigBlind, game.straddle || 0);
    this.button = game.button; this.bb = game.bigBlind;
    this.startStacks = game.startingStacks ? [...game.startingStacks] : game.players.map(p => p.stack + p.total);
    this.stacks = [...this.startStacks];
    this.bbSeat = game.bigBlindSeat; this.straddleSeat = game.straddleSeat ?? -1;
    this.lastPlayers = game.players.length;
    this.seatedAtStart = game.players.flatMap((p, i) => (p.busted || p.out || (this.startStacks[i] || 0) <= 0) ? [] : [i]);
  }

  sync(game) {
    const history = game.history || [];
    for (; this.cursor < history.length; this.cursor++) this.apply(history[this.cursor]);
    return this;
  }

  activeCount() { return this.folded.filter(f => !f).length; }

  apply(h) {
    const seat = h.seat;
    switch (h.type) {
      case 'ante':
        this.pot += h.amount; this.stacks[seat] -= h.amount;
        if (h.allIn) this.allIn[seat] = true;
        return;
      case 'blind':
        this.bets[seat] += h.amount; this.pot += h.amount; this.stacks[seat] -= h.amount;
        this.currentBet = Math.max(this.currentBet, this.bets[seat]);
        if (h.allIn) this.allIn[seat] = true;
        return;
      case 'street':
        this.street = h.street; this.board = [...(h.board || [])];
        this.bets.fill(0); this.currentBet = 0; this.prevAggressor = this.street === 'flop' ? this.preflopAggressor : this.streetAggressor;
        this.streetAggressor = -1; this.raises = 0; this.checks = 0; this.callers = 0; this.lastSize = 0;
        return;
      case 'fold':
        this.folded[seat] = true; return;
      case 'check': case 'call': case 'raise':
        this.update(seat, h);
        if (h.type === 'check') this.checks++;
        else {
          this.bets[seat] += h.amount; this.pot += h.amount; this.stacks[seat] -= h.amount;
          if (h.allIn) this.allIn[seat] = true;
          if (h.type === 'raise') {
            this.currentBet = Math.max(this.currentBet, h.raiseTo ?? this.bets[seat]);
            this.raises++; this.streetAggressor = seat; this.callers = 0;
            if (this.street === 'preflop') this.preflopAggressor = seat;
          } else if (this.street === 'preflop' && this.raises === 0) this.limpers++;
          else this.callers++;
        }
        return;
      default: return;
    }
  }

  update(seat, h) {
    const t = this.t[seat], W = this.weights[seat];
    const toCall = Math.max(0, this.currentBet - this.bets[seat]);
    const potBefore = this.pot;
    const raiseTo = h.raiseTo ?? this.bets[seat] + h.amount;
    const live = [];
    for (let s = 0; s < this.folded.length; s++) if (!this.folded[s] && s !== seat) live.push(s);
    const opponentsLeft = live.filter(s => !this.allIn[s]);
    const effective = Math.min(this.stacks[seat] + this.bets[seat], Math.max(0, ...live.map(s => this.stacks[s] + this.bets[s])));
    if (this.street === 'preflop') {
      const seated = this.seatedAtStart?.length ? this.seatedAtStart : [0, 1, 2, 3, 4, 5, 6, 7];
      let pos = (seat - this.button + 8) % 8;
      if (seated.length < 8 && seated.includes(seat) && seated.includes(this.button)) {
        const rel = (seated.indexOf(seat) - seated.indexOf(this.button) + seated.length) % seated.length;
        pos = seated.length === 2 ? (rel === 0 ? 0 : 2) : rel <= 2 ? rel : 8 - (seated.length - rel);
      }
      const ctx = {
        pos, headsUp: seated.length === 2, raises: this.raises, limpers: this.limpers, callers: this.callers, toCall, potBefore, raiseTo,
        bb: this.bb, unit: this.unit, effBB: effective / this.unit, allIn: !!h.allIn, startStack: this.startStacks[seat],
        isBB: seat === this.bbSeat || seat === this.straddleSeat,
        inPosition: opponentsLeft.every(s => POSTFLOP_ORDER(s, this.button) < POSTFLOP_ORDER(seat, this.button)),
      };
      const L = preflopLikelihood(h.type, ctx, t);
      for (let k = 0; k < COMBOS; k++) W[k] *= L[COMBO_CLASS[k]];
      normalize(W);
      return;
    }
    const table = getBoardTable(this.board);
    const facingBet = toCall > 0;
    const size = facingBet
      ? (h.type === 'raise' ? (raiseTo - this.currentBet) / Math.max(1, potBefore + toCall) : toCall / Math.max(1, potBefore - toCall))
      : (h.type === 'raise' ? h.amount / Math.max(1, potBefore) : 0);
    const ctx = {
      street: this.street, board: this.board, facingBet, size: Math.max(0.05, size), players: this.activeCount(),
      aggressor: this.prevAggressor === seat, checkedTo: this.checks > 0,
      inPosition: live.every(s => POSTFLOP_ORDER(s, this.button) < POSTFLOP_ORDER(seat, this.button)),
      raisesThisStreet: this.raises,
    };
    if (facingBet) {
      // size of the bet being faced, relative to the pot before that bet
      ctx.size = this.lastSize || .5;
      if (h.type === 'raise') ctx.raiseSize = (raiseTo - this.currentBet) / Math.max(1, potBefore + toCall);
    }
    const L = postflopLikelihood(h.type, ctx, t, table, W);
    if (h.type === 'raise') this.lastSize = Math.max(.01, (raiseTo - this.currentBet) / Math.max(1, potBefore + toCall));
    for (let k = 0; k < COMBOS; k++) W[k] *= L[k];
    normalize(W);
  }
}

function normalize(W) {
  let m = 0;
  for (let k = 0; k < COMBOS; k++) if (W[k] > m) m = W[k];
  if (m > 0 && (m < 1e-6 || m > 1e6)) for (let k = 0; k < COMBOS; k++) W[k] /= m;
}

export function handKey(g) {
  return `${g.sessionKey || ''}|${g.handNo}|${g.button}|${(g.startingStacks || []).join(',')}|${g.handUid || ''}`;
}

// One tracker per live hand (a few tables may share a process); rebuilt after reloads by replaying history.
const trackers = new Map();
export function rangesFor(game, reads) {
  const key = handKey(game);
  let tracker = trackers.get(key);
  if (!tracker || tracker.cursor > (game.history || []).length) {
    tracker = new RangeTracker(game, reads);
    trackers.set(key, tracker);
    if (trackers.size > 12) trackers.delete(trackers.keys().next().value);
  }
  return tracker.sync(game);
}
