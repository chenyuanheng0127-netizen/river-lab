// Tournament kernel, Heads-Up rules, Antes, ICM, PKO bounties, Collusion cooler & Genius AI tests.
import assert from 'node:assert/strict';
import { createGame, startHand, act, legalActions, botAction, showBluff } from '../web/core/table.mjs';
import { dealHand, positionOf, seatedSeats } from '../web/core/engine.mjs';
import { mulberry32, scoreCards } from '../web/core/cards.mjs';
import {
  createTournament, startTournamentHand, onTournamentHandComplete,
  icmEquities, computeBubbleFactor, buildBeverlyCoolerDeck,
} from '../web/core/tournament.mjs';
import { CAREER_CAST } from '../web/core/personalities.mjs';

const rng = mulberry32(20261127);

// 1) Standard Heads-Up rules: Button is Small Blind, acts first preflop & last postflop, conserves chips.
{
  const t = createTournament({ id: 'hu-test', format: 'headsup', startStack: 10000, baseBB: 100, opponents: ['domTwan'], seed: 77 });
  assert.deepEqual(seatedSeats(t.game), [0, 4]);
  for (let h = 0; h < 20; h++) {
    if (t.status !== 'playing') break;
    const before = t.game.players.reduce((s, p) => s + p.stack, 0);
    startTournamentHand(t);
    const g = t.game;
    assert.equal(g.smallBlindSeat, g.button, 'HU button must post SB');
    assert.notEqual(g.bigBlindSeat, g.button, 'HU other seat posts BB');
    assert.equal(g.actor, g.button, 'HU button/SB acts first preflop');
    assert.equal(positionOf(g, g.button), 'BTN');
    assert.equal(positionOf(g, g.bigBlindSeat), 'BB');
    let guard = 0;
    while (g.street !== 'complete') {
      const a = botAction(g, rng);
      const preFlopCheck = g.street === 'flop' && g.history.at(-1)?.type === 'street';
      if (preFlopCheck) assert.equal(g.actor, g.bigBlindSeat, 'HU BB acts first postflop');
      act(g, a.type, a.amount);
      assert.ok(++guard < 120);
    }
    const after = g.players.reduce((s, p) => s + p.stack, 0);
    assert.equal(after, before, 'HU chips conserved');
    onTournamentHandComplete(t, rng);
  }
}

// 2) Antes + 6-Max short-handed dealing + chip conservation across 60 hands.
{
  const t = createTournament({ id: 'sixmax-ante', format: 'sixmax', fieldSize: 18, startStack: 10000, baseBB: 100, handsPerLevel: 2, opponents: ['boundless', 'llin', 'ghostK', 'sora', 'oldRay'], seed: 88 });
  t.handsPlayed = 6; // jump to level 4 where ante > 0
  let anteSeen = false;
  for (let h = 0; h < 25 && t.status === 'playing'; h++) {
    const before = t.game.players.reduce((s, p) => s + p.stack, 0);
    startTournamentHand(t);
    const g = t.game;
    if (g.ante > 0) anteSeen = true;
    assert.equal(g.players[6].busted, true);
    assert.equal(g.players[7].busted, true);
    assert.equal(g.players[6].hole.length, 0);
    let guard = 0;
    while (g.street !== 'complete') {
      const a = botAction(g, rng);
      act(g, a.type, a.amount);
      assert.ok(++guard < 200);
    }
    const after = g.players.reduce((s, p) => s + p.stack, 0);
    assert.equal(after, before, '6-max + ante chips conserved');
    onTournamentHandComplete(t, rng);
  }
  assert.ok(anteSeen, 'ante level activated cleanly');
}

// 3) Show Bluff exposes Hero's cards and raises folded opponent's tilt.
{
  const g = createGame({ seed: 12 }); g.humanize = true;
  startHand(g);
  // Fold everyone until hero wins without showdown
  while (g.street !== 'complete') {
    if (g.actor === 0) act(g, 'raise', legalActions(g).maxRaiseTo);
    else act(g, 'fold');
  }
  assert.equal(g.result.showdown, false);
  const ok = showBluff(g, 0);
  assert.equal(ok, true);
  assert.ok(g.result.voluntaryShows.includes(0));
  assert.ok(g.history.some(h => h.type === 'show' && h.seat === 0));
}

// 4) ICM equities conserve total payout pool & Satellite bubble factor spikes sharply.
{
  const stacks = [12000, 8000, 5000, 1000];
  const payouts = [5000, 3000, 2000];
  const eq = icmEquities(stacks, payouts);
  const sum = eq.reduce((a, b) => a + b, 0);
  assert.ok(Math.abs(sum - 10000) < 1, `ICM sum must equal pool (${sum})`);
  assert.ok(eq[0] > eq[1] && eq[1] > eq[2] && eq[2] > eq[3]);

  const satBF = computeBubbleFactor([4500, 3200, 300], [1100, 1100], 1, 0, true);
  assert.ok(satBF.bubbleFactor >= 2.0 && satBF.safeStack, `Satellite safe stack must have huge bubble factor (${satBF.bubbleFactor})`);
}

