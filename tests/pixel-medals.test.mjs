import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  PIXEL_MEDAL_IDS,
  ensurePixelAchievementStyles,
  drawPixelMedal,
  createPixelMedalElement,
  renderAchievementShowcase,
  renderCompactMedalShelf,
  openMedalInspector,
  showAchievementUnlockToast,
} from '../web/ui/pixel-medals.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

// ---------------------------------------------------------------------------
// Lightweight Mock 2D Canvas + Minimal DOM for Node testing
// ---------------------------------------------------------------------------
function createMockCanvas(width = 64, height = 64) {
  const ops = [];
  const pixels = new Map();
  const ctx = {
    imageSmoothingEnabled: true,
    fillStyle: '#000000',
    clearRect(x, y, w, h) {
      ops.push(['clearRect', x, y, w, h]);
      pixels.clear();
    },
    fillRect(x, y, w, h) {
      ops.push(['fillRect', x, y, w, h, this.fillStyle]);
      const x0 = Math.floor(x);
      const y0 = Math.floor(y);
      const x1 = Math.floor(x + w);
      const y1 = Math.floor(y + h);
      for (let py = y0; py < y1; py++) {
        for (let px = x0; px < x1; px++) {
          pixels.set(`${px},${py}`, this.fillStyle);
        }
      }
    },
  };
  return {
    width,
    height,
    style: {},
    isConnected: true,
    _ops: ops,
    _pixels: pixels,
    _ctx: ctx,
    getContext(type) {
      return type === '2d' ? ctx : null;
    },
    fingerprint() {
      return [...pixels.entries()]
        .sort((a, b) => (a[0] < b[0] ? -1 : 1))
        .map(([k, v]) => `${k}=${v}`)
        .join(';');
    },
  };
}

