// River Lab — bootstrap and wiring.
import { createTableView } from './ui/table-view.mjs';
import { createDock } from './ui/dock.mjs';
import { createRail } from './ui/rail.mjs';
import { createReview, exportHand } from './ui/review.mjs';
import { renderHistory, renderPlayers } from './ui/pages.mjs';
import { createLocalController } from './ui/local.mjs';
import { lessonMarkup } from './ui/lessons.mjs';
import { $, esc, money, signed } from './ui/format.mjs';
import { LEVELS, squidLabel, nextSquidAward } from './core/table.mjs';
import { summarize, describeTendencies } from './core/stats.mjs';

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
    aiConfig = { aiAvailable: c.aiAvailable === true, model: typeof c.model === 'string' ? c.model : '', lan: c.lan === true, local: c.local === true };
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
    return `${p.name} · 已观察 ${m.hands} 手\n入池 ${pct(m.vpip)} · 加注 ${pct(m.pfr)} · 3-bet ${pct(m.threeBet)}\n翻后主动 ${pct(m.aggression)} · 面对下注弃牌 ${pct(m.foldToBet)}\n${describeTendencies(game.stats[seat]).join('、')}\n（点击查看对手页）`;
  });
}
new ResizeObserver(() => table.resize(stageHost)).observe(stageHost);
table.resize(stageHost);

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

function openLesson(html) { $('lessonBody').innerHTML = html; $('lessonDialog').showModal(); }