// 5) PKO Bounty payout & knockout counter work when Hero busts an opponent.
{
  const t = createTournament({ id: 'pko-test', format: 'pko', buyIn: 400, fieldSize: 8, startStack: 4000, baseBB: 100, seed: 33 });
  t.game.players[1].stack = 100; // tiny stack to bust quickly
  startTournamentHand(t);
  // Force hero to win the pot and bust seat 1
  const g = t.game;
  g.players[1].stack = 0; g.players[1].busted = false;
  g.street = 'complete';
  g.result = { winners: [{ seat: 0, name: '你', amount: 200 }], heroNet: 100, showdown: true, totalPot: 200, pots: [], evaluations: [] };
  const res = onTournamentHandComplete(t, rng);
  assert.equal(t.heroKnockouts, 1);
  assert.equal(t.heroBountyCash, 100); // half of $200 head bounty
  assert.equal(t.bounties[0], 300); // hero bounty grew by $100
  assert.ok(res.events.some(e => e.includes('赏金')));
}

// 6) Heads-Up 3-round bracket advances cleanly from Boundless -> ghost_k -> Dom Twan -> Pass.
{
  const t = createTournament({ id: 'hu-bracket', format: 'headsup', buyIn: 50000, startStack: 25000, baseBB: 200, opponents: ['boundless'], huOpponents: ['boundless', 'ghostK', 'domTwan'], seed: 44 });
  assert.equal(t.game.players[4].name, 'Boundless');
  // Simulate winning round 1
  t.game.players[4].stack = 0; t.game.result = { winners: [{ seat: 0, amount: 50000 }], heroNet: 25000 };
  let r1 = onTournamentHandComplete(t, rng);
  assert.equal(r1.status, 'playing');
  assert.equal(t.game.players[4].name, 'Kasper');
  // Win round 2
  t.game.players[4].stack = 0; t.game.result = { winners: [{ seat: 0, amount: 50000 }], heroNet: 25000 };
  let r2 = onTournamentHandComplete(t, rng);
  assert.equal(r2.status, 'playing');
  assert.equal(t.game.players[4].name, 'Tom Dwan');
  // Win final round
  t.game.players[4].stack = 0; t.game.result = { winners: [{ seat: 0, amount: 50000 }], heroNet: 25000 };
  let r3 = onTournamentHandComplete(t, rng);
  assert.equal(r3.status, 'passed');
  assert.equal(t.finishRank, 1);
}

// 7) Story v4 3-2 god hand: 52 unique cards, Hero's bottom-end straight flush loses to Sora's higher straight flush.
{
  const seated = [0, 1, 2, 3, 4, 5, 6, 7];
  const deck = buildBeverlyCoolerDeck(0, 1, seated, 0);
  assert.equal(deck.length, 52);
  assert.equal(new Set(deck).size, 52, 'all 52 cards unique');
  const g = createGame({ seed: 99 });
  g.onDealDeck = () => buildBeverlyCoolerDeck(0, 1, seated, 0);
  dealHand(g);
  const flop = [deck[deck.length - 18], deck[deck.length - 19], deck[deck.length - 20]];
  const turn = deck[deck.length - 22];
  const river = deck[deck.length - 24];
  const board = [...flop, turn, river];
  const heroScore = scoreCards([...g.players[0].hole, ...board]);
  const soraScore = scoreCards([...g.players[1].hole, ...board]);
  const heroTurnScore = scoreCards([...g.players[0].hole, ...flop, turn]);
  assert.equal(heroTurnScore >> 20, 8, 'Hero makes a straight flush on the turn');
  assert.equal(heroScore >> 20, 8, 'Hero still holds a straight flush on the river');
  assert.equal(soraScore >> 20, 8, 'Sora holds the higher straight flush');
  assert.ok(soraScore > heroScore);
}

// 8) Collusion AI shares partner card removal without crashing & Elite pros expose all new skills.
{
  assert.ok(CAREER_CAST.llin.personality.blockerSkill >= 0.9);
  assert.ok(CAREER_CAST.ghostK.personality.blockerSkill === 1.0);
  assert.ok(CAREER_CAST.boundless.personality.cappedPunish === 1.0);
  assert.equal(CAREER_CAST.elenaTrap.personality.collusionTeam, 'beverly');
  const t = createTournament({ id: 'coll-test', format: 'collusion', opponents: ['elenaTrap', 'marcusTrap', 'danny', 'Victor', 'Wesley', 'Dominic', 'Adrian'], seed: 55 });
  startTournamentHand(t);
  let guard = 0;
  while (t.game.street !== 'complete') {
    const a = botAction(t.game, rng);
    act(t.game, a.type, a.amount);
    assert.ok(++guard < 200);
  }
  assert.equal(t.game.street, 'complete');
}

console.log('Tournament & Genius AI checks passed: HU rules, 6-max+Antes, Show Bluff, ICM/Satellite BF, PKO bounties, 3-round HU bracket, Beverly cooler deck, and Genius AI.');
