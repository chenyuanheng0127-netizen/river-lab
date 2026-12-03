// Right rail: coach (decision maths, quiz, lesson), live feed, quick reads of the table.
import { legalActions, positionOf } from '../core/engine.mjs';
import { trainingChallenges } from '../core/coach.mjs';
import { drawInfo } from '../core/probability.mjs';
import { getBoardTable, equityVsRanges } from '../core/boards.mjs';
import { rangesFor } from '../core/ranges.mjs';
import { comboEquityVsRanges } from '../core/preflop.mjs';
import { comboIndex, classOf, className, describeHand, evaluate } from '../core/cards.mjs';
import { OPEN_PCT } from '../core/preflop.mjs';
import { summarize, describeTendencies } from '../core/stats.mjs';
import { icmEquities } from '../core/tournament.mjs';
import { lessonMarkup, liveContext } from './lessons.mjs';
import { esc, money, pct, miniCard, actionLabel, initials, toneOf, moveInk, capSentences } from './format.mjs';

const STREET = { preflop: '翻牌前', flop: '翻牌', turn: '转牌', river: '河牌', complete: '结算' };
const HAND_ZH = ['高牌', '一对', '两对', '三条', '顺子', '同花', '葫芦', '四条', '同花顺'];

function plainHandSummary(hole, board) {
  if (!hole || hole.length !== 2) return '等待发牌';
  if (board?.length >= 3) {
    const ev = evaluate([...hole, ...board]);
    if (ev.category === 8 && ev.kickers[0] === 14) return '皇家同花顺（最大牌型）';
    return HAND_ZH[ev.category] || '高牌';
  }
  const cls = classOf(hole[0], hole[1]);
  const nm = className(cls);
  const pctRank = Math.max(1, Math.round(OPEN_PCT[cls] * 100));
  if (nm === 'AA' || nm === 'KK' || nm === 'QQ' || nm === 'JJ') return `强口袋对子 ${nm}（起手前 ${pctRank}%）`;
  if (hole[0] % 13 === hole[1] % 13) return `口袋对子 ${nm}（起手前 ${pctRank}%）`;
  if (nm.endsWith('s')) return `同花起手 ${nm}（起手前 ${pctRank}%）`;
  return `普通起手 ${nm}（起手前 ${pctRank}%）`;
}

