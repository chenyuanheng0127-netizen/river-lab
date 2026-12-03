// Hand review: animated replayer, local decision-by-decision review, AI review.
import { handFrames } from './frames.mjs';
import { reviewHand, exportHand, buildReviewPayload } from '../core/coach.mjs';
import { showdownEquity } from '../core/equity.mjs';
import { cardHTML, esc, money, signed, actionLabel, positionName, sleep, capSentences, copyText } from './format.mjs';
import { STREET_NAMES } from '../core/terms.mjs';

const RP_POS = [[50, 86], [15, 75], [8, 49], [17, 22], [50, 17], [83, 22], [92, 49], [85, 75]];
const STREET = { preflop: STREET_NAMES.preflop, flop: STREET_NAMES.flop, turn: STREET_NAMES.turn, river: STREET_NAMES.river, complete: '结算' };

export function createReview({ dialog, body, onNext, onLesson, requestAI, aiConfig, toast }) {
  let current = null, step = 0, frames = [], playing = false;

  function revealed(game) {
    const set = new Set([0]);
    if (game.result?.showdown) game.players.forEach((p, i) => { if (!p.folded && p.hole?.length === 2) set.add(i); });
    return set;
  }

  function replayerHTML(game) {
    const f = frames[step];
    const show = revealed(game);
    const ev = f.event;
    const seats = game.players.map((p, i) => {
      const [x, y] = RP_POS[i];
      const cards = (p.hole?.length === 2 && show.has(i)) ? p.hole.map(c => cardHTML(c, { size: 'xs' })).join('') : f.folded[i] ? '' : cardHTML(0, { size: 'xs', down: true }) + cardHTML(0, { size: 'xs', down: true });
      const act = f.last[i] && !f.complete ? actionLabel(f.last[i], { short: true }) : f.bets[i] ? money(f.bets[i]) : '';
      return `<div class="rp-seat ${i === 0 ? 'me' : ''} ${f.folded[i] ? 'folded' : ''} ${ev?.seat === i && ['fold', 'check', 'call', 'raise', 'blind'].includes(ev.type) ? 'acting' : ''}" style="left:${x}%;top:${y}%">
        <div class="cards">${cards}</div><div class="nm">${esc(i === 0 ? '你' : p.name)}<b>${money(f.stacks[i])}</b></div><div class="act">${esc(act)}</div></div>`;
    }).join('');
    const board = Array.from({ length: 5 }, (_, i) => f.board[i] === undefined ? cardHTML(undefined, { size: 'sm' }) : cardHTML(f.board[i], { size: 'sm' })).join('');
    const board2 = f.board2 ? `<div style="display:flex;gap:4px">${f.board2.map(c => cardHTML(c, { size: 'sm' })).join('')}</div>` : '';
    const label = ev ? describeEvent(game, ev) : `第 ${game.handNo} 手 · BTN ${game.players[game.button]?.name || ''}`;
    return `<div class="replayer-stage">${seats}<div class="rp-center"><div style="display:flex;gap:4px">${board}</div>${board2}<div class="pot">Pot ${money(f.pot)}</div></div></div>
      <div class="replayer-controls">
        <button class="btn small secondary" data-rp="first" title="开头">⏮</button>
        <button class="btn small secondary" data-rp="prev" title="上一步">◀</button>
        <button class="btn small ${playing ? 'primary' : 'secondary'}" data-rp="play" title="播放">${playing ? '❚❚' : '▶'}</button>
        <button class="btn small secondary" data-rp="next" title="下一步">▶︎</button>
        <button class="btn small secondary" data-rp="last" title="结尾">⏭</button>
        <span class="step-label">${esc(label)}</span>
        <input class="slider progress" type="range" min="0" max="${frames.length - 1}" value="${step}" style="--fill:${(step / Math.max(1, frames.length - 1) * 100).toFixed(1)}%" data-rp="seek">
      </div>`;
  }

  function describeEvent(game, ev) {
    if (ev.type === 'street') return `${STREET[ev.street]} · ${ev.board?.length ? '发出公共牌' : ''}`;
    if (ev.type === 'run2') return '第二次发牌';
    const who = ev.seat === 0 ? '你' : game.players[ev.seat]?.name || '';
    return `${STREET[ev.street] || ''} · ${who}（${positionName(game.button, ev.seat)}）${actionLabel(ev)}`;
  }

  function decisionsHTML(game, review) {
    const show = revealed(game);
    const known = [...show].filter(s => s !== 0);
    return review.decisions.map((d, i) => {
      let eqLine = '';
      const snap = game.heroDecisions?.[i];
      const opp = known.filter(s => !(Array.isArray(snap?.opponents) && snap.opponents.find(o => o.seat === s)?.folded));
      if (game.result?.showdown && opp.length && d.hole?.length === 2) {
        try {
          const eq = showdownEquity([d.hole, ...opp.map(s => game.players[s].hole)], d.board, [], { samples: 2500 })[0];
          eqLine = `<div class="eq">事后对照：对进入 showdown 的 ${opp.map(s => esc(game.players[s].name)).join('、')} 实际 equity ${(eq * 100).toFixed(1)}%${d.potOdds ? ` · 当时所需 ${(d.potOdds * 100).toFixed(1)}%` : ''}</div>`;
        } catch { eqLine = ''; }
      }
      return `<div class="decision-card"><div class="head"><span class="muted">${esc(d.streetLabel)}</span><b>${esc(d.actionLabel)}</b><span class="verdict">${capSentences(esc(d.verdict))}</span></div>
        <p>${capSentences(esc(d.explanation))}</p>${eqLine}<button class="link-btn" data-lesson-index="${i}">看当时的教学卡 ↗</button></div>`;
    }).join('') || '<p class="muted">本手没有需要你主动做的决定。</p>';
  }

  function aiHTML(entry) {
    const ai = entry.ai || { status: 'idle' };
    const model = esc(ai.model || aiConfig().model || 'AI');
    let inner;
    if (ai.status === 'done') inner = `<div class="ai-text">${esc(ai.text)}</div>`;
    else if (ai.status === 'pending') inner = `<div class="ai-text"><span class="thinking-dots" style="color:var(--gold)"><i></i><i></i><i></i></span> 正在逐街分析对手范围、行动含义和关键概率…通常需要 30–90 秒。</div>`;
    else if (ai.status === 'error') inner = `<div class="ai-text">${esc(ai.message)}</div>`;
    else inner = `<div class="ai-text muted">${aiConfig().aiAvailable ? '可以请求 AI 结合本手公开行动做深度复盘。' : '本地后台没有配置 AI 复盘（App 菜单或设置里可以填写）。本地算力复盘不受影响。'}</div>`;
    const btn = ai.status === 'pending' ? '' : `<button class="btn small secondary" data-ai>${ai.status === 'done' ? '重新分析' : ai.status === 'error' ? '重试' : '请求 AI 复盘'}</button>`;
    return `<div class="review-section"><h4>AI 深度复盘 <span class="muted" style="font-weight:400">${model}</span> ${btn}</h4>${inner}</div>`;
  }

  function render() {
    if (!current) return;
    const { entry, isCurrent } = current, game = entry.game;
    const review = reviewHand(game);
    const net = game.result?.heroNet ?? 0;
    body.innerHTML = `
      <div class="review-top"><div><h2>第 ${game.handNo} 手 · ${esc(game.tournament ? '锦标赛' : game.tableLevel === 'kpc-squid' ? 'GPC 鱿鱼专场' : game.tableLevel === 'advanced' ? '高阶场' : game.multiplayer ? '联机桌' : '普通桌')}</h2>
        <p class="muted" style="margin:0">${esc(game.result?.summary || '')}</p></div>
        <div class="review-net num ${net > 0 ? 'positive' : net < 0 ? 'negative' : ''}">${signed(net)}<small class="muted" style="font-size:12px;margin-left:6px">${(net / game.bigBlind).toFixed(1)} BB</small></div></div>
      <div class="replayer" id="replayer">${replayerHTML(game)}</div>
      ${aiHTML(entry)}
      <div class="review-section"><h4>本地算力复盘 · ${review.decisions.length} 个决定</h4>${decisionsHTML(game, review)}<p class="lesson-note">${capSentences(esc(review.takeaway))}</p></div>`;
    bindReplayer();
    body.querySelector('[data-ai]')?.addEventListener('click', () => requestAI(entry, true).then(render));
    body.querySelectorAll('[data-lesson-index]').forEach(b => b.onclick = () => onLesson(review.decisions[Number(b.dataset.lessonIndex)]));
    document.getElementById('reviewNextBtn').hidden = !isCurrent;
  }

  function bindReplayer() {
    const root = body.querySelector('#replayer');
    if (!root) return;
    root.querySelectorAll('[data-rp]').forEach(b => {
      const kind = b.dataset.rp;
      if (kind === 'seek') b.oninput = () => { step = Number(b.value); playing = false; refresh(); };
      else b.onclick = () => {
        if (kind === 'first') step = 0;
        if (kind === 'prev') step = Math.max(0, step - 1);
        if (kind === 'next') step = Math.min(frames.length - 1, step + 1);
        if (kind === 'last') step = frames.length - 1;
        if (kind === 'play') { playing = !playing; if (playing) autoplay(); }
        else playing = false;
        refresh();
      };
    });
  }

  function refresh() {
    const root = body.querySelector('#replayer');
    if (root && current) { root.innerHTML = replayerHTML(current.entry.game); bindReplayer(); }
  }

  async function autoplay() {
    if (step >= frames.length - 1) step = 0;
    while (playing && current && step < frames.length - 1) {
      await sleep(frames[step + 1]?.event?.type === 'street' ? 1100 : 650);
      if (!playing) break;
      step++; refresh();
    }
    playing = false; refresh();
  }

  return {
    open(entry, { isCurrent = false } = {}) {
      current = { entry, isCurrent };
      frames = handFrames(entry.game);
      step = frames.length - 1; playing = false;
      render();
      if (!dialog.open) dialog.showModal();
    },
    refreshIf(entry) { if (current?.entry === entry && dialog.open) render(); },
    copy() {
      if (!current) return;
      const text = exportHand(current.entry.game) + (current.entry.ai?.text ? `\n\nAI 复盘：\n${current.entry.ai.text}` : '');
      copyText(text).then(ok => toast(ok ? '牌谱已复制。' : '复制失败，请用导出功能。'));
    },
    close() { playing = false; current = null; },
    payload: entry => buildReviewPayload(entry.game),
  };
}

export { exportHand };
