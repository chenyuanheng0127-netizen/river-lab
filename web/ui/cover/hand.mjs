// One articulated hand for every cover scene (the scenes only ever show hands, never a body).
// Mesh: the WebXR generic hand (MIT, see assets/cover/HAND_MODEL_LICENSE.md), packed by tools/cover/pack-hand.mjs.
//
// Frame of `hand.root` (origin at the wrist joint): fingers point −Z, the back of the hand is +Y, the palm −Y,
// and the thumb is on −X for a right hand (+X once mirrored into a left hand).
// Curl angles are in radians, positive toward the palm.
import { THREE, clamp, bakeShared } from './kit.mjs';

export const FINGERS = ['thumb', 'index', 'middle', 'ring', 'pinky'];
const CHAIN = { thumb: [1, 2, 3, 4], index: [5, 6, 7, 8, 9], middle: [10, 11, 12, 13, 14], ring: [15, 16, 17, 18, 19], pinky: [20, 21, 22, 23, 24] };
const LIMITS = {
  finger: { a: [-.35, 1.65], b: [0, 1.9], s: [-.38, .38] },
  thumb: { a: [-.7, 1.0], b: [-.15, 1.25], s: [-1.0, 1.0] },
};
const SEEDS = {
  finger: [[.35, 1.1, 0], [.9, .7, 0], [0, 1.5, 0], [1.3, .3, 0], [.5, .6, .25], [.5, .6, -.25]],
  thumb: [[0, 0, 0], [.3, .4, 0], [.2, .4, .6], [.2, .4, -.6], [-.3, .6, 0], [.6, .2, .3]],
};
const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1);

const cache = new Map();
/** Fetches and decodes the packed hand once. */
export function loadHandData(url = new URL('../../assets/cover/hand_right.json', import.meta.url).href) {
  if (!cache.has(url)) cache.set(url, fetch(url).then(r => { if (!r.ok) throw new Error(`hand model ${r.status}`); return r.json(); }).then(decode));
  return cache.get(url);
}
function decode(json) {
  const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const f32 = s => new Float32Array(bytes(s).buffer);
  const raw = {
    position: f32(json.position), normal: f32(json.normal), uv: f32(json.uv), skinWeight: f32(json.skinWeight),
    skinIndex: bytes(json.skinIndex),
    index: new Uint16Array(bytes(json.index).buffer), joints: json.joints,
  };
  return buildYouthHand(raw);
}

// ---- mesh refinement ------------------------------------------------------------------------------------------------
/** Marks UV-seam twins: rep[i] is the first vertex at the same place, so a seam subdivides and shades as one surface. */
function weld(mesh) {
  const n = mesh.pos.length / 3, seen = new Map();
  mesh.rep = new Array(n);
  for (let i = 0; i < n; i++) {
    const k = `${Math.round(mesh.pos[i * 3] * 1e5)},${Math.round(mesh.pos[i * 3 + 1] * 1e5)},${Math.round(mesh.pos[i * 3 + 2] * 1e5)}`;
    const first = seen.get(k);
    if (first === undefined) seen.set(k, i);
    mesh.rep[i] = first ?? i;
  }
  return mesh;
}

/** Area-weighted vertex normals, identical for seam twins. */
function weldedNormals(pos, idx, rep) {
  const n = rep.length, out = new Float32Array(n * 3);
  for (let t = 0; t < idx.length; t += 3) {
    const a = idx[t] * 3, b = idx[t + 1] * 3, c = idx[t + 2] * 3;
    const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2];
    const vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    for (let k = 0; k < 3; k++) { const r = rep[idx[t + k]] * 3; out[r] += nx; out[r + 1] += ny; out[r + 2] += nz; }
  }
  for (let i = 0; i < n; i++) {
    const r = rep[i] * 3;                                 // a twin always comes after the vertex it copies
    if (rep[i] === i) { const l = Math.hypot(out[r], out[r + 1], out[r + 2]) || 1; out[r] /= l; out[r + 1] /= l; out[r + 2] /= l; }
    else { out[i * 3] = out[r]; out[i * 3 + 1] = out[r + 1]; out[i * 3 + 2] = out[r + 2]; }
  }
  return out;
}

/** One round of normal-guided midpoint subdivision (each edge bows the way its end normals say the surface curves). */
function subdivide(m) {
  const n = m.rep.length, nor = weldedNormals(m.pos, m.idx, m.rep);
  const pos = m.pos.slice(), uv = m.uv.slice(), sw = m.sw.slice(), si = m.si.slice(), rep = m.rep.slice(), idx = [];
  const byEdge = new Map(), byPlace = new Map(), blend = new Map();
  const mid = (i, j) => {
    if (i > j) { const s = i; i = j; j = s; }
    const key = i * n + j;
    let k = byEdge.get(key);
    if (k !== undefined) return k;
    k = rep.length; byEdge.set(key, k);
    let a = m.rep[i], b = m.rep[j];
    if (a > b) { const s = a; a = b; b = s; }
    const place = a * n + b, twin = byPlace.get(place);
    if (twin !== undefined) { pos.push(pos[twin * 3], pos[twin * 3 + 1], pos[twin * 3 + 2]); rep.push(twin); }
    else {
      const A = a * 3, B = b * 3;
      const ex = pos[B] - pos[A], ey = pos[B + 1] - pos[A + 1], ez = pos[B + 2] - pos[A + 2];
      const cap = Math.hypot(ex, ey, ez) * .12;
      const da = clamp(-(ex * nor[A] + ey * nor[A + 1] + ez * nor[A + 2]) * .15, -cap, cap);
      const db = clamp((ex * nor[B] + ey * nor[B + 1] + ez * nor[B + 2]) * .15, -cap, cap);
      pos.push(.5 * (pos[A] + pos[B]) + da * nor[A] + db * nor[B],
        .5 * (pos[A + 1] + pos[B + 1]) + da * nor[A + 1] + db * nor[B + 1],
        .5 * (pos[A + 2] + pos[B + 2]) + da * nor[A + 2] + db * nor[B + 2]);
      rep.push(k); byPlace.set(place, k);
    }
    uv.push(.5 * (uv[i * 2] + uv[j * 2]), .5 * (uv[i * 2 + 1] + uv[j * 2 + 1]));
    blend.clear();
    for (const v of [i, j]) for (let c = 0; c < 4; c++) {
      const w = sw[v * 4 + c];
      if (w > 0) blend.set(si[v * 4 + c], (blend.get(si[v * 4 + c]) || 0) + w);
    }
    const top = [...blend].sort((p, q) => q[1] - p[1]).slice(0, 4), sum = top.reduce((s, p) => s + p[1], 0) || 1;
    for (let c = 0; c < 4; c++) { si.push(top[c] ? top[c][0] : 0); sw.push(top[c] ? top[c][1] / sum : 0); }
    return k;
  };
  for (let t = 0; t < m.idx.length; t += 3) {
    const a = m.idx[t], b = m.idx[t + 1], c = m.idx[t + 2];
    const ab = mid(a, b), bc = mid(b, c), ca = mid(c, a);
    idx.push(a, ab, ca, ab, b, bc, ca, bc, c, ab, bc, ca);
  }
  return { pos, uv, sw, si, idx, rep };
}

