// Run directly with Node. Each duplicate uses a fresh 100 BB stack, the same two
// hands, board, position and per-decision random numbers, then swaps the policies.
import assert from 'node:assert/strict';
import { COMBOS, COMBO_A, COMBO_B, comboIndex, mulberry32, shuffled } from '../web/core/cards.mjs';
import { createGame, botView } from '../web/core/table.mjs';
import { dealHand, act, legalActions } from '../web/core/engine.mjs';
import { chooseAction } from '../web/core/strategy.mjs';
import { ROOKIE_PROFILES, PROFILES, ADVANCED_PROFILES, KPC_SQUID_PROFILES, CAREER_CAST, resolveStyle } from '../web/core/personalities.mjs';
import { emptyStats, normalizeStats, migrateReads, recordHand } from '../web/core/stats.mjs';
import { tendencies, responseFoldRate, missedDraws } from '../web/core/ranges.mjs';
import { getBoardTable } from '../web/core/boards.mjs';
import { ensureSquidRound, squidPotBonus, squidNeed, nextSquidAward } from '../web/core/squid.mjs';

const rosters = { rookie: ROOKIE_PROFILES, normal: PROFILES, advanced: ADVANCED_PROFILES, master: KPC_SQUID_PROFILES };
const tableTiers = { rookie: 'rookie', normal: null, advanced: 'pro', master: 'genius' };
const C = text => text.split(' ').map(x => 'shdc'.indexOf(x[1]) * 13 + '23456789TJQKA'.indexOf(x[0]));
const index = text => comboIndex(...C(text));
const rngFor = n => mulberry32(Math.imul(n + 1, 0x9e3779b1));
const draws = 96;
const decisions = [];
function decide(view, rng) {
  const start = performance.now();
  const a = chooseAction(view, rng);
  decisions.push(performance.now() - start);
  assert.ok(!a.reason?.startsWith('fallback'), a.reason);
  const L = view.legal;
  if (a.type === 'raise') assert.ok(L.canRaise && Number.isInteger(a.amount) && a.amount >= L.minRaiseTo && a.amount <= L.maxRaiseTo && (a.amount % L.chipUnit === 0 || a.amount === L.maxRaiseTo));
  else assert.ok(L.canCheck ? a.type === 'check' : ['call', 'fold'].includes(a.type));
  return a;
}
function headsUpGame() {
  const g = createGame({ seed: 1, rng: mulberry32(1) });
  g.players.forEach((p, i) => { p.busted = i >= 2; p.stack = i < 2 ? 2000 : 0; });
  g.expertSeats = [];
  return g;
}
function publicSpot({ board = '', hole = 'Ac Qd', me = 0, path = [], read = {}, bb = 100 }) {
  const g = headsUpGame();
  g.players[0].stack = g.players[1].stack = bb * g.bigBlind;
  g.stats[1 - me] = { ...emptyStats(), ...read };
  const cards = board ? C(board) : [], hero = C(hole), used = new Set([...cards, ...hero]);
  assert.equal(used.size, cards.length + 2);
  const rest = shuffled(mulberry32(42)).filter(c => !used.has(c));
  const other = [rest.pop(), rest.pop()], holes = me === 0 ? [hero, other] : [other, hero];
  const pops = [holes[1][0], holes[0][0], holes[1][1], holes[0][1]];
  if (cards.length >= 3) pops.push(rest.pop(), ...cards.slice(0, 3));
  for (const card of cards.slice(3)) pops.push(rest.pop(), card);
  g.onDealDeck = () => [...rest, ...pops.reverse()];
  dealHand(g);
  for (const move of path) {
    const L = legalActions(g);
    if (move === 'c') act(g, 'call');
    else if (move === 'x') act(g, 'check');
    else {
      const size = move === 'o' ? 60 : move === 'jam' ? L.maxRaiseTo : Math.round((g.currentBet + (g.pot + L.toCall) * move) / 10) * 10;
      act(g, 'raise', Math.min(L.maxRaiseTo, Math.max(L.minRaiseTo, size)));
    }
  }
  assert.equal(g.actor, me, 'fixture actor');
  assert.deepEqual(g.board, cards, 'fixture board');
  return botView(g);
}
function playerView(view, level, profile = rosters[level][0]) {
  return { ...view, tableLevel: level, tableTier: tableTiers[level], difficultyTier: null, style: resolveStyle(profile) };
}
function rate(view, test, n = draws) {
  let hits = 0;
  for (let i = 0; i < n; i++) if (test(decide(view, rngFor(i)))) hits++;
  return hits / n;
}
const bets = a => a.type === 'raise';
const calls = a => a.type === 'call';
const station = { hands: 260, vpip: 160, pfr: 28, faceBet: 150, foldToBet: 23, raiseToBet: 4, betOpp: 200, bets: 38 };
const folder = { hands: 260, vpip: 63, pfr: 41, faceBet: 150, foldToBet: 94, raiseToBet: 7, betOpp: 200, bets: 60, faceSmallBet: 48, foldToSmallBet: 18, faceOverbet: 45, foldToOverbet: 40 };
const barrel = { hands: 260, vpip: 155, pfr: 120, betOpp: 200, bets: 166, faceBet: 100, foldToBet: 71, raiseToBet: 16, cbetOpp: 95, cbet: 88, flopCbetTurnOpp: 68, flopCbetTurnCheck: 7, riverWeakShows: 24, riverValueShows: 12 };
const quit = { ...barrel, flopCbetTurnCheck: 61 };
const checks = {};

