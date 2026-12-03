// Opaque-box E2E Suite 2: 5-Tier Difficulty Curve, Live Goal Evaluation,
// Act 1 1-1 Tutorial + skipTutorial + Retry Fresh Shuffle, Early AI All-In Calibration,
// and Tier 4 End-to-End Gameplay Scenarios & Controller Lifecycle Hooks.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = path.resolve(import.meta.dirname, '..');

async function safeImport(relPath) {
  const abs = path.join(ROOT, relPath);
  if (!fs.existsSync(abs)) return { ok: false, error: `Missing module: ${relPath}` };
  try {
    const mod = await import(pathToFileURL(abs).href);
    return { ok: true, mod };
  } catch (err) {
    return { ok: false, error: `Import failed for ${relPath}: ${err.message}` };
  }
}

function memoryStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem: k => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: k => map.delete(k),
  };
}

const tests = [];
function test(name, fn) {
  tests.push({ name, fn });
}

const careerRes = await safeImport('web/core/career.mjs');
const tourRes = await safeImport('web/core/tournament.mjs');
const tableRes = await safeImport('web/core/table.mjs');
const engineRes = await safeImport('web/core/engine.mjs');
const cardsRes = await safeImport('web/core/cards.mjs');
const localRes = await safeImport('web/ui/local.mjs');

const career = careerRes.ok ? careerRes.mod : null;
const tournamentMod = tourRes.ok ? tourRes.mod : null;
const tableMod = tableRes.ok ? tableRes.mod : null;
const engineMod = engineRes.ok ? engineRes.mod : null;
const cardsMod = cardsRes.ok ? cardsRes.mod : null;
const localMod = localRes.ok ? localRes.mod : null;

function playOutHandWithBots(g, rng, heroStrategy = 'passive') {
  let guard = 0;
  while (g.street !== 'complete') {
    assert.ok(++guard < 240, 'Hand loop exceeded 240 actions');
    if (g.street === 'runout') {
      tableMod.resolveRunTwice(g, false);
      continue;
    }
    const legal = tableMod.legalActions(g);
    if (g.actor === 0) {
      if (heroStrategy === 'fold') {
        tableMod.act(g, legal.canCheck ? 'check' : 'fold');
      } else if (heroStrategy === 'call') {
        tableMod.act(g, legal.canCheck ? 'check' : (legal.toCall <= g.bigBlind * 4 ? 'call' : 'fold'));
      } else {
        tableMod.act(g, legal.canCheck ? 'check' : 'fold');
      }
    } else {
      const a = tableMod.botAction(g, rng);
      tableMod.act(g, a.type, a.amount);
    }
  }
}

// ---------------------------------------------------------------------------
// 1. 5-Tier Difficulty Curve (T1..T5) & 1-1 Non-LPS Design
// ---------------------------------------------------------------------------
test('T1.1 5-Tier Difficulty Curve (T1..T5): rookie on 1-1, rookie/rec on 1-2 through genius on 5-3/5-4 with guideFocus', () => {
  assert.ok(careerRes.ok, careerRes.error);
  const stages = career.STAGES;
  assert.equal(stages.length, 16);

  const s11 = career.getStage('1-1');
  const s12 = career.getStage('1-2');
  const s53 = career.getStage('5-3');
  const s54 = career.getStage('5-4');

  assert.equal(s11.tier, 'rookie', `1-1 must be tier='rookie', got ${s11.tier}`);
  assert.ok(['rookie', 'rec'].includes(s12.tier), `1-2 must be tier rookie/rec, got ${s12.tier}`);
  assert.ok(['apex', 'genius'].includes(s53.tier), `5-3 must be apex/genius Tier 5, got ${s53.tier}`);
  assert.ok(['apex', 'genius'].includes(s54.tier), `5-4 must be apex/genius Tier 5, got ${s54.tier}`);

  const seenDiffTiers = new Set();
  for (const s of stages) {
    assert.ok(
      Number.isInteger(s.difficultyTier) && s.difficultyTier >= 1 && s.difficultyTier <= 5,
      `Stage ${s.id} must define difficultyTier in 1..5, got ${s.difficultyTier}`
    );
    seenDiffTiers.add(s.difficultyTier);
    assert.ok(
      typeof s.guideFocus === 'string' && s.guideFocus.trim().length > 0,
      `Stage ${s.id} must populate guideFocus`
    );
  }
  assert.equal(seenDiffTiers.size, 5, `STAGES must span all 5 difficulty tiers (1..5), got [${[...seenDiffTiers].sort()}]`);
  assert.equal(s11.difficultyTier, 1, '1-1 difficultyTier must be 1');
  assert.ok(s12.difficultyTier === 1 || s12.difficultyTier === 2, `1-2 difficultyTier must be 1 or 2, got ${s12.difficultyTier}`);
  assert.equal(s54.difficultyTier, 5, '5-4 difficultyTier must be 5');
});

