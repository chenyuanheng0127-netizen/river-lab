// Ultra-fast cinematic lens & film stock for the live cover:
//   1. HDR scene (samples: 0, depth)
//   2–4. Quarter-res premultiplied CoC-weighted DOF downsample + 2× 5-tap Gaussian tent blur (zero foreground bleed!)
//   5–7. Eighth-res (12k px) soft-knee highlight bloom/halation downsample + 2× 5-tap Gaussian tent blur
//   8. Direct-to-screen PRINT (sharp-zone FXAA + depth CoC bokeh mix + bloom/halation + ACES + split grade + grain)
// Scenes steer it with the exact same plain `look` object (LOOK below).
import { THREE, FULLSCREEN_TRIANGLE, FULLSCREEN_VERT } from './kit.mjs';

export const LOOK = {
  focus: 0.4,            // metres to the plane of focus
  aperture: 0.03,        // lens constant: blur radius (in screen heights) per dioptre of defocus
  maxBlur: 0.024,        // cap on the blur radius, in screen heights
  exposure: 1,
  bloom: 0.16,           // glow from anything brighter than `threshold`
  threshold: 1.0,
  halation: 0.22,        // the red-orange fringe film gives a practical
  split: 0.5,            // strength of the amber / prussian split tone
  shadow: [0.051, 0.106, 0.165],    // #0D1B2A
  highlight: [0.957, 0.663, 0.251], // #F4A940
  contrast: 0.32,
  saturation: 1.0,
  vignette: 0.5,
  grain: 0.05,
  aberration: 0.0016,
  ghost: [0, 0, 0],
  fade: 0,
};

const pass = (fragmentShader, uniforms) => new THREE.ShaderMaterial({
  uniforms, vertexShader: FULLSCREEN_VERT,
  fragmentShader: `precision highp float; varying vec2 vUv;\n${fragmentShader}`,
  depthTest: false, depthWrite: false,
});

const DEPTH_GLSL = /* glsl */`
uniform sampler2D tDepth; uniform vec2 uNearFar; uniform vec3 uLens;
float viewDepth(vec2 uv) {
  float z = texture2D(tDepth, uv).x;
  return (uNearFar.x * uNearFar.y) / (uNearFar.y - z * (uNearFar.y - uNearFar.x));
}
float cocAt(vec2 uv) {
  float d = viewDepth(uv);
  return clamp((1. / uLens.x - 1. / d) * uLens.y, -uLens.z, uLens.z);
}`;

// Quarter-res premultiplied CoC-weighted downsample: sharp in-focus foreground gets weight 0 so it NEVER bleeds onto out-of-focus felt behind it.
// Snapped to exact full-res texel centers so tScene and nearest-filtered tDepth stay 1:1 pixel-aligned.
const Q_DOWN = /* glsl */`
uniform sampler2D tScene; uniform vec2 uRes, uTexel;
${DEPTH_GLSL}
void addTap(vec2 p, inout vec3 cSum, inout float wSum) {
  float w = smoothstep(.7, 3.0, abs(cocAt(p)));
  vec3 c = min(texture2D(tScene, p).rgb, vec3(16.));
  cSum += c * w;
  wSum += w;
}
void main() {
  vec2 base = (floor(vUv * uRes) + .5) * uTexel;
  vec3 cSum = vec3(0.);
  float wSum = 0.;
  addTap(base + vec2(-uTexel.x, -uTexel.y), cSum, wSum);
  addTap(base + vec2( uTexel.x, -uTexel.y), cSum, wSum);
  addTap(base + vec2(-uTexel.x,  uTexel.y), cSum, wSum);
  addTap(base + vec2( uTexel.x,  uTexel.y), cSum, wSum);
  gl_FragColor = vec4(cSum * .25, wSum * .25);
}`;

