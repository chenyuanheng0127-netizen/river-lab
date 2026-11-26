// Bot decisions.
//
// One framework for every opponent; personalities (personalities.mjs) move its parameters.
//
// Preflop: position ranges for unopened pots; against raises, the hand's equity against the
// raiser's public range × equity realization versus the price, plus balanced light 3/4-bets.
// Postflop heads-up: range-level planning. The bot looks at its whole public range, picks a
// bet size from public information (no size tells for good players), bets the hands that are
// ahead of the calling range for value, adds bluffs in the proportion that bet size supports
// (more against folders, fewer against stations), traps sometimes, and when facing a bet it
// continues with hands whose equity beats the price — never folding more of its range than
// the minimum defence allows unless the bettor has shown he only bets strong hands.
// Multiway pots use the bot's equity against all live ranges with tighter thresholds.
//
// The bot never sees other players' hole cards or the deck: only `view` (public) and its own cards.

import { COMBOS, COMBO_A, COMBO_B, comboIndex, classOf, classInfo, suitOf, rankOf, scoreCards } from './cards.mjs';
import { getBoardTable, equityVsRange, equityVsRanges, percentilesInRange } from './boards.mjs';
import { OPEN_PCT, DEFEND_PCT, RFI_WIDTH, BLUFF_3BET, BLUFF_4BET, comboEquityVsRange, comboEquityVsRanges, realization, shoveWidth, smoothStep } from './preflop.mjs';
import { tendencies, postflopLikelihood } from './ranges.mjs';
import { STYLE_DEFAULTS } from './personalities.mjs';

const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
const POST_ORDER = (seat, button) => (seat - button + 7) % 8;

// ---------------------------------------------------------------- context
function analyze(view, rng) {
  const style = { ...STYLE_DEFAULTS, ...(view.style || {}) };
  const tilt = clamp(view.tilt || 0, 0, 1);
  if (tilt) {
    style.open *= 1 + tilt * 0.35; style.aggression *= 1 + tilt * 0.3; style.bluff *= 1 + tilt * 0.5;
    style.discipline *= 1 - tilt * 0.5; style.noise += tilt * 0.03; style.sticky += tilt * 0.2;
  }
  const squid = view.squid || null;
  if (squid?.need) {
    // Chasing squid makes people play more pots *aggressively* (stealing and re-raising wins squid), not limp-call everything.
    style.open *= 1 + squid.need * 0.4; style.aggression *= 1 + squid.need * 0.25; style.bluff *= 1 + squid.need * 0.3;
    style.threeBet *= 1 + squid.need * 0.5; style.bluff3 *= 1 + squid.need * 0.4;
    style.flat += squid.need * 0.08;
  }
  const legal = view.legal, me = view.seat;
  const players = view.players;
  const opponents = players.filter(p => p.seat !== me && !p.folded);
  const live = opponents.filter(p => !p.allIn);
  const unit = Math.max(view.bigBlind, view.straddle || 0);
  const toCall = Math.min(legal.toCall, view.stack);
  const maxOpp = Math.max(0, ...opponents.map(p => p.stack + p.bet));
  const effective = Math.max(0, Math.min(view.stack + view.bet, maxOpp) - view.bet); // chips still at risk from me
  const tracker = view.ranges;
  const reads = view.reads || [];
  const t = seat => tendencies(reads[seat]);
  const position = (me - view.button + 8) % 8;
  const inPosition = live.every(p => POST_ORDER(p.seat, view.button) < POST_ORDER(me, view.button));
  const pending = (view.pending || []).filter(s => s !== me && !players[s].folded && !players[s].allIn);
  const hole = view.hole, combo = comboIndex(hole[0], hole[1]), cls = classOf(hole[0], hole[1]);
  // People weigh the squid side-game like "this pot is worth more", not like a far-off lottery: discount and cap it.
  const bonus = Math.min((squid?.bonus || 0) * 0.3, view.pot * 1.5 + unit * 8);
  // Stack depth in big blinds (a straddle plays as the big blind).
  const depth = effective / unit;
  return { view, style, legal, me, players, opponents, live, unit, toCall, effective, depth, tracker, t, position, inPosition, pending, hole, combo, cls, bonus, rng, preflop: view.board.length === 0 };
}

export function chooseAction(view, rng = Math.random) {
  const c = analyze(view, rng);
  let decision;
  try {
    decision = c.preflop ? preflopDecision(c) : postflopDecision(c);
  } catch (error) {
    // Defensive fallback: a strategy bug must never stall a table.
    decision = { type: c.legal.canCheck ? 'check' : c.toCall <= c.view.pot * 0.25 ? 'call' : 'fold', reason: 'fallback: ' + error.message };
  }
  return finalize(c, decision);
}

/**
 * Amounts people actually say out loud: 1,130 → 1,100, 7,190 → 7,000, 2,470 → 2,500.
 * Precise regulars round finely, recreational players round coarsely.
 */
