import assert from 'node:assert/strict';
import { estimateEquity, outsInfo, makeChallenge, reviewHand, exportHand, buildReviewPayload } from './dist/coach.mjs';
import { createGame, startHand, act, legalActions, botAction } from './dist/engine.mjs';

const seeded = (seed = 7) => () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
const close = (a, b, delta = 1e-10) => assert.ok(Math.abs(a - b) < delta, `${a} ≠ ${b}`);

// Board royal flush splits equally, even eight ways; hero's four aces never lose.
close(estimateEquity([13, 14], [8, 9, 10, 11, 12], 7, 30, seeded()), 1 / 8);
close(estimateEquity([51, 24], [12, 25, 38, 11, 0], 7, 80, seeded()), 1);
assert.throws(() => estimateEquity([1, 1], [], 1), /手牌/);
assert.throws(() => estimateEquity([1, 2], [], 8), /对手数/);
assert.throws(() => estimateEquity([1, 2], [], 1, 1, () => 1), /随机数/);
// Stronger starting cards beat random hands more often, with a fixed reproducible sample.
assert.ok(estimateEquity([12, 25], [], 1, 700, seeded()) > .75);
assert.ok(estimateEquity([0, 18], [], 1, 700, seeded()) < .45);

const flush = outsInfo([12, 10], [7, 3, 13]);
assert.equal(flush.outs, 9);
assert.equal(flush.draws[0].type, 'flush');
close(flush.oneCardProbability, 9 / 47);
close(flush.twoCardProbability, 1 - 38 / 47 * 37 / 46);
const straight = outsInfo([3, 17], [31, 45, 12]);
assert.equal(straight.outs, 8);
assert.equal(straight.draws[0].type, 'openEnded');
assert.equal(outsInfo([3, 17], [32, 46, 12]).outs, 4);
assert.equal(outsInfo([3, 4], [5, 6, 25]).outs, 15); // Flush + straight overlap counted once.
assert.equal(outsInfo([51, 50], [3, 4, 5, 6]).outs, 0); // Do not sell a board-only draw as hero's draw.
assert.equal(outsInfo([16, 50], [3, 4, 5, 6]).outs, 0); // A hole rank duplicating the board adds no private straight draw.
assert.equal(outsInfo([12, 13], [27, 41, 8]).outs, 4); // A-2-3-4 wheel draw.
assert.equal(outsInfo([12, 13], [27, 41, 8]).draws[0].type, 'singleEnded');
assert.equal(outsInfo([3, 17], [31, 45, 7]).draws.length, 0); // Already a straight.

const challengeState = { handNo: 1, street: 'turn', board: [0, 1, 2, 3], currentBet: 100, pot: 300, history: [], players: [{ hole: [12, 25], stack: 500, bet: 0 }] };
const challenge = makeChallenge(challengeState);
close(challenge.answer, 25);
assert.match(challenge.explanation, /100 ÷ \(300 \+ 100\)/);
challengeState.players[0].stack = 50;
close(makeChallenge(challengeState).answer, 100 * 50 / 350);
assert.match(makeChallenge(challengeState).explanation, /边池/);
challengeState.currentBet = 0;
assert.equal(makeChallenge(challengeState).answer, 150);

// Review and outbound payload cannot consult actual opponent cards or the undealt deck.
const publicState = {
  handNo: 2, smallBlind: 10, bigBlind: 20, button: 1, street: 'complete', board: [12, 25, 38, 11, 0],
  startingStacks: [1000, 1000], players: [
    { name: '你', hole: [51, 24], stack: 1100, folded: false },
    { name: 'Ethan', hole: [1, 2], stack: 900, folded: true, profile: { style: '隐藏性格测试', risk: .1, description: '秘密打法' } },
  ],
  heroDecisions: [{ street: 'turn', hole: [51, 24], board: [12, 25, 38, 11], pot: 300, toCall: 100, heroStack: 500, activePlayers: 2, opponents: [{ seat: 1, name: 'Ethan', folded: false, profile: { style: '隐藏性格测试', risk: .1, description: '秘密打法' } }], action: 'call', amount: 100 }],
  history: [{ seat: 0, name: '你', street: 'turn', type: 'call', amount: 100, pot: 400, board: [12, 25, 38, 11] }],
  result: { heroNet: 100, summary: '你获胜', showdown: false, winners: [{ seat: 0, name: '你', amount: 400 }], pots: [{ amount: 400, eligible: [0, 1], winners: [0] }] },
};
const first = reviewHand(publicState);
assert.equal(first.decisions[0].potOdds, .25);
assert.match(first.decisions[0].explanation, /100 ÷ 400 = 25.0%/);
assert.match(first.disclaimer, /随机手牌/);
publicState.players[1].hole = [4, 5];
Object.defineProperty(publicState, 'deck', { get() { throw new Error('Must not inspect real deck'); } });
assert.deepEqual(reviewHand(publicState), first);
const payload = buildReviewPayload(publicState);
assert.deepEqual(payload.heroHole, ['A♣', 'K♥']);
assert.deepEqual(payload.board, ['A♠', 'A♥', 'A♦', 'K♠', '2♠']);
assert.deepEqual(payload.history[0].board, ['A♠', 'A♥', 'A♦', 'K♠']);
assert.deepEqual(payload.decisions[0].board, ['A♠', 'A♥', 'A♦', 'K♠']);
assert.deepEqual(payload.decisions[0].hole, ['A♣', 'K♥']);
assert.match(payload.cardFormat, /黑桃/);
assert.equal(payload.players[1].hole, undefined);
assert.equal(payload.decisions[0].opponents[0].hole, undefined);
assert.deepEqual(payload.showdownHands, []);
assert.equal(payload.deck, undefined);
assert.doesNotMatch(JSON.stringify(payload), /profile|style|risk|description|隐藏性格测试|秘密打法/);
assert.doesNotMatch(exportHand(publicState), /隐藏性格测试|秘密打法|谨慎/);
assert.doesNotMatch(exportHand(publicState), /6♠ 7♠/);
publicState.result.showdown = true;
assert.deepEqual(buildReviewPayload(publicState).showdownHands.map(p => p.name), ['你']);
assert.deepEqual(buildReviewPayload(publicState).showdownHands[0].hole, ['A♣', 'K♥']);

// Exercise the real engine-to-coach contract through a complete hand.
const g = startHand(createGame({ seed: 42 }));
let actions = 0;
while (!g.result && actions++ < 1000) {
  if (g.actor === 0) { const legal = legalActions(g); act(g, legal.toCall ? 'call' : 'check'); }
  else { const move = botAction(g); act(g, move.type, move.amount); }
}
assert.ok(g.result);
assert.ok(reviewHand(g).decisions.length > 0);
assert.match(exportHand(g), /我的净收益/);
console.log('Coach checks passed: equities, draws, arithmetic, information boundaries, real engine hand.');
