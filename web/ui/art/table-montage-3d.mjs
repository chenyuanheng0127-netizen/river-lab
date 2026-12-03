// Three.js r170 PBR Poker & Casino Cinematography Engine for River Lab Chapter 1-2 Montage.
// Pure photorealistic props, casino architecture, high-DPI 3D playing cards, hand-jittered
// California clay/ceramic poker chips, acrylic chip racks, mustard-strapped $100 cash bricks,
// low-back tucked leather chairs (<= 0.86m), sweating ice-water cup, and warm dual chandeliers.
// Zero human mannequins and zero overlapping 2D HUD callout pills.

import * as THREE from '../../vendor/three/three.module.min.js';

const TAU = Math.PI * 2;
const FELT_Y = 0.82;
const TABLE_STRETCH_X = 1.56;
const TABLE_RADIUS = 0.90;
const FELT_SCALE = 0.872;
const FELT_RX = TABLE_RADIUS * TABLE_STRETCH_X * FELT_SCALE;
const FELT_RZ = TABLE_RADIUS * FELT_SCALE;

const CARD_W = 0.064;
const CARD_D = 0.090;
const CARD_THICK = 0.0011;
const CHIP_R = 0.0215;
const CHIP_H = 0.0040;

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const clamp01 = v => clamp(v, 0, 1);
const lerp = (a, b, t) => a + (b - a) * t;
const smoothstep = (e0, e1, x) => {
  const t = clamp01((x - e0) / Math.max(1e-6, e1 - e0));
  return t * t * (3 - 2 * t);
};
const easeInOutCubic = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function lerpVec3(a, b, t) {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}

/** Deterministic PRNG so chip stack micro-jitter and ice placement never flicker. */
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Seat angles around the oval table (North = pi reserved for dealer chip tray). */
function seatAngle(seatIdx) {
  const angles = [
    0.0,             // 0: South (Hero)
    -0.23 * Math.PI, // 1: SW
    -0.48 * Math.PI, // 2: West
    -0.71 * Math.PI, // 3: NW
    -0.87 * Math.PI, // 4: NW-across (Villain)
    0.86 * Math.PI,  // 5: NE-across
    0.63 * Math.PI,  // 6: East
    0.34 * Math.PI,  // 7: SE
  ];
  return angles[((seatIdx % 8) + 8) % 8];
}

function ovalPoint(angle, radiusScale = 1.0, y = FELT_Y) {
  const rx = TABLE_RADIUS * TABLE_STRETCH_X * radiusScale;
  const rz = TABLE_RADIUS * radiusScale;
  return [Math.sin(angle) * rx, y, Math.cos(angle) * rz];
}

/** Tracks every BufferGeometry, Material, and Texture for deterministic GPU disposal. */
function createResourceRegistry() {
  const geos = new Set();
  const mats = new Set();
  const texs = new Set();
  return {
    geo(g) {
      if (g) geos.add(g);
      return g;
    },
    mat(m) {
      if (m) mats.add(m);
      return m;
    },
    tex(t) {
      if (t) texs.add(t);
      return t;
    },
    disposeAll() {
      for (const g of geos) g.dispose();
      for (const m of mats) m.dispose();
      for (const t of texs) t.dispose();
      geos.clear();
      mats.clear();
      texs.clear();
    },
  };
}

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

// ---------------------------------------------------------------------------
// High-DPI Procedural CanvasTextures (Cards, Chips, Felt, Wood, Carpet, Cash)
// ---------------------------------------------------------------------------

function drawSuitPath(ctx, suit, cx, cy, size) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.beginPath();
  if (suit === 's') {
    const r = size * 0.46;
    ctx.moveTo(0, -r * 1.15);
    ctx.bezierCurveTo(r * 0.95, -r * 0.25, r * 1.15, r * 0.45, r * 0.45, r * 0.62);
    ctx.bezierCurveTo(r * 0.18, r * 0.68, r * 0.08, r * 0.45, r * 0.14, r * 0.95);
    ctx.lineTo(-r * 0.14, r * 0.95);
    ctx.bezierCurveTo(-r * 0.08, r * 0.45, -r * 0.18, r * 0.68, -r * 0.45, r * 0.62);
    ctx.bezierCurveTo(-r * 1.15, r * 0.45, -r * 0.95, -r * 0.25, 0, -r * 1.15);
  } else if (suit === 'h') {
    const r = size * 0.46;
    ctx.moveTo(0, r * 0.95);
    ctx.bezierCurveTo(-r * 1.15, r * 0.22, -r * 1.12, -r * 0.78, -r * 0.44, -r * 0.82);
    ctx.bezierCurveTo(-r * 0.14, -r * 0.84, 0, -r * 0.52, 0, -r * 0.38);
    ctx.bezierCurveTo(0, -r * 0.52, r * 0.14, -r * 0.84, r * 0.44, -r * 0.82);
    ctx.bezierCurveTo(r * 1.12, -r * 0.78, r * 1.15, r * 0.22, 0, r * 0.95);
  } else if (suit === 'd') {
    const rx = size * 0.39;
    const ry = size * 0.54;
    ctx.moveTo(0, -ry);
    ctx.quadraticCurveTo(rx * 0.48, -ry * 0.32, rx, 0);
    ctx.quadraticCurveTo(rx * 0.48, ry * 0.32, 0, ry);
    ctx.quadraticCurveTo(-rx * 0.48, ry * 0.32, -rx, 0);
    ctx.quadraticCurveTo(-rx * 0.48, -ry * 0.32, 0, -ry);
  } else {
    const r = size * 0.24;
    ctx.arc(0, -r * 1.05, r * 0.96, 0, TAU);
    ctx.moveTo(-r * 0.92 + r * 0.94, r * 0.25);
    ctx.arc(-r * 0.92, r * 0.25, r * 0.94, 0, TAU);
    ctx.moveTo(r * 0.92 + r * 0.94, r * 0.25);
    ctx.arc(r * 0.92, r * 0.25, r * 0.94, 0, TAU);
    ctx.moveTo(0, 0);
    ctx.lineTo(r * 0.44, r * 1.95);
    ctx.lineTo(-r * 0.44, r * 1.95);
    ctx.closePath();
  }
  ctx.fill();
  ctx.restore();
}

