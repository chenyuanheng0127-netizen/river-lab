// Evaluator from River Lab ≤ v36, kept only as a regression reference for tests/cards.test.mjs.
const SUITS = ['♠', '♥', '♦', '♣'];
const HAND_NAMES = ['高牌', '一对', '两对', '三条', '顺子', '同花', '葫芦', '四条', '同花顺'];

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

