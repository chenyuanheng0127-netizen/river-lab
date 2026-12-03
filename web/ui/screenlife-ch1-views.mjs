import { renderFaceTimeRemote, renderFaceTimeSelf, pauseFaceTimeRenderer } from './art/facetime-3d.mjs';
import { CH1_2_VIEWS } from './screenlife-ch1-2-views.mjs';
import { ensurePhoneAppStyles } from './phone-apps.mjs';
import { isJumboEmojiText, ensureIgDmLog } from './phone-social-apps.mjs';
import {
  clockGapMinutes,
  computeTypingMs,
  computeReadPauseMs,
  computeBurstGapMs,
  computeHumanKeyDelays,
  computeBackspaceDelays,
  isCarrierSmsContact,
} from './phone-screenlife.mjs';
import {
  contactAvatar,
  ensureContactAvatarStyles,
  flashNativeCue,
  hasPortrait,
  paAppTile,
  renderCanonicalHomeMarkup,
  uiIcon,
} from './screenlife-icons.mjs';

const photos = {
  mom: { type: 'photo', src: 'assets/photos/mom_sausage_balcony.jpg', alt: '阳台上挂满广式腊肠' },
  court: { src: 'assets/photos/zoey_courthouse_coffee.jpg', alt: '法院台阶上的咖啡、卷宗与记者证' },
  mug: { src: 'assets/photos/zoey_usc_mug_2023.jpg', alt: '图书馆木桌上的 USC Annenberg 红杯与灰卫衣袖口' },
};
const image = (p) => `<img src="${p.src}" alt="${p.alt}" draggable="false">`;
const button = (id, label, cls = '', mark = '') =>
  `<button type="button" class="sl-hotspot-active ${cls}" data-ch1="${id}" ${mark}>${label}</button>`;
const next = (label, id = 'next') => button(id, label, 'sl-next', 'data-screenlife-next');
const choice = (id, label, i) => button(id, label, 'sl-choice', `data-screenlife-choice="${i}"`);
const stamp = (time) => `<small class="ch-stamp">${time}</small>`;