function createTextureFactory(reg, maxAniso) {
  const aniso = Math.min(4, Math.max(1, maxAniso || 1));
  const cardCache = new Map();
  const chipSideCache = new Map();
  const chipTopCache = new Map();
  const feltCache = new Map();
  const leatherCache = new Map();
  const woodCache = new Map();
  const carpetCache = new Map();
  let cardBackTex = null;
  let dealerPuckTex = null;
  let cashTextures = null;
  let condensationTex = null;

  function configureColorTex(canvas, repeat = false) {
    const tex = reg.tex(new THREE.CanvasTexture(canvas));
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = aniso;
    if (repeat) {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
    }
    return tex;
  }

  function getCardFaceTexture(code) {
    if (cardCache.has(code)) return cardCache.get(code);
    const W = 256;
    const H = 360;
    const canvas = makeCanvas(W, H);
    const ctx = canvas.getContext('2d');

    const rawRank = code.slice(0, -1).toUpperCase();
    const rank = rawRank === 'T' ? '10' : rawRank;
    const suit = code.slice(-1).toLowerCase();
    const isRed = suit === 'h' || suit === 'd';
    const ink = isRed ? '#c62420' : '#0e1016';

    // Warm ivory linen stock (clean readability without clipping under focused tungsten pool)
    ctx.fillStyle = '#f6f1e6';
    ctx.fillRect(0, 0, W, H);
    const grad = ctx.createRadialGradient(W * 0.5, H * 0.45, 18, W * 0.5, H * 0.5, H * 0.72);
    grad.addColorStop(0, 'rgba(255, 253, 248, 0.55)');
    grad.addColorStop(1, 'rgba(228, 218, 200, 0.48)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Subtle linen weave texture
    ctx.strokeStyle = 'rgba(175, 160, 134, 0.08)';
    ctx.lineWidth = 1;
    for (let y = 2; y < H; y += 4) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    // Crisp rounded inner border
    ctx.strokeStyle = 'rgba(182, 164, 132, 0.42)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(10, 10, W - 20, H - 20, 14);
    ctx.stroke();

    const drawCornerIndex = (flipped) => {
      ctx.save();
      if (flipped) {
        ctx.translate(W, H);
        ctx.rotate(Math.PI);
      }
      ctx.fillStyle = ink;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      if (rank === '10') {
        ctx.font = '800 50px "Georgia", "Times New Roman", serif';
        ctx.save();
        ctx.translate(36, 44);
        ctx.scale(0.84, 1.0);
        ctx.fillText('10', 0, 0);
        ctx.restore();
      } else {
        ctx.font = '800 54px "Georgia", "Times New Roman", serif';
        ctx.fillText(rank, 35, 44);
      }
      drawSuitPath(ctx, suit, 35, 88, 30);
      ctx.restore();
    };

    drawCornerIndex(false);
    drawCornerIndex(true);

    // Center court medallion / large readable suit emblem for macro & dolly camera angles
    const isCourt = rank === 'A' || rank === 'K' || rank === 'Q' || rank === 'J';
    ctx.save();
    ctx.strokeStyle = isRed ? 'rgba(198, 40, 36, 0.24)' : 'rgba(22, 24, 31, 0.20)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(58, 72, W - 116, H - 144, 12);
    ctx.stroke();

    if (isCourt) {
      ctx.fillStyle = isRed ? 'rgba(198, 40, 36, 0.06)' : 'rgba(22, 24, 31, 0.05)';
      ctx.fillRect(60, 74, W - 120, H - 148);
      ctx.fillStyle = '#c5a055';
      ctx.strokeStyle = '#c5a055';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(64, 78, W - 128, H - 156, 9);
      ctx.stroke();
    }

    ctx.fillStyle = ink;
    drawSuitPath(ctx, suit, W * 0.5, H * 0.5, isCourt && rank === 'A' ? 112 : 94);

    if (rank !== 'A') {
      ctx.fillStyle = isRed ? 'rgba(198, 40, 36, 0.14)' : 'rgba(22, 24, 31, 0.12)';
      ctx.font = '900 44px "Georgia", serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(rank, W * 0.5, H * 0.27);
      ctx.fillText(rank, W * 0.5, H * 0.73);
    }
    ctx.restore();

    const tex = configureColorTex(canvas, false);
    cardCache.set(code, tex);
    return tex;
  }

  function getCardBackTexture() {
    if (cardBackTex) return cardBackTex;
    const W = 256;
    const H = 360;
    const canvas = makeCanvas(W, H);
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#faf6ed';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#7e1a22';
    ctx.beginPath();
    ctx.roundRect(12, 12, W - 24, H - 24, 12);
    ctx.fill();

    ctx.strokeStyle = '#d9b86c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(18, 18, W - 36, H - 36, 9);
    ctx.stroke();

    // Diamond lattice casino back pattern
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(22, 22, W - 44, H - 44, 7);
    ctx.clip();
    ctx.strokeStyle = 'rgba(226, 192, 114, 0.44)';
    ctx.lineWidth = 1.4;
    const step = 18;
    for (let x = -H; x < W + H; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + H, H);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x, H);
      ctx.lineTo(x + H, 0);
      ctx.stroke();
    }
    ctx.fillStyle = '#68131a';
    ctx.strokeStyle = '#e0bf73';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(W / 2, H / 2, 34, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#e0bf73';
    drawSuitPath(ctx, 's', W / 2, H / 2, 30);
    ctx.restore();

    cardBackTex = configureColorTex(canvas, false);
    return cardBackTex;
  }

  function getChipSideTexture(spec) {
    const key = `${spec.base}|${spec.spot}|${spec.spot2}`;
    if (chipSideCache.has(key)) return chipSideCache.get(key);
    const W = 256;
    const H = 32;
    const canvas = makeCanvas(W, H);
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = spec.base;
    ctx.fillRect(0, 0, W, H);

    // Subtle clay rim bevel shading top & bottom
    const shade = ctx.createLinearGradient(0, 0, 0, H);
    shade.addColorStop(0, 'rgba(255,255,255,0.16)');
    shade.addColorStop(0.22, 'rgba(0,0,0,0)');
    shade.addColorStop(0.78, 'rgba(0,0,0,0)');
    shade.addColorStop(1, 'rgba(0,0,0,0.28)');
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, W, H);

    // 6 contrasting California clay edge-spots (wrap cleanly around seam at 0/256)
    const spots = 6;
    const spotW = 18;
    const centerW = 6;
    for (let i = 0; i <= spots; i++) {
      const cx = (i / spots) * W;
      ctx.fillStyle = spec.spot;
      ctx.fillRect(cx - spotW / 2, 0, spotW, H);
      ctx.fillStyle = spec.spot2;
      ctx.fillRect(cx - centerW / 2, 0, centerW, H);
    }

    const tex = configureColorTex(canvas, true);
    chipSideCache.set(key, tex);
    return tex;
  }

  function getChipTopTexture(spec) {
    const key = `${spec.base}|${spec.spot}|${spec.label}|${spec.venue}`;
    if (chipTopCache.has(key)) return chipTopCache.get(key);
    const S = 256;
    const C = S / 2;
    const canvas = makeCanvas(S, S);
    const ctx = canvas.getContext('2d');

    // Molded clay outer body
    ctx.fillStyle = spec.base;
    ctx.fillRect(0, 0, S, S);

    // 6 outer edge-spot notches matching the side band angles
    for (let i = 0; i < 6; i++) {
      const ang = (i * TAU) / 6;
      ctx.save();
      ctx.translate(C, C);
      ctx.rotate(ang);
      ctx.fillStyle = spec.spot;
      ctx.fillRect(92, -13, 38, 26);
      ctx.fillStyle = spec.spot2;
      ctx.fillRect(96, -4.5, 34, 9);
      ctx.restore();
    }

    // Molded clay rim ticks (hat-and-cane / casino compression ring)
    ctx.save();
    ctx.translate(C, C);
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.24)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 108, 0, TAU);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 2;
    ctx.setLineDash([7, 7]);
    ctx.beginPath();
    ctx.arc(0, 0, 96, 0, TAU);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Recessed inlay disc
    ctx.save();
    ctx.translate(C, C);
    ctx.fillStyle = spec.inlay || '#f5efe1';
    ctx.beginPath();
    ctx.arc(0, 0, 74, 0, TAU);
    ctx.fill();

    ctx.strokeStyle = spec.ring || spec.base;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(0, 0, 67, 0, TAU);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(40, 32, 24, 0.28)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, 58, 0, TAU);
    ctx.stroke();

    // Crisp denomination text
    ctx.fillStyle = spec.text || '#1c1a18';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const fontSize = spec.label.length >= 5 ? 29 : spec.label.length >= 4 ? 33 : 42;
    ctx.font = `800 ${fontSize}px "Georgia", "Times New Roman", serif`;
    ctx.fillText(spec.label, 0, 2);

    // Subtle venue imprint top & bottom inside inlay
    ctx.fillStyle = spec.subText || 'rgba(45, 38, 30, 0.72)';
    ctx.font = '700 10.5px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillText(spec.venue, 0, -34);
    ctx.fillText('LOS ANGELES', 0, 36);
    ctx.restore();

    const tex = configureColorTex(canvas, false);
    chipTopCache.set(key, tex);
    return tex;
  }

  function getFeltTexture(venue) {
    const key = venue.key;
    if (feltCache.has(key)) return feltCache.get(key);
    const W = 1024;
    const H = 640;
    const canvas = makeCanvas(W, H);
    const ctx = canvas.getContext('2d');

    const grad = ctx.createRadialGradient(W * 0.5, H * 0.48, 40, W * 0.5, H * 0.5, W * 0.54);
    grad.addColorStop(0, venue.feltCenter);
    grad.addColorStop(0.68, venue.feltMid);
    grad.addColorStop(1, venue.feltEdge);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Optional championship outer speed-cloth border (Commerce Final Table burgundy-gold rail felt)
    if (venue.outerFeltColor) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, W, H);
      ctx.ellipse(W * 0.5, H * 0.5, W * 0.382, H * 0.382, 0, 0, TAU, true);
      ctx.fillStyle = venue.outerFeltColor;
      ctx.fill('evenodd');
      ctx.strokeStyle = venue.betLine;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.ellipse(W * 0.5, H * 0.5, W * 0.382, H * 0.382, 0, 0, TAU);
      ctx.stroke();
      ctx.restore();
    }

    // Wool micro-weave grain
    const rng = mulberry32(9187);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.025)';
    for (let i = 0; i < 6000; i++) {
      ctx.fillRect(rng() * W, rng() * H, 2, 1);
    }
    ctx.fillStyle = 'rgba(0, 0, 0, 0.04)';
    for (let i = 0; i < 6000; i++) {
      ctx.fillRect(rng() * W, rng() * H, 1, 2);
    }

    // Gold betting oval line + delicate secondary pinstripe
    ctx.save();
    ctx.strokeStyle = venue.betLine;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.ellipse(W * 0.5, H * 0.5, W * 0.352, H * 0.352, 0, 0, TAU);
    ctx.stroke();

    ctx.strokeStyle = venue.betLineSoft;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(W * 0.5, H * 0.5, W * 0.362, H * 0.362, 0, 0, TAU);
    ctx.stroke();

    // Subtle casino center felt watermark
    ctx.fillStyle = venue.watermarkColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 30px "Georgia", "Times New Roman", serif';
    ctx.fillText(venue.watermarkTitle, W * 0.5, H * 0.36);
    ctx.font = '600 14px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillText(venue.watermarkSub, W * 0.5, H * 0.405);
    ctx.restore();

    const tex = configureColorTex(canvas, false);
    feltCache.set(key, tex);
    return tex;
  }

  function getLeatherTexture(baseHex, stitchHex) {
    const key = `${baseHex}|${stitchHex}`;
    if (leatherCache.has(key)) return leatherCache.get(key);
    const W = 512;
    const H = 256;
    const canvas = makeCanvas(W, H);
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, W, H);
    const rng = mulberry32(4112);
    for (let i = 0; i < 4200; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.032)' : 'rgba(0,0,0,0.06)';
      ctx.beginPath();
      ctx.arc(rng() * W, rng() * H, 1 + rng() * 2.2, 0, TAU);
      ctx.fill();
    }

    // Twin upholstery stitch lines along bolster contour
    ctx.strokeStyle = stitchHex;
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 6]);
    for (const sy of [H * 0.44, H * 0.56]) {
      ctx.beginPath();
      ctx.moveTo(0, sy);
      ctx.lineTo(W, sy);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    const tex = configureColorTex(canvas, true);
    tex.repeat.set(8, 1);
    leatherCache.set(key, tex);
    return tex;
  }

  function getWoodTexture(baseHex) {
    if (woodCache.has(baseHex)) return woodCache.get(baseHex);
    const S = 256;
    const canvas = makeCanvas(S, S);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, S, S);
    const rng = mulberry32(7331);
    for (let y = 0; y < S; y += 2) {
      const alpha = 0.04 + 0.08 * rng();
      ctx.fillStyle = y % 4 === 0 ? `rgba(18, 9, 5, ${alpha})` : `rgba(195, 130, 82, ${alpha * 0.45})`;
      ctx.fillRect(0, y, S, 2);
    }
    const tex = configureColorTex(canvas, true);
    tex.repeat.set(3, 1);
    woodCache.set(baseHex, tex);
    return tex;
  }

  function getCarpetTexture(bgHex, accentHex, goldHex) {
    const key = `${bgHex}|${accentHex}|${goldHex}`;
    if (carpetCache.has(key)) return carpetCache.get(key);
    const S = 512;
    const canvas = makeCanvas(S, S);
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, S, S);

    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 10;
    for (let x = 0; x <= S; x += 128) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, S);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, x);
      ctx.lineTo(S, x);
      ctx.stroke();
    }

    // Art Deco cardroom diamonds & subtle gold medallions
    for (let gx = 64; gx < S; gx += 128) {
      for (let gy = 64; gy < S; gy += 128) {
        ctx.save();
        ctx.translate(gx, gy);
        ctx.rotate(Math.PI / 4);
        ctx.strokeStyle = goldHex;
        ctx.lineWidth = 2.5;
        ctx.strokeRect(-32, -32, 64, 64);
        ctx.fillStyle = accentHex;
        ctx.fillRect(-18, -18, 36, 36);
        ctx.restore();
      }
    }

    const tex = configureColorTex(canvas, true);
    tex.repeat.set(10, 10);
    carpetCache.set(key, tex);
    return tex;
  }

  function getDealerPuckTexture() {
    if (dealerPuckTex) return dealerPuckTex;
    const S = 256;
    const C = S / 2;
    const canvas = makeCanvas(S, S);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#f8f4eb';
    ctx.fillRect(0, 0, S, S);
    ctx.strokeStyle = '#181818';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(C, C, 106, 0, TAU);
    ctx.stroke();
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(C, C, 94, 0, TAU);
    ctx.stroke();
    ctx.fillStyle = '#141414';
    ctx.font = '900 42px -apple-system, BlinkMacSystemFont, "Arial Black", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('DEALER', C, C + 2);
    dealerPuckTex = configureColorTex(canvas, false);
    return dealerPuckTex;
  }

  function getCashBrickTextures() {
    if (cashTextures) return cashTextures;

    // Top $100 bill + mustard strap
    const topC = makeCanvas(256, 128);
    const tctx = topC.getContext('2d');
    tctx.fillStyle = '#cbd6bf';
    tctx.fillRect(0, 0, 256, 128);
    tctx.strokeStyle = '#384c35';
    tctx.lineWidth = 4;
    tctx.strokeRect(8, 8, 240, 112);
    tctx.strokeStyle = '#5c7256';
    tctx.lineWidth = 1.5;
    tctx.strokeRect(14, 14, 228, 100);
    tctx.fillStyle = '#2d402b';
    tctx.font = '800 18px "Georgia", serif';
    tctx.fillText('100', 20, 32);
    tctx.fillText('100', 200, 32);
    tctx.fillText('100', 20, 106);
    tctx.fillText('100', 200, 106);
    tctx.beginPath();
    tctx.ellipse(128, 64, 30, 38, 0, 0, TAU);
    tctx.fillStyle = 'rgba(58, 76, 54, 0.25)';
    tctx.fill();
    tctx.strokeStyle = '#384c35';
    tctx.stroke();

    // Mustard-yellow $10,000 currency strap across center
    tctx.fillStyle = '#dca92a';
    tctx.fillRect(98, 0, 60, 128);
    tctx.strokeStyle = '#8b6312';
    tctx.lineWidth = 2;
    tctx.strokeRect(99, 0, 58, 128);
    tctx.fillStyle = '#3d2806';
    tctx.font = '900 13px -apple-system, sans-serif';
    tctx.textAlign = 'center';
    tctx.textBaseline = 'middle';
    tctx.fillText('$10,000', 128, 54);
    tctx.font = '700 10px -apple-system, sans-serif';
    tctx.fillText('100 × $100', 128, 74);

    // Side stacked bill edges + mustard strap continuation
    const sideC = makeCanvas(256, 32);
    const sctx = sideC.getContext('2d');
    sctx.fillStyle = '#d8dfd0';
    sctx.fillRect(0, 0, 256, 32);
    for (let y = 1; y < 32; y += 2) {
      sctx.fillStyle = y % 4 === 1 ? 'rgba(65, 82, 60, 0.22)' : 'rgba(255, 255, 255, 0.28)';
      sctx.fillRect(0, y, 256, 1);
    }
    sctx.fillStyle = '#dca92a';
    sctx.fillRect(98, 0, 60, 32);

    cashTextures = {
      top: configureColorTex(topC, false),
      side: configureColorTex(sideC, false),
    };
    return cashTextures;
  }

  function getCondensationTexture() {
    if (condensationTex) return condensationTex;
    const S = 256;
    const canvas = makeCanvas(S, S);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#383838';
    ctx.fillRect(0, 0, S, S);
    const rng = mulberry32(2026);
    for (let i = 0; i < 420; i++) {
      const x = rng() * S;
      const y = 30 + rng() * (S - 45);
      const r = 1 + rng() * 3.4;
      ctx.fillStyle = i % 3 === 0 ? '#dadada' : '#969696';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TAU);
      ctx.fill();
    }
    const tex = reg.tex(new THREE.CanvasTexture(canvas));
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    condensationTex = tex;
    return tex;
  }

  return {
    getCardFaceTexture,
    getCardBackTexture,
    getChipSideTexture,
    getChipTopTexture,
    getFeltTexture,
    getLeatherTexture,
    getWoodTexture,
    getCarpetTexture,
    getDealerPuckTexture,
    getCashBrickTextures,
    getCondensationTexture,
  };
}

// ---------------------------------------------------------------------------
// Procedural Warm Casino Room PMREM Environment Map
// ---------------------------------------------------------------------------

function buildCasinoEnvMap(renderer) {
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  pmremGenerator.compileEquirectangularShader?.();

  const envScene = new THREE.Scene();
  // Deep Prussian-indigo ambient shell so IBL delivers sharp specular glints without washing out shadows
  envScene.background = new THREE.Color('#070f1a');

  const tmpGeos = [];
  const tmpMats = [];
  const addPanel = (geo, mat, pos, rot = [0, 0, 0]) => {
    tmpGeos.push(geo);
    tmpMats.push(mat);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(...pos);
    mesh.rotation.set(...rot);
    envScene.add(mesh);
  };

  // Compact hot sodium-amber chandelier specular highlights
  const lampMat = new THREE.MeshBasicMaterial({ color: '#f4a940' });
  addPanel(new THREE.SphereGeometry(0.46, 16, 12), lampMat, [-1.4, 4.1, -0.4]);
  addPanel(new THREE.SphereGeometry(0.36, 16, 12), new THREE.MeshBasicMaterial({ color: '#e88b28' }), [1.5, 4.1, 0.3]);

  // Restrained warm amber sconce accents around walls for metallic/leather edge catches
  const sconceMat = new THREE.MeshBasicMaterial({ color: '#c46c1f' });
  for (const [px, pz, ry] of [
    [0, -7, 0],
    [0, 7, Math.PI],
    [-7, 0, Math.PI / 2],
    [7, 0, -Math.PI / 2],
  ]) {
    addPanel(new THREE.PlaneGeometry(2.4, 0.52), sconceMat, [px, 2.2, pz], [0, ry, 0]);
  }

  // Deep Prussian slate floor & cold slate-teal rim bounce panel
  addPanel(
    new THREE.PlaneGeometry(16, 16),
    new THREE.MeshBasicMaterial({ color: '#08111c' }),
    [0, -2.5, 0],
    [-Math.PI / 2, 0, 0],
  );
  addPanel(
    new THREE.PlaneGeometry(4.8, 2.4),
    new THREE.MeshBasicMaterial({ color: '#2b6b88' }),
    [-5.0, 3.2, -5.2],
    [Math.PI / 4, 0.65, 0],
  );

  const envRT = pmremGenerator.fromScene(envScene, 0.04);
  for (const g of tmpGeos) g.dispose();
  for (const m of tmpMats) m.dispose();

  return { pmremGenerator, envRT };
}

