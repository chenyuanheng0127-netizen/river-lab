// Core No-Limit Hold'em rules for one 8-handed table.
// Pure state machine over a plain JSON object (the "game"), so it can be saved, replayed,
// run in the browser for single player, or on a Node server for LAN rooms.
//
// Data model (kept compatible with saves from earlier versions):
//   g.players[seat] = { name, stack, profile, hole[], folded, allIn, bet, total, lastAction }
//   g.history[]     = { seat, name, street, type, amount, pot, board[], toCall?, raiseTo?, allIn?, label? }
//   g.result        = { winners[], heroNet, summary, pots[], showdown, totalPot, evaluations[], runs, ... }

import { scoreCards, describeHand, bestFive, HAND_NAMES, shuffled } from './cards.mjs';
import { STREET_NAMES, ACTION_NAMES } from './terms.mjs';

export const SEATS = 8;
export const STREET_LABELS = { preflop: STREET_NAMES.preflop, flop: STREET_NAMES.flop, turn: STREET_NAMES.turn, river: STREET_NAMES.river, runout: STREET_NAMES.runout, complete: STREET_NAMES.complete };
export const POSITIONS = ['BTN', 'SB', 'BB', 'UTG', 'UTG+1', 'LJ', 'HJ', 'CO'];
const SHORT_POSITIONS = {
  2: ['BTN', 'BB'],
  3: ['BTN', 'SB', 'BB'],
  4: ['BTN', 'SB', 'BB', 'CO'],
  5: ['BTN', 'SB', 'BB', 'UTG', 'CO'],
  6: ['BTN', 'SB', 'BB', 'UTG', 'HJ', 'CO'],
  7: ['BTN', 'SB', 'BB', 'UTG', 'LJ', 'HJ', 'CO'],
  8: POSITIONS,
};

export const seatedSeats = g => g.players.flatMap((p, i) => (p.busted || p.out || (g.handNo > 0 && g.street !== 'complete' ? false : p.stack <= 0)) ? [] : [i]);
export const liveTableSeats = g => g.players.flatMap((p, i) => (p.busted || p.out) ? [] : [i]);
export const positionIndex = (g, seat) => (seat - g.button + SEATS) % SEATS;
export function positionOf(g, seat) {
  const live = liveTableSeats(g);
  if (live.length === SEATS || !live.includes(seat)) return POSITIONS[positionIndex(g, seat)];
  const labels = SHORT_POSITIONS[live.length] || POSITIONS;
  const btnIdx = live.indexOf(g.button);
  if (btnIdx < 0) return POSITIONS[positionIndex(g, seat)];
  const rel = (live.indexOf(seat) - btnIdx + live.length) % live.length;
  return labels[rel] || POSITIONS[positionIndex(g, seat)];
}

export const activeSeats = g => g.players.flatMap((p, i) => (p.folded || p.busted || p.out) ? [] : [i]);
export const actingSeats = g => g.players.flatMap((p, i) => (p.folded || p.allIn || p.busted || p.out) ? [] : [i]);

export function nextSeat(after, seats) {
  for (let j = 1; j <= SEATS; j++) {
    const s = (after + j) % SEATS;
    if (seats.includes(s)) return s;
  }
  return -1;
}

