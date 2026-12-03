// Pure Tournament & Special-Stage Engine on top of core/engine.mjs.
// Supports SNG, Multi-Table MTT (with outer-table simulation & table balancing),
// 6-Max, PKO Progressive Bounty, Mystery Bounty, Satellite Qualifier,
// 1,000BB GPC Squid High Roller, Featured Cash Table, 1v1 Heads-Up Series,
// and the Beverly Hills Collusion Trap.

import { SEATS, seatedSeats, tableRandom } from './engine.mjs';
import { createGame, startHand } from './table.mjs';
import { CAREER_CAST, PROFILES, ADVANCED_PROFILES, GPC_SQUID_PROFILES } from './personalities.mjs';
import { emptyStats, summarize } from './stats.mjs';
import { shuffled, parseCard } from './cards.mjs';
import { GOD_HANDS } from './story/canon-v4.mjs';

const clone = v => JSON.parse(JSON.stringify(v));
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
export const isTrapSora = p => p?.profile?.id === 'elenaTrap' || p?.name === 'Elena';

// Standard slow tournament blind structure (scaled by starting stack / baseBB).
export function buildBlindSchedule(baseBB = 100, levels = 14) {
  const mults = [1, 1.5, 2, 3, 4, 6, 8, 10, 15, 20, 30, 40, 60, 80, 100];
  return Array.from({ length: levels }, (_, i) => {
    const bb = Math.max(20, Math.round((baseBB * (mults[i] || mults.at(-1) * 1.5)) / 10) * 10);
    const sb = Math.max(10, Math.round((bb / 2) / 10) * 10);
    const ante = i >= 2 ? Math.max(10, Math.round((bb * 0.125) / 10) * 10) : 0;
    return { level: i + 1, sb, bb, ante };
  });
}

// ---------------------------------------------------------------- ICM math
export function icmEquities(stacks, payouts) {
  const n = stacks.length;
  const total = stacks.reduce((s, x) => s + Math.max(0, x), 0);
  if (total <= 0) return stacks.map(() => 0);
  const active = stacks.map((s, i) => ({ i, s: Math.max(0, s) })).filter(x => x.s > 0);
  const k = Math.min(active.length, payouts.length);
  const eq = Array(n).fill(0);
  if (k === 0) return eq;
  if (active.length === 1) { eq[active[0].i] = payouts[0] || 0; return eq; }

  const maxExact = Math.min(k, 4);
  const remPayoutSum = payouts.slice(maxExact).reduce((a, b) => a + b, 0);

  function walk(depth, remTotal, usedMask, prob) {
    if (prob < 1e-6) return;
    if (depth === maxExact) {
      if (remPayoutSum > 0 && remTotal > 0) {
        for (let a = 0; a < active.length; a++) {
          if (usedMask & (1 << a)) continue;
          eq[active[a].i] += prob * (active[a].s / remTotal) * remPayoutSum;
        }
      }
      return;
    }
    const prize = payouts[depth] || 0;
    for (let a = 0; a < active.length; a++) {
      if (usedMask & (1 << a)) continue;
      const p = active[a].s / remTotal;
      eq[active[a].i] += prob * p * prize;
      if (depth + 1 < k) walk(depth + 1, remTotal - active[a].s, usedMask | (1 << a), prob * p);
    }
  }
  walk(0, total, 0, 1);
  return eq;
}

export function computeBubbleFactor(stacks, payouts, seat, oppSeat, isSatellite = false, totalRemaining = null) {
  if (!payouts?.length) return { bubbleFactor: 1, coverOpp: false, safeStack: false, isSatellite };
  const myStack = stacks[seat] || 0, oppStack = stacks[oppSeat] || 0;
  if (myStack <= 0 || oppStack <= 0) return { bubbleFactor: 1, coverOpp: myStack > oppStack, safeStack: false, isSatellite };
  const base = icmEquities(stacks, payouts)[seat];
  const risk = Math.min(myStack, oppStack);
  const winStacks = stacks.slice(); winStacks[seat] += risk; winStacks[oppSeat] -= risk;
  const loseStacks = stacks.slice(); loseStacks[seat] -= risk; loseStacks[oppSeat] += risk;
  const eqWin = icmEquities(winStacks, payouts)[seat];
  const eqLose = icmEquities(loseStacks, payouts)[seat];
  const gain = Math.max(1e-6, eqWin - base);
  const loss = Math.max(1e-6, base - eqLose);
  const bf = clamp(loss / gain, 1.0, isSatellite ? 4.5 : 2.6);
  const liveStacks = stacks.filter(s => s > 0);
  const remCount = totalRemaining || liveStacks.length;
  const minStack = Math.min(...liveStacks);
  const rank = liveStacks.filter(s => s > myStack).length + 1;
  const safeStack = isSatellite && remCount <= payouts.length + 2 && rank <= payouts.length && myStack >= minStack * 2.5;
  return { bubbleFactor: bf, coverOpp: myStack > oppStack * 1.15, safeStack, isSatellite };
}

// ---------------------------------------------------------------- roster resolver
const GENERIC_REG_NAMES = [
  'Kevin', 'Derek', 'Toby', 'Samir', 'Hao', 'Chloe', 'Nate', 'Jin', 'Rico', 'Mina',
  'Pavel', 'Lukas', 'Tarek', 'Benoit', 'Kenji', 'Owen', 'Dante', 'Yuki', 'Marek', 'Sven',
  'Bruno', 'Liam', 'Hector', 'Devon', 'Caleb', 'Jun', 'Niko', 'Arjun', 'Tomas', 'Felix',
];

export function resolveOpponentProfile(spec, fallbackIndex = 0) {
  const pool = [...PROFILES, ...ADVANCED_PROFILES, ...GPC_SQUID_PROFILES];
  if (typeof spec === 'string') {
    if (CAREER_CAST[spec]) return clone(CAREER_CAST[spec]);
    const hit = pool.find(p => p.name === spec);
    if (hit) return clone(hit);
    const tpl = PROFILES[fallbackIndex % PROFILES.length];
    return { ...clone(tpl), name: spec };
  }
  if (spec && typeof spec === 'object') {
    const known = (spec.id && CAREER_CAST[spec.id]) || pool.find(p => p.name === (spec.name || spec.id));
    const base = known ? clone(known) : clone(ADVANCED_PROFILES[fallbackIndex % ADVANCED_PROFILES.length]);
    return { ...base, ...clone(spec), personality: { ...(base.personality || {}), ...(spec.personality || {}) } };
  }
  return clone(PROFILES[fallbackIndex % PROFILES.length]);
}

