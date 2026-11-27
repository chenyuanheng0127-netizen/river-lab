// Action dock: decision context, fold / check-call / bet-raise, sizing slider and presets,
// pre-actions while waiting, and the end-of-hand summary.

import { legalActions } from '../core/engine.mjs';
import { potPreset } from '../core/sizing.mjs';
import { esc, money } from './format.mjs';

export function createDock(root, { onAct, onNext, onReview, sound }) {
  let state = null, amount = 0, selected = null, turnKey = '', pre = null;

  // The prompt is a row of facts. The dot between two of them holds on to the one before it, so a wrapped line never begins with it.
  const facts = (...list) => list.filter(Boolean).reduce((all, t) => `${all}${all.endsWith('）') ? '\u2060' : '\u00a0'}· ${t}`);

  // An invisible copy of the busiest layout (your turn) always sits in the dock and alone fixes its height:
  // live faces are laid over it (css/dock.css), so nothing they say can resize the table. Its prompt is as long
  // as a real one, so on a narrow screen it wraps where a real one would.
  const SIZER = `<div class="dock-face mode-turn dock-sizer" aria-hidden="true" inert>
    <div class="dock-context"><div class="headline"><i></i>轮到你了</div><div class="detail">${facts('Call <b>88,800</b>', 'Pot <b>188,800</b>', '需要 <b>28.8%</b> equity')}</div><div class="size-note">${facts('Call 88,800 + raise 188,800', '约 100% pot')}</div></div>
    <div class="dock-buttons"><button class="act-btn fold">Fold<small>0</small></button><button class="act-btn call">Call<small>0</small></button><button class="act-btn raise">Raise to<small>0</small></button></div>
    <div class="dock-sizing"><div class="size-row"><input class="size-input"><input class="slider" type="range"></div>
      <div class="presets">${['2.2BB', '2.5BB', '3BB', '4BB', 'Pot', 'All-in'].map(t => `<button class="preset">${t}</button>`).join('')}</div></div></div>`;
  root.innerHTML = `<div class="dock" id="dockInner">${SIZER}</div>`;
  const dock = root.firstElementChild;

  // The dock keeps one height in every state, so the table above it never rescales.
  // Content lives in a "face": a new kind of state cross-fades in, the same kind updates in place.
  let current = null, currentMode = '';
  function face(mode, html) {
    if (current && mode === currentMode) { current.innerHTML = html; return current; }
    const next = document.createElement('div');
    next.className = `dock-face mode-${mode}`;
    next.innerHTML = html;
    if (current) {
      const old = current;
      old.classList.add('leaving'); old.setAttribute('aria-hidden', 'true'); old.inert = true;
      const drop = () => old.remove();
      old.addEventListener('animationend', e => { if (e.target === old) drop(); });
      setTimeout(drop, 400);
      next.classList.add('entering');
      // child animations bubble too: only the face's own entrance ends the entering state
      next.addEventListener('animationend', e => { if (e.target === next) next.classList.remove('entering'); });
    }
    dock.appendChild(next);
    current = next; currentMode = mode;
    return next;
  }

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
      const q = potPreset(g, legal, 'pot'); if (q) add('Pot', q.raiseTo);
    } else if (preflop) {
      for (const m of [2.5, 3, 4]) add(`${m}×`, g.currentBet * m);
      const q = potPreset(g, legal, 'pot'); if (q) add('Pot', q.raiseTo);
    } else {
      for (const [key, label] of [['third', '⅓'], ['half', '½'], ['three', '¾'], ['pot', 'Pot'], ['double', '2×']]) {
        const q = potPreset(g, legal, key); if (q) add(label, q.raiseTo);
      }
    }
    add('All-in', legal.maxRaiseTo);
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
      return facts(`Call <b>${money(call)}</b>`, `Pot <b>${money(pot)}</b>`, `需要 <b>${(odds * 100).toFixed(1)}%</b> equity`);
    }
    return facts(`Pot <b>${money(pot)}</b>`, '可以免费 check', `Stack <b>${money(p.stack)}</b>`);
  }

  function render() {
    if (!state) return;
    const g = state.game;
    const legal = legalActions(g);
    const hero = g.players[0];
    dock.classList.toggle('my-turn', !!state.heroTurn);
    if (g.handNo === 0) {
      const f = face('lobby', `<div class="dock-context"><div class="headline"><i></i>${esc(state.lobbyTitle || '准备开始')}</div><div class="detail">${esc(state.lobbyDetail || '')}</div></div><div></div>
        <div class="complete-row" style="justify-content:flex-end">${state.isHost ? '<button class="btn primary" data-next>开始发牌 <kbd>Space</kbd></button>' : '<span class="muted">等待房主开始</span>'}</div>`);
      f.querySelector('[data-next]')?.addEventListener('click', onNext);
      return;
    }
    if (g.street === 'complete' && g.result) {
      if (state.pendingJoin) {
        face('complete', `<div class="dock-context"><div class="headline"><i></i>本手结束 · 即将入座</div><div class="detail">${esc(g.result.summary)}</div></div>
          <div class="complete-row"><span class="muted">下一手将为你发牌</span></div>
          <div class="complete-row" style="justify-content:flex-end"><span class="muted">等待房主发下一手</span></div>`);
        return;
      }
      const net = g.result.heroNet;
      const cls = net > 0 ? 'positive' : net < 0 ? 'negative' : '';
      const title = net > 0 ? `赢 ${money(net)}` : net < 0 ? `输 ${money(-net)}` : '持平';
      const f = face('complete', `<div class="dock-context"><div class="headline"><i></i>本手结束</div><div class="detail">${esc(g.result.summary)}</div></div>
        <div class="complete-row"><span class="result num ${cls}">${title}</span><span class="muted">${(net / g.bigBlind).toFixed(1)} BB</span></div>
        <div class="complete-row" style="justify-content:flex-end">
          <button class="btn secondary" data-review>复盘本手</button>
          ${state.isHost ? `<button class="btn primary" data-next>下一手 <kbd>Space</kbd></button>` : '<span class="muted">等待房主发下一手</span>'}
        </div>`);
      f.querySelector('[data-next]')?.addEventListener('click', onNext);
      f.querySelector('[data-review]')?.addEventListener('click', onReview);
      return;
    }
    if (g.street === 'runout') {
      face('runout', `<div class="dock-context"><div class="headline"><i></i>All-in · 发牌中</div><div class="detail">双方亮牌，逐张发出剩余公共牌</div></div><div></div><div></div>`);
      return;
    }
    if (!state.heroTurn) {
      if (state.pendingJoin) {
        const who = g.actor >= 0 ? g.players[g.actor].name : '';
        face('wait', `<div class="dock-context"><div class="headline"><i></i>已入座 · 下一手加入牌局</div>
          <div class="detail">${who ? `当前这手进行中（${esc(who)} 行动中），打完立即为你发牌。` : '当前这手结束后立即为你发牌。'}</div></div>
          <div class="pre-actions"></div><div class="dock-wait"></div>`);
        return;
      }
      const folded = hero.folded, allIn = hero.allIn;
      const who = g.actor >= 0 ? g.players[g.actor].name : '';
      const toCallNow = Math.max(0, g.currentBet - hero.bet);
      const options = folded || allIn ? [] : [
        ['checkfold', 'Check/Fold'], ['check', toCallNow ? 'Call ' + money(Math.min(toCallNow, hero.stack)) : 'Check'], ['callany', 'Call any'],
      ];
      const f = face('wait', `<div class="dock-context"><div class="headline"><i></i>${folded ? '你已 fold · 观察对手' : allIn ? '你已 all-in' : `${esc(who)} 行动中`}</div>
        <div class="detail">${folded ? '留意谁在施压、谁在 call：showdown 时对照他们的行动线。' : context(g, { toCall: toCallNow })}</div></div>
        <div class="pre-actions">${options.map(([key, label]) => `<button class="pre-action" data-pre="${key}" aria-pressed="${pre === key}"><span class="box"></span>${esc(label)}</button>`).join('')}</div>
        <div class="dock-wait"></div>`);
      f.querySelectorAll('[data-pre]').forEach(b => b.onclick = () => { pre = pre === b.dataset.pre ? null : b.dataset.pre; sound?.play('button'); render(); });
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
    const betWord = g.currentBet > 0 ? 'Raise to' : 'Bet';
    const t = legal.canRaise ? amountToSlider(amount, legal) : 0;
    const f = face('turn', `
      <div class="dock-context"><div class="headline"><i></i>轮到你了</div><div class="detail">${context(g, legal)}</div><div class="size-note" id="sizeNote">${legal.canRaise ? sizeNote(g, legal, amount) : '当前只能 call、check 或 fold。'}</div></div>
      <div class="dock-buttons">
        <button class="act-btn fold" data-act="fold" ${legal.toCall > 0 ? '' : 'disabled'}>Fold<kbd>F</kbd></button>
        <button class="act-btn call" data-act="call">${legal.toCall > 0 ? (allInCall ? 'Call all-in' : 'Call') : 'Check'}<small>${legal.toCall > 0 ? money(callAmount) : '免费'}</small><kbd>C</kbd></button>
        <button class="act-btn raise ${raiseIsAllIn ? 'allin' : ''}" data-act="raise" ${legal.canRaise ? '' : 'disabled'}>${raiseIsAllIn ? 'All-in' : betWord}<small>${legal.canRaise ? money(amount) : '—'}</small><kbd>R</kbd></button>
      </div>
      <div class="dock-sizing">
        <div class="size-row">
          <input class="size-input" id="sizeInput" type="number" inputmode="numeric" step="${legal.chipUnit || 10}" value="${amount}" ${legal.canRaise ? '' : 'disabled'} aria-label="Bet 或 raise 到">
          <input class="slider" id="sizeSlider" type="range" min="0" max="1000" value="${Math.round(t * 1000)}" style="--fill:${(t * 100).toFixed(1)}%" ${legal.canRaise ? '' : 'disabled'} aria-label="尺度">
        </div>
        <div class="presets">${presets.map((p, i) => `<button class="preset ${selected === i ? 'on' : ''} ${p.to >= legal.maxRaiseTo ? 'allin' : ''}" data-preset="${i}" title="${money(p.to)}">${esc(p.label)}</button>`).join('')}</div>
      </div>`);
    f.querySelectorAll('[data-act]').forEach(b => b.onclick = () => fire(b.dataset.act));
    f.querySelectorAll('[data-preset]').forEach(b => b.onclick = () => { const p = presets[Number(b.dataset.preset)]; selected = Number(b.dataset.preset); amount = p.to; sound?.play('button'); render(); });
    const input = f.querySelector('#sizeInput'), slider = f.querySelector('#sizeSlider');
    if (input) input.onchange = () => { const unit = legal.chipUnit || 10; let v = Math.round(Number(input.value) / unit) * unit; if (!Number.isFinite(v)) v = legal.minRaiseTo; amount = Math.max(legal.minRaiseTo, Math.min(legal.maxRaiseTo, v)); selected = null; render(); };
    if (input) input.onkeydown = e => { if (e.key === 'Enter') { input.onchange(); fire('raise'); } };
    if (slider) slider.oninput = () => { amount = sliderToAmount(Number(slider.value) / 1000, legal, legal.chipUnit || 10); selected = null; renderSizingOnly(g, legal); };
    if (slider) slider.onchange = () => render();
  }

  function renderSizingOnly(g, legal) {
    const root = current || dock;
    const input = root.querySelector('#sizeInput'), slider = root.querySelector('#sizeSlider');
    if (input) input.value = amount;
    if (slider) slider.style.setProperty('--fill', `${(amountToSlider(amount, legal) * 100).toFixed(1)}%`);
    const raiseBtn = root.querySelector('[data-act="raise"]');
    if (raiseBtn) { raiseBtn.querySelector('small').textContent = money(amount); raiseBtn.classList.toggle('allin', amount >= legal.maxRaiseTo); }
    const note = root.querySelector('#sizeNote'); if (note) note.textContent = sizeNote(g, legal, amount);
  }

  function sizeNote(g, legal, to) {
    const p = g.players[0];
    const put = to - p.bet;
    const potAfterCall = g.pot + legal.toCall;
    const extra = put - legal.toCall;
    const frac = extra / Math.max(1, potAfterCall);
    const bbs = to / Math.max(1, Math.max(g.bigBlind, g.straddle || 0));
    const allin = to >= legal.maxRaiseTo && 'All-in';
    if (g.street === 'preflop') return facts(`${legal.toCall ? 'Raise' : 'Bet'} to ${money(to)}（${bbs.toFixed(1)} ${g.straddle ? '× straddle' : 'BB'}）`, `投入 ${money(put)}`, allin);
    return facts(legal.toCall ? `Call ${money(legal.toCall)} + raise ${money(extra)}` : `Bet ${money(put)}`, `约 ${(frac * 100).toFixed(0)}% pot`, allin);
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

