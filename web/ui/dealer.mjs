// 3D Ink-Sketch Human Dealer for standard cardrooms & major tournaments.
// Rendered in the EXACT Fable 5.2 SDF + INK pipeline (cast.mjs) through the table's camera,
// and exposing the identical rig contract as ui/arm.mjs so table-view.mjs swaps seamlessly
// between Robot Arm Dealer (private/VIP rooms) and Human Dealer (official tournaments).

export const HUMAN_DEALER = `
uniform vec2 uRes;
uniform float uLine;
uniform vec3 uEye, uOrg, uDx, uDy;
uniform vec4 uRect;
uniform vec4 uArm;      // anchor x, y (table units), scale, cull radius (px)
uniform vec4 uJoint;    // headYaw, pitchHandX, pitchHandY, pitchLift
uniform vec4 uAct;      // breath, lamp/goldTie (0=crimson, 1=gold), blink, bow
uniform vec2 uP[3];     // torso, elbow, hand on stage (unused tight cull kept generous)
uniform vec2 uTilt;
uniform vec3 uBack;
const float ZMAX = 2.05;
float gGloss, gMetal;
vec3 gHc, gQ;

float box3(vec3 p, vec3 b, float e) { vec3 w = abs(p) - b + e; return length(max(w, 0.)) + min(max(w.x, max(w.y, w.z)), 0.) - e; }

float map(vec3 p) {
  // Local coords: origin at dealer chest-edge on far rail; +x right, +y toward table/hero, +z up
  float breath = uAct.x * 0.015;
  float bow = uAct.w * 0.20;
  vec3 q = p;
  q.z -= breath;
  q.y -= bow * clamp(q.z, 0., 1.2) * 0.35;
  gQ = q;

  // Inner crisp white dress shirt torso & collar band
  float shirtChest = sdEll(q - vec3(0., -0.015, 0.68), vec3(0.40, 0.205, 0.45));
  float collarBand = sdCap(q, vec3(0., 0.00, 0.95), vec3(0., 0.01, 1.095), 0.140);
  float d = smin(shirtChest, collarBand, 0.055);
  gM = 1.;

  // Tailored charcoal casino vest with carved V-neck opening
  float vestTorso = smin(
    sdEll(q - vec3(0., -0.045, 0.57), vec3(0.415 + 0.038 * smoothstep(0.48, 0.91, q.z), 0.248, 0.57)),
    sdEll(q - vec3(0., -0.04, 0.96 + uAct.x * 0.004), vec3(0.488 + uAct.x * 0.003, 0.202, 0.139 + uAct.x * 0.003)),
    0.12
  );
  float vt = clamp((q.z - 0.51) / 0.53, 0., 1.);
  float vw = 0.010 + 0.148 * vt;
  float vCut = max(max(abs(q.x) - vw, 0.51 - q.z), 0.04 - q.y);
  float vest = smax(vestTorso, -vCut, 0.008);

  // Sculpted tailored casino vest lapels framing the V-neck
  float front = sqrt(max(0., 1. - pow((q.z - .57) / .57, 2.) - pow(q.x / .45, 2.)));
  float facing = box3(vec3(abs(q.x) - (vw + .019), q.y - (.248 * front - .041), q.z - .755),
                       vec3(.026, .009, .244), .006);
  vest = smin(vest, facing, .007);
  pick(d, vest, 2.);

  // Subtle brass vest buttons along the V-neck center placket
  float btns = min(
    sdEll(q - vec3(0., 0.200, 0.45), vec3(0.018, 0.011, 0.018)),
    min(
      sdEll(q - vec3(0., 0.185, 0.34), vec3(0.018, 0.011, 0.018)),
      sdEll(q - vec3(0., 0.154, 0.23), vec3(0.018, 0.011, 0.018))
    )
  );
  pick(d, btns, 8.);

  // Crisp folded shirt collar points framing the bow tie
  vec3 cp = vec3(abs(q.x), q.y, q.z) - vec3(.091, .105, 1.039);
  cp.xy = rot(.56) * cp.xy;
  cp.yz = rot(-.42) * cp.yz;
  float collarWing = box3(cp, vec3(.016 + .038 * smoothstep(-.054, .037, cp.z),
                                   .011, .055), .005);
  pick(d, collarWing, 11.);

  // Flared crimson / Macau-gold bow tie
  vec3 bt = q - vec3(0., 0.166, 1.024);
  float wingFlare = 0.020 + 0.018 * clamp((abs(bt.x) - 0.020) / 0.062, 0., 1.);
  float bowtie = min(
    box3(bt, vec3(0.022, 0.020, 0.022), 0.008),
    box3(vec3(abs(bt.x) - 0.052, bt.y + 0.004, bt.z), vec3(0.036, 0.015, wingFlare), 0.007)
  );
  pick(d, bowtie, 6.);

  // Neck & Head (rotates toward active seat / target, subtle breathing counter-tilt)
  float neck = sdCap(q, vec3(0., -0.01, 1.02), vec3(0., 0.02, 1.24), 0.122);
  pick(d, neck, 3.);
  vec3 hc = q - vec3(0., 0.03, 1.44);
  hc.xy = rot(uJoint.x) * hc.xy;
  hc.yz = rot(.29 - bow * 1.42 + uAct.x * .012) * hc.yz;
  gHc = hc;
  float head = smin(
    sdEll(hc, vec3(0.215, 0.218, 0.275)),
    sdEll(hc - vec3(0., 0.047, -0.116), vec3(0.172, 0.181, 0.161)),
    0.09
  );
  head = smin(head, sdEll(vec3(abs(hc.x), hc.y, hc.z) - vec3(0.207, -0.004, -0.026), vec3(0.031, 0.041, 0.062)), 0.02);
  head = smin(head, sdEll(hc - vec3(0., 0.204, -0.033), vec3(0.031, 0.055, 0.058)), 0.025);
  pick(d, head, 3.);

  // Neat dealer hair
  float hair = smax(
    sdEll(hc - vec3(0., -0.02, 0.045), vec3(0.223, 0.234, 0.255)),
    (.041 + .45 * hc.y - .046 * smoothstep(-.13, .13, hc.x)) - hc.z,
    0.022
  );
  vec3 sweep = hc - vec3(-.043, .075, .193);
  sweep.xz = rot(.21) * sweep.xz;
  hair = smin(hair, sdEll(sweep, vec3(.153, .107, .071)), .026);
  pick(d, hair, 4.);

  // Left arm cradling the card deck on the felt: rolled cuff ridge + bare wrist + metallic watch
  vec3 lSh = vec3(-0.428, 0.014, 0.920);
  vec3 lEl = vec3(-0.56, 0.42, 0.46);
  vec3 lHa = vec3(-0.22, 0.72, 0.16);
  vec3 lDiff = lHa - lEl;
  float lLen = length(lDiff);
  vec3 lDir = lDiff / max(lLen, 1e-4);
  vec3 lCuff = lEl + lDir * (lLen * 0.60);
  float lSleeve = smin(sdCap(q, lSh, lEl, 0.115), sdCap(q, lEl, lCuff, 0.092), 0.05);
  pick(d, lSleeve, 1.);

  vec3 lq = q - lCuff;
  float ls = dot(lq, lDir);
  float lr = length(lq - lDir * ls);
  pick(d, length(vec2(lr - 0.094, ls)) - 0.019, 11.); // subtle rolled sleeve cuff ridge

  float lWristHand = smin(
    sdCap(q, lCuff - lDir * 0.02, lHa, 0.072),
    sdEll(q - lHa, vec3(0.095, 0.11, 0.058)),
    0.035
  );
  vec3 grip = q - lHa;
  float deckThumb = sdCap(grip, vec3(-.006, .015, .015), vec3(.094, .063, .083), .026);
  float fingers = sdCap(grip, vec3(.038, .055, -.026), vec3(.116, .097, .002), .031);
  pick(d, smin(lWristHand, min(deckThumb, fingers), .022), 3.);

  // Wristwatch on the bare left wrist
  vec3 lWatch = lEl + lDir * (lLen * 0.78);
  vec3 lw = q - lWatch;
  float ws = dot(lw, lDir);
  float wr = length(lw - lDir * ws);
  pick(d, max(wr - 0.078, abs(ws) - 0.017), 2.);
  vec3 wUp = normalize(vec3(-0.20, 0.35, 1.0) - lDir * dot(vec3(-0.20, 0.35, 1.0), lDir));
  vec3 wP = q - (lWatch + wUp * 0.074);
  float wProj = dot(wP, wUp);
  float wRad = length(wP - wUp * wProj);
  pick(d, max(wRad - 0.032, abs(wProj) - 0.012) - 0.004, 8.);

  // Deck in left hand
  vec3 pack = q - (lHa + vec3(.105, .061, .038));
  pack.xy = rot(-.19) * pack.xy;
  pick(d, box3(pack, vec3(.083, .119, .033), .007), 11.);
  pick(d, box3(pack - vec3(0.,0.,.033), vec3(.082,.118,.003), .003), 7.);

  // Right arm pitching cards out over the cloth (follows uJoint.yz + lift)
  vec3 rSh = vec3(0.428, 0.014, 0.920);
  vec3 rHa = vec3(uJoint.y, uJoint.z, uJoint.w);
  vec3 mid = 0.5 * (rSh + rHa);
  vec3 rEl = vec3(max(0.48, mid.x + 0.24), mid.y - 0.14, max(0.32, mid.z + 0.12));
  vec3 rDiff = rHa - rEl;
  float rLen = max(0.25, length(rDiff));
  vec3 rDir = rDiff / rLen;
  vec3 rCuff = rEl + rDir * min(rLen * 0.64, max(0.18, rLen - 0.15));
  float rSleeve = smin(sdCap(q, rSh, rEl, 0.115), sdCap(q, rEl, rCuff, 0.090), 0.05);
  pick(d, rSleeve, 1.);

  vec3 rq = q - rCuff;
  float rs = dot(rq, rDir);
  float rr = length(rq - rDir * rs);
  pick(d, length(vec2(rr - 0.092, rs)) - 0.018, 11.);

  // The rig's hand point is the release point. The palm stays behind the
  // first two fingertips throughout the pitch, including on a cross-body deal.
  vec2 heading = normalize(rHa.xy - rEl.xy + vec2(0., .0001));
  vec3 palm = q - rHa;
  palm.xy = vec2(dot(palm.xy, vec2(heading.y, -heading.x)), dot(palm.xy, heading));
  vec3 heel = rHa - vec3(heading * .13, 0.);
  float wrist = sdCap(q, rCuff - rDir * .02, heel, .060);
  float hand = sdEll(palm - vec3(0., -.099, 0.), vec3(.069, .095, .040));
  float index = sdCap(palm, vec3(-.025, -.084, .001), vec3(-.027, -.005, -.010), .020);
  float middle = sdCap(palm, vec3(.012, -.080, -.003), vec3(.012, .002, -.017), .020);
  float thumb = sdCap(palm, vec3(-.044, -.119, .012), vec3(-.038, -.031, .026), .025);
  hand = smin(hand, min(index, min(middle, thumb)), .014);
  pick(d, smin(wrist, hand, .021), 3.);

  return d;
}

vec4 look(vec3 p) {
  gShade = 1.; gLift = 0.; gGloss = 0.; gMetal = 0.;
  float m = gM; vec3 c;
  if (m < 1.5) { c = vec3(0.85, 0.84, 0.79); gLift = 0.12; }                                      // crisp white dress shirt
  else if (m < 2.5) {
    c = vec3(0.174, 0.173, 0.184); gLift = 0.07; gGloss = 0.10;                                   // tailored charcoal vest
    if (gQ.y > 0.10 && gQ.z < 0.51 && abs(gQ.x) < 0.0055) c *= 0.80;                              // subtle vest center placket
  } else if (m < 3.5) {
    c = vec3(0.84, 0.65, 0.51);                                                                   // warm skin
    vec3 hc = gHc;
    if (hc.y > 0.10 && hc.z > -0.22 && hc.z < 0.18) {
      vec2 he = vec2(abs(hc.x), hc.z);
      float eye = smoothstep(1.2, 0.78, length((he - vec2(0.079, 0.013)) / vec2(0.020, mix(0.022, 0.005, uAct.z))));
      float brow = smoothstep(0.010, 0.005, sdSeg(he, vec2(0.050, 0.080), vec2(0.130, 0.086)));
      float mouth = smoothstep(0.008, 0.004, sdSeg(vec2(hc.x, hc.z), vec2(-0.045, -0.115), vec2(0.045, -0.115)));
      c = mix(c, vec3(0.105, 0.078, 0.066), max(eye, max(brow * 0.75, mouth * 0.6)));
    }
  }
  else if (m < 4.5) { c = vec3(0.13, 0.10, 0.085); gLift = 0.35; }                                // dark hair
  else if (m < 6.5) {
    c = mix(vec3(0.66, 0.15, 0.19), vec3(0.80, 0.65, 0.40), uAct.y);                              // crimson / Macau gold bow tie
    gGloss = mix(0.36, 0.96, uAct.y);
    gMetal = mix(0.04, 0.31, uAct.y);
  }
  else if (m < 7.5) { c = uBack * 1.2; }                                                          // card deck
  else if (m < 9.5) { c = vec3(0.86, 0.71, 0.36); gGloss = 1.0; gMetal = 1.0; gLift = 0.18; }     // brass vest buttons & watch bezel
  else { c = vec3(0.90, 0.885, 0.84); gLift = 0.15; }                                              // folded collar points & cuff ridges
  return vec4(c, m);
}

vec3 normalAt(vec3 p) { vec2 k = vec2(1., -1.); float e = 0.0020; return normalize(k.xyy * map(p + k.xyy * e) + k.yyx * map(p + k.yyx * e) + k.yxy * map(p + k.yxy * e) + k.xxx * map(p + k.xxx * e)); }
float occl(vec3 p, vec3 n) { float o = 0., w = 1.; for (int i = 1; i <= 2; i++) { float h = 0.055 * float(i); o += (h - map(p + n * h)) * w; w *= 0.6; } return clamp(1. - 2.0 * o, 0., 1.); }

void main() {
  vec3 ro = (uEye - vec3(uArm.xy, 0.)) / uArm.z, rd = normalize(uOrg + vUv.x * uDx + (1. - vUv.y) * uDy - uEye);
  float t0 = (ZMAX - ro.z) / rd.z, t1 = -ro.z / rd.z, t = max(0.05, t0), md = 1e3;
  bool hit = false;
  for (int i = 0; i < 52; i++) {
    float d = map(ro + rd * t);
    if (d < 0.0018) { hit = true; break; }
    md = min(md, d); t += d * 0.88;
    if (t > t1) break;
  }
  float px = 0.01 * uRect.w / uRes.y / uArm.z;
  if (!hit) {
    vec3 fp = ro + rd * t1;
    float sh = smoothstep(0.95, 0.15, length(fp.xy - vec2(0., 0.38))) * 0.24;
    oCol = vec4(0.);
    oGeo = vec4(clamp(md / (px * uLine * 2.1), 0., 1.), sh, 1., 1.);
    return;
  }
  vec3 p = ro + rd * t, n = normalAt(p);
  map(p);
  vec4 lk = look(p);
  float tone = max(smoothstep(-0.04, 0.08, dot(n, uLight)), gLift);
  vec3 c = lk.rgb * mix(vec3(0.58, 0.52, 0.56), vec3(1.04, 1.00, 0.95), tone);
  c *= 0.84 + 0.16 * occl(p, n);
  float bounceMask = smoothstep(0.45, -0.45, n.z) * (0.72 + 0.28 * smoothstep(-0.25, 0.65, n.y));
  c += mix(lk.rgb, vec3(1.), 0.14) * uBounce * 0.32 * bounceMask;
  float rim = pow(1.0 - max(dot(n, -rd), 0.0), 3.6) * smoothstep(-0.25, 0.55, n.z) * (0.55 + 0.45 * smoothstep(-0.35, 0.55, dot(n, uLight)));
  c += vec3(1.00, 0.88, 0.60) * (0.18 + uRim) * rim;
  float ndh = max(dot(n, normalize(uLight - rd)), 0.);
  vec3 specCol = mix(vec3(1., 0.94, 0.82), vec3(1., 0.90, 0.58), gMetal);
  c += gGloss * specCol * 0.42 * tone * smoothstep(0.28, 0.52, pow(ndh, 64.));
  c += gMetal * specCol * 0.28 * (0.4 + 0.6 * tone) * pow(ndh, 12.);
  vec3 nv = vec3(n.x, n.z * uTilt.x - n.y * uTilt.y, n.z * uTilt.y + n.y * uTilt.x);
  float z = clamp((t - t0) / max(0.01, (t1 - t0)), 0., 0.9999) * 255.;
  oCol = vec4(clamp(c, 0., 1.), lk.a / 16.);
  oGeo = vec4(nv.xy * 0.5 + 0.5, floor(z) / 255., fract(z));
}
`;

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const spring = (v, w) => ({ v, d: 0, g: v, w });
function settle(s, dt) {
  const y = s.v - s.g, e = Math.exp(-s.w * dt), k = (s.d + s.w * y) * dt;
  s.d = (s.d - s.w * k) * e; s.v = s.g + (y + k) * e;
}