// ---- the hand itself ------------------------------------------------------------------------------------------------
// The generic hand is subdivided twice (1,360 → about 19,000 vertices) so bone and tendon can be real geometry, then a
// lean young man's hand is carved out of it: narrow shafts between wide joints, knuckle heads standing proud of the
// hollows between them, extensor tendons fanning over the back, the ulna showing at the wrist. All of it is done in
// the wrist frame of the rest pose. Fingertip pads are left exactly where they were, so chip and pen contact holds.
function buildYouthHand(raw) {
  const joints = raw.joints;
  const mesh = subdivide(subdivide(weld({
    pos: Array.from(raw.position), uv: Array.from(raw.uv), sw: Array.from(raw.skinWeight), si: Array.from(raw.skinIndex), idx: Array.from(raw.index),
  })));
  const rep = mesh.rep, nv = rep.length;
  if (nv > 65535) throw new Error('hand mesh too dense for 16-bit indices');
  const pos = Float32Array.from(mesh.pos), uv = Float32Array.from(mesh.uv);
  const skinWeight = Float32Array.from(mesh.sw), skinIndex = Uint8Array.from(mesh.si), index = Uint16Array.from(mesh.idx);

  const preNormal = weldedNormals(pos, index, rep);
  const m0 = new THREE.Matrix4().fromArray(joints[0].inverse), invM0 = m0.clone().invert();
  const J = joints.map(j => new THREE.Vector3().setFromMatrixPosition(new THREE.Matrix4().fromArray(j.inverse).invert()).applyMatrix4(m0));
  const smoothstep = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };
  const gauss = (d, w) => Math.exp(-(d * d) / (w * w));
  const seg2d = (px, pz, ax, az, bx, bz) => {
    const dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz || 1e-12;
    const t = clamp(((px - ax) * dx + (pz - az) * dz) / l2);
    return [Math.hypot(px - (ax + t * dx), pz - (az + t * dz)), t];
  };
  const seg3d = (px, py, pz, a, b) => {
    const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, l2 = dx * dx + dy * dy + dz * dz || 1e-12;
    const t = clamp(((px - a.x) * dx + (py - a.y) * dy + (pz - a.z) * dz) / l2);
    const rx = px - (a.x + t * dx), ry = py - (a.y + t * dy), rz = pz - (a.z + t * dz);
    return [Math.hypot(rx, ry, rz), t, rx, ry, rz];
  };
  // Each phalanx has its own frame: along the bone, across the finger, and out of the back of it.
  const frame = (a, b) => {
    const axis = new THREE.Vector3().subVectors(J[b], J[a]).normalize();
    const back = new THREE.Vector3(0, 1, 0).addScaledVector(axis, -axis.y).normalize();
    return { axis, back, side: new THREE.Vector3().crossVectors(axis, back) };
  };
  // [mcp, pip, dip, tip], the bones that carry the finger, how big it is next to the index
  // [bones, metacarpal, size, flesh] — the ring and little fingers carry a little more flesh than the lean index and
  // middle, whose shafts stay all bone between wide joints.
  const FCHAINS = [[[6, 7, 8, 9], 5, 1.00, 0], [[11, 12, 13, 14], 10, 1.03, 0], [[16, 17, 18, 19], 15, .94, 1], [[21, 22, 23, 24], 20, .82, 1]]
    .map(([ch, meta, scale, flesh]) => ({ ch, meta, scale, flesh, prox: frame(ch[0], ch[1]), mid: frame(ch[1], ch[2]), dist: frame(ch[2], ch[3]) }));
  const THUMB = { prox: frame(2, 3), dist: frame(3, 4) };
  const VEINS = [
    [[-.012, -.072], [-.005, -.048], [-.009, -.022], [-.005, -.005]],
    [[.009, -.069], [.013, -.045], [.001, -.024], [-.005, -.005]],
    [[.024, -.056], [.013, -.045]],
  ];
  const HUB = [.002, -.007];                              // where the finger extensors come out from under the wrist band

  const boneMeta = new Float32Array(nv * 3);             // [taut over bone, hollow, vein] for the shader and the blood map
  const vp = new THREE.Vector3(), vn = new THREE.Vector3(), d = new THREE.Vector3();
  for (let i = 0; i < nv; i++) {
    if (rep[i] !== i) continue;
    vp.set(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]).applyMatrix4(m0);
    vn.set(preNormal[i * 3], preNormal[i * 3 + 1], preNormal[i * 3 + 2]).transformDirection(m0);
    const px = vp.x, py = vp.y, pz = vp.z, nx = vn.x, ny = vn.y;
    const dors = smoothstep(.10, .55, ny);
    d.set(0, 0, 0);
    let ridge = 0, cavity = 0, vein = 0;
    const weightOf = (lo, hi) => { let w = 0; for (let c = 0; c < 4; c++) { const b = skinIndex[i * 4 + c]; if (b >= lo && b <= hi) w += skinWeight[i * 4 + c]; } return w; };

    // 1. Fingers: little flesh on the shafts, so the joints are the widest thing on them.
    for (const { ch, meta, scale, flesh, prox, mid, dist } of FCHAINS) {
      const wf = weightOf(ch[0], ch[3]), wm = wf + weightOf(meta, meta);
      if (wm < .05) continue;
      if (wf > .02) {
        // sides come in, the soft underside comes up, the bone line along the back stays where it is; on the ring and
        // little finger the pinch is eased, so they read soft rather than skeletal.
        const soft = 1 - flesh * .45;
        for (const [a, b, f, lat, under, over] of [[ch[0], ch[1], prox, .16 * soft, .17 * soft, .03], [ch[1], ch[2], mid, .14 * soft, .13 * soft, .03], [ch[2], ch[3], dist, .05 * soft, 0, .02]]) {
          const [gap, t, rx, ry, rz] = seg3d(px, py, pz, J[a], J[b]);
          if (t < .02 || t > .98 || gap > .016) continue;
          const w = Math.pow(Math.sin(Math.PI * t), 1.2) * wf;
          const across = rx * f.side.x + ry * f.side.y + rz * f.side.z, out = rx * f.back.x + ry * f.back.y + rz * f.back.z;
          d.addScaledVector(f.side, -across * lat * w).addScaledVector(f.back, -out * (out > 0 ? over : under) * w);
        }
        // the two interphalangeal joints: a squared-off block of bone under tight skin
        for (const [id, f, rise, wide, len, half] of [[ch[1], mid, .00150, .00085, .0048, .0027], [ch[2], dist, .00075, .00045, .0036, .0021]]) {
          const j = J[id], qx = px - j.x, qy = py - j.y, qz = pz - j.z;
          if (qx * qx + qy * qy + qz * qz > .00032) continue;
          const along = qx * f.axis.x + qy * f.axis.y + qz * f.axis.z, across = qx * f.side.x + qy * f.side.y + qz * f.side.z;
          const facing = nx * f.back.x + ny * f.back.y + vn.z * f.back.z;
          const head = gauss(along, len) * (gauss(across - half, half * 1.25) + gauss(across + half, half * 1.25)) / 1.07 * smoothstep(-.1, .5, facing) * wf;
          d.addScaledVector(f.back, rise * scale * head);
          d.addScaledVector(f.side, Math.sign(across) * wide * scale * gauss(along, len * .9) * smoothstep(.0015, .0055, Math.abs(across)) * wf);
          ridge = Math.max(ridge, head * (id === ch[1] ? .95 : .78));
        }
      }
      // the knuckle: the head of the metacarpal, just behind the joint line
      const jm = J[ch[0]];
      const head = gauss(Math.hypot(px - jm.x, pz - (jm.z + .0028)), .0060) * wm * dors;
      d.y += .0029 * scale * head;
      if (Math.abs(px - jm.x) > .002 && Math.abs(pz - jm.z) < .008) d.x += Math.sign(px - jm.x) * .0006 * scale * head;
      ridge = Math.max(ridge, head);
    }

    // 2. Thumb: lean shaft, bony joints (its pad is left alone).
    const wt = weightOf(1, 4);
    if (wt > .05) {
      const thumbBack = smoothstep(-.1, .6, ny * .7 - nx * .7);
      for (const [a, b, slim] of [[2, 3, .13], [3, 4, .05]]) {
        const [gap, t, rx, ry, rz] = seg3d(px, py, pz, J[a], J[b]);
        if (t < .04 || t > .96 || gap > .017) continue;
        const w = Math.pow(Math.sin(Math.PI * t), 1.2) * wt * slim * (a === 3 ? thumbBack : 1);
        d.x -= rx * w; d.y -= ry * w; d.z -= rz * w;
      }
      const gTm = gauss(Math.hypot(px - J[2].x, py - J[2].y, pz - J[2].z), .0082) * wt * thumbBack;
      d.x -= .00110 * gTm; d.y += .00160 * gTm;
      ridge = Math.max(ridge, gTm);
      const gTi = gauss(Math.hypot(px - J[3].x, py - J[3].y, pz - J[3].z), .0058) * wt * smoothstep(0, .6, ny * .7 - nx * .7);
      d.x -= .00062 * gTi; d.y += .00090 * gTi;
      ridge = Math.max(ridge, gTi * .8);
    }

    // 3. Back of the hand: tendons over hollows, saddles between the knuckles, the snuffbox, the ulna, a few veins.
    if (dors > .01) {
      d.y -= .00045 * gauss(pz + .046, .034) * gauss(px - .002, .034) * dors;      // no puffiness over the metacarpals
      for (const [mcp, amp] of [[6, .00148], [11, .00156], [16, .00142], [21, .00112]]) {
        const [gap, t] = seg2d(px, pz, HUB[0], HUB[1], J[mcp].x, J[mcp].z);
        if (t < .08 || t > .97) continue;
        const g = gauss(gap, .0025) * smoothstep(.08, .32, t) * (1 - smoothstep(.86, .97, t)) * dors;
        d.y += amp * g;
        ridge = Math.max(ridge, g * .92);
      }
      for (const [a, b] of [[6, 11], [11, 16], [16, 21]]) {
        const mx = .5 * (J[a].x + J[b].x), mz = .5 * (J[a].z + J[b].z);
        const [gap, t] = seg2d(px, pz, .5 * (HUB[0] + mx * .4), -.018, mx, mz + .004);
        if (t > .05 && t < .98) {
          const g = gauss(gap, .0042) * smoothstep(.05, .26, t) * (1 - smoothstep(.82, .99, t)) * dors;
          d.y -= .0014 * g;                                                          // lean, not wasted: the hollows stay shallow
          cavity = Math.max(cavity, g * .95);
        }
        const saddle = gauss(Math.hypot(px - mx, pz - mz), .0046) * dors;
        d.y -= .0013 * saddle;
        cavity = Math.max(cavity, saddle);
      }
      const [gapEpl, tEpl] = seg2d(px, pz, -.014, -.006, J[2].x, J[2].z);            // the thumb's long extensor
      if (tEpl > .06 && tEpl < .95) {
        const g = gauss(gapEpl, .0030) * smoothstep(.06, .24, tEpl) * (1 - smoothstep(.78, .96, tEpl)) * dors;
        d.y += .00175 * g;
        ridge = Math.max(ridge, g * .92);
      }
      const snuff = gauss(Math.hypot(px + .025, pz + .044), .0082) * dors;
      d.y -= .00155 * snuff;
      cavity = Math.max(cavity, snuff * .92);
      const ulna = gauss(Math.hypot(px - .0235, pz + .0065), .0066) * dors;
      d.x += .00155 * ulna; d.y += .00240 * ulna;
      ridge = Math.max(ridge, ulna);
      const wristDip = gauss(Math.hypot(px + .002, pz + .008), .0105) * dors;
      d.y -= .00130 * wristDip;
      cavity = Math.max(cavity, wristDip * .72);
      for (const line of VEINS) for (let k = 0; k < line.length - 1; k++) {
        vein = Math.max(vein, gauss(seg2d(px, pz, line[k][0], line[k][1], line[k + 1][0], line[k + 1][1])[0], .0018));
      }
      vein *= dors;
      d.y += .00038 * vein;
    }

    // 4. A lean underside where the wrist goes into the cuff.
    const wristZone = gauss(pz - .001, .016);
    if (wristZone > .05 && px < .015) d.y -= .0009 * wristZone * smoothstep(.2, .8, -ny);

    vp.add(d).applyMatrix4(invM0);
    pos[i * 3] = vp.x; pos[i * 3 + 1] = vp.y; pos[i * 3 + 2] = vp.z;
    boneMeta[i * 3] = clamp(ridge); boneMeta[i * 3 + 1] = clamp(cavity); boneMeta[i * 3 + 2] = clamp(vein);
  }
  for (let i = 0; i < nv; i++) {
    const r = rep[i];
    if (r === i) continue;
    for (let k = 0; k < 3; k++) { pos[i * 3 + k] = pos[r * 3 + k]; boneMeta[i * 3 + k] = boneMeta[r * 3 + k]; }
  }

  return {
    position: pos, normal: weldedNormals(pos, index, rep), uv, skinWeight,
    skinIndex, skinIndexU16: new Uint16Array(skinIndex),
    index, joints, boneMeta,
    _flush: null, _nailEnds: null,
  };
}

