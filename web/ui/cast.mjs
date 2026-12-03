// The cast: opponents as small 3D busts, and the squid as a real little model.
// Everything is a signed-distance scene raymarched in one shared WebGL2 context, inked with a
// line pass (silhouette, creases, material borders) so it reads as a drawing of a real figure,
// then blitted into ordinary 2D canvases:  <canvas class="figure" data-fig="name" data-tone="#hex">
// and <canvas class="squid3d">.  No WebGL2 → nothing happens and the monograms / flat glyph stay.
// Figures are generic by construction (hashed from the seat name): never a likeness of anyone.
// The dealer's arm (ui/arm.mjs) is drawn with the same pen into <canvas class="dealer-arm">; the
// armRig property of that canvas says where its joints are.

import { ARM } from './arm.mjs';
import { HUMAN_DEALER } from './dealer.mjs';

import { BEAUTY_GLSL, CAST_POSES, EXTRA_CAST_PRESETS } from './art/cast-models.mjs';

const VERT = `#version 300 es
in vec2 aPos; out vec2 vUv;
void main() { vUv = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0., 1.); }`;

const COMMON = `#version 300 es
precision highp float;
in vec2 vUv;
layout(location = 0) out vec4 oCol;
layout(location = 1) out vec4 oGeo;
uniform vec4 uView;                  // centre x, centre y, half height, aspect
uniform vec3 uLight, uBounce;
uniform float uRim;
uniform vec4 uAnim;                  // breath, blink, time, glow
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
float smin(float a, float b, float k) { float h = clamp(0.5 + 0.5 * (b - a) / k, 0., 1.); return mix(b, a, h) - k * h * (1. - h); }
float smax(float a, float b, float k) { return -smin(-a, -b, k); }
float sdEll(vec3 p, vec3 r) { float k0 = length(p / r), k1 = length(p / (r * r)); return k0 * (k0 - 1.) / max(k1, 1e-4); }
float sdCap(vec3 p, vec3 a, vec3 b, float r) { vec3 pa = p - a, ba = b - a; return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0., 1.)) - r; }
float sdSeg(vec2 p, vec2 a, vec2 b) { vec2 pa = p - a, ba = b - a; return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0., 1.)); }
float sdTorus(vec3 p, float R, float r) { return length(vec2(length(p.xz) - R, p.y)) - r; }
float gM, gShade, gLift;             // material of the nearest surface; drawn-in shadow (1 = none); how much its shadow side is lifted
void pick(inout float d, float e, float m) { if (e < d) { d = e; gM = m; } }
`;

// ---------------------------------------------------------------- the figure
const FIGURE = `
uniform vec3 uSkin, uHair, uCloth, uAccent;
uniform vec4 uKind;                  // hair style, outfit, accessory, build
uniform vec4 uFace;                  // beard, jaw width, brow tilt, hair parting side
uniform vec4 uPose;                  // body yaw, head yaw, head pitch, lean
vec3 gH, gB;                         // head-space and body-space position of the last sample
const vec3 PIV = vec3(0., 0.36, -0.03);
float sdBox2(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }

${BEAUTY_GLSL}
uniform vec2 uExpression; // smile and eye intensity
float map(vec3 p) {
  p.yz = rot(0.10) * p.yz;
  p.zy += vec2(-0.16, 0.05) * uPose.w * (p.y + 0.5);                                           // leaning in brings the head forward and down
  vec3 b = p; b.xz = rot(uPose.x) * b.xz; b.y -= uAnim.x * 0.008; gB = b;
  vec3 h = b - PIV; h.xz = rot(uPose.y) * h.xz; h.yz = rot(uPose.z) * h.yz; h += PIV; gH = h;
  if (uBeauty > .5) return beautyMap(b,h);
  float build = uKind.w, sw = 0.335 + 0.035 * build;
  vec3 ba = vec3(abs(b.x), b.y, b.z);
  // torso: shoulder line, chest, upper arms hanging a little apart so the armpit draws a line
  float sh = sdEll(b - vec3(0., 0.030, -0.02), vec3(sw + 0.03, 0.100, 0.150 + 0.015 * build));
  float chest = sdEll(b - vec3(0., -0.33, 0.), vec3(0.270 + 0.035 * build, 0.47, 0.180 + 0.025 * build));
  float torso = smin(smin(sh, chest, 0.10), sdCap(ba, vec3(sw, 0., -0.02), vec3(sw + 0.050, -0.56, 0.01), 0.082 + 0.012 * build), 0.075);
  if (uKind.y < 0.5) torso = smin(torso, sdTorus(b - vec3(0., 0.135, -0.036), 0.098, 0.016), 0.02);                       // crew collar
  else if (uKind.y < 1.5) torso = smin(smin(torso, sdTorus(b - vec3(0., 0.150, -0.030), 0.110, 0.034), 0.03),            // hoodie: thick collar + hood
                                       sdEll(b - vec3(0., 0.150, -0.150), vec3(0.19, 0.100, 0.110)), 0.06);
  else torso = smin(torso, sdTorus(b - vec3(0., 0.150, -0.036), 0.096, 0.019), 0.015);                                    // shirt / jacket collar
  float neck = sdCap(b, vec3(0., 0.10, -0.035), vec3(0., 0.40, -0.015), 0.078 + 0.010 * build);
  // head: cranium, jaw, chin, nose, ears
  vec3 he = vec3(abs(h.x), h.y, h.z);
  float head = smin(sdEll(h - vec3(0., 0.620, -0.008), vec3(0.168, 0.200, 0.196)), sdEll(h - vec3(0., 0.505, 0.028), vec3(0.146 + 0.012 * uFace.y, 0.147, 0.152)), 0.07);
  head = smin(head, length(h - vec3(0., 0.392, 0.105)) - 0.058, 0.07);
  head = smin(head, sdEll(h - vec3(0., 0.508, 0.174), vec3(0.018, 0.040, 0.030)), 0.045);
  head = smin(head, sdEll(he - vec3(0.166, 0.565, -0.012), vec3(0.022, 0.048, 0.030)), 0.012);
  float skin = smin(head, neck, 0.045);
  float d = smin(skin, torso, 0.04); gM = torso < skin ? 3. : 1.;
  // hair
  float hs = uKind.x, side = uFace.w, front = smoothstep(0.02, 0.15, h.z);
  if (hs < 5.5 || hs > 6.5) {        // 6 = bald
    float line = 0.612 + 0.50 * h.z; // hairline: high at the brow, low at the nape
    vec3 hc = vec3(0., 0.632, -0.016), hr = vec3(0.180, 0.222, 0.212);
    float burn = sdCap(he, vec3(0.160, 0.630, 0.035), vec3(0.158, 0.552, 0.050), 0.015), hair;
    if (hs < 0.5) {                  // crop with a short quiff and a ragged fringe
      line += (0.030 * smoothstep(0.070, 0.135, he.x) + 0.010 * sin(h.x * 64. + side)) * front;
      hair = smin(smax(sdEll(h - hc, hr), line - h.y, 0.010), sdEll(h - vec3(0.02 * side, 0.792, 0.105), vec3(0.120, 0.052, 0.085)), 0.05);
      hair = smin(hair, burn, 0.02);
    } else if (hs < 1.5) {           // side part: the fringe sweeps across the forehead
      line -= 0.085 * smoothstep(-0.13, 0.13, h.x * side) * front;
      hair = smin(smax(sdEll(h - hc, hr + vec3(0.006, 0.014, 0.008)), line - h.y, 0.018), sdEll(h - vec3(0.055 * side, 0.790, 0.085), vec3(0.130, 0.058, 0.110)), 0.06);
      hair = smin(hair, burn, 0.02);
    } else if (hs < 2.5) {           // long, parted in the middle, falling behind the shoulders
      line -= 0.070 * smoothstep(0.015, 0.125, he.x) * front;
      hair = smin(smax(sdEll(h - hc, hr + vec3(0.010, 0.012, 0.010)), line - h.y, 0.018), max(sdEll(h - vec3(0., 0.42, -0.075), vec3(0.212, 0.345, 0.165)), h.z - 0.040), 0.05);
    } else if (hs < 3.5) {           // pulled back into a bun
      hair = smin(smax(sdEll(h - hc, hr - vec3(0.004, 0.008, 0.004)), line + 0.012 - h.y, 0.014), length(h - vec3(0., 0.862, -0.095)) - 0.076, 0.03);
    } else if (hs < 4.5) {           // buzz cut, temples squared off
      line += 0.030 * smoothstep(0.075, 0.135, he.x) * front;
      hair = smin(smax(sdEll(h - hc, hr - vec3(0.007, 0.016, 0.010)), line - h.y, 0.008), burn + 0.004, 0.012);
    } else if (hs < 5.5) {           // cap: crown and brim over cropped hair
      hair = smax(sdEll(h - hc, hr - vec3(0.006, 0.014, 0.008)), line - h.y, 0.012);
      float crown = smax(sdEll(h - vec3(0., 0.640, -0.012), vec3(0.192, 0.214, 0.220)), 0.672 + 0.10 * h.z - h.y, 0.012);
      pick(d, min(crown, sdEll(h - vec3(0., 0.680, 0.232), vec3(0.150, 0.016, 0.125))), 4.);
    } else {                         // bob with a straight fringe
      line -= 0.055 * front;
      hair = smin(smax(sdEll(h - hc, hr + vec3(0.012, 0.012, 0.010)), line - h.y, 0.016), max(max(sdEll(h - vec3(0., 0.545, -0.030), vec3(0.207, 0.215, 0.195)), h.z - 0.085), 0.415 - h.y), 0.04);
    }
    pick(d, hair, 2.);
  }
  // accessories
  float ac = uKind.z;
  if (ac > 0.5 && ac < 2.5) {        // sunglasses (solid lens) or glasses (rim only)
    vec3 q = he - vec3(0.071, 0.578, 0.180);
    float lens = sdBox2(q.xy, vec2(0.050, 0.031), 0.016);
    float g = ac < 1.5 ? max(lens, abs(q.z) - 0.010) - 0.004 : max(abs(lens) - 0.0016, abs(q.z) - 0.006) - 0.0016;
    g = min(g, sdCap(h, vec3(-0.024, 0.590, 0.184), vec3(0.024, 0.590, 0.184), 0.0040));
    pick(d, min(g, sdCap(he, vec3(0.121, 0.588, 0.172), vec3(0.165, 0.592, 0.), 0.0040)), 15.);
  } else if (ac > 2.5 && ac < 3.5) { // headphones
    vec3 q = h - vec3(0., 0.585, -0.012);
    float band = max(length(vec2(length(q.xy / vec2(1., 1.24)) - 0.196, q.z)) - 0.014, -q.y);
    vec3 c = he - vec3(0.192, 0.562, -0.012);
    pick(d, min(band, max(length(c.yz) - 0.064, abs(c.x) - 0.028) - 0.012), 6.);
  }
  return d;
}
`;

