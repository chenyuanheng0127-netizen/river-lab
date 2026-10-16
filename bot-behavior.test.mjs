import assert from 'node:assert/strict';
import { createGame, startHand, act, botAction, legalActions, evaluate, PROFILES } from './dist/engine.mjs';
import { calculateEquity } from './dist/strategy.mjs';

const SAMPLES = 64;
const TT = [8, 21];
const scaryRiver = [12, 24, 32, 43, 1]; // A♠ K♥ 8♦ 6♣ 3♠.

function fixture(spec, profile, seed, forbidHidden = false) {
  const g = createGame({ seed });
  Object.assign(g, {
    actor: 1, handNo: 1, button: spec.button ?? 0, street: spec.street || 'preflop', board: [...(spec.board || [])],
    pot: spec.pot, currentBet: spec.bet, minRaise: spec.street ? spec.bet || 20 : Math.max(20, spec.bet - 20),
    actedAt: Array(8).fill(null), history: spec.history || [{ seat: 0, name: '你', street: spec.street || 'preflop', type: !spec.bet ? 'check' : !spec.street && spec.bet <= 20 ? 'blind' : 'raise', amount: spec.bet, raiseTo: spec.bet, pot: spec.pot, board: [...(spec.board || [])] }],
    startingStacks: Array(8).fill(spec.startingStack || 2000),
  });
  g.players.forEach(p => Object.assign(p, { folded: true, allIn: false, bet: 0, total: 0, stack: 2000, hole: [] }));
  Object.assign(g.players[0], { folded: false, bet: spec.bet, total: spec.otherTotal ?? spec.bet, stack: spec.otherStack ?? 0, allIn: (spec.otherStack ?? 0) === 0, hole: [48, 49] });
  Object.assign(g.players[1], { name: profile.name, profile: { ...profile }, folded: false, hole: [...spec.hole], bet: spec.ownBet || 0, total: spec.ownTotal || spec.ownBet || 0, stack: spec.stack });
  g.players[2].total = spec.deadMoney || 0;
  if (forbidHidden) {
    Object.defineProperty(g, 'deck', { get() { throw new Error('Bot read the real deck'); } });
    g.players.forEach((p, seat) => { if (seat !== 1) Object.defineProperty(p, 'hole', { get() { throw new Error('Bot read an opponent hole card'); } }); });
  }
  return g;
}

function measure(spec, profiles = PROFILES, forbidHidden = false) {
  const counts = { fold: 0, call: 0, check: 0, raise: 0, allInRaise: 0, total: profiles.length * SAMPLES };
  for (const profile of profiles) for (let trial = 0; trial < SAMPLES; trial++) {
    const seed = Math.imul(trial + 1, 2654435761) >>> 0;
    const g = fixture(spec, profile, seed, forbidHidden);
    const action = botAction(g);
    const legal = legalActions(g);
    assert.ok(['fold', 'call', 'check', 'raise'].includes(action?.type), 'Bot returns a legal action type');
    if (action.type === 'check') assert.equal(legal.canCheck, true);
    if (action.type === 'raise') {
      assert.equal(legal.canRaise, true);
      assert.ok(Number.isSafeInteger(action.amount) && action.amount >= legal.minRaiseTo && action.amount <= legal.maxRaiseTo, 'Raise respects chip and reopening limits');
      if (action.amount === legal.maxRaiseTo) counts.allInRaise++;
    }
    counts[action.type]++;
  }
  return Object.fromEntries(Object.entries(counts).map(([key, value]) => [key, key === 'total' ? value : value / counts.total]));
}

