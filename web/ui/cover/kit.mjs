// The cover's prop room: everything the live title scenes share.
// Units are metres. Colour work is linear; post.mjs does the grade.
// Scenes import only from here, hand.mjs and post.mjs, so the look stays in one place.
import * as THREE from '../../vendor/three/three.module.min.js';

export { THREE };

export const MM = 0.001;
export const HOUSE = {
  amber: new THREE.Color('#E88B28'),
  amberHi: new THREE.Color('#F4A940'),
  prussian: new THREE.Color('#0D1B2A'),
  teal: new THREE.Color('#1B3A4B'),
  cream: new THREE.Color('#ede4d2'),
  brass: new THREE.Color('#c8ab6e'),
};

// ------------------------------------------------------------------ small maths
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const ease = t => { const x = clamp(t); return x * x * x * (x * (x * 6 - 15) + 10); };
export const easeOut = t => 1 - Math.pow(1 - clamp(t), 3);
export function rng(seed = 1) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** Smooth, never-repeating wander in [-1, 1]; for cameras and hands that should not look keyframed. */
export function drift(t, seed = 0) {
  return (Math.sin(t * 0.61 + seed * 1.7) + Math.sin(t * 0.23 + seed * 4.1) * 0.8 + Math.sin(t * 1.13 + seed * 2.9) * 0.35) / 2.15;
}
/** Let the browser paint between heavy build steps. */
export const breathe = () => new Promise(resolve => (typeof requestAnimationFrame === 'function' ? requestAnimationFrame(() => resolve()) : setTimeout(resolve, 0)));

// ------------------------------------------------------------------ camera mouse parallax
const _pRight = new THREE.Vector3(), _pUp = new THREE.Vector3(), _pFwd = new THREE.Vector3();
const _pAim = new THREE.Vector3(), _pTmp = new THREE.Vector3();

/**
 * Applies smooth mouse-driven 3D camera rotation / orbital parallax after a scene's base camera pose.
 * pointer: { x, y } in [-1, 1] (+x = right, +y = up).
 * - If `pivot` (world-space Vector3) is given: camera shifts slightly along local right/up while pivoting around
 *   the subject plus a subtle look-turn so foreground and background slide with true 3D depth.
 * - Without `pivot` (first-person seated head): subtle head lean + yaw/pitch turn.
 */
export function applyLookParallax(camera, pointer, {
  pivot = null, yaw = 0.08, pitch = 0.05, shiftX = 0.035, shiftY = 0.018, roll = 0.012, minY = -Infinity,
} = {}) {
  if (!pointer) return;
  const px = pointer.x || 0, py = pointer.y || 0;
  if (Math.abs(px) < 1e-5 && Math.abs(py) < 1e-5) return;

  camera.updateMatrix();
  _pRight.setFromMatrixColumn(camera.matrix, 0).normalize();
  _pUp.setFromMatrixColumn(camera.matrix, 1).normalize();
  _pFwd.setFromMatrixColumn(camera.matrix, 2).negate().normalize();

  if (pivot) {
    // True 3D orbit/arc around the hero subject + gentle head turn so the scene breathes deeply.
    const dist = Math.max(0.08, camera.position.distanceTo(pivot));
    camera.position.addScaledVector(_pRight, px * shiftX);
    camera.position.addScaledVector(_pUp, py * shiftY);
    if (camera.position.y < minY) camera.position.y = minY;
    // Shift look-at gently in the mouse direction so user feels both orbital parallax and gaze turn.
    const gazeDist = Math.min(dist, 0.8);
    _pAim.copy(pivot)
      .addScaledVector(_pRight, px * yaw * gazeDist * 0.55)
      .addScaledVector(_pUp, py * pitch * gazeDist * 0.55);
    camera.lookAt(_pAim);
    if (roll) camera.rotateZ(-px * roll);
  } else {
    // Seated first-person head lean + smooth yaw/pitch look-around.
    camera.position.addScaledVector(_pRight, px * shiftX);
    camera.position.addScaledVector(_pUp, py * shiftY);
    if (camera.position.y < minY) camera.position.y = minY;
    camera.rotateY(-px * yaw);
    camera.rotateX(py * pitch);
    if (roll) camera.rotateZ(-px * roll);
  }
}

// ------------------------------------------------------------------ GLSL noise (tileable)
export const NOISE_GLSL = /* glsl */`
float hash12(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
vec2 hash22(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.xx + p3.yz) * p3.zy); }
float vnoise(vec2 p, float period) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  float a = hash12(mod(i, period)), b = hash12(mod(i + vec2(1., 0.), period));
  float c = hash12(mod(i + vec2(0., 1.), period)), d = hash12(mod(i + vec2(1., 1.), period));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}
float fbm(vec2 uv, float period) {
  float s = 0., a = .5;
  for (int i = 0; i < 5; i++) { s += a * vnoise(uv * period, period); period *= 2.; a *= .5; }
  return s / .96875;
}
float voronoi(vec2 uv, float period) {
  vec2 p = uv * period, i = floor(p), f = fract(p); float d = 8.;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 g = vec2(float(x), float(y)); vec2 o = hash22(mod(i + g, period));
    d = min(d, length(g + o - f));
  }
  return d;
}
`;

// ------------------------------------------------------------------ GPU baking & shared cache
const tri = new THREE.BufferGeometry();
tri.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
tri.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
export const FULLSCREEN_TRIANGLE = tri;
export const FULLSCREEN_VERT = /* glsl */`varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`;
const bakeCam = new THREE.Camera();

const sharedBakes = new WeakMap(); // renderer → Map<key, { rt, texture }>

/**
 * Renders a procedural texture on the GPU. `body` is GLSL that defines either
 *   vec4 bake(vec2 uv)                    — any data, or
 *   float height(vec2 uv)                 — with `normal: strength`, baked to a tangent-space normal map (height in alpha).
 * uv tiles over [0, 1). Returns a mip-mapped repeating texture.
 */