const FIGURE_LOOK = `
const float BOUND = 0.64;
vec4 look(vec3 n) {                  // colour + material id of the hit point (reads gM / gH / gB)
  vec3 h = gH, b = gB, he = vec3(abs(h.x), h.y, h.z);
  if (uBeauty > .5) return beautyLook(h,b,n,uAnim.y,0.,.15);
  float m = gM; vec3 c = uCloth;
  gShade = 1.; gLift = 0.;
  if (m < 1.5) {
    c = uSkin;
    if (h.y < 0.372 && length(h - vec3(0., 0.392, 0.105)) > 0.080) gShade = smoothstep(0.31, 0.225, h.y);   // the head's shadow on the neck
    if (uKind.x > 4.5 && uKind.x < 5.5 && h.y > 0.628 && h.z > 0.08) gShade = 0.25;            // under the cap's brim
    if (h.z > 0.02 && h.y > 0.345) { // the face
      float yb = 0.468 + 0.95 * max(0.125 - h.z, 0.);                                          // jaw line, rising into the sideburns
      float lips = length((h.xy - vec2(0., 0.428)) / vec2(0.050, 0.019));
      float tache = step(abs(h.y - 0.449), 0.013) * step(he.x, 0.060);
      float beard = max(step(h.y, yb) * step(1., lips), tache);
      if (uFace.x > .5 && uFace.x < 1.5 && beard > .5) c = mix(c,uHair,.52);
      if (uFace.x > 1.5 && beard > 0.5) { c = uHair; m = 10.; }
      if (m < 1.5) {
        float eye = smoothstep(1.2, 0.8, length((he.xy - vec2(0.068, 0.576)) / vec2(0.0175 + .003*uExpression.y, mix(0.0235 + .006*uExpression.y, 0.0045, uAnim.y))));
        float brow = smoothstep(0.0070, 0.0040, sdSeg(he.xy, vec2(0.040, 0.624 + 0.018 * uFace.z), vec2(0.100, 0.628 - 0.018 * uFace.z)));
        float mouth = smoothstep(0.0050, 0.0025, sdSeg(he.xy, vec2(0., 0.428), vec2(.028+.010*uExpression.x, .428+.010*uExpression.x)));
        c = mix(c, vec3(0.105, 0.078, 0.066), max(eye, max(brow * 0.8, mouth * 0.65)));
      }
      if (uExpression.x > .8) {
        float grin = sdSeg(he.xy,vec2(.004,.426),vec2(.041,.437));
        c = mix(c, vec3(.37,.19,.15), 1.-smoothstep(.002,.006,grin));
      }
    }
  } else if (m < 2.5) {
    c = uKind.x > 3.5 && uKind.x < 4.5 ? mix(uSkin, uHair, 0.62) : uHair; gLift = 0.45;
  } else if (m < 3.5) {                // the outfit is drawn onto the torso
    float k = uKind.y, front = step(0., b.z);
    vec2 q = vec2(abs(b.x), b.y);
    float ring = length(vec2(length(b.xz - vec2(0., -0.036)) - 0.098, b.y - 0.140));           // distance to the collar line
    if (k < 0.5) { if (ring < 0.024) { c = uCloth * 0.82; m = 9.; } }                          // tee: ribbed collar
    else if (k < 1.5) {              // hoodie: drawstrings
      float cord = min(sdSeg(q, vec2(0.040, 0.115), vec2(0.046, -0.105)), length(q - vec2(0.046, -0.118)) - 0.006);
      if (front > 0.5 && cord < 0.0075) { c = vec3(0.90, 0.87, 0.80); m = 9.; }
    } else if (k < 2.5) {            // jacket, shirt and tie
      float w = 0.112 * clamp((b.y + 0.33) / 0.47, 0., 1.);
      float tw = b.y > 0.078 ? 0.027 : 0.016 + 0.075 * (0.078 - b.y);
      if (ring < 0.029 && b.y > 0.118) { c = vec3(0.95, 0.94, 0.90); m = 7.; }
      else if (front > 0.5 && q.x < w) {
        c = vec3(0.95, 0.94, 0.90); m = 7.;
        if (q.x < tw && b.y < 0.125) { c = uAccent; m = 8.; }
      } else if (front > 0.5 && q.x < w + 0.074 * smoothstep(-0.33, -0.12, b.y) * (1. - smoothstep(0.03, 0.13, b.y))) { c = uCloth * 1.14 + 0.012; m = 9.; }
    } else if (k < 3.5) {            // open-collar shirt
      float w = 0.078 * clamp((b.y - 0.005) / 0.125, 0., 1.);
      if (front > 0.5 && q.x < w && b.y < 0.135) { c = uSkin; m = 1.; }
      else if (ring < 0.032 || (front > 0.5 && q.x < w + 0.044 && b.y > 0.02 && b.y < 0.15)) { c = uCloth * 1.10; m = 9.; }
      else if (front > 0.5 && q.x < 0.0045 && b.y < 0.005) c = uCloth * 0.72;
    } else if (k < 4.5) {            // open jacket over a tee
      float w = 0.085 + 0.035 * smoothstep(0.12, -0.30, b.y);
      if (ring < 0.023) { c = uAccent * 0.84; m = 7.; }
      else if (front > 0.5 && q.x < w) { c = uExpression.x > .8 ? vec3(.76,.73,.65) : uAccent; m = 7.; }
      else if (front > 0.5 && q.x < w + 0.013) { c = uCloth * 0.66; m = 9.; }
    } else if (k > 8.5) {            // Dad's knitted V-neck over a shirt
      float v = .135 - q.x*1.2;
      if ((q.x > .245 && b.y < .03) || (front > .5 && b.y > .17-v)) { c = vec3(.79,.77,.71); m=7.; }
      else c *= .91 + .09*cos(q.x*210.)*cos(b.y*180.);
    } else {                         // open-collar shirt with subtle gold necklace/collar accent
      float w = 0.082 * clamp((b.y - 0.005) / 0.125, 0., 1.);
      float chain = abs(length((b.xy - vec2(0., 0.145)) / vec2(0.056, 0.105)) - 1.0);
      if (front > 0.5 && q.x < w && b.y < 0.135) {
        if (chain < 0.075 && b.y < 0.125) { c = mix(uAccent, vec3(0.95, 0.82, 0.44), 0.5); m = 8.; gLift = 0.35; }
        else { c = uSkin; m = 1.; }
      }
      else if (ring < 0.032 || (front > 0.5 && q.x < w + 0.044 && b.y > 0.02 && b.y < 0.15)) { c = uCloth * 1.12; m = 9.; }
      else if (front > 0.5 && q.x < 0.006 && b.y < 0.005) { c = mix(uCloth * 0.72, uAccent, 0.35); }
    }
  } else if (m < 4.5) c = uAccent * (h.y < 0.695 && h.z > 0.13 ? 0.70 : 1.);                  // cap, darker under the brim
  else if (m < 6.5) c = vec3(0.150, 0.145, 0.150);
  else c = vec3(0.075, 0.068, 0.070);
  return vec4(c, m);
}
`;

