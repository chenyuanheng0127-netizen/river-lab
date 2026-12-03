// Table / session layer on top of the hand engine:
// rosters, table levels (normal → advanced → KPC squid), promotions, rebuys, save migration,
// post-hand bookkeeping (squid, tilt, statistics) and the bot entry point.

import { dealHand, act as engineAct, legalActions, resolveRunTwice as engineRunTwice, showHand as engineShowHand, SEATS, positionOf, POSITIONS, STREET_LABELS, buildPots, seatedSeats, actingSeats, nextSeat, tableRandom } from './engine.mjs';
import { parseCard, shuffled } from './cards.mjs';
import { PROFILES, ROOKIE_PROFILES, ADVANCED_PROFILES, KPC_SQUID_PROFILES, GPC_SQUID_PROFILES, CAREER_CAST, NORMAL_REPLACEMENT_NAMES, resolveStyle } from './personalities.mjs';
import { emptyStats, migrateReads, normalizeStats, recordHand } from './stats.mjs';
import { ensureSquidRound, squidLabel, squidPotBonus, squidNeed, updateSquidRound, squidUnit, squidValue, nextSquidAward } from './squid.mjs';
import { rangesFor } from './ranges.mjs';
import { chooseAction } from './strategy.mjs';

export { legalActions, positionOf, POSITIONS, STREET_LABELS, PROFILES, ROOKIE_PROFILES, ADVANCED_PROFILES, KPC_SQUID_PROFILES, GPC_SQUID_PROFILES, CAREER_CAST, squidLabel, squidUnit, nextSquidAward, seatedSeats };

export const PROMOTION_STACK = 10000;
export const KPC_UNLOCK_STACK = 10000;
export const KPC_DEFAULT_STACK = 200000;
export const KPC_BUY_INS = [50000, 100000, 200000, 500000];
/** GPC buy-in depth chosen in settings (200,000 = 1,000 big blinds by default). */
export const kpcBuyIn = g => KPC_BUY_INS.includes(g?.kpcBuyIn) ? g.kpcBuyIn : KPC_DEFAULT_STACK;
export const LEVELS = {
  rookie: { label: '自由模式 · 新手休闲', short: '新手桌', sb: 10, bb: 20, straddle: 0, start: 2000, rebuy: 2000, roster: ROOKIE_PROFILES, set: 'rookie-v1', tableTier: 'rookie', desc: '温和尺度与跟注型对手为主，轻松练牌感' },
  normal: { label: '自由模式 · 标准常客', short: '标准桌', sb: 10, bb: 20, straddle: 0, start: 2000, rebuy: 2000, roster: PROFILES, set: 'normal-v1', tableTier: null, desc: '紧凶常客、松凶刺头与粘池高手同桌，具备扎实读牌与阻断意识' },
  advanced: { label: '自由模式 · 职业高阶', short: '高阶场', sb: 50, bb: 100, straddle: 0, start: 10000, rebuy: 10000, roster: ADVANCED_PROFILES, set: 'advanced-v1', tableTier: 'pro', desc: '职业鲨鱼同桌，多尺度极化、牌面优势推演与动态剥削反制' },
  master: { label: '自由模式 · 传奇大师', short: '大师场', sb: 100, bb: 200, straddle: 0, start: 40000, rebuy: 40000, roster: GPC_SQUID_PROFILES, set: 'master-v1', tableTier: 'genius', desc: 'Tom Dwan、Tony Lin、老臧等世界顶流同桌，全街 EV 树深度博弈' },
  'kpc-squid': { label: 'GPC 无限鱿鱼专场', short: 'GPC 鱿鱼', sb: 100, bb: 200, straddle: 400, start: KPC_DEFAULT_STACK, rebuy: KPC_DEFAULT_STACK, roster: GPC_SQUID_PROFILES, set: 'kpc-squid-v1', tableTier: 'genius', desc: '单条鱿鱼 5,000 · 阶梯倍乘' },
};
const levelOfSet = set => (
  set === 'kpc-squid-v1' ? 'kpc-squid'
    : set === 'master-v1' ? 'master'
      : set === 'advanced-v1' ? 'advanced'
        : set === 'rookie-v1' ? 'rookie'
          : 'normal'
);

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

