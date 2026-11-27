import { evaluate, cardText, HAND_NAMES } from './cards.mjs';
import { DRAW_NAMES, STREET_NAMES } from './terms.mjs';
import DATABASE from './probability-data.mjs';
export const PROBABILITY_SOURCE = DATABASE.metadata;

const rank = c => c % 13 + 2, suit = c => Math.floor(c / 13);
const windows = Array.from({ length: 10 }, (_, start) => Array.from({ length: 5 }, (_, i) => start + i + 1));
const deck = Array.from({ length: 52 }, (_, i) => i);
export { HAND_NAMES };
/** Labels for rangeComposition().currentCategories: category 3 counts sets as well as trips. */
export const CATEGORY_LABELS = HAND_NAMES.map((name, i) => i === 3 ? `${name} / Set` : name);
export const RANGE_EXAMPLES = {
  random: { label: '均匀随机手牌', range: '*', note: '所有合法组合等权；不是已经 bet 的对手的真实范围。' },
  early: { label: 'UTG 紧 open 示例', range: '77+,ATs+,KQs,AQo+', note: '八人桌前位、约 100BB 的偏紧教学范围；不是 GTO 表，也不是机器人隐藏配置。' },
  utg1: { label: 'UTG+1 open 示例', range: '66+,A9s+,KJs+,QJs,AJo+,KQo', note: '约 100BB、无人率先入池的教学假设；具体范围随桌况改变。' },
  lj: { label: 'LJ open 示例', range: '55+,A5s+,KTs+,QTs+,JTs,T9s,ATo+,KJo+,QJo', note: '约 100BB、无人率先入池的教学假设，未优化抽水与对手回应。' },
  hj: { label: 'HJ open 示例', range: '44+,A2s+,K9s+,Q9s+,J9s+,T9s,98s,87s,A9o+,KTo+,QTo+,JTo', note: '约 100BB、中后位较宽的 open 例子；面对前位 raise 应重新定义范围。' },
  co: { label: 'CO open 示例', range: '33+,A2s+,K7s+,Q8s+,J8s+,T8s+,98s,87s,76s,65s,A8o+,KTo+,QTo+,JTo', note: '约 100BB、无人入池到 Cutoff 的教学假设，不是任何桌况通用选牌表。' },
  late: { label: 'BTN open 示例', range: '22+,A2s+,K5s+,Q8s+,J8s+,T8s+,98s,87s,76s,65s,A7o+,KTo+,QTo+,JTo', note: '无人入池到 Button 的较宽教学范围；面对 raise 需重新收紧。' },
  sb: { label: 'SB 首次入池示例', range: '22+,A2s+,K2s+,Q5s+,J7s+,T7s+,97s,87s,76s,65s,54s,A2o+,K7o+,Q9o+,J9o+,T9o', note: '前面全 fold、只面对 Big Blind 的示例；postflop 无位置，是否 raise 或 limp 需要另判断。' },
  bb: { label: 'BB 对 BTN 小 open 防守示例', range: '22+,A2s+,K2s+,Q5s+,J7s+,T7s+,97s,87s,76s,65s,54s,A2o+,K9o+,Q9o+,J9o+,T9o', note: '这是面对 Button 小 open 的继续范围教学例子，包含可能 3-bet 的牌，不是 Big Blind 首次 open 或纯 call 表；价格变大会收紧。' },
  threeBet: { label: '紧 3-bet 示例', range: 'TT+,AQs+,AKo', note: '刻意偏紧的 3-bet 示例；真实 3-bet 也可能包含 A5s 等 bluff 组合。' },
};
export function validateCards(hole, board = []) {
  const all = [...hole, ...board];
  if (hole.length !== 2 || board.length > 5 || all.some(c => !Number.isInteger(c) || c < 0 || c > 51) || new Set(all).size !== all.length) throw new RangeError('需要两张不重复的手牌，以及最多五张有效公共牌。');
}