// ------------------------------------------------- march, light, write colour + geometry
const MAIN = `
uniform vec2 uRes;                   // target size in px
uniform float uLine;                 // outline width in px
const float CAM = 4.2;
vec3 normalAt(vec3 p) { vec2 e = vec2(0.0012, 0.); return normalize(vec3(map(p + e.xyy) - map(p - e.xyy), map(p + e.yxy) - map(p - e.yxy), map(p + e.yyx) - map(p - e.yyx))); }
float occl(vec3 p, vec3 n) { float o = 0., w = 1.; for (int i = 1; i <= 2; i++) { float h = 0.042 * float(i); o += (h - map(p + n * h)) * w; w *= 0.62; } return clamp(1. - 2.6 * o, 0., 1.); }
void main() {
  vec2 s = (vUv * 2. - 1.) * vec2(uView.z * uView.w, uView.z);
  vec3 ro = vec3(uView.xy, CAM), rd = normalize(vec3(s, -CAM));
  float inv = -1. / rd.z, t0 = (CAM - BOUND) * inv, t1 = (CAM + BOUND) * inv, t = t0, md = 1e3;
  bool hit = false;
  for (int i = 0; i < 48; i++) {
    float d = map(ro + rd * t);
    if (d < 0.0011) { hit = true; break; }
    md = min(md, d); t += d * 0.90;
    if (t > t1) break;
  }
  float px = 2. * uView.z / uRes.y;                                                            // world size of one pixel
  if (!hit) { oCol = vec4(0.); oGeo = vec4(clamp(md / (px * uLine * 2.), 0., 1.), 0., 1., 1.); return; }
  vec3 p = ro + rd * t, n = normalAt(p);
  map(p);
  vec4 lk = look(n);
  float shade = gShade, ao = occl(p, n), lit = dot(n, uLight);
  float tone = max(smoothstep(-0.03, 0.05, lit) * shade, gLift);                               // a drawing's light: one clean terminator
  vec3 c = lk.rgb * mix(vec3(0.60, 0.53, 0.58), vec3(1.04, 1.00, 0.95), tone);
  c *= 0.84 + 0.16 * ao;
  c += lk.rgb * uBounce * 0.14 * smoothstep(0.15, -0.75, n.y);                                 // the cloth throws its colour back up
  c += vec3(1.00, 0.90, 0.74) * (0.10 + uRim) * pow(1. - max(dot(n, -rd), 0.), 4.) * smoothstep(-0.3, 0.5, n.y);
  c += uAnim.w * vec3(0.10, 0.085, 0.05);
  float z = clamp((t - t0) / (t1 - t0), 0., 0.9999) * 255.;
  oCol = vec4(clamp(c, 0., 1.), lk.a / 16.);
  oGeo = vec4(n.xy * 0.5 + 0.5, floor(z) / 255., fract(z));
}
`;

// ---------------------------------------------------------------- the squid
const SQUID = `
uniform vec3 uBody;
const float BOUND = 0.66;
vec3 gQ;                             // model-space position of the last sample
float arm(vec3 p, float id, float ph) {                                                        // one of eight short arms, curling as it trails
  vec3 q = p; q.xz = rot(id * 0.7853982) * q.xz;
  float k = mod(id, 8.), y = -0.215 - q.y, s = clamp(y / 0.40, 0., 1.);
  float r = 0.072 + 0.085 * s + 0.050 * s * sin(s * 4.4 - ph + k * 1.7);
  float w = 0.034 * s * sin(s * 3.6 - ph + k * 2.3);
  return length(vec3(q.x - r, q.z - w, y - clamp(y, 0., 0.40))) - mix(0.050, 0.017, s);
}
float map(vec3 p) {
  p.xy = rot(-0.56) * p.xy;          // swimming up and to the right
  p.xz = rot(0.50) * p.xz;           // three-quarter view
  p.y += 0.03;
  gQ = p;
  float ph = uAnim.z, pulse = sin(ph);
  vec3 m = p - vec3(0., 0.30, 0.); m.xz *= 1. + 0.07 * pulse * smoothstep(0.45, -0.35, m.y);
  float mantle = smin(sdEll(m, vec3(0.240, 0.420, 0.212)), sdCap(p, vec3(0., 0.58, 0.), vec3(0., 0.800, 0.), 0.032), 0.20);
  mantle = smax(mantle, -0.035 - p.y, 0.014);
  vec3 f = vec3(abs(p.x), p.y - 0.530, p.z);                                                   // the fin: one arrowhead across the tip
  f.z -= 0.42 * sin(ph + 0.7) * f.x * f.x;
  float fe = (f.x / 0.385 + (f.y > 0. ? f.y / 0.255 : -f.y / 0.300) - 1.) * 0.19, fz = abs(f.z) - 0.012;
  float fin = length(max(vec2(fe, fz), 0.)) + min(max(fe, fz), 0.) - 0.012;
  float d = smin(mantle, fin, 0.050); gM = fin < mantle ? 2. : 1.;
  float a = atan(p.z, p.x), id = floor(a / 0.7853982 + 0.5), side = a - id * 0.7853982 < 0. ? -1. : 1.;
  float body = smin(sdEll(p - vec3(0., -0.105, 0.), vec3(0.160, 0.165, 0.148)), min(arm(p, id, ph), arm(p, id + side, ph)), 0.050);
  vec3 tq = vec3(abs(p.x), p.y, p.z);                                                          // the two long tentacles
  float ty = -0.20 - tq.y, ts = clamp(ty / 0.56, 0., 1.);
  vec3 tc = vec3(0.035 + 0.075 * ts + 0.050 * ts * sin(ts * 4.2 - ph + 1.), 0., 0.055 + 0.045 * ts * sin(ts * 3.4 - ph));
  float club = 0.030 * smoothstep(0.66, 0.86, ts) * (1. - smoothstep(0.92, 1., ts));
  body = smin(body, length(vec3(tq.x - tc.x, tq.z - tc.z, ty - clamp(ty, 0., 0.56))) - 0.019 - club, 0.03);
  pick(d, body * 0.9, 3.);
  pick(d, length(tq - vec3(0.138, -0.085, 0.070)) - 0.078, 5.);
  return d;
}
vec4 look(vec3 n) {
  vec3 q = gQ, c = uBody; float m = gM;
  gShade = 1.; gLift = 0.22;
  if (m > 4.5) {                     // eye: sclera, a big pupil, one glint
    vec3 e = vec3(abs(q.x), q.y, q.z) - vec3(0.138, -0.085, 0.070);
    vec3 dir = normalize(vec3(0.60, -0.06, 0.80));
    c = mix(vec3(0.075, 0.058, 0.066), vec3(0.98, 0.96, 0.92), smoothstep(0.047, 0.055, length(e - dir * 0.078)));
    c = mix(c, vec3(1.), smoothstep(0.021, 0.014, length(e - normalize(dir + vec3(-0.24, 0.36, 0.)) * 0.078)));
    gLift = 0.7;
  } else {
    c = mix(c, c * vec3(1.06, 1.20, 1.16) + 0.09, 0.55 * smoothstep(-0.02, 0.16, q.z));        // paler belly
    if (m < 1.5) {                   // chromatophores on the mantle
      vec2 g = vec2(atan(q.z, q.x) * 2.4, q.y * 9.), i = floor(g);
      float h = fract(sin(dot(i, vec2(12.9898, 78.233))) * 43758.5453);
      c = mix(c, c * 0.72, smoothstep(0.24, 0.14, length(fract(g) - 0.5 + (h - 0.5) * 0.4)) * step(0.5, h) * smoothstep(0.10, 0.28, q.y) * smoothstep(0.06, -0.10, q.z));
    } else if (m < 2.5) c *= vec3(0.94, 0.80, 0.84);                                           // the fin is a shade deeper
    else c = mix(c, c * vec3(1.05, 1.12, 1.10) + 0.05, smoothstep(-0.30, -0.62, q.y));         // arms fade paler to the tips
  }
  return vec4(c, m);
}
`;

// ---------------------------------------------------------------- the ink pass
// Outline of constant width from the closest approach of the rays that missed; inner lines where
// depth, surface direction or material jumps.  Output is premultiplied.
const INK = `#version 300 es
precision highp float;
out vec4 o;
uniform sampler2D uCol, uGeo;
uniform vec2 uRes;
uniform ivec2 uOff;                  // where this subject sits in the strip
uniform float uLine;
uniform vec3 uInk;
uniform vec2 uEdge;                  // how sharp a crease must be to get a line
vec4 colAt(ivec2 p) { return texelFetch(uCol, clamp(p, ivec2(0), ivec2(uRes) - 1), 0); }
vec4 geoAt(ivec2 p) { return texelFetch(uGeo, clamp(p, ivec2(0), ivec2(uRes) - 1), 0); }
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy) - uOff;
  vec4 c = colAt(p), g = geoAt(p);
  float m = floor(c.a * 16. + 0.5);
  if (m < 0.5) {                     // nothing here: the outline, and under it the shadow the subject throws on the ground
    float aa = 0.25 / uLine, a = 1. - smoothstep(0.5 - aa, 0.5 + aa, g.r);
    o = vec4(uInk * a, a) * 0.94;
    o += vec4(0., 0., 0., g.g) * (1. - o.a);
    return;
  }
  float z = g.b + g.a / 255.;
  vec3 n = vec3(g.rg * 2. - 1., 0.); n.z = sqrt(max(1. - dot(n.xy, n.xy), 0.));
  int r = int(max(1., floor(uLine * 0.75 + 0.5)));
  float e = 0.;
  for (int i = 0; i < 4; i++) {
    ivec2 q = p + r * ivec2(i == 0 ? 1 : i == 1 ? -1 : 0, i == 2 ? 1 : i == 3 ? -1 : 0);
    vec4 c2 = colAt(q), g2 = geoAt(q);
    float m2 = floor(c2.a * 16. + 0.5);
    if (m2 < 0.5) continue;
    float z2 = g2.b + g2.a / 255.;
    vec3 n2 = vec3(g2.rg * 2. - 1., 0.); n2.z = sqrt(max(1. - dot(n2.xy, n2.xy), 0.));
    e = max(e, smoothstep(0.010, 0.022, (z - z2) * max(n.z, 0.25)));                           // something nearer overlaps this point
    e = max(e, smoothstep(uEdge.x, uEdge.y, 1. - dot(n, n2)) * 0.8);                                 // a hard crease
    if (m2 > m + 0.5 && m2 < 14.5) e = 1.;                                                      // a material border, inked on one side
  }
  o = vec4(mix(c.rgb, uInk, e * 0.92), 1.);
}
`;

