/**
 * Fingers rest on the chips instead of sinking into them.
 *
 * The IK only knows where each fingertip pad should be, not how the rest of the finger gets there. Here, after it
 * has solved, each finger is tested as a chain of spheres against every chip disc and the felt. While a finger is in,
 * its target is pushed along the way out (sideways off a wall, up off a top; several contacts blend by depth) and
 * the finger is solved again; once it is clear, the push eases back so the finger comes to rest touching. The push
 * carries over from frame to frame like the IK's own warm start, which keeps it as smooth as the motion.
 *
 * Frame: `rs` is a riffle sample (bench space); `toWorld` / `toBench` map bench ↔ world (null when they coincide).
 */
import { THREE } from './kit.mjs';

// Spheres along each finger: [from joint, to joint, radius (m), lever, where along the link (0 at `from`)]. The
// fingertip's skin runs on past the "tip" joint, so the last link is sampled beyond it, ending in a small cap.
// A push at the fingertip moves a link nearer the knuckle by less, so contacts there push harder (lever).
const ALONG = [.34, .67, 1], DISTAL = [0, .34, .67, 1, 1.4], CAP = [1.62];
const chain = (j, rp, ri, rd) => [[j, j + 1, rp, 2, ALONG], [j + 1, j + 2, ri, 1.4, [0, ...ALONG]], [j + 2, j + 3, rd, 1, DISTAL], [j + 2, j + 3, rd * .68, 1, CAP]];
const LINKS = {
  thumb: [[2, 3, .0080, 1.4, [.34, .67, 1]], [3, 4, .0074, 1, [0, .34, .67, 1, 1.35]], [3, 4, .0050, 1, [1.6]]],
  index: chain(6, .0082, .0070, .0066), middle: chain(11, .0085, .0072, .0068),
  ring: chain(16, .0080, .0068, .0065), pinky: chain(21, .0068, .0060, .0058),
};
const FINGERS = Object.keys(LINKS);
// Contact comes on softly from SOFT before touching (C1 in depth), so a finger meeting a chip eases off it instead of
// changing speed in one frame.
const SOFT = .0015;
const soft = e => e <= 0 ? 0 : e < 2 * SOFT ? e * e / (4 * SOFT) : e - SOFT;

const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _p = new THREE.Vector3(), _t = new THREE.Vector3();
const _dir = new THREE.Vector3(), _best = new THREE.Vector3(), _inv = new THREE.Matrix4();
const pushes = Object.fromEntries(FINGERS.map(f => [f, new THREE.Vector3()]));
const misses = Object.fromEntries(FINGERS.map(f => [f, 0]));

export function createContact({ R, TH }) {
  // How deep a sphere (bench space) sits in the chips or the felt (negative: how far clear), and which way is out (_dir).
  function sphereDepth(rs, M, x, y, z, r) {
    let deep = r - y;
    _dir.set(0, 1, 0);
    for (let k = 0; k < M; k++) {
      const cx = rs.x[k] + rs.jx[k], cy = rs.y[k], cz = rs.jz[k];
      const dx = x - cx, dy = y - cy, dz = z - cz;
      if (dx * dx + dy * dy + dz * dz > (R + r + TH) * (R + r + TH)) continue;
      const nx = -Math.sin(rs.a[k]), ny = Math.cos(rs.a[k]), h = dx * nx + dy * ny, ah = Math.abs(h), sh = h < 0 ? -1 : 1;
      const rx = dx - h * nx, ry = dy - h * ny, rho = Math.sqrt(rx * rx + ry * ry + dz * dz) || 1e-9;
      let d, ox, oy, oz;
      if (ah <= TH / 2) { d = R + r - rho; ox = rx / rho; oy = ry / rho; oz = dz / rho; }
      else if (rho <= R) { d = TH / 2 + r - ah; ox = nx * sh; oy = ny * sh; oz = 0; }
      else {
        const er = rho - R, eh = ah - TH / 2, e = Math.sqrt(er * er + eh * eh) || 1e-9;
        d = r - e; ox = (rx / rho * er + nx * sh * eh) / e; oy = (ry / rho * er + ny * sh * eh) / e; oz = dz / rho * er / e;
      }
      if (d > deep) { deep = d; _dir.set(ox, oy, oz); }
    }
    return deep;
  }

  // Deepest contact of one finger (scaled by lever; negative when clear); leaves the blended way out in _best.
  function fingerDepth(hand, rs, M, f, toBench) {
    let worst = -1, wsum = 0, push = 0;
    _best.set(0, 0, 0);
    const links = LINKS[f];
    for (let l = 0; l < links.length; l++) {
      const [ja, jb, r, lever, along] = links[l];
      hand.joint(ja, _a); hand.joint(jb, _b);
      if (toBench) { _a.applyMatrix4(toBench); _b.applyMatrix4(toBench); }
      for (const s of along) {
        _p.copy(_a).lerp(_b, s);
        const e = (sphereDepth(rs, M, _p.x, _p.y, _p.z, r) + SOFT) * lever, w = soft(e);
        if (e > worst) worst = e;
        if (w > 0) { _best.addScaledVector(_dir, w * w); wsum += w; if (w > push) push = w; }
      }
    }
    if (wsum > 0) _best.multiplyScalar(1 / wsum);
    fingerDepth.push = push;
    return worst;
  }

  /**
   * Solves every finger onto its target in `rs`, then keeps it out of the chips. Returns the misses (m) and leaves
   * the push applied to each target in `contact.pushes`.
   */
  function settle(hand, rs, { M = rs.x.length, toWorld = null, iterations = 8, restart = false, passes = 2, pad = 1, gain = 1, tol = .00005 } = {}) {
    const toBench = toWorld ? _inv.copy(toWorld).invert() : null;
    if (restart) for (const f of FINGERS) pushes[f].set(0, 0, 0);
    const aim = f => { _t.fromArray(rs.tip[f]).add(pushes[f]); if (toWorld) _t.applyMatrix4(toWorld); return _t; };
    // a tight tolerance: a fingertip left anywhere within a loose one wanders by that much from frame to frame
    for (const f of FINGERS) misses[f] = hand.reach(f, aim(f), { pad, iterations, restart, tol });
    hand.apply(); hand.root.updateMatrixWorld(true);
    for (let pass = 0; pass < passes; pass++) {
      let moved = false;
      for (const f of FINGERS) {
        const d = fingerDepth(hand, rs, M, f, toBench), push = pushes[f];
        if (fingerDepth.push > 0) {
          push.addScaledVector(_best, gain);
          const L = push.length();
          if (L > .008) push.setLength(.008 + .006 * Math.tanh((L - .008) / .006));   // soft cap at 14 mm
        } else if (d < 0 && push.lengthSq() > 0) {
          const L = push.length();
          push.multiplyScalar(Math.max(0, L + d * .12) / L);    // ease back toward touching
        } else continue;
        misses[f] = hand.reach(f, aim(f), { pad, iterations: Math.max(4, iterations >> 1), restart: false, tol });
        moved = true;
      }
      if (!moved) break;
      hand.apply(); hand.root.updateMatrixWorld(true);
    }
    return misses;
  }

  return { settle, pushes, fingerDepth: (hand, rs, f, toBench = null) => fingerDepth(hand, rs, rs.x.length, f, toBench) };
}
