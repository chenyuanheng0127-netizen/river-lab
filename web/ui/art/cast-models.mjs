import { CAREER_CAST } from '../../core/personalities.mjs';

// Expanded 3D Ink-Sketch (Fable 5.2) Character Presets & Expressive Dialogue Poses.
// Pure stylized SDF busts rendered in cast.mjs — zero uncanny photorealism, zero stick mannequins.
// kind: [hair style, outfit, accessory, build]. Style 8 is the asymmetric wave rig.
// face: [beard (0 none, 1 trimmed, 2 full), jawWidth (-0.4..0.45), browTilt (-0.45..0.25), partSide (-1|1)]

function figure(skin, hair, cloth, kind, face, tone) {
  return { skin, hair, cloth, kind, face, tone };
}

const leo = { ...figure(1, 0, '#1d2430', [0, 4, 0, 0.10], [0, 0.04, -0.16, 1], '#d6ad79'), smile: 0.45 };
const kasper = figure(0, 5, '#18191d', [0, 1, 3, -0.18], [0, -0.26, -0.24, -1], '#8ab5b0');
const dannyHome = figure(1, 2, '#2d3b4e', [0, 1, 0, 0.22], [0, 0.10, 0.16, -1], '#e2a366');
const dannyVegas = figure(1, 2, '#3e2c46', [0, 4, 0, 0.22], [0, 0.10, 0.12, -1], '#e6b273');
const soraCamera = { ...figure('#e8b89a', '#302023', '#36363e', [8, 6, 4, -0.44], [0, -0.32, 0.08, -1], '#a89bd8'), beauty: true };
const soraVegas = { ...soraCamera, kind: [8, 7, 5, -.42], cloth: '#383544', tone: '#d8ad91' };
const elenaVault = { ...figure('#e8b89a', '#262025', '#1e2028', [8, 8, 5, -0.42], [0, -0.34, -0.26, -1], '#d47c8e'), beauty: true };
const zoeyDesk = { ...figure('#eac0a3', '#281c18', '#233349', [8, 6, 4, -0.40], [0, -0.30, 0.10, 1], '#e2a87c'), beauty: true };
const oldRay = figure(2, '#8a8378', '#4c473e', [1, 3, 0, 0.36], [2, 0.34, -0.24, 1], '#c8ae7e');
const uncleZhou = figure(2, 4, '#3d352e', [4, 3, 2, 0.32], [0, 0.26, 0.06, 1], '#c9a36e');
const commerceFloor = figure(1, 4, '#232833', [1, 2, 2, 0.28], [0, 0.22, -0.14, -1], '#8fa8c4');
const jayTech = figure(0, 0, '#2a333d', [1, 1, 2, -0.14], [0, -0.12, 0.12, 1], '#7eb2cc');
const kenSgv = figure(1, 1, '#3b2b28', [5, 4, 1, 0.14], [0, 0.12, -0.08, -1], '#d4946a');
const ryanStudio = figure(1, 3, '#222630', [0, 4, 3, 0.12], [2, 0.14, -0.10, 1], '#78b4d6');
const victorHost = { ...figure(2, '#817973', '#3d2026', [1, 2, 0, 0.34], [1, 0.28, -0.26, -1], '#c48d6c'), smile: .35 };
const marcusVault = figure(1, 1, '#14171d', [1, 2, 0, 0.24], [0, -0.19, -0.40, -1], '#6c87a6');
const arronZang = figure(1, 1, '#222c28', [1, 3, 2, 0.24], [0, 0.18, -0.14, 1], '#c9a25d');
const eltonPro = figure(1, 0, '#212228', [6, 4, 0, 0.16], [2, 0.18, -0.22, -1], '#d98cb3');
const tomDwan = figure(0, 2, '#16181c', [0, 1, 0, 0.05], [0, 0.10, -0.42, 1], '#e67e5f');
const arthurButler = figure(0, 4, '#1b1c20', [1, 2, 0, 0.08], [0, 0.06, -0.18, 1], '#a39d93');

