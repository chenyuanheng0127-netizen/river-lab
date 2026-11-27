// LAN client controller: receives per-seat state over SSE, sends actions over POST.
// Exposes the same surface as the local controller so every view works unchanged.
import { DEFAULT_SETTINGS } from './local.mjs';

const TOKEN_KEY = 'river-lab-lan-token';
const PREFS_KEY = 'river-lab-lan-session';
const LOST_AFTER = 4; // failed reconnects in a row (about 5 s when the table is gone) before the player is told

// home: this machine's own River Lab, when the player walked over from there; leaving the table leads back to its lobby.
// onLost: the table has been out of reach for a while (called once per outage; reconnecting goes on regardless).
// onBack: it answers again after such an outage.
export function createRemoteController({ view, onToast, home = '', onLost, onBack } = {}) {
  const door = home ? home + '/?view=lan' : '/join';
  let token = location.hash.slice(1);
  if (token) { localStorage.setItem(TOKEN_KEY, token); history.replaceState(null, '', location.pathname + location.search); }
  else token = localStorage.getItem(TOKEN_KEY) || '';
  if (!token) { location.replace('/join'); return null; }

  let local;
  try { local = JSON.parse(localStorage.getItem(PREFS_KEY)); } catch { local = null; }
  if (!local || typeof local !== 'object') local = {};
  local = { hands: [], stats: { hands: 0, net: 0, bbWon: 0, answered: 0, correct: 0 }, answered: {}, ...local, settings: { ...DEFAULT_SETTINGS, ...(local.settings || {}) } };

  const listeners = new Set();
  let state = null, source = null, lastRevision = -1, backoff = 1000, misses = 0;
  const empty = { multiplayer: true, handNo: 0, street: 'complete', board: [], pot: 0, players: Array.from({ length: 8 }, () => ({ name: '…', stack: 0, hole: [], folded: false, allIn: false, bet: 0, total: 0 })), history: [], button: 0, bigBlind: 20, smallBlind: 10, actor: -1, stats: [] };

  const save = () => { try { localStorage.setItem(PREFS_KEY, JSON.stringify({ ...local, hands: local.hands.slice(0, 40) })); } catch { /* ignore */ } };

  function snapshot() {
    const game = state?.game || empty;
    return {
      mode: 'lan', game, heroSeat: 0, session: local,
      heroTurn: !!state && !state.pendingJoin && game.actor === 0 && !['complete', 'runout'].includes(game.street) && game.handNo > 0,
      isHost: !!state?.host, canNext: !!state?.canNext, timer: state?.timer || null, thinking: state?.thinking || null,
      humans: state?.humans, connected: state?.connected, members: state?.members || [], settings: state?.settings, chat: state?.chat || [],
      roomId: state?.roomId, code: state?.code, urls: state?.urls, public: state?.public, pendingJoin: !!state?.pendingJoin,
      lobbyTitle: state ? (state.host ? '房间已就绪' : '已加入房间') : '连接房间中…',
      lobbyDetail: state ? `房间码 ${state.roomId} · ${state.members.filter(m => m.active).length} 位玩家入座，其余座位由电脑补齐` : '',
      lobbyMessage: state?.host ? '朋友入座后，点「开始发牌」' : '等待房主开始',
    };
  }
  const emit = () => { const s = snapshot(); for (const fn of listeners) fn(s); };

  function recordHand() {
    const g = state.game;
    // only hands this player actually sat in (before seating, a bot played the seat)
    if (g.street !== 'complete' || !g.result || !g.handNo || !g.players[0]?.human) return;
    const key = `lan-${state.roomId}-${g.handNo}`;
    if (local.hands.some(h => h.key === key)) return;
    local.hands.unshift({ key, game: JSON.parse(JSON.stringify(g)), ai: { status: 'idle' }, at: Date.now() });
    local.hands = local.hands.slice(0, 40);
    local.stats.hands++; local.stats.net += g.result.heroNet; local.stats.bbWon += g.result.heroNet / g.bigBlind;
    save();
  }

  function connect() {
    source?.close();
    source = new EventSource(`/api/room/stream?token=${encodeURIComponent(token)}`);
    source.addEventListener('state', e => {
      backoff = 1000;
      if (misses >= LOST_AFTER) onBack?.();
      misses = 0;
      const next = JSON.parse(e.data);
      if (next.revision === lastRevision) return;
      const chatBefore = state?.chat?.length || 0;
      lastRevision = next.revision; state = next;
      if (state.chat.length > chatBefore && chatBefore) { const last = state.chat.at(-1); if (!last.system) onToast?.(`${last.name}：${last.text}`); }
      recordHand();
      emit();
    });
    source.onerror = async () => {
      source.close();
      let reached = false;
      // 401 means the token is gone (room closed or kicked)
      try { const r = await fetch(`/api/room/stream?token=${encodeURIComponent(token)}`, { method: 'GET', headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(1500) }); reached = true; if (r.status === 401) { localStorage.removeItem(TOKEN_KEY); onToast?.('房间已关闭或你已离开房间。'); setTimeout(() => location.replace(door), 1500); return; } r.body?.cancel(); } catch { /* offline */ }
      if (reached) misses = 0; else if (++misses === LOST_AFTER) onLost?.();
      setTimeout(connect, backoff); backoff = Math.min(8000, backoff * 1.6);
    };
  }

  async function post(path, body = {}) {
    try {
      const r = await fetch('/api/room/' + path, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token }, body: JSON.stringify(body) });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) { onToast?.(data.error || '操作没有成功'); return false; }
      return data;
    } catch { onToast?.('连接不到房间，正在重连…'); return false; }
  }

  return {
    get session() { return local; },
    get game() { return state?.game || empty; },
    subscribe(fn) { listeners.add(fn); fn(snapshot()); return () => listeners.delete(fn); },
    snapshot, save,
    on() {},
    start() { connect(); emit(); },
    act(type, amount) { if (!snapshot().heroTurn) return false; post('action', { type, amount, revision: state.gameRevision }); return true; },
    next() { if (state?.host) post('next'); else onToast?.('等待房主开始下一手'); },
    chat(text) { return post('chat', { text }); },
    settings(values) { return post('settings', values); },
    kick(seat) { return post('kick', { seat }); },
    leave() { return post('leave').then(ok => { if (ok) { localStorage.removeItem(TOKEN_KEY); location.replace(door); } }); },
    setSetting(key, value) { local.settings[key] = value; save(); emit(); },
    markAnswered(id, correct, value) { if (local.answered[id]) return; local.answered[id] = { correct, value }; local.stats.answered++; if (correct) local.stats.correct++; save(); emit(); },
    lessonSeen(key) { if (key === undefined) return local.lessonSeen; local.lessonSeen = key; save(); },
    squidUnlocked: () => false,
    heroTotal: () => state?.game?.players?.[0]?.stack || 0,
    runoutConsent: () => ({ agree: true, refusers: [] }),
    runout() {},
    reset() { local.hands = []; local.stats = { hands: 0, net: 0, bbWon: 0, answered: 0, correct: 0 }; save(); emit(); },
    stop() { source?.close(); },
    view,
  };
}