// Migration and observation use real action amounts, including a raise over a small bet.
{
  const legacy = migrateReads({ hands: 9, voluntaryPreflop: 6, preflopRaises: 2 });
  const normalized = normalizeStats([legacy, { hands: 3, bets: 1 }], 2);
  assert.equal(normalized[0].vpip, 6);
  assert.equal(normalized[1].faceSmallBet, 0);
  const old = [{ hands: 8 }, {}];
  const history = [
    { street: 'preflop', seat: 0, type: 'call', toCall: 10 },
    { street: 'preflop', seat: 1, type: 'raise', toCall: 0 },
    { street: 'preflop', seat: 0, type: 'call', toCall: 40 },
    { street: 'flop', type: 'street' },
    { street: 'flop', seat: 1, type: 'raise', amount: 30, toCall: 0, pot: 130 },
    { street: 'flop', seat: 0, type: 'raise', amount: 190, toCall: 30, pot: 320 },
    { street: 'flop', seat: 1, type: 'fold', amount: 0, toCall: 160, pot: 320 },
  ];
  recordHand(old, { players: [{}, {}], history, result: { showdown: false } });
  assert.deepEqual([old[0].hands, old[0].limps, old[0].limpCalls, old[0].faceSmallBet, old[1].foldToOverbet], [9, 1, 1, 1, 1]);
  const prior = responseFoldRate(.33, tendencies());
  assert.ok(Math.abs(responseFoldRate(.33, tendencies({ faceSmallBet: 1, foldToSmallBet: 1 })) - prior) < .05);
  assert.ok(responseFoldRate(1.45, tendencies(folder)) > responseFoldRate(.33, tendencies(folder)) + .40);
}

// The Career rank wins even when its cash-table label or a saved actor says "master".
{
  const v = publicSpot({ board: 'As 7c 2d', path: ['o', 'c', 'x'] });
  for (const [difficultyTier, tableTier] of [[1, null], [2, null], [null, 'rec'], [null, 'rookie']]) {
    const a = decide({ ...playerView(v, 'master'), tableTier, difficultyTier }, mulberry32(1));
    assert.doesNotMatch(a.reason, /Apex|Pro /);
  }
  for (const [level, tier, title] of [['advanced', null, 'Pro'], ['normal', 4, 'Pro'], ['master', null, 'Apex'], ['kpc-squid', null, 'Apex'], ['advanced', 5, 'Apex']]) {
    assert.match(decide({ ...v, style: PROFILES[0].personality, tableLevel: level, tableTier: null, difficultyTier: tier }, mulberry32(1)).reason, new RegExp(title));
  }
  for (const p of [CAREER_CAST.ivey, CAREER_CAST.galfond, CAREER_CAST.TonyLin, CAREER_CAST.Kasper]) {
    assert.match(decide(playerView(v, 'normal', p), mulberry32(1)).reason, /Apex/);
  }
}