const llinus = figure(0, 5, '#434853', [1, 1, 0, -0.22], [0, -0.16, -0.46, 1], '#b8ab82');
const galfond = { ...figure(1, 3, '#585c56', [1, 3, 0, 0.15], [0, 0.04, 0.24, -1], '#b7aa8a'), smile: 0.55 };
const jungleman = { ...figure(0, 2, '#5b3447', [0, 4, 0, -0.18], [0, -0.24, -0.8, 1], '#d09b64'), gaze: 0.9 };
const mateos = figure(1, 1, '#283e53', [0, 1, 0, 0.08], [2, 0.06, -0.30, -1], '#8caed2');
const chidwick = figure(0, 3, '#414a4f', [6, 0, 0, 0.02], [1, 0.16, -0.25, 1], '#91abad');
const fedor = figure(0, 3, '#3d4151', [1, 4, 0, -0.20], [0, -0.18, -0.02, -1], '#c5ab83');
const koon = figure(1, 2, '#384840', [4, 0, 0, 0.65], [2, 0.30, -0.18, 1], '#8ebba7');
const ivey = { ...figure(5, 0, '#303641', [6, 3, 0, 0.20], [0, 0.30, -0.54, -1], '#a797b4'), sideLean: 0.18, gaze: 0.45 };
const negreanu = { ...figure(0, 3, '#594448', [1, 4, 0, -0.10], [2, -0.10, 0.28, 1], '#c89576'), smile: 1 };
const dad = figure(2, '#78736a', '#66665d', [1, 9, 2, 0.22], [0, 0.20, 0.12, -1], '#b1ac90');

const justin = figure('#dcab86', '#231e1b', '#262d36', [1, 1, 0, .04], [0, .08, -.18, 1], '#96a9b7');
const mom = { ...figure('#dfae8b', '#413737', '#8c534b', [3, 3, 2, .24], [0, .22, .06, 1], '#d88b52'), beauty: true };
const uncleChen = figure('#c39476', '#83796d', '#542924', [1, 3, 0, .44], [0, .34, -.11, -1], '#df8448');
const soraPort = { ...elenaVault, cloth: '#b0a89b', face: [0, -.34, .08, -1], tone: '#7fa6b8' };
const tan = figure(2, 1, '#3b2820', [1, 2, 0, .30], [0, .24, .08, 1], '#e0a958');

