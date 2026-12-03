// Behavioral tests for financial ledger invariants, dual-timezone/DST clock math,
// Sleep Focus boundaries, organic SMS pacing primitives, bounded T0 axis clamps,
// and narrative state-graph / character reachability rules.

import assert from 'node:assert/strict';
import {
  STAGES,
  CH12_RENT_BILL,
  createCareerState,
  getStage,
  getBillById,
  prepareStageArrival,
  payCareerBill,
  applyChoiceEffects,
  launchCareerStage,
  settleCareerStage,
  rewindToSnapshot,
  roundCents,
  formatUsd,
  ensureFinancialState,
  recordLedgerEntry,
  reconcileBankrollTo,
  buildFriendHandExchange,
} from '../web/core/career.mjs';
import { parseCard } from '../web/core/cards.mjs';
import {
  STORY_STATE_NODES,
  getStageStateNode,
  hasSoraVanished,
  isContactReachable,
  getInstagramState,
  getChapterClockContext,
  isZoeySleepFocus,
  validateNarrativeStateGraph,
} from '../web/core/story/state-graph.mjs';
import * as storyMod from '../web/core/story/index.mjs';
import { computeTypingMs, advanceClockOrganic, clockGapMinutes } from '../web/ui/phone-screenlife.mjs';

function assertLedgerInvariant(c, label = '') {
  const sum = roundCents(c.ledgerEntries.reduce((acc, e) => acc + Number(e.amount || 0), 0));
  const expected = roundCents(Number(c.ledgerBaseline || 0) + sum);
  assert.equal(
    roundCents(c.bankroll),
    expected,
    `${label}: ledgerBaseline(${c.ledgerBaseline}) + sum(${sum}) must equal bankroll(${c.bankroll})`,
  );
  let running = roundCents(c.ledgerBaseline || 0);
  for (let i = 0; i < c.ledgerEntries.length; i++) {
    running = Math.max(0, roundCents(running + Number(c.ledgerEntries[i].amount || 0)));
    assert.equal(roundCents(c.ledgerEntries[i].balanceAfter), running, `${label}: entry[${i}] balanceAfter mismatch`);
  }
}

// 1. Cents precision, 0-floor overdraft clamp, JSON round-trip, and Act snapshot rewind
{
  assert.equal(roundCents(23.199999999), 23.2);
  assert.equal(formatUsd(23.2), '$23.20');
  assert.equal(formatUsd(2023.2), '$2,023.20');
  assert.equal(formatUsd(3800), '$3,800');
  assert.equal(formatUsd(-1450), '-$1,450');

  const c = createCareerState();
  assert.equal(c.bankroll, 3200);
  assert.equal(c.ledgerBaseline, 3200);
  assert.deepEqual(c.ledgerEntries, []);

  applyChoiceEffects(c, { bankrollSet: 23.2 });
  assert.equal(c.bankroll, 23.2);
  applyChoiceEffects(c, { bankrollDelta: 2000 });
  assert.equal(c.bankroll, 2023.2);
  assertLedgerInvariant(c, 'cents precision');

  c.frozenReserve = 12000;
  c.cardDebt = 2100;
  c.dannyDebt = 1500;
  const loaded = ensureFinancialState(JSON.parse(JSON.stringify(c)));
  assert.equal(loaded.bankroll, 2023.2);
  assert.equal(loaded.frozenReserve, 12000);
  assert.equal(loaded.cardDebt, 2100);
  assert.equal(loaded.dannyDebt, 1500);
  assertLedgerInvariant(loaded, 'json round-trip');

  // Legacy save with empty ledgerEntries syncs baseline cleanly
  const legacyMerged = ensureFinancialState({ ...createCareerState(), bankroll: 2023.2 });
  assert.equal(legacyMerged.ledgerBaseline, 2023.2);
  assertLedgerInvariant(legacyMerged, 'legacy save merge');

  // Overdraft clamp records actual delta so running balance invariant never drifts
  const floorC = createCareerState();
  applyChoiceEffects(floorC, { bankrollSet: 100 });
  const floorRes = recordLedgerEntry(floorC, {
    id: 'test-overdraft-clamp',
    stageId: '1-2',
    label: 'overdraft clamp',
    amount: -500,
    category: 'expense',
  });
  assert.equal(floorRes.ok, true);
  assert.equal(floorC.bankroll, 0);
  assert.equal(floorC.ledgerEntries.at(-1).amount, -100);
  assertLedgerInvariant(floorC, '0-floor clamp');

  // Rewind restores all debt/reserve/ledger fields cleanly
  const rw = createCareerState();
  prepareStageArrival(rw, '1-1');
  applyChoiceEffects(rw, { originFund: 'FUND_CARD', bankrollDelta: 2000 });
  applyChoiceEffects(rw, { dannyLoan12Branch: 'half', dannyDebt: 1500 });
  prepareStageArrival(rw, '2-1');
  assert.equal(rewindToSnapshot(rw, 'act-1'), true);
  assert.equal(rw.bankroll, 3200);
  assert.equal(rw.frozenReserve, 0);
  assert.equal(rw.cardDebt, 0);
  assert.equal(rw.originLoanDebt, 0);
  assert.equal(rw.dannyDebt, 0);
  assert.deepEqual(rw.ledgerEntries, []);
}

