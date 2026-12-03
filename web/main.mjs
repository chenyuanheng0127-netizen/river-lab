// 第五街 / Fifth Street (formerly River Lab) — Cinematic First-Person Poker Game & Training Suite.
// Opens on an atmospheric Title Screen -> Living First-Person City Rooms -> Full-Screen Immersive Table
// with 3D Human/Robot Dealers, live character table-talk, film slashes, 2.39:1 climax camera & 3-layer score.
// Classic Training Cash Table, Quick Tournaments, 24 Spot Puzzles & LAN Multiplayer remain seamlessly accessible.

import { createTableView } from './ui/table-view.mjs';
import { createDock } from './ui/dock.mjs';
import { createRail } from './ui/rail.mjs';
import { createCodexDrawer } from './ui/codex.mjs';
import { createTutorialCoach } from './ui/tutorial-coach.mjs';
import { createReview, exportHand } from './ui/review.mjs';
import { renderHistory, renderPlayers } from './ui/pages.mjs';
import { createLocalController } from './ui/local.mjs';
import { lessonMarkup } from './ui/lessons.mjs';
import { $, esc, money, signed, moveInk, capSentences, miniCard } from './ui/format.mjs';
import { parseCard, suitOf } from './core/cards.mjs';
import { LEVELS, squidLabel, nextSquidAward } from './core/table.mjs';
import { BOSS_MODE_TARGET, FREE_VENUES, getFreeVenue } from './core/free-venues.mjs';
import * as careerCore from './core/career.mjs';
import { PUZZLES } from './core/puzzles.mjs';
import * as story from './core/story/index.mjs';
import {
  getStageScript, getCutsceneScript, EXTRA_PUZZLES, BROADCAST_LINES,
  STAGE_SCREENLIFE_MAP, getScreenlifeSequence, getFaceTimeScript,
} from './core/story/index.mjs';
import { summarize } from './core/stats.mjs';
import { startCast } from './ui/cast.mjs';
import { createMusicEngine } from './ui/music.mjs';
import { createCinema } from './ui/cinema.mjs';
import { createPhoneUI } from './ui/phone.mjs';
import { rememberBroadcastHand } from './ui/phone-apps.mjs';
import { createScreenlifePlayer } from './ui/phone-screenlife.mjs';
import { createTableDialogue } from './ui/dialogue.mjs';
import { renderCareerHub, ORDERED_ENDGAME_STAGES } from './ui/vault.mjs';
import { openChipInspector, showChipToast } from './ui/chips.mjs';
import { resolveTrophySpec } from './ui/trophies.mjs';
import { availableDawnChoices, recordDawnPick } from './core/story/canon-v4.mjs';
import { stampBrand } from './brand.mjs';
import { createDevInspector } from './ui/dev-mode.mjs';
import { playGarageBustoutTakeover, playLaCardroomMontage } from './ui/table-montage.mjs';
import { initAxisWhisper } from './ui/axis-whisper.mjs';

let activeMontageCtrl = null;
const devActiveSegByStage = {};

const CH1_ENTRY_IDS = [
  'sl_1_1_layoff_car',
  'cg_1_1_s2_redlight',
  'sl_1_1_s3_home_apps',
  'cg_1_1_s4_sunnyvale_night',
  'sl_1_1_s4_text_danny',
  'sl_1_1_s5_i5_drive',
  'cg_1_1_s5_la_basin',
  'cg_1_1_s6_sofa_arrive',
  'sl_1_1_s6_s9_alhambra',
  'cg_1_1_s10_downstairs',
];

const CH12_POST_IDS = [
  'sl_1_2_s4a_script_repay',
  'cg_1_2_s3_savoy_cash_only',
  'sl_1_2_s3_rent_cover',
  'cg_1_2_s5_citadel_drive',
  'montage_1_2',
  'stage_1_2_outro',
  'sl_1_2_s7_ledger_and_loan',
];

function getDevSegmentsForStage(stageId) {
  if (stageId === '1-1') {
    return [
      { label: '01 · 车内裁员通知', ref: 'sl_1_1_layoff_car' },
      { label: '02 · 雨刮与红灯闸机 CG', ref: 'cg_1_1_s2_redlight' },
      { label: '03 · 主屏强探索(6应用)', ref: 'sl_1_1_s3_home_apps' },
      { label: '04 · 退租夜敲门 CG', ref: 'cg_1_1_s4_sunnyvale_night' },
      { label: '05 · 短信投奔 Danny', ref: 'sl_1_1_s4_text_danny' },
      { label: '06 · 五号公路车载电话', ref: 'sl_1_1_s5_i5_drive' },
      { label: '07 · 葡萄藤俯瞰洛城 CG', ref: 'cg_1_1_s5_la_basin' },
      { label: '08 · 阳台灯芯绒沙发 CG', ref: 'cg_1_1_s6_sofa_arrive' },
      { label: '09 · 求职与视频面试', ref: 'sl_1_1_s6_s9_alhambra' },
      { label: '10 · 凌晨刷 Zoey IG', ref: 'ch1_zoey_ig' },
      { label: '11 · 下楼进周叔车库 CG', ref: 'cg_1_1_s10_downstairs' },
      { label: '12 · 一楼车库 $1/$2 牌桌', ref: 'table_1_1' },
      { label: '13 · 散场收摊尾声 CG', ref: 'stage_1_1_outro' },
    ];
  }
  if (stageId === '1-2') {
    return [
      { label: '01 · FedEx退件与落日Zoey', ref: 'sl_1_2_s1_fedex' },
      { label: '02 · 车库深码夜开台 CG', ref: 'stage_1_2_intro' },
      { label: '03 · 车库深码桌(前2手)', ref: 'table_1_2_p1' },
      { label: '04 · ⚡1v1破产接管($23.20)', ref: 'bustout_1_2' },
      { label: '05 · 四选一筹款 $2,000', ref: 'sl_1_2_s2_bustout_loan' },
      { label: '06 · 车库复仇清台桌', ref: 'table_1_2_p2' },
      { label: '07 · 周叔出师与云端Agent', ref: 'sl_1_2_s4a_script_repay' },
      { label: '08 · 夏蕙鸡饭只收现金 CG', ref: 'cg_1_2_s3_savoy_cash_only' },
      { label: '09 · 垫付房租与PokerAtlas', ref: 'sl_1_2_s3_rent_cover' },
      { label: '10 · 五号公路亚述城墙 CG', ref: 'cg_1_2_s5_citadel_drive' },
      { label: '11 · 🎬三大本地赌场蒙太奇', ref: 'montage_1_2' },
      { label: '12 · 凌晨顶楼尾灯河 CG', ref: 'stage_1_2_outro' },
      { label: '13 · 锁仓$12k与Danny借钱', ref: 'sl_1_2_s7_ledger_and_loan' },
    ];
  }
  return [
    { label: '01 · 本关序幕 CG', ref: 'generic_intro_cg' },
    { label: '02 · 本关手机演出', ref: 'generic_intro_sl' },
    { label: '03 · 牌桌实战', ref: 'generic_table' },
    { label: '04 · 散场尾声 CG', ref: 'generic_outro' },
  ];
}

function markDevSegByRef(stageId, ref) {
  if (!stageId || !ref) return;
  const list = getDevSegmentsForStage(stageId);
  const idx = list.findIndex(s => s.ref === ref);
  if (idx >= 0) {
    devActiveSegByStage[stageId] = idx;
    dev?.refresh?.();
  }
}

const { ACTS, CITIES, STAGES, getStage, rewindToSnapshot } = careerCore;

// Table themes stylesheet is statically linked in index.html; ensure link exists without redundant HEAD fetch
function loadOptionalTableThemesCss() {
  if (document.querySelector('link[href*="table-themes.css"]')) return;
  document.head?.appendChild(Object.assign(document.createElement('link'), {
    rel: 'stylesheet',
    href: 'css/table-themes.css',
  }));
}
loadOptionalTableThemesCss();
stampBrand();

// ------------------------------------------------------------------ platform & audio
const params = new URLSearchParams(location.search);
const LAN = params.has('room') || location.pathname.startsWith('/room');
let sound = { play() {}, unlock() {}, setMuted() {}, setVolume() {} };
try { const mod = await import('./ui/sound.mjs'); sound = mod.createSound({ volume: 0.7 }); } catch { /* sound optional */ }
let music = { setMode() {}, unlock() {}, setMuted() {}, setVolume() {}, setVoiceDuck() {}, triggerRiverSilence() {}, playSting() {}, stop() {} };
try { music = createMusicEngine({ volume: 0.48 }); } catch { /* music optional */ }
let voiceover = { unlock() {}, setEnabled() {}, setMuted() {}, setVolume() {}, speak() {}, speakCutsceneBeat() {}, speakInPersonBeat() {}, speakInPersonChoice() {}, speakFaceTimeLine() {}, speakCommentary() {}, speakTableTalk() {}, speakDealer() {}, stop() {}, stopAll() {}, isSpeaking: () => false };
try { const mod = await import('./ui/voiceover.mjs'); voiceover = mod.createVoiceover({ music, getSettings: () => controller?.session?.settings }); } catch { /* voiceover optional */ }
globalThis.riverLabVoiceover = voiceover;
const unlockAudio = () => { sound.unlock?.(); music.unlock?.(); voiceover.unlock?.(); };
for (const ev of ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchend', 'click', 'keydown']) {
  addEventListener(ev, unlockAudio, { capture: true, passive: true });
}

