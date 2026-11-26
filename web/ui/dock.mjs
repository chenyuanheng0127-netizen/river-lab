// Action dock: decision context, fold / check-call / bet-raise, sizing slider and presets,
// pre-actions while waiting, and the end-of-hand summary.

import { legalActions } from '../core/engine.mjs';
import { potPreset } from '../core/sizing.mjs';
import { esc, money } from './format.mjs';

export function createDock(root, { onAct, onNext, onReview, sound }) {
  let state = null, amount = 0, selected = null, turnKey = '', pre = null;

  root.innerHTML = '<div class="dock" id="dockInner"></div>';
  const dock = root.firstElementChild;

  function presetsFor(g, legal) {
    if (!legal.canRaise) return [];
    const unit = g.chipUnit || 10;
    const preflop = g.street === 'preflop';
    const raises = g.history.filter(h => h.street === 'preflop' && h.type === 'raise').length;
    const list = [];
    const add = (label, to) => {
      to = Math.round(to / unit) * unit;
      to = Math.max(legal.minRaiseTo, Math.min(legal.maxRaiseTo, to));
      if (!list.some(x => x.to === to)) list.push({ label, to });
    };
    if (preflop && raises === 0) {
      const base = Math.max(g.bigBlind, g.straddle || 0);
      const limpers = g.history.filter(h => h.street === 'preflop' && h.type === 'call').length;
      for (const m of [2.2, 2.5, 3, 4]) add(`${m}${g.straddle ? '×' : 'BB'}`, base * (m + limpers));
      const q = potPreset(g, legal, 'pot'); if (q) add('底池', q.raiseTo);
    } else if (preflop) {
      for (const m of [2.5, 3, 4]) add(`${m}×`, g.currentBet * m);
      const q = potPreset(g, legal, 'pot'); if (q) add('底池', q.raiseTo);
    } else {
      for (const [key, label] of [['third', '⅓'], ['half', '½'], ['three', '¾'], ['pot', '底池'], ['double', '2×']]) {
        const q = potPreset(g, legal, key); if (q) add(label, q.raiseTo);
      }
    }
    add('全下', legal.maxRaiseTo);
    return list.slice(0, 7);
  }

  function sliderToAmount(t, legal, unit) {
    const v = legal.minRaiseTo + (legal.maxRaiseTo - legal.minRaiseTo) * Math.pow(t, 2.2);
    return Math.min(legal.maxRaiseTo, Math.max(legal.minRaiseTo, Math.round(v / unit) * unit));
  }
  function amountToSlider(a, legal) {
    if (legal.maxRaiseTo <= legal.minRaiseTo) return 1;
    return Math.pow((a - legal.minRaiseTo) / (legal.maxRaiseTo - legal.minRaiseTo), 1 / 2.2);
  }

  function context(g, legal) {
    const p = g.players[0];
    const pot = g.pot;
    if (legal.toCall > 0) {
      const call = Math.min(legal.toCall, p.stack);
      const odds = call / (pot + call);
      return `需跟 <b>${money(call)}</b> · 底池 <b>${money(pot)}</b> · 赔率 <b>${(odds * 100).toFixed(1)}%</b>`;
    }
    return `底池 <b>${money(pot)}</b> · 可免费过牌 · 后手 <b>${money(p.stack)}</b>`;
  }

  function render() {
    if (!state) return;
    const g = state.game;
    const legal = legalActions(g);
    const hero = g.players[0];
    dock.classList.toggle('my-turn', !!state.heroTurn);
    if (g.handNo === 0) {
      dock.innerHTML = `<div class="dock-context"><div class="headline"><i></i>${esc(state.lobbyTitle || '准备开始')}</div><div class="detail">${esc(state.lobbyDetail || '')}</div></div><div></div>
        <div class="complete-row" style="justify-content:flex-end">${state.isHost ? '<button class="btn primary" data-next>开始发牌 <kbd>Space</kbd></button>' : '<span class="muted">等待房主开始</span>'}</div>`;
      dock.querySelector('[data-next]')?.addEventListener('click', onNext);
      return;
    }
    if (g.street === 'complete' && g.result) {
      const net = g.result.heroNet;
      const cls = net > 0 ? 'positive' : net < 0 ? 'negative' : '';
      const title = net > 0 ? `赢 ${money(net)}` : net < 0 ? `输 ${money(-net)}` : '持平';
      dock.innerHTML = `<div class="dock-context"><div class="headline"><i></i>本手结束</div><div class="detail">${esc(g.result.summary)}</div></div>
        <div class="complete-row"><span class="result num ${cls}">${title}</span><span class="muted">${(net / g.bigBlind).toFixed(1)} BB</span></div>
        <div class="complete-row" style="justify-content:flex-end">
          <button class="btn secondary" data-review>复盘本手</button>
          ${state.isHost ? `<button class="btn primary" data-next>下一手 <kbd>Space</kbd></button>` : '<span class="muted">等待房主发下一手</span>'}
        </div>`;
      dock.querySelector('[data-next]')?.addEventListener('click', onNext);
      dock.querySelector('[data-review]')?.addEventListener('click', onReview);
      return;
    }
    if (g.street === 'runout') {
      dock.innerHTML = `<div class="dock-context"><div class="headline"><i></i>全下 · 发牌中</div><div class="detail">双方亮牌，逐张发出剩余公共牌</div></div><div></div><div></div>`;
      return;
    }
    if (!state.heroTurn) {
      const folded = hero.folded, allIn = hero.allIn;
      const who = g.actor >= 0 ? g.players[g.actor].name : '';
      const toCallNow = Math.max(0, g.currentBet - hero.bet);
      const options = folded || allIn ? [] : [
        ['checkfold', '过牌/弃牌'], ['check', toCallNow ? '跟注 ' + money(Math.min(toCallNow, hero.stack)) : '过牌'], ['callany', '跟任何注'],
      ];
      dock.innerHTML = `<div class="dock-context"><div class="headline"><i></i>${folded ? '你已弃牌 · 观察对手' : allIn ? '你已全下' : `${esc(who)} 行动中`}</div>
        <div class="detail">${folded ? '留意谁在施压、谁在跟注：亮牌时对照他们的行动线。' : context(g, { toCall: toCallNow })}</div></div>
        <div class="dock-wait"></div>
        <div class="pre-actions">${options.map(([key, label]) => `<button class="pre-action" data-pre="${key}" aria-pressed="${pre === key}"><span class="box"></span>${esc(label)}</button>`).join('')}</div>`;
      dock.querySelectorAll('[data-pre]').forEach(b => b.onclick = () => { pre = pre === b.dataset.pre ? null : b.dataset.pre; sound?.play('button'); render(); });
      return;
    }
    // hero's turn
    const key = `${g.handNo}-${g.history.length}`;
    const presets = presetsFor(g, legal);
    if (key !== turnKey) {
      turnKey = key; selected = null;
      amount = legal.canRaise ? (presets.find(p => p.label === (g.street === 'preflop' ? '2.5BB' : '½'))?.to ?? presets[0]?.to ?? legal.minRaiseTo) : 0;
      if (g.street === 'preflop' && g.history.some(h => h.street === 'preflop' && h.type === 'raise')) amount = presets.find(p => p.label === '3×')?.to ?? amount;
    }
    const callAmount = Math.min(legal.toCall, hero.stack);
    const allInCall = legal.toCall > 0 && legal.toCall >= hero.stack;
    const raiseIsAllIn = legal.canRaise && amount >= legal.maxRaiseTo;
    const betWord = g.currentBet > 0 ? '加注到' : '下注';
    const t = legal.canRaise ? amountToSlider(amount, legal) : 0;
    dock.innerHTML = `
      <div class="dock-context"><div class="headline"><i></i>轮到你了</div><div class="detail">${context(g, legal)}</div></div>
      <div class="dock-buttons">
        <button class="act-btn fold" data-act="fold" ${legal.toCall > 0 ? '' : 'disabled'}>弃牌<kbd>F</kbd></button>
        <button class="act-btn call" data-act="call">${legal.toCall > 0 ? (allInCall ? '全下跟注' : '跟注') : '过牌'}<small>${legal.toCall > 0 ? money(callAmount) : '免费'}</small><kbd>C</kbd></button>
        <button class="act-btn raise ${raiseIsAllIn ? 'allin' : ''}" data-act="raise" ${legal.canRaise ? '' : 'disabled'}>${raiseIsAllIn ? '全下' : betWord}<small>${legal.canRaise ? money(amount) : '—'}</small><kbd>R</kbd></button>
      </div>
      <div class="dock-sizing">
        <div class="size-row">
          <input class="size-input" id="sizeInput" type="number" inputmode="numeric" step="${legal.chipUnit || 10}" value="${amount}" ${legal.canRaise ? '' : 'disabled'} aria-label="下注或加注到">
          <input class="slider" id="sizeSlider" type="range" min="0" max="1000" value="${Math.round(t * 1000)}" style="--fill:${(t * 100).toFixed(1)}%" ${legal.canRaise ? '' : 'disabled'} aria-label="尺度">
        </div>
        <div class="presets">${presets.map((p, i) => `<button class="preset ${selected === i ? 'on' : ''}" data-preset="${i}" title="${money(p.to)}">${esc(p.label)}</button>`).join('')}</div>
        <div class="size-note" id="sizeNote">${legal.canRaise ? sizeNote(g, legal, amount) : '当前只能跟注、过牌或弃牌。'}</div>
      </div>`;
    dock.querySelectorAll('[data-act]').forEach(b => b.onclick = () => fire(b.dataset.act));
    dock.querySelectorAll('[data-preset]').forEach(b => b.onclick = () => { const p = presets[Number(b.dataset.preset)]; selected = Number(b.dataset.preset); amount = p.to; sound?.play('button'); render(); });
    const input = dock.querySelector('#sizeInput'), slider = dock.querySelector('#sizeSlider');
    if (input) input.onchange = () => { const unit = legal.chipUnit || 10; let v = Math.round(Number(input.value) / unit) * unit; if (!Number.isFinite(v)) v = legal.minRaiseTo; amount = Math.max(legal.minRaiseTo, Math.min(legal.maxRaiseTo, v)); selected = null; render(); };
    if (input) input.onkeydown = e => { if (e.key === 'Enter') { input.onchange(); fire('raise'); } };
    if (slider) slider.oninput = () => { amount = sliderToAmount(Number(slider.value) / 1000, legal, legal.chipUnit || 10); selected = null; renderSizingOnly(g, legal); };
    if (slider) slider.onchange = () => render();
  }

  function renderSizingOnly(g, legal) {
    const input = dock.querySelector('#sizeInput'), slider = dock.querySelector('#sizeSlider');
    if (input) input.value = amount;
    if (slider) slider.style.setProperty('--fill', `${(amountToSlider(amount, legal) * 100).toFixed(1)}%`);
    const raiseBtn = dock.querySelector('[data-act="raise"]');
    if (raiseBtn) { raiseBtn.querySelector('small').textContent = money(amount); raiseBtn.classList.toggle('allin', amount >= legal.maxRaiseTo); }
    const note = dock.querySelector('#sizeNote'); if (note) note.textContent = sizeNote(g, legal, amount);
  }

  function sizeNote(g, legal, to) {
    const p = g.players[0];
    const put = to - p.bet;
    const potAfterCall = g.pot + legal.toCall;
    const extra = put - legal.toCall;
    const frac = extra / Math.max(1, potAfterCall);
    const bbs = to / Math.max(1, Math.max(g.bigBlind, g.straddle || 0));
    if (g.street === 'preflop') return `${legal.toCall ? '加注' : '下注'}到 ${money(to)}（${bbs.toFixed(1)} ${g.straddle ? '× 抓头' : 'BB'}）· 投入 ${money(put)}${to >= legal.maxRaiseTo ? ' · 全下' : ''}`;
    return `${legal.toCall ? `跟 ${money(legal.toCall)} 再加 ${money(extra)}` : `下注 ${money(put)}`} · 约 ${(frac * 100).toFixed(0)}% 底池${to >= legal.maxRaiseTo ? ' · 全下' : ''}`;
  }

  function fire(kind) {
    if (!state?.heroTurn) return;
    const g = state.game, legal = legalActions(g);
    if (kind === 'fold') { if (legal.toCall > 0) onAct('fold'); return; }
    if (kind === 'call') { onAct(legal.toCall > 0 ? 'call' : 'check'); return; }
    if (kind === 'raise' && legal.canRaise) onAct('raise', Math.max(legal.minRaiseTo, Math.min(legal.maxRaiseTo, amount)));
  }

  return {
    update(s) {
      const wasTurn = state?.heroTurn;
      state = s;
      // pre-actions fire the moment it becomes our turn
      if (s.heroTurn && !wasTurn && pre) {
        const legal = legalActions(s.game), choice = pre;
        pre = null;
        if (choice === 'checkfold') { onAct(legal.toCall > 0 ? 'fold' : 'check'); return; }
        if (choice === 'check' && legal.toCall === 0) { onAct('check'); return; }
        if (choice === 'callany') { onAct(legal.toCall > 0 ? 'call' : 'check'); return; }
      }
      if (!s.heroTurn && s.game.street === 'preflop' && s.game.history.length <= 3) pre = pre === 'check' ? null : pre;
      render();
    },
    key(e) {
      if (!state) return false;
      const k = e.key.toLowerCase();
      if (k === ' ' && (state.game.street === 'complete' || state.game.handNo === 0) && state.isHost) { onNext(); return true; }
      if (!state.heroTurn) return false;
      const g = state.game, legal = legalActions(g);
      if (k === 'f') { fire('fold'); return true; }
      if (k === 'c' || k === 'x') { fire('call'); return true; }
      if (k === 'r' || k === 'b' || k === 'enter') { fire('raise'); return true; }
      if ((k === 'arrowup' || k === 'arrowdown') && legal.canRaise) {
        const step = g.street === 'preflop' ? Math.max(g.bigBlind, g.straddle || 0) : Math.max(legal.chipUnit || 10, Math.round(g.pot * 0.1 / 10) * 10);
        amount = Math.max(legal.minRaiseTo, Math.min(legal.maxRaiseTo, amount + (k === 'arrowup' ? step : -step)));
        selected = null; render(); return true;
      }
      if (/^[1-7]$/.test(k)) {
        const presets = presetsFor(g, legal), p = presets[Number(k) - 1];
        if (p) { amount = p.to; selected = Number(k) - 1; render(); return true; }
      }
      return false;
    },
    clearPre() { pre = null; },
  };
}

