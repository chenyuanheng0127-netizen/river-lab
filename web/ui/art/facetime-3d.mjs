// 5.2 Fable 3D Ink-Sketch (三维简笔画) FaceTime Renderer:
// Stylized SDF-raymarched 3D characters inked with constant-width silhouettes, inner creases,
// and cel-terminator lighting (matching cast.mjs & dealer.mjs), composited inside living
// architectural 3D rooms. Zero uncanny photorealistic face meshes or photo-plate warping.

import { BEAUTY_GLSL, EXTRA_CAST_PRESETS } from './cast-models.mjs';
import { filmPainter, getCallRoom } from './cutscene-cg.mjs';

const selfRooms = { car_rain:5, sgv_desk:6, motel_dark:7, macau_suite:8, hero_plane:9, alhambra_sofa:15,
  vegas_suite_neon:23, taipei_trophy_desk:24, barcelona_balcony:25, mojave_civic_dawn:26 };
export const SELF_PIP_PRESETS = Object.keys(selfRooms);

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);
const norm = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); };

// Character rigs in the exact 5.2 Fable SDF ink-figure vocabulary:
// kind = [hairStyle, outfitStyle, accessory, build]
//   hairStyle: 0 quiff, 1 side-part, 3 low bun, 8 side-swept waves
//   outfitStyle: 0 tee, 1 hoodie, 2 trench, 3 stand collar, 4 apron, 6 blazer, 7 evening lapel, 8 cashmere, 9 knit vest
//   accessory: 0 none, 2 reading glasses, 4 hoop, 5 drop earring
// prop: 0 none, 1 ceramic bowl, 2 takeaway coffee, 3 celadon teacup, 4 iced soda
const CALLER_RIGS = [
  { // 0: mom_kitchen — 老妈在厨房看火炖汤
    skin: rgb('#dfae8b'), hair: rgb('#2b2423'), cloth: rgb('#8c534b'), accent: rgb('#d8cbb8'),
    kind: [3, 4, 0, 0.25], face: [0, 0.22, -0.15, 1], prop: 1,
    light: norm([-0.38, 0.72, 0.58]), bounce: rgb('#d88b52'), rim: 0.14,
  },
  { // 1: mom_balcony_day — 老妈在冬日晒被阳台
    skin: rgb('#e2b391'), hair: rgb('#2c2524'), cloth: rgb('#6e7c6e'), accent: rgb('#e7dec9'),
    kind: [3, 3, 0, 0.25], face: [0, 0.22, -0.18, 1], prop: 0,
    light: norm([0.46, 0.68, 0.57]), bounce: rgb('#a8c4b0'), rim: 0.18,
  },
  { // 2: danny_corridor — Danny 在赛场东门走廊举咖啡
    skin: rgb('#d8a179'), hair: rgb('#1f1b1a'), cloth: rgb('#3b4d63'), accent: rgb('#e3c998'),
    kind: [0, 1, 0, 0.15], face: [0, 0.08, 0.12, 1], prop: 2,
    light: norm([-0.24, 0.78, 0.58]), bounce: rgb('#c99d62'), rim: 0.15,
  },
  { // 3: sora_port — Sora 在巴塞罗那旧港海风里
    skin: rgb(EXTRA_CAST_PRESETS.sora.skin), hair: rgb(EXTRA_CAST_PRESETS.sora.hair), cloth: rgb(EXTRA_CAST_PRESETS.sora.cloth), accent: rgb('#3a3741'),
    kind: EXTRA_CAST_PRESETS.sora.kind, face: EXTRA_CAST_PRESETS.sora.face, prop: 0, beauty: true,
    light: norm([-0.44, 0.64, 0.63]), bounce: rgb('#57859e'), rim: 0.20,
  },
  { // 4: arron_macau — 老臧在澳门套房茶席
    skin: rgb('#d59e78'), hair: rgb('#262323'), cloth: rgb('#2a2d34'), accent: rgb('#c6a15b'),
    kind: [1, 3, 2, 0.35], face: [0, 0.28, 0.16, -1], prop: 3,
    light: norm([0.36, 0.72, 0.59]), bounce: rgb('#a9844f'), rim: 0.16,
  },
  { // 5: hero self PiP — Justin 前置镜头
    skin: rgb('#dcab86'), hair: rgb('#1d1a1a'), cloth: rgb('#2c333d'), accent: rgb('#8fa3b8'),
    kind: EXTRA_CAST_PRESETS.Justin.kind, face: EXTRA_CAST_PRESETS.Justin.face, prop: 0,
    light: norm([-0.34, 0.66, 0.67]), bounce: rgb('#53768c'), rim: 0.12,
  },
];

const sora = CALLER_RIGS[3];
const selfRigs = Object.fromEntries([
  ['vegas_suite_neon','justin_vegas','#bd7757'], ['taipei_trophy_desk','justin_champion','#ccad80'],
  ['barcelona_balcony','justin_champion','#7ca5b6'], ['mojave_civic_dawn','justin_vegas','#e6b38c'],
].map(([id,key,rim])=>{
  const outfit=EXTRA_CAST_PRESETS[key];
  return [id,{...CALLER_RIGS[5],kind:outfit.kind,face:outfit.face,cloth:rgb(outfit.cloth),bounce:rgb(rim),rim:.24}];
}));
const zoeyBase = {
  skin: rgb('#eac0a3'), hair: rgb('#281c18'), cloth: rgb('#233349'), accent: rgb('#dfc39d'),
  kind: [8, 6, 4, -0.40], face: [0, -0.30, 0.10, 1], prop: 0, beauty: true,
  light: norm([0.34, 0.64, 0.69]), bounce: rgb('#d89464'), rim: 0.24,
};
const chloeFriend = {
  skin: rgb('#e5b495'), hair: rgb('#3d291e'), cloth: rgb('#264a42'), accent: rgb('#e8c78e'),
  kind: [8, 7, 4, -0.38], face: [0, -0.28, 0.12, -1], prop: 0, beauty: true,
  light: norm([-0.36, 0.62, 0.70]), bounce: rgb('#e08b58'), rim: 0.22,
};
const dad = { ...CALLER_RIGS[4], skin: rgb('#d8a889'), hair: rgb('#7d766d'), cloth: rgb('#67665d'),
  accent: rgb('#d4c9b5'), kind: EXTRA_CAST_PRESETS['老爸'].kind, face: [0,.20,.14,-1], prop: 0 };
const calls = {
  zoey_ny_rain_window: { room:20, rig:{...zoeyBase,kind:[8,8,4,-.38],cloth:rgb('#243146'),prop:3,bounce:rgb('#df9c62')} },
  zoey_atlantic_night: { room:21, rig:{...zoeyBase,cloth:rgb('#746759'),bounce:rgb('#e9a362'),rim:.27} },
  mom_dad_mojave_carplay: { room:22, rig:{...CALLER_RIGS[0],kind:EXTRA_CAST_PRESETS.Mom.kind,face:EXTRA_CAST_PRESETS.Mom.face,beauty:true,prop:0}, guest:dad },
  interviewer_ryan: { room: 14, rig: { ...CALLER_RIGS[5], skin: rgb('#ceb19d'), hair: rgb('#443c38'),
    cloth: rgb('#787b7e'), accent: rgb('#a2a3a1'), kind: [1,1,0,.34], face: [0,.19,-.21,1],
    tired: true, light: norm([-.62,.48,.6]), bounce: rgb('#91a4b4') } },
  mom_kitchen: { room: 0, rig: CALLER_RIGS[0] },
  mom_balcony_day: { room: 1, rig: CALLER_RIGS[1] },
  danny_corridor: { room: 2, rig: CALLER_RIGS[2] },
  sora_port: { room: 3, rig: sora },
  arron_macau: { room: 4, rig: CALLER_RIGS[4] },
  sora_ice_19f: { room: 10, rig: { ...sora, kind: [8,8,4,-.44], cloth: rgb('#a49382'),
    light: norm([.28,.65,.71]), bounce: rgb('#bd8b60'), prop: 4 } },
  mom_dad_home: { room: 11, rig: CALLER_RIGS[0], guest: dad },
  sora_darkroom: { room: 12, rig: { ...sora, light: norm([-.58,.30,.76]), bounce: rgb('#d34328') } },
  elena_barcelona: { room: 13, rig: { ...sora, kind: EXTRA_CAST_PRESETS.elena.kind, face: EXTRA_CAST_PRESETS.elena.face,
    cloth: rgb(EXTRA_CAST_PRESETS.elena.cloth), hair: rgb(EXTRA_CAST_PRESETS.elena.hair), light: norm([.4,.66,.64]) } },
  zoey_pier_sunset: { room: 16, rig: { ...zoeyBase, kind: [8, 8, 4, -0.40], cloth: rgb('#b98f68'),
    light: norm([-0.48, 0.56, 0.67]), bounce: rgb('#e88a5a'), rim: 0.28 } },
  zoey_ny_hotel: { room: 17, rig: { ...zoeyBase, kind: [8, 8, 4, -0.38], cloth: rgb('#6d2934'), prop: 4,
    light: norm([0.42, 0.58, 0.69]), bounce: rgb('#d99b5e'), rim: 0.22 } },
  zoey_tv_studio: { room: 18, rig: { ...zoeyBase, kind: [8, 6, 4, -0.40], cloth: rgb('#1d2e46'),
    light: norm([0.28, 0.66, 0.70]), bounce: rgb('#6ba4d8'), rim: 0.26 } },
  zoey_rooftop_bar: { room: 19, rig: { ...zoeyBase, kind: [8, 7, 5, -0.40], cloth: rgb('#5e2334'), prop: 4,
    light: norm([-0.32, 0.64, 0.70]), bounce: rgb('#e89254'), rim: 0.27 }, guest: chloeFriend },
};
export const FACETIME_PRESETS = Object.keys(calls);

