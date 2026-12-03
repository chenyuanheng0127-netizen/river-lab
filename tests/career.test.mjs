// Career Mode 5-Act / 16-Stage Real-World Integrity, Narrative State Graph,
// Collusion Probe & Cooler, Economy (Action/Swap/Makeup/Satellite), Rewind,
// 36 Playable Endgame Spots, 3 KPC Summit Endings & Controller Integration Tests.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { parseCard, cardCode, mulberry32 } from '../web/core/cards.mjs';
import {
  ACTS, CITIES, STAGES, STAGE_BY_ID, createCareerState, getStage, nextStageId,
  prepareStageArrival, launchCareerStage, settleCareerStage,
  payCareerBill, pickPhoneChoice, isStageIntroReady, rewindToSnapshot, resolveEnding,
  friendReviewHand, buildFriendHandExchange, normalizeContactName, isPresentInScene,
  getStageDynamicPhoneEvents,
} from '../web/core/career.mjs';
import * as careerMod from '../web/core/career.mjs';
import * as storyMod from '../web/core/story/index.mjs';
import {
  validateNarrativeStateGraph, getInstagramState, hasSoraVanished, isContactReachable,
} from '../web/core/story/state-graph.mjs';
import { PUZZLES } from '../web/core/puzzles.mjs';
import { EXTRA_PUZZLES } from '../web/core/story/extra-puzzles.mjs';
import { createPlayableSpotGame, botAction, act, legalActions } from '../web/core/table.mjs';
import { startTournamentHand, onTournamentHandComplete, checkGoalMet, createTournament } from '../web/core/tournament.mjs';
import { createLocalController } from '../web/ui/local.mjs';
import { onAxisDelta } from '../web/core/axis-events.mjs';
import { AXIS_META } from '../web/ui/axis-whisper.mjs';

// 1) Graph & content integrity across all 5 Acts and 16 unique real-world stages + Narrative State Graph.
assert.equal(ACTS.length, 5, '5 razor-sharp Acts');
assert.equal(STAGES.length, 16, '16 zero-filler mainline stages (1-1 .. 5-4)');
assert.equal(PUZZLES.length, 24, '24 base graded spot puzzles');
const tableStyles = new Set();
for (const s of STAGES) {
  assert.ok(CITIES[s.city], `stage ${s.id} city ${s.city} exists`);
  assert.ok(s.opponents?.length >= 1, `stage ${s.id} has opponents`);
  assert.ok(s.passGoal?.label, `stage ${s.id} has pass goal`);
  assert.ok(s.tableStyle === 'flat' || s.tableStyle === '3d', `stage ${s.id} defines tableStyle flat|3d`);
  tableStyles.add(s.tableStyle);
}
assert.deepEqual([...tableStyles].sort(), ['3d', 'flat'], 'Campaign includes both 2D flat and 3D dimensional tables');

const graphCheck = validateNarrativeStateGraph({
  stages: STAGES,
  scripts: storyMod.STAGE_SCRIPTS,
  sideThreads: storyMod.SIDE_THREADS,
  backstoryThreads: storyMod.BACKSTORY_THREADS,
});
assert.equal(graphCheck.ok, true, `Narrative state graph errors: ${graphCheck.errors.join(' | ')}`);

// 2) Linear campaign traversal from 1-1 through 5-4 visits all 16 stages in exact order.
{
  const visited = [];
  let cur = '1-1';
  let guard = 0;
  while (cur && guard++ < 25) {
    visited.push(cur);
    cur = nextStageId(cur);
  }
  assert.equal(visited.length, 16, 'linear campaign visits all 16 stages');
  assert.equal(visited[0], '1-1');
  assert.equal(visited[7], '3-2');
  assert.equal(visited[8], '4-1');
  assert.equal(visited[15], '5-4');
}