// Eighth-res soft-knee HDR highlight extractor for silky circular bloom & halation.
const B_DOWN = /* glsl */`
uniform sampler2D tScene; uniform vec2 uTexel; uniform float uThreshold;
vec3 hiTap(vec2 p) {
  vec3 c = min(texture2D(tScene, p).rgb, vec3(18.));
  float peak = max(c.r, max(c.g, c.b));
  float glow = smoothstep(uThreshold * 1.15, uThreshold * 2.6, peak);
  return c * glow;
}
void main() {
  vec2 o = uTexel * 2.0;
  vec3 sum = hiTap(vUv + vec2(-o.x, -o.y))
           + hiTap(vUv + vec2( o.x, -o.y))
           + hiTap(vUv + vec2(-o.x,  o.y))
           + hiTap(vUv + vec2( o.x,  o.y));
  gl_FragColor = vec4(sum * .25, 1.);
}`;

// Smooth 5-tap center-weighted Gaussian tent (isotropic circular bell curve, zero hollow-ring doubling or H/V banding).
const Q_BLUR = /* glsl */`
uniform sampler2D tSrc; uniform vec2 uStep;
void main() {
  vec4 acc = texture2D(tSrc, vUv) * .28
           + (texture2D(tSrc, vUv + vec2(-uStep.x, -uStep.y))
            + texture2D(tSrc, vUv + vec2( uStep.x, -uStep.y))
            + texture2D(tSrc, vUv + vec2(-uStep.x,  uStep.y))
            + texture2D(tSrc, vUv + vec2( uStep.x,  uStep.y))) * .18;
  gl_FragColor = acc;
}`;

const PRINT = /* glsl */`
uniform sampler2D tScene, tBlur, tBloom;
uniform vec2 uRes; uniform float uTime, uExposure, uBloom, uHalation, uSplit, uContrast, uSaturation, uVignette, uGrain, uAberration, uFade, uGrainSize;
uniform vec3 uShadow, uHighlight, uGhost;
${DEPTH_GLSL}
float hash(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
vec3 filmic(vec3 x) {
  x = mat3(.59719, .07600, .02840, .35458, .90834, .13383, .04823, .01566, .83777) * x;
  vec3 a = x * (x + .0245786) - .000090537, b = x * (.983729 * x + .4329510) + .238081;
  x = mat3(1.60475, -.10208, -.00327, -.53108, 1.10813, -.07276, -.07367, -.00605, 1.07602) * (a / b);
  return clamp(x, 0., 1.);
}
vec3 sampleSharpAA(vec2 uv, vec3 cM, vec2 px) {
  vec3 cNW = texture2D(tScene, uv + vec2(-px.x, -px.y)).rgb;
  vec3 cNE = texture2D(tScene, uv + vec2( px.x, -px.y)).rgb;
  vec3 cSW = texture2D(tScene, uv + vec2(-px.x,  px.y)).rgb;
  vec3 cSE = texture2D(tScene, uv + vec2( px.x,  px.y)).rgb;
  const vec3 LUMA = vec3(.299, .587, .114);
  float lM = dot(cM, LUMA), lNW = dot(cNW, LUMA), lNE = dot(cNE, LUMA), lSW = dot(cSW, LUMA), lSE = dot(cSE, LUMA);
  float lMin = min(lM, min(min(lNW, lNE), min(lSW, lSE)));
  float lMax = max(lM, max(max(lNW, lNE), max(lSW, lSE)));
  if (lMax - lMin < max(.04, lMax * .14)) return cM;
  vec2 d = vec2(-((lNW + lNE) - (lSW + lSE)), ((lNW + lSW) - (lNE + lSE)));
  float rcp = 1. / (min(abs(d.x), abs(d.y)) + max((lNW + lNE + lSW + lSE) * .03125, .0078125));
  d = clamp(d * rcp, vec2(-3.5), vec2(3.5)) * px;
  return .5 * (texture2D(tScene, uv + d * -.25).rgb + texture2D(tScene, uv + d * .25).rgb);
}
void main() {
  vec2 dir = vUv - .5;
  vec2 px = 1. / uRes;
  vec3 sharpC = texture2D(tScene, vUv).rgb;
  vec4 blurC = texture2D(tBlur, vUv);
  float kC = smoothstep(.85, 4.2, abs(cocAt(vUv)));
  if (kC < .5) sharpC = sampleSharpAA(vUv, sharpC, px);
  vec3 dofC = blurC.a > .01 ? blurC.rgb / blurC.a : sharpC;
  float dofValid = smoothstep(.01, .14, blurC.a);
  vec3 col = mix(sharpC, dofC, kC * dofValid);
  if (uGhost.z > 0.) {
    vec4 gC = texture2D(tBlur, vUv + uGhost.xy);
    if (gC.a > .02) col = mix(col, gC.rgb / gC.a, uGhost.z * smoothstep(.02, .2, gC.a));
  }
  vec3 bright = texture2D(tBloom, vUv).rgb;
  col += bright * (uBloom * .48) + bright * (uHalation * .42) * vec3(1., .32, .10);
  col = filmic(col * uExposure);
  col = pow(col, vec3(1. / 2.2));
  float l = dot(col, vec3(.299, .587, .114));
  col += uShadow * uSplit * .34 * (1. - smoothstep(0., .42, l));
  col *= mix(vec3(1.), uHighlight / max(.001, dot(uHighlight, vec3(.299, .587, .114))), uSplit * .2 * smoothstep(.4, .95, l));
  col = mix(col, col * col * (3. - 2. * col), uContrast);
  l = dot(col, vec3(.299, .587, .114));
  col = mix(vec3(l), col, uSaturation);
  vec2 v = dir * vec2(1., uRes.y / uRes.x * 1.25);
  col *= 1. - uVignette * smoothstep(.22, .78, length(v));
  float frame = floor(uTime * 24.);
  float g = hash(floor(gl_FragCoord.xy / uGrainSize) + vec2(frame * 37.1, frame * 17.3)) - .5;
  col += g * uGrain * (.4 + 2.2 * l * (1. - l)) * vec3(1., .96, .9);
  col *= 1. - uFade;
  gl_FragColor = vec4(clamp(col, 0., 1.), 1.);
}`;