// ---------------------------------------------------------------------------
// Shared Parametric 3D Geometry Builders (Oval Tables, Cards, Chips)
// ---------------------------------------------------------------------------

function createOvalDiscGeometry(reg, rx, rz, segs = 64, y = 0) {
  const positions = [0, y, 0];
  const normals = [0, 1, 0];
  const uvs = [0.5, 0.5];
  const indices = [];

  for (let i = 0; i <= segs; i++) {
    const a = (i / segs) * TAU;
    const x = Math.sin(a) * rx;
    const z = Math.cos(a) * rz;
    positions.push(x, y, z);
    normals.push(0, 1, 0);
    uvs.push(0.5 + 0.5 * (x / rx), 0.5 - 0.5 * (z / rz));
  }
  for (let i = 1; i <= segs; i++) {
    indices.push(0, i, i + 1);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  return reg.geo(geo);
}

function createOvalSweepGeometry(reg, stretchX, profilePts, segs = 64) {
  const positions = [];
  const uvs = [];
  const indices = [];
  const pLen = profilePts.length;

  for (let i = 0; i <= segs; i++) {
    const u = i / segs;
    const a = u * TAU;
    const sx = Math.sin(a) * stretchX;
    const cz = Math.cos(a);
    for (let j = 0; j < pLen; j++) {
      const [r, y] = profilePts[j];
      positions.push(sx * r, y, cz * r);
      uvs.push(u, j / Math.max(1, pLen - 1));
    }
  }
  for (let i = 0; i < segs; i++) {
    for (let j = 0; j < pLen - 1; j++) {
      const a = i * pLen + j;
      const b = (i + 1) * pLen + j;
      const c = (i + 1) * pLen + j + 1;
      const d = i * pLen + j + 1;
      indices.push(a, b, d, b, c, d);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return reg.geo(geo);
}

function createRoundedCardGeometries(reg) {
  const hw = CARD_W / 2;
  const hd = CARD_D / 2;
  const cr = 0.004;

  const shape = new THREE.Shape();
  shape.moveTo(-hw + cr, -hd);
  shape.lineTo(hw - cr, -hd);
  shape.quadraticCurveTo(hw, -hd, hw, -hd + cr);
  shape.lineTo(hw, hd - cr);
  shape.quadraticCurveTo(hw, hd, hw - cr, hd);
  shape.lineTo(-hw + cr, hd);
  shape.quadraticCurveTo(-hw, hd, -hw, hd - cr);
  shape.lineTo(-hw, -hd + cr);
  shape.quadraticCurveTo(-hw, -hd, -hw + cr, -hd);

  // Top face (+Y) with normalized [0..1] planar UVs
  const topGeo = new THREE.ShapeGeometry(shape, 4);
  topGeo.rotateX(-Math.PI / 2);
  topGeo.translate(0, CARD_THICK / 2, 0);
  const topPos = topGeo.attributes.position;
  const topUv = topGeo.attributes.uv;
  for (let i = 0; i < topPos.count; i++) {
    topUv.setXY(i, topPos.getX(i) / CARD_W + 0.5, -topPos.getZ(i) / CARD_D + 0.5);
  }
  topUv.needsUpdate = true;

  // Bottom face (-Y)
  const botGeo = new THREE.ShapeGeometry(shape, 4);
  botGeo.rotateX(Math.PI / 2);
  botGeo.translate(0, -CARD_THICK / 2, 0);
  const botPos = botGeo.attributes.position;
  const botUv = botGeo.attributes.uv;
  for (let i = 0; i < botPos.count; i++) {
    botUv.setXY(i, botPos.getX(i) / CARD_W + 0.5, botPos.getZ(i) / CARD_D + 0.5);
  }
  botUv.needsUpdate = true;

  // Ivory edge wall strip
  const pts = shape.getPoints(4);
  const rimPos = [];
  const rimIdx = [];
  const halfH = CARD_THICK / 2;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    rimPos.push(p.x, halfH, -p.y, p.x, -halfH, -p.y);
  }
  for (let i = 0; i < pts.length - 1; i++) {
    const a = i * 2;
    const b = i * 2 + 1;
    const c = (i + 1) * 2;
    const d = (i + 1) * 2 + 1;
    rimIdx.push(a, b, c, b, d, c);
  }
  const rimGeo = new THREE.BufferGeometry();
  rimGeo.setAttribute('position', new THREE.Float32BufferAttribute(rimPos, 3));
  rimGeo.setIndex(rimIdx);
  rimGeo.computeVertexNormals();

  return {
    topGeo: reg.geo(topGeo),
    botGeo: reg.geo(botGeo),
    rimGeo: reg.geo(rimGeo),
  };
}

// ---------------------------------------------------------------------------
// Modular Scene Prop Builders (Cards, Instanced Chips, Racks, Cash, Cup, Chairs)
// ---------------------------------------------------------------------------

function createPropToolkit(reg, texFactory, cardGeos, sharedChipGeo) {
  const cardBackMat = reg.mat(new THREE.MeshPhysicalMaterial({
    map: texFactory.getCardBackTexture(),
    roughness: 0.36,
    metalness: 0.02,
    clearcoat: 0.22,
    clearcoatRoughness: 0.28,
  }));
  const cardEdgeMat = reg.mat(new THREE.MeshStandardMaterial({
    color: '#efe8d8',
    roughness: 0.65,
  }));
  const cardFaceMats = new Map();
  const chipMatPairs = new Map();

  function getCardFaceMat(code) {
    if (cardFaceMats.has(code)) return cardFaceMats.get(code);
    const mat = reg.mat(new THREE.MeshPhysicalMaterial({
      map: texFactory.getCardFaceTexture(code),
      roughness: 0.42,
      metalness: 0.01,
      clearcoat: 0.10,
      clearcoatRoughness: 0.36,
    }));
    cardFaceMats.set(code, mat);
    return mat;
  }

  function getChipMats(spec) {
    const key = `${spec.base}|${spec.spot}|${spec.label}|${spec.venue}`;
    if (chipMatPairs.has(key)) return chipMatPairs.get(key);
    const sideMat = reg.mat(new THREE.MeshStandardMaterial({
      map: texFactory.getChipSideTexture(spec),
      roughness: 0.56,
      metalness: spec.metallic ? 0.18 : 0.04,
    }));
    const topMat = reg.mat(new THREE.MeshStandardMaterial({
      map: texFactory.getChipTopTexture(spec),
      roughness: 0.50,
      metalness: spec.metallic ? 0.14 : 0.03,
    }));
    const pair = [sideMat, topMat, topMat];
    chipMatPairs.set(key, pair);
    return pair;
  }

  function addCard(parent, code, {
    x = 0,
    y = FELT_Y + 0.001,
    z = 0,
    yaw = 0,
    tiltX = 0,
    faceUp = true,
  } = {}) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.order = 'YXZ';
    g.rotation.y = yaw;
    g.rotation.x = tiltX;
    if (!faceUp) g.rotation.z = Math.PI;

    const topMesh = new THREE.Mesh(cardGeos.topGeo, getCardFaceMat(code));
    topMesh.castShadow = true;
    topMesh.receiveShadow = true;
    const botMesh = new THREE.Mesh(cardGeos.botGeo, cardBackMat);
    botMesh.castShadow = true;
    botMesh.receiveShadow = true;
    const rimMesh = new THREE.Mesh(cardGeos.rimGeo, cardEdgeMat);
    g.add(topMesh, botMesh, rimMesh);
    parent.add(g);
    return g;
  }

  /** Collects static chips across the table and emits 1 InstancedMesh per denomination. */
  function createStaticChipBatcher(seed = 1337) {
    const rng = mulberry32(seed);
    const buckets = new Map();
    const dummy = new THREE.Object3D();

    function ensureBucket(spec) {
      const key = `${spec.base}|${spec.spot}|${spec.label}|${spec.venue}`;
      if (!buckets.has(key)) buckets.set(key, { spec, matrices: [] });
      return buckets.get(key);
    }

    function addStack(x, y, z, count, spec) {
      const bucket = ensureBucket(spec);
      for (let i = 0; i < count; i++) {
        const jx = i === 0 ? 0 : (rng() - 0.5) * 0.0028; // ±0.0014m X/Z micro-jitter
        const jz = i === 0 ? 0 : (rng() - 0.5) * 0.0028;
        dummy.position.set(x + jx, y + (i + 0.5) * CHIP_H, z + jz);
        dummy.rotation.set(0, rng() * TAU, 0);
        dummy.updateMatrix();
        bucket.matrices.push(dummy.matrix.clone());
      }
    }

    function addRackBarrel(x, y, z, count, yaw, spec) {
      const bucket = ensureBucket(spec);
      const qYaw = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
      const qLay = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2);
      const dx = Math.sin(yaw);
      const dz = Math.cos(yaw);
      for (let i = 0; i < count; i++) {
        const offset = (i - (count - 1) / 2) * (CHIP_H * 1.02);
        const qSpin = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), rng() * TAU);
        dummy.position.set(x + dx * offset, y + CHIP_R + 0.0015, z + dz * offset);
        dummy.quaternion.copy(qYaw).multiply(qLay).multiply(qSpin);
        dummy.updateMatrix();
        bucket.matrices.push(dummy.matrix.clone());
      }
      dummy.quaternion.identity();
    }

    function flush(parent) {
      for (const { spec, matrices } of buckets.values()) {
        if (!matrices.length) continue;
        const inst = new THREE.InstancedMesh(sharedChipGeo, getChipMats(spec), matrices.length);
        inst.castShadow = true;
        inst.receiveShadow = true;
        for (let i = 0; i < matrices.length; i++) {
          inst.setMatrixAt(i, matrices[i]);
        }
        inst.instanceMatrix.needsUpdate = true;
        parent.add(inst);
      }
    }

    return { addStack, addRackBarrel, flush };
  }

  /** Creates an individually movable chip stack group with ±0.0014m hand-stacked jitter. */
  function createSlidingStack(x, y, z, count, spec, seed = 42) {
    const rng = mulberry32(seed);
    const group = new THREE.Group();
    group.position.set(x, y, z);
    const inst = new THREE.InstancedMesh(sharedChipGeo, getChipMats(spec), count);
    inst.castShadow = true;
    inst.receiveShadow = true;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < count; i++) {
      const jx = i === 0 ? 0 : (rng() - 0.5) * 0.0028;
      const jz = i === 0 ? 0 : (rng() - 0.5) * 0.0028;
      dummy.position.set(jx, (i + 0.5) * CHIP_H, jz);
      dummy.rotation.set(0, rng() * TAU, 0);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
    group.add(inst);
    return group;
  }

  return { addCard, createStaticChipBatcher, createSlidingStack };
}

function addAcrylicChipRack(parent, reg, chipBatcher, {
  x,
  y = FELT_Y + 0.0004,
  z,
  yaw = 0,
  chipSpecs,
}) {
  const rackW = 0.235;
  const rackD = 0.088;
  const wallH = 0.026;
  const group = new THREE.Group();
  group.position.set(x, y, z);
  group.rotation.y = yaw;

  const acrylicMat = reg.mat(new THREE.MeshPhysicalMaterial({
    color: '#e8f4fb',
    roughness: 0.08,
    metalness: 0.04,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    transparent: true,
    opacity: 0.40,
    depthWrite: false,
  }));

  const base = new THREE.Mesh(reg.geo(new THREE.BoxGeometry(rackW, 0.003, rackD)), acrylicMat);
  base.position.y = 0.0015;
  group.add(base);

  const sideWallGeo = reg.geo(new THREE.BoxGeometry(rackW, wallH, 0.0035));
  for (const sz of [-rackD / 2, rackD / 2]) {
    const w = new THREE.Mesh(sideWallGeo, acrylicMat);
    w.position.set(0, wallH / 2, sz);
    group.add(w);
  }
  const divGeo = reg.geo(new THREE.BoxGeometry(0.003, wallH * 0.92, rackD));
  for (let i = 0; i <= 5; i++) {
    const dx = -rackW / 2 + i * (rackW / 5);
    const d = new THREE.Mesh(divGeo, acrylicMat);
    d.position.set(dx, wallH * 0.46, 0);
    group.add(d);
  }
  parent.add(group);

  // Fill 5 columns × 18 chips in world space matching the rack's orientation
  const cos = Math.cos(yaw);
  const sin = Math.sin(yaw);
  for (let col = 0; col < 5; col++) {
    const lx = -rackW / 2 + (col + 0.5) * (rackW / 5);
    const wx = x + lx * cos;
    const wz = z - lx * sin;
    chipBatcher.addRackBarrel(wx, y + 0.003, wz, 18, yaw, chipSpecs[col % chipSpecs.length]);
  }
}

