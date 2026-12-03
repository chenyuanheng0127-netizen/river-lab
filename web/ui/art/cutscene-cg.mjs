// First-person camera marks and physical sets. Dimensions are metres, with Y up.
import { createSceneMesh, MATERIAL, renderSceneMesh } from './webgl-scene-engine.mjs';

const brass = '#b19461',
  bronze = '#755b43',
  steel = '#727c80',
  black = '#232529';
const ivory = '#e7dac5',
  walnut = '#71503b',
  emerald = '#38826f',
  coral = '#ff6355';
const tau = 2 * Math.PI;
const hash = (n) => {
  const x = Math.sin(n * 85.13 + 3.48) * 45733.36;
  return x - Math.floor(x);
};
const linear = (hex) => [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2);

// Median linear luminance on the two cheeks in the reference still is .131 / .0435.
// Keep the practical at three units of irradiance per unit of sky fill.
export const FILM_LIGHT = Object.freeze({ key:'#f4a940', rim:'#e88b28', shadow:'#0d1b2a', fill:'#1b3a4b', keyToFill:3 });
export function splitLighting(colors) {
  const tint=(values,color,mix)=>values.map((v,i)=>v*(1-mix)+linear(color)[i]*mix);
  return { ...colors, zenith:tint(colors.zenith,FILM_LIGHT.shadow,.48), horizon:tint(colors.horizon,FILM_LIGHT.fill,.17),
    accent:tint(colors.accent,FILM_LIGHT.fill,.55).map(v=>v/FILM_LIGHT.keyToFill),
    keyColor:tint(colors.keyColor,FILM_LIGHT.key,.58) };
}

let grainTile;
const filmBuffers=new WeakMap();
export function filmPainter(paint) {
  return function(ctx,w,h,t=0,...args) {
    if(!ctx || w<=0 || h<=0) return false;
    if(!ctx.canvas || !globalThis.document?.createElement) return paint(ctx,w,h,t,...args);
    let buffer=filmBuffers.get(ctx);
    if(!buffer){
      const canvas=document.createElement('canvas');
      buffer=canvas.getContext('2d');
      if(!buffer) return paint(ctx,w,h,t,...args);
      filmBuffers.set(ctx,buffer);
    }
    if(buffer.canvas.width!==w) buffer.canvas.width=w;
    if(buffer.canvas.height!==h) buffer.canvas.height=h;
    const result=paint(buffer,w,h,t,...args);
    const ptr=args.find(a=>a && typeof a==='object' && Number.isFinite(a.x) && Number.isFinite(a.y));
    if(ptr && (Math.abs(ptr.x)>0.001 || Math.abs(ptr.y)>0.001)){
      const overW=w*0.046, overH=h*0.046;
      const panX=Math.tanh(ptr.x*1.15)*w*0.019;
      const panY=Math.tanh(ptr.y*1.15)*h*0.015;
      ctx.drawImage(buffer.canvas,-overW*0.5-panX,-overH*0.5-panY,w+overW,h+overH);
    } else {
      ctx.drawImage(buffer.canvas,0,0,w,h);
    }
    if(!grainTile){
      const tile=document.createElement('canvas');
      tile.width=tile.height=96;
      const g=tile.getContext('2d'), pixels=g.createImageData(96,96);
      for(let i=0;i<96*96;i++){
        const value=255*(.65*hash(i)+.35*hash((i>>1)+8749));
        pixels.data.set([value,value,value,255],i*4);
      }
      g.putImageData(pixels,0,0);grainTile=tile;
    }
    ctx.save();
    ctx.globalCompositeOperation='soft-light';
    const split=ctx.createLinearGradient(0,h*.65,w,h*.25);
    split.addColorStop(0,'#0d1b2a');split.addColorStop(.48,'#1b3a4b');split.addColorStop(1,'#e88b28');
    ctx.globalAlpha=.26;ctx.fillStyle=split;ctx.fillRect(0,0,w,h);
    ctx.globalAlpha=.16;ctx.fillStyle=ctx.createPattern(grainTile,'repeat');
    const frame=Math.floor(t*24), dx=(frame*31)%96,dy=(frame*17)%96;
    ctx.translate(dx,dy);ctx.fillRect(-dx,-dy,w,h);ctx.restore();
    return result;
  };
}

function rod(m, a, b, r, color, mat = 'metal', sides = 10) {
  const axis = b.map((x, i) => x - a[i]);
  const len = Math.hypot(...axis);
  if (len < 0.0001) return;
  const [x, y, z] = axis.map((v) => v / len);
  const h = Math.hypot(x, z);
  const u = h > 0.0001 ? [z / h, 0, -x / h] : [1, 0, 0];
  const v = [y * u[2], z * u[0] - x * u[2], -y * u[0]];
  const normal = (i) => u.map((n, j) => n * Math.cos((i * tau) / sides) + v[j] * Math.sin((i * tau) / sides));
  const point = (end, n) => end.map((e, j) => e + n[j] * r);
  for (let i = 0; i < sides; i++) {
    const n = normal(i),
      k = normal(i + 1);
    m.face([point(a, n), point(b, n), point(b, k), point(a, k)], color, mat, [n, n, k, k]);
  }
}

// Signs share one glyph atlas per set. The type is projected with the surface it is printed on.
function sign(m, s, text, x, y, z, w, h, color = ivory, { flat = false, ink = false, pulse = false } = {}) {
  const row = s.labels.indexOf(text),
    top = row / s.labels.length,
    bottom = (row + 1) / s.labels.length;
  const corners = [
    [-1, 1],
    [1, 1],
    [1, -1],
    [-1, -1],
  ].map(([a, b]) => [x + (a * w) / 2, y + (flat ? 0 : (b * h) / 2), z - (flat ? (b * h) / 2 : 0)]);
  m.face(
    corners,
    color,
    ink ? 'print' : pulse ? 'signalText' : 'lettering',
    Array(4).fill(flat ? [0, 1, 0] : [0, 0, 1]),
    [
      [0, top],
      [1, top],
      [1, bottom],
      [0, bottom],
    ]
  );
}

// Pure first-person architectural & environmental sets (zero low-poly human mannequins).

function cup(m, x, y, z, r, color = ivory, handle = true) {
  m.lathe(
    x,
    y,
    z,
    [
      [r * 0.64, 0],
      [r * 0.79, 0.06 * r],
      [r, 0.99 * r],
      [r, 1.52 * r],
      [r * 0.86, 1.54 * r],
      [r * 0.84, 0.47 * r],
      [0, 0.43 * r],
    ],
    color,
    'travertine',
    1,
    28
  );
  m.lathe(
    x,
    y,
    z,
    [
      [0, 1.17 * r],
      [0.87 * r, 1.17 * r],
    ],
    '#39261d',
    'leather',
    1,
    26
  );
  if (!handle) return;
  const loop = (i) => [
    x + r * (0.85 + 0.68 * Math.sin((i * Math.PI) / 10)),
    y + r * (0.85 + 0.44 * Math.cos((i * Math.PI) / 10)),
    z,
  ];
  for (let i = 0; i < 10; i++) rod(m, loop(i), loop(i + 1), r * 0.105, color, 'travertine', 8);
}

function chip(m, x, y, z, r, color) {
  const h = r * 0.19;
  m.lathe(
    x,
    y,
    z,
    [
      [0, 0],
      [r * 0.96, 0],
      [r, h * 0.2],
      [r, h * 0.87],
      [r * 0.96, h],
      [0, h],
    ],
    color,
    'plaster',
    1,
    28
  );
  for (let i = 0; i < 6; i++) {
    const a = (i * tau) / 6,
      pos = (rad, ang, dy) => [x + rad * Math.cos(ang), y + dy, z + rad * Math.sin(ang)];
    m.face(
      [
        pos(r * 0.74, a - 0.13, h + 0.0004),
        pos(r * 0.74, a + 0.13, h + 0.0004),
        pos(r * 0.975, a + 0.13, h + 0.0004),
        pos(r * 0.975, a - 0.13, h + 0.0004),
      ],
      ivory,
      'plaster',
      Array(4).fill([0, 1, 0])
    );
    m.face(
      [
        pos(r * 1.002, a - 0.13, 0),
        pos(r * 1.002, a + 0.13, 0),
        pos(r * 1.002, a + 0.13, h),
        pos(r * 1.002, a - 0.13, h),
      ],
      ivory,
      'plaster'
    );
  }
  m.lathe(
    x,
    y + h + 0.0006,
    z,
    [
      [r * 0.53, 0],
      [r * 0.58, 0],
    ],
    ivory,
    'plaster',
    1,
    26
  );
}

function lamp(m, x, y, z, h = 1, r = 0.24) {
  m.lathe(
    x,
    y,
    z,
    [
      [0, 0],
      [r * 0.63, 0],
      [r * 0.7, 0.035],
      [r * 0.54, 0.065],
      [0.035, 0.085],
      [0.023, h - 0.12],
      [0.07, h - 0.1],
    ],
    brass,
    'metal',
    1,
    24
  );
  m.lathe(
    x,
    y + h,
    z,
    [
      [r, -0.09],
      [r, 0.005],
      [r * 0.54, 0.17],
      [r * 0.1, 0.18],
    ],
    brass,
    'metal',
    1,
    32
  );
  m.lathe(
    x,
    y + h - 0.088,
    z,
    [
      [0, 0],
      [r * 0.96, 0],
    ],
    '#ffdb91',
    'lamp',
    1,
    28
  );
}

function bench(m, x, y, z, w, d, color = walnut) {
  m.block(x, y - 0.055, z, w, 0.11, d, color, 'walnut', 0.028);
  for (const side of [-1, 1])
    m.block(x + side * (w / 2 - 0.14), y / 2 - 0.05, z, 0.09, y - 0.1, d * 0.8, black, 'metal', 0.015);
}

function windowFrame(m, z, w, h, { wood = false, sill = 0.65, step = 1.42 } = {}) {
  const color = wood ? walnut : steel,
    material = wood ? 'walnut' : 'metal';
  for (let x = -w / 2; x <= w / 2 + 0.01; x += step)
    m.block(x, (h + sill) / 2, z, 0.059, h - sill, 0.095, color, material, 0.009);
  for (const y of [sill, h * 0.72, h]) m.block(0, y, z, w, 0.07, 0.13, color, material, 0.011);
  m.block(0, sill * 0.5, z, w, sill, 0.2, wood ? '#756455' : '#464b4d', 'plaster');
  m.block(0, sill, z, w, 0.081, 0.34, color, material, 0.01);
}

function deskKeys(m, x, y, z, w, d) {
  m.block(x, y, z, w, 0.036, d, black, 'metal', 0.014);
  for (let row = 0; row < 5; row++)
    for (let col = 0; col < 14; col++) {
      if (row === 4 && col > 3 && col < 10) continue;
      m.block(
        x + ((col - 6.5) * w) / 15,
        y + 0.024,
        z + ((row - 2) * d) / 5.8,
        w / 17,
        0.015,
        d / 7,
        '#69675f',
        'plaster',
        0.003
      );
    }
  m.block(x, y + 0.024, z + (2 * d) / 5.8, w * 0.39, 0.015, d / 7, '#838075', 'plaster', 0.003);
}

function phone(m, x, y, z, buzzing = false) {
  m.block(x, y + 0.018, z, 0.16, 0.034, 0.3, black, 'metal', 0.016, -0.08);
  m.block(x, y + 0.036, z, 0.145, 0.006, 0.26, '#80c8af', buzzing ? 'signalLamp' : 'lamp', 0.011, -0.08);
  for (let i = 0; i < 3; i++)
    m.block(x - 0.009, y + 0.04, z - 0.067 + i * 0.037, 0.09 - i * 0.011, 0.001, 0.008, '#38555a', 'plaster', 0, -0.08);
}

function feltTable(m, x, z, r, cloth = emerald, seats = 5) {
  m.lathe(
    x,
    0,
    z,
    [
      [r * 0.4, 0],
      [r * 0.43, 0.07],
      [r * 0.25, 0.15],
      [r * 0.21, 0.61],
      [r * 0.7, 0.7],
    ],
    bronze,
    'metal',
    1.65,
    28
  );
  m.lathe(
    x,
    0.7,
    z,
    [
      [r * 0.9, 0],
      [r * 1.02, 0.04],
      [r * 1.04, 0.1],
      [r, 0.15],
      [r * 0.9, 0.15],
      [r * 0.88, 0.123],
    ],
    '#513c33',
    'leather',
    1.64,
    40
  );
  m.lathe(
    x,
    0.82,
    z,
    [
      [r * 0.91, 0],
      [0, 0],
    ],
    cloth,
    'felt',
    1.64,
    40
  );
  for (let i = 0; i < seats; i++) {
    const a = (i * tau) / seats,
      cx = x + Math.cos(a) * r * 1.95,
      cz = z + Math.sin(a) * r * 1.32;
    m.lathe(
      cx,
      0,
      cz,
      [
        [0.16, 0],
        [0.17, 0.035],
        [0.038, 0.07],
        [0.038, 0.43],
        [0.21, 0.45],
        [0.23, 0.51],
        [0, 0.53],
      ],
      '#423b38',
      'leather',
      1,
      16
    );
  }
}

function ridges(m, seed, base, relief, color) {
  const at = (x, d) => [
    x,
    base +
      relief *
        (0.49 +
          0.22 * Math.sin(x * 0.17 + d * 0.1 + seed) +
          0.16 * Math.cos(x * 0.42 - d * 0.25) +
          hash(x * 4 + d + seed) * 0.27),
    -d,
  ];
  for (let d = 27; d < 66; d += 7)
    for (let x = -80; x < 80; x += 4) {
      const a = at(x, d),
        b = at(x + 4, d),
        c = at(x + 4, d + 7),
        e = at(x, d + 7);
      m.face([a, b, c], color, 'terrain');
      m.face([a, c, e], color, 'terrain');
      if (d === 27) m.face([[x, -3, -d], a, b, [x + 4, -3, -d]], color, 'terrain', Array(4).fill([0, 0.3, 1]));
    }
}

function city(m, seed, depth, tall, colors) {
  for (let i = 0; i < 31; i++) {
    const x = (i - 15) * 2.9 + hash(i) * 1.6,
      z = -depth - hash(i + seed) * 12;
    const h = 1.4 + tall * (0.15 + 0.85 * hash(i * 3 + seed)),
      w = 1.45 + hash(i + 4) * 2,
      c = colors[i % colors.length];
    m.block(x, h / 2, z, w, h, 1.65 + hash(i) * 2.5, c, 'facade', 0.07);
    if (i % 3 === 0) {
      m.block(x, h + 0.2, z, w * 0.75, 0.48, 1.55, c, 'metal', 0.03);
      m.block(x, h + 0.46, z, w * 0.73, 0.035, 1.52, i % 2 ? '#b3cbbb' : '#deb881', 'lamp');
    }
  }
}

function layoff(m, s) {
  m.block(0, -0.12, -5, 32, 0.24, 30, '#514e51', 'stone');
  city(m, 21, 32, 10, ['#697981', '#586974']);
  // Behind the bridge the occupied labs are visible through a continuous curtain wall.
  m.block(-4.7, 2.15, -10.9, 10, 4.3, 0.19, '#657783', 'metal');
  for (const floor of [0, 2.08, 4.16]) {
    m.block(-4.7, floor, -8.69, 10, 0.14, 4.61, '#81919a', 'plaster');
    if (floor === 0) continue;
    for (let bay = 0; bay < 7; bay++) {
      const x = -9.16 + bay * 1.45;
      m.block(x, floor - 0.12, -8.13, 1.01, 0.025, 0.08, bay % 3 ? '#a3ada5' : '#c3ad94', 'lamp');
      m.block(x, floor - 1.32, -8.04, 1.12, 0.055, 0.57, '#677574', 'metal');
      m.block(x + 0.44, floor - 1.67, -8.05, 0.051, 0.7, 0.46, steel, 'metal');
      m.block(x - 0.18, floor - 1.15, -8.11, 0.36, 0.26, 0.045, black, 'metal', 0.01);
    }
  }
  for (let bay = 0; bay < 15; bay++) m.block(-9.65 + bay * 0.705, 2.08, -6.42, 0.043, 4.15, 0.054, steel, 'metal');
  m.block(-4.7, 2.08, -6.5, 10, 4.15, 0.025, '#93abb7', 'glass');
  m.block(7.7, 3.3, -12, 8, 6.6, 6, '#6b7a83', 'facade', 0.14);
  for (const y of [3.25, 5.1]) m.block(0, y, -7, 17, 0.18, 2.1, steel, 'metal', 0.035);
  m.block(0, 4.16, -6.5, 16.8, 1.7, 0.04, '#95a7b6', 'glass');
  for (let i = -8; i <= 8; i++) {
    m.block(i, 4.16, -5.99, 0.055, 1.7, 0.095, steel, 'metal');
    if (i % 2 === 0) rod(m, [i, 3.35, -6], [i + 1, 5.03, -6], 0.033, steel);
  }
  for (const x of [-3.5, 1.5, 3.1, 4.7]) {
    m.block(x, 0.55, -2.3, 0.36, 1.1, 1.4, '#676866', 'metal', 0.075);
    m.block(x, 0.96, -1.59, 0.25, 0.035, 0.014, coral, 'signalLamp');
    rod(m, [x, 0.77, -2.08], [x + 0.49, 0.77, -2.08], 0.032, steel);
  }
  m.block(0.93, 1.38, -2.1, 1.24, 0.35, 0.1, black, 'metal', 0.03);
  sign(m, s, 'ACCESS REVOKED', 0.93, 1.38, -2.044, 1.38, 0.22, coral, { pulse: true });
  for (const x of [-4.5, 4.8]) m.block(x, 2.1, -3, 0.28, 4.2, 0.46, steel, 'metal', 0.02);
  m.block(0, 4.25, -3.8, 12, 0.24, 4, '#788085', 'metal', 0.035);
  // Looking through the open passenger door, the headrest frames the lobby.
  m.block(-1.01, 0.18, 0.25, 2.12, 0.31, 1.72, '#41474d', 'metal', 0.09);
  m.block(-1.01, 0.286, 1.06, 2.02, 0.104, 0.12, '#595e61', 'leather', 0.028);
  rod(m, [-2.01, 0.27, 0.91], [-2.18, 1.69, 0.41], 0.069, '#505860', 'metal');
  m.block(-0.93, 0.425, 0.26, 1.13, 0.27, 0.91, '#514e50', 'leather', 0.12);
  m.block(-0.331, 0.489, 0.038, 0.066, 0.157, 0.082, black, 'leather', 0.016);
  m.block(-0.331, 0.57, 0.038, 0.053, 0.016, 0.056, '#aa473f', 'plaster', 0.005);
  m.block(-0.93, 0.87, -0.25, 1.07, 0.92, 0.19, '#514e50', 'leather', 0.088);
  for (const x of [-1.07, -0.79]) rod(m, [x, 1.29, -0.25], [x, 1.47, -0.25], 0.014, steel);
  m.block(-0.93, 1.54, -0.25, 0.49, 0.25, 0.18, '#514e50', 'leather', 0.074);
  const x = -0.93,
    z = 0.22,
    card = '#a49379';
  m.block(x, 0.6, z, 0.93, 0.08, 0.62, card, 'plaster', 0.012);
  for (const side of [-1, 1]) {
    m.block(x + side * 0.45, 0.86, z, 0.035, 0.54, 0.63, card, 'plaster', 0.006);
    m.block(x, 0.78, z + side * 0.3, 0.89, 0.38, 0.032, card, 'plaster', 0.004);
    m.block(x, 0.98, z + side * 0.38, 0.88, 0.018, 0.16, '#ad9c80', 'plaster');
  }
  m.block(x - 0.16, 0.96, z - 0.08, 0.12, 0.57, 0.38, '#324956', 'leather', 0.013, 0.11);
  m.block(x - 0.145, 1.24, z - 0.08, 0.087, 0.008, 0.35, ivory, 'plaster', 0, 0.11);
  cup(m, x + 0.16, 0.88, z + 0.01, 0.112);
  const band = (i) => [
    x - 0.21 + 0.146 * Math.cos((Math.PI * i) / 12),
    1.04 + 0.204 * Math.sin((Math.PI * i) / 12),
    z + 0.16,
  ];
  for (let i = 0; i < 12; i++) rod(m, band(i), band(i + 1), 0.017, '#424850', 'leather', 8);
  for (const side of [-1, 1])
    m.block(x - 0.21 + side * 0.145, 1.035, z + 0.16, 0.059, 0.119, 0.093, black, 'leather', 0.025, side * 0.15);
  m.block(x + 0.33, 0.995, z + 0.3, 0.165, 0.012, 0.105, '#ddd5be', 'plaster', 0.006, 0.16);
  // The ID has slipped over the rim by its clip, facing the person leaving the lobby.
  m.block(x + 0.26, 0.86, z + 0.323, 0.124, 0.173, 0.009, '#d4d2c6', 'plaster', 0.009);
  m.block(x + 0.26, 0.951, z + 0.326, 0.041, 0.026, 0.013, steel, 'metal', 0.004);
  m.block(x + 0.26, 0.905, z + 0.329, 0.101, 0.022, 0.002, '#3e5869', 'plaster');
  m.block(x + 0.23, 0.86, z + 0.329, 0.032, 0.039, 0.002, '#697578', 'plaster');
  for (let i = 0; i < 3; i++)
    m.block(x + 0.277, 0.874 - i * 0.012, z + 0.329, 0.041, 0.005, 0.002, '#73726a', 'plaster');
  m.block(x + 0.26, 0.803, z + 0.329, 0.083, 0.014, 0.002, '#86453d', 'plaster');
  m.block(x - 0.2, 0.806, z + 0.32, 0.32, 0.126, 0.008, '#d8cdaf', 'plaster', 0.002);
  sign(m, s, 'RESEARCH', x - 0.2, 0.822, z + 0.326, 0.46, 0.051, '#35444b', { ink: true });
  for (let i = 0; i < 3; i++)
    m.block(x - 0.23 + i * 0.008, 0.788 - i * 0.009, z + 0.326, 0.18 - i * 0.025, 0.002, 0.002, '#68645a', 'plaster');
}

function bedroom(m, s) {
  m.block(0, -0.06, -2, 9, 0.12, 9, '#5a493d', 'walnut');
  city(m, 13, 17, 4, ['#44434d', '#384956']);
  windowFrame(m, -2.3, 8, 3.15, { wood: true, sill: 1.08, step: 1.16 });
  m.block(-2.98, 1.57, -0.16, 0.18, 3.14, 4.35, '#978879', 'plaster');
  bench(m, -0.26, 0.78, -0.55, 2.7, 1.14);
  for (let i = 0; i < 4; i++)
    m.block(
      -0.72 + i * 0.034,
      1.145 + i * 0.018,
      -2.23,
      0.82 - i * 0.095,
      0.035,
      0.17,
      '#8e9993',
      'felt',
      0.015,
      Math.sin(i) * 0.07
    );
  // The wet edge hangs over the sill directly under the leak.
  m.block(-0.69, 1.044, -2.113, 0.52, 0.183, 0.03, '#6c817d', 'felt', 0.012);
  m.moving(2, () => {
    m.lathe(
      -0.71,
      1.24,
      -2.126,
      [
        [0, 0],
        [0.011, 0.014],
        [0.007, 0.031],
        [0, 0.056],
      ],
      '#b6d7d3',
      'glass',
      1,
      8
    );
  });
  lamp(m, -1.23, 0.79, -0.68, 0.55, 0.225);
  deskKeys(m, -0.3, 0.818, -0.4, 0.72, 0.3);
  m.block(-0.3, 1.053, -0.59, 0.74, 0.46, 0.038, black, 'metal', 0.017);
  m.block(-0.3, 1.055, -0.568, 0.685, 0.399, 0.005, '#93b29d', 'monitor');
  m.moving(1, () => phone(m, 0.4, 0.791, -0.32, true));
  cup(m, 0.71, 0.8, -0.74, 0.081, ivory);
  m.block(1.92, 0.33, -1.3, 0.94, 0.62, 1.7, '#847968', 'felt', 0.06);
  m.block(1.92, 0.68, -1.91, 0.69, 0.12, 0.4, ivory, 'felt', 0.05);
}

function doorway(m, s) {
  m.block(0, -0.08, -3, 8, 0.16, 12, '#70563e', 'walnut');
  m.block(-2.58, 1.6, -2.8, 2.85, 3.2, 0.18, '#897667', 'plaster');
  m.block(2.01, 1.6, -2.8, 3.9, 3.2, 0.18, '#897667', 'plaster');
  m.block(-0.55, 2.82, -2.8, 1.28, 0.76, 0.18, '#897667', 'plaster');
  m.block(-0.65, 1.3, -5.3, 3.2, 2.6, 0.1, '#d49a59', 'plaster');
  m.block(-0.61, 2.32, -5.2, 1.5, 0.09, 0.025, '#ffe6a7', 'lamp');
  for (const x of [-1.18, 0.08]) m.block(x, 1.22, -2.72, 0.09, 2.44, 0.22, walnut, 'walnut', 0.012);
  m.block(-1.66, 1.18, -2.27, 1.26, 2.34, 0.065, walnut, 'walnut', 0.012, 0.72);
  bench(m, -0.03, 0.83, 0.32, 2.16, 0.98);
  // Takeout paper bag & two hot cups set down on the entry table beside the notebook
  m.moving(3, () => {
    const bx = -0.78,
      bz = 0.22;
    for (const side of [-1, 1]) {
      rod(m, [bx, 1.19, bz], [bx + side * 0.075, 1.08, bz], 0.008, '#bcad8b', 'felt', 8);
    }
    m.contour(
      [
        [bx, 0.835, bz, 0.125, 0.082],
        [bx, 0.855, bz, 0.146, 0.091],
        [bx, 1.055, bz, 0.126, 0.076],
        [bx, 1.095, bz, 0.106, 0.054],
      ],
      '#bf8a56',
      'plaster',
      8
    );
    m.block(bx, 1.088, bz, 0.19, 0.022, 0.09, '#ae784a', 'plaster', 0.007);
    m.block(bx + 0.032, 1.00, bz + 0.078, 0.068, 0.092, 0.004, ivory, 'plaster', 0, -0.05);
  });
  cup(m, 0.62, 0.835, 0.26, 0.074, ivory, false);
  m.block(-0.18, 0.852, 0.32, 0.48, 0.041, 0.56, '#d3bd92', 'leather', 0.012);
  m.block(-0.18, 0.876, 0.32, 0.467, 0.013, 0.544, ivory, 'gridPaper', 0.006);
  sign(m, s, '随身手记', -0.18, 0.884, 0.145, 0.51, 0.064, '#35403b', { flat: true, ink: true });
  for (let i = 0; i < 4; i++)
    m.block(
      -0.25 + i * 0.023,
      0.885,
      0.232 + i * 0.063,
      0.18 + i * 0.019,
      0.002,
      0.003,
      '#65594d',
      'plaster',
      0,
      0.06 * i
    );
  rod(m, [0.17, 0.856, 0.44], [0.37, 0.856, 0.1], 0.014, '#363b3e');
  rod(m, [0.37, 0.856, 0.1], [0.39, 0.855, 0.066], 0.009, brass);
  m.moving(1, () => chip(m, -0.58, 0.835, 0.5, 0.071, '#b83035'));
}

