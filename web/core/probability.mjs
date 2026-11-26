import { evaluate, cardText } from './cards.mjs';
import DATABASE from './probability-data.mjs';
export const PROBABILITY_SOURCE = DATABASE.metadata;

const rank = c => c % 13 + 2, suit = c => Math.floor(c / 13);
const windows = Array.from({ length: 10 }, (_, start) => Array.from({ length: 5 }, (_, i) => start + i + 1));
const deck = Array.from({ length: 52 }, (_, i) => i);
export const HAND_NAMES = ['高牌', '一对', '两对', '三条', '顺子', '同花', '葫芦', '四条', '同花顺'];
export const RANGE_EXAMPLES = {
  random: { label: '均匀随机手牌', range: '*', note: '所有合法组合等权；不是已下注对手的真实范围。' },
  early: { label: 'UTG紧开局示例', range: '77+,ATs+,KQs,AQo+', note: '八人桌前位、约100BB的偏紧教学范围；不是GTO表，也不是机器人隐藏配置。' },
  utg1: { label: 'UTG+1开局示例', range: '66+,A9s+,KJs+,QJs,AJo+,KQo', note: '约100BB、无人率先入池的教学假设；具体范围随桌况改变。' },
  lj: { label: 'LJ开局示例', range: '55+,A5s+,KTs+,QTs+,JTs,T9s,ATo+,KJo+,QJo', note: '约100BB、无人率先入池的教学假设，未优化抽水与对手回应。' },
  hj: { label: 'HJ开局示例', range: '44+,A2s+,K9s+,Q9s+,J9s+,T9s,98s,87s,A9o+,KTo+,QTo+,JTo', note: '约100BB、中后位较宽的开局例子；面对前位加注应重新定义范围。' },
  co: { label: 'CO开局示例', range: '33+,A2s+,K7s+,Q8s+,J8s+,T8s+,98s,87s,76s,65s,A8o+,KTo+,QTo+,JTo', note: '约100BB、无人入池到关煞位的教学假设，不是任何桌况通用选牌表。' },
  late: { label: '按钮开局示例', range: '22+,A2s+,K5s+,Q8s+,J8s+,T8s+,98s,87s,76s,65s,A7o+,KTo+,QTo+,JTo', note: '无人入池到按钮的较宽教学范围；面对加注需重新收紧。' },
  sb: { label: 'SB首次入池示例', range: '22+,A2s+,K2s+,Q5s+,J7s+,T7s+,97s,87s,76s,65s,54s,A2o+,K7o+,Q9o+,J9o+,T9o', note: '前面全弃、只面对大盲的示例；翻后无位置，是否加注或补齐需要另判断。' },
  bb: { label: 'BB对按钮小开局防守示例', range: '22+,A2s+,K2s+,Q5s+,J7s+,T7s+,97s,87s,76s,65s,54s,A2o+,K9o+,Q9o+,J9o+,T9o', note: '这是面对按钮小开局的继续范围教学例子，包含可能再加注的牌，不是大盲首次开局或纯跟注表；价格变大会收紧。' },
  threeBet: { label: '紧3-bet示例', range: 'TT+,AQs+,AKo', note: '刻意偏紧的反加示例；真实反加也可能包含A5s等诈唬组合。' },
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
      if (pairs && match[3]) throw new RangeError('口袋对子不使用s或o后缀。');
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
  const note = '成牌不保证获胜；未按未知对手阻断、反超和未来付费调整。两张概率仅适用于能看到转牌及河牌。';
  if (![3, 4].includes(board.length)) return { draws: [], backdoors: [], outs: 0, note, oneCardProbability: null, twoCardProbability: null };
  const known = [...hole, ...board], knownSet = new Set(known), available = deck.filter(c => !knownSet.has(c)), unseen = available.length;
  const probabilities = n => drawProbabilities(n, board.length === 3 ? 'flop' : 'turn');
  const draws = [], drawCards = new Set(), backdoors = [];
  for (let s = 0; s < 4; s++) {
    const count = known.filter(c => suit(c) === s).length;
    if (!hole.some(c => suit(c) === s)) continue;
    if (count === 4) {
      const cards = available.filter(c => suit(c) === s); cards.forEach(c => drawCards.add(c));
      draws.push({ type: 'flush', label: '同花听牌', outs: cards.length, cards: cards.map(cardText), ...probabilities(cards.length), description: `${cards.length} 张同花成牌张数` });
    } else if (includeBackdoors && board.length === 3 && count === 3) {
      const n = available.filter(c => suit(c) === s).length;
      backdoors.push({ type: 'backdoorFlush', label: '后门同花', twoCardProbability: n * (n - 1) / (unseen * (unseen - 1)), note: '转牌、河牌必须连续出现该花色；只有一张未来牌时无法完成。' });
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
      const label = openEnded ? '两头顺听牌' : missingRanks.length > 1 ? '双卡顺听牌' : gutshot ? '卡顺听牌' : '单头顺听牌';
      draws.push({ type, label, outs: cards.length, cards: cards.map(cardText), ...probabilities(cards.length), description: `${cards.length} 张顺子成牌张数` });
    } else if (includeBackdoors && board.length === 3 && windows.some(w => w.filter(r => !present.has(r)).length === 2 && w.some(r => own.has(r)))) {
      let hits = 0;
      for (let a = 0; a < available.length; a++) for (let b = a + 1; b < available.length; b++) if (straightPresent([...known, available[a], available[b]], hole, board)) hits++;
      backdoors.push({ type: 'backdoorStraight', label: '后门顺子', twoCardProbability: hits / (unseen * (unseen - 1) / 2), note: '枚举两张未来牌，必须两张共同帮助成顺；不与直接听牌概率相加。' });
    }
  }
  let redraw = null;
  if (includeBackdoors && [2, 3].includes(evaluate(known).category)) {
    const cards = available.filter(c => evaluate([...known, c]).category >= 6);
    redraw = { label: '升级为葫芦或四条', cards: cards.map(cardText), outs: cards.length, oneCardProbability: cards.length / unseen, note: '仅下一张升级牌型，可能含共享成牌；不是赢牌或反超概率。' };
  }
  return { draws, backdoors, redraw, outs: drawCards.size, cards: [...drawCards].map(cardText), ...probabilities(drawCards.size), note };
}

