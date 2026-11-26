// Run bot-only hands and print each seat's observed statistics (sanity check of personalities).
import { playHands } from './arena.mjs';
import { summarize } from '../web/core/stats.mjs';
const hands = Number(process.argv[2] || 600), level = process.argv[3] || 'normal';
let rebuyChips = 0, startChips = null, errors = 0;
const t0 = performance.now();
const { g } = playHands({ hands, seed: Number(process.argv[4] || 11), level, onHand: g => {
  const sum = g.players.reduce((s, p) => s + p.stack, 0);
  const before = g.startingStacks.reduce((s, x) => s + x, 0);
  if (sum !== before) errors++;
} });
console.log(`${hands} hands ${(performance.now() - t0) / 1000 | 0}s, conservation errors: ${errors}`);
const pct = x => x === null ? '  — ' : (x * 100).toFixed(0).padStart(3) + '%';
console.log('seat name        hands VPIP PFR  3B   F3B  Cbet FCb  Agg  FtB  RtB  WTSD W$SD  stack');
g.players.forEach((p, i) => {
  const m = summarize(g.stats[i]);
  console.log(`${i}    ${p.name.padEnd(11)} ${String(m.hands).padStart(5)} ${pct(m.vpip)} ${pct(m.pfr)} ${pct(m.threeBet)} ${pct(m.foldTo3Bet)} ${pct(m.cbet)} ${pct(m.foldToCbet)} ${pct(m.aggression)} ${pct(m.foldToBet)} ${pct(m.raiseToBet)} ${pct(m.wtsd)} ${pct(m.wsd)}  ${p.stack}`);
});