// 3) Stage-based progression: busting stays on current stage with leak tip; passing advances & pays bills.
{
  const c = createCareerState();
  prepareStageArrival(c, '1-1');
  assert.equal(c.currentStageId, '1-1');
  assert.equal(c.messages.some(m => m.id?.startsWith('in-1-1-')), false, 'prepareStageArrival must not pre-dump full inbox messages');
  assert.equal(c.snapshots.some(sn => sn.key === 'act-1'), true);

  const rent = getStage('1-1').bill;
  assert.equal(payCareerBill(c, rent).ok, true);
  assert.equal(c.bankroll, 3200 - 1450);

  const { tournament, stage } = launchCareerStage(c, '1-1');
  tournament.finishRank = 6; tournament.prizeWon = 0; tournament.handsPlayed = 5;
  const failRes = settleCareerStage(c, tournament, stage, { status: 'failed', leakTip: '收紧前位起手牌' });
  assert.equal(failRes.passed, false);
  assert.equal(c.currentStageId, '1-1', 'must stay on 1-1 until passed');
  assert.equal(c.retries['1-1'], 1);
  assert.ok(failRes.tip.includes('收紧前位起手牌'));
  assert.equal(c.messages.some(m => m.id?.startsWith('fail-')), false, 'settleCareerStage must not inject fail- SMS');

  const run2 = launchCareerStage(c, '1-1');
  run2.tournament.finishRank = 1; run2.tournament.prizeWon = 480; run2.tournament.handsPlayed = 8;
  const passRes = settleCareerStage(c, run2.tournament, run2.stage, { status: 'passed' });
  assert.equal(passRes.passed, true);
  assert.equal(c.currentStageId, '1-2');
  assert.ok(c.completedStages.includes('1-1'));
  assert.equal(c.trophies.length, 0, 'story v4 only awards the three crowns (1-3, 4-3, 5-4)');
}

// 4) Collusion Probe (`3-1`) + Beverly Slaughterhouse (`3-2`) -> $140 reset + @sora.35mm vanishes -> `4-1` Danny +$360 lifeline & APT Taipei satellite -> Rewind to Act 1!
{
  const rng = mulberry32(3132);
  // (a) 3-1 seats syndicate flanking Hero (Seat 1 & Seat 7) and deals Hand 2 probe showcase (`Ad Qc`)
  const cProbe = createCareerState();
  prepareStageArrival(cProbe, '3-1');
  const { tournament: t31 } = launchCareerStage(cProbe, '3-1');
  assert.equal(t31.collusionMode, 'probe');
  assert.equal(t31.game.players[1].profile.personality.collusionTeam, 'beverly');
  assert.equal(t31.game.players[7].profile.personality.collusionTeam, 'beverly');
  startTournamentHand(t31);
  t31.game.street = 'complete';
  t31.game.result = { winners: [{ seat: 0, amount: 300 }], heroNet: 150, showdown: false, totalPot: 300, pots: [], evaluations: [] };
  onTournamentHandComplete(t31, rng);
  startTournamentHand(t31);
  assert.equal(t31.game.isCollusionShowcaseHand, true, '3-1 Hand 2 must trigger coordinated collusion showcase');
  assert.deepEqual(t31.game.players[0].hole.map(cardCode), ['Ad', 'Qc']);

  // (b) Instagram state transitions from live @sora.35mm in Act 2 to permanent "用户不存在" after 3-2
  const c = createCareerState();
  prepareStageArrival(c, '1-1');
  prepareStageArrival(c, '2-2');
  assert.equal(getInstagramState(c).soraDeleted, false);
  assert.equal(isContactReachable('Sora', c), true);

  prepareStageArrival(c, '3-2');
  const { tournament, stage } = launchCareerStage(c, '3-2');
  const trapRes = settleCareerStage(c, tournament, stage, { status: 'passed', trapResolved: true });
  assert.equal(c.bankroll, 140 + 360, 'bankroll resets to $140 after 3-2 and immediately receives Danny +$360 lifeline upon arriving at 4-1 ($500)');
  assert.equal(trapRes.nextId, '4-1');
  assert.equal(c.currentStageId, '4-1');
  assert.equal(hasSoraVanished(c), true, 'Sora permanently vanishes after 3-2');
  assert.equal(getInstagramState(c).soraDeleted, true);
  assert.ok(getInstagramState(c).statusTitle.includes('用户不存在'));
  assert.equal(isContactReachable('Sora', c), false);

  // Win 4-1 The Justinian $1M HU Challenge -> awards $48,000 challengeBonus floor and advances to 4-2!
  const st41 = launchCareerStage(c, '4-1');
  assert.equal(c.bankroll, 500 - 240);
  st41.tournament.finishRank = 1; st41.tournament.prizeWon = st41.tournament.payouts[0];
  const s41 = settleCareerStage(c, st41.tournament, st41.stage, { status: 'passed' });
  assert.equal(s41.heroShare, 48000);
  assert.equal(c.bankroll, 260 + 48000);
  assert.equal(c.currentStageId, '4-2');

  // Rewind to Act 1 checkpoint
  assert.equal(rewindToSnapshot(c, 'act-1'), true);
  assert.equal(c.currentStageId, '1-1');
  assert.equal(c.bankroll, 3200);
}

