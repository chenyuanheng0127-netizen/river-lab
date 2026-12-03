// Intimate Cinema & Late-Night Noir Score Engine for River Lab.
// Warm felted upright piano, silky lounge Rhodes, acoustic nylon harp, soft chamber pad,
// and deep heartbeat pulse — zero noise hiss, zero harsh sawtooth buzz, and generation-isolated
// voice buses so switching scenes/modes NEVER overlaps old notes over the new cue.

const NOTE_HZ = midi => 440 * Math.pow(2, (midi - 69) / 12);

// Spacious, consonant minor-9th / Dorian / Lydian-noir open voicings per city.
// Each chord is voiced wide [bassRoot, fifth/seventh, ninth/tenth, upperColor] so notes never clash.
export const CITY_SCALES = {
  la: {
    root: 50, bpm: 66, voice: 'piano',
    chords: [[50, 57, 64, 65], [46, 53, 60, 65], [48, 55, 62, 64], [45, 52, 60, 64]],
    motif: [69, null, 65, 64, null, 62, 64, null, 60, null, 57, 62, null, null, 64, null],
  },
  online: {
    root: 54, bpm: 78, voice: 'nylon',
    chords: [[54, 61, 68, 69], [50, 57, 64, 69], [52, 59, 66, 71], [49, 56, 64, 68]],
    motif: [73, null, 69, 68, null, 66, null, 68, 69, null, 64, null, 66, null, null, null],
  },
  vegas: {
    root: 55, bpm: 64, voice: 'rhodes',
    chords: [[55, 62, 69, 70], [51, 58, 65, 70], [53, 60, 67, 69], [50, 57, 65, 69]],
    motif: [74, null, 70, 69, null, 67, null, 69, 70, null, 65, null, 67, null, null, null],
  },
  beverly: {
    root: 48, bpm: 58, voice: 'piano',
    chords: [[48, 55, 63, 67], [44, 51, 60, 63], [46, 53, 60, 65], [43, 50, 58, 62]],
    motif: [67, null, null, 63, 62, null, 60, null, 63, null, null, 58, 60, null, null, null],
  },
  motel: {
    root: 45, bpm: 54, voice: 'piano',
    chords: [[45, 52, 59, 64], [41, 48, 57, 60], [43, 50, 59, 62], [40, 47, 55, 59]],
    motif: [64, null, null, 59, null, 57, null, null, 60, null, 59, null, 57, null, null, null],
  },
  taipei: {
    root: 52, bpm: 70, voice: 'rhodes',
    chords: [[52, 59, 66, 67], [48, 55, 64, 67], [50, 57, 64, 69], [47, 54, 62, 66]],
    motif: [66, null, 69, 71, null, 69, 66, null, 64, null, 66, 67, null, null, null, null],
  },
  europe: {
    root: 52, bpm: 76, voice: 'nylon',
    chords: [[52, 59, 64, 71], [53, 60, 67, 72], [50, 57, 64, 69], [47, 54, 62, 66]],
    motif: [71, null, 69, 67, null, 64, null, 67, 69, null, 66, null, 64, null, null, null],
  },
  macau: {
    root: 50, bpm: 74, voice: 'strings',
    chords: [[50, 57, 64, 69], [46, 53, 60, 65], [43, 50, 58, 62], [45, 52, 60, 64]],
    motif: [74, null, 72, 69, null, 65, null, 67, 69, null, 64, null, 65, null, null, null],
  },
  jeju: {
    root: 47, bpm: 80, voice: 'strings',
    chords: [[47, 54, 61, 66], [43, 50, 59, 62], [45, 52, 59, 64], [42, 49, 57, 61]],
    motif: [71, null, 73, 74, null, 71, 69, null, 66, null, 69, 71, null, null, null, null],
  },
};

const STUDIO_BGM_FILES = {
  bgm_101_red_light: new URL('../assets/bgm/bgm_101_red_light.m4a', import.meta.url).href,
  bgm_102_i5_south: new URL('../assets/bgm/bgm_102_i5_south.m4a', import.meta.url).href,
  bgm_103_sixty_days: new URL('../assets/bgm/bgm_103_sixty_days.m4a', import.meta.url).href,
  bgm_105_doomscroll: new URL('../assets/bgm/bgm_105_doomscroll.m4a', import.meta.url).href,
  bgm_106_garage_felt: new URL('../assets/bgm/bgm_106_garage_felt.m4a', import.meta.url).href,
  bgm_121_valley_sun: new URL('../assets/bgm/bgm_121_valley_sun.m4a', import.meta.url).href,
  bgm_122_commerce_pulse: new URL('../assets/bgm/bgm_122_commerce_pulse.m4a', import.meta.url).href,
  bgm_123_commerce_montage: new URL('../assets/bgm/bgm_123_commerce_montage.m4a', import.meta.url).href,
  bgm_123_rooftop_ledger: new URL('../assets/bgm/bgm_123_rooftop_ledger.m4a', import.meta.url).href,
  bgm_ig_rooftop_bar: new URL('../assets/bgm/bgm_ig_rooftop_bar.m4a', import.meta.url).href,
};

function resolveStudioTrackSpec(mode, directorCue, stemStage, city, intensity) {
  if (mode === 'director') {
    switch (directorCue) {
      case 'bgm_101_red_light':
        return { id: 'bgm_101_red_light', gain: 0.64, cutoff: 4400 };
      case 'bgm_102_i5_south':
        return { id: 'bgm_102_i5_south', gain: 0.68, cutoff: 4800 };
      case 'bgm_102_i5_south_swell':
        return { id: 'bgm_102_i5_south', gain: 0.88, cutoff: 8600 };
      case 'bgm_103_sixty_days': {
        const gains = [0.68, 0.56, 0.42, 0.24];
        const cuts = [5400, 2600, 1300, 680];
        const st = Math.min(3, Math.max(0, stemStage));
        return { id: 'bgm_103_sixty_days', gain: gains[st], cutoff: cuts[st], allowMetronomeOverlay: st >= 2 };
      }
      case 'bgm_104_old_sofa':
        return stemStage >= 1
          ? { id: 'bgm_105_doomscroll', gain: 0.40, cutoff: 1050 }
          : { id: 'bgm_105_doomscroll', gain: 0.54, cutoff: 1950 };
      case 'bgm_105_doomscroll':
        return { id: 'bgm_105_doomscroll', gain: 0.68, cutoff: 6200 };
      case 'bgm_106_garage_felt':
        return { id: 'bgm_106_garage_felt', gain: 0.72, cutoff: 6800 };
      case 'bgm_121_valley_sun':
        if (stemStage >= 2) return { id: 'bgm_121_valley_sun', gain: 0.38, cutoff: 1450 };
        if (stemStage === 1) return { id: 'bgm_121_valley_sun', gain: 0.76, cutoff: 7600 };
        return { id: 'bgm_121_valley_sun', gain: 0.68, cutoff: 6400 };
      case 'bgm_122_commerce_pulse':
        return { id: 'bgm_122_commerce_pulse', gain: 0.72, cutoff: 5800 };
      case 'bgm_122_commerce_pulse_swell':
        return { id: 'bgm_122_commerce_pulse', gain: 0.90, cutoff: 8800 };
      case 'bgm_123_commerce_montage':
        if (stemStage >= 3) return { id: 'bgm_123_rooftop_ledger', gain: 0.68, cutoff: 5600 };
        if (stemStage === 2) return { id: 'bgm_123_commerce_montage', gain: 0.90, cutoff: 8800 };
        if (stemStage === 1) return { id: 'bgm_123_commerce_montage', gain: 0.78, cutoff: 6800 };
        return { id: 'bgm_123_commerce_montage', gain: 0.66, cutoff: 4400 };
      case 'bgm_123_rooftop_ledger':
        return stemStage >= 1
          ? { id: 'bgm_123_rooftop_ledger', gain: 0.52, cutoff: 1900 }
          : { id: 'bgm_123_rooftop_ledger', gain: 0.70, cutoff: 6200 };
      case 'bgm_ig_rooftop_bar':
        return { id: 'bgm_ig_rooftop_bar', gain: 0.68, cutoff: 7800 };
      default:
        return null;
    }
  }
  if (city === 'la') {
    const boost = 0.9 + (Number(intensity) || 0.5) * 0.2;
    if (mode === 'ambient') return { id: 'bgm_106_garage_felt', gain: 0.56 * boost, cutoff: 5200 };
    if (mode === 'story') return { id: 'bgm_105_doomscroll', gain: 0.58 * boost, cutoff: 5600 };
    if (mode === 'bubble') {
      return { id: 'bgm_122_commerce_pulse', gain: 0.65 * boost, cutoff: 4600, allowHeartbeatOverlay: 'slow' };
    }
    if (mode === 'headsup') {
      return { id: 'bgm_123_commerce_montage', gain: 0.78 * boost, cutoff: 7800, allowHeartbeatOverlay: 'duel' };
    }
    if (mode === 'climax' || mode === 'squid') {
      return { id: 'bgm_122_commerce_pulse', gain: 0.84 * boost, cutoff: 8600, allowHeartbeatOverlay: true };
    }
  }
  return null;
}