// 2. Rent bill decoupling (1-1 vs 1-2), loan idempotency, and full 1-2 ledger branches
{
  const c = createCareerState();
  prepareStageArrival(c, '1-1');
  assert.equal(getStage('1-1').bill.id, 'la-rent-1');
  assert.equal(getStage('1-2').bill.id, 'la-rent-1-2');
  assert.equal(CH12_RENT_BILL.amount, 1450);

  assert.equal(payCareerBill(c, getStage('1-1').bill, '1-1').ok, true);
  assert.equal(c.bankroll, 1750);
  assert.equal(payCareerBill(c, getStage('1-2').bill, '1-2').ok, true);
  assert.equal(c.bankroll, 300);
  assertLedgerInvariant(c, '1-1 and 1-2 rent decoupling');

  // Idempotent origin loan & Danny 1-2 loan recording
  const cardCareer = createCareerState();
  applyChoiceEffects(cardCareer, { bankrollSet: 23.2 });
  applyChoiceEffects(cardCareer, { originFund: 'FUND_CARD', bankrollDelta: 2000 });
  applyChoiceEffects(cardCareer, { originFund: 'FUND_CARD', bankrollDelta: 2000 });
  assert.equal(cardCareer.bankroll, 2023.2);
  assert.equal(cardCareer.cardDebt, 2100);
  assert.equal(cardCareer.cardApr, 29.99);
  assert.equal(
    recordLedgerEntry(cardCareer, { id: 'ch12-c12-loan', stageId: '1-2', label: 'dup', amount: 2000, category: 'loan' }).duplicate,
    true,
  );
  assertLedgerInvariant(cardCareer, 'FUND_CARD idempotency');

  const branches = [
    { name: 'warm + FUND_ZOEY', fund: 'FUND_ZOEY', branch: 'warm', dannyLoan: 3000, expectFinal: 1200 },
    { name: 'strict + FUND_DANNY', fund: 'FUND_DANNY', branch: 'strict', dannyLoan: 3000, expectFinal: 1200 },
    { name: 'half + FUND_CARD', fund: 'FUND_CARD', branch: 'half', dannyLoan: 1500, expectFinal: 2700 },
    { name: 'warm + FUND_PARENTS', fund: 'FUND_PARENTS', branch: 'warm', dannyLoan: 3000, expectFinal: 1200 },
  ];

  for (const tc of branches) {
    const run = createCareerState();
    prepareStageArrival(run, '1-1');
    prepareStageArrival(run, '1-2');

    reconcileBankrollTo(run, 1307.94, { id: 'ch12-s2a-living-adj', stageId: '1-2', label: 'living adj', category: 'adjustment' });
    recordLedgerEntry(run, { id: 'ch12-shell', stageId: '1-2', label: 'Shell', amount: -46.10, category: 'expense' });
    recordLedgerEntry(run, { id: 'ch12-99ranch', stageId: '1-2', label: '99 Ranch', amount: -38.64, category: 'expense' });
    recordLedgerEntry(run, { id: 'ch12-atm-bustout', stageId: '1-2', label: 'ATM', amount: -1200.00, category: 'table' });
    assert.equal(run.bankroll, 23.2);

    applyChoiceEffects(run, { originFund: tc.fund, bankrollDelta: 2000 });
    assert.equal(run.bankroll, 2023.2);

    const { tournament, stage } = launchCareerStage(run, '1-2');
    assert.equal(run.bankroll, 1623.2);
    tournament.finishRank = 1;
    tournament.prizeWon = 1800;
    tournament.handsPlayed = 10;
    settleCareerStage(run, tournament, stage, { status: 'passed' });

    recordLedgerEntry(run, { id: 'ch12-notebook', stageId: '1-2', label: 'notebook', amount: -3.50, category: 'expense' });
    const postGarageTarget = tc.fund === 'FUND_CARD' ? 5928.50 : 5828.50;
    reconcileBankrollTo(run, postGarageTarget, { id: 'ch12-s3-garage-9nights', stageId: '1-2', label: '9 nights', category: 'table' });

    applyChoiceEffects(run, { repayOriginLoan: true });
    assert.equal(run.bankroll, 3828.5);
    assert.equal(run.cardDebt, 0);
    assert.equal(run.originLoanDebt, 0);

    recordLedgerEntry(run, { id: 'ch12-s4-savoy', stageId: '1-2', label: 'Savoy', amount: -28.50, category: 'expense' });
    assert.equal(payCareerBill(run, getBillById('la-rent-1-2'), '1-2').ok, true);
    assert.equal(run.bankroll, 2350);

    recordLedgerEntry(run, { id: 'ch12-s5-warmup', stageId: '1-2', label: 'warmup', amount: 1450, category: 'table' });
    recordLedgerEntry(run, { id: 'ch12-s5-gardena', stageId: '1-2', label: 'Gardena', amount: 3200, category: 'table' });
    recordLedgerEntry(run, { id: 'ch12-s5-bicycle', stageId: '1-2', label: 'Bicycle', amount: 4300, category: 'table' });
    recordLedgerEntry(run, { id: 'ch12-s5-commerce', stageId: '1-2', label: 'Commerce', amount: 4900, category: 'table' });
    assert.equal(run.bankroll, 16200);

    // Apply twice to guarantee dannyLoan12Branch idempotency
    applyChoiceEffects(run, { dannyLoan12Branch: tc.branch, dannyDebt: tc.dannyLoan });
    applyChoiceEffects(run, { dannyLoan12Branch: tc.branch, dannyDebt: tc.dannyLoan });
    assert.equal(run.frozenReserve, 12000);
    assert.equal(run.dannyDebt, tc.dannyLoan);
    assert.equal(run.bankroll, tc.expectFinal, `${tc.name}: final liquid`);
    assertLedgerInvariant(run, tc.name);
  }
}

