import { evaluate, cardText, describeHand } from './cards.mjs';
import { legalActions } from './engine.mjs';
import { potPreset } from './sizing.mjs';
import { drawInfo, rangeComposition, betMath, RANGE_EXAMPLES, preflopReferences, PROBABILITY_SOURCE, handClass, CATEGORY_LABELS } from './probability.mjs';
import { STREET_NAMES, ACTION_NAMES } from './terms.mjs';

const STREETS = { preflop: STREET_NAMES.preflop, flop: STREET_NAMES.flop, turn: STREET_NAMES.turn, river: STREET_NAMES.river, showdown: STREET_NAMES.showdown };
// Capitalized when shown as a label ("Raise"); actionWord() gives the in-sentence form ("UTG raise 至 60").
const ACTIONS = { fold: ACTION_NAMES.fold, check: ACTION_NAMES.check, call: ACTION_NAMES.call, bet: ACTION_NAMES.bet, raise: ACTION_NAMES.raise, blind: ACTION_NAMES.blind, refund: '退回未被 call 的筹码', payout: '分配 pot', street: '发公共牌' };
const actionWord = type => (ACTIONS[type] || type || '').toLowerCase();
const MODEL_NOTE = '本地复盘核算价格、成牌和 outs，不以随机手牌 equity 给实战决定打分。教学卡里的范围与 all-in equity 须注明假设；成牌不保证获胜，随机手牌也不代表已经 bet 的对手。';
const pct = n => `${(100 * n).toFixed(1)}%`;
const chips = n => Number.isInteger(n) ? String(n) : Number(n).toFixed(1);
const cardsText = cards => (cards || []).map(cardText).join(' ') || '无';
const POSITIONS = ['BTN', 'SB', 'BB', 'UTG', 'UTG+1', 'LJ', 'HJ', 'CO'];
const position = (g, seat) => g.players?.length === 2 ? seat === g.button ? 'BTN/SB' : 'BB' : POSITIONS[(seat - g.button + 8) % 8];

export const outsInfo = drawInfo;

function decisionView(g) {
  const player = g.players?.[0];
  return {
    street: g.street, board: g.board || [], hole: player?.hole || [], pot: g.pot || 0,
    toCall: Math.max(0, (g.currentBet || 0) - (player?.bet || 0)), heroStack: player?.stack || 0,
    activePlayers: g.players?.filter(p => !p.folded).length || 1,
  };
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
      prompt: `pot ${chips(d.pot)}，${capped ? `你只剩 ${chips(cost)}，本次最多 call` : '需 call'} ${chips(cost)}。按“当前 pot 全部可争夺、无需再投入”的简化模型，最低 equity 约是多少？`,
      answer, unit: '%',
      explanation: `${chips(cost)} ÷ (${chips(d.pot)} + ${chips(cost)}) × 100 = ${answer.toFixed(1)}%。${capped ? '这是短筹码的简化练习；实际应先剔除你无资格争夺的 side pot，门槛可能更高。' : '本题暂不计算未来 bet 与隐含赔率。'}`,
    };
  }
  const quote = g.actor === 0 && Array.isArray(g.actedAt) ? potPreset(g, legalActions(g), 'half') : null;
  if (quote) return {
    id: `${g.handNo}-${d.street}-${g.history?.length || 0}-${d.pot}-half-${quote.chipUnit}`,
    prompt: `pot ${chips(d.pot)}，你本轮已投入 ${chips(g.players[0].bet)}。按 ${quote.chipUnit} 筹码单位取整${quote.adjustment ? `，最低到 ${chips(legalActions(g).minRaiseTo)}、最多 ${chips(legalActions(g).maxRaiseTo)}` : ''}，半池按钮应设为多少（本轮总额）？`,
    answer: quote.raiseTo, unit: '筹码', explanation: quote.description,
  };
  return {
    id: `${g.handNo}-${d.street}-${g.history?.length || 0}-${d.pot}-half`,
    prompt: `pot ${chips(d.pot)}。不计 bet 限制，理论半个 pot 是多少筹码？`,
    answer: d.pot / 2, unit: '筹码',
    explanation: `${chips(d.pot)} × 50% = ${chips(d.pot / 2)} 筹码。这是理论数值；实际 bet 还需按筹码单位取整，并满足最低 bet 与可用后手限制。`,
  };
}