export function buildPayouts(fieldSize, buyIn, format = 'mtt', paidPlaces = null, huRounds = 1) {
  const poolShare = format === 'pko' ? 0.5 : format === 'mystery' ? 0.6 : 1;
  const pool = Math.round(fieldSize * buyIn * poolShare);
  if (format === 'satellite') {
    const seats = paidPlaces || Math.max(2, Math.floor(fieldSize / 4));
    const ticket = Math.round(pool / seats);
    return Array(seats).fill(ticket);
  }
  if (format === 'headsup') {
    if (huRounds > 1) return [Math.round(buyIn * Math.pow(2, huRounds) * 0.65), 0];
    return [Math.round(buyIn * 2), 0];
  }
  const spots = paidPlaces || (fieldSize <= 8 ? 3 : fieldSize <= 24 ? 5 : fieldSize <= 48 ? 7 : 9);
  const curves = {
    2: [0.65, 0.35],
    3: [0.50, 0.30, 0.20],
    4: [0.42, 0.27, 0.18, 0.13],
    5: [0.36, 0.24, 0.17, 0.13, 0.10],
    6: [0.33, 0.22, 0.16, 0.12, 0.09, 0.08],
    7: [0.31, 0.20, 0.15, 0.11, 0.09, 0.075, 0.065],
    9: [0.28, 0.18, 0.13, 0.10, 0.08, 0.068, 0.06, 0.052, 0.05],
  };
  const weights = curves[spots] || Array.from({ length: spots }, (_, i) => Math.pow(0.72, i));
  const wSum = weights.reduce((a, b) => a + b, 0);
  return weights.map(w => Math.round((pool * (w / wSum)) / 10) * 10);
}

// ---------------------------------------------------------------- Beverly Hills collusion showcase & cooler decks
export function buildBeverlyCollusionShowcaseDeck(heroSeat, frontSeat, backSeat, seated, button, rng = Math.random, { heroWinsIfBrave = false } = {}) {
  const C = s => 'shdc'.indexOf(s[1]) * 13 + '23456789TJQKA'.indexOf(s[0]);
  // In 3-1 probe (`heroWinsIfBrave: true`), Hero gets A♦ Q♣ and hits top two pair to punish their light blocker squeeze!
  // In 3-2 lethal Hand 1, Hero gets K♠ Q♠ vs back partner's A♥ A♣ squeeze trap after Marcus flat-baits!
  const heroHole = heroWinsIfBrave ? [C('Ad'), C('Qc')] : [C('Ks'), C('Qs')];
  const frontHole = [C('Kd'), C('9d')];
  const backHole = heroWinsIfBrave ? [C('As'), C('5s')] : [C('Ah'), C('Ac')];
  const board = heroWinsIfBrave
    ? [C('Qh'), C('8d'), C('3c'), C('Ac'), C('6s')]
    : [C('Qd'), C('7s'), C('2c'), C('9h'), C('4d')];
  const reserved = new Set([...heroHole, ...frontHole, ...backHole, ...board]);
  let pool = [];
  for (let c = 0; c < 52; c++) if (!reserved.has(c)) pool.push(c);
  pool = shuffled(rng, pool);

  const seatedSet = new Set(seated);
  const dealOrder = [];
  for (let j = 1; j <= SEATS; j++) {
    const s = (button + j) % SEATS;
    if (seatedSet.has(s)) dealOrder.push(s);
  }
  const holePops = [];
  for (let round = 0; round < 2; round++) {
    for (const s of dealOrder) {
      if (s === heroSeat) holePops.push(heroHole[round]);
      else if (s === frontSeat) holePops.push(frontHole[round]);
      else if (s === backSeat) holePops.push(backHole[round]);
      else holePops.push(pool.pop());
    }
  }
  const streetPops = [
    pool.pop(), board[0], board[1], board[2],
    pool.pop(), board[3],
    pool.pop(), board[4],
  ];
  const popSequence = [...holePops, ...streetPops];
  return [...pool, ...popSequence.reverse()];
}

// ---------------------------------------------------------------- cooler deck (Stage 3-2 climax: Straight Flush vs Nut Flush)
export function buildBeverlyCoolerDeck(heroSeat, elenaSeat, seated, button, rng = Math.random) {
  const spec = GOD_HANDS['3-2'];
  const heroHole = spec.heroHole.map(parseCard);
  const elenaHole = spec.villainHole.map(parseCard);
  const board = spec.board.map(parseCard);
  const reserved = new Set([...heroHole, ...elenaHole, ...board]);
  let pool = [];
  for (let c = 0; c < 52; c++) if (!reserved.has(c)) pool.push(c);
  pool = shuffled(rng, pool);

  const seatedSet = new Set(seated);
  const dealOrder = [];
  for (let j = 1; j <= SEATS; j++) {
    const s = (button + j) % SEATS;
    if (seatedSet.has(s)) dealOrder.push(s);
  }
  const holePops = [];
  for (let round = 0; round < 2; round++) {
    for (const s of dealOrder) {
      if (s === heroSeat) holePops.push(heroHole[round]);
      else if (s === elenaSeat) holePops.push(elenaHole[round]);
      else holePops.push(pool.pop());
    }
  }
  const streetPops = [
    pool.pop(), board[0], board[1], board[2],
    pool.pop(), board[3],
    pool.pop(), board[4],
  ];
  const popSequence = [...holePops, ...streetPops];
  return [...pool, ...popSequence.reverse()];
}

/**
 * Build a deterministic 52-card-unique deck for guided tutorial hands (`scriptedHands`).
 * Matches `engine.mjs` `dealHand` (`dealOrder` x 2 hole cards) and `dealStreet` (`burn + cards`) pop sequence.
 */
export function buildScriptedDeck(spec = {}, game, rng = Math.random, seated = []) {
  const toCard = c => (typeof c === 'number' ? c : parseCard(c));
  const heroHole = (spec.heroHole || []).map(toCard);
  const board = (spec.board || []).map(toCard);
  const seatedSet = new Set(seated);
  const oppMap = new Map();
  if (spec.opponentHoles && typeof spec.opponentHoles === 'object') {
    for (const [k, cards] of Object.entries(spec.opponentHoles)) {
      const s = Number(k);
      if (Number.isInteger(s) && s > 0 && seatedSet.has(s) && Array.isArray(cards) && cards.length === 2) {
        oppMap.set(s, cards.map(toCard));
      }
    }
  }
  const reserved = new Set([...heroHole, ...board]);
  for (const cards of oppMap.values()) for (const c of cards) reserved.add(c);
  let pool = [];
  for (let c = 0; c < 52; c++) if (!reserved.has(c)) pool.push(c);
  pool = shuffled(rng, pool);

  const dealOrder = [];
  for (let j = 1; j <= SEATS; j++) {
    const s = (game.button + j) % SEATS;
    if (seatedSet.has(s)) dealOrder.push(s);
  }
  const holePops = [];
  for (let round = 0; round < 2; round++) {
    for (const s of dealOrder) {
      if (s === 0 && heroHole.length === 2) holePops.push(heroHole[round]);
      else if (oppMap.has(s)) holePops.push(oppMap.get(s)[round]);
      else holePops.push(pool.pop());
    }
  }
  const streetPops = [];
  if (board.length >= 3) streetPops.push(pool.pop(), board[0], board[1], board[2]);
  if (board.length >= 4) streetPops.push(pool.pop(), board[3]);
  if (board.length >= 5) streetPops.push(pool.pop(), board[4]);
  const popSequence = [...holePops, ...streetPops];
  return [...pool, ...popSequence.reverse()];
}