const ROOM_BASE_CSS = [
  ['#4e3729', '#231814'], // 0 mom_kitchen
  ['#9fb6ad', '#485b58'], // 1 mom_balcony_day
  ['#4f3d2e', '#211915'], // 2 danny_corridor
  ['#334963', '#131d2b'], // 3 sora_port
  ['#332d2b', '#151417'], // 4 arron_macau
  ['#1d2935', '#0b1017'], // 5 car_rain
  ['#24313d', '#0f161f'], // 6 sgv_desk
  ['#2d1f26', '#110c11'], // 7 motel_dark
  ['#3b3128', '#171311'], // 8 macau_suite
  ['#53677a', '#17212d'], // 9 hero_plane: blue-hour cabin
  ['#996e50', '#32232a'], // 10 Horseshoe 19F
  ['#a0704f', '#3c2521'], // 11 Beijing dining room
  ['#692529', '#1f1016'], // 12 darkroom
  ['#779ca6', '#406276'], // 13 Barcelona marina
  ['#c1b9aa', '#737877'], // 14 Ryan's home office
  ['#ac9171', '#4e3930'], // 15 Justin on the Alhambra sofa
  ['#cc7856', '#281e36'], // 16 zoey_pier_sunset: Santa Monica golden-violet dusk
  ['#4a3228', '#14111a'], // 17 zoey_ny_hotel: late-night boutique hotel & skyline bokeh
  ['#183152', '#091322'], // 18 zoey_tv_studio: financial broadcast news desk
  ['#4d2936', '#16101c'], // 19 zoey_rooftop_bar: Manhattan rooftop string lights & neon
  ['#1b3a4b','#211d25'], ['#c08053','#323444'], ['#d4a065','#243342'],
  ['#6b444b','#172435'], ['#bd956a','#253b45'], ['#355570','#142335'], ['#dcb18e','#374454'],
];

function computePose(t, scene, state, isSelf) {
  const id = isSelf ? 5 : scene;
  const clock = t + ([0.4, 0.9, 2.1, 1.5, 3.2, 1.1][id] ?? id * .37);
  const mood = state?.mood || 'warm';
  const speaking = isSelf ? (!state?.muted && !!state?.speaking) : !!state?.speaking;
  const energy = (id === 2 ? 1.28 : id === 4 ? 0.65 : 0.92) * (mood === 'excited' ? 1.25 : 1);

  const blinkCycle = (clock + 0.2 * Math.sin(clock * 0.7)) % 4.6;
  const blink = blinkCycle > 2.1 && blinkCycle < 2.28 ? 1 - Math.abs((blinkCycle - 2.19) / 0.09) : 0;

  const cadence = speaking
    ? clamp((0.5 + 0.5 * Math.sin(clock * 15.5 + Math.sin(clock * 6.2))) * (0.45 + 0.55 * Math.max(0, Math.sin(clock * 2.9))), 0, 1)
    : 0;

  const brow = mood === 'worried' ? -0.35 : mood === 'excited' ? 0.32 : id === 18 ? 0.14 : 0.06;
  const smile = mood === 'worried' ? -0.25 : id === 19 ? 0.42 : id === 18 ? 0.12 : (mood === 'warm' || mood === 'excited') ? 0.28 : 0.05;
  const sway = id === 19 ? 1.75 : id === 17 ? 1.35 : id === 18 ? 0.28 : 1.0;

  return {
    pan: sway * (0.010 * Math.sin(clock * 1.9) + 0.005 * Math.cos(clock * 3.1)),
    rise: sway * (0.007 * Math.sin(clock * 1.5 + 1.1)),
    bodyYaw: 0.08 * Math.sin(clock * 0.45) + (id === 2 ? -0.06 : id === 3 ? 0.07 : id === 16 ? -0.05 : 0),
    headYaw: energy * (0.075 * Math.sin(clock * 0.82) + 0.03 * Math.sin(clock * 1.9)),
    headPitch: 0.03 * Math.sin(clock * 1.25) + (speaking ? 0.025 * Math.sin(clock * 5.6) : 0) + (mood === 'worried' ? 0.04 : 0),
    lean: speaking ? 0.08 : 0.02,
    breath: Math.sin(clock * 1.45),
    blink,
    talk: cadence,
    brow,
    smile,
  };
}