test('T1.2 Stage 1-1: Danny is NOT in opponents, fieldSize <= 6, passGoal is non-last-player-standing', () => {
  assert.ok(career, 'career must load');
  const s11 = career.getStage('1-1');
  const hasDanny = (s11.opponents || []).some(o => String(o?.id || o?.name || o).toLowerCase() === 'danny');
  assert.equal(hasDanny, false, '1-1 opponents must NOT include danny (Danny coaches beside/behind Hero)');
  assert.ok(s11.fieldSize <= 6, `1-1 fieldSize must be <= 6 for beginner friendliness, got ${s11.fieldSize}`);
  assert.ok(s11.passGoal && s11.passGoal.type, '1-1 must have passGoal');
  assert.ok(
    ['topN', 'hands_or_profit', 'profit'].includes(s11.passGoal.type),
    `1-1 passGoal.type must be topN/hands_or_profit/profit, got ${s11.passGoal.type}`
  );
  assert.notEqual(s11.passGoal.type, 'win', '1-1 must not require 1st-place win');
  if (s11.passGoal.type === 'topN') {
    assert.ok(s11.passGoal.n >= 2 && s11.passGoal.n < s11.fieldSize, `1-1 topN(${s11.passGoal.n}) must be non-last-player-standing (< ${s11.fieldSize})`);
  }
});

// ---------------------------------------------------------------------------
// 2. Live checkGoalMet Evaluation
// ---------------------------------------------------------------------------
test('T2.1 Live checkGoalMet passes 1-1, 1-2, 1-3 as soon as passGoal is met (hero alive, multiple players remaining)', () => {
  assert.ok(career && tournamentMod && tableMod && cardsMod, 'core modules must load');
  assert.equal(typeof tournamentMod.checkGoalMet, 'function', 'tournament.mjs must export checkGoalMet');

  const rng = cardsMod.mulberry32(4242);

  for (const id of ['1-1', '1-2', '1-3']) {
    const stage = career.getStage(id);
    const t = tournamentMod.createTournament({ ...stage, seed: 100 + stage.order });
    tournamentMod.startTournamentHand(t);
    const g = t.game;

    const goal = t.passGoal;
    // Ensure multiple players (hero + at least 1 opponent) remain alive!
    if (goal.type === 'hands_or_profit') {
      const minHands = goal.minHands ?? goal.hands ?? 6;
      const tutLen = Array.isArray(t.scriptedHands) ? t.scriptedHands.length : 0;
      t.handsPlayed = Math.max(tutLen, minHands - 1);
      const ratioNet = Math.round(t.startStack * Math.max(0, (goal.minStackRatio ?? goal.minStackPct ?? 1.2) - 1));
      const reqNet = Math.max(200, goal.profit || goal.chips || goal.minNet || goal.target || 0, ratioNet);
      g.players[0].stack = t.startStack + reqNet;
    } else if (goal.type === 'profit') {
      if (goal.hands) t.handsPlayed = goal.hands - 1;
      g.players[0].stack = t.startStack + Math.max(200, goal.chips || goal.minNet || goal.target || 200);
    } else if (goal.type === 'topN' || goal.type === 'pko') {
      const targetRem = Math.max(2, goal.n);
      t.remaining = targetRem;
      if (goal.type === 'pko') t.heroKnockouts = Math.max(1, goal.knockouts || 1);
      // Leave hero (0) + seat 1 alive so stillLive === 2 (> 1) while remaining <= goal.n
      for (let s = 2; s < g.players.length; s++) {
        g.players[s].stack = 0;
        g.players[s].busted = true;
      }
      g.players[1].stack = t.startStack;
      g.players[1].busted = false;
    }

    g.players[0].busted = false;
    assert.ok(g.players[0].stack > 0, `${id} hero must be alive`);
    g.street = 'complete';
    g.result = {
      winners: [{ seat: 0, name: '你', amount: 200 }],
      heroNet: 200,
      showdown: true,
      totalPot: 400,
      pots: [],
      evaluations: [],
    };

    const res = tournamentMod.onTournamentHandComplete(t, rng);
    assert.equal(res.status, 'passed', `Stage ${id} (${JSON.stringify(goal)}) must pass immediately via live checkGoalMet while hero is alive and >=2 players remain (got ${res.status})`);
    assert.equal(t.status, 'passed');
  }
});

