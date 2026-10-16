const SUITS = ['♠', '♥', '♦', '♣'];
const RANKS = { 11: 'J', 12: 'Q', 13: 'K', 14: 'A' };
const HAND_NAMES = ['高牌', '一对', '两对', '三条', '顺子', '同花', '葫芦', '四条', '同花顺'];

export const PROFILES = [
  { name: 'Ethan', style: '谨慎守成', risk: .18, aggression: .2, looseness: .25, color: '#84a9c0', description: '只爱好起手牌，怕大底池；偶尔会把好牌也打得太保守。' },
  { name: 'Blake', style: '好斗爱诈唬', risk: .85, aggression: .82, looseness: .74, color: '#df9079', description: '喜欢主动下注和施压，也会拿着空气开火。' },
  { name: 'Oliver', style: '紧手进攻', risk: .48, aggression: .65, looseness: .34, color: '#b9a0d6', description: '入池不多，有牌就敢下注；打法直接，偶尔太相信顶对。' },
  { name: 'Mason', style: '跟注爱好者', risk: .66, aggression: .16, looseness: .94, color: '#ddbd78', description: '什么牌都想看下一张，喜欢追听牌，不太会弃掉小对子。' },
  { name: 'Logan', style: '保守怕输', risk: .1, aggression: .12, looseness: .44, color: '#7bb9aa', description: '小钱愿意跟，大钱常退缩；错过了不少应该争取的底池。' },
  { name: 'Noah', style: '随性休闲', risk: .46, aggression: .4, looseness: .65, color: '#8ca5df', description: '打法比较随性，爱看翻牌；有时跟得松，有时又轻易放弃。' },
  { name: 'Ryder', style: '冒险玩家', risk: .97, aggression: .63, looseness: .88, color: '#d990b4', description: '迷恋同花连张与逆转，敢追牌、敢大注，容易高估自己的机会。' },
];

export function cardText(card) {
  if (!Number.isInteger(card) || card < 0 || card > 51) return '—';
  const r = card % 13 + 2;
  return `${RANKS[r] || r}${SUITS[Math.floor(card / 13)]}`;
}

function straightHigh(ranks) {
  const unique = [...new Set(ranks)].sort((a, b) => b - a);
  if (unique.includes(14)) unique.push(1);
  let run = 1;
  for (let i = 1; i < unique.length; i++) {
    run = unique[i - 1] - unique[i] === 1 ? run + 1 : 1;
    if (run >= 5) return unique[i] + 4;
  }
  return 0;
}

export function evaluate(cards) {
  if (!Array.isArray(cards) || cards.length > 7 || cards.some(c => !Number.isInteger(c) || c < 0 || c > 51) || new Set(cards).size !== cards.length) throw new Error('无效的扑克牌');
  const ranks = cards.map(c => c % 13 + 2).sort((a, b) => b - a);
  const counts = new Map();
  for (const r of ranks) counts.set(r, (counts.get(r) || 0) + 1);
  const groups = [...counts.keys()].sort((a, b) => counts.get(b) - counts.get(a) || b - a);
  const flush = SUITS.map((_, s) => cards.filter(c => Math.floor(c / 13) === s).map(c => c % 13 + 2).sort((a, b) => b - a)).find(a => a.length >= 5);
  const straightFlush = flush && straightHigh(flush);
  const four = groups.find(r => counts.get(r) === 4);
  const triples = groups.filter(r => counts.get(r) >= 3).sort((a, b) => b - a);
  const pairs = groups.filter(r => counts.get(r) >= 2).sort((a, b) => b - a);
  const straight = straightHigh(ranks);
  let category = 0, kickers = ranks.slice(0, 5);
  if (straightFlush) { category = 8; kickers = [straightFlush]; }
  else if (four) { category = 7; kickers = [four, ...ranks.filter(r => r !== four).slice(0, 1)]; }
  else if (triples.length && pairs.some(r => r !== triples[0])) { category = 6; kickers = [triples[0], pairs.find(r => r !== triples[0])]; }
  else if (flush) { category = 5; kickers = flush.slice(0, 5); }
  else if (straight) { category = 4; kickers = [straight]; }
  else if (triples.length) { category = 3; kickers = [triples[0], ...ranks.filter(r => r !== triples[0]).slice(0, 2)]; }
  else if (pairs.length >= 2) { category = 2; kickers = [pairs[0], pairs[1], ...ranks.filter(r => r !== pairs[0] && r !== pairs[1]).slice(0, 1)]; }
  else if (pairs.length) { category = 1; kickers = [pairs[0], ...ranks.filter(r => r !== pairs[0]).slice(0, 3)]; }
  const score = category * 15 ** 5 + kickers.reduce((v, r, i) => v + r * 15 ** (4 - i), 0);
  return { score, name: HAND_NAMES[category], category, kickers };
}

