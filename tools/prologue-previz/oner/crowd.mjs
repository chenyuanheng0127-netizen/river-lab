// UNIFORM WALL-TO-WALL "茫茫人海" CROWD (290+ PEOPLE!) WITH LIVE PARTING PHYSICS + FLASHING 镁光灯!
// - 220 uniformly distributed jittered-grid people blanketing the ENTIRE corridor width y ∈ [-4.3, +4.3]
//   INCLUDING dead-center right in front of Justin! Zero empty center lane!
// - Real-time organic crowd-parting repulsion around Justin's live (x, y): people right ahead of him
//   squeeze sideways barely a shoulder-width (~0.66m) as he pushes through, then close right back behind him!
// - Plus 64 full-rigged close hero walkers, TV camera + boom crews, 20 relentless behind-back crossers,
//   and 16 dazzling paparazzi camera strobes (镁光灯)!
export function buildLivingCrowd(ctx) {
  const { T, V, s, mat, lamp, iron, silver, box, ball, rod, mesh, makeActor, pose, transformLocal, scene, ballGeom } = ctx;
  const localTarget = (actor, p, w = 1) => ({ p: transformLocal(actor, p), weight: w });
  const pulse = (a, b, c, d, t) => s(a, b, t) * (1 - s(c, d, t));

  const updaters = [];

  let rng = 9317;
  const rand = () => { rng = (Math.imul(rng, 1664525) + 1013904223) >>> 0; return rng / 4294967296; };
  // 8-COLOR HIGH-CONTRAST FUNCTIONAL CAST PALETTE (ZERO confusion with doors/walls!)
  //   0x2E7DFF Cobalt Blue  = Justin Chen (hero, set in take.mjs)
  //   0xE53935 Crimson Red  = Vegas Bartender
  //   0xF5C400 Bright Yellow = Lounge Waitress & Tournament Credentials/Stage Staff
  //   0xFF6D00 Vivid Orange = Lounge Guests & Final Table Opponents
  //   0x00C853 Emerald Green = Striding WSOP Poker Players (moving/squeezing through concourse)
  //   0x9C27B0 Electric Purple = Press Photographers & Broadcast TV Camera/Boom Crew (flashing/shooting)
  //   0xEC407A Hot Magenta  = Cheering Rail Fans & Spectators (waving flags/filming)
  //   0x00BCD4 Bright Cyan  = Zoey (exclusive, set in take.mjs)
  const COL_BARTENDER = 0xE53935;
  const COL_STAFF     = 0xF5C400;
  const COL_GUEST     = 0xFF6D00;
  const COL_PLAYER    = 0x00C853;
  const COL_PRESS     = 0x9C27B0;
  const COL_FAN       = 0xEC407A;
  const concourseRoleColor = (i) => (i % 5 === 0 ? COL_PRESS : i % 4 === 0 ? COL_FAN : COL_PLAYER);

  // Smooth lateral parting around Justin & the camera lens so people fill the ENTIRE center ahead of him,
  // squeeze barely shoulder-to-shoulder (~0.68m) as Justin pushes through, and close right back behind him!
  function partAround(px, py, jx, jy, sideBias, t = 0) {
    // 1) Squeeze around Justin's shoulders (tight 0.68m clearance — real brushing-shoulders crush!)
    const dxJ = px - jx;
    const dyJ = py - jy;
    if (dxJ > -1.35 && dxJ < 1.85) {
      // Smooth longitudinal envelope: ramps up as Justin nears, fades right behind him so crowd closes back in!
      const envX = dxJ >= 0
        ? Math.exp(-Math.pow(dxJ / 1.15, 2))
        : Math.exp(-Math.pow(dxJ / 0.85, 2));
      const minClear = 0.68; // tight shoulder-brushing squeeze!
      const absY = Math.abs(dyJ);
      if (absY < minClear + 0.55) {
        const pushDir = absY > 0.06 ? Math.sign(dyJ) : sideBias;
        const need = Math.max(0, minClear - absY);
        py += pushDir * (need + 0.14) * envX;
      }
    }
    // 2) Keep camera eyeball (~2.2m behind Justin) from clipping inside a pillar, while allowing close bokeh wipes!
    const camX = jx - 2.25;
    const dxC = px - camX;
    const dyC = py - jy;
    if (Math.abs(dxC) < 0.62 && Math.abs(dyC) < 0.52) {
      const pushDir = Math.abs(dyC) > 0.05 ? Math.sign(dyC) : sideBias;
      const envC = Math.exp(-Math.pow(dxC / 0.42, 2));
      py += pushDir * Math.max(0, 0.56 - Math.abs(dyC)) * envC;
    }
    // 3) Keep exact 30s Seedance boundary frames (t=30.0s & t=60.0s) unobstructed between camera and Justin!
    const b30 = Math.exp(-Math.pow((t - 30.0) / 1.1, 2));
    const b60 = Math.exp(-Math.pow((t - 60.0) / 1.4, 2));
    const spliceKeep = Math.max(b30, b60);
    if (spliceKeep > 0.05 && dxJ > -2.55 && dxJ < 0.35) {
      const absY = Math.abs(py - jy);
      if (absY < 1.18) {
        const pushDir = absY > 0.05 ? Math.sign(py - jy) : sideBias;
        py += pushDir * (1.22 - absY) * spliceKeep;
      }
    }
    return Math.max(-4.55, Math.min(4.55, py));
  }

  function addWalker({
    color, female = false, scale = 0.98, breadth = 1.0, glasses = false, pass = false,
    x0, y0, x1, y1, t0, t1, z = 0.02, prop = null, headTurn = 0, allowPart = true,
  }) {
    // Pure armless cylinder pillar — zero floating whitebox props so Seedance invents natural acting & props!
    const actor = makeActor(color, { female, scale, breadth, glasses, pass });

    const totalDist = Math.hypot(x1 - x0, y1 - y0);
    const heading = Math.atan2(y1 - y0, x1 - x0);
    const sideBias = y0 >= 0 ? 1 : -1;

    updaters.push((t, jx, jy) => {
      if (t < t0 - 0.8 || t > t1 + 0.8) {
        actor.root.visible = false;
        return;
      }
      actor.root.visible = true;
      const u = Math.max(0, Math.min(1, (t - t0) / Math.max(0.001, t1 - t0)));
      const x = x0 + (x1 - x0) * u;
      let y = y0 + (y1 - y0) * u;
      if (allowPart && x > -75.5 && x < -34.5) {
        y = partAround(x, y, jx, jy, sideBias, t);
      }
      const moving = u > 0.001 && u < 0.999 ? 1 : 0;
      actor.root.position.set(x, y, z);
      actor.root.rotation.z = heading;
      const targets = {};
      if (prop === 'camera_rig') {
        targets[-1] = localTarget(actor, V(0.22, -0.20, 1.46));
        targets[1] = localTarget(actor, V(0.12, -0.05, 1.42));
      } else if (prop === 'boom') {
        targets[-1] = localTarget(actor, V(0.28, -0.12, 1.58));
        targets[1] = localTarget(actor, V(0.22, 0.16, 1.62));
      } else if (prop === 'tray' || prop === 'clipboard' || prop === 'drink') {
        targets[-1] = localTarget(actor, V(0.24, -0.14, 1.10));
      }
      pose(actor, {
        phase: u * totalDist * (2 * Math.PI / 1.30),
        stride: moving * 0.94,
        turn: headTurn * Math.sin(t * 0.8),
        targets,
      });
    });
    return actor;
  }

  function addBystander({
    x, y, z = 0.02, heading = 0, color, female = false, scale = 0.97,
    breadth = 1.0, glasses = false, pass = false, sit = 0, gesture = 'idle',
    phaseOffset = 0,
  }) {
    const actor = makeActor(color, { female, scale, breadth, glasses, pass });
    actor.root.position.set(x, y, z);
    actor.root.rotation.z = heading;
    updaters.push((t) => {
      pose(actor, { sit });
    });
    return actor;
  }

  // Crimson Red cylinder bartender behind bar (unmistakable vs dark wood shelves!)
  const bartender = makeActor(COL_BARTENDER, { scale: 1.02 });
  updaters.push((t) => {
    const arrive = s(7.6, 10.0, t);
    const stepAway = s(13.2, 16.5, t);
    const bx = -80.3 - 1.50 * arrive - 1.35 * stepAway;
    const by = -8.30 + 0.30 * pulse(9.5, 10.6, 12.2, 13.5, t);
    bartender.root.position.set(bx, by, 0.02);
    bartender.root.rotation.z = Math.PI / 2;
    pose(bartender, { stride: 0 });
  });

  // Vivid Orange lounge guests actively chatting in bar/booths
  addBystander({ x: -84.0, y: -5.86, heading: -Math.PI / 2, color: COL_GUEST, female: true, scale: 0.93, sit: 0.85 });
  addBystander({ x: -85.1, y: -5.86, heading: -Math.PI / 2 + 0.25, color: COL_GUEST, scale: 1.02, sit: 0.85 });
  addBystander({ x: -79.6, y: -5.86, heading: -Math.PI / 2 - 0.15, color: COL_GUEST, scale: 0.98, sit: 0.85 });
  addBystander({ x: -83.9, y: -4.0, heading: 0.15, color: COL_GUEST, female: true, scale: 0.93, sit: 0.95 });
  addBystander({ x: -82.4, y: -4.0, heading: Math.PI - 0.2, color: COL_GUEST, scale: 1.0, sit: 0.95 });
  addBystander({ x: -85.8, y: 1.4, heading: -0.5, color: COL_GUEST, female: true, scale: 0.94, sit: 0.95 });

  // Bright Yellow lounge waitress gliding past booths & behind bar cleanly off-camera (NEVER vanishes at 20s!)
  addWalker({ color: COL_STAFF, female: true, scale: 0.93, x0: -86.5, y0: -4.8, x1: -76.5, y1: -6.4, t0: 8.0, t1: 28.0, allowPart: false });
  addWalker({ color: COL_GUEST, scale: 1.03, x0: -78.0, y0: -0.6, x1: -82.6, y1: -5.2, t0: 16.5, t1: 27.0, allowPart: false });
  // (Removed awkward waving security guard near Baroque doors so the lounge exit stays calm, uncluttered, and cinematic!)

  // ============================================================================
  // B. 36 HERO OPPOSING WALKERS + 18 HERO SAME-WAY WALKERS (UNIFORM FULL-WIDTH y ∈ [-3.2, +3.2]!)
  //    Walk right down the CENTER as well, parting smoothly at the last moment around Justin!
  //    Strictly West of x = -35.5 so Zoey's media rail (x = -30.0) stays 100% clean & intimate!
  // ============================================================================
  const propChoices = [null, 'backpack', 'clipboard', 'drink', 'flag', null, 'backpack', 'drink'];
  for (let i = 0; i < 36; i++) {
    const t0 = 26.0 + i * 1.38 + (rand() - 0.5) * 0.6;
    const duration = 11.0 + rand() * 7.0;
    // Uniform across ENTIRE width including dead center y ∈ [-3.1, +3.1]!
    const y0 = (rand() - 0.5) * 6.2;
    const y1 = Math.max(-3.6, Math.min(3.6, y0 + (rand() - 0.5) * 1.4));
    const xStart = Math.max(-72, Math.min(-35.5, -67 + i * 0.95 + (rand() - 0.5) * 4.0));
    const xEnd = Math.max(-75.2, xStart - (14 + rand() * 11));
    addWalker({
      color: concourseRoleColor(i),
      female: rand() > 0.52,
      scale: 0.90 + rand() * 0.17,
      breadth: 0.92 + rand() * 0.24,
      glasses: rand() > 0.70,
      pass: rand() > 0.42,
      x0: xStart, y0, x1: xEnd, y1,
      t0, t1: t0 + duration,
      prop: propChoices[i % propChoices.length],
      headTurn: (rand() - 0.5) * 0.30,
      allowPart: true,
    });
  }

  for (let i = 0; i < 18; i++) {
    const t0 = 25.0 + i * 2.5 + (rand() - 0.5) * 1.0;
    const duration = 13.0 + rand() * 9.0;
    const y0 = (rand() - 0.5) * 6.0;
    const y1 = Math.max(-3.5, Math.min(3.5, y0 + (rand() - 0.5) * 1.0));
    const xStart = -74.5 + i * 1.65 + (rand() - 0.5) * 3.0;
    const xEnd = Math.min(-35.8, xStart + 14 + rand() * 11);
    addWalker({
      color: concourseRoleColor(i + 3),
      female: rand() > 0.52,
      scale: 0.91 + rand() * 0.15,
      breadth: 0.94 + rand() * 0.20,
      pass: rand() > 0.4,
      x0: xStart, y0, x1: xEnd, y1,
      t0, t1: t0 + duration,
      prop: propChoices[(i + 3) % propChoices.length],
      headTurn: (rand() - 0.5) * 0.24,
      allowPart: true,
    });
  }

  // 22 RELENTLESS BEHIND-THE-BACK CROSSERS (keep t=30.0s & t=60.0s spotless!)
  const crossTimes = [
    31.8, 33.9, 36.1, 38.2, 40.4, 42.6, 44.8, 47.0, 49.2, 51.4, 53.6, 55.8, 57.8,
    62.2, 64.2, 66.2, 68.2, 70.2, 72.2, 74.2, 76.2, 78.2,
  ];
  crossTimes.forEach((tc, idx) => {
    const uRoute = Math.max(0, Math.min(1, (tc - 29.0) / 53.0));
    const justinXEst = -75.0 + uRoute * 44.9;
    const behindOffset = idx % 3 === 0 ? 0.72 : idx % 3 === 1 ? 1.12 : 1.48;
    const crossX = Math.min(-35.5, justinXEst - behindOffset);
    const dir = idx % 2 === 0 ? 1 : -1;
    const dur = 2.6 + (idx % 3) * 0.45;
    addWalker({
      color: idx % 3 === 0 ? COL_PRESS : idx % 3 === 1 ? COL_FAN : COL_PLAYER,
      female: idx % 3 === 1,
      scale: 0.95 + (idx % 4) * 0.045,
      breadth: 1.0 + (idx % 3) * 0.08,
      pass: idx % 2 === 0,
      prop: idx % 4 === 0 ? 'clipboard' : idx % 4 === 2 ? 'drink' : null,
      x0: crossX - 0.35, y0: -dir * 3.1,
      x1: crossX + 0.45, y1: dir * 3.1,
      t0: tc - dur * 0.5, t1: tc + dur * 0.5,
      allowPart: false, // deliberately cross right behind his back!
    });
  });

  // ============================================================================
  // C. 224 UNIFORMLY DISTRIBUTED CLEAN CYLINDER PILLARS ("茫茫人海" — ZERO LIMB ARTIFACTS!)
  // ============================================================================
  const cols = 28;
  const rows = 8;
  const extraCount = cols * rows;
  const pillarGeo = new T.CylinderGeometry(0.18, 0.19, 1.72, 16);
  pillarGeo.rotateX(Math.PI / 2); // Z-up cylinder
  const instPillar = new T.InstancedMesh(pillarGeo, new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.58, metalness: 0.04 }), extraCount);
  instPillar.frustumCulled = false;
  scene.add(instPillar);

  const extraData = [];
  let idx = 0;
  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) {
      const sc = 0.90 + rand() * 0.16;
      const xCell = -74.8 + (c + 0.15 + rand() * 0.70) * (39.0 / cols);
      const yCell = -4.25 + (r + 0.15 + rand() * 0.70) * (8.50 / rows);
      const isOuter = Math.abs(yCell) > 2.85;
      // Outer rails: cheering fans (Hot Magenta) + press photographers (Electric Purple); inner lanes: striding players (Emerald Green) + mixed press/fans!
      const hex = isOuter
        ? (idx % 3 === 0 ? COL_PRESS : COL_FAN)
        : (idx % 6 === 0 ? COL_PRESS : idx % 4 === 0 ? COL_FAN : COL_PLAYER);
      instPillar.setColorAt(idx, new T.Color(hex));
      const modeRoll = rand();
      const speed = isOuter ? 0.0 : (modeRoll < 0.55 ? -(0.55 + rand() * 0.65) : modeRoll < 0.85 ? (0.35 + rand() * 0.45) : 0.0);
      extraData.push({
        xStart: xCell,
        yBase: yCell,
        speed,
        sideBias: yCell >= 0 ? 1 : -1,
        sc,
        ph: rand() * Math.PI * 2,
      });
      idx++;
    }
  }

  const tmpM = new T.Object3D();
  updaters.push((t, jx, jy) => {
    for (let i = 0; i < extraCount; i++) {
      const d = extraData[i];
      let px = d.xStart;
      if (d.speed !== 0) {
        let rawX = d.xStart + d.speed * t;
        px = -75.0 + ((((rawX + 75.0) % 39.2) + 39.2) % 39.2);
      }
      let py = d.yBase + 0.12 * Math.sin(t * 0.65 + d.ph);
      if (Math.abs(px + 54.5) < 1.8 && py > 1.2 && py < 3.1) py = 1.05;
      py = partAround(px, py, jx, jy, d.sideBias, t);

      const moveRate = d.speed !== 0 ? Math.abs(d.speed) * 4.6 : 1.9;
      const bob = (d.speed !== 0 ? 0.025 : 0.010) * Math.abs(Math.sin(t * moveRate + d.ph));

      tmpM.position.set(px, py, 0.86 * d.sc + bob);
      tmpM.scale.set(d.sc, d.sc, d.sc);
      tmpM.updateMatrix();
      instPillar.setMatrixAt(i, tmpM.matrix);
    }
    instPillar.instanceMatrix.needsUpdate = true;
  });

  // ============================================================================
  // D. FLASHING PAPARAZZI / PRESS CAMERA STROBES (镁光灯频繁闪烁!)
  // ============================================================================
  const flashLightA = new T.PointLight(0xeef6ff, 0, 13, 1.7);
  const flashLightB = new T.PointLight(0xffffff, 0, 13, 1.7);
  scene.add(flashLightA, flashLightB);

  const strobes = [];
  const strobePositions = [
    [-72.0, 2.85, 1.62], [-69.2, -2.90, 1.56], [-66.5, 2.85, 1.64], [-63.4, -2.85, 1.58],
    [-60.8, 2.80, 1.62], [-58.0, -2.80, 1.56], [-55.2, -2.75, 1.64], [-52.6, 2.75, 1.58],
    [-49.8, -2.80, 1.58], [-47.2, 2.85, 1.62], [-44.5, -2.85, 1.56], [-41.8, 2.80, 1.58],
    [-39.2, -2.80, 1.62], [-36.8, 2.75, 1.58], [-35.8, -2.75, 1.60], [-64.8, 1.65, 1.68],
  ];
  strobePositions.forEach(([sx, sy, sz], idx) => {
    const fMat = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.0, toneMapped: false });
    const bulb = mesh(ballGeom, fMat, V(sx, sy, sz), scene);
    bulb.scale.setScalar(0.11);
    strobes.push({
      pos: V(sx, sy, sz),
      bulb,
      mat: fMat,
      period: 2.2 + (idx % 5) * 0.52,
      offset: idx * 0.43,
    });
  });

  let flashBounce = 0;
  updaters.push((t) => {
    let bestA = 0, bestB = 0;
    let posA = V(0, 0, -50), posB = V(0, 0, -50);
    const activeWindow = t >= 27.5 && t <= 81.0;
    for (let i = 0; i < strobes.length; i++) {
      const st = strobes[i];
      if (!activeWindow) {
        st.mat.opacity = 0;
        st.bulb.visible = false;
        continue;
      }
      const cyc = ((t + st.offset) % st.period);
      const pop1 = Math.exp(-Math.pow((cyc - 0.12) / 0.085, 2));
      const pop2 = (i % 2 === 0) ? 0.85 * Math.exp(-Math.pow((cyc - 0.36) / 0.080, 2)) : 0;
      const intensity = Math.max(pop1, pop2);
      st.bulb.visible = intensity > 0.04;
      st.mat.opacity = Math.min(1, intensity * 1.6);
      st.bulb.scale.setScalar(0.08 + 0.24 * intensity);

      if (intensity > bestA) {
        bestB = bestA; posB = posA;
        bestA = intensity; posA = st.pos;
      } else if (intensity > bestB) {
        bestB = intensity; posB = st.pos;
      }
    }
    flashLightA.position.copy(posA);
    flashLightA.intensity = bestA * 105;
    flashLightB.position.copy(posB);
    flashLightB.intensity = bestB * 90;
    flashBounce = Math.min(1, bestA * 0.75 + bestB * 0.45);
  });

  // ============================================================================
  // E. 2 BROADCAST TV CREWS (Electric Purple) + CREDENTIALS (Bright Yellow) + RAIL FANS (Hot Magenta)
  // ============================================================================
  addWalker({ color: COL_PRESS, pass: true, scale: 1.03, x0: -64.0, y0: -3.4, x1: -56.5, y1: 3.0, t0: 36.0, t1: 45.0, allowPart: true });
  addWalker({ color: COL_PRESS, pass: true, scale: 0.99, x0: -65.2, y0: -3.7, x1: -57.7, y1: 2.7, t0: 36.8, t1: 45.8, allowPart: true });
  addWalker({ color: COL_PRESS, pass: true, scale: 1.01, x0: -43.5, y0: 3.3, x1: -49.5, y1: -3.2, t0: 59.5, t1: 68.5, allowPart: true });
  addWalker({ color: COL_PRESS, pass: true, scale: 0.98, x0: -42.3, y0: 3.6, x1: -48.3, y1: -2.9, t0: 60.2, t1: 69.2, allowPart: true });

  const passOfficer = makeActor(COL_STAFF, { pass: true, scale: 1.00 });
  passOfficer.root.position.set(-54.5, 1.48, 0.025);
  passOfficer.root.rotation.z = -Math.PI / 2;
  updaters.push((t) => {
    pose(passOfficer, {});
  });
  addBystander({ x: -54.5, y: -2.05, heading: Math.PI / 2, color: COL_STAFF, pass: true, scale: 1.03 });

  for (let i = 0; i < 16; i++) {
    const side = i % 2 === 0 ? 1 : -1;
    const bx = -72.5 + i * 2.25 + (rand() - 0.5) * 0.5;
    const by = side * (3.35 + rand() * 0.45);
    addBystander({
      x: bx, y: by,
      heading: side > 0 ? -1.55 + (rand() - 0.5) * 0.9 : 1.55 + (rand() - 0.5) * 0.9,
      color: i % 3 === 0 ? COL_PRESS : COL_FAN,
      female: rand() > 0.50,
      scale: 0.90 + rand() * 0.15,
      pass: rand() > 0.58,
    });
  }

  function update(t, jx = -100, jy = 0) {
    for (let i = 0; i < updaters.length; i++) updaters[i](t, jx, jy);
  }

  return { update, bartender, getFlashBounce: () => flashBounce };
}
