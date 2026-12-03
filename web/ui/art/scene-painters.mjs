import { paintZhouGarageRoom, paintChapterRoom, getCutscenePainter, addVenueObjects, filmPainter, splitLighting } from './cutscene-cg.mjs';
import { renderSceneMesh } from './webgl-scene-engine.mjs';

const STAGE_SCENE_MAP = {
  "1-1": "sgv_rainy_cardroom",
  "1-2": "commerce_grand_hall",
  "1-3": "online_bounty_desk",
  "2-1": "wspt_main_hall",
  "2-2": "aria_baller_studio",
  "2-3": "wspt_amazon_6max",
  "3-1": "beverly_mansion_warm",
  "3-2": "beverly_underground_cold",
  "4-1": "online_dawn_grind",
  "4-2": "taipei_grand_hyatt",
  "4-3": "barcelona_main_tv_stage",
  "4-4": "macau_titan_masters",
  "5-1": "jeju_main_broadcast",
  "5-2": "macau_headsup_arena",
  "5-3": "wspt_deep_hall",
  "5-4": "wsop_mothership_final",
};
// Director scripts, career STAGES, and the art catalogue can name the same physical location differently.
const directorLocations = {
  sgv_rain_room_to_club: "sgv_rainy_cardroom",
  sgv_alley_rain: "sgv_rainy_cardroom",
  sgv_night_hall: "sgv_night_upstairs",
  sgv_upstairs_hall: "sgv_night_upstairs",
  sgv_main_hall: "sgv_weekend_main",
  sgv_shared_desk_rain: "online_shared_room",
  sgv_shared_room_night: "online_shared_room",
  sgv_shared_desk_pko: "online_bounty_desk",
  sgv_dual_monitor_desk: "online_bounty_desk",
  sgv_shared_desk_dawn: "online_dawn_grind",
  sgv_dawn_window: "online_dawn_grind",
  wspt_concourse_day: "wspt_main_hall",
  wspt_baller_studio: "aria_baller_studio",
  beverly_hill_mansion: "beverly_mansion_warm",
  beverly_mansion_amber: "beverly_mansion_warm",
  beverly_basement_vault: "beverly_underground_cold",
  beverly_basement_cold: "beverly_underground_cold",
  phoenix_talking_stick: "phoenix_desert_resort",
  phoenix_desert_hall: "phoenix_desert_resort",
  bay101_tech_room: "bay101_silicon_hall",
  gardena_local_club: "gardena_community_room",
  bicycle_arch_hall: "bicycle_club_hall",
  reno_snow_hall: "reno_winter_lodge",
  wynn_tour_ballroom: "wynn_tour_salon",
  wynn_velvet_hall: "wynn_tour_salon",
  taipei_xinyi_rain: "taipei_xinyi_hall",
  taipei_xinyi_6max: "taipei_xinyi_turbo",
  taipei_6max_clock: "taipei_6max_clock",
  taipei_songshan_deep: "taipei_songshan_hall",
  taipei_songshan_brick: "taipei_songshan_hall",
  taipei_hyatt_main: "taipei_grand_hyatt",
  barcelona_coast_hall: "barcelona_seaside_hall",
  monte_carlo_harbor_hr: "montecarlo_harbor_salon",
  monaco_harbor_high: "montecarlo_harbor_salon",
  barcelona_tv_stage: "barcelona_main_tv_stage",
  jeju_mist_landing: "jeju_landing_hall",
  jeju_b1_obsidian: "jeju_b1_obsidian_vip",
  jeju_main_tv_hall: "jeju_main_broadcast",
  macau_titan_salon: "macau_titan_masters",
  macau_titan_hu_ring: "macau_headsup_arena",
  macau_hu_arena: "macau_headsup_arena",
  macau_titan_penthouse: "macau_penthouse_blackgold",
  macau_penthouse_table1: "macau_penthouse_blackgold",
  macau_coloane_charity: "macau_charity_ballroom",
};

const brass = '#ae8e59',
  bronze = '#725d43',
  iron = '#37383a',
  oak = '#785239',
  ebony = '#362e29';
const chalk = '#aa9e89',
  cream = '#ffda9a',
  basalt = '#464749';
// prettier-ignore
export const TALL_GRASS_PALETTES = {
  bay_rain:   ['#0b1522', '#263849', '#d9483b', '#ffcf96', '#24473a', '#3a424a'],
  i5_highway: ['#1d354d', '#c98850', '#e89b48', '#ffe6b3', '#2e5944', '#7a634b'],
  la:         ['#121f30', '#6e3b49', '#e07a45', '#ffdca8', '#245940', '#584c44'],
  online:     ['#09111c', '#1e2f42', '#52a8b8', '#f0b878', '#263946', '#3e3a36'],
  vegas:      ['#18273c', '#b86843', '#e69d45', '#ffe4a8', '#234a3a', '#8c735b'],
  beverly:    ['#0e1621', '#3d3538', '#c87d4b', '#ffd59e', '#4f2c30', '#6b5b4e'],
  motel:      ['#0a121c', '#29222b', '#d94b38', '#ffb870', '#38463a', '#594a42'],
  taipei:     ['#10222e', '#3c525c', '#df5b43', '#ffdfa8', '#2e544d', '#5d584f'],
  europe:     ['#284b6e', '#d8a67e', '#e59a54', '#fff0cc', '#243c54', '#b8a289'],
  macau:      ['#0f1a2c', '#4b4754', '#c98a4b', '#ffd996', '#522933', '#6b5b4b'],
  jeju:       ['#182936', '#586c73', '#64a6b0', '#f5dca8', '#26444b', '#434648'],
};
function rng(seed) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}
const linear = (hex) => [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2);

