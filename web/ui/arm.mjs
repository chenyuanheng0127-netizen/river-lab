// The dealer: a robot arm standing on the far rail, holding the card shoe over the cloth.
// It is drawn by ui/cast.mjs with the figures' pen (same raymarcher, same ink pass), but through the
// table's own camera, so it stands on the CSS table exactly where the numbers below say.  The rig
// further down is plain geometry and timing: it works (and deals from the old spot) without WebGL.

// Units: 1 = 100 table px at arm size 1.  x to the right, y toward the player, z up from the cloth.
export const ARM = `
uniform vec2 uRes;                   // target size in px
uniform float uLine;                 // outline width in px
uniform vec3 uEye, uOrg, uDx, uDy;   // the table's camera: the eye, and the stage plane behind this canvas (table units)
uniform vec4 uRect;                  // the canvas on the stage, px
uniform vec4 uArm;                   // foot x, y (table units), size, reach of the culling line (px)
uniform vec4 uJoint;                 // shoulder, forearm and shoe angles; height of the shoe
uniform vec4 uAct;                   // -, lamp, slack of the hose, -
uniform vec2 uP[3];                  // foot, elbow, shoe on the stage: nothing is drawn far from this line
uniform vec2 uTilt;                  // sin, cos of the table's tilt
uniform vec3 uBack;                  // card back
const float L1 = 1.02, L2 = 0.88, ZMAX = 1.06;
mat2 mA1, mA2, mYaw;
vec2 gE, gW, gF;
vec3 gHose[5];
float gGloss, gGlow, gSlack;
float ext(float d2, float z, float z0, float z1, float e) {            // a flat outline raised from z0 to z1, edges rounded by e
  vec2 w = vec2(d2, abs(z - 0.5 * (z0 + z1)) - 0.5 * (z1 - z0)) + e;
  return min(max(w.x, w.y), 0.) + length(max(w, 0.)) - e;
}
float box2(vec2 p, vec2 b) { vec2 w = abs(p) - b; return min(max(w.x, w.y), 0.) + length(max(w, 0.)); }
float box3(vec3 p, vec3 b, float e) { vec3 w = abs(p) - b + e; return length(max(w, 0.)) + min(max(w.x, max(w.y, w.z)), 0.) - e; }

float map(vec3 p) {
  float d, bb, rr = length(p.xy);
  bb = rr - 0.30;                                                      // the column: flange and bolts, pedestal, shoulder
  if (bb > 0.2) d = bb; else {
    d = ext(rr - 0.265, p.z, 0., 0.05, 0.012); gM = 2.;
    float a = mod(atan(p.y, p.x) + 0.5236, 1.0472) - 0.5236;
    pick(d, length(vec3(rr * cos(a) - 0.212, rr * sin(a), p.z - 0.05)) - 0.024, 3.);
    pick(d, ext(rr - 0.156, p.z, 0.03, 0.47, 0.008), 1.);
    pick(d, ext(rr - 0.169, p.z, 0.105, 0.14, 0.006), 3.);
    pick(d, ext(rr - 0.161, p.z, 0.262, 0.292, 0.004), 6.);            // the band of light that says it is switched on
    pick(d, ext(rr - 0.198, p.z, 0.455, 0.80, 0.024), 2.);
    pick(d, ext(rr - 0.168, p.z, 0.79, 0.822, 0.006), 3.);
    pick(d, ext(rr - 0.128, p.z, 0.80, 0.876, 0.016), 1.);
  }
  bb = sdSeg(p.xy, gE * -0.27, gE) - 0.17;                             // the upper arm: a spine along its back, its motor behind the shoulder
  if (bb > 0.2) d = min(d, bb); else {
    vec2 q = mA1 * p.xy;
    float h = clamp(q.x / L1, 0., 1.);
    pick(d, ext(length(q - vec2(L1 * h, 0.)) - mix(0.138, 0.110, h), p.z, 0.555, 0.735, 0.022), 1.);
    pick(d, ext(sdSeg(q, vec2(0.30, 0.), vec2(0.74, 0.)) - 0.036, p.z, 0.72, 0.752, 0.006), 2.);
    vec3 m = vec3(q.x + 0.25, q.y, p.z - 0.665);
    pick(d, box3(m, vec3(0.115, 0.092, 0.082), 0.022), 1.);
    pick(d, box3(m + vec3(0.04, 0., 0.), vec3(0.03, 0.098, 0.088), 0.008), 2.);                            // the strap that holds it
    pick(d, box3(m + vec3(0.115, 0., -0.01), vec3(0.008, 0.058, 0.04), 0.004), 3.);
  }
  vec2 q2 = mA2 * (p.xy - gE);
  float re = length(q2);
  bb = re - 0.18;                                                      // the elbow
  if (bb > 0.2) d = min(d, bb); else {
    pick(d, ext(re - 0.150, p.z, 0.365, 0.775, 0.02), 2.);
    pick(d, ext(re - 0.158, p.z, 0.536, 0.556, 0.004), 3.);
    pick(d, ext(re - 0.102, p.z, 0.77, 0.832, 0.014), 1.);
    pick(d, ext(box2(q2, vec2(0.062, 0.016)), p.z, 0.825, 0.842, 0.003), 2.);          // the slot on its cap turns with the forearm
    float ae = mod(atan(q2.y, q2.x) + 0.5236, 1.0472) - 0.5236;
    pick(d, length(vec3(re * cos(ae) - 0.127, re * sin(ae), p.z - 0.776)) - 0.017, 3.);
  }
  bb = sdSeg(p.xy, gE, gW) - 0.15;                                     // the forearm and its maker's plate
  if (bb > 0.2) d = min(d, bb); else {
    float h = clamp(q2.x / L2, 0., 1.);
    pick(d, ext(length(q2 - vec2(L2 * h, 0.)) - mix(0.114, 0.100, h), p.z, 0.385, 0.535, 0.02), 1.);
    pick(d, ext(box2(q2 - vec2(0.44, 0.), vec2(0.115, 0.045)) - 0.008, p.z, 0.52, 0.546, 0.004), 3.);
  }
  bb = sdSeg(p.xy, gW - 0.02 * gF, gW + 0.27 * gF) - 0.29;             // the quill and the shoe it carries
  if (bb > 0.2) d = min(d, bb); else {
    float rw = length(p.xy - gW), hb = uJoint.w, top = hb + 0.62;
    pick(d, ext(rw - 0.122, p.z, 0.362, 0.566, 0.014), 2.);
    pick(d, ext(rw - 0.044, p.z, 0.40, top, 0.004), 8.);
    pick(d, ext(rw - 0.064, p.z, top - 0.05, top, 0.012), 3.);
    pick(d, ext(rw - 0.070, p.z, hb + 0.16, 0.37, 0.004), 4.);
    vec3 h = vec3(mYaw * (p.xy - gW), p.z - hb);                       // the shoe: x runs out through its mouth
    vec3 e = vec3(h.xy, p.z - 0.468);                                  // its eye, on a collar that turns with the shoe
    pick(d, ext(rw - 0.130, p.z, 0.425, 0.511, 0.008), 3.);
    pick(d, sdCap(e, vec3(0.09, 0., 0.), vec3(0.142, 0., 0.), 0.04), 2.);
    pick(d, length(e - vec3(0.172, 0., 0.)) - 0.023, 6.);
    float body = box3(h - vec3(0.11, 0., 0.085), vec3(0.298, 0.200, 0.085), 0.03);
    pick(d, max(body, dot(vec2(h.x - 0.30, h.z - 0.17), vec2(0.595, 0.804))), 1.);
    pick(d, ext(box2(h.xy - vec2(0.19, 0.), vec2(0.082, 0.112)) - 0.008, h.z, 0.16, 0.178, 0.003), 7.);   // the top card shows through the lid
    pick(d, sdCap(h, vec3(0.356, -0.118, 0.128), vec3(0.356, 0.118, 0.128), 0.02), 6.);                    // the lamp: a bar of light over the mouth
    pick(d, box3(h - vec3(0.435, 0., 0.02), vec3(0.045, 0.142, 0.007), 0.004), 3.);                        // the lip the cards slide over
    pick(d, box3(h - vec3(0.404, 0., 0.054), vec3(0.012, 0.128, 0.013), 0.002), 5.);
    pick(d, length(vec3(h.x + 0.115, abs(h.y) - 0.128, h.z - 0.17)) - 0.021, 3.);
  }
  bb = sdSeg(p.xy, gHose[0].xy, gHose[4].xy) - gSlack - 0.06;          // the hose from the shoulder to the top of the quill
  if (bb > 0.2) d = min(d, bb); else {
    pick(d, min(min(sdCap(p, gHose[0], gHose[1], 0.019), sdCap(p, gHose[1], gHose[2], 0.019)), min(sdCap(p, gHose[2], gHose[3], 0.019), sdCap(p, gHose[3], gHose[4], 0.019))), 4.);
    pick(d, min(length(p - gHose[0]), length(p - gHose[4])) - 0.036, 2.);
  }
  return d;
}

vec4 look(vec3 p) {
  gShade = 1.; gLift = 0.; gGloss = 0.; gGlow = 0.;
  float m = gM; vec3 c;
  if (m < 1.5) { c = vec3(0.905, 0.872, 0.795); gGloss = 0.5; }                         // ivory enamel
  else if (m < 2.5) { c = vec3(0.262, 0.256, 0.258); gGloss = 0.4; gLift = 0.10; }      // gunmetal
  else if (m < 3.5) { c = vec3(0.790, 0.655, 0.390); gGloss = 1.; }                     // brass
  else if (m < 4.5) { c = vec3(0.120, 0.108, 0.102); gLift = 0.2; }                     // rubber
  else if (m < 5.5) c = vec3(0.050, 0.044, 0.042);
  else if (m < 6.5) { c = mix(vec3(0.93, 0.52, 0.14), vec3(1., 0.86, 0.52), uAct.y); gGlow = 1.; }
  else if (m < 7.5) {
    vec2 h = abs(mYaw * (p.xy - gW) - vec2(0.19, 0.));
    c = max(h.x - 0.082, h.y - 0.112) > -0.022 ? vec3(0.955, 0.935, 0.885) : uBack * 1.25;
  }
  else { c = vec3(0.640, 0.645, 0.655); gGloss = 1.; }                                  // steel
  return vec4(c, m);
}

vec3 normalAt(vec3 p) { vec2 k = vec2(1., -1.); float e = 0.0016; return normalize(k.xyy * map(p + k.xyy * e) + k.yyx * map(p + k.yyx * e) + k.yxy * map(p + k.yxy * e) + k.xxx * map(p + k.xxx * e)); }
float occl(vec3 p, vec3 n) { float o = 0., w = 1.; for (int i = 1; i <= 4; i++) { float h = 0.026 * float(i); o += (h - map(p + n * h)) * w; w *= 0.62; } return clamp(1. - 2.4 * o, 0., 1.); }
float lamp(vec3 p) {                 // how much of the lamp over the table reaches p
  float s = 1., t = 0.03;
  for (int i = 0; i < 22; i++) {
    float d = map(p + uLight * t);
    s = min(s, 9. * d / t);
    t += clamp(d, 0.025, 0.16);
    if (s < 0.02 || p.z + uLight.z * t > ZMAX) break;
  }
  return clamp(s, 0., 1.);
}
void main() {
  vec2 S = uRect.xy + vec2(vUv.x, 1. - vUv.y) * uRect.zw;
  if (min(sdSeg(S, uP[0], uP[1]), sdSeg(S, uP[1], uP[2])) > uArm.w) { oCol = vec4(0.); oGeo = vec4(1., 0., 1., 1.); return; }
  mA1 = rot(uJoint.x); mA2 = rot(uJoint.y); mYaw = rot(uJoint.z);
  gE = L1 * vec2(cos(uJoint.x), sin(uJoint.x)); gW = gE + L2 * vec2(cos(uJoint.y), sin(uJoint.y)); gF = vec2(cos(uJoint.z), sin(uJoint.z));
  vec3 A = vec3(0., 0., 0.876), B = vec3(gW, uJoint.w + 0.62);
  vec2 ch = B.xy - A.xy, nn = normalize(vec2(-ch.y, ch.x));
  if (dot(nn, gE) < 0.) nn = -nn;                                      // it hangs on the elbow's side
  gSlack = uAct.z;
  vec3 C = 0.5 * (A + B) + vec3(nn * 2. * gSlack, 0.16);
  for (int i = 0; i < 5; i++) { float u = float(i) * 0.25; gHose[i] = mix(mix(A, C, u), mix(C, B, u), u); }

  vec3 ro = (uEye - vec3(uArm.xy, 0.)) / uArm.z, rd = normalize(uOrg + vUv.x * uDx + (1. - vUv.y) * uDy - uEye);
  float t0 = (ZMAX - ro.z) / rd.z, t1 = -ro.z / rd.z, t = t0, md = 1e3;
  bool hit = false;
  for (int i = 0; i < 64; i++) {
    float d = map(ro + rd * t);
    if (d < 0.0012) { hit = true; break; }
    md = min(md, d); t += d * 0.9;
    if (t > t1) break;
  }
  float px = 0.01 * uRect.w / uRes.y / uArm.z;                         // size of one pixel in the arm's units
  if (!hit) {                        // the cloth: only the arm's shadow falls here
    oCol = vec4(0.);
    oGeo = vec4(clamp(md / (px * uLine * 2.), 0., 1.), (1. - lamp(ro + rd * t1)) * 0.36, 1., 1.);
    return;
  }
  vec3 p = ro + rd * t, n = normalAt(p);
  map(p);
  vec4 lk = look(p);
  float tone = max(smoothstep(-0.03, 0.05, dot(n, uLight)) * smoothstep(0.30, 0.50, lamp(p + n * 0.014)), gLift);
  vec3 c = lk.rgb * mix(vec3(0.57, 0.51, 0.56), vec3(1.04, 1.00, 0.95), tone);
  c *= 0.80 + 0.20 * occl(p, n);
  c += lk.rgb * uBounce * 0.20 * smoothstep(0.5, -0.4, n.z);                                   // the cloth throws its colour back up
  c += gGloss * vec3(1., 0.95, 0.85) * 0.5 * tone * smoothstep(0.35, 0.5, pow(max(dot(n, normalize(uLight - rd)), 0.), 160.));
  c = mix(c, lk.rgb, gGlow);
  vec3 nv = vec3(n.x, n.z * uTilt.x - n.y * uTilt.y, n.z * uTilt.y + n.y * uTilt.x);           // as the screen sees it, for the ink
  float z = clamp((t - t0) / (t1 - t0), 0., 0.9999) * 255.;
  oCol = vec4(clamp(c, 0., 1.), lk.a / 16.);
  oGeo = vec4(nv.xy * 0.5 + 0.5, floor(z) / 255., fract(z));
}
`;