function addCashBrickStack(parent, reg, texFactory, {
  x,
  y = FELT_Y + 0.0005,
  z,
  yaw = 0,
  count = 2,
}) {
  const { top, side } = texFactory.getCashBrickTextures();
  const topMat = reg.mat(new THREE.MeshStandardMaterial({ map: top, roughness: 0.72, metalness: 0.02 }));
  const sideMat = reg.mat(new THREE.MeshStandardMaterial({ map: side, roughness: 0.76, metalness: 0.02 }));
  const mats = [sideMat, sideMat, topMat, topMat, sideMat, sideMat];
  const geo = reg.geo(new THREE.BoxGeometry(0.156, 0.015, 0.066));
  const rng = mulberry32(Math.round((x * 100 + z * 100) * 17) + 91);

  for (let i = 0; i < count; i++) {
    const mesh = new THREE.Mesh(geo, mats);
    mesh.position.set(
      x + (rng() - 0.5) * 0.004,
      y + 0.0075 + i * 0.0152,
      z + (rng() - 0.5) * 0.004,
    );
    mesh.rotation.y = yaw + (rng() - 0.5) * 0.05;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
  }
}

function addDealerPuck(parent, reg, texFactory, x, z) {
  const topMat = reg.mat(new THREE.MeshStandardMaterial({
    map: texFactory.getDealerPuckTexture(),
    roughness: 0.35,
    metalness: 0.03,
  }));
  const sideMat = reg.mat(new THREE.MeshStandardMaterial({
    color: '#1b1b1b',
    roughness: 0.45,
  }));
  const geo = reg.geo(new THREE.CylinderGeometry(0.032, 0.032, 0.009, 28));
  const puck = new THREE.Mesh(geo, [sideMat, topMat, topMat]);
  puck.position.set(x, FELT_Y + 0.0047, z);
  puck.rotation.y = -0.15;
  puck.castShadow = true;
  puck.receiveShadow = true;
  parent.add(puck);
}

function addIceWaterCup(parent, reg, texFactory, x, y, z) {
  const group = new THREE.Group();
  group.position.set(x, y, z);

  const cupMat = reg.mat(new THREE.MeshPhysicalMaterial({
    color: '#eef7fc',
    roughness: 0.16,
    roughnessMap: texFactory.getCondensationTexture(),
    metalness: 0.02,
    clearcoat: 0.92,
    clearcoatRoughness: 0.18,
    transparent: true,
    opacity: 0.52,
    side: THREE.DoubleSide,
    depthWrite: false,
  }));
  const waterMat = reg.mat(new THREE.MeshPhysicalMaterial({
    color: '#cde7f5',
    roughness: 0.06,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.38,
    depthWrite: false,
  }));
  const iceMat = reg.mat(new THREE.MeshPhysicalMaterial({
    color: '#f2f9ff',
    roughness: 0.18,
    clearcoat: 0.85,
    transparent: true,
    opacity: 0.72,
  }));

  const cupOuter = new THREE.Mesh(
    reg.geo(new THREE.CylinderGeometry(0.039, 0.029, 0.114, 24, 1, true)),
    cupMat,
  );
  cupOuter.position.y = 0.057;
  cupOuter.castShadow = true;
  group.add(cupOuter);

  const cupRim = new THREE.Mesh(
    reg.geo(new THREE.TorusGeometry(0.039, 0.0018, 8, 24)),
    cupMat,
  );
  cupRim.rotation.x = Math.PI / 2;
  cupRim.position.y = 0.114;
  group.add(cupRim);

  const water = new THREE.Mesh(
    reg.geo(new THREE.CylinderGeometry(0.036, 0.028, 0.088, 20)),
    waterMat,
  );
  water.position.y = 0.045;
  group.add(water);

  // Translucent floating ice cubes near meniscus
  const iceGeo = reg.geo(new THREE.BoxGeometry(0.017, 0.015, 0.017));
  const iceOffsets = [
    [-0.011, 0.080, 0.006, 0.4, 0.2],
    [0.011, 0.082, -0.008, -0.3, 0.5],
    [-0.002, 0.085, -0.014, 0.6, -0.4],
    [0.009, 0.078, 0.012, -0.5, 0.3],
  ];
  for (const [ix, iy, iz, rx, rz] of iceOffsets) {
    const cube = new THREE.Mesh(iceGeo, iceMat);
    cube.position.set(ix, iy, iz);
    cube.rotation.set(rx, ix * 12, rz);
    group.add(cube);
  }

  // Slender black/clear stir straw
  const straw = new THREE.Mesh(
    reg.geo(new THREE.CylinderGeometry(0.0022, 0.0022, 0.145, 8)),
    reg.mat(new THREE.MeshStandardMaterial({ color: '#1b1d22', roughness: 0.32 })),
  );
  straw.position.set(0.012, 0.078, -0.008);
  straw.rotation.set(0.14, 0, -0.18);
  group.add(straw);

  parent.add(group);
}

/** Low-back tucked casino chair (top of backrest = 0.83m <= 0.86m so 360° sightlines stay clear). */
function createChairTemplate(reg, leatherMat, chromeMat, brassMat) {
  const baseGeo = reg.geo(new THREE.LatheGeometry([
    new THREE.Vector2(0.24, 0.00),
    new THREE.Vector2(0.25, 0.028),
    new THREE.Vector2(0.048, 0.06),
    new THREE.Vector2(0.042, 0.42),
  ], 18));
  const seatGeo = reg.geo(new THREE.BoxGeometry(0.46, 0.075, 0.43));
  const backGeo = reg.geo(new THREE.BoxGeometry(0.43, 0.33, 0.07));
  const handleGeo = reg.geo(new THREE.BoxGeometry(0.22, 0.020, 0.018));
  const armPostGeo = reg.geo(new THREE.CylinderGeometry(0.016, 0.016, 0.17, 8));
  const armPadGeo = reg.geo(new THREE.BoxGeometry(0.052, 0.026, 0.25));

  return function addChair(parent, x, z, yaw, scale = 1.0) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = yaw;
    if (scale !== 1.0) g.scale.setScalar(scale);

    const base = new THREE.Mesh(baseGeo, chromeMat);
    base.castShadow = true;
    base.receiveShadow = true;
    g.add(base);

    const seat = new THREE.Mesh(seatGeo, leatherMat);
    seat.position.set(0, 0.455, -0.02);
    seat.castShadow = true;
    seat.receiveShadow = true;
    g.add(seat);

    // Backrest top = 0.665 + 0.165 = 0.830m (strictly <= 0.86m)
    const back = new THREE.Mesh(backGeo, leatherMat);
    back.position.set(0, 0.665, 0.185);
    back.rotation.x = 0.07;
    back.castShadow = true;
    back.receiveShadow = true;
    g.add(back);

    const handle = new THREE.Mesh(handleGeo, brassMat);
    handle.position.set(0, 0.805, 0.232);
    g.add(handle);

    for (const side of [-1, 1]) {
      const post = new THREE.Mesh(armPostGeo, chromeMat);
      post.position.set(side * 0.23, 0.54, 0.02);
      g.add(post);
      const pad = new THREE.Mesh(armPadGeo, leatherMat);
      pad.position.set(side * 0.23, 0.635, -0.01);
      pad.castShadow = true;
      g.add(pad);
    }

    parent.add(g);
  };
}

// ---------------------------------------------------------------------------
// Hero Poker Table, Chandeliers & 4-Walled Casino Environment
// ---------------------------------------------------------------------------

function buildHeroPokerTable(parent, reg, texFactory, chipBatcher, venue) {
  const feltMat = reg.mat(new THREE.MeshStandardMaterial({
    map: texFactory.getFeltTexture(venue),
    roughness: 0.90,
    metalness: 0.02,
  }));
  const leatherMat = reg.mat(new THREE.MeshPhysicalMaterial({
    map: texFactory.getLeatherTexture(venue.rail, venue.stitch),
    roughness: 0.42,
    metalness: 0.04,
    sheen: 0.55,
    sheenRoughness: 0.48,
    sheenColor: new THREE.Color(venue.railSheen),
    clearcoat: 0.12,
    clearcoatRoughness: 0.45,
  }));
  const woodMat = reg.mat(new THREE.MeshStandardMaterial({
    map: texFactory.getWoodTexture(venue.wood),
    roughness: 0.36,
    metalness: 0.06,
  }));
  const brassMat = reg.mat(new THREE.MeshStandardMaterial({
    color: venue.trim,
    roughness: 0.24,
    metalness: 0.88,
  }));
  const darkMetalMat = reg.mat(new THREE.MeshStandardMaterial({
    color: '#1b1a19',
    roughness: 0.42,
    metalness: 0.72,
  }));

  // Twin turned walnut pedestals + brass toe collars + stretcher beam
  const pedGeo = reg.geo(new THREE.LatheGeometry([
    new THREE.Vector2(0.32, 0.00),
    new THREE.Vector2(0.34, 0.045),
    new THREE.Vector2(0.22, 0.11),
    new THREE.Vector2(0.13, 0.23),
    new THREE.Vector2(0.12, 0.56),
    new THREE.Vector2(0.27, 0.69),
  ], 24));
  const toeGeo = reg.geo(new THREE.CylinderGeometry(0.344, 0.348, 0.024, 24));
  for (const px of [-0.56, 0.56]) {
    const ped = new THREE.Mesh(pedGeo, woodMat);
    ped.position.set(px, 0, 0);
    ped.castShadow = true;
    ped.receiveShadow = true;
    parent.add(ped);
    const toe = new THREE.Mesh(toeGeo, brassMat);
    toe.position.set(px, 0.048, 0);
    parent.add(toe);
  }
  const stretcher = new THREE.Mesh(reg.geo(new THREE.BoxGeometry(1.12, 0.075, 0.11)), woodMat);
  stretcher.position.set(0, 0.17, 0);
  stretcher.castShadow = true;
  parent.add(stretcher);

  // Under-table mahogany apron skirt
  const apronGeo = createOvalSweepGeometry(reg, TABLE_STRETCH_X, [
    [TABLE_RADIUS * 0.80, 0.68],
    [TABLE_RADIUS * 0.94, 0.73],
    [TABLE_RADIUS * 0.99, 0.785],
  ], 64);
  const apron = new THREE.Mesh(apronGeo, woodMat);
  apron.castShadow = true;
  apron.receiveShadow = true;
  parent.add(apron);

  // Plush stitched leather bolster rail (peak y = 0.868m)
  const bolsterGeo = createOvalSweepGeometry(reg, TABLE_STRETCH_X, [
    [TABLE_RADIUS * 0.955, 0.768],
    [TABLE_RADIUS * 1.028, 0.802],
    [TABLE_RADIUS * 1.036, 0.838],
    [TABLE_RADIUS * 1.005, 0.865],
    [TABLE_RADIUS * 0.942, 0.868],
    [TABLE_RADIUS * 0.888, 0.852],
    [TABLE_RADIUS * 0.868, 0.822],
  ], 72);
  const bolster = new THREE.Mesh(bolsterGeo, leatherMat);
  bolster.castShadow = true;
  bolster.receiveShadow = true;
  parent.add(bolster);

  // Brushed brass racetrack inlay trim
  const trimGeo = createOvalSweepGeometry(reg, TABLE_STRETCH_X, [
    [TABLE_RADIUS * 0.878, 0.8235],
    [TABLE_RADIUS * 0.862, 0.8215],
  ], 64);
  const trimMesh = new THREE.Mesh(trimGeo, brassMat);
  trimMesh.receiveShadow = true;
  parent.add(trimMesh);

  // Main wool felt playing surface (y = 0.820m)
  const feltGeo = createOvalDiscGeometry(reg, FELT_RX, FELT_RZ, 64, FELT_Y);
  const feltMesh = new THREE.Mesh(feltGeo, feltMat);
  feltMesh.receiveShadow = true;
  parent.add(feltMesh);

  // Recessed North dealer chip tray loaded with chip barrels
  const tray = new THREE.Mesh(reg.geo(new THREE.BoxGeometry(0.38, 0.018, 0.12)), darkMetalMat);
  tray.position.set(0, FELT_Y + 0.003, -0.685);
  tray.receiveShadow = true;
  parent.add(tray);

  const traySpecs = venue.trayChips;
  for (let i = 0; i < 6; i++) {
    const tx = -0.145 + i * 0.058;
    chipBatcher.addRackBarrel(tx, FELT_Y + 0.004, -0.685, 20, 0, traySpecs[i % traySpecs.length]);
  }

  // 8 Brushed-brass cupholders around the leather bolster
  const cupRimGeo = reg.geo(new THREE.CylinderGeometry(0.043, 0.040, 0.006, 20));
  const cupWellGeo = reg.geo(new THREE.CylinderGeometry(0.032, 0.032, 0.002, 18));
  for (let s = 0; s < 8; s++) {
    const a = seatAngle(s) + (s === 0 ? -0.24 : 0.21);
    const [cx, cy, cz] = ovalPoint(a, 0.965, 0.868);
    const rim = new THREE.Mesh(cupRimGeo, brassMat);
    rim.position.set(cx, cy, cz);
    rim.receiveShadow = true;
    parent.add(rim);
    const well = new THREE.Mesh(cupWellGeo, darkMetalMat);
    well.position.set(cx, cy + 0.0025, cz);
    parent.add(well);
  }

  // Sweating plastic ice-water cups in Hero's left-hand cupholder & East-side rail cupholder
  const [hx, , hz] = ovalPoint(seatAngle(0) - 0.24, 0.965, 0.868);
  addIceWaterCup(parent, reg, texFactory, hx, 0.868, hz);
  const [ex, , ez] = ovalPoint(seatAngle(6) + 0.21, 0.965, 0.868);
  addIceWaterCup(parent, reg, texFactory, ex, 0.868, ez);

  // Tucked low-back leather casino chairs (top <= 0.83m, outside radius 1.22m)
  const chromeMat = reg.mat(new THREE.MeshStandardMaterial({
    color: '#9ca2a8',
    roughness: 0.22,
    metalness: 0.90,
  }));
  const chairLeatherMat = reg.mat(new THREE.MeshPhysicalMaterial({
    color: venue.chairColor,
    roughness: 0.48,
    metalness: 0.04,
    sheen: 0.4,
    sheenRoughness: 0.55,
  }));
  const addChair = createChairTemplate(reg, chairLeatherMat, chromeMat, brassMat);
  for (let s = 0; s < 8; s++) {
    const a = seatAngle(s);
    const cx = Math.sin(a) * 1.66;
    const cz = Math.cos(a) * 1.24;
    addChair(parent, cx, cz, a);
  }
}