// Same board and same underpair. Holding Qh removes four credible bricked hearts.
{
  const board = 'Ks 9h 6h 2c 3d';
  const path = ['c','x', .5,'c', .6,'c', 1];
  const base = publicSpot({ board, hole: 'Qs Qc', path });
  const w = new Float64Array(COMBOS);
  for (const hand of ['Kc Jc','Kd Js','9s 9d','6s 6d','Kh Td','Ah Qh','Qh Jh','Qh Th','Qh 8h','Jh Th']) w[index(hand)] = 1;
  const groups = missedDraws(getBoardTable(base.board), base.board);
  assert.equal(groups[index('Ah Qh')], 1);
  assert.equal(groups[index('9s 9d')], 0);
  const hand = hole => playerView({ ...base, hole: C(hole), legal: { ...base.legal, canRaise: false }, ranges: { weights: [base.ranges.weights[0], w] } }, 'master');
  checks.unblockedCall = rate(hand('Qs Qc'), calls);
  checks.blockedCall = rate(hand('Qh Qc'), calls);
  assert.ok(checks.unblockedCall > checks.blockedCall + .55, JSON.stringify(checks));
}

// Compare a thin value bet to closing the action. A range consisting of better
// hands and busted air makes checking attractive. A station pays with worse pairs.
for (const level of ['advanced','master']) {
  const river = 'Kd 9s 4c 2h 3d', path = ['o','c','x',.55,'c','x',.55,'c','x'];
  const spot = read => {
    const v = publicSpot({ board: river, hole: 'Kh Jc', path, read });
    const weights = new Float64Array(COMBOS);
    for (const hand of ['9h 9d','4h 4d','Ac Ad','Ks Qs','Ks Ts','Ks 8s','Ks 7s','Qh Qd','Jh Jd','Ah Qh','Jh Th','Th 8h']) weights[index(hand)] = 1;
    return playerView({ ...v, ranges: { weights: [v.ranges.weights[0], weights] } }, level);
  };
  const paid = rate(spot(station), bets), control = rate(spot(folder), bets);
  checks[level + 'ThinBet'] = [paid, control];
  assert.ok(paid > control + .12, level + ' thin value ' + [paid, control]);
  const polarized = spot({});
  const polar = new Float64Array(COMBOS);
  for (const hand of ['9h 9d','4h 4d','Ac Ad','Ks Qs','2c 2s','Ac 5c','Qh Jh','Js Th','Ah Qh','Jh Th','Th 8h','Jd 8d']) polar[index(hand)] = 1;
  polarized.ranges.weights[1] = polar;
  assert.ok(rate(polarized, a => a.type === 'check') > .85, level + ' should take its showdown against a polar range');
  const air = read => playerView(publicSpot({ board: 'Ks 7d 2h 9c 3s', hole: 'Qh Jh', path, read }), level);
  const f = air(folder), s = air(station);
  assert.ok(rate(f, bets) > rate(s, bets) + .45);
  if (level === 'master') assert.ok(rate(f, a => a.amount > f.pot) > .60);
}