// ---------------------------------------------------------------------------
// Motion primitives. Every WAAPI / rAF touch is optional so a bare Node mock DOM
// (no animate, no requestAnimationFrame, no matchMedia) runs the same code path.
// ---------------------------------------------------------------------------
const EASE_OUT = 'cubic-bezier(0.22, 1, 0.36, 1)';
const EASE_SPRING = 'cubic-bezier(0.34, 1.36, 0.64, 1)';
const reducedMotion = () => Boolean(globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);
// Press-down hold: ~7–8 frames sunk into the glass, the last 25ms spent springing back.
const PRESS_HOLD_MS = 125;
const PRESS_RELEASE_MS = 25;
const raf = (fn) => globalThis.requestAnimationFrame?.(fn) ?? 0;
const caf = (id) => {
  if (id) globalThis.cancelAnimationFrame?.(id);
};
function motion(el, frames, options) {
  if (!el || reducedMotion()) return null;
  try {
    return el.animate?.(frames, options) ?? null;
  } catch {
    return null;
  }
}
const DROP_IN = [
  { opacity: 0, transform: 'translateY(-22px) scale(0.97)' },
  { opacity: 1, transform: 'translateY(2px) scale(1.004)', offset: 0.72 },
  { opacity: 1, transform: 'translateY(0) scale(1)' },
];
const BUMP = [{ transform: 'scale(1)' }, { transform: 'scale(1.07)', offset: 0.4 }, { transform: 'scale(1)' }];
function bubbleIn(el) {
  if (!el) return;
  motion(el.querySelector?.('.ch-msg-avatar'), [{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: 'ease-out' });
}

// ---------------------------------------------------------------------------
// Canonical iOS 18 vector icons & UI symbols (unified via screenlife-icons.mjs).
// ---------------------------------------------------------------------------
const appTile = (id, badge = '', opts = {}) => paAppTile(id, badge, opts);

const SYM = {
  chevron: '<path d="m14.5 4-8 8 8 8"/>',
  nav: '<path d="M20 4 4 11.2l7 1.8 1.8 7Z" fill="currentColor" stroke="none"/>',
  music: '<path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5" fill="currentColor"/><circle cx="17.5" cy="16" r="2.5" fill="currentColor"/>',
  phone:
    '<path d="M6.6 3.5h2.6l1.4 4.3-2 1.4a12 12 0 0 0 6.2 6.2l1.4-2 4.3 1.4v2.6a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2Z" fill="currentColor" stroke="none"/>',
  grid: `<g fill="currentColor" stroke="none">${[6, 12, 18]
    .flatMap((y) => [6, 12, 18].map((x) => `<circle cx="${x}" cy="${y}" r="1.7"/>`))
    .join('')}</g>`,
  heart:
    '<path class="ch-heart-path" d="M12 20.3s-7.6-4.6-9.2-9.4C1.6 7.3 3.9 4 7.3 4c2 0 3.6 1.1 4.7 2.8C13.1 5.1 14.7 4 16.7 4c3.4 0 5.7 3.3 4.5 6.9-1.6 4.8-9.2 9.4-9.2 9.4Z"/>',
  comment: '<path d="M20.5 11.6a8.4 8.4 0 0 1-12.3 7.5L3.5 20.5l1.4-4.5A8.4 8.4 0 1 1 20.5 11.6Z"/>',
  share: '<path d="M21 3 10.2 13.8M21 3l-6.8 18-4-7.2L3 9.8Z"/>',
  bookmark: '<path d="M6 3.5h12v17l-6-4.6-6 4.6Z"/>',
  search: '<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5"/>',
  send: '<path d="M12 19V5m-6 6 6-6 6 6"/>',
  compose: '<path d="M4 20h4L19 9l-4-4L4 16Z"/><path d="m13.5 6.5 4 4"/>',
  person: '<circle cx="12" cy="8.6" r="3.8" fill="currentColor" stroke="none"/><path d="M4.8 20a7.2 7.2 0 0 1 14.4 0Z" fill="currentColor" stroke="none"/>',
};
const sym = (name, size = 16, extra = '') =>
  `<svg class="ch-symbol" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"${extra}>${SYM[name] ?? ''}</svg>`;
const SPINNER = `<svg class="ch-spinner" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">${Array.from(
  { length: 8 },
  (_, i) =>
    `<rect x="11" y="2.5" width="2" height="5.5" rx="1" fill="currentColor" opacity="${(0.22 + i * 0.11).toFixed(2)}" transform="rotate(${i * 45} 12 12)"/>`,
).join('')}</svg>`;
const back = (id, title) => button(id, sym('chevron', 14, ' style="vertical-align:-2px"') + title, 'ch-back');

// ---------------------------------------------------------------------------
// Chat rows shared by every native Messages (iMessage / SMS) scene.
// ---------------------------------------------------------------------------
const AVATAR = { 老妈: '妈', 老爸: '爸', Danny: 'D', 阿杰: '杰', Justin: 'J', Ryan: 'R' };
function renderMsgAvatar(who) {
  if (hasPortrait(who)) return contactAvatar(who);
  return `<span class="ch-msg-avatar" data-who="${who}" aria-hidden="true">${AVATAR[who] ?? sym('person', 16)}</span>`;
}
const msgRow = (who, inner, out = false, showAvatar = true) =>
  `<div class="ch-msg-row${out ? ' out' : ''}" data-who="${who}">${showAvatar ? renderMsgAvatar(who) : ''}${inner}</div>`;
const bubble = (text, out = false, who = out ? 'Justin' : 'contact', showAvatar = true, opts = {}) => {
  const jumbo = isJumboEmojiText(text) ? ' ch-jumbo-emoji' : '';
  const tap = opts?.tapback ? `<i class="ch-tapback-pill" aria-label="表情回应">${opts.tapback}</i>` : '';
  return msgRow(who, `<p class="ch-bubble ch-msg-cluster-end${out ? ' out' : ''}${jumbo}">${tap}${text}</p>`, out, showAvatar);
};
function syncCh1ClusterEnds(chatEl) {
  if (!chatEl?.children) return;
  const kids = [...chatEl.children];
  kids.forEach((el, idx) => {
    if (!el.classList?.contains('ch-msg-row')) return;
    const prev = kids[idx - 1];
    const nextEl = kids[idx + 1];
    const isOut = el.classList.contains('out');
    const samePrev = Boolean(prev?.classList?.contains('ch-msg-row') && prev.classList.contains('out') === isOut && prev.dataset.who === el.dataset.who);
    const sameNext = Boolean(nextEl?.classList?.contains('ch-msg-row') && nextEl.classList.contains('out') === isOut && nextEl.dataset.who === el.dataset.who);
    el.classList.toggle('ch-same-sender', samePrev);
    const bbl = el.querySelector('.ch-bubble');
    if (bbl) bbl.classList.toggle('ch-msg-cluster-end', !sameNext);
  });
}
const TYPING =
  '<div class="ch-typing" aria-label="对方正在输入"><span class="ch-typing-dots" aria-hidden="true"><i></i><i></i><i></i></span><small>对方正在输入…</small></div>';
const composer =
  `<div class="ch-composer">${uiIcon('plus')}<div class="ch-draft" role="textbox" tabindex="0" aria-readonly="true" aria-label="未发送的草稿"></div>` +
  `<span class="ch-composer-mic" aria-hidden="true">${uiIcon('voice')}</span><span class="ch-composer-send" aria-hidden="true">${sym('send', 15)}</span></div>`;
const INBOX_NAV =
  '<span class="ch-nav-left" aria-hidden="true">编辑</span>' + `<span class="ch-nav-right" aria-hidden="true">${uiIcon('compose')}</span>`;

// Page transitions keyed by kind. Bodies move; the nav title and footer only fade.
const PAGE_MOTION = {
  open: { frames: [{ opacity: 0.35, transform: 'scale(0.94)' }, { opacity: 1, transform: 'scale(1)' }], duration: 240 },
  push: { frames: [{ opacity: 0.55, transform: 'translateX(22px)' }, { opacity: 1, transform: 'translateX(0)' }], duration: 230 },
  pop: { frames: [{ opacity: 0.55, transform: 'translateX(-18px)' }, { opacity: 1, transform: 'translateX(0)' }], duration: 230 },
  home: { frames: [{ opacity: 0.4, transform: 'scale(1.06)' }, { opacity: 1, transform: 'scale(1)' }], duration: 260 },
  sheet: { frames: [{ opacity: 0.6, transform: 'translateY(26px)' }, { opacity: 1, transform: 'translateY(0)' }], duration: 260 },
  zoom: { frames: [{ opacity: 0.2, transform: 'scale(0.9)' }, { opacity: 1, transform: 'scale(1)' }], duration: 230 },
  fade: { frames: [{ opacity: 0.45 }, { opacity: 1 }], duration: 190 },
  refresh: { frames: [{ opacity: 0.75 }, { opacity: 1 }], duration: 140 },
};
const isHome = (theme) => /\bch-home\b/.test(theme);

// The host owns the hardware, keyboard trap and story cancellation. Own only this page's DOM.
function mount(ctx) {
  const { layer, shell } = ctx;
  const doc = layer.ownerDocument;
  ensurePhoneAppStyles();
  ensureContactAvatarStyles(doc);
  if (!doc.getElementById('ch1ScreenlifeStyles')) {
    const css = doc.createElement('link');
    css.id = 'ch1ScreenlifeStyles';
    css.rel = 'stylesheet';
    css.href = new URL('../css/screenlife-ch1.css', import.meta.url).href;
    doc.head.append(css);
  }
  const screen = doc.createElement('section');
  layer.replaceChildren(screen);
  const clock = shell?.querySelector('#iosSbLeft');
  const battery = shell?.querySelector('#iosBatFill');
  const previous = [clock?.textContent, battery?.style.width];
  let lastClockStr = previous[0] || '';
  const percent = doc.createElement('span');
  percent.className = 'ch-battery-pct';
  battery?.parentNode?.before(percent);
  const controller = new AbortController();
  let scrollFrame;
  let body, foot;
  let lastTheme = '',
    lastTitle = '',
    backTap = false,
    held = null,
    pressing = false,
    lastTapAt = -Infinity;
  const lastSfx = new Map();
  let lastPower = 80;
  // The physical tap already clicked; a view's own follow-up `ios_tap` would double it.
  const sound = ctx.sound
    ? new Proxy(ctx.sound, {
        get(target, key) {
          if (key === 'play')
            return (name, ...rest) => {
              if (name === 'ios_tap' && Date.now() - lastTapAt < 320) return undefined;
              return target.play?.(name, ...rest);
            };
          const value = target[key];
          return typeof value === 'function' ? value.bind(target) : value;
        },
      })
    : ctx.sound;
  function scrollEnd() {
    if (!body || !screen.querySelector('.ch-chat,.ch-transcript,.ch-workday,.ch-keep-end')) return;
    caf(scrollFrame);
    const settle = () => {
      if (body?.isConnected) body.scrollTop = body.scrollHeight;
    };
    scrollFrame = raf(settle);
    if (!scrollFrame) settle();
  }
  const resize = typeof ResizeObserver === 'function' ? new ResizeObserver(scrollEnd) : null;
  let click,
    stopPage = () => {};
  function guard() {
    if (ctx.guard?.() === false || controller.signal.aborted) throw new DOMException('Cancelled', 'AbortError');
  }
  function sleep(ms) {
    return new Promise((resolve, reject) => {
      if (controller.signal.aborted) return reject(new DOMException('Cancelled', 'AbortError'));
      let timer = 0;
      const onAbort = () => {
        clearTimeout(timer);
        reject(new DOMException('Cancelled', 'AbortError'));
      };
      timer = setTimeout(() => {
        controller.signal.removeEventListener('abort', onAbort);
        resolve();
      }, ms);
      controller.signal.addEventListener('abort', onAbort, { once: true });
    });
  }
  // ---- Physical press (按下去). A tap pushes the button into the glass, holds it there for
  // ~7 frames, springs back, and only then hands the id to the view. A bare Node mock DOM
  // (no requestAnimationFrame) or reduced motion settles synchronously so tests stay instant.
  const liveFrames = () => typeof doc.defaultView?.requestAnimationFrame === 'function' && !reducedMotion();
  const pressParts = (target) => ({
    target,
    icon: target.classList.contains('ch-app') || target.classList.contains('pa-dock-btn') ? target.querySelector('.pa-icon, .ch-icon') : null,
    committed: false,
  });
  function applyPress(p) {
    if (p.icon) {
      p.icon.classList.add('ch-icon-pressed');
      p.target.classList.add('ch-app-pressed');
      return;
    }
    p.target.classList.remove('ch-is-released');
    p.target.classList.add('ch-is-pressed');
  }
  function releasePress(p, spring = true) {
    if (!p) return;
    if (p.icon) {
      p.icon.classList.remove('ch-icon-pressed');
      p.target.classList.remove('ch-app-pressed');
      return;
    }
    p.target.classList.remove('ch-is-pressed');
    if (!spring || !p.target.isConnected) return;
    p.target.classList.add('ch-is-released');
    setTimeout(() => p.target.classList.remove('ch-is-released'), 180);
  }
  // Finger down: the button sinks immediately and stays down while the finger rests on it.
  function pressDown(e) {
    if (pressing) return;
    const target = e.target?.closest?.('button[data-ch1]');
    if (!target || target.disabled) return;
    if (held && !held.committed) releasePress(held, false);
    held = pressParts(target);
    applyPress(held);
  }
  // Finger up: the click that follows adopts this press; a drag-off springs back on its own.
  function pressUp() {
    const h = held;
    if (!h || h.committed) return;
    setTimeout(() => {
      if (held !== h || h.committed) return;
      held = null;
      releasePress(h);
    }, 40);
  }
  function handle(e) {
    const target = e.target.closest?.('button[data-ch1]');
    if (!target || target.disabled) return;
    // One press at a time: a second tap while the first is still settling is swallowed whole.
    if (pressing) {
      e.stopPropagation();
      return;
    }
    const p = held?.target === target ? held : pressParts(target);
    if (held && held !== p && !held.committed) releasePress(held, false);
    held = null;
    p.committed = true;
    applyPress(p);
    lastTapAt = Date.now();
    ctx.sound?.play?.('ios_tap');
    const hold = liveFrames() ? PRESS_HOLD_MS : 0;
    if (!click) {
      // Nothing is waiting on this tap (a beat is running): show the press, never block.
      if (hold) setTimeout(() => releasePress(p), hold - PRESS_RELEASE_MS);
      else releasePress(p, false);
      if (target.dataset.ch1 === 'advance-beat') shell?.querySelector('.sl-frame')?.click();
      return;
    }
    e.stopPropagation();
    backTap = target.classList.contains('ch-back');
    const fire = click;
    if (!hold) {
      releasePress(p, false);
      fire(target);
      return;
    }
    pressing = true;
    // App icons stay down through the launch, like iOS; every other button springs back first.
    if (!p.icon) setTimeout(() => releasePress(p), hold - PRESS_RELEASE_MS);
    setTimeout(() => {
      pressing = false;
      // A timer (tapOrWait) or a cancel may have settled this wait meanwhile: never fire a stale one.
      if (click === fire) fire(target);
      if (p.icon) setTimeout(() => releasePress(p, false), 180);
    }, hold);
  }
  screen.addEventListener('click', handle);
  screen.addEventListener('pointerdown', pressDown);
  screen.addEventListener('pointerup', pressUp);
  screen.addEventListener('pointercancel', pressUp);
  // stop() removes the entire layer even while waiting on a custom app button.
  const Observer = doc.defaultView?.MutationObserver ?? globalThis.MutationObserver;
  const observer =
    typeof Observer === 'function'
      ? new Observer(() => {
          if (!layer.contains(screen) || !layer.isConnected) controller.abort();
        })
      : null;
  observer?.observe(doc.body, { childList: true, subtree: true });
  function inferTransition(theme, title, nav, opts) {
    if (opts && 'transition' in opts) return opts.transition || 'none';
    if (/\bch-anim-/.test(theme)) return 'css'; // the view's theme already names a CSS-owned entrance
    if (!lastTheme) return 'none';
    if (/\bch-slide\b|-splash\b/.test(theme)) return 'none';
    if (isHome(lastTheme) && !isHome(theme)) return 'open';
    if (!isHome(lastTheme) && isHome(theme)) return 'home';
    if (backTap) return 'pop';
    if (/-splash\b|\bch-off\b/.test(lastTheme)) return 'fade';
    if (theme === lastTheme && title === lastTitle) return 'refresh';
    if (/\bch-back\b/.test(nav)) return 'push';
    return 'fade';
  }
  function runPageMotion(kind) {
    const spec = PAGE_MOTION[kind];
    if (!spec) return;
    // If screenlife-ch1.css already keys a keyframe animation to `.ch-anim-<kind> > .ch-body`,
    // let CSS own the body so two curves never fight; WAAPI covers kinds CSS doesn't define.
    let cssOwned = false;
    try {
      const name = doc.defaultView?.getComputedStyle?.(body)?.animationName;
      cssOwned = Boolean(name && name !== 'none');
    } catch {}
    if (!cssOwned) motion(body, spec.frames, { duration: spec.duration, easing: EASE_OUT });
    const heading = screen.querySelector('.ch-nav > b');
    if (heading)
      motion(
        heading,
        kind === 'push' || kind === 'pop'
          ? [
              { opacity: 0.2, transform: `translateX(${kind === 'push' ? 14 : -12}px)` },
              { opacity: 1, transform: 'translateX(0)' },
            ]
          : [{ opacity: 0.4 }, { opacity: 1 }],
        { duration: spec.duration, easing: EASE_OUT },
      );
    if (foot?.childElementCount) motion(foot, [{ opacity: 0.4 }, { opacity: 1 }], { duration: spec.duration + 40, easing: 'ease-out' });
  }
  const ui = {
    ...ctx,
    sound,
    screen,
    guard,
    scrollEnd,
    motion,
    append(html, selector) {
      const host = selector ? screen.querySelector(selector) : body;
      if (!host) return null;
      host.insertAdjacentHTML('beforeend', html);
      if (host.classList?.contains('ch-chat')) syncCh1ClusterEnds(host);
      scrollEnd();
      return host.lastElementChild;
    },
    // Insert at the top of a list without touching existing siblings; returns the new first node.
    prepend(html, selector) {
      const host = selector ? screen.querySelector(selector) : body;
      if (!host) return null;
      host.insertAdjacentHTML('afterbegin', html);
      return host.firstElementChild;
    },
    // FLIP: siblings that move because of `mutate()` glide to their new slot instead of jumping.
    flip(items, mutate, { duration = 340, easing = EASE_OUT } = {}) {
      const els = [...(items ?? [])];
      const before = reducedMotion() ? null : els.map((el) => el.getBoundingClientRect?.()?.top);
      const result = mutate();
      before?.forEach((top, i) => {
        const el = els[i];
        if (top == null || !el.isConnected) return;
        const dy = top - (el.getBoundingClientRect?.()?.top ?? top);
        if (Math.abs(dy) > 0.5)
          motion(el, [{ transform: `translateY(${dy}px)` }, { transform: 'translateY(0)' }], { duration, easing });
      });
      return result;
    },
    controls(html) {
      foot.innerHTML = html;
      if (html) motion(foot, [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 200, easing: EASE_OUT });
      scrollEnd();
    },
    status(time, power = lastPower, dateLabel) {
      lastPower = power;
      lastClockStr = time;
      ctx.syncClock?.(time, dateLabel);
      if (clock && !/\bch-lockscreen\b/.test(lastTheme)) clock.textContent = time;
      if (battery) battery.style.width = power + '%';
      percent.textContent = power + '%';
      screen.setAttribute('aria-label', time + ' · ' + power + '%');
    },
    // Lockstep clock only: the battery keeps whatever the last beat left it at.
    setClock(time, dateLabel) {
      ui.status(time, lastPower, dateLabel);
    },
    page(theme, title, content, controls = '', nav = '', opts = {}) {
      guard();
      stopPage();
      stopPage = () => {};
      resize?.disconnect();
      const kind = inferTransition(theme, title, nav, opts);
      backTap = false;
      lastTheme = theme;
      lastTitle = title;
      if (clock) {
        clock.textContent = /\bch-lockscreen\b/.test(theme) ? 'AT&T' : (lastClockStr || clock.textContent);
      }
      // A mid-scene lock (black) ends the moment the next page lights the screen again.
      layer.classList.remove('ch-locked');
      screen.className = 'ch1 ' + theme + (PAGE_MOTION[kind] ? ' ch-anim-' + kind : '');
      screen.innerHTML = `${title ? `<header class="ch-nav">${nav}<b>${title}</b></header>` : ''}
        <div class="ch-body">${content}</div><footer class="ch-foot">${controls}</footer>`;
      body = screen.querySelector('.ch-body');
      foot = screen.querySelector('.ch-foot');
      syncCh1ClusterEnds(screen.querySelector('.ch-chat'));
      resize?.observe(body);
      resize?.observe(foot);
      runPageMotion(kind);
      scrollEnd();
    },
    cleanupPage(fn) {
      stopPage();
      stopPage = fn;
    },
    input(onPress) {
      guard();
      return new Promise((resolve, reject) => {
        const aborted = () => {
          click = null;
          try {
            guard();
          } catch (error) {
            reject(error);
          }
        };
        controller.signal.addEventListener('abort', aborted, { once: true });
        click = (target) => {
          controller.signal.removeEventListener('abort', aborted);
          click = null;
          try {
            guard();
            // A decision un-latches the host's skip-to-end mode (no-op until the host provides it).
            ctx.resetSkip?.();
            onPress?.(target.dataset.ch1, target);
            resolve(target.dataset.ch1);
          } catch (e) {
            reject(e);
          }
        };
      }).then((id) => {
        guard();
        return id;
      });
    },
    async beat(ms) {
      guard();
      await ctx.beat(ms);
      guard();
    },
    async voiceBeat(voPromise, opts = {}) {
      guard();
      if (typeof ctx.voiceBeat === 'function') {
        await ctx.voiceBeat(voPromise, opts);
      } else {
        voPromise?.catch?.(() => {});
        await ctx.beat(opts.fallbackMs ?? 2200);
      }
      guard();
    },
    // A beat that a skip-tap may shorten but never collapse below `floor` ms, so a
    // cascade (e.g. rejection mails) still lands one item at a time.
    async hold(ms, floor = 0) {
      guard();
      const started = Date.now();
      await ctx.beat(ms);
      guard();
      const left = Math.min(ms, floor) - (Date.now() - started);
      if (left > 8) await sleep(left);
      guard();
    },
    // Hold for `ms` or until any app button is tapped — whichever comes first. Unlike routing the
    // tap to `.sl-frame`, this never latches the host's skip-to-end mode for the rest of the scene.
    async tapOrWait(ms) {
      guard();
      await new Promise((resolve, reject) => {
        let timer = 0;
        const settle = (error) => {
          clearTimeout(timer);
          click = null;
          controller.signal.removeEventListener('abort', onAbort);
          error ? reject(error) : resolve();
        };
        const onAbort = () => settle(new DOMException('Cancelled', 'AbortError'));
        timer = setTimeout(settle, reducedMotion() ? Math.min(ms, 180) : ms);
        click = () => settle();
        controller.signal.addEventListener('abort', onAbort, { once: true });
      });
      guard();
    },
    // Rate-limited sound so fast-forwarded typing loops never stack 20 clicks in one frame.
    sfx(name, gap = 45) {
      const now = Date.now();
      if (now - (lastSfx.get(name) ?? -Infinity) < gap) return;
      lastSfx.set(name, now);
      ctx.sound?.play?.(name);
    },
    black() {
      guard();
      lastTheme = 'ch-off';
      lastTitle = '';
      screen.className = 'ch1 ch-off';
      layer.classList.add('ch-locked');
    },
    dispose(completed) {
      observer?.disconnect();
      resize?.disconnect();
      caf(scrollFrame);
      stopPage();
      ctx.voiceover?.stop?.('facetime');
      controller.abort();
      screen.removeEventListener('click', handle);
      screen.removeEventListener('pointerdown', pressDown);
      screen.removeEventListener('pointerup', pressUp);
      screen.removeEventListener('pointercancel', pressUp);
      screen.remove();
      layer.classList.remove('ch-locked');
      percent.remove();
      // A stopped sequence restores its own clock before removing the stage.
      if (!completed && clock && layer.isConnected) clock.textContent = previous[0];
      if (battery && !shell.querySelector('.ch-battery-pct')) battery.style.width = previous[1];
    },
  };
  return ui;
}

// ---------------------------------------------------------------------------
// Shared scene helpers
// ---------------------------------------------------------------------------
async function incoming(ui, line, ms, who = 'contact', showAvatar = false, burstIndex = 0) {
  const delay = computeTypingMs(line, who, {
    burstIndex,
    ...(Number.isFinite(ms) ? { scale: Math.max(0.65, Math.min(1.22, ms / 1100)) } : {}),
  });
  if (isCarrierSmsContact(who)) {
    await ui.beat(Math.round(delay * 0.72));
  } else {
    ui.append(TYPING, '.ch-chat');
    await ui.beat(delay);
    const typingEl = ui.screen.querySelector('.ch-typing');
    if (typingEl) {
      typingEl.classList.add('ch-typing-exit');
      await ui.beat(90);
      typingEl.remove();
    }
  }
  ui.sound?.play?.('ios_recv');
  const row = ui.append(bubble(line, false, who, showAvatar), '.ch-chat');
  bubbleIn(row);
  return row;
}

async function typeDraft(ui, text, { ms = 72 } = {}) {
  const draft = ui.screen.querySelector('.ch-draft');
  if (!draft) return null;
  const box = draft.closest('.ch-composer');
  draft.focus?.({ preventScroll: true });
  box?.classList.add('ch-composer-focus');
  const delays = computeHumanKeyDelays(text, { baseCharMs: ms });
  const chars = [...text];
  for (let i = 0; i < chars.length; i++) {
    draft.textContent += chars[i];
    box?.classList.add('ch-has-text');
    ui.sfx('ios_key', 34);
    await ui.beat(delays[i] ?? ms);
  }
  return draft;
}

async function eraseDraft(ui, { ms = 50 } = {}) {
  const draft = ui.screen.querySelector('.ch-draft');
  if (!draft) return;
  const chars = [...draft.textContent];
  const total = chars.length;
  const delays = computeBackspaceDelays(total, { baseMs: ms });
  for (let i = 0; i < total; i++) {
    chars.pop();
    draft.textContent = chars.join('');
    ui.sound?.play?.('ios_backspace_tick', { streak: i });
    await ui.beat(delays[i] ?? ms);
  }
  const box = draft.closest('.ch-composer');
  box?.classList.remove('ch-has-text', 'ch-composer-focus');
  draft.blur?.();
}

// Draft → send whoosh → bubble rises from the composer.
async function sendReply(ui, text, prefix = '', ms = 68, showAvatar = false) {
  await typeDraft(ui, text, { ms });
  await ui.beat(190);
  const draft = ui.screen.querySelector('.ch-draft');
  if (draft) draft.textContent = '';
  draft?.closest('.ch-composer')?.classList.remove('ch-has-text', 'ch-composer-focus');
  ui.sound?.play?.('ios_send');
  const row = ui.append(prefix + bubble(text, true, 'Justin', showAvatar), '.ch-chat');
  bubbleIn(row);
  return row;
}

async function lock(ui, ms) {
  ui.sound?.play?.('ios_lock');
  ui.black();
  await ui.beat(ms);
}

async function playLinkedInSplash(ui, ms = 480) {
  ui.sound?.play?.('ios_tap');
  const icon = ui.screen.querySelector('.ch-icon.linkedin');
  // A real tap already held the icon down through its press; only an auto-tap needs the beat.
  if (icon && !icon.classList.contains('ch-icon-pressed')) {
    icon.classList.add('ch-icon-pressed');
    await ui.beat(135);
  }
  ui.page(
    'ch-li-splash',
    '',
    '<div class="ch-li-logo" aria-label="正在启动领英">in</div><div class="ch-li-bar"><i></i></div>',
  );
  await ui.beat(ms);
}

// ---------------------------------------------------------------------------
// 显式切屏 · every app switch goes back through the canonical iOS 18 Home Screen (.pa-home).
// Tapping any other tile physically sinks it and highlights the target native icon (zero quest box!).
// ---------------------------------------------------------------------------
const ALHAMBRA_APPS = [
  ['messages', '信息'],
  ['mail', '邮件'],
  ['workday', 'Workday'],
  ['instagram', 'Instagram'],
  ['linkedin', '领英'],
  ['calendar', '日历'],
  ['photos', '照片'],
  ['settings', '设置'],
];
function homeIcons(apps, cue, badges = {}, cal = {}) {
  const day = cal?.day || 15;
  return apps
    .map(([id, label]) =>
      button(
        id === cue ? 'open-' + id : 'noop-' + id,
        `${appTile(id, badges[id] ?? '', { day })}<span>${label}</span>`,
        'ch-app' + (id === cue ? ' ch-app-cue' : ''),
        id === cue ? 'data-screenlife-next' : '',
      ),
    )
    .join('');
}
const homeBannerMarkup = (b) =>
  b
    ? `<div class="ch-sms-banner" role="status">${paAppTile(b.app || 'messages', '', { day: 15 })}<b>${b.title}</b><small>${b.time || '现在'}</small><p class="ch-sms-body">${b.text}</p></div>`
    : '';
async function pressHome(ui, {
  clock,
  power,
  dateLine,
  cue,
  apps = ALHAMBRA_APPS,
  badges = {},
  cal,
  banner = null,
  noteTitle = '阿罕布拉客厅暂住与求职备忘',
  notePreview = 'H-1B 失业宽限期倒计时 · 每日海投后端基础设施岗',
  bankAmount = '$3,420.00',
  bankSub = 'Total Checking •••• 4092',
  theme = '',
  ctaLabel = '',
}) {
  ui.status(clock, power);
  const wallpaper = theme === 'ch-home-night'
    ? 'assets/backdrops/ch1_alhambra_balcony_night_skyline.jpg'
    : 'assets/backdrops/ch1_alhambra_balcony_sunset.jpg';
  const day = cal?.day || 15;
  ui.page(
    'ch-home' + (theme ? ' ' + theme : ''),
    '',
    renderCanonicalHomeMarkup({
      wallpaper,
      bankAmount,
      bankSub,
      bankAction: cue === 'chase' ? 'open-chase' : 'noop-widget-chase',
      noteTitle,
      notePreview,
      dateLine,
      noteAction: cue === 'notes' ? 'open-notes' : 'noop-widget-notes',
      gridHtml: homeIcons(apps, cue, badges, cal),
      dockActionFor: (id) => (id === cue ? 'open-' + id : 'noop-dock-' + id),
      day,
      bannerHtml: homeBannerMarkup(banner),
    }),
    ctaLabel ? next(ctaLabel, `open-${cue}-cta`) : '',
  );
  while (true) {
    const id = await ui.input();
    if (id === 'open-' + cue || id === `open-${cue}-cta`) break;
    flashNativeCue(ui);
  }
  const icon = ui.screen.querySelector(`.ch-icon.${cue}`);
  if (icon && !icon.classList.contains('ch-icon-pressed')) {
    icon.classList.add('ch-icon-pressed');
    await ui.beat(130);
  }
}

async function launchLinkedInFromHome(ui, { ctaLabel = '', ...home }) {
  await pressHome(ui, { ...home, cue: 'linkedin', ctaLabel });
  await playLinkedInSplash(ui, 480);
}

// 信息 · inbox rows. Changing contact always goes back through this list.
const inboxRow = ({ who, preview, time, unread = 0, cue = false, id = who, inert = false }) => {
  const inner = `${unread ? '<i class="ch-unread-blip" aria-label="未读"></i>' : ''}<span class="ch-row-av">${renderMsgAvatar(who)}</span><span><b>${who}</b><small>${preview}</small></span><i>${time}</i>`;
  const cls = 'ch-threadrow' + (unread ? ' ch-thread-unread' : ' ch-thread-read');
  // Rows that are only context (older threads) are plain list items, never a second tap target.
  if (inert) return `<div class="${cls}" data-who-row="${who}" role="listitem">${inner}</div>`;
  return button(id, inner, cls, (cue ? 'data-screenlife-next ' : '') + `data-who-row="${who}"`);
};
const INBOX_SEARCH = `<div class="ch-inbox-search" aria-hidden="true">${sym('search', 13)}<span>搜索</span></div>`;
// The last line this contact actually exchanged, read back from the live chat log (never re-authored).
function lastLogLine(ui, who, fallback = '') {
  const log = ui.career?.chatLog;
  if (!log || typeof log !== 'object') return fallback;
  let best = null;
  for (const [key, rows] of Object.entries(log)) {
    if (!key.endsWith('|' + who) || !Array.isArray(rows)) continue;
    for (const row of rows) {
      if (!row || row.screenlifePreview) continue;
      if (!best || (row.seqAt || 0) >= (best.seqAt || 0)) best = row;
    }
  }
  if (!best) return fallback;
  if (best.text) return (best.dir === 'out' ? '你：' : '') + best.text;
  return best.attach?.type === 'photo' ? '[图片]' : best.attach?.type === 'transfer' ? '[转账]' : fallback;
}

// ===========================================================================
// S3 · 17:48 桑尼维尔后院小屋 · 主屏幕
// ===========================================================================
const apps = [
  ['messages', '信息', '3'],
  ['mail', '邮件', '1'],
  ['slack', 'Slack', '!'],
  ['equity', '券商股权', ''],
  ['calendar', '日历', ''],
  ['linkedin', '领英', ''],
];
// 1-1 gate: replying to Danny's SMS is enough to unlock S4; all other threads & apps stay freely inspectable.
export const REQUIRED_HUB_KEYS = ['msg_danny'];
const APP_MILESTONES = {
  messages: ['msg_danny'],
  mail: ['mail'],
  slack: ['slack'],
  equity: ['equity'],
  calendar: ['calendar'],
  linkedin: ['linkedin'],
};
const THREAD_MILESTONE = { 老妈: 'msg_mom', 阿杰: 'msg_ajie', Danny: 'msg_danny' };
// 信息 inbox order: Danny's urgent check-in sits at the top, followed by Mom & Ajie.
const INBOX_ORDER = ['Danny', '老妈', '阿杰'];
// 邮件 · the HR follow-up that lands after the 06:02 termination notice.
const HR_MAIL = {
  from: 'People Operations (no-reply)',
  time: '16:52',
  subject: 'Severance & COBRA Health Coverage',
  preview: 'Justin，以下是你的离职补偿与医保延续安排。请在 21 天内回签离职协议，补偿随最后一期工资发放…',
};
const HR_TERMS = [
  ['离职补偿 Severance', '8 周基本工资 · 随 2 月 27 日最后一期工资一次性发放'],
  ['公司医保 Medical', '2026 年 2 月 28 日 24:00 终止'],
  ['COBRA 医保延续', '60 天内选择投保 · 个人月保费 $812.40 全额自付'],
  ['H-1B 身份', '60 天宽限期自最后受薪日起算'],
];
const history = {
  Danny: [
    '喂',
    '刚刷blind说湾里今天开刀了',
    '你们组没事吧',
    '人呢',
  ],
  老妈: [
    '今年跟楼下张姨学的灌香肠，晾阳台看着还行吧。',
    '你那边几点了，下班到家没？',
  ],
  阿杰: [
    '廷哥',
    '你slack头像怎么灰了',
    '我点不开你主页了wtf',
    '刚刷地里说咱们大组今天裁人了，你没事吧',
  ],
};
const historyTime = { Danny: '13:20', 老妈: '17:46', 阿杰: '15:09' };
const answers = {
  // Danny does NOT know Justin's exact rent before S4; short single-row bubbles synced with S4 seedHistory.
  Danny: [
    '搁车里干嘛呢，当自闭儿童呢？',
    '你南湾那破房是不是正好月底到期',
    '不用去打卡还续个屁，退了来LA混阵子呗',
    '我客厅灯芯绒大沙发给你留着',
  ],
  老妈: [
    '晚上别又点汉堡对付，自己下点面条卧个鸡蛋。',
    '早点睡啊。',
    '👍',
  ],
};
const MID_TURN = {
  Danny: {
    firstLabel: '刚看手机，早上被踢了',
    firstOut: '刚看手机，早上被踢了',
    midIn: ['？', '卧槽真假的', '连你都裁？？他们脑子有病吧', '给几周啊'],
    secondLabel: '8周，瞎开了一圈刚停回楼下',
    secondOut: '8周，瞎开了一圈刚停回楼下',
  },
  老妈: {
    hesitate: '妈我今天离职了',
    firstLabel: '刚丢工作实在说不出口，先装作刚下班报个平安吧',
    firstOut: '刚下班到楼下，看着挺好的',
    midIn: ['放了点白酒，蒸米饭挺香的。', '你二姨家表弟下月办事，妈替你随了一千啊。'],
    secondLabel: '行，谢谢妈',
    secondOut: '行，谢谢妈',
  },
};
// 阿杰 · peer reality without nanny lines: short single-row bubbles.
const AJIE_REPLIES = [
  [
    'ajie-a',
    '早上收信了，中了',
    ['？？', '卧槽真假的……', '下午短会Kevin主动接你代码了', '你前脚刚走他后脚就抢', '脸都不要了'],
    '早上收信了，中了',
  ],
  [
    'ajie-b',
    '一上午在外面没看手机，刚被裁了',
    ['卧槽……', '怪不得早上路过你桌子没人', '林哥黑着脸没说话', '下午Kevin都在找老板抢你项目了🤡'],
    '一上午在外面没看手机，刚被裁了',
  ],
];
const AJIE_SECOND_LABEL = '8周，下个月那批股票全泡汤了';
const AJIE_SECOND_OUT = '8周，下个月那批股票全泡汤了';
const AJIE_TAIL = ['卡cliff前裁人真损啊💀', '晚上问问隔壁厂师兄有没有hc', '有消息发你'];
const CAL_EVENTS = [
  ['10:30', 'Ads Infra Standup', '每日站会 · Bldg B4 · 3F Fern'],
  ['14:00', '1:1 w/ Manager', '双周例会 · Mark Lin 代订'],
  ['16:00', 'Q1 Promo Packet Review', '晋升材料评审 · 截止本周五'],
];
const FACE_ID = `<div class="ch-faceid-scan" role="img" aria-label="Face ID"><svg class="ch-faceid-svg" viewBox="0 0 64 64" width="72" height="72" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M6 20v-8a6 6 0 0 1 6-6h8M44 6h8a6 6 0 0 1 6 6v8M58 44v8a6 6 0 0 1-6 6h-8M20 58h-8a6 6 0 0 1-6-6v-8"/>
  <g class="ch-faceid-face"><path d="M22 24v4M42 24v4M32 24v12h-3"/><path d="M23 43c5 4.5 13 4.5 18 0"/></g>
  <path class="ch-faceid-check" d="m20 33 8 8 16-17" stroke-dasharray="40" opacity="0"/></svg></div>`;
// LinkedIn's green frame: a thick arc with the hashtag riding the lower rim.
const OTW_RING = `<svg class="ch-otw-ring" viewBox="0 0 64 64" aria-hidden="true" focusable="false"><defs><path id="chOtwArc" d="M7.5 32a24.5 24.5 0 0 0 49 0"/></defs>
  <circle class="ch-otw-arc" cx="32" cy="32" r="28" fill="none" stroke="#3b8f46" stroke-width="7.5" pathLength="100" stroke-dasharray="62 38" stroke-dashoffset="-6" transform="rotate(0 32 32)"/>
  <text font-size="5.6" font-weight="760" fill="#fff" letter-spacing=".5" font-family="-apple-system,BlinkMacSystemFont,sans-serif"><textPath href="#chOtwArc" startOffset="50%" text-anchor="middle">#OPENTOWORK</textPath></text></svg>`;

function startFaceIdScan(ui) {
  const svg = ui.screen.querySelector('.ch-faceid-svg');
  const pulse = motion(svg, [{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(0.9)', opacity: 0.68 }], {
    duration: 520,
    iterations: Infinity,
    direction: 'alternate',
    easing: 'ease-in-out',
  });
  return async () => {
    pulse?.cancel?.();
    if (!svg?.isConnected) return;
    svg.querySelector('.ch-faceid-face')?.setAttribute('opacity', '0');
    const check = svg.querySelector('.ch-faceid-check');
    check?.setAttribute('opacity', '1');
    svg.style.color = '#2a9d66';
    motion(check, [{ strokeDashoffset: 40 }, { strokeDashoffset: 0 }], { duration: 280, easing: EASE_OUT });
    motion(svg, BUMP, { duration: 280, easing: EASE_SPRING });
    await ui.beat(320);
  };
}

async function pullToRefresh(ui) {
  const ptr = ui.prepend(`<div class="ch-ptr" role="status" aria-label="正在刷新">${SPINNER}</div>`);
  if (!ptr) return;
  Object.assign(ptr.style, { display: 'grid', placeItems: 'center', height: '46px', overflow: 'hidden', color: '#6f8580' });
  ui.sound?.play?.('ios_tap');
  // Rubber-band: overshoot past the rest height, settle, spin, then snap back.
  motion(ptr, [{ height: '0px', opacity: 0 }, { height: '62px', opacity: 1, offset: 0.62 }, { height: '46px', opacity: 1 }], {
    duration: 440,
    easing: 'cubic-bezier(0.2, 0.9, 0.3, 1)',
  });
  const spin = motion(ptr.firstElementChild, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], {
    duration: 800,
    iterations: Infinity,
    easing: 'steps(8)',
  });
  await ui.beat(800);
  motion(ptr, [{ height: '46px', opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 260, easing: EASE_OUT, fill: 'forwards' });
  await ui.beat(260);
  spin?.cancel?.();
  ptr.remove();
}

// Calendar · the corp account is pulled mid-sync: each meeting is struck, stamped and dropped.
async function wipeCalendar(ui) {
  await ui.hold(620, 220);
  for (const row of ui.screen.querySelectorAll('.ch-cal-list li')) {
    row.classList.add('ch-cal-revoked');
    const note = row.querySelector('.ch-cal-note');
    if (note) note.textContent = 'Organizer cancelled · Access revoked';
    ui.sfx('ios_key', 0);
    motion(row, [{ transform: 'translateX(0)' }, { transform: 'translateX(-3px)' }, { transform: 'translateX(2px)' }, { transform: 'none' }], {
      duration: 260,
      easing: 'ease-out',
    });
    await ui.hold(540, 200);
  }
  const list = ui.screen.querySelector('.ch-cal-list');
  motion(list, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-6px) scale(.98)' }], {
    duration: 280,
    easing: EASE_OUT,
    fill: 'forwards',
  });
  await ui.hold(300, 160);
  list?.remove();
  const empty = ui.screen.querySelector('.ch-cal-empty');
  if (empty) {
    empty.hidden = false;
    motion(empty, [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: EASE_OUT });
  }
}

