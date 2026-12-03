// Story v4 canon: crowns, myth mirrors, interludes, god hands (3-2 fold route), 5-2 bust-out, dawn endings, Danny coda.
import assert from 'node:assert/strict';
import {
  STAGES, getStage, createCareerState, prepareStageArrival, launchCareerStage, settleCareerStage, resolveEnding,
} from '../web/core/career.mjs';
import { startTournamentHand, onTournamentHandComplete } from '../web/core/tournament.mjs';
import { legalActions, act, botAction } from '../web/core/table.mjs';
import { mulberry32, cardCode } from '../web/core/cards.mjs';
import {
  CROWN_STAGE_IDS, MYTH_MIRRORS, FRAME_INTERLUDES, GOD_HANDS, ENDINGS, interludeBeforeStage, worldTourTicks,
  availableDawnChoices, recordDawnPick, recordDannyLastHand, recordDadHand, canonicalEndingId,
} from '../web/core/story/canon-v4.mjs';

const rng = mulberry32(20261203);

function playHand(g, heroPolicy) {
  let guard = 0;
  while (g.street !== 'complete' && ++guard < 200) {
    if (g.actor === 0) {
      const decision = heroPolicy(g, legalActions(g));
      act(g, decision.type, decision.amount);
    } else {
      const a = botAction(g, rng);
      act(g, a.type, a.amount);
    }
  }
  assert.equal(g.street, 'complete', 'hand must finish');
}
const passive = (g, legal) => ({ type: legal.canCheck ? 'check' : 'fold' });

// 1) Exactly three crowns, matching the canon, and no "grand slam" copy left in stage titles.
{
  assert.deepEqual(STAGES.filter(s => s.crownTitle).map(s => s.id), CROWN_STAGE_IDS);
  assert.deepEqual(CROWN_STAGE_IDS, ['1-3', '4-3', '5-4']);
  for (const s of STAGES) {
    assert.ok(!/大满贯|方格本|四秒八/.test(`${s.title}${s.subtitle}${s.passGoal?.label || ''}${s.guideFocus || ''}${s.skillFocus || ''}`), `${s.id} copy still uses a retired motif`);
  }
}

// 2) Act 2 follows the v4 order: Strip cash -> $50/$100 stream with 黎姐 -> WSOP $10K six-max.
{
  assert.equal(getStage('2-1').format, 'cash');
  assert.equal(getStage('2-2').format, 'cash');
  assert.equal(getStage('2-2').broadcast, true);
  assert.ok(getStage('2-2').opponents.includes('vivian'));
  assert.equal(getStage('2-3').format, 'sixmax');
  assert.ok(getStage('2-3').opponents.includes('llin'));
  assert.equal(getStage('4-2').crownTitle, undefined, 'Taipei is a third place');
  assert.equal(getStage('5-2').passGoal.type, 'bustOut', 'Triton is a Day 1 bust');
}

// 3) Every myth appears twice; interludes only show route-invariant artifacts until the finale.
{
  assert.equal(MYTH_MIRRORS.length, 6);
  for (const m of MYTH_MIRRORS) {
    assert.ok(m.first && m.second && m.book, `${m.id} needs both appearances and a source book`);
    assert.ok(m.second.stageId || ENDINGS[m.second.endingId], `${m.id} mirror must land on a stage or an ending`);
  }
  assert.deepEqual(FRAME_INTERLUDES.filter(i => i.readsChatLog).map(i => i.id), ['finale']);
  assert.equal(interludeBeforeStage('2-1').opens, 'photos');
  assert.equal(interludeBeforeStage('3-1').opens, 'bank');
  assert.equal(interludeBeforeStage('4-1').opens, 'messages:dad');
  const c = createCareerState();
  c.completedStages = ['4-2', '4-3'];
  assert.deepEqual(worldTourTicks(c).map(r => r.ticked), [true, true, false, false, false]);
}

// 4) God hands alternate their correct answers so "big hand = fold" never becomes a rule.
{
  assert.deepEqual(['1-3', '2-2', '3-2', '5-3'].map(id => GOD_HANDS[id].correct), ['call', 'call', 'fold', null]);
}

// 5) 3-2 god hand: folding the made straight flush on the turn/river opens the cliffFold route and keeps the chips.
{
  const c = createCareerState();
  c.bankroll = 20000;
  prepareStageArrival(c, '3-2');
  const { tournament: t, stage } = launchCareerStage(c, '3-2');
  let outcome = null;
  let climaxSeen = false;
  for (let h = 0; h < 12 && t.status === 'playing'; h++) {
    startTournamentHand(t);
    const g = t.game;
    if (g.isCoolerClimaxHand) {
      climaxSeen = true;
      assert.deepEqual(g.players[0].hole.map(cardCode), GOD_HANDS['3-2'].heroHole);
      const sora = g.players.find(p => p.profile?.id === 'elenaTrap');
      assert.equal(sora.name, 'Sora');
      playHand(g, (game, legal) => {
        if ((game.street === 'turn' || game.street === 'river') && legal.toCall > 0) return { type: 'fold' };
        return { type: legal.canCheck ? 'check' : 'call' };
      });
    } else {
      playHand(g, passive);
    }
    outcome = onTournamentHandComplete(t, rng);
  }
  assert.ok(climaxSeen, '3-2 must reach the god hand');
  assert.equal(outcome.status, 'passed');
  assert.equal(outcome.godHandFolded, true);
  assert.equal(t.godHandFolded, true);
  const settled = settleCareerStage(c, t, stage, outcome);
  assert.equal(settled.nextId, '4-1');
  assert.equal(c.axes.cliffFold, true);
  assert.ok(!c.ledgerEntries.some(e => e.category === 'reset'), 'fold route skips the $140 wipeout');
  assert.equal(c.dannyMotelStaked, false, 'fold route does not need Danny\'s lifeline');
  assert.ok(c.bankroll > 5000, `fold route keeps most of the stack, got ${c.bankroll}`);
}