// Average a range of air/backdoors/pairs, keeping position and price fixed.
for (const level of ['advanced','master']) {
  let drySmall = 0, wetBet = 0;
  const holes = ['Qc Jd','Tc 9c','Ah Qh','Kh Jh','8c 8d','5c 5d','Jc 4d','Ac Td'];
  for (const hole of holes) {
    const spot = board => playerView(publicSpot({ board, hole, me: 1, path: ['c', 'o', 'c'] }), level);
    const dry = spot('Ks 7d 2c'), wet = spot('9s 7s 6d');
    drySmall += rate(dry, a => bets(a) && a.amount <= dry.pot * .46, 20);
    wetBet += rate(wet, bets, 20);
  }
  checks[level + 'Texture'] = [drySmall / holes.length, wetBet / holes.length];
  assert.ok(drySmall / holes.length > .50 && drySmall > wetBet + holes.length * .14, level + ' texture ' + checks[level + 'Texture']);
  const wetDraw = playerView(publicSpot({ board: '8s 7s 4d', hole: '6s 5s', me: 1, path: ['o','c','x',.55] }), level);
  assert.ok(rate(wetDraw, bets) > .6, level + ' protects its OOP check range');
  const probe = [], lead = [], delayed = [];
  for (const hole of ['Qh Jh','Jc Td','Qc 9h','Qd 8d','Ts 9s','Tc 8c']) {
    const turn = (me, path) => playerView(publicSpot({ board: 'Ks 7d 2c 4h', hole, me, path }), level);
    probe.push(rate(turn(1, ['o','c','x','x']), bets, 24));
    lead.push(rate(turn(1, ['o','c','x',.6,'c']), bets, 24));
    delayed.push(rate(turn(0, ['o','c','x','x','x']), bets, 24));
  }
  const mean = xs => xs.reduce((sum, n) => sum + n, 0) / xs.length;
  checks[level + 'TurnLines'] = [mean(probe), mean(lead), mean(delayed)];
  assert.ok(mean(probe) > mean(lead) + .20 && mean(delayed) > .12, level + ' turn lines ' + checks[level + 'TurnLines']);
}

{
  const profile = KPC_SQUID_PROFILES.find(p => p.name === 'TS Wang');
  const trap = read => playerView(publicSpot({ board: 'As 7d 2c', hole: 'Ad Ac', me: 1, path: ['o','c','x',.66], read }), 'master', profile);
  checks.trapCalls = [rate(trap(barrel), calls), rate(trap(station), calls)];
  assert.ok(checks.trapCalls[0] > checks.trapCalls[1] + .50, 'induce another barrel with top set');
  const float = (read, hole) => playerView(publicSpot({ board: 'Ks 7d 2c', hole, path: ['c','o','c',.55], read }), 'master', KPC_SQUID_PROFILES[4]);
  const highCards = ['Qh Jh','Jc Td','As 4c','Qd 8d','Ts 9s','Ah 6h'];
  checks.floatCalls = [quit, barrel].map(read => highCards.reduce((n, hand) => n + rate(float(read, hand), calls, 32), 0) / highCards.length);
  const turn = (read, path, hole) => playerView(publicSpot({ board: 'Ks 7d 2c 4h', hole, path, read }), 'master', KPC_SQUID_PROFILES[0]);
  checks.turnStabs = [quit, barrel].map(read => highCards.reduce((n, hand) => n + rate(turn({ ...read, foldToBet: 44 }, ['c','o','c',.55,'c','x'], hand), bets, 24), 0) / highCards.length);
  assert.ok(checks.floatCalls[0] > checks.floatCalls[1] + .30 && checks.turnStabs[0] > checks.turnStabs[1] + .30);
}

// Squid scoring is for the sole main-pot winner. Check award carry and the final
// squidless-player liability with the same public functions the table passes to bots.
{
  const g = createGame({ seed: 1 });
  g.squidMode = true; g.tableLevel = 'kpc-squid';
  ensureSquidRound(g);
  assert.equal(nextSquidAward(g), 2);
  const first = squidPotBonus(g, 0);
  g.squidFirstPending = false;
  assert.ok(first > squidPotBonus(g, 0));
  g.squidCarry = 2; assert.equal(nextSquidAward(g), 3);
  g.squidCarry = 0; g.squidDealt = g.squidTotal - 2;
  g.squidCounts = [0,0,2,2,2,2,1,1]; g.squidValues = [0,0,10000,10000,10000,10000,5000,5000];
  assert.equal(nextSquidAward(g), 2);
  assert.equal(squidNeed(g, 0), 1);
  assert.ok(squidPotBonus(g, 0) > first);
  const v = playerView(publicSpot({ board: 'As Ks Qs Js Ts', hole: '7c 4d', path: ['c','x','x','x','x','x','jam'] }), 'master');
  const a = decide(v, rngFor(0)), b = decide({ ...v, squid: { bonus: 1000000, need: 1 } }, rngFor(0));
  assert.equal(a.type, 'call'); assert.deepEqual(a, b);
  const trash = playerView(publicSpot({ hole: '7c 2d', me: 1, path: ['jam'], bb: 500 }), 'master');
  assert.ok(rate({ ...trash, squid: { bonus: 20 * trash.bigBlind, need: 1 } }, a => a.type === 'fold') > .98);
  const steal = playerView(publicSpot({ hole: '7c 2d', me: 1, path: ['o'] }), 'master');
  assert.ok(rate(steal, calls) < .15 && rate({ ...steal, squid: { bonus: 25 * steal.bigBlind, need: 1 } }, calls) > .85);
}

