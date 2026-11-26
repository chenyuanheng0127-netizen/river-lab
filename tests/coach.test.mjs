// Coach, probability and lesson modules on games produced by the new engine (and an old saved hand).
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createGame, startHand, act, botAction, legalActions } from '../web/core/table.mjs';
import { trainingChallenges, reviewHand, exportHand, buildReviewPayload } from '../web/core/coach.mjs';
import { drawInfo, lookupMatchup, betMath, PROBABILITY_SOURCE } from '../web/core/probability.mjs';
import { potPreset, thinkingPlan } from '../web/core/sizing.mjs';
import { handFrames } from '../web/ui/frames.mjs';
import { lessonMarkup, liveContext } from '../web/ui/lessons.mjs';

const C = s => s.split(' ').map(x => 'shdc'.indexOf(x.at(-1)) * 13 + '23456789TJQKA'.indexOf(x[0]));
// exact draw maths
const flush = drawInfo(C('Ah Kh'), C('2h 7h Qc'));
assert.equal(flush.draws[0].outs, 9);
assert.ok(Math.abs(flush.draws[0].oneCardProbability - 9 / 47) < 0.001);
assert.ok(Math.abs(lookupMatchup('AA', 'KK').equity - 0.8195) < 0.001);
assert.ok(Math.abs(betMath(100, 50).callerThreshold - 0.25) < 1e-9);
assert.ok(PROBABILITY_SOURCE.license.includes('CC BY'));

let decisions = 0, questions = 0;
for (let seed = 1; seed <= 60; seed++) {
  const g = createGame({ seed }); g.sessionKey = 'coach-' + seed;
  startHand(g);
  while (g.street !== 'complete') {
    if (g.actor === 0) {
      const qs = trainingChallenges(g);
      questions += qs.length;
      for (const q of qs) assert.ok(Number.isFinite(q.answer) && q.prompt && q.explanation, JSON.stringify(q));
      const L = legalActions(g);
      const preset = L.canRaise ? potPreset(g, L, 'half') : null;
      if (preset) assert.ok(preset.raiseTo >= L.minRaiseTo && preset.raiseTo <= L.maxRaiseTo);
      const { context, sizing } = liveContext(g);
      assert.ok(lessonMarkup(g.players[0].hole, g.board, context, sizing).length > 200, 'lesson card renders');
      const plan = thinkingPlan(g, L);
      assert.ok(plan.delayMs >= 1200 && plan.stages.length >= 2);
      act(g, L.canCheck ? 'check' : 'call');
    } else { const a = botAction(g); act(g, a.type, a.amount); }
  }
  const review = reviewHand(g);
  decisions += review.decisions.length;
  assert.equal(review.decisions.length, g.heroDecisions.length);
  const text = exportHand(g);
  assert.match(text, /River Lab/);
  const payload = buildReviewPayload(g);
  assert.ok(JSON.stringify(payload).length < 60000);
  // hidden cards of folded players are never in the AI payload
  for (const [seat, p] of g.players.entries()) if (seat !== 0 && p.folded) assert.ok(!payload.showdownHands.some(h => h.seat === seat));
  const frames = handFrames(g);
  const last = frames.at(-1);
  last.stacks.forEach((s, i) => assert.equal(s, g.players[i].stack, `replay reaches final stacks (seed ${seed})`));
}

// hands saved by v36 still review and replay
const old = JSON.parse(await readFile(new URL('./fixtures/v36-session.json', import.meta.url), 'utf8'));
for (const h of old.hands) {
  const r = reviewHand(h.game); assert.ok(r.title);
  const frames = handFrames(h.game);
  frames.at(-1).stacks.forEach((s, i) => assert.equal(s, h.game.players[i].stack));
}
console.log(`Coach checks passed: ${questions} practice questions, ${decisions} reviewed decisions, replay frames match final stacks (new and v36 hands).`);
