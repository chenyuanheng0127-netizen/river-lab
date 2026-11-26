// "联机" page in the local app: create a LAN room, show the QR code / room code, open the table.
import { qrSvg } from './qr.mjs';
import { esc } from './format.mjs';

let poll = null;

export async function renderLanPage(root, { toast, refreshAI }) {
  clearInterval(poll);
  const cfg = await refreshAI();
  if (!cfg.lan) {
    root.innerHTML = `<div class="page-head"><div><p class="eyebrow">LAN · 局域网朋友桌</p><h2>和朋友坐同一张桌。</h2>
      <p class="lead">联机需要在本机运行 River Lab 后台：双击 App，或运行「启动后台.command」。当前页面是静态托管版本，只能单机练习。</p></div></div>`;
    return;
  }
  const draw = async () => {
    let status;
    try { status = await (await fetch('/api/lan/status', { cache: 'no-store' })).json(); } catch { status = { open: false }; }
    if (!status.open) {
      root.innerHTML = `<div class="page-head"><div><p class="eyebrow">LAN · 局域网朋友桌</p><h2>和朋友坐同一张桌。</h2>
        <p class="lead">在这台电脑上开一个房间，同一 Wi‑Fi 的朋友用手机或电脑扫码入座。牌局在你的电脑上运行，每个人只能看到自己的底牌；空位由电脑对手补齐，对手同样会读牌、会诈唬。</p></div></div>
        <div class="lan-grid"><div class="lan-card"><h3>开一个房间</h3><p>默认盲注 10/20、带入 2,000、每次行动 30 秒；开局后可以在牌桌右侧「房间」里调整。</p>
        <button class="btn primary" id="lanCreate">创建房间 →</button></div>
        <div class="lan-card"><h3>注意</h3><p>访客 Wi‑Fi 的设备隔离、或者系统防火墙可能挡住朋友的设备。第一次创建房间时，macOS 可能询问是否允许接入局域网，请选择允许。联机桌使用独立的虚拟筹码，不影响你的单机进度。</p></div></div>`;
      root.querySelector('#lanCreate').onclick = async () => {
        const r = await fetch('/api/lan/create', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
        const data = await r.json().catch(() => ({}));
        if (!r.ok) { toast(data.error || '创建房间失败'); return; }
        draw();
      };
      return;
    }
    const url = status.urls[0] || '';
    root.innerHTML = `<div class="page-head"><div><p class="eyebrow">LAN · 房间已开</p><h2>扫码入座。</h2><p class="lead">朋友用手机相机扫码，或在浏览器打开下面的地址并输入房间码。你自己点「进入牌桌」坐上房主位。</p></div>
      <div style="display:flex;gap:8px"><button class="btn secondary" id="lanClose">关闭房间</button><a class="btn primary" href="${esc(status.hostURL)}">进入牌桌 →</a></div></div>
      <div class="lan-grid"><div class="lan-card" style="text-align:center">
        ${url ? `<div class="qr-box">${qrSvg(url, { size: 220, margin: 3 })}</div>` : '<p>没有检测到局域网地址，请先连接 Wi‑Fi。</p>'}
        <div class="room-code">${esc(status.code)}</div><p>房间码</p>
        <div class="url-list">${status.urls.map(u => `<div class="url-row"><span>${esc(u)}</span><button class="btn small secondary" data-copy="${esc(u)}">复制</button></div>`).join('')}</div>
      </div>
      <div class="lan-card"><h3>座位 · ${status.members.length}/8 位真人</h3><p>中途加入的朋友会在下一手入座；断线 20 秒后视为离开，轮到他时 4 秒自动过牌或弃牌。</p>
        <div class="member-list">${status.members.map(m => `<div class="member"><span class="mini-avatar" style="--tone:#9fb8a8">${esc(m.name.slice(0, 1))}</span><div><div class="nm">${esc(m.name)}${m.host ? ' · 房主' : ''}</div><div class="sub">${m.active ? `座位 ${m.seat + 1}` : '下一手入座'}</div></div><span class="status-dot ${m.online ? 'on' : ''}"></span></div>`).join('')}</div>
        <p style="margin-top:14px">已打 ${status.hand} 手。</p></div></div>`;
    root.querySelector('#lanClose').onclick = async () => { await fetch('/api/lan/close', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' }); toast('房间已关闭'); draw(); };
    root.querySelectorAll('[data-copy]').forEach(b => b.onclick = () => navigator.clipboard?.writeText(b.dataset.copy).then(() => toast('已复制地址')));
  };
  await draw();
  poll = setInterval(() => { if (document.getElementById('view-lan')?.hidden) { clearInterval(poll); return; } draw(); }, 4000);
}

/** In-room panel (rail tab) for LAN clients: members, chat, host settings. */
export function roomPanelHTML(s) {
  const members = (s.members || []).map(m => `<div class="member"><span class="mini-avatar" style="--tone:${esc(m.color)}">${esc(m.name.slice(0, 1))}</span>
    <div><div class="nm">${esc(m.name)}${m.host ? ' · 房主' : ''}${m.me ? ' · 你' : ''}</div><div class="sub">${m.active ? `${m.net >= 0 ? '+' : ''}${m.net.toLocaleString()}` : '下一手入座'}</div></div>
    <span style="display:flex;gap:6px;align-items:center">${s.isHost && !m.host ? `<button class="link-btn" data-kick="${m.seat}">请离开</button>` : ''}<span class="status-dot ${m.online ? 'on' : 'off'}"></span></span></div>`).join('');
  const chat = (s.chat || []).slice(-30).map(c => c.system ? `<div class="feed-row"><b class="muted">·</b><span class="act">${esc(c.text)}</span></div>` : `<div class="feed-row"><b style="color:${esc(c.color)}">${esc(c.name)}</b><span>${esc(c.text)}</span></div>`).join('');
  const st = s.settings || {};
  const host = s.isHost ? `<div class="panel"><div class="panel-head"><span class="panel-title"><b>房主设置</b>下一手生效</span></div>
    <div class="form-split"><div class="form-row"><label>大盲</label><input id="rsBB" type="number" step="10" min="10" value="${st.bigBlind}"></div><div class="form-row"><label>带入</label><input id="rsStack" type="number" step="100" min="200" value="${st.startStack}"></div></div>
    <div class="form-split"><div class="form-row"><label>行动时限（秒）</label><input id="rsTurn" type="number" min="8" max="120" value="${st.turnSeconds}"></div><div class="form-row"><label>自动下一手（秒，0 关闭）</label><input id="rsAuto" type="number" min="0" max="30" value="${st.autoNext}"></div></div>
    <button class="btn small secondary" id="rsSave">保存设置</button></div>` : '';
  return `<div class="panel"><div class="panel-head"><span class="panel-title"><b>房间 ${esc(s.roomId || '')}</b>${s.isHost && s.code ? '房间码 ' + esc(s.code) : ''}</span>${s.isHost ? '' : '<button class="link-btn" id="rsLeave">离开房间</button>'}</div><div class="member-list">${members}</div></div>
    <div class="panel"><div class="panel-head"><span class="panel-title"><b>聊天</b>Chat</span></div><div class="feed" id="chatFeed" style="max-height:220px;overflow:auto">${chat || '<p class="lesson-note">还没有人说话。</p>'}</div>
    <div class="quiz-input" style="margin-top:10px"><input id="chatInput" maxlength="80" placeholder="说点什么…"><button class="btn small secondary" id="chatSend">发送</button></div>
    <div class="presets" style="margin-top:8px">${['👍', '😂', '😮', '🔥', 'nh', 'gg', '好牌', '再来'].map(t => `<button class="preset" data-emote="${t}">${t}</button>`).join('')}</div></div>${host}`;
}

export function bindRoomPanel(root, controller, toast) {
  const send = text => { if (text) controller.chat(text); };
  const input = root.querySelector('#chatInput');
  if (input) input.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') { send(input.value.trim()); input.value = ''; } };
  root.querySelector('#chatSend')?.addEventListener('click', () => { send(input.value.trim()); input.value = ''; });
  root.querySelectorAll('[data-emote]').forEach(b => b.onclick = () => send(b.dataset.emote));
  root.querySelectorAll('[data-kick]').forEach(b => b.onclick = () => controller.kick(Number(b.dataset.kick)));
  root.querySelector('#rsLeave')?.addEventListener('click', () => controller.leave());
  root.querySelector('#rsSave')?.addEventListener('click', async () => {
    const v = id => Math.round(Number(root.querySelector(id).value));
    const ok = await controller.settings({ bigBlind: v('#rsBB'), startStack: v('#rsStack'), turnSeconds: v('#rsTurn'), autoNext: v('#rsAuto') });
    if (ok) toast('设置已保存，下一手生效');
  });
  root.querySelectorAll('input').forEach(i => i.addEventListener('keydown', e => e.stopPropagation()));
  const feed = root.querySelector('#chatFeed'); if (feed) feed.scrollTop = feed.scrollHeight;
}
