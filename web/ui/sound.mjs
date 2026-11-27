// Table sounds synthesized with WebAudio (no files). Quiet, tactile, non-arcade.
// API: createSound({ volume, muted, context }) → { play(name, opts), unlock(), setVolume(v), setMuted(b), names }

export function createSound({ volume = 0.7, muted = false, context = null } = {}) {
  let ctx = context, master = null, noise = null, vol = clamp(volume), mute = !!muted;

  function clamp(v) { return Math.max(0, Math.min(1, Number(v) || 0)); }

  function ensure() {
    if (master) return ctx;
    try {
      if (!ctx) {
        const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
        if (!AC) return null;
        ctx = new AC({ latencyHint: 'interactive' });
      }
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -16; comp.knee.value = 10; comp.ratio.value = 3.5; comp.attack.value = 0.002; comp.release.value = 0.18;
      master = ctx.createGain();
      master.gain.value = mute ? 0 : vol * 0.85;
      master.connect(comp); comp.connect(ctx.destination);
      const len = Math.floor(ctx.sampleRate * 1.2);
      noise = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = noise.getChannelData(0);
      let b = 0;
      for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; b = 0.97 * b + 0.03 * w; d[i] = w * 0.8 + b * 0.6; }
      return ctx;
    } catch { master = null; return null; }
  }

  const rand = (a, b) => a + Math.random() * (b - a);

  function out(pan) {
    if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); p.connect(master); return p; }
    return master;
  }

  function burst(t, { dur = 0.05, type = 'bandpass', freq = 3000, q = 1, gain = 0.3, attack = 0.002, pan = 0, sweepTo = null }) {
    const src = ctx.createBufferSource();
    src.buffer = noise;
    const f = ctx.createBiquadFilter();
    f.type = type; f.frequency.setValueAtTime(freq, t); f.Q.value = q;
    if (sweepTo) f.frequency.exponentialRampToValueAtTime(sweepTo, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f); f.connect(g); g.connect(out(pan));
    src.start(t, Math.random() * 0.8); src.stop(t + dur + 0.02);
  }

  function tone(t, { freq = 440, type = 'sine', dur = 0.2, gain = 0.15, attack = 0.005, glideTo = null, pan = 0 }) {
    const o = ctx.createOscillator();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (glideTo) o.frequency.exponentialRampToValueAtTime(glideTo, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(out(pan));
    o.start(t); o.stop(t + dur + 0.02);
  }

  function clack(t, level = 1, pan = 0) {
    const f = rand(3000, 4600);
    burst(t, { dur: rand(0.03, 0.05), freq: f, q: rand(5, 9), gain: 0.32 * level, pan });
    tone(t, { freq: f * rand(0.62, 0.7), type: 'sine', dur: rand(0.03, 0.05), gain: 0.07 * level, pan });
    tone(t, { freq: f * rand(1.15, 1.3), type: 'triangle', dur: 0.025, gain: 0.04 * level, pan });
    burst(t + 0.004, { dur: 0.02, type: 'lowpass', freq: 900, q: 0.7, gain: 0.08 * level, pan });
  }

  const SOUNDS = {
    deal(t, o) {
      burst(t, { dur: rand(0.08, 0.11), freq: rand(2300, 3000), q: 0.8, gain: 0.75, attack: 0.006, pan: o.pan, sweepTo: 1600 });
      burst(t + 0.085, { dur: 0.03, type: 'lowpass', freq: 700, q: 0.8, gain: 0.3, pan: o.pan });
    },
    flip(t) {
      burst(t, { dur: 0.025, type: 'highpass', freq: 2800, q: 0.7, gain: 0.6 });
      burst(t + 0.012, { dur: 0.05, freq: 1500, q: 1.2, gain: 0.4 });
    },
    chip(t, o) {
      const n = Math.max(1, Math.min(8, o.count || 1));
      for (let i = 0; i < n; i++) clack(t + i * rand(0.028, 0.055), i === n - 1 ? 1 : rand(0.6, 0.9), o.pan || 0);
    },
    collect(t) {
      burst(t, { dur: 0.42, freq: 1800, q: 0.6, gain: 0.07, attack: 0.05, sweepTo: 900 });
      for (let i = 0; i < 9; i++) clack(t + 0.04 + i * rand(0.025, 0.045), rand(0.35, 0.7));
    },
    check(t) {
      // Two knuckle taps on the cloth. The tap itself sits where a small speaker can carry it;
      // the thump underneath is for bigger ones (on its own it vanished on a built-in speaker).
      [0, rand(0.112, 0.132)].forEach((dt, i) => {
        const at = t + dt, v = i ? 0.78 : 1;
        burst(at, { dur: 0.012, freq: rand(2300, 2700), q: 0.9, gain: 0.24 * v, attack: 0.001 });
        burst(at, { dur: 0.034, freq: rand(950, 1150), q: 1.1, gain: 0.42 * v, attack: 0.0015, sweepTo: 700 });
        tone(at, { freq: rand(300, 330), glideTo: 180, dur: 0.07, gain: 0.14 * v, attack: 0.002 });
        tone(at, { freq: rand(125, 140), glideTo: 70, dur: 0.11, gain: 0.13 * v });
        burst(at, { dur: 0.04, type: 'lowpass', freq: 520, q: 0.9, gain: 0.2 * v });
      });
    },
    fold(t) { burst(t, { dur: 0.16, freq: 1900, q: 0.7, gain: 0.42, attack: 0.02, sweepTo: 700 }); },
    allin(t) {
      tone(t, { freq: 62, dur: 0.95, gain: 0.22, attack: 0.25 });
      burst(t, { dur: 0.8, type: 'lowpass', freq: 380, q: 0.7, gain: 0.08, attack: 0.3 });
      for (let i = 0; i < 13; i++) clack(t + 0.05 + i * rand(0.022, 0.036), rand(0.5, 0.95), rand(-0.3, 0.3));
    },
    win(t) {
      const notes = [523.25, 659.25, 783.99, 987.77];
      notes.forEach((f, i) => {
        const at = t + i * 0.075;
        tone(at, { freq: f, dur: 1.1 - i * 0.08, gain: 0.085, attack: 0.012 });
        tone(at, { freq: f * 2.001, dur: 0.5, gain: 0.02, attack: 0.01, type: 'triangle' });
        tone(at + 0.18, { freq: f, dur: 0.6, gain: 0.025, attack: 0.02 }); // soft echo
      });
    },
    turn(t) {
      tone(t, { freq: 880, dur: 0.32, gain: 0.07, attack: 0.01 });
      tone(t + 0.11, { freq: 1318.5, dur: 0.4, gain: 0.06, attack: 0.01 });
    },
    tick(t) { burst(t, { dur: 0.014, type: 'highpass', freq: 4200, q: 0.7, gain: 0.3 }); },
    shuffle(t) {
      let at = t;
      for (let i = 0; i < 30; i++) {
        const gap = 0.034 - Math.sin((i / 29) * Math.PI) * 0.016;
        burst(at, { dur: 0.012, freq: rand(3200, 4800), q: 2.5, gain: rand(0.12, 0.22) });
        at += gap;
      }
      burst(at, { dur: 0.06, type: 'lowpass', freq: 800, q: 0.7, gain: 0.08 });
    },
    button(t) { tone(t, { freq: 2100, dur: 0.018, gain: 0.03 }); burst(t, { dur: 0.01, type: 'highpass', freq: 3500, q: 0.7, gain: 0.12 }); },
    squid(t) {
      tone(t, { freq: 640, glideTo: 190, dur: 0.22, gain: 0.12, attack: 0.01 });
      tone(t + 0.1, { freq: 880, glideTo: 300, dur: 0.16, gain: 0.06, attack: 0.01 });
    },
    notify(t) { tone(t, { freq: 1250, glideTo: 940, dur: 0.09, gain: 0.09, attack: 0.004 }); },
  };

  return {
    names: Object.keys(SOUNDS),
    play(name, opts = {}) {
      if (mute || !SOUNDS[name]) return;
      try {
        if (!ensure() || ctx.state !== 'running' && !(ctx instanceof (globalThis.OfflineAudioContext || Object))) return;
        SOUNDS[name](ctx.currentTime + 0.005 + (opts.delay || 0), opts);
      } catch { /* never break the table for a sound */ }
    },
    unlock() {
      try { if (ensure() && ctx.state === 'suspended') ctx.resume?.(); } catch { /* ignore */ }
    },
    setVolume(v) {
      vol = clamp(v);
      try { if (master) master.gain.setTargetAtTime(mute ? 0 : vol * 0.85, ctx.currentTime, 0.03); } catch { /* ignore */ }
    },
    setMuted(b) {
      mute = !!b;
      try { if (master) master.gain.setTargetAtTime(mute ? 0 : vol * 0.85, ctx.currentTime, 0.03); } catch { /* ignore */ }
    },
    get volume() { return vol; },
    get muted() { return mute; },
  };
}