function cockpit(m, wipers) {
  // The raked pillars meet the roof and the scuttle at the edge of the actual windscreen.
  for (const side of [-1, 1]) {
    rod(m, [side * 1.25, 0.76, -0.48], [side * 0.95, 1.91, 0.48], 0.081, '#4c4845', 'leather', 12);
    m.block(side * 1.2, 0.69, 0.4, 0.2, 0.4, 1.7, black, 'leather', 0.07);
  }
  m.block(0, 1.95, 0.61, 2.17, 0.16, 0.47, '#4c4847', 'felt', 0.06);
  m.block(0, 0.58, -0.23, 2.55, 0.38, 0.75, '#3e4043', 'leather', 0.105);
  m.block(-0.51, 0.7, -0.12, 0.68, 0.31, 0.47, black, 'leather', 0.12);
  const rim = (a) => [-0.49 + 0.289 * Math.cos(a), 0.885 + 0.264 * Math.sin(a), 0.31 - 0.109 * Math.sin(a)];
  const driveWheel = () => {
    for (let i = 0; i < 32; i++) rod(m, rim((tau * i) / 32), rim((tau * (i + 1)) / 32), 0.023, '#383c3d', 'leather', 8);
    for (const a of [0.08, Math.PI - 0.08, 1.5 * Math.PI]) rod(m, [-0.49, 0.885, 0.31], rim(a), 0.022, steel);
    m.block(-0.49, 0.885, 0.31, 0.201, 0.104, 0.064, black, 'leather', 0.036);
  };
  m.moving(7, driveWheel);
  for (const x of [-0.62, -0.39]) {
    for (let i = 0; i < 11; i++) {
      const a = (Math.PI * i) / 10;
      m.block(x + 0.074 * Math.cos(a), 0.787 + 0.063 * Math.sin(a), 0.124, 0.009, 0.014, 0.004, '#90beb2', 'lamp');
    }
    rod(m, [x, 0.785, 0.128], [x + 0.035, 0.815, 0.128], 0.0045, coral, 'lamp', 6);
  }
  for (let i = 0; i < 8; i++) m.block(0.23 + i * 0.045, 0.676, 0.15, 0.021, 0.063, 0.009, steel, 'metal');
  rod(m, [0.0, 1.89, 0.26], [0.0, 1.74, 0.22], 0.026, black);
  m.block(0.0, 1.69, 0.21, 0.39, 0.13, 0.075, black, 'leather', 0.032);
  m.block(0.0, 1.692, 0.251, 0.35, 0.094, 0.006, '#879197', 'metal', 0.014);
  if (wipers)
    for (let i = 0; i < 2; i++) {
      const x = -0.82 + 1.12 * i;
      m.moving(i + 1, () => {
        rod(m, [x, 0.78, -0.48], [x + 0.62, 0.78, -0.48], 0.009, steel);
        rod(m, [x + 0.36, 0.78, -0.48], [x + 1.04, 0.78, -0.48], 0.013, black, 'leather', 8);
      });
    }
}

function road(m, s, desert) {
  m.block(0, -0.075, -35, 70, 0.14, 103, desert ? '#b59879' : '#30383c', desert ? 'terrain' : 'street');
  m.block(0, -0.015, -36, desert ? 9 : 10, 0.03, 104, desert ? '#55535b' : '#414548', desert ? 'plaster' : 'street');
  for (const x of [-4.15, 4.15, -0.15])
    m.block(x, 0.006, -39, 0.069, 0.008, 106, x < 0 ? '#d3b36e' : '#d8c9a9', 'plaster');
  m.moving(3, () => {
    for (let i = 0; i < 21; i++)
      for (const x of [-2.12, 2.03]) m.block(x, 0.014, 10 - i * 4.6, 0.069, 0.008, 1.62, '#d3cdbd', 'plaster');
  });
  if (!desert)
    m.moving(5, () => {
      const signs = s.labels;
      for (let i = 0; i < 22; i++)
        for (const side of [-1, 1]) {
          const x = side * (6.85 + hash(i % 12) * 0.95),
            z = 4 - i * 4.6,
            y = 1.7 + hash((i % 12) + side) * 0.7;
          const color = [coral, '#e4a04d', '#68c6a6', '#e0b78d'][i % 4];
          m.block(x, y / 2, z, 3.9, y, 3.7, '#665b51', 'plaster', 0.06);
          const frontage = x - side * 1.97;
          m.block(frontage, 0.89, z, 0.035, 1.28, 3.05, '#696f69', 'metal');
          for (let bay = 0; bay < 4; bay++)
            m.block(
              frontage - side * 0.022,
              0.89,
              z - 1.1 + bay * 0.73,
              0.022,
              1.14,
              0.67,
              bay % 2 ? '#9a8d66' : '#586664',
              bay % 2 ? 'lamp' : 'metal'
            );
          m.block(frontage - side * 0.16, y - 0.11, z, 0.38, 0.075, 3.81, color, 'lamp', 0.015);
          // The blade signs face approaching traffic instead of disappearing along the shop wall.
          const blade = frontage - side * 0.65;
          rod(m, [frontage, y + 0.42, z], [blade, y + 0.42, z], 0.028, steel);
          m.block(blade, y + 0.33, z, 1.19, 0.66, 0.088, '#302f34', 'metal', 0.016);
          m.block(blade, y + 0.04, z + 0.051, 1.13, 0.033, 0.014, color, 'lamp');
          sign(m, s, signs[i % 4], blade, y + 0.33, z + 0.05, 1.9, 0.44, color);
          m.block(x, y - 0.37, z + 1.86, 3.45, 0.64, 0.09, '#38353b', 'metal', 0.02);
          m.block(x, y - 0.06, z + 1.92, 3.44, 0.028, 0.035, color, 'lamp');
          sign(m, s, signs[i % 4], x, y - 0.38, z + 1.92, 3.2, 0.51, color);
          if (i % 3 === 0) {
            const px = side * 4.7;
            rod(m, [px, 0, z], [px, 3.9, z], 0.046, steel);
            rod(m, [px, 3.9, z], [px - side * 0.52, 4.06, z], 0.041, steel);
            m.block(px - side * 0.55, 4.04, z, 0.32, 0.065, 0.16, '#ffc887', 'lamp', 0.02);
          }
        }
    });
  if (desert) {
    ridges(m, 5, -2.2, 9.8, '#ab826e');
    city(m, 52, 24, 4.9, ['#b3a48c', '#b69974', '#999a9c']);
    const base = 2.3,
      cx = 2.5,
      cz = -23,
      apex = [cx, 3.42, cz];
    for (let i = 0; i < 4; i++) {
      const corner = (j) => [
        cx + Math.cos((j * Math.PI) / 2 + Math.PI / 4) * base,
        0,
        cz + Math.sin((j * Math.PI) / 2 + Math.PI / 4) * base,
      ];
      m.face([corner(i), apex, corner(i + 1)], '#635e63', 'metal');
    }
  } else {
    city(m, 22, 49, 6, ['#3b4e57', '#4c4e52']);
    m.moving(4, () => {
      m.block(1.4, 0.5, -14, 1.52, 0.65, 2.83, '#555b5d', 'metal', 0.19);
      m.block(1.4, 0.94, -14.14, 1.33, 0.45, 1.55, '#323c47', 'metal', 0.16);
      for (const side of [-1, 1]) m.block(1.4 + side * 0.55, 0.6, -12.54, 0.23, 0.11, 0.04, '#ff654b', 'lamp', 0.025);
    });
    m.moving(6, () => {
      m.block(-3.03, 0.45, -48, 1.47, 0.55, 2.64, '#343b45', 'metal', 0.14);
      m.block(-3.03, 0.83, -48.2, 1.26, 0.35, 1.36, '#48515a', 'metal', 0.1);
      for (const x of [-3.55, -2.52]) m.block(x, 0.6, -46.66, 0.25, 0.14, 0.04, '#ffe0a8', 'lamp', 0.018);
    });
  }
  cockpit(m, !desert);
}

function cage(m, s) {
  m.block(0, -0.06, -3, 13, 0.12, 17, '#605745', 'stone');
  m.block(-5.0, 1.74, -2.5, 0.23, 3.48, 9, '#8d7862', 'walnut');
  m.block(0, 1.72, -7.4, 13, 3.44, 0.23, '#77624e', 'walnut');
  for (const [x, z] of [
    [-2.0, -3.9],
    [2.4, -4.9],
  ]) {
    feltTable(m, x, z, 0.79, '#376b54');
    rod(m, [x, 3.5, z], [x, 2.32, z], 0.016, brass);
    m.lathe(
      x,
      2.12,
      z,
      [
        [0.41, 0],
        [0.44, 0.045],
        [0.18, 0.22],
        [0.038, 0.24],
      ],
      brass,
      'metal'
    );
    m.lathe(
      x,
      2.12,
      z,
      [
        [0, 0],
        [0.4, 0],
      ],
      '#ffd697',
      'lamp'
    );
  }
  m.block(-1.6, 0.45, -0.12, 2.62, 0.9, 1.2, walnut, 'walnut', 0.015);
  m.block(-1.6, 0.94, -0.12, 2.73, 0.11, 1.31, '#c8beaa', 'travertine', 0.022);
  for (const x of [-2.8, -0.39]) m.block(x, 1.74, -0.34, 0.067, 1.53, 0.07, brass, 'metal', 0.009);
  for (const y of [1.36, 2.52]) m.block(-1.6, y, -0.34, 2.45, 0.045, 0.07, brass, 'metal', 0.006);
  for (let i = 0; i < 19; i++)
    rod(m, [-2.74 + i * 0.127, 1.38, -0.34], [-2.74 + i * 0.127, 2.51, -0.34], 0.0095, brass);
  m.block(-1.58, 2.22, -0.282, 1.32, 0.34, 0.047, '#483a31', 'metal', 0.018);
  sign(m, s, 'CAGE', -1.58, 2.22, -0.253, 1.74, 0.26);
  // Warm interior vault cabinet and brass lamp behind the cashier bars
  m.block(-1.58, 1.48, -1.25, 2.1, 1.65, 0.32, '#4c3b30', 'walnut', 0.02);
  lamp(m, -2.18, 0.99, -0.62, 0.46, 0.19);
  m.moving(1, () => {
    m.block(-1.22, 1.023, 0.17, 0.81, 0.065, 0.37, '#59534a', 'metal', 0.021);
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 2; j++) {
        const x = -1.55 + i * 0.092,
          z = 0.085 + 0.15 * j,
          height = 0.015 * (2 + ((i + j) % 4));
        m.lathe(
          x,
          1.055,
          z,
          [
            [0.039, 0],
            [0.039, height],
            [0, height],
          ],
          i < 3 ? '#8e3942' : i < 6 ? '#586f83' : '#738156',
          'plaster',
          1,
          16
        );
        chip(m, x, 1.055 + height, z, 0.041, i < 3 ? '#a64742' : i < 6 ? '#557285' : '#829970');
      }
  });
  m.block(-0.65, 1.1, 0.17, 0.29, 0.16, 0.045, bronze, 'metal', 0.011);
  sign(m, s, '3,000', -0.65, 1.1, 0.197, 0.53, 0.112);
}

function monitors(m, s) {
  m.block(0, -0.11, -3, 8, 0.22, 9, black, 'walnut');
  city(m, 48, 20, 6, ['#465461', '#464655']);
  windowFrame(m, -2.7, 7, 3.1, { sill: 0.83, step: 1.62 });
  bench(m, 0, 0.77, -0.45, 2.57, 1.09, '#54423a');
  for (const [i, x] of [-0.42, 0.34].entries()) {
    m.block(x, 0.803, -0.7, 0.34, 0.035, 0.22, black, 'metal', 0.014);
    m.block(x, 1.01, -0.72, 0.061, 0.39, 0.048, steel, 'metal', 0.009);
    m.block(x, 1.22, -0.68, 0.72, 0.43, 0.047, black, 'metal', 0.016);
    m.block(
      x,
      1.228,
      -0.653,
      0.68,
      0.38,
      0.003,
      i === 0 ? '#6cbaa5' : '#677989',
      i === 0 ? 'fourTables' : 'rangeScreen'
    );
  }
  deskKeys(m, -0.17, 0.803, -0.29, 0.74, 0.27);
  m.block(0.42, 0.788, -0.17, 0.34, 0.008, 0.28, '#2b2f35', 'felt', 0.004);
  m.moving(1, () => {
    m.block(0.42, 0.802, -0.17, 0.11, 0.048, 0.17, '#464c51', 'leather', 0.024, -0.13);
  });
  cup(m, 0.77, 0.782, -0.4, 0.092, '#a88665', false);
  for (let i = 0; i < 4; i++)
    m.block(
      0.77 + ((i % 2) - 0.5) * 0.05,
      0.905,
      -0.4 + (Math.floor(i / 2) - 0.5) * 0.05,
      0.042,
      0.03,
      0.043,
      '#b6cdc7',
      'glass',
      0.008,
      i
    );
  rod(m, [0.78, 0.86, -0.41], [0.82, 1.03, -0.42], 0.006, ivory, 'plaster');
  sign(m, s, '03:12', -0.42, 1.394, -0.647, 1.12, 0.033, '#aacbc2');
}

function mulholland(m, s) {
  m.block(0, -0.1, -5, 25, 0.2, 27, '#534d50', 'street');
  city(m, 24, 43, 6, ['#665c67', '#716b66']);
  m.block(0, 0.39, -6.2, 7.5, 0.78, 4.3, '#ada393', 'travertine', 0.06);
  m.block(0, 3.28, -6.1, 8.3, 0.21, 5.22, '#b2ab99', 'travertine', 0.035);
  m.block(0, 1.99, -8.22, 7.5, 2.4, 0.13, '#9c7958', 'walnut');
  for (let i = -3; i <= 3; i++) m.block(i, 2.03, -4.19, 0.045, 2.42, 0.06, bronze, 'metal');
  m.block(0, 2.06, -4.21, 7.48, 2.36, 0.02, '#858e8f', 'glass');
  feltTable(m, 0.32, -5.55, 1.02, '#7c3c4e');
  const joints = [
    [-0.55, 0.88, -5.62],
    [-0.55, 1.16, -5.62],
    [-0.79, 1.78, -5.6],
    [-0.02, 1.97, -5.6],
    [0.23, 1.65, -5.55],
  ];
  joints.slice(1).forEach((b, i) => {
    rod(m, joints[i], b, i === 1 ? 0.095 : 0.075, i % 2 ? ivory : brass, 'metal', 14);
    m.lathe(
      ...b,
      [
        [0.098, -0.06],
        [0.115, 0],
        [0.098, 0.06],
      ],
      brass,
      'metal',
      1,
      16
    );
  });
  for (const side of [-1, 1]) {
    const hinge = side * 2.48;
    m.block(hinge, 1.49, -0.55, 0.43, 2.98, 0.47, '#746e63', 'travertine', 0.035);
    m.block(hinge, 2.83, -0.29, 0.22, 0.28, 0.05, '#f5c17e', 'lamp', 0.04);
    m.moving(side < 0 ? 1 : 2, () => {
      for (let i = 0; i <= 14; i++) {
        const x = hinge - side * ((i / 14) * 2.42),
          h = 2.05 + 0.34 * (i / 14) ** 2;
        rod(m, [x, 0.18, -0.55], [x, h, -0.55], 0.0145, black);
        m.lathe(
          x,
          h,
          -0.55,
          [
            [0.032, 0],
            [0, 0.111],
          ],
          bronze,
          'metal',
          1,
          6
        );
      }
      for (const y of [0.31, 1.76]) m.block(hinge - side * 1.21, y, -0.55, 2.44, 0.044, 0.052, bronze, 'metal');
    });
  }
}

function parking(m, s) {
  m.block(0, -0.11, -8, 64, 0.22, 58, '#474346', 'street');
  for (let i = -5; i <= 5; i++) m.block(i * 2.5, 0.008, -2, 0.055, 0.008, 4.1, '#b3a58a', 'plaster', 0, -0.17);
  ridges(m, 22, -1.6, 5.9, '#4a4e59');
  for (let i = -4; i < 5; i++) m.block(i * 2.7, 0.25, -8.9, 2.59, 0.5, 0.28, '#787369', 'travertine', 0.035);
  m.block(-1.75, 0.22, -2.2, 0.39, 0.44, 0.4, '#a29985', 'travertine', 0.028);
  rod(m, [-1.75, 0, -2.2], [-1.75, 4.5, -2.2], 0.061, steel);
  rod(m, [-1.75, 4.5, -2.2], [-0.94, 4.63, -2.2], 0.049, steel);
  m.block(-0.92, 4.6, -2.2, 0.53, 0.11, 0.24, bronze, 'metal', 0.033);
  m.block(-0.92, 4.53, -2.2, 0.39, 0.028, 0.2, '#ffb657', 'lamp', 0.013);
  // The Accord stays put. A second pair of lights leaves the hillside behind Danny.
  const paint = '#666d73';
  m.block(-0.24, 0.53, -2.29, 1.79, 0.56, 4.34, paint, 'metal', 0.17);
  m.block(-0.24, 0.809, -0.75, 1.72, 0.117, 1.18, paint, 'metal', 0.052);
  m.block(-0.24, 1.34, -2.63, 1.47, 0.135, 1.46, paint, 'metal', 0.062);
  m.face(
    [
      [-1.05, 0.848, -1.36],
      [0.57, 0.848, -1.36],
      [0.442, 1.37, -1.97],
      [-0.92, 1.37, -1.97],
    ],
    '#455660',
    'metal',
    Array(4).fill([0, 0.72, 0.69])
  );
  for (const side of [-1, 1]) {
    const x = -0.24 + side * 0.84;
    rod(m, [x, 0.85, -1.35], [x - side * 0.13, 1.37, -1.98], 0.035, paint);
    m.face(
      [
        [x, 0.84, -1.41],
        [x - side * 0.14, 1.33, -1.99],
        [x - side * 0.14, 1.33, -3.32],
        [x, 0.84, -3.76],
      ],
      '#404951',
      'metal',
      Array(4).fill([side, 0.28, 0])
    );
    m.block(-0.24 + side * 0.61, 0.64, -0.106, 0.408, 0.123, 0.047, '#ffe6b2', 'lamp', 0.024);
    for (const z of [-0.99, -3.5]) m.block(x, 0.32, z, 0.185, 0.54, 0.58, '#323336', 'leather', 0.09);
  }
  for (let i = 0; i < 4; i++) m.block(-0.24, 0.49 + i * 0.035, -0.098, 0.715, 0.012, 0.021, steel, 'metal');
  // Forgotten paper coffee cup & folded receipt left on the rain-wet hood
  cup(m, -0.58, 0.865, -0.62, 0.068, ivory, false);
  m.block(-0.36, 0.872, -0.58, 0.18, 0.008, 0.12, '#d8cdb8', 'plaster', 0.002, 0.22);
  m.moving(1, () => {
    m.block(1.99, 0.54, -6.4, 1.59, 0.66, 2.78, '#453d41', 'metal', 0.16);
    m.block(1.99, 0.98, -6.75, 1.34, 0.44, 1.55, black, 'metal', 0.13);
    for (const x of [1.43, 2.54]) m.block(x, 0.64, -4.99, 0.29, 0.085, 0.034, coral, 'lamp', 0.017);
  });
}

function motel(m, s) {
  m.block(0, -0.07, -2, 8, 0.14, 8, '#5c4742', 'walnut');
  city(m, 33, 20, 4, ['#414a58', '#383c50']);
  m.block(0.64, 2.1, -4.7, 2.26, 0.72, 0.14, '#332f3e', 'metal', 0.05);
  sign(m, s, 'VACANCY', 0.64, 2.12, -4.62, 3.5, 0.46, coral);
  for (const y of [1.79, 2.43]) m.block(0.64, y, -4.6, 2.2, 0.026, 0.04, '#6c9ded', 'lamp');
  windowFrame(m, -1.65, 5.6, 3.3, { wood: true, sill: 0.86, step: 2.76 });
  for (let i = 0; i < 15; i++) {
    const y = 1.04 + i * 0.142;
    m.block(0, y, -1.56, 5.54, 0.047, 0.078, '#9e8c81', 'metal', 0.006);
  }
  for (const x of [-1.9, 1.82]) rod(m, [x, 0.99, -1.53], [x, 3.14, -1.53], 0.008, ivory, 'felt');
  m.block(-1.5, 0.28, -0.18, 1.55, 0.55, 2.05, '#53453e', 'leather', 0.06);
  m.block(-1.5, 0.63, -0.18, 1.58, 0.24, 2.05, '#a39893', 'felt', 0.075);
  m.block(-1.5, 0.83, -0.9, 1.02, 0.15, 0.4, ivory, 'felt', 0.061);
  m.block(-1.5, 0.775, 0.36, 1.59, 0.1, 0.86, '#7c535b', 'felt', 0.035);
  m.block(-0.2, 0.32, -0.67, 0.76, 0.64, 0.63, walnut, 'walnut', 0.025);
  m.block(-0.2, 0.656, -0.67, 0.82, 0.052, 0.68, '#8a6757', 'walnut', 0.02);
  m.moving(1, () => phone(m, -0.15, 0.685, -0.51, true));
  m.block(-0.38, 0.76, -0.87, 0.28, 0.14, 0.12, black, 'metal', 0.016);
  sign(m, s, '1:48', -0.38, 0.76, -0.804, 0.56, 0.094, '#ef806d');
  m.block(2.0, 1.28, -1.31, 0.62, 2.56, 0.1, '#614b42', 'walnut');
  sign(m, s, '204', 2.0, 1.67, -1.254, 0.67, 0.14);
  chickenTray(m);
}

function taipei(m, s) {
  m.block(0, -0.1, -9, 17, 0.2, 37, '#50565a', 'street');
  city(m, 54, 29, 8, ['#53666e', '#646975']);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      const x = side * 3.26,
        z = -i * 3.75 - 0.8;
      m.block(x, 3.6, z, 2.16, 7.2, 3.64, i % 2 ? '#928679' : '#797e79', 'plaster');
      m.block(side * 2.52, 0.077, z, 0.93, 0.15, 3.7, '#afa797', 'travertine');
      m.block(side * 2.16, 1.28, z, 0.082, 2.36, 2.84, '#52625c', 'metal', 0.025);
      m.block(side * 1.95, 2.64, z, 0.86, 0.13, 3.65, i % 2 ? '#406f61' : '#9b6356', 'metal', 0.02);
      m.block(side * 1.8, 2.55, z, 0.09, 0.034, 2.59, '#ffda9a', 'lamp');
      for (const h of [3.56, 5.82]) {
        m.block(side * 2.15, h, z, 0.039, 1.11, 2.19, '#5b7781', 'metal');
        for (const dz of [-0.71, 0, 0.71]) m.block(side * 2.12, h, z + dz, 0.055, 1.16, 0.041, steel, 'metal');
        m.block(side * 1.96, h - 0.68, z + 0.61, 0.4, 0.39, 0.67, '#9a9b89', 'metal', 0.036);
      }
      rod(m, [side * 2.11, 0.15, z - 1.61], [side * 2.11, 6.8, z - 1.61], 0.041, bronze);
      if (i % 2 === 0) {
        const bx = side * 1.73;
        m.block(bx, 2.29, z - 1.23, 0.77, 0.51, 0.115, '#603f37', 'metal', 0.023);
        sign(m, s, side < 0 ? '茶行' : '麵店', bx, 2.29, z - 1.167, 2.94, 0.39, '#ffcd87');
      }
    }
  }
  // Warm arcade wooden table with steaming noodle bowl & burgundy umbrella resting beside it
  bench(m, -0.52, 0.72, -1.72, 0.86, 0.68, walnut);
  cup(m, -0.50, 0.725, -1.68, 0.11, ivory, false);
  m.moving(1, () => {
    const cx = -0.08,
      cz = -1.48;
    rod(m, [cx, 0.06, cz], [cx, 1.18, cz], 0.013, steel);
    const canopy = (a, r, y) => [cx + r * Math.cos(a), y, cz + r * Math.sin(a)];
    const top = canopy(0, 0, 1.17);
    for (let i = 0; i < 10; i++) {
      const a = (tau * i) / 10,
        b = (tau * (i + 1)) / 10,
        mid = (a + b) / 2;
      const e = canopy(a, 0.52, 0.96),
        f = canopy(b, 0.52, 0.96),
        scallop = canopy(mid, 0.50, 0.99);
      const ridge = canopy(a, 0.29, 1.11),
        next = canopy(b, 0.29, 1.11);
      const fabric = i % 2 ? '#6b4042' : '#805154';
      m.face([top, next, ridge], fabric, 'felt');
      m.face([ridge, next, scallop], fabric, 'felt');
      m.face([ridge, scallop, e], fabric, 'felt');
      m.face([next, f, scallop], fabric, 'felt');
      rod(m, ridge, e, 0.006, '#99877b', 'metal', 6);
    }
  });
}

