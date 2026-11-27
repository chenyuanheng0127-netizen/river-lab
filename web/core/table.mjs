// Table / session layer on top of the hand engine:
// rosters, table levels (normal → advanced → KPC squid), promotions, rebuys, save migration,
// post-hand bookkeeping (squid, tilt, statistics) and the bot entry point.

import { dealHand, act as engineAct, legalActions, resolveRunTwice as engineRunTwice, SEATS, positionOf, POSITIONS, STREET_LABELS, buildPots } from './engine.mjs';
import { PROFILES, ADVANCED_PROFILES, KPC_SQUID_PROFILES, NORMAL_REPLACEMENT_NAMES, resolveStyle } from './personalities.mjs';
import { emptyStats, migrateReads, normalizeStats, recordHand } from './stats.mjs';
import { ensureSquidRound, squidLabel, squidPotBonus, squidNeed, updateSquidRound, squidUnit, nextSquidAward } from './squid.mjs';
import { rangesFor } from './ranges.mjs';
import { chooseAction } from './strategy.mjs';

export { legalActions, positionOf, POSITIONS, STREET_LABELS, PROFILES, ADVANCED_PROFILES, KPC_SQUID_PROFILES, squidLabel, squidUnit, nextSquidAward };

export const PROMOTION_STACK = 10000;
export const KPC_UNLOCK_STACK = 10000;
export const KPC_DEFAULT_STACK = 200000;
export const KPC_BUY_INS = [50000, 100000, 200000, 500000];
/** KPC buy-in depth chosen in settings (200,000 = 1,000 big blinds by default). */
export const kpcBuyIn = g => KPC_BUY_INS.includes(g?.kpcBuyIn) ? g.kpcBuyIn : KPC_DEFAULT_STACK;
export const LEVELS = {
  normal: { label: '普通练习桌', short: '普通桌', sb: 10, bb: 20, straddle: 0, start: 2000, rebuy: 2000, roster: PROFILES, set: 'normal-v1' },
  advanced: { label: '高阶场', short: '高阶场', sb: 50, bb: 100, straddle: 0, start: 10000, rebuy: 10000, roster: ADVANCED_PROFILES, set: 'advanced-v1' },
  'kpc-squid': { label: 'KPC 无限鱿鱼专场', short: 'KPC 鱿鱼', sb: 100, bb: 200, straddle: 400, start: KPC_DEFAULT_STACK, rebuy: KPC_DEFAULT_STACK, roster: KPC_SQUID_PROFILES, set: 'kpc-squid-v1' },
};
const levelOfSet = set => set === 'kpc-squid-v1' ? 'kpc-squid' : set === 'advanced-v1' ? 'advanced' : 'normal';

const clone = v => JSON.parse(JSON.stringify(v));
const clamp01 = x => Math.max(0, Math.min(1, x));

// ---------------------------------------------------------------- creation & migration
export function createGame(options = {}) {
  const g = {
    version: 2,
    players: [{ name: options.heroName || '你', stack: 2000, profile: { name: 'Hero', color: '#e9c982' } },
      ...PROFILES.map(p => ({ name: p.name, stack: 2000, profile: clone(p) }))],
    tableLevel: 'normal', opponentSet: 'normal-v1', tableStates: {}, normalArrivals: 0, normalPromotedChips: 0,
    smallBlind: 10, bigBlind: 20, straddle: 0, chipUnit: 10, button: 0, smallBlindSeat: 1, bigBlindSeat: 2, straddleSeat: -1,
    actor: -1, street: 'complete', board: [], deck: [], pot: 0, currentBet: 0, minRaise: 20, pending: [], actedAt: Array(SEATS).fill(null),
    handNo: 0, history: [], heroDecisions: [], result: null, notice: '',
    stats: Array.from({ length: SEATS }, emptyStats),
  };
  for (const p of g.players) Object.assign(p, { hole: [], folded: false, allIn: false, bet: 0, total: 0, lastAction: '' });
  if (Number.isInteger(options.seed)) g.seedState = options.seed >>> 0;
  if (options.rng) Object.defineProperty(g, '_rng', { value: options.rng, configurable: true, enumerable: false });
  ensureExpertSeats(g, options.rng || Math.random);
  return g;
}