async function homeHub(ui) {
  const done = new Set(),
    replied = new Map();
  let minute = 48,
    where = 'home';
  const clock = () => `17:${String(minute).padStart(2, '0')}`;
  const record = (who, dir, text, time, slot) => ui.recordChat?.(who, { dir, text, time }, slot);
  const appDone = (id) => id === 'messages' ? INBOX_ORDER.every((w) => replied.has(w)) : APP_MILESTONES[id].every((k) => done.has(k));
  const canLock = () => REQUIRED_HUB_KEYS.every((k) => done.has(k));
  // Only Messages (Danny) is required to unlock S4; other apps remain freely inspectable.
  const nextApp = () => (!canLock() ? 'messages' : 'lock');
  const waiting = () => INBOX_ORDER.filter((w) => !replied.has(w));
  const exitFoot = (label = '返回主屏幕') => next(label, 'home');
  ui.onSceneShift?.('ch1_sunnyvale_dusk_skyline', 'la');
  ui.recordChat?.('老妈', { dir: 'in', time: '17:46', attach: photos.mom }, 'mom-photo');
  for (const [who, rows] of Object.entries(history)) {
    rows.forEach((text, i) => record(who, 'in', text, historyTime[who], who + '-history-' + i));
  }
  ui.status(clock(), 61);

  while (true) {
    if (where === 'lock') {
      if (canLock()) return lock(ui, 750);
      where = 'home';
    }
    const home = back('home', '主屏幕');
    if (where === 'home') {
      const target = nextApp();
      const milestoneTiles = apps
        .map(([id, label, badge]) => {
          const isDone = appDone(id);
          const count = id === 'messages' ? String(waiting().length) : badge;
          return button(
            id,
            `${appTile(id, !isDone && count !== '0' ? count : '', { day: 11 })}<span>${label}</span>`,
            'ch-app ' + (isDone ? 'ch-app-done' : 'ch-app-todo') + (id === target ? ' ch-app-cue' : ''),
            id === target ? 'data-screenlife-next' : '',
          );
        })
        .join('');
      const fillerTiles = [
        ['photos', '照片'],
        ['settings', '设置'],
      ]
        .map(([id, label]) => button(`noop-${id}`, `${appTile(id, '', { day: 11 })}<span>${label}</span>`, 'ch-app pa-home-filler'))
        .join('');
      ui.page(
        'ch-home' + (canLock() ? ' ch-ready' : ''),
        '',
        renderCanonicalHomeMarkup({
          wallpaper: 'assets/backdrops/ch1_sunnyvale_balcony_dusk.jpg',
          bankAmount: '$4,820.00',
          bankSub: 'Employer Payroll · Final',
          bankAction: 'noop-widget-chase',
          noteTitle: '南下阿罕布拉随身备忘',
          notePreview: canLock() ? '已回 Danny 短信 · 可继续翻看应用或直接锁屏' : '退掉桑尼维尔后院房 · 60 天宽限期倒计时',
          dateLine: '2 月 11 日　星期三',
          noteAction: 'noop-widget-notes',
          gridHtml: milestoneTiles + fillerTiles,
          dockActionFor: (id) => (id === 'messages' ? 'messages' : `noop-dock-${id}`),
          day: 11,
        }),
        canLock() ? next('按侧边键锁屏 · 进入下一幕', 'lock') : '',
      );
      while (true) {
        const picked = await ui.input();
        if (picked === 'lock' && canLock()) {
          where = 'lock';
          break;
        }
        if (Object.hasOwn(APP_MILESTONES, picked)) {
          where = picked;
          break;
        }
        flashNativeCue(ui);
      }
      continue;
    } else if (where === 'messages') {
      const cue = !replied.has('Danny') ? 'Danny' : waiting()[0];
      const rows = INBOX_ORDER.map((who) => {
        const sent = replied.get(who);
        return inboxRow({
          who,
          id: who,
          preview: sent ? (threadAnswers(who, sent).at(-1) ?? sent.text) : history[who].at(-1),
          time: sent ? sent.time : historyTime[who],
          unread: sent ? 0 : 1,
          cue: who === cue && !canLock(),
        });
      }).join('');
      ui.page(
        'ch-paper ch-inbox',
        '信息',
        `${INBOX_SEARCH}<div class="ch-inbox-list" role="list">${rows}</div>`,
        canLock() ? exitFoot() : '',
        home + `<span class="ch-nav-right" aria-hidden="true">${uiIcon('compose')}</span>`,
      );
      while (true) {
        const picked = await ui.input();
        if (Object.hasOwn(history, picked)) {
          where = picked;
          break;
        }
        if (picked === 'home' || (picked === 'lock' && canLock())) {
          where = picked;
          break;
        }
        flashNativeCue(ui);
      }
      continue;
    } else if (Object.hasOwn(history, where)) {
      const who = where;
      const isSms = who === '老妈';
      const photo = isSms ? msgRow('老妈', button('photo', image(photos.mom), 'ch-chat-photo'), false, false) : '';
      const sent = replied.get(who);
      const leave = () => {
        if (canLock()) {
          return next('按侧边键锁屏 · 进入下一幕', 'lock') + button('home', '先回主屏幕继续看看', 'sl-next ch-foot-secondary');
        }
        return next('返回信息 · Danny 还在等你回', 'messages');
      };
      const showSentStamp = Boolean(sent && clockGapMinutes(historyTime[who], sent.time) >= 12);
      const chat =
        stamp(historyTime[who]) +
        '<div class="ch-chat ch-keep-end">' +
        photo +
        history[who].map((t) => bubble(t, false, who, false)).join('') +
        (sent
          ? (showSentStamp ? stamp(sent.time) : '') +
            bubble(sent.text, true, 'Justin', false) +
            (sent.midIn || []).map((t) => bubble(t, false, who, false)).join('') +
            (sent.secondText ? bubble(sent.secondText, true, 'Justin', false) : '') +
            threadAnswers(who, sent).map((t) => bubble(t, false, who, false)).join('')
          : '') +
        '</div>';
      const prompt =
        who === '阿杰'
          ? composer + AJIE_REPLIES.map(([id, , , label], i) => choice(id, label, i)).join('')
          : composer + next(MID_TURN[who].firstLabel, 'reply');
      ui.page(
        'ch-paper ch-imessage' + (isSms ? ' ch-sms' : ''),
        `${who} <span class="ch-nav-sub">${isSms ? '短信' : 'iMessage'}</span>`,
        chat,
        sent ? leave() : prompt,
        back('messages', '信息') + `<span class="ch-nav-right" aria-hidden="true">${uiIcon('video')}</span>`,
      );
      let id = await ui.input();
      while (!sent && id === 'messages') {
        // Trying to back out before replying highlights the reply button in composer!
        flashNativeCue(ui, '.ch-foot [data-screenlife-next], .ch-foot .sl-choice');
        id = await ui.input();
      }
      const pick = AJIE_REPLIES.find(([key]) => key === id);
      if (id === 'reply' || pick) {
        minute += 1;
        const text = pick ? pick[1] : MID_TURN[who].firstOut;
        const midIn = pick ? pick[2] : MID_TURN[who].midIn;
        const secondText = pick ? AJIE_SECOND_OUT : MID_TURN[who].secondOut;
        const secondBtnLabel = pick ? AJIE_SECOND_LABEL : MID_TURN[who].secondLabel;
        const slotPrefix = who === 'Danny' ? 'danny' : who === '老妈' ? 'mom' : 'ajie';
        const entry = { text, midIn, secondText, time: clock(), pick: pick?.[0] };
        ui.status(entry.time, 61);
        ui.controls(composer);
        if (MID_TURN[who]?.hesitate) {
          await typeDraft(ui, MID_TURN[who].hesitate, { ms: 58 });
          await ui.hold(620, 180);
          await eraseDraft(ui, { ms: 46 });
          await ui.beat(220);
        }
        const needStamp = clockGapMinutes(historyTime[who], entry.time) >= 12;
        await sendReply(ui, text, needStamp ? stamp(entry.time) : '', pick ? 62 : 68, false);
        record(who, 'out', text, entry.time, `${slotPrefix}-out-1`);
        await ui.beat(computeReadPauseMs(text, who, { capMs: 950 }));
        for (const [i, line] of midIn.entries()) {
          await incoming(ui, line, undefined, who, false, i);
          record(who, 'in', line, entry.time, `${slotPrefix}-mid-${i + 1}`);
          if (i + 1 < midIn.length) await ui.beat(computeBurstGapMs(line, i, who));
        }
        ui.controls(composer + next(secondBtnLabel, 'reply-2'));
        for (let step2 = await ui.input(); step2 !== 'reply-2'; step2 = await ui.input()) {
          flashNativeCue(ui, '.ch-foot [data-screenlife-next]');
        }
        minute += 1;
        entry.time = clock();
        ui.status(entry.time, 61);
        ui.controls(composer);
        await sendReply(ui, secondText, '', 64, false);
        record(who, 'out', secondText, entry.time, `${slotPrefix}-out-2`);
        await ui.beat(computeReadPauseMs(secondText, who, { capMs: 900 }));
        const replyList = threadAnswers(who, entry);
        for (const [i, line] of replyList.entries()) {
          await incoming(ui, line, undefined, who, false, i);
          record(who, 'in', line, entry.time, `${slotPrefix}-in-${i + 1}`);
          if (i + 1 < replyList.length) await ui.beat(computeBurstGapMs(line, i, who));
        }
        replied.set(who, entry);
        done.add(THREAD_MILESTONE[who]);
        // Stay on the live thread: swap only the footer, never rebuild the bubbles.
        ui.controls(leave());
        id = await ui.input();
      }
      where = id;
      continue;
    } else if (where === 'mail') {
      // 邮件 · canonical iOS 18 Mail (.pa-mail)
      const mailTabs = `<nav class="pa-mail-folders" aria-hidden="true"><button type="button" aria-pressed="true" disabled>收件箱</button><button type="button" aria-pressed="false" disabled>归档</button><button type="button" aria-pressed="false" disabled>废纸篓</button></nav>`;
      if (!done.has('mail')) {
        ui.page(
          'ch-paper pa-mail ch-job ch-mail',
          '收件箱',
          mailTabs +
            `<div class="ch-mail-list" role="list">${button(
              'hr-mail',
              `<span class="ch-mail-pick-head"><b>${HR_MAIL.from}</b><time>${HR_MAIL.time}</time></span>` +
                `<strong>${HR_MAIL.subject}</strong><span>${HR_MAIL.preview}</span>`,
              'pa-mail-row ch-mail-pick',
              'data-unread="true" role="listitem" data-screenlife-next',
            )}</div>`,
          '',
          home,
        );
        for (let id = await ui.input(); id !== 'hr-mail'; id = await ui.input()) {
          flashNativeCue(ui);
        }
      }
      done.add('mail');
      ui.page(
        'ch-paper pa-mail ch-mail-read',
        'People Ops',
        `<article class="pa-letter"><small>${HR_MAIL.from} · ${HR_MAIL.time} → Justin</small>` +
          `<h3>${HR_MAIL.subject}</h3><p>Justin，以下是你的离职补偿与医保延续安排：</p>` +
          `<dl class="ch-hr-terms">${HR_TERMS.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>` +
          '<p class="ch-mail-sign"><small>— People Operations · 此邮件由系统发送，请勿回复</small></p></article>',
        exitFoot('看完了，退回主屏幕'),
        home,
        { transition: 'push' },
      );
    } else if (where === 'photo') {
      ui.page(
        'ch-dark',
        '老妈 · 17:46',
        '<div class="ch-preview">' + image(photos.mom) + '</div>',
        next('关闭预览', '老妈'),
        '',
        { transition: 'zoom' },
      );
    } else if (where === 'slack') {
      ui.page(
        'ch-paper pa-work-page',
        'Slack',
        '<div class="ch-loading"><i></i>正在连接 corp-ads-infra…</div><div class="ch-skeleton"></div>',
      );
      await ui.beat(950);
      ui.sound?.play?.('ios_notif');
      done.add('slack');
      ui.page(
        'ch-paper pa-work-page',
        'Slack',
        '<article class="pa-work-card ch-dialog"><span class="pa-work-pill is-danger">SSO REVOKED</span><b># corp-ads-infra · 账号已停用</b><p>企业身份提供商 (Okta SSO) 已终止当前设备令牌（Session Revoked · 401）。</p></article>',
        exitFoot(),
        home,
        { transition: 'none' },
      );
      motion(ui.screen.querySelector('.pa-work-card'), [{ opacity: 0, transform: 'scale(1.06)' }, { opacity: 1, transform: 'scale(1)' }], {
        duration: 260,
        easing: EASE_OUT,
      });
    } else if (where === 'equity') {
      ui.page('ch-paper pa-work-page ch-equity', 'Shareworks', FACE_ID + '<p class="ch-center">Face ID 面容识别中…</p>');
      const unlocked = startFaceIdScan(ui);
      await ui.beat(850);
      await unlocked();
      ui.page(
        'ch-paper pa-work-page ch-equity',
        'Shareworks',
        `<article class="pa-work-card ch-broker-card"><header><span class="ch-ticker">CORP</span><small>Enterprise Holdings Inc. · Class A · NASDAQ</small></header>
        <small>Employee share plan · 已归属可用余额</small><strong>$0.00</strong></article>
        <article class="pa-work-card"><ol class="ch-vest-track" aria-label="RSU 归属时间轴"><li class="done"><b>授予 Grant</b><small>2024.03.15 · 4 年归属</small></li>
        <li class="done"><b>1 年 Cliff</b><small>2025.03.15</small></li><li class="cut"><b>雇佣终止</b><small>离下一批次只差 32 天</small></li>
        <li class="next"><b>下一批次</b><small>2026 年 3 月 15 日</small></li></ol></article>`,
        next('展开下月归属批次（3月15日）', 'batch'),
        home,
        { transition: 'fade' },
      );
      motion(ui.screen.querySelector('.ch-broker-card'), [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], {
        duration: 300,
        easing: EASE_OUT,
      });
    } else if (where === 'refresh') {
      await pullToRefresh(ui);
    } else if (where === 'batch') {
      const batch =
        '<article class="pa-work-card"><span class="pa-work-pill is-danger">FORFEITED</span><small>Shareworks · 03.15.2026</small><b>312 股未归属 RSU</b><div class="ch-progress"><i></i></div><p><s>归属进度 89%</s> · 因裁员生效日早于归属节点全额作废</p><p class="ch-forfeit">312 股未归属 RSU · 已作废<br>Forfeited upon termination</p><small>作废批次当前价值</small><strong>$0.00</strong></article>';
      done.add('equity');
      ui.page(
        'ch-paper pa-work-page ch-equity',
        '归属明细',
        batch + button('refresh', '↻ 下拉刷新', 'ch-quick'),
        next('差一个月全打水漂了……回主屏幕吧', 'home'),
        home,
      );
      const bar = ui.screen.querySelector('.ch-progress i');
      if (bar) bar.style.transformOrigin = '0 50%';
      motion(bar, [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: 640, easing: EASE_OUT });
      motion(
        ui.screen.querySelector('.ch-forfeit'),
        [
          { opacity: 0, transform: 'rotate(-2deg) scale(1.6)' },
          { opacity: 1, transform: 'rotate(-2deg) scale(0.96)', offset: 0.72 },
          { opacity: 1, transform: 'rotate(-2deg) scale(1)' },
        ],
        { duration: 420, delay: 560, easing: 'cubic-bezier(0.3, 0.9, 0.4, 1)', fill: 'backwards' },
      );
    } else if (where === 'calendar') {
      const seen = done.has('calendar');
      ui.page(
        'ch-paper pa-work-page ch-cal',
        '日历',
        `<article class="pa-work-card"><small class="ch-cal-month">2026 年 2 月 · 工作日历</small><b>星期三，11 日</b><p class="ch-cal-acct">justin.chen@ 公司账户 · 企业日历</p></article>` +
          (seen
            ? ''
            : `<ol class="ch-cal-list">${CAL_EVENTS.map(
                ([time, title, meta]) =>
                  `<li><time>${time}</time><span><b>${title}</b><small>${meta}</small><em class="ch-cal-note"></em></span></li>`,
              ).join('')}</ol>`) +
          `<article class="pa-work-card ch-cal-empty"${seen ? '' : ' hidden'}><b>今天没有剩余日程</b><p>公司日历账户已从此设备移除</p></article>`,
        '',
        home,
      );
      if (!seen) await wipeCalendar(ui);
      done.add('calendar');
      ui.controls(exitFoot());
    } else if (where === 'linkedin') {
      await playLinkedInSplash(ui, 420);
      ui.page(
        'ch-paper pa-work-page ch-li',
        'LinkedIn',
        `<section class="pa-work-card ch-li-card"><div class="ch-li-cover"></div><span class="ch-li-me"><b>J</b>${OTW_RING}</span>
          <h3>Justin Chen</h3><small>Software Engineer · Ads Infra · Sunnyvale, CA</small>
          <p class="ch-li-peers"><span class="ch-li-faces" aria-hidden="true"><i>M</i><i>K</i><i>S</i><i>A</i></span>Mark Lin、Kevin 等 4 位前同事在线</p></section>
          <article class="pa-work-card ch-otw-dialog"><span class="pa-work-pill is-blue">#OpenToWork</span><b>向招聘人员展示求职状态</b><p>开启后，所有 LinkedIn 用户都会看到头像上的绿色相框。</p><small>公开可见 · 包含同公司联系人</small></article>`,
        next('试试挂上 #OpenToWork 绿圈看看效果', 'otw-preview'),
        home,
      );
      let id = await ui.input();
      while (id !== 'otw-preview') {
        flashNativeCue(ui);
        id = await ui.input();
      }
      const me = ui.screen.querySelector('.ch-li-me');
      me?.classList.add('ch-otw-on');
      motion(me?.querySelector('.ch-otw-ring'), [{ opacity: 0, transform: 'scale(1.18) rotate(-40deg)' }, { opacity: 1, transform: 'none' }], {
        duration: 420,
        easing: EASE_SPRING,
      });
      ui.controls('');
      await ui.hold(650, 220);
      const peers = ui.screen.querySelector('.ch-li-peers');
      peers?.classList.add('ch-li-peers-lit');
      motion(peers, BUMP, { duration: 320, easing: EASE_SPRING });
      const dialog = ui.screen.querySelector('.ch-otw-dialog small');
      if (dialog) dialog.textContent = '此刻在线的 4 位前同事都会看到，包括 Mark Lin。';
      await ui.hold(900, 260);
      done.add('linkedin');
      ui.controls(
        next('算了，先摘掉绿圈返回主屏幕', 'otw-retract'),
      );
      id = await ui.input();
      while (id !== 'otw-retract') {
        flashNativeCue(ui);
        id = await ui.input();
      }
      me?.classList.remove('ch-otw-on');
      motion(me?.querySelector('.ch-otw-ring'), [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.86)' }], {
        duration: 260,
        easing: EASE_OUT,
      });
      await ui.beat(300);
      where = 'home';
      continue;
    } else {
      where = 'home';
      continue;
    }
    where = await ui.input();
  }
}
function threadAnswers(who) {
  if (who !== '阿杰') return answers[who] ?? [];
  return AJIE_TAIL;
}