function barcelona(m, s) {
  m.block(0, -0.15, -20, 100, 0.3, 76, '#51969b', 'water');
  m.block(0, 0.6, 1.5, 7.5, 1.2, 5.9, '#c3a988', 'travertine', 0.035);
  for (let i = -4; i <= 4; i++) {
    const x = i * 0.77;
    m.lathe(
      x,
      1.18,
      -1.35,
      [
        [0.11, 0],
        [0.13, 0.06],
        [0.09, 0.11],
        [0.055, 0.2],
        [0.1, 0.41],
        [0.066, 0.53],
        [0.068, 0.64],
        [0.13, 0.7],
      ],
      '#dcc7a6',
      'travertine',
      1,
      16
    );
  }
  m.block(0, 1.91, -1.35, 7.4, 0.11, 0.31, '#e5cfab', 'travertine', 0.026);
  // Two cortado cups & leather notebook resting on the sunlit stone balustrade
  cup(m, 0.58, 1.965, -1.33, 0.056, '#e8d8bb', false);
  cup(m, 0.82, 1.965, -1.31, 0.056, '#e8d8bb', false);
  m.block(0.26, 1.976, -1.33, 0.24, 0.022, 0.17, '#5c4637', 'leather', 0.005, 0.14);
  for (const side of [-1, 1]) {
    m.block(side * 2.49, 2.79, 0.2, 0.33, 3.22, 0.49, '#e2cda7', 'travertine', 0.023);
    m.block(side * 2.49, 4.36, 0.2, 0.52, 0.19, 0.62, '#dcc19a', 'travertine', 0.021);
    for (let i = 0; i < 22; i++) {
      const curtain = (j, h) => [
        side * (1.02 + j * 0.036 + 0.1 * (1 - h)),
        1.22 + 3.1 * h,
        0.17 + 0.085 * Math.cos(j * 0.66) + 0.15 * (1 - h),
      ];
      m.face(
        [curtain(i, 0), curtain(i + 1, 0), curtain(i + 1, 1), curtain(i, 1)],
        '#fff0ce',
        'linen',
        Array(4).fill([0, 0.1, 1])
      );
    }
  }
  for (let i = 0; i < 25; i++) {
    const x = ((i % 10) - 4.5) * 2.31 + hash(i) * 1.1,
      z = -6 - Math.floor(i / 10) * 4.1 - hash(i + 31) * 2.8;
    const h = 2.3 + hash(i + 23) * 2.1;
    m.lathe(
      x,
      0.015,
      z,
      [
        [0.4, 0],
        [0.59, 0.26],
        [0.54, 0.31],
        [0, 0.31],
      ],
      i % 5 ? '#e4d8bc' : '#547685',
      'plaster',
      1.98,
      18
    );
    rod(m, [x, 0.28, z], [x, h, z], 0.019, '#d2c2a0');
    rod(m, [x - 0.93, 0.32, z], [x, h - 0.09, z], 0.007, ivory);
    if (i % 5 === 2)
      m.face(
        [
          [x - 0.05, h - 0.16, z],
          [x - 0.05, 0.63, z],
          [x - 0.87, 0.67, z + 0.12],
        ],
        ivory,
        'felt',
        Array(3).fill([0, 0.4, 1])
      );
  }
  m.block(0, 0.28, -23, 64, 0.56, 0.64, '#f3eee0', 'travertine');
  // El Peix is an open shell of gilded strips. The sea and sky show through the lattice.
  const fish = (u,v) => [-8+14*u, 1.1+2.5*Math.sin(Math.PI*u)**.7*(1-.52*v*v)+.8*u,
    -21+v*(.25+1.9*Math.sin(Math.PI*u))];
  for (let j=-6;j<=6;j++) for (let i=0;i<16;i++)
    rod(m,fish(i/16,j/6),fish((i+1)/16,j/6),.028,'#d7ac61','metal',5);
  for (let i=1;i<16;i++) for (let j=-6;j<6;j++)
    rod(m,fish(i/16,j/6),fish(i/16,(j+1)/6),.024,'#b58e51','metal',5);
  for (let i = -10; i < 11; i++) {
    const h = 1.2 + hash(i + 17) * 2.1;
    m.block(i * 2.35, h / 2, -27 - hash(i) * 2.2, 2.2, h, 2.1, i % 2 ? '#c4ac98' : '#dec4a5', 'facade');
  }
}

function jeju(m, s) {
  m.block(0, -0.09, -18, 95, 0.18, 65, '#516f77', 'water');
  ridges(m, 8, -1.3, 5.1, '#687477');
  for (let i = 0; i < 103; i++) {
    const x = (hash(i + 14) - 0.5) * 28,
      z = -3 - hash(i + 146) * 14;
    const coast = -1.4 + 1.5 * Math.sin(-z * 0.3);
    if (x > coast && z < -6) continue;
    const h = 0.28 + hash(i + 5) * 1.1,
      r = 0.36 + hash(i + 85) * 0.68;
    m.lathe(
      x,
      -0.12,
      z,
      [
        [r * 0.93, 0],
        [r, h * 0.32],
        [r * 0.91, h],
        [r * 0.7, h + 0.12],
        [0, h + 0.13],
      ],
      i % 2 ? '#494d4d' : '#575d5e',
      'terrain',
      1.16,
      6
    );
  }
  m.block(0, 0.29, 1.55, 13, 0.58, 5.7, '#6d6c65', 'travertine');
  windowFrame(m, -1.44, 11, 3.6, { sill: 0.62, step: 2.25 });
  m.block(3.2, 2.18, -1.0, 3.0, 3.22, 0.5, '#796858', 'metal', 0.028);
  for (const side of [-1, 1]) m.block(3.2 + side * 0.48, 1.94, -0.724, 0.937, 2.68, 0.095, '#8e7960', 'metal', 0.013);
  m.block(3.2, 3.52, -0.722, 1.26, 0.27, 0.055, black, 'metal', 0.014);
  sign(m, s, 'B1 VIP', 3.2, 3.52, -0.69, 1.75, 0.19);
  m.block(4.39, 1.85, -0.723, 0.13, 0.33, 0.061, bronze, 'metal', 0.017);
  m.block(4.39, 1.85, -0.684, 0.042, 0.055, 0.017, '#e4bf8b', 'lamp', 0.01);
  m.block(2.18, 1.46, 0.08, 1.13, 0.086, 0.52, walnut, 'walnut', 0.024);
  for (const x of [1.73, 2.64]) m.block(x, 1.01, 0.08, 0.065, 0.86, 0.39, bronze, 'metal', 0.014);
  m.block(2.13, 1.514, 0.09, 0.67, 0.03, 0.35, '#635242', 'walnut', 0.009);
  for (const x of [1.94, 2.11]) cup(m, x, 1.531, 0.14, 0.048, ivory, false);
  m.lathe(
    2.37,
    1.53,
    0.07,
    [
      [0.05, 0],
      [0.091, 0.04],
      [0.094, 0.085],
      [0.062, 0.123],
      [0.028, 0.129],
      [0.02, 0.147],
      [0, 0.153],
    ],
    '#914f38',
    'travertine',
    1,
    20
  );
  rod(m, [2.3, 1.582, 0.07], [2.22, 1.64, 0.07], 0.022, '#914f38', 'travertine');
}

function macau(m, s) {
  m.block(0, -0.11, -28, 121, 0.22, 98, '#344954', 'water');
  city(m, 23, 31, 15, ['#625a4c', '#526b63', '#5e6267']);
  for (let i = 0; i < 9; i++) {
    const x = (i - 4) * 3.8,
      z = -22 - hash(i + 11) * 5,
      h = 5 + hash(i + 17) * 5.6,
      w = 1.9 + hash(i) * 1.12;
    const accent = i % 3 ? '#d5a35f' : '#60c5a3';
    m.block(x, h * 0.48, z, w, h * 0.96, 2.3, '#484b49', 'facade', 0.13);
    m.block(x, h * 0.98, z, w * 0.82, h * 0.09, 1.99, bronze, 'metal', 0.11);
    for (const side of [-1, 1])
      m.block(x + side * w * 0.46, h * 0.51, z + 1.14, 0.036, h * 0.89, 0.035, accent, 'lamp');
    for (const y of [0.24, 0.56, 0.91]) m.block(x, h * y, z + 1.17, w * 0.92, 0.033, 0.047, accent, 'lamp');
  }
  m.block(0, 3.5, 0.4, 10, 7, 3.2, '#453d38', 'walnut');
  for (const x of [-3.8, -1.8, 1.98, 4]) m.block(x, 8.93, -1.09, 0.06, 3.84, 0.083, bronze, 'metal');
  m.block(0, 7.43, -0.91, 9, 0.16, 0.74, '#ab927b', 'travertine', 0.025);
  for (const [x, z] of [
    [-0.63, -0.82],
    [-0.22, -0.9],
  ]) {
    m.lathe(
      x,
      7.513,
      z,
      [
        [0, 0],
        [0.135, 0.004],
        [0.147, 0.014],
        [0.143, 0.022],
        [0.07, 0.012],
      ],
      ivory,
      'travertine',
      1,
      28
    );
    cup(m, x, 7.53, z, 0.077, ivory, false);
  }
}

function tunnel(m, s) {
  m.block(0, -0.06, -6, 17, 0.12, 34, '#50483f', 'stone');
  for (let i = 0; i < 12; i++) {
    const z = 4 - i * 1.2;
    for (const side of [-1, 1]) {
      m.block(side * 2.23, 1.65, z, 0.29, 3.3, 1.15, '#51473b', 'felt', 0.043);
      m.block(side * 2.067, 0.24, z, 0.035, 0.029, 1.05, '#e4b573', 'lamp');
      m.block(side * 2.07, 1.78, z - 0.51, 0.047, 2.85, 0.095, bronze, 'metal', 0.008);
    }
    m.block(0, 3.33, z, 4.6, 0.24, 1.17, '#53483c', 'felt', 0.03);
    if (i % 3 === 0) m.block(0, 3.19, z, 1.08, 0.019, 0.085, '#d3a96d', 'lamp', 0.007);
  }
  m.block(0, 2.32, -18.5, 16, 4.64, 0.25, '#3c3635', 'felt');
  for (let i = -4; i <= 4; i++) {
    m.block(i * 1.34, 2.31, -18.27, 0.046, 4.4, 0.053, brass, 'metal');
    m.block(i * 1.34, 1, -17.9, 0.06, 0.9, 0.04, '#d6a359', 'lamp');
  }
  feltTable(m, 0, -12.4, 1.04, '#367661');
  m.block(0.24, 0.49, -13.76, 0.47, 0.12, 0.46, '#5d4442', 'leather', 0.052);
  m.block(0.24, 0.846, -13.96, 0.46, 0.63, 0.083, '#5d4442', 'leather', 0.037);
  // Championship chip towers & gold bracelet case waiting under the Feature Table 1 spotlight
  for (let i = 0; i < 4; i++) {
    chip(m, -0.22 + i * 0.11, 0.825, -12.85, 0.048, i % 2 ? '#c9a255' : '#2a2b30');
    chip(m, -0.22 + i * 0.11, 0.842, -12.85, 0.048, i % 2 ? '#c9a255' : '#2a2b30');
  }
  cup(m, 0.436, 0.825, -13.1, 0.052, '#c8c5be', false);
  m.lathe(
    0,
    0.763,
    -12.4,
    [
      [1.071, 0],
      [1.073, 0.017],
    ],
    '#ceae74',
    'lamp',
    1.64,
    48
  );
  for (const x of [-1.6, 1.65]) rod(m, [x, 4.94, -13.5], [x, 4.94, -10.5], 0.049, steel);
  rod(m, [-1.6, 4.94, -12.4], [1.65, 4.94, -12.4], 0.06, steel);
  rod(m, [0, 4.94, -12.4], [0, 4.1, -12.4], 0.053, steel);
  m.lathe(
    0,
    3.74,
    -12.4,
    [
      [0.26, 0],
      [0.29, 0.11],
      [0.19, 0.36],
      [0.09, 0.37],
    ],
    black,
    'metal'
  );
  m.lathe(
    0,
    3.74,
    -12.4,
    [
      [0, 0],
      [0.25, 0],
    ],
    '#fff1c9',
    'lamp'
  );
  sign(m, s, 'FEATURE TABLE 1', 0, 2.12, -18.3, 7.7, 0.51, '#ebc78b');
}

// The same model matrices are used for the depth, reflected and direct passes.
const transforms = new Float32Array(8 * 16);
function move(id, { pivot = [0, 0, 0], offset = [0, 0, 0], yaw = 0, roll = 0, pitch = 0 } = {}) {
  const c = Math.cos(yaw),
    s = Math.sin(yaw),
    a = Math.cos(roll),
    b = Math.sin(roll);
  const cp = Math.cos(pitch),
    sp = Math.sin(pitch);
  const x = [c * a, b, -s * a],
    y = [-c * b * cp + s * sp, a * cp, s * b * cp + c * sp],
    z = [c * b * sp + s * cp, -a * sp, -s * b * sp + c * cp];
  const t = pivot.map((v, i) => v + offset[i] - x[i] * pivot[0] - y[i] * pivot[1] - z[i] * pivot[2]);
  transforms.set([...x, 0, ...y, 0, ...z, 0, ...t, 1], id * 16);
}
function driving(wet) {
  return (t) => {
    const distance = t * (wet ? 5.6 : 18);
    move(7, { pivot: [-0.49, 0.885, 0.31], roll: 0.032 * Math.sin(t * 0.9) + 0.017 * Math.sin(t * 1.4) });
    move(3, { offset: [0, 0, distance % 4.6] });
    if (wet) {
      move(5, { offset: [0, 0, distance % (12 * 4.6)] });
      move(6, { offset: [0, 0, (distance * 2.1) % 58] });
      const roll = 0.92 + 0.75 * Math.cos(t * 2.7);
      for (let i = 0; i < 2; i++) move(i + 1, { pivot: [-0.82 + i * 1.12, 0.78, -0.48], roll });
      move(4, { offset: [Math.sin(t * 0.31) * 0.34, 0, Math.sin(t * 0.41) * 2.3] });
    }
    return transforms;
  };
}
function buzzPhone(t) {
  move(1, { offset: [0.006 * Math.sin(52 * t) * Math.max(0, Math.cos(2 * t)) ** 9, 0, 0] });
  return transforms;
}

const night = ['#152334', '#687885', '#b3bbcc', '#f4c790'];
const warm = ['#34292b', '#a2846d', '#f6bc8d', '#ffe4ad'];
const blue = ['#101d30', '#667682', '#7ad1c0', '#b4d5ef'];
const gold = ['#252129', '#86705c', '#bba075', '#ffe5ad'];
const dawn = ['#808fb0', '#f2c59e', '#ebc58d', '#ffdeac'];
const sea = ['#709dbb', '#cee0da', '#d3e6de', '#ffebc2'];

// Rasterize the same facets and diegetic type when WebGL2 is unavailable.
// Cache the still on a 2D surface until a camera mark or viewport changes.
let fallbackMesh, fallbackShot, fallbackStill, fallbackMark;
function paintMeshFallback(ctx,w,h,s,progress) {
  if (!ctx.beginPath) return;
  if (fallbackShot!==s) {
    const mesh=createSceneMesh();
    s.build(mesh,s);
    fallbackMesh=mesh.vertices();fallbackShot=s;fallbackMark='';
  }
  const p=Math.round(progress*12)/12, mark=[w,h,p].join('/');
  let c=ctx;
  if(ctx.canvas && globalThis.document?.createElement) {
    fallbackStill ??= document.createElement('canvas');
    if(fallbackMark===mark){ctx.drawImage(fallbackStill,0,0,w,h);return;}
    fallbackStill.width=Math.min(w,720);fallbackStill.height=Math.max(1,Math.round(h*fallbackStill.width/w));
    c=fallbackStill.getContext('2d');
  }
  const width=c===ctx?w:fallbackStill.width,height=c===ctx?h:fallbackStill.height;
  const lerp=(a,b)=>a.map((v,i)=>v+p*(b[i]-v));
  const eye=lerp(s.eye,s.eyeEnd??s.eye),aim=lerp(s.aim,s.aimEnd??s.aim);
  const unit=a=>a.map(v=>v/(Math.hypot(...a)||1)),dot=(a,b)=>a.reduce((sum,v,i)=>sum+v*b[i],0);
  const f=unit(aim.map((v,i)=>v-eye[i])), right=unit([-f[2],0,f[0]]),
    up=[-f[1]*right[2],f[0]*right[2]-f[2]*right[0],f[1]*right[0]];
  const focal=(s.focal+(s.focalEnd-s.focal)*p)*height*.5, points=[],faces=[];
  const d=fallbackMesh;
  for(let i=0;i<d.length;i+=13){
    const rel=[d[i]-eye[0],d[i+1]-eye[1],d[i+2]-eye[2]], z=dot(rel,f);
    points.push([dot(rel,right),dot(rel,up),z]);
  }
  const screen=v=>[width*.5+focal*v[0]/v[2],height*.5-focal*v[1]/v[2]];
  for(let j=0;j<points.length;j+=3){
    const i=j*13, mat=d[i+9], tri=points.slice(j,j+3);
    if(tri.every(v=>v[2]<.10))continue;
    const poly=[];
    for(let k=0;k<3;k++){
      const a=tri[k],b=tri[(k+1)%3];if(a[2]>=.10)poly.push(a);
      if((a[2]>=.10)!==(b[2]>=.10)){
        const t=(.10-a[2])/(b[2]-a[2]);poly.push(a.map((v,n)=>v+t*(b[n]-v)));
      }
    }
    const projected=poly.map(screen);
    if(projected.every(v=>v[0]<0)||projected.every(v=>v[0]>width)||projected.every(v=>v[1]<0)||projected.every(v=>v[1]>height))continue;
    const depth=tri.reduce((sum,v)=>sum+v[2],0)/3;
    let label;
    if(mat===MATERIAL.print || mat===MATERIAL.lettering || mat===MATERIAL.signalText){
      if(d[i+10]!==0 || d[i+23]!==1 || d[i+36]!==1 || tri.some(v=>v[2]<.10))continue;
      label=s.labels?.[Math.round(d[i+11]*s.labels.length)];
    }
    const light=unit(s.key.map((v,k)=>v-d[i+k]));
    const shade=mat===MATERIAL.lamp || mat===MATERIAL.signalLamp || label ? 1.12 : .44+.56*Math.max(0,dot(light,d.subarray(i+3,i+6)));
    const color=[1,.92,.84].map((key,k)=>Math.round(Math.min(255,d[i+6+k]*255*shade*key+5+k*2)));
    faces.push({depth,projected,label,color:'rgb('+color.join(',')+')',alpha:mat===MATERIAL.glass?.20:mat===MATERIAL.linen?.18:1});
  }
  faces.sort((a,b)=>b.depth-a.depth);
  c.save();
  for(const face of faces){
    const [a,b,e]=face.projected;c.fillStyle=face.color;c.globalAlpha=face.alpha;
    if(face.label){
      c.save();c.transform((b[0]-a[0])/512,(b[1]-a[1])/512,(e[0]-b[0])/64,(e[1]-b[1])/64,a[0],a[1]);
      c.font='600 46px sans-serif';c.textBaseline='middle';c.textAlign='center';c.fillText(face.label,256,32,492);c.restore();
    } else {
      c.beginPath();c.moveTo(...a);for(let k=1;k<face.projected.length;k++)c.lineTo(...face.projected[k]);c.closePath();c.fill();
    }
  }
  c.restore();
  if(c!==ctx){fallbackMark=mark;ctx.drawImage(fallbackStill,0,0,w,h);}
}

function shot(build, palette, eye, aim, eyeEnd, aimEnd, options = {}) {
  const [sky, horizon, fill, key] = palette;
  const s = {
    build,
    eye,
    aim,
    eyeEnd,
    aimEnd,
    focal: 1.83,
    focalEnd: 1.89,
    day: 0.14,
    shaft: 0.064,
    key: [-2, 3, 1],
    keyAim: aimEnd,
    fill: [2, 1.6, -2],
    haze: 0.018,
    glassZ: -2.7,
    rain: 0,
    colors: { zenith: linear(sky), horizon: linear(horizon), accent: linear(fill), keyColor: linear(key) },
    ...options,
  };
  s.colors=splitLighting(s.colors);
  s.seed = Math.round(Math.abs(eyeEnd[0] * 71 + aim[2] * 41 + 77));
  return (ctx, w, h, time = 0, shotT = 0, ptr, meta) => {
    if (!ctx || !(w > 0 && h > 0)) return;
    if (s.crestLight) {
      const daylight = 0.33 + 0.67 * Math.min(1, Math.max(0, shotT));
      s.day = daylight;
      s.colors.horizon = [.98 * daylight, .69 * daylight, .38 * daylight];
      s.colors.keyColor = [1.15 * daylight, .84 * daylight, .48 * daylight];
    }
    if (s.phoneGlow) {
      const pulse = Math.pow(Math.max(0, Math.cos(time * Math.PI * 2 / 7.4)), 9);
      s.colors.accent = [0.055 * pulse, 0.115 * pulse, 0.19 * pulse];
    }
    if (s.lockedCamera) {
      // Cancel the engine's breathing drift for the two tripod exteriors.
      const dx = Math.sin(time * 0.105) * 0.037, dz = Math.sin(time * 0.09) * 0.026;
      s.eye = [eye[0] - dx, eye[1], eye[2] - dz];
      s.aim = [aim[0] + dx * 0.35, aim[1], aim[2]];
      s.eyeEnd = undefined;
      ptr = null;
    }
    if (renderSceneMesh(ctx, w, h, time, ptr, s, shotT)) return true;
    // A diffuse optical field is sufficient on platforms without a WebGL2 context.
    ctx.save();
    const wash = ctx.createLinearGradient(0, 0, 0, h);
    wash.addColorStop(0, sky);
    wash.addColorStop(0.5, horizon);
    wash.addColorStop(1, '#151416');
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 17; i++) {
      const x = (hash(i + s.seed) + 0.015 * shotT) * w,
        y = (0.38 + hash(i + 5) * 0.25) * h;
      const r = (0.008 + 0.044 * hash(i + 27)) * h,
        glow = ctx.createRadialGradient(x, y, 0, x, y, r);
      glow.addColorStop(0, (i % 3 ? key : fill) + '66');
      glow.addColorStop(1, (i % 3 ? key : fill) + '00');
      ctx.fillStyle = glow;
      ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
    paintMeshFallback(ctx,w,h,s,Math.max(0,Math.min(1,shotT||0)));
    ctx.restore();
    return false;
  };
}

const goldLeaf = '#d6a554', silver = '#c4c9cc', porcelain = '#e8e2d3';
const flatInk = { flat: true, ink: true };

function inscription(m,s,text,x,y,z,w,h,color,options) {
  // The atlas has one centered line per row, with empty margins for shorter lines.
  sign(m,s,text,x,y,z,w * 512 / Math.min(492,Math.max(28,text.length*26)),h*1.35,color,options);
}

function notebook(m,s,x,y,z,seats=8) {
  m.placed(x,y,z,-.12,() => {
    for (const side of [-1,1]) {
      m.block(side*.071,.003,0,.142,.006,.21,'#18181a','leather',.003);
      m.block(side*.070,.011,0,.137,.012,.203,'#e7dfcc','plaster',.004);
      // The engine paper material adds fibre; the ruled lines retain actual 5 mm spacing.
      m.block(side*.070,.018,0,.135,.001,.201,'#ece6d7','gridPaper');
      for (let i=-13;i<=13;i++) m.block(side*.070+i*.005,.0186,0,.00018,.0001,.20,'#bdbaae','plaster');
      for (let i=-20;i<=20;i++) m.block(side*.070,.0187,i*.005,.135,.0001,.00018,'#c2beb2','plaster');
    }
    m.block(.126,.004,.076,.005,.008,.054,'#262427','felt');
    const vertex=i=>[-.07+.052*Math.cos(i*tau/seats),.0194,.060*Math.sin(i*tau/seats)];
    for(let i=0;i<seats;i++) rod(m,vertex(i),vertex(i+1),.0008,'#475768','plaster',5);
    const [cx,,cz]=vertex(2);
    m.lathe(cx,.0196,cz,[[.007,0],[.008,0]],'#ac4136','plaster',1,15);
    if (s.labels?.includes('688')) inscription(m,s,'688',cx,.0198,cz,.012,.004,'#944336',flatInk);
  });
}

function ghostChip(m,s,x,y,z) {
  const r=.0195, h=.0033;
  const rim=(i,radius,height)=>[x+radius*Math.cos(i*tau/48),y+height,z+radius*Math.sin(i*tau/48)];
  const radius=i=>i===7 || i===34 ? r*.92 : r;
  for(let i=0;i<48;i++) {
    const clay=i%8<2 ? '#d6c9aa' : '#9e4b38', a=radius(i), b=radius((i+1)%48);
    m.face([rim(i,a,0),rim(i+1,b,0),rim(i+1,b,h),rim(i,a,h)],clay,'stone');
    m.face([rim(i,a,h),rim(i+1,b,h),rim(i+1,.0101,h),rim(i,.0101,h)],clay,'stone',Array(4).fill([0,1,0]));
  }
  m.lathe(x,y,z,[[.0102,h],[.0099,h-.00028],[0,h-.00028]],silver,'metal',1,36);
  if (s.labels?.includes('DUNES · 1998 · $500')) inscription(m,s,'DUNES · 1998 · $500',x,y+h-.0002,z,.017,.0017,'#4a5050',flatInk);
}

