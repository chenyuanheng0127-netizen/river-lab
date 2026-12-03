// 散场之后 — the game has broken up. One hand is left at the rail, riffling two stacks together and apart.
// The table's long axis is x, the felt is y = 0 and the player sits on +z. The camera hangs low over the felt on the
// player's left and looks down the length of the table: the forearm leaves frame right, the left of frame stays quiet
// for the title, and the empty chairs and the first blue of morning sit far behind in the blur.
import { createRiffle, RIFFLE_WRIST } from '../riffle.mjs';
import { createContact } from '../contact.mjs';

export const meta = { id: 'after-hours', name: '散场之后', duration: 22 };

// The reel comes back to this shot every few minutes. On every second showing the camera has moved: it is up
// over the player's own hand, first person, looking down at the chips between the fingers.
let visits = 0;

const N = 7;                                        // chips in each stack

export async function create({ THREE, kit, renderer, LOOK, hand: H, loadHand, asset, yieldFrame }) {
  const { clamp, lerp, smooth, ease, drift, rng, CHIP_RADIUS: R, CHIP_THICK: TH } = kit;
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#020304');
  const env = kit.makeEnvironment(renderer, [
    { color: '#ffb46a', intensity: 16, position: [.25, 1.3, -.1], size: [.55, .55] },
    { color: '#3f72b4', intensity: 3.2, position: [4.6, .9, .4], size: [2.6, 1.8] },
    { color: '#22406a', intensity: 1.1, position: [-4, 1.6, 2.2], size: [4, 3] },
  ], { ambient: '#04060a' });
  scene.environment = env;
  scene.environmentIntensity = .42;

  // ------------------------------------------------------------------ the table
  const HALF = .65, OUT = .6, RAIL = .088, FELT = OUT - RAIL;
  const loop = (r, n = 56) => {               // a stadium outline: [x, z, nx, nz], closed
    const pts = [];
    for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + Math.PI * i / n; pts.push([HALF + Math.cos(a) * r, Math.sin(a) * r, Math.cos(a), Math.sin(a)]); }
    for (let i = 0; i <= n; i++) { const a = Math.PI / 2 + Math.PI * i / n; pts.push([-HALF + Math.cos(a) * r, Math.sin(a) * r, Math.cos(a), Math.sin(a)]); }
    pts.push(pts[0]);
    return pts;
  };
  const geometry = (pos, uv, idx) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx); g.computeVertexNormals();
    return g;
  };
  const sweep = (r, profile, tile) => {       // carries a cross-section ([offset outward, height]) round the table
    const pts = loop(r), m = profile.length, pos = [], uv = [], idx = [];
    let s = 0;
    pts.forEach((p, i) => {
      if (i) s += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]);
      profile.forEach(([o, y], j) => { pos.push(p[0] + p[2] * o, y, p[1] + p[3] * o); uv.push(s / tile[0], j / (m - 1) * tile[1]); });
    });
    for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < m - 1; j++) { const a = i * m + j, b = a + m; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    return geometry(pos, uv, idx);
  };

  {
    const pts = loop(FELT + .006), pos = [0, 0, 0], uv = [.5, .5], idx = [];
    pts.forEach(([x, z]) => { pos.push(x, 0, z); uv.push(x / 2.6 + .5, z / 2.6 + .5); });
    for (let i = 1; i < pts.length; i++) idx.push(0, i + 1, i);
    const felt = new THREE.Mesh(geometry(pos, uv, idx), kit.feltMaterial(renderer, { color: '#0d4631', repeat: 27 }));
    felt.receiveShadow = true;
    scene.add(felt);
  }
  {
    const profile = [], height = .033;
    for (let j = 0; j <= 20; j++) { const b = Math.PI * j / 20; profile.push([-Math.cos(b) * RAIL / 2, height * Math.pow(Math.sin(b), .58)]); }
    profile.push([RAIL / 2 + .003, -.035], [RAIL / 2 - .008, -.16]);
    const rail = new THREE.Mesh(sweep(OUT - RAIL / 2, profile, [.085, 1.5]), kit.leatherMaterial(renderer, { color: '#1c0f0a', repeat: [1, 1], gloss: .62 }));
    rail.castShadow = rail.receiveShadow = true;
    scene.add(rail);
    // The betting line, screen-printed and a little worn.
    const line = new THREE.Mesh(sweep(FELT - .1, [[-.0017, .0005], [.0017, .0005]], [1, 1]),
      new THREE.MeshStandardMaterial({ color: '#d8cba8', roughness: .95, transparent: true, opacity: .42, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
    line.receiveShadow = true;
    scene.add(line);
  }

  // Empty chairs pulled back from the rail (instanced into 1 draw call).
  {
    const w = .25, h = .3, r = .09, shape = new THREE.Shape();
    shape.moveTo(-w + r, -h); shape.lineTo(w - r, -h); shape.absarc(w - r, -h + r, r, -Math.PI / 2, 0);
    shape.lineTo(w, h - r); shape.absarc(w - r, h - r, r, 0, Math.PI / 2);
    shape.lineTo(-w + r, h); shape.absarc(-w + r, h - r, r, Math.PI / 2, Math.PI);
    shape.lineTo(-w, -h + r); shape.absarc(-w + r, -h + r, r, Math.PI, Math.PI * 1.5);
    const back = new THREE.ExtrudeGeometry(shape, { depth: .05, bevelEnabled: true, bevelSize: .022, bevelThickness: .022, bevelSegments: 4, curveSegments: 8 });
    back.translate(0, 0, -.025);
    const leather = kit.leatherMaterial(renderer, { color: '#24100c', repeat: [5, 5], gloss: .7 });
    const rand = rng(41);
    const list = [[1.52, -.2, .0], [1.25, .95, .1], [.62, -.93, .06], [-.1, -.96, .16], [1.05, -.82, .02], [.5, .98, .14], [1.1, .86, .05]];
    const chairs = new THREE.InstancedMesh(back, leather, list.length);
    const dummy = new THREE.Object3D();
    list.forEach(([x, z, pull], i) => {
      const cx = clamp(x, -HALF, HALF), away = Math.atan2(x - cx, z);
      dummy.position.set(x + Math.sin(away) * pull, .1 + rand() * .03, z + Math.cos(away) * pull);
      dummy.rotation.set(-.1, away + (rand() - .5) * .5, 0, 'YXZ');
      dummy.updateMatrix();
      chairs.setMatrixAt(i, dummy.matrix);
    });
    chairs.instanceMatrix.needsUpdate = true;
    chairs.computeBoundingSphere?.();
    chairs.castShadow = true;
    scene.add(chairs);
  }

  // The far wall, and the first blue of morning through the blinds.
  {
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(10, 4), new THREE.MeshStandardMaterial({ color: '#0a0c10', roughness: .9 }));
    wall.position.set(4.62, .9, 0); wall.rotation.y = -Math.PI / 2;
    scene.add(wall);
    const blinds = kit.canvasTexture(512, 256, (g, w, h) => {
      g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
      const sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#213f72'); sky.addColorStop(.7, '#5f8ccc'); sky.addColorStop(1, '#9db9e0');
      g.fillStyle = sky;
      const rand = rng(5);
      for (let y = 3; y < h; y += 13) g.fillRect(0, y + (rand() - .5) * 1.6, w, 3.4 + rand() * 2.2);
      g.fillStyle = '#000';
      for (const x of [0, .34, .67, 1]) g.fillRect(x * w - 6, 0, 12, h);
      g.fillRect(w * .34, h * .52, w * .33, 60);      // one blind left half-drawn
    }, { srgb: true });
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 1.7), new THREE.MeshBasicMaterial({ map: blinds, color: new THREE.Color(2.3, 2.3, 2.3) }));
    glass.position.set(4.6, .93, .55); glass.rotation.y = -Math.PI / 2;
    scene.add(glass);
  }

  // ------------------------------------------------------------------ what the night left on the felt
  const S = V(-.40, 0, .27);                   // where the chips are shuffled
  const field = new kit.ChipField(23);
  const rand = rng(77);
  // His own winnings, close enough to blur in the corner of the frame.
  field.stack('oxblood', S.x - .135, S.z + .085, 9).stack('forest', S.x - .178, S.z + .066, 13, { lean: [.0002, .0001] }).stack('ivory', S.x - .16, S.z + .112, 6);
  // Stacks nobody came back for.
  for (const [name, x, z, n] of [
    ['prussian', .34, .31, 11], ['mustard', .385, .325, 7], ['oxblood', .36, .355, 4],
    ['forest', .78, -.3, 15], ['ivory', .825, -.31, 9], ['mustard', .8, -.345, 3],
    ['oxblood', 1.02, .12, 12], ['prussian', 1.06, .15, 12], ['forest', 1.05, .1, 5],
    ['ivory', .2, -.36, 8], ['mustard', .16, -.38, 14], ['prussian', -.3, -.37, 6],
  ]) field.stack(name, x, z, n, { mess: .0012, lean: [(rand() - .5) * .0006, (rand() - .5) * .0006] });
  // The last pot, never pushed.
  for (let i = 0; i < 34; i++) {
    const a = rand() * Math.PI * 2, d = Math.sqrt(rand()) * .13;
    const name = ['mustard', 'oxblood', 'forest', 'ivory', 'prussian'][Math.floor(rand() * 5)];
    const propped = rand() < .22;
    field.loose(name, .36 + Math.cos(a) * d * 1.3, -.02 + Math.sin(a) * d, { tilt: propped ? .12 + rand() * .1 : 0, y: propped ? TH * .5 : 0 });
  }
  field.stack('mustard', .33, -.05, 4, { mess: .004 }).stack('oxblood', .41, .0, 3, { mess: .005 });
  scene.add(field.build());
  const aoField = new kit.ContactShadowField();
  for (const b of field.blobs) aoField.add(b.x, .0006, b.z, b.r * 1.5, .55);

  const [kh, js, nine, four, cardBack] = await Promise.all(['Kh', 'Js', '9h', '4h', 'back'].map(n => kit.loadTexture(asset(`cover/card_${n}.jpg`))));
  await yieldFrame?.();
  const card = (face, x, z, yaw, faceDown = false, y = 0) => { const c = kit.cardMesh(face, cardBack, { faceDown, castShadow: false }); c.position.set(x, y, z); c.rotation.y = yaw; scene.add(c); return c; };
  card(kh, S.x + .148, S.z - .098, .5); card(js, S.x + .176, S.z - .064, .16, false, .0004);
  card(nine, .08, .0, 1.5); card(four, .1, .072, 1.66);
  // Six face-down cards batched into one InstancedMesh.
  {
    const backs = [[.07, -.075, 1.42, 0], [.09, .15, 1.9, 0], [.93, -.19, .4, 0], [.95, -.2, 1.0, .0005], [-.22, -.3, 2.4, 0], [-.19, -.31, 2.0, .0005]];
    const m = new THREE.InstancedMesh(kit.cardGeometry(), kit.cardMaterial(cardBack), backs.length);
    const o = new THREE.Object3D();
    backs.forEach(([x, z, yaw, y], i) => { o.position.set(x, y + 0.00032, z); o.rotation.set(0, yaw, 0); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
    m.instanceMatrix.needsUpdate = true; m.computeBoundingSphere?.(); m.receiveShadow = true;
    scene.add(m);
  }

  {
    const top = kit.canvasTexture(256, 256, (g, s) => {
      g.fillStyle = '#efe7d6'; g.fillRect(0, 0, s, s);
      g.strokeStyle = '#1c1a17'; g.lineWidth = 5; g.beginPath(); g.arc(s / 2, s / 2, s * .4, 0, Math.PI * 2); g.stroke();
      g.fillStyle = '#1c1a17'; g.font = '700 44px "Avenir Next", "Helvetica Neue", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText('DEALER', s / 2, s / 2 + 2);
    });
    const acrylic = { roughness: .22, metalness: 0, clearcoat: .7, clearcoatRoughness: .2 };
    const button = new THREE.Mesh(new THREE.CylinderGeometry(.0265, .0265, .0068, 40), [
      new THREE.MeshPhysicalMaterial({ color: '#e9e1d0', ...acrylic }), new THREE.MeshPhysicalMaterial({ map: top, ...acrylic }), new THREE.MeshPhysicalMaterial({ color: '#e9e1d0', ...acrylic })]);
    button.position.set(S.x + .11, .0034, S.z - .205); button.rotation.y = 1.9;
    button.castShadow = button.receiveShadow = true;
    scene.add(button);
    aoField.add(button.position.x, .0006, button.position.z, .045, .5);
  }

  // A glass somebody did not finish, and a cigarette nobody put out.
  const smoke = kit.smokePlume({ height: .36, width: .05, color: '#ffc88f', strength: .17, seed: 2.3 });
  {
    const tumbler = new THREE.Group();
    const wall = new THREE.Mesh(kit.lathe([[0, 0], [.036, 0], [.0395, .004], [.0415, .092], [.0392, .092], [.0372, .017], [0, .015]], 36), kit.glassMaterial({ opacity: .2 }));
    wall.renderOrder = 4;
    const whisky = new THREE.Mesh(new THREE.CylinderGeometry(.0376, .0371, .028, 32), new THREE.MeshPhysicalMaterial({ color: '#8a3c0a', roughness: .06, transparent: true, opacity: .9, emissive: '#c8651a', emissiveIntensity: .5 }));
    whisky.position.y = .031; whisky.renderOrder = 2;
    tumbler.add(whisky, wall);
    for (const [x, y, z, r] of [[.008, .04, .004, .5], [-.012, .047, -.008, 1.3]]) {
      const ice = new THREE.Mesh(new THREE.BoxGeometry(.022, .02, .022), kit.glassMaterial({ tint: '#e8f2f4', opacity: .34 }));
      ice.position.set(x, y, z); ice.rotation.set(r, r * 1.7, r * .6); ice.renderOrder = 3; tumbler.add(ice);
    }
    tumbler.position.set(.56, 0, .2);
    scene.add(tumbler);
    aoField.add(.56, .0006, .2, .07, .6);

    const ashtray = new THREE.Group();
    const dish = new THREE.Mesh(kit.lathe([[0, .005], [.044, .005], [.05, 0], [.057, .004], [.059, .025], [.051, .027], [.046, .011], [0, .009]], 36),
      new THREE.MeshPhysicalMaterial({ color: '#241107', roughness: .1, metalness: 0, clearcoat: 1, clearcoatRoughness: .08, envMapIntensity: 1.6 }));
    dish.castShadow = true;
    const paper = new THREE.Mesh(new THREE.CylinderGeometry(.0039, .0039, .062, 14), new THREE.MeshStandardMaterial({ color: '#e6ddcc', roughness: .8 }));
    const filter = new THREE.Mesh(new THREE.CylinderGeometry(.004, .004, .024, 14), new THREE.MeshStandardMaterial({ color: '#b5803c', roughness: .7 }));
    const ember = new THREE.Mesh(new THREE.SphereGeometry(.0037, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(9, 2.2, .35) }));
    const ash = new THREE.Mesh(new THREE.CylinderGeometry(.0036, .0038, .012, 10), new THREE.MeshStandardMaterial({ color: '#8f8a84', roughness: 1 }));
    const cigarette = new THREE.Group();
    paper.position.y = .0; filter.position.y = -.043; ash.position.y = .037; ember.position.y = .031;
    cigarette.add(paper, filter, ash, ember);
    cigarette.rotation.set(0, 0, Math.PI / 2 - .17); cigarette.rotation.y = .8; cigarette.rotation.order = 'YZX';
    cigarette.position.set(.012, .03, .016);
    ashtray.add(dish, cigarette);
    ashtray.position.set(.6, 0, -.1);
    scene.add(ashtray);
    aoField.add(.6, .0006, -.1, .085, .6);
    scene.add(aoField.build());
    scene.updateMatrixWorld(true);
    smoke.position.copy(ember.getWorldPosition(V(0, 0, 0)));
    scene.add(smoke);
  }

  // ------------------------------------------------------------------ light
  const lamp = V(.2, .96, -.1);
  const key = new THREE.SpotLight('#ffd3a4', 15, 4, .36, .85, 2);
  key.position.copy(lamp); key.target.position.set(S.x + .04, 0, S.z - .03);
  key.castShadow = false;
  const wash = new THREE.SpotLight('#ffbd78', 8.5, 6, 1.02, .7, 2);
  wash.position.copy(lamp); wash.target.position.set(.25, 0, -.02);
  // wash bakes all static room shadows once on frame 0; moving hand/chips are grounded cleanly by `pool`.
  wash.castShadow = true; wash.shadow.mapSize.set(1024, 1024); wash.shadow.camera.near = .4; wash.shadow.camera.far = 3; wash.shadow.bias = -.0006; wash.shadow.radius = 2.6;
  wash.shadow.autoUpdate = false; wash.shadow.needsUpdate = true;
  const fill = new THREE.DirectionalLight('#6f9bdc', 1.0);
  fill.position.set(-1.0, .7, -.9);
  const dawn = new THREE.DirectionalLight('#5d8fd6', 1.0);
  dawn.position.set(3.2, .5, 1.5);
  scene.add(key, key.target, wash, wash.target, fill, dawn, new THREE.HemisphereLight('#1b2c48', '#0b0705', .35));
  const cone = kit.lightCone({ top: .07, bottom: .95, height: .97, color: '#ffb866', strength: .05 });
  cone.position.copy(lamp);
  scene.add(cone);

  const camera = new THREE.PerspectiveCamera(32, 1.6, .03, 30);
  const look = { ...LOOK, aperture: .014, maxBlur: .022, exposure: 1.02, bloom: .2, halation: .34, vignette: .56, contrast: .3, saturation: .94 };

  const far = [];
  for (const [y, z, colour, power, size] of [
    [.52, -2.7, '#ffae5c', 5, .02], [.5, -2.25, '#ff9d48', 3.2, .015], [.74, -3.3, '#ffbf78', 4, .02],
    [.36, -1.75, '#ff8a3a', 1.6, .01], [.62, -1.35, '#ffd9a0', 1.2, .008], [.44, 2.9, '#ff9a4a', 3.4, .018], [.3, 3.4, '#6fa0e8', 2.2, .012],
  ]) far.push({ position: [4.5, y, z], color: colour, power, size });
  const practicals = kit.bokehPoints(far, look);
  const dust = [];
  { const r = rng(9); for (let i = 0; i < 90; i++) dust.push({ position: [S.x - .3 + r() * 1.3, .02 + r() * .5, S.z - .55 + r() * .7], color: '#ffc98a', power: .16 + r() * .3, size: .00035 }); }
  const motes = kit.bokehPoints(dust, look, { drift: .02, softness: .3 });
  scene.add(practicals, motes);

  // ------------------------------------------------------------------ the hand and its two stacks of chips
  // `bench` is the shuffle's own frame: x runs through the two stacks, +z comes back toward the wrist.
  const bench = new THREE.Group();
  bench.position.copy(S); bench.rotation.y = .44;
  scene.add(bench);
  const data = await loadHand();
  const hand = new H.Hand(data, { material: H.skinMaterial(renderer) });
  hand.mesh.castShadow = false;
  const sleeve = H.makeSleeve({
    jacket: kit.clothMaterial(renderer, { color: '#101319', repeat: 26 }),
    shirt: kit.clothMaterial(renderer, { color: '#8e887c', repeat: 60, sheen: .2 }), length: .52,
  });
  sleeve.traverse(o => { if (o.isMesh) o.castShadow = false; });
  hand.root.add(sleeve);
  bench.add(hand.root);
  // Two instanced meshes for the 14 hero chips (grounded cleanly by moving contact shadow `pool`, zero shadow-map cost).
  const heroGeo = kit.chipGeometry(true);
  const heroMustard = new THREE.InstancedMesh(heroGeo, kit.chipMaterials('mustard'), N);
  const heroPrussian = new THREE.InstancedMesh(heroGeo, kit.chipMaterials('prussian'), N);
  for (const hm of [heroMustard, heroPrussian]) { hm.castShadow = false; hm.receiveShadow = true; hm.frustumCulled = false; bench.add(hm); }
  const _cm = new THREE.Matrix4(), _cp = V(0, 0, 0), _cs = V(1, 1, 1), _cq = new THREE.Quaternion();
  const pool = kit.contactShadow(.105, .64); pool.position.set(0, .0006, .016); bench.add(pool);
  // Soft elongated contact shadow under the grounded wrist & forearm lying flat on the green felt.
  const armPool = kit.contactShadow(.125, .62);
  armPool.scale.set(.58, 1, 1.85); armPool.position.set(.024, .0006, .20); armPool.rotation.y = .08;
  bench.add(armPool);
  // Stationary forearm/elbow anchor resting flat on the felt & padded rail (sleeve underside stays flush on the table!).
  const elbowAnchor = V(.032, .036, .50);
  const sleeveBasis = new THREE.Matrix4(), counterQ = new THREE.Quaternion(), sleeveQ = new THREE.Quaternion();
  hand.root.rotation.order = 'YXZ';

  // The motion itself (chips, fingertip targets, wrist track) is pure maths in ../riffle.mjs; here it is only put on screen.
  const riffle = createRiffle({ R, TH, N });
  const contact = createContact({ R, TH });
  const rs = riffle.blank();
  const qz = new THREE.Quaternion(), qy = new THREE.Quaternion(), AX_Y = V(0, 1, 0), AX_Z = V(0, 0, 1);
  const world = V(0, 0, 0), aim = V(0, 0, 0), viewDir = V(0, 0, 0);
  let solved = false;
  // Lab only: ?orbit=azimuth°,elevation°,distance looks at the chips from anywhere (0° = thumb side, 90° = across the table).
  const orbit = new URLSearchParams(globalThis.location?.search || '').get('orbit')?.split(',').map(Number);
  const q = new URLSearchParams(globalThis.location?.search || '');
  const altView = q.get('view') === 'alt' || (q.get('view') !== 'main' && (++visits % 2 === 0));
  const miss = {};
  // The camera only ever turns about the wrist (where it rests): the wrist keeps its place in frame and the table,
  // the chips and the room swing round it.
  const AZ0 = 34 * Math.PI / 180, EL0 = 20 * Math.PI / 180, D0 = .41;
  const pivot = V(0, 0, 0), turnQ = new THREE.Quaternion(), camRight = V(0, 0, 0);
  const turn = (axis, angle) => {
    turnQ.setFromAxisAngle(axis, angle);
    camera.position.sub(pivot).applyQuaternion(turnQ).add(pivot);
    camera.quaternion.premultiply(turnQ);
  };

  function shuffle(t) {
    riffle.sample(t, rs);
    for (let k = 0; k < 2 * N; k++) {
      const id = rs.id[k];
      _cp.set(rs.x[k] + rs.jx[k], rs.y[k], rs.jz[k]);
      _cq.copy(qz.setFromAxisAngle(AX_Z, rs.a[k])).multiply(qy.setFromAxisAngle(AX_Y, rs.spin[k]));
      _cm.compose(_cp, _cq, _cs);
      if (id < N) heroMustard.setMatrixAt(id, _cm);
      else heroPrussian.setMatrixAt(id - N, _cm);
    }
    heroMustard.instanceMatrix.needsUpdate = true;
    heroPrussian.instanceMatrix.needsUpdate = true;

    // The wrist rides the work; a slow drift on top keeps the knuckles alive while the fingertips stay on the chips.
    const p = rs.root.p, r = rs.root.r;
    hand.root.position.set(p[0] + drift(t, 1) * .0005, p[1] + drift(t, 2) * .0004, p[2] + drift(t, 8) * .0004);
    hand.root.rotation.set(r[0] + drift(t * .8, 9) * .006, r[1] + drift(t * .8, 10) * .005, r[2] + drift(t * .8, 11) * .006);
    // Pin forearm sleeve to stationary table-grounded elbowAnchor so the forearm lies steadily on the table.
    sleeveBasis.lookAt(elbowAnchor, hand.root.position, AX_Y);
    sleeve.quaternion.copy(counterQ.copy(hand.root.quaternion).invert()).multiply(sleeveQ.setFromRotationMatrix(sleeveBasis));
    hand.cup = .40 + .08 * rs.tented;
    hand.apply();
    bench.updateMatrixWorld(true);
    // Every target is within easy reach by construction, so each finger just follows the solution it is already on;
    // then any finger that would go into a chip is eased out until it only touches.
    Object.assign(miss, contact.settle(hand, rs, { toWorld: bench.matrixWorld, iterations: solved ? 8 : 30, restart: !solved }));
    solved = true;
    pool.position.x = rs.poolX;
    armPool.position.x = .0272 + .8 * p[0];                 // the forearm's shadow swings with the wrist, about the elbow
  }

  return {
    scene, camera, look,
    update(t, dt, view) {
      shuffle(t);
      // Framing: low over the felt on the player's left. The chips sit right of centre and low: the room gets the top
      // of the frame and the title gets the left.
      camera.position.set(-Math.cos(AZ0) * Math.cos(EL0) * D0, Math.sin(EL0) * D0 + .02, -Math.sin(AZ0) * Math.cos(EL0) * D0).applyMatrix4(bench.matrixWorld);
      aim.set(.04 * Math.sin(AZ0), .058, -.04 * Math.cos(AZ0)).applyMatrix4(bench.matrixWorld);
      camera.lookAt(aim);
      // Movement: a slow arc round the wrist and down a little, on a head that is not quite still, plus the pointer.
      const p = clamp(t / meta.duration), glide = p * p * (3 - 2 * p) * .55 + p * .45;
      const px = orbit ? 0 : view.pointer?.x || 0, py = orbit ? 0 : view.pointer?.y || 0;
      pivot.fromArray(RIFFLE_WRIST.rest.p).applyMatrix4(bench.matrixWorld);
      turn(AX_Y, -(glide * 9 * Math.PI / 180 + drift(t * .7, 3) * .008 + px * .11));
      turn(camRight.setFromMatrixColumn(camera.matrix.compose(camera.position, camera.quaternion, camera.scale), 0).normalize(),
        glide * 4 * Math.PI / 180 + drift(t * .7, 4) * .006 - py * .065);
      camera.rotateZ(drift(t * .5, 6) * .004 - px * .015);
      // Second showing: up over the hand (first person). The room falls away and the chips are seen from above as
      // the player sees them; only a breath of drift keeps it alive.
      if (altView && !orbit) {
        camera.position.set(-.014 + drift(t * .5, 12) * .0022, .445, .235 + drift(t * .45, 13) * .0016).applyMatrix4(bench.matrixWorld);
        aim.set(.004, .008, -.026).applyMatrix4(bench.matrixWorld);
        camera.lookAt(aim);
        camera.rotateZ(-.03 + drift(t * .4, 14) * .004);
      }
      if (orbit) {
        const [az, el, dist = .5] = orbit, a = az * Math.PI / 180, e = el * Math.PI / 180;
        if (orbit[3]) { look.aperture = 0; look.exposure = orbit[3]; }
        hand.mesh.material.userData.nailDebug.value = orbit[4] || 0;
        camera.position.set(-Math.cos(a) * Math.cos(e) * dist, Math.sin(e) * dist + .02, -Math.sin(a) * Math.cos(e) * dist).applyMatrix4(bench.matrixWorld);
        camera.lookAt(aim.set(0, .02, 0).applyMatrix4(bench.matrixWorld));
        globalThis.__handMiss = Object.fromEntries(Object.entries(miss).map(([k, v]) => [k, Math.round(v * 1e4) / 10]));
        globalThis.__handDebug = { pose: hand.pose, tips: Object.fromEntries(H.FINGERS.map(f => [f, bench.worldToLocal(hand.tip(f)).toArray().map(v => Math.round(v * 1e4) / 10)])), want: Object.fromEntries(H.FINGERS.map(f => [f, rs.tip[f].map(v => Math.round(v * 1e4) / 10)])),
          u: rs.u, root: [...rs.root.p, ...rs.root.r], chips: Array.from(rs.id, (id, k) => [rs.x[k] * 1e3, rs.y[k] * 1e3, rs.a[k], id]) };
      }
      camera.getWorldDirection(viewDir);
      look.focus = world.copy(S).setY(.012).sub(camera.position).dot(viewDir) + drift(t * .4, 7) * .006;
      smoke.userData.tick(t);
      practicals.userData.tick(t, view.height);
      motes.userData.tick(t, view.height);
    },
    dispose() { hand.dispose(); env.dispose(); key.shadow.dispose(); wash.shadow.dispose(); },
  };
}
