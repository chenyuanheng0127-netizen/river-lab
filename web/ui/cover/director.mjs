// The live cover: a reel of slow first-person shots, each a real 3D set photographed through post.mjs,
// with silky mouse-driven 3D camera parallax, zero-stutter background preloading, and strict VRAM cleanup.
// This file deliberately imports nothing heavy at the top. It first checks that a real GPU is there, and only
// then pulls in three.js, the kit and the first scene. Callers never await it: if anything here fails or is slow,
// the title simply keeps its painted poster.
//
// A scene module exports:
//   meta   = { id, name, duration }                       (seconds on screen; the camera move should feel unfinished at the cut)
//   create = async ctx => ({ scene, camera, look, update(t, dt, view), dispose() })
// with ctx = { THREE, kit, renderer, LOOK, loadHand(), asset(path), yieldFrame() }.
// `view` carries { width, height, aspect, scale, pointer: { x, y } } where pointer ∈ [-1, 1] (+x right, +y up).

export const COVER_SCENES = [
  { id: 'after-hours', name: '散场之后', load: () => import('./scenes/after-hours.mjs') },
  { id: 'workbench',   name: '工作台',   load: () => import('./scenes/workbench.mjs') },
  { id: 'code-wall',   name: '屏幕墙',   load: () => import('./scenes/code-wall.mjs') },
  { id: 'trattoria',   name: '老地方',   load: () => import('./scenes/trattoria.mjs') },
  { id: 'broadcast',   name: '直播厅',   load: () => import('./scenes/broadcast.mjs') },
];

const SOFTWARE = /swiftshader|llvmpipe|software|basic render|microsoft basic/i;

/** The GPU's name if the cover can run here, otherwise null. Cheap; creates and drops one context. */
export function probeCoverGPU() {
  try {
    const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true, powerPreference: 'high-performance' });
    if (!gl) return null;
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    const name = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : 'gpu';
    const ok = !SOFTWARE.test(name) && Boolean(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return ok ? name : null;
  } catch { return null; }
}

/**
 * @param host        element the canvas goes into (it is absolutely filled)
 * @param before      optional child of `host` to insert the canvas before
 * @param reel        optional <ol> that shows the scenes as ticks
 * @param scenes      which scenes to cycle (defaults to all)
 * @param autoplay    false = stay on the first frame until seek()/play() (lab use)
 * @param onLive      called once, when the first live frame is on screen
 * @param dip         false = the first shot starts lit instead of rising out of black (the title dissolves from its poster)
 * @returns the director, or null when the cover cannot run here
 */
