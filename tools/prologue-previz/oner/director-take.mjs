// Director's Cut v2 — Exact 150s (5 x 30s Seedance segments, 3600 frames @ 24fps)
// Seg 1 (00:00–00:30): Seated at South Vegas bar: 8.5s silky L<->R chip roll (T1.4 rack-focus) ->
//                      camera tilts UP -> bartender slides amber whiskey glass -> camera pulls back ->
//                      Justin drinks glass dry, stands up, walks LEFT around corner -> pushes Baroque doors open!
// Seg 2 (00:30–01:00): Chaotic 100+ crowd "众生相" dead-center Steadicam concourse (part 1), relentless crossers behind back
// Seg 3 (01:00–01:30): Chaotic concourse (part 2) + hoodie adjust -> slows near Players Only ->
//                      camera moves LEFT into 50/50 split (Zoey L / Justin R) + shutter -> HARD CUT to Zoey 85mm T1.4 close-up!
// Seg 4 (01:30–02:00): Hold Zoey close-up -> smoothly pull back to 50/50 face-off -> 15s Zoey rain monologue ->
//                      phone handoff -> Justin turns & walks forward -> camera glides slowly until Justin centers in frame!
// Seg 5 (02:00–02:30): Pitch-dark backstage tunnel -> curtain parts w/ Iris Bloom -> blazing Final Table arena ->
//                      walk to Seat 7 & sit -> push-in T1.4 macro -> magic silky L<->R chip roll finale!
import { track } from './blocking.mjs';
import { buildDirectorHand } from './director-hand.mjs';
import { buildLoungeAndConcourse } from './lounge-baroque.mjs';
import { buildLivingCrowd } from './crowd.mjs';
import { createOpticalPass } from './dof-pass.mjs';

const fps = 24;
const seconds = 150;
const frames = fps * seconds; // 3600 exact frames (5 x 30s)

// Justin's complete 150s route [time, x, y] — CALM, UNIFORM ~0.89 m/s PACE throughout bar -> corner -> Baroque doors -> concourse!
const route = [
  // Seated at South Vegas bar (-81.80, -5.82) facing South (-90°)
  [0.0, -81.80, -5.82], [18.2, -81.80, -5.82],
  // Stands up & walks LEFT (+X East!) at calm 0.89 m/s -> rounds gilded column -> Baroque doors (-76.0, 0)
  [20.8, -79.55, -5.45], [23.5, -78.35, -3.25], [26.2, -78.00, -0.85],
  [28.1, -76.50, -0.32],
  // Crosses Baroque threshold right before t=30s -> dead-center at t=30.0s!
  [30.0, -74.80, -0.22],
  // 52s of chaotic "众生相" concourse (-74.6 -> -30.1)
  [36.0, -69.2, -0.10], [42.0, -63.8, 0.16], [48.0, -58.4, 0.28],
  [52.5, -54.5, 0.34], [55.5, -52.2, 0.25], [60.0, -48.2, 0.05],
  [66.0, -42.8, -0.14], [72.0, -37.4, -0.02], [78.0, -32.2, 0.06],
  [81.2, -30.35, 0.10], [82.6, -30.10, 0.10],
  // Stopped at media rail with Zoey (82.6s .. 113.0s)
  [113.0, -30.10, 0.10],
  // Turns East & walks into pitch-dark backstage corridor (camera slowly glides to center him by t=120s!)
  [116.5, -27.4, 0.06], [120.0, -24.0, 0.04],
  [125.0, -18.2, 0.03], [129.8, -11.8, 0.02], [131.6, -9.6, 0.00],
  // Bright arena stage arc -> Seat 7 (2.79, 0)
  [134.0, -6.2, -0.58], [136.8, -2.5, -2.15], [139.0, 0.6, -2.55],
  [140.4, 2.35, -1.95], [141.4, 2.94, -0.95], [142.2, 2.84, -0.28],
  [142.9, 2.92, -0.04], [143.6, 2.79, 0.0], [150.0, 2.79, 0.0],
];

// Justin's body heading [time, degrees] (+X=0°, +Y=90°, -Y=-90°, -X=180°)
const turns = [
  [0.0, -90], [17.4, -90], [19.2, -12], [20.4, 8], [22.4, 48],
  [24.0, 86], [25.6, 62], [27.0, 12], [28.4, 0],
  [38.0, 4], [45.0, 10], [52.0, 20], [56.0, 4], [64.0, -4],
  [76.0, 0], [81.0, 4], [82.6, 42], [84.2, 88], [111.8, 88], [113.6, 0],
  [129.0, 0], [133.0, -10], [135.8, -24], [138.0, -12], [139.6, 18],
  [140.8, 56], [141.8, 108], [142.6, 154], [143.3, 180], [150.0, 180],
];