// ---------------------------------------------------------------------------
// 3. Act 1 1-1 Guided Opening Hands, skipTutorial() & Fresh Shuffle on Retry
// ---------------------------------------------------------------------------
test('T3.1 Fresh 1-1 uses guided opening tutorial hands, exposes skipTutorial(), and deals fresh random cards afterward', () => {
  assert.ok(localMod && career, 'local.mjs and career must load');

  const ctl1 = localMod.createLocalController({ storage: memoryStorage(), view: { idle: () => Promise.resolve() }, onToast: () => {} });
  const ctl2 = localMod.createLocalController({ storage: memoryStorage(), view: { idle: () => Promise.resolve() }, onToast: () => {} });
  try {
    ctl1.setSetting('speed', 'turbo');
    ctl2.setSetting('speed', 'turbo');
    assert.equal(typeof ctl1.skipTutorial, 'function', 'local controller must expose skipTutorial()');

    ctl1.startCareerStage('1-1');
    ctl2.startCareerStage('1-1');
    ctl1.stop();
    ctl2.stop();

    const hole1 = [...(ctl1.game.players[0].hole || [])];
    const hole2 = [...(ctl2.game.players[0].hole || [])];
    assert.equal(hole1.length, 2, '1-1 hand 1 must deal 2 hole cards');
    assert.deepEqual(hole1, hole2, 'Fresh 1-1 hand 1 must use deterministic guided tutorial opening deal across fresh starts');

    const s11 = career.getStage('1-1');
    assert.ok(
      (Array.isArray(s11.scriptedHands) && s11.scriptedHands.length >= 1) || ctl1.game.tutorialActive || ctl1.tournament?.tutorialActive,
      '1-1 must carry scriptedHands or active tutorial flag on hand 1'
    );

    // Skip tutorial and deal multiple hands -> fresh random shuffles (not locked to tutorial hand)
    ctl1.skipTutorial();
    const postSkipHoles = new Set();
    for (let i = 0; i < 6; i++) {
      // Finish current hand cleanly so next() can deal
      const g = ctl1.game;
      if (g.street !== 'complete') {
        g.street = 'complete';
        g.actor = -1;
        g.result = { winners: [{ seat: 1, name: g.players[1].name, amount: g.pot || 40 }], heroNet: 0, showdown: false, pots: [] };
      }
      ctl1.next();
      ctl1.stop();
      postSkipHoles.add((ctl1.game.players[0].hole || []).join(','));
    }
    assert.ok(postSkipHoles.size >= 3, `After skipTutorial(), subsequent hands must deal fresh random cards (saw ${postSkipHoles.size} unique hands)`);
  } finally {
    ctl1.stop();
    ctl2.stop();
  }
});

