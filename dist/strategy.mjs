const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
const logistic = n => 1 / (1 + Math.exp(-n));
const rank = c => c % 13 + 2;
const suit = c => Math.floor(c / 13);

function startingHand(hole) {
  const [a, b] = hole.map(rank).sort((a, b) => b - a), pair = a === b;
  let quality = pair ? [.40, .43, .46, .49, .53, .57, .62, .68, .75, .81, .88, .95, .99][a - 2] : .18 + a * .023 + b * .012 + (suit(hole[0]) === suit(hole[1]) ? .055 : 0) + (a - b <= 2 ? .025 : 0);
  if (!pair && a === 14 && b === 13) quality = suit(hole[0]) === suit(hole[1]) ? .86 : .83;
  return { quality, pair, high: a, low: b };
}

function features(hole, board, evaluate) {
  const initial = startingHand(hole);
  if (!board.length) return { ...initial, draw: 0, ownMade: initial.pair, category: initial.pair ? 1 : 0, wet: false };
  const hand = evaluate([...hole, ...board]), publicHand = evaluate(board);
  const ranks = hole.map(rank), boardRanks = board.map(rank), top = Math.max(...boardRanks);
  const pairRank = hand.kickers[0], ownPair = ranks.includes(pairRank), overcards = new Set(boardRanks.filter(r => r > pairRank)).size;
  let ownMade = true, quality = [.15, .3, .79, .92, .89, .93, .98, .995, 1][hand.category];
  if (hand.category === 0) quality += initial.high / 160;
  if (hand.category === 1) {
    ownMade = ownPair;
    quality = !ownPair ? .19 : initial.pair ? pairRank > top ? .75 : .46 - overcards * .065 : pairRank === top ? .59 + (ranks.find(r => r !== pairRank) || 2) / 85 : .41 - overcards * .035;
  } else if (hand.category === 2) {
    const ownPairs = hand.kickers.slice(0, 2).filter(r => ranks.includes(r)).length;
    ownMade = ownPairs > 0;
    if (!ownMade) quality = .22;
    else if (initial.pair && ownPairs === 1) quality = .58;
  } else if (hand.category === 3) {
    ownMade = ownPair;
    quality = !ownPair ? .24 : initial.pair ? .94 : .85 + (hand.kickers[1] || 2) / 200;
  }
  if (board.length === 5 && hand.score === publicHand.score) { ownMade = false; quality = .23; }
  const suitCounts = Array.from({ length: 4 }, (_, s) => board.filter(c => suit(c) === s).length);
  const maxSuit = Math.max(...suitCounts), unique = [...new Set(boardRanks)]; if (unique.includes(14)) unique.push(1);
  const connected = Math.max(...Array.from({ length: 10 }, (_, i) => unique.filter(r => r >= i + 1 && r <= i + 5).length));
  if (hand.category < 5) quality -= maxSuit >= 4 ? .19 : maxSuit === 3 ? .045 : 0;
  if (hand.category < 4) quality -= connected >= 4 ? .15 : connected === 3 ? .035 : 0;
  let draw = 0;
  if (board.length < 5) {
    const all = [...hole, ...board];
    if (hand.category < 5 && Array.from({ length: 4 }, (_, s) => s).some(s => all.filter(c => suit(c) === s).length === 4 && hole.some(c => suit(c) === s))) draw += .20;
    const allRanks = [...new Set(all.map(rank))]; if (allRanks.includes(14)) allRanks.push(1);
    if (hand.category < 4 && Array.from({ length: 10 }, (_, i) => i + 1).some(lo => allRanks.filter(r => r >= lo && r <= lo + 4).length === 4 && ranks.some(r => (r >= lo && r <= lo + 4 || r === 14 && lo === 1) && !boardRanks.includes(r)))) draw += .13;
  }
  return { ...initial, category: hand.category, quality: clamp(quality, .02, 1), ownMade, draw, wet: maxSuit >= 2 && board.length === 3 || connected >= 3, sharedRoyal: publicHand.category === 8 && publicHand.kickers[0] === 14 };
}