// 5) Action Selling (50% sold on $100k Triton Super High Roller `5-2`) splits both entry cost and prize accurately.
{
  const c = createCareerState();
  c.bankroll = 80000;
  prepareStageArrival(c, '5-2');
  c.actionSoldPct = 50;
  const { tournament, stage, cost } = launchCareerStage(c, '5-2');
  assert.equal(cost, 50000);
  assert.equal(c.bankroll, 30000);
  tournament.finishRank = 1; tournament.prizeWon = 600000;
  const settled = settleCareerStage(c, tournament, stage, { status: 'passed' });
  assert.equal(settled.heroShare, 300000);
  assert.equal(c.bankroll, 330000);
  assert.equal(c.currentStageId, '5-3');
}

// 6) All 4 story-v4 dawn endings are reachable via the first thing he opens, & friendReviewHand uses natural slang.
{
  const cases = [
    { axes: { soraWarmth: 7, ego: 70, dawnPick: 'purpleRobe' }, expect: 'ending-purple-robe' },
    { axes: { zoey: 60, rep: 55, dawnPick: 'secretHistory' }, expect: 'ending-secret-history' },
    { axes: { family: 3, dawnPick: 'sunkenRing' }, expect: 'ending-sunken-ring' },
    { axes: { zoey: 60, rep: 55, family: 3, dawnPick: 'emptyPalace' }, expect: 'ending-empty-palace' },
    { axes: { zoey: 15, rep: 35, family: 0, soraWarmth: 0 }, expect: 'ending-empty-palace' },
  ];
  for (const tc of cases) {
    const c = createCareerState();
    c.axes = { ...c.axes, ...tc.axes };
    assert.equal(resolveEnding(c).id, tc.expect);
  }
  const sampleWinHand = {
    bigBlind: 100,
    pot: 0,
    board: ['As', 'Kh', '7d', '2c', '9s'].map(parseCard),
    players: [
      { name: '你', hole: ['Ac', 'Kd'].map(parseCard), folded: false },
      { name: 'Mason', hole: ['Ah', 'Qc'].map(parseCard), folded: false },
    ],
    result: { heroNet: 2000, totalPot: 4100, showdown: true, winners: [{ seat: 0, amount: 4100 }] },
    history: [
      { seat: 0, street: 'preflop', type: 'raise', amount: 300 },
      { seat: 1, street: 'preflop', type: 'call', amount: 300 },
      { seat: 0, street: 'flop', type: 'raise', amount: 700 },
      { seat: 1, street: 'flop', type: 'call', amount: 700 },
    ],
  };
  const ex = buildFriendHandExchange(sampleWinHand, 'danny');
  assert.ok(ex && ex.heroText.includes('两对'), 'heroText uses natural 两对 slang');
  assert.ok(!ex.heroText.includes('BB') && !ex.heroText.includes('底池 0'), 'zero AI telemetry in heroText');
  const reply = friendReviewHand(sampleWinHand, 'danny');
  assert.ok(reply.length > 8 && !reply.includes('+20.0 BB'), 'zero raw BB telemetry in friend reply');
}

