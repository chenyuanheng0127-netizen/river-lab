import {
  DEALER_VO_LINES, resolveChoiceVo, resolveCutsceneVo, resolveFaceTimeVo, resolveInPersonVo,
  resolveTableTalkVo, voiceName, voiceTextKey,
} from '../core/story/voiceover-en.mjs';

const manifestURL = new URL('../assets/voice/manifest.json', import.meta.url);
const levels = { cutscene: 4, facetime: 4, in_person: 3, 'broadcast-critical': 3, broadcast: 2, tabletalk: 1, dealer: 1 };
const clock = () => globalThis.performance?.now?.() ?? Date.now();
const clamp = value => Math.min(1, Math.max(0, Number(value) || 0));
const safely = (fn, ...args) => { try { fn?.(...args); } catch { /* optional UI hook */ } };
let singleton;

export function createVoiceover({ music = null, getSettings = null } = {}) {
  singleton?.dispose();
  const host = globalThis.window || globalThis;
  const doc = globalThis.document;
  const buffers = new Map();
  const listeners = new Set();
  const recentCommentary = new Map();
  const queue = [];
  const lifetime = new AbortController();
  let context, manifest, resuming, active, pendingGestureItem = null, duckTimer, ducked = false, unduckedVolume = 1;
  let enabled = true, muted = false, volume = 1, disposed = false;
  let lastRoutine = -Infinity, lastDealerKey = '', lastDealerAt = -Infinity;

  function allowed() {
    const settings = getSettings?.();
    return !disposed && enabled && !muted && volume > 0 && settings?.voiceover !== false && settings?.sound !== false;
  }
  function getContext() {
    const Context = host.AudioContext || host.webkitAudioContext;
    if (!context && Context && !disposed) {
      try { context = new Context(); } catch { /* headless / unsupported audio */ }
    }
    return context;
  }
  function loadManifest() {
    if (!manifest && !disposed && typeof globalThis.fetch === 'function') {
      manifest = fetch(manifestURL, { signal: lifetime.signal }).then(r => r.ok ? r.json() : null).catch(() => null);
    }
    return manifest;
  }
  function wakeWebKitAudio(ctx) {
    try {
      const silent = ctx.createBuffer(1, 1, 22050);
      const src = ctx.createBufferSource();
      src.buffer = silent;
      src.connect(ctx.destination);
      src.start(0);
    } catch { /* ignore */ }
  }
  function unlock() {
    if (disposed) return Promise.resolve(false);
    const ctx = getContext();
    if (!ctx) return Promise.resolve(false);
    loadManifest();
    if (ctx.state === 'running') {
      if (pendingGestureItem && active === pendingGestureItem) {
        const retry = pendingGestureItem;
        pendingGestureItem = null;
        launch(retry);
      }
      return Promise.resolve(true);
    }
    try {
      wakeWebKitAudio(ctx);
      resuming ??= Promise.resolve(ctx.resume?.())
        .then(() => {
          const ok = ctx.state === 'running';
          if (ok && pendingGestureItem && active === pendingGestureItem) {
            const retry = pendingGestureItem;
            pendingGestureItem = null;
            launch(retry);
          }
          return ok;
        }, () => false)
        .finally(() => { resuming = null; });
      return resuming;
    } catch {
      return Promise.resolve(false);
    }
  }
  function duck(value) {
    clearTimeout(duckTimer);
    if (value === ducked) return;
    ducked = value;
    if (music?.setVoiceDuck) music.setVoiceDuck(value, .38);
    else if (music?.setVolume) {
      if (value) unduckedVolume = clamp(music.getVolume?.() ?? music.volume ?? getSettings?.()?.musicVolume ?? 1);
      music.setVolume(value ? unduckedVolume * .38 : unduckedVolume);
    }
  }
  function notify(value, item) {
    for (const fn of listeners) safely(fn, value, { speaker: item.speaker, category: item.category, text: item.text });
  }
  function started(item) {
    if (active !== item || item.started) return;
    item.started = true;
    duck(true);
    notify(true, item);
    safely(item.onStart);
  }
  function settle(item, played) {
    item.resolve(played);
    safely(item.onEnd, played);
  }
  function release(item, played) {
    if (active !== item) return;
    active = null;
    if (pendingGestureItem === item) pendingGestureItem = null;
    item.controller.abort();
    if (item.audioEl) {
      const a = item.audioEl;
      item.audioEl = null;
      a.onended = null;
      a.onerror = null;
      if (!played) { try { a.pause(); a.removeAttribute('src'); a.load?.(); } catch { /* ignore */ } }
    }
    if (item.source) {
      const source = item.source;
      source.onended = null;
      if (!played) { try { source.stop(); } catch { /* already ended */ } }
      try { source.disconnect(); } catch { /* already disconnected */ }
      try { item.gain?.disconnect(); } catch { /* already disconnected */ }
    }
    if (item.started) {
      clearTimeout(duckTimer);
      duckTimer = setTimeout(() => duck(false), 180);
      notify(false, item);
    }
    settle(item, played);
  }
  const stale = item => item.level === 2 && clock() - item.added > 2500;
  function next() {
    while (!active && queue.length) {
      const item = queue.shift();
      if (!allowed() || stale(item)) settle(item, false);
      else launch(item);
    }
  }
  function finish(item, played) {
    if (active !== item) return;
    release(item, played);
    next();
  }
  async function bufferFor(ctx, file, signal) {
    let buffer = buffers.get(file);
    if (!buffer) {
      const response = await fetch(new URL(file, manifestURL), { signal });
      if (!response.ok) return null;
      const bytes = await response.arrayBuffer();
      if (signal.aborted) return null;
      buffer = await ctx.decodeAudioData(bytes);
      if (signal.aborted) return null;
    }
    buffers.delete(file);
    buffers.set(file, buffer);
    if (buffers.size > 36) buffers.delete(buffers.keys().next().value);
    return buffer;
  }
  async function launch(item) {
    active = item;
    const ctx = getContext();
    loadManifest();
    if (ctx && ctx.state !== 'running') {
      await unlock();
      if (active !== item) return;
    } else if (resuming) {
      await resuming;
      if (active !== item) return;
    }
    const index = await loadManifest();
    if (active !== item) return;
    if (!allowed() || stale(item)) return finish(item, false);
    const id = (item.clipId && index?.clips?.[item.clipId] ? item.clipId : null)
      || index?.byText?.[voiceTextKey(item.speaker, item.text)];
    const descriptor = id ? index?.clips?.[id] : null;
    if (!descriptor?.file) return finish(item, false);

    if (ctx && ctx.state === 'running') {
      try {
        const buffer = await bufferFor(ctx, descriptor.file, item.controller.signal);
        if (active !== item) return;
        if (!allowed() || stale(item)) return finish(item, false);
        if (buffer) {
          const source = item.source = ctx.createBufferSource();
          const gain = item.gain = ctx.createGain();
          gain.gain.value = volume;
          source.buffer = buffer;
          source.connect(gain);
          gain.connect(ctx.destination);
          source.onended = () => finish(item, true);
          source.start();
          started(item);
          return;
        }
      } catch {
        if (active !== item) return;
        if (item.source) {
          item.source.onended = null;
          try { item.source.disconnect(); } catch { /* unavailable output */ }
          try { item.gain?.disconnect(); } catch { /* unavailable output */ }
          item.source = null;
        }
      }
    }

    // Pre-gesture WKWebView / HTMLMediaElement path (plays immediately when mediaTypesRequiringUserActionForPlayback = [])
    if (typeof host.Audio === 'function') {
      try {
        const audio = new host.Audio(new URL(descriptor.file, manifestURL).href);
        audio.volume = volume;
        item.audioEl = audio;
        audio.onended = () => finish(item, true);
        audio.onerror = () => { if (active === item) finish(item, false); };
        await audio.play();
        if (active !== item) { try { audio.pause(); } catch {} return; }
        started(item);
        return;
      } catch {
        item.audioEl = null;
        if (active !== item) return;
        if (item.level >= 3) {
          pendingGestureItem = item;
          return;
        }
      }
    } else if (item.level >= 3) {
      pendingGestureItem = item;
      return;
    }

    // Pure neural audio policy: never fall back to OS robotic speech synthesis.
    if (active === item) finish(item, false);
  }
  function speak({ text, speaker = 'Justin', category = 'tabletalk', priority, clipId, lang, onStart, onEnd } = {}) {
    text = typeof text === 'string' ? text.trim() : '';
    const level = Number.isFinite(priority) ? Math.max(1, Math.min(4, priority)) : levels[category] || 1;
    if ((!text && !clipId) || !allowed() || (level === 1 && (active || queue.length))) {
      safely(onEnd, false);
      return Promise.resolve(false);
    }
    return new Promise(resolve => {
      const item = {
        text, speaker: voiceName(speaker), category, level, clipId, lang, onStart, onEnd, resolve,
        added: clock(), controller: new AbortController(),
      };
      if (queue.length >= 24) {
        if (queue.at(-1).level > level) { settle(item, false); return; }
        settle(queue.pop(), false);
      }
      queue.push(item);
      queue.sort((a, b) => b.level - a.level);
      if (active && level > active.level) release(active, false);
      next();
    });
  }
  function stop(filter = null) {
    const matches = item => !filter || item.category === filter || (filter === 'broadcast' && item.category === 'broadcast-critical');
    const removed = queue.filter(matches);
    for (let i = queue.length - 1; i >= 0; i--) if (matches(queue[i])) queue.splice(i, 1);
    if (active && matches(active)) release(active, false);
    for (const item of removed) settle(item, false);
    if (!active?.started) duck(false);
    next();
  }
  function speakCommentary(detail = {}) {
    const { stageId, eventType, en, voEn, clipId, priority, speaker } = detail;
    const spokenText = voEn || en;
    if ((!spokenText && !clipId) || !allowed()) return Promise.resolve(false);
    const key = JSON.stringify([stageId, eventType, clipId || spokenText]);
    const now = clock();
    for (const [k, time] of recentCommentary) if (now - time >= 250) recentCommentary.delete(k);
    if (recentCommentary.has(key)) return Promise.resolve(false);
    recentCommentary.set(key, now);
    return speak({ text: spokenText, clipId, speaker, category: priority >= 4 ? 'broadcast-critical' : 'broadcast' });
  }
  const onCommentary = event => speakCommentary(event.detail);
  doc?.addEventListener?.('broadcast:commentary', onCommentary);

  function speakDealer(key, game) {
    key = String(key).toLowerCase().replace(/[- ]+/g, '_');
    const text = DEALER_VO_LINES[key];
    if (!text || !allowed() || active || queue.length || game?.dealerType === 'none' || game?.tournament?.dealerType === 'none') return Promise.resolve(false);
    const now = clock();
    const routine = ['call', 'check', 'raise'].includes(key);
    if ((routine && now - lastRoutine < 12000) || (key === lastDealerKey && now - lastDealerAt < 1400)) return Promise.resolve(false);
    lastDealerKey = key;
    lastDealerAt = now;
    if (routine) lastRoutine = now;
    return speak({ text, speaker: 'Dealer', category: 'dealer', clipId: 'dealer_' + key });
  }
  const api = {
    unlock, speak, speakCommentary, speakDealer, stop, stopAll: () => stop(),
    setEnabled(value) { enabled = Boolean(value); if (!enabled) stop(); },
    setMuted(value) { muted = Boolean(value); if (muted) stop(); },
    setVolume(value) {
      volume = clamp(value);
      if (!volume) stop();
      else if (active?.gain && context) active.gain.gain.setTargetAtTime(volume, context.currentTime, .03);
    },
    speakCutsceneBeat(beat, shot) {
      stop('cutscene');
      return speak({ text: resolveCutsceneVo(beat, shot), speaker: beat.speaker || beat.speakerId, category: 'cutscene' });
    },
    speakInPersonBeat(beat, stageId) {
      stop('in_person');
      return speak({ text: resolveInPersonVo(beat, stageId), speaker: beat.speaker || beat.speakerId, category: 'in_person' });
    },
    speakInPersonChoice(beat, choice, stageId, choiceIdx) {
      const pair = resolveChoiceVo(beat, choice, choiceIdx);
      const category = beat.id ? 'in_person' : 'cutscene';
      stop(category);
      const hero = speak({ text: pair.reply, speaker: 'Justin', category });
      const other = speak({ text: pair.speakerReply, speaker: pair.speaker, category });
      return Promise.all([hero, other]).then(results => results.some(Boolean));
    },
    speakFaceTimeLine(line) {
      const speaker = /^(?:老爸|老陈头)[：:]/.test(line.text || '') ? 'Dad' : line.speaker;
      return speak({ ...line, speaker, text: resolveFaceTimeVo({ ...line, speaker }), category: 'facetime' });
    },
    speakTableTalk({ speaker, text, en, spot, seat, category = 'tabletalk' } = {}) {
      const who = seat === 'coach' ? 'Danny' : speaker;
      return speak({ text: en || resolveTableTalkVo(who, text, spot), speaker: who, category });
    },
    isSpeaking: (category, speaker) => Boolean(active?.started && (!category || active.category === category)
      && (!speaker || active.speaker === voiceName(speaker))),
    onSpeakingChange(fn) {
      if (typeof fn === 'function' && !disposed) listeners.add(fn);
      return () => listeners.delete(fn);
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      doc?.removeEventListener?.('broadcast:commentary', onCommentary);
      lifetime.abort();
      stop();
      listeners.clear();
      recentCommentary.clear();
      buffers.clear();
      if (context) Promise.resolve(context.close?.()).catch(() => {});
      if (globalThis.riverLabVoiceover === api) delete globalThis.riverLabVoiceover;
    },
  };
  singleton = globalThis.riverLabVoiceover = api;
  return api;
}
