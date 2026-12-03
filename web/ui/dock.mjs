// Action dock: centered 2-row KPC-style controls — decision context on Row 1,
// fold / check-call / bet-raise + sizing rig centered on Row 2, plus wait, complete, and endgame states.

import { legalActions } from '../core/engine.mjs';
import { potPreset } from '../core/sizing.mjs';
import { esc, money } from './format.mjs';

export function createDock(root, { onAct, onBeforeAct, onNext, onReview, onShowBluff, onStageDone, onEndgameRetry, onEndgameBack, onEndgameNext, getGame, sound }) {
  let state = null, amount = 0, selected = null, turnKey = '', pre = null, locked = false, lockText = '';

  const facts = (...list) => list.filter(Boolean).reduce((all, t) => `${all}${all.endsWith('）') ? '\u2060' : '\u00a0'}· ${t}`);

  // Invisible 2-row copy of the turn layout locking the dock height (~136px) so the table never shifts mid-hand.
  const SIZER = `<div class="dock-face mode-turn dock-sizer" aria-hidden="true" inert>
    <div class="dock-context"><div class="headline"><i></i>轮到你了</div><div class="detail">${facts('跟注 <b>88,800</b>', '底池 <b>188,800</b>')}</div><div class="size-note">约 100% pot</div></div>
    <div class="dock-buttons"><button class="act-btn fold">弃牌<small>—</small></button><button class="act-btn call">跟注<small>0</small></button><button class="act-btn raise"><span class="act-label">加注到</span><small>0</small></button></div>
    <div class="dock-sizing"><div class="size-row"><input class="size-input"><input class="slider" type="range"></div>
      <div class="presets">${['2.2BB', '2.5BB', '3BB', '4BB', 'Pot', 'All-in'].map(t => `<button class="preset">${t}</button>`).join('')}</div></div></div>`;
  root.innerHTML = `<div class="dock" id="dockInner">${SIZER}</div>`;
  const dock = root.firstElementChild;

  let current = null, currentMode = '', currentExtraCls = '';
  function face(mode, html, extraCls = '') {
    if (current && mode === currentMode && extraCls === currentExtraCls) {
      current.innerHTML = html;
      return current;
    }
    const next = document.createElement('div');
    next.className = `dock-face mode-${mode}${extraCls ? ` ${extraCls}` : ''}`;
    next.innerHTML = html;
    if (current) {
      const old = current;
      old.querySelectorAll('[data-act], [data-preset]').forEach(b => { b.disabled = true; });
      if (state?.session?.settings?.animations === false) {
        old.remove();
      } else {
        old.classList.add('leaving'); old.setAttribute('aria-hidden', 'true'); old.inert = true;
        const drop = () => old.remove();
        old.addEventListener('animationend', e => { if (e.target === old) drop(); });
        setTimeout(drop, 400);
        next.classList.add('entering');
        next.addEventListener('animationend', e => { if (e.target === next) next.classList.remove('entering'); });
      }
    }
    dock.appendChild(next);
    current = next; currentMode = mode; currentExtraCls = extraCls;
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
      for (const m of [2.2, 2.5, 3, 4]) {
        const eff = +(m + limpers).toFixed(1);
        add(`${eff}${g.straddle ? '×' : 'BB'}`, base * (m + limpers));
      }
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
    const isBeginner = state?.careerStage?.id === '1-1'
      || state?.careerStage?.tier === 'rookie'
      || state?.careerStage?.tier === 'starter';
    const hideMath = (isBeginner && !state?.settings?.showAdvancedMathInTutorial)
      || (typeof document !== 'undefined' && document.body.classList.contains('mode-immersive') && !document.getElementById('view-table')?.classList.contains('coach-peek'));
    if (legal.toCall > 0) {
      const call = Math.min(legal.toCall, p.stack);
      const odds = call / Math.max(1, pot + call);
      return hideMath
        ? facts(`跟注 <b>${money(call)}</b>`, `底池 <b>${money(pot)}</b>`)
        : facts(`跟注 <b>${money(call)}</b>`, `底池 <b>${money(pot)}</b>`, `需要 <b>${(odds * 100).toFixed(1)}%</b> 胜率`);
    }
    return facts(`底池 <b>${money(pot)}</b>`, '可以过牌', `筹码 <b>${money(p.stack)}</b>`);
  }

  function raiseTitle(g, legal, val) {
    if (!legal.canRaise) return '加注';
    if (val >= legal.maxRaiseTo) return '全下 All-in';
    return g.currentBet > 0 ? '加注到' : '下注';
  }

  function render() {
    if (locked || state?.dealingLocked) {
      dock.classList.toggle('my-turn', false);
      const txt = lockText || state?.lockText || '发牌中 · 请稍候';
      const f = face('wait', `<div class="dock-context"><div class="headline"><i></i>${esc(txt)}</div><div class="detail">正在发牌，请稍候…</div></div><div class="pre-actions"></div>`, 'dealing-locked');
      f.querySelectorAll('[data-act], [data-preset]').forEach(b => { b.disabled = true; });
      return;
    }
    if (!state?.game) return;
    const g = state.game;
    const legal = legalActions(g);
    const hero = g.players[0];
    dock.classList.toggle('my-turn', !!state.heroTurn);

    if (state.endgameResult) {
      const er = state.endgameResult;
      const opt = er.matchedOpt || er.bestOpt || {};
      const grade = opt.grade || er.grade || 'A';
      const passed = er.passed !== undefined ? Boolean(er.passed) : ['S', 'A'].includes(grade);
      const stagePrefix = er.stageNo ? `第 ${er.stageNo}/${er.totalStages || 36} 关 · ` : '';
      const statusTag = passed ? '通关成功' : '闯关未过（需 A / S 级）';
      const evLine = opt.ev || (er.earned ? `奖励 +$${money(er.earned)}` : '');
      const note = opt.note || er.note || g.result?.summary || '';
      const hasNext = Boolean(er.nextPuzzle && onEndgameNext);
      const f = face('endgame', `
        <div class="dock-context">
          <div class="headline"><i></i>${esc(stagePrefix + statusTag)}</div>
          ${evLine ? `<div class="detail"><b>${esc(evLine)}</b></div>` : ''}
        </div>
        <div class="endgame-bar">
          <span class="endgame-grade grade-${esc(grade)}">${esc(grade)} 级</span>
          <div class="endgame-summary">
            <b>${esc(opt.label || (grade === 'S' ? '最优实战选择' : '实战结算完成'))}</b>
            <span>${esc(note)}</span>
          </div>
          <div class="endgame-actions">
            ${passed && hasNext
              ? `<button class="btn primary" data-endgame-next>下一关 · 第 ${(er.stageNo || 1) + 1} 关 →</button>
                 <button class="btn secondary" data-endgame-retry>重打本关</button>`
              : `<button class="btn primary" data-endgame-retry>重战本关</button>
                 ${hasNext && er.alreadyUnlockedNext ? `<button class="btn secondary" data-endgame-next>下一关 →</button>` : ''}`}
            <button class="btn secondary" data-endgame-back>选关地图</button>
          </div>
        </div>`);
      f.querySelector('[data-endgame-next]')?.addEventListener('click', () => onEndgameNext?.(er.nextPuzzle));
      f.querySelector('[data-endgame-retry]')?.addEventListener('click', () => onEndgameRetry?.());
      f.querySelector('[data-endgame-back]')?.addEventListener('click', () => onEndgameBack?.());
      return;
    }

    if (g.handNo === 0) {
      const f = face('lobby', `<div class="dock-context"><div class="headline"><i></i>${esc(state.lobbyTitle || '准备开始')}</div><div class="detail">${esc(state.lobbyDetail || '')}</div></div>
        <div class="complete-row">${state.isHost ? '<button class="btn primary" data-next>开始发牌 <kbd>Space</kbd></button>' : '<span class="muted">等待房主开始</span>'}</div>`);
      f.querySelector('[data-next]')?.addEventListener('click', onNext);
      return;
    }

    if (g.street === 'complete' && g.result) {
      if (state.pendingJoin) {
        face('complete', `<div class="dock-context"><div class="headline"><i></i>本手结束 · 即将入座</div><div class="detail">${esc(g.result.summary)}</div></div>
          <div class="complete-row"><span class="muted">下一手将为你发牌 · 等待房主发下一手</span></div>`);
        return;
      }
      const net = g.result.heroNet;
      const cls = net > 0 ? 'positive' : net < 0 ? 'negative' : '';
      const title = net > 0 ? `赢 ${money(net)}` : net < 0 ? `输 ${money(-net)}` : '持平';
      const canShowBluff = !g.result.showdown && g.result.winners?.some(w => w.seat === 0) && !g.result.voluntaryShows?.includes(0);
      const stageEnded = state.tournament && state.tournament.status !== 'playing';
      const f = face('complete', `<div class="dock-context"><div class="headline"><i></i>${stageEnded ? (state.tournament.status === 'passed' ? '本关已通过！' : '本关止步') : '本手结束'}</div><div class="detail">${esc(g.result.summary)}</div></div>
        <div class="complete-row">
          <span class="result num ${cls}">${title}</span>
          <span class="muted">${(net / Math.max(1, g.bigBlind)).toFixed(1)} BB</span>
          ${canShowBluff ? '<button class="btn secondary" data-show-bluff title="主动亮出底牌施压对手">亮牌 Show</button>' : ''}
          <button class="btn secondary" data-review>复盘本手</button>
          ${stageEnded
            ? `<button class="btn primary" data-stage-done>${state.tournament.status === 'passed' ? '查看结算 / 下一步 →' : '查看复盘并重战 →'}</button>`
            : state.isHost ? `<button class="btn primary" data-next>下一手 <kbd>Space</kbd></button>` : '<span class="muted">等待房主发下一手</span>'}
        </div>`);
      f.querySelector('[data-next]')?.addEventListener('click', onNext);
      f.querySelector('[data-review]')?.addEventListener('click', onReview);
      f.querySelector('[data-show-bluff]')?.addEventListener('click', () => onShowBluff?.());
      f.querySelector('[data-stage-done]')?.addEventListener('click', () => onStageDone?.());
      return;
    }

    if (g.street === 'runout') {
      face('runout', `<div class="dock-context"><div class="headline"><i></i>All-in · 发牌中</div><div class="detail">双方亮牌，逐张发出剩余公共牌</div></div>`);
      return;
    }

    if (!state.heroTurn) {
      if (state.pendingJoin) {
        const who = g.actor >= 0 ? g.players[g.actor].name : '';
        face('wait', `<div class="dock-context"><div class="headline"><i></i>已入座 · 下一手加入牌局</div>
          <div class="detail">${who ? `当前这手进行中（${esc(who)} 行动中），打完立即为你发牌。` : '当前这手结束后立即为你发牌。'}</div></div>
          <div class="pre-actions"></div>`);
        return;
      }
      const folded = hero.folded, allIn = hero.allIn;
      const who = g.actor >= 0 ? g.players[g.actor]?.name || '' : '';
      const toCallNow = Math.max(0, g.currentBet - hero.bet);
      const options = folded || allIn ? [] : [
        ['checkfold', '自动过/弃'],
        ['check', toCallNow ? `自动跟注 ${money(Math.min(toCallNow, hero.stack))}` : '自动过牌'],
        ['callany', '跟任何注'],
      ];
      const f = face('wait', `<div class="dock-context"><div class="headline"><i></i>${folded ? '你已弃牌 · 观察对手' : allIn ? '你已全下 All-in' : `${esc(who)} 行动中`}</div>
        <div class="detail">${folded ? '留意谁在施压、谁在跟注：摊牌时对照他们的行动线。' : context(g, { toCall: toCallNow })}</div></div>
        <div class="pre-actions">${options.map(([key, label]) => `<button class="pre-action" data-pre="${key}" aria-pressed="${pre === key}"><span class="box"></span>${esc(label)}</button>`).join('')}</div>`);
      f.querySelectorAll('[data-pre]').forEach(b => b.onclick = () => { pre = pre === b.dataset.pre ? null : b.dataset.pre; sound?.play('button'); render(); });
      return;
    }

    // hero's turn
    const sessionKey = g.sessionKey || '';
    const handId = g.handUid ?? g.handNo ?? 0;
    const histLen = g.history?.length ?? 0;
    const key = `${sessionKey}|${handId}|${histLen}`;
    const renderedMeta = { sessionKey, handId, histLen };
    const presets = presetsFor(g, legal);
    const hint = state.tutorialHint || null;
    if (key !== turnKey) {
      turnKey = key; selected = null;
      amount = legal.canRaise ? (presets.find(p => p.label === (g.street === 'preflop' ? '2.5BB' : '½'))?.to ?? presets[0]?.to ?? legal.minRaiseTo) : 0;
      if (g.street === 'preflop' && g.history.some(h => h.street === 'preflop' && h.type === 'raise')) amount = presets.find(p => p.label === '3×')?.to ?? amount;
      if (legal.canRaise && hint?.recommendPreset) {
        const hitIdx = presets.findIndex(p => p.label === hint.recommendPreset);
        if (hitIdx >= 0) { amount = presets[hitIdx].to; selected = hitIdx; }
      }
    }
    const callAmount = Math.min(legal.toCall, hero.stack);
    const allInCall = legal.toCall > 0 && legal.toCall >= hero.stack;
    const raiseIsAllIn = legal.canRaise && amount >= legal.maxRaiseTo;
    const raiseWord = raiseTitle(g, legal, amount);
    const t = legal.canRaise ? amountToSlider(amount, legal) : 0;
    const recFold = hint?.recommendAct === 'fold' ? 'tut-recommend' : '';
    const recCall = hint?.recommendAct === 'call' || hint?.recommendAct === 'check' ? 'tut-recommend' : '';
    const recRaise = hint?.recommendAct === 'raise' || hint?.recommendAct === 'bet' ? 'tut-recommend' : '';

    const sizingHTML = legal.canRaise ? `
      <div class="dock-sizing">
        <div class="size-row">
          <input class="size-input" id="sizeInput" type="number" inputmode="numeric" step="${legal.chipUnit || 10}" value="${amount}" aria-label="下注或加注到">
          <input class="slider" id="sizeSlider" type="range" min="0" max="1000" value="${Math.round(t * 1000)}" style="--fill:${(t * 100).toFixed(1)}%" aria-label="加注尺度">
        </div>
        <div class="presets">${presets.map((p, i) => {
          const recP = hint?.recommendPreset === p.label ? 'tut-recommend' : '';
          return `<button class="preset ${selected === i ? 'on' : ''} ${p.to >= legal.maxRaiseTo ? 'allin' : ''} ${recP}" data-preset="${i}" title="${money(p.to)}">${esc(p.label)}</button>`;
        }).join('')}</div>
      </div>` : '';

    const f = face('turn', `
      <div class="dock-context">
        <div class="headline"><i></i>轮到你了</div>
        <div class="detail">${context(g, legal)}</div>
        ${legal.canRaise ? `<div class="size-note" id="sizeNote">${sizeNote(g, legal, amount)}</div>` : ''}
        ${(hint?.dockCue || hint?.note) ? `<span class="tut-dock-note">${esc(hint.dockCue || hint.note)}</span>` : ''}
      </div>
      <div class="dock-buttons">
        <button class="act-btn fold ${recFold}" data-act="fold" ${legal.toCall > 0 ? '' : 'disabled'}>弃牌<kbd>F</kbd></button>
        <button class="act-btn call ${recCall}" data-act="call">${legal.toCall > 0 ? (allInCall ? '跟注全下' : '跟注') : '过牌'}<small>${legal.toCall > 0 ? money(callAmount) : '免费'}</small><kbd>C</kbd></button>
        <button class="act-btn raise ${raiseIsAllIn ? 'allin' : ''} ${recRaise}" data-act="raise" ${legal.canRaise ? '' : 'disabled'}><span class="act-label">${raiseWord}</span><small>${legal.canRaise ? money(amount) : '—'}</small><kbd>R</kbd></button>
      </div>
      ${sizingHTML}`, legal.canRaise ? '' : 'no-raise');

    f.querySelectorAll('[data-act]').forEach(b => {
      b.onclick = () => fire(b.dataset.act, renderedMeta, b);
    });
    f.querySelectorAll('[data-preset]').forEach(b => b.onclick = () => { const p = presets[Number(b.dataset.preset)]; selected = Number(b.dataset.preset); amount = p.to; sound?.play('button'); render(); });
    const input = f.querySelector('#sizeInput'), slider = f.querySelector('#sizeSlider');
    if (input) input.onchange = () => { const unit = legal.chipUnit || 10; let v = Math.round(Number(input.value) / unit) * unit; if (!Number.isFinite(v)) v = legal.minRaiseTo; amount = Math.max(legal.minRaiseTo, Math.min(legal.maxRaiseTo, v)); selected = null; render(); };
    if (input) input.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); input.onchange(); fire('raise', renderedMeta); } };
    if (slider) slider.oninput = () => { amount = sliderToAmount(Number(slider.value) / 1000, legal, legal.chipUnit || 10); selected = null; renderSizingOnly(g, legal); };
    if (slider) slider.onchange = () => render();
  }

  function renderSizingOnly(g, legal) {
    const rootEl = current || dock;
    root.querySelectorAll('[data-preset].on').forEach(b => b.classList.remove('on'));
    const input = rootEl.querySelector('#sizeInput'), slider = rootEl.querySelector('#sizeSlider');
    if (input) input.value = amount;
    if (slider) slider.style.setProperty('--fill', `${(amountToSlider(amount, legal) * 100).toFixed(1)}%`);
    const raiseBtn = rootEl.querySelector('[data-act="raise"]');
    if (raiseBtn) {
      const lbl = raiseBtn.querySelector('.act-label');
      if (lbl) lbl.textContent = raiseTitle(g, legal, amount);
      const sm = raiseBtn.querySelector('small');
      if (sm) sm.textContent = money(amount);
      raiseBtn.classList.toggle('allin', amount >= legal.maxRaiseTo);
    }
    const note = rootEl.querySelector('#sizeNote');
    if (note) note.textContent = sizeNote(g, legal, amount);
  }

  function sizeNote(g, legal, to) {
    const p = g.players[0];
    const put = to - p.bet;
    const potAfterCall = g.pot + legal.toCall;
    const extra = put - legal.toCall;
    const frac = extra / Math.max(1, potAfterCall);
    const bbs = to / Math.max(1, Math.max(g.bigBlind, g.straddle || 0));
    const allin = to >= legal.maxRaiseTo && 'All-in';
    if (g.street === 'preflop') return facts(`${legal.toCall ? '加注到' : '下注到'} ${money(to)}（${bbs.toFixed(1)} ${g.straddle ? '× 抓头' : 'BB'}）`, `投入 ${money(put)}`, allin);
    return facts(legal.toCall ? `跟注 ${money(legal.toCall)} + 加注 ${money(extra)}` : `下注 ${money(put)}`, `约 ${(frac * 100).toFixed(0)}% 底池`, allin);
  }

  function fire(kind, expected, btn) {
    if (locked || state?.dealingLocked || !state?.heroTurn) return;
    if (btn && (btn.disabled || btn.closest('.leaving, [inert]'))) return;
    const g = state.game;
    if (!g) return;
    if (expected) {
      if ((g.sessionKey || '') !== expected.sessionKey) return;
      if ((g.handUid ?? g.handNo ?? 0) !== expected.handId) return;
      if ((g.history?.length ?? 0) !== expected.histLen) return;
    }
    if (typeof getGame === 'function') {
      const live = getGame();
      if (live && ((live.sessionKey || '') !== (g.sessionKey || '') || (live.handUid ?? live.handNo ?? 0) !== (g.handUid ?? g.handNo ?? 0))) return;
    }
    const legal = legalActions(g);
    const hint = state?.tutorialHint || null;
    const presets = legal.canRaise ? presetsFor(g, legal) : [];
    const recPresetObj = hint?.recommendPreset ? presets.find(p => p.label === hint.recommendPreset) : null;
    const recAmt = legal.canRaise ? Math.max(legal.minRaiseTo, Math.min(legal.maxRaiseTo, recPresetObj?.to ?? amount)) : undefined;
    if (kind === 'fold') {
      if (legal.toCall > 0) {
        if (onBeforeAct && onBeforeAct('fold', undefined, { recommendedAmount: recAmt }) === false) return;
        onAct('fold');
      }
      return;
    }
    if (kind === 'call') {
      const actType = legal.toCall > 0 ? 'call' : 'check';
      if (onBeforeAct && onBeforeAct(actType, undefined, { recommendedAmount: recAmt }) === false) return;
      onAct(actType);
      return;
    }
    if (kind === 'raise' && legal.canRaise) {
      const clamped = Math.max(legal.minRaiseTo, Math.min(legal.maxRaiseTo, amount));
      if (onBeforeAct && onBeforeAct('raise', clamped, { recommendedAmount: recAmt }) === false) return;
      onAct('raise', clamped);
    }
  }

  return {
    lockTurn({ text } = {}) {
      locked = true;
      lockText = text || '发牌中 · 请稍候';
      if (current) {
        current.querySelectorAll('[data-act], [data-preset]').forEach(b => { b.disabled = true; });
      }
      dock.classList.toggle('my-turn', false);
      const f = face('wait', `<div class="dock-context"><div class="headline"><i></i>${esc(lockText)}</div><div class="detail">正在发牌，请稍候…</div></div><div class="pre-actions"></div>`, 'dealing-locked');
      f.querySelectorAll('[data-act], [data-preset]').forEach(b => { b.disabled = true; });
    },
    update(s) {
      const wasTurn = state?.heroTurn;
      const prevKey = state?.game ? `${state.game.sessionKey || ''}|${state.game.handUid ?? state.game.handNo ?? 0}` : '';
      const nextKey = s?.game ? `${s.game.sessionKey || ''}|${s.game.handUid ?? s.game.handNo ?? 0}` : '';
      if (prevKey !== nextKey) pre = null;
      state = s;
      locked = !!s?.dealingLocked;
      if (!locked) lockText = '';
      if (locked) {
        render();
        return;
      }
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
      if (!state || locked || state.dealingLocked) return false;
      const k = e.key.toLowerCase();
      if (k === ' ' && (state.game.street === 'complete' || state.game.handNo === 0) && state.isHost) {
        if (state.endgameResult) {
          const er = state.endgameResult;
          const passed = er.passed !== undefined ? Boolean(er.passed) : ['S', 'A'].includes(er.matchedOpt?.grade);
          if (passed && er.nextPuzzle && onEndgameNext) onEndgameNext(er.nextPuzzle);
          else onEndgameRetry?.();
          return true;
        }
        if (state.tournament && state.tournament.status !== 'playing') onStageDone?.();
        else onNext();
        return true;
      }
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