// ===========================================================================
// S5 · I-5 南下 · CarPlay
// ===========================================================================
const routeMap = (
  miles,
  offset,
) => `<div class="ch-map"><svg viewBox="0 0 320 165" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Sunnyvale 至 Alhambra 的 I-5 南向路线">
  <rect width="320" height="165" fill="#263743"/><path fill="#38483e" d="M0 0h87l27 24 4 18 24 21 4 17 24 20 8 22 33 23 31 20H121L76 127 61 86 20 50Z"/>
  <path fill="#435445" d="m133 0 16 31 30 24 1 15 34 24 15 34 66 37h25V0Z"/>
  <g fill="none" stroke="#637069" stroke-width="2"><path d="m48 0 15 37 42 41 28 48 67 39"/><path d="m115 0 45 46 41 23 63 70"/><path d="m53 46 93-19 61-27"/><path d="m104 115 53-20 49-25 58 1"/><path d="m146 164 23-47 106-7"/></g>
  <path d="M63 39 90 48 126 43 143 51 160 77 174 92 187 122 231 144" fill="none" stroke="#162d4d" stroke-width="9" stroke-linejoin="round"/>
  <path d="M63 39 90 48 126 43 143 51 160 77 174 92 187 122 231 144" fill="none" stroke="#6caaff" stroke-width="5" stroke-linejoin="round"/>
  <g fill="#fff" font-size="11" font-family="system-ui"><circle cx="63" cy="39" r="4"/><text x="31" y="29">Sunnyvale</text><circle cx="231" cy="144" r="4"/><text x="239" y="148">Alhambra</text></g>
  <path class="ch-car-arrow" transform="translate(${offset[0]},${offset[1]})" d="m157 67 12 15-10-3-6 5z" fill="white" stroke="#4599ff" stroke-width="2"/></svg><b>↗　I-5 South <small class="ch-map-miles">剩余 ${miles} mi</small></b></div>`;
const carDock = (active) =>
  `<aside class="ch-car-dock" aria-label="CarPlay Dock">${[
    ['nav', '地图'],
    ['music', '音乐'],
    ['phone', '电话'],
    ['grid', 'App 资源库'],
  ]
    .map(([k, label]) => `<i class="ch-dock-${k}${k === active ? ' on' : ''}" title="${label}">${sym(k, 14)}</i>`)
    .join('')}</aside>`;
const roadstats = (miles) => `<span>预计 16:35 抵达阿罕布拉</span>${miles < 312 ? '<span>Coalinga / Harris Ranch</span>' : ''}`;
const carBanner = (mark, from, text) =>
  `<article class="ch-notice ch-car-banner"><span class="ch-car-banner-icon">${paAppTile(mark, '', { day: 12 })}</span><div><small>${from}</small><p>${text}</p></div></article>`;
const VOICE_BARS = [6, 12, 17, 10, 19, 13, 8, 15, 7];
const voiceWave = `<svg class="ch-voice-wave" viewBox="0 0 54 20" width="54" height="20" style="margin-left:auto;align-self:center" aria-hidden="true">${VOICE_BARS.map(
  (h, i) =>
    `<rect x="${i * 6 + 1}" y="${(20 - h) / 2}" width="3.2" height="${h}" rx="1.6" fill="#7fe0a8" style="transform-box:fill-box;transform-origin:center"/>`,
).join('')}</svg>`;

function animateVoiceWave(ui) {
  const bars = [...ui.screen.querySelectorAll('.ch-voice-wave rect')];
  bars.forEach((bar, i) =>
    motion(bar, [{ transform: 'scaleY(0.3)' }, { transform: 'scaleY(1)' }], {
      duration: 340 + ((i * 73) % 260),
      delay: -i * 90,
      iterations: Infinity,
      direction: 'alternate',
      easing: 'ease-in-out',
    }),
  );
}

async function carPlay(ui) {
  ui.onSceneShift?.('ch1_i5_central_valley', 'la');
  let car = null;
  const setTrack = (track, quiet) => {
    const player = ui.screen.querySelector('.ch-player');
    if (!player) return;
    player.classList.toggle('quiet', quiet);
    const title = player.querySelector('b');
    if (title && title.textContent !== track) {
      title.textContent = track;
      motion(player, [{ opacity: 0.15, transform: 'translateX(16px) scale(0.97)' }, { opacity: 1, transform: 'none' }], {
        duration: 340,
        easing: EASE_OUT,
      });
    }
  };
  // First call paints CarPlay once; later calls only move the car, swap the track and
  // drop the new banner, so the map never flashes.
  const drive = (time, miles, offset, track, extra, controls, quiet = false) => {
    ui.status(time, 82);
    if (!car || !ui.screen.querySelector('.ch-car-stack')) {
      ui.page(
        'ch-car',
        'CarPlay',
        `<div class="ch-car-stack">${carDock('music')}
      <div class="ch-car-map-slot">${routeMap(miles, offset)}</div><section class="ch-player${quiet ? ' quiet' : ''}"><small>正在播放</small><div class="ch-wave">▂▅▃▇▅▂▆</div><b>${track}</b></section></div>
      <div class="ch-roadstats">${roadstats(miles)}</div><div class="ch-car-extra">${extra}</div>`,
        controls,
      );
    } else {
      const arrow = ui.screen.querySelector('.ch-car-arrow');
      arrow?.setAttribute('transform', `translate(${offset[0]},${offset[1]})`);
      motion(
        arrow,
        [
          { transform: `translate(${car.offset[0]}px, ${car.offset[1]}px)` },
          { transform: `translate(${offset[0]}px, ${offset[1]}px)` },
        ],
        { duration: 1100, easing: 'cubic-bezier(0.45, 0, 0.2, 1)' },
      );
      const left = ui.screen.querySelector('.ch-map-miles');
      if (left && miles !== car.miles) {
        left.textContent = `剩余 ${miles} mi`;
        motion(left, [{ opacity: 0.3 }, { opacity: 1 }], { duration: 400 });
      }
      const stats = ui.screen.querySelector('.ch-roadstats');
      if (stats) stats.innerHTML = roadstats(miles);
      setTrack(track, quiet);
      const slot = ui.screen.querySelector('.ch-car-extra');
      if (slot && extra !== car.extra) {
        slot.innerHTML = extra;
        [...slot.children].forEach((el, i) =>
          motion(el, DROP_IN, { duration: 360, delay: i * 140, easing: EASE_OUT, fill: 'backwards' }),
        );
      }
      ui.controls(controls);
    }
    car = { miles, offset, extra };
    const ring = ui.screen.querySelector('.ch-ring span');
    motion(ring, [{ boxShadow: '0 0 0 0 #63bf7699' }, { boxShadow: '0 0 0 16px #63bf7600' }], {
      duration: 1400,
      iterations: Infinity,
      easing: 'ease-out',
    });
  };
  const radio = 'I-5 Road Instrumental';
  drive(
    '13:20',
    312,
    [-54, -30],
    'Silicon Valley Weekly · Big Tech 6% Cuts…',
    '',
    next('大清早不想听裁员新闻，换个音乐台吧'),
  );
  await ui.input();
  ui.sound?.play?.('ios_tap');
  ui.controls('');
  setTrack(radio, false);
  ui.music?.playDirectorCue?.('bgm_102_i5_south_swell', { fadeSec: 0.55 });
  await ui.beat(700);
  const key = '过养牛场没，冰箱给你塞了半打冰啤';
  drive('13:48', 238, [-17, -20], radio, carBanner('messages', '信息 · Danny · 13:48', key), next('快过养牛场了，继续往南开吧', 'advance-beat'));
  ui.sound?.play?.('ios_notif');
  ui.recordChat?.('Danny', { dir: 'in', text: key, time: '13:48' }, 'carplay-key');
  for (let cid = await ui.input(); cid !== 'advance-beat'; cid = await ui.input()) {
    flashNativeCue(ui, '.ch-foot [data-screenlife-next]');
  }
  drive(
    '14:02',
    196,
    [19, 29],
    radio,
    `<div class="ch-ring">${contactAvatar('老妈')}<h2>老妈 · 手机语音来电</h2><p>iPhone Cellular Audio · 来电…</p></div>`,
    choice('answer', '按下方向盘免提接吧，省得妈多想', 0) + choice('miss', '前面大货车正并线呢，先别接了吧', 1),
    true,
  );
  ui.sound?.play?.('ios_ring');
  if ((await ui.input()) === 'miss') {
    ui.controls('');
    await ui.beat(1300);
    await ui.beat(1300);
    const line = '在开车还是上班呢？有空回妈一句';
    drive(
      '14:05',
      196,
      [19, 29],
      radio,
      carBanner('phone', '未接来电 · 老妈 · 手机', '14:02') + carBanner('messages', '信息 · 老妈 · 14:05', line),
      next('专心看路，先往南开吧'),
    );
    ui.sound?.play?.('ios_notif');
    ui.recordChat?.('老妈', { dir: 'in', text: line, time: '14:05' }, 'carplay-missed');
    ui.onEffect?.({ parentsKnowLayoff: false });
    await ui.input();
    return;
  }
  ui.music?.setVoiceDuck?.(true, 0.38);
  const speakCallBeat = async (clipId, speaker, text, fallbackMs = 2200) => {
    ui.voiceover?.stop?.('facetime');
    const p = ui.voiceover?.speak?.({ clipId, speaker, text, category: 'facetime' });
    await ui.voiceBeat(p, { fallbackMs, breathMs: 220, category: 'facetime' });
  };
  try {
    ui.page(
      'ch-car',
      '车载免提',
      `<div class="ch-roadcall">${contactAvatar('老妈')}<div><b>老妈 · 手机</b><small><span class="ch-duration">00:01</span> · iPhone Cellular Audio</small></div>${voiceWave}</div>` +
        stamp('14:02') +
        '<div class="ch-chat"></div>',
      '',
      '',
      { transition: 'zoom' },
    );
    animateVoiceWave(ui);
    const caption = (line, out = false, who = out ? 'Justin' : '老妈') => bubbleIn(ui.append(bubble(line, out, who), '.ch-chat'), out);
    const timer = ui.screen.querySelector('.ch-duration');
    caption('喂，小廷？没在开会吧？');
    await speakCallBeat('ch1_car_mom_1', 'Mom', '喂，儿子？这会儿没在开会吧？妈刚跟张姨把广味香肠灌上了——', 2200);
    timer.textContent = '00:06';
    caption('你爸上礼拜把跟了八年的老刘辞了，说自己开车省心。');
    caption('这阵子总半夜抱个枕头去书房睡，说建材厂调账呢。');
    await speakCallBeat('ch1_car_mom_2', 'Mom', '你爸也是怪，上礼拜突然把跟了八年的司机老刘辞了，这两周总半夜抱个枕头锁在书房里，问他就说厂里年底调账呢。', 2900);
    timer.textContent = '00:14';
    caption('对了，这两天老刷到硅谷裁员，你们组没事吧？');
    ui.voiceover?.stop?.('facetime');
    ui.voiceover?.speak?.({ clipId: 'ch1_car_mom_3', speaker: 'Mom', text: '对了，我刷手机老看见说美国硅谷大裁员，你们组稳当吧？', category: 'facetime' });
    const truth = '妈，昨天刚换环境离职了，正开车去LA找Danny住阵子，手头有存款不用打钱';
    const hide = '没事妈，休几天年假开车去LA找Danny透透气';
    ui.controls(choice('truth', truth, 0) + choice('hide', hide, 1));
    const told = (await ui.input()) === 'truth';
    ui.controls('');
    caption(told ? truth : hide, true);
    ui.onEffect?.(told ? { family: 1, parentsKnowLayoff: true } : { ego: 2, parentsKnowLayoff: false });
    await speakCallBeat(
      told ? 'ch1_car_hero_truth' : 'ch1_car_hero_hide',
      'Justin',
      told
        ? "Mom... honestly, our team got cut yesterday. I'm driving down to L.A. to stay at Danny's place for a bit—I've got plenty saved, don't wire anything."
        : 'Totally safe, Mom. Just took a couple days off to drive down to Southern California.',
      told ? 2600 : 2100,
    );
    if (told) {
      caption('什么时候的事啊？先把车开稳，千万别饿着自己，妈先不跟你爸提。');
      await speakCallBeat('ch1_car_mom_truth', 'Mom', '什么时候的事啊？你先把车开稳，到了洛杉矶好好吃饭，妈先不跟你爸念叨，省得他又摆臭脸。', 2500);
    } else {
      caption('那就好，专心看路，到了给妈发个信儿。');
      ui.voiceover?.stop?.('facetime');
      ui.voiceover?.speak?.({ clipId: 'ch1_car_mom_hide', speaker: 'Mom', text: '那就好。到了给妈发个消息啊，少喝冰美式，胃受不了。', category: 'facetime' });
    }
    ui.status('14:05', 82);
    ui.controls(next(told ? '行了，专心看路吧，挂了电话继续往南开' : '挂了电话，专心看路往南开吧'));
    await ui.input();
    ui.voiceover?.stop?.('facetime');
  } finally {
    ui.music?.setVoiceDuck?.(false);
  }
}

