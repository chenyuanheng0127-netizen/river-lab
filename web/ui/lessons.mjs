// Lesson markup ("遇牌课堂"): exact draw odds, preflop matchups, example ranges and bet prices.
// Ported from earlier versions; numbers come from the cited local probability tables.
import { cardText } from '../core/cards.mjs';
import { legalActions } from '../core/engine.mjs';
import { contextualFacts, drawInfo, betMath, HAND_NAMES, CATEGORY_LABELS, PROBABILITY_SOURCE } from '../core/probability.mjs';
import { potPreset } from '../core/sizing.mjs';

const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pct = n => `${(n * 100).toFixed(1)}%`;

export function drawMarkup(hole, board) {
  const info = drawInfo(hole, board);
  if (!board.length) return '';
  if (board.length === 5) return '<p>river 没有未来 outs，关注 showdown 价值、对手价值范围和 bluff 组合。</p>';
  return `${info.draws.length ? `<div class="prob-scroll"><table class="prob-table"><thead><tr><th>当前 draw</th><th>Outs</th><th>下一张</th><th>看完两张</th></tr></thead><tbody>${info.draws.map(d => `<tr><td>${esc(d.label)}</td><td>${d.outs}</td><td>${pct(d.oneCardProbability)}</td><td>${d.twoCardProbability === null ? '—' : pct(d.twoCardProbability)}</td></tr>`).join('')}</tbody></table></div><p>去重后 ${info.outs} 张：${esc(info.cards.join(' '))}。两张概率只适用于能看到 turn 和 river。</p>` : '<p>没有当前统计的直接 straight draw 或 flush draw；仍可能有 pair 提升、backdoor 机会和 showdown 价值。</p>'}${info.redraw ? `<p>${info.redraw.label}：${info.redraw.outs} 张，下一张 ${pct(info.redraw.oneCardProbability)}。${esc(info.redraw.note)}</p>` : ''}${info.backdoors.map(d => `<p>${esc(d.label)}：到 river ${pct(d.twoCardProbability)}，须连续两张共同帮助。</p>`).join('')}<p class="lesson-note">补中不保证赢；低 flush、较小 straight 及配对牌面，要检查脏 outs 和对手反超。直接 draw 百分比来自本地 outs 表，backdoor 与升级牌型使用精确组合公式。</p>`;
}


