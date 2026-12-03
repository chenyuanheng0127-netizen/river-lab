// Public statistics per seat, accumulated from completed hands only (what any observer saw).
// Feed both the HUD and the bots' opponent model (ranges.mjs → tendencies()).

import { getBoardTable } from './boards.mjs';
import { comboIndex } from './cards.mjs';

export const STAT_KEYS = [
  'hands', 'vpip', 'pfr', 'threeBetOpp', 'threeBet', 'foldTo3BetOpp', 'foldTo3Bet', 'allInPre',
  'sawFlop', 'betOpp', 'bets', 'faceBet', 'foldToBet', 'raiseToBet', 'callBet',
  'cbetOpp', 'cbet', 'foldToCbetOpp', 'foldToCbet', 'wtsd', 'wsd', 'riverWeakShows', 'riverValueShows',
  'bigBetValue', 'bigBetWeak', 'smallBetValue', 'smallBetWeak',
  'flopCbetTurnOpp', 'flopCbetTurnCheck', 'faceOverbet', 'foldToOverbet',
  'limpOpp', 'limps', 'limpFaceRaise', 'limpCalls', 'face4Bet', 'foldTo4Bet',
  'faceSmallBet', 'foldToSmallBet', 'faceBigBet', 'foldToBigBet',
  'riverBetOpp', 'riverBets', 'defendOpenOpp', 'foldToOpen', 'facePostRaise', 'foldToPostRaise',
  'flopFaced', 'flopFolds', 'turnFaced', 'turnFolds', 'riverFaced', 'riverFolds',
  'missedBarrelFaced', 'missedBarrelFolds',
];

export function emptyStats() {
  return Object.fromEntries(STAT_KEYS.map(k => [k, 0]));
}

/** Convert counters saved by versions ≤ 36 ("publicReads") into the new shape. */
export function migrateReads(read) {
  const s = emptyStats();
  if (!read || typeof read !== 'object') return s;
  const n = k => Number.isFinite(read[k]) ? Math.max(0, read[k]) : 0;
  s.hands = n('hands');
  s.vpip = Math.min(s.hands, n('voluntaryPreflop'));
  s.pfr = Math.min(s.vpip, n('preflopRaises'));
  s.bets = n('postflopBets');
  s.betOpp = n('postflopBets') + n('postflopChecks');
  s.faceBet = n('postflopFacedBets') || n('facedBets');
  s.foldToBet = Math.min(s.faceBet, n('postflopFoldsToBet') || n('foldsToBet'));
  s.callBet = Math.min(s.faceBet - s.foldToBet, n('postflopCalls'));
  s.riverWeakShows = n('riverWeakShows');
  s.riverValueShows = n('riverValueShows');
  return s;
}

export function normalizeStats(stats, seats = 8) {
  const out = [];
  for (let seat = 0; seat < seats; seat++) {
    const src = stats?.[seat];
    const s = emptyStats();
    if (src) for (const k of STAT_KEYS) if (Number.isFinite(src[k]) && src[k] >= 0) s[k] = src[k];
    out.push(s);
  }
  return out;
}

/**
 * Add one completed hand to the counters. `hand` is the finished game snapshot
 * (players, history, board, result, button). Only public events are used: actions,
 * and cards shown at showdown.
 */