export function niceAmount(amount, legal, bb, tolerance) {
  const unit = legal.chipUnit || 10;
  const steps = new Set();
  for (const m of [1000, 500, 250, 100, 50, 25, 10, 5, 2.5, 1, 0.5]) steps.add(m * bb);
  for (let p = 1; p <= 1e7; p *= 10) for (const f of [1, 2.5, 5]) steps.add(p * f);
  const sorted = [...steps].filter(st => st >= unit && Number.isInteger(st / unit)).sort((a, b) => b - a);
  for (const step of sorted) {
    const r = Math.round(amount / step) * step;
    if (r >= legal.minRaiseTo && r <= legal.maxRaiseTo && Math.abs(r - amount) <= amount * tolerance) return r;
  }
  return clamp(Math.round(amount / unit) * unit, legal.minRaiseTo, legal.maxRaiseTo);
}

function finalize(c, d) {
  const { legal, style } = c;
  if (d.type === 'raise') {
    if (!legal.canRaise) return { type: legal.canCheck ? 'check' : 'call', reason: d.reason + ' (cannot raise)' };
    const unit = legal.chipUnit || 10;
    let amount = clamp(Math.round(d.amount / unit) * unit, legal.minRaiseTo, legal.maxRaiseTo);
    // Leaving a sliver behind is never better than moving in.
    if (amount >= legal.maxRaiseTo * 0.82 || legal.maxRaiseTo - amount < c.unit * 2) amount = legal.maxRaiseTo;
    else {
      const tolerance = style.discipline >= 0.85 && style.noise <= 0.025 ? 0.045 : style.sizingTell > 0.3 || style.limp > 0.3 ? 0.1 : 0.065;
      amount = niceAmount(amount, legal, c.view.bigBlind, tolerance);
    }
    return { type: 'raise', amount, reason: d.reason };
  }
  if (d.type === 'fold' && legal.canCheck) return { type: 'check', reason: d.reason };
  if (d.type === 'call' && legal.toCall === 0) return { type: 'check', reason: d.reason };
  if (d.type === 'check' && !legal.canCheck) return { type: 'fold', reason: d.reason };
  return d;
}

const raiseTo = (c, amount, reason) => ({ type: 'raise', amount, reason });
const allIn = (c, reason) => ({ type: 'raise', amount: c.legal.maxRaiseTo, reason });

