// Bot decisions.
//
// Normal retains the original elite range policy. Pro and Apex price legal sizings
// against public ranges. Apex also plays out a stab, reraise and future barrels.
//
// In all standard play, the bot never sees other players' hole cards or the deck: only `view`.

import { COMBOS, COMBO_A, COMBO_B, COMBO_CLASS, comboIndex, classOf, classInfo, classFromName, rankOf, scoreCards } from './cards.mjs';
import probabilityData from './probability-data.mjs';
import { getBoardTable, equityVsRange, equityVsRanges, percentilesInRange } from './boards.mjs';
import { EQ, OPEN_PCT, DEFEND_PCT, RFI_WIDTH, BLUFF_3BET, BLUFF_4BET, comboEquityVsRange, comboEquityVsRanges, realization, shoveWidth, smoothStep } from './preflop.mjs';
import { tendencies, postflopLikelihood, missedDraws, responseFoldRate } from './ranges.mjs';
import { STYLE_DEFAULTS, TIER_ORDER, expertize, rookieize } from './personalities.mjs';

const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
const POST_ORDER = (seat, button) => (seat - button + 7) % 8;

/** Map any short-handed or Heads-Up seat cleanly into the 8-max RFI_WIDTH index (0=BTN..7=CO). */
function effectivePosition(players, me, button) {
  const seated = [];
  for (let i = 0; i < players.length; i++) {
    const p = players[i];
    if (!p.busted && (!p.folded || p.total > 0 || p.stack > 0)) seated.push(i);
  }
  if (seated.length >= 8 || !seated.includes(me)) return (me - button + 8) % 8;
  const btnIdx = seated.indexOf(button);
  if (btnIdx < 0) return (me - button + 8) % 8;
  const rel = (seated.indexOf(me) - btnIdx + seated.length) % seated.length;
  if (seated.length === 2) return rel === 0 ? 0 : 2; // HU: BTN/SB opens wide, opp is BB
  if (rel <= 2) return rel;
  return 8 - (seated.length - rel); // maps 6-max to LJ/HJ/CO, 4-max to CO, etc.
}

/** Remove known dead cards (e.g. collusion partner hole cards) from an opposing range weight array. */
function maskRange(W, deadCards) {
  if (!deadCards?.length) return W;
  const out = new Float64Array(W);
  const d0 = deadCards[0], d1 = deadCards[1];
  for (let k = 0; k < COMBOS; k++) {
    const a = COMBO_A[k], b = COMBO_B[k];
    if (a === d0 || a === d1 || b === d0 || b === d1) out[k] = 0;
  }
  return out;
}

// ---------------------------------------------------------------- context
function analyze(view, rng) {
  let style = { ...STYLE_DEFAULTS, ...(view.style || {}) };
  const styleRank = TIER_ORDER[style.tier] || 3;
  // Career reuses the cash table names. Its two introductory ranks take precedence.
  const effRank = view.difficultyTier === 1 || view.tableTier === 'rookie' || view.tableLevel === 'rookie' ? 1
    : view.difficultyTier === 2 || view.tableTier === 'rec' ? Math.min(2, styleRank)
    : view.difficultyTier >= 5 || view.tableTier === 'genius' || styleRank === 5 || ['master', 'kpc-squid'].includes(view.tableLevel) ? 5
    : view.difficultyTier === 4 || view.tableTier === 'pro' || view.tableLevel === 'advanced' || styleRank === 4 ? 4
    : view.tableLevel === 'normal' ? 3 : styleRank;
  if (effRank === 1) style = rookieize(style);
  if (effRank === 2) Object.assign(style, {
    discipline: Math.min(style.discipline, .70), noise: Math.max(style.noise, .035),
    blockerSkill: 0, cappedPunish: 0, tellExploit: 0, checkRaiseProt: 0,
  });
  if (effRank === 3 && view.tableLevel === 'normal' && !view.difficultyTier) style = expertize(style);
  const isRookie = effRank <= 1;
  const isRec = effRank === 2;
  const isLowTier = effRank <= 2;
  const earlyNoShove = isRookie && (view.handNo || 0) > 0 && (view.handNo || 0) <= 6;

  const tilt = clamp(view.tilt || 0, 0, 1);
  if (tilt) {
    style.open *= 1 + tilt * 0.35; style.aggression *= 1 + tilt * 0.3; style.bluff *= 1 + tilt * 0.5;
    style.discipline *= 1 - tilt * 0.5; style.noise += tilt * 0.03; style.sticky += tilt * 0.2;
  }
  const squid = view.squid || null;
  if (squid?.need) {
    const tbHeadroom = clamp(1.65 - style.threeBet * 0.55, 0.10, 0.85);
    style.open *= 1 + squid.need * 0.28 * Math.max(0.35, tbHeadroom);
    style.aggression *= 1 + squid.need * 0.22;
    style.bluff *= 1 + squid.need * 0.24;
    style.threeBet *= 1 + squid.need * 0.35 * tbHeadroom;
    style.bluff3 *= 1 + squid.need * 0.26 * tbHeadroom;
    style.flat += squid.need * 0.10;
  }
  const icm = view.icm || null;
  const effIcmSkill = icm ? Math.max(style.icmSkill, icm.isSatellite ? 0.65 : icm.stoneBubble ? 0.45 : 0) : 0;
  if (icm && effIcmSkill > 0.1) {
    // Satellite safe stacks tighten sharply instead of bullying other stacks; standard ICM big stacks apply bubble pressure
    if (icm.isSatellite && icm.safeStack) {
      const tighten = clamp(0.45 * effIcmSkill, 0.2, 0.65);
      style.open *= 1 - tighten * 0.6;
      style.threeBet *= 1 - tighten * 0.7;
      style.bluff3 *= 1 - tighten * 0.85;
      style.fourBet *= 1 - tighten * 0.75;
      style.bluff *= 1 - tighten * 0.6;
    } else if (icm.coverOpp && icm.bubbleFactor > 1.08) {
      const bully = Math.min(0.45, (icm.bubbleFactor - 1) * 0.45 * effIcmSkill);
      style.open *= 1 + bully;
      style.threeBet *= 1 + bully * 0.9;
      style.bluff3 *= 1 + bully * 1.1;
      style.aggression *= 1 + bully * 0.4;
    } else if (!icm.coverOpp && icm.bubbleFactor > 1.12) {
      const tighten = clamp(((icm.bubbleFactor - 1) * 0.35 + (icm.isSatellite ? 0.25 : 0)) * effIcmSkill, 0, 0.65);
      style.open *= 1 - tighten * 0.55;
      style.threeBet *= 1 - tighten * 0.65;
      style.bluff3 *= 1 - tighten * 0.85;
      style.fourBet *= 1 - tighten * 0.65;
      style.bluff *= 1 - tighten * 0.5;
    }
  }
  const legal = view.legal, me = view.seat;
  const players = view.players;
  const opponents = players.filter(p => p.seat !== me && !p.folded && !p.busted);
  const bountySeat = view.bounty?.covering ? opponents.find(p => (p.allIn || p.stack <= view.bigBlind * 12) && view.stack + view.total > p.stack + p.total)?.seat : -1;
  opponents.sort((a, b) => (a.seat - me + players.length) % players.length - (b.seat - me + players.length) % players.length);
  const live = opponents.filter(p => !p.allIn);
  const seatedCount = players.filter(p => !p.busted && (!p.folded || p.total > 0 || p.stack > 0)).length;
  const unit = Math.max(view.bigBlind, view.straddle || 0);
  const toCall = Math.min(legal.toCall, view.stack);
  const maxOpp = Math.max(0, ...opponents.map(p => p.stack + p.bet));
  const effective = Math.max(0, Math.min(view.stack + view.bet, maxOpp) - view.bet);
  const tracker = view.ranges;
  const reads = view.reads || [];
  const t = seat => tendencies(reads[seat]);
  const position = effectivePosition(players, me, view.button);
  const inPosition = live.every(p => POST_ORDER(p.seat, view.button) < POST_ORDER(me, view.button));
  const pending = (view.pending || []).filter(s => s !== me && !players[s].folded && !players[s].allIn && !players[s].busted);
  const hole = view.hole, combo = comboIndex(hole[0], hole[1]), cls = classOf(hole[0], hole[1]);
  const squidBonus = effRank === 5 ? Math.max(0, squid?.bonus || 0) : Math.min((squid?.bonus || 0) * 0.3, view.pot * 1.5 + unit * 8);
  const bounty = view.bounty || null;
  const bountyBonus = bounty?.covering && bounty.oppBountyChips > 0
    ? bounty.oppBountyChips * (effRank === 5 ? 1 : 0.45 + 0.55 * style.bountySkill)
    : 0;
  const bonus = squidBonus + bountyBonus;
  const depth = effective / unit;
  const collusion = view.collusion || null;
  const oppRange = seat => collusion?.partnerHole?.length === 2 ? maskRange(tracker.weights[seat], collusion.partnerHole) : tracker.weights[seat];
  return {
    view, style, legal, me, players, opponents, live, seatedCount, unit, toCall, effective, depth,
    tracker, t, oppRange, position, inPosition, pending, hole, combo, cls, bonus, icm, bounty, collusion,
    rng, preflop: view.board.length === 0,
    effRank, isRookie, isRec, isLowTier, earlyNoShove, effIcmSkill, squidBonus, bountyBonus,
    bountyIndex: bountyBonus ? opponents.findIndex(p => p.seat === bountySeat) : -1,
  };
}

export function chooseAction(view, rng = Math.random) {
  const c = analyze(view, rng);
  let decision;
  try {
    decision = c.preflop ? preflopDecision(c) : postflopDecision(c);
  } catch (error) {
    decision = { type: c.legal.canCheck ? 'check' : c.toCall <= c.view.pot * 0.25 ? 'call' : 'fold', reason: 'fallback: ' + error.message };
  }
  return finalize(c, decision);
}

/**
 * Amounts people actually say out loud: 1,130 -> 1,100, 7,190 -> 7,000, 2,470 -> 2,500.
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
    if (d.priced) return { type: 'raise', amount: d.amount, reason: d.reason };
    const unit = legal.chipUnit || 10;
    let amount = clamp(Math.round(d.amount / unit) * unit, legal.minRaiseTo, legal.maxRaiseTo);
    const earlyCap = (c.earlyNoShove && legal.minRaiseTo < legal.maxRaiseTo)
      ? Math.max(legal.minRaiseTo, Math.floor((legal.maxRaiseTo * 0.72) / unit) * unit)
      : legal.maxRaiseTo;
    if (c.earlyNoShove && earlyCap < legal.maxRaiseTo) amount = Math.min(amount, earlyCap);
    const snapRatio = c.isRookie ? 0.96 : c.isRec ? 0.92 : 0.82;
    const snapGap = c.isLowTier ? c.unit : c.unit * 2;
    if (!c.earlyNoShove && (amount >= legal.maxRaiseTo * snapRatio || legal.maxRaiseTo - amount < snapGap)) amount = legal.maxRaiseTo;
    else {
      const tolerance = style.discipline >= 0.85 && style.noise <= 0.025 ? 0.045 : style.sizingTell > 0.3 || style.limp > 0.3 ? 0.1 : 0.065;
      amount = niceAmount(amount, legal, c.view.bigBlind, tolerance);
      if (c.earlyNoShove && earlyCap < legal.maxRaiseTo) amount = Math.min(amount, earlyCap);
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

/** ICM call-off tax: when risking tournament life near the bubble or on a satellite bubble, require extra equity. */
function icmCallPenalty(c, allInRisk) {
  if (!c.icm || c.effIcmSkill <= 0.1 || !allInRisk) return 0;
  const bf = Math.max(1, c.icm.bubbleFactor || 1);
  const satBoost = c.icm.isSatellite && c.icm.safeStack ? 0.22 : 0;
  return Math.min(0.28, (bf - 1) * 0.085 * c.effIcmSkill + satBoost * c.effIcmSkill);
}