export function bake(renderer, { size = 512, width = size, height = size, body, normal = 0, srgb = false, uniforms = {}, anisotropy = 8 }) {
  const rt = new THREE.WebGLRenderTarget(width, height, {
    type: THREE.UnsignedByteType, format: THREE.RGBAFormat, depthBuffer: false,
    generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter,
    wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping,
    colorSpace: srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace,
  });
  rt.texture.anisotropy = anisotropy;
  const main = normal
    ? `void main() {
        vec2 e = vec2(1. / ${width.toFixed(1)}, 1. / ${height.toFixed(1)});
        float hx = height(vUv + vec2(e.x, 0.)) - height(vUv - vec2(e.x, 0.));
        float hy = height(vUv + vec2(0., e.y)) - height(vUv - vec2(0., e.y));
        vec3 n = normalize(vec3(-hx / (2. * e.x) * ${normal.toFixed(5)}, -hy / (2. * e.y) * ${normal.toFixed(5)}, 1.));
        gl_FragColor = vec4(n * .5 + .5, height(vUv));
      }`
    : 'void main() { gl_FragColor = bake(vUv); }';
  const material = new THREE.ShaderMaterial({
    uniforms, vertexShader: FULLSCREEN_VERT,
    fragmentShader: `precision highp float; varying vec2 vUv;\n${NOISE_GLSL}\n${body}\n${main}`,
    depthTest: false, depthWrite: false,
  });
  const quad = new THREE.Mesh(FULLSCREEN_TRIANGLE, material);
  quad.frustumCulled = false;
  const previous = renderer.getRenderTarget();
  renderer.setRenderTarget(rt);
  renderer.render(quad, bakeCam);
  renderer.setRenderTarget(previous);
  material.dispose();
  rt.texture.userData.dispose = () => rt.dispose();
  return rt.texture;
}

/** Bakes once per renderer and reuses the GPU texture across all materials & scenes. */
export function bakeShared(renderer, key, opts) {
  let map = sharedBakes.get(renderer);
  if (!map) { map = new Map(); sharedBakes.set(renderer, map); }
  if (!map.has(key)) {
    const texture = bake(renderer, opts);
    texture.userData.shared = true;
    map.set(key, texture);
  }
  return map.get(key);
}

/** Disposes all cached procedural textures belonging to `renderer` (called by director.dispose()). */
export function disposeShared(renderer) {
  const map = sharedBakes.get(renderer);
  if (!map) return;
  for (const tex of map.values()) { tex.userData?.dispose?.(); tex.dispose(); }
  map.clear();
  sharedBakes.delete(renderer);
}