function opponentBaseStack(g, level) {
  const L = LEVELS[level] || LEVELS.normal;
  if (level === 'kpc-squid') return kpcBuyIn(g);
  if (g.freeMode && g.squidMode) {
    return level === 'master' ? kpcBuyIn(g) : Math.max(L.start, L.bb * 250);
  }
  return L.start;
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
  const start = opponentBaseStack(g, level);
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
  g.chipUnit = g.tournament ? (g.chipUnit || 10) : 10;
  // Tournament / Career / Puzzle tables manage their own roster, blinds, antes and eliminations (no auto-rebuy).
  if (g.tournament) {
    g.notice = g.notice || '';
    g.squidRule = g.squidMode ? 'infinite' : 'none';
    if (g.squidMode) ensureSquidRound(g);
    g.squidLabel = squidLabel(g);
    g.squidEvent = ''; g.squidAward = null;
    dealHand(g);
    if (g.street === 'complete') afterHand(g);
    return g;
  }
  if (g.freeMode && !g.multiplayer) {
    const diff = g.cashDifficulty && LEVELS[g.cashDifficulty] && g.cashDifficulty !== 'kpc-squid' ? g.cashDifficulty : 'normal';
    g.cashDifficulty = diff;
    const changed = changeOpponents(g, diff);
    g.tableLevel = diff;
    g.tableTier = LEVELS[diff]?.tableTier || null;
    if (!g.squidMode) resetSquid(g);
    const L = LEVELS[diff];
    g.smallBlind = L.sb;
    g.bigBlind = L.bb;
    g.straddle = (g.squidMode && diff === 'master' && g.kpcStraddle !== false) ? 400 : (L.straddle || 0);
    const oppRebuy = opponentBaseStack(g, diff);
    const heroRelief = 2000;
    const rebuys = [], topUps = [];
    for (const [seat, p] of g.players.entries()) {
      if (seat === 0) {
        if (p.stack <= 0) {
          p.stack = heroRelief;
          rebuys.push(`${p.name}（救济补码 ${heroRelief.toLocaleString('en-US')}）`);
        }
        continue;
      }
      if (p.stack <= 0) {
        p.stack = oppRebuy; rebuys.push(p.name);
        p.tilt = Math.max(p.tilt || 0, 0.2);
      } else if ((diff === 'master' || g.squidMode) && !p.human && p.stack < oppRebuy * 0.5) {
        p.stack = oppRebuy; topUps.push(p.name);
      }
    }
    const notices = [];
    if (changed) notices.push(`已入座${L.label}：盲注 ${L.sb}/${L.bb}${g.straddle ? ` + straddle ${g.straddle}` : ''}${g.squidMode ? `，单条鱿鱼 ${squidUnit(g).toLocaleString('en-US')}` : ''}。`);
    if (rebuys.length) notices.push(`${rebuys.join('、')} 补码入座。`);
    if (topUps.length) notices.push(`${topUps.join('、')} 把筹码补满到 ${oppRebuy.toLocaleString('en-US')}。`);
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
  const hero = g.players[0];
  if (hero.stack <= 0 && g.squidMode && g.kpcTable) { g.squidMode = false; g.kpcTable = false; }
  const wasAdvanced = ['advanced', 'kpc-squid'].includes(g.tableLevel) || ['advanced-v1', 'kpc-squid-v1'].includes(g.opponentSet);
  const wantKpc = !!(g.squidMode && g.kpcTable && (hero.stack >= KPC_UNLOCK_STACK || (g.tableLevel === 'kpc-squid' && hero.stack > 0)));
  const lockedDiff = !g.multiplayer && !wantKpc && g.cashDifficulty && LEVELS[g.cashDifficulty] ? g.cashDifficulty : null;
  const level = g.multiplayer
    ? (g.tableLevel || 'normal')
    : lockedDiff
      ? lockedDiff
      : hero.stack <= 0
        ? 'normal'
        : wantKpc
          ? 'kpc-squid'
          : wasAdvanced || hero.stack >= PROMOTION_STACK
            ? 'advanced'
            : 'normal';
  let promoted = !g.multiplayer && !lockedDiff && level !== 'normal' && g.opponentSet === 'normal-v1' ? promoteNormalOpponents(g) : 0;
  const changed = g.multiplayer ? false : changeOpponents(g, level);
  g.tableLevel = level;
  g.tableTier = LEVELS[level]?.tableTier || null;
  // The squid side-game only exists at the KPC table: leaving it (bust, or not enough chips) ends the round.
  if (!g.multiplayer && g.squidMode && level !== 'kpc-squid') { g.squidMode = false; g.kpcTable = false; }
  if (!g.squidMode) resetSquid(g);
  if (level === 'normal' && !g.multiplayer && !lockedDiff) promoted += promoteNormalOpponents(g);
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
    } else if ((level === 'kpc-squid' || level === 'master') && seat > 0 && !p.human && p.stack < rebuyStack * 0.5) {
      // High-stakes regulars keep a full stack in front of them: top up between hands.
      p.stack = rebuyStack; topUps.push(p.name);
    }
  }
  const notices = [];
  if (changed) notices.push(level === 'kpc-squid' ? `已进入 GPC 无限鱿鱼专场：盲注 100/200 + straddle 400，对手带入 ${kpcBuyIn(g).toLocaleString('en-US')}，单条鱿鱼 5,000。` : `已切换至${L.label}：盲注 ${L.sb}/${L.bb}。`);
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