// Gentle variations in height and curvature give the hills a continuous, lit surface.
function ridges(m, seed, high, cold) {
  const peaks = (x, z) =>
    0.48 +
    0.18 * Math.sin(x * 0.081 + seed + z * 0.057) +
    0.16 * Math.cos(x * 0.19 - z * 0.1 + seed) +
    0.1 * Math.sin(x * 0.32 + z * 0.22) +
    0.08 * Math.sin(x * 0.58 - z * 0.29);
  const height = (x, z) => -0.9 + high * peaks(x, z) * Math.min(1, Math.max(0, (-z - 32) / 18));
  function vertex(x, z) {
    const p = [x, height(x, z), z],
      dx = height(x + 0.3, z) - height(x - 0.3, z),
      dz = height(x, z + 0.3) - height(x, z - 0.3);
    const l = Math.hypot(dx, 0.6, dz);
    return [p, [-dx / l, 0.6 / l, -dz / l]];
  }
  for (let z = -100; z < -34; z += 6)
    for (let x = -114; x < 114; x += 3) {
      const quad = [
        [x, z],
        [x + 3, z],
        [x + 3, z + 6],
        [x, z + 6],
      ].map(([a, b]) => vertex(a, b));
      m.face(
        quad.map((p) => p[0]),
        cold ? '#abb3b8' : '#5c6264',
        'terrain',
        quad.map((p) => p[1])
      );
    }
}

function tower(m, x, z, w, h, d, tone) {
  m.block(x, h / 2, z, w, h, d, tone, 'facade');
  m.block(x, h + 0.055, z, w + 0.05, 0.13, d + 0.06, iron, 'metal');
  if (h > 5) {
    m.block(x + 0.09 * w, h + 0.34, z, w * 0.69, 0.49, d * 0.66, tone, 'facade');
    const spacing = h > 9 ? 1.9 : 1.45;
    for (let y = spacing; y < h - 0.2; y += spacing) m.block(x, y, z, w + 0.05, 0.042, d + 0.05, '#58575a', 'metal');
  }
}
function skyline(m, s) {
  const rand = rng(s.seed + 391),
    district = s.view;
  const sea = ['coast', 'harbor', 'island', 'cotai'].includes(district);
  m.block(
    0,
    -0.18,
    s.glassZ - 56,
    255,
    0.36,
    112,
    sea ? '#334a51' : s.rain ? '#3c3940' : '#5a5050',
    sea ? 'water' : s.rain ? 'street' : 'stone'
  );
  ridges(m, s.seed, { alpine: 25, desert: 13, hills: 16, island: 10, harbor: 14 }[district] ?? 7, district === 'alpine');
  const dense = ['cotai', 'taipei', 'strip', 'bay'].includes(district);
  const sparsity = sea && district !== 'cotai' ? 0.56 : 0.07;
  for (let row = 0; row < 2; row++) {
    let x = -90;
    while (x < 90) {
      const w = 1.8 + rand() * 4.2,
        z = -19 - row * 17 - rand() * 6;
      const h = (2.0 + Math.pow(rand(), 2.2) * (dense ? 21 : 5.3)) * (row ? 0.82 : 0.62);
      if (rand() > sparsity && !(sea && Math.abs(x) < (district === 'cotai' ? 7 : 16) && row === 0)) {
        tower(m, x, z, w, h, 2 + rand() * 3, ['#44414a', '#4d5055', '#524b4d', '#656060'][Math.floor(rand() * 4)]);
        if (dense && rand() > 0.68) m.block(x, h + 0.18, z, w * 0.72, 0.35, 1.7, bronze, 'metal');
        if (district === 'cotai' && h > 4)
          for (const u of [-1, 1]) m.block(x + w * 0.49 * u, h * 0.51, z + 2, 0.07, h * 0.95, 0.08, '#f8b654', 'lamp');
      }
      x += w + rand() * 2.3;
    }
  }
  if (district === 'taipei') {
    // Eight diminishing bamboo sections and a spire above the Xinyi roofline.
    const x = 3.3,
      z = -31;
    tower(m, x, z, 2.5, 4.4, 2.5, '#445557');
    for (let i = 0; i < 8; i++) {
      const w = 2.4 - i * 0.11,
        y = 4.4 + i * 0.94;
      m.block(x, y + 0.46, z, w, 0.91, w, '#41575a', 'facade');
      m.block(x, y + 0.9, z, w + 0.19, 0.08, w + 0.19, '#87b6a7', 'metal');
    }
    m.lathe(
      x,
      11.92,
      z,
      [
        [0.38, 0],
        [0.28, 0.69],
        [0.07, 0.76],
        [0.02, 1.65],
      ],
      '#b6c2b1',
      'metal',
      1,
      12
    );
  }
  if (district === 'strip' || district === 'desert') {
    const x = -6.8,
      z = -22,
      k = 5.8,
      tip = [x, 5.2, z];
    for (let i = 0; i < 4; i++) {
      const pt = (j) => [x + k * Math.cos(Math.PI * 0.5 * j + 0.79), 0, z + k * Math.sin(Math.PI * 0.5 * j + 0.79)];
      m.face([pt(i + 1), pt(i), tip], '#434854', 'metal');
    }
  }
  if (district === 'street' || district === 'taipei' || district === 'bay') {
    const neon = district === 'bay' ? '#69b9bf' : district === 'taipei' ? '#e26a4b' : '#e55e54';
    for (const [x, z, yaw, width] of [
      [-6.8, -10.1, 0.16, 6.8],
      [7.5, -15.8, -0.13, 4.7],
    ]) {
      const place = (lx, y, lz, w, h, d, c, mat, b = 0) =>
        m.block(
          x + lx * Math.cos(yaw) + lz * Math.sin(yaw),
          y,
          z + lz * Math.cos(yaw) - lx * Math.sin(yaw),
          w,
          h,
          d,
          c,
          mat,
          b,
          yaw
        );
      place(0, 1.72, 0, width, 3.44, 3.3, '#514c50', 'plaster', 0.035);
      place(0, 2.5, 1.97, width + 0.36, 0.15, 1.03, '#453d3a', 'metal', 0.024);
      place(0, 2.405, 2.38, width - 0.18, 0.029, 0.045, '#c78566', 'lamp');
      for (let i = 0; i < 6; i++) {
        const u = (i / 6 - 0.42) * width;
        place(u, 1.55, 1.66, width * 0.153, 1.62, 0.07, i === 2 ? '#516765' : '#766655', 'facade');
        place(u, 1.14, 1.72, width * 0.154, 0.027, 0.05, bronze, 'metal');
      }
      place(width * 0.31, 3.32, 2.02, 0.42, 1.68, 0.34, '#613f3d', 'metal', 0.025);
      for (let i = 0; i < 5; i++) {
        place(width * 0.31, 2.77 + i * 0.26, 2.204, 0.21, 0.033, 0.027, neon, 'lamp');
        place(width * 0.31 - 0.072 + (i % 2) * 0.115, 2.82 + i * 0.26, 2.204, 0.033, 0.13, 0.026, neon, 'lamp');
      }
    }
  }
  if (district === 'harbor' || district === 'coast') {
    for (let i = 0; i < 5; i++) {
      const x = -17 + i * 7.3,
        z = -14 - rand() * 9,
        h = 1.8 + rand() * 2;
      m.lathe(
        x,
        0.03,
        z,
        [
          [0.1, 0],
          [0.37, 0.17],
          [0.42, 0.32],
          [0.31, 0.36],
          [0, 0.36],
        ],
        '#ddd0b7',
        'plaster',
        3.9,
        24
      );
      m.block(x, 0.5, z, 1.06, 0.29, 0.44, '#9d9990', 'metal', 0.05);
      m.block(x - 0.27, h / 2, z, 0.031, h, 0.034, '#b6b1a5', 'metal');
    }
  }
}