// ================================================================ PREFLOP
function preflopDecision(c) {
  const { view, style, legal, me, unit, toCall, rng, cls, combo, position, tracker } = c;
  const history = view.history.filter(h => h.street === 'preflop');
  const raises = history.filter(h => h.type === 'raise');
  const nRaises = raises.length;
  const limpers = history.filter(h => h.type === 'call' && !history.slice(0, history.indexOf(h)).some(x => x.type === 'raise')).length;
  const effBB = c.effective / unit;
  const pot = view.pot;
  const info = classInfo(cls);
  const open = OPEN_PCT[cls], def = DEFEND_PCT[cls];
  const need = view.squid?.need || 0;
  const noise = (rng() - 0.5) * 2 * style.noise;
  const df = clamp((c.depth - 100) / 200, 0, 1); // 0 at 100bb, 1 at 300bb+
  const deepF = clamp((c.depth - 150) / 250, 0, 1); // stacking-off caution, full at 400bb+

  // ---- unopened (maybe limped) pot
  if (nRaises === 0) {
    const isOption = toCall === 0; // big blind / straddle with only limpers
    if (isOption) {
      const W = clamp((0.09 + 0.05 / Math.max(1, limpers)) * style.threeBet * (1 + need * 0.5), 0.03, 0.35);
      if (legal.canRaise && rng() < smoothStep(W - open, 0.012)) return raiseTo(c, view.currentBet + unit * (3 + limpers), 'option raise');
      return { type: 'check', reason: 'option check' };
    }
    // short stacks: push or fold
    if (effBB <= 12) {
      const W = clamp(shoveWidth(position, effBB) * Math.pow(style.open, 0.6) * (limpers ? 0.7 : 1) * (1 + need * 0.4), 0.02, 0.9);
      if (rng() < smoothStep(W - open + noise, 0.012)) return allIn(c, 'push');
      if (position === 1 && style.limp > 0.3 && open < 0.7 && toCall <= unit) return { type: 'call', reason: 'sb complete (short)' };
      return { type: 'fold', reason: 'push/fold fold' };
    }
    const base = RFI_WIDTH[position] * style.open * (limpers ? clamp(0.62 - limpers * 0.06, 0.3, 0.7) : 1);
    const W = clamp(base, 0.03, 0.92);
    const pOpen = smoothStep(W - (open - depthShift(info, c.depth)) + noise, 0.011);
    if (rng() < pOpen) {
      // recreational players limp a share of their range (but rarely the premiums)
      const limpShare = style.limp * (open < 0.05 ? 0.2 : 1);
      if (rng() < limpShare) return { type: 'call', reason: 'limp' };
      const size = position === 1 ? 3 : position >= 3 && position <= 5 ? 2.5 : position === 6 ? 2.4 : 2.3;
      const sized = (size + limpers + (style.aggression > 1.3 ? 0.3 : 0)) * unit;
      if (effBB <= 22 && open < W * 0.5 && rng() < 0.4) return allIn(c, 'short open shove');
      return raiseTo(c, sized, limpers ? 'iso raise' : 'open');
    }
    // limping / overlimping / completing with speculative hands
    const price = toCall / (pot + toCall);
    const speculative = info.pair || info.suited && (info.hi - info.lo <= 3 || info.hi === 12) || (info.hi - info.lo <= 1 && info.lo >= 6);
    if (position === 1) {
      const completeW = clamp(0.45 + style.limp * 0.4 + (limpers ? 0.1 : 0) + style.flat * 0.2, 0.2, 0.95);
      if (open < completeW && rng() < 0.85) return { type: 'call', reason: 'sb complete' };
      return { type: 'fold', reason: 'sb fold' };
    }
    if (limpers > 0 && speculative && price < 0.25 && open < clamp(W * 1.8 + style.limp * 0.3, 0.1, 0.7) && rng() < 0.55 + style.limp * 0.4) return { type: 'call', reason: 'overlimp' };
    if (style.limp > 0 && open < Math.min(0.85, W * (1 + style.limp * 1.6) + style.limp * 0.12) && rng() < 0.35 + style.limp * 0.6) return { type: 'call', reason: 'loose limp' };
    return { type: 'fold', reason: 'fold unopened' };
  }

  // ---- facing a raise
  const raiser = raises.at(-1).seat;
  const contesters = c.opponents.filter(p => p.seat === raiser || history.some(h => h.seat === p.seat && ['call', 'raise'].includes(h.type)) || p.allIn);
  const ranges = contesters.map(p => tracker.weights[p.seat]);
  const eqAll = comboEquityVsRanges(combo, ranges);
  const eqRaiser = comboEquityVsRange(combo, tracker.weights[raiser]);
  const callers = history.filter(h => h.type === 'call' && history.indexOf(h) > history.indexOf(raises.at(-1))).length;
  const behind = c.pending.length;
  const closing = behind === 0;
  const potAfterCall = pot + toCall + c.bonus * 0.2;
  const allInCall = toCall >= view.stack;
  const ipVsRaiser = POST_ORDER(me, view.button) > POST_ORDER(raiser, view.button);
  // Re-raised pots: lower SPR and a stronger opposing range cost dominated hands most of their equity.
  const reraised = nRaises >= 2 ? (info.pair || info.suited ? 0.9 : 0.8) : 1;
  const R = allInCall ? 1 : realization(cls, { inPosition: ipVsRaiser && contesters.every(p => POST_ORDER(p.seat, view.button) < POST_ORDER(me, view.button)), deep: effBB / 100, players: contesters.length + 1 + behind * 0.5, closing }) * reraised;
  // Loose personalities overrate "seeing a flop"; tight ones demand more. Recreational leak, not maths.
  const looseCredit = clamp((style.open - 1) * 0.05 + style.flat * 0.07 + style.sticky * 0.035 + (style.limp > 0.3 ? 0.02 : 0), -0.03, 0.16);
  const evCall = (eqAll + noise + looseCredit) * R * potAfterCall - toCall;
  const tightness = (style.discipline > 0.6 ? 0.012 : 0) + (1 - style.open) * 0.02 - style.flat * 0.05 - style.sticky * 0.02 - need * 0.04;
  const margin = (0.015 + tightness + behind * 0.006) * potAfterCall;
  const callOK = evCall > margin;
  const raiserT = c.t(raiser);
  const raiserWidth = sumWeights(tracker.weights[raiser]) / COMBOS;
  const lastRaiseTo = raises.at(-1).raiseTo ?? view.currentBet;

  // all-in or effectively all-in decisions: pure equity versus price
  if (allInCall || toCall >= c.effective * 0.6) {
    const required = toCall / (pot + toCall + c.bonus * 0.5);
    const edge = (eqAll + noise + style.sticky * 0.03 - style.foldBig * 0.02 + need * 0.05) - required;
    if (!allInCall && legal.canRaise && edge > 0.08 && def < 0.08) return allIn(c, 'jam over');
    return edge > (style.discipline > 0.6 ? 0.005 : -0.01) ? { type: 'call', reason: `all-in call eq ${eqAll.toFixed(2)} vs ${required.toFixed(2)}` } : { type: 'fold', reason: `all-in fold eq ${eqAll.toFixed(2)} vs ${required.toFixed(2)}` };
  }

  if (nRaises === 1) {
    // value: top of the defending order, scaled with how wide the raiser is
    const widthFactor = Math.sqrt(clamp(raiserWidth / 0.2, 0.45, 3));
    const v3 = clamp(0.034 * style.threeBet * widthFactor * (callers ? 0.85 : 1) * (1 + need * 0.4), 0.012, 0.16);
    const isValue = rng() < smoothStep(v3 - def, 0.006);
    const foldFactor = clamp(raiserT.foldTo3Bet / 0.55, 0.4, 1.8);
    const wideBluff = style.bluff3 >= 1.5 && (info.suited && (info.hi >= 7 || info.hi - info.lo <= 2) || !info.pair && info.lo >= 8);
    const bluffP = (BLUFF_3BET.has(cls) || wideBluff) && effBB >= 35 && !callOK
      ? clamp(0.22 * style.bluff3 * Math.pow(foldFactor, 1.4 * style.exploit) * (ipVsRaiser ? 1 : 0.8) * (callers ? 0.45 : 1) * (raiserWidth > 0.25 ? 1.25 : raiserWidth < 0.17 ? 0.6 : 1), 0, 0.85)
      : 0;
    const flatValue = isValue && (rng() < style.flat * 0.8 + (ipVsRaiser && def > 0.006 ? 0.12 : 0) - (position === 1 ? 0.1 : 0)) && c.effective > unit * 40;
    if ((isValue && !flatValue) || rng() < bluffP) {
      if (effBB <= 28) return allIn(c, isValue ? '3-bet jam' : '3-bet jam light');
      const mult = ipVsRaiser ? 3 + 0.5 * df : 3.9 + 0.8 * df; // deeper → bigger re-raises
      const target = lastRaiseTo * mult + callers * lastRaiseTo;
      if (target >= (view.stack + view.bet) * 0.42) return allIn(c, '3-bet commit');
      return raiseTo(c, target, isValue ? '3-bet value' : '3-bet bluff');
    }
    if (flatValue) return { type: 'call', reason: 'flat strong' };
    // Maniacs re-raise where others call.
    if (callOK && style.aggression > 1.35 && effBB >= 30 && rng() < (style.aggression - 1.2) * 0.55) {
      const target = lastRaiseTo * (ipVsRaiser ? 3 : 3.9) + callers * lastRaiseTo;
      if (target < (view.stack + view.bet) * 0.4) return raiseTo(c, target, '3-bet (maniac)');
    }
    if (callOK) return { type: 'call', reason: `call ev ${(evCall / unit).toFixed(2)}bb` };
    return { type: 'fold', reason: `fold ev ${(evCall / unit).toFixed(2)}bb` };
  }

  if (nRaises === 2) {
    const widthFactor = Math.sqrt(clamp(raiserWidth / 0.06, 0.6, 3.5));
    const v4 = clamp(0.022 * style.fourBet * widthFactor * (1 - 0.35 * deepF), 0.008, 0.08);
    const isValue = rng() < smoothStep(v4 - def, 0.004);
    const bluffP = BLUFF_4BET.has(cls) && effBB >= 60 && !callOK ? clamp(0.12 * style.fourBet * style.bluff3 * (raiserWidth > 0.1 ? 1.6 : 1), 0, 0.5) : 0;
    const trapCall = isValue && rng() < style.trap * 0.6 && c.effective > unit * 60;
    if ((isValue && !trapCall) || rng() < bluffP) {
      const target = lastRaiseTo * (ipVsRaiser ? 2.25 + 0.2 * df : 2.6 + 0.3 * df);
      if (target >= (view.stack + view.bet) * 0.38 || effBB <= 45) return allIn(c, isValue ? '4-bet jam' : '4-bet jam light');
      return raiseTo(c, target, isValue ? '4-bet value' : '4-bet bluff');
    }
    if (trapCall || callOK) return { type: 'call', reason: trapCall ? 'trap call 3-bet' : `call 3-bet ev ${(evCall / unit).toFixed(2)}bb` };
    return { type: 'fold', reason: 'fold to 3-bet' };
  }

  // 4-bet and beyond: deep stacks only get all-in with the very top
  const required = toCall / (pot + toCall);
  if (eqRaiser > 0.56 + 0.07 * deepF || def < 0.012 * Math.sqrt(clamp(raiserWidth / 0.03, 0.5, 4)) * (1 - 0.6 * deepF)) {
    const fiveBet = lastRaiseTo * 2.2;
    if (deepF > 0.3 && fiveBet < (view.stack + view.bet) * 0.4) return raiseTo(c, fiveBet, '5-bet (deep, not all-in)');
    return allIn(c, '5-bet jam');
  }
  if (eqAll * (allInCall ? 1 : 0.95) > required + 0.02 + (info.pair || info.suited ? 0 : 0.03 * deepF)) return { type: 'call', reason: 'call 4-bet' };
  return { type: 'fold', reason: 'fold to 4-bet' };
}