test('T3.2 Consecutive 1-1 retries after busting (forceRestart: true x6) produce distinct sessionKeys, >=3 hole pairs, >=2 buttons', () => {
  assert.ok(localMod && career, 'local.mjs and career must load');
  const ctl = localMod.createLocalController({ storage: memoryStorage(), view: { idle: () => Promise.resolve() }, onToast: () => {} });
  try {
    ctl.setSetting('speed', 'turbo');
    const sessionKeys = new Set();
    const holes = new Set();
    const buttons = new Set();

    for (let attempt = 0; attempt < 6; attempt++) {
      const res = ctl.startCareerStage('1-1', { forceRestart: attempt > 0 });
      ctl.stop();
      assert.equal(res.resumed, false, `Attempt ${attempt} must start a fresh match`);
      const g = ctl.tournament.game;
      assert.ok(g.sessionKey && !sessionKeys.has(g.sessionKey), `Retry ${attempt} must have a unique sessionKey`);
      sessionKeys.add(g.sessionKey);
      holes.add((g.players[0].hole || []).join(','));
      buttons.add(g.button);

      // Simulate busting out on this run and settle failure via career.settleCareerStage
      g.players[0].stack = 0;
      g.players[0].busted = true;
      g.street = 'complete';
      ctl.tournament.status = 'failed';
      const prevRetries = ctl.career.retries['1-1'] || 0;
      const settledFail = career.settleCareerStage(ctl.career, ctl.tournament, res.stage || career.getStage('1-1'), {
        status: 'failed',
        leakTip: '测试战败重开洗牌',
      });
      assert.equal(settledFail.passed, false, `Attempt ${attempt} settleCareerStage(failed) must return passed=false`);
      assert.equal(ctl.career.retries['1-1'], prevRetries + 1, `Attempt ${attempt} settleCareerStage(failed) must increment career.retries['1-1']`);
    }
    assert.ok(holes.size >= 3, `Retrying after bust must deal genuinely fresh shuffled cards (>=3 distinct holes, got ${holes.size})`);
    assert.ok(buttons.size >= 2, `Retrying after bust must randomize starting button (>=2 seats, got ${buttons.size})`);
  } finally {
    ctl.stop();
  }
});

// ---------------------------------------------------------------------------
// 4. Early AI All-In Frequency Calibration
// ---------------------------------------------------------------------------
test('T4.1 Stage 1-1 (rookie, >=25BB effective) reckless preflop all-in frequency < 10% across 60+ spots', () => {
  assert.ok(career && tournamentMod && tableMod && cardsMod, 'core modules must load');
  const rng = cardsMod.mulberry32(9001);
  const s11 = career.getStage('1-1');

  let sampledDecisions = 0;
  let preflopAllIns = 0;

  for (let run = 0; run < 20 && sampledDecisions < 90; run++) {
    const t = tournamentMod.createTournament({ ...s11, seed: 500 + run });
    for (let h = 0; h < 6 && t.status === 'playing' && sampledDecisions < 90; h++) {
      tournamentMod.startTournamentHand(t);
      const g = t.game;
      // Exercise >= 25BB stacks across both 26BB and 45BB effective depth
      const targetBB = run % 2 === 0 ? 26 : 45;
      for (const p of g.players) {
        if (!p.busted) p.stack = g.bigBlind * targetBB;
      }
      let guard = 0;
      while (g.street !== 'complete' && ++guard < 160) {
        if (g.street === 'runout') { tableMod.resolveRunTwice(g, false); continue; }
        const legal = tableMod.legalActions(g);
        if (g.actor === 0) {
          tableMod.act(g, legal.canCheck ? 'check' : 'fold');
          continue;
        }
        const actor = g.players[g.actor];
        const maxOpp = Math.max(0, ...g.players.filter((p, s) => s !== g.actor && !p.folded && !p.busted).map(p => p.stack + p.bet));
        const effBB = Math.max(0, Math.min(actor.stack + actor.bet, maxOpp) - actor.bet) / g.bigBlind;
        const isPreflop = g.street === 'preflop';
        const action = tableMod.botAction(g, rng);
        if (isPreflop && effBB >= 25 && legal.canRaise) {
          sampledDecisions++;
          if (action.type === 'raise' && action.amount >= legal.maxRaiseTo * 0.99) {
            preflopAllIns++;
          }
        }
        tableMod.act(g, action.type, action.amount);
      }
      tournamentMod.onTournamentHandComplete(t, rng);
    }
  }

  assert.ok(sampledDecisions >= 60, `Expected >= 60 preflop >=25BB decisions in 1-1, got ${sampledDecisions}`);
  const rate = preflopAllIns / sampledDecisions;
  assert.ok(rate < 0.10, `Stage 1-1 >=25BB preflop all-in rate too high: ${preflopAllIns}/${sampledDecisions} (${(rate * 100).toFixed(1)}%, limit < 10%)`);
});