// A short stack always takes the main pot. The caller still wins a 3,600-chip
// side pot against the covering pair, with 1,000 left to pay. No squid is earned.
{
  const v = playerView(publicSpot({ board: 'Ks 9h 6h 2c 3d', hole: 'Qs Qc', path: ['c','x','x','x','x','x','jam'] }), 'master');
  Object.assign(v, { stack: 1010, total: 1000, bet: 0, pot: 3200, currentBet: 1000, squid: { bonus: 80000, need: 1 } });
  v.legal = { ...v.legal, toCall: 1000, canRaise: false };
  Object.assign(v.players[0], { stack: 1010, total: 1000, bet: 0 });
  Object.assign(v.players[1], { stack: 0, total: 2000, bet: 1000, allIn: true });
  Object.assign(v.players[2], { stack: 0, total: 200, bet: 0, allIn: true, busted: false, folded: false });
  const w = hand => { const w = new Float64Array(COMBOS); w[index(hand)] = 1; return w; };
  v.ranges = { weights: [v.ranges.weights[0], w('Js Tc'), w('Kd Kc')] };
  assert.match(decide(v, rngFor(3)).reason, /EV 130\.00bb/);
  assert.match(decide({ ...v, bounty: { covering: true, oppBountyChips: 500 } }, rngFor(3)).reason, /EV 155\.00bb/);
  const split = { ...v, board: C('As Ks Qs Js Ts'), hole: C('7c 4d'), ranges: { weights: [v.ranges.weights[0], w('Jh Tc'), w('Kd Kc')] } };
  assert.match(decide(split, rngFor(3)).reason, /EV 50\.00bb/);
  const bubble = { ...split, icm: { bubbleFactor: 4.5, safeStack: true, isSatellite: true } };
  assert.match(decide(bubble, rngFor(7)).reason, /EV 50\.00bb/);
}

// Actual opening and reraising frequencies across all 1,326 equally weighted deals.
{
  const g = createGame({ seed: 73, rng: mulberry32(11) }); dealHand(g);
  for (let s = 3; s < 7; s++) act(g, 'fold');
  const open = botView(g);
  open.history = open.history.slice();
  open.ranges = { weights: open.ranges.weights.map(w => w.slice()) };
  act(g, 'raise', 50);
  const defend = botView(g);
  const signatures = {};
  for (const [level, names] of Object.entries({ rookie: ['Mason','Ethan'], normal: ['Blake','Ethan'], advanced: ['Victor','Miles'], master: ['Tom Dwan','老臧','TS Wang'] })) {
    for (const name of names) {
      const profile = rosters[level].find(p => p.name === name), a = playerView(open, level, profile), b = playerView(defend, level, profile);
      let vpip = 0, three = 0;
      for (let k = 0; k < COMBOS; k++) {
        a.hole = b.hole = [COMBO_A[k], COMBO_B[k]];
        if (decide(a, rngFor(k)).type !== 'fold') vpip++;
        if (bets(decide(b, rngFor(k)))) three++;
      }
      signatures[level + '/' + name] = [vpip / COMBOS, three / COMBOS];
    }
    const [loose, snug] = names.map(n => signatures[level + '/' + n]);
    assert.ok(loose[0] > snug[0] + .075 && (level === 'rookie' || loose[1] > snug[1] + .012), level + ' ' + JSON.stringify(signatures));
  }
  checks.signatures = signatures;
}

