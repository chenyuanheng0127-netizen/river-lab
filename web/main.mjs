// River Lab — bootstrap and wiring.
import { createTableView } from './ui/table-view.mjs';
import { createDock } from './ui/dock.mjs';
import { createRail } from './ui/rail.mjs';
import { createReview, exportHand } from './ui/review.mjs';
import { renderHistory, renderPlayers } from './ui/pages.mjs';
import { createLocalController } from './ui/local.mjs';
import { lessonMarkup } from './ui/lessons.mjs';
import { $, esc, money, signed, moveInk, capSentences } from './ui/format.mjs';
import { LEVELS, squidLabel, nextSquidAward } from './core/table.mjs';
import { summarize, describeTendencies } from './core/stats.mjs';
import { startCast } from './ui/cast.mjs';

// ------------------------------------------------------------------ platform bits
const params = new URLSearchParams(location.search);
const LAN = params.has('room') || location.pathname.startsWith('/room');
let sound = { play() {}, unlock() {}, setMuted() {}, setVolume() {} };
try { const mod = await import('./ui/sound.mjs'); sound = mod.createSound({ volume: 0.7 }); } catch { /* sound optional */ }
const unlockAudio = () => sound.unlock?.();
addEventListener('pointerdown', unlockAudio, { capture: true });
addEventListener('keydown', unlockAudio, { capture: true });

function toast(text, { tone = '', ms = 3600 } = {}) {
  if (!text) return;
  const node = document.createElement('div');
  node.className = `toast ${tone}`;
  node.textContent = text;
  $('toasts').appendChild(node);
  setTimeout(() => { node.classList.add('out'); setTimeout(() => node.remove(), 320); }, ms);
}

function confirmBox(title, text) {
  return new Promise(resolve => {
    $('confirmTitle').textContent = title; $('confirmText').textContent = text;
    const d = $('confirmDialog');
    const done = v => { d.close(); resolve(v); };
    $('confirmYes').onclick = () => done(true); $('confirmNo').onclick = () => done(false);
    d.showModal();
  });
}

for (const d of document.querySelectorAll('dialog')) {
  d.addEventListener('click', e => { if (e.target === d && d.id !== 'runoutDialog') d.close(); });
  d.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', () => d.close()));
}

// ------------------------------------------------------------------ AI review service (local backend only)
let aiConfig = { aiAvailable: false, model: '' };
async function refreshAI(signal) {
  try {
    const r = await fetch('/api/config', { cache: 'no-store', signal });
    if (!r.ok) throw new Error();
    const c = await r.json();
    aiConfig = { aiAvailable: c.aiAvailable === true, model: typeof c.model === 'string' ? c.model : '', lan: c.lan === true, local: c.local === true, discovery: typeof c.discovery === 'boolean' ? c.discovery : undefined, tunnel: c.tunnel === true };
  } catch { aiConfig = { aiAvailable: false, model: '', lan: false, local: false }; }
  return aiConfig;
}

// ------------------------------------------------------------------ views
const stageHost = $('stageHost');
const settingsAccess = { animSpeed: () => 1, animations: () => true };
const table = createTableView($('stage'), { sound, settings: settingsAccess, onSeatClick: seat => { if (seat > 0) { sound.play('button'); setView('players'); } } });

function seatTitles(game) {
  return game.players.map((p, seat) => {
    if (seat === 0 || !game.stats?.[seat]) return '';
    const m = summarize(game.stats[seat]);
    if (!m.hands) return `${p.name} · 还没有观察样本`;
    const pct = x => x === null ? '—' : `${Math.round(x * 100)}%`;
    return `${p.name} · 已观察 ${m.hands} 手\nVPIP ${pct(m.vpip)} · PFR ${pct(m.pfr)} · 3-bet ${pct(m.threeBet)}\nPostflop 主动 ${pct(m.aggression)} · Fold to bet ${pct(m.foldToBet)}\n${describeTendencies(game.stats[seat]).join('、')}\n（点击查看对手页）`;
  });
}
new ResizeObserver(() => table.resize(stageHost)).observe(stageHost);