function sumWeights(W) { let s = 0; for (let k = 0; k < COMBOS; k++) s += W[k]; return s; }

/** Deep stacks favour hands that make the nuts (pairs, suited connectors, suited aces); short stacks favour high cards. */
export function depthShift(info, depth) {
  const deep = clamp((depth - 120) / 250, 0, 1), shallow = clamp((50 - depth) / 30, 0, 1);
  const spec = (info.pair && info.hi <= 7) || (info.suited && (info.hi - info.lo <= 2 || info.hi === 12));
  const offWeak = !info.pair && !info.suited && info.lo < 8;
  return deep * (spec ? 0.035 : offWeak ? -0.03 : 0) + shallow * (spec ? -0.03 : !info.suited && info.lo >= 8 ? 0.02 : 0);
}

// ================================================================ POSTFLOP
function postflopDecision(c) {
  const { view, live, opponents } = c;
  const table = getBoardTable(view.board);
  c.table = table;
  if (c.legal.toCall > 0 && c.toCall >= view.stack) return commitDecision(c, table, 'all-in call');
  if (opponents.length === 1) return headsUp(c, table, opponents[0]);
  return multiway(c, table);
}

/** Potential (drawing equity) and made-hand helpers for any combo on this board. */
const potentialOf = (table, k) => Math.max(0, table.ehs[k] - table.hsNow[k]);