test('T4.2 Satellite / Final-Table bubble avoids reckless preflop all-ins with comfortable stacks (< 10% across 60+ spots)', () => {
  assert.ok(career && tournamentMod && tableMod && cardsMod, 'core modules must load');
  const rng = cardsMod.mulberry32(7788);
  const satSpec = {
    ...career.getStage('5-3'),
    format: 'satellite',
    fieldSize: 16,
    paidPlaces: 2,
    payouts: [10000, 10000],
  };

  const bf = tournamentMod.computeBubbleFactor([4500, 4000, 400], satSpec.payouts, 1, 0, true, 2);
  assert.equal(bf.safeStack, true, 'Comfortable stack on satellite bubble must be flagged safeStack=true');
  assert.ok(bf.bubbleFactor >= 2.0, `Satellite bubbleFactor must be >= 2.0, got ${bf.bubbleFactor}`);

  let sampled = 0;
  let allIns = 0;

  for (let run = 0; run < 24 && sampled < 80; run++) {
    const t = tournamentMod.createTournament({ ...satSpec, seed: 800 + run });
    t.remaining = t.paidPlaces + 1; // Exact satellite bubble!
    for (let h = 0; h < 4 && t.status === 'playing' && sampled < 80; h++) {
      tournamentMod.startTournamentHand(t);
      const g = t.game;
      // Set comfortable stacks (>= 20BB) for active bots + one micro short-stack at seat 7 so bubble ICM applies
      for (let s = 0; s < g.players.length; s++) {
        if (g.players[s].busted) continue;
        g.players[s].stack = s === 7 ? g.bigBlind * 4 : g.bigBlind * 35;
      }
      t.remaining = t.paidPlaces + 1;
      let guard = 0;
      while (g.street !== 'complete' && ++guard < 160) {
        if (g.street === 'runout') { tableMod.resolveRunTwice(g, false); continue; }
        const legal = tableMod.legalActions(g);
        if (g.actor === 0) {
          tableMod.act(g, legal.canCheck ? 'check' : 'fold');
          continue;
        }
        const actor = g.players[g.actor];
        const isPreflop = g.street === 'preflop';
        const comfortable = actor.stack >= g.bigBlind * 20;
        const action = tableMod.botAction(g, rng);
        if (isPreflop && comfortable && legal.canRaise) {
          sampled++;
          if (action.type === 'raise' && action.amount >= legal.maxRaiseTo * 0.99) {
            allIns++;
          }
        }
        tableMod.act(g, action.type, action.amount);
      }
      tournamentMod.onTournamentHandComplete(t, rng);
    }
  }

  assert.ok(sampled >= 60, `Expected >= 60 comfortable-stack satellite bubble decisions, got ${sampled}`);
  const rate = allIns / sampled;
  assert.ok(rate < 0.10, `Satellite bubble preflop all-in rate too high: ${allIns}/${sampled} (${(rate * 100).toFixed(1)}%, limit < 10%)`);
});