let controller;
const review = createReview({
  dialog: $('reviewDialog'), body: $('reviewBody'),
  onNext: () => controller?.next(),
  onLesson: d => openLesson(lessonMarkup(d.hole, d.board, d, d.bettingLesson)),
  requestAI: (entry, retry) => requestAI(entry, retry),
  aiConfig: () => aiConfig, toast,
});
$('copyHandBtn').onclick = () => review.copy();
$('reviewNextBtn').onclick = () => { $('reviewDialog').close(); controller?.next(); };
$('reviewDialog').addEventListener('close', () => review.close());

function openLesson(html) { $('lessonBody').innerHTML = capSentences(html); $('lessonDialog').showModal(); }

const dock = createDock($('actionDock'), {
  sound,
  onAct: (type, amount) => { sound.play('button'); controller?.act(type, amount); },
  onNext: () => controller?.next(),
  onReview: () => openCurrentReview(),
});
table.resize(stageHost);   // the first fit, taken once the dock has its height: the table is drawn at its final size from the start
const rail = createRail($('railScroll'), {
  tabsRoot: document.querySelector('.rail-tabs'),
  onAnswer: (id, correct, value) => controller?.markAnswered?.(id, correct, value),
  getAnswered: () => controller?.session?.answered || {},
  onOpenLesson: openLesson,
  lessonSeen: key => controller?.lessonSeen?.(key),
  showRangeEquity: () => controller?.session?.settings?.rangeEquity === true,
});
table.onFrame(index => rail.frame(index));

let view = 'table';
function setView(next) {
  view = next;
  for (const v of ['table', 'history', 'players', 'lan']) $('view-' + v).hidden = v !== next;
  document.querySelectorAll('.tab[data-view]').forEach(b => b.classList.toggle('active', b.dataset.view === next));
  moveInk(document.querySelector('.tabs'), '.tab.active');
  if (next === 'history') renderHistory($('handList'), controller.session.hands, { onOpen: entry => review.open(entry, { isCurrent: false }) });
  if (next === 'players') renderPlayers($('profileGrid'), controller.game);
  if (next === 'lan') renderLan();
  if (next === 'table') requestAnimationFrame(() => table.resize(stageHost));
}
document.querySelectorAll('.tab[data-view]').forEach(b => b.onclick = () => { sound.play('button'); setView(b.dataset.view); });
requestAnimationFrame(() => moveInk(document.querySelector('.tabs'), '.tab.active', { instant: true }));
new ResizeObserver(() => moveInk(document.querySelector('.tabs'), '.tab.active', { instant: true })).observe(document.querySelector('.tabs'));

// ------------------------------------------------------------------ settings
function applySettings() {
  const s = controller.session.settings;
  sound.setMuted?.(!s.sound); sound.setVolume?.(s.volume ?? 0.7);
  $('soundBtn').setAttribute('aria-pressed', String(!!s.sound));
  $('soundBtn').querySelector('.wave').style.opacity = s.sound ? 1 : 0.15;
  $('speedLabel').hidden = s.speed === 'normal';
  $('speedLabel').textContent = s.speed === 'fast' ? '3×' : '10×';
  $('speedBtn').setAttribute('aria-pressed', String(s.speed !== 'normal'));
  document.body.classList.toggle('four-color', !!s.fourColor);
  document.body.classList.toggle('reduced-motion', s.animations === false);
  $('view-table').classList.toggle('rail-collapsed', s.rail === false);
  $('railBtn').setAttribute('aria-pressed', String(s.rail !== false));
  settingsAccess.animSpeed = () => s.speed === 'turbo' ? 0.35 : s.speed === 'fast' ? 0.6 : 1;
  settingsAccess.animations = () => s.animations !== false;
}
$('soundBtn').onclick = () => { const s = controller.session.settings; controller.setSetting('sound', !s.sound); applySettings(); if (!s.sound) sound.play('button'); };
$('speedBtn').onclick = () => { const s = controller.session.settings; controller.setSetting('speed', s.speed === 'normal' ? 'fast' : s.speed === 'fast' ? 'turbo' : 'normal'); applySettings(); toast(`对手速度：${{ normal: '正常', fast: '快速', turbo: '极速' }[controller.session.settings.speed]}`); };
$('railBtn').onclick = () => {
  if (innerWidth <= 1100) { $('view-table').classList.toggle('rail-open'); return; }
  controller.setSetting('rail', controller.session.settings.rail === false); applySettings(); setTimeout(() => table.resize(stageHost), 60);
};
$('helpBtn').onclick = () => $('helpDialog').showModal();
$('squidHelpBtn').onclick = () => { $('squidStatusLine').textContent = controller.game.squidMode ? squidLabel(controller.game) : '尚未开启。'; $('squidDialog').showModal(); };
$('settingsBtn').onclick = async () => { await refreshAI(); renderSettings(); $('settingsDialog').showModal(); };

