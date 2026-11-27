// Single-player controller: owns the saved session, runs the bots with human pacing,
// and tells the views what changed. The game itself lives in core/ and is UI-agnostic.

import { createGame, migrateGame, startHand, act, legalActions, botAction, resolveRunTwice, runTwiceConsent, KPC_UNLOCK_STACK, KPC_DEFAULT_STACK, heroTotalChips } from '../core/table.mjs';
import { resolveStyle } from '../core/personalities.mjs';
import { thinkingPlan, createDecisionClock, humanTempo } from '../core/sizing.mjs';
import { sleep } from './format.mjs';

const STORE = 'river-lab-v3';
const LEGACY_STORE = 'river-lab-v2';
const MAX_HANDS = 60;

export const DEFAULT_SETTINGS = { sound: true, volume: 0.7, speed: 'normal', animations: true, fourColor: false, rail: true, autoReview: true, autoNext: false, kpcBuyIn: KPC_DEFAULT_STACK, rangeEquity: false };
const SPEED = { normal: 1, fast: 0.32, turbo: 0.1 };

function freshSession() {
  return { version: 3, id: Date.now().toString(36), game: createGame(), hands: [], stats: { hands: 0, net: 0, bbWon: 0, answered: 0, correct: 0 }, answered: {}, settings: { ...DEFAULT_SETTINGS }, squidMode: false, humanize: true };
}

function loadSession(storage) {
  let s = null;
  try { s = JSON.parse(storage.getItem(STORE)); } catch { s = null; }
  if (!s?.game?.players) {
    // Carry progress over from the previous version (left untouched as a backup).
    let old = null;
    try { old = JSON.parse(storage.getItem(LEGACY_STORE)); } catch { old = null; }
    if (old?.game?.players) {
      s = {
        version: 3, id: old.id || Date.now().toString(36), game: old.game, hands: Array.isArray(old.hands) ? old.hands : [],
        stats: { hands: old.stats?.hands || 0, net: old.stats?.net || 0, bbWon: 0, answered: old.stats?.answered || 0, correct: old.stats?.correct || 0 },
        answered: old.answered || {}, settings: { ...DEFAULT_SETTINGS, speed: old.fastMode ? 'fast' : 'normal' },
        squidMode: !!old.squidMode, humanize: old.humanize !== false, lessonSeen: old.lessonSeen, migratedFrom: 'v36',
      };
    }
  }
  if (!s?.game?.players) s = freshSession();
  s.settings = { ...DEFAULT_SETTINGS, ...(s.settings || {}) };
  s.stats = { hands: 0, net: 0, bbWon: 0, answered: 0, correct: 0, ...(s.stats || {}) };
  for (const h of s.hands) if (h.ai?.status === 'pending') h.ai = { status: 'idle' };
  migrateGame(s.game);
  return s;
}