// 7) Local controller integrates Career launch, mid-match exit/resume across cash switch & reload, and Puzzle cash credit.
{
  const store = new Map();
  const storage = { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) };
  const ctl = createLocalController({ storage, view: { idle: () => Promise.resolve() }, onToast: () => {} });
  const bal0 = ctl.career.bankroll;
  const pRes = ctl.solvePuzzle(PUZZLES[0], PUZZLES[0].options[0]);
  assert.equal(pRes.earned, PUZZLES[0].reward);
  assert.equal(ctl.career.bankroll, bal0 + PUZZLES[0].reward);

  const startRes = ctl.startCareerStage('1-1');
  assert.equal(startRes.resumed, false);
  assert.equal(ctl.activeMode, 'career');
  assert.equal(ctl.tournament.id, '1-1');
  const bankrollAfterBuyIn = ctl.career.bankroll;
  const savedHandNo = ctl.tournament.game.handNo;

  ctl.returnToCash();
  assert.equal(ctl.activeMode, 'cash');
  assert.equal(ctl.tournament, null);
  assert.equal(ctl.getCareerTournament()?.id, '1-1');
  ctl.stop();

  const ctlReloaded = createLocalController({ storage, view: { idle: () => Promise.resolve() }, onToast: () => {} });
  assert.equal(ctlReloaded.getCareerTournament()?.id, '1-1');
  const resumeRes = ctlReloaded.startCareerStage('1-1');
  assert.equal(resumeRes.resumed, true);
  assert.equal(ctlReloaded.career.bankroll, bankrollAfterBuyIn, 'resuming mid-stage must not charge buy-in twice');
  assert.equal(ctlReloaded.tournament.game.handNo, savedHandNo);
  ctlReloaded.stop();
}

// 8) Multi-turn phone conversation (`turns` array) advances turn-by-turn, while `isStageIntroReady` never blocks table entry.
{
  const c = createCareerState();
  c.messages = [{
    id: 'in-1-1-multi',
    from: 'Danny',
    stageId: '1-1',
    unread: true,
    picked: null,
    turnIndex: 0,
    turnPicks: {},
    turns: [
      { beats: ['晚上吃了吗？'], choices: [{ label: '刚吃完剩饭', replyBeats: ['哈哈省钱也不是这么省的'], effects: { dannyBond: 1 } }] },
      { beats: ['十点圣盖博有场日赛'], choices: [{ label: '桌上都是什么人？', replyBeats: ['一半下班老板'], effects: { coldness: 1 } }] },
      { beats: ['来不来试试水？'], choices: [{ label: '行，拿外套出门', replyBeats: ['门口等你'], effects: { dannyBond: 1 } }] },
    ],
    choices: [{ label: '刚吃完剩饭', replyBeats: ['哈哈省钱也不是这么省的'], effects: { dannyBond: 1 } }],
  }];
  const st1 = getStage('1-1');
  assert.equal(isStageIntroReady(c, st1), true, 'isStageIntroReady never blocks table entry on unread/unpicked SMS');

  assert.equal(pickPhoneChoice(c, 'in-1-1-multi', 0).completed, false);
  assert.equal(pickPhoneChoice(c, 'in-1-1-multi', 0).completed, false);
  const r3 = pickPhoneChoice(c, 'in-1-1-multi', 0);
  assert.equal(r3.completed, true);
  assert.equal(c.messages[0].picked, 0);
  assert.equal(c.axes.dannyBond, 3);
  assert.equal(c.axes.coldness, 1);
}

// 9) Busting & retrying a stage deals brand-new cards, varies dealer button/seats, and never collides on sessionKey.
{
  const store = new Map();
  const storage = { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) };
  const ctl = createLocalController({ storage, view: { idle: () => Promise.resolve() }, onToast: () => {} });
  const seenSessionKeys = new Set();
  const seenHoles = new Set();
  const seenButtons = new Set();

  for (let attempt = 0; attempt < 6; attempt++) {
    const res = ctl.startCareerStage('1-1', { forceRestart: attempt > 0 });
    assert.equal(res.resumed, false, `attempt ${attempt} must start a fresh tournament`);
    const g = ctl.tournament.game;
    assert.ok(g.sessionKey && !seenSessionKeys.has(g.sessionKey), 'each retry gets a unique sessionKey');
    seenSessionKeys.add(g.sessionKey);
    seenHoles.add((g.players[0].hole || []).join(','));
    seenButtons.add(g.button);
    g.players[0].stack = 0;
    ctl.tournament.status = 'failed';
  }
  assert.ok(seenHoles.size >= 3, 'retrying after bust deals fresh random hole cards');
  assert.ok(seenButtons.size >= 2, 'retrying randomizes starting dealer button position');
  ctl.stop();
}