function renderSettings() {
  const s = controller.session.settings;
  const sw = (key, title, desc) => `<div class="setting"><div><b>${title}</b><span>${desc}</span></div><button class="switch" role="switch" aria-checked="${!!s[key]}" data-switch="${key}"></button></div>`;
  const seg = (key, title, desc, options) => `<div class="setting"><div><b>${title}</b><span>${desc}</span></div><div class="segmented">${options.map(([v, l]) => `<button class="${s[key] === v ? 'on' : ''}" data-seg="${key}" data-value="${v}">${l}</button>`).join('')}</div></div>`;
  $('settingsGrid').innerHTML = [
    sw('sound', '音效', '发牌、筹码、check 敲桌与胜利提示音'),
    `<div class="setting"><div><b>音量</b><span>${Math.round((s.volume ?? 0.7) * 100)}%</span></div><input class="slider" type="range" min="0" max="100" value="${Math.round((s.volume ?? 0.7) * 100)}" data-volume style="width:150px;--fill:${Math.round((s.volume ?? 0.7) * 100)}%"></div>`,
    seg('speed', '对手速度', '电脑思考与动画的节奏', [['normal', '正常'], ['fast', '快速'], ['turbo', '极速']]),
    `<div class="setting"><div><b>KPC 专场带入深度</b><span>对手开局与补码的筹码；跌破一半时下一手前补满。深筹码会改变他们的打法</span></div><div class="segmented">${[[50000, '5 万'], [100000, '10 万'], [200000, '20 万'], [500000, '50 万']].map(([v, l]) => `<button class="${(s.kpcBuyIn || 200000) === v ? 'on' : ''}" data-buyin="${v}">${l}</button>`).join('')}</div></div>`,
    sw('animations', '动画', '发牌、飞筹码、翻牌动画（关闭后立即呈现）'),
    sw('fourColor', '四色牌', '方块蓝色、梅花绿色，更快分清同花'),
    sw('autoReview', 'AI 自动复盘', '每手结束自动请求 AI 复盘（需本地后台已配置）'),
    sw('rail', '教练面板', '右侧显示 pot odds、outs 概率与练习题'),
    sw('rangeEquity', 'Range equity（模型估计）', '在教练栏显示你对各对手"公开行动推断出的 range"的 equity——就是电脑读你用的那套模型。适合练读牌；关闭则完全自己判断'),
    aiConfig.local ? `<div class="setting" style="grid-template-columns:1fr"><div><b>AI 复盘服务</b><span>${aiConfig.aiAvailable ? `已配置 · ${esc(aiConfig.model)}` : '尚未配置'}。OpenAI 兼容接口；密钥只保存在本机后台内存中，重启后需重填。</span></div>
      <div class="form-row" style="margin:0"><input id="aiUrl" placeholder="https://…/v1" value="${esc(localStorage.getItem('river-lab-ai-url') || 'https://llm-proxy.ftai.chat/v1')}"></div>
      <div class="form-split"><div class="form-row" style="margin:0"><input id="aiModel" placeholder="模型名" value="${esc(aiConfig.model || localStorage.getItem('river-lab-ai-model') || 'deepseek-flash')}"></div><div class="form-row" style="margin:0"><input id="aiKey" type="password" placeholder="${aiConfig.aiAvailable ? '留空保留当前密钥' : 'API Key'}"></div></div>
      <button class="btn small secondary" id="aiSave" style="justify-self:start">保存 AI 设置</button></div>` : '',
  ].join('');
  $('settingsGrid').querySelectorAll('[data-switch]').forEach(b => b.onclick = () => { const k = b.dataset.switch; controller.setSetting(k, !s[k]); applySettings(); renderSettings(); });
  $('settingsGrid').querySelectorAll('[data-seg]').forEach(b => b.onclick = () => { controller.setSetting(b.dataset.seg, b.dataset.value); applySettings(); renderSettings(); });
  $('settingsGrid').querySelectorAll('[data-buyin]').forEach(b => b.onclick = () => { controller.setSetting('kpcBuyIn', Number(b.dataset.buyin)); renderSettings(); renderChrome(controller.snapshot()); toast('KPC 专场新的带入深度从下一手生效。'); });
  const aiSave = $('aiSave');
  if (aiSave) aiSave.onclick = async () => {
    const body = { REVIEW_API_URL: $('aiUrl').value.trim(), REVIEW_MODEL: $('aiModel').value.trim(), REVIEW_API_KEY: $('aiKey').value.trim() };
    const r = await fetch('/api/settings', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).catch(() => null);
    if (!r?.ok) { toast('保存失败：请检查地址（需 HTTPS）、模型名，首次配置需要填写密钥。'); return; }
    localStorage.setItem('river-lab-ai-url', body.REVIEW_API_URL); localStorage.setItem('river-lab-ai-model', body.REVIEW_MODEL);
    await refreshAI(); toast('AI 复盘已配置。下一手结束会自动分析。'); renderSettings();
  };
  $('settingsGrid').querySelectorAll('input').forEach(i => i.addEventListener('keydown', e => e.stopPropagation()));
  const vol = $('settingsGrid').querySelector('[data-volume]');
  if (vol) { vol.oninput = () => { vol.style.setProperty('--fill', vol.value + '%'); sound.setVolume?.(vol.value / 100); }; vol.onchange = () => { controller.setSetting('volume', vol.value / 100); sound.play('chip', { count: 2 }); renderSettings(); }; }
}
$('resetBtn').onclick = async () => {
  if (!await confirmBox('重新开始本场？', '会清除当前浏览器里的筹码、牌谱和训练统计，回到普通桌 2,000 筹码。')) return;
  $('settingsDialog').close(); controller.reset(); toast('已重新开始。');
};

