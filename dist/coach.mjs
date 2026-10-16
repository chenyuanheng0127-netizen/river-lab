import { evaluate, cardText } from './engine.mjs';

const STREETS = { preflop: '翻牌前', flop: '翻牌', turn: '转牌', river: '河牌', showdown: '摊牌' };
const ACTIONS = { fold: '弃牌', check: '过牌', call: '跟注', raise: '加注', blind: '盲注', refund: '退回未获跟注的筹码', payout: '分配底池', street: '发公共牌' };
const MODEL_NOTE = '胜率为对均匀随机手牌的蒙特卡洛摊牌权益（平局按分池计），仅使用当时自己的手牌与公共牌；未按对手下注范围、性格、位置、未来下注或隐含赔率调整。它是算术参照，不是 GTO 或最优行动结论。';
const pct = n => `${(100 * n).toFixed(1)}%`;
const chips = n => Number.isInteger(n) ? String(n) : Number(n).toFixed(1);
const ranks = cards => cards.map(c => c % 13 + 2);
const cardsText = cards => (cards || []).map(cardText).join(' ') || '无';

function validateCards(hole, board) {
  const all = [...hole, ...board];
  if (hole.length !== 2 || board.length > 5 || all.some(c => !Number.isInteger(c) || c < 0 || c > 51) || new Set(all).size !== all.length) {
    throw new RangeError('需要两张不重复的手牌，以及最多五张有效公共牌。');
  }
}