/** Voluntarily expose a bluff after everyone folds; tilts recent folders (especially ego-heavy opponents). */
export function showBluff(g, seat = 0) {
  const ok = engineShowHand(g, seat);
  if (!ok) return false;
  const folders = new Set(g.history.filter(h => h.type === 'fold' && h.seat !== seat && h.street !== 'preflop').map(h => h.seat));
  for (const s of folders) {
    const p = g.players[s];
    if (!p || p.human) continue;
    const prone = resolveStyle(p.profile).tiltProne ?? 0.4;
    p.tilt = clamp01((p.tilt || 0) + 0.25 + prone * 0.35);
  }
  return true;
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
  const expert = g.tableLevel === 'normal' && !g.tournament && (g.expertSeats || []).includes(seat);
  const style = resolveStyle(p.profile, { expert, tableTier: g.tableTier || null });
  let collusion = null;
  if (style.collusionTeam && g.collusionActive) {
    const partnerIdx = g.players.findIndex((q, i) => i !== seat && !q.busted && resolveStyle(q.profile).collusionTeam === style.collusionTeam);
    if (partnerIdx >= 0 && g.players[partnerIdx].hole?.length === 2) {
      collusion = { partnerSeat: partnerIdx, partnerHole: [...g.players[partnerIdx].hole] };
    }
  }
  const icm = typeof g.getIcmContext === 'function' ? g.getIcmContext(g, seat) : (g.icmContext?.[seat] || null);
  const bounty = typeof g.getBountyContext === 'function' ? g.getBountyContext(g, seat) : (g.bountyContext?.[seat] || null);
  return {
    seat, hole: [...p.hole], board: [...g.board], street: g.street, button: g.button,
    bigBlind: g.bigBlind, straddle: g.straddle || 0, ante: g.ante || 0, pot: g.pot, currentBet: g.currentBet, minRaise: g.minRaise,
    stack: p.stack, bet: p.bet, total: p.total, legal: legalActions(g), pending: [...(g.pending || [])],
    players: g.players.map((q, s) => ({ seat: s, stack: q.stack, bet: q.bet, total: q.total, folded: q.folded, allIn: q.allIn, busted: !!q.busted })),
    history: g.history,
    reads: g.stats,
    ranges: rangesFor(g, g.stats),
    style,
    tilt: g.humanize ? p.tilt || 0 : 0,
    squid: g.squidMode ? { bonus: squidPotBonus(g, seat), need: squidNeed(g, seat) } : null,
    icm,
    bounty,
    collusion,
    tableLevel: g.tableLevel,
    handNo: g.handNo || 0,
    tableTier: g.tableTier || null,
    difficultyTier: g.difficultyTier || null,
  };
}