// ---------------------------------------------------------------------------
// 5. Tier 4 End-to-End Scenarios & Local Controller Hooks
// ---------------------------------------------------------------------------
test('T5.1 Tier 4 Playthrough: 1-1 tutorial -> skipTutorial() -> live passGoal clear advances to 1-2', () => {
  assert.ok(localMod && career && tournamentMod && cardsMod, 'modules must load');
  const ctl = localMod.createLocalController({ storage: memoryStorage(), view: { idle: () => Promise.resolve() }, onToast: () => {} });
  try {
    ctl.setSetting('speed', 'turbo');
    ctl.startCareerStage('1-1');
    ctl.stop();
    ctl.skipTutorial();

    const t = ctl.tournament;
    const g = t.game;
    const goal = t.passGoal;
    if (goal.type === 'hands_or_profit') {
      const minHands = goal.minHands ?? goal.hands ?? 6;
      const tutLen = Array.isArray(t.scriptedHands) ? t.scriptedHands.length : 0;
      t.handsPlayed = Math.max(tutLen, minHands - 1);
      const ratioNet = Math.round(t.startStack * Math.max(0, (goal.minStackRatio ?? goal.minStackPct ?? 1.2) - 1));
      const reqNet = Math.max(200, goal.profit || goal.chips || goal.minNet || goal.target || 0, ratioNet);
      g.players[0].stack = t.startStack + reqNet;
    } else if (goal.type === 'profit') {
      if (goal.hands) t.handsPlayed = goal.hands - 1;
      g.players[0].stack = t.startStack + Math.max(200, goal.chips || goal.minNet || goal.target || 200);
    } else {
      t.remaining = Math.max(2, goal.n || 3);
      for (let s = 2; s < g.players.length; s++) { g.players[s].stack = 0; g.players[s].busted = true; }
    }
    g.street = 'complete';
    g.result = { winners: [{ seat: 0, name: '你', amount: 250 }], heroNet: 250, showdown: true, pots: [] };

    const outcome = tournamentMod.onTournamentHandComplete(t, cardsMod.mulberry32(11));
    assert.equal(outcome.status, 'passed');
    const stageObj = ctl.snapshot().careerStage || career.getStage('1-1');
    const settled = career.settleCareerStage(ctl.career, t, stageObj, outcome);
    assert.equal(settled.passed, true);
    assert.ok(ctl.career.completedStages.includes('1-1'));
    assert.equal(ctl.career.currentStageId, '1-2');
  } finally {
    ctl.stop();
  }
});

test('T5.2 Tier 4 Beverly 3-2 collusion trap stage (showcase + cooler climax) & $140 reset -> 4-1 Danny lifeline', () => {
  assert.ok(career && tournamentMod && tableMod && cardsMod, 'core modules must load');
  const rng = cardsMod.mulberry32(4200);

  const c = career.createCareerState();
  career.prepareStageArrival(c, '3-2');
  const { tournament: t, stage } = career.launchCareerStage(c, '3-2');
  assert.equal(t.format, 'collusion');

  let showcaseSeen = false;
  let climaxSeen = false;
  let finalOutcome = null;
  for (let h = 0; h < (t.trapHandsTarget || 3) + 3 && t.status === 'playing'; h++) {
    tournamentMod.startTournamentHand(t);
    const g = t.game;
    if (g.isCollusionShowcaseHand) showcaseSeen = true;
    if (g.isCoolerClimaxHand) {
      climaxSeen = true;
      assert.deepEqual(g.players[0].hole.map(cardsMod.cardCode), ['6s', '5s'], '3-2 god hand deals 6s 5s to hero');
      const soraSeat = g.players.findIndex(p => p.profile?.id === 'elenaTrap');
      assert.ok(soraSeat > 0);
      assert.equal(g.players[soraSeat].name, 'Sora');
      assert.deepEqual(g.players[soraSeat].hole.map(cardsMod.cardCode), ['Js', 'Ts'], '3-2 god hand deals Js Ts to Sora');
      let guard = 0;
      while (g.street !== 'complete' && ++guard < 120) {
        if (g.actor === 0) {
          const legal = tableMod.legalActions(g);
          tableMod.act(g, legal.canCheck ? 'check' : 'call');
        } else {
          const a = tableMod.botAction(g, rng);
          tableMod.act(g, a.type, a.amount);
        }
      }
    } else {
      playOutHandWithBots(g, rng, 'fold');
    }
    finalOutcome = tournamentMod.onTournamentHandComplete(t, rng);
    if (finalOutcome.status === 'passed') break;
  }

  assert.equal(showcaseSeen, true, '3-2 trap stage must deal Hand 2 collusion squeeze showcase before climax');
  assert.equal(climaxSeen, true, '3-2 trap stage must reach Hand 3 cooler climax hand');
  assert.equal(finalOutcome?.status, 'passed', '3-2 climax showdown must resolve trap stage');
  const settled32 = career.settleCareerStage(c, t, stage, finalOutcome);
  assert.equal(settled32.nextId, '4-1');
  assert.equal(c.currentStageId, '4-1');
  assert.equal(c.bankroll, 500, '3-2 resets bankroll to $140 and 4-1 arrival adds Danny $360 emergency lifeline ($500)');
});