/** Bring a game loaded from any earlier save up to date (idempotent). */
export function migrateGame(g) {
  if (!g || !Array.isArray(g.players)) return g;
  if (!Array.isArray(g.stats)) g.stats = Array.isArray(g.publicReads) ? g.publicReads.map(migrateReads) : Array.from({ length: SEATS }, emptyStats);
  g.stats = normalizeStats(g.stats, SEATS);
  delete g.publicReads; delete g.publicReadCursor; delete g.deepTree; delete g.rngState;
  for (const state of Object.values(g.tableStates || {})) {
    if (state && !state.stats) state.stats = Array.isArray(state.publicReads) ? state.publicReads.map(migrateReads) : undefined;
    if (state) { delete state.publicReads; delete state.publicReadCursor; }
  }
  if (!g.chipUnit) g.chipUnit = 10;
  if (!Array.isArray(g.pending)) g.pending = [];
  if (!Array.isArray(g.actedAt)) g.actedAt = Array(SEATS).fill(null);
  if (!Number.isFinite(g.straddle)) g.straddle = 0;
  g.version = 2;
  // A hand that finished under an old version is already settled; mark it so we never re-process it.
  if (g.street === 'complete' && g.result && !g.result.processed) g.result.processed = true;
  ensureExpertSeats(g);
  return g;
}

export function ensureExpertSeats(g, rng = Math.random) {
  const valid = Array.isArray(g.expertSeats) && g.expertSeats.length === 2 && new Set(g.expertSeats).size === 2 && g.expertSeats.every(s => Number.isInteger(s) && s >= 1 && s < SEATS);
  if (valid) return g.expertSeats;
  const first = 1 + Math.floor(rng() * (SEATS - 1));
  let second = 1 + Math.floor(rng() * (SEATS - 2));
  if (second >= first) second++;
  g.expertSeats = [first, second].sort((a, b) => a - b);
  return g.expertSeats;
}

// ---------------------------------------------------------------- table changes
function promoteNormalOpponents(g) {
  const used = new Set(g.players.map(p => p.name));
  let promoted = 0;
  for (let seat = 1; seat < SEATS; seat++) {
    const leaving = g.players[seat];
    if (leaving.stack < PROMOTION_STACK) continue;
    let arrival = g.normalArrivals || 0, name;
    do { name = NORMAL_REPLACEMENT_NAMES[arrival++ % NORMAL_REPLACEMENT_NAMES.length]; } while (used.has(name));
    used.add(name); g.normalArrivals = arrival;
    g.normalPromotedChips = (g.normalPromotedChips || 0) + leaving.stack;
    const template = PROFILES[(arrival - 1) % PROFILES.length];
    g.players[seat] = { name, stack: 2000, profile: { ...clone(template), name }, hole: [], folded: false, allIn: false, bet: 0, total: 0, lastAction: '' };
    g.stats[seat] = emptyStats();
    promoted++;
  }
  return promoted;
}

function changeOpponents(g, level) {
  const current = levelOfSet(g.opponentSet || 'normal-v1');
  const target = LEVELS[level].set;
  if ((g.opponentSet || 'normal-v1') === target) { g.opponentSet = target; return false; }
  g.tableStates ||= {};
  g.tableStates[current] = clone({
    opponents: g.players.slice(1).map(({ name, stack, profile, tilt }) => ({ name, stack, profile, tilt })),
    stats: g.stats.slice(1), heroStats: g.stats[0], expertSeats: g.expertSeats, button: g.handNo ? g.button : SEATS - 1,
  });
  const saved = g.tableStates[level];
  const valid = Array.isArray(saved?.opponents) && saved.opponents.length === SEATS - 1 && saved.opponents.every(p => typeof p.name === 'string' && Number.isSafeInteger(p.stack) && p.stack >= 0);
  const L = LEVELS[level];
  const start = level === 'kpc-squid' ? kpcBuyIn(g) : L.start;
  const opponents = valid ? saved.opponents : L.roster.map(p => ({ name: p.name, stack: start, profile: clone(p) }));
  g.players = [g.players[0], ...opponents.map(p => ({ ...p, hole: [], folded: false, allIn: false, bet: 0, total: 0, lastAction: '' }))];
  g.opponentSet = target;
  g.button = valid ? saved.button : g.handNo ? SEATS - 1 : 0;
  // Each table keeps its own observations of its own players; the hero's record follows the table too.
  const savedStats = valid && Array.isArray(saved.stats) ? normalizeStats([saved.heroStats || emptyStats(), ...saved.stats], SEATS) : null;
  g.stats = savedStats || Array.from({ length: SEATS }, emptyStats);
  g.expertSeats = valid ? saved.expertSeats : undefined;
  delete g.tableStates[level];
  ensureExpertSeats(g);
  return true;
}

