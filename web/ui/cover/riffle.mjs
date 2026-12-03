/**
 * The two-stack chip riffle as pure motion: where every chip lies and where every fingertip wants to be at time t.
 * Nothing is rendered and nothing is remembered between calls, so any frame can be asked for in any order
 * (the scene plays it, Node can probe it without a GPU).
 *
 * Bench frame: x runs through the two stacks, y is up from the felt, +z comes back toward the wrist. Metres, radians.
 *
 * One cycle, in beats: up — the open hand closes in, the two stacks' inner edges come up on the middle finger, and as
 * it strokes up between them the chips let go one by one from the bottom, left-right-left, each landing flat and a
 * little off the one beneath · down — the whole hand sinks a little and that staggered pile is pressed closer · up —
 * thumb and fingers square it into one stack while sliding up it · then the upper half is picked up, the hand opens a
 * little, and the half simply drops beside the other: at once there are two stacks again. The fingers do the work; the
 * wrist only rides the beat. Every phase overlaps its neighbours and the cycle closes on itself without a seam.
 */

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
/** Quintic ease, flat in velocity and acceleration at both ends. */
const s5 = x => { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); };
const win = (a, b, u) => s5((u - a) / (b - a));
const hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const DEG = Math.PI / 180;

export const RIFFLE_FINGERS = ['thumb', 'index', 'middle', 'ring', 'pinky'];

/**
 * Wrist track: rest pose plus what the tent, the merged column, the climb up it and the opening hand each add
 * (position m, rotation rad, order YXZ). Fitted so the palm sits over the chips and the fingers hang down round them
 * (a hand reaching over from behind cannot get round a column without going through it), every fingertip reaches its
 * mark, the fingers stay in easy bends, and the wrist itself hardly moves: each part is a few millimetres and at most
 * about three degrees.
 */
export const RIFFLE_WRIST = {
  rest: { p: [-.001, .0774, .1059], r: [.0188, -.0658, -.1279] },
  tent: { p: [-.0005, .0016, -.0017], r: [.055, -.0152, .055] },
  merged: { p: [-.0019, -.0015, -.002], r: [.055, -.055, .055] },
  high: { p: [-.0012, -.0008, .0042], r: [.056, .0051, -.056] },
  carry: { p: [-.0006, .0011, .002], r: [-.0392, .055, .0113] },
};

