// Subtle diegetic micro-icon + signed delta whisper for the 4 hidden axes (ego, zoey, danny, rep).
// Appears beside the active dialogue/phone surface after a choice and gradually fades away.

import { onAxisDelta } from '../core/axis-events.mjs';

export const AXIS_META = {
  ego: {
    label: '锋芒',
    tint: '#f4ba62',
    svg: `<svg viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <path d="M9 1.7 14.3 9.1a3.45 3.45 0 0 1-4.2 5L9 13.6l-1.1.5a3.45 3.45 0 0 1-4.2-5L9 1.7Z" fill="currentColor" fill-opacity=".22" stroke="currentColor" stroke-width="1.45" stroke-linejoin="round"/>
      <path d="M9 4.6v8M6.8 15.8h4.4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>
    </svg>`,
  },
  zoey: {
    label: 'Zoey',
    tint: '#f497aa',
    svg: `<svg viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <path d="M8.8 1.9c.55 3.55 2.05 5.05 5.6 5.6-3.55.55-5.05 2.05-5.6 5.6-.55-3.55-2.05-5.05-5.6-5.6 3.55-.55 5.05-2.05 5.6-5.6Z" fill="currentColor" fill-opacity=".24" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>
      <circle cx="14.1" cy="13.8" r="1.25" fill="currentColor"/>
    </svg>`,
  },
  danny: {
    label: '义气',
    tint: '#6ed6ae',
    svg: `<svg viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <circle cx="6.7" cy="10.3" r="4.5" fill="currentColor" fill-opacity=".2" stroke="currentColor" stroke-width="1.4"/>
      <circle cx="11.3" cy="7.7" r="4.5" fill="#12161d" stroke="currentColor" stroke-width="1.4"/>
      <circle cx="11.3" cy="7.7" r="2.05" stroke="currentColor" stroke-width="1.15" stroke-dasharray="1.6 1.5"/>
    </svg>`,
  },
  rep: {
    label: '声望',
    tint: '#84bef8',
    svg: `<svg viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <path d="M9 2.1 14.5 4.3v4.4c0 3.55-2.35 6.25-5.5 7.45-3.15-1.2-5.5-3.9-5.5-7.45V4.3L9 2.1Z" fill="currentColor" fill-opacity=".2" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="m6.7 8.9 1.6 1.65 3.1-3.2" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,
  },
};

export function axisIconSvg(axis) {
  return AXIS_META[axis]?.svg || AXIS_META.ego.svg;
}

function resolveWhisperAnchor(doc) {
  const phone = doc.getElementById('phoneOverlay');
  if (phone && !phone.hidden) {
    if (phone.classList.contains('screenlife-stage-active')) return 'screenlife';
    if (phone.classList.contains('open')) return 'phone-open';
  }
  return 'dialogue';
}

export function initAxisWhisper({ getCareer } = {}) {
  if (typeof document === 'undefined' || !document.body) return { show: () => {} };

  let host = document.getElementById('axisWhisperLayer');
  if (!host) {
    host = document.createElement('div');
    host.id = 'axisWhisperLayer';
    host.className = 'axis-whisper-layer';
    host.setAttribute('aria-live', 'polite');
    document.body.appendChild(host);
  }

  function show(deltas = []) {
    if (!Array.isArray(deltas) || deltas.length === 0 || !host.isConnected) return;
    host.dataset.anchor = resolveWhisperAnchor(document);

    // Trim older fading batches if more than 6 pills accumulate
    while (host.childElementCount > 6) {
      host.firstElementChild?.remove();
    }

    deltas.forEach(({ axis, delta }, idx) => {
      const meta = AXIS_META[axis];
      const num = Math.round(Number(delta) || 0);
      if (!meta || num === 0) return;

      const signText = num > 0 ? `+${num}` : `−${Math.abs(num)}`;
      const pill = document.createElement('div');
      pill.className = `axis-whisper-pill ${num > 0 ? 'is-pos' : 'is-neg'}`;
      pill.dataset.axis = axis;
      pill.style.setProperty('--axis-tint', meta.tint);
      pill.style.animationDelay = `${idx * 115}ms`;
      pill.setAttribute('role', 'status');
      pill.setAttribute('aria-label', `${meta.label} ${signText}`);
      pill.innerHTML = `<i class="aw-ico">${meta.svg}</i><b class="aw-val">${signText}</b>`;
      host.appendChild(pill);

      const ttl = 2450 + idx * 115;
      const timer = setTimeout(() => {
        pill.remove();
      }, ttl);
      timer.unref?.();
    });
  }

  onAxisDelta((career, deltas) => {
    if (typeof getCareer === 'function') {
      const liveCareer = getCareer();
      if (liveCareer && career !== liveCareer) return;
    }
    show(deltas);
  });

  return { show };
}