function toast(text, { tone = '', ms = 3400 } = {}) {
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
    let settled = false;
    const finish = v => {
      if (settled) return;
      settled = true;
      d.removeEventListener('close', onClose);
      resolve(v);
    };
    const onClose = () => finish(false);
    const done = v => { finish(v); if (d.open) d.close(); };
    d.addEventListener('close', onClose, { once: true });
    $('confirmYes').onclick = () => done(true);
    $('confirmNo').onclick = () => done(false);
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

// ------------------------------------------------------------------ views, cinema & live dialogue
const stageHost = $('stageHost');
const stageEl = $('stage');
const settingsAccess = { animSpeed: () => 1, animations: () => true };
const cinema = createCinema({ root: document.body, stageHost, music });
const dialogue = createTableDialogue(stageEl);

let controller;
let phone = null;
let screenlife = null;
let cast = null;
let dev = null;
let careerSubTab = 'quick', puzzleFilter = 'all';
let seenHistoryLen = 0, lastHandKey = '';
const firedSlashes = new Set();
const firedMidBeats = new Set();
const playedExitKeys = new Set();
let deferredStageFinaleSummary = null;
let pendingMidBeatTrigger = null;
let transitionToken = 0, finaleTimer = 0, roomSeqTimer = 0, roomDialogueTimer = 0;
let pendingNightReturn = null, lastStageOutcome = null, midBeatShowing = false;
let syncState = () => {};

const broadcastNode = Object.assign(document.createElement('div'), { className: 'broadcast-l3', id: 'broadcastL3', hidden: true });
broadcastNode.innerHTML = '<b>TITAN TV</b><span></span>';
stageHost.appendChild(broadcastNode);

const proactiveNoteNode = Object.assign(document.createElement('aside'), {
  className: 'proactive-hand-note',
  id: 'proactiveHandNote',
  hidden: true,
});
stageHost.appendChild(proactiveNoteNode);
const tutorialCoach = createTutorialCoach(stageHost, {
  sound,
  onOpenCodex: (tab) => {
    codex.open(tab || 'hands');
    syncCodexBtnState();
  },
  onExecuteAction: (type, amount) => {
    if (codex.isProactiveOpen()) {
      codex.close({ foldToCorner: true });
      syncCodexBtnState();
    }
    hideProactiveHandNote();
    controller?.act(type, amount);
  },
  getSolvedQuizzes: () => controller?.career?.tutQuizSolved || {},
  onQuizSolved: (quizId, payload) => {
    if (!controller?.career) return;
    if (!controller.career.tutQuizSolved || typeof controller.career.tutQuizSolved !== 'object') {
      controller.career.tutQuizSolved = {};
    }
    controller.career.tutQuizSolved[quizId] = payload;
    controller.save?.();
  },
});
const proactiveShownKeys = new Set();
let lastSpokenCoachKey = '';
const SAMPLE_STRAIGHT_CARDS = ['9s', '8d', '7c', '6h', '5s'].map(parseCard);
function hideProactiveHandNote() {
  if (!proactiveNoteNode.hidden) {
    proactiveNoteNode.hidden = true;
    proactiveNoteNode.innerHTML = '';
  }
}
let broadcastTimer = 0;
function showBroadcastL3(category) {
  const t = controller?.tournament;
  const script = t?.id ? getStageScript(t.id) : null;
  if (!script?.broadcast) return;
  const lines = BROADCAST_LINES?.[category];
  if (!Array.isArray(lines) || !lines.length) return;
  const text = lines[Math.floor(Math.random() * lines.length)];
  broadcastNode.querySelector('b').textContent = t.city === 'vegas' ? 'BALLER LIVE' : 'TITAN TV';
  broadcastNode.querySelector('span').textContent = text;
  broadcastNode.hidden = false;
  requestAnimationFrame(() => broadcastNode.classList.add('on'));
  clearTimeout(broadcastTimer);
  broadcastTimer = setTimeout(() => {
    broadcastNode.classList.remove('on');
    setTimeout(() => { if (!broadcastNode.classList.contains('on')) broadcastNode.hidden = true; }, 320);
  }, 4500);
}

function activeCity() {
  if (controller?.tournament?.city) return controller.tournament.city;
  if (controller?.activeMode === 'endgame') {
    const spot = controller.snapshot?.()?.endgame?.playableSpot;
    if (spot?.city) return spot.city;
  }
  if (controller?.game?.tableLevel === 'kpc-squid') return 'jeju';
  return 'la';
}

function currentStage() {
  if (!controller) return null;
  if (controller.activeMode === 'career') {
    return controller.snapshot?.()?.careerStage || (controller.career?.currentStageId ? getStage(controller.career.currentStageId) : null);
  }
  return null;
}

function setImmersive(on) {
  document.body.classList.toggle('mode-immersive', !!on);
  if (!on) {
    document.body.classList.remove('mode-cash');
    if ($('ghCashBar')) $('ghCashBar').hidden = true;
  }
  $('gameHud').hidden = !on;
  if (!on) {
    $('view-table').classList.remove('coach-peek');
    $('railBtn')?.setAttribute('aria-pressed', String(controller?.session?.settings?.rail !== false));
    $('sideCoachBtn')?.classList.toggle('active', controller?.session?.settings?.rail !== false);
  } else {
    const peek = $('view-table').classList.contains('coach-peek');
    $('railBtn')?.setAttribute('aria-pressed', String(peek));
    $('sideCoachBtn')?.classList.toggle('active', peek);
  }
  requestAnimationFrame(() => table.resize(stageHost));
}

const table = createTableView(stageEl, {
  sound,
  settings: settingsAccess,
  onSeatClick: seat => {
    if (seat > 0 && (controller?.activeMode === 'cash' || !document.body.classList.contains('mode-immersive'))) {
      sound.play('button');
      if (!LAN) {
        openCashSubView('players');
      } else {
        setView('players');
      }
    }
  },
  onClimax(phase, info) {
    const city = activeCity();
    if (phase === 'start') {
      const caption = info.game?.isCoolerClimaxHand ? '比佛利深筹决胜局 · 全部筹码推入底池' : 'ALL-IN 摊牌 · 决定命运的公共牌';
      cinema.setTableCamera({ zoom: 1.05, y: -6, duration: 520 });
      cinema.enterClimax({ city, caption, intensity: info.game?.isCoolerClimaxHand ? 1 : 0.88 });
    } else if (phase === 'river') {
      cinema.riverBeat(1050);
      showBroadcastL3(info.game?.isCoolerClimaxHand ? 'cooler' : 'riverHeroCall');
    }
  },
});

function seatTitles(game) {
  return game.players.map((p, seat) => {
    if (seat === 0 || p.busted || !game.stats?.[seat]) return '';
    const m = summarize(game.stats[seat]);
    if (!m.hands) return `${p.name}`;
    const pct = x => x === null ? '—' : `${Math.round(x * 100)}%`;
    return `${p.name} · ${m.hands} 手 · VPIP ${pct(m.vpip)} / PFR ${pct(m.pfr)}`;
  });
}
new ResizeObserver(() => table.resize(stageHost)).observe(stageHost);

const review = createReview({
  dialog: $('reviewDialog'), body: $('reviewBody'),
  onNext: () => controller?.next(),
  onLesson: d => openLesson(lessonMarkup(d.hole, d.board, d, d.bettingLesson)),
  requestAI: (entry, retry) => requestAI(entry, retry),
  aiConfig: () => aiConfig, toast,
});
$('copyHandBtn').onclick = () => review.copy();
$('reviewNextBtn').onclick = () => {
  $('reviewDialog').close();
  if (controller?.tournament && controller.tournament.status !== 'playing') {
    showCinematicStageFinale(controller.getStageSummary?.());
    return;
  }
  controller?.next();
};
$('reviewDialog').addEventListener('close', () => review.close());

function openLesson(html) { $('lessonBody').innerHTML = capSentences(html); $('lessonDialog').showModal(); }

const dock = createDock($('actionDock'), {
  sound,
  getGame: () => controller?.snapshot()?.game,
  onBeforeAct: (type, amount, meta) => tutorialCoach.interceptAction(type, amount, meta),
  onAct: (type, amount) => {
    sound.play('button');
    if (codex.isProactiveOpen()) {
      codex.close({ foldToCorner: true });
      syncCodexBtnState();
    }
    hideProactiveHandNote();
    controller?.act(type, amount);
  },
  onNext: () => { cinema.exitClimax({ nextMode: desiredTableMusic(), city: activeCity() }); controller?.next(); },
  onReview: () => openCurrentReview(),
  onShowBluff: () => {
    sound.play('flip');
    if (controller?.showBluff?.()) {
      dialogue.onShowBluff(controller.game);
      showBroadcastL3('bluffShown');
    }
  },
  onStageDone: () => showCinematicStageFinale(controller?.getStageSummary?.()),
  onEndgameNext: nextPuz => {
    sound.play('button');
    if (nextPuz) enterEndgameChallenge(nextPuz);
    else if (controller?.nextEndgameChallenge) {
      const g = controller.nextEndgameChallenge();
      if (g) syncState();
      else showCareer('puzzles');
    }
  },
  onEndgameRetry: () => {
    sound.play('button');
    controller?.retryEndgameChallenge?.();
    syncState();
  },
  onEndgameBack: () => {
    sound.play('button');
    controller?.exitEndgameChallenge?.();
    showCareer('puzzles');
  },
});
table.resize(stageHost);

const rail = createRail($('railScroll'), {
  tabsRoot: document.querySelector('.rail-tabs'),
  onAnswer: (id, correct, value) => controller?.markAnswered?.(id, correct, value),
  getAnswered: () => controller?.session?.answered || {},
  onOpenLesson: openLesson,
  lessonSeen: key => controller?.lessonSeen?.(key),
  showRangeEquity: () => controller?.session?.settings?.rangeEquity === true,
});
table.onFrame(index => rail.frame(index));

const codex = createCodexDrawer($('codexDrawer'), {
  getGame: () => controller?.snapshot()?.game,
  getCareer: () => controller?.snapshot()?.career,
  getStage: () => currentStage(),
  getSession: () => controller?.session,
  onOpenMedals: () => openMedalsShowcase(),
  sound,
  onRender: () => cast?.refresh?.(),
  onFoldToCorner: () => {
    const btn = $('codexPeekBtn');
    if (btn) {
      btn.classList.remove('booklet-landed');
      void btn.offsetWidth;
      btn.classList.add('booklet-landed');
      setTimeout(() => btn.classList.remove('booklet-landed'), 1200);
    }
    syncCodexBtnState();
  },
});

function syncCodexBtnState() {
  const isOpen = codex.isOpen();
  $('codexPeekBtn')?.classList.toggle('active', isOpen);
  if (isOpen && $('sideCodexDot')) $('sideCodexDot').hidden = true;
}

$('codexPeekBtn')?.addEventListener('click', () => {
  sound.play('button');
  codex.toggle();
  syncCodexBtnState();
});

$('codexDrawer')?.addEventListener('click', e => {
  if (e.target.closest('#codexCloseBtn')) setTimeout(syncCodexBtnState, 0);
});
$('railPanel')?.addEventListener('click', e => {
  if (e.target.closest('[data-open-codex]')) {
    sound.play('button');
    codex.open('hands');
    syncCodexBtnState();
  }
});

function desiredTableMusic() {
  const t = controller?.tournament;
  if (!t) return controller?.game?.squidMode ? 'squid' : 'ambient';
  if (t.format === 'squid') return 'squid';
  if (t.format === 'headsup' || (!['cash', 'squid', 'collusion'].includes(t.format) && t.remaining === 2)) {
    return 'headsup';
  }
  if (t.format === 'collusion') return 'bubble';
  if (!['cash', 'squid', 'headsup', 'collusion'].includes(t.format) && t.remaining <= t.paidPlaces + 2 && t.remaining > t.paidPlaces && t.remaining > 2) {
    return 'bubble';
  }
  return 'ambient';
}

let view = 'table';
let returnContext = { type: 'title' };

function syncTableBackButton(mode) {
  const btn = $('ghMenuBtn');
  if (!btn) return;
  const map = {
    career: { text: '‹ 房间', title: '回到生涯房间' },
    quick: { text: '‹ 锦标赛', title: '返回单场锦标赛列表' },
    endgame: { text: '‹ 残局', title: '返回残局闯关列表' },
    cash: { text: '‹ 主屏幕', title: '返回主屏幕' },
  };
  const cfg = map[mode] || map.cash;
  btn.textContent = cfg.text;
  btn.title = cfg.title;
}

function syncTopbarNavigation() {
  document.body.classList.toggle('clean-topbar', !LAN);
  document.body.dataset.view = view;
  document.body.dataset.hubTab = careerSubTab || '';
  const backBtn = $('topbarBackBtn');
  if (backBtn) {
    backBtn.hidden = Boolean(LAN);
    const labelMap = {
      cash: '‹ 返回自由牌桌',
      'career-room': '‹ 返回房间',
      'career-table': '‹ 返回牌桌',
      'quick-table': '‹ 返回牌桌',
      'endgame-table': '‹ 返回牌桌',
      title: '‹ 返回主屏幕',
    };
    backBtn.textContent = labelMap[returnContext?.type] || '‹ 返回主屏幕';
  }
  const subnav = $('topbarSubnav');
  if (subnav) {
    const showSub = !LAN && (view === 'history' || view === 'players');
    subnav.hidden = !showSub;
    subnav.querySelectorAll('[data-subview]').forEach(b => {
      b.classList.toggle('on', b.dataset.subview === view);
    });
  }
}

function resumeActiveTable(kind) {
  cinema.hideCurtain?.();
  cinema.hideFinale();
  cinema.hideWorld();
  screenlife?.stop?.();
  const isCareer = kind === 'career';
  const isCash = kind === 'cash';
  phone?.close({ silentSync: true });
  phone?.setVisible(isCareer);
  if ($('codexPeekBtn')) $('codexPeekBtn').hidden = false;
  setImmersive(true);
  document.body.classList.toggle('mode-cash', isCash);
  if ($('ghCashBar')) $('ghCashBar').hidden = !isCash;
  syncTableBackButton(kind);
  setView('table');
  syncState?.();
}

function enterCashTable(diff = null, { resumeOnly = false, venueId = null, squidMode = null } = {}) {
  clearTimeout(roomSeqTimer);
  clearTimeout(roomDialogueTimer);
  clearTimeout(finaleTimer);
  midBeatShowing = false;
  hideProactiveHandNote();
  transitionToken++;
  voiceover.stop?.('tabletalk');
  voiceover.stop?.('dealer');
  voiceover.stop?.('broadcast');
  screenlife?.stop?.();
  cinema.hideCurtain?.();
  cinema.hideFinale();
  cinema.hideWorld();
  const fvInit = getFreeVenue(venueId || controller?.session?.settings?.freeVenue);
  cinema.exitClimax({ nextMode: 'ambient', city: fvInit.city || 'la' });
  phone?.close({ silentSync: true });
  phone?.setVisible(false);
  if ($('tableSmsBanner')) $('tableSmsBanner').hidden = true;
  if ($('codexPeekBtn')) $('codexPeekBtn').hidden = false;
  returnContext = { type: 'title' };
  setImmersive(true);
  document.body.classList.add('mode-cash');
  if ($('ghCashBar')) $('ghCashBar').hidden = false;
  syncTableBackButton('cash');
  if (!resumeOnly) {
    if (venueId || diff || typeof squidMode === 'boolean') {
      controller.configureFreeMode?.({
        venueId: venueId || undefined,
        difficulty: diff && ['rookie', 'normal', 'advanced', 'master'].includes(diff) ? diff : undefined,
        squidMode: typeof squidMode === 'boolean' ? squidMode : undefined,
      });
    } else {
      controller.returnToCash();
    }
  }
  setView('table');
  const fvAfter = getFreeVenue(controller?.session?.settings?.freeVenue);
  music.setMode(controller?.game?.squidMode ? 'squid' : 'ambient', { city: fvAfter.city || 'la' });
  syncState?.();
}

function openCashSubView(targetView) {
  if (LAN) { setView(targetView); return; }
  returnContext = { type: 'cash' };
  if (codex.isOpen()) { codex.close(); syncCodexBtnState(); }
  phone?.close({ silentSync: true });
  phone?.setVisible(false);
  if ($('codexPeekBtn')) $('codexPeekBtn').hidden = true;
  cinema.hideCurtain?.();
  cinema.hideFinale();
  cinema.hideWorld();
  setImmersive(false);
  setView(targetView);
}

function navigateBack() {
  sound.play('button');
  const ctx = returnContext?.type || 'title';
  if (ctx === 'cash') { enterCashTable(null, { resumeOnly: true }); return; }
  if (ctx === 'career-room') { enterCareerRoom(false); return; }
  if (ctx === 'career-table') { resumeActiveTable('career'); return; }
  if (ctx === 'quick-table') { resumeActiveTable('quick'); return; }
  if (ctx === 'endgame-table') { resumeActiveTable('endgame'); return; }
  openTitleScreen();
}

function setView(next) {
  view = next;
  for (const v of ['table', 'career', 'history', 'players', 'lan']) $('view-' + v).hidden = v !== next;
  document.querySelectorAll('.tab[data-view]').forEach(b => b.classList.toggle('active', b.dataset.view === next));
  moveInk(document.querySelector('.tabs'), '.tab.active');
  syncTopbarNavigation();
  if (next === 'career') renderCareerPage();
  if (next === 'history') renderHistory($('handList'), controller.session.hands, { onOpen: entry => review.open(entry, { isCurrent: false }) });
  if (next === 'players') renderPlayers($('profileGrid'), controller.game);
  if (next === 'lan') renderLan();
  if (next === 'table') requestAnimationFrame(() => table.resize(stageHost));
}
document.querySelectorAll('.tab[data-view]').forEach(b => b.onclick = () => {
  sound.play('button');
  if (b.dataset.view === 'career' && !LAN) { enterCareerRoom(); return; }
  if (b.dataset.view === 'table' && !LAN) { enterCashTable(); return; }
  clearTimeout(finaleTimer);
  transitionToken++;
  setImmersive(false);
  cinema.hideCurtain?.();
  cinema.hideFinale();
  cinema.hideWorld();
  phone?.setVisible(false);
  if ($('codexPeekBtn')) $('codexPeekBtn').hidden = true;
  setView(b.dataset.view);
});
$('topbarBackBtn')?.addEventListener('click', () => navigateBack());
document.querySelectorAll('#topbarSubnav [data-subview]').forEach(b => {
  b.addEventListener('click', () => {
    sound.play('button');
    const sub = b.dataset.subview;
    if (sub === 'home') { openTitleScreen(); return; }
    setView(sub);
  });
});
$('ghHistoryBtn')?.addEventListener('click', () => { sound.play('button'); openCashSubView('history'); });
$('ghPlayersBtn')?.addEventListener('click', () => { sound.play('button'); openCashSubView('players'); });
$('brandHome')?.addEventListener('click', () => { if (!LAN) { sound.play('button'); openTitleScreen(); } });
requestAnimationFrame(() => moveInk(document.querySelector('.tabs'), '.tab.active', { instant: true }));
new ResizeObserver(() => moveInk(document.querySelector('.tabs'), '.tab.active', { instant: true })).observe(document.querySelector('.tabs'));

function showCareer(subTab = 'quick', { keepReturnContext = false } = {}) {
  clearTimeout(roomSeqTimer);
  clearTimeout(roomDialogueTimer);
  clearTimeout(finaleTimer);
  midBeatShowing = false;
  transitionToken++;
  voiceover.stop?.('tabletalk');
  voiceover.stop?.('dealer');
  voiceover.stop?.('broadcast');
  screenlife?.stop?.();
  phone?.close({ silentSync: true });
  phone?.setVisible(false);
  if ($('tableSmsBanner')) $('tableSmsBanner').hidden = true;
  if ($('codexPeekBtn')) $('codexPeekBtn').hidden = true;
  if (!keepReturnContext) returnContext = { type: 'title' };
  cinema.hideCurtain?.();
  cinema.hideFinale();
  cinema.hideWorld();
  setImmersive(false);
  careerSubTab = subTab;
  setView('career');
}

let checkingAchievements = false;
function safeCheckAchievements(ctx = {}) {
  if (checkingAchievements || !controller?.checkAchievements) return [];
  checkingAchievements = true;
  try {
    return controller.checkAchievements(ctx);
  } finally {
    checkingAchievements = false;
  }
}

function openMedalsShowcase({ fromTitle = false } = {}) {
  if (LAN || !controller) return;
  if (codex.isOpen()) {
    codex.close();
    syncCodexBtnState();
  }
  if (fromTitle || cinema.isTitleOpen()) {
    returnContext = { type: 'title' };
  } else if (cinema.isRoomOpen()) {
    returnContext = { type: 'career-room' };
  } else if (view === 'table') {
    const m = controller.activeMode;
    returnContext = {
      type: m === 'career' ? 'career-table'
        : m === 'quick' ? 'quick-table'
        : m === 'endgame' ? 'endgame-table'
        : 'cash',
    };
  }
  showCareer('medals', { keepReturnContext: true });
}

$('medalBtn')?.addEventListener('click', () => {
  if (LAN) return;
  sound.play('button');
  openMedalsShowcase();
});

// Minimal In-Game Immersive HUD & Side-Rail buttons
$('ghMenuBtn').onclick = () => {
  sound.play('button');
  clearTimeout(finaleTimer);
  controller?.stop?.();
  if (controller.activeMode === 'career') {
    enterCareerRoom(false);
  } else if (controller.activeMode === 'quick') {
    returnContext = { type: 'title' };
    showCareer('quick');
  } else if (controller.activeMode === 'endgame') {
    controller.exitEndgameChallenge?.();
    returnContext = { type: 'title' };
    showCareer('puzzles');
  } else {
    openTitleScreen();
  }
};

function toggleGuideDetail(forceOpen) {
  const detail = $('sgbDetail');
  const toggleBtn = $('sgbToggle');
  const bar = $('ghGuideBar');
  if (!detail || !bar || bar.hidden) return;
  const nextOpen = typeof forceOpen === 'boolean' ? forceOpen : detail.hidden;
  detail.hidden = !nextOpen;
  toggleBtn?.setAttribute('aria-expanded', String(nextOpen));
  $('sideGuideBtn')?.classList.toggle('active', nextOpen);
  if (nextOpen) {
    bar.classList.remove('flash');
    void bar.offsetWidth;
    bar.classList.add('flash');
    setTimeout(() => bar.classList.remove('flash'), 650);
  }
}
$('sgbToggle')?.addEventListener('click', () => { sound.play('button'); toggleGuideDetail(); });

$('skipTutorialBtn')?.addEventListener('click', () => {
  sound.play('button');
  controller?.skipTutorial?.();
  $('skipTutorialBtn').hidden = true;
  hideProactiveHandNote();
  tutorialCoach.hide();
  if (codex.isProactiveOpen()) {
    codex.close({ foldToCorner: true });
    syncCodexBtnState();
  }
  table.setCoach({ visible: false, text: '' });
  if ($('sideCodexDot')) $('sideCodexDot').hidden = true;
  syncState();
});

$('sidePhoneBtn')?.addEventListener('click', () => {
  if (LAN) return;
  sound.play('button');
  phone?.toggle('list');
});
$('sideCodexBtn')?.addEventListener('click', () => {
  sound.play('button');
  codex.toggle();
  syncCodexBtnState();
});
$('sideGuideBtn')?.addEventListener('click', () => {
  sound.play('button');
  toggleGuideDetail();
});
$('sideCoachBtn')?.addEventListener('click', () => {
  sound.play('button');
  if (document.body.classList.contains('mode-immersive')) {
    const on = $('view-table').classList.toggle('coach-peek');
    $('sideCoachBtn').classList.toggle('active', on);
    if (on) rail.flush?.();
    setTimeout(() => table.resize(stageHost), 60);
  } else if (innerWidth <= 1100) {
    const on = $('view-table').classList.toggle('rail-open');
    $('sideCoachBtn').classList.toggle('active', on);
    if (on) rail.flush?.();
  } else {
    controller.setSetting('rail', controller.session.settings.rail === false);
    applySettings();
    rail.flush?.();
    setTimeout(() => table.resize(stageHost), 60);
  }
});
$('sideSpeedBtn')?.addEventListener('click', () => {
  sound.play('button');
  const s = controller.session.settings;
  const next = s.speed === 'normal' ? 'fast' : s.speed === 'fast' ? 'turbo' : 'normal';
  controller.setSetting('speed', next);
  applySettings();
});
$('sideMuteBtn')?.addEventListener('click', () => {
  const s = controller.session.settings;
  controller.setSetting('sound', !s.sound);
  applySettings();
  if (!s.sound) sound.play('button');
});
$('sideSettingsBtn')?.addEventListener('click', async () => {
  sound.play('button');
  await refreshAI();
  renderSettings();
  $('settingsDialog').showModal();
});

function openRewindPicker() {
  const c = controller.career;
  const snaps = c.snapshots || [];
  if (!snaps.length) return;
  cinema.showStageFinale({
    eyebrow: 'TIMELINE · 回溯节点',
    stamp: '重温或改写分支',
    title: '回到哪一段人生？',
    body: '选择一个已走过的幕间节点，重新体验剧情或走向不同的分支结局（已完成残局与奖杯保留）。',
    actions: [
      ...snaps.map(sn => ({
        label: sn.label,
        onClick: () => {
          if (rewindToSnapshot(c, sn.key)) {
            controller.clearCareerTournament?.();
            phone?.resetState?.();
            controller.save();
            enterCareerRoom(true);
          }
        },
      })),
      { label: '取消', primary: true, onClick: () => {} },
    ],
  });
}

function applyInPersonChoiceEffects(effects, choiceObj = null) {
  if (choiceObj && typeof choiceObj.actionSoldPct === 'number' && controller?.career) {
    controller.career.actionSoldPct = Math.max(0, Math.min(75, Math.round(choiceObj.actionSoldPct)));
    const sid = controller.career.currentStageId;
    if (sid) (controller.career.answeredThreads ||= {})[`action-${sid}`] = controller.career.actionSoldPct;
    controller.save();
  }
  if (!effects || typeof effects !== 'object' || !controller?.career?.axes) return;
  careerCore.applyChoiceEffects(controller.career, effects);
  controller.save();
  safeCheckAchievements();
}

const STAGE_ENTRY_CUTSCENE = {
  '1-1': 'prologue_1_1',
  '1-2': 'stage_1_2_intro',
  '1-3': 'stage_1_3_intro',
  '2-1': 'act_2_intro',
  '2-2': 'act_2_2_intro',
  '2-3': 'act_2_3_intro',
  '3-1': 'act_3_intro',
  '3-2': 'act_3_2_intro',
  '4-1': 'act_5_motel',
  '4-2': 'act_6_intro',
  '4-3': 'act_7_intro',
  '4-4': 'stage_4_4_intro',
  '5-1': 'act_8_intro',
  '5-2': 'stage_5_2_intro',
  '5-3': 'stage_5_3_intro',
  '5-4': 'act_9_finale',
};

const STAGE_EXIT_CUTSCENE = {
  '1-1': 'stage_1_1_outro',
  '1-2': 'stage_1_2_outro',
  '1-3': 'stage_1_3_outro',
  '2-1': 'act_2_1_outro',
  '2-2': 'act_2_2_outro',
  '2-3': 'act_2_3_outro',
  '3-1': 'act_3_1_outro',
  '3-2': 'act_3_2_outro',
  '4-1': 'stage_4_1_outro',
  '4-2': 'stage_4_2_outro',
  '4-3': 'stage_4_3_outro',
  '4-4': 'stage_4_4_outro',
  '5-1': 'stage_5_1_outro',
  '5-2': 'stage_5_2_outro',
  '5-3': 'stage_5_3_outro',
  '5-4': 'stage_5_4_outro',
};

function resolveCutsceneIdForStage(st) {
  if (!st) return 'prologue_1_1';
  if (STAGE_ENTRY_CUTSCENE[st.id]) return STAGE_ENTRY_CUTSCENE[st.id];
  const byAct = {
    1: 'prologue_1_1',
    2: 'act_2_intro',
    3: 'act_3_intro',
    4: 'act_5_motel',
    5: 'act_9_finale',
  };
  return byAct[st.act] || 'prologue_1_1';
}

function resolveScreenlifeIdForStage(st) {
  if (!st) return null;
  return STAGE_SCREENLIFE_MAP[st.id] || null;
}

function deliverStageSidesSafely(st, trigger = 'room_quiet') {
  if (!phone || !controller?.career || !st) return 0;
  let count = 0;
  if (st.id === '1-2') count += phone.deliverCh12Nodes?.({ trigger }) || 0;
  count += phone.deliverCurrentStageSides?.({ stageId: st.id, trigger }) || 0;
  return count;
}

const CUTSCENE_CLOCK_DEFAULTS = {
  sl_1_1_layoff_car: { time: '08:06', date: '2月11日 星期三', iso: '2026-02-11', tz: 'PST' },
  cg_1_1_s2_redlight: { time: '08:42', date: '2月11日 星期三', iso: '2026-02-11', tz: 'PST' },
  sl_1_1_s3_home_apps: { time: '17:48', date: '2月11日 星期三', iso: '2026-02-11', tz: 'PST' },
  cg_1_1_s4_sunnyvale_night: { time: '23:10', date: '2月11日 星期三', iso: '2026-02-11', tz: 'PST' },
  sl_1_1_s4_text_danny: { time: '23:12', date: '2月11日 星期三', iso: '2026-02-11', tz: 'PST' },
  sl_1_1_s5_i5_drive: { time: '09:30', date: '2月12日 星期四', iso: '2026-02-12', tz: 'PST' },
  cg_1_1_s5_la_basin: { time: '15:52', date: '2月12日 星期四', iso: '2026-02-12', tz: 'PST' },
  cg_1_1_s6_sofa_arrive: { time: '17:40', date: '2月12日 星期四', iso: '2026-02-12', tz: 'PST' },
  sl_1_1_s6_s9_alhambra: { time: '10:30', date: '3月10日 星期二', iso: '2026-03-10', tz: 'PDT' },
  cg_1_1_s10_downstairs: { time: '20:20', date: '3月14日 星期六', iso: '2026-03-14', tz: 'PDT' },
  stage_1_1_outro: { time: '23:32', date: '3月14日 星期六', iso: '2026-03-14', tz: 'PDT' },
  sl_1_2_s1_fedex: { time: '14:15', date: '3月18日 星期三', iso: '2026-03-18', tz: 'PDT' },
  stage_1_2_intro: { time: '21:15', date: '3月20日 星期五', iso: '2026-03-20', tz: 'PDT' },
  sl_1_2_s2_bustout_loan: { time: '23:42', date: '3月20日 星期五', iso: '2026-03-20', tz: 'PDT' },
  sl_1_2_s4a_script_repay: { time: '11:20', date: '3月23日 星期一', iso: '2026-03-23', tz: 'PDT' },
  cg_1_2_s3_savoy_cash_only: { time: '13:15', date: '3月28日 星期六', iso: '2026-03-28', tz: 'PDT' },
  sl_1_2_s3_rent_cover: { time: '14:20', date: '3月28日 星期六', iso: '2026-03-28', tz: 'PDT' },
  sl_1_2_s5_pokeratlas: { time: '16:40', date: '4月4日 星期六', iso: '2026-04-04', tz: 'PDT' },
  cg_1_2_s5_citadel_drive: { time: '17:38', date: '4月4日 星期六', iso: '2026-04-04', tz: 'PDT' },
  stage_1_2_outro: { time: '00:12', date: '4月12日 星期日', iso: '2026-04-12', tz: 'PDT' },
  sl_1_2_s7_ledger_and_loan: { time: '01:55', date: '4月12日 星期日', iso: '2026-04-12', tz: 'PDT' },
};

function syncCutsceneShotClock(c, stId, cgId, shot) {
  if (!c || !stId) return;
  const base = (cgId && CUTSCENE_CLOCK_DEFAULTS[cgId]) || c.liveStageClock?.[stId] || null;
  const tag = String(shot?.locationTag || '');
  const hmMatch = tag.match(/\b([01]?\d|2[0-3]):([0-5]\d)\b/);
  const mdMatch = tag.match(/(\d{1,2}月\d{1,2}日(?:\s*星期[一二三四五六日天])?)/);
  const nextTime = shot?.clock?.time || (hmMatch ? `${hmMatch[1].padStart(2, '0')}:${hmMatch[2]}` : (typeof base === 'object' ? base?.time : base));
  if (!nextTime) return;
  const nextDate = shot?.clock?.date || (mdMatch ? mdMatch[1] : (typeof base === 'object' ? base?.date : undefined));
  const nextIso = shot?.clock?.iso || (typeof base === 'object' ? base?.iso : undefined);
  const nextTz = shot?.clock?.tz || (typeof base === 'object' ? base?.tz : undefined);
  c.liveStageClock ||= {};
  c.liveStageClock[stId] = {
    ...(typeof c.liveStageClock[stId] === 'object' ? c.liveStageClock[stId] : {}),
    ...(typeof base === 'object' && base ? base : {}),
    time: nextTime,
    ...(nextDate ? { date: nextDate } : {}),
    ...(nextIso ? { iso: nextIso } : {}),
    ...(nextTz ? { tz: nextTz } : {}),
  };
  phone?.refresh?.();
}

function runScreenlife(slId, { onAfter = null, markSeen = true } = {}) {
  const spec = slId ? getScreenlifeSequence(slId) : null;
  if (!spec || !screenlife) { onAfter?.({ skipped: false }); return false; }
  const c = controller.career;
  const stKey = spec.stageId || c?.currentStageId;
  markDevSegByRef(stKey, slId);
  c.seenScreenlife ||= {};
  const slClockDef = CUTSCENE_CLOCK_DEFAULTS[slId] || null;
  if (c && stKey && (spec.clock || spec.dateLabel || slClockDef)) {
    c.liveStageClock ||= {};
    const prev = typeof c.liveStageClock[stKey] === 'object' ? c.liveStageClock[stKey] : {};
    c.liveStageClock[stKey] = {
      ...prev,
      ...(slClockDef || {}),
      ...(spec.clock ? { time: spec.clock } : {}),
      ...(spec.dateLabel ? { date: spec.dateLabel } : {}),
    };
  }
  hideProactiveHandNote();
  phone?.close({ silentSync: true });
  setImmersive(false);
  phone?.setVisible(true);
  if ($('codexPeekBtn')) $('codexPeekBtn').hidden = false;
  screenlife.playSequence(spec, {
    canSkip: false,
    onDone: res => {
      if (res?.aborted) return;
      if (markSeen) {
        c.seenScreenlife[slId] = true;
        controller.save();
      }
      safeCheckAchievements();
      phone?.refresh?.();
      onAfter?.(res);
    },
  });
  return true;
}

function runCutsceneSpec(spec, cgId, { stage = null, onAfter = null, markSeen = true } = {}) {
  if (!spec) { onAfter?.({ skipped: false }); return false; }
  const c = controller.career;
  markDevSegByRef(stage?.id || spec.stageId || c?.currentStageId, cgId);
  c.seenActCg ||= {};
  hideProactiveHandNote();
  codex?.close?.();
  syncCodexBtnState?.();
  screenlife?.stop?.();
  phone?.close({ silentSync: true });
  setImmersive(false);
  phone?.setVisible(true);
  if ($('codexPeekBtn')) $('codexPeekBtn').hidden = false;
  cinema.playCutscene(spec, {
    canSkip: false,
    onChoice: ch => applyInPersonChoiceEffects(ch?.effects, ch),
    onShotEnter: shot => {
      syncCutsceneShotClock(c, stage?.id || spec.stageId || c?.currentStageId, cgId, shot);
      if (shot?.bgmCue) {
        music.playDirectorCue(shot.bgmCue, { hardCut: Boolean(shot.hardCutBgm), stemStage: shot.stemStage });
      }
      if (shot?.sfx) {
        sound.play(shot.sfx, shot.sfxOpts || {});
      }
      if (shot?.sting) {
        music.playSting(shot.sting);
      }
      if (shot?.autoPeekPhone) {
        const stObj = stage || getStage(c.currentStageId);
        emitTableBeat('room_quiet', { stage: stObj, heroTurn: false });
        const who = shot.phoneHighlightContact || '老妈';
        phone?.triggerProactivePeek({
          contact: who,
          preview: who === 'Danny'
            ? '冰水塞满后备箱了，趁还没堵上 Barstow 赶紧走！'
            : '今天降温，看阳台晒的绿萝长得挺好，给你拍张照看看…',
          hasPhoto: who === '老妈',
          ms: 7500,
        });
      }
    },
    onOpenPhoneApp: act => {
      if (!phone) return;
      if (act?.app) phone.open(act.app);
      else phone.openThread(act?.contact || '老妈', { progressive: true });
    },
    onDone: res => {
      if (markSeen && cgId) {
        c.seenActCg[cgId] = true;
        controller.save();
      }
      onAfter?.(res);
    },
  });
  return true;
}

function runCutscene(cgId, opts = {}) {
  return runCutsceneSpec(getCutsceneScript(cgId), cgId, opts);
}

function departToStageWithCutscene(stageId, { skipScreenlife = false } = {}) {
  const c = controller.career;
  c.seenActCg ||= {};
  c.seenScreenlife ||= {};
  const slId = !skipScreenlife ? STAGE_SCREENLIFE_MAP[stageId] : null;
  const proceedCutscene = () => {
    const cgId = STAGE_ENTRY_CUTSCENE[stageId];
    if (cgId && !c.seenActCg[cgId]) {
      runCutscene(cgId, {
        stage: getStage(stageId),
        markSeen: true,
        onAfter: () => enterStageTable(stageId),
      });
      return;
    }
    enterStageTable(stageId);
  };
  if (slId && !c.seenScreenlife[slId]) {
    runScreenlife(slId, {
      markSeen: true,
      onAfter: () => proceedCutscene(),
    });
    return;
  }
  proceedCutscene();
}

// ------------------------------------------------------------------ Cinematic Game Flow (Title -> Room -> Table)
function openTitleScreen() {
  transitionToken++;
  clearTimeout(roomSeqTimer);
  clearTimeout(roomDialogueTimer);
  clearTimeout(finaleTimer);
  midBeatShowing = false;
  deferredStageFinaleSummary = null;
  pendingMidBeatTrigger = null;
  if (controller?.career) controller.career.inFaradayBag = false;
  hideProactiveHandNote();
  controller?.stop?.();
  voiceover.stopAll?.();
  screenlife?.stop?.();
  phone?.close({ silentSync: true });
  phone?.setVisible(false);
  if ($('tableSmsBanner')) {
    $('tableSmsBanner').classList.remove('show');
    $('tableSmsBanner').hidden = true;
  }
  if (codex.isOpen()) { codex.close(); syncCodexBtnState(); }
  if ($('codexPeekBtn')) $('codexPeekBtn').hidden = true;
  returnContext = { type: 'title' };
  cinema.hideCurtain?.();
  cinema.hideFinale();
  cinema.exitClimax({ nextMode: 'story', city: 'la' });
  setImmersive(false);
  syncTopbarNavigation();
  dev?.refresh?.();
  const c = controller.career;
  const st = getStage(c.currentStageId);
  const paused = controller.getCareerTournament?.();
  const stageDesc = st
    ? `${CITIES[st.city]?.name.split('·')[0] || ''} · ${st.title}${paused ? `（第 ${Math.max(1, paused.game?.handNo || 1)} 手进行中）` : ''}`
    : '';
  const achSum = controller.getAchievementSummary?.() || { unlockedCount: 0, total: 36 };
  cinema.showTitle({
    hasSave: !!c.started || c.completedStages.length > 0 || !!paused,
    stageTitle: stageDesc,
    puzzleCount: PUZZLES.length + EXTRA_PUZZLES.length,
    canRewind: (c.snapshots || []).length > 1,
    medalCount: achSum.unlockedCount,
    medalTotal: achSum.total,
    onStartCareer: () => { sound.play('button'); enterCareerRoom(!paused); },
    onOpenRewind: () => { sound.play('button'); openRewindPicker(); },
    onOpenQuick: () => { sound.play('button'); showCareer('quick'); },
    onOpenCash: diff => { sound.play('button'); enterCashTable(diff); },
    onOpenCashSetup: () => { sound.play('button'); openFreeSetupDialog({ fromTitle: true }); },
    onOpenPuzzles: () => { sound.play('button'); showCareer('puzzles'); },
    onOpenMedals: () => { sound.play('button'); openMedalsShowcase({ fromTitle: true }); },
    onOpenLan: () => { sound.play('button'); returnContext = { type: 'title' }; cinema.hideWorld(); setImmersive(false); phone?.setVisible(false); if ($('codexPeekBtn')) $('codexPeekBtn').hidden = true; setView('lan'); },
    onOpenSettings: async () => { sound.play('button'); await refreshAI(); renderSettings(); $('settingsDialog').showModal(); },
  });
}

function syncRoomExitState() {
  if (!cinema.isRoomOpen() || !controller) return;
  const c = controller.career;
  if (c.endingId) {
    cinema.revealRoomExit('重温 WSOP 世界冠军决赛桌 →', {
      onPrimary: () => enterStageTable('5-4', { forceRestart: true }),
      secondaryLabel: '回溯其他人生章节',
      onSecondary: () => openRewindPicker(),
    });
    return;
  }
  const stage = getStage(c.currentStageId);
  const script = getStageScript(stage.id);
  const paused = controller.getCareerTournament?.();
  if (paused && paused.id === stage.id && paused.status === 'playing') {
    cinema.revealRoomExit(
      `回到牌桌 · ${stage.title}（第 ${Math.max(1, paused.game?.handNo || 1)} 手 · 余 ${paused.remaining} 人） →`,
      {
        onPrimary: () => enterStageTable(stage.id),
        secondaryLabel: '重新开局',
        onSecondary: () => enterStageTable(stage.id, { forceRestart: true }),
      },
    );
    return;
  }
  const label = script?.leaveLabel || (stage.city === 'online' ? '坐回电脑前，打开牌桌 →' : '出门去赛场 →');
  if (stage.id === '1-2' && !paused && !c.seenActCg?.stage_1_2_intro) {
    cinema.revealRoomExit('开启第二章剧情 · 《黄筹码》 →', {
      onPrimary: () => enterCareerRoom(true),
      secondaryLabel: label,
      onSecondary: () => enterStageTable('1-2'),
    });
    return;
  }
  const slId = STAGE_SCREENLIFE_MAP[stage.id];
  const slSpec = (!paused && slId && !c.seenScreenlife?.[slId]) ? getScreenlifeSequence(slId) : null;
  if (slSpec && stage.id !== '1-1' && stage.id !== '1-2') {
    cinema.revealRoomExit(`拿起手机 · ${slSpec.title} →`, {
      onPrimary: () => departToStageWithCutscene(stage.id),
    });
    return;
  }
  cinema.revealRoomExit(label, { onPrimary: () => departToStageWithCutscene(stage.id) });
}

const CHAPTER_CURTAIN_META = {
  '1-1': { chapterEn: 'CHAPTER I', title: '第一章 · 一楼卷帘门', subtitle: '2026.02 — 2026.03 · 南湾 — 阿罕布拉' },
  '1-2': { chapterEn: 'CHAPTER II', title: '第二章 · 见底与黄筹码', subtitle: '2026.03 — 2026.04 · 圣盖博谷 — 商业城' },
  '1-3': { chapterEn: 'CHAPTER III', title: '第三章 · 查士丁尼', subtitle: '2026.04 · 阿罕布拉次卧双屏' },
  '2-1': { chapterEn: 'CHAPTER IV', title: '第四章 · 摩根银元', subtitle: '拉斯维加斯 · 夏季深筹赛' },
  '2-2': { chapterEn: 'CHAPTER V', title: '第五章 · 十五秒掉马', subtitle: '拉斯维加斯 · 六人桌锦标赛' },
  '2-3': { chapterEn: 'CHAPTER VI', title: '第六章 · 聚光灯下', subtitle: '拉斯维加斯大道 · 焦点直播桌' },
  '3-1': { chapterEn: 'CHAPTER VII', title: '第七章 · 半山玻璃房', subtitle: '比佛利山 · 穆赫兰道暖场局' },
  '3-2': { chapterEn: 'CHAPTER VIII', title: '第八章 · 死张猎杀', subtitle: '穆赫兰道 · 地下闭门局' },
  '4-1': { chapterEn: 'CHAPTER IX', title: '第九章 · 百万擂台', subtitle: '204 号汽车旅馆 · 线上单挑' },
  '4-2': { chapterEn: 'CHAPTER X', title: '第十章 · 破除心魔', subtitle: '台北 · 亚洲巡回主赛' },
  '4-3': { chapterEn: 'CHAPTER XI', title: '第十一章 · 奥林匹克港', subtitle: '巴塞罗那 · 欧洲主赛' },
  '4-4': { chapterEn: 'CHAPTER XII', title: '第十二章 · 八号风球', subtitle: '澳门 · 五月台风豪客赛' },
  '5-1': { chapterEn: 'CHAPTER XIII', title: '第十三章 · 阳光清算', subtitle: '济州岛 · 超高额揭幕战' },
  '5-2': { chapterEn: 'CHAPTER XIV', title: '第十四章 · 三叉戟', subtitle: '济州岛 · 传奇主赛' },
  '5-3': { chapterEn: 'CHAPTER XV', title: '第十五章 · 泡沫窒息', subtitle: '重返维加斯 · 主赛 Day 7' },
  '5-4': { chapterEn: 'CHAPTER XVI', title: '终章 · 世界冠军决赛桌', subtitle: '拉斯维加斯 · 冲击四大满贯' },
};

function enterCareerRoom(playStoryboard = true) {
  const tok = ++transitionToken;
  clearTimeout(roomSeqTimer);
  clearTimeout(roomDialogueTimer);
  clearTimeout(finaleTimer);
  midBeatShowing = false;
  deferredStageFinaleSummary = null;
  pendingMidBeatTrigger = null;
  hideProactiveHandNote();
  controller?.stop?.();
  voiceover.stop?.('tabletalk');
  voiceover.stop?.('dealer');
  voiceover.stop?.('broadcast');
  screenlife?.stop?.();
  cinema.hideCurtain?.();
  cinema.hideFinale();
  const c = controller.career;
  c.inFaradayBag = false;
  c.started = true;
  c.seenActCg ||= {};
  c.seenScreenlife ||= {};
  c.seenChapterCurtain ||= {};
  // Commit any deferred stage advance if the user returned to the room or reloaded after passing a stage
  if (c.pendingStageAdvance && c.currentStageId === c.pendingStageAdvance.from && !controller.getCareerTournament?.()) {
    c.currentStageId = c.pendingStageAdvance.to;
    delete c.pendingStageAdvance;
  }
  controller.save();
  const stage = getStage(c.currentStageId);
  const roomCity = stage.city;
  const script = getStageScript(stage.id);
  const paused = controller.getCareerTournament?.();
  const isCh1Chain = stage.id === '1-1' && playStoryboard && !paused && !c.endingId && !c.seenActCg.prologue_1_1;
  const isCh12Chain = stage.id === '1-2' && playStoryboard && !paused && !c.endingId && !c.seenActCg.stage_1_2_intro;
  if (!isCh1Chain && !isCh12Chain) cinema.exitClimax({ nextMode: 'story', city: roomCity });
  const arrivalBeats = (script?.inPersonBeats || []).filter(b => !b.phase || b.phase === 'arrival');

  phone?.close({ silentSync: true });
  setImmersive(false);
  phone?.setVisible(true);
  if ($('codexPeekBtn')) $('codexPeekBtn').hidden = false;
  dev?.refresh?.();

  const launchRoomFlow = () => {
    if (tok !== transitionToken) return;
    dev?.refresh?.();

  // Chapter 1-1 Seamless 10-Scene Director Pipeline (S1 -> S10 -> Downstairs Garage $1/$2 Table)
  if (isCh1Chain) {
    const ch1Chain = [
      { type: 'sl', id: 'sl_1_1_layoff_car', bgRoom: 'ch1_car_rain_lot', city: 'la' },
      { type: 'cg', id: 'cg_1_1_s2_redlight' },
      { type: 'sl', id: 'sl_1_1_s3_home_apps', bgRoom: 'ch1_sunnyvale_dusk_skyline', city: 'la' },
      { type: 'cg', id: 'cg_1_1_s4_sunnyvale_night' },
      { type: 'sl', id: 'sl_1_1_s4_text_danny', bgRoom: 'ch1_sunnyvale_night_skyline', city: 'la' },
      { type: 'sl', id: 'sl_1_1_s5_i5_drive', bgRoom: 'ch1_i5_central_valley', city: 'la' },
      { type: 'cg', id: 'cg_1_1_s5_la_basin' },
      { type: 'cg', id: 'cg_1_1_s6_sofa_arrive' },
      { type: 'sl', id: 'sl_1_1_s6_s9_alhambra', bgRoom: 'ch1_alhambra_day_skyline', city: 'la' },
      { type: 'cg', id: 'cg_1_1_s10_downstairs' },
    ];

    const finishSkipToTable = () => {
      c.seenActCg.prologue_1_1 = true;
      controller.save();
      enterStageTable('1-1');
    };

    const runStep = idx => {
      if (tok !== transitionToken) return;
      if (idx >= ch1Chain.length) {
        finishSkipToTable();
        return;
      }
      const item = ch1Chain[idx];
      if (item.type === 'sl') {
        if (c.seenScreenlife?.[item.id]) { runStep(idx + 1); return; }
        cinema.showRoom({
          stage,
          sceneId: item.bgRoom || stage.sceneId || 'sgv_alley_rain',
          city: item.city || 'la',
          caption: '',
          keepMusic: true,
          onMenu: () => { screenlife?.stop?.(); openTitleScreen(); },
          onEnterMatch: () => {},
        });
        runScreenlife(item.id, {
          markSeen: true,
          onAfter: res => {
            if (tok !== transitionToken) return;
            if (res?.skipped) {
              finishSkipToTable();
              return;
            }
            runStep(idx + 1);
          },
        });
        return;
      }
      if (c.seenActCg?.[item.id]) { runStep(idx + 1); return; }
      let cgSpec = getCutsceneScript(item.id);
      if (item.id === 'cg_1_1_s10_downstairs' && cgSpec?.shots?.length && (c.axes?.knowDownstairsGarage || c.axes?.knowDannyDownstairsLoss)) {
        cgSpec = {
          ...cgSpec,
          shots: cgSpec.shots.map(sh => {
            if (sh.id === 'c_1_1_s10_danny_invite') {
              return {
                ...sh,
                beats: sh.beats.map((b, bi) => bi !== 0 ? b : {
                  ...b,
                  tag: '晃了晃兜里的钥匙串，朝一楼漏光的卷帘门挤了挤眼',
                  lines: [
                    '别对着黑屏发呆了！傍晚在短信里不是刚把哥的老底盘出来吗？',
                    '一楼周叔刚喊陈皮红豆沙煲起沙了，烧腊陈叔拎着半只烤鸭刚落座——走，下去替哥把前两礼拜喂进月饼盒的场子找回来！'
                  ],
                  voEn: "Quit staring at that dark screen! You already grilled me over text about downstairs anyway—Uncle Joe just called up that the sweet red-bean soup is ready, and Roast-Duck Chen just sat down. Come on, let's win back what I donated to that mooncake tin!"
                })
              };
            }
            if (sh.id === 'c_1_1_s10_garage_enter' && c.axes?.knowDannyDownstairsLoss) {
              return {
                ...sh,
                beats: [
                  ...sh.beats.map(b => ({ ...b, cta: undefined })),
                  {
                    speaker: '烧腊陈叔',
                    speakerId: 'UncleZhou',
                    pose: 'trap_watch',
                    tag: '用牙签挑了块烧鸭皮冲 Danny 挤眼睛',
                    cta: '把手机屏幕朝下扣在桌沿，看第一手底牌 →',
                    lines: [
                      '阿 Dan，上礼拜喂俾阿叔嗰几百蚊仲未心息啊？今晚搬个硅谷大工程师落嚟帮手报仇啊？'
                    ],
                    voEn: 'Still sore over the hundreds you donated last week, Dan? Brought a Silicon Valley ringer downstairs for payback tonight?'
                  }
                ]
              };
            }
            return sh;
          })
        };
      }
      runCutsceneSpec(cgSpec, item.id, {
        stage,
        markSeen: true,
        onAfter: res => {
          if (tok !== transitionToken) return;
          if (res?.skipped) {
            finishSkipToTable();
            return;
          }
          runStep(idx + 1);
        },
      });
    };

    runStep(0);
    return;
  }

  // Chapter 1-2 Seamless Director Pipeline (S1 Sunset Zoey -> Garage 1v1 Bustout -> $2,000 4-Way Loan -> Garage Comeback)
  if (isCh12Chain) {
    const ch12EntryChain = [
      { type: 'sl', id: 'sl_1_2_s1_fedex', bgRoom: 'ch1_2_fedex_strip', city: 'la' },
      ...(!c.axes?.ch12BustoutDone
        ? [{ type: 'cg', id: 'stage_1_2_intro' }]
        : []),
      ...(c.axes?.ch12BustoutDone && !c.seenScreenlife?.sl_1_2_s2_bustout_loan
        ? [{ type: 'sl', id: 'sl_1_2_s2_bustout_loan', bgRoom: 'ch1_alhambra_night_skyline', city: 'la' }]
        : []),
    ];

    const finishCh12ToTable = () => {
      c.seenActCg.stage_1_2_intro = true;
      (c.liveStageClock ||= {})['1-2'] = c.axes?.ch12BustoutDone
        ? { time: '20:45', date: '3月21日 星期六', iso: '2026-03-21', tz: 'PDT' }
        : { time: '21:15', date: '3月20日 星期五', iso: '2026-03-20', tz: 'PDT' };
      controller.save();
      enterStageTable('1-2');
    };

    const runStep12 = idx => {
      if (tok !== transitionToken) return;
      if (idx >= ch12EntryChain.length) {
        finishCh12ToTable();
        return;
      }
      const item = ch12EntryChain[idx];
      if (item.type === 'cg') {
        if (c.seenActCg?.[item.id]) { runStep12(idx + 1); return; }
        runCutscene(item.id, {
          stage,
          markSeen: true,
          onAfter: res => {
            if (tok !== transitionToken) return;
            if (res?.skipped) { finishCh12ToTable(); return; }
            runStep12(idx + 1);
          },
        });
        return;
      }
      if (c.seenScreenlife?.[item.id]) { runStep12(idx + 1); return; }
      cinema.showRoom({
        stage,
        sceneId: item.bgRoom || stage.sceneId || 'sgv_alley_rain',
        city: item.city || 'la',
        caption: '',
        keepMusic: true,
        onMenu: () => { screenlife?.stop?.(); openTitleScreen(); },
        onEnterMatch: () => {},
      });
      runScreenlife(item.id, {
        markSeen: true,
        onAfter: res => {
          if (tok !== transitionToken) return;
          if (res?.skipped) { finishCh12ToTable(); return; }
          runStep12(idx + 1);
        },
      });
    };

    runStep12(0);
    return;
  }

  // Shot 1: Pure 2.5s establishing shot
  cinema.showRoom({
    stage,
    sceneId: stage.sceneId || script?.sceneId || stage.city,
    city: roomCity,
    caption: script?.roomCaption,
    onMenu: () => { clearTimeout(roomSeqTimer); clearTimeout(roomDialogueTimer); screenlife?.stop?.(); sound.play('button'); openTitleScreen(); },
    onEnterMatch: () => {
      departToStageWithCutscene(c.currentStageId);
    },
  });

  // Always keep table entry non-blocking
  syncRoomExitState();

  if (pendingNightReturn) {
    const nr = pendingNightReturn;
    pendingNightReturn = null;
    roomDialogueTimer = setTimeout(() => {
      if (tok === transitionToken && cinema.isRoomOpen() && !screenlife?.isPlaying?.()) {
        emitTableBeat('night_return', { stage: nr.stage, outcome: nr.outcome, heroTurn: false });
        deliverStageSidesSafely(nr.stage, 'night_return');
      }
    }, 1800);
  }

  // Schedule room_quiet SMS, live side-thread arrivals & non-blocking 3D in-person arrival dialogue after 2.5s establishing shot
  roomSeqTimer = setTimeout(() => {
    if (tok !== transitionToken || !cinema.isRoomOpen() || screenlife?.isPlaying?.()) return;
    emitTableBeat('room_quiet', { stage, matchState: paused?.game || null, heroTurn: false });
    deliverStageSidesSafely(stage, 'room_quiet');
    const slId = STAGE_SCREENLIFE_MAP[stage.id];
    const slSpec = (!paused && slId && !c.seenScreenlife?.[slId] && stage.id !== '1-1' && stage.id !== '1-2') ? getScreenlifeSequence(slId) : null;
    if (playStoryboard && slSpec) {
      phone?.triggerProactivePeek({
        contact: slSpec.eyebrow?.split('·')?.[0]?.trim() || '手机提醒',
        preview: `${slSpec.title} · 点按右侧手机推进剧情`,
        ms: 6800,
      });
    }
    if (playStoryboard && !c.endingId && !paused && arrivalBeats.length && !phone?.isOpen() && !screenlife?.isPlaying?.()) {
      cinema.showInPersonDialogue(arrivalBeats, {
        continueLabel: script?.leaveLabel || '入座开牌 →',
        onChoice: ch => applyInPersonChoiceEffects(ch?.effects, ch),
        onContinue: () => {
          if (tok === transitionToken && cinema.isRoomOpen()) departToStageWithCutscene(c.currentStageId);
        },
      });
    }
  }, 2500);
  };

  const curtainMeta = CHAPTER_CURTAIN_META[stage.id];
  if (playStoryboard && !paused && !c.endingId && curtainMeta && !c.seenChapterCurtain[stage.id]) {
    c.seenChapterCurtain[stage.id] = true;
    controller.save();
    cinema.hideWorld();
    music.stop();
    cinema.playChapterCurtain({
      chapterEn: curtainMeta.chapterEn,
      title: curtainMeta.title,
      subtitle: curtainMeta.subtitle,
      fast: controller?.settings?.speed === 'turbo',
      onBeforeLift: () => {
        if (tok === transitionToken) launchRoomFlow();
      },
    });
    return;
  }

  launchRoomFlow();
}

async function enterStageTable(stageId, { forceRestart = false, skipConfirm = false } = {}) {
  const paused = controller.getCareerTournament?.();
  if (forceRestart && !skipConfirm && paused && paused.id === stageId && paused.status === 'playing') {
    if (!await confirmBox('重新开局？', '将结束当前未打完的这一局，从第 1 手重新随机洗牌发牌。')) return;
  }
  const tok = ++transitionToken;
  clearTimeout(roomSeqTimer);
  clearTimeout(roomDialogueTimer);
  clearTimeout(finaleTimer);
  midBeatShowing = false;
  deferredStageFinaleSummary = null;
  pendingMidBeatTrigger = null;
  pendingNightReturn = null;
  hideProactiveHandNote();
  lastStageOutcome = null;
  const stage = getStage(stageId);
  if (controller?.career) {
    controller.career.inFaradayBag = stageId === '3-2';
  }
  markDevSegByRef(
    stageId,
    stageId === '1-1' ? 'table_1_1'
      : stageId === '1-2' ? (controller.career?.axes?.ch12BustoutDone ? 'table_1_2_p2' : 'table_1_2_p1')
      : 'generic_table'
  );
  const isResuming = !forceRestart && Boolean(paused && paused.id === stageId && paused.status === 'playing');
  if (!isResuming) {
    for (const k of [...firedMidBeats]) if (k.startsWith(`${stageId}:`)) firedMidBeats.delete(k);
    for (const k of [...playedExitKeys]) if (k.startsWith(`${stageId}:`)) playedExitKeys.delete(k);
    if (stageId === '1-2' && controller?.career) {
      const sc = controller.career;
      sc.axes ||= {};
      sc.axes.uncleChenCleared = false;
      sc.seenActCg ||= {};
      sc.seenScreenlife ||= {};
      delete sc.seenActCg.cg_1_2_s3_savoy_cash_only;
      delete sc.seenActCg.cg_1_2_s5_citadel_drive;
      delete sc.seenActCg.stage_1_2_outro;
      delete sc.seenScreenlife.sl_1_2_s4a_script_repay;
      delete sc.seenScreenlife.sl_1_2_s3_rent_cover;
      delete sc.seenScreenlife.sl_1_2_s7_ledger_and_loan;
    }
  }
  if (controller?.career) {
    const sc = controller.career;
    sc.liveStageClock ||= {};
    if (stageId === '1-1') {
      sc.liveStageClock['1-1'] = { time: '20:35', date: '3月14日 星期六', iso: '2026-03-14', tz: 'PDT' };
    } else if (stageId === '1-2') {
      sc.liveStageClock['1-2'] = sc.axes?.ch12BustoutDone
        ? { time: '20:45', date: '3月21日 星期六', iso: '2026-03-21', tz: 'PDT' }
        : { time: '22:45', date: '3月20日 星期五', iso: '2026-03-20', tz: 'PDT' };
    }
  }
  cinema.hideCurtain?.();
  cinema.hideFinale();
  cinema.hideWorld();
  screenlife?.stop?.();
  phone?.close({ silentSync: true });
  setImmersive(true);
  document.body.classList.remove('mode-cash');
  if ($('ghCashBar')) $('ghCashBar').hidden = true;
  syncTableBackButton('career');
  phone?.setVisible(true);
  if ($('codexPeekBtn')) $('codexPeekBtn').hidden = false;
  setView('table');
  lastAppliedSessionHandKey = '';
  dock.lockTurn({ text: '正在入座…' });
  const res = controller.startCareerStage(stageId, { forceRestart });
  dev?.refresh?.();
  if (stageId === '1-2') {
    // Only deliver pre-table non-spoiler strangers (`room_quiet`) when sitting down at the table;
    // post-comeback deepening trees (`night_return`) unlock strictly AFTER beating Uncle Chen!
    deliverStageSidesSafely(stage, 'room_quiet');
  }
  firedSlashes.clear();
  seenHistoryLen = controller.game?.history?.length || 0;
  if (stageId === '1-1' && desiredTableMusic() === 'ambient') {
    music.playDirectorCue('bgm_106_garage_felt');
  } else {
    music.setMode(desiredTableMusic(), { city: stage.city });
  }
  if (!res?.resumed) dialogue.onMatchStart(controller.game, stageId);
  await cinema.playLongTakeEntry({ fromZoom: 0.90, toZoom: 1.0, duration: isResuming ? 420 : 680 });
  if (tok !== transitionToken) return;
}

async function enterQuickTable(ev) {
  const tok = ++transitionToken;
  clearTimeout(roomSeqTimer);
  clearTimeout(roomDialogueTimer);
  clearTimeout(finaleTimer);
  midBeatShowing = false;
  hideProactiveHandNote();
  lastStageOutcome = null;
  firedMidBeats.clear();
  playedExitKeys.clear();
  cinema.hideCurtain?.();
  cinema.hideFinale();
  cinema.hideWorld();
  screenlife?.stop?.();
  phone?.close({ silentSync: true });
  phone?.setVisible(false);
  if ($('tableSmsBanner')) $('tableSmsBanner').hidden = true;
  if ($('codexPeekBtn')) $('codexPeekBtn').hidden = false;
  setImmersive(true);
  document.body.classList.remove('mode-cash');
  if ($('ghCashBar')) $('ghCashBar').hidden = true;
  syncTableBackButton('quick');
  setView('table');
  lastAppliedSessionHandKey = '';
  dock.lockTurn({ text: '正在入座…' });
  controller.startQuickEvent(ev);
  firedSlashes.clear();
  seenHistoryLen = 0;
  music.setMode(desiredTableMusic(), { city: ev.city || 'vegas' });
  dialogue.onMatchStart(controller.game);
  await cinema.playLongTakeEntry({ fromZoom: 0.90, toZoom: 1.0, duration: 680 });
  if (tok !== transitionToken) return;
}

async function enterEndgameChallenge(puzzle) {
  if (!puzzle || !controller) return;
  const tok = ++transitionToken;
  clearTimeout(roomSeqTimer);
  clearTimeout(roomDialogueTimer);
  clearTimeout(finaleTimer);
  midBeatShowing = false;
  hideProactiveHandNote();
  lastStageOutcome = null;
  firedMidBeats.clear();
  playedExitKeys.clear();
  cinema.hideCurtain?.();
  cinema.hideFinale();
  cinema.hideWorld();
  screenlife?.stop?.();
  phone?.close({ silentSync: true });
  phone?.setVisible(false);
  if ($('tableSmsBanner')) $('tableSmsBanner').hidden = true;
  if ($('codexPeekBtn')) $('codexPeekBtn').hidden = false;
  setImmersive(true);
  document.body.classList.remove('mode-cash');
  if ($('ghCashBar')) $('ghCashBar').hidden = true;
  syncTableBackButton('endgame');
  setView('table');
  lastAppliedSessionHandKey = '';
  dock.lockTurn({ text: '正在入座…' });
  const game = controller.startEndgameChallenge(puzzle);
  if (!game) return;
  firedSlashes.clear();
  seenHistoryLen = game.history?.length || 0;
  lastHandKey = '';
  const spot = puzzle.playableSpot || {};
  const city = spot.city || puzzle.city || 'la';
  music.setMode('bubble', { city });
  dialogue.reset?.();
  await cinema.playLongTakeEntry({ fromZoom: 0.90, toZoom: 1.0, duration: 520 });
  if (tok !== transitionToken) return;
}

function syncVenueAndDealer(s) {
  const t = s.tournament;
  if (s.activeMode === 'endgame' && s.endgame) {
    const spot = s.endgame.playableSpot || {};
    const themeId = spot.tableTheme || s.endgame.tableTheme || '';
    const city = spot.city || s.endgame.city
      || (themeId.startsWith('macau') ? 'macau' : themeId.startsWith('jeju') ? 'jeju' : themeId.startsWith('europe') ? 'europe' : themeId.startsWith('taipei') ? 'taipei' : themeId.startsWith('beverly') ? 'beverly' : themeId.startsWith('wspt') ? 'vegas' : themeId.startsWith('online') ? 'online' : 'la');
    cast?.setVenueLighting?.(city);
    const dealerType = themeId === 'online_dark_desk' ? 'none' : (themeId.startsWith('beverly') || themeId === 'jeju_gpc_squid') ? 'arm' : 'human';
    table.setDealerType(dealerType, { goldTie: city === 'macau' });
    table.setVenue({
      id: spot.id || s.endgame.id,
      tableTheme: themeId || undefined,
      city,
      sub: s.endgame.title || '实战残局挑战',
    });
    return;
  }

  const freeVenue = !t ? (s.freeVenue || getFreeVenue(s.session?.settings?.freeVenue)) : null;
  cast?.setVenueLighting?.(t ? t.city : (freeVenue?.city || 'la'));
  const hKey = `${s.game.sessionKey || ''}|${s.game.handNo}`;
  if (s.game.handNo > 0 && hKey !== lastHandKey) {
    lastHandKey = hKey;
    dialogue.onHandStart(s.game, s.tournament);
  }
  if (t) {
    const dealerType = s.careerStage?.dealerType || t.dealerType || (t.city === 'online' ? 'none' : 'human');
    table.setDealerType(dealerType, { goldTie: t.city === 'macau' });
    table.setVenue({
      id: t.id,
      tableTheme: s.careerStage?.tableTheme || t.tableTheme,
      tableStyle: s.careerStage?.tableStyle || t.tableStyle || (dealerType === 'none' ? 'flat' : '3d'),
      city: t.city,
      format: t.format,
      sub: t.title.toUpperCase(),
    });
  } else {
    const fv = freeVenue || getFreeVenue();
    table.setDealerType(fv.dealerType || 'human', { goldTie: Boolean(fv.goldTie) });
    table.setVenue({
      id: fv.id,
      tableTheme: fv.tableTheme,
      tableStyle: fv.tableStyle || (fv.dealerType === 'none' ? 'flat' : '3d'),
      tableLevel: s.game.tableLevel || 'normal',
      squidMode: Boolean(s.game.squidMode),
      preserveVenueTheme: true,
      city: fv.city,
    });
  }
}

function renderCareerPage() {
  if (!controller || LAN) return;
  renderCareerHub($('careerPage'), {
    career: controller.career,
    session: controller.session,
    activeMode: controller.activeMode,
    subTab: careerSubTab,
    puzzleFilter,
    sound,
    onSubTab: next => { careerSubTab = next; syncTopbarNavigation(); renderCareerPage(); },
    onPuzzleFilter: next => { puzzleFilter = next; renderCareerPage(); },
    onEnterCareer: () => enterCareerRoom(true),
    onOpenPhone: () => phone?.open('list'),
    onStartQuick: ev => enterQuickTable(ev),
    onPlayPuzzle: puzzle => enterEndgameChallenge(puzzle),
    onOpenCodex: (tab = 'cast') => { codex.open(tab); syncCodexBtnState(); },
    onReturnCash: () => enterCashTable(),
  });
}

function viewLastTableHand() {
  cinema.hideCurtain?.();
  cinema.hideFinale();
  cinema.hideWorld();
  screenlife?.stop?.();
  setImmersive(true);
  setView('table');
  const g = controller?.game;
  if (g?.handNo > 0) {
    openCurrentReview();
  } else {
    toast('当前牌桌已准备好供复盘查看。');
  }
}

function applyCh12BustoutLedger(c) {
  if (!c) return;
  careerCore.ensureFinancialState(c);
  careerCore.reconcileBankrollTo(c, 1307.94, {
    id: 'ch12-s2a-living-adj',
    stageId: '1-2',
    label: '1-1 结算后搬迁与生活开销校准',
    category: 'adjustment',
  });
  careerCore.recordLedgerEntry(c, { id: 'ch12-shell', ts: '2026-03-19 18:10', stageId: '1-2', label: 'Shell · S Atlantic Blvd', amount: -46.10, category: 'expense' });
  careerCore.recordLedgerEntry(c, { id: 'ch12-99ranch', ts: '2026-03-19 19:22', stageId: '1-2', label: '99 Ranch Market · Alhambra', amount: -38.64, category: 'expense' });
  careerCore.recordLedgerEntry(c, { id: 'ch12-atm-bustout', ts: '2026-03-20 23:47', stageId: '1-2', label: 'Valley Blvd ATM 取现 ($1,200 车库深码夜清零)', amount: -1200.00, category: 'table' });
  careerCore.reconcileBankrollTo(c, 23.2, {
    id: c.ledgerEntries.some(e => e.id === 'ch12-s2a-dead-check') ? undefined : 'ch12-s2a-dead-check',
    stageId: '1-2',
    label: 'Chase 支票账户谷底结余校准 ($23.20)',
    category: 'adjustment',
  });
}

function triggerCh12BustoutAndLoan() {
  if (!controller || activeMontageCtrl) return;
  const tok = ++transitionToken;
  ++uiToken;
  controller?.stop?.();
  tutorialCoach.hide();
  clearTimeout(roomSeqTimer);
  clearTimeout(roomDialogueTimer);
  clearTimeout(finaleTimer);
  midBeatShowing = false;
  codex?.close?.();
  syncCodexBtnState?.();
  phone?.deliverCh12Nodes?.({ immediate: true, trigger: 'room_quiet', peek: false });
  cinema.hideCurtain?.();
  cinema.hideFinale();
  cinema.hideWorld();
  screenlife?.stop?.();
  phone?.close({ silentSync: true });
  setImmersive(true);
  setView('table');
  markDevSegByRef('1-2', 'bustout_1_2');

  activeMontageCtrl = playGarageBustoutTakeover({
    stageHost: $('stageHost'),
    stageEl: $('stage'),
    table,
    dock,
    music,
    sound,
    onComplete: () => {
      activeMontageCtrl = null;
      if (tok !== transitionToken) return;
      const c = controller.career;
      c.axes ||= {};
      c.axes.ch12BustoutDone = true;
      applyCh12BustoutLedger(c);
      controller.clearCareerTournament?.();
      c.seenScreenlife ||= {};
      delete c.seenScreenlife.sl_1_2_s2_bustout_loan;
      controller.save();

      const st12 = getStage('1-2');
      cinema.showRoom({
        stage: st12,
        sceneId: 'ch1_alhambra_night_skyline',
        city: 'la',
        caption: '',
        keepMusic: true,
        onMenu: () => { screenlife?.stop?.(); openTitleScreen(); },
        onEnterMatch: () => {},
      });
      runScreenlife('sl_1_2_s2_bustout_loan', {
        markSeen: true,
        onAfter: () => {
          if (tok !== transitionToken) return;
          if ((c.bankroll || 0) < 2000) {
            careerCore.recordLedgerEntry(c, {
              id: 'ch12-c12-loan',
              stageId: '1-2',
              label: '[C1.2] 紧急周转借款 (+$2,000)',
              amount: 2000,
              category: 'loan',
            });
            c.originLoanDebt = c.originLoanDebt || 2000;
            c.axes.c12LoanRecorded = true;
          }
          controller.save();
          (c.liveStageClock ||= {})['1-2'] = { time: '20:45', date: '3月21日 星期六', iso: '2026-03-21', tz: 'PDT' };
          enterStageTable('1-2', { forceRestart: true, skipConfirm: true });
        },
      });
    },
  });
}

function triggerCh12TableMontage(onDone) {
  if (activeMontageCtrl) { activeMontageCtrl.stop?.(); activeMontageCtrl = null; }
  ++uiToken;
  controller?.stop?.();
  codex?.close?.();
  syncCodexBtnState?.();
  markDevSegByRef('1-2', 'montage_1_2');
  cinema.hideCurtain?.();
  cinema.hideFinale();
  cinema.hideWorld();
  screenlife?.stop?.();
  phone?.close({ silentSync: true });
  setImmersive(true);
  setView('table');

  const startRoll = Number.isFinite(Number(controller?.career?.bankroll))
    ? careerCore.roundCents(controller.career.bankroll)
    : 2350;

  activeMontageCtrl = playLaCardroomMontage({
    stageHost: $('stageHost'),
    stageEl: $('stage'),
    table,
    dock,
    music,
    sound,
    startBankroll: startRoll,
    onComplete: () => {
      activeMontageCtrl = null;
      if (controller?.career) {
        const c = controller.career;
        careerCore.ensureFinancialState(c);
        const preRoll = careerCore.roundCents(c.bankroll || 0);
        if (preRoll < 3800) {
          careerCore.recordLedgerEntry(c, {
            id: 'ch12-s5-warmup',
            stageId: '1-2',
            label: 'LA 本地 $2/$3 早期积累补回牌本',
            amount: careerCore.roundCents(3800 - preRoll),
            category: 'table',
          });
        }
        careerCore.recordLedgerEntry(c, { id: 'ch12-s5-gardena', stageId: '1-2', label: 'Gardena Card Club $2/$3 常规桌', amount: 3200, category: 'table' });
        careerCore.recordLedgerEntry(c, { id: 'ch12-s5-bicycle', stageId: '1-2', label: 'The Bicycle Casino $5/$5 黄筹码桌', amount: 4300, category: 'table' });
        careerCore.recordLedgerEntry(c, { id: 'ch12-s5-commerce', stageId: '1-2', label: 'The Commerce Casino $400 深筹赛决赛桌', amount: 4900, category: 'table' });
        careerCore.reconcileBankrollTo(c, 16200, {
          id: 'ch12-s5-montage-sync',
          stageId: '1-2',
          label: '洛杉矶三站蒙太奇结余校准',
          category: 'table',
        });
        controller.save();
      }
      if (typeof onDone === 'function') {
        onDone();
      } else if (controller?.career?.currentStageId === '1-2') {
        jumpToChapterSegment(careerCore.getStage('1-2'), 11);
      } else if (controller?.game && controller.game.handNo > 0) {
        syncState?.();
      } else {
        enterCareerRoom(false);
      }
    },
  });
}

function showCinematicStageFinale(summary) {
  if (!summary) return;
  clearTimeout(finaleTimer);
  deferredStageFinaleSummary = null;
  pendingMidBeatTrigger = null;
  if (controller?.career) controller.career.inFaradayBag = false;
  if (phone?.isOpen?.()) phone.close({ silentSync: true });
  const { mode, tournament, stage, outcome, settled } = summary;
  const passed = (summary.status || outcome?.status) === 'passed';

  // Keep `currentStageId` pinned to the current stage throughout exit dialogues, finale card,
  // 1-2 post-table scenes/montage, and outro CG — only advance to the next chapter once ALL of them finish!
  let deferredNextStageId = controller?.career?.pendingStageAdvance?.from === stage?.id
    ? controller.career.pendingStageAdvance.to
    : null;
  if (mode === 'career' && passed && stage?.id && controller?.career && controller.career.currentStageId !== stage.id) {
    deferredNextStageId = controller.career.currentStageId;
    controller.career.pendingStageAdvance = { from: stage.id, to: deferredNextStageId };
    controller.career.currentStageId = stage.id;
    controller.save();
    dev?.refresh?.();
  }
  const script = stage ? getStageScript(stage.id) : null;
  const outcomeBranch = passed ? 'win' : 'bust';
  const careerRoute = controller?.career?.route || null;
  const skipExitBeats = stage?.id === '3-2' && !passed;
  const exitBeats = skipExitBeats
    ? []
    : (script?.inPersonBeats || []).filter(b =>
        b && b.phase === 'exit' && (!b.branch || b.branch === outcomeBranch || (careerRoute && b.branch === careerRoute))
      );
  const lastExitBeat = exitBeats.at(-1) || null;
  cinema.exitClimax({ nextMode: passed ? 'story' : 'ambient', city: tournament?.city || stage?.city || 'la' });
  music.playSting(passed ? 'win' : 'bust');

  const canContinue = Boolean(
    summary.canContinue || (
      passed
      && tournament
      && controller?.tournament === tournament
      && (tournament.remaining ?? 0) > 1
      && !outcome?.trapResolved
      && !settled?.ending
      && !['cash', 'squid', 'headsup', 'collusion', 'satellite'].includes(tournament.format)
    )
  );
  const continueActions = canContinue ? [{
    label: '继续冲冠',
    onClick: () => {
      if (controller?.continueAfterGoal?.()) {
        pendingNightReturn = null;
        cinema.hideCurtain?.();
  cinema.hideFinale();
        cinema.hideWorld();
        setImmersive(true);
        setView('table');
        controller.next();
      }
    },
  }] : [];

  const proceedAfterStageExit = rawNextFn => {
    const nextFn = () => {
      if (deferredNextStageId && controller?.career && controller.career.currentStageId === stage?.id) {
        controller.career.currentStageId = deferredNextStageId;
        delete controller.career.pendingStageAdvance;
        controller.save();
        safeCheckAchievements();
      } else if (controller?.career?.pendingStageAdvance?.from === stage?.id) {
        delete controller.career.pendingStageAdvance;
        controller.save();
      }
      dev?.refresh?.();
      rawNextFn?.();
    };
    if (stage?.id === '1-2' && passed) {
      const c = controller.career;
      (c.axes ||= {}).uncleChenCleared = true;
      (c.liveStageClock ||= {})['1-2'] = { time: '23:40', date: '3月27日 星期五', iso: '2026-03-27', tz: 'PDT' };
      deliverStageSidesSafely(stage, 'night_return');
      phone?.deliverCh12Nodes?.({ immediate: true, trigger: 'night_return', peek: false });
      careerCore.ensureFinancialState(c);
      if (!c.seenScreenlife?.sl_1_2_s4a_script_repay) {
        careerCore.recordLedgerEntry(c, {
          id: 'ch12-notebook',
          stageId: '1-2',
          label: 'Valley Blvd 文具店 · 黑色硬壳方格本',
          amount: -3.50,
          category: 'expense',
        });
        const targetPostGarage = (c.axes?.originFund === 'FUND_CARD' && !c.axes?.originLoanRepaid) ? 5928.50 : 5828.50;
        careerCore.reconcileBankrollTo(c, targetPostGarage, {
          id: 'ch12-s3-garage-9nights',
          stageId: '1-2',
          label: '周叔车库九晚深码复仇净赢',
          category: 'table',
        });
        controller.save();
      }
      const tok = ++transitionToken;
      const postSteps = [
        { type: 'sl', id: 'sl_1_2_s4a_script_repay', bgRoom: 'ch1_alhambra_day_skyline' },
        { type: 'cg', id: 'cg_1_2_s3_savoy_cash_only' },
        { type: 'sl', id: 'sl_1_2_s3_rent_cover', bgRoom: 'ch1_alhambra_day_skyline' },
        { type: 'cg', id: 'cg_1_2_s5_citadel_drive' },
        { type: 'montage' },
        { type: 'cg', id: 'stage_1_2_outro' },
        { type: 'sl', id: 'sl_1_2_s7_ledger_and_loan', bgRoom: 'ch1_2_commerce_rooftop' },
      ];
      const settleStepLedger = stepId => {
        if (stepId === 'sl_1_2_s4a_script_repay' && !c.axes?.originLoanRepaid) {
          careerCore.applyChoiceEffects(c, { repayOriginLoan: true });
          controller.save();
        } else if (stepId === 'cg_1_2_s3_savoy_cash_only') {
          careerCore.recordLedgerEntry(c, {
            id: 'ch12-s4-savoy',
            stageId: '1-2',
            label: '夏蕙西餐 Savoy Kitchen · 海南鸡饭 (CASH ONLY)',
            amount: -28.50,
            category: 'expense',
          });
          controller.save();
        } else if (stepId === 'sl_1_2_s3_rent_cover') {
          if (!c.paidBills?.includes('la-rent-1-2')) {
            careerCore.payCareerBill(c, careerCore.getBillById('la-rent-1-2'), '1-2');
            controller.save();
          }
        } else if (stepId === 'sl_1_2_s7_ledger_and_loan') {
          if (!c.axes?.i539Frozen) {
            careerCore.applyChoiceEffects(c, { frozenReserveSet: 12000 });
            controller.save();
          }
        }
      };
      const runPost = idx => {
        if (tok !== transitionToken) return;
        if (idx >= postSteps.length) {
          phone?.deliverCh12Nodes?.({ immediate: true, peek: false });
          if (!c.axes?.i539Frozen) {
            careerCore.applyChoiceEffects(c, { frozenReserveSet: 12000 });
          }
          controller.save();
          nextFn?.();
          return;
        }
        const item = postSteps[idx];
        if (item.type === 'montage') {
          triggerCh12TableMontage(() => runPost(idx + 1));
          return;
        }
        if (item.type === 'sl') {
          if (c.seenScreenlife?.[item.id]) { runPost(idx + 1); return; }
          if (item.id === 'sl_1_2_s7_ledger_and_loan') {
            (c.liveStageClock ||= {})['1-2'] = { time: '02:34', date: '4月12日 星期日', iso: '2026-04-12', tz: 'PDT' };
            phone?.refresh?.();
          }
          cinema.hideCurtain?.();
  cinema.hideFinale();
          cinema.showRoom({
            stage,
            sceneId: item.bgRoom || 'ch1_alhambra_day_skyline',
            city: 'la',
            caption: '',
            keepMusic: true,
            onMenu: () => { screenlife?.stop?.(); openTitleScreen(); },
            onEnterMatch: () => {},
          });
          runScreenlife(item.id, {
            markSeen: true,
            onAfter: () => {
              settleStepLedger(item.id);
              if (item.id === 'sl_1_2_s4a_script_repay') {
                phone?.deliverCh12Nodes?.({ immediate: true, trigger: 'night_return', peek: false });
              }
              runPost(idx + 1);
            },
          });
          return;
        }
        if (c.seenActCg?.[item.id]) { runPost(idx + 1); return; }
        if (item.id === 'cg_1_2_s5_citadel_drive') {
          (c.liveStageClock ||= {})['1-2'] = { time: '17:38', date: '4月4日 星期六', iso: '2026-04-04', tz: 'PDT' };
          phone?.refresh?.();
        }
        cinema.hideCurtain?.();
  cinema.hideFinale();
        runCutscene(item.id, {
          stage,
          markSeen: true,
          onAfter: () => {
            settleStepLedger(item.id);
            runPost(idx + 1);
          },
        });
      };
      runPost(0);
      return;
    }

    const outroId = stage?.id ? STAGE_EXIT_CUTSCENE[stage.id] : null;
    if (stage?.id === '1-1' && passed) {
      phone?.deliverSideThread?.('side-danny-rent', { peek: false });
    }
    if (outroId && getCutsceneScript(outroId) && !controller.career.seenActCg?.[outroId]) {
      runCutscene(outroId, {
        stage,
        markSeen: true,
        onAfter: () => nextFn?.(),
      });
      return;
    }
    nextFn?.();
  };

  const renderFinaleCard = () => {
    if (mode === 'career' && settled) {
      if (passed && outcome.trapResolved) {
        const sceneBody = controller.career.scenes?.['3-2']?.join(' ') || '走出铁门再回头，山顶别墅的灯已经全部熄灭。你点开手机里的 @sora.35mm，页面只剩一行冰冷的「用户不存在」，而银行卡余额停在 $140.00。';
        cinema.showStageFinale({
          eyebrow: script?.winFinale?.eyebrow || 'MULHOLLAND FOG · BANKROLL ZERO',
          stamp: 'BANKRUPT · 筹码归零',
          title: script?.winFinale?.title || '黑桃同花顺吃死坚果同花，回头已是空山浓雾',
          stats: [
            { label: '本场手数', value: `${tournament.handsPlayed}` },
            { label: '账户余额', value: `$${money(controller.career.bankroll)}` },
          ],
          beat: lastExitBeat || { line: sceneBody },
          body: sceneBody,
          actions: [
            { label: '查看牌桌 / 复盘终局', onClick: () => viewLastTableHand() },
            { label: '走出穆赫兰道雨雾 →', primary: true, onClick: () => proceedAfterStageExit(() => enterCareerRoom(true)) },
          ],
        });
      } else if (passed && settled.ending) {
        const finaleStats = [
          { label: '总手数', value: `${tournament.handsPlayed}` },
          { label: '最终余额', value: `$${money(controller.career.bankroll)}` },
        ];
        const showDawnEnding = ending => {
          const line = ending.dannyCoda ? `${ending.body} ${ending.dannyCoda.text}` : ending.body;
          cinema.showStageFinale({
            eyebrow: 'WORLD CHAMPION OF POKER · DAWN',
            trophyId: 'bracelet',
            trophyLabel: 'WSOP 世界冠军金手链 · 第三座奖杯',
            stamp: 'THIRD CROWN',
            title: ending.title,
            stats: finaleStats,
            beat: { line },
            body: line,
            actions: [
              { label: '查看牌桌 / 复盘终局', onClick: () => viewLastTableHand() },
              { label: '回溯其他人生节点 / 重温分支', onClick: () => openRewindPicker() },
              {
                label: '天亮了 →',
                primary: true,
                onClick: () => proceedAfterStageExit(() => {
                  if (ending.id === 'ending-sunken-ring' && !controller.career.seenScreenlife?.sl_5_4_post_grand_slam) {
                    runScreenlife('sl_5_4_post_grand_slam', {
                      markSeen: true,
                      onAfter: () => openTitleScreen(),
                    });
                  } else {
                    openTitleScreen();
                  }
                }),
              },
            ],
          });
        };
        const dawnChoices = availableDawnChoices(controller.career);
        if (dawnChoices.length > 1 && (controller.career.axes?.dawnPick || 'none') === 'none') {
          cinema.showStageFinale({
            eyebrow: 'DAWN · 05:12',
            trophyId: 'bracelet',
            trophyLabel: 'WSOP 世界冠军金手链 · 第三座奖杯',
            stamp: 'THIRD CROWN',
            title: '她把手机还给他',
            stats: finaleStats,
            beat: { line: lastExitBeat?.line || '锁屏上堆着三十七条通知。' },
            body: '锁屏上堆着三十七条通知。',
            actions: dawnChoices.map(choice => ({
              label: choice.opens,
              onClick: () => {
                recordDawnPick(controller.career, choice.id);
                const ending = careerCore.resolveEnding(controller.career);
                controller.career.endingId = ending.id;
                controller.save();
                showDawnEnding(ending);
              },
            })),
          });
        } else {
          showDawnEnding(settled.ending);
        }
      } else if (passed) {
        const rankLabel = tournament.finishRank === 1 ? 'CHAMPION · 冠军' : `RANK #${tournament.finishRank} · 晋级`;
        const extra = [
          settled.makeupPaid ? `抵扣欠水 $${money(settled.makeupPaid)}` : '',
          settled.swapDelta ? `换股结算 ${settled.swapDelta >= 0 ? '+' : '-'}$${money(Math.abs(settled.swapDelta))}` : '',
        ].filter(Boolean).join(' · ');
        const settleLine = stage?.format === 'satellite'
          ? `本场 ${tournament.handsPlayed} 手，顺利拿下下一站正赛入场资格，余额 $${money(controller.career.bankroll)}。`
          : `本场 ${tournament.handsPlayed} 手，净入账 +$${money(settled.heroShare)}${extra ? `（${extra}）` : ''}，余额 $${money(controller.career.bankroll)}。`;
        const baseBody = script?.winFinale?.body ? `${script.winFinale.body} ${settleLine}` : settleLine;
        const earnedTrophy = stage?.crownTitle
          ? resolveTrophySpec({ stageId: stage.id, trophyLabel: stage.crownTitle })
          : null;
        cinema.showStageFinale({
          eyebrow: script?.winFinale?.eyebrow || stage?.title || tournament.title,
          trophyId: earnedTrophy?.id || '',
          trophyLabel: earnedTrophy?.title || '',
          stamp: rankLabel,
          title: script?.winFinale?.title || (tournament.finishRank === 1 ? '捧杯离场' : '顺利过关'),
          stats: [
            { label: '最终名次', value: `#${tournament.finishRank}` },
            { label: '手数', value: `${tournament.handsPlayed}` },
            { label: stage?.format === 'satellite' ? '晋级资格' : '净入账', value: stage?.format === 'satellite' ? '正赛门票' : `+$${money(settled.heroShare)}` },
            { label: '账户余额', value: `$${money(controller.career.bankroll)}` },
          ],
          beat: lastExitBeat,
          body: baseBody,
          actions: [
            { label: '查看牌桌 / 复盘本手', onClick: () => viewLastTableHand() },
            ...continueActions,
            { label: '收起筹码，走出赛场 →', primary: true, onClick: () => proceedAfterStageExit(() => enterCareerRoom(true)) },
          ],
        });
      } else {
        const leakTip = outcome.leakTip || script?.bustFinale?.tip || '注意翻前位置与筹码深度，减少边缘硬碰硬。';
        cinema.showStageFinale({
          eyebrow: script?.bustFinale?.eyebrow || stage?.title || tournament.title,
          stamp: `ELIMINATED · 第 ${tournament.finishRank} 名`,
          title: script?.bustFinale?.title || '这一关还没打透',
          stats: [
            { label: '名次', value: `#${tournament.finishRank}` },
            { label: '手数', value: `${tournament.handsPlayed}` },
            { label: '过关目标', value: stage?.passGoal?.label || '—' },
          ],
          beat: lastExitBeat || { line: leakTip },
          body: script?.bustFinale?.body || `本关目标为「${stage?.passGoal?.label || ''}」。稳住心态，调整好策略再战。`,
          actions: [
            { label: '查看牌桌 / 复盘本手', onClick: () => viewLastTableHand() },
            { label: '回房间整理', onClick: () => enterCareerRoom(false) },
            { label: '深吸一口气，再打一次 →', primary: true, onClick: () => enterStageTable(stage.id, { forceRestart: true, skipConfirm: true }) },
          ],
        });
      }
    } else {
      const quickTrophy = passed ? resolveTrophySpec({ quickId: summary.quickSpec?.id || tournament?.id }) : null;
      cinema.showStageFinale({
        eyebrow: tournament.title,
        trophyId: quickTrophy?.id || '',
        trophyLabel: quickTrophy?.title || '',
        stamp: passed ? 'CHAMPION · 冠军' : `RANK #${tournament.finishRank}`,
        title: passed ? '夺冠！' : '止步赛场',
        stats: [
          { label: '名次', value: `#${tournament.finishRank}` },
          { label: '手数', value: `${tournament.handsPlayed}` },
          ...(tournament.prizeWon ? [{ label: '奖金', value: `$${money(tournament.prizeWon)}` }] : []),
        ],
        beat: !passed && outcome.leakTip ? { line: outcome.leakTip } : null,
        body: `共战 ${tournament.handsPlayed} 手${tournament.prizeWon ? ` · 奖金 $${money(tournament.prizeWon)}` : ''}。`,
        actions: [
          { label: '查看牌桌 / 复盘本手', onClick: () => viewLastTableHand() },
          ...continueActions,
          { label: '换一场比赛', onClick: () => showCareer('quick') },
          ...(summary.quickSpec ? [{ label: '再打一场 →', primary: true, onClick: () => enterQuickTable(summary.quickSpec) }] : [{ label: '回到主界面', primary: true, onClick: () => openTitleScreen() }]),
        ],
      });
    }
  };

  const exitKey = `${stage?.id || tournament?.id || 'quick'}:${tournament?.game?.sessionKey || ''}:${outcomeBranch}`;
  if (mode === 'career' && settled && passed && outcome?.trapResolved && !controller.career.seenActCg?.act_4_crash) {
    runCutscene('act_4_crash', {
      stage,
      markSeen: true,
      onAfter: () => renderFinaleCard(),
    });
    return;
  }
  if (mode === 'career' && exitBeats.length && !playedExitKeys.has(exitKey)) {
    playedExitKeys.add(exitKey);
    cinema.showInPersonDialogue(exitBeats, {
      phase: 'exit',
      stage,
      city: tournament?.city || stage?.city || 'la',
      sceneId: stage?.sceneId || script?.sceneId,
      continueLabel: '查看战果 →',
      onChoice: ch => applyInPersonChoiceEffects(ch?.effects, ch),
      onDone: () => renderFinaleCard(),
    });
    return;
  }
  renderFinaleCard();
}

// ------------------------------------------------------------------ settings
function applySettings() {
  const s = controller.session.settings;
  sound.setMuted?.(!s.sound); sound.setVolume?.(s.volume ?? 0.7);
  music.setMuted?.(!s.music || !s.sound); music.setVolume?.(s.musicVolume ?? 0.48);
  voiceover.setEnabled?.(s.voiceover !== false && s.sound !== false);
  voiceover.setMuted?.(s.voiceover === false || !s.sound);
  voiceover.setVolume?.(s.voiceVolume ?? 0.85);
  $('soundBtn').setAttribute('aria-pressed', String(!!s.sound));
  $('soundBtn').querySelector('.wave').style.opacity = s.sound ? 1 : 0.15;
  $('speedLabel').hidden = false;
  $('speedLabel').textContent = s.speed === 'turbo' ? '4×' : s.speed === 'fast' ? '2×' : '1×';
  $('speedBtn').setAttribute('aria-pressed', String(s.speed !== 'normal'));
  if ($('sideSpeedVal')) $('sideSpeedVal').textContent = s.speed === 'turbo' ? '4×' : s.speed === 'fast' ? '2×' : '1×';
  $('sideSpeedBtn')?.classList.toggle('active', s.speed !== 'normal');
  $('sideMuteBtn')?.setAttribute('aria-pressed', String(!!s.sound));
  $('sideMuteBtn')?.classList.toggle('active', !!s.sound);
  document.body.classList.toggle('four-color', !!s.fourColor);
  document.body.classList.toggle('reduced-motion', s.animations === false);
  $('view-table').classList.toggle('rail-collapsed', s.rail === false);
  $('railBtn').setAttribute('aria-pressed', String(document.body.classList.contains('mode-immersive') ? $('view-table').classList.contains('coach-peek') : s.rail !== false));
  if (!document.body.classList.contains('mode-immersive')) {
    $('sideCoachBtn')?.classList.toggle('active', s.rail !== false);
  }
  settingsAccess.animSpeed = () => s.speed === 'turbo' ? 0.25 : s.speed === 'fast' ? 0.5 : 1;
  settingsAccess.animations = () => s.animations !== false;
}
$('soundBtn').onclick = () => { const s = controller.session.settings; controller.setSetting('sound', !s.sound); applySettings(); if (!s.sound) sound.play('button'); };
$('speedBtn').onclick = () => { const s = controller.session.settings; controller.setSetting('speed', s.speed === 'normal' ? 'fast' : s.speed === 'fast' ? 'turbo' : 'normal'); applySettings(); toast(`对手速度：${{ normal: '正常 (1×)', fast: '快速 (2×)', turbo: '极速 (4×)' }[controller.session.settings.speed]}`); };
$('railBtn').onclick = () => {
  sound.play('button');
  if (cinema.isWorldOpen() || view !== 'table') {
    if (controller?.session?.hands?.length) openCurrentReview();
    else toast('打完一手牌后即可随时打开逐手复盘。');
    return;
  }
  if (document.body.classList.contains('mode-immersive')) {
    const on = $('view-table').classList.toggle('coach-peek');
    $('railBtn').setAttribute('aria-pressed', String(on));
    $('sideCoachBtn')?.classList.toggle('active', on);
    if (on) rail.flush?.();
    setTimeout(() => table.resize(stageHost), 60);
    return;
  }
  if (innerWidth <= 1100) {
    const on = $('view-table').classList.toggle('rail-open');
    $('railBtn').setAttribute('aria-pressed', String(on));
    if (on) rail.flush?.();
    return;
  }
  controller.setSetting('rail', controller.session.settings.rail === false);
  applySettings();
  rail.flush?.();
  setTimeout(() => table.resize(stageHost), 60);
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
    sw('voiceover', '英文配音 · English Voiceover', '全流程角色对白、FaceTime、现场荷官与直播双解说英文语音'),
    sw('music', '动态电影配乐', '孤独钢琴弦乐、城市底色与全下高潮鼓点'),
    `<div class="setting"><div><b>音效音量</b><span>${Math.round((s.volume ?? 0.7) * 100)}%</span></div><input class="slider" type="range" min="0" max="100" value="${Math.round((s.volume ?? 0.7) * 100)}" data-volume style="width:150px;--fill:${Math.round((s.volume ?? 0.7) * 100)}%"></div>`,
    `<div class="setting"><div><b>配音音量</b><span>${Math.round((s.voiceVolume ?? 0.85) * 100)}%</span></div><input class="slider" type="range" min="0" max="100" value="${Math.round((s.voiceVolume ?? 0.85) * 100)}" data-vvolume style="width:150px;--fill:${Math.round((s.voiceVolume ?? 0.85) * 100)}%"></div>`,
    `<div class="setting"><div><b>配乐音量</b><span>${Math.round((s.musicVolume ?? 0.48) * 100)}%</span></div><input class="slider" type="range" min="0" max="100" value="${Math.round((s.musicVolume ?? 0.48) * 100)}" data-mvolume style="width:150px;--fill:${Math.round((s.musicVolume ?? 0.48) * 100)}%"></div>`,
    seg('speed', '对手速度', '电脑思考与动画的节奏', [['normal', '1×'], ['fast', '2×'], ['turbo', '4×']]),
    `<div class="setting"><div><b>GPC 专场带入深度</b><span>对手开局与补码的筹码</span></div><div class="segmented">${[[50000, '5 万'], [100000, '10 万'], [200000, '20 万'], [500000, '50 万']].map(([v, l]) => `<button class="${(s.kpcBuyIn || 200000) === v ? 'on' : ''}" data-buyin="${v}">${l}</button>`).join('')}</div></div>`,
    sw('animations', '动画', '发牌、飞筹码、翻牌动画'),
    sw('fourColor', '四色牌', '方块蓝色、梅花绿色，更快分清同花'),
    sw('autoReview', 'AI 自动复盘', '每手结束自动请求 AI 复盘（需本地后台已配置）'),
    sw('rail', '练习桌教练面板', '自由练习桌右侧显示 pot odds、outs 与练习题'),
    sw('rangeEquity', 'Range equity（模型估计）', '在教练栏显示对公开 range 的 equity'),
    aiConfig.local ? `<div class="setting" style="grid-template-columns:1fr"><div><b>AI 复盘服务</b><span>${aiConfig.aiAvailable ? `已配置 · ${esc(aiConfig.model)}` : '尚未配置'}</span></div>
      <div class="form-row" style="margin:0"><input id="aiUrl" placeholder="https://…/v1" value="${esc(localStorage.getItem('river-lab-ai-url') || 'https://llm-proxy.ftai.chat/v1')}"></div>
      <div class="form-split"><div class="form-row" style="margin:0"><input id="aiModel" placeholder="模型名" value="${esc(aiConfig.model || localStorage.getItem('river-lab-ai-model') || 'deepseek-flash')}"></div><div class="form-row" style="margin:0"><input id="aiKey" type="password" placeholder="${aiConfig.aiAvailable ? '留空保留当前密钥' : 'API Key'}"></div></div>
      <button class="btn small secondary" id="aiSave" style="justify-self:start">保存 AI 设置</button></div>` : '',
  ].join('');
  $('settingsGrid').querySelectorAll('[data-switch]').forEach(b => b.onclick = () => { const k = b.dataset.switch; controller.setSetting(k, !s[k]); applySettings(); renderSettings(); });
  $('settingsGrid').querySelectorAll('[data-seg]').forEach(b => b.onclick = () => { controller.setSetting(b.dataset.seg, b.dataset.value); applySettings(); renderSettings(); });
  $('settingsGrid').querySelectorAll('[data-buyin]').forEach(b => b.onclick = () => { controller.setSetting('kpcBuyIn', Number(b.dataset.buyin)); renderSettings(); renderChrome(controller.snapshot()); toast('GPC 专场带入深度将在下一手生效。'); });
  const aiSave = $('aiSave');
  if (aiSave) aiSave.onclick = async () => {
    const body = { REVIEW_API_URL: $('aiUrl').value.trim(), REVIEW_MODEL: $('aiModel').value.trim(), REVIEW_API_KEY: $('aiKey').value.trim() };
    const r = await fetch('/api/settings', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).catch(() => null);
    if (!r?.ok) { toast('保存失败：请检查地址（需 HTTPS）、模型名与密钥。'); return; }
    localStorage.setItem('river-lab-ai-url', body.REVIEW_API_URL); localStorage.setItem('river-lab-ai-model', body.REVIEW_MODEL);
    await refreshAI(); toast('AI 复盘已配置。'); renderSettings();
  };
  $('settingsGrid').querySelectorAll('input').forEach(i => i.addEventListener('keydown', e => e.stopPropagation()));
  const vol = $('settingsGrid').querySelector('[data-volume]');
  if (vol) { vol.oninput = () => { vol.style.setProperty('--fill', vol.value + '%'); sound.setVolume?.(vol.value / 100); }; vol.onchange = () => { controller.setSetting('volume', vol.value / 100); sound.play('chip', { count: 2 }); renderSettings(); }; }
  const mvol = $('settingsGrid').querySelector('[data-mvolume]');
  if (mvol) { mvol.oninput = () => { mvol.style.setProperty('--fill', mvol.value + '%'); music.setVolume?.(mvol.value / 100); }; mvol.onchange = () => { controller.setSetting('musicVolume', mvol.value / 100); renderSettings(); }; }
  const vvol = $('settingsGrid').querySelector('[data-vvolume]');
  if (vvol) { vvol.oninput = () => { vvol.style.setProperty('--fill', vvol.value + '%'); voiceover.setVolume?.(vvol.value / 100); }; vvol.onchange = () => { controller.setSetting('voiceVolume', vvol.value / 100); renderSettings(); }; }
}
$('resetBtn').onclick = async () => {
  if (!await confirmBox('重新开始？', '会清除当前浏览器里的筹码、牌谱、生涯进度与训练统计，回到初始状态。')) return;
  $('settingsDialog').close();
  firedMidBeats.clear();
  playedExitKeys.clear();
  proactiveShownKeys.clear();
  hideProactiveHandNote();
  lastStageOutcome = null;
  midBeatShowing = false;
  lastAppliedSessionHandKey = '';
  controller.reset();
  phone?.resetState?.();
  phone?.refresh();
  openTitleScreen();
};