// 11) Tiered difficulty (T1-T5), 1-1 6-player setup without Danny as opponent, scripted Hands 1-3 & live non-last-player-standing clear.
{
  const VALID_TIERS = new Set(['rookie', 'rec', 'reg', 'pro', 'genius']);
  for (const s of STAGES) {
    assert.ok(VALID_TIERS.has(s.tier), `stage ${s.id} tier ${s.tier} valid`);
    assert.ok(Number.isInteger(s.difficultyTier) && s.difficultyTier >= 1 && s.difficultyTier <= 5, `stage ${s.id} difficultyTier valid`);
    assert.ok(s.sceneId && s.tableTheme && s.guideFocus, `stage ${s.id} has sceneId/tableTheme/guideFocus`);
  }
  const s1 = getStage('1-1');
  assert.equal(s1.tier, 'rookie');
  assert.equal(s1.difficultyTier, 1);
  assert.equal(s1.fieldSize, 6);
  assert.equal(s1.coach, 'danny');
  assert.equal(s1.opponents.includes('danny'), false, 'Danny is coach in 1-1, not opponent');
  assert.equal(s1.scriptedHands.length, 3);

  const c = createCareerState();
  const { tournament } = launchCareerStage(c, '1-1');
  assert.equal(tournament.maxSeats, 6);
  assert.equal(tournament.game.players[6].busted, true);
  assert.equal(tournament.game.players[7].busted, true);
  assert.equal(tournament.game.tableTier, 'rookie');

  startTournamentHand(tournament);
  assert.deepEqual(tournament.game.players[0].hole, ['As', 'Kd'].map(parseCard));
  assert.equal(tournament.game.button, 0);
  tournament.game.players[0].stack += 120;
  tournament.game.street = 'complete';
  tournament.game.result = { winners: [{ seat: 0, amount: 120 }], heroNet: 120, showdown: false, totalPot: 120, pots: [], evaluations: [] };
  assert.equal(onTournamentHandComplete(tournament).status, 'playing', 'tutorial Hand 1 pot win does not prematurely clear 1-1');

  startTournamentHand(tournament);
  assert.deepEqual(tournament.game.players[0].hole, ['Qh', '9h'].map(parseCard));
  tournament.game.street = 'complete';
  tournament.game.result = { winners: [{ seat: 0, amount: 80 }], heroNet: 80, showdown: false, totalPot: 80, pots: [], evaluations: [] };
  assert.equal(onTournamentHandComplete(tournament).status, 'playing');

  startTournamentHand(tournament);
  assert.deepEqual(tournament.game.players[0].hole, ['7c', '2d'].map(parseCard));
  while (tournament.game.street === 'preflop' && tournament.game.actor !== 0) {
    const a = botAction(tournament.game);
    act(tournament.game, a.type, a.amount);
  }
  assert.ok(legalActions(tournament.game).toCall > 0, 'Hero with 72o in Hand 3 faces a real raise');
  act(tournament.game, 'fold');
  while (tournament.game.street !== 'complete') {
    const a = botAction(tournament.game);
    act(tournament.game, a.type, a.amount);
  }
  assert.equal(onTournamentHandComplete(tournament).status, 'playing');

  startTournamentHand(tournament);
  assert.equal(tournament.game.activeScriptedHand, null);
  tournament.game.players[0].stack += 200;
  tournament.game.street = 'complete';
  tournament.game.result = { winners: [{ seat: 0, amount: 200 }], heroNet: 200, showdown: false, totalPot: 200, pots: [], evaluations: [] };
  const h4 = onTournamentHandComplete(tournament);
  assert.equal(h4.status, 'passed', 'winning a post-tutorial pot clears 1-1 without grinding to 1st place');
  assert.equal(checkGoalMet(tournament, tournament.remaining, { heroBusted: false, remaining: tournament.remaining, heroStack: tournament.game.players[0].stack, handsPlayed: tournament.handsPlayed }), true);
}

// 12) Spatial isolation, real-world contact normalization, dynamic phone events & removed bust SMS.
{
  assert.equal(typeof careerMod.buildHumanBustMessage, 'undefined');
  assert.equal(normalizeContactName('妈'), '老妈');
  assert.equal(normalizeContactName('老Ray'), '老 Ray');
  assert.equal(normalizeContactName('domTwan'), 'Tom Dwan');
  assert.equal(normalizeContactName('alton'), 'Elton Tsang');
  assert.equal(normalizeContactName('llin'), 'Tony Lin');
  assert.equal(isPresentInScene('danny', getStage('1-1')), true);
  assert.equal(isPresentInScene('Mason', getStage('1-1')), true);
  assert.equal(isPresentInScene('老妈', getStage('1-1')), false);
  assert.equal(isPresentInScene('ghostK', getStage('1-3')), false, 'online GGPoker opponents are remote');
  assert.equal(isPresentInScene('danny', getStage('1-3')), true, 'Danny roommate is present in 1-3');
  assert.equal(isPresentInScene('sora', getStage('2-2')), true);
  assert.equal(typeof getStageDynamicPhoneEvents, 'function');
  assert.deepEqual(getStageDynamicPhoneEvents(getStage('1-1'), 'invalid_trigger'), []);
}