const trip = [0];
for (let i = 1; i <= frames; i++) {
  const a = track(route, (i - 1) / fps);
  const b = track(route, i / fps);
  trip.push(trip[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1]));
}

// Dead-center Steadicam follow spec [t, backDist, sideOffset, height, lookAheadDist, lookSide, lookZ]
const followSpec = [
  [21.0, 2.25, -0.10, 1.46, 2.8, 0.0, 1.44],
  [24.5, 2.20, -0.14, 1.44, 3.0, 0.0, 1.48],
  [27.0, 2.05, 0.00, 1.42, 3.4, 0.0, 1.56], // dead-center facing Baroque gilded doors!
  [29.0, 1.92, -0.04, 1.40, 3.8, 0.0, 1.52], // pushing through Baroque doorway
  [30.0, 2.20, 0.00, 1.42, 4.5, 0.0, 1.46], // Seg 1/2 clean boundary frame!
  [42.0, 2.35, 0.00, 1.40, 4.2, 0.0, 1.45],
  [52.5, 2.08, -0.06, 1.42, 3.0, 0.22, 1.44], // credentials nod
  [60.0, 2.30, 0.00, 1.42, 4.6, 0.0, 1.46], // Seg 2/3 clean boundary frame!
  [67.0, 2.02, 0.00, 1.40, 2.8, 0.0, 1.38], // hoodie hem/cuff adjustment
  [76.0, 2.48, 0.00, 1.44, 4.8, 0.0, 1.46],
  [82.0, 2.25, 0.00, 1.44, 3.2, 0.0, 1.45],
  // Post-Zoey dark backstage corridor -> blazing Arena reveal
  [120.0, 2.30, 0.00, 1.43, 5.5, 0.0, 1.48], // Seg 4/5 clean boundary frame (Justin dead-center!)
  [127.0, 2.38, 0.00, 1.42, 6.5, 0.0, 1.52],
  [130.5, 2.55, 0.00, 1.48, 8.5, 0.0, 1.68], // curtains parting
  [133.5, 3.20, 0.00, 1.76, 9.0, 0.0, 2.05], // emerging into blazing bright arena!
  [137.0, 3.50, -0.18, 1.88, 7.2, 0.35, 1.62],
  [140.4, 2.75, -0.32, 1.78, 4.2, 0.22, 1.50],
];

// Focal length / vertical FOV (2.39:1: 27°≈35mm, 23.5°≈40mm, 20°≈50mm, 13.5°≈85mm, 14.8°≈68mm)
const fovKeys = [
  [0.0, 20.5], [8.5, 20.5], [12.0, 23.0], [17.5, 26.5], [21.0, 27.5],
  [60.0, 27.0], [81.5, 27.0], [84.5, 23.5], [87.49, 23.5],
  // HARD CUT to Zoey close-up at t=87.50s -> holds past 90.0s -> pulls back to 40mm 50/50 at 92.0..95.5s!
  [87.50, 20.5], [92.0, 20.5], [95.5, 23.5], [112.5, 23.5],
  [116.5, 26.0], [120.0, 27.0], [129.5, 28.0], [134.5, 31.0],
  [140.5, 27.5], [143.6, 25.0], [146.5, 17.5], [148.2, 14.8], [150.0, 14.8],
];

// Dramatic Optical T-Stop Aperture Schedule (T1.2 creamy macro bokeh <-> T4.0 crowd <-> T8.0 razor-sharp arena!)
const tStopKeys = [
  [0.0, 1.2], [8.5, 1.2], [11.5, 1.8], [16.5, 2.2], [28.0, 2.4],
  [30.0, 3.8], [60.0, 4.0], [75.0, 3.5], [82.0, 2.4], [85.0, 2.0], [87.49, 2.0],
  [87.50, 1.2], [92.0, 1.2], [95.5, 2.2], [109.0, 2.2], [111.0, 1.6],
  [116.0, 2.4], [120.0, 2.8], [130.0, 3.2], [133.5, 6.0], [137.0, 8.0],
  [143.5, 5.6], [146.0, 1.8], [147.8, 1.2], [150.0, 1.2],
];