// ---------------------------------------------------------------- randomness
// Production deals use the platform CSPRNG; tests pass a seeded generator.
export function tableRandom(g) {
  if (g._rng) return g._rng();
  if (Number.isInteger(g.seedState)) {
    g.seedState = (g.seedState + 0x6d2b79f5) >>> 0;
    let t = g.seedState;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  const c = globalThis.crypto;
  if (c?.getRandomValues) return c.getRandomValues(new Uint32Array(1))[0] / 4294967296;
  return Math.random();
}

function log(g, seat, type, amount = 0, extra = {}) {
  const entry = { seat, name: seat >= 0 ? g.players[seat].name : '', street: g.street, type, amount, pot: g.pot, board: [...g.board], ...extra };
  g.history.push(entry);
  return entry;
}

function pay(g, seat, amount) {
  const p = g.players[seat];
  const paid = Math.max(0, Math.min(p.stack, amount));
  p.stack -= paid; p.bet += paid; p.total += paid; g.pot += paid;
  if (p.stack === 0) p.allIn = true;
  return paid;
}

function payAnte(g, seat, amount) {
  const p = g.players[seat];
  const paid = Math.max(0, Math.min(p.stack, amount));
  p.stack -= paid; p.total += paid; g.pot += paid;
  if (p.stack === 0) p.allIn = true;
  return paid;
}

// ---------------------------------------------------------------- hand start
/**
 * Shuffle, deal and post forced bets. The table layer has already settled stacks,
 * blinds, straddle, antes and rebuys; this function only moves the button and starts the hand.
 * Supports busted/empty seats (tournaments, 6-max, heads-up) and standard Heads-Up rules.
 */
let nextHandUid = 1;
export function dealHand(g) {
  if (g.handNo && !['complete'].includes(g.street)) throw new Error('请先完成本局');
  const seated = g.players.flatMap((p, i) => (p.busted || p.out || p.stack <= 0) ? [] : [i]);
  if (seated.length < 2) throw new Error('至少需要两位有筹码的玩家才能发牌');
  delete g.activeScriptedHand;
  if (Number.isInteger(g._nextButton) && seated.includes(g._nextButton)) {
    g.button = g._nextButton;
    delete g._nextButton;
  } else if (g.handNo) g.button = nextSeat(g.button, seated);
  else if (!seated.includes(g.button)) g.button = seated[0];
  g.handNo++;
  g.handUid = `${Date.now().toString(36)}-${nextHandUid++}`;
  const seatedSet = new Set(seated);
  for (let i = 0; i < g.players.length; i++) {
    const p = g.players[i];
    const active = seatedSet.has(i);
    Object.assign(p, { hole: [], folded: !active, allIn: false, bet: 0, total: 0, lastAction: '', busted: !active });
  }
  const useStraddle = g.straddle && seated.length >= 4;
  const initialBet = useStraddle ? g.straddle : g.bigBlind;
  Object.assign(g, {
    street: 'preflop', board: [], pot: 0, currentBet: initialBet, minRaise: initialBet,
    history: [], heroDecisions: [], result: null, runTwiceAsked: false,
    startingStacks: g.players.map(p => p.stack), actedAt: Array(SEATS).fill(null),
  });
  const rng = () => tableRandom(g);
  g.deck = typeof g.onDealDeck === 'function' ? g.onDealDeck(g, rng, seated) : shuffled(rng);
  const dealOrder = [];
  for (let j = 1; j <= SEATS; j++) {
    const s = (g.button + j) % SEATS;
    if (seatedSet.has(s)) dealOrder.push(s);
  }
  for (let round = 0; round < 2; round++) for (const s of dealOrder) g.players[s].hole.push(g.deck.pop());
  // Standard Heads-Up rules: Button is Small Blind and acts first preflop, last postflop.
  if (seated.length === 2) {
    g.smallBlindSeat = g.button;
    g.bigBlindSeat = nextSeat(g.button, seated);
    g.straddleSeat = -1;
  } else {
    g.smallBlindSeat = nextSeat(g.button, seated);
    g.bigBlindSeat = nextSeat(g.smallBlindSeat, seated);
    g.straddleSeat = useStraddle ? nextSeat(g.bigBlindSeat, seated) : -1;
  }
  if (g.ante > 0) {
    for (const seat of dealOrder) {
      const paid = payAnte(g, seat, g.ante);
      if (paid > 0) log(g, seat, 'ante', paid, { label: `Ante ${paid}`, allIn: g.players[seat].allIn });
    }
  }
  const forced = [[g.smallBlindSeat, g.smallBlind, 'SB'], [g.bigBlindSeat, g.bigBlind, 'BB']];
  if (g.straddleSeat >= 0) forced.push([g.straddleSeat, g.straddle, `${ACTION_NAMES.straddle} ${g.straddle}`]);
  for (const [seat, amount, label] of forced) {
    const paid = pay(g, seat, amount);
    g.players[seat].lastAction = label;
    log(g, seat, 'blind', paid, { label, allIn: g.players[seat].allIn });
  }
  g.pending = actingSeats(g);
  const lastForced = g.straddleSeat >= 0 ? g.straddleSeat : g.bigBlindSeat;
  g.actor = nextSeat(lastForced, g.pending);
  progress(g, lastForced);
  return g;
}

/** Voluntarily expose hole cards after winning without showdown (e.g. Show Bluff). */
export function showHand(g, seat = 0) {
  if (g.street !== 'complete' || !g.result || g.result.showdown) return false;
  const p = g.players[seat];
  if (!p || p.folded || p.hole?.length !== 2) return false;
  g.result.voluntaryShows = [...new Set([...(g.result.voluntaryShows || []), seat])];
  log(g, seat, 'show', 0, { cards: [...p.hole] });
  return true;
}

// ---------------------------------------------------------------- legality
export function legalActions(g) {
  const p = g.players[g.actor];
  if (!p || ['complete', 'runout'].includes(g.street)) return { toCall: 0, canCheck: false, canFold: false, canRaise: false, minRaiseTo: 0, maxRaiseTo: 0, chipUnit: g.chipUnit || 10 };
  const toCall = Math.max(0, g.currentBet - p.bet), maxRaiseTo = p.bet + p.stack;
  const fullMin = g.currentBet < g.bigBlind ? g.bigBlind : g.currentBet + g.minRaise;
  const last = g.actedAt[g.actor];
  // Betting reopens for a player who already acted only after a full raise (or short all-ins adding up to one).
  const reopened = last === null || g.currentBet - last >= g.minRaise || (last === 0 && g.currentBet < g.bigBlind);
  const opponentCanAct = g.players.some((q, i) => i !== g.actor && !q.folded && !q.allIn);
  const canRaise = maxRaiseTo > g.currentBet && reopened && opponentCanAct && p.stack > toCall;
  return { toCall, canCheck: toCall === 0, canFold: toCall > 0, canRaise, minRaiseTo: canRaise ? Math.min(fullMin, maxRaiseTo) : 0, maxRaiseTo: canRaise ? maxRaiseTo : 0, chipUnit: g.chipUnit || 10 };
}

function decisionSnapshot(g, legal, seat) {
  const p = g.players[seat];
  return {
    street: g.street, board: [...g.board], hole: [...p.hole], pot: g.pot, toCall: legal.toCall, currentBet: g.currentBet,
    heroBet: p.bet, heroStack: p.stack, minRaiseTo: legal.minRaiseTo, maxRaiseTo: legal.maxRaiseTo, canRaise: legal.canRaise,
    chipUnit: legal.chipUnit,
    pendingAfterHero: Array.from({ length: SEATS - 1 }, (_, i) => (seat + i + 1) % SEATS).filter(s => g.pending.includes(s) && !g.players[s].folded && !g.players[s].allIn),
    activePlayers: activeSeats(g).length,
    opponents: g.players.flatMap((q, s) => s === seat ? [] : [{ seat: s, name: q.name, stack: q.stack, bet: q.bet, total: q.total, folded: q.folded, allIn: q.allIn }]),
    actionIndex: g.history.length, button: g.button, heroPosition: positionIndex(g, seat), heroSeat: seat,
  };
}

// ---------------------------------------------------------------- actions
export function act(g, type, amount, extra = {}) {
  if (['complete', 'runout'].includes(g.street) || g.actor < 0) throw new Error('本局已经结束');
  const seat = g.actor, p = g.players[seat], legal = legalActions(g);
  if (!['fold', 'check', 'call', 'raise', 'allin'].includes(type)) throw new Error('无效行动');
  if (type === 'allin') {
    if (legal.canRaise) { type = 'raise'; amount = legal.maxRaiseTo; } else type = legal.toCall ? 'call' : 'check';
  }
  if (type === 'fold' && legal.canCheck) type = 'check'; // never fold for free
  if (type === 'call' && legal.toCall === 0) type = 'check';
  if (type === 'check' && !legal.canCheck) throw new Error('当前需要 call，不能 check');
  if (type === 'raise') {
    if (!legal.canRaise) throw new Error('当前不能 raise');
    if (!Number.isSafeInteger(amount) || amount < legal.minRaiseTo || amount > legal.maxRaiseTo) throw new Error(`raise 总额必须在 ${legal.minRaiseTo} 到 ${legal.maxRaiseTo} 之间`);
    if (amount % legal.chipUnit && amount !== legal.maxRaiseTo) throw new Error(`bet 和 raise 总额须为 ${legal.chipUnit} 的整数倍`);
  }
  const record = seat === 0 || p.human || extra.recordDecision;
  const snapshot = record ? decisionSnapshot(g, legal, seat) : null;
  let contributed = 0;
  const previousBet = g.currentBet;
  g.pending = g.pending.filter(i => i !== seat);
  if (type === 'fold') { p.folded = true; p.lastAction = ACTION_NAMES.fold; }
  else if (type === 'check') { p.lastAction = ACTION_NAMES.check; g.actedAt[seat] = g.currentBet; }
  else if (type === 'call') {
    contributed = pay(g, seat, legal.toCall);
    p.lastAction = `${p.allIn ? ACTION_NAMES.allin : ACTION_NAMES.call} ${contributed}`;
    g.actedAt[seat] = g.currentBet;
  } else {
    const increment = amount - previousBet;
    contributed = pay(g, seat, amount - p.bet);
    const fullRaise = previousBet < g.bigBlind ? amount >= g.bigBlind : increment >= g.minRaise;
    if (fullRaise) g.minRaise = previousBet < g.bigBlind ? Math.max(g.bigBlind, amount) : increment;
    g.currentBet = amount; g.actedAt[seat] = amount;
    const others = actingSeats(g).filter(i => i !== seat);
    g.pending = fullRaise ? others : [...new Set([...g.pending, ...others.filter(i => g.players[i].bet < amount)])];
    p.lastAction = p.allIn ? `${ACTION_NAMES.allin} ${amount}` : previousBet ? `${ACTION_NAMES.raise} to ${amount}` : `${ACTION_NAMES.bet} ${amount}`;
  }
  const ms = Number.isFinite(extra.decisionMs) && extra.decisionMs >= 0 && extra.decisionMs <= 600000 ? Math.round(extra.decisionMs) : undefined;
  const entry = log(g, seat, type, contributed, {
    toCall: legal.toCall, allIn: p.allIn,
    ...(ms === undefined ? {} : { decisionMs: ms }),
    ...(type === 'raise' ? { raiseTo: amount, bet: previousBet === 0 } : {}),
  });
  if (snapshot) g.heroDecisions.push({ ...snapshot, action: type, amount: type === 'raise' ? amount : contributed, contributed, ...(ms === undefined ? {} : { decisionMs: ms }), ...(type === 'raise' ? { raiseTo: amount } : {}) });
  progress(g, seat);
  return entry;
}

// ---------------------------------------------------------------- streets
function dealStreet(g) {
  g.deck.pop(); // burn
  if (g.street === 'preflop') { g.street = 'flop'; g.board.push(g.deck.pop(), g.deck.pop(), g.deck.pop()); }
  else if (g.street === 'flop') { g.street = 'turn'; g.board.push(g.deck.pop()); }
  else { g.street = 'river'; g.board.push(g.deck.pop()); }
  for (const p of g.players) { p.bet = 0; if (!p.folded && !p.allIn) p.lastAction = ''; }
  g.currentBet = 0; g.minRaise = g.bigBlind; g.actedAt = Array(SEATS).fill(null);
  log(g, -1, 'street');
}

function progress(g, after) {
  const live = activeSeats(g);
  if (live.length === 1) { finish(g, false); return; }
  g.pending = g.pending.filter(i => !g.players[i].folded && !g.players[i].allIn);
  const able = actingSeats(g);
  if (able.length <= 1 && (!able.length || g.players[able[0]].bet >= g.currentBet)) {
    // No more betting possible: everybody left is all-in (or one player covers everyone).
    if (g.board.length < 5 && live.length >= 2 && typeof g.onRunTwice === 'function' && !g.runTwiceAsked) {
      const decision = g.onRunTwice(g);
      g.runTwiceAsked = true;
      if (decision === 'ask') { g.street = 'runout'; g.actor = -1; g.pending = []; log(g, -1, 'runout'); return; }
      if (decision === 'twice') { dealRunTwice(g); return; }
    }
    while (g.board.length < 5) dealStreet(g);
    finish(g, true);
    return;
  }
  if (g.pending.length) { g.actor = nextSeat(after, g.pending); return; }
  if (g.street === 'river') { finish(g, true); return; }
  dealStreet(g);
  g.pending = actingSeats(g);
  g.actor = nextSeat(g.button, g.pending);
}

export function resolveRunTwice(g, twice = false) {
  if (g.street !== 'runout') throw new Error('当前不在协商发牌阶段');
  g.runTwiceAsked = true;
  g.street = g.board.length === 0 ? 'preflop' : g.board.length === 3 ? 'flop' : 'turn';
  if (twice) { dealRunTwice(g); return g; }
  while (g.board.length < 5) dealStreet(g);
  finish(g, true);
  return g;
}

function dealRunTwice(g) {
  const start = g.board.length;
  while (g.board.length < 5) dealStreet(g);
  const first = [...g.board], second = first.slice(0, start);
  while (second.length < 5) second.push(g.deck.pop());
  log(g, -1, 'run2', 0, { board2: [...second], runFrom: start });
  finish(g, true, [first, second]);
}

// ---------------------------------------------------------------- settlement
function refundUncalled(g) {
  const ranked = g.players.map((p, seat) => ({ seat, total: p.total })).sort((a, b) => b.total - a.total);
  if (ranked[0].total > ranked[1].total && !g.players[ranked[0].seat].folded) {
    const { seat } = ranked[0], refund = ranked[0].total - ranked[1].total, p = g.players[seat];
    p.stack += refund; p.total -= refund; p.bet = Math.max(0, p.bet - refund); g.pot -= refund;
    if (p.stack > 0) p.allIn = false;
    log(g, seat, 'refund', refund);
  }
}

/** Side pots built from contribution levels; folded chips stay in the pots they reached. */
export function buildPots(players) {
  const levels = [...new Set(players.map(p => p.total).filter(n => n > 0))].sort((a, b) => a - b);
  const pots = [];
  let previous = 0;
  for (const level of levels) {
    const contributors = players.flatMap((p, i) => p.total >= level ? [i] : []);
    const amount = (level - previous) * contributors.length;
    const eligible = contributors.filter(i => !players[i].folded);
    if (amount > 0) {
      // A layer nobody live reached merges into the previous pot (only possible with folded overbets).
      if (!eligible.length && pots.length) pots[pots.length - 1].amount += amount;
      else pots.push({ amount, eligible });
    }
    previous = level;
  }
  // Merge consecutive pots with identical eligibility (e.g. after folds) for a cleaner display.
  const merged = [];
  for (const pot of pots) {
    const last = merged[merged.length - 1];
    if (last && last.eligible.length === pot.eligible.length && last.eligible.every((s, i) => s === pot.eligible[i])) last.amount += pot.amount;
    else merged.push({ ...pot });
  }
  return merged;
}

const leftOfButton = g => (a, b) => ((a - g.button + SEATS - 1) % SEATS) - ((b - g.button + SEATS - 1) % SEATS);

function awardsFor(g, board, amounts = null) {
  const unit = g.chipUnit || 1;
  const scores = new Map(activeSeats(g).map(seat => [seat, scoreCards([...g.players[seat].hole, ...board])]));
  const winnings = new Map(), pots = [];
  for (const [index, full] of buildPots(g.players).entries()) {
    const pot = amounts ? { ...full, amount: amounts[index] } : full;
    const best = Math.max(...pot.eligible.map(s => scores.get(s)));
    const winners = pot.eligible.filter(s => scores.get(s) === best);
    // Odd chips go to the first winner(s) left of the button.
    const ordered = [...winners].sort(leftOfButton(g));
    const units = Math.floor(pot.amount / unit), extra = pot.amount - units * unit;
    const share = Math.floor(units / ordered.length) * unit, remainder = units % ordered.length;
    ordered.forEach((seat, i) => winnings.set(seat, (winnings.get(seat) || 0) + share + (i < remainder ? unit : 0) + (i === 0 ? extra : 0)));
    pots.push({ amount: pot.amount, eligible: pot.eligible, winners });
  }
  const evaluations = [...scores].map(([seat, score]) => ({ seat, score, category: score >> 20, name: HAND_NAMES[score >> 20], description: describeHand(g.players[seat].hole, board, score), best: bestFive([...g.players[seat].hole, ...board]) }));
  return { winnings, pots, evaluations };
}

function finish(g, showdown, boards = null) {
  refundUncalled(g);
  const totalPot = g.pot, live = activeSeats(g), unit = g.chipUnit || 1;
  let pots = [], evaluations = [], winnings = new Map(), runs = null;
  if (!showdown) {
    pots = [{ amount: totalPot, eligible: live, winners: live }];
    winnings.set(live[0], totalPot);
  } else if (boards) {
    // Split every pot into two halves first (odd unit to the first run), then settle each half on its own
    // board with the usual odd-chip rule — so players who tie a run are paid exactly alike.
    const full = buildPots(g.players);
    const halves = full.map(p => { const units = Math.floor(p.amount / unit), extra = p.amount - units * unit; return [Math.ceil(units / 2) * unit + extra, Math.floor(units / 2) * unit]; });
    runs = boards.map((board, r) => ({ board: [...board], ...awardsFor(g, board, halves.map(h => h[r])) }));
    for (const run of runs) for (const [seat, amount] of run.winnings) winnings.set(seat, (winnings.get(seat) || 0) + amount);
    pots = full.map((p, i) => ({ amount: p.amount, eligible: p.eligible, winners: runs[0].pots[i].winners })); // first board decides squid
    evaluations = runs[0].evaluations;
    runs = runs.map(run => ({ board: run.board, pots: run.pots, evaluations: run.evaluations, winners: [...run.winnings].map(([seat, amount]) => ({ seat, amount })) }));
  } else {
    ({ winnings, pots, evaluations } = awardsFor(g, g.board));
  }
  // Conserve chips exactly whatever rounding did (adjust the largest winner).
  const paid = [...winnings.values()].reduce((sum, a) => sum + a, 0);
  if (paid !== totalPot) {
    const seat = [...winnings].sort((a, b) => b[1] - a[1])[0]?.[0] ?? live[0];
    winnings.set(seat, (winnings.get(seat) || 0) + totalPot - paid);
  }
  const winners = [...winnings].filter(([, amount]) => amount > 0).map(([seat, amount]) => ({ seat, name: g.players[seat].name, amount }));
  for (const w of winners) { g.players[w.seat].stack += w.amount; g.pot -= w.amount; log(g, w.seat, 'payout', w.amount); }
  g.pot = 0;
  for (const p of g.players) p.bet = 0;
  const heroNet = g.players[0].stack - g.startingStacks[0];
  g.result = {
    winners, heroNet, pots, showdown, totalPot, evaluations, runs, runTwice: !!boards,
    heroFinalStack: g.players[0].stack, startingStacks: [...g.startingStacks],
    summary: winners.map(w => `${w.name} 赢得 ${w.amount}`).join('；') + `${boards ? '（发两次）' : ''}。你本局${heroNet >= 0 ? '净赢' : '净输'} ${Math.abs(heroNet)} 筹码。`,
  };
  g.street = 'complete'; g.actor = -1; g.pending = [];
  if (typeof g.onFinish === 'function') g.onFinish(g);
}

// ---------------------------------------------------------------- helpers for viewers
export function currentStreetActions(g) {
  return g.history.filter(h => h.street === g.street && ['fold', 'check', 'call', 'raise'].includes(h.type));
}