function createMockDOM() {
  class MockClassList {
    constructor(el) { this.el = el; this.set = new Set(); }
    add(...cls) { cls.forEach(c => c && this.set.add(c)); this._sync(); }
    remove(...cls) { cls.forEach(c => this.set.delete(c)); this._sync(); }
    contains(c) { return this.set.has(c); }
    toggle(c, force) {
      const next = force === undefined ? !this.set.has(c) : Boolean(force);
      if (next) this.set.add(c); else this.set.delete(c);
      this._sync();
      return next;
    }
    _sync() { this.el._className = [...this.set].join(' '); }
    _fromString(str) {
      this.set = new Set(String(str || '').split(/\s+/).filter(Boolean));
    }
  }

  class MockElement {
    constructor(tagName) {
      this.tagName = String(tagName || 'div').toUpperCase();
      this.children = [];
      this.parentNode = null;
      this.attributes = new Map();
      this.dataset = {};
      this.style = {
        setProperty(k, v) { this[k] = v; },
      };
      this.listeners = new Map();
      this._className = '';
      this.classList = new MockClassList(this);
      this._innerHTML = '';
      this.textContent = '';
      this.id = '';
      this.type = '';
      this.rel = '';
      this.href = '';
      this.tabIndex = -1;
      if (this.tagName === 'CANVAS') {
        const mc = createMockCanvas(64, 64);
        this.width = mc.width;
        this.height = mc.height;
        this._mockCanvas = mc;
      }
    }
    get isConnected() {
      let cur = this;
      while (cur) {
        if (cur === doc.body || cur === doc.head || cur === doc.documentElement) return true;
        cur = cur.parentNode;
      }
      return false;
    }
    get className() { return this._className; }
    set className(v) {
      this._className = String(v || '');
      this.classList._fromString(this._className);
    }
    get innerHTML() { return this._innerHTML; }
    set innerHTML(html) {
      this._innerHTML = String(html || '');
      this.children = [];
      // Parse minimal structural tags needed by queries ([data-role], [data-cat], [data-filter], .px-reset-btn)
      const tagRe = /<(div|button|span|article|header|section|p|strong|blockquote|canvas)([^>]*)>/gi;
      let m;
      while ((m = tagRe.exec(this._innerHTML)) !== null) {
        const tag = m[1];
        const attrs = m[2] || '';
        const child = new MockElement(tag);
        const classMatch = attrs.match(/\bclass="([^"]*)"/i);
        if (classMatch) child.className = classMatch[1];
        const idMatch = attrs.match(/\bid="([^"]*)"/i);
        if (idMatch) child.id = idMatch[1];
        const dataRe = /\bdata-([a-z0-9-]+)="([^"]*)"/gi;
        let dm;
        while ((dm = dataRe.exec(attrs)) !== null) {
          const camel = dm[1].replace(/-([a-z])/g, (_, ch) => ch.toUpperCase());
          child.dataset[camel] = dm[2];
          child.attributes.set(`data-${dm[1]}`, dm[2]);
        }
        this.appendChild(child);
      }
    }
    getContext(type) {
      return this._mockCanvas ? this._mockCanvas.getContext(type) : null;
    }
    appendChild(child) {
      if (!child) return child;
      child.parentNode = this;
      this.children.push(child);
      return child;
    }
    remove() {
      if (!this.parentNode) return;
      const idx = this.parentNode.children.indexOf(this);
      if (idx >= 0) this.parentNode.children.splice(idx, 1);
      this.parentNode = null;
    }
    setAttribute(k, v) {
      this.attributes.set(k, String(v));
      if (k === 'id') this.id = String(v);
      if (k === 'class') this.className = String(v);
    }
    getAttribute(k) { return this.attributes.get(k) ?? null; }
    addEventListener(type, fn) {
      if (!this.listeners.has(type)) this.listeners.set(type, new Set());
      this.listeners.get(type).add(fn);
    }
    removeEventListener(type, fn) {
      this.listeners.get(type)?.delete(fn);
    }
    dispatchEvent(ev) {
      const event = { target: this, preventDefault() {}, stopPropagation() {}, ...ev };
      for (const fn of [...(this.listeners.get(event.type) || [])]) fn(event);
    }
    click() { this.dispatchEvent({ type: 'click', target: this }); }
    _matches(sel) {
      if (sel.startsWith('#')) return this.id === sel.slice(1);
      if (sel.startsWith('.')) return this.classList.contains(sel.slice(1));
      const attrVal = sel.match(/^\[([a-z0-9-]+)="([^"]+)"\]$/i);
      if (attrVal) return this.attributes.get(attrVal[1]) === attrVal[2];
      const attrHas = sel.match(/^\[([a-z0-9-]+)\]$/i);
      if (attrHas) return this.attributes.has(attrHas[1]);
      return this.tagName.toLowerCase() === sel.toLowerCase();
    }
    querySelectorAll(sel) {
      const out = [];
      const walk = node => {
        for (const ch of node.children) {
          if (ch._matches(sel)) out.push(ch);
          walk(ch);
        }
      };
      walk(this);
      return out;
    }
    querySelector(sel) { return this.querySelectorAll(sel)[0] || null; }
  }

  const docListeners = new Map();
  const doc = {
    hidden: false,
    documentElement: new MockElement('html'),
    head: new MockElement('head'),
    body: new MockElement('body'),
    createElement(tag) { return new MockElement(tag); },
    getElementById(id) {
      const search = node => {
        if (node.id === id) return node;
        for (const ch of node.children) {
          const hit = search(ch);
          if (hit) return hit;
        }
        return null;
      };
      return search(doc.head) || search(doc.body) || null;
    },
    addEventListener(type, fn) {
      if (!docListeners.has(type)) docListeners.set(type, new Set());
      docListeners.get(type).add(fn);
    },
    removeEventListener(type, fn) {
      docListeners.get(type)?.delete(fn);
    },
    dispatchEvent(ev) {
      const event = { preventDefault() {}, ...ev };
      for (const fn of [...(docListeners.get(event.type) || [])]) fn(event);
    },
  };
  doc.documentElement.appendChild(doc.head);
  doc.documentElement.appendChild(doc.body);
  return doc;
}

// ---------------------------------------------------------------------------
// Test Runner
// ---------------------------------------------------------------------------
let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log(`  ✓ ${name}`);
}

console.log('Running pixel-medals test suite...\n');

// 1. Frozen 38 PIXEL_MEDAL_IDS check
test('PIXEL_MEDAL_IDS contains all 38 exact frozen IDs with zero duplicates', () => {
  const expected = [
    'red_badge', 'twenty_three_card', 'yellow_chips', 'justinian_crown',
    'spring_mtn_ramen', 'stopwatch_480', 'rain_gas_ten', 'cracked_redline',
    'crown_taipei', 'crown_barcelona', 'crown_trident', 'grand_slam_bracelet',
    'pier_fish_taco', 'black_card_2999', 'broken_rod_dict', 'assyrian_bull_3x',
    'crt_foia_8841', 'blood_clock_12_3', 'brass_ledger_lock', 'white_civic_dawn',
    'ice_spade_throne', 'beijing_boarding_pass',
    'spark_chips', 'gold_pot_50bb', 'jester_72_bluff', 'flaming_72',
    'royal_quads_fan', 'golden_soul_eye', 'ash_phoenix', 'neon_kraken_squid',
    'tourney_pennant', 'seven_gem_star', 'wax_seal_s', 'golden_abacus',
    'holo_pyramid_36', 'midnight_odds_mug',
    'locked_secret', 'rank_crest',
  ];
  assert.equal(PIXEL_MEDAL_IDS.length, 38);
  assert.equal(new Set(PIXEL_MEDAL_IDS).size, 38);
  assert.deepEqual([...PIXEL_MEDAL_IDS], expected);
});