const deepTT = { hole: TT, stack: 2000, bet: 2000, pot: 2030, deadMoney: 30 };
const shortTT = { hole: TT, stack: 200, bet: 200, pot: 230, deadMoney: 30, startingStack: 200 };
const riverUnderpair = { hole: TT, street: 'river', board: scaryRiver, stack: 2000, bet: 1400, pot: 1800, ownTotal: 200, otherTotal: 1600, otherStack: 600, startingStack: 2200 };
const shortOverpair = { hole: TT, street: 'flop', board: [0, 16, 31], stack: 100, bet: 100, pot: 400, ownTotal: 150, otherTotal: 250, startingStack: 250 };
const riverNuts = { ...riverUnderpair, hole: [38, 51] }; // Set of aces, no possible straight or flush on this board.
const boardOnlyPair = { ...riverUnderpair, hole: [29, 43], board: [10, 23, 38, 44, 1] }; // Q Q A 7 3; 5♦ 6♣ adds no private pair.
const cheapWeakHand = { hole: [0, 18], stack: 2000, ownBet: 0, bet: 20, pot: 50, ownTotal: 0, otherTotal: 20, otherStack: 1980, deadMoney: 30 };
const unraisedAK = { hole: [12, 24], stack: 1990, ownBet: 10, bet: 20, pot: 30, ownTotal: 10, otherTotal: 20, otherStack: 1980 };
const smallRiverBet = { ...riverUnderpair, bet: 20, pot: 500, ownTotal: 240, otherTotal: 260, otherStack: 1740 };
const freePostflop = { street: 'flop', button: 1, stack: 1940, ownTotal: 60, otherTotal: 60, otherStack: 1940, bet: 0, pot: 120 };
function aggressorHistory(board) {
  return [{ seat: 1, street: 'preflop', type: 'raise', amount: 60, raiseTo: 60, pot: 80, board: [] }, { seat: 0, street: 'preflop', type: 'call', amount: 40, pot: 120, board: [] }, { seat: 0, street: 'flop', type: 'check', amount: 0, pot: 120, board }];
}
const topPair = { ...freePostflop, hole: [12, 24], board: [11, 16, 31] };
topPair.history = aggressorHistory(topPair.board);
const missedAggressor = { ...freePostflop, hole: [12, 24], board: [10, 15, 31] };
missedAggressor.history = aggressorHistory(missedAggressor.board);
const comboDraw = { ...freePostflop, hole: [7, 8], board: [9, 10, 13] };
comboDraw.history = aggressorHistory(comboDraw.board);
const lateProbe = { ...freePostflop, street: 'turn', hole: [1, 28], board: [11, 19, 33, 39] };
lateProbe.history = [{ seat: 0, street: 'preflop', type: 'call', amount: 20, pot: 40, board: [] }, { seat: 0, street: 'flop', type: 'check', amount: 0, pot: 120, board: lateProbe.board.slice(0, 3) }, { seat: 1, street: 'flop', type: 'check', amount: 0, pot: 120, board: lateProbe.board.slice(0, 3) }, { seat: 0, street: 'turn', type: 'check', amount: 0, pot: 120, board: lateProbe.board }];
const credibleRiver = { ...riverUnderpair, pot: 2720, ownTotal: 660, otherTotal: 2060, startingStack: 2660 };
credibleRiver.history = [
  { seat: 0, street: 'flop', type: 'raise', amount: 160, raiseTo: 160, pot: 360, board: scaryRiver.slice(0, 3) },
  { seat: 1, street: 'flop', type: 'call', amount: 160, toCall: 160, pot: 520, board: scaryRiver.slice(0, 3) },
  { seat: 0, street: 'turn', type: 'raise', amount: 400, raiseTo: 400, pot: 920, board: scaryRiver.slice(0, 4) },
  { seat: 1, street: 'turn', type: 'call', amount: 400, toCall: 400, pot: 1320, board: scaryRiver.slice(0, 4) },
  { seat: 0, street: 'river', type: 'raise', amount: 1400, raiseTo: 1400, pot: 2720, board: scaryRiver },
];