export function parseCards(text) {
  const input = String(text).replace(/10/g, 'T').replace(/[\s,，/]/g, '').toUpperCase();
  const tokens = [...input.matchAll(/([2-9TJQKA])([SHDC♠♥♦♣])/g)];
  if (tokens.map(m => m[0]).join('') !== input) throw new RangeError('牌面格式如 A♠5♠ 或 As5s；公共牌可留空。');
  const cards = tokens.map(([, r, s]) => 'SHDC'.indexOf(({ '♠': 'S', '♥': 'H', '♦': 'D', '♣': 'C' })[s] || s) * 13 + '23456789TJQKA'.indexOf(r));
  if (new Set(cards).size !== cards.length) throw new RangeError('牌面不能重复。');
  return cards;
}

export function expandRange(expression, known = []) {
  const blocked = new Set(known), rows = new Map();
  const add = (a, b) => { if (a !== b && !blocked.has(a) && !blocked.has(b)) { const pair = [a, b].sort((x, y) => x - y); rows.set(pair.join('-'), pair); } };
  const text = String(expression).trim();
  if (['*', '随机', 'random'].includes(text.toLowerCase())) {
    for (let a = 0; a < 52; a++) for (let b = a + 1; b < 52; b++) add(a, b);
  } else {
    const tokens = text.replace(/10/g, 'T').split(/[,，\s]+/).filter(Boolean);
    if (!tokens.length || tokens.length > 169) throw new RangeError('请填写范围，例如 TT+,A5s,AKo；也可填具体牌 AsKd。');
    for (const token of tokens) {
      const match = token.toUpperCase().match(/^([2-9TJQKA])([2-9TJQKA])([SO]?)(\+?)$/);
      if (!match) { const exact = parseCards(token); if (exact.length !== 2) throw new RangeError('具体对手手牌需要两张。'); add(...exact); continue; }
      let a = '23456789TJQKA'.indexOf(match[1]), b = '23456789TJQKA'.indexOf(match[2]);
      if (a < b) [a, b] = [b, a];
      const pairs = a === b;
      if (pairs && match[3]) throw new RangeError('pocket pair 不使用 s 或 o 后缀。');
      const classes = match[4] ? pairs ? Array.from({ length: 13 - a }, (_, i) => [a + i, a + i]) : Array.from({ length: a - b }, (_, i) => [a, b + i]) : [[a, b]];
      for (const [hi, lo] of classes) for (let s = 0; s < 4; s++) for (let t = 0; t < 4; t++) {
        if (hi === lo && s >= t || match[3] === 'S' && s !== t || match[3] === 'O' && s === t) continue;
        add(s * 13 + hi, t * 13 + lo);
      }
    }
  }
  if (!rows.size) throw new RangeError('扣除已知牌后，该范围没有可用组合。');
  return [...rows.values()];
}

function straightPresent(cards, hole, board) {
  const present = new Set(cards.map(rank)), own = new Set(hole.map(rank).filter(r => !board.some(c => rank(c) === r)));
  if (present.has(14)) present.add(1);
  if (own.has(14)) own.add(1);
  return windows.some(w => w.every(r => present.has(r)) && w.some(r => own.has(r)));
}

