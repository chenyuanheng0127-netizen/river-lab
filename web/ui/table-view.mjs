// The live table: a CSS-3D felt with 2D overlays positioned by the same projection maths.
// Every history event becomes an animation (deal, bet, collect, board, fold, showdown, payout).
// The view never decides game logic; it only animates frames rebuilt from the public history.

import { cardHTML, chipsHTML, esc, money, initials, toneOf, positionName, actionLabel, sleep } from './format.mjs';
import { handFrames, isRunout } from './frames.mjs';
import { describeHand, bestFive, className, classOf } from '../core/cards.mjs';
import { showdownEquity } from '../core/equity.mjs';
import { createArmRig } from './arm.mjs';

// Two stage designs: a wide oval for desktops/landscape and a tall oval for phones in portrait.
export const LAYOUTS = {
  wide: { name: 'wide', W: 1120, H: 690, cx: 560, cy: 333, hw: 450, hh: 220, tilt: 24, d: 1500, oy: 0.34,
    angles: [90, 146, 187, 230, 270, 310, 353, 34], seatR: [1.01, 1.12], heroY: 610, heroCards: { x: 492, y: 612 }, messageY: 416, betTop: [0.5, 0.3], betSide: [0.62, 0.56] },
  tall: { name: 'tall', W: 500, H: 860, cx: 250, cy: 412, hw: 185, hh: 300, tilt: 20, d: 1300, oy: 0.36,
    angles: [90, 143, 182, 222, 270, 318, 358, 37], seatR: [1.2, 1.06], heroY: 790, heroCards: { x: 205, y: 792 }, messageY: 560, betTop: [0.42, 0.42], betSide: [0.56, 0.5] },
};

function geometry(L) {
  const tilt = L.tilt * Math.PI / 180, oy = L.oy * L.H, ox = L.W / 2;
  const project = (px, py) => {
    const k = L.d / (L.d - py * Math.sin(tilt));
    return { x: ox + (L.cx + px - ox) * k, y: oy + (L.cy + py * Math.cos(tilt) - oy) * k, k };
  };
  const seats = L.angles.map((deg, seat) => {
    const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
    const avatar = project(L.hw * L.seatR[0] * c, L.hh * L.seatR[1] * s);
    const top = s < -0.45;
    const [bx, by] = top ? L.betTop : L.betSide;
    const besideBoard = L.name === 'tall' && Math.abs(s) < 0.35;
    // the hero's chips sit right of centre so they never touch the pot label below the board
    const bet = seat === 0 ? project(L.name === 'tall' ? 0 : L.hw * 0.23, L.hh * 0.6) : besideBoard ? project(L.hw * 0.6 * c, -L.hh * 0.25) : project(L.hw * bx * c, L.hh * by * s);
    // the button sits on the cloth beside its seat; at the far-centre seat it goes to the left, the dealer arm stands on the right
    const da = seat === 4 ? -0.21 : 0.21;
    const dealer = seat === 0 ? project(-L.hw * 0.26, L.hh * 0.68) : project(L.hw * 0.74 * Math.cos(a + da), L.hh * 0.72 * Math.sin(a + da));
    const side = c < -0.35 ? 'left' : c > 0.35 ? 'right' : 'top';
    if (L.name === 'tall') avatar.x = Math.max(60, Math.min(L.W - 60, avatar.x));
    return { avatar, bet, dealer, side, scale: Math.max(0.84, Math.min(1.03, Math.pow(avatar.k, 1.7))) };
  });
  return {
    L, seats, project,
    POT: project(0, L.hh * (L.name === 'tall' ? 0.33 : 0.42)),
    BOARD: project(0, L.hh * (L.name === 'tall' ? 0.04 : 0.06)),
    DECK: project(0, -L.hh * 0.62),
    HERO_CARDS: L.heroCards,
  };
}