function buildBackgroundTable(parent, reg, {
  x,
  z,
  feltColor,
  chairLeatherMat,
  chromeMat,
  brassMat,
  woodMat,
  bolsterMat,
  lampGlowMat,
}) {
  const stretch = 1.52;
  const r = 0.78;
  const group = new THREE.Group();
  group.position.set(x, 0, z);

  const ped = new THREE.Mesh(
    reg.geo(new THREE.CylinderGeometry(0.24, 0.34, 0.72, 16)),
    woodMat,
  );
  ped.position.y = 0.36;
  group.add(ped);

  const railGeo = createOvalSweepGeometry(reg, stretch, [
    [r * 0.94, 0.72],
    [r * 1.03, 0.81],
    [r * 0.88, 0.82],
  ], 28);
  group.add(new THREE.Mesh(railGeo, bolsterMat));

  const felt = new THREE.Mesh(
    createOvalDiscGeometry(reg, r * 0.88 * stretch, r * 0.88, 28, 0.805),
    reg.mat(new THREE.MeshStandardMaterial({ color: feltColor, roughness: 0.92 })),
  );
  group.add(felt);

  // Small decorative chip stacks on background table
  const stackGeo = reg.geo(new THREE.CylinderGeometry(0.022, 0.022, 0.036, 12));
  const stackMat = reg.mat(new THREE.MeshStandardMaterial({ color: '#d8b658', roughness: 0.5 }));
  for (const [sx, sz] of [[-0.14, 0.06], [0.16, -0.05], [0.02, 0.24]]) {
    const st = new THREE.Mesh(stackGeo, stackMat);
    st.position.set(sx, 0.823, sz);
    group.add(st);
  }

  // 6 low-back chairs around background table
  const addChair = createChairTemplate(reg, chairLeatherMat, chromeMat, brassMat);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU + 0.35;
    addChair(group, Math.sin(a) * r * stretch * 1.24, Math.cos(a) * r * 1.26, a, 0.94);
  }

  // Hanging brass & alabaster pendant lamp over background table (visible in wide/orbit upper third)
  const rod = new THREE.Mesh(reg.geo(new THREE.CylinderGeometry(0.014, 0.014, 2.38, 8)), brassMat);
  rod.position.set(0, 3.01, 0);
  group.add(rod);
  const shade = new THREE.Mesh(
    reg.geo(new THREE.ConeGeometry(0.44, 0.24, 20, 1, true)),
    brassMat,
  );
  shade.position.set(0, 1.82, 0);
  group.add(shade);
  const bulb = new THREE.Mesh(
    reg.geo(new THREE.CircleGeometry(0.40, 18)),
    lampGlowMat,
  );
  bulb.rotation.x = Math.PI / 2;
  bulb.position.set(0, 1.71, 0);
  group.add(bulb);

  const pt = new THREE.PointLight('#e89234', 3.4, 4.2, 2.0);
  pt.position.set(0, 1.62, 0);
  group.add(pt);

  parent.add(group);
}