export function trainingChallenges(g) {
  const base = makeChallenge(g), d = decisionView(g), draw = outsInfo(d.hole, d.board), known = [...d.hole, ...d.board];
  const questions = [{ ...base, topic: d.toCall ? 'Call 价格' : 'Bet sizing' }];
  const add = (key, topic, prompt, answer, unit, explanation) => questions.push({ id: `${base.id}-${key}`, topic, prompt, answer, unit, explanation });
  for (const [index, item] of draw.draws.entries()) {
    add(`draw-${index}-one`, '下一张成牌', `${item.label} 有 ${item.outs} 张 outs，${52 - known.length} 张未知牌。下一张成牌概率约多少？`, item.oneCardProbability * 100, '%', `${item.outs} ÷ ${52 - known.length} = ${pct(item.oneCardProbability)}。补到不保证赢；脏 outs、对手反超和之后付费要另算。`);
    if (item.twoCardProbability !== null) add(`draw-${index}-two`, '两张成牌', `${item.label} 有 ${item.outs} 张 outs。如果能直接看到 turn 及 river，至少补中一次的概率约多少？`, item.twoCardProbability * 100, '%', `1 − (${47 - item.outs}/47) × (${46 - item.outs}/46) = ${pct(item.twoCardProbability)}。若 turn 还要付钱，不能把这个两张概率直接用于当前 call。`);
  }
  if (draw.draws.length > 1) add('draw-union', 'Outs 去重', '这手同时有 straight draw 和 flush draw，重叠的牌只算一次，合计有多少张直接 outs？', draw.outs, '张', `${draw.draws.map(item => `${item.label} ${item.outs} 张`).join('；')}，去重后 ${draw.outs} 张。straight draw 和 flush draw 的概率不能直接相加。`);
  for (const [index, item] of (draw.backdoors || []).entries()) add(`backdoor-${index}`, 'Backdoor draw', `${item.label} 必须连续补中两张，到 river 完成概率约多少？`, item.twoCardProbability * 100, '%', `${pct(item.twoCardProbability)}。${item.note} 成牌也未必获胜。`);
  if (draw.redraw) add('redraw', '成牌再提升', `当前牌型升级为 full house 或 quads 有 ${draw.redraw.outs} 张 outs，下一张升级概率约多少？`, draw.redraw.oneCardProbability * 100, '%', `${draw.redraw.outs}/${52 - known.length}=${pct(draw.redraw.oneCardProbability)}。${draw.redraw.note}`);
  const targetRank = d.board.length ? d.board[d.board.length - 1] % 13 : d.hole[0] % 13;
  const face = '23456789TJQKA'[targetRank], remaining = 4 - known.filter(c => c % 13 === targetRank).length;
  add('combos', '组合与阻断', `扣掉自己的手牌和当前公共牌，对手还可能有多少个${face}${face}组合？`, remaining * (remaining - 1) / 2, '组合', `剩余 ${remaining} 张${face}，组合数 ${remaining} × ${remaining - 1} ÷ 2。组合数不是对手沿这条 betting line 持有它的真实概率。`);
  if (!d.board.length) {
    const examples = preflopReferences(d.hole), example = examples[1 + g.handNo % (examples.length - 1)];
    add('matchup', '本手起手牌对抗', `你的 ${handClass(d.hole)} 若 preflop 单挑 all-in，对手假设拿 ${example.villain}，你的 showdown equity 大约多少？`, example.equity * 100, '%', `${pct(example.equity)}，本地查表，合法花色组合平均，平局折半。这是独立对抗假设，不是对手实际底牌或入池收益。`);
    questions.unshift(questions.pop());
  } else {
    const key = g.handNo % 2 ? 'early' : 'late', scenario = RANGE_EXAMPLES[key];
    const composition = rangeComposition(d.hole, d.board, scenario.range);
    add('range-high', '当前范围组成', `假设一位对手只从“${scenario.range}”等权取牌；扣除可见牌后，其当前仅为 high card 的概率约多少？`, composition.currentCategories[0] * 100, '%', `${composition.combos}个合法组合精确计数，high card 占 ${pct(composition.currentCategories[0])}。这是 ${scenario.label}，未按本手 betting line 加权，不是实际对手持牌概率。公共牌形成 pair 时，他的最强五张也至少是 pair。`);
    if (g.actor === 0 && Array.isArray(g.actedAt)) {
      const quote = potPreset(g, legalActions(g), 'half');
      const others = g.players.slice(1).filter(p => !p.folded);
      if (quote && !d.toCall && others.length === 1 && !others[0].allIn) {
        const bet = quote.raiseTo - g.players[0].bet;
        if (bet <= others[0].stack) {
          const math = betMath(d.pot, bet);
          add('value-price', '价值与 draw 价格', `本手单挑，pot 为 ${chips(d.pot)}，你 bet ${chips(bet)}，对手 call 后需要多少 equity？`, math.callerThreshold * 100, '%', `${bet}/(${d.pot}+2×${bet})=${pct(math.callerThreshold)}。让更差牌付钱才是价值。${d.board.length === 5 ? 'river 没有未来 outs，需判断更差成牌是否肯 call。' : 'turn 上 9 张 outs 的纯 flush draw 下一张约 19.6%；flop 直接看完两张约 35%，不能混用。'}`);
          add('bluff', '纯 bluff 与 bluff catch', `同一笔 bet ${chips(bet)}，若被 call 必输，需要对手 fold 多少次才能盈亏平衡？`, math.pureBluffFoldThreshold * 100, '%', `${bet}/(${d.pot}+${bet})=${pct(math.pureBluffFoldThreshold)}。零 equity 纯 bluff 模型；有 draw 的 semi-bluff、会 raise 的对手和多人局都需另判断。river bluff catch 还要比较对手价值组合与 bluff 组合。`);
        }
      }
    }
    if (draw.draws.length) { const i = questions.findIndex(q => q.topic === '下一张成牌'); questions.unshift(questions.splice(i, 1)[0]); }
  }
  return questions;
}