// ---------------------------------------------------------------- GL plumbing
function build(gl, vs, fs) {
  const p = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'shader failed');
    gl.attachShader(p, s);
  }
  gl.bindAttribLocation(p, 0, 'aPos'); gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'link failed');
  const loc = new Map();
  return { p, u: name => { if (!loc.has(name)) loc.set(name, gl.getUniformLocation(p, name)); return loc.get(name); } };
}

const FIGURE_EDGE = [0.90, 1.25], ARM_EDGE = [0.50, 0.80];           // soft forms get few inner lines, machined ones get them all
// One hidden WebGL canvas used as a strip: subjects are drawn side by side, then copied out.
function createRenderer() {
  const canvas = document.createElement('canvas');
  canvas.width = 512; canvas.height = 384;
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'default' });
  if (!gl) return null;
  let progs, fbo, tex, fw, fh;
  function init() {
    progs = { figure: build(gl, VERT, COMMON + FIGURE + FIGURE_LOOK + MAIN), squid: build(gl, VERT, COMMON + SQUID + MAIN), ink: build(gl, VERT, INK) };
    try { progs.arm = build(gl, VERT, COMMON + ARM); } catch (error) { console.warn('[cast] dealer arm unavailable:', error); }
    try { progs.humanDealer = build(gl, VERT, COMMON + HUMAN_DEALER); } catch (error) { console.warn('[cast] human dealer unavailable:', error); }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    fbo = gl.createFramebuffer(); tex = [gl.createTexture(), gl.createTexture()]; fw = fh = 0;
    gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
  }
  function target(w, h) {            // colour + geometry buffers, grown on demand
    if (w <= fw && h <= fh) return;
    fw = Math.max(fw, Math.ceil(w / 64) * 64); fh = Math.max(fh, Math.ceil(h / 64) * 64);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    tex.forEach((t, i) => {
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, fw, fh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0);
    });
    gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
  }
  return {
    canvas, gl, init,
    has: kind => !!progs[kind],
    begin(w, h) {                    // start a strip at least this big
      if (canvas.width < w || canvas.height < h) { canvas.width = Math.max(canvas.width, Math.ceil(w / 128) * 128); canvas.height = Math.max(canvas.height, Math.ceil(h / 128) * 128); }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    },
    draw(kind, x, w, h, line, set, edge = FIGURE_EDGE) {   // one subject at x: scene into the buffers, then inked into the strip
      target(w, h);
      const pr = progs[kind], ink = progs.ink;
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.viewport(0, 0, w, h); gl.useProgram(pr.p);
      gl.uniform2f(pr.u('uRes'), w, h); gl.uniform1f(pr.u('uLine'), line);
      set(gl, pr.u);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(x, 0, w, h); gl.useProgram(ink.p);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex[0]);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tex[1]);
      gl.uniform1i(ink.u('uCol'), 0); gl.uniform1i(ink.u('uGeo'), 1);
      gl.uniform2f(ink.u('uRes'), w, h); gl.uniform2i(ink.u('uOff'), x, 0);
      gl.uniform1f(ink.u('uLine'), line); gl.uniform3f(ink.u('uInk'), 0.105, 0.078, 0.066); gl.uniform2fv(ink.u('uEdge'), edge);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    copy(ctx, x, w, h, cw, ch) {     // out of the strip into a 2D canvas (GL rows run bottom-up)
      ctx.clearRect(0, 0, cw, ch);
      ctx.drawImage(canvas, x, canvas.height - h, w, h, 0, 0, cw, ch);
    },
  };
}