function normalizeChips(g) {
  const unit = 10;
  const parts = g.players.map((p, seat) => ({ seat, rem: p.stack % unit }));
  const loose = parts.reduce((s, p) => s + p.rem, 0);
  if (!loose) return false;
  if (loose % unit) throw new Error('旧版筹码总额不是 10 的倍数，无法无损兑换。');
  for (const p of g.players) p.stack = Math.floor(p.stack / unit) * unit;
  parts.sort((a, b) => b.rem - a.rem || a.seat - b.seat);
  for (let i = 0; i < loose / unit; i++) g.players[parts[i].seat].stack += unit;
  return true;
}

// ---------------------------------------------------------------- hand lifecycle
export function startHand(g) {
  if (g.handNo && g.street !== 'complete') throw new Error('请先完成本局');
  migrateGame(g);
  if (g.street === 'complete' && g.result && !g.result.processed) afterHand(g);
  const converted = normalizeChips(g);
  g.chipUnit = 10;
  const hero = g.players[0];
  if (hero.stack <= 0 && g.squidMode && g.kpcTable) { g.squidMode = false; g.kpcTable = false; }
  const wasAdvanced = ['advanced', 'kpc-squid'].includes(g.tableLevel) || ['advanced-v1', 'kpc-squid-v1'].includes(g.opponentSet);
  const wantKpc = !!(g.squidMode && g.kpcTable && (hero.stack >= KPC_UNLOCK_STACK || (g.tableLevel === 'kpc-squid' && hero.stack > 0)));
  const level = g.multiplayer ? (g.tableLevel || 'normal') : hero.stack <= 0 ? 'normal' : wantKpc ? 'kpc-squid' : wasAdvanced || hero.stack >= PROMOTION_STACK ? 'advanced' : 'normal';
  let promoted = !g.multiplayer && level !== 'normal' && g.opponentSet === 'normal-v1' ? promoteNormalOpponents(g) : 0;
  const changed = g.multiplayer ? false : changeOpponents(g, level);
  g.tableLevel = level;
  // The squid side-game only exists at the KPC table: leaving it (bust, or not enough chips) ends the round.
  if (!g.multiplayer && g.squidMode && level !== 'kpc-squid') { g.squidMode = false; g.kpcTable = false; }
  if (!g.squidMode) resetSquid(g);
  if (level === 'normal' && !g.multiplayer) promoted += promoteNormalOpponents(g);
  const L = LEVELS[level];
  if (!g.multiplayer || !g.customBlinds) {
    g.smallBlind = L.sb; g.bigBlind = L.bb;
    g.straddle = level === 'kpc-squid' && g.kpcStraddle !== false ? L.straddle : 0;
  }
  const rebuyStack = g.multiplayer ? (g.rebuyStack || L.rebuy) : level === 'kpc-squid' ? kpcBuyIn(g) : L.rebuy;
  const rebuys = [], topUps = [];
  for (const [seat, p] of g.players.entries()) {
    if (p.stack <= 0 && !(g.multiplayer && p.human && g.noAutoRebuy)) {
      p.stack = rebuyStack; rebuys.push(p.name);
      if (g.multiplayer) p.rebuys = (p.rebuys || 0) + 1;
      p.tilt = Math.max(p.tilt || 0, 0.2);
    } else if (level === 'kpc-squid' && seat > 0 && !p.human && p.stack < rebuyStack * 0.5) {
      // High-stakes regulars keep a full stack in front of them: top up between hands.
      p.stack = rebuyStack; topUps.push(p.name);
    }
  }
  const notices = [];
  if (changed) notices.push(level === 'kpc-squid' ? `已进入 KPC 无限鱿鱼专场：盲注 100/200 + straddle 400，对手带入 ${kpcBuyIn(g).toLocaleString('en-US')}，单条鱿鱼 5,000。` : level === 'advanced' ? '已进入高阶场：盲注 50/100，对手阵容与观察记录独立。' : '已回到普通桌，恢复本桌对手与观察记录。');
  if (promoted) notices.push(`普通桌 ${promoted} 位对手达到 10,000 筹码后升桌离席，新对手带 2,000 入座。`);
  if (rebuys.length) notices.push(`${rebuys.join('、')} 补码至 ${rebuyStack.toLocaleString('en-US')}。`);
  if (topUps.length) notices.push(`${topUps.join('、')} 把筹码补满到 ${rebuyStack.toLocaleString('en-US')}。`);
  if (converted) notices.push('旧版零散筹码已等值兑换为 10 的整数倍。');
  g.notice = notices.join('');
  g.squidRule = g.squidMode ? 'infinite' : 'none';
  if (g.squidMode) ensureSquidRound(g);
  g.squidLabel = squidLabel(g);
  g.squidEvent = ''; g.squidAward = null;
  dealHand(g);
  if (g.street === 'complete') afterHand(g);
  return g;
}

