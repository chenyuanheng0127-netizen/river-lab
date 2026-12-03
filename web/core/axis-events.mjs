// Lightweight zero-DOM pub/sub for the 4 canonical hidden story axes (ego, zoey, danny, rep).
// Keeps core career/story logic 100% pure in Node tests while notifying the live UI on player choices.

const CORE_AXES = ['ego', 'zoey', 'danny', 'rep'];

const KEY_TO_AXIS = {
  ego: 'ego',
  EGO: 'ego',
  zoey: 'zoey',
  ZOEY: 'zoey',
  zoeyBond: 'zoey',
  zoeySpark: 'zoey',
  danny: 'danny',
  DANNY: 'danny',
  dannyBond: 'danny',
  rep: 'rep',
  REP: 'rep',
};

let activeListener = null;

export function onAxisDelta(listener) {
  activeListener = typeof listener === 'function' ? listener : null;
  return () => {
    if (activeListener === listener) activeListener = null;
  };
}

export function snapshotAxisState(axes = {}) {
  return {
    ego: typeof axes.ego === 'number' ? axes.ego : 45,
    zoey: typeof axes.zoey === 'number' ? axes.zoey : 15,
    danny: typeof axes.danny === 'number' ? axes.danny : 40,
    rep: typeof axes.rep === 'number' ? axes.rep : 35,
    zoeyBond: typeof axes.zoeyBond === 'number' ? axes.zoeyBond : 0,
    zoeySpark: typeof axes.zoeySpark === 'number' ? axes.zoeySpark : 0,
    dannyBond: typeof axes.dannyBond === 'number' ? axes.dannyBond : 0,
  };
}

export function collectCoreAxisDeltas(prevSnap, nextAxes = {}, rawEffects = {}) {
  if (!prevSnap || !nextAxes) return [];
  const nextSnap = snapshotAxisState(nextAxes);

  const primaryZoey = Math.round(nextSnap.zoey - prevSnap.zoey);
  const subZoey = Math.round(nextSnap.zoeyBond - prevSnap.zoeyBond)
    || Math.round(nextSnap.zoeySpark - prevSnap.zoeySpark);

  const primaryDanny = Math.round(nextSnap.danny - prevSnap.danny);
  const subDanny = Math.round(nextSnap.dannyBond - prevSnap.dannyBond);

  const byAxis = {
    ego: Math.round(nextSnap.ego - prevSnap.ego),
    zoey: primaryZoey !== 0 ? primaryZoey : subZoey,
    danny: primaryDanny !== 0 ? primaryDanny : subDanny,
    rep: Math.round(nextSnap.rep - prevSnap.rep),
  };

  const ordered = [];
  const seen = new Set();
  for (const k of Object.keys(rawEffects || {})) {
    const axis = KEY_TO_AXIS[k];
    if (axis && !seen.has(axis) && byAxis[axis] !== 0) {
      seen.add(axis);
      ordered.push({ axis, delta: byAxis[axis] });
    }
  }
  for (const axis of CORE_AXES) {
    if (!seen.has(axis) && byAxis[axis] !== 0) {
      seen.add(axis);
      ordered.push({ axis, delta: byAxis[axis] });
    }
  }
  return ordered;
}

export function emitAxisDelta(career, deltas) {
  if (!activeListener || !Array.isArray(deltas) || deltas.length === 0) return;
  try {
    activeListener(career, deltas);
  } catch {
    /* ignore UI listener errors */
  }
}