// ------------------------------------------------------------------ AI requests
async function requestAI(entry, retry = false) {
  if (entry.ai?.status === 'pending' || (!retry && ['done', 'error'].includes(entry.ai?.status))) return;
  entry.ai = { status: 'pending' }; controller.save(); review.refreshIf(entry);
  const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), 255000);
  try {
    await refreshAI(ctrl.signal);
    if (!aiConfig.aiAvailable) throw new Error('本地后台尚未配置 AI 复盘。');
    const r = await fetch('/api/review', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ handId: entry.key, handHistory: JSON.stringify(review.payload(entry)) }), signal: ctrl.signal });
    const data = await r.json().catch(() => ({}));
    if (!r.ok || typeof data.review !== 'string' || !data.review.trim()) throw new Error(data.error || 'AI 服务暂时不可用');
    entry.ai = { status: 'done', text: data.review, model: data.model || aiConfig.model, formatVersion: 3 };
  } catch (e) {
    entry.ai = { status: 'error', message: e.name === 'AbortError' ? 'AI 复盘超时，请重试。' : e.message };
  } finally { clearTimeout(timer); }
  controller.save(); review.refreshIf(entry);
  if (view === 'history') renderHistory($('handList'), controller.session.hands, { onOpen: x => review.open(x, { isCurrent: false }) });
}