// 13) All 36 Endgame Challenges (24 + 12) include valid real-table `playableSpot` configs that execute cleanly to showdown.
{
  const allPuzzles = [...PUZZLES, ...EXTRA_PUZZLES];
  assert.equal(allPuzzles.length, 36);
  const pro5 = allPuzzles.find(p => p.id === 'pro-5');
  assert.ok(pro5 && !pro5.title.includes('Ad 阻断') && pro5.options[0].note.includes('KdXd'), 'pro-5 fixes As-on-board nut flush theory to KdXd');
  for (const p of allPuzzles) {
    const sp = p.playableSpot;
    assert.ok(sp, `puzzle ${p.id} has playableSpot`);
    assert.equal(sp.heroCards.length, 2);
    assert.ok(sp.grades?.S?.actions?.length >= 1, `${p.id} has S grade`);
    const g = createPlayableSpotGame(sp, { seed: 42 });
    assert.equal(g.actor, 0);
    assert.equal(legalActions(g).toCall, sp.toCall, `${p.id} toCall matches`);
    const startTotal = g.startingStacks.reduce((a, b) => a + b, 0);
    const ba = sp.bestAction;
    assert.notEqual(ba.type, 'bet', `${p.id} bestAction uses canonical engine action type`);
    act(g, ba.type, ba.amount);
    let guard = 0;
    while (g.street !== 'complete' && guard++ < 120) {
      const a = botAction(g);
      act(g, a.type, a.amount);
    }
    assert.equal(g.street, 'complete', `${p.id} completes cleanly`);
    const endTotal = g.players.reduce((a, q) => a + q.stack, 0);
    assert.equal(endTotal, startTotal, `${p.id} conserves chips`);
  }
}