function holeMakesHand(c, table) {
  // Does a hole card play? (hand better than the board alone)
  const full = scoreCards([...c.hole, ...table.board]);
  const boardOnly = scoreCards(table.board);
  return { full, boardOnly, plays: full > boardOnly, category: full >> 20 };
}

function topPairOrBetter(c, table) {
  const h = holeMakesHand(c, table);
  if (!h.plays) return false;
  if (h.category >= 2) return true;
  if (h.category !== 1) return false;
  const pairRank = (h.full >> 16) & 15, top = Math.max(...table.board.map(rankOf));
  return pairRank >= top && c.hole.some(card => rankOf(card) === pairRank);
}

function streetHistory(view) { return view.history.filter(h => h.street === view.street); }

function aggressorInfo(c) {
  const { view, me } = c;
  const prevStreet = { flop: 'preflop', turn: 'flop', river: 'turn' }[view.street];
  const prevRaises = view.history.filter(h => h.street === prevStreet && h.type === 'raise');
  const lastPrev = prevRaises.at(-1)?.seat ?? -1;
  const preflopAggressor = view.history.filter(h => h.street === 'preflop' && h.type === 'raise').at(-1)?.seat ?? -1;
  return { aggressor: lastPrev === me, opponentAggressor: lastPrev >= 0 && lastPrev !== me ? lastPrev : -1, preflopAggressor, prevChecked: prevRaises.length === 0 };
}

function chooseSize(c, table, opts) {
  const { style, rng, view } = c;
  const { street, texture } = { street: view.street, texture: table.texture };
  const spr = c.effective / Math.max(1, view.pot);
  const multi = opts.multiway;
  let menu;
  if (multi) menu = [[0.5, 0.55], [0.7, 0.45]];
  else if (street === 'flop') {
    if (opts.aggressor && (texture.dry || texture.paired || texture.monotone)) menu = [[0.33, 0.72 + style.small * 0.2], [0.66, 0.25], [1.1, style.overbet * 0.15]];
    else if (opts.aggressor) menu = [[0.33, 0.25 + style.small * 0.3], [0.66, 0.55], [1.0, 0.15 + style.overbet * 0.3]];
    else menu = [[0.5, 0.5], [0.75, 0.5]];
  } else if (street === 'turn') menu = [[0.5, 0.22 + style.small * 0.3], [0.7, 0.5], [1.25, 0.12 + style.overbet * 0.6 + 0.12 * clamp((spr - 4) / 6, 0, 1)]];
  else menu = [[0.33, 0.08 + style.small * 0.3], [0.55, 0.22], [0.75, 0.42], [1.3, 0.12 + style.overbet * 0.75 + 0.14 * clamp((spr - 3) / 6, 0, 1)]];
  // shallow: the natural bet gets most of the stack in anyway
  if (spr <= 1.4) menu = [[spr, 1]];
  // size tells: weaker players size by hand strength
  if (opts.strength !== undefined && style.sizingTell > 0 && rng() < style.sizingTell) {
    const sizes = menu.map(m => m[0]).sort((a, b) => a - b);
    const idx = opts.strength > 0.82 ? sizes.length - 1 : opts.strength > 0.6 ? Math.floor((sizes.length - 1) / 2) : 0;
    return sizes[idx];
  }
  const total = menu.reduce((s, m) => s + m[1], 0);
  let pick = rng() * total;
  for (const [s, w] of menu) { pick -= w; if (pick <= 0) return s; }
  return menu[0][0];
}

function betAmount(c, fraction) {
  const { view } = c;
  return view.bet + Math.max(view.bigBlind, Math.round(view.pot * fraction));
}

/** Opponent's continuing range (call or raise) against a bet of size s (fraction of pot). */
function continueRange(c, table, oppSeat, W, s) {
  const t = c.t(oppSeat);
  const ctx = { street: c.view.street, facingBet: true, size: s, players: 2, raisesThisStreet: 1 };
  const call = postflopLikelihood('call', ctx, t, table, W), raise = postflopLikelihood('raise', ctx, t, table, W);
  const out = new Float64Array(COMBOS);
  for (let k = 0; k < COMBOS; k++) out[k] = W[k] * clamp(call[k] + raise[k] - 0.05, 0, 1);
  return out;
}

/** The opponent's continuing range against our raise: the top of his betting range, plus draws. */
function continueVsRaise(c, table, oppSeat, W) {
  const t = c.t(oppSeat);
  const q = percentilesInRange(table, W);
  const keep = clamp(0.42 / Math.pow(t.foldMult, 0.6) * (c.view.street === 'river' ? 0.85 : 1), 0.18, 0.85);
  const out = new Float64Array(COMBOS);
  for (let k = 0; k < COMBOS; k++) {
    if (!(W[k] > 0)) continue;
    const draw = c.view.street === 'river' ? 0 : Math.min(1, potentialOf(table, k) * 3);
    out[k] = W[k] * Math.max(smoothStep(q[k] - (1 - keep), 0.04), draw * 0.8);
  }
  return out;
}