function pendant(m, x, y, z, ceiling, r, tint = brass) {
  m.lathe(
    x,
    y,
    z,
    [
      [0.012, 0],
      [0.012, Math.max(0.04, ceiling - y)],
    ],
    iron,
    'metal',
    1,
    8
  );
  m.lathe(
    x,
    y,
    z,
    [
      [r * 0.97, 0],
      [r, 0.035],
      [r * 0.92, 0.1],
      [r * 0.43, 0.2],
      [r * 0.14, 0.22],
      [r * 0.09, 0.27],
      [0, 0.27],
    ],
    tint,
    'metal'
  );
  m.lathe(
    x,
    y - 0.006,
    z,
    [
      [0, 0],
      [r * 0.94, 0],
    ],
    cream,
    'lamp'
  );
}
function pokerTable(m, x, z, r, cloth, eightSeats=false) {
  const oval = 1.94;
  m.lathe(
    x,
    0,
    z,
    [
      [0.39 * r, 0],
      [0.42 * r, 0.05],
      [0.25 * r, 0.11],
      [0.22 * r, 0.64],
      [0.56 * r, 0.68],
    ],
    ebony,
    'walnut',
    1.35
  );
  m.lathe(
    x,
    0.66,
    z,
    [
      [0.84 * r, 0],
      [0.97 * r, 0.035],
      [r, 0.09],
      [r, 0.14],
      [0.975 * r, 0.175],
      [0.902 * r, 0.18],
      [0.87 * r, 0.147],
    ],
    '#483b33',
    'leather',
    oval
  );
  m.lathe(
    x,
    0.805,
    z,
    [
      [0.876 * r, 0],
      [0.89 * r, 0.009],
      [0.87 * r, 0.015],
      [0, 0.015],
    ],
    brass,
    'metal',
    oval
  );
  m.lathe(
    x,
    0.825,
    z,
    [
      [0.87 * r, 0],
      [0, 0],
    ],
    cloth,
    'felt',
    oval
  );
  ring(m, x, 0.826, z, 0.708 * r, 0.005, 0.001, 'felt', '#7a8272', oval);
  // Low club chairs with a curved shell meeting the seat rather than a squared pedestal.
  const chairs=eightSeats ? Array.from({length:8},(_,i)=>{
    const a=i*Math.PI/4;
    return [2.12*Math.cos(a),1.27*Math.sin(a),Math.atan2(Math.cos(a),-Math.sin(a))];
  }) : [
    [-1.41, -0.81, -0.4],
    [0.96, -1.04, 0.27],
    [1.99, 0.24, 1.34],
  ];
  for (const [dx,dz,angle] of chairs) {
    const cx = x + dx * r,
      cz = z + dz * r,
      co = Math.cos(angle),
      si = Math.sin(angle);
    const loc = (lx, y, lz) => [cx + co * lx + si * lz, y, cz + co * lz - si * lx];
    m.lathe(
      cx,
      0.42,
      cz,
      [
        [0.26, 0],
        [0.34, 0.026],
        [0.35, 0.073],
        [0.32, 0.109],
        [0, 0.121],
      ],
      '#50403a',
      'leather',
      1.04,
      32
    );
    for (const sx of [-1, 1])
      for (const sz of [-1, 1]) {
        const [px, , pz] = loc(sx * 0.207, 0, sz * 0.185);
        m.lathe(
          px,
          0,
          pz,
          [
            [0.019, 0],
            [0.025, 0.43],
          ],
          bronze,
          'metal',
          1,
          10
        );
      }
    for (let i = 0; i < 20; i++) {
      const a = -1.29 + (2.58 * i) / 20,
        b = a + 2.58 / 20;
      const pt = (t, top, outer) =>
        loc(
          (0.32 + 0.046 * outer + 0.043 * top) * Math.sin(t),
          0.486 + top * (0.38 + 0.07 * Math.cos(t)),
          -(0.32 + 0.046 * outer + 0.043 * top) * Math.cos(t)
        );
      for (const side of [0, 1]) {
        const normal = (t) => [(side ? 1 : -1) * Math.sin(t - angle), 0.07, (side ? -1 : 1) * Math.cos(t - angle)];
        m.face([pt(a, 0, side), pt(b, 0, side), pt(b, 1, side), pt(a, 1, side)], '#594740', 'leather', [
          normal(a),
          normal(b),
          normal(b),
          normal(a),
        ]);
      }
      m.face([pt(a, 1, 0), pt(b, 1, 0), pt(b, 1, 1), pt(a, 1, 1)], '#594740', 'leather', Array(4).fill([0, 1, 0]));
    }
  }
  for (let i = 0; i < 3; i++) {
    const cx = x + r * (0.9 + i * 0.102),
      cz = z - 0.32 * r,
      len = 0.053 + i * 0.027;
    m.lathe(
      cx,
      0.827,
      cz,
      [
        [0.043, 0],
        [0.043, len],
        [0, len],
      ],
      i === 1 ? '#9a6554' : '#b6aa90',
      'plaster',
      1,
      16
    );
  }
  m.block(x - 0.52 * r, 0.837, z + 0.19 * r, 0.114, 0.012, 0.155, '#c0b39e', 'plaster', 0.004, 0.18);
}
function ring(m, x, y, z, r, thick, depth, mat, color, stretch = 1) {
  m.lathe(
    x,
    y,
    z,
    [
      [r - thick, 0],
      [r, 0],
      [r, depth],
      [r - thick, depth],
      [r - thick, 0],
    ],
    color,
    mat,
    stretch,
    64
  );
}
function workstation(m, s) {
  const x = s.feature,
    z = 0.4;
  m.block(x, 0.8, z, 3.35, 0.105, 1.1, oak, 'walnut', 0.033);
  for (const sign of [-1, 1]) m.block(x + sign * 1.42, 0.39, z, 0.095, 0.78, 0.83, iron, 'metal', 0.012);
  for (const sign of [-1, 1]) {
    const cx = x + sign * 0.7,
      yaw = -sign * 0.18;
    m.block(cx, 0.88, z - 0.14, 0.58, 0.04, 0.29, iron, 'metal', 0.015);
    m.block(cx, 1.09, z - 0.33, 0.08, 0.46, 0.07, iron, 'metal');
    m.block(cx, 1.4, z - 0.21, 1.37, 0.82, 0.074, '#26282a', 'metal', 0.022, yaw);
    m.block(
      cx + Math.sin(yaw) * 0.044,
      1.41,
      z - 0.21 + Math.cos(yaw) * 0.044,
      1.32,
      0.753,
      0.009,
      sign < 0 ? s.monitor : '#547b82',
      'monitor',
      0.003,
      yaw
    );
  }
  m.block(x, 0.883, z + 0.25, 0.73, 0.042, 0.227, '#3d4141', 'metal', 0.015);
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 13; i++)
      m.block(x - 0.3 + i * 0.049, 0.909, z + 0.18 + j * 0.044, 0.038, 0.012, 0.032, '#656967', 'plaster');
  m.lathe(
    x + 1.28,
    0.855,
    z + 0.2,
    [
      [0.088, 0],
      [0.1, 0.23],
      [0.084, 0.23],
      [0.081, 0.2],
      [0, 0.2],
    ],
    chalk,
    'plaster',
    1,
    20
  );
}
function envelopeRoom(m, s) {
  const z = s.glassZ,
    h = s.height,
    span = 9.5;
  m.block(0, -0.12, 4, span * 2, 0.24, 2 * (4 - z), s.floor, 'stone');
  const open = s.form === 'terrace';
  if (!open) {
    m.block(0, h + 0.18, 3, span * 2, 0.36, 2 * (3 - z + 0.25), s.wall, 'plaster');
    for (const side of [-1, 1]) {
      m.block(side * span, h / 2, 3, 0.22, h, 2 * (3 - z), s.wall, 'plaster');
      m.block(side * (span - 1.0), h - 0.16, 3, 1.92, 0.33, 2 * (3 - z), s.wall, 'plaster', 0.034);
      m.block(side * (span - 1.99), h - 0.11, 3, 0.035, 0.06, 2 * (3 - z), cream, 'lamp');
    }
  }
  if (s.form === 'vault' || s.form === 'arena') {
    m.block(0, h * 0.5, z, span * 2, h, 0.4, s.form === 'vault' ? '#494644' : '#323338', 'plaster');
    for (let i = -9; i <= 9; i++) {
      m.block(
        i * 0.99,
        h * 0.48,
        z + 0.27,
        0.65,
        h * 0.92,
        0.16,
        s.form === 'vault' ? ebony : iron,
        s.form === 'vault' ? 'walnut' : 'metal',
        0.027
      );
      if ((i + 9) % 3 === 0) m.block(i * 0.99 + 0.38, h * 0.48, z + 0.29, 0.025, h * 0.76, 0.026, s.trim, 'lamp');
    }
  } else {
    const sill = open ? 0.36 : s.sill;
    m.block(0, sill / 2, z, span * 2, sill, 0.37, s.wall, 'plaster', 0.018);
    m.block(0, sill + 0.037, z, span * 2, 0.074, 0.55, s.ledge, 'walnut', 0.021);
    for (let i = -5; i <= 5; i++) {
      const x = i * s.bay + s.shift;
      if (Math.abs(x) > span) continue;
      const top = open ? 1.04 : h;
      m.block(x, (sill + top) / 2, z, 0.087, top - sill, 0.19, iron, 'metal', 0.012);
      m.block(x - 0.04, (sill + top) / 2, z + 0.094, 0.013, top - sill, 0.018, s.trim, 'metal', 0.003);
    }
    if (open) m.block(0, 1.045, z, span * 2, 0.052, 0.089, s.trim, 'metal', 0.018);
    else {
      m.block(0, h - 0.15, z, span * 2, 0.29, 0.65, s.ledge, 'walnut', 0.018);
      if (s.form === 'club' || s.form === 'loft') m.block(0, h * 0.74, z, span * 2, 0.047, 0.13, iron, 'metal', 0.009);
    }
  }
}
function architecture(m, s) {
  skyline(m, s);
  envelopeRoom(m, s);
  const h = s.height,
    z = s.glassZ,
    x = s.feature;
  if (s.form === 'desk') workstation(m, s);
  if (s.form === 'gallery' || s.form === 'atrium' || s.form === 'terrace') {
    for (let i = -2; i <= 2; i++) {
      const cx = i * 3.8 + s.shift;
      if (s.form === 'gallery') {
        m.block(cx, 1.11, z + 1.25, 0.38, 2.22, 0.68, s.wall, 'travertine', 0.023);
        m.arch(cx + 1.9, 2.22, z + 1.25, 1.71, 0.38, 0.68, s.wall);
      } else {
        m.block(cx, h * 0.49, z + 0.36, 0.22, h * 0.98, 0.56, s.wall, 'travertine', 0.028);
        m.block(cx, h, 2, 0.24, 0.31, 2 * (2 - z), s.ledge, 'walnut', 0.021);
      }
    }
  }
  if (s.form === 'lodge' || s.form === 'loft') {
    for (let i = 0; i < 5; i++) {
      const cz = z + 0.28 + i * 1.92;
      m.block(0, h - 0.13, cz, 19, 0.26, 0.19, s.ledge, 'walnut', 0.018);
      if (s.form === 'lodge') m.block(-5.85, h / 2, cz, 0.26, h, 0.3, oak, 'walnut', 0.023);
    }
  }
  if (s.form === 'salon' || s.form === 'vault' || s.form === 'lodge') {
    const cx = x > 0 ? -5.5 : 5.5;
    m.block(cx, h * 0.49, z + 0.5, 2.55, h * 0.98, 0.4, s.ledge, 'walnut', 0.014);
    for (let i = 0; i < 20; i++)
      m.block(cx - 1.2 + i * 0.125, h * 0.49, z + 0.74, 0.065, h * 0.98, 0.1, oak, 'walnut', 0.012);
    m.block(cx, 0.47, z + 1.0, 3.3, 0.12, 1.0, s.floor, 'travertine', 0.025);
  }
  if (s.form === 'arena' || s.form === 'broadcast') {
    m.lathe(
      x,
      0.001,
      -1.1,
      [
        [2.5, 0],
        [2.5, 0.065],
        [2.43, 0.09],
        [0, 0.09],
      ],
      ebony,
      'walnut',
      1.31,
      64
    );
    ring(m, x, h - 0.92, -1.1, 1.98, 0.074, 0.14, 'metal', s.trim, 1.41);
    ring(m, x, h - 0.927, -1.1, 1.96, 0.037, 0.014, 'lamp', cream, 1.41);
    for (const sign of [-1, 1]) {
      m.block(x + sign * 2.63, h - 0.46, -1.1, 0.024, 0.92, 0.024, iron, 'metal');
      m.block(x + sign * 3.1, h * 0.5, z + 0.7, 0.16, h, 0.24, iron, 'metal', 0.016);
    }
  }
  if (s.form === 'arcade') {
    for (let i = -3; i <= 3; i++) {
      const cx = i * 2.65 + s.shift;
      m.block(cx, 0.84, z + 0.88, 0.32, 1.68, 0.45, oak, 'walnut', 0.015);
      m.arch(cx + 1.325, 1.68, z + 0.88, 1.165, 0.32, 0.45, s.wall);
    }
  }
  if (s.tables) {
    pokerTable(m, x, s.form === 'arena' || s.form === 'broadcast' ? -1.1 : 0.35, s.form === 'club' ? 0.89 : 1.08, s.cloth, s.eightSeats);
    if (s.tables > 1) {
      pokerTable(m, x - 4.65, -1.75, 0.81, s.cloth);
      pokerTable(m, x + 4.65, -1.75, 0.81, s.cloth);
    }
  }
  if (s.form !== 'arena' && s.form !== 'broadcast') {
    pendant(m, ...s.key, h, s.form === 'desk' ? 0.24 : 0.39, s.trim);
    if (s.form !== 'desk')
      pendant(m, s.key[0] + (s.key[0] > 0 ? -5.6 : 5.6), s.key[1] + 0.21, s.key[2] - 1.76, h, 0.28, s.trim);
  }
}
function furnishing(m, s) {
  const x = s.feature > 0 ? -3.5 : 3.5,
    z = s.glassZ + 1.48,
    h = s.height;
  switch (s.detail) {
    case 'stairs':
      for (let i = 0; i < 8; i++)
        m.block(x, 0.082 * (i + 1), z + i * 0.32, 1.52, 0.164 * (i + 1), 0.33, s.wall, 'travertine', 0.012);
      break;
    case 'banquette':
      m.block(x, 0.25, z, 2.84, 0.5, 0.82, ebony, 'walnut', 0.034);
      m.block(x, 0.56, z, 2.85, 0.16, 0.89, '#65493d', 'leather', 0.064);
      for (let i = 0; i < 11; i++)
        m.block(x - 1.3 + 0.26 * i, 0.86, z - 0.34, 0.256, 0.61, 0.2, '#65493d', 'leather', 0.057);
      break;
    case 'shutters':
      for (let i = 0; i < 15; i++) m.block(x, 1.12 + i * 0.136, z, 2.52, 0.061, 0.17, s.ledge, 'walnut', 0.008);
      break;
    case 'baffles':
      for (let i = -8; i <= 8; i++) m.block(i * 0.49, h - 0.2, z + 1.48, 0.085, 0.39, 3.4, s.ledge, 'walnut', 0.012);
      break;
    case 'curtain':
      for (let i = 0; i < 19; i++) {
        const cx = x - 1.21 + i * 0.129;
        m.lathe(
          cx,
          0.055,
          z,
          [
            [0.105, 0],
            [0.082, h * 0.42],
            [0.109, h - 0.12],
          ],
          '#66504a',
          'felt',
          1,
          12
        );
      }
      break;
    case 'ceramics':
      m.block(x, 0.46, z, 2.53, 0.92, 0.67, oak, 'walnut', 0.017);
      for (let i = 0; i < 3; i++)
        m.lathe(
          x - 0.68 + i * 0.58,
          0.925,
          z,
          [
            [0.11, 0],
            [0.2, 0.09],
            [0.22, 0.28],
            [0.14, 0.42],
            [0.1, 0.49],
            [0.092, 0.5],
          ],
          i === 1 ? '#8b9891' : '#b0a694',
          'plaster'
        );
      break;
    case 'basalt':
      for (let i = 0; i < 7; i++) {
        const y = 0.24 + ((i * 11) % 7) * 0.12;
        m.lathe(
          x + Math.sin(i * 2) * 0.52,
          0,
          z + Math.cos(i * 2) * 0.31,
          [
            [0.31, 0],
            [0.28, y],
            [0.22, y + 0.09],
            [0, y + 0.09],
          ],
          basalt,
          'terrain',
          1,
          6
        );
      }
      break;
    case 'portal':
      m.block(x, 1.28, z, 2.06, 2.56, 0.29, bronze, 'metal', 0.034);
      m.block(x, 1.23, z + 0.15, 1.92, 2.43, 0.14, iron, 'metal', 0.023);
      m.block(x + 0.68, 1.19, z + 0.25, 0.033, 0.69, 0.058, brass, 'metal', 0.012);
      break;
    case 'lanterns':
      for (let i = 0; i < 9; i++) {
        const cx = x + ((i % 3) - 1) * 0.55,
          cz = z + Math.floor(i / 3) * 0.52,
          y = h - 0.65 - ((i * 7) % 5) * 0.14;
        m.lathe(
          cx,
          y,
          cz,
          [
            [0.09, 0],
            [0.095, 0.32],
            [0.083, 0.35],
            [0, 0.35],
          ],
          '#ebbd83',
          'lamp',
          1,
          20
        );
        m.block(cx, (h + y) / 2, cz, 0.013, h - y, 0.013, bronze, 'metal');
      }
      break;
    case 'trophy':
      m.block(x, 0.52, z, 1.0, 1.04, 0.86, ebony, 'walnut', 0.034);
      m.block(x, 1.048, z, 0.92, 0.022, 0.78, brass, 'metal', 0.008);
      m.lathe(
        x,
        1.06,
        z,
        [
          [0.24, 0],
          [0.26, 0.04],
          [0.20, 0.09],
          [0.12, 0.14],
          [0.068, 0.28],
          [0.095, 0.34],
          [0.064, 0.40],
          [0.15, 0.49],
          [0.30, 0.63],
          [0.34, 0.82],
          [0.30, 0.82],
          [0.24, 0.64],
          [0, 0.54],
        ],
        brass,
        'metal',
        1,
        28
      );
      for (const side of [-1, 1]) {
        m.block(x + side * 0.36, 1.72, z, 0.05, 0.24, 0.05, brass, 'metal', 0.02);
        m.block(x + side * 0.28, 1.82, z, 0.16, 0.045, 0.045, brass, 'metal', 0.015);
        m.block(x + side * 0.25, 1.60, z, 0.14, 0.045, 0.045, brass, 'metal', 0.015);
      }
      break;
    case 'camera':
      m.lathe(
        x,
        0,
        z + 0.6,
        [
          [0.42, 0],
          [0.44, 0.05],
          [0.18, 0.1],
          [0.061, 0.19],
          [0.061, 1.28],
          [0.15, 1.31],
        ],
        iron,
        'metal',
        1,
        24
      );
      m.block(x, 1.47, z + 0.6, 0.48, 0.37, 0.63, ebony, 'metal', 0.044, -0.33);
      m.block(x + 0.116, 1.49, z + 0.27, 0.28, 0.26, 0.32, iron, 'metal', 0.058, -0.33);
      break;
  }
}

