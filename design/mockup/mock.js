// Static mockup helper: lays the seats out with the same projection the game uses
// (web/ui/table-view.mjs, LAYOUTS.wide), so what you see here is what the real table can do.
const L = { W: 1120, H: 690, cx: 560, cy: 333, hw: 450, hh: 220, tilt: 24, d: 1500, oy: 0.34,
  angles: [90, 146, 187, 230, 270, 310, 353, 34], seatR: [1.01, 1.12], betTop: [0.5, 0.3], betSide: [0.62, 0.56] };

function geometry() {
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
    const bet = seat === 0 ? project(L.hw * 0.23, L.hh * 0.6) : project(L.hw * bx * c, L.hh * by * s);
    const dealer = seat === 0 ? project(-L.hw * 0.26, L.hh * 0.74) : project(L.hw * 0.79 * Math.cos(a + 0.21), L.hh * 0.76 * Math.sin(a + 0.21));
    const side = c < -0.35 ? 'left' : c > 0.35 ? 'right' : 'top';
    const hole = project(L.hw * (top ? 0.8 : 0.75) * c, L.hh * (top ? 0.72 : 0.7) * s);
    return { avatar, bet, dealer, side, hole, scale: Math.max(0.9, Math.min(1.03, Math.pow(avatar.k, 1.7))), lift: side !== 'top' && s < -0.45 };
  });
  return { seats, project, POT: project(0, L.hh * 0.42), BOARD: project(0, L.hh * 0.06) };
}

const SUITS = 'shdc';
function card(code, { cls = '', down = false } = {}) {
  if (!code) return `<span class="card empty ${cls}"></span>`;
  if (down) return `<span class="card down ${cls}"><span class="back"></span></span>`;
  const rank = code.slice(0, -1), s = SUITS.indexOf(code.slice(-1)), ten = rank === '10' ? 'ten' : '';
  return `<span class="card s-${s} ${s === 1 || s === 2 ? 'red' : ''} ${cls}"><span class="face">`
    + `<span class="rank ${ten}">${rank}</span><span class="pip"></span><span class="big"></span>`
    + `<span class="rank2 ${ten}">${rank}</span><span class="pip2"></span></span></span>`;
}
const chips = (list, col = 0) => list.map((c, i) => `<i class="chip ${c}" style="--i:${i};--col:${col}"></i>`).join('');

const PLAYERS = [
  null,
  { name: 'Tom Dwan', mono: 'TD', pos: 'SB', stack: '268,300', tone: '#e67e5f', state: 'folded' },
  { name: '谈轩 Tan Xuan', mono: '谈', cjk: true, pos: 'BB', stack: '408,600', tone: '#e0a958', cards: true, bubble: ['check', 'Check'] },
  { name: 'Limitless', mono: 'LI', pos: 'STR', stack: '199,600', tone: '#7ea8e0', state: 'folded' },
  { name: 'ST Wang', mono: 'SW', pos: 'UTG', stack: '200,000', tone: '#8cc7a1', state: 'folded' },
  { name: '王烨 Wang Ye', mono: '王', cjk: true, pos: 'LJ', stack: '174,900', tone: '#c496d8', cards: true, bubble: ['raise', 'Bet', '8,500'], bet: ['c5k', 'c1k', 'c1k', 'c1k', 'c500'], betText: '8,500' },
  { name: '臧书奴 Aaron', mono: '臧', cjk: true, pos: 'HJ', stack: '154,900', tone: '#7ab8c9', state: 'folded' },
  { name: 'Elton Tsang', mono: 'ET', pos: 'CO', stack: '305,700', tone: '#d98cb3', state: 'folded' },
];