// ------------------------------------------------------------------ AI requests
async function requestAI(entry, retry = false) {
  if (entry.ai?.status === 'pending' || (!retry && ['done', 'error'].includes(entry.ai?.status))) return;
  entry.ai = { status: 'pending' }; controller.save(); review.refreshIf(entry);
  const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), 255000);
  try {
    await refreshAI(ctrl.signal);
    if (!aiConfig.aiAvailable) throw new Error('本地后台尚未配置 AI 复盘。可在 App 菜单「AI 复盘设置」或用启动器填写密钥；本地复盘不受影响。');
    const r = await fetch('/api/review', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ handId: entry.key, handHistory: JSON.stringify(review.payload(entry)) }), signal: ctrl.signal });
    const data = await r.json().catch(() => ({}));
    if (!r.ok || typeof data.review !== 'string' || !data.review.trim()) throw new Error(data.error || 'AI 服务暂时不可用，请稍后重试；本地复盘仍可使用。');
    entry.ai = { status: 'done', text: data.review, model: data.model || aiConfig.model, formatVersion: 3 };
  } catch (e) {
    entry.ai = { status: 'error', message: e.name === 'AbortError' ? 'AI 复盘超时，请重试。' : e.name === 'TypeError' ? '连接不到本地复盘服务。请确认后台已启动。' : e.message };
  } finally { clearTimeout(timer); }
  controller.save(); review.refreshIf(entry);
  if (view === 'history') renderHistory($('handList'), controller.session.hands, { onOpen: x => review.open(x, { isCurrent: false }) });
}

