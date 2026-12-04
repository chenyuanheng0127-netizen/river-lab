// Las Vegas Luxury Bar Lounge (South Bar facing North so Justin walks LEFT -> corner -> East)
// + Grand Baroque Gilded Double Doors (at x = -76) + Bustling WSOP Convention Concourse.
export function buildLoungeAndConcourse(ctx) {
  const {
    T, V, mat, lamp, iron, silver, box, rod, ball, disc, ring, mesh,
    panel, lettering, canvasMap, light, structure, scene,
  } = ctx;

  const mahogany = mat(0x3a241b, 0.52, 0.08);
  const darkWood = mat(0x261712, 0.58, 0.06);
  const goldLeaf = mat(0xcba257, 0.28, 0.72);
  const agedBrass = mat(0xaa8342, 0.36, 0.62);
  const creamPlaster = mat(0x8e8070, 0.82, 0.0);
  const velvetRed = mat(0x521d24, 0.88, 0.0);
  const marble = mat(0xb8aea0, 0.30, 0.06);
  const warmGlobe = lamp(0xffd28e, 1.85);
  const brightAmber = lamp(0xffe1ad, 2.2);
  const barGlow = lamp(0xffb45a, 1.45);

  // ============================================================================
  // 1. VEGAS LUXURY BAR LOUNGE & CORNER FOYER (x ∈ [-89, -76], y ∈ [-11.5, +5.0])
  //    Bar counter runs East–West along SOUTH side (y = -7.05) — closer to the corner
  //    so Justin walks at the EXACT same calm ~0.90 m/s movie pace from bar -> corner -> Baroque doors!
  //    Justin sits at (-81.8, -5.80) facing SOUTH (-Y) toward the bartender (-81.8, -8.30).
  // ============================================================================
  const loungeFloorTex = canvasMap(512, 512, (c) => {
    c.fillStyle = '#2d1e1c';
    c.fillRect(0, 0, 512, 512);
    c.strokeStyle = '#48312a';
    c.lineWidth = 4;
    for (let i = -512; i < 1024; i += 64) {
      c.beginPath(); c.moveTo(i, 0); c.lineTo(i + 512, 512); c.stroke();
      c.beginPath(); c.moveTo(i, 512); c.lineTo(i + 512, 0); c.stroke();
    }
    c.strokeStyle = '#6b4d32';
    c.lineWidth = 2;
    for (let x = 32; x < 512; x += 64) {
      for (let y = 32; y < 512; y += 64) {
        c.beginPath(); c.arc(x, y, 10, 0, Math.PI * 2); c.stroke();
      }
    }
  });
  loungeFloorTex.wrapS = loungeFloorTex.wrapT = T.RepeatWrapping;
  loungeFloorTex.repeat.set(5, 6);
  mesh(
    new T.PlaneGeometry(16.0, 17.5),
    new T.MeshStandardMaterial({ map: loungeFloorTex, roughness: 0.86 }),
    V(-83.6, -3.3, 0.02)
  );
  // Coffered dark wood ceiling
  box(V(-83.6, -3.3, 4.55), V(16.0, 17.5, 0.16), darkWood);
  for (let x = -89.0; x <= -77.5; x += 3.6) box(V(x, -3.3, 4.40), V(0.28, 17.0, 0.24), mahogany);
  for (let y = -10.5; y <= 3.5; y += 3.6) box(V(-83.6, y, 4.40), V(15.5, 0.28, 0.24), mahogany);

  // Outer perimeter walls
  box(V(-91.4, -3.3, 2.25), V(0.24, 17.5, 4.55), mahogany); // West wall
  box(V(-83.6, -11.6, 2.25), V(16.0, 0.24, 4.55), mahogany); // South wall (behind bar)
  box(V(-83.6, 5.2, 2.25), V(16.0, 0.24, 4.55), mahogany);   // North wall
  // East wall of lounge flanking Baroque portal (y = 0)
  box(V(-76.0, -6.6, 2.25), V(0.32, 10.2, 4.55), mahogany);
  box(V(-76.0, 3.45, 2.25), V(0.32, 3.8, 4.55), mahogany);
  box(V(-76.0, 0.0, 4.02), V(0.34, 3.3, 1.05), mahogany);

  // SOUTH GRAND BAR COUNTER & LUMINOUS BACK-BAR (y = -7.05, facing North toward Justin at -5.80!)
  box(V(-82.4, -7.05, 0.52), V(9.6, 1.05, 1.04), darkWood);
  box(V(-82.4, -7.05, 1.06), V(9.8, 1.18, 0.055), marble); // marble bar top at z = 1.087m!
  box(V(-82.4, -6.49, 0.20), V(9.4, 0.05, 0.05), agedBrass); // brass footrail
  // Back-bar shelving along South Wall (y = -10.4) — glowing golden bokeh wall behind bartender!
  box(V(-82.4, -10.4, 1.80), V(9.2, 0.55, 2.7), darkWood);
  for (const sz of [1.38, 1.98, 2.58]) {
    box(V(-82.4, -10.15, sz), V(8.8, 0.42, 0.05), agedBrass);
    box(V(-82.4, -10.35, sz + 0.06), V(8.6, 0.05, 0.08), barGlow);
    for (let bx = -86.4; bx <= -78.4; bx += 0.44) {
      const h = 0.24 + ((Math.abs(bx * 13) % 1) * 0.14);
      disc(
        V(bx, -10.12, sz + 0.03 + h * 0.5),
        0.042, 0.042, h,
        Math.round(bx * 3) % 2 === 0 ? lamp(0xdf9844, 1.05) : mat(0x2a4a38, 0.18, 0.18)
      );
    }
  }
  // Hanging warm amber pendant globes above the bar counter
  for (const px of [-85.2, -83.2, -81.2, -79.2]) {
    rod(V(px, -7.05, 4.4), V(px, -7.05, 2.75), 0.012, agedBrass);
    ball(V(px, -7.05, 2.66), V(0.11, 0.11, 0.13), warmGlobe);
  }
  // Bar stools along North side of bar counter (Justin sits on stool at x = -81.8, y = -5.86!)
  for (const sx of [-85.1, -84.0, -82.9, -81.8, -80.7, -79.6, -78.5]) {
    disc(V(sx, -5.86, 0.04), 0.22, 0.22, 0.05, agedBrass);
    rod(V(sx, -5.86, 0.06), V(sx, -5.86, 0.72), 0.032, agedBrass);
    disc(V(sx, -5.86, 0.74), 0.21, 0.21, 0.08, velvetRed);
  }

  // Architectural Corner Partition Wall & Fluted Column at (-80.2, -2.55)
  // Justin stands up at (-81.8, -5.80), walks LEFT (+X) at calm 0.89 m/s, rounds the gilded column
  // at (-80.2, -2.55), and pushes open the Baroque Double Doors at (-76.0, 0.0)!
  box(V(-85.6, -2.55, 2.25), V(10.6, 0.36, 4.5), mahogany);
  box(V(-85.6, -2.55, 0.55), V(10.66, 0.44, 1.1), darkWood);
  box(V(-85.6, -2.55, 3.92), V(10.68, 0.46, 0.14), goldLeaf);
  disc(V(-80.2, -2.55, 0.22), 0.34, 0.34, 0.44, darkWood);
  disc(V(-80.2, -2.55, 2.22), 0.25, 0.25, 3.65, mahogany);
  ring(V(-80.2, -2.55, 0.46), 0.28, 0.28, 0.035, goldLeaf);
  ring(V(-80.2, -2.55, 3.98), 0.30, 0.30, 0.045, goldLeaf);
  box(V(-80.2, -2.55, 4.18), V(0.72, 0.72, 0.24), goldLeaf);

  // Cozy Lounge Cocktail Tables & Glowing Table Lamps
  const loungeTables = [
    [-85.6, -4.1], [-83.2, -4.0], [-85.8, 1.4], [-80.8, 2.6],
  ];
  for (const [tx, ty] of loungeTables) {
    disc(V(tx, ty, 0.03), 0.28, 0.28, 0.04, agedBrass);
    rod(V(tx, ty, 0.05), V(tx, ty, 0.72), 0.035, agedBrass);
    disc(V(tx, ty, 0.74), 0.44, 0.44, 0.045, marble);
    ring(V(tx, ty, 0.74), 0.445, 0.445, 0.014, goldLeaf);
    rod(V(tx, ty, 0.76), V(tx, ty, 0.94), 0.015, agedBrass);
    disc(V(tx, ty, 1.02), 0.09, 0.09, 0.16, warmGlobe);
    for (const side of [-1, 1]) {
      const cx = tx + side * 0.76;
      box(V(cx, ty, 0.40), V(0.54, 0.56, 0.14), velvetRed);
      box(V(cx + side * 0.24, ty, 0.66), V(0.12, 0.56, 0.50), velvetRed);
      rod(V(cx, ty, 0.03), V(cx, ty, 0.36), 0.03, darkWood);
    }
  }

  // Warm Gilded Wall Sconces
  for (const [sx, sy] of [
    [-86.0, -2.76], [-82.5, -2.76], [-80.2, -2.32], [-86.5, 4.95], [-81.5, 4.95],
    [-77.5, 4.95], [-76.25, -2.3], [-76.25, 2.3], [-76.25, -4.8],
  ]) {
    box(V(sx, sy, 2.25), V(0.12, 0.12, 0.48), goldLeaf);
    ball(V(sx, sy, 2.42), V(0.075, 0.075, 0.13), brightAmber);
  }

  // Grand Tiered Chandelier hanging in the Foyer right before the Baroque Doors!
  rod(V(-78.5, 0.0, 4.5), V(-78.5, 0.0, 3.25), 0.028, goldLeaf);
  ring(V(-78.5, 0.0, 3.55), 0.85, 0.85, 0.032, goldLeaf);
  ring(V(-78.5, 0.0, 3.25), 0.52, 0.52, 0.025, goldLeaf);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const px = -78.5 + 0.85 * Math.cos(a), py = 0.85 * Math.sin(a);
    rod(V(px, py, 3.55), V(px, py, 3.74), 0.015, creamPlaster);
    ball(V(px, py, 3.80), V(0.055, 0.055, 0.085), brightAmber);
  }
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const px = -78.5 + 0.52 * Math.cos(a), py = 0.52 * Math.sin(a);
    ball(V(px, py, 3.36), V(0.048, 0.048, 0.075), brightAmber);
  }

  // Warm Vegas Bar & Foyer Lighting
  light(V(-81.8, -5.8, 2.9), 0xffbe74, 24, 13);
  light(V(-81.8, -8.8, 2.6), 0xffa64d, 22, 11);
  light(V(-78.6, -4.5, 3.2), 0xffc882, 20, 12);
  light(V(-78.5, 0.0, 3.35), 0xffd190, 26, 12);

  // ============================================================================
  // 2. BAROQUE GILDED DOUBLE DOORS AT x = -76.0, y = 0.0 (ANIMATED LEAVES!)
  // ============================================================================
  for (const side of [-1, 1]) {
    box(V(-76.0, side * 1.62, 1.85), V(0.56, 0.36, 3.70), mahogany);
    box(V(-76.0, side * 1.62, 0.24), V(0.66, 0.46, 0.48), goldLeaf);
    box(V(-76.0, side * 1.62, 3.56), V(0.68, 0.50, 0.28), goldLeaf);
    for (const dy of [-0.09, 0.0, 0.09]) {
      rod(V(-76.29, side * 1.62 + dy, 0.52), V(-76.29, side * 1.62 + dy, 3.38), 0.016, goldLeaf);
    }
    ball(V(-76.30, side * 1.38, 3.74), V(0.11, 0.22, 0.16), goldLeaf);
    ball(V(-76.30, side * 1.10, 3.92), V(0.10, 0.18, 0.14), goldLeaf);
  }
  box(V(-76.12, 0.0, 3.54), V(0.62, 3.85, 0.18), goldLeaf);
  const archGeo = new T.TorusGeometry(1.38, 0.085, 10, 48, Math.PI);
  const archMesh = mesh(archGeo, goldLeaf, V(-76.26, 0.0, 2.86));
  archMesh.rotation.set(Math.PI / 2, Math.PI / 2, 0);
  ball(V(-76.32, 0.0, 4.18), V(0.14, 0.28, 0.36), goldLeaf);
  box(V(-76.28, 0.0, 3.84), V(0.14, 2.4, 0.42), darkWood);
  panel(
    V(-76.36, 0.0, 3.84), 2.1, 0.28,
    lettering('EVENT CENTER  •  MAIN BALLROOM', '#2c1b14', '#e8cd8b', 1024, 128),
    V(-1, 0, 0)
  );

  function makeBaroqueLeaf(side) {
    const pivot = new T.Group();
    pivot.position.set(-76.0, side * 1.38, 0.02);
    scene.add(pivot);
    const w = 1.36, h = 3.44;
    const cy = -side * (w * 0.5);
    box(V(0, cy, h * 0.5), V(0.11, w, h), mahogany, pivot);
    for (const faceX of [-0.062, 0.062]) {
      box(V(faceX, cy, 2.26), V(0.025, 0.94, 1.56), goldLeaf, pivot);
      box(V(faceX * 1.12, cy, 2.26), V(0.022, 0.82, 1.44), darkWood, pivot);
      ring(V(faceX * 1.25, cy, 2.26), 0.22, 0.34, 0.022, goldLeaf, pivot).rotation.y = Math.PI / 2;
      ball(V(faceX * 1.3, cy, 2.26), V(0.03, 0.09, 0.14), goldLeaf, pivot);
      box(V(faceX, cy, 0.72), V(0.025, 0.94, 0.88), goldLeaf, pivot);
      box(V(faceX * 1.12, cy, 0.72), V(0.022, 0.82, 0.76), darkWood, pivot);
      const hy = -side * (w - 0.18);
      rod(V(faceX * 2.2, hy, 0.96), V(faceX * 2.2, hy, 1.46), 0.022, goldLeaf, pivot);
      box(V(faceX * 1.5, hy, 1.00), V(0.10, 0.06, 0.06), agedBrass, pivot);
      box(V(faceX * 1.5, hy, 1.42), V(0.10, 0.06, 0.06), agedBrass, pivot);
    }
    return pivot;
  }
  const baroqueDoorLeft = makeBaroqueLeaf(1);
  const baroqueDoorRight = makeBaroqueLeaf(-1);

  // ============================================================================
  // 3. GRAND WSOP CONVENTION CONCOURSE (x ∈ [-76, -27.7], y ∈ [-5.0, +5.0])
  // ============================================================================
  const plaster = mat(0x6e767d, 0.82);
  const base = mat(0x3a444d, 0.75);
  const wood = mat(0x5b5049, 0.70);
  const trim = mat(0x90969c, 0.50, 0.22);
  const sconce = lamp(0xeadcc0, 1.25);
  const coldStrip = lamp(0xc6dce0, 1.15);

  const floorTexture = canvasMap(512, 512, (c) => {
    c.fillStyle = '#3c434d';
    c.fillRect(0, 0, 512, 512);
    for (let x = -512; x < 1024; x += 64) {
      c.strokeStyle = '#48515c'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 512, 512); c.stroke();
      c.strokeStyle = '#424b56';
      c.beginPath(); c.moveTo(x, 512); c.lineTo(x + 512, 0); c.stroke();
    }
    c.fillStyle = '#5c5850';
    c.fillRect(0, 2, 512, 5);
  });
  floorTexture.wrapS = floorTexture.wrapT = T.RepeatWrapping;
  floorTexture.repeat.set(16, 3);
  mesh(
    new T.PlaneGeometry(49.5, 10.2),
    new T.MeshStandardMaterial({ map: floorTexture, roughness: 0.92 }),
    V(-51.5, 0, 0.017)
  );
  box(V(-51.5, 0, 4.55), V(49.5, 10.4, 0.14), mat(0x6e7173));

  for (const side of [-1, 1]) {
    box(V(-51.5, side * 5.05, 2.25), V(49.5, 0.18, 4.55), plaster);
    box(V(-51.5, side * 4.92, 0.36), V(49.5, 0.13, 0.70), base);
    box(V(-51.5, side * 4.86, 0.72), V(49.5, 0.04, 0.03), trim);
    for (let x = -73; x < -28; x += 6.5) {
      box(V(x, side * 4.76, 2.05), V(0.56, 0.44, 4.10), wood);
      box(V(x, side * 4.58, 4.10), V(1.12, 0.68, 0.16), trim);
      box(V(x + 3.25, side * 4.78, 3.68), V(5.8, 0.09, 0.05), lamp(0xc2beb0, 1.0));
      box(V(x, side * 4.49, 2.45), V(0.20, 0.09, 0.56), sconce);
      box(V(x, side * 4.53, 2.47), V(0.28, 0.08, 0.68), base);
    }
  }

  const sign = (p, w, h, label, normal) =>
    panel(p, w, h, lettering(label, '#1d2d34', '#ece4cf', 1024, 120), normal);
  for (const [x, name] of [
    [-70, 'WORLD SERIES OF POKER   •   HORSESHOE'],
    [-58, 'EVENT CENTER   ›   MAIN EVENT'],
    [-45, 'TOURNAMENT FLOOR   ›'],
  ]) {
    box(V(x, 0, 3.92), V(0.22, 4.6, 0.62), base);
    sign(V(x - 0.125, 0, 3.92), 4.35, 0.48, name, V(-1, 0, 0));
    box(V(x, 0, 4.36), V(1.3, 6.4, 0.05), sconce);
  }

  for (let x = -73.5; x < -29; x += 4.8) {
    box(V(x, 0, 4.38), V(0.34, 5.8, 0.045), coldStrip);
    for (const y of [-3.1, 3.1]) box(V(x, y, 4.28), V(1.05, 0.08, 0.09), sconce);
  }

  const bannerTex = lettering('WSOP 2027   •   MAIN EVENT   •   FINAL TABLE', '#23343b', '#e2d4b4', 1024, 240);
  for (const [x, side] of [[-70, 1], [-64, -1], [-55, 1], [-48, -1], [-39, 1]]) {
    for (const dx of [-0.55, 0.55]) {
      box(V(x + dx, side * 4.90, 1.32), V(1.04, 0.15, 2.62), mat(0x3f4a52));
      box(V(x + dx, side * 4.80, 1.12), V(0.82, 0.06, 0.036), silver);
      box(V(x + dx, side * 4.79, 1.84), V(0.26, 0.025, 0.42), mat(0x6d7981));
    }
    panel(V(x + 3.2, side * 4.84, 2.25), 3.4, 0.82, bannerTex, V(0, -side, 0));
  }

  for (let i = 0; i < 6; i++) {
    const x = -71 + i * 2.1, y = 3.15;
    rod(V(x, y, 0.02), V(x, y, 1.02), 0.034, silver);
    ball(V(x, y, 0.05), V(0.16, 0.16, 0.05), base);
    if (i < 5) box(V(x + 1.05, y, 0.92), V(2.04, 0.028, 0.075), base);
  }
  for (let i = 0; i < 5; i++) {
    const x = -65 + i * 2.1, y = -3.20;
    rod(V(x, y, 0.02), V(x, y, 1.02), 0.034, silver);
    ball(V(x, y, 0.05), V(0.16, 0.16, 0.05), base);
    if (i < 4) box(V(x + 1.05, y, 0.92), V(2.04, 0.028, 0.075), base);
  }

  box(V(-54.5, 2.20, 0.54), V(2.6, 0.92, 1.04), wood);
  sign(V(-54.5, 1.72, 0.66), 1.85, 0.25, 'CREDENTIALS  /  SECURITY', V(0, -1, 0));
  for (const sy of [-2.4, -3.5]) box(V(-54.5, sy, 1.18), V(0.55, 0.14, 2.36), iron);
  box(V(-54.5, -2.95, 2.32), V(0.55, 1.25, 0.14), iron);

  for (const y of [-4.05, 4.05]) {
    box(V(-36.5, y, 0.71), V(2.75, 1.06, 1.4), base);
    for (const dx of [-1.2, 1.2]) box(V(-36.5 + dx, y, 0.71), V(0.045, 1.1, 1.42), silver);
  }
  for (const y of [-3.5, 3.5]) box(V(-27.7, y, 2.20), V(0.36, 3.4, 4.4), base);
  box(V(-27.7, 0, 3.80), V(0.38, 4.2, 0.85), base);
  sign(V(-27.92, 0, 3.76), 3.10, 0.42, 'FINAL TABLE   /   PLAYERS ONLY', V(-1, 0, 0));

  light(V(-72.0, 0.5, 3.3), 0xffdfa8, 18, 12);
  light(V(-60.0, -1.2, 3.3), 0xd8e2e6, 20, 14);
  light(V(-46.0, 1.0, 3.3), 0xc5d6de, 18, 14);
  light(V(-31.5, -1.2, 2.55), 0xb0cad4, 11, 7);

  // Whiskey glass prop (starts with bartender -> slid onto marble bar -> picked up & drunk by Justin!)
  const glass = new T.Group();
  scene.add(glass);
  const glassMat = new T.MeshStandardMaterial({ color: 0xe8eff2, roughness: 0.12, metalness: 0.15, transparent: true, opacity: 0.58 });
  const whiskeyMat = lamp(0xe59632, 1.25);
  mesh(new T.CylinderGeometry(0.036, 0.031, 0.095, 24), glassMat, V(0, 0, 0.048), glass).rotation.x = Math.PI / 2;
  const liquid = mesh(new T.CylinderGeometry(0.031, 0.028, 0.046, 20), whiskeyMat, V(0, 0, 0.032), glass);
  liquid.rotation.x = Math.PI / 2;

  return { baroqueDoorLeft, baroqueDoorRight, glass, liquid };
}
