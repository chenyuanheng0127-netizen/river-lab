// 1-2《见底与黄筹码》· native iOS phone views (docs/scripts/1-2.md v5.0).
// Every contact lives in 信息 (iMessage / SMS); every transfer is Chase · Zelle.
// 显式切屏: a new contact is reached back through the ‹ 信息 inbox, a new app through the Home Screen.
// Zero duplicate re-popping: any message previewed on lock screen, banner, or inbox sits statically on Frame 1.
import { isJumboEmojiText } from './phone-social-apps.mjs';
import { appIcon, contactAvatar, flashNativeCue, paAppTile, renderCanonicalHomeMarkup, uiIcon } from './screenlife-icons.mjs';
import {
  computeTypingMs,
  computeReadPauseMs,
  computeBurstGapMs,
  computeHumanKeyDelays,
  computeBackspaceDelays,
  isCarrierSmsContact,
  advanceClockOrganic,
  clockGapMinutes,
} from './phone-screenlife.mjs';
import { getChapterClockContext, isZoeySleepFocus, CH1_2_FUNDING_INK } from '../core/story/index.mjs';
import { playInkScreenlifeKnot } from './ink-screenlife-bridge.mjs';

// ---------------------------------------------------------------------------
// Primitives
// ---------------------------------------------------------------------------
const button = (id, label, cls = '', mark = '') =>
  `<button type="button" class="sl-hotspot-active ${cls}" data-ch1="${id}" ${mark}>${label}</button>`;
const next = (label, id = 'next') => button(id, label, 'sl-next', 'data-screenlife-next');
const choice = (id, label, i) => button(id, label, 'sl-choice', `data-screenlife-choice="${i}"`);
const stamp = (time) => `<small class="ch-stamp">${time}</small>`;
const back = (id, title, cue = false) => button(id, uiIcon('back') + title, 'ch-back', cue ? 'data-screenlife-next' : '');
const money = (n) => '$' + Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const EASE_OUT = 'cubic-bezier(0.22, 1, 0.36, 1)';
const DROP_IN = [
  { opacity: 0, transform: 'translateY(-22px) scale(0.97)' },
  { opacity: 1, transform: 'translateY(2px) scale(1.004)', offset: 0.72 },
  { opacity: 1, transform: 'none' },
];
const suit = (card) => card.replace(/([♥♦])/g, '<i class="ch-red-suit">$1</i>');
const liveBankroll = (ui, fallback) => {
  const n = Number(ui.career?.bankroll);
  return Number.isFinite(n) && n > 0 ? n : fallback;
};
const axes = (ui) => ui.career?.axes || {};

// ---------------------------------------------------------------------------
// Messages · rows, bubbles, stickers, composer
// ---------------------------------------------------------------------------
const SMS_CONTACTS = new Set(['老妈', '老陈头', 'Evelyn', '周叔', '烧腊陈叔', 'Chase Alerts (72166)']);
const isSmsWho = (who) => SMS_CONTACTS.has(who) || isCarrierSmsContact(who);

function messageRow(who, content, isStatic = false, showAvatar = false) {
  return `<div class="ch-msg-row${who === 'Justin' ? ' out' : ''}${isStatic ? ' ch-static' : ''}" data-who="${who}" role="group" aria-label="${who}">${showAvatar ? contactAvatar(who) : ''}${content}</div>`;
}
const bubble = (text, who, isStatic = false, opts = {}) => {
  const jumbo = isJumboEmojiText(text) ? ' ch-jumbo-emoji' : '';
  const tap = opts?.tapback ? `<i class="ch-tapback-pill" aria-label="表情回应">${opts.tapback}</i>` : '';
  return messageRow(who, `<p class="ch-bubble ch-msg-cluster-end${who === 'Justin' ? ' out' : ''}${jumbo}">${tap}${text}</p>`, isStatic, false);
};
const stickerBubble = (emoji, label) =>
  `<div class="ch-sticker-card" role="img" aria-label="${label}"><span>${emoji}</span></div>`;

