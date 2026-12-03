// Local Developer & Director Inspector Mode (开发者模式 · 本环节跳过、前后切幕与关节直达检视器)
// Top bar offers instant 1-click controls (`⏮ 上一幕` · `⏭ 跳过本环节` · `⏩ 跳过这一幕`) plus stage arrows (`‹` / `›`).
// Expanding (`DEV` or Backquote `` ` ``) lists every numbered segment of the current chapter for instant jump/rewind.

import { ACTS, STAGES, getStage } from '../core/career.mjs';
import { getStageScript } from '../core/story/index.mjs';
import { esc, money } from './format.mjs';

export function isLocalDevEnv() {
  if (typeof location === 'undefined') return false;
  const p = new URLSearchParams(location.search);
  if (p.get('dev') === '0') return false;
  if (p.get('dev') === '1') return true;
  const h = location.hostname || '';
  return h === 'localhost' || h === '127.0.0.1' || h === '::1' || location.protocol === 'file:';
}

export function createDevInspector({
  root = document.body,
  getController,
  getPhone,
  getCinema,
  getSegments,
  getCurrentSegmentIndex,
  onSkipSegment,
  onSkipScene,
  onJumpSegment,
  onStepSegment,
  onEnterRoom,
  onEnterTable,
  onTriggerCutscene,
  onTriggerScreenlife,
  onTriggerFaceTime,
  onTriggerSms,
  onTriggerDialogue,
  onTriggerBustoutTakeover,
  onTriggerTableMontage,
  onSettleStage,
  onResetCareer,
  onSync,
}) {
  if (!isLocalDevEnv() || typeof document === 'undefined') {
    return { refresh() {}, isOpen: () => false, stepStage() {} };
  }

  let expanded = false;
  const orderedIds = STAGES.map(s => s.id);

  const host = document.createElement('aside');
  host.className = 'dev-inspector';
  host.id = 'devInspector';
  host.setAttribute('aria-label', '开发者分幕与环节检视器');
  root.appendChild(host);

  function currentStageObj() {
    const ctl = getController?.();
    const id = ctl?.tournament?.id && STAGES.some(s => s.id === ctl.tournament.id)
      ? ctl.tournament.id
      : (ctl?.career?.currentStageId || '1-1');
    return getStage(id) || STAGES[0];
  }

  function jumpToStage(stageId, { mode = 'room' } = {}) {
    const ctl = getController?.();
    if (!ctl) return;
    const target = getStage(stageId);
    if (!target) return;

    const c = ctl.career;
    c.started = true;
    c.endingId = null;
    if (target.route) c.route = target.route;
    else if (target.act >= 6 && !c.route) c.route = 'A';

    const minNeeded = Math.max(3200, (target.buyIn || 150) * 3);
    if ((c.bankroll || 0) < minNeeded) c.bankroll = minNeeded;

    const activeRoute = c.route || 'A';
    c.completedStages = STAGES
      .filter(s => s.order < target.order && (!s.route || s.route === activeRoute))
      .map(s => s.id);
    c.currentStageId = target.id;
    ctl.clearCareerTournament?.();
    getPhone?.()?.clearPendingBanners?.();
    ctl.save?.();

    if (mode === 'table') onEnterTable?.(target.id, { forceRestart: true, skipConfirm: true });
    else onEnterRoom?.(true);
    render();
  }

  function stepStage(delta) {
    const cur = currentStageObj();
    const idx = Math.max(0, orderedIds.indexOf(cur.id));
    const nextIdx = (idx + delta + orderedIds.length) % orderedIds.length;
    const inTable = document.body.classList.contains('mode-immersive') && !getCinema?.()?.isWorldOpen?.();
    jumpToStage(orderedIds[nextIdx], { mode: inTable ? 'table' : 'room' });
  }

  function jumpToBubbleOrHeadsUp(targetRemaining = 2) {
    const ctl = getController?.();
    const t = ctl?.tournament;
    const g = ctl?.game;
    if (!t || !g || t.status !== 'playing') {
      const st = currentStageObj();
      jumpToStage(st.id, { mode: 'table' });
      setTimeout(() => jumpToBubbleOrHeadsUp(targetRemaining), 760);
      return;
    }
    let alive = g.players.filter(p => !p.busted).length;
    for (let i = g.players.length - 1; i >= 1 && alive > targetRemaining; i--) {
      if (!g.players[i].busted) {
        g.players[i].busted = true;
        g.players[i].stack = 0;
        g.players[i].folded = true;
        alive--;
      }
    }
    t.remaining = Math.max(targetRemaining, alive);
    ctl.save?.();
    onSync?.();
    render();
  }

  function render() {
    const ctl = getController?.();
    const c = ctl?.career;
    const st = currentStageObj();
    const script = getStageScript(st.id);
    const idx = orderedIds.indexOf(st.id);
    const actTitle = ACTS.find(a => a.id === st.act)?.title || `第 ${st.act} 幕`;
    const segments = getSegments?.(st.id) || [];
    const curSegIdx = Number(getCurrentSegmentIndex?.(st.id) ?? 0);

    const stageOptions = ACTS.map(act => {
      const list = STAGES.filter(s => s.act === act.id);
      return `<optgroup label="${esc(act.title)}">${
        list.map(s => `<option value="${esc(s.id)}"${s.id === st.id ? ' selected' : ''}>${esc(s.id)} · ${esc(s.title)}${s.route ? ` (${s.route})` : ''}</option>`).join('')
      }</optgroup>`;
    }).join('');

    const segButtonsHtml = segments.length
      ? `<div class="dev-seg-list" role="group" aria-label="本关分幕列表">${
          segments.map((seg, si) =>
            `<button type="button" class="dev-seg-item${si === curSegIdx ? ' active' : ''}" data-dev-seg="${si}">${esc(seg.label)}</button>`
          ).join('')
        }</div>`
      : '';

    host.classList.toggle('open', expanded);
    host.innerHTML = `
      <div class="dev-pill-bar">
        <button class="dev-quick" type="button" data-dev="prev-seg" title="回退到上一幕 / 重看上一环节 (,)">⏮ 上一幕</button>
        <button class="dev-quick primary" type="button" data-dev="skip-seg" title="跳过当前小环节，进入下一小节 (.)">跳过本环节 ›</button>
        <button class="dev-quick" type="button" data-dev="skip-scene" title="跳过当前这一整幕 (/)" >跳过本幕 »</button>
        <span class="dev-pill-sep" aria-hidden="true"></span>
        <button class="dev-step" type="button" data-dev="prev" title="上一大关 ([)">‹</button>
        <button class="dev-toggle" type="button" data-dev="toggle" title="展开/收起分幕检视面板 (\`)">
          <i>DEV</i><span>${esc(st.id)}</span><small>${idx + 1}/${orderedIds.length}</small>
        </button>
        <button class="dev-step" type="button" data-dev="next" title="下一大关 (])">›</button>
      </div>
      ${expanded ? `
        <div class="dev-drawer">
          <div class="dev-row dev-head">
            <span>测试工具 · 环节与分幕控制</span>
            <small>${esc(actTitle)} · $${money(c?.bankroll || 0)}</small>
          </div>
          <div class="dev-row dev-primary-strip">
            <button type="button" data-dev="drawer-prev-seg">⏮ 回上一幕</button>
            <button type="button" data-dev="drawer-skip-seg" class="good">⏭ 跳过本环节</button>
            <button type="button" data-dev="drawer-skip-scene" class="good">⏩ 跳过这一幕</button>
          </div>
          <div class="dev-row">
            <select class="dev-select" id="devStageSelect" aria-label="选择章节">${stageOptions}</select>
          </div>
          ${segments.length ? `
            <div class="dev-sec-label">本关全流程分幕（点击任意一幕可随时回退或跳往）</div>
            ${segButtonsHtml}
          ` : ''}
          <div class="dev-sec-label">牌桌与单点调试</div>
          <div class="dev-grid">
            <button type="button" data-dev="bustout-takeover" class="bad">⚡ 1v1 破产接管</button>
            <button type="button" data-dev="table-montage" class="good">🎬 牌桌收钱蒙太奇</button>
            <button type="button" data-dev="talk-arr">入场对话</button>
            <button type="button" data-dev="table">直接上桌</button>
            <button type="button" data-dev="sms">弹本关短信</button>
            <button type="button" data-dev="talk-mid">局中对话</button>
            <button type="button" data-dev="bubble">跳至泡沫</button>
            <button type="button" data-dev="hu">跳至单挑</button>
          </div>
          <div class="dev-row dev-sub-actions">
            <button type="button" data-dev="win" title="仅结算当前牌桌进入散场剧情">牌桌判胜</button>
            <button type="button" data-dev="bust" title="测试当前牌桌败局">牌桌判负</button>
            <button type="button" data-dev="cash">+5万</button>
            <button type="button" data-dev="reset-career" title="清空存档重开 1-1">重开1-1</button>
          </div>
          <div class="dev-meta-note">快捷键：<code>,</code> 上一幕 · <code>.</code> 跳过本环节 · <code>/</code> 跳过本幕 · <code>[</code>/<code>]</code> 切大关 · <code>\`</code> 面板</div>
        </div>
      ` : ''}
    `;

    const closeDrawerAfter = fn => (...args) => {
      expanded = false;
      fn?.(...args);
      setTimeout(render, 60);
    };

    host.querySelector('[data-dev="prev-seg"]')?.addEventListener('click', () => { onStepSegment?.(st, -1); render(); });
    host.querySelector('[data-dev="skip-seg"]')?.addEventListener('click', () => { onSkipSegment?.(st); setTimeout(render, 80); });
    host.querySelector('[data-dev="skip-scene"]')?.addEventListener('click', () => { onSkipScene?.(st); setTimeout(render, 80); });
    host.querySelector('[data-dev="drawer-prev-seg"]')?.addEventListener('click', closeDrawerAfter(() => onStepSegment?.(st, -1)));
    host.querySelector('[data-dev="drawer-skip-seg"]')?.addEventListener('click', () => { onSkipSegment?.(st); setTimeout(render, 80); });
    host.querySelector('[data-dev="drawer-skip-scene"]')?.addEventListener('click', closeDrawerAfter(() => onSkipScene?.(st)));

    host.querySelectorAll('[data-dev-seg]').forEach(btn => {
      btn.addEventListener('click', () => {
        const si = Number(btn.dataset.devSeg);
        expanded = false;
        onJumpSegment?.(st, si);
        setTimeout(render, 80);
      });
    });

    host.querySelector('[data-dev="prev"]')?.addEventListener('click', () => stepStage(-1));
    host.querySelector('[data-dev="next"]')?.addEventListener('click', () => stepStage(1));
    host.querySelector('[data-dev="toggle"]')?.addEventListener('click', () => { expanded = !expanded; render(); });
    host.querySelector('#devStageSelect')?.addEventListener('change', e => {
      expanded = false;
      jumpToStage(e.target.value, { mode: 'room' });
    });
    host.querySelector('[data-dev="bustout-takeover"]')?.addEventListener('click', closeDrawerAfter(() => onTriggerBustoutTakeover?.(st)));
    host.querySelector('[data-dev="table-montage"]')?.addEventListener('click', closeDrawerAfter(() => onTriggerTableMontage?.(st)));
    host.querySelector('[data-dev="table"]')?.addEventListener('click', closeDrawerAfter(() => jumpToStage(st.id, { mode: 'table' })));
    host.querySelector('[data-dev="sms"]')?.addEventListener('click', closeDrawerAfter(() => onTriggerSms?.(st)));
    host.querySelector('[data-dev="talk-arr"]')?.addEventListener('click', closeDrawerAfter(() => onTriggerDialogue?.(st, 'arrival')));
    host.querySelector('[data-dev="talk-mid"]')?.addEventListener('click', closeDrawerAfter(() => onTriggerDialogue?.(st, 'mid')));
    host.querySelector('[data-dev="bubble"]')?.addEventListener('click', closeDrawerAfter(() => jumpToBubbleOrHeadsUp((st.paidPlaces || 3) + 1)));
    host.querySelector('[data-dev="hu"]')?.addEventListener('click', closeDrawerAfter(() => jumpToBubbleOrHeadsUp(2)));
    host.querySelector('[data-dev="win"]')?.addEventListener('click', closeDrawerAfter(() => onSettleStage?.(st, true)));
    host.querySelector('[data-dev="bust"]')?.addEventListener('click', closeDrawerAfter(() => onSettleStage?.(st, false)));
    host.querySelector('[data-dev="cash"]')?.addEventListener('click', () => {
      if (!c) return;
      c.bankroll = (c.bankroll || 0) + 50000;
      ctl.save?.();
      onSync?.();
      render();
    });
    host.querySelector('[data-dev="reset-career"]')?.addEventListener('click', () => {
      onResetCareer?.();
      render();
    });
  }

  addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || document.activeElement?.isContentEditable) return;
    const st = currentStageObj();
    if (e.key === '`') {
      expanded = !expanded;
      render();
      e.preventDefault();
    } else if (e.key === ',') {
      onStepSegment?.(st, -1);
      render();
      e.preventDefault();
    } else if (e.key === '.') {
      onSkipSegment?.(st);
      setTimeout(render, 80);
      e.preventDefault();
    } else if (e.key === '/') {
      onSkipScene?.(st);
      setTimeout(render, 80);
      e.preventDefault();
    } else if (e.key === '[') {
      stepStage(-1);
      e.preventDefault();
    } else if (e.key === ']') {
      stepStage(1);
      e.preventDefault();
    }
  });

  render();
  return {
    refresh: render,
    isOpen: () => expanded,
    stepStage,
    jumpToStage,
  };
}