function render() {
  const G = geometry(), o = document.getElementById('overlay');
  let html = '';
  html += `<div class="board" style="left:${G.BOARD.x}px;top:${G.BOARD.y}px">${card('Ks')}${card('7d')}${card('2s')}${card()}${card()}</div>`;
  html += `<div class="pot-zone" style="left:${G.POT.x}px;top:${G.POT.y}px"><div class="chips">${chips(['c5k', 'c5k', 'c1k'], 0)}${chips(['c1k', 'c1k', 'c100'], 1)}</div>`
    + `<div class="pot-label"><span>POT</span><b>21,600</b><small>108 BB</small></div></div>`;
  const d = G.seats[0].dealer;
  html += `<div class="dealer-btn" style="left:${d.x}px;top:${d.y}px">D</div>`;
  PLAYERS.forEach((p, seat) => {
    if (!p) return;
    const g = G.seats[seat];
    if (p.bet) html += `<div class="chips" style="left:${g.bet.x - 15}px;top:${g.bet.y - 20}px">${chips(p.bet)}</div><div class="bet-label" style="left:${g.bet.x}px;top:${g.bet.y + 6}px">${p.betText}</div>`;
    if (p.cards) html += `<div class="hole" style="left:${g.hole.x}px;top:${g.hole.y}px;--s:${g.scale.toFixed(3)}">${card('x', { down: true })}${card('x', { down: true })}</div>`;
    const bubble = p.bubble ? `<div class="bubble ${p.bubble[0]}">${p.bubble[1]}${p.bubble[2] ? `<b>${p.bubble[2]}</b>` : ''}</div>` : '';
    html += `<div class="seat ${g.side} ${p.state || ''}" style="left:${g.avatar.x}px;top:${g.avatar.y}px;--s:${g.scale.toFixed(3)};--tone:${p.tone}${g.lift ? ';--ay:-88%' : ''}">`
      + `<div class="avatar-wrap"><div class="avatar ${p.cjk ? 'cjk' : ''}">${p.mono}</div></div>`
      + `<div class="plate"><div class="name">${p.name}<span class="pos">${p.pos}</span></div><div class="stack"><i class="coin"></i>${p.stack}</div></div>`
      + `<div class="bubble-slot">${bubble}</div></div>`;
  });
  html += `<div class="hero-seat active"><div class="hero-cards">${card('As')}${card('Qs')}</div>`
    + `<div class="hero-plate"><div class="who">你<span class="pos">BTN</span><i class="token" title="鱿鱼">鱿</i><i class="token" title="鱿鱼">鱿</i></div><div class="stack"><i class="coin"></i>235,200</div><div class="strength">Nut flush draw · 9 outs</div><i class="timer"></i></div></div>`;
  o.innerHTML = html;
  const hand = document.getElementById('lessonHand');
  if (hand) hand.innerHTML = card('As', { cls: 'sm' }) + card('Qs', { cls: 'sm' });
}

function fit() {
  const bar = document.querySelector('.mock-bar'), frame = document.getElementById('frame'), board = document.getElementById('artboard');
  const s = Math.min(window.innerWidth / 1440, (window.innerHeight - bar.offsetHeight) / 900);
  board.style.transform = `scale(${s})`;
  frame.style.width = `${1440 * s}px`; frame.style.height = `${900 * s}px`;
  const host = document.getElementById('stageHost');
  document.getElementById('stage').style.setProperty('--stage-scale', Math.min(host.clientWidth / L.W, host.clientHeight / L.H).toFixed(4));
}

document.querySelectorAll('[data-felt]').forEach(b => b.addEventListener('click', () => {
  document.body.className = document.body.className.replace(/felt-\w+/, `felt-${b.dataset.felt}`);
  document.querySelectorAll('[data-felt]').forEach(x => x.classList.toggle('on', x === b));
}));
document.querySelectorAll('[data-pad]').forEach(b => b.addEventListener('click', () => {
  document.body.classList.toggle('pad-dark', b.dataset.pad === 'dark');
  document.querySelectorAll('[data-pad]').forEach(x => x.classList.toggle('on', x === b));
}));
const q = new URLSearchParams(location.search);
if (q.get('felt')) document.body.className = document.body.className.replace(/felt-\w+/, `felt-${q.get('felt')}`);
if (q.get('pad') === 'dark') document.body.classList.add('pad-dark');

render(); fit();
window.addEventListener('resize', fit);