export function recordHand(stats, hand) {
  if (!hand?.result || !Array.isArray(hand.history)) return stats;
  const players = hand.players || [];
  for (let seat = 0; seat < players.length; seat++) {
    const row = stats[seat] ||= {};
    for (const key of STAT_KEYS) row[key] ??= 0;
  }
  const activeSeatAtStart = seat => !players[seat]?.out && (hand.startingStacks ? hand.startingStacks[seat] > 0 : !players[seat]?.busted);
  for (let seat = 0; seat < players.length; seat++) if (activeSeatAtStart(seat)) stats[seat].hands++;
  const pre = hand.history.filter(h => h.street === 'preflop');
  let raises = 0, opener = -1, threeBettor = -1;
  const limpers = new Set();
  const vpip = new Set(), pfr = new Set(), threeOpp = new Set(), fold3Opp = new Set(), allIn = new Set();
  for (const h of pre) {
    if (!['fold', 'check', 'call', 'raise'].includes(h.type)) continue;
    const s = stats[h.seat];
    if (!s) continue;
    if (raises === 0 && h.toCall > 0) {
      s.limpOpp++;
      if (h.type === 'call') { s.limps++; limpers.add(h.seat); }
    } else if (raises > 0 && limpers.delete(h.seat)) {
      s.limpFaceRaise++;
      if (h.type === 'call') s.limpCalls++;
    }
    if (raises === 3 && h.seat === threeBettor) {
      s.face4Bet++;
      if (h.type === 'fold') s.foldTo4Bet++;
    }
    if (raises === 1 && h.seat !== opener && !threeOpp.has(h.seat)) {
      threeOpp.add(h.seat); s.threeBetOpp++;
      if (h.seat === hand.bigBlindSeat) {
        s.defendOpenOpp++;
        if (h.type === 'fold') s.foldToOpen++;
      }
      if (h.type === 'raise') s.threeBet++;
    }
    if (raises === 2 && h.seat === opener && !fold3Opp.has(h.seat)) {
      fold3Opp.add(h.seat); s.foldTo3BetOpp++;
      if (h.type === 'fold') s.foldTo3Bet++;
    }
    if ((h.type === 'call' || h.type === 'raise') && !vpip.has(h.seat)) { vpip.add(h.seat); s.vpip++; }
    if (h.type === 'raise') {
      if (!pfr.has(h.seat)) { pfr.add(h.seat); s.pfr++; }
      if (h.allIn && !allIn.has(h.seat)) { allIn.add(h.seat); s.allInPre++; }
      raises++;
      if (raises === 1) opener = h.seat;
      if (raises === 2) threeBettor = h.seat;
    }
  }
  const preflopAggressor = pre.filter(h => h.type === 'raise').at(-1)?.seat ?? -1;
  // who saw the flop: not folded before the first flop street event
  const flopIndex = hand.history.findIndex(h => h.type === 'street' && h.street === 'flop');
  const sawFlop = new Set();
  if (flopIndex >= 0) {
    const foldedBefore = new Set(hand.history.slice(0, flopIndex).filter(h => h.type === 'fold').map(h => h.seat));
    for (let seat = 0; seat < players.length; seat++) if (activeSeatAtStart(seat) && !foldedBefore.has(seat)) { sawFlop.add(seat); stats[seat].sawFlop++; }
  }
  let flopCbetSeat = -1;
  for (const street of ['flop', 'turn', 'river']) {
    const acts = hand.history.filter(h => h.street === street && ['fold', 'check', 'call', 'raise'].includes(h.type));
    let cbetMade = false, lastBetSizeFrac = 0, raised = false, missedBarrel = -1;
    const cbetFaced = new Set(), firstChance = new Set();
    for (const h of acts) {
      const s = stats[h.seat];
      if (!s) continue;
      const facing = (h.toCall || 0) > 0;
      if (!facing) {
        s.betOpp++;
        if (street === 'river') { s.riverBetOpp++; if (h.type === 'raise') s.riverBets++; }
        if (h.type === 'raise') {
          s.bets++;
        }
        if (street === 'flop' && h.seat === preflopAggressor && !firstChance.has(h.seat)) {
          s.cbetOpp++;
          if (h.type === 'raise') { s.cbet++; cbetMade = true; flopCbetSeat = h.seat; }
        }
        if (street === 'turn' && h.seat === flopCbetSeat && !firstChance.has(h.seat)) {
          s.flopCbetTurnOpp++;
          if (h.type === 'check') { s.flopCbetTurnCheck++; missedBarrel = h.seat; }
        }
      } else {
        s.faceBet++;
        s[street + 'Faced']++;
        if (h.type === 'fold') s[street + 'Folds']++;
        if (h.seat === missedBarrel) {
          s.missedBarrelFaced++;
          if (h.type === 'fold') s.missedBarrelFolds++;
          missedBarrel = -1;
        }
        if (raised) { s.facePostRaise++; if (h.type === 'fold') s.foldToPostRaise++; }
        if (h.type === 'fold') s.foldToBet++;
        else if (h.type === 'raise') s.raiseToBet++;
        else s.callBet++;
        if (lastBetSizeFrac <= .45) {
          s.faceSmallBet++;
          if (h.type === 'fold') s.foldToSmallBet++;
        } else if (lastBetSizeFrac >= .8) {
          s.faceBigBet++;
          if (h.type === 'fold') s.foldToBigBet++;
        }
        if (lastBetSizeFrac >= 1.0) {
          s.faceOverbet++;
          if (h.type === 'fold') s.foldToOverbet++;
        }
        if (street === 'flop' && cbetMade && h.seat !== preflopAggressor && !cbetFaced.has(h.seat)) {
          cbetFaced.add(h.seat); s.foldToCbetOpp++;
          if (h.type === 'fold') s.foldToCbet++;
        }
      }
      if (h.type === 'raise') {
        lastBetSizeFrac = aggressionFraction(h);
        raised = facing;
        if (facing) cbetMade = false;
      }
      firstChance.add(h.seat);
    }
  }
  if (hand.result.showdown) {
    const winners = new Set((hand.result.winners || []).map(w => w.seat));
    for (let seat = 0; seat < players.length; seat++) {
      if (players[seat].folded || !sawFlop.has(seat)) continue;
      stats[seat].wtsd++;
      if (winners.has(seat)) stats[seat].wsd++;
    }
    recordRiverShowdown(stats, hand);
  }
  return stats;
}