const dock = createDock($('actionDock'), {
  sound,
  onAct: (type, amount) => { sound.play('button'); controller?.act(type, amount); },
  onNext: () => controller?.next(),
  onReview: () => openCurrentReview(),
});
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
  if (next === 'history') renderHistory($('handList'), controller.session.hands, { onOpen: entry => review.open(entry, { isCurrent: false }) });
  if (next === 'players') renderPlayers($('profileGrid'), controller.game);
  if (next === 'lan') renderLan();
  if (next === 'table') requestAnimationFrame(() => table.resize(stageHost));
}
document.querySelectorAll('.tab[data-view]').forEach(b => b.onclick = () => { sound.play('button'); setView(b.dataset.view); });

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
    sw('sound', '音效', '发牌、筹码、过牌敲桌与胜利提示音'),
    `<div class="setting"><div><b>音量</b><span>${Math.round((s.volume ?? 0.7) * 100)}%</span></div><input class="slider" type="range" min="0" max="100" value="${Math.round((s.volume ?? 0.7) * 100)}" data-volume style="width:150px;--fill:${Math.round((s.volume ?? 0.7) * 100)}%"></div>`,
    seg('speed', '对手速度', '电脑思考与动画的节奏', [['normal', '正常'], ['fast', '快速'], ['turbo', '极速']]),
    `<div class="setting"><div><b>KPC 专场带入深度</b><span>对手开局与补码的筹码；跌破一半时下一手前补满。深筹码会改变他们的打法</span></div><div class="segmented">${[[50000, '5 万'], [100000, '10 万'], [200000, '20 万'], [500000, '50 万']].map(([v, l]) => `<button class="${(s.kpcBuyIn || 200000) === v ? 'on' : ''}" data-buyin="${v}">${l}</button>`).join('')}</div></div>`,
    sw('animations', '动画', '发牌、飞筹码、翻牌动画（关闭后立即呈现）'),
    sw('fourColor', '四色牌', '方块蓝色、梅花绿色，更快分清同花'),
    sw('autoReview', 'AI 自动复盘', '每手结束自动请求 AI 复盘（需本地后台已配置）'),
    sw('rail', '教练面板', '右侧显示赔率、补牌概率与练习题'),
    sw('rangeEquity', '范围胜率（模型估计）', '在教练栏显示你对各对手"公开行动推断范围"的胜率——就是电脑读你用的那套模型。适合练读牌；关闭则完全自己判断'),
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
  $('levelLabel').textContent = g.multiplayer ? '联机朋友桌' : level.label;
  $('levelChip').className = `level-chip ${g.tableLevel === 'kpc-squid' ? 'squid' : ''} ${g.multiplayer ? 'lan' : ''}`;
  $('blindLabel').textContent = `${money(g.smallBlind)} / ${money(g.bigBlind)}${g.straddle ? ` · 抓头 ${money(g.straddle)}` : ''}`;
  $('handLabel').textContent = Math.max(1, g.handNo);
  $('progressLabel').textContent = g.multiplayer ? '空位由电脑补齐' : g.tableLevel === 'kpc-squid' ? '单条鱿鱼 5,000 · 阶梯倍乘' : g.tableLevel === 'advanced' ? '输光后返回普通桌' : `满 10,000 晋级高阶场 · 还差 ${money(Math.max(0, 10000 - total))}`;
  const buyIn = session.settings.kpcBuyIn || 200000;
  $('bossBtn').textContent = `老板模式 · ${Math.max(100000, buyIn) / 10000} 万`;
  $('squidBtn').setAttribute('aria-pressed', String(!!session.squidMode));
  $('squidBtn').textContent = session.squidMode ? '🦑 无限鱿鱼 · 开' : controller.squidUnlocked() ? '🦑 无限鱿鱼' : '🦑 鱿鱼（需 1 万）';
  $('metaRight').hidden = !!g.multiplayer;
  const banner = $('squidBanner');
  if (g.squidMode && Array.isArray(g.squidCounts)) {
    banner.hidden = false;
    // Fishless players get a compact, dimmed chip (name only) so the whole table fits on one line.
    const pills = g.players.map((p, i) => {
      const c = g.squidCounts[i] || 0, who = i === 0 ? '你' : p.name.split(' ').at(-1);
      const detail = c ? `🦑×${c} · ${money(g.squidValues?.[i] || 0)}` : '';
      return `<span class="squid-pill ${c ? '' : 'zero'} ${i === 0 ? 'me' : ''}" title="${esc(p.name)}：${c ? `${c} 条，价值 ${money(g.squidValues?.[i] || 0)}` : '还没有鱿鱼'}">${esc(who)}${detail ? ` ${detail}` : ''}</span>`;
    }).join('');
    banner.innerHTML = `<b class="sq-status">🦑 ${esc(squidLabel(g))}</b><span class="sq-next">本手主池 ${nextSquidAward(g)} 条</span><span class="sq-pills">${pills}</span>`;
    const strip = banner.querySelector('.sq-pills');
    strip.classList.toggle('clipped', strip.scrollWidth > strip.clientWidth + 1);
    strip.onscroll = () => strip.classList.toggle('clipped', strip.scrollLeft + strip.clientWidth < strip.scrollWidth - 2);
  } else banner.hidden = true;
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
  mod.renderLanPage($('lanPage'), { toast, aiConfig, refreshAI, sound });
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
  refreshAI();
  if (!controller.session.seenHelp && !params.has('nohelp')) { controller.session.seenHelp = true; controller.save(); setTimeout(() => $('helpDialog').showModal(), 600); }
  if (controller.session.migratedFrom && !controller.session.migrationNoticed) {
    controller.session.migrationNoticed = true; controller.save();
    toast('已从上一版本迁移你的筹码、牌谱与训练统计。对手策略已全面升级。', { tone: 'gold', ms: 7000 });
  }
}

async function startLan() {
  const { createRemoteController } = await import('./ui/remote.mjs');
  controller = createRemoteController({ view: table, onToast: t => toast(t, { tone: 'gold' }) });
  if (!controller) return; // no token: redirected to the join page
  applySettings();
  for (const id of ['squidBtn', 'bossBtn', 'squidHelpBtn']) $(id).hidden = true;
  $('lanTab').hidden = true;
  const { roomPanelHTML, bindRoomPanel } = await import('./ui/lan-page.mjs');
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
  if (!await confirmBox('老板模式', `带入 ${bring.toLocaleString('en-US')}（与对手同样深度），直接进入 KPC 无限鱿鱼专场（100/200 + 抓头 400）。`)) return;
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
window.__riverLab = { get controller() { return controller; }, table, sound };