// ---------------------------------------------------------------- create tournament
export function createTournament(config = {}) {
  const format = config.format || 'mtt';
  const fieldSize = config.fieldSize || (format === 'headsup' ? 2 : format === 'sixmax' ? 18 : format === 'sng' || format === 'squid' || format === 'cash' || format === 'collusion' ? 8 : 32);
  const maxSeats = config.maxSeats || (format === 'headsup' ? 2 : format === 'sixmax' ? 6 : Math.min(8, fieldSize));
  const startStack = config.startStack || (format === 'squid' ? 200000 : 10000);
  const baseBB = config.baseBB || (format === 'squid' ? 200 : Math.max(20, Math.round(startStack / 100 / 10) * 10));
  const schedule = config.schedule || buildBlindSchedule(baseBB, 14);
  const handsPerLevel = config.handsPerLevel || (format === 'cash' || format === 'squid' ? 999 : format === 'headsup' ? 8 : 10);
  const buyIn = config.buyIn ?? 500;
  const paidPlaces = config.paidPlaces || (format === 'satellite' ? 2 : format === 'headsup' ? 1 : fieldSize <= 8 ? 3 : fieldSize <= 24 ? 5 : fieldSize <= 48 ? 7 : 9);
  const huRounds = Array.isArray(config.huOpponents) ? config.huOpponents.length : 1;
  const payouts = config.payouts || buildPayouts(fieldSize, buyIn, format, paidPlaces, huRounds);

  const g = createGame({ heroName: config.heroName || '你', seed: config.seed });
  if (!Number.isInteger(config.seed)) {
    delete g.seedState;
    delete g._rng;
  }
  const runId = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  g.tournament = true;
  g.sessionKey = `tour-${config.id || 'quick'}-${runId}`;
  g.tableTier = config.tier || 'reg';
  g.difficultyTier = config.difficultyTier || ({ rookie: 1, rec: 2, reg: 3, pro: 4, genius: 5 }[g.tableTier] || 3);
  g.tableLevel = format === 'squid' ? 'kpc-squid' : (g.tableTier === 'pro' || g.tableTier === 'genius' ? 'advanced' : 'normal');
  g.humanize = true;
  g.chipUnit = config.chipUnit || 10;
  g.smallBlind = schedule[0].sb;
  g.bigBlind = schedule[0].bb;
  g.ante = schedule[0].ante || 0;
  g.straddle = format === 'squid' ? schedule[0].bb * 2 : (config.straddle || 0);
  const collusionMode = config.collusionMode || (format === 'collusion' ? 'lethal' : null);
  g.squidMode = format === 'squid';
  g.kpcTable = format === 'squid';
  g.collusionActive = Boolean(format === 'collusion' || collusionMode);
  g.collusionMode = collusionMode;

  const oppSpecs = [...(config.opponents || [])];
  const activeSeatIndices = maxSeats === 2 ? [0, 4] : Array.from({ length: maxSeats }, (_, i) => i);
  const activeSet = new Set(activeSeatIndices);

  // Seat collusion partners flanking Hero (seat 1 on left, seat 7 on right) in both 3-1 probe & 3-2 lethal!
  if (g.collusionActive && oppSpecs.length >= 2) {
    const backPartnerSpec = oppSpecs[0];  // Elena (3-2) or VictorTrap (3-1) on Seat 1 (Hero's left, acts after Hero!)
    const frontPartnerSpec = oppSpecs[1]; // MarcusTrap on Seat 7 (Hero's right, flats/opens to sandwich Hero!)
    const rng = () => (Number.isInteger(config.seed) ? tableRandom(g) : Math.random());
    const middle = Number.isInteger(config.seed) ? oppSpecs.slice(2) : shuffled(rng, oppSpecs.slice(2));
    oppSpecs.splice(0, oppSpecs.length, backPartnerSpec, ...middle, frontPartnerSpec);
    if (!Number.isInteger(config.seed)) {
      g.button = activeSeatIndices[Math.floor(rng() * activeSeatIndices.length)];
    }
  } else if (!Number.isInteger(config.seed)) {
    const rng = () => tableRandom(g);
    g.button = activeSeatIndices[Math.floor(rng() * activeSeatIndices.length)];
    if (oppSpecs.length > 1) {
      const shuf = shuffled(rng, oppSpecs);
      oppSpecs.splice(0, oppSpecs.length, ...shuf);
    }
  }

  const bounties = Array(SEATS).fill(0);
  const headBounty = format === 'pko' ? Math.round(buyIn * 0.5) : format === 'mystery' ? Math.round(buyIn * 0.4) : 0;

  let oppCursor = 0;
  for (let s = 0; s < SEATS; s++) {
    if (s === 0) {
      g.players[0] = { name: config.heroName || '你', stack: startStack, profile: { name: 'Hero', color: '#e9c982' }, hole: [], folded: false, allIn: false, bet: 0, total: 0, lastAction: '', busted: false };
      bounties[0] = headBounty;
    } else if (activeSet.has(s)) {
      const fallbackPool = config.tier === 'genius' ? GPC_SQUID_PROFILES : (config.tier === 'pro' || config.tier === 'reg') ? ADVANCED_PROFILES : PROFILES;
      const spec = oppSpecs[oppCursor] || fallbackPool[oppCursor % fallbackPool.length];
      const prof = resolveOpponentProfile(spec, oppCursor);
      const stackScale = spec?.stackMult || 1;
      g.players[s] = { name: prof.name, stack: Math.round((startStack * stackScale) / g.chipUnit) * g.chipUnit, profile: prof, hole: [], folded: false, allIn: false, bet: 0, total: 0, lastAction: '', busted: false };
      bounties[s] = headBounty;
      oppCursor++;
    } else {
      g.players[s] = { name: `空位 ${s}`, stack: 0, profile: { name: `空位 ${s}`, color: '#555' }, hole: [], folded: true, allIn: false, bet: 0, total: 0, lastAction: '', busted: true, out: true };
    }
  }
  g.stats = Array.from({ length: SEATS }, emptyStats);

  const reservePool = (config.reserveOpponents || []).map((r, i) => resolveOpponentProfile(r, i + 10));

  const t = {
    id: config.id || 'quick',
    title: config.title || '锦标赛',
    subtitle: config.subtitle || '',
    city: config.city || 'la',
    tier: config.tier || 'reg',
    difficultyTier: g.difficultyTier,
    dealerType: config.dealerType || (format === 'collusion' || format === 'squid' ? 'arm' : 'human'),
    format,
    buyIn,
    fieldSize,
    remaining: fieldSize,
    maxSeats,
    startStack,
    schedule,
    levelIndex: 0,
    handsPerLevel,
    handsPlayed: 0,
    roundStartHand: 0,
    paidPlaces,
    payouts,
    bounties,
    heroBountyCash: 0,
    heroKnockouts: 0,
    heroPotsWon: 0,
    postTutorialPotsWon: 0,
    scriptedHands: Array.isArray(config.scriptedHands) ? clone(config.scriptedHands) : null,
    scriptedHandIndex: 0,
    tutorialSkipped: Boolean(config.skipTutorial || config.tutorialSkipped),
    goalAlreadyCleared: false,
    continueForTrophy: false,
    passGoal: config.passGoal || { type: 'topN', n: Math.min(3, paidPlaces), label: `打进前 ${Math.min(3, paidPlaces)} 名` },
    huSeries: format === 'headsup' && Array.isArray(config.huOpponents) ? { round: 0, opponents: config.huOpponents } : null,
    reservePool,
    regCursor: 0,
    status: 'playing',
    finishRank: null,
    prizeWon: 0,
    refundFraction: 0,
    trapCoolerTriggered: false,
    godHandFolded: false,
    coolerHand: config.coolerHand ? clone(config.coolerHand) : null,
    coolerDealt: 0,
    collusionShowcaseCount: 0,
    collusionMode,
    trapHandsTarget: config.trapHandsTarget || 3,
    log: [],
    game: g,
  };

  attachTournamentHooks(t);
  return t;
}

