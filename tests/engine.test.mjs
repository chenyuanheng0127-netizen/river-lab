// Engine rules: randomized property tests plus hand-built scenarios.
import assert from 'node:assert/strict';
import { createGame, startHand, act, legalActions, resolveRunTwice } from '../web/core/table.mjs';
import { dealHand, buildPots } from '../web/core/engine.mjs';
import { mulberry32, scoreCards } from '../web/core/cards.mjs';

const rng = mulberry32(424242);
const totalChips = g => g.players.reduce((s, p) => s + p.stack, 0) + g.pot;

// ---------------------------------------------------------------- random play
function randomAction(g) {
  const L = legalActions(g), r = rng();
  if (L.canRaise && r < 0.18) return { type: 'raise', amount: L.maxRaiseTo };
  if (L.canRaise && r < 0.42) {
    const span = (L.maxRaiseTo - L.minRaiseTo) / 10;
    return { type: 'raise', amount: L.minRaiseTo + Math.floor(rng() * Math.min(span, 30)) * 10 };
  }
  if (L.toCall > 0 && r < 0.6) return { type: 'fold' };
  return { type: L.toCall ? 'call' : 'check' };
}

let hands = 0, showdowns = 0, sidePotHands = 0, runTwice = 0;
for (let t = 0; t < 2500; t++) {
  const g = createGame({ seed: t + 1 });
  g.sessionKey = 'engine-test';
  // random short stacks create side pots and short all-ins
  for (const p of g.players) p.stack = [2000, 2000, 150, 460, 1230, 30, 2000, 870][Math.floor(rng() * 8)];
  if (t % 3 === 0) g.onRunTwice = () => rng() < 0.5 ? 'twice' : 'ask';
  startHand(g);
  const before = g.startingStacks.reduce((s, x) => s + x, 0);
  let guard = 0;
  while (g.street !== 'complete') {
    if (g.street === 'runout') { resolveRunTwice(g, rng() < 0.5); runTwice++; continue; }
    const L = legalActions(g), p = g.players[g.actor];
    assert.ok(!p.folded && !p.allIn, 'actor must be live');
    assert.equal(L.toCall, Math.max(0, g.currentBet - p.bet));
    if (L.canRaise) {
      assert.ok(L.minRaiseTo > g.currentBet, 'min raise above current bet');
      assert.ok(L.minRaiseTo <= L.maxRaiseTo);
      assert.equal(L.maxRaiseTo, p.bet + p.stack);
    }
    const a = randomAction(g);
    act(g, a.type, a.amount);
    assert.equal(totalChips(g), before, 'chips conserved during the hand');
    assert.ok(++guard < 300);
  }
  const after = g.players.reduce((s, p) => s + p.stack, 0);
  assert.equal(after, before, 'chips conserved after settlement');
  assert.equal(g.result.winners.reduce((s, w) => s + w.amount, 0), g.result.totalPot);
  // side pots: each pot's winners hold the best score among its eligible players
  if (g.result.showdown && !g.result.runTwice) {
    showdowns++;
    if (g.result.pots.length > 1) sidePotHands++;
    for (const pot of g.result.pots) {
      const scores = pot.eligible.map(s => scoreCards([...g.players[s].hole, ...g.board]));
      const best = Math.max(...scores);
      assert.deepEqual([...pot.winners].sort(), pot.eligible.filter((_, i) => scores[i] === best).sort());
    }
  }
  hands++;
}

// ---------------------------------------------------------------- scenarios
function fixedGame(stacks, deck) {
  const g = createGame({ seed: 1 });
  g.sessionKey = 'scenario';
  g.players.forEach((p, i) => { p.stack = stacks[i]; });
  startHand(g);
  if (deck) { // re-deal specific holes: replace hole cards and rebuild the deck order
    g.players.forEach((p, i) => { if (deck.holes[i]) p.hole = deck.holes[i]; });
    const used = new Set(g.players.flatMap(p => p.hole));
    const rest = Array.from({ length: 52 }, (_, i) => i).filter(c => !used.has(c) && !deck.board.includes(c));
    g.deck = [...rest, ...[...deck.board].reverse().flatMap((c, i, arr) => i === 1 || i === 2 ? [c] : [c])];
  }
  return g;
}

