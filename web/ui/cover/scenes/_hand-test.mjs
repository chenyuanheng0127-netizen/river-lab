// Dev only (not in the reel): the hand on bare felt, to check joint signs, skin and reach.
// lab.html?scene=_hand-test&t=0&pose=flat|curl|reach&cam=front|side|top|back[&mirror=1]
export const meta = { id: '_hand-test', name: 'hand test', duration: 10 };

export async function create({ THREE, kit, renderer, LOOK, hand: H, loadHand }) {
  const q = new URLSearchParams(globalThis.location?.search || '');
  const pose = q.get('pose') || 'flat', cam = q.get('cam') || 'front', mirror = q.has('mirror');
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#05070a');
  scene.environment = kit.makeEnvironment(renderer, [
    { color: '#ffb46a', intensity: 6, position: [0, 3, 0], size: [1.2, 1.2] },
    { color: '#3b6ea8', intensity: 2.5, position: [4, 1.2, -1], size: [2, 2.4] },
  ]);
  scene.environmentIntensity = .35;

  const felt = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), kit.feltMaterial(renderer, { repeat: 30 }));
  felt.rotation.x = -Math.PI / 2; felt.receiveShadow = true;
  scene.add(felt);

  const key = new THREE.SpotLight('#ffb062', 7, 4, .5, .6, 2);
  key.position.set(-.35, .8, -.45); key.target.position.set(0, 0, 0);
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.camera.near = .3; key.shadow.camera.far = 2; key.shadow.bias = -.0004; key.shadow.radius = 3;
  scene.add(key, key.target);
  const rim = new THREE.DirectionalLight('#4f86c6', 1.1);
  rim.position.set(1, .5, .2);
  scene.add(rim);

  const data = await loadHand();
  const hand = new H.Hand(data, { material: H.skinMaterial(renderer), mirror });
  hand.root.add(H.makeSleeve({ jacket: kit.clothMaterial(renderer, { color: '#14161b' }), shirt: kit.clothMaterial(renderer, { color: '#b9b2a4', repeat: 60, sheen: .2 }), mirror }));
  scene.add(hand.root);

  const stackL = new kit.ChipField(3).stack('mustard', -kit.CHIP_RADIUS, 0, 5).stack('ink', kit.CHIP_RADIUS, 0, 5).build();
  scene.add(stackL);

  const camera = new THREE.PerspectiveCamera(30, 1.6, .02, 20);
  const look = { ...LOOK, focus: .5, aperture: .012, exposure: 1 };
  const views = { front: [-.32, .16, -.34], side: [-.5, .08, .04], top: [0, .62, .02], back: [.3, .2, .42] };
  const target = new THREE.Vector3(0, .04, .03);

  return {
    scene, camera, look,
    update(t) {
      camera.position.fromArray(views[cam] || views.front);
      camera.lookAt(target);
      look.focus = camera.position.distanceTo(target);
      // Wrist behind the stacks, palm pitched up toward the knuckles.
      hand.root.position.set(0, .034, .1);
      hand.root.rotation.set(.38, 0, 0);
      hand.cup = pose === 'flat' ? 0 : .6;
      if (pose === 'curl') { hand.curl(.5 + .3 * Math.sin(t * 2)); hand.set('thumb', { a: .3, b: .4, c: .25, s: .2 }); }
      if (pose === 'flat') for (const f of H.FINGERS) hand.set(f, { a: 0, b: 0, c: 0, s: 0 });
      hand.apply();
      hand.root.updateMatrixWorld(true);
      if (pose === 'reach') {
        const R = kit.CHIP_RADIUS, y = .012;
        const targets = { thumb: [-R * 2 - .006, y, .004], index: [-R * 1.5, y + .004, -R - .005], middle: [0, y, -R * .45], ring: [R * 1.5, y + .004, -R - .005], pinky: [R * 2 + .006, y, .002] };
        const misses = {};
        for (let pass = 0; pass < 12; pass++) for (const f of H.FINGERS) misses[f] = hand.reach(f, new THREE.Vector3(...targets[f]));
        hand.apply();
        globalThis.__handMiss = misses;
      }
    },
    dispose() { hand.dispose(); },
  };
}