const VERT = `#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

// Pass 1: Clean architectural ink-wash 3D room backdrop (front & rear camera modes)
const ROOM_FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 oCol;
uniform vec4 uMeta;   // sceneId, aspect, time, signal
uniform vec4 uCam;    // pan, rise, blur, rear

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float box2(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

void main() {
  int sc = int(uMeta.x + 0.5);
  float aspect = uMeta.y, t = uMeta.z, sig = uMeta.w;
  bool rear = uCam.w > 0.5;
  vec2 uv = vUv + uCam.xy * (rear ? 0.8 : 0.45);
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

  vec3 cTop = vec3(0.22, 0.18, 0.16);
  vec3 cBot = vec3(0.10, 0.08, 0.08);
  if (sc == 0 || sc == 11) { cTop = vec3(0.36, 0.25, 0.19); cBot = vec3(0.16, 0.11, 0.09); }
  else if (sc == 1) { cTop = vec3(0.66, 0.75, 0.72); cBot = vec3(0.34, 0.41, 0.39); }
  else if (sc == 2) { cTop = vec3(0.34, 0.26, 0.20); cBot = vec3(0.15, 0.11, 0.09); }
  else if (sc == 3) { cTop = vec3(0.19, 0.28, 0.40); cBot = vec3(0.07, 0.11, 0.17); }
  else if (sc == 4 || sc == 8) { cTop = vec3(0.22, 0.19, 0.18); cBot = vec3(0.09, 0.09, 0.11); }
  else if (sc == 5) { cTop = vec3(0.11, 0.17, 0.23); cBot = vec3(0.05, 0.07, 0.10); }
  else if (sc == 6) { cTop = vec3(0.14, 0.20, 0.26); cBot = vec3(0.07, 0.09, 0.13); }
  else if (sc == 7) { cTop = vec3(0.20, 0.13, 0.16); cBot = vec3(0.08, 0.05, 0.08); }
  else if (sc == 9) { cTop = vec3(0.33, 0.41, 0.49); cBot = vec3(0.09, 0.13, 0.18); }

  else if (sc == 10) { cTop=vec3(.53,.36,.25); cBot=vec3(.17,.12,.15); }
  else if (sc == 12) { cTop=vec3(.46,.12,.10); cBot=vec3(.09,.05,.08); }
  else if (sc == 13) { cTop=vec3(.60,.77,.79); cBot=vec3(.26,.42,.47); }
  else if (sc == 16) { cTop=vec3(.86,.47,.35); cBot=vec3(.16,.12,.24); }
  else if (sc == 17) { cTop=vec3(.28,.19,.17); cBot=vec3(.08,.07,.11); }
  else if (sc == 18) { cTop=vec3(.11,.22,.37); cBot=vec3(.04,.08,.15); }
  else if (sc == 19) { cTop=vec3(.24,.13,.22); cBot=vec3(.08,.06,.11); }

  vec3 c = mix(cBot, cTop, smoothstep(0.08, 0.92, uv.y));

  // Architectural window / room framing in Fable ink-and-tone style
  if (sc == 0 || sc == 11) {
    // Warm kitchen tiles, cabinet line, dusk window, and steaming soup pot
    vec2 tile = abs(fract(p * vec2(7.0, 9.0)) - 0.5);
    float grout = 1.0 - smoothstep(0.45, 0.49, max(tile.x, tile.y));
    c *= 0.94 + 0.06 * grout;
    float win = box2(p - vec2(-0.19, 0.16), vec2(0.14, 0.20), 0.01);
    c = mix(c, vec3(0.20, 0.27, 0.35), 1.0 - smoothstep(0.0, 0.012, win));
    if (abs(win) < 0.008) c = vec3(0.12, 0.09, 0.07);
    if (uv.y < 0.28) c = mix(c, vec3(0.28, 0.19, 0.14), 0.85);
    // Rising soup steam curls on kitchen side
    for (int i = 0; i < 3; i++) {
      float k = float(i), sy = uv.y - 0.22;
      if (sy > 0.0 && sy < 0.45) {
        float sx = 0.26 + 0.03 * k + 0.022 * sin(sy * 18.0 - t * 1.8 + k * 1.7);
        float wisp = exp(-pow((uv.x - sx) / (0.025 + sy * 0.08), 2.0)) * (1.0 - sy / 0.45);
        c += vec3(0.22, 0.20, 0.18) * wisp * 0.42;
      }
    }
    if (sc == 11) {
      float pendant=length((uv-vec2(.77,.86))/vec2(.095,.050));
      c+=vec3(.48,.30,.12)*exp(-1.6*pendant);
      if (pendant<1. && uv.y>.855) c=vec3(.77,.54,.27);
      if (uv.y>.902 && abs(uv.x-.77)<.002) c*=.46;
      if (uv.y<.23) c=mix(vec3(.35,.19,.11),vec3(.45,.26,.17),.5+.5*sin(uv.y*280.+uv.x*4.));
    }
  } else if (sc == 1) {
    // Sunlit winter balcony glass, warm aired quilt, and green scallions in pot
    float rail = abs(uv.y - 0.34);
    float skyPane = smoothstep(0.34, 0.36, uv.y);
    c = mix(c, vec3(0.77, 0.85, 0.83), skyPane * 0.55);
    if (rail < 0.010 || abs(p.x + 0.18) < 0.009) c = vec3(0.26, 0.25, 0.23);
    float quilt = box2(p - vec2(0.22, 0.06), vec2(0.16, 0.24), 0.02);
    c = mix(c, vec3(0.84, 0.62, 0.56), (1.0 - smoothstep(0.0, 0.015, quilt)) * 0.72);
    float pot = box2(p - vec2(-0.20, -0.20), vec2(0.07, 0.06), 0.01);
    c = mix(c, vec3(0.55, 0.35, 0.24), 1.0 - smoothstep(0.0, 0.01, pot));
    for (int i = 0; i < 4; i++) {
      float fi = float(i) - 1.5;
      float stalk = abs(p.x + 0.20 + fi * 0.018 - 0.008 * sin(t * 1.6 + fi) * max(0.0, p.y + 0.14));
      if (p.y > -0.15 && p.y < 0.02 && stalk < 0.006) c = vec3(0.32, 0.54, 0.34);
    }
  } else if (sc == 2) {
    // Convention corridor with warm ceiling pools & blue directional sign
    for (int i = -1; i <= 1; i++) {
      float lx = float(i) * 0.22;
      float lamp = exp(-18.0 * length(p - vec2(lx, 0.36)));
      c += vec3(0.45, 0.34, 0.18) * lamp;
    }
    float signBox = box2(p - vec2(0.17, 0.24), vec2(0.11, 0.045), 0.006);
    c = mix(c, vec3(0.16, 0.38, 0.62), 1.0 - smoothstep(0.0, 0.008, signBox));
  } else if (sc == 3) {
    // Barcelona Port Vell dusk horizon, green harbor beacon & rippling water
    if (uv.y < 0.42) {
      float wave = sin(uv.y * 130.0 + t * 2.4 + sin(uv.x * 18.0)) * 0.5 + 0.5;
      c = mix(vec3(0.05, 0.09, 0.14), vec3(0.14, 0.24, 0.32), wave * 0.35);
      float refl = exp(-28.0 * abs(p.x - 0.16)) * (0.4 + 0.3 * wave);
      c += vec3(0.28, 0.72, 0.56) * refl * 0.45;
    } else {
      float beacon = exp(-55.0 * length(p - vec2(0.16, 0.02)));
      c += vec3(0.32, 0.88, 0.66) * beacon * 0.75;
    }
  } else if (sc == 10) {
    // Outward door frames converge on the end of the Horseshoe hallway.
    float depth=abs(uv.x-.27);
    float wallY=.49-depth*.66, ceiling=.49+depth*.95;
    if (uv.y<wallY) c=vec3(.27,.15,.17)+.026*sin((uv.x*22.+uv.y*20.)*3.14);
    if (uv.y>ceiling) c=mix(c,vec3(.63,.44,.32),.5);
    for (int i=0; i<4; i++) {
      float k=pow(.54,float(i)), x=.27+.53*k;
      if (abs(uv.x-x)<.009*k && uv.y>.49-.32*k && uv.y<.49+.35*k) c*=.50;
      vec2 lamp=(uv-vec2(.27-.24*k,.49+.38*k))/k;
      c+=vec3(.84,.52,.21)*exp(-length(lamp)*18.);
      if (box2(lamp,vec2(.014,.040),.007)<0.) c=vec3(1.,.84,.54);
    }
    vec2 machine=uv-vec2(.86,.38);
    if (box2(machine,vec2(.125,.235),.008)<0.) {
      c=mix(vec3(.31,.35,.37),vec3(.71,.71,.64),.5+.5*sin(machine.x*41. + machine.y*.6));
      c+=.012*sin(uv.y*1550.);
      if (box2(machine-vec2(0.,.05),vec2(.089,.084),.005)<0.) c=vec3(.13,.20,.23);
      c+=vec3(.37,.65,.66)*exp(-abs(machine.y-.125)*145.)*step(abs(machine.x),.09);
      if (abs(machine.y+.134)<.016) c*=.55+.3*cos(machine.x*260.);
    }
  } else if (sc == 14) {
    // Intersect the upward-facing laptop ray with the wall and the fan's horizontal plane.
    vec3 ro=vec3(0.,.91,1.7), rd=normalize(vec3(p.x,p.y+.36,-1.25));
    float wall=(-2.6-ro.z)/rd.z;
    vec3 w=ro+rd*wall;
    c=mix(vec3(.52,.55,.55),vec3(.80,.77,.70),smoothstep(-1.,2.6,w.x+.3*w.y));
    if(w.y>2.65) c=mix(vec3(.87,.84,.77),vec3(.72,.71,.67),.36+.12*p.x);
    c*=.97+.03*smoothstep(.0,.08,abs(w.y-2.65));
    if(w.y<2.65 && w.x< -1.56) {
      c*=.83;
      if(w.x> -2.53 && w.y<2.12) c=mix(vec3(.40,.36,.32),vec3(.54,.48,.41),.55+.25*sin(w.x*42.));
      if(abs(w.y-2.13)<.027 || abs(w.x+1.57)<.03) c*=.73;
    }
    if(rd.y>.02) {
      vec2 f=(ro+rd*((2.46-ro.y)/rd.y)).xz-vec2(-.61,-1.43);
      float angle=t*2.2, co=cos(angle), si=sin(angle);
      vec2 blade=mat2(co,-si,si,co)*f;
      for(int k=0;k<3;k++) {
        float taper=clamp(blade.x/.79,0.,1.);
        float d=box2(blade-vec2(.43,.037*taper),vec2(.36,.052+.041*taper),.035);
        vec3 wood=mix(vec3(.35,.24,.17),vec3(.54,.39,.26),.5+.5*sin(blade.y*145.+blade.x*5.));
        c=mix(c,wood,1.-smoothstep(-.005,.009,d));
        blade=mat2(-.5,.8660254,-.8660254,-.5)*blade;
      }
      c=mix(c,vec3(.33,.30,.27)+.13*(1.-smoothstep(.02,.10,length(f))),1.-smoothstep(.091,.105,length(f)));
    }
  } else if (sc == 15) {
    float slat=smoothstep(.28,.46,fract((p.x*.25+p.y)*12.));
    c=mix(vec3(.47,.39,.30),vec3(.73,.64,.47),slat*.45+uv.x*.22);
    float cushion=box2(vec2(p.x,uv.y+.02),vec2(2.,.35),.09);
    c=mix(c,vec3(.34,.225,.17)+.018*cos(p.x*220.),1.-smoothstep(.0,.018,cushion));
  } else if (sc == 12) {
    vec2 lamp=(uv-vec2(.18,.81))/vec2(.10,.055);
    c+=vec3(.72,.19,.035)*exp(-length(lamp)*.85);
    for (int i=0;i<3;i++) {
      float x=.71+.093*float(i)+.010*sin(uv.y*6.+float(i));
      if (abs(uv.x-x)<.023 && uv.y>.44+.055*float(i)) {
        c*=.43;
        if (abs(uv.x-x)>.016 && fract(uv.y*54.)>.48) c+=vec3(.41,.17,.08);
      }
    }
  } else if (sc == 13) {
    if (uv.y<.40) c=vec3(.16,.43,.51)+.035*sin(uv.y*130.+sin(uv.x*25.)+t);
    for (int i=0;i<5;i++) {
      float x=.08+.174*float(i);
      if (uv.y>.40 && uv.y<.70+.14*sin(float(i)*4.) && abs(uv.x-x)<.0025) c=vec3(.79,.79,.73);
      if (box2(uv-vec2(x,.391),vec2(.072,.010),.009)<0.) c=vec3(.76,.75,.65);
    }
  } else if (sc == 9) {
    // Rounded aircraft window and inked seat seams; same cel-wash vocabulary.
    float win = box2(p - vec2(-0.21, 0.15), vec2(0.105, 0.17), 0.08);
    vec3 dawn = mix(vec3(0.88, 0.66, 0.50), vec3(0.49, 0.72, 0.86), smoothstep(-0.02, 0.30, p.y));
    c = mix(c, dawn, 1.0 - smoothstep(0.0, 0.008, win));
    if (abs(win) < 0.008) c = vec3(0.11, 0.16, 0.21);
    float seam = abs(p.x - 0.23 + 0.018 * sin(p.y * 4.0));
    if (seam < 0.004 && p.y < 0.28) c *= 0.55;
  } else if (sc == 16) {
    // Santa Monica Pier golden-violet Pacific sunset, shimmering waves & glowing Ferris wheel
    float horizon = 0.43;
    if (uv.y > horizon) {
      float sunGlow = exp(-7.5 * length(p - vec2(-0.18, 0.06)));
      c += vec3(0.95, 0.58, 0.28) * sunGlow * 0.55;
      // Pacific Park Ferris wheel slowly turning in twilight
      vec2 wc = p - vec2(0.19, 0.14);
      float wr = length(wc);
      float rimGlow = exp(-95.0 * abs(wr - 0.125));
      c += vec3(1.0, 0.78, 0.42) * rimGlow * 0.85;
      if (wr < 0.128) {
        float ang = atan(wc.y, wc.x) + t * 0.22;
        float spoke = abs(sin(ang * 6.0)) * wr;
        if (spoke < 0.0035) c = mix(c, vec3(0.96, 0.74, 0.48), 0.65);
      }
      for (int i = 0; i < 12; i++) {
        float a = float(i) * 0.523598 + t * 0.22;
        vec2 gondola = wc - 0.125 * vec2(cos(a), sin(a));
        c += vec3(1.0, 0.52 + 0.35 * sin(float(i) * 1.7 + t * 2.0), 0.72) * exp(-260.0 * length(gondola)) * 0.75;
      }
    } else {
      float wave = 0.5 + 0.5 * sin(uv.y * 145.0 + t * 2.8 + sin(uv.x * 22.0));
      c = mix(vec3(0.09, 0.09, 0.18), vec3(0.32, 0.20, 0.34), wave * 0.45);
      float sunPath = exp(-14.0 * abs(p.x + 0.18)) * (0.45 + 0.45 * wave);
      c += vec3(0.96, 0.54, 0.28) * sunPath * 0.55;
    }
    // Wooden pier railing
    if (abs(uv.y - 0.27) < 0.011 || (uv.y < 0.27 && abs(fract(p.x * 9.0) - 0.5) < 0.045)) {
      c = mix(c, vec3(0.18, 0.12, 0.11), 0.86);
    }
  } else if (sc == 17) {
    // Boutique hotel corridor / room at 01:10 AM: warm brass sconce + Manhattan night window bokeh
    float win = box2(p - vec2(-0.17, 0.12), vec2(0.15, 0.26), 0.008);
    if (win < 0.0) {
      vec3 nightSky = mix(vec3(0.04, 0.06, 0.12), vec3(0.10, 0.15, 0.26), uv.y);
      for (int i = 0; i < 9; i++) {
        float fi = float(i);
        vec2 bp = vec2(-0.27 + mod(fi * 0.073, 0.22), -0.06 + mod(fi * 0.117, 0.34));
        float orb = exp(-95.0 * length(p - bp));
        vec3 bcol = mod(fi, 2.0) < 0.5 ? vec3(1.0, 0.76, 0.42) : vec3(0.48, 0.78, 1.0);
        nightSky += bcol * orb * (0.55 + 0.25 * sin(t * 1.8 + fi));
      }
      c = nightSky;
    }
    if (abs(win) < 0.007) c = vec3(0.14, 0.10, 0.09);
    float sconce = exp(-12.0 * length(p - vec2(0.21, 0.26)));
    c += vec3(0.72, 0.46, 0.22) * sconce * 0.75;
    if (box2(p - vec2(0.21, 0.27), vec2(0.022, 0.042), 0.006) < 0.0) c = vec3(1.0, 0.86, 0.62);
  } else if (sc == 18) {
    // MARKETDESK LIVE NY financial broadcast studio: sapphire LED skyline wall + live chart bars + anchor desk
    float gridX = smoothstep(0.96, 1.0, cos(p.x * 78.0));
    float gridY = smoothstep(0.96, 1.0, cos(uv.y * 54.0));
    c += vec3(0.06, 0.16, 0.30) * max(gridX, gridY) * 0.45;
    // Animated market candlestick / skyline bars on rear studio glass
    for (int i = 0; i < 11; i++) {
      float fi = float(i);
      float bx = -0.30 + fi * 0.062;
      float bh = 0.10 + 0.16 * (0.5 + 0.5 * sin(fi * 1.9 + t * 0.7));
      if (abs(p.x - bx) < 0.016 && uv.y > 0.36 && uv.y < 0.36 + bh) {
        c += (mod(fi, 3.0) < 1.0 ? vec3(0.18, 0.72, 0.58) : vec3(0.20, 0.52, 0.92)) * 0.38;
      }
    }
    float sweep = exp(-18.0 * abs(p.x + 0.25 * sin(t * 0.45) - (uv.y - 0.5) * 0.4));
    c += vec3(0.18, 0.42, 0.72) * sweep * 0.28;
    if (uv.y < 0.22) {
      c = mix(vec3(0.08, 0.13, 0.22), vec3(0.18, 0.30, 0.48), smoothstep(0.16, 0.22, uv.y));
      if (abs(uv.y - 0.215) < 0.005) c = vec3(0.42, 0.76, 1.0);
    }
  } else if (sc == 19) {
    // Lower East Side Manhattan rooftop cocktail bar: warm Edison string lights + neon city bokeh
    for (int i = 0; i < 10; i++) {
      float fi = float(i);
      vec2 bp = vec2(-0.30 + mod(fi * 0.089, 0.60), 0.34 + mod(fi * 0.093, 0.36));
      float bokeh = exp(-68.0 * length(p - bp));
      vec3 neon = mod(fi, 3.0) < 1.0 ? vec3(0.98, 0.42, 0.58) : mod(fi, 3.0) < 2.0 ? vec3(1.0, 0.72, 0.34) : vec3(0.42, 0.72, 0.98);
      c += neon * bokeh * (0.45 + 0.25 * sin(t * 2.2 + fi * 1.3));
    }
    // Overhead draped string lights swaying gently in the rooftop breeze
    float sag = 0.84 - 0.07 * (1.0 - pow((uv.x - 0.5) * 2.0, 2.0)) + 0.008 * sin(t * 1.7 + uv.x * 5.0);
    if (abs(uv.y - sag) < 0.003) c = mix(c, vec3(0.14, 0.10, 0.12), 0.8);
    for (int k = 0; k < 6; k++) {
      float lx = 0.10 + float(k) * 0.16;
      float ly = 0.84 - 0.07 * (1.0 - pow((lx - 0.5) * 2.0, 2.0)) + 0.008 * sin(t * 1.7 + lx * 5.0) - 0.015;
      vec2 bulb = (uv - vec2(lx, ly)) * vec2(aspect, 1.0);
      c += vec3(1.0, 0.78, 0.42) * exp(-95.0 * length(bulb)) * 0.92;
      if (length(bulb) < 0.011) c = vec3(1.0, 0.95, 0.80);
    }
    if (uv.y < 0.20) c = mix(c, vec3(0.24, 0.14, 0.12), 0.82);
  } else {
    // Rain-streaked glass / neon blinds / dual-monitor glow
    if (sc == 7) {
      float slats = smoothstep(0.35, 0.65, fract(uv.y * 18.0));
      float pulse = 0.55 + 0.45 * sin(t * 3.4) * smoothstep(0.2, 0.8, sin(t * 0.9));
      c += vec3(0.52, 0.14, 0.16) * slats * pulse * smoothstep(0.2, 0.85, uv.x) * 0.55;
    } else if (sc == 6) {
      float mon = box2(p - vec2(rear ? 0.0 : -0.14, 0.06), vec2(0.20, 0.13), 0.01);
      c += vec3(0.16, 0.36, 0.42) * (1.0 - smoothstep(-0.02, 0.08, mon)) * 0.65;
      if (rear) {
        float bowl = length((p - vec2(0.02, -0.18)) / vec2(0.13, 0.07));
        c = mix(c, vec3(0.82, 0.78, 0.70), 1.0 - smoothstep(0.92, 1.02, bowl));
      }
    } else {
      vec2 rg = uv * vec2(34.0, 3.5);
      float drop = fract(rg.y + t * 0.22 + hash(vec2(floor(rg.x), 7.0)));
      float streak = (1.0 - smoothstep(0.04, 0.18, abs(fract(rg.x) - 0.5))) * smoothstep(0.55, 0.95, drop);
      c += vec3(0.22, 0.30, 0.36) * streak * 0.35;
      if (sc == 5 && rear) {
        float blueSign = box2(p - vec2(0.02, 0.12), vec2(0.18, 0.07), 0.01);
        c = mix(c, vec3(0.14, 0.40, 0.68), 1.0 - smoothstep(0.0, 0.012, blueSign));
      }
    }
  }

  // Portrait background defocus wash when enabled
  if (uCam.z > 0.5 && !rear) {
    c = mix(c, mix(cBot, cTop, 0.52), 0.35);
  }
  if (sc==14) c *= .92+.08*smoothstep(-.18,.18,cos(3.*atan(p.y-.37,p.x+.12)-6.6*t));
  float stroke = hash(floor(vec2(uv.x*63.+uv.y*13.,uv.y*259.)));
  c *= .965+.065*stroke;
  float vig = 1.0 - 0.18 * dot(vUv - 0.5, vUv - 0.5);
  float grain = (hash(gl_FragCoord.xy + floor(t * 24.0)) - 0.5) * (0.010 + 0.018 * (1.0 - sig));
  oCol = vec4(clamp(c * vig + grain, 0.0, 1.0), 1.0);
}`;