// Preflop order: button 0 → SB 1, BB 2, first to act seat 3.
{
  const g = createGame({ seed: 5 }); startHand(g);
  assert.equal(g.button, 0); assert.equal(g.smallBlindSeat, 1); assert.equal(g.bigBlindSeat, 2); assert.equal(g.actor, 3);
  // everyone folds to the big blind: blinds return to BB (no showdown)
  while (g.street !== 'complete') act(g, 'fold');
  assert.equal(g.result.showdown, false);
  assert.equal(g.players[2].stack, 2010);
}
// Big blind option after limps; check closes preflop
{
  const g = createGame({ seed: 6 }); startHand(g);
  for (const seat of [3, 4, 5, 6, 7, 0]) { assert.equal(g.actor, seat); act(g, 'call'); }
  assert.equal(g.actor, 1); act(g, 'call');
  assert.equal(g.actor, 2);
  const L = legalActions(g); assert.ok(L.canCheck && L.canRaise, 'BB has the option');
  act(g, 'check');
  assert.equal(g.street, 'flop'); assert.equal(g.actor, 1, 'SB acts first postflop');
  assert.equal(g.pot, 160);
}
// Short all-in does not reopen betting for players who already acted
{
  const g = createGame({ seed: 7 });
  g.players[4].stack = 70; // UTG+1 will be short
  startHand(g);
  act(g, 'raise', 60); // UTG (seat 3) raises to 60 (increment 40)
  act(g, 'raise', 70); // seat 4 all-in to 70: increment 10, not a full raise
  for (const seat of [5, 6, 7, 0, 1, 2]) { assert.equal(g.actor, seat); act(g, 'fold'); }
  assert.equal(g.actor, 3);
  const L = legalActions(g);
  assert.equal(L.canRaise, false, 'opener may only call or fold after a short all-in');
  assert.equal(L.toCall, 10);
  act(g, 'call');
  assert.equal(g.street, 'complete', 'runs out when only one player can act');
  assert.equal(g.players.reduce((s, p) => s + p.stack, 0), 2000 * 7 + 70);
}
// Uncalled bet is refunded
{
  const g = createGame({ seed: 8 }); startHand(g);
  act(g, 'raise', 1500); // UTG
  while (g.street !== 'complete') act(g, 'fold');
  assert.equal(g.players[3].stack, 2000 + 10 + 20);
  assert.ok(g.history.some(h => h.type === 'refund' && h.seat === 3 && h.amount === 1480));
}
// Side pots and exact pot layering
{
  const pots = buildPots([{ total: 100, folded: false }, { total: 300, folded: false }, { total: 300, folded: true }, { total: 500, folded: false }]);
  assert.deepEqual(pots.map(p => p.amount), [400, 600, 200]);
  assert.deepEqual(pots.map(p => p.eligible), [[0, 1, 3], [1, 3], [3]]);
}
// Straddle table: straddler acts last preflop, minimum raise doubles the straddle
{
  const g = createGame({ seed: 9 });
  g.squidMode = true; g.kpcTable = true; g.players[0].stack = 20000;
  startHand(g);
  assert.equal(g.tableLevel, 'kpc-squid');
  assert.equal(g.straddle, 400); assert.equal(g.straddleSeat, (g.button + 3) % 8);
  assert.equal(g.actor, (g.button + 4) % 8);
  assert.equal(legalActions(g).minRaiseTo, 800);
}
// Run it twice: conserves chips and halves the pot between two boards
{
  let checked = 0;
  for (let t = 0; t < 200 && checked < 20; t++) {
    const g = createGame({ seed: 1000 + t });
    g.onRunTwice = () => 'twice';
    startHand(g);
    act(g, 'raise', 2000); // UTG shoves
    act(g, 'call'); // seat 4 calls
    while (g.street !== 'complete') act(g, 'fold');
    assert.ok(g.result.runTwice);
    assert.equal(g.result.runs.length, 2);
    assert.equal(g.players.reduce((s, p) => s + p.stack, 0), 16000);
    checked++;
  }
  assert.equal(checked, 20);
}
// Never fold for free: a fold when checking is free becomes a check
{
  const g = createGame({ seed: 10 }); startHand(g);
  for (const seat of [3, 4, 5, 6, 7, 0, 1]) act(g, seat === 1 ? 'call' : 'fold');
  assert.equal(g.actor, 2);
  act(g, 'fold');
  assert.equal(g.history.at(-2)?.type === 'check' || g.history.some(h => h.seat === 2 && h.type === 'check'), true);
}

console.log(`Engine checks passed: ${hands} random hands (${showdowns} showdowns, ${sidePotHands} with side pots, ${runTwice} run-it-twice prompts), plus scenarios.`);