function syncCh12ClusterEnds(chatEl) {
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

const composer = `<div class="ch-composer">${uiIcon('plus')}<div class="ch-draft" role="textbox" tabindex="0" aria-readonly="true" aria-label="未发送的草稿"></div><span class="ch-composer-mic" aria-hidden="true">${uiIcon('voice')}</span><span class="ch-composer-send" aria-hidden="true">${uiIcon('send')}</span></div>`;

const zelleCard = ({ dir = 'out', amount, party, memo = '', status = dir === 'out' ? '已发送' : '已入账' }) =>
  `<div class="ch-zelle-bubble${dir === 'out' ? ' out' : ''}" role="img" aria-label="Zelle ${dir === 'out' ? '转出' : '入账'} ${money(amount)}">` +
  `<header><i>${uiIcon('bolt')}</i><b>Chase · Zelle®</b><small>${status}</small></header>` +
  `<strong>${dir === 'out' ? '−' : '+'}${money(amount)}</strong><span>${party}</span>${memo ? `<em>${memo}</em>` : ''}</div>`;

const TYPING =
  '<p class="ch-typing" aria-label="对方正在输入"><span class="ch-typing-dots" aria-hidden="true"><i></i><i></i><i></i></span><small>对方正在输入…</small></p>';

let lastCh12Clock = '17:35';
let lastThreadClock = '17:35';

function parseClockHM(clockStr) {
  const m = /(\d{1,2}):(\d{2})/.exec(String(clockStr || ''));
  return m ? [Number(m[1]), Number(m[2])] : null;
}

function syncBeat(ui, { time, power, dateLabel, sceneId, eyebrow, title, text, bgmCue, stemStage, hardCut = false }) {
  if (sceneId) ui.onSceneShift?.(sceneId, 'la');
  if (eyebrow !== undefined || title !== undefined || text !== undefined) ui.setFrameMeta?.({ eyebrow, title, text });
  if (bgmCue) {
    ui.music?.playDirectorCue?.(bgmCue, { ...(Number.isFinite(stemStage) ? { stemStage } : {}), ...(hardCut ? { hardCut: true } : {}) });
  } else if (Number.isFinite(stemStage)) {
    ui.music?.setCueStemStage?.(stemStage);
  }
  if (time) {
    lastCh12Clock = time;
    lastThreadClock = time;
    const hm = parseClockHM(time);
    const island = ui.screen?.closest?.('.ios-shell, #iosPhoneShell')?.querySelector?.('#iosIsland')
      || globalThis.document?.getElementById?.('iosIsland');
    if (island && hm) island.classList.toggle('is-sleep-focus', Boolean(isZoeySleepFocus(hm[0], hm[1])));
    if (Number.isFinite(power)) ui.status(time, power, dateLabel);
    else if (ui.setClock) ui.setClock(time, dateLabel);
    else ui.status(time, 80, dateLabel);
  }
}

const record = (ui, who, ev, slot) => ui.recordChat?.(who, ev, slot);
const recordStaticLines = (ui, who, lines, time, prefix) => {
  lines.forEach((text, i) => record(ui, who, { dir: 'in', text, time }, `${prefix}-${i}`));
};
const recordTransfer = (ui, who, { dir, amount, memo, time }, slot) =>
  record(ui, who, { dir, time, attach: { type: 'transfer', amount, title: 'Chase · Zelle', subtitle: memo, service: 'Zelle', done: true } }, slot);

function stepOrganicTime(ui, requestedTime, { minStep = 1, maxStep = 2, deterministic = false, forceAdvance = false } = {}) {
  const prev = lastThreadClock || lastCh12Clock || '17:35';
  let nextTime = requestedTime || prev;
  if (!requestedTime || (forceAdvance && requestedTime === prev)) {
    nextTime = advanceClockOrganic(prev, minStep, maxStep, { deterministic });
  }
  if (clockGapMinutes(prev, nextTime) >= 12) {
    ui.append(stamp(nextTime), '.ch-chat');
  }
  lastThreadClock = nextTime;
  lastCh12Clock = nextTime;
  ui.setClock?.(nextTime);
  return nextTime;
}

async function incomingFalseStart(ui, who, showMs = 920, pauseMs = 540) {
  if (isSmsWho(who)) {
    await ui.beat(Math.round((showMs + pauseMs) * 0.5));
    return;
  }
  ui.append(TYPING, '.ch-chat');
  await (ui.hold ? ui.hold(showMs, 180) : ui.beat(showMs));
  ui.screen.querySelector('.ch-typing')?.remove();
  await (ui.hold ? ui.hold(pauseMs, 140) : ui.beat(pauseMs));
}

async function incoming(ui, who, line, { ms, time, slot, burstIndex = 0, deterministic = false, forceAdvance = false, tapback } = {}) {
  const sms = isSmsWho(who);
  const typingDelay = computeTypingMs(line, who, {
    burstIndex,
    deterministic,
    ...(Number.isFinite(ms) ? { scale: Math.max(0.68, Math.min(1.22, ms / 1150)) } : {}),
  });
  if (sms) {
    await (ui.hold ? ui.hold(Math.round(typingDelay * 0.65), 180) : ui.beat(Math.round(typingDelay * 0.65)));
  } else {
    ui.append(TYPING, '.ch-chat');
    await (ui.hold ? ui.hold(typingDelay, Math.min(260, typingDelay)) : ui.beat(typingDelay));
    ui.screen.querySelector('.ch-typing')?.remove();
  }
  ui.sound?.play?.('ios_recv');
  const nextTime = stepOrganicTime(ui, time, { deterministic, forceAdvance });
  ui.append(bubble(line, who, false, { tapback }), '.ch-chat');
  syncCh12ClusterEnds(ui.screen.querySelector('.ch-chat'));
  if (slot) record(ui, who, { dir: 'in', text: line, time: nextTime }, slot);
}

async function incomingLines(ui, who, lines, { time, slot, ms, deterministic = false } = {}) {
  for (const [i, line] of lines.entries()) {
    const t = Array.isArray(time) ? time[i] ?? time.at(-1) : time;
    await incoming(ui, who, line, {
      ms: i ? ms : (Number.isFinite(ms) ? Math.min(ms, 960) : undefined),
      time: t,
      slot: slot ? `${slot}-${i}` : undefined,
      burstIndex: i,
      deterministic,
      forceAdvance: i > 0 && !t,
    });
    if (i + 1 < lines.length) {
      await ui.beat(computeBurstGapMs(line, i, who));
    }
  }
}

async function incomingCard(ui, who, html, ms = 980) {
  const sms = isSmsWho(who);
  const delay = computeTypingMs('card', who, { scale: Math.max(0.72, ms / 1100) });
  if (sms) {
    await (ui.hold ? ui.hold(Math.round(delay * 0.62), 180) : ui.beat(Math.round(delay * 0.62)));
  } else {
    ui.append(TYPING, '.ch-chat');
    await (ui.hold ? ui.hold(delay, 220) : ui.beat(delay));
    ui.screen.querySelector('.ch-typing')?.remove();
  }
  ui.sound?.play?.('ios_recv');
  const row = ui.append(messageRow(who, html, false, false), '.ch-chat');
  syncCh12ClusterEnds(ui.screen.querySelector('.ch-chat'));
  await ui.beat(220);
  return row;
}

function attachTapbackOnLastOut(ui, emoji) {
  const outs = ui.screen.querySelectorAll('.ch-msg-row.out .ch-bubble');
  const lastOut = outs[outs.length - 1];
  if (!lastOut || lastOut.querySelector('.ch-tapback-pill')) return;
  lastOut.insertAdjacentHTML('afterbegin', `<i class="ch-tapback-pill" aria-label="表情回应">${emoji}</i>`);
  ui.sound?.play?.('ios_tapback');
}

async function typeInto(ui, line, perChar) {
  const draft = ui.screen.querySelector('.ch-draft');
  const comp = ui.screen.querySelector('.ch-composer');
  if (!draft) return;
  comp?.classList.add('ch-composer-focus', 'ch-has-text');
  const chars = [...String(line || '')];
  const delays = computeHumanKeyDelays(line, { baseCharMs: Number.isFinite(perChar) ? perChar : 48 });
  draft.textContent = '';
  for (let i = 0; i < chars.length; i++) {
    draft.textContent += chars[i];
    ui.sfx?.('ios_key', 36);
    await ui.beat(delays[i] ?? 42);
  }
}

async function eraseDraft(ui, baseMs = 46) {
  const draft = ui.screen.querySelector('.ch-draft');
  if (!draft) return;
  const chars = [...draft.textContent];
  const total = chars.length;
  const delays = computeBackspaceDelays(total, { baseMs });
  for (let i = 0; i < total; i++) {
    chars.pop();
    draft.textContent = chars.join('');
    ui.sound?.play?.('ios_backspace_tick', { streak: i });
    await ui.beat(delays[i] ?? 40);
  }
  ui.screen.querySelector('.ch-composer')?.classList.remove('ch-composer-focus', 'ch-has-text');
}

async function hesitateDraft(ui, text, holdMs = 760) {
  await typeInto(ui, text, 54);
  await (ui.hold ? ui.hold(holdMs, 180) : ui.beat(holdMs));
  await eraseDraft(ui, 44);
  await ui.beat(200);
}

async function sendDraft(ui, line, { who, time, slot, stampIt = false, pauseRead = true } = {}) {
  await typeInto(ui, line);
  await ui.beat(175);
  const draft = ui.screen.querySelector('.ch-draft');
  if (draft) draft.textContent = '';
  ui.screen.querySelector('.ch-composer')?.classList.remove('ch-composer-focus', 'ch-has-text');
  ui.sound?.play?.('ios_send');
  const prev = lastThreadClock || lastCh12Clock || '17:35';
  const nextTime = time || advanceClockOrganic(prev, 1, 2);
  if (stampIt && nextTime) {
    ui.append(stamp(nextTime), '.ch-chat');
  } else if (nextTime && clockGapMinutes(prev, nextTime) >= 12) {
    ui.append(stamp(nextTime), '.ch-chat');
  }
  lastThreadClock = nextTime;
  lastCh12Clock = nextTime;
  ui.setClock?.(nextTime);
  ui.append(bubble(line, 'Justin'), '.ch-chat');
  syncCh12ClusterEnds(ui.screen.querySelector('.ch-chat'));
  if (who) record(ui, who, { dir: 'out', text: line, time: nextTime }, slot || 'out');
  if (pauseRead && who) {
    await ui.beat(computeReadPauseMs(line, who, { capMs: 920 }));
  } else {
    await ui.beat(190);
  }
}

async function sendLines(ui, lines, { who, time, slot, stampIt = false } = {}) {
  const list = Array.isArray(lines) ? lines : [lines];
  for (const [i, line] of list.entries()) {
    await sendDraft(ui, line, {
      who,
      time: Array.isArray(time) ? time[i] ?? time.at(-1) : time,
      slot: `${slot || 'out'}-${i}`,
      stampIt: stampIt && i === 0,
      pauseRead: i + 1 === list.length,
    });
  }
}

async function sendCard(ui, html, { who, time, slot, transfer } = {}) {
  ui.sound?.play?.('ios_send');
  const nextTime = stepOrganicTime(ui, time);
  ui.append(messageRow('Justin', html, false, false), '.ch-chat');
  syncCh12ClusterEnds(ui.screen.querySelector('.ch-chat'));
  if (who && transfer) recordTransfer(ui, who, { dir: 'out', time: nextTime, ...transfer }, slot || 'zelle-out');
  await ui.beat(280);
}

async function lockPhone(ui, ms = 580) {
  ui.sound?.play?.('ios_lock');
  ui.black();
  await ui.beat(ms);
}

function dropBanner(ui, { app = 'messages', title, time = '刚刚', text }) {
  const host = ui.screen.querySelector('.pa-home') || ui.screen.querySelector('.ch-body');
  if (!host) return null;
  host.querySelector('.ch-sms-banner')?.remove();
  host.insertAdjacentHTML(
    'afterbegin',
    `<div class="ch-sms-banner" role="status">${paAppTile(app, '', { day: 18 })}<b>${title}</b><small>${time}</small><p class="ch-sms-body">${text}</p></div>`,
  );
  const banner = host.firstElementChild;
  ui.sound?.play?.('ios_notif');
  ui.motion?.(banner, DROP_IN, { duration: 380, easing: EASE_OUT });
  return banner;
}

// ---------------------------------------------------------------------------
// Live chatLog reader (single source of truth with right-hand phone)
// ---------------------------------------------------------------------------
function logRows(ui, who) {
  const log = ui.career?.chatLog;
  if (!log || typeof log !== 'object') return [];
  return Object.entries(log)
    .filter(([key, rows]) => key.endsWith('|' + who) && Array.isArray(rows))
    .flatMap(([, rows]) => rows)
    .filter((row) => row && !row.screenlifePreview && (row.text || row.attach?.type === 'transfer'))
    .sort((a, b) => (a.seqAt || 0) - (b.seqAt || 0));
}
function lastLine(ui, who, fallback = '') {
  const row = logRows(ui, who).at(-1);
  if (!row) return fallback;
  if (row.text) return (row.dir === 'out' ? '你：' : '') + row.text;
  return row.attach?.type === 'transfer' ? `[Zelle] ${money(row.attach.amount)}` : fallback;
}
function priorThread(ui, who, limit = 5, excludeTexts = []) {
  const skip = new Set(excludeTexts);
  const rows = logRows(ui, who)
    .filter((r) => !(r.text && skip.has(r.text)))
    .slice(-limit);
  if (!rows.length) return '';
  return (
    stamp(rows[0].time || '更早') +
    rows
      .map((row) => {
        const from = row.dir === 'out' ? 'Justin' : who;
        if (row.text) return bubble(row.text, from, true);
        return messageRow(from, zelleCard({ dir: row.dir === 'out' ? 'out' : 'in', amount: row.attach.amount, party: row.attach.subtitle || who }), true);
      })
      .join('')
  );
}

// ---------------------------------------------------------------------------
// Home Screen · 显式切屏
// ---------------------------------------------------------------------------
const HOME_APPS = [
  ['messages', '信息'],
  ['mail', '邮件'],
  ['chase', 'Chase'],
  ['maps', '地图'],
  ['photos', '照片'],
  ['notes', '备忘录'],
  ['calendar', '日历'],
  ['instagram', 'Instagram'],
];
const WITH_ATLAS = [...HOME_APPS, ['pokeratlas', 'PokerAtlas']];
const WITH_CLOUD = [...HOME_APPS, ['cloud', '云控制台']];
const WITH_EQUITY = [...HOME_APPS, ['equity', '海外券商']];
function homeMarkup(ui, {
  dateLine,
  tint = 'day',
  apps = HOME_APPS,
  cue = '',
  badges = {},
  day = 18,
  bankOverride = '',
  bankLow = false,
  bankSub = 'Checking · 阿罕布拉日常',
  noteTitle = '阿罕布拉 · 二楼客厅',
  notePreview = '钥匙盒 0824 · 先站稳脚跟',
}) {
  const wallpaper = tint === 'night'
    ? 'assets/backdrops/ch1_alhambra_balcony_night_skyline.jpg'
    : tint === 'day'
      ? 'assets/backdrops/ch1_alhambra_balcony_day.jpg'
      : 'assets/backdrops/ch1_alhambra_balcony_sunset.jpg';
  const gridHtml = apps
    .map(([id, label]) =>
      button(
        id === cue ? 'open-' + id : 'noop-' + id,
        `${paAppTile(id, badges[id] || '', { day })}<span>${label}</span>`,
        'ch-app' + (id === cue ? ' ch-app-cue' : ''),
        id === cue ? 'data-screenlife-next' : '',
      ),
    )
    .join('');
  return renderCanonicalHomeMarkup({
    wallpaper,
    bankAmount: bankOverride || money(liveBankroll(ui, 3800)),
    bankLow,
    bankSub,
    bankAction: cue === 'chase' ? 'open-chase' : 'noop-widget-chase',
    noteTitle,
    notePreview,
    dateLine,
    noteAction: cue === 'notes' ? 'open-notes' : 'noop-widget-notes',
    gridHtml,
    dockActionFor: (id) => (id === cue ? 'open-' + id : 'noop-dock-' + id),
    badges,
    day,
  });
}
function showHome(ui, {
  clock,
  power,
  dateLabel,
  dateLine,
  tint = 'day',
  apps = HOME_APPS,
  cue = '',
  badges = {},
  day,
  bankOverride = '',
  bankLow = false,
  bankSub,
  noteTitle,
  notePreview,
  controls = '',
}) {
  syncBeat(ui, { time: clock, power, dateLabel });
  ui.page(
    `ch-home ch-home-${tint}`,
    '',
    homeMarkup(ui, { dateLine, tint, apps, cue, badges, day, bankOverride, bankLow, bankSub, noteTitle, notePreview }),
    controls,
  );
}
async function pressIcon(ui, cue) {
  for (let id = await ui.input(); id !== 'open-' + cue; id = await ui.input()) {
    flashNativeCue(ui);
  }
  const icon = ui.screen.querySelector(`.ch-app.ch-app-cue .ch-icon, .ch-icon.${cue}`);
  if (icon && !icon.classList.contains('ch-icon-pressed')) {
    icon.classList.add('ch-icon-pressed');
    await ui.beat(130);
  }
}
async function pressHome(ui, opts) {
  showHome(ui, opts);
  if (opts.banner) dropBanner(ui, opts.banner);
  await pressIcon(ui, opts.cue);
}
async function splash(ui, app, ms = 420) {
  ui.page(`ch-app-splash ch-splash-${app}`, '', `<div class="ch-splash-logo" aria-label="正在打开">${appIcon(app)}</div>`);
  await ui.beat(ms);
}

// ---------------------------------------------------------------------------
// 信息 · inbox
// ---------------------------------------------------------------------------
const inboxRow = ({ who, preview, time, unread = false, cue = false, inert = false }) => {
  const inner =
    `${unread ? '<i class="ch-unread-blip" aria-label="未读"></i>' : ''}<span class="ch-row-av">${contactAvatar(who)}</span>` +
    `<span><b>${who}</b><small>${preview}</small></span><i>${time}</i>`;
  const cls = 'ch-threadrow' + (unread ? ' ch-thread-unread' : ' ch-thread-read');
  if (inert) return `<div class="${cls}" role="listitem" data-who-row="${who}">${inner}</div>`;
  return button('row-' + who, inner, cls, (cue ? 'data-screenlife-next ' : '') + `data-who-row="${who}"`);
};
const INBOX_NAV =
  '<span class="ch-nav-left" aria-hidden="true">编辑</span>' + `<span class="ch-nav-right" aria-hidden="true">${uiIcon('compose')}</span>`;
const INBOX_SEARCH = `<div class="ch-inbox-search" aria-hidden="true">${uiIcon('search')}<span>搜索</span></div>`;
function showInbox(ui, rows, controls = '') {
  ui.page('ch-paper ch-inbox', '信息', `${INBOX_SEARCH}<div class="ch-inbox-list" role="list">${rows.map(inboxRow).join('')}</div>`, controls, INBOX_NAV);
}
const quiet = (ui, list) => list.map(([who, time, fallback]) => ({ who, time, preview: lastLine(ui, who, fallback), inert: true }));
async function tapRow(ui, who) {
  for (let id = await ui.input(); id !== 'row-' + who; id = await ui.input()) {
    flashNativeCue(ui);
  }
}
async function popRow(ui, row) {
  const list = ui.screen.querySelector('.ch-inbox-list');
  if (!list) return null;
  await ui.beat(420);
  ui.sound?.play?.('ios_recv');
  const flip = ui.flip || ((_, fn) => fn());
  const node = flip(list.children, () => {
    list.querySelector(`[data-who-row="${row.who}"]`)?.remove();
    return ui.prepend(inboxRow(row), '.ch-inbox-list');
  });
  ui.motion?.(node, DROP_IN, { duration: 360, easing: EASE_OUT });
  return node;
}

function showThread(ui, who, content, { controls = composer, backCue = false, clockTime = '' } = {}) {
  const sms = isSmsWho(who);
  const hm = parseClockHM(clockTime || lastThreadClock || lastCh12Clock);
  const focusBanner = who === 'Zoey' && !sms && hm && isZoeySleepFocus(hm[0], hm[1])
    ? `<div class="ios-focus-status" role="status">${uiIcon('moon')} Zoey 已开启睡眠专注模式 · 对方通知已静音</div>`
    : '';
  const nav = back('inbox', '信息', backCue) + `<span class="ch-nav-right" aria-hidden="true">${uiIcon('video')}</span>`;
  ui.page(
    `ch-paper ch-imessage${sms ? ' ch-sms' : ''}`,
    `${who} <span class="ch-nav-sub">${sms ? '短信' : 'iMessage'}</span>`,
    `<div class="ch-chat ch-keep-end">${content}</div>${focusBanner}`,
    controls,
    nav,
  );
  if (!backCue) {
    const navBack = ui.screen.querySelector('.ch-nav .ch-back');
    if (navBack) {
      navBack.disabled = true;
      navBack.style.opacity = '0.42';
      navBack.style.pointerEvents = 'none';
    }
  }
  syncCh12ClusterEnds(ui.screen.querySelector('.ch-chat'));
}

async function waitChoiceId(ui, allowedIds, cueSelector = '.ch-foot .sl-choice, .ch-foot [data-screenlife-next]') {
  const allowed = new Set(allowedIds);
  for (let id = await ui.input(); ; id = await ui.input()) {
    if (allowed.has(id)) return id;
    flashNativeCue(ui, cueSelector);
  }
}

async function backToInbox(ui) {
  ui.controls(composer);
  const navBack = ui.screen.querySelector('.ch-nav .ch-back');
  if (navBack) {
    navBack.disabled = false;
    navBack.style.opacity = '';
    navBack.style.pointerEvents = '';
    navBack.setAttribute('data-screenlife-next', '');
  }
  for (let id = await ui.input(); id !== 'inbox'; id = await ui.input()) {
    flashNativeCue(ui);
  }
}

const CHASE_NAV = `<span class="ch-nav-left ch-chase-mark" aria-hidden="true">${appIcon('chase')}</span>`;
const zelleBadge = `<span class="ch-zelle-badge">${uiIcon('bolt')}Zelle®</span>`;

// ============================================================================
// A · S1 · 周三 14:15 → 17:50 · 剪断硅谷脐带 & 二楼阳台 Zoey 破冰 [C2.0 · T1]
// ============================================================================
const WED = '3月18日 星期三';
const ZOEY_2023_RELIC =
  stamp('2023年6月14日') +
  bubble('托运行李刚过安检', 'Zoey', true) +
  bubble('公寓信箱钥匙我放玄关鞋柜上了', 'Zoey', true) +
  bubble('嗯，刚拿到了', 'Justin', true) +
  bubble('一路平安', 'Justin', true);

const ZOEY_OPENERS = {
  dm_sent_coffee: [
    '前天五点看ins弹窗还以为眼花了',
    '哪有人凌晨四点半突然诈尸',
    '跑来管前任喝不喝冰美式的',
  ],
  dm_sent_usc: [
    '前天地铁上看私信差点坐过站',
    '你啥时候从湾里搬回LA了？',
  ],
  accidental_2023: [
    '前天四点半锁屏弹了条ins提醒',
    '翻我三年前的照片手滑了？🙂',
  ],
  recent: [
    '前天醒来看见你的赞',
    '还以为ins出bug了',
    '失踪人口突然冒泡？',
  ],
  none: [
    '昨天在曼哈顿碰见工院林师妹了',
    '听她说你退了南湾房子搬回LA了？',
  ],
};

const ZOEY_C20 = [
  {
    id: 'zoey-warm',
    labelByLike: (lk) =>
      lk === 'none' || lk === 'dm_sent_usc'
        ? '三年没说话了……既然问起近况，聊两句吧'
        : '被她抓个正着……赶紧扯两句近况糊弄过去吧',
    sendByLike: (lk) =>
      lk === 'none' || lk === 'dm_sent_usc'
        ? ['嗯，上个月把南湾房子退了', '阿罕布拉阳光便宜', '搁626蹭Danny客厅呢']
        : ['失眠瞎划，屏幕太滑摁到了', '刚退了南湾房子', '搁626蹭Danny客厅呢'],
    replies: [
      '？',
      '你们组现在让全职remote了？',
    ],
    effects: { zoey: 8, ego: -2, zoeyWarm: true },
  },
  {
    id: 'zoey-cool',
    labelByLike: () => '嗯，换个地方待阵子，忙你的吧',
    sendByLike: () => ['嗯，换个地方待阵子', '刚搬来东区，忙你的吧'],
    replies: [
      '行，东边吃饭方便',
      '还有篇九点截稿的稿子，回见',
    ],
    effects: { zoey: -4, ego: 4, zoeyWarm: false },
  },
];

const ZOEY_S1_TURN2 = [
  {
    id: 's1-flex',
    label: '组里换老板瞎折腾，拿包出来歇俩月',
    send: ['组里换老板瞎折腾，拿包出来歇俩月', '接点独立顾问，清净多了'],
    replies: [
      '太阳打西边出来了',
      '工作狂舍得歇俩月🙄',
      '住Danny客厅受得了？',
      '大四他水池的碗都快长灵芝了',
      '听说北门买咖啡那排平房全拆了',
      '吞你硬币的可乐机也进废铁站了',
    ],
    effects: { zoey: 3, ego: 3, zoeyChatDepth: 1, zoeyS1Flex: true },
  },
  {
    id: 's1-stop',
    label: '换个地方喘口气，先下楼吃烧鸭饭',
    send: ['大厂螺丝钉拧久了，换个地方喘口气', '先下楼跟Danny吃烧鸭饭，回聊'],
    replies: [
      'Danny水槽里还没长蘑菇吧🙂',
      '去吃饭吧，我九点截稿，回见',
    ],
    effects: { zoey: 1, zoeyChatDepth: 1 },
    endChat: true,
  },
];

const ZOEY_S1_TURN3 = [
  {
    id: 's1-spark',
    label: '那台破可乐机还欠我两罐零度呢',
    send: ['毕业那天破机器还欠我两罐零度呢', '哪天碰上让你请杯冰美式抵账'],
    replies: [
      '两罐可乐记仇三年还得是你🙂',
      '行，记账上了',
      '主编在slack催命了，改完再聊',
    ],
    effects: { zoey: 6, zoeySpark: 1, zoeyChatDepth: 1 },
  },
  {
    id: 's1-deflect',
    label: '纯朋友组局瞎聊而已，你先赶截稿吧',
    send: ['纯朋友组局瞎聊而已', '你先赶截稿吧，我下楼买饭了'],
    replies: ['切，一被戳穿就溜，去吧'],
    effects: { zoey: 1 },
  },
];

const BARCODE = `<svg viewBox="0 0 137 32" preserveAspectRatio="none" role="img" aria-label="退件条形码 7749 8821 0042" shape-rendering="crispEdges"><path fill="currentColor" d="M10 0h1v32h-1zM12 0h1v32h-1zM14 0h1v32h-1zM16 0h1v32h-1zM18 0h1v32h-1zM20 0h3v32h-3zM26 0h3v32h-3zM32 0h1v32h-1zM34 0h1v32h-1zM38 0h3v32h-3zM42 0h1v32h-1zM46 0h3v32h-3zM50 0h3v32h-3zM56 0h1v32h-1zM58 0h1v32h-1zM60 0h3v32h-3zM66 0h1v32h-1zM68 0h1v32h-1zM72 0h3v32h-3zM76 0h1v32h-1zM78 0h1v32h-1zM80 0h3v32h-3zM86 0h1v32h-1zM88 0h1v32h-1zM90 0h3v32h-3zM96 0h3v32h-3zM102 0h1v32h-1zM104 0h1v32h-1zM106 0h1v32h-1zM110 0h3v32h-3zM114 0h1v32h-1zM116 0h3v32h-3zM122 0h3v32h-3zM126 0h1v32h-1z"/></svg>`;

async function sunsetZoey(ui) {
  // ---- Beat 1 · 14:15 FedEx drop-off receipt
  syncBeat(ui, {
    time: '14:15',
    power: 88,
    dateLabel: WED,
    sceneId: 'ch1_2_fedex_strip',
    eyebrow: '14:15 · 阿罕布拉 Valley Blvd · FedEx 网点',
    title: '剪断硅谷脐带：退件回执',
    bgmCue: 'bgm_121_valley_sun',
    stemStage: 0,
  });
  ui.page(
    'ch-fedex ch-anim-open',
    'FedEx · 电子回执',
    `<article class="ch-slip">
      <header class="ch-slip-head"><span class="ch-slip-brand">Fed<em>Ex</em></span><span>Drop-Off<br>Receipt</span></header>
      <div class="ch-slip-location"><b>Alhambra</b><span>Valley Blvd · 14:15</span></div>
      <small>Corporate IT Asset Return · Prepaid Label</small>
      <h3>16" Laptop &amp; 2× Hardware Keys</h3>
      <p>收件方 · IT Asset Recovery<br>Sunnyvale, CA 94089</p>
      <div class="ch-barcode">${BARCODE}</div>
      <span class="ch-slip-code">Tracking #7749-8821-0042</span>
      <span class="ch-slip-status">${uiIcon('check')}Return Accepted</span>
    </article>`,
    next('存好退件回执，跟前东家彻底两清了', 'save-slip'),
  );
  await ui.input();
  ui.append(
    `<div class="ch-slip-saved" role="status">${uiIcon('check')}已存入相册 · 退件回执</div>
     <p class="ch-slip-note">南湾那场冷雨里最后一件公物交清了。</p>`,
    '.ch-slip',
  );
  ui.controls('');
  await ui.beat(1150);
  await lockPhone(ui, 500);

  // ---- Beat 2 · 17:35 sunset Home → 信息 → inbox → Zoey (Frame-1 static openers, zero re-pop!)
  const zoeyLike = axes(ui).zoeyInsLike || 'none';
  const openers = ZOEY_OPENERS[zoeyLike] || ZOEY_OPENERS.none;
  recordStaticLines(ui, 'Zoey', openers, '17:35', 'c20-open');

  syncBeat(ui, {
    time: '17:35',
    power: 69,
    dateLabel: WED,
    sceneId: 'ch1_alhambra_sunset_skyline',
    eyebrow: '17:35 · 阿罕布拉二楼阳台 · 傍晚',
    title: '三年后的第一条消息',
    bgmCue: 'bgm_104_old_sofa',
    stemStage: 0,
  });
  await pressHome(ui, {
    clock: '17:35',
    dateLabel: WED,
    dateLine: '3 月 18 日　星期三 · 阿罕布拉',
    tint: 'sunset',
    cue: 'messages',
    badges: { messages: '1' },
    day: 18,
    banner: { title: 'Zoey', text: openers.at(-1) },
  });
  showInbox(ui, [
    { who: 'Zoey', preview: openers.at(-1), time: '17:35', unread: true, cue: true },
    ...quiet(ui, [
      ['Danny', '星期日', '有你坐镇哥终于不用天天交烧鸭税了👍'],
      ['老妈', '更早', '👍'],
      ['阿杰', '3月14日', '不耽误你摸牌了🫡'],
    ]),
  ]);
  await tapRow(ui, 'Zoey');

  const staticOpenMarkup = openers.map((t) => bubble(t, 'Zoey', true)).join('');
  showThread(ui, 'Zoey', ZOEY_2023_RELIC + stamp('今天 17:35 · 纽约 20:35 ET') + staticOpenMarkup, {
    controls: composer + ZOEY_C20.map((c, i) => choice(c.id, c.labelByLike(zoeyLike), i)).join(''),
  });
  const id = await waitChoiceId(ui, ZOEY_C20.map((c) => c.id));
  const pick = ZOEY_C20.find((c) => c.id === id) || ZOEY_C20[0];
  ui.controls(composer);
  await sendLines(ui, pick.sendByLike(zoeyLike), { who: 'Zoey', time: '17:36', slot: 'c20-' + pick.id });
  ui.onEffect?.(pick.effects);
  await incomingLines(ui, 'Zoey', pick.replies, { time: '17:37', slot: `c20-${pick.id}-reply` });

  if (pick.id === 'zoey-warm') {
    await hesitateDraft(ui, '上个月组里裁员把我踢了', 780);
    ui.controls(composer + ZOEY_S1_TURN2.map((c, i) => choice(c.id, c.label, i)).join(''));
    const t2Id = await waitChoiceId(ui, ZOEY_S1_TURN2.map((c) => c.id));
    const t2Pick = ZOEY_S1_TURN2.find((c) => c.id === t2Id) || ZOEY_S1_TURN2[0];
    ui.controls(composer);
    await sendLines(ui, t2Pick.send, { who: 'Zoey', time: '17:39', slot: 'c20-' + t2Pick.id });
    ui.onEffect?.(t2Pick.effects);
    await incomingLines(ui, 'Zoey', t2Pick.replies, { time: ['17:40', '17:41', '17:42'], slot: `c20-${t2Pick.id}-reply` });

    if (!t2Pick.endChat) {
      ui.controls(composer + ZOEY_S1_TURN3.map((c, i) => choice(c.id, c.label, i)).join(''));
      const t3Id = await waitChoiceId(ui, ZOEY_S1_TURN3.map((c) => c.id));
      const t3Pick = ZOEY_S1_TURN3.find((c) => c.id === t3Id) || ZOEY_S1_TURN3[0];
      ui.controls(composer);
      await sendLines(ui, t3Pick.send, { who: 'Zoey', time: '17:44', slot: 'c20-' + t3Pick.id });
      ui.onEffect?.(t3Pick.effects);
      await incomingLines(ui, 'Zoey', t3Pick.replies, { time: ['17:45', '17:46', '17:47'], slot: `c20-${t3Pick.id}-reply` });
      if (t3Pick.id === 's1-spark') {
        await sendDraft(ui, '行，去忙吧', { who: 'Zoey', time: '17:48', slot: 'c20-spark-bye', pauseRead: false });
        await ui.beat(320);
        attachTapbackOnLastOut(ui, '👍');
      }
    }
  }
  syncBeat(ui, { time: '17:50' });
  ui.controls(next('揣上 $1,200 活钱，周五晚下楼去周叔车库打深码夜 →', 'done-s1'));
  await ui.input();
}

// ============================================================================
// B · S2B–S3 · 23:55 $23.20 → 09:12 [C1.2 · T3] 四选一借 $2,000 → 19:40 黑色硬壳方格本
// ============================================================================
const FRI = '3月20日 星期五';
const SAT = '3月21日 星期六';
const FUND_ROUTES = [
  { id: 'FUND_ZOEY', label: '硬着头皮给 Zoey 发消息借 $2,000 周转一周', who: 'Zoey' },
  { id: 'FUND_DANNY', label: '隔着房门找 Danny 先借 $2,000 应急', who: 'Danny' },
  { id: 'FUND_CARD', label: '不求人了，直接走 Chase 信用卡 29.99% 预借现金套 $2,000', app: 'chase' },
  { id: 'FUND_PARENTS', label: '钱包里那张老爸给的私行美金副卡……先刷两万出来周转一下', app: 'chase' },
];
const deadAccount = (time, tail = '') => `
  <section class="ch-bank-card ch-bank-dead">
    <div class="ch-bank-brand"><b>CHASE</b><small>TOTAL CHECKING •••• 4092</small></div>
    <small>可用余额 · Available Balance · ${time}</small>
    <strong class="ch-dead-balance">$23.20</strong>
    <small class="ch-dead-cause">一楼车库深码夜单挑 · ${suit('A♠ A♥')} 河牌遭陈叔 ${suit('8♦ 6♦')} 两对清零</small>
  </section>
  <ul class="ch-activity" aria-label="近期交易">
    <li><span><b>Valley Blvd ATM · 现金取款</b><small>周五 22:31</small></span><em>−$1,200.00</em></li>
    <li><span><b>99 Ranch Market · Alhambra</b><small>周四</small></span><em>−$38.64</em></li>
    <li><span><b>Shell · S Atlantic Blvd</b><small>周三</small></span><em>−$46.10</em></li>
  </ul>${tail}`;

async function bustoutLoan(ui) {
  // ---- Beat 1 · 23:55 · Chase shows $23.20
  syncBeat(ui, {
    time: '23:55',
    power: 31,
    dateLabel: FRI,
    sceneId: 'ch1_alhambra_night_skyline',
    eyebrow: '23:55 · 阿罕布拉二楼阳台 · 深码夜之后',
    title: '只剩 $23.20',
    bgmCue: 'amb_fridge_hum',
    hardCut: true,
  });
  await pressHome(ui, {
    clock: '23:55',
    dateLabel: FRI,
    dateLine: '3 月 20 日　星期五',
    tint: 'night',
    cue: 'chase',
    day: 20,
    bankOverride: '$23.20',
    bankLow: true,
    bankSub: '深码夜见底 · 仅剩 $23.20',
    noteTitle: '周叔车库深码夜',
    notePreview: 'A♠A♥ 河牌被陈叔 8♦6♦ 清零',
  });
  await splash(ui, 'chase');
  ui.page(
    'ch-bank ch-anim-open',
    '账户',
    deadAccount('23:55', '<p class="ch-bank-note">昨晚输掉的不是算术，是看不起粘池街坊的傲慢。</p>'),
    next('按灭屏幕熬到天亮 →', 'lights-out'),
    CHASE_NAV,
  );
  await ui.input();
  await lockPhone(ui, 820);

  // ---- Beat 2 · 09:12 · [C1.2 · T3] 四选一筹款 $2,000
  syncBeat(ui, {
    time: '09:12',
    power: 64,
    dateLabel: SAT,
    sceneId: 'ch1_alhambra_day_skyline',
    eyebrow: '09:12 · 阿罕布拉二楼阳台 · 刺眼的清晨',
    title: '去哪凑这 $2,000',
    bgmCue: 'bgm_121_valley_sun',
    stemStage: 0,
  });
  ui.page('ch-bank', '账户', deadAccount('09:12'), next('退回主屏幕', 'to-home'), CHASE_NAV, { transition: 'fade' });
  await ui.input();
  showHome(ui, {
    clock: '09:13',
    dateLabel: SAT,
    dateLine: '3 月 21 日　星期六',
    tint: 'day',
    day: 21,
    bankOverride: '$23.20',
    bankLow: true,
    bankSub: '深码夜见底 · 差 $2,000 弹药',
    noteTitle: '杀回一楼车库清台陈叔',
    notePreview: '至少备足 $2,000 深码弹药 · 选一条路筹款',
    controls: FUND_ROUTES.map((r, i) => choice('fund-' + i, r.label, i)).join(''),
  });
  let picked;
  for (let id = await ui.input(); !(picked = FUND_ROUTES[Number(/^fund-(\d)$/.exec(id || '')?.[1])]); id = await ui.input()) {
    flashNativeCue(ui, '.ch-foot .sl-choice');
  }

  if (picked.id === 'FUND_ZOEY') await fundZoey(ui);
  else if (picked.id === 'FUND_DANNY') await fundDanny(ui);
  else if (picked.id === 'FUND_CARD') await fundCreditCard(ui);
  else await fundParents(ui);

  ui.controls(next('合上手机，下午去山谷大道文具店买个本子 →', 'to-notebook'));
  await ui.input();

  // ---- Beat 3 · 19:40 · 黑色硬壳方格本 · 第 1 页
  await notebookPage(ui);
}

// Route A · Zoey · anti-hack ramen check → instant $2,000 Zelle
async function fundZoey(ui) {
  await pressHome(ui, { clock: '09:13', dateLabel: SAT, dateLine: '3 月 21 日　星期六', cue: 'messages', day: 21 });
  showInbox(ui, [
    { who: 'Zoey', preview: lastLine(ui, 'Zoey', '改完这篇再聊'), time: '星期三', cue: true },
    ...quiet(ui, [
      ['Danny', '昨天', '今晚下楼搓两把'],
      ['老妈', '星期日', '👍'],
    ]),
  ]);
  await tapRow(ui, 'Zoey');
  showThread(ui, 'Zoey', priorThread(ui, 'Zoey') + stamp('今天 09:13 · 纽约 12:13 ET'), { controls: composer + next('硬着头皮给 Zoey 发条消息吧', 'compose') });
  await ui.input();
  ui.controls(composer);
  await hesitateDraft(ui, '手头出了点急事能不能借我两千刀', 680);
  await hesitateDraft(ui, '不好意思突然找你', 540);
  await sendDraft(ui, '在吗', { who: 'Zoey', time: '09:13', slot: 'fund-zoey-ping' });
  await incomingLines(ui, 'Zoey', ['刚买完咖啡回公寓', '咋了，大周六这么早找我'], { time: ['09:13', '09:14'], slot: 'fund-zoey-awake' });
  await sendLines(
    ui,
    ['我这边有笔钱临时卡住了', '方便zelle借我2000周转一周吗', '下周五前转回你'],
    { who: 'Zoey', time: '09:14', slot: 'fund-zoey-ask' },
  );
  await incomingLines(
    ui,
    'Zoey',
    ['？', '号让人盗了？', '先验个身', 'Danny大一干响火警那回煮的啥'],
    { time: ['09:15', '09:15', '09:16', '09:16'], slot: 'fund-zoey-check' },
  );
  ui.controls(composer + next('辛拉面，还卧了俩鸡蛋', 'answer'));
  await ui.input();
  ui.controls(composer);
  await sendDraft(ui, '辛拉面，还卧了俩鸡蛋', { who: 'Zoey', time: '09:16', slot: 'fund-zoey-answer' });
  await incomingLines(ui, 'Zoey', ['行，是活人', '还是尾号4918那个zelle吧'], { time: '09:17', slot: 'fund-zoey-ok' });
  dropBanner(ui, { app: 'chase', title: 'Chase · Zelle®', text: 'ZHIYU WANG 向你转账 +$2,000.00 · 备注：周转' });
  await incomingCard(ui, 'Zoey', zelleCard({ dir: 'in', amount: 2000, party: 'ZHIYU WANG', memo: '备注：周转' }), 950);
  recordTransfer(ui, 'Zoey', { dir: 'in', amount: 2000, memo: 'ZHIYU WANG · 周转', time: '09:18' }, 'fund-zoey-zelle');
  ui.onEffect?.({ zoey: 20, ego: -4, originFund: 'FUND_ZOEY', bankrollDelta: 2000 });
  await incoming(ui, 'Zoey', '转过去了，看下到没', { time: '09:18', slot: 'fund-zoey-sent' });

  ui.controls(
    composer +
      choice('polite', '收到了，谢了，下周五前连利息转你', 0) +
      choice('probe', '你都不问我拿两千刀去干嘛？', 1),
  );
  const deeper = (await waitChoiceId(ui, ['polite', 'probe'])) === 'probe';
  ui.controls(composer);
  if (deeper) {
    await sendDraft(ui, '你都不问我拿两千刀去干嘛？', { who: 'Zoey', time: '09:19', slot: 'fund-zoey-probe' });
    const guessLines = axes(ui).zoeyS1Flex
      ? ['周三你说拿包出来歇俩月', '我就猜你八成遇上事了']
      : ['大清早找人借两千肯定不是小事', '你死要面子的脾气我也懂'];
    await incomingLines(
      ui,
      'Zoey',
      [
        '🙂',
        ...guessLines,
        '下周五不凑手不用硬挤，说一声就行',
      ],
      { time: ['09:19', '09:20', '09:20', '09:20'], slot: 'fund-zoey-basement' },
    );
  } else {
    await sendDraft(ui, '收到了，谢了，下周五前连利息转你', { who: 'Zoey', time: '09:19', slot: 'fund-zoey-polite' });
    await incomingLines(
      ui,
      'Zoey',
      axes(ui).zoeyWarm === true ? ['少客套，碰面折成冰美式别赖账', '去楼下洗衣房扔衣服了，回聊'] : ['少客套，有事直说别硬扛', '先忙了'],
      { time: '09:20', slot: 'fund-zoey-door' },
    );
  }
}

// Route B · Danny · car insurance & tax reserve
async function fundDanny(ui) {
  await pressHome(ui, { clock: '09:13', dateLabel: SAT, dateLine: '3 月 21 日　星期六', cue: 'messages', day: 21 });
  showInbox(ui, [
    { who: 'Danny', preview: lastLine(ui, 'Danny', '明晚八点喊你👍'), time: '昨天', cue: true },
    ...quiet(ui, [
      ['Zoey', '星期三', '改完再聊'],
      ['老妈', '星期日', '👍'],
    ]),
  ]);
  await tapRow(ui, 'Danny');
  showThread(ui, 'Danny', priorThread(ui, 'Danny') + stamp('今天 09:13'), { controls: composer + next('醒了没', 'compose') });
  await ui.input();
  ui.controls(composer);
  await sendDraft(ui, '醒了没', { who: 'Danny', time: '09:13', slot: 'fund-danny-wake' });
  await incomingLines(ui, 'Danny', ['刚被你震醒🥱', '昨晚大乱斗连跪到三点半，咋了哥'], { time: '09:16', slot: 'fund-danny-yawn' });
  await sendLines(
    ui,
    ['昨晚在一楼跟陈叔单挑上头', '随身现金全搭进去了', '方便zelle借我2000周转几天吗', '下周赢回来立还'],
    { who: 'Danny', time: '09:17', slot: 'fund-danny-ask' },
  );
  await incomingLines(ui, 'Danny', ['卧槽昨晚688老头这么邪门？？', '等着啊我摸眼镜开手机银行'], { time: '09:17', slot: 'fund-danny-glasses' });
  dropBanner(ui, { app: 'chase', title: 'Chase · Zelle®', text: 'DANNY ZHOU (CAR INS & TAX) 转入 +$2,000.00' });
  await incomingCard(ui, 'Danny', zelleCard({ dir: 'in', amount: 2000, party: 'DANNY ZHOU', memo: 'SAVINGS - CAR INS &amp; TAX' }), 780);
  recordTransfer(ui, 'Danny', { dir: 'in', amount: 2000, memo: 'SAVINGS - CAR INS & TAX', time: '09:18' }, 'fund-danny-zelle');
  ui.onEffect?.({ danny: 16, dannyBond: 3, ego: -2, originFund: 'FUND_DANNY', bankrollDelta: 2000, dannyUsedReserveForYou: true });
  await incoming(ui, 'Danny', '过去了！今晚把陈叔烧鸭毛拔干净😤', { time: '09:18', slot: 'fund-danny-door' });

  ui.controls(
    composer +
      choice('polite', '谢了兄弟，赢回来第一时间还你', 0) +
      choice('probe', '回执怎么写着你的车险备用户？', 1),
  );
  const deeper = (await waitChoiceId(ui, ['polite', 'probe'])) === 'probe';
  ui.controls(composer);
  if (deeper) {
    await sendLines(ui, ['收到了', '回执怎么写着你的车险备用户？'], { who: 'Danny', time: '09:19', slot: 'fund-danny-probe' });
    await incomingCard(ui, 'Danny', stickerBubble('🐱💦', '橘猫冒汗贴纸'), 650);
    await incomingLines(
      ui,
      'Danny',
      [
        '害，看那么细干嘛💀',
        '支票卡刚扣完账单空了一点',
        '车险下月底才续呢',
        '再眯个回笼觉，中午买煎饼果子🫡',
      ],
      { time: ['09:20', '09:20', '09:20', '09:21'], slot: 'fund-danny-basement' },
    );
  } else {
    await sendDraft(ui, '谢了兄弟，赢回来第一时间还你', { who: 'Danny', time: '09:19', slot: 'fund-danny-polite' });
    await incoming(ui, 'Danny', '跟哥客气个屁，再眯会儿回笼觉🫡', { time: '09:20', slot: 'fund-danny-polite-reply' });
  }
}

// Route C · 信用卡 29.99% 现金预支
async function fundCreditCard(ui) {
  await pressHome(ui, { clock: '09:14', dateLabel: SAT, dateLine: '3 月 21 日　星期六', cue: 'chase', day: 21 });
  await splash(ui, 'chase');
  ui.page(
    'ch-bank ch-advance',
    'Cash Advance',
    `<section class="ch-bank-card"><div class="ch-bank-brand"><b>CHASE</b><small>SAPPHIRE® •••• 8841</small></div>
      <small>Cash Advance · Credit Line</small><strong>${money(2000)}</strong><small>可用预借现金 · 信用总额度 $4,500.00</small></section>
     <div class="ch-zelle-box ch-chase-sheet ch-advance-terms">
      <div class="ch-zelle-row"><span>APR 年化利率</span><b class="ch-apr">29.99%</b></div>
      <div class="ch-zelle-row"><span>手续费 Fee (5%)</span><b>$100.00</b></div>
      <div class="ch-zelle-row"><span>计息方式</span><span>当秒按日计息 · 零免息期</span></div>
      <div class="ch-zelle-row"><span>取现方式</span><span>Valley Blvd ATM 取现码</span></div>
     </div>
     <p class="ch-bank-note">预借现金无免息期，自取现当秒起按 29.99% 年化逐日复利计息。</p>`,
    next('签署高息预支并生成 ATM 取现码 (+$2,000.00)', 'sign-advance'),
    CHASE_NAV,
  );
  await ui.input();
  ui.controls(`<div class="ch-loading"><i></i>正在生成一次性取现码…</div>`);
  await ui.beat(820);
  ui.sound?.play?.('ios_pay');
  record(
    ui,
    'Chase Alerts (72166)',
    { dir: 'in', time: '09:34', text: 'Chase Alert: A $2,000.00 Cash Advance (+$100.00 fee) was processed on card ending 8841 at VALLEY BLVD ATM.' },
    'fund-card-sms',
  );
  ui.page(
    'ch-bank',
    '取现码',
    `<section class="ch-bank-card ch-atm-code"><div class="ch-bank-brand"><b>CHASE</b>${uiIcon('card')}</div>
      <small>ATM 一次性取现码 · 30 分钟内有效</small><strong>4419 · 2207</strong>
      <small>Valley Blvd &amp; Garfield Ave · Chase ATM</small></section>
     <p class="ch-pay-ok"><i>${uiIcon('check')}</i>已预支 +$2,000.00 · 欠款 $2,100.00 起按 29.99% 逐日计息</p>
     <p class="ch-bank-note">街角 ATM 咔哒吐出二十张崭新百元现钞。谁的人情都不欠。</p>`,
    '',
    CHASE_NAV,
    { transition: 'fade' },
  );
  dropBanner(ui, {
    app: 'messages',
    title: 'Chase Alerts (72166)',
    time: '09:34',
    text: 'Chase Alert: $2,000.00 Cash Advance (+$100.00 fee) on card 8841.',
  });
  ui.onEffect?.({ ego: 10, rep: -8, originFund: 'FUND_CARD', bankrollDelta: 2000 });
  await ui.beat(680);
}

// Route D · 盗刷老爸私行美金副卡 $20,000 → $318.50 低额预警 → 翻手机查出老爸末日期权爆仓 -$4.62M → Ink 潜台词拉锯
async function fundParents(ui) {
  await pressHome(ui, { clock: '09:14', dateLabel: SAT, dateLine: '3 月 21 日　星期六', apps: WITH_EQUITY, cue: 'chase', day: 21 });
  await splash(ui, 'chase');
  ui.page(
    'ch-bank ch-advance ch-anim-open',
    '绑定副卡转入',
    `<section class="ch-bank-card">
      <div class="ch-bank-brand"><b>J.P. MORGAN PRIVATE BANK</b><small>USD SUPP PLATINUM •••• 7710</small></div>
      <small>持卡人 CHEN JIANHENG · 大一入学留给你的美金白金副卡</small>
      <strong>${money(20000)}</strong>
      <small>印象里原授信总额度 $500,000.00 · 已三年未动用</small>
     </section>
     <div class="ch-zelle-box ch-chase-sheet ch-advance-terms">
      <div class="ch-zelle-row"><span>划转去向</span><b>Chase Checking ••4092</b></div>
      <div class="ch-zelle-row"><span>划转金额</span><b>$20,000.00</b></div>
      <div class="ch-zelle-row"><span>账单通知</span><span>实时触发主卡持有人短信</span></div>
     </div>
     <p class="ch-bank-note">老头子海外账上常年躺着几百万美金，先斩后奏刷两万做启动牌本，下周赢回来悄悄填上。</p>`,
    next('先把两万划到支票户应急，赢回来下周悄悄填上 (+$20,000.00)', 'swipe-dad-card'),
    CHASE_NAV,
  );
  await ui.input();
  ui.controls(`<div class="ch-loading"><i></i>正在请求摩根私行授权清算…</div>`);
  await ui.beat(760);
  ui.sound?.play?.('ios_pay');

  syncBeat(ui, { time: '09:16', title: '剩余可用额度：$318.50' });
  const lowAlert = 'JPM Private Bank Alert: $20,000.00 transfer on Supp Card ••7710 approved. LOW CREDIT WARNING: Remaining available limit is $318.50.';
  record(ui, 'Chase Alerts (72166)', { dir: 'in', time: '09:16', text: lowAlert }, 'fund-dad-low-alert');
  ui.page(
    'ch-bank ch-bank-dead',
    '低额预警',
    `<section class="ch-bank-card ch-bank-dead">
      <div class="ch-bank-brand"><b>J.P. MORGAN PRIVATE BANK</b><small>SUPP •••• 7710</small></div>
      <small>⚠️ LOW AVAILABLE CREDIT WARNING · 剩余可用额度</small>
      <strong class="ch-dead-balance">$318.50</strong>
      <small class="ch-dead-cause">已划出 $20,000.00 · 五十万美金额度的私行卡怎么直接见底了？！</small>
     </section>
     <p class="ch-bank-note">大一帮老陈头配海外账户时，你手机上还绑着他关联美股与私行保证金户的只读验证器。</p>`,
    next('退回主屏幕，点开「海外券商」查老爸关联账户', 'check-dad-broker'),
    CHASE_NAV,
    { transition: 'fade' },
  );
  dropBanner(ui, { app: 'messages', title: 'JPM Private Alert', time: '09:16', text: lowAlert });
  await ui.input();

  // Explicit Home -> 海外券商 App -> 揭开老爸末日期权爆仓 -$4,619,681.50
  await pressHome(ui, { clock: '09:18', dateLabel: SAT, dateLine: '3 月 21 日　星期六', apps: WITH_EQUITY, cue: 'equity', day: 21 });
  await splash(ui, 'equity', 360);
  syncBeat(ui, { time: '09:19', title: '书房凌晨两点的秘密：−$4,619,681.50' });
  ui.page(
    'ch-bank ch-anim-open',
    'IBKR · 保证金账户',
    `<section class="ch-bank-card ch-bank-dead">
      <div class="ch-bank-brand"><b>IBKR PRO · JPM LINKED</b><small>ACCT U8804192 · CHEN JIANHENG</small></div>
      <small>账户净清算价值 · Net Liquidation Value（峰值 $4,640,000.00）</small>
      <strong class="ch-dead-balance">$318.50</strong>
      <small class="ch-dead-cause">近八个月累计已实现盈亏：−$4,619,681.50（−99.56%）</small>
     </section>
     <ul class="ch-activity" aria-label="近期末日期权强平流水">
      <li><span><b>NVDA 0DTE 末日看涨期权 · 强平斩仓</b><small>03/13 北京 02:14 CST</small></span><em>−$1,480,000.00</em></li>
      <li><span><b>SPX 0DTE 末日宽跨期权 · 到期归零</b><small>03/06 北京 03:45 CST</small></span><em>−$1,190,000.00</em></li>
      <li><span><b>QQQ 0DTE 末日看涨期权 · 追保强平</b><small>02/20 北京 02:50 CST</small></span><em>−$1,949,681.50</em></li>
     </ul>
     <p class="ch-bank-note" style="color:#f4a940">⚠️ 纸质穿仓函红线：$18,000.00（周一美股开盘若低于此线，将自动向北京登记住宅寄出纸质追缴通知书——老妈会拆信看到！）</p>`,
    next('不能让穿仓信寄回家里……赶紧把 $18,000 退回去垫住强平线，只留两千应急', 'refund-18k-margin'),
  );
  await ui.input();
  ui.sound?.play?.('ios_pay');
  ui.onEffect?.({ ego: -4, rep: 2, family: 1, originFund: 'FUND_PARENTS', dad0dteKnown: true, bankrollDelta: 2000 });

  // 半小时后老陈头收到扣款提醒发来短信（Frame-1 静态落盘，零二次重弹）
  const dadOpen = ['刚收到私行扣款短信。', '遇到难处不会张嘴？手头紧拿去周转，别跟你妈提。'];
  recordStaticLines(ui, '老陈头', dadOpen, '09:42', 'fund-dad-open');
  syncBeat(ui, { time: '09:43', title: '太平洋两头的沉默赌徒' });
  await pressHome(ui, {
    clock: '09:43',
    dateLabel: SAT,
    dateLine: '3 月 21 日　星期六',
    apps: WITH_EQUITY,
    cue: 'messages',
    badges: { messages: '1' },
    day: 21,
    banner: { title: '老陈头', text: dadOpen[0] },
  });
  showInbox(ui, [
    { who: '老陈头', preview: dadOpen[1], time: '09:42', unread: true, cue: true },
    ...quiet(ui, [
      ['老妈', '星期日', '👍'],
      ['Danny', '昨天', '明晚八点喊你👍'],
      ['Zoey', '星期三', '改完这篇再聊'],
    ]),
  ]);
  await tapRow(ui, '老陈头');
  showThread(
    ui,
    '老陈头',
    priorThread(ui, '老陈头', 3, dadOpen) + stamp('今天 09:42 · 北京周日 00:42') + dadOpen.map((t) => bubble(t, '老陈头', true)).join(''),
    { controls: composer },
  );

  // 由 `.ink` 引擎接管潜台词退格微表演、三种交锋姿态与 Weave 收束
  await playInkScreenlifeKnot(
    ui,
    CH1_2_FUNDING_INK,
    'dad_card_aftermath',
    { incoming, sendDraft, hesitateDraft, dropBanner, incomingCard, composer, choice, waitChoiceId },
    { storyId: 'ch1_2_funding', initialContact: '老陈头' },
  );
}

// 黑色硬壳方格本 · 第 1 页 · Uncle Zhou's 8-seat garage table
const NB_SEATS = [
  [1, '物流老赵', '翻前乱跟 · 翻后一有下注就跑', 70, 46],
  [2, '贴膜阿强', '紧 · 一加注就是大对子', 150, 30],
  [3, '烧腊陈叔', '', 230, 46],
  [4, '月嫂林姐', '短码 · 一言不合全下', 266, 104],
  [5, '阿Ken', '河牌小注试探', 230, 162],
  [6, '我', '', 150, 178],
  [7, '空', 'Danny 的位子', 70, 162],
  [8, '空', '', 34, 104],
];
const NB_FIX = '粘池底对王 · 6/8 必跟到底 → 0% 空气偷鸡，顶对以上打满三条街重注收价值';
function notebookSketch() {
  const seats = NB_SEATS.map(
    ([n, name, , x, y]) =>
      `<g class="ch-nb-seat${n === 3 ? ' ch-nb-target' : ''}${n === 6 ? ' ch-nb-me' : ''}"><circle cx="${x}" cy="${y}" r="13"/><text x="${x}" y="${y + 4}" text-anchor="middle">${n}</text>` +
      `<text class="ch-nb-name" x="${x}" y="${y + (y > 104 ? 27 : -18)}" text-anchor="middle">${name}</text></g>`,
  ).join('');
  return `<svg class="ch-nb-sketch" viewBox="0 0 300 210" role="img" aria-label="一楼车库八人座位图，3 号位是烧腊陈叔">
    <ellipse class="ch-nb-felt" cx="150" cy="104" rx="98" ry="56"/>
    <ellipse class="ch-nb-felt-inner" cx="150" cy="104" rx="80" ry="42"/>
    <text class="ch-nb-dealer" x="150" y="108" text-anchor="middle">庄 · 周叔发牌</text>
    ${seats}
    <path class="ch-nb-arrow" d="M244 52q22-12 34-34"/>
  </svg>`;
}
async function notebookPage(ui) {
  syncBeat(ui, {
    time: '19:40',
    power: 58,
    dateLabel: SAT,
    sceneId: 'ch1_alhambra_night_skyline',
    eyebrow: '19:40 · 阿罕布拉二楼 · 黑色硬壳方格本',
    title: '第 1 页：一楼车库座位图',
    bgmCue: 'bgm_106_garage_felt',
    stemStage: 0,
  });
  const notes = NB_SEATS.filter(([n, , note]) => note || n === 3)
    .map(([n, name, note]) =>
      n === 3
        ? `<li class="ch-nb-line ch-nb-chen"><b>3 号位 · 烧腊陈叔（门牌 688）</b><span class="ch-nb-old">三枪空气诈唬</span><span class="ch-nb-fix" aria-live="polite"></span></li>`
        : `<li class="ch-nb-line"><b>${n} 号位 · ${name}</b><span>${note}</span></li>`,
    )
    .join('');
  ui.page(
    'ch-notebook ch-anim-open',
    '',
    `<article class="ch-nb-book" aria-label="黑色硬壳方格本 · 第 1 页">
      <header class="ch-nb-head"><b>黑色硬壳方格本 · 第 1 页</b><small>$3.50 · Valley Blvd 文具店 · 3/21</small></header>
      ${notebookSketch()}
      <ol class="ch-nb-notes">${notes}</ol>
    </article>`,
    next('划掉「三枪空气诈唬」，改写陈叔这一行', 'strike'),
  );
  await ui.input();
  ui.controls('');
  ui.sfx?.('ios_key', 0);
  ui.screen.querySelector('.ch-nb-old')?.classList.add('ch-nb-struck');
  ui.screen.querySelector('.ch-nb-chen')?.classList.add('ch-nb-locked');
  await ui.beat(380);
  const fix = ui.screen.querySelector('.ch-nb-fix');
  if (fix) {
    for (let i = 1; i <= NB_FIX.length; i++) {
      fix.textContent = NB_FIX.slice(0, i);
      if (i % 3 === 0) ui.sfx?.('ios_key', 56);
      await ui.beat(38);
    }
  }
  ui.onEffect?.({ hasBlackNotebook: true });
  ui.controls(next('合上方格本，揣着 $2,000 杀回一楼车库清台 →', 'close-book'));
  await ui.input();
}

// ============================================================================
// C · S4 · 周叔出师短信 → [C2.1] 云端挂 Agent → [C2.3] 圣莫尼卡栈桥还钱与 3D FaceTime
// ============================================================================
const THU = '4月2日 星期四';
const C21 = [
  {
    id: 'agent-guarded',
    label: '挂个巡检，推摘要但提交得你自己点',
    send: ['给你挂个巡检，十分钟推三行摘要', '自动回执关了，提交必须你自己点'],
    modeLabel: 'Manual Confirm Gate ON（回执需本人确认）',
    cardTitle: 'ticket-watch-agent · 云端巡检运行中',
    cardDesc: 'us-west-2 · 每 10 分钟扫描 32 家医院接口页 · 强制本人点确认',
    effects: { danny: 5, rep: 3, ego: -2, dannyAgentMode: 'confirm_required', wroteAntiSleepScript: false },
    replies: ['妥妥妥！！点一下两秒钟的事🫡', '晚上回来给你带烤鸭腿！'],
  },
  {
    id: 'agent-autopilot',
    label: '直接接通全自动秒回，异常才报警',
    send: ['直接给你接通全自动秒回，异常才报警', '悠着点用，别真连公司门都不进了'],
    modeLabel: 'Full Auto-Ack ON（常规工单全自动代回）',
    cardTitle: 'auto-reply-bot · 全自动托管运行中',
    cardDesc: 'us-west-2 · 24/7 自动抓取 32 家医院工单并按模板秒回',
    effects: { danny: 6, rep: -5, ego: 3, dannyAgentMode: 'full_auto', wroteAntiSleepScript: true },
    replies: ['卧槽神仙科技！！摸鱼自由了🔥', '赢了这锅晚上请你搓顿好的！'],
  },
];

const OPS_BACKLOG_ALERT = `<div class="ch-it-alert"><header>${uiIcon('bell')}<b>MedLine West · 接口配置工单</b></header>
  <strong>南加 32 家合作医院接口页 · 新增 4 条待确认</strong><p>PM @danny.z：下午四点半前确认参数回执，逾期触发升级报警</p></div>`;
const agentLinkBubble = ({ title, desc }) =>
  `<div class="ch-agent-link-bubble" role="group" aria-label="${title}">` +
  `<header><span>● LIVE · us-west-2</span><small>CloudOps</small></header>` +
  `<strong>${title}</strong><span>${desc}</span><em>点开监控面板可随时查看或暂停</em></div>`;

async function scriptAndRepay(ui) {
  const fund = axes(ui).originFund;
  // ---- Beat 1 · 16:30 · 周叔出师短句 (Frame-1 static, zero re-pop!)
  const zhou = [
    '阿廷，呢九晚你净赢三千八，陈叔输到怕咗你台电脑啦',
    '今晚起车库改打台湾麻雀，细庙装唔落真鲨鱼，去出面大场揾食啦！',
  ];
  recordStaticLines(ui, '周叔', zhou, '16:30', 'zhou-grad');
  syncBeat(ui, {
    time: '16:30',
    power: 72,
    dateLabel: THU,
    sceneId: 'ch1_alhambra_day_skyline',
    eyebrow: '16:30 · 阿罕布拉二楼阳台 · 九晚之后',
    title: '周叔的出师铁观音',
    bgmCue: 'bgm_121_valley_sun',
    stemStage: 0,
  });
  await pressHome(ui, {
    clock: '16:30',
    dateLabel: THU,
    dateLine: '4 月 2 日　星期四',
    apps: WITH_CLOUD,
    cue: 'messages',
    badges: { messages: '1' },
    day: 2,
    banner: { title: '周叔', text: zhou[0] },
  });
  const context = quiet(ui, [
    ['Danny', '昨天', '今晚把陈叔烧鸭毛拔干净😤'],
    ['Zoey', '3月18日', '改完再聊'],
    ['老妈', '更早', '👍'],
  ]);
  showInbox(ui, [{ who: '周叔', preview: zhou[1], time: '16:30', unread: true, cue: true }, ...context]);
  await tapRow(ui, '周叔');
  showThread(
    ui,
    '周叔',
    priorThread(ui, '周叔', 3, zhou) + stamp('今天 16:30') + zhou.map((t) => bubble(t, '周叔', true)).join(''),
    { controls: composer + next('多谢周叔照顾，改天买盒老婆饼放信箱', 'thank-zhou') },
  );
  await ui.input();
  ui.controls(composer);
  await sendDraft(ui, '多谢周叔照顾，改天买盒老婆饼放信箱', { who: '周叔', time: '16:32', slot: 'zhou-thanks' });
  await backToInbox(ui);

  // ---- Beat 2 · 16:41 · [C2.1 · T1] Danny 溜去 Commerce 求挂 AWS Agent (Frame-1 static sos!)
  const dannySos = ['江湖救急廷哥！！😭😭', '在屋里没'];
  syncBeat(ui, { time: '16:41', title: '在云服务器上替 Danny 挂个 Agent' });
  showInbox(ui, [{ who: '周叔', preview: '你：多谢周叔照顾，改天买盒老婆饼放信箱', time: '16:32', inert: true }, ...context]);
  recordStaticLines(ui, 'Danny', dannySos, '16:41', 'c21-sos');
  await popRow(ui, { who: 'Danny', preview: dannySos[0], time: '16:41', unread: true, cue: true });
  await tapRow(ui, 'Danny');
  showThread(
    ui,
    'Danny',
    priorThread(ui, 'Danny', 3, dannySos) + stamp('今天 16:41') + dannySos.map((t) => bubble(t, 'Danny', true)).join(''),
    { controls: composer + next('在，咋了', 'reply-sos') },
  );
  await ui.input();
  ui.controls(composer);
  await sendDraft(ui, '在，咋了', { who: 'Danny', time: '16:42', slot: 'c21-here' });
  await incomingCard(ui, 'Danny', stickerBubble('🐕🙇', '柴犬磕头贴纸'), 620);
  await incomingCard(ui, 'Danny', OPS_BACKLOG_ALERT, 880);
  record(ui, 'Danny', { dir: 'in', time: '16:42', text: '[截图] 32家合作医院接口配置工单提醒' }, 'c21-alert');
  await incomingLines(
    ui,
    'Danny',
    [
      '下午溜来牌室摸两把2/3，手机静音了💀',
      '刚看slack医院接口连更四条，差点社死',
      '你服务器空着吗',
      '帮我挂个盯工单的Agent呗🙏',
    ],
    { time: ['16:42', '16:43', '16:43', '16:44'], slot: 'c21-ask' },
  );
  ui.controls(composer + C21.map((c, i) => choice(c.id, c.label, i)).join(''));
  const id = await waitChoiceId(ui, C21.map((c) => c.id));
  const pick = C21.find((c) => c.id === id) || C21[0];
  ui.controls(composer);
  await sendLines(ui, pick.send, { who: 'Danny', time: '16:45', slot: pick.id });
  ui.onEffect?.(pick.effects);

  // Explicit Home -> CloudOps -> Deploy -> Home -> Messages -> Share card
  ui.controls(composer + next('退回主屏幕，去云控制台把实例挂起来', 'to-cloud-home'));
  await ui.input();
  await pressHome(ui, { clock: '16:46', dateLabel: THU, dateLine: '4 月 2 日　星期四', apps: WITH_CLOUD, cue: 'cloud', day: 2 });
  await splash(ui, 'cloud', 340);
  ui.page(
    'pa-cloudops ch-cloud-console ch-anim-open',
    'CloudOps · us-west-2',
    `<article class="ch-ops-card">
       <header><span>VPS · oregon-prod-01</span><b id="chOpsState">○ STANDBY</b></header>
       <strong>${pick.id === 'agent-guarded' ? 'ticket-watch-agent (Manual Confirm)' : 'auto-reply-bot (Full Auto-Ack)'}</strong>
       <p>轮询南加州 32 家合作医院接口配置页，解析变动并推送到 Danny 手机。</p>
       <div class="ch-ops-specs">
         <div><span>运行节点</span><b>AWS · us-west-2</b></div>
         <div><span>调度周期</span><b>每 10 分钟巡检</b></div>
         <div><span>回执策略</span><b>${pick.modeLabel}</b></div>
       </div>
     </article>`,
    next('一键启动云端实例 (Deploy Worker)', 'deploy-worker'),
  );
  await ui.input();
  ui.sound?.play?.('ios_pay');
  const stBadge = ui.screen.querySelector('#chOpsState');
  if (stBadge) {
    stBadge.textContent = '● RUNNING · 142 MB';
    stBadge.className = 'ch-ops-live';
  }
  syncBeat(ui, { time: '16:47' });
  ui.controls(next('实例已挂起 · 回信息把监控卡片发给 Danny', 'back-msg-home'));
  await ui.input();

  await pressHome(ui, { clock: '16:47', dateLabel: THU, dateLine: '4 月 2 日　星期四', apps: WITH_CLOUD, cue: 'messages', day: 2 });
  showInbox(ui, [
    { who: 'Danny', preview: '你：' + pick.send.at(-1), time: '16:45', cue: true },
    { who: '周叔', preview: '你：多谢周叔照顾，改天买盒老婆饼放信箱', time: '16:32', inert: true },
    ...context.filter((r) => r.who !== 'Danny'),
  ]);
  await tapRow(ui, 'Danny');
  showThread(ui, 'Danny', priorThread(ui, 'Danny', 4) + stamp('今天 16:47'), {
    controls: composer + next('发送云端 Agent 在线监控卡片', 'share-agent-link'),
  });
  await ui.input();
  ui.controls(composer);
  await sendCard(ui, agentLinkBubble({ title: pick.cardTitle, desc: pick.cardDesc }), { time: '16:47' });
  record(ui, 'Danny', { dir: 'out', time: '16:47', text: `[云端服务] ${pick.cardTitle}` }, 'c21-agent');
  await incomingLines(ui, 'Danny', pick.replies, { time: '16:48', slot: pick.id + '-reply' });

  if (fund === 'FUND_DANNY') {
    ui.controls(composer + next('顺手把 $2,000.00 车险底钱转回给 Danny', 'repay-danny'));
    await ui.input();
    ui.controls(composer);
    ui.onEffect?.({ repayOriginLoan: true });
    await sendCard(ui, zelleCard({ dir: 'out', amount: 2000, party: 'Danny Zhou', memo: '归还车险备用户本金', status: '已到账' }), {
      who: 'Danny',
      time: '16:49',
      slot: 'repay-danny',
      transfer: { amount: 2000, memo: '归还车险备用户本金' },
    });
    await incoming(ui, 'Danny', '收到！！车险这下稳了🫡', { time: '16:50', slot: 'repay-danny-ack' });
  } else if (fund === 'FUND_CARD') {
    ui.onEffect?.({ repayOriginLoan: true });
  } else if (fund === 'FUND_PARENTS') {
    ui.onEffect?.({ repayOriginLoan: true });
    await backToInbox(ui);
    showInbox(ui, [
      { who: '老陈头', preview: lastLine(ui, '老陈头', '早点把账平了，睡了。'), time: '3月21日', cue: true },
      { who: 'Danny', preview: lastLine(ui, 'Danny', pick.replies.at(-1)), time: '16:48', inert: true },
      { who: '周叔', preview: '你：多谢周叔照顾，改天买盒老婆饼放信箱', time: '16:32', inert: true },
    ]);
    await tapRow(ui, '老陈头');
    showThread(ui, '老陈头', priorThread(ui, '老陈头', 4) + stamp('今天 16:50 · 副卡额度已填平至 $20,318.50'), {
      controls: composer + next('给老陈头发条回执，把副卡最后 $2,000 缺口结清', 'repay-dad-card'),
    });
    await ui.input();
    ui.controls(composer);
    await sendCard(
      ui,
      `<div class="ch-wire-card ch-wire-hk"><header>J.P. Morgan Private Bank · 副卡还款回执</header><strong>+$2,000.00</strong><span>Chase ••4092 → Supp Card ••7710</span><small>可用额度已恢复：$20,318.50（高于强平线）</small></div>`,
      { time: '16:51' },
    );
    await playInkScreenlifeKnot(
      ui,
      CH1_2_FUNDING_INK,
      'dad_card_repay',
      { incoming, sendDraft, hesitateDraft, dropBanner, incomingCard, composer, choice, waitChoiceId },
      { storyId: 'ch1_2_funding', initialContact: '老陈头' },
    );
  }

  if (fund === 'FUND_ZOEY') {
    await backToInbox(ui);
    syncBeat(ui, {
      time: '18:02',
      sceneId: 'ch1_alhambra_sunset_skyline',
      eyebrow: '18:02 · 阿罕布拉二楼阳台 · 纽约 21:02 ET',
      title: '线上原路清账：退回的一百美金',
      stemStage: 1,
    });
    showInbox(ui, [
      { who: 'Zoey', preview: lastLine(ui, 'Zoey', '去楼下洗衣房扔衣服了，回聊'), time: '3月21日', cue: true },
      { who: 'Danny', preview: lastLine(ui, 'Danny', pick.replies.at(-1)), time: '16:48', inert: true },
      { who: '周叔', preview: '你：多谢周叔照顾，改天买盒老婆饼放信箱', time: '16:32', inert: true },
    ]);
    await tapRow(ui, 'Zoey');
    showThread(
      ui,
      'Zoey',
      priorThread(ui, 'Zoey', 4) + stamp('今天 18:02 · 纽约 21:02 ET'),
      { controls: composer + next('赢回来了，把 $2,000 本金再加 $100 利息一块转给 Zoey', 'repay-zoey') },
    );
    await ui.input();
    ui.controls(composer);
    ui.onEffect?.({ repayOriginLoan: true });
    await sendCard(ui, zelleCard({ dir: 'out', amount: 2100, party: 'ZHIYU WANG', memo: '备注：周转结清 + $100 咖啡利息', status: '已到账' }), {
      who: 'Zoey',
      time: '18:02',
      slot: 'repay-zoey',
      transfer: { amount: 2100, memo: '备注：周转结清 + $100 咖啡利息' },
    });
    await playInkScreenlifeKnot(
      ui,
      CH1_2_FUNDING_INK,
      'zoey_repay_interest',
      {
        incoming,
        sendDraft,
        hesitateDraft,
        dropBanner,
        incomingCard,
        composer,
        choice,
        waitChoiceId,
        renderCard: (cardType) =>
          cardType === 'zelle_in_100'
            ? zelleCard({ dir: 'in', amount: 100, party: 'ZHIYU WANG', memo: '备注：我又不开当铺' })
            : '',
      },
      { storyId: 'ch1_2_funding', initialContact: 'Zoey' },
    );
    recordTransfer(ui, 'Zoey', { dir: 'in', amount: 100, memo: 'ZHIYU WANG · 我又不开当铺', time: '18:04' }, 'repay-zoey-refund-100');
  }
  ui.controls(next('周六中午跟 Danny 去山谷大道夏蕙吃海南鸡饭 →', 'done-s4'));
  await ui.input();
}

// ============================================================================
// D · S4–S5 · 13:15 $1,450 房租分摊 → 14:05 PokerAtlas（洛杉矶本地三大平民牌室）
// ============================================================================
const SAT2 = '4月4日 星期六';
const VENUES = [
  {
    id: 'gardena',
    chip: 'Gardena',
    name: 'Gardena Card Club',
    where: 'Gardena · 12.4 mi · 约 22 分钟',
    felt: '#2f7a55',
    live: '31 Tables Live',
    tag: '$2/$3 主力常规桌',
    rows: [
      ['$1/$2 NLH', '$300', 9, 6],
      ['$2/$3 NLH', '$500', 14, 11, true],
      ['$5/$5 NLH', '$1,000', 4, 3],
      ['$4/$8 Limit', '—', 6, 0],
    ],
  },
  {
    id: 'bicycle',
    chip: 'Bicycle',
    name: 'The Bicycle Casino',
    where: 'Bell Gardens · 9.6 mi · 约 18 分钟',
    felt: '#1f4f9a',
    live: '96 Tables Live',
    tag: '$5/$5 黄筹码桌',
    rows: [
      ['$1/$2 NLH', '$300', 22, 9],
      ['$2/$3 NLH', '$500', 16, 14],
      ['$5/$5 NLH ★ 黄码', '$1,000', 11, 8, true],
      ['$10/$20 NLH', '$3,000', 2, 0],
    ],
  },
  {
    id: 'commerce',
    chip: 'Commerce',
    name: 'The Commerce Casino',
    where: 'Commerce · 7.8 mi · 约 16 分钟',
    felt: '#245c45',
    live: '224 Tables Live',
    tag: '$400 Weekend Deepstack',
    rows: [
      ['$1/$2 NLH', '$300', 41, 18],
      ['$2/$3 NLH', '$500', 27, 12],
      ['$5/$5 NLH ★ 黄码', '$1,000', 38, 11, true],
      ['$10/$25 NLH', '$2,500', 6, 3],
    ],
  },
];
const RAKE = [
  ['$7 Flat Drop', '见翻牌固定收 $6 + $1 Bad Beat 彩池，不论底池大小'],
  ['小级别吃亏', '$1/$2 一手平均底池 $60，抽水占比超 10% · 主打 $5/$5 黄码桌与深筹赛'],
  ['大小盲 Chop', '前位全弃时大小盲可协商各自收回盲注，不抽水'],
  ['筹码颜色', '黄 = $5 · 纯白大码 = $100（别认错百家乐过客手里的白码）'],
];

async function rentAndPokerAtlas(ui) {
  // ---- Beat 1 · 13:15 · Savoy CASH ONLY aftermath -> Chase $1,450 -> Danny short bubbles
  const dannyExcuse = ['刚海南鸡饭钱回头转你💀', '一号房租别管，我刷信用卡顶过去'];
  recordStaticLines(ui, 'Danny', dannyExcuse, '13:15', 'rent-excuse');
  syncBeat(ui, {
    time: '13:15',
    power: 91,
    dateLabel: SAT2,
    sceneId: 'ch1_alhambra_day_skyline',
    eyebrow: '13:15 · 从夏蕙西餐回到阿罕布拉二楼',
    title: '主动转出的 $1,450 分摊房租',
    bgmCue: 'bgm_121_valley_sun',
    stemStage: 0,
  });
  showThread(
    ui,
    'Danny',
    priorThread(ui, 'Danny', 3, dannyExcuse) + stamp('今天 13:15') + dannyExcuse.map((t) => bubble(t, 'Danny', true)).join(''),
    { controls: composer + next('退回主屏幕，打开 Chase 转账分摊房租', 'to-chase') },
  );
  await ui.input();

  await pressHome(ui, { clock: '13:16', dateLabel: SAT2, dateLine: '4 月 4 日　星期六', cue: 'chase', day: 4 });
  await splash(ui, 'chase');
  const before = liveBankroll(ui, 3800);
  ui.page(
    'ch-bank',
    'Zelle®',
    `<section class="ch-bank-card"><div class="ch-bank-brand"><b>CHASE</b>${zelleBadge}</div>
       <small>TOTAL CHECKING •••• 4092</small><strong>${money(before)}</strong><small>可用余额 · 含周叔车库九晚净赢</small></section>
     <div class="ch-zelle-box ch-chase-sheet">
       <div class="ch-zelle-row"><span>收款人</span><b>Danny Zhou · 室友</b></div>
       <div class="ch-zelle-row"><span>金额</span><b>$1,450.00</b></div>
       <div class="ch-zelle-row"><span>备注</span><span>4月分摊房租 · 1 号自动扣款</span></div>
       <div class="ch-zelle-row"><span>到账</span><span>实时入账</span></div>
     </div>`,
    next('确认 Zelle 转出 $1,450.00', 'confirm-rent'),
    CHASE_NAV,
  );
  await ui.input();
  ui.sound?.play?.('ios_pay');
  ui.onPayBill?.('la-rent-1-2');
  const after = liveBankroll(ui, Math.max(0, before - 1450));
  syncBeat(ui, { time: '13:17' });
  ui.page(
    'ch-bank',
    '已发送',
    `<section class="ch-chase-sheet ch-chase-zelle-confirm">
       <div class="ch-pay-ok"><i>${uiIcon('check')}</i><span>You sent</span></div>
       <strong class="ch-chase-amt">−$1,450.00</strong>
       <div class="ch-zelle-row"><span>To</span><b>Danny Zhou</b></div>
       <div class="ch-zelle-row"><span>From</span><span>Total Checking (...4092)</span></div>
       <div class="ch-zelle-row"><span>Confirmation #</span><span>ZL124092</span></div>
       <div class="ch-zelle-row"><span>可用余额</span><b>${money(after)}</b></div>
     </section>
     <p class="ch-pay-ok"><i>${uiIcon('check')}</i>整套公寓自动扣款不会跳票了</p>`,
    next('回到主屏幕', 'home-after-rent'),
    CHASE_NAV,
    { transition: 'fade' },
  );
  await ui.input();
  await pressHome(ui, { clock: '13:18', dateLabel: SAT2, dateLine: '4 月 4 日　星期六', cue: 'messages', day: 4 });
  showThread(
    ui,
    'Danny',
    priorThread(ui, 'Danny', 3) +
      stamp('今天 13:18') +
      messageRow('Justin', zelleCard({ dir: 'out', amount: 1450, party: 'Danny Zhou', memo: '4月分摊房租', status: '已到账' }), true),
  );
  recordTransfer(ui, 'Danny', { dir: 'out', amount: 1450, memo: '4月分摊房租', time: '13:18' }, 'rent-zelle');
  const rentPicks = [
    ['rent-warm', '别刷卡顶房租，早点把百家乐戒了', ['收着吧，别刷卡顶房租', '早点把百家乐戒了比啥都强'], { sawDannyCashShort: true, dannyBond: 2, danny: 4 }],
    ['rent-clean', '一码归一码，合租分摊天经地义', ['一码归一码', '住你屋子分摊一半天经地义'], { sawDannyCashShort: true, dannyBond: 1, danny: 2, ego: 1 }],
  ];
  ui.controls(composer + rentPicks.map(([cid, btnLabel], i) => choice(cid, btnLabel, i)).join(''));
  const rid = await waitChoiceId(ui, rentPicks.map(([cid]) => cid));
  const [, , rlines, reffects] = rentPicks.find(([cid]) => cid === rid) || rentPicks[0];
  ui.controls(composer);
  await sendLines(ui, rlines, { who: 'Danny', time: '13:19', slot: rid });
  ui.onEffect?.(reffects);
  await incomingLines(
    ui,
    'Danny',
    [
      '收到了哥🙏中午收银台丢死人了💀',
      '这周发牌员针对我，连撞两晚暗三条',
      '两点带你去commerce办卡开眼！',
    ],
    { time: ['13:19', '13:20', '13:20'], slot: 'rent-moved' },
  );
  ui.controls(next('回屋换件卫衣，看看今天哪儿开桌 →', 'to-atlas'));
  await ui.input();

  // ---- Beat 2 · 14:05 · Home → PokerAtlas
  syncBeat(ui, {
    time: '14:05',
    eyebrow: '14:05 · 阿罕布拉二楼 · 出发前',
    title: 'PokerAtlas：洛杉矶本地牌室实况',
    bgmCue: 'bgm_122_commerce_pulse',
    stemStage: 0,
  });
  await pressHome(ui, { clock: '14:05', dateLabel: SAT2, dateLine: '4 月 4 日　星期六', apps: WITH_ATLAS, cue: 'pokeratlas', day: 4 });
  ui.page('ch-pa-splash', '', `<div class="ch-pa-logo" aria-label="正在启动 PokerAtlas">${appIcon('pokeratlas')}</div><div class="ch-li-bar"><i></i></div>`);
  await ui.beat(440);
  await pokerAtlas(ui);
}

function venueBoard(v) {
  return `<div class="ch-pa2-grid" role="table" aria-label="${v.name} 现金桌排队">
    <div class="ch-pa2-row ch-pa2-hd" role="row"><span role="columnheader">级别</span><span role="columnheader">买入上限</span><span role="columnheader">在开</span><span role="columnheader">排队</span></div>
    ${v.rows
      .map(
        ([lvl, cap, open, wait, star]) =>
          `<div class="ch-pa2-row${star ? ' ch-pa2-star' : ''}" role="row"><span role="cell">${lvl}</span><span role="cell">${cap}</span><span role="cell">${open}</span><span role="cell"><em>${wait || '—'}</em></span></div>`,
      )
      .join('')}
  </div>`;
}
const CLOCK_START = 18 * 60 + 42;
const clockBoard = (left = CLOCK_START) => `<section class="ch-pa2-clock" aria-label="$400 Weekend Deepstack 赛事钟">
    <header><b>The Commerce Casino</b><small>$400 Weekend Deepstack · 已开放后报名</small></header>
    <div class="ch-pa2-face"><span class="ch-pa2-lv">Lv.3</span><time>${String(Math.floor(left / 60)).padStart(2, '0')}:${String(left % 60).padStart(2, '0')}</time><small>距下一级别</small></div>
    <div class="ch-pa2-blinds"><span><small>当前盲注</small><b>100 / 200</b><em>Big Blind Ante 200</em></span><span><small>下一级别</small><b>150 / 300</b><em>BB Ante 300</em></span></div>
    <div class="ch-pa2-stats"><span><b>186</b><small>Entries</small></span><span><b>$50,000</b><small>Guarantee</small></span><span><b>20,000</b><small>起始筹码</small></span><span><b>Lv.8</b><small>截止报名</small></span></div>
  </section>`;
function atlasBody(state) {
  const v = VENUES.find((x) => x.id === state.venue) || VENUES[0];
  const chips = VENUES.map((x) =>
    button(
      'venue-' + x.id,
      `<i style="--felt:${x.felt}"></i><b>${x.chip}</b><small>${x.tag}</small>`,
      'ch-pa2-venue' + (x.id === v.id ? ' on' : ''),
      x.id === v.id ? 'aria-current="true"' : '',
    ),
  ).join('');
  const tabs =
    button('tab-cash', '现金桌 · 排队', 'ch-pa-pill' + (state.tab === 'cash' ? ' on' : ''), state.tab === 'cash' ? 'aria-current="page" disabled' : '') +
    button(
      'tab-clock',
      '赛事钟 · $400 深筹',
      'ch-pa-pill' + (state.tab === 'clock' ? ' on' : ''),
      state.tab === 'clock' ? 'aria-current="page" disabled' : state.cueClock ? 'data-screenlife-next' : '',
    );
  const rake = `${button('rake', `抽水 Rake · $7 Flat Drop ${uiIcon('down')}`, 'ch-pa2-rake' + (state.rake ? ' on' : ''), `aria-expanded="${state.rake}"`)}
    <dl class="ch-pa2-drawer"${state.rake ? '' : ' hidden'}>${RAKE.map(([k, d]) => `<div><dt>${k}</dt><dd>${d}</dd></div>`).join('')}</dl>`;
  return `<div class="ch-pa2-mast"><span>${appIcon('pokeratlas')}PokerAtlas</span><b class="ch-pa-live">LIVE</b></div>
    <small class="ch-pa-location">${uiIcon('pin')}阿罕布拉 · 洛杉矶县 · 14:05 实时</small>
    <div class="ch-pa2-venues" role="tablist" aria-label="牌室">${chips}</div>
    <section class="ch-pa2-hero" style="--felt:${v.felt}"><h3>${v.name}</h3><p>${v.where}</p><span class="ch-pa2-livepill">${v.live}</span></section>
    <div class="ch-pa-pills" role="tablist">${tabs}</div>
    <section class="ch-pa2-board">${state.tab === 'clock' ? clockBoard(state.left) : venueBoard(v)}</section>
    ${rake}`;
}
async function pokerAtlas(ui) {
  const state = { venue: 'gardena', tab: 'cash', rake: false, cueClock: true, left: CLOCK_START };
  const render = (controls) => ui.page('ps-atlas ch-pa ch-pa2', '洛杉矶 · 实时牌桌', atlasBody(state), controls);
  const refresh = () => {
    const body = ui.screen.querySelector('.ch-body');
    if (body) body.innerHTML = atlasBody(state);
  };
  render('');
  let timer = 0;
  const startClock = () => {
    clearInterval(timer);
    timer = setInterval(() => {
      state.left = Math.max(0, state.left - 1);
      const t = ui.screen.querySelector('.ch-pa2-face time');
      if (t) t.textContent = `${String(Math.floor(state.left / 60)).padStart(2, '0')}:${String(state.left % 60).padStart(2, '0')}`;
    }, 1000);
  };
  ui.cleanupPage?.(() => clearInterval(timer));
  startClock();
  const done = next('锁定洛杉矶牌桌，下楼上五号公路出发 →', 'atlas-go');
  while (true) {
    const id = await ui.input();
    if (id === 'atlas-go') break;
    if (id?.startsWith('venue-')) state.venue = id.slice(6);
    else if (id === 'tab-cash') state.tab = 'cash';
    else if (id === 'tab-clock') {
      state.tab = 'clock';
      if (state.cueClock) {
        state.cueClock = false;
        ui.controls(done);
      }
    } else if (id === 'rake') state.rake = !state.rake;
    refresh();
  }
  clearInterval(timer);
}

// ============================================================================
// E · S6 · 01:52 冻结 $12,000 备签 I-539 → 02:18 [C2.2 · T2] Danny 挤牙膏首借 $3,000 → 02:34
// ============================================================================
const SUN = getChapterClockContext('1-2', '2026-04-12').displayDateZh;
const RESERVE = 12000;
const C22 = [
  {
    id: 'loan-warm',
    label: '二月刚来洛城他还给我抱过新被子呢……别问了，转他三千吧',
    amount: 3000,
    effects: { danny: 12, dannyBond: 2, ego: 3, rep: -4, dannyDebt: 3000, dannyLoan12Branch: 'warm' },
  },
  {
    id: 'loan-strict',
    label: '5/5封顶五百，咋一宿输三千多？',
    amount: 3000,
    effects: { danny: -4, rep: 6, ego: -4, dannyDebt: 3000, dannyLoan12Branch: 'strict' },
  },
  {
    id: 'loan-half',
    label: '3000拿不出，最多转你1500应急',
    amount: 1500,
    effects: { danny: -10, ego: -5, rep: 4, dannyDebt: 1500, dannyLoan12Branch: 'half' },
  },
];
const vaultMarkup = (total, frozen) => `
  <section class="ch-bank-card"><div class="ch-bank-brand"><b>CHASE</b><span class="ch-env-badge">牌本与签证专户</span></div>
    <small>TOTAL BANKROLL · 01:52</small><strong class="ch-vault-total">${money(total)}</strong><small>三周跨洛杉矶本地牌室累计</small></section>
  <div class="ch-vault ch-chase-sheet">
    <div class="ch-vault-acct"><small>TOTAL CHECKING ••4092 · 流动牌本</small><b class="ch-vault-live">${money(total - frozen)}</b></div>
    <div class="ch-vault-acct ch-vault-reserve${frozen ? ' ch-vault-locked' : ''}"><small>${uiIcon('lock')}I-539 / B-2 Financial Proof Reserve</small><b class="ch-vault-frozen">${money(frozen)}</b><em>${frozen ? '已冻结 · 至 USCIS 审结' : '冻结专户 · 未划转'}</em></div>
  </div>`;

async function threeWeeksAndLoan(ui) {
  // ---- Beat 1 · 01:52 · Commerce rooftop · $12,000 frozen for I-539
  syncBeat(ui, {
    time: '01:52',
    power: 44,
    dateLabel: SUN,
    sceneId: 'ch1_2_commerce_rooftop',
    eyebrow: '01:52 · Commerce 停车楼顶层 · 五号公路尾灯河',
    title: '冻结 $12,000：I-539 签证财力证明',
    bgmCue: 'bgm_123_rooftop_ledger',
    stemStage: 0,
  });
  const total = Math.max(liveBankroll(ui, 16200), RESERVE);
  const active = total - RESERVE;
  await pressHome(ui, { clock: '01:52', dateLabel: SUN, dateLine: '4 月 12 日　星期日', tint: 'night', apps: WITH_ATLAS, cue: 'chase', day: 12 });
  await splash(ui, 'chase');
  ui.page('ch-bank ch-anim-open', '牌本与签证专户', vaultMarkup(total, 0), next(`划转 ${money(RESERVE)} 冻结备签 I-539（留 ${money(active).replace('.00', '')} 流动牌本）`, 'freeze'), CHASE_NAV);
  await ui.input();
  ui.controls('');
  ui.sound?.play?.('chip_stack');
  const liveEl = ui.screen.querySelector('.ch-vault-live');
  const frozenEl = ui.screen.querySelector('.ch-vault-frozen');
  const steps = 14;
  for (let i = 1; i <= steps; i++) {
    const moved = Math.round((RESERVE * i) / steps);
    if (liveEl) liveEl.textContent = money(total - moved);
    if (frozenEl) frozenEl.textContent = money(moved);
    await ui.beat(34);
  }
  if (!axes(ui).i539Frozen) {
    ui.onEffect?.({ frozenReserveSet: RESERVE });
  }
  const reserve = ui.screen.querySelector('.ch-vault-reserve');
  reserve?.classList.add('ch-vault-locked');
  const note = reserve?.querySelector('em');
  if (note) note.textContent = '已冻结 · 至 USCIS 审结';
  ui.motion?.(reserve, [{ transform: 'scale(1)' }, { transform: 'scale(1.04)', offset: 0.4 }, { transform: 'scale(1)' }], { duration: 340, easing: 'cubic-bezier(0.34, 1.36, 0.64, 1)' });
  ui.append(`<p class="ch-pay-ok ch-keep-end"><i>${uiIcon('check')}</i>I-539 延期申请财力证明已锁定 · 流动牌本 ${money(active)}</p>`);
  ui.controls(next('吹够顶层夜风，开车回阿罕布拉 →', 'drive-home'));
  await ui.input();

  // ---- Beat 2 · 02:18 · Alhambra night balcony · [C2.2 · T2] ESTP-T slow-burn squeeze (zero re-pop!)
  const dannyNightOpen = [
    '睡了没',
    '刚听见你雅阁熄火关车门了',
    '今晚400刀深筹赛打得咋样👀',
  ];
  recordStaticLines(ui, 'Danny', dannyNightOpen, '02:18', 'c22-open');
  syncBeat(ui, {
    time: '02:18',
    power: 36,
    dateLabel: SUN,
    sceneId: 'ch1_alhambra_night_skyline',
    eyebrow: '02:18 · 阿罕布拉二楼阳台 · 凌晨灯海',
    title: '隔着一道房门的第一次开口',
    stemStage: 1,
  });
  await pressHome(ui, {
    clock: '02:18',
    dateLabel: SUN,
    dateLine: '4 月 12 日　星期日',
    tint: 'night',
    apps: WITH_ATLAS,
    cue: 'messages',
    badges: { messages: '1' },
    day: 12,
    banner: { title: 'Danny', text: dannyNightOpen[2] },
  });
  showInbox(ui, [
    { who: 'Danny', preview: dannyNightOpen[2], time: '02:18', unread: true, cue: true },
    ...quiet(ui, [
      ['周叔', '4月2日', '多谢周叔照顾'],
      ['Zoey', '4月2日', '我又不开当铺'],
      ['老妈', '3月21日', '👍'],
    ]),
  ]);
  await tapRow(ui, 'Danny');
  showThread(
    ui,
    'Danny',
    priorThread(ui, 'Danny', 3, dannyNightOpen) + stamp('今天 02:18') + dannyNightOpen.map((t) => bubble(t, 'Danny', true)).join(''),
    { controls: composer + next('刚上楼，进了决赛桌分了四千九', 'reply-win') },
  );
  await ui.input();
  ui.controls(composer);
  await sendDraft(ui, '刚上楼，进了决赛桌分了四千九', { who: 'Danny', time: '02:18', slot: 'c22-win' });
  await incomingLines(
    ui,
    'Danny',
    ['卧槽牛逼！！🔥', '下山三周连本带利干上一万六了吧', '真打成职业鲨鱼了'],
    { time: '02:19', slot: 'c22-hype' },
  );
  await sendLines(
    ui,
    ['刚在楼顶锁了一万二备明天交539表', '手头就留了四千二活钱', '十二点去5/5区找你怎么没见人'],
    { who: 'Danny', time: '02:19', slot: 'c22-ask-where' },
  );
  await incomingFalseStart(ui, 'Danny', 950, 560);
  await incomingLines(
    ui,
    'Danny',
    ['别提了', '今晚点儿背到家，十一点多就撤了💀', '连着三把大锅全死在河牌上', '这三天水下快三千多了😭😭'],
    { time: ['02:20', '02:21', '02:21', '02:22'], slot: 'c22-badbeat' },
  );
  await incomingFalseStart(ui, 'Danny', 1180, 620);
  await incomingLines(
    ui,
    'Danny',
    ['那个', '廷哥跟你商量个事', '那四千二活钱能借我3000周转吗🙏', '下周五发薪先还一半，月底前清干净'],
    { time: ['02:23', '02:23', '02:23', '02:24'], slot: 'c22-plea' },
  );

  ui.controls(composer + C22.map((c, i) => choice(c.id, c.label, i)).join(''));
  const id = await waitChoiceId(ui, C22.map((c) => c.id));
  const pick = C22.find((c) => c.id === id) || C22[0];
  ui.controls(composer);
  const card = (memo, cardTime = '02:26') =>
    sendCard(ui, zelleCard({ dir: 'out', amount: pick.amount, party: 'Danny Zhou', memo, status: '已到账' }), {
      who: 'Danny',
      time: cardTime,
      slot: 'c22-zelle',
      transfer: { amount: pick.amount, memo },
    });

  if (pick.id === 'loan-warm') {
    await hesitateDraft(ui, '你不是还有床底下铁盒那笔备用现金吗', 760);
    await card('周转', '02:25');
    await sendLines(
      ui,
      ['转过去了', '明早还得交420刀移民局申请费', '这两天先停手歇歇，别去追了'],
      { who: 'Danny', time: '02:25', slot: 'c22-warm' },
    );
    ui.onEffect?.(pick.effects);
    await incomingLines(
      ui,
      'Danny',
      [
        '卧槽廷哥……救老命了😭😭',
        '今晚输急眼去免佣百家乐追了两口庄',
        '把床底铁盒两千八老本也搭进去了🤮',
        '这就把记路单卸了，绝不再碰庄闲！！',
      ],
      { time: ['02:26', '02:26', '02:27', '02:27'], slot: 'c22-warm-reply' },
    );
    await sendDraft(ui, '卸干净，早点睡吧', { who: 'Danny', time: '02:27', slot: 'c22-warm-bye', pauseRead: false });
    await ui.beat(280);
    attachTapbackOnLastOut(ui, '🫡');
  } else if (pick.id === 'loan-strict') {
    await sendLines(
      ui,
      ['不对吧', '5/5封顶五百，连输三锅顶多一千五', '怎么一宿窟窿干到三千多了？'],
      { who: 'Danny', time: '02:25', slot: 'c22-strict-ask' },
    );
    await incomingLines(
      ui,
      'Danny',
      [
        '……跟干风控的真没法撒谎🫠',
        '十一点连死三把5/5上头了',
        '跑去免佣百家乐想一把翻回来',
        '结果连开四口闲，铁盒老本全洗白了……',
      ],
      { time: ['02:26', '02:26', '02:27', '02:27'], slot: 'c22-strict-hands' },
    );
    await sendLines(
      ui,
      ['拿负EV百家乐追德州回撤，嫌死得慢？', '路单当场删了', '还清前只准打2/3小桌每手记账'],
      { who: 'Danny', time: '02:28', slot: 'c22-strict-terms' },
    );
    await incomingLines(ui, 'Danny', ['行！！我都听你的', '再碰一口百家乐你打断我的手🙏'], { time: '02:29', slot: 'c22-strict-vow' });
    await card('借款3000 · 限打2/3记账', '02:29');
    ui.onEffect?.(pick.effects);
    await incoming(ui, 'Danny', '收到，下周五发薪先还头一笔🫡', { time: '02:30', slot: 'c22-strict-reply' });
  } else {
    await sendLines(
      ui,
      ['3000真拿不出来', '明早交完420申请费这就是全部本金', '最多转你1500应急，月底发薪清我'],
      { who: 'Danny', time: '02:25', slot: 'c22-half' },
    );
    await card('应急1500 · 月底结', '02:26');
    ui.onEffect?.(pick.effects);
    await incomingFalseStart(ui, 'Danny', 1250, 720);
    await incomingLines(
      ui,
      'Danny',
      ['收到了', '够顶一阵了，月底发工资准时转你', '不打扰你了，睡吧'],
      { time: ['02:27', '02:27', '02:28'], slot: 'c22-half-reply' },
    );
  }
  ui.controls(next('放下手机，望向凌晨两点半的灯海 →', 'to-hook'));
  await ui.input();

  // ---- Beat 3 · 02:34 · the hook into 1-3
  syncBeat(ui, { time: '02:34', power: 33, dateLabel: SUN, eyebrow: '02:34 · 阿罕布拉凌晨天际线', title: '线下发牌太慢了' });
  const sleepFocus = isZoeySleepFocus(2, 34);
  ui.page(
    `ch-lockscreen ch-anim-fade${sleepFocus ? ' is-sleep-focus' : ''}`,
    '',
    `<div class="ch-lock-top">${uiIcon('lock')}</div><div class="ch-clock">02:34</div><p class="ch-date">4 月 12 日　星期日</p>
     ${sleepFocus ? `<div class="ch-lock-focus-pill" role="status">${uiIcon('moon')} 睡眠专注模式</div>` : ''}
     <aside class="ch-lock-hook"><b>明天</b><p>$12,000 冻在卡里备签，线下发牌太慢——明天把客厅副屏搬进屋架起双显示器</p></aside>`,
    next('锁上手机 →', 'lock-end-1-2'),
  );
  const sbLeft = ui.screen?.closest?.('.ios-shell, #iosPhoneShell')?.querySelector?.('#iosSbLeft')
    || globalThis.document?.getElementById?.('iosSbLeft');
  if (sbLeft) sbLeft.textContent = 'AT&T';
  await ui.input();
  await lockPhone(ui, 560);
}

// ============================================================================
// Registry
// ============================================================================
export const CH1_2_VIEWS = {
  s1_2_sunset_zoey: sunsetZoey,
  s1_2_bustout_loan: bustoutLoan,
  s1_2_script_and_repay: scriptAndRepay,
  s1_2_rent_and_pokeratlas: rentAndPokerAtlas,
  s1_2_three_weeks_and_loan: threeWeeksAndLoan,
};
