import assert from 'node:assert/strict';
import { createGame, startHand, act, botAction, legalActions, evaluate, cardText, PROFILES } from './dist/engine.mjs';
import { calculateEquity } from './dist/strategy.mjs';

const suits = 'shdc';
const card = text => suits.indexOf(text.at(-1)) * 13 + '23456789TJQKA'.indexOf(text[0]);
const cards = text => text.split(' ').map(card);
const sum = a => a.reduce((v, n) => v + n, 0);
const chips = g => sum(g.players.map(p => p.stack)) + g.pot;

assert.equal(cardText(card('As')), 'A♠');
assert.equal(evaluate(cards('As 2h 3d 4c 5s Kh Qh')).category, 4);
assert.equal(evaluate(cards('As 2h 3d 4c 5s Kh Qh')).kickers[0], 5);
assert.ok(evaluate(cards('2s 3h 4d 5c 6s')).score > evaluate(cards('As 2h 3d 4c 5s')).score);
assert.equal(evaluate(cards('As Js 8s 4s 2s Kh Qh')).category, 5);
assert.equal(evaluate(cards('As Ah Ad Ks Kh Kd 2h')).name, '葫芦');
assert.deepEqual(evaluate(cards('As Ah Ad Ks Kh Kd 2h')).kickers, [14, 13]);
assert.equal(evaluate(cards('9s Ts Js Qs Ks Ah Ac')).category, 8);
assert.equal(evaluate(cards('As Ah Ad Ac Ks Kh Qh')).category, 7);
assert.throws(() => evaluate(cards('As As')));

const checked = createGame({ seed: 10 });
startHand(checked);
for (let i = 0; checked.street !== 'complete' && i < 100; i++) act(checked, legalActions(checked).canCheck ? 'check' : 'call');
assert.equal(checked.street, 'complete');
assert.equal(checked.result.totalPot, 160);
assert.equal(checked.board.length, 5);
assert.equal(chips(checked), 16000);
assert.equal(checked.heroDecisions.length, 4);
assert.ok(checked.heroDecisions.every(s => !s.opponents.some(o => 'hole' in o)));
startHand(checked);
assert.equal(checked.button, 1);
assert.equal(checked.smallBlindSeat, 2);
assert.equal(checked.bigBlindSeat, 3);

function fixture({ seats, board = '2s 3h 7d 8c 9s', currentBet, minRaise = 100, actor, pending, actedAt = [] }) {
  const g = createGame({ seed: 1 });
  g.handNo = 1; g.street = 'river'; g.board = cards(board); g.deck = [];
  g.currentBet = currentBet; g.minRaise = minRaise; g.actor = actor; g.pending = pending;
  g.actedAt = Array(8).fill(null); actedAt.forEach((v, i) => { g.actedAt[i] = v; });
  for (const p of g.players) Object.assign(p, { hole: cards('4s 5h'), stack: 0, total: 0, bet: 0, folded: true, allIn: false });
  seats.forEach((p, i) => Object.assign(g.players[i], { folded: false, allIn: p.stack === 0, hole: cards(p.hole || '4s 5h'), ...p, hole: cards(p.hole || '4s 5h') }));
  g.pot = sum(g.players.map(p => p.total));
  g.startingStacks = g.players.map(p => p.stack + p.total);
  return g;
}

const short = fixture({ seats: [
  { stack: 900, bet: 100, total: 100 },
  { stack: 50, bet: 100, total: 100 },
  { stack: 900, bet: 100, total: 100 },
], currentBet: 100, actor: 1, pending: [1, 2], actedAt: [100, null, null] });
act(short, 'raise', 150);
assert.equal(short.minRaise, 100);
act(short, 'call');
assert.equal(short.actor, 0);
assert.equal(legalActions(short).toCall, 50);
assert.equal(legalActions(short).canRaise, false);
assert.throws(() => act(short, 'raise', 250));
act(short, 'call');
assert.equal(short.street, 'complete');

const cumulative = fixture({ seats: [
  { stack: 900, bet: 100, total: 100 },
  { stack: 50, bet: 100, total: 100 },
  { stack: 100, bet: 100, total: 100 },
  { stack: 1000, bet: 0, total: 0 },
], currentBet: 100, actor: 1, pending: [1, 2, 3], actedAt: [100, null, null, null] });
act(cumulative, 'raise', 150);
act(cumulative, 'raise', 200);
act(cumulative, 'call');
assert.equal(cumulative.actor, 0);
assert.equal(legalActions(cumulative).canRaise, true);
assert.equal(legalActions(cumulative).minRaiseTo, 300);

const side = fixture({ seats: [
  { stack: 100, bet: 0, total: 0, hole: 'As Ah' },
  { stack: 0, bet: 200, total: 200, hole: 'Ks Kh' },
  { stack: 0, bet: 300, total: 300, hole: 'Qs Qh' },
], currentBet: 300, actor: 0, pending: [0] });
const before = chips(side);
assert.equal(legalActions(side).canRaise, false);
act(side, 'call');
assert.deepEqual(side.result.pots.map(p => p.amount), [300, 200]);
assert.deepEqual(side.players.slice(0, 3).map(p => p.stack), [300, 200, 100]);
assert.equal(side.result.totalPot, 500);
assert.equal(chips(side), before);
assert.equal(side.history.find(h => h.type === 'refund').amount, 100);