function random(g) {
  if (g._rng) return g._rng();
  g.rngState = (Math.imul(g.rngState, 1664525) + 1013904223) >>> 0;
  return g.rngState / 4294967296;
}

export function createGame(options = {}) {
  const g = {
    players: [{ name: '你', stack: 2000, profile: { name: 'Hero', style: '训练玩家', risk: .5, color: '#e9c982' } }, ...PROFILES.map(profile => ({ name: profile.name, stack: 2000, profile: { ...profile } }))],
    smallBlind: 10, bigBlind: 20, button: 0, smallBlindSeat: 1, bigBlindSeat: 2,
    actor: -1, street: 'complete', board: [], deck: [], pot: 0, currentBet: 0, minRaise: 20,
    handNo: 0, history: [], heroDecisions: [], result: null, notice: '',
    rngState: (options.seed ?? Date.now()) >>> 0,
  };
  for (const p of g.players) Object.assign(p, { hole: [], folded: false, allIn: false, bet: 0, total: 0, lastAction: '' });
  if (options.rng) Object.defineProperty(g, '_rng', { value: options.rng, configurable: true });
  return g;
}

function log(g, seat, type, amount = 0, extra = {}) {
  g.history.push({ seat, name: seat >= 0 ? g.players[seat].name : '', street: g.street, type, amount, pot: g.pot, board: [...g.board], ...extra });
}

function pay(g, seat, amount) {
  const p = g.players[seat];
  const paid = Math.min(p.stack, amount);
  p.stack -= paid; p.bet += paid; p.total += paid; g.pot += paid;
  p.allIn = p.stack === 0;
  return paid;
}

const activeSeats = g => g.players.flatMap((p, i) => p.folded ? [] : [i]);
const actingSeats = g => g.players.flatMap((p, i) => p.folded || p.allIn ? [] : [i]);
const nextFrom = (after, seats, n = 8) => {
  for (let j = 1; j <= n; j++) if (seats.includes((after + j) % n)) return (after + j) % n;
  return -1;
};

export function startHand(g) {
  if (g.handNo && g.street !== 'complete') throw new Error('请先完成本局');
  const rebuys = [];
  for (const p of g.players) {
    if (p.stack <= 0) { p.stack = 2000; rebuys.push(p.name); }
    Object.assign(p, { hole: [], folded: false, allIn: false, bet: 0, total: 0, lastAction: '' });
  }
  if (g.handNo) g.button = (g.button + 1) % g.players.length;
  g.handNo++;
  Object.assign(g, { street: 'preflop', board: [], deck: Array.from({ length: 52 }, (_, i) => i), pot: 0, currentBet: g.bigBlind, minRaise: g.bigBlind, history: [], heroDecisions: [], result: null, startingStacks: g.players.map(p => p.stack), actedAt: Array(8).fill(null), notice: rebuys.length ? `${rebuys.join('、')} 补充至 2,000 训练筹码。` : '' });
  for (let i = 51; i > 0; i--) { const j = Math.floor(random(g) * (i + 1)); [g.deck[i], g.deck[j]] = [g.deck[j], g.deck[i]]; }
  for (let round = 0; round < 2; round++) for (let j = 1; j <= 8; j++) g.players[(g.button + j) % 8].hole.push(g.deck.pop());
  g.smallBlindSeat = (g.button + 1) % 8;
  g.bigBlindSeat = (g.button + 2) % 8;
  for (const [seat, amount, label] of [[g.smallBlindSeat, g.smallBlind, '小盲'], [g.bigBlindSeat, g.bigBlind, '大盲']]) {
    const paid = pay(g, seat, amount); g.players[seat].lastAction = label;
    log(g, seat, 'blind', paid, { label, allIn: g.players[seat].allIn });
  }
  g.pending = actingSeats(g);
  g.actor = nextFrom(g.bigBlindSeat, g.pending);
  progress(g, g.bigBlindSeat);
  return g;
}

