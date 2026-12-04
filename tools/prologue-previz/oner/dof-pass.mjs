// Physically-motivated WebGL2 Depth-Texture Bokeh DoF + Iris Bloom + Vignette post-pass.
// Gives Seedance real optical cues: shallow T1.4 rack-focus, foreground bokeh wipes,
// circular highlight discs in the Vegas lounge & arena, and curtain iris overexposure.
export function createOpticalPass(T, renderer, width, height) {
  const depthTexture = new T.DepthTexture(width, height);
  depthTexture.type = T.UnsignedIntType;
  depthTexture.format = T.DepthFormat;

  const target = new T.WebGLRenderTarget(width, height, {
    minFilter: T.LinearFilter,
    magFilter: T.LinearFilter,
    type: T.HalfFloatType,
    depthTexture,
    samples: 0,
  });

  const postScene = new T.Scene();
  const postCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  const uniforms = {
    tColor: { value: target.texture },
    tDepth: { value: depthTexture },
    uResolution: { value: new T.Vector2(width, height) },
    uNear: { value: 0.03 },
    uFar: { value: 110.0 },
    uFocusDist: { value: 0.5 },
    uApertureScale: { value: 1.0 },
    uMaxBlur: { value: 0.018 },
    uBloom: { value: 0.0 },
    uExposureBoost: { value: 1.0 },
    uVignette: { value: 0.28 },
    uWarmTint: { value: 0.0 },
  };

  const material = new T.ShaderMaterial({
    uniforms,
    depthTest: false,
    depthWrite: false,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      varying vec2 vUv;
      uniform sampler2D tColor;
      uniform sampler2D tDepth;
      uniform vec2 uResolution;
      uniform float uNear;
      uniform float uFar;
      uniform float uFocusDist;
      uniform float uApertureScale;
      uniform float uMaxBlur;
      uniform float uBloom;
      uniform float uExposureBoost;
      uniform float uVignette;
      uniform float uWarmTint;

      float linearizeDepth(float d) {
        float z = d * 2.0 - 1.0;
        return (2.0 * uNear * uFar) / max(0.0001, (uFar + uNear - z * (uFar - uNear)));
      }

      // Signed CoC: negative = near foreground (in front of focus), positive = far background.
      float signedCoC(float viewZ) {
        float diff = viewZ - uFocusDist;
        float norm = diff / max(viewZ, 0.08);
        return clamp(norm * uApertureScale, -uMaxBlur, uMaxBlur);
      }

      void main() {
        vec2 aspect = vec2(uResolution.y / uResolution.x, 1.0);
        vec3 centerCol = texture2D(tColor, vUv).rgb;
        float centerZ = linearizeDepth(texture2D(tDepth, vUv).r);
        float centerCoC = signedCoC(centerZ);
        float absCenter = abs(centerCoC);

        // 48-tap Golden Angle Vogel disk for buttery-smooth circular cinematic bokeh (no sample rings).
        const int SAMPLES = 48;
        const float GOLDEN_ANGLE = 2.39996323;

        vec3 accum = centerCol;
        float totalWeight = 1.0;

        float searchRadius = max(absCenter, uMaxBlur * 0.55);

        if (searchRadius > 0.0004) {
          for (int i = 1; i <= SAMPLES; i++) {
            float fi = float(i);
            float frac = sqrt(fi / float(SAMPLES));
            float r = frac * searchRadius;
            float theta = fi * GOLDEN_ANGLE;
            vec2 offset = vec2(cos(theta), sin(theta)) * r * aspect;
            vec2 suv = clamp(vUv + offset, vec2(0.001), vec2(0.999));

            vec3 sCol = texture2D(tColor, suv).rgb;
            float sZ = linearizeDepth(texture2D(tDepth, suv).r);
            float sCoC = signedCoC(sZ);
            float absS = abs(sCoC);

            float w = 0.0;
            if (sZ < centerZ - 0.08) {
              // Blurred foreground softly bleeds over sharp midground/background.
              w = smoothstep(r * 0.55, r * 1.10 + 0.0008, absS);
            } else {
              // Background only blurs when center pixel itself is out-of-focus.
              w = smoothstep(r * 0.55, r * 1.10 + 0.0008, min(absCenter, absS + 0.0025));
            }

            // Soft disk feathering + specular bokeh highlight boost.
            float diskFeather = 1.0 - 0.35 * frac * frac;
            float lum = dot(sCol, vec3(0.2126, 0.7152, 0.0722));
            float bokehLift = 1.0 + smoothstep(0.68, 1.45, lum) * 1.45 * smoothstep(0.0025, 0.012, absS);
            w *= diskFeather * bokehLift;

            accum += sCol * w;
            totalWeight += w;
          }
        }

        vec3 color = accum / max(totalWeight, 0.0001);

        // Soft iris-adaptation bloom / light spill (Baroque door & Arena curtain reveal).
        if (uBloom > 0.001) {
          vec3 bloomSum = vec3(0.0);
          for (int j = 0; j < 12; j++) {
            float a = float(j) * 0.5235988;
            vec2 off1 = vec2(cos(a), sin(a)) * 0.018 * aspect;
            vec2 off2 = vec2(cos(a + 0.26), sin(a + 0.26)) * 0.042 * aspect;
            vec3 c1 = texture2D(tColor, clamp(vUv + off1, 0.001, 0.999)).rgb;
            vec3 c2 = texture2D(tColor, clamp(vUv + off2, 0.001, 0.999)).rgb;
            bloomSum += max(c1 - 0.55, 0.0) + max(c2 - 0.50, 0.0) * 0.75;
          }
          color += (bloomSum / 12.0) * uBloom * 0.95;
        }

        // Exposure flash (iris open on bright reveal / shutter micro-glint).
        color *= uExposureBoost;

        // Subtle warm/cool atmospheric balance.
        color *= mix(vec3(1.0), vec3(1.04, 1.00, 0.94), uWarmTint);

        // Anamorphic gentle vignette.
        vec2 p = (vUv - 0.5) * vec2(1.15, 1.0);
        float vig = 1.0 - dot(p, p) * uVignette;
        color *= clamp(vig, 0.48, 1.0);

        // ACES Filmic tone mapping + sRGB encode.
        color = max(color, 0.0);
        vec3 x = color * 0.88;
        color = (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14);
        color = pow(clamp(color, 0.0, 1.0), vec3(1.0 / 2.2));

        gl_FragColor = vec4(color, 1.0);
      }
    `,
  });

  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), material);
  postScene.add(quad);

  function render(scene, camera, opts = {}) {
    uniforms.uNear.value = camera.near;
    uniforms.uFar.value = camera.far;
    uniforms.uFocusDist.value = opts.focusDist ?? 3.0;
    // Dramatic cinema T-stop mapping (T1.2 ultra-creamy bokeh <-> T8.0 razor-sharp deep focus!)
    const tStop = opts.tStop ?? 2.8;
    const fovFactor = 27.0 / Math.max(10.0, camera.fov);
    // Steep inverse-square dropoff so T1.2 vs T2.0 vs T4.0 vs T8.0 is immediately unmistakable!
    const rawScale = (0.095 / Math.max(0.7, Math.pow(tStop, 1.85))) * Math.sqrt(fovFactor);
    const apertureScale = Math.min(0.135, rawScale);
    uniforms.uApertureScale.value = opts.apertureScale ?? apertureScale;
    const dynamicMaxBlur = tStop <= 1.4 ? 0.044 : tStop <= 2.2 ? 0.022 : tStop <= 4.5 ? 0.011 : 0.0025;
    uniforms.uMaxBlur.value = opts.maxBlur ?? dynamicMaxBlur;
    uniforms.uBloom.value = opts.bloom ?? 0.0;
    uniforms.uExposureBoost.value = opts.exposureBoost ?? 1.0;
    uniforms.uVignette.value = opts.vignette ?? 0.30;
    uniforms.uWarmTint.value = opts.warmTint ?? 0.0;

    // Render scene in linear space (disable renderer toneMapping during offscreen pass,
    // since our post shader runs ACES + sRGB encode after bokeh & bloom).
    const prevTM = renderer.toneMapping;
    renderer.toneMapping = T.NoToneMapping;
    renderer.setRenderTarget(target);
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    renderer.render(postScene, postCam);
    renderer.toneMapping = prevTM;
  }

  return { render, uniforms, target };
}
