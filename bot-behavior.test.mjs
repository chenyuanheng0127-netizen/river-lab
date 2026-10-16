import assert from 'node:assert/strict';
import { createGame, botAction, legalActions, PROFILES } from './dist/engine.mjs';

const SAMPLES = 256;
const TT = [8, 21];
const scaryRiver = [12, 24, 32, 43, 1]; // A♠ K♥ 8♦ 6♣ 3♠.

function fixture(spec, profile, seed, forbidHidden = false) {
  const g = createGame({ seed });
  Object.assign(g, {
    actor: 1, handNo: 1, button: 0, street: spec.street || 'preflop', board: [...(spec.board || [])],
    pot: spec.pot, currentBet: spec.bet, minRaise: spec.street ? spec.bet || 20 : Math.max(20, spec.bet - 20),
    actedAt: Array(8).fill(null), history: [{ seat: 0, name: '你', street: spec.street || 'preflop', type: 'raise', amount: spec.bet, raiseTo: spec.bet, pot: spec.pot, board: [...(spec.board || [])] }],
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
const cheapWeakHand = { hole: [0, 18], stack: 1980, ownBet: 20, bet: 40, pot: 140, ownTotal: 20, otherTotal: 40, otherStack: 1960, deadMoney: 80 };
const unraisedAK = { hole: [12, 24], stack: 1990, ownBet: 10, bet: 20, pot: 30, ownTotal: 10, otherTotal: 20, otherStack: 1980 };

const stats = {
  deepTT: measure(deepTT), shortTT: measure(shortTT),
  riverUnderpair: measure(riverUnderpair), shortOverpair: measure(shortOverpair),
  riverNuts: measure(riverNuts), boardOnlyPair: measure(boardOnlyPair),
  deepAA: measure({ ...deepTT, hole: [12, 25] }),
  unraisedAK: measure(unraisedAK),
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
assert.ok(stats.unraisedAK.raise > .10, 'AK can raise an unraised pot for value, despite not being a pocket pair');
assert.ok(stats.boardOnlyPair.fold > .85, 'A pair printed on the board is not treated as a personal strong pair');
const cheapContinues = Object.values(stats.cheapByName).map(value => 1 - value.fold);
assert.ok(Math.max(...cheapContinues) - Math.min(...cheapContinues) > .20, 'Risk preferences produce meaningfully different cheap-call frequencies');
assert.ok(stats.cheapByName.Ethan.fold - stats.cheapByName.Mason.fold > .20, 'The tighter player releases more weak hands than the loose caller');

console.log('Bot behavior checks passed: contextual commitments, weak pairs, style diversity, legal actions, hidden-card boundaries.');