export class CoverPost {
  constructor(renderer) {
    this.renderer = renderer;
    this.camera = new THREE.Camera();
    this.quad = new THREE.Mesh(FULLSCREEN_TRIANGLE, null);
    this.quad.frustumCulled = false;
    this.size = new THREE.Vector2(2, 2);
    const rt = () => new THREE.WebGLRenderTarget(2, 2, {
      type: THREE.HalfFloatType, format: THREE.RGBAFormat, depthBuffer: false,
      minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter,
    });
    this.scene = new THREE.WebGLRenderTarget(2, 2, {
      type: THREE.HalfFloatType, format: THREE.RGBAFormat, samples: 0,
      minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter,
    });
    this.scene.depthTexture = new THREE.DepthTexture(2, 2);
    this.scene.depthTexture.type = THREE.UnsignedIntType;
    this.qA = rt();
    this.qB = rt();
    this.bA = rt();
    this.bB = rt();
    const lens = { tDepth: { value: this.scene.depthTexture }, uNearFar: { value: new THREE.Vector2(.01, 50) }, uLens: { value: new THREE.Vector3(1, 1, 1) } };
    this.lens = lens;
    this.downPass = pass(Q_DOWN, { tScene: { value: this.scene.texture }, uRes: { value: new THREE.Vector2(2, 2) }, uTexel: { value: new THREE.Vector2() }, ...lens });
    this.bloomDown = pass(B_DOWN, { tScene: { value: this.scene.texture }, uTexel: { value: new THREE.Vector2() }, uThreshold: { value: 1 } });
    this.blurPass = pass(Q_BLUR, { tSrc: { value: null }, uStep: { value: new THREE.Vector2() } });
    this.print = pass(PRINT, {
      tScene: { value: this.scene.texture }, tBlur: { value: this.qA.texture }, tBloom: { value: this.bA.texture },
      uRes: { value: new THREE.Vector2(2, 2) }, uTime: { value: 0 }, uExposure: { value: 1 }, uBloom: { value: 0 }, uHalation: { value: 0 }, uSplit: { value: 0 },
      uContrast: { value: 0 }, uSaturation: { value: 1 }, uVignette: { value: 0 }, uGrain: { value: 0 }, uAberration: { value: 0 }, uFade: { value: 0 }, uGrainSize: { value: 1.4 },
      uShadow: { value: new THREE.Vector3() }, uHighlight: { value: new THREE.Vector3(1, 1, 1) }, uGhost: { value: new THREE.Vector3() }, ...lens,
    });
  }