// The public squid bonus already includes the award count, carry and settlement liability.
// A split pot earns zero squid. The preflop matrix stores wins and ties separately.
let classTies;
function preflopTies() {
  if (!classTies) {
    classTies = new Float32Array(169 * 169);
    const ids = probabilityData.classes.map(n => classFromName(n.slice(0, 2).toUpperCase() + n.slice(2).toLowerCase()));
    for (let i = 0; i < 169; i++) for (let j = 0; j < 169; j++) classTies[ids[i] * 169 + ids[j]] = probabilityData.matrix[i][j][1];
  }
  return classTies;
}

function eligiblePot(c, cost) {
  const cap = (c.view.total ?? c.view.bet) + cost;
  let pot = c.view.pot;
  for (const p of c.players) pot -= Math.max(0, (p.total ?? p.bet) - cap);
  return Math.max(0, pot);
}

function riskTax(c, cost, equity) {
  const factor = Math.max(0, (c.icm?.bubbleFactor || 1) - 1);
  return cost * (1 - equity) * factor * Math.min(1, cost / Math.max(1, c.effective));
}

function showdownRiskTax(c, cost, models, replies, reaches) {
  if (!(c.icm?.bubbleFactor > 1) || !cost) return 0;
  const start = c.view.total ?? c.view.bet, cap = start + cost;
  const levels = [...new Set([...reaches.filter(r => r > start && r < cap), cap])].sort((a, b) => a - b);
  let previous = start, lost = 0;
  for (const level of levels) {
    let unbeaten = 1;
    for (let i = 0; i < models.length; i++) {
      if (reaches[i] < level) continue;
      const { fold, call } = replies[i];
      unbeaten *= (fold + 2 * call[SHARE] - call[WIN]) / Math.max(1e-15, fold + call[MASS]);
    }
    lost += (level - previous) * (1 - unbeaten);
    previous = level;
  }
  return riskTax(c, cost, 1 - clamp(lost / cost, 0, 1));
}

// Every live seat, including the blinds yet to act, contests the squid. A caller's
// dead money, possible knockout and outright main-pot win are distinct payoffs.
function preflopBranchEV(c, cost, raises, raising) {
  const ties = preflopTies(), row = c.cls * 169, target = c.view.bet + cost;
  const models = [], replies = [];
  for (const p of c.opponents) {
    const W = c.oppRange(p.seat), t = c.t(p.seat), price = clamp(target - p.bet, 0, p.stack);
    const committed = !price, originalRaiser = p.seat === raises.at(-1)?.seat;
    const alreadyIn = originalRaiser || p.bet > c.unit;
    const folded = raises.length >= 2 ? t.foldTo4Bet : t.foldTo3Bet;
    const lastSize = raises.at(-1)?.raiseTo || c.unit;
    const width = alreadyIn ? clamp((1 - folded) * sumWeights(W) / COMBOS / Math.sqrt(Math.max(.5, target / (3 * lastSize))), .015, .65)
      : clamp((.16 + .24 * t.vpip) * Math.sqrt(c.unit / Math.max(c.unit, price)), .03, .50);
    const v = new Float64Array(STRIDE);
    const [a, b] = c.hole;
    let mass = 0;
    for (let k = 0; k < COMBOS; k++) {
      if (COMBO_A[k] === a || COMBO_A[k] === b || COMBO_B[k] === a || COMBO_B[k] === b || !W[k]) continue;
      const cls = COMBO_CLASS[k];
      const cont = committed ? 1 : .009 + .982 * smoothStep(width - DEFEND_PCT[cls], .022);
      const w = W[k] * cont, eq = EQ[row + cls];
      mass += W[k]; v[MASS] += w; v[SHARE] += w * eq; v[WIN] += w * (eq - .5 * ties[row + cls]);
    }
    const realize = cost >= c.view.stack || price >= p.stack ? 1
      : Math.min(1, realization(c.cls, { inPosition: c.inPosition, deep: c.depth / 100, players: 2, closing: !raising }));
    v[MASS] /= Math.max(1e-15, mass);
    v[SHARE] *= realize / Math.max(1e-15, mass); v[WIN] *= realize / Math.max(1e-15, mass);
    models.push({ p, t });
    replies.push({ fold: 1 - v[MASS], call: v });
  }
  return passiveEV(c, models, replies, cost) - (raising ? .025 * cost * Math.min(3, c.live.length) : 0);
}