export function act(g, type, amount, extra = {}) {
  const entry = engineAct(g, type, amount, extra);
  if (g.street === 'complete') afterHand(g);
  return entry;
}

export function resolveRunTwice(g, twice) {
  engineRunTwice(g, twice);
  if (g.street === 'complete') afterHand(g);
  return g;
}

/** Bookkeeping once per finished hand: squid, tilt, public statistics. */
export function afterHand(g) {
  if (!g.result || g.result.processed) return;
  g.result.processed = true;
  if (g.squidMode) {
    const pots = g.result.pots?.length ? g.result.pots : buildPots(g.players);
    const log = (seat, type, amount, extra) => g.history.push({ seat, name: g.players[seat].name, street: 'complete', type, amount, pot: 0, board: [...g.board], ...extra });
    const event = updateSquidRound(g, pots[0], log);
    g.result.squid = { round: g.squidRound, event, award: g.squidAward, settlement: g.squidSettlement, counts: [...g.squidCounts], values: [...g.squidValues], dealt: g.squidDealt, total: g.squidTotal, unit: squidUnit(g) };
    if (event) g.result.summary = g.result.summary.replace(/。你本局/, `（鱿鱼：${event}）。你本局`);
    g.result.heroNet = g.players[0].stack - g.startingStacks[0];
    g.result.heroFinalStack = g.players[0].stack;
  }
  if (g.humanize) g.players.forEach((p, seat) => {
    if (seat === 0 || p.human) return;
    const net = p.stack - (g.startingStacks?.[seat] ?? p.stack);
    const prone = 0.5 + (resolveStyle(p.profile).tiltProne ?? 0.4);
    p.tilt = clamp01((p.tilt || 0) * 0.62 + (net < 0 ? Math.min(0.42, -net / Math.max(1, g.bigBlind * 55)) * prone : -0.07));
  });
  g.stats = normalizeStats(g.stats, SEATS);
  recordHand(g.stats, g);
}

// ---------------------------------------------------------------- bots
/** Everything a bot may know: public state, public statistics, its own two cards. */
export function botView(g, seat = g.actor) {
  const p = g.players[seat];
  const expert = g.tableLevel === 'normal' && (g.expertSeats || []).includes(seat);
  return {
    seat, hole: [...p.hole], board: [...g.board], street: g.street, button: g.button,
    bigBlind: g.bigBlind, straddle: g.straddle || 0, pot: g.pot, currentBet: g.currentBet, minRaise: g.minRaise,
    stack: p.stack, bet: p.bet, total: p.total, legal: legalActions(g), pending: [...(g.pending || [])],
    players: g.players.map((q, s) => ({ seat: s, stack: q.stack, bet: q.bet, total: q.total, folded: q.folded, allIn: q.allIn })),
    history: g.history,
    reads: g.stats,
    ranges: rangesFor(g, g.stats),
    style: resolveStyle(p.profile, { expert }),
    tilt: g.humanize ? p.tilt || 0 : 0,
    squid: g.squidMode ? { bonus: squidPotBonus(g, seat), need: squidNeed(g, seat) } : null,
    tableLevel: g.tableLevel,
  };
}

export function botAction(g, rng = Math.random) {
  if (g.actor < 0 || ['complete', 'runout'].includes(g.street)) return null;
  return chooseAction(botView(g, g.actor), rng);
}

/** Opponents' run-it-twice consent: risk-averse players agree, gamblers prefer once. */
export function runTwiceConsent(g) {
  const live = g.players.filter((p, i) => i > 0 && !p.folded && !p.human);
  const refusers = live.filter(p => {
    const s = resolveStyle(p.profile);
    return s.aggression > 1.45 && s.bluff > 1.6; // maniacs want the gamble
  });
  return { agree: refusers.length === 0, refusers: refusers.map(p => p.name) };
}

function resetSquid(g) {
  for (const key of ['squidCounts', 'squidValues', 'squidDealt', 'squidCarry', 'squidFirstPending', 'squidSettlement', 'squidRound', 'squidTotal', 'squidAward', 'squidEvent']) delete g[key];
}

export function heroTotalChips(g) {
  return (g.players?.[0]?.stack || 0) + (g.street !== 'complete' ? g.players?.[0]?.total || 0 : 0);
}