function openCurrentReview() {
  const g = controller.game;
  const entry = controller.session.hands.find(h => h.game.handNo === g.handNo && h.key.endsWith(`-${g.handNo}`)) || controller.session.hands[0];
  if (entry) review.open(entry, { isCurrent: true });
}

// ------------------------------------------------------------------ top bar & meta
function renderChrome(s) {
  const g = s.game, session = controller.session;
  const total = g.players[0].stack + (g.street !== 'complete' ? g.players[0].total || 0 : 0);
  $('statStack').textContent = money(total);
  const net = session.stats.net;
  $('statNet').innerHTML = `${signed(net)}`; $('statNet').className = `num ${net > 0 ? 'positive' : net < 0 ? 'negative' : ''}`;
  $('statHands').textContent = money(session.stats.hands);
  $('statRate').textContent = session.stats.hands >= 20 ? (session.stats.bbWon / session.stats.hands * 100).toFixed(1) : '—';
  $('historyCount').textContent = session.hands.length;
  const level = LEVELS[g.tableLevel] || LEVELS.normal;
  $('levelLabel').textContent = g.multiplayer ? '局域网牌桌' : level.label;
  $('levelChip').className = `level-chip ${g.tableLevel === 'kpc-squid' ? 'squid' : ''} ${g.multiplayer ? 'lan' : ''}`;
  $('blindLabel').textContent = `${money(g.smallBlind)} / ${money(g.bigBlind)}${g.straddle ? ` · Straddle ${money(g.straddle)}` : ''}`;
  $('handLabel').textContent = Math.max(1, g.handNo);
  $('progressLabel').textContent = g.multiplayer ? '空位由电脑补齐' : g.tableLevel === 'kpc-squid' ? '单条鱿鱼 5,000 · 阶梯倍乘' : g.tableLevel === 'advanced' ? '输光后返回普通桌' : `满 10,000 晋级高阶场 · 还差 ${money(Math.max(0, 10000 - total))}`;
  const buyIn = session.settings.kpcBuyIn || 200000;
  $('bossBtn').textContent = `老板模式 · ${Math.max(100000, buyIn) / 10000} 万`;
  $('squidBtn').setAttribute('aria-pressed', String(!!session.squidMode));
  $('squidBtn').innerHTML = `<i class="ico squid"></i>${session.squidMode ? '无限鱿鱼 · 开' : controller.squidUnlocked() ? '无限鱿鱼' : '鱿鱼 · 需 1 万'}`;
  $('metaRight').hidden = !!g.multiplayer;
  const banner = $('squidBanner');
  if (g.squidMode && Array.isArray(g.squidCounts)) {
    banner.hidden = false;
    // who holds how many is worn on each seat's name card; the ticker only says where the round stands
    const mine = g.squidCounts[0] || 0;
    banner.innerHTML = `<b class="sq-status"><i class="ico squid"></i>${esc(squidLabel(g).replace(/^无限鱿鱼\s*·\s*/, ''))}</b><span class="sq-next">本手 main pot ${nextSquidAward(g)} 条${mine ? ` · 你有 ${mine} 条，值 ${money(g.squidValues?.[0] || 0)}` : ''}</span>`;
  } else banner.hidden = true;
  $('progressLabel').hidden = !banner.hidden; // the squid ticker takes the progress line's place
}