{
  const profiles = ['Tom Dwan','老臧','TS Wang'].map(name => KPC_SQUID_PROFILES.find(p => p.name === name));
  const overs = [], floats = [], traps = [];
  for (const p of profiles) {
    const river = playerView(publicSpot({ board: 'Kh 7h 2c 6s Jd', hole: 'Ac 3c', path: ['o','c','x',.55,'c','x',.55,'c','x'] }), 'master', p);
    overs.push(rate(river, a => a.amount > river.pot));
    const flop = playerView(publicSpot({ board: 'Ks 7d 2c', hole: 'Jc Td', path: ['c','o','c',.55], read: { ...barrel, flopCbetTurnCheck: 40 } }), 'master', p);
    floats.push(rate(flop, calls));
    const set = playerView(publicSpot({ board: 'As 7d 2c', hole: 'Ad Ac', me: 1, path: ['o','c','x',.66], read: { ...barrel, bets: 80 } }), 'master', p);
    traps.push(rate(set, calls));
  }
  checks.legendOverbets = overs; checks.legendFloats = floats; checks.legendTraps = traps;
  assert.ok(overs[0] > Math.max(overs[1], overs[2]) + .10 && overs[1] > overs[2], 'overbet signatures ' + overs);
  assert.ok(floats[0] > floats[2] + .10 && traps[2] > traps[0] + .05, 'float/trap signatures ' + [floats, traps]);
}

// Freeze our cards and the public range while changing only the observed preflop
// opportunities. A5s can 4-bet a frequent light 3-bettor who surrenders to 4-bets.
{
  const w = playerView(publicSpot({ hole: 'Ah 5h', path: ['o',.9] }), 'master');
  const loose = { hands: 150, threeBetOpp: 80, threeBet: 20, face4Bet: 30, foldTo4Bet: 24 };
  const tight = { hands: 150, threeBetOpp: 80, threeBet: 3, face4Bet: 30, foldTo4Bet: 6 };
  const versus = (v, read) => ({ ...v, reads: v.reads.map((r, s) => s === 1 - v.seat ? { ...r, ...read } : r) });
  assert.ok(rate(versus(w, loose), bets) > rate(versus(w, tight), bets) + .20);
  const iso = playerView(publicSpot({ hole: '9c 5s', me: 1, path: ['c'] }), 'master');
  const limper = { hands: 130, limpOpp: 95, limps: 55, limpFaceRaise: 42 };
  const folds = versus(iso, { ...limper, limpCalls: 4 }), pays = versus(iso, { ...limper, limpCalls: 38 });
  let isoGap = 0;
  for (let k = 0; k < COMBOS; k++) {
    folds.hole = pays.hole = [COMBO_A[k], COMBO_B[k]];
    isoGap += Number(bets(decide(folds, rngFor(k)))) - Number(bets(decide(pays, rngFor(k))));
  }
  assert.ok(isoGap / COMBOS > .20, 'isolate habitual limp/folders');
}

console.log('Astral strategic frequencies', JSON.stringify(checks));

// Fresh eight-handed deals also measure the first decision on a previously unseen
// board. Duplicate matches below share the public board cache across their copies.
{
  const begin = decisions.length, rng = mulberry32(0xc01d);
  for (let h = 0; h < 120; h++) {
    const level = ['rookie','normal','advanced','master'][h % 4];
    const g = createGame({ seed: 10009 + h, rng });
    g.tableLevel = level; g.tableTier = tableTiers[level]; g.expertSeats = [];
    g.button = h % 8;
    g.players.forEach((p, s) => { p.profile = rosters[level][(s + h) % 7]; });
    dealHand(g);
    while (g.street !== 'complete') {
      const a = decide(botView(g), rng);
      act(g, a.type, a.amount);
    }
  }
  const times = decisions.slice(begin);
  const avg = times.reduce((n, ms) => n + ms, 0) / times.length, worst = Math.max(...times);
  console.log('120 fresh eight-handed deals', { decisions: times.length, avgMs: +avg.toFixed(3), worstMs: +worst.toFixed(2) });
  assert.ok(avg < 15 && worst < 150, 'eight-handed decision latency ' + [avg, worst]);
}

