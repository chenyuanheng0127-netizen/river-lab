// Cinematic Presentation Engine for River Lab (Fable 5.2 Ink-Sketch & Volumetric Lighting):
//   1) Full-bleed animated Title Screen (swinging brass lamp, dual Tyndall cone, A♠ K♠ cards, clay chips, dust motes)
//   2) 9 Living First-Person City Rooms (3-plane parallax + organic camera drift, zero admin UI, poetic subtitle)
//   3) Film Transition Curtains & Mid-Match Dramatic Title Slashes (BUBBLE / FINAL TABLE / HEADS-UP)
//   4) Dynamic In-Table Camera Engine (setTableCamera) + Climax 2.39:1 Widescreen + 1s River Dead-Silence Beat
//   5) Full-Bleed Cinematic Stage Finale Overlay

import { CITIES } from '../core/career.mjs';
import { CAREER_CAST } from '../core/personalities.mjs';
import { esc } from './format.mjs';
import { BRAND } from '../brand.mjs';
import { blankChipSVG, ensureChipDefs } from './chips.mjs';
import { trophySVG, ensureTrophyDefs } from './trophies.mjs';
import { CUTSCENE_CG_PAINTERS, getCutscenePainter } from './art/cutscene-cg.mjs';
import { releaseWebGLSceneTargets } from './art/webgl-scene-engine.mjs';

let SCENE_PAINTERS = null;
let getScenePainter = null;
try {
  const mod = await import('./art/scene-painters.mjs');
  if (mod?.SCENE_PAINTERS) SCENE_PAINTERS = mod.SCENE_PAINTERS;
  if (typeof mod?.getScenePainter === 'function') getScenePainter = mod.getScenePainter;
} catch {}

const INK = '#130e0b';
const RUNTIME_STYLE_ID = 'cinema-engine-styles';