export function betMath(pot, bet, equity = 0, foldRate = 0) {
  if (![pot, bet, equity, foldRate].every(Number.isFinite) || pot <= 0 || bet < 0 || equity < 0 || equity > 1 || foldRate < 0 || foldRate > 1) throw new RangeError('底池须大于0，下注非负，概率须在0至100%之间。');
  const calledEV = equity * (pot + 2 * bet) - bet;
  return { callerThreshold: bet / (pot + 2 * bet), pureBluffFoldThreshold: bet / (pot + bet), calledEV,
    ev: foldRate * pot + (1 - foldRate) * calledEV,
    breakEvenFoldRate: calledEV >= 0 ? 0 : -calledEV / (pot - calledEV),
    note: '单挑、双方可全额匹配、忽略抽水，下注后直接摊牌的简化模型；EV为正不代表优于过牌，过牌也可能保留权益。实际翻后仍有未来下注及反加，不据此选定最优尺度。' };
}

export function drawPrice(pot, outs, unseen = 46, cardsToCome = 1) {
  if (!Number.isFinite(pot) || pot <= 0 || !Number.isInteger(outs) || outs < 0 || outs > unseen || !Number.isInteger(unseen) || unseen < 2 || ![1, 2].includes(cardsToCome)) throw new RangeError('听牌价格参数无效。');
  const probability = cardsToCome === 1 ? outs / unseen : 1 - (unseen - outs) * (unseen - outs - 1) / (unseen * (unseen - 1));
  return { probability, breakEvenBet: probability < .5 ? probability * pot / (1 - 2 * probability) : null,
    note: '仅把这些补牌视为全部且干净的赢牌张数；一张模型不计隐含赔率，两张模型要求当前投入即可看完两张。' };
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
  if (!Number.isInteger(outs) || outs < 0 || outs > 20 || !['flop', 'turn'].includes(street)) throw new RangeError('听牌查表参数无效。');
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
    assumption: '不是对手的真实范围：所设范围中合法组合等权，扣除自己的手牌和当时公共牌，未按下注路径加权。翻前权益使用花色平均查表；翻后只统计当前牌型，不给未来胜率。' };
}