function buildCasinoRoom(scene, reg, texFactory, venue) {
  const W = 15.0;
  const D = 15.0;
  const H = 4.2;

  const carpetMat = reg.mat(new THREE.MeshStandardMaterial({
    map: texFactory.getCarpetTexture(venue.carpetBg, venue.carpetAccent, venue.carpetGold),
    roughness: 0.94,
    metalness: 0.02,
  }));
  const wallMat = reg.mat(new THREE.MeshStandardMaterial({
    color: venue.wallColor,
    roughness: 0.85,
  }));
  const wainscotMat = reg.mat(new THREE.MeshStandardMaterial({
    map: texFactory.getWoodTexture(venue.wainscotColor),
    roughness: 0.46,
    metalness: 0.04,
  }));
  const travertineMat = reg.mat(new THREE.MeshStandardMaterial({
    color: venue.columnColor,
    roughness: 0.72,
  }));
  const brassMat = reg.mat(new THREE.MeshStandardMaterial({
    color: venue.trim,
    roughness: 0.26,
    metalness: 0.88,
  }));
  const ceilingMat = reg.mat(new THREE.MeshStandardMaterial({
    color: '#0c121b',
    roughness: 0.90,
  }));
  const lampGlowMat = reg.mat(new THREE.MeshStandardMaterial({
    color: '#ffe2ad',
    emissive: new THREE.Color('#f49b36'),
    emissiveIntensity: 2.35,
    roughness: 0.22,
  }));

  // Patterned casino floor
  const floor = new THREE.Mesh(reg.geo(new THREE.PlaneGeometry(W, D)), carpetMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  // Coffered dark ceiling + timber beams
  const ceiling = new THREE.Mesh(reg.geo(new THREE.PlaneGeometry(W, D)), ceilingMat);
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = H;
  scene.add(ceiling);

  const beamGeoX = reg.geo(new THREE.BoxGeometry(W, 0.22, 0.28));
  const beamGeoZ = reg.geo(new THREE.BoxGeometry(0.28, 0.22, D));
  for (const offset of [-4.5, -1.5, 1.5, 4.5]) {
    const bx = new THREE.Mesh(beamGeoX, wainscotMat);
    bx.position.set(0, H - 0.11, offset);
    scene.add(bx);
    const bz = new THREE.Mesh(beamGeoZ, wainscotMat);
    bz.position.set(offset, H - 0.11, 0);
    scene.add(bz);
  }

  // 4 perimeter walls + walnut wainscoting + brass dado rail
  const wallN = reg.geo(new THREE.BoxGeometry(W, H, 0.24));
  const wallE = reg.geo(new THREE.BoxGeometry(0.24, H, D));
  const wainN = reg.geo(new THREE.BoxGeometry(W - 0.24, 1.24, 0.06));
  const wainE = reg.geo(new THREE.BoxGeometry(0.06, 1.24, D - 0.24));
  const dadoN = reg.geo(new THREE.BoxGeometry(W - 0.24, 0.045, 0.08));
  const dadoE = reg.geo(new THREE.BoxGeometry(0.08, 0.045, D - 0.24));

  for (const side of [-1, 1]) {
    const wZ = new THREE.Mesh(wallN, wallMat);
    wZ.position.set(0, H / 2, side * (D / 2));
    scene.add(wZ);
    const wsZ = new THREE.Mesh(wainN, wainscotMat);
    wsZ.position.set(0, 0.62, side * (D / 2 - 0.13));
    scene.add(wsZ);
    const dZ = new THREE.Mesh(dadoN, brassMat);
    dZ.position.set(0, 1.25, side * (D / 2 - 0.14));
    scene.add(dZ);

    const wX = new THREE.Mesh(wallE, wallMat);
    wX.position.set(side * (W / 2), H / 2, 0);
    scene.add(wX);
    const wsX = new THREE.Mesh(wainE, wainscotMat);
    wsX.position.set(side * (W / 2 - 0.13), 0.62, 0);
    scene.add(wsX);
    const dX = new THREE.Mesh(dadoE, brassMat);
    dX.position.set(side * (W / 2 - 0.14), 1.25, 0);
    scene.add(dX);
  }

  // Travertine pilasters & warm wall sconces on all 4 walls
  const pilZ = reg.geo(new THREE.BoxGeometry(0.42, H, 0.20));
  const pilX = reg.geo(new THREE.BoxGeometry(0.20, H, 0.42));
  const sconceShadeGeo = reg.geo(new THREE.CylinderGeometry(0.09, 0.05, 0.24, 12));
  const sconceBracketGeo = reg.geo(new THREE.BoxGeometry(0.07, 0.08, 0.07));

  for (const pos of [-4.4, 0, 4.4]) {
    for (const side of [-1, 1]) {
      const p1 = new THREE.Mesh(pilZ, travertineMat);
      p1.position.set(pos, H / 2, side * (D / 2 - 0.20));
      scene.add(p1);
      const p2 = new THREE.Mesh(pilX, travertineMat);
      p2.position.set(side * (W / 2 - 0.20), H / 2, pos);
      scene.add(p2);

      // Wall sconces placed at dual sightline height so low camera sweeps catch warm glow
      for (const sy of [1.58, 2.28]) {
        const s1 = new THREE.Mesh(sconceShadeGeo, lampGlowMat);
        s1.position.set(pos, sy, side * (D / 2 - 0.36));
        scene.add(s1);
        const b1 = new THREE.Mesh(sconceBracketGeo, brassMat);
        b1.position.set(pos, sy - 0.12, side * (D / 2 - 0.32));
        scene.add(b1);

        const s2 = new THREE.Mesh(sconceShadeGeo, lampGlowMat);
        s2.position.set(side * (W / 2 - 0.36), sy, pos);
        scene.add(s2);
        const b2 = new THREE.Mesh(sconceBracketGeo, brassMat);
        b2.position.set(side * (W / 2 - 0.32), sy - 0.12, pos);
        scene.add(b2);
      }
    }
  }

  // Dual warm brass & alabaster chandeliers with asymmetric chiaroscuro pool + subtle Tyndall cones
  const spotLights = [];
  const stemGeo = reg.geo(new THREE.CylinderGeometry(0.018, 0.018, H - 2.55, 10));
  const ringGeo = reg.geo(new THREE.TorusGeometry(0.42, 0.022, 10, 28));
  const domeGeo = reg.geo(new THREE.SphereGeometry(0.36, 24, 12, 0, TAU, 0, Math.PI * 0.5));
  const beamGeo = reg.geo(new THREE.ConeGeometry(0.95, 1.64, 32, 1, true));

  const createBeamMat = strength => reg.mat(new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    toneMapped: false,
    uniforms: {
      uColor: { value: new THREE.Color('#f4a940') },
      uStrength: { value: strength },
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vViewNormal;
      varying vec3 vViewPos;
      void main() {
        vUv = uv;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvPos.xyz;
        vViewNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uStrength;
      varying vec2 vUv;
      varying vec3 vViewNormal;
      varying vec3 vViewPos;
      void main() {
        float facing = abs(dot(normalize(vViewNormal), normalize(vViewPos)));
        float edgeSoft = pow(clamp(facing, 0.0, 1.0), 1.9);
        float topFade = smoothstep(1.0, 0.84, vUv.y);
        float bottomFade = smoothstep(0.0, 0.62, vUv.y);
        float alpha = edgeSoft * topFade * bottomFade * uStrength;
        gl_FragColor = vec4(uColor * alpha, alpha);
      }
    `,
  }));

  const chandelierSpecs = [
    {
      lx: -0.56,
      lz: -0.20,
      tx: 0.02,
      tz: 0.08,
      color: venue.keyLight,
      intensity: 22.0,
      distance: 7.8,
      angle: 0.50,
      penumbra: 0.68,
      castShadow: true,
      beamStrength: 0.052,
    },
    {
      lx: 0.56,
      lz: 0.12,
      tx: 0.16,
      tz: 0.04,
      color: '#e88b28',
      intensity: 4.8,
      distance: 6.5,
      angle: 0.44,
      penumbra: 0.82,
      castShadow: false,
      beamStrength: 0.028,
    },
  ];

  for (const cfg of chandelierSpecs) {
    const stem = new THREE.Mesh(stemGeo, brassMat);
    stem.position.set(cfg.lx, 2.55 + (H - 2.55) / 2, 0);
    scene.add(stem);

    const ring = new THREE.Mesh(ringGeo, brassMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(cfg.lx, 2.48, 0);
    scene.add(ring);

    const alabaster = new THREE.Mesh(domeGeo, lampGlowMat);
    alabaster.rotation.x = Math.PI;
    alabaster.position.set(cfg.lx, 2.58, 0);
    scene.add(alabaster);

    const beam = new THREE.Mesh(beamGeo, createBeamMat(cfg.beamStrength));
    beam.position.set(cfg.lx, 1.66, 0);
    beam.renderOrder = 2;
    scene.add(beam);

    const spot = new THREE.SpotLight(cfg.color, cfg.intensity, cfg.distance, cfg.angle, cfg.penumbra, 2.0);
    spot.position.set(cfg.lx, 2.46, cfg.lz);
    spot.target.position.set(cfg.tx, FELT_Y, cfg.tz);
    spot.userData.baseIntensity = cfg.intensity;
    if (cfg.castShadow) {
      spot.castShadow = true;
      spot.shadow.mapSize.set(2048, 2048);
      spot.shadow.camera.near = 0.8;
      spot.shadow.camera.far = 3.8;
      spot.shadow.bias = -0.0003;
      spot.shadow.normalBias = 0.015;
    }
    scene.add(spot, spot.target);
    spotLights.push(spot);
  }

  // 4 softly lit background poker tables in the 4 quadrants
  const chromeMat = reg.mat(new THREE.MeshStandardMaterial({ color: '#8f969e', roughness: 0.25, metalness: 0.88 }));
  const bgChairMat = reg.mat(new THREE.MeshStandardMaterial({ color: venue.chairColor, roughness: 0.52 }));
  const bgBolsterMat = reg.mat(new THREE.MeshStandardMaterial({ color: venue.rail, roughness: 0.45 }));

  for (const [bx, bz] of [
    [-4.35, -4.15],
    [4.35, -4.15],
    [-4.35, 4.15],
    [4.35, 4.15],
  ]) {
    buildBackgroundTable(scene, reg, {
      x: bx,
      z: bz,
      feltColor: venue.feltMid,
      chairLeatherMat: bgChairMat,
      chromeMat,
      brassMat,
      woodMat: wainscotMat,
      bolsterMat: bgBolsterMat,
      lampGlowMat,
    });
  }

  // Tall Grass chiaroscuro shadow floor: suppressed Prussian-indigo/cold slate-teal ambient
  const hemi = new THREE.HemisphereLight('#1b3a4b', '#060c14', 0.22);
  scene.add(hemi);

  // Cold slate-teal rim slicing across dark leather rails, chairs & chip shadow edges
  const rim = new THREE.DirectionalLight(venue.rimColor, 0.95);
  rim.position.set(-3.2, 1.85, -2.6);
  scene.add(rim);

  // Hot sodium-amber low grazing rim kicker catching chip edges, brass trim & ice-water cup
  const warmKicker = new THREE.SpotLight('#e88b28', 7.5, 6.2, 0.56, 0.72, 2.0);
  warmKicker.position.set(1.65, 1.42, -1.25);
  warmKicker.target.position.set(0.0, FELT_Y + 0.03, 0.12);
  warmKicker.castShadow = false;
  scene.add(warmKicker, warmKicker.target);

  return { spotLights };
}

// ---------------------------------------------------------------------------
// Venue Specifications & Builders (Gardena, Bicycle, Commerce Final Table)
// ---------------------------------------------------------------------------

const VENUE_SPECS = {
  gardena: {
    key: 'gardena',
    bgHex: '#071019',
    fogHex: '#08121c',
    feltCenter: '#1e6e4d',
    feltMid: '#195c40',
    feltEdge: '#113f2c',
    betLine: 'rgba(222, 188, 114, 0.82)',
    betLineSoft: 'rgba(222, 188, 114, 0.34)',
    watermarkColor: 'rgba(226, 200, 140, 0.14)',
    watermarkTitle: 'GARDENA CARD CLUB',
    watermarkSub: 'LOS ANGELES · EST. 1936',
    rail: '#261b18',
    stitch: 'rgba(202, 168, 106, 0.38)',
    railSheen: '#614236',
    wood: '#543321',
    trim: '#c9a563',
    chairColor: '#2c211d',
    carpetBg: '#161f24',
    carpetAccent: '#0d151b',
    carpetGold: 'rgba(188, 152, 92, 0.20)',
    wallColor: '#242830',
    wainscotColor: '#261a14',
    columnColor: '#48423b',
    keyLight: '#ffd394',
    hemiSky: '#1b3a4b',
    hemiGround: '#070e17',
    rimColor: '#3b7c9c',
    chips: {
      red: { base: '#b82c2a', spot: '#f4eddc', spot2: '#1f2329', inlay: '#f6f0e2', label: '$5', venue: 'GARDENA CLUB' },
      green: { base: '#1d6f48', spot: '#f4eddc', spot2: '#d9ba6a', inlay: '#f6f0e2', label: '$25', venue: 'GARDENA CLUB' },
      white: { base: '#eae3d3', spot: '#1f497d', spot2: '#a82c2a', inlay: '#f8f4ea', label: '$100', venue: 'GARDENA CLUB' },
    },
    get trayChips() { return [this.chips.red, this.chips.green, this.chips.white]; },
  },
  bicycle: {
    key: 'bicycle',
    bgHex: '#08121d',
    fogHex: '#091421',
    feltCenter: '#1d599e',
    feltMid: '#184b88',
    feltEdge: '#103460',
    betLine: 'rgba(232, 204, 134, 0.85)',
    betLineSoft: 'rgba(232, 204, 134, 0.36)',
    watermarkColor: 'rgba(232, 212, 160, 0.14)',
    watermarkTitle: 'THE BICYCLE CASINO',
    watermarkSub: 'BELL GARDENS · CALIFORNIA',
    rail: '#1c1e24',
    stitch: 'rgba(220, 192, 126, 0.35)',
    railSheen: '#454b5a',
    wood: '#452e22',
    trim: '#dfc07c',
    chairColor: '#242730',
    carpetBg: '#121b28',
    carpetAccent: '#0b121c',
    carpetGold: 'rgba(216, 184, 108, 0.20)',
    wallColor: '#222732',
    wainscotColor: '#1f1b1c',
    columnColor: '#4c4c4b',
    keyLight: '#ffd99e',
    hemiSky: '#1d4054',
    hemiGround: '#070e18',
    rimColor: '#4286a8',
    chips: {
      yellow: { base: '#ecc42e', spot: '#b8282a', spot2: '#193b6e', inlay: '#faf4e6', label: '$5', venue: 'THE BICYCLE' },
      green: { base: '#1b6845', spot: '#f5efe0', spot2: '#ecc42e', inlay: '#faf4e6', label: '$25', venue: 'THE BICYCLE' },
      white: { base: '#f1ede3', spot: '#184b88', spot2: '#1b1d24', inlay: '#fbf8f0', label: '$100', venue: 'THE BICYCLE' },
    },
    get trayChips() { return [this.chips.yellow, this.chips.white, this.chips.green]; },
  },
  commerce: {
    key: 'commerce',
    bgHex: '#0c1018',
    fogHex: '#0c121b',
    outerFeltColor: '#4e1920',
    feltCenter: '#164d3b',
    feltMid: '#123e2f',
    feltEdge: '#0b291f',
    betLine: 'rgba(238, 202, 114, 0.90)',
    betLineSoft: 'rgba(238, 202, 114, 0.42)',
    watermarkColor: 'rgba(238, 202, 114, 0.16)',
    watermarkTitle: 'THE COMMERCE',
    watermarkSub: 'WEEKEND DEEPSTACK · FINAL TABLE',
    rail: '#3d151a',
    stitch: 'rgba(232, 196, 116, 0.48)',
    railSheen: '#7a2c36',
    wood: '#4d1e1f',
    trim: '#e6c472',
    chairColor: '#3a1a1f',
    carpetBg: '#1c141a',
    carpetAccent: '#110d13',
    carpetGold: 'rgba(228, 190, 108, 0.24)',
    wallColor: '#2c2024',
    wainscotColor: '#2a1617',
    columnColor: '#5c4e46',
    keyLight: '#ffd08c',
    hemiSky: '#1b384a',
    hemiGround: '#090d16',
    rimColor: '#3d7896',
    chips: {
      black: { base: '#1d2027', spot: '#e2bf6a', spot2: '#f6ecd6', inlay: '#f6efe0', ring: '#c69d46', label: '5000', venue: 'COMMERCE FT', metallic: true },
      cranberry: { base: '#8c2432', spot: '#f5ecd8', spot2: '#e2aa4b', inlay: '#f7f0e2', label: '1000', venue: 'COMMERCE FT' },
      gold: { base: '#d69c32', spot: '#1b1d22', spot2: '#f9f2e2', inlay: '#fbf5e4', ring: '#202228', label: '25000', venue: 'COMMERCE FT', metallic: true },
      violet: { base: '#54326e', spot: '#f4ebd8', spot2: '#d8b25c', inlay: '#f6f0e2', label: '500', venue: 'COMMERCE FT' },
    },
    get trayChips() { return [this.chips.black, this.chips.cranberry, this.chips.gold]; },
  },
};

function addSeatCardPair(tools, seatIdx, codeA, codeB, faceUp = true, radiusScale = 0.58) {
  const a = seatAngle(seatIdx);
  const [cx, , cz] = ovalPoint(a, radiusScale, FELT_Y + 0.0014);
  const spread = faceUp ? 0.036 : 0.018;
  const tx = Math.cos(a) * spread;
  const tz = -Math.sin(a) * spread;
  tools.addCard(tools.parentGroup, codeA, {
    x: cx - tx,
    z: cz - tz,
    yaw: a + (faceUp ? 0.08 : 0.24),
    faceUp,
  });
  tools.addCard(tools.parentGroup, codeB, {
    x: cx + tx,
    z: cz + tz + (faceUp ? 0 : 0.004),
    yaw: a - (faceUp ? 0.06 : 0.14),
    faceUp,
  });
}

function populateCommonSeats(tools, chipBatcher, venue, activeSeats) {
  const trayList = venue.trayChips;
  for (let s = 1; s < 8; s++) {
    const [sx, , sz] = ovalPoint(seatAngle(s), 0.72, FELT_Y);
    chipBatcher.addStack(sx - 0.045, FELT_Y, sz * 0.94, s === 4 || s === 5 ? 10 : 6, trayList[0]);
    chipBatcher.addStack(sx + 0.045, FELT_Y, sz * 0.94, s === 4 || s === 5 ? 9 : 5, trayList[1]);
    if (!activeSeats.has(s)) {
      addSeatCardPair(tools, s, 'As', 'Ks', false, 0.58);
    }
  }
}

function buildVenueScene(venueKey, reg, texFactory, cardGeos, sharedChipGeo, envTexture) {
  const venue = VENUE_SPECS[venueKey] || VENUE_SPECS.gardena;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(venue.bgHex);
  scene.fog = new THREE.FogExp2(venue.fogHex, 0.068);
  scene.environment = envTexture;
  scene.environmentIntensity = 0.22;

  const { spotLights } = buildCasinoRoom(scene, reg, texFactory, venue);

  const propsGroup = new THREE.Group();
  scene.add(propsGroup);

  const toolkit = createPropToolkit(reg, texFactory, cardGeos, sharedChipGeo);
  toolkit.parentGroup = propsGroup;
  const chipBatcher = toolkit.createStaticChipBatcher(venueKey.charCodeAt(0) * 97);

  buildHeroPokerTable(propsGroup, reg, texFactory, chipBatcher, venue);

  const slidingStacks = [];
  const slidingGroup = new THREE.Group();
  scene.add(slidingGroup);

  if (venueKey === 'gardena') {
    populateCommonSeats(toolkit, chipBatcher, venue, new Set([0, 4]));
    addDealerPuck(propsGroup, reg, texFactory, -0.25, 0.31);

    // Hero side stacks + acrylic 100-chip rack + cash brick
    chipBatcher.addStack(-0.20, FELT_Y, 0.44, 9, venue.chips.red);
    chipBatcher.addStack(-0.26, FELT_Y, 0.41, 7, venue.chips.green);
    addAcrylicChipRack(propsGroup, reg, chipBatcher, {
      x: -0.34,
      z: 0.49,
      yaw: 0.25,
      chipSpecs: [venue.chips.red, venue.chips.red, venue.chips.green, venue.chips.green, venue.chips.white],
    });
    addCashBrickStack(propsGroup, reg, texFactory, { x: 0.34, z: 0.47, yaw: -0.25, count: 2 });

    // Board: Q♣ 9♠ 4♥ 8♦ 2♣ positioned cleanly ahead of the pot so every card stays legible
    const board = ['Qc', '9s', '4h', '8d', '2c'];
    board.forEach((code, i) => {
      toolkit.addCard(propsGroup, code, { x: (i - 2) * 0.069, z: 0.06, yaw: (i - 2) * 0.008, faceUp: true });
    });
    // Hero hole cards: 8♠ 8♥ with ~6° peek tilt
    toolkit.addCard(propsGroup, '8s', { x: -0.082, y: FELT_Y + 0.0053, z: 0.355, yaw: -0.07, tiltX: 0.105, faceUp: true });
    toolkit.addCard(propsGroup, '8h', { x: -0.012, y: FELT_Y + 0.0053, z: 0.358, yaw: 0.07, tiltX: 0.105, faceUp: true });

    // Villain Q♥ Q♦ at Seat 4
    addSeatCardPair(toolkit, 4, 'Qh', 'Qd', true, 0.58);

    // Center pot stacks flanking & behind the board so no board card is blocked
    chipBatcher.addStack(-0.22, FELT_Y, 0.10, 11, venue.chips.red);
    chipBatcher.addStack(-0.14, FELT_Y, -0.10, 9, venue.chips.green);
    chipBatcher.addStack(0.0, FELT_Y, -0.12, 8, venue.chips.white);
    chipBatcher.addStack(0.14, FELT_Y, -0.10, 10, venue.chips.red);

    // Sliding all-in stacks pushing across the betting line beside the board
    slidingStacks.push(
      { node: toolkit.createSlidingStack(0.175, FELT_Y, 0.38, 12, venue.chips.green, 11), stagger: 0.0 },
      { node: toolkit.createSlidingStack(0.232, FELT_Y, 0.36, 11, venue.chips.red, 12), stagger: 0.05 },
      { node: toolkit.createSlidingStack(0.205, FELT_Y, 0.31, 9, venue.chips.white, 13), stagger: 0.10 },
    );
  } else if (venueKey === 'bicycle') {
    populateCommonSeats(toolkit, chipBatcher, venue, new Set([0, 5]));
    addDealerPuck(propsGroup, reg, texFactory, 0.36, 0.28);

    // Canary-yellow $5 + white $100 stacks & acrylic racks
    chipBatcher.addStack(-0.20, FELT_Y, 0.44, 13, venue.chips.yellow);
    chipBatcher.addStack(-0.26, FELT_Y, 0.40, 10, venue.chips.white);
    addAcrylicChipRack(propsGroup, reg, chipBatcher, {
      x: -0.39,
      z: 0.50,
      yaw: 0.30,
      chipSpecs: [venue.chips.yellow, venue.chips.yellow, venue.chips.yellow, venue.chips.white, venue.chips.white],
    });
    addAcrylicChipRack(propsGroup, reg, chipBatcher, {
      x: 0.44,
      z: 0.45,
      yaw: -0.34,
      chipSpecs: [venue.chips.yellow, venue.chips.yellow, venue.chips.green, venue.chips.white, venue.chips.yellow],
    });
    addCashBrickStack(propsGroup, reg, texFactory, { x: -0.45, z: 0.34, yaw: 0.42, count: 2 });

    // Royal Flush board: J♠ 10♠ 4♥ 2♦ Q♠ shifted slightly left of the incoming yellow stacks
    const board = ['Js', 'Ts', '4h', '2d', 'Qs'];
    board.forEach((code, i) => {
      toolkit.addCard(propsGroup, code, { x: -0.075 + (i - 2) * 0.068, z: -0.045, yaw: (i - 2) * 0.006, faceUp: true });
    });
    // Hero A♠ K♠ with ~6° peek tilt
    toolkit.addCard(propsGroup, 'As', { x: -0.080, y: FELT_Y + 0.0053, z: 0.365, yaw: -0.06, tiltX: 0.105, faceUp: true });
    toolkit.addCard(propsGroup, 'Ks', { x: -0.008, y: FELT_Y + 0.0053, z: 0.368, yaw: 0.07, tiltX: 0.105, faceUp: true });

    // Opponent shown Q♥ Q♣ across table
    addSeatCardPair(toolkit, 5, 'Qh', 'Qc', true, 0.58);

    // Gleaming yellow $5 & white $100 center pot clustered left & behind the Royal Flush board
    chipBatcher.addStack(-0.27, FELT_Y, 0.09, 14, venue.chips.yellow);
    chipBatcher.addStack(-0.21, FELT_Y, 0.14, 11, venue.chips.yellow);
    chipBatcher.addStack(-0.15, FELT_Y, -0.15, 9, venue.chips.white);
    chipBatcher.addStack(-0.07, FELT_Y, -0.16, 12, venue.chips.yellow);

    // Tall canary-yellow $5 & white $100 stacks starting at [0.22, 0.82, 0.48], sliding along [-0.16, 0, -0.34]
    slidingStacks.push(
      { node: toolkit.createSlidingStack(0.186, FELT_Y, 0.490, 16, venue.chips.yellow, 21), stagger: 0.0 },
      { node: toolkit.createSlidingStack(0.254, FELT_Y, 0.482, 14, venue.chips.yellow, 22), stagger: 0.05 },
      { node: toolkit.createSlidingStack(0.220, FELT_Y, 0.432, 12, venue.chips.white, 23), stagger: 0.10 },
    );
  } else {
    // COMMERCE FINAL TABLE
    populateCommonSeats(toolkit, chipBatcher, venue, new Set([0, 4]));
    addDealerPuck(propsGroup, reg, texFactory, 0.24, 0.33);

    // Hero side chip stacks, acrylic rack & mustard-strapped $100 cash bricks
    chipBatcher.addStack(-0.27, FELT_Y, 0.43, 15, venue.chips.black);
    chipBatcher.addStack(-0.31, FELT_Y, 0.36, 13, venue.chips.gold);
    addAcrylicChipRack(propsGroup, reg, chipBatcher, {
      x: -0.41,
      z: 0.49,
      yaw: 0.30,
      chipSpecs: [venue.chips.black, venue.chips.black, venue.chips.gold, venue.chips.cranberry, venue.chips.black],
    });
    addCashBrickStack(propsGroup, reg, texFactory, { x: 0.34, z: 0.47, yaw: -0.28, count: 3 });
    addCashBrickStack(propsGroup, reg, texFactory, { x: 0.42, z: -0.32, yaw: 0.55, count: 2 });

    // Full House board: J♣ J♠ 4♦ 9♥ 4♣ seated in front of the horseshoe pot fortress
    const board = ['Jc', 'Js', '4d', '9h', '4c'];
    board.forEach((code, i) => {
      toolkit.addCard(propsGroup, code, { x: (i - 2) * 0.067, z: 0.06, yaw: (i - 2) * 0.005, faceUp: true });
    });
    // Hero J♦ 9♠ with ~6° peek tilt
    toolkit.addCard(propsGroup, 'Jd', { x: -0.006, y: FELT_Y + 0.0053, z: 0.365, yaw: -0.06, tiltX: 0.105, faceUp: true });
    toolkit.addCard(propsGroup, '9s', { x: 0.062, y: FELT_Y + 0.0053, z: 0.368, yaw: 0.07, tiltX: 0.105, faceUp: true });

    // Villain A♠ Q♥ at Seat 4
    addSeatCardPair(toolkit, 4, 'As', 'Qh', true, 0.58);

    // Towering 58,200 pot fortress arranged around & behind the board for dramatic 360° presence
    chipBatcher.addStack(-0.275, FELT_Y, 0.055, 19, venue.chips.black);
    chipBatcher.addStack(-0.185, FELT_Y, -0.09, 17, venue.chips.gold);
    chipBatcher.addStack(-0.105, FELT_Y, -0.12, 13, venue.chips.cranberry);
    chipBatcher.addStack(-0.025, FELT_Y, -0.13, 12, venue.chips.violet);
    chipBatcher.addStack(0.055, FELT_Y, -0.12, 14, venue.chips.gold);
    chipBatcher.addStack(0.145, FELT_Y, -0.10, 18, venue.chips.black);
    chipBatcher.addStack(0.220, FELT_Y, 0.08, 17, venue.chips.gold);
    chipBatcher.addStack(0.265, FELT_Y, 0.14, 15, venue.chips.black);

    // Hero river call stacks sliding beside the board into the left flank of the fortress
    slidingStacks.push(
      { node: toolkit.createSlidingStack(-0.255, FELT_Y, 0.37, 16, venue.chips.black, 31), stagger: 0.0 },
      { node: toolkit.createSlidingStack(-0.195, FELT_Y, 0.39, 14, venue.chips.gold, 32), stagger: 0.06 },
    );
  }

  for (const s of slidingStacks) {
    slidingGroup.add(s.node);
  }
  chipBatcher.flush(propsGroup);

  return { scene, slidingStacks, spotLights };
}

// ---------------------------------------------------------------------------
// 6 Pre-Tuned Cinema Presets
// ---------------------------------------------------------------------------

function evaluatePreset(presetName, rawProgress = 0) {
  const progress = clamp01(rawProgress);
  const ease = easeInOutCubic(progress);

  switch (presetName) {
    case 'gardena_dolly':
      return {
        venueKey: 'gardena',
        eye: lerpVec3([0.22, 1.01, 0.94], [0.06, 0.94, 0.38], ease),
        aim: [-0.02, 0.825, -0.02],
        fov: lerp(38, 33, ease),
        roll: 0,
        chipProgress: smoothstep(0.18, 0.85, progress),
        chipOffset: [0, 0, -0.24],
      };

    case 'gardena_set_macro':
      return {
        venueKey: 'gardena',
        eye: lerpVec3([-0.22, 0.97, 0.72], [-0.14, 0.95, 0.60], ease),
        aim: [-0.01, 0.826, 0.20],
        fov: 32,
        roll: 0,
        chipProgress: 0.75 + 0.25 * progress,
        chipOffset: [0, 0, -0.24],
      };

    case 'bicycle_chip_track': {
      const chipProgress = smoothstep(0.08, 0.92, progress);
      const chipPos = [
        0.22 - 0.16 * chipProgress,
        0.845,
        0.48 - 0.34 * chipProgress,
      ];
      return {
        venueKey: 'bicycle',
        eye: lerpVec3([0.48, 0.97, 0.82], [0.16, 0.93, 0.34], ease),
        aim: lerpVec3(chipPos, [0.02, 0.835, 0.04], ease * 0.45),
        fov: lerp(36, 32, ease),
        roll: 0,
        chipProgress,
        chipOffset: [-0.16, 0, -0.34],
      };
    }

    case 'bicycle_royal_overhead': {
      const theta = lerp(-0.22, 0.18, ease);
      return {
        venueKey: 'bicycle',
        eye: [Math.sin(theta) * 0.55, 1.56, Math.cos(theta) * 0.58],
        aim: [0.02, 0.82, 0.14],
        fov: 36,
        roll: 0,
        chipProgress: 1,
        chipOffset: [-0.16, 0, -0.34],
      };
    }

    case 'commerce_orbit_360': {
      // Stately ~205° crane sweep (unhurried, cinema-grade orbit instead of a dizzying 360° spin)
      const theta = -0.52 + ease * (Math.PI * 1.14);
      const rX = lerp(1.34, 1.02, ease);
      const rZ = lerp(1.12, 0.90, ease);
      return {
        venueKey: 'commerce',
        eye: [
          Math.sin(theta) * rX,
          1.30 - 0.24 * Math.pow(ease, 1.35) + 0.03 * Math.sin(theta * 2),
          Math.cos(theta) * rZ,
        ],
        aim: [0, 0.84, 0.04 * (1 - ease)],
        fov: lerp(40, 34, ease),
        roll: 0,
        chipProgress: smoothstep(0.62, 0.95, progress),
        chipOffset: [0, 0, -0.24],
      };
    }

    case 'commerce_fullhouse_macro':
      return {
        venueKey: 'commerce',
        eye: lerpVec3([0.24, 0.99, 0.78], [0.12, 0.95, 0.64], ease),
        aim: [0, 0.84, 0.18],
        fov: 33,
        roll: 0,
        chipProgress: 1,
        chipOffset: [0, 0, -0.24],
      };

    default:
      return evaluatePreset('gardena_dolly', progress);
  }
}

// ---------------------------------------------------------------------------
// Mountable Single-WebGLRenderer 3D Cinematography Stage
// ---------------------------------------------------------------------------

function createFallback2DStage(wrap, mountRoot) {
  const canvas = document.createElement('canvas');
  canvas.className = 'tm-3d-canvas';
  canvas.style.cssText = 'position:absolute; inset:0; width:100%; height:100%; display:block;';
  wrap.appendChild(canvas);
  if (mountRoot) mountRoot.appendChild(wrap);

  const ctx = canvas.getContext('2d');
  let disposed = false;

  const paletteFor = venueKey => {
    if (venueKey === 'bicycle') return { felt: '#184b88', dark: '#0b2242', accent: '#ecc42e' };
    if (venueKey === 'commerce') return { felt: '#1f533d', dark: '#0c231a', accent: '#d8b468' };
    return { felt: '#195c40', dark: '#0b291c', accent: '#c84238' };
  };

  function paint2D(targetCtx, w, h, { venueKey = 'gardena', chipProgress = 0 } = {}) {
    if (!targetCtx || w <= 0 || h <= 0) return;
    const pal = paletteFor(venueKey);
    const bg = targetCtx.createRadialGradient(w * 0.5, h * 0.45, Math.min(w, h) * 0.08, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
    bg.addColorStop(0, pal.felt);
    bg.addColorStop(0.7, pal.dark);
    bg.addColorStop(1, '#080706');
    targetCtx.fillStyle = bg;
    targetCtx.fillRect(0, 0, w, h);

    targetCtx.save();
    targetCtx.strokeStyle = 'rgba(232, 202, 138, 0.42)';
    targetCtx.lineWidth = Math.max(2, w * 0.0025);
    targetCtx.beginPath();
    targetCtx.ellipse(w * 0.5, h * 0.52, w * 0.36, h * 0.28, 0, 0, Math.PI * 2);
    targetCtx.stroke();

    const p = clamp01(chipProgress);
    const chipY = h * (0.66 - 0.16 * p);
    for (let i = -1; i <= 1; i++) {
      targetCtx.fillStyle = i === 0 ? pal.accent : '#f5f0e2';
      targetCtx.beginPath();
      targetCtx.ellipse(w * 0.5 + i * w * 0.032, chipY, w * 0.015, h * 0.014, 0, 0, Math.PI * 2);
      targetCtx.fill();
    }
    targetCtx.restore();
  }

  function ensureMainSize() {
    const winW = typeof window !== 'undefined' ? window.innerWidth : 1280;
    const winH = typeof window !== 'undefined' ? window.innerHeight : 800;
    const w = Math.max(320, wrap.clientWidth || mountRoot?.clientWidth || winW || 1280);
    const h = Math.max(240, wrap.clientHeight || mountRoot?.clientHeight || winH || 800);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    return { w, h };
  }

  return {
    el: wrap,
    canvas,
    setVisible(visible) {
      if (disposed) return;
      wrap.style.visibility = visible ? 'visible' : 'hidden';
      wrap.style.opacity = visible ? '1' : '0';
    },
    renderFrame(params = {}) {
      if (disposed) return;
      const { w, h } = ensureMainSize();
      paint2D(ctx, w, h, params);
    },
    renderPreset(presetName, progress = 0, opts = {}) {
      if (disposed) return;
      const presetParams = evaluatePreset(presetName, progress);
      const { w, h } = ensureMainSize();
      paint2D(ctx, w, h, { ...presetParams, ...opts });
    },
    renderToCanvas(targetCanvas, presetName, progress = 0, opts = {}) {
      if (disposed || !targetCanvas) return;
      const presetParams = evaluatePreset(presetName, progress);
      paint2D(targetCanvas.getContext('2d'), targetCanvas.width, targetCanvas.height, { ...presetParams, ...opts });
    },
    destroy() {
      if (disposed) return;
      disposed = true;
      wrap.remove();
    },
  };
}

export function createMontage3DStage(mountRoot) {
  const wrap = document.createElement('div');
  wrap.className = 'tm-3d-viewport';

  let hasWebGL = false;
  try {
    const probe = document.createElement('canvas');
    hasWebGL = Boolean(probe.getContext('webgl2') || probe.getContext('webgl'));
  } catch {
    hasWebGL = false;
  }
  if (!hasWebGL) {
    return createFallback2DStage(wrap, mountRoot);
  }

  let renderer = null;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
      alpha: false,
    });
  } catch {
    return createFallback2DStage(wrap, mountRoot);
  }
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const canvas = renderer.domElement;
  canvas.className = 'tm-3d-canvas';
  canvas.style.cssText = 'position:absolute; inset:0; width:100%; height:100%; display:block;';

  wrap.appendChild(canvas);
  if (mountRoot) mountRoot.appendChild(wrap);

  // Offscreen linear HDR render target + Tall Grass chiaroscuro filmic post-grade
  // (pure lighting/color/halation/35mm grain — zero geometry distortion or cartoon outlines)
  const isWebGL2 = Boolean(renderer.capabilities.isWebGL2);
  const supportsFloatRT = isWebGL2 && Boolean(
    renderer.extensions?.has?.('EXT_color_buffer_float')
    || renderer.extensions?.has?.('EXT_color_buffer_half_float')
  );
  const sceneRT = new THREE.WebGLRenderTarget(1, 1, {
    type: supportsFloatRT ? THREE.HalfFloatType : THREE.UnsignedByteType,
    format: THREE.RGBAFormat,
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    depthBuffer: true,
    stencilBuffer: false,
    samples: isWebGL2 ? 4 : 0,
  });

  const postUniforms = {
    tScene: { value: sceneRT.texture },
    uResolution: { value: new THREE.Vector2(1, 1) },
    uClock: { value: 0 },
    uSeed: { value: 7.31 },
  };
  const postGeo = new THREE.PlaneGeometry(2, 2);
  const postMat = new THREE.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
    uniforms: postUniforms,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `,
    fragmentShader: `
      precision highp float;
      uniform sampler2D tScene;
      uniform vec2 uResolution;
      uniform float uClock;
      uniform float uSeed;
      varying vec2 vUv;

      float hash(vec2 p) {
        vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
        q += dot(q, q.yzx + 33.33);
        return fract((q.x + q.y) * q.z);
      }
      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
          f.y
        );
      }

      void main() {
        vec2 px = 1.0 / max(uResolution, vec2(1.0));
        vec3 lumW = vec3(0.2126, 0.7152, 0.0722);
        vec3 c = max(texture2D(tScene, vUv).rgb, vec3(0.0));

        // 8-tap warm tungsten optical halation around chandelier bulbs, brass trim & specular edges
        vec3 halo = vec3(0.0);
        for (int i = 0; i < 8; i++) {
          float a = float(i) * 0.78539816;
          float r = (mod(float(i), 2.0) < 0.5) ? 2.8 : 5.6;
          vec3 s = max(texture2D(tScene, vUv + vec2(cos(a), sin(a)) * px * r).rgb, vec3(0.0));
          vec3 excess = max(s - 0.88, vec3(0.0));
          halo += excess * vec3(1.0, 0.64, 0.34) + dot(excess, lumW) * vec3(0.24, 0.06, 0.01);
        }
        c += 0.032 * halo;

        // Filmic exposure & ACES curve (matches webgl-scene-engine.mjs FINISH pass)
        c *= 1.06;
        vec3 film = clamp((c * (2.51 * c + 0.03)) / (c * (2.43 * c + 0.59) + 0.14), 0.0, 1.0);

        // Tall Grass chiaroscuro split-toning: Prussian-indigo / slate-teal shadows vs sodium-amber highlights
        float luma = dot(film, lumW);
        vec3 shadowInk = mix(vec3(0.051, 0.106, 0.165), vec3(0.106, 0.227, 0.294), smoothstep(0.015, 0.24, luma));
        film += shadowInk * 0.86 * sqrt(max(luma, 0.0001)) * (1.0 - smoothstep(0.07, 0.38, luma));

        vec3 amber = vec3(0.957, 0.663, 0.251);
        film *= mix(vec3(1.0), amber / dot(amber, lumW), 0.10 * smoothstep(0.38, 0.88, luma));

        // High-contrast S-curve + cinematic radial vignette + sRGB transfer
        film = mix(film, smoothstep(0.02, 0.98, film), 0.26);
        vec2 dv = vUv - 0.5;
        float vig = clamp(1.0 - 0.30 * dot(dv, dv), 0.72, 1.0);
        film = pow(max(film, vec3(0.0)), vec3(1.0 / 2.2)) * vig;

        // Organic 12fps 35mm silver-halide film grain (clumps + crystals, midtone-weighted)
        vec2 pixel = vUv * uResolution;
        float frame = mod(floor(uClock * 12.0), 2048.0);
        float clumps = noise(pixel * 0.52 + vec2(frame * 17.3, uSeed * 31.7)) - 0.5;
        float crystals = hash(floor(pixel) + frame * 13.0 + uSeed) - 0.5;
        float outLuma = clamp(dot(film, lumW), 0.0, 1.0);
        float grainMask = mix(0.35, 1.0, 4.0 * outLuma * (1.0 - outLuma))
          * smoothstep(0.0, 0.08, outLuma)
          * (1.0 - smoothstep(0.86, 1.0, outLuma));
        vec3 grain = clumps * vec3(0.76, 0.73, 0.69) + crystals * vec3(0.25, 0.28, 0.32);

        gl_FragColor = vec4(clamp(film + 0.028 * grainMask * grain, 0.0, 1.0), 1.0);
      }
    `,
  });
  const postScene = new THREE.Scene();
  const postCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  postScene.add(new THREE.Mesh(postGeo, postMat));

  const reg = createResourceRegistry();
  const { pmremGenerator, envRT } = buildCasinoEnvMap(renderer);
  const texFactory = createTextureFactory(reg, renderer.capabilities.getMaxAnisotropy?.() || 4);
  const cardGeos = createRoundedCardGeometries(reg);
  const sharedChipGeo = reg.geo(new THREE.CylinderGeometry(CHIP_R, CHIP_R, CHIP_H, 24, 1, false));

  const venueScenes = {
    gardena: buildVenueScene('gardena', reg, texFactory, cardGeos, sharedChipGeo, envRT.texture),
    bicycle: buildVenueScene('bicycle', reg, texFactory, cardGeos, sharedChipGeo, envRT.texture),
    commerce: buildVenueScene('commerce', reg, texFactory, cardGeos, sharedChipGeo, envRT.texture),
  };

  const camera = new THREE.PerspectiveCamera(38, 16 / 9, 0.04, 40);
  let disposed = false;
  let lastSizeKey = '';

  function ensureRendererSize(cssW, cssH, dpr) {
    const key = `${cssW}x${cssH}@${dpr}`;
    if (key !== lastSizeKey) {
      renderer.setPixelRatio(dpr);
      renderer.setSize(cssW, cssH, false);
      const rtW = Math.max(1, Math.round(cssW * dpr));
      const rtH = Math.max(1, Math.round(cssH * dpr));
      sceneRT.setSize(rtW, rtH);
      postUniforms.uResolution.value.set(rtW, rtH);
      lastSizeKey = key;
    }
  }

  function renderInternal({
    venueKey = 'gardena',
    eye = [0.22, 1.01, 0.94],
    aim = [-0.02, 0.825, -0.02],
    fov = 38,
    roll = 0,
    chipProgress = 0,
    chipOffset = [0, 0, -0.26],
    timeSec = 0,
  }, width, height, dpr) {
    if (disposed) return;
    ensureRendererSize(width, height, dpr);

    const active = venueScenes[venueKey] || venueScenes.gardena;
    const pBase = clamp01(chipProgress);
    for (const item of active.slidingStacks) {
      const localP = smoothstep(item.stagger, 1.0, pBase * (1 + item.stagger * 0.25));
      item.node.position.set(
        item.node.userData.baseX ?? (item.node.userData.baseX = item.node.position.x),
        item.node.userData.baseY ?? (item.node.userData.baseY = item.node.position.y),
        item.node.userData.baseZ ?? (item.node.userData.baseZ = item.node.position.z),
      );
      item.node.position.x += chipOffset[0] * localP;
      item.node.position.y += chipOffset[1] * localP;
      item.node.position.z += chipOffset[2] * localP;
    }

    // Gentle living warm chandelier shimmer preserving asymmetric key/fill ratio
    const flicker = 1.0 + 0.020 * Math.sin(timeSec * 3.1) + 0.011 * Math.cos(timeSec * 5.7);
    for (const spot of active.spotLights) {
      const baseIntensity = spot.userData.baseIntensity ?? 12.0;
      spot.intensity = baseIntensity * flicker;
    }

    camera.fov = fov;
    camera.aspect = width / Math.max(1, height);
    camera.updateProjectionMatrix();
    camera.position.set(eye[0], eye[1], eye[2]);
    camera.lookAt(aim[0], aim[1], aim[2]);
    if (Math.abs(roll) > 1e-6) camera.rotateZ(roll);

    renderer.setRenderTarget(sceneRT);
    renderer.clear();
    renderer.render(active.scene, camera);

    renderer.setRenderTarget(null);
    postUniforms.uClock.value = timeSec;
    postUniforms.uSeed.value = venueKey === 'bicycle' ? 13.7 : venueKey === 'commerce' ? 23.1 : 7.31;
    renderer.render(postScene, postCamera);
  }

  function getMainViewportDims() {
    const winW = typeof window !== 'undefined' ? window.innerWidth : 1280;
    const winH = typeof window !== 'undefined' ? window.innerHeight : 800;
    const dpr = Math.min(typeof window !== 'undefined' ? (window.devicePixelRatio || 1) : 1, 2);
    const cssW = Math.max(320, wrap.clientWidth || mountRoot?.clientWidth || winW || 1280);
    const cssH = Math.max(240, wrap.clientHeight || mountRoot?.clientHeight || winH || 800);
    return { cssW, cssH, dpr };
  }

  function setVisible(visible) {
    if (disposed) return;
    wrap.style.visibility = visible ? 'visible' : 'hidden';
    wrap.style.opacity = visible ? '1' : '0';
  }

  function renderFrame(params = {}) {
    if (disposed) return;
    const { cssW, cssH, dpr } = getMainViewportDims();
    renderInternal(params, cssW, cssH, dpr);
  }

  function renderPreset(presetName, progress = 0, opts = {}) {
    if (disposed) return;
    const presetParams = evaluatePreset(presetName, progress);
    const { cssW, cssH, dpr } = getMainViewportDims();
    renderInternal({ ...presetParams, ...opts }, cssW, cssH, dpr);
  }

  function renderToCanvas(targetCanvas, presetName, progress = 0, opts = {}) {
    if (disposed || !targetCanvas) return;
    const tw = Math.max(1, targetCanvas.width | 0);
    const th = Math.max(1, targetCanvas.height | 0);
    const scale = Math.min(1, 960 / tw, 640 / th);
    const rw = Math.max(1, Math.round(tw * scale));
    const rh = Math.max(1, Math.round(th * scale));

    const presetParams = evaluatePreset(presetName, progress);
    renderInternal({ ...presetParams, ...opts }, rw, rh, 1);

    const ctx2d = targetCanvas.getContext('2d');
    if (ctx2d) {
      ctx2d.clearRect(0, 0, tw, th);
      ctx2d.drawImage(canvas, 0, 0, rw, rh, 0, 0, tw, th);
    }
  }

  function destroy() {
    if (disposed) return;
    disposed = true;
    reg.disposeAll();
    sceneRT.dispose();
    postGeo.dispose();
    postMat.dispose();
    pmremGenerator.dispose();
    envRT.dispose();
    renderer.dispose();
    wrap.remove();
  }

  return {
    el: wrap,
    canvas,
    setVisible,
    renderFrame,
    renderPreset,
    renderToCanvas,
    destroy,
  };
}