export function createLocalController({ storage = globalThis.localStorage, view, onToast } = {}) {
  let session = loadSession(storage);
  const listeners = new Set();
  let thinking = null, botToken = 0, running = false, clock = null, clockKey = '';
  const g = () => session.game;

  function attach() {
    const game = g();
    game.sessionKey = session.id;
    game.squidMode = !!session.squidMode;
    game.kpcTable = !!session.squidMode;
    game.humanize = session.humanize !== false;
    game.kpcBuyIn = session.settings.kpcBuyIn || KPC_DEFAULT_STACK;
    game.onRunTwice = gg => gg.players[0].folded ? 'once' : 'ask';
  }
  attach();

  /** startHand may end squid mode (bust at KPC, not enough chips): mirror it into the session. */
  function syncSquid() {
    if (session.squidMode && !g().squidMode) {
      session.squidMode = false;
      onToast?.('已离开 KPC 无限鱿鱼专场，本轮鱿鱼作废。');
    }
  }

  function save() {
    try { storage.setItem(STORE, JSON.stringify(session)); }
    catch { onToast?.('浏览器存储空间不足，较早的牌谱可能无法保存。'); session.hands = session.hands.slice(0, 20); try { storage.setItem(STORE, JSON.stringify(session)); } catch { /* ignore */ } }
  }

  function snapshot() {
    const game = g();
    return { mode: 'local', game, heroSeat: 0, thinking, session, heroTurn: game.actor === 0 && !['complete', 'runout'].includes(game.street), canNext: game.street === 'complete' || game.handNo === 0, isHost: true };
  }
  function emit() { const s = snapshot(); for (const fn of listeners) fn(s); }

  // ------------------------------------------------------------ decision clock (hero thinking time, only while visible)
  function syncClock() {
    const game = g();
    const key = game.actor === 0 && game.street !== 'complete' ? `${session.id}-${game.handNo}-${game.history.length}` : '';
    if (key !== clockKey) { clockKey = key; clock = key ? createDecisionClock() : null; }
    const visible = typeof document === 'undefined' || (document.visibilityState === 'visible' && document.hasFocus());
    clock?.setActive(visible, performance.now());
  }
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', syncClock);
    window.addEventListener('focus', syncClock); window.addEventListener('blur', syncClock);
  }

  // ------------------------------------------------------------ bots
  async function runBots() {
    if (running) return;
    running = true;
    const token = ++botToken;
    try {
      for (let guard = 0; guard < 200; guard++) {
        const game = g();
        if (token !== botToken || game.street === 'complete' || game.street === 'runout' || game.actor <= 0) break;
        await view?.idle();
        if (token !== botToken || game.actor <= 0 || ['complete', 'runout'].includes(game.street)) break;
        const seat = game.actor, handNo = game.handNo, len = game.history.length;
        const legal = legalActions(game);
        // Decide first (the state cannot change during our own turn), then take as long as a person would.
        let action;
        try { action = botAction(game); } catch (e) { console.error(e); action = { type: legal.canCheck ? 'check' : 'fold' }; }
        const plan = thinkingPlan(game, legal);
        const style = resolveStyle(game.players[seat].profile);
        let delay = plan.delayMs * (style.tempo || 1) * humanTempo(game, legal, action);
        if (session.humanize !== false) {
          const r = Math.random();
          if (r < 0.14 && legal.toCall > game.bigBlind * 4 && action.type !== 'fold') { delay *= 1.8; plan.stages.push({ atMs: delay * 0.55, label: '长考' }); }
          else if (r < 0.3) delay *= 0.7;
          else delay *= 0.85 + Math.random() * 0.35;
        }
        const factor = SPEED[session.settings.speed] ?? 1;
        thinking = { seat, label: plan.stages[0].label, startedAt: Date.now() };
        emit();
        const started = performance.now();
        while (performance.now() - started < delay * factor) {
          if (token !== botToken) return;
          const elapsed = (performance.now() - started) / factor;
          const stage = plan.stages.filter(s => s.atMs <= elapsed).at(-1);
          if (stage && stage.label !== thinking.label) { thinking = { ...thinking, label: stage.label }; emit(); }
          await sleep(90);
        }
        if (token !== botToken || g() !== game || game.actor !== seat || game.handNo !== handNo || game.history.length !== len) continue;
        thinking = null;
        try { act(game, action.type, action.amount); }
        catch (e) { console.error('bot action rejected', action, e); act(game, legal.canCheck ? 'check' : 'fold'); }
        save(); emit();
      }
    } finally {
      if (token === botToken) running = false;
      thinking = null;
    }
    const game = g();
    if (game.street === 'complete' && game.handNo) await completeHand();
    emit();
  }

  async function completeHand() {
    const game = g();
    const key = `${session.id}-${game.handNo}`;
    if (session.hands.some(h => h.key === key)) return;
    // Hand snapshots keep what review and replay need; the deck, other tables and running stats stay out.
    const snapshot = JSON.parse(JSON.stringify(game));
    delete snapshot.deck; delete snapshot.tableStates; delete snapshot.stats;
    const entry = { key, game: snapshot, ai: { status: 'idle' }, at: Date.now() };
    session.hands.unshift(entry);
    session.hands = session.hands.slice(0, MAX_HANDS);
    session.stats.hands++;
    session.stats.net += game.result.heroNet;
    session.stats.bbWon += game.result.heroNet / game.bigBlind;
    save();
    hooks.onHandComplete?.(entry);
  }

  const hooks = {};

  // ------------------------------------------------------------ public API
  const api = {
    get session() { return session; },
    get game() { return g(); },
    subscribe(fn) { listeners.add(fn); fn(snapshot()); return () => listeners.delete(fn); },
    snapshot,
    on(name, fn) { hooks[name] = fn; },
    save,
    start() {
      attach();
      const game = g();
      if (!game.handNo) { startHand(game); save(); }
      emit();
      if (game.street === 'complete' && game.handNo) completeHand().then(emit);
      else runBots();
    },
    act(type, amount) {
      const game = g();
      if (game.actor !== 0 || ['complete', 'runout'].includes(game.street)) return false;
      syncClock();
      const decisionMs = clock ? Math.round(clock.elapsed(performance.now())) : undefined;
      act(game, type, amount, { decisionMs });
      save(); emit();
      runBots();
      return true;
    },
    next() {
      const game = g();
      if (game.handNo && game.street !== 'complete') return false;
      botToken++; running = false;
      attach();
      startHand(game);
      syncSquid();
      save(); emit();
      if (game.notice) onToast?.(game.notice);
      if (game.squidMode && game.squidLabel) onToast?.(game.squidLabel);
      runBots();
      return true;
    },
    runoutConsent() { return runTwiceConsent(g()); },
    runout(twice) {
      const game = g();
      if (game.street !== 'runout') return;
      const consent = runTwiceConsent(game);
      resolveRunTwice(game, twice && consent.agree);
      save(); emit();
      if (twice && !consent.agree) onToast?.(`${consent.refusers.join('、')} 只同意发一次。`);
      runBots();
    },
    setSetting(key, value) { session.settings[key] = value; save(); emit(); },
    heroTotal() { return heroTotalChips(g()); },
    // Same rule as the table itself: 10,000 chips, or already sitting at the KPC table.
    squidUnlocked() { const game = g(); return heroTotalChips(game) >= KPC_UNLOCK_STACK || game.tableLevel === 'kpc-squid'; },
    toggleSquid() {
      if (!session.squidMode && !api.squidUnlocked()) { onToast?.(`普通桌攒够 ${KPC_UNLOCK_STACK.toLocaleString()} 筹码解锁无限鱿鱼专场（当前 ${heroTotalChips(g()).toLocaleString()}）。也可以用「老板模式」直接进场。`); return; }
      session.squidMode = !session.squidMode;
      abortHandForSwitch();
      attach(); startHand(g());
      if (session.squidMode && !g().squidMode) session.squidMode = false;
      save(); emit(); runBots();
      onToast?.(g().squidMode ? `已进入 KPC 无限鱿鱼专场：100/200 + straddle 400，对手带入 ${(session.settings.kpcBuyIn || KPC_DEFAULT_STACK).toLocaleString('en-US')}，单条鱿鱼 5,000。` : '已退出无限鱿鱼专场。');
    },
    bossMode() {
      abortHandForSwitch();
      const bring = Math.max(100000, session.settings.kpcBuyIn || KPC_DEFAULT_STACK);
      g().players[0].stack = Math.max(g().players[0].stack, bring);
      session.squidMode = true;
      attach(); startHand(g()); save(); emit(); runBots();
      onToast?.(`老板模式：带入 ${bring.toLocaleString('en-US')}，与对手同样深度，直接进入 KPC 无限鱿鱼专场。`);
    },
    reset() {
      botToken++; running = false;
      const settings = session.settings;
      session = freshSession(); session.settings = settings;
      attach(); startHand(g()); save(); emit(); runBots();
    },
    markAnswered(id, correct, value) {
      if (session.answered[id]) return;
      session.answered[id] = { correct, value };
      session.stats.answered++; if (correct) session.stats.correct++;
      save(); emit();
    },
    lessonSeen(key) { if (key === undefined) return session.lessonSeen; session.lessonSeen = key; save(); },
    stop() { botToken++; running = false; thinking = null; },
  };

  // Switching tables mid-hand returns every chip to its owner and replays nothing.
  function abortHandForSwitch() {
    botToken++; running = false; thinking = null;
    const game = g();
    if (game.handNo > 0 && game.street !== 'complete') {
      for (const p of game.players) { p.stack += p.total || 0; p.bet = 0; p.total = 0; p.folded = false; p.allIn = false; p.lastAction = ''; }
      game.pot = 0; game.currentBet = 0; game.street = 'complete'; game.actor = -1; game.pending = []; game.result = null;
      game.handNo = Math.max(0, game.handNo - 1);
    }
  }

  return api;
}