const stats = {
  deepTT: measure(deepTT), shortTT: measure(shortTT),
  riverUnderpair: measure(riverUnderpair), shortOverpair: measure(shortOverpair),
  riverNuts: measure(riverNuts), boardOnlyPair: measure(boardOnlyPair),
  deepAA: measure({ ...deepTT, hole: [12, 25] }),
  unraisedAK: measure(unraisedAK),
  smallRiverBet: measure(smallRiverBet), credibleRiver: measure(credibleRiver),
  topPair: measure(topPair), missedAggressor: measure(missedAggressor), comboDraw: measure(comboDraw), lateProbe: measure(lateProbe),
  cheapByName: Object.fromEntries(PROFILES.map(profile => [profile.name, measure(cheapWeakHand, [profile])])),
};
console.log(JSON.stringify(stats, null, 2));

// This is a hard information boundary, independent of how good the heuristic is.
measure(riverUnderpair, PROFILES, true);
measure(shortOverpair, PROFILES, true);
measure(deepTT, PROFILES, true);

// These broad aggregate checks encode context, not a claim that a particular pair must always fold or jam.
assert.ok(stats.deepTT.fold > .65, 'TT usually avoids a 100 BB preflop commitment against a huge jam');
assert.ok(1 - stats.shortTT.fold > .30, 'TT can continue against a 10 BB jam');
assert.ok(stats.deepTT.fold - stats.shortTT.fold > .25, 'Effective stack depth materially changes the TT decision');
assert.ok(stats.riverUnderpair.fold > .85, 'TT under three overcards usually folds to a 3.5-pot river bet');
assert.ok(stats.riverUnderpair.allInRaise < .02, 'A weak river pair rarely converts a huge call into a whole-stack bluff');
assert.ok(1 - stats.shortOverpair.fold > .65, 'Dry low-SPR TT overpair can pay a small final commitment');
assert.ok(1 - stats.riverNuts.fold > .90, 'Nutted river value does not become artificially timid');
assert.ok(stats.riverNuts.raise > .10, 'Nuts can value-raise when the opponent still has chips');
assert.ok(1 - stats.deepAA.fold > .90, 'Premium AA can accept a deep preflop commitment');
assert.ok(stats.unraisedAK.raise > .45, 'AK usually raises an unraised pot for value, despite not being a pocket pair');
assert.ok(stats.boardOnlyPair.fold > .85, 'A pair printed on the board is not treated as a personal strong pair');
const cheapContinues = Object.values(stats.cheapByName).map(value => 1 - value.fold);
assert.ok(Math.max(...cheapContinues) - Math.min(...cheapContinues) > .20, 'Risk preferences produce meaningfully different marginal-price call frequencies');
assert.ok(stats.cheapByName.Ethan.fold - stats.cheapByName.Mason.fold > .20, 'The tighter player releases more weak hands than the loose caller');

assert.ok(1 - stats.smallRiverBet.fold > .55, 'A token 20-chip river bet into 480 does not magically force every weak pair to fold');
assert.ok(stats.credibleRiver.fold > .70, 'Credible large multi-street pressure makes an underpair release often');
assert.ok(stats.credibleRiver.fold - stats.smallRiverBet.fold > .35, 'Response reflects price and betting history, rather than blindly fearing any bet');
assert.ok(stats.topPair.raise > .45, 'Strong top pair frequently bets when checked to');
assert.ok(stats.missedAggressor.raise > .20, 'A heads-up preflop aggressor sometimes continuation-bets after missing');
assert.ok(stats.comboDraw.raise > .25, 'A strong combo draw can semi-bluff instead of always taking a free card');
assert.ok(stats.lateProbe.raise > .10, 'Late position can probe after the previous street checked through');