// ---------------------------------------------------------------- who sits there
const rgb = hex => { const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || '').trim()); const n = m ? parseInt(m[1], 16) : 0x9fb8a8; return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
const mix3 = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const SKIN = ['#f0c8a4', '#e6b58c', '#d9a274', '#c28b5f', '#a06c45', '#74492e'].map(rgb);
const HAIR = ['#15110e', '#1f1814', '#33241a', '#54381f', '#7d7872', '#a98f5d', '#5f2a19'].map(rgb);
const CLOTH = ['#22252b', '#272d3b', '#33382f', '#40262a', '#4d4f55', '#191a1d'].map(rgb);
function hash(text) { let h = 2166136261; for (const ch of String(text)) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function dice(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function draw(r, weights) { let x = r() * weights.reduce((a, b) => a + b, 0); for (let i = 0; i < weights.length; i++) { x -= weights[i]; if (x < 0) return i; } return weights.length - 1; }

// Recognisable silhouette hints for all 16 Career Mode named characters (same Fable 5.2 ink-sketch pen).
const CAST_PRESETS = {
  Danny:          { skin: 1, hair: 2, cloth: '#273042', kind: [0, 1, 0, 0.18],  face: [0, 0.10, 0.18, -1] },
  '林小北 North': { skin: 0, hair: 0, cloth: '#22262f', kind: [0, 1, 2, -0.22], face: [0, -0.20, 0.08, 1] },
  '老 Ray':       { skin: 2, hair: 4, cloth: '#4c4944', kind: [1, 3, 2, 0.35],  face: [2, 0.30, -0.20, 1] },
  Marcus:         { skin: 1, hair: 1, cloth: '#16181d', kind: [1, 2, 0, 0.25],  face: [0, 0.22, -0.34, -1] },
  'Tony Lin':     { skin: 0, hair: 0, cloth: '#1d222c', kind: [1, 0, 0, 0.06],  face: [0, 0.04, -0.42, 1] },
  'Leo Lin':      { skin: 0, hair: 0, cloth: '#1d222c', kind: [1, 0, 0, 0.06],  face: [0, 0.04, -0.42, 1] },
  Kasper:         { skin: 0, hair: 5, cloth: '#18191d', kind: [0, 1, 3, -0.18], face: [0, -0.26, -0.24, -1] },
  Victor:         { skin: 2, hair: 3, cloth: '#3d2228', kind: [1, 2, 0, 0.38],  face: [2, 0.28, -0.30, -1] },
  'Tom Dwan':     { skin: 0, hair: 2, cloth: '#16171a', kind: [0, 1, 0, 0.04],  face: [0, 0.10, -0.45, 1] },
  'Dom Twan':     { skin: 0, hair: 2, cloth: '#16171a', kind: [0, 1, 0, 0.04],  face: [0, 0.10, -0.45, 1] },
  '谭轩':         { skin: 1, hair: 0, cloth: '#442329', kind: [1, 5, 1, 0.55],  face: [0, 0.40, 0.10, -1] },
  '谭老板':       { skin: 1, hair: 0, cloth: '#442329', kind: [1, 5, 1, 0.55],  face: [0, 0.40, 0.10, -1] },
  Boundless:      { skin: 0, hair: 5, cloth: '#232c3d', kind: [5, 1, 0, 0.36],  face: [2, 0.30, -0.26, 1] },
  'TS Wang':      { skin: 1, hair: 0, cloth: '#1f2833', kind: [4, 2, 0, -0.05], face: [0, -0.04, -0.28, -1] },
  '烨哥':         { skin: 2, hair: 1, cloth: '#2d323b', kind: [0, 3, 1, 0.16],  face: [0, 0.14, -0.12, 1] },
  '老臧':         { skin: 1, hair: 1, cloth: '#2d342e', kind: [1, 2, 2, 0.22],  face: [0, 0.18, -0.12, 1] },
  '老臧 Arron':   { skin: 1, hair: 1, cloth: '#2d342e', kind: [1, 2, 2, 0.22],  face: [0, 0.18, -0.12, 1] },
  'Elton Tsang':  { skin: 1, hair: 0, cloth: '#212228', kind: [6, 4, 0, 0.14],  face: [2, 0.18, -0.24, -1] },
  'Alton Tsang':  { skin: 1, hair: 0, cloth: '#212228', kind: [6, 4, 0, 0.14],  face: [2, 0.18, -0.24, -1] },
};

const BUILTIN_EXTRA_PRESETS = {
  Mason:          { skin: 1, hair: 2, cloth: '#253129', kind: [0, 0, 0, 0.12],  face: [0, 0.14, 0.16, 1],   tone: '#7fb08e' },
  Noah:           { skin: 0, hair: 1, cloth: '#2b2d36', kind: [1, 1, 2, -0.08], face: [0, -0.10, 0.10, -1], tone: '#7ea2c9' },
  Logan:          { skin: 2, hair: 3, cloth: '#3b2c25', kind: [4, 3, 0, 0.24],  face: [2, 0.20, -0.06, 1],  tone: '#c98e6b' },
  Ethan:          { skin: 0, hair: 0, cloth: '#1f2833', kind: [5, 1, 0, -0.12], face: [0, -0.06, 0.08, -1], tone: '#6fb3b8' },
  Ryder:          { skin: 2, hair: 2, cloth: '#2d262b', kind: [0, 4, 1, 0.18],  face: [0, 0.16, -0.16, 1],  tone: '#c47b84' },
  Oliver:         { skin: 1, hair: 5, cloth: '#30342b', kind: [1, 3, 2, -0.16], face: [0, -0.18, 0.14, -1], tone: '#a8b57d' },
  Blake:          { skin: 1, hair: 1, cloth: '#222630', kind: [1, 2, 0, 0.10],  face: [0, 0.12, -0.22, 1],  tone: '#8798b8' },
  Adrian:         { skin: 0, hair: 2, cloth: '#2a2228', kind: [0, 4, 0, -0.06], face: [0, 0.04, -0.24, -1], tone: '#b8859e' },
  Julian:         { skin: 1, hair: 0, cloth: '#1e252b', kind: [1, 2, 2, -0.10], face: [0, -0.12, -0.18, 1], tone: '#75a3b8' },
  Carter:         { skin: 2, hair: 3, cloth: '#342c24', kind: [4, 0, 0, 0.30],  face: [2, 0.28, -0.10, -1], tone: '#c79b68' },
  Miles:          { skin: 3, hair: 0, cloth: '#242933', kind: [0, 1, 3, -0.04], face: [0, 0.08, 0.04, 1],   tone: '#7d92c4' },
  Wesley:         { skin: 1, hair: 4, cloth: '#2d2b28', kind: [1, 3, 2, 0.14],  face: [0, 0.18, -0.04, -1], tone: '#b8aa8a' },
  Dominic:        { skin: 2, hair: 1, cloth: '#1b1d22', kind: [0, 2, 0, 0.28],  face: [2, 0.24, -0.28, 1],  tone: '#a67b63' },
  '房东林叔':     { skin: 2, hair: 4, cloth: '#38342e', kind: [4, 3, 2, 0.22],  face: [0, 0.22, 0.08, -1],  tone: '#c7a474' },
  DannyCoach:     { skin: 1, hair: 2, cloth: '#2b3648', kind: [0, 1, 0, 0.16],  face: [0, 0.08, 0.20, -1],  tone: '#e2a366' },
  marcusTrap:     { skin: 1, hair: 1, cloth: '#14161b', kind: [1, 2, 0, 0.28],  face: [0, 0.24, -0.40, -1], tone: '#7e90a8' },
  llin:           { skin: 0, hair: 0, cloth: '#1d222c', kind: [1, 0, 3, 0.04],  face: [0, 0.04, -0.40, 1],  tone: '#6ea8c9' },
  'LLin_00':      { skin: 0, hair: 0, cloth: '#1d222c', kind: [1, 0, 3, 0.04],  face: [0, 0.04, -0.40, 1],  tone: '#6ea8c9' },
  ghostK:         { skin: 0, hair: 5, cloth: '#18191d', kind: [0, 1, 3, -0.18], face: [0, -0.26, -0.26, -1], tone: '#98a6b8' },
  'ghost_k':      { skin: 0, hair: 5, cloth: '#18191d', kind: [0, 1, 3, -0.18], face: [0, -0.26, -0.26, -1], tone: '#98a6b8' },
};

const BUILTIN_POSES = {
  sitting:        { bodyYaw: 0,     headYaw: 0,     headPitch: 0,    lean: 0 },
  coach_standing: { bodyYaw: -0.35, headYaw: -0.18, headPitch: 0.14, lean: 0.25 },
  trap_watch:     { bodyYaw: -0.22, headYaw: 0.14,  headPitch: 0.04, lean: 0.12 },
  corridor_lean:  { bodyYaw: 0.28,  headYaw: -0.20, headPitch: 0.05, lean: 0.18 },
};

const resolveColor = (palette, v) => {
  if (Array.isArray(v) && v.length === 3) return v;
  if (typeof v === 'string') return rgb(v);
  return palette[v] || palette[0];
};

const mergedPresets = { ...CAST_PRESETS, ...BUILTIN_EXTRA_PRESETS, ...EXTRA_CAST_PRESETS };
function presetFor(key) {
  if (Object.hasOwn(mergedPresets, key)) return mergedPresets[key];
  if (/^sora/i.test(key)) return EXTRA_CAST_PRESETS.sora;
  if (/^elena/i.test(key)) return EXTRA_CAST_PRESETS.elena;
}

// A figure is rolled from a hash of the seat name: generic by construction, never a portrait.
export function character(name, tone, variant = '') {
  const variantPreset = variant && presetFor(variant);
  const preset = variantPreset || presetFor(name);
  const r = dice(hash((variantPreset ? variant : name) || 'guest') ^ 0x9e3779b9);
  const accent = rgb(tone || preset?.tone);
  if (preset) {
    return {
      skin: resolveColor(SKIN, preset.skin), hair: resolveColor(HAIR, preset.hair), cloth: resolveColor(CLOTH, preset.cloth), accent,
      kind: [...preset.kind], face: [...preset.face], beauty: !!preset.beauty,
      smile: preset.smile || 0, gaze: preset.gaze || 0, sideLean: preset.sideLean || 0,
      phase: r() * 6.28, tempo: 0.85 + r() * 0.3, nerve: r(),
    };
  }
  const hair = draw(r, [3, 3, 1.6, 1.2, 2, 1.6, 1, 1.4]);            // crop, side part, long, bun, buzz, cap, bald, bob
  const outfit = draw(r, [2.4, 2.4, 2, 1.8, 2]);                     // tee, hoodie, suit, open collar, jacket over tee
  const accessory = draw(r, [5.4, 1.6, 1.6, 1.1]);                   // none, sunglasses, glasses, headphones
  const soft = hair === 2 || hair === 3 || hair === 7;
  const beard = soft ? 0 : draw(r, [7, 3]) * 2;                      // none, or a full beard
  const neutral = CLOTH[Math.floor(r() * CLOTH.length)];
  const cloth = outfit < 2 ? mix3(accent, [0.13, 0.13, 0.15], 0.42) : outfit === 3 ? mix3(accent, [0.90, 0.88, 0.82], 0.62) : neutral;
  return {
    skin: SKIN[Math.floor(r() * SKIN.length)], hair: HAIR[Math.floor(r() * HAIR.length)], cloth, accent,
    kind: [hair, outfit, accessory, soft ? -0.5 + r() * 0.6 : -0.2 + r() * 1.1],
    face: [beard, r() * 2 - 1, r() * 2 - 1, r() < 0.5 ? -1 : 1],
    phase: r() * 6.28, tempo: 0.85 + r() * 0.3, nerve: r(),
  };
}

function framing(aspect) {           // which part of the figure a canvas of this shape shows: centre y, half height
  if (aspect >= 1.4) return [0.575, 0.315];
  if (aspect <= 0.8) return [0.25, 0.68];
  const k = (aspect - 0.8) / 0.6;
  return [0.25 + 0.325 * k, 0.68 - 0.365 * k];
}
const norm = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); };

// ---------------------------------------------------------------- the stage manager
// Finds the canvases, gives every figure a pose from what its seat is doing, and redraws a few
// per frame: about 10 fps while they only breathe, 30 fps while a head is turning.
const SQUID_BODY = rgb('#e85f43');
const ARM_LIGHT = norm([-0.28, -0.30, 0.91]);                          // the lamp over the table, in table space (z up)
const DEALER_LIGHT = norm([-0.24, 0.34, 0.91]);                        // overhead table lamp illuminating the human dealer