export function createMusicEngine({ volume = 0.46, muted = false } = {}) {
  let ctx = null, master = null, musicBus = null, reverb = null, reverbIrBuffer = null, noiseBuf = null;
  let activeLayer = null; // { bus: GainNode, revSend: GainNode, gen: number }
  let cueGen = 0;
  let vol = Math.max(0, Math.min(1, volume)), mute = !!muted;
  let duckFactor = 1;
  let mode = 'off'; // off | story | ambient | bubble | climax | squid | director
  let directorCue = '';
  let stemStage = 0;
  let city = 'la';
  let intensity = 0.5;
  let timer = 0, stepCount = 0, barCount = 0, silenceUntil = 0;
  let bgPaused = false, nextTickTime = 0;
  const studioBuffers = new Map();
  const studioLoading = new Map();
  const studioFailed = new Set();

  function canStreamStudioAudio() {
    return Boolean(
      ctx &&
      typeof ctx.decodeAudioData === 'function' &&
      typeof globalThis.fetch === 'function' &&
      /^https?:|^file:/i.test(String(globalThis.location?.href || ''))
    );
  }

  function loadStudioBuffer(trackId) {
    if (!trackId || !STUDIO_BGM_FILES[trackId] || studioFailed.has(trackId) || !canStreamStudioAudio()) {
      return Promise.resolve(null);
    }
    if (studioBuffers.has(trackId)) return Promise.resolve(studioBuffers.get(trackId));
    if (studioLoading.has(trackId)) return studioLoading.get(trackId);
    const p = globalThis.fetch(STUDIO_BGM_FILES[trackId])
      .then(r => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then(ab => ctx.decodeAudioData(ab.slice(0)))
      .then(buf => {
        studioBuffers.set(trackId, buf);
        studioLoading.delete(trackId);
        return buf;
      })
      .catch(() => {
        studioFailed.add(trackId);
        studioLoading.delete(trackId);
        return null;
      });
    studioLoading.set(trackId, p);
    return p;
  }

  function preloadChapterStudioPack() {
    if (!canStreamStudioAudio()) return;
    for (const id of Object.keys(STUDIO_BGM_FILES)) {
      loadStudioBuffer(id);
    }
  }

  function safeDisc(...nodes) {
    for (const n of nodes) {
      try { n?.disconnect?.(); } catch { /* ignore */ }
    }
  }

  function stopLayerStudio(layer) {
    if (!layer?.studioSource) return;
    const src = layer.studioSource;
    layer.studioSource = null;
    try { src.onended = null; src.stop(); } catch { /* ignore */ }
    safeDisc(src, layer.studioFilter, layer.studioGain);
    layer.studioFilter = null;
    layer.studioGain = null;
  }

  function syncStudioSculpt(layer, spec, smoothSec = 0.26) {
    if (!layer || layer.retired || !spec || layer.studioTrackId !== spec.id || !ctx) return false;
    if (layer.studioGain && layer.studioFilter) {
      const now = ctx.currentTime;
      try {
        layer.studioGain.gain.setTargetAtTime(spec.gain, now, smoothSec);
        layer.studioFilter.frequency.setTargetAtTime(spec.cutoff, now, smoothSec);
      } catch { /* ignore */ }
    }
    layer.studioSpec = spec;
    return true;
  }

  const retiredLayers = new Set();
  function flushRetiredStudioLayers() {
    for (const r of [...retiredLayers]) {
      if (r.retireTimer) { clearTimeout(r.retireTimer); r.retireTimer = 0; }
      stopLayerStudio(r);
      safeDisc(r.bus, r.revSend);
      retiredLayers.delete(r);
    }
  }

  function expediteRetiredLayers(maxFadeSec = 0.155) {
    if (!retiredLayers.size) return;
    const list = [...retiredLayers];
    while (list.length > 1) {
      const old = list.shift();
      if (old.retireTimer) { clearTimeout(old.retireTimer); old.retireTimer = 0; }
      stopLayerStudio(old);
      safeDisc(old.bus, old.revSend);
      retiredLayers.delete(old);
    }
    const last = list[0];
    if (!last || !ctx) return;
    const now = ctx.currentTime;
    const dur = Math.max(0.05, Number(maxFadeSec) || 0.155);
    if ((last.retireEndAt || 0) <= now + dur + 0.015) return;
    last.retireEndAt = now + dur;
    try {
      for (const g of [last.bus.gain, last.revSend.gain]) {
        if (g.cancelAndHoldAtTime) g.cancelAndHoldAtTime(now);
        else {
          const cur = Math.max(0.0001, g.value || 0.0001);
          g.cancelScheduledValues(now);
          g.setValueAtTime(cur, now);
        }
        g.linearRampToValueAtTime(0.0001, now + dur);
      }
    } catch { /* ignore */ }
    if (last.retireTimer) clearTimeout(last.retireTimer);
    const cleanup = setTimeout(() => {
      last.retireTimer = 0;
      retiredLayers.delete(last);
      stopLayerStudio(last);
      safeDisc(last.bus, last.revSend);
    }, Math.ceil(dur * 1000) + 12);
    cleanup.unref?.();
    last.retireTimer = cleanup;
  }

  function flushReverbTail() {
    if (!ctx || !musicBus || !reverbIrBuffer) return;
    safeDisc(reverb);
    try {
      reverb = ctx.createConvolver();
      reverb.buffer = reverbIrBuffer;
      reverb.connect(musicBus);
      if (activeLayer && !activeLayer.retired && activeLayer.revSend) {
        try { activeLayer.revSend.disconnect(); } catch { /* ignore */ }
        activeLayer.revSend.connect(reverb);
      }
    } catch { /* ignore */ }
  }

  function attachStudioTrackToLayer(layer, spec) {
    if (!layer || layer.retired || !spec || !canStreamStudioAudio() || studioFailed.has(spec.id)) return false;
    layer.studioTrackId = spec.id;
    layer.studioSpec = spec;
    const startWithBuf = buf => {
      if (!buf || !ctx || layer.retired || activeLayer !== layer || layer.studioTrackId !== spec.id) return;
      expediteRetiredLayers(0.155);
      stopLayerStudio(layer);
      try {
        const now = ctx.currentTime;
        const targetCut = Math.max(220, layer.studioSpec?.cutoff ?? spec.cutoff ?? 5600);
        const startCut = Math.max(380, Math.min(targetCut, targetCut * 0.45));
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        const flt = ctx.createBiquadFilter();
        flt.type = 'lowpass';
        flt.Q.value = 0.62;
        flt.frequency.setValueAtTime(startCut, now);
        flt.frequency.exponentialRampToValueAtTime(targetCut, now + 0.72);
        const g = ctx.createGain();
        g.gain.setValueAtTime(layer.studioSpec?.gain ?? spec.gain, now);
        src.connect(flt);
        flt.connect(g);
        g.connect(layer.bus);
        src.start(now + 0.01);
        layer.studioSource = src;
        layer.studioFilter = flt;
        layer.studioGain = g;
      } catch {
        studioFailed.add(spec.id);
      }
    };
    const cached = studioBuffers.get(spec.id);
    if (cached) startWithBuf(cached);
    else loadStudioBuffer(spec.id).then(startWithBuf);
    return true;
  }

  function createCueLayer(fadeSec = 0.78) {
    if (!ctx || !musicBus || !reverb) return null;
    expediteRetiredLayers(0.155);
    const bus = ctx.createGain();
    const revSend = ctx.createGain();
    const now = ctx.currentTime;
    const dur = Math.max(0.12, Number(fadeSec) || 0.78);
    bus.gain.setValueAtTime(0.0001, now);
    bus.gain.linearRampToValueAtTime(1, now + dur);
    revSend.gain.setValueAtTime(0.0001, now);
    revSend.gain.linearRampToValueAtTime(0.42, now + dur * 1.15);
    bus.connect(musicBus);
    revSend.connect(reverb);
    const layer = { bus, revSend, gen: ++cueGen, retired: false, retireTimer: 0, retireEndAt: 0, studioTrackId: '', studioSpec: null, studioSource: null, studioFilter: null, studioGain: null };
    activeLayer = layer;
    const spec = resolveStudioTrackSpec(mode, directorCue, stemStage, city, intensity);
    if (spec) attachStudioTrackToLayer(layer, spec);
    return layer;
  }

  function retireCueLayer(layer, fadeSec = 0.165) {
    if (!layer || layer.retired) return;
    layer.retired = true;
    if (!ctx) {
      stopLayerStudio(layer);
      safeDisc(layer.bus, layer.revSend);
      return;
    }
    if (retiredLayers.size >= 1) flushRetiredStudioLayers();
    const now = ctx.currentTime;
    const dur = Math.min(1.4, Math.max(0.05, Number(fadeSec) || 0.165));
    layer.retireEndAt = now + dur;
    try {
      for (const g of [layer.bus.gain, layer.revSend.gain]) {
        if (g.cancelAndHoldAtTime) g.cancelAndHoldAtTime(now);
        else {
          const cur = Math.max(0.0001, g.value || 0.0001);
          g.cancelScheduledValues(now);
          g.setValueAtTime(cur, now);
        }
        g.linearRampToValueAtTime(0.0001, now + dur);
      }
    } catch { /* ignore */ }
    retiredLayers.add(layer);
    const cleanup = setTimeout(() => {
      layer.retireTimer = 0;
      retiredLayers.delete(layer);
      stopLayerStudio(layer);
      safeDisc(layer.bus, layer.revSend);
    }, Math.ceil(dur * 1000) + 12);
    cleanup.unref?.();
    layer.retireTimer = cleanup;
  }

  function rotateCueLayer(fadeSec = 0.78) {
    if (activeLayer) retireCueLayer(activeLayer, Math.min(0.165, Math.max(0.08, fadeSec)));
    activeLayer = null;
    if (ctx && mode !== 'off' && !mute) createCueLayer(Math.max(0.55, fadeSec));
  }

  function currentTargets() {
    if (!ctx || !musicBus || !reverb) return null;
    if (!activeLayer || activeLayer.retired) createCueLayer();
    return activeLayer;
  }

  function ensure() {
    if (master) return ctx;
    try {
      const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC({ latencyHint: 'playback' });

      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -16;
      comp.knee.value = 18;
      comp.ratio.value = 2.5;
      comp.attack.value = 0.018;
      comp.release.value = 0.28;

      // Master warm lowpass at 9.6 kHz preserves real studio guitar/brush air with zero digital harshness
      const warmth = ctx.createBiquadFilter();
      warmth.type = 'lowpass';
      warmth.frequency.value = 9600;
      warmth.Q.value = 0.55;

      master = ctx.createGain();
      master.gain.value = mute ? 0 : vol;
      musicBus = ctx.createGain();
      musicBus.gain.value = 1;
      musicBus.connect(warmth);
      warmth.connect(master);
      master.connect(comp);
      comp.connect(ctx.destination);

      // Smooth warm chamber reverb (2.2s gentle low-passed decay)
      const len = Math.floor(ctx.sampleRate * 2.2);
      const ir = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const d = ir.getChannelData(ch);
        let lp1 = 0, lp2 = 0;
        for (let i = 0; i < len; i++) {
          const env = Math.pow(1 - i / len, 2.8);
          const w = (Math.random() * 2 - 1) * env;
          lp1 = lp1 * 0.82 + w * 0.18;
          lp2 = lp2 * 0.78 + lp1 * 0.22;
          d[i] = lp2 * 0.48;
        }
      }
      reverbIrBuffer = ir;
      reverb = ctx.createConvolver();
      reverb.buffer = ir;
      reverb.connect(musicBus);

      // Soft filtered brush buffer for subtle climax pulse only
      const nLen = Math.floor(ctx.sampleRate * 0.25);
      noiseBuf = ctx.createBuffer(1, nLen, ctx.sampleRate);
      const nd = noiseBuf.getChannelData(0);
      let prev = 0;
      for (let i = 0; i < nLen; i++) {
        const w = Math.random() * 2 - 1;
        prev = prev * 0.65 + w * 0.35;
        nd[i] = prev * 0.5;
      }

      if (mode !== 'off' && !mute) createCueLayer();
      return ctx;
    } catch {
      master = null;
      musicBus = null;
      return null;
    }
  }

  // ---- Studio-grade warm instruments (every node self-disconnects on ended)

  /** Intimate felted upright piano (Nils Frahm / Sakamoto warmth, zero harsh clicks). */
  function warmPiano(t, midi, vel = 0.11, dur = 3.2, layer = currentTargets()) {
    if (!layer) return;
    const f = NOTE_HZ(midi);
    const out = ctx.createGain();
    out.gain.setValueAtTime(0.0001, t);
    out.gain.linearRampToValueAtTime(vel, t + 0.020);
    out.gain.exponentialRampToValueAtTime(vel * 0.42, t + Math.min(0.55, dur * 0.28));
    out.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.Q.value = 0.6;
    lp.frequency.setValueAtTime(Math.min(1850, f * 3.8), t);
    lp.frequency.exponentialRampToValueAtTime(Math.max(260, f * 1.25), t + dur * 0.75);

    const pan = ctx.createStereoPanner?.() || ctx.createGain();
    if (pan.pan) pan.pan.value = Math.max(-0.42, Math.min(0.42, (midi - 60) * 0.022));

    const oFund = ctx.createOscillator();
    oFund.type = 'sine';
    oFund.frequency.setValueAtTime(f, t);

    const oBody = ctx.createOscillator();
    oBody.type = 'triangle';
    oBody.frequency.setValueAtTime(f * 1.0006, t);
    const gBody = ctx.createGain();
    gBody.gain.setValueAtTime(0.24, t);
    gBody.gain.exponentialRampToValueAtTime(0.04, t + dur * 0.6);

    const oOct = ctx.createOscillator();
    oOct.type = 'sine';
    oOct.frequency.setValueAtTime(f * 2, t);
    const gOct = ctx.createGain();
    gOct.gain.setValueAtTime(0.11, t);
    gOct.gain.exponentialRampToValueAtTime(0.008, t + dur * 0.42);

    oFund.connect(lp);
    oBody.connect(gBody); gBody.connect(lp);
    oOct.connect(gOct); gOct.connect(lp);
    lp.connect(pan);
    pan.connect(out);
    out.connect(layer.bus);
    out.connect(layer.revSend);

    oFund.start(t); oBody.start(t); oOct.start(t);
    const stopAt = t + dur + 0.05;
    oFund.stop(stopAt); oBody.stop(stopAt); oOct.stop(stopAt);
    oFund.onended = () => safeDisc(oFund, oBody, oOct, gBody, gOct, lp, pan, out);
  }

  /** Silky late-night Lounge Rhodes electric piano (subtle bell overtone, warm stereo chorus). */
  function warmRhodes(t, midi, vel = 0.095, dur = 3.0, layer = currentTargets()) {
    if (!layer) return;
    const f = NOTE_HZ(midi);
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(vel, t + 0.014);
    env.gain.exponentialRampToValueAtTime(vel * 0.38, t + dur * 0.35);
    env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    env.connect(layer.bus);
    env.connect(layer.revSend);

    let done = 0;
    for (const side of [-1, 1]) {
      const carrier = ctx.createOscillator();
      const tine = ctx.createOscillator();
      const modGain = ctx.createGain();
      carrier.type = 'sine';
      carrier.frequency.setValueAtTime(f, t);
      carrier.detune.setValueAtTime(side * 2.2, t);

      tine.type = 'sine';
      tine.frequency.setValueAtTime(f * 2, t);
      modGain.gain.setValueAtTime(f * 0.11, t);
      modGain.gain.exponentialRampToValueAtTime(f * 0.006, t + Math.min(0.16, dur * 0.18));
      tine.connect(modGain);
      modGain.connect(carrier.frequency);

      const pan = ctx.createStereoPanner?.() || ctx.createGain();
      if (pan.pan) pan.pan.value = side * 0.28;
      carrier.connect(pan);
      pan.connect(env);

      carrier.start(t); tine.start(t);
      carrier.stop(t + dur + 0.04); tine.stop(t + dur + 0.04);
      carrier.onended = () => {
        safeDisc(carrier, tine, modGain, pan);
        if (++done >= 2) safeDisc(env);
      };
    }
  }

  /** Warm acoustic nylon / concert harp pluck (pure harmonic decay, zero noise click). */
  function nylonHarp(t, midi, vel = 0.095, dur = 2.4, layer = currentTargets()) {
    if (!layer) return;
    const f = NOTE_HZ(midi);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.Q.value = 0.65;
    lp.frequency.setValueAtTime(Math.min(2100, f * 4.4), t);
    lp.frequency.exponentialRampToValueAtTime(Math.max(240, f * 1.2), t + dur * 0.65);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(vel, t + 0.010);
    env.gain.exponentialRampToValueAtTime(vel * 0.30, t + dur * 0.26);
    env.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    const o1 = ctx.createOscillator();
    o1.type = 'triangle';
    o1.frequency.setValueAtTime(f, t);

    const o2 = ctx.createOscillator();
    o2.type = 'sine';
    o2.frequency.setValueAtTime(f * 2, t);
    const g2 = ctx.createGain();
    g2.gain.setValueAtTime(0.16, t);
    g2.gain.exponentialRampToValueAtTime(0.01, t + dur * 0.35);

    o1.connect(lp);
    o2.connect(g2); g2.connect(lp);
    lp.connect(env);
    env.connect(layer.bus);
    env.connect(layer.revSend);

    o1.start(t); o2.start(t);
    o1.stop(t + dur + 0.04); o2.stop(t + dur + 0.04);
    o1.onended = () => safeDisc(o1, o2, g2, lp, env);
  }

  /** Soft warm chamber pad (filtered sine + triangle open intervals, zero sawtooth buzz). */
  function silkPad(t, midis, vel = 0.042, dur = 5.4, layer = currentTargets()) {
    if (!layer || !midis?.length) return;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(460, t);
    lp.frequency.linearRampToValueAtTime(680, t + dur * 0.45);
    lp.frequency.linearRampToValueAtTime(420, t + dur);
    lp.Q.value = 0.5;

    const env = ctx.createGain();
    const normVel = vel / Math.sqrt(midis.length);
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(normVel, t + Math.min(1.6, dur * 0.34));
    env.gain.linearRampToValueAtTime(normVel * 0.78, t + dur * 0.72);
    env.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    lp.connect(env);
    env.connect(layer.bus);
    env.connect(layer.revSend);

    const nodes = [lp, env];
    let firstOsc = null;
    midis.slice(0, 3).forEach((m, idx) => {
      const f = NOTE_HZ(m);
      const pan = ctx.createStereoPanner?.() || ctx.createGain();
      if (pan.pan) pan.pan.value = (idx - 1) * 0.32;
      pan.connect(lp);
      nodes.push(pan);

      const oSin = ctx.createOscillator();
      oSin.type = 'sine';
      oSin.frequency.setValueAtTime(f, t);
      oSin.detune.setValueAtTime(-3, t);

      const oTri = ctx.createOscillator();
      oTri.type = 'triangle';
      oTri.frequency.setValueAtTime(f, t);
      oTri.detune.setValueAtTime(3, t);
      const gTri = ctx.createGain();
      gTri.gain.value = 0.35;

      oSin.connect(pan);
      oTri.connect(gTri); gTri.connect(pan);
      oSin.start(t); oTri.start(t);
      oSin.stop(t + dur + 0.06); oTri.stop(t + dur + 0.06);
      nodes.push(oSin, oTri, gTri);
      if (!firstOsc) firstOsc = oSin;
    });
    if (firstOsc) firstOsc.onended = () => safeDisc(...nodes);
  }

  /** Warm acoustic upright bass root note. */
  function warmBass(t, midi, vel = 0.075, dur = 1.8, layer = currentTargets()) {
    if (!layer) return;
    const f = NOTE_HZ(midi);
    const o1 = ctx.createOscillator();
    o1.type = 'sine';
    o1.frequency.setValueAtTime(f, t);

    const o2 = ctx.createOscillator();
    o2.type = 'triangle';
    o2.frequency.setValueAtTime(f * 2, t);
    const g2 = ctx.createGain();
    g2.gain.value = 0.14;

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 210;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(vel, t + 0.028);
    env.gain.exponentialRampToValueAtTime(vel * 0.45, t + dur * 0.35);
    env.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    o1.connect(lp);
    o2.connect(g2); g2.connect(lp);
    lp.connect(env);
    env.connect(layer.bus);

    o1.start(t); o2.start(t);
    o1.stop(t + dur + 0.04); o2.stop(t + dur + 0.04);
    o1.onended = () => safeDisc(o1, o2, g2, lp, env);
  }

  /** Deep felt-mallet heartbeat pulse for high-stakes tension (bubble / climax / squid). */
  function heartbeatPulse(t, gain = 0.14, layer = currentTargets()) {
    if (!layer) return;
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(68, t);
    o.frequency.exponentialRampToValueAtTime(36, t + 0.18);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.34);

    o.connect(g);
    g.connect(layer.bus);
    o.start(t);
    o.stop(t + 0.36);
    o.onended = () => safeDisc(o, g);
  }

  /** Whisper-soft jazz brush tick for subtle momentum in climax/squid only. */
  function softBrush(t, gain = 0.014, layer = currentTargets()) {
    if (!layer || !noiseBuf) return;
    const n = ctx.createBufferSource();
    n.buffer = noiseBuf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 3400;
    bp.Q.value = 0.9;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.055);
    n.connect(bp); bp.connect(g); g.connect(layer.bus);
    n.start(t); n.stop(t + 0.065);
    n.onended = () => safeDisc(n, bp, g);
  }

  /** Dry mechanical metronome / chip-clack tick for subtractive job-hunt & garage foley. */
  function woodTick(t, freq = 920, gain = 0.036, dur = 0.045, layer = currentTargets()) {
    if (!layer) return;
    const o = ctx.createOscillator();
    o.type = 'triangle';
    o.frequency.setValueAtTime(freq, t);
    o.frequency.exponentialRampToValueAtTime(freq * 0.52, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(layer.bus);
    o.start(t); o.stop(t + dur + 0.01);
    o.onended = () => safeDisc(o, g);
  }

  /** Soft filtered ambient wind / rain / wiper / ceiling-fan whoosh slice. */
  function softWhoosh(t, freq = 620, q = 1.2, gain = 0.018, dur = 0.24, layer = currentTargets()) {
    if (!layer || !noiseBuf) return;
    const n = ctx.createBufferSource();
    n.buffer = noiseBuf;
    n.loop = true;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(freq, t);
    bp.frequency.linearRampToValueAtTime(freq * 0.72, t + dur);
    bp.Q.value = q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gain, t + dur * 0.28);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    n.connect(bp); bp.connect(g); g.connect(layer.bus);
    n.start(t); n.stop(t + dur + 0.02);
    n.onended = () => safeDisc(n, bp, g);
  }

  /** Sustained low drone / hum / tinnitus grain for one bar. */
  function pureTone(t, hz, gain = 0.02, dur = 2.4, type = 'sine', sendRev = false, layer = currentTargets()) {
    if (!layer) return;
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(hz, t);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gain, t + Math.min(0.18, dur * 0.2));
    g.gain.setValueAtTime(gain * 0.92, t + dur * 0.78);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(layer.bus);
    if (sendRev) g.connect(layer.revSend);
    o.start(t); o.stop(t + dur + 0.03);
    o.onended = () => safeDisc(o, g);
  }

  // ---- Musical Phrased Sequencer (8 eighth-notes per bar, spacious phrasing & real rests)
  function tempo() {
    if (mode === 'director') {
      const directorBpms = {
        amb_rain_car: 60,
        bgm_101_red_light: 52,
        amb_fridge_hum: 60,
        sfx_101_tinnitus: 56,
        bgm_102_i5_south: 86,
        bgm_102_i5_south_swell: 88,
        bgm_103_sixty_days: 96,
        amb_facetime_fan: 64,
        bgm_104_old_sofa: 62,
        bgm_105_doomscroll: 94,
        amb_valley_garage: 68,
        bgm_106_garage_felt: 76,
        bgm_121_valley_sun: 74,
        bgm_122_commerce_pulse: 88,
        bgm_122_commerce_pulse_swell: 90,
        bgm_123_commerce_montage: 104,
        bgm_123_rooftop_ledger: 68,
        bgm_ig_rooftop_bar: 108,
      };
      return directorBpms[directorCue] || 66;
    }
    const base = (CITY_SCALES[city] || CITY_SCALES.la).bpm;
    if (mode === 'squid') return Math.max(92, base + 14);
    if (mode === 'headsup') return Math.max(90, base + 16);
    if (mode === 'climax') return Math.max(84, base + 8);
    if (mode === 'bubble') return Math.max(74, base + 4);
    return base;
  }

  function leadInstrument(voiceName) {
    if (voiceName === 'rhodes') return warmRhodes;
    if (voiceName === 'nylon') return nylonHarp;
    return warmPiano;
  }

  function tick(now) {
    if ((globalThis.performance?.now?.() ?? Date.now()) < silenceUntil) return;
    const layer = currentTargets();
    if (!layer) return;

    const sc = CITY_SCALES[city] || CITY_SCALES.la;
    const chord = sc.chords[barCount % sc.chords.length];
    const step = stepCount % 8; // 8 gentle eighth-note slots per 4/4 bar
    const beat = 60 / tempo();  // quarter-note seconds
    const lead = leadInstrument(sc.voice);
    const rootBass = chord[0] - 12;
    const t = now + 0.015;

    // When a studio-recorded BGM track is streaming on this layer, suppress procedural synth notes
    // (preserving only intentional foley ticks like countdown metronome, bubble pulse, or duel/climax heartbeat).
    if (layer.studioTrackId && !studioFailed.has(layer.studioTrackId)) {
      if (layer.studioSpec?.allowMetronomeOverlay && (step === 0 || step === 4)) {
        woodTick(t, step === 0 ? 1040 : 820, 0.036, 0.04, layer);
      }
      const hbMode = layer.studioSpec?.allowHeartbeatOverlay;
      if (hbMode === 'slow' && step === 0 && barCount % 2 === 0) {
        heartbeatPulse(t, 0.11, layer);
        heartbeatPulse(t + beat * 0.48, 0.065, layer);
      } else if (hbMode === 'duel') {
        if (step === 0) heartbeatPulse(t, 0.13, layer);
        if (step === 4) woodTick(t, 1420, 0.022, 0.03, layer);
      } else if (hbMode === true && step === 0) {
        heartbeatPulse(t, 0.14, layer);
        heartbeatPulse(t + beat * 0.46, 0.085, layer);
      }
      stepCount++;
      if (stepCount % 8 === 0) barCount++;
      return;
    }

    if (mode === 'story') {
      // Intimate cinema phrasing: warm chord arpeggio on bar start + lyrical sparse melody with rests
      const lvl = 0.092 * (0.85 + intensity * 0.25);
      if (step === 0) {
        warmBass(t, rootBass, lvl * 0.72, beat * 3.4, layer);
        if (barCount % 2 === 0 || sc.voice === 'strings') {
          silkPad(t, [chord[0], chord[1], chord[3]], lvl * (sc.voice === 'strings' ? 0.52 : 0.34), beat * 4.4, layer);
        }
        lead(t + 0.02, chord[1], lvl * 0.62, beat * 3.2, layer);
        lead(t + 0.09, chord[2], lvl * 0.56, beat * 3.0, layer);
      }
      if (step === 4 && barCount % 2 === 1) {
        lead(t, chord[3], lvl * 0.48, beat * 2.4, layer);
      }
      const mIdx = ((barCount % 2) * 8) + step;
      const melNote = sc.motif[mIdx % sc.motif.length];
      if (melNote != null && (barCount % 4 !== 3 || step < 4)) {
        const humanSwing = (city === 'vegas' || city === 'taipei') && step % 2 === 1 ? beat * 0.06 : 0;
        lead(t + humanSwing, melNote, lvl * (step % 2 === 0 ? 0.88 : 0.68), beat * 2.6, layer);
      }
    } else if (mode === 'ambient') {
      // Hushed, ear-friendly poker room atmosphere: lots of air, never fatiguing
      const lvl = 0.062 * (0.82 + intensity * 0.25);
      if (step === 0) {
        warmBass(t, rootBass, lvl * 0.68, beat * 3.0, layer);
        if (barCount % 2 === 0) {
          silkPad(t, [chord[0], chord[1], chord[2]], lvl * 0.32, beat * 4.6, layer);
        }
        lead(t + 0.02, chord[1], lvl * 0.58, beat * 2.8, layer);
      }
      if (step === 3) {
        lead(t, chord[2], lvl * 0.50, beat * 2.2, layer);
      }
      if (step === 6 && barCount % 2 === 0) {
        const grace = sc.motif[(barCount * 3) % sc.motif.length] ?? chord[3];
        lead(t, grace, lvl * 0.56, beat * 2.4, layer);
      }
    } else if (mode === 'bubble') {
      // Money Bubble: breathless half-time suspense — slow lub-dub heartbeat, low drone, suspended high ostinato
      const lvl = 0.076 * (0.85 + intensity * 0.28);
      if (step === 0) {
        heartbeatPulse(t, 0.12, layer);
        heartbeatPulse(t + beat * 0.48, 0.07, layer);
        warmBass(t, rootBass, lvl * 0.84, beat * 3.2, layer);
        silkPad(t, [chord[0], chord[1], chord[3]], lvl * 0.46, beat * 4.2, layer);
      }
      if (step === 4 && barCount % 2 === 1) {
        woodTick(t, 960, 0.020, 0.036, layer);
      }
      if (step === 0 || step === 5) {
        const suspTone = step === 0 ? chord[2] + 12 : chord[3];
        lead(t + 0.01, suspTone, lvl * (step === 0 ? 0.72 : 0.58), beat * 2.1, layer);
      }
    } else if (mode === 'headsup') {
      // Heads-Up 1v1 Duel: propulsive walking bass + crisp jazz brush + clay-chip backbeat + octave duel counter-hook
      const lvl = 0.094 * (0.86 + intensity * 0.3);
      if (step === 0 || step === 4) {
        heartbeatPulse(t, step === 0 ? 0.145 : 0.11, layer);
      }
      if (step === 0 || step === 3 || step === 4 || step === 6) {
        const walkNote = step === 0 ? rootBass : step === 3 ? chord[0] - 5 : step === 4 ? rootBass + 12 : chord[1] - 12;
        warmBass(t, walkNote, lvl * (step === 0 ? 0.92 : 0.74), beat * 1.25, layer);
      }
      if (step % 2 === 1) {
        softBrush(t, step === 7 ? 0.020 : 0.013, layer);
      }
      if (step === 2 || step === 6) {
        woodTick(t + 0.008, step === 2 ? 1320 : 1540, 0.022, 0.03, layer);
      }
      const duelHook = [chord[2], null, chord[3], chord[2] + 12, null, chord[3], (sc.motif[(barCount * 2 + 1) % sc.motif.length] ?? chord[1]) + 12, chord[3]];
      if (duelHook[step] != null) {
        lead(t, duelHook[step], lvl * (step === 0 || step === 3 ? 0.84 : 0.68), beat * 1.45, layer);
        if (step === 0 && barCount % 2 === 0) {
          silkPad(t, [chord[0], chord[2], chord[3]], lvl * 0.38, beat * 3.8, layer);
        }
      }
    } else if (mode === 'climax' || mode === 'squid') {
      // All-In Climax / Squid Frenzy: urgent double-heartbeat + full minor-9th swell
      const lvl = 0.098 * (0.85 + intensity * 0.3);
      if (step === 0) {
        heartbeatPulse(t, 0.165, layer);
        heartbeatPulse(t + beat * 0.46, 0.105, layer);
        warmBass(t, rootBass, lvl * 0.88, beat * 1.9, layer);
        silkPad(t, [chord[0], chord[1], chord[3]], lvl * 0.48, beat * 4.1, layer);
      }
      if (step === 4) {
        heartbeatPulse(t, 0.135, layer);
        warmBass(t, chord[0] - 5, lvl * 0.68, beat * 1.6, layer);
      }
      if (step % 2 === 1) {
        softBrush(t, step === 7 ? 0.017 : 0.011, layer);
      }
      if (step === 0 || step === 3 || step === 6) {
        const tone = step === 0 ? chord[2] : step === 3 ? chord[3] : (sc.motif[(barCount * 2) % sc.motif.length] ?? chord[1] + 12);
        lead(t, tone, lvl * (step === 0 ? 0.82 : 0.66), beat * 1.8, layer);
      }
    } else if (mode === 'director') {
      if (directorCue === 'amb_rain_car') {
        // Pure rain patter + windshield wiper rubber sweep + engine idle (zero melody)
        softWhoosh(t, 1150 + (step % 3) * 180, 0.7, 0.013, beat * 0.55, layer);
        if (step === 0) pureTone(t, 49, 0.022, beat * 4.1, 'sine', false, layer);
        if (step === 0 || step === 4) softWhoosh(t, 420, 1.8, step === 0 ? 0.026 : 0.019, beat * 0.34, layer);
      } else if (directorCue === 'bgm_101_red_light') {
        // Sub-bass drone + solitary muffled felt-piano single note every 2 bars
        if (step === 0) {
          pureTone(t, NOTE_HZ(28), 0.068, beat * 4.3, 'sine', true, layer);
          pureTone(t, NOTE_HZ(40), 0.026, beat * 4.2, 'triangle', true, layer);
          if (barCount % 2 === 0) {
            const notes = [52, 50, 48, 47];
            warmPiano(t + 0.08, notes[(barCount >> 1) % notes.length], 0.078, beat * 3.8, layer);
          }
        }
      } else if (directorCue === 'amb_fridge_hum') {
        // Equity FORFEITED vacuum: zero music, only quiet 60Hz/120Hz mini-fridge compressor hum
        if (step === 0) {
          pureTone(t, 60, 0.024, beat * 4.15, 'sine', false, layer);
          pureTone(t, 120, 0.008, beat * 4.15, 'triangle', false, layer);
        }
      } else if (directorCue === 'sfx_101_tinnitus') {
        // Sunnyvale dark back-house empty shot: high ringing tinnitus + distant night Caltrain horn
        if (step === 0) {
          pureTone(t, 2920, 0.014, beat * 4.25, 'sine', false, layer);
          if (barCount % 4 === 1) {
            pureTone(t + 0.15, 185, 0.016, beat * 2.2, 'triangle', true, layer);
            pureTone(t + 0.18, 233, 0.013, beat * 2.1, 'sine', true, layer);
          }
        }
      } else if (directorCue === 'bgm_102_i5_south' || directorCue === 'bgm_102_i5_south_swell') {
        // First melody of Chapter 1: I-5 South acoustic road guitar opening into sunlit LA basin
        const swell = directorCue === 'bgm_102_i5_south_swell';
        const prog = [
          [50, 57, 62, 66], // D
          [45, 52, 57, 64], // Asus4
          [43, 50, 59, 62], // G
          [47, 54, 59, 66], // Bm7
        ];
        const c = prog[barCount % prog.length];
        const lvl = swell ? 0.108 : 0.076;
        if (step === 0) {
          warmBass(t, c[0] - 12, lvl * 0.82, beat * 3.4, layer);
          if (swell || barCount >= 1) silkPad(t, [c[0], c[1], c[3]], lvl * (swell ? 0.56 : 0.28), beat * 4.3, layer);
        }
        const arp = [c[0], c[1], c[2], c[3], c[2], c[1], c[3], c[2]];
        nylonHarp(t, arp[step], lvl * (step % 2 === 0 ? 0.86 : 0.58), beat * 1.9, layer);
        if (swell && (step === 0 || step === 4)) {
          warmPiano(t + 0.01, c[3] + 12, lvl * 0.64, beat * 2.4, layer);
        }
      } else if (directorCue === 'bgm_103_sixty_days') {
        // Subtractive job-hunt score: stemStage 0 (full) -> 1 (drop melody) -> 2 (drop bass) -> 3 (metronome only)
        if (step === 0 || step === 4) {
          woodTick(t, step === 0 ? 1040 : 820, 0.038, 0.04, layer);
        }
        if (stemStage < 3 && step % 2 === 1) {
          softBrush(t, 0.012, layer);
        }
        const bassNotes = [48, 45, 41, 43];
        const root = bassNotes[barCount % bassNotes.length];
        if (stemStage < 2 && (step === 0 || step === 3 || step === 6)) {
          warmBass(t, root, 0.068, beat * 1.2, layer);
        }
        if (stemStage < 1) {
          const riff = [67, null, 69, 72, null, 69, 67, 64];
          if (riff[step] != null) warmRhodes(t, riff[step], 0.066, beat * 1.1, layer);
        }
      } else if (directorCue === 'amb_facetime_fan') {
        // Awkward FaceTime interview: zero music, subtle overhead ceiling-fan blade whoosh
        if (step % 2 === 0) softWhoosh(t, 310, 1.4, 0.015, beat * 0.65, layer);
      } else if (directorCue === 'bgm_104_old_sofa') {
        // Warm tired Rhodes on Danny's couch; thins to solo bass pluck in Basement (stemStage >= 1)
        const sofaChords = [[48, 55, 59, 64], [45, 52, 57, 60], [41, 48, 55, 60], [43, 50, 57, 59]];
        const c = sofaChords[barCount % sofaChords.length];
        if (step === 0) warmBass(t, c[0] - 12, 0.064, beat * 3.5, layer);
        if (stemStage < 1) {
          if (step === 0) warmRhodes(t + 0.02, c[1], 0.058, beat * 3.0, layer);
          if (step === 2) warmRhodes(t, c[2], 0.052, beat * 2.6, layer);
          if (step === 5) warmRhodes(t, c[3], 0.048, beat * 2.2, layer);
        } else if (step === 4) {
          nylonHarp(t, c[1] - 12, 0.050, beat * 2.5, layer);
        }
      } else if (directorCue === 'bgm_105_doomscroll') {
        // Unresolved 2-bar restless loop for late-night Zoey Ins + LinkedIn scrolling
        const loop = barCount % 2 === 0
          ? [64, 65, 59, 64, 65, 59, 64, 65]
          : [62, 64, 57, 62, 64, 57, 60, 64];
        nylonHarp(t, loop[step], 0.054, beat * 0.85, layer);
        if (step === 0) pureTone(t, NOTE_HZ(45), 0.032, beat * 3.8, 'triangle', false, layer);
      } else if (directorCue === 'amb_valley_garage') {
        // Alhambra night street + muffled plastic chips clattering downstairs (zero music)
        if (step === 0) softWhoosh(t, 460, 0.8, 0.009, beat * 1.8, layer);
        if (step === 2 || (step === 5 && barCount % 2 === 0)) {
          woodTick(t + 0.03, 1480 + (step * 90), 0.016, 0.03, layer);
        }
      } else if (directorCue === 'bgm_106_garage_felt') {
        // First cards slide across clipped green felt: walking upright bass + jazz brush pulse
        const walk = barCount % 2 === 0 ? [45, 48, 50, 52] : [43, 47, 50, 48];
        if (step % 2 === 0) {
          warmBass(t, walk[(step >> 1) % 4] - 12, 0.082, beat * 1.6, layer);
          softBrush(t, step === 0 || step === 4 ? 0.018 : 0.011, layer);
        }
        if (step === 3 && barCount % 2 === 0) {
          warmRhodes(t + beat * 0.08, 60, 0.056, beat * 1.9, layer);
          warmRhodes(t + beat * 0.11, 64, 0.048, beat * 1.9, layer);
        }
      } else if (directorCue === 'bgm_121_valley_sun') {
        // Warm SGV afternoon Rhodes & nylon guitar (S1 FedEx -> S2 Balcony -> stemStage 1 sunset glow -> stemStage 2 Savoy hush)
        const sunChords = [
          [53, 57, 60, 64], // Fmaj7
          [52, 55, 59, 62], // Em7
          [50, 53, 57, 60], // Dm7
          [48, 55, 60, 64], // Cmaj7
        ];
        const c = sunChords[barCount % sunChords.length];
        if (step === 0) {
          warmBass(t, c[0] - 12, stemStage >= 2 ? 0.072 : 0.098, beat * 3.2, layer);
          if (stemStage === 1) silkPad(t, [c[0], c[2], c[3]], 0.062, beat * 4.4, layer);
        }
        if (stemStage < 2) {
          if (step === 0 || step === 3 || step === 6) {
            const pick = step === 0 ? c[1] : step === 3 ? c[2] : c[3];
            nylonHarp(t, pick, 0.088, beat * 1.8, layer);
          }
          if (step === 4 && barCount % 2 === 0) {
            warmRhodes(t + 0.02, c[3] + 12, stemStage === 1 ? 0.078 : 0.064, beat * 2.2, layer);
          }
        } else if (step === 4 && barCount % 2 === 1) {
          warmRhodes(t, c[1], 0.052, beat * 2.0, layer);
        }
      } else if (directorCue === 'bgm_122_commerce_pulse' || directorCue === 'bgm_122_commerce_pulse_swell') {
        // PokerAtlas -> Citadel I-5 drive -> 240-table Commerce floor momentum
        const swell = directorCue === 'bgm_122_commerce_pulse_swell';
        const driveProg = [
          [45, 52, 57, 60], // Am7
          [41, 48, 55, 60], // Fadd9
          [48, 55, 60, 64], // C
          [43, 50, 55, 59], // G
        ];
        const c = driveProg[barCount % driveProg.length];
        const lvl = swell ? 0.118 : 0.096;
        if (step === 0 || step === 3 || step === 6) {
          warmBass(t, c[0] - 12, lvl * (step === 0 ? 0.92 : 0.72), beat * 1.4, layer);
        }
        if (step % 2 === 1) softBrush(t, swell ? 0.018 : 0.012, layer);
        if (step === 0 && swell) silkPad(t, [c[0], c[1], c[3]], lvl * 0.48, beat * 4.2, layer);
        const motif = [c[2], null, c[3], c[2], null, c[1], c[3], null];
        if (motif[step] != null) {
          nylonHarp(t, motif[step], lvl * 0.86, beat * 1.65, layer);
          if (step === 0 || step === 3) warmRhodes(t + 0.015, motif[step] + 12, lvl * 0.54, beat * 1.4, layer);
        }
      } else if (directorCue === 'bgm_123_commerce_montage') {
        // Multi-table chip-raking heist/grind montage (stemStage 0: Cage cash -> 1: Yellow/white splash pots -> 2: 3-rack peak -> 3: Rooftop night wind resolve)
        const heistProg = [
          [50, 57, 60, 65], // Dm9
          [43, 50, 59, 64], // G13
          [46, 53, 58, 65], // Bbmaj9
          [48, 55, 60, 64], // C6/9
        ];
        const c = heistProg[barCount % heistProg.length];
        if (stemStage >= 3) {
          // Stem 3: Rooftop decompression — drums drop out, warm nocturnal bass & shimmering chord tail
          if (step === 0) {
            warmBass(t, c[0] - 12, 0.094, beat * 3.8, layer);
            silkPad(t, [c[0], c[1], c[3]], 0.056, beat * 4.5, layer);
          }
          if (step === 0 || step === 3 || step === 6) {
            const pick = step === 0 ? c[1] : step === 3 ? c[3] : c[2] + 12;
            warmPiano(t + 0.02, pick, 0.076, beat * 2.5, layer);
          }
        } else {
          const lvl = stemStage === 2 ? 0.124 : stemStage === 1 ? 0.108 : 0.094;
          // Syncopated West-Coast walking bassline
          if (step === 0 || step === 3 || step === 4 || step === 6) {
            const bNote = step === 0 ? c[0] - 12 : step === 3 ? c[0] - 5 : step === 4 ? c[0] - 12 : c[1] - 12;
            warmBass(t, bNote, lvl * (step === 0 ? 0.96 : 0.76), beat * 1.15, layer);
          }
          // Crisp jazz brush + clay-chip clack groove
          softBrush(t, step % 2 === 1 ? 0.020 : 0.011, layer);
          if (step === 2 || step === 6) {
            woodTick(t + 0.01, step === 2 ? 1360 : 1580, 0.024 + stemStage * 0.005, 0.032, layer);
          }
          // Acoustic road-movie guitar + Lounge Rhodes chord stabs
          const roadPick = [c[1], null, c[2], c[3], null, c[2], c[1] + 12, null];
          if (roadPick[step] != null) {
            nylonHarp(t, roadPick[step], lvl * 0.84, beat * 1.35, layer);
          }
          if (step === 0 || step === 3 || (stemStage >= 1 && step === 6)) {
            warmRhodes(t + 0.01, c[2], lvl * 0.68, beat * 1.4, layer);
            warmRhodes(t + 0.025, c[3], lvl * 0.62, beat * 1.35, layer);
          }
          // Stem 1+: Propulsive sub-kick pulse + nimble nylon riff
          if (stemStage >= 1) {
            if (step === 0 || step === 4) heartbeatPulse(t, stemStage >= 2 ? 0.145 : 0.11, layer);
            const riff = [69, null, 72, 74, null, 72, 69, 65];
            if (riff[step] != null) nylonHarp(t, riff[step], lvl * 0.78, beat * 1.25, layer);
          }
          // Stem 2: Full 3-rack peak — warm pad + triumphant high piano counter-hook
          if (stemStage >= 2) {
            if (step === 0) silkPad(t, [c[0], c[1], c[3]], lvl * 0.46, beat * 4.1, layer);
            const hook = [74, null, 76, 77, null, 81, 79, 76];
            if (hook[step] != null) warmPiano(t + 0.01, hook[step], lvl * 0.82, beat * 1.6, layer);
          }
        }
      } else if (directorCue === 'bgm_123_rooftop_ledger') {
        // stemStage 0: Midnight rooftop $16,200 ascent; stemStage 1: 02:18 AM Danny $3,000 loan tension
        const nightProg = [
          [50, 57, 60, 65], // Dm9
          [46, 53, 58, 62], // Bbmaj7
          [48, 55, 60, 64], // C
          [45, 52, 57, 61], // A7sus/m
        ];
        const c = nightProg[barCount % nightProg.length];
        if (step === 0) {
          warmBass(t, c[0] - 12, stemStage >= 1 ? 0.088 : 0.104, beat * 3.6, layer);
          if (stemStage === 0) silkPad(t, [c[0], c[1], c[3]], 0.058, beat * 4.3, layer);
        }
        if (stemStage === 0) {
          const arp = [c[1], c[2], c[3], c[2] + 12, c[3], c[2], c[1], c[2]];
          if (step % 2 === 0 || step === 3) {
            warmPiano(t, arp[step], 0.088, beat * 2.3, layer);
          }
        } else {
          // 02:18 AM restless tension: sparse minor Rhodes & subtle low pulse
          if (step === 0) pureTone(t, NOTE_HZ(c[0] - 24), 0.048, beat * 3.8, 'sine', true, layer);
          if (step === 2 || step === 6) {
            warmRhodes(t, step === 2 ? c[2] : c[1], 0.064, beat * 2.1, layer);
          }
        }
      }
    }

    stepCount++;
    if (stepCount % 8 === 0) barCount++;
  }

  function schedule() {
    if (mode === 'off' || mute || bgPaused || !ensure() || ctx.state !== 'running') return;
    if (nextTickTime < ctx.currentTime - 0.1) nextTickTime = ctx.currentTime;
    while (nextTickTime < ctx.currentTime + 0.12) {
      tick(nextTickTime);
      nextTickTime += (60 / tempo()) / 2; // eighth-note step
    }
  }

  function wakeWebKitAudio() {
    try {
      if (!ctx) return;
      const silent = ctx.createBuffer(1, 1, 22050);
      const src = ctx.createBufferSource();
      src.buffer = silent;
      src.connect(ctx.destination);
      src.start(0);
    } catch { /* ignore */ }
  }

  function reschedule({ crossfade = false, fadeSec = 0.95 } = {}) {
    clearInterval(timer);
    timer = 0;
    if (mode === 'off' || mute || bgPaused) {
      if (crossfade && activeLayer) retireCueLayer(activeLayer, 0.25);
      return;
    }
    if (!ensure()) return;
    if (ctx.state !== 'running') {
      // Do NOT create linear-ramp gain layers or spin intervals while AudioContext is suspended;
      // unlock() will call reschedule() cleanly the instant WebKit resumes the AudioContext.
      return;
    }
    if (crossfade) rotateCueLayer(fadeSec);
    else if (!activeLayer || activeLayer.retired) createCueLayer(0.24);
    nextTickTime = ctx.currentTime + 0.03;
    schedule();
    timer = setInterval(schedule, 35);
    timer.unref?.();
  }

  if (typeof document !== 'undefined') {
    const syncVisibility = () => {
      if (document.hidden) {
        bgPaused = true;
        clearInterval(timer);
        timer = 0;
        try { if (ctx && ctx.state === 'running') ctx.suspend?.(); } catch { /* ignore */ }
      } else {
        bgPaused = false;
        try {
          if (ctx && ctx.state !== 'running' && !mute && mode !== 'off') {
            ctx.resume?.()?.then?.(() => { if (!mute && mode !== 'off' && !timer) reschedule(); });
          } else if (!mute && mode !== 'off' && !timer) {
            reschedule();
          }
        } catch { /* ignore */ }
      }
    };
    document.addEventListener('visibilitychange', syncVisibility);
  }

  return {
    get mode() { return mode; },
    get directorCue() { return directorCue; },
    get stemStage() { return stemStage; },
    get city() { return city; },
    playDirectorCue(cueId, opts = {}) {
      const nextCue = String(cueId || '').trim();
      if (!nextCue || nextCue === 'off' || nextCue === 'none') {
        if (opts.hardCut) this.hardStop();
        else this.stop();
        return;
      }
      const cueFamily = id => String(id || '').replace(/_swell$/, '');
      const sameExactCue = mode === 'director' && directorCue === nextCue;
      const sameHarmonicFamily = mode === 'director' && !opts.hardCut && Boolean(directorCue) && cueFamily(directorCue) === cueFamily(nextCue);
      if (Number.isFinite(opts.stemStage)) stemStage = Math.max(0, Math.min(3, Math.floor(opts.stemStage)));
      else if (!sameExactCue && !sameHarmonicFamily) stemStage = 0;
      ensure();
      if (sameExactCue || sameHarmonicFamily) {
        directorCue = nextCue;
        const nextSpec = resolveStudioTrackSpec('director', directorCue, stemStage, city, intensity);
        if (activeLayer && !activeLayer.retired && nextSpec) {
          if (activeLayer.studioTrackId === nextSpec.id) syncStudioSculpt(activeLayer, nextSpec, 0.34);
          else { reschedule({ crossfade: true, fadeSec: 0.24 }); return; }
        }
        if (!timer && !mute && !bgPaused && ctx && ctx.state === 'running') {
          if (!activeLayer || activeLayer.retired) createCueLayer(0.24);
          nextTickTime = Math.max(nextTickTime, ctx.currentTime + 0.03);
          schedule();
          timer = setInterval(schedule, 35);
          timer.unref?.();
        }
        return;
      }
      if (opts.hardCut) {
        flushRetiredStudioLayers();
        if (activeLayer) {
          stopLayerStudio(activeLayer);
          safeDisc(activeLayer.bus, activeLayer.revSend);
          activeLayer.retired = true;
          activeLayer = null;
        }
        flushReverbTail();
      }
      mode = 'director';
      directorCue = nextCue;
      stepCount = 0;
      barCount = 0;
      reschedule({ crossfade: !opts.hardCut, fadeSec: opts.fadeSec ?? (opts.hardCut ? 0.14 : 0.78) });
    },
    setCueStemStage(nextStage) {
      stemStage = Math.max(0, Math.min(3, Math.floor(Number(nextStage) || 0)));
      if (activeLayer && !activeLayer.retired && mode !== 'off') {
        const nextSpec = resolveStudioTrackSpec(mode, directorCue, stemStage, city, intensity);
        if (nextSpec) {
          if (activeLayer.studioTrackId === nextSpec.id) syncStudioSculpt(activeLayer, nextSpec, 0.36);
          else reschedule({ crossfade: true, fadeSec: 0.78 });
        }
      }
    },
    setStemStage(nextStage) {
      return this.setCueStemStage(nextStage);
    },
    hardStop() {
      clearInterval(timer);
      timer = 0;
      mode = 'off';
      directorCue = '';
      stemStage = 0;
      flushRetiredStudioLayers();
      if (activeLayer) {
        stopLayerStudio(activeLayer);
        safeDisc(activeLayer.bus, activeLayer.revSend);
        activeLayer.retired = true;
        activeLayer = null;
      }
      flushReverbTail();
    },
    unlock() {
      try {
        if (!ensure()) return;
        bgPaused = false;
        preloadChapterStudioPack();
        if (ctx.state !== 'running') {
          wakeWebKitAudio();
          ctx.resume?.()?.then?.(() => {
            preloadChapterStudioPack();
            if (mode !== 'off' && !mute && !bgPaused) {
              reschedule({ crossfade: false, fadeSec: 0.24 });
            }
          });
        } else if (mode !== 'off' && !timer && !mute) {
          reschedule({ crossfade: false, fadeSec: 0.24 });
        }
      } catch { /* ignore */ }
    },
    setMode(nextMode, opts = {}) {
      const prevCity = city, prevMode = mode;
      if (Object.hasOwn(CITY_SCALES, opts.city)) city = opts.city;
      if (Number.isFinite(opts.intensity)) intensity = Math.max(0, Math.min(1, opts.intensity));
      const resolvedMode = ['story', 'ambient', 'bubble', 'headsup', 'climax', 'squid'].includes(nextMode) ? nextMode : 'off';
      if (resolvedMode === prevMode && city === prevCity && (resolvedMode === 'off' || timer)) {
        return;
      }
      mode = resolvedMode;
      directorCue = '';
      stemStage = 0;
      stepCount = 0;
      barCount = 0;
      reschedule({ crossfade: true });
    },
    setCity(nextCity) {
      if (!Object.hasOwn(CITY_SCALES, nextCity) || nextCity === city) return;
      city = nextCity;
      stepCount = 0;
      barCount = 0;
      reschedule({ crossfade: true });
    },
    setIntensity(value) {
      if (Number.isFinite(value)) {
        intensity = Math.max(0, Math.min(1, value));
        if (activeLayer && !activeLayer.retired && mode !== 'off') {
          const nextSpec = resolveStudioTrackSpec(mode, directorCue, stemStage, city, intensity);
          if (nextSpec && activeLayer.studioTrackId === nextSpec.id) syncStudioSculpt(activeLayer, nextSpec, 0.25);
        }
      }
    },
    getState() {
      return {
        mode, city, intensity, volume: vol, muted: mute, bpm: tempo(), paused: bgPaused,
        activeCueGen: activeLayer && !activeLayer.retired ? activeLayer.gen : 0,
        studioTrackId: activeLayer && !activeLayer.retired ? activeLayer.studioTrackId || null : null,
      };
    },
    /** Cut ALL score to dead silence right before a climactic river card turns over. */
    triggerRiverSilence(ms = 1050) {
      silenceUntil = (globalThis.performance?.now?.() ?? Date.now()) + ms;
      if (mute || !ctx || !musicBus || ctx.state !== 'running') return;
      const t = ctx.currentTime;
      try {
        if (musicBus.gain.cancelAndHoldAtTime) musicBus.gain.cancelAndHoldAtTime(t);
        else {
          const cur = Math.max(0.0001, musicBus.gain.value);
          musicBus.gain.cancelScheduledValues(t);
          musicBus.gain.setValueAtTime(cur, t);
        }
        musicBus.gain.linearRampToValueAtTime(0.0001, t + 0.04);
        musicBus.gain.setValueAtTime(0.0001, t + ms / 1000);
        musicBus.gain.linearRampToValueAtTime(1, t + ms / 1000 + 0.22);
        const layer = currentTargets();
        if (layer) heartbeatPulse(t + ms / 2200, 0.11, layer);
      } catch { /* ignore */ }
    },
    playSting(kind) {
      if (mute || !ensure() || ctx.state !== 'running') return;
      const layer = currentTargets() || createCueLayer();
      if (!layer) return;
      const t = ctx.currentTime + 0.02;
      const sc = CITY_SCALES[city] || CITY_SCALES.la;
      if (kind === 'win') {
        [sc.root + 12, sc.root + 16, sc.root + 19, sc.root + 24].forEach((m, i) => warmPiano(t + i * 0.11, m, 0.10, 2.6, layer));
      } else if (kind === 'bust') {
        warmPiano(t, sc.root + 7, 0.10, 3.0, layer);
        warmPiano(t + 0.24, sc.root, 0.09, 3.4, layer);
        warmBass(t, sc.root - 12, 0.08, 3.0, layer);
      } else if (kind === 'phone') {
        warmRhodes(t, 74, 0.048, 0.65, layer);
        warmRhodes(t + 0.11, 79, 0.042, 0.85, layer);
      } else if (kind === 'levelup') {
        warmPiano(t, sc.root + 7, 0.075, 2.0, layer);
        warmPiano(t + 0.14, sc.root + 14, 0.082, 2.4, layer);
      } else if (kind === 'landing_chime') {
        [sc.root + 12, sc.root + 19, sc.root + 24].forEach((m, i) => warmRhodes(t + i * 0.18, m, 0.068, 2.6, layer));
      } else if (kind === 'bounty_envelope' || kind === 'hu_round_win') {
        [12, 19, 24].forEach((n, i) => nylonHarp(t + i * 0.10, sc.root + n, 0.088, 2.0, layer));
      } else if (kind === 'squid_double') {
        heartbeatPulse(t, 0.16, layer);
        [12, 19, 24, 28].forEach((n, i) => warmPiano(t + i * 0.09, sc.root + n, 0.085, 2.1, layer));
      } else if (kind === 'champion_summit') {
        heartbeatPulse(t, 0.18, layer);
        silkPad(t, [sc.root, sc.root + 7, sc.root + 16], 0.065, 5.2, layer);
        [12, 16, 19, 24, 28].forEach((n, i) => warmPiano(t + i * 0.18, sc.root + n, 0.095, 3.4, layer));
      }
    },
    setVolume(v) {
      vol = Math.max(0, Math.min(1, Number(v) || 0));
      try { if (master) master.gain.setTargetAtTime(mute ? 0 : vol * duckFactor, ctx.currentTime, 0.06); } catch { /* ignore */ }
    },
    setVoiceDuck(ducking, factor = 0.36) {
      duckFactor = ducking ? Math.max(0.15, Math.min(1, Number(factor) || 0.36)) : 1;
      try {
        if (master && ctx) master.gain.setTargetAtTime(mute ? 0 : vol * duckFactor, ctx.currentTime, ducking ? 0.05 : 0.14);
      } catch { /* ignore */ }
    },
    setMuted(b) {
      mute = !!b;
      if (mute) {
        clearInterval(timer);
        timer = 0;
        if (activeLayer) { retireCueLayer(activeLayer); activeLayer = null; }
      } else if (mode !== 'off' && !bgPaused && !timer) {
        reschedule({ crossfade: true });
      }
      try {
        if (master) master.gain.setTargetAtTime(mute ? 0 : vol * duckFactor, ctx.currentTime, 0.06);
      } catch { /* ignore */ }
    },
    stop() {
      clearInterval(timer);
      timer = 0;
      mode = 'off';
      directorCue = '';
      stemStage = 0;
      if (activeLayer) {
        retireCueLayer(activeLayer, 0.95);
        activeLayer = null;
      }
    },
  };
}