export function drawInfo(hole, board, includeBackdoors = true) {
  validateCards(hole, board);
  const note = '成牌不保证获胜；未按未知对手阻断、反超和未来付费调整。两张概率仅适用于能看到 turn 及 river。';
  if (![3, 4].includes(board.length)) return { draws: [], backdoors: [], outs: 0, note, oneCardProbability: null, twoCardProbability: null };
  const known = [...hole, ...board], knownSet = new Set(known), available = deck.filter(c => !knownSet.has(c)), unseen = available.length;
  const probabilities = n => drawProbabilities(n, board.length === 3 ? 'flop' : 'turn');
  const draws = [], drawCards = new Set(), backdoors = [];
  for (let s = 0; s < 4; s++) {
    const count = known.filter(c => suit(c) === s).length;
    if (!hole.some(c => suit(c) === s)) continue;
    if (count === 4) {
      const cards = available.filter(c => suit(c) === s); cards.forEach(c => drawCards.add(c));
      draws.push({ type: 'flush', label: DRAW_NAMES.flush, outs: cards.length, cards: cards.map(cardText), ...probabilities(cards.length), description: `${cards.length} 张 flush outs` });
    } else if (includeBackdoors && board.length === 3 && count === 3) {
      const n = available.filter(c => suit(c) === s).length;
      backdoors.push({ type: 'backdoorFlush', label: DRAW_NAMES.backdoorFlush, twoCardProbability: n * (n - 1) / (unseen * (unseen - 1)), note: 'turn、river 必须连续出现该花色；只有一张未来牌时无法完成。' });
    }
  }
  const present = new Set(known.map(rank)), boardRanks = new Set(board.map(rank)), own = new Set(hole.map(rank).filter(r => !boardRanks.has(r)));
  if (present.has(14)) present.add(1);
  if (own.has(14)) own.add(1);
  if (!windows.some(w => w.every(r => present.has(r)))) {
    const completing = windows.map(sequence => ({ sequence, missing: sequence.filter(r => !present.has(r)) })).filter(({ sequence, missing }) => missing.length === 1 && sequence.some(r => own.has(r)));
    const missingRanks = [...new Set(completing.map(({ missing }) => missing[0] === 1 ? 14 : missing[0]))];
    if (missingRanks.length) {
      const cards = available.filter(c => missingRanks.includes(rank(c))); cards.forEach(c => drawCards.add(c));
      const openEnded = completing.some(a => a.sequence[0] === a.missing[0] && completing.some(b => b.sequence[4] === b.missing[0] && b.missing[0] === a.missing[0] + 5));
      const gutshot = completing.some(d => d.sequence.indexOf(d.missing[0]) > 0 && d.sequence.indexOf(d.missing[0]) < 4);
      const type = openEnded ? 'openEnded' : missingRanks.length > 1 ? 'doubleGutshot' : gutshot ? 'gutshot' : 'singleEnded';
      const label = openEnded ? DRAW_NAMES.oesd : missingRanks.length > 1 ? DRAW_NAMES.doubleGutshot : gutshot ? DRAW_NAMES.gutshot : 'One-ended straight draw';
      draws.push({ type, label, outs: cards.length, cards: cards.map(cardText), ...probabilities(cards.length), description: `${cards.length} 张 straight outs` });
    } else if (includeBackdoors && board.length === 3 && windows.some(w => w.filter(r => !present.has(r)).length === 2 && w.some(r => own.has(r)))) {
      let hits = 0;
      for (let a = 0; a < available.length; a++) for (let b = a + 1; b < available.length; b++) if (straightPresent([...known, available[a], available[b]], hole, board)) hits++;
      backdoors.push({ type: 'backdoorStraight', label: DRAW_NAMES.backdoorStraight, twoCardProbability: hits / (unseen * (unseen - 1) / 2), note: '枚举两张未来牌，必须两张共同帮助成 straight；不与直接 draw 的概率相加。' });
    }
  }
  let redraw = null;
  if (includeBackdoors && [2, 3].includes(evaluate(known).category)) {
    const cards = available.filter(c => evaluate([...known, c]).category >= 6);
    redraw = { label: DRAW_NAMES.redraw, cards: cards.map(cardText), outs: cards.length, oneCardProbability: cards.length / unseen, note: '仅下一张升级牌型，可能含共享成牌；不是赢牌或反超概率。' };
  }
  return { draws, backdoors, redraw, outs: drawCards.size, cards: [...drawCards].map(cardText), ...probabilities(drawCards.size), note };
}

export function betMath(pot, bet, equity = 0, foldRate = 0) {
  if (![pot, bet, equity, foldRate].every(Number.isFinite) || pot <= 0 || bet < 0 || equity < 0 || equity > 1 || foldRate < 0 || foldRate > 1) throw new RangeError('pot 须大于 0，bet 非负，概率须在 0 至 100% 之间。');
  const calledEV = equity * (pot + 2 * bet) - bet;
  return { callerThreshold: bet / (pot + 2 * bet), pureBluffFoldThreshold: bet / (pot + bet), calledEV,
    ev: foldRate * pot + (1 - foldRate) * calledEV,
    breakEvenFoldRate: calledEV >= 0 ? 0 : -calledEV / (pot - calledEV),
    note: '单挑、双方可全额匹配、忽略抽水，bet 后直接 showdown 的简化模型；EV 为正不代表优于 check，check 也可能保留 equity。实际 postflop 仍有未来 bet 及 raise，不据此选定最优尺度。' };
}