function openCurrentReview() {
  const g = controller.game;
  const exactKey = `${g.sessionKey || controller.session.id}-${g.handNo}`;
  const entry = controller.session.hands.find(h => h.key === exactKey)
    || controller.session.hands.find(h => h.game.sessionKey === g.sessionKey && h.game.handNo === g.handNo)
    || controller.session.hands[0];
  if (entry) review.open(entry, { isCurrent: true });
}

// ------------------------------------------------------------------ HUD, Stage Guide, Codex, Coach & Dynamic SMS Event Bus
const TIER_BADGES = {
  1: { label: 'T1 · 入门', cls: 't1' },
  2: { label: 'T2 · 进阶', cls: 't2' },
  3: { label: 'T3 · 职业', cls: 't3' },
  4: { label: 'T4 · 高额', cls: 't4' },
  5: { label: 'T5 · 终局', cls: 't5' },
};

function resolveTierNumber(src) {
  if (!src) return 2;
  const d = Number(src.difficultyTier ?? src.difficulty);
  if (Number.isFinite(d) && d >= 1 && d <= 5) return Math.round(d);
  const map = { rookie: 1, starter: 1, rec: 2, reg: 3, pro: 4, high: 4, genius: 4, apex: 5 };
  return map[src.tier] || 2;
}