// Pass 2: 5.2 Fable SDF Raymarched 3D Bust (colour + geometry buffers for the Ink pass)
const FIG_FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
layout(location = 0) out vec4 oCol;
layout(location = 1) out vec4 oGeo;

uniform vec4 uView;    // cx, cy, halfH, aspect
uniform vec3 uLight, uBounce;
uniform float uRim, uLine, uTired, uClock, uWipe;
uniform vec2 uRes;
uniform vec3 uSkin, uHair, uCloth, uAccent;
uniform vec4 uKind;    // hair, outfit, accessory, build
uniform vec4 uFace;    // propId, jawW, browTilt, partSide
uniform vec4 uPose;    // bodyYaw, headYaw, headPitch, lean
uniform vec4 uAnim;    // breath, blink, talk, smile

mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
float smin(float a, float b, float k) { float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0); return mix(b, a, h) - k * h * (1.0 - h); }
float smax(float a, float b, float k) { return -smin(-a, -b, k); }
float sdEll(vec3 p, vec3 r) { float k0 = length(p / r), k1 = length(p / (r * r)); return k0 * (k0 - 1.0) / max(k1, 1e-4); }
float sdCap(vec3 p, vec3 a, vec3 b, float r) { vec3 pa = p - a, ba = b - a; return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0)) - r; }
float sdSeg(vec2 p, vec2 a, vec2 b) { vec2 pa = p - a, ba = b - a; return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0)); }
float sdTorus(vec3 p, float R, float r) { return length(vec2(length(p.xz) - R, p.y)) - r; }
float sdBox2(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }

float gM, gShade, gLift;
vec3 gH, gB;
const vec3 PIV = vec3(0.0, 0.36, -0.03);
const float BOUND = 0.72;
const float CAM = 3.8;

void pick(inout float d, float e, float m) { if (e < d) { d = e; gM = m; } }

${BEAUTY_GLSL}