function teachingRanges(hole, board) {
  return ['early', 'late'].map(key => {
    const scenario = RANGE_EXAMPLES[key];
    return { label: scenario.label, ...rangeComposition(hole, board, scenario.range) };
  });
}

function bettingLesson(d) {
  const others = (d.opponents || []).filter(p => !p.folded);
  if (d.toCall > 0 || !d.canRaise || others.length !== 1 || others[0].allIn || !Number.isFinite(others[0].stack) || ![d.minRaiseTo, d.maxRaiseTo, d.heroBet].every(Number.isFinite) || d.pot <= 0) return null;
  const unit = d.chipUnit || 10, used = new Set(), rows = [];
  for (const fraction of [.33, .5, .75, 1]) {
    const to = Math.min(d.maxRaiseTo, Math.max(d.minRaiseTo, Math.round((d.heroBet + d.pot * fraction) / unit) * unit));
    const bet = to - d.heroBet;
    if (used.has(bet) || bet > others[0].stack) continue;
    used.add(bet); const math = betMath(d.pot, bet);
    rows.push({ bet, raiseTo: to, actualFraction: bet / d.pot, opponentCallThreshold: math.callerThreshold, zeroEquityBluffFoldThreshold: math.pureBluffFoldThreshold });
  }
  return { rows, note: '仅此刻单挑且双方能匹配的合法首次 bet，已按筹码单位取整；对手 call 门槛与零 equity 纯 bluff 的 fold 率是两个不同数字。不是最佳 bet 建议。' };
}

function drawExplanation(info) {
  return [...info.draws.map(d => `${d.label} ${d.outs} 张：下一张 ${pct(d.oneCardProbability)}${d.twoCardProbability === null ? '' : `，若能看完两张则为 ${pct(d.twoCardProbability)}`}。`), ...(info.backdoors || []).map(d => `${d.label} 到 river ${pct(d.twoCardProbability)}，需要连续补两张。`)].join('');
}

