// Live-Table, Three.js PBR 3D, and Comic Split-Panel Montage Choreography Engine for Chapter 1-2:
//  1) `playGarageBustoutTakeover`: 1-2 Deep-Night Garage 1v1 Forced Bustout (Hero's A♠ A♥ cracked on the river by
//     Roast-Duck Uncle Chen's 8♦ 6♦ on the real `#view-table` with human Uncle Zhou dealer, genuine street-by-street
//     dealing, turn all-in flip showing 8♦ 6♦ + equity, 1s river silence, and pot sweep leaving $0 -> $23.20).
//  2) `playLaCardroomMontage`: Beat-synced Soderbergh/Guy Ritchie hybrid montage across LA local cardrooms
//     combining Three.js r170 PBR 3D tabletop/orbital moves (Gardena Dolly, Bicycle Yellow-Chip Track, Commerce 360°
//     Unobstructed Orbit), live `#view-table` multi-theme match-cuts across 4 distinct felt/rail textures, dynamic
//     slanted comic split-panel pop-ins ("漫画拼图分格弹入"), and living 35mm cashout film painters ($3,800 -> $16,200).

import { parseCard } from '../core/cards.mjs';
import { money } from './format.mjs';
import { createMontage3DStage } from './art/table-montage-3d.mjs';
import { applyTableTheme, resolveTableTheme } from './art/table-themes.mjs';
import {
  createComicPanelStage,
  ensureMontageTimelineStyles,
  renderMiniCardsHtml,
} from './montage-timeline.mjs';

const MONTAGE_STYLE_ID = 'table-montage-styles';