// Camera positions and lenses are independent of the city palette. A wide hall can
// hold several tables; a longer lens compresses the harbour behind a private salon.
// prettier-ignore
const cityShots = {
  la:      {form:'club',view:'street',eye:[-2.7,1.66,5.7],aim:[.5,1.42,-3],feature:1.6,rain:.82,detail:'banquette'},
  online:  {form:'desk',view:'street',eye:[-2.3,1.43,3.5],aim:[.72,1.35,-1],feature:.58,rain:.28,detail:'shutters'},
  vegas:   {form:'atrium',view:'strip',eye:[-3.8,1.65,7],aim:[1.3,1.65,-4],feature:1.2,height:5.6,day:.58,detail:'baffles'},
  beverly: {form:'salon',view:'hills',eye:[3.6,1.47,5.7],aim:[-.6,1.35,-3],feature:-1.4,bay:5.7,sill:.19,detail:'ceramics'},
  motel:   {form:'loft',view:'desert',eye:[-2.5,1.48,5.5],aim:[.9,1.3,-3],feature:1.3,day:.33,detail:'shutters'},
  taipei:  {form:'arcade',view:'taipei',eye:[-3.1,1.56,5.3],aim:[1.2,1.45,-4],feature:1.4,rain:.93,detail:'ceramics'},
  europe:  {form:'terrace',view:'coast',eye:[-3.5,1.57,5.5],aim:[1.5,1.35,-3],feature:1.2,day:.85,detail:'stairs'},
  jeju:    {form:'salon',view:'island',eye:[2.7,1.58,5.6],aim:[-1.1,1.28,-4],feature:-1,day:.37,haze:.031,sill:.21,detail:'basalt'},
  macau:   {form:'gallery',view:'cotai',eye:[-3.7,1.56,6.3],aim:[.3,1.49,-3],feature:1.3,rain:.48,haze:.014,detail:'lanterns'},
};
// Form, lens, architectural details and the eye-line change with the scene cut.
// prettier-ignore
const cuts = {
  sgv_night_upstairs: ['la',{form:'loft',eye:[2.3,1.82,5.8],feature:-1.1,cloth:'#684550',sill:.91,detail:'stairs',rain:.16}],
  sgv_weekend_main: ['la',{form:'gallery',eye:[.8,1.52,6.6],height:4.45,tables:3,detail:'baffles',cloth:'#733740',rain:.08}],
  online_shared_room: ['online',{eye:[-1.68,1.38,3.3],aim:[.33,1.21,-.6],feature:.56,detail:'shutters',rain:.77}],
  online_bounty_desk: ['online',{eye:[2.12,1.36,2.92],aim:[-.21,1.21,-.9],feature:0,monitor:'#aa6857',detail:'banquette',focal:1.96}],
  online_dawn_grind: ['online',{eye:[-.63,1.57,3.95],aim:[.36,1.49,-1.3],feature:.05,sky:'#63778b',horizon:'#c59584',day:.48,rain:0,sill:.66,detail:'ceramics'}],
  wspt_main_hall: ['vegas',{eye:[-4.2,1.68,7.7],feature:1.65,tables:3,day:.79,detail:'stairs'}],
  wspt_pyramid_deep: ['vegas',{form:'gallery',eye:[2.9,1.34,5.7],aim:[-1.5,1.58,-4],feature:-1.0,focal:1.93,cloth:'#33463a',day:.16,detail:'baffles'}],
  wspt_deep_hall: ['vegas',{form:'broadcast',feature:.7,detail:'camera',height:5.6,shaft:.20}],
  wspt_amazon_6max: ['vegas',{form:'broadcast',eye:[-1.1,1.9,6.2],aim:[1.3,1.22,-2],tables:3,height:4.1,day:.27,detail:'banquette'}],
  aria_baller_studio: ['vegas',{form:'broadcast',eye:[3.6,1.50,6.1],aim:[.2,1.55,-2.3],feature:-.75,height:4.2,cloth:'#493741',day:.04,detail:'camera'}],
  beverly_mansion_warm: ['beverly',{eye:[3.85,1.44,5.16],aim:[-1.2,1.30,-3.6],feature:-1.36,detail:'curtain',bay:6.8}],
  beverly_underground_cold: ['beverly',{form:'vault',eye:[-3.1,1.42,5.2],aim:[1,1.22,-3.4],feature:1.21,height:3.1,trim:'#8c989a',lamp:'#d8e8ec',cloth:'#414953',detail:'portal'}],
  oceanside_road_room: ['motel',{form:'terrace',view:'coast',eye:[-2.9,1.55,5.9],feature:1.6,sky:'#4f6679',day:.58,detail:'banquette'}],
  phoenix_desert_resort: ['motel',{form:'gallery',view:'desert',eye:[1.2,1.41,6.4],aim:[-.61,1.54,-4],feature:-1.1,wall:'#c09777',day:.68,detail:'stairs'}],
  bay101_silicon_hall: ['motel',{form:'atrium',view:'bay',eye:[3.8,1.70,6.2],aim:[-.5,1.43,-3],feature:-1.12,trim:'#87979d',cloth:'#315264',rain:.67,horizon:'#788999',day:.09,detail:'baffles'}],
  gardena_community_room: ['motel',{form:'club',view:'street',height:3.18,eye:[1.93,1.46,4.8],aim:[.20,1.28,-3],feature:-1.1,bay:2.4,detail:'shutters'}],
  bicycle_club_hall: ['motel',{form:'arcade',view:'hills',eye:[-3.95,1.67,6.6],feature:1.12,tables:3,horizon:'#a48d81',detail:'banquette'}],
  reno_winter_lodge: ['motel',{form:'lodge',view:'alpine',eye:[2.6,1.42,5.3],aim:[-.64,1.55,-4],feature:-1.2,sky:'#657588',horizon:'#b1b6b8',day:.63,cloth:'#514542',detail:'curtain'}],
  wynn_tour_salon: ['motel',{form:'salon',view:'strip',eye:[-2.6,1.51,6.4],aim:[.7,1.25,-3],feature:1.22,cloth:'#533b37',detail:'lanterns'}],
  taipei_xinyi_hall: ['taipei',{form:'club',eye:[-1.4,1.43,5.1],aim:[1.0,1.56,-4],bay:2.8,feature:1.18,detail:'shutters'}],
  taipei_xinyi_turbo: ['taipei',{form:'broadcast',eye:[2.2,1.74,6.9],aim:[-.2,1.37,-3],feature:-.86,height:3.56,detail:'camera'}],
  taipei_songshan_hall: ['taipei',{form:'arcade',eye:[-3.8,1.48,5.8],aim:[1.1,1.38,-3],feature:1.44,wall:'#966e57',cloth:'#435048',detail:'ceramics',rain:.35}],
  taipei_grand_hyatt: ['taipei',{form:'gallery',eye:[.6,1.56,7.4],feature:-1.15,height:4.8,tables:3,bay:5.2,detail:'lanterns'}],
  barcelona_seaside_hall: ['europe',{eye:[-4.1,1.49,5.3],aim:[.6,1.39,-4],feature:1.13,detail:'stairs',view:'coast',floor:'#b9a58b'}],
  montecarlo_harbor_salon: ['europe',{form:'gallery',view:'harbor',eye:[2.74,1.56,5.5],aim:[-.7,1.40,-4],feature:-1.32,sky:'#405679',horizon:'#bf8d80',day:.36,detail:'curtain'}],
  barcelona_main_tv_stage: ['europe',{form:'broadcast',eye:[-1.61,1.66,6.55],aim:[.4,1.48,-2.4],feature:.52,day:.32,detail:'camera',height:4.58}],
  jeju_landing_hall: ['jeju',{eye:[3.2,1.47,5.9],feature:-1.40,bay:5.5,detail:'basalt',rain:.2}],
  jeju_mystery_stage: ['jeju',{form:'arena',eye:[-2.55,1.56,5.95],aim:[.3,1.56,-2],feature:.63,height:3.95,cloth:'#354b5a',detail:'lanterns'}],
  jeju_b1_obsidian_vip: ['jeju',{form:'vault',eye:[2.76,1.32,4.94],aim:[-.45,1.19,-3],feature:-.85,height:2.94,lamp:'#e3c0bc',trim:'#8e6a66',cloth:'#542c38',detail:'portal'}],
  jeju_main_broadcast: ['jeju',{form:'broadcast',eye:[-3.40,1.68,6.32],aim:[.72,1.42,-3],feature:1.0,detail:'camera',height:4.05}],
  macau_titan_masters: ['macau',{form:'atrium',eye:[-3.02,1.54,6.29],feature:1.23,height:4.7,detail:'baffles',tables:3}],
  macau_headsup_arena: ['jeju',{form:'arena',eye:[.55,1.31,5.56],aim:[0,1.43,-2.5],feature:0,height:3.75,cloth:'#3d282d',shaft:.16,detail:'camera'}],
  macau_penthouse_blackgold: ['macau',{form:'salon',eye:[3.23,1.47,5.75],aim:[-1,1.52,-4.5],feature:-1.21,bay:6.65,sill:.16,detail:'curtain',rain:.92}],
  macau_charity_ballroom: ['macau',{form:'gallery',eye:[-4.22,1.67,6.98],aim:[.83,1.57,-3.4],feature:1.6,height:5,wall:'#bda894',sky:'#4c596d',detail:'lanterns',day:.28}],
  macau_world_main_stage: ['macau',{form:'broadcast',eye:[-2.85,1.28,5.82],aim:[.19,1.57,-2.5],feature:.25,height:4.24,detail:'trophy',shaft:.17,rain:.77}],
};