const LIFE_ONLY_CONTACTS = new Set(['老妈', '妈', 'Mirage 戒网瘾五排群', '开黑小分队', '阿杰']);
function normalizeContactSafe(name = '') {
  if (typeof careerCore.normalizeContactName === 'function') return careerCore.normalizeContactName(name);
  const s = String(name || '').trim();
  return s === '妈' ? '老妈' : s;
}

function isPresentInSceneSafe(contactId, stage, matchState = null) {
  if (typeof careerCore.isPresentInScene === 'function') {
    return careerCore.isPresentInScene(contactId, stage, matchState);
  }
  const target = normalizeContactSafe(contactId);
  if (!target || !stage || LIFE_ONLY_CONTACTS.has(target)) return false;
  const present = new Set();
  if (stage.coach) present.add(normalizeContactSafe(stage.coach));
  for (const id of (stage.presentInScene || [])) present.add(normalizeContactSafe(id));
  if (stage.city !== 'online') {
    for (const opp of (stage.opponents || [])) {
      const n = typeof opp === 'string' ? opp : (opp?.name || opp?.id);
      if (n) present.add(normalizeContactSafe(n));
    }
    for (const p of (matchState?.players || [])) {
      if (p && !p.busted && !p.out && p.name && p.name !== '你') {
        present.add(normalizeContactSafe(p.name));
      }
    }
  }
  return present.has(target);
}

function emitTableBeat(trigger, ctx = {}) {
  if (LAN || !controller || !phone) return false;
  const snap = controller.snapshot?.();
  if (snap?.activeMode === 'endgame') return false;
  const c = snap?.career || controller.career;
  const stage = ctx.stage || snap?.careerStage || (c?.currentStageId ? getStage(c.currentStageId) : null);
  if (!stage) return false;

  const matchState = ctx.matchState || snap?.game || null;
  const heroTurn = ctx.heroTurn !== undefined ? !!ctx.heroTurn : !!snap?.heroTurn;
  const outcome = ctx.outcome || (trigger === 'night_return' ? lastStageOutcome : null);
  const handNo = ctx.handNo ?? matchState?.handNo ?? 0;

  const script = getStageScript(stage.id);
  const matchesGate = (ev, raw = null) => {
    const reqOutcome = ev?.whenOutcome ?? raw?.whenOutcome ?? null;
    if (reqOutcome && reqOutcome !== 'any' && reqOutcome !== outcome) return false;
    const reqBranch = ev?.branch ?? raw?.branch ?? null;
    if (reqBranch && reqBranch !== 'any') {
      const allowed = new Set([outcome, c?.route, ctx.branch].filter(Boolean));
      if (!allowed.has(reqBranch)) return false;
    }
    return true;
  };

  let events = [];
  if (typeof careerCore.getStageDynamicPhoneEvents === 'function') {
    events = careerCore.getStageDynamicPhoneEvents(stage, trigger, {
      career: c,
      matchState,
      outcome,
      handNo,
    }) || [];
  } else if (Array.isArray(script?.phoneEvents)) {
    const triggered = c?.triggeredPhoneEvents || {};
    events = script.phoneEvents.filter((ev, i) => {
      if (!ev || ev.trigger !== trigger) return false;
      const from = normalizeContactSafe(ev.from || ev.contact || '');
      if (!from || isPresentInSceneSafe(from, stage, matchState)) return false;
      if (!matchesGate(ev)) return false;
      if (typeof ev.minHand === 'number' && handNo < ev.minHand) return false;
      const evId = ev.id || `${stage.id}:${trigger}:${i}`;
      return !triggered[evId];
    });
  }

  const rawById = new Map((script?.phoneEvents || []).map(ev => [ev.id, ev]));
  let pushed = false;
  for (const ev of events) {
    const raw = rawById.get(ev.id);
    if (!matchesGate(ev, raw)) continue;
    const from = normalizeContactSafe(ev.from || ev.contact || '');
    if (!from || (isPresentInSceneSafe(from, stage, matchState) && trigger !== 'night_return')) continue;

    const delay = Math.max(0, Number(ev.delayMs) || 0);
    const dispatchEv = () => {
      const latestSnap = controller?.snapshot?.();
      const latestHeroTurn = Boolean(
        latestSnap?.heroTurn
        || (latestSnap?.game?.actor === 0 && !['complete', 'runout'].includes(latestSnap?.game?.street))
      );
      phone.pushDynamicEvent(
        { ...ev, contact: from, from, stageId: ev.stageId || stage.id },
        { heroTurn: latestHeroTurn, trigger },
      );
    };
    if (delay > 0 && typeof controller.scheduleBeat === 'function' && trigger !== 'room_quiet' && trigger !== 'night_return') {
      controller.scheduleBeat(delay, dispatchEv);
    } else if (delay > 0 && (trigger === 'room_quiet' || trigger === 'night_return')) {
      setTimeout(dispatchEv, delay);
    } else {
      phone.pushDynamicEvent(
        { ...ev, contact: from, from, stageId: ev.stageId || stage.id },
        { heroTurn, trigger },
      );
    }
    pushed = true;
  }
  return pushed;
}