const VENUE_LIGHTING = {
  la:      { bounce: [0.16, 0.34, 0.24], figLight: norm([0.10, 0.78, 0.62]),  dealerLight: norm([-0.24, 0.34, 0.91]), armLight: norm([-0.24, -0.26, 0.93]), rim: 0.00 },
  online:  { bounce: [0.16, 0.34, 0.48], figLight: norm([-0.36, 0.48, 0.80]), dealerLight: norm([-0.38, 0.44, 0.81]), armLight: norm([-0.38, -0.22, 0.90]), rim: 0.02 },
  vegas:   { bounce: [0.30, 0.32, 0.18], figLight: norm([0.18, 0.82, 0.54]),  dealerLight: norm([0.24, 0.32, 0.92]),  armLight: norm([0.24, -0.26, 0.93]),  rim: 0.03 },
  beverly: { bounce: [0.42, 0.16, 0.18], figLight: norm([-0.54, 0.62, 0.56]), dealerLight: norm([-0.46, 0.28, 0.84]), armLight: norm([-0.46, -0.24, 0.85]), rim: 0.04 },
  motel:   { bounce: [0.28, 0.24, 0.18], figLight: norm([0.24, 0.68, 0.69]),  dealerLight: norm([0.22, 0.36, 0.91]),  armLight: norm([0.22, -0.24, 0.94]),  rim: 0.00 },
  taipei:  { bounce: [0.18, 0.36, 0.34], figLight: norm([-0.18, 0.76, 0.62]), dealerLight: norm([-0.22, 0.34, 0.91]), armLight: norm([-0.22, -0.26, 0.94]), rim: 0.02 },
  europe:  { bounce: [0.20, 0.30, 0.44], figLight: norm([0.28, 0.80, 0.53]),  dealerLight: norm([0.24, 0.34, 0.91]),  armLight: norm([0.24, -0.25, 0.94]),  rim: 0.03 },
  jeju:    { bounce: [0.38, 0.20, 0.20], figLight: norm([-0.34, 0.70, 0.63]), dealerLight: norm([-0.34, 0.32, 0.88]), armLight: norm([-0.34, -0.26, 0.90]), rim: 0.04 },
  macau:   { bounce: [0.24, 0.38, 0.28], figLight: norm([0.06, 0.86, 0.50]),  dealerLight: norm([-0.14, 0.34, 0.93]), armLight: norm([-0.14, -0.24, 0.96]), rim: 0.11 },
};