float map(vec3 p) {
  p.yz = rot(0.06) * p.yz;
  p.zy += vec2(-0.12, 0.04) * uPose.w * (p.y + 0.45);
  vec3 b = p;
  b.xz = rot(uPose.x) * b.xz;
  b.y -= uAnim.x * 0.007;
  gB = b;

  vec3 h = b - PIV;
  h.xz = rot(uPose.y) * h.xz;
  h.yz = rot(uPose.z) * h.yz;
  h += PIV;
  gH = h;
  if (uBeauty > .5) {
    float d=beautyMap(b,h);
    if (uFace.x > 2.5) {
      vec3 can=b-vec3(.167,-.042+.011*uAnim.x,.212);
      float body=max(length(can.xz)-.045,abs(can.y)-.080);
      if (uFace.x < 3.5) {
        body=max(body,-max(length(can.xz)-.038,abs(can.y-.08)-.044));
        vec3 handle=can-vec3(.055,.008,0.);
        body=min(body,length(vec2(length(handle.xy/vec2(.84,1.))-.028,handle.z))-.005);
      }
      float rim=sdTorus(can-vec3(0.,.08,0.),.042,.003);
      pick(d,min(body,rim),11.);
      float palm=sdEll(can-vec3(.032,-.025,-.032),vec3(.049,.057,.037));
      palm=smin(palm,sdCap(b,vec3(.277,-.22,.035),vec3(.199,-.088,.192),.035),.021);
      pick(d,palm,1.);
      for (int i=0;i<3;i++) {
        float y=-.032+float(i)*.018;
        pick(d,sdCap(can,vec3(.049,y,.001),vec3(.022,y+.002,.039),.008),1.);
      }
    }
    return d;
  }
  float build = uKind.w, sw = 0.34 + 0.035 * build;
  vec3 ba = vec3(abs(b.x), b.y, b.z);
  float sh = sdEll(b - vec3(0.0, 0.03, -0.02), vec3(sw + 0.03, 0.105, 0.155 + 0.015 * build));
  float chest = sdEll(b - vec3(0.0, -0.34, 0.0), vec3(0.28 + 0.035 * build, 0.48, 0.185 + 0.02 * build));
  float arms = sdCap(ba, vec3(sw, 0.0, -0.02), vec3(sw + 0.055, -0.58, 0.02), 0.084 + 0.01 * build);
  float torso = smin(smin(sh, chest, 0.10), arms, 0.075);

  if (uKind.y < 0.5) torso = smin(torso, sdTorus(b - vec3(0.0, 0.138, -0.035), 0.098, 0.017), 0.02);
  else if (uKind.y < 1.5) torso = smin(smin(torso, sdTorus(b - vec3(0.0, 0.152, -0.03), 0.112, 0.035), 0.03),
                                       sdEll(b - vec3(0.0, 0.15, -0.15), vec3(0.195, 0.10, 0.11)), 0.06);
  else torso = smin(torso, sdTorus(b - vec3(0.0, 0.15, -0.035), 0.098, 0.021), 0.016);

  float neck = sdCap(b, vec3(0.0, 0.10, -0.035), vec3(0.0, 0.40, -0.015), 0.078 + 0.009 * build);

  vec3 he = vec3(abs(h.x), h.y, h.z);

  float head = smin(
    sdEll(h - vec3(0.0, 0.62, -0.008), vec3(0.168, 0.20, 0.196)),
    sdEll(h - vec3(0.0, 0.505, 0.028), vec3(0.145 + 0.012 * uFace.y, 0.146, 0.152)),
    0.07
  );
  head = smin(head, length(h - vec3(0.0, 0.392, 0.104)) - 0.058, 0.07);
  head = smin(head, sdEll(h - vec3(0.0, 0.510, 0.174), vec3(0.017, 0.039, 0.029)), 0.042);
  head = smin(head, sdEll(he - vec3(0.166, 0.565, -0.012), vec3(0.022, 0.048, 0.030)), 0.012);

  // Slice the jaw just below the zygomatic arch, rounding only the cut's edge.
  float jawPlane = dot(vec3(he.x, .526-h.y, h.z-.045), normalize(vec3(.81,.54,.22))) - (.167+.014*uFace.y);
  head = max(head, jawPlane);
  head = smin(head, sdCap(he,vec3(.068,.549,.132),vec3(.116,.544,.087),.026),.012);
  float skin = smin(head, neck, 0.045);
  float d = smin(skin, torso, 0.04);
  gM = torso < skin ? 3.0 : 1.0;

  // Stylized sculpted hair silhouettes
  float hs = uKind.x, side = uFace.w, front = smoothstep(0.02, 0.15, h.z);
  float line = 0.614 + 0.48 * h.z;
  vec3 hc = vec3(0.0, 0.634, -0.016), hr = vec3(0.181, 0.223, 0.213);
  float burn = sdCap(he, vec3(0.160, 0.63, 0.035), vec3(0.158, 0.555, 0.05), 0.015);
  float hair;
  if (hs < 0.5) {
    line += 0.028 * smoothstep(0.07, 0.135, he.x) * front;
    hair = smin(smax(sdEll(h - hc, hr), line - h.y, 0.01), sdEll(h - vec3(0.02 * side, 0.795, 0.105), vec3(0.122, 0.054, 0.086)), 0.05);
    hair = smin(hair, burn, 0.02);
  } else if (hs < 1.5) {
    line -= 0.08 * smoothstep(-0.13, 0.13, h.x * side) * front;
    hair = smin(smax(sdEll(h - hc, hr + vec3(0.006, 0.014, 0.008)), line - h.y, 0.018), sdEll(h - vec3(0.05 * side, 0.79, 0.085), vec3(0.13, 0.056, 0.108)), 0.058);
    hair = smin(hair, burn, 0.02);
  } else if (hs < 3.5) {
    // Soft tied-back bun (Mom)
    line -= 0.035 * smoothstep(0.03, 0.14, he.x) * front;
    hair = smin(smax(sdEll(h - hc, hr + vec3(0.004, 0.006, 0.004)), line - h.y, 0.016), length(h - vec3(0.0, 0.59, -0.215)) - 0.082, 0.035);
  } else {
    // Short bob
    line -= 0.052 * front;
    hair = smin(smax(sdEll(h - hc, hr + vec3(0.013, 0.012, 0.010)), line - h.y, 0.016),
                max(max(sdEll(h - vec3(0.0, 0.535, -0.028), vec3(0.210, 0.225, 0.196)), h.z - 0.088), 0.395 - h.y), 0.04);
  }
  pick(d, hair, 2.0);

  // Thin-rim glasses for Arron and Dad
  if (uKind.z > 1.5) {
    vec3 q = he - vec3(0.070, 0.578, 0.182);
    float lens = sdBox2(q.xy, vec2(0.048, 0.030), 0.014);
    float rim = max(abs(lens) - 0.0022, abs(q.z) - 0.006) - 0.0018;
    rim = min(rim, sdCap(h, vec3(-0.022, 0.588, 0.185), vec3(0.022, 0.588, 0.185), 0.0038));
    pick(d, rim, 15.0);
  }

  // Stylized diegetic prop in hand (coffee cup / teacup / ladle bowl)
  if (uFace.x > 0.5) {
    vec3 cp = b - vec3(uFace.x > 1.5 && uFace.x < 2.5 ? 0.21 : -0.17, -0.08 + 0.012 * uAnim.x, 0.24);
    float cupR = uFace.x > 2.5 ? 0.052 : 0.066;
    float cupH = uFace.x > 1.5 && uFace.x < 2.5 ? 0.095 : 0.058;
    float cup = max(length(cp.xz) - cupR - 0.12 * cp.y, abs(cp.y) - cupH);
    float hand = sdEll(cp - vec3(0.035, -0.02, -0.02), vec3(0.052, 0.042, 0.048));
    pick(d, cup, 11.0);
    pick(d, hand, 1.0);
  }
  if (uWipe>.01) {
    vec3 wrist=mix(vec3(.27,-.10,.15),vec3(.13,.492,.195),uWipe);
    vec3 elbow=vec3(.305,-.12+.12*uWipe,.135);
    pick(d,sdCap(b,elbow,wrist,.038),3.);
    pick(d,sdEll(b-wrist,vec3(.030,.044,.024)),13.);
    pick(d,sdCap(b,wrist,wrist+vec3(-.029,.042,.006),.009),13.);
  }
  return d;
}