function syncGuideAndTutorial(s) {
  const t = s.tournament;
  const g = s.game;
  const stage = s.careerStage;
  const isEndgame = s.activeMode === 'endgame' && !!s.endgame;
  const isCashOrLan = !t && !isEndgame;

  const guideBar = $('ghGuideBar');
  const tierBadge = $('ghTierBadge');
  const sideGuideBtn = $('sideGuideBtn');
  const skipBtn = $('skipTutorialBtn');
  const codexDot = $('sideCodexDot');

  if (isCashOrLan) {
    if (guideBar) guideBar.hidden = true;
    if (tierBadge) tierBadge.hidden = true;
    if (sideGuideBtn) sideGuideBtn.hidden = true;
    if (skipBtn) skipBtn.hidden = true;
    if (codexDot) codexDot.hidden = true;
    hideProactiveHandNote();
    tutorialCoach.hide();
    table.setCoach({ visible: false, text: '' });
    return;
  }

  const tierNum = resolveTierNumber(isEndgame ? (s.endgame.playableSpot || s.endgame) : (stage || t));
  const tierMeta = TIER_BADGES[tierNum] || TIER_BADGES[2];
  if (tierBadge) {
    tierBadge.hidden = false;
    tierBadge.className = `tier-badge ${tierMeta.cls}`;
    tierBadge.textContent = tierMeta.label;
  }
  if (sideGuideBtn) sideGuideBtn.hidden = false;
  if (guideBar) guideBar.hidden = false;

  const sgbGoal = $('sgbGoal');
  const sgbProgress = $('sgbProgress');
  const sgbFocus = $('sgbFocus');

  if (isEndgame) {
    const puz = s.endgame;
    const egIdx = ORDERED_ENDGAME_STAGES.findIndex(x => x.id === puz.id);
    const stageNo = egIdx >= 0 ? egIdx + 1 : 1;
    const blindsTxt = `${money(g.smallBlind)} / ${money(g.bigBlind)}${g.ante ? ` · Ante ${money(g.ante)}` : ''}`;
    $('ghTitle').textContent = `第 ${stageNo}/${ORDERED_ENDGAME_STAGES.length} 关 · ${puz.title || '残局闯关'}`;
    $('ghBlinds').textContent = blindsTxt;
    $('ghRemain').textContent = 'A / S 级过关';
    $('ghBubble').hidden = true;
    // Pure stage-clearing mode: ZERO #ghGuideBar UI prompt banner!
    if (guideBar) guideBar.hidden = true;
    if (sideGuideBtn) sideGuideBtn.hidden = true;
    if (skipBtn) skipBtn.hidden = true;
    if (codexDot) codexDot.hidden = true;
    hideProactiveHandNote();
    tutorialCoach.hide();
    table.setCoach({ visible: false, text: '' });
    return;
  }

  if (s.activeMode === 'quick') {
    // Standalone Quick Tournament: keep top HUD clean, hide Career phone & Career guide banner
    phone?.setVisible(false);
    if (guideBar) guideBar.hidden = true;
    if (sideGuideBtn) sideGuideBtn.hidden = true;
    if (skipBtn) skipBtn.hidden = true;
    if (codexDot) codexDot.hidden = true;
    hideProactiveHandNote();
    tutorialCoach.hide();
    table.setCoach({ visible: false, text: '' });
    return;
  }

  // Career / Quick tournament guidance (prefer M2 liveGoalProgress)
  const gp = s.goalProgress || null;
  const goal = stage?.passGoal || t.passGoal || { type: 'topN', n: 3, label: '夺得冠军' };
  const isCh12PreBust = stage?.id === '1-2' && !controller?.career?.axes?.ch12BustoutDone;
  const liveRank = 1 + g.players.filter((p, i) => i > 0 && !p.busted && p.stack > g.players[0].stack).length;
  if (sgbGoal) sgbGoal.textContent = isCh12PreBust ? '周五深码夜：在一楼车库热身摸底' : (gp?.label || goal.label || '夺得冠军');
  if (sgbFocus) sgbFocus.textContent = isCh12PreBust ? '观察深码街坊跟注习惯，试探同桌底细' : (stage?.guideFocus || stage?.skillFocus || gp?.label || goal.label || '');

  if (sgbProgress) {
    let progText = gp?.progressText || '';
    let done = Boolean(t.status === 'passed' || gp?.cleared);
    if (t.status === 'passed') {
      progText = '✓ 已达成过关目标';
      done = true;
    } else if (!progText) {
      if (goal.type === 'hands_or_profit') {
        const minHands = goal.minHands ?? goal.hands ?? 6;
        const pct = Math.round((g.players[0].stack / Math.max(1, t.startStack)) * 100);
        progText = `第 ${t.handsPlayed}/${minHands} 手 · 筹码 ${pct}% · 余 ${t.remaining} 人`;
      } else if (goal.type === 'pko') {
        progText = `淘汰 ${t.heroKnockouts || 0}/${goal.knockouts || 1} 人 · 余 ${t.remaining} 人（前 ${goal.n || 3}）`;
      } else if (goal.type === 'profit') {
        const net = g.players[0].stack - t.startStack;
        progText = `当前 ${net >= 0 ? '+' : '-'}$${money(Math.abs(net))} / 目标 +$${money(goal.chips || goal.minNet || 0)} · 第 ${t.handsPlayed}${goal.hands ? `/${goal.hands}` : ''} 手`;
      } else if (goal.type === 'trap') {
        progText = `比佛利深筹 · 第 ${t.handsPlayed} 手`;
      } else {
        const needRank = goal.type === 'win' ? 1 : (goal.n || 3);
        if (t.remaining <= needRank) {
          progText = `✓ 已进前 ${needRank} 线（余 ${t.remaining} 人）`;
          done = true;
        } else {
          progText = `第 ${liveRank}/${t.remaining} 名 · 需进前 ${needRank} 名`;
        }
      }
    }
    sgbProgress.textContent = progText;
    sgbProgress.classList.toggle('done', done);
  }

  const tutActive = Boolean(s.tutorialActive);
  const isAdvTutorial = stage?.id === '1-2' || s.tutorialHint?.tier === 'advanced';
  if (skipBtn) {
    skipBtn.hidden = !tutActive;
    if (tutActive) skipBtn.textContent = isAdvTutorial ? '跳过进阶教学 →' : '跳过新手教学 →';
  }
  if (codexDot) codexDot.hidden = !(tutActive && s.tutorialHint?.openCodex && !codex.isOpen());
  tutorialCoach.update(s);
  hideProactiveHandNote();

  if (tutActive) {
    const coachText = s.tutorialHint?.dockCue || s.tutorialHint?.note || '我在你身后看着，先稳住起手牌。';
    // Danny stands physically beside you in Stage 1-1; in Stage 1-2 he is away at the East cardroom
    // while Justin relies on his Black Grid Notebook HUD.
    if (!isAdvTutorial) {
      table.setCoach({ visible: true, text: coachText, name: 'Danny', tone: '#e2a366', pose: 'coach_standing' });
      const coachVoKey = `${g.sessionKey || '1-1'}|${g.handNo}|${g.street}|${coachText}`;
      if (coachVoKey !== lastSpokenCoachKey && !cinema.isWorldOpen() && !phone?.isOpen() && !screenlife?.isPlaying?.()) {
        lastSpokenCoachKey = coachVoKey;
        voiceover.speakTableTalk?.({ speaker: 'Danny', text: coachText, seat: 'coach' });
      }
    } else {
      table.setCoach({ visible: false, text: '' });
    }
  } else {
    table.setCoach({ visible: false, text: '' });
  }
}

function processImmediateTableEvents(s) {
  const g = s.game;
  const t = s.tournament;
  if (t) {
    const sessionScope = `${t.id || 'quick'}:${g.sessionKey || 'default'}`;
    const bubble = !['cash', 'squid', 'headsup', 'collusion'].includes(t.format)
      && t.remaining <= t.paidPlaces + 2
      && t.remaining > t.paidPlaces
      && t.remaining > 2;
    if (bubble && !firedSlashes.has(`${sessionScope}:bubble`)) {
      firedSlashes.add(`${sessionScope}:bubble`);
      cinema.playSlash('MONEY BUBBLE', '钱圈泡沫 · 步步惊心');
      music.setMode('bubble', { city: t.city, intensity: 0.65 });
      showBroadcastL3('bubble');
    } else if (t.remaining === 2 && t.fieldSize > 2 && !firedSlashes.has(`${sessionScope}:hu`)) {
      firedSlashes.add(`${sessionScope}:hu`);
      cinema.playSlash('HEADS-UP', '终极单挑 · 1v1 决战');
      music.setMode('headsup', { city: t.city, intensity: 0.78 });
      showBroadcastL3('headsUp');
    } else if (t.fieldSize > 8 && t.remaining <= 8 && t.remaining > 2 && !firedSlashes.has(`${sessionScope}:ft`)) {
      firedSlashes.add(`${sessionScope}:ft`);
      cinema.playSlash('FINAL TABLE', '最终决赛桌');
      showBroadcastL3('finalTable');
    } else if (!cinema.active && !cinema.isWorldOpen() && view === 'table' && t.status === 'playing') {
      const targetMode = desiredTableMusic();
      if (targetMode === 'headsup' && music.mode !== 'headsup') {
        music.setMode('headsup', { city: t.city, intensity: 0.78 });
      } else if (targetMode === 'bubble' && music.mode !== 'bubble') {
        music.setMode('bubble', { city: t.city, intensity: 0.65 });
      } else if (targetMode === 'ambient' && (music.mode === 'bubble' || music.mode === 'headsup')) {
        if (s.careerStage?.id === '1-1') music.playDirectorCue('bgm_106_garage_felt');
        else music.setMode('ambient', { city: t.city });
      }
    }
  }

  const hist = g.history || [];
  if (hist.length < seenHistoryLen) seenHistoryLen = 0;
  if (hist.length > seenHistoryLen) {
    const startIdx = seenHistoryLen;
    const freshEvents = hist.slice(seenHistoryLen);
    seenHistoryLen = hist.length;
    const liveDealer = (s.careerStage?.dealerType || t?.dealerType || (t?.city === 'online' ? 'none' : 'human')) !== 'none';
    for (let fi = 0; fi < freshEvents.length; fi++) {
      const ev = freshEvents[fi];
      if (ev.type === 'raise') {
        if (ev.seat > 0) {
          const overbet = ev.amount > Math.max(g.bigBlind * 8, ((ev.pot || 0) - ev.amount) * 1.1);
          dialogue.onBigBet(g, ev.seat, !!ev.allIn, overbet);
        } else if (ev.seat === 0) {
          dialogue.onHeroRaise(g);
        }
        if (liveDealer) {
          if (ev.allIn) voiceover.speakDealer?.('all_in', g);
          else if (ev.street === 'preflop') {
            const priorRaises = hist.slice(0, startIdx + fi).filter(a => a.type === 'raise' && a.street === 'preflop').length;
            voiceover.speakDealer?.(priorRaises === 1 ? 'three_bet' : priorRaises >= 2 ? 'four_bet' : 'raise', g);
          }
        }
      } else if (ev.type === 'call') {
        if (ev.seat > 0 && g.collusionActive) dialogue.onCollusionCall?.(g, ev.seat, ev);
        if (liveDealer) {
          const facingAllIn = ev.allIn || hist.slice(0, startIdx + fi).some(a => a.street === ev.street && a.allIn);
          voiceover.speakDealer?.(facingAllIn ? 'all_in_call' : 'call', g);
        }
      } else if (ev.type === 'check') {
        if (liveDealer) voiceover.speakDealer?.('check', g);
      }
    }
  }
}

function formatFreeCashTitle(fv, level, g) {
  return `${fv.name} · ${level.short}${g.squidMode ? ' · 鱿鱼' : ''}`;
}
function formatFreeCashMeta(net, g) {
  return `本场 ${signed(net)} · 第 ${Math.max(1, g.handNo)} 手`;
}

function renderChrome(s) {
  const g = s.game, session = controller.session, t = s.tournament;
  const total = g.players[0].stack + (g.street !== 'complete' ? g.players[0].total || 0 : 0);
  $('statStack').textContent = money(total);
  const net = session.stats.net;
  $('statNet').innerHTML = `${signed(net)}`; $('statNet').className = `num ${net > 0 ? 'positive' : net < 0 ? 'negative' : ''}`;
  $('statHands').textContent = money(session.stats.hands);
  $('statRate').textContent = session.stats.hands >= 20 ? (session.stats.bbWon / session.stats.hands * 100).toFixed(1) : '—';
  $('historyCount').textContent = session.hands.length;
  if ($('careerBadge') && session.career) $('careerBadge').textContent = `${session.career.completedStages.length}/${STAGES.length}`;

  const level = LEVELS[g.tableLevel] || LEVELS.normal;
  const displayTourTitle = t
    ? ((t.id === '1-2' && !controller?.career?.axes?.ch12BustoutDone) ? '阿罕布拉 · 一楼车库周五深码夜' : t.title)
    : '';
  $('levelLabel').textContent = g.multiplayer ? '局域网牌桌' : t ? displayTourTitle : (s.activeMode === 'endgame' && s.endgame ? s.endgame.title : level.label);
  $('levelChip').className = `level-chip ${g.tableLevel === 'kpc-squid' ? 'squid' : ''} ${g.multiplayer ? 'lan' : ''}`;
  const blindsTxt = `${money(g.smallBlind)} / ${money(g.bigBlind)}${g.ante ? ` · Ante ${money(g.ante)}` : ''}${g.straddle ? ` · Str ${money(g.straddle)}` : ''}`;
  $('blindLabel').textContent = blindsTxt;
  $('handLabel').textContent = Math.max(1, g.handNo);

  // Minimal Cinema Game HUD (unified across Career / Quick / Endgame / Free Mode)
  const isCashMode = !g.multiplayer && !t && s.activeMode !== 'endgame';
  const fv = isCashMode ? (s.freeVenue || getFreeVenue(session.settings?.freeVenue)) : null;
  if (t) {
    const bubble = !['cash', 'squid', 'headsup', 'collusion'].includes(t.format) && t.remaining <= t.paidPlaces + 2 && t.remaining > t.paidPlaces;
    $('ghTitle').textContent = displayTourTitle;
    $('ghBlinds').textContent = blindsTxt;
    $('ghRemain').textContent = t.huSeries ? `单挑 ${t.huSeries.round + 1}/${t.huSeries.opponents.length} 轮` : `余 ${t.remaining} 人`;
    $('ghBubble').hidden = !bubble;
  } else if (isCashMode) {
    $('ghTitle').textContent = formatFreeCashTitle(fv, level, g);
    $('ghBlinds').textContent = blindsTxt;
    $('ghRemain').textContent = formatFreeCashMeta(net, g);
    $('ghBubble').hidden = true;
    if ($('cashVenueLabel')) $('cashVenueLabel').textContent = fv.short;
    if ($('cashVenueSwatch')) $('cashVenueSwatch').style.background = fv.swatch || '#245c45';
    if ($('freePurseVal')) $('freePurseVal').textContent = money(total);
  }
  syncTableBackButton(isCashMode ? 'cash' : (s.activeMode || (t ? 'career' : 'cash')));
  if ($('ghCashBar')) $('ghCashBar').hidden = !isCashMode;
  if ($('ghHistoryBadge')) $('ghHistoryBadge').textContent = String(session.hands.length);
  document.body.classList.toggle('mode-cash', isCashMode && document.body.classList.contains('mode-immersive'));

  $('tourStrip').hidden = true;
  const activeDiff = g.cashDifficulty || session.settings?.cashDifficulty || (g.tableLevel === 'advanced' ? 'advanced' : g.tableLevel === 'master' || g.tableLevel === 'kpc-squid' ? 'master' : g.tableLevel === 'rookie' ? 'rookie' : 'normal');
  document.querySelectorAll('#cashDiffGroup [data-cash-diff]').forEach(btn => {
    const on = btn.dataset.cashDiff === activeDiff;
    btn.classList.toggle('on', on);
    btn.setAttribute('aria-pressed', String(on));
  });
  $('progressLabel').textContent = g.multiplayer
    ? '空位由电脑补齐'
    : level.desc || '自由选择赛场、对手难度与鱿鱼模式';
  const bossBtn = $('bossBtn');
  if (bossBtn) {
    const overCap = total > BOSS_MODE_TARGET;
    const atCap = total === BOSS_MODE_TARGET;
    const blocked = overCap || atCap;
    bossBtn.textContent = overCap ? '老板模式 · 已超 20 万' : atCap ? '老板模式 · 已满 20 万' : '老板模式 · 补至 20 万';
    bossBtn.classList.toggle('is-disabled', blocked);
    bossBtn.setAttribute('aria-disabled', String(blocked));
    bossBtn.title = overCap
      ? '自由模式资金大于 200,000 时无法开启老板模式'
      : atCap
        ? '自由模式资金已满 200,000'
        : `当前自由筹码 ${money(total)}，点击补足至 200,000`;
  }
  $('squidBtn').setAttribute('aria-pressed', String(!!g.squidMode));
  $('squidBtn').classList.toggle('on', !!g.squidMode);
  $('squidBtn').innerHTML = `<i class="ico squid"></i>${g.squidMode ? '鱿鱼模式 · 开' : '鱿鱼模式 · 关'}`;
  const banner = $('squidBanner');
  if (g.squidMode && Array.isArray(g.squidCounts)) {
    banner.hidden = false;
    const mine = g.squidCounts[0] || 0;
    banner.innerHTML = `<b class="sq-status"><i class="ico squid"></i>${esc(squidLabel(g).replace(/^无限鱿鱼\s*·\s*/, ''))}</b><span class="sq-next">本手 main pot ${nextSquidAward(g)} 条${mine ? ` · 你有 ${mine} 条，值 ${money(g.squidValues?.[0] || 0)}` : ''}</span>`;
  } else banner.hidden = true;
  $('progressLabel').hidden = !banner.hidden || !!t;
}

let uiToken = 0, lastTurnKey = '', lastAppliedSessionHandKey = '';
function syncImmediateHud(s) {
  const g = s?.game;
  const t = s?.tournament;
  const isCashMode = Boolean(g && !g.multiplayer && !t && s.activeMode !== 'endgame');
  if (g && t) {
    const blindsTxt = `${money(g.smallBlind)} / ${money(g.bigBlind)}${g.ante ? ` · Ante ${money(g.ante)}` : ''}${g.straddle ? ` · Str ${money(g.straddle)}` : ''}`;
    const bubble = !['cash', 'squid', 'headsup', 'collusion'].includes(t.format) && t.remaining <= t.paidPlaces + 2 && t.remaining > t.paidPlaces;
    const displayTourTitle = (t.id === '1-2' && !controller?.career?.axes?.ch12BustoutDone) ? '阿罕布拉 · 一楼车库周五深码夜' : t.title;
    if ($('ghTitle')) $('ghTitle').textContent = displayTourTitle;
    if ($('ghBlinds')) $('ghBlinds').textContent = blindsTxt;
    if ($('ghRemain')) $('ghRemain').textContent = t.huSeries ? `单挑 ${t.huSeries.round + 1}/${t.huSeries.opponents.length} 轮` : `余 ${t.remaining} 人`;
    if ($('ghBubble')) $('ghBubble').hidden = !bubble;
  } else if (isCashMode) {
    const level = LEVELS[g.tableLevel] || LEVELS.normal;
    const fv = s.freeVenue || getFreeVenue(s.session?.settings?.freeVenue);
    const blindsTxt = `${money(g.smallBlind)} / ${money(g.bigBlind)}${g.ante ? ` · Ante ${money(g.ante)}` : ''}${g.straddle ? ` · Str ${money(g.straddle)}` : ''}`;
    const total = g.players[0].stack + (g.street !== 'complete' ? g.players[0].total || 0 : 0);
    const net = controller?.session?.stats?.net || 0;
    if ($('ghTitle')) $('ghTitle').textContent = formatFreeCashTitle(fv, level, g);
    if ($('ghBlinds')) $('ghBlinds').textContent = blindsTxt;
    if ($('ghRemain')) $('ghRemain').textContent = formatFreeCashMeta(net, g);
    if ($('freePurseVal')) $('freePurseVal').textContent = money(total);
    if ($('ghBubble')) $('ghBubble').hidden = true;
  }
  syncTableBackButton(isCashMode ? 'cash' : (s?.activeMode || (t ? 'career' : 'cash')));
  if ($('ghCashBar')) $('ghCashBar').hidden = !isCashMode;
  syncGuideAndTutorial(s);
}
function routeUI(s) {
  const token = ++uiToken;
  processImmediateTableEvents(s);
  const g = s.game;
  const nextSessionHandKey = g ? `${g.sessionKey || ''}|${g.handUid ?? g.handNo ?? 0}` : '';
  const sessionOrHandChanged = nextSessionHandKey !== lastAppliedSessionHandKey;
  const defer = Boolean(g && (g.street === 'complete' || s.heroTurn || g.street === 'runout'));
  const apply = () => {
    if (token !== uiToken) return;
    lastAppliedSessionHandKey = nextSessionHandKey;
    dock.update(s); rail.update(s); codex.refresh(s); renderChrome(s); syncGuideAndTutorial(s); handleRunout(s);
    const key = s.heroTurn ? `${s.game.handNo}-${s.game.history.length}` : '';
    if (key && key !== lastTurnKey && !document.hidden && !cinema.isWorldOpen()) sound.play('turn');
    lastTurnKey = key;
    if (!s.heroTurn) phone?.flushPendingBanner?.({ heroTurn: false });
    if (s.game.street === 'complete' && cinema.active) {
      setTimeout(() => cinema.exitClimax({ nextMode: desiredTableMusic(), city: activeCity() }), 1400);
    }
  };
  if (defer || sessionOrHandChanged) {
    dock.lockTurn({ text: g?.street === 'complete' ? '本手结算中…' : '发牌中…' });
    syncImmediateHud(s);
  }
  if (defer) table.idle().then(apply); else apply();
}

let runoutShown = false;
function handleRunout(s) {
  const d = $('runoutDialog');
  if (s.game.street === 'runout' && (!runoutShown || !d.open)) {
    runoutShown = true;
    const consent = controller.runoutConsent?.() || { agree: true, refusers: [] };
    $('runoutConsent').textContent = consent.agree ? '对手同意发两次。' : `${consent.refusers.join('、')} 倾向只发一次（选择发两次也会被拒绝）。`;
    table.idle().then(() => {
      if (controller.game.street === 'runout' && !d.open && !phone?.isOpen?.()) d.showModal();
    });
  }
  if (s.game.street !== 'runout') { runoutShown = false; if (d.open) d.close(); }
}
$('runOnceBtn').onclick = () => { $('runoutDialog').close(); controller.runout(false); };
$('runTwiceBtn').onclick = () => { $('runoutDialog').close(); controller.runout(true); };

addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
  if (document.querySelector('dialog[open]')) return;
  if (cinema.isCurtainOpen() || cinema.isFinaleOpen()) return;
  const activeEl = document.activeElement;
  const tag = activeEl?.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || activeEl?.isContentEditable) {
    if (activeEl?.id !== 'sizeInput') return;
    if (!['Enter', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
  }
  const keyLow = e.key.toLowerCase();
  const cutsceneActive = Boolean(cinema.isCutsceneOpen?.());
  const screenlifeActive = Boolean(screenlife?.isPlaying?.());
  const inCareerPhoneContext = !LAN && !cinema.isTitleOpen() && !cutsceneActive && !screenlifeActive && (cinema.isRoomOpen() || (view === 'table' && controller?.activeMode === 'career'));
  if (e.key === 'Escape') {
    const pv = $('iosPhotoViewer');
    if (pv && !pv.hidden) {
      pv.querySelector('[data-pv-close], .pv-close')?.click();
      e.preventDefault();
      return;
    }
    if (phone?.isOpen()) { phone.close(); e.preventDefault(); return; }
    if (codex.isOpen()) { codex.close(); syncCodexBtnState(); e.preventDefault(); return; }
    return;
  }
  if (inCareerPhoneContext && keyLow === 'm') { phone?.toggle('list'); e.preventDefault(); return; }
  if (!cinema.isTitleOpen() && !cutsceneActive && !screenlifeActive && !phone?.isOpen() && keyLow === 't') { codex.toggle(); syncCodexBtnState(); e.preventDefault(); return; }
  if (screenlifeActive || phone?.isOpen() || cinema.isWorldOpen()) return;
  if (view !== 'table') return;
  if (dock.key(e)) e.preventDefault();
});