export function reviewHand(g) {
  if (!g.result) return { title: '本局结束后复盘', summary: '先完成这手牌，复盘会按每次行动时可见的信息计算。', decisions: [], takeaway: '行动前先判断 call 成本与 pot 大小。', disclaimer: MODEL_NOTE };
  const decisions = (g.heroDecisions || []).map((d, index) => {
    const cost = effectiveCall(d);
    const potOdds = cost > 0 ? cost / (d.pot + cost) : null;
    const opponents = Math.max(0, Math.min(7, typeof d.activePlayers === 'number' ? d.activePlayers - 1 : (d.opponents || []).filter(p => !p.folded).length));
    const capped = cost < (d.toCall || 0);
    const sidePot = capped || (d.opponents || []).some(p => p.allIn);
    const arithmetic = cost > 0 ? `call ${chips(cost)} 后总 pot 为 ${chips(d.pot + cost)}，静态门槛 ${chips(cost)} ÷ ${chips(d.pot + cost)} = ${pct(potOdds)}。` : '此刻无需 call，check 成本为 0。';
    // The engine records a first bet as a raise; name it "bet" when nothing had been bet yet.
    const kind = d.action === 'raise' && d.currentBet === 0 ? 'bet' : d.action;
    let verdict;
    let reasoning;
    if (d.action === 'raise') {
      verdict = `${ACTIONS[kind]} 需要另算 fold 率`;
      reasoning = `你 ${actionWord(kind)} 至 ${chips(d.raiseTo ?? d.amount)}；call 门槛不能用来直接判断 ${actionWord(kind)}。需要结合对手 fold 概率、继续范围与后续投入。`;
    } else if (d.action === 'check') {
      verdict = 'Check 保留行动选择';
      reasoning = 'check 保留筹码；是否主动 bet 还取决于价值、保护与对手继续范围。';
    } else if (d.action === 'fold') {
      verdict = 'Fold 需结合对手范围';
      reasoning = '不再按均匀随机手牌给 fold 打分；先区分对手的价值牌、draw 和 bluff，再判断自己能否实现 equity。';
    } else {
      verdict = '比较价格、干净 outs 与范围';
      reasoning = '价格门槛不是你的 equity；draw 要区分下一张与两张成牌，成牌也可能输，后续付费和隐含赔率需另算。';
    }
    const caveat = sidePot ? '涉及短筹码或 side pot：上述分母暂把当前 pot 全部算入，实际必须只计你有资格争夺的 pot；此门槛可能偏低。' : '';
    const draw = outsInfo(d.hole, d.board);
    return {
      street: d.street, streetLabel: STREETS[d.street] || d.street, action: d.action, actionLabel: ACTIONS[kind] || d.action,
      verdict, explanation: `${arithmetic}${drawExplanation(draw)}${reasoning}${caveat}`,
      position: position(g, 0), pot: d.pot, toCall: cost, heroStack: d.heroStack, bettingLesson: bettingLesson(d), potOdds, opponents, sidePot, hole: [...d.hole], board: [...d.board], outs: draw,
    };
  });
  const net = g.result.heroNet ?? 0;
  return {
    title: `第 ${g.handNo} 手 · 算力复盘`,
    summary: `本局${net > 0 ? `净赢 ${chips(net)}` : net < 0 ? `净输 ${chips(-net)}` : '持平'} 筹码。输赢是本手结果；下列判断只用每次行动当时可见的信息。`,
    decisions,
    takeaway: '下一次 bet 前，分别点名：哪些更差成牌或 draw 可能付钱，哪些更好牌可能 fold 掉，被 raise 后怎么办。复盘里的「看当时的教学卡」会按当时牌面解释成牌机会、范围与价格。',
    disclaimer: MODEL_NOTE,
  };
}