// 2. Every single one of the 38 IDs renders non-empty and unique crisp pixel art
test('drawPixelMedal renders non-empty distinct crisp pixel patterns for all 38 IDs', () => {
  const fingerprints = new Map();
  for (const id of PIXEL_MEDAL_IDS) {
    const canvas = createMockCanvas(64, 64);
    const res = drawPixelMedal(canvas, id, { tier: 'gold', locked: false, secret: false, frame: 0, scale: 2 });
    assert.ok(res, `drawPixelMedal returned null for ${id}`);
    assert.equal(res.width, 64);
    assert.equal(res.height, 64);
    assert.equal(canvas._ctx.imageSmoothingEnabled, false, `imageSmoothingEnabled must be false for ${id}`);
    assert.ok(res.pixelCount > 350, `Expected >350 logical pixels for ${id}, got ${res.pixelCount}`);
    const fp = canvas.fingerprint();
    assert.ok(!fingerprints.has(fp), `Duplicate pixel art detected between ${fingerprints.get(fp)} and ${id}`);
    fingerprints.set(fp, id);
  }
  assert.equal(fingerprints.size, 38);
});

// 3. 5 Distinct Tiered Bezels & 5× integer scaling
test('All 5 tiers (bronze, silver, gold, diamond, prismatic) render distinct bezels and support 5x scale', () => {
  const tiers = ['bronze', 'silver', 'gold', 'diamond', 'prismatic'];
  const tierFps = new Set();
  for (const tier of tiers) {
    const c2 = createMockCanvas(64, 64);
    drawPixelMedal(c2, 'grand_slam_bracelet', { tier, frame: 2, scale: 2 });
    tierFps.add(c2.fingerprint());

    const c5 = createMockCanvas(160, 160);
    const res5 = drawPixelMedal(c5, 'grand_slam_bracelet', { tier, frame: 2, scale: 5 });
    assert.equal(res5.width, 160);
    assert.equal(res5.height, 160);
    assert.equal(c5.width, 160);
    assert.equal(c5.height, 160);
  }
  assert.equal(tierFps.size, 5, 'All 5 tiers must produce visually distinct pixel bezels');
});

// 4. Stepped animations change frames cleanly on prismatic/diamond/gold/animated sprites
test('Stepped animation frames produce dynamic glint, sparkle, and prismatic palette shifts', () => {
  for (const [id, tier] of [['grand_slam_bracelet', 'prismatic'], ['crown_trident', 'diamond'], ['flaming_72', 'gold']]) {
    const c0 = createMockCanvas(64, 64);
    const c4 = createMockCanvas(64, 64);
    drawPixelMedal(c0, id, { tier, frame: 0, scale: 2 });
    drawPixelMedal(c4, id, { tier, frame: 4, scale: 2 });
    assert.notEqual(c0.fingerprint(), c4.fingerprint(), `${id} (${tier}) should animate across frames`);
  }
});

// 5. Locked & secret rendering protects spoilers and dims uncollected icons
test('Locked secret medals render locked_secret padlock and unlocked differs from locked pewter', () => {
  const unlocked = createMockCanvas(64, 64);
  const lockedNormal = createMockCanvas(64, 64);
  const lockedSecretA = createMockCanvas(64, 64);
  const lockedSecretB = createMockCanvas(64, 64);

  drawPixelMedal(unlocked, 'blood_clock_12_3', { tier: 'diamond', locked: false, secret: true, scale: 2 });
  drawPixelMedal(lockedNormal, 'blood_clock_12_3', { tier: 'diamond', locked: true, secret: false, scale: 2 });
  drawPixelMedal(lockedSecretA, 'blood_clock_12_3', { tier: 'diamond', locked: true, secret: true, scale: 2 });
  drawPixelMedal(lockedSecretB, 'white_civic_dawn', { tier: 'diamond', locked: true, secret: true, scale: 2 });

  assert.notEqual(unlocked.fingerprint(), lockedNormal.fingerprint());
  assert.notEqual(lockedNormal.fingerprint(), lockedSecretA.fingerprint());
  assert.equal(lockedSecretA.fingerprint(), lockedSecretB.fingerprint(), 'Locked secret icons of same tier must match locked_secret without leaking icon');
});