export function botAction(g, rng = Math.random) {
  if (g.actor < 0 || ['complete', 'runout'].includes(g.street)) return null;
  if (g.activeScriptedHand) {
    const spec = g.activeScriptedHand;
    const legal = legalActions(g);
    const unit = g.chipUnit || 10;
    const heroAlive = !g.players[0]?.folded;
    if (spec.forceOpenRaiseSeat === g.actor && g.street === 'preflop' && g.currentBet === g.bigBlind && legal.canRaise) {
      const target = Math.round((g.bigBlind * 3) / unit) * unit;
      return { type: 'raise', amount: Math.min(legal.maxRaiseTo, Math.max(legal.minRaiseTo, target)), reason: 'scripted tutorial open' };
    }
    if (Array.isArray(spec.scriptedFoldSeats) && spec.scriptedFoldSeats.includes(g.actor)) {
      return { type: legal.canCheck ? 'check' : 'fold', reason: 'scripted tutorial clear' };
    }
    if (heroAlive && spec.scriptedBetPlan?.seat === g.actor && g.street !== 'preflop') {
      const frac = spec.scriptedBetPlan.streets?.[g.street];
      if (legal.toCall === 0) {
        if (frac > 0 && legal.canRaise) {
          const betAmt = Math.round((g.pot * frac) / unit) * unit;
          const target = g.players[g.actor].bet + Math.max(g.bigBlind, betAmt);
          return { type: 'raise', amount: Math.min(legal.maxRaiseTo, Math.max(legal.minRaiseTo, target)), reason: 'scripted tutorial probe' };
        }
        if (legal.canCheck) return { type: 'check', reason: 'scripted tutorial checkback' };
      } else if (legal.toCall <= Math.max(g.bigBlind * 4, g.pot * 1.35)) {
        return { type: 'call', reason: 'scripted tutorial stay' };
      }
    }
    if (heroAlive && Array.isArray(spec.scriptedCallSeats) && spec.scriptedCallSeats.includes(g.actor)) {
      if (g.street === 'preflop') {
        if (legal.toCall > 0 && legal.toCall <= g.bigBlind * 6) return { type: 'call', reason: 'scripted tutorial preflop call' };
        if (legal.canCheck) return { type: 'check', reason: 'scripted tutorial check' };
      } else {
        if (legal.toCall === 0 && Array.isArray(spec.scriptedCheckSeats) && spec.scriptedCheckSeats.includes(g.actor) && legal.canCheck) {
          return { type: 'check', reason: 'scripted tutorial check' };
        }
        if (legal.toCall > 0 && legal.toCall <= Math.max(g.bigBlind * 4, g.pot * 1.35)) {
          return { type: 'call', reason: 'scripted tutorial value call' };
        }
      }
    }
  }
  if (g.isCollusionShowcaseHand) {
    const actorP = g.players[g.actor];
    const legal = legalActions(g);
    const style = resolveStyle(actorP?.profile);
    if (style.collusionTeam === 'beverly') {
      const unit = g.chipUnit || 10;
      if (actorP.name === 'Marcus') {
        g.lastCollusionTell = { seat: g.actor, kind: g.street === 'preflop' ? 'chip_touch' : 'check_pause', actor: 'Marcus' };
        if (g.street === 'preflop' && legal.toCall > 0 && legal.toCall <= g.bigBlind * 6) {
          return { type: 'call', reason: 'collusion flat trap' };
        }
        if (g.street === 'preflop' && legal.toCall === 0 && legal.canRaise) {
          const openAmt = Math.min(legal.maxRaiseTo, Math.max(legal.minRaiseTo, g.bigBlind * 2.5));
          return { type: 'raise', amount: Math.round(openAmt / unit) * unit, reason: 'collusion probe open' };
        }
        return { type: legal.canCheck ? 'check' : (legal.toCall <= g.bigBlind * 4 ? 'call' : 'fold'), reason: 'collusion check pause' };
      }
      // Back partner (Sora or 黎姐) executes the coordinated squeeze!
      g.lastCollusionTell = { seat: g.actor, kind: 'drink_pass', actor: actorP.name };
      if (legal.canRaise && (g.street === 'preflop' || g.street === 'flop')) {
        const base = Math.max(g.currentBet || g.bigBlind, g.bigBlind * 2.5);
        const squeezeTo = Math.round((base * 3.8 + g.pot * 0.45) / unit) * unit;
        const clamped = Math.min(legal.maxRaiseTo, Math.max(legal.minRaiseTo, squeezeTo));
        return { type: 'raise', amount: clamped, reason: 'collusion squeeze' };
      }
      return { type: legal.toCall > 0 ? 'call' : 'check', reason: 'collusion stay in' };
    }
    if (legal.toCall > g.bigBlind) return { type: 'fold', reason: 'collusion clear way' };
    return { type: legal.canCheck ? 'check' : 'fold', reason: 'collusion clear way' };
  }
  if (g.isCoolerClimaxHand) {
    const actorP = g.players[g.actor];
    const legal = legalActions(g);
    if (actorP?.profile?.id === 'elenaTrap' || actorP?.name === 'Elena') {
      g.lastCollusionTell = { seat: g.actor, kind: 'drink_pass', actor: actorP.name };
      if (g.street === 'river' && legal.canRaise) return { type: 'raise', amount: legal.maxRaiseTo, reason: 'cooler river jam' };
      if (legal.toCall === 0 && legal.canRaise) {
        const unit = g.chipUnit || 10;
        const target = Math.round((g.pot * 0.65 + g.bigBlind * 2.5) / unit) * unit;
        return { type: 'raise', amount: Math.min(legal.maxRaiseTo, Math.max(legal.minRaiseTo, target)), reason: 'cooler build pot' };
      }
      return { type: legal.toCall > 0 ? 'call' : 'check', reason: 'cooler stay in' };
    }
    if (actorP?.name === 'Marcus' && g.street === 'preflop' && legal.toCall > 0 && legal.toCall <= g.bigBlind * 4) {
      g.lastCollusionTell = { seat: g.actor, kind: 'chip_touch', actor: 'Marcus' };
      return { type: 'call', reason: 'collusion flat trap' };
    }
    if (legal.toCall > g.bigBlind) return { type: 'fold', reason: 'cooler clear way' };
    return { type: legal.canCheck ? 'check' : 'fold', reason: 'cooler clear way' };
  }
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

/**
 * Construct a real, playable poker engine game state from a puzzle's `playableSpot`.
 * Hero is always seat 0 and acts immediately; chip totals, pot, history, RangeTracker,
 * and a 52-card-unique deck are completely consistent so `act()` -> `botAction()` -> `finish()`
 * executes natively with exact chip conservation.
 */
export function createPlayableSpotGame(spot, options = {}) {
  if (!spot || !Array.isArray(spot.heroCards) || spot.heroCards.length !== 2) {
    throw new Error('无效的残局场景配置');
  }
  const sb = spot.blinds?.sb || spot.smallBlind || 50;
  const bb = spot.blinds?.bb || spot.bigBlind || 100;
  const ante = spot.blinds?.ante || spot.ante || 0;
  const straddle = spot.blinds?.straddle || spot.straddle || 0;
  const chipUnit = spot.chipUnit || 10;
  const board = (spot.board || []).map(c => (typeof c === 'number' ? c : parseCard(c)));
  const heroHole = spot.heroCards.map(c => (typeof c === 'number' ? c : parseCard(c)));
  if (heroHole.some(c => c < 0 || c > 51) || board.some(c => c < 0 || c > 51)) {
    throw new Error('残局牌面包含无效扑克牌');
  }
  const street = spot.street || (board.length === 0 ? 'preflop' : board.length === 3 ? 'flop' : board.length === 4 ? 'turn' : 'river');
  const poolRoster = [...PROFILES, ...ADVANCED_PROFILES, ...GPC_SQUID_PROFILES];
  const seatMap = new Map((spot.seats || []).map(s => [s.seat, s]));

  const resolveSpotProfile = (seatSpec, seatIdx) => {
    if (seatIdx === 0) return { name: 'Hero', color: '#e9c982' };
    if (seatSpec.castId && CAREER_CAST[seatSpec.castId]) return clone(CAREER_CAST[seatSpec.castId]);
    const hit = poolRoster.find(p => p.name === seatSpec.name);
    if (hit) return clone(hit);
    const tpl = ADVANCED_PROFILES[seatIdx % ADVANCED_PROFILES.length];
    return { ...clone(tpl), name: seatSpec.name || tpl.name };
  };

  const players = Array.from({ length: SEATS }, (_, s) => {
    const spec = seatMap.get(s);
    if (!spec) {
      return { name: `空位 ${s}`, stack: 0, profile: { name: `空位 ${s}`, color: '#555' }, hole: [], folded: true, allIn: false, bet: 0, total: 0, lastAction: '', busted: true, out: true };
    }
    const prof = resolveSpotProfile(spec, s);
    return {
      name: spec.name || prof.name,
      stack: spec.stack ?? 0,
      profile: prof,
      hole: [],
      folded: !!spec.folded,
      allIn: !!spec.allIn || (spec.stack === 0 && !spec.folded),
      bet: spec.bet ?? 0,
      total: spec.total ?? 0,
      lastAction: spec.lastAction || '',
      busted: !!spec.busted,
      out: !!spec.out,
    };
  });
  players[0].hole = heroHole;

  // Replay priorActions to build exact g.history, pot, and per-seat totals
  const history = [];
  const computedTotal = Array(SEATS).fill(0);
  const computedBet = Array(SEATS).fill(0);
  let histPot = 0;
  let histStreet = 'preflop';
  let histBoard = [];
  let maxStreetBet = 0;
  let lastRaiseInc = bb;

  for (const actEntry of (spot.priorActions || [])) {
    if (actEntry.type === 'street') {
      histStreet = actEntry.street || histStreet;
      histBoard = (actEntry.board || []).map(c => (typeof c === 'number' ? c : parseCard(c)));
      computedBet.fill(0);
      maxStreetBet = 0;
      lastRaiseInc = bb;
      history.push({ seat: -1, name: '', street: histStreet, type: 'street', amount: 0, pot: histPot, board: [...histBoard] });
      continue;
    }
    const s = actEntry.seat;
    const p = players[s];
    if (!p) continue;
    const amt = actEntry.amount || 0;
    if (actEntry.type === 'ante') {
      computedTotal[s] += amt;
      histPot += amt;
      history.push({ seat: s, name: p.name, street: actEntry.street || histStreet, type: 'ante', amount: amt, pot: histPot, board: [...histBoard], label: actEntry.label || `Ante ${amt}`, allIn: !!actEntry.allIn });
    } else if (actEntry.type === 'blind') {
      computedTotal[s] += amt;
      computedBet[s] += amt;
      histPot += amt;
      maxStreetBet = Math.max(maxStreetBet, computedBet[s]);
      history.push({ seat: s, name: p.name, street: actEntry.street || histStreet, type: 'blind', amount: amt, pot: histPot, board: [...histBoard], label: actEntry.label || 'Blind', allIn: !!actEntry.allIn });
    } else if (actEntry.type === 'fold') {
      history.push({ seat: s, name: p.name, street: actEntry.street || histStreet, type: 'fold', amount: 0, pot: histPot, board: [...histBoard] });
    } else if (actEntry.type === 'check') {
      history.push({ seat: s, name: p.name, street: actEntry.street || histStreet, type: 'check', amount: 0, pot: histPot, board: [...histBoard] });
    } else if (actEntry.type === 'call') {
      computedTotal[s] += amt;
      computedBet[s] += amt;
      histPot += amt;
      history.push({ seat: s, name: p.name, street: actEntry.street || histStreet, type: 'call', amount: amt, pot: histPot, board: [...histBoard], allIn: !!actEntry.allIn });
    } else if (actEntry.type === 'raise') {
      const prevBet = maxStreetBet;
      const raiseTo = actEntry.raiseTo ?? (computedBet[s] + amt);
      const contrib = raiseTo - computedBet[s];
      computedTotal[s] += contrib;
      computedBet[s] = raiseTo;
      histPot += contrib;
      if (raiseTo - prevBet >= lastRaiseInc) lastRaiseInc = raiseTo - prevBet;
      maxStreetBet = Math.max(maxStreetBet, raiseTo);
      history.push({ seat: s, name: p.name, street: actEntry.street || histStreet, type: 'raise', amount: contrib, pot: histPot, board: [...histBoard], raiseTo, bet: prevBet === 0, allIn: !!actEntry.allIn });
    }
  }

  for (let s = 0; s < SEATS; s++) {
    const spec = seatMap.get(s);
    if (!spec) continue;
    if (spec.total != null) players[s].total = spec.total;
    else if (computedTotal[s] > 0) players[s].total = computedTotal[s];
    if (spec.bet == null) players[s].bet = computedBet[s];
  }

  const totalSum = players.reduce((acc, p) => acc + (p.total || 0), 0);
  const pot = spot.pot ?? totalSum;
  // Ensure exact chip conservation between sum(p.total) and g.pot even if a spot omits explicit preflop totals
  if (totalSum !== pot && pot > totalSum) {
    const diff = pot - totalSum;
    const active = players.filter(p => !p.busted && !p.out);
    if (active.length) {
      const each = Math.floor(diff / active.length);
      let rem = diff - each * active.length;
      for (const p of active) {
        p.total += each + (rem > 0 ? 1 : 0);
        if (rem > 0) rem--;
      }
    }
  }

  const button = spot.buttonSeat ?? 0;
  const seated = players.flatMap((p, i) => (p.busted || p.out) ? [] : [i]);
  const sbSeat = seated.length === 2 ? button : nextSeat(button, seated);
  const bbSeat = nextSeat(sbSeat, seated);
  const currentBet = spot.currentBet ?? Math.max(players[0].bet + (spot.toCall || 0), ...players.map(p => p.bet || 0));

  const g = {
    version: 2,
    tournament: true,
    isEndgameSpot: true,
    endgameId: spot.id || null,
    tableLevel: spot.squidMode ? 'kpc-squid' : (spot.tableLevel || 'advanced'),
    tableTier: spot.tableTier || 'pro',
    difficultyTier: spot.difficultyTier || 4,
    opponentSet: spot.squidMode ? 'kpc-squid-v1' : 'advanced-v1',
    tableStates: {},
    smallBlind: sb,
    bigBlind: bb,
    ante,
    straddle,
    chipUnit,
    button,
    smallBlindSeat: sbSeat,
    bigBlindSeat: bbSeat,
    straddleSeat: -1,
    actor: 0,
    street,
    board,
    deck: [],
    pot,
    currentBet,
    minRaise: spot.minRaise || Math.max(bb, lastRaiseInc),
    pending: [],
    actedAt: Array(SEATS).fill(null),
    handNo: 1,
    handUid: `endgame-${spot.id || 'spot'}-${Date.now().toString(36)}`,
    sessionKey: `endgame-${spot.id || 'spot'}`,
    history,
    heroDecisions: [],
    result: null,
    notice: '',
    humanize: true,
    dealerType: spot.dealerType || 'human',
    players,
    startingStacks: players.map(p => p.stack + p.total),
    stats: Array.from({ length: SEATS }, emptyStats),
    squidMode: !!spot.squidMode,
    kpcTable: !!spot.squidMode,
  };

  if (Number.isInteger(options.seed)) g.seedState = options.seed >>> 0;
  if (options.rng) Object.defineProperty(g, '_rng', { value: options.rng, configurable: true, enumerable: false });
  const rng = () => tableRandom(g);

  // Assign fixed or random non-overlapping villain hole cards and build valid 52-card-unique deck
  const used = new Set([...heroHole, ...board]);
  for (const [s, spec] of seatMap.entries()) {
    if (s > 0 && Array.isArray(spec.cards) && spec.cards.length === 2) {
      const cards = spec.cards.map(c => (typeof c === 'number' ? c : parseCard(c)));
      players[s].hole = cards;
      cards.forEach(c => used.add(c));
    }
  }
  const rest = Array.from({ length: 52 }, (_, c) => c).filter(c => !used.has(c));
  const pool = shuffled(rng, rest);
  for (let s = 1; s < SEATS; s++) {
    if (!players[s].busted && !players[s].folded && players[s].hole.length === 0) {
      players[s].hole = [pool.pop(), pool.pop()];
    }
  }
  g.deck = pool;

  // Populate pending seats starting with Hero (seat 0)
  const acting = actingSeats(g);
  // When all opponents are already all-in/folded and Hero is the sole remaining acting seat,
  // cap currentBet to Hero's effective commitment so legalActions(g).toCall matches Hero's effective stack.
  if (acting.length === 1 && acting[0] === 0 && g.currentBet > players[0].bet + players[0].stack) {
    g.currentBet = players[0].bet + players[0].stack;
  }
  const currentStreetActs = g.history.filter(h => h.street === street && ['check', 'call', 'raise'].includes(h.type));
  const lastRaiseIdx = currentStreetActs.map(h => h.type).lastIndexOf('raise');
  const actedAfterRaise = new Set(currentStreetActs.slice(lastRaiseIdx + 1).map(h => h.seat));
  const pending = acting.filter(s => s === 0 || players[s].bet < currentBet || (currentBet === 0 && !actedAfterRaise.has(s)));
  g.pending = pending.length ? pending : [0];

  if (g.squidMode) {
    g.squidRule = 'infinite';
    g.squidRound = 1;
    g.squidRewardScale = 10;
    g.squidTotal = spot.squidTotal || (seated.length + 4);
    g.squidDealt = spot.squidDealt ?? Math.max(0, g.squidTotal - 2);
    g.squidCarry = 0;
    g.squidFirstPending = false;
    g.squidCounts = Array(SEATS).fill(0);
    g.squidValues = Array(SEATS).fill(0);
    for (const [s, spec] of seatMap.entries()) {
      const cnt = spec.squidCount || 0;
      g.squidCounts[s] = cnt;
      for (let i = 1; i <= cnt; i++) g.squidValues[s] += squidValue(g, i);
    }
    g.squidLabel = squidLabel(g);
  }

  return g;
}