function opponentRange(view, seat) {
  const actions = view.history.filter(h => h.seat === seat);
  const pre = actions.filter(h => h.street === 'preflop'), preRaises = pre.filter(h => h.type === 'raise');
  const largest = Math.max(0, ...preRaises.map(h => (h.raiseTo ?? h.amount ?? 0) / view.bigBlind));
  const firstRaiseIndex = view.history.findIndex(h => h.seat === seat && h.street === 'preflop' && h.type === 'raise');
  const reraised = firstRaiseIndex >= 0 && view.history.slice(0, firstRaiseIndex).some(h => h.street === 'preflop' && h.type === 'raise');
  const post = actions.filter(h => h.street !== 'preflop' && h.type === 'raise');
  const current = post.filter(h => h.street === view.street);
  const last = current.at(-1), ratio = last ? last.amount / Math.max(view.bigBlind, last.pot - last.amount) : 0;
  const postCalls = actions.filter(h => h.street === view.street && h.type === 'call').length;
  return { largest, preRaised: preRaises.length > 0, reraised, preCalled: pre.some(h => h.type === 'call'), pressure: current.length > 0, ratio, barrels: new Set(post.map(h => h.street)).size, postCalls };
}

function comboWeight(combo, range, boardLength, multiway) {
  let weight = 1;
  const f = combo.f, q = combo.initial.quality;
  if (range.largest >= 45) {
    weight = combo.initial.pair && combo.initial.high >= 12 ? 2 + (combo.initial.high - 12) * 1.5 : combo.initial.high === 14 && combo.initial.low === 13 ? .8 : combo.initial.pair && combo.initial.high === 11 ? .09 : .012;
  } else if (range.reraised) weight = .025 + 2.5 * logistic((q - .75) / .045);
  else if (range.preRaised) weight = .08 + 1.8 * logistic((q - (range.largest >= 8 ? .57 : .49)) / .065);
  else if (range.preCalled) weight = .12 + 1.4 * logistic((q - .39) / .08);
  if (boardLength && range.pressure) {
    const threshold = (boardLength === 3 ? .50 : boardLength === 4 ? .56 : .62) + Math.min(.12, Math.max(0, range.ratio - .6) * .065) + Math.max(0, range.barrels - 1) * .035;
    const air = boardLength === 3 && !multiway && range.barrels <= 1 ? .16 : .035;
    weight *= air + 2.4 * logistic((f.quality - threshold) / .065) + f.draw * (boardLength === 3 ? 2.8 : 1.6);
  } else if (boardLength && range.postCalls) weight *= .16 + f.quality * 1.5 + f.draw * 1.8;
  return Math.max(.0001, weight);
}

function weightedPick(pool, rng) {
  const value = rng() * pool.total;
  let lo = 0, hi = pool.rows.length - 1;
  while (lo < hi) { const mid = (lo + hi) >>> 1; if (pool.rows[mid].cumulative < value) lo = mid + 1; else hi = mid; }
  return pool.rows[lo].combo;
}