// 6) 5-2 Triton: after the opening hands a KK-vs-AA cooler is dealt; busting is the pass condition.
{
  const c = createCareerState();
  c.bankroll = 200000;
  prepareStageArrival(c, '5-2');
  const { tournament: t } = launchCareerStage(c, '5-2');
  let outcome = null;
  let coolerSeen = false;
  for (let h = 0; h < 40 && t.status === 'playing'; h++) {
    startTournamentHand(t);
    const g = t.game;
    const isCooler = g.players[0].hole.map(cardCode).join('') === 'KhKd';
    if (isCooler && t.handsPlayed >= t.coolerHand.afterHands) coolerSeen = true;
    playHand(g, (game, legal) => {
      if (isCooler) return legal.canRaise ? { type: 'raise', amount: legal.maxRaiseTo } : { type: legal.canCheck ? 'check' : 'call' };
      return passive(game, legal);
    });
    outcome = onTournamentHandComplete(t, rng);
  }
  assert.ok(coolerSeen, '5-2 must deal the KK-vs-AA cooler');
  assert.equal(outcome.status, 'passed', 'busting out of Triton passes the chapter');
  assert.ok(t.handsPlayed >= t.coolerHand.afterHands);
}

// 7) Dawn: the first thing he opens decides the ending; "open nothing" is always available.
{
  const plain = createCareerState();
  assert.deepEqual(availableDawnChoices(plain).map(c => c.id), ['emptyPalace']);
  assert.equal(resolveEnding(plain).id, 'ending-empty-palace');
  assert.equal(recordDawnPick(plain, 'purpleRobe'), false, 'gated choices cannot be picked');

  const rich = createCareerState();
  Object.assign(rich.axes, { zoey: 70, rep: 60, family: 3, soraWarmth: 8, ego: 70, zoeyRomance: true });
  assert.deepEqual(availableDawnChoices(rich).map(c => c.id), ['secretHistory', 'sunkenRing', 'purpleRobe', 'emptyPalace']);
  for (const [pick, endingId] of [['purpleRobe', 'ending-purple-robe'], ['secretHistory', 'ending-secret-history'], ['sunkenRing', 'ending-sunken-ring'], ['emptyPalace', 'ending-empty-palace']]) {
    assert.equal(recordDawnPick(rich, pick), true);
    assert.equal(resolveEnding(rich).id, endingId);
  }

  recordDawnPick(rich, 'secretHistory');
  assert.ok(resolveEnding(rich).body.includes('热美式'), 'lovers take the road');
  rich.axes.zoeyRomance = false; rich.axes.zoey = 45;
  assert.ok(resolveEnding(rich).body.includes('咖啡馆'), 'friends part at the cafe');

  recordDawnPick(rich, 'sunkenRing');
  assert.ok(resolveEnding(rich).body.includes('爸，你没牌'), 'default: he calls his father\'s bluff');
  recordDadHand(rich, 'fold');
  assert.ok(resolveEnding(rich).body.includes('把牌扣了回去'));
}

// 8) Danny's last hand writes a coda onto every ending; legacy ending ids still resolve.
{
  const c = createCareerState();
  assert.equal(resolveEnding(c).dannyCoda, null);
  assert.equal(recordDannyLastHand(c, 'peek'), false);
  assert.equal(recordDannyLastHand(c, 'muck'), true);
  const coda = resolveEnding(c).dannyCoda;
  assert.equal(coda.id, 'muck');
  assert.deepEqual(coda.lateMessages, ['后门这儿有家煎培根香疯了，给你带个不加酱的？', '哥，再借我两千，下把能翻。']);
  assert.equal(canonicalEndingId('true-ending-drive-away'), 'ending-secret-history');
  assert.equal(canonicalEndingId('dual_monarchs_19f'), 'ending-purple-robe');
  assert.equal(canonicalEndingId('ending-sunken-ring'), 'ending-sunken-ring');
  assert.equal(canonicalEndingId('nonsense'), null);
}

console.log('Story v4 checks passed: 3 crowns, Act 2 order, 6 mirrored myths, frame interludes, alternating god hands, 3-2 fold route, 5-2 bust-out, 4 dawn endings & Danny coda.');