// ===========================================================================
// S6 · 阿罕布拉 · 六十天倒计时：海投 → 拒信逐封砸下 → Workday 全灭 → 面试邀请
// ===========================================================================
const REJECTIONS = [
  {
    day: 7,
    date: '2月18日',
    time: '09:14',
    gap: 960,
    from: 'Stripe Infrastructure Recruiting',
    subject: 'Update on your Backend Distributed Systems application — Unable to sponsor H-1B transfer',
    preview: 'Hi Justin, thank you for your interest in Stripe. After review, we are unable to support an H-1B transfer for this role, so we won’t be moving forward…',
  },
  {
    day: 11,
    date: '2月22日',
    time: '09:08',
    gap: 1020,
    from: 'Databricks Talent',
    subject: 'Unfortunately, we cannot sponsor visas for this role at this time…',
    preview: 'Hi Justin, thanks for taking the time to apply. The team can only consider candidates with permanent work authorization for this opening.',
  },
  {
    day: 16,
    date: '2月27日',
    time: '14:02',
    gap: 900,
    from: 'Cloudflare Platform Eng',
    subject: 'Hiring freeze update · We have placed this position on hold.',
    preview: 'Due to a change in headcount planning, this requisition has been paused indefinitely. We’ll keep your profile on file for future openings.',
  },
  {
    day: 20,
    date: '3月3日',
    time: '11:27',
    gap: 980,
    from: 'Scale AI Recruiting',
    subject: 'Thank you for applying · Moving forward with candidates not requiring sponsorship',
    preview: 'We were impressed by your infrastructure background, but we are moving forward with candidates who do not require visa sponsorship now or in the future.',
  },
  {
    day: 24,
    date: '3月7日',
    time: '16:42',
    gap: 1150,
    from: 'Snowflake Talent Acquisition',
    subject: 'Application status update: Not selected after initial screen',
    preview: 'Dear {{CANDIDATE_FIRST_NAME}}, after careful consideration of your background, we have decided not to move forward at this time…',
  },
];
const INVITE = {
  invite: true,
  from: 'Arroyo AI Recruiting',
  tint: '#1d6b5f',
  time: '17:12',
  subject: 'Technical Video Interview Invitation — Tomorrow 14:00 PT',
  preview: 'Hi Justin, Ryan K. from our infrastructure team would like to meet you over FaceTime for a 45-minute live coding session.',
};
const APPLICATIONS = [
  ['Distributed Infra', 'R-24117 · 2/15 投递'],
  ['Storage Platform', 'R-23980 · 2/16 投递'],
  ['Core RPC Runtime', 'R-25102 · 2/21 投递'],
  ['Traffic Engineering', 'R-24466 · 2/24 投递'],
];
const graceDay = (n) => `H-1B Grace Period · 第 ${n} 天 / 60（剩余 ${60 - n} 天）`;
const urgency = (n) => Math.min(1, Math.max(0, (n - 4) / 32)).toFixed(2);
const dayPill = (n, extra = '') =>
  `<span class="ch-day" data-day="${n}" style="--ch-urgency:${urgency(n)}${extra}">${graceDay(n)}</span>`;
// Apple Mail row: unread dot · sender + time · subject · two-line preview (no avatar column).
const mailCard = (m, { fresh = true, stamp: label = m.time } = {}) => {
  const style = [m.invite ? 'background:#eef5ff;margin:0;border-radius:0' : '', fresh ? '' : 'animation:none'].filter(Boolean).join(';');
  return (
    `<article class="ch-notice ch-mail-card ch-unread${m.invite ? ' ch-invite' : ''}" role="listitem"${style ? ` style="${style}"` : ''}>` +
    `<span class="ch-unread-dot" aria-hidden="true"></span><header><b>${m.from}</b>${m.invite ? '<em class="ch-invite-chip">面试邀请</em>' : ''}` +
    `<time${m.date ? ` data-date="${m.date}"` : ''}>${label}</time></header>` +
    `<div class="ch-mail-subject">${m.subject}</div><span class="ch-mail-preview">${m.preview}</span></article>`
  );
};
const mailToast = (m, extra = '') =>
  `<div class="ch-mail-toast${extra}" role="status"><span class="ch-mail-toast-icon">${paAppTile('mail', '', { day: 15 })}</span>` +
  `<div class="ch-mail-toast-text"><header><span>邮件</span><time>现在</time></header><strong>${m.from}</strong><span>${m.subject}</span></div></div>`;
// The banner docks in the nav bar so it drops over the title + search field like a real
// iOS banner, never over the countdown pill or the card that is landing.
const TOAST_SLOT =
  '<div class="ch-mail-toast-slot" aria-live="polite" style="position:absolute;top:4px;left:8px;right:8px;z-index:6;text-align:left"></div>';
const inboxPage = (n, count, list = '') =>
  `<div class="ch-mail-search" aria-hidden="true">${sym('search', 13)}<span>搜索</span></div>` +
  `<div class="ch-mail-meta">${dayPill(n, ';margin:0')}<span class="ch-mail-count" style="margin:0">${count} 封拒信</span></div>` +
  `<div class="ch-mail-list" role="list">${list}</div>`;

function dropToast(ui, html) {
  const slot = ui.screen.querySelector('.ch-mail-toast-slot');
  if (!slot) return null;
  slot.innerHTML = html;
  const toast = slot.firstElementChild;
  motion(
    toast,
    [
      { opacity: 0, transform: 'translateY(-110%) scale(0.96)' },
      { opacity: 1, transform: 'translateY(4%) scale(1.01)', offset: 0.7 },
      { opacity: 1, transform: 'none' },
    ],
    { duration: 420, easing: EASE_OUT },
  );
  return toast;
}

async function dismissToast(ui) {
  const toast = ui.screen.querySelector('.ch-mail-toast');
  if (!toast) return;
  motion(toast, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-70%) scale(0.97)' }], {
    duration: 220,
    easing: 'cubic-bezier(0.4, 0, 1, 1)',
    fill: 'forwards',
  });
  await ui.beat(220);
  toast.remove();
}

// One mail lands: chime, banner, clock/day/count tick in place, and only the new card is inserted.
function landMail(ui, m, count, { invite = false } = {}) {
  ui.sound?.play?.('ios_notif');
  if (!invite) ui.status(m.time, 64 - m.day);
  const pill = ui.screen.querySelector('.ch-day');
  if (pill && m.day) {
    pill.textContent = graceDay(m.day);
    pill.dataset.day = String(m.day);
    pill.style.setProperty('--ch-urgency', urgency(m.day));
    motion(pill, BUMP, { duration: 280, easing: EASE_SPRING });
  }
  const counter = ui.screen.querySelector('.ch-mail-count');
  if (counter && !invite) {
    counter.textContent = `${count} 封拒信`;
    motion(counter, BUMP, { duration: 300, easing: EASE_SPRING });
  }
  dropToast(ui, mailToast(m, invite ? ' ch-toast-invite' : ''));
  const list = ui.screen.querySelector('.ch-mail-list');
  if (!list) return null;
  // Older rows age from "09:14" to "2月18日" the way Mail relabels yesterday's mail.
  for (const t of list.querySelectorAll('time[data-date]')) t.textContent = t.dataset.date;
  const card = ui.flip(list.children, () => ui.prepend(mailCard(m), '.ch-mail-list'));
  motion(card, DROP_IN, { duration: 340, easing: EASE_OUT });
  // Unread wash on plain rows only; the invite keeps its solid blue card and pulses instead.
  if (!invite) motion(card, [{ backgroundColor: '#1f7cf224' }, { backgroundColor: '#1f7cf200' }], { duration: 900, easing: 'ease-out' });
  return card;
}

async function jobHunt(ui) {
  ui.onSceneShift?.('ch1_alhambra_day_skyline', 'la');
  await launchLinkedInFromHome(ui, {
    clock: '10:15',
    power: 86,
    dateLine: '2 月 15 日　星期日 · 宽限期第 4 天',
    noteTitle: 'H-1B 宽限期第 4 天 / 60',
    notePreview: '每日海投分布式基础架构岗（需雇主签证担保）',
    badges: { mail: '9+' },
    cal: { day: 15, weekday: '星期日' },
    ctaLabel: '点开「领英」查看职位',
  });
  const page = (n, time, power, title, body, controls = '', opts) => {
    ui.status(time, power);
    ui.page('ch-paper pa-work-page ch-job', title, dayPill(n) + body, controls, '', opts);
  };
  const job = (role, company, loc, meta, logo, tint) =>
    `<article class="ch-jobrow"><span class="ch-company" style="background:${tint}">${logo}</span><div><h3>${role}</h3><small>${company} · ${loc}</small><small class="ch-job-meta">${meta}</small></div></article>`;
  page(
    4,
    '10:15',
    86,
    'LinkedIn Jobs',
    job('Distributed Infra Engineer', 'Stripe', 'San Francisco · Hybrid · Easy Apply', '$210K – $265K/yr · 2 天前 · 47 位申请者', 'S', '#635bff') +
      job('Senior Storage Engineer', 'Databricks', 'Mountain View · On-site', '$198K – $251K/yr · 1 周前 · 200+ 位申请者', 'D', '#e8432f'),
    next('点开 Distributed Infra Engineer · Easy Apply'),
  );
  await ui.input();
  const form =
    '<div class="ch-form"><small>已附简历</small><p>Justin_Chen_Infra_2026.pdf</p><hr><small>Employment eligibility · 必填</small><h3>Will you now or in the future require visa sponsorship (H-1B)?</h3>' +
    '<p class="ch-radio"><span class="ch-radio-opt" data-opt="yes">○ Yes</span>　　<span class="ch-radio-opt" data-opt="no">○ No</span></p></div>';
  page(4, '10:15', 86, 'Easy Apply', form, next('勾选「Yes · 需要 H-1B 签证担保」并提交申请'), { transition: 'sheet' });
  await ui.input();
  ui.sound?.play?.('ios_tap');
  const yes = ui.screen.querySelector('.ch-radio-opt[data-opt="yes"]');
  if (yes) {
    yes.textContent = '◉ Yes';
    yes.classList.add('on');
    motion(yes, BUMP, { duration: 260, easing: EASE_SPRING });
  }
  ui.controls(`<div class="ch-loading"><i></i>Submitting…</div>`);
  await ui.beat(900);
  ui.sound?.play?.('ios_send');
  ui.controls('<strong class="ch-sent">✓ Application Sent (#19)</strong>');
  motion(ui.screen.querySelector('.ch-sent'), [{ transform: 'scale(0.86)', opacity: 0.3 }, { transform: 'scale(1)', opacity: 1 }], {
    duration: 300,
    easing: EASE_SPRING,
  });
  await ui.beat(950);
  ui.music?.setCueStemStage?.(1);

  // ---- Inbox: rendered ONCE; every mail after this is an in-place insert. ----
  ui.page('ch-paper ch-job ch-mail', '收件箱', inboxPage(4, 0), '', TOAST_SLOT, { transition: 'open' });
  await ui.hold(560, 240);
  for (const [i, m] of REJECTIONS.entries()) {
    landMail(ui, m, i + 1);
    await ui.hold(m.gap, 320);
  }
  await dismissToast(ui);
  ui.music?.setCueStemStage?.(2);

  page(
    24,
    '16:42',
    40,
    'Workday',
    '<div class="ch-wd-head"><h2>My Applications</h2><small>共投递 94 家</small></div><div class="ch-workday" role="list">' +
      APPLICATIONS.map(
        ([role, req]) =>
          `<p class="ch-wd-row" role="listitem"><span class="ch-wd-role"><strong>${role}</strong><small>${req}</small></span><b class="ch-status-pill">In Review</b></p>`,
      ).join('') +
      '</div>',
    '',
    { transition: 'open' },
  );
  for (const pill of ui.screen.querySelectorAll('.ch-workday .ch-status-pill')) {
    await ui.hold(520, 200);
    ui.sfx('ios_tap', 60);
    pill.textContent = 'Not Selected · 已淘汰';
    pill.className = 'ch-status-pill ch-rejected';
    const row = pill.closest('.ch-wd-row');
    row?.classList.add('ch-row-rejected');
    motion(
      row,
      [
        { transform: 'translateX(0)' },
        { transform: 'translateX(-4px)' },
        { transform: 'translateX(3px)' },
        { transform: 'translateX(-2px)' },
        { transform: 'translateX(0)' },
      ],
      { duration: 320, easing: 'ease-out' },
    );
    motion(pill, [{ transform: 'scale(0.84)', opacity: 0.35 }, { transform: 'scale(1)', opacity: 1 }], {
      duration: 260,
      easing: EASE_SPRING,
    });
  }
  ui.controls(next('往下翻收件箱'));
  await ui.input();
  ui.music?.setCueStemStage?.(3);
  ui.onSceneShift?.('ch1_alhambra_sunset_skyline', 'la');
  ui.status('17:12', 29);
  // The pile is already read history now: render it still, then drop only the lifeline on top.
  const pile = [...REJECTIONS].reverse().map((m) => mailCard(m, { fresh: false, stamp: m.date })).join('');
  ui.page('ch-paper ch-job ch-mail', '收件箱', inboxPage(26, REJECTIONS.length, pile), '', TOAST_SLOT, { transition: 'pop' });
  await ui.hold(420, 200);
  const invite = landMail(ui, INVITE, REJECTIONS.length, { invite: true });
  // Inset glow: .ch-mail-list clips outer shadows.
  motion(invite, [{ boxShadow: 'inset 0 0 0 0 #5ea2ff00' }, { boxShadow: 'inset 0 0 0 3px #5ea2ffaa' }, { boxShadow: 'inset 0 0 0 0 #5ea2ff00' }], {
    duration: 1300,
    iterations: 2,
    easing: 'ease-in-out',
  });
  await ui.beat(380);
  ui.controls(next('点开面试邀请'));
  await ui.input();
  page(
    26,
    '17:12',
    29,
    'Arroyo AI Recruiting',
    `<article class="ch-notice ch-mail-open"><span class="ch-mail-avatar" style="background:${INVITE.tint}">A</span><div><b>Arroyo AI Recruiting</b><small>to me ▾</small></div><time>17:12</time></article>` +
      '<h2>Technical Video Interview Invitation</h2><p>Hi Justin,</p><p>We’d like to invite you to a technical video interview with Ryan K. from our infrastructure team.</p><div class="ch-rule"></div><b>明天　14:00–14:45 PT</b><p>FaceTime · Live coding</p>',
    next('接受邀请并加入明天 14:00 日历'),
    { transition: 'push' },
  );
  await ui.input();
  ui.sound?.play?.('ios_tap');
  ui.controls('<strong class="ch-sent">✓ 已加入日历 · 3 月 10 日 周二 14:00</strong>');
  await ui.beat(650);
}

// ===========================================================================
// S7 · 第 27 天 FaceTime 技术面试 → Gmail 拒信 → 第 31 天挂靠初创短信
// ===========================================================================
function videoStream(ui, incoming = false) {
  const wrap = ui.screen.querySelector('.ch-video');
  const cams = [...wrap.querySelectorAll('canvas')].map((canvas) => [canvas, canvas.getContext('2d')]);
  const duration = wrap.querySelector('.ch-duration');
  let frame,
    last = -Infinity,
    started = performance.now(),
    base = 2,
    ceiling = 28,
    rate = 1;
  let scrutinizing = false,
    speaking = true;
  let minute = -1;
  function syncMinute(secs) {
    const current = Math.floor(secs / 60);
    if (duration && minute !== current) {
      minute = current;
      ui.status('14:' + String(current).padStart(2, '0'), 56);
    }
  }
  function tick(ms) {
    if (!wrap.isConnected) return;
    if (!ui.screen.ownerDocument.hidden && ms - last >= 66) {
      last = ms;
      const secs = Math.min(ceiling, base + Math.floor(((ms - started) * rate) / 1000));
      syncMinute(secs);
      if (duration)
        duration.textContent =
          String(Math.floor(secs / 60)).padStart(2, '0') + ':' + String(secs % 60).padStart(2, '0');
      for (const [canvas, ctx] of cams) {
        const w = Math.max(2, canvas.clientWidth),
          h = Math.max(2, canvas.clientHeight);
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
        }
        const self = incoming || canvas.classList.contains('ch-pip');
        (self ? renderFaceTimeSelf : renderFaceTimeRemote)(ctx, w, h, ms / 1000, {
          preset: 'interviewer_ryan',
          selfPreset: 'alhambra_sofa',
          speaking: !self && speaking,
          mood: scrutinizing ? 'worried' : 'neutral',
          blur: incoming,
        });
      }
    }
    frame = raf(tick);
  }
  tick(started);
  ui.cleanupPage(() => {
    caf(frame);
    pauseFaceTimeRenderer();
  });
  return {
    time(from, to = from, speed = 1) {
      syncMinute(from);
      base = from;
      ceiling = to;
      rate = speed;
      started = performance.now();
      duration.textContent =
        String(Math.floor(from / 60)).padStart(2, '0') + ':' + String(from % 60).padStart(2, '0');
    },
    examine() {
      scrutinizing = true;
      speaking = false;
      wrap.classList.add('ch-examine');
    },
    talk() {
      speaking = true;
    },
  };
}