const fold = fixture({ seats: [
  { stack: 500, bet: 500, total: 500 },
  { stack: 900, bet: 100, total: 100 },
], currentBet: 500, actor: 1, pending: [1] });
act(fold, 'fold');
assert.equal(fold.result.showdown, false);
assert.equal(fold.result.totalPot, 200);
assert.equal(fold.players[0].stack, 1100);

const tie = fixture({ board: 'Ts Js Qs Ks As', seats: [
  { stack: 0, bet: 5, total: 5, hole: '2h 3h' },
  { stack: 10, bet: 5, total: 5, hole: '4h 5h' },
  { stack: 0, bet: 1, total: 1, hole: '6h 7h', folded: true },
], currentBet: 5, actor: 1, pending: [1], minRaise: 20 });
act(tie, 'check');
assert.equal(tie.players[0].stack, 5);
assert.equal(tie.players[1].stack, 16);

const runout = createGame({ seed: 23 });
startHand(runout);
for (let i = 0; runout.street !== 'complete' && i < 50; i++) {
  const legal = legalActions(runout);
  act(runout, legal.canRaise ? 'raise' : legal.canCheck ? 'check' : 'call', legal.maxRaiseTo);
}
assert.equal(runout.street, 'complete');
assert.equal(runout.board.length, 5);
assert.equal(chips(runout), 16000);

// Exercise all betting streets, rebuys, all-ins, JSON restoration, and varied personalities.
const game = createGame({ seed: 20261016 });
for (let hand = 0; hand < 250; hand++) {
  startHand(game);
  const bankroll = chips(game);
  let actions = 0;
  while (game.street !== 'complete') {
    assert.ok(++actions < 500, 'Betting must terminate');
    const action = botAction(game);
    assert.ok(action && ['call', 'check', 'fold', 'raise'].includes(action.type));
    act(game, action.type, action.amount);
    assert.equal(chips(game), bankroll);
    assert.ok(game.players.every(p => p.stack >= 0));
    if (game.street !== 'complete') assert.equal(game.pot, sum(game.players.map(p => p.total)));
  }
  assert.equal(sum(game.result.winners.map(w => w.amount)), game.result.totalPot);
  assert.equal(sum(game.result.pots.map(p => p.amount)), game.result.totalPot);
}
const restored = JSON.parse(JSON.stringify(game));
startHand(restored);
const restoredAction = botAction(restored);
act(restored, restoredAction.type, restoredAction.amount);
assert.ok(restored.handNo > 250);

function policyRate(spec, predicate) {
  let matched = 0;
  for (const profile of PROFILES) for (let sample = 1; sample <= 80; sample++) {
    const g = fixture({ seats: [
      { stack: spec.stack, bet: 0, total: spec.ownTotal || 0, hole: spec.hole || 'Ts Th' },
      { stack: 0, bet: spec.bet, total: spec.otherTotal || spec.bet, hole: '4h 5h' },
    ], currentBet: spec.bet, minRaise: spec.bet, actor: 0, pending: [0], board: spec.board || '2s 3h 7d 8c 9s' });
    g.rngState = Math.imul(sample, 2654435761) >>> 0;
    g.players[0].profile = profile;
    g.street = spec.board ? 'river' : 'preflop';
    g.board = spec.board ? cards(spec.board) : [];
    g.pot = spec.pot;
    g.history = Array.from({ length: spec.raises || 1 }, () => ({ street: g.street, type: 'raise' }));
    if (predicate(botAction(g))) matched++;
  }
  return matched / (PROFILES.length * 80);
}

const folded = action => action.type === 'fold';
assert.ok(policyRate({ stack: 20000, bet: 200, pot: 230 }, folded) < .1, 'A 10 BB villain does not put the covering 1,000 BB stack at risk');
assert.ok(policyRate({ stack: 2000, bet: 20000, pot: 20030 }, folded) > .9, 'Uncovered chips in a giant shove do not make TT a cheap call');
assert.ok(policyRate({ stack: 100, bet: 100, ownTotal: 1900, otherTotal: 2000, pot: 3900, hole: '2h 2d' }, folded) < .25, 'A committed pair can call a small last increment at excellent odds');
assert.equal(policyRate({ stack: 2000, bet: 1400, pot: 1800, board: 'Ts Js Qs Ks As', hole: '2h 3d' }, folded), 0, 'A shared royal flush cannot lose at showdown');

let scoreCursor = 0, trialSeed = 73;
const sideView = { seat: 0, hole: cards('Ks Kh'), board: cards('2s 3h 7d 8c 9s'), total: 0, stack: 500, legal: { toCall: 500 }, bigBlind: 20, history: [], players: [
  { seat: 0, total: 0, folded: false, allIn: false },
  { seat: 1, total: 100, folded: false, allIn: true },
  { seat: 2, total: 500, folded: false, allIn: true },
] };
const sideEquity = calculateEquity(sideView, dealt => {
  const isHero = sideView.hole.every(c => dealt.includes(c));
  if (isHero) { scoreCursor = 0; return { score: 2 }; }
  return { score: ++scoreCursor === 1 ? 3 : 1 };
}, () => ((trialSeed = (Math.imul(trialSeed, 1664525) + 1013904223) >>> 0) / 4294967296), { uniform: true, samples: 20 });
assert.equal(sideEquity.equity, 0, 'Hero always loses the main pot in this controlled score fixture');
assert.ok(Math.abs(sideEquity.callEquity - 800 / 1100) < 1e-10, 'Winning the 800-chip side pot still contributes to the call value');

console.log('Engine checks passed: hand ranking, betting rights, refunds, side pots, odd chips, runouts, contextual commitments, and 250 simulated hands.');