// 3. Dual-timeline, US DST transition, Sleep Focus window, and organic SMS pacing
{
  let prevDate = '';
  for (const node of STORY_STATE_NODES) {
    if (prevDate) assert.ok(node.dateISO > prevDate, `dateISO monotonic at ${node.stageId}`);
    prevDate = node.dateISO;
  }

  const preDst = getChapterClockContext('1-1', '2026-03-08T01:30');
  const postDst = getChapterClockContext('1-1', '2026-03-08T03:00');
  assert.equal(preDst.localTZ, 'PST');
  assert.equal(preDst.nyTZ, 'EST');
  assert.equal(preDst.bjOffsetHours, 16);
  assert.equal(postDst.localTZ, 'PDT');
  assert.equal(postDst.nyTZ, 'EDT');
  assert.equal(postDst.bjOffsetHours, 15);
  assert.equal(postDst.nyOffsetHours, 3);

  // Invalid calendar dates safely fall back to stage default
  assert.equal(getChapterClockContext('1-1', '2026-02-31').dateISO, '2026-02-11');
  assert.equal(getChapterClockContext('1-1', '2026-13-45').dateISO, '2026-02-11');

  // Sleep Focus: 01:30–05:30 PT inclusive, rejecting malformed / out-of-range inputs
  assert.equal(isZoeySleepFocus(1, 29), false);
  assert.equal(isZoeySleepFocus(1, 30), true);
  assert.equal(isZoeySleepFocus(2, 34), true);
  assert.equal(isZoeySleepFocus(5, 30), true);
  assert.equal(isZoeySleepFocus(5, 31), false);
  assert.equal(isZoeySleepFocus(25, 30), false);
  assert.equal(isZoeySleepFocus(-1, 0), false);
  assert.equal(isZoeySleepFocus(2, 90), false);
  assert.equal(isZoeySleepFocus(true, 30), false);
  assert.equal(isZoeySleepFocus('', 0), false);
  assert.equal(isZoeySleepFocus(Number.NaN), false);

  // Organic typing & clock helpers
  const sampleLine = '先别硬扛着烧钱了，顺五号公路下来';
  const dannyMs = computeTypingMs(sampleLine, 'Danny', { deterministic: true });
  const zoeyMs = computeTypingMs(sampleLine, 'Zoey', { deterministic: true });
  const momMs = computeTypingMs(sampleLine, '老妈', { deterministic: true });
  assert.ok(dannyMs < zoeyMs && zoeyMs < momMs, `Persona typing cadence order: ${dannyMs} < ${zoeyMs} < ${momMs}`);
  assert.match(advanceClockOrganic('23:59', 2, 3, { deterministic: true }), /^00:0[12]$/);
  assert.equal(clockGapMinutes('21:41', '21:55'), 14);
  assert.equal(clockGapMinutes('23:55', '00:08'), 13);
  assert.equal(clockGapMinutes('昨天 21:41', '今天 21:42'), Infinity);
}