const NAILS = [[3, .0066, .013], [8, .0053, .011], [13, .0055, .0115], [18, .0051, .011], [23, .0044, .009]]; // [last joint, half width, length]
// Where the skin folds: [joint, size next to an index finger's middle joint]. Middle joints, end joints, the thumb's.
const FOLDS = [[7, 1], [12, 1.04], [17, .95], [22, .82], [8, .78], [13, .8], [18, .75], [23, .66], [3, 1.12]];

/**
 * Skin that scatters: light wraps past the terminator and glows red through thin edges when lit from behind.
 * Everything finer than the mesh is drawn in the shader in the rest pose, so it stays put on the skin as the hand
 * moves: fingernails, the wrinkles over each joint and the crease under it, tendon crests and veins on the back.
 */
export function skinMaterial(renderer, { tone = '#c59a80', scatter = '#e8452a', roughness = .5 } = {}) {
  const normalMap = renderer ? bakeShared(renderer, 'skin-normal-v4', {
    size: 1024, normal: .0011,
    body: `
    // Skin's own relief: small plateaus parted by a net of fine furrows, under a little unevenness. It has no grain direction.
    float plateaus(vec2 uv, float period) {
      vec2 p = uv * period, i = floor(p), f = fract(p); float d1 = 8., d2 = 8.;
      for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
        vec2 g = vec2(float(x), float(y)); float d = length(g + hash22(mod(i + g, period)) - f);
        if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d;
      }
      return smoothstep(0., .5, d2 - d1);
    }
    float height(vec2 uv) {
      return plateaus(uv, 256.) * .56 + plateaus(uv + .37, 128.) * .18 + fbm(uv, 64.) * .26;
    }`,
  }) : null;
  const material = new THREE.MeshStandardMaterial({
    color: tone, vertexColors: true, roughness, metalness: 0,
    normalMap, normalScale: new THREE.Vector2(.12, .12),
  });
  const u = material.userData;
  u.scatter = { value: new THREE.Color(scatter) };
  u.nail = { value: NAILS.map(() => new THREE.Matrix4()) };
  u.nailDim = { value: NAILS.map(() => new THREE.Vector3(.006, .008, .022)) };
  u.fold = { value: FOLDS.map(() => new THREE.Matrix4()) };
  u.foldSize = { value: FOLDS.map(f => f[1]) };
  u.wrist = { value: new THREE.Matrix4() };
  u.nailDebug = { value: 0 };
  material.onBeforeCompile = shader => {
    shader.uniforms.uScatter = u.scatter; shader.uniforms.uNail = u.nail; shader.uniforms.uNailDim = u.nailDim;
    shader.uniforms.uFold = u.fold; shader.uniforms.uFoldSize = u.foldSize;
    shader.uniforms.uWrist = u.wrist; shader.uniforms.uNailDebug = u.nailDebug;
    const lights = THREE.ShaderChunk.lights_fragment_begin.replaceAll(
      'RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );',
      `RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
      {
        float ndl = dot( geometryNormal, directLight.direction );
        float wrap = saturate( ( ndl + .36 ) / 1.36 ) - saturate( ndl );
        float through = pow( saturate( dot( geometryViewDir, - directLight.direction ) ), 3. ) * pow( max( 0., 1. - abs( dot( geometryNormal, geometryViewDir ) ) ), 1.6 );
        float cavAtten = 1. - vBone.y * .55;
        reflectedLight.directDiffuse += directLight.color * uScatter * material.diffuseColor * ( wrap * .105 * cavAtten + through * .33 ) * ( 1. - vNail * .3 ) * RECIPROCAL_PI;
      }`);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 aBone;\nvarying vec3 vRest;\nvarying vec3 vRestN;\nvarying vec3 vBone;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvRest = position;\nvRestN = normal;\nvBone = aBone;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform vec3 uScatter; uniform mat4 uNail[5]; uniform vec3 uNailDim[5]; uniform mat4 uFold[${FOLDS.length}]; uniform float uFoldSize[${FOLDS.length}];
        uniform mat4 uWrist; uniform float uNailDebug;
        varying vec3 vRest; varying vec3 vRestN; varying vec3 vBone; float vNail; float vMicroH; float vVeinPx; float vFold;
        // Lines finer than a pixel would break up into dots, so every one of them is given px, the size of a pixel on
        // the skin in metres, and widens and fades as it gets there.
        // x: the plate, y: the fold of skin round it, z: the free edge, w: the groove the plate sits in
        vec4 nailAt(vec3 p, float px) {
          vec4 best = vec4(0.);
          for (int i = 0; i < 5; i++) {
            vec3 q = (uNail[i] * vec4(p, 1.)).xyz, d = uNailDim[i];
            float along = (-q.z - d.y) / (d.z - d.y), across = abs(q.x) / d.x;
            float shape = 1. - pow(across, 2.6) - pow(abs(along * 2. - 1.), 3.4);
            float grain = px * 2.6 / d.x, soft = max(.07, grain * 1.5), wide = max(.16, grain * 2.6);
            float top = step(0., q.y), plate = smoothstep(0., soft, shape) * top;
            if (plate > best.x || best.x == 0.) {
              float groove = exp(-pow((shape + .04) / wide, 2.)) * (.16 / wide) * top * (1. - smoothstep(.78, .92, along));
              vec4 here = vec4(plate, smoothstep(-.16 - soft, 0., shape) * top * (1. - plate), plate * smoothstep(.8, .9, along), groove);
              if (plate > best.x || groove > best.w) best = here;
            }
          }
          return best;
        }
        // x: the wrinkles over the back of a joint, y: the crease under it
        vec2 foldsAt(vec3 p, float px) {
          vec2 sum = vec2(0.);
          for (int i = 0; i < ${FOLDS.length}; i++) {
            float size = uFoldSize[i], grain = px / size;
            vec3 q = (uFold[i] * vec4(p, 1.)).xyz / size;
            if (dot(q, q) > 1.5e-4) continue;
            // three wrinkles, bowed so they close toward the sides of the finger the way the skin over a knuckle does
            float over = (1. - smoothstep(.0040, .0068, abs(q.x))) * smoothstep(.0008, .0036, q.y);
            if (over > 0.) {
              float bow = 1. - .45 * pow(q.x / .0068, 2.), w = max(.00030, grain * 1.3), lines = 0.;
              for (int k = -1; k <= 1; k++) {
                float at = float(k) * .0017 * bow + sin(q.x * 700. + float(i) * 1.7 + float(k) * 2.1) * .00018;
                lines += exp(-pow((q.z - at) / w, 2.)) * (k == 0 ? 1. : .7);
              }
              sum.x += lines * (.00030 / w) * over;
            }
            float under = (1. - smoothstep(.0075, .0105, abs(q.x))) * smoothstep(-.0006, -.0036, q.y);
            if (under > 0.) {
              float w = max(.00050, grain * 1.3);
              sum.y += (exp(-pow((q.z - .0004) / w, 2.)) + .45 * exp(-pow((q.z + .0024) / w, 2.))) * (.00050 / w) * under;
            }
          }
          return min(sum, vec2(1.));
        }
        float segDist2(vec2 p, vec2 a, vec2 b) {
          vec2 pa = p - a, ba = b - a;
          float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-8), 0., 1.);
          return length(pa - ba * h);
        }
        // Back of the hand, in the wrist frame. x: the veins, y: the crests of the extensor tendons.
        vec2 dorsalMicro(vec3 pW, vec3 nW) {
          float dors = smoothstep(.28, .72, nW.y) * smoothstep(-.090, -.070, pW.z) * smoothstep(-.006, -.024, pW.z);
          if (dors <= .001) return vec2(0.);
          vec2 q = pW.xz + vec2(sin(pW.z * 105. + 1.1) * .0016, cos(pW.x * 120.) * .0009);
          float dv = 1e3;
          dv = min(dv, segDist2(q, vec2(-.025, -.065), vec2(-.019, -.042)));
          dv = min(dv, segDist2(q, vec2(-.019, -.042), vec2(-.013, -.016)));
          dv = min(dv, segDist2(q, vec2(-.012, -.074), vec2(-.004, -.048)));
          dv = min(dv, segDist2(q, vec2(-.004, -.048), vec2(-.007, -.024)));
          dv = min(dv, segDist2(q, vec2(-.007, -.024), vec2(-.002, -.010)));
          dv = min(dv, segDist2(q, vec2(-.019, -.040), vec2(-.005, -.046)));
          dv = min(dv, segDist2(q, vec2( .009, -.071), vec2( .011, -.046)));
          dv = min(dv, segDist2(q, vec2( .011, -.046), vec2(-.003, -.025)));
          dv = min(dv, segDist2(q, vec2( .023, -.058), vec2( .011, -.046)));
          float vein = exp(-pow(dv / .0019, 2.)) * dors;
          float dt = 1e3;
          vec2 hub = vec2(.002, -.007);
          dt = min(dt, segDist2(pW.xz, hub, vec2(-.0236, -.086)));
          dt = min(dt, segDist2(pW.xz, hub, vec2(-.0017, -.089)));
          dt = min(dt, segDist2(pW.xz, hub, vec2( .0175, -.083)));
          dt = min(dt, segDist2(pW.xz, hub, vec2( .0345, -.072)));
          dt = min(dt, segDist2(pW.xz, vec2(-.014, -.006), vec2(-.044, -.058)));
          float tend = exp(-pow(dt / .0024, 2.)) * dors * smoothstep(-.012, -.032, pW.z);
          return vec2(vein, tend);
        }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float pxSkin = length(fwidth(vRest)) * .7;
        vec4 nail = nailAt(vRest, pxSkin); vNail = nail.x;
        vec3 pW = (uWrist * vec4(vRest, 1.)).xyz;
        vec3 nW = normalize(mat3(uWrist) * vRestN);
        vec2 dm = dorsalMicro(pW, nW);
        vec2 fold = foldsAt(vRest, pxSkin) * (1. - nail.x);
        vVeinPx = dm.x; vFold = fold.x;
        // What all of this does to the surface, in metres of height.
        vMicroH = dm.x * .00015 + dm.y * .00024 - fold.x * .00010 - fold.y * .00022 - nail.w * .00010;
        // Blood is never even: a slow drift of redder and paler skin.
        float blotch = sin(pW.x * 190. + sin(pW.z * 140.) * 1.7) * sin(pW.z * 230. + sin(pW.y * 170.) * 1.3);
        diffuseColor.rgb *= vec3(1., 1. + blotch * .022, 1. + blotch * .028);
        diffuseColor.rgb *= mix(vec3(1.), vec3(.75, .88, .94), dm.x * .30);
        diffuseColor.rgb *= mix(vec3(1.), vec3(.88, .76, .72), fold.x * .26 + fold.y * .50);
        // Nails: the pink of the bed through the plate, a pale free edge, a shadowed fold of skin round it.
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.07, .97, .95) + vec3(.060, .034, .030), nail.x);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.84, .78, .70), nail.z * .6);
        diffuseColor.rgb *= 1. - nail.y * .36;`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        {
          vec3 surfPos = -vViewPosition;
          vec3 dPdx = dFdx(surfPos), dPdy = dFdy(surfPos);
          float dHdx = dFdx(vMicroH), dHdy = dFdy(vMicroH);
          vec3 r1 = cross(dPdy, normal), r2 = cross(normal, dPdx);
          float det = dot(dPdx, r1);
          if (abs(det) > 1e-12) {
            vec3 surfGrad = sign(det) * (dHdx * r1 + dHdy * r2);
            normal = normalize(abs(det) * normal - surfGrad);
          }
        }`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += nail.xyz * uNailDebug;')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor - vBone.x * .14 - vVeinPx * .05 + vBone.y * .07 + vFold * .10, .28, .82);\nroughnessFactor = mix(roughnessFactor, .26, vNail);')
      .replace('#include <lights_fragment_begin>', lights);
  };
  material.customProgramCacheKey = () => 'cover-skin-12';
  return material;
}