export function attachTournamentHooks(t) {
  const g = t.game;
  g.onRunTwice = () => 'once';
  if (t.format === 'cash' || t.format === 'squid') {
    g.onRunTwice = gg => gg.players[0].folded ? 'once' : 'ask';
  }
  g.getIcmContext = (game, seat) => {
    if (['cash', 'squid', 'headsup', 'collusion'].includes(t.format)) return null;
    const nearBubble = t.remaining <= t.paidPlaces + 3;
    if (!nearBubble) return null;
    const tableLive = game.players.filter(p => !p.busted).length;
    const outerLeft = Math.max(0, t.remaining - tableLive);
    const localStacks = game.players.map(p => (p.busted ? 0 : p.stack + p.total));
    const avgOuter = outerLeft > 0
      ? Math.max(game.bigBlind * 10, Math.round((t.startStack * t.fieldSize - localStacks.reduce((a, b) => a + b, 0)) / outerLeft))
      : 0;
    const allStacks = outerLeft > 0 ? [...localStacks, ...Array(outerLeft).fill(avgOuter)] : localStacks;

    // Pick actual raiser/aggressor or largest active stack rather than blindly Seat 0
    const lastRaise = [...(game.history || [])].reverse().find(h => h.type === 'raise' && h.seat !== seat && !game.players[h.seat]?.folded && !game.players[h.seat]?.busted);
    let opp = lastRaise ? lastRaise.seat : -1;
    if (opp < 0) {
      let best = -1;
      for (let i = 0; i < SEATS; i++) {
        if (i === seat || game.players[i].busted || game.players[i].folded) continue;
        if (localStacks[i] > best) { best = localStacks[i]; opp = i; }
      }
    }
    if (opp < 0) return null;
    const bf = computeBubbleFactor(allStacks, t.payouts, seat, opp, t.format === 'satellite', t.remaining);
    return { ...bf, stoneBubble: t.remaining === t.paidPlaces + 1 };
  };
  g.getBountyContext = (game, seat) => {
    if (t.format !== 'pko' && t.format !== 'mystery') return null;
    if (t.format === 'mystery' && t.remaining > t.paidPlaces) return null;
    const myChips = game.players[seat].stack + game.players[seat].total;
    const allInOpp = game.players.findIndex((p, i) => i !== seat && !p.busted && !p.folded && myChips > (p.stack + p.total) && (p.allIn || (p.total > game.bigBlind && p.stack <= game.bigBlind * 12)));
    if (allInOpp < 0) return null;
    const bountyUSD = t.bounties[allInOpp] || 0;
    const chipsPerDollar = t.startStack / Math.max(1, t.buyIn || 100);
    return { covering: true, oppBountyChips: Math.round(bountyUSD * chipsPerDollar) };
  };
  g.onDealDeck = (game, rng, seated) => {
    if (!t.tutorialSkipped && Array.isArray(t.scriptedHands) && t.scriptedHandIndex < t.scriptedHands.length) {
      const spec = t.scriptedHands[t.scriptedHandIndex++];
      game.activeScriptedHand = { ...clone(spec), index: t.scriptedHandIndex - 1 };
      game.wasScriptedHand = true;
      game.isCoolerClimaxHand = false;
      return buildScriptedDeck(spec, game, rng, seated);
    }
    game.activeScriptedHand = null;
    game.wasScriptedHand = false;
    game.isCollusionShowcaseHand = false;
    game.lastCollusionTell = null;
    if (t.passGoal?.type === 'bustOut' && t.coolerHand && t.handsPlayed >= (t.coolerHand.afterHands || 0) && seated.includes(0)) {
      const villainSeat = seated.find(s => s > 0);
      if (villainSeat) {
        const hero = game.players[0];
        if (game.players[villainSeat].stack < hero.stack + game.bigBlind * 20) {
          game.players[villainSeat].stack = hero.stack + game.bigBlind * 20;
        }
        t.coolerDealt++;
        game.isCoolerClimaxHand = false;
        return buildScriptedDeck({ heroHole: t.coolerHand.heroHole, board: t.coolerHand.board, opponentHoles: { [villainSeat]: t.coolerHand.villainHole } }, game, rng, seated);
      }
    }
    if (t.format === 'collusion') {
      const elenaSeat = game.players.findIndex(p => !p.busted && isTrapSora(p));
      const marcusSeat = game.players.findIndex(p => !p.busted && p.name === 'Marcus');
      const heroShort = game.players[0]?.stack > 0 && game.players[0].stack <= t.startStack * 0.45 && t.handsPlayed >= 1;
      if (!t.trapCoolerTriggered && elenaSeat > 0 && (t.handsPlayed >= t.trapHandsTarget || heroShort) && seated.includes(0) && seated.includes(elenaSeat)) {
        if (game.players[elenaSeat].stack < game.players[0].stack + game.bigBlind * 10) {
          game.players[elenaSeat].stack = game.players[0].stack + game.bigBlind * 20;
        }
        t.trapCoolerTriggered = true;
        game.isCoolerClimaxHand = true;
        return buildBeverlyCoolerDeck(0, elenaSeat, seated, game.button, rng);
      }
      // Guarantee Hero experiences a coordinated Marcus flat-trap + Elena squeeze on Hand 2 (`handsPlayed === 1`)!
      if (t.handsPlayed === 1 && t.collusionShowcaseCount === 0 && marcusSeat > 0 && elenaSeat > 0 && seated.includes(0)) {
        t.collusionShowcaseCount++;
        game.isCollusionShowcaseHand = true;
        game.isCoolerClimaxHand = false;
        return buildBeverlyCollusionShowcaseDeck(0, marcusSeat, elenaSeat, seated, game.button, rng, { heroWinsIfBrave: false });
      }
    } else if (t.collusionMode === 'probe') {
      // Stage 3-1 probe: on Hand 2 (`handsPlayed === 1`), deterministically deal Marcus flat + Victor squeeze so Hero spots the collusion tell!
      const marcusSeat = game.players.findIndex(p => !p.busted && p.name === 'Marcus');
      const backSeat = game.players.findIndex((p, i) => i > 0 && i !== marcusSeat && !p.busted && (p.name === 'Victor' || p.profile?.personality?.collusionTeam === 'beverly'));
      if (t.handsPlayed === 1 && t.collusionShowcaseCount === 0 && marcusSeat > 0 && backSeat > 0 && seated.includes(0)) {
        t.collusionShowcaseCount++;
        game.isCollusionShowcaseHand = true;
        game.isCoolerClimaxHand = false;
        return buildBeverlyCollusionShowcaseDeck(0, marcusSeat, backSeat, seated, game.button, rng, { heroWinsIfBrave: true });
      }
    }
    game.isCoolerClimaxHand = false;
    return shuffled(rng);
  };
}

