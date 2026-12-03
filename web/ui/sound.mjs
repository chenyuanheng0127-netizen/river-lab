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

  function safeDisc(...nodes) {
    for (const n of nodes) {
      try { n?.disconnect?.(); } catch { /* ignore */ }
    }
  }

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
    const dest = out(pan);
    src.connect(f); f.connect(g); g.connect(dest);
    src.start(t, Math.random() * 0.8); src.stop(t + dur + 0.02);
    src.onended = () => safeDisc(src, f, g, dest !== master ? dest : null);
  }

  function tone(t, { freq = 440, type = 'sine', dur = 0.2, gain = 0.15, attack = 0.005, glideTo = null, glideDur = null, pan = 0 }) {
    const o = ctx.createOscillator();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (glideTo) o.frequency.exponentialRampToValueAtTime(glideTo, t + (glideDur || dur));
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + Math.min(attack, dur * 0.5));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    const dest = out(pan);
    o.connect(g); g.connect(dest);
    o.start(t); o.stop(t + dur + 0.02);
    o.onended = () => safeDisc(o, g, dest !== master ? dest : null);
  }

  function glassChime(t, { freq, dur, gain, h2 = 0.22, h3 = 0.08, strike = 0.024, shimmer = 0 }) {
    tone(t, { freq, dur, gain, attack: 0.004 });
    if (shimmer) tone(t, { freq: freq * 1.0018, dur: dur * 0.92, gain: gain * shimmer, attack: 0.008 });
    tone(t, { freq: freq * 2.001, dur: Math.min(dur * 0.48, 0.22), gain: gain * h2, attack: 0.003 });
    tone(t, { freq: freq * 3.004, dur: Math.min(dur * 0.22, 0.085), gain: gain * h3, attack: 0.002 });
    burst(t, { dur: 0.007, type: 'bandpass', freq: Math.min(4800, freq * 2.1), q: 3.6, gain: strike, attack: 0.001 });
  }

  function clack(t, level = 1, pan = 0) {
    const f = rand(3000, 4600);
    burst(t, { dur: rand(0.03, 0.05), freq: f, q: rand(5, 9), gain: 0.32 * level, pan });
    tone(t, { freq: f * rand(0.62, 0.7), type: 'sine', dur: rand(0.03, 0.05), gain: 0.07 * level, pan });
    tone(t, { freq: f * rand(1.15, 1.3), type: 'triangle', dur: 0.025, gain: 0.04 * level, pan });
    burst(t + 0.004, { dur: 0.02, type: 'lowpass', freq: 900, q: 0.7, gain: 0.08 * level, pan });
  }

  const SOUNDS = {
    arm_deal(t, o) {
      // Brass solenoid seats, then a quiet motor glides the card out of its shoe.
      tone(t, { freq: 1380, glideTo: 960, dur: 0.035, gain: 0.035, type: 'triangle', pan: o.pan });
      tone(t + 0.012, { freq: 210, glideTo: 330, dur: 0.14, gain: 0.035, attack: 0.025, pan: o.pan });
      burst(t + 0.025, { dur: 0.095, freq: 2400, sweepTo: 1400, q: 0.8, gain: 0.18, attack: 0.008, pan: o.pan });
      burst(t + 0.12, { dur: 0.025, type: 'lowpass', freq: 660, gain: 0.1, pan: o.pan });
    },
    wire_thud(t) {
      tone(t, { freq: 96, glideTo: 29, dur: 0.48, gain: 0.19, attack: 0.007 });
      tone(t, { freq: 238, glideTo: 120, dur: 0.16, gain: 0.055, type: 'triangle' });
      burst(t, { dur: 0.07, freq: 540, q: 2.8, gain: 0.11, attack: 0.003 });
    },
    ios_tap(t) {
      tone(t, { freq: 1150, glideTo: 720, dur: 0.023, gain: 0.032, attack: 0.001 });
      burst(t, { dur: 0.009, freq: 2450, q: 1.8, gain: 0.025, attack: 0.001 });
    },
    deal(t, o) {
      burst(t, { dur: rand(0.08, 0.11), freq: rand(2300, 3000), q: 0.8, gain: 0.75, attack: 0.006, pan: o.pan, sweepTo: 1600 });
      burst(t + 0.085, { dur: 0.03, type: 'lowpass', freq: 700, q: 0.8, gain: 0.3, pan: o.pan });
    },
    card(t, o = {}) { SOUNDS.deal(t, o); },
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
    // Authentic iOS 18 tactile audio & Polaroid shutter
    ios_notif(t) {
      glassChime(t, { freq: 1046.50, dur: 0.34, gain: 0.070, h2: 0.22, h3: 0.075, strike: 0.016 });
      glassChime(t + 0.095, { freq: 1567.98, dur: 0.45, gain: 0.084, h2: 0.21, h3: 0.07, strike: 0.019, shimmer: 0.16 });
    },
    ios_send(t) {
      // Crisp, airy upward swoosh without harsh highpass whistle
      const j = rand(0.98, 1.024);
      burst(t, { dur: 0.094, type: 'bandpass', freq: 980 * j, sweepTo: 3150 * j, q: 1.15, gain: 0.068, attack: 0.016, pan: 0.08 });
      burst(t + 0.022, { dur: 0.062, type: 'bandpass', freq: 3350 * j, sweepTo: 4550 * j, q: 1.45, gain: 0.020, attack: 0.014, pan: 0.12 });
      tone(t + 0.006, { freq: 390 * j, glideTo: 920 * j, glideDur: 0.068, dur: 0.086, gain: 0.054, attack: 0.008, pan: 0.06 });
      tone(t + 0.010, { freq: 780 * j, glideTo: 1640 * j, glideDur: 0.060, dur: 0.070, gain: 0.014, attack: 0.008, pan: 0.10 });
    },
    ios_recv(t) {
      // Warm dual-tone glass waterdrop (rounded settling pop, distinct from upward send whoosh)
      const j = rand(0.985, 1.02);
      tone(t, { freq: 560 * j, glideTo: 620 * j, glideDur: 0.022, dur: 0.056, gain: 0.052, attack: 0.003, pan: -0.06 });
      tone(t + 0.022, { freq: 865 * j, glideTo: 905 * j, glideDur: 0.018, dur: 0.115, gain: 0.072, attack: 0.004, pan: -0.04 });
      tone(t + 0.022, { freq: 1730 * j, glideTo: 1810 * j, glideDur: 0.016, dur: 0.058, gain: 0.017, attack: 0.003, pan: -0.04 });
      burst(t + 0.021, { dur: 0.009, type: 'bandpass', freq: 2050 * j, q: 3.2, gain: 0.018, attack: 0.001, pan: -0.04 });
    },
    ios_type(t, o = {}) {
      // Soft-rubber glass keyboard tap with natural per-finger pitch, velocity & stereo micro-jitter
      const pitch = rand(0.91, 1.10);
      const vel = rand(0.76, 1.14) * (Number.isFinite(o?.velocity) ? o.velocity : 1);
      const pan = Number.isFinite(o?.pan) ? o.pan : rand(-0.12, 0.12);
      burst(t, { dur: rand(0.007, 0.010), type: 'bandpass', freq: 1480 * pitch, q: rand(1.9, 2.6), gain: 0.044 * vel, attack: 0.0008, pan });
      burst(t, { dur: 0.005, type: 'bandpass', freq: 3350 * pitch, q: 3.1, gain: 0.014 * vel, attack: 0.0006, pan });
      tone(t, { freq: 255 * pitch, glideTo: 185 * pitch, glideDur: 0.011, dur: 0.015, gain: 0.019 * vel, attack: 0.001, pan });
    },
    ios_key(t, o = {}) {
      SOUNDS.ios_type(t, o);
    },
    ios_pay(t) {
      glassChime(t, { freq: 1318.51, dur: 0.22, gain: 0.072, h2: 0.22, h3: 0.07, strike: 0.018 });
      glassChime(t + 0.088, { freq: 1661.22, dur: 0.415, gain: 0.092, h2: 0.22, h3: 0.08, strike: 0.022 });
    },
    chip_stack(t) {
      SOUNDS.ios_pay(t);
    },
    ios_lock(t) {
      burst(t, { dur: 0.012, type: 'bandpass', freq: 3600, q: 2.2, gain: 0.16, attack: 0.001 });
      tone(t, { freq: 920, glideTo: 340, dur: 0.024, gain: 0.065, attack: 0.001, type: 'triangle' });
      burst(t + 0.011, { dur: 0.01, type: 'highpass', freq: 4500, q: 0.9, gain: 0.09, attack: 0.001 });
    },
    ios_ring(t) {
      for (const dt of [0, 0.24]) {
        glassChime(t + dt, { freq: 1174.66, dur: 0.22, gain: 0.055, shimmer: 0.25 });
        glassChime(t + dt + 0.09, { freq: 1479.98, dur: 0.26, gain: 0.052, shimmer: 0.25 });
      }
    },
    camera_shutter(t) {
      burst(t, { dur: 0.016, type: 'bandpass', freq: 3750, q: 1.8, gain: 0.24, attack: 0.001 });
      tone(t, { freq: 245, glideTo: 95, dur: 0.032, gain: 0.09, attack: 0.001, type: 'triangle' });
      burst(t + 0.038, { dur: 0.018, type: 'bandpass', freq: 2900, q: 1.5, gain: 0.18, attack: 0.001, sweepTo: 1800 });
      tone(t + 0.038, { freq: 520, glideTo: 220, dur: 0.028, gain: 0.045, attack: 0.001 });
      burst(t + 0.038, { dur: 0.036, type: 'lowpass', freq: 650, q: 0.8, gain: 0.07, attack: 0.002 });
    },
    ...(() => {
      // A line signal holds its level until key-up. Percussive table sounds use tone's decay.
      function lineTone(t, freq, dur, gain) {
        const osc = ctx.createOscillator(), amp = ctx.createGain();
        osc.type = 'sine'; osc.frequency.setValueAtTime(freq, t);
        amp.gain.setValueAtTime(0, t);
        amp.gain.linearRampToValueAtTime(gain, t + 0.004);
        amp.gain.setValueAtTime(gain, t + dur - 0.006);
        amp.gain.linearRampToValueAtTime(0, t + dur);
        osc.connect(amp); amp.connect(master);
        osc.start(t); osc.stop(t + dur);
        osc.onended = () => safeDisc(osc, amp);
      }
      return {
        dtmf(t, opts = {}) {
          const key = String(opts.key ?? opts.digit ?? (typeof opts === 'object' ? '5' : opts));
          const i = '123456789*0#'.indexOf(key);
          if (key.length !== 1 || i < 0) return;
          for (const freq of [[697,770,852,941][Math.floor(i / 3)], [1209,1336,1477][i % 3]]) {
            lineTone(t, freq, 0.11, 0.065);
          }
        },
        sit_disconnected(t) {
          [950,1400,1800].forEach((freq, i) => lineTone(t + i * 0.33, freq, i === 2 ? 0.36 : 0.32, 0.075));
          burst(t + 1.03, { freq: 1350, dur: 0.04, gain: 0.025 });
        },
      };
    })(),
    timer_48s_pip(t) {
      tone(t, { freq: 2048, dur: 0.018, gain: 0.04 });
      tone(t + 0.20, { freq: 2730, dur: 0.028, gain: 0.065 });
    },
    faraday_seal(t) {
      tone(t, { freq: 110, glideTo: 38, dur: 0.14, gain: 0.14 });
      burst(t, { freq: 3800, sweepTo: 220, dur: 0.18, gain: 0.11 });
    },
    faraday_open(t) {
      burst(t, { type: 'highpass', freq: 2600, dur: 0.09, gain: 0.09 });
      [0.10,0.24,0.35,0.435,0.505].forEach((dt,i) => (i % 2 ? SOUNDS.ios_recv : SOUNDS.ios_notif)(t + dt));
    },
    faraday_unseal_avalanche(t) { SOUNDS.faraday_open(t); },
    camera_focus_pip(t) {
      tone(t, { freq: 1760, dur: 0.025, gain: 0.04 });
      tone(t + 0.045, { freq: 2349.3, dur: 0.035, gain: 0.045 });
    },
    camera_zoom_detent(t) {
      burst(t, { type: 'highpass', freq: 4800, dur: 0.006, gain: 0.05 });
      tone(t, { freq: 1400, glideTo: 600, dur: 0.01, gain: 0.025 });
    },
    notebook_page(t) {
      burst(t, { freq: 1600, sweepTo: 2900, dur: 0.14, attack: 0.04, gain: 0.09 });
      burst(t + 0.085, { freq: 1230, sweepTo: 420, dur: 0.10, gain: 0.045 });
    },
    notebook_page_turn(t) { SOUNDS.notebook_page(t); },
    pen_sketch(t) {
      for (const dt of [0,0.061,0.104]) burst(t + dt, { freq: 2150, sweepTo: 1350, q: 2, dur: 0.045, gain: 0.045 });
    },
    ghost_chip_clink(t) {
      clack(t, 0.85);
      glassChime(t + 0.009, { freq: 2180, dur: 0.52, gain: 0.055, shimmer: 0.2 });
    },
    radiator_tap(t, { taps } = {}) {
      // The default spells C (-.-.). Explicit counts are Hal's one/two/three knock replies.
      const marks = taps == null ? [3,1,3,1] : Array(Math.min(3, Math.max(1, Math.trunc(taps) || 1))).fill(1);
      let at = t;
      for (const units of marks) {
        for (const [i, freq] of [1840,2715,3980].entries()) {
          tone(at, { freq, dur: units === 3 ? 0.38 : 0.13, gain: 0.075 / (i + 1), attack: 0.001 });
          tone(at + 0.054, { freq, dur: 0.38, gain: 0.018 / (i + 1) });
        }
        at += units * 0.095 + 0.095;
      }
    },
    ios_send_fail(t) {
      tone(t, { freq: 312, type: 'triangle', dur: 0.11, gain: 0.09 });
      tone(t + 0.11, { freq: 248, glideTo: 185, type: 'triangle', dur: 0.24, gain: 0.11 });
      tone(t + 0.12, { freq: 68, dur: 0.08, gain: 0.12 });
    },
    ios_backspace_tick(t, o = {}) {
      // Lower-pitched damped rubber delete key; subtly tightens & softens across hold-repeat streaks
      const streak = Math.max(0, Number(o?.streak ?? o?.repeatIndex ?? 0));
      const durScale = Math.max(0.74, 1 - streak * 0.035);
      const streakGain = Math.max(0.68, 1 - streak * 0.03);
      const pitch = rand(0.93, 1.07);
      const vel = rand(0.82, 1.10) * streakGain;
      const pan = Number.isFinite(o?.pan) ? o.pan : rand(0.08, 0.18);
      burst(t, { dur: 0.010 * durScale, type: 'bandpass', freq: 1020 * pitch, q: rand(2.0, 2.7), gain: 0.040 * vel, attack: 0.001, pan });
      tone(t, { freq: 192 * pitch, glideTo: 126 * pitch, glideDur: 0.014 * durScale, dur: 0.020 * durScale, gain: 0.026 * vel, attack: 0.001, pan });
      burst(t + 0.002, { dur: 0.012 * durScale, type: 'lowpass', freq: 720, q: 0.8, gain: 0.015 * vel, attack: 0.001, pan });
    },
    wifi_handshake(t) {
      [660,990,1320].forEach((freq,i) => tone(t + i * 0.046, { freq, dur: 0.065, gain: 0.045 }));
    },
    relay_latch(t) {
      clack(t, 0.7); clack(t + 0.058, 0.3);
      tone(t, { freq: 180, glideTo: 92, dur: 0.06, gain: 0.075 });
      burst(t + 0.08, { freq: 1200, dur: 0.22, gain: 0.04 });
    },
    desert_voicemail_bed(t) {
      burst(t, { freq: 950, sweepTo: 620, q: 1.4, dur: 1.1, attack: 0.25, gain: 0.075 });
      for (const dt of [0.16,0.53]) burst(t + dt, { freq: 2400, sweepTo: 800, dur: 0.16, gain: 0.06 });
    },
    ledger_alert(t) {
      tone(t, { freq: 440, dur: 0.12, type: 'triangle', gain: 0.055 });
      tone(t + 0.10, { freq: 329.63, dur: 0.22, gain: 0.065 });
    },
    cipher_unlock(t) {
      clack(t, 0.65);
      glassChime(t + 0.018, { freq: 1174.66, dur: 0.18, gain: 0.06 });
    },
    lock_click_open(t) { SOUNDS.cipher_unlock(t); },
    ios_error_buzz(t) {
      for (const dt of [0,0.075,0.15]) tone(t + dt, { freq: 82, dur: 0.05, gain: 0.14 });
    },
    medal_unlock(t, o = {}) {
      // Crisp 8-bit chiptune arpeggio scaled by prestige tier; pure oscillator synthesis
      // routed through master gain (zero looping AudioBufferSourceNodes, T3-04 spy safe).
      const tier = String(o?.tier || 'bronze').toLowerCase();
      const specs = {
        bronze: {
          notes: [523.25, 659.25, 783.99],
          step: 0.072,
          tail: 0.28,
          sqGain: 0.044,
          triGain: 0.042,
          sparkle: 1,
        },
        silver: {
          notes: [587.33, 739.99, 880.00, 1174.66],
          step: 0.068,
          tail: 0.34,
          sqGain: 0.048,
          triGain: 0.046,
          sparkle: 2,
        },
        gold: {
          notes: [523.25, 659.25, 783.99, 987.77, 1046.50],
          step: 0.064,
          tail: 0.42,
          sqGain: 0.054,
          triGain: 0.050,
          sparkle: 3,
        },
        diamond: {
          notes: [659.25, 830.61, 987.77, 1244.51, 1318.51],
          step: 0.060,
          tail: 0.48,
          sqGain: 0.052,
          triGain: 0.056,
          sparkle: 4,
          crystal: true,
        },
        prismatic: {
          notes: [523.25, 659.25, 783.99, 1046.50, 1318.51, 1567.98],
          step: 0.058,
          tail: 0.56,
          sqGain: 0.056,
          triGain: 0.058,
          sparkle: 5,
          crystal: true,
          royal: true,
        },
      };
      const cfg = specs[tier] || specs.bronze;
      const lastIdx = cfg.notes.length - 1;
      cfg.notes.forEach((freq, i) => {
        const at = t + i * cfg.step;
        const isLast = i === lastIdx;
        const dur = isLast ? cfg.tail : cfg.step * 1.45;
        // Primary 8-bit square lead
        tone(at, { freq, type: 'square', dur, gain: cfg.sqGain * (isLast ? 1.08 : 0.92), attack: 0.003 });
        // Warm triangle sub-octave / body
        tone(at, { freq: freq * 0.5, type: 'triangle', dur: dur * 1.05, gain: cfg.triGain, attack: 0.004 });
        // Crystalline harmonic shimmer for diamond / prismatic
        if (cfg.crystal) {
          tone(at + 0.012, { freq: freq * 2, type: 'triangle', dur: Math.min(0.18, dur * 0.68), gain: 0.022, attack: 0.002 });
        }
      });
      // Subtle high metallic pixel-sparkle pips at the crest of the fanfare
      const apexT = t + lastIdx * cfg.step;
      const apexF = cfg.notes[lastIdx];
      for (let s = 0; s < cfg.sparkle; s++) {
        const st = apexT + 0.02 + s * 0.042;
        const sf = apexF * (s % 2 === 0 ? 2 : 2.5);
        tone(st, { freq: Math.min(4800, sf), type: 'sine', dur: 0.085, gain: 0.018 / (1 + s * 0.25), attack: 0.002 });
      }
      // Triumphant harmonic chord sustain for prismatic grand slam
      if (cfg.royal) {
        tone(apexT, { freq: 523.25, type: 'triangle', dur: 0.58, gain: 0.045, attack: 0.006 });
        tone(apexT, { freq: 1046.50, type: 'square', dur: 0.50, gain: 0.030, attack: 0.005 });
      }
    },
  };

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

  const lastKeyAt = new Map();
  const MIN_GAP_SEC = { ios_key: 0.032, ios_type: 0.032, ios_backspace_tick: 0.025 };
  function shouldThrottle(name, schedTime, opts) {
    if (opts?.force) return false;
    const minGap = MIN_GAP_SEC[name];
    if (!minGap) return false;
    const bucket = name === 'ios_type' ? 'ios_key' : name;
    const prev = lastKeyAt.get(bucket) ?? -Infinity;
    if (schedTime - prev < minGap) return true;
    lastKeyAt.set(bucket, schedTime);
    return false;
  }

  return {
    names: Object.keys(SOUNDS),
    play(name, opts = {}) {
      if (mute || !SOUNDS[name]) return;
      try {
        if (!ensure()) return;
        const isOffline = typeof globalThis.OfflineAudioContext === 'function' && ctx instanceof globalThis.OfflineAudioContext;
        if (ctx.state === 'running' || isOffline) {
          const sched = ctx.currentTime + 0.005 + (opts.delay || 0);
          if (shouldThrottle(name, sched, opts)) return;
          SOUNDS[name](sched, opts);
          return;
        }
        ctx.resume?.()?.then?.(() => {
          if (!mute && ctx && ctx.state === 'running') {
            const sched = ctx.currentTime + 0.005 + (opts.delay || 0);
            if (shouldThrottle(name, sched, opts)) return;
            SOUNDS[name](sched, opts);
          }
        });
      } catch { /* never break the table for a sound */ }
    },
    unlock() {
      try {
        if (!ensure()) return;
        if (ctx.state !== 'running') {
          wakeWebKitAudio();
          ctx.resume?.();
        }
      } catch { /* ignore */ }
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