function trophy(m,type,x,y,z) {
  m.placed(x,y,z,0,()=>{
    if (type==='bracelet') {
      // Articulated 18K yellow & rose gold Cuban links wrapping an oval cushion profile
      for(let i=0;i<22;i++){
        const a=tau*i/22;
        const linkColor=i%2 ? '#d9a44f' : '#c68a5c';
        m.block(.056*Math.cos(a),.013,.038*Math.sin(a),.0155,.023,.011,linkColor,'metal',.0035,-a);
        m.block(.054*Math.cos(a),.013,.0365*Math.sin(a),.006,.0245,.006,'#8d6423','metal',.0015,-a);
      }
      // Multi-tiered World Champion centerpiece crest plate + recessed onyx bed + Ace of Spades
      m.block(0,.023,.036,.066,.013,.029,'#dfad50','metal',.006);
      m.block(0,.030,.036,.056,.005,.021,'#18191f','stone',.002);
      // Raised gold spade crest in center
      m.block(0,.0335,.0375,.011,.0035,.011,'#f1d282','metal',.002,.785);
      m.block(-.0045,.0335,.0345,.0075,.0035,.0075,'#f1d282','metal',.002);
      m.block(.0045,.0335,.0345,.0075,.0035,.0075,'#f1d282','metal',.002);
      m.block(0,.0332,.029,.009,.0025,.004,'#e3be66','metal',.001);
      // Pavé diamond studs along upper and lower bezel rails
      for(let i=-4;i<=4;i++) {
        m.block(i*.0062,.0318,.047,.0034,.0026,.0034,'#faf5e6','metal',.001,.785);
        m.block(i*.0062,.0318,.025,.0034,.0026,.0034,'#faf5e6','metal',.001,.785);
      }
      return;
    }
    const taipei=type==='taipei';
    if(taipei) {
      // Stepped walnut & Taiwanese celadon-jade octagonal plinth with brass nameplate
      m.lathe(0,0,0,[[.116,0],[.118,.012],[.106,.016],[.106,.020]],walnut,'walnut',1,8);
      m.lathe(0,0,0,[[.102,.020],[.104,.050],[.086,.064],[.066,.070],[0,.070]],'#5a8273','stone',1,8);
      m.block(0,.036,.098,.058,.016,.006,goldLeaf,'metal',.001);
      // Fluted sterling-silver lotus chalice + gilded collar rings & flared lip
      m.lathe(0,0,0,[
        [.060,.070],[.048,.084],[.025,.106],[.018,.154],[.027,.166],[.019,.182],
        [.046,.206],[.074,.240],[.092,.284],[.104,.324],[.098,.326],[.066,.256],[0,.232]
      ],silver,'metal',1,32);
      m.lathe(0,0,0,[[.029,.160],[.031,.168],[.029,.175]],goldLeaf,'metal',1,24);
      m.lathe(0,0,0,[[.105,.316],[.106,.324],[.097,.325]],goldLeaf,'metal',1,32);
      m.block(0,.262,.083,.017,.022,.007,goldLeaf,'metal',.002,.785);
      // Graceful S-curved gilded dragon-scroll double handles
      for(const side of [-1,1]) {
        const p=i=>{
          const u=i/12;
          return [side*(.078+.066*Math.sin(u*Math.PI)+.012*Math.sin(u*tau)),.218+u*.098,0];
        };
        for(let i=0;i<12;i++) rod(m,p(i),p(i+1),.0068-.0018*Math.abs(i-6)/6,i%3===0?goldLeaf:silver);
        m.block(side*.142,.298,0,.012,.012,.010,goldLeaf,'metal',.004);
      }
    } else if(type==='trident') {
      // Hexagonal Jeju volcanic basalt pedestal with 24K gold inlay band & front plaque
      m.lathe(0,0,0,[[.112,0],[.108,.052],[.092,.068],[.068,.074],[0,.074]],'#1e2026','stone',1,6);
      m.lathe(0,0,0,[[.094,.065],[.094,.074]],goldLeaf,'metal',1,6);
      m.block(0,.034,.097,.056,.016,.006,goldLeaf,'metal',.001);
      // Fluted golden shaft & roaring wave-crest collar
      m.contour([[0,.074,0,.048,.026],[0,.145,0,.026,.018],[0,.21,0,.036,.022],[0,.31,0,.019,.014],[0,.435,0,.016,.011],[0,.525,0,.001,.001]],goldLeaf,'metal');
      m.block(0,.205,0,.076,.022,.024,'#e4be66','metal',.008);
      m.block(0,.205,.014,.014,.020,.007,'#191b22','stone',.002,.785);
      // Twin sweeping barbed outer prongs
      for(const side of [-1,1]) {
        m.contour([
          [0,.195,0,.024,.014],[side*.048,.245,0,.021,.013],
          [side*.088,.318,0,.017,.011],[side*.102,.410,0,.011,.008],[side*.112,.475,0,.001,.001]
        ],goldLeaf,'metal');
        // Razor backward fishing barb near each prong tip
        rod(m,[side*.102,.425,0],[side*.126,.392,0],.0055,'#ebc872','metal',8);
      }
    } else {
      // EPT Barcelona Faceted Platinum & Champagne-Gold Spade Monolith on stepped obsidian plinth
      m.lathe(0,0,0,[[.112,0],[.114,.024],[.098,.028],[.096,.058],[.072,.070],[0,.070]],'#1b1d24','stone',1,32);
      m.lathe(0,0,0,[[.099,.055],[.099,.063]],goldLeaf,'metal',1,32);
      m.block(0,.038,.094,.054,.014,.005,goldLeaf,'metal',.001);
      m.lathe(0,0,0,[[.042,.070],[.028,.098],[.032,.106]],goldLeaf,'metal',1,24);
      const edge=[[0,.415],[.048,.335],[.102,.258],[.106,.212],[.080,.178],[.044,.168],[.015,.192],[.042,.096],[-.042,.096],[-.015,.192],[-.044,.168],[-.080,.178],[-.106,.212],[-.102,.258],[-.048,.335]];
      for(let i=0;i<edge.length;i++){
        const a=edge[i],b=edge[(i+1)%edge.length];
        const facetCol=(a[0]+b[0])>=0 ? '#d9c28b' : silver;
        m.face([[0,.246,.032],[...a,.010],[...b,.010]],facetCol,'metal');
        m.face([[0,.246,-.026],[...b,-.012],[...a,-.012]],'#7d858c','metal');
        m.face([[...a,.010],[...a,-.012],[...b,-.012],[...b,.010]],goldLeaf,'metal');
      }
      // Inner obsidian-and-gold diamond core on the front spade face
      m.block(0,.246,.028,.028,.038,.009,'#1a1c22','stone',.003,.785);
      m.block(0,.246,.033,.014,.020,.005,goldLeaf,'metal',.002,.785);
    }
  });
}

function phoneBag(m,s,x,y,z,sealed) {
  const color=sealed?'#a5b3b0':'#1f4236';
  m.block(x,y+.012,z,.115,.023,.194,color,sealed?'glass':'leather',.009);
  m.block(x,y+.026,z-.068,.109,.005,.027,sealed?'#a43832':'#222825','leather',.002);
  if(sealed) {
    for(let i=0;i<11;i++) m.block(x-.05+i*.01,y+.029,z-.054,.005,.001,.004,'#b8473d','plaster',0,.785);
    if (s.labels?.includes('VOID IF BROKEN')) inscription(m,s,'VOID IF BROKEN',x,y+.0295,z-.068,.086,.008,ivory,flatInk);
  } else {
    const outline=[[-.012,-.012],[.012,-.012],[.010,.004],[0,.014],[-.010,.004],[-.012,-.012]];
    for(let i=1;i<outline.length;i++) rod(m,[x+outline[i-1][0],y+.025,z+outline[i-1][1]],
      [x+outline[i][0],y+.025,z+outline[i][1]],.0015,silver,'metal',6);
  }
}

// The venue mesh and table overlay register their props against the same seat directions.
export function addVenueObjects(m,s,id) {
  if (id==='jeju_main_broadcast' || id==='macau_headsup_arena') {
    m.block(-.9,.52,-2.1,.48,1.04,.48,'#292b2c','stone',.026);
    trophy(m,'trident',-.9,1.04,-2.1);
    for(let i=0;i<8;i++){
      const a=tau*i/8;
      m.placed(s.feature+1.51*Math.cos(a),.829,-1.1+.74*Math.sin(a),-a,()=>{
        m.block(0,0,0,.17,.009,.13,'#a7d1cd','lamp',.004);
        m.block(0,.006,0,.158,.006,.118,'#273338','metal',.003);
      });
    }
  }
  if (['jeju_main_broadcast','macau_headsup_arena','wspt_deep_hall'].includes(id)) phoneBag(m,s,s.feature+.4,.826,-.82,true);
  if(id==='taipei_grand_hyatt' || id==='barcelona_main_tv_stage'){
    m.block(-1.46,.50,-2.2,.46,1,.42,'#3f403b','walnut',.014);
    trophy(m,id==='taipei_grand_hyatt'?'taipei':'spade',-1.46,1,-2.2);
  }
  if(id==='beverly_mansion_warm' || id==='beverly_underground_cold'){
    phoneBag(m,s,s.feature,.826,.60,false);
    if(id==='beverly_underground_cold'){
      for(const [x,z,dx,dz] of [[-.56,-.19,0,-.056],[.62,.22,.042,0]]){
        m.block(s.feature+x,.829,.35+z,.068,.004,.094,'#dfd6c3','plaster',.002);
        chip(m,s.feature+x+dx,.832,.35+z+dz,.021,goldLeaf);
      }
    }
  }
}

function tinCan(m, x, y, z, c, r = 0.043) {
  m.lathe(
    x,
    y,
    z,
    [
      [0, 0],
      [r * 0.79, 0],
      [r, 0.014],
      [r, 0.12],
      [r * 0.86, 0.133],
      [0, 0.133],
    ],
    c,
    'metal',
    1,
    20,
  );
  m.lathe(
    x,
    y + 0.134,
    z,
    [
      [0, 0],
      [r * 0.88, 0],
      [r * 0.94, 0.003],
      [r * 0.86, 0.006],
    ],
    '#abaead',
    'metal',
    1,
    20,
  );
  m.block(x, y + 0.14, z, 0.013, 0.002, 0.02, '#57595b', 'metal', 0.002);
}
function binderClip(m, x, z, yaw) {
  m.placed(x, 0.765, z, yaw, () => {
    // Triangular spring body wraps the cloth and the folded white lip.
    const profile = [
      [-0.026, -0.036],
      [0.01, -0.041],
      [0.026, 0.015],
      [-0.026, 0.015],
    ];
    for (let i = 0; i < 4; i++) {
      const [z0, y0] = profile[i],
        [z1, y1] = profile[(i + 1) % 4];
      m.face(
        [
          [-0.033, y0, z0],
          [0.033, y0, z0],
          [0.033, y1, z1],
          [-0.033, y1, z1],
        ],
        '#242728',
        'metal',
      );
    }
    for (const x of [-0.022, 0.022]) rod(m, [x, 0.012, 0.007], [x, 0.055, -0.025], 0.0027, '#a7a9a5', 'metal', 7);
    rod(m, [-0.022, 0.055, -0.025], [0.022, 0.055, -0.025], 0.0028, '#a7a9a5', 'metal', 7);
  });
}
function workLamp(m) {
  m.block(1.37, 1.73, -1.75, 0.111, 0.13, 0.13, '#777974', 'metal', 0.014);
  rod(m, [1.37, 1.78, -1.75], [1.23, 2.07, -1.42], 0.019, steel);
  rod(m, [1.23, 2.07, -1.42], [0.74, 1.96, -0.69], 0.018, steel);
  m.lathe(
    0.74,
    1.84,
    -0.69,
    [
      [0.235, 0],
      [0.22, 0.04],
      [0.142, 0.14],
      [0.065, 0.18],
      [0.045, 0.18],
      [0.045, 0.13],
    ],
    '#919694',
    'metal',
    1,
    32,
  );
  m.lathe(
    0.74,
    1.849,
    -0.69,
    [
      [0, 0.032],
      [0.1, 0.025],
      [0.227, 0],
    ],
    '#f9d69b',
    'lamp',
    1,
    32,
  );
}
function garage(m, s) {
  m.block(0, -0.08, -0.6, 3.64, 0.16, 5.02, '#655e52', 'stone');
  for (const side of [-1, 1]) m.block(side * 1.85, 1.37, -0.6, 0.13, 2.74, 5.15, '#746f61', 'plaster');
  m.block(0, 1.37, -3.11, 3.8, 2.74, 0.14, '#6c685a', 'plaster');
  m.block(0, 2.78, -0.64, 3.84, 0.12, 5.19, '#726b5c', 'plaster');
  for (let i = 0; i < 6; i++) m.block(0, 2.65, -2.72 + i * 0.82, 3.62, 0.12, 0.086, '#746455', 'walnut');
  for (const x of [-1.59, 1.59]) m.block(x, 2.46, -0.55, 0.054, 0.064, 4.9, steel, 'metal');

  // Shutter runners, a fused outlet, exposed conduit and stacked storage mark the old single bay.
  m.block(-1.77, 0.2, -0.59, 0.039, 0.38, 4.91, '#716e60', 'plaster');
  for (const y of [0.55, 2.28]) rod(m, [-1.77, y, -2.99], [1.75, y, -2.99], 0.014, '#686c67', 'metal');
  rod(m, [0.52, 0.56, -2.99], [0.52, 2.28, -2.99], 0.014, '#72736b', 'metal');
  m.block(0.53, 1.25, -2.982, 0.15, 0.22, 0.047, '#8b8a7b', 'metal', 0.015);
  for (const x of [0.5, 0.56]) m.block(x, 1.26, -2.95, 0.016, 0.06, 0.01, '#4f524d', 'metal');
  // Six feet by thirty inches, straight folding legs, white polyethylene rim.
  m.block(0, 0.718, 0.03, 1.829, 0.077, 0.762, '#cfcbbd', 'plaster', 0.027);
  m.block(0, 0.76, 0.03, 1.834, 0.027, 0.768, '#214635', 'felt', 0.01);
  for (const end of [-1, 1]) {
    for (const side of [-1, 1]) {
      rod(m, [end * 0.63, 0.682, side * 0.27], [end * 0.73, 0.039, side * 0.33], 0.019, steel);
      rod(m, [end * 0.18, 0.684, side * 0.27], [end * 0.7, 0.3, side * 0.3], 0.008, steel);
    }
    rod(m, [end * 0.72, 0.14, -0.31], [end * 0.72, 0.14, 0.31], 0.014, steel);
  }
  for (const side of [-1, 1]) {
    for (const x of [-0.64, 0, 0.64]) binderClip(m, x, 0.03 + side * 0.38, side === 1 ? 0 : Math.PI);
    binderClip(m, side * 0.911, 0.03, (side * Math.PI) / 2);
  }
  for (const [x, z, n, c] of [
    [-0.28, -0.09, 7, '#a13c37'],
    [-0.18, -0.11, 5, '#d8cfb6'],
    [-0.07, -0.14, 6, '#477a56'],
    [0.39, 0.12, 4, '#a13c37'],
    [0.48, 0.13, 3, '#cdc6ac'],
  ])
    for (let j = 0; j < n; j++) chip(m, x, 0.775 + j * 0.008, z, 0.039, c);
  m.placed(-0.6, 0.776, 0.266, -0.13, () => {
    m.block(0, 0.008, 0, 0.103, 0.017, 0.175, '#363d3f', 'metal', 0.008);
    m.block(-0.031, 0.019, -0.06, 0.032, 0.008, 0.036, '#202626', 'metal', 0.003);
    for (const z of [-0.068, -0.053])
      m.lathe(
        -0.031,
        0.024,
        z,
        [
          [0, 0],
          [0.006, 0],
        ],
        '#526370',
        'metal',
        1,
        12,
      );
  });

  for (const [x, z] of [
    [-0.68, -0.74],
    [0.48, -0.75],
    [1.18, 0.16],
    [-1.1, 0.34],
  ]) {
    m.lathe(
      x,
      0.37,
      z,
      [
        [0, 0],
        [0.16, 0],
        [0.17, 0.022],
        [0.16, 0.041],
        [0, 0.041],
      ],
      '#99594e',
      'plaster',
      1,
      20,
    );
    for (const a of [0.78, 2.35, 3.93, 5.5])
      rod(
        m,
        [x + 0.12 * Math.cos(a), 0.38, z + 0.12 * Math.sin(a)],
        [x + 0.17 * Math.cos(a), 0.02, z + 0.17 * Math.sin(a)],
        0.023,
        '#874e48',
        'plaster',
        8,
      );
  }
  for (const x of [0.69, 1.58]) for (const z of [-2.63, -1.74]) m.block(x, 1.03, z, 0.04, 2.06, 0.041, steel, 'metal');
  for (const y of [0.12, 0.68, 1.24, 1.75, 2.05]) m.block(1.13, y, -2.18, 0.96, 0.043, 0.96, '#737d77', 'metal', 0.009);
  for (let i = 0; i < 3; i++)
    m.block(0.83 + i * 0.27, 0.87, -2.22, 0.24, 0.32, 0.42, ['#9c886b', '#ac967a', '#806d56'][i], 'plaster', 0.014);
  workLamp(m);
  // Fridge with a partly open insulated door, two shelves of herbal tea.
  m.block(-1.18, 0.52, -2.16, 0.73, 1.02, 0.58, '#c6c4ac', 'plaster', 0.047);
  m.block(-1.18, 0.54, -1.85, 0.62, 0.91, 0.035, '#6d726b', 'metal', 0.021);
  for (const y of [0.27, 0.59]) {
    m.block(-1.18, y, -1.79, 0.63, 0.023, 0.22, '#d9d6c7', 'metal');
    for (let i = 0; i < 5; i++) {
      const x = -1.41 + i * 0.112;
      tinCan(m, x, y + 0.013, -1.76, '#a7312b', 0.044);
      sign(m, s, '王老吉', x, y + 0.083, -1.714, 0.21, 0.054, '#e1b85c', { ink: true });
    }
  }
  m.placed(-1.54, 0, -1.76, -1.13, () => m.block(0.33, 0.54, 0, 0.66, 0.96, 0.086, '#b8b7a4', 'plaster', 0.035));
  m.block(-1.16, 1.09, -2.13, 0.52, 0.1, 0.35, '#e0dcca', 'plaster', 0.012);
  m.placed(-1.16, 1.14, -2.13, 0.14, () => {
    m.contour(
      [
        [0, 0, 0, 0.155, 0.091],
        [0, 0.036, 0, 0.194, 0.11],
        [0.019, 0.084, -0.014, 0.146, 0.084],
        [0.041, 0.105, -0.014, 0.024, 0.031],
      ],
      '#995430',
      'leather',
      16,
    );
    rod(m, [0.088, 0.041, 0.038], [0.204, 0.053, 0.093], 0.032, '#975633', 'leather');
  });
  m.block(-0.07, 0.39, -2.45, 0.94, 0.76, 0.58, '#5a605b', 'metal', 0.031);
  for (let i = 0; i < 4; i++) m.block(-0.07, 0.16 + i * 0.15, -2.14, 0.82, 0.028, 0.059, '#9b9e95', 'metal', 0.005);
  m.lathe(
    -0.32,
    0.777,
    -2.44,
    [
      [0, 0],
      [0.14, 0],
      [0.18, 0.06],
      [0.17, 0.23],
      [0.16, 0.25],
      [0.11, 0.274],
      [0, 0.274],
    ],
    '#ccc9b6',
    'plaster',
    1,
    28,
  );
  m.block(-0.32, 1.058, -2.44, 0.11, 0.028, 0.052, black, 'leather', 0.012);
  m.block(0.15, 0.846, -2.39, 0.29, 0.14, 0.22, '#a83d35', 'metal', 0.012);
  m.block(0.15, 0.921, -2.48, 0.31, 0.019, 0.23, '#bc9757', 'metal', 0.007);
  for (let i = 0; i < 4; i++) m.block(0.16, 0.922 + i * 0.003, -2.32, 0.15, 0.002, 0.067, '#a6ac84', 'plaster', 0, i * 0.064);
  sign(m, s, '美心', 0.15, 0.86, -2.273, 0.3, 0.079, '#e5ba66', { ink: true });
  sign(m, s, '$5', 0.16, 0.938, -2.32, 0.12, 0.047, '#444d3d', { flat: true, ink: true });
}

const garagePalette = ['#25272b', '#655b51', '#82796a', '#d6af82'];
const garageLight = {
  labels: ['王老吉', '美心', '$5'],
  key: [0.74, 1.81, -0.69],
  keyAim: [-0.13, 0.74, 0.13],
  fill: [-1.25, 1.2, 0.05],
  day: 0.04,
  shaft: 0.18,
  haze: 0.009,
};
const garageWide = shot(garage, garagePalette, [-0.75, 1.48, 1.95], [0.02, 0.99, -1.12], [-0.75, 1.48, 1.95], [0.02, 0.99, -1.12], {
  ...garageLight,
  focal: 1.52,
  focalEnd: 1.52,
});

// Plates are shared by the cutscene and room signatures; optics use the original 1600×900 gate.
const samples = Array.from({length:128}, (_,i) => [hash(i+41),hash(i+208),hash(i+317),hash(i+509)]);
function pathStroke(c, x, y, x2, y2, width, color) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.beginPath();
  c.moveTo(x,y);
  c.lineTo(x2,y2);
  c.stroke();
}

function windshieldWeather(c,t) {
  const cycle = 8, travel = cycle/4, rest = cycle-travel;
  const clock = (t+2.4)%cycle;
  const moving = clock>rest;
  const stroke = moving ? (clock-rest)/travel : 0;
  const sweep = .5-.5*Math.cos(tau*stroke);
  const cx = 206, cy = 1032, parked = -.057, throwAngle = 1.03;
  const angle = parked-throwAngle*sweep;
  const inner = 529, outer = 1023;

  c.lineCap = 'round';
  c.beginPath();
  for (const [sx,sy,size,speed] of samples) {
    const y = (sy*956+t*(136+97*speed))%956-24;
    const x = sx*1632-y*.023-9;
    c.moveTo(x,y);
    c.lineTo(x-1.3-size*1.2,y+5+size*8);
  }
  c.strokeStyle = 'rgba(200,220,230,.13)';
  c.lineWidth = .85;
  c.stroke();

  for (const [sx,sy,size,speed] of samples) {
    const clockY = sy*978 + t*(3.1+speed**4*48);
    const y = (clockY+3*speed*Math.sin(clockY*.052+sx*7))%978-20;
    const x = sx*1612-6 + 2.8*Math.sin(y*.019+sx*21)+1.1*Math.sin(y*.053+sy*7);
    const dx=x-cx, dy=y-cy;
    const radius2=dx*dx+dy*dy;
    const fraction = (parked-Math.atan2(dy,dx))/throwAngle;
    let wet = 1;
    if (fraction>0 && fraction<1 && radius2>inner*inner && radius2<outer*outer) {
      // Track both crossings of this particular droplet; the glass rewets after the return.
      const crossing = Math.acos(1-2*fraction)/tau;
      let age = (clock-rest-travel*crossing+cycle)%cycle;
      age = Math.min(age,(clock-rest-travel*(1-crossing)+cycle)%cycle);
      wet = Math.min(1,age/(1.6+2.5*size));
    }
    const r=(.8+size**3*3.2)*wet;
    if (r<.32) continue;
    if (speed>.63) {
      const length = 5+18*speed*size;
      c.strokeStyle='rgba(173,199,210,'+(.14*wet)+')';
      c.lineWidth=.9+.6*size;
      c.beginPath();
      c.moveTo(x-1.3,y-length);
      c.bezierCurveTo(x+2,y-length*.72,x-1,y-length*.25,x,y);
      c.stroke();
    }
    c.fillStyle='rgba(31,53,66,'+(.27*wet)+')';
    c.beginPath();
    c.ellipse(x,y,r,r*(1.15+speed),.1,0,tau);
    c.fill();
    pathStroke(c,x-r*.58,y-r*.25,x-r*.13,y-r*.75,.7+.45*size,'rgba(231,239,241,'+(.52*wet)+')');
  }
  if (!moving) return; // Parked under the cowl for six seconds out of eight.

  const fan = .145*Math.sin(tau*stroke);
  c.save();
  c.translate(cx,cy);
  c.rotate(angle);
  const smear=c.createRadialGradient(0,0,inner,0,0,outer);
  smear.addColorStop(0,'#cfe4f000');
  smear.addColorStop(.3,'#cfe4f009');
  smear.addColorStop(.78,'#dfedf414');
  smear.addColorStop(1,'#d1e4f000');
  c.fillStyle=smear;
  c.beginPath();
  c.arc(0,0,outer,0,fan,fan<0);
  c.arc(0,0,inner,fan,0,fan>0);
  c.closePath();
  c.fill();
  // The low linkage is seen through its water film. The sprung beam flexes against the glass.
  const arm=c.createLinearGradient(0,0,743,0);
  arm.addColorStop(0,'#33474e00');arm.addColorStop(.49,'#33474e19');arm.addColorStop(1,'#33474e38');
  c.strokeStyle=arm;c.lineWidth=3.6;
  c.beginPath();c.moveTo(0,30);c.bezierCurveTo(220,48,485,42,615,10);
  c.quadraticCurveTo(683,-7,742,-11);c.stroke();
  const rubber=c.createLinearGradient(inner,0,outer,0);
  rubber.addColorStop(0,'#51666f00');rubber.addColorStop(.23,'#344b5458');
  rubber.addColorStop(.63,'#253d484f');rubber.addColorStop(1,'#4a626c0c');
  c.strokeStyle=rubber;
  c.lineWidth=4.4;
  c.beginPath();
  c.moveTo(inner,11);
  c.bezierCurveTo(647,-17,838,-30,outer,4);
  c.stroke();
  c.strokeStyle='rgba(199,216,224,.29)';
  c.lineWidth=1.2;
  c.beginPath();
  c.moveTo(inner+14,9.7);
  c.bezierCurveTo(656,-18,834,-31.3,outer-5,2.6);
  c.stroke();
  c.restore();
}

function rainGlass(c,t) {
  glimmer(c,830,410,43,'#c7e0ed',.028+.009*Math.sin(t*.84));
  c.save();
  c.beginPath();
  c.moveTo(0,0);
  c.lineTo(1600,0);
  c.lineTo(1600,888);
  c.lineTo(600,892);
  c.bezierCurveTo(462,802,188,760,0,846);
  c.closePath();
  c.clip();
  windshieldWeather(c,t);
  c.restore();
}

function turnstileOverlay(c,t) {
  // Register rivulets to the glazing above the gates, leaving the interior column dry.
  c.save();
  c.beginPath();
  c.rect(343,0,1257,315);
  c.clip();
  c.lineWidth = .9;
  c.strokeStyle = 'rgba(209,226,229,.19)';
  c.beginPath();
  for (let i=0; i<52; i++) {
    const [sx,sy,size,speed] = samples[i];
    const y = (sy*392 + t*(5+speed*speed*29))%392-20;
    const x = 343 + 1257*sx + .9*Math.sin(y*.027+i);
    c.moveTo(x,y);
    c.quadraticCurveTo(x-.7,y+4,x+.3,y+4+size*14);
  }
  c.stroke();
  c.restore();
  const pulse = .55+.45*Math.sin(t*2.36);
  glimmer(c,1037,397,53,'#ff454d',.04+.07*pulse);
  glimmer(c,1034,542,57,'#ff4350',.035+.09*pulse);
  c.save();
  c.translate(1052,880);
  c.scale(.81,.32);
  glimmer(c,0,0,86,'#ff574a',.02+.045*pulse);
  c.restore();
}

