// History list and the opponents (reads) page.
import { summarize, describeTendencies } from '../core/stats.mjs';
import { cardHTML, esc, money, signed, pct, initials, toneOf } from './format.mjs';

export function renderHistory(root, hands, { onOpen }) {
  if (!hands.length) {
    root.innerHTML = '<div class="empty-state">打完第一手，这里会留下牌谱、动画回放和复盘。</div>';
    return;
  }
  root.innerHTML = hands.map((h, i) => {
    const g = h.game, net = g.result?.heroNet ?? 0;
    const level = g.multiplayer ? '联机桌' : g.tournament ? '锦标赛' : g.tableLevel === 'kpc-squid' ? 'GPC 鱿鱼' : g.tableLevel === 'master' ? '大师场' : g.tableLevel === 'advanced' ? '高阶场' : g.tableLevel === 'rookie' ? '新手桌' : '标准桌';
    const when = h.at ? new Date(h.at).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }) : '';
    return `<button class="hand-item" data-hand="${i}">
      <div class="cards">${(g.players[0].hole || []).map(c => cardHTML(c, { size: 'sm' })).join('')}</div>
      <div class="boardline">${(g.board || []).map(c => cardHTML(c, { size: 'xs' })).join('') || '<span class="muted" style="font-size:12px">Preflop 结束</span>'}</div>
      <div class="meta"><b>第 ${g.handNo} 手 · ${level} · ${g.smallBlind}/${g.bigBlind}</b><span>${esc(g.result?.showdown ? 'Showdown' : '未到 showdown')} · ${esc((g.result?.summary || '').split('。')[0])}${when ? ' · ' + when : ''}</span></div>
      <span class="net ${net > 0 ? 'positive' : net < 0 ? 'negative' : ''}">${signed(net)}</span>
      <span class="ai-dot ${h.ai?.status === 'done' ? 'done' : h.ai?.status === 'pending' ? 'pending' : ''}" title="AI 复盘"></span>
    </button>`;
  }).join('');
  root.querySelectorAll('[data-hand]').forEach(b => b.onclick = () => onOpen(hands[Number(b.dataset.hand)]));
}

// Typical regular values as reference marks (not judgements).
const REF = { vpip: 0.24, pfr: 0.19, threeBet: 0.07, aggression: 0.42, foldToBet: 0.45, wtsd: 0.3 };

export function renderPlayers(root, game) {
  const stats = game.stats || [];
  root.innerHTML = game.players.map((p, seat) => {
    if (seat === 0) return '';
    const s = stats[seat] ? summarize(stats[seat]) : summarize({});
    const notes = stats[seat] ? describeTendencies(stats[seat]) : ['样本太少，先观察'];
    const ini = initials(p.name);
    const bar = (label, value, ref, n) => `<div class="stat-bar"><span>${label}</span><div class="track">${value === null ? '' : `<i style="width:${Math.min(100, value * 100).toFixed(0)}%"></i>`}<em style="left:${(ref * 100).toFixed(0)}%"></em></div><b>${value === null ? '—' : pct(value)}</b></div>${n !== undefined ? '' : ''}`;
    return `<article class="profile-card">
      <div class="profile-top"><div class="avatar ${ini.cjk ? 'cjk' : ''}" style="--tone:${esc(toneOf(p))}"><span class="mono">${esc(ini.text)}</span><canvas class="figure" data-fig="${esc(p.name)}" data-tone="${esc(toneOf(p))}"></canvas></div>
        <div><h3>${esc(p.name)}</h3><div class="sub">已观察 ${s.hands || 0} 手 · 筹码 ${money(p.stack)}</div></div></div>
      <div class="stat-bars">
        ${bar('入池 VPIP', s.vpip, REF.vpip)}
        ${bar('Raise PFR', s.pfr, REF.pfr)}
        ${bar('3-bet', s.threeBet, REF.threeBet)}
        ${bar('Postflop 主动', s.aggression, REF.aggression)}
        ${bar('面对 bet fold', s.foldToBet, REF.foldToBet)}
        ${bar('Showdown 率', s.wtsd, REF.wtsd)}
      </div>
      <div class="tendency-tags">${notes.map(n => `<span>${esc(n)}</span>`).join('')}</div>
      <p class="profile-note">${s.riverBluffs || s.riverValue ? `river bet 被 call 后亮牌：价值 ${s.riverValue} 次，弱牌 ${s.riverBluffs} 次。` : '还没见过他 river bet 后 showdown。'}</p>
    </article>`;
  }).join('');
}
