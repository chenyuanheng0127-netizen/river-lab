// "联机" page in the local app: the LAN lobby. Tables opened on the same local network show up by themselves;
// sit down at one, or open your own and let the others find it.
import { qrSvg } from './qr.mjs';
import { esc, copyText } from './format.mjs';

const NAME_KEY = 'river-lab-lan-name', DIRECT_KEY = 'river-lab-lan-direct', PUBLIC_KEY = 'river-lab-lan-public';
let poll = null;

// The lobby brings its own stylesheet, the first time the page is opened.
let styled = null;
const styles = () => styled ||= new Promise(done => {
  const link = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: new URL('../css/lan.css', import.meta.url).href });
  link.onload = link.onerror = () => done();
  document.head.appendChild(link);
});

const post = (path, body = {}) => fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
const getJSON = path => fetch(path, { cache: 'no-store' }).then(r => r.ok ? r.json() : null).catch(() => null);
const cleanName = text => String(text || '').replace(/[\x00-\x1f<>]/g, '').trim().slice(0, 14);
const myName = () => cleanName(localStorage.getItem(NAME_KEY));

/** Where a typed address or pasted invite link leads: "192.168.1.20", "192.168.1.20:8082", or "https://xxx.trycloudflare.com/join?code=ABCDEF". */
export function parseRoomAddress(text) {
  let raw = String(text || '').trim();
  const embedded = raw.match(/https?:\/\/[a-z0-9.-]+(?::\d{1,5})?(?:\/[a-z0-9._~:/?#[\]@!$&'*+,;=%-]*)?/i);
  if (embedded) raw = embedded[0];
  const m = /^(?:(https?):\/\/)?([a-z0-9.-]+)(?::(\d{1,5}))?(?:\/[^?#]*)?(?:\?([^#]*))?(?:#.*)?$/i.exec(raw);
  if (!m) return null;
  const host = m[2].toLowerCase();
  const isTunnelHost = /\.(trycloudflare\.com|ngrok-free\.app|ngrok\.io|lhr\.life)$/i.test(host);
  const scheme = m[1] ? m[1].toLowerCase() : isTunnelHost ? 'https' : 'http';
  const explicitPort = m[3] ? Number(m[3]) : null;
  if (explicitPort !== null && (explicitPort < 1 || explicitPort > 65535)) return null;
  const defaultPort = scheme === 'https' ? 443 : 8082;
  const port = explicitPort ?? defaultPort;
  const portPart = (scheme === 'https' && port === 443) || (scheme === 'http' && m[1] && !m[3]) ? '' : `:${port}`;
  const code = new URLSearchParams(m[4] || '').get('code') || '';
  return { origin: `${scheme}://${host}${portPart}`, code: /^[a-z0-9]{6}$/i.test(code) ? code.toUpperCase() : '' };
}

/** A room's door, carrying the way back to this copy of the game and the name to sit down under. */
function doorURL(origin, code = '') {
  const q = new URLSearchParams({ home: location.origin });
  if (myName()) q.set('name', myName());
  if (code) q.set('code', code);
  return `${origin}/join?${q}`;
}

// The app's window has no address bar and no error page: knock first, and only walk over when someone answers.
async function enter(origin, code, toast) {
  const ms = origin.startsWith('https:') ? 6500 : 3000;
  const answered = await fetch(origin + '/api/room/info', { mode: 'no-cors', cache: 'no-store', signal: AbortSignal.timeout(ms) }).then(() => true, () => false);
  if (!answered) { toast(`连不上 ${origin.replace(/^https?:\/\//, '')}。确认对方的牌桌还开着，且网络畅通。`, { ms: 5200 }); return; }
  location.href = doorURL(origin, code);
}

const roomRows = rooms => rooms.map(r => `<div class="room-row"><span class="mini-avatar" style="--tone:#e6d09b">${esc([...r.name][0] || '')}</span>
  <div><div class="nm">${esc(r.name)} 的牌桌</div><div class="sub">${r.players}/8 人 · ${r.bigBlind ? `BB ${r.bigBlind.toLocaleString('en-US')} · ` : ''}${r.hand ? `第 ${r.hand} 手` : '还没开打'} · ${esc(r.address)}${r.open ? '' : ' · <b>要房间码</b>'}</div></div>
  <button class="btn small primary" data-join="${esc(`http://${r.address}:${r.port}`)}">入座 →</button></div>`).join('');

export async function renderLanPage(root, { toast, refreshAI, confirm }) {
  clearInterval(poll);
  const [cfg] = await Promise.all([refreshAI(), styles()]);
  if (!cfg.lan) {
    root.innerHTML = `<div class="page-head"><div><p class="eyebrow">LAN · 局域网牌桌</p><h2>和同一个局域网里的人坐一张桌。</h2>
      <p class="lead">联机需要在本机运行《查士丁尼的筹码》后台：双击 App，或运行「启动后台.command」。当前页面是静态托管版本，只能单机练习。</p></div></div>`;
    return;
  }
  // Two layouts, lobby and host. Each is drawn once; after that only the lists inside are refreshed, so typing is never interrupted.
  let shown = '', busy = false, touched = 0, guests = 0;
  const last = new Map();
  const fill = (id, html) => { if (last.get(id) === html) return; last.set(id, html); const node = root.querySelector('#' + id); if (node) node.innerHTML = html; };

  const lobbyHTML = () => `<div class="page-head"><div><p class="eyebrow">MULTIPLAYER · 局域网与异地联机</p><h2>不管隔多远，坐同一张桌。</h2>
      <p class="lead">同一局域网的电脑会自动在这里看到彼此的牌桌；如果朋友在异地（不同 Wi‑Fi、外地宽带或手机流量），开桌后把生成的<b>异地公网邀请链接</b>或二维码发给他，对方在《查士丁尼的筹码》里粘贴链接或手机直接扫码即可入座。空位由电脑对手补齐。</p></div>
      <div class="form-row nick"><label for="lanName">你在牌桌上的名字</label><input id="lanName" maxlength="14" autocomplete="off" placeholder="怎么称呼你" value="${esc(myName())}"></div></div>
    <div class="lan-grid">
      <div class="lan-card"><h3>加入朋友的牌桌${cfg.discovery ? '<span class="scan"><i></i>正在搜局域网</span>' : ''}</h3>
        <div class="room-list" id="lanRooms"></div>
        <div class="url-row addr"><input id="lanAddr" autocomplete="off" spellcheck="false" placeholder="粘贴朋友发来的邀请链接（https://…）或局域网地址"><button class="btn small primary" id="lanGo">加入 →</button></div>
        <p class="fine">异地联机：把朋友发来的完整 <code>https://…</code> 邀请链接粘贴到上方点「加入」即可。同一路由器下若搜不到，请确认 macOS「系统设置 › 隐私与安全性 › 本地网络」已允许本游戏（列表里的名字是 River Lab）。</p></div>
      <div class="lan-card"><h3>自己开一桌</h3><p>默认盲注 10/20、带入 2,000、每次行动 30 秒，开局后可在牌桌右侧「房间」里随时调整。联机使用独立虚拟筹码，不影响单机进度。</p>
        ${cfg.tunnel ? `<div class="setting" style="margin:0 0 16px;padding:12px 0;border-top:1px solid var(--line);border-bottom:1px solid var(--line)"><div><b>生成异地公网链接</b><span>允许不在同一网络（外地宽带、5G 流量）的朋友扫码或通过链接凭房间码入座。</span></div><button class="switch" role="switch" id="lanWantPublic" aria-label="生成异地公网链接" aria-checked="${localStorage.getItem(PUBLIC_KEY) !== '0'}"></button></div>` : ''}
        <button class="btn primary" id="lanCreate">开桌 →</button></div>
    </div>`;

  const hostHTML = status => {
    const table = new URL(status.hostURL);
    table.searchParams.set('home', location.origin);
    return `<div class="page-head"><div><p class="eyebrow">MULTIPLAYER · 牌桌已开</p><h2>你的牌桌开着。</h2>
      <p class="lead">异地朋友：复制下方标有<b>「异地可用」</b>的公网链接发给他，或让他直接扫二维码（手机微信/浏览器、外地电脑上的《查士丁尼的筹码》都能进）。同一局域网的朋友也会在自己的「联机」页看到这张桌。你自己点「进入牌桌」坐上房主位。</p></div>
      <div class="head-keys"><button class="btn secondary" id="lanClose">关闭牌桌</button><a class="btn primary" href="${esc(table.href)}">进入牌桌 →</a></div></div>
      <div class="lan-grid"><div class="lan-card" style="text-align:center">
        <div id="lanQrWrap"></div>
        <div id="lanQrHint" class="qr-hint"></div>
        <div class="room-code">${esc(status.code)}</div><p>房间码</p>
        <div id="lanPubState"></div>
        <div class="url-list" id="lanUrls"></div>
      </div>
      <div class="lan-card"><h3 id="lanSeats"></h3><p>中途加入的人下一手入座；断线 20 秒后视为离开，轮到他时 4 秒自动 check 或 fold。</p>
        <div class="member-list" id="lanMembers"></div>
        ${cfg.tunnel ? `<div class="setting"><div><b>异地公网链接（跨网联机）</b><span>开启后生成临时 HTTPS 加密链接，不在同一 Wi‑Fi 的朋友也能凭房间码入座。</span></div><button class="switch" role="switch" id="lanPublic" aria-label="异地公网链接" aria-checked="${!!status.public?.enabled}"></button></div>` : ''}
        ${status.lanJoin === undefined ? '' : `<div class="setting"><div><b>局域网里免码入座</b><span>仅限同一路由器下的设备免输房间码；异地公网访问始终需要房间码（邀请链接已自带）。</span></div><button class="switch" role="switch" id="lanDirect" aria-label="局域网里免码入座" aria-checked="${!!status.lanJoin}"></button></div>`}
        <p class="fine" id="lanHands"></p></div>
      <div class="lan-card" id="lanOthers" hidden><h3>局域网里的其他牌桌</h3><div class="room-list" id="lanRooms" style="margin:0"></div></div></div>`;
  };

  function bind() {
    for (const input of root.querySelectorAll('input')) input.addEventListener('keydown', e => e.stopPropagation());
    const name = root.querySelector('#lanName');
    if (name) name.oninput = () => localStorage.setItem(NAME_KEY, cleanName(name.value));
    const addr = root.querySelector('#lanAddr');
    const go = () => {
      const target = parseRoomAddress(addr.value);
      if (!target) { toast('请粘贴朋友发来的 https://… 邀请链接，或输入如 192.168.1.20:8082 的地址。'); return; }
      enter(target.origin, target.code, toast);
    };
    if (addr) { addr.addEventListener('keydown', e => { if (e.key === 'Enter') go(); }); root.querySelector('#lanGo').onclick = go; }
    const wantPub = root.querySelector('#lanWantPublic');
    if (wantPub) wantPub.onclick = () => {
      const next = wantPub.getAttribute('aria-checked') !== 'true';
      wantPub.setAttribute('aria-checked', String(next));
      localStorage.setItem(PUBLIC_KEY, next ? '1' : '0');
    };
    const create = root.querySelector('#lanCreate');
    if (create) create.onclick = async () => {
      create.disabled = true;
      const publicRoom = cfg.tunnel && localStorage.getItem(PUBLIC_KEY) !== '0';
      const r = await post('/api/lan/create', { name: myName(), lanJoin: localStorage.getItem(DIRECT_KEY) !== '0', publicRoom }).catch(() => null);
      const data = r ? await r.json().catch(() => ({})) : {};
      if (!r?.ok) { toast(data.error || '开桌失败，再试一次。'); create.disabled = false; return; }
      tick();
    };
    const close = root.querySelector('#lanClose');
    if (close) close.onclick = async () => {
      if (guests > 0 && confirm && !await confirm('关闭牌桌？', `还有 ${guests} 个人坐在这张桌上，关闭后他们都会离开牌桌。`)) return;
      await post('/api/lan/close').catch(() => null); toast('牌桌已关闭'); tick();
    };
    const pub = root.querySelector('#lanPublic');
    if (pub) pub.onclick = async () => {
      const next = pub.getAttribute('aria-checked') !== 'true';
      touched++;
      pub.setAttribute('aria-checked', String(next));
      localStorage.setItem(PUBLIC_KEY, next ? '1' : '0');
      const r = await post('/api/lan/access', { publicRoom: next }).catch(() => null);
      if (!r?.ok) toast('切换失败，请再试一次。');
      touched++;
      tick();
    };
    const direct = root.querySelector('#lanDirect');
    if (direct) direct.onclick = async () => {
      const next = direct.getAttribute('aria-checked') !== 'true';
      touched++; // an answer that was already on its way must not flip the switch back
      direct.setAttribute('aria-checked', String(next));
      localStorage.setItem(DIRECT_KEY, next ? '1' : '0');
      const r = await post('/api/lan/access', { lanJoin: next }).catch(() => null);
      if (!r?.ok) toast('没有改成，再试一次。');
      touched++;
      tick();
    };
  }
  let qrUrl = '';
  root.onclick = e => {
    const join = e.target.closest('[data-join]');
    if (join) { join.disabled = true; enter(join.dataset.join, '', toast).finally(() => { join.disabled = false; }); return; }
    const copy = e.target.closest('[data-copy]');
    if (copy) { copyText(copy.dataset.copy).then(ok => toast(ok ? '已复制地址' : '复制失败，请手动选中复制')); return; }
    const qrPick = e.target.closest('[data-qr]');
    if (qrPick) { qrUrl = qrPick.dataset.qr; tick(); }
  };

  async function tick() {
    if (busy) return;
    busy = true;
    const asked = touched;
    const [status, found] = await Promise.all([getJSON('/api/lan/status'), cfg.discovery ? getJSON('/api/lan/discover') : null]);
    busy = false;
    const open = !!status?.open, layout = open ? 'host' : 'lobby';
    const dot = document.getElementById('lanDot'); if (dot) dot.hidden = !open;
    if (shown !== layout) { shown = layout; last.clear(); root.innerHTML = open ? hostHTML(status) : lobbyHTML(); bind(); }
    const rooms = found?.rooms || [];
    if (open) {
      guests = status.members.filter(m => !m.host).length;
      const pub = status.public || { state: 'off', url: '' };
      const lanUrls = status.urls || [];
      const allUrls = [...(pub.url ? [pub.url] : []), ...lanUrls];
      const activeUrl = allUrls.includes(qrUrl) ? qrUrl : (pub.url || lanUrls[0] || '');
      fill('lanQrWrap', activeUrl ? `<div class="qr-box">${qrSvg(activeUrl, { size: 220, margin: 3 })}</div>` : '<p>未检测到网络地址：请连接互联网（生成异地链接）或连上 Wi‑Fi。</p>');
      fill('lanQrHint', activeUrl ? (activeUrl === pub.url ? '当前二维码：<b>异地 / 手机 5G / 局域网通用</b>' : '当前二维码：仅限同一局域网设备') : '');
      fill('lanPubState', pub.state === 'starting' ? '<p class="pub-state"><span class="scan"><i></i>正在建立异地加密隧道（约 3–5 秒）…</span></p>'
        : pub.state === 'error' ? `<p class="pub-state err">${esc(pub.error)}</p>` : '');
      const pubRow = pub.url ? `<div class="url-row pub"><span ${allUrls.length > 1 ? `data-qr="${esc(pub.url)}" style="cursor:pointer" title="点此切换二维码"` : ''}><b>异地可用</b>${esc(pub.url)}</span><button class="btn small primary" data-copy="${esc(pub.url)}">复制邀请</button></div>` : '';
      const lanRows = lanUrls.map(u => `<div class="url-row"><span ${allUrls.length > 1 ? `data-qr="${esc(u)}" style="cursor:pointer" title="点此切换二维码"` : ''}>${esc(u)}</span><button class="btn small secondary" data-copy="${esc(u)}">复制</button></div>`).join('');
      fill('lanUrls', pubRow + lanRows);
      fill('lanSeats', `座位 · ${status.members.length}/8 位真人`);
      fill('lanMembers', status.members.map(m => `<div class="member"><span class="mini-avatar" style="--tone:#9fb8a8">${esc([...m.name][0] || '')}</span><div><div class="nm">${esc(m.name)}${m.host ? ' · 房主' : ''}</div><div class="sub">${m.active ? `座位 ${m.seat + 1}` : '下一手入座'}</div></div><span class="status-dot ${m.online ? 'on' : 'off'}"></span></div>`).join(''));
      fill('lanHands', `已打 ${status.hand} 手。`);
      if (asked === touched) {
        root.querySelector('#lanDirect')?.setAttribute('aria-checked', String(!!status.lanJoin));
        root.querySelector('#lanPublic')?.setAttribute('aria-checked', String(!!pub.enabled));
      }
      root.querySelector('#lanOthers').hidden = !rooms.length;
      fill('lanRooms', roomRows(rooms));
      return;
    }
    // why the list is empty matters more than that it is
    const quiet = cfg.discovery === undefined ? '这台电脑上《查士丁尼的筹码》的后台还是旧版本，搜不到局域网牌桌：重新打开游戏，按提示换成新后台。现在也可以直接在下方粘贴朋友发来的邀请链接入座。'
      : cfg.discovery === false ? '这台电脑关掉了局域网自动发现。请在下方粘贴朋友发来的邀请链接或地址入座。'
      : found && !found.available ? 'UDP 8082 端口正被占用，暂时无法自动发现局域网牌桌；可在下方直接粘贴朋友的邀请链接入座。'
      : '当前局域网里还没有人开桌。如果在异地，把朋友发给你的 https://… 邀请链接粘贴到下方即可入座。';
    fill('lanRooms', rooms.length ? roomRows(rooms) : `<p class="room-empty">${quiet}</p>`);
  }
  await tick();
  poll = setInterval(() => { if (document.getElementById('view-lan')?.hidden) { clearInterval(poll); return; } tick(); }, 2000);
}

/** In-room panel (rail tab) for LAN clients: members, chat, host settings. */
let inviteOpen = null;
export function roomPanelHTML(s) {
  const members = (s.members || []).map(m => `<div class="member"><span class="mini-avatar" style="--tone:${esc(m.color)}">${esc(m.name.slice(0, 1))}</span>
    <div><div class="nm">${esc(m.name)}${m.host ? ' · 房主' : ''}${m.me ? ' · 你' : ''}</div><div class="sub">${m.active ? `${m.net >= 0 ? '+' : ''}${m.net.toLocaleString()}` : '下一手入座'}</div></div>
    <span style="display:flex;gap:6px;align-items:center">${s.isHost && !m.host ? `<button class="link-btn" data-kick="${m.seat}">请离开</button>` : ''}<span class="status-dot ${m.online ? 'on' : 'off'}"></span></span></div>`).join('');
  const chat = (s.chat || []).slice(-30).map(c => c.system ? `<div class="feed-row"><b class="muted">·</b><span class="act">${esc(c.text)}</span></div>` : `<div class="feed-row"><b style="color:${esc(c.color)}">${esc(c.name)}</b><span>${esc(c.text)}</span></div>`).join('');
  const st = s.settings || {};
  const pub = s.public || { state: 'off', url: '' };
  const urls = s.urls || [], primaryUrl = pub.url || urls[0] || '';
  const showInvite = inviteOpen ?? ((s.members || []).length <= 1);
  const pubStatusLine = pub.state === 'starting' ? '<p class="lesson-note">正在生成异地公网链接…</p>' : pub.state === 'error' ? `<p class="lesson-note">${esc(pub.error)}</p>` : '';
  const invite = s.isHost ? `<details class="invite-box" id="rsInvite" ${showInvite ? 'open' : ''}><summary>邀请朋友入座 · 房间码 <b>${esc(s.code || s.roomId || '')}</b></summary>
    <div class="invite-body">${primaryUrl ? `<div class="qr-box mini">${qrSvg(primaryUrl, { size: 148, margin: 2 })}</div><div class="qr-hint">${pub.url ? '异地 / 手机 / 局域网通用扫码' : '同一局域网扫码'}</div>` : '<p class="lesson-note">未检测到可用地址，请检查网络连接。</p>'}
    ${pubStatusLine}
    <div class="url-list">${pub.url ? `<div class="url-row pub"><span><b>异地</b>${esc(pub.url)}</span><button class="btn small primary" data-rcopy="${esc(pub.url)}">复制</button></div>` : ''}${urls.map(u => `<div class="url-row"><span>${esc(u)}</span><button class="btn small secondary" data-rcopy="${esc(u)}">复制</button></div>`).join('')}</div></div></details>` : '';
  const host = s.isHost ? `<div class="panel"><div class="panel-head"><span class="panel-title"><b>房主设置</b>下一手生效</span></div>
    ${s.public !== undefined ? `<div class="setting" style="padding:4px 0 10px;margin-bottom:8px;border-bottom:1px solid var(--line)"><div><b>异地公网链接</b><span>允许外网不同 Wi‑Fi 的朋友入座</span></div><button class="switch" role="switch" id="rsPublic" aria-label="异地公网链接" aria-checked="${!!pub.enabled}"></button></div>` : ''}
    <div class="setting" style="padding:4px 0 10px;margin-bottom:8px;border-bottom:1px solid var(--line)"><div><b>局域网免码入座</b><span>同路由器设备免房间码</span></div><button class="switch" role="switch" id="rsDirect" aria-label="局域网免码入座" aria-checked="${!!st.lanJoin}"></button></div>
    <div class="form-split"><div class="form-row"><label>BB</label><input id="rsBB" type="number" step="10" min="10" value="${st.bigBlind}"></div><div class="form-row"><label>带入</label><input id="rsStack" type="number" step="100" min="200" value="${st.startStack}"></div></div>
    <div class="form-split"><div class="form-row"><label>行动时限（秒）</label><input id="rsTurn" type="number" min="8" max="120" value="${st.turnSeconds}"></div><div class="form-row"><label>自动下一手（秒，0 关闭）</label><input id="rsAuto" type="number" min="0" max="30" value="${st.autoNext}"></div></div>
    <button class="btn small secondary" id="rsSave">保存设置</button></div>` : '';
  return `<div class="panel"><div class="panel-head"><span class="panel-title"><b>房间 ${esc(s.roomId || '')}</b>${s.isHost && s.code ? '房间码 ' + esc(s.code) : ''}</span>${s.isHost ? '' : '<button class="link-btn" id="rsLeave">离开房间</button>'}</div><div class="member-list">${members}</div>${invite}</div>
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
  root.querySelectorAll('[data-rcopy]').forEach(b => b.onclick = () => copyText(b.dataset.rcopy).then(ok => toast(ok ? '已复制地址' : '复制失败，请手动选中复制')));
  const inv = root.querySelector('#rsInvite');
  if (inv) inv.ontoggle = () => { inviteOpen = inv.open; };
  const rsPub = root.querySelector('#rsPublic');
  if (rsPub) rsPub.onclick = async () => {
    const next = rsPub.getAttribute('aria-checked') !== 'true';
    rsPub.setAttribute('aria-checked', String(next));
    localStorage.setItem(PUBLIC_KEY, next ? '1' : '0');
    const ok = await controller.settings({ publicRoom: next });
    if (ok) toast(next ? '正在生成异地公网邀请链接…' : '已关闭异地公网链接');
  };
  const direct = root.querySelector('#rsDirect');
  if (direct) direct.onclick = async () => {
    const next = direct.getAttribute('aria-checked') !== 'true';
    direct.setAttribute('aria-checked', String(next));
    localStorage.setItem(DIRECT_KEY, next ? '1' : '0');
    const ok = await controller.settings({ lanJoin: next });
    if (ok) toast(next ? '已允许同一局域网直接入座' : '已改为需要房间码入座');
  };
  root.querySelector('#rsLeave')?.addEventListener('click', () => controller.leave());
  root.querySelector('#rsSave')?.addEventListener('click', async () => {
    const v = id => Math.round(Number(root.querySelector(id).value));
    const ok = await controller.settings({ bigBlind: v('#rsBB'), startStack: v('#rsStack'), turnSeconds: v('#rsTurn'), autoNext: v('#rsAuto') });
    if (ok) toast('设置已保存，下一手生效');
  });
  root.querySelectorAll('input').forEach(i => i.addEventListener('keydown', e => e.stopPropagation()));
  const feed = root.querySelector('#chatFeed'); if (feed) feed.scrollTop = feed.scrollHeight;
}