const _aq = new THREE.Quaternion(), _ar = new THREE.Quaternion();

export class Hand {
  /**
   * @param data   from loadHandData()
   * @param opts   { material, mirror } — `mirror: true` gives a left hand
   */
  constructor(data, { material, mirror = false } = {}) {
    this.mirror = mirror;
    this.root = new THREE.Group();
    const joints = data.joints;
    const bindWorld = joints.map(j => new THREE.Matrix4().fromArray(j.inverse).invert());
    const parentOf = i => (i === 0 ? -1 : [1, 5, 10, 15, 20].includes(i) ? 0 : i - 1);
    this.bones = joints.map(j => { const b = new THREE.Bone(); b.name = j.name; return b; });
    this.rest = [];
    const scale = new THREE.Vector3(), local = new THREE.Matrix4();
    joints.forEach((_, i) => {
      const p = parentOf(i), bone = this.bones[i];
      if (p >= 0) local.copy(bindWorld[p]).invert().multiply(bindWorld[i]); else local.copy(bindWorld[i]);
      local.decompose(bone.position, bone.quaternion, scale);
      this.rest[i] = { q: bone.quaternion.clone(), p: bone.position.clone() };
      if (p >= 0) this.bones[p].add(bone);
    });

    if (!data._flush) data._flush = flush(data, bindWorld);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(data.position, 3));
    geometry.setAttribute('normal', new THREE.BufferAttribute(data.normal, 3));
    geometry.setAttribute('uv', new THREE.BufferAttribute(data.uv, 2));
    geometry.setAttribute('skinIndex', new THREE.BufferAttribute(data.skinIndexU16, 4));
    geometry.setAttribute('skinWeight', new THREE.BufferAttribute(data.skinWeight, 4));
    geometry.setAttribute('color', new THREE.BufferAttribute(data._flush, 3));
    geometry.setAttribute('aBone', new THREE.BufferAttribute(data.boneMeta, 3));
    geometry.setIndex(new THREE.BufferAttribute(data.index, 1));
    this.mesh = new THREE.SkinnedMesh(geometry, material || skinMaterial(null));
    const nails = this.mesh.material.userData;
    if (nails.nail) {
      if (!data._nailEnds) {
        const v = new THREE.Vector3(), m = new THREE.Matrix4();
        data._nailEnds = NAILS.map(([distal]) => {
          m.fromArray(joints[distal].inverse);
          let end = 0;
          for (let k = 0; k < data.position.length / 3; k++) {
            let w = 0;
            for (let c = 0; c < 4; c++) if (data.skinIndex[k * 4 + c] === distal || data.skinIndex[k * 4 + c] === distal + 1) w += data.skinWeight[k * 4 + c];
            if (w > .6) end = Math.max(end, -v.fromArray(data.position, k * 3).applyMatrix4(m).z);
          }
          return end;
        });
      }
      NAILS.forEach(([distal, half, length], i) => {
        nails.nail.value[i].fromArray(joints[distal].inverse);
        const end = data._nailEnds[i];
        nails.nailDim.value[i].set(half, end - .0012 - length, end - .0012);
      });
      if (nails.wrist) nails.wrist.value.fromArray(joints[0].inverse);
      if (nails.fold) FOLDS.forEach(([joint], i) => nails.fold.value[i].fromArray(joints[joint].inverse));
    }
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = this.mesh.receiveShadow = true;
    this.mesh.add(this.bones[0]);
    this.mesh.bind(new THREE.Skeleton(this.bones, joints.map(j => new THREE.Matrix4().fromArray(j.inverse))), new THREE.Matrix4());