export function drawPrice(pot, outs, unseen = 46, cardsToCome = 1) {
  if (!Number.isFinite(pot) || pot <= 0 || !Number.isInteger(outs) || outs < 0 || outs > unseen || !Number.isInteger(unseen) || unseen < 2 || ![1, 2].includes(cardsToCome)) throw new RangeError('draw 价格参数无效。');
  const probability = cardsToCome === 1 ? outs / unseen : 1 - (unseen - outs) * (unseen - outs - 1) / (unseen * (unseen - 1));
  return { probability, breakEvenBet: probability < .5 ? probability * pot / (1 - 2 * probability) : null,
    note: '仅把这些 outs 视为全部且干净的赢牌张数；一张模型不计隐含赔率，两张模型要求当前投入即可看完两张。' };
}

export function handClass(hole) {
  validateCards(hole);
  const [a, b] = [...hole].sort((x, y) => rank(y) - rank(x));
  return '23456789TJQKA'[a % 13] + '23456789TJQKA'[b % 13] + (rank(a) === rank(b) ? '' : suit(a) === suit(b) ? 's' : 'o');
}

export function lookupMatchup(hero, villain = '*') {
  const own = Array.isArray(hero) ? handClass(hero) : String(hero);
  const i = DATABASE.classes.indexOf(own.toLowerCase());
  if (i < 0) throw new RangeError('起手牌类别不在本地题库。');
  if (villain === '*') return { hero: own, villain: '*', equity: DATABASE.ranking.find(r => r.class.toLowerCase() === own.toLowerCase()).equityVsRandom, method: 'localLookup', note: PROBABILITY_SOURCE.note };
  const j = DATABASE.classes.indexOf(String(villain).toLowerCase());
  if (j < 0) throw new RangeError('对手起手牌类别不在本地题库。');
  const [win, tie, loss] = DATABASE.matrix[i][j];
  return { hero: own, villain, win, tie, loss, equity: win + tie / 2, method: 'localLookup', note: PROBABILITY_SOURCE.note };
}

export function drawProbabilities(outs, street) {
  if (!Number.isInteger(outs) || outs < 0 || outs > 20 || !['flop', 'turn'].includes(street)) throw new RangeError('draw 查表参数无效。');
  const row = DATABASE.outs.find(r => r.street === street && r.outs === outs);
  return { oneCardProbability: row?.hit_next_card || 0, twoCardProbability: street === 'flop' ? row?.hit_by_river || 0 : null, method: 'localLookup' };
}

export function preflopReferences(hole) {
  const own = handClass(hole), hi = rank(hole[0]) > rank(hole[1]) ? rank(hole[0]) : rank(hole[1]);
  const low = Math.min(...hole.map(rank)), faces = '23456789TJQKA';
  const pair = hi === low;
  const opposing = pair ? [hi >= 12 ? 'AKs' : 'AKo', hi < 14 ? faces[hi - 1].repeat(2) : 'KK', hi > 2 ? faces[hi - 3].repeat(2) : '76s']
    : [hi === 14 && low < 13 ? 'AKo' : 'AA', hi < 13 ? 'AKo' : 'QQ', '77'];
  return [lookupMatchup(own), ...[...new Set(opposing)].filter(v => v !== own).map(v => lookupMatchup(own, v))];
}

// These are explicit teaching assumptions, never estimates of the bots' hidden hands.
export function rangeComposition(hole, board, expression) {
  validateCards(hole, board);
  const combos = expandRange(expression, [...hole, ...board]), categories = Array(9).fill(0);
  const relative = { ahead: 0, tied: 0, behind: 0 }, examples = { ahead: [], behind: [], draws: [] };
  const heroNow = board.length >= 3 ? evaluate([...hole, ...board]) : null;
  let equity = 0;
  for (const combo of combos) {
    if (!board.length) { equity += lookupMatchup(hole, handClass(combo)).equity; continue; }
    if (!heroNow) continue;
    const other = evaluate([...combo, ...board]); categories[other.category]++;
    const group = other.score > heroNow.score ? 'ahead' : other.score === heroNow.score ? 'tied' : 'behind';
    relative[group]++;
    // Only list candidates; no assumption that they will call or fold.
    if (examples[group] && examples[group].length < 3 && (group === 'ahead' || other.category > 0)) examples[group].push(combo.map(cardText).join(' '));
    if (board.length < 5 && examples.draws.length < 3 && drawInfo(combo, board, false).outs) examples.draws.push(combo.map(cardText).join(' '));
  }
  return { range: expression, combos: combos.length, method: board.length ? 'exactCurrentCombinations' : 'weightedLocalLookup',
    equity: board.length ? null : equity / combos.length,
    currentCategories: heroNow ? categories.map(n => n / combos.length) : null,
    relative: heroNow ? Object.fromEntries(Object.entries(relative).map(([k, n]) => [k, n / combos.length])) : null, examples,
    assumption: '不是对手的真实范围：所设范围中合法组合等权，扣除自己的手牌和当时公共牌，未按 betting line 加权。preflop equity 使用花色平均查表；postflop 只统计当前牌型，不给未来 equity。' };
}