export const EXTRA_CAST_PRESETS = {
  hero: justin, Justin: justin, '陈廷': justin, Justinian: justin, justin_hoodie: justin,
  justin_vegas: { ...justin, kind: [1, 3, 0, .04], cloth: '#1a1e26', tone: '#d29a68' },
  justin_champion: { ...justin, kind: [1, 2, 0, .04], cloth: '#14171f', tone: '#d8a25e' },
  DannyHaggard: { ...dannyHome, cloth: '#42454a', face: [1, .10, -.22, -1], tone: '#788796', smile: -.28 },
  Mom: mom, '老妈': mom, Dad: dad, UncleChen: uncleChen, '烧腊陈叔': uncleChen,
  MrsWu: { ...mom, cloth: '#5c4b43', kind: [3, 3, 2, 0.20], face: [0, 0.14, 0.04, 1], tone: '#c9a679' },
  '房东吴太太': { ...mom, cloth: '#5c4b43', kind: [3, 3, 2, 0.20], face: [0, 0.14, 0.04, 1], tone: '#c9a679' },
  '物流老赵': figure(2, 2, '#444e48', [5, 4, 0, .44], [1, .34, .04, 1], '#c6a173'),
  '贴膜阿强': figure(1, 0, '#383e4a', [4, 1, 0, -.21], [0, -.24, -.14, 1], '#b4b9ab'),
  '月嫂林姐': { ...mom, cloth: '#697367', kind: [3, 3, 0, .16], face: [0, .08, .12, -1], smile: .36 },
  'Victor Hale': victorHost, Victor_jeju: { ...victorHost, face: [1, .28, -.45, -1], smile: -.2 },
  'Marcus Cole': marcusVault, LaoZang: arronZang, Linus: llinus, Galfond: galfond,
  'Mark Miller': figure(0, 3, '#4d535b', [1, 3, 2, .25], [1, .12, -.23, 1], '#94a3af'),
  'Mark Lin': figure('#d4a482', '#26211e', '#3e4a56', [1, 3, 2, .18], [0, .10, -.16, 1], '#8fa6b8'),
  '阿杰': figure('#d8a886', '#221d1a', '#2e3b4e', [0, 1, 0, .06], [0, .06, .04, -1], '#88a8c4'),
  Kevin: figure(1, 0, '#38516b', [1, 3, 0, -.09], [0, -.12, .08, -1], '#b0bdd3'),
  'Clara Vance': { ...zoeyDesk, skin: '#cb9f84', hair: '#533c2e', cloth: '#665747', kind: [7, 3, 0, -.18], face: [0, .06, -.10, 1] },
  'Prof. Hal': figure(0, 4, '#514b42', [1, 9, 2, .15], [1, .09, .04, -1], '#d3b58d'),
  Kurt: figure(2, 4, '#464940', [4, 4, 0, .42], [2, .31, -.21, -1], '#b6a07b'),
  llinus, 'Linus Loeliger': llinus, LLinusLLove: llinus,
  galfond, 'Phil Galfond': galfond, OMGClayAiken: galfond,
  jungleman, Jungleman: jungleman, 'Dan Cates': jungleman,
  mateos, 'Adrian Mateos': mateos,
  chidwick, 'Stephen Chidwick': chidwick,
  fedor, 'Fedor Holz': fedor,
  koon, 'Jason Koon': koon,
  ivey, 'Phil Ivey': ivey,
  negreanu, 'Daniel Negreanu': negreanu,
  '老陈头': dad, '老爸': dad,
  zoey: zoeyDesk, Zoey: zoeyDesk, zoey_tv_studio: zoeyDesk,
  zoey_pier_sunset: { ...zoeyDesk, kind: [8, 8, 4, -.38], cloth: '#b98f68', tone: '#e88a5a' },
  zoey_ny_hotel: { ...zoeyDesk, kind: [8, 8, 4, -.38], cloth: '#6d2934' },
  zoey_rooftop_bar: { ...zoeyDesk, kind: [8, 7, 5, -.38], cloth: '#5e2334' },
  zoey_koreatown: { ...zoeyDesk, cloth: '#1e2d42', tone: '#8ca6b4' },
  zoey_mojave_dawn: { ...zoeyDesk, kind: [8, 8, 4, -.38], cloth: '#d8cbb8', tone: '#e9b194' },
  soraCamera, sora_port: soraPort, sora_darkroom: elenaVault, elena_barcelona: soraPort,
  Sora_vault: elenaVault, elenaVault, Sora_barcelona: soraPort, Sora_jeju: { ...soraPort, cloth: '#9c968e' },
  Mason: figure(2, 2, '#5b5044', [5, 3, 0, 0.52], [2, 0.31, 0.19, 1], '#ddbd78'),
  Noah: figure(1, 5, '#394554', [0, 1, 3, -0.14], [0, -0.1, 0.16, -1], '#8ca5df'),
  Logan: figure(4, 0, '#3a4c44', [4, 4, 2, 0.28], [0, 0.22, -0.04, 1], '#7bb9aa'),
  Ethan: figure(0, 1, '#495156', [1, 3, 2, -0.29], [0, -0.23, -0.19, -1], '#84a9c0'),
  Ryder: figure(3, 6, '#50333c', [3, 5, 1, 0.11], [2, -0.15, -0.31, 1], '#d990b4'),
  Oliver: figure(1, 4, '#464251', [1, 4, 0, -0.20], [0, -0.08, -0.16, -1], '#b9a0d6'),
  Blake: figure(3, 2, '#593e33', [4, 0, 0, 0.47], [2, 0.35, -0.36, 1], '#df9079'),
  Adrian: figure(2, 1, '#35404d', [1, 2, 2, 0.15], [0, -0.04, -0.22, -1], '#94b9d4'),
  Julian: figure(1, 6, '#433947', [2, 4, 0, -0.3], [0, -0.26, -0.29, 1], '#b6a1d9'),
  Carter: figure(4, 0, '#524638', [6, 3, 1, 0.38], [2, 0.28, 0.03, -1], '#d8b96f'),
  Miles: figure(5, 0, '#344641', [4, 2, 0, 0.23], [0, 0.16, -0.17, 1], '#83b9ad'),
  Wesley: figure(0, 3, '#483e41', [0, 3, 2, -0.18], [2, -0.1, -0.09, -1], '#cf93b5'),
  Dominic: figure(3, 1, '#323947', [1, 0, 3, 0.32], [0, 0.25, -0.39, 1], '#889ed8'),
  '房东林叔': figure(2, 4, '#524b40', [1, 3, 2, 0.24], [0, 0.14, 0.14, 1], '#c4a67a'),
  DannyCoach: dannyHome,
  danny: dannyHome,
  Danny: dannyHome,
  DannyHome: dannyHome,
  DannyVegas: dannyVegas,
  Danny_vegas: dannyVegas,
  Danny_rain: dannyHome,
  DannySuit: figure(1, 2, '#232938', [0, 2, 0, 0.18], [0, 0.10, 0.08, -1], '#e2a366'),
  sora: soraCamera,
  Sora: soraCamera,
  SoraCamera: soraCamera,
  Sora_camera: soraCamera,
  SoraVegas: soraVegas,
  Sora_casual: soraVegas,
  Sora_terrace: soraVegas,
  elena: elenaVault,
  Elena: elenaVault,
  elenaTrap: elenaVault,
  ElenaVault: elenaVault,
  Elena_vault: elenaVault,
  oldRay,
  OldRay: oldRay,
  OldRay_table: oldRay,
  OldRay_coat: { ...oldRay, kind: [1, 3, 1, .36] },
  '老 Ray': oldRay,
  UncleZhou: uncleZhou,
  '周叔': uncleZhou,
  CommerceFloor: commerceFloor,
  'Commerce 场务': commerceFloor,
  '老韩': commerceFloor,
  '场务老韩': commerceFloor,
  Jay: jayTech,
  '阿杰': jayTech,
  KenSGV: kenSgv,
  '阿Ken': kenSgv,
  '阿 Ken': kenSgv,
  RyanStudio: ryanStudio,
  Ryan_studio: ryanStudio,
  Ryan: ryanStudio,
  '制片人 Ryan': ryanStudio,
  victor: victorHost,
  Victor: victorHost,
  victorTrap: victorHost,
  VictorHost: victorHost,
  Victor_lounge: victorHost,
  marcus: marcusVault,
  Marcus: marcusVault,
  marcusTrap: marcusVault,
  MarcusVault: marcusVault,
  Marcus_suit: marcusVault,
  arron: arronZang,
  Arron: arronZang,
  '老臧': arronZang,
  elton: eltonPro,
  alton: eltonPro,
  Elton: eltonPro,
  EltonTsang: eltonPro,
  'Elton Tsang': eltonPro,
  bossTan: tan, '谈轩': tan, '谭轩': tan,
  boundless: figure(0, 3, '#1f2836', [0, 1, 0, 0.08], [0, 0.08, -0.34, -1], '#7ea8e0'),
  Boundless: figure(0, 3, '#1f2836', [0, 1, 0, 0.08], [0, 0.08, -0.34, -1], '#7ea8e0'),
  tsWang: figure(1, 0, '#27362e', [4, 2, 2, 0.14], [0, 0.12, -0.10, 1], '#8cc7a1'),
  'TS Wang': figure(1, 0, '#27362e', [4, 2, 2, 0.14], [0, 0.12, -0.10, 1], '#8cc7a1'),
  yeGe: figure(1, 1, '#33243b', [5, 4, 0, 0.18], [0, 0.16, 0.04, -1], '#c496d8'),
  '烨哥': figure(1, 1, '#33243b', [5, 4, 0, 0.18], [0, 0.16, 0.04, -1], '#c496d8'),
  ArthurButler: arthurButler,
  '管家': arthurButler,
  domTwan: tomDwan,
  TomDwan: tomDwan,
  'Tom Dwan': tomDwan,
  TomDwanFinal: tomDwan,
  llin: leo,
  LLin_00: leo,
  TonyLin: leo,
  'Tony Lin': leo,
  ghostK: kasper,
  ghost_k: kasper,
  Kasper: kasper,
  KasperPro: kasper,
};