    // Re-base so the wrist joint is the origin and its axes are the root's (see the frame note at the top).
    this.rig = new THREE.Group();
    this.rig.matrixAutoUpdate = false;
    this.rig.matrix.copy(bindWorld[0]).invert();
    if (mirror) this.rig.matrix.premultiply(new THREE.Matrix4().makeScale(-1, 1, 1));
    this.rig.add(this.mesh);
    this.root.add(this.rig);

    this.pose = {};
    for (const f of FINGERS) this.pose[f] = { a: 0, b: 0, c: 0, s: 0, twist: 0 };
    this.cup = 0;
    this.apply();
  }

  /** Writes the pose onto the bones (zero per-call allocations). */
  apply() {
    const set = (i, curl, side = 0, twist = 0) => {
      _aq.copy(this.rest[i].q);
      if (twist) _aq.multiply(_ar.setFromAxisAngle(Z, twist));
      if (side) _aq.multiply(_ar.setFromAxisAngle(Y, side));
      if (curl) _aq.multiply(_ar.setFromAxisAngle(X, -curl));
      this.bones[i].quaternion.copy(_aq);
    };
    const fingers = FOUR_FINGERS;
    for (let fi = 0; fi < 4; fi++) {
      const f = fingers[fi], ch = CHAIN[f], p = this.pose[f];
      const fold = fi === 3 ? 1 : fi === 2 ? .55 : fi === 0 ? -.15 : 0;
      set(ch[0], this.cup * Math.abs(fold) * .5, 0, this.cup * fold * .5);
      set(ch[1], p.a, p.s, p.twist); set(ch[2], p.b); set(ch[3], p.c);
    }
    const t = this.pose.thumb, tc = CHAIN.thumb;
    set(tc[0], t.a, t.s, t.twist); set(tc[1], t.b); set(tc[2], t.c);
  }

  /** Sets one finger by hand. Omitted values keep what they were. */
  set(finger, values) { Object.assign(this.pose[finger], values); return this; }

  /** Curls all four fingers at once (0 = flat, 1 = fist-ish), keeping the natural gradient from index to little finger. */
  curl(amount, { spread = 0 } = {}) {
    for (let i = 0; i < 4; i++) {
      const k = amount * (1 + i * .06), p = this.pose[FOUR_FINGERS[i]];
      p.a = k * 1.25; p.b = k * 1.45; p.c = k * .9; p.s = spread * (i - 1.5) * .16;
    }
    return this;
  }

  /** World position of a fingertip (call after the scene graph has been updated this frame). */
  tip(finger, out = new THREE.Vector3()) { return out.setFromMatrixPosition(this.bones[CHAIN[finger].at(-1)].matrixWorld); }
  joint(index, out = new THREE.Vector3()) { return out.setFromMatrixPosition(this.bones[index].matrixWorld); }

  /**
   * Bends one finger so its tip lands on `target` (world space). Warm-started from the current pose.
   * `restart: false` keeps a finger that is mid-motion on the solution it is already following: the fresh-seed
   * search is for a first frame, in the middle of a move it can only swap one way of bending for another (a pop).
   * Zero per-frame heap allocations.
   */
  reach(finger, target, { iterations = 6, weight = 1, pad = 0, restart = true, tol = .0003 } = {}) {
    const thumb = finger === 'thumb', lim = thumb ? LIMITS.thumb : LIMITS.finger, p = this.pose[finger];
    const chain = CHAIN[finger];
    const base = _base.copy(thumb ? this.bones[0].matrixWorld : this.bones[chain[0]].matrixWorld);
    const linkStart = thumb ? 0 : 1, linkCount = chain.length - linkStart;
    const lastBone = chain[chain.length - 1];
    const cRatio = thumb ? .6 : .66;
    _off.set(0, -pad * (thumb ? .0078 : .0064), -pad * .004);
    const fk = (a, b, s, out) => {
      _m.copy(base);
      for (let n = 0; n < linkCount - 1; n++) {
        const bi = chain[linkStart + n];
        _q.copy(this.rest[bi].q);
        if (n === 0) { if (p.twist) _q.multiply(_r.setFromAxisAngle(Z, p.twist)); _q.multiply(_r.setFromAxisAngle(Y, s)).multiply(_r.setFromAxisAngle(X, -a)); }
        else if (n === 1) _q.multiply(_r.setFromAxisAngle(X, -b));
        else _q.multiply(_r.setFromAxisAngle(X, -b * cRatio));
        _m.multiply(_l.compose(this.rest[bi].p, _q, _one));
      }
      return out.copy(this.rest[lastBone].p).add(_off).applyMatrix4(_m);
    };
    const h = 0.004, invH = 1 / h;
    const run = (a, b, s, n, out) => {
      let miss = fk(a, b, s, _p0).distanceTo(target);
      for (let it = 0; it < n && miss > tol; it++) {
        _e.subVectors(target, _p0);
        fk(a + h, b, s, _pa).sub(_p0).multiplyScalar(invH);
        fk(a, b + h, s, _pb).sub(_p0).multiplyScalar(invH);
        fk(a, b, s + h, _ps).sub(_p0).multiplyScalar(invH);
        for (let i = 0; i < 3; i++) {
          const Ji = _J[i];
          _g[i] = Ji.dot(_e);
          for (let k = 0; k < 3; k++) _A[i * 3 + k] = Ji.dot(_J[k]) + (i === k ? 2e-5 : 0);
        }
        solve3(_A, _g, _d);
        let step = Math.min(1, .5 / Math.max(1e-6, Math.hypot(_d[0], _d[1], _d[2]))), na = a, nb = b, ns = s, nm = miss;
        for (let k = 0; k < 5; k++) {
          na = clamp(a + _d[0] * step, lim.a[0], lim.a[1]); nb = clamp(b + _d[1] * step, lim.b[0], lim.b[1]); ns = clamp(s + _d[2] * step, lim.s[0], lim.s[1]);
          nm = fk(na, nb, ns, _pt).distanceTo(target);
          if (nm < miss) break;
          step *= .4;
        }
        if (nm >= miss) break;
        a = na; b = nb; s = ns; miss = nm; _p0.copy(_pt);
      }
      out[0] = a; out[1] = b; out[2] = s; out[3] = miss;
    };
    run(p.a, p.b, p.s, iterations, _best);
    if (restart && _best[3] > .004) {
      const seeds = thumb ? SEEDS.thumb : SEEDS.finger;
      for (let si = 0; si < seeds.length; si++) {
        const seed = seeds[si];
        run(seed[0], seed[1], seed[2], 24, _other);
        if (_other[3] < _best[3] - .001) { _best[0] = _other[0]; _best[1] = _other[1]; _best[2] = _other[2]; _best[3] = _other[3]; }
        if (_best[3] < .001) break;
      }
    }
    p.a += (_best[0] - p.a) * weight; p.b += (_best[1] - p.b) * weight; p.s += (_best[2] - p.s) * weight;
    p.c = p.b * cRatio;
    return _best[3];
  }

  dispose() { this.mesh.geometry.dispose(); this.mesh.skeleton.dispose(); }
}