export function contextualFacts(hole, board, { pot = 0, toCall = 0, heroStack = 0, position = '' } = {}) {
  validateCards(hole, board);
  const own = handClass(hole), info = drawInfo(hole, board);
  const rankList = hole.map(rank).sort((a, b) => b - a), pair = rankList[0] === rankList[1];
  // Preflop "同花" means suited here, never a made flush.
  const family = pair ? 'Pocket pair' : own.endsWith('s') && rankList[0] === 14 ? 'Suited A' : rankList[0] === 14 ? 'Offsuit A' : rankList[0] - rankList[1] <= 2 && own.endsWith('s') ? 'Suited connectors' : rankList[1] >= 10 ? '两张大牌' : '非成对起手牌';
  const tips = [];
  if (!board.length) {
    tips.push(pair ? 'pair 对两张高牌与 pair 压制 pair，是两种不同对抗。小 pair 还要考虑命中 set 后能赢多少，以及没中时能否及时止损。' : rankList[0] === 14 ? rankList[1] === 13 ? 'AK 面对弱 A 有 kicker 优势，面对 pair 则是另一种对抗；没中 flop 时仍要结合范围，不能把两张大牌当成已经成牌。' : `小 A 可能被更大 kicker 压制：配到 A 不等于能打大 pot。${rankList[1] <= 5 ? 'wheel 潜力、' : ''}${own.endsWith('s') ? 'nut flush 潜力和 ' : ''}A 阻断要分别判断。`  : own.endsWith('s') ? 'suited 增加成牌路径，连接性增加 straight 潜力；深后手和有位置时更容易兑现，短后手不能只靠隐含赔率。' : '对随机牌的 equity 只是参照。面对前位 raise、后位偷盲或 3-bet，继续范围和 equity 实现会不同。');
    tips.push(`${position ? `当前 ${position}。` : ''}位置不会改变固定两手牌的发牌 equity，但会改变入池范围、后续信息和实现 equity 的能力。`);
  } else {
    const category = evaluate([...hole, ...board]).category;
    tips.push(category >= 2 ? '先点名可能付钱的更差成牌或 draw，再检查哪些更强牌会继续。牌面变湿后，要重新判断你的价值目标。' : category === 1 ? 'pair 可能取薄价值，也可能更适合控制 pot。更差的 pair 是否肯 call、draw 是否完成，比“我有 pair”更重要。' : 'high card 可以有 draw、阻断和 bluff 机会。bluff 要针对有机会 fold 掉的更好牌，check 并不自动代表放弃。');
    if (info.draws.length) tips.push('先区分下一张和看完两张，重叠的 outs 只算一次；成牌不等于赢牌。');
    if (board.length === 5) tips.push('river 没有未来 outs：bluff catch 需比较对手的价值组合与 bluff 组合；没有可靠范围权重，就不给对手“high card 概率”编百分比。');
    if (heroStack > 0 && pot > 0) tips.push(`你的剩余后手/当前 pot 约 ${(heroStack / pot).toFixed(1)}。有效后手还取决于对手能匹配多少；此前投入是沉没成本，不能成为继续付钱的理由。`);
  }
  return { title: !board.length ? `${own} · ${family}` : `${own} · ${board.length === 3 ? STREET_NAMES.flop : board.length === 4 ? STREET_NAMES.turn : STREET_NAMES.river} 课堂`, family,
    references: !board.length ? preflopReferences(hole) : [], draws: info, tips,
    ranges: ['early', 'late'].map(key => ({ label: RANGE_EXAMPLES[key].label, ...rangeComposition(hole, board, RANGE_EXAMPLES[key].range) })),
    source: PROBABILITY_SOURCE, toCall };
}