function publicView(g) {
  const p = g.players[g.actor];
  return { seat: g.actor, hole: [...p.hole], board: [...g.board], button: g.button, bigBlind: g.bigBlind, pot: g.pot, currentBet: g.currentBet, minRaise: g.minRaise, stack: p.stack, bet: p.bet, total: p.total, legal: legalActions(g), style: { risk: p.profile.risk, looseness: p.profile.looseness, aggression: p.profile.aggression }, players: g.players.map((q, seat) => ({ seat, stack: q.stack, bet: q.bet, total: q.total, folded: q.folded, allIn: q.allIn })), history: g.history, street: g.street };
}
function rng(seed = 7) { return () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; }; }
const aaView = publicView(fixture({ ...deepTT, hole: [12, 25] }, PROFILES[0], 1));
const aaEquity = calculateEquity(aaView, evaluate, rng(), { samples: 1600, uniform: true }).equity;
assert.ok(aaEquity > .80 && aaEquity < .90, `AA vs one random hand has roughly 85% equity, got ${aaEquity}`);
const ttView = publicView(fixture(deepTT, PROFILES[0], 1));
const ttUniform = calculateEquity(ttView, evaluate, rng(), { samples: 1000, uniform: true }).equity;
const ttJamRange = calculateEquity(ttView, evaluate, rng(), { samples: 1000 }).equity;
assert.ok(ttJamRange < ttUniform - .08, 'At the same pot odds, a credible huge-raise range reduces TT equity relative to random cards');
const royalGame = fixture({ ...deepTT, street: 'river', hole: [13, 14], board: [8, 9, 10, 11, 12] }, PROFILES[0], 1);
royalGame.players.forEach(p => { p.folded = false; });
const royalEquity = calculateEquity(publicView(royalGame), evaluate, rng(), { samples: 40, uniform: true }).equity;
assert.equal(royalEquity, 1 / 8, 'A shared royal flush splits eight ways');

// Old policy: seed 81073 / 150 hands let this human coast to the river for ≤ 1 BB in 96 hands (64%).
// It raised preflop in 9.3% of hands, bet 4.9% of free postflop opportunities, and went to showdown 91.3%.
const passiveGame = createGame({ seed: 81073 });
const passive = { hands: 150, heroOneBBRiver: 0, flops: 0, showdowns: 0, botPreflopRaiseHands: 0, botPostflopChecksAvailable: 0, botPostflopBets: 0 };
for (let hand = 0; hand < passive.hands; hand++) {
  startHand(passiveGame);
  let steps = 0, cheapRiver = false, raised = false;
  while (!passiveGame.result && steps++ < 2000) {
    const g = passiveGame, hero = g.players[0], legal = legalActions(g);
    if (g.board.length === 5 && !hero.folded && hero.total <= g.bigBlind) cheapRiver = true;
    if (g.actor === 0) act(g, legal.canCheck ? 'check' : hero.total + Math.min(legal.toCall, hero.stack) <= g.bigBlind ? 'call' : 'fold');
    else {
      const street = g.street;
      if (street !== 'preflop' && legal.canCheck) passive.botPostflopChecksAvailable++;
      const action = botAction(g);
      if (action.type === 'raise') {
        if (street === 'preflop') raised = true;
        else if (legal.canCheck) passive.botPostflopBets++;
      }
      act(g, action.type, action.amount);
    }
  }
  assert.ok(passiveGame.result, 'Passive-human simulation terminates');
  const hero = passiveGame.players[0];
  if (passiveGame.board.length === 5 && !hero.folded && hero.total <= passiveGame.bigBlind) cheapRiver = true;
  passive.heroOneBBRiver += cheapRiver;
  passive.flops += passiveGame.board.length >= 3;
  passive.showdowns += passiveGame.result.showdown;
  passive.botPreflopRaiseHands += raised;
}
console.log('Passive-human exploitation check:', JSON.stringify(passive));
assert.ok(passive.heroOneBBRiver / passive.hands < .30, 'Limping one BB and checking cannot reliably coast alive to the river');
assert.ok(passive.botPreflopRaiseHands / passive.hands > .35, 'Bots often raise instead of letting every hand limp through');
assert.ok(passive.botPostflopBets / passive.botPostflopChecksAvailable > .12, 'Bots actively bet some free postflop opportunities');
assert.ok(passive.showdowns / passive.hands < .80, 'Nearly every hand no longer drifts passively to showdown');
assert.ok(passive.flops / passive.hands > .40, 'Aggression does not reduce the table to folding preflop every hand');
console.log('Bot behavior checks passed: contextual commitments, active betting, numerical calibration, public ranges, passive-human exploitation, hidden-card boundaries.');