// ================================================================ PREFLOP
function preflopDecision(c) {
  const { view, style, legal, me, unit, toCall, rng, cls, combo, position } = c;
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
  const df = clamp((c.depth - 100) / 200, 0, 1);
  const deepF = clamp((c.depth - 150) / 250, 0, 1);
  const headsUpTable = c.seatedCount === 2;
  const apex = c.effRank === 5;
  const professional = c.effRank >= 4;
  const playable = info.pair || info.suited || info.lo >= 7 || info.hi === 12;
  const squidWidth = apex && need ? clamp(c.squidBonus / Math.max(unit, pot + unit * 16), 0, 2) * (playable ? .14 : .025) : 0;

  // ---- unopened (maybe limped) pot
  if (nRaises === 0) {
    const isOption = toCall === 0;
    const limpSeat = history.find(h => h.type === 'call')?.seat;
    const limpRead = apex && limpSeat != null ? c.t(limpSeat) : null;
    const iso = limpRead ? clamp((limpRead.limpRate - .13) * .4 + (.48 - limpRead.limpCall) * .48, -.14, .35) : 0;
    if (isOption) {
      const W = clamp((0.09 + 0.05 / Math.max(1, limpers) + (headsUpTable ? 0.08 : 0)) * style.threeBet * (1 + need * 0.5) + iso + squidWidth, 0.03, .78);
      if (legal.canRaise && rng() < smoothStep(W - open, 0.012)) return raiseTo(c, view.currentBet + unit * (3 + limpers), 'option raise');
      return { type: 'check', reason: 'option check' };
    }
    const pushBB = c.isLowTier ? 8 : 12;
    if (effBB <= pushBB && !c.earlyNoShove && !(c.icm?.isSatellite && c.icm?.safeStack)) {
      const huMult = headsUpTable ? 1.35 : 1;
      const W = clamp(shoveWidth(position, effBB) * huMult * Math.pow(style.open, 0.6) * (limpers ? 0.7 : 1) * (1 + need * 0.4), 0.02, 0.92);
      if (rng() < smoothStep(W - open + noise, 0.012)) return allIn(c, 'push');
      if ((position === 1 || headsUpTable) && style.limp > 0.3 && open < 0.7 && toCall <= unit) return { type: 'call', reason: 'sb complete (short)' };
      return { type: 'fold', reason: 'push/fold fold' };
    }
    const baseOpen = headsUpTable && position === 0 ? 0.68 : RFI_WIDTH[position];
    const base = baseOpen * style.open * (limpers ? clamp(0.62 - limpers * 0.06, 0.3, 0.7) : 1);
    const blind = professional && !limpers && (position === 0 || position === 1 || position === 7)
      ? c.live.find(p => effectivePosition(c.players, p.seat, view.button) === 2) : null;
    const blindRead = blind && c.t(blind.seat);
    const steal = blindRead ? clamp((blindRead.foldToOpen - .37) * .52 - (blindRead.threeBet - .07) * .31, -.14, .22) : 0;
    const W = clamp(base + iso + squidWidth + steal, 0.03, 0.94);
    const pOpen = smoothStep(W - (open - depthShift(info, c.depth)) + noise, 0.011);
    if (rng() < pOpen) {
      const limpShare = style.limp * (open < 0.05 ? 0.2 : 1);
      if (rng() < limpShare) return { type: 'call', reason: 'limp' };
      const size = headsUpTable ? 2.2 : position === 1 ? 3 : position >= 3 && position <= 5 ? 2.5 : position === 6 ? 2.4 : 2.3;
      const stickyBlind = blindRead ? Math.max(0, .37 - blindRead.foldToOpen) * (apex ? 3 : 2) : 0;
      const sized = (size + stickyBlind + limpers + (limpRead ? Math.max(0, limpRead.limpCall - .48) * 3 : 0) + (style.aggression > 1.3 ? 0.3 : 0)) * unit;
      if (!c.isLowTier && !c.earlyNoShove && !(c.icm?.isSatellite && c.icm?.safeStack) && effBB <= 22 && open < W * 0.5 && rng() < 0.4) return allIn(c, 'short open shove');
      if ((c.earlyNoShove || c.isLowTier) && sized >= legal.maxRaiseTo * 0.85) {
        const safeOpen = Math.floor((legal.maxRaiseTo * 0.75) / unit) * unit;
        if (safeOpen >= legal.minRaiseTo && safeOpen < legal.maxRaiseTo) return raiseTo(c, safeOpen, limpers ? 'iso raise' : 'open');
        return toCall <= unit ? { type: 'call', reason: 'limp (short)' } : { type: 'fold', reason: 'fold (no early jam)' };
      }
      return raiseTo(c, sized, limpers ? 'iso raise' : 'open');
    }
    const price = toCall / (pot + toCall);
    const speculative = info.pair || info.suited && (info.hi - info.lo <= 3 || info.hi === 12) || (info.hi - info.lo <= 1 && info.lo >= 6);
    if (position === 1 || headsUpTable) {
      const completeW = clamp((headsUpTable ? 0.62 : 0.45) + style.limp * 0.4 + (limpers ? 0.1 : 0) + style.flat * 0.2, 0.2, 0.95);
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
  const ranges = contesters.map(p => c.oppRange(p.seat));
  const eqAll = comboEquityVsRanges(combo, ranges);
  const eqRaiser = comboEquityVsRange(combo, c.oppRange(raiser));
  const callers = history.filter(h => h.type === 'call' && history.indexOf(h) > history.indexOf(raises.at(-1))).length;
  const behind = c.pending.length;
  const closing = behind === 0;
  const potAfterCall = apex ? eligiblePot(c, toCall) + toCall : pot + toCall + c.bonus * 0.2;
  const allInCall = toCall >= view.stack;
  const ipVsRaiser = POST_ORDER(me, view.button) > POST_ORDER(raiser, view.button);
  const reraised = nRaises >= 2 ? (info.pair || info.suited ? 0.9 : 0.8) : 1;
  const R = allInCall ? 1 : realization(cls, { inPosition: ipVsRaiser && contesters.every(p => POST_ORDER(p.seat, view.button) < POST_ORDER(me, view.button)), deep: effBB / 100, players: contesters.length + 1 + behind * 0.5, closing }) * reraised;
  const looseCredit = clamp((style.open - 1) * 0.05 + style.flat * 0.07 + style.sticky * 0.035 + (style.limp > 0.3 ? 0.02 : 0), -0.03, 0.16);
  const priceBranches = apex && (c.squidBonus > 0 || c.bountyBonus > 0 || allInCall || toCall >= c.effective * .4);
  const evCall = priceBranches ? preflopBranchEV(c, toCall, raises, false)
    : (eqAll + noise + looseCredit) * R * potAfterCall - toCall - (apex ? riskTax(c, toCall, eqAll) : 0);
  const tightness = (style.discipline > 0.6 ? 0.012 : 0) + (1 - style.open) * 0.02 - style.flat * 0.05 - style.sticky * 0.02 - need * 0.04;
  const margin = (0.015 + tightness + behind * 0.006) * potAfterCall;
  const callOK = evCall > margin;
  const raiserT = c.t(raiser);
  const raiserWidth = sumWeights(c.oppRange(raiser)) / COMBOS;
  const lastRaiseTo = raises.at(-1).raiseTo ?? view.currentBet;

  // Beverly Hills collusion squeeze: whether Hero raised OR partner opened/called with Hero in the pot, back partner squeezes hard.
  const partnerSeat = c.collusion?.partnerSeat ?? -1;
  const heroInHand = !view.players[0]?.folded && !view.players[0]?.busted;
  const partnerCalledHero = partnerSeat >= 0 && heroInHand && nRaises === 1 && (
    (raiser === 0 && history.some(h => h.seat === partnerSeat && h.type === 'call'))
    || (raiser === partnerSeat && history.some(h => h.seat === 0 && h.type === 'call'))
  );

  // all-in or effectively all-in decisions: pure equity versus price + ICM + bounty
  const allInThresh = c.icm?.isSatellite && c.icm?.safeStack ? 0.4 : 0.6;
  if (allInCall || toCall >= c.effective * allInThresh) {
    const required = apex ? eqAll - evCall / potAfterCall : toCall / (pot + toCall + c.bonus * 0.55) + icmCallPenalty(c, true);
    const edge = apex ? evCall / potAfterCall : eqAll + noise + style.sticky * 0.03 - style.foldBig * 0.02 + need * 0.05 - required;
    if (!allInCall && legal.canRaise && edge > 0.08 && def < 0.08 && !c.earlyNoShove && !(c.isRookie && def > 0.03) && !(c.icm?.isSatellite && c.icm?.safeStack)) return allIn(c, 'jam over');
    return edge > (style.discipline > 0.6 ? 0.005 : -0.01) ? { type: 'call', reason: `all-in call eq ${eqAll.toFixed(2)} vs ${required.toFixed(2)}` } : { type: 'fold', reason: `all-in fold eq ${eqAll.toFixed(2)} vs ${required.toFixed(2)}` };
  }

  if (apex && c.squidBonus > 0 && nRaises <= 2 && !partnerCalledHero) {
    const mult = nRaises === 1 ? (ipVsRaiser ? 3 : 3.8) + callers : ipVsRaiser ? 2.25 : 2.6;
    const target = Math.min(legal.maxRaiseTo, view.bet + c.effective, Math.max(legal.minRaiseTo, Math.round(lastRaiseTo * mult / legal.chipUnit) * legal.chipUnit));
    if (legal.canRaise && target >= legal.minRaiseTo && (playable || c.depth < 16)) {
      const raiseEV = preflopBranchEV(c, target - view.bet, raises, true);
      const margin = (rng() - .5) * .075 * pot / style.threeBet;
      if (raiseEV > Math.max(evCall, 0) + margin) return raiseTo(c, target, nRaises === 1 ? 'squid isolation 3-bet' : 'squid 4-bet');
    }
    return evCall > 0 ? { type: 'call', reason: 'squid main-pot equity' } : { type: 'fold', reason: 'squid price' };
  }

  if (nRaises === 1) {
    const widthFactor = Math.sqrt(clamp(raiserWidth / 0.2, 0.45, 3));
    const hu3 = headsUpTable ? (professional ? 1.95 : 1.35) : 1;
    const linear = professional ? clamp(1 + (raiserT.pfr - .19) * 1.2 + (.55 - raiserT.foldTo3Bet) * .85, .7, 1.85) : 1;
    const v3 = clamp(0.034 * style.threeBet * widthFactor * hu3 * (callers ? 0.85 : 1) * (1 + need * 0.4) * linear + squidWidth * .2, 0.012, 0.27);
    const isValue = rng() < smoothStep(v3 - def, 0.006);
    const foldFactor = clamp(raiserT.foldTo3Bet / 0.55, 0.4, 1.85);
    const wideBluff = (style.bluff3 >= 1.5 || partnerCalledHero) && (info.suited && (info.hi >= 7 || info.hi - info.lo <= 2) || !info.pair && info.lo >= 8);
    const polar = professional && (raiserT.foldTo3Bet > .63 || headsUpTable && raiserWidth > .42 && raiserT.foldTo3Bet > .47);
    let bluffP = (BLUFF_3BET.has(cls) || wideBluff) && effBB >= 30 && (!callOK || polar)
      ? clamp(0.22 * style.bluff3 * Math.pow(foldFactor, 1.4 * style.exploit) * (ipVsRaiser ? 1 : 0.8) * (callers ? (partnerCalledHero ? 1.55 : 0.45) : 1) * (raiserWidth > 0.25 ? 1.25 : raiserWidth < 0.17 ? 0.6 : 1), 0, 0.88)
      : 0;
    bluffP *= c.earlyNoShove ? 0 : c.isRookie ? 0.2 : 1;
    if (partnerCalledHero && open < 0.58 && effBB >= 20) bluffP = Math.max(bluffP, 0.85);
    const induce = apex && info.pair && info.hi >= 11 && contesters.length === 1 ? Math.max(0, raiserT.postAgg - .48) * (.55 + style.trap) : 0;
    const flatValue = isValue && !partnerCalledHero && (rng() < induce + style.flat * 0.8 + (ipVsRaiser && def > 0.006 ? 0.12 : 0) - (position === 1 ? 0.1 : 0)) && c.effective > unit * 40;
    if ((isValue && !flatValue) || rng() < bluffP) {
      const satSafe = !!(c.icm?.isSatellite && c.icm?.safeStack);
      if (!c.isLowTier && !c.earlyNoShove && !satSafe && effBB <= 28) return allIn(c, isValue ? '3-bet jam' : '3-bet jam light');
      if (c.isLowTier && !c.earlyNoShove && !satSafe && effBB <= 8 && (!c.isRookie || isValue)) return allIn(c, isValue ? '3-bet jam' : '3-bet jam light');
      const mult = ipVsRaiser ? 3 + 0.5 * df : 3.9 + 0.8 * df + (professional && headsUpTable ? .65 : 0);
      const target = lastRaiseTo * mult + callers * lastRaiseTo * (partnerCalledHero ? 1.35 : 1);
      const commitRatio = c.isLowTier ? 0.78 : 0.42;
      if (target >= (view.stack + view.bet) * commitRatio || target >= legal.maxRaiseTo * 0.9) {
        if (!c.earlyNoShove && !satSafe && (!c.isRookie || (isValue && def < 0.045))) return allIn(c, '3-bet commit');
        const capped = Math.floor((legal.maxRaiseTo * 0.82) / unit) * unit;
        if (capped >= legal.minRaiseTo && capped < legal.maxRaiseTo) return raiseTo(c, capped, isValue ? '3-bet value' : '3-bet bluff');
        return callOK || isValue ? { type: 'call', reason: 'call instead of early 3-bet jam' } : { type: 'fold', reason: 'fold instead of early 3-bet jam' };
      }
      return raiseTo(c, target, partnerCalledHero ? 'collusion squeeze' : isValue ? '3-bet value' : '3-bet bluff');
    }
    // Collusion front partner flats Hero's open wider to trap Hero between two seats
    if (partnerSeat >= 0 && raiser === 0 && behind > 0 && c.pending.includes(partnerSeat) && open < 0.65 && toCall <= unit * 5.5 && rng() < 0.82) {
      return { type: 'call', reason: 'collusion flat trap' };
    }
    if (flatValue) return { type: 'call', reason: 'flat strong' };
    if (!c.isRookie && callOK && style.aggression > 1.35 && effBB >= 30 && rng() < (style.aggression - 1.2) * 0.55) {
      const target = lastRaiseTo * (ipVsRaiser ? 3 : 3.9) + callers * lastRaiseTo;
      if (target < (view.stack + view.bet) * 0.4) return raiseTo(c, target, '3-bet (maniac)');
    }
    if (callOK) return { type: 'call', reason: `call ev ${(evCall / unit).toFixed(2)}bb` };
    return { type: 'fold', reason: `fold ev ${(evCall / unit).toFixed(2)}bb` };
  }

  if (nRaises === 2) {
    const widthFactor = Math.sqrt(clamp(raiserWidth / 0.06, 0.6, 3.5));
    const light3 = apex ? clamp(raiserT.threeBet / .07, .55, 2.5) : 1;
    const v4 = clamp(0.022 * style.fourBet * widthFactor * Math.sqrt(light3) * (1 - 0.35 * deepF), 0.008, 0.09);
    const isValue = rng() < smoothStep(v4 - def, 0.004);
    const polar4 = apex ? light3 * Math.pow(raiserT.foldTo4Bet / .47, 2) : 1;
    const bluffP = c.isRookie ? 0 : (BLUFF_4BET.has(cls) && effBB >= 55 && (!callOK || apex && polar4 > 1.4) ? clamp(0.13 * style.fourBet * style.bluff3 * (raiserWidth > 0.1 ? 1.6 : 1) * polar4, 0, 0.62) : 0);
    const trapCall = isValue && rng() < style.trap * 0.6 && c.effective > unit * 60;
    if ((isValue && !trapCall) || rng() < bluffP) {
      const target = lastRaiseTo * (ipVsRaiser ? 2.25 + 0.2 * df : 2.6 + 0.3 * df);
      const fourBetCommit = c.isLowTier ? 0.78 : 0.38;
      const fourBetShortBB = c.isLowTier ? 8 : 45;
      if (target >= (view.stack + view.bet) * fourBetCommit || effBB <= fourBetShortBB || target >= legal.maxRaiseTo * 0.9) {
        const satSafe = !!(c.icm?.isSatellite && c.icm?.safeStack);
        if (!c.earlyNoShove && !satSafe && (!c.isRookie || isValue)) return allIn(c, isValue ? '4-bet jam' : '4-bet jam light');
        const capped = Math.floor((legal.maxRaiseTo * 0.82) / unit) * unit;
        if (capped >= legal.minRaiseTo && capped < legal.maxRaiseTo) return raiseTo(c, capped, isValue ? '4-bet value' : '4-bet bluff');
        return (trapCall || callOK || isValue) ? { type: 'call', reason: 'call 3-bet (no early jam)' } : { type: 'fold', reason: 'fold to 3-bet (no early jam)' };
      }
      return raiseTo(c, target, isValue ? '4-bet value' : '4-bet bluff');
    }
    if (trapCall || callOK) return { type: 'call', reason: trapCall ? 'trap call 3-bet' : `call 3-bet ev ${(evCall / unit).toFixed(2)}bb` };
    return { type: 'fold', reason: 'fold to 3-bet' };
  }

  // 4-bet and beyond
  const required = apex && priceBranches ? eqAll - evCall / potAfterCall : toCall / (pot + toCall) + icmCallPenalty(c, toCall >= view.stack * 0.65);
  const fiveBetThresh = c.isRookie ? 0.64 : 0.56 + 0.07 * deepF;
  const fiveBetDef = c.isRookie ? 0.008 : 0.012 * Math.sqrt(clamp(raiserWidth / 0.03, 0.5, 4)) * (1 - 0.6 * deepF);
  if (eqRaiser > fiveBetThresh || def < fiveBetDef) {
    const fiveBet = lastRaiseTo * 2.2;
    const commit5 = c.isLowTier ? 0.78 : 0.4;
    if ((deepF > 0.3 || c.isLowTier) && fiveBet < (view.stack + view.bet) * commit5 && fiveBet < legal.maxRaiseTo * 0.9) {
      return raiseTo(c, fiveBet, '5-bet (not all-in)');
    }
    if (!c.earlyNoShove && !c.icm?.safeStack) return allIn(c, '5-bet jam');
    return { type: 'call', reason: 'call 4-bet (early no jam)' };
  }
  if (eqAll * (allInCall ? 1 : 0.95) > required + 0.02 + (info.pair || info.suited ? 0 : 0.03 * deepF)) return { type: 'call', reason: 'call 4-bet' };
  return { type: 'fold', reason: 'fold to 4-bet' };
}

function sumWeights(W) { let s = 0; for (let k = 0; k < COMBOS; k++) s += W[k]; return s; }

export function depthShift(info, depth) {
  const deep = clamp((depth - 120) / 250, 0, 1), shallow = clamp((50 - depth) / 30, 0, 1);
  const spec = (info.pair && info.hi <= 7) || (info.suited && (info.hi - info.lo <= 2 || info.hi === 12));
  const offWeak = !info.pair && !info.suited && info.lo < 8;
  return deep * (spec ? 0.035 : offWeak ? -0.03 : 0) + shallow * (spec ? -0.03 : !info.suited && info.lo >= 8 ? 0.02 : 0);
}

// ================================================================ ELITE SOLVER HELPERS
/** Precompute per-card mass of two disjoint ranges in O(1326) for instant blocker/unblocker lookup. */
function cardMasses(table, Wpos, Wneg) {
  const pos = new Float64Array(52), neg = new Float64Array(52);
  let posTot = 0, negTot = 0;
  for (let k = 0; k < COMBOS; k++) {
    if (!table.live[k]) continue;
    const wp = Wpos[k], wn = Wneg[k];
    if (wp > 0) { const a = COMBO_A[k], b = COMBO_B[k]; pos[a] += wp; pos[b] += wp; posTot += wp; }
    if (wn > 0) { const a = COMBO_A[k], b = COMBO_B[k]; neg[a] += wn; neg[b] += wn; negTot += wn; }
  }
  return { pos, neg, Wpos, Wneg, posTot: Math.max(1e-9, posTot), negTot: Math.max(1e-9, negTot) };
}

/** Combinatorial blocker delta for combo k: >0 means blocks target value & unblocks air/folds. */
function comboBlockerDelta(cm, k) {
  const a = COMBO_A[k], b = COMBO_B[k];
  const blockPos = (cm.pos[a] + cm.pos[b] - cm.Wpos[k]) / cm.posTot;
  const blockNeg = (cm.neg[a] + cm.neg[b] - cm.Wneg[k]) / cm.negTot;
  return blockPos - blockNeg;
}

/** Detect if opponent's postflop line looks capped (never raised, checked back closing a prior street, or passive calls). */
function isOpponentCapped(view, oppSeat) {
  const post = view.history.filter(h => ['flop', 'turn', 'river'].includes(h.street));
  const lastRaise = post.findLastIndex(h => h.seat === oppSeat && h.type === 'raise');
  const postAll = post.slice(lastRaise + 1);
  const postOpp = postAll.filter(h => h.seat === oppSeat);
  if (!postOpp.length) return false;
  let closedStreetByCheck = false;
  for (const st of ['flop', 'turn']) {
    if (st === view.street) break;
    const stActs = postAll.filter(h => h.street === st && ['check', 'call', 'raise', 'fold'].includes(h.type));
    if (stActs.at(-1)?.seat === oppSeat && stActs.at(-1)?.type === 'check') closedStreetByCheck = true;
  }
  const passiveCalls = postOpp.filter(h => h.type === 'call').length;
  return passiveCalls >= 2 || closedStreetByCheck;
}

/** Compare top-12% nut-hand share of hero's public range vs opponent's range. */
function rangeAdvantages(table, Wself, Wopp) {
  let sTot = 0, sNut = 0, oTot = 0, oNut = 0, sEq = 0, oEq = 0;
  for (let k = 0; k < COMBOS; k++) {
    if (!table.live[k]) continue;
    const nut = table.hsNow[k] >= 0.88;
    if (Wself[k] > 0) { sTot += Wself[k]; sEq += Wself[k] * table.ehs[k]; if (nut) sNut += Wself[k]; }
    if (Wopp[k] > 0) { oTot += Wopp[k]; oEq += Wopp[k] * table.ehs[k]; if (nut) oNut += Wopp[k]; }
  }
  const sr = sNut / Math.max(1e-9, sTot), or = oNut / Math.max(1e-9, oTot);
  return { nuts: sr / Math.max(0.02, or), equity: sEq / Math.max(1e-9, sTot) - oEq / Math.max(1e-9, oTot) };
}

/** Geometric bet fraction to put stacks in evenly across remaining streets. */
function geometricFraction(spr, streetsLeft) {
  if (spr <= 0.6) return spr;
  return clamp((Math.pow(1 + 2 * spr, 1 / Math.max(1, streetsLeft)) - 1) / 2, 0.5, 2.0);
}

// ================================================================ POSTFLOP
function postflopDecision(c) {
  const { view, opponents } = c;
  const table = getBoardTable(view.board);
  c.table = table;
  if (c.effRank >= 4) return astralPostflop(c, table);
  if (view.tableLevel === 'rookie' && !view.difficultyTier) return casualPostflop(c, table);
  if (c.legal.toCall > 0 && c.toCall >= view.stack) return commitDecision(c, table, 'all-in call');
  if (opponents.length === 1) return headsUp(c, table, opponents[0]);
  return multiway(c, table);
}

const potentialOf = (table, k) => Math.max(0, table.ehs[k] - table.hsNow[k]);

function holeMakesHand(c, table) {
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
    if (opts.aggressor && (texture.dry || texture.paired || texture.monotone)) menu = [[0.33, 0.72 + style.small * 0.25], [0.66, 0.23], [1.1, style.overbet * 0.15]];
    else if (opts.aggressor) menu = [[0.33, 0.25 + style.small * 0.3], [0.66, 0.55], [1.0, 0.15 + style.overbet * 0.3]];
    else menu = [[0.5, 0.5], [0.75, 0.5]];
  } else if (street === 'turn') {
    const geo = geometricFraction(spr, 2);
    const overW = 0.12 + style.overbet * 0.6 + 0.12 * clamp((spr - 4) / 6, 0, 1) + (opts.punishCap ? style.cappedPunish * 0.75 : 0);
    menu = [[0.5, 0.22 + style.small * 0.25], [0.72, 0.48], [opts.punishCap && geo > 1.05 ? geo : 1.28, overW]];
  } else {
    const overSize = opts.punishCap ? clamp(Math.min(spr, 1.55), 1.2, 1.85) : 1.3;
    const overW = 0.12 + style.overbet * 0.75 + 0.14 * clamp((spr - 3) / 6, 0, 1) + (opts.punishCap ? style.cappedPunish * 0.9 : 0);
    menu = [[0.33, 0.08 + style.small * 0.28], [0.55, 0.22], [0.75, 0.42], [overSize, overW]];
  }
  if (spr <= 1.4) {
    if (c.earlyNoShove) {
      menu = [[Math.min(0.65, Math.max(0.25, spr * 0.5)), 1]];
    } else if (c.isLowTier && spr > 0.55 && (opts.strength ?? 0) < 0.85) {
      menu = [[Math.min(0.65, spr * 0.65), 1]];
    } else {
      menu = [[spr, 1]];
    }
  }
  if (c.earlyNoShove || (c.isRookie && !(opts.strength >= 0.85 && street !== 'flop'))) {
    menu = menu.map(([s, w]) => [Math.min(0.65, s), w]);
  }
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

function continueRange(c, table, oppSeat, W, s) {
  const t = c.t(oppSeat);
  const ctx = { street: c.view.street, facingBet: true, size: s, players: 2, raisesThisStreet: 1 };
  const call = postflopLikelihood('call', ctx, t, table, W), raise = postflopLikelihood('raise', ctx, t, table, W);
  const out = new Float64Array(COMBOS);
  for (let k = 0; k < COMBOS; k++) out[k] = W[k] * clamp(call[k] + raise[k] - 0.05, 0, 1);
  return out;
}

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
  const Wopp = c.oppRange(opp.seat);
  const Wself = tracker.weights[me];
  const eqAll = equityVsRange(table, Wopp);
  const noise = (rng() - 0.5) * 2 * style.noise;
  const strengthBoost = (style.overvalue && topPairOrBetter(c, table) ? style.overvalue : 0);
  const myEq = clamp(eqAll[combo] + noise + strengthBoost, 0, 1);
  const spr = c.effective / Math.max(1, view.pot);
  const ag = aggressorInfo(c);
  const oppT = c.t(opp.seat);
  const oppCapped = style.cappedPunish > 0.25 && isOpponentCapped(view, opp.seat);
  const nutAdv = style.cappedPunish > 0.25 ? rangeAdvantages(table, Wself, Wopp).nuts : 1;
  const punishCap = oppCapped && nutAdv >= 1.15 && spr >= 1.6;

  // ------------------------------------------------ not facing a bet
  if (c.legal.toCall === 0) {
    if (!c.legal.canRaise || opp.allIn) return { type: 'check', reason: 'nothing to bet into' };
    const size = chooseSize(c, table, { aggressor: ag.aggressor, strength: myEq, punishCap });
    const Wcont = continueRange(c, table, opp.seat, Wopp, size);
    const eqCont = equityVsRange(table, Wcont);
    const deepControl = !c.inPosition && street !== 'flop' ? 0.02 * clamp((spr - 6) / 10, 0, 1) : 0;
    const theta = (street === 'river' ? 0.53 : street === 'turn' ? 0.5 : 0.47) + (c.inPosition ? 0 : 0.015) + deepControl - style.thin - (style.aggression - 1) * 0.04 - (c.view.squid?.need || 0) * 0.03;
    let total = 0, valueMass = 0;
    for (let k = 0; k < COMBOS; k++) {
      const w = Wself[k];
      if (!(w > 0) || !table.live[k]) continue;
      total += w;
      if (eqCont[k] >= theta && eqAll[k] >= 0.5) valueMass += w;
    }
    let oppMass = 0, contMass = 0;
    for (let k = 0; k < COMBOS; k++) if (table.live[k] && Wopp[k] > 0) { oppMass += Wopp[k]; contMass += Wcont[k]; }
    const foldRate = oppMass > 0 ? 1 - contMass / oppMass : 0.4;
    const breakEven = size / (1 + size);
    const foldEdge = clamp(1 + (foldRate - breakEven) * (street === 'river' ? 5 : 3), street === 'river' ? 0 : 0.25, 2.2);

    // Live Hero leak exploit: stab aggressively when Hero checks turn after flop c-bet, or over-folds to overbets.
    let leakBluffBoost = 1;
    if (style.tellExploit > 0.3) {
      if (street === 'turn' && ag.prevChecked && c.inPosition && oppT.turnGiveUp > 0.5) {
        leakBluffBoost *= 1 + (oppT.turnGiveUp - 0.45) * 1.4 * style.tellExploit;
      }
      if (size >= 1.0 && oppT.foldToOverbet > 0.58) {
        leakBluffBoost *= 1 + (oppT.foldToOverbet - 0.52) * 1.5 * style.tellExploit;
      }
      if (punishCap) leakBluffBoost *= 1 + 0.35 * style.cappedPunish;
    }

    const rho = bluffRatio(street, size) * style.bluff * foldEdge * leakBluffBoost * (ag.aggressor || ag.prevChecked ? 1 : 0.7);
    let bluffMass = valueMass * rho / Math.max(0.2, 1 - Math.min(0.8, rho));
    bluffMass = Math.min(bluffMass, total * 0.55 * Math.min(1.45, style.aggression));
    if (c.earlyNoShove) bluffMass *= 0.35;

    // Exact combinatorial river blocker/unblocker table (O(1326)) for Elite/Genius pros
    let riverCM = null;
    if (street === 'river' && style.blockerSkill > 0.25) {
      const Wfold = new Float64Array(COMBOS);
      for (let k = 0; k < COMBOS; k++) if (table.live[k]) Wfold[k] = Math.max(0, Wopp[k] - Wcont[k]);
      riverCM = cardMasses(table, Wcont, Wfold);
    }

    const scoreOf = k => {
      const showdown = eqAll[k], draw = potentialOf(table, k);
      let blocker = table.nutBlock >= 0 && (COMBO_A[k] === table.nutBlock || COMBO_B[k] === table.nutBlock) ? 0.3 : 0;
      if (riverCM) {
        const delta = comboBlockerDelta(riverCM, k);
        blocker += clamp(delta * 5.2, -0.25, 0.75) * style.blockerSkill;
      }
      if (street === 'river') return showdown < 0.28 ? Math.max(0, 0.55 * (1 - showdown) + blocker) : 0;
      if (showdown >= 0.42 && draw < 0.08) return 0;
      return Math.max(0, draw * 2.6 + blocker * 0.5 + (1 - showdown) * 0.3 - Math.max(0, showdown - 0.3) * 1.2);
    };

    const myValue = eqCont[combo] + noise >= theta && myEq >= 0.5;
    if (myValue) {
      const nutty = myEq > 0.85;
      let trap = style.trap * (nutty ? 1 : 0.35) * (table.texture.dry ? 1.3 : 0.6);
      if (street === 'river' && (c.inPosition || ag.prevChecked && !nutty)) trap = 0;
      if (!c.inPosition && street === 'river') trap *= clamp(oppT.postAggMult, 0.4, 1.8);
      if (spr < 1.2) trap *= 0.3;
      if (rng() >= trap) return raiseTo(c, betAmount(c, size), `value ${size.toFixed(2)} eqC ${eqCont[combo].toFixed(2)}`);
      return { type: 'check', reason: 'trap' };
    }
    if (bluffMass > 0) {
      const myScore = scoreOf(combo);
      if (myScore > 0) {
        let weighted = 0;
        for (let k = 0; k < COMBOS; k++) {
          const w = Wself[k];
          if (!(w > 0) || !table.live[k] || (eqCont[k] >= theta && eqAll[k] >= 0.5)) continue;
          weighted += w * scoreOf(k);
        }
        const p = weighted > 0 ? Math.min(0.92, bluffMass / weighted * myScore) : 0;
        if (rng() < p) return raiseTo(c, betAmount(c, size), `${riverCM ? 'blocker-' : ''}bluff ${size.toFixed(2)} p ${p.toFixed(2)} fold ${foldRate.toFixed(2)}`);
      }
    }
    return { type: 'check', reason: `check eq ${myEq.toFixed(2)}` };
  }

  // ------------------------------------------------ facing a bet / raise
  const toCall = c.toCall;
  const faced = view.currentBet - Math.max(0, ...view.players.filter(p => p.seat !== opp.seat).map(p => p.bet).filter(b => b < view.currentBet));
  const s = faced / Math.max(1, view.pot - faced);
  const odds = toCall / (view.pot + toCall + c.bonus * 0.5) + icmCallPenalty(c, toCall >= view.stack * (c.icm?.isSatellite ? 0.4 : 0.55));
  const raisesThisStreet = streetHistory(view).filter(h => h.type === 'raise').length;
  const Rbase = street === 'river' ? 1 : c.inPosition ? 0.97 : 0.9;
  const R = k => {
    if (street === 'river') return 1;
    const pot2 = potentialOf(table, k);
    let r = Rbase;
    if (pot2 > 0.08 && spr > 2.5) r += 0.04 + 0.05 * clamp((spr - 2.5) / 6, 0, 1) + style.drawChase * 0.12;
    if (pot2 < 0.03 && eqAll[k] < 0.6 && spr > 3 && !c.inPosition) r -= 0.03 + 0.04 * clamp((spr - 3) / 8, 0, 1);
    return r;
  };

  // Hero-call blocker bonus & sizing-tell counter for Elite/Genius pros
  let heroCallShift = 0;
  if (street === 'river' && style.blockerSkill > 0.3 && myEq > 0.18 && myEq < 0.72) {
    const myScore = table.nowScore[combo];
    const Wval = new Float64Array(COMBOS), Wblf = new Float64Array(COMBOS);
    for (let k = 0; k < COMBOS; k++) {
      if (!table.live[k] || !(Wopp[k] > 0)) continue;
      if (table.nowScore[k] > myScore) Wval[k] = Wopp[k];
      else if (table.nowScore[k] < myScore) Wblf[k] = Wopp[k];
    }
    const callCM = cardMasses(table, Wval, Wblf);
    heroCallShift += clamp(comboBlockerDelta(callCM, combo) * 0.32, -0.05, 0.075) * style.blockerSkill;
  }
  // Range-versus-hand on the river (Loeliger's habit: the card, not just the combo): if the river card lands in a
  // larger share of the bettor's range than ours, his value range just grew and marginal bluff-catchers get worse;
  // if it is a blank for him and a card we have more of, thin calls are worth a touch more. Genius-tier only.
  if (street === 'river' && style.blockerSkill > 0.5 && myEq > 0.15 && myEq < 0.78) {
    const rc = rankOf(view.board[view.board.length - 1]);
    let ours = 0, oursAll = 0, theirs = 0, theirsAll = 0;
    for (let k = 0; k < COMBOS; k++) {
      if (!table.live[k]) continue;
      const has = rankOf(COMBO_A[k]) === rc || rankOf(COMBO_B[k]) === rc;
      if (Wself[k] > 0) { oursAll += Wself[k]; if (has) ours += Wself[k]; }
      if (Wopp[k] > 0) { theirsAll += Wopp[k]; if (has) theirs += Wopp[k]; }
    }
    const help = theirs / Math.max(1e-9, theirsAll) - ours / Math.max(1e-9, oursAll);
    heroCallShift -= clamp(help * 0.26, -0.045, 0.05) * style.blockerSkill;
  }
  if (style.tellExploit > 0.3 && oppT.bigSamples >= 3) {
    // If opponent's big bets are heavily value-skewed, respect big bets and punish weak small bets.
    if (s >= 0.85 && oppT.bigValueRate > 0.78) heroCallShift -= (oppT.bigValueRate - 0.72) * 0.18 * style.tellExploit;
  }
  // Float flop wider IP against opponents who c-bet flop and give up turn
  const floatExploit = style.tellExploit > 0.3 && c.inPosition && street === 'flop' && oppT.turnGiveUp > 0.52
    ? (oppT.turnGiveUp - 0.45) * 0.08 * style.tellExploit : 0;

  const credit = style.sticky * 0.07 * (s < 1.2 ? 1 : 0.6) - style.foldBig * (0.03 + Math.max(0, s - 0.5) * 0.12)
    + (style.float && c.inPosition && street === 'flop' ? style.float * 0.04 : 0)
    + floatExploit + heroCallShift + (c.view.squid?.need || 0) * 0.04;

  const Wcr = continueVsRaise(c, table, opp.seat, Wopp);
  const eqVsRaiseCall = equityVsRange(table, Wcr);
  const raiseTheta = (street === 'river' ? 0.6 : street === 'turn' ? 0.58 : 0.56) + raisesThisStreet * 0.05 - (style.raise - 1) * 0.03;

  let total = 0, evMass = 0;
  const contOK = new Uint8Array(COMBOS);
  for (let k = 0; k < COMBOS; k++) {
    const w = Wself[k];
    if (!(w > 0) || !table.live[k]) continue;
    total += w;
    if (eqAll[k] * R(k) + credit >= odds) { contOK[k] = 1; evMass += w; }
  }
  const mdf = 1 / (1 + s);
  const credibility = clamp(Math.pow(oppT.bluffiness, 0.5 + 0.7 * oppT.evidence), 0.08, 1.15);
  const floor = mdf * style.discipline * credibility * (street === 'river' ? 1 : 0.85) * (raisesThisStreet > 1 ? 0.7 : 1) * clamp(1.4 - s * 0.3, 0.45, 1);
  let floorCut = -1;
  if (floor > evMass / Math.max(1e-9, total) && style.discipline > 0.05) {
    const order = [];
    for (let k = 0; k < COMBOS; k++) if (Wself[k] > 0 && table.live[k]) order.push(k);
    order.sort((a, b) => eqAll[b] - eqAll[a]);
    let cum = 0;
    for (const k of order) { cum += Wself[k]; floorCut = eqAll[k]; if (cum >= floor * total) break; }
  }
  const myCont = myEq * R(combo) + credit >= odds || (floorCut >= 0 && eqAll[combo] >= floorCut);

  // value raise (including OOP check-raise protection)
  const myRaiseEq = eqVsRaiseCall[combo] + noise + strengthBoost;
  if (c.legal.canRaise && myRaiseEq >= raiseTheta && myEq >= 0.55) {
    const slow = style.trap * (myEq > 0.9 ? 0.8 : 0.3) * (street === 'river' ? 0.2 : table.texture.dry ? 1 : 0.4) * (style.checkRaiseProt > 0.5 && !c.inPosition ? 0.65 : 1);
    if (rng() >= slow) return raiseAmount(c, `value raise eqR ${myRaiseEq.toFixed(2)}`);
    return { type: 'call', reason: 'slowplay call' };
  }

  // semi-bluff / OOP check-raise protection / blocker river raise-bluff
  if (c.legal.canRaise && raisesThisStreet <= 1 && spr > 1.2) {
    const pot2 = potentialOf(table, combo);
    let p = 0;
    if (street !== 'river' && pot2 > 0.12) {
      const xrBoost = !c.inPosition && style.checkRaiseProt > 0.3 && (table.texture.wet || table.texture.connected || table.texture.paired) ? 1 + style.checkRaiseProt * 0.75 : 1;
      p = 0.18 * style.raise * style.bluff * exploitFold(c, opp.seat) * xrBoost * (pot2 > 0.2 ? 1.4 : 1) * (street === 'turn' ? 0.7 : 1);
    } else if (street === 'river' && !myCont && myEq < 0.14 && ((table.nutBlock >= 0 && c.hole.includes(table.nutBlock)) || (style.blockerSkill > 0.7 && heroCallShift > 0.025))) {
      p = (0.08 + style.blockerSkill * 0.08) * style.raise * style.bluff * exploitFold(c, opp.seat);
    } else if (street === 'flop' && !myCont && (style.raise > 1.2 || (!c.inPosition && style.checkRaiseProt > 0.65)) && s < 0.5) {
      p = (0.05 * style.raise + (!c.inPosition ? style.checkRaiseProt * 0.06 : 0)) * exploitFold(c, opp.seat);
    }
    if (rng() < clamp(p * (c.earlyNoShove ? 0.35 : 1), 0, 0.62)) return raiseAmount(c, !c.inPosition ? 'check-raise bluff' : 'raise as bluff');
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
  const monsterPost = view.street !== 'flop' && c.table && holeMakesHand(c, c.table).category >= 2;
  const factor = c.isRookie && !monsterPost ? Math.min(0.65, street === 'river' ? 0.65 : 0.6) : (street === 'river' ? 0.75 : 0.6);
  const target = view.currentBet + (view.pot + c.toCall) * factor;
  const commitThreshold = c.isLowTier ? 0.78 : 0.45;
  if (target >= (view.stack + view.bet) * commitThreshold || target >= c.legal.maxRaiseTo * 0.9) {
    if (!c.earlyNoShove && (!c.isRookie || monsterPost || (c.table && topPairOrBetter(c, c.table)))) {
      return allIn(c, reason + ' (jam)');
    }
    const capped = Math.floor((c.legal.maxRaiseTo * 0.78) / c.unit) * c.unit;
    if (capped >= c.legal.minRaiseTo && capped < c.legal.maxRaiseTo) return raiseTo(c, capped, reason);
    return { type: c.legal.canCheck ? 'check' : 'call', reason: reason + ' (capped)' };
  }
  return raiseTo(c, target, reason);
}

// ---------------------------------------------------------------- multiway
function multiway(c, table) {
  const { view, style, rng, combo, opponents } = c;
  const ranges = opponents.map(p => c.oppRange(p.seat));
  const eqM = clamp(equityVsRanges(table, combo, ranges) + (rng() - 0.5) * 2 * style.noise + (style.overvalue && topPairOrBetter(c, table) ? style.overvalue * 0.6 : 0), 0, 1);
  const n = opponents.length + 1;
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
    const earlyScale = c.earlyNoShove ? 0.35 : 1;
    const semi = view.street !== 'river' && potential > 0.14 && rng() < 0.3 * style.aggression * style.bluff * earlyScale * (ag.aggressor ? 1.3 : 0.8);
    const cbet = ag.aggressor && view.street === 'flop' && table.texture.dry && n === 3 && rng() < 0.22 * style.bluff * style.aggression * earlyScale;
    if (semi || cbet) return raiseTo(c, betAmount(c, chooseSize(c, table, { multiway: true })), semi ? 'mw semi-bluff' : 'mw c-bet');
    return { type: 'check', reason: `mw check ${eqM.toFixed(2)}` };
  }
  const odds = c.toCall / (view.pot + c.toCall + c.bonus * 0.5) + icmCallPenalty(c, c.toCall >= view.stack * (c.icm?.isSatellite ? 0.4 : 0.55));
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
  const { view, combo, opponents, style, rng } = c;
  const ranges = opponents.map(p => c.oppRange(p.seat));
  const eq = equityVsRanges(table, combo, ranges) + (rng() - 0.5) * 2 * style.noise;
  const odds = c.toCall / (view.pot + c.toCall + c.bonus * 0.6) + icmCallPenalty(c, true);
  const edge = eq + style.sticky * 0.04 - style.foldBig * 0.03 + (view.squid?.need || 0) * 0.05 - odds;
  return edge >= (style.discipline > 0.6 ? 0 : -0.015) ? { type: 'call', reason: `${reason} eq ${eq.toFixed(2)} odds ${odds.toFixed(2)}` } : { type: 'fold', reason: `${reason} fold eq ${eq.toFixed(2)} odds ${odds.toFixed(2)}` };
}

// Free rookie opponents read their made hand and the price. Draw chasers pay too much
// for the next card, nits surrender marginal pairs and passive players miss thin value.
function casualPostflop(c, table) {
  const s = c.style, strength = table.hsNow[c.combo] + (c.rng() - .5) * 2 * s.noise;
  const draw = potentialOf(table, c.combo), river = c.view.street === 'river';
  const price = c.toCall / Math.max(1, c.view.pot + c.toCall);
  const crowd = Math.min(.13, (c.opponents.length - 1) * .035);
  if (c.toCall) {
    if (c.legal.canRaise && strength > .94 + crowd * .3 && c.rng() < s.raise * .50) return raiseAmount(c, 'raise strong hand');
    const credit = s.sticky * .20 + draw * (river ? 0 : 1 + s.drawChase);
    if (strength + credit > .25 + price * .98 + crowd + s.foldBig * price) return { type: 'call', reason: 'call with showdown or draw' };
    return { type: 'fold', reason: 'give up' };
  }
  const value = strength > .75 + crowd - s.thin;
  const stab = (draw > .10 ? .26 : .08) * s.bluff;
  if (c.legal.canRaise && c.rng() < (value ? s.aggression * (1 - s.trap) : stab)) {
    return raiseTo(c, betAmount(c, value && strength > .9 ? .60 : .33), value ? 'value bet' : 'small stab');
  }
  return { type: 'check', reason: 'check' };
}

// Per holding: probability mass, showdown share (half a tie), outright wins, draw
// potential, then mass/share and continuing mass/share for three next-card outcomes. One pass through
// cached runout scores serves every sizing and every opponent at this decision.
const MASS = 0, SHARE = 1, WIN = 2, DRAW = 3, FUTURE = 4, GROUP = 4, STRIDE = FUTURE + 3 * GROUP, BINS = 64;
const matchups = new WeakMap();
function handOutcomes(c, table) {
  let hands = matchups.get(table);
  if (!hands) matchups.set(table, hands = new Map());
  if (hands.has(c.combo)) return hands.get(c.combo);
  const out = new Float32Array(COMBOS * STRIDE), a = c.hole[0], b = c.hole[1];
  const board = c.view.board, category = table.nowScore[c.combo] >> 20;
  const groups = new Int8Array(52).fill(-1);
  for (let r = 0; r < table.scores.length; r++) {
    const scores = table.scores[r], hero = scores[c.combo];
    if (hero < 0) continue;
    const next = table.runouts[r][0];
    let group = 0;
    if (next !== undefined) {
      if (groups[next] < 0) {
        const nextBoard = [...board, next], made = scoreCards([...nextBoard, a, b]) >> 20;
        const improves = made > category && made > (scoreCards(nextBoard) >> 20);
        const scare = rankOf(next) > table.texture.high || board.filter(x => (x / 13 | 0) === (next / 13 | 0)).length >= 2;
        groups[next] = improves ? 2 : scare ? 1 : 0;
      }
      group = groups[next];
    }
    const order = table.orders[r];
    let tieEnd = 0, strong = 0;
    for (let n = 0; n < order.length; n++) {
      const k = order[n];
      if (board.length === 4 && n === tieEnd) {
        tieEnd = n + 1;
        while (tieEnd < order.length && scores[order[tieEnd]] === scores[k]) tieEnd++;
        strong = ramp(((n + tieEnd) / (2 * order.length) - .50) / .40);
      }
      if (COMBO_A[k] === a || COMBO_A[k] === b || COMBO_B[k] === a || COMBO_B[k] === b) continue;
      const i = k * STRIDE, win = hero > scores[k] ? 1 : 0, share = win || (hero === scores[k] ? .5 : 0);
      out[i]++; out[i + SHARE] += share; out[i + WIN] += win;
      const g = i + FUTURE + GROUP * group;
      out[g]++; out[g + 1] += share; out[g + 2] += strong; out[g + 3] += strong * share;
    }
  }
  for (const k of table.nowOrder) {
    const i = k * STRIDE, n = out[i];
    if (!n) continue;
    for (let j = 0; j < STRIDE; j++) out[i + j] /= n;
    out[i + DRAW] = potentialOf(table, k);
  }
  if (hands.size >= 12) hands.delete(hands.keys().next().value);
  hands.set(c.combo, out);
  return out;
}

function riverBettingRange(c, table, p, W, t) {
  if (!c.toCall || p.bet !== c.view.currentBet) return W;
  const read = c.view.reads?.[p.seat] || {};
  const bet = c.view.history.findLast(h => h.street === 'river' && h.type === 'raise' && h.seat === p.seat);
  if (!bet) return W;
  const size = (bet.amount - (bet.toCall || 0)) / Math.max(1, bet.pot - bet.amount + (bet.toCall || 0));
  const big = size >= .85, barrel = c.view.history.some(h => h.street === 'turn' && h.seat === p.seat && h.type === 'raise');
  const weak = read.riverWeakShows || 0, value = read.riverValueShows || 0;
  if (!weak && !value && !(big && t.bigSamples)) return W;
  // Same categories and denominators as the showdown counters. A sizing bucket
  // borrows from the overall read until enough bets of that size have been shown.
  const population = clamp(size / (1 + 2 * size) * (barrel ? .62 : .80), .045, .33);
  const aggregate = (weak + population * 10) / (weak + value + 10);
  const target = big ? ((read.bigBetWeak || 0) + 8 * aggregate) / (t.bigSamples + 8) : aggregate;
  let air = 0, made = 0;
  for (const k of table.nowOrder) {
    if (table.hsNow[k] < .50) air += W[k];
    if (table.hsNow[k] >= .75) made += W[k];
  }
  if (!air || !made) return W;
  const confidence = (weak + value + t.bigSamples) / (weak + value + t.bigSamples + 10);
  const oddsRatio = Math.pow(clamp(target * made / ((1 - target) * air), .10, 3.5), confidence);
  const adjusted = new Float64Array(W);
  const missed = missedDraws(table, c.view.board);
  for (const k of table.nowOrder) {
    if (table.hsNow[k] < .50) adjusted[k] *= oddsRatio;
    // A third barrel with a bricked private draw tells a more credible story
    // than a line with neither a made hand nor a draw on the turn.
    if (barrel && table.hsNow[k] < .68 && !missed[k]) adjusted[k] *= .78;
  }
  return adjusted;
}

function opponentModel(c, table, p, outcomes, ag) {
  const t = c.t(p.seat), original = c.oppRange(p.seat);
  const W = c.view.street === 'river' ? riverBettingRange(c, table, p, original, t) : original;
  const q = percentilesInRange(table, W);
  const bins = new Float64Array(BINS * STRIDE), full = new Float64Array(STRIDE);
  const river = c.view.street === 'river', apex = c.effRank === 5;
  const missed = river && apex ? missedDraws(table, c.view.board) : null;
  const value = missed && new Float64Array(COMBOS), bluffs = missed && new Float64Array(COMBOS);
  const myScore = table.nowScore[c.combo];
  for (const k of table.ehsOrder) {
    const w = W[k];
    if (!w) continue;
    if (missed) {
      if (table.nowScore[k] > myScore && ((table.nowScore[k] >> 20) >= 2 || q[k] > .80)) value[k] = w;
      if (table.nowScore[k] < myScore) bluffs[k] = w * missed[k];
    }
    const i = k * STRIDE;
    if (!outcomes[i]) continue;
    const strength = .84 * q[k] + .16 * table.ehs[k];
    const bin = Math.min(BINS - 1, Math.floor(strength * BINS)) * STRIDE;
    for (let j = 0; j < STRIDE; j++) bins[bin + j] += w * outcomes[i + j];
  }
  for (let i = 0; i < bins.length; i += STRIDE) for (let j = 0; j < STRIDE; j++) full[j] += bins[i + j];
  const total = Math.max(1e-15, full[MASS]);
  for (let i = 0; i < bins.length; i++) bins[i] /= total;
  for (let j = 0; j < STRIDE; j++) full[j] /= total;
  const removal = missed ? comboBlockerDelta(cardMasses(table, value, bluffs), c.combo) : 0;
  const capped = isOpponentCapped(c.view, p.seat);
  const advantage = rangeAdvantages(table, c.tracker.weights[c.me], W);
  const turn = c.view.street === 'turn', pfr = ag.preflopAggressor;
  const checkedToUs = c.view.history.some(h => h.street === c.view.street && h.seat === p.seat && h.type === 'check');
  return {
    p, t, bins, full, removal, capped, advantage,
    dryCbet: c.view.street === 'flop' && pfr === c.me && table.texture.high >= 11 && table.texture.dry && advantage.equity > -.06,
    wetOop: !c.inPosition && table.texture.high <= 9 && table.texture.wet >= .20,
    probe: turn && ag.prevChecked && pfr === p.seat,
    delayed: turn && ag.prevChecked && pfr === c.me,
    giveUp: turn && checkedToUs && ag.opponentAggressor === p.seat,
    leadsIntoBarrel: turn && !c.inPosition && ag.opponentAggressor === p.seat && advantage.nuts < 1.25,
  };
}

const ramp = x => clamp(x, 0, 1);
const fixedCall = m => ({ fold: 0, call: m.full, raise: null });

/** Integrate fold/call/reraise likelihoods against the same card-removed posterior. */
function responses(c, m, size, canReraise, stab = false, keepCallBins = false) {
  const t = m.t, apex = c.effRank === 5, river = c.view.street === 'river';
  const call = new Float64Array(STRIDE), raise = new Float64Array(STRIDE);
  const stabBins = stab ? new Float64Array(m.bins.length) : null;
  const callBins = keepCallBins ? new Float64Array(m.bins.length) : null;
  const typical = clamp(.40 + .80 * (t.foldToBet - .45), .06, .90);
  const foldOdds = size * 1.5 * typical / (1 - typical);
  const predictiveFold = apex ? responseFoldRate(size, t) : foldOdds / (1 + foldOdds);
  const streetRead = apex ? t[c.view.street + 'Fold'] - t.foldToBet : 0;
  const pressure = streetRead + (m.dryCbet && size < .5 ? .085 : 0) + (m.probe && m.capped ? .14 : m.delayed ? .075 : 0)
    - (m.leadsIntoBarrel && !c.toCall ? .085 : 0)
    + (m.giveUp ? .03 + (t.turnGiveUp - .42) * .48 : 0)
    + (apex && m.giveUp ? (t.foldAfterCheck - t.turnFold) * t.missedBarrelsFaced / (t.missedBarrelsFaced + 14) : 0)
    - (m.wetOop && !c.toCall ? .16 / Math.max(1, size) : 0)
    + clamp(m.advantage.equity, -.22, .22) * .32
    + (m.capped && size >= .8 ? .075 * clamp(m.advantage.nuts - .85, 0, 1) * c.style.cappedPunish : 0);
  const afterBet = c.toCall ? -.105 + (t.foldToRaise - .43) * t.facedRaise / (t.facedRaise + 18) : 0;
  const cutoff = clamp(predictiveFold + (pressure + afterBet) / Math.max(1, size), .025, .996);
  const raisePct = clamp((river ? .055 : .095) * t.raiseMult / Math.sqrt(.65 + size) * (c.toCall ? .65 : m.wetOop ? 1.35 : 1), .008, .28);
  const stabFreq = clamp((m.dryCbet ? .38 : t.postAgg) + (m.wetOop ? .06 : 0), .08, .93);
  for (let i = 0; i < BINS; i++) {
    const off = i * STRIDE, mass = m.bins[off];
    if (!mass) continue;
    const q = (i + .5) / BINS, draw = m.bins[off + DRAW] / mass;
    let pc, pr;
    if (stab) {
      // A check-back and a stab have different showdown ranges.
      const bluff = clamp((1 - q) * .22 * t.bluffiness + draw, 0, .55);
      pr = clamp(stabFreq + (q - .50) * .75 + bluff - .12, .015, .985);
      pc = 1 - pr;
    } else {
      const width = .20 / Math.sqrt(Math.max(1, size));
      const byStrength = ramp(.5 + (q - cutoff) / width);
      const chase = river ? 0 : Math.min(.9, draw * (2.4 + t.vpip) / Math.max(.65, size));
      const cont = Math.max(byStrength * .986, chase, .012 / (1 + size));
      pr = canReraise ? Math.min(cont, .8 * ramp(.5 + (q - 1 + raisePct) / .065)
        + (river ? .012 * t.bluffiness : draw * .48) * t.raiseMult / (1 + size)) : 0;
      pc = cont - pr;
    }
    for (let j = 0; j < STRIDE; j++) {
      call[j] += pc * m.bins[off + j];
      raise[j] += pr * m.bins[off + j];
      if (stab) stabBins[off + j] = pr * m.bins[off + j];
      if (callBins) callBins[off + j] = pc * m.bins[off + j];
    }
  }
  if (stab) for (let i = 0; i < stabBins.length; i++) stabBins[i] /= Math.max(1e-15, raise[MASS]);
  if (callBins) for (let i = 0; i < callBins.length; i++) callBins[i] /= Math.max(1e-15, call[MASS]);
  return { fold: stab ? 0 : Math.max(0, 1 - call[MASS] - raise[MASS]), call, raise, stabBins, callBins };
}

function respondToReraise(c, m, first, acted, amount, price) {
  if (m.p.allIn) return first;
  if (!acted) return responses(c, m, price, false);
  const paid = clamp(amount - m.p.bet, 0, m.p.stack);
  if (paid === m.p.stack) return first;
  const reply = responses(c, { ...m, bins: first.callBins }, price, false);
  const noRaise = Math.max(1e-15, first.fold + first.call[MASS]);
  const calledFirst = first.call[MASS] / noRaise;
  reply.foldAfterCall = calledFirst * reply.fold;
  reply.paid = paid;
  reply.fold = first.fold / noRaise + reply.foldAfterCall;
  for (let j = 0; j < STRIDE; j++) reply.call[j] *= calledFirst;
  return reply;
}

// Next-card rollout with one bounded future bet. Reweight showdown equity when
// that bet selects a stronger range. A missed draw can fold, an improving hand
// can extract value, and a bluff catcher sometimes has to pay a second barrel.
function nextStreetEV(c, m, vector, pot, behind, facing, initiative) {
  if (c.view.street === 'river' || behind <= 0 || !vector[MASS]) return 0;
  const bet = Math.min(behind, pot * .72), t = m.t;
  const barrel = facing && c.view.street === 'flop' ? 1 - t.turnGiveUp : t.postAgg;
  const frequency = clamp(barrel * (initiative ? .42 : 1) + (c.inPosition ? -.025 : .035), .04, .94);
  let ev = 0;
  for (let j = FUTURE; j < STRIDE; j += GROUP) {
    const mass = vector[j];
    if (!mass) continue;
    const eq = vector[j + 1] / mass;
    if (c.view.street === 'turn') {
      // On the turn the cached table contains every river. Estimate who pays and
      // who stabs from their actual ranks on those rivers, conditional on this line.
      const strong = vector[j + 2] / mass, strongEq = vector[j + 3] / mass;
      const weakCall = clamp(.36 - t.riverFold * .47, .025, .40);
      const strongCall = clamp(1.10 - t.riverFold * .50, .55, .98);
      const pay = strong * strongCall + (1 - strong) * weakCall;
      const paidShare = strongEq * strongCall + (eq - strongEq) * weakCall;
      const betGain = Math.max(0, 1 - pay - eq + paidShare) * pot + (2 * paidShare - pay) * bet;
      const bluff = clamp(frequency * (.28 + t.bluffShow) * Math.sqrt(t.bluffiness), .025, .78);
      const value = clamp(frequency + .32, .35, .98);
      const stab = strong * value + (1 - strong) * bluff;
      const stabShare = strongEq * value + (eq - strongEq) * bluff;
      const defend = Math.max(-stabShare * pot, (2 * stabShare - stab) * bet);
      const option = c.inPosition ? defend + (1 - stab) * Math.max(0, betGain) : Math.max(betGain, defend);
      ev += mass * option;
      continue;
    }
    const betEq = eq / Math.max(.001, eq + (1 - eq) * (1 + (1 - frequency) * 1.65 / t.bluffiness));
    // When a flop call keeps bluffs alive, a second barrel grows a river pot as well.
    const riverBet = Math.min(behind - bet, (pot + 2 * bet) * .78);
    const riverEq = betEq / Math.max(.001, betEq + (1 - betEq) * (1.3 + (1 - t.postAgg) / t.bluffiness));
    const thirdBarrel = t.postAgg * Math.max(-riverEq * (pot + 2 * bet), (2 * riverEq - 1) * riverBet);
    const callOrFold = Math.max(-betEq * pot, (2 * betEq - 1) * bet + thirdBarrel);
    const callEq = eq / Math.max(.001, eq + (1 - eq) * (1.55 + t.foldToBet));
    const value = Math.max(0, (2 * callEq - 1) * bet) * (1 - t.foldToBet);
    const steal = c.inPosition && facing
      ? Math.max(0, t.turnGiveUp - .42) * t.cbet * pot * (1 - eq) * (.60 + c.style.float) * clamp(t.foldAfterCheck / .45, .25, 1.25) : 0;
    ev += mass * (frequency * callOrFold + (1 - frequency) * (value + steal));
  }
  return ev / vector[MASS];
}

// If k opponents tie us we get 1/(k+1) of the layer. Integrating the product of
// (win + tie*x) gives those shares exactly. Four Gauss points cover seven opponents.
const splitPoints = [.069431844202974, .330009478207572, .669990521792428, .930568155797026];
const splitWeights = [.173927422568727, .326072577431273, .326072577431273, .173927422568727];
function contestedLayers(c, models, replies, reaches, adds, cap) {
  const levels = [...new Set([...reaches.filter(r => r > 0 && r < cap), cap])].sort((a, b) => a - b);
  let ev = 0, previous = 0;
  for (const level of levels) {
    const width = level - previous;
    let committed = width;
    for (const p of c.players) if (p.seat !== c.me) committed += clamp((p.total ?? p.bet) - previous, 0, width);
    for (let z = 0; z < splitPoints.length; z++) {
      let survive = 1, pot = committed;
      for (let i = 0; i < models.length; i++) {
        if (reaches[i] < level) continue;
        const { fold, call, foldAfterCall = 0, paid = 0 } = replies[i];
        const live = call[WIN] + 2 * (call[SHARE] - call[WIN]) * splitPoints[z];
        survive *= (fold + live) / Math.max(1e-15, fold + call[MASS]);
        const added = width - clamp(reaches[i] - adds[i] - previous, 0, width);
        const dead = clamp(reaches[i] - adds[i] + paid - previous, 0, width) - (width - added);
        pot += (added * live + dead * foldAfterCall) / Math.max(1e-15, fold + live);
      }
      ev += splitWeights[z] * survive * pot;
    }
    previous = level;
  }
  return ev;
}

// Conditional on no further raise. Each contested pot layer has its own eligible
// players. Money that an opponent adds is won only in branches where they call.
function passiveEV(c, models, replies, cost, facing = false, initiative = false) {
  const target = c.view.bet + cost, cap = (c.view.total ?? c.view.bet) + cost;
  const adds = [], reaches = [];
  let winMain = 1, shareMain = 1, extra = 0, bountyEV = 0, future = 0;
  for (let i = 0; i < models.length; i++) {
    const m = models[i], p = m.p, { fold, call } = replies[i];
    const n = Math.max(1e-15, fold + call[MASS]);
    const add = clamp(target - p.bet, 0, p.stack);
    adds.push(add); reaches.push((p.total ?? p.bet) + add);
    const share = (fold + call[SHARE]) / n;
    winMain *= (fold + call[WIN]) / n;
    shareMain *= share;
    extra += add * call[SHARE] / Math.max(1e-15, fold + call[SHARE]);
    const behind = Math.min(c.view.stack - cost, p.stack - add);
    if (!c.preflop && behind > 0 && c.view.street !== 'river') {
      const pot = eligiblePot(c, cost) + cost + add;
      if (c.effRank === 5) {
        future += call[MASS] / n * nextStreetEV(c, m, call, pot, behind, facing, initiative);
      } else {
        const eq = call[SHARE] / Math.max(1e-15, call[MASS]);
        const streetBet = Math.min(behind, pot * .65);
        const barrel = facing ? 1 - m.t.turnGiveUp : m.t.postAgg * (initiative ? .35 : .75);
        const vsBet = eq / Math.max(.001, eq + (1 - eq) * (1 + (1 - barrel) / m.t.bluffiness));
        const pressure = barrel * Math.max(-pot * vsBet, (2 * vsBet - 1) * streetBet);
        const implied = (1 - barrel) * Math.max(0, 2 * eq - 1.18) * streetBet * (1 - m.t.foldToBet);
        future += call[MASS] / n * (pressure + implied - eq * (1 - eq) * streetBet * (c.inPosition ? .10 : .28));
      }
    }
  }
  const targetSeat = c.bountyIndex;
  if (targetSeat >= 0 && adds[targetSeat] === models[targetSeat].p.stack && reaches[targetSeat] <= cap) {
    bountyEV = c.bountyBonus;
    for (let i = 0; i < models.length; i++) {
      if (reaches[i] < reaches[targetSeat]) continue;
      const { fold, call } = replies[i];
      const winsTie = c.me === 0 || (models[i].p.seat !== 0 && c.me < models[i].p.seat);
      const collect = i === targetSeat ? call[WIN] : fold + call[WIN] + (winsTie ? 2 * (call[SHARE] - call[WIN]) : 0);
      bountyEV *= collect / Math.max(1e-15, fold + call[MASS]);
    }
  }
  const chips = models.length === 1 ? shareMain * (eligiblePot(c, cost) + cost + extra) : contestedLayers(c, models, replies, reaches, adds, cap);
  return Math.max(0, chips + future / models.length) - cost + winMain * c.squidBonus + bountyEV - showdownRiskTax(c, cost, models, replies, reaches);
}

function astralPostflop(c, table) {
  const { view, style, legal } = c, apex = c.effRank === 5, river = view.street === 'river';
  const facing = c.toCall > 0, pot = view.pot, ag = aggressorInfo(c);
  const outcomes = handOutcomes(c, table);
  const models = c.opponents.map(p => opponentModel(c, table, p, outcomes, ag));
  const main = models.find(m => m.p.bet === view.currentBet && !m.p.allIn) || models.find(m => !m.p.allIn) || models[0];
  const { t } = main, eq = models.reduce((e, m) => e * m.full[SHARE], 1);
  const canLose = models.some(m => 2 * m.full[SHARE] - m.full[WIN] < .999999);
  const base = models.map(m => facing && !m.p.allIn && m.p.bet < view.currentBet
    ? responses(c, m, c.toCall / Math.max(1, pot - c.toCall), false) : fixedCall(m));
  const dry = main.dryCbet, wet = main.wetOop, spr = c.effective / Math.max(1, pot);
  const passive = facing ? 'call' : 'check';
  let passiveValue = passiveEV(c, models, base, c.toCall, facing);
  if (!facing && !c.inPosition && !main.p.allIn) {
    const i = models.indexOf(main), line = responses(c, main, .65, true, true);
    const bet = Math.min(c.effective, main.p.stack, Math.max(c.unit, Math.round(.65 * pot)));
    const checkBack = base.slice(), stab = base.slice();
    checkBack[i] = { fold: 0, call: line.call };
    stab[i] = { fold: 0, call: line.raise };
    let defend = Math.max(0, passiveEV(c, models, stab, bet, true));
    // Price the check-raise against the range which actually stabbed. The stab is
    // already dead money if the bettor folds, even when our check-raise is a bluff.
    const xrCost = Math.min(c.effective, bet + .75 * (pot + 2 * bet));
    if (models.length === 1 && xrCost >= 2 * bet) {
      const p = { ...main.p, stack: main.p.stack - bet, bet: main.p.bet + bet, total: main.p.total + bet };
      const bettor = { ...main, p, bins: line.stabBins };
      const next = { ...c, toCall: bet, view: { ...view, pot: pot + bet }, players: c.players.map(other => other.seat === p.seat ? p : other) };
      const reply = responses(next, bettor, (xrCost - bet) / (pot + 2 * bet), xrCost < c.effective);
      const r = reply.raise[MASS];
      const versusJam = r ? passiveEV(next, [bettor], [{ fold: 0, call: reply.raise }], c.effective, true) : 0;
      const xrEV = (1 - r) * passiveEV(next, [bettor], [reply], xrCost, false, true) + r * Math.max(-xrCost, versusJam);
      defend += Math.max(0, xrEV - defend) * clamp(.48 + style.trap + style.checkRaiseProt * .25, .5, 1);
    }
    passiveValue = line.call[MASS] * passiveEV(c, models, checkBack, 0)
      + line.raise[MASS] * defend;
  }
  const callBias = facing ? Math.exp(clamp((style.sticky + (c.inPosition && view.street === 'flop' ? style.float : 0)) * .9
    + (apex && river ? main.removal * style.blockerSkill * 3 : 0), -1.2, 1.2)) : 1;
  const actions = [{ type: passive, ev: passiveValue, weight: callBias * (eq > .80 && (facing || !c.inPosition) ? 1 + style.trap : 1) }];
  if (facing && canLose) actions.push({ type: 'fold', ev: 0, weight: 1 });
  if (legal.canRaise && c.live.length) {
    const streets = river ? 1 : view.street === 'turn' ? 2 : 3;
    const geo = geometricFraction(Math.max(0, (c.effective - c.toCall) / (pot + c.toCall)), streets);
    const grid = apex ? [.33, .55, .80, geo, 1.45, Infinity] : [.33, .66, 1, geo, Infinity];
    const unit = legal.chipUnit || 10, maxCost = Math.min(view.stack, c.effective);
    const amounts = new Set();
    for (const fraction of grid) {
      const target = view.currentBet + fraction * (pot + c.toCall);
      const amount = clamp(Math.round(Math.min(view.bet + maxCost, target) / unit) * unit, legal.minRaiseTo, legal.maxRaiseTo);
      if (amounts.has(amount)) continue;
      amounts.add(amount);
      const cost = Math.min(maxCost, amount - view.bet);
      const size = (cost - c.toCall) / Math.max(1, pot + c.toCall);
      if (size <= 0) continue;
      const replies = models.map((m, i) => m.p.allIn ? fixedCall(m) : responses(c, m, size,
        m.p.stack + m.p.bet > amount && maxCost > cost, false, i < models.length - 1 && maxCost > cost));
      let noRaise = 1;
      for (const r of replies) noRaise *= 1 - (r.raise?.[MASS] || 0);
      let ev = noRaise * passiveEV(c, models, replies, cost, false, true);
      // Partition by the first reraiser. Other players continue at the new price.
      let noEarlierRaise = 1;
      for (let i = 0; i < replies.length; i++) {
        const r = replies[i], prob = r.raise?.[MASS] || 0;
        if (!prob) continue;
        const p = models[i].p;
        const extra = Math.min(maxCost - cost, p.stack + p.bet - amount, Math.max(cost - c.toCall, (pot + 2 * cost - c.toCall) * .78));
        const raised = replies.map((other, j) => {
          if (j === i) return { fold: 0, call: r.raise };
          return respondToReraise(c, models[j], other, j < i, amount, size + extra / Math.max(1, pot));
        });
        const callRaise = passiveEV(c, models, raised, cost + extra, true);
        ev += noEarlierRaise * prob * Math.max(-cost, callRaise);
        noEarlierRaise *= 1 - prob;
      }
      // Extrapolating a fold read far beyond observed pot-sized bets has a chip cost.
      // This also keeps the posterior's small mistake floor from funding massive bluffs.
      const uncertainty = ((apex ? .012 : .025) + .035 / (1 + t.faceBets / 35)) * (1.2 - .4 * (style.risk ?? .5));
      const eqCalled = replies.reduce((p, r) => p * (r.call[MASS] ? r.call[SHARE] / r.call[MASS] : 0), 1);
      ev -= cost * (1 - eqCalled) * uncertainty * (1 + Math.max(0, Math.log2(size))) / Math.sqrt(models.length);
      if (river && c.inPosition && !facing && eq > .35 && eq < .98 && ev <= passiveValue) continue;
      let weight = size <= .45 ? .65 + style.small * 1.8 : size > 1 ? .16 + style.overbet * 1.8 : 1;
      if (dry && size <= .45) weight *= 2.8;
      if (river && eq < .4) weight *= Math.exp(clamp(main.removal * style.blockerSkill * 3 * Math.min(2, size), -1.2, 1.2));
      if (size > 2) weight /= size;
      actions.push({ type: 'raise', amount, ev, weight });
    }
  }
  // The prior belongs to an action family: adding another nearly identical sizing
  // must not, on its own, double the probability of betting instead of checking.
  const sizeWeights = actions.reduce((sum, a) => sum + (a.type === 'raise' ? a.weight : 0), 0);
  const betPrior = (facing ? .68 * style.raise : style.aggression) * (eq < .40 ? style.bluff : 1 + style.thin * 6)
    * (river && eq < .40 ? Math.exp(clamp(main.removal * style.blockerSkill * 3, -1, 1)) : 1)
    * (dry && !facing ? 2.6 : wet ? (facing ? 1 + style.checkRaiseProt : .38) : 1);
  const best = Math.max(...actions.map(a => a.ev));
  const temperature = Math.max(.01, Math.min(pot, c.effective + c.toCall) * (apex ? .036 : .055)
    * (style.playbook === 'creative' ? 1.38 : style.playbook === 'counter' ? .86 : 1) * (1 + style.noise * 3));
  let total = 0;
  for (const a of actions) {
    if (a.type === 'check' && river && c.inPosition && !canLose && best > a.ev) a.weight = 0;
    if (a.type === 'raise') a.weight *= betPrior / sizeWeights;
    a.weight *= Math.exp((a.ev - best) / temperature);
    total += a.weight;
  }
  let pick = c.rng() * total;
  const chosen = actions.find(a => (pick -= a.weight) < 0) || actions.at(-1);
  const line = facing ? 'defend' : main.probe ? 'turn probe' : main.delayed ? 'delayed c-bet' : main.giveUp ? 'turn stab' : dry ? 'range c-bet' : 'showdown';
  const reason = (apex ? 'Apex ' : 'Pro ') + line + ' EV ' + (chosen.ev / c.unit).toFixed(2) + 'bb';
  return chosen.type === 'raise' ? { type: 'raise', amount: chosen.amount, reason, priced: true } : { type: chosen.type, reason };
}