// Older career saves use the producer's roster ID (also used as a wardrobe variant).
for (const actor of Object.values(CAREER_CAST)) {
  if (actor.name === 'Ryan') {
    EXTRA_CAST_PRESETS[actor.id] = ryanStudio;
    EXTRA_CAST_PRESETS[actor.id + '_studio'] = ryanStudio;
  }
}

function pose(id, bodyYaw, headYaw, headPitch, lean, breathAmp, tempoMul, viewOffset) {
  return {
    id, bodyYaw, headYaw, headPitch, lean, breathAmp, tempoMul, viewOffset,
    pose: [bodyYaw, headYaw, headPitch, lean],
  };
}

export const CAST_POSES = {
  sitting: pose('sitting', 0, 0, 0, 0, 1, 1, [0, 0, 0]),
  coach_standing: pose('coach_standing', -0.29, -0.11, 0.10, 0.20, 0.78, 0.86, [0.12, 0.19, -0.15]),
  trap_watch: pose('trap_watch', 0.19, -0.27, 0.04, 0.045, 0.44, 0.67, [-0.04, 0.03, 0.08]),
  corridor_lean: pose('corridor_lean', 0.34, -0.23, -0.025, -0.14, 0.87, 0.76, [-0.14, 0.12, -0.09]),
  dialogue_warm: pose('dialogue_warm', -0.18, 0.10, 0.03, 0.12, 0.85, 0.90, [0, 0.06, 0]),
  dialogue_smirk: pose('dialogue_smirk', 0.24, -0.16, -0.03, 0.08, 0.82, 0.94, [0, 0.06, 0]),
  dialogue_cold: pose('dialogue_cold', 0.16, -0.12, -0.06, -0.06, 0.45, 0.68, [0, 0.04, 0]),
  dialogue_lean: pose('dialogue_lean', -0.22, 0.14, 0.08, 0.22, 0.90, 0.96, [0, 0.08, 0]),
  dialogue_host: pose('dialogue_host', 0.20, -0.14, 0.02, 0.05, 0.72, 0.82, [0, 0.05, 0]),
  dialogue_serious: pose('dialogue_serious', -0.14, 0.08, 0.05, 0.10, 0.64, 0.76, [0, 0.05, 0]),
  dialogue_mentor: pose('dialogue_mentor', 0.22, -0.15, 0.04, 0.06, 0.70, 0.78, [0, 0.05, 0]),
  dialogue_guard: pose('dialogue_guard', -0.26, 0.18, -0.02, -0.04, 0.58, 0.74, [0, 0.04, 0]),
};