vec4 look(vec3 n) {
  vec3 h = gH, b = gB, he = vec3(abs(h.x), h.y, h.z);
  if (uBeauty > .5) {
    if (gM == 11.) {
      gShade=1.; gLift=.55;
      vec3 silver=mix(vec3(.50,.62,.65),vec3(.88,.90,.85),smoothstep(-.3,.7,n.x));
      if (uFace.x<3.5) silver=vec3(.62,.76,.69);
      else if (abs(b.y+.042-.011*uAnim.x)<.019) silver=vec3(.38,.60,.59);
      return vec4(silver,11.);
    }
    return beautyLook(h,b,n,uAnim.y,uAnim.z,uAnim.w);
  }
  float m = gM;
  vec3 c = uCloth;
  gShade = 1.0;
  gLift = 0.0;

  if (m < 1.5) {
    c = uSkin;
    if (h.y < 0.372 && length(h - vec3(0.0, 0.392, 0.104)) > 0.080) gShade = smoothstep(0.31, 0.225, h.y);
    if (h.z > 0.02 && h.y > 0.345) {
      // Crisp 5.2 Fable ink-drawn eyes, brows, and clean stylized mouth (never photorealistic teeth!)
      if(uTired>.5) {
        float eyeBag=exp(-dot(pow(abs(he.xy-vec2(.066,.55))/vec2(.043,.014),vec2(2.)),vec2(1.)));
        float beard=(1.-smoothstep(.41,.485,h.y)) * smoothstep(.345,.38,h.y);
        float stubble=fract(sin(dot(floor(h.xy*1000.),vec2(12.13,78.19)))*4375.3);
        c=mix(c,vec3(.33,.25,.24),.54*eyeBag+.45*beard*(.63+.37*stubble));
      }
      vec2 lid=he.xy-vec2(.067,.576);
      float eyeH=mix(mix(.011,.008,uTired),.0018,uAnim.y);
      float taper=max(0.,1.-pow(abs(lid.x/.030),1.5));
      float aperture=(1.-smoothstep(.026,.032,abs(lid.x)))*(1.-smoothstep(eyeH*taper,eyeH*taper+.002,abs(lid.y)));
      c=mix(c,vec3(.77,.72,.63),aperture);
      float iris=1.-smoothstep(.009,.012,length(lid-vec2(-.002,0.)));
      float lash=(1.-smoothstep(.001,.003,abs(lid.y-eyeH*taper)))*(1.-smoothstep(.025,.032,abs(lid.x)));
      float eye=max(aperture*iris,lash*.80);
      float cheekCut=smoothstep(.053,.114,he.x)*smoothstep(.43,.49,h.y)*(1.-smoothstep(.515,.533,h.y+.16*he.x));
      c*=mix(vec3(1.),vec3(.84,.80,.79),cheekCut);
      float browTilt = uFace.z;
      float brow = smoothstep(0.0068, 0.0036, sdSeg(he.xy, vec2(0.039, 0.625 + 0.008 * browTilt), vec2(0.099, 0.627 - 0.008 * browTilt)));
      float smileLift = 0.006 * uAnim.w + (uKind.y > 8.5 ? .006 : 0.);
      float talkOpen = 0.011 * uAnim.z;
      float mouthLine = sdSeg(h.xy, vec2(-0.027, 0.430 + smileLift), vec2(0.0, 0.427 - talkOpen * 0.35));
      mouthLine = min(mouthLine, sdSeg(h.xy, vec2(0.0, 0.427 - talkOpen * 0.35), vec2(0.027, 0.430 + smileLift)));
      float mouth = smoothstep(0.0052, 0.0024, mouthLine);
      if (talkOpen > 0.0025) {
        float oval = length((h.xy - vec2(0.0, 0.426)) / vec2(0.020, 0.004 + talkOpen));
        mouth = max(mouth, smoothstep(1.12, 0.82, oval) * 0.85);
      }
      c = mix(c, vec3(0.11, 0.08, 0.07), max(eye, max(brow * 0.82, mouth * 0.76)));
    }
  } else if (m < 2.5) {
    c = uHair;
    gLift = 0.38;
  } else if (m < 3.5) {
    float k = uKind.y, front = step(0.0, b.z);
    vec2 q = vec2(abs(b.x), b.y);
    float ring = length(vec2(length(b.xz - vec2(0.0, -0.035)) - 0.098, b.y - 0.142));
    if (k < 0.5) {
      if (ring < 0.024) { c = uCloth * 0.82; m = 9.0; }
    } else if (k < 1.5) {
      float cord = min(sdSeg(q, vec2(0.042, 0.115), vec2(0.048, -0.10)), length(q - vec2(0.048, -0.112)) - 0.006);
      if (front > 0.5 && cord < 0.0075) { c = uAccent; m = 9.0; }
    } else if (k < 2.5) {
      // Trench coat lapel over dark knit
      float w = 0.095 * clamp((b.y + 0.30) / 0.45, 0.0, 1.0);
      if (front > 0.5 && q.x < w) { c = uAccent; m = 7.0; }
      else if (front > 0.5 && q.x < w + 0.055) { c = uCloth * 1.08; m = 9.0; }
    } else if (k < 3.5) {
      // Cardigan / stand-collar jacket
      float w = 0.068 * clamp((b.y + 0.05) / 0.22, 0.0, 1.0);
      if (front > 0.5 && q.x < w && b.y < 0.14) { c = uAccent; m = 7.0; }
      else if (ring < 0.028) { c = uCloth * 1.12; m = 9.0; }
    } else if (k > 8.5) {
      if ((q.x > .245 && b.y < .03) || (front > .5 && b.y > .035+q.x*1.2)) { c=uAccent; m=7.; }
      else c *= .91+.09*cos(b.x*210.)*cos(b.y*180.);
    } else {
      // Kitchen apron bib & strap over warm knit
      if (front > 0.5 && (b.y < -0.05 && q.x < 0.165 || (q.x > 0.075 && q.x < 0.112 && b.y < 0.13))) {
        c = uAccent; m = 7.0;
      }
    }
  } else if (m==13.) { c=uSkin; } else if (m > 10.5 && m < 11.5) {
    c = vec3(0.92, 0.89, 0.83);
    if (uFace.x > 1.5 && uFace.x < 2.5 && abs(b.y + 0.08) < 0.032) { c = vec3(0.68, 0.49, 0.33); m = 12.0; }
    gLift = 0.22;
  } else {
    c = vec3(0.16, 0.14, 0.13);
  }
  return vec4(c, m);
}

vec3 normalAt(vec3 p) {
  vec2 e = vec2(0.0014, 0.0);
  return normalize(vec3(map(p + e.xyy) - map(p - e.xyy), map(p + e.yxy) - map(p - e.yxy), map(p + e.yyx) - map(p - e.yyx)));
}

void main() {
  vec2 s = (vUv * 2.0 - 1.0) * vec2(uView.z * uView.w, uView.z);
  vec3 ro = vec3(uView.xy, CAM), rd = normalize(vec3(s, -CAM));
  if(uTired>.5) { ro.y-=.46; rd=normalize(rd+vec3(0.,.12,0.)); }
  float inv = -1.0 / rd.z, t0 = (CAM - BOUND) * inv, t1 = (CAM + BOUND) * inv, t = t0, md = 1e3;
  bool hit = false;
  for (int i = 0; i < 46; i++) {
    float d = map(ro + rd * t);
    if (d < 0.0012) { hit = true; break; }
    md = min(md, d);
    t += d * 0.90;
    if (t > t1) break;
  }
  float px = 2.0 * uView.z / uRes.y;
  if (!hit) {
    oCol = vec4(0.0);
    oGeo = vec4(clamp(md / (px * uLine * 2.0), 0.0, 1.0), 0.0, 1.0, 1.0);
    return;
  }
  vec3 p = ro + rd * t, n = normalAt(p);
  map(p);
  vec4 lk = look(n);
  float shade = gShade;
  float lit = dot(n, uLight);
  float tone = max(smoothstep(-0.04, 0.06, lit) * shade, gLift);
  vec3 c = lk.rgb * mix(vec3(.38,.48,.56), vec3(1.09,.95,.79), tone);
  if(uTired>.5) {
    float bladeShadow=cos(3.*atan(gB.y+.2,gB.x+.63)-6.6*uClock);
    c*=.86+.14*smoothstep(-.18,.18,bladeShadow);
  }
  c += lk.rgb * uBounce * 0.16 * smoothstep(0.20, -0.70, n.y);
  c += vec3(.96,.66,.25) * uRim * pow(1.0 - max(dot(n, -rd), 0.0), 3.6) * smoothstep(-0.25, 0.55, n.y);
  float z = clamp((t - t0) / (t1 - t0), 0.0, 0.9999) * 255.0;
  oCol = vec4(clamp(c, 0.0, 1.0), lk.a / 16.0);
  oGeo = vec4(n.xy * 0.5 + 0.5, floor(z) / 255.0, fract(z));
}`;

// Pass 3: Composite the inked 3D figure cleanly over the 3D architectural backdrop
const COMP_FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 o;
uniform sampler2D uRoom, uCol, uGeo;
uniform vec2 uRes;
uniform float uLine;
uniform float uDrawActor;
uniform float uDinnerForeground, uRoomBlur;

vec4 colAt(ivec2 p) { return texelFetch(uCol, clamp(p, ivec2(0), ivec2(uRes) - 1), 0); }
vec4 geoAt(ivec2 p) { return texelFetch(uGeo, clamp(p, ivec2(0), ivec2(uRes) - 1), 0); }

void main() {
  vec3 bg = texture(uRoom, vUv).rgb;
  if (uRoomBlur>.5){
    vec2 px=2.4/uRes;
    bg=.36*bg+.16*(texture(uRoom,vUv+vec2(px.x,0)).rgb+texture(uRoom,vUv-vec2(px.x,0)).rgb+
                    texture(uRoom,vUv+vec2(0,px.y)).rgb+texture(uRoom,vUv-vec2(0,px.y)).rgb);
  }
  if (uDrawActor < 0.5 || (uDinnerForeground>.5 && vUv.y < .32)) {
    o = vec4(bg, 1.0);
    return;
  }
  ivec2 p = ivec2(gl_FragCoord.xy);
  vec4 c = colAt(p), g = geoAt(p);
  vec3 ink = vec3(0.085, 0.065, 0.058);
  float m = floor(c.a * 16.0 + 0.5);
  if (m < 0.5) {
    float aa = 0.28 / uLine;
    float a = (1.0 - smoothstep(0.5 - aa, 0.5 + aa, g.r)) * 0.94;
    o = vec4(mix(bg, ink, a), 1.0);
    return;
  }
  float z = g.b + g.a / 255.0;
  vec3 n = vec3(g.rg * 2.0 - 1.0, 0.0);
  n.z = sqrt(max(1.0 - dot(n.xy, n.xy), 0.0));
  int r = int(max(1.0, floor(uLine * 0.78 + 0.5)));
  float e = 0.0;
  for (int i = 0; i < 4; i++) {
    ivec2 q = p + r * ivec2(i == 0 ? 1 : i == 1 ? -1 : 0, i == 2 ? 1 : i == 3 ? -1 : 0);
    vec4 c2 = colAt(q), g2 = geoAt(q);
    float m2 = floor(c2.a * 16.0 + 0.5);
    if (m2 < 0.5) continue;
    float z2 = g2.b + g2.a / 255.0;
    vec3 n2 = vec3(g2.rg * 2.0 - 1.0, 0.0);
    n2.z = sqrt(max(1.0 - dot(n2.xy, n2.xy), 0.0));
    e = max(e, smoothstep(0.010, 0.022, (z - z2) * max(n.z, 0.25)));
    e = max(e, smoothstep(0.88, 1.22, 1.0 - dot(n, n2)) * 0.82);
    if (m2 > m + 0.5 && m2 < 14.5) e = 1.0;
  }
  o = vec4(mix(c.rgb, ink, e * 0.92), 1.0);
}`;

let gpu = null, attempted = false;
let streams = [{}, {}];

function canvasOf(w, h) {
  const c = globalThis.document?.createElement?.('canvas') ??
    (typeof OffscreenCanvas === 'function' ? new OffscreenCanvas(w, h) : null);
  if (c) { c.width = w; c.height = h; }
  return c;
}