const FOUR_FINGERS = ['index', 'middle', 'ring', 'pinky'];
const _base = new THREE.Matrix4(), _m = new THREE.Matrix4(), _l = new THREE.Matrix4(), _q = new THREE.Quaternion(), _r = new THREE.Quaternion();
const _one = new THREE.Vector3(1, 1, 1), _off = new THREE.Vector3(), _pt = new THREE.Vector3(), _p0 = new THREE.Vector3(), _pa = new THREE.Vector3(), _pb = new THREE.Vector3(), _ps = new THREE.Vector3(), _e = new THREE.Vector3();
const _J = [_pa, _pb, _ps], _A = new Float64Array(9), _g = new Float64Array(3), _d = new Float64Array(3);
const _best = new Float64Array(4), _other = new Float64Array(4);
function solve3(A, g, out) {
  const a = A[0], b = A[1], c = A[2], d = A[3], e = A[4], f = A[5], gg = A[6], h = A[7], i = A[8];
  const det = a * (e * i - f * h) - b * (d * i - f * gg) + c * (d * h - e * gg) || 1e-12;
  const inv = 1 / det;
  out[0] = (g[0] * (e * i - f * h) - b * (g[1] * i - f * g[2]) + c * (g[1] * h - e * g[2])) * inv;
  out[1] = (a * (g[1] * i - f * g[2]) - g[0] * (d * i - f * gg) + c * (d * g[2] - g[1] * gg)) * inv;
  out[2] = (a * (e * g[2] - g[1] * h) - b * (d * g[2] - g[1] * gg) + g[0] * (d * h - e * gg)) * inv;
}