// ---------------------------------------------------------------- hand progression & outer-table sim
export function startTournamentHand(t) {
  attachTournamentHooks(t);
  const g = t.game;
  const roundHands = Math.max(0, t.handsPlayed - (t.roundStartHand || 0));
  const newLevel = Math.min(t.schedule.length - 1, Math.floor(roundHands / t.handsPerLevel));
  let levelNotice = '';
  if (newLevel > t.levelIndex) {
    t.levelIndex = newLevel;
    const lv = t.schedule[t.levelIndex];
    g.smallBlind = lv.sb; g.bigBlind = lv.bb; g.ante = lv.ante || 0;
    levelNotice = `盲注升至 Level ${lv.level}：${lv.sb}/${lv.bb}${lv.ante ? `（Ante ${lv.ante}）` : ''}`;
    t.log.push(levelNotice);
  }
  if (!t.tutorialSkipped && Array.isArray(t.scriptedHands) && t.scriptedHandIndex < t.scriptedHands.length) {
    const nextSpec = t.scriptedHands[t.scriptedHandIndex];
    if (Number.isInteger(nextSpec?.buttonSeat)) {
      g._nextButton = nextSpec.buttonSeat;
    } else if (nextSpec?.heroPosition === 'BTN') {
      g._nextButton = 0;
    } else if (nextSpec?.heroPosition === 'UTG') {
      const live = seatedSeats(g);
      const hIdx = live.indexOf(0);
      if (hIdx >= 0 && live.length >= 4) {
        g._nextButton = live[(hIdx - 3 + live.length) % live.length];
      }
    }
  }
  g.notice = levelNotice;
  startHand(g);
  return { game: g, levelNotice };
}