function exploitFold(c, seat) {
  const t = c.t(seat);
  return clamp(Math.pow(t.foldMult, 1.4 * c.style.exploit * (0.35 + 0.65 * t.evidence)), 0.25, 2.6);
}

// ---------------------------------------------------------------- heads-up
function headsUp(c, table, opp) {
  const { view, style, rng, combo, me, tracker } = c;
  const street = view.street;
  const Wopp = tracker.weights[opp.seat];
  const Wself = tracker.weights[me];
  const eqAll = equityVsRange(table, Wopp);
  const noise = (rng() - 0.5) * 2 * style.noise;
  const strengthBoost = (style.overvalue && topPairOrBetter(c, table) ? style.overvalue : 0);
  const myEq = clamp(eqAll[combo] + noise + strengthBoost, 0, 1);
  const pot = view.pot + c.bonus * (street === 'river' ? 0.9 : 0.7);
  const spr = c.effective / Math.max(1, view.pot);
  const ag = aggressorInfo(c);
  const oppT = c.t(opp.seat);

  // ------------------------------------------------ not facing a bet
  if (c.legal.toCall === 0) {
    if (!c.legal.canRaise || opp.allIn) return { type: 'check', reason: 'nothing to bet into' };
    const size = chooseSize(c, table, { aggressor: ag.aggressor, strength: myEq });
    const Wcont = continueRange(c, table, opp.seat, Wopp, size);
    const eqCont = equityVsRange(table, Wcont);
    const deepControl = !c.inPosition && street !== 'flop' ? 0.02 * clamp((spr - 6) / 10, 0, 1) : 0; // deep OOP: thicker value, more pot control
    const theta = (street === 'river' ? 0.53 : street === 'turn' ? 0.5 : 0.47) + (c.inPosition ? 0 : 0.015) + deepControl - style.thin - (style.aggression - 1) * 0.04 - (c.view.squid?.need || 0) * 0.03;
    // value and bluff masses of our own public range
    let total = 0, valueMass = 0;
    for (let k = 0; k < COMBOS; k++) {
      const w = Wself[k];
      if (!(w > 0) || !table.live[k]) continue;
      total += w;
      if (eqCont[k] >= theta && eqAll[k] >= 0.5) valueMass += w;
    }
    // A bluff only works if he folds often enough: compare his expected fold rate (from his modelled
    // continuing range, which already reflects his observed habits) with this size's break-even.
    let oppMass = 0, contMass = 0;
    for (let k = 0; k < COMBOS; k++) if (table.live[k] && Wopp[k] > 0) { oppMass += Wopp[k]; contMass += Wcont[k]; }
    const foldRate = oppMass > 0 ? 1 - contMass / oppMass : 0.4;
    const breakEven = size / (1 + size);
    const foldEdge = clamp(1 + (foldRate - breakEven) * (street === 'river' ? 5 : 3), street === 'river' ? 0 : 0.25, 2.2);
    const rho = bluffRatio(street, size) * style.bluff * foldEdge * (ag.aggressor || ag.prevChecked ? 1 : 0.7);
    let bluffMass = valueMass * rho / Math.max(0.2, 1 - Math.min(0.8, rho));
    bluffMass = Math.min(bluffMass, total * 0.55 * Math.min(1.4, style.aggression));
    // Bluffs come from hands that cannot win at showdown: river air, or draws/air earlier.
    // Medium hands with showdown value check instead of turning into bluffs.
    const scoreOf = k => {
      const showdown = eqAll[k], draw = potentialOf(table, k);
      const blocker = table.nutBlock >= 0 && (COMBO_A[k] === table.nutBlock || COMBO_B[k] === table.nutBlock) ? 0.3 : 0;
      if (street === 'river') return showdown < 0.28 ? 0.6 * (1 - showdown) + blocker : 0;
      if (showdown >= 0.42 && draw < 0.08) return 0;
      return Math.max(0, draw * 2.6 + blocker * 0.5 + (1 - showdown) * 0.3 - Math.max(0, showdown - 0.3) * 1.2);
    };
    const myValue = eqCont[combo] + noise >= theta && myEq >= 0.5;
    if (myValue) {
      const nutty = myEq > 0.85;
      let trap = style.trap * (nutty ? 1 : 0.35) * (table.texture.dry ? 1.3 : 0.6);
      if (street === 'river' && (c.inPosition || ag.prevChecked && !nutty)) trap = 0; // in position on the river a check ends it
      if (!c.inPosition && street === 'river') trap *= clamp(oppT.postAggMult, 0.4, 1.8);
      if (spr < 1.2) trap *= 0.3;
      if (rng() >= trap) return raiseTo(c, betAmount(c, size), `value ${size} eqC ${eqCont[combo].toFixed(2)}`);
      return { type: 'check', reason: 'trap' };
    }
    if (bluffMass > 0) {
      const myScore = scoreOf(combo);
      if (myScore > 0) {
        // Spread the bluff budget over all candidates in proportion to their score: the best bluffs bluff
        // more often, but nobody bluffs deterministically (and a small budget means few bluffs from anyone).
        let weighted = 0;
        for (let k = 0; k < COMBOS; k++) {
          const w = Wself[k];
          if (!(w > 0) || !table.live[k] || (eqCont[k] >= theta && eqAll[k] >= 0.5)) continue;
          weighted += w * scoreOf(k);
        }
        // Even when every candidate is needed, some air still gives up (keeps checking ranges honest).
        const p = weighted > 0 ? Math.min(0.9, bluffMass / weighted * myScore) : 0;
        if (rng() < p) return raiseTo(c, betAmount(c, size), `bluff ${size.toFixed(2)} p ${p.toFixed(2)} fold ${foldRate.toFixed(2)}`);
      }
    }
    return { type: 'check', reason: `check eq ${myEq.toFixed(2)}` };
  }

  // ------------------------------------------------ facing a bet / raise
  const toCall = c.toCall;
  const faced = view.currentBet - Math.max(0, ...view.players.filter(p => p.seat !== opp.seat).map(p => p.bet).filter(b => b < view.currentBet));
  const s = faced / Math.max(1, view.pot - faced);
  const odds = toCall / (view.pot + toCall + c.bonus * 0.5);
  const raisesThisStreet = streetHistory(view).filter(h => h.type === 'raise').length;
  const Rbase = street === 'river' ? 1 : c.inPosition ? 0.97 : 0.9;
  const R = k => {
    if (street === 'river') return 1;
    const pot2 = potentialOf(table, k);
    let r = Rbase;
    if (pot2 > 0.08 && spr > 2.5) r += 0.04 + 0.05 * clamp((spr - 2.5) / 6, 0, 1) + style.drawChase * 0.12; // implied odds grow with depth
    if (pot2 < 0.03 && eqAll[k] < 0.6 && spr > 3 && !c.inPosition) r -= 0.03 + 0.04 * clamp((spr - 3) / 8, 0, 1); // one pair OOP, deep
    return r;
  };
  // equity credit for personality and squid incentives
  const credit = style.sticky * 0.07 * (s < 1.2 ? 1 : 0.6) - style.foldBig * (0.03 + Math.max(0, s - 0.5) * 0.12) + (style.float && c.inPosition && street === 'flop' ? style.float * 0.04 : 0) + (c.view.squid?.need || 0) * 0.04;
  // value raise analysis against his continuing range
  const Wcr = continueVsRaise(c, table, opp.seat, Wopp);
  const eqVsRaiseCall = equityVsRange(table, Wcr);
  const raiseTheta = (street === 'river' ? 0.6 : street === 'turn' ? 0.58 : 0.56) + raisesThisStreet * 0.05 - (style.raise - 1) * 0.03;
  // range-level defence: how much of our range continues by price, and the MDF floor
  let total = 0, evMass = 0;
  const contOK = new Uint8Array(COMBOS);
  for (let k = 0; k < COMBOS; k++) {
    const w = Wself[k];
    if (!(w > 0) || !table.live[k]) continue;
    total += w;
    if (eqAll[k] * R(k) + credit >= odds) { contOK[k] = 1; evMass += w; }
  }
  const mdf = 1 / (1 + s);
  // Minimum defence only protects against bluffs: scale it by how much this bettor actually bluffs.
  const credibility = clamp(Math.pow(oppT.bluffiness, 0.5 + 0.7 * oppT.evidence), 0.08, 1.15);
  // Huge bets and raises are value-heavy in real play: the minimum-defence floor shrinks with size.
  const floor = mdf * style.discipline * credibility * (street === 'river' ? 1 : 0.85) * (raisesThisStreet > 1 ? 0.7 : 1) * clamp(1.4 - s * 0.3, 0.45, 1);
  let floorCut = -1;
  if (floor > evMass / Math.max(1e-9, total) && style.discipline > 0.05) {
    // defend the top `floor` share of our range by equity even if the price model says fold
    const order = [];
    for (let k = 0; k < COMBOS; k++) if (Wself[k] > 0 && table.live[k]) order.push(k);
    order.sort((a, b) => eqAll[b] - eqAll[a]);
    let cum = 0;
    for (const k of order) { cum += Wself[k]; floorCut = eqAll[k]; if (cum >= floor * total) break; }
  }
  const myCont = myEq * R(combo) + credit >= odds || (floorCut >= 0 && eqAll[combo] >= floorCut);
  // value raise
  const myRaiseEq = eqVsRaiseCall[combo] + noise + strengthBoost;
  if (c.legal.canRaise && myRaiseEq >= raiseTheta && myEq >= 0.55) {
    const slow = style.trap * (myEq > 0.9 ? 0.8 : 0.3) * (street === 'river' ? 0.2 : table.texture.dry ? 1 : 0.4);
    if (rng() >= slow) return raiseAmount(c, `value raise eqR ${myRaiseEq.toFixed(2)}`);
    return { type: 'call', reason: 'slowplay call' };
  }
  // semi-bluff / bluff raise
  if (c.legal.canRaise && raisesThisStreet <= 1 && spr > 1.2) {
    const pot2 = potentialOf(table, combo);
    let p = 0;
    if (street !== 'river' && pot2 > 0.12) p = 0.18 * style.raise * style.bluff * exploitFold(c, opp.seat) * (pot2 > 0.2 ? 1.4 : 1) * (street === 'turn' ? 0.7 : 1);
    // River raise-bluffs only with true air holding the nut blocker; hands with showdown value bluff-catch or fold.
    else if (street === 'river' && !myCont && myEq < 0.12 && table.nutBlock >= 0 && c.hole.includes(table.nutBlock)) p = 0.08 * style.raise * style.bluff * exploitFold(c, opp.seat);
    else if (street === 'flop' && !myCont && style.raise > 1.2 && s < 0.5) p = 0.05 * style.raise * exploitFold(c, opp.seat);
    if (rng() < clamp(p, 0, 0.6)) return raiseAmount(c, 'raise as bluff');
  }
  if (myCont) return { type: 'call', reason: `call eq ${myEq.toFixed(2)} odds ${odds.toFixed(2)}${floorCut >= 0 ? ' mdf' : ''}` };
  return { type: 'fold', reason: `fold eq ${myEq.toFixed(2)} odds ${odds.toFixed(2)}` };
}

