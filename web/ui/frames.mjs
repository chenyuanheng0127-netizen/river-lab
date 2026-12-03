// Rebuild the visible state of a hand after every history event.
// Drives both the live table animation and the hand replayer.
// Uses only fields every viewer receives (stacks, public actions, board snapshots).

export function handFrames(game) {
  const n = game.players.length;
  const start = {
    index: -1, event: null,
    stacks: (game.startingStacks || game.players.map(p => p.stack)).slice(),
    bets: Array(n).fill(0), pot: 0, board: [], board2: null,
    folded: game.players.map((p, i) => !!(p.busted || p.out || (game.startingStacks ? game.startingStacks[i] <= 0 : false))),
    allIn: Array(n).fill(false), last: Array(n).fill(null),
    street: 'preflop', complete: false,
  };
  const frames = [start];
  let s = start;
  for (let i = 0; i < (game.history || []).length; i++) {
    const h = game.history[i];
    const f = {
      ...s, index: i, event: h,
      stacks: s.stacks.slice(), bets: s.bets.slice(), folded: s.folded.slice(), allIn: s.allIn.slice(), last: s.last.slice(),
    };
    const seat = h.seat;
    switch (h.type) {
      case 'ante':
        f.stacks[seat] -= h.amount; f.pot += h.amount;
        if (h.allIn || f.stacks[seat] === 0) f.allIn[seat] = true;
        break;
      case 'blind': case 'call': case 'raise':
        f.stacks[seat] -= h.amount; f.bets[seat] += h.amount; f.pot += h.amount;
        if (h.allIn || f.stacks[seat] === 0) f.allIn[seat] = true;
        f.last[seat] = h;
        break;
      case 'check': f.last[seat] = h; break;
      case 'fold': f.folded[seat] = true; f.last[seat] = h; break;
      case 'street':
        f.street = h.street; f.board = (h.board || []).slice(); f.bets = Array(n).fill(0);
        f.last = f.last.map((x, s2) => f.folded[s2] || f.allIn[s2] ? x : null);
        break;
      case 'run2': f.board2 = (h.board2 || []).slice(); break;
      case 'refund': f.stacks[seat] += h.amount; f.pot -= h.amount; f.bets[seat] = Math.max(0, f.bets[seat] - h.amount); if (f.stacks[seat] > 0) f.allIn[seat] = false; break;
      case 'payout': f.stacks[seat] += h.amount; f.pot = Math.max(0, f.pot - h.amount); f.bets = Array(n).fill(0); f.complete = true; break;
      case 'squid-payout': f.stacks[seat] += h.amount; if (Number.isInteger(h.from)) f.stacks[h.from] -= h.amount; f.complete = true; break;
      default: break;
    }
    frames.push(f);
    s = f;
  }
  return frames;
}

/** Seats still contesting the pot that cannot act anymore (all-in runout detection). */
export function isRunout(frame) {
  const live = frame.folded.map((f, i) => f ? -1 : i).filter(i => i >= 0);
  const able = live.filter(i => !frame.allIn[i]);
  return live.length >= 2 && able.length <= 1;
}