export async function createCoverDirector({ host, before = null, reel = null, scenes = COVER_SCENES, autoplay = true, onLive = null, start = 0, dip = true } = {}) {
  if (!host || !probeCoverGPU()) return null;
  const [kit, post, hand] = await Promise.all([import('./kit.mjs'), import('./post.mjs'), import('./hand.mjs')]);
  const { THREE } = kit;

  const canvas = document.createElement('canvas');
  canvas.className = 'cover-gl';
  canvas.setAttribute('aria-hidden', 'true');
  host.insertBefore(canvas, before);

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance' });
  } catch { canvas.remove(); return null; }
  renderer.setPixelRatio(1);
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  // Bake each scene's lighting & shadow map ONCE when entering the shot (zero per-frame shadow re-rendering!).
  renderer.shadowMap.autoUpdate = false;
  renderer.setClearColor(0x000000, 1);
  renderer.info.autoReset = false;
  const film = new post.CoverPost(renderer);

  const built = new Map();   // id → { meta, stage } | Promise
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  const view = { width: 2, height: 2, aspect: 1, scale: 1, pointer: { x: 0, y: 0 } };
  let hostRect = { left: 0, top: 0, width: 1, height: 1 };
  let quality = 1, slow = 0, fast = 0, frames = 0, spent = 0;
  let index = Math.max(0, Math.min(scenes.length - 1, start)), current = null, pending = null, pendingIndex = -1, queuedIndex = -1;
  let active = true, playing = autoplay, alive = true, live = false, raf = 0;
  let clock = 0, last = 0, sceneT = 0, fade = dip ? 1 : 0, cutting = false, buildingSwap = false, frozen = false;
  let pointerLocked = false; // true during deterministic seek()

  // Soft-saturated normalized pointer tracking (works through pointer-events: none canvas).
  const saturate = v => Math.tanh(v * 1.15) / Math.tanh(1.15);
  const onPointerMove = e => {
    if (!active || pointerLocked || e.pointerType === 'touch') return;
    if (document.body?.classList?.contains('reduced-motion')) return;
    const w = hostRect.width || window.innerWidth || 1;
    const h = hostRect.height || window.innerHeight || 1;
    const nx = ((e.clientX - hostRect.left) / w) * 2 - 1;
    const ny = 1 - ((e.clientY - hostRect.top) / h) * 2; // +y up
    pointer.tx = saturate(kit.clamp(nx, -1, 1));
    pointer.ty = saturate(kit.clamp(ny, -1, 1));
  };
  const onPointerReset = () => { pointer.tx = 0; pointer.ty = 0; };
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('blur', onPointerReset, { passive: true });
  document.addEventListener('mouseleave', onPointerReset, { passive: true });

  function makeCtx(background) {
    return {
      THREE, kit, renderer, LOOK: post.LOOK,
      hand, loadHand: () => hand.loadHandData(),
      asset: path => new URL(`../../assets/${path}`, import.meta.url).href,
      yieldFrame: () => (background && alive ? kit.breathe() : Promise.resolve()),
    };
  }

  function disposeEntry(entry) {
    if (!entry || !entry.stage) return;
    try { entry.stage.dispose?.(); kit.disposeTree(entry.stage.scene); } catch { /* already gone */ }
  }

  function build(i, { background = false } = {}) {
    const entry = scenes[i];
    if (!built.has(entry.id)) {
      built.set(entry.id, (async () => {
        const mod = await entry.load();
        if (!alive) return null;
        if (background) await kit.breathe();
        const stage = await mod.create(makeCtx(background));
        if (!alive) { try { stage.dispose?.(); kit.disposeTree(stage.scene); } catch { /* */ } return null; }
        stage.camera.aspect = view.aspect; stage.camera.updateProjectionMatrix();
        stage.update(0, 0, view);
        if (background) await kit.breathe();
        if (renderer.compileAsync) await renderer.compileAsync(stage.scene, stage.camera);
        if (!alive) { try { stage.dispose?.(); kit.disposeTree(stage.scene); } catch { /* */ } return null; }
        const ready = { meta: { ...mod.meta, ...entry }, stage };
        built.set(entry.id, ready);
        return ready;
      })().catch(error => { built.delete(entry.id); throw error; }));
    }
    return Promise.resolve(built.get(entry.id));
  }

  function resize() {
    const w = Math.max(2, host.clientWidth), h = Math.max(2, host.clientHeight);
    const r = host.getBoundingClientRect?.();
    if (r && r.width > 0 && r.height > 0) hostRect = { left: r.left, top: r.top, width: r.width, height: r.height };
    // Ultra-smooth cap (~0.78M px, e.g. 1116×698 on 16:10) + sharp-edge FXAA keeps every GPU effortlessly locked at 60–120fps.
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const scale = Math.min(dpr, Math.sqrt(0.78e6 / (w * h))) * quality;
    const pw = Math.round(w * scale), ph = Math.round(h * scale);
    if (pw === view.width && ph === view.height) return;
    Object.assign(view, { width: pw, height: ph, aspect: w / h, scale });
    renderer.setSize(pw, ph, false);
    film.setSize(pw, ph, Math.max(1.15, scale * 1.35));
    for (const b of built.values()) if (b && b.stage) { b.stage.camera.aspect = view.aspect; b.stage.camera.updateProjectionMatrix(); }
  }

  function paintReel(highlight = index) {
    if (!reel) return;
    if (!reel.childElementCount) {
      reel.innerHTML = scenes.map((s, i) => `<li><button type="button" data-cover-scene="${i}" aria-label="切换封面：${s.name}" title="${s.name}"><i></i></button></li>`).join('')
        + '<li><button type="button" class="cover-reel-name" data-cover-next aria-live="off" title="点击切换下一幕"></button></li>';
      reel.addEventListener('click', e => {
        const b = e.target.closest('[data-cover-scene]');
        if (b) { director.goTo(Number(b.dataset.coverScene)); return; }
        if (e.target.closest('[data-cover-next]')) {
          const base = queuedIndex >= 0 ? queuedIndex : pendingIndex >= 0 ? pendingIndex : index;
          director.goTo((base + 1) % scenes.length);
        }
      });
    }
    reel.hidden = scenes.length < 2 && !current;
    const shownIdx = highlight >= 0 && highlight < scenes.length ? highlight : index;
    reel.querySelectorAll('[data-cover-scene]').forEach((b, i) => b.classList.toggle('on', i === shownIdx));
    const name = reel.querySelector('.cover-reel-name');
    const shown = scenes[shownIdx] || current?.meta;
    if (name && shown) name.textContent = shown.name;
  }

  function stepPointer(dt) {
    if (pointerLocked) return;
    const k = 1 - Math.exp(-Math.max(0.001, dt) * 5.2);
    pointer.x += (pointer.tx - pointer.x) * k;
    pointer.y += (pointer.ty - pointer.y) * k;
    view.pointer.x = pointer.x;
    view.pointer.y = pointer.y;
  }

  function shoot(dt) {
    const { stage } = current;
    renderer.info.reset();
    stage.update(sceneT, dt, view);
    const keep = stage.look.fade;
    stage.look.fade = Math.max(keep, fade);
    film.render(stage.scene, stage.camera, stage.look, clock);
    stage.look.fade = keep;
  }

  function govern(ms) {
    // React quickly (45-frame window) if a slow/battery GPU cannot hold 50+ fps; never freeze the reel.
    if (ms > 70 || cutting || buildingSwap) return;
    frames++; spent += ms;
    if (frames < 45) return;
    const average = spent / frames; frames = 0; spent = 0;
    if (average > 21) { slow++; fast = 0; } else if (average < 14) { fast++; slow = 0; } else { slow = 0; fast = 0; }
    if (slow >= 2 && quality > .62) { quality = Math.max(.62, quality * .86); slow = 0; resize(); }
    else if (fast >= 4 && quality < 1) { quality = Math.min(1, quality * 1.08); fast = 0; resize(); }
  }

  function cut(to) {
    const target = ((to % scenes.length) + scenes.length) % scenes.length;
    if (target === index && !cutting) return;
    if (cutting) {
      queuedIndex = target;
      paintReel(target);
      return;
    }
    cutting = true;
    pendingIndex = target;
    queuedIndex = -1;
    pending = null;
    paintReel(target);
  }

  function schedule() {
    if (alive && active && !frozen && !raf) raf = requestAnimationFrame(tick);
  }
  function stopLoop() {
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
  }

  function tick(now) {
    raf = 0;
    if (!alive || !active || frozen) return;
    raf = requestAnimationFrame(tick);
    if (!current) { last = now; return; }
    const dt = Math.min(.1, Math.max(0, (now - last) / 1000)); last = now;
    resize();
    stepPointer(dt);
    if (playing) { clock += dt; sceneT += dt; }
    // Cycle automatically every ~12.5s so players see all 5 live sets without waiting forever.
    const duration = Math.min(current.meta.duration || 14, 12.5);
    if (playing && scenes.length > 1 && !cutting && sceneT > duration - .5) cut((index + 1) % scenes.length);

    if (cutting) {
      fade = Math.min(1, fade + dt / .48);
      if (fade >= 1 && !buildingSwap) {
        const target = queuedIndex >= 0 ? queuedIndex : pendingIndex;
        queuedIndex = -1;
        buildingSwap = true;
        build(target, { background: false }).then(next => {
          buildingSwap = false;
          if (!alive) return;
          if (queuedIndex >= 0 && queuedIndex !== target) {
            pendingIndex = queuedIndex; queuedIndex = -1;
            return; // next frame will immediately swap to the latest click while still black
          }
          if (next && next.stage) {
            const prev = current;
            current = next;
            renderer.shadowMap.needsUpdate = true;
            index = scenes.findIndex(s => s.id === current.meta.id);
            cutting = false; pendingIndex = -1; sceneT = 0;
            paintReel(index);
            if (prev && prev !== current && scenes.length > 2) {
              built.delete(prev.meta.id);
              disposeEntry(prev);
            }
            last = performance.now();
          } else {
            cutting = false; pendingIndex = -1; sceneT = 0;
          }
        }).catch(() => { buildingSwap = false; cutting = false; pendingIndex = -1; sceneT = 0; paintReel(index); });
      }
    } else {
      fade = Math.max(0, fade - dt / .85);
    }
    shoot(dt);
    if (playing) govern(dt * 1000);
    if (!live) { live = true; canvas.classList.add('on'); onLive?.(); }
  }

  const director = {
    canvas,
    get live() { return live && !frozen; },
    get scene() { return current?.meta.id || null; },
    get view() { return view; },
    /** Pause or resume drawing cleanly (stops rAF completely when inactive to save CPU/battery). */
    setActive(on) {
      const next = Boolean(on);
      if (next === active) return;
      active = next;
      if (active) { last = performance.now(); schedule(); }
      else { stopLoop(); onPointerReset(); }
    },
    play(on = true) { playing = Boolean(on); pointerLocked = !playing; last = performance.now(); if (active) schedule(); },
    /** Programmatically set mouse parallax target ([-1, 1]) for inspection or testing. */
    setPointer(x = 0, y = 0, { immediate = false } = {}) {
      pointer.tx = kit.clamp(x, -1, 1); pointer.ty = kit.clamp(y, -1, 1);
      if (immediate) { pointer.x = view.pointer.x = pointer.tx; pointer.y = view.pointer.y = pointer.ty; }
    },
    goTo(i) { const to = ((i % scenes.length) + scenes.length) % scenes.length; if (to !== index || !current) cut(to); },
    /** Lab: jump to a scene and a time and draw exactly that frame. Optional { px, py } tests mouse parallax. */
    async seek(id, t = 0, { px = 0, py = 0 } = {}) {
      const i = Math.max(0, scenes.findIndex(s => s.id === id));
      const prev = current;
      current = await build(i, { background: false });
      renderer.shadowMap.needsUpdate = true;
      if (prev && prev !== current && scenes.length > 2) { built.delete(prev.meta.id); disposeEntry(prev); }
      index = i; cutting = false; pending = null; fade = 0; playing = false; pointerLocked = true;
      pointer.x = pointer.tx = view.pointer.x = kit.clamp(px, -1, 1);
      pointer.y = pointer.ty = view.pointer.y = kit.clamp(py, -1, 1);
      resize();
      const steps = 18, back = Math.min(t, .35);
      for (let k = 0; k <= steps; k++) { sceneT = t - back + back * (k / steps); current.stage.update(sceneT, back / steps, view); }
      clock = t; shoot(0); paintReel();
      if (!live) { live = true; canvas.classList.add('on'); onLive?.(); }
      return {
        id: current.meta.id, t,
        calls: renderer.info.render.calls, triangles: renderer.info.render.triangles,
        width: view.width, height: view.height,
        memory: { ...renderer.info.memory },
      };
    },
    dispose() {
      alive = false; stopLoop();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('blur', onPointerReset);
      document.removeEventListener('mouseleave', onPointerReset);
      for (const b of built.values()) disposeEntry(b);
      built.clear();
      kit.disposeShared(renderer);
      film.dispose(); renderer.dispose();
      renderer.getContext().getExtension('WEBGL_lose_context')?.loseContext();
      canvas.remove();
    },
  };

  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); frozen = true; stopLoop(); canvas.classList.remove('on'); });
  resize();
  current = await build(index, { background: false });
  if (!alive || !current) return null;
  renderer.shadowMap.needsUpdate = true;
  paintReel();
  last = performance.now();
  schedule();
  return director;
}