test('T5.3 createLocalController exposes startEndgameChallenge, skipTutorial, and lifecycle hooks (onStageArrive, onHandComplete, onStreet, onBlindUp, onBubbleOrKey)', async () => {
  assert.ok(localMod, 'local.mjs must load');
  const ctl = localMod.createLocalController({ storage: memoryStorage(), view: { idle: () => Promise.resolve() }, onToast: () => {} });
  try {
    ctl.setSetting('speed', 'turbo');
    ctl.session.humanize = false;
    assert.equal(typeof ctl.skipTutorial, 'function', 'local controller must expose skipTutorial');
    assert.equal(typeof ctl.startEndgameChallenge, 'function', 'local controller must expose startEndgameChallenge');

    const hookCalls = {
      onStageArrive: 0,
      onHandComplete: 0,
      onStreet: 0,
      onBlindUp: 0,
      onBubbleOrKey: 0,
    };
    ctl.on('onStageArrive', () => { hookCalls.onStageArrive++; });
    ctl.on('onHandComplete', () => { hookCalls.onHandComplete++; });
    ctl.on('onStreet', () => { hookCalls.onStreet++; });
    ctl.on('onBlindUp', () => { hookCalls.onBlindUp++; });
    ctl.on('onBubbleOrKey', () => { hookCalls.onBubbleOrKey++; });

    ctl.startCareerStage('2-3');
    assert.ok(hookCalls.onStageArrive >= 1, `onStageArrive hook must fire on startCareerStage (got ${hookCalls.onStageArrive})`);

    // Advance one hand to flop/complete and trigger blind-up + bubble spot cleanly
    const t = ctl.tournament;
    t.handsPlayed = Math.max(0, t.handsPerLevel - 1);
    t.remaining = t.paidPlaces + 2;

    for (let step = 0; step < 250; step++) {
      const snap = ctl.snapshot();
      if (snap.game.street === 'complete' && hookCalls.onHandComplete >= 1) break;
      if (snap.game.street === 'runout') {
        ctl.runout(false);
      } else if (snap.heroTurn) {
        const legal = tableMod.legalActions(snap.game);
        ctl.act(legal.canCheck ? 'check' : 'call');
      }
      await new Promise(r => setTimeout(r, 40));
    }

    assert.equal(t.status, 'playing', '2-3 must remain playing so ctl.next() triggers blind-up');
    t.handsPlayed = t.handsPerLevel;
    assert.equal(ctl.game.street, 'complete', '2-3 hand must complete before calling ctl.next()');
    assert.equal(ctl.next(), true, 'ctl.next() must advance to next hand and fire onBlindUp');

    assert.ok(hookCalls.onHandComplete >= 1, `onHandComplete hook must fire (got ${hookCalls.onHandComplete})`);
    assert.ok(hookCalls.onBlindUp >= 1, `onBlindUp hook must fire when blind level increases (got ${hookCalls.onBlindUp})`);
    assert.ok(hookCalls.onStreet >= 1 || hookCalls.onBubbleOrKey >= 1, `onStreet (${hookCalls.onStreet}) / onBubbleOrKey (${hookCalls.onBubbleOrKey}) hooks must fire during stage lifecycle`);
    assert.ok(hookCalls.onBubbleOrKey >= 1, `onBubbleOrKey hook must fire on bubble/key spot (got ${hookCalls.onBubbleOrKey})`);
  } finally {
    ctl.stop();
  }
});

// ---------------------------------------------------------------------------
// Runner: execute ALL tests, surface failures cleanly to stderr
// ---------------------------------------------------------------------------
const failures = [];
let passed = 0;

for (const t of tests) {
  try {
    await t.fn();
    passed++;
  } catch (err) {
    failures.push({ name: t.name, message: err?.message || String(err) });
  }
}

if (failures.length > 0) {
  console.error(`e2e-gameplay-tiers: ${failures.length}/${tests.length} failed (${passed} passed)`);
  for (const f of failures) {
    console.error(`FAIL [${f.name}]: ${f.message.split('\n')[0]}`);
  }
  process.exitCode = 1;
} else {
  console.log(`e2e-gameplay-tiers passed: ${passed}/${tests.length} checks (T1..T5, live goals, 1-1 tutorial/skip/shuffle, AI all-in calibration, Act 4/5 & hooks).`);
}