// Inject runtime styles for .room-film-sub, rAF camera vars, .cine-dialogue-card, and .cf-stats without altering external CSS files.
function ensureCinemaStyles() {
  if (typeof document === 'undefined' || !document.head) return;
  if (document.getElementById(RUNTIME_STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = RUNTIME_STYLE_ID;
  style.textContent = `
    .room-film-sub {
      margin: 10px 0 0;
      max-width: clamp(280px, 44vw, 560px);
      font: 400 13.5px/1.55 var(--f-ui);
      letter-spacing: 0.06em;
      color: rgba(246, 238, 220, 0.88);
      text-shadow: 0 2px 14px rgba(0, 0, 0, 0.92);
      white-space: normal;
      opacity: 0;
      transform: translateY(5px);
      transition: opacity 1.35s ease 0.28s, transform 1.25s cubic-bezier(0.22, 1, 0.36, 1) 0.28s;
      pointer-events: none;
    }
    .room-film-sub.in { opacity: 0.88; transform: none; }
    .room-film-sub.soft { opacity: 0.55; transition-delay: 0s; }
    @media (max-width: 820px) {
      .room-film-sub { max-width: 86vw; white-space: normal; }
    }
    .stage-host .stage {
      transform: translate(calc(-50% + var(--cam-x, 0px)), calc(-50% + var(--cam-y, 0px)))
        scale(calc(var(--stage-scale, 1) * var(--cam-zoom, 1)));
    }
    .stage-host.cam-raf .stage {
      transition: filter 0.6s ease;
    }
    .stage-host.cam-locking {
      pointer-events: none;
    }
    .stage-host.cinema-climax .stage {
      transform: translate(calc(-50% + var(--cam-x, 0px)), calc(-47% + var(--cam-y, 0px)))
        scale(calc(var(--stage-scale, 1) * var(--cam-zoom, 1)));
    }
    .stage-host.montage-3d-rig {
      perspective: 1380px;
      overflow: visible;
    }
    .stage-host.montage-3d-rig .stage,
    .stage-host.cinema-climax.montage-3d-rig .stage {
      transform-style: preserve-3d;
      transform:
        translate3d(calc(-50% + var(--cam-x, 0px)), calc(-50% + var(--cam-y, 0px)), 0px)
        rotateX(var(--cam-rx, 0deg))
        rotateY(var(--cam-ry, 0deg))
        rotateZ(var(--cam-rz, 0deg))
        scale(calc(var(--stage-scale, 1) * var(--cam-zoom, 1)));
      will-change: transform;
    }
    .stage-host.montage-3d-rig .seat {
      transform: translate(-50%, -50%) rotateZ(calc(-1 * var(--cam-rz, 0deg))) scale(var(--s, 1));
    }
    .stage-host.montage-3d-rig .pot-label,
    .stage-host.montage-3d-rig .winner-banner {
      transform: translateX(-50%) rotateZ(calc(-1 * var(--cam-rz, 0deg)));
    }
    .cine-ui .cine-dialogue-card {
      position: absolute;
      right: 6vw;
      bottom: max(5.8vh, env(safe-area-inset-bottom));
      width: min(640px, 55vw);
      max-height: 52vh;
      overflow-y: auto;
      overscroll-behavior: contain;
      display: block;
      box-sizing: border-box;
      padding: clamp(12px, 1.6vh, 22px) clamp(16px, 2.2vw, 30px);
      border: 0;
      border-top: 1px solid #d5bd8b85;
      border-radius: 4px;
      background: linear-gradient(175deg, #151717eb, #0d0c0bf2);
      box-shadow: 0 12px 36px #08060570;
      backdrop-filter: blur(8px);
      z-index: 12;
    }
    .cine-ui .cine-dialogue-card.has-portrait {
      display: grid;
      grid-template-columns: 102px minmax(0, 1fr);
      gap: 18px;
      align-items: center;
    }
    .cdc-portrait {
      position: relative;
      width: 102px;
      height: 126px;
      border-radius: 6px;
      overflow: hidden;
      border: 1px solid rgba(230, 208, 155, 0.44);
      background: radial-gradient(circle at 50% 34%, rgba(62, 50, 38, 0.55), rgba(14, 12, 10, 0.96));
      box-shadow: 0 8px 22px rgba(0, 0, 0, 0.62);
      flex: none;
    }
    .cdc-portrait canvas.figure {
      display: block;
      width: 100%;
      height: 100%;
    }
    .cdc-portrait-tag {
      position: absolute;
      inset-inline: 0;
      bottom: 0;
      padding: 2px 4px;
      background: rgba(10, 8, 7, 0.84);
      border-top: 1px solid rgba(230, 208, 155, 0.22);
      color: #efd6a0;
      font: 600 10px/1.25 var(--f-ui);
      text-align: center;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .cutscene-mode .cine-dialogue-card {
      inset-inline: 0;
      width: min(860px, 88vw);
      margin-inline: auto;
      bottom: max(5.6vh, env(safe-area-inset-bottom));
      padding: clamp(11px, 1.4vh, 18px) clamp(18px, 2.4vw, 30px);
      background: linear-gradient(180deg, rgba(10, 9, 8, 0.56), rgba(7, 6, 5, 0.86));
      border-top: 1px solid rgba(230, 204, 148, 0.36);
      box-shadow: 0 14px 40px rgba(0, 0, 0, 0.62);
    }
    body:has(#phoneOverlay.open:not([hidden]):not(.screenlife-stage-active)) .cine-ui .cine-dialogue-card {
      right: min(392px, 34vw);
      left: auto;
      margin-inline: 0;
      width: min(640px, calc(100vw - 428px));
    }
    .cutscene-mode .cine-bars i { height: clamp(12px, 5.5vh, 56px); }
    .cutscene-shot-head {
      position: absolute; top: 8vh; left: clamp(18px, 5vw, 72px);
      max-width: min(57vw, 580px); color: #f8efde; pointer-events: none;
      text-shadow: 0 1px 4px #15120f, 0 3px 24px #080706;
    }
    .cutscene-shot-head small { font: 600 11px/1.4 var(--f-ui); letter-spacing: .16em; color: #edd5a3; }
    .cutscene-shot-head h2 { margin: .4em 0 .25em; font: 600 clamp(20px, 3vw, 39px)/1.2 var(--f-ui); text-wrap: balance; }
    .cutscene-shot-head p { margin: 0; font: 400 clamp(12px, 1.2vw, 15px)/1.55 var(--f-ui); }
    .cutscene-skip-btn {
      position: absolute; top: 7.8vh; right: clamp(16px, 4vw, 58px); padding: 8px 13px;
      border: 1px solid #e6cf9f52; border-radius: 3px; background: #181510a6;
      color: #f7ebd4; font: 500 12px/1.4 var(--f-ui); cursor: pointer;
    }
    .cutscene-dissolve { pointer-events: none; }
    @keyframes cutscene-dissolve { from { opacity: 1; } to { opacity: 0; } }
    .cutscene-dissolve.fading { animation: cutscene-dissolve 680ms cubic-bezier(0.22, 1, 0.36, 1) forwards; }
    .reduced-motion .cutscene-dissolve, .cutscene-dissolve[hidden] { display: none; }
    .cdc-body { display: grid; gap: 10px; }
    .cdc-head { display: flex; align-items: baseline; flex-wrap: wrap; gap: 10px; }
    .cdc-head b { font: 650 15px/1.35 var(--f-ui); color: #efd6a0; }
    .cdc-head span { font: 400 12px/1.45 var(--f-ui); color: #c2bbb0; }
    .cdc-lines { display: grid; gap: .28em; margin-top: .4em; }
    .cdc-lines p {
      margin: 0; overflow-wrap: anywhere; line-break: strict;
      font: 500 clamp(15px, 1.2vw, 19px)/1.62 "Songti SC", "Noto Serif CJK SC", serif;
      color: #fff8e9;
    }
    .cdc-hero-reply {
      margin: 0 0 8px; padding-inline-start: 10px; border-inline-start: 2px solid #c4af84;
      font: 400 13px/1.55 var(--f-ui); color: #d5cfbf;
    }
    .cdc-actions { display: flex; flex-wrap: wrap; justify-content: flex-start; gap: 7px; }
    .cdc-actions button {
      height: auto; min-height: 34px; max-width: 100%; padding: 6px 14px; border-radius: 24px;
      font: 600 13px/1.45 var(--f-ui); text-align: start; white-space: normal;
      overflow-wrap: anywhere; cursor: pointer;
    }
    .cdc-choice { color: #f6eedc; background: #ffffff0b; border: 1px solid #dfc59466; }
    .cdc-choice:hover { border-color: #e6d09b; background: #dfc59421; transform: none; }
    .cdc-actions button:focus-visible { outline: 2px solid #fff1ca; outline-offset: 2px; }
    @media (prefers-reduced-motion: reduce) {
      .cine-ui .cine-dialogue-card { animation: none; }
    }
    .cf-stats {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(110px, 1fr));
      gap: 10px;
      margin: 0 0 18px;
    }
    .cf-stat {
      padding: 10px 12px;
      border-radius: 10px;
      background: rgba(255, 245, 220, 0.05);
      border: 1px solid rgba(230, 198, 138, 0.2);
    }
    .cf-stat span {
      display: block;
      font: 500 11px/1.2 var(--f-ui);
      color: rgba(246, 238, 220, 0.6);
      margin-bottom: 4px;
    }
    .cf-stat b {
      font: 700 16px/1.2 var(--f-num);
      color: #f6eedc;
    }
    .cf-stat-line {
      margin: 0 0 16px;
      font: 500 13.5px/1.5 var(--f-ui);
      color: rgba(246, 238, 220, 0.85);
    }
    .cf-exit-beat {
      margin: 0 0 18px;
      padding: 10px 14px;
      border-radius: 10px;
      background: rgba(255, 244, 220, 0.04);
      border: 1px solid rgba(230, 198, 138, 0.22);
      font: 400 13.5px/1.5 var(--f-ui);
      color: #f6eedc;
      text-align: left;
    }
    .cf-exit-beat b { color: var(--brass-hi, #e6d09b); }
    @media (max-width: 680px) {
      .cine-ui .cine-dialogue-card {
        inset-inline: 12px; bottom: max(4vh, env(safe-area-inset-bottom));
        width: auto; padding: 12px 15px;
      }
      .cine-ui .cine-dialogue-card.has-portrait {
        grid-template-columns: 76px minmax(0, 1fr);
        gap: 12px;
      }
      .cdc-portrait {
        width: 76px;
        height: 96px;
      }
    }
    @media (max-aspect-ratio: 3/4) {
      .cine-world.cutscene-mode {
        display: grid; grid-template: auto minmax(0, 1fr) auto / minmax(0, 1fr);
        padding: max(7vh, env(safe-area-inset-top)) 0 max(3vh, env(safe-area-inset-bottom));
      }
      .cutscene-mode .cine-ui { display: contents; }
      .cutscene-mode .cutscene-shot-head {
        position: relative; inset: auto; grid-area: 1/1; z-index: 5;
        max-width: none; padding: 4px 18px; max-height: 24vh; overflow: auto; pointer-events: auto;
      }
      .cutscene-skip-btn { top: max(1vh, env(safe-area-inset-top)); z-index: 6; }
      .cutscene-mode .cine-canvas {
        position: relative; inset: auto; grid-area: 2/1; align-self: center;
        min-height: 0; height: min(100%, 80vw); object-fit: cover;
      }
      .cutscene-mode .cine-dialogue-card {
        position: relative; inset: auto; grid-area: 3/1; margin: 0 12px;
        width: auto; max-height: 42vh;
      }
    }
  `;
  document.head.appendChild(style);
}

// ------------------------------------------------------------------ Precomputed Scene Tables (zero hot-loop churn)
const fract = v => v - Math.floor(v);
const hash = (i, seed = 1) => fract(Math.sin(i * 127.1 + seed * 311.7) * 43758.5453123);

const DUST_MOTES = Array.from({ length: 56 }, (_, i) => ({
  x: (i * 0.6180339887) % 1,
  y: (i * 0.381966 + 0.17) % 1,
  r: 0.9 + (i % 4) * 0.55,
  vx: ((i % 7) - 3) * 0.0038,
  vy: -0.0055 - (i % 5) * 0.0028,
  a: 0.16 + (i % 4) * 0.12,
  phase: i * 1.37,
}));

const RAIN_FAR = Array.from({ length: 52 }, (_, i) => ({
  x: hash(i, 21), y: hash(i, 22), len: 14 + hash(i, 23) * 14, speed: 240 + hash(i, 24) * 110, a: 0.18 + hash(i, 25) * 0.16,
}));

const RAIN_NEAR = Array.from({ length: 46 }, (_, i) => ({
  x: hash(i, 31), y: hash(i, 32), len: 24 + hash(i, 33) * 22, speed: 410 + hash(i, 34) * 160, a: 0.30 + hash(i, 35) * 0.25,
}));

const GLASS_DROPS = Array.from({ length: 34 }, (_, i) => ({
  x: hash(i, 41), y: hash(i, 42), r: 1.4 + hash(i, 43) * 2.4, speed: 7 + hash(i, 44) * 16, phase: hash(i, 45) * 6.28, trail: 12 + hash(i, 46) * 26,
}));

const BOKEH_ORBS = Array.from({ length: 24 }, (_, i) => ({
  x: hash(i, 51), y: hash(i, 52), r: 8 + hash(i, 53) * 18, speed: 0.8 + hash(i, 54) * 1.3, phase: hash(i, 55) * 6.28, kind: i % 3,
}));

const CANYON_LIGHTS = Array.from({ length: 85 }, (_, i) => ({
  x: hash(i, 61),
  y: 0.44 + Math.pow(hash(i, 62), 1.35) * 0.24,
  r: 1.1 + hash(i, 63) * 1.9,
  phase: hash(i, 64) * 6.28,
  warm: hash(i, 65) > 0.24,
}));

const SEA_GLINTS = Array.from({ length: 68 }, (_, i) => ({
  x: hash(i, 71),
  y: hash(i, 72),
  w: 8 + hash(i, 73) * 28,
  phase: hash(i, 74) * 6.28,
  speed: 1.8 + hash(i, 75) * 2.4,
}));

const MIST_BANKS = Array.from({ length: 14 }, (_, i) => ({
  x: hash(i, 81),
  y: 0.36 + hash(i, 82) * 0.30,
  rx: 130 + hash(i, 83) * 170,
  ry: 24 + hash(i, 84) * 28,
  speed: 0.008 + hash(i, 85) * 0.012,
  a: 0.09 + hash(i, 86) * 0.11,
}));

const VEGAS_CARS = Array.from({ length: 26 }, (_, i) => ({
  lane: i % 2 === 0 ? -1 : 1,
  tOffset: hash(i, 91),
  speed: 0.16 + hash(i, 92) * 0.14,
  spread: (hash(i, 93) - 0.5) * 0.025,
}));

function buildSkyline(seed, count, W, minH, maxH, styles = ['flat', 'step', 'spire']) {
  const step = (W + 160) / count;
  return Array.from({ length: count }, (_, i) => {
    const bw = step + 8;
    const bx = -80 + i * step;
    const bh = minH + hash(i, seed) * (maxH - minH);
    const roof = styles[i % styles.length];
    const windows = [];
    for (let wy = 16; wy < bh - 18; wy += 16) {
      for (let wx = 10; wx < bw - 14; wx += 14) {
        if (hash(i * 41 + wy + wx, seed + 3) > 0.54) {
          windows.push({ dx: wx, dy: wy, alt: hash(wx * 3 + wy, seed + 7) > 0.65 });
        }
      }
    }
    return { bx, bw, bh, roof, spireH: 22 + hash(i, seed + 5) * 44, windows, hasNeonBar: hash(i, seed + 9) > 0.48 };
  });
}

const SKYLINES = {
  vegas: buildSkyline(101, 18, 1440, 105, 310, ['step', 'spire', 'crown', 'flat']),
  taipei: buildSkyline(202, 20, 1440, 75, 205, ['flat', 'step', 'flat']),
  europe: buildSkyline(303, 22, 1440, 38, 108, ['gable', 'dome', 'flat']),
  macau: buildSkyline(404, 16, 1440, 145, 355, ['crown', 'spire', 'step', 'lotus']),
  online: buildSkyline(505, 9, 420, 60, 175, ['flat', 'step']),
};

export function createCinema({ root, stageHost, music }) {
  ensureCinemaStyles();
  const host = root || document.body;
  const coach = document.getElementById('railBtn');
  const tableView = document.getElementById('view-table');
  if (coach && tableView) {
    const immersive = () => document.body.classList.contains('mode-immersive');
    const syncCoach = () => {
      const open = immersive() ? tableView.classList.contains('coach-peek')
        : innerWidth <= 1100 ? tableView.classList.contains('rail-open') : !tableView.classList.contains('rail-collapsed');
      if (coach.getAttribute('aria-pressed') !== String(open)) coach.setAttribute('aria-pressed', String(open));
    };
    // The immersive rail is independent of the practice preference.
    coach.addEventListener('click', event => {
      if (!immersive()) return;
      event.stopImmediatePropagation();
      tableView.classList.toggle('coach-peek');
      syncCoach();
    }, true);
    const observer = new MutationObserver(syncCoach);
    observer.observe(tableView, { attributes:true, attributeFilter:['class'] });
    observer.observe(document.body, { attributes:true, attributeFilter:['class'] });
    observer.observe(coach, { attributes:true, attributeFilter:['aria-pressed'] });
  }


  // 1) In-table Climax & Title-Slash layer mounted over stageHost
  const layer = document.createElement('div');
  layer.className = 'cinema-layer';
  layer.innerHTML = `
    <div class="cinema-beam" aria-hidden="true"></div>
    <div class="cinema-bar top" aria-hidden="true"></div>
    <div class="cinema-bar bottom" aria-hidden="true"></div>
    <div class="cinema-slash" id="cinemaSlash" hidden><span></span><b></b></div>
    <div class="cinema-caption" id="cinemaCaption" hidden></div>
  `;
  stageHost?.appendChild(layer);

  // 2) Full-screen Living Scene Canvas (shared between Title Screen & First-Person City Rooms)
  const world = document.createElement('div');
  world.className = 'cine-world';
  world.hidden = true;
  world.innerHTML = `
    <canvas class="cine-canvas" width="1280" height="746"></canvas>
    <canvas class="cine-canvas cutscene-dissolve" aria-hidden="true" hidden></canvas>
    <div class="cine-grain" aria-hidden="true"></div>
    <div class="cine-vignette" aria-hidden="true"></div>
    <div class="cine-bars" aria-hidden="true"><i></i><i></i></div>
    <div class="cine-ui" id="cineUi"></div>
  `;
  host.appendChild(world);

  // 3) Brief Black Film & Stage-Play Chapter Transition Curtain
  const curtain = document.createElement('div');
  curtain.className = 'cine-curtain';
  curtain.hidden = true;
  curtain.innerHTML = `<div class="cine-curtain-inner"><small id="ccEyebrow"></small><span class="cine-curtain-rule" id="ccRule" aria-hidden="true"></span><h2 id="ccTitle"></h2><p class="cine-curtain-sub" id="ccSub"></p></div>`;
  host.appendChild(curtain);
  let curtainToken = 0;
  let curtainTimers = [];
  let curtainCleanup = null;
  function clearCurtainTimers() {
    for (const t of curtainTimers) clearTimeout(t);
    curtainTimers = [];
    if (curtainCleanup) {
      const fn = curtainCleanup;
      curtainCleanup = null;
      try { fn(); } catch { /* ignore */ }
    }
  }
  function hideCurtain() {
    ++curtainToken;
    clearCurtainTimers();
    curtain.classList.remove('on', 'instant', 'theatrical', 'text-in', 'text-out', 'lifting');
    curtain.hidden = true;
  }

  // 4) Full-Bleed Cinematic Stage Finale Overlay
  const finale = document.createElement('div');
  finale.className = 'cine-finale';
  finale.hidden = true;
  finale.innerHTML = `<div class="cine-finale-card" id="cineFinaleCard"></div>`;
  host.appendChild(finale);

  const canvas = world.querySelector('.cine-canvas');
  const ctx = canvas.getContext('2d');
  const ui = world.querySelector('#cineUi');
  const veil = world.querySelector('.cutscene-dissolve');
  let currentShot = null, shotStartMs = 0;
  veil.addEventListener('animationend', () => {
    veil.hidden = true;
    if (veil.width > 1) { veil.width = 1; veil.height = 1; }
  });

  let raf = 0, sceneMode = 'none', sceneCity = 'la', sceneKey = 'la', currentStageId = '', climaxActive = false;
  let ptrX = 0, ptrY = 0, midPtrX = 0, midPtrY = 0, smoothX = 0, smoothY = 0;
  let roomSubTimer = 0, worldHideTimer = 0, worldVisToken = 0, finaleHideTimer = 0, longTakeLockTimer = 0, longTakeToken = 0;

  const onViewportPointerMove = e => {
    if (world.hidden) return;
    const vw = Math.max(1, window.innerWidth || world.clientWidth || 1);
    const vh = Math.max(1, window.innerHeight || world.clientHeight || 1);
    const nx = Math.max(-1, Math.min(1, (e.clientX / vw - 0.5) * 2));
    const ny = Math.max(-1, Math.min(1, (e.clientY / vh - 0.5) * 2));
    ptrX = nx;
    ptrY = ny;
  };
  if (typeof window !== 'undefined') {
    window.addEventListener('pointermove', onViewportPointerMove, { passive: true });
  } else {
    world.addEventListener('pointermove', onViewportPointerMove);
  }

  // ------------------------------------------------------------------ Shared Ink & Atmospheric Helpers
  const camCurrent = { x: 0, y: 0, zoom: 1 };
  const camTarget = { x: 0, y: 0, zoom: 1 };
  let camRaf = 0, camLast = 0, camToken = 0, camResolvers = [];

  function parseCamNum(v, fallback = 0) {
    if (typeof v === 'number') return Number.isFinite(v) ? v : fallback;
    if (typeof v === 'string') {
      const n = parseFloat(v);
      return Number.isFinite(n) ? n : fallback;
    }
    return fallback;
  }

  function applyCamVars(x, y, zoom) {
    if (!stageHost?.style) return;
    stageHost.style.setProperty('--cam-x', `${x.toFixed(2)}px`);
    stageHost.style.setProperty('--cam-y', `${y.toFixed(2)}px`);
    stageHost.style.setProperty('--cam-zoom', zoom.toFixed(4));
  }

  function settleCam() {
    cancelAnimationFrame(camRaf);
    camRaf = 0;
    stageHost?.classList?.remove('cam-raf');
    const done = camResolvers;
    camResolvers = [];
    for (const r of done) r();
  }

  function setTableCamera({ x, y, panX, panY, zoom = 1, immediate = false, duration = 520 } = {}) {
    const tx = parseCamNum(x !== undefined ? x : panX, 0);
    const ty = parseCamNum(y !== undefined ? y : panY, 0);
    const tz = Math.max(0.5, Math.min(2.5, parseCamNum(zoom, 1)));
    camTarget.x = tx;
    camTarget.y = ty;
    camTarget.zoom = tz;
    if (!stageHost?.style) return Promise.resolve();

    const reduced = typeof document !== 'undefined' && document.body?.classList?.contains('reduced-motion');
    if (immediate || reduced || typeof requestAnimationFrame !== 'function') {
      camCurrent.x = tx;
      camCurrent.y = ty;
      camCurrent.zoom = tz;
      applyCamVars(tx, ty, tz);
      settleCam();
      return Promise.resolve();
    }

    const tok = ++camToken;
    const damp = 6.2 / Math.max(0.18, (Number(duration) || 520) / 1000);
    const maxMs = Math.max(900, (Number(duration) || 520) * 2.2);
    const started = performance.now();
    camLast = started;
    stageHost.classList.add('cam-raf');

    return new Promise(resolve => {
      camResolvers.push(resolve);
      if (camRaf) return;
      const step = now => {
        if (tok !== camToken) return;
        const dt = Math.min(0.05, Math.max(0.001, (now - camLast) / 1000));
        camLast = now;
        const alpha = 1 - Math.exp(-damp * dt);
        camCurrent.x += (camTarget.x - camCurrent.x) * alpha;
        camCurrent.y += (camTarget.y - camCurrent.y) * alpha;
        camCurrent.zoom += (camTarget.zoom - camCurrent.zoom) * alpha;
        applyCamVars(camCurrent.x, camCurrent.y, camCurrent.zoom);

        const done = (
          Math.abs(camTarget.x - camCurrent.x) < 0.15 &&
          Math.abs(camTarget.y - camCurrent.y) < 0.15 &&
          Math.abs(camTarget.zoom - camCurrent.zoom) < 0.001
        ) || (now - started >= maxMs);

        if (done) {
          camCurrent.x = camTarget.x;
          camCurrent.y = camTarget.y;
          camCurrent.zoom = camTarget.zoom;
          applyCamVars(camCurrent.x, camCurrent.y, camCurrent.zoom);
          settleCam();
          return;
        }
        camRaf = requestAnimationFrame(step);
      };
      camRaf = requestAnimationFrame(step);
    });
  }
  setTableCamera({ immediate: true });

  async function playLongTakeEntry({ fromZoom = 0.90, toZoom = 1.0, duration = 680 } = {}) {
    if (!stageHost) return;
    const lockTok = ++longTakeToken;
    clearTimeout(longTakeLockTimer);
    stageHost.classList.add('cam-locking');
    stageHost.style.pointerEvents = 'none';
    const lockMs = Math.min(650, Math.max(220, Number(duration) || 680));
    longTakeLockTimer = setTimeout(() => {
      if (lockTok === longTakeToken) {
        stageHost.classList.remove('cam-locking');
        stageHost.style.pointerEvents = '';
      }
    }, lockMs);

    await setTableCamera({ x: 0, y: 12, zoom: fromZoom, immediate: true });
    if (typeof requestAnimationFrame === 'function') {
      await new Promise(r => requestAnimationFrame(() => r()));
    }
    try {
      await setTableCamera({ x: 0, y: 0, zoom: toZoom, duration });
    } finally {
      if (lockTok === longTakeToken) {
        clearTimeout(longTakeLockTimer);
        stageHost.classList.remove('cam-locking');
        stageHost.style.pointerEvents = '';
      }
    }
  }

  function rr(x, y, w, h, r) {
    if (typeof ctx.roundRect === 'function') {
      ctx.roundRect(x, y, w, h, r);
      return;
    }
    const rad = Math.min(r, w * 0.5, h * 0.5);
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function camOffset(t, depth) {
    const bx = Math.sin(t * 0.42) * 5;
    const by = Math.cos(t * 0.31) * 3;
    return {
      x: (smoothX * 26 + bx) * depth,
      y: (smoothY * 16 + by) * depth,
    };
  }

  function drawDust(W, H, t, fill = '#ffe8af', alphaMul = 1) {
    ctx.save();
    ctx.fillStyle = fill;
    for (const p of DUST_MOTES) {
      const x = ((p.x + t * p.vx + Math.sin(t * 0.7 + p.phase) * 0.014 + 1) % 1) * W;
      const y = ((p.y + t * p.vy + 10) % 1) * H;
      const flicker = 0.5 + 0.5 * Math.sin(t * 2.1 + p.phase);
      ctx.globalAlpha = p.a * flicker * alphaMul;
      ctx.beginPath();
      ctx.arc(x, y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawRainStreaks(drops, x0, y0, w, h, t, color, slopeX, lw, alphaMul = 1) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = lw;
    ctx.lineCap = 'round';
    for (const d of drops) {
      const rx = x0 + ((d.x * w - t * d.speed * 0.14 + w * 4) % w);
      const ry = y0 + ((d.y * h + t * d.speed) % h);
      ctx.globalAlpha = d.a * alphaMul;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - slopeX, ry + d.len);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawGlassDrops(x0, y0, w, h, t, rimColor, alphaMul = 1) {
    ctx.save();
    ctx.lineCap = 'round';
    for (const d of GLASS_DROPS) {
      const gx = x0 + d.x * w + Math.sin(t * 0.45 + d.phase) * 1.4;
      const gy = y0 + ((d.y * h + t * d.speed) % h);
      ctx.globalAlpha = 0.16 * alphaMul;
      ctx.strokeStyle = rimColor;
      ctx.lineWidth = Math.max(0.8, d.r * 0.48);
      ctx.beginPath();
      ctx.moveTo(gx, gy - d.trail);
      ctx.lineTo(gx, gy);
      ctx.stroke();

      ctx.globalAlpha = 0.55 * alphaMul;
      ctx.fillStyle = 'rgba(20, 24, 30, 0.45)';
      ctx.beginPath();
      ctx.arc(gx, gy, d.r, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = 0.72 * alphaMul;
      ctx.fillStyle = rimColor;
      ctx.beginPath();
      ctx.arc(gx - d.r * 0.28, gy - d.r * 0.28, d.r * 0.38, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawSteam(sx, sy, height, strands, t, color, baseAlpha = 0.22) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.1;
    ctx.lineCap = 'round';
    for (let s = 0; s < strands; s++) {
      const xBase = sx + (s - (strands - 1) * 0.5) * 10;
      const w1 = Math.sin(t * 1.55 + s * 1.7) * 9;
      const w2 = Math.cos(t * 1.2 + s * 2.3) * 8;
      ctx.globalAlpha = baseAlpha * (0.7 + 0.3 * Math.sin(t * 1.1 + s));
      ctx.beginPath();
      ctx.moveTo(xBase, sy);
      ctx.bezierCurveTo(xBase + w1, sy - height * 0.35, xBase - w2, sy - height * 0.7, xBase + w1 * 0.5, sy - height);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawChip(cx, cy, rx, ry, bodyCol, stripeCol, topCol) {
    // Side cylinder thickness
    ctx.fillStyle = bodyCol;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 5, rx, ry, 0, 0, Math.PI);
    ctx.lineTo(cx - rx, cy);
    ctx.ellipse(cx, cy, rx, ry, 0, Math.PI, 0, true);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Top clay face
    ctx.fillStyle = topCol;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Edge-spot stripes
    ctx.strokeStyle = stripeCol;
    ctx.lineWidth = 2.4;
    for (let a = 0; a < 4; a++) {
      const ang = a * Math.PI * 0.5 + 0.35;
      ctx.beginPath();
      ctx.arc(cx, cy, rx * 0.84, ang - 0.16, ang + 0.16);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255,244,216,0.22)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx * 0.56, ry * 0.56, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  function drawChipStack(cx, baseY, count, rx, ry, step, colA, colB, stripeCol) {
    for (let i = 0; i < count; i++) {
      const isA = i % 2 === 0;
      drawChip(cx, baseY - i * step, rx, ry, isA ? colA : colB, stripeCol, isA ? colA : colB);
    }
  }

  function drawVenetianBlinds(wx, wy, ww, wh, step, slatH, skewAt, rimColor, rimAlpha, slatAlpha = 0.82) {
    ctx.save();
    for (let idx = 0, y = wy + 14; y < wy + wh - 10; y += step, idx++) {
      const skew = skewAt ? skewAt(idx) : 0;
      ctx.save();
      if (skew) {
        ctx.translate(wx + ww * 0.5, y);
        ctx.rotate(skew);
        ctx.translate(-(wx + ww * 0.5), -y);
      }
      ctx.fillStyle = `rgba(12, 10, 10, ${slatAlpha})`;
      ctx.fillRect(wx + 2, y, ww - 4, slatH);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.4;
      ctx.strokeRect(wx + 2, y, ww - 4, slatH);
      if (rimAlpha > 0) {
        ctx.strokeStyle = rimColor;
        ctx.globalAlpha = rimAlpha;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(wx + 4, y + slatH + 0.5);
        ctx.lineTo(wx + ww - 4, y + slatH + 0.5);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
      ctx.restore();
    }
    // Blind pull cords
    ctx.strokeStyle = 'rgba(24, 18, 15, 0.72)';
    ctx.lineWidth = 1.8;
    for (const cx of [wx + ww * 0.16, wx + ww * 0.84]) {
      ctx.beginPath();
      ctx.moveTo(cx, wy);
      ctx.lineTo(cx, wy + wh);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawSearchlight(sx, sy, angle, len, halfEndWidth, colorTop, colorBot) {
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(angle);
    const grad = ctx.createLinearGradient(0, 0, 0, -len);
    grad.addColorStop(0, colorBot);
    grad.addColorStop(0.55, colorTop);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(-14, 0);
    ctx.lineTo(14, 0);
    ctx.lineTo(halfEndWidth, -len);
    ctx.lineTo(-halfEndWidth, -len);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawSkyline(buildings, horizon, ox, oy, bodyCol, winPrimary, winAlt, neonBarCol) {
    ctx.save();
    ctx.translate(ox, oy);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.8;
    ctx.lineJoin = 'round';
    for (const b of buildings) {
      const top = horizon - b.bh;
      ctx.fillStyle = bodyCol;
      ctx.beginPath();
      ctx.rect(b.bx, top, b.bw, b.bh + 12);
      ctx.fill();
      ctx.stroke();

      // Architectural roof silhouettes (step, spire, crown, lotus, gable, dome)
      if (b.roof === 'step') {
        ctx.fillStyle = bodyCol;
        ctx.fillRect(b.bx + b.bw * 0.18, top - 18, b.bw * 0.64, 19);
        ctx.strokeRect(b.bx + b.bw * 0.18, top - 18, b.bw * 0.64, 19);
      } else if (b.roof === 'spire' || b.roof === 'crown') {
        ctx.fillStyle = bodyCol;
        ctx.fillRect(b.bx + b.bw * 0.22, top - 16, b.bw * 0.56, 17);
        ctx.strokeRect(b.bx + b.bw * 0.22, top - 16, b.bw * 0.56, 17);
        ctx.beginPath();
        ctx.moveTo(b.bx + b.bw * 0.5, top - 16);
        ctx.lineTo(b.bx + b.bw * 0.5, top - 16 - b.spireH);
        ctx.stroke();
      } else if (b.roof === 'lotus') {
        ctx.fillStyle = bodyCol;
        ctx.beginPath();
        ctx.moveTo(b.bx + 8, top);
        ctx.quadraticCurveTo(b.bx + b.bw * 0.5, top - 34, b.bx + b.bw - 8, top);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (b.roof === 'dome') {
        ctx.fillStyle = bodyCol;
        ctx.beginPath();
        ctx.arc(b.bx + b.bw * 0.5, top, b.bw * 0.34, Math.PI, 0);
        ctx.fill();
        ctx.stroke();
      } else if (b.roof === 'gable') {
        ctx.fillStyle = bodyCol;
        ctx.beginPath();
        ctx.moveTo(b.bx, top);
        ctx.lineTo(b.bx + b.bw * 0.5, top - 16);
        ctx.lineTo(b.bx + b.bw, top);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      if (neonBarCol && b.hasNeonBar) {
        ctx.fillStyle = neonBarCol;
        ctx.fillRect(b.bx + 8, top + 5, b.bw - 16, 3.2);
      }

      // Precomputed glowing windows
      ctx.fillStyle = winPrimary;
      for (const w of b.windows) {
        if (!w.alt) ctx.fillRect(b.bx + w.dx, top + w.dy, 4.5, 6.5);
      }
      if (winAlt) {
        ctx.fillStyle = winAlt;
        for (const w of b.windows) {
          if (w.alt) ctx.fillRect(b.bx + w.dx, top + w.dy, 4.5, 6.5);
        }
      }
    }
    ctx.restore();
  }

  function drawWindowFrame(wx, wy, ww, wh, wallCol, frameCol = '#19130f', sills = true) {
    // Mask interior wall around the window aperture
    ctx.fillStyle = wallCol;
    ctx.fillRect(-100, -100, 1640, wy + 100);
    ctx.fillRect(-100, wy + wh, 1640, 1040 - (wy + wh));
    ctx.fillRect(-100, wy, wx + 100, wh);
    ctx.fillRect(wx + ww, wy, 1540 - (wx + ww), wh);

    ctx.strokeStyle = INK;
    ctx.lineWidth = 7;
    ctx.strokeRect(wx, wy, ww, wh);
    ctx.strokeStyle = frameCol;
    ctx.lineWidth = 3;
    ctx.strokeRect(wx + 3, wy + 3, ww - 6, wh - 6);

    if (sills) {
      ctx.fillStyle = '#201813';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.5;
      ctx.fillRect(wx - 16, wy + wh - 2, ww + 32, 16);
      ctx.strokeRect(wx - 16, wy + wh - 2, ww + 32, 16);
    }
  }

  // ------------------------------------------------------------------ 0. Title Screen Scene
  // The cover is a live WebGL reel (ui/cover/). It is fetched a beat after the title appears and never awaited:
  // until its first frame is up — or for good, where there is no real GPU — the poster painted below stands in.
  let titleCoverImg = null;
  function ensureTitleCoverImage() {
    if (titleCoverImg || typeof Image !== 'function') return titleCoverImg;
    titleCoverImg = new Image();
    titleCoverImg.decoding = 'async';
    titleCoverImg.src = 'assets/backdrops/title_cover_after_hours.jpg';
    return titleCoverImg;
  }

  function drawTitleScene(t) {
    const W = canvas.width, H = canvas.height;
    ctx.fillStyle = '#060709';
    ctx.fillRect(0, 0, W, H);
    const img = ensureTitleCoverImage();
    if (!(img && img.complete && img.naturalWidth > 0)) return;
    // A still from the reel's first shot, breathing very slightly so it is never quite a photograph.
    const p = camOffset(t, 0.2);
    const scale = Math.max(W / img.naturalWidth, H / img.naturalHeight) * (1.02 + 0.008 * Math.sin(t * 0.3));
    const dw = img.naturalWidth * scale, dh = img.naturalHeight * scale;
    ctx.drawImage(img, (W - dw) * 0.5 + p.x * 0.4, (H - dh) * 0.5 + p.y * 0.4, dw, dh);
  }

  let coverReel = null, cover = null, coverOn = false, coverDead = false, coverLoading = false, coverBoot = 0, coverRest = 0;
  function freshCoverReel() {
    const reel = document.createElement('ol');
    reel.className = 'cover-reel';
    reel.hidden = true;
    coverReel?.replaceWith(reel);
    coverReel = reel;
  }
  freshCoverReel();
  const coverWanted = () => sceneMode === 'title' && !world.hidden && !document.hidden && !document.body.classList.contains('reduced-motion');
  function syncCover() {
    const on = coverWanted();
    if (on === coverOn) return;
    coverOn = on;
    clearTimeout(coverBoot); clearTimeout(coverRest); coverBoot = coverRest = 0;
    cover?.setActive(on);
    if (on && !cover && !coverDead && !coverLoading) coverBoot = setTimeout(loadCover, 600);
    // Away from the title for a while: hand the GPU memory back. The reel is rebuilt behind the poster next time.
    if (!on && cover) coverRest = setTimeout(dropCover, 20000);
  }
  function loadCover() {
    coverBoot = 0;
    if (cover || coverLoading || !coverOn) return;
    coverLoading = true;
    import('./cover/director.mjs')
      .then(m => m.createCoverDirector({ host: world, before: world.querySelector('.cine-grain'), reel: coverReel, dip: false }))
      .then(made => {
        cover = made; coverDead = !made;
        if (cover && !coverOn) { cover.setActive(false); coverRest = setTimeout(dropCover, 20000); }
      })
      .catch(() => { coverDead = true; })
      .finally(() => { coverLoading = false; });
  }
  function dropCover() {
    coverRest = 0;
    if (!cover || coverOn) return;
    cover.dispose(); cover = null;
    freshCoverReel();
  }
  document.addEventListener('visibilitychange', syncCover);

  // ------------------------------------------------------------------ 9 City Room Painters
  function drawRoomLA(t, W, H) {
    const p0 = camOffset(t, 0.25);
    const p1 = camOffset(t, 0.55);
    const p2 = camOffset(t, 1.0);
    const wx = W * 0.09, wy = H * 0.08, ww = W * 0.56, wh = H * 0.63;

    // Plane 0: Rainy San Gabriel night sky + misty street bokeh
    const sky = ctx.createLinearGradient(0, wy, 0, wy + wh);
    sky.addColorStop(0, '#0a1019');
    sky.addColorStop(0.6, '#141d2b');
    sky.addColorStop(1, '#1d2432');
    ctx.fillStyle = sky;
    ctx.fillRect(wx - 40, wy - 40, ww + 80, wh + 80);

    ctx.save();
    ctx.translate(p0.x, p0.y);
    // Distant dark Gabriel foothill silhouette & utility poles
    ctx.fillStyle = '#0c1119';
    ctx.beginPath();
    ctx.moveTo(wx - 60, wy + wh * 0.72);
    ctx.quadraticCurveTo(wx + ww * 0.28, wy + wh * 0.52, wx + ww * 0.65, wy + wh * 0.68);
    ctx.lineTo(wx + ww + 60, wy + wh * 0.58);
    ctx.lineTo(wx + ww + 60, wy + wh + 40);
    ctx.lineTo(wx - 60, wy + wh + 40);
    ctx.closePath();
    ctx.fill();

    // Wet urban street bokeh
    const laBokehCols = ['#eccb8d', '#d85f4b', '#6d94be'];
    for (const b of BOKEH_ORBS) {
      const pulse = 0.45 + 0.55 * Math.sin(t * b.speed + b.phase);
      ctx.globalAlpha = 0.12 + pulse * 0.22;
      ctx.fillStyle = laBokehCols[b.kind];
      ctx.beginPath();
      ctx.arc(wx + 35 + b.x * (ww - 70), wy + wh * 0.44 + b.y * (wh * 0.48), b.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.restore();

    // Plane 1: Multi-depth rain + sweeping passing car headlight beam + Venetian blinds (clipped to Plane 2 aperture)
    ctx.save();
    ctx.beginPath();
    ctx.rect(wx + p2.x, wy + p2.y, ww, wh);
    ctx.clip();

    drawRainStreaks(RAIN_FAR, wx + p0.x - 40, wy + p0.y - 40, ww + 80, wh + 80, t, '#9cb6d4', 6, 1.1, 0.75);

    // Sweeping passing car headlight beam across the window & slats
    const cycle = (t * 0.21) % 2.4;
    const sweep = cycle < 1.35 ? (cycle / 1.35) * 1.5 - 0.25 : -1;
    let beamStrength = 0;
    if (sweep > -0.25 && sweep < 1.25) {
      beamStrength = Math.sin(Math.min(1, Math.max(0, (sweep + 0.2) / 1.4)) * Math.PI);
      const sx = wx + sweep * ww + p1.x;
      const beam = ctx.createLinearGradient(sx - 190, wy, sx + 190, wy + wh);
      beam.addColorStop(0, 'rgba(255, 224, 168, 0)');
      beam.addColorStop(0.5, `rgba(255, 228, 172, ${(0.28 * beamStrength).toFixed(3)})`);
      beam.addColorStop(1, 'rgba(255, 224, 168, 0)');
      ctx.fillStyle = beam;
      ctx.fillRect(wx - 60, wy - 60, ww + 120, wh + 120);
    }

    drawRainStreaks(RAIN_NEAR, wx + p1.x - 40, wy + p1.y - 40, ww + 80, wh + 80, t, '#e8d09e', 11, 1.65, 0.9);
    drawGlassDrops(wx + p2.x - 24, wy + p2.y - 24, ww + 48, wh + 48, t, '#f2dfb8', 0.95);
    drawVenetianBlinds(wx + p2.x - 32, wy + p2.y - 8, ww + 64, wh + 16, 27, 12, null, '#f5d79c', 0.16 + beamStrength * 0.34, 0.76);
    ctx.restore();

    // Plane 2: Interior wall, window casing, desk lamp, wooden desk, steaming mug, rent envelope & chip
    ctx.save();
    ctx.translate(p2.x, p2.y);
    drawWindowFrame(wx, wy, ww, wh, '#12151c', '#231d19', true);

    // Subtle car headlight bleed stripes on the interior wall beside window
    if (beamStrength > 0.05) {
      ctx.fillStyle = `rgba(255, 224, 164, ${(beamStrength * 0.08).toFixed(3)})`;
      for (let y = wy + 30; y < wy + wh; y += 54) {
        ctx.fillRect(wx + ww + 8, y, 160, 12);
      }
    }

    // Foreground wooden desk
    const dy = H * 0.75;
    const deskG = ctx.createLinearGradient(0, dy, 0, H + 40);
    deskG.addColorStop(0, '#231914');
    deskG.addColorStop(0.35, '#17100c');
    deskG.addColorStop(1, '#0d0907');
    ctx.fillStyle = deskG;
    ctx.fillRect(-80, dy, W + 160, H - dy + 80);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-80, dy);
    ctx.lineTo(W + 80, dy);
    ctx.stroke();

    // Ink wood grain lines
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 6; i++) {
      const gy = dy + 16 + i * 24;
      ctx.beginPath();
      ctx.moveTo(-40, gy);
      ctx.lineTo(W + 40, gy + (i % 2 === 0 ? 4 : -3));
      ctx.stroke();
    }

    // Warm amber desk lamp on left edge casting pool onto desk props (leaving bottom-left dark enough for film title)
    const lampBaseX = wx + 36, lampHeadX = wx + 132, lampHeadY = dy - 165;
    const deskGlow = ctx.createRadialGradient(lampHeadX + 75, dy + 16, 14, lampHeadX + 75, dy + 10, 290);
    deskGlow.addColorStop(0, 'rgba(255, 198, 114, 0.28)');
    deskGlow.addColorStop(0.55, 'rgba(232, 160, 80, 0.09)');
    deskGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = deskGlow;
    ctx.fillRect(wx - 20, dy - 220, 640, 380);

    // Lamp arm & shade
    ctx.strokeStyle = INK;
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(lampBaseX, dy + 4);
    ctx.lineTo(lampBaseX - 18, dy - 105);
    ctx.lineTo(lampHeadX - 10, lampHeadY - 10);
    ctx.stroke();
    ctx.strokeStyle = '#9d7942';
    ctx.lineWidth = 4.5;
    ctx.stroke();

    ctx.fillStyle = '#251c16';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(lampBaseX, dy + 6, 36, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.save();
    ctx.translate(lampHeadX, lampHeadY);
    ctx.rotate(0.28);
    ctx.fillStyle = '#2b2017';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-32, 16);
    ctx.quadraticCurveTo(0, -24, 34, 16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 224, 152, 0.9)';
    ctx.beginPath();
    ctx.ellipse(1, 16, 26, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Steaming ceramic coffee mug
    const mugX = wx + 220, mugY = dy - 38;
    ctx.fillStyle = 'rgba(0,0,0,0.42)';
    ctx.beginPath();
    ctx.ellipse(mugX + 24, dy + 10, 30, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(mugX + 46, mugY + 26, 12, -Math.PI * 0.48, Math.PI * 0.48);
    ctx.stroke();
    ctx.fillStyle = '#332b26';
    ctx.lineWidth = 3;
    ctx.beginPath();
    rr(mugX, mugY, 46, 48, 7);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#18120e';
    ctx.beginPath();
    ctx.ellipse(mugX + 23, mugY + 4, 21, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    drawSteam(mugX + 23, mugY - 4, 72, 3, t, '#fff2dc', 0.25);

    // Stacked unpaid rent envelope + single clay chip
    ctx.save();
    ctx.translate(wx + 370, dy + 16);
    ctx.rotate(-0.08);
    ctx.fillStyle = '#c8bdab';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.fillRect(-52, -22, 108, 42);
    ctx.strokeRect(-52, -22, 108, 42);
    ctx.rotate(0.11);
    ctx.fillStyle = '#dfd5c3';
    ctx.fillRect(-48, -16, 112, 44);
    ctx.strokeRect(-48, -16, 112, 44);
    // Envelope flap + red overdue mark
    ctx.strokeStyle = 'rgba(24, 18, 15, 0.35)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-48, -16);
    ctx.lineTo(8, 7);
    ctx.lineTo(64, -16);
    ctx.stroke();
    ctx.strokeStyle = '#a8362e';
    ctx.lineWidth = 2;
    ctx.strokeRect(20, 6, 34, 13);
    ctx.restore();

    // Single clay chip beside rent envelope
    drawChip(wx + 476, dy + 22, 20, 7.5, '#c49b4e', '#f2e8cf', '#d4ad60');

    ctx.restore();
    drawDust(W, H, t, '#ffe3ad', 0.72);
  }

  function drawRoomOnline(t, W, H) {
    const p0 = camOffset(t, 0.25);
    const p1 = camOffset(t, 0.55);
    const p2 = camOffset(t, 1.0);

    // Pitch dark 3 AM bedroom gradient
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#050a11');
    bg.addColorStop(1, '#0b1623');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Plane 0: Faint night skyline through narrow side window on far left (aligned with Plane 2 wall frame)
    const swx = W * 0.025, swy = H * 0.11, sww = W * 0.11, swh = H * 0.56;
    ctx.save();
    ctx.beginPath();
    ctx.rect(swx + p2.x, swy + p2.y, sww, swh);
    ctx.clip();
    ctx.fillStyle = '#07111c';
    ctx.fillRect(swx + p2.x - 20, swy + p2.y - 20, sww + 40, swh + 40);
    drawSkyline(SKYLINES.online, swy + p2.y + swh, swx + p0.x * 0.6, p0.y * 0.6, '#0b1624', 'rgba(118, 197, 255, 0.35)', 'rgba(245, 198, 120, 0.28)', null);
    ctx.restore();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6;
    ctx.strokeRect(swx + p2.x, swy + p2.y, sww, swh);

    // Plane 1: Cool cyan monitor bounce + curved ultrawide monitor + angled side monitor
    ctx.save();
    ctx.translate(p1.x, p1.y);

    const mx = W * 0.165, my = H * 0.16, mw = W * 0.43, mh = H * 0.43;
    const bounce = ctx.createRadialGradient(mx + mw * 0.58, my + mh * 0.55, 40, mx + mw * 0.58, my + mh * 0.55, 560);
    bounce.addColorStop(0, 'rgba(92, 188, 255, 0.25)');
    bounce.addColorStop(0.5, 'rgba(42, 114, 178, 0.09)');
    bounce.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = bounce;
    ctx.fillRect(-80, -80, W + 160, H + 160);

    // Monitor stand neck extending cleanly behind the desk plane
    ctx.fillStyle = '#121a24';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.5;
    ctx.fillRect(mx + mw * 0.45, my + mh - 4, mw * 0.10, 108);
    ctx.strokeRect(mx + mw * 0.45, my + mh - 4, mw * 0.10, 108);

    // Curved ultrawide bezel
    ctx.fillStyle = '#07111c';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(mx, my + 8);
    ctx.quadraticCurveTo(mx + mw * 0.5, my - 6, mx + mw, my + 8);
    ctx.lineTo(mx + mw, my + mh - 8);
    ctx.quadraticCurveTo(mx + mw * 0.5, my + mh + 6, mx, my + mh - 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = 'rgba(118, 197, 255, 0.34)';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // 4 animated live poker tables flashing active seats
    const activeTable = Math.floor(t * 0.85) % 4;
    const activeSeat = Math.floor(t * 2.1) % 6;
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 2; c++) {
        const idx = r * 2 + c;
        const tx = mx + mw * (0.265 + c * 0.47);
        const ty = my + mh * (0.28 + r * 0.44);
        const isAct = idx === activeTable;

        // Mini window card frame
        ctx.fillStyle = isAct ? '#0e2438' : '#091826';
        ctx.strokeStyle = isAct ? 'rgba(118, 197, 255, 0.65)' : 'rgba(54, 98, 134, 0.38)';
        ctx.lineWidth = isAct ? 2 : 1.2;
        ctx.beginPath();
        rr(tx - mw * 0.21, ty - mh * 0.19, mw * 0.42, mh * 0.38, 6);
        ctx.fill();
        ctx.stroke();

        // Felt oval
        ctx.fillStyle = isAct ? '#14445c' : '#0d2c3d';
        ctx.strokeStyle = isAct ? '#7ad0ff' : '#2f5d7c';
        ctx.lineWidth = isAct ? 2.4 : 1.6;
        ctx.beginPath();
        ctx.ellipse(tx, ty, mw * 0.145, mh * 0.12, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Tiny board cards
        ctx.fillStyle = '#dcebf7';
        for (let k = 0; k < 3 + (idx % 2); k++) {
          ctx.fillRect(tx - 16 + k * 9, ty - 5, 6.5, 9);
        }

        // 6 seat pips around oval with animated action ring
        for (let s = 0; s < 6; s++) {
          const ang = (s / 6) * Math.PI * 2 - Math.PI * 0.5;
          const sx = tx + Math.cos(ang) * mw * 0.16;
          const sy = ty + Math.sin(ang) * mh * 0.135;
          const seatHot = isAct && s === activeSeat;
          ctx.fillStyle = seatHot ? '#ffd26a' : (s === 0 ? '#76c5ff' : '#2a4d68');
          ctx.beginPath();
          ctx.arc(sx, sy, seatHot ? 5.2 : 3.6, 0, Math.PI * 2);
          ctx.fill();
          if (seatHot) {
            const pulse = 0.5 + 0.5 * Math.sin(t * 10);
            ctx.strokeStyle = `rgba(255, 214, 106, ${(0.35 + pulse * 0.55).toFixed(3)})`;
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.arc(sx, sy, 8 + pulse * 3, 0, Math.PI * 2);
            ctx.stroke();
          }
        }
      }
    }

    // Angled side monitor with glowing HUD / range matrix bars
    const smx = mx + mw + 22, smy = my + 18, smw = W * 0.125, smh = mh * 0.88;
    ctx.fillStyle = '#07121e';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(smx, smy + 10);
    ctx.lineTo(smx + smw, smy - 4);
    ctx.lineTo(smx + smw, smy + smh + 4);
    ctx.lineTo(smx, smy + smh - 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(118, 197, 255, 0.28)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Range matrix blocks
    const cell = 11;
    for (let gr = 0; gr < 7; gr++) {
      for (let gc = 0; gc < 7; gc++) {
        const val = hash(gr * 13 + gc, 88);
        const shift = 0.5 + 0.5 * Math.sin(t * 1.1 + gr + gc);
        ctx.fillStyle = val > 0.72 ? '#ff8b5c' : val > 0.42 ? '#59c7ff' : '#173852';
        ctx.globalAlpha = 0.55 + shift * 0.35;
        ctx.fillRect(smx + 18 + gc * (cell + 2), smy + 26 + gr * (cell + 2), cell, cell);
      }
    }
    ctx.globalAlpha = 1;
    // Animated HUD stat bars below matrix
    for (let b = 0; b < 5; b++) {
      const by = smy + 138 + b * 24;
      const fillRatio = 0.35 + 0.5 * (0.5 + 0.5 * Math.sin(t * (0.7 + b * 0.25) + b * 1.9));
      ctx.fillStyle = '#10283d';
      ctx.fillRect(smx + 18, by, smw - 36, 9);
      ctx.fillStyle = b === 0 ? '#76c5ff' : b === 2 ? '#6fe3b5' : '#4a9cd4';
      ctx.fillRect(smx + 18, by, (smw - 36) * fillRatio, 9);
    }
    ctx.restore();

    // Plane 2: Desk, cool cyan desk bounce, mechanical keyboard & steaming energy/coffee cup
    ctx.save();
    ctx.translate(p2.x, p2.y);
    const dy = H * 0.69;
    const deskG = ctx.createLinearGradient(0, dy, 0, H + 40);
    deskG.addColorStop(0, '#0f1822');
    deskG.addColorStop(1, '#070b10');
    ctx.fillStyle = deskG;
    ctx.fillRect(-80, dy, W + 160, H - dy + 80);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-80, dy);
    ctx.lineTo(W + 80, dy);
    ctx.stroke();

    // Cyan monitor bounce across desk surface
    const deskBounce = ctx.createRadialGradient(W * 0.42, dy + 24, 15, W * 0.42, dy + 24, 380);
    deskBounce.addColorStop(0, 'rgba(110, 204, 255, 0.20)');
    deskBounce.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = deskBounce;
    ctx.fillRect(W * 0.08, dy, W * 0.66, 220);

    // Mechanical keyboard (angled perspective trapezoid + backlit cyan keys)
    const kx = W * 0.27, ky = dy + 36, kw = 246, kh = 62;
    ctx.fillStyle = '#121c27';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(kx + 16, ky);
    ctx.lineTo(kx + kw - 16, ky);
    ctx.lineTo(kx + kw, ky + kh);
    ctx.lineTo(kx, ky + kh);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = 'rgba(118, 206, 255, 0.48)';
    for (let kr = 0; kr < 4; kr++) {
      const inset = (3 - kr) * 3.5 + 10;
      const rowW = kw - inset * 2;
      const keys = kr === 3 ? 8 : 13;
      const keyW = rowW / keys - 3;
      for (let kc = 0; kc < keys; kc++) {
        ctx.fillRect(kx + inset + kc * (keyW + 3), ky + 8 + kr * 12, keyW, 8);
      }
    }

    // Steaming coffee / energy cup on right of keyboard
    const cx = W * 0.52, cy = dy + 10;
    ctx.fillStyle = '#131d28';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    rr(cx, cy, 42, 54, 6);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(128, 214, 255, 0.5)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(cx + 5, cy + 4);
    ctx.lineTo(cx + 37, cy + 4);
    ctx.stroke();
    drawSteam(cx + 21, cy - 5, 62, 2, t, '#9ee0ff', 0.24);

    ctx.restore();
    drawDust(W, H, t, '#88d0ff', 0.65);
  }

  function drawRoomVegas(t, W, H) {
    const p0 = camOffset(t, 0.25);
    const p1 = camOffset(t, 0.55);
    const p2 = camOffset(t, 1.0);
    const horizon = H * 0.59;

    // Plane 0: Desert dusk-to-neon sky + sweeping Luxor searchlight beam
    const sky = ctx.createLinearGradient(0, 0, 0, horizon);
    sky.addColorStop(0, '#0f0b18');
    sky.addColorStop(0.45, '#2b1623');
    sky.addColorStop(0.82, '#5c2c24');
    sky.addColorStop(1, '#9f5233');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, horizon + 20);

    ctx.save();
    ctx.translate(p0.x, p0.y);
    // Luxor searchlight beam swaying gently across dusk sky
    const luxX = W * 0.26, luxTopY = horizon - 110;
    const sway = Math.sin(t * 0.45) * 0.16;
    drawSearchlight(luxX, luxTopY, sway, horizon * 1.15, 130, 'rgba(255, 224, 152, 0.24)', 'rgba(255, 236, 184, 0.52)');
    drawSearchlight(W * 0.52, horizon - 130, Math.cos(t * 0.38) * 0.22 - 0.1, horizon, 95, 'rgba(242, 108, 178, 0.12)', 'rgba(245, 128, 192, 0.28)');

    // Distant Mojave ridge
    ctx.fillStyle = '#1b1117';
    ctx.beginPath();
    ctx.moveTo(-80, horizon);
    ctx.lineTo(W * 0.18, horizon - 46);
    ctx.lineTo(W * 0.46, horizon - 20);
    ctx.lineTo(W * 0.78, horizon - 52);
    ctx.lineTo(W + 80, horizon);
    ctx.closePath();
    ctx.fill();

    // Inked Luxor pyramid silhouette
    ctx.fillStyle = '#130c10';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(luxX - 105, horizon);
    ctx.lineTo(luxX, luxTopY);
    ctx.lineTo(luxX + 105, horizon);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Plane 1: Neon magenta/amber casino skyline + desert highway perspective
    drawSkyline(SKYLINES.vegas, horizon, p1.x, p1.y, '#181016', 'rgba(248, 188, 98, 0.78)', 'rgba(240, 92, 168, 0.68)', 'rgba(245, 104, 176, 0.78)');

    ctx.save();
    ctx.translate(p1.x, p1.y);
    const groundG = ctx.createLinearGradient(0, horizon, 0, H + 40);
    groundG.addColorStop(0, '#1e1214');
    groundG.addColorStop(1, '#0c0809');
    ctx.fillStyle = groundG;
    ctx.fillRect(-80, horizon, W + 160, H - horizon + 80);

    // Horizon neon haze
    const stripGlow = ctx.createRadialGradient(W * 0.42, horizon, 20, W * 0.42, horizon, 460);
    stripGlow.addColorStop(0, 'rgba(245, 178, 92, 0.25)');
    stripGlow.addColorStop(0.55, 'rgba(220, 80, 148, 0.11)');
    stripGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = stripGlow;
    ctx.fillRect(-80, horizon - 120, W + 160, 320);

    // Desert highway perspective
    const vx = W * 0.41;
    ctx.fillStyle = '#110c0e';
    ctx.beginPath();
    ctx.moveTo(vx - 26, horizon);
    ctx.lineTo(vx + 26, horizon);
    ctx.lineTo(W * 0.72, H + 40);
    ctx.lineTo(W * 0.04, H + 40);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(245, 186, 104, 0.62)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(vx - 26, horizon);
    ctx.lineTo(W * 0.04, H + 40);
    ctx.moveTo(vx + 26, horizon);
    ctx.lineTo(W * 0.72, H + 40);
    ctx.stroke();

    ctx.setLineDash([22, 26]);
    ctx.lineDashOffset = -(t * 170) % 48;
    ctx.strokeStyle = 'rgba(245, 186, 104, 0.5)';
    ctx.beginPath();
    ctx.moveTo(vx, horizon);
    ctx.lineTo(W * 0.38, H + 40);
    ctx.stroke();
    ctx.setLineDash([]);

    // Animated traffic lights along highway perspective
    for (const c of VEGAS_CARS) {
      const p = (c.tOffset + (c.lane > 0 ? t * c.speed : 1 - ((t * c.speed) % 1))) % 1;
      const depth = Math.pow(p, 2.2);
      const y = horizon + depth * (H - horizon + 20);
      const laneOffset = c.lane * (8 + depth * 120) + c.spread * depth * 400;
      const x = vx - depth * 42 + laneOffset;
      const r = 1.2 + depth * 3.8;
      ctx.fillStyle = c.lane > 0 ? '#ffe7b3' : '#ff5164';
      ctx.globalAlpha = 0.35 + depth * 0.65;
      ctx.beginPath();
      ctx.arc(x - r * 1.4, y, r, 0, Math.PI * 2);
      ctx.arc(x + r * 1.4, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.restore();

    // Plane 2: Slatted Venetian shadow bands & inked hotel window mullions
    ctx.save();
    ctx.translate(p2.x, p2.y);
    ctx.fillStyle = 'rgba(10, 6, 8, 0.32)';
    for (let y = 0; y < H * 0.42; y += 34) {
      ctx.fillRect(-80, y, W + 160, 12);
    }
    ctx.strokeStyle = INK;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(W * 0.04, -40);
    ctx.lineTo(W * 0.04, H + 40);
    ctx.moveTo(W * 0.65, -40);
    ctx.lineTo(W * 0.65, H + 40);
    ctx.moveTo(-80, H * 0.80);
    ctx.lineTo(W + 80, H * 0.80);
    ctx.stroke();
    ctx.restore();

    drawDust(W, H, t, '#ffd89c', 0.58);
  }

  function drawRoomBeverly(t, W, H) {
    const p0 = camOffset(t, 0.25);
    const p1 = camOffset(t, 0.55);
    const p2 = camOffset(t, 1.0);

    // Mansion night backdrop
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#0f070a');
    bg.addColorStop(0.58, '#230d14');
    bg.addColorStop(1, '#120609');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Plane 0: Glittering Hollywood Hills canyon lights behind the tall arched windows
    ctx.save();
    ctx.translate(p0.x, p0.y);
    ctx.fillStyle = '#12090d';
    ctx.beginPath();
    ctx.moveTo(-60, H * 0.48);
    ctx.quadraticCurveTo(W * 0.25, H * 0.34, W * 0.55, H * 0.45);
    ctx.lineTo(W + 60, H * 0.38);
    ctx.lineTo(W + 60, H * 0.72);
    ctx.lineTo(-60, H * 0.72);
    ctx.closePath();
    ctx.fill();

    for (const l of CANYON_LIGHTS) {
      const tw = 0.4 + 0.6 * Math.sin(t * 2.2 + l.phase);
      ctx.globalAlpha = 0.3 + tw * 0.65;
      ctx.fillStyle = l.warm ? '#ffd59c' : '#e6eefc';
      ctx.beginPath();
      ctx.arc(l.x * W * 0.72 + 40, l.y * H, l.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.restore();

    // Plane 1: Tall arched French windows (clip rain/canyon behind the two arched panes) + chandelier spotlight
    const archConfigs = [
      { cx: W * 0.22, w: W * 0.22 },
      { cx: W * 0.49, w: W * 0.24 },
    ];
    ctx.save();
    ctx.translate(p1.x, p1.y);

    // Interior dark salon plaster wall masking everything outside the two tall French arches
    ctx.fillStyle = '#14080d';
    ctx.beginPath();
    ctx.rect(-80, -60, W + 160, H * 0.80);
    for (const a of archConfigs) {
      const left = a.cx - a.w * 0.5, right = a.cx + a.w * 0.5;
      ctx.moveTo(left, H * 0.72);
      ctx.lineTo(left, H * 0.24);
      ctx.arc(a.cx, H * 0.24, a.w * 0.5, Math.PI, 0, false);
      ctx.lineTo(right, H * 0.72);
      ctx.closePath();
    }
    ctx.fill('evenodd');

    // Heavy slanted rain inside the French glass panes
    ctx.save();
    ctx.beginPath();
    for (const a of archConfigs) {
      const left = a.cx - a.w * 0.5, right = a.cx + a.w * 0.5;
      ctx.moveTo(left, H * 0.72);
      ctx.lineTo(left, H * 0.24);
      ctx.arc(a.cx, H * 0.24, a.w * 0.5, Math.PI, 0, false);
      ctx.lineTo(right, H * 0.72);
      ctx.closePath();
    }
    ctx.clip();
    drawRainStreaks(RAIN_FAR, 40, 20, W * 0.68, H * 0.72, t, '#f2b7a8', 9, 1.4, 0.72);
    drawRainStreaks(RAIN_NEAR, 40, 20, W * 0.68, H * 0.72, t, '#ffd9cc', 14, 2.0, 0.78);
    ctx.restore();

    // Tall inked French arch mullions
    ctx.strokeStyle = INK;
    ctx.lineWidth = 8;
    for (const a of archConfigs) {
      const left = a.cx - a.w * 0.5, right = a.cx + a.w * 0.5;
      ctx.beginPath();
      ctx.moveTo(left, H * 0.72);
      ctx.lineTo(left, H * 0.24);
      ctx.arc(a.cx, H * 0.24, a.w * 0.5, Math.PI, 0);
      ctx.lineTo(right, H * 0.72);
      ctx.stroke();

      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(a.cx, H * 0.24 - a.w * 0.5);
      ctx.lineTo(a.cx, H * 0.72);
      ctx.moveTo(left, H * 0.24);
      ctx.lineTo(right, H * 0.24);
      ctx.moveTo(left, H * 0.46);
      ctx.lineTo(right, H * 0.46);
      ctx.stroke();
      ctx.lineWidth = 8;
    }

    // Warm chandelier spotlight cone
    const spot = ctx.createRadialGradient(W * 0.41, H * 0.48, 22, W * 0.41, H * 0.56, 460);
    spot.addColorStop(0, 'rgba(248, 178, 134, 0.28)');
    spot.addColorStop(0.5, 'rgba(182, 68, 84, 0.11)');
    spot.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = spot;
    ctx.fillRect(-80, -80, W + 160, H + 160);
    ctx.restore();

    // Plane 2: Crimson velvet table + sculpted ivory-and-brass robotic dealer arm
    ctx.save();
    ctx.translate(p2.x, p2.y);
    // Floor / salon skirt below window
    ctx.fillStyle = '#12070a';
    ctx.fillRect(-80, H * 0.70, W + 160, H * 0.36);

    // Crimson velvet table
    const tx = W * 0.41, ty = H * 0.77;
    ctx.fillStyle = '#1f0c0f';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(tx, ty + 6, 430, 136, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#d3a56f';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.ellipse(tx, ty + 2, 392, 118, 0, 0, Math.PI * 2);
    ctx.stroke();

    const velvet = ctx.createRadialGradient(tx, ty - 24, 24, tx, ty, 385);
    velvet.addColorStop(0, '#782230');
    velvet.addColorStop(0.55, '#4c131d');
    velvet.addColorStop(1, '#24070d');
    ctx.fillStyle = velvet;
    ctx.beginPath();
    ctx.ellipse(tx, ty + 2, 388, 115, 0, 0, Math.PI * 2);
    ctx.fill();

    // Sculpted ivory-and-brass robotic dealer arm gently swaying
    const sway = Math.sin(t * 0.95) * 18;
    const bob = Math.cos(t * 1.9) * 4;
    const baseX = W * 0.47, baseY = H * 0.65;
    const elbowX = W * 0.43 + sway * 0.35, elbowY = H * 0.37 + bob * 0.5;
    const headX = W * 0.345 + sway, headY = H * 0.49 + bob;

    // Brass pedestal base
    ctx.fillStyle = '#8b683b';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(baseX - 30, baseY + 12);
    ctx.lineTo(baseX - 18, baseY - 20);
    ctx.lineTo(baseX + 18, baseY - 20);
    ctx.lineTo(baseX + 30, baseY + 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Upper & lower articulated ivory limbs with thick ink casing
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 24;
    ctx.beginPath();
    ctx.moveTo(baseX, baseY - 14);
    ctx.lineTo(elbowX, elbowY);
    ctx.lineTo(headX, headY);
    ctx.stroke();

    ctx.strokeStyle = '#ede3d1';
    ctx.lineWidth = 15;
    ctx.beginPath();
    ctx.moveTo(baseX, baseY - 14);
    ctx.lineTo(elbowX, elbowY);
    ctx.lineTo(headX, headY);
    ctx.stroke();

    // Brass joint collars
    ctx.fillStyle = '#cfa35e';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    for (const [jx, jy, r] of [[baseX, baseY - 14, 14], [elbowX, elbowY, 13]]) {
      ctx.beginPath();
      ctx.arc(jx, jy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Articulated ivory/brass card-shoe head & pulsing red optic sensor
    ctx.save();
    ctx.translate(headX, headY);
    ctx.rotate(-0.28 + sway * 0.008);
    ctx.fillStyle = '#ece1ce';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    rr(-24, -15, 42, 30, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#bfa065';
    ctx.fillRect(-10, -14, 8, 28);

    const pulse = 0.5 + 0.5 * Math.sin(t * 4.6);
    const opticGlow = ctx.createRadialGradient(-12, 0, 2, -12, 0, 28 + pulse * 12);
    opticGlow.addColorStop(0, 'rgba(255, 86, 62, 0.72)');
    opticGlow.addColorStop(1, 'rgba(255, 86, 62, 0)');
    ctx.fillStyle = opticGlow;
    ctx.beginPath();
    ctx.arc(-12, 0, 38, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ff4b36';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(-12, 0, 6.2 + pulse * 1.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.restore();
    drawDust(W, H, t, '#f7bfa2', 0.65);
  }

  function drawRoomMotel(t, W, H) {
    const p0 = camOffset(t, 0.25);
    const p1 = camOffset(t, 0.55);
    const p2 = camOffset(t, 1.0);
    const wx = W * 0.11, wy = H * 0.09, ww = W * 0.55, wh = H * 0.62;

    // Flickering buzzing coral-red neon intensity
    const buzzWave = Math.sin(t * 27) * Math.sin(t * 7.3);
    const dropOut = fract(t * 0.37) > 0.92 ? 0.32 : 1;
    const neonPulse = Math.max(0.28, (0.86 + buzzWave * 0.16) * dropOut);

    // Plane 0: Route 10 desolate night sky + wet asphalt neon reflections
    const sky = ctx.createLinearGradient(0, wy, 0, wy + wh);
    sky.addColorStop(0, '#0d0c0d');
    sky.addColorStop(0.58, '#1a1515');
    sky.addColorStop(1, '#120e0e');
    ctx.fillStyle = sky;
    ctx.fillRect(wx - 40, wy - 40, ww + 80, wh + 80);

    ctx.save();
    ctx.translate(p0.x, p0.y);
    // Faint highway utility poles
    ctx.strokeStyle = '#1f1919';
    ctx.lineWidth = 3;
    for (const px of [wx + ww * 0.18, wx + ww * 0.78]) {
      ctx.beginPath();
      ctx.moveTo(px, wy + wh * 0.18);
      ctx.lineTo(px, wy + wh * 0.68);
      ctx.moveTo(px - 22, wy + wh * 0.24);
      ctx.lineTo(px + 22, wy + wh * 0.24);
      ctx.stroke();
    }

    // Wet asphalt lot below horizon (shimmering coral-red & amber reflections)
    const lotY = wy + wh * 0.64;
    ctx.fillStyle = '#0e0b0b';
    ctx.fillRect(wx - 40, lotY, ww + 80, wh * 0.42);
    for (let i = 0; i < 24; i++) {
      const rx = wx + 36 + hash(i, 121) * (ww - 72);
      const ry = lotY + 8 + hash(i, 122) * (wh * 0.32);
      const rw = 24 + Math.sin(t * 2.4 + i) * 14;
      ctx.fillStyle = i % 3 === 0 ? '#e6a85c' : '#eb5a46';
      ctx.globalAlpha = (i % 3 === 0 ? 0.18 : 0.28 * neonPulse);
      ctx.fillRect(rx - rw * 0.5, ry, rw, 2.8);
    }
    ctx.globalAlpha = 1;
    ctx.restore();

    // Plane 1: Roadside VACANCY coral-red neon sign + bleed through worn slatted blinds (clipped to Plane 2 aperture)
    ctx.save();
    ctx.beginPath();
    ctx.rect(wx + p2.x, wy + p2.y, ww, wh);
    ctx.clip();

    // Neon glow cloud around sign
    const signX = wx + ww * 0.30, signY = wy + wh * 0.32;
    const neonGlow = ctx.createRadialGradient(signX + p1.x * 0.6, signY + p1.y * 0.6, 12, signX + p1.x * 0.6, signY + p1.y * 0.6, 290);
    neonGlow.addColorStop(0, `rgba(255, 88, 66, ${(0.44 * neonPulse).toFixed(3)})`);
    neonGlow.addColorStop(0.5, `rgba(225, 64, 48, ${(0.16 * neonPulse).toFixed(3)})`);
    neonGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = neonGlow;
    ctx.fillRect(wx - 40, wy - 40, ww + 80, wh + 80);

    // Inked roadside pole & VACANCY marquee box
    ctx.save();
    ctx.translate(p1.x * 0.6, p1.y * 0.6);
    ctx.fillStyle = '#1b1414';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.fillRect(signX - 6, signY + 26, 12, wh);
    ctx.strokeRect(signX - 6, signY + 26, 12, wh);

    ctx.fillStyle = '#161111';
    ctx.beginPath();
    rr(signX - 96, signY - 26, 192, 52, 8);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = `rgba(255, 108, 86, ${(0.85 * neonPulse).toFixed(3)})`;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    rr(signX - 89, signY - 19, 178, 38, 5);
    ctx.stroke();

    ctx.font = '700 24px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = `rgba(255, 118, 92, ${neonPulse.toFixed(3)})`;
    ctx.fillText('VACANCY', signX, signY + 1);
    ctx.restore();

    drawRainStreaks(RAIN_FAR, wx + p1.x - 40, wy + p1.y - 40, ww + 80, wh + 80, t, '#d97868', 5, 1.1, 0.42);
    // Worn slightly crooked slats so coral neon bleeds cleanly through
    drawVenetianBlinds(
      wx + p2.x - 32, wy + p2.y - 8, ww + 64, wh + 16, 30, 9,
      idx => (idx === 5 ? 0.025 : idx === 9 ? -0.02 : 0),
      '#ff7056', 0.36 * neonPulse, 0.72,
    );
    ctx.restore();

    // Plane 2: Interior motel wall, coral bleed, foreground nightstand & dim amber bedside lamp
    ctx.save();
    ctx.translate(p2.x, p2.y);
    drawWindowFrame(wx, wy, ww, wh, '#171311', '#261f1b', true);

    // Coral neon bleed spilled onto right interior wall & windowsill
    ctx.fillStyle = `rgba(255, 92, 68, ${(0.09 * neonPulse).toFixed(3)})`;
    ctx.fillRect(wx + ww + 4, wy + 20, 120, wh - 30);

    // Foreground nightstand on lower left-center
    const ny = H * 0.75;
    ctx.fillStyle = '#181410';
    ctx.fillRect(-80, ny, W + 160, H - ny + 80);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-80, ny);
    ctx.lineTo(W + 80, ny);
    ctx.stroke();

    // Dim amber bedside lamp on nightstand
    const lx = wx + ww - 84, ly = ny - 92;
    const lampPool = ctx.createRadialGradient(lx, ny + 8, 8, lx, ny + 8, 195);
    lampPool.addColorStop(0, 'rgba(235, 178, 96, 0.24)');
    lampPool.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = lampPool;
    ctx.fillRect(lx - 210, ny - 140, 420, 260);

    ctx.fillStyle = '#2a221c';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    rr(lx - 14, ly + 42, 28, 52, 6);
    ctx.fill();
    ctx.stroke();

    // Trapezoid drum lampshade
    const shG = ctx.createLinearGradient(0, ly - 16, 0, ly + 44);
    shG.addColorStop(0, '#785a36');
    shG.addColorStop(1, '#cfa462');
    ctx.fillStyle = shG;
    ctx.beginPath();
    ctx.moveTo(lx - 26, ly - 16);
    ctx.lineTo(lx + 26, ly - 16);
    ctx.lineTo(lx + 42, ly + 44);
    ctx.lineTo(lx - 42, ly + 44);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Diamond motel room key fob (Room 204)
    ctx.save();
    ctx.translate(lx - 86, ny + 22);
    ctx.rotate(0.26);
    ctx.fillStyle = '#8b2e26';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(24, 0);
    ctx.lineTo(0, 14);
    ctx.lineTo(-24, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.restore();
    drawDust(W, H, t, '#f2b88d', 0.55);
  }

  function drawRoomTaipei(t, W, H) {
    const p0 = camOffset(t, 0.25);
    const p1 = camOffset(t, 0.55);
    const p2 = camOffset(t, 1.0);
    const horizon = H * 0.58;

    // Humid teal-charcoal night sky
    const sky = ctx.createLinearGradient(0, 0, 0, horizon);
    sky.addColorStop(0, '#071214');
    sky.addColorStop(0.65, '#122628');
    sky.addColorStop(1, '#1a3636');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, horizon + 20);

    // Plane 0: Misty Taipei 101-inspired tiered tower & night-market bokeh glow
    ctx.save();
    ctx.translate(p0.x, p0.y);
    const tx = W * 0.45;
    ctx.fillStyle = '#0c1c1e';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    for (let seg = 0; seg < 6; seg++) {
      const sy = horizon - 55 - seg * 38;
      const sw = 48 - seg * 2.5;
      ctx.beginPath();
      ctx.moveTo(tx - sw * 0.42, sy + 38);
      ctx.lineTo(tx - sw * 0.5, sy);
      ctx.lineTo(tx + sw * 0.5, sy);
      ctx.lineTo(tx + sw * 0.42, sy + 38);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(tx, horizon - 285);
    ctx.lineTo(tx, horizon - 335);
    ctx.stroke();

    // Warm amber & jade-teal night-market bokeh
    const tpCols = ['#f4cf82', '#3ecab5', '#f0a65b'];
    for (const b of BOKEH_ORBS) {
      const pulse = 0.5 + 0.5 * Math.sin(t * b.speed + b.phase);
      ctx.globalAlpha = 0.14 + pulse * 0.22;
      ctx.fillStyle = tpCols[b.kind];
      ctx.beginPath();
      ctx.arc(40 + b.x * (W * 0.65), horizon * 0.48 + b.y * (horizon * 0.46), b.r * 0.85, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.restore();

    // Plane 1: Wet Taipei alley buildings + vertical amber/jade reflections on wet asphalt + tropical rain
    drawSkyline(SKYLINES.taipei, horizon, p1.x, p1.y, '#0b191b', 'rgba(244, 207, 130, 0.65)', 'rgba(62, 202, 181, 0.65)', 'rgba(62, 202, 181, 0.52)');

    ctx.save();
    ctx.translate(p1.x, p1.y);
    const roadG = ctx.createLinearGradient(0, horizon, 0, H + 40);
    roadG.addColorStop(0, '#102123');
    roadG.addColorStop(1, '#081112');
    ctx.fillStyle = roadG;
    ctx.fillRect(-80, horizon, W + 160, H - horizon + 80);

    // Vertical shimmering amber & jade-teal reflections on wet asphalt
    for (let i = 0; i < 34; i++) {
      const rx = 50 + hash(i, 211) * (W * 0.72);
      const ry = horizon + 12 + hash(i, 212) * (H - horizon - 50);
      const rh = 24 + hash(i, 213) * 44;
      const sway = Math.sin(t * 2.5 + i * 1.3) * 3;
      ctx.fillStyle = i % 2 === 0 ? '#f4cf82' : '#40cfb8';
      ctx.globalAlpha = 0.18 + 0.14 * Math.sin(t * 1.9 + i);
      ctx.fillRect(rx + sway, ry, 4 + (i % 3) * 2, rh);
    }
    ctx.globalAlpha = 1;

    // Diagonal tropical rain streaks
    drawRainStreaks(RAIN_FAR, -40, 0, W + 80, H, t, '#9ee5d8', 15, 1.2, 0.58);
    drawRainStreaks(RAIN_NEAR, -40, 0, W + 80, H, t, '#f5d99c', 22, 1.8, 0.68);
    ctx.restore();

    // Plane 2: Inked balcony handrail + warm steaming teacup silhouette on the left
    ctx.save();
    ctx.translate(p2.x, p2.y);
    // Left balcony pillar
    ctx.fillStyle = '#091214';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.fillRect(-80, -40, 128, H + 80);
    ctx.strokeRect(-80, -40, 128, H + 80);

    // Balcony railing bar & balusters
    const railY = H * 0.74;
    ctx.fillStyle = '#0d191b';
    ctx.fillRect(-80, railY, W + 160, 14);
    ctx.strokeRect(-80, railY, W + 160, 14);
    ctx.fillStyle = '#081012';
    ctx.fillRect(-80, railY + 95, W + 160, H - railY);
    for (let x = 70; x < W; x += 86) {
      ctx.fillRect(x, railY + 14, 7, 84);
      ctx.strokeRect(x, railY + 14, 7, 84);
    }

    // Small balcony side ledge on the left + steaming ceramic teacup silhouette
    const ledgeX = W * 0.08, ledgeY = railY - 4;
    ctx.fillStyle = '#101b1d';
    ctx.beginPath();
    rr(ledgeX, ledgeY, 170, 26, 5);
    ctx.fill();
    ctx.stroke();

    const cupX = ledgeX + 86, cupY = ledgeY - 28;
    const cupGlow = ctx.createRadialGradient(cupX, cupY + 12, 4, cupX, cupY + 12, 85);
    cupGlow.addColorStop(0, 'rgba(244, 207, 130, 0.24)');
    cupGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = cupGlow;
    ctx.fillRect(cupX - 95, cupY - 85, 190, 190);

    ctx.fillStyle = '#182426';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(cupX - 18, cupY);
    ctx.quadraticCurveTo(cupX - 16, cupY + 28, cupX, cupY + 28);
    ctx.quadraticCurveTo(cupX + 16, cupY + 28, cupX + 18, cupY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(244, 207, 130, 0.42)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(cupX, cupY, 17, 4, 0, 0, Math.PI * 2);
    ctx.stroke();
    drawSteam(cupX, cupY - 5, 68, 3, t, '#f7e4bc', 0.27);
    ctx.restore();

    drawDust(W, H, t, '#d2f2e8', 0.45);
  }

  function drawRoomEurope(t, W, H) {
    const p0 = camOffset(t, 0.25);
    const p1 = camOffset(t, 0.55);
    const p2 = camOffset(t, 1.0);
    const horizon = H * 0.55;

    // Plane 0: Sunlit Mediterranean morning sky + warm coastal stone skyline
    const sky = ctx.createLinearGradient(0, 0, 0, horizon);
    sky.addColorStop(0, '#16385e');
    sky.addColorStop(0.45, '#356c9c');
    sky.addColorStop(0.82, '#8bb5d1');
    sky.addColorStop(1, '#f4d9ad');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, horizon + 20);

    ctx.save();
    ctx.translate(p0.x, p0.y);
    // Morning sun glow
    const sunX = W * 0.36, sunY = H * 0.23;
    const sunG = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 340);
    sunG.addColorStop(0, 'rgba(255, 246, 214, 0.72)');
    sunG.addColorStop(0.28, 'rgba(248, 218, 166, 0.28)');
    sunG.addColorStop(1, 'rgba(248, 218, 166, 0)');
    ctx.fillStyle = sunG;
    ctx.fillRect(-80, -80, W + 160, horizon + 160);
    ctx.restore();

    drawSkyline(SKYLINES.europe, horizon, p0.x, p0.y, '#6d5e52', 'rgba(255, 232, 186, 0.45)', null, null);

    // Plane 1: Sapphire sea + sparkling glints + distant harbor yachts
    ctx.save();
    ctx.translate(p1.x, p1.y);
    const sea = ctx.createLinearGradient(0, horizon, 0, H + 40);
    sea.addColorStop(0, '#2a6d9c');
    sea.addColorStop(0.45, '#194a73');
    sea.addColorStop(1, '#0e2842');
    ctx.fillStyle = sea;
    ctx.fillRect(-80, horizon, W + 160, H - horizon + 80);

    // Sparkling sapphire sea glints along sun reflection path
    ctx.fillStyle = '#fff3d4';
    for (const g of SEA_GLINTS) {
      const gx = W * 0.14 + g.x * (W * 0.56);
      const gy = horizon + 12 + g.y * (H * 0.24);
      const twinkle = Math.max(0, Math.sin(t * g.speed + g.phase));
      ctx.globalAlpha = twinkle * 0.72;
      ctx.fillRect(gx - g.w * 0.5, gy, g.w * (0.4 + twinkle * 0.6), 2.2);
    }
    ctx.globalAlpha = 1;

    // Distant harbor yachts gently bobbing
    const yachts = [
      { x: W * 0.24, y: horizon + 36, s: 0.72, p: 0.2 },
      { x: W * 0.48, y: horizon + 56, s: 1.0, p: 1.8 },
      { x: W * 0.62, y: horizon + 28, s: 0.62, p: 3.1 },
    ];
    for (const yt of yachts) {
      const bob = Math.sin(t * 1.4 + yt.p) * 2.2;
      const sway = Math.cos(t * 1.1 + yt.p) * 0.03;
      ctx.save();
      ctx.translate(yt.x, yt.y + bob);
      ctx.scale(yt.s, yt.s);
      ctx.rotate(sway);
      ctx.fillStyle = '#f2ede2';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-26, 0);
      ctx.lineTo(28, 0);
      ctx.lineTo(18, 9);
      ctx.lineTo(-20, 9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Mast & sail
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -34);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 250, 240, 0.88)';
      ctx.beginPath();
      ctx.moveTo(2, -32);
      ctx.lineTo(19, -4);
      ctx.lineTo(2, -4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();

    // Plane 2: Shaded Mediterranean balcony floor/balustrade + billowing ivory linen curtain (sin cloth wave!)
    ctx.save();
    ctx.translate(p2.x, p2.y);

    // Warm dark shaded interior stone floor/balustrade so bottom-left white title stays high-contrast
    const balY = H * 0.73;
    const stoneG = ctx.createLinearGradient(0, balY, 0, H + 40);
    stoneG.addColorStop(0, '#2b241f');
    stoneG.addColorStop(0.35, '#191411');
    stoneG.addColorStop(1, '#0d0a09');
    ctx.fillStyle = stoneG;
    ctx.fillRect(-80, balY + 46, W + 160, H - balY);

    // Stone balcony handrail + balusters
    ctx.fillStyle = '#3b3129';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.5;
    ctx.fillRect(-80, balY, W + 160, 16);
    ctx.strokeRect(-80, balY, W + 160, 16);
    for (let x = 20; x < W; x += 72) {
      ctx.fillStyle = '#29211b';
      ctx.fillRect(x, balY + 16, 14, 34);
      ctx.strokeRect(x, balY + 16, 14, 34);
    }

    // Translucent ivory linen curtain softly billowing in coastal breeze
    const drawLinenCurtain = (anchorX, baseW, dir) => {
      const strips = 24;
      const topY = -40, botY = H * 0.88;
      const stepY = (botY - topY) / strips;

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(anchorX, topY);
      ctx.lineTo(anchorX + dir * baseW, topY);
      for (let i = 0; i <= strips; i++) {
        const y = topY + i * stepY;
        const frac = i / strips;
        const wave = Math.sin(t * 1.45 - frac * 4.2) * (12 + frac * 34) + Math.cos(t * 0.9 - frac * 2.1) * 8 * frac;
        ctx.lineTo(anchorX + dir * (baseW + wave), y);
      }
      ctx.lineTo(anchorX, botY);
      ctx.closePath();

      const cg = ctx.createLinearGradient(anchorX, 0, anchorX + dir * (baseW + 40), H * 0.85);
      cg.addColorStop(0, 'rgba(247, 239, 224, 0.76)');
      cg.addColorStop(0.58, 'rgba(242, 231, 210, 0.44)');
      cg.addColorStop(1, 'rgba(255, 248, 236, 0.16)');
      ctx.fillStyle = cg;
      ctx.fill();

      ctx.strokeStyle = 'rgba(28, 22, 18, 0.34)';
      ctx.lineWidth = 2.0;
      ctx.stroke();

      // Soft vertical cloth pleat shadow ribbons
      for (let p = 1; p <= 3; p++) {
        ctx.strokeStyle = 'rgba(130, 114, 96, 0.18)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        for (let i = 0; i <= strips; i++) {
          const y = topY + i * stepY;
          const frac = i / strips;
          const wave = Math.sin(t * 1.45 - frac * 4.2 + p * 0.7) * (7 + frac * 22);
          const x = anchorX + dir * (baseW * (p * 0.24) + wave);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.restore();
    };
    drawLinenCurtain(-40, 140, 1);
    drawLinenCurtain(W + 40, 145, -1);

    // Subtle shaded interior balcony corner gradient so bottom-left white typography always reads cleanly
    const cornerShade = ctx.createRadialGradient(W * 0.18, H * 0.88, 30, W * 0.18, H * 0.88, 420);
    cornerShade.addColorStop(0, 'rgba(10, 8, 8, 0.72)');
    cornerShade.addColorStop(1, 'rgba(10, 8, 8, 0)');
    ctx.fillStyle = cornerShade;
    ctx.fillRect(-80, H * 0.56, W * 0.55, H * 0.50);

    ctx.restore();
    drawDust(W, H, t, '#fff4dc', 0.52);
  }

  function drawRoomJeju(t, W, H) {
    const p0 = camOffset(t, 0.25);
    const p1 = camOffset(t, 0.55);
    const p2 = camOffset(t, 1.0);
    const horizon = H * 0.57;

    // Plane 0: Moody Jeju slate-purple sky + volcanic basalt cliffs
    const sky = ctx.createLinearGradient(0, 0, 0, horizon);
    sky.addColorStop(0, '#0f1016');
    sky.addColorStop(0.62, '#22212b');
    sky.addColorStop(1, '#39333c');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, horizon + 20);

    ctx.save();
    ctx.translate(p0.x, p0.y);
    // Overcast horizon faint amber break
    const haz = ctx.createRadialGradient(W * 0.46, horizon, 10, W * 0.46, horizon, 380);
    haz.addColorStop(0, 'rgba(230, 185, 124, 0.16)');
    haz.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = haz;
    ctx.fillRect(-80, 0, W + 160, horizon + 40);

    // Jagged dark basalt sea cliffs & columnar rocks
    ctx.fillStyle = '#121116';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-80, horizon + 10);
    ctx.lineTo(W * 0.08, horizon - 115);
    ctx.lineTo(W * 0.18, horizon - 92);
    ctx.lineTo(W * 0.25, horizon - 148);
    ctx.lineTo(W * 0.34, horizon - 55);
    ctx.lineTo(W * 0.44, horizon - 12);
    ctx.lineTo(W * 0.56, horizon - 72);
    ctx.lineTo(W * 0.63, horizon - 38);
    ctx.lineTo(W + 80, horizon + 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sea stack off right coast
    ctx.beginPath();
    ctx.moveTo(W * 0.72, horizon + 12);
    ctx.lineTo(W * 0.745, horizon - 62);
    ctx.lineTo(W * 0.785, horizon - 50);
    ctx.lineTo(W * 0.805, horizon + 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Plane 1: Dark ocean swell + layered drifting sea mist clouds
    ctx.save();
    ctx.translate(p1.x, p1.y);
    const sea = ctx.createLinearGradient(0, horizon, 0, H + 40);
    sea.addColorStop(0, '#1e212b');
    sea.addColorStop(0.55, '#13151c');
    sea.addColorStop(1, '#09090d');
    ctx.fillStyle = sea;
    ctx.fillRect(-80, horizon, W + 160, H - horizon + 80);

    // Subtle rolling ocean swell & foam lines
    ctx.strokeStyle = 'rgba(205, 198, 214, 0.16)';
    ctx.lineWidth = 2;
    for (let w = 0; w < 9; w++) {
      const wy = horizon + 24 + w * 34 + Math.sin(t * 0.9 + w) * 3;
      ctx.beginPath();
      for (let x = -60; x <= W + 60; x += 90) {
        const y = wy + Math.sin(x * 0.008 + t * 1.1 + w) * 4;
        if (x === -60) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    // Layered drifting sea mist clouds
    ctx.fillStyle = '#c8c4d2';
    for (const m of MIST_BANKS) {
      const mx = ((m.x + t * m.speed) % 1.35 - 0.18) * W;
      const my = m.y * H + Math.sin(t * 0.4 + m.x * 8) * 6;
      ctx.globalAlpha = m.a;
      ctx.beginPath();
      ctx.ellipse(mx, my, m.rx, m.ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.restore();

    // Plane 2: Resort floor-to-ceiling glass mullions + fine rain droplets + warm gold VIP lounge reflection on glass edge
    ctx.save();
    ctx.translate(p2.x, p2.y);
    drawRainStreaks(RAIN_FAR, 0, 0, W, H, t, '#9ba2b8', 5, 1.0, 0.35);
    drawGlassDrops(0, 0, W, H, t, '#d6cfdf', 0.85);

    // Warm gold VIP lounge reflection on the right & left glass edges
    const vipRef = ctx.createLinearGradient(W * 0.62, 0, W, H);
    vipRef.addColorStop(0, 'rgba(230, 185, 124, 0)');
    vipRef.addColorStop(0.55, 'rgba(230, 185, 124, 0.08)');
    vipRef.addColorStop(1, 'rgba(246, 204, 134, 0.24)');
    ctx.fillStyle = vipRef;
    ctx.fillRect(W * 0.56, -40, W * 0.48, H + 80);

    // Reflected distant chandelier orbs on the glass edge
    ctx.fillStyle = '#f5cb86';
    for (let i = 0; i < 4; i++) {
      ctx.globalAlpha = 0.09 + 0.04 * Math.sin(t * 1.4 + i);
      ctx.beginPath();
      ctx.arc(W * 0.86 + (i % 2) * 32, H * 0.22 + i * 26, 12 - i * 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Resort floor-to-ceiling bronze-inked glass mullions
    ctx.strokeStyle = INK;
    ctx.lineWidth = 10;
    for (const mx of [W * 0.05, W * 0.35, W * 0.67, W * 0.96]) {
      ctx.beginPath();
      ctx.moveTo(mx, -40);
      ctx.lineTo(mx, H + 40);
      ctx.stroke();
    }
    ctx.fillStyle = '#0c0b0e';
    ctx.fillRect(-80, H * 0.82, W + 160, H * 0.24);
    ctx.strokeStyle = 'rgba(230, 185, 124, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-80, H * 0.82);
    ctx.lineTo(W + 80, H * 0.82);
    ctx.stroke();

    ctx.restore();
    drawDust(W, H, t, '#f0ce96', 0.45);
  }

  function drawRoomMacau(t, W, H) {
    const p0 = camOffset(t, 0.25);
    const p1 = camOffset(t, 0.55);
    const p2 = camOffset(t, 1.0);
    const horizon = H * 0.61;

    // Subtle occasional distant sheet-lightning flash behind low storm clouds (every ~8.5s)
    const ltPhase = (t + 2.4) % 8.5;
    let flash = 0;
    if (ltPhase < 0.42) {
      flash = ltPhase < 0.14 ? Math.sin((ltPhase / 0.14) * Math.PI) * 0.85 : Math.sin(((ltPhase - 0.14) / 0.28) * Math.PI) * 0.45;
    }

    // Plane 0: Dramatic typhoon-eve brooding sky + storm clouds + sheet lightning glow
    const sky = ctx.createLinearGradient(0, 0, 0, horizon);
    sky.addColorStop(0, '#060c0e');
    sky.addColorStop(0.65, '#0e1f1e');
    sky.addColorStop(1, '#183330');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, horizon + 20);

    ctx.save();
    ctx.translate(p0.x, p0.y);
    if (flash > 0.01) {
      const lg = ctx.createRadialGradient(W * 0.34, H * 0.22, 16, W * 0.34, H * 0.22, 480);
      lg.addColorStop(0, `rgba(198, 240, 238, ${(0.34 * flash).toFixed(3)})`);
      lg.addColorStop(0.55, `rgba(120, 205, 198, ${(0.14 * flash).toFixed(3)})`);
      lg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = lg;
      ctx.fillRect(-80, -80, W + 160, horizon + 80);
    }

    // Low brooding storm cloud silhouettes
    ctx.fillStyle = '#081214';
    for (let c = 0; c < 6; c++) {
      const cx = ((c * 290 + t * 14) % (W + 320)) - 160;
      const cy = H * (0.14 + (c % 3) * 0.06);
      ctx.globalAlpha = 0.62;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 195, 42, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Slow sweeping spotlight beam from Cotai promenade
    const beamAngle = Math.sin(t * 0.36) * 0.26;
    drawSearchlight(W * 0.38, horizon - 80, beamAngle, horizon * 1.1, 130, 'rgba(246, 214, 141, 0.20)', 'rgba(64, 212, 174, 0.28)');
    ctx.restore();

    // Plane 1: Soaring black-gold & emerald Cotai casino towers + rippling dark harbor reflections
    drawSkyline(SKYLINES.macau, horizon, p1.x, p1.y, '#091112', 'rgba(246, 214, 141, 0.82)', 'rgba(60, 214, 168, 0.72)', 'rgba(246, 214, 141, 0.85)');

    ctx.save();
    ctx.translate(p1.x, p1.y);
    const bay = ctx.createLinearGradient(0, horizon, 0, H + 40);
    bay.addColorStop(0, '#0c1f1d');
    bay.addColorStop(0.5, '#071312');
    bay.addColorStop(1, '#040909');
    ctx.fillStyle = bay;
    ctx.fillRect(-80, horizon, W + 160, H - horizon + 80);

    // Rippling black-gold and emerald tower reflections across dark harbor water
    for (let i = 0; i < 48; i++) {
      const rx = hash(i, 311) * W;
      const ry = horizon + 12 + hash(i, 312) * (H - horizon - 32);
      const rw = 26 + Math.sin(t * 2.3 + i) * 22;
      ctx.fillStyle = i % 3 === 0 ? '#3ad0a2' : '#f6d68d';
      ctx.globalAlpha = 0.16 + 0.12 * Math.sin(t * 2.0 + i * 1.2);
      ctx.fillRect(rx - rw * 0.5, ry, rw, 2.6);
    }
    ctx.globalAlpha = 1;
    ctx.restore();

    // Plane 2: Tall luxury suite window mullions + glistening raindrops sliding down tall glass
    ctx.save();
    ctx.translate(p2.x, p2.y);
    drawRainStreaks(RAIN_FAR, 0, 0, W, H, t, '#93cfc4', 12, 1.15, 0.45);
    drawGlassDrops(0, 0, W, H, t, '#f8dfa4', 1.15);

    // Sleek dark-brass luxury suite window mullions
    ctx.strokeStyle = INK;
    ctx.lineWidth = 10;
    for (const mx of [W * 0.045, W * 0.36, W * 0.69]) {
      ctx.beginPath();
      ctx.moveTo(mx, -40);
      ctx.lineTo(mx, H + 40);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(246, 214, 141, 0.24)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(mx + 5, -40);
      ctx.lineTo(mx + 5, H + 40);
      ctx.stroke();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 10;
    }

    ctx.fillStyle = '#070c0c';
    ctx.fillRect(-80, H * 0.81, W + 160, H * 0.25);
    ctx.strokeStyle = 'rgba(246, 214, 141, 0.36)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-80, H * 0.81);
    ctx.lineTo(W + 80, H * 0.81);
    ctx.stroke();
    ctx.restore();

    drawDust(W, H, t, '#f7dd9c', 0.52);
  }

  const ROOM_PAINTERS = {
    la: drawRoomLA,
    online: drawRoomOnline,
    vegas: drawRoomVegas,
    beverly: drawRoomBeverly,
    motel: drawRoomMotel,
    taipei: drawRoomTaipei,
    europe: drawRoomEurope,
    jeju: drawRoomJeju,
    macau: drawRoomMacau,
  };

  function drawRoomScene(key, t) {
    const extPainter = getScenePainter?.(key) || SCENE_PAINTERS?.[key] || getScenePainter?.(sceneCity) || SCENE_PAINTERS?.[sceneCity];
    if (typeof extPainter === 'function') {
      try {
        extPainter(ctx, canvas.width, canvas.height, t, { x: smoothX, y: smoothY }, { stageId: currentStageId, sceneId: key, city: sceneCity });
        return;
      } catch { /* fall back to built-in city painter */ }
    }
    const painter = ROOM_PAINTERS[sceneCity] || ROOM_PAINTERS[key] || ROOM_PAINTERS.la;
    painter(t, canvas.width, canvas.height);
  }

  function isWorldOccludedByPhone() {
    return typeof document !== 'undefined' && !finale.hidden;
  }

  function startLoop() {
    cancelAnimationFrame(raf);
    const t0 = performance.now();
    let lastTickMs = t0;
    let paintedOnce = false;
    const tick = now => {
      syncCover();
      if (world.hidden || document.hidden) { raf = 0; return; }
      const still = document.body.classList.contains('reduced-motion');
      // Cancel rAF only when full-bleed Finale covers .cine-world; keep exterior backdrops live behind the phone!
      if (paintedOnce && !still && isWorldOccludedByPhone()) {
        raf = 0;
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTickMs) / 1000));
      lastTickMs = now;
      // Second-order viscous fluid-head damping: gentle onset lag + smooth settle without twitchiness
      const damp = 1 - Math.exp(-dt * 2.55);
      midPtrX += (ptrX - midPtrX) * damp;
      midPtrY += (ptrY - midPtrY) * damp;
      smoothX += (midPtrX - smoothX) * damp;
      smoothY += (midPtrY - smoothY) * damp;
      const t = (now - t0) / 1000;
      if (sceneMode === 'title') {
        if (cover?.live) { raf = 0; return; }
        drawTitleScene(t);
        paintedOnce = true;
      } else if (sceneMode === 'cutscene') {
        if (currentShot) {
          const elapsed = still ? 7 : Math.max(0, now - shotStartMs) / 1000;
          const shotT = Math.min(1, elapsed / 7);
          const pointer = { x: smoothX, y: smoothY };
          const painter = getCutscenePainter(currentShot.painter || currentShot.sceneId);
          if (painter) {
            painter(ctx, canvas.width, canvas.height, elapsed, shotT, pointer, currentShot);
          } else {
            const venue = getScenePainter?.(currentShot.sceneId || sceneCity);
            if (venue) venue(ctx, canvas.width, canvas.height, elapsed, pointer, currentShot);
            else CUTSCENE_CG_PAINTERS.cg_lab_layoff(ctx, canvas.width, canvas.height, elapsed, shotT, pointer, currentShot);
          }
          paintedOnce = true;
        }
      } else {
        drawRoomScene(sceneKey, t);
        paintedOnce = true;
      }
      if (still) { raf = 0; return; }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  }
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && !world.hidden && !raf && !isWorldOccludedByPhone()) startLoop();
  });
  if (typeof MutationObserver === 'function' && typeof document !== 'undefined') {
    const phoneWakeObserver = new MutationObserver(() => {
      if (!world.hidden && !document.hidden && !raf && !isWorldOccludedByPhone()) startLoop();
    });
    phoneWakeObserver.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'hidden'] });
  }

  function hideInPersonDialogue() {
    try {
      globalThis.riverLabVoiceover?.stop?.('cutscene');
      globalThis.riverLabVoiceover?.stop?.('in_person');
    } catch { /* ignore */ }
    ui.querySelector('.cine-dialogue-card')?.remove();
  }

  function hideWorld() {
    clearTimeout(roomSubTimer);
    clearTimeout(worldHideTimer);
    ++worldVisToken;
    const wasTitle = sceneMode === 'title';
    currentShot = null;
    veil.hidden = true;
    hideInPersonDialogue();
    world.classList.remove('on', 'cutscene-mode');
    if (wasTitle) {
      ui.querySelector('.title-layout')?.remove();
      world.hidden = true;
      syncCover();
      cancelAnimationFrame(raf);
      raf = 0;
      return;
    }
    worldHideTimer = setTimeout(() => {
      worldHideTimer = 0;
      if (!world.classList.contains('on')) {
        world.hidden = true;
        cancelAnimationFrame(raf);
        raf = 0;
        if (veil.width > 1) { veil.width = 1; veil.height = 1; }
        try { releaseWebGLSceneTargets(); } catch { /* ignore */ }
      }
    }, 320);
  }

  let activeDialogueFinish = null;
  let activeCutsceneCtl = null;

  function showInPersonDialogue(beats = [], { onChoice, onDone, onContinue, continueLabel, onOpenPhoneApp, shotOwner: optShotOwner = null, phase: optsPhase, city: optCity, sceneId: optSceneId, stage: optStage } = {}) {
    const list = Array.isArray(beats) ? beats.filter(Boolean) : [];
    const cut = sceneMode === 'cutscene' && Boolean(currentShot);
    const inferredPhase = optsPhase
      || (list.length && list.every(b => b.phase === 'mid') ? 'mid'
        : list.length && list.every(b => b.phase === 'exit') ? 'exit'
        : '');
    const effectiveContinueLabel = continueLabel
      || (inferredPhase === 'mid' ? '回到牌桌 →' : inferredPhase === 'exit' ? '继续 →' : '入座开牌 →');

    if (!list.length) {
      hideInPersonDialogue();
      if (inferredPhase === 'mid') hideWorld();
      (onContinue || onDone)?.();
      return;
    }

    const openedWorld = world.hidden;
    if (openedWorld) {
      clearTimeout(worldHideTimer);
      worldHideTimer = 0;
      if (optStage?.city || optCity) sceneCity = optStage?.city || optCity;
      if (optStage?.id) currentStageId = optStage.id;
      if (optSceneId || optStage?.sceneId) sceneKey = optSceneId || optStage.sceneId;
      ui.querySelector('.title-layout')?.remove();
      if (inferredPhase === 'mid' || inferredPhase === 'exit') {
        const rft = ui.querySelector('#roomFilmTitle');
        if (rft) rft.hidden = true;
      }
      if (sceneMode !== 'room') sceneMode = 'room';
      world.hidden = false;
      world.classList.remove('title-mode', 'cutscene-mode');
      world.classList.add('room-mode');
      const visTok = ++worldVisToken;
      requestAnimationFrame(() => { if (visTok === worldVisToken) world.classList.add('on'); });
      startLoop();
    }
    const bar = ui.querySelector('#roomLeaveBar');
    if (bar) { bar.classList.remove('show'); bar.hidden = true; }

    let card = ui.querySelector('.cine-dialogue-card');
    if (!card) {
      card = document.createElement('div');
      card.className = 'cine-dialogue-card monologue';
      ui.appendChild(card);
    }

    const finishDialogue = (picked = undefined) => {
      activeDialogueFinish = null;
      hideInPersonDialogue();
      if (openedWorld || inferredPhase === 'mid') hideWorld();
      (onContinue || onDone)?.(picked);
    };
    activeDialogueFinish = () => finishDialogue();

    let idx = 0;
    const renderBeat = (beatIndex, overrideLines = null, overrideAfterChoice = false, heroReplyText = '', pickedChoice = null) => {
      const beat = list[beatIndex];
      if (!beat) {
        finishDialogue(pickedChoice);
        return;
      }
      const cast = CAREER_CAST[beat.speakerId];
      const speaker = beat.speaker || beat.name || beat.who || cast?.name || beat.speakerId || (cut ? '旁白' : 'Danny');
      const tag = beat.tag || beat.role || beat.title || '';
      const rawLines = overrideLines || (Array.isArray(beat.lines) ? beat.lines : [beat.line || beat.text].filter(Boolean));
      const lines = cut ? rawLines : rawLines.slice(0, 3);
      const choices = !overrideAfterChoice && Array.isArray(beat.choices) ? (cut ? beat.choices : beat.choices.slice(0, 3)) : [];
      const isLast = beatIndex >= list.length - 1;

      const isSelfOrNarration = !speaker || speaker === '旁白' || beat.speakerId === 'narrator';
      if (!overrideAfterChoice) {
        try {
          if (cut) globalThis.riverLabVoiceover?.speakCutsceneBeat?.(beat, optShotOwner);
          else globalThis.riverLabVoiceover?.speakInPersonBeat?.(beat, currentStageId);
        } catch { /* ignore */ }
      }
      const figKey = beat.fig || beat.speakerId || (speaker === '你' || speaker === '陈默' ? 'Justin' : speaker);
      const figVariant = beat.variant || beat.model || '';
      const figPose = beat.pose || (speaker === 'Sora' || speaker === 'Marcus' ? 'dialogue_cold' : speaker === '老 Ray' || speaker === '老臧' ? 'dialogue_mentor' : 'dialogue_warm');
      const figTone = beat.tone || cast?.color || '';
      card.classList.toggle('has-portrait', !isSelfOrNarration);
      card.classList.toggle('monologue', isSelfOrNarration);

      const portraitHtml = !isSelfOrNarration
        ? `<div class="cdc-portrait" aria-hidden="true">
             <canvas class="figure" data-fig="${esc(figKey)}"${figVariant ? ` data-variant="${esc(figVariant)}"` : ''}${figTone ? ` data-tone="${esc(figTone)}"` : ''} data-pose="${esc(figPose)}"></canvas>
             <div class="cdc-portrait-tag">${esc(speaker)}</div>
           </div>`
        : '';

      card.innerHTML = `
        ${portraitHtml}
        <div class="cdc-body">
          <div aria-live="polite" aria-atomic="true">
            ${heroReplyText ? `<p class="cdc-hero-reply">你：${esc(heroReplyText)}</p>` : ''}
            <div class="cdc-head"><b>${esc(speaker)}</b>${tag ? `<span>${esc(tag)}</span>` : ''}</div>
            <div class="cdc-lines">${lines.map(l => `<p>${esc(l)}</p>`).join('')}</div>
          </div>
          <div class="cdc-actions">
            ${cut && (beat.autoPeekPhone || beat.phoneAppAction) ? `<button type="button" class="cine-btn ghost" data-cutscene-phone>${esc(beat.phoneAppAction?.label || '看一眼手机')}</button>` : ''}
            ${choices.length
              ? choices.map((ch, ci) => `<button type="button" class="cdc-choice" data-cdc-choice="${ci}">${esc(typeof ch === 'string' ? ch : (ch.label || ch.text || ''))}</button>`).join('')
              : `<button type="button" class="cine-btn ${isLast ? 'gold' : 'ghost'}" data-cdc-next>${esc(isLast ? (beat.cta || effectiveContinueLabel) : '继续 →')}</button>`}
          </div>
        </div>
      `;
      card.scrollTop = 0;
      requestAnimationFrame(() => card.classList.add('in'));

      const phoneButton = card.querySelector('[data-cutscene-phone]');
      if (phoneButton) phoneButton.onclick = () => onOpenPhoneApp?.(beat.phoneAppAction || { contact: beat.phoneHighlightContact || '老妈' }, beat);
      if (choices.length) {
        card.querySelectorAll('[data-cdc-choice]').forEach(btn => {
          btn.onclick = () => {
            const ci = Number(btn.dataset.cdcChoice);
            const ch = choices[ci];
            const activeOwner = optShotOwner || beat;
            if (cut && currentShot !== activeOwner) return;
            onChoice?.(ch, ci, beat, beatIndex);
            try { globalThis.riverLabVoiceover?.speakInPersonChoice?.(beat, ch, currentStageId, ci); } catch { /* ignore */ }
            if (cut && currentShot !== activeOwner) return;
            const hasSpeakerReply = Boolean(
              ch && typeof ch === 'object' && (
                Array.isArray(ch.speakerReply) ? ch.speakerReply.some(Boolean) : ch.speakerReply
              )
            );
            if (hasSpeakerReply) {
              const speakerLines = (Array.isArray(ch.speakerReply) ? ch.speakerReply : [ch.speakerReply]).filter(Boolean);
              const heroLine = Array.isArray(ch.reply)
                ? ch.reply.filter(Boolean).join(' ')
                : (typeof ch.reply === 'string' ? ch.reply : '');
              renderBeat(beatIndex, speakerLines, true, heroLine, ch);
              return;
            }
            if (ch && typeof ch === 'object' && ch.reply) {
              const replyLines = (Array.isArray(ch.reply) ? ch.reply : [ch.reply]).filter(Boolean);
              if (replyLines.length) {
                renderBeat(beatIndex, replyLines, true, '', ch);
                return;
              }
            }
            const nextIdx = (!cut && ch && typeof ch === 'object' && Number.isInteger(ch.next)) ? ch.next : beatIndex + 1;
            if (nextIdx >= list.length) {
              finishDialogue(ch);
            } else {
              idx = nextIdx;
              renderBeat(idx);
            }
          };
        });
      } else {
        card.querySelector('[data-cdc-next]').onclick = () => {
          const nextIdx = (!cut && pickedChoice && typeof pickedChoice === 'object' && Number.isInteger(pickedChoice.next))
            ? pickedChoice.next
            : beatIndex + 1;
          if (isLast || nextIdx >= list.length) {
            finishDialogue(pickedChoice);
          } else {
            idx = nextIdx;
            renderBeat(idx);
          }
        };
      }
    };

    renderBeat(idx);
  }

  function playCutscene(cutsceneSpec, { onChoice, onShotEnter, onOpenPhoneApp, onDone } = {}) {
    const canSkip = false;
    const shots = cutsceneSpec?.shots?.filter(Boolean) || [];
    if (!shots.length) { onDone?.({ skipped: false }); return; }
    clearTimeout(roomSubTimer);
    clearTimeout(worldHideTimer);
    worldHideTimer = 0;
    const token = ++worldVisToken;
    sceneMode = 'cutscene';
    currentShot = null;
    world.hidden = false;
    world.classList.remove('title-mode', 'room-mode');
    world.classList.add('cutscene-mode', 'on');
    veil.hidden = true;
    const live = () => token === worldVisToken && sceneMode === 'cutscene';

    let curShotIdx = 0;
    function finish(skipped) {
      if (!live()) return;
      activeCutsceneCtl = null;
      hideWorld();
      onDone?.({ skipped, id: cutsceneSpec.id });
    }
    function enter(i) {
      if (!live()) return;
      curShotIdx = i;
      if (!shots[i]) { finish(false); return; }
      if (currentShot) {
        veil.width = canvas.width;
        veil.height = canvas.height;
        veil.getContext('2d').drawImage(canvas, 0, 0);
        veil.classList.remove('fading');
        veil.hidden = false;
        void veil.offsetWidth;
        veil.classList.add('fading');
      }
      const shot = shots[i];
      currentShot = shot;
      shotStartMs = performance.now();
      const city = shot.city || cutsceneSpec.city || 'la';
      const hasDirectorCue = Boolean(shot.bgmCue || cutsceneSpec.bgmCue || music?.mode === 'director');
      if (!hasDirectorCue && (i === 0 || sceneCity !== city)) music?.setMode('story', { city });
      sceneCity = city;
      const rawEyebrow = shot.eyebrow ?? cutsceneSpec.eyebrow ?? '';
      const hasShotClock = /^\d{1,2}:\d{2}/.test(String(shot.locationTag || '').trim());
      const cleanEyebrow = shot.eyebrow
        ? String(shot.eyebrow).trim()
        : (hasShotClock
          ? String(rawEyebrow)
              .replace(/\s*·?\s*\b\d{1,2}:\d{2}(\s*[AP]M)?\b/gi, '')
              .replace(/^\s*·\s*|\s*·\s*$/g, '')
              .replace(/\s*·\s*·\s*/g, ' · ')
              .trim()
          : String(rawEyebrow).trim());
      ui.innerHTML = `
        <div class="cutscene-shot-head" aria-live="polite">
          ${cleanEyebrow ? `<small>${esc(cleanEyebrow)}</small>` : ''}
          <h2>${esc(shot.locationTag || cutsceneSpec.title)}</h2>
          ${shot.caption ? `<p>${esc(shot.caption)}</p>` : ''}
        </div>
        ${canSkip !== false && cutsceneSpec.skippable !== false ? '<button type="button" class="cutscene-skip-btn" data-cutscene-skip>跳过过场 →</button>' : ''}`;
      const skip = ui.querySelector('[data-cutscene-skip]');
      if (skip) skip.onclick = () => finish(true);
      const shotBeats = Array.isArray(shot.beats) && shot.beats.length
        ? shot.beats.map((b, bi, arr) => ({
            ...b,
            autoPeekPhone: bi === 0 ? (b.autoPeekPhone ?? shot.autoPeekPhone) : b.autoPeekPhone,
            phoneAppAction: bi === 0 ? (b.phoneAppAction ?? shot.phoneAppAction) : b.phoneAppAction,
            phoneHighlightContact: b.phoneHighlightContact || shot.phoneHighlightContact,
            cta: bi === arr.length - 1 ? (b.cta || shot.cta) : b.cta,
          }))
        : [shot];
      showInPersonDialogue(shotBeats, {
        shotOwner: shot,
        onChoice: (ch, ci) => onChoice?.(ch, ci, shot, i),
        onOpenPhoneApp,
        continueLabel: i === shots.length - 1 ? (shot.cta || '继续旅程 →') : '继续 →',
        onContinue: choice => {
          if (live() && currentShot === shot) enter(Number.isInteger(choice?.next) ? choice.next : i + 1);
        },
      });
      onShotEnter?.(shot, i, cutsceneSpec);
      if (live() && currentShot === shot) startLoop();
    }
    activeCutsceneCtl = {
      nextShot: () => {
        if (!live()) return false;
        if (curShotIdx + 1 < shots.length) enter(curShotIdx + 1);
        else finish(false);
        return true;
      },
      finishScene: () => {
        if (!live()) return false;
        finish(false);
        return true;
      },
    };
    enter(0);
  }

  return {
    playCutscene,
    isCutsceneOpen: () => !world.hidden && sceneMode === 'cutscene' && Boolean(currentShot),
    isDialogueOpen: () => !world.hidden && Boolean(ui.querySelector('.cine-dialogue-card')),
    skipCurrentBeat: () => {
      if (!world.hidden && sceneMode === 'cutscene' && activeCutsceneCtl) return activeCutsceneCtl.nextShot();
      if (!world.hidden && activeDialogueFinish) { activeDialogueFinish(); return true; }
      return false;
    },
    skipCurrentCutscene: () => {
      if (!world.hidden && sceneMode === 'cutscene' && activeCutsceneCtl) return activeCutsceneCtl.finishScene();
      if (!world.hidden && activeDialogueFinish) { activeDialogueFinish(); return true; }
      return false;
    },
    /** Full-bleed atmospheric cinematic Title Screen. */
    showTitle({ hasSave, stageTitle, puzzleCount = 24, canRewind = false, medalCount = 0, medalTotal = 36, onStartCareer, onOpenRewind, onOpenQuick, onOpenCash, onOpenCashSetup, onOpenPuzzles, onOpenMedals, onOpenLan, onOpenSettings }) {
      clearTimeout(roomSubTimer);
      clearTimeout(worldHideTimer);
      worldHideTimer = 0;
      hideInPersonDialogue();
      currentShot = null;
      veil.hidden = true;
      sceneMode = 'title';
      world.hidden = false;
      world.classList.remove('room-mode', 'cutscene-mode');
      world.classList.add('title-mode');
      ensureChipDefs();
      const enLetters = [...BRAND.en].map(ch => (ch === ' ' ? '<span class="sp"></span>' : `<i>${ch}</i>`)).join('');
      ui.innerHTML = `
        <div class="title-layout">
          <div class="cover-brand">
            <div class="cover-lockup">
              <h1 class="cover-logo" aria-label="${BRAND.zh} ${BRAND.enTitle}">${BRAND.zh}</h1>
              <div class="cover-rule" aria-hidden="true"></div>
              <div class="cover-en" aria-hidden="true">${enLetters}</div>
            </div>
            <p class="cover-tag">${BRAND.tagline}</p>
          </div>
          <nav class="cover-menu" aria-label="游戏入口">
            <button type="button" class="cover-item primary" data-tm="career"><b>${hasSave ? '继续生涯' : '开始新的人生'}</b><span>${hasSave ? esc(stageTitle || '回到房间') : `${BRAND.story} · 五幕十六章`}</span></button>
            ${canRewind ? '<button type="button" class="cover-item" data-tm="rewind"><b>重走一段</b><span>回到走过的节点，换一种走法</span></button>' : ''}
            <button type="button" class="cover-item" data-tm="quick"><b>单场锦标赛</b><span>七种赛制，坐下就开</span></button>
            <button type="button" class="cover-item" data-tm="cash"><b>自由模式</b><span>独立筹码 · 任选赛场、难度与鱿鱼模式</span></button>
            <div class="cover-diff" role="group" aria-label="自由模式的对手难度与赛场">
              <span>速进</span>
              <button type="button" data-tm-diff="rookie">新手休闲</button>
              <button type="button" data-tm-diff="normal">标准常客</button>
              <button type="button" data-tm-diff="advanced">职业高阶</button>
              <button type="button" data-tm-diff="master">传奇大师</button>
              <button type="button" class="cover-setup-btn" data-tm-free-setup>选赛场与鱿鱼…</button>
            </div>
            <button type="button" class="cover-item" data-tm="puzzles"><b>残局闯关</b><span>${puzzleCount} 关，没有提示</span></button>
            <button type="button" class="cover-item" data-tm="lan"><b>联机对战</b><span>局域网开桌，朋友同台</span></button>
            <div class="cover-foot">
              <button type="button" class="cover-chips" data-tm="medals" title="成就 · 纪念筹码">${blankChipSVG('gold')}<span>纪念筹码</span><em class="num">${medalCount}/${medalTotal}</em></button>
              ${typeof onOpenSettings === 'function' ? '<button type="button" class="cover-set" data-tm="settings">设置</button>' : ''}
            </div>
          </nav>
          <ol class="cover-reel" data-cover-reel hidden></ol>
        </div>
      `;
      ui.querySelector('[data-cover-reel]')?.replaceWith(coverReel);
      ui.querySelector('[data-tm="career"]').onclick = () => onStartCareer?.();
      ui.querySelector('[data-tm="rewind"]')?.addEventListener('click', () => onOpenRewind?.());
      ui.querySelector('[data-tm="quick"]').onclick = () => onOpenQuick?.();
      ui.querySelector('[data-tm="cash"]').onclick = () => onOpenCash?.();
      ui.querySelectorAll('[data-tm-diff]').forEach(b => {
        b.onclick = () => onOpenCash?.(b.dataset.tmDiff);
      });
      ui.querySelector('[data-tm-free-setup]')?.addEventListener('click', () => onOpenCashSetup?.());
      ui.querySelector('[data-tm="puzzles"]').onclick = () => onOpenPuzzles?.();
      ui.querySelector('[data-tm="medals"]')?.addEventListener('click', () => onOpenMedals?.());
      ui.querySelector('[data-tm="lan"]').onclick = () => onOpenLan?.();
      ui.querySelector('[data-tm="settings"]')?.addEventListener('click', () => onOpenSettings?.());
      const visTok = ++worldVisToken;
      requestAnimationFrame(() => { if (visTok === worldVisToken) world.classList.add('on'); });
      music?.setMode('story', { city: 'la' });
      startLoop();
    },

    /**
     * Director Shot 1: Pure, uncluttered living first-person establishing shot.
     * Supports per-venue `sceneId` via M1 SCENE_PAINTERS with city fallback.
     */
    showRoom({ stage, sceneId, city: optCity, caption, onMenu, onEnterMatch, keepMusic = false } = {}) {
      clearTimeout(roomSubTimer);
      clearTimeout(worldHideTimer);
      worldHideTimer = 0;
      hideInPersonDialogue();
      currentShot = null;
      veil.hidden = true;
      sceneMode = 'room';
      sceneCity = stage?.city || optCity || 'la';
      currentStageId = stage?.id || '';
      sceneKey = sceneId || stage?.sceneId || sceneCity || 'la';
      const city = CITIES[sceneCity] || CITIES.la;
      const subLine = caption || city.ambientCue || '';
      world.hidden = false;
      world.classList.remove('title-mode', 'cutscene-mode');
      world.classList.add('room-mode');
      ui.innerHTML = `
        <button class="room-corner-menu" data-room="menu" title="返回主屏幕">‹ 主屏幕</button>
        <div class="room-film-title" id="roomFilmTitle">
          <small>${esc(city.dateTag || '')}</small>
          <h2>${esc(city.name)}</h2>
          ${subLine ? `<p class="room-film-sub" id="roomFilmSub">${esc(subLine)}</p>` : ''}
        </div>
        <div class="room-leave-bar" id="roomLeaveBar" hidden>
          <button class="cine-btn gold" data-room="play">入座开牌 →</button>
        </div>
      `;
      ui._onEnterMatch = onEnterMatch;
      ui.querySelector('[data-room="menu"]').onclick = () => onMenu?.();
      ui.querySelector('[data-room="play"]').onclick = () => onEnterMatch?.();
      const subEl = ui.querySelector('#roomFilmSub');
      const visTok = ++worldVisToken;
      requestAnimationFrame(() => {
        if (visTok === worldVisToken) world.classList.add('on');
        subEl?.classList.add('in');
      });
      if (subEl) {
        roomSubTimer = setTimeout(() => { subEl.classList.add('soft'); }, 4000);
      }
      if (!keepMusic) music?.setMode('story', { city: sceneCity });
      startLoop();
    },

    showInPersonDialogue,
    hideInPersonDialogue,

    /** Reveal grounded room action(s) (enter match, resume paused match, or pick up phone). */
    revealRoomExit(label = '入座开牌 →', { onPrimary = null, secondaryLabel = '', onSecondary = null } = {}) {
      const bar = ui.querySelector('#roomLeaveBar');
      if (!bar) return;
      bar.innerHTML = `
        <button class="cine-btn gold" data-room="play">${esc(label)}</button>
        ${secondaryLabel ? `<button class="cine-btn ghost" data-room="secondary">${esc(secondaryLabel)}</button>` : ''}
      `;
      bar.querySelector('[data-room="play"]').onclick = () => (onPrimary ? onPrimary() : ui._onEnterMatch?.());
      const sec = bar.querySelector('[data-room="secondary"]');
      if (sec && onSecondary) sec.onclick = () => onSecondary();
      bar.hidden = false;
      requestAnimationFrame(() => bar.classList.add('show'));
    },

    hideRoomExit() {
      const bar = ui.querySelector('#roomLeaveBar');
      if (!bar) return;
      bar.classList.remove('show');
      bar.hidden = true;
    },

    hideWorld,
    isWorldOpen: () => !world.hidden && !worldHideTimer,
    isRoomOpen: () => !world.hidden && !worldHideTimer && sceneMode === 'room',
    isTitleOpen: () => !world.hidden && !worldHideTimer && sceneMode === 'title',
    isCurtainOpen: () => !curtain.hidden,
    isFinaleOpen: () => !finale.hidden,

    /** Dynamic in-table camera pan & zoom applied via rAF damped CSS variables on stageHost. */
    setTableCamera,
    playLongTakeEntry,

    /** Brief cinematic black fade with film chapter title; runs `onOpaque` while fully opaque! */
    playCurtain(eyebrow, title, ms = 1150, onOpaque = null) {
      hideCurtain();
      const myTok = ++curtainToken;
      curtain.querySelector('#ccEyebrow').textContent = eyebrow || '';
      curtain.querySelector('#ccTitle').textContent = title || '';
      const subNode = curtain.querySelector('#ccSub');
      if (subNode) subNode.textContent = '';
      curtain.hidden = false;
      requestAnimationFrame(() => { if (myTok === curtainToken) curtain.classList.add('on'); });
      const fadeInMs = Math.min(320, Math.floor(ms * 0.45));
      const holdMs = Math.max(140, ms - fadeInMs);
      return new Promise(resolve => {
        curtainTimers.push(setTimeout(() => {
          if (myTok !== curtainToken) { resolve(); return; }
          try { onOpaque?.(); } catch { /* ignore */ }
          curtainTimers.push(setTimeout(() => {
            if (myTok !== curtainToken) { resolve(); return; }
            curtain.classList.remove('on');
            curtainTimers.push(setTimeout(() => {
              if (myTok === curtainToken) curtain.hidden = true;
              resolve();
            }, 300));
          }, holdMs));
        }, fadeInMs));
      });
    },

    /**
     * Stage-play pitch-black chapter curtain:
     * Pure black hold -> slow serif fade-in ("CHAPTER I" + chapter name) -> stillness hold ->
     * slow dissolve back into black -> mount underlying scene (`onBeforeLift`) -> smooth curtain lift.
     */
    playChapterCurtain({ chapterEn = '', title = '', subtitle = '', fast = false, onBeforeLift = null } = {}) {
      hideCurtain();
      const myTok = ++curtainToken;
      const reduced = Boolean(globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);
      const quick = Boolean(fast || reduced);
      curtain.querySelector('#ccEyebrow').textContent = chapterEn || '';
      curtain.querySelector('#ccTitle').textContent = title || '';
      const subNode = curtain.querySelector('#ccSub');
      if (subNode) subNode.textContent = subtitle || '';
      curtain.classList.add('instant', 'theatrical', 'on');
      curtain.hidden = false;
      void curtain.offsetWidth;
      curtain.classList.remove('instant');

      return new Promise(resolve => {
        let lifted = false;
        const finishLift = (liftMs) => {
          if (lifted) return;
          lifted = true;
          clearCurtainTimers();
          if (myTok !== curtainToken) { resolve({ interrupted: true }); return; }
          try { onBeforeLift?.(); } catch { /* ignore */ }
          curtain.classList.add('lifting');
          curtain.classList.remove('on');
          curtainTimers.push(setTimeout(() => {
            if (myTok === curtainToken) {
              curtain.classList.remove('theatrical', 'text-in', 'text-out', 'lifting');
              curtain.hidden = true;
            }
            resolve({ interrupted: false });
          }, liftMs));
        };

        if (quick) {
          curtain.classList.add('text-in');
          curtainTimers.push(setTimeout(() => finishLift(35), 25));
          return;
        }

        const fastSkip = () => {
          if (lifted || myTok !== curtainToken) return;
          clearCurtainTimers();
          curtain.classList.remove('text-in');
          curtain.classList.add('text-out');
          curtainTimers.push(setTimeout(() => finishLift(280), 210));
        };
        const onKey = e => {
          if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') fastSkip();
        };
        curtain.addEventListener('click', fastSkip, { once: true });
        if (typeof window !== 'undefined') window.addEventListener('keydown', onKey);
        curtainCleanup = () => {
          curtain.removeEventListener('click', fastSkip);
          if (typeof window !== 'undefined') window.removeEventListener('keydown', onKey);
        };

        // 1. Pitch-black silence (360ms) -> slow serif emergence (1050ms)
        curtainTimers.push(setTimeout(() => {
          if (myTok !== curtainToken) return;
          curtain.classList.add('text-in');
        }, 360));
        // 2. Hold on stage card (total 2650ms) -> slow dissolve back to pitch black (840ms)
        curtainTimers.push(setTimeout(() => {
          if (myTok !== curtainToken) return;
          curtain.classList.remove('text-in');
          curtain.classList.add('text-out');
        }, 2650));
        // 3. After text dissolves into pitch black, mount chapter opening underneath & lift curtain (520ms)
        curtainTimers.push(setTimeout(() => {
          finishLift(520);
        }, 3560));
      });
    },

    hideCurtain,

    /** Non-blocking horizontal film title slash over the live table (Bubble / Final Table / Heads-Up). */
    playSlash(eyebrow, title, ms = 1900) {
      const node = layer.querySelector('#cinemaSlash');
      if (!node) return;
      node.querySelector('span').textContent = eyebrow;
      node.querySelector('b').textContent = title;
      node.hidden = false;
      node.classList.remove('show');
      void node.offsetWidth;
      node.classList.add('show');
      setTimeout(() => { node.classList.remove('show'); setTimeout(() => { node.hidden = true; }, 320); }, ms);
    },

    /** Full-bleed cinematic stage finale over blurred table (clean stats + optional trophy + 1-line exit beat). */
    showStageFinale({ eyebrow, stamp, title, trophyId = '', trophyLabel = '', stats = [], beat = null, body = '', actions = [] }) {
      clearTimeout(finaleHideTimer);
      const card = finale.querySelector('#cineFinaleCard');
      if (trophyId) ensureTrophyDefs();
      const trophyHtml = trophyId
        ? `<div class="cf-trophy">
            <div class="cf-trophy-stage">${trophySVG(trophyId, { locked: false })}</div>
            ${trophyLabel ? `<span class="cf-trophy-plaque">${esc(trophyLabel)}</span>` : ''}
          </div>`
        : '';
      const statsHtml = Array.isArray(stats) && stats.length
        ? `<div class="cf-stats">${stats.map(s => `<div class="cf-stat"><span>${esc(s.label)}</span><b>${esc(s.value)}</b></div>`).join('')}</div>`
        : (body ? `<div class="cf-stat-line">${esc(String(body).slice(0, 88))}</div>` : '');
      const beatText = typeof beat === 'string' ? beat : beat?.line || '';
      const beatSpeaker = typeof beat === 'object' && beat?.speaker ? beat.speaker : '';
      const beatHtml = beatText
        ? `<div class="cf-exit-beat">${beatSpeaker ? `<b>${esc(beatSpeaker)}：</b>` : ''}${esc(beatText)}</div>`
        : '';
      card.innerHTML = `
        <div class="cf-eyebrow">${esc(eyebrow || '')}</div>
        ${trophyHtml}
        <div class="cf-stamp">${esc(stamp || '')}</div>
        <h2>${esc(title || '')}</h2>
        ${statsHtml}
        ${beatHtml}
        <div class="cf-actions">
          ${actions.map((a, i) => `<button class="cine-btn ${a.primary ? 'gold' : 'ghost'}" data-fa="${i}">${esc(a.label)}</button>`).join('')}
        </div>
      `;
      finale.hidden = false;
      requestAnimationFrame(() => finale.classList.add('on'));
      let clicked = false;
      card.querySelectorAll('[data-fa]').forEach(b => b.onclick = () => {
        if (clicked) return;
        clicked = true;
        const act = actions[Number(b.dataset.fa)];
        finale.classList.remove('on');
        finaleHideTimer = setTimeout(() => { finale.hidden = true; act?.onClick?.(); }, 240);
      });
    },

    hideFinale() {
      clearTimeout(finaleHideTimer);
      finale.classList.remove('on');
      finale.hidden = true;
    },

    /** Enter widescreen 2.39:1 + volumetric spotlight + subtle 3D camera dolly on climax all-ins. */
    enterClimax({ city = 'macau', intensity = 0.88 } = {}) {
      climaxActive = true;
      stageHost?.classList.add('cinema-climax');
      layer.classList.add('active');
      const cap = layer.querySelector('#cinemaCaption');
      if (cap) cap.hidden = true;
      if (camTarget.zoom <= 1.005) setTableCamera({ zoom: 1.06, y: -6, duration: 520 });
      music?.setMode('climax', { city, intensity });
    },

    /** Signature 1-second absolute vacuum silence & spotlight right before the river card reveals. */
    riverBeat(silenceMsOrCaption = 1050, maybeMs) {
      const silenceMs = typeof silenceMsOrCaption === 'number'
        ? silenceMsOrCaption
        : (Number.isFinite(Number(maybeMs)) ? Number(maybeMs) : 1050);
      const cap = layer.querySelector('#cinemaCaption');
      if (cap) cap.hidden = true;
      layer.classList.add('river-hold');
      music?.triggerRiverSilence(silenceMs);
      setTimeout(() => layer.classList.remove('river-hold'), silenceMs);
    },

    exitClimax({ nextMode = 'ambient', city = 'la' } = {}) {
      setTableCamera({ x: 0, y: 0, zoom: 1, duration: 480 });
      if (!climaxActive) return;
      climaxActive = false;
      stageHost?.classList.remove('cinema-climax');
      layer.classList.remove('active', 'river-hold');
      const cap = layer.querySelector('#cinemaCaption');
      if (cap) cap.hidden = true;
      music?.setMode(nextMode, { city });
    },

    get active() { return climaxActive; },
  };
}