export function createTableView(stage, { sound, settings, onSeatClick } = {}) {
  let layout = LAYOUTS.wide, G = geometry(layout), GEOMETRY = G.seats, POT = G.POT, BOARD = G.BOARD, DECK = G.DECK, HERO_CARDS = G.HERO_CARDS;
  let arm = null;                    // the dealer: where it is and what it is doing (ui/arm.mjs); ui/cast.mjs draws it
  function build() {
    G = geometry(layout); GEOMETRY = G.seats; POT = G.POT; BOARD = G.BOARD; DECK = G.DECK; HERO_CARDS = G.HERO_CARDS;
    stage.classList.toggle('tall', layout.name === 'tall');
    // the CSS felt and the JS overlay share one projection: tilt, camera distance and horizon
    stage.style.setProperty('--tilt', `${layout.tilt}deg`);
    stage.style.setProperty('--persp', `${layout.d}px`);
    stage.style.setProperty('--po', `${layout.oy * 100}%`);
    stage.innerHTML = `
    <div class="scene">
      <div class="carpet"></div>
      <div class="table-plane">
        <div class="table-shadow"></div><div class="table-rail"></div><div class="rail-stitch"></div><div class="table-trim"></div>
        <div class="table-felt"><div class="felt-line"></div><div class="felt-logo">RIVER LAB<small>HIGH LIMIT ROOM</small></div></div>
      </div>
    </div>
    <canvas class="dealer-arm" id="tvArm" aria-hidden="true"></canvas>
    <div class="overlay" id="tvOverlay">
      <div class="dealer-btn" id="tvDealer">D</div>
      <div class="pot-zone" id="tvPot" style="left:${POT.x}px;top:${POT.y}px"><div class="chips" id="tvPotChips" style="position:relative"></div><div class="pot-label" id="tvPotLabel">Pot <b>0</b><small></small></div><div class="side-pots" id="tvSidePots"></div></div>
      <div class="board" id="tvBoard" style="left:${BOARD.x}px;top:${BOARD.y}px"></div>
      <div class="board board-run2" id="tvBoard2" style="left:${BOARD.x}px;top:${BOARD.y + (layout.name === 'tall' ? 84 : 98)}px" hidden></div>
      <div class="table-message" id="tvMessage" style="top:${layout.messageY}px"></div>
      <div class="winner-banner" id="tvBanner" style="top:${BOARD.y - (layout.name === 'tall' ? 112 : 104)}px" hidden></div>
      ${GEOMETRY.map((g, seat) => `<div class="chips" data-bet="${seat}" style="left:${g.bet.x - 15}px;top:${g.bet.y - 20}px"></div><div class="bet-label" data-betlabel="${seat}" style="left:${g.bet.x}px;top:${g.bet.y + 15}px" hidden></div>`).join('')}
      ${GEOMETRY.slice(1).map((g, i) => `<div class="seat ${g.side}" data-seat="${i + 1}" style="left:${g.avatar.x}px;top:${g.avatar.y}px;--s:${g.scale.toFixed(3)}"><div class="avatar-wrap"></div><div class="hole compact"></div><div class="plate"></div><div class="bubble-slot"></div></div>`).join('')}
      <div class="hero-seat" id="tvHero" style="top:${layout.heroY}px"><div class="hero-cards"></div><div class="hero-plate"></div><div class="bubble-slot"></div></div>
    </div>
    <div class="fx-layer" id="tvFx"></div>`;
    overlay = el('tvOverlay'); fx = el('tvFx');
    arm = createArmRig(layout, DECK);
    const armCanvas = el('tvArm'), [ax, ay, aw, ah] = arm.rect;
    armCanvas.style.cssText = `left:${ax}px;top:${ay}px;width:${aw}px;height:${ah}px`;
    armCanvas.armRig = arm;
    target.clear(); displayed.clear();
    overlay.addEventListener('click', e => { const s = e.target.closest('[data-seat]'); if (s) onSeatClick?.(Number(s.dataset.seat)); });
  }
  const el = id => stage.querySelector('#' + id);
  let overlay = null, fx = null;
  // numbers that count instead of jumping: key -> last target / value currently on screen
  const target = new Map(), displayed = new Map();
  build();
  const seatEl = seat => seat === 0 ? el('tvHero') : overlay.querySelector(`[data-seat="${seat}"]`);
  const betEl = seat => overlay.querySelector(`[data-bet="${seat}"]`);
  const betLabel = seat => overlay.querySelector(`[data-betlabel="${seat}"]`);

  let latest = null, pumping = false, idleWaiters = [];
  const shown = { key: null, index: -1, revealed: new Set(), showdownDone: false, frames: null };
  let timerRaf = 0;

  // ------------------------------------------------------------ helpers
  // If the game moved on to another hand mid-animation (or was reset), stop painting the old one at once:
  // the live game object now holds the new hand's cards.
  const STALE = Symbol('stale');
  const stale = () => !latest || `${latest.game.sessionKey || ''}|${latest.game.handNo}|${latest.game.button}|${(latest.game.startingStacks || []).join(',')}` !== shown.key;
  async function guard(promise) { const value = await promise; if (stale()) throw STALE; return value; }
  const speed = () => {
    const base = settings?.animSpeed?.() ?? 1;
    const backlog = latest ? Math.max(0, handFrames(latest.game).length - 1 - shown.index) : 0;
    return base * (backlog > 10 ? 0.25 : backlog > 4 ? 0.55 : 1);
  };
  const reduceMotion = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  // While another page of the app covers the table nothing here has a position to fly from or to: results are painted directly.
  const onScreen = () => !fx || fx.getClientRects().length > 0;
  const animationsOn = () => settings?.animations?.() !== false && !document.hidden && !reduceMotion.matches && onScreen();
  const dur = ms => Math.round(ms * speed());
  const play = (name, opts) => sound?.play(name, opts);

  // ------------------------------------------------------------ motion primitives
  // One motion language for the whole table: things arrive on an ease-out (fast, soft landing),
  // travel between two resting places on an ease-in-out, and leave on an ease-in. Paths are arcs.
  const EASE_OUT = 'cubic-bezier(0.22, 1, 0.36, 1)';
  const EASE_IN_OUT = 'cubic-bezier(0.65, 0, 0.35, 1)';
  const travel = (dist, min, max) => Math.round(Math.max(min, Math.min(max, min + dist * 0.45)));

  /** Keyframes along a quadratic arc from offset `a` to offset `b` (px, relative to the element's resting place). */
  function arc(a, b, { lift = 0, n = 16, s0 = 1, s1 = 1, r0 = 0, r1 = 0, fadeIn = 0, fadeOut = 0, base = '' } = {}) {
    const cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2 - lift, frames = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const x = u * u * a.x + 2 * u * t * cx + t * t * b.x, y = u * u * a.y + 2 * u * t * cy + t * t * b.y;
      const o = Math.min(fadeIn ? Math.min(1, t / fadeIn) : 1, fadeOut ? Math.min(1, (1 - t) / fadeOut) : 1);
      frames.push({ offset: t, opacity: +o.toFixed(3),
        transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${(r0 + (r1 - r0) * t).toFixed(2)}deg) scale(${(s0 + (s1 - s0) * t).toFixed(3)})${base ? ' ' + base : ''}` });
    }
    return frames;
  }

  /** A temporary sprite (cards, chips) that travels from `from` to `to` in stage pixels and is then removed. */
  function fly(html, from, to, { duration = null, cls = '', rotate = 0, rotateTo = 0, scaleFrom = 1, scaleTo = 1, fade = false, fadeIn = 0, lift = null, delay = 0, easing = EASE_OUT } = {}) {
    if (!animationsOn()) return Promise.resolve();
    const node = document.createElement('div');
    node.className = `fly ${cls}`;
    node.innerHTML = html;
    fx.appendChild(node);
    const w = node.offsetWidth / 2, h = node.offsetHeight / 2;
    node.style.left = `${to.x - w}px`; node.style.top = `${to.y - h}px`;
    const dist = Math.hypot(to.x - from.x, to.y - from.y);
    const frames = arc({ x: from.x - to.x, y: from.y - to.y }, { x: 0, y: 0 }, { lift: lift ?? Math.min(64, dist * 0.16), s0: scaleFrom, s1: scaleTo, r0: rotate, r1: rotateTo, fadeIn, fadeOut: fade ? 0.35 : 0 });
    const anim = node.animate(frames, { duration: dur(duration ?? travel(dist, 260, 520)), delay: dur(delay), easing, fill: 'both' });
    return anim.finished.catch(() => {}).then(() => node.remove());
  }

  /** Centre of a resting overlay element, in stage pixels. */
  function restCenter(node) { return { x: node.offsetLeft + node.offsetWidth / 2, y: node.offsetTop + node.offsetHeight / 2 }; }

  /** The real element plays in from `from` to where it already rests, so the landing is seamless. */
  function arriveFrom(node, from, { duration = null, s0 = 0.86, fadeIn = 0.12, lift = null, easing = EASE_OUT } = {}) {
    if (!node || !animationsOn()) return Promise.resolve();
    const c = restCenter(node), a = { x: from.x - c.x, y: from.y - c.y }, dist = Math.hypot(a.x, a.y);
    return node.animate(arc(a, { x: 0, y: 0 }, { lift: lift ?? Math.min(48, dist * 0.18), s0, fadeIn }), { duration: dur(duration ?? travel(dist, 200, 340)), easing, fill: 'backwards' }).finished.catch(() => {});
  }

  /** The real element leaves its resting place for `to`; the caller clears it afterwards. */
  function departTo(node, to, { duration = null, s1 = 0.82, fadeOut = 0.3, lift = null, delay = 0, easing = EASE_IN_OUT } = {}) {
    if (!node || !animationsOn()) return Promise.resolve();
    const c = restCenter(node), b = { x: to.x - c.x, y: to.y - c.y }, dist = Math.hypot(b.x, b.y);
    const anim = node.animate(arc({ x: 0, y: 0 }, b, { lift: lift ?? Math.min(40, dist * 0.12), s1, fadeOut }), { duration: dur(duration ?? travel(dist, 260, 460)), delay: dur(delay), easing, fill: 'forwards' });
    return anim.finished.catch(() => {}).then(() => anim);
  }

  /** A short settle when something lands on a pile (pot, stack). */
  function bump(node, amount = 0.06) {
    if (!node || !animationsOn()) return;
    node.animate([{ transform: 'scale(1)' }, { transform: `scale(${1 + amount})`, offset: 0.35 }, { transform: 'scale(1)' }], { duration: 320, easing: EASE_OUT, composite: 'add' });
  }

  // Write markup only when it changed: persistent nodes keep their CSS transitions and entrance
  // animations play once, when the thing they show actually changes.
  const written = new WeakMap();
  function setHTML(node, html) {
    if (!node || written.get(node) === html) return false;
    node.innerHTML = html; written.set(node, html);
    return true;
  }
  const forget = node => { if (node) written.delete(node); };

  /** Count a number on screen towards its new value instead of jumping. */
  function countTo(key, value, find, { ms = 420, unit = 10 } = {}) {
    const node = find();
    if (value === null || value === undefined) { target.delete(key); displayed.delete(key); return; }
    if (target.get(key) === value) { if (node && displayed.has(key) && displayed.get(key) !== value) node.textContent = money(displayed.get(key)); return; }
    const from = displayed.has(key) ? displayed.get(key) : value;
    target.set(key, value);
    if (!animationsOn() || from === value) { displayed.set(key, value); if (node) node.textContent = money(value); return; }
    const start = performance.now(), length = dur(ms);
    if (node) node.textContent = money(from);
    const step = now => {
      if (target.get(key) !== value) return;            // a newer count took over
      const t = Math.min(1, (now - start) / Math.max(1, length)), e = 1 - Math.pow(1 - t, 3);
      const v = t >= 1 ? value : Math.round((from + (value - from) * e) / unit) * unit;
      displayed.set(key, v);
      const n = find(); if (n) n.textContent = money(v);
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  function seatPoint(seat) { return seat === 0 ? { x: layout.W / 2, y: layout.heroY - 10 } : GEOMETRY[seat].avatar; }
  function holePoint(seat) {
    if (seat === 0) return HERO_CARDS;
    const g = GEOMETRY[seat], hole = part(seat, '.hole');
    if (hole?.offsetWidth) return centerOf(hole);
    return { x: g.avatar.x + (g.side === 'right' ? -18 : 18) * g.scale, y: g.avatar.y - 24 * g.scale };
  }

  // ------------------------------------------------------------ painting (static)
  function heroStrength(game, frame) {
    const hole = game.players[0].hole || [];
    if (hole.length !== 2) return '';
    const board = frame.board || [];
    if (board.length >= 3) return describeHand(hole, board);
    return className(classOf(hole[0], hole[1]));
  }

  // Each seat is a set of persistent parts; paint() rewrites a part only when its markup changed.
  function bubbleHTML(frame, seat) {
    const last = frame.last[seat];
    if (!last || frame.complete || last.type === 'blind') return '';
    const kind = last.type === 'raise' ? (last.allIn ? 'allin' : 'raise') : last.type === 'call' && last.allIn ? 'allin' : last.type;
    return `<div class="bubble ${kind}">${esc(actionLabel(last, { short: true }))}</div>`;
  }

  // every seat wears its position, the way a broadcast overlay does
  function posTagHTML(game, seat, pos) {
    const label = seat === game.smallBlindSeat ? 'SB' : seat === game.bigBlindSeat ? 'BB' : seat === game.straddleSeat ? 'STR' : pos;
    return `<span class="pos-tag p-${label.replace('+', '').toLowerCase()}">${label}</span>`;
  }
  const squidTagHTML = (game, seat) => game.squidMode && game.squidCounts?.[seat] > 0 ? `<span class="squid-tag" title="${game.squidCounts[seat]} 条鱿鱼，价值 ${money(game.squidValues?.[seat] || 0)}"><i class="ico squid"></i>${game.squidCounts[seat]}</span>` : '';

  function seatParts(game, frame, seat, vs) {
    const p = game.players[seat];
    const tone = toneOf(p);
    const ini = initials(p.name);
    const pos = positionName(game.button, seat);
    const posTag = posTagHTML(game, seat, pos);
    const squid = squidTagHTML(game, seat);
    const human = vs.humans?.[seat] ? `<span class="human-tag ${vs.connected?.[seat] === false ? 'off' : ''}">${vs.connected?.[seat] === false ? '离线' : '玩家'}</span>` : '';
    const allIn = frame.allIn[seat] && frame.stacks[seat] === 0 && !frame.complete;
    const reveal = shown.revealed.has(seat) && p.hole?.length === 2;
    const hole = !frame.folded[seat] && game.handNo > 0 && shown.dealt?.has(seat)
      ? (reveal ? p.hole.map(c => cardHTML(c)) : [cardHTML(0, { down: true }), cardHTML(0, { down: true })]).join('')
      : '';
    return {
      hole,
      avatar: `<div class="ring"></div><div class="avatar ${ini.cjk ? 'cjk' : ''}" style="--tone:${esc(tone)}"><span class="mono">${esc(ini.text)}</span><canvas class="figure" data-fig="${esc(p.name)}" data-tone="${esc(tone)}"></canvas></div>`,
      plate: `<div class="tags">${allIn ? '<span class="stack allin">ALL-IN</span>' : `<span class="stack num">${money(frame.stacks[seat])}</span>`}</div><div class="name">${posTag}<span class="nm">${esc(p.name)}</span>${human}${squid}</div>`,
      stack: allIn ? null : frame.stacks[seat],
      bubble: bubbleHTML(frame, seat),
    };
  }

  function heroParts(game, frame) {
    const p = game.players[0];
    const reveal = (p.hole || []).length === 2 && shown.dealt?.has(0);
    const pos = positionName(game.button, 0);
    const squid = squidTagHTML(game, 0);
    const allIn = frame.allIn[0] && frame.stacks[0] === 0 && !frame.complete;
    return {
      cards: reveal ? p.hole.map(c => cardHTML(c, { down: !!shown.heroDown })).join('') : '',
      plate: `<div class="tags">${posTagHTML(game, 0, pos)}<span class="stack num ${allIn ? 'allin' : ''}">${allIn ? 'ALL-IN' : money(frame.stacks[0])}</span></div>
        <div class="who"><span class="nm">${esc(p.name === '你' ? '你 · HERO' : p.name)}</span>${squid}</div><div class="strength">${esc(reveal ? heroStrength(game, frame) : '')}</div>
        <div class="hero-timer" hidden><i></i></div>`,
      stack: allIn ? null : frame.stacks[0],
      bubble: bubbleHTML(frame, 0),
    };
  }

  const bubbles = Array(8).fill('');
  const part = (seat, sel) => seatEl(seat)?.querySelector(sel);

  function paint(vs, frame) {
    const game = vs.game;
    for (let seat = 1; seat < 8; seat++) {
      const node = seatEl(seat), parts = seatParts(game, frame, seat, vs);
      setHTML(part(seat, '.hole'), parts.hole);
      setHTML(part(seat, '.avatar-wrap'), parts.avatar);
      setHTML(part(seat, '.plate'), parts.plate);
      countTo(`stack${seat}`, parts.stack, () => part(seat, '.plate .stack.num'));
      bubbles[seat] = parts.bubble;
      node.classList.toggle('folded', frame.folded[seat]);
      node.classList.toggle('showdown', shown.revealed.has(seat) && !frame.folded[seat]);
      node.title = vs.seatTitles?.[seat] || '';
    }
    const hero = heroParts(game, frame);
    const heroCards = part(0, '.hero-cards');
    setHTML(heroCards, hero.cards);
    heroCards?.classList.toggle('folded', !!frame.folded[0]);
    setHTML(part(0, '.hero-plate'), hero.plate);
    countTo('stack0', hero.stack, () => part(0, '.hero-plate .stack.num:not(.allin)'));
    bubbles[0] = hero.bubble;
    // bets
    for (let seat = 0; seat < 8; seat++) paintBet(seat, frame.bets[seat]);
    // pot: chips in the middle exclude bets still in front of players
    const middle = frame.pot - frame.bets.reduce((a, b) => a + b, 0);
    const potChips = el('tvPotChips');
    if (setHTML(potChips, middle > 0 ? chipsHTML(middle, { max: 12, cols: 3 }) : '')) potChips.style.setProperty('--cols', Math.max(1, new Set([...potChips.children].map(c => c.style.getPropertyValue('--col'))).size));
    const total = frame.complete ? 0 : frame.pot;
    const shownPot = total || (game.result?.totalPot && frame.complete ? game.result.totalPot : 0);
    setHTML(el('tvPotLabel'), `<span>Pot</span><b class="num">${money(shownPot)}</b><small>${total ? (total / game.bigBlind).toFixed(1) + ' BB' : ''}</small>`);
    countTo('pot', shownPot, () => el('tvPotLabel')?.querySelector('b'));
    el('tvPot').classList.toggle('empty', !(total || frame.complete));
    paintBoard(frame);
    applyShowdownMarks();
    // dealer button
    const d = GEOMETRY[game.button]?.dealer;
    if (d) { const b = el('tvDealer'); b.style.left = d.x + 'px'; b.style.top = d.y + 'px'; }
    paintLive(vs);
  }

  function paintBet(seat, amount) {
    const node = betEl(seat), label = betLabel(seat);
    setHTML(node, amount > 0 ? chipsHTML(amount, { max: 7 }) : '');
    label.hidden = !(amount > 0);
    label.classList.toggle('show', amount > 0);
    if (amount > 0) label.textContent = money(amount);
  }

  const boardMarkup = (frame, highlight = shown.highlight) => Array.from({ length: 5 }, (_, i) => frame.board[i])
    .map(c => c === undefined ? cardHTML(undefined) : cardHTML(c, { cls: highlight ? (highlight.has(c) ? 'win' : 'dim') : '' })).join('');

  function paintBoard(frame, { highlight = shown.highlight } = {}) {
    setHTML(el('tvBoard'), boardMarkup(frame, highlight));
    const b2 = el('tvBoard2');
    if (frame.board2) {
      b2.hidden = false;
      setHTML(b2, `<span class="board-label">Run 2</span>` + frame.board2.map(c => cardHTML(c, { cls: highlight?.run2 ? (highlight.run2.has(c) ? 'win' : 'dim') : '' })).join(''));
    } else b2.hidden = true;
  }

  // live overlays that change without history events: actor ring, thinking bubble, timers, message
  function paintLive(vs) {
    const game = vs.game;
    const frame = shown.frames?.at(-1);
    const caughtUp = frame && shown.index >= (shown.frames.length - 1);
    for (let seat = 0; seat < 8; seat++) {
      const node = seatEl(seat);
      const active = caughtUp && game.actor === seat && !['complete', 'runout'].includes(game.street);
      node.classList.toggle('active', active);
      node.classList.toggle('thinking', active && vs.thinking?.seat === seat);
      const slot = node.querySelector('.bubble-slot');
      if (active && vs.thinking?.seat === seat && seat !== 0) {
        const label = vs.thinking.label || '思考中', open = slot.querySelector('.bubble.thinking .tl');
        if (open) open.textContent = label;
        else setHTML(slot, `<div class="bubble thinking"><span class="tl">${esc(label)}</span><span class="thinking-dots"><i></i><i></i><i></i></span></div>`);
      } else setHTML(slot, bubbles[seat]);
    }
    const msg = el('tvMessage');
    let text = '';
    if (game.handNo === 0) text = vs.lobbyMessage || '等待开始';
    else if (!caughtUp) text = '';
    else if (game.street === 'complete') text = '';
    else if (game.street === 'runout') text = 'All-in · 协商发牌中';
    else if (game.actor === 0) text = '';
    else if (game.actor >= 0 && !vs.thinking) text = `${esc(game.players[game.actor].name)} 行动中…`;
    if (text) setHTML(msg, text);
    msg.classList.toggle('show', !!text);
    cancelAnimationFrame(timerRaf);
    if (vs.timer && caughtUp) tickTimer(vs.timer);
  }

  function tickTimer(timer) {
    const node = seatEl(timer.seat);
    const left = Math.max(0, timer.deadline - Date.now()), p = left / Math.max(1, timer.total);
    if (timer.seat === 0) {
      const bar = node.querySelector('.hero-timer');
      if (bar) { bar.hidden = false; bar.style.setProperty('--p', p.toFixed(3)); bar.classList.toggle('urgent', left < 6000); }
    } else {
      node.style.setProperty('--p', p.toFixed(3));
      node.classList.toggle('urgent', left < 6000);
    }
    if (left > 0) timerRaf = requestAnimationFrame(() => tickTimer(timer));
  }

  // ------------------------------------------------------------ animations per event
  async function animateDeal(vs) {
    const game = vs.game, seats = [0, 1, 2, 3, 4, 5, 6, 7];
    shown.dealt = new Set(seats);
    if (!animationsOn()) return;
    // Lay every card out first (hidden) so each flight lands exactly on the card it becomes.
    shown.heroDown = true;
    paint(vs, shown.frames[0]);
    const slots = seats.map(s => [...((s === 0 ? part(0, '.hero-cards') : part(s, '.hole'))?.querySelectorAll('.card') || [])]);
    slots.flat().forEach(c => { c.style.visibility = 'hidden'; });
    const dealKey = shown.key, order = [];
    for (let r = 0; r < 2; r++) for (let j = 1; j <= 8; j++) order.push([(game.button + j) % 8, r]);
    play('shuffle');
    // the dealer turns round the table once per card, timed to the flights below
    arm.deal(order.map(([seat, r]) => slots[seat][r] ? centerOf(slots[seat][r]) : null), order.map((_, i) => dur(240) + dur(i * 55)));
    await guard(sleep(dur(240)));
    const flights = order.map(([seat, r], i) => sleep(dur(i * 55)).then(() => {
      const card = slots[seat][r];
      if (!card || shown.key !== dealKey) return;
      const to = centerOf(card), m = new DOMMatrixReadOnly(getComputedStyle(card).transform), turn = Math.atan2(m.b, m.a) * 180 / Math.PI;
      const from = arm.live ? arm.head() : DECK, tilt = arm.live ? arm.cardAngle(turn) : -26;   // out of the shoe, wherever it is right now
      if (arm.live) arm.kick();
      const sprite = cardHTML(0, { down: true }).replace('<span class="card', `<span style="--w:${card.offsetWidth}px;--h:${card.offsetHeight}px" class="card`);
      play('deal', { pan: (to.x - layout.W / 2) / (layout.W / 2) });
      return fly(sprite, from, to, { duration: travel(Math.hypot(to.x - DECK.x, to.y - DECK.y), 220, 360), rotate: tilt, rotateTo: turn, scaleFrom: 0.5, scaleTo: seat === 0 ? 1 : GEOMETRY[seat].scale, lift: 26 })
        .then(() => { card.style.visibility = ''; });
    }));
    await guard(Promise.all(flights));
    // the hero looks at their cards
    const mine = [...(part(0, '.hero-cards')?.querySelectorAll('.card') || [])];
    if (mine.length) {
      await guard(sleep(dur(80)));
      play('flip');
      mine.forEach((c, i) => setTimeout(() => c.classList.remove('down'), dur(i * 110)));
      await guard(sleep(dur(560)));
    }
    shown.heroDown = false;
    const heroCards = part(0, '.hero-cards');
    if (heroCards) written.set(heroCards, heroParts(game, shown.frames[0]).cards);
  }

  function armReady(count) { const slot = el('tvBoard')?.children[count]; arm.ready(slot ? centerOf(slot) : BOARD); }
  async function animateEvent(vs, frames, i) {
    const f = frames[i], prev = frames[i - 1], h = f.event, game = vs.game;
    const seat = h.seat;
    // the board comes next: the dealer turns to its first empty box while this action plays
    if (h.type !== 'street' && frames[i + 1]?.event?.type === 'street') armReady(f.board.length);
    switch (h.type) {
      case 'blind': case 'call': case 'raise': {
        const allin = h.allIn;
        if (allin && h.type !== 'blind') { play('allin'); arm.flash(); } else play('chip', { count: Math.max(1, Math.min(6, Math.round(Math.log2(1 + h.amount / Math.max(1, game.bigBlind))) + 1)) });
        paint(vs, f);                                   // the stack starts counting down as the chips leave
        const label = betLabel(seat);
        label.classList.remove('show');
        await guard(arriveFrom(betEl(seat), seatPoint(seat), { s0: 0.78 }));
        label.classList.add('show');
        if (allin && h.type !== 'blind') await guard(sleep(dur(260)));
        break;
      }
      case 'check': play('check'); paint(vs, f); await guard(sleep(dur(220))); break;
      case 'fold': {
        play('fold');
        arm.nod(seatPoint(seat));
        if (seat !== 0 && animationsOn()) {
          const from = holePoint(seat);
          paint(vs, f);
          const s = GEOMETRY[seat].scale;
          await guard(fly(`<div class="muck">${cardHTML(0, { down: true })}${cardHTML(0, { down: true })}</div>`, from, { x: POT.x, y: POT.y + 46 }, { fade: true, scaleFrom: s, scaleTo: 0.62, rotateTo: 14, easing: EASE_IN_OUT, lift: 18 }));
        } else { paint(vs, f); await guard(sleep(dur(160))); }
        break;
      }
      case 'street': {
        armReady(prev.board.length);
        // collect: the real bet stacks slide into the pot, one after another
        const bettors = prev.bets.map((b, s) => b > 0 ? s : -1).filter(s => s >= 0);
        if (bettors.length) {
          play('collect');
          const pot = centerOf(el('tvPotChips'));
          for (const s of bettors) betLabel(s).classList.remove('show');
          const anims = await guard(Promise.all(bettors.map((s, k) => departTo(betEl(s), { x: pot.x, y: pot.y - 4 }, { delay: k * 45 }))));
          for (const s of bettors) paintBet(s, 0);
          anims.forEach(a => a?.cancel());              // empty now, so returning them home is invisible
          paint(vs, { ...f, board: prev.board });
          bump(el('tvPotChips'), 0.08);
        }
        // all-in runout: players table their hands, show equities
        const runout = isRunout(prev) && game.street === 'complete' && game.result?.showdown;
        if (runout) await guard(revealContenders(vs, prev, f));
        // deal the new board cards: they travel face down together, settle, then turn in order
        const newCards = f.board.slice(prev.board.length);
        paint(vs, { ...f, board: prev.board });
        const board = el('tvBoard');
        const slots = newCards.map((_, k) => board.children[prev.board.length + k]);
        arm.street(slots.map(slot => slot ? centerOf(slot) : BOARD), newCards.map((_, k) => dur(k * 70)));
        await guard(Promise.all(newCards.map((card, k) => sleep(dur(k * 70)).then(() => {
          const slot = slots[k], to = slot ? centerOf(slot) : BOARD;
          play('deal');
          const from = arm.live ? arm.head() : DECK, tilt = arm.live ? arm.cardAngle(0) : -12;
          if (arm.live) arm.kick();
          return fly(cardHTML(card, { down: true }), from, to, { cls: 'board', duration: travel(Math.hypot(to.x - DECK.x, to.y - DECK.y), 260, 520), rotate: tilt, scaleFrom: 0.6, lift: 22 })
            .then(() => { if (slot?.isConnected) { const fresh = document.createRange().createContextualFragment(cardHTML(card, { down: true })).firstElementChild; slot.replaceWith(fresh); slots[k] = fresh; } });
        }))));
        if (frames[i + 1]?.event?.type === 'street') armReady(f.board.length);   // a runout: stay turned to the board
        await guard(sleep(dur(newCards.length > 1 ? 90 : 40)));
        for (let k = 0; k < newCards.length; k++) {
          play('flip');
          slots[k]?.classList.remove('down');
          await guard(sleep(dur(newCards.length > 1 ? 110 : 60)));
        }
        await guard(sleep(dur(420)));                  // let the last card finish turning
        written.set(board, boardMarkup(f));             // the DOM already shows this board: no rebuild
        paint(vs, f);
        if (runout) { updateEquities(vs, f); await guard(sleep(dur(f.board.length === 5 ? 500 : 900))); }
        else await guard(sleep(dur(80)));
        break;
      }
      case 'run2': {
        paint(vs, f);
        const row = el('tvBoard2');
        const cards = [...row.querySelectorAll('.card')];
        const from = Math.max(0, h.runFrom || 0);
        cards.forEach((c, k) => { if (k >= from) c.classList.add('down'); });
        for (let k = from; k < cards.length; k++) { play('flip'); cards[k].classList.remove('down'); await guard(sleep(dur(320))); }
        await guard(sleep(dur(400)));
        break;
      }
      case 'refund': {
        play('chip', { count: 2 });
        betLabel(seat).classList.remove('show');
        const back = await guard(departTo(betEl(seat), seatPoint(seat), { s1: 0.7 }));
        paint(vs, f);
        back?.cancel();
        break;
      }
      case 'payout': {
        if (!shown.showdownDone) { await guard(showdown(vs, prev)); shown.showdownDone = true; }
        play('collect');
        const from = centerOf(el('tvPotChips'));
        paint(vs, f);
        await guard(fly(chipsHTML(h.amount, { max: 8 }), from, seatPoint(seat), { scaleTo: 0.72, fade: true, duration: travel(Math.hypot(seatPoint(seat).x - from.x, seatPoint(seat).y - from.y), 380, 620) }));
        bump(seat === 0 ? part(0, '.hero-plate') : seatEl(seat), 0.05);
        if (seat === 0) play('win');
        break;
      }
      case 'squid-payout': {
        play('squid');
        const a = seatPoint(h.from), b = seatPoint(seat), modelled = document.documentElement.classList.contains('squid-on');
        const heading = modelled ? Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI + 58 : 0;   // the model swims nose first
        await guard(fly('<i class="ico squid squid-fly"></i>', a, b, { duration: modelled ? 640 : 520, rotate: heading, rotateTo: heading, scaleFrom: modelled ? 0.82 : 1 }));
        paint(vs, f);
        break;
      }
      default: paint(vs, f);
    }
  }

  function centerOf(node) {
    const r = node.getBoundingClientRect(), s = stage.getBoundingClientRect();
    const scale = s.width / layout.W;
    return { x: (r.left + r.width / 2 - s.left) / scale, y: (r.top + r.height / 2 - s.top) / scale };
  }

  async function revealContenders(vs, frame) {
    const game = vs.game;
    const contenders = frame.folded.map((f, s) => f ? -1 : s).filter(s => s >= 0 && game.players[s].hole?.length === 2);
    let flipped = false;
    for (const s of contenders) if (!shown.revealed.has(s)) { shown.revealed.add(s); flipped = true; }
    if (flipped) { play('flip'); paint(vs, frame); flipOpen(contenders); await guard(sleep(dur(450))); }
    updateEquities(vs, frame);
    await guard(sleep(dur(700)));
  }

  function flipOpen(seats) {
    for (const s of seats) {
      if (s === 0) continue;
      const cards = seatEl(s).querySelectorAll('.hole .card');
      cards.forEach(c => { c.classList.add('down'); requestAnimationFrame(() => requestAnimationFrame(() => c.classList.remove('down'))); });
    }
  }

  function updateEquities(vs, frame) {
    const game = vs.game;
    const contenders = frame.folded.map((f, s) => f ? -1 : s).filter(s => s >= 0 && game.players[s].hole?.length === 2);
    for (let s = 0; s < 8; s++) seatEl(s).querySelectorAll('.equity-tag').forEach(n => n.remove());
    if (contenders.length < 2 || frame.board.length >= 5) return;
    const eq = showdownEquity(contenders.map(s => game.players[s].hole), frame.board, [], { samples: 3000 });
    contenders.forEach((s, i) => {
      const target = s === 0 ? el('tvHero').querySelector('.hero-plate') : seatEl(s).querySelector('.plate');
      target?.insertAdjacentHTML('beforeend', `<span class="equity-tag"><i>Equity</i>${(eq[i] * 100).toFixed(eq[i] > 0.995 || eq[i] < 0.005 ? 0 : 1)}%</span>`);
    });
  }

  async function showdown(vs, frame) {
    const game = vs.game, result = game.result;
    if (!result) return;
    // the dealer draws back and turns to whoever takes the pot: the middle of the table now belongs to the hands and the result
    const honour = result.winners?.find(w => w.seat === 0) || [...(result.winners || [])].sort((a, b) => b.amount - a.amount)[0];
    arm.bow(honour ? seatPoint(honour.seat) : null);
    for (let s = 0; s < 8; s++) seatEl(s).querySelector('.equity-tag')?.remove();
    if (result.showdown) {
      const contenders = frame.folded.map((f, s) => f ? -1 : s).filter(s => s >= 0 && game.players[s].hole?.length === 2);
      const fresh = contenders.filter(s => !shown.revealed.has(s));
      for (const s of contenders) shown.revealed.add(s);
      if (fresh.length) { play('flip'); paint(vs, frame); flipOpen(fresh); await guard(sleep(dur(520))); }
      // highlight the winning five on the first board
      const mainWinners = result.pots?.[0]?.winners || [];
      const best = new Set();
      for (const s of mainWinners) for (const c of bestFive([...game.players[s].hole, ...game.board])) best.add(c);
      let run2 = null;
      if (result.runs?.[1]) {
        run2 = new Set();
        for (const s of result.runs[1].pots?.[0]?.winners || []) for (const c of bestFive([...game.players[s].hole, ...result.runs[1].board])) run2.add(c);
      }
      const hl = best; hl.run2 = run2;
      shown.highlight = hl; shown.winners = new Set(mainWinners);
      shown.handNames = new Map(contenders.map(s => [s, result.evaluations?.find(e => e.seat === s)]));
      paintBoard(frame);
      applyShowdownMarks();
      await guard(sleep(dur(650)));
    }
    banner(vs);
  }

  function applyShowdownMarks() {
    if (!shown.highlight) return;
    for (const [s, ev] of shown.handNames || []) {
      const cards = s === 0 ? el('tvHero').querySelectorAll('.hero-cards .card') : seatEl(s).querySelectorAll('.hole .card');
      cards.forEach(c => { const card = Number(c.dataset.card); c.classList.toggle('win', shown.highlight.has(card) && shown.winners.has(s)); c.classList.toggle('dim', !(shown.winners.has(s) && shown.highlight.has(card))); });
      // the hand's name is written on the plate's action line, ahead of the slot, so the last action gives the line up (css/seats.css)
      if (ev && s !== 0 && !seatEl(s).querySelector('.hand-name')) seatEl(s).querySelector('.bubble-slot').insertAdjacentHTML('beforebegin', `<div class="hand-name${(ev.description || ev.name).length > 22 ? ' long' : ''}">${esc(ev.description || ev.name)}</div>`);
      if (s === 0 && ev) { const st = el('tvHero').querySelector('.strength'); if (st) st.textContent = ev.description || ev.name; }
    }
  }

  function banner(vs) {
    const game = vs.game, result = game.result;
    if (!result) return;
    const node = el('tvBanner');
    const top = [...(result.winners || [])].sort((a, b) => b.amount - a.amount)[0];
    if (!top) { node.hidden = true; return; }
    const heroWin = result.winners.find(w => w.seat === 0);
    const ev = result.evaluations?.find(e => e.seat === top.seat);
    const title = heroWin ? `你赢得 ${money(heroWin.amount)}` : `${game.players[top.seat].name} 赢得 ${money(top.amount)}`;
    const split = result.winners.length > 1 ? ` · ${result.runTwice ? 'Run it twice · Split pot' : 'Split pot'}` : '';
    const sub = result.showdown ? `${ev?.description || ''}${split}` : '其他玩家 fold';
    node.innerHTML = `<div class="title">${esc(title)}</div><div class="sub">${esc(sub)}</div>`;
    node.classList.toggle('quiet', !result.showdown && (result.totalPot || 0) < 15 * game.bigBlind);
    node.hidden = false;
    for (const w of result.winners) seatEl(w.seat).classList.add('winner');
  }

  function resetHandVisuals() {
    el('tvBanner').hidden = true;
    arm.rest();
    shown.heroDown = false;
    for (let s = 0; s < 8; s++) {
      const n = seatEl(s); n.classList.remove('winner', 'showdown'); n.querySelector('.hand-name')?.remove(); n.querySelector('.equity-tag')?.remove();
      const cards = s === 0 ? part(0, '.hero-cards') : part(s, '.hole');
      if (cards) { cards.innerHTML = ''; forget(cards); }
    }
    for (let s = 0; s < 8; s++) { betEl(s)?.getAnimations().forEach(a => a.cancel()); betLabel(s)?.classList.remove('show'); }
    fx.innerHTML = '';
  }

  // ------------------------------------------------------------ pump
  const keyOf = game => `${game.sessionKey || ''}|${game.handNo}|${game.button}|${(game.startingStacks || []).join(',')}`;

  async function pump() {
    if (pumping) return;
    pumping = true;
    try {
      for (let guard = 0; guard < 2000; guard++) {
        const vs = latest;
        if (!vs) break;
        const game = vs.game;
        const key = keyOf(game);
        const frames = handFrames(game);
        if (key !== shown.key || shown.index > frames.length - 1) {
          resetHandVisuals();
          shown.key = key; shown.index = 0; shown.revealed = new Set([0]); shown.showdownDone = false; shown.frames = frames;
          shown.highlight = null; shown.winners = null; shown.handNames = null;
          onFrame?.(0, frames.length - 1);
          if (game.handNo === 0) { shown.dealt = new Set(); paint(vs, frames[0]); break; }
          paint(vs, frames[0]);
          try {
            if (game.street !== 'complete' || frames.length < 40) {
              const fresh = vs.freshHand !== false;
              if (fresh) await animateDeal(vs); else shown.dealt = new Set([0, 1, 2, 3, 4, 5, 6, 7]);
            } else shown.dealt = new Set([0, 1, 2, 3, 4, 5, 6, 7]);
          } catch (error) { if (error === STALE) continue; throw error; }
          paint(vs, frames[0]);
          continue;
        }
        shown.frames = frames;
        if (shown.index < frames.length - 1) {
          const next = shown.index + 1;
          try {
            if (animationsOn() && speed() > 0.2) await animateEvent(vs, frames, next);
            else { if (frames[next].event?.type === 'payout' && !shown.showdownDone) { await showdown(vs, frames[next - 1]); shown.showdownDone = true; } paint(vs, frames[next]); }
          } catch (error) { if (error === STALE) continue; throw error; }
          shown.index = next;
          onFrame?.(next, frames.length - 1);
          continue;
        }
        paint(vs, frames[shown.index]);
        if (game.street === 'complete' && game.result && !shown.showdownDone) {
          try { await showdown(vs, frames[shown.index]); shown.showdownDone = true; } catch (error) { if (error === STALE) continue; throw error; }
        }
        break;
      }
    } catch (error) {
      console.error('table animation error', error);
    } finally {
      pumping = false;
      if (latest && (keyOf(latest.game) !== shown.key || shown.index < handFrames(latest.game).length - 1)) { pump(); return; }
      const waiters = idleWaiters; idleWaiters = [];
      waiters.forEach(fn => fn());
    }
  }

  let onFrame = null;
  return {
    update(vs) { latest = vs; if (!pumping) pump(); else if (shown.frames) paintLive(vs); },
    live(vs) { latest = vs; if (!pumping) paintLive(vs); },
    idle() { return pumping || (latest && shown.index < handFrames(latest.game).length - 1) ? new Promise(r => idleWaiters.push(r)) : Promise.resolve(); },
    onFrame(fn) { onFrame = fn; },
    shownIndex: () => shown.index,
    resize(host) {
      const w = host.clientWidth, h = host.clientHeight;
      if (!w || !h) return;
      const want = h / w > 1.12 && w < 820 ? LAYOUTS.tall : LAYOUTS.wide;
      if (want !== layout) {
        layout = want; build();
        if (latest && shown.frames) { shown.dealt = new Set([0, 1, 2, 3, 4, 5, 6, 7]); paint(latest, shown.frames[Math.min(shown.index, shown.frames.length - 1)]); }
      }
      const scale = Math.min(w / layout.W, h / layout.H);
      stage.style.width = layout.W + 'px'; stage.style.height = layout.H + 'px';
      stage.style.setProperty('--stage-scale', Math.max(0.3, scale).toFixed(4));
    },
  };
}
