// Right rail: coach (decision maths, quiz, lesson), live feed, quick reads of the table.
import { legalActions, positionOf } from '../core/engine.mjs';
import { trainingChallenges } from '../core/coach.mjs';
import { drawInfo } from '../core/probability.mjs';
import { getBoardTable, equityVsRanges } from '../core/boards.mjs';
import { rangesFor } from '../core/ranges.mjs';
import { comboEquityVsRanges } from '../core/preflop.mjs';
import { comboIndex, classOf, className, describeScore, scoreCards } from '../core/cards.mjs';
import { OPEN_PCT } from '../core/preflop.mjs';
import { summarize, describeTendencies } from '../core/stats.mjs';
import { lessonMarkup, liveContext } from './lessons.mjs';
import { esc, money, pct, miniCard, actionLabel, initials, toneOf } from './format.mjs';

const STREET = { preflop: '翻牌前', flop: '翻牌', turn: '转牌', river: '河牌', complete: '结算' };

export function createRail(root, { tabsRoot, onAnswer, getAnswered, onOpenLesson, lessonSeen, showRangeEquity = () => false }) {
  let tab = 'coach', state = null, shownIndex = -1, quizChoice = 0, quizTurn = '', lessonOpen = true, lessonKey = '';
  const extras = new Map();
  const bindTabs = () => tabsRoot.querySelectorAll('[data-rail]').forEach(b => b.onclick = () => { tab = b.dataset.rail; tabsRoot.querySelectorAll('[data-rail]').forEach(x => x.classList.toggle('active', x === b)); render(); });
  bindTabs();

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
        strengthLine = `${describeScore(scoreCards([...hero.hole, ...g.board]))}`;
      } else {
        const cls = classOf(hero.hole[0], hero.hole[1]);
        meter = 1 - OPEN_PCT[cls];
        strengthLine = `${className(cls)} · 起手牌前 ${Math.max(1, Math.round(OPEN_PCT[cls] * 100))}%`;
      }
    }
    const draws = g.board.length >= 3 && g.board.length < 5 ? drawInfo(hero.hole, g.board) : null;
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

  function coachHTML() {
    const g = state.game;
    if (!g.handNo) return `<div class="panel"><div class="panel-head"><span class="panel-title"><b>教练</b>Coach</span></div><p class="math-note">发牌后，这里会实时给出底池赔率、补牌概率和练习题。</p></div>`;
    const hero = g.players[0];
    if (g.street === 'complete' && g.result) return resultHTML(g);
    const m = heroMath(g);
    const myTurn = state.heroTurn;
    const cells = [
      ['底池', `${money(m.pot)}<small>${(m.pot / g.bigBlind).toFixed(1)}BB</small>`, false],
      [m.call > 0 ? '需跟注' : '跟注', m.call > 0 ? money(m.call) : '免费', false],
      ['跟注所需胜率', m.odds === null ? '—' : pct(m.odds, 1), m.odds !== null],
      [m.mdf === null ? 'SPR' : '最小防守频率', m.mdf === null ? (m.spr ? m.spr.toFixed(1) : '—') : pct(m.mdf, 0), false],
    ];
    const meter = m.meter === null ? '' : `<div class="strength-meter"><div class="bar"><i style="width:${(m.meter * 100).toFixed(0)}%"></i></div><div class="legend"><span>${esc(m.strengthLine)}</span><span>${g.board.length >= 3 ? `对随机手牌 ${pct(m.meter)}` : ''}</span></div></div>`;
    const rangeLine = m.rangeEq ? `<div class="draw-row" style="margin-top:10px;border:1px solid rgba(128,220,170,.25)"><span>模型估计 · 对${m.rangeEq.players > 1 ? ` ${m.rangeEq.players} 人` : '手'}公开范围</span><b class="positive">${pct(m.rangeEq.value, 1)}</b><span>${m.odds !== null ? (m.rangeEq.value >= m.odds ? '高于所需' : '低于所需') : '摊牌胜率'}</span></div>` : '';
    const drawRows = m.draws?.draws?.length ? `<div class="draw-list">${m.draws.draws.map(d => `<div class="draw-row"><span>${esc(d.label)}</span><b>${d.outs} 张</b><span>下一张 ${pct(d.oneCardProbability, 1)}${d.twoCardProbability !== null ? ` · 到河 ${pct(d.twoCardProbability, 1)}` : ''}</span></div>`).join('')}</div>` : '';
    let note = '';
    if (myTurn && m.call > 0 && m.odds !== null) note = `跟注 ${money(m.call)} 赢 ${money(m.pot)}：你的真实胜率（对<b>对手这条行动线</b>的范围）至少要 <b>${pct(m.odds, 1)}</b>。${m.draws?.draws?.length && g.board.length === 3 ? '翻牌的"到河"概率只在不用再付钱时成立。' : ''}`;
    else if (myTurn && m.legal.canRaise && g.board.length) note = '先想清楚：下注想让哪些更差的牌跟？哪些更好的牌会弃？被加注怎么办？';
    else if (!myTurn && !hero.folded && g.street !== 'complete') note = '对手行动中。注意他们的下注尺度与行动顺序。';
    else if (hero.folded && g.street !== 'complete') note = '你已弃牌。看看谁在施压、谁在跟：摊牌时对照他们的行动线。';
    const math = `<div class="panel"><div class="panel-head"><span class="panel-title"><b>本手数学</b>${STREET[g.street] || ''}</span>${myTurn ? '<span class="topic-tag">轮到你</span>' : ''}</div>
      <div class="math-grid">${cells.map(([k, v, hl]) => `<div class="math-cell ${hl ? 'hl' : ''}"><span>${k}</span><b class="num">${v}</b></div>`).join('')}</div>
      ${meter}${rangeLine}${drawRows}${note ? `<p class="math-note">${note}</p>` : ''}</div>`;
    return math + quizHTML() + lessonHTML();
  }

  function resultHTML(g) {
    const r = g.result, net = r.heroNet;
    const top = [...(r.winners || [])].sort((a, b) => b.amount - a.amount);
    const rows = top.map(w => {
      const ev = r.evaluations?.find(e => e.seat === w.seat);
      return `<div class="draw-row"><span>${esc(w.seat === 0 ? '你' : g.players[w.seat]?.name || w.name)}</span><b>+${money(w.amount)}</b><span>${esc(r.showdown ? ev?.description || '' : '对手弃牌')}</span></div>`;
    }).join('');
    const shows = r.showdown ? (r.evaluations || []).filter(e => !top.some(w => w.seat === e.seat)).map(e => `<div class="draw-row"><span>${esc(e.seat === 0 ? '你' : g.players[e.seat]?.name)}</span><b class="muted">亮牌</b><span>${esc(e.description || e.name)}</span></div>`).join('') : '';
    return `<div class="panel"><div class="panel-head"><span class="panel-title"><b>本手结果</b>第 ${g.handNo} 手</span></div>
      <div class="math-grid"><div class="math-cell ${net > 0 ? 'hl' : ''}"><span>你的盈亏</span><b class="num ${net > 0 ? 'positive' : net < 0 ? 'negative' : ''}">${net > 0 ? '+' : ''}${money(net)}<small>${(net / g.bigBlind).toFixed(1)}BB</small></b></div>
      <div class="math-cell"><span>总底池</span><b class="num">${money(r.totalPot)}</b></div></div>
      <div class="draw-list">${rows}${shows}</div>
      <p class="math-note">复盘里可以动画回放、看每个决定当时的赔率，摊牌时还会对照对手的真实手牌算出你当时的实际胜率。</p></div>`;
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
      <div class="quiz-prompt">${esc(q.prompt)}</div>
      <div class="quiz-input"><input id="quizAnswer" type="number" inputmode="decimal" placeholder="心算后输入" ${answered ? 'disabled' : ''} value="${answered ? esc(answered.value) : ''}"><span class="unit">${esc(q.unit)}</span><button class="btn small secondary" data-quiz-check ${answered ? 'disabled' : ''}>验证</button></div>
      ${answered ? `<div class="quiz-feedback ${answered.correct ? '' : 'wrong'}">${answered.correct ? '✓ 正确。' : '再想想。'}${esc(q.explanation)}</div>` : ''}</div>`;
  }

  function lessonHTML() {
    const g = state.game;
    if (!state.heroTurn) return '';
    const key = `${g.handNo}-${g.street}`;
    if (key !== lessonKey) { lessonKey = key; lessonOpen = lessonSeen() !== key; if (lessonOpen) lessonSeen(key); }
    let body = '';
    try { const { context, sizing } = liveContext(g); body = lessonMarkup(g.players[0].hole, g.board, context, sizing); } catch (e) { console.warn('lesson unavailable', e); return ''; }
    return `<div class="panel"><div class="panel-head"><span class="panel-title"><b>遇牌课堂</b>本街</span><span><button class="link-btn" data-lesson-toggle>${lessonOpen ? '收起' : '展开'}</button> · <button class="link-btn" data-lesson-dialog>大图 ↗</button></span></div>
      ${lessonOpen ? `<div class="lesson-body">${body}</div>` : '<p class="lesson-note">本街的补牌、范围组成与价格分析已收起。</p>'}</div>`;
  }

  function feedHTML() {
    const g = state.game;
    if (!g.handNo) return '<div class="panel"><p class="math-note">牌桌动态会在发牌后出现。</p></div>';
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
    return `<div class="panel"><div class="panel-head"><span class="panel-title"><b>第 ${g.handNo} 手</b>Live</span></div><div class="feed">${html}</div></div>`;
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
    return `<div class="panel"><div class="panel-head"><span class="panel-title"><b>本桌观察</b>VPIP / PFR</span></div>${rows}<p class="lesson-note" style="margin-top:8px">只统计亲眼看到的行动。完整数据见「对手」页。</p></div>`;
  }

  function render() {
    if (!state) return;
    const scroll = root.scrollTop;
    const extra = extras.get(tab);
    root.innerHTML = extra ? extra.html(state) : tab === 'coach' ? coachHTML() : tab === 'feed' ? feedHTML() : tableHTML();
    if (extra) { extra.bind(root); return; }
    root.scrollTop = tab === 'feed' ? root.scrollHeight : scroll;
    root.querySelector('[data-quiz-next]')?.addEventListener('click', () => { quizChoice++; render(); });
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
    root.querySelector('[data-quiz-check]')?.addEventListener('click', check);
    const input = root.querySelector('#quizAnswer');
    if (input) input.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') check(); };
    root.querySelector('[data-lesson-toggle]')?.addEventListener('click', () => { lessonOpen = !lessonOpen; render(); });
    root.querySelector('[data-lesson-dialog]')?.addEventListener('click', () => { try { const g = state.game; const { context, sizing } = liveContext(g); onOpenLesson(lessonMarkup(g.players[0].hole, g.board, context, sizing)); } catch { /* ignore */ } });
  }

  return {
    addTab({ key, label, html, bind, first = false }) {
      extras.set(key, { html, bind });
      const b = document.createElement('button');
      b.className = 'rail-tab'; b.dataset.rail = key; b.textContent = label;
      if (first) tabsRoot.prepend(b); else tabsRoot.append(b);
      bindTabs();
    },
    update(s) {
      if (['chatInput', 'rsBB', 'rsStack', 'rsTurn', 'rsAuto'].includes(document.activeElement?.id)) { state = s; return; }
      const focusQuiz = document.activeElement?.id === 'quizAnswer';
      const prevTurn = state ? `${state.game.handNo}-${state.game.history.length}-${state.heroTurn}` : '';
      state = s;
      const nowTurn = `${s.game.handNo}-${s.game.history.length}-${s.heroTurn}`;
      if (focusQuiz && prevTurn === nowTurn) return;
      render();
    },
    frame(index) { shownIndex = index; if (tab === 'feed') render(); },
  };
}