export function contextualFacts(hole, board, { pot = 0, toCall = 0, heroStack = 0, position = '' } = {}) {
  validateCards(hole, board);
  const own = handClass(hole), info = drawInfo(hole, board);
  const rankList = hole.map(rank).sort((a, b) => b - a), pair = rankList[0] === rankList[1];
  const family = pair ? '口袋对子' : own.endsWith('s') && rankList[0] === 14 ? '同花A' : rankList[0] === 14 ? '非同花A' : rankList[0] - rankList[1] <= 2 && own.endsWith('s') ? '同花连接牌' : rankList[1] >= 10 ? '两张大牌' : '非成对起手牌';
  const tips = [];
  if (!board.length) {
    tips.push(pair ? '对子对两张高牌与对子压制对子，是两种不同对抗。小对子还要考虑命中三条后能赢多少，以及没中时能否及时止损。' : rankList[0] === 14 ? rankList[1] === 13 ? 'AK面对弱A有踢脚优势，面对对子则是另一种对抗；没中翻牌时仍要结合范围，不能把两张大牌当成已经成牌。' : `小A可能被更大踢脚压制：配到A不等于能打大底池。${rankList[1] <= 5 ? '轮子顺潜力、' : ''}${own.endsWith('s') ? '坚果同花潜力和' : ''}A阻断要分别判断。`  : own.endsWith('s') ? '同花增加成牌路径，连接性增加顺子潜力；深后手和有位置时更容易兑现，短后手不能只靠隐含赔率。' : '对随机牌的权益只是参照。面对前位加注、后位偷盲或反加，继续范围和权益实现会不同。');
    tips.push(`${position ? `当前${position}。` : ''}位置不会改变固定两手牌的发牌胜率，但会改变入池范围、后续信息和实现权益的能力。`);
  } else {
    const category = evaluate([...hole, ...board]).category;
    tips.push(category >= 2 ? '先点名可能付钱的更差成牌或听牌，再检查哪些更强牌会继续。牌面变湿后，要重新判断你的价值目标。' : category === 1 ? '一对可能取薄价值，也可能更适合控制底池。更差对子是否肯跟、听牌是否完成，比“我有一对”更重要。' : '高牌可以有听牌、阻断和诈唬机会。诈唬要针对有机会弃掉的更好牌，过牌并不自动代表放弃。');
    if (info.draws.length) tips.push('先区分下一张和看完两张，重叠补牌只算一次；成牌不等于赢牌。');
    if (board.length === 5) tips.push('河牌没有未来补牌：抓诈需比较对手的价值组合与诈唬组合；没有可靠范围权重，就不给对手“高牌概率”编百分比。');
    if (heroStack > 0 && pot > 0) tips.push(`你的剩余后手/当前底池约 ${(heroStack / pot).toFixed(1)}。有效后手还取决于对手能匹配多少；此前投入是沉没成本，不能成为继续付钱的理由。`);
  }
  return { title: !board.length ? `${own} · ${family}` : `${own} · ${board.length === 3 ? '翻牌' : board.length === 4 ? '转牌' : '河牌'}课堂`, family,
    references: !board.length ? preflopReferences(hole) : [], draws: info, tips,
    ranges: ['early', 'late'].map(key => ({ label: RANGE_EXAMPLES[key].label, ...rangeComposition(hole, board, RANGE_EXAMPLES[key].range) })),
    source: PROBABILITY_SOURCE, toCall };
}