export function exportHand(g) {
  const hero = g.players?.[0];
  const lines = [`查士丁尼的筹码 · 德州算力训练 · 第 ${g.handNo} 手`, `8 人桌 · 盲注 ${g.smallBlind}/${g.bigBlind} · BTN ${g.players?.[g.button]?.name || (g.button + 1)}`, '规则：无真实金钱，虚拟筹码。', ''];
  (g.players || []).forEach((p, seat) => {
    lines.push(`${seat + 1} 号位 ${p.name}${seat === 0 ? '（我）' : ''}，${position(g, seat)}：起始 ${g.startingStacks?.[seat] ?? '未知'} 筹码`);
  });
  lines.push('', `我的手牌：${cardsText(hero?.hole)}`, '行动记录：');
  let street;
  for (const [index, event] of (g.history || []).entries()) {
    if (event.street !== street) { street = event.street; lines.push(`【${STREETS[street] || street}】公共牌：${cardsText(event.board)}`); }
    if (event.type === 'street') continue;
    const actor = event.name || g.players?.[event.seat]?.name || '牌桌';
    const action = actionWord(event.type === 'raise' && event.bet === true ? 'bet' : event.type);
    const amount = event.type === 'raise' ? `至 ${chips(event.raiseTo ?? event.amount)}（本次投入 ${chips(event.amount || 0)}）` : (event.amount ? `${chips(event.amount)} 筹码` : '');
    const timing = Number.isFinite(event.decisionMs) && event.decisionMs >= 0 && event.decisionMs <= 120000 ? `；可见思考 ${(event.decisionMs / 1000).toFixed(1)} 秒` : '';
    lines.push(`#${index + 1} ${actor}${event.seat >= 0 ? `（${position(g, event.seat)}）` : ''} ${action}${amount ? ` ${amount}` : ''}${event.allIn ? '，all-in' : ''}；pot ${chips(event.pot || 0)}${timing}`);
  }
  lines.push('', `最终公共牌：${cardsText(g.board)}`);
  if (g.result?.showdown) {
    lines.push(`${STREET_NAMES.showdown}（仅仍在局中的玩家）：`);
    (g.players || []).filter(p => !p.folded).forEach(p => lines.push(`${p.name}：${cardsText(p.hole)}`));
  }
  if (g.result) {
    lines.push(`本局结果：${g.result.summary || '已结束'}`, `我的净收益：${g.result.heroNet >= 0 ? '+' : ''}${chips(g.result.heroNet || 0)} 筹码`);
    if (g.result.pots?.length > 1) g.result.pots.forEach((pot, i) => lines.push(`${i ? `Side pot ${i}` : 'Main pot'}：${chips(pot.amount)}；合资格位 ${pot.eligible.map(seat => seat + 1).join('、')}；赢家 ${(pot.winners || []).map(w => typeof w === 'number' ? g.players[w]?.name : w.name || g.players[w.seat]?.name).join('、')}`));
  } else lines.push('本局尚未结束。');
  lines.push('', '请按各次决策时的信息复盘我的 pot odds、call 门槛、outs 和 bet sizing；区分决策质量与结果运气。不要推断未公开的 fold 手牌，也不要把均匀随机手牌模型当成对手真实范围。思考时间仅记录页面活跃时长，容易受干扰，只是弱证据，不能直接映射成牌力。复盘请用中文写，但常用扑克术语按中文玩家的习惯直接用英文（如“UTG open，BTN 3-bet，我 call 了，flop 中了 set”）：fold、check、call、bet、raise、all-in、preflop、flop、turn、river、showdown、pair、two pair、trips、set、straight、flush、full house、flush draw、OESD、gutshot、pot、side pot、equity、outs、bluff、value bet、c-bet、3-bet、kicker；preflop 起手牌的“同花”写 suited（不是 flush）。');
  return lines.join('\n');
}