function scene(city, id, changes) {
  const [sky, horizon, accent, lamp, cloth, wall] = TALL_GRASS_PALETTES[city];
  const s = {
    sky,
    horizon,
    accent,
    lamp,
    wall,
    cloth,
    ledge: ebony,
    trim: brass,
    monitor: '#849aa5',
    height: 3.67,
    glassZ: -3.85,
    bay: 3.6,
    shift: 0.4,
    sill: 0.58,
    haze: 0.009,
    focal: 1.84,
    tables: 1,
    day: 0.09,
    rain: 0,
    shaft: 0.054,
    floor: '#494443',
    ...cityShots[city],
    ...changes,
  };
  s.seed = Array.from(id).reduce((n, c) => (Math.imul(31, n) + c.charCodeAt(0)) >>> 0, 7) % 977;
  if (s.form === 'desk') s.tables = 0;
  if (s.form === 'vault' || s.form === 'arena') {
    s.day = 0.025;
    s.rain = 0;
  }
  const rig = s.form === 'arena' || s.form === 'broadcast';
  s.key = rig
    ? [s.feature + 0.66, s.height - 0.96, -0.66]
    : [
        s.feature + (s.form === 'desk' ? 1.23 : -0.43),
        Math.min(s.height - 0.36, s.form === 'desk' ? 2.04 : 2.78),
        s.form === 'desk' ? 0.11 : 0.63,
      ];
  s.keyAim = [s.feature, 0.24, -0.36];
  s.fill = [s.feature - 2.15, 1.65, s.glassZ + 0.5];
  s.colors = { zenith: linear(s.sky), horizon: linear(s.horizon), accent: linear(s.accent), keyColor: linear(s.lamp) };
  s.eightSeats = id==='jeju_main_broadcast' || id==='macau_headsup_arena';
  s.labels = s.eightSeats || id==='wspt_deep_hall' ? ['VOID IF BROKEN'] : [];
  s.build = (m, shot) => {
    architecture(m, shot);
    furnishing(m, shot);
    addVenueObjects(m, shot, id);
  };
  const rand = rng(s.seed);
  const points = Array.from({ length: 34 }, () => [rand(), rand(), rand(), rand()]);
  let graded=false;
  return filmPainter((ctx, w, h, t = 0, pointer = {}) => {
    if (!ctx || !(w > 0 && h > 0)) return;
    if (!graded) { s.colors=splitLighting(s.colors); graded=true; }
    if (renderSceneMesh(ctx, w, h, t, pointer, s)) return true;
    // Defocused optics for machines without a GPU. Every mark is a light distribution.
    ctx.save();
    const skywash = ctx.createLinearGradient(0, 0, 0, h);
    skywash.addColorStop(0, s.sky);
    skywash.addColorStop(0.48, s.horizon);
    skywash.addColorStop(0.68, s.sky);
    skywash.addColorStop(1, '#100e10');
    ctx.fillStyle = skywash;
    ctx.fillRect(0, 0, w, h);
    const drift = (pointer?.x || 0) * 0.008 + Math.sin(t * 0.09) * 0.002;
    for (const [x, y, size, intensity] of points) {
      const px = (x + drift) * w,
        py = (0.36 + y * 0.27 + (pointer?.y || 0) * 0.005) * h;
      const r = (0.002 + size ** 3 * 0.034) * Math.min(w, h);
      const spot = ctx.createRadialGradient(px, py, 0, px, py, r);
      const hue = intensity > 0.65 ? s.accent : s.lamp;
      spot.addColorStop(0, hue + '69');
      spot.addColorStop(0.36, hue + '50');
      spot.addColorStop(1, hue + '00');
      ctx.fillStyle = spot;
      ctx.fillRect(px - r, py - r, 2 * r, 2 * r);
    }
    ctx.restore();
    return false;
  });
}
export const SCENE_PAINTERS = Object.fromEntries([
  ...Object.keys(cityShots).map((city) => [city, scene(city, city, {})]),
  ...['ch1_car_rain_lot','ch1_sunnyvale_dusk_skyline','ch1_sunnyvale_night_skyline','ch1_i5_central_valley',
    'ch1_alhambra_day_skyline','ch1_alhambra_sunset_skyline','ch1_alhambra_night_skyline',
    'ch1_2_fedex_strip','ch1_2_savoy_noon','ch1_2_citadel_drive','ch1_2_commerce_floor','ch1_2_commerce_rooftop']
    .map(id => [id, (ctx,w,h,time,pointer) => paintChapterRoom(id,ctx,w,h,time,pointer)]),
  ['sgv_rainy_cardroom', paintZhouGarageRoom],
  ['wsop_mothership_final', (ctx,w,h,t,p) => getCutscenePainter('cg_5_4_mothership_arena')(ctx,w,h,t,0,p)],
  ...Object.entries(cuts).map(([id, [city, cut]]) => [id, scene(city, id, cut)]),
]);
SCENE_PAINTERS.commerce_grand_hall = SCENE_PAINTERS.ch1_2_commerce_floor;
for (const [alias, stage] of Object.entries(directorLocations))
  SCENE_PAINTERS[alias] = SCENE_PAINTERS[stage] || SCENE_PAINTERS[STAGE_SCENE_MAP[stage]] || SCENE_PAINTERS.la;

function painter(key) {
  return typeof key === 'string' && Object.hasOwn(SCENE_PAINTERS, key) ? SCENE_PAINTERS[key] : undefined;
}
export function getScenePainter(key) {
  if (typeof key === 'string') {
    const cg = getCutscenePainter(key);
    return painter(key) || painter(STAGE_SCENE_MAP[key]) || (cg && ((ctx,w,h,t,p) => cg(ctx,w,h,t,0,p))) || SCENE_PAINTERS.la;
  }
  const stage=key?.id || key?.stageId;
  const stale=(stage==='2-2' && key?.sceneId==='wspt_amazon_6max') ||
    (stage==='2-3' && key?.sceneId==='aria_baller_studio') || (stage==='5-4' && ['kpc_obsidian_tunnel','jeju_b1_obsidian'].includes(key?.sceneId));
  return (!stale && painter(key?.sceneId)) || painter(STAGE_SCENE_MAP[stage]) || painter(key?.city) || SCENE_PAINTERS.la;
}

// A boolean reports whether the finished frame used WebGL. Both paths fill the target.
export function renderWebGLScene(ctx2d, width, height, timeSec, pointer, meta) {
  return getScenePainter(meta)(ctx2d, width, height, timeSec, pointer);
}