export function canvasTexture(width, height, draw, { srgb = true, repeat = false, anisotropy = 8 } = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = width; canvas.height = height;
  draw(canvas.getContext('2d'), width, height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  texture.anisotropy = anisotropy;
  if (repeat) texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

/** Fast tiled Canvas2D speckle/fiber stamp (50× faster than tens of thousands of individual fillRect calls). */
export function stampGrain(g, w, h, { seed = 1, count = 420, light = 'rgba(255,248,225,.075)', dark = 'rgba(38,30,24,.07)', minW = 1, maxW = 2, minH = 1, maxH = 2, tile = 128 } = {}) {
  const c = document.createElement('canvas');
  c.width = tile; c.height = tile;
  const cg = c.getContext('2d');
  const r = rng(seed);
  for (let i = 0; i < count; i++) {
    cg.fillStyle = r() < .5 ? light : dark;
    cg.fillRect(r() * tile, r() * tile, minW + r() * (maxW - minW), minH + r() * (maxH - minH));
  }
  const pat = g.createPattern(c, 'repeat');
  if (pat) { g.fillStyle = pat; g.fillRect(0, 0, w, h); }
}

const textureLoader = new THREE.TextureLoader();
const loadedTextures = new Map(); // url → Promise<Texture>
export function loadTexture(url, { srgb = true, anisotropy = 8 } = {}) {
  const key = `${url}|${srgb ? 1 : 0}`;
  if (!loadedTextures.has(key)) {
    loadedTextures.set(key, new Promise((resolve, reject) => textureLoader.load(url, texture => {
      texture.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
      texture.anisotropy = anisotropy;
      texture.userData.shared = true;
      resolve(texture);
    }, undefined, err => { loadedTextures.delete(key); reject(err); })));
  }
  return loadedTextures.get(key);
}

// ------------------------------------------------------------------ surfaces (shared GPU textures + vertex UV repeat)
function withRepeat(material, { mapRepeat = null, normRepeat = null } = {}) {
  const mr = mapRepeat ? new THREE.Vector2(...(Array.isArray(mapRepeat) ? mapRepeat : [mapRepeat, mapRepeat])) : new THREE.Vector2(1, 1);
  const nr = normRepeat ? new THREE.Vector2(...(Array.isArray(normRepeat) ? normRepeat : [normRepeat, normRepeat])) : new THREE.Vector2(1, 1);
  material.userData.kitMapRepeat = { value: mr };
  material.userData.kitNormRepeat = { value: nr };
  material.onBeforeCompile = function (shader) {
    shader.uniforms.uKitMapRepeat = this.userData.kitMapRepeat;
    shader.uniforms.uKitNormRepeat = this.userData.kitNormRepeat;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nuniform vec2 uKitMapRepeat;\nuniform vec2 uKitNormRepeat;')
      .replace('#include <uv_vertex>', `#include <uv_vertex>
        #ifdef USE_MAP
          vMapUv *= uKitMapRepeat;
        #endif
        #ifdef USE_NORMALMAP
          vNormalMapUv *= uKitNormRepeat;
        #endif`);
  };
  material.customProgramCacheKey = () => 'kit-tiled-uv';
  return material;
}

/** Speed cloth: short directional nap, a little pilling, worn where hands have been. */
export function feltMaterial(renderer, { color = '#0e4a33', repeat = 26 } = {}) {
  const normalMap = bakeShared(renderer, 'felt-normal', {
    size: 512, normal: 0.012,
    body: `float height(vec2 uv) {
      float weave = sin(uv.x * 6.2832 * 96.) * sin(uv.y * 6.2832 * 96.) * .18;
      float nap = fbm(uv * vec2(1., 3.), 48.) * .9 + fbm(uv, 160.) * .5;
      return weave + nap;
    }`,
  });
  const map = bakeShared(renderer, 'felt-albedo', {
    size: 512, srgb: true,
    body: `vec4 bake(vec2 uv) {
      float wear = fbm(uv, 3.) * .55 + fbm(uv + .37, 9.) * .3 + fbm(uv, 64.) * .15;
      float lint = smoothstep(.93, 1., vnoise(uv * 300., 300.)) * .35;
      return vec4(vec3(.72 + wear * .5 + lint), 1.);
    }`,
  });
  return withRepeat(new THREE.MeshStandardMaterial({
    color, map, normalMap, normalScale: new THREE.Vector2(.9, .9),
    roughness: .94, metalness: 0,
  }), { mapRepeat: repeat / 9, normRepeat: repeat });
}

/** Padded rail leather: pebbled grain, creases, a soft sheen where it has been leaned on. */
export function leatherMaterial(renderer, { color = '#1a0f0b', repeat = [14, 2], gloss = .5 } = {}) {
  const normalMap = bakeShared(renderer, 'leather-normal', {
    size: 512, normal: 0.02,
    body: `float height(vec2 uv) {
      float cells = voronoi(uv, 46.);
      float pebble = smoothstep(.0, .55, cells) * .8;
      float crease = fbm(uv * vec2(1., 4.), 12.) * .6;
      return pebble + crease + fbm(uv, 180.) * .12;
    }`,
  });
  return withRepeat(new THREE.MeshStandardMaterial({
    color, normalMap, normalScale: new THREE.Vector2(.75, .75),
    roughness: lerp(.68, .38, gloss), metalness: 0,
  }), { normRepeat: repeat });
}

/** Oiled dark wood with long grain along u. */
export function woodMaterial(renderer, { color = '#2a170d', repeat = [2, 1], gloss = .45 } = {}) {
  const map = bakeShared(renderer, 'wood-albedo', {
    size: 1024, height: 512, srgb: true,
    body: `vec4 bake(vec2 uv) {
      float warp = fbm(uv * vec2(1., 2.), 4.) * 2.4;
      float rings = sin((uv.y * 34. + warp * 5.) * 6.2832) * .5 + .5;
      float fine = fbm(uv * vec2(1., 26.), 10.);
      float pores = smoothstep(.62, 1., vnoise(uv * vec2(60., 900.), 60.)) * .5;
      float v = .5 + rings * .22 + fine * .5 - pores * .4;
      return vec4(vec3(v) * vec3(1., .93, .86), 1.);
    }`,
  });
  const normalMap = bakeShared(renderer, 'wood-normal', {
    size: 1024, height: 512, normal: 0.006,
    body: `float height(vec2 uv) {
      float warp = fbm(uv * vec2(1., 2.), 4.) * 2.4;
      return sin((uv.y * 34. + warp * 5.) * 6.2832) * .25 + fbm(uv * vec2(1., 26.), 10.) - smoothstep(.62, 1., vnoise(uv * vec2(60., 900.), 60.)) * .8;
    }`,
  });
  return withRepeat(new THREE.MeshStandardMaterial({
    color, map, normalMap, normalScale: new THREE.Vector2(.5, .5),
    roughness: lerp(.64, .28, gloss), metalness: 0,
  }), { mapRepeat: repeat, normRepeat: repeat });
}

/** Brushed, slightly tarnished metal. */
export function metalMaterial(renderer, { color = '#c8ab6e', roughness = .34, repeat = 6 } = {}) {
  const normalMap = bakeShared(renderer, 'metal-normal', {
    size: 512, normal: 0.0035,
    body: 'float height(vec2 uv) { return fbm(uv * vec2(1., 40.), 8.) + fbm(uv, 90.) * .4; }',
  });
  return withRepeat(new THREE.MeshStandardMaterial({
    color, metalness: 1, roughness, normalMap, normalScale: new THREE.Vector2(.4, .4),
  }), { normRepeat: repeat });
}

/** Coarse woven cloth (jackets, napkins, curtains). */
export function clothMaterial(renderer, { color = '#15171c', repeat = 30, sheen = .5 } = {}) {
  const normalMap = bakeShared(renderer, 'cloth-normal', {
    size: 512, normal: 0.018,
    body: `float height(vec2 uv) {
      vec2 p = uv * 64.;
      float warp = abs(sin(p.x * 3.14159)) * step(.5, fract(p.y * .5));
      float weft = abs(sin(p.y * 3.14159)) * step(.5, fract(p.x * .5 + .25));
      return max(warp, weft) * .8 + fbm(uv, 120.) * .35;
    }`,
  });
  return withRepeat(new THREE.MeshStandardMaterial({
    color, normalMap, normalScale: new THREE.Vector2(.8, .8), roughness: .88, metalness: 0,
  }), { normRepeat: repeat });
}

/** Thin clear glass that reads without a transmission pass: reflections do the work. */
export function glassMaterial({ tint = '#cfe3e6', opacity = .16 } = {}) {
  return new THREE.MeshPhysicalMaterial({
    color: tint, roughness: .04, metalness: 0, transparent: true, opacity, depthWrite: false,
    envMapIntensity: 2.2, specularIntensity: 1, ior: 1.5, side: THREE.DoubleSide,
  });
}

// ------------------------------------------------------------------ chips
export const CHIP_RADIUS = 19.5 * MM;
export const CHIP_THICK = 3.3 * MM;
export const CHIP_VARIANTS = {
  mustard: { base: '#c2901f', insert: '#efe2bd', inlay: '#eadcbb', ink: '#2a1e10', value: '1000' },
  ink: { base: '#151416', insert: '#c39a3c', inlay: '#e6d8b8', ink: '#151416', value: '100' },
  oxblood: { base: '#5e1614', insert: '#e2d3b2', inlay: '#eadcbb', ink: '#4a1210', value: '5' },
  forest: { base: '#173d2b', insert: '#d9c79b', inlay: '#eadcbb', ink: '#12301f', value: '25' },
  ivory: { base: '#cfc2a6', insert: '#1f3d52', inlay: '#f0e6cc', ink: '#1f3d52', value: '1' },
  prussian: { base: '#14304a', insert: '#4f7ea6', inlay: '#eadcbb', ink: '#12283b', value: '500' },
};

function chipProfile(detail) {
  const R = CHIP_RADIUS, y = CHIP_THICK / 2, b = 0.45 * MM, rec = 0.11 * MM, inlay = R * .6;
  const steps = detail ? 3 : 2;
  const top = [];
  if (detail) {
    top.push({ r0: 0, y0: y - rec, r1: inlay, y1: y - rec, n0: [0, 1], n1: [0, 1] });
    top.push({ r0: inlay, y0: y - rec, r1: inlay + 0.25 * MM, y1: y, n0: [-.4, .92], n1: [-.4, .92] });
    top.push({ r0: inlay + 0.25 * MM, y0: y, r1: R - b, y1: y, n0: [0, 1], n1: [0, 1] });
  } else top.push({ r0: 0, y0: y, r1: R - b, y1: y, n0: [0, 1], n1: [0, 1] });
  for (let i = 0; i < steps; i++) {
    const a0 = Math.PI / 2 * (1 - i / steps), a1 = Math.PI / 2 * (1 - (i + 1) / steps);
    top.push({ r0: R - b + b * Math.cos(a0), y0: y - b + b * Math.sin(a0), r1: R - b + b * Math.cos(a1), y1: y - b + b * Math.sin(a1), n0: [Math.cos(a0), Math.sin(a0)], n1: [Math.cos(a1), Math.sin(a1)] });
  }
  const segs = top.map(s => ({ ...s, group: 0 }));
  segs.push({ r0: R, y0: y - b, r1: R, y1: -y + b, n0: [1, 0], n1: [1, 0], group: 1 });
  for (const s of top) segs.push({ r0: s.r0, y0: -s.y0, r1: s.r1, y1: -s.y1, n0: [s.n0[0], -s.n0[1]], n1: [s.n1[0], -s.n1[1]], group: 0, bottom: true });
  return segs;
}

const chipGeometries = {};
/** A lathe-built chip: recessed inlay, rounded shoulders. Group 0 = both faces, group 1 = the rolling edge. */
export function chipGeometry(detail = true) {
  const key = detail ? 'hi' : 'lo';
  if (chipGeometries[key]) return chipGeometries[key];
  const N = detail ? 52 : 24, R = CHIP_RADIUS;
  const buckets = [{ p: [], n: [], u: [] }, { p: [], n: [], u: [] }];
  const point = (seg, end, j) => {
    const a = j / N * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
    const r = seg['r' + end], y = seg['y' + end], nn = seg['n' + end];
    const uv = seg.group === 1
      ? [j / N * 6 + .5, end === 0 ? 1 : 0]
      : [.5 + (seg.bottom ? -1 : 1) * (r / R) * c * .488, .5 - (r / R) * s * .488];
    return { p: [r * c, y, r * s], n: [nn[0] * c, nn[1], nn[0] * s], u: uv };
  };
  for (const seg of chipProfile(detail)) {
    const out = buckets[seg.group];
    for (let j = 0; j < N; j++) {
      const a = point(seg, 0, j), b = point(seg, 1, j), c = point(seg, 1, j + 1), d = point(seg, 0, j + 1);
      const ux = b.p[0] - a.p[0], uy = b.p[1] - a.p[1], uz = b.p[2] - a.p[2];
      const vx = c.p[0] - a.p[0], vy = c.p[1] - a.p[1], vz = c.p[2] - a.p[2];
      const gx = uy * vz - uz * vy, gy = uz * vx - ux * vz, gz = ux * vy - uy * vx;
      const facing = gx * (a.n[0] + c.n[0]) + gy * (a.n[1] + c.n[1]) + gz * (a.n[2] + c.n[2]);
      const order = facing >= 0 ? [a, b, c, a, c, d] : [a, c, b, a, d, c];
      for (const v of order) { out.p.push(...v.p); out.n.push(...v.n); out.u.push(...v.u); }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute([...buckets[0].p, ...buckets[1].p], 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute([...buckets[0].n, ...buckets[1].n], 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute([...buckets[0].u, ...buckets[1].u], 2));
  geometry.addGroup(0, buckets[0].p.length / 3, 0);
  geometry.addGroup(buckets[0].p.length / 3, buckets[1].p.length / 3, 1);
  geometry.computeBoundingSphere();
  return (chipGeometries[key] = geometry);
}

const INSERTS = 6, INSERT_HALF = Math.PI / 18;
function drawChipFace(g, S, v, layer) {
  const c = S / 2, R = S * .488;
  const colour = layer === 'colour';
  const seed = v.value.length * 977 + v.base.charCodeAt(2) * 31 + (colour ? 0 : 5);
  g.fillStyle = colour ? v.base : layer === 'bump' ? '#8a8a8a' : '#b9b9b9';
  g.fillRect(0, 0, S, S);
  for (let i = 0; i < INSERTS; i++) {
    const a = i / INSERTS * Math.PI * 2;
    g.beginPath(); g.arc(c, c, R * 1.02, a - INSERT_HALF, a + INSERT_HALF); g.arc(c, c, R * .8, a + INSERT_HALF * .86, a - INSERT_HALF * .86, true); g.closePath();
    g.fillStyle = colour ? v.insert : layer === 'bump' ? '#868686' : '#b0b0b0';
    g.fill();
  }
  for (let i = 0; i < 36; i++) {
    const a = (i + .5) / 36 * Math.PI * 2;
    const near = Math.abs(((a / (Math.PI * 2) * INSERTS + .5) % 1) - .5) / INSERTS * Math.PI * 2;
    if (near < INSERT_HALF * 1.25) continue;
    g.save(); g.translate(c + Math.cos(a) * R * .9, c + Math.sin(a) * R * .9); g.rotate(a);
    g.beginPath(); g.moveTo(-R * .035, 0); g.lineTo(0, -R * .022); g.lineTo(R * .035, 0); g.lineTo(0, R * .022); g.closePath();
    g.fillStyle = colour ? 'rgba(255,240,210,.09)' : layer === 'bump' ? '#b4b4b4' : '#a8a8a8';
    g.fill(); g.restore();
  }
  g.lineWidth = S * .008; g.strokeStyle = colour ? 'rgba(0,0,0,.42)' : layer === 'bump' ? '#5a5a5a' : '#c4c4c4';
  g.beginPath(); g.arc(c, c, R * .78, 0, Math.PI * 2); g.stroke();
  g.lineWidth = S * .004;
  g.beginPath(); g.arc(c, c, R * .64, 0, Math.PI * 2); g.stroke();
  // Clay speckle via fast tiled pattern
  stampGrain(g, S, S, {
    seed, count: 240, tile: 128, minW: 1, maxW: 2.4, minH: 1, maxH: 2.4,
    light: colour ? 'rgba(255,244,220,.055)' : layer === 'bump' ? 'rgba(255,255,255,.1)' : 'rgba(255,255,255,.07)',
    dark: colour ? 'rgba(0,0,0,.075)' : layer === 'bump' ? 'rgba(0,0,0,.1)' : 'rgba(0,0,0,.05)',
  });
  g.beginPath(); g.arc(c, c, R * .6, 0, Math.PI * 2);
  g.fillStyle = colour ? v.inlay : layer === 'bump' ? '#6c6c6c' : '#6e6e6e';
  g.fill();
  if (layer === 'rough') return;
  const ink = colour ? v.ink : '#787878';
  g.strokeStyle = ink; g.fillStyle = ink;
  g.lineWidth = S * .007; g.beginPath(); g.arc(c, c, R * .545, 0, Math.PI * 2); g.stroke();
  g.lineWidth = S * .0025; g.beginPath(); g.arc(c, c, R * .515, 0, Math.PI * 2); g.stroke();
  g.textAlign = 'center'; g.textBaseline = 'middle';
  const big = v.value.length > 3 ? .3 : v.value.length > 2 ? .36 : .44;
  g.font = `700 ${Math.round(R * big)}px "Bodoni 72", "Didot", "Baskerville", "Times New Roman", serif`;
  g.fillText(v.value, c, c + R * .012);
  const arcText = (text, radius, centre, size, flip) => {
    g.font = `600 ${Math.round(R * size)}px "Avenir Next", "Helvetica Neue", Arial, sans-serif`;
    const step = (flip ? -1 : 1) * R * size * .82 / radius;
    [...text].forEach((ch, i) => {
      const a = centre + (i - (text.length - 1) / 2) * step;
      g.save(); g.translate(c + Math.cos(a) * radius, c + Math.sin(a) * radius); g.rotate(a + (flip ? -1 : 1) * Math.PI / 2); g.fillText(ch, 0, 0); g.restore();
    });
  };
  arcText("JUSTINIAN'S CHIPS", R * .425, -Math.PI / 2, .054, false);
  arcText('· V ·', R * .43, Math.PI / 2, .07, true);
}

const chipMaterialCache = new Map();
/** [face, edge] materials for a chip colourway. Canvas-drawn once per colourway. */
export function chipMaterials(name) {
  if (chipMaterialCache.has(name)) return chipMaterialCache.get(name);
  const v = CHIP_VARIANTS[name] || CHIP_VARIANTS.mustard;
  const S = 512;
  const map = canvasTexture(S, S, g => drawChipFace(g, S, v, 'colour'));
  const bumpMap = canvasTexture(S, S, g => drawChipFace(g, S, v, 'bump'), { srgb: false });
  const roughnessMap = canvasTexture(S, S, g => drawChipFace(g, S, v, 'rough'), { srgb: false });
  const face = new THREE.MeshStandardMaterial({
    map, bumpMap, bumpScale: 1.1, roughnessMap, roughness: .92, metalness: 0,
  });
  const edgeMap = canvasTexture(256, 32, (g, w, h) => {
    const rand = rng(v.base.charCodeAt(3) * 131);
    g.fillStyle = v.base; g.fillRect(0, 0, w, h);
    g.fillStyle = v.insert; g.fillRect(w * (.5 - 1 / 6), 0, w / 3, h);
    for (let y = 0; y < h; y++) { g.fillStyle = `rgba(${rand() < .5 ? '0,0,0' : '255,240,214'},${(rand() * .09).toFixed(3)})`; g.fillRect(0, y, w, 1); }
    g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(0, h / 2 - 1, w, 1.5);
    for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(0,0,0,${(rand() * .12).toFixed(3)})`; g.fillRect(rand() * w, rand() * h, 1 + rand() * 3, 1); }
  }, { repeat: true });
  const edge = new THREE.MeshStandardMaterial({ map: edgeMap, roughness: .7, metalness: 0 });
  const pair = [face, edge];
  chipMaterialCache.set(name, pair);
  return pair;
}

/** One hero chip (full detail), lying flat with its centre at the origin. */
export function chipMesh(name) {
  const mesh = new THREE.Mesh(chipGeometry(true), chipMaterials(name));
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.userData.variant = name;
  return mesh;
}

/** Background chips by the hundred: collect placements, then build one instanced mesh per colourway. */
export class ChipField {
  constructor(seed = 7) { this.items = new Map(); this.rand = rng(seed); this.blobs = []; }
  add(name, matrix) {
    if (!this.items.has(name)) this.items.set(name, []);
    this.items.get(name).push(matrix);
  }
  /** A stack standing on y = `y`. `lean` shears it, `mess` scatters each chip sideways (metres). */
  stack(name, x, z, count, { y = 0, mess = 0.0006, lean = [0, 0], mix = null } = {}) {
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3(1, 1, 1);
    for (let i = 0; i < count; i++) {
      e.set(0, this.rand() * Math.PI * 2, 0);
      q.setFromEuler(e);
      const px = x + lean[0] * i + (this.rand() - .5) * 2 * mess, pz = z + lean[1] * i + (this.rand() - .5) * 2 * mess;
      m.compose(p.set(px, y + CHIP_THICK * (i + .5), pz), q, s);
      this.add(mix ? mix[Math.floor(this.rand() * mix.length)] : name, m.clone());
    }
    this.blobs.push({ x, z, r: CHIP_RADIUS * 1.5, y });
    return this;
  }
  /** A chip lying loose, optionally propped on something (tilt in radians about a random horizontal axis). */
  loose(name, x, z, { y = 0, tilt = 0, yaw = this.rand() * Math.PI * 2 } = {}) {
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(tilt, yaw, 0, 'YXZ'));
    const lift = Math.sin(Math.abs(tilt)) * CHIP_RADIUS;
    this.add(name, new THREE.Matrix4().compose(new THREE.Vector3(x, y + CHIP_THICK / 2 + lift, z), q, new THREE.Vector3(1, 1, 1)));
    this.blobs.push({ x, z, r: CHIP_RADIUS * 1.35, y });
    return this;
  }
  build({ castShadow = true } = {}) {
    const group = new THREE.Group();
    for (const [name, list] of this.items) {
      const mesh = new THREE.InstancedMesh(chipGeometry(false), chipMaterials(name), list.length);
      list.forEach((m, i) => mesh.setMatrixAt(i, m));
      mesh.instanceMatrix.needsUpdate = true;
      mesh.computeBoundingSphere?.();
      mesh.castShadow = castShadow;
      mesh.receiveShadow = true;
      group.add(mesh);
    }
    return group;
  }
}

// ------------------------------------------------------------------ cards
export const CARD_W = 63.5 * MM, CARD_H = 88.9 * MM;
let cardGeo = null;
const cardMatCache = new WeakMap();
export function cardGeometry() {
  if (cardGeo) return cardGeo;
  const w = CARD_W / 2, h = CARD_H / 2, r = 3.2 * MM;
  const shape = new THREE.Shape();
  shape.moveTo(-w + r, -h); shape.lineTo(w - r, -h); shape.absarc(w - r, -h + r, r, -Math.PI / 2, 0);
  shape.lineTo(w, h - r); shape.absarc(w - r, h - r, r, 0, Math.PI / 2);
  shape.lineTo(-w + r, h); shape.absarc(-w + r, h - r, r, Math.PI / 2, Math.PI);
  shape.lineTo(-w, -h + r); shape.absarc(-w + r, -h + r, r, Math.PI, Math.PI * 1.5);
  const geometry = new THREE.ShapeGeometry(shape, 6);
  const pos = geometry.attributes.position, uv = geometry.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) + w) / CARD_W, (pos.getY(i) + h) / CARD_H);
  geometry.rotateX(-Math.PI / 2); // lie on the table, face up, top edge toward -z
  return (cardGeo = geometry);
}
export function cardMaterial(texture) {
  if (!cardMatCache.has(texture)) {
    const m = new THREE.MeshStandardMaterial({ map: texture, roughness: .42, metalness: 0 });
    m.userData.shared = true;
    cardMatCache.set(texture, m);
  }
  return cardMatCache.get(texture);
}
/** A playing card lying on y = 0, face up (or back up with `faceDown`). */
export function cardMesh(faceTexture, backTexture, { faceDown = false, castShadow = false } = {}) {
  const group = new THREE.Group();
  const up = new THREE.Mesh(cardGeometry(), cardMaterial(faceDown ? backTexture : faceTexture));
  up.position.y = 0.00032; up.castShadow = castShadow; up.receiveShadow = true;
  group.add(up);
  return group;
}

// ------------------------------------------------------------------ light dressing
/** A tiny lit room baked to an environment map: `panels` are emissive rectangles ({ color, intensity, position, size:[w,h], target }). */
export function makeEnvironment(renderer, panels, { ambient = '#05070a' } = {}) {
  const scene = new THREE.Scene();
  const room = new THREE.Mesh(new THREE.BoxGeometry(12, 8, 12), new THREE.MeshBasicMaterial({ color: ambient, side: THREE.BackSide }));
  scene.add(room);
  for (const p of panels) {
    const colour = new THREE.Color(p.color).multiplyScalar(p.intensity ?? 1);
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(p.size[0], p.size[1]), new THREE.MeshBasicMaterial({ color: colour, side: THREE.DoubleSide }));
    mesh.position.set(...p.position);
    mesh.lookAt(...(p.target || [0, 0, 0]));
    scene.add(mesh);
  }
  const pmrem = new THREE.PMREMGenerator(renderer);
  const target = pmrem.fromScene(scene, 0.02, 0.1, 30);
  pmrem.dispose();
  scene.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); });
  // Ensure disposing env frees the PMREM WebGLRenderTarget cleanly.
  const origDispose = target.texture.dispose.bind(target.texture);
  target.texture.dispose = () => { target.dispose(); origDispose(); };
  return target.texture;
}

/** Shared contact-shadow plane & texture (prevents creating 50+ duplicate ShaderMaterials and PlaneGeometries). */
let aoTexture = null, aoPlane = null, aoInstMat = null;
function ensureAO() {
  if (!aoTexture) {
    aoTexture = canvasTexture(128, 128, (g, S) => {
      const grad = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
      grad.addColorStop(0, '#000'); grad.addColorStop(.45, '#3a3a3a'); grad.addColorStop(.8, '#c9c9c9'); grad.addColorStop(1, '#fff');
      g.fillStyle = '#fff'; g.fillRect(0, 0, S, S); g.fillStyle = grad; g.fillRect(0, 0, S, S);
    }, { srgb: false });
    aoTexture.userData.shared = true;
  }
  if (!aoPlane) {
    aoPlane = new THREE.PlaneGeometry(2, 2);
    aoPlane.rotateX(-Math.PI / 2);
  }
  return aoTexture;
}

export function contactShadow(radius, strength = .6) {
  ensureAO();
  const material = new THREE.ShaderMaterial({
    uniforms: { map: { value: aoTexture }, strength: { value: strength } },
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'uniform sampler2D map; uniform float strength; varying vec2 vUv; void main() { float v = texture2D(map, vUv).r; gl_FragColor = vec4(vec3(mix(1., v, strength)), 1.); }',
    blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor,
    depthWrite: false, transparent: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
  });
  const mesh = new THREE.Mesh(aoPlane, material);
  mesh.scale.set(radius, 1, radius);
  mesh.renderOrder = 2;
  return mesh;
}

/** Batches any number of static contact-shadow pools into ONE InstancedMesh draw call. */
export class ContactShadowField {
  constructor() { this.items = []; }
  add(x, y, z, rx, strength = .55, rz = rx) {
    this.items.push({ x, y, z, rx, rz, strength });
    return this;
  }
  build() {
    ensureAO();
    if (!aoInstMat) {
      aoInstMat = new THREE.ShaderMaterial({
        uniforms: { map: { value: aoTexture } },
        vertexShader: `
          attribute float aStrength; varying vec2 vUv; varying float vStrength;
          void main() {
            vUv = uv; vStrength = aStrength;
            gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.);
          }`,
        fragmentShader: `
          uniform sampler2D map; varying vec2 vUv; varying float vStrength;
          void main() { float v = texture2D(map, vUv).r; gl_FragColor = vec4(vec3(mix(1., v, vStrength)), 1.); }`,
        blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor,
        depthWrite: false, transparent: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
      });
      aoInstMat.userData.shared = true;
    }
    const n = this.items.length;
    const geo = aoPlane.clone();
    const strengths = new Float32Array(n);
    const mesh = new THREE.InstancedMesh(geo, aoInstMat, n);
    const m = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3();
    for (let i = 0; i < n; i++) {
      const it = this.items[i];
      m.compose(p.set(it.x, it.y, it.z), q, s.set(it.rx, 1, it.rz));
      mesh.setMatrixAt(i, m);
      strengths[i] = it.strength;
    }
    geo.setAttribute('aStrength', new THREE.InstancedBufferAttribute(strengths, 1));
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere?.();
    mesh.renderOrder = 2;
    return mesh;
  }
}

/**
 * Merges/instances static opaque meshes under `root` by (material, castShadow, receiveShadow).
 * Identical geometries become an InstancedMesh; distinct geometries with the same material merge into one draw call.
 * Disposes all absorbed non-shared source geometries cleanly so zero VRAM leaks.
 */
export function mergeStatic(root, { exclude = null } = {}) {
  const shared = new Set([...Object.values(chipGeometries), cardGeo, FULLSCREEN_TRIANGLE, aoPlane]);
  const groups = new Map(), inv = new THREE.Matrix4();
  root.updateWorldMatrix(true, true);
  inv.copy(root.matrixWorld).invert();
  const isExcluded = o => {
    if (!exclude) return false;
    for (let cur = o; cur; cur = cur.parent) if (exclude.has(cur)) return true;
    return false;
  };
  root.traverse(o => {
    if (!o.isMesh || o.isSkinnedMesh || o.isInstancedMesh || !o.visible || isExcluded(o)) return;
    if (Array.isArray(o.material) || !o.material || o.material.transparent) return;
    const g = o.geometry;
    if (!g || !g.attributes?.position || !g.attributes?.normal) return;
    const hasColor = Boolean(g.attributes.color);
    const key = `${o.material.uuid}|${o.castShadow ? 1 : 0}|${o.receiveShadow ? 1 : 0}|${hasColor ? 1 : 0}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(o);
  });

  const relM = new THREE.Matrix4(), normM = new THREE.Matrix3(), pt = new THREE.Vector3(), nm = new THREE.Vector3();
  const candidateDispose = new Set();
  for (const list of groups.values()) {
    if (list.length < 2) continue;
    const { material, castShadow, receiveShadow } = list[0];
    let merged;
    if (list.every(o => o.geometry === list[0].geometry)) {
      merged = new THREE.InstancedMesh(list[0].geometry, material, list.length);
      for (let i = 0; i < list.length; i++) {
        relM.multiplyMatrices(inv, list[i].matrixWorld);
        merged.setMatrixAt(i, relM);
      }
      merged.instanceMatrix.needsUpdate = true;
      merged.computeBoundingSphere?.();
      for (const o of list) o.removeFromParent();
    } else {
      let totalVerts = 0, totalIdx = 0;
      const hasColor = Boolean(list[0].geometry.attributes.color);
      for (const o of list) {
        const g = o.geometry;
        totalVerts += g.attributes.position.count;
        totalIdx += g.index ? g.index.count : g.attributes.position.count;
      }
      const pos = new Float32Array(totalVerts * 3);
      const nor = new Float32Array(totalVerts * 3);
      const uvs = new Float32Array(totalVerts * 2);
      const col = hasColor ? new Float32Array(totalVerts * 3) : null;
      const idx = totalVerts > 65535 ? new Uint32Array(totalIdx) : new Uint16Array(totalIdx);
      let vOff = 0, iOff = 0;
      for (const o of list) {
        relM.multiplyMatrices(inv, o.matrixWorld);
        normM.getNormalMatrix(relM);
        const detNeg = relM.determinant() < 0;
        const g = o.geometry, a = g.attributes, count = a.position.count, base = vOff;
        for (let j = 0; j < count; j++) {
          pt.fromBufferAttribute(a.position, j).applyMatrix4(relM);
          pos[vOff * 3] = pt.x; pos[vOff * 3 + 1] = pt.y; pos[vOff * 3 + 2] = pt.z;
          nm.fromBufferAttribute(a.normal, j).applyNormalMatrix(normM).normalize();
          nor[vOff * 3] = nm.x; nor[vOff * 3 + 1] = nm.y; nor[vOff * 3 + 2] = nm.z;
          uvs[vOff * 2] = a.uv ? a.uv.getX(j) : 0;
          uvs[vOff * 2 + 1] = a.uv ? a.uv.getY(j) : 0;
          if (col && a.color) { col[vOff * 3] = a.color.getX(j); col[vOff * 3 + 1] = a.color.getY(j); col[vOff * 3 + 2] = a.color.getZ(j); }
          vOff++;
        }
        const ic = g.index ? g.index.count : count;
        if (detNeg) {
          for (let j = 0; j < ic; j += 3) {
            idx[iOff++] = base + (g.index ? g.index.getX(j) : j);
            idx[iOff++] = base + (g.index ? g.index.getX(j + 2) : j + 2);
            idx[iOff++] = base + (g.index ? g.index.getX(j + 1) : j + 1);
          }
        } else {
          for (let j = 0; j < ic; j++) idx[iOff++] = base + (g.index ? g.index.getX(j) : j);
        }
        if (!shared.has(g)) candidateDispose.add(g);
        o.removeFromParent();
      }
      const geo = new THREE.BufferGeometry();
      geo.setIndex(new THREE.BufferAttribute(idx, 1));
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
      geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
      if (col) geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
      geo.computeBoundingSphere();
      merged = new THREE.Mesh(geo, material);
    }
    merged.castShadow = castShadow;
    merged.receiveShadow = receiveShadow;
    root.add(merged);
  }
  if (candidateDispose.size) {
    let top = root;
    while (top.parent) top = top.parent;
    const stillUsed = new Set();
    top.traverse(o => { if (o.geometry) stillUsed.add(o.geometry); });
    for (const g of candidateDispose) if (!stillUsed.has(g)) g.dispose();
  }
}

/** Cigarette smoke: one curling sheet that faces the camera and catches whatever light colour you give it. */
export function smokePlume({ height = .5, width = .07, color = '#ffd9a8', strength = .5, seed = 0 } = {}) {
  const geometry = new THREE.PlaneGeometry(1, 1, 8, 48);
  geometry.translate(0, .5, 0);
  const material = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uColor: { value: new THREE.Color(color) }, uStrength: { value: strength }, uSize: { value: new THREE.Vector2(width, height) }, uSeed: { value: seed } },
    vertexShader: /* glsl */`
      uniform float uTime, uSeed; uniform vec2 uSize; varying vec2 vUv; varying float vRise;
      ${NOISE_GLSL}
      void main() {
        vUv = uv; vRise = uv.y;
        float y = uv.y;
        float t = uTime * .11 + uSeed;
        float sway = (fbm(vec2(y * .9 - t, uSeed), 4.) - .5) * 2.2 * y * y + (fbm(vec2(y * 2.6 - t * 1.7, uSeed + 3.), 4.) - .5) * .55 * y;
        float widen = mix(.16, 1., smoothstep(0., .9, y));
        vec3 world = (modelMatrix * vec4(0., 0., 0., 1.)).xyz;
        vec3 right = normalize(vec3(viewMatrix[0][0], 0., viewMatrix[2][0]));
        world += right * ((position.x * widen + sway) * uSize.x * 3.) + vec3(0., y * uSize.y, 0.);
        gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.);
      }`,
    fragmentShader: /* glsl */`
      uniform float uTime, uStrength, uSeed; uniform vec3 uColor; varying vec2 vUv; varying float vRise;
      ${NOISE_GLSL}
      void main() {
        float t = uTime * .11 + uSeed;
        float x = vUv.x - .5;
        float strands = fbm(vec2(vUv.x * 1.6 + fbm(vec2(vUv.y * 1.4 - t, 2.), 4.) * .9, vUv.y * 1.2 - t * 1.3), 6.);
        float body = smoothstep(.5, .05, abs(x)) * smoothstep(.28, .7, strands + (1. - abs(x) * 2.) * .28);
        float fade = smoothstep(0., .05, vRise) * smoothstep(1., .45, vRise);
        gl_FragColor = vec4(uColor * body * fade * uStrength, 1.);
      }`,
    blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, side: THREE.DoubleSide,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false;
  mesh.renderOrder = 6;
  mesh.userData.tick = t => { material.uniforms.uTime.value = t; };
  return mesh;
}

/** Light hanging in the air under a lamp. Open cone, brighter where you look along it. */
export function lightCone({ top = .06, bottom = .7, height = .8, color = '#ffb866', strength = .08 } = {}) {
  const geometry = new THREE.CylinderGeometry(top, bottom, height, 36, 1, true);
  geometry.translate(0, -height / 2, 0);
  const material = new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color(color) }, uStrength: { value: strength }, uHeight: { value: height } },
    vertexShader: /* glsl */`
      varying vec3 vN, vV; varying float vDrop;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.);
        vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); vDrop = -position.y;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 uColor; uniform float uStrength, uHeight; varying vec3 vN, vV; varying float vDrop;
      void main() {
        float facing = abs(dot(normalize(vN), normalize(vV)));
        float core = pow(facing, 2.2);
        float fall = 1. / (1. + vDrop * vDrop * 9.) * smoothstep(uHeight, uHeight * .55, vDrop);
        gl_FragColor = vec4(uColor * core * fall * uStrength, 1.);
      }`,
    blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, side: THREE.DoubleSide,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.renderOrder = 5;
  return mesh;
}

/**
 * Points of light that the lens turns into discs: far practicals, LEDs, dust in a beam.
 * Each item: { position:[x,y,z], color, power, size (metres, the source's own radius) }.
 * `lens` is the scene's shared { focus, aperture } object; discs grow as they leave the focal plane.
 */
export function bokehPoints(items, lens, { drift: wander = 0, softness = .12 } = {}) {
  const geometry = new THREE.BufferGeometry();
  const position = new Float32Array(items.length * 3), colour = new Float32Array(items.length * 3), data = new Float32Array(items.length * 2);
  items.forEach((it, i) => {
    position.set(it.position, i * 3);
    const c = new THREE.Color(it.color).multiplyScalar(it.power ?? 1);
    colour.set([c.r, c.g, c.b], i * 3);
    data.set([it.size ?? 0.002, (i * 12.9898) % 6.2832], i * 2);
  });
  geometry.setAttribute('position', new THREE.BufferAttribute(position, 3));
  geometry.setAttribute('aColor', new THREE.BufferAttribute(colour, 3));
  geometry.setAttribute('aData', new THREE.BufferAttribute(data, 2));
  const material = new THREE.ShaderMaterial({
    uniforms: { uFocus: { value: 1 }, uAperture: { value: 1 }, uPx: { value: 900 }, uTime: { value: 0 }, uWander: { value: wander }, uSoft: { value: softness } },
    vertexShader: /* glsl */`
      attribute vec3 aColor; attribute vec2 aData;
      uniform float uFocus, uAperture, uPx, uTime, uWander;
      varying vec3 vColor; varying float vEdge;
      void main() {
        vec3 p = position;
        p += uWander * vec3(sin(uTime * .21 + aData.y * 3.), sin(uTime * .13 + aData.y * 5.) * .6, cos(uTime * .17 + aData.y * 7.));
        vec4 mv = modelViewMatrix * vec4(p, 1.);
        float d = max(.02, -mv.z);
        float coc = abs(1. / uFocus - 1. / d) * uAperture * uPx;
        float own = aData.x / d * uPx * projectionMatrix[1][1] * .5;
        float size = clamp(coc * 2. + own * 2., 1.5, 220.);
        gl_PointSize = size;
        float area = max(1., size * size * .25);
        vColor = aColor * min(1., (own * own * 4. + 6.) / area);
        vEdge = size;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */`
      uniform float uSoft; varying vec3 vColor; varying float vEdge;
      void main() {
        vec2 q = gl_PointCoord * 2. - 1.; float r = length(q);
        float soft = max(uSoft, 2.5 / vEdge);
        float disc = smoothstep(1., 1. - soft, r);
        float rim = 1. + .35 * smoothstep(.55, .95, r);
        gl_FragColor = vec4(vColor * disc * rim, 1.);
      }`,
    blending: THREE.AdditiveBlending, depthWrite: false, depthTest: true, transparent: true,
  });
  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;
  points.renderOrder = 7;
  points.userData.tick = (t, viewportHeight) => {
    material.uniforms.uTime.value = t;
    material.uniforms.uFocus.value = lens.focus;
    material.uniforms.uAperture.value = lens.aperture;
    material.uniforms.uPx.value = viewportHeight;
  };
  return points;
}

/** A solid of revolution from [radius, height] pairs. */
export function lathe(points, segments = 48) {
  return new THREE.LatheGeometry(points.map(p => new THREE.Vector2(p[0], p[1])), segments);
}

/** Frees everything under a scene root (geometries, materials, textures, light shadow maps). Shared caches are left alone. */
export function disposeTree(root) {
  const shared = new Set([...Object.values(chipGeometries), cardGeo, FULLSCREEN_TRIANGLE, aoPlane]);
  for (const pair of chipMaterialCache.values()) pair.forEach(m => shared.add(m));
  if (aoInstMat) shared.add(aoInstMat);
  root.traverse(o => {
    if (o.isLight && o.shadow) { try { o.shadow.dispose(); } catch { /* already gone */ } }
    if (o.isInstancedMesh) { try { o.dispose(); } catch { /* already gone */ } }
    if (o.geometry && !shared.has(o.geometry)) o.geometry.dispose();
    for (const m of [].concat(o.material || [])) {
      if (!m || shared.has(m) || m.userData?.shared) continue;
      for (const value of Object.values(m)) {
        if (value && value.isTexture && !value.userData?.shared) { value.userData?.dispose?.(); value.dispose(); }
      }
      m.dispose();
    }
  });
}