async function renderLan() {
  const mod = await import('./ui/lan-page.mjs');
  mod.renderLanPage($('lanPage'), { toast, aiConfig, refreshAI, sound, confirm: confirmBox });
}

// ------------------------------------------------------------------ boot
async function startLocal() {
  controller = createLocalController({
    view: table,
    onToast: t => { if (!cinema.isWorldOpen()) toast(t, { tone: 'gold', ms: 4200 }); },
    isPaused: () => Boolean(
      phone?.isOpen?.()
      || screenlife?.isPlaying?.()
      || midBeatShowing
      || cinema.isWorldOpen?.()
      || cinema.isFinaleOpen?.()
      || document.querySelector('dialog[open]')
    ),
  });
  if (controller.career?.pendingStageAdvance && controller.career.currentStageId === controller.career.pendingStageAdvance.from && !controller.getCareerTournament?.()) {
    controller.career.currentStageId = controller.career.pendingStageAdvance.to;
    delete controller.career.pendingStageAdvance;
    controller.save();
  }
  const phoneCallbacks = {
    bannerRoot: $('tableSmsBanner'),
    getGame: () => controller?.game,
    getCareer: () => controller.career,
    getActiveTournament: () => controller.tournament,
    getCareerTournament: () => controller.getCareerTournament?.() || null,
    isRoomOpen: () => cinema.isRoomOpen() || cinema.isCutsceneOpen?.(),
    getLastHand: () => {
      const sk = controller.game?.sessionKey;
      return controller.session.hands.find(h => !sk || h.game?.sessionKey === sk)?.game || null;
    },
    getLiveStats: () => controller.game?.stats?.[0] || null,
    onUnreadChange: (count, { hasNew } = {}) => {
      const badge = $('sidePhoneBadge');
      const btn = $('sidePhoneBtn');
      if (badge) {
        badge.hidden = !(count > 0);
        badge.textContent = count > 9 ? '9+' : count > 0 ? String(count) : '';
      }
      if (btn && hasNew && count > 0) {
        btn.classList.remove('vibrate');
        void btn.offsetWidth;
        btn.classList.add('vibrate');
        setTimeout(() => btn.classList.remove('vibrate'), 700);
      }
    },
    onSave: () => { controller.save(); safeCheckAchievements(); if (view === 'career') renderCareerPage(); },
    onStartStage: stageId => departToStageWithCutscene(stageId),
    onResumeTable: stageId => enterStageTable(stageId || controller.career.currentStageId),
    onRouteChosen: () => { enterCareerRoom(true); },
    onSceneReadyToLeave: () => { syncRoomExitState(); },
    onClose: () => {
      syncRoomExitState();
      if (deferredStageFinaleSummary && !cinema.isWorldOpen() && !cinema.isFinaleOpen()) {
        const sum = deferredStageFinaleSummary;
        deferredStageFinaleSummary = null;
        setTimeout(() => {
          if (!phone?.isOpen?.() && !cinema.isWorldOpen() && !cinema.isFinaleOpen()) {
            showCinematicStageFinale(sum);
          }
        }, 180);
        return;
      }
      if (controller?.game?.street === 'runout') {
        handleRunout(controller.snapshot());
      } else {
        controller?.resumeBots?.();
      }
      if (pendingMidBeatTrigger && !cinema.isWorldOpen() && !cinema.isFinaleOpen()) {
        const tr = pendingMidBeatTrigger;
        pendingMidBeatTrigger = null;
        setTimeout(() => maybeTriggerMidBeat(tr.kind, tr.ctx), 220);
      }
    },
    sound,
    music,
    toast: t => toast(t, { tone: 'gold', ms: 3800 }),
  };
  phone = createPhoneUI(document.body, phoneCallbacks);
  initAxisWhisper({ getCareer: () => controller?.career });
  screenlife = createScreenlifePlayer({
    phone,
    getCareer: () => controller.career,
    sound,
    music,
    voiceover,
    onEffect: applyInPersonChoiceEffects,
    onSceneShift: (sceneId, city) => {
      if (!sceneId || !cinema) return;
      const st = getStage(controller.career?.currentStageId);
      cinema.showRoom({
        stage: st,
        sceneId,
        city: city || st?.city || 'la',
        caption: '',
        keepMusic: true,
        onMenu: () => { screenlife?.stop?.(); openTitleScreen(); },
        onEnterMatch: () => {},
      });
    },
    onPayBill: billId => {
      const c = controller.career;
      const effectiveId = (c.currentStageId === '1-2' && billId === 'la-rent-1') ? 'la-rent-1-2' : billId;
      if (c.paidBills?.includes(effectiveId)) return { ok: true };
      const st = getStage(c.currentStageId);
      const bill = st?.bill?.id === effectiveId
        ? st.bill
        : (careerCore.getBillById?.(effectiveId) || STAGES.find(s => s.bill?.id === effectiveId)?.bill);
      if (!bill) return { ok: false };
      const res = careerCore.payCareerBill(c, bill, st?.id || c.currentStageId);
      if (res?.ok) controller.save();
      return res;
    },
  });
  const settleStageForDev = (st, win = true, { preservePostFlags = false } = {}) => {
    const c = controller.career;
    if (!c || !st) return;
    if (activeMontageCtrl) { activeMontageCtrl.stop?.(); activeMontageCtrl = null; }
    screenlife?.stop?.();
    cinema.hideCurtain?.();
  cinema.hideFinale();
    cinema.hideWorld();

    // On 1-2 Phase-1 Table (before bustout), "牌桌判胜" finishes the warm-up table and enters 1v1 Bustout -> Loan -> Phase-2 Table!
    if (win && st.id === '1-2' && !c.axes?.ch12BustoutDone) {
      triggerCh12BustoutAndLoan();
      return;
    }

    // Clear exit-beat & post-table seen flags so post-table dialogues, montages, and outro CGs NEVER get skipped!
    for (const k of [...playedExitKeys]) if (k.startsWith(`${st.id}:`)) playedExitKeys.delete(k);
    c.seenActCg ||= {};
    c.seenScreenlife ||= {};
    const exitCg = STAGE_EXIT_CUTSCENE[st.id];
    if (exitCg && !preservePostFlags) delete c.seenActCg[exitCg];
    if (st.id === '1-2' && win && !preservePostFlags) {
      for (const id of CH12_POST_IDS) {
        delete c.seenScreenlife[id];
        delete c.seenActCg[id];
      }
    }

    let t = controller.tournament;
    if (!t || t.id !== st.id) {
      const launched = careerCore.launchCareerStage(c, st.id);
      t = launched.tournament;
    }
    t.finishRank = win ? 1 : Math.max(4, (st.paidPlaces || 3) + 2);
    t.prizeWon = win ? (st.prizes?.[0] || (st.buyIn || 150) * 3) : 0;
    t.handsPlayed = Math.max(1, t.handsPlayed || 6);
    t.status = win ? 'passed' : 'failed';
    const settled = careerCore.settleCareerStage(c, t, st, { status: t.status });
    controller.clearCareerTournament?.();
    controller.save();
    const devSummary = {
      mode: 'career',
      status: t.status,
      tournament: t,
      stage: st,
      outcome: { status: t.status, trapResolved: st.format === 'collusion' && win },
      settled,
    };
    safeCheckAchievements({ summary: devSummary });
    showCinematicStageFinale(devSummary);
    dev?.refresh?.();
  };

  const jumpToChapterSegment = (st, targetIdx) => {
    const c = controller.career;
    if (!c || !st) return;
    const list = getDevSegmentsForStage(st.id);
    const clamped = Math.max(0, Math.min(list.length - 1, targetIdx));
    const seg = list[clamped];
    if (!seg) return;

    ++transitionToken;
    ++uiToken;
    controller?.stop?.();
    codex?.close?.();
    syncCodexBtnState?.();
    if (activeMontageCtrl) { activeMontageCtrl.stop?.(); activeMontageCtrl = null; }
    screenlife?.stop?.();
    cinema.hideCurtain?.();
  cinema.hideFinale();
    cinema.hideWorld();
    c.started = true;
    c.endingId = null;
    c.currentStageId = st.id;
    c.seenScreenlife ||= {};
    c.seenActCg ||= {};
    c.seenChapterCurtain ||= {};
    c.seenChapterCurtain[st.id] = true;
    controller.clearCareerTournament?.();
    devActiveSegByStage[st.id] = clamped;

    if (st.id === '1-1') {
      if (seg.ref === 'ch1_zoey_ig') {
        for (const id of CH1_ENTRY_IDS.slice(0, 8)) { c.seenScreenlife[id] = true; c.seenActCg[id] = true; }
        delete c.seenActCg.cg_1_1_s10_downstairs;
        delete c.seenActCg.prologue_1_1;
        controller.save();
        cinema.showRoom({
          stage: st,
          sceneId: 'ch1_alhambra_night_skyline',
          city: 'la',
          caption: '',
          keepMusic: true,
          onMenu: () => { screenlife?.stop?.(); openTitleScreen(); },
          onEnterMatch: () => {},
        });
        const fullSeq = getScreenlifeSequence('sl_1_1_s6_s9_alhambra');
        const igOnly = {
          ...(fullSeq || {}),
          id: 'sl_1_1_s9_zoey_ig_only',
          stageId: '1-1',
          steps: (fullSeq?.steps || []).filter(s => s.viewKind === 's9_night_scroll'),
        };
        screenlife.playSequence(igOnly, {
          onDone: () => {
            c.seenScreenlife.sl_1_1_s6_s9_alhambra = true;
            controller.save();
            enterCareerRoom(true);
          },
        });
        return;
      }
      if (seg.ref === 'table_1_1') {
        for (const id of CH1_ENTRY_IDS) { c.seenScreenlife[id] = true; c.seenActCg[id] = true; }
        c.seenActCg.prologue_1_1 = true;
        controller.save();
        enterStageTable('1-1', { forceRestart: true, skipConfirm: true });
        return;
      }
      if (seg.ref === 'stage_1_1_outro') {
        runCutscene('stage_1_1_outro', { stage: st, markSeen: false, onAfter: () => enterCareerRoom(false) });
        return;
      }
      const entryPos = CH1_ENTRY_IDS.indexOf(seg.ref);
      if (entryPos >= 0) {
        delete c.seenActCg.prologue_1_1;
        CH1_ENTRY_IDS.forEach((id, i) => {
          if (i < entryPos) { c.seenScreenlife[id] = true; c.seenActCg[id] = true; }
          else { delete c.seenScreenlife[id]; delete c.seenActCg[id]; }
        });
        controller.save();
        enterCareerRoom(true);
        return;
      }
    }

    if (st.id === '1-2') {
      c.axes ||= {};
      if (seg.ref === 'sl_1_2_s1_fedex' || seg.ref === 'stage_1_2_intro') {
        c.axes.ch12BustoutDone = false;
        c.bankroll = Math.max(1200, c.bankroll || 1200);
        delete c.seenActCg.stage_1_2_intro;
        delete c.seenScreenlife.sl_1_2_s2_bustout_loan;
        if (seg.ref === 'sl_1_2_s1_fedex') delete c.seenScreenlife.sl_1_2_s1_fedex;
        else c.seenScreenlife.sl_1_2_s1_fedex = true;
        controller.save();
        enterCareerRoom(true);
        return;
      }
      if (seg.ref === 'table_1_2_p1') {
        c.axes.ch12BustoutDone = false;
        c.seenScreenlife.sl_1_2_s1_fedex = true;
        c.seenActCg.stage_1_2_intro = true;
        c.bankroll = Math.max(1200, c.bankroll || 1200);
        controller.save();
        enterStageTable('1-2', { forceRestart: true, skipConfirm: true });
        return;
      }
      if (seg.ref === 'bustout_1_2') {
        c.axes.ch12BustoutDone = false;
        c.seenScreenlife.sl_1_2_s1_fedex = true;
        c.seenActCg.stage_1_2_intro = true;
        delete c.seenScreenlife.sl_1_2_s2_bustout_loan;
        controller.save();
        triggerCh12BustoutAndLoan();
        return;
      }
      if (seg.ref === 'sl_1_2_s2_bustout_loan') {
        c.axes.ch12BustoutDone = true;
        applyCh12BustoutLedger(c);
        c.seenScreenlife.sl_1_2_s1_fedex = true;
        delete c.seenActCg.stage_1_2_intro;
        delete c.seenScreenlife.sl_1_2_s2_bustout_loan;
        controller.save();
        enterCareerRoom(true);
        return;
      }
      if (seg.ref === 'table_1_2_p2') {
        c.axes.ch12BustoutDone = true;
        c.axes.uncleChenCleared = false;
        c.seenScreenlife.sl_1_2_s1_fedex = true;
        c.seenScreenlife.sl_1_2_s2_bustout_loan = true;
        c.seenActCg.stage_1_2_intro = true;
        careerCore.reconcileBankrollTo(c, 2023.2, { stageId: '1-2', label: '开发跳转：Phase-2 牌桌筹码校准', category: 'adjustment' });
        controller.save();
        enterStageTable('1-2', { forceRestart: true, skipConfirm: true });
        return;
      }
      const postPos = CH12_POST_IDS.indexOf(seg.ref);
      if (postPos >= 0) {
        c.axes.ch12BustoutDone = true;
        c.axes.uncleChenCleared = true;
        c.seenScreenlife.sl_1_2_s1_fedex = true;
        c.seenScreenlife.sl_1_2_s2_bustout_loan = true;
        c.seenActCg.stage_1_2_intro = true;
        deliverStageSidesSafely(st, 'night_return');
        careerCore.ensureFinancialState(c);
        const stripLedgerIds = new Set(['ch12-s6-i539-freeze', 'ch12-c22-danny-loan']);
        c.frozenReserve = 0;
        c.dannyDebt = 0;
        c.axes.i539Frozen = false;
        c.axes.c22LoanRecorded = false;
        if (postPos <= 4) {
          for (const mid of ['ch12-s5-warmup', 'ch12-s5-gardena', 'ch12-s5-bicycle', 'ch12-s5-commerce', 'ch12-s5-montage-sync']) {
            stripLedgerIds.add(mid);
          }
        }
        if (postPos <= 2) {
          stripLedgerIds.add('bill-la-rent-1-2');
          c.paidBills = (c.paidBills || []).filter(bid => bid !== 'la-rent-1-2');
        }
        if (postPos <= 1) {
          stripLedgerIds.add('ch12-s4-savoy');
        }
        if (postPos === 0) {
          stripLedgerIds.add('ch12-s4-loan-repay');
          stripLedgerIds.add('ch12-notebook');
          stripLedgerIds.add('ch12-s3-garage-9nights');
          c.axes.originLoanRepaid = false;
          if (c.axes.originFund === 'FUND_CARD') {
            c.cardDebt = 2100;
            c.cardApr = 29.99;
            c.originLoanDebt = 2100;
          } else if (['FUND_ZOEY', 'FUND_DANNY', 'FUND_PARENTS'].includes(c.axes.originFund)) {
            c.cardDebt = 0;
            c.cardApr = 0;
            c.originLoanDebt = 2000;
          }
        }
        c.ledgerEntries = (c.ledgerEntries || []).filter(e => !e || !stripLedgerIds.has(e.id));
        let runningRoll = careerCore.roundCents(c.ledgerBaseline ?? c.bankroll ?? 3200);
        for (const entry of c.ledgerEntries) {
          runningRoll = Math.max(0, careerCore.roundCents(runningRoll + Number(entry.amount || 0)));
          entry.balanceAfter = runningRoll;
        }
        c.bankroll = runningRoll;

        const postTargetMap = {
          sl_1_2_s4a_script_repay: (c.axes?.originFund === 'FUND_CARD' && !c.axes?.originLoanRepaid) ? 5928.50 : 5828.50,
          cg_1_2_s3_savoy_cash_only: 3828.50,
          sl_1_2_s3_rent_cover: 3800.00,
          cg_1_2_s5_citadel_drive: 2350.00,
          montage_1_2: 2350.00,
          stage_1_2_outro: 16200.00,
          sl_1_2_s7_ledger_and_loan: 16200.00,
        };
        const targetRoll = postTargetMap[seg.ref] ?? 3800.00;
        if (postPos >= 1) {
          c.axes.originLoanRepaid = true;
          c.cardDebt = 0;
          c.originLoanDebt = 0;
        }
        if (postPos >= 3 && !c.paidBills.includes('la-rent-1-2')) {
          c.paidBills.push('la-rent-1-2');
        }
        careerCore.reconcileBankrollTo(c, targetRoll, { stageId: '1-2', label: `开发跳转校准 (${seg.ref})`, category: 'adjustment' });
        CH12_POST_IDS.forEach((id, i) => {
          if (i < postPos) { c.seenScreenlife[id] = true; c.seenActCg[id] = true; }
          else { delete c.seenScreenlife[id]; delete c.seenActCg[id]; }
        });
        controller.save();
        if (seg.ref === 'montage_1_2') {
          triggerCh12TableMontage(() => jumpToChapterSegment(st, clamped + 1));
          return;
        }
        // Settle into the exact post-win chain starting from postPos (skip exit talk & finale card when jumping directly to postPos)
        for (const k of [...playedExitKeys]) if (k.startsWith('1-2:')) playedExitKeys.delete(k);
        settleStageForDev(st, true, { preservePostFlags: true });
        if (postPos > 0) {
          careerCore.reconcileBankrollTo(c, targetRoll, { stageId: '1-2', label: `开发跳转后段校准 (${seg.ref})`, category: 'adjustment' });
          controller.save();
        }
        setTimeout(() => {
          if (cinema?.isDialogueOpen?.()) cinema.skipCurrentBeat?.();
          setTimeout(() => {
            (document.querySelector('#cineFinaleCard .cf-actions .cine-btn.gold')
              || document.querySelector('#cineFinaleCard [data-fa]:last-child'))?.click();
          }, 50);
        }, 50);
        return;
      }
    }

    // Generic 4-segment stages (1-3 .. 5-4)
    if (seg.ref === 'generic_intro_cg') {
      runCutscene(resolveCutsceneIdForStage(st), { stage: st, markSeen: false, onAfter: () => enterCareerRoom(false) });
    } else if (seg.ref === 'generic_intro_sl') {
      const slId = resolveScreenlifeIdForStage(st);
      if (slId) runScreenlife(slId, { markSeen: false, onAfter: () => enterCareerRoom(false) });
      else enterCareerRoom(true);
    } else if (seg.ref === 'generic_outro') {
      const outId = STAGE_EXIT_CUTSCENE[st.id];
      if (outId) runCutscene(outId, { stage: st, markSeen: false, onAfter: () => enterCareerRoom(false) });
    } else {
      enterStageTable(st.id, { forceRestart: true, skipConfirm: true });
    }
  };

  const skipCurrentSegmentForDev = st => {
    const c = controller.career;
    if (activeMontageCtrl) {
      if (!activeMontageCtrl.skipStep?.()) activeMontageCtrl.stop?.();
      return;
    }
    if (screenlife?.isPlaying?.()) {
      screenlife.skipStep?.();
      return;
    }
    if (cinema?.skipCurrentBeat?.()) {
      return;
    }
    if (cinema?.isFinaleOpen?.()) {
      (document.querySelector('#cineFinaleCard .cf-actions .cine-btn.gold')
        || document.querySelector('#cineFinaleCard [data-fa]:last-child'))?.click();
      return;
    }
    const playBtn = document.querySelector('#roomLeaveBar:not([hidden]) [data-room="play"]');
    if (playBtn) {
      playBtn.click();
      return;
    }
    if (document.body.classList.contains('mode-immersive') && st) {
      if (st.id === '1-2' && !c?.axes?.ch12BustoutDone) {
        triggerCh12BustoutAndLoan();
        return;
      }
      settleStageForDev(st, true);
    }
  };

  const skipCurrentSceneForDev = st => {
    const c = controller.career;
    if (activeMontageCtrl) {
      activeMontageCtrl.stop?.();
      return;
    }
    if (screenlife?.isPlaying?.()) {
      screenlife.skipSequence?.();
      return;
    }
    if (cinema?.skipCurrentCutscene?.()) {
      return;
    }
    if (cinema?.isFinaleOpen?.()) {
      (document.querySelector('#cineFinaleCard .cf-actions .cine-btn.gold')
        || document.querySelector('#cineFinaleCard [data-fa]:last-child'))?.click();
      return;
    }
    if (document.body.classList.contains('mode-immersive') && st) {
      if (st.id === '1-2' && !c?.axes?.ch12BustoutDone) {
        jumpToChapterSegment(st, 5); // Jump past phase-1 & loan straight onto Phase-2 Comeback Table
        return;
      }
      settleStageForDev(st, true);
      return;
    }
    if (st?.id === '1-1') {
      jumpToChapterSegment(st, 11);
    } else if (st?.id === '1-2') {
      jumpToChapterSegment(st, c?.axes?.ch12BustoutDone ? 5 : 2);
    } else if (st) {
      enterStageTable(st.id, { forceRestart: true, skipConfirm: true });
    }
  };

  dev = createDevInspector({
    root: document.body,
    getController: () => controller,
    getPhone: () => phone,
    getCinema: () => cinema,
    getSegments: id => getDevSegmentsForStage(id),
    getCurrentSegmentIndex: id => devActiveSegByStage[id] ?? 0,
    onSkipSegment: st => skipCurrentSegmentForDev(st),
    onSkipScene: st => skipCurrentSceneForDev(st),
    onJumpSegment: (st, idx) => jumpToChapterSegment(st, idx),
    onStepSegment: (st, delta) => {
      const cur = devActiveSegByStage[st.id] ?? 0;
      jumpToChapterSegment(st, cur + delta);
    },
    onEnterRoom: play => enterCareerRoom(play),
    onEnterTable: (id, opts) => enterStageTable(id, opts),
    onTriggerCutscene: st => {
      const cgId = resolveCutsceneIdForStage(st);
      runCutscene(cgId, {
        stage: st,
        markSeen: false,
        onAfter: () => enterCareerRoom(false),
      });
    },
    onTriggerScreenlife: st => {
      const slId = resolveScreenlifeIdForStage(st) || 'sl_1_1_layoff_car';
      if (!cinema.isRoomOpen() && view !== 'table') enterCareerRoom(false);
      runScreenlife(slId, { markSeen: false });
    },
    onTriggerFaceTime: st => {
      const callSpec = getFaceTimeScript(null, st, controller.career);
      if (!callSpec) { toast('未找到可用 3D 视频来电脚本'); return; }
      screenlife?.stop?.();
      phone?.startIncomingCall?.(callSpec);
    },
    onTriggerSms: st => {
      const script = getStageScript(st.id);
      const ev = (script?.phoneEvents || [])[0];
      if (!ev) { toast('本关暂无预设动态短信'); return; }
      const from = careerCore.normalizeContactName?.(ev.from || ev.contact || '老妈') || ev.from || '老妈';
      phone?.pushDynamicEvent(
        { ...ev, id: `dev-${st.id}-${Date.now()}`, contact: from, from, stageId: st.id },
        { heroTurn: false, trigger: ev.trigger || 'hand_shuffle' },
      );
    },
    onTriggerDialogue: (st, phase) => {
      const script = getStageScript(st.id);
      const list = (script?.inPersonBeats || []).filter(b => b && (b.phase || 'arrival') === phase);
      if (!list.length) { toast(`本关无 ${phase} 现场 3D 对话`); return; }
      cinema.showInPersonDialogue(list, {
        phase,
        stage: st,
        city: st.city,
        sceneId: st.sceneId || script?.sceneId,
        continueLabel: phase === 'arrival' ? (script?.leaveLabel || '入座开牌 →') : '继续 →',
        onChoice: ch => applyInPersonChoiceEffects(ch?.effects, ch),
        onContinue: () => {
          if (phase === 'arrival' && cinema.isRoomOpen()) enterStageTable(st.id);
        },
      });
    },
    onTriggerBustoutTakeover: () => triggerCh12BustoutAndLoan(),
    onTriggerTableMontage: () => triggerCh12TableMontage(),
    onSettleStage: (st, win) => settleStageForDev(st, win),
    onResetCareer: () => {
      firedMidBeats.clear();
      playedExitKeys.clear();
      proactiveShownKeys.clear();
      hideProactiveHandNote();
      lastStageOutcome = null;
      midBeatShowing = false;
      screenlife?.stop?.();
      controller.clearCareerTournament?.();
      Object.assign(controller.career, careerCore.createCareerState());
      controller.save();
      phone?.resetState?.();
      phone?.refresh?.();
      enterCareerRoom(true);
    },
    onSync: () => syncState(),
  });

  controller.on('onAchievementsUnlocked', list => {
    if (!list?.length) return;
    showChipToast(list, { sound, list: controller.getAchievementSummary?.()?.items || null });
    if (view === 'career') renderCareerPage();
  });
  controller.on('onStageArrive', info => {
    if (!info?.resumed) {
      midBeatShowing = false;
      cinema.hideDialogue?.();
    }
    const snap = controller.snapshot?.();
    safeCheckAchievements();
    phone?.flushPendingBanner?.({ heroTurn: !!snap?.heroTurn });
  });
  controller.on('onStreet', () => {
    const snap = controller.snapshot?.();
    phone?.flushPendingBanner?.({ heroTurn: !!snap?.heroTurn });
  });
  controller.on('onShuffle', info => {
    const snap = controller.snapshot?.();
    if (info?.handNo === 1 && (info?.stage?.dealerType || snap?.tournament?.dealerType || (info?.stage?.city === 'online' ? 'none' : 'human')) !== 'none') {
      voiceover.speakDealer?.('shuffle_up', info.game);
    }
    if (info?.stage) {
      emitTableBeat('hand_shuffle', {
        stage: info.stage,
        matchState: info.game,
        handNo: info.handNo,
        heroTurn: !!snap?.heroTurn,
      });
    }
    phone?.flushPendingBanner?.({ heroTurn: !!snap?.heroTurn });
  });
  controller.on('onBlindUp', info => {
    const snap = controller.snapshot?.();
    if (info?.stage) {
      emitTableBeat('blind_up', {
        stage: info.stage,
        matchState: snap?.game,
        handNo: snap?.game?.handNo,
        heroTurn: !!snap?.heroTurn,
      });
    }
    phone?.flushPendingBanner?.({ heroTurn: !!snap?.heroTurn });
  });
  function selectMidBeat(stage, t, midBeats, sessionKey, triggerKind) {
    const unfired = midBeats.filter(b => b && !firedMidBeats.has(`${stage.id}:${sessionKey}:${b.id}`));
    if (!unfired.length) return null;
    if ((stage.id === '4-1' || stage.id === '5-2') && t.huSeries) {
      if (t.huSeries.round >= 2) return unfired.find(b => b.id.includes('mid-2')) || unfired[0];
      if (t.huSeries.round >= 1) return unfired.find(b => b.id.includes('mid-1') || b.id.includes('gauntlet')) || unfired[0];
      return null;
    }
    if (stage.id === '5-4') {
      if (t.handsPlayed >= 5 || (t.remaining ?? 9) <= 2) {
        return unfired.find(b => b.id.includes('mid-2') || b.id.includes('ivey')) || unfired[0];
      }
      if (t.handsPlayed >= 2) {
        return unfired.find(b => b.id.includes('mid-1') || b.id.includes('thin-value')) || unfired[0];
      }
      return null;
    }
    if (triggerKind === 'bubble') {
      return unfired.find(b => b.id.includes('bubble')) || unfired[0];
    }
    if (triggerKind === 'beverly_key') {
      return unfired.find(b => b.id.includes('mid-2')) || unfired[0];
    }
    if (stage.id === '1-1') {
      const hands = t.handsPlayed || 0;
      const b1 = midBeats[0];
      if (hands >= 1 && b1 && !firedMidBeats.has(`${stage.id}:${sessionKey}:${b1.id}`)) return b1;
      const b2 = midBeats[1];
      if (hands >= 3 && b2 && !firedMidBeats.has(`${stage.id}:${sessionKey}:${b2.id}`)) return b2;
      return null;
    }
    if (stage.id === '3-1' || stage.id === '3-2') {
      const idx = Math.min(midBeats.length - 1, Math.max(0, (t.handsPlayed || 1) - 1));
      const candidate = midBeats[idx];
      if (candidate && !firedMidBeats.has(`${stage.id}:${sessionKey}:${candidate.id}`)) return candidate;
      return null;
    }
    const handsPlayed = t.handsPlayed || 0;
    if (midBeats.length === 1) {
      const minH = t.format === 'headsup' || (t.passGoal?.hands && t.passGoal.hands <= 4) ? 1 : 2;
      return handsPlayed >= minH ? unfired[0] : null;
    }
    const alreadyFiredCount = midBeats.length - unfired.length;
    if (alreadyFiredCount === 0 && handsPlayed >= 1) return unfired[0];
    if (alreadyFiredCount >= 1 && (handsPlayed >= 3 || t.remaining <= (t.paidPlaces || 3) + 2)) {
      return unfired[0];
    }
    return null;
  }

  async function maybeTriggerMidBeat(triggerKind, ctx = {}) {
    if (LAN || !controller || midBeatShowing) return false;
    const snap = controller.snapshot?.();
    if (!snap || snap.activeMode !== 'career' || !snap.careerStage || !snap.tournament) return false;
    if (snap.tournament.status !== 'playing') return false;
    if (snap.heroTurn || view !== 'table') return false;
    if (phone?.isOpen()) {
      pendingMidBeatTrigger = { kind: triggerKind, ctx };
      return false;
    }
    if (cinema.isWorldOpen() || cinema.isFinaleOpen() || document.querySelector('dialog[open]')) return false;

    const stage = ctx.stage || snap.careerStage;
    const t = ctx.tournament || snap.tournament;
    const g = ctx.game || snap.game;
    if (!g || g.street !== 'complete') return false;
    if (stage.id === '1-2' && !controller.career?.axes?.ch12BustoutDone) return false;
    const sessionKey = g.sessionKey || 'default';
    const script = getStageScript(stage.id);
    const midBeats = (script?.inPersonBeats || []).filter(b => b && b.phase === 'mid');
    if (!midBeats.length) return false;

    const beat = selectMidBeat(stage, t, midBeats, sessionKey, triggerKind);
    if (!beat) return false;

    midBeatShowing = true;
    const tok = transitionToken;
    try {
      await table.idle();
      const latest = controller.snapshot?.();
      if (phone?.isOpen()) {
        midBeatShowing = false;
        pendingMidBeatTrigger = { kind: triggerKind, ctx };
        return false;
      }
      if (
        tok !== transitionToken
        || !latest
        || latest.activeMode !== 'career'
        || latest.tournament?.status !== 'playing'
        || latest.heroTurn
        || latest.game?.sessionKey !== g.sessionKey
        || view !== 'table'
        || cinema.isWorldOpen()
        || cinema.isFinaleOpen()
        || document.querySelector('dialog[open]')
      ) {
        midBeatShowing = false;
        return false;
      }
      firedMidBeats.add(`${stage.id}:${sessionKey}:${beat.id}`);
      cinema.showInPersonDialogue([beat], {
        phase: 'mid',
        stage,
        city: t.city || stage.city || 'la',
        sceneId: stage.sceneId || script?.sceneId,
        continueLabel: '回到牌桌 →',
        onChoice: ch => applyInPersonChoiceEffects(ch?.effects, ch),
        onDone: () => {
          midBeatShowing = false;
          const post = controller?.snapshot?.();
          if (post && !post.heroTurn) phone?.flushPendingBanner?.({ heroTurn: false });
        },
      });
      return true;
    } catch {
      midBeatShowing = false;
      return false;
    }
  }

  controller.on('onBubbleOrKey', info => {
    const snap = controller.snapshot?.();
    if (info?.stage) {
      emitTableBeat('bubble_key', {
        stage: info.stage,
        matchState: info.game,
        handNo: info.game?.handNo,
        heroTurn: !!snap?.heroTurn,
        kind: info.kind,
      });
      maybeTriggerMidBeat(info.kind || 'bubble_key', info);
    }
    phone?.flushPendingBanner?.({ heroTurn: !!snap?.heroTurn });
  });
  controller.on('onHandComplete', entry => {
    if (controller.career && entry?.game && rememberBroadcastHand(controller.career, entry.game)) {
      controller.save();
    }
    if (controller.session.settings.autoReview !== false) refreshAI().then(c => { if (c.aiAvailable) requestAI(entry); });
    const snap = controller.snapshot?.();
    // Chapter 1-2 Phase 1: After 3 hands (completing all 3 range-tutorial spots) at Uncle Zhou's garage, enter 1v1 Forced Bustout Takeover!
    if (
      snap?.activeMode === 'career'
      && snap?.careerStage?.id === '1-2'
      && !controller.career?.axes?.ch12BustoutDone
      && (snap?.tournament?.handsPlayed || 0) >= 3
      && !activeMontageCtrl
    ) {
      table.idle().then(() => {
        if (!controller.career?.axes?.ch12BustoutDone && !activeMontageCtrl) {
          triggerCh12BustoutAndLoan();
        }
      });
      return;
    }
    if (!cinema.isWorldOpen() && view === 'table') {
      const liveDealer = (snap?.careerStage?.dealerType || snap?.tournament?.dealerType || (snap?.tournament?.city === 'online' ? 'none' : 'human')) !== 'none';
      if (liveDealer && entry?.game?.result?.showdown) voiceover.speakDealer?.('showdown', entry.game);
      dialogue.onHeroBigWin(entry.game);
    }
    if (snap?.tournament?.status === 'playing' && !snap?.heroTurn) {
      maybeTriggerMidBeat('hand_complete', { game: snap.game, stage: snap.careerStage, tournament: snap.tournament });
    }
    phone?.flushPendingBanner?.({ heroTurn: !!snap?.heroTurn });
    phone?.refresh();
  });
  controller.on('onTournamentEvents', (evs, t) => {
    const liveDealer = (t?.dealerType || (t?.city === 'online' ? 'none' : 'human')) !== 'none';
    for (const msg of evs.slice(0, 2)) {
      if (msg.includes('出局') && t?.game) {
        if (liveDealer) voiceover.speakDealer?.('seat_open', t.game);
        const bustedSeat = t.game.players.findIndex((p, i) => i > 0 && p.busted && msg.includes(p.name));
        if (bustedSeat > 0) dialogue.onOpponentBust(t.game, bustedSeat);
      }
      if (!cinema.isWorldOpen()) toast(msg, { tone: 'gold', ms: 3600 });
    }
  });
  controller.on('onStageFinished', summary => {
    if (
      summary?.mode === 'career'
      && summary?.stage?.id === '1-2'
      && !controller.career?.axes?.ch12BustoutDone
      && !activeMontageCtrl
    ) {
      if (controller.career?.retries?.['1-2']) {
        controller.career.retries['1-2'] = Math.max(0, controller.career.retries['1-2'] - 1);
      }
      table.idle().then(() => triggerCh12BustoutAndLoan());
      return;
    }
    const tok = transitionToken;
    const finishedKey = summary?.tournament?.game?.sessionKey || '';
    const outcome = summary?.outcome?.status === 'passed' ? 'win' : 'bust';
    lastStageOutcome = outcome;
    if (summary?.mode === 'career' && summary?.stage) {
      pendingNightReturn = {
        stage: summary.stage,
        outcome,
      };
    }
    phone?.notify();
    table.idle().then(() => {
      clearTimeout(finaleTimer);
      finaleTimer = setTimeout(() => {
        if (tok !== transitionToken || cinema.isWorldOpen() || cinema.isFinaleOpen()) return;
        if (finishedKey && controller.game?.sessionKey && controller.game.sessionKey !== finishedKey) return;
        if (phone?.isOpen?.()) {
          deferredStageFinaleSummary = summary;
          toast('本局已结束，收起手机即可查看战果结算。', { tone: 'gold', ms: 4200 });
          return;
        }
        showCinematicStageFinale(summary);
      }, 850);
    });
  });

  const handleLocalSnapshot = s => {
    if (activeMontageCtrl) return;
    syncVenueAndDealer(s);
    table.update({
      game: s.game,
      thinking: s.thinking,
      heroTurn: s.heroTurn,
      bounties: s.tournament?.bounties,
      seatTitles: seatTitles(s.game),
    });
    routeUI(s);
  };
  syncState = () => {
    const s = controller?.snapshot?.();
    if (s) handleLocalSnapshot(s);
  };

  applySettings();
  controller.on('onSettingsChange', () => applySettings());
  controller.subscribe(handleLocalSnapshot);

  refreshAI().then(c => {
    if (c.lan) fetch('/api/lan/status', { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(s => { $('lanDot').hidden = !s?.open; }).catch(() => {});
  });

  const hpSplash = $('headphoneSplash');
  let hpDismissed = false;
  const dismissHeadphoneSplash = (withSound = false) => {
    if (!hpSplash || hpDismissed) return;
    hpDismissed = true;
    if (withSound) {
      sound.play('button');
      music.setMode('story', { city: 'la' });
    }
    hpSplash.classList.add('is-leaving');
    setTimeout(() => { hpSplash.hidden = true; }, 700);
  };
  if (hpSplash) {
    hpSplash.addEventListener('click', () => dismissHeadphoneSplash(true), { once: true });
    window.addEventListener('keydown', e => {
      if (!hpDismissed && ['Enter', ' ', 'Escape'].includes(e.key)) dismissHeadphoneSplash(true);
    });
    // Dismiss immediately if automated E2E tests programmatically click any underlying navigation control
    document.addEventListener('click', e => {
      if (!hpDismissed && e.target !== hpSplash && !hpSplash.contains(e.target)) dismissHeadphoneSplash(false);
    }, true);
  }

  if (params.get('view') === 'lan') {
    if (hpSplash) { hpDismissed = true; hpSplash.hidden = true; }
    params.delete('view');
    const rest = params.toString();
    history.replaceState(null, '', location.pathname + (rest ? '?' + rest : ''));
    returnContext = { type: 'title' };
    setView('lan');
  } else if (params.get('mode') === 'cash') {
    if (hpSplash) { hpDismissed = true; hpSplash.hidden = true; }
    enterCashTable();
  } else {
    // Launch into the pure black headphone splash -> smooth fade into Ghibli cinematic Title Screen
    openTitleScreen();
    setTimeout(() => dismissHeadphoneSplash(false), 2650);
  }
}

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
  let asking = false;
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
      if (asking) { asking = false; $('confirmDialog').close(); }
      toast('牌桌重新连上了。', { tone: 'gold' });
    },
  });
  if (!controller) return;
  applySettings();
  document.body.classList.remove('clean-topbar', 'mode-cash');
  for (const id of ['topbarBackBtn', 'topbarSubnav', 'ghCashBar', 'squidBtn', 'bossBtn', 'squidHelpBtn', 'careerTab', 'medalBtn', 'sidePhoneBtn', 'sideGuideBtn', 'ghGuideBar', 'ghTierBadge', 'skipTutorialBtn']) {
    const el = $(id);
    if (el) el.hidden = true;
  }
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