export function onTournamentHandComplete(t, rng = Math.random) {
  const g = t.game;
  if (!g.result || g.result.tournamentProcessed) return { status: t.status, events: [] };
  g.result.tournamentProcessed = true;
  t.handsPlayed++;
  const events = [];
  const remBefore = t.remaining;

  // 1) Find newly busted seats on Hero's table
  const winners = new Set((g.result.winners || []).map(w => w.seat));
  const newlyBusted = [];
  for (let s = 0; s < SEATS; s++) {
    const p = g.players[s];
    if (!p.busted && p.stack <= 0) {
      p.busted = true;
      newlyBusted.push(s);
    }
  }

  // 2) Award PKO / Mystery bounties for busted opponents (checking exact pot eligibility)
  if (t.format !== 'collusion' && t.format !== 'cash' && t.format !== 'squid') {
    for (const s of newlyBusted) {
      if (s === 0) continue;
      const beforeBustRem = t.remaining;
      t.remaining = Math.max(seatedSeats(g).length, t.remaining - 1);
      const elimPot = (g.result.pots || []).filter(pt => pt.eligible?.includes(s)).at(-1);
      const potWinners = elimPot?.winners?.length ? new Set(elimPot.winners) : winners;
      const killer = potWinners.has(0) ? 0 : [...potWinners][0] ?? -1;

      if ((t.format === 'pko' || (t.format === 'mystery' && beforeBustRem <= t.paidPlaces)) && t.bounties[s] > 0 && killer >= 0) {
        let prize = t.bounties[s];
        if (t.format === 'mystery') {
          const mults = [1, 1.5, 2, 3, 5, 10, 20];
          const mult = mults[Math.floor(rng() * mults.length)];
          prize = Math.round(t.buyIn * 0.4 * mult);
        } else {
          const half = Math.round(prize * 0.5);
          t.bounties[killer] += half;
          prize = half;
        }
        t.bounties[s] = 0;
        if (killer === 0) {
          t.heroBountyCash += prize;
          t.heroKnockouts++;
          events.push(`淘汰 ${g.players[s].name}！收获${t.format === 'mystery' ? '神秘信封' : '赏金'} $${prize.toLocaleString('en-US')}`);
        } else {
          events.push(`${g.players[killer].name} 淘汰了 ${g.players[s].name}`);
        }
      } else if (t.format !== 'headsup') {
        events.push(`${g.players[s].name} 出局（剩余 ${t.remaining} 人）`);
      }
    }
  }

  // 3) Outer-table background simulation & table balancing for MTTs
  const tableLive = g.players.filter(p => !p.busted).length;
  if (!['cash', 'squid', 'collusion'].includes(t.format) && t.remaining > tableLive && !newlyBusted.includes(0)) {
    const outerCount = t.remaining - tableLive;
    const drainProb = clamp(0.18 + t.levelIndex * 0.045, 0.18, 0.65);
    const maxDrops = outerCount > 12 ? 3 : outerCount > 4 ? 2 : 1;
    let drops = 0;
    for (let i = 0; i < maxDrops; i++) if (rng() < drainProb && t.remaining - drops > tableLive) drops++;
    if (drops > 0) t.remaining = Math.max(tableLive, t.remaining - drops);

    const emptySeats = g.players.map((p, i) => (i > 0 && p.busted && !p.out ? i : -1)).filter(i => i >= 0);
    while (t.remaining > g.players.filter(p => !p.busted).length && emptySeats.length > 0 && g.players.filter(p => !p.busted).length < Math.min(t.maxSeats, t.remaining)) {
      const seat = emptySeats.shift();
      const tableChips = g.players.reduce((sum, p) => sum + (p.busted ? 0 : p.stack), 0);
      const outerLeft = Math.max(1, t.remaining - g.players.filter(p => !p.busted).length);
      const totalChipsInPlay = t.startStack * t.fieldSize;
      const avgStack = Math.max(g.bigBlind * 12, Math.round((Math.max(g.bigBlind * 12 * outerLeft, totalChipsInPlay - tableChips) / outerLeft) / g.chipUnit) * g.chipUnit);
      const freshStack = Math.max(g.bigBlind * 10, Math.round((avgStack * (0.7 + rng() * 0.6)) / g.chipUnit) * g.chipUnit);
      let prof;
      if (t.reservePool.length > 0) prof = t.reservePool.shift();
      else {
        const used = new Set(g.players.map(p => p.name));
        let name = GENERIC_REG_NAMES[t.regCursor++ % GENERIC_REG_NAMES.length];
        if (used.has(name)) name += ' ' + (t.regCursor % 9 + 1);
        const tplPool = (t.tier === 'rookie' || t.tier === 'rec') ? PROFILES : t.tier === 'genius' ? GPC_SQUID_PROFILES : ADVANCED_PROFILES;
        const tpl = tplPool[t.regCursor % tplPool.length];
        prof = { ...clone(tpl), name };
      }
      g.players[seat] = { name: prof.name, stack: freshStack, profile: prof, hole: [], folded: false, allIn: false, bet: 0, total: 0, lastAction: '', busted: false };
      g.stats[seat] = emptyStats();
      if (t.format === 'pko') t.bounties[seat] = Math.round(t.buyIn * (0.5 + rng() * 0.9));
      else if (t.format === 'mystery') t.bounties[seat] = Math.round(t.buyIn * 0.4);
      events.push(`合桌调入：${prof.name} 带 ${freshStack.toLocaleString('en-US')} 入座`);
    }
  }

  // Milestone transitions (checked cleanly across remBefore -> t.remaining)
  if (!['cash', 'squid', 'headsup', 'collusion'].includes(t.format) && !newlyBusted.includes(0)) {
    if (remBefore > t.paidPlaces + 1 && t.remaining === t.paidPlaces + 1) events.push(`进入钱圈泡沫期！剩 ${t.remaining} 人，前 ${t.paidPlaces} 名进圈`);
    else if (remBefore > t.paidPlaces && t.remaining <= t.paidPlaces) events.push(`泡沫破裂！已进入前 ${t.paidPlaces} 名奖励圈`);
    if (t.fieldSize > t.maxSeats && remBefore > t.maxSeats && t.remaining <= t.maxSeats) events.push('合桌完毕，进入决赛桌（Final Table）');
  }

  const heroBusted = newlyBusted.includes(0) || g.players[0].stack <= 0;
  const isTutorialHand = Boolean(g.wasScriptedHand) || (!t.tutorialSkipped && Array.isArray(t.scriptedHands) && t.handsPlayed <= t.scriptedHands.length);
  if (!heroBusted && winners.has(0) && (g.result.heroNet || 0) > 0) {
    t.heroPotsWon = (t.heroPotsWon || 0) + 1;
    if (!isTutorialHand) t.postTutorialPotsWon = (t.postTutorialPotsWon || 0) + 1;
  }

  // Stage 3-2 Beverly Hills Collusion Trap: busting on ANY hand (whether caught in the whipsaw squeeze or on the cooler climax) triggers the collusion bankruptcy reveal rather than a frustrating retry screen!
  if (t.format === 'collusion') {
    if (heroBusted || (t.trapCoolerTriggered && g.isCoolerClimaxHand && g.result?.showdown)) {
      g.players[0].stack = 0; g.players[0].busted = true;
      t.status = 'passed';
      t.finishRank = Math.max(2, t.remaining);
      t.prizeWon = 0;
      events.push('比佛利闭门局结束——筹码全部清零。');
      return { status: t.status, events, trapResolved: true };
    }
    if (t.trapCoolerTriggered && g.isCoolerClimaxHand) {
      const heroFold = [...(g.history || [])].reverse().find(h => h.seat === 0 && h.type === 'fold');
      if (heroFold && (heroFold.street === 'turn' || heroFold.street === 'river')) {
        t.godHandFolded = true;
        t.status = 'passed';
        t.finishRank = 2;
        t.prizeWon = Math.max(0, Math.round(t.buyIn * (g.players[0].stack / Math.max(1, t.startStack))));
        events.push('你把同花顺亮着扔进了牌堆。桌上安静了两秒。');
        return { status: t.status, events, trapResolved: true, godHandFolded: true };
      }
      // Hero let the straight flush go before it was made (preflop/flop): re-arm once more, then the squeeze closes the night
      if (t.handsPlayed >= (t.trapHandsTarget || 3) + 2) {
        g.players[0].stack = 0; g.players[0].busted = true;
        t.status = 'passed';
        t.finishRank = Math.max(2, t.remaining);
        t.prizeWon = 0;
        events.push('比佛利闭门局收网——前后夹击之下筹码清零。');
        return { status: t.status, events, trapResolved: true };
      }
      t.trapCoolerTriggered = false;
      g.isCoolerClimaxHand = false;
    }
    // Keep private-game opponents (especially Elena & Marcus) topped up so the table never runs dry
    for (let s = 1; s < SEATS; s++) {
      const p = g.players[s];
      if (p.busted && !p.out) {
        p.busted = false;
        p.stack = t.startStack;
      }
    }
    return { status: 'playing', events };
  }

  // Cash / Featured Stream / Squid stage
  if (t.format === 'cash' || t.format === 'squid') {
    if (heroBusted) {
      t.status = 'failed'; t.finishRank = 8; t.prizeWon = 0; t.refundFraction = 0;
      return { status: 'failed', events, leakTip: diagnoseBustLeak(t, g) };
    }
    const netChips = g.players[0].stack - t.startStack;
    const goal = t.passGoal;
    const reachedTarget = goal.type === 'profit' && netChips >= goal.chips;
    const reachedHands = goal.hands && t.handsPlayed >= goal.hands;
    const targetSeat = goal.bustOpp ? g.players.findIndex(p => p.name === goal.bustOpp) : -1;
    const heroFeltedTarget = targetSeat > 0 && g.players[targetSeat].busted && (
      winners.has(0) || g.result?.squid?.settlement?.payments?.some(py => py.from === targetSeat && py.to === 0)
    );
    if (heroFeltedTarget || reachedTarget || (reachedHands && netChips >= (goal.minNet || 0))) {
      t.status = 'passed';
      t.finishRank = 1;
      t.prizeWon = Math.max(0, Math.round(t.buyIn * (g.players[0].stack / t.startStack)));
      events.push(`本场目标达成！结账筹码 ${g.players[0].stack.toLocaleString('en-US')}`);
      return { status: 'passed', events };
    }
    if (reachedHands && netChips < (goal.minNet || 0)) {
      t.status = 'failed';
      t.finishRank = 4;
      t.prizeWon = 0;
      t.refundFraction = Math.min(1, Math.max(0, g.players[0].stack / t.startStack));
      return { status: 'failed', events, leakTip: diagnoseBustLeak(t, g) };
    }
    for (let s = 1; s < SEATS; s++) {
      const p = g.players[s];
      if (p.busted && !p.out) {
        p.busted = false;
        p.stack = t.startStack;
        events.push(p.name === goal.bustOpp ? `${p.name} 脸色铁青地追加一笔码重回牌桌` : `${p.name} 补码回桌`);
      }
    }
    return { status: 'playing', events };
  }

  // 1v1 Heads-Up Series (e.g. Stage 8-2: Boundless -> ghost_k -> Dom Twan)
  if (t.format === 'headsup') {
    if (heroBusted) {
      t.status = 'failed'; t.finishRank = 2; t.prizeWon = 0;
      return { status: 'failed', events, leakTip: diagnoseBustLeak(t, g) };
    }
    const oppLive = g.players.some((p, i) => i > 0 && !p.busted);
    if (!oppLive) {
      if (t.huSeries && t.huSeries.round + 1 < t.huSeries.opponents.length) {
        t.huSeries.round++;
        const nextSpec = t.huSeries.opponents[t.huSeries.round];
        const prof = resolveOpponentProfile(nextSpec, t.huSeries.round);
        g.players[0].stack = t.startStack; g.players[0].busted = false; g.players[0].tilt = 0;
        g.players[4] = { name: prof.name, stack: t.startStack, profile: prof, hole: [], folded: false, allIn: false, bet: 0, total: 0, lastAction: '', busted: false };
        g.stats[0] = emptyStats();
        g.stats[4] = emptyStats();
        t.remaining = 2;
        t.levelIndex = 0;
        t.roundStartHand = t.handsPlayed;
        g.smallBlind = t.schedule[0].sb; g.bigBlind = t.schedule[0].bb; g.ante = 0;
        events.push(`晋级单挑下一轮！迎战 ${prof.name}（第 ${t.huSeries.round + 1}/${t.huSeries.opponents.length} 轮）`);
        return { status: 'playing', events, huAdvanced: prof.name };
      }
      t.status = 'passed'; t.finishRank = 1; t.prizeWon = t.payouts[0] || t.buyIn * 2;
      events.push('连克强敌，夺得单挑总冠军！');
      return { status: 'passed', events };
    }
    return { status: 'playing', events };
  }

  // Standard SNG / MTT / 6-Max / PKO / Mystery / Satellite
  const stillLive = g.players.filter(p => !p.busted).length;
  if (heroBusted) {
    const outlasted = newlyBusted.filter(s => s !== 0 && (g.startingStacks?.[s] ?? 0) < (g.startingStacks?.[0] ?? 0)).length;
    const rank = Math.max(stillLive + 1, remBefore - outlasted);
    t.finishRank = rank;
    t.prizeWon = (rank <= t.payouts.length ? t.payouts[rank - 1] : 0) + t.heroBountyCash;
    const passed = t.goalAlreadyCleared || checkGoalMet(t, rank, { heroBusted: true, remaining: t.remaining, heroStack: 0, handsPlayed: t.handsPlayed, heroKnockouts: t.heroKnockouts });
    t.status = passed ? 'passed' : 'failed';
    events.push(`止步第 ${rank} 名${t.prizeWon ? ` · 奖金 $${t.prizeWon.toLocaleString('en-US')}` : ''}`);
    return { status: t.status, events, leakTip: passed ? '' : diagnoseBustLeak(t, g) };
  }

  const liveStandingRank = Math.min(t.remaining, 1 + g.players.filter((p, i) => i > 0 && !p.busted && p.stack > g.players[0].stack).length);
  const liveState = {
    heroBusted: false,
    remaining: t.remaining,
    heroStack: g.players[0].stack,
    handsPlayed: t.handsPlayed,
    heroKnockouts: t.heroKnockouts,
  };

  if (stillLive === 1 && t.remaining <= 1) {
    t.finishRank = 1;
    if (t.format === 'pko' && t.bounties[0] > 0) {
      t.heroBountyCash += t.bounties[0];
      t.bounties[0] = 0;
    }
    t.prizeWon = (t.payouts[0] || t.buyIn * 3) + t.heroBountyCash;
    t.status = 'passed';
    t.goalAlreadyCleared = true;
    events.push(`夺冠！总奖金 $${t.prizeWon.toLocaleString('en-US')}`);
    return { status: 'passed', events };
  }

  if (!t.continueForTrophy && checkGoalMet(t, t.remaining, liveState)) {
    if (t.format === 'satellite' && t.remaining <= t.paidPlaces) {
      t.finishRank = liveStandingRank;
      t.prizeWon = (t.payouts[0] || t.buyIn * 4) + t.heroBountyCash;
      t.status = 'passed';
      t.goalAlreadyCleared = true;
      events.push(`成功锁定正赛门票！剩余 ${t.remaining} 人全部晋级`);
      return { status: 'passed', events, goalCleared: true };
    }
    t.finishRank = liveStandingRank;
    if (liveStandingRank <= t.payouts.length) {
      t.prizeWon = t.payouts[liveStandingRank - 1] + t.heroBountyCash;
    } else if (t.passGoal?.type === 'hands_or_profit') {
      const chipCash = Math.round((t.buyIn * (g.players[0].stack / Math.max(1, t.startStack))) / 10) * 10;
      t.prizeWon = Math.max(t.buyIn, chipCash) + t.heroBountyCash;
    } else {
      t.prizeWon = (t.payouts.at(-1) || t.buyIn) + t.heroBountyCash;
    }
    t.status = 'passed';
    t.goalAlreadyCleared = true;
    events.push(`过关目标达成！（当前第 ${liveStandingRank}/${t.remaining} 名）`);
    return { status: 'passed', events, goalCleared: true };
  }

  return { status: 'playing', events };
}