function buildProg(gl, vs, fs) {
  const p = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      const msg = gl.getShaderInfoLog(s);
      gl.deleteShader(s); gl.deleteProgram(p);
      throw new Error(msg || 'FaceTime shader compile failed');
    }
    gl.attachShader(p, s);
    gl.deleteShader(s);
  }
  gl.bindAttribLocation(p, 0, 'aPos');
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
    const msg = gl.getProgramInfoLog(p);
    gl.deleteProgram(p);
    throw new Error(msg || 'FaceTime shader link failed');
  }
  const loc = new Map();
  return {
    p,
    u(name) {
      if (!loc.has(name)) loc.set(name, gl.getUniformLocation(p, name));
      return loc.get(name);
    },
  };
}

function getGPU() {
  if (attempted) return gpu?.available ? gpu : null;
  attempted = true;
  const canvas = canvasOf(2, 2);
  const gl = canvas?.getContext?.('webgl2', {
    alpha: false, antialias: false, depth: false, stencil: false,
    preserveDrawingBuffer: true, powerPreference: 'default',
  });
  if (!gl?.createShader || !gl.getParameter(gl.VERSION)) return null;
  gpu = { canvas, gl, available: false, targets: [null, null] };
  const init = () => {
    try {
      gpu.roomProg = buildProg(gl, VERT, ROOM_FRAG);
      gpu.figProg = buildProg(gl, VERT, FIG_FRAG);
      gpu.compProg = buildProg(gl, VERT, COMP_FRAG);
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.BLEND);
      gpu.available = true;
    } catch (e) {
      console.warn('[facetime-3d]', e.message);
      gpu.available = false;
    }
  };
  canvas.addEventListener?.('webglcontextlost', e => { e.preventDefault?.(); gpu.available = false; streams = [{}, {}]; });
  canvas.addEventListener?.('webglcontextrestored', () => { init(); streams = [{}, {}]; });
  init();
  return gpu.available ? gpu : null;
}

function releaseStreamTarget(gl, t) {
  if (!t) return;
  gl.deleteFramebuffer(t.roomFbo);
  gl.deleteFramebuffer(t.figFbo);
  gl.deleteFramebuffer(t.outFbo);
  gl.deleteTexture(t.roomTex);
  gl.deleteTexture(t.colTex);
  gl.deleteTexture(t.geoTex);
  gl.deleteTexture(t.outTex);
}

function makeTex(gl, w, h, linearFilter = false) {
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  const f = linearFilter ? gl.LINEAR : gl.NEAREST;
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, f);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, f);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  return tex;
}

function ensureStreamTarget(g, slot, w, h) {
  const gl = g.gl, cur = g.targets[slot];
  if (cur && cur.w === w && cur.h === h) return cur;
  releaseStreamTarget(gl, cur);

  const roomTex = makeTex(gl, w, h, true);
  const roomFbo = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, roomFbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, roomTex, 0);

  const colTex = makeTex(gl, w, h, false);
  const geoTex = makeTex(gl, w, h, false);
  const figFbo = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, figFbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, colTex, 0);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, geoTex, 0);
  gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);

  const outTex = makeTex(gl, w, h, true);
  const outFbo = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, outFbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, outTex, 0);

  const next = { w, h, roomTex, roomFbo, colTex, geoTex, figFbo, outTex, outFbo };
  g.targets[slot] = next;
  return next;
}

function drawGL(g, slot, w, h, aspect, t, scene, rear, blur, signal, rig, pose, redraw, guest, room) {
  const gl = g.gl;
  if (g.canvas.width < w) g.canvas.width = w;
  if (g.canvas.height < h) g.canvas.height = h;
  const target = ensureStreamTarget(g, slot, w, h);

  if (redraw) {
    // 1. Room pass
    if(room) {
      target.setContext ??= canvasOf(w,h).getContext('2d');
      const c=target.setContext;
      room(c,w,h,t,0,{x:pose.pan*3,y:pose.rise*3});
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);
      gl.bindTexture(gl.TEXTURE_2D,target.roomTex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
      gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,c.canvas);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
    } else {
      gl.bindFramebuffer(gl.FRAMEBUFFER, target.roomFbo);
      gl.viewport(0, 0, w, h);
      gl.useProgram(g.roomProg.p);
      gl.uniform4f(g.roomProg.u('uMeta'), scene, aspect, t, signal);
      gl.uniform4f(g.roomProg.u('uCam'), pose.pan, pose.rise, blur ? 1 : 0, rear ? 1 : 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    // 2. 3D Ink-Sketch Figure pass (unless rear camera)
    const linePx = clamp(h / 240, 1, 1.5);
    function drawActor(actor, cx, cy, halfH, yaw, talk) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, target.figFbo);
      gl.viewport(0, 0, w, h);
      gl.useProgram(g.figProg.p);
      gl.uniform4f(g.figProg.u('uView'), cx + pose.pan * 0.4, cy + pose.rise * 0.4, halfH, aspect);
      gl.uniform3fv(g.figProg.u('uLight'), norm([actor.light[0]*2.65,actor.light[1]*.72,actor.light[2]*.63]));
      gl.uniform3fv(g.figProg.u('uBounce'), actor.bounce);
      gl.uniform1f(g.figProg.u('uRim'), actor.rim);
      gl.uniform1f(g.figProg.u('uLine'), linePx);
      gl.uniform1f(g.figProg.u('uClock'), t);
      gl.uniform1f(g.figProg.u('uWipe'),scene===22 && actor===dad ? Math.max(0,Math.cos(t*.81))**3 : 0);
      gl.uniform2f(g.figProg.u('uRes'), w, h);
      gl.uniform3fv(g.figProg.u('uSkin'), actor.skin);
      gl.uniform3fv(g.figProg.u('uHair'), actor.hair);
      gl.uniform3fv(g.figProg.u('uCloth'), actor.cloth);
      gl.uniform3fv(g.figProg.u('uAccent'), actor.accent);
      gl.uniform1f(g.figProg.u('uTired'), actor.tired ? 1 : 0);
      gl.uniform1f(g.figProg.u('uBeauty'), actor.beauty ? 1 : 0);
      gl.uniform4fv(g.figProg.u('uKind'), actor.kind);
      gl.uniform4f(g.figProg.u('uFace'), actor.prop, actor.face[1], pose.brow + actor.face[2], actor.face[3]);
      gl.uniform4f(g.figProg.u('uPose'), yaw-pose.bodyYaw, -pose.headYaw, pose.headPitch, pose.lean);
      gl.uniform4f(g.figProg.u('uAnim'), pose.breath, pose.blink, talk, pose.smile);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    function composite() {
      // 3. Ink outline & composite pass
      gl.bindFramebuffer(gl.FRAMEBUFFER, target.outFbo);
      gl.viewport(0, 0, w, h);
      gl.useProgram(g.compProg.p);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, target.roomTex); gl.uniform1i(g.compProg.u('uRoom'), 0);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, target.colTex);  gl.uniform1i(g.compProg.u('uCol'), 1);
      gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, target.geoTex);  gl.uniform1i(g.compProg.u('uGeo'), 2);
      gl.uniform2f(g.compProg.u('uRes'), w, h);
      gl.uniform1f(g.compProg.u('uLine'), linePx);
      gl.uniform1f(g.compProg.u('uDrawActor'), rear ? 0 : 1);
      gl.uniform1f(g.compProg.u('uRoomBlur'),blur && room ? 1 : 0);
      gl.uniform1f(g.compProg.u('uDinnerForeground'), scene===22 ? 1 : 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    if (guest) {
      // Ink secondary person into the room first (Dad in Beijing dining room, or Chloe at LES rooftop bar).
      const guestTalk = scene === 19 ? 0.24 * Math.max(0, Math.sin(t * 4.2)) : 0;
      const gx = scene === 19 ? -0.24 * aspect : -0.32 * aspect;
      const gy = scene === 19 ? 0.33 : 0.29;
      const gh = scene === 19 ? 0.62 : 0.70;
      drawActor(guest, gx, gy, gh, 0.16, guestTalk);
      composite();
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER,target.outFbo);
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,target.roomFbo);
      gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT,gl.NEAREST);
    }
    if (!rear) {
      const halfH = guest ? (scene === 19 ? .56 : .60) : slot===1 ? .56 : rig.beauty ? .57 : .52;
      const mainX = guest ? (scene === 19 ? .15 * aspect : .27 * aspect) : 0;
      if (rig.tired) drawActor(rig,-.09,.46,.66,-.045,pose.talk);
      else drawActor(rig,mainX,slot===1 || rig.beauty || guest ? .34 : .30,halfH,0,pose.talk);
    }
    composite();
  }

  gl.bindFramebuffer(gl.READ_FRAMEBUFFER, target.outFbo);
  gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, null);
  gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.LINEAR);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  return !gl.isContextLost();
}