// 6. DOM & UI Component Integration Tests
const mockDoc = createMockDOM();
globalThis.document = mockDoc;

const sampleItems = PIXEL_MEDAL_IDS.slice(0, 36).map((iconId, idx) => {
  const category = idx < 12 ? 'story' : idx < 22 ? 'mystery' : idx < 30 ? 'poker' : 'gauntlet';
  const tiers = ['bronze', 'silver', 'gold', 'diamond', 'prismatic'];
  const tier = tiers[idx % tiers.length];
  const unlocked = idx % 2 === 0;
  const secret = idx % 7 === 0;
  return {
    id: `ach_${iconId}`,
    iconId,
    displayIconId: (!unlocked && secret) ? 'locked_secret' : iconId,
    category,
    tier,
    points: { bronze: 10, silver: 25, gold: 50, diamond: 100, prismatic: 200 }[tier],
    unlocked,
    unlockedAt: unlocked ? Date.UTC(2026, 4, 10 + (idx % 15)) : null,
    unlockedStageId: unlocked ? '2-3' : null,
    displayTitle: (!unlocked && secret) ? '？？？ · 隐藏奖牌' : `勋章 · ${iconId}`,
    displaySubtitle: (!unlocked && secret) ? '继续推进生涯或探索暗线后揭晓' : `测试副标题 ${idx + 1}`,
    displayFlavor: (!unlocked && secret) ? '有些真相只留在尚未翻开的河牌之后。' : '公路尽头总有一盏没熄灭的牌室灯。',
    conditionHint: '完成对应挑战解锁',
    secret,
    progress: idx === 33 ? { current: 11, max: 18 } : null,
  };
});

const sampleSummary = {
  total: 36,
  unlockedCount: sampleItems.filter(x => x.unlocked).length,
  points: sampleItems.filter(x => x.unlocked).reduce((s, x) => s + x.points, 0),
  maxPoints: sampleItems.reduce((s, x) => s + x.points, 0),
  pct: 50,
  rankTitle: '赌城职业常客',
  rankTier: 'gold',
  byCategory: {
    story: { id: 'story', label: '公路生涯', total: 12, unlocked: 6 },
    mystery: { id: 'mystery', label: '暗线抉择', total: 10, unlocked: 5 },
    poker: { id: 'poker', label: '牌桌神技', total: 8, unlocked: 4 },
    gauntlet: { id: 'gauntlet', label: '试炼殿堂', total: 6, unlocked: 3 },
  },
  items: sampleItems,
};

test('ensurePixelAchievementStyles idempotently injects pixel-achievements.css link', () => {
  const l1 = ensurePixelAchievementStyles();
  const l2 = ensurePixelAchievementStyles();
  assert.ok(l1);
  assert.equal(l1, l2);
  assert.equal(l1.id, 'pixelAchievementStyles');
  assert.equal(l1.rel, 'stylesheet');
  assert.equal(l1.href, 'css/pixel-achievements.css');
  assert.equal(mockDoc.head.children.filter(c => c.id === 'pixelAchievementStyles').length, 1);
});

test('createPixelMedalElement renders crisp canvas and handles click inspect callback', () => {
  let inspected = null;
  const el = createPixelMedalElement(sampleItems[0], {
    size: 64,
    animated: false,
    interactive: true,
    onInspect: it => { inspected = it; },
  });
  assert.ok(el);
  assert.equal(el.tagName, 'BUTTON');
  const canvas = el.querySelector('canvas');
  assert.ok(canvas);
  assert.equal(canvas.width, 64);
  assert.equal(canvas.height, 64);
  el.click();
  assert.equal(inspected?.id, sampleItems[0].id);
});

test('renderAchievementShowcase mounts collector header, filters, and all 36 medal cards', () => {
  const root = mockDoc.createElement('div');
  mockDoc.body.appendChild(root);
  const sounds = [];
  const api = renderAchievementShowcase(root, sampleSummary, {
    sound: { play: (name, opts) => sounds.push([name, opts]) },
  });
  assert.ok(api?.element);
  assert.equal(root.querySelectorAll('.px-medal-card').length, 36);
  assert.equal(root.querySelectorAll('[data-cat]').length, 5);
  assert.equal(root.querySelectorAll('[data-filter]').length, 3);

  // Category filter to poker (8 cards)
  api.setCategory('poker');
  assert.equal(root.querySelectorAll('.px-medal-card').length, 8);

  // Lock filter to unlocked (4 poker unlocked)
  api.setFilter('unlocked');
  assert.equal(root.querySelectorAll('.px-medal-card').length, 4);

  // Clicking a card opens #pxMedalInspector
  root.querySelector('.px-medal-card').click();
  const inspector = mockDoc.getElementById('pxMedalInspector');
  assert.ok(inspector, 'Clicking medal card should open #pxMedalInspector');
  assert.ok(sounds.some(([name]) => name === 'button'));

  // Escape closes #pxMedalInspector
  mockDoc.dispatchEvent({ type: 'keydown', key: 'Escape' });
  assert.equal(mockDoc.getElementById('pxMedalInspector'), null);
});