  setSize(width, height, grainSize = 1.4) {
    const w = Math.max(2, Math.round(width)), h = Math.max(2, Math.round(height));
    if (this.size.x === w && this.size.y === h) return;
    this.size.set(w, h);
    this.scene.setSize(w, h);
    const qw = Math.max(2, Math.ceil(w / 4)), qh = Math.max(2, Math.ceil(h / 4));
    this.qA.setSize(qw, qh);
    this.qB.setSize(qw, qh);
    const bw = Math.max(2, Math.ceil(w / 8)), bh = Math.max(2, Math.ceil(h / 8));
    this.bA.setSize(bw, bh);
    this.bB.setSize(bw, bh);
    this.downPass.uniforms.uRes.value.set(w, h);
    this.print.uniforms.uRes.value.set(w, h);
    this.print.uniforms.uGrainSize.value = grainSize;
  }

  draw(material, target) {
    this.quad.material = material;
    this.renderer.setRenderTarget(target);
    this.renderer.render(this.quad, this.camera);
  }

  render(scene, camera, look, time = 0) {
    const r = this.renderer, L = look, h = this.size.y;
    r.setRenderTarget(this.scene);
    r.render(scene, camera);

    this.lens.uNearFar.value.set(camera.near, camera.far);
    this.lens.uLens.value.set(Math.max(.01, L.focus), L.aperture * h, Math.max(2, L.maxBlur * h));

    const tx = 1 / this.size.x, ty = 1 / this.size.y;
    // 1/4-res premultiplied CoC-weighted DOF -> 2× 5-tap Gaussian tent passes (zero foreground bleed!)
    this.downPass.uniforms.uTexel.value.set(tx, ty);
    this.draw(this.downPass, this.qA);

    const k1 = .78, k2 = Math.max(1.25, Math.min(1.85, L.maxBlur * h * .085));
    this.blurPass.uniforms.tSrc.value = this.qA.texture;
    this.blurPass.uniforms.uStep.value.set(k1 / this.qA.width, k1 / this.qA.height);
    this.draw(this.blurPass, this.qB);

    this.blurPass.uniforms.tSrc.value = this.qB.texture;
    this.blurPass.uniforms.uStep.value.set(k2 / this.qA.width, k2 / this.qA.height);
    this.draw(this.blurPass, this.qA);

    // 1/8-res silky bloom/halation (12k px, ~0.05ms) -> 2× 5-tap Gaussian tent passes
    this.bloomDown.uniforms.uTexel.value.set(tx, ty);
    this.bloomDown.uniforms.uThreshold.value = L.threshold;
    this.draw(this.bloomDown, this.bA);

    this.blurPass.uniforms.tSrc.value = this.bA.texture;
    this.blurPass.uniforms.uStep.value.set(.8 / this.bA.width, .8 / this.bA.height);
    this.draw(this.blurPass, this.bB);

    this.blurPass.uniforms.tSrc.value = this.bB.texture;
    this.blurPass.uniforms.uStep.value.set(1.5 / this.bA.width, 1.5 / this.bA.height);
    this.draw(this.blurPass, this.bA);

    const u = this.print.uniforms;
    u.uTime.value = time; u.uExposure.value = L.exposure; u.uBloom.value = L.bloom; u.uHalation.value = L.halation; u.uSplit.value = L.split;
    u.uContrast.value = L.contrast; u.uSaturation.value = L.saturation; u.uVignette.value = L.vignette; u.uGrain.value = L.grain; u.uAberration.value = L.aberration; u.uFade.value = L.fade;
    u.uShadow.value.fromArray(L.shadow); u.uHighlight.value.fromArray(L.highlight); u.uGhost.value.fromArray(L.ghost);
    this.draw(this.print, null);
  }

  dispose() {
    for (const t of [this.scene, this.qA, this.qB, this.bA, this.bB]) t.dispose();
    this.scene.depthTexture.dispose();
    for (const m of [this.downPass, this.bloomDown, this.blurPass, this.print]) m.dispose();
  }
}