export function legalActions(g) {
  const p = g.players[g.actor];
  if (!p || g.street === 'complete') return { toCall: 0, canCheck: false, canFold: false, canRaise: false, minRaiseTo: 0, maxRaiseTo: 0 };
  const toCall = Math.max(0, g.currentBet - p.bet), maxRaiseTo = p.bet + p.stack;
  const fullMin = g.currentBet < g.bigBlind ? g.bigBlind : g.currentBet + g.minRaise;
  const last = g.actedAt[g.actor];
  const reopened = last === null || g.currentBet - last >= g.minRaise || (last === 0 && g.currentBet < g.bigBlind);
  const opponentCanBet = g.players.some((q, i) => i !== g.actor && !q.folded && !q.allIn);
  return { toCall, canCheck: toCall === 0, canFold: true, canRaise: maxRaiseTo > g.currentBet && reopened && opponentCanBet, minRaiseTo: Math.min(fullMin, maxRaiseTo), maxRaiseTo };
}

function decisionSnapshot(g, legal) {
  const p = g.players[0];
  return { street: g.street, board: [...g.board], hole: [...p.hole], pot: g.pot, toCall: legal.toCall, currentBet: g.currentBet, heroBet: p.bet, heroStack: p.stack, minRaiseTo: legal.minRaiseTo, maxRaiseTo: legal.maxRaiseTo, canRaise: legal.canRaise, activePlayers: activeSeats(g).length, opponents: g.players.slice(1).map((q, j) => ({ seat: j + 1, name: q.name, stack: q.stack, bet: q.bet, total: q.total, folded: q.folded, allIn: q.allIn, profile: { ...q.profile } })), actionIndex: g.history.length, button: g.button, heroPosition: (8 - g.button) % 8 };
}

export function act(g, type, amount) {
  if (g.street === 'complete' || g.actor < 0) throw new Error('本局已经结束');
  const seat = g.actor, p = g.players[seat], legal = legalActions(g);
  if (!['fold', 'check', 'call', 'raise'].includes(type)) throw new Error('无效行动');
  if (type === 'check' && !legal.canCheck) throw new Error('当前需要跟注，不能过牌');
  if (type === 'call' && legal.toCall === 0) type = 'check';
  if (type === 'raise' && (!legal.canRaise || !Number.isSafeInteger(amount) || amount < legal.minRaiseTo || amount > legal.maxRaiseTo)) throw new Error(`加注总额必须在 ${legal.minRaiseTo} 到 ${legal.maxRaiseTo} 之间`);
  const snapshot = seat === 0 ? decisionSnapshot(g, legal) : null;
  let contributed = 0;
  g.pending = g.pending.filter(i => i !== seat);
  if (type === 'fold') { p.folded = true; p.lastAction = '弃牌'; }
  else if (type === 'check') { p.lastAction = '过牌'; g.actedAt[seat] = g.currentBet; }
  else if (type === 'call') {
    contributed = pay(g, seat, legal.toCall); p.lastAction = p.allIn ? `全下 ${contributed}` : `跟注 ${contributed}`;
    g.actedAt[seat] = g.currentBet;
  } else {
    const previousBet = g.currentBet, increment = amount - previousBet;
    contributed = pay(g, seat, amount - p.bet);
    const fullRaise = previousBet < g.bigBlind ? amount >= g.bigBlind : increment >= g.minRaise;
    if (fullRaise) g.minRaise = previousBet < g.bigBlind ? amount : increment;
    g.currentBet = amount; g.actedAt[seat] = amount;
    const others = actingSeats(g).filter(i => i !== seat);
    g.pending = fullRaise ? others : [...new Set([...g.pending, ...others.filter(i => g.players[i].bet < amount)])];
    p.lastAction = p.allIn ? `全下至 ${amount}` : `${previousBet ? '加注至' : '下注'} ${amount}`;
  }
  log(g, seat, type, contributed, { toCall: legal.toCall, allIn: p.allIn, ...(type === 'raise' ? { raiseTo: amount } : {}) });
  if (snapshot) g.heroDecisions.push({ ...snapshot, action: type, amount: type === 'raise' ? amount : contributed, contributed, ...(type === 'raise' ? { raiseTo: amount } : {}) });
  progress(g, seat);
  return g;
}