export function continueAfterGoal(t) {
  if (!t || t.status !== 'passed') return false;
  t.goalAlreadyCleared = true;
  t.continueForTrophy = true;
  t.status = 'playing';
  return true;
}

export function checkGoalMet(t, rank, state = {}) {
  const goal = t.passGoal || { type: 'topN', n: 3 };
  const heroBusted = !!state.heroBusted;
  const remaining = state.remaining ?? t.remaining;
  const stack = state.heroStack ?? t.game?.players?.[0]?.stack ?? 0;
  const handsPlayed = state.handsPlayed ?? t.handsPlayed ?? 0;
  const knockouts = state.heroKnockouts ?? t.heroKnockouts ?? 0;

  if (goal.type === 'win') return !heroBusted && rank === 1 && remaining <= 1;
  if (goal.type === 'topN') return rank <= (goal.n || 3);
  if (goal.type === 'pko') {
    if (heroBusted) return rank <= (goal.n || 3) && knockouts >= (goal.knockouts || 1);
    return (remaining <= (goal.n || 3) && knockouts >= (goal.knockouts || 1)) || remaining <= 1;
  }
  if (goal.type === 'hands_or_profit') {
    if (heroBusted) return false;
    const tutorialLen = Array.isArray(t.scriptedHands) ? t.scriptedHands.length : 0;
    const minTutorialClearHands = t.tutorialSkipped ? Math.min(3, tutorialLen || 3) : tutorialLen;
    const tutorialDone = tutorialLen === 0 ? true : (t.tutorialSkipped ? handsPlayed >= minTutorialClearHands : handsPlayed > tutorialLen);
    const minRatio = goal.minStackRatio ?? goal.minStackPct ?? 1.2;
    const minHands = goal.minHands ?? goal.hands ?? 6;
    const minPots = goal.minPotsWon ?? 1;
    const wonPostPot = tutorialDone && (t.postTutorialPotsWon || 0) >= minPots && stack >= t.startStack;
    const survivedWithProfit = tutorialDone && handsPlayed >= minHands && stack >= Math.round(t.startStack * minRatio);
    const reachedTopN = remaining <= (goal.topN ?? 3) || remaining <= 1;
    return wonPostPot || survivedWithProfit || reachedTopN;
  }
  if (goal.type === 'profit') {
    if (heroBusted) return false;
    const netChips = stack - t.startStack;
    return Boolean(state.bustTargetMet || netChips >= goal.chips || (goal.hands && handsPlayed >= goal.hands && netChips >= (goal.minNet || 0)));
  }
  if (goal.type === 'trap') return Boolean(state.trapResolved);
  if (goal.type === 'bustOut') return heroBusted;
  return rank <= t.paidPlaces;
}