// Clean minimalist 2D ink-sketch fallback for headless/non-WebGL environments
function drawFallback2D(ctx, w, h, scene, rear, rig, pose, guest, room, t) {
  const [top, bot] = ROOM_BASE_CSS[scene] || ROOM_BASE_CSS[0];
  const g = ctx.createLinearGradient?.(0, 0, 0, h);
  if (g) { g.addColorStop(0, top); g.addColorStop(1, bot); ctx.fillStyle = g; }
  else ctx.fillStyle = top;
  ctx.fillRect(0, 0, w, h);
  if (room) room(ctx,w,h,t,0,{x:pose.pan,y:pose.rise});
  if (scene === 9 && ctx.ellipse) {
    ctx.save(); ctx.strokeStyle = '#182532'; ctx.lineWidth = Math.max(2,w*.012);
    ctx.fillStyle = '#a4c4d4'; ctx.beginPath(); ctx.ellipse(w*.19,h*.28,w*.105,h*.18,0,0,Math.PI*2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#273747'; ctx.beginPath(); ctx.moveTo(w*.84,h*.16); ctx.lineTo(w*.88,h*.86); ctx.stroke(); ctx.restore();
  }
  if (rear || !ctx.ellipse) return;

  if (scene === 10) {
    ctx.fillStyle = '#92a2a2'; ctx.fillRect(w*.73,h*.38,w*.23,h*.47);
    ctx.fillStyle = '#304448'; ctx.fillRect(w*.75,h*.50,w*.19,h*.14);
    ctx.fillStyle = '#e3b176'; ctx.fillRect(w*.05,h*.16,w*.033,h*.08);
  }
  const s = Math.min(w, h*.65), cy = h*.46;
  if (guest) drawFallbackActor(ctx,w*.76,cy-s*.075,s*.80,guest,pose);
  drawFallbackActor(ctx,w*((guest ? .35 : .50)-pose.pan*.4),cy,s,rig,pose);
}

function drawFallbackActor(ctx, cx, cy, s, rig, pose) {
  ctx.save?.();
  const hex = v => '#' + v.map(x => Math.round(clamp(x, 0, 1) * 255).toString(16).padStart(2, '0')).join('');
  ctx.strokeStyle = '#292a29';
  ctx.lineWidth = clamp(s * .0035, .65, 1.4);

  // Shoulders
  ctx.fillStyle = hex(rig.cloth);
  ctx.beginPath();
  ctx.ellipse(cx, cy + s * 0.44, s * (rig.beauty ? .36 : .44), s * 0.28, 0, Math.PI, 0);
  ctx.fill(); ctx.stroke();

  if (rig.beauty) {
    ctx.fillStyle = hex(rig.skin); ctx.fillRect(cx-.051*s,cy+.14*s,.102*s,.105*s);
    ctx.fillStyle = '#28232b'; ctx.beginPath(); ctx.moveTo(cx-.09*s,cy+.19*s);
    ctx.lineTo(cx,cy+.41*s); ctx.lineTo(cx+.09*s,cy+.19*s); ctx.fill();
  }
  // Head
  ctx.fillStyle = hex(rig.skin);
  ctx.beginPath();
  ctx.ellipse(cx + pose.headYaw * s * 0.08, cy - s * 0.02, s * (rig.beauty ? .173 : .20), s * 0.25, pose.headYaw * 0.15, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();

  // Hair cap
  ctx.fillStyle = hex(rig.hair);
  ctx.beginPath();
  ctx.ellipse(cx + pose.headYaw * s * 0.08, cy - s * 0.14, s * 0.21, s * 0.14, pose.headYaw * 0.15, Math.PI * 0.95, Math.PI * 2.05);
  ctx.fill(); ctx.stroke();

  if (rig.beauty) {
    ctx.save(); ctx.translate(cx,cy); ctx.scale(s*rig.face[3],s);
    ctx.fillStyle=hex(rig.hair); ctx.beginPath(); ctx.moveTo(-.17,-.12);
    ctx.bezierCurveTo(-.10,-.34,.22,-.34,.19,-.06);
    ctx.bezierCurveTo(.17,.09,.28,.15,.16,.36);
    ctx.bezierCurveTo(.18,.18,.09,.11,.13,-.06);
    ctx.quadraticCurveTo(.09,-.20,-.17,-.12); ctx.fill();
    ctx.strokeStyle='#caa56a'; ctx.lineWidth=.008;
    ctx.beginPath();ctx.ellipse(-.17,.045,.012,.020,0,0,Math.PI*2);ctx.stroke();
    ctx.restore();
  }
  // Ink eyes & mouth
  ctx.fillStyle = '#16110e';
  const ex = cx + pose.headYaw * s * 0.11, ey = cy - s * 0.03;
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(ex + dir * s * 0.075, ey, s * (rig.beauty ? .027 : .018), s * (pose.blink > 0.5 ? .003 : rig.beauty ? .010 : .022), 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.beginPath();
  if (rig.kind[2] === 2) {
    ctx.lineWidth=.006*s;
    for (const dir of [-1,1]) {
      ctx.beginPath();ctx.ellipse(ex+dir*s*.075,ey,s*.058,s*.039,0,0,Math.PI*2);ctx.stroke();
    }
    ctx.beginPath();ctx.moveTo(ex-s*.017,ey);ctx.lineTo(ex+s*.017,ey);ctx.stroke();
  }
  if (rig.beauty) {ctx.strokeStyle='#98565c';ctx.lineWidth=s*.018;}
  ctx.beginPath();
  ctx.moveTo(ex - s * 0.035, ey + s * 0.12);
  ctx.quadraticCurveTo(ex, ey + s * (0.12 + 0.025 * pose.talk), ex + s * 0.035, ey + s * 0.12);
  ctx.stroke();
  if (rig.prop===4) {
    ctx.fillStyle='#b7c5c0';ctx.fillRect(cx+.15*s,cy+.22*s,.085*s,.145*s);
    ctx.fillStyle='#547876';ctx.fillRect(cx+.15*s,cy+.27*s,.085*s,.030*s);
  }
  ctx.restore?.();
}

function hallClock(ctx, w, h) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#69543e';
  ctx.fillRect(w*.022,h*.25,w*.185,h*.059);
  ctx.fillStyle = '#e6c994';
  ctx.font = `600 ${Math.max(6,w*.021)}px sans-serif`;
  ctx.fillText('HORSESHOE',w*.115,h*.265,w*.17);
  ctx.font = `500 ${Math.max(7,w*.036)}px serif`;
  ctx.fillText('19F',w*.115,h*.291,w*.15);
  ctx.fillStyle = '#243636';
  ctx.fillRect(w*.784,h*.461,w*.155,h*.028);
  ctx.fillStyle = '#bae1cf';
  ctx.font = `500 ${Math.max(6,w*.029)}px monospace`;
  ctx.fillText('3:14 AM',w*.862,h*.475,w*.139);
  ctx.restore();
}

function render(ctx, width, height, time, state, isSelf) {
  if (!ctx || !(width > 0 && height > 0) || !Number.isFinite(width + height)) return false;
  state ||= {};
  const t = Number.isFinite(time) ? time : 0;
  const stage = state.stageId ?? state.stageKey ?? state.career?.currentStageId ?? globalThis.window?.__riverLab?.controller?.career?.currentStageId;
  const early = /^1-/.test(stage) || Number(state.act)===1;
  // Campaign saves written before these sets existed carry the previous locations.
  let remotePreset=state.preset, selfPreset=state.selfPreset;
  if(stage==='5-4' && remotePreset==='mom_dad_home') remotePreset='mom_dad_mojave_carplay';
  if(stage==='4-3' && /^zoey_(ny_hotel|koreatown)$/.test(remotePreset)) remotePreset='zoey_atlantic_night';
  if(stage==='1-3' && remotePreset==='zoey_ny_hotel') remotePreset='zoey_ny_rain_window';
  if(stage==='5-4' && selfPreset==='macau_suite') selfPreset='mojave_civic_dawn';
  if((stage==='2-2'||stage==='5-3') && ['sgv_desk','macau_suite'].includes(selfPreset)) selfPreset='vegas_suite_neon';
  if(stage==='4-3' && selfPreset==='sgv_desk') selfPreset='barcelona_balcony';
  if(stage==='4-2' && ['macau_suite','sgv_desk'].includes(selfPreset)) selfPreset='taipei_trophy_desk';
  const hiddenCaller = early && /^(sora|elena)/i.test(remotePreset);
  const call = !hiddenCaller && Object.hasOwn(calls, remotePreset) ? calls[remotePreset] : calls.mom_kitchen;
  const selfRoom = selfRooms[selfPreset] ?? 5;
  const scene = isSelf ? selfRoom : call.room;
  const rear = Boolean(isSelf && state.flipped === true);
  const room = getCallRoom(isSelf ? selfPreset : hiddenCaller ? '' : remotePreset,rear);
  if (rear && room) return room(ctx,width,height,t,0,{});
  const blur = Boolean(isSelf && state.blur === true && !rear);
  const signal = Number.isFinite(state.signalQuality) ? clamp(state.signalQuality, 0, 1) : 1;
  const scale = Math.min(1, (isSelf ? 180 : 380) / width, (isSelf ? 250 : 680) / height);
  const w = Math.max(2, Math.round(width * scale)), h = Math.max(2, Math.round(height * scale));
  const rig = isSelf ? (selfRigs[selfPreset] ?? CALLER_RIGS[5]) : call.rig;
  const guest = !isSelf && call.guest;
  const pose = computePose(t, scene, state, isSelf);
  const slot = isSelf ? 1 : 0;
  const s = streams[slot];
  const key = [scene, rear, blur, !!state.muted, !!state.speaking, state.mood || '', signal.toFixed(2), w, h].join('|');
  const near = s.lastTime !== undefined && t >= s.lastTime && (t - s.lastTime) < (1 / 30 - 0.0005);

  try {
    const g = ctx.drawImage && getGPU();
    if (g) {
      const redraw = key !== s.key || !near;
      if (drawGL(g, slot, w, h, width / height, t, scene, rear, blur, signal, rig, pose, redraw, guest, room)) {
        if (redraw) { s.key = key; s.lastTime = t; }
        ctx.drawImage(g.canvas, 0, g.canvas.height - h, w, h, 0, 0, width, height);
        if (scene === 10) hallClock(ctx,width,height);
        return true;
      }
    }
  } catch {
    s.key = '';
  }

  try {
    drawFallback2D(ctx, width, height, scene, rear, rig, pose, guest, room, t);
    if (scene === 10) hallClock(ctx,width,height);
  } catch {}
  return false;
}

/** Paint the handheld remote camera in 5.2 Fable 3D Ink-Sketch style. */
export const renderFaceTimeRemote = filmPainter((ctx,w,h,t,state) => render(ctx,w,h,t,state,false));

/** Paint Justin's front camera in 5.2 Fable 3D Ink-Sketch style, or rear room view when flipped. */
export const renderFaceTimeSelf = filmPainter((ctx,w,h,t,state) => render(ctx,w,h,t,state,true));

/** Release per-call FBO attachments and shrink presentation surface when call ends. */
export function pauseFaceTimeRenderer() {
  if (gpu?.available) {
    for (let i = 0; i < gpu.targets.length; i++) {
      releaseStreamTarget(gpu.gl, gpu.targets[i]);
      gpu.targets[i] = null;
    }
    gpu.canvas.width = gpu.canvas.height = 2;
  }
  streams = [{}, {}];
}