function dealStreet(g) {
  g.deck.pop();
  if (g.street === 'preflop') { g.street = 'flop'; g.board.push(g.deck.pop(), g.deck.pop(), g.deck.pop()); }
  else if (g.street === 'flop') { g.street = 'turn'; g.board.push(g.deck.pop()); }
  else { g.street = 'river'; g.board.push(g.deck.pop()); }
  for (const p of g.players) { p.bet = 0; if (!p.folded && !p.allIn) p.lastAction = ''; }
  g.currentBet = 0; g.minRaise = g.bigBlind; g.actedAt = Array(8).fill(null);
  log(g, -1, 'street');
}

function progress(g, after) {
  const live = activeSeats(g);
  if (live.length === 1) { finish(g, false); return; }
  g.pending = g.pending.filter(i => !g.players[i].folded && !g.players[i].allIn);
  const able = actingSeats(g);
  if (able.length <= 1 && (!able.length || g.players[able[0]].bet >= g.currentBet)) {
    while (g.street !== 'river') dealStreet(g);
    finish(g, true); return;
  }
  if (g.pending.length) { g.actor = nextFrom(after, g.pending); return; }
  if (g.street === 'river') { finish(g, true); return; }
  dealStreet(g);
  g.pending = actingSeats(g);
  g.actor = nextFrom(g.button, g.pending);
}

function refundUncalled(g) {
  const ranked = g.players.map((p, seat) => ({ seat, total: p.total })).sort((a, b) => b.total - a.total);
  if (ranked[0].total > ranked[1].total && !g.players[ranked[0].seat].folded) {
    const seat = ranked[0].seat, refund = ranked[0].total - ranked[1].total, p = g.players[seat];
    p.stack += refund; p.total -= refund; p.bet = Math.max(0, p.bet - refund); g.pot -= refund;
    log(g, seat, 'refund', refund);
  }
}

function finish(g, showdown) {
  refundUncalled(g);
  const totalPot = g.pot, active = activeSeats(g), pots = [], winnings = new Map();
  const evaluations = active.map(seat => ({ seat, ...evaluate([...g.players[seat].hole, ...g.board]) }));
  if (!showdown) {
    pots.push({ amount: totalPot, eligible: active, winners: active });
    winnings.set(active[0], totalPot);
  } else {
    const levels = [...new Set(g.players.map(p => p.total).filter(n => n > 0))].sort((a, b) => a - b);
    let previous = 0;
    for (const level of levels) {
      const contributors = g.players.flatMap((p, i) => p.total >= level ? [i] : []);
      const amount = (level - previous) * contributors.length;
      const eligible = contributors.filter(i => !g.players[i].folded);
      const best = Math.max(...evaluations.filter(e => eligible.includes(e.seat)).map(e => e.score));
      const winners = evaluations.filter(e => eligible.includes(e.seat) && e.score === best).map(e => e.seat);
      const ordered = [...winners].sort((a, b) => ((a - g.button + 7) % 8) - ((b - g.button + 7) % 8));
      const share = Math.floor(amount / ordered.length), remainder = amount % ordered.length;
      ordered.forEach((seat, i) => winnings.set(seat, (winnings.get(seat) || 0) + share + (i < remainder ? 1 : 0)));
      pots.push({ amount, eligible, winners }); previous = level;
    }
  }
  const winners = [...winnings].map(([seat, amount]) => ({ seat, name: g.players[seat].name, amount }));
  for (const winner of winners) { g.players[winner.seat].stack += winner.amount; log(g, winner.seat, 'payout', winner.amount); }
  g.pot = 0;
  const heroNet = g.players[0].stack - g.startingStacks[0];
  const summary = winners.map(w => `${w.name} 赢得 ${w.amount}`).join('；') + `。你本局${heroNet >= 0 ? '净赢' : '净输'} ${Math.abs(heroNet)} 筹码。`;
  g.result = { winners, heroNet, summary, pots, showdown, totalPot, evaluations, heroFinalStack: g.players[0].stack, startingStacks: [...g.startingStacks] };
  g.street = 'complete'; g.actor = -1; g.pending = [];
}