export function lessonMarkup(hole, board, context = {}, sizing = null) {
  const facts = contextualFacts(hole, board, context);
  const refs = facts.references.length ? `<div class="lesson-matchups">${facts.references.map(r => `<div><span>若对手拿 ${r.villain === '*' ? '均匀随机牌' : esc(r.villain)}</span><strong>${pct(r.equity)}</strong></div>`).join('')}</div><p class="lesson-note">你的 preflop 单挑 showdown equity，合法花色平均、平局折半。不是本手对手的持牌判断，也不是入池收益。</p>` : drawMarkup(hole, board);
  const rangeRows = facts.ranges.map(r => `<tr><td>${esc(r.label)}<small>${esc(r.range)}</small></td><td>${r.combos}</td><td>${r.equity === null ? `${HAND_NAMES[0]} ${pct(r.currentCategories[0])}` : `Equity ${pct(r.equity)}`}</td></tr>`).join('');
  const candidate = facts.ranges[1];
  const targets = board.length ? `<p><b>当前更差的价值候选：</b>${esc(candidate.examples.behind.join('、') || '该示例未列出更差成牌')}。是否肯付钱还要看行动路径。</p><p><b>当前更强的组合：</b>${esc(candidate.examples.ahead.join('、') || '该示例未列出')}。bluff 只适用于其中有机会 fold 的部分；强牌也可能继续或 raise。</p>${candidate.examples.draws.length ? `<p><b>可能的 draw：</b>${esc(candidate.examples.draws.join('、'))}。继续与否取决于价格、outs 质量和后手。</p>` : ''}` : '';
  const categoryRows = board.length ? `<table class="prob-table"><thead><tr><th>当前最强牌型</th>${facts.ranges.map(r=>`<th>${esc(r.label)}</th>`).join('')}</tr></thead><tbody>${CATEGORY_LABELS.map((label,i)=>facts.ranges.some(r=>r.currentCategories[i]>0)?`<tr><td>${label}</td>${facts.ranges.map(r=>`<td>${pct(r.currentCategories[i])}</td>`).join('')}</tr>`:'').join('')}</tbody></table>` : '';
  const priceRows = sizing?.rows?.length ? `<details><summary>本手 bet：取价值与 bluff 的不同价格</summary><table class="prob-table"><thead><tr><th>新增 bet</th><th>对手 call 门槛</th><th>零 equity bluff 所需 fold 率</th></tr></thead><tbody>${sizing.rows.map(r => `<tr><td>${r.bet}</td><td>${pct(r.opponentCallThreshold)}</td><td>${pct(r.zeroEquityBluffFoldThreshold)}</td></tr>`).join('')}</tbody></table><p>${esc(sizing.note)}</p>${board.length < 5 ? `<p>假设对方只靠 9 张干净的 flush outs，下一张约 ${board.length === 3 ? '19.1%' : '19.6%'}；半池价格通常给 25% 门槛。flop 直接看完两张约 35%，不能混用。还要考虑成 pair 的 outs、隐含赔率与被 raise。</p>` : '<p>river bluff catch 的门槛是 call 额/call 后的 pot。只有当对手剩余范围里的 bluff 比例足够时，bluff catch 才有依据。</p>'}</details>` : '';
  return `<h3>${esc(facts.title)}</h3><p class="lesson-cards">${esc(hole.map(cardText).join(' '))}${board.length ? ` · ${esc(board.map(cardText).join(' '))}` : ''}</p>${refs}<p>${esc(facts.tips[0])}</p><details><summary>结合位置、范围和 bet 看一层</summary>${facts.tips.slice(1).map(t=>`<p>${esc(t)}</p>`).join('')}<div class="prob-scroll"><table class="prob-table"><thead><tr><th>独立范围假设</th><th>组合</th><th>${board.length ? '当前组成' : '你的 equity'}</th></tr></thead><tbody>${rangeRows}</tbody></table></div>${categoryRows}<p class="lesson-note">示例范围组合等权，已扣可见阻断，未按本手的 bet 重新加权。postflop 只计当前牌型，不给未查证的未来 equity。位置改变范围与 equity 实现，不改变固定两手牌的发牌 equity。</p>${targets}</details>${priceRows}<details class="lesson-source"><summary>数据来源与条件</summary><p><a href="${esc(PROBABILITY_SOURCE.source)}" target="_blank" rel="noopener noreferrer">${esc(PROBABILITY_SOURCE.credit)} ↗</a> · ${esc(PROBABILITY_SOURCE.license)} · 本地快照 ${esc(PROBABILITY_SOURCE.downloadedAt)}。</p><p>169类起手牌、28,561个有向单挑对抗，以及 outs 表已随游戏保存，教学不做随机模拟。preflop 为合法花色组合平均，不适用于指定花色精算或多人 equity。找不到可靠数据时不显示假精确数字。</p></details>`;
}

export function liveContext(g) {
  const hero = g.players[0], legal = legalActions(g), others = g.players.slice(1).filter(p => !p.folded);
  let sizing = null;
  if (g.board.length && !legal.toCall && legal.canRaise && others.length === 1 && !others[0].allIn && g.pot > 0) {
    const rows = [], used = new Set();
    for (const preset of ['half', 'three', 'pot', 'all']) {
      const quote = potPreset(g, legal, preset);
      if (!quote) continue;
      const bet = quote.raiseTo - hero.bet;
      if (used.has(bet) || bet > others[0].stack) continue;
      used.add(bet); const math = betMath(g.pot, bet);
      rows.push({ bet, opponentCallThreshold: math.callerThreshold, zeroEquityBluffFoldThreshold: math.pureBluffFoldThreshold });
    }
    sizing = { rows, note: '当前单挑首次 bet，已检查最低额、筹码单位与双方可匹配后手。call 门槛 B/(P+2B)，纯 bluff 门槛 B/(P+B)，不意味着某尺度必然最优。' };
  }
  const position = g.players.length === 2 ? g.button === 0 ? 'BTN/SB' : 'BB' : ['BTN','SB','BB','UTG','UTG+1','LJ','HJ','CO'][(8 - g.button) % 8];
  return { context: { pot: g.pot, heroStack: hero.stack, toCall: legal.toCall, position }, sizing };
}