/** Per-vertex blood, taut-bone ivory, interosseous valley AO & subtle dorsal veins. Multiplies the skin tone. */
function flush(data, bindWorld) {
  const n = data.position.length / 3, out = new Float32Array(n * 3), meta = data.boneMeta;
  const joint = i => new THREE.Vector3().setFromMatrixPosition(bindWorld[i]);
  const knuckles = [6, 7, 8, 11, 12, 13, 16, 17, 18, 21, 22, 23, 2, 3].map(joint);
  const tips = new Set([3, 4, 8, 9, 13, 14, 18, 19, 23, 24]);
  const v = new THREE.Vector3();
  for (let i = 0; i < n; i++) {
    v.fromArray(data.position, i * 3);
    const dorsal = data.normal[i * 3];
    let tip = 0;
    for (let k = 0; k < 4; k++) if (tips.has(data.skinIndex[i * 4 + k])) tip += data.skinWeight[i * 4 + k];
    let knuckle = 0;
    for (let j = 0; j < knuckles.length; j++) knuckle = Math.max(knuckle, 1 - clamp((v.distanceTo(knuckles[j]) - .004) / .008));
    knuckle *= clamp(dorsal * 1.5);
    const palm = clamp(-dorsal);
    const ridge = meta ? meta[i * 3] : 0;
    const cavity = meta ? meta[i * 3 + 1] : 0;
    const vein = meta ? meta[i * 3 + 2] : 0;
    let r = 1, g = 1, b = 1;
    r *= 1 + tip * .1; g *= 1 - tip * .15; b *= 1 - tip * .17;
    r *= 1 - knuckle * .07; g *= 1 - knuckle * .20; b *= 1 - knuckle * .22;
    r *= 1 + palm * .06; g *= 1 - palm * .03; b *= 1 - palm * .02;
    // Taut stretched skin over bone/tendon crests leans slightly brighter warm-ivory.
    r *= 1 + ridge * .072; g *= 1 + ridge * .058; b *= 1 + ridge * .044;
    // Subtle warm-umber cavity AO in interosseous hollows & inter-knuckle saddles.
    r *= 1 - cavity * .115; g *= 1 - cavity * .150; b *= 1 - cavity * .160;
    // Soft vertex backing for dorsal veins (crisp vein edge & tint come per-pixel in skinMaterial).
    r *= 1 - vein * .035; g *= 1 - vein * .010; b *= 1 + vein * .012;
    out[i * 3] = r; out[i * 3 + 1] = g; out[i * 3 + 2] = b;
  }
  return out;
}

