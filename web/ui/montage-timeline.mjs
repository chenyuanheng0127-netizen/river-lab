// Declarative Beat-Synced Montage Timeline & Comic Split-Panel Compositor for Chapter 1-2.
// Inspired by NLE/Editroom declarative track composition:
//   - Master clock synced to 104 BPM (`bgm_123_commerce_montage`), 1 beat = 576.9ms.
//   - Anamorphic 2.39:1 letterbox framing + warm tungsten whip-flash transitions.
//   - Dynamic Comic Split-Panel Pop-In Collages (`漫画分格拼图弹入 · 这弹一个那弹一个`)
//     combining Three.js 3D macro captures, living 35mm film painters (`cutscene-cg.mjs`),
//     story photography, and bold editorial ledger stamps.

import { getCutscenePainter } from './art/cutscene-cg.mjs';
import { esc } from './format.mjs';

const TIMELINE_STYLE_ID = 'montage-timeline-styles';

export const MONTAGE_BPM = 104;
export const BEAT_MS = 60000 / MONTAGE_BPM; // ~576.92ms

export function ensureMontageTimelineStyles() {
  if (typeof document === 'undefined' || document.getElementById(TIMELINE_STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = TIMELINE_STYLE_ID;
  style.textContent = `
    /* 2.39:1 Cinema Letterbox Bars spanning the entire montage */
    .tm-letterbox-top,
    .tm-letterbox-bot {
      position: fixed;
      left: 0;
      right: 0;
      height: clamp(28px, 6.2vh, 58px);
      background: #050404;
      z-index: 44;
      pointer-events: none;
    }
    .tm-letterbox-top { top: 0; border-bottom: 1px solid rgba(232, 202, 138, 0.14); }
    .tm-letterbox-bot { bottom: 0; border-top: 1px solid rgba(232, 202, 138, 0.16); }

    /* Soft Noir Film Cross-Dissolve Veil (replaces bright strobe whip-flashes for calm cinema pacing) */
    .tm-whip-flash {
      position: fixed;
      inset: 0;
      z-index: 46;
      pointer-events: none;
      opacity: 0;
      background: radial-gradient(85% 75% at 50% 48%, rgba(11, 17, 26, 0.82), rgba(5, 6, 8, 0.96) 78%);
      mix-blend-mode: normal;
      transition: opacity 0.48s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .tm-whip-flash.hit {
      opacity: 0.78;
      transition: opacity 0.14s ease-in;
    }
    .tm-whip-flash.dark {
      mix-blend-mode: normal;
      background: #06080b;
    }
    .tm-whip-flash.dark.hit {
      opacity: 0.86;
    }

    /* Fullscreen Living 35mm Film Plate Stage (for expanding climax cashout) */
    .tm-film-stage {
      position: fixed;
      inset: 0;
      z-index: 43;
      background: #080b10;
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.58s cubic-bezier(0.22, 1, 0.36, 1);
      overflow: hidden;
    }
    .tm-film-stage.on { opacity: 1; }
    .tm-film-stage canvas {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      display: block;
    }

    /* Composed Comic Split-Panel Stage (slow, painterly Tall Grass glide-in) */
    .tm-comic-stage {
      position: fixed;
      inset: clamp(28px, 6.2vh, 58px) 0;
      z-index: 43;
      background: #070a0f;
      opacity: 0;
      pointer-events: none;
      overflow: hidden;
      transition: opacity 0.42s ease;
    }
    .tm-comic-stage.on { opacity: 1; }
    .tm-comic-stage.expanding .tm-comic-panel:not(.is-expand-hero) {
      opacity: 0 !important;
      transform: scale(0.96) !important;
      transition: opacity 0.48s ease, transform 0.48s ease !important;
    }
    .tm-comic-stage.expanding .tm-comic-panel.is-expand-hero {
      left: 0 !important;
      top: 0 !important;
      width: 100% !important;
      height: 100% !important;
      clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%) !important;
      transition: all 0.72s cubic-bezier(0.22, 1, 0.36, 1) !important;
      z-index: 8;
    }

    .tm-comic-panel {
      position: absolute;
      overflow: hidden;
      background: #0d1520;
      box-shadow: 0 18px 48px rgba(0, 0, 0, 0.86);
      opacity: 0;
      will-change: transform, opacity;
      transition:
        opacity 0.52s ease,
        transform 0.64s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .tm-comic-panel::after {
      content: "";
      position: absolute;
      inset: 0;
      pointer-events: none;
      border: 1.5px solid rgba(232, 178, 96, 0.52);
      box-shadow: inset 0 0 0 3px #070a0f, inset 0 0 38px rgba(7, 14, 24, 0.54);
      z-index: 4;
    }
    .tm-comic-panel.from-left   { transform: translate3d(-22px, 0, 0) scale(0.985); }
    .tm-comic-panel.from-right  { transform: translate3d(22px, 0, 0) scale(0.985); }
    .tm-comic-panel.from-top    { transform: translate3d(0, -18px, 0) scale(0.985); }
    .tm-comic-panel.from-bottom { transform: translate3d(0, 20px, 0) scale(0.985); }
    .tm-comic-panel.from-pop    { transform: scale(0.96); }

    .tm-comic-panel.pop-in {
      opacity: 1;
      transform: translate3d(0, 0, 0) scale(1);
    }

    .tm-comic-media {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
      transform: scale(1.035);
      transition: transform 3.8s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .tm-comic-panel.pop-in .tm-comic-media {
      transform: scale(1.0);
    }
    .tm-comic-scrim {
      position: absolute;
      inset: 0;
      z-index: 2;
      pointer-events: none;
      background: linear-gradient(0deg, rgba(7, 6, 5, 0.86) 0%, rgba(7, 6, 5, 0.18) 44%, rgba(7, 6, 5, 0.24) 100%);
    }

    /* Editorial Comic Panel Caption Stamp (crisp ink & brass, zero neon clutter) */
    .tm-panel-stamp {
      position: absolute;
      left: 16px;
      right: 16px;
      bottom: 14px;
      z-index: 5;
      pointer-events: none;
    }
    .tm-panel-stamp.top {
      top: 14px;
      bottom: auto;
    }
    .tm-panel-kicker {
      display: inline-block;
      padding: 3px 9px;
      margin-bottom: 5px;
      background: #0a0806;
      border: 1px solid rgba(238, 208, 146, 0.72);
      color: #f6dc9c;
      font: 700 10.5px/1.2 var(--f-num, ui-monospace, SFMono-Regular, monospace);
      letter-spacing: 0.14em;
      text-transform: uppercase;
      box-shadow: 3px 3px 0 rgba(0, 0, 0, 0.78);
    }
    .tm-panel-title {
      display: block;
      color: #fff7e6;
      font: 700 clamp(14px, 1.5vw, 19px)/1.28 var(--f-ui, "PingFang SC", sans-serif);
      letter-spacing: 0.04em;
      text-shadow: 0 2px 12px rgba(0, 0, 0, 0.96);
    }
    .tm-panel-sub {
      display: block;
      margin-top: 3px;
      color: rgba(244, 232, 206, 0.86);
      font: 400 clamp(11.5px, 1.05vw, 13.5px)/1.4 var(--f-ui, "PingFang SC", sans-serif);
      text-shadow: 0 2px 10px rgba(0, 0, 0, 0.95);
    }

    /* Pure Graphic Typographic Ledger Panel (Tall Grass Prussian-indigo & sodium-amber tone) */
    .tm-comic-panel.is-ledger-tile {
      background:
        radial-gradient(85% 75% at 74% 24%, rgba(232, 139, 40, 0.18), transparent 64%),
        repeating-linear-gradient(-45deg, rgba(244, 169, 64, 0.03) 0 8px, transparent 8px 16px),
        linear-gradient(155deg, #132234, #09101a);
      display: flex;
      flex-direction: column;
      justify-content: center;
      padding: clamp(16px, 2.2vw, 28px);
    }
    .tm-ledger-big {
      color: #9bf5be;
      font: 800 clamp(26px, 3.2vw, 44px)/1.05 var(--f-num, ui-monospace, SFMono-Regular, monospace);
      letter-spacing: -0.02em;
      text-shadow: 0 4px 20px rgba(0, 0, 0, 0.85);
      margin: 6px 0 4px;
    }
    .tm-ledger-meta {
      color: #f3e6ca;
      font: 600 clamp(11.5px, 1.1vw, 13.5px)/1.45 var(--f-ui, "PingFang SC", sans-serif);
      letter-spacing: 0.06em;
    }

    /* Live Table Venue Stamp Banner during Multi-Theme Match-Cut Cascade */
    .tm-theme-flash-badge {
      position: fixed;
      left: clamp(22px, 4vw, 48px);
      top: calc(clamp(28px, 6.2vh, 58px) + 18px);
      z-index: 45;
      pointer-events: none;
      opacity: 0;
      transform: translate3d(-18px, 0, 0);
      transition: opacity 0.16s ease, transform 0.24s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .tm-theme-flash-badge.on {
      opacity: 1;
      transform: none;
    }
    .tm-theme-flash-badge strong {
      display: inline-block;
      padding: 6px 14px;
      background: rgba(10, 8, 7, 0.90);
      border-left: 3px solid #ecc97e;
      border-top: 1px solid rgba(238, 208, 146, 0.42);
      border-right: 1px solid rgba(238, 208, 146, 0.22);
      border-bottom: 1px solid rgba(238, 208, 146, 0.22);
      color: #fff3d6;
      font: 700 clamp(13px, 1.35vw, 17px)/1.2 var(--f-ui, "PingFang SC", sans-serif);
      letter-spacing: 0.08em;
      box-shadow: 0 10px 26px rgba(0, 0, 0, 0.72);
    }
    .tm-theme-flash-badge span {
      display: block;
      margin-top: 4px;
      padding-left: 14px;
      color: #ebd094;
      font: 600 11.5px/1.2 var(--f-num, ui-monospace, SFMono-Regular, monospace);
      letter-spacing: 0.14em;
      text-shadow: 0 2px 10px rgba(0, 0, 0, 0.95);
    }

    /* Non-Overlapping Cinema Hand Readout Strip tucked cleanly in lower-right above letterbox */
    .tm-hand-strip {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding: 6px 12px;
      border-radius: 6px;
      background: rgba(11, 9, 8, 0.84);
      border: 1px solid rgba(232, 202, 138, 0.36);
      backdrop-filter: blur(10px);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.65);
      opacity: 0;
      transform: translateY(6px);
      transition: opacity 0.24s ease, transform 0.28s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .tm-hand-strip.on {
      opacity: 1;
      transform: none;
    }
    .tm-hs-group {
      display: inline-flex;
      align-items: center;
      gap: 3px;
    }
    .tm-hs-sep {
      width: 1px;
      height: 22px;
      background: rgba(232, 202, 138, 0.24);
    }
    .tm-mini-card {
      display: inline-flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      width: 24px;
      height: 32px;
      border-radius: 3.5px;
      background: #faf6ed;
      color: #17191e;
      font: 800 10.5px/1 -apple-system, BlinkMacSystemFont, "SF Pro Display", sans-serif;
      box-shadow: 0 2px 6px rgba(0, 0, 0, 0.55);
      letter-spacing: -0.04em;
    }
    .tm-mini-card.red { color: #c82e29; }
    .tm-mini-card i {
      font-style: normal;
      font-size: 11px;
      line-height: 1;
      margin-top: 1px;
    }
    .tm-hs-pot {
      font: 700 12px/1.2 var(--f-num, ui-monospace, SFMono-Regular, monospace);
      color: #f6dc9c;
      letter-spacing: 0.04em;
      white-space: nowrap;
    }
  `;
  document.head.appendChild(style);
}

export function renderMiniCardsHtml(codes = []) {
  return codes.map(code => {
    const rank = String(code).slice(0, -1).replace('T', '10');
    const suitKey = String(code).slice(-1).toLowerCase();
    const suit = { s: '♠', h: '♥', d: '♦', c: '♣' }[suitKey] || '♠';
    const isRed = suit === '♥' || suit === '♦';
    return `<span class="tm-mini-card${isRed ? ' red' : ''}">${esc(rank)}<i>${suit}</i></span>`;
  }).join('');
}

/**
 * Create a self-contained Comic Split-Panel & Film Compositor mounted into `mountRoot`.
 * Every live canvas panel (Three.js macro OR 35mm `cutscene-cg.mjs` painter) ticks smoothly
 * inside a single shared rAF loop and cleans up 100% on `clear()` / `destroy()`.
 */
export function createComicPanelStage(mountRoot, { stage3d, sound } = {}) {
  ensureMontageTimelineStyles();

  const letterTop = document.createElement('div');
  letterTop.className = 'tm-letterbox-top';
  const letterBot = document.createElement('div');
  letterBot.className = 'tm-letterbox-bot';

  const whip = document.createElement('div');
  whip.className = 'tm-whip-flash';

  const filmStage = document.createElement('div');
  filmStage.className = 'tm-film-stage';
  const filmCanvas = document.createElement('canvas');
  filmStage.appendChild(filmCanvas);

  const comicStage = document.createElement('div');
  comicStage.className = 'tm-comic-stage';

  const themeBadge = document.createElement('div');
  themeBadge.className = 'tm-theme-flash-badge';
  themeBadge.innerHTML = `<strong id="tmThemeBadgeTitle"></strong><span id="tmThemeBadgeSub"></span>`;

  mountRoot.appendChild(filmStage);
  mountRoot.appendChild(comicStage);
  mountRoot.appendChild(themeBadge);
  mountRoot.appendChild(letterTop);
  mountRoot.appendChild(letterBot);
  mountRoot.appendChild(whip);

  let destroyed = false;
  let activePainters = [];
  let activeRaf = 0;
  let whipTimer = 0;
  let activeTimers = new Set();

  const schedule = (fn, ms) => {
    const tid = setTimeout(() => {
      activeTimers.delete(tid);
      if (!destroyed) fn();
    }, ms);
    activeTimers.add(tid);
    return tid;
  };

  const clearTimers = () => {
    for (const tid of activeTimers) clearTimeout(tid);
    activeTimers.clear();
  };

  const stopPainterLoop = () => {
    cancelAnimationFrame(activeRaf);
    activeRaf = 0;
    activePainters = [];
  };

  const startPainterLoop = () => {
    cancelAnimationFrame(activeRaf);
    const loop = now => {
      if (destroyed || !activePainters.length) {
        activeRaf = 0;
        return;
      }
      for (const task of activePainters) {
        if (!task.canvas?.isConnected) continue;
        const tSec = Math.max(0, (now - task.startMs) / 1000);
        const progress = Math.min(1, tSec / Math.max(0.2, task.durationSec || 2.0));
        task.draw(tSec, progress);
      }
      activeRaf = requestAnimationFrame(loop);
    };
    activeRaf = requestAnimationFrame(loop);
  };

  function sizeCanvasToElement(canvas, hostEl, maxScale = 1.5) {
    const rect = hostEl.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, maxScale);
    const w = Math.max(240, Math.round((rect.width || window.innerWidth || 1280) * dpr));
    const h = Math.max(160, Math.round((rect.height || window.innerHeight || 720) * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    return { w, h };
  }

  function flashWhip({ dark = false, durationMs = 150 } = {}) {
    clearTimeout(whipTimer);
    whip.classList.toggle('dark', Boolean(dark));
    whip.classList.add('hit');
    whipTimer = setTimeout(() => {
      whip.classList.remove('hit');
    }, durationMs);
  }

  function showThemeBadge(title, sub) {
    themeBadge.querySelector('#tmThemeBadgeTitle').textContent = title || '';
    themeBadge.querySelector('#tmThemeBadgeSub').textContent = sub || '';
    themeBadge.classList.remove('on');
    void themeBadge.offsetWidth;
    themeBadge.classList.add('on');
  }

  function hideThemeBadge() {
    themeBadge.classList.remove('on');
  }

  /**
   * Show a dynamic Comic Split-Panel Collage where each panel pops in sequentially on beats.
   * Each panel descriptor:
   *   {
   *     rect: { left, top, width, height }, // CSS percentage strings
   *     clipPath?: string,
   *     enterFrom?: 'from-left' | 'from-right' | 'from-top' | 'from-bottom' | 'from-pop',
   *     delayMs?: number,
   *     sfx?: string,
   *     kind: 'three' | 'painter' | 'image' | 'ledger',
   *     preset?: string,         // for kind === 'three'
   *     painterId?: string,      // for kind === 'painter'
   *     src?: string,            // for kind === 'image'
   *     kicker?: string,
   *     title?: string,
   *     sub?: string,
   *     bigValue?: string,       // for kind === 'ledger'
   *     stampPos?: 'top' | 'bottom',
   *     expandHero?: boolean,
   *   }
   */
  function showComicPanels(panels = [], { durationSec = 2.0 } = {}) {
    clearTimers();
    stopPainterLoop();
    filmStage.classList.remove('on');
    comicStage.classList.remove('expanding');
    comicStage.innerHTML = '';

    const startNow = performance.now();

    for (const spec of panels) {
      const el = document.createElement('div');
      el.className = `tm-comic-panel ${spec.enterFrom || 'from-pop'}${spec.kind === 'ledger' ? ' is-ledger-tile' : ''}${spec.expandHero ? ' is-expand-hero' : ''}`;
      el.style.left = spec.rect.left;
      el.style.top = spec.rect.top;
      el.style.width = spec.rect.width;
      el.style.height = spec.rect.height;
      if (spec.clipPath) el.style.clipPath = spec.clipPath;

      if (spec.kind === 'ledger') {
        el.innerHTML = `
          ${spec.kicker ? `<span class="tm-panel-kicker">${esc(spec.kicker)}</span>` : ''}
          <div class="tm-ledger-big">${esc(spec.bigValue || '')}</div>
          <div class="tm-ledger-meta">${esc(spec.title || '')}</div>
          ${spec.sub ? `<span class="tm-panel-sub">${esc(spec.sub)}</span>` : ''}
        `;
      } else {
        let mediaCanvas = null;
        if (spec.kind === 'image') {
          const img = document.createElement('img');
          img.className = 'tm-comic-media';
          img.src = spec.src;
          img.alt = '';
          el.appendChild(img);
        } else {
          mediaCanvas = document.createElement('canvas');
          mediaCanvas.className = 'tm-comic-media';
          el.appendChild(mediaCanvas);
        }
        const scrim = document.createElement('div');
        scrim.className = 'tm-comic-scrim';
        el.appendChild(scrim);

        if (spec.kicker || spec.title || spec.sub) {
          const stamp = document.createElement('div');
          stamp.className = `tm-panel-stamp${spec.stampPos === 'top' ? ' top' : ''}`;
          stamp.innerHTML = `
            ${spec.kicker ? `<span class="tm-panel-kicker">${esc(spec.kicker)}</span>` : ''}
            ${spec.title ? `<span class="tm-panel-title">${esc(spec.title)}</span>` : ''}
            ${spec.sub ? `<span class="tm-panel-sub">${esc(spec.sub)}</span>` : ''}
          `;
          el.appendChild(stamp);
        }

        if (spec.kind === 'painter' && mediaCanvas) {
          const painter = getCutscenePainter(spec.painterId);
          if (painter) {
            const ctx = mediaCanvas.getContext('2d');
            activePainters.push({
              canvas: mediaCanvas,
              startMs: startNow,
              durationSec,
              draw(tSec, progress) {
                const { w, h } = sizeCanvasToElement(mediaCanvas, el, 1.35);
                painter(ctx, w, h, tSec, progress, { x: 0, y: 0 }, { id: spec.painterId });
              },
            });
          }
        } else if (spec.kind === 'three' && mediaCanvas && stage3d?.renderToCanvas) {
          activePainters.push({
            canvas: mediaCanvas,
            startMs: startNow,
            durationSec,
            draw(tSec, progress) {
              sizeCanvasToElement(mediaCanvas, el, 1.25);
              stage3d.renderToCanvas(mediaCanvas, spec.preset, progress, { timeSec: tSec });
            },
          });
        }
      }

      comicStage.appendChild(el);
      schedule(() => {
        el.classList.add('pop-in');
        if (spec.sfx) sound?.play?.(spec.sfx, spec.sfxOpts || {});
      }, Math.max(16, spec.delayMs || 16));
    }

    comicStage.classList.add('on');
    if (activePainters.length) startPainterLoop();
  }

  function expandComicHeroToFullscreen(painterId, { durationSec = 2.0 } = {}) {
    comicStage.classList.add('expanding');
    schedule(() => {
      if (destroyed) return;
      showFullscreenFilmPainter(painterId, { durationSec });
      comicStage.classList.remove('on', 'expanding');
    }, 460);
  }

  function showFullscreenFilmPainter(painterId, { durationSec = 2.2 } = {}) {
    const painter = getCutscenePainter(painterId);
    if (!painter) return;
    const ctx = filmCanvas.getContext('2d');
    const startNow = performance.now();
    stopPainterLoop();
    activePainters.push({
      canvas: filmCanvas,
      startMs: startNow,
      durationSec,
      draw(tSec, progress) {
        const { w, h } = sizeCanvasToElement(filmCanvas, filmStage, 1.5);
        painter(ctx, w, h, tSec, progress, { x: 0, y: 0 }, { id: painterId });
      },
    });
    filmStage.classList.add('on');
    startPainterLoop();
  }

  function hideOverlays() {
    clearTimers();
    stopPainterLoop();
    comicStage.classList.remove('on', 'expanding');
    comicStage.innerHTML = '';
    filmStage.classList.remove('on');
    hideThemeBadge();
  }

  function destroy() {
    destroyed = true;
    clearTimeout(whipTimer);
    clearTimers();
    stopPainterLoop();
    letterTop.remove();
    letterBot.remove();
    whip.remove();
    filmStage.remove();
    comicStage.remove();
    themeBadge.remove();
  }

  return {
    flashWhip,
    showThemeBadge,
    hideThemeBadge,
    showComicPanels,
    expandComicHeroToFullscreen,
    showFullscreenFilmPainter,
    hideOverlays,
    destroy,
  };
}