export function createRail(root, { tabsRoot, onAnswer, getAnswered, onOpenLesson, lessonSeen, onOpenCodex, showRangeEquity = () => false }) {
  let tab = 'coach', state = null, shownIndex = -1, quizChoice = 0, quizTurn = '', lessonOpen = true, lessonKey = '';
  const extras = new Map();
  const bindTabs = () => tabsRoot.querySelectorAll('[data-rail]').forEach(b => b.onclick = () => {
    tab = b.dataset.rail; tabsRoot.querySelectorAll('[data-rail]').forEach(x => x.classList.toggle('active', x === b));
    moveInk(tabsRoot, '.rail-tab.active'); render();
  });
  bindTabs();
  requestAnimationFrame(() => moveInk(tabsRoot, '.rail-tab.active', { instant: true }));
  new ResizeObserver(() => moveInk(tabsRoot, '.rail-tab.active', { instant: true })).observe(tabsRoot);

  function heroMath(g) {
    const hero = g.players[0], legal = legalActions(g);
    const pot = g.pot, call = Math.min(legal.toCall, hero.stack);
    const odds = call > 0 ? call / (pot + call) : null;
    const opponents = g.players.filter((p, i) => i > 0 && !p.folded);
    const eff = Math.min(hero.stack, Math.max(0, ...opponents.map(p => p.stack + p.bet - hero.bet)));
    const spr = pot > 0 ? Math.max(0, eff - call) / (pot + call) : 0;
    const mdf = legal.toCall > 0 ? Math.max(0, (pot - legal.toCall)) / Math.max(1, pot) : null;
    let strengthLine = '', meter = null;
    if (hero.hole?.length === 2) {
      if (g.board.length >= 3) {
        const t = getBoardTable(g.board), k = comboIndex(hero.hole[0], hero.hole[1]);
        meter = t.ehs[k];
        strengthLine = describeHand(hero.hole, g.board);
      } else {
        const cls = classOf(hero.hole[0], hero.hole[1]);
        meter = 1 - OPEN_PCT[cls];
        strengthLine = `${className(cls)} · 起手牌 Top ${Math.max(1, Math.round(OPEN_PCT[cls] * 100))}%`;
      }
    }
    const draws = hero.hole?.length === 2 && g.board.length >= 3 && g.board.length < 5 ? drawInfo(hero.hole, g.board) : null;
    // Optional: equity against the public range model of every live opponent (the same model the bots use).
    let rangeEq = null;
    if (showRangeEquity() && hero.hole?.length === 2 && !hero.folded && g.handNo > 0 && g.street !== 'complete') {
      try {
        const tracker = rangesFor(g, g.stats || []);
        const opp = g.players.map((p, i) => i).filter(i => i > 0 && !g.players[i].folded);
        const ranges = opp.map(i => tracker.weights[i]);
        const k = comboIndex(hero.hole[0], hero.hole[1]);
        rangeEq = { value: g.board.length >= 3 ? equityVsRanges(getBoardTable(g.board), k, ranges) : comboEquityVsRanges(k, ranges), players: opp.length };
      } catch { rangeEq = null; }
    }
    return { pot, call, odds, spr, mdf, eff, strengthLine, meter, draws, bigBlind: g.bigBlind, legal, rangeEq };
  }

  function tourneyHTML() {
    const t = state?.tournament;
    if (!t) return '';
    const g = state.game;
    const lv = t.schedule?.[t.levelIndex] || { level: 1, sb: g.smallBlind, bb: g.bigBlind, ante: g.ante || 0 };
    const nextIn = t.handsPerLevel < 90 ? Math.max(1, t.handsPerLevel - (t.handsPlayed % t.handsPerLevel)) : null;
    const bubble = !['cash', 'squid', 'headsup', 'collusion'].includes(t.format) && t.remaining <= t.paidPlaces + 2 && t.remaining > t.paidPlaces;
    let icmLine = '';
    if (bubble || (t.remaining <= t.paidPlaces && !['cash', 'squid', 'collusion'].includes(t.format))) {
      const stacks = g.players.map(p => (p.busted ? 0 : p.stack + p.total));
      const eq = icmEquities(stacks, t.payouts)[0] || 0;
      icmLine = `<div class="draw-row range-row"><span>${t.format === 'satellite' ? '卫星赛门票权益' : 'ICM 当前筹码折合奖金'}</span><b class="positive">$${money(Math.round(eq))}</b><span>${bubble ? '泡沫期保命优先' : '已进钱圈'}</span></div>`;
    }
    const huLine = t.huSeries ? ` · 单挑第 ${t.huSeries.round + 1}/${t.huSeries.opponents.length} 轮` : '';
    const pkoLine = t.format === 'pko' || t.format === 'mystery' ? `<div class="facts"><span>我的赏金<b class="num">$${money(t.bounties?.[0] || 0)}</b></span><span>已收赏金<b class="num">$${money(t.heroBountyCash || 0)}</b></span><span>淘汰人数<b class="num">${t.heroKnockouts || 0}</b></span></div>` : '';
    return `<div class="panel"><div class="panel-head"><span class="panel-title"><b>${esc(t.title)}</b>Lv.${lv.level}${huLine}</span>${bubble ? '<span class="topic-tag" style="background:#a32c33;color:#fff">泡沫期</span>' : ''}</div>
      <div class="facts"><span>剩余<b class="num">${t.remaining}/${t.fieldSize}</b></span><span>钱圈<b class="num">前 ${t.paidPlaces}</b></span><span>${nextIn ? `${nextIn} 手后涨盲` : '固定盲注'}</span></div>
      ${pkoLine}${icmLine}
      <p class="math-note">过关目标：<b>${esc(t.passGoal?.label || '')}</b></p></div>`;
  }

  function beginnerTip(g, m) {
    if (state.tutorialHint?.note) return state.tutorialHint.note;
    const hero = g.players[0];
    if (hero.folded) return '这手已经弃牌，顺便看看对面谁爱乱冲、谁拿到好牌才敢加注。';
    if (!g.board.length) {
      if (m.call > 0) return '有人加注时别急着跟烂牌：手里有大对子或同花大高张再跟。';
      return '没人加注时，拿到好牌可以主动下注造底池，垃圾牌直接弃牌不亏。';
    }
    if (m.draws?.draws?.length) return '你差一点就能凑成大牌，对手下注太贵就别硬追，便宜可以看下张。';
    if (m.call > 0) return '对手下注代表他可能真有牌，拿大对子以上再跟，没中牌直接放手。';
    return '公共牌发出后，记住同花大过顺子、三条大过两对，不确定随时点下方看图鉴。';
  }

  function coachHTML() {
    const g = state.game;
    const tPanel = tourneyHTML();
    const prefix = tPanel ? [{ key: 'tourney', html: tPanel }] : [];
    const stage = state.careerStage || state.tournament || null;
    const isBeginner = (stage?.id === '1-1' || stage?.tier === 'rookie' || stage?.tier === 'starter')
      && !state.settings?.showAdvancedMathInTutorial;
    if (!g.handNo) {
      return [...prefix, { key: 'intro', html: isBeginner
        ? `<div class="panel"><div class="panel-head"><span class="panel-title"><b>新手陪打手记</b>Danny</span></div><div class="beginner-card"><p class="beginner-tip">发牌后我会告诉你手里牌有多大、该怎么打。随时点下面翻看牌型大小图鉴。</p><button class="btn secondary small beginner-codex-btn" data-open-codex type="button">打开随身图鉴</button></div></div>`
        : `<div class="panel"><div class="panel-head"><span class="panel-title"><b>教练</b>Coach</span></div><p class="math-note">发牌后，这里会实时给出 pot odds、outs 概率和练习题。</p></div>` }];
    }
    const hero = g.players[0];
    if (g.street === 'complete' && g.result) return [...prefix, { key: 'result', html: resultHTML(g) }];
    const m = heroMath(g);
    const myTurn = state.heroTurn;

    if (isBeginner) {
      const handDesc = plainHandSummary(hero.hole, g.board);
      const drawNote = m.draws?.draws?.length
        ? m.draws.draws.map(d => `${d.label}（差 ${d.outs} 张可成牌）`).join(' · ')
        : '';
      const beginnerPanel = `<div class="panel"><div class="panel-head"><span class="panel-title"><b>新手陪打</b>${STREET[g.street] || ''}</span>${myTurn ? '<span class="topic-tag">轮到你</span>' : ''}</div>
        <div class="beginner-card">
          <div class="beginner-hand-badge">你当前手中：${esc(handDesc)}${drawNote ? `<br><small class="muted">${esc(drawNote)}</small>` : ''}</div>
          <div class="facts"><span>底池<b class="num">${money(m.pot)}</b></span>${m.call > 0 ? `<span>需跟注<b class="num">${money(m.call)}</b></span>` : '<span>可免费过牌</span>'}</div>
          <p class="beginner-tip"><b>Danny 提示：</b>${esc(beginnerTip(g, m))}</p>
          <button class="btn secondary small beginner-codex-btn" data-open-codex type="button">打开随身图鉴</button>
        </div></div>`;
      return [...prefix, { key: 'beginner', html: beginnerPanel }];
    }

    const big = v => String(v).replace('%', '<i>%</i>'), spr = m.spr ? m.spr.toFixed(1) : '—', bbs = `${(m.pot / g.bigBlind).toFixed(1)} BB`;
    const duel = m.call > 0 ? [['To call', money(m.call), false], ['所需 equity', big(pct(m.odds, 1)), myTurn]] : [['Pot', money(m.pot), false], ['SPR', spr, false]];
    const facts = m.call > 0 ? [['Pot', money(m.pot)], ['MDF', m.mdf === null ? '—' : pct(m.mdf, 0)], ['SPR', spr]] : [['To call', '免费'], ['Pot', bbs], ['有效筹码', money(m.eff)]];
    const meter = m.meter === null ? '' : `<div class="strength-meter"><div class="bar"><i style="width:${(m.meter * 100).toFixed(0)}%"></i></div><div class="legend"><span>${esc(m.strengthLine)}</span><span>${g.board.length >= 3 ? `vs 随机手牌 ${pct(m.meter)}` : ''}</span></div></div>`;
    const rangeLine = m.rangeEq ? `<div class="draw-row range-row"><span>模型估计 · vs ${m.rangeEq.players > 1 ? `${m.rangeEq.players} 人的` : '对手'}公开 range</span><b class="positive">${pct(m.rangeEq.value, 1)}</b><span>${m.odds !== null ? (m.rangeEq.value >= m.odds ? '高于所需' : '低于所需') : 'showdown equity'}</span></div>` : '';
    const drawRows = m.draws?.draws?.length ? `<div class="draw-list">${m.draws.draws.map(d => `<div class="draw-row"><span>${esc(d.label)}</span><b>${d.outs} outs</b><span>下一张 ${pct(d.oneCardProbability, 1)}${d.twoCardProbability !== null ? ` · 到 river ${pct(d.twoCardProbability, 1)}` : ''}</span></div>`).join('')}</div>` : '';
    let note = '';
    if (myTurn && m.call > 0 && m.odds !== null) note = `Call ${money(m.call)} 赢 ${money(m.pot)}：你的真实 equity（对<b>对手这条行动线</b>的 range）至少要 <b>${pct(m.odds, 1)}</b>。${m.draws?.draws?.length && g.board.length === 3 ? 'Flop 上"到 river"的概率只在不用再付钱时成立。' : ''}`;
    else if (myTurn && m.legal.canRaise && g.board.length) note = '先想清楚：bet 想让哪些更差的牌 call？哪些更好的牌会 fold？被 raise 怎么办？';
    else if (!myTurn && !hero.folded && g.street !== 'complete') note = '对手行动中。注意他们的 bet sizing 与行动顺序。';
    else if (hero.folded && g.street !== 'complete') note = '你已 fold。看看谁在施压、谁在 call：showdown 时对照他们的行动线。';
    const math = `<div class="panel"><div class="panel-head"><span class="panel-title"><b>本手数学</b>${STREET[g.street] || ''}</span>${myTurn ? '<span class="topic-tag">轮到你</span>' : ''}</div>
      <div class="duel">${duel.map(([k, v, hl]) => `<div class="${hl ? 'circled' : ''}"><span>${k}</span><b class="num">${v}</b></div>`).join('')}</div>
      <div class="facts">${facts.map(([k, v]) => `<span>${k}<b class="num">${v}</b></span>`).join('')}</div>
      ${meter}${rangeLine}${drawRows}${note ? `<p class="math-note">${note}</p>` : ''}
      <button class="btn secondary small beginner-codex-btn" data-open-codex-ranges type="button">打开 13×13 范围矩阵与赔率表</button></div>`;
    return [...prefix, { key: 'math', html: math }, { key: 'quiz', html: quizHTML() }, { key: 'lesson', html: lessonHTML() }].filter(x => x.html);
  }

  function resultHTML(g) {
    const r = g.result, net = r.heroNet;
    const top = [...(r.winners || [])].sort((a, b) => b.amount - a.amount);
    const rows = top.map(w => {
      const ev = r.evaluations?.find(e => e.seat === w.seat);
      return `<div class="draw-row"><span>${esc(w.seat === 0 ? '你' : g.players[w.seat]?.name || w.name)}</span><b>+${money(w.amount)}</b><span>${esc(r.showdown ? ev?.description || '' : '对手 fold')}</span></div>`;
    }).join('');
    const shows = r.showdown ? (r.evaluations || []).filter(e => !top.some(w => w.seat === e.seat)).map(e => `<div class="draw-row"><span>${esc(e.seat === 0 ? '你' : g.players[e.seat]?.name)}</span><b class="muted">Show</b><span>${esc(e.description || e.name)}</span></div>`).join('') : '';
    return `<div class="panel"><div class="panel-head"><span class="panel-title"><b>本手结果</b>第 ${g.handNo} 手</span></div>
      <div class="duel"><div class="${net > 0 ? 'circled' : ''}"><span>你的盈亏 · ${(net / g.bigBlind).toFixed(1)} BB</span><b class="num ${net < 0 ? 'negative' : ''}">${net > 0 ? '+' : ''}${money(net)}</b></div>
      <div><span>总底池</span><b class="num">${money(r.totalPot)}</b></div></div>
      <div class="draw-list">${rows}${shows}</div>
      <p class="math-note">复盘里可以动画回放、看每个决定当时的底池赔率，摊牌时还会对照对手的真实手牌算出你当时的实际胜率。</p></div>`;
  }

  function quizHTML() {
    const g = state.game;
    if (!state.heroTurn || !g.players[0].hole?.length) return '';
    let questions;
    try { questions = trainingChallenges(g); } catch (e) { console.warn('quiz unavailable', e); return ''; }
    if (!questions?.length) return '';
    const turn = `${g.handNo}-${g.history.length}`;
    if (turn !== quizTurn) { quizTurn = turn; quizChoice = 0; }
    const q = questions[quizChoice % questions.length];
    const answered = getAnswered()[q.id];
    return `<div class="panel" id="quizPanel"><div class="panel-head"><span class="topic-tag">${esc(q.topic)} · ${quizChoice % questions.length + 1}/${questions.length}</span><button class="link-btn" data-quiz-next>换一题 ↻</button></div>
      <div class="quiz-prompt">${capSentences(esc(q.prompt))}</div>
      <div class="quiz-input"><input id="quizAnswer" type="number" inputmode="decimal" placeholder="心算后输入" ${answered ? 'disabled' : ''} value="${answered ? esc(answered.value) : ''}"><span class="unit">${esc(q.unit)}</span><button class="btn small secondary" data-quiz-check ${answered ? 'disabled' : ''}>验证</button></div>
      ${answered ? `<div class="quiz-feedback ${answered.correct ? '' : 'wrong'}">${answered.correct ? '✓ 正确。' : '再想想。'}${capSentences(esc(q.explanation))}</div>` : ''}</div>`;
  }

  let lessonCache = { key: '', body: '' };
  function lessonHTML() {
    const g = state.game, hero = g.players[0];
    if (!hero.hole?.length || hero.folded || g.street === 'complete' || g.street === 'runout') return '';
    const key = `${g.handNo}-${g.street}-${hero.hole.join(',')}-${(g.board || []).join(',')}`;
    if (!state.heroTurn && lessonCache.key !== key) return '';   // appears with your first decision of the street, then stays
    if (key !== lessonKey) { lessonKey = key; lessonOpen = lessonSeen() !== key; if (lessonOpen) lessonSeen(key); }
    if (lessonCache.key !== key) {
      try { const { context, sizing } = liveContext(g); lessonCache = { key, body: capSentences(lessonMarkup(hero.hole, g.board, context, sizing)) }; }
      catch (e) { console.warn('lesson unavailable', e); return ''; }
    }
    return `<div class="panel"><div class="panel-head"><span class="panel-title"><b>遇牌课堂</b>${STREET[g.street] || '本街'}</span><span><button class="link-btn" data-lesson-toggle>${lessonOpen ? '收起' : '展开'}</button> · <button class="link-btn" data-lesson-dialog>大图 ↗</button></span></div>
      ${lessonOpen ? `<div class="lesson-body">${lessonCache.body}</div>` : '<p class="lesson-note">本街的 outs、range 组成与价格分析已收起。</p>'}</div>`;
  }

  function feedHTML() {
    const g = state.game;
    if (!g.handNo) return [{ key: 'feed', html: '<div class="panel"><p class="math-note">牌桌动态会在发牌后出现。</p></div>' }];
    const upto = Math.min(g.history.length - 1, shownIndex < 0 ? g.history.length - 1 : shownIndex);
    let html = '', street = '';
    for (let i = 0; i <= upto; i++) {
      const h = g.history[i];
      if (h.street !== street && h.street !== 'complete') {
        street = h.street;
        html += `<div class="feed-street">${STREET[street] || street}${h.board?.length ? `<span class="mini-board">${h.board.map(miniCard).join('')}</span>` : ''}</div>`;
      }
      if (['street', 'runout', 'run2'].includes(h.type)) continue;
      const name = h.seat === 0 ? '你' : g.players[h.seat]?.name || '';
      const cls = h.type === 'raise' ? 'raise' : h.type === 'payout' ? 'win' : h.type === 'fold' ? 'fold' : '';
      html += `<div class="feed-row ${h.seat === 0 ? 'me' : ''}"><b>${esc(name)}</b><span class="act ${cls}">${esc(actionLabel(h))}${h.type === 'blind' ? '' : ''}</span></div>`;
    }
    return [{ key: 'feed', html: `<div class="panel"><div class="panel-head"><span class="panel-title"><b>第 ${g.handNo} 手</b>Live</span></div><div class="feed">${html}</div></div>` }];
  }

  function tableHTML() {
    const g = state.game, stats = g.stats || [];
    const rows = g.players.map((p, i) => {
      if (i === 0) return '';
      const s = stats[i] ? summarize(stats[i]) : null;
      const notes = stats[i] ? describeTendencies(stats[i]) : ['—'];
      const ini = initials(p.name);
      return `<div class="opp-row"><span class="mini-avatar" style="--tone:${esc(toneOf(p))}">${esc(ini.text)}</span><div><div class="nm">${esc(p.name)} <span class="muted" style="font-weight:400;font-size:11px">${positionOf(g, i)}</span></div><div class="sub">${esc(notes.slice(0, 2).join(' · '))}</div></div>
        <div class="nums">${s && s.hands ? `${pct(s.vpip)} / ${pct(s.pfr)}<br><span class="muted">${s.hands} 手</span>` : '<span class="muted">新面孔</span>'}</div></div>`;
    }).join('');
    return [{ key: 'reads', html: `<div class="panel"><div class="panel-head"><span class="panel-title"><b>本桌观察</b>VPIP / PFR</span></div>${rows}<p class="lesson-note" style="margin-top:8px">只统计亲眼看到的行动。完整数据见「对手」页。</p></div>` }];
  }

  // Panels are keyed: a panel whose content changed is rewritten in place, a new one unfolds,
  // a finished one folds away. The rail never jumps.
  const written = new WeakMap();
  let renderedTab = '';
  const motion = () => !document.documentElement.classList.contains('reduced-motion') && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  function unfold(node) {
    if (!motion()) return;
    const h = node.offsetHeight;
    node.style.overflow = 'hidden';
    node.animate([{ height: '0px', opacity: 0, marginBottom: '-12px' }, { height: `${h}px`, opacity: 1, marginBottom: '0px' }], { duration: 340, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' })
      .finished.finally(() => { node.style.overflow = ''; });
  }
  function fold(node) {
    node.dataset.leaving = '1';
    if (!motion()) { node.remove(); return; }
    const h = node.offsetHeight;
    node.style.overflow = 'hidden';
    node.animate([{ height: `${h}px`, opacity: 1, marginBottom: '0px' }, { height: '0px', opacity: 0, marginBottom: '-12px' }], { duration: 260, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', fill: 'forwards' })
      .finished.then(() => node.remove(), () => node.remove());
  }
  function renderPanels(list) {
    const fresh = renderedTab !== tab;
    renderedTab = tab;
    if (fresh) root.innerHTML = '';
    const live = new Map([...root.querySelectorAll(':scope > .rail-item:not([data-leaving])')].map(n => [n.dataset.key, n]));
    let prev = null;
    for (const { key, html } of list) {
      let node = live.get(key);
      if (node) {
        live.delete(key);
        if (written.get(node) !== html) { node.innerHTML = html; written.set(node, html); }
      } else {
        node = document.createElement('section');
        node.className = 'rail-item'; node.dataset.key = key; node.innerHTML = html; written.set(node, html);
        prev ? prev.after(node) : root.prepend(node);
        if (fresh) node.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
        else unfold(node);
      }
      prev = node;
    }
    for (const node of live.values()) fold(node);
  }

  function render() {
    if (!state) return;
    const scroll = root.scrollTop;
    const extra = extras.get(tab);
    if (extra) { renderedTab = ''; root.innerHTML = extra.html(state); extra.bind(root); return; }
    renderPanels(tab === 'coach' ? coachHTML() : tab === 'feed' ? feedHTML() : tableHTML());
    root.scrollTop = tab === 'feed' ? root.scrollHeight : scroll;
    const next = root.querySelector('[data-quiz-next]'); if (next) next.onclick = () => { quizChoice++; render(); };
    const check = () => {
      const g = state.game;
      const questions = trainingChallenges(g), q = questions[quizChoice % questions.length];
      const raw = root.querySelector('#quizAnswer')?.value ?? '';
      if (raw.trim() === '') return;
      const value = Number(raw);
      if (!Number.isFinite(value)) return;
      const correct = Math.abs(value - q.answer) <= (q.unit === '%' ? 1 : 0.51);
      onAnswer(q.id, correct, value);
      render();
    };
    const checkBtn = root.querySelector('[data-quiz-check]'); if (checkBtn) checkBtn.onclick = check;
    const input = root.querySelector('#quizAnswer');
    if (input) input.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') check(); };
    const toggle = root.querySelector('[data-lesson-toggle]'); if (toggle) toggle.onclick = () => { lessonOpen = !lessonOpen; render(); };
    const big = root.querySelector('[data-lesson-dialog]');
    if (big) big.onclick = () => { try { const g = state.game; const { context, sizing } = liveContext(g); onOpenLesson(lessonMarkup(g.players[0].hole, g.board, context, sizing)); } catch { /* ignore */ } };
    const codexBtn = root.querySelector('[data-open-codex]');
    if (codexBtn) codexBtn.onclick = () => {
      if (onOpenCodex) onOpenCodex('hands');
      else if (typeof document !== 'undefined') document.dispatchEvent(new CustomEvent('codex:open', { detail: { tab: 'hands' } }));
    };
    const codexRangesBtn = root.querySelector('[data-open-codex-ranges]');
    if (codexRangesBtn) codexRangesBtn.onclick = () => {
      if (onOpenCodex) onOpenCodex('ranges');
      else if (typeof document !== 'undefined') document.dispatchEvent(new CustomEvent('codex:open', { detail: { tab: 'ranges' } }));
    };
  }

  let dirtyWhileHidden = false;
  function isRailHidden() {
    if (typeof getComputedStyle !== 'function') return false;
    const panel = root.closest?.('.rail-panel');
    return Boolean(panel && getComputedStyle(panel).display === 'none');
  }
  function flushIfVisible() {
    if (dirtyWhileHidden && state && !isRailHidden()) {
      dirtyWhileHidden = false;
      render();
    }
  }
  if (typeof ResizeObserver === 'function') {
    const ro = new ResizeObserver(entries => {
      if (entries[0]?.contentRect?.width > 0) flushIfVisible();
    });
    ro.observe(root.closest?.('.rail-panel') || root);
  }

  return {
    addTab({ key, label, html, bind, first = false }) {
      extras.set(key, { html, bind });
      const b = document.createElement('button');
      b.className = 'rail-tab'; b.dataset.rail = key; b.textContent = label;
      if (first) tabsRoot.prepend(b); else tabsRoot.append(b);
      bindTabs(); moveInk(tabsRoot, '.rail-tab.active', { instant: true });
    },
    flush() {
      if (state && !isRailHidden()) { dirtyWhileHidden = false; render(); }
    },
    update(s) {
      if (['chatInput', 'rsBB', 'rsStack', 'rsTurn', 'rsAuto'].includes(document.activeElement?.id)) { state = s; return; }
      const focusQuiz = document.activeElement?.id === 'quizAnswer';
      const prevTurn = state ? `${state.game.handNo}-${state.game.history.length}-${state.heroTurn}` : '';
      state = s;
      const nowTurn = `${s.game.handNo}-${s.game.history.length}-${s.heroTurn}`;
      if (focusQuiz && prevTurn === nowTurn) return;
      if (isRailHidden()) { dirtyWhileHidden = true; return; }
      dirtyWhileHidden = false;
      render();
    },
    frame(index) {
      shownIndex = index;
      if (tab === 'feed') {
        if (isRailHidden()) { dirtyWhileHidden = true; return; }
        dirtyWhileHidden = false;
        render();
      }
    },
  };
}