/**
 * Human dealer rig with the exact same interface as createArmRig(L, deck) in ui/arm.mjs.
 */
export function createHumanDealerRig(L, deck, { goldTie = false } = {}) {
  const th = L.tilt * Math.PI / 180, sn = Math.sin(th), cs = Math.cos(th), ox = L.W / 2, oy = L.oy * L.H;
  const toStage = (x, y, z = 0) => { const k = L.d / (L.d - y * sn - z * cs); return { x: ox + (L.cx + x - ox) * k, y: oy + (L.cy + y * cs - z * sn - oy) * k }; };
  const toTable = p => { const Y = p.y - oy, y = L.d * (Y - (L.cy - oy)) / (cs * L.d + Y * sn), k = L.d / (L.d - y * sn); return { x: (p.x - ox) / k - (L.cx - ox), y }; };

  const B = L.name === 'tall' ? { x: 64, y: -252 } : { x: 132, y: -196 };
  const D = toTable(deck);
  const S = (L.name === 'tall' ? 0.62 : 0.72);
  const U = 100 * S;

  const restHand = { x: 0.14, y: 0.72, z: 0.22 };
  const q = {
    yaw: spring(0, 7),
    hx: spring(restHand.x, 12),
    hy: spring(restHand.y, 12),
    hz: spring(restHand.z, 14),
    bow: spring(0, 6),
    fx: spring(0, 22),
    fy: spring(0, 24),
    fz: spring(0, 26),
  };

  let mode = 'idle', attention = null, readyUntil = 0, last = performance.now(), simNow = last, lastQuiet = false, blink = 0, nextBlink = last + 2200;
  let plan = null, planIdx = 0;

  // Bounding canvas on the stage
  const corners = [
    toStage(B.x - 1.0 * U, B.y - 0.3 * U, 2.0 * U),
    toStage(B.x + 1.0 * U, B.y - 0.3 * U, 2.0 * U),
    toStage(B.x - 1.1 * U, B.y + 1.55 * U, 0),
    toStage(B.x + 1.1 * U, B.y + 1.55 * U, 0),
  ];
  const x0 = Math.floor(Math.min(...corners.map(p => p.x))) - 14;
  const x1 = Math.ceil(Math.max(...corners.map(p => p.x))) + 14;
  const y0 = Math.floor(Math.min(...corners.map(p => p.y))) - 14;
  const y1 = Math.ceil(Math.max(...corners.map(p => p.y))) + 14;
  const rect = [x0, y0, x1 - x0, y1 - y0];

  const fixed = {
    rect, tilt: [sn, cs], arm: [B.x / 100, B.y / 100, S, 180 * S],
    eye: [(ox - L.cx) / 100, ((oy - L.cy) * cs + L.d * sn) / 100, ((L.cy - oy) * sn + L.d * cs) / 100],
    org: [(x0 - L.cx) / 100, (y0 - L.cy) * cs / 100, (L.cy - y0) * sn / 100],
    dx: [rect[2] / 100, 0, 0], dy: [0, rect[3] * cs / 100, -rect[3] * sn / 100],
  };

  const point = (ax, ay, az) => toStage(B.x + ax * U, B.y + ay * U, az * U);

  function aimTable(t) {
    if (!t) return { yaw: 0, hx: restHand.x, hy: restHand.y };
    const dx = (t.x - B.x) / U, dy = Math.max(0.4, (t.y - B.y) / U);
    const yaw = clamp(Math.atan2(dx, dy) * 0.65, -0.58, 0.58);
    const r = Math.hypot(dx, dy) || 1;
    return { yaw, hx: clamp(dx / r * 0.72, -0.45, 0.75), hy: clamp(0.68 + dy / r * 0.45, 0.55, 1.18) };
  }

  function step(now = performance.now(), quiet = false) {
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now; simNow = now; lastQuiet = !!quiet;
    if (mode === 'ready' && now > readyUntil) mode = 'idle';
    if (!quiet) {
      if (now > nextBlink + 160) nextBlink = now + 2200 + Math.random() * 3800;
      const b = (now - nextBlink) / 160;
      blink = b > 0 && b < 1 ? 1 - Math.abs(2 * b - 1) : 0;
    } else blink = 0;

    if (plan) {
      while (planIdx < plan.length && now >= plan[planIdx].t) {
        const k = plan[planIdx++];
        q.yaw.g = k.yaw; q.hx.g = k.hx; q.hy.g = k.hy; q.hz.g = k.hz;
      }
      if (planIdx >= plan.length && now > plan.at(-1).t + 260) plan = null;
    } else {
      const a = aimTable(attention);
      q.yaw.g = a.yaw;
      q.hx.g = mode === 'ready' ? a.hx * 0.6 : restHand.x;
      q.hy.g = mode === 'ready' ? 0.88 : restHand.y;
      q.hz.g = mode === 'ready' ? 0.18 : restHand.z;
      q.bow.g = mode === 'bow' ? 1 : 0;
    }

    let moving = !!plan || blink > 0;
    for (const s of Object.values(q)) {
      if (quiet) { s.v = s.g; s.d = 0; continue; }
      settle(s, dt);
      if (Math.abs(s.v - s.g) > 0.004 || Math.abs(s.d) > 0.02) moving = true;
    }
    return moving;
  }

  return {
    kind: 'human',
    rect, live: false, step,
    get tucked() { return mode === 'bow'; },
    head() { step(); return point(q.hx.v + q.fx.v, q.hy.v + q.fy.v, q.hz.v + q.fz.v); },
    cardAngle(rest = 0) { return rest; },
    deal(points, delays) {
      const now = performance.now(), keys = [];
      let lastT = now;
      points.forEach((p, i) => {
        if (!p) return;
        const delay = delays[i] || 0;
        const a = aimTable(toTable(p));
        const t = Math.max(lastT + 1, now + Math.max(0, delay - 65));
        if (!keys.length && delay > 140) {
          keys.push({ t: now + Math.max(20, delay * 0.35), yaw: a.yaw * 0.6, hx: restHand.x + a.hx * 0.25, hy: 0.80, hz: 0.19 });
        }
        keys.push({ t, yaw: a.yaw, hx: a.hx, hy: a.hy, hz: 0.15 });
        lastT = t;
      });
      if (keys.length) {
        const end = keys[keys.length - 1];
        keys.push({ t: end.t + 160, yaw: end.yaw * 0.65, hx: end.hx * 0.6 + restHand.x * 0.4, hy: Math.max(restHand.y, end.hy - 0.08), hz: 0.20 });
      }
      plan = keys.length ? keys : null;
      planIdx = 0; mode = 'idle';
    },
    ready(p) { mode = 'ready'; attention = p ? toTable(p) : D; readyUntil = performance.now() + 2400; },
    street(points, delays) {
      const now = performance.now(), keys = [];
      let lastT = now;
      points.forEach((p, i) => {
        const a = aimTable(p ? toTable(p) : D);
        const t = Math.max(lastT + 1, now + Math.max(0, (delays[i] || 0) - 55));
        keys.push({ t, yaw: a.yaw * 0.7, hx: a.hx, hy: Math.min(1.22, a.hy + 0.12), hz: 0.12 });
        lastT = t;
      });
      if (keys.length) {
        const end = keys[keys.length - 1];
        keys.push({ t: end.t + 140, yaw: end.yaw * 0.8, hx: end.hx * 0.85, hy: Math.min(1.25, end.hy + 0.04), hz: 0.16 });
      }
      plan = keys.length ? keys : null;
      planIdx = 0; mode = 'idle';
    },
    kick() {
      q.fy.d += 2.35;
      q.fz.d -= 0.90;
      q.fx.d += clamp((q.hx.v - restHand.x) * 1.4 + q.yaw.v * 1.15, -1.15, 1.15);
    },
    flash() { q.bow.d += 1.2; },
    nod(p) { const a = aimTable(p ? toTable(p) : null); q.yaw.g = a.yaw; q.bow.d += 1.4; },
    bow(p) { attention = p ? toTable(p) : null; plan = null; mode = 'bow'; },
    rest() { plan = null; mode = 'idle'; q.bow.g = 0; },
    watch(p) { attention = p ? toTable(p) : null; },
    frame() {
      const t = simNow / 1000;
      const breath = lastQuiet ? 0 : Math.sin(t * 1.32) * 0.86 + Math.sin(t * 2.64 + 0.55) * 0.14;
      const swayYaw = lastQuiet ? 0 : Math.sin(t * 0.64 + 0.4) * 0.016;
      return {
        ...fixed,
        joint: [
          q.yaw.v + swayYaw,
          clamp(q.hx.v + q.fx.v, -0.58, 0.86),
          clamp(q.hy.v + q.fy.v, 0.35, 1.32),
          clamp(q.hz.v + q.fz.v, 0.06, 0.55),
        ],
        act: [breath, goldTie ? 1 : 0, blink, q.bow.v],
        line: [0, 0, 0, 0, 0, 0],
      };
    },
  };
}