// 4. Bounded T0 axis clamps, Narrative State Graph validation, and Sora reachability lifecycle
{
  const c = createCareerState();
  const baseFamily = c.axes.family;
  const baseZoey = c.axes.zoey;

  storyMod.applyT0Effects(c, { family: 5, zoey: 3, ego: 2, zoeyDidionWind: true }, { stageId: '1-2' });
  assert.equal(c.axes.family, baseFamily, 'Non-C* T0 effects never mutate family');
  assert.equal(c.axes.zoey, baseZoey + 3);
  assert.equal(c.axes.zoeyDidionWind, true);

  storyMod.applyT0Effects(c, { family: -4, zoey: 3 }, { stageId: '1-2' });
  assert.equal(c.axes.family, baseFamily);
  assert.equal(c.axes.zoey, baseZoey + 4, 'Per-act T0 delta clamps at ±4');

  storyMod.applyT0Effects(c, { zoey: 3 }, { stageId: '2-1' });
  storyMod.applyT0Effects(c, { zoey: 3 }, { stageId: '2-2' });
  assert.equal(c.axes.zoey, baseZoey + 8, 'Career-wide T0 delta clamps at ±8');

  // Sora lifecycle: unmet (1-1..2-1) -> active (2-2..3-2) -> vanished (4-1..4-2) -> open-circuit SMS only (4-3..5-4)
  for (const sid of ['1-1', '1-2', '1-3', '2-1']) {
    const sc = createCareerState();
    prepareStageArrival(sc, sid);
    assert.equal(getStageStateNode(sid).soraStatus, 'unmet');
    assert.equal(isContactReachable('Sora', sc), false);
    assert.equal(getInstagramState(sc).handle, 'zoey.w');
  }

  const c22 = createCareerState();
  prepareStageArrival(c22, '2-2');
  assert.equal(isContactReachable('Sora', c22), true);
  assert.equal(getInstagramState(c22).handle, 'sora.35mm');
  assert.equal(getInstagramState(c22).soraDeleted, false);

  const c41 = createCareerState();
  c41.completedStages = ['3-2'];
  prepareStageArrival(c41, '4-1');
  assert.equal(hasSoraVanished(c41), true);
  assert.equal(isContactReachable('Sora', c41), false);
  assert.equal(getInstagramState(c41).soraDeleted, true);

  const c43 = createCareerState();
  c43.completedStages = ['3-2', '4-1', '4-2'];
  prepareStageArrival(c43, '4-3');
  assert.equal(isContactReachable('Sora', c43), true);
  assert.equal(getInstagramState(c43).soraDeleted, true);

  // Hand review guard respects contact reachability
  const sampleHand = {
    bigBlind: 100,
    pot: 0,
    board: ['As', 'Kh', '7d', '2c', '9s'].map(parseCard),
    players: [
      { name: '你', hole: ['Ac', 'Kd'].map(parseCard), folded: false },
      { name: 'Phil Ivey', hole: ['Ah', 'Qc'].map(parseCard), folded: false },
    ],
    result: { heroNet: 2000, totalPot: 4100, showdown: true, winners: [{ seat: 0, amount: 4100 }] },
    history: [
      { seat: 0, street: 'preflop', type: 'raise', amount: 300 },
      { seat: 1, street: 'preflop', type: 'call', amount: 300 },
    ],
  };
  const c21 = createCareerState();
  prepareStageArrival(c21, '2-1');
  assert.equal(buildFriendHandExchange(sampleHand, 'sora', { stage: getStage('2-1'), career: c21 }), null);

  const c54 = createCareerState();
  c54.completedStages = ['3-2', '4-1', '4-2', '4-3'];
  prepareStageArrival(c54, '5-4');
  assert.ok(buildFriendHandExchange(sampleHand, 'sora', { stage: getStage('5-4'), career: c54 }) !== null);

  // Full narrative state graph passes on real corpus and catches injected premature contact leaks
  const allSideThreads = [
    ...(storyMod.SIDE_THREADS || []),
    ...(storyMod.CH12_DEEPENING_TREES || []),
    ...(storyMod.CH12_STRANGERS || []),
    ...(storyMod.CH12_MYSTERY_THREADS || []),
  ];
  const validGraph = validateNarrativeStateGraph({
    stages: STAGES,
    scripts: storyMod.STAGE_SCRIPTS,
    sideThreads: allSideThreads,
    backstoryThreads: storyMod.BACKSTORY_THREADS,
  });
  assert.equal(validGraph.ok, true, `Narrative state graph failed: ${validGraph.errors.join(' | ')}`);

  const injectedFault = validateNarrativeStateGraph({
    stages: STAGES,
    scripts: {
      ...storyMod.STAGE_SCRIPTS,
      '1-2': {
        ...(storyMod.STAGE_SCRIPTS['1-2'] || {}),
        phoneEvents: [{ from: 'Sora', trigger: 'room_quiet', beats: ['premature'] }],
      },
    },
    sideThreads: storyMod.SIDE_THREADS,
    backstoryThreads: storyMod.BACKSTORY_THREADS,
  });
  assert.equal(injectedFault.ok, false, 'State graph validator must reject premature Sora message in 1-2');
}

console.log('ledger-timeline.test.mjs passed: financial ledger, DST/Sleep Focus, organic pacing, T0 bounds & state graph verified.');