async function interview(ui) {
  ui.onSceneShift?.('ch1_alhambra_day_skyline', 'la');
  ui.status('13:59', 57);
  ui.page(
    'ch-call ch-incoming',
    '',
    '<div class="ch-video ch-self-preview"><canvas aria-label="模糊的前置摄像头"></canvas><div><small>FaceTime 视频</small><h2>Arroyo AI · Ryan K.</h2><p>邀请你进行视频通话</p></div></div>',
    next('接听视频面试'),
  );
  videoStream(ui, true);
  ui.sound?.play?.('ios_ring');
  await ui.input();
  ui.status('14:00', 56);
  const video =
    '<div class="ch-video"><canvas aria-label="面试官 Ryan 的摄像头"></canvas><canvas class="ch-pip" aria-label="Justin 的自拍画面"></canvas><b>FaceTime · Ryan　<span class="ch-duration"></span></b></div>';
  ui.page(
    'ch-call ch-live',
    '',
    stamp('第 27 天 · 14:00') +
      '<div class="ch-transcript"><small>[连接成功 · 录音与共享代码板已开启]</small></div>',
  );
  ui.screen.insertAdjacentHTML('afterbegin', video);
  motion(ui.screen.querySelector('.ch-video'), [{ opacity: 0, transform: 'scale(1.04)' }, { opacity: 1, transform: 'none' }], {
    duration: 320,
    easing: EASE_OUT,
  });
  const stream = videoStream(ui);
  const say = (speaker, line) =>
    motion(
      ui.append('<article class="ch-said"><small>' + speaker + '</small><p>' + line + '</p></article>', '.ch-transcript'),
      [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }],
      { duration: 260, easing: EASE_OUT },
    );
  const speakFt = (clipId, speaker, text) => {
    ui.voiceover?.stop?.('facetime');
    return ui.voiceover?.speak?.({ clipId, speaker, text, category: 'facetime' });
  };
  const speakFtBeat = async (clipId, speaker, text, fallbackMs = 2300) => {
    const p = speakFt(clipId, speaker, text);
    await ui.voiceBeat(p, { fallbackMs, breathMs: 220, category: 'facetime' });
  };
  await ui.beat(1200);
  say('Ryan', 'Justin 是吧？我两点半还有个架构评审，咱们不废话直接写题。');
  await speakFtBeat('ch1_ft_ryan_1', 'Ryan', "Justin, right? Look, I've got an architecture review at two-thirty, so let's skip the small talk and jump straight into the code.", 2400);
  stream.time(28, 35);
  const pad = ui.append(
    '<section class="ch-pad"><header class="ch-ide-tabs"><span class="ch-ide-tab on">limiter.ts</span><span class="ch-ide-tab">limiter.test.ts</span><small>共享代码板 · limiter.ts</small></header>' +
      '<pre><code>export class SlidingWindowLimiter {</code></pre><b class="ch-tests">0 / 14 Tests</b></section>',
    '.ch-transcript',
  );
  motion(pad, [{ opacity: 0, transform: 'translateY(14px) scale(0.98)' }, { opacity: 1, transform: 'none' }], {
    duration: 320,
    easing: EASE_OUT,
  });
  say('Ryan', '实现一个支持突发权重的分布式滑动窗口限流器，写完跑通底下 14 个并发单测。');
  speakFt('ch1_ft_ryan_2', 'Ryan', 'Build a distributed sliding-window rate limiter with burst weights, and get all fourteen concurrency tests green at the bottom.');
  ui.controls(next('点击代码板，开始敲核心算法'));
  await ui.input();
  ui.voiceover?.stop?.('facetime');
  ui.controls('');
  const code = ui.screen.querySelector('.ch-pad code');
  const lines = [
    '  admit(key, weight, now) {',
    '    return store.atomic(key, state => {',
    '      const sec = Math.max(state.sec, Math.floor(now / 1000));',
    '      const ring = state.buckets;',
    '      const i = sec % ring.length;',
    '      if (ring[i].sec !== sec) ring[i] = { sec, used: 0 };',
    '      const used = ring.reduce((n,b) => n + (b.sec > sec - ring.length ? b.used : 0), 0);',
  ];
  async function type(line) {
    ui.sfx('ios_type', 60);
    code.textContent += '\n' + line;
    ui.screen.querySelector('.ch-pad pre').scrollTop = code.scrollHeight;
    ui.scrollEnd();
    await ui.beat(320);
  }
  stream.time(35, 72, 90);
  for (const [i, line] of lines.entries()) {
    if (i === 1) stream.time(72, 225, 165);
    if (i === 4) stream.time(225, 340, 140);
    await type(line);
  }
  stream.time(340, 345);
  ui.controls(next('补齐边界时钟漂移锁，运行 14 个单测'));
  await ui.input();
  ui.controls('');
  stream.time(345, 618, 145);
  for (const line of [
    '      state.sec = sec; if (used + weight > LIMIT) return false;',
    '      ring[i].used += weight; return true;',
    '    }); } }',
  ])
    await type(line);
  const suite = ui.screen.querySelector('.ch-tests');
  for (const [i, line] of [
    'Running unit suite (4 / 14)… ✓ window_rollover PASS',
    'Running unit suite (9 / 14)… ✓ burst_concurrency PASS',
    '✓ ALL 14 / 14 TESTS PASSED in 18ms',
  ].entries()) {
    suite.textContent = line;
    stream.time([575, 618, 650][i], [618, 650, 650][i], 65);
    if (i === 2) {
      suite.classList.add('ch-all-pass');
      motion(suite, BUMP, { duration: 320, easing: EASE_SPRING });
    }
    await ui.beat(650);
  }
  stream.examine();
  stream.time(652, 670, 8);
  say('10:52', 'Ryan 停住了敲键盘的手，凑近摄像头盯了你足足三秒。');
  await ui.beat(1950);
  stream.talk();
  say('Ryan', '……十分钟五十秒，一次编译全过？');
  await speakFtBeat('ch1_ft_ryan_3', 'Ryan', 'Ten minutes, fifty seconds... First compile, all green?', 2200);
  stream.time(678, 680);
  say(
    'Ryan',
    '我能问一下，你手机右边还架着另一块屏幕吗？从第三分钟起，你的视线每隔几秒就往右上偏十五度——现在市面上那种隐形 AI 面试作弊插件，也是这个眼神轨迹。',
  );
  speakFt(
    'ch1_ft_ryan_4',
    'Ryan',
    'Can I ask—do you have a second monitor propped up to the right of your phone? Since minute three, your eyes kept drifting fifteen degrees up and right. That is the exact eye-line pattern of those invisible A.I. cheating overlays.',
  );
  await ui.beat(950);
  const demo = '右边是阳台窗户，想边界条件时习惯看外面。现在换道题，我把双手举进镜头重写。';
  const rebut = '一道中档滑动窗口十分钟写完，在你们那儿就算开作弊器？';
  stream.time(680, 701);
  ui.controls(
    choice('demo', '右边是阳台窗户，现在换道题，我把双手举进镜头重写。', 0) +
    choice('rebut', rebut, 1),
  );
  const calm = (await ui.input()) === 'demo';
  ui.controls('');
  ui.onEffect?.({ ego: calm ? -5 : 5 });
  say('Justin', calm ? demo : rebut);
  await speakFtBeat(
    calm ? 'ch1_ft_hero_calm' : 'ch1_ft_hero_rebut',
    'Justin',
    calm
      ? "To my right is the balcony window. I look outside when I'm thinking through edge cases. Give me another problem right now—I'll keep both hands in frame and write it from scratch."
      : 'Finishing a medium sliding-window problem in ten minutes counts as cheating at your company?',
    calm ? 2800 : 2200,
  );
  stream.time(835, 849, 10);
  say('Ryan', '不用麻烦了，代码录像我已经归档，我们内部有标准评估流程，HR 会邮件通知你。');
  await speakFtBeat('ch1_ft_ryan_5', 'Ryan', "No need for that. I've archived the session recording—we follow a standard evaluation process, and H.R. will follow up by email.", 2600);
  ui.voiceover?.stop?.('facetime');
  ui.status('14:14', 53);
  ui.music?.hardStop?.();
  ui.page('ch-dark', 'FaceTime', '<div class="ch-hang"><b>通话已结束</b><p>时长 14:09</p></div>', '', '', { transition: 'zoom' });
  await ui.beat(1300);
  // 16:18 · the verdict lands while the phone sits on the sofa arm: back to Home, press 邮件.
  ui.music?.playDirectorCue?.('bgm_103_sixty_days', { stemStage: 3, fadeSec: 0.9 });
  ui.sound?.play?.('ios_notif');
  await pressHome(ui, {
    clock: '16:18',
    power: 46,
    dateLine: '3 月 10 日　星期二 · 宽限期第 27 天',
    cue: 'mail',
    badges: { mail: '1' },
    cal: { day: 10, weekday: '星期二' },
    banner: { app: 'mail', title: 'Arroyo AI Recruiting', time: '16:18', text: 'Update on your candidacy' },
  });
  ui.page(
    'ch-paper pa-mail ch-gmail',
    '邮件',
    `<div class="ch-gm-labels" aria-label="邮箱"><span class="ch-gm-chip on">收件箱</span><span class="ch-gm-chip ch-gm-rejected">Rejected <b class="ch-gm-count">43</b></span></div>` +
      '<article class="pa-letter ch-gm-mail">' +
      `<small>Arroyo AI Recruiting · 16:18 → Justin</small>` +
      '<h3 class="ch-mail-subject">Update on your candidacy</h3><p>Hi Justin,</p>' +
      '<p>After careful consideration, we have decided not to move forward with your application.</p><p class="ch-mail-sign"><small>— Arroyo AI Talent Team</small></p></article>',
    next('第 44 封了……照旧塞进「Rejected」归档吧', 'archive-reject'),
  );
  await ui.input();
  // The 44th one gets filed like the rest: swipe it off, the label count ticks, a snackbar says so.
  ui.sound?.play?.('ios_send');
  motion(ui.screen.querySelector('.ch-gm-mail'), [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(-108%)' }], {
    duration: 340,
    easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
    fill: 'forwards',
  });
  const filed = ui.screen.querySelector('.ch-gm-count');
  if (filed) {
    filed.textContent = '44';
    motion(filed.parentElement, BUMP, { duration: 320, easing: EASE_SPRING });
  }
  ui.controls('<div class="ch-gm-snack" role="status">已归档到「Rejected」· 共 44 封<span>撤销</span></div>');
  await ui.hold(900, 260);

  // 第 31 天 · 11:30 · an unknown number. Banner + inbox preview become static Frame-1 history (ZERO re-pop!).
  const stranger = '+1 (415) 890-4412';
  const prospectStatic = [
    'Justin你好，我是SF做AI网关的Jason',
    '看你刚从大厂出来，还在60天身份期吧？',
  ];
  const prospectLive = [
    '周一给投资人做demo，不走虚的面试了',
    '周末拉你进库当take-home搭限流计费',
    '过了先给点补贴，干满仨月再聊签证',
  ];
  prospectStatic.forEach((line, i) => ui.recordChat?.(stranger, { dir: 'in', time: '11:30', text: line }, 'startup-seed-' + i));
  ui.sound?.play?.('ios_notif');
  await pressHome(ui, {
    clock: '11:30',
    power: 38,
    dateLine: '3 月 13 日　星期五 · 宽限期第 31 天',
    cue: 'messages',
    badges: { messages: '2' },
    cal: { day: 13, weekday: '星期五' },
    banner: { app: 'messages', title: stranger, time: '11:30', text: prospectStatic[0] },
  });
  const momLast = lastLogLine(ui, '老妈', '晚上按点吃口热乎的👍👍');
  const oldRows = [
    { who: 'Danny', preview: lastLogLine(ui, 'Danny', '明儿见！'), time: '2月12日' },
    { who: '老妈', preview: momLast, time: /在开车还是上班/.test(momLast) ? '2月12日' : '2月11日' },
    { who: '阿杰', preview: lastLogLine(ui, '阿杰', AJIE_TAIL.at(-1)), time: '2月11日' },
  ];
  const quietRows = (rows) => rows.map((r) => inboxRow({ ...r, id: 'old-' + r.who })).join('');
  ui.page(
    'ch-paper ch-inbox',
    '信息',
    INBOX_SEARCH + `<div class="ch-inbox-list">${inboxRow({ who: stranger, id: 'stranger', preview: prospectStatic.at(-1), time: '11:30', unread: 1, cue: true })}${quietRows(oldRows)}</div>`,
    '',
    INBOX_NAV,
  );
  for (let id = await ui.input(); id !== 'stranger'; id = await ui.input()) {
    flashNativeCue(ui);
  }
  ui.page(
    'ch-paper ch-imessage ch-sms',
    `${stranger} <span class="ch-nav-sub">短信</span>`,
    stamp('第 31 天 / 60 · 11:30') +
      '<small class="ch-unknown-sender">此发件人不在你的通讯录中 · 报告垃圾信息</small>' +
      `<div class="ch-chat ch-keep-end">${prospectStatic.map((t) => bubble(t, false, stranger, false)).join('')}</div>`,
    composer,
    back('inbox', '信息') + `<span class="ch-nav-right" aria-hidden="true">${uiIcon('video')}</span>`,
  );
  await ui.beat(420);
  for (const [i, line] of prospectLive.entries()) {
    await incoming(ui, line, 680, stranger, false);
    ui.recordChat?.(stranger, { dir: 'in', time: '11:30', text: line }, 'startup-live-' + i);
  }
  // Thumbs hover: type the truth, stare at it, then delete it key by key.
  await typeDraft(ui, '我身份只剩29天了等不了三个月', { ms: 68 });
  await ui.beat(980);
  await eraseDraft(ui, { ms: 44 });
  // One line not worth answering: offer both ‹ 信息 and an explicit footer exit so the composer never looks frozen.
  ui.screen.querySelector('.ch-nav .ch-back')?.setAttribute('data-screenlife-next', '');
  ui.controls(composer + next('懒得回这种白嫖作坊，退回收件箱', 'inbox'));
  for (let id = await ui.input(); id !== 'inbox'; id = await ui.input()) {
    flashNativeCue(ui);
  }

  // 17:39 · the afternoon burned down on the sofa. Danny's terse ping pops in & commits to chatLog immediately (zero re-pop in S8!).
  ui.onSceneShift?.('ch1_alhambra_sunset_skyline', 'la');
  ui.status('17:39', 33);
  ui.page(
    'ch-paper ch-inbox',
    '信息',
    INBOX_SEARCH +
      `<div class="ch-inbox-list">${quietRows([{ who: stranger, preview: prospectLive.at(-1), time: '11:31' }, ...oldRows])}</div>`,
    '',
    INBOX_NAV,
  );
  await ui.beat(460);
  ui.sound?.play?.('ios_recv');
  ui.recordChat?.('Danny', { dir: 'in', time: '17:39', text: '喂' }, 's8-danny-open');
  const list = ui.screen.querySelector('.ch-inbox-list');
  const pop =
    list &&
    ui.flip(list.children, () => {
      list.querySelector('[data-who-row="Danny"]')?.remove();
      return ui.prepend(inboxRow({ who: 'Danny', preview: '喂', time: '17:39', unread: 1, cue: true }), '.ch-inbox-list');
    });
  motion(pop, DROP_IN, { duration: 360, easing: EASE_OUT });
  for (let id = await ui.input(); id !== 'Danny'; id = await ui.input()) {
    flashNativeCue(ui);
  }
}

// ===========================================================================
// S9 · 凌晨 01:38 · Instagram 深夜刷屏 → 领英破防
// ===========================================================================
const suggestions = [
  ['S', 'Sarah Jenkins', 'AI 招聘负责人 · Head of Talent, Applied AI · 2 度人脉'],
  ['王', '王浩', '南加大校友 · Senior SWE, Storage · Santa Monica · 12 位共同好友'],
  ['H', 'Hannah Brooks', '种子轮招聘 · Founding Recruiter, Seed-stage AI Infra'],
];
const igActions =
  choice('none', '算了，看一眼就划走吧', 0) +
  choice('recent', '给她刚发的那条动态点个赞吧', 1) +
  choice('accidental_2023', '往下翻翻以前的照片……要不要给她点个赞呢？', 2);