// A raise is priced by the increment above the call, relative to the pot after calling.
function aggressionFraction(h) {
  const call = h.toCall || 0;
  return (h.amount - call) / Math.max(1, (h.pot || 0) - h.amount + call);
}

// A river bet that was called and shown down tells us whether that player bets weak hands & sizing tells.
function recordRiverShowdown(stats, hand) {
  if (hand.board?.length !== 5) return;
  const river = hand.history.filter(h => h.street === 'river' && ['check', 'call', 'raise', 'fold'].includes(h.type));
  const lastAggressive = river.filter(h => h.type === 'raise').at(-1);
  if (!lastAggressive) return;
  const after = river.slice(river.indexOf(lastAggressive) + 1);
  if (!after.some(h => h.type === 'call')) return;
  const player = hand.players[lastAggressive.seat];
  if (!player || player.folded || player.hole?.length !== 2) return;
  const table = getBoardTable(hand.board);
  const k = comboIndex(player.hole[0], player.hole[1]);
  if (!table.live[k]) return;
  const strength = table.hsNow[k]; // percentile against random hands on the final board
  const st = stats[lastAggressive.seat];
  if (strength < 0.5) st.riverWeakShows++;
  else if (strength >= 0.75) st.riverValueShows++;
  const sizeFrac = aggressionFraction(lastAggressive);
  if (sizeFrac >= 0.85) {
    if (strength >= 0.75) st.bigBetValue++; else if (strength < 0.5) st.bigBetWeak++;
  } else if (sizeFrac <= 0.45) {
    if (strength >= 0.75) st.smallBetValue++; else if (strength < 0.5) st.smallBetWeak++;
  }
}

/** HUD summary with small-sample honesty: null where there is no sample. */
export function summarize(s) {
  const rate = (a, b) => b > 0 ? a / b : null;
  const af = s.callBet > 0 ? (s.bets + s.raiseToBet) / s.callBet : null;
  return {
    hands: s.hands,
    vpip: rate(s.vpip, s.hands), pfr: rate(s.pfr, s.hands),
    threeBet: rate(s.threeBet, s.threeBetOpp), foldTo3Bet: rate(s.foldTo3Bet, s.foldTo3BetOpp),
    cbet: rate(s.cbet, s.cbetOpp), foldToCbet: rate(s.foldToCbet, s.foldToCbetOpp),
    aggression: rate(s.bets, s.betOpp), foldToBet: rate(s.foldToBet, s.faceBet), raiseToBet: rate(s.raiseToBet, s.faceBet),
    af, wtsd: rate(s.wtsd, s.sawFlop), wsd: rate(s.wsd, s.wtsd),
    riverBluffs: s.riverWeakShows, riverValue: s.riverValueShows,
  };
}

/** A short, human reading of the numbers — only when the sample supports it. */
export function describeTendencies(s) {
  const m = summarize(s), notes = [];
  if (m.hands < 12) return ['样本太少，先观察'];
  if (m.vpip !== null) {
    if (m.vpip > 0.42) notes.push('入池很宽');
    else if (m.vpip < 0.16) notes.push('入池很紧');
  }
  if (m.vpip !== null && m.pfr !== null && m.vpip > 0.25 && m.pfr < m.vpip * 0.4) notes.push('常 limp 或 flat call');
  if (m.threeBet !== null && s.threeBetOpp >= 10 && m.threeBet > 0.12) notes.push('频繁 3-bet');
  if (m.aggression !== null && s.betOpp >= 15) {
    if (m.aggression > 0.55) notes.push('Postflop bet 频繁');
    else if (m.aggression < 0.22) notes.push('Postflop 偏被动');
  }
  if (m.foldToBet !== null && s.faceBet >= 12) {
    if (m.foldToBet > 0.6) notes.push('面对 bet 常 fold');
    else if (m.foldToBet < 0.3) notes.push('很难被打走');
  }
  if (s.riverWeakShows >= 2 && s.riverWeakShows > s.riverValueShows) notes.push('River 亮过 bluff');
  return notes.length ? notes : ['暂无明显倾向'];
}