export function calculateEquity(view, evaluate, rng, { samples = 100, uniform = false } = {}) {
  const opponents = view.players.filter(p => p.seat !== view.seat && !p.folded);
  if (!opponents.length) return { equity: 1, callEquity: 1, headsUpEquity: 1, samples: 0 };
  const heroCap = (view.total || 0) + Math.min(view.legal?.toCall || 0, view.stack || 0), layers = [];
  if (heroCap > 0 && opponents.some(p => p.allIn && p.total > 0 && p.total < heroCap)) {
    const contributions = view.players.map(p => p.seat === view.seat ? heroCap : Math.min(heroCap, p.total));
    const levels = [...new Set(contributions.filter(n => n > 0))].sort((a, b) => a - b);
    let previous = 0;
    for (const level of levels) {
      const amount = (level - previous) * contributions.filter(n => n >= level).length;
      layers.push({ amount, opponents: opponents.flatMap((p, index) => p.total >= level ? [index] : []) });
      previous = level;
    }
  }
  const layeredPot = layers.reduce((sum, layer) => sum + layer.amount, 0);
  const known = new Set([...view.hole, ...view.board]), available = Array.from({ length: 52 }, (_, i) => i).filter(c => !known.has(c));
  const combos = [];
  for (let i = 0; i < available.length; i++) for (let j = i + 1; j < available.length; j++) {
    const hole = [available[i], available[j]], initial = startingHand(hole);
    combos.push({ hole, initial, f: !uniform && view.board.length ? features(hole, view.board, evaluate) : null });
  }
  const pools = opponents.map(p => {
    const range = opponentRange(view, p.seat); let total = 0;
    const rows = combos.map(combo => ({ combo, cumulative: total += uniform ? 1 : comboWeight(combo, range, view.board.length, opponents.length > 2) }));
    return { rows, total };
  });
  let wins = 0, callWins = 0, headsUp = 0;
  for (let trial = 0; trial < samples; trial++) {
    const used = new Set(known), holes = [];
    for (const pool of pools) {
      let combo;
      for (let tries = 0; tries < 300; tries++) { combo = weightedPick(pool, rng); if (!combo.hole.some(c => used.has(c))) break; combo = null; }
      if (!combo) { const free = available.filter(c => !used.has(c)); const a = free.splice(Math.floor(rng() * free.length), 1)[0], b = free[Math.floor(rng() * free.length)]; combo = { hole: [a, b] }; }
      holes.push(combo.hole); combo.hole.forEach(c => used.add(c));
    }
    const runout = [...view.board], free = available.filter(c => !used.has(c));
    while (runout.length < 5) runout.push(free.splice(Math.floor(rng() * free.length), 1)[0]);
    const hero = evaluate([...view.hole, ...runout]).score;
    const scores = holes.map(h => evaluate([...h, ...runout]).score), best = Math.max(hero, ...scores);
    if (hero === best) wins += 1 / (1 + scores.filter(s => s === hero).length);
    if (layeredPot) for (const layer of layers) {
      const contest = layer.opponents.map(index => scores[index]);
      if (hero >= Math.max(-1, ...contest)) callWins += layer.amount / layeredPot / (1 + contest.filter(score => score === hero).length);
    }
    headsUp += scores.reduce((n, score) => n + (hero > score ? 1 : hero === score ? .5 : 0), 0) / scores.length;
  }
  return { equity: wins / samples, callEquity: layeredPot ? callWins / samples : wins / samples, headsUpEquity: headsUp / samples, samples };
}