/**
 * A jacket sleeve with a shirt cuff, pivoting at the wrist: it hides where the mesh ends and lets the arm leave frame.
 * Returns a group to add to `hand.root`; rotate it to bend the wrist. Materials come from the scene.
 */
export function makeSleeve({ jacket, shirt, length = .46, cuff = .028, mirror = false } = {}) {
  const group = new THREE.Group();
  const tube = (z0, z1, r0, r1, wrinkle, rings, seed) => {
    const seg = 28, pos = [], uv = [], idx = [];
    for (let i = 0; i <= rings; i++) {
      const t = i / rings, z = z0 + (z1 - z0) * t;
      const rx = r0[0] + (r1[0] - r0[0]) * t, ry = r0[1] + (r1[1] - r0[1]) * t;
      for (let j = 0; j <= seg; j++) {
        const a = j / seg * Math.PI * 2;
        const fold = wrinkle * Math.sin(t * 34 + Math.sin(a * 2 + seed) * 2.2 + seed) * (.55 + .45 * Math.sin(a * 3 + t * 9 + seed)) * Math.min(1, t * 5);
        const sag = Math.sin(a) < 0 ? 1 + .1 * t : 1;
        pos.push(Math.cos(a) * (rx + fold), Math.sin(a) * (ry + fold) * sag, z);
        uv.push(j / seg * 3, t * (z1 - z0) * 12);
      }
    }
    for (let i = 0; i < rings; i++) for (let j = 0; j < seg; j++) {
      const a = i * (seg + 1) + j, b = a + seg + 1;
      idx.push(a, a + 1, b, a + 1, b + 1, b);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx); g.computeVertexNormals();
    return g;
  };
  const shirtMesh = new THREE.Mesh(tube(-.008, .004 + cuff + .055, [.0290, .0228], [.0334, .0264], .0004, 10, 1.3), shirt);
  const jacketMesh = new THREE.Mesh(tube(.004 + cuff, length, [.036, .029], [.058, .052], .0028, 48, 4.1), jacket);
  for (const m of [shirtMesh, jacketMesh]) { m.castShadow = m.receiveShadow = true; m.material.side = THREE.DoubleSide; group.add(m); }
  if (mirror) group.scale.x = -1;
  return group;
}