function rearviewOverlay(c,t) {
  c.save();
  // One compound cutout for the mounting stem and mirror keeps rain behind both.
  c.beginPath();
  c.moveTo(0,0);
  c.lineTo(1600,0);
  c.lineTo(1600,766);
  c.lineTo(784,766);
  c.bezierCurveTo(610,659,271,644,84,766);
  c.lineTo(0,766);
  c.closePath();
  c.moveTo(900,0);
  c.lineTo(1025,0);
  c.lineTo(974,43);
  c.lineTo(955,124);
  c.lineTo(1182,124);
  c.quadraticCurveTo(1218,124,1218,157);
  c.lineTo(1218,267);
  c.quadraticCurveTo(1218,306,1182,306);
  c.lineTo(658,306);
  c.quadraticCurveTo(624,306,624,272);
  c.lineTo(624,158);
  c.quadraticCurveTo(624,125,661,125);
  c.lineTo(905,125);
  c.lineTo(931,36);
  c.closePath();
  c.clip('evenodd');
  windshieldWeather(c,t);
  c.restore();
  const shimmer = .5+.5*Math.sin(t*.93);
  glimmer(c,768,303,9,'#f36b55',.043+.036*shimmer);
  glimmer(c,1161,206,20,'#ff6749',.055+.092*shimmer);
  c.save();
  c.translate(1143,235);
  c.scale(1,.16);
  glimmer(c,0,0,47,'#d2e7df',.016+.024*shimmer);
  c.restore();
  // Frame the windshield inside Justin's Honda sedan cabin (sized inside both 16:9 and 16:10 + letterbox safe zones):
  // curved charcoal roof headliner, mirror ceiling mount pedestal + ceramic frit shade, and slanted left/right A-pillars.
  c.save();
  const roofGrad = c.createLinearGradient(0, 0, 0, 124);
  roofGrad.addColorStop(0, '#05070a');
  roofGrad.addColorStop(0.68, '#0c1015');
  roofGrad.addColorStop(0.92, '#151b22');
  roofGrad.addColorStop(1, '#151b2200');
  c.fillStyle = roofGrad;
  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(1600, 0);
  c.lineTo(1600, 126);
  c.quadraticCurveTo(800, 74, 0, 126);
  c.closePath();
  c.fill();
  // Subtle interior fabric seam catching cool overcast skylight along the headliner lip
  c.strokeStyle = 'rgba(138, 162, 180, 0.16)';
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(180, 108);
  c.quadraticCurveTo(800, 72, 1420, 108);
  c.stroke();
  // Windshield top ceramic black shade pad anchoring the rearview mirror stalk
  c.fillStyle = 'rgba(6, 8, 11, 0.96)';
  c.beginPath();
  c.moveTo(852, 0);
  c.lineTo(1078, 0);
  c.quadraticCurveTo(1030, 108, 965, 118);
  c.quadraticCurveTo(900, 108, 852, 0);
  c.closePath();
  c.fill();
  // Ceramic frit dot matrix fading around the mirror ceiling mount
  c.fillStyle = 'rgba(8, 10, 14, 0.62)';
  for (let gx = 860; gx <= 1070; gx += 11) {
    for (let gy = 84; gy <= 122; gy += 9) {
      c.beginPath();
      c.arc(gx, gy, 1.8, 0, tau);
      c.fill();
    }
  }
  // Slanted Left & Right A-pillars well inside the 16:10 crop zone so cockpit walls frame the rainy road
  const leftPillar = c.createLinearGradient(110, 0, 278, 0);
  leftPillar.addColorStop(0, '#05070a');
  leftPillar.addColorStop(0.72, '#10151b');
  leftPillar.addColorStop(0.92, '#1b222a');
  leftPillar.addColorStop(1, '#1b222a00');
  c.fillStyle = leftPillar;
  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(278, 0);
  c.lineTo(176, 820);
  c.lineTo(0, 860);
  c.closePath();
  c.fill();
  const rightPillar = c.createLinearGradient(1490, 0, 1322, 0);
  rightPillar.addColorStop(0, '#05070a');
  rightPillar.addColorStop(0.72, '#10151b');
  rightPillar.addColorStop(0.92, '#1b222a');
  rightPillar.addColorStop(1, '#1b222a00');
  c.fillStyle = rightPillar;
  c.beginPath();
  c.moveTo(1600, 0);
  c.lineTo(1322, 0);
  c.lineTo(1424, 820);
  c.lineTo(1600, 860);
  c.closePath();
  c.fill();
  c.restore();
}

function centralValleyOverlay(c,t) {
  const drift = 55*Math.sin(t*.117);
  const light = c.createLinearGradient(97+drift,10,782+drift,318);
  light.addColorStop(0,'#ffdf9800');
  light.addColorStop(.47,'#ffdf9815');
  light.addColorStop(1,'#ffdf9800');
  c.fillStyle = light;
  c.fillRect(0,0,1600,900);
  // Foreshorten the approaching headlamps on the opposite carriageway.
  for (let i=0; i<4; i++) {
    const phase = (t*.042+i*.25)%1;
    const depth = phase*phase;
    const x = 807-280*depth;
    const y = 447+20.8*depth;
    const alpha = .34*Math.sin(Math.PI*phase)**2;
    glimmer(c,x,y,1.5+2*depth,'#ffe8c0',alpha);
    glimmer(c,x+2.2+4*depth,y,1.1+1.8*depth,'#ffe8c0',alpha);
  }
}

// Sample highlights once at decode time so flicker stays registered on actual windows and signs.
function windowPoints(img) {
  const sample = globalThis.document?.createElement('canvas');
  if (!sample) return [];
  sample.width = 256;
  sample.height = 144;
  const ctx = sample.getContext('2d', {willReadFrequently:true});
  if (!ctx) return [];
  ctx.drawImage(img,0,0,256,144);
  const {data} = ctx.getImageData(0,0,256,144);
  const lights = [];
  for (let y=58; y<118; y+=2) for (let x=3; x<254; x+=2) {
    const p = (y*256+x)*4;
    if (data[p]>120 && data[p+1]>89 && data[p]-data[p+2]>16 && hash(p)>.83) lights.push([x*6.25,y*6.25]);
  }
  return lights.filter((_,i) => i%Math.max(1,Math.ceil(lights.length/37)) === 0);
}
function twinkle(c,t,lights) {
  c.fillStyle = '#ffe4ac';
  for (const [i,[x,y]] of lights.entries()) {
    c.globalAlpha = .09+.22*(.5+.5*Math.sin(t*.63+i*1.71))**4;
    c.fillRect(x,y,1.9,1.15);
  }
  c.globalAlpha = 1;
}
function aircraft(c,t,helicopter) {
  const phase = (t*(helicopter ? .0027 : .0015)+.21)%1;
  const x = 1600*phase, y = (helicopter ? 395 : 258)-phase*48+Math.sin(t*.21)*(helicopter ? 2.7 : .2);
  c.fillStyle = '#d46950';
  c.globalAlpha = .18+.64*Math.max(0,Math.cos(t*3.1))**25;
  c.fillRect(x,y,2.5,1.6);
  if ((t+.16)%1.9<.13) {
    c.globalAlpha = .85;
    c.fillStyle = '#e2edf1';
    c.fillRect(x+3.4,y-.4,2,1.3);
  }
  c.globalAlpha = 1;
}

// Refract only narrow strips of the photographed canopy. Its root and the rest of the view stay registered.
function breeze(c,t,img,x,y,w,h) {
  c.save();
  c.beginPath();
  c.ellipse(x+w/2,y+h/2,w*.5,h*.5,0,0,tau);
  c.clip();
  for (let i=0;i<9;i++) {
    const yy = y+i*h/9;
    const dx = Math.sin(t*.74+.07*i+x)*1.38*Math.sin(Math.PI*(i+.5)/9);
    c.drawImage(img,x,yy,w,h/9+1,x+dx,yy,w,h/9+1);
  }
  c.restore();
}
function traffic(c,t,night) {
  const count = night ? 3 : 13;
  for (let i=0;i<count;i++) {
    const u = ((i/count+(i%2 ? 1 : -1)*t*.013)%1+1)%1;
    const x = 545+u*600, y = 704.4+.000018*(x-815)**2+(i%2 ? 1.8 : -1.8);
    c.globalAlpha = Math.sin(Math.PI*u)*.72;
    pathStroke(c,x,y,x+2.8,y-.15,1.45,i%2 ? '#ffc8a0' : '#ed795a');
  }
  c.globalAlpha = 1;
}
function glimmer(c,x,y,r,color,alpha) {
  const g = c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);
  g.addColorStop(1,color+'00');
  c.globalAlpha = alpha;
  c.fillStyle = g;
  c.fillRect(x-r,y-r,r*2,r*2);
  c.globalAlpha = 1;
}
function porchLight(c,t) {
  glimmer(c,994,126,92,'#ffdb9b',.055+.015*Math.sin(t*.92));
}
const passLane = [[824,635],[803,608],[822,574],[858,552],[898,529],[916,506],[896,489],[836,470]];
function passLight(c,t) {
  const drift = 22*Math.sin(t*.073);
  const g = c.createLinearGradient(280+drift,0,890+drift,240);
  g.addColorStop(0,'#ffe3a000'); g.addColorStop(.51,'#ffe3a013'); g.addColorStop(1,'#ffe3a000');
  c.fillStyle = g;
  c.beginPath(); c.moveTo(140+drift,0); c.lineTo(550+drift,0); c.lineTo(1400,637); c.lineTo(721,547); c.fill();
  for (let i=0;i<8;i++) {
    const u = (t*.021+i/8)%1;
    const step = u*(passLane.length-1), j = Math.floor(step), f = step-j;
    const [x0,y0] = passLane[j], [x1,y1] = passLane[j+1];
    c.fillStyle = '#ffcb9aaf';
    c.fillRect(x0+(x1-x0)*f,y0+(y1-y0)*f,2.3-u,1.2);
  }
}
function skyline(mode) {
  return (c,t,img,lights) => {
    const bay = mode.startsWith('bay'), night = mode.endsWith('night');
    if (bay) {
      breeze(c,t,img,10,280,315,274);
      traffic(c,t,night);
    } else {
      breeze(c,t,img,1280,51,289,253);
      breeze(c,t,img,30,2,244,200);
    }
    if (night || mode === 'sunset') twinkle(c,t,lights);
    if (night) {
      aircraft(c,t,!bay);
      if (bay) glimmer(c,205,796,125,'#a7cfff',.044*Math.max(0,Math.sin(t*.38))**7);
    } else {
      c.fillStyle = bay ? '#cadce8' : '#ffe4b7';
      for (const [x,y,s] of samples.slice(0,14)) {
        c.globalAlpha = .08+.07*Math.sin(t*.46+y*8);
        c.fillRect((x*1600+t*(2+s))%1600,480+270*y+6*Math.sin(t*.39+x*8),1.36,1.42);
      }
      c.globalAlpha = 1;
      if (mode === 'sunset') glimmer(c,949,361,276,'#ffb26c',.027+.013*Math.sin(t*.17));
    }
  };
}
// Cache soft focus foliage in pane coordinates. The frame loop only translates and rotates two masks.
const leafMasks = new Map();
function leafMask(palm) {
  if (leafMasks.has(palm)) return leafMasks.get(palm);
  const w=320, h=160;
  const tile=typeof OffscreenCanvas==='function' ? new OffscreenCanvas(w,h) : globalThis.document?.createElement('canvas');
  if (!tile) return;
  tile.width=w;
  tile.height=h;
  const ctx=tile.getContext('2d');
  if (!ctx) return;
  const pixels=ctx.createImageData(w,h);
  const data=pixels.data;
  // Paint the penumbra analytically once. Replaying many Gaussian-blurred paths at first use
  // stalls software canvas implementations, particularly during the first dolly into the shop.
  for (let branch=0;branch<9;branch++) {
    const originX=hash(branch+810)*296;
    const originY=hash(branch+903)*151;
    const heading=-.77+hash(branch+117)*1.35;
    for (let n=0;n<19;n++) {
      const j=branch*19+n, side=n%2 ? 1 : -1;
      const across=n*(palm ? 2.4 : 2.9);
      const x=originX+across*Math.cos(heading);
      const y=originY+across*Math.sin(heading)+side*(palm ? 4 : 8)*hash(j+931);
      const direction=heading+side*(palm ? .81 : .59);
      const dx=Math.cos(direction), dy=Math.sin(direction);
      const rx=palm ? 11+7*hash(j) : 4+5*hash(j);
      const ry=palm ? 2.9 : 3.7+1.7*hash(j+17);
      const span=Math.ceil(Math.max(rx,ry)*1.3);
      for(let py=Math.max(0,Math.floor(y)-span);py<Math.min(h,y+span);py++) {
        for(let px=Math.max(0,Math.floor(x)-span);px<Math.min(w,x+span);px++) {
          const sx=px-x, sy=py-y;
          const density=Math.max(0,1-((sx*dx+sy*dy)/rx)**2-((sy*dx-sx*dy)/ry)**2);
          if (!density) continue;
          const k=4*(py*w+px);
          data[k]=36;data[k+1]=44;data[k+2]=42;
          data[k+3]+=(255-data[k+3])*.46*density;
        }
      }
    }
  }
  ctx.putImageData(pixels,0,0);
  const texture=tile.transferToImageBitmap?.() || tile;
  leafMasks.set(palm,texture);
  return texture;
}

function movingShade(c,t,x,y,w,h,palm,strength) {
  const mask=leafMask(palm);
  if (!mask) return;
  c.save();
  c.translate(x+5*Math.sin(t*.67),y+2.5*Math.sin(t*.51));
  c.rotate(.008*Math.sin(t*.79));
  c.globalAlpha=strength;
  c.drawImage(mask,-w*.5,-h*.5,w,h);
  c.restore();
}

function windowTraffic(c,t,y,velocity,phase) {
  const u=(t*velocity+phase)%1;
  const x=1850*u-125;
  // Hood and roof catch the sun at different angles, giving the reflection a brief second glint.
  c.save();
  c.translate(x,y-11*u);
  c.rotate(-.012);
  c.scale(1,.13);
  glimmer(c,0,0,72,'#fceaca',.20*Math.sin(Math.PI*u)**2);
  glimmer(c,-93,-21,39,'#b5d3e3',.16*Math.sin(Math.PI*u)**2);
  c.restore();
}

function fedexStripOverlay(c,t) {
  c.save();
  c.beginPath();
  c.rect(0,20,177,645);
  c.rect(205,20,932,645);
  c.rect(1178,20,271,645);
  c.clip();
  windowTraffic(c,t,531,.125,.22);
  windowTraffic(c,t,593,.082,.75);
  movingShade(c,t,772,616,1110,184,true,.36);
  c.restore();
  for (let i=0;i<22;i++) {
    const [x,y,s,v]=samples[i];
    const drift=(x*1590+t*(3+3.7*v))%1590;
    const h=457+y*356+Math.sin(drift*.013+t*.35)*4.7;
    c.fillStyle='rgba(255,241,206,'+(.17+.16*Math.sin(t*.47+i)**2)+')';
    c.beginPath();
    c.arc(drift,h,.5+1.05*s,0,tau);
    c.fill();
  }
}

function savoyNoonOverlay(c,t,img,lights,meta) {
  c.save();
  c.beginPath();
  c.rect(0,100,1600,361);
  c.clip();
  windowTraffic(c,t,377,.116,.36);
  c.restore();
  movingShade(c,t,874,729,1470,374,false,.31);
  movingShade(c,t,160,529,617,198,false,.26);
  const dew=.5+.5*Math.sin(t*.88);
  glimmer(c,1144,459,9,'#f0fffd',.08+.17*dew);
  glimmer(c,1171,511,5,'#eef7f5',.11+.12*(1-dew));

  // Shot 2 (`12:48` CASH ONLY check reveal): paint pale-mint $28.50 handwritten guest check + crumpled $5 & two crisp $20s
  // positioned squarely in the clear upper-mid tabletop sweet spot (y=415..565) completely ABOVE the widescreen subtitle bar!
  if (meta?.id === 'c_1_2_savoy_2') {
    c.save();
    c.translate(1038, 486);
    c.scale(0.74, 0.74);
    c.rotate(0.08);
    c.shadowColor = 'rgba(20, 10, 4, 0.52)';
    c.shadowBlur = 18;
    c.shadowOffsetX = 4;
    c.shadowOffsetY = 9;
    c.fillStyle = '#ddebe1';
    c.beginPath();
    c.roundRect(-84, -108, 168, 214, 4);
    c.fill();
    c.shadowColor = 'transparent';
    c.strokeStyle = '#9bb5a3';
    c.lineWidth = 1.4;
    c.strokeRect(-74, -96, 148, 190);
    // Green header band & ruled lines
    c.fillStyle = '#2d6347';
    c.font = '700 11px ui-monospace, Menlo, monospace';
    c.textAlign = 'center';
    c.fillText('SAVOY KITCHEN', 0, -76);
    c.font = '600 9px ui-monospace, Menlo, monospace';
    c.fillStyle = '#4c6d59';
    c.fillText('GUEST CHECK · #0412', 0, -61);
    c.strokeStyle = 'rgba(76, 118, 92, 0.34)';
    c.lineWidth = 1;
    for (let y = -46; y <= 54; y += 20) {
      c.beginPath();
      c.moveTo(-66, y);
      c.lineTo(66, y);
      c.stroke();
    }
    // Ballpoint ink items + $28.50 total
    c.fillStyle = '#1b2c4e';
    c.textAlign = 'left';
    c.font = '600 11.5px "Marker Felt", "Comic Sans MS", sans-serif';
    c.fillText('Hainan Chkn x2', -62, -31);
    c.fillText('Iced Lemon Tea', -62, -11);
    c.fillText('Tax (CA 9.5%)', -62, 9);
    c.textAlign = 'right';
    c.fillText('23.90', 62, -31);
    c.fillText('2.15', 62, -11);
    c.fillText('2.45', 62, 9);
    c.strokeStyle = '#1b2c4e';
    c.lineWidth = 1.6;
    c.beginPath();
    c.moveTo(-62, 24);
    c.lineTo(62, 24);
    c.stroke();
    c.font = '700 16px ui-monospace, Menlo, monospace';
    c.fillStyle = '#16233d';
    c.textAlign = 'left';
    c.fillText('TOTAL', -62, 46);
    c.textAlign = 'right';
    c.fillText('$28.50', 62, 46);
    // Red rubber-stamp CASH ONLY across lower check
    c.save();
    c.rotate(-0.14);
    c.strokeStyle = 'rgba(182, 38, 32, 0.78)';
    c.lineWidth = 2;
    c.strokeRect(-52, 58, 104, 24);
    c.fillStyle = 'rgba(182, 38, 32, 0.84)';
    c.font = '800 12px -apple-system, sans-serif';
    c.textAlign = 'center';
    c.fillText('CASH ONLY', 0, 74);
    c.restore();
    c.restore();

    // Two crisp $20 bills tucked cleanly beside the guest check + Danny's creased $5 (fully above subtitle zone!)
    const drawBill = (bx, by, rot, label, tint = '#8da083', ink = '#2f4531') => {
      c.save();
      c.translate(bx, by);
      c.scale(0.76, 0.76);
      c.rotate(rot);
      c.shadowColor = 'rgba(15, 8, 3, 0.45)';
      c.shadowBlur = 12;
      c.shadowOffsetY = 6;
      c.fillStyle = tint;
      c.beginPath();
      c.roundRect(-72, -31, 144, 62, 3);
      c.fill();
      c.shadowColor = 'transparent';
      c.strokeStyle = ink;
      c.lineWidth = 1.6;
      c.strokeRect(-64, -24, 128, 48);
      c.fillStyle = ink;
      c.font = '700 13px Georgia, serif';
      c.textAlign = 'left';
      c.fillText(label, -56, -8);
      c.textAlign = 'right';
      c.fillText(label, 56, 18);
      c.beginPath();
      c.ellipse(0, 0, 18, 21, 0, 0, tau);
      c.strokeStyle = 'rgba(47, 69, 49, 0.55)';
      c.stroke();
      c.restore();
    };
    drawBill(1176, 514, -0.20, '$20', '#96a88a', '#2b402d');
    drawBill(1194, 528, -0.09, '$20', '#a0b294', '#263a28');
    drawBill(906, 522, 0.22, '$5', '#909c86', '#3a4638');
  }
}

function citadelDriveOverlay(c,t,img) {
  // Anchor the right galvanized gantry upright down onto the concrete shoulder barrier.
  const postGrad=c.createLinearGradient(1445,0,1475,0);
  postGrad.addColorStop(0,'#808582');postGrad.addColorStop(.45,'#c7cbc5');postGrad.addColorStop(.82,'#9ea39e');postGrad.addColorStop(1,'#717673');
  c.fillStyle=postGrad;c.fillRect(1445,568,29,71);
  c.fillStyle='#8c8a83';c.fillRect(1441,636,37,6);
  const vpX=1132, vpY=554;
  // Perspective accelerates the studs toward the windshield and widens their separation.
  for (const edge of [-579,463]) {
    for (let i=0;i<10;i++) {
      const distance=1-((t*.088+i/10)%1);
      const z=1/(1+18*distance);
      const x=vpX+edge*z, y=vpY+370*z;
      const fade=Math.min(1,distance*95)*Math.min(1,(1-distance)*5);
      c.globalAlpha=fade*(.36+.46*z);
      pathStroke(c,x,y,x+edge*.010*z*z,y+4*z*z,1+3*z,'#eedab2');
      c.globalAlpha=1;
    }
  }
  c.save();
  c.beginPath();
  c.rect(878,428,722,142);
  c.clip();
  for (let i=0;i<5;i++) {
    const y=490+i*6;
    const dx=.63*Math.sin(t*1.25+i*.86);
    c.drawImage(img,880,y,716,7,880+dx,y,716,7);
  }
  c.restore();
  const drift=70*Math.sin(t*.092);
  const g=c.createLinearGradient(430+drift,220,930+drift,535);
  g.addColorStop(0,'#ffe3ad00');g.addColorStop(.54,'#ffe3ad12');g.addColorStop(1,'#ffe3ad00');
  c.fillStyle=g;c.fillRect(0,0,1600,900);
  for(let i=0;i<5;i++) {
    const u=(t*.039+i*.2)%1;
    glimmer(c,1143-81*u*u,543+11*u*u,2+u*2,'#fff0d0',.39*Math.sin(Math.PI*u)**2);
  }
}