// 14) Regression guards: 5-4 WSOP Final Table seats the story-v4 final-table cast; non-MTT formats skip outer-table Kevin balancer (Squid busting Tom Dwan & 2-3 Strip cash rebuy) & rookie handNo<=6 0 voluntary jams.
{
  // (a) 5-4 WSOP Main Event Final Table seats world legends; non-MTT Squid format busting Tom Dwan clears immediately without Kevin replacement
  const s54 = getStage('5-4');
  const t54 = createTournament({ ...s54, seed: 504 });
  assert.ok(t54.game.players.findIndex(p => p.name === 'Walter Hale') > 0, '5-4 seats Walter Hale (the heads-up opponent)');
  assert.equal(t54.game.players.filter(p => !p.out && !p.busted).length, 8, '5-4 starts eight-handed after Park Ji-ho is out');

  const tSquid = createTournament({
    id: 'q-squid', title: 'KPC 济州岛血战鱿鱼超高额局', format: 'squid', tier: 'genius', city: 'jeju',
    dealerType: 'arm', tableStyle: '3d', buyIn: 100000, fieldSize: 8, startStack: 200000, baseBB: 200, straddle: 400,
    handsPerLevel: 99, paidPlaces: 1, opponents: ['domTwan', 'bossTan', 'boundless', 'tsWang', 'yeGe', 'arron', 'alton'],
    passGoal: { type: 'profit', chips: 80000, hands: 12, minNet: 25000, label: '12手盈利 25,000+ 筹码' }, seed: 505,
  });
  const dwanSeat = tSquid.game.players.findIndex(p => p.name === 'Tom Dwan');
  assert.ok(dwanSeat > 0, 'Squid table seats Tom Dwan');
  tSquid.game.players[dwanSeat].stack = 0;
  tSquid.game.players[0].stack = 300000;
  tSquid.game.street = 'complete';
  tSquid.game.result = { winners: [{ seat: 0, name: '你', amount: 400000 }], heroNet: 200000, showdown: true, totalPot: 400000, pots: [], evaluations: [] };
  const rSquid = onTournamentHandComplete(tSquid);
  assert.equal(rSquid.status, 'passed', 'Squid profit goal clears immediately');
  assert.equal(tSquid.game.players[dwanSeat].name, 'Tom Dwan', 'Squid must not overwrite Tom Dwan with Kevin');

  // (b) 2-2 stream cash busting 烨哥 triggers cash rebuy without Kevin replacement
  const s23 = getStage('2-2');
  const t23 = createTournament({ ...s23, seed: 203 });
  const yeSeat = t23.game.players.findIndex(p => p.name === '烨哥');
  assert.ok(yeSeat > 0, '2-3 HCL seats 烨哥');
  t23.game.players[yeSeat].stack = 0;
  t23.game.street = 'complete';
  t23.game.result = { winners: [{ seat: 0, name: '你', amount: 1000 }], heroNet: 500, showdown: true, totalPot: 1000, pots: [], evaluations: [] };
  const r23 = onTournamentHandComplete(t23);
  assert.equal(r23.status, 'playing');
  assert.equal(t23.game.players[yeSeat].name, '烨哥', '2-3 must not overwrite 烨哥 with Kevin');
  assert.equal(t23.game.players[yeSeat].busted, false, '烨哥 rebuys cleanly');
  assert.ok(r23.events.some(e => e.includes('烨哥') && e.includes('补码回桌')), '2-3 logs 烨哥 rebuy event');

  // (c) rookie 1-1 handNo <= 6 (effBB > 8) produces 0 voluntary preflop or postflop all-ins when minRaiseTo < maxRaiseTo
  let voluntaryEarlyJams = 0;
  for (let run = 0; run < 20; run++) {
    const t = createTournament({ ...getStage('1-1'), seed: 9000 + run });
    t.tutorialSkipped = true;
    t.scriptedHands = null;
    for (let h = 0; h < 6 && t.status === 'playing'; h++) {
      startTournamentHand(t);
      const g = t.game;
      let guard = 0;
      while (g.street !== 'complete' && guard++ < 150) {
        const L = legalActions(g);
        const p = g.players[g.actor];
        const a = botAction(g);
        if (g.actor > 0 && a.type === 'raise' && a.amount >= L.maxRaiseTo && L.minRaiseTo < L.maxRaiseTo && p.stack > g.bigBlind * 8) {
          voluntaryEarlyJams++;
        }
        act(g, a.type, a.amount);
      }
      onTournamentHandComplete(t);
    }
  }
  assert.equal(voluntaryEarlyJams, 0, 'rookie handNo <= 6 must produce 0 voluntary preflop/postflop jams at effBB > 8');
}

// 13) 4 Hidden Axes bespoke SVG micro-icons & signed delta notifications on choice effects.
{
  for (const axis of ['ego', 'zoey', 'danny', 'rep']) {
    assert.ok(AXIS_META[axis]?.svg?.includes('<svg'), `AXIS_META.${axis} must define bespoke SVG icon`);
    assert.ok(AXIS_META[axis]?.tint, `AXIS_META.${axis} must define tint color`);
  }
  const captured = [];
  const off = onAxisDelta((career, deltas) => captured.push({ career, deltas }));
  try {
    const c = createCareerState();
    careerMod.applyChoiceEffects(c, { zoey: 8, ego: -2, zoeyWarm: true });
    assert.deepEqual(captured.at(-1)?.deltas, [{ axis: 'zoey', delta: 8 }, { axis: 'ego', delta: -2 }]);
    careerMod.applyChoiceEffects(c, { dannyBond: 2 });
    assert.deepEqual(captured.at(-1)?.deltas, [{ axis: 'danny', delta: 2 }]);
    storyMod.applyT0Effects(c, { rep: 2, ego: -1 }, { stageId: '1-2' });
    assert.deepEqual(captured.at(-1)?.deltas, [{ axis: 'rep', delta: 2 }, { axis: 'ego', delta: -1 }]);
  } finally {
    off();
  }
}

console.log('Career Mode checks passed: 5 acts / 16 stages, state graph, collusion probe+cooler, @sora.35mm vanish, economy, 3 KPC endings, T1-T5 & 36 playable endgames.');