export function startCast() {
  let R = null;
  try { R = createRenderer(); R?.init(); } catch (error) { console.warn('[cast] 3D figures unavailable:', error); R = null; }
  if (!R) return null;
  const root = document.documentElement, reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const subjects = new Map();
  const subjectSelector = ':is(.stage, #dannyCoachRig, #codexDrawer, .cine-dialogue-card) :is(canvas.figure, canvas.squid3d, canvas.dealer-arm):not(#phoneOverlay *)';
  const visibility = typeof IntersectionObserver === 'function' ? new IntersectionObserver(entries => {
    for (const entry of entries) {
      const s = subjects.get(entry.target);
      if (!s) continue;
      s.inView = entry.isIntersecting;
      if (s.inView) s.measured = -Infinity;
    }
  }) : null;
  let dirty = true, alive = true, raf = 0, lastScan = 0, last = performance.now();
  let cssBounce = [0.13, 0.46, 0.32], bounce = [0.13, 0.46, 0.32], back = [0.55, 0.11, 0.16], theme = '', lastThemeHint = '', sheetUrl = '';
  let venueCity = '', venue = null, rimBoost = 0;
  const calm = () => reduce.matches || document.body.classList.contains('reduced-motion');

  function readCustomPose(canvas) {
    const isCoach = canvas.classList.contains('coach-figure');
    const poseName = canvas.dataset.pose || (isCoach ? 'coach_standing' : '');
    const preset = poseName ? (CAST_POSES[poseName] || BUILTIN_POSES[poseName]) : null;
    const rawBy = canvas.dataset.bodyYaw;
    const rawHy = canvas.dataset.headYaw;
    const rawHp = canvas.dataset.headPitch;
    const rawLn = canvas.dataset.lean;
    const hasOverride = [rawBy, rawHy, rawHp, rawLn].some(v => v !== undefined && v !== '' && Number.isFinite(Number(v)));
    if (!preset && !hasOverride) return null;
    const base = preset?.pose
      ? { bodyYaw: preset.pose[0], headYaw: preset.pose[1], headPitch: preset.pose[2], lean: preset.pose[3] }
      : {
          bodyYaw: Number(preset?.bodyYaw ?? 0),
          headYaw: Number(preset?.headYaw ?? 0),
          headPitch: Number(preset?.headPitch ?? 0),
          lean: Number(preset?.lean ?? 0),
        };
    return {
      bodyYaw: rawBy !== undefined && rawBy !== '' && Number.isFinite(Number(rawBy)) ? Number(rawBy) : base.bodyYaw,
      headYaw: rawHy !== undefined && rawHy !== '' && Number.isFinite(Number(rawHy)) ? Number(rawHy) : base.headYaw,
      headPitch: rawHp !== undefined && rawHp !== '' && Number.isFinite(Number(rawHp)) ? Number(rawHp) : base.headPitch,
      lean: rawLn !== undefined && rawLn !== '' && Number.isFinite(Number(rawLn)) ? Number(rawLn) : base.lean,
      isCoach,
    };
  }
  function metaKeyOf(canvas) {
    return [
      canvas.dataset.fig || '',
      canvas.dataset.tone || '',
      canvas.dataset.variant || '',
      canvas.dataset.pose || '',
      canvas.dataset.bodyYaw || '',
      canvas.dataset.headYaw || '',
      canvas.dataset.headPitch || '',
      canvas.dataset.lean || '',
      canvas.classList.contains('coach-figure') ? '1' : '0',
    ].join('|');
  }
  function adopt(canvas, now) {
    const squid = canvas.classList.contains('squid3d'), arm = canvas.classList.contains('dealer-arm'), prop = squid || arm;
    return {
      canvas, ctx: canvas.getContext('2d'), squid, arm, rig: arm ? canvas.armRig : null, want: '', seat: prop ? null : canvas.closest('.seat'),
      who: prop ? null : character(canvas.dataset.fig, canvas.dataset.tone, canvas.dataset.variant),
      customPose: prop ? null : readCustomPose(canvas),
      metaKey: prop ? '' : metaKeyOf(canvas),
      pose: null, goal: [0, 0, 0, 0], light: [0, 0.77, 0.64], glow: 0, key: '', cw: 0, ch: 0, W: 1120, H: 690, x: 560, y: 0,
      next: 0, measured: -1e9, visible: false, fresh: true, moving: false, blink: 0, glance: [0, 0], glanceEnd: 0,
      blinkAt: now + 800 + Math.random() * 4000, glanceAt: now + 2000 + Math.random() * 6000,
    };
  }
  function scan(now) {
    dirty = false; lastScan = now;
    for (const canvas of document.querySelectorAll(subjectSelector)) {
      const existing = subjects.get(canvas);
      if (!existing) {
        subjects.set(canvas, adopt(canvas, now));
        visibility?.observe(canvas);
      }
      else if (!existing.squid && !existing.arm) {
        const mk = metaKeyOf(canvas);
        if (mk !== existing.metaKey) {
          existing.metaKey = mk;
          existing.who = character(canvas.dataset.fig, canvas.dataset.tone, canvas.dataset.variant);
          existing.customPose = readCustomPose(canvas);
          existing.fresh = true;
          existing.key = '';
        }
      }
    }
    for (const canvas of subjects.keys()) if (!canvas.isConnected || !canvas.matches(subjectSelector)) {
      visibility?.unobserve(canvas);
      subjects.delete(canvas);
    }
    const stageEl = document.querySelector('.stage[data-theme]');
    const themeHint = (stageEl?.dataset?.theme || '') + '|' + (document.body.className || '');
    if (themeHint !== lastThemeHint) {
      lastThemeHint = themeHint;
      const style = getComputedStyle(document.body), felt = style.getPropertyValue('--felt-hi').trim(), deck = style.getPropertyValue('--back-1').trim();
      if (/^#[0-9a-f]{6}$/i.test(felt)) {
        cssBounce = rgb(felt);
        if (!venue) bounce = cssBounce;
      }
      if (/^#[0-9a-f]{6}$/i.test(deck)) back = rgb(deck);
      if (felt + deck !== theme) { theme = felt + deck; for (const s of subjects.values()) if (s.arm) s.fresh = true; }   // the arm is only redrawn when asked
    }
  }
  function measure(s, now) {
    s.measured = now;
    const r = s.canvas.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
    let cw = Math.round(r.width * dpr), ch = Math.round(r.height * dpr);
    const over = Math.max(cw, ch) / (s.arm ? 540 : 220);
    if (over > 1) { cw = Math.round(cw / over); ch = Math.round(ch / over); }
    s.visible = cw >= 8 && ch >= 8 && r.bottom > -60 && r.top < innerHeight + 60 && r.right > -60 && r.left < innerWidth + 60;
    if (!s.visible) return;
    if (cw !== s.cw || ch !== s.ch) { s.canvas.width = s.cw = cw; s.canvas.height = s.ch = ch; s.fresh = true; }
    if (s.seat) {
      const stage = s.seat.offsetParent;
      s.W = stage?.offsetWidth || 1120; s.H = stage?.offsetHeight || 690;
      s.x = parseFloat(s.seat.style.left) || s.W / 2; s.y = parseFloat(s.seat.style.top) || 0;
    }
  }
  function scene() {                 // what the table is watching: the seat to act, the hero, or the middle
    const el = document.querySelector('.seat.active');
    if (el) return { el, x: parseFloat(el.style.left) || 0, y: parseFloat(el.style.top) || 0 };
    return { el: null, hero: !!document.querySelector('.hero-seat.active') };
  }
  function aim(s, sc, now, quiet) {  // goal = [body yaw, head yaw, head pitch, lean]; yaw > 0 turns to the viewer's right
    const t = now / 1000, w = s.who, g = s.goal;
    s.glow = 0;
    if (!s.seat) {                   // a portrait or standing coach: custom pose if provided, else three-quarter view idling
      if (s.customPose) {
        const cp = s.customPose;
        g[0] = cp.bodyYaw;
        g[1] = cp.headYaw + s.glance[0] * 0.45;
        g[2] = cp.headPitch + s.glance[1] * 0.45;
        g[3] = cp.lean;
        s.light = venue
          ? norm([cp.bodyYaw * 0.85 + venue.figLight[0] * 0.55, venue.figLight[1], venue.figLight[2]])
          : norm([cp.bodyYaw * 1.1 - 0.15, 0.74, 0.62]);
        return;
      }
      const turn = w.face[3] * 0.30;
      g[0] = turn; g[1] = -turn * 0.55 + s.glance[0]; g[2] = 0.02 + s.glance[1]; g[3] = 0;
      s.light = venue
        ? norm([turn * 0.85 + venue.figLight[0] * 0.55, venue.figLight[1], venue.figLight[2]])
        : norm([turn * 1.2, 0.74, 0.62]);
      return;
    }
    const cls = s.seat.classList, half = s.W / 2, side = clamp((half - s.x) / half, -1, 1), body = side * 0.50;
    let tx = half, ty = s.H * 0.52;
    if (sc.el) { tx = sc.x; ty = sc.y; } else if (sc.hero) ty = s.H * 1.05;
    let yaw = clamp((tx - s.x) / half * 0.80, -0.85, 0.85), pitch = clamp((ty - s.y) / s.H * 0.30, -0.05, 0.20), lean = 0;
    if (sc.el === s.seat) {          // my turn: eyes down on my own cards, leaning in
      yaw = body * 0.5; pitch = 0.20; lean = 0.30;
      if (cls.contains('thinking') && !quiet) { yaw += 0.13 * Math.sin(t * 0.9 * w.tempo + w.phase); pitch += 0.04 * Math.sin(t * 1.3 + w.phase); }
    } else if (cls.contains('winner')) { pitch = quiet ? -0.04 : -0.06 + 0.07 * Math.sin(t * 7); lean = 0.12; s.glow = 1; }
    else if (cls.contains('folded')) { lean = -0.55; yaw = yaw * 0.45 + body * 0.3; pitch = 0.05; }
    g[0] = body; g[1] = clamp(yaw - body, -0.62, 0.62) + s.glance[0]; g[2] = pitch + s.glance[1]; g[3] = lean;
    s.light = venue
      ? norm([side * 0.58 + venue.figLight[0] * 0.45, venue.figLight[1], venue.figLight[2]])
      : norm([side * 0.75, 0.74, 0.58]);
  }
  function step(s, sc, now, dt, quiet) {
    if (s.arm) {                     // the dealer keeps its own time; all that is asked here is where it stands now
      s.rig.watch(sc.el ? sc : null);
      s.moving = s.rig.step(now, quiet);
      if (s.tucked !== s.rig.tucked) s.canvas.classList.toggle('back', s.tucked = s.rig.tucked);
      s.pose = s.rig.frame();
      const parts = s.rig.kind === 'human'
        ? s.pose.joint.concat(s.pose.act[1], s.pose.act[2], s.pose.act[3])
        : s.pose.joint.concat(s.pose.act[1]);
      s.want = parts.map(v => v.toFixed(3)).join();
      return;
    }
    if (s.squid) { s.moving = !quiet; return; }
    if (quiet) { s.glance = [0, 0]; s.blink = 0; }
    else {
      if (now > s.glanceAt) {        // now and then the eyes wander off for a moment
        s.glance = [(Math.random() - 0.5) * 0.6, Math.random() * 0.16 - 0.03];
        s.glanceEnd = now + 700 + Math.random() * 900; s.glanceAt = s.glanceEnd + 3500 + Math.random() * 7000 * (1.2 - s.who.nerve);
      }
      if (s.glanceEnd && now > s.glanceEnd) { s.glance = [0, 0]; s.glanceEnd = 0; }
      if (now > s.blinkAt + 150) s.blinkAt = now + 1800 + Math.random() * 4200;
      const b = (now - s.blinkAt) / 150;
      s.blink = b > 0 && b < 1 ? 1 - Math.abs(2 * b - 1) : 0;
    }
    aim(s, sc, now, quiet);
    const voSpeaking = !quiet && Boolean(globalThis.riverLabVoiceover?.isSpeaking?.(undefined, s.canvas?.dataset?.fig));
    if (voSpeaking) {
      const tSec = now / 1000;
      s.goal[2] += 0.028 * Math.sin(tSec * 7.8);
      s.goal[1] += 0.016 * Math.cos(tSec * 4.2);
      s.glow = Math.max(s.glow || 0, 0.28);
    }
    if (s.who.sideLean && !s.customPose) {
      s.goal[1] -= s.who.sideLean;
      s.goal[3] += s.who.sideLean;
    }
    if (!s.pose || quiet) {          // no motion: snap, and redraw only when the pose really changed
      s.pose = s.goal.slice(); s.moving = false;
      const key = s.pose.map(v => v.toFixed(3)).join() + s.glow;
      if (key !== s.key) { s.key = key; s.fresh = true; }
      return;
    }
    let far = 0;
    for (let i = 0; i < 4; i++) {
      const d = s.goal[i] - s.pose[i];
      far = Math.max(far, Math.abs(d));
      s.pose[i] += d * (1 - Math.exp(-dt * (i === 0 || i === 3 ? 3.2 : 6) * s.who.tempo));
    }
    s.moving = voSpeaking || far > 0.006 || s.blink > 0;
  }
  const figureUniforms = (s, t, quiet) => (gl, u) => {
    const w = s.who, a = s.cw / s.ch, [cy, hh] = framing(a), p = s.pose;
    gl.uniform4f(u('uView'), 0, cy, hh, a);
    gl.uniform3fv(u('uLight'), s.light); gl.uniform3fv(u('uBounce'), bounce); gl.uniform1f(u('uRim'), rimBoost);
    gl.uniform4f(u('uAnim'), quiet ? 0 : Math.sin(t * 1.5 * w.tempo + w.phase), s.blink, t, s.glow);
    gl.uniform3fv(u('uSkin'), w.skin); gl.uniform3fv(u('uHair'), w.hair); gl.uniform3fv(u('uCloth'), w.cloth); gl.uniform3fv(u('uAccent'), w.accent);
    gl.uniform1f(u('uBeauty'), w.beauty ? 1 : 0);
    gl.uniform2f(u('uExpression'), w.smile || 0, w.gaze || 0);
    gl.uniform4fv(u('uKind'), w.kind); gl.uniform4fv(u('uFace'), w.face);
    gl.uniform4f(u('uPose'), -p[0], -p[1], p[2], p[3]);   // the shader turns the other way round
  };
  const armUniforms = (f, isHuman = false) => (gl, u) => {
    const light = venue ? (isHuman ? venue.dealerLight : venue.armLight) : (isHuman ? DEALER_LIGHT : ARM_LIGHT);
    gl.uniform3fv(u('uLight'), light); gl.uniform3fv(u('uBounce'), bounce); gl.uniform1f(u('uRim'), rimBoost); gl.uniform3fv(u('uBack'), back);
    gl.uniform3fv(u('uEye'), f.eye); gl.uniform3fv(u('uOrg'), f.org); gl.uniform3fv(u('uDx'), f.dx); gl.uniform3fv(u('uDy'), f.dy);
    gl.uniform4fv(u('uRect'), f.rect); gl.uniform4fv(u('uArm'), f.arm); gl.uniform4fv(u('uJoint'), f.joint); gl.uniform4fv(u('uAct'), f.act);
    gl.uniform2fv(u('uP'), f.line); gl.uniform2fv(u('uTilt'), f.tilt);
  };
  const squidUniforms = (phase, aspect) => (gl, u) => {
    const sqLight = venue ? norm([venue.figLight[0] * 0.45 - 0.32, venue.figLight[1], venue.figLight[2]]) : norm([-0.42, 0.74, 0.55]);
    gl.uniform4f(u('uView'), 0.03, -0.02, 0.76, aspect);
    gl.uniform3fv(u('uLight'), sqLight); gl.uniform3fv(u('uBounce'), bounce); gl.uniform1f(u('uRim'), rimBoost);
    gl.uniform4f(u('uAnim'), 0, 0, phase, 0);
    gl.uniform3fv(u('uBody'), SQUID_BODY);
  };

  function hasActiveWorldSubjects(world, drawer) {
    if (!world) return true;
    if (drawer) return true;
    return Boolean(document.querySelector('.cine-world.on:not([hidden]) .cine-dialogue-card canvas.figure'));
  }

  function isCastBlockedByScreenlife() {
    if (!document.querySelector('#phoneOverlay.screenlife-stage-active')) return false;
    return !document.querySelector('.cine-world.on:not([hidden]) .cine-dialogue-card canvas.figure');
  }

  function paint(now) {
    if (R.gl?.isContextLost?.()) return;
    if (isCastBlockedByScreenlife()) return;
    const world = document.querySelector('.cine-world.on:not([hidden])');
    const drawer = document.querySelector('#codexDrawer.open:not([hidden])');
    if (world && !hasActiveWorldSubjects(world, drawer)) return;
    const quiet = calm(), sc = world ? {} : scene(), dt = Math.min(0.1, (now - last) / 1000), t = now / 1000, due = [];
    last = now;
    for (const s of subjects.values()) {
      // A canvas can be reparented between the throttled discovery passes.
      if (s.inView === false || !s.canvas.isConnected || !s.canvas.matches(subjectSelector)) continue;
      const inDrawer = s.canvas.closest('#codexDrawer');
      const inDialogue = s.canvas.closest('.cine-dialogue-card');
      if (inDrawer ? inDrawer !== drawer : (world && !inDialogue)) continue;
      if (s.arm) {
        if (s.rig !== s.canvas.armRig) { s.rig = s.canvas.armRig; s.fresh = true; s.key = ''; }
        const progKey = s.rig?.kind === 'human' ? 'humanDealer' : 'arm';
        if (!(s.rig && R.has(progKey))) continue;
      }
      if (now - s.measured > 1800) measure(s, now);
      if (!s.visible) continue;
      step(s, sc, now, dt, quiet);
      const isHuman = s.arm && s.rig?.kind === 'human';
      const needsDraw = s.fresh || (
        s.arm
          ? (s.want !== s.key || (isHuman && !quiet && now >= s.next))
          : s.squid
            ? (!quiet && now >= s.next)
            : (!quiet && s.moving && now >= s.next)
      );
      if (needsDraw) due.push(s);
    }
    if (!due.length) return;
    due.sort((a, b) => (b.fresh - a.fresh) || (a.next - b.next));
    const batch = [];
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const baseSs = dpr >= 1.5 ? 1 : 1.25;
    let x = 0, tall = 0;
    for (const s of due) {           // as many as fit one strip
      const ss = baseSs, w = Math.ceil(s.cw * ss), h = Math.ceil(s.ch * ss);
      if (batch.length && (x + w > 2048 || batch.length >= 6)) break;
      batch.push({ s, x, w, h, line: (s.arm ? clamp(0.68 * s.cw / s.rig.rect[2], 1, 2.6) : clamp(s.ch / 105, 1.15, 2.6)) * ss });
      x += w; tall = Math.max(tall, h);
    }
    R.begin(x, tall);
    for (const b of batch) {
      if (b.s.arm) {
        const isHuman = b.s.rig?.kind === 'human';
        R.draw(isHuman ? 'humanDealer' : 'arm', b.x, b.w, b.h, b.line, armUniforms(b.s.pose, isHuman), isHuman ? FIGURE_EDGE : ARM_EDGE);
      }
      else if (b.s.squid) R.draw('squid', b.x, b.w, b.h, b.line, squidUniforms(quiet ? 0.6 : t * 2.3, b.s.cw / b.s.ch));
      else R.draw('figure', b.x, b.w, b.h, b.line, figureUniforms(b.s, t, quiet));
    }
    for (const b of batch) {
      R.copy(b.s.ctx, b.x, b.w, b.h, b.s.cw, b.s.ch);
      const isHuman = b.s.arm && b.s.rig?.kind === 'human';
      const delay = b.s.squid ? 85 : isHuman ? (b.s.moving ? 32 : 210) : (b.s.moving ? 34 : 180);
      b.s.fresh = false; b.s.next = now + delay + Math.random() * 10;
      if (b.s.arm) {
        b.s.key = b.s.want;
        if (!isHuman) b.s.next = 0;
        if (!b.s.rig.live) { b.s.rig.live = true; b.s.canvas.classList.add('on'); }
      }
    }
  }

  // One swim cycle as a sprite sheet: every small squid icon is a CSS background cut from it.
  function squidSheet(size = 96, frames = 12) {
    const sheet = document.createElement('canvas'), w = Math.round(size * 1.25);
    sheet.width = size * frames; sheet.height = size;
    const ctx = sheet.getContext('2d');
    for (let i = 0; i < frames; i++) {
      R.begin(w, w);
      R.draw('squid', 0, w, w, 5.2, squidUniforms(i / frames * 6.2832, 1));
      ctx.drawImage(R.canvas, 0, R.canvas.height - w, w, w, i * size, 0, size, size);
    }
    sheet.toBlob(blob => {
      if (!blob || !alive) return;
      if (sheetUrl) URL.revokeObjectURL(sheetUrl);
      sheetUrl = URL.createObjectURL(blob);
      root.style.setProperty('--squid-sheet', `url("${sheetUrl}")`);
      root.classList.add('squid-on');
    }, 'image/png');
  }

  function setVenueLighting(cityId) {
    const next = cityId ? String(cityId).trim() : '';
    if (next === venueCity) return;
    venueCity = next;
    venue = VENUE_LIGHTING[next] || null;
    bounce = venue ? venue.bounce.slice() : cssBounce.slice();
    rimBoost = venue ? venue.rim : 0;
    dirty = true;
    for (const s of subjects.values()) {
      s.fresh = true;
      s.key = '';
      if (!s.arm) s.next = 0;
    }
    if (alive) squidSheet();
  }

  function off(error) {
    if (error) console.warn('[cast]', error);
    alive = false; root.classList.remove('cast-on', 'squid-on');
    for (const s of subjects.values()) if (s.arm && s.rig) { s.rig.live = false; s.canvas.classList.remove('on'); }   // cards come from the old spot again
  }
  function on() {
    alive = true; root.classList.add('cast-on');
    for (const s of subjects.values()) s.fresh = true;
    squidSheet();
  }
  function shouldSleepCast() {
    if (!alive || document.hidden) return true;
    if (isCastBlockedByScreenlife()) return true;
    const world = document.querySelector('.cine-world.on:not([hidden])');
    const drawer = document.querySelector('#codexDrawer.open:not([hidden])');
    if (world && !hasActiveWorldSubjects(world, drawer)) return true;
    if (!world && !drawer && document.getElementById('view-table')?.hidden) {
      // Sleep completely on Hub / History / Players / LAN unless portraits exist on the current page (e.g. 陈列室 cast grid).
      const hasVisibleFigure = Boolean(document.querySelector('#view-career:not([hidden]) canvas.figure'));
      if (!hasVisibleFigure) return true;
    }
    return false;
  }
  function wakeLoop() {
    if (alive && !raf && !shouldSleepCast()) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  }
  function frame(now) {
    if (shouldSleepCast()) { raf = 0; last = now; return; }
    raf = requestAnimationFrame(frame);
    if (now - lastScan > (dirty ? 80 : 1500)) scan(now);
    try { paint(now); } catch (error) { off(error); }
  }
  function refresh() {
    dirty = true;
    lastThemeHint = '';
    lastScan = -Infinity;
    for (const s of subjects.values()) {
      s.measured = -1e9;
      s.fresh = true;
    }
    wakeLoop();
  }
  const onResize = () => {
    for (const s of subjects.values()) s.measured = -1e9;
    wakeLoop();
  };
  addEventListener('resize', onResize, { passive: true });
  const onVisChange = () => {
    if (!document.hidden) wakeLoop();
  };
  document.addEventListener('visibilitychange', onVisChange);
  document.addEventListener('codex:rendered', refresh);
  const offSpeaking = globalThis.riverLabVoiceover?.onSpeakingChange?.(() => { dirty = true; wakeLoop(); });
  const watcher = new MutationObserver(records => {
    for (let i = 0; i < records.length; i++) {
      const m = records[i], t = m.target;
      if (t?.nodeType !== 1) continue;
      if (t.id === 'phoneOverlay') { dirty = true; wakeLoop(); return; }
      if (t.closest?.('#phoneOverlay, .fx-layer, .pot-zone, .bet-label, .hero-timer, .action-dock')) continue;
      if (m.type === 'childList') {
        for (const n of m.addedNodes) if (n.nodeType === 1 && (n.matches?.(subjectSelector) || n.querySelector?.(subjectSelector))) { dirty = true; wakeLoop(); return; }
        for (const n of m.removedNodes) if (n.nodeType === 1 && (subjects.has(n) || n.querySelector?.(subjectSelector))) { dirty = true; return; }
        continue;
      }
      if (subjects.has(t) || t.matches?.('.seat, .hero-seat, .stage, #codexDrawer, .cine-world, .cine-dialogue-card, body, #dannyCoachRig')) {
        dirty = true;
        wakeLoop();
        return;
      }
    }
  });
  watcher.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['hidden', 'class', 'data-theme', 'data-fig', 'data-tone', 'data-variant', 'data-pose', 'data-body-yaw', 'data-head-yaw', 'data-head-pitch', 'data-lean'],
  });
  R.canvas.addEventListener('webglcontextlost', event => { event.preventDefault(); off(); });
  R.canvas.addEventListener('webglcontextrestored', () => { try { R.init(); on(); } catch (error) { off(error); } });
  try { on(); } catch (error) { off(error); return null; }
  raf = requestAnimationFrame(frame);
  return {
    get on() { return alive; },
    get count() { return subjects.size; },
    setVenueLighting,
    refresh,
    stop() {
      cancelAnimationFrame(raf);
      watcher.disconnect();
      visibility?.disconnect();
      removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisChange);
      document.removeEventListener('codex:rendered', refresh);
      offSpeaking?.();
      if (sheetUrl) { URL.revokeObjectURL(sheetUrl); sheetUrl = ''; }
      off();
    },
  };
}