export function chooseAction(view, evaluate, rng) {
  const { legal } = view, style = view.style || {}, risk = style.risk ?? .5, aggression = style.aggression ?? .5, loose = style.looseness ?? .5;
  const opponents = view.players.filter(p => p.seat !== view.seat && !p.folded), n = opponents.length;
  const hand = features(view.hole, view.board, evaluate), preflop = !view.board.length;
  const effective = Math.min(view.stack, Math.max(view.bigBlind, ...opponents.map(q => q.stack + Math.max(0, q.bet - view.bet))));
  const cost = Math.min(legal.toCall, view.stack), eligiblePot = Math.max(0, view.pot - view.players.reduce((sum, p) => sum + Math.max(0, p.total - view.total - cost), 0));
  const odds = cost / Math.max(1, eligiblePot + cost), beforeBet = Math.max(view.bigBlind, eligiblePot - cost), spr = effective / beforeBet;
  const { equity, callEquity, headsUpEquity } = calculateEquity(view, evaluate, rng, { samples: n <= 2 ? 110 : 64 });
  const streetActions = view.history.filter(h => h.street === view.street), raises = streetActions.filter(h => h.type === 'raise');
  const preRaises = view.history.filter(h => h.street === 'preflop' && h.type === 'raise'), wasAggressor = preRaises.at(-1)?.seat === view.seat;
  const postOrder = seat => (seat - view.button + 7) % 8;
  const inPosition = opponents.every(q => postOrder(q.seat) < postOrder(view.seat));
  const late = (view.seat - view.button + 8) % 8 === 0 || (view.seat - view.button + 8) % 8 >= 6 || n <= 2;
  const cheap = cost <= view.bigBlind * 2 && cost < effective * .15;
  let margin = .035 + (1 - loose) * .045 - risk * .025 + Math.max(0, n - 1) * .006;
  if (!preflop && view.board.length < 5 && !inPosition) margin += .015;
  if (cost >= view.bigBlind * 25 && spr > 2) margin += hand.category <= 1 ? .07 : .025;
  if (cheap) margin -= .025 + loose * .035;
  const perceived = callEquity + (rng() - .5) * (cost >= view.bigBlind * 20 ? .035 : .065);
  let shouldFold = cost > 0 && perceived < odds + margin;
  if (preflop && cost >= view.bigBlind * 50 && hand.pair && hand.high <= 10 && odds > .3) shouldFold = true;
  if (preflop && hand.pair && hand.high >= 13 || hand.sharedRoyal) shouldFold = false;
  if (cheap && loose > .75 && rng() < (loose - .7) * .13) shouldFold = false;

  const raiseTo = (desired, canCommit = false, bluff = false) => {
    if (!legal.canRaise) return null;
    const target = Math.min(legal.maxRaiseTo, Math.max(legal.minRaiseTo, Math.round(desired / 10) * 10)), paid = target - view.bet;
    const budget = canCommit ? effective : bluff ? Math.min(effective * .22, Math.max(view.bigBlind * 4, eligiblePot * 1.15)) : Math.min(effective * .45, Math.max(view.bigBlind * 12, eligiblePot * 2.5));
    if (paid > budget || !canCommit && paid >= effective * .85) return null;
    return { type: 'raise', amount: target };
  };
  const strongCommit = preflop ? hand.pair && hand.high >= 12 || effective <= view.bigBlind * 15 && hand.quality >= .65 : hand.ownMade && (hand.quality >= .86 || spr <= 1.5 && hand.quality >= .65);
  if (preflop) {
    const unopened = preRaises.length === 0;
    const limps = view.history.filter(h => h.street === 'preflop' && h.type === 'call').length;
    const openThreshold = .61 - loose * .11 - (late ? .075 : 0);
    if (unopened && hand.quality >= openThreshold && rng() < .78 + aggression * .2) {
      const raise = raiseTo(view.bigBlind * (2.5 + limps * .9 + aggression * .5), strongCommit); if (raise) return raise;
    }
    if (!unopened && hand.quality >= .72 && headsUpEquity >= .56 && rng() < .32 + aggression * .5) {
      const raise = raiseTo(view.currentBet * (2.7 + (inPosition ? 0 : .45)), strongCommit); if (raise) return raise;
    }
    if (unopened && late && n <= 3 && hand.quality > .38 && rng() < aggression * .22) {
      const raise = raiseTo(view.bigBlind * (2.7 + limps * .8), false, true); if (raise) return raise;
    }
  } else if (!cost) {
    const valueThreshold = n === 1 ? .57 : n === 2 ? .41 : n === 3 ? .32 : .25;
    const value = hand.ownMade && hand.quality >= .50 && equity > valueThreshold;
    const protection = value && hand.category === 1 && view.board.length < 5;
    const checkedTo = streetActions.filter(h => h.type === 'check' && h.seat !== view.seat).length >= Math.min(n, 2);
    const boardCredibility = Math.max(...view.board.map(rank)) >= 12 ? .10 : hand.wet ? -.10 : .04;
    const cbet = wasAggressor && view.board.length === 3 && n <= 3 && rng() < (.28 + aggression * .47 + boardCredibility) / Math.max(1, n * .65);
    const semiBluff = hand.draw >= .13 && n <= 3 && equity > .13 && rng() < .25 + aggression * .5;
    const probe = checkedTo && inPosition && n <= 3 && rng() < .16 + aggression * .42;
    const bluff = cbet || semiBluff || probe;
    if (value && rng() < .72 + aggression * .24 || bluff) {
      const fraction = value ? protection && hand.wet ? .72 : .48 + risk * .22 : semiBluff ? .6 : .45 + aggression * .2;
      const raise = raiseTo(view.bet + Math.max(view.bigBlind * 2, eligiblePot * fraction), strongCommit, !value); if (raise) return raise;
    }
  } else if (!shouldFold) {
    const valueRaise = hand.ownMade && hand.quality >= .7 && equity > (n === 1 ? .70 : .57) && rng() < .3 + aggression * .5;
    const semiRaise = hand.draw >= .2 && n <= 2 && cost < effective * .12 && raises.length <= 1 && rng() < aggression * .20;
    if (valueRaise || semiRaise) {
      const raise = raiseTo(view.currentBet + (eligiblePot + cost) * (.65 + risk * .25), strongCommit, !valueRaise); if (raise) return raise;
    }
  }
  if (shouldFold) return { type: 'fold' };
  return legal.canCheck ? { type: 'check' } : { type: 'call' };
}