export function createDirectorTake(ctx) {
  const {
    T, V, s, blend, scene, renderer, camera, hemi, key, rim,
    justin, zoey, heroChair, phone, cards, seam, leaves,
    mat, iron, silver, box, ball, rod, mesh, pose, transformLocal,
  } = ctx;

  const { baroqueDoorLeft, baroqueDoorRight, glass, liquid } = buildLoungeAndConcourse(ctx);
  const crowd = buildLivingCrowd(ctx);

  const canvas = renderer.domElement;
  const optical = createOpticalPass(T, renderer, canvas.width, canvas.height);

  const rad = Math.PI / 180;
  const world = (actor, x, y, z) => transformLocal(actor, V(x, y, z));
  const localTarget = (actor, p, w = 1) => ({ p: transformLocal(actor, p), weight: w });
  const pulse = (a, b, c, d, t) => s(a, b, t) * (1 - s(c, d, t));

  // Pure clean pillar blocking: hide blocky hoodie mesh, blocky hand meshes, and strap/DSLR clutter
  // so Seedance generates 100% natural, lifelike human acting & props without copying any whitebox limbs!
  const pouch = { scale: { z: 1 } };
  const rightHand = buildDirectorHand(ctx, scene);
  // Hide whitebox palm/fingers — keep ONLY the clean red-and-ivory poker chip gliding L<->R as a timing marker!
  rightHand.wrist.children.forEach((ch) => { if (ch !== rightHand.chip) ch.visible = false; });
  const receivingHand = buildDirectorHand(ctx, scene);
  receivingHand.wrist.visible = false;

  const stagehand = ctx.makeActor(0xF5C400, { scale: 0.98 });
  stagehand.root.position.set(-10.30, 1.27, 0.045);
  stagehand.root.rotation.z = -2.25;

  // Zoey at Media Rail (x = -30.0, y = +1.28) — clean teal cylinder pillar + subtle shutter flash glint!
  zoey.root.position.set(-30.00, 1.28, 0.042);
  zoey.root.rotation.z = -Math.PI / 2;
  const dslr = new T.Group();
  scene.add(dslr);
  const shutterGlintMat = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.0 });
  mesh(new T.SphereGeometry(0.055, 12, 10), shutterGlintMat, V(0.22, 0, 0.0), dslr);
  const strap = [];

  // Dedicated luminous key light for Zoey's close-up & 50/50 dialogue scene
  const zoeyFaceLight = new T.SpotLight(0xffe0ba, 24, 7.5, 0.72, 0.85, 1.8);
  zoeyFaceLight.position.set(-30.9, 0.35, 2.50);
  zoeyFaceLight.target.position.set(-30.0, 1.28, 1.48);
  scene.add(zoeyFaceLight, zoeyFaceLight.target);

  cards.forEach((c) => (c.visible = false));

  function computeCenterFollow(t, jx, jy, jz, yaw) {
    const [backDist, sideOff, h, lookAhead, lookSide, lookZ] = track(followSpec, t);
    const fwdX = Math.cos(yaw), fwdY = Math.sin(yaw);
    const rightX = Math.sin(yaw), rightY = -Math.cos(yaw);
    const fIdx = Math.min(frames, Math.max(0, Math.round(t * fps)));
    const walkActivity = Math.min(1, ((trip[Math.min(frames, fIdx + 1)] - trip[Math.max(0, fIdx - 1)]) * 12) / 1.05);
    const breathZ = 0.015 * Math.sin(t * 2.1) + 0.014 * walkActivity * Math.sin((trip[fIdx] * Math.PI) / 0.68);
    const breathY = 0.020 * Math.sin(t * 0.85);
    return {
      eye: V(
        jx - fwdX * backDist + rightX * (sideOff + breathY),
        jy - fwdY * backDist + rightY * (sideOff + breathY),
        jz + h + breathZ
      ),
      look: V(
        jx + fwdX * lookAhead + rightX * lookSide,
        jy + fwdY * lookAhead + rightY * lookSide,
        jz + lookZ
      ),
    };
  }

  function render(frame) {
    const t = frame / fps;
    const [x, y] = track(route, t);
    // Seated on bar stool during 0..18.6s (sit = 0.85 -> 0), then sits at Seat 7 during 142.2..143.6s!
    const barSit = 0.85 * (1 - s(17.1, 18.6, t));
    const tableSit = s(142.2, 143.6, t);
    const sit = Math.max(barSit, tableSit);
    const stageZ = 0.04 + 0.31 * s(-8.25, -6.85, x);
    const yaw = track(turns, t)[0] * rad;

    // Subtle organic shoulder-squeeze sway when pushing through the dense concourse crowd (30..75s)
    const inCrush = pulse(30.0, 32.0, 73.0, 76.0, t);
    justin.body.rotation.z = 0.095 * inCrush * Math.sin(t * 2.35);
    justin.root.position.set(x, y, stageZ);
    justin.root.rotation.z = yaw;

    const speed = Math.min(1, ((trip[Math.min(frames, frame + 1)] - trip[Math.max(0, frame - 1)]) * 12) / 1.05);

    // Update living crowd first with Justin's live (x, y) for organic shoulder-brushing parting!
    crowd.update(t, x, y);

    // --------------------------------------------------------------------------
    // 1. JUSTIN'S BAR DRINK + BAROQUE DOOR PUSH + CONCOURSE + PHONE + SEAT 7
    // --------------------------------------------------------------------------
    // Opening chip play on bar (0..8.6s) -> tuck chip into hoodie pocket (8.6..10.8s)
    const tuckU = s(8.6, 10.8, t);
    const barHandChip = blend(V(0.44, -0.04, 1.15), V(0.12, -0.10, 0.72), tuckU);

    // Whiskey glass positions (repositioned bar at x = -81.80, y = -6.56):
    // Bartender slides glass to (-81.80, -6.56, 1.09) during 9.8..12.2s
    const glassRest = V(-81.80, -6.56, 1.09);
    const slideU = s(9.8, 12.2, t);
    const pickUp = s(12.8, 14.0, t);
    const drinkHold = pulse(13.8, 14.4, 15.6, 16.3, t);
    const putDown = s(15.8, 16.9, t);

    // Justin's right hand reaches for glass -> lifts to mouth to drink -> sets glass back on bar!
    const mouthPos = world(justin, 0.16, -0.02, 1.24);
    const drinkArc = pickUp * (1 - putDown);
    const drinkHandWorld = blend(glassRest.clone().add(V(0, 0.04, 0.04)), mouthPos, drinkHold);

    // Push open the grand Baroque right door leaf FORWARD (+X into concourse, NOT pulled backward!)
    const doorPush = pulse(26.1, 27.0, 28.4, 29.3, t);
    const doorOpenAngle = s(26.7, 29.2, t) * (1 - 0.10 * s(31.0, 35.0, t)) * (86 * rad);
    baroqueDoorRight.rotation.z = -doorOpenAngle; // negative Z-rot swings +Y leaf forward into +X concourse!
    baroqueDoorLeft.rotation.z = 0.06 * s(27.0, 29.0, t);

    // Credentials badge flash (51..55s) & Hoodie hem/cuff adjust (65..69s)
    const flashPass = pulse(50.8, 52.0, 53.8, 55.2, t);
    const adjustHoodie = pulse(64.8, 66.0, 68.0, 69.4, t);

    // Phone handoff to Zoey at end of 15s rain monologue (109.2..113.0s)
    const drawPhone = pulse(109.2, 110.2, 111.0, 112.4, t);
    const handoffMeet = V(-29.96, 0.72, 1.23);
    const offering = s(110.2, 111.5, t) * (1 - s(112.4, 113.6, t));

    // Closing magic chip roll on Seat 7 felt (144.0..150.0s)
    const endHandPos = blend(V(0.11, -0.15, 0.68), V(0.39, -0.14, 0.875), s(144.5, 146.6, t));

    const targets = {};
    if (t < 11.8) {
      targets[-1] = localTarget(justin, barHandChip, 1 - s(10.8, 11.8, t));
    }
    if (t >= 12.2 && t < 17.6) {
      const w = pulse(12.2, 13.0, 16.9, 17.5, t);
      targets[-1] = { p: drinkHandWorld, weight: w };
    }
    if (doorPush > 0) {
      targets[-1] = localTarget(justin, V(0.46, -0.14, 1.22), doorPush);
    }
    if (flashPass > 0) {
      targets[1] = localTarget(justin, V(0.22, 0.08, 1.26), flashPass);
    }
    if (adjustHoodie > 0) {
      targets[-1] = localTarget(justin, V(0.21, -0.19, 1.02 + 0.06 * s(66.0, 67.6, t)), adjustHoodie);
      targets[1] = localTarget(justin, V(0.21, 0.19, 1.03 + 0.05 * s(66.2, 67.8, t)), adjustHoodie);
    }
    if (drawPhone > 0 || offering > 0) {
      const p = blend(world(justin, 0.06, -0.14, 0.98), handoffMeet, s(110.2, 111.5, t));
      targets[-1] = { p, weight: Math.max(drawPhone, offering) };
    }
    if (t > 143.6) {
      targets[-1] = localTarget(justin, endHandPos, s(143.6, 145.2, t));
    }

    const hands = pose(justin, {
      phase: (trip[frame] * 2 * Math.PI) / 1.36,
      stride: speed,
      sit,
      nod:
        0.34 * (1 - s(8.2, 10.6, t)) - // looking down at chip -> tilts up to bartender
        0.24 * drinkHold +             // tilts head slightly back while drinking whiskey!
        0.10 * flashPass +
        0.16 * s(144.0, 146.8, t),
      turn:
        -0.20 * pulse(16.8, 17.8, 18.8, 20.0, t) + // glances LEFT toward corner/caller
        0.14 * pulse(38.0, 39.2, 41.0, 42.5, t) +
        0.32 * pulse(81.5, 82.8, 84.0, 85.2, t),
      targets,
    });

    // Position whiskey glass smoothly: bartender hand -> marble bar -> Justin's hand -> back on bar!
    const glassStart = V(-81.80, -7.60, 1.09);
    const barPos = blend(glassStart, glassRest, slideU);
    if (t < 13.4) {
      glass.position.copy(barPos);
      glass.rotation.set(0, 0, 0);
    } else if (t < 16.9) {
      glass.position.copy(blend(glassRest, hands[-1].clone().add(V(0, -0.04, 0.01)), drinkArc));
      glass.rotation.set(-0.68 * drinkHold, 0, 0); // tilts naturally while drinking!
    } else {
      glass.position.copy(glassRest);
      glass.rotation.set(0, 0, 0);
    }
    // Whiskey drains down as Justin drinks (14.4s -> 15.8s)!
    const level = Math.max(0.06, 1.0 - 0.94 * s(14.4, 15.8, t));
    liquid.scale.set(1, level, 1);
    liquid.position.z = 0.010 + 0.022 * level;

    // Articulated right hand + silky continuous L<->R chip roll!
    const wrist = rightHand.wrist;
    wrist.position.copy(hands[-1]);
    const openingPhase = 1 - s(10.6, 11.8, t);
    const endingPhase = s(144.0, 146.6, t);
    wrist.rotation.set(
      -0.05 * (openingPhase + endingPhase),
      1.18 * (1 - openingPhase) * (1 - endingPhase) * (1 - offering) * (1 - drinkArc) + 0.16 * tuckU * openingPhase,
      yaw,
      'ZYX'
    );
    const chipRolling = (1 - s(8.3, 9.0, t)) + s(146.2, 146.9, t);
    const chipTime = t < 100 ? Math.min(t, 8.8) : Math.max(0, t - 146.2);
    rightHand.animate(chipTime, chipRolling, 0.25 * (1 - chipRolling) + 0.45 * offering + 0.40 * drinkArc);
    rightHand.chip.visible = t < 10.3 || t >= 145.9;
    pouch.scale.z = 0.118 * (1 - 0.14 * adjustHoodie);

    // --------------------------------------------------------------------------
    // 2. ZOEY (周怡), SHUTTER, EXTENDED HAND & PHONE HANDOFF
    // --------------------------------------------------------------------------
    const shutterPulse = s(84.85, 85.02, t) * (1 - s(85.10, 85.45, t));
    const lowerCam = s(85.5, 87.0, t);
    const extendHand = s(86.0, 87.5, t);
    const retractPhone = s(112.4, 113.8, t);

    const receivePos = blend(
      handoffMeet.clone().add(V(0, 0.14, -0.01)),
      V(-29.96, 1.12, 1.07),
      retractPhone
    );
    const zoeyLeftTarget = blend(world(zoey, 0.23, 0.06, 1.48), receivePos, extendHand);
    const zoeyRightTarget = localTarget(
      zoey,
      blend(V(0.18, -0.06, 1.50 - 0.015 * shutterPulse), V(0.16, -0.09, 1.06), lowerCam)
    );

    const zh = pose(zoey, {
      turn: -0.08 * pulse(82.0, 84.0, 86.0, 87.5, t) + 0.14 * s(113.2, 115.5, t),
      nod: 0.05 * pulse(96.0, 99.0, 108.0, 110.5, t) + 0.04 * s(112.2, 113.6, t),
      targets: {
        1: { p: zoeyLeftTarget, weight: 1.0 },
        '-1': zoeyRightTarget,
      },
    });
    receivingHand.wrist.position.copy(zh[1]);
    receivingHand.wrist.rotation.set(
      1.20 + 1.65 * extendHand,
      0.38 - 0.45 * extendHand,
      zoey.root.rotation.z,
      'ZYX'
    );
    receivingHand.animate(0, 0, 0.42 - 0.32 * extendHand + 0.36 * s(111.5, 112.4, t));

    dslr.position.copy(zh[-1]).add(V(0.032, -0.045, 0.018));
    dslr.rotation.set(0, 0.22 * lowerCam, zoey.root.rotation.z);
    shutterGlintMat.opacity = shutterPulse * 0.92;
    strap.forEach((o, i) => {
      const side = i * 2 - 1;
      const neckAnchor = world(zoey, 0.03, side * 0.078, 1.455);
      const camLug = dslr.position.clone().add(V(side * 0.068, 0.01, 0.035));
      const diff = camLug.clone().sub(neckAnchor);
      o.position.copy(neckAnchor).lerp(camLug, 0.5);
      o.quaternion.setFromUnitVectors(V(0, 1, 0), diff.clone().normalize());
      o.scale.set(0.005, diff.length(), 0.005);
    });

    const phoneOwned = s(111.5, 112.3, t);
    phone.visible = t >= 109.8;
    phone.position.copy(
      blend(
        hands[-1].clone().add(V(0.010, 0.082, 0.014)),
        zh[1].clone().add(V(0.0, -0.050, 0.022)),
        phoneOwned
      )
    );
    phone.rotation.set(0.20 - 0.32 * phoneOwned, -0.70, 0.14);

    // --------------------------------------------------------------------------
    // 3. CURTAIN, STAGEHAND & LIGHTING
    // --------------------------------------------------------------------------
    const curtainPart = s(129.2, 132.0, t);
    leaves.forEach((o, i) => (o.position.y = (i === 0 ? -1 : 1) * (0.858 + 1.08 * curtainPart)));
    seam.position.y = 0.045 + 1.08 * curtainPart;
    pose(stagehand, {
      targets: { 1: localTarget(stagehand, V(0.32, 0.26, 1.50), pulse(127.8, 129.4, 132.2, 133.6, t)) },
    });
    heroChair.position.x = 2.79 + 0.34 * (1 - s(142.5, 143.6, t));

    const inLounge = 1 - s(27.5, 30.2, t);
    const darkness = s(115.0, 119.5, t) * (1 - s(130.2, 133.0, t));
    const arenaLight = s(130.6, 134.0, t);

    hemi.intensity = 1.05 - 0.16 * inLounge - 0.88 * darkness + 0.22 * arenaLight;
    key.intensity = 1.25 - 0.32 * inLounge - 1.12 * darkness + 0.58 * arenaLight;
    rim.intensity = 0.68 - 0.28 * darkness + 0.20 * arenaLight;
    zoeyFaceLight.intensity = 24 * pulse(82.0, 84.5, 114.0, 117.0, t);

    const flashPop = crowd.getFlashBounce();
    const doorBloom = pulse(27.4, 28.4, 29.1, 30.6, t) * 0.32;
    const arenaFlare = pulse(130.5, 132.0, 133.2, 135.8, t);
    const bloom = doorBloom + 0.14 * inLounge + arenaFlare * 1.15 + 0.16 * arenaLight + flashPop * 0.42;
    const exposureBoost = 1.0 + arenaFlare * 0.58 + shutterPulse * 0.22 + flashPop * 0.16;

    // --------------------------------------------------------------------------
    // 4. CAMERA CHOREOGRAPHY & OPTICAL FOCUS
    // --------------------------------------------------------------------------
    let eye = V();
    let look = V();
    let focusDist = 2.4;
    const follow = computeCenterFollow(t, x, y, stageZ, yaw);

    justin.body.visible = true;
    justin.head.visible = true;

    if (t < 27.5) {
      // SEG 1 CINEMA BAR & LOUNGE SEQUENCE (0..27.5s) — ONE SILKY CONTINUOUS STEADICAM CURVE!
      //   0.0..8.5s: Locked-off 1st-person macro on red-and-ivory chip gliding L<->R dead-center (T1.2 rack-focus)
      //   8.5..11.8s: Organic tilt-up across marble bar to dark bartender pillar sliding amber whiskey glass
      //  11.8..18.2s: Smooth curved shoulder-clear pull-back (zero pop/kink!) as Justin drinks & rises
      //  18.2..27.5s: Fluid Steadicam arc with natural operator lag around gilded column toward Baroque double doors
      // Reveal Justin's cylinder at t=11.6s when camera is already cleanly off his right shoulder (56° off-axis, outside frame -> ZERO pop-in!)
      justin.body.visible = t >= 11.6;
      justin.head.visible = t >= 11.6;
      const fixedOpenHand = V(-81.84, -6.35, 1.20);
      const povEye = world(justin, 0.14, -0.04, 1.36);
      const povLook = fixedOpenHand.clone().add(V(0, 0, -0.015));
      const bartenderLook = V(-81.80, -8.00, 1.44);

      if (t < 11.8) {
        const tiltU = s(8.5, 11.8, t);
        eye.copy(blend(povEye, V(-82.20, -5.62, 1.44), tiltU));
        look.copy(blend(povLook, bartenderLook, tiltU));
        const chipDist = povEye.distanceTo(fixedOpenHand);
        const bartDist = eye.distanceTo(V(-81.80, -7.75, 1.38));
        const openFocus = T.MathUtils.lerp(0.10, chipDist, s(0.0, 1.85, t));
        focusDist = T.MathUtils.lerp(openFocus, bartDist, tiltU);
      } else {
        // Silky spline from bar pull-back -> corner glide -> dead-center Baroque door approach!
        const endFollow = computeCenterFollow(27.5, ...track(route, 27.5), stageZ, track(turns, 27.5)[0] * rad);
        const loungeCamKeys = [
          [11.8, -82.20, -5.62, 1.44],
          [13.4, -82.42, -4.75, 1.45],
          [15.6, -82.12, -3.75, 1.47],
          [18.2, -81.75, -3.55, 1.47],
          [20.8, -81.35, -5.30, 1.46],
          [23.5, -80.35, -4.55, 1.45],
          [25.6, -79.65, -2.25, 1.44],
          [27.5, endFollow.eye.x, endFollow.eye.y, endFollow.eye.z],
        ];
        eye.fromArray(track(loungeCamKeys, t));
        // Track Justin smoothly throughout the lounge turn so he NEVER drifts toward the frame edge!
        const justinLead = V(x + Math.cos(yaw) * 1.15, y + Math.sin(yaw) * 1.15, stageZ + 1.44);
        const barHoldLook = blend(bartenderLook, V(-81.78, -6.15, 1.32), s(11.8, 16.5, t));
        const trackLook = blend(barHoldLook, justinLead, s(17.6, 20.5, t));
        look.copy(blend(trackLook, endFollow.look, s(25.2, 27.5, t)));
        const bartDist = eye.distanceTo(V(-81.80, -7.75, 1.38));
        const justinDist = eye.distanceTo(world(justin, 0, 0, 1.40));
        focusDist = T.MathUtils.lerp(bartDist, justinDist, s(11.8, 13.8, t));
      }
    } else if (t < 82.0) {
      // Lounge corner turn -> Baroque double doors push -> 52s Chaotic 100+ Crowd "众生相" Follow!
      eye.copy(follow.eye);
      look.copy(follow.look);
      focusDist = eye.distanceTo(world(justin, 0, 0, 1.44));
    } else if (t < 120.0) {
      // NEW ZOEY (周怡) DIRECTOR SEQUENCE (82.0s .. 120.0s):
      //   82.0..87.5s: Move camera to LEFT (West) -> Balanced 50/50 split profile (Zoey L / Justin R) + SHUTTER!
      //   87.5..92.0s: HARD CUT to Zoey 85mm T1.4 Close-Up! (Holds crisp across t=90.0s Seedance boundary!)
      //   92.0..95.5s: Smoothly PULL BACK into 50/50 symmetrical face-off (Zoey L / Justin R)!
      //   95.5..113.0s: 15.0s Zoey Rain Monologue in 50/50 face-off + clean Phone Handoff in center gap!
      //   113.0..120.0s: Justin turns & walks forward -> camera lingers then SLOWLY GLIDES until Justin centers!
      const splitEye = V(-32.55, 0.69, 1.46);
      const splitEyeDrift = V(-32.40, 0.69, 1.46); // gentle hypnotic 15cm push during 15s rain monologue
      const splitLook = V(-30.05, 0.69, 1.41);

      // Clean unobstructed head-and-shoulders close-up on Zoey (placed West & North of Justin so 0 occlusion!)
      const zoeyCUEye = V(-30.88, 0.42, 1.52);
      const zoeyCUEyeIn = V(-30.80, 0.48, 1.52);
      const zoeyCULook = V(-30.00, 1.28, 1.52);

      if (t < 87.5) {
        // Move camera cleanly to the LEFT (West) into 50/50 split profile!
        const u = s(82.0, 85.0, t);
        eye.copy(blend(follow.eye, splitEye, u));
        look.copy(blend(follow.look, splitLook, u));
        focusDist = eye.distanceTo(splitLook);
      } else if (t < 92.0) {
        // HARD CUT to Zoey 85mm T1.4 Close-Up! (Clean head-and-shoulders framing, lush bokeh behind!)
        const microIn = s(87.5, 92.0, t);
        eye.copy(blend(zoeyCUEye, zoeyCUEyeIn, microIn));
        look.copy(zoeyCULook);
        focusDist = eye.distanceTo(zoeyCULook);
      } else if (t < 95.5) {
        // Smooth pull-back from Zoey close-up back into 50/50 symmetrical face-off!
        const u = s(92.0, 95.5, t);
        eye.copy(blend(zoeyCUEyeIn, splitEye, u));
        look.copy(blend(zoeyCULook, splitLook, u));
        focusDist = eye.distanceTo(look);
      } else if (t < 113.0) {
        // 15s Rain Monologue in 50/50 face-off + Phone Handoff in exact center gap!
        const monoU = s(95.5, 110.5, t);
        eye.copy(blend(splitEye, splitEyeDrift, monoU));
        look.copy(blend(splitLook, V(-30.02, 0.69, 1.34), s(109.5, 111.5, t)));
        focusDist = eye.distanceTo(V(-30.02, 0.69, 1.38));
      } else {
        // Justin turns & walks forward; camera lingers 1.5s then SLOWLY GLIDES after him
        // until Justin smoothly arrives dead-center in frame at t = 120.0s!
        const glideU = s(114.2, 120.0, t);
        const lingerLook = blend(V(-30.02, 0.69, 1.36), follow.look, s(113.0, 118.5, t));
        eye.copy(blend(splitEyeDrift, follow.eye, glideU));
        look.copy(lingerLook);
        focusDist = eye.distanceTo(world(justin, 0, 0, 1.44));
      }
    } else if (t < 140.4) {
      // Dark Backstage Tunnel -> Blazing Bright Arena Reveal -> South Stage Arc!
      eye.copy(follow.eye);
      look.copy(follow.look);
      eye.y = T.MathUtils.lerp(eye.y, -0.08, pulse(131.0, 133.0, 134.8, 136.8, t));
      focusDist = eye.distanceTo(world(justin, 0, 0, 1.46));
    } else {
      // Seat 7 clean sweep -> Sit down -> Macro Push-In to Hand + Silky L<->R Magic Chip Finale!
      const seatCamKeys = [
        [140.4, follow.eye.x, follow.eye.y, follow.eye.z],
        [141.6, 4.10, -2.05, 1.82],
        [142.8, 4.18, -0.55, 1.76],
        [144.0, 3.82, 0.55, 1.62],
        [145.4, 3.22, 0.64, 1.48],
        [146.8, 2.86, 0.52, 1.36],
        [148.2, 2.78, 0.42, 1.32],
        [150.0, 2.78, 0.42, 1.32],
      ];
      // Rock-steady fixed Seat 7 knuckle center (ZERO wobble following the rolling chip!)
      const fixedEndHand = V(2.31, 0.14, 1.24);
      const seatLookKeys = [
        [140.4, follow.look.x, follow.look.y, follow.look.z],
        [141.6, 2.55, -0.35, 1.52],
        [142.8, 2.35, 0.02, 1.46],
        [144.0, 2.25, 0.06, 1.32],
        [145.4, 2.22, 0.10, 1.24],
        [146.8, fixedEndHand.x - 0.06, fixedEndHand.y - 0.02, fixedEndHand.z + 0.01],
        [148.2, fixedEndHand.x - 0.08, fixedEndHand.y - 0.03, fixedEndHand.z + 0.015],
        [150.0, fixedEndHand.x - 0.08, fixedEndHand.y - 0.03, fixedEndHand.z + 0.015],
      ];
      eye.fromArray(track(seatCamKeys, t));
      look.fromArray(track(seatLookKeys, t));
      const seatDist = eye.distanceTo(V(2.79, 0, 1.42));
      const handDist = eye.distanceTo(fixedEndHand);
      focusDist = T.MathUtils.lerp(seatDist, handDist, s(144.5, 147.2, t));
    }

    // Organic Steadicam / real film-operator camera breathing (eliminates stiff mathematical drone feel!)
    // Suppressed cleanly during locked-off opening & closing macro chip shots (0..8.5s & 146..150s)
    const liveBreath = s(8.5, 11.5, t) * (1 - s(144.5, 147.0, t));
    const walkBoost = 0.55 + 0.45 * speed;
    const bx = 0.018 * liveBreath * walkBoost * (Math.sin(t * 1.13) + 0.45 * Math.sin(t * 2.67));
    const by = 0.028 * liveBreath * walkBoost * (Math.sin(t * 0.89 + 1.2) + 0.40 * Math.sin(t * 2.11));
    const bz = 0.022 * liveBreath * walkBoost * (Math.sin(t * 1.47 + 0.5) + 0.50 * Math.sin(t * 3.19));
    eye.x += bx;
    eye.y += by;
    eye.z += bz;
    look.x += bx * 0.65;
    look.y += by * 0.65 + 0.020 * liveBreath * Math.sin(t * 0.71 + 2.1);
    look.z += bz * 0.55 + 0.016 * liveBreath * Math.sin(t * 1.29 + 0.9);
    // Subtle natural Steadicam horizon roll (±0.65°) computed perpendicular to actual view direction!
    const rollRad = 0.011 * liveBreath * walkBoost * (Math.sin(t * 0.97 + 0.4) + 0.38 * Math.sin(t * 2.31));
    const camFwd = look.clone().sub(eye).normalize();
    const camRight = new T.Vector3().crossVectors(camFwd, V(0, 0, 1)).normalize();
    camera.up.set(0, 0, Math.cos(rollRad)).addScaledVector(camRight, Math.sin(rollRad)).normalize();

    camera.near = 0.025 + 0.035 * s(11.8, 13.5, t) * (1 - s(145.0, 147.0, t));
    camera.far = 115;
    camera.fov = track(fovKeys, t)[0];
    camera.updateProjectionMatrix();
    camera.position.copy(eye);
    camera.lookAt(look);

    const tStop = track(tStopKeys, t)[0];
    optical.render(scene, camera, {
      focusDist,
      tStop,
      bloom,
      exposureBoost,
      vignette: 0.34 - 0.10 * arenaLight,
      warmTint: inLounge * 0.85,
    });
  }

  return { frames, render };
}