export function liveGoalProgress(t) {
  if (!t) return null;
  const g = t.game;
  const goal = t.passGoal || { type: 'topN', n: 3, label: '' };
  const stack = g?.players?.[0]?.stack ?? 0;
  const start = Math.max(1, t.startStack || 1);
  const stackRatio = stack / start;
  const remaining = t.remaining ?? 0;
  const handsPlayed = t.handsPlayed ?? 0;
  const potsWon = t.postTutorialPotsWon ?? 0;
  const tutorialLen = Array.isArray(t.scriptedHands) ? t.scriptedHands.length : 0;
  const tutorialDone = Boolean(t.tutorialSkipped || !tutorialLen || handsPlayed >= tutorialLen);
  let progressText = '';
  if (goal.type === 'hands_or_profit') {
    if (!tutorialDone) progressText = `教学局 ${Math.min(handsPlayed, tutorialLen)}/${tutorialLen}`;
    else progressText = `教学后赢池 ${potsWon}/${goal.minPotsWon ?? 1} · 手数 ${handsPlayed}/${goal.minHands ?? 6} · 筹码 ${Math.round(stackRatio * 100)}%`;
  } else if (goal.type === 'topN') {
    progressText = `剩余 ${remaining} 人（目标前 ${goal.n} 名${t.paidPlaces ? ` / 前 ${t.paidPlaces} 进圈` : ''}）`;
  } else if (goal.type === 'pko') {
    progressText = `淘汰 ${t.heroKnockouts || 0}/${goal.knockouts || 1} 人 · 剩余 ${remaining} 人（目标前 ${goal.n || 3}）`;
  } else if (goal.type === 'profit') {
    const net = stack - start;
    progressText = `净盈亏 ${net >= 0 ? '+' : ''}${net.toLocaleString('en-US')} · 手数 ${handsPlayed}${goal.hands ? `/${goal.hands}` : ''}`;
  } else if (goal.type === 'trap') {
    progressText = `已顶住 ${handsPlayed}/${t.trapHandsTarget || 4} 手`;
  } else if (goal.type === 'bustOut') {
    progressText = `第 ${handsPlayed} 手 · 剩余 ${remaining} 人`;
  } else if (goal.type === 'win') {
    progressText = t.huSeries
      ? `单挑第 ${(t.huSeries.round || 0) + 1}/${t.huSeries.opponents.length} 轮`
      : `剩余 ${remaining} 人（目标夺冠）`;
  }
  const cleared = Boolean(t.status === 'passed' || t.goalAlreadyCleared || checkGoalMet(t, remaining, {
    heroBusted: stack <= 0, remaining, heroStack: stack, handsPlayed, heroKnockouts: t.heroKnockouts,
  }));
  return { cleared, label: goal.label || '', progressText, remaining, handsPlayed, stackRatio, potsWon };
}

export function diagnoseBustLeak(t, g) {
  const s = summarize(g.stats?.[0] || emptyStats());
  if (s.hands >= 5) {
    if (s.vpip !== null && s.vpip > 0.46) return '入池手牌偏多，不利位置少拿非同花弱高张平跟，把筹码留给好位置重锤。';
    if (s.vpip !== null && s.vpip < 0.15 && (t.format === 'cash' || t.format === 'squid' || t.format === 'sixmax')) return '打得有些过紧了，后位拿到同花连张和带阻断的牌要敢主动开池抢底池。';
    if (s.foldToBet !== null && s.foldToBet > 0.66) return '面对下注弃牌偏高，老手看你爱盖牌会疯狂偷池，有位置可以多浮跟或过牌加注反击一次。';
    if (s.foldToBet !== null && s.foldToBet < 0.24) return '跟注有点太粘了，河牌对手打重注时如果手里只是弱顶对，该信还得信。';
    if (s.aggression !== null && s.aggression < 0.24) return '翻后偏被动了些，拿到好牌或强听牌主动打出去，光平跟很难赢下大底池。';
  }
  if (t.format === 'satellite' && t.remaining <= t.paidPlaces + 3) return '卫星赛前几名奖励一模一样，筹码够安全时在泡沫期别跟大码硬拼全下。';
  if (t.format === 'pko') return '赏金赛盯紧筹码比你短的赏金目标隔离，自己短码时找带阻断的高张先手推。';
  if (t.format === 'mystery') return '神秘赏金赛进钱圈之后淘汰人才有信封，前期稳住筹码活进圈是第一要务。';
  if (t.format === 'headsup') return '单挑局按钮位多用小尺度持续施压，河牌别只看自己牌大小，多想对手故事圆不圆。';
  if (t.format === 'squid') return '千倍大盲深筹桌一对很难打光，多利用有位置的同花连张和小对子去抢双鱼大池。';
  if (t.format === 'cash') return '深码现金桌不急着涨盲，耐心等有位置造大池，别在没位置的小底池里硬杠。';
  return '留意自己的筹码深度：不到 15 个大盲找干净底池先手全下，泡沫期少跟筹码王硬碰硬。';
}