// Real character photography (本人照片) for the 01:38 feed.
const IG = {
  kevin: { src: 'assets/photos/ig_kevin_openai_lobby.jpg', alt: '@kevin.infra 在旧金山大堂举着新拿到的 SF AI 厂工牌' },
  zoeyAvatar: { src: 'assets/photos/ig_zoey_avatar.jpg', alt: '@zoey.w 头像' },
  steps: { src: 'assets/photos/ig_zoey_courthouse_steps.jpg', alt: 'Zoey 穿米色风衣、挂记者证，端着咖啡抱着卷宗站在曼哈顿法院台阶前' },
  newsroom: { src: 'assets/photos/ig_zoey_newsroom_late.jpg', alt: 'Zoey 深夜在报社台灯下赶商业特稿' },
  pier: { src: 'assets/photos/ig_zoey_pier_camera.jpg', alt: 'Zoey 傍晚在木栈码头上举着 35mm 胶片机' },
  diner: { src: 'assets/photos/ig_zoey_brooklyn_diner.jpg', alt: 'Zoey 坐在布鲁克林小餐馆卡座里，晨光里捧着咖啡杯' },
  hoodie: { src: 'assets/photos/ig_zoey_usc_hoodie_2023.jpg', alt: '2023 年 Zoey 穿着宽大的 USC 卫衣坐在图书馆橡木长桌边，手边是红色 USC 马克杯' },
  tv1: { src: 'assets/photos/ig_zoey_tv_1.jpg', alt: 'Zoey 在纽约财经台演播室直播连线' },
  bar1: { src: 'assets/photos/ig_zoey_bar_1.jpg', alt: 'Zoey 与闺蜜在下东区屋顶酒吧碰杯庆功' },
  hotel1: { src: 'assets/photos/ig_zoey_hotel_1.jpg', alt: 'Zoey 凌晨在芝加哥出差酒店穿红卫衣吃冷披萨' },
};
const ZOEY_VIDEO_STORIES = [
  {
    key: 'story-tv',
    ringLabel: '📺 财经上镜',
    badge: '● LIVE 切片',
    place: 'MarketDesk NY · 财经直播台',
    timeAgo: '14 小时前',
    mode: 'tv',
    gifSrc: 'assets/photos/ig_zoey_tv.gif',
    thumb: { src: 'assets/photos/ig_zoey_tv.gif', alt: '财经台上镜切片' },
    clipId: 'vo_ig_zoey_tv',
    voEn: "What the filings don't show you on page one is how tightly Series B bridge loans are tied to tech headcount freezes right now. Back to you in Midtown.",
    caption: '「财报第一页不会写的是，硅谷眼下的过桥信贷条款全绑着裁员与冻结招人指标——把画面交还演播室。」',
    bgmCue: 'bgm_105_doomscroll',
    durationMs: 7400,
  },
  {
    key: 'story-bar',
    ringLabel: '🍸 酒吧 Live',
    badge: '▶ LIVE 回放',
    place: 'Orchard St Rooftop · Lower East Side',
    timeAgo: '3 天前 · 00:24',
    mode: 'bar',
    gifSrc: 'assets/photos/ig_zoey_bar.gif',
    thumb: { src: 'assets/photos/ig_zoey_bar.gif', alt: '屋顶酒吧跟闺蜜庆功 Live' },
    clipId: 'vo_ig_zoey_bar',
    voEn: 'Chloe swore it was just one mezcal negroni after filing the story—it is past midnight on Orchard Street and nobody is going home! Stop filming me, Chloe!',
    caption: '「Chloe 发誓交完并购大稿只喝一杯梅兹卡尔鸡尾酒——现在下东区过十二点了谁也没走成！别拍我啦！」',
    bgmCue: 'bgm_ig_rooftop_bar',
    comments: [
      ['@chloe.ny', '终于把并购大稿交了！！干杯🥂'],
      ['@marcus.fin', '明天早班主编要恨死你们了哈哈'],
      ['@jenna_usc', '救命 还是当年在南加大那个酒量吗😂'],
    ],
    durationMs: 7800,
  },
  {
    key: 'story-hotel',
    ringLabel: '🏨 酒店夜宵',
    badge: '▶ STORY',
    place: 'Chicago Loop · 出差酒店',
    timeAgo: '1 周前 · 01:10',
    mode: 'hotel',
    gifSrc: 'assets/photos/ig_zoey_hotel.gif',
    thumb: { src: 'assets/photos/ig_zoey_hotel.gif', alt: '出差酒店跟朋友夜宵玩闹' },
    clipId: 'vo_ig_zoey_hotel',
    voEn: 'One-ten AM in Chicago after fourteen hours of depositions. Everybody thinks financial journalism is glamorous until dinner is cold pizza on a hotel floor.',
    caption: '「芝加哥凌晨一点十分，连蹲十四个小时取证会。外人总觉得跑财经光鲜，其实就是坐酒店地上啃冷披萨。」',
    bgmCue: 'bgm_105_doomscroll',
    durationMs: 7600,
  },
];

function preloadZoeyBurstFrames() {
  const map = new Map();
  if (typeof Image !== 'function') return map;
  for (const seg of ZOEY_VIDEO_STORIES) {
    if (map.has(seg.gifSrc)) continue;
    const img = new Image();
    img.decoding = 'async';
    img.src = seg.gifSrc;
    map.set(seg.gifSrc, img);
  }
  return map;
}