const pairs = [['master','advanced'], ['master','rookie'], ['advanced','normal'], ['advanced','rookie'], ['normal','rookie']];
const perMatch = pairs.map(() => ({
  tables: [headsUpGame(), headsUpGame()], reads: [new Map(), new Map()], deals: 0, sum: 0, sumSq: 0,
}));
const decks = 49 * 96; // every one of the 7 × 7 personality matchups equally often
const deckRng = mulberry32(0x41535452);
const streets = { preflop: 0, flop: 1, turn: 2, river: 3 };
const benchmarkStart = decisions.length;
// Budget four equal blocks for the closest matchup, with fixed stopping points.
for (let d = 0; d < decks * 4; d++) {
  const deck = shuffled(deckRng), seed = Math.floor(deckRng() * 0x100000000);
  for (let m = 0; m < pairs.length; m++) {
    if (m !== 0 && d >= decks) continue;
    const levels = pairs[m], match = perMatch[m];
    const profiles = [rosters[levels[0]][d % 7], rosters[levels[1]][Math.floor(d / 7) % 7]];
    let pairBB = 0;
    for (let mirror = 0; mirror < 2; mirror++) {
      const g = match.tables[mirror], reads = match.reads[mirror];
      g._nextButton = d % 2;
      g.onDealDeck = () => deck.slice();
      for (let seat = 0; seat < 2; seat++) {
        const profile = profiles[seat ^ mirror], key = levels[seat ^ mirror] + '/' + profile.name;
        if (!reads.has(key)) reads.set(key, emptyStats());
        g.stats[seat] = reads.get(key);
        Object.assign(g.players[seat], { busted: false, stack: 2000, name: profile.name, profile });
      }
      dealHand(g);
      const ordinals = new Uint8Array(8);
      while (g.street !== 'complete') {
        const seat = g.actor, level = levels[seat ^ mirror], turn = 2 * streets[g.street] + seat;
        g.tableLevel = level; g.tableTier = tableTiers[level];
        const rng = rngFor(seed + turn * 32 + ordinals[turn]++);
        const action = decide(botView(g), rng);
        act(g, action.type, action.amount);
      }
      assert.equal(g.players[0].stack + g.players[1].stack, 4000);
      pairBB += (g.players[mirror].stack - 2000) / g.bigBlind;
      recordHand(g.stats, g); // the two copies never share observations
    }
    const mean = pairBB / 2;
    match.deals++; match.sum += mean; match.sumSq += mean * mean;
  }
}
const boardTimes = decisions.slice(benchmarkStart), avg = boardTimes.reduce((n, ms) => n + ms, 0) / boardTimes.length;
const worst = boardTimes.reduce((a, b) => Math.max(a, b), 0);
const results = perMatch.map((m, i) => {
  const n = m.deals, mean = m.sum / n;
  const se = Math.sqrt((m.sumSq - n * mean * mean) / ((n - 1) * n));
  return { match: pairs[i].join(' vs '), hands: n * 2, bb100: +(mean * 100).toFixed(2), pairedSE: +(se * 100).toFixed(2) };
});
console.table(results);
console.log('Head-to-head chooseAction latency', { decisions: boardTimes.length, avgMs: +avg.toFixed(3), worstMs: +worst.toFixed(2) });
// Directional regression: require the one-sided 95% paired lower bound to clear
// break-even, with an additional 5 BB/100 margin for the entry-level matchup.
for (const result of results) {
  const lower = result.bb100 - 1.645 * result.pairedSE;
  assert.ok(lower > (result.match === 'normal vs rookie' ? 5 : 0), JSON.stringify(result));
}
assert.ok(avg < 15 && worst < 150, 'decision latency ' + [avg, worst]);