// ---------------------------------------------------------------- the rig
const TAU = Math.PI * 2, L1 = 1.02, L2 = 0.88;
const spring = (v, w) => ({ v, d: 0, g: v, w });                         // value, speed, goal, stiffness
function settle(s, dt) {             // critically damped: it arrives without ringing, whatever the frame time
  const y = s.v - s.g, e = Math.exp(-s.w * dt), k = (s.d + s.w * y) * dt;
  s.d = (s.d - s.w * k) * e; s.v = s.g + (y + k) * e;
}
const near = (a, ref) => a + TAU * Math.round((ref - a) / TAU);          // the same direction, written closest to ref
function sample(keys, f, t) {        // a track of keys, read at time t
  if (t <= keys[0].t) return keys[0][f];
  for (let i = 1; i < keys.length; i++) if (t < keys[i].t) { const a = keys[i - 1], b = keys[i]; return a[f] + (b[f] - a[f]) * (t - a.t) / (b.t - a.t); }
  return keys[keys.length - 1][f];
}

// L is the table layout (ui/table-view.mjs), deck the stage point the cards used to come from.
export function createArmRig(L, deck) {
  const th = L.tilt * Math.PI / 180, sn = Math.sin(th), cs = Math.cos(th), ox = L.W / 2, oy = L.oy * L.H;
  const toStage = (x, y, z = 0) => { const k = L.d / (L.d - y * sn - z * cs); return { x: ox + (L.cx + x - ox) * k, y: oy + (L.cy + y * cs - z * sn - oy) * k }; };
  const toTable = p => { const Y = p.y - oy, y = L.d * (Y - (L.cy - oy)) / (cs * L.d + Y * sn), k = L.d / (L.d - y * sn); return { x: (p.x - ox) / k - (L.cx - ox), y }; };
  const B = L.name === 'tall' ? { x: 74, y: -254 } : { x: 145, y: -188 };              // its foot: on the far rail, right of the far seat
  const D = toTable(deck), S = Math.hypot(D.x - B.x, D.y - B.y) / 153.9, U = 100 * S;  // sized so that it just reaches the deck
  const side = B.x > D.x ? -1 : 1;                                                     // the elbow stays over the cloth
  const home = { x: D.x, y: D.y - 0.14 * U };                                          // where the shoe waits and deals the hands from
  const reach = { x: D.x, y: D.y + 0.22 * U };                                         // as far as it leans out to lay the board
  const park = { x: B.x + side * 1.75 * U, y: B.y + (L.name === 'tall' ? 0.36 : 0.12) * U };   // drawn back along the rail: out of the way at showdown
  const q = { x: spring(home.x, 8), y: spring(home.y, 8), yaw: spring(Math.PI / 2, 6.5), lift: spring(0.10, 12), kick: spring(0, 38), lamp: spring(0.2, 7) };
  let mode = 'idle', plan = null, attention = null, honour = null, target = reach, readyUntil = 0, last = performance.now(), J = null, tucked = false;

  function ik(x, y) {                // both links for a wrist at (x, y), in arm units from the foot
    const r0 = Math.hypot(x, y) || 1, r = Math.min(L1 + L2 - 0.04, Math.max(0.5, r0));
    x *= r / r0; y *= r / r0;
    const a1 = Math.atan2(y, x) + side * Math.acos(Math.min(1, Math.max(-1, (r * r + L1 * L1 - L2 * L2) / (2 * r * L1))));
    const ex = L1 * Math.cos(a1), ey = L1 * Math.sin(a1);
    return { a1, a2: Math.atan2(y - ey, x - ex), ex, ey, wx: x, wy: y, r };
  }
  function solve() {
    const f = [Math.cos(q.yaw.v), Math.sin(q.yaw.v)];
    J = ik((q.x.v - B.x) / U - f[0] * q.kick.v, (q.y.v - B.y) / U - f[1] * q.kick.v); J.f = f;
  }
  function step(now = performance.now(), quiet = false) {
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    if (mode === 'ready' && now > readyUntil) mode = 'idle';
    if (plan && (quiet || now > plan[plan.length - 1].t)) plan = null;
    if (plan) {                      // a spring trails a moving goal by 2/w, less the half frame the goal is held: read the track that much ahead and it is on time
      for (const k of ['x', 'y', 'yaw', 'lift']) { const s = q[k]; s.w = k === 'yaw' ? 70 : k === 'lift' ? 26 : 22; s.g = sample(plan, k, now + 2000 / s.w - dt * 500); }
    } else {
      const at = mode === 'bow' ? park : home;
      const look = mode === 'bow' ? honour : mode === 'ready' ? Math.atan2(target.y - home.y, target.x - home.x)
        : attention ? Math.atan2(attention.y - home.y, attention.x - home.x) : Math.PI / 2;
      q.x.g = at.x; q.y.g = at.y; q.x.w = q.y.w = mode === 'bow' ? 7 : 8;
      q.lift.g = mode === 'ready' ? 0.08 : mode === 'bow' ? 0.17 : 0.10; q.lift.w = 12;
      q.yaw.g = near(look, q.yaw.v); q.yaw.w = mode === 'ready' ? 12 : 6.5;
    }
    let moving = !!plan;
    for (const k in q) {
      const s = q[k], px = k === 'x' || k === 'y';
      if (quiet) { s.v = s.g; s.d = 0; continue; }
      settle(s, dt);
      if (Math.abs(s.v - s.g) > (px ? 0.05 : 0.002) || Math.abs(s.d) > (px ? 0.6 : 0.03)) moving = true; else { s.v = s.g; s.d = 0; }
    }
    if (!moving) q.yaw.v = q.yaw.g = near(q.yaw.v, 0);
    // Parked, it lies along the far rail where the far seat's plate is: it goes behind the plates then (css/table.css), and comes
    // back in front once it is most of the way out again, before a card can leave the shoe.
    const hx = home.x - park.x, hy = home.y - park.y, out = ((q.x.v - park.x) * hx + (q.y.v - park.y) * hy) / (hx * hx + hy * hy);
    tucked = mode === 'bow' || (tucked && out < 0.65);
    solve();
    return moving;
  }
  const key = t => ({ t, x: q.x.v, y: q.y.v, yaw: q.yaw.v, lift: q.lift.v });
  const hold = (keys, ms) => { const k = keys[keys.length - 1]; keys.push({ ...k, t: k.t + ms }); return keys; };
  const after = (keys, t) => Math.max(t, keys[keys.length - 1].t + 1);
  const point = (ax, ay, z) => toStage(B.x + ax * U, B.y + ay * U, z * U);

  // The canvas: everywhere the arm and its shadow can be.
  const spots = [[point(0, 0, 0), 60], [point(0, 0, 0.95), 26], [point(0, 0, 0.7), 52]];   // the last is the motor swinging behind the shoulder
  for (const p of [home, reach, park, { x: home.x - 14 * S, y: home.y }, { x: home.x + 14 * S, y: home.y }]) {
    const j = ik((p.x - B.x) / U, (p.y - B.y) / U);
    spots.push([toStage(p.x, p.y), 66], [point(j.wx, j.wy, 0.8), 14], [point(j.ex, j.ey, 0), 60], [point(j.ex, j.ey, 0.85), 22]);
  }
  const x0 = Math.floor(Math.min(...spots.map(([p, r]) => p.x - r * S))), x1 = Math.ceil(Math.max(...spots.map(([p, r]) => p.x + r * S)));
  const y0 = Math.floor(Math.min(...spots.map(([p, r]) => p.y - r * S))), y1 = Math.ceil(Math.max(...spots.map(([p, r]) => p.y + r * S)));
  const rect = [x0, y0, x1 - x0, y1 - y0];
  const fixed = {
    rect, tilt: [sn, cs], arm: [B.x / 100, B.y / 100, S, 80 * S],
    eye: [(ox - L.cx) / 100, ((oy - L.cy) * cs + L.d * sn) / 100, ((L.cy - oy) * sn + L.d * cs) / 100],
    org: [(x0 - L.cx) / 100, (y0 - L.cy) * cs / 100, (L.cy - y0) * sn / 100],
    dx: [rect[2] / 100, 0, 0], dy: [0, rect[3] * cs / 100, -rect[3] * sn / 100],
  };
  solve();

  return {
    rect, live: false, step,
    get tucked() { return tucked; },
    // where a card leaves the shoe (stage px), and how it lies there (degrees, for a card that will come to rest at `rest`)
    head() { step(); return point(J.wx + J.f[0] * 0.2, J.wy + J.f[1] * 0.2, q.lift.v); },
    cardAngle(rest = 0) { const a = Math.atan2(J.f[1] * cs, J.f[0]) * 180 / Math.PI + 90; return a + 180 * Math.round((rest - a) / 180); },
    // pitch one card to each stage point, `delays[i]` ms from now: the mouth is turned to every seat as its card leaves
    deal(points, delays) {
      const now = performance.now(), keys = [key(now)], lead = delays[0] || 0;
      let yaw = q.yaw.v, first = true;
      points.forEach((p, i) => {
        if (!p) return;
        const t = toTable(p), dx = t.x - home.x, dy = t.y - home.y, n = Math.hypot(dx, dy) || 1;
        yaw = near(Math.atan2(dy, dx), yaw);
        if (first && lead > 150) {       // the shuffle: two taps of the shoe as it comes round to the first seat
          for (const [u, lift] of [[0.2, 0.18], [0.42, 0.07], [0.64, 0.16], [0.86, 0.07]]) keys.push({ t: now + lead * u, x: home.x, y: home.y, yaw: keys[0].yaw + (yaw - keys[0].yaw) * u, lift });
          q.lamp.v = 1;
        }
        first = false;
        keys.push({ t: after(keys, now + delays[i]), x: home.x + dx / n * 12 * S, y: home.y + dy / n * 9 * S, yaw, lift: 0.07 });
      });
      plan = hold(keys, 260); mode = 'idle';
    },
    // the board is next: turn to where its first card will lie
    ready(p) { mode = 'ready'; target = toTable(p); readyUntil = performance.now() + 2600; },
    // lay the board cards, leaning further out with each one, then draw back
    street(points, delays) {
      const now = performance.now(), keys = [key(now)], n = points.length;
      let yaw = q.yaw.v, k = null;
      points.forEach((p, i) => {
        const t = toTable(p), u = n > 1 ? (i + 1) / n : 0.7, x = home.x + (t.x - home.x) * 0.16 * u, y = home.y + (reach.y - home.y) * u;
        yaw = near(Math.atan2(t.y - y, t.x - x), yaw);
        keys.push(k = { t: after(keys, now + delays[i]), x, y, yaw, lift: 0.07 });
      });
      if (k) keys.push({ ...k, t: k.t + 130, y: reach.y });              // the follow-through
      plan = hold(keys, 200); mode = 'idle';
    },
    kick() { q.kick.d += 3.2; q.lamp.v = 1; },                           // a card leaves: recoil, and the lamp flares
    flash() { q.lamp.v = 1; },
    nod(p) { const t = toTable(p), dx = t.x - q.x.v, dy = t.y - q.y.v, n = Math.hypot(dx, dy) || 1; q.x.d += dx / n * 150 * S; q.y.d += dy / n * 150 * S; },   // a short dip toward a seat
    bow(p) {                         // showdown: back to the rail, turned to the winner; the middle belongs to the hands
        const t = p ? toTable(p) : null, a = t ? Math.atan2(t.y - park.y, t.x - park.x) : Math.PI / 2;
        // never up into the far seat's plate, never back under its own forearm
        honour = side < 0 ? (a > 0.95 && a < 2.8 ? a : Math.cos(a) > 0 ? 0.95 : 2.8) : (a > 0.34 && a < 2.19 ? a : Math.cos(a) > 0 ? 0.34 : 2.19);
        plan = null; mode = 'bow'; q.lamp.v = 1;
      },
    rest() { plan = null; mode = 'idle'; },
    watch(p) { attention = p ? toTable(p) : null; },                     // whose turn it is
    frame() {                        // everything the shader needs
      const b = point(0, 0, 0.3), e = point(J.ex, J.ey, 0.3), h = point(J.wx + J.f[0] * 0.13, J.wy + J.f[1] * 0.13, 0.15);
      return { ...fixed, joint: [J.a1, J.a2, Math.atan2(J.f[1], J.f[0]), q.lift.v], act: [0, q.lamp.v, Math.sqrt(Math.max(0.0004, 0.69 - J.r * J.r / 4)), 0], line: [b.x, b.y, e.x, e.y, h.x, h.y] };
    },
  };
}