export function buildReviewPayload(g) {
  const publicPlayer = (p, seat) => ({ seat, name: p.name, position: position(g, seat), startingStack: g.startingStacks?.[seat], folded: p.folded });
  const readableCards = cards => (cards || []).map(cardText);
  let lastStreet = null, streetBet = 0, previousPot = null;
  const history = (g.history || []).map((e, index) => {
    if (e.street !== lastStreet) { lastStreet = e.street; streetBet = e.street === 'preflop' ? g.bigBlind : 0; }
    const kind = e.type === 'raise' && streetBet === 0 ? 'bet' : e.type;
    if (e.type === 'raise') streetBet = e.raiseTo ?? streetBet + (e.amount || 0);
    const delta = ['blind', 'call', 'raise'].includes(e.type) ? e.amount || 0 : ['refund', 'payout'].includes(e.type) ? -(e.amount || 0) : 0;
    const pot = e.type === 'payout' && previousPot !== null ? previousPot - (e.amount || 0) : e.pot;
    previousPot = pot;
    return { index, seat: e.seat, name: e.name, position: e.seat >= 0 ? position(g, e.seat) : null, street: e.street, type: e.type, kind, amount: e.amount, raiseTo: e.raiseTo, toCall: e.toCall, potBefore: pot - delta, pot, board: readableCards(e.board), allIn: e.allIn, ...(typeof e.decisionMs === 'number' && Number.isFinite(e.decisionMs) && e.decisionMs >= 0 && e.decisionMs <= 120000 ? { decisionMs: Math.round(e.decisionMs) } : {}) };
  });
  const decisionOrder = (d, actionIndex) => {
    const earlier = actionIndex === null ? [] : history.slice(0, actionIndex).filter(e => e.street === d.street && ['fold', 'check', 'call', 'raise'].includes(e.type));
    const acted = new Set(earlier.map(e => e.seat));
    const pending = Array.isArray(d.pendingAfterHero) ? d.pendingAfterHero : actionIndex !== null && d.opponents?.every(p => Number.isFinite(p.bet)) ? d.opponents.filter(p => !p.folded && !p.allIn && (p.bet < d.currentBet || !acted.has(p.seat))).map(p => p.seat).sort((a, b) => a - b) : null;
    return {
      heroPosition: position(g, 0),
      priorStreetActions: actionIndex === null ? null : earlier.map(e => `#${e.index + 1} ${e.name}（${e.position}）${e.kind === 'bet' ? 'bet' : actionWord(e.type)}${e.type === 'raise' ? ` 至 ${e.raiseTo ?? '未知'}` : e.amount ? ` ${e.amount}` : ''}${e.allIn ? '，all-in' : ''}`),
      pendingAfterHero: pending?.map(seat => ({ seat, name: g.players[seat]?.name, position: position(g, seat) })) ?? null,
    };
  };
  const keyLessons = new Set([0, ...(g.heroDecisions || []).map((d, index) => ({ index, pot: d.pot || 0 })).sort((a, b) => b.pot - a.pot).slice(0, 2).map(d => d.index)]);
  const decisionMath = (d, index) => {
    const callCost = effectiveCall(d), sidePot = callCost < (d.toCall || 0) || (d.opponents || []).some(p => p.allIn);
    const known = [...d.hole, ...d.board], unseenCardCount = 52 - known.length;
    const madeHand = d.board.length >= 3 ? evaluate(known) : null;
    let redraw = null;
    if ([3, 4].includes(d.board.length) && [2, 3].includes(madeHand?.category)) {
      const cards = Array.from({ length: 52 }, (_, c) => c).filter(c => !known.includes(c) && evaluate([...known, c]).category >= 6);
      redraw = { target: 'full house 或 quads', cards: readableCards(cards), outs: cards.length, oneCardProbability: cards.length / unseenCardCount, note: '只计下一张牌使当前 two pair、trips 或 set 升级的概率；未扣除未知对手牌，不保证获胜，公共牌成牌可能共享。' };
    }
    return {
      callCost, potAfterCall: d.pot + callCost, unseenCardCount, madeHand: madeHand ? describeHand(d.hole, d.board, madeHand.score) : null, redraw,
      callThreshold: callCost > 0 && !sidePot ? callCost / (d.pot + callCost) : null,
      callThresholdNote: sidePot ? '存在短筹码或 all-in 玩家，应按每个 pot 的资格分别计算，未提供统一门槛。' : callCost > 0 ? '概率为 0–1；仅限当前 pot 全部可争夺、忽略后续投入的 call 门槛，不是 Hero 的 equity。' : '当前无需付费 call，没有 call 的 equity 门槛。',
      draws: outsInfo(d.hole, d.board),
      ...(keyLessons.has(index) ? { rangeSensitivityExamples: teachingRanges(d.hole, d.board), bettingLesson: bettingLesson(d) } : {}),
    };
  };
  return {
    formatVersion: 2, handNo: g.handNo, cardFormat: '每张牌为点数加花色：2–10、J、Q、K、A；♠ 黑桃、♥ 红桃、♦ 方块、♣ 梅花。', blinds: [g.smallBlind, g.bigBlind], chipUnit: g.chipUnit || 1, button: g.button,
    actionOrder: { preflop: Array.from({ length: g.players.length }, (_, i) => (g.button + (g.players.length === 2 ? 0 : 3) + i) % g.players.length), postflop: Array.from({ length: g.players.length }, (_, i) => (g.button + 1 + i) % g.players.length), note: '这是基础座次顺序，已 fold 或 all-in 者跳过。实际先后以 history 的 index 递增为准；order.pendingAfterHero 是本次 Hero 行动前尚未回应的其他玩家，若 Hero raise 会重新开启行动。' },
    recordFormat: 'seat、history.index 与 actionIndex 从 0 开始，# 事件编号从 1 开始。decision.actionIndex 指向 history 中本次 Hero 行动，只有此前事件是行动时已知信息；order 已提取该决策前本街行动与待行动者。history.potBefore 为行动前 pot，pot 为事件后 pot，amount 为本次实际投入，raiseTo 为本街总额；kind=bet 是首次 bet，kind=raise 是 raise。decision.pot 为行动前 pot，amount 在 raise 时为本街总额，contributed 才是本次投入。推荐 bet size 须符合该决策 chipUnit、minRaiseTo、maxRaiseTo。math 中的概率用 0–1 表示；draws 只计算当时 straight draw 或 flush draw 的成牌概率，不等于获胜 equity。',
    players: (g.players || []).map(publicPlayer), heroHole: readableCards(g.players?.[0]?.hole), board: readableCards(g.board),
    timingNote: 'decisionMs为页面前台、牌桌可见且没有复盘或帮助弹窗时的行动等待毫秒数；刷新后重新计时。思考时间易受干扰，仅是弱证据，机器人节奏也含随机波动，不能直接映射成牌力或精确概率。',
    teaching: { source: PROBABILITY_SOURCE, focus: '成牌概率、起手牌对抗、位置与范围、价值目标、bluff 目标及给 draw 的价格；不能只复述 call 门槛。', matchupReferences: preflopReferences(g.players[0].hole), referenceNote: '本地在线来源快照，preflop 单挑、合法花色组合平均，平局折半；不代表指定花色、多人局或本手对手持牌。postflop 不提供未查证的 showdown equity。', categoryLabels: [...CATEGORY_LABELS] },
    history,
    decisions: (g.heroDecisions || []).map((d, index) => ({ actionIndex: Number.isInteger(d.actionIndex) ? d.actionIndex : null, order: decisionOrder(d, Number.isInteger(d.actionIndex) ? d.actionIndex : null), street: d.street, board: readableCards(d.board), hole: readableCards(d.hole), pot: d.pot, toCall: d.toCall, effectiveCall: effectiveCall(d), heroBet: d.heroBet, currentBet: d.currentBet, heroStack: d.heroStack, minRaiseTo: d.minRaiseTo, maxRaiseTo: d.maxRaiseTo, canRaise: d.canRaise, chipUnit: d.chipUnit || 1, activePlayers: d.activePlayers, action: d.action, amount: d.amount, contributed: d.contributed, raiseTo: d.raiseTo, math: decisionMath(d, index), opponents: (d.opponents || []).map(p => ({ seat: p.seat, name: p.name, position: position(g, p.seat), stack: p.stack, bet: p.bet, total: p.total, folded: p.folded, allIn: p.allIn })) })),
    modes: {
      squid: g.squidMode ? {
        enabled: true, rule: 'GPC 无限鱿鱼（Squid Multiplier）',
        unit: (g.tableLevel === 'kpc-squid' || g.bigBlind === 200 ? 500 : g.bigBlind * 5) * (g.squidRewardScale || 1),
        straddle: g.straddle || 0, round: g.squidRound, total: g.squidTotal, dealt: g.squidDealt,
        counts: (g.squidCounts || []).map((count, seat) => ({ seat, name: g.players[seat]?.name, count, value: g.squidValues?.[seat] || 0 })),
        settlement: g.squidSettlement || null,
        note: '只有赢下 main pot 才得鱼（split pot、side pot 不算；发两次以第一个牌面为准）。本轮第一个 pot 与最后一个 pot（剩 2 条时）各得 2 条；split pot 无人得鱼且下一手 +1 条。第 1–2 条 1 倍、第 3–4 条 2 倍、第 5–6 条 4 倍、第 7–8 条 6 倍、第 9 条起 8 倍。发完或只剩一人无鱼时结算：无鱼者分别向每个有鱼者支付其鱿鱼总价值。赏金/结算筹码独立于 pot，不要混为牌力结论。',
      } : null,
      runTwice: g.result?.runTwice ? {
        boards: (g.result.runs || []).map(run => readableCards(run.board)),
        note: 'all-in 后协商发两次，每个牌面各分一半 pot；两次发牌只降低波动，不改变单次 all-in 的期望，不能用单一牌面或最终分池结果评价决策。',
      } : null,
    },
    result: g.result ? { heroNet: g.result.heroNet, summary: g.result.summary, winners: g.result.winners, pots: g.result.pots, showdown: Boolean(g.result.showdown), runTwice: Boolean(g.result.runTwice), runs: g.result.runs ? g.result.runs.map(run => ({ board: readableCards(run.board), winners: run.winners })) : null } : null,
    showdownHands: g.result?.showdown ? (g.players || []).flatMap((p, seat) => p.folded ? [] : [{ seat, name: p.name, hole: readableCards(p.hole) }]) : [],
  };
}