test('renderCompactMedalShelf renders curated shelf up to limit and triggers onOpenFullShowcase', () => {
  const root = mockDoc.createElement('div');
  mockDoc.body.appendChild(root);
  let openedFull = false;
  const res = renderCompactMedalShelf(root, sampleSummary, {
    limit: 12,
    onOpenFullShowcase: () => { openedFull = true; },
  });
  assert.equal(res.shownCount, 12);
  assert.equal(root.querySelectorAll('.px-compact-tile').length, 12);
  root.querySelector('[data-role="open-all"]').click();
  assert.equal(openedFull, true);
});

test('openMedalInspector mounts 5x (160x160) pedestal modal and closes via close button & backdrop', () => {
  const handle = openMedalInspector(sampleItems[11]);
  assert.ok(handle?.element);
  const modal = mockDoc.getElementById('pxMedalInspector');
  assert.ok(modal);
  const canvas = modal.querySelector('canvas');
  assert.ok(canvas);
  assert.equal(canvas.width, 160);
  assert.equal(canvas.height, 160);

  // Backdrop click dismisses
  modal.dispatchEvent({ type: 'click', target: modal });
  assert.equal(mockDoc.getElementById('pxMedalInspector'), null);

  // Re-open and close via close button
  openMedalInspector(sampleItems[4]);
  const modal2 = mockDoc.getElementById('pxMedalInspector');
  assert.ok(modal2);
  modal2.querySelector('[data-role="close"]').click();
  assert.equal(mockDoc.getElementById('pxMedalInspector'), null);
});

test('showAchievementUnlockToast mounts #pxAchToastHost (topmost z-index 9000, pointer-events none) and respects reduced-motion', () => {
  const sounds = [];
  mockDoc.body.classList.add('reduced-motion');
  const queued = showAchievementUnlockToast([
    { achievement: sampleItems[11], record: { unlockedAt: Date.now(), stageId: '5-4' } },
    sampleItems[25],
  ], {
    sound: { play: (name, opts) => sounds.push([name, opts]) },
  });

  assert.equal(queued.length, 2);
  const host = mockDoc.getElementById('pxAchToastHost');
  assert.ok(host);
  assert.equal(host.style.zIndex, '9000');
  assert.equal(host.style.pointerEvents, 'none');
  const toast = host.querySelector('.px-ach-toast');
  assert.ok(toast);
  assert.equal(toast.style.pointerEvents, 'auto');
  assert.ok(toast.classList.contains('is-reduced'));
  assert.ok(sounds.some(([name, opts]) => name === 'medal_unlock' && opts?.tier === sampleItems[11].tier));

  // Dismissing first advances queue cleanly to second toast
  toast.querySelector('[data-role="dismiss"]').click();
  const nextToast = host.querySelector('.px-ach-toast');
  assert.ok(nextToast, 'Second queued toast should appear after first is dismissed');
  nextToast.querySelector('[data-role="dismiss"]').click();
  assert.equal(host.querySelector('.px-ach-toast'), null);
  mockDoc.body.classList.remove('reduced-motion');
});

// 7. Strict Zero-Spoiler Audit on owned files
test('Zero banned spoiler tokens exist in pixel-medals.mjs or pixel-achievements.css', () => {
  const banned = [
    /\bsora\b/i,
    /\belena\b/i,
    /35mm/i,
    /\bvictor\b/i,
    /\bmarcus\b/i,
    /伙牌/,
    /死张/,
    /穆赫兰/,
    /Mulholland/i,
    /比佛利/,
    /Beverly/i,
    /开曼/,
    /Cayman/i,
    /Vespera/i,
    /长焦/,
    /杀猪/,
    /白手套/,
    /套壳/,
    /洗钱/,
  ];
  const files = [
    path.join(ROOT, 'web/ui/pixel-medals.mjs'),
    path.join(ROOT, 'web/css/pixel-achievements.css'),
  ];
  for (const file of files) {
    const text = fs.readFileSync(file, 'utf8');
    for (const rx of banned) {
      assert.equal(rx.test(text), false, `Forbidden spoiler regex ${rx} matched in ${path.basename(file)}`);
    }
  }
});

console.log(`\nAll ${passed} pixel-medals tests passed!\n`);