export function createRiffle({ R, TH, N = 7, cycle = 2.4, wrist = RIFFLE_WRIST, beat: BEAT = [.005, .004, .007, .002] } = {}) {
  const M = 2 * N, STEP = TH + .0001, TENT = .32, GAP = .0032, TIGHT = .00025, PAD = .0012, G = 9.81;
  // The cycle on the clock (0…1), windows overlapping on purpose:
  //   up    0 – .30    the stacks are nudged together and tented (LIFT) while the chips let go from the bottom (ZIP)
  //   down  .30 – .47  the hand sinks and the staggered pile is pressed closer (PRESS)
  //   up    .46 – .72  it closes into one column from the bottom (SQ), thumb and index sliding up it
  //   take  .70 – .80  the upper half comes up off the lower (GRAB)
  //   open  .78 – .87  the hand spreads and the halves go apart (OPEN); the upper one is let go the moment it is clear
  //                    (LET) and falls on its own, and the fingers come down after it in their own time
  const NUDGE = [-.05, .09], LIFT = [.02, .17], ZIP = [.10, .31], FALL = .05, PRESS = [.30, .46], SQ = [.46, .70], STAG = .06, RISE = .12;
  // How far off centre a chip lands, and where the press leaves it: a little, so the pile is ragged, not a bridge.
  // (Anything under R / 2 lies flat on the one beneath; further out it would have to tip.)
  const LAND = .0036, MESH = .0026;
  const UP1 = [.02, .30], DOWN = [.30, .47], UP2 = [.46, .72], GRAB = [.70, .80], OPEN = [.78, .87];
  // The cut: the halves slide apart, the lower a touch behind; the upper is let go as soon as nothing is under it.
  const apart = wo => s5(wo), apartLow = wo => s5((wo - .04) / .96);
  let LET = 1;
  for (let wo = 0; wo < 1; wo += .002) if ((R + GAP) * (apart(wo) + apartLow(wo)) >= 2 * R + .0004) { LET = wo; break; }
  LET = OPEN[0] + LET * (OPEN[1] - OPEN[0]);

  // Lowest centre height at which a chip (xc, ang) rests on chip (px, py, pa) without cutting into it (2-D SAT).
  const minYOver = (xc, ang, px, py, pa) => {
    const u1x = Math.cos(ang), u1y = Math.sin(ang), v1x = -u1y, v1y = u1x;
    const u2x = Math.cos(pa), u2y = Math.sin(pa), v2x = -u2y, v2y = u2x;
    const dx = xc - px, hT = STEP * .5;
    let best = 1e9;
    for (let a = 0; a < 4; a++) {
      let ax = a === 0 ? u1x : a === 1 ? v1x : a === 2 ? u2x : v2x;
      let ay = a === 0 ? u1y : a === 1 ? v1y : a === 2 ? u2y : v2y;
      if (ay < 0) { ax = -ax; ay = -ay; }
      const r1 = R * Math.abs(u1x * ax + u1y * ay) + hT * Math.abs(v1x * ax + v1y * ay);
      const r2 = R * Math.abs(u2x * ax + u2y * ay) + hT * Math.abs(v2x * ax + v2y * ay);
      if (ay < 1e-6) { if (Math.abs(dx * ax) >= r1 + r2) return -1e9; continue; }
      const yn = py + (r1 + r2 - dx * ax) / ay;
      if (yn < best) best = yn;
    }
    return best;
  };

  // Who sits where at the start of each cycle, bottom chip first. The riffle interleaves; the cut sends the top half left.
  const orders = [{ L: Array.from({ length: N }, (_, i) => i), R: Array.from({ length: N }, (_, i) => N + i) }];
  const order = c => {
    while (orders.length <= c) {
      const o = orders.at(-1), merged = [];
      for (let i = 0; i < N; i++) merged.push(o.R[i], o.L[i]);
      orders.push({ R: merged.slice(0, N), L: merged.slice(N) });
    }
    return orders[c];
  };
  const spin0 = Float64Array.from({ length: M }, (_, i) => hash(i * 2.3 + 1, 7.7) * 6.283);
  const spinAt = (id, c) => spin0[id] + (hash(id * 1.3 + 2, c * 2.9 + 1) - .5) * .9;
  const jit = (id, c, axis) => (hash(id * 7.3 + axis * 1.9, c * 3.1 + axis) - .5) * .0004;

  const bx = new Float64Array(M), by = new Float64Array(M), ba = new Float64Array(M);
  const wallOut = { x: 0, r: 0 };

  /** Fills `out` for time `t` (seconds) and returns it. */
  function sample(t, out) {
    const c = Math.max(0, Math.floor(t / cycle)), u = t / cycle - c, o = order(c);
    const vary = n => hash(c * 1.7 + n, n * 5.3 + c) - .5;                 // changes once per cycle, only in mid-cycle amplitudes
    const { x: X, y: Y, a: A } = out;

    // The seam between two cycles is not a stop: the stacks are already being nudged together, and thumb and middle
    // finger are already on their way to the next hold, while the cut half is still settling. Those curves simply
    // start before u = 0, and their first part is played at the end of the cycle before.
    const wLift = win(LIFT[0], LIFT[1], u), wNudge = win(NUDGE[0], NUDGE[1], u), wPress = win(PRESS[0], PRESS[1], u);
    const tentMax = TENT * (1 + .1 * vary(1));
    const phi = Math.asin(Math.sin(tentMax) * wLift), cosPhi = Math.cos(phi), sinPhi = Math.sin(phi);
    const dTent = R * cosPhi + TH * .52 * sinPhi + lerp(GAP, TIGHT, wNudge);
    const wGrab = win(GRAB[0], GRAB[1], u), wo = clamp((u - OPEN[0]) / (OPEN[1] - OPEN[0]));
    const xEnd = R + lerp(GAP, TIGHT, win(1 + NUDGE[0], 1 + NUDGE[1], u));
    // The upper half is picked up first; then the hand opens, the halves go apart, and it is simply let go: it falls
    // (½gt²) the moment it is clear of the lower half. Nobody puts it down.
    const lift = .008 * (1 + .2 * vary(2)), drop = N * STEP + lift;
    const topDx = -xEnd * apart(wo), botDx = xEnd * apartLow(wo);
    const wDrop = clamp((u - LET) / (Math.sqrt(2 * drop / G) / cycle));
    const topDy = lift * wGrab - drop * wDrop * wDrop;
    const zipSpan = ZIP[1] - ZIP[0] - FALL, pressSpan = PRESS[1] - PRESS[0] - STAG, sqSpan = SQ[1] - SQ[0] - RISE;

    for (let k = 0; k < M; k++) {
      const i = k >> 1, side = (k & 1) === 0 ? 1 : -1, id = side > 0 ? o.R[i] : o.L[i];
      // Tent: the stack shears as its inner edge is hooked up, outer edge still on the felt.
      let xc = side * (dTent + sinPhi * TH * .5);
      const yHeld = i * STEP / cosPhi + R * sinPhi + cosPhi * TH * .5;
      let ang = -side * phi;
      // Release: each chip slips off the fingertip (t²) and lands flat, a little off the one beneath, so the pile comes
      // up staggered left-right-left; the rhythm is a hand's, not a metronome's. Press: the two sides are pushed
      // closer. Square: they close from the bottom up.
      const beat = k > 0 && k < M - 1 ? (hash(k * 3.3 + c, c * 1.1 + k) - .5) * .5 / (M - 1) : 0;
      const wFall = Math.pow(clamp((u - (ZIP[0] + zipSpan * (k / (M - 1) + beat))) / FALL), 2);
      const wMesh = s5((u - PRESS[0] - STAG * k / (M - 1)) / pressSpan), wClose = s5((u - SQ[0] - RISE * k / (M - 1)) / sqSpan);
      xc = lerp(xc, side * lerp(lerp(LAND, MESH, wMesh), 0, wClose), wFall); ang *= 1 - wFall;
      // It lies on whatever is beneath it, the felt or the chips already down; the ones still held ride up on the pile.
      let rest = R * Math.abs(Math.sin(ang)) + TH * .5 * Math.cos(ang);
      for (let j = 0; j < k; j++) rest = Math.max(rest, minYOver(xc, ang, bx[j], by[j], ba[j]));
      const yc = Math.max(rest, lerp(yHeld, rest, wFall));
      bx[k] = xc; by[k] = yc; ba[k] = ang;
      // Cut: upper half up, out to the left and let go; lower half drawn right a beat behind.
      const top = k >= N;
      X[k] = xc + (top ? topDx : botDx); Y[k] = yc + (top ? topDy : 0); A[k] = ang;
      const settle = s5(wo), mid = win(PRESS[0], SQ[1], u);
      out.jx[k] = lerp(lerp(jit(id, c, 0), jit(id, c + .5, 0), mid), jit(id, c + 1, 0), settle);
      out.jz[k] = lerp(lerp(jit(id, c, 1), jit(id, c + .5, 1), mid), jit(id, c + 1, 1), settle);
      out.spin[k] = lerp(spinAt(id, c), spinAt(id, c + 1), .6 * wFall + .4 * wClose);
      out.id[k] = id;
    }

    // ---- where the hand holds them
    const late = u >= SQ[1];
    const wall = (left, y) => {
      let sw = 0, sx = 0, sa = 0;
      for (let k = 0; k < M; k++) {
        if ((late ? k >= N : (k & 1) === 1) !== left) continue;
        const d = (Y[k] - y) / .005, w = Math.exp(-d * d) + 1e-5;
        sw += w; sx += w * X[k]; sa += w * Math.abs(A[k]);
      }
      wallOut.x = sx / sw; wallOut.r = R * Math.cos(sa / sw) + PAD;
      return wallOut;
    };
    const up1 = win(UP1[0], UP1[1], u), down = win(DOWN[0], DOWN[1], u), up2 = win(UP2[0], UP2[1], u);
    // How high the hand holds: the thumb side climbs the column as it squares and goes up with the half that is taken,
    // but does not follow it down when it is let go: the hand comes back down after it in its own time, on past the
    // seam. (The middle finger is up there already, from stroking up through the riffle.)
    const back = win(LET, LET + .2, u) + win(LET - 1, LET - .8, u) - 1, hLift = lift * (wGrab - win(LET, .99, u));
    const hTop = N * STEP * (win(.50, .72, u) - back) + hLift, hFar = N * STEP * (win(.20, .40, u) - back) + hLift;
    // Letting go: the fingers come a little off the chips, and close on them again by the seam.
    const open = win(LET - .012, LET + .02, u) * (1 - win(LET + .05, .995, u)), oT = .0045 * open, oF = .003 * open;
    const grip = win(-.03, .10, u) + win(.97, 1.10, u) - win(.50, .68, u);   // fingers settled round two low stacks
    const tented = wLift * (1 - wPress);
    // Ring and little finger move up the side once the column is tall, so the hand can rise over it instead of
    // reaching down past it; they stay up through the cut (on the lower half) and settle by the seam.
    const tall = win(.44, .60, u) - win(.84, .98, u);
    // The fingertips ride the first beat too: up the outer walls with what is still held as the pile grows under it,
    // back down as the hand sinks.
    const ride = .009 * (up1 - down);
    const yThumb = 2 * STEP + hTop + 1.1 * STEP * grip + ride;
    const yIndex = yThumb + .003;
    const yRing = 3.2 * STEP + .003 * tented + .006 * tall + ride;
    const yPinky = 2.5 * STEP + .002 * tented + .006 * tall + ride;
    // Thumb and ring side start out on what is still held (it rides up on the pile, its outer edge where it was) and
    // close in on the pile as the last of it goes down.
    const gather = win(.18, .34, u), heldX = dTent + sinPhi * TH * .5, heldR = R * cosPhi + PAD;
    let w = wall(true, yThumb); const xL = lerp(-heldX, w.x, gather), rL = lerp(heldR, w.r, gather);
    w = wall(false, yRing); const xR = lerp(heldX, w.x, gather), rR = lerp(heldR, w.r, gather);
    const sep = clamp((xR - xL) / (2 * (R + TIGHT))), m = 1 - sep;
    const put = (v, cx, r, deg, y) => { v[0] = cx + r * Math.cos(deg * DEG); v[1] = y; v[2] = -r * Math.sin(deg * DEG); };
    put(out.tip.thumb, xL, rL + oT, lerp(213, 185, m), yThumb);
    put(out.tip.index, xL, rL + oT, lerp(120, 132, m), yIndex);
    put(out.tip.ring, xR, rR + oF, lerp(57, 30, m), yRing + .003);
    put(out.tip.pinky, xR, rR + oF, lerp(-14, -24, m), yPinky + .002);
    // Middle finger: hooked under the inner edges at the far notch, stroking up with the top of the pile as the chips
    // let go beneath it, then round the far side of the upper half for the lift, and back into the notch once the half
    // is down. (While it is away the notch target goes back to where the next cycle starts it, so the seam between
    // cycles is seamless for it too.)
    const away = 1 - win(.62, .86, u), wNotch = wLift * away;
    const hook = R * lerp(.64, .74, wNotch) + PAD;
    const front = s5(Math.pow(clamp((u - ZIP[0]) / zipSpan), .6)) * away;       // quick off the mark, easing out as the last chips go
    const yA = lerp(.0095, Math.sqrt(R * R - hook * hook) * 1.9 * Math.sin(tentMax) + .0005, wNotch) + (M - 1) * STEP * .55 * front;
    // as the two sides slide into each other the notch between them fills in, and the fingertip is eased back out of it
    const half = late ? 0 : (wall(false, yA).x - wall(true, yA).x) * .5;
    const notchZ = Math.max(hook, Math.sqrt(Math.max(0, R * R - half * half)) + PAD + .0003);
    const wB = 1 - win(-.05, .12, u) - win(.95, 1.12, u) + win(.42, .58, u);
    const yB = hFar + 2.8 * STEP + .001;
    w = wall(true, yB); const xBl = w.x, rB = w.r;
    const B = out._b; put(B, late ? xBl : lerp(xBl, (xBl + wall(false, yB).x) * .5, win(.18, .40, u)), rB + oT, 80, yB);
    out.tip.middle[0] = lerp((xL + xR) * .5, B[0], wB);
    out.tip.middle[1] = lerp(yA, B[1], wB);
    out.tip.middle[2] = lerp(-notchZ, B[2], wB);

    // ---- the wrist: the palm over the chips. It stays close to one pose and lets the fingers do the work, and it is
    // slower than they are: when the hand opens, the half has dropped long before the wrist has finished settling.
    const one = win(.40, .70, u) - win(OPEN[0], 1, u), hi = win(.50, .72, u) - win(OPEN[0], .98, u), carry = Math.sin(Math.PI * win(OPEN[0], 1, u));
    const W = wrist, k4 = [tented, one, hi, carry], parts = [W.tent, W.merged, W.high, W.carry];
    for (let a = 0; a < 3; a++) {
      let p = W.rest.p[a], r = W.rest.r[a];
      for (let q = 0; q < 4; q++) { p += parts[q].p[a] * k4[q]; r += parts[q].r[a] * k4[q]; }
      out.root.p[a] = p; out.root.r[a] = r;
    }
    // The beat of the whole hand: up as the chips stagger, down a little, up again as they square into one stack and
    // the half is taken, and back down as the hand opens.
    out.root.p[1] += BEAT[0] * up1 - BEAT[1] * down + BEAT[2] * up2 + BEAT[3] * wGrab - (BEAT[0] - BEAT[1] + BEAT[2] + BEAT[3]) * win(OPEN[0], 1, u);
    out.u = u; out.c = c; out.tented = tented; out.merged = m; out.high = hi; out.carry = carry;
    out.poolX = (xL + xR) * .5; out.xL = xL; out.xR = xR;
    return out;
  }

  const blank = () => ({
    x: new Float64Array(M), y: new Float64Array(M), a: new Float64Array(M), jx: new Float64Array(M), jz: new Float64Array(M),
    spin: new Float64Array(M), id: new Int32Array(M), _b: [0, 0, 0],
    tip: { thumb: [0, 0, 0], index: [0, 0, 0], middle: [0, 0, 0], ring: [0, 0, 0], pinky: [0, 0, 0] },
    root: { p: [0, 0, 0], r: [0, 0, 0] }, u: 0, c: 0, tented: 0, merged: 0, high: 0, carry: 0, poolX: 0, xL: 0, xR: 0,
  });

  return { N, M, R, TH, STEP, cycle, sample, blank };
}