function commerceFloorOverlay(c,t) {
  // Reflected ceiling warmth grazes the rail as a player passes behind the camera.
  c.save();
  c.translate(525+95*Math.sin(t*.28),801);
  c.rotate(-.09); c.scale(1,.18);
  glimmer(c,0,0,205,'#ffde9e',.040+.021*Math.sin(t*.53));
  c.restore();
  glimmer(c,547,61,110,'#ffdcac',.031+.013*Math.sin(t*.69));
  c.save();
  c.beginPath();c.rect(1020,88,373,137);c.clip();
  const scan=88+(t*19)%137;
  const band=c.createLinearGradient(0,scan-17,0,scan+17);
  band.addColorStop(0,'#d6ffff00');band.addColorStop(.5,'#d6ffff0c');band.addColorStop(1,'#d6ffff00');
  c.fillStyle=band;c.fillRect(1020,scan-17,373,34);
  c.font='500 13px monospace';
  c.textAlign='center';
  c.textBaseline='middle';
  c.fillStyle='#d6e5d8';
  const seconds=1199-(Math.floor(t)%1200);
  c.fillText(String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0'),1295,201);
  c.restore();
}

// Sample the two carriageway centrelines once. Interpolation remains continuous at full gate size.
function sampleFreeway(points) {
  const track = new Float32Array(1026);
  for (let sample=0;sample<=512;sample++) {
    const step=sample/512*(points.length-1);
    const i=Math.min(points.length-2,Math.floor(step)), f=step-i, f2=f*f, f3=f2*f;
    const a=points[Math.max(i-1,0)], b=points[i], c=points[i+1], d=points[Math.min(i+2,points.length-1)];
    for (let k=0;k<2;k++) track[2*sample+k]=(2*b[k]+(-a[k]+c[k])*f+
      (2*a[k]-5*b[k]+4*c[k]-d[k])*f2+(-a[k]+3*b[k]-3*c[k]+d[k])*f3)*.5;
  }
  return track;
}
const freewayTracks = [
  sampleFreeway([[-52,894],[220,815],[445,738],[622,674],[818,598],[990,543],[1144,502],[1250,476],[1328,446]]),
  sampleFreeway([[-48,776],[195,706],[424,644],[617,590],[817,546],[1004,507],[1149,480],[1250,460],[1323,444]]),
];

function maskRooftopForeground(c) {
  // Clip to the basin above the concrete and to the openings between the galvanized rails.
  // Compound exclusions are additional clips so overlapping rails stay opaque at the posts.
  c.beginPath();c.moveTo(0,0);c.lineTo(1600,0);c.lineTo(1600,1190);
  c.lineTo(0,597);c.closePath();c.clip();
  function cutout(x0,y0,x1,y1,half0,half1) {
    c.beginPath();c.rect(-10,-10,1620,1230);
    c.moveTo(x0,y0-half0);c.lineTo(x1,y1-half1);c.lineTo(x1,y1+half1);
    c.lineTo(x0,y0+half0);c.closePath();c.clip('evenodd');
  }
  cutout(-5,521,1605,918,6,22);
  cutout(-5,556,1605,1042,3,10);
  for(const [x,y,h,w] of [[30,527,96,6],[314,591,140,9],[1044,771,223,13]]) {
    c.beginPath();c.rect(-10,-10,1620,1230);c.rect(x-w,y,2*w,h);c.clip('evenodd');
  }
}

function commerceRooftopOverlay(c,t,img,lights) {
  twinkle(c,t,lights);
  c.save();
  maskRooftopForeground(c);
  for(let lane=0;lane<2;lane++) {
    const track=freewayTracks[lane];
    c.strokeStyle=lane?'#fff0d1':'#ff715b';
    c.lineCap='round';c.lineJoin='round';
    for(let i=0;i<29;i++) {
      const phase=(t*(lane ? .032 : .028)+hash(i+71*lane+880))%1;
      const u=lane?1-phase:phase;
      const depth=(1-u)**1.64;
      const step=u*512;
      const index=Math.min(511,Math.floor(step)), f=step-index, k=index*2;
      const tx=track[k+2]-track[k], ty=track[k+3]-track[k+1];
      const x=track[k]+f*tx, y=track[k+1]+f*ty;
      const trail=(lane?1:-1)*(.44+2.7*depth);
      const x0=x+tx*trail, y0=y+ty*trail;
      const offset=(i%3-1)*(1+5.5*depth);
      const fade=Math.min(1,phase*29,(1-phase)*29);
      c.lineWidth=.7+1.8*depth;c.globalAlpha=fade*(.28+.44*depth);
      c.beginPath();c.moveTo(x0,y0+offset);c.lineTo(x,y+offset);c.stroke();
      c.fillStyle=lane?'#fff5dc':'#ffa38a';c.globalAlpha=fade*(.52+.38*depth);
      c.fillRect(x,y+offset,.9+1.6*depth,.8+depth);
      if(depth>.16)c.fillRect(x+1+2.6*depth,y+offset+.3,.75+depth,.7+depth);
    }
    c.globalAlpha=1;
  }
  c.restore();
  aircraft(c,t,false);
  glimmer(c,186,95,74,'#ffa762',.025+.013*Math.sin(t*.7));
}

function ovalLight(c,x,y,rx,ry,color,alpha,angle=0) {
  c.save();
  c.translate(x,y);
  c.rotate(angle);
  c.scale(1,ry/rx);
  glimmer(c,0,0,rx,color,alpha);
  c.restore();
}

// Only the thin rolled edge reflects the moving practical. Highlights die away at both ends.
function edgeLight(c,t,x1,y1,x2,y2,phase,period,radius,thickness,color) {
  const u=(t/period+phase)%1;
  const glow=.64*Math.sin(Math.PI*u)**4;
  ovalLight(c,x1+(x2-x1)*u,y1+(y2-y1)*u,radius,thickness,color,glow,Math.atan2(y2-y1,x2-x1));
}

function polygon(c,points) {
  c.beginPath();
  c.moveTo(points[0][0],points[0][1]);
  for (let i=1;i<points.length;i++) c.lineTo(points[i][0],points[i][1]);
  c.closePath();
}

const bandCorners=[[834,551],[916,562],[850,657],[759,647]];
function montageCageOverlay(c,t,img,lights) {
  c.save();
  c.globalCompositeOperation='screen';
  const lamp=.078+.035*Math.sin(t*1.13)+.009*Math.sin(t*2.8);
  ovalLight(c,239,28,92,34,'#ffca78',lamp);
  ovalLight(c,1553,44,103,42,'#ffd494',lamp*.85);
  edgeLight(c,t,56,211,1155,238,.13,4.6,81,2.8,'#ffe1a2');
  edgeLight(c,t,920,87,919,212,.42,3.7,19,1.8,'#ffdc94');
  edgeLight(c,t,112,492,152,496,.22,3.2,8,1.7,'#fff2b3');
  c.save();
  polygon(c,bandCorners);
  c.clip();
  const scan=(t*.32+.21)%1;
  ovalLight(c,747+201*scan,605,83,10,'#fff1c7',.32*Math.sin(Math.PI*scan)**2,-.96);
  c.restore();
  // Pulse the photographed segments themselves, retaining their blur and the perspective of the display.
  c.globalAlpha=.10+.29*(.5+.5*Math.sin(t*2.8))**3;
  c.drawImage(img,1217,123,228,37,1217,123,228,37);
  c.globalAlpha=1;
  ovalLight(c,1406,143,47,18,'#ffb247',.06+.045*Math.sin(t*2.8));
  c.fillStyle='#ffe5b8';
  for (let i=0;i<15;i++) {
    const [a,b,d]=samples[72+i];
    const drift=(a+t*(.031+.014*d))%1;
    const x=82+1450*b+14*Math.sin(t*.36+i), y=188-102*drift;
    c.globalAlpha=(.07+.18*d)*Math.sin(Math.PI*drift)**2;
    c.beginPath(); c.arc(x,y,.65+1.10*d,0,tau); c.fill();
  }
  c.restore();
}

// The room and cutscene share a painter. Start the brief physical slide each time its image returns.
const montageClocks=new WeakMap();
function montageElapsed(c,t,img) {
  let clock=montageClocks.get(c);
  if (!clock || clock.img!==img || t<clock.last || t-clock.last>.65) {
    clock={img,start:t,last:t};
    montageClocks.set(c,clock);
  }
  clock.last=t;
  return t-clock.start;
}

// Shift an object in narrow bands, stretching the adjacent bare felt into the
// exposed strip. The outer boundaries stay fixed and retain the original light and grain.
function slideOnFelt(c,img,bands,dx,travel) {
  for (const [x1,y1,x2,y2] of bands) {
    const left=x1+Math.min(0,travel)-8, right=x2+Math.max(0,travel)+8, h=y2-y1;
    c.drawImage(img,left,y1,x1-left,h,left,y1,x1+dx-left,h);
    c.drawImage(img,x1,y1,x2-x1,h,x1+dx,y1,x2-x1,h);
    c.drawImage(img,x2,y1,right-x2,h,x2+dx,y1,right-x2-dx,h);
  }
}

const looseChipBands=[[1008,638,1134,704]];
const potEdges=[
  [438,509,509,513],[535,548,610,551],[680,458,752,460],[773,532,848,535],
  [868,559,945,560],[501,622,565,627],[742,631,813,631],[843,647,923,653],
  [1046,404,1139,404],[1144,365,1225,365],[1105,544,1131,555],
];
function montageYellowPotOverlay(c,t,img,lights) {
  const elapsed=montageElapsed(c,t,img);
  if (elapsed<.86) {
    const remaining=(1-elapsed/.86)**3;
    slideOnFelt(c,img,looseChipBands,23*remaining,23);
  }
  c.save();
  c.globalCompositeOperation='screen';
  ovalLight(c,733+75*Math.sin(t*.60),522,326,81,'#ffd77b',.048+.015*Math.sin(t*1.13),-.11);
  for (let i=0;i<potEdges.length;i++) {
    const [x1,y1,x2,y2]=potEdges[i];
    edgeLight(c,t,x1,y1,x2,y2,i*.237,2.47+i*.047,i<8 ? 12 : 16,1.7,i<8 ? '#ffe498' : '#f2ffff');
  }
  edgeLight(c,t,37,337,121,314,.18,3.15,11,1.6,'#efffff');
  edgeLight(c,t,210,377,200,509,.54,4.8,8,1.35,'#d9faff');
  ovalLight(c,395,71,67,16,'#ffe3ab',.065+.041*Math.cos(t*1.21));
  ovalLight(c,845,88,39,9,'#ffe3ab',.071+.043*Math.sin(t*1.34));
  c.restore();
}

const rackEdges=[
  [257,554,906,667],[259,598,911,716],[915,715,998,625],
  [210,449,466,467],[872,469,1447,456],[880,508,1448,497],
];
const muckBands=[
  [198,325,342,335],[135,335,338,345],[98,345,326,354],
  [98,354,312,360],[124,360,298,365],[144,365,208,374],
];
function montageGraveyardRacksOverlay(c,t,img,lights) {
  const elapsed=montageElapsed(c,t,img);
  if (elapsed<1.14) {
    const remaining=(1-elapsed/1.14)**3;
    slideOnFelt(c,img,muckBands,-52*remaining,-52);
  }
  c.save();
  c.globalCompositeOperation='screen';
  ovalLight(c,855,42,173,55,'#ffd394',.095+.05*Math.sin(t*.95));
  ovalLight(c,664,150,93,26,'#ffce85',.077+.043*Math.sin(t*1.27+.9));
  ovalLight(c,39,123,85,30,'#ffce85',.070+.032*Math.cos(t*1.08));
  ovalLight(c,470+185*Math.sin(t*.17),173+9*Math.sin(t*.28),440,48,'#f6d8ad',.035+.011*Math.sin(t*.54),-.036);
  for (let i=0;i<rackEdges.length;i++) {
    const [x1,y1,x2,y2]=rackEdges[i];
    edgeLight(c,t,x1,y1,x2,y2,i*.183,3.7+i*.21,32+i*2,2.35,i%2 ? '#ffdda2' : '#dcffff');
  }
  edgeLight(c,t,1137,684,1209,670,.27,3.9,13,1.8,'#efffff');
  c.restore();
}

const chapterTwoStems = ['2_alhambra_fedex_strip','2_savoy_valley_noon','2_citadel_i5_drive',
  '2_commerce_floor_panorama','2_commerce_rooftop_night','2_montage_cage_cashout',
  '2_montage_yellow_pot','2_montage_graveyard_racks'];
let chapterTwoPreloaded = false;
const plateImages = new Map();

function loadPlateImage(stem, priority = 'auto') {
  if (typeof Image !== 'function') return;
  if (!plateImages.has(stem)) {
    const img = new Image();
    img.decoding = 'async';
    img.fetchPriority = priority;
    img.src = new URL('../../assets/backdrops/ch1_'+stem+'.jpg',import.meta.url).href;
    plateImages.set(stem,img);
    if (priority === 'high') img.decode?.().catch(() => {});
  }
  return plateImages.get(stem);
}

// Chapter selection and narration give these frames a head start on fetch and decode.
for (const stem of ['bay_campus_rain_windshield','turnstile_red_lobby','campus_rearview_rain',chapterTwoStems[0]]) {
  loadPlateImage(stem,'high');
}

function plate(stem,overlay,fallback) {
  let img, lights;
  return (c,w,h,time=0,progress=0,pointer,meta) => {
    if (!c || w<=0 || h<=0) return false;
    if (!img) {
      img=loadPlateImage(stem);
      if (img && stem.startsWith('2_') && !chapterTwoPreloaded) {
        chapterTwoPreloaded=true;
        for (const next of chapterTwoStems) loadPlateImage(next);
      }
    }
    if (!img?.complete || !img.naturalWidth || meta?.pure3D) {
      const model=fallback ?? plateFallbacks[stem];
      if (model) return model(c,w,h,time,progress,pointer,meta);
      const wash = c.createLinearGradient(0,0,0,h);
      const day = /day|tejon|dusk|sunset|i5|fedex|savoy/.test(stem);
      wash.addColorStop(0,day ? '#728798' : '#101d2b');
      wash.addColorStop(.57,day ? '#ba9f8d' : '#404a5a');
      wash.addColorStop(1,'#161b21');
      c.fillStyle = wash;
      c.fillRect(0,0,w,h);
      for (let i=0;i<12;i++) glimmer(c,samples[i][0]*w,(.54+samples[i][1]*.14)*h,h*.017,'#eac193',.32);
      return false;
    }
    const baseScale = Math.max(w/1600,h/900);
    const t = Number.isFinite(time) ? time : 0;
    const pRaw = Number.isFinite(progress) ? Math.max(0, Math.min(1, progress)) : 0;
    const smoothP = pRaw * pRaw * (3 - 2 * pRaw);
    const px = Number.isFinite(pointer?.x) ? pointer.x : 0;
    const py = Number.isFinite(pointer?.y) ? pointer.y : 0;
    const isSavoyCloseUp = meta?.id === 'c_1_2_savoy_2';
    // Living 35mm cinema Ken Burns drift + gentle parallax (and medium-tight framing for Savoy Shot 2 keeping both CASH ONLY & $28.50 check uncropped!)
    const kenZoom = isSavoyCloseUp
      ? 1.12 + 0.03 * smoothP
      : 1.032 + 0.044 * smoothP;
    const scale = baseScale * kenZoom;
    const focusX = isSavoyCloseUp ? 1050 : 800 + (smoothP - 0.5) * 26 - px * 11;
    const focusY = isSavoyCloseUp ? 412 : 450 + (smoothP - 0.5) * 12 - py * 7;
    const tx = Math.min(0, Math.max(w - 1600 * scale, w / 2 - focusX * scale));
    const ty = Math.min(0, Math.max(h - 900 * scale, h / 2 - focusY * scale));
    c.save();
    c.translate(tx, ty);
    c.scale(scale,scale);
    c.drawImage(img,0,0,1600,900);
    lights ??= /night|sunset|exterior/.test(stem) ? windowPoints(img) : [];
    overlay(c,t,img,lights,meta);
    c.restore();
    return true;
  };
}
const sunnyvaleDusk = plate('sunnyvale_balcony_dusk',skyline('bay-dusk'));
const sunnyvaleNight = plate('sunnyvale_balcony_night',skyline('bay-night'));
const alhambraDay = plate('alhambra_balcony_day',skyline('day'));
const alhambraSunset = plate('alhambra_balcony_sunset',skyline('sunset'));
const alhambraNight = plate('alhambra_balcony_night_skyline',skyline('la-night'));
const garageStreet = plate('valley_blvd_garage_exterior',(c,t,img,lights) => {
  twinkle(c,t,lights);
  glimmer(c,585,691,112,'#ffba63',.055+.025*Math.sin(t*1.29));
  c.save();
  c.translate(584,694);
  c.rotate(-.24);
  c.scale(1,.17);
  glimmer(c,3*Math.sin(t*.92),0,80,'#341b0c',.11+.045*Math.sin(t*.92));
  c.restore();
});
const garageTable = plate('zhou_garage_interior',(c,t) => {
  glimmer(c,770,240,81,'#ffd098',.04+.006*Math.cos(t*5));
},garageWide);
export function paintZhouGarageRoom(ctx,w,h,time,pointer) {
  return gradedGarage(ctx,w,h,time,0,pointer);
}
// Called lazily: scene-painters and the shared WebGL engine re-export each other's interfaces.
export function paintChapterRoom(id,ctx,w,h,time,pointer) {
  const room = gradedChapterRooms[id];
  return room(ctx,w,h,time,0,pointer);
}

// Two-storey walk-up with a recessed parking level and a continuous access balcony.
function dingbat(m,s){
  m.block(0,-.10,-1,60,.2,40,'#636061','street');
  ridges(m,15,1.6,6,'#685f6e');
  city(m,42,25,5,['#746e6f','#756a65']);
  m.block(0,3.73,-5.37,12.2,2.64,3.3,'#c4b399','plaster',.05);
  m.block(0,2.44,-4.90,12.5,.22,4.76,'#bca98a','plaster',.025);
  m.block(0,5.12,-4.95,12.6,.15,4.75,'#957959','walnut',.024);
  for(let i=-1;i<=1;i++){
    const x=i*3.86;
    rod(m,[x-1.78,.08,-2.62],[x-1.78,2.35,-2.62],.049,'#70817d','metal');
    m.block(x,1.15,-5.14,3.76,2.30,.12,'#504c48','metal');
    for(let j=0;j<24;j++)m.block(x, .095+j*.092,-5.05,3.55,.058,.045,'#8e8a81','metal',.011);
    m.block(x-.98,3.49,-3.65,.84,2.03,.085,'#867259','walnut',.012);
    m.block(x+.60,3.72,-3.64,1.58,1.08,.075,'#59717c','glass');
    m.block(x+.60,3.72,-3.58,.039,1.09,.03,ivory,'metal');
  }
  for(let i=-30;i<=30;i++)m.block(i*.201,2.99,-2.60,.024,.94,.028,'#52605b','metal');
  m.block(0,3.47,-2.60,12.15,.051,.059,'#788479','metal',.009);
  m.block(0,2.23,-3.27,.74,.049,.16,'#f4a940','lamp',.018);
}
function citadel(m,s){
  m.block(0,-.11,-8,135,.22,90,'#8f7b64','terrain');
  m.block(0,.015,1,105,.035,7.8,'#59565a','street');
  m.block(0,2.38,-7.6,85,4.76,2.4,'#bfa77b','plaster');
  for(let i=-45;i<=45;i++)m.block(i*.9,4.93,-6.62,.51,.65,.55,'#cbb78c','travertine');
  for(let i=-2;i<=2;i++){
    const x=i*12;
    m.block(x,3.02,-6.88,4.18,6.04,1.48,'#c9b288','travertine');
    for(let j=-2;j<=2;j++)m.block(x+j*.88,6.18,-6.29,.52,.47,.46,'#d1bc93','travertine');
    // Carved low-relief profile, wing feathers, beard and cloven feet on the gateway panel.
    m.block(x,2.52,-6.12,3.61,4.3,.09,'#aa916a','stone',.041);
    const panel=(edge,depth,tone)=>{
      const center=edge.reduce(([a,b],[u,v])=>[a+u/edge.length,b+v/edge.length],[0,0]);
      for(let j=0;j<edge.length;j++){
        const a=edge[j],b=edge[(j+1)%edge.length];
        m.face([[x+center[0],center[1],depth+.09],[x+a[0],a[1],depth],[x+b[0],b[1],depth]],tone,'travertine');
      }
    };
    panel([[-1.34,2.64],[-.91,2.84],[.41,2.85],[.66,3.31],[1.14,3.22],[1.10,2.14],[.60,1.91],[-1.04,1.96]],-6.035,'#ceba90');
    for (const dx of [-1.07,-.73,.47,.81])panel([[dx,2.19],[dx+.18,2.19],[dx+.13,1.28],[dx+.28,1.10],[dx-.03,1.10]],-6.015,'#c3ab82');
    panel([[.52,2.69],[-.17,3.48],[-1.47,4.20],[-1.24,3.48],[-.89,3.03],[-.25,2.65]],-5.98,'#d5c29b');
    for(let j=0;j<6;j++) rod(m,[x+.14-j*.085,2.75,-5.949],[x-.71-j*.127,3.45+j*.098,-5.949],.024,'#aa916f','stone',5);
    panel([[.52,3.09],[.51,3.62],[.71,3.87],[1.04,3.83],[1.16,3.61],[1.32,3.46],[1.15,3.41],[1.13,3.02],[.76,2.82]],-5.96,'#d6c29b');
    for(let j=0;j<4;j++)m.block(x+.91,3.03+j*.069,-5.898,.41,.031,.042,'#ab9270','stone',.008);
  }
  for(let i=-7;i<8;i++)m.block(i*3,.44,-3.05,2.97,.88,.49,'#a49d8a','stone',.045);
  m.block(-3.8,2.61,-2.86,.79,.66,.10,'#37574b','metal',.019);
  inscription(m,s,'EXIT 130',-3.8,2.62,-2.80,.69,.16,ivory,{ink:true});
  rod(m,[-3.8,.8,-2.87],[-3.8,2.38,-2.87],.033,steel);
}
function storefront(m,s){
  m.block(0,-.08,-3,32,.16,24,'#77716c','street');
  ridges(m,12,1.4,4,'#726878');
  for(let i=-2;i<=2;i++){
    const x=i*3.75;
    m.block(x,1.64,-4.3,3.72,3.28,3.2,'#bba78a','plaster');
    m.block(x,1.12,-2.65,2.94,1.95,.04,'#4d6060','metal');
    m.block(x,2.55,-2.39,3.62,.21,.72,i%2?'#747f6b':'#aa674f','felt',.039);
    for(let j=-1;j<2;j++)m.block(x+j*.91,1.12,-2.61,.038,2.04,.049,'#a99c87','metal');
  }
  inscription(m,s,s.labels[0],0,2.93,-2.65,2.93,.34,ivory,{ink:true});
}
function balcony(m,s){
  city(m,33,19,5,['#69676a','#807670','#856e61']);
  ridges(m,17,1.4,5,'#72697a');
  m.block(0,2.72,1.5,9,.19,4.2,'#bbac94','plaster');
  m.block(0,3.76,-.50,9,.065,.066,'#797b72','metal',.016);
  for(let i=-24;i<=24;i++)m.block(i*.18,3.27,-.50,.026,.98,.024,'#535b59','metal');
  for (const [x,z,h] of [[-2.15,-6.4,6.2],[3.5,-10,8.3]]){
    rod(m,[x,0,z],[x+.28,h,z],.13,'#806f58','terrain');
    for(let i=0;i<13;i++){
      const a=i*tau/13, blade=(r,y,w)=>[x+.28+r*Math.cos(a)-w*Math.sin(a),h+y,z+r*Math.sin(a)+w*Math.cos(a)];
      m.face([blade(0,0,0),blade(.9,.30,.14),blade(2.16,-.59,0),blade(.9,.24,-.14)],'#4b5945','felt');
    }
  }
}

function baker(m,s) {
  m.block(0,-.21,-15,150,.4,150,'#9e755b','terrain');
  m.block(-8,.003,-25,7,.02,135,'#4f4d53','street');
  ridges(m,11,-2,6,'#6b6677');
  // The sign's full-scale height is 40.84 metres. Its three faces share one triangular tower.
  const legs=[[-1.05,-6],[1.05,-6],[0,-7.82]];
  for (const [x,z] of legs) rod(m,[x,0,z],[x,39.4,z],.13,'#c0b8a9','metal',9);
  for(let j=0;j<18;j++) for(let i=0;i<3;i++){
    const [x,z]=legs[i],[nx,nz]=legs[(i+1)%3],y=1+j*2.08;
    rod(m,[x,y,z],[nx,y+2.08,nz],.044,steel,'metal',6);
    rod(m,[x,y,z],[nx,y,nz],.047,'#aaada6','metal',6);
  }
  m.block(0,20.7,-5.98,1.41,36.9,.13,'#39383d','metal');
  for(let i=0;i<67;i++){
    const lit=i<44;
    m.block(-.13,2.45+i*.53,-5.89,.35,.30,.09,lit?'#ea5537':'#683d39',lit?'lamp':'metal',.02);
    m.block(.49,2.45+i*.53,-5.89,i%5===0?.33:.16,.052,.06,ivory,'metal');
  }
  m.arch(0,39.55,-6,1.03,.25,.24,'#c6c1b5');
  m.block(0,6,-5.76,3.55,1.58,.35,black,'metal',.06);
  inscription(m,s,'088°F',0,6,-5.56,3.10,1.13,'#ff5c37');
  for(let i=0;i<20;i++){
    const x=8+i*.9, height=i=>3.8+2.3*Math.sin(i*.36);
    rod(m,[x,0,-19],[x,height(i),-19],.051,'#63565a');
    rod(m,[x,height(i),-19],[x+.90,height(i+1),-19],.073,'#795d54');
  }
}

function drainedPool(m,s) {
  const pool='#8fbecc', deck='#baab95';
  m.block(0,-1.54,-5,5,.16,6,pool,'plaster');
  for (const side of [-1,1]){
    m.block(side*2.5,-.7,-5,.18,1.55,6,pool,'plaster');
    m.block(side*5.55,-.06,-5,6,.14,15,deck,'stone');
    m.block(0,-.7,-5+side*3,5,1.52,.18,pool,'plaster');
    m.block(0,-.07,-5+side*4.5,5,.14,3,deck,'stone');
  }
  for(let i=0;i<4;i++) m.block(1.62,-1.32+i*.22,-7.25-i*.15,1.52,.36,.45,'#a1cbd0','stone');
  for(const x of [-1,-.54]) rod(m,[x,-1.3,-2.3],[x,.54,-2.3],.025,silver);
  for(let j=0;j<6;j++) rod(m,[-1,-1.1+.27*j,-2.3],[-.54,-1.1+.27*j,-2.3],.018,steel);
  m.block(0,1.36,-11,17,2.72,.35,'#bda685','plaster');
  for(let i=-3;i<=3;i++) m.block(i*2.3,1.02,-10.79,.93,2.04,.10,'#68594c','walnut');
  windowFrame(m,-.92,4.3,3.0,{sill:.54,step:2.16});
  m.block(0,.34,.18,2,.68,.9,walnut,'walnut',.028);
  m.block(-.47,.704,.21,.23,.043,.32,'#302722','leather',.012);
  inscription(m,s,'GIDEON BIBLE',-.47,.728,.21,.19,.028,'#c6a567',flatInk);
  m.block(.80,1.51,-.80,.31,.17,.025,'#76583e','metal',.012);
  inscription(m,s,'204',.8,1.51,-.783,.24,.096,ivory);
}

function counter(m,wood=true) {
  m.block(0,.58,.05,3.6,.15,1.45,wood?'#795038':'#ada18d',wood?'walnut':'travertine',.035);
  m.block(0,.27,.05,3.3,.54,1.13,wood?'#4d392f':'#48433e',wood?'walnut':'metal');
}
function dish(m,x,y,z,r){
  m.lathe(x,y,z,[[.42*r,0],[r,.019],[r,.025],[.72*r,.012],[0,.012]],porcelain,'travertine',1,36);
}
function steam(m,x,y,z) {
  m.moving(1,()=>{
    for(let k=0;k<3;k++) for(let i=0;i<6;i++) {
      const p=(j,side)=>[x+.027*k+.012*Math.sin(j*.77+k)+side*(.003+.0009*j),y+.022*j,z+.01*Math.cos(j*.81)];
      m.face([p(i,-1),p(i,1),p(i+1,1),p(i+1,-1)],'#d5c7ae','linen',Array(4).fill([0,0,1]));
    }
  });
}
function steaming(t) { move(1,{offset:[.008*Math.sin(t*1.7),.014*Math.sin(t*1.2),0]});return transforms; }

function ramen(m,s) {
  counter(m);
  m.block(0,1.54,-1.88,5,3.1,.18,'#603d2e','walnut');
  for(let i=-12;i<=12;i++) m.block(i*.16,1.67,-1.73,.032,2.8,.11,'#a4784f','walnut',.006);
  m.lathe(-.20,.66,.12,[[.079,0],[.085,.022],[.154,.105],[.159,.133],[.15,.134],[.145,.11],[0,.10]],porcelain,'travertine');
  m.lathe(-.2,.762,.12,[[.145,0],[0,0]],'#a27238','water');
  for(let i=0;i<16;i++){
    const a=i*2.4;
    m.block(-.20+.09*Math.cos(a),.769,.12+.09*Math.sin(a),.045,.006,.012,i%3?'#9c6a49':'#5b7449','felt',.002,a);
  }
  for(const x of [.03,.051]) rod(m,[x,.66,.19],[x+.075,.676,-.078],.0035,walnut,'walnut',6);
  m.block(.18,.704,.18,.058,.089,.020,'#ac8550','metal',.009);
  m.block(.18,.751,.18,.058,.022,.021,'#be995d','metal',.006);
  m.block(.18,.739,.192,.052,.0015,.001,'#4f463e','metal');
  inscription(m,s,'02:35',.53,1.33,-1.62,.45,.12,'#dba369');
  steam(m,-.22,.78,.11);
}

function garageRoof(m,s) {
  m.block(0,-.12,-3,40,.24,34,'#817c73','stone');
  city(m,27,25,9,['#947c71','#b09776','#706b71']);
  for(let i=-5;i<=5;i++) {
    m.block(i*2.75,.015,-.50,.055,.014,5.1,'#d7cbbc','plaster');
    m.block(i*2.75,.58,-5,2.70,1.16,.32,'#a79c8a','travertine',.030);
    m.block(i*2.75,.11,-2.3,1.35,.22,.24,'#bdb19d','stone',.07);
  }
  m.block(-2.2,1.52,-2.9,1.4,3.04,.72,'#9e9687','travertine',.018);
  inscription(m,s,'5F',-2.2,1.84,-2.526,.96,.57,'#574943',{ink:true});
  inscription(m,s,'BELLAGIO',-2.2,1.30,-2.525,.98,.09,'#574943',{ink:true});
}

function diner(m,s){
  counter(m,false);
  for(const side of [-1,1]){
    m.block(side*1.14,.45,.04,.53,.16,1.65,'#743e3a','leather',.075);
    m.block(side*1.40,.72,.04,.16,.62,1.65,'#753b37','leather',.065);
  }
  windowFrame(m,-1.1,4.8,2.9,{sill:.64,step:1.65});
  ridges(m,43,-1,5,'#233447');
  dish(m,-.13,.657,.15,.205);
  const edge=[[-.27,.04],[-.12,-.002],[.015,.21],[-.25,.24]];
  for(let i=0;i<4;i++){
    const [x,z]=edge[i],[nx,nz]=edge[(i+1)%4];
    m.face([[x,.678,z],[nx,.678,nz],[nx,.748,nz],[x,.748,z]],'#b97c49','felt');
  }
  m.face(edge.map(([x,z])=>[x,.748,z]),'#80342e','leather',Array(4).fill([0,1,0]));
  for(let i=0;i<9;i++)m.lathe(-.23+.06*(i%3),.747,.045+.058*Math.floor(i/3),[[.018,0],[.017,.01],[0,.018]],'#9e332c','leather',1,10);
  for(let i=0;i<3;i++) rod(m,[-.25,.766,.06+i*.054],[-.12+i*.035,.766,.03+i*.064],.007,'#dba975','felt');
  cup(m,.19,.657,.026,.068,'#e1dbcb');
  m.block(.7,1.54,-1.2,.98,.36,.055,'#26483c','metal',.018);
  inscription(m,s,'EXIT 1',.7,1.54,-1.166,.78,.18,ivory);
  inscription(m,s,'04:00',-.65,1.40,-1.04,.32,.10,'#e3b581');
}

function sedan(m,paint) {
  m.block(0,.54,0,1.88,.55,4.52,paint,'metal',.16);
  m.block(0,.83,1.57,1.80,.14,1.19,paint,'metal',.065);
  m.contour([[0,.8,-.25,.91,1.40],[0,1.40,-.25,.74,.82],[0,1.48,-.25,.68,.72]],'#34434c','metal',8,true);
  m.block(0,1.46,-.25,1.36,.095,1.49,paint,'metal',.044);
  for(const side of [-1,1]){
    for(const z of [-1.42,1.4]){
      rod(m,[side*.80,.33,z],[side*.987,.33,z],.315,'#26272a','leather',24);
      for(let i=0;i<10;i++){
        const a=i*tau/10;
        m.face([[side*.988,.33,z],[side*.988,.33+.19*Math.cos(a),z+.19*Math.sin(a)],
          [side*.988,.33+.19*Math.cos(a+.32),z+.19*Math.sin(a+.32)]],silver,'metal');
      }
    }
    m.block(side*.69,.72,2.247,.33,.115,.033,'#aa302b','lamp',.026);
    m.block(side*.88,.76,-.3,.021,.025,2.88,silver,'metal');
  }
}
function valet(m,s){
  m.block(0,-.10,-4,27,.20,33,'#605957','stone');
  for(let j=0;j<4;j++){
    const z=1-j*3.25;
    for(const x of [-5.1,5.1]) m.block(x,1.6,z,.32,3.2,.47,'#bc9c70','travertine',.04);
    m.arch(0,3.2,z,4.94,.25,.47,'#bb955e');
    for(let i=0;i<18;i++){
      const a=i*Math.PI/18,b=(i+1)*Math.PI/18;
      rod(m,[4.91*Math.cos(a),3.2+4.91*Math.sin(a),z],[4.91*Math.cos(b),3.2+4.91*Math.sin(b),z-.82],.038,goldLeaf,'metal',6);
    }
  }
  m.block(-5.7,1.85,-4,.18,3.7,13,'#582e35','felt');
  m.placed(0,0,-.8,.16,()=>{
    sedan(m,'#22252b');
    m.block(0,.605,2.277,.314,.158,.008,'#e8e5d9','plaster',.003);
    inscription(m,s,'CALIFORNIA',0,.661,2.282,.146,.019,'#4a4947',{ink:true});
    inscription(m,s,'BD94K21',0,.603,2.283,.274,.069,'#191c1d',{ink:true});
    inscription(m,s,'TEMPORARY',0,.551,2.283,.144,.015,'#474748',{ink:true});
  });
}

function harvey(m,s){
  m.block(0,-.07,-1,32,.14,20,'#ac9379','stone');
  m.block(0,2.24,-5.8,18,4.48,.85,'#994d3c','facade');
  for(let i=-4;i<=4;i++){
    const x=i*1.95;
    m.arch(x,1.88,-4.70,.80,.18,.40,'#dcc7a6');
    m.block(x-.976,.95,-4.7,.34,1.90,.43,'#cbb793','travertine',.01);
  }
  for(const x of [-6.7,6.7]){
    m.block(x,3.10,-5.45,2.15,6.2,2.12,'#a65c48','facade');
    m.block(x,5.65,-5.45,2.27,.13,2.25,porcelain,'travertine');
    m.lathe(x,6.18,-5.45,[[1.60,0],[.49,.79],[.12,1.15],[0,1.38]],'#985744','metal',1,4);
  }
  m.block(.30,1.08,-.52,1.25,2.16,.57,'#48584b','metal',.019);
  m.block(.30,1.08,-.219,1.16,2.07,.055,'#5b6756','metal',.014);
  for(let i=0;i<6;i++) m.block(.30,1.73+.036*i,-.187,.75,.013,.014,'#313b35','metal');
  inscription(m,s,'19',.30,1.40,-.184,.38,.25,ivory,{ink:true});
  m.block(.73,1.05,-.16,.039,.23,.048,silver,'metal',.011);
  m.block(.32,.78,.14,1.10,.06,.48,walnut,'walnut',.01);
  ghostChip(m,s,.23,.812,.25);
}

function gasWindow(m,s){
  m.block(0,-.09,-2,16,.18,21,'#413d3b','street');
  m.block(0,.51,-.43,2.58,1.02,.52,'#797569','metal');
  m.block(0,1.64,-.51,2.53,1.35,.066,'#a59a70','glass',.012);
  for(const x of [-1.30,1.30]) m.block(x,1.64,-.52,.068,1.58,.095,'#7f7b67','metal');
  m.block(0,2.32,-.51,2.66,.066,.14,bronze,'metal');
  m.block(0,2.62,-.28,3.77,.18,1.6,'#625e50','metal',.018);
  m.block(-.63,2.52,.22,.56,.04,.17,'#f4a940','lamp',.016);
  for(let j=0;j<3;j++){
    m.block(0,1.19+j*.34,-1.27,2.3,.036,.24,walnut,'walnut');
    for(let i=0;i<13;i++)m.block(-1.05+i*.17,1.29+j*.34,-1.22,.085+.025*hash(i),.18,.09,['#b19277','#7d6c5b','#a69871'][i%3],'plaster',.007);
  }
  for(let i=0;i<43;i++) {
    const x=(hash(i)-.5)*2.28,y=1.1+.94*hash(i+45),d=.014+.092*hash(i+23);
    rod(m,[x,y,-.471],[x+d,y+.31*d,-.471],.0007,'#d0ba88','metal',4);
  }
  const y=1.03;
  m.block(0,y,-.06,.54,.025,.54,'#8a8982','metal',.012);
  for(const side of [-1,1]){
    m.block(side*.261,y+.028,-.06,.023,.055,.54,'#b19750','metal',.006);
    m.block(0,y+.028,-.06+side*.259,.53,.055,.025,'#b29c57','metal',.006);
  }
  for(let i=0;i<5;i++){
    const point=(j,side)=>[-.098+j*.039,1.055+.006*Math.sin(j*2.5)+side*.001,.038+side*.043+.004*Math.sin(j)];
    m.face([point(i,-1),point(i+1,-1),point(i+1,1),point(i,1)],i%2?'#86917a':'#b2b49a','plaster',Array(4).fill([0,1,0]));
  }
  m.lathe(.012,1.064,.04,[[.017,0],[.017,.001],[0,.001]],'#79806b','plaster',1.32,18);
  for (const [x,z] of [[-.068,.064],[.065,.014]]) inscription(m,s,'$10',x,1.066,z,.039,.014,'#40513f',flatInk);
  for(let j=0;j<18;j++) {
    const x=(hash(j)-.5)*.178,z=.036+.076*(hash(j+24)-.5);
    m.lathe(x,1.066,z,[[.002,0],[.001,.001]],'#bbbb9b','glass',1,5);
  }
  m.block(.79,1.15,-.29,.42,.56,.15,'#343b3c','metal',.018);
  m.block(.79,1.25,-.21,.35,.135,.009,'#2d2224','monitor');
  inscription(m,s,'DECLINED',.79,1.25,-.201,.32,.075,'#ff4836');
  inscription(m,s,'02:08 AM',-.83,1.95,-.465,.36,.063,'#c7a25e');
}

function grind(m,s){
  counter(m);
  windowFrame(m,-1.43,3.4,2.67,{sill:.70,step:1.5});
  city(m,37,24,5,['#283a4c','#384958']);
  m.block(-.12,.677,.03,.38,.025,.26,'#3e4449','metal',.014);
  deskKeys(m,-.12,.692,.027,.33,.105);
  m.block(-.12,.823,-.10,.379,.269,.016,'#343a3e','metal',.011);
  m.block(-.12,.825,-.090,.353,.238,.004,'#587e85','fourTables');
  const broken=[-.247,.900,-.086];
  for(let j=0;j<11;j++){
    const a=j*tau/11,ray=(r,k)=>[broken[0]+r*Math.cos(a+k),broken[1]+.62*r*Math.sin(a+k),broken[2]];
    const radius=Math.min(.119,.047+.09*hash(j));
    rod(m,broken,ray(.026,0),.0014,'#cad1c4','metal',4);
    rod(m,ray(.026,0),ray(radius,.13),.001,'#161e26','metal',4);
    const b=(j+1)*tau/11;
    rod(m,ray(.030,0),[broken[0]+.030*Math.cos(b),broken[1]+.0186*Math.sin(b),broken[2]],.00065,'#c2c8bd','metal',4);
  }
  notebook(m,s,.225,.665,.10);
  inscription(m,s,'4.80s',.006,.746,-.086,.059,.015,'#f3b16a');
}

function backstreet(m,s){
  m.block(0,-.08,-7,15,.16,39,'#48484a','street');
  for(const side of [-1,1]){
    m.block(side*3.72,3.15,-7,1.5,6.3,38,side<0?'#74635b':'#514e51','facade');
    for(let i=0;i<8;i++){
      const z=4-i*3.27;
      m.block(side*2.95,1.48,z,.08,2.96,2.41,'#424348','metal');
      for(let j=0;j<12;j++)m.block(side*2.90,.20+j*.235,z,.025,.018,2.34,steel,'metal');
    }
  }
  rod(m,[-2,0,-3.4],[-2,4.8,-3.4],.066,steel);
  rod(m,[-2,4.8,-3.4],[-.97,4.63,-3.4],.043,steel);
  m.block(-.97,4.58,-3.4,.42,.13,.26,'#fac88a','lamp',.04);
  m.block(.29,3.05,-12,5.4,2.25,.14,'#252b36','monitor',.025);
  inscription(m,s,'JUSTINIAN',.29,3.17,-11.91,4.8,.54,'#e7ad69');
  inscription(m,s,'05:12 AM',.29,2.60,-11.91,2.02,.24,ivory);
  for(let i=0;i<32;i++){
    const edge=(i,d)=>[.33+.32*Math.sin(i*.16)+d,.008,2.6-i*.28];
    m.face([edge(i,-.016),edge(i,.016),edge(i+1,.016),edge(i+1,-.016)],'#343d40','water',Array(4).fill([0,1,0]));
  }
  // Fan-shaped spray catches the practical at different depths in the wet alley.
  m.moving(1,()=>{
    for(let i=0;i<130;i++){
      const x=-1.7+4.1*hash(i),y=.3+1.7*hash(i+42),z=-3.7-5*hash(i+81);
      m.face([[x,y,z],[x+.012,y-.017,z],[x+.002,y-.029,z]],'#a5a898','linen',Array(3).fill([0,0,1]));
    }
  });
}
function mothership(m,s){
  m.block(0,-.12,-1,29,.24,28,'#282730','stone');
  for(let j=0;j<4;j++){
    const r=4.1+j*.58, y=j*.31;
    m.lathe(0,y,-1,[[r,0],[r,.27],[r+.54,.27]],j%2?'#45404a':'#3b3540','felt',1.28,64);
  }
  feltTable(m,0,-1,1.22,'#58292e',9);
  for(const r of [3.22,3.53]){
    m.lathe(0,3.46,-1,[[r,0],[r+.065,0],[r+.065,.18],[r,.18],[r,0]],steel,'metal',1.28,64);
  }
  for(let i=0;i<24;i++){
    const a=i*tau/24,x=4.23*Math.cos(a),z=-1+3.35*Math.sin(a);
    rod(m,[x,3.47,z],[x,3.20,z],.036,steel);
    m.lathe(x,3.07,z,[[.091,0],[.11,.04],[.09,.21]],black,'metal',1,12);
    m.lathe(x,3.067,z,[[0,0],[.085,0]],i%3?'#ffd397':'#b1ccd7','lamp',1,12);
  }
  // A million-dollar brick contains ten stacks of ten $10,000 straps.
  for(let i=0;i<10;i++){
    const cx=(i%5-2)*.327,base=.825+Math.floor(i/5)*.112;
    for(let stack=0;stack<10;stack++){
      const x=cx+(stack%2-.5)*.158,z=-1.12+(Math.floor(stack/2)-2)*.069;
      m.block(x,base+.055,z,.156,.110,.067,'#b9bc9f','plaster',.002);
      m.block(x-.014,base+.055,z,.029,.111,.068,'#d5b36b','plaster');
      if(stack>=8)for(let j=1;j<10;j++)m.block(x,base+j*.011,z+.0337,.153,.0009,.0006,'#81876e','plaster');
    }
  }
  m.block(.15,.842,-.73,.21,.042,.15,'#472c35','felt',.014);
  trophy(m,'bracelet',.15,.865,-.73);
  notebook(m,s,-.62,.823,-.43,9);
  inscription(m,s,'FINAL NINE',0,2.15,-5.28,4.41,.53,goldLeaf);
  inscription(m,s,'$10,000,000',0,1.70,-5.28,2.9,.25,ivory);
}

const civicDriving=driving(false);
function driveCivic(t){civicDriving(t);return steaming(t);}
function civic(m,s){
  m.block(0,-.075,-36,130,.14,150,'#aa866c','terrain');
  m.block(0,.001,-33,8,.012,120,'#57575a','street');
  for(const x of [-3.9,3.9]) m.block(x,.013,-33,.065,.010,121,ivory,'plaster');
  ridges(m,27,-1.2,7,'#9d7568');
  m.moving(3,()=>{for(let j=0;j<26;j++) m.block(-.08,.016,9-j*4.6,.075,.009,1.72,'#dbbc79','plaster');});
  cockpit(m,false);
  for(const side of [-1,1]) rod(m,[side*1.27,.79,-.49],[side*.97,1.95,.47],.036,'#efede2','metal');
  m.block(0,.75,-.84,2.04,.10,.76,'#e5e3dc','metal',.047);
  m.block(.09,.43,.31,.38,.41,1.06,'#474443','leather',.055);
  for(const [x,z] of [[.04,.47],[.145,.63]]){
    m.lathe(x,.63,z,[[.054,0],[.060,.006],[.059,.009],[.041,.009]],steel,'metal',1,20);
    cup(m,x,.635,z,.053,'#e4d8bd',false);
    steam(m,x-.022,.716,z);
  }
  rod(m,[-.25,.821,.39],[-.13,.774,.54],.042,'#ad8062','leather',12);
  m.placed(-.19,.823,.464,-.58,()=>trophy(m,'bracelet',0,0,0));
  m.block(.12,1.691,.256,.009,.009,.002,'#efbb85','lamp');
  inscription(m,s,'I-15 NORTH',-2.53,1.55,-17,2.1,.33,ivory);
}
function suite(m,s){
  m.block(0,-.09,-.2,12,.18,10,'#51463f','walnut');
  for(const side of [-1,1]){
    m.block(side*3.83,1.9,-1,.32,3.8,6,'#3a3336','walnut');
    for(let i=0;i<8;i++)m.block(side*(2.89+i*.10),1.85,-2.4,.096,3.7,.17,'#594b4d','felt',.035);
  }
  windowFrame(m,-2.65,7.7,3.82,{sill:.16,step:2.55});
  city(m,33,30,7,['#6c6270','#927e73','#646971']);
  ridges(m,32,1.6,9,'#74677a');
  m.block(-.98,.43,-.62,1.52,.075,.85,'#765b4c','walnut',.028);
  cup(m,-.94,.47,-.62,.06,porcelain);
  m.block(1.62,.40,-1,.76,.19,.79,'#51423e','leather',.069);
  m.block(1.62,.73,-.68,.76,.68,.16,'#493b38','leather',.061);
}
function trophyDesk(m,s){
  counter(m);
  windowFrame(m,-1.34,3.3,2.68,{sill:.69,step:1.1});
  city(m,5,24,6,['#436270','#607981']);
  m.block(0,.674,.03,.32,.035,.26,'#526f62','stone',.014);
  trophy(m,'taipei',0,.692,.03);
  inscription(m,s,'ASIAN MAIN EVENT',0,.689,.164,.28,.016,ivory,{ink:true});
  lamp(m,-.53,.66,-.12,.52,.14);
}

function manhattanWindow(m,s) {
  windowFrame(m,-1.06,4.25,3.12,{wood:true,sill:.72,step:1.38});
  city(m,31,19,10,['#374c60','#544c54','#676165']);
  bench(m,0,.78,-.63,3.6,.63,walnut);
  if(s.books){
    for(let j=0;j<3;j++){
      m.block(.84,1.12+.36*j,-.79,1.05,.035,.23,walnut,'walnut',.004);
      for(let i=0;i<13;i++){const h=.19+.108*hash(i+j);
        m.block(.41+i*.069,1.14+.36*j+h/2,-.78,.058,h,.13,['#473a38','#6c6856','#424e5c'][i%3],'felt',.003);}
    }
  } else {
    m.lathe(-.41,.78,-.5,[[.094,0],[.094,.016],[.024,.032],[.016,.36]],brass,'metal');
    m.block(-.41,1.16,-.49,.32,.13,.17,'#526b53','metal',.048);
    m.block(-.41,1.098,-.49,.27,.009,.13,'#f5be74','lamp',.004);
  }
}
function summerDinner(m,s) {
  m.block(0,1.54,-1.96,4.8,3.08,.18,'#b39476','plaster');
  windowFrame(m,-1.79,2.27,2.53,{wood:true,sill:.81,step:.82});
  m.block(0,1.67,-1.87,2.21,1.47,.02,'#182f42','metal');
  for(let i=0;i<13;i++)m.block(-.94+.16*i,1.43+.13*hash(i),-1.845,.045,.052,.01,i%3?'#8c9692':'#ddb077','lamp');
  rod(m,[.46,2.61,-.67],[.46,2.20,-.67],.009,bronze);
  m.lathe(.46,2.02,-.67,[[.21,0],[.20,.039],[.06,.16],[.026,.18]],'#c99558','metal',1,30);
  m.lathe(.46,2.017,-.67,[[0,0],[.19,0]],'#fcda99','lamp',1,30);
  counter(m);
  dish(m,0,.655,.18,.30);
  for(let i=0;i<12;i++){
    const a=tau*i/12, x=.19*Math.cos(a), z=.18+.129*Math.sin(a);
    m.placed(x,.683,z,-a,()=>{
      m.contour([[0,0,0,.044,.023],[0,.013,0,.045,.025],[0,.030,-.002,.035,.017],[0,.043,-.003,.015,.003]],'#eadfc6','travertine',16,true);
      for(let j=-2;j<3;j++) rod(m,[j*.009,.022,.018],[j*.006,.040,-.002],.0018,'#cbbc9f','travertine',5);
    });
  }
  steam(m,-.026,.719,.16);steam(m,.10,.717,.12);
}

function vegasNeon(m,s){
  city(m,41,40,17,['#55535b','#675654','#414953']);
  m.block(0,-.04,-21,70,.08,70,'#292e39','street');
  for (const side of [-1,1]) {
    m.block(side*3.7,0,-25,.07,.03,66,'#af8756','metal');
    for(let i=0;i<8;i++){
      const x=side*(5.8+1.1*hash(i+13)), z=-7-i*4.2, h=3+7*hash(i+4);
      m.block(x,h/2,z,3.7,h,3.7,'#655451','facade',.15);
      m.block(x,h+.04,z,3.72,.07,3.72,i%3?'#e8ac69':'#a94c4a','lamp',.024);
      for(let j=1;j<h;j+=.92) m.block(x-side*1.86,j,z,.027,.045,3.42,'#c7965d','lamp');
    }
    m.block(side*1.67,13.9,.13,.078,3.9,.11,bronze,'metal');
  }
  m.block(0,12.1,.03,4.2,.12,.48,walnut,'walnut');
  for(let i=0;i<40;i++){
    const z=-5-i*.62;
    for(const side of [-1,1]){
      const x=side*(.55+i*.029);
      m.block(x,.065,z,.045,.044,.21,side<0?'#ecb878':'#c95345','lamp');
    }
  }
}

const sodiumNight=['#0d1b2a','#1b3a4b','#e88b28','#f4a940'];
const desertFirstLight=['#263c55','#c18a73','#d96538','#f4a940'];

function narrative(build,eye,aim,end,target,labels,opts={}) {
  return shot(build,opts.palette || sodiumNight,eye,aim,end,target,
    { labels, shaft:.14, haze:.022, key:[-2,3,1], hiRes:true, modeled:true, ...opts });
}
function finalTableShot(withChip){
  const build=withChip ? (m,s)=>{mothership(m,s);ghostChip(m,s,.24,.825,-.24);} : mothership;
  return narrative(build,[.19,1.63,5.88],[0,1.7,-1.1],[.78,1.43,1.31],[.05,.91,-.77],
    ['FINAL NINE','$10,000,000','DUNES · 1998 · $500'],{key:[-1.1,3.29,-.46],keyAim:[0,.78,-.9],shaft:.37,focal:1.6});
}
const finalTables=[finalTableShot(false),finalTableShot(true)];
const painters = {
  cg_1_3_baker_thermometer: narrative(baker,[-6,2.4,58],[0,19,-6],[-2,4.4,15],[0,8.2,-6],['088°F'],
    {palette:desertFirstLight,key:[-12,26,4],haze:.006,day:.37,focal:2.1,focalEnd:2.3}),
  cg_2_1_drained_pool_motel: narrative(drainedPool,[.63,1.71,2.3],[-.28,.15,-3.7],[.15,1.29,1.31],[-.21,.65,-.12],['GIDEON BIBLE','204'],
    {key:[-2.5,3,-3],day:.45}),
  cg_2_1_spring_mtn_ramen: narrative(ramen,[.37,1.26,1.30],[-.14,.84,-.10],[.31,.93,.57],[.035,.726,.10],['02:35'],
    {key:[-.52,1.68,.1],animate:steaming}),
  cg_2_1_bellagio_garage_5f: narrative(garageRoof,[-3.5,1.67,5.32],[-.72,1.25,-5],[-1.21,1.51,2.50],[-2,1.43,-2.52],['5F','BELLAGIO'],
    {palette:desertFirstLight,key:[-5,5,-6],day:.38}),
  cg_2_2_mojave_exit1_diner: narrative(diner,[.52,1.34,1.99],[-.14,.89,-.37],[.19,1.09,.89],[-.03,.694,.11],['EXIT 1','04:00'],
    {key:[-.58,1.55,.40]}),
  cg_2_2_wynn_lounge_and_valet: narrative(valet,[-3.12,1.62,7.38],[.1,2.8,-2],[.52,.94,3.03],[.34,.628,1.44],['CALIFORNIA','BD94K21','TEMPORARY'],
    {key:[-2,4.9,1.94],focalEnd:2.75,day:.20}),
  cg_2_3_barstow_harvey_locker19: narrative(harvey,[-5,2.22,8.35],[0,2.38,-4],[-.12,1.35,1.60],[.31,1.15,-.24],['19','DUNES · 1998 · $500'],
    {palette:desertFirstLight,key:[-5,4,1.2],day:.42}),
  cg_3_2_bulletproof_gas_window: narrative(gasWindow,[-.28,1.71,1.99],[.20,1.39,-.31],[.22,1.42,.81],[.14,1.09,-.01],['$10','DECLINED','02:08 AM'],
    {key:[-.79,2.56,.25],glassZ:-.49,rain:.96,downpour:1,shaft:.23,haze:.032}),
  cg_4_1_cracked_laptop_grind: narrative(grind,[.24,1.06,.93],[-.05,.80,-.03],[.07,.95,.57],[-.087,.79,-.01],['688','4.80s'],
    {key:[-.62,1.4,-.4],crestLight:true,glassZ:-1.43,rain:.28}),
  cg_5_4_horseshoe_backstreet_mist: narrative(backstreet,[-.68,1.49,3.65],[.04,1.85,-7.2],[.38,.65,2.10],[.29,.42,-3.4],['JUSTINIAN','05:12 AM'],
    {key:[-.97,4.49,-3.4],keyAim:[.55,0,-5],haze:.057,shaft:.76,animate:steaming}),
  cg_5_4_mothership_arena(...args){
    const meta=args[6],career=meta?.career ?? globalThis.window?.__riverLab?.controller?.career;
    const flags=meta?.flags ?? career?.flags;
    const acquired=flags?.itemGhostChip || flags?.ITEM_MOJAVE_GHOST_CHIP || career?.ITEM_MOJAVE_GHOST_CHIP || career?.axes?.ITEM_MOJAVE_GHOST_CHIP || meta?.ITEM_MOJAVE_GHOST_CHIP;
    return finalTables[acquired?1:0](...args);
  },
  cg_5_4_mojave_white_civic_dawn: narrative(civic,[-.42,1.39,1.38],[-.12,1,-6],[.22,1.32,1.54],[-.08,.90,-1.35],['I-15 NORTH'],
    {palette:desertFirstLight,key:[-4,2.7,-9],day:.58,focal:1.48,focalEnd:1.5,animate:driveCivic}),
  cg_5_4_penthouse_solitude: narrative(suite,[1.15,1.59,2.94],[-.45,1.44,-3],[-.1,1.55,1.14],[-.81,1.49,-5],[],
    {palette:desertFirstLight,key:[-4.1,2.1,-4],shaft:.30,day:.30}),
  cg_1_2_fedex_strip: plate(chapterTwoStems[0],fedexStripOverlay),
  cg_1_2_savoy_noon: plate(chapterTwoStems[1],savoyNoonOverlay),
  cg_1_2_citadel_drive: plate(chapterTwoStems[2],citadelDriveOverlay),
  cg_1_2_commerce_floor: plate(chapterTwoStems[3],commerceFloorOverlay),
  cg_1_2_commerce_rooftop: plate(chapterTwoStems[4],commerceRooftopOverlay),
  cg_1_2_montage_cage: plate('2_montage_cage_cashout',montageCageOverlay),
  cg_1_2_montage_yellow_pot: plate('2_montage_yellow_pot',montageYellowPotOverlay),
  cg_1_2_montage_graveyard_racks: plate('2_montage_graveyard_racks',montageGraveyardRacksOverlay),
  cg_1_1_parking_rain: plate('bay_campus_rain_windshield', rainGlass),
  cg_1_1_turnstile_red: plate('turnstile_red_lobby', turnstileOverlay),
  cg_1_1_campus_rearview: plate('campus_rearview_rain', rearviewOverlay),
  cg_1_1_sunnyvale_adu_night: sunnyvaleNight,
  cg_1_1_landlord_door: plate('sunnyvale_porch_knock', porchLight),
  cg_1_1_tejon_la_basin: plate('tejon_la_basin_skyline', passLight),
  cg_1_1_danny_sofa_welcome: alhambraDay,
  cg_1_1_alhambra_dingbat_night: garageStreet,
  cg_1_1_danny_sofa_doorway: garageStreet,
  cg_1_1_zhou_garage_table: garageTable,
  cg_lab_layoff: shot(
    layoff,
    night,
    [-0.24, 1.57, 3.59],
    [-0.25, 1.31, -1.12],
    [-0.35, 1.3, 2.16],
    [-0.59, 1.06, -0.21],
    {
      labels: ['ACCESS REVOKED', 'RESEARCH'],
      key: [-1.9, 2.9, 1.34],
      fill: [1.49, 1.1, -1.58],
      colors: {
        zenith: linear(night[0]),
        horizon: linear(night[1]),
        accent: linear('#c25850'),
        keyColor: linear('#d6c9b6'),
      },
      glassZ: -3.4,
      rain: 0.77,
      downpour: 0.55,
    }
  ),
  cg_sgv_bedroom_desk: shot(
    bedroom,
    night,
    [0.76, 1.62, 1.98],
    [-0.18, 1.13, -0.65],
    [0.49, 1.37, 1.18],
    [-0.28, 1.04, -0.55],
    {
      colors: {
        zenith: linear('#0f192a'),
        horizon: linear('#455464'),
        accent: linear('#81a3b2'),
        keyColor: linear('#e6b779'),
      },
      key: [-1.23, 1.39, -0.64],
      fill: [0.71, 1.35, -0.3],
      rain: 0.94,
      glassZ: -2.31,
      animate(t) {
        buzzPhone(t);
        move(2, { offset: [0, 0.83 * (1 - ((t % 1.47) / 1.47) ** 2), 0] });
        return transforms;
      },
    }
  ),
  cg_danny_doorway: shot(
    doorway,
    warm,
    [0.35, 1.6, 2.03],
    [-0.4, 1.18, -0.47],
    [0.14, 1.33, 1.26],
    [-0.3, 0.904, 0.26],
    {
      labels: ['随身手记'],
      key: [-0.47, 2.16, -2.94],
      fill: [-0.62, 1.5, 0.64],
      animate(t) {
        // The release starts at Danny's fingertips. Leave the chip on the page-side mark.
        const flight = Math.min(1, Math.max(0, (t - 0.52) / 0.82));
        const remaining = 1 - flight;
        const bounce = Math.min(1, Math.max(0, (t - 1.34) / 0.22));
        move(1, {
          pivot: [-0.58, 0.835, 0.5],
          offset: [
            0.29 * remaining,
            0.521 * remaining + 1.92 * flight * remaining + 0.057 * Math.sin(Math.PI * bounce),
            -2.54 * remaining,
          ],
          pitch: 0.36 * remaining + tau * flight + 0.36 * Math.sin(Math.PI * bounce),
        });
        move(3, { pivot: [-0.78, 0.95, 0.22], roll: 0.08 * Math.sin(t * 2.6) * Math.exp(-t * 0.8) });
        return transforms;
      },
    }
  ),
  cg_valley_accord_drive: shot(
    (m, s) => road(m, s, false),
    night,
    [0.34, 1.38, 1.35],
    [0.06, 1.23, -5.1],
    [0.27, 1.41, 1.13],
    [-0.35, 1.25, -7.5],
    {
      labels: ['TACOS', '烧腊', '麵', 'VALLEY'],
      colors: {
        zenith: linear('#111b26'),
        horizon: linear('#485769'),
        accent: linear('#746e63'),
        keyColor: linear('#ad9376'),
      },
      key: [-2.5, 3.65, -3.8],
      fill: [0.5, 1.6, 1.3],
      glassZ: -0.5,
      rain: 0.93,
      wiper: 1,
      animate: driving(true),
      focal: 1.43,
      focalEnd: 1.52,
    }
  ),
  cg_sgv_club_cage: shot(cage, warm, [1.28, 1.64, 3.2], [-1.1, 1.45, -0.68], [0.43, 1.5, 2.19], [-1.12, 1.39, -0.21], {
    labels: ['CAGE', '3,000'],
    key: [-2.28, 2.49, 0.53],
    fill: [2.42, 2.22, -4.9],
    animate(t) {
      const reach = Math.min(1, Math.max(0, (t - 0.35) / 1.45));
      const endYaw = 1.35, yaw = endYaw * reach * reach * (3 - 2 * reach);
      // Keep the rear lip against the fingertips as the forearm sweeps through the opening.
      move(1, { offset: [0.394 * (Math.cos(endYaw) - Math.cos(yaw)), 0, 0.394 * (Math.sin(yaw) - Math.sin(endYaw))] });
      move(2, { pivot: [-1.34, 1.054, -0.4], yaw });
      return transforms;
    },
  }),
  cg_act2_online_monitors: shot(
    monitors,
    blue,
    [0.45, 1.42, 1.64],
    [-0.08, 1.1, -0.56],
    [0.19, 1.32, 0.91],
    [-0.01, 1.15, -0.51],
    {
      labels: ['03:12'],
      colors: {
        zenith: linear('#101728'),
        horizon: linear('#303948'),
        accent: linear('#729e9a'),
        keyColor: linear('#76929b'),
      },
      key: [-0.73, 1.55, -0.35],
      fill: [0.51, 1.34, -0.41],
      rain: 0.85,
      glassZ: -2.71,
      animate(t) {
        move(1, { pivot: [0.67, 0.76, 0.27], yaw: 0.045 * Math.sin(t * 0.77) });
        return transforms;
      },
    }
  ),
  cg_act3_mojave_dawn: shot(
    (m, s) => road(m, s, true),
    dawn,
    [0.19, 1.37, 1.47],
    [0, 1.48, -10],
    [0.23, 1.43, 1.1],
    [0.34, 1.7, -12],
    {
      day: 0.89,
      key: [-5.2, 6.4, -8],
      haze: 0.011,
      searchlight: [2.5, 3.42, -23],
      animate: driving(false),
      focal: 1.54,
      focalEnd: 1.72,
    }
  ),
  cg_act4_mulholland_gate: shot(
    mulholland,
    gold,
    [0.39, 1.52, 4.55],
    [0.25, 1.5, -4.32],
    [0.07, 1.64, 1.09],
    [0.23, 1.54, -5.4],
    {
      key: [-0.5, 3.15, -4.97],
      fill: [1.12, 2.05, 1.1],
      rain: 0.52,
      glassZ: -3.92,
      animate(t, p) {
        for (const side of [-1, 1])
          move(side < 0 ? 1 : 2, { pivot: [side * 2.48, 0, -0.55], yaw: -side * (0.16 + 1.28 * p) });
        return transforms;
      },
    }
  ),
  cg_act4_beverly_rain_crash: shot(
    parking,
    ['#252736', '#696878', '#ff7650', '#ffbd71'],
    [1.83, 1.14, 5.1],
    [-0.19, 1.61, -3.55],
    [1.17, 0.98, 3.8],
    [0.07, 1.3, -4.8],
    {
      key: [-0.92, 4.45, -2.2],
      shaft: 0.15,
      day: 0.065,
      haze: 0.055,
      downpour: 1,
      animate(t, p) {
        move(1, { offset: [p * 5.8, 0, -p * 4.2], yaw: -0.23 * p });
        move(2, { pivot: [-0.711, 1.407, 0.247], pitch: 0.48 + 0.04 * Math.sin(t * 1.47) });
        return transforms;
      },
      flicker: true,
    }
  ),
  cg_act5_motel_204: shot(
    motel,
    ['#242038', '#635471', '#758de4', '#ff947d'],
    [1.33, 1.5, 2.31],
    [-0.32, 1.35, -1.02],
    [0.82, 1.27, 1.49],
    [-0.16, 1.19, -0.94],
    {
      labels: ['VACANCY', '1:48', '204'],
      key: [0.64, 2.13, -4.46],
      fill: [0.78, 1.89, -1.45],
      day: 0.055,
      flicker: true,
      animate: buzzPhone,
    }
  ),
  cg_act6_taipei_rain_alley: shot(
    taipei,
    ['#253447', '#647976', '#8eafa3', '#ffc38c'],
    [0.28, 1.57, 3.16],
    [-0.3, 1.56, -2.27],
    [0.46, 1.53, 1.04],
    [-0.32, 1.55, -1.65],
    {
      labels: ['茶行', '麵店'],
      key: [-1.8, 2.47, -0.67],
      fill: [0.83, 1.71, 0.12],
      downpour: 0.85,
      animate(t) {
        move(1, { pivot: [-0.08, 0.65, -1.48], roll: 0.032 * Math.sin(t * 1.31) + 0.015 * Math.cos(t * 2.6) });
        return transforms;
      },
    }
  ),
  cg_act7_barcelona_port: shot(
    barcelona,
    sea,
    [-0.55, 2.68, 2.91],
    [-0.15, 2.42, -7.1],
    [-0.13, 2.73, 1.7],
    [0.59, 2.28, -8.4],
    { key: [-2.5, 5.2, -0.62], day: 1.18, haze: 0.012, shaft: 0.033 }
  ),
  cg_act8_jeju_basalt: shot(
    jeju,
    ['#63727e', '#b2c1be', '#91a59e', '#d9cab2'],
    [-0.74, 2.36, 2.61],
    [-1.14, 1.34, -7.9],
    [1.68, 2.2, 2.09],
    [3.09, 2.44, -0.84],
    {
      labels: ['B1 VIP'],
      key: [2.95, 3.72, 0.55],
      day: 0.54,
      haze: 0.052,
      rain: 0.9,
      glassZ: -1.46,
      focal: 1.67,
      focalEnd: 1.84,
    }
  ),
  cg_act8_macau_typhoon: shot(
    macau,
    ['#22283d', '#747986', '#70b3a4', '#eac194'],
    [-0.84, 8.28, 1.07],
    [-0.09, 8.06, -8.5],
    [-0.47, 8.03, 0.61],
    [0.01, 7.78, -2.72],
    {
      key: [-1.81, 8.89, 0.3],
      keyAim: [-0.62, 7.5, -0.84],
      fill: [1.25, 8.27, -0.24],
      storm: 1,
      glassZ: -1.12,
      rain: 1,
      haze: 0.01,
    }
  ),
  cg_act9_main_tunnel: shot(
    tunnel,
    ['#19171d', '#604e45', '#c4a576', '#fff0c5'],
    [0.19, 1.6, 2.62],
    [0, 1.65, -13],
    [0.015, 1.56, -8.33],
    [0, 1.51, -13.5],
    {
      labels: ['FEATURE TABLE 1'],
      key: [0.01, 3.71, -12.39],
      keyAim: [0, 0.82, -12.43],
      fill: [-0.78, 2.2, -7.8],
      shaft: 0.71,
      day: 0.045,
      haze: 0.012,
      focal: 1.72,
      focalEnd: 1.85,
    }
  ),
};

function fixedRoom(build,eye,aim,labels=[],opts={}){
  return narrative(build,eye,aim,eye,aim,labels,opts);
}
const balconyView=(palette,day)=>fixedRoom(balcony,[.12,4.13,1.70],[.05,3.78,-5],[],{palette,day,key:[-3,5,-3]});
const nightBalcony=balconyView(sodiumNight,.15);
const sunsetBalcony=balconyView(desertFirstLight,.46);
const commerceTable=fixedRoom((m)=>{feltTable(m,0,-1.2,1.08,'#38594e',8);city(m,22,17,5,['#514850']);},[1.04,1.78,2.18],[0,.81,-1.1]);
const plateFallbacks={
  sunnyvale_balcony_dusk:sunsetBalcony, sunnyvale_balcony_night:nightBalcony,
  alhambra_balcony_day:balconyView(sea,.91), alhambra_balcony_sunset:sunsetBalcony, alhambra_balcony_night_skyline:nightBalcony,
  valley_blvd_garage_exterior:fixedRoom(dingbat,[-3.96,1.61,6.88],[0,2.68,-4.11],[],{day:.20,key:[-1,2.32,-3]}),
  bay_campus_rain_windshield:fixedRoom((m,s)=>{layoff(m,s);cockpit(m,true);},[-.42,1.35,.92],[0,1.54,-6.4],
    ['ACCESS REVOKED','RESEARCH'],{rain:1,downpour:.8,glassZ:-.42,animate:driving(true)}),
  campus_rearview_rain:painters.cg_valley_accord_drive, turnstile_red_lobby:painters.cg_lab_layoff,
  sunnyvale_porch_knock:painters.cg_danny_doorway, tejon_la_basin_skyline:sunsetBalcony,
  i5_central_valley_road:painters.cg_act3_mojave_dawn,
  [chapterTwoStems[0]]:fixedRoom(storefront,[-2.04,1.58,5.24],[0,1.51,-2.72],['FedEx'],{palette:desertFirstLight,day:.59}),
  [chapterTwoStems[1]]:fixedRoom(storefront,[1.42,1.55,4.68],[0,1.61,-2.67],['SAVOY KITCHEN'],{palette:sea,day:.91}),
  [chapterTwoStems[2]]:narrative(citadel,[-12.9,1.67,9],[0,2.84,-6.19],[-7.91,1.58,7.16],[.2,2.73,-6.02],['EXIT 130'],
    {palette:desertFirstLight,key:[-13,5.2,1],shaft:.27,day:.41}),
  [chapterTwoStems[3]]:commerceTable, [chapterTwoStems[4]]:nightBalcony,
  [chapterTwoStems[5]]:painters.cg_sgv_club_cage, [chapterTwoStems[6]]:commerceTable, [chapterTwoStems[7]]:painters.cg_sgv_club_cage,
};
const chapterRooms = {
  ch1_2_fedex_strip: painters.cg_1_2_fedex_strip,
  ch1_2_savoy_noon: painters.cg_1_2_savoy_noon,
  ch1_2_citadel_drive: painters.cg_1_2_citadel_drive,
  ch1_2_commerce_floor: painters.cg_1_2_commerce_floor,
  ch1_2_commerce_rooftop: painters.cg_1_2_commerce_rooftop,
  ch1_2_montage_cage: painters.cg_1_2_montage_cage,
  ch1_2_montage_yellow_pot: painters.cg_1_2_montage_yellow_pot,
  ch1_2_montage_graveyard_racks: painters.cg_1_2_montage_graveyard_racks,
  ch1_car_rain_lot: painters.cg_1_1_parking_rain,
  ch1_sunnyvale_dusk_skyline: sunnyvaleDusk, ch1_sunnyvale_night_skyline: sunnyvaleNight,
  ch1_i5_central_valley: plate('i5_central_valley_road', centralValleyOverlay),
  ch1_alhambra_day_skyline: alhambraDay,
  ch1_alhambra_sunset_skyline: alhambraSunset, ch1_alhambra_night_skyline: alhambraNight,
};
const gradedChapterRooms=Object.fromEntries(Object.entries(chapterRooms).map(([id,paint])=>[id,filmPainter(paint)]));
const gradedGarage=filmPainter(garageTable);

// Portrait lenses are framed independently from the wider narrative tracking shots.
const callRooms = {
  zoey_ny_rain_window: narrative(manhattanWindow,[.04,1.51,1.25],[0,1.38,-.80],[.04,1.51,1.25],[0,1.38,-.80],[],
    {key:[-.41,1.18,-.49],glassZ:-1.07,rain:1,downpour:.33,shaft:.16}),
  zoey_atlantic_night: narrative((m,s)=>manhattanWindow(m,s),[-.17,1.51,1.46],[.36,1.45,-.79],[-.17,1.51,1.46],[.36,1.45,-.79],[],
    {books:true,palette:desertFirstLight,key:[-1.1,2.1,-1.28],day:.42,shaft:.31}),
  mom_dad_mojave_carplay: narrative(summerDinner,[0,1.19,1.43],[0,1.04,-.35],[0,1.19,1.43],[0,1.04,-.35],[],
    {key:[.46,2.00,-.67],keyAim:[0,.68,.2],animate:steaming,focal:1.45}),
  vegas_suite_neon: narrative(vegasNeon,[.02,13.78,.73],[.12,4.5,-19],[.02,13.78,.73],[.12,4.5,-19],[],
    {key:[-3.8,10,-11],day:.14,haze:.009,focal:1.41}),
  taipei_trophy_desk: narrative(trophyDesk,[.17,1.06,.79],[0,.868,.03],[.17,1.06,.79],[0,.868,.03],['ASIAN MAIN EVENT'],
    {key:[-.32,1.41,.14],focal:1.60}),
  barcelona_balcony: narrative(barcelona,[.14,2.61,-1.09],[-.6,1.62,-8],[.14,2.61,-1.09],[-.6,1.62,-8],[],
    {key:[-2.15,3.7,-3.8],haze:.015,focal:1.56}),
  mojave_civic_dawn: narrative(civic,[.20,1.31,1.48],[.01,.77,.12],[.20,1.31,1.48],[.01,.77,.12],['I-15 NORTH'],
    {palette:desertFirstLight,key:[-3,2.7,-6],day:.56,focal:1.32,animate:driveCivic}),
};
function deskMatrix(m,s){
  monitors(m,s);
  // Two panels, with a three-by-two bank of playable tables on each.
  for(const panel of [-.42,.34]){
    m.block(panel,1.228,-.647,.68,.38,.006,'#243342','monitor');
    for(let i=0;i<6;i++){
      const x=panel+(i%3-1)*.221,y=1.227+(Math.floor(i/3)-.5)*.172;
      m.block(x,y,-.640,.208,.152,.005,'#30444c','metal',.004);
      const outline=Array.from({length:22},(_,j)=>[x+.09*Math.cos(tau*j/22),y+.049*Math.sin(tau*j/22),-.636]);
      for(let j=0;j<outline.length;j++)m.face([[x,y,-.636],outline[j],outline[(j+1)%outline.length]],'#537869','felt',Array(3).fill([0,0,1]));
      for(let j=0;j<6;j++)m.block(x+.091*Math.cos(tau*j/6),y+.050*Math.sin(tau*j/6),-.633,.019,.008,.002,'#c3ad7c','lamp');
    }
  }
  inscription(m,s,'4.80s',.544,1.073,-.628,.121,.033,ivory);
}
function chickenTray(m){
  m.block(.078,.699,-.64,.30,.030,.211,'#b7b5ab','metal',.012,-.09);
  for(let i=0;i<20;i++){
    const a=tau*i/20;
    m.block(.078+.14*Math.cos(a),.722,-.64+.095*Math.sin(a),.045,.023,.018,'#bbb9af','metal',.007,-a);
  }
  m.contour([[.067,.713,-.638,.085,.045],[.067,.74,-.638,.077,.039],[.056,.766,-.638,.059,.027],[.05,.773,-.636,.029,.016]],'#826047','leather',11);
  for(let i=0;i<6;i++)rod(m,[.016+i*.014,.755,-.646],[.026+i*.014,.733,-.681],.0039,'#d4bb96','travertine',6);
  rod(m,[.13,.741,-.63],[.184,.731,-.69],.008,'#c2a57e','travertine',8);
  m.lathe(.21,.684,-.52,[[.055,0],[0,.0006]],'#ae894c','metal',1.4,17);
}
function stormBridge(m,s){
  macau(m,s);
  m.block(0,3.02,-21,67,.35,2.04,'#555f63','street');
  for(let i=-5;i<=5;i++)m.block(i*5,1.53,-21,.52,3.06,1.46,'#647078','stone',.06);
  for(const x of [-7,7]){
    for(const dz of [-.75,.75]){
      rod(m,[x,3.12,-21+dz],[x,7.62,-21+dz],.096,'#91918a','metal');
      for(let i=1;i<=5;i++)for(const side of [-1,1])
        rod(m,[x,7.55-i*.35,-21+dz],[x+side*i*.87,3.22,-21+dz],.030,'#989e99','metal',6);
    }
  }
}
function cabinWindow(m,s){
  const edge=(a,outer,z)=>[(outer ? .90 : .54)*Math.cos(a),1.57+(outer ? 1.1 : .75)*Math.sin(a),z];
  for(let i=0;i<48;i++){
    const a=i*tau/48,b=(i+1)*tau/48;
    m.face([edge(a,true,-.09),edge(b,true,-.09),edge(b,false,-.14),edge(a,false,-.14)],'#9c9991','leather');
    m.face([edge(a,false,-.14),edge(b,false,-.14),edge(b,false,-.21),edge(a,false,-.21)],'#7c7e7d','metal');
  }
  for(let i=0;i<47;i++){
    const x=(hash(i+41)-.5)*60,z=-8-hash(i)*31,y=-1.3-hash(i+12)*3,r=1.2+3*hash(i+18);
    m.contour([[x,y,z,r,r*.65],[x+.4,y+.58,z,r*.78,r*.49],[x+.6,y+.89,z,r*.26,r*.19]],'#697e8c','linen',9,true);
  }
}
const rearRooms={
  car_rain:plateFallbacks.bay_campus_rain_windshield,
  alhambra_sofa:plateFallbacks.alhambra_balcony_day,
  sgv_desk:fixedRoom(deskMatrix,[-.02,1.31,.72],[-.03,1.22,-.66],['03:12','4.80s'],{key:[-.48,1.24,-.59],focal:1.43}),
  motel_dark:fixedRoom(motel,[.26,1.15,.07],[.021,.74,-.64],['VACANCY','1:48','204'],{key:[.54,1.54,-1.24],rain:.83,glassZ:-1.64}),
  macau_suite:fixedRoom(stormBridge,[-.29,8.16,-.34],[.1,4.17,-21],[],{rain:.97,storm:1,glassZ:-1.12,shaft:.29}),
  hero_plane:fixedRoom(cabinWindow,[0,1.57,.59],[0,1.54,-.94],[],{palette:desertFirstLight,day:.64,haze:.019,shaft:.23}),
};
const selfieRooms={
  vegas_suite_neon:fixedRoom(vegasNeon,[.1,13.55,2.26],[.15,13.52,-8],[],{day:.13,key:[3.45,13.9,-2]}),
  taipei_trophy_desk:fixedRoom(trophyDesk,[-.51,1.45,1.22],[-.12,1.37,-1.28],['ASIAN MAIN EVENT'],{key:[-.53,1.18,-.12]}),
  barcelona_balcony:fixedRoom(barcelona,[-.41,2.65,.68],[.24,2.47,-12],[],{day:.12,key:[3,3.7,-9]}),
  mojave_civic_dawn:fixedRoom(civic,[-.05,1.36,1.37],[.03,1.32,-12],['I-15 NORTH'],{palette:desertFirstLight,day:.55,animate:driveCivic}),
};
export function getCallRoom(key,rear=false){
  if (rear && Object.hasOwn(rearRooms,key)) return rearRooms[key];
  if (!rear && Object.hasOwn(selfieRooms,key)) return selfieRooms[key];
  return Object.hasOwn(callRooms,key)?callRooms[key]:undefined;
}
// Earlier & 5-Act campaigns can reference these locations by alias.
const allShots = {
  ...painters,
  cg_act3_i15_vegas_dawn: painters.cg_act3_mojave_dawn,
  cg_vegas_i15_dawn: painters.cg_act3_mojave_dawn,
  cg_act4_parking_rain: painters.cg_act4_beverly_rain_crash,
  cg_beverly_gate_fog: painters.cg_act4_mulholland_gate,
  cg_beverly_vault_cold: painters.cg_act4_beverly_rain_crash,
  cg_act5_motel_neon: painters.cg_act5_motel_204,
  cg_motel_rain_neon: painters.cg_act5_motel_204,
  cg_taipei_rain_neon: painters.cg_act6_taipei_rain_alley,
  cg_act6_barcelona_coast: painters.cg_act7_barcelona_port,
  cg_barcelona_port_morning: painters.cg_act7_barcelona_port,
  cg_macau_typhoon_glass: painters.cg_act8_macau_typhoon,
  cg_act7_jeju_coast: painters.cg_act8_jeju_basalt,
  cg_jeju_basalt_dawn: painters.cg_act8_jeju_basalt,
  cg_kpc_obsidian_tunnel: painters.cg_act9_main_tunnel,
};
// Old saves use broad painter names. Use the director's shot ID where it identifies the location.
const legacyCameraMarks={
  act_2_1_intro_shot_1:'cg_1_3_baker_thermometer',
  c_3_2_crash_2:'cg_act5_motel_204',
  c_4_1_in_1:'cg_4_1_cracked_laptop_grind',
  stage_5_4_intro_shot_1:'cg_5_4_mothership_arena',
};
export const CUTSCENE_CG_PAINTERS = Object.freeze(Object.fromEntries(
  Object.entries(allShots).map(([id,paint])=>[id,filmPainter((ctx,w,h,t,progress,pointer,meta)=>{
    const marked=meta?.painter===id && legacyCameraMarks[meta.id];
    return (marked && painters[marked] || paint)(ctx,w,h,t,progress,pointer,meta);
  })])
));

export function getCutscenePainter(key) {
  return Object.hasOwn(CUTSCENE_CG_PAINTERS, key) ? CUTSCENE_CG_PAINTERS[key] : undefined;
}