function openFreeSetupDialog({ fromTitle = false } = {}) {
  const dlg = $('freeSetupDialog');
  const body = $('freeSetupBody');
  if (!dlg || !body || !controller) return;
  const snap = controller.snapshot();
  let draftVenue = snap.freeVenue?.id || 'commerce_deepstack';
  let draftDiff = snap.cashDifficulty || 'normal';
  let draftSquid = Boolean(snap.squidMode);

  const diffMeta = [
    { id: 'rookie', title: '第 1 档 · 新手休闲', blinds: '10 / 20', desc: '温和尺度与娱乐型习惯，保留鲜明性格，适合熟悉牌感' },
    { id: 'normal', title: '第 2 档 · 标准常客', blinds: '10 / 20', desc: '具备原最高难度级读牌、阻断与位置纪律，紧凶/松凶/粘池性格分明' },
    { id: 'advanced', title: '第 3 档 · 职业高阶', blinds: '50 / 100', desc: '多尺度极化、牌面范围优势推演与动态剥削反制' },
    { id: 'master', title: '第 4 档 · 传奇大师', blinds: '100 / 200', desc: '世界顶流牌风还原，全街 EV 树推演、阻断抓诈与深度针对' },
  ];

  const paint = () => {
    const freeChips = controller.freeBankroll?.() ?? snap.freeBankroll ?? 2000;
    const careerCash = snap.career?.bankroll ?? 0;
    const overCap = freeChips > BOSS_MODE_TARGET;
    const atCap = freeChips === BOSS_MODE_TARGET;
    const bossBlocked = overCap || atCap;
    const bossLabel = overCap
      ? '老板模式不可用（当前 > 20 万）'
      : atCap
        ? '已满 200,000（无需补足）'
        : `开启老板模式 · 补足至 200,000（+${money(BOSS_MODE_TARGET - freeChips)}）`;

    body.innerHTML = `
      <section class="fs-wallet-bar" aria-label="独立货币与老板模式">
        <div class="fs-wallet-main">
          <div class="fs-wallet-item">
            <small>自由模式独立筹码</small>
            <strong class="num">${money(freeChips)}</strong>
          </div>
          <span class="fs-wallet-divider" aria-hidden="true"></span>
          <div class="fs-wallet-item muted">
            <small>生涯主线资金（独立结算 · 互不影响）</small>
            <b class="num">$${money(careerCash)}</b>
          </div>
        </div>
        <button type="button" class="btn ${bossBlocked ? 'secondary' : 'primary'} small fs-boss-btn ${bossBlocked ? 'is-disabled' : ''}" id="fsBossBtn" aria-disabled="${bossBlocked}">
          ${esc(bossLabel)}
        </button>
      </section>

      <section class="fs-section">
        <div class="fs-sec-head">
          <h3>选择赛场（牌桌）</h3>
          <span>共 ${FREE_VENUES.length} 座主题牌桌，实时切换台呢、筹码材质、荷官与城市配乐</span>
        </div>
        <div class="fs-venue-grid" role="radiogroup" aria-label="选择赛场牌桌">
          ${FREE_VENUES.map(v => {
            const on = v.id === draftVenue;
            const dealerLabel = v.dealerType === 'arm' ? '自动机械臂' : v.dealerType === 'none' ? '极速数字桌' : '3D 真人荷官';
            return `<button type="button" class="fs-venue-card ${on ? 'on' : ''}" data-fs-venue="${esc(v.id)}" role="radio" aria-checked="${on}">
              <span class="fvc-top"><i class="fvc-swatch" style="background:${esc(v.swatch)}"></i><small>${esc(v.region)} · ${dealerLabel}</small></span>
              <b>${esc(v.name)}</b>
              <span>${esc(v.sub)}</span>
            </button>`;
          }).join('')}
        </div>
      </section>

      <section class="fs-section">
        <div class="fs-sec-head">
          <h3>对手难度</h3>
          <span>四档对手均保留独立性格，切换难度不会重置你的自由筹码</span>
        </div>
        <div class="fs-diff-grid" role="radiogroup" aria-label="选择对手难度">
          ${diffMeta.map(d => {
            const on = d.id === draftDiff;
            return `<button type="button" class="fs-diff-card ${on ? 'on' : ''}" data-fs-diff="${d.id}" role="radio" aria-checked="${on}">
              <div class="fdc-top"><b>${esc(d.title)}</b><em class="num">盲注 ${d.blinds}</em></div>
              <p>${esc(d.desc)}</p>
            </button>`;
          }).join('')}
        </div>
      </section>

      <section class="fs-section fs-squid-row">
        <div class="fs-squid-copy">
          <h3><i class="ico squid"></i> 无限鱿鱼模式（Squid Multiplier）</h3>
          <p>可在任意赛场与任意难度下自由开启：独赢主池拿鱼，首尾双鱼、阶梯倍乘（最高 ×8），发完或仅剩一人无鱼时全桌结算。</p>
        </div>
        <div class="segmented fs-squid-seg" role="group" aria-label="是否开启鱿鱼模式">
          <button type="button" class="${!draftSquid ? 'on' : ''}" data-fs-squid="off">关闭</button>
          <button type="button" class="${draftSquid ? 'on' : ''}" data-fs-squid="on">开启鱿鱼</button>
        </div>
      </section>
    `;

    body.querySelectorAll('[data-fs-venue]').forEach(btn => {
      btn.onclick = () => {
        sound.play('button');
        draftVenue = btn.dataset.fsVenue;
        paint();
      };
    });
    body.querySelectorAll('[data-fs-diff]').forEach(btn => {
      btn.onclick = () => {
        sound.play('button');
        draftDiff = btn.dataset.fsDiff;
        paint();
      };
    });
    body.querySelectorAll('[data-fs-squid]').forEach(btn => {
      btn.onclick = () => {
        sound.play('button');
        draftSquid = btn.dataset.fsSquid === 'on';
        paint();
      };
    });
    const fsBoss = body.querySelector('#fsBossBtn');
    if (fsBoss) {
      fsBoss.onclick = () => {
        const ok = controller.bossMode?.();
        if (ok) sound.play('collect');
        else sound.play('button');
        paint();
      };
    }
  };

  paint();
  const applyBtn = $('freeSetupApplyBtn');
  if (applyBtn) {
    applyBtn.textContent = fromTitle ? '入座开牌 →' : '应用配置 →';
    applyBtn.onclick = () => {
      sound.play('button');
      dlg.close();
      enterCashTable(draftDiff, { venueId: draftVenue, squidMode: draftSquid });
      const v = getFreeVenue(draftVenue);
      const labelMap = { rookie: '新手休闲', normal: '标准常客', advanced: '职业高阶', master: '传奇大师' };
      toast(`已入座「${v.name}」· ${labelMap[draftDiff] || draftDiff}${draftSquid ? ' · 无限鱿鱼开启' : ''}`);
    };
  }
  if (!dlg.open) dlg.showModal();
}

$('cashVenueBtn')?.addEventListener('click', () => {
  sound.play('button');
  openFreeSetupDialog({ fromTitle: false });
});
document.querySelectorAll('#cashDiffGroup [data-cash-diff]').forEach(btn => {
  btn.addEventListener('click', () => {
    const diff = btn.dataset.cashDiff;
    if (!diff || !controller?.setCashDifficulty) return;
    sound.play('button');
    controller.setCashDifficulty(diff);
    const labelMap = { rookie: '新手休闲 (10/20)', normal: '标准常客 (10/20)', advanced: '职业高阶 (50/100)', master: '传奇大师 (100/200)' };
    toast(`已切换对手难度：${labelMap[diff] || diff}（自由筹码保持不变）`);
  });
});
$('squidBtn').onclick = () => {
  sound.play('button');
  controller.toggleSquid?.();
  const fv = getFreeVenue(controller?.session?.settings?.freeVenue);
  music.setMode(controller?.game?.squidMode ? 'squid' : 'ambient', { city: fv.city || 'la' });
};
$('bossBtn').onclick = () => {
  const ok = controller.bossMode?.();
  if (ok) sound.play('collect');
  else sound.play('button');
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
requestAnimationFrame(() => setTimeout(() => { cast = startCast(); cast?.setVenueLighting?.(activeCity()); }, 60));
window.__riverLab = {
  get controller() { return controller; },
  get cast() { return cast; },
  get dev() { return dev; },
  story,
  careerCore,
  table,
  codex,
  sound,
  music,
  voiceover,
  cinema,
  dialogue,
  get phone() { return phone; },
  get screenlife() { return screenlife; },
  emitTableBeat,
  triggerCh12BustoutAndLoan,
  triggerCh12TableMontage,
  achievements: {
    summary: () => controller?.getAchievementSummary?.(),
    check: ctx => safeCheckAchievements(ctx),
    openInspector: (item, opts = {}) => openChipInspector(item, { sound, list: controller?.getAchievementSummary?.()?.items || null, ...opts }),
    showToast: (list, opts = {}) => showChipToast(list, { sound, ...opts }),
  },
};