export function estimateEquity(hole, board, opponents = 1, samples = 400, rng = Math.random) {
  validateCards(hole, board);
  if (!Number.isInteger(opponents) || opponents < 0 || opponents > 7 || !Number.isInteger(samples) || samples < 1) {
    throw new RangeError('对手数应为 0–7，抽样次数应为正整数。');
  }
  if (!opponents) return 1;
  // Only hero-visible cards enter this deck: real opponent cards and the game deck never enter the model.
  const known = new Set([...hole, ...board]);
  const available = Array.from({ length: 52 }, (_, i) => i).filter(c => !known.has(c));
  const missingBoard = 5 - board.length;
  const drawCount = missingBoard + opponents * 2;
  let equity = 0;
  for (let sample = 0; sample < samples; sample++) {
    const pool = available.slice();
    for (let i = 0; i < drawCount; i++) {
      const random = rng();
      if (!Number.isFinite(random) || random < 0 || random >= 1) throw new RangeError('随机数应在 [0, 1) 内。');
      const j = i + Math.floor(random * (pool.length - i));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    const runout = [...board, ...pool.slice(0, missingBoard)];
    const heroScore = evaluate([...hole, ...runout]).score;
    let tied = 1;
    let lost = false;
    for (let p = 0; p < opponents; p++) {
      const index = missingBoard + p * 2;
      const score = evaluate([pool[index], pool[index + 1], ...runout]).score;
      if (score > heroScore) { lost = true; break; }
      if (score === heroScore) tied++;
    }
    if (!lost) equity += 1 / tied;
  }
  return equity / samples;
}

export function outsInfo(hole, board) {
  validateCards(hole, board);
  const note = '仅列当前同花／顺子听牌的成牌张数；成牌不保证获胜，未计对手阻断、反超或其他提升。';
  if (board.length !== 3 && board.length !== 4) return { draws: [], outs: 0, note, oneCardProbability: null, twoCardProbability: null };
  const known = [...hole, ...board];
  const knownSet = new Set(known);
  const drawCards = new Set();
  const draws = [];
  for (let suit = 0; suit < 4; suit++) {
    if (known.filter(c => Math.floor(c / 13) === suit).length === 4 && hole.some(c => Math.floor(c / 13) === suit)) {
      const outs = Array.from({ length: 13 }, (_, rank) => suit * 13 + rank).filter(c => !knownSet.has(c));
      outs.forEach(c => drawCards.add(c));
      draws.push({ type: 'flush', label: '同花听牌', outs: outs.length, description: `${outs.length} 张同花成牌张数` });
    }
  }
  const present = new Set(ranks(known));
  const boardRanks = new Set(ranks(board));
  const own = new Set(ranks(hole).filter(rank => !boardRanks.has(rank)));
  if (present.has(14)) present.add(1);
  if (own.has(14)) own.add(1);
  const windows = Array.from({ length: 10 }, (_, start) => Array.from({ length: 5 }, (_, i) => start + 1 + i));
  if (!windows.some(sequence => sequence.every(rank => present.has(rank)))) {
    const completing = windows.map(sequence => ({ sequence, missing: sequence.filter(rank => !present.has(rank)) }))
      .filter(({ sequence, missing }) => missing.length === 1 && sequence.some(rank => own.has(rank)));
    const missingRanks = [...new Set(completing.map(({ missing }) => missing[0] === 1 ? 14 : missing[0]))];
    if (missingRanks.length) {
      const outs = Array.from({ length: 52 }, (_, c) => c).filter(c => !knownSet.has(c) && missingRanks.includes(c % 13 + 2));
      outs.forEach(c => drawCards.add(c));
      const openEnded = completing.some(a => a.sequence[0] === a.missing[0] && completing.some(b => b.sequence[4] === b.missing[0] && b.missing[0] === a.missing[0] + 5));
      const gutshot = completing.some(d => d.sequence.indexOf(d.missing[0]) > 0 && d.sequence.indexOf(d.missing[0]) < 4);
      const type = openEnded ? 'openEnded' : missingRanks.length > 1 ? 'doubleGutshot' : gutshot ? 'gutshot' : 'singleEnded';
      const label = openEnded ? '两头顺听牌' : missingRanks.length > 1 ? '双卡顺听牌' : gutshot ? '卡顺听牌' : '单头顺听牌';
      draws.push({ type, label, outs: outs.length, description: `${outs.length} 张顺子成牌张数` });
    }
  }
  const unseen = 52 - known.length;
  const outs = drawCards.size;
  return {
    draws, outs, note,
    oneCardProbability: outs / unseen,
    twoCardProbability: board.length === 3 ? 1 - (unseen - outs) / unseen * (unseen - outs - 1) / (unseen - 1) : null,
  };
}

function decisionView(g) {
  const player = g.players?.[0];
  return {
    street: g.street, board: g.board || [], hole: player?.hole || [], pot: g.pot || 0,
    toCall: Math.max(0, (g.currentBet || 0) - (player?.bet || 0)), heroStack: player?.stack || 0,
    activePlayers: g.players?.filter(p => !p.folded).length || 1,
  };
}

function seededRandom(seed) {
  let state = seed >>> 0;
  return () => { state = (Math.imul(state, 1664525) + 1013904223) >>> 0; return state / 4294967296; };
}

function effectiveCall(d) {
  return Math.min(Math.max(0, d.toCall || 0), Math.max(0, d.heroStack ?? d.toCall ?? 0));
}

export function makeChallenge(g) {
  const d = decisionView(g);
  const cost = effectiveCall(d);
  if (cost > 0) {
    const answer = 100 * cost / (d.pot + cost);
    const capped = cost < d.toCall;
    return {
      id: `${g.handNo}-${d.street}-${g.history?.length || 0}-${d.pot}-${cost}`,
      prompt: `底池 ${chips(d.pot)}，${capped ? `你只剩 ${chips(cost)}，本次最多跟入` : '需跟注'} ${chips(cost)}。按“当前底池全部可争夺、无需再投入”的简化模型，最低权益约是多少？`,
      answer, unit: '%',
      explanation: `${chips(cost)} ÷ (${chips(d.pot)} + ${chips(cost)}) × 100 = ${answer.toFixed(1)}%。${capped ? '这是短筹码的简化练习；实际应先剔除你无资格争夺的边池，门槛可能更高。' : '本题暂不计算未来下注与隐含赔率。'}`,
    };
  }
  return {
    id: `${g.handNo}-${d.street}-${g.history?.length || 0}-${d.pot}-half`,
    prompt: `底池 ${chips(d.pot)}。半个底池的下注是多少筹码？`,
    answer: d.pot / 2, unit: '筹码',
    explanation: `${chips(d.pot)} × 50% = ${chips(d.pot / 2)} 筹码。算术可有小数；实际下注需使用合法整数，并满足最小下注规则。`,
  };
}

export function reviewHand(g) {
  if (!g.result) return { title: '本局结束后复盘', summary: '先完成这手牌，复盘会按每次行动时可见的信息计算。', decisions: [], takeaway: '行动前先判断跟注成本与底池大小。', disclaimer: MODEL_NOTE };
  const decisions = (g.heroDecisions || []).map((d, index) => {
    const cost = effectiveCall(d);
    const potOdds = cost > 0 ? cost / (d.pot + cost) : null;
    const opponents = Math.max(0, Math.min(7, typeof d.activePlayers === 'number' ? d.activePlayers - 1 : (d.opponents || []).filter(p => !p.folded).length));
    const seed = (g.handNo || 1) * 2047 + index * 179 + [...d.hole, ...d.board].reduce((sum, c) => sum * 17 + c, 0);
    const equity = estimateEquity(d.hole, d.board, opponents, 180, seededRandom(seed));
    const capped = cost < (d.toCall || 0);
    const sidePot = capped || (d.opponents || []).some(p => p.allIn);
    const arithmetic = cost > 0 ? `跟注 ${chips(cost)} 后总池为 ${chips(d.pot + cost)}，静态门槛 ${chips(cost)} ÷ ${chips(d.pot + cost)} = ${pct(potOdds)}。` : '此刻无需跟注，过牌成本为 0。';
    let verdict;
    let reasoning;
    const gap = equity - (potOdds ?? 0);
    if (d.action === 'raise') {
      verdict = '加注需要另算弃牌率';
      reasoning = `你加注至 ${chips(d.raiseTo ?? d.amount)}；跟注门槛不能用来直接判断加注。需要结合对手弃牌概率、继续范围与后续投入。`;
    } else if (d.action === 'check') {
      verdict = '免费获取下一步信息';
      reasoning = '过牌保留筹码；是否主动下注还取决于价值、保护与对手继续范围。';
    } else if (d.action === 'fold') {
      verdict = gap > .08 ? '随机模型下较保守' : '随机模型下弃牌有依据';
      reasoning = gap > .08 ? '模型权益高于当前门槛，但下注对手的实际范围可能更强；不能因此认定这次弃牌错误。' : '当前算术支持谨慎，但对手范围与可实现权益仍会改变判断。';
    } else {
      verdict = gap < -.07 ? '随机模型下未达到门槛' : Math.abs(gap) <= .07 ? '随机模型下接近门槛' : '随机模型下达到静态门槛';
      reasoning = gap < -.07 ? '若模型假设成立且没有后续投入，这次跟注回报偏低；更强的听牌收益、对手范围或隐含赔率需要另行论证。' : '达到静态门槛只说明这项简化计算成立，不能保证实战跟注盈利。';
    }
    const caveat = sidePot ? '涉及短筹码或边池：上述分母暂把当前底池全部算入，实际必须只计你有资格争夺的池子；此门槛可能偏低。' : '';
    return {
      street: d.street, streetLabel: STREETS[d.street] || d.street, action: d.action, actionLabel: ACTIONS[d.action] || d.action,
      verdict, explanation: `${arithmetic} 对 ${opponents} 位均匀随机对手的摊牌权益约 ${pct(equity)}。${reasoning}${caveat}`,
      pot: d.pot, toCall: cost, potOdds, equity, opponents, sidePot, hole: [...d.hole], board: [...d.board], outs: outsInfo(d.hole, d.board),
    };
  });
  const net = g.result.heroNet ?? 0;
  const calls = decisions.filter(d => d.toCall > 0 && d.action === 'call');
  const learning = calls.find(d => d.equity + .07 < d.potOdds) || calls[0] || decisions.find(d => d.toCall > 0);
  return {
    title: `第 ${g.handNo} 手 · 算力复盘`,
    summary: `本局${net > 0 ? `净赢 ${chips(net)}` : net < 0 ? `净输 ${chips(-net)}` : '持平'} 筹码。输赢是本手结果；下列判断只用每次行动当时可见的信息。`,
    decisions,
    takeaway: learning ? `${learning.streetLabel}这一步：跟 ${chips(learning.toCall)}，争夺跟注后 ${chips(learning.pot + learning.toCall)} 的底池，先记住 ${pct(learning.potOdds)} 这条静态门槛，再讨论对手范围与未来投入。` : '没有付费跟注时，也可以先估算半池、三分之二池的下注额，再想下注能让哪些更差牌继续或更好牌弃掉。',
    disclaimer: `${MODEL_NOTE} 每步抽样 180 次，有抽样误差；听牌张数也不是必胜张数。`,
  };
}

export function exportHand(g) {
  const hero = g.players?.[0];
  const lines = [`River Lab 德州算力训练 · 第 ${g.handNo} 手`, `8 人桌 · 盲注 ${g.smallBlind}/${g.bigBlind} · 按钮位 ${g.players?.[g.button]?.name || (g.button + 1)}`, '规则：无真实金钱，虚拟筹码。', ''];
  (g.players || []).forEach((p, seat) => {
    lines.push(`${seat + 1} 号位 ${p.name}${seat === 0 ? '（我）' : ''}：起始 ${g.startingStacks?.[seat] ?? '未知'} 筹码`);
  });
  lines.push('', `我的手牌：${cardsText(hero?.hole)}`, '行动记录：');
  let street;
  for (const event of g.history || []) {
    if (event.street !== street) { street = event.street; lines.push(`【${STREETS[street] || street}】公共牌：${cardsText(event.board)}`); }
    if (event.type === 'street') continue;
    const actor = event.name || g.players?.[event.seat]?.name || '牌桌';
    const action = ACTIONS[event.type] || event.type;
    const amount = event.type === 'raise' ? `至 ${chips(event.raiseTo ?? event.amount)}（本次投入 ${chips(event.amount || 0)}）` : (event.amount ? `${chips(event.amount)} 筹码` : '');
    lines.push(`${actor} ${action}${amount ? ` ${amount}` : ''}${event.allIn ? '，全下' : ''}；底池 ${chips(event.pot || 0)}`);
  }
  lines.push('', `最终公共牌：${cardsText(g.board)}`);
  if (g.result?.showdown) {
    lines.push('摊牌（仅仍在局中的玩家）：');
    (g.players || []).filter(p => !p.folded).forEach(p => lines.push(`${p.name}：${cardsText(p.hole)}`));
  }
  if (g.result) {
    lines.push(`本局结果：${g.result.summary || '已结束'}`, `我的净收益：${g.result.heroNet >= 0 ? '+' : ''}${chips(g.result.heroNet || 0)} 筹码`);
    if (g.result.pots?.length > 1) g.result.pots.forEach((pot, i) => lines.push(`${i ? `边池 ${i}` : '主池'}：${chips(pot.amount)}；合资格位 ${pot.eligible.map(seat => seat + 1).join('、')}；赢家 ${(pot.winners || []).map(w => typeof w === 'number' ? g.players[w]?.name : w.name || g.players[w.seat]?.name).join('、')}`));
  } else lines.push('本局尚未结束。');
  lines.push('', '请按各次决策时的信息复盘我的底池赔率、跟注门槛、听牌张数和下注尺度；区分决策质量与结果运气。不要推断未公开的弃牌手牌，也不要把均匀随机手牌模型当成对手真实范围。');
  return lines.join('\n');
}

export function buildReviewPayload(g) {
  const publicPlayer = (p, seat) => ({ seat, name: p.name, startingStack: g.startingStacks?.[seat], folded: p.folded });
  const readableCards = cards => (cards || []).map(cardText);
  return {
    handNo: g.handNo, cardFormat: '每张牌为点数加花色：2–10、J、Q、K、A；♠ 黑桃、♥ 红桃、♦ 方块、♣ 梅花。', blinds: [g.smallBlind, g.bigBlind], button: g.button,
    players: (g.players || []).map(publicPlayer), heroHole: readableCards(g.players?.[0]?.hole), board: readableCards(g.board),
    history: (g.history || []).map(e => ({ seat: e.seat, name: e.name, street: e.street, type: e.type, amount: e.amount, raiseTo: e.raiseTo, pot: e.pot, board: readableCards(e.board), allIn: e.allIn })),
    decisions: (g.heroDecisions || []).map(d => ({ street: d.street, board: readableCards(d.board), hole: readableCards(d.hole), pot: d.pot, toCall: d.toCall, effectiveCall: effectiveCall(d), heroStack: d.heroStack, activePlayers: d.activePlayers, action: d.action, amount: d.amount, raiseTo: d.raiseTo, opponents: (d.opponents || []).map(p => ({ seat: p.seat, name: p.name, stack: p.stack, bet: p.bet, total: p.total, folded: p.folded, allIn: p.allIn })) })),
    result: g.result ? { heroNet: g.result.heroNet, summary: g.result.summary, winners: g.result.winners, pots: g.result.pots, showdown: Boolean(g.result.showdown) } : null,
    showdownHands: g.result?.showdown ? (g.players || []).flatMap((p, seat) => p.folded ? [] : [{ seat, name: p.name, hole: readableCards(p.hole) }]) : [],
  };
}