function recreationalStrength(g, p) {
  const ranks = p.hole.map(c => c % 13 + 2).sort((a, b) => b - a);
  const suited = Math.floor(p.hole[0] / 13) === Math.floor(p.hole[1] / 13);
  if (!g.board.length) {
    const pair = ranks[0] === ranks[1];
    let strength = pair ? [.40, .43, .46, .49, .53, .57, .62, .68, .75, .81, .88, .95, .99][ranks[0] - 2] : .18 + ranks[0] * .023 + ranks[1] * .012 + (suited ? .055 : 0) + (ranks[0] - ranks[1] <= 2 ? .025 : 0);
    if (!pair && ranks[0] === 14 && ranks[1] === 13) strength = suited ? .86 : .83;
    return { strength, category: pair ? 1 : 0, pair, high: ranks[0], premium: pair && ranks[0] >= 13, ownMade: pair || strength >= .62 };
  }
  const hand = evaluate([...p.hole, ...g.board]), boardHand = evaluate(g.board);
  const boardRanks = g.board.map(c => c % 13 + 2), top = Math.max(...boardRanks);
  const pairedRank = hand.kickers[0], overcards = new Set(boardRanks.filter(r => r > pairedRank)).size;
  const pocketPair = ranks[0] === ranks[1], ownPair = ranks.includes(pairedRank);
  let strength = [.16 + ranks[0] / 150, .3, .78, .9, .89, .92, .97, .995, 1][hand.category];
  let ownMade = true;
  if (hand.category === 1) {
    ownMade = ownPair;
    if (!ownPair) strength = .14 + ranks[0] / 160;
    else if (pocketPair) strength = pairedRank > top ? .72 + Math.min(.06, (pairedRank - top) / 80) : .47 - overcards * .075;
    else if (pairedRank === top) strength = .59 + (ranks.find(r => r !== pairedRank) || 2) / 85;
    else strength = .45 - overcards * .045 + (ranks.find(r => r !== pairedRank) || 2) / 180;
  } else if (hand.category === 2) {
    const ownPairs = hand.kickers.slice(0, 2).filter(r => ranks.includes(r)).length;
    ownMade = ownPairs > 0;
    strength = !ownMade ? .22 : pocketPair && ownPairs === 1 ? .57 - overcards * .025 : .8;
  } else if (hand.category === 3) {
    ownMade = ownPair;
    strength = !ownMade ? .2 + ranks[0] / 180 : pocketPair ? .93 : .82 + (hand.kickers[1] || 2) / 180;
  }
  if (g.board.length === 5 && hand.score === boardHand.score) { strength = .22; ownMade = false; }
  const suitCounts = SUITS.map((_, s) => g.board.filter(c => Math.floor(c / 13) === s).length);
  const boardFlush = Math.max(...suitCounts);
  const boardUnique = [...new Set(boardRanks)]; if (boardUnique.includes(14)) boardUnique.push(1);
  const straightTexture = Math.max(...Array.from({ length: 10 }, (_, i) => boardUnique.filter(r => r >= i + 1 && r <= i + 5).length));
  if (hand.category < 5) strength -= boardFlush >= 4 ? .19 : boardFlush === 3 ? .045 : 0;
  if (hand.category < 4) strength -= straightTexture >= 4 ? .14 : straightTexture === 3 ? .025 : 0;
  if (g.board.length < 5) {
    const cards = [...p.hole, ...g.board];
    if (hand.category < 5 && SUITS.some((_, s) => cards.filter(c => Math.floor(c / 13) === s).length === 4 && p.hole.some(c => Math.floor(c / 13) === s))) strength += g.board.length === 3 ? .14 : .09;
    const unique = [...new Set(cards.map(c => c % 13 + 2))]; if (unique.includes(14)) unique.push(1);
    if (hand.category < 4 && Array.from({ length: 10 }, (_, i) => i + 1).some(lo => unique.filter(r => r >= lo && r <= lo + 4).length === 4 && ranks.some(r => r >= lo && r <= lo + 4 && !boardRanks.includes(r)))) strength += g.board.length === 3 ? .08 : .05;
  }
  return { strength: Math.max(.05, Math.min(.995, strength)), category: hand.category, ownMade, pair: pocketPair, high: ranks[0], premium: (hand.category >= 6 && ownMade) || (boardHand.category === 8 && boardHand.kickers[0] === 14) };
}