function bluffRatio(street, s) {
  const river = s / (1 + 2 * s);
  return street === 'river' ? river : street === 'turn' ? river + 0.1 : river + 0.16;
}

function raiseAmount(c, reason) {
  const { view } = c;
  const street = view.street;
  const factor = street === 'river' ? 0.75 : 0.6;
  const target = view.currentBet + (view.pot + c.toCall) * factor;
  if (target >= (view.stack + view.bet) * 0.45) return allIn(c, reason + ' (jam)');
  return raiseTo(c, target, reason);
}

// ---------------------------------------------------------------- multiway
function multiway(c, table) {
  const { view, style, rng, combo, opponents, tracker } = c;
  const ranges = opponents.map(p => tracker.weights[p.seat]);
  const eqM = clamp(equityVsRanges(table, combo, ranges) + (rng() - 0.5) * 2 * style.noise + (style.overvalue && topPairOrBetter(c, table) ? style.overvalue * 0.6 : 0), 0, 1);
  const n = opponents.length + 1;
  const pot = view.pot + c.bonus * 0.7;
  const potential = potentialOf(table, combo);
  const ag = aggressorInfo(c);
  if (c.legal.toCall === 0) {
    if (!c.legal.canRaise) return { type: 'check', reason: 'mw nothing to bet' };
    const theta = clamp(1.7 / n, 0.36, 0.62) - style.thin - (style.aggression - 1) * 0.04;
    if (eqM >= theta) {
      const trap = style.trap * (eqM > 0.8 ? 0.6 : 0.1) * (view.street === 'river' ? 0 : 1);
      if (rng() >= trap) return raiseTo(c, betAmount(c, chooseSize(c, table, { multiway: true, strength: eqM })), `mw value ${eqM.toFixed(2)}`);
      return { type: 'check', reason: 'mw trap' };
    }
    const semi = view.street !== 'river' && potential > 0.14 && rng() < 0.3 * style.aggression * style.bluff * (ag.aggressor ? 1.3 : 0.8);
    const cbet = ag.aggressor && view.street === 'flop' && table.texture.dry && n === 3 && rng() < 0.22 * style.bluff * style.aggression;
    if (semi || cbet) return raiseTo(c, betAmount(c, chooseSize(c, table, { multiway: true })), semi ? 'mw semi-bluff' : 'mw c-bet');
    return { type: 'check', reason: `mw check ${eqM.toFixed(2)}` };
  }
  const odds = c.toCall / (view.pot + c.toCall + c.bonus * 0.5);
  const behind = c.pending.length;
  let R = view.street === 'river' ? 1 : c.inPosition ? 0.95 : 0.86;
  if (potential > 0.1 && c.effective > view.pot * 2) R += 0.08 + style.drawChase * 0.12;
  const credit = style.sticky * 0.05 - (style.foldBig) * 0.03 + (c.view.squid?.need || 0) * 0.04;
  const need = odds + 0.01 + behind * 0.02;
  if (c.legal.canRaise && eqM > clamp(2.2 / n, 0.55, 0.8) && rng() > style.trap * 0.5) return raiseAmount(c, `mw value raise ${eqM.toFixed(2)}`);
  if (eqM * R + credit >= need) return { type: 'call', reason: `mw call ${eqM.toFixed(2)} vs ${need.toFixed(2)}` };
  return { type: 'fold', reason: `mw fold ${eqM.toFixed(2)} vs ${need.toFixed(2)}` };
}

// ---------------------------------------------------------------- all-in decisions postflop
function commitDecision(c, table, reason) {
  const { view, combo, opponents, tracker, style, rng } = c;
  const ranges = opponents.map(p => tracker.weights[p.seat]);
  const eq = equityVsRanges(table, combo, ranges) + (rng() - 0.5) * 2 * style.noise;
  const odds = c.toCall / (view.pot + c.toCall + c.bonus * 0.6);
  const edge = eq + style.sticky * 0.04 - style.foldBig * 0.03 + (view.squid?.need || 0) * 0.05 - odds;
  return edge >= (style.discipline > 0.6 ? 0 : -0.015) ? { type: 'call', reason: `${reason} eq ${eq.toFixed(2)} odds ${odds.toFixed(2)}` } : { type: 'fold', reason: `${reason} fold eq ${eq.toFixed(2)} odds ${odds.toFixed(2)}` };
}