// ------------------------------------------------------------------ UI routing
// Results and "your turn" wait until the table has finished animating what led to them,
// so the dock never spoils a runout and buttons never light up before the last bet lands.
let uiToken = 0, lastTurnKey = '';
function routeUI(s) {
  const token = ++uiToken;
  const apply = () => {
    if (token !== uiToken) return;
    dock.update(s); rail.update(s); renderChrome(s); handleRunout(s);
    const key = s.heroTurn ? `${s.game.handNo}-${s.game.history.length}` : '';
    if (key && key !== lastTurnKey && !document.hidden) sound.play('turn');
    lastTurnKey = key;
  };
  if (s.game.street === 'complete' || s.heroTurn || s.game.street === 'runout') table.idle().then(apply); else apply();
}

// ------------------------------------------------------------------ run-out dialog
let runoutShown = false;
function handleRunout(s) {
  const d = $('runoutDialog');
  if (s.game.street === 'runout' && !runoutShown) {
    runoutShown = true;
    const consent = controller.runoutConsent?.() || { agree: true, refusers: [] };
    $('runoutConsent').textContent = consent.agree ? '对手同意发两次。' : `${consent.refusers.join('、')} 倾向只发一次（选择发两次也会被拒绝）。`;
    table.idle().then(() => { if (controller.game.street === 'runout' && !d.open) d.showModal(); });
  }
  if (s.game.street !== 'runout') { runoutShown = false; if (d.open) d.close(); }
}
$('runOnceBtn').onclick = () => { $('runoutDialog').close(); controller.runout(false); };
$('runTwiceBtn').onclick = () => { $('runoutDialog').close(); controller.runout(true); };

// ------------------------------------------------------------------ keyboard
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
  if (document.querySelector('dialog[open]')) return;
  const tag = document.activeElement?.tagName;
  if ((tag === 'INPUT' || tag === 'TEXTAREA') && !['Enter', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
  if (view !== 'table') return;
  if (dock.key(e)) e.preventDefault();
});

// ------------------------------------------------------------------ LAN page (host side)
async function renderLan() {
  const mod = await import('./ui/lan-page.mjs');
  mod.renderLanPage($('lanPage'), { toast, aiConfig, refreshAI, sound, confirm: confirmBox });
}

