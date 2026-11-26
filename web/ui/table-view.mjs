// The live table: a CSS-3D felt with 2D overlays positioned by the same projection maths.
// Every history event becomes an animation (deal, bet, collect, board, fold, showdown, payout).
// The view never decides game logic; it only animates frames rebuilt from the public history.

import { cardHTML, chipsHTML, esc, money, initials, toneOf, positionName, actionLabel, sleep } from './format.mjs';
import { handFrames, isRunout } from './frames.mjs';
import { describeScore, scoreCards, bestFive, className, classOf } from '../core/cards.mjs';
import { showdownEquity } from '../core/equity.mjs';

// Two stage designs: a wide oval for desktops/landscape and a tall oval for phones in portrait.
export const LAYOUTS = {
  wide: { name: 'wide', W: 1120, H: 690, cx: 560, cy: 333, hw: 450, hh: 220, tilt: 33, d: 1250, oy: 0.34,
    angles: [90, 146, 187, 230, 270, 310, 353, 34], seatR: [1.01, 1.12], heroY: 610, heroCards: { x: 492, y: 612 }, messageY: 432, betTop: [0.5, 0.3], betSide: [0.62, 0.56] },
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
    const bet = seat === 0 ? project(0, L.hh * 0.6) : besideBoard ? project(L.hw * 0.6 * c, -L.hh * 0.25) : project(L.hw * bx * c, L.hh * by * s);
    const dealer = seat === 0 ? project(-L.hw * 0.26, L.hh * 0.74) : project(L.hw * 0.79 * Math.cos(a + 0.21), L.hh * 0.76 * Math.sin(a + 0.21));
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
  function build() {
    G = geometry(layout); GEOMETRY = G.seats; POT = G.POT; BOARD = G.BOARD; DECK = G.DECK; HERO_CARDS = G.HERO_CARDS;
    stage.classList.toggle('tall', layout.name === 'tall');
    stage.innerHTML = `
    <div class="scene">
      <div class="room-glow"></div>
      <div class="table-plane">
        <div class="table-shadow"></div><div class="table-rail"></div><div class="table-inlay"></div>
        <div class="table-felt"><div class="felt-line"></div><div class="felt-logo">RIVER LAB<small>THE THINKING TABLE</small></div></div>
      </div>
    </div>
    <div class="overlay" id="tvOverlay">
      <div class="dealer-btn" id="tvDealer">D</div>
      <div class="pot-zone" id="tvPot" style="left:${POT.x}px;top:${POT.y}px"><div class="chips" id="tvPotChips" style="position:relative"></div><div class="pot-label" id="tvPotLabel">底池 <b>0</b><small></small></div><div class="side-pots" id="tvSidePots"></div></div>
      <div class="board" id="tvBoard" style="left:${BOARD.x}px;top:${BOARD.y}px"></div>
      <div class="board board-run2" id="tvBoard2" style="left:${BOARD.x}px;top:${BOARD.y + (layout.name === 'tall' ? 84 : 98)}px" hidden></div>
      <div class="table-message" id="tvMessage" style="top:${layout.messageY}px"></div>
      <div class="winner-banner" id="tvBanner" style="top:${BOARD.y - (layout.name === 'tall' ? 112 : 104)}px" hidden></div>
      ${GEOMETRY.map((g, seat) => `<div class="chips" data-bet="${seat}" style="left:${g.bet.x - 15}px;top:${g.bet.y - 20}px"></div><div class="bet-label" data-betlabel="${seat}" style="left:${g.bet.x}px;top:${g.bet.y + 2}px" hidden></div>`).join('')}
      ${GEOMETRY.slice(1).map((g, i) => `<div class="seat ${g.side}" data-seat="${i + 1}" style="left:${g.avatar.x}px;top:${g.avatar.y}px;--s:${g.scale.toFixed(3)}"></div>`).join('')}
      <div class="hero-seat" id="tvHero" style="top:${layout.heroY}px"></div>
    </div>
    <div class="fx-layer" id="tvFx"></div>`;
    overlay = el('tvOverlay'); fx = el('tvFx');
    overlay.addEventListener('click', e => { const s = e.target.closest('[data-seat]'); if (s) onSeatClick?.(Number(s.dataset.seat)); });
  }
  const el = id => stage.querySelector('#' + id);
  let overlay = null, fx = null;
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
  const animationsOn = () => settings?.animations?.() !== false && !document.hidden;
  const dur = ms => Math.round(ms * speed());
  const play = (name, opts) => sound?.play(name, opts);

  function fly(html, from, to, { duration = 300, cls = '', rotate = 0, scaleFrom = 1, scaleTo = 1, fade = false, delay = 0 } = {}) {
    if (!animationsOn()) return Promise.resolve();
    const node = document.createElement('div');
    node.className = `fly ${cls}`;
    node.innerHTML = html;
    fx.appendChild(node);
    const w = node.offsetWidth / 2, h = node.offsetHeight / 2;
    const anim = node.animate([
      { transform: `translate(${from.x - w}px, ${from.y - h}px) rotate(${rotate}deg) scale(${scaleFrom})`, opacity: 1 },
      { transform: `translate(${to.x - w}px, ${to.y - h}px) rotate(0deg) scale(${scaleTo})`, opacity: fade ? 0 : 1 },
    ], { duration: dur(duration), delay: dur(delay), easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' });
    return anim.finished.catch(() => {}).then(() => node.remove());
  }

  function seatPoint(seat) { return seat === 0 ? { x: layout.W / 2, y: layout.heroY - 10 } : GEOMETRY[seat].avatar; }
  function holePoint(seat) {
    if (seat === 0) return HERO_CARDS;
    const g = GEOMETRY[seat];
    return { x: g.avatar.x, y: g.avatar.y - 30 * g.scale };
  }

  // ------------------------------------------------------------ painting (static)
  function heroStrength(game, frame) {
    const hole = game.players[0].hole || [];
    if (hole.length !== 2) return '';
    const board = frame.board || [];
    if (board.length >= 3) return describeScore(scoreCards([...hole, ...board]));
    return className(classOf(hole[0], hole[1]));
  }

  function seatHTML(game, frame, seat, vs) {
    const p = game.players[seat];
    const tone = toneOf(p);
    const ini = initials(p.name);
    const pos = positionName(game.button, seat);
    const posTag = seat === game.smallBlindSeat ? '<span class="pos-tag sb">SB</span>' : seat === game.bigBlindSeat ? '<span class="pos-tag bb">BB</span>' : seat === game.straddleSeat ? '<span class="pos-tag str">STR</span>' : pos === 'BTN' ? '<span class="pos-tag">BTN</span>' : '';
    const squid = game.squidMode && game.squidCounts?.[seat] > 0 ? `<span class="squid-tag">🦑${game.squidCounts[seat]}</span>` : '';
    const human = vs.humans?.[seat] ? `<span class="human-tag">${vs.connected?.[seat] === false ? '离线' : '玩家'}</span>` : '';
    const stack = frame.allIn[seat] && frame.stacks[seat] === 0 && !frame.complete ? '<div class="stack allin">ALL-IN</div>' : `<div class="stack num">${money(frame.stacks[seat])}</div>`;
    const reveal = shown.revealed.has(seat) && p.hole?.length === 2;
    const holeHTML = !frame.folded[seat] && game.handNo > 0 && shown.dealt?.has(seat)
      ? (reveal ? p.hole.map(c => cardHTML(c)) : [cardHTML(0, { down: true }), cardHTML(0, { down: true })]).join('')
      : '';
    const last = frame.last[seat];
    const bubble = last && !frame.complete && last.type !== 'blind' ? `<div class="bubble ${last.type === 'raise' ? (last.allIn ? 'allin' : 'raise') : last.type === 'call' && last.allIn ? 'allin' : last.type}">${esc(actionLabel(last, { short: true }))}</div>` : '';
    return `<div class="hole">${holeHTML}</div>
      <div class="avatar-wrap"><div class="ring"></div><div class="avatar ${ini.cjk ? 'cjk' : ''}" style="--tone:${esc(tone)}">${esc(ini.text)}</div>${squid}</div>
      <div class="plate"><div class="name">${esc(p.name)} ${posTag}${human}</div>${stack}</div>${bubble}`;
  }

  function heroHTML(game, frame, vs) {
    const p = game.players[0];
    const reveal = (p.hole || []).length === 2 && shown.dealt?.has(0);
    const cards = reveal ? p.hole.map(c => cardHTML(c, { cls: '' })).join('') : '';
    const pos = positionName(game.button, 0);
    const posTag = 0 === game.smallBlindSeat ? 'SB' : 0 === game.bigBlindSeat ? 'BB' : 0 === game.straddleSeat ? 'STR' : pos;
    const last = frame.last[0];
    const bubble = last && !frame.complete && last.type !== 'blind' ? `<div class="bubble ${last.type === 'raise' ? (last.allIn ? 'allin' : 'raise') : last.type}">${esc(actionLabel(last, { short: true }))}</div>` : '';
    const squid = game.squidMode && game.squidCounts?.[0] > 0 ? `<span class="squid-tag" style="right:-8px;top:-8px">🦑${game.squidCounts[0]}</span>` : '';
    const stack = frame.allIn[0] && frame.stacks[0] === 0 && !frame.complete ? '<span style="color:var(--coral);letter-spacing:.08em;font-size:16px">ALL-IN</span>' : money(frame.stacks[0]);
    return `<div class="hero-cards ${frame.folded[0] ? 'folded' : ''}">${cards}</div>
      <div class="hero-plate">${squid}<div class="who">${esc(p.name === '你' ? '你 · HERO' : p.name)} <span class="pos-tag ${['SB', 'BB', 'STR'].includes(posTag) ? posTag.toLowerCase() : ''}">${posTag}</span></div>
      <div class="stack num">${stack}</div><div class="strength">${esc(reveal ? heroStrength(game, frame) : '')}</div>
      <div class="hero-timer" hidden><i></i></div></div>${bubble}`;
  }

  function paint(vs, frame) {
    const game = vs.game;
    for (let seat = 1; seat < 8; seat++) {
      const node = seatEl(seat);
      node.innerHTML = seatHTML(game, frame, seat, vs);
      node.classList.toggle('folded', frame.folded[seat]);
      node.classList.toggle('showdown', shown.revealed.has(seat) && !frame.folded[seat]);
      node.title = vs.seatTitles?.[seat] || '';
    }
    const hero = el('tvHero');
    hero.innerHTML = heroHTML(game, frame, vs);
    // bets
    for (let seat = 0; seat < 8; seat++) paintBet(seat, frame.bets[seat]);
    // pot: chips in the middle exclude bets still in front of players
    const middle = frame.pot - frame.bets.reduce((a, b) => a + b, 0);
    el('tvPotChips').innerHTML = middle > 0 ? chipsHTML(middle, { max: 12 }) : '';
    const total = frame.complete ? 0 : frame.pot;
    el('tvPotLabel').innerHTML = `底池 <b class="num">${money(total || (game.result?.totalPot && frame.complete ? game.result.totalPot : 0))}</b><small>${total ? (total / game.bigBlind).toFixed(1) + ' BB' : ''}</small>`;
    el('tvPot').style.opacity = total || frame.complete ? 1 : 0.0;
    paintBoard(frame);
    applyShowdownMarks();
    // dealer button
    const d = GEOMETRY[game.button]?.dealer;
    if (d) { const b = el('tvDealer'); b.style.left = d.x + 'px'; b.style.top = d.y + 'px'; }
    paintLive(vs);
  }

  function paintBet(seat, amount) {
    const node = betEl(seat), label = betLabel(seat);
    node.innerHTML = amount > 0 ? chipsHTML(amount) : '';
    label.hidden = !(amount > 0);
    if (amount > 0) label.textContent = money(amount);
  }

  function paintBoard(frame, { highlight = shown.highlight } = {}) {
    const board = el('tvBoard');
    const cards = Array.from({ length: 5 }, (_, i) => frame.board[i]);
    board.innerHTML = cards.map(c => c === undefined ? cardHTML(undefined) : cardHTML(c, { cls: highlight ? (highlight.has(c) ? 'win' : 'dim') : '' })).join('');
    const b2 = el('tvBoard2');
    if (frame.board2) {
      b2.hidden = false;
      b2.innerHTML = `<span class="board-label">第二次</span>` + frame.board2.map(c => cardHTML(c, { cls: highlight?.run2 ? (highlight.run2.has(c) ? 'win' : 'dim') : '' })).join('');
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
      const old = node.querySelector('.bubble.thinking');
      if (active && vs.thinking?.seat === seat && seat !== 0) {
        if (!old) {
          node.querySelector('.bubble')?.remove();
          node.insertAdjacentHTML('beforeend', `<div class="bubble thinking"><span class="tl">${esc(vs.thinking.label || '思考中')}</span><span class="thinking-dots"><i></i><i></i><i></i></span></div>`);
        } else old.querySelector('.tl').textContent = vs.thinking.label || '思考中';
      } else old?.remove();
    }
    const msg = el('tvMessage');
    let text = '';
    if (game.handNo === 0) text = vs.lobbyMessage || '等待开始';
    else if (!caughtUp) text = '';
    else if (game.street === 'complete') text = '';
    else if (game.street === 'runout') text = '全下 · 协商发牌中';
    else if (game.actor === 0) text = '';
    else if (game.actor >= 0 && !vs.thinking) text = `${esc(game.players[game.actor].name)} 行动中…`;
    msg.innerHTML = text;
    msg.style.opacity = text ? 1 : 0;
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
    const game = vs.game;
    shown.dealt = new Set();
    if (!animationsOn()) { for (let s = 0; s < 8; s++) shown.dealt.add(s); return; }
    play('shuffle');
    await guard(sleep(dur(260)));
    const order = [], dealKey = shown.key;
    for (let r = 0; r < 2; r++) for (let j = 1; j <= 8; j++) order.push((game.button + j) % 8);
    const flights = order.map((seat, i) => {
      const to = holePoint(seat);
      return sleep(dur(i * 55)).then(() => {
        play('deal', { pan: (to.x - 560) / 560 });
        return fly(cardHTML(0, { down: true }), DECK, to, { duration: 300, cls: seat === 0 ? 'hero' : '', rotate: -18, scaleFrom: 0.6 }).then(() => {
          if (i >= 8 && shown.key === dealKey) { shown.dealt.add(seat); refreshSeat(vs, seat); }
        });
      });
    });
    await guard(Promise.all(flights));
    // hero flip
    const hero = el('tvHero').querySelector('.hero-cards');
    if (hero) {
      hero.innerHTML = game.players[0].hole.map(c => cardHTML(c, { down: true })).join('');
      await guard(sleep(30));
      play('flip');
      hero.querySelectorAll('.card').forEach((c, i) => setTimeout(() => c.classList.remove('down'), dur(i * 90)));
      await guard(sleep(dur(420)));
    }
  }

  function refreshSeat(vs, seat) {
    const frame = shown.frames?.[shown.index + 1] || shown.frames?.at(-1);
    if (!frame) return;
    if (seat === 0) el('tvHero').innerHTML = heroHTML(vs.game, frame, vs);
    else seatEl(seat).innerHTML = seatHTML(vs.game, frame, seat, vs);
  }

  async function animateEvent(vs, frames, i) {
    const f = frames[i], prev = frames[i - 1], h = f.event, game = vs.game;
    const seat = h.seat;
    switch (h.type) {
      case 'blind': case 'call': case 'raise': {
        const allin = h.allIn;
        if (allin && h.type !== 'blind') play('allin'); else play('chip', { count: Math.max(1, Math.min(6, Math.round(Math.log2(1 + h.amount / Math.max(1, game.bigBlind))) + 1)) });
        await guard(fly(chipsHTML(Math.max(h.amount, 10), { max: 4 }), seatPoint(seat), { x: GEOMETRY[seat].bet.x, y: GEOMETRY[seat].bet.y - 8 }, { duration: 260 }));
        paint(vs, f);
        if (allin && h.type !== 'blind') await guard(sleep(dur(260)));
        break;
      }
      case 'check': play('check'); paint(vs, f); await guard(sleep(dur(220))); break;
      case 'fold': {
        play('fold');
        if (seat !== 0 && animationsOn()) {
          const from = holePoint(seat);
          paint(vs, f);
          await guard(fly(cardHTML(0, { down: true }) + cardHTML(0, { down: true }), from, { x: POT.x, y: POT.y + 40 }, { duration: 320, fade: true, scaleTo: 0.7 }));
        } else { paint(vs, f); await guard(sleep(dur(160))); }
        break;
      }
      case 'street': {
        // collect bets into the pot
        const bettors = prev.bets.map((b, s) => b > 0 ? s : -1).filter(s => s >= 0);
        if (bettors.length) {
          play('collect');
          const flights = bettors.map(s => fly(chipsHTML(prev.bets[s], { max: 5 }), { x: GEOMETRY[s].bet.x, y: GEOMETRY[s].bet.y - 8 }, POT, { duration: 320 }));
          for (const s of bettors) paintBet(s, 0);
          await guard(Promise.all(flights));
        }
        // all-in runout: players table their hands, show equities
        const runout = isRunout(prev) && game.street === 'complete' && game.result?.showdown;
        if (runout) await guard(revealContenders(vs, prev, f));
        // deal the new board cards
        const newCards = f.board.slice(prev.board.length);
        const temp = { ...f, board: prev.board };
        paint(vs, temp);
        for (let k = 0; k < newCards.length; k++) {
          const index = prev.board.length + k;
          const slot = el('tvBoard').children[index];
          const target = slot ? centerOf(slot) : BOARD;
          play('deal');
          await guard(fly(cardHTML(newCards[k], { down: true }), DECK, target, { duration: 260, cls: 'board', rotate: -8, scaleFrom: 0.7 }));
          if (slot) { slot.outerHTML = cardHTML(newCards[k], { down: true }); }
          const placed = el('tvBoard').children[index];
          await guard(sleep(16));
          play('flip');
          placed?.classList.remove('down');
          await guard(sleep(dur(newCards.length === 3 ? 140 : 260)));
        }
        paint(vs, f);
        if (runout) { updateEquities(vs, f); await guard(sleep(dur(f.board.length === 5 ? 500 : 900))); }
        else await guard(sleep(dur(120)));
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
        await guard(fly(chipsHTML(h.amount, { max: 4 }), { x: GEOMETRY[seat].bet.x, y: GEOMETRY[seat].bet.y - 8 }, seatPoint(seat), { duration: 260 }));
        paint(vs, f);
        break;
      }
      case 'payout': {
        if (!shown.showdownDone) { await guard(showdown(vs, prev)); shown.showdownDone = true; }
        play('collect');
        await guard(fly(chipsHTML(h.amount, { max: 8 }), POT, seatPoint(seat), { duration: 480 }));
        paint(vs, f);
        if (seat === 0) play('win');
        break;
      }
      case 'squid-payout': {
        play('squid');
        await guard(fly('<div style="font-size:26px">🦑</div>', seatPoint(h.from), seatPoint(seat), { duration: 520 }));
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
      target?.insertAdjacentHTML('beforeend', `<span class="equity-tag" style="${s === 0 ? 'top:-14px;bottom:auto' : ''}">胜率 ${(eq[i] * 100).toFixed(eq[i] > 0.995 || eq[i] < 0.005 ? 0 : 1)}%</span>`);
    });
  }

  async function showdown(vs, frame) {
    const game = vs.game, result = game.result;
    if (!result) return;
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
      if (ev && s !== 0 && !seatEl(s).querySelector('.hand-name')) seatEl(s).insertAdjacentHTML('beforeend', `<div class="hand-name">${esc(ev.description || ev.name)}</div>`);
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
    const split = result.winners.length > 1 ? ` · ${result.runTwice ? '发两次分池' : '分池'}` : '';
    const sub = result.showdown ? `${ev?.description || ''}${split}` : '其他玩家弃牌';
    node.innerHTML = `<div class="title">${esc(title)}</div><div class="sub">${esc(sub)}</div>`;
    node.hidden = false;
    for (const w of result.winners) seatEl(w.seat).classList.add('winner');
  }

  function resetHandVisuals() {
    el('tvBanner').hidden = true;
    for (let s = 0; s < 8; s++) { const n = seatEl(s); n.classList.remove('winner', 'showdown'); n.querySelector('.hand-name')?.remove(); n.querySelector('.equity-tag')?.remove(); }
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
