// Lesson markup ("遇牌课堂"): exact draw odds, preflop matchups, example ranges and bet prices.
// Ported from earlier versions; numbers come from the cited local probability tables.
import { cardText } from '../core/cards.mjs';
import { legalActions } from '../core/engine.mjs';
import { contextualFacts, drawInfo, betMath, HAND_NAMES, PROBABILITY_SOURCE } from '../core/probability.mjs';
import { potPreset } from '../core/sizing.mjs';

const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pct = n => `${(n * 100).toFixed(1)}%`;

export function drawMarkup(hole, board) {
  const info = drawInfo(hole, board);
  if (!board.length) return '';
  if (board.length === 5) return '<p>河牌没有未来补牌，关注摊牌价值、对手价值范围和诈唬组合。</p>';
  return `${info.draws.length ? `<div class="prob-scroll"><table class="prob-table"><thead><tr><th>当前听牌</th><th>张数</th><th>下一张</th><th>看完两张</th></tr></thead><tbody>${info.draws.map(d => `<tr><td>${esc(d.label)}</td><td>${d.outs}</td><td>${pct(d.oneCardProbability)}</td><td>${d.twoCardProbability === null ? '—' : pct(d.twoCardProbability)}</td></tr>`).join('')}</tbody></table></div><p>去重后 ${info.outs} 张：${esc(info.cards.join(' '))}。两张概率只适用于能看到转牌和河牌。</p>` : '<p>没有当前统计的直接顺子或同花听牌；仍可能有对子提升、后门机会和摊牌价值。</p>'}${info.redraw ? `<p>${info.redraw.label}：${info.redraw.outs} 张，下一张 ${pct(info.redraw.oneCardProbability)}。${esc(info.redraw.note)}</p>` : ''}${info.backdoors.map(d => `<p>${esc(d.label)}：到河牌 ${pct(d.twoCardProbability)}，须连续两张共同帮助。</p>`).join('')}<p class="lesson-note">补中不保证赢；低同花、较小顺子及配对牌面，要检查脏补牌和对手反超。直接听牌百分比来自本地补牌表，后门与升级牌型使用精确组合公式。</p>`;
}


export function lessonMarkup(hole, board, context = {}, sizing = null) {
  const facts = contextualFacts(hole, board, context);
  const refs = facts.references.length ? `<div class="lesson-matchups">${facts.references.map(r => `<div><span>若对手拿 ${r.villain === '*' ? '均匀随机牌' : esc(r.villain)}</span><strong>${pct(r.equity)}</strong></div>`).join('')}</div><p class="lesson-note">你的翻前单挑摊牌权益，合法花色平均、平局折半。不是本手对手的持牌判断，也不是入池收益。</p>` : drawMarkup(hole, board);
  const rangeRows = facts.ranges.map(r => `<tr><td>${esc(r.label)}<small>${esc(r.range)}</small></td><td>${r.combos}</td><td>${r.equity === null ? `高牌 ${pct(r.currentCategories[0])}` : `权益 ${pct(r.equity)}`}</td></tr>`).join('');
  const candidate = facts.ranges[1];
  const targets = board.length ? `<p><b>当前更差的价值候选：</b>${esc(candidate.examples.behind.join('、') || '该示例未列出更差成牌')}。是否肯付钱还要看行动路径。</p><p><b>当前更强的组合：</b>${esc(candidate.examples.ahead.join('、') || '该示例未列出')}。诈唬只适用于其中有机会弃牌的部分；强牌也可能继续或反加。</p>${candidate.examples.draws.length ? `<p><b>可能的听牌：</b>${esc(candidate.examples.draws.join('、'))}。继续与否取决于价格、补牌质量和后手。</p>` : ''}` : '';
  const categoryRows = board.length ? `<table class="prob-table"><thead><tr><th>当前最强牌型</th>${facts.ranges.map(r=>`<th>${esc(r.label)}</th>`).join('')}</tr></thead><tbody>${HAND_NAMES.map((label,i)=>facts.ranges.some(r=>r.currentCategories[i]>0)?`<tr><td>${label}</td>${facts.ranges.map(r=>`<td>${pct(r.currentCategories[i])}</td>`).join('')}</tr>`:'').join('')}</tbody></table>` : '';
  const priceRows = sizing?.rows?.length ? `<details><summary>本手下注：取价值与诈唬的不同价格</summary><table class="prob-table"><thead><tr><th>新增下注</th><th>对手跟注门槛</th><th>零权益诈唬所需弃牌率</th></tr></thead><tbody>${sizing.rows.map(r => `<tr><td>${r.bet}</td><td>${pct(r.opponentCallThreshold)}</td><td>${pct(r.zeroEquityBluffFoldThreshold)}</td></tr>`).join('')}</tbody></table><p>${esc(sizing.note)}</p>${board.length < 5 ? `<p>假设对方只靠9张干净听花，下一张约${board.length === 3 ? '19.1%' : '19.6%'}；半池价格通常给25%门槛。翻牌直接看完两张约35%，不能混用。还要考虑对子补牌、隐含赔率与被反加。</p>` : '<p>河牌抓诈的门槛是跟注额/跟注后底池。只有当对手剩余范围里的诈唬比例足够时，抓诈才有依据。</p>'}</details>` : '';
  return `<h3>${esc(facts.title)}</h3><p class="lesson-cards">${esc(hole.map(cardText).join(' '))}${board.length ? ` · ${esc(board.map(cardText).join(' '))}` : ''}</p>${refs}<p>${esc(facts.tips[0])}</p><details><summary>结合位置、范围和下注看一层</summary>${facts.tips.slice(1).map(t=>`<p>${esc(t)}</p>`).join('')}<div class="prob-scroll"><table class="prob-table"><thead><tr><th>独立范围假设</th><th>组合</th><th>${board.length ? '当前组成' : '你的权益'}</th></tr></thead><tbody>${rangeRows}</tbody></table></div>${categoryRows}<p class="lesson-note">示例范围组合等权，已扣可见阻断，未按本手下注重新加权。翻后只计当前牌型，不给未查证的未来胜率。位置改变范围与权益实现，不改变固定两手牌的发牌胜率。</p>${targets}</details>${priceRows}<details class="lesson-source"><summary>数据来源与条件</summary><p><a href="${esc(PROBABILITY_SOURCE.source)}" target="_blank" rel="noopener noreferrer">${esc(PROBABILITY_SOURCE.credit)} ↗</a> · ${esc(PROBABILITY_SOURCE.license)} · 本地快照 ${esc(PROBABILITY_SOURCE.downloadedAt)}。</p><p>169类起手牌、28,561个有向单挑对抗，以及补牌表已随游戏保存，教学不做随机模拟。翻前为合法花色组合平均，不适用于指定花色精算或多人胜率。找不到可靠数据时不显示假精确数字。</p></details>`;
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
    sizing = { rows, note: '当前单挑首次下注，已检查最低额、筹码单位与双方可匹配后手。跟注门槛B/(P+2B)，纯诈唬门槛B/(P+B)，不意味着某尺度必然最优。' };
  }
  const position = g.players.length === 2 ? g.button === 0 ? 'BTN/SB' : 'BB' : ['BTN','SB','BB','UTG','UTG+1','LJ','HJ','CO'][(8 - g.button) % 8];
  return { context: { pot: g.pot, heroStack: hero.stack, toCall: legal.toCall, position }, sizing };
}