// ------------------------------------------------------------------ start
async function startLocal() {
  controller = createLocalController({ view: table, onToast: t => toast(t, { tone: 'gold', ms: 5200 }) });
  controller.on('onHandComplete', entry => {
    if (controller.session.settings.autoReview !== false) refreshAI().then(c => { if (c.aiAvailable) requestAI(entry); });
  });
  applySettings();
  controller.subscribe(s => {
    table.update({ game: s.game, thinking: s.thinking, heroTurn: s.heroTurn, seatTitles: seatTitles(s.game) });
    routeUI(s);
  });
  controller.start();
  refreshAI().then(c => {
    if (c.lan) fetch('/api/lan/status', { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(s => { $('lanDot').hidden = !s?.open; }).catch(() => {});
  });
  if (params.get('view') === 'lan') { // back from a LAN table: land in the lobby, and keep the address clean for a reload
    params.delete('view');
    const rest = params.toString();
    history.replaceState(null, '', location.pathname + (rest ? '?' + rest : ''));
    setView('lan');
  }
  if (!controller.session.seenHelp && !params.has('nohelp')) { controller.session.seenHelp = true; controller.save(); setTimeout(() => $('helpDialog').showModal(), 600); }
  if (controller.session.migratedFrom && !controller.session.migrationNoticed) {
    controller.session.migrationNoticed = true; controller.save();
    toast('已从上一版本迁移你的筹码、牌谱与训练统计。对手策略已全面升级。', { tone: 'gold', ms: 7000 });
  }
}

// A table entered from this machine's own River Lab remembers the way back (the join page keeps it as well).
// Only an address on this very machine counts as home.
function lanHome() {
  const own = /^http:\/\/(localhost|127\.0\.0\.1):\d{2,5}$/;
  try {
    const from = params.get('home');
    if (from && own.test(from)) sessionStorage.setItem('river-lab-home', from);
    const home = sessionStorage.getItem('river-lab-home') || '';
    return own.test(home) ? home : '';
  } catch { return ''; }
}

async function startLan() {
  const { createRemoteController } = await import('./ui/remote.mjs');
  const home = lanHome();
  let asking = false; // "the table is out of reach — back to the lobby?" is on screen
  controller = createRemoteController({
    view: table, home, onToast: t => toast(t, { tone: 'gold' }),
    onLost: async () => {
      if (!home || $('confirmDialog').open) { toast('连不上牌桌：房主可能把它关了，或者网络断了。还在继续重连…', { tone: 'gold', ms: 6000 }); return; }
      asking = true;
      const leave = await confirmBox('牌桌连不上了', '房主可能把牌桌关了，或者网络断了。回联机大厅吗？留在这里会继续重连。');
      asking = false;
      if (leave) location.href = home + '/?view=lan';
    },
    onBack: () => {
      if (asking) { asking = false; $('confirmDialog').close(); } // the question answered itself
      toast('牌桌重新连上了。', { tone: 'gold' });
    },
  });
  if (!controller) return; // no token: redirected to the join page
  applySettings();
  for (const id of ['squidBtn', 'bossBtn', 'squidHelpBtn']) $(id).hidden = true;
  // 联机 leads back to the lobby of the player's own River Lab; a phone that scanned the code has none.
  if (!home) $('lanTab').hidden = true;
  else $('lanTab').onclick = async () => {
    sound.play('button');
    const s = controller.snapshot(), me = s.game.players[0];
    const playing = s.game.handNo > 0 && s.game.street !== 'complete' && !s.pendingJoin && me && !me.folded;
    if (playing && !await confirmBox('回联机大厅？', '座位会给你留着。这手牌还没打完：离开期间轮到你，会自动 check 或 fold。')) return;
    location.href = home + '/?view=lan';
  };
  const { roomPanelHTML, bindRoomPanel } = await import('./ui/lan-page.mjs');
  document.head.appendChild(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: new URL('./css/lan.css', import.meta.url).href }));
  rail.addTab({ key: 'room', label: '房间', html: s => roomPanelHTML(s), bind: root => bindRoomPanel(root, controller, toast) });
  document.querySelector('.rail-tab[data-rail="table"]')?.remove();
  controller.subscribe(s => {
    table.update({ game: s.game, thinking: s.thinking, heroTurn: s.heroTurn, timer: s.timer, humans: s.humans, connected: s.connected, lobbyMessage: s.lobbyMessage, seatTitles: seatTitles(s.game) });
    routeUI(s);
  });
  controller.start();
}

$('squidBtn').onclick = () => controller.toggleSquid?.();
$('bossBtn').onclick = async () => {
  const bring = Math.max(100000, controller.session.settings.kpcBuyIn || 200000);
  if (!await confirmBox('老板模式', `带入 ${bring.toLocaleString('en-US')}（与对手同样深度），直接进入 KPC 无限鱿鱼专场（100/200 + straddle 400）。`)) return;
  controller.bossMode?.();
};
$('exportBtn').onclick = () => {
  const hands = controller.session.hands;
  if (!hands.length) { toast('打完一手再导出。'); return; }
  const text = hands.slice().reverse().map(h => exportHand(h.game) + (h.ai?.text ? `\n\nAI 复盘：\n${h.ai.text}` : '')).join('\n\n' + '—'.repeat(40) + '\n\n');
  const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: 'river-lab-hands.txt' });
  a.click(); setTimeout(() => URL.revokeObjectURL(url), 1500);
};

if (LAN) startLan(); else startLocal();
// the cast (3D busts, the modelled squid) boots after the first paint: compiling its shaders must not hold up the table
let cast = null;
requestAnimationFrame(() => setTimeout(() => { cast = startCast(); }, 60));
window.__riverLab = { get controller() { return controller; }, get cast() { return cast; }, table, sound };
