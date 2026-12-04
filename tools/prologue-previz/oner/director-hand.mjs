// Clean articulated hand + silky continuous left-to-right / right-to-left pendulum knuckle roll.
// +X along fingers, +Y toward thumb (left side of dorsal hand), +Z dorsal (back of hand).
export function buildDirectorHand({ T, V, s, mat, mesh, ball, canvasMap }, parent) {
  const wrist = new T.Group();
  parent.add(wrist);

  const skinMat = mat(0xbda995, 0.76);
  const nailMat = mat(0xcfc0b0, 0.55);

  function skinTube(stations, radii, material) {
    const n = 14;
    const g = new T.BufferGeometry();
    const coords = new Float32Array(stations * n * 3);
    const indices = [];
    for (let k = 0; k < stations - 1; k++) {
      for (let j = 0; j < n; j++) {
        const a = k * n + j, b = k * n + ((j + 1) % n);
        indices.push(a, b, a + n, b, b + n, a + n);
      }
    }
    g.setIndex(indices);
    g.setAttribute('position', new T.BufferAttribute(coords, 3));
    const o = mesh(g, material, V(), wrist);
    o.frustumCulled = false;
    return (points) => {
      for (let k = 0; k < stations; k++) {
        const tangent = points[Math.min(stations - 1, k + 1)]
          .clone()
          .sub(points[Math.max(0, k - 1)])
          .normalize();
        let ref = V(0, 1, 0);
        if (Math.abs(tangent.dot(ref)) > 0.92) ref = V(0, 0, 1);
        const up = tangent.clone().cross(ref).normalize();
        const side = up.clone().cross(tangent).normalize();
        const [w, d] = radii[k];
        for (let j = 0; j < n; j++) {
          const theta = (2 * Math.PI * j) / n;
          const pt = points[k]
            .clone()
            .addScaledVector(side, w * Math.cos(theta))
            .addScaledVector(up, d * Math.sin(theta));
          pt.toArray(coords, (k * n + j) * 3);
        }
      }
      g.attributes.position.needsUpdate = true;
      g.computeVertexNormals();
    };
  }

  const palmX = [-0.038, -0.020, 0.002, 0.028, 0.052, 0.069, 0.078];
  const palm = skinTube(
    palmX.length,
    [
      [0.016, 0.015], [0.028, 0.019], [0.035, 0.020],
      [0.041, 0.021], [0.044, 0.018], [0.042, 0.014], [0.032, 0.009],
    ],
    skinMat
  );
  palm(palmX.map((x) => V(x, -0.001, 0)));
  ball(V(0.026, 0.026, -0.008), V(0.036, 0.022, 0.018), skinMat, wrist);

  // Four fingers rooted firmly inside palm edge: y = +0.030 (index / left) -> -0.030 (pinky / right)
  const fingers = [0.030, 0.010, -0.010, -0.030].map((y, i) => ({
    y,
    len: [0.076, 0.083, 0.076, 0.062][i],
    knuckle: ball(V(0.066, y, 0.002), V(0.011, 0.0105, 0.011), skinMat, wrist),
    sweep: skinTube(
      7,
      [
        [0.0105, 0.011], [0.010, 0.0105], [0.0092, 0.0096],
        [0.0084, 0.0086], [0.0078, 0.0080], [0.0066, 0.0062], [0.0022, 0.0022],
      ],
      skinMat
    ),
    nail: ball(V(), V(0.0082, 0.0052, 0.0016), nailMat, wrist),
  }));

  const thumb = skinTube(
    5,
    [[0.014, 0.014], [0.0125, 0.012], [0.0105, 0.010], [0.0088, 0.0086], [0.0025, 0.0025]],
    skinMat
  );

  // High-contrast WSOP tournament clay poker chip texture (crimson + ivory + gold center)
  const edgeTex = canvasMap(512, 32, (c, w, h) => {
    c.fillStyle = '#9e3828';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#efe2c2';
    for (let i = 0; i < 8; i++) {
      c.fillRect((i * w) / 8 + 7, 0, 16, h);
      c.fillRect((i * w) / 8 + 27, 0, 5, h);
    }
  });
  const faceTex = canvasMap(256, 256, (c, w, h) => {
    c.translate(w / 2, h / 2);
    c.fillStyle = '#9e3828';
    c.fillRect(-128, -128, 256, 256);
    for (let i = 0; i < 8; i++) {
      c.save();
      c.rotate((i * Math.PI) / 4);
      c.fillStyle = '#efe2c2';
      c.fillRect(-12, -128, 24, 34);
      c.restore();
    }
    for (const [r, col] of [[90, '#dfd1b1'], [83, '#3c312e'], [76, '#e8dcc0']]) {
      c.fillStyle = col;
      c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fill();
    }
    c.fillStyle = '#6e4e3a';
    c.beginPath(); c.moveTo(0, -48); c.lineTo(30, 0); c.lineTo(0, 48); c.lineTo(-30, 0); c.fill();
    c.fillStyle = '#f5e6be';
    c.beginPath(); c.arc(0, 0, 12, 0, Math.PI * 2); c.fill();
  });

  const chip = new T.Group();
  wrist.add(chip);
  const chipMat = (tex) => new T.MeshStandardMaterial({ map: tex, roughness: 0.52, metalness: 0.08 });
  const disk = mesh(
    new T.CylinderGeometry(0.0205, 0.0205, 0.0042, 64),
    [chipMat(edgeTex), chipMat(faceTex), chipMat(faceTex)],
    V(),
    chip
  );
  disk.rotation.x = Math.PI / 2;

  function animate(t, active, grip) {
    // Silky continuous pendulum knuckle-roll:
    // Smoothly rolls left->right (index->pinky) in 1.55s, pauses organically at pinky,
    // then rolls smoothly right->left (pinky->index) in 1.55s — ZERO snaps, ZERO under-palm jump!
    const halfPeriod = 1.55;
    const u = 0.5 - 0.5 * Math.cos((Math.PI * t) / halfPeriod); // smooth 0 -> 1 -> 0 -> 1
    const vel = Math.sin((Math.PI * t) / halfPeriod);           // +1 moving L->R, -1 moving R->L
    const across = 3.0 * u; // 0 = index (left), 1 = middle, 2 = ring, 3 = pinky (right)
    const flipAngle = Math.PI * across;
    const cy = 0.030 - 0.060 * u;

    // Interpolate dorsal finger heights smoothly across the two fingers currently carrying the chip
    const fingerHeights = [0, 0, 0, 0];
    fingers.forEach((f, i) => {
      const dist = across - i;
      const envelope = Math.exp(-1.55 * dist * dist);
      // Finger directly under chip lifts slightly while adjacent finger dips to let the chip tip over cleanly!
      const waveLift = active * 0.0115 * Math.cos(dist * Math.PI) * envelope;
      const curve = 0.24 + 0.62 * grip + active * 0.16 * Math.sin(dist * Math.PI) * envelope;
      let a = V(0.062, f.y, 0.002);
      const pts = [a];
      [0.44, 0.31, 0.25].forEach((frac, j) => {
        const bend = curve * (j + 0.14);
        const b = a.clone().add(
          V(
            f.len * frac * Math.cos(bend),
            f.y * 0.016,
            -f.len * frac * Math.sin(bend) + waveLift * (j === 0 ? 1.0 : -0.15)
          )
        );
        pts.push(b);
        a = b;
      });
      const mid = (p, q, k) => p.clone().lerp(q, k);
      f.sweep([
        pts[0], mid(pts[0], pts[1], 0.5), pts[1],
        mid(pts[1], pts[2], 0.55), pts[2], mid(pts[2], pts[3], 0.65), pts[3],
      ]);
      const tip = pts[2].clone().lerp(pts[3], 0.56);
      tip.z += 0.0058;
      f.nail.position.copy(tip);
      f.nail.rotation.y = curve * 1.6;
      fingerHeights[i] = pts[1].z + 0.0105;
    });

    // Smooth linear interpolation of support height between the two adjacent fingers
    const i0 = Math.min(2, Math.floor(across));
    const frac = across - i0;
    const supportZ = fingerHeights[i0] * (1 - frac) + fingerHeights[i0 + 1] * frac;

    // Gentle responsive thumb balancing at the index edge
    const thumbNudge = active * Math.exp(-2.5 * across * across);
    const thumbBase = V(0.010, 0.032, -0.004);
    const thumbElbow = V(0.044, 0.048, -0.014 + 0.004 * thumbNudge);
    const thumbTip = V(0.082, 0.044 - 0.008 * thumbNudge, -0.003 + 0.007 * thumbNudge);
    thumb([
      thumbBase, thumbBase.clone().lerp(thumbElbow, 0.55),
      thumbElbow, thumbElbow.clone().lerp(thumbTip, 0.72), thumbTip,
    ]);

    // Chip rolls snugly along the dorsal knuckle ridge: radius projection lifts cleanly when vertical
    const chipX = 0.091 + 0.003 * Math.sin(flipAngle);
    const chipZ = supportZ + 0.0185 * Math.abs(Math.sin(flipAngle)) + 0.001;
    chip.position.set(chipX, cy, chipZ);
    chip.rotation.set(flipAngle, 0.08 * vel * Math.sin(flipAngle), 0.06 * Math.sin(2 * flipAngle));
  }

  return { wrist, chip, animate };
}