function paintZoeyStoryHud(ctx, w, h, seg, elapsedMs) {
  const sec = elapsedMs / 1000;
  ctx.clearRect(0, 0, w, h);

  if (seg.mode === 'tv') {
    // Subtle studio LED sweep + broadcast lower-third chyron + scrolling market ticker (positioned above subtitle box)
    const grad = ctx.createLinearGradient(0, h * 0.58, 0, h);
    grad.addColorStop(0, 'rgba(6, 12, 24, 0)');
    grad.addColorStop(1, 'rgba(6, 12, 24, 0.90)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, h * 0.58, w, h * 0.42);

    const chyY = h * 0.652;
    ctx.fillStyle = 'rgba(13, 30, 58, 0.92)';
    ctx.fillRect(w * 0.04, chyY, w * 0.92, h * 0.105);
    ctx.fillStyle = '#d9383a';
    ctx.fillRect(w * 0.04, chyY, w * 0.24, h * 0.032);
    ctx.fillStyle = '#ffffff';
    ctx.font = `700 ${Math.max(9, Math.round(w * 0.027))}px -apple-system, BlinkMacSystemFont, sans-serif`;
    ctx.fillText('● LIVE · NY DESK', w * 0.06, chyY + h * 0.023);
    ctx.font = `700 ${Math.max(11, Math.round(w * 0.036))}px -apple-system, BlinkMacSystemFont, sans-serif`;
    ctx.fillText('ZOEY WANG · BUSINESS & TECH M&A', w * 0.06, chyY + h * 0.063);
    ctx.fillStyle = '#9ec5f8';
    ctx.font = `600 ${Math.max(9, Math.round(w * 0.028))}px -apple-system, BlinkMacSystemFont, sans-serif`;
    ctx.fillText('SILICON VALLEY BRIDGE CREDIT & HIRING FREEZE', w * 0.06, chyY + h * 0.091);

    // Scrolling market ticker
    const tickY = h * 0.762;
    ctx.fillStyle = 'rgba(7, 15, 30, 0.96)';
    ctx.fillRect(0, tickY, w, h * 0.044);
    ctx.fillStyle = '#4ea1ff';
    ctx.fillRect(0, tickY, w, 1.5);
    const ticker = 'NVDA +2.4% ▲    GOOGL -0.6% ▼    US10Y 4.31%    MSFT +1.1% ▲    PRIVATE CREDIT SPREADS +18BPS    META +0.9% ▲    ';
    ctx.font = `600 ${Math.max(9, Math.round(w * 0.027))}px ui-monospace, SFMono-Regular, Menlo, monospace`;
    const tw = ctx.measureText(ticker).width || 420;
    const offset = -((sec * 48) % tw);
    ctx.fillStyle = '#dce9fa';
    ctx.fillText(ticker, offset, tickY + h * 0.030);
    ctx.fillText(ticker, offset + tw, tickY + h * 0.030);
  } else if (seg.mode === 'bar') {
    // Floating IG Live hearts over the animated Ghibli rooftop GIF
    for (let i = 0; i < 8; i++) {
      const hy = ((1 - ((sec * 0.28 + i * 0.17) % 1)) * 0.52 + 0.26) * h;
      const hx = w * (0.87 + 0.04 * Math.sin(sec * 2.6 + i * 1.9));
      const ha = Math.sin(((sec * 0.28 + i * 0.17) % 1) * Math.PI);
      ctx.save();
      ctx.globalAlpha = ha * 0.85;
      ctx.fillStyle = i % 2 === 0 ? '#ff4466' : '#ff85a2';
      ctx.font = `${Math.round(w * (0.045 + (i % 3) * 0.008))}px sans-serif`;
      ctx.fillText('♥', hx, hy);
      ctx.restore();
    }
  } else {
    // iOS Story translucent location/time sticker (seated cleanly above subtitle box, clear of Zoey's face)
    const stX = w * 0.055, stY = h * 0.772;
    ctx.fillStyle = 'rgba(18, 18, 22, 0.76)';
    ctx.beginPath();
    ctx.roundRect?.(stX, stY, w * 0.56, h * 0.052, 999);
    ctx.fill();
    ctx.fillStyle = '#ffd789';
    ctx.font = `600 ${Math.max(10, Math.round(w * 0.030))}px -apple-system, BlinkMacSystemFont, sans-serif`;
    ctx.fillText('📍 Chicago Loop · 01:10 AM · 31°F', stX + 10, stY + h * 0.034);
  }
}

async function playZoeyVideoRing(ui, startIdx, seenStories, imgCache) {
  let idx = Math.max(0, Math.min(ZOEY_VIDEO_STORIES.length - 1, startIdx));
  ui.music?.setVoiceDuck?.(true, 0.42);
  try {
    while (idx >= 0 && idx < ZOEY_VIDEO_STORIES.length) {
      const seg = ZOEY_VIDEO_STORIES[idx];
      seenStories.add(seg.key);
      if (seg.bgmCue === 'bgm_ig_rooftop_bar') {
        ui.music?.playDirectorCue?.('bgm_ig_rooftop_bar', { fadeSec: 0.45 });
        ui.music?.setVoiceDuck?.(true, 0.48);
      } else {
        ui.music?.playDirectorCue?.('bgm_105_doomscroll', { fadeSec: 0.55 });
        ui.music?.setVoiceDuck?.(true, 0.36);
      }

      const barsHtml = ZOEY_VIDEO_STORIES.map(
        (_, i) => `<span class="ch-ig-sbar${i < idx ? ' is-done' : i === idx ? ' is-active' : ''}"><i></i></span>`,
      ).join('');
      const livePill =
        seg.mode === 'bar'
          ? '<em class="ch-ig-live-pill">LIVE 回放 · 👁 184</em>'
          : `<em class="ch-ig-mode-pill">${seg.badge}</em>`;
      const commentsHtml = seg.comments
        ? `<div class="ch-ig-live-comments">${seg.comments.map(([u, c]) => `<p><b>${u}</b> ${c}</p>`).join('')}</div>`
        : '';
      const isLast = idx === ZOEY_VIDEO_STORIES.length - 1;
      const controlsHtml =
        (idx > 0 ? button('story-prev', '◀ 上一段', 'sl-choice ch-ig-sbtn') : '') +
        button(
          isLast ? 'story-close' : 'story-next',
          isLast ? '看完快拍 · 返回 @zoey.w 主页 ›' : `下一段视频（${idx + 2}/${ZOEY_VIDEO_STORIES.length} · ${ZOEY_VIDEO_STORIES[idx + 1].ringLabel}） ›`,
          'sl-next',
          'data-screenlife-next',
        );

      ui.page(
        'ch-dark ch-ins ch-ig-story-view',
        '@zoey.w · 视频动态',
        `<div class="ch-ig-story-stage">
          <div class="ch-ig-story-bars">${barsHtml}</div>
          <div class="ch-ig-story-top">
            ${zoeyAvatar()}
            <div class="ch-ig-story-who"><b>zoey.w</b><small>${seg.place} · ${seg.timeAgo}</small></div>
            ${livePill}
            ${button('story-close', '✕', 'ch-ig-story-close', 'aria-label="关闭视频"')}
          </div>
          <img class="ch-ig-story-gif" src="${seg.gifSrc}" alt="${seg.ringLabel}" draggable="false">
          <canvas class="ch-ig-story-canvas" aria-hidden="true"></canvas>
          ${commentsHtml}
          <p class="ch-ig-story-sub">${seg.caption}</p>
        </div>`,
        controlsHtml,
        back('story-close', '@zoey.w'),
        { transition: 'fade' },
      );

      const canvas = ui.screen.querySelector('.ch-ig-story-canvas');
      const fillBar = ui.screen.querySelector('.ch-ig-sbar.is-active i');
      const ctx = canvas?.getContext?.('2d');
      const started = performance.now();
      let frameId = 0;
      const paintLoop = (now) => {
        if (!canvas?.isConnected) return;
        const elapsed = now - started;
        const pct = Math.min(100, (elapsed / seg.durationMs) * 100);
        if (fillBar) fillBar.style.width = `${pct.toFixed(1)}%`;
        if (ctx) {
          const dpr = Math.min(1.6, globalThis.devicePixelRatio || 1);
          const cw = Math.max(2, Math.round((canvas.clientWidth || 300) * dpr));
          const ch = Math.max(2, Math.round((canvas.clientHeight || 400) * dpr));
          if (canvas.width !== cw || canvas.height !== ch) {
            canvas.width = cw;
            canvas.height = ch;
          }
          paintZoeyStoryHud(ctx, cw, ch, seg, elapsed);
        }
        frameId = raf(paintLoop);
      };
      paintLoop(started);
      ui.cleanupPage(() => caf(frameId));

      ui.voiceover?.stop?.('facetime');
      ui.voiceover?.speak?.({
        clipId: seg.clipId,
        speaker: 'Zoey',
        text: seg.voEn,
        category: 'facetime',
      });

      const act = await ui.input();
      caf(frameId);
      ui.voiceover?.stop?.('facetime');
      if (act === 'story-close') break;
      if (act === 'story-prev') idx = Math.max(0, idx - 1);
      else idx += 1;
    }
  } finally {
    ui.voiceover?.stop?.('facetime');
    ui.music?.playDirectorCue?.('bgm_105_doomscroll', { fadeSec: 0.65 });
    ui.music?.setVoiceDuck?.(false);
  }
}
const COURT_SET = [IG.steps, IG.newsroom, photos.court];
const ZOEY_IG_POSTS = [
  {
    key: 'post-0',
    photo: IG.steps,
    gridLabel: '曼哈顿法院',
    place: 'New York County Courthouse',
    likes: 142,
    caption: '蹲完一整天商业并购听证会，风衣口袋里全是冷掉的美式。',
    date: 'New York, NY · 6 小时前',
  },
  {
    key: 'post-1',
    photo: IG.newsroom,
    gridLabel: '报社夜班',
    place: 'Midtown Newsroom · NYC',
    likes: 98,
    caption: '凌晨一点半的财经编辑部，截稿前最后一遍核对财报附注。',
    date: '4 天前',
  },
  {
    key: 'post-2',
    photo: IG.pier,
    gridLabel: '码头 · 胶片',
    place: 'Pier 45 · Hudson River',
    likes: 167,
    caption: '周末把大学时淘的那台旧胶片机拿出来晒太阳，风还是咸的。',
    date: '2 周前',
  },
  {
    key: 'post-3',
    photo: IG.diner,
    gridLabel: '布鲁克林早餐',
    place: 'Montague St Diner · Brooklyn',
    likes: 119,
    caption: '街角小餐馆无限续杯的黑咖啡，总算比当年学校北门贩卖机好喝一点。',
    date: '1 个月前',
  },
  {
    key: 'post-4',
    photo: IG.hoodie,
    gridLabel: '2023 · USC 图书馆',
    place: 'Doheny Library · Los Angeles · 2023',
    likes: 84,
    caption: '期末周第四天，靠这只红色南加大马克杯续命。',
    date: '2023 年 5 月 9 日',
  },
];
const zoeyAvatar = (lg = false) =>
  `<span class="ch-ig-avatar ch-ig-story${lg ? ' ch-ig-avatar-lg' : ''}">${image(IG.zoeyAvatar)}</span>`;
// Kevin's thumbnail is a face crop of his own onboarding photo; his story ring is already watched.
const kevinAvatar = `<span class="ch-ig-avatar ch-ig-seen"><i class="ch-ig-face" style="background-image:url('${IG.kevin.src}');background-size:330% auto;background-position:54% 29%"></i></span>`;
const igHead = (avatar, handle, place) =>
  `<div class="ch-ig-head">${avatar}<div><b>${handle}</b><small>${place}</small></div><i class="ch-ig-more" aria-hidden="true">•••</i></div>`;
const igDots = (n, at = 0) =>
  n > 1 ? `<span class="ch-ig-dots" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<i${i === at ? ' class="on"' : ''}></i>`).join('')}</span>` : '';
const igBar = (dots = '') =>
  `<div class="ch-ig-bar"><span class="ch-ig-like">${sym('heart', 22)}</span><span>${sym('comment', 22)}</span><span>${sym('share', 22)}</span>${dots}<span class="ch-ig-save">${sym('bookmark', 22)}</span></div>`;
const IG_GUTTER = ' style="margin-inline:12px"';
const profileButton = button('profile', '点进 @zoey.w 主页看看这三年近况　›', 'ch-link', 'data-screenlife-next');
const igCarousel = (set) =>
  `<div class="ch-ig-carousel" data-index="0"><div class="ch-ig-track">${set
    .map((p) => `<figure class="ch-ig-slide">${image(p)}</figure>`)
    .join('')}</div><span class="ch-ig-count" aria-live="polite">1/${set.length}</span>` +
  button('ig-prev', sym('chevron', 13), 'ch-ig-nav ch-ig-prev', 'aria-label="上一张" disabled') +
  button('ig-next', sym('chevron', 13, ' style="transform:scaleX(-1)"'), 'ch-ig-nav ch-ig-next', 'aria-label="下一张"') +
  '</div>';
const zoeyPost = (withProfile = false) =>
  `<article class="ch-ig-post" data-post="court">${igHead(zoeyAvatar(), '@zoey.w', 'New York County Courthouse')}${igCarousel(COURT_SET)}${igBar(igDots(COURT_SET.length))}` +
  `<b class="ch-likes">142 次赞</b><p class="ch-caption"${IG_GUTTER}><b>zoey.w</b> 蹲完一整天商业并购听证会，风衣口袋里全是冷掉的美式。</p><small>New York, NY · 6 小时前</small>${withProfile ? profileButton : ''}</article>`;

// Carousel: tap the side pills or swipe the photo; the counter, dots and pills stay in step.
function slideCarousel(root, step) {
  if (!root) return;
  const slides = root.querySelectorAll('.ch-ig-slide').length;
  const at = Math.max(0, Math.min(slides - 1, Number(root.dataset.index || 0) + step));
  if (String(at) === root.dataset.index) return;
  root.dataset.index = String(at);
  const track = root.querySelector('.ch-ig-track');
  if (track) track.style.transform = `translateX(${-100 * at}%)`;
  const count = root.querySelector('.ch-ig-count');
  if (count) count.textContent = `${at + 1}/${slides}`;
  const prev = root.querySelector('.ch-ig-prev');
  const nextPill = root.querySelector('.ch-ig-next');
  if (prev) prev.disabled = at === 0;
  if (nextPill) nextPill.disabled = at === slides - 1;
  [...(root.closest('.ch-ig-post')?.querySelectorAll('.ch-ig-dots i') ?? [])].forEach((dot, i) => dot.classList.toggle('on', i === at));
}
function bindCarouselSwipe(ui) {
  let start = null;
  const down = (e) => {
    const root = e.target?.closest?.('.ch-ig-carousel');
    if (!root || e.target.closest('button')) return;
    start = { root, x: e.clientX };
  };
  const up = (e) => {
    if (!start) return;
    const dx = e.clientX - start.x;
    if (Math.abs(dx) > 28) {
      ui.sfx('ios_key', 60);
      slideCarousel(start.root, dx < 0 ? 1 : -1);
    }
    start = null;
  };
  ui.screen.addEventListener('pointerdown', down);
  ui.screen.addEventListener('pointerup', up);
  ui.screen.addEventListener('pointercancel', up);
  ui.cleanupPage(() => {
    ui.screen.removeEventListener('pointerdown', down);
    ui.screen.removeEventListener('pointerup', up);
    ui.screen.removeEventListener('pointercancel', up);
  });
}
// Any tap on the carousel pills is browsing, not a decision.
async function igPick(ui) {
  while (true) {
    const id = await ui.input();
    if (id !== 'ig-next' && id !== 'ig-prev') return id;
    slideCarousel(ui.screen.querySelector('.ch-ig-carousel'), id === 'ig-next' ? 1 : -1);
  }
}

function setLiked(ui, post, liked, count) {
  const heart = post?.querySelector('.ch-ig-like');
  const path = heart?.querySelector('.ch-heart-path');
  const likes = post?.querySelector('.ch-likes');
  heart?.classList.toggle('ch-liked', liked);
  path?.setAttribute('fill', liked ? 'currentColor' : 'none');
  if (likes) {
    likes.textContent = `${count} 次赞`;
    likes.classList.toggle('ch-liked', liked);
  }
  motion(
    heart,
    liked
      ? [{ transform: 'scale(1)' }, { transform: 'scale(1.32)', offset: 0.45 }, { transform: 'scale(0.92)', offset: 0.75 }, { transform: 'scale(1)' }]
      : [{ transform: 'scale(1)' }, { transform: 'scale(0.78)', offset: 0.4 }, { transform: 'scale(1)' }],
    { duration: liked ? 420 : 260, easing: 'ease-out' },
  );
}

const NIGHT_HOME = {
  power: 27,
  dateLine: '3 月 15 日　星期日 · 凌晨',
  noteTitle: 'H-1B 宽限期第 32 天 / 60',
  notePreview: '44 封拒信 · 凌晨一点半还没睡着',
  theme: 'ch-home-night',
  cal: { day: 15, weekday: '星期日' },
};
async function nightScroll(ui) {
  ui.onSceneShift?.('ch1_alhambra_night_skyline', 'la');
  // 01:38 · 睡不着。锁屏亮起又按开，手指自己找到了 Instagram。
  await pressHome(ui, { ...NIGHT_HOME, clock: '01:38', cue: 'instagram' });
  ui.page(
    'ch-dark ps-ig ch-ins',
    'Instagram',
    `<article class="ch-ig-post" data-post="kevin">${igHead(kevinAvatar, '@kevin.infra', 'SF AI Lab · San Francisco')}` +
      `<figure class="ch-ig-media">${image(IG.kevin)}<span class="ch-ig-tag">${sym('person', 11)}AI Infrastructure</span></figure>${igBar()}` +
      `<b class="ch-likes">1,204 次赞</b><p class="ch-caption"${IG_GUTTER}><b>kevin.infra</b> Day 1. 跳来 SF 新厂，工牌到手开工。</p><small>3 小时前</small></article>`,
    next('懒得看他晒工牌，划走吧'),
  );
  await ui.input();
  // A real feed swipe: Zoey's post scrolls up under Kevin's instead of replacing the page.
  ui.controls('');
  const post = ui.append(zoeyPost(true));
  bindCarouselSwipe(ui);
  const feed = ui.screen.querySelector('.ch-body');
  if (feed && post) {
    const top = feed.scrollTop + (post.getBoundingClientRect?.()?.top ?? 0) - (feed.getBoundingClientRect?.()?.top ?? 0);
    if (feed.scrollTo) feed.scrollTo({ top, behavior: reducedMotion() ? 'auto' : 'smooth' });
    else feed.scrollTop = top;
  }
  await ui.beat(480);
  ui.controls(next('点进 @zoey.w 主页看看这三年近况 ›', 'profile'));
  for (let act = await igPick(ui); act !== 'profile'; act = await igPick(ui)) {
    flashNativeCue(ui);
  }

  // Pure native @zoey.w Instagram profile (.ps-ig / .pa-ins-profile) — ZERO quest-counter card!
  // Unwatched Story rings & unviewed post tiles highlight naturally on tap until seen.
  const imgCache = preloadZoeyBurstFrames();
  const seenStories = new Set();
  const seenPosts = new Set();
  const POST_GATE_COUNT = 3;
  const PRIORITY_POST_KEYS = ['post-0', 'post-2', 'post-4', 'post-1', 'post-3'];
  let pick = 'none';
  while (true) {
    const storiesDone = seenStories.size >= ZOEY_VIDEO_STORIES.length;
    const postsDone = seenPosts.size >= POST_GATE_COUNT;
    const allViewed = storiesDone && postsDone;
    const nextStoryIdx = ZOEY_VIDEO_STORIES.findIndex((s) => !seenStories.has(s.key));
    const nextUnseenPostKey = !storiesDone
      ? ''
      : (PRIORITY_POST_KEYS.find((k) => !seenPosts.has(k)) || '');

    const avatarBtn = button(
      `open-story-${nextStoryIdx >= 0 ? nextStoryIdx : 0}`,
      `<span class="ps-avatar ${storiesDone ? '' : 'ring ch-ig-ring-pulse'}">${image(IG.zoeyAvatar)}${storiesDone ? '' : '<em class="pa-ins-live-pill">LIVE</em>'}</span>`,
      'ch-ig-avatar-btn',
      !storiesDone ? 'data-screenlife-next' : '',
    );
    const highlightsHtml = ZOEY_VIDEO_STORIES.map((seg, i) => {
      const watched = seenStories.has(seg.key);
      const cueRing = !storiesDone && i === (nextStoryIdx >= 0 ? nextStoryIdx : 0);
      const cleanLabel = seg.ringLabel.replace(/^[^\u4e00-\u9fa5A-Za-z0-9]+\s*/, '');
      return button(
        `open-story-${i}`,
        `<i class="${watched ? 'is-watched' : 'is-unwatched'}${cueRing ? ' is-cue' : ''}">${image(seg.thumb)}</i><small>${cleanLabel}</small>`,
        'pa-ins-hl ch-ig-hl-btn',
      );
    }).join('');
    const gridHtml = ZOEY_IG_POSTS.map((item) => {
      const viewed = seenPosts.has(item.key);
      const isCue = !allViewed && storiesDone && item.key === nextUnseenPostKey;
      return button(
        item.key,
        image(item.photo),
        `ch-ig-tile-btn${viewed ? ' is-viewed' : ''}${isCue ? ' is-cue' : ''}`,
        isCue ? `data-screenlife-next aria-label="${item.gridLabel}"` : `aria-label="${item.gridLabel}"`,
      );
    }).join('');

    ui.page(
      'ch-dark ps-ig ch-ins',
      '@zoey.w',
      `<div class="pa-ins-profile ps-profile ch-zoey-ig-profile">
        <div class="pa-ins-summary">
          ${avatarBtn}
          <div class="pa-ins-stats" role="list" aria-label="账号统计">
            <div role="listitem"><b>38</b><span>帖子</span></div>
            <div role="listitem"><b>1,420</b><span>粉丝</span></div>
            <div role="listitem"><b>186</b><span>关注</span></div>
          </div>
        </div>
        <b>Zoey Wang</b>
        <p>New York · 记者。照片按快门，稿子按截稿日期。<br>USC Annenberg ’23</p>
        <div class="pa-ins-buttons">
          ${button('noop-ig-follow', '已关注')}
          ${button('open-ig-dm', '发消息', 'pa-ins-dm-btn')}
        </div>
        <div class="pa-ins-highlights" role="group" aria-label="精选快拍">${highlightsHtml}</div>
        <div class="pa-ins-grid">${gridHtml}</div>
      </div>`,
      allViewed ? igActions : '',
      '',
      { transition: seenPosts.size === 0 && seenStories.size === 0 ? 'push' : 'fade' },
    );

    const tapped = await igPick(ui);
    if (tapped === 'open-ig-dm') {
      const dmLog = ensureIgDmLog(ui.career, 'zoey.w');
      const renderDmItems = () =>
        dmLog
          .map((item) => {
            if (item.kind === 'stamp') return `<div class="ch-ig-dm-stamp">${item.text}</div>`;
            if (item.kind === 'share') return `<div class="ch-ig-dm-row in"><div class="ch-ig-dm-share"><small>转发帖子</small><b>${item.title}</b></div></div>`;
            const isOut = item.dir !== 'in';
            return `<div class="ch-ig-dm-row ${isOut ? 'out' : 'in'}"><p class="ch-ig-dm-bubble ${isOut ? 'out' : 'in'}">${item.text}</p>${isOut && item.seen ? '<small class="ch-ig-dm-seen">已读</small>' : ''}</div>`;
          })
          .join('');
      const dmChoices =
        choice('dm_erase', '……这么晚了，要不要跟她打个招呼？', 0) +
        choice('dm_sent_coffee', '三年了还揣冰美式，纽约快五点了吧', 1) +
        choice('dm_sent_usc', '刚搬来LA，听说北门咖啡亭全拆了', 2) +
        button('back-profile', '‹ 先返回主页继续翻看', 'sl-next');
      ui.page(
        'ch-dark ps-ig ch-ins',
        '@zoey.w · 私信',
        `<div class="ch-ig-dm-wrap ch-keep-end">${renderDmItems()}</div><div class="ch-ig-dm-composer is-empty" id="chIgDmDraft">发消息…</div>`,
        dmChoices,
        back('back-profile', '@zoey.w'),
        { transition: 'push' },
      );
      let dmAct = await ui.input();
      while (!['dm_erase', 'dm_sent_coffee', 'dm_sent_usc', 'back-profile'].includes(dmAct)) {
        flashNativeCue(ui, '.ch-foot .sl-choice, .ch-foot .sl-next');
        dmAct = await ui.input();
      }
      if (dmAct === 'back-profile') continue;
      ui.controls('');
      const dmBox = ui.screen.querySelector('#chIgDmDraft');
      const typeIntoDm = async (str) => {
        if (!dmBox) return;
        dmBox.textContent = '';
        dmBox.classList.remove('is-empty');
        for (const ch of [...str]) {
          dmBox.textContent += ch;
          ui.sfx('ios_key');
          await ui.beat(75);
        }
      };
      if (dmAct === 'dm_erase') {
        await typeIntoDm('还没睡？');
        await ui.beat(900);
        while (dmBox?.textContent) {
          dmBox.textContent = [...dmBox.textContent].slice(0, -1).join('');
          ui.sfx('ios_key');
          await ui.beat(55);
        }
        if (dmBox) {
          dmBox.textContent = '发消息…';
          dmBox.classList.add('is-empty');
        }
        await ui.beat(450);
        if (allViewed) {
          pick = 'none';
          break;
        }
        continue;
      }
      const dmText =
        dmAct === 'dm_sent_usc'
          ? '刚搬来LA，听说北门咖啡亭全拆了'
          : '三年了还揣冰美式，纽约快五点了吧';
      await typeIntoDm(dmText);
      await ui.beat(220);
      if (dmBox) {
        dmBox.textContent = '发消息…';
        dmBox.classList.add('is-empty');
      }
      ui.sound?.play?.('ios_send');
      dmLog.push({ kind: 'stamp', text: '今天 01:43' }, { dir: 'out', text: dmText });
      if (ui.career) ((ui.career.socialMessages ||= {})['zoey.w'] ||= []).push(dmText);
      ui.append(`<div class="ch-ig-dm-stamp">今天 01:43</div><div class="ch-ig-dm-row out"><p class="ch-ig-dm-bubble out">${dmText}</p></div>`, '.ch-ig-dm-wrap');
      pick = dmAct;
      await ui.beat(450);
      ui.controls(
        next('切去领英看看 →', 'finish-ig') +
        button('back-profile', '‹ 先返回 @zoey.w 主页继续看快拍', 'sl-next ch-foot-secondary'),
      );
      let afterDm = await ui.input();
      while (afterDm !== 'finish-ig' && afterDm !== 'back-profile') {
        flashNativeCue(ui, '.ch-foot .sl-next');
        afterDm = await ui.input();
      }
      if (afterDm === 'back-profile') continue;
      break;
    }
    if (allViewed && (tapped === 'none' || tapped === 'recent' || tapped === 'accidental_2023')) {
      pick = pick && pick.startsWith('dm_sent_') ? pick : tapped;
      break;
    }
    if (tapped?.startsWith('open-story-')) {
      const sIdx = Number(tapped.slice('open-story-'.length)) || 0;
      await playZoeyVideoRing(ui, sIdx, seenStories, imgCache);
      continue;
    }
    const postItem = ZOEY_IG_POSTS.find((p) => p.key === tapped);
    if (postItem) {
      seenPosts.add(postItem.key);
      ui.page(
        'ch-dark ps-ig ch-ins',
        postItem.gridLabel,
        `<article class="ch-ig-post" data-post="${postItem.key}">${igHead(zoeyAvatar(), '@zoey.w', postItem.place)}` +
          `<div class="ch-photo ch-ig-portrait">${image(postItem.photo)}</div>${igBar()}` +
          `<p class="ch-likes">${postItem.likes} 次赞</p><p class="ch-caption"${IG_GUTTER}><b>zoey.w</b> ${postItem.caption}</p><small>${postItem.date}</small></article>`,
        next('返回 @zoey.w 主页', 'back-profile'),
        back('back-profile', '@zoey.w'),
        { transition: 'zoom' },
      );
      for (let b = await ui.input(); b !== 'back-profile'; b = await ui.input()) {
        flashNativeCue(ui);
      }
      continue;
    }
    // Tapping 已关注 / 发消息 before reading Stories & 2023 archive highlights the next native Story ring or photo tile!
    flashNativeCue(ui, '[data-screenlife-next], .pa-ins-hl i.is-cue, .ch-ig-tile-btn.is-cue');
  }
  if (pick === 'recent') {
    ui.controls('');
    let liked = ui.screen.querySelector('.ch-ig-post[data-post="court"]');
    if (!liked) {
      ui.page('ch-dark ps-ig ch-ins', '@zoey.w', zoeyPost(false), '', '', { transition: 'push' });
      liked = ui.screen.querySelector('.ch-ig-post[data-post="court"]');
      await ui.beat(260);
    }
    ui.sound?.play?.('ios_tap');
    setLiked(ui, liked, true, 143);
    await ui.beat(950);
  } else if (pick === 'accidental_2023') {
    ui.page(
      'ch-dark ps-ig ch-ins',
      '2023 · USC Annenberg',
      `<article class="ch-ig-post" data-post="mug">${igHead(zoeyAvatar(), '@zoey.w', 'Doheny Library · Los Angeles · 2023')}` +
        `<div class="ch-photo ch-ig-portrait">${image(IG.hoodie)}<span class="ch-ig-count">1/2</span></div>${igBar(igDots(2))}` +
        `<p class="ch-likes">84 次赞</p><p class="ch-caption"${IG_GUTTER}><b>zoey.w</b> 期末周第四天，靠这只红杯续命。</p><small>2023 年 5 月 9 日</small></article>`,
      '',
      '',
      { transition: 'zoom' },
    );
    const mug = ui.screen.querySelector('.ch-ig-post[data-post="mug"]');
    await ui.beat(320);
    ui.sound?.play?.('ios_tap');
    setLiked(ui, mug, true, 85);
    ui.append('<b class="ch-heart-pop">♥</b>', '.ch-photo');
    await ui.beat(650);
    ui.screen.querySelector('.ch-heart-pop')?.remove();
    ui.sfx('ios_tap', 0);
    setLiked(ui, mug, false, 84);
    await ui.beat(850);
  }
  ui.onEffect?.(
    pick === 'none'
      ? { zoeyInsLike: 'none' }
      : { zoeyInsLike: pick, zoey: pick === 'recent' ? 2 : 3 },
  );
  // Out of Instagram the long way: Home Screen, then press 领英.
  await launchLinkedInFromHome(ui, { ...NIGHT_HOME, clock: '01:44', power: 26 });
  ui.page(
    'ch-paper pa-work-page ch-li',
    'LinkedIn',
    '<article class="pa-work-card"><span class="pa-work-pill is-blue">My Network</span><b>推荐人脉 · 招聘负责人与校友（3 人）</b>' +
      suggestions
        .map(
          ([initial, name, title]) =>
            `<div class="ch-follow"><span class="ch-avatar">${initial}</span><span class="ch-follow-who"><strong>${name}</strong><small>${title}</small></span><b class="ch-connect">＋ Connect</b></div>`,
        )
        .join('') +
      '</article>',
    next('死马当活马医，把推荐的猎头和校友全加上吧'),
  );
  await ui.input();
  ui.controls('');
  for (const [i, b] of [...ui.screen.querySelectorAll('.ch-follow .ch-connect')].entries()) {
    ui.sfx('ios_tap', 60);
    b.textContent = i === 1 ? '待通过' : '已关注';
    b.className = 'ch-connect ch-followed';
    motion(
      b,
      [{ transform: 'scale(1)' }, { transform: 'scale(0.86)', offset: 0.35 }, { transform: 'scale(1.08)', offset: 0.7 }, { transform: 'scale(1)' }],
      { duration: 380, easing: 'ease-out' },
    );
    await ui.beat(850);
  }
  motion(
    ui.append('<article class="pa-work-card ch-visitor"><span class="pa-work-pill is-blue">Profile Views</span><b>过去 24 小时内有 1 位来自互联网行业的人查看了你的档案</b></article>'),
    [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }],
    { duration: 300, easing: EASE_OUT },
  );
  ui.sound?.play?.('ios_notif');
  ui.controls(next('看看是谁访问了我的档案'));
  await ui.input();
  motion(
    ui.append(
      '<section class="pa-work-card ch-paywall ch-keep-end"><span class="pa-work-pill is-danger">PAYWALL</span><i class="ch-private-avatar">◉</i><b>LinkedIn Premium Career</b><p>升级 LinkedIn Premium Career（$39.99/月）即可解锁全部访客身份</p></section>',
    ),
    [{ opacity: 0, transform: 'translateY(40px)' }, { opacity: 1, transform: 'none' }],
    { duration: 360, easing: EASE_OUT },
  );
  ui.status('01:46', 25);
  ui.controls(next('看个访客还要收四十刀……算了，锁屏睡觉'));
  await ui.input();
  ui.music?.hardStop?.();
  await lock(ui, 650);
}

const views = {
  s3_home_hub: homeHub,
  s5_carplay: carPlay,
  s6_job_hunt: jobHunt,
  s7_facetime_interview: interview,
  s9_night_scroll: nightScroll,
  ...CH1_2_VIEWS,
};
export async function renderCh1ScreenlifeView(ctx) {
  if (!Object.hasOwn(views, ctx.viewKind)) return false;
  if (ctx.guard?.() === false) return true;
  const ui = mount(ctx);
  let completed = false;
  try {
    await views[ctx.viewKind](ui, ctx.step);
    completed = true;
    return true;
  } finally {
    ui.dispose(completed);
  }
}