export function botAction(g) {
  const p = g.players[g.actor], legal = legalActions(g);
  if (!p || g.street === 'complete') return null;
  const profile = typeof p.profile === 'object' ? p.profile : PROFILES[g.actor - 1] || {};
  const risk = profile.risk ?? .5, looseness = profile.looseness ?? .5, aggression = profile.aggression ?? .4;
  const opponents = g.players.filter((q, i) => i !== g.actor && !q.folded);
  const effective = Math.min(p.stack, Math.max(g.bigBlind, ...opponents.map(q => q.stack + Math.max(0, q.bet - p.bet))));
  const cost = Math.min(legal.toCall, p.stack), costBB = cost / g.bigBlind, effectiveBB = effective / g.bigBlind;
  // Uncovered side-pot chips are not a discount on the price of a short stack's call.
  const eligiblePot = Math.max(0, g.pot - g.players.reduce((n, q) => n + Math.max(0, q.total - p.total - cost), 0));
  const odds = cost / Math.max(1, eligiblePot + cost), beforeBet = Math.max(g.bigBlind, eligiblePot - cost);
  const betRatio = cost / beforeBet, spr = effective / beforeBet, fraction = cost / Math.max(1, effective);
  const raises = g.history.filter(h => h.street === g.street && h.type === 'raise').length;
  const preflop = g.board.length === 0, hand = recreationalStrength(g, p);
  const expensive = costBB >= 20 || (fraction >= .4 && spr > 2);
  const style = (looseness - .5) * .10 + (risk - .5) * .055;
  const strength = hand.strength + style + (random(g) - .5) * (expensive ? .06 : .12);
  let required = preflop ? .30 + odds * .43 : .23 + odds * .50;
  if (preflop) {
    let sizeRequirement = costBB >= 60 ? .86 : costBB >= 35 ? .83 : costBB >= 20 ? .73 : costBB >= 10 ? .60 : costBB >= 5 ? .50 : 0;
    if (spr <= 1 && odds <= .23) sizeRequirement = Math.min(sizeRequirement, .30 + odds * .7);
    required = Math.max(required, sizeRequirement) + Math.max(0, raises - 1) * .035;
  } else {
    required += Math.min(.22, Math.max(0, betRatio - .7) * .065);
    if (effectiveBB >= 25 && fraction >= .35 && spr > 2) required += .08 + .10 * Math.min(1, costBB / 50);
    if (hand.category <= 1 && fraction >= .6 && effectiveBB >= 35 && spr > 2.5) required += .08;
    required += Math.max(0, raises - 1) * .025;
  }
  required += Math.min(.12, Math.max(0, opponents.length - 1) * (hand.category >= 3 ? .008 : .022));
  const cheapMistake = !expensive && costBB <= 3 && random(g) < looseness * .045;
  if (cost && !hand.premium && strength < required && !cheapMistake) return { type: 'fold' };
  const bluff = opponents.length <= 2 && raises <= 1 && cost <= effective * .1 && random(g) < aggression * .045;
  const valueRaise = hand.ownMade && strength > .70 - aggression * .04 && random(g) < aggression * .52;
  if (legal.canRaise && (bluff || valueRaise)) {
    const shortValue = preflop && effectiveBB <= 12 && hand.strength >= .64;
    const canCommit = preflop ? hand.premium || shortValue : hand.ownMade && (hand.strength >= .86 || (spr <= 1.5 && hand.strength >= .65));
    let budget = canCommit ? effective : preflop ? Math.min(effective * .28, g.bigBlind * (hand.strength >= .8 ? 25 : hand.strength >= .65 ? 12 : 6)) : Math.min(effective * .32, eligiblePot * 1.5);
    if (bluff && !valueRaise) budget = Math.min(effective * .12, Math.max(g.bigBlind * 3, eligiblePot * .65));
    const desired = shortValue ? p.bet + effective : preflop ? Math.max(g.bigBlind * (2.5 + risk), g.currentBet * (2.3 + risk * .4)) : g.currentBet + (eligiblePot + cost) * (.38 + risk * .3);
    const target = Math.min(legal.maxRaiseTo, Math.max(legal.minRaiseTo, Math.round(desired / 10) * 10));
    const paid = target - p.bet;
    if (paid <= budget && (canCommit || paid < effective * .8)) return { type: 'raise', amount: target };
  }
  return legal.canCheck ? { type: 'check' } : { type: 'call' };
}