function ensureMontageStyles() {
  ensureMontageTimelineStyles();
  if (typeof document === 'undefined' || document.getElementById(MONTAGE_STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = MONTAGE_STYLE_ID;
  style.textContent = `
    body.tm-cinema-active #gameHud,
    body.tm-cinema-active #ghGuideBar,
    body.tm-cinema-active #ghTierBadge,
    body.tm-cinema-active #cinemaLayer,
    body.tm-cinema-active #codexPeekBtn,
    body.tm-cinema-active #codexDrawer,
    body.tm-cinema-active #tableHead,
    body.tm-cinema-active #tableSmsBanner,
    body.tm-cinema-active #quickSysBar,
    body.tm-cinema-active #phoneOverlay:not(.open):not(.screenlife-stage-active),
    body.tm-cinema-active .game-hud,
    body.tm-cinema-active .stage-guide-bar {
      opacity: 0 !important;
      visibility: hidden !important;
      pointer-events: none !important;
      transition: opacity 0.2s ease;
    }
    body.tm-cinema-active #actionDock {
      display: none !important;
    }
    body.tm-cinema-active .table-wrap {
      grid-template-rows: minmax(0, 1fr) !important;
    }
    body.tm-cinema-active .view-table {
      grid-template-columns: minmax(0, 1fr) 0 0 !important;
    }
    body.tm-cinema-active .rail {
      display: none !important;
    }
    .tm-3d-viewport {
      position: fixed;
      inset: 0;
      z-index: 42;
      background: #0b0908;
      overflow: hidden;
      transition: opacity 0.18s ease;
    }
    .tm-3d-canvas {
      position: absolute;
      inset: 0;
      display: block;
      width: 100%;
      height: 100%;
    }
    .tm-hud {
      position: fixed;
      inset: 0;
      z-index: 45;
      pointer-events: none;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      font-family: var(--f-ui, -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif);
    }
    .tm-hud.intercut-open .tm-bar-top,
    .tm-hud.intercut-open .tm-hand-strip {
      opacity: 0;
      pointer-events: none;
    }
    .tm-bar-top {
      padding: calc(clamp(28px, 6.2vh, 58px) + 12px) clamp(20px, 3.6vw, 44px) 12px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 14px;
      background: linear-gradient(180deg, rgba(6, 5, 5, 0.72), rgba(6, 5, 5, 0.18) 72%, transparent);
      transition: opacity 0.24s ease;
    }
    .tm-bar-bot {
      padding: 18px clamp(20px, 3.6vw, 44px) max(10px, env(safe-area-inset-bottom));
      min-height: clamp(68px, 11vh, 104px);
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: 16px;
      background: linear-gradient(0deg, rgba(5, 4, 4, 0.94) 0%, rgba(5, 4, 4, 0.62) 62%, transparent 100%);
      transition: opacity 0.24s ease;
    }
    .tm-badges {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 10px;
    }
    .tm-venue-pill {
      padding: 5px 13px;
      border-radius: 3px;
      background: rgba(14, 12, 10, 0.84);
      border-left: 2.5px solid #ecc97e;
      border-top: 1px solid rgba(232, 202, 138, 0.34);
      border-right: 1px solid rgba(232, 202, 138, 0.20);
      border-bottom: 1px solid rgba(232, 202, 138, 0.20);
      color: #f6e4bc;
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      box-shadow: 0 6px 18px rgba(0, 0, 0, 0.55);
    }
    .tm-right-box {
      display: flex;
      align-items: center;
      gap: 12px;
      pointer-events: auto;
      flex-shrink: 0;
    }
    .tm-bankroll-pill {
      padding: 5px 13px;
      border-radius: 6px;
      background: rgba(11, 20, 15, 0.92);
      border: 1px solid rgba(114, 224, 156, 0.48);
      color: #9bf5be;
      font: 700 15px/1.15 var(--f-num, ui-monospace, SFMono-Regular, monospace);
      letter-spacing: 0.04em;
      box-shadow: 0 6px 18px rgba(0, 0, 0, 0.52);
    }
    .tm-bankroll-pill.danger {
      background: rgba(34, 12, 12, 0.92);
      border-color: rgba(242, 118, 108, 0.54);
      color: #ffb0a8;
    }
    .tm-bankroll-pill small {
      display: block;
      font-size: 9.5px;
      font-weight: 600;
      color: rgba(226, 240, 232, 0.72);
      letter-spacing: 0.1em;
      margin-bottom: 2px;
    }
    .tm-skip-btn {
      pointer-events: auto;
      cursor: pointer;
      padding: 8px 15px;
      border-radius: 999px;
      border: 1px solid rgba(238, 208, 146, 0.34);
      background: rgba(16, 14, 12, 0.86);
      color: rgba(248, 240, 225, 0.94);
      font: 600 12px/1 var(--f-ui, sans-serif);
      transition: transform 0.12s ease, background 0.18s ease, border-color 0.18s ease;
    }
    .tm-skip-btn:hover {
      background: rgba(42, 34, 24, 0.94);
      border-color: rgba(238, 208, 146, 0.78);
    }
    .tm-skip-btn:active { transform: scale(0.95); }
    .tm-caption-box {
      max-width: min(740px, 68vw);
    }
    .tm-caption-eyebrow {
      color: #eac987;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.15em;
      text-transform: uppercase;
      margin-bottom: 4px;
    }
    .tm-caption-line {
      color: #f8f1e4;
      font-size: clamp(13.5px, 1.38vw, 16.5px);
      line-height: 1.54;
      text-shadow: 0 2px 14px rgba(0, 0, 0, 0.98);
    }
    .tm-bot-right-stack {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 8px;
      flex-shrink: 0;
    }
  `;
  document.head.appendChild(style);
}

const c = code => parseCard(code);

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function setRigVars(stageHost, { x = 0, y = 0, zoom = 1, rx = 0, ry = 0, rz = 0 } = {}) {
  if (!stageHost) return;
  stageHost.style.setProperty('--cam-x', `${x.toFixed(1)}px`);
  stageHost.style.setProperty('--cam-y', `${y.toFixed(1)}px`);
  stageHost.style.setProperty('--cam-zoom', zoom.toFixed(4));
  stageHost.style.setProperty('--cam-rx', `${rx.toFixed(2)}deg`);
  stageHost.style.setProperty('--cam-ry', `${ry.toFixed(2)}deg`);
  stageHost.style.setProperty('--cam-rz', `${rz.toFixed(2)}deg`);
  const stg = stageHost.querySelector('.stage');
  if (stg) {
    stg.style.transformStyle = 'preserve-3d';
    stg.style.transform =
      `translate3d(calc(-50% + ${x.toFixed(1)}px), calc(-50% + ${y.toFixed(1)}px), 0px) ` +
      `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg) ` +
      `scale(calc(var(--stage-scale, 1) * ${zoom.toFixed(4)}))`;
  }
}

function resetRigVars(stageHost) {
  if (!stageHost) return;
  stageHost.classList.remove('montage-3d-rig', 'cam-locking');
  for (const k of ['--cam-x', '--cam-y', '--cam-zoom', '--cam-rx', '--cam-ry', '--cam-rz']) {
    stageHost.style.removeProperty(k);
  }
  const stg = stageHost.querySelector('.stage');
  if (stg) {
    stg.style.removeProperty('transform');
    stg.style.removeProperty('transform-style');
  }
}

function animateDomCamera(stageHost, from, to, durationMs, shouldStop) {
  return new Promise(resolve => {
    const start = performance.now();
    const step = now => {
      if (shouldStop()) { resolve(); return; }
      const raw = Math.min(1, (now - start) / Math.max(1, durationMs));
      const e = easeInOutCubic(raw);
      setRigVars(stageHost, {
        x: lerp(from.x ?? 0, to.x ?? 0, e),
        y: lerp(from.y ?? 0, to.y ?? 0, e),
        zoom: lerp(from.zoom ?? 1, to.zoom ?? 1, e),
        rx: lerp(from.rx ?? 0, to.rx ?? 0, e),
        ry: lerp(from.ry ?? 0, to.ry ?? 0, e),
        rz: lerp(from.rz ?? 0, to.rz ?? 0, e),
      });
      if (raw < 1) requestAnimationFrame(step);
      else resolve();
    };
    requestAnimationFrame(step);
  });
}

function waitMs(ms, shouldStop, onFrame) {
  return new Promise(resolve => {
    const start = performance.now();
    const tick = now => {
      if (shouldStop()) { resolve(); return; }
      const elapsed = now - start;
      onFrame?.(Math.min(1, elapsed / Math.max(1, ms)));
      if (elapsed >= ms) { resolve(); return; }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}

function awaitIdleOrTimeout(table, timeoutMs, shouldStop) {
  if (!table?.idle) return waitMs(Math.min(400, timeoutMs), shouldStop);
  return Promise.race([
    table.idle().catch(() => {}),
    waitMs(timeoutMs, shouldStop),
  ]);
}

function makeSeat(seat, name, stack, holeCodes = null, opts = {}) {
  return {
    seat,
    name,
    stack,
    hole: holeCodes ? holeCodes.map(c) : [],
    busted: !!opts.busted,
    out: !!opts.out,
  };
}

function buildMontageGame({
  sessionKey,
  handNo = 1,
  button = 0,
  smallBlind = 2,
  bigBlind = 5,
  players,
  startingStacks,
  history,
  board = [],
  street = 'flop',
  actor = -1,
  result = null,
}) {
  return {
    sessionKey,
    handUid: `${sessionKey}_${handNo}`,
    handNo,
    button,
    smallBlindSeat: (button + 1) % 8,
    bigBlindSeat: (button + 2) % 8,
    smallBlind,
    bigBlind,
    players,
    startingStacks,
    history,
    board,
    street,
    actor,
    result,
  };
}

// ============================================================================
// 1. CHAPTER 1-2 DEEP-NIGHT GARAGE 1v1 FORCED BUSTOUT TAKEOVER (`动画接管必败局`)
// ============================================================================
export function playGarageBustoutTakeover({
  stageHost,
  stageEl,
  table,
  dock,
  music,
  sound,
  onComplete,
} = {}) {
  ensureMontageStyles();
  let cancelled = false;
  let finished = false;
  const isCancelled = () => cancelled;

  dock?.lockTurn?.({ text: '深码夜 1v1 终局大锅…' });
  document.body?.classList.add('tm-cinema-active');
  stageHost?.classList.add('montage-3d-rig', 'cam-locking');

  const mountRoot = document.getElementById('view-table') || stageHost || document.body;
  const letterTop = document.createElement('div');
  letterTop.className = 'tm-letterbox-top';
  const letterBot = document.createElement('div');
  letterBot.className = 'tm-letterbox-bot';

  const hud = document.createElement('div');
  hud.className = 'tm-hud';
  hud.innerHTML = `
    <div class="tm-bar-top">
      <div class="tm-badges">
        <span class="tm-venue-pill">S CHAPEL AVE GARAGE · $2 / $5 深码夜</span>
      </div>
    </div>
    <div class="tm-bar-bot">
      <div class="tm-caption-box">
        <div class="tm-caption-eyebrow" id="tmBustEye">23:42 · ALHAMBRA GARAGE · 1V1 COOLER</div>
        <div class="tm-caption-line" id="tmBustLine">十一点四十最后一把深码大锅，其余街坊纷纷盖牌，只剩你与左手边门牌 688 号的烧腊陈叔单挑。</div>
      </div>
      <div class="tm-right-box">
        <div class="tm-bankroll-pill" id="tmBustRollBox"><small>桌面筹码</small><span id="tmBustRoll">$1,200</span></div>
        <button type="button" class="tm-skip-btn" data-montage-skip>跳过演出 →</button>
      </div>
    </div>
  `;
  mountRoot?.appendChild(letterTop);
  mountRoot?.appendChild(letterBot);
  mountRoot?.appendChild(hud);

  const finish = () => {
    if (finished) return;
    finished = true;
    cancelled = true;
    document.body?.classList.remove('tm-cinema-active');
    letterTop.remove();
    letterBot.remove();
    hud.remove();
    stageEl?.querySelectorAll('.tm-flying-stack').forEach(n => n.remove());
    resetRigVars(stageHost);
    onComplete?.();
  };

  hud.querySelector('[data-montage-skip]')?.addEventListener('click', () => finish());

  const setCaption = (eye, line, rollLabel, rollText, danger = false) => {
    const eyeEl = hud.querySelector('#tmBustEye');
    const lineEl = hud.querySelector('#tmBustLine');
    const rollBox = hud.querySelector('#tmBustRollBox');
    const rollEl = hud.querySelector('#tmBustRoll');
    if (eyeEl && eye) eyeEl.textContent = eye;
    if (lineEl && line) lineEl.textContent = line;
    if (rollBox) {
      rollBox.classList.toggle('danger', Boolean(danger));
      const small = rollBox.querySelector('small');
      if (small && rollLabel) small.textContent = rollLabel;
    }
    if (rollEl && rollText) rollEl.textContent = rollText;
  };

  const startingStacks = [1200, 1850, 920, 780, 1100, 640, 0, 0];
  const makeBustPlayers = (heroStack, chenStack, heroBusted = false) => [
    makeSeat(0, '你', heroStack, ['As', 'Ah'], { busted: heroBusted }),
    makeSeat(1, '烧腊陈叔', chenStack, ['8d', '6d']),
    makeSeat(2, '月嫂林姐', 915, ['Qc', '9s']),
    makeSeat(3, '贴膜阿强', 780, ['Jh', 'Td']),
    makeSeat(4, '物流老赵', 1100, ['7s', '7c']),
    makeSeat(5, '茶餐厅阿叔', 640, ['Kd', '5d']),
    makeSeat(6, '', 0, null, { out: true }),
    makeSeat(7, '', 0, null, { out: true }),
  ];

  const flopBoard = [c('Kc'), c('8s'), c('3h')];
  const turnBoard = [c('Kc'), c('8s'), c('3h'), c('2d')];
  const riverBoard = [c('Kc'), c('8s'), c('3h'), c('2d'), c('6s')];

  const preAndFlopHistory = [
    { type: 'blind', seat: 1, amount: 2 },
    { type: 'blind', seat: 2, amount: 5 },
    { type: 'fold', seat: 3 },
    { type: 'fold', seat: 4 },
    { type: 'fold', seat: 5 },
    { type: 'raise', seat: 0, amount: 35, to: 35 },
    { type: 'call', seat: 1, amount: 33 },
    { type: 'fold', seat: 2 },
    { type: 'street', street: 'flop', board: flopBoard },
    { type: 'check', seat: 1 },
    { type: 'raise', seat: 0, amount: 85, to: 85 },
    { type: 'call', seat: 1, amount: 85 },
  ];

  // Keep a SINGLE sessionKey + handNo across all 3 updates so `table-view.mjs` animates street-by-street cleanly!
  const SESSION_KEY = 'ch12_bustout_1v1';

  (async () => {
    music?.setMode?.('headsup', { city: 'la', intensity: 0.82 });
    // Authentic Uncle Zhou garage theme with exact $2/$5 felt label + human dealer (NEVER robotic Beverly arm!)
    const garageTheme = { ...resolveTableTheme('1-2'), sub: '$2 / $5 · DEEP NIGHT' };
    table?.setVenue?.(garageTheme);
    table?.setDealerType?.('human', { goldTie: false });

    const cam0 = { x: 0, y: 0, zoom: 0.98, rx: 0, ry: 0, rz: 0 };
    const cam1 = { x: 0, y: -10, zoom: 1.01, rx: 3, ry: -0.8, rz: 0 };

    table?.update?.({
      freshHand: true,
      game: buildMontageGame({
        sessionKey: SESSION_KEY,
        handNo: 3,
        button: 0,
        smallBlind: 2,
        bigBlind: 5,
        players: makeBustPlayers(1080, 1730),
        startingStacks,
        history: preAndFlopHistory,
        board: flopBoard,
        street: 'flop',
      }),
    });
    sound?.play?.('card');
    await Promise.all([
      animateDomCamera(stageHost, cam0, cam1, 1050, isCancelled),
      awaitIdleOrTimeout(table, 2200, isCancelled),
    ]);
    await waitMs(480, isCancelled);
    if (isCancelled()) return;

    // Street 2: Turn 2♦ -> Hero shoves $1,080 ALL-IN -> Uncle Chen calls & flips 8♦ 6♦ face-up!
    const turnShoveHistory = [
      ...preAndFlopHistory,
      { type: 'street', street: 'turn', board: turnBoard },
      { type: 'check', seat: 1 },
      { type: 'raise', seat: 0, amount: 1080, to: 1080, allIn: true },
      { type: 'call', seat: 1, amount: 1080 },
      { type: 'show', seat: 1 },
    ];
    table?.update?.({
      freshHand: false,
      game: buildMontageGame({
        sessionKey: SESSION_KEY,
        handNo: 3,
        button: 0,
        smallBlind: 2,
        bigBlind: 5,
        players: makeBustPlayers(0, 650),
        startingStacks,
        history: turnShoveHistory,
        board: turnBoard,
        street: 'turn',
      }),
    });
    sound?.play?.('allin');
    setCaption(
      '23:45 · 转牌 2♦ · A♠ A♥ 全下 $1,080 锁喉',
      '你低头看着手里那对红黑大 A 把整摞筹码推出去，陈叔叼着牙签眯眼亮出 8♦ 6♦：“后生仔火气旺，跟埋你睇河牌啦！”',
      '全下锁死',
      '$1,200 ALL-IN',
      false,
    );
    try {
      globalThis.riverLabVoiceover?.stop?.('cutscene');
      globalThis.riverLabVoiceover?.speak?.({
        clipId: 'ch12_bust_chen_1',
        speaker: 'Uncle Chen',
        text: '后生仔火气几猛喎，跟埋你睇张河牌啦！',
        category: 'cutscene',
      });
    } catch { /* optional */ }
    const cam2 = { x: 0, y: -14, zoom: 1.03, rx: 4.5, ry: 0.6, rz: 0 };
    await Promise.all([
      animateDomCamera(stageHost, cam1, cam2, 1100, isCancelled),
      awaitIdleOrTimeout(table, 2600, isCancelled),
    ]);
    await waitMs(750, isCancelled);
    if (isCancelled()) return;

    // 1-second River Silence heartbeat hold
    music?.triggerRiverSilence?.(1050);
    const camRiver = { x: 0, y: -14, zoom: 1.05, rx: 5.5, ry: 0, rz: 0 };
    await animateDomCamera(stageHost, cam2, camRiver, 950, isCancelled);
    if (isCancelled()) return;

    // Street 3: River 6♠ -> Two Pair cracks AA -> $2,405 pot sweeps to Uncle Chen, Hero stack hits $0 -> $23.20
    const riverHistory = [
      ...turnShoveHistory,
      { type: 'street', street: 'river', board: riverBoard },
      { type: 'payout', seat: 1, amount: 2405 },
    ];
    let riverRevealed = false;
    const revealRiverDrama = () => {
      if (riverRevealed || isCancelled()) return;
      riverRevealed = true;
      sound?.play?.('card');
      music?.playDirectorCue?.('amb_fridge_hum', { hardCut: true });
      music?.playSting?.('bust');
      setCaption(
        '23:47 · 河牌掉下 6♠ · 两对爆冷咬碎对尖儿',
        '啪——黑桃 6！陈叔拍桌大笑“六八同命”，整座筹码山被推向对面，你桌上归零，支票卡里只剩最后 $23.20。',
        '筹码归零 · 余额',
        '$23.20',
        true,
      );
      try {
        globalThis.riverLabVoiceover?.stop?.('cutscene');
        globalThis.riverLabVoiceover?.speak?.({
          clipId: 'ch12_bust_chen_2',
          speaker: 'Uncle Chen',
          text: '哈哈！铺头门牌六百八十八，六同八梗系同命啦，多谢晒后生仔！',
          category: 'cutscene',
        });
      } catch { /* optional */ }
    };
    const onStreetDealt = ev => {
      if (ev?.detail?.frame?.event?.street === 'river') {
        stageEl?.removeEventListener?.('table:street-dealt', onStreetDealt);
        revealRiverDrama();
      }
    };
    stageEl?.addEventListener?.('table:street-dealt', onStreetDealt);
    table?.update?.({
      freshHand: false,
      game: buildMontageGame({
        sessionKey: SESSION_KEY,
        handNo: 3,
        button: 0,
        smallBlind: 2,
        bigBlind: 5,
        players: makeBustPlayers(0, 3055, false),
        startingStacks,
        history: riverHistory,
        board: riverBoard,
        street: 'complete',
        result: {
          showdown: true,
          totalPot: 2405,
          winners: [{ seat: 1, amount: 2405 }],
          pots: [{ amount: 2405, winners: [1] }],
          evaluations: [
            { seat: 1, description: 'Two Pair, Eights and Sixes' },
            { seat: 0, description: 'One Pair, Aces' },
          ],
        },
      }),
    });
    await waitMs(520, isCancelled);
    stageEl?.removeEventListener?.('table:street-dealt', onStreetDealt);
    revealRiverDrama();
    await awaitIdleOrTimeout(table, 2400, isCancelled);
    await waitMs(2650, isCancelled);
    if (isCancelled()) return;
    await animateDomCamera(stageHost, camRiver, { x: 0, y: 0, zoom: 0.98, rx: 0, ry: 0, rz: 0 }, 850, isCancelled);
    await waitMs(550, isCancelled);
    finish();
  })();

  return { stop: finish, skipStep: finish };
}

// ============================================================================
// 2. CHAPTER 1-2 HYBRID THREE.JS + MULTI-THEME TABLE + COMIC PANEL MONTAGE
// ============================================================================
export function playLaCardroomMontage({
  stageHost,
  table,
  music,
  sound,
  startBankroll = 3800,
  onComplete,
} = {}) {
  ensureMontageStyles();
  let cancelled = false;
  let finished = false;
  let stepToken = 0;
  const initialBankroll = Math.max(0, Number.isFinite(Number(startBankroll)) ? Number(startBankroll) : 3800);

  document.body?.classList.add('tm-cinema-active');

  const mountRoot = document.getElementById('view-table') || stageHost || document.body;
  const stage3d = createMontage3DStage(mountRoot);
  const comic = createComicPanelStage(mountRoot, { stage3d, sound });

  const hud = document.createElement('div');
  hud.className = 'tm-hud';
  hud.innerHTML = `
    <div class="tm-bar-top">
      <div class="tm-badges">
        <span class="tm-venue-pill" id="tmVenuePill">WEEK 1 · GARDENA CARD CLUB · $2/$3</span>
      </div>
    </div>
    <div class="tm-bar-bot">
      <div class="tm-caption-box">
        <div class="tm-caption-eyebrow" id="tmEye">WEEK 1 · GARDENA LOCAL FELT</div>
        <div class="tm-caption-line" id="tmLine">走出阿罕布拉一楼车库第一站，只喝冰水、专挑松浪跟注桌下刀。</div>
      </div>
      <div class="tm-bot-right-stack">
        <div class="tm-hand-strip" id="tmHandStrip"></div>
        <div class="tm-right-box">
          <div class="tm-bankroll-pill"><small>总牌本滚动</small><span id="tmBankrollVal">$${money(Math.round(initialBankroll))}</span></div>
          <button type="button" class="tm-skip-btn" data-montage-skip>跳过蒙太奇 →</button>
        </div>
      </div>
    </div>
  `;

  mountRoot?.appendChild(hud);

  const finish = () => {
    if (finished) return;
    finished = true;
    cancelled = true;
    stepToken++;
    document.body?.classList.remove('tm-cinema-active');
    hud.remove();
    comic.destroy();
    stage3d.destroy();
    resetRigVars(stageHost);
    if (table) {
      try {
        applyTableTheme(table, '1-2');
        table.setDealerType?.('human', { goldTie: false });
      } catch { /* ignore */ }
    }
    onComplete?.();
  };

  hud.querySelector('[data-montage-skip]')?.addEventListener('click', () => finish());

  const setHud = ({ venue, eye, line, hand = null }) => {
    if (venue !== undefined) hud.querySelector('#tmVenuePill').textContent = venue;
    if (eye !== undefined) hud.querySelector('#tmEye').textContent = eye;
    if (line !== undefined) hud.querySelector('#tmLine').textContent = line;
    const strip = hud.querySelector('#tmHandStrip');
    if (strip) {
      if (hand && (hand.hero?.length || hand.board?.length)) {
        strip.innerHTML = `
          ${hand.hero?.length ? `<span class="tm-hs-group">${renderMiniCardsHtml(hand.hero)}</span>` : ''}
          ${hand.hero?.length && hand.board?.length ? `<span class="tm-hs-sep"></span>` : ''}
          ${hand.board?.length ? `<span class="tm-hs-group">${renderMiniCardsHtml(hand.board)}</span>` : ''}
          ${hand.pot ? `<span class="tm-hs-sep"></span><span class="tm-hs-pot">${hand.pot}</span>` : ''}
        `;
        strip.classList.add('on');
      } else {
        strip.classList.remove('on');
      }
    }
  };

  const setBankrollText = v => {
    const node = hud.querySelector('#tmBankrollVal');
    if (node) node.textContent = `$${money(Math.round(v))}`;
  };

  const animateBankroll = (fromVal, toVal, ms, token) => {
    const start = performance.now();
    const tick = now => {
      if (cancelled || token !== stepToken) {
        if (!cancelled) setBankrollText(toVal);
        return;
      }
      const t = Math.min(1, (now - start) / Math.max(1, ms));
      setBankrollText(lerp(fromVal, toVal, 1 - Math.pow(1 - t, 3)));
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  const animate3DPreset = (presetName, durationMs, token, opts = {}) =>
    new Promise(resolve => {
      const start = performance.now();
      const frame = now => {
        if (cancelled || token !== stepToken) { resolve(); return; }
        const raw = Math.min(1, (now - start) / Math.max(1, durationMs));
        stage3d.renderPreset(presetName, raw, { ...opts, timeSec: (now - start) / 1000 });
        if (raw < 1) requestAnimationFrame(frame);
        else resolve();
      };
      requestAnimationFrame(frame);
    });

  // Helper to stage a crisp instant winning-hand tableau on the real `#view-table` during multi-theme cuts!
  const mountLiveTableBeat = ({
    themeId,
    feltTitle,
    feltSub,
    feltBadge,
    sessionKey,
    heroCards,
    villainCards,
    villainName,
    boardCodes,
    potAmount,
    handDesc,
    heroStack,
  }) => {
    if (!table) return;
    const baseTheme = resolveTableTheme(themeId);
    table.setVenue({
      ...baseTheme,
      title: feltTitle || baseTheme.title,
      sub: feltSub || baseTheme.sub,
      badge: feltBadge || baseTheme.badge,
    });
    table.setDealerType?.('human', { goldTie: false });
    const board = boardCodes.map(c);
    const startingStacks = [heroStack - potAmount, potAmount + 420, 860, 1140, 950, 720, 0, 0];
    const players = [
      makeSeat(0, '你', heroStack, heroCards),
      makeSeat(1, villainName, 420, villainCards),
      makeSeat(2, 'Oliver', 860, ['7c', '6c']),
      makeSeat(3, 'Danny', 1140, ['Jd', '9d']),
      makeSeat(4, 'Adrian', 950, ['Kh', '4h']),
      makeSeat(5, 'Carter', 720, ['Qs', '5s']),
      makeSeat(6, '', 0, null, { out: true }),
      makeSeat(7, '', 0, null, { out: true }),
    ];
    table.update({
      freshHand: false,
      game: buildMontageGame({
        sessionKey,
        handNo: 1,
        button: 0,
        smallBlind: 5,
        bigBlind: 5,
        players,
        startingStacks,
        history: [
          { type: 'fold', seat: 2 },
          { type: 'fold', seat: 3 },
          { type: 'fold', seat: 4 },
          { type: 'fold', seat: 5 },
          { type: 'street', street: 'river', board },
          { type: 'show', seat: 1 },
          { type: 'payout', seat: 0, amount: potAmount },
        ],
        board,
        street: 'complete',
        result: {
          showdown: true,
          totalPot: potAmount,
          winners: [{ seat: 0, amount: potAmount }],
          pots: [{ amount: potAmount, winners: [0] }],
          evaluations: [
            { seat: 0, description: handDesc },
            { seat: 1, description: 'Two Pair' },
          ],
        },
      }),
    });
  };

  (async () => {
    music?.playDirectorCue?.('bgm_123_commerce_montage', { stemStage: 0 });

    // =========================================================================
    // ACT I · WEEK 1: GARDENA ($2/$3) — CALM 3D TALL-GRASS DOLLY + 2-PANEL DIPTYCH
    // =========================================================================
    const tok1 = ++stepToken;
    stage3d.setVisible(true);
    comic.hideOverlays();
    hud.classList.remove('intercut-open');
    setHud({
      venue: 'WEEK 1 · GARDENA CARD CLUB · $2/$3',
      eye: '第 1 周 · 南区老牌松绿桌 · 暗三条设伏',
      line: '只点冰水、专挑松浪跟注桌下刀——手持 8♠ 8♥ 转牌精准中出 8♦ 暗三条，稳稳收下超对全下大锅。',
      hand: { hero: ['8s', '8h'], board: ['Qc', '9s', '4h', '8d', '2c'], pot: '+$3,205' },
    });
    if (initialBankroll < 3800) {
      animateBankroll(initialBankroll, 3800, 680, tok1);
    }
    sound?.play?.('card');
    await animate3DPreset('gardena_dolly', 4100, tok1);
    if (cancelled) return;

    if (tok1 === stepToken) {
      comic.flashWhip({ dark: true, durationMs: 260 });
      sound?.play?.('chip', { count: 5 });
      animateBankroll(3800, 7000, 1450, tok1);
      hud.classList.add('intercut-open');
      setHud({
        eye: '第 1 周收官 · 出纳铜栅兑现 +$3,200',
        line: '芥末黄封条百元美钞从铁窗滑出来，走廊里和南加大校友 Oliver 碰了下塑料冰水杯——牌本站上 $7,000。',
        hand: null,
      });
      comic.showComicPanels([
        {
          kind: 'painter',
          painterId: 'cg_1_2_montage_cage',
          rect: { left: '1.4%', top: '3%', width: '53.5%', height: '81%' },
          clipPath: 'polygon(0 0, 100% 0, 93% 100%, 0 100%)',
          enterFrom: 'from-left',
          delayMs: 50,
          sfx: 'collect',
          kicker: 'CASHIER / 04 · PAID',
          title: '第一捆芥末黄封条百元钞',
          sub: 'Gardena 首周收官 · 净入账 +$3,200',
        },
        {
          kind: 'image',
          src: 'assets/photos/danny_chip_rack.jpg',
          rect: { left: '52.2%', top: '3%', width: '46.4%', height: '81%' },
          clipPath: 'polygon(7% 0, 100% 0, 100% 100%, 0 100%)',
          enterFrom: 'from-right',
          delayMs: 150,
          sfx: 'chip',
          sfxOpts: { count: 4 },
          kicker: 'DAY 7 · CORRIDOR',
          title: '与校友 Oliver 走廊碰冰水杯',
          sub: '总牌本稳步攀上 $7,000',
        },
      ], { durationSec: 3.7 });
      await waitMs(3700, () => cancelled || tok1 !== stepToken);
    }
    if (cancelled) return;
    setBankrollText(7000);

    // =========================================================================
    // ACT II · MULTI-VENUE REAL `#view-table` UNHURRIED MATCH-CUTS (3 DISTINCT THEMES)
    // =========================================================================
    const tok2 = ++stepToken;
    music?.setStemStage?.(1);
    comic.flashWhip({ dark: true, durationMs: 320 });
    comic.hideOverlays();
    stage3d.setVisible(false);
    hud.classList.remove('intercut-open');
    stageHost?.classList.add('montage-3d-rig', 'cam-locking');

    const tableCuts = [
      {
        themeId: 'road_cardroom',
        venue: 'DAY 10 · HAWAIIAN GARDENS · $3/$5 复古褐呢桌',
        feltTitle: 'HAWAIIAN GARDENS',
        feltSub: '$3 / $5 · MAIN FLOOR',
        feltBadge: 'THE GARDENS',
        eye: '第 2 周 · 连轴转战洛城各路牌桌 · 复古铜钉深筹桌',
        line: '下午两点坐到凌晨三点，换上古铜铆钉与厚实褐绿台呢——河牌面对超池施压面不改色秒跟，对 K 稳稳收池。',
        sessionKey: 'mt_live_2',
        heroCards: ['Ks', 'Kd'],
        villainCards: ['Ah', 'Jd'],
        villainName: 'Wesley',
        boardCodes: ['9s', '7h', '2c', '5d', '3s'],
        potAmount: 1120,
        handDesc: 'One Pair, Kings',
        heroStack: 2680,
        camFrom: { x: -4, y: 2, zoom: 0.97, rx: 2.0, ry: -0.6, rz: 0 },
        camTo: { x: 4, y: -4, zoom: 1.00, rx: 3.2, ry: 0.6, rz: 0 },
      },
      {
        themeId: 'wspt_6max',
        venue: 'DAY 12 · HOLLYWOOD PARK · $5/$5 6-MAX 钢蓝桌',
        feltTitle: 'HOLLYWOOD PARK',
        feltSub: '$5 / $5 · 6-MAX CASH',
        feltBadge: 'HOLLYWOOD PARK',
        eye: '第 2 周 · 现代灰蓝六人快桌 · 精准剥削常客',
        line: '切进六人短桌快节奏，冷青钢蓝台呢下 10♠ 9♠ 转牌听顺成牌，冷静拆解松凶常客的每一次反加。',
        sessionKey: 'mt_live_3',
        heroCards: ['Ts', '9s'],
        villainCards: ['Qh', 'Qd'],
        villainName: 'Dominic',
        boardCodes: ['8d', '7c', '2h', '6s', 'Kc'],
        potAmount: 1380,
        handDesc: 'Straight, Ten High',
        heroStack: 3420,
        camFrom: { x: 4, y: -4, zoom: 0.98, rx: 2.2, ry: 0.6, rz: 0 },
        camTo: { x: -4, y: -6, zoom: 1.01, rx: 3.5, ry: -0.6, rz: 0 },
      },
      {
        themeId: 'bicycle_yellow_chip',
        venue: 'DAY 14 · THE BICYCLE CASINO · $5/$5 宝石蓝黄筹码桌',
        feltTitle: 'THE BICYCLE',
        feltSub: '$5 / $5 · BELL GARDENS',
        feltBadge: '黄筹码主力场',
        eye: '第 2 周高潮 · 贝尔花园宝石蓝台呢 · 皇家同花顺',
        line: '推门踏进贝尔花园 $5/$5 宝石蓝黄筹码主力桌——河牌 Q♠ 落下，A♠ K♠ 凑成黑桃皇家同花顺全下锁喉！',
        sessionKey: 'mt_live_4',
        heroCards: ['As', 'Ks'],
        villainCards: ['Qh', 'Qc'],
        villainName: 'Dominic',
        boardCodes: ['Js', 'Ts', '4h', '2d', 'Qs'],
        potAmount: 4810,
        handDesc: 'Royal Flush',
        heroStack: 6250,
        camFrom: { x: 0, y: 2, zoom: 0.98, rx: 2.0, ry: 0, rz: 0 },
        camTo: { x: 0, y: -6, zoom: 1.01, rx: 3.6, ry: 0, rz: 0 },
      },
    ];

    for (let i = 0; i < tableCuts.length; i++) {
      if (cancelled || tok2 !== stepToken) break;
      const cut = tableCuts[i];
      if (i > 0) {
        comic.flashWhip({ dark: true, durationMs: 260 });
        await waitMs(130, () => cancelled || tok2 !== stepToken);
        if (cancelled || tok2 !== stepToken) break;
      }
      sound?.play?.(i === tableCuts.length - 1 ? 'allin' : 'card');
      setHud({
        venue: cut.venue,
        eye: cut.eye,
        line: cut.line,
        hand: { hero: cut.heroCards, board: cut.boardCodes, pot: `+$${money(cut.potAmount)}` },
      });
      mountLiveTableBeat(cut);
      await animateDomCamera(stageHost, cut.camFrom, cut.camTo, 2150, () => cancelled || tok2 !== stepToken);
    }
    comic.hideThemeBadge();
    resetRigVars(stageHost);
    if (cancelled) return;

    // =========================================================================
    // ACT III · BICYCLE 3D YELLOW-CHIP GLIDE + COMPOSED 3-PANEL COLLAGE
    // =========================================================================
    const tok3 = ++stepToken;
    if (tok3 === stepToken) {
      comic.flashWhip({ dark: true, durationMs: 280 });
      stage3d.setVisible(true);
      setHud({
        venue: 'WEEK 2 · THE BICYCLE CASINO · $5/$5 YELLOW CHIP',
        eye: '第 2 周 · 贝尔花园宝石蓝台呢 · 皇家同花顺',
        line: '两摞明黄五块粘土筹码与纯白百元大码齐刷刷滑过发牌线撞进底池中央——全场安静半秒，随即掌声炸开。',
        hand: { hero: ['As', 'Ks'], board: ['Js', 'Ts', '4h', '2d', 'Qs'], pot: '皇同 +$4,810' },
      });
      sound?.play?.('chip', { count: 6 });
      await animate3DPreset('bicycle_chip_track', 3700, tok3);
    }
    if (cancelled) return;

    if (tok3 === stepToken) {
      comic.flashWhip({ dark: true, durationMs: 280 });
      animateBankroll(7000, 11300, 1500, tok3);
      hud.classList.add('intercut-open');
      setHud({
        eye: '第 2 周收官 · 两满架黄白筹码走出贝尔花园 (+$4,300)',
        line: '和等在贩卖机旁的 Danny 狠狠击掌撞肩，夜风里去山谷大道 taco 车加了份双倍烤牛肉——牌本突破 $11,300！',
        hand: null,
      });
      comic.showComicPanels([
        {
          kind: 'painter',
          painterId: 'cg_1_2_montage_yellow_pot',
          rect: { left: '1.4%', top: '3%', width: '50.5%', height: '80%' },
          clipPath: 'polygon(0 0, 100% 0, 93% 100%, 0 100%)',
          enterFrom: 'from-left',
          delayMs: 50,
          sfx: 'chip',
          sfxOpts: { count: 4 },
          kicker: 'HOTEL SIDE 43 · $5/$5',
          title: '明黄 $5 与百元白码叠山',
          sub: 'A♠ K♠ 皇家同花顺 · 单手扫光 $4,810 主池',
        },
        {
          kind: 'image',
          src: 'assets/photos/danny_taco_truck.jpg',
          rect: { left: '49.6%', top: '3%', width: '49%', height: '45%' },
          clipPath: 'polygon(5% 0, 100% 0, 100% 100%, 2% 100%)',
          enterFrom: 'from-right',
          delayMs: 160,
          sfx: 'collect',
          kicker: '01:05 · VALLEY BLVD',
          title: '跟 Danny 走廊撞肩吃宵夜',
        },
        {
          kind: 'ledger',
          rect: { left: '47.2%', top: '50%', width: '51.4%', height: '33%' },
          clipPath: 'polygon(4% 0, 100% 0, 100% 100%, 0 100%)',
          enterFrom: 'from-bottom',
          delayMs: 380,
          sfx: 'chip',
          sfxOpts: { count: 3 },
          kicker: 'WEEK 2 LEDGER · 4 CARDROOMS',
          bigValue: '$11,300',
          title: '十四天转战四家牌室 · 净盈利 +$7,500',
          sub: 'GARDENA · HAWAIIAN GARDENS · HOLLYWOOD PARK · THE BIKE',
        },
      ], { durationSec: 3.8 });
      await waitMs(3800, () => cancelled || tok3 !== stepToken);
    }
    if (cancelled) return;
    setBankrollText(11300);

    // =========================================================================
    // ACT IV · COMMERCE $400 DEEPSTACK FINAL TABLE — SLOW CRANE ARC + FINALE
    // =========================================================================
    const tok4 = ++stepToken;
    music?.setStemStage?.(2);
    comic.flashWhip({ dark: true, durationMs: 320 });
    comic.hideOverlays();
    stage3d.setVisible(true);
    hud.classList.remove('intercut-open');
    setHud({
      venue: 'WEEK 3 · THE COMMERCE CASINO · $400 DEEPSTACK FT',
      eye: '第 3 周高潮 · 两百四十桌大厅决赛桌 · 河牌抓鸡',
      line: '吊灯琥珀光影掠过深绿台呢——面对对手河牌超池重锤诈唬，你稳稳推出跟注筹码，亮出 J♦ 9♠ 满屋葫芦！',
      hand: { hero: ['Jd', '9s'], board: ['Jc', 'Js', '4d', '9h', '4c'], pot: 'FT POT 58,200' },
    });
    sound?.play?.('flip');
    await animate3DPreset('commerce_orbit_360', 4800, tok4);
    if (cancelled) return;

    if (tok4 === stepToken) {
      music?.playSting?.('win');
      sound?.play?.('collect');
      animateBankroll(11300, 16200, 1600, tok4);
      comic.flashWhip({ dark: true, durationMs: 280 });
      hud.classList.add('intercut-open');
      setHud({
        eye: '第 3 周收官兑现 · 三满架筹码推入出纳铁窗 (+$4,900 → $16,200)',
        line: '连续二十一天横扫洛城各大牌桌，夜班荷官推底池时已能顺口叫出你的名字——揣着 $16,200 现钞推门走上顶楼。',
        hand: null,
      });
      comic.showComicPanels([
        {
          kind: 'three',
          preset: 'commerce_fullhouse_macro',
          rect: { left: '1.4%', top: '3%', width: '44.5%', height: '81%' },
          clipPath: 'polygon(0 0, 100% 0, 92% 100%, 0 100%)',
          enterFrom: 'from-left',
          delayMs: 50,
          sfx: 'card',
          kicker: 'FINAL TABLE CALL',
          title: 'J♦ 9♠ 抓鸡拿下 58,200 大池',
          sub: '奖金 +$4,900 落袋',
        },
        {
          kind: 'painter',
          painterId: 'cg_1_2_montage_graveyard_racks',
          rect: { left: '43.4%', top: '3%', width: '55.2%', height: '81%' },
          clipPath: 'polygon(6% 0, 100% 0, 100% 100%, 0 100%)',
          enterFrom: 'from-right',
          delayMs: 150,
          sfx: 'collect',
          expandHero: true,
          kicker: '01:30 · THREE FULL RACKS',
          title: '二十一天横扫 · 总牌本 $16,200',
          sub: '三满架筹码与老雅阁钥匙静置台面',
        },
      ], { durationSec: 3.4 });
      await waitMs(1750, () => cancelled || tok4 !== stepToken);
      if (!cancelled && tok4 === stepToken) {
        comic.expandComicHeroToFullscreen('cg_1_2_montage_graveyard_racks', { durationSec: 1.9 });
        await waitMs(1750, () => cancelled || tok4 !== stepToken);
      }
    }
    finish();
  })();

  return {
    stop: finish,
    skipStep() {
      if (finished) return false;
      stepToken++;
      return true;
    },
  };
}