export const CAST_MODELS = EXTRA_CAST_PRESETS;

// The table and phone use the same head-space dimensions so the ink follows the sculpt in motion.
export const BEAUTY_GLSL = `
uniform float uBeauty;
float beautyMap(vec3 b, vec3 h) {
  b.y -= .084;
  vec3 shoulder = vec3(abs(b.x), b.y + 0.28 * abs(b.x), b.z);
  float cashmere = step(7.5,uKind.y);
  float torso = sdEll(shoulder - vec3(0., .035, -.025), vec3(.294, .095, .135));
  torso = smin(torso, sdEll(b - vec3(0., -.30, 0.), vec3(.218, .42, .154)), .065);
  torso = smin(torso, sdCap(shoulder, vec3(.252,.004,-.028), vec3(.297,-.47,.015), .064 + .012*cashmere), .048);
  float neck = sdCap(b, vec3(0.,.070,-.035), vec3(0.,.405,-.024), .054);
  vec3 jaw = h - vec3(0., .51, .024);
  jaw.x /= mix(.82 + .18*uFace.y, 1., smoothstep(.35, .55, h.y));
  float head = smin(sdEll(h - vec3(0.,.635,-.014), vec3(.160,.192,.182)),
                    sdEll(jaw, vec3(.139,.153,.149)), .043);
  vec3 he = vec3(abs(h.x), h.yz);
  head = smin(head, sdEll(he - vec3(.089,.54,.111), vec3(.047,.038,.035)), .031);
  head = smin(head, sdEll(h - vec3(0.,.395,.081), vec3(.047,.040,.064)), .037);
  head = smin(head, sdEll(h - vec3(0.,.529,.161), vec3(.012,.041,.024)), .021);
  head = smin(head, sdEll(h - vec3(0.,.501,.177), vec3(.017,.015,.017)), .015);
  head = smin(head, sdEll(he - vec3(.153,.55,-.002), vec3(.020,.037,.027)), .013);
  // Two shallow clipping planes define the mandibular angle below the zygoma.
  head = smax(head, dot(vec3(abs(h.x),h.y-.50,h.z-.07),normalize(vec3(.90,-.44,.22))) - (.139+.014*uFace.y), .012);
  float skin = smin(head, neck, .036);
  float d = smin(skin, torso, .035);
  gM = torso < skin ? 3. : 1.;

  // The heavy front wave passes one shoulder. The tucked side leaves the earring exposed.
  vec3 q = vec3(h.x * uFace.w, h.yz);
  float front = smoothstep(-.06, .16, q.z);
  float part = .60 + .49*q.z - front * (.095*smoothstep(-.09,.14,q.x) - .026);
  float crown = smax(sdEll(q - vec3(.008,.646,-.027),vec3(.184,.231,.204)), part-q.y,.017);
  float back = max(sdEll(q - vec3(.026,.428,-.124),vec3(.183,.345,.137)),q.z+.002);
  vec3 lock = q - vec3(.161 + .035*sin((q.y-.23)*14.) + .025*(.5-q.y),.363,
                       .073 + .043*cos((q.y-.16)*9.));
  float wave = sdEll(lock,vec3(.053,.397,.063));
  vec3 fringe=q-vec3(.044,.723,.099);
  fringe.xy=rot(-.61)*fringe.xy;
  float sweep=sdEll(fringe,vec3(.130,.044,.099));
  vec3 curl=q-vec3(.185+.034*sin(14.*q.y+.5),.395,.037);
  wave=smin(wave,sdEll(curl,vec3(.038,.305,.049)),.019);
  if (uKind.x > 7.5) pick(d,smin(smin(smin(crown,sweep,.043),back,.047),wave,.052),2.);
  else {
    float shortHair = smin(crown,sdEll(q-vec3(0.,.571,-.097),vec3(.162,.158,.113)),.022);
    if (uKind.x < 3.5) shortHair = smin(shortHair,sdEll(q-vec3(.012,.475,-.196),vec3(.078,.063,.064)),.022);
    pick(d,shortHair,2.);
  }
  if (abs(uKind.z-2.)<.1) {
    vec3 lens = he-vec3(.068,.576,.168);
    float wire=length(vec2(length(lens.xy/vec2(1.,.74))-.052,lens.z))-.003;
    pick(d,min(wire,sdCap(h,vec3(-.017,.58,.167),vec3(.017,.58,.167),.0025)),14.);
  }
  vec3 e = q - vec3(-.164,.512,.018);
  float hoop = length(vec2(length(e.xy / vec2(.84,1.))-.014,e.z))-.0038;
  if (uKind.z > 4.5) hoop = min(hoop, sdEll(e - vec3(0.,-.024,0.),vec3(.006,.014,.006)));
  if (uKind.z >= 4.) pick(d,hoop,14.);
  return d;
}

vec3 beautyFaceInk(vec3 h, float blink, float talk, float smile) {
  vec3 c = uSkin;
  if (h.z < .071 || h.y < .36) return c;
  vec2 e = vec2(abs(h.x) - .068, h.y - .576);
  e.y -= .105 * e.x;
  float x = e.x / .039, arch = max(0., 1. - x*x);
  float opening = mix(.018,.002,blink);
  float top = opening * arch, bottom = -.63*opening * arch;
  float span = 1.-smoothstep(.95,1.04,abs(x));
  float almond = span * smoothstep(bottom-.0018,bottom+.0018,e.y) * (1.-smoothstep(top-.0018,top+.0018,e.y));
  c = mix(c,vec3(.88,.79,.73),almond);
  c = mix(c,vec3(.17,.105,.10),almond*(1.-smoothstep(.010,.015,length(e-vec2(-.001,.002)))));
  c = mix(c,vec3(.99,.89,.70),almond*(1.-smoothstep(.002,.004,length(e-vec2(-.004,.006)))));
  float lash = abs(e.y-top)*span + .1*(1.-span);
  lash = min(lash, sdSeg(e,vec2(.032,opening*.31),vec2(.051,.012)));
  c = mix(c,vec3(.105,.062,.068),1.-smoothstep(.0021,.0044,lash));
  float brow = .623 + .011*arch + .003*x + .006*uFace.z;
  c = mix(c,vec3(.20,.125,.12),span*(1.-smoothstep(.0018,.004,abs(h.y-brow))));
  vec2 lip = h.xy - vec2(0., .436);
  float lx = lip.x/.038, edge = max(0.,1.-lx*lx);
  lip.y -= (.003+.004*smile)*lx*lx;
  float cupid = .006 + .004*smoothstep(0.,.37,abs(lx));
  float tint = smoothstep(-.011*edge-.001,-.011*edge+.001,lip.y+talk*.004) *
               (1.-smoothstep(cupid*edge-.001,cupid*edge+.001,lip.y)) * (1.-smoothstep(.94,1.,abs(lx)));
  c = mix(c,vec3(.57,.25,.31),tint);
  return mix(c,vec3(.32,.14,.18),tint*(1.-smoothstep(.001,.0025+.004*talk,abs(lip.y))));
}

vec4 beautyLook(vec3 h, vec3 b, vec3 n, float blink, float talk, float smile) {
  b.y -= .084;
  float m = gM;
  vec3 c = uCloth;
  gShade = 1.; gLift = .25;
  if (m < 1.5) {
    c = beautyFaceInk(h,blink,talk,smile);
    float cheek = smoothstep(.053,.12,abs(h.x))*smoothstep(.39,.49,h.y)*(1.-smoothstep(.53,.55,h.y+.20*abs(h.x)));
    c *= mix(vec3(1.),vec3(.87,.83,.84),cheek);
  } else if (m < 2.5) {
    float strand = sin(h.x*uFace.w*92. + 2.9*sin(h.y*9.) + h.z*17.);
    float sheen = smoothstep(.35,.85,strand)*smoothstep(.02,.60,n.y+.40*n.z);
    c = uHair + vec3(.056,.034,.031)*sheen; gLift = .5;
  } else if (m > 13.5) {
    c = mix(vec3(.77,.57,.36),vec3(1.,.87,.60),smoothstep(-.1,.65,n.y)); gLift=.85;
  } else if (uKind.y<4.5 && b.z>-.01) {
    float placket=abs(b.x)-.012;
    c*=.91+.055*cos(b.x*180.)+.035*cos(b.y*161.);
    if (placket<0.) c*=.78;
    if (abs(b.x)<.005 && fract((b.y+.21)*11.)<.09){c=vec3(.51,.38,.29);m=9.;}
  } else if (b.z > -.01) {
    float evening = step(6.5,uKind.y)*(1.-step(7.5,uKind.y));
    float x = abs(b.x), y = b.y + evening*.27*b.x*uFace.w;
    float cashmere = step(7.5,uKind.y);
    float lapel = .070 + .20*(y+.12) + cashmere*(.015+.012*sin(11.*y));
    float notch = .023 * smoothstep(-.015,.002,y) * (1.-cashmere);
    if (cashmere > .5) c *= .98+.018*cos(180.*b.x+4.*sin(y*15.));
    float neckline = .92*x - .063;
    float drape = b.y - (.029+.44*b.x*uFace.w);
    if (evening > .5 && b.x*uFace.w < .07 && drape > -.019) {
      c = drape > 0. ? uSkin : uCloth*1.4+.018;
      m = drape > 0. ? 1. : 9.;
    } else if (x < lapel && y > neckline) {
      c = uSkin; m=1.;
      float bone = sdSeg(vec2(x,y),vec2(.028,.046),vec2(.101,.061));
      c *= 1.-.12*(1.-smoothstep(.001,.004,bone));
    } else if (x < lapel) {
      c = vec3(.095,.085,.104) + .028*smoothstep(.6,1.,cos(40.*b.x+6.*b.y)); m=7.;
    } else if (x < lapel+.035+notch && b.y > -.27) {
      float fold = smoothstep(0.,.034,x-lapel);
      c = cashmere > .5 ? uCloth*(1.13-.22*fold) : uCloth*1.21+.021;
      m=9.;
    }
  }
  return vec4(c,m);
}
`;
