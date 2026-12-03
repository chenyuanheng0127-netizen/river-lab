// The commemorative-chip cabinet (web/ui/chips.mjs): every achievement has a chip, and a chip that is still sealed
// gives away nothing about what it commemorates.
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { ACHIEVEMENTS, ACHIEVEMENT_BY_ID, getAchievementSummary } from '../web/core/achievements.mjs';
import {
  CHIP_TIERS, CHIP_TIER_ORDER, CHIP_CATEGORY_ORDER, CHIP_MARKS,
  normalizeChipItem, normalizeChipSummary, chipSVG, blankChipSVG,
} from '../web/ui/chips.mjs';

const fresh = () => normalizeChipSummary(getAchievementSummary({ career: {} }));
const award = id => normalizeChipItem({ achievement: ACHIEVEMENT_BY_ID[id], record: { at: 1700000000000, stageId: '1-1' } });

test('every achievement has exactly one chip mark, and no mark is spare or shared', () => {
  const ids = ACHIEVEMENTS.map(a => a.id);
  assert.equal(ids.length, 36);
  assert.deepEqual(Object.keys(CHIP_MARKS).sort(), [...ids].sort());
  const marks = Object.values(CHIP_MARKS);
  assert.equal(new Set(marks).size, marks.length, 'two chips carry the same inlay');
  for (const [id, mark] of Object.entries(CHIP_MARKS)) {
    const n = [...mark].length;
    assert.ok(n >= 1 && n <= 4, `${id}: an inlay holds one to four characters, got "${mark}"`);
  }
});

test('tiers map onto real denominations in rising order, and every achievement lands on one', () => {
  assert.deepEqual(Object.keys(CHIP_TIERS), [...CHIP_TIER_ORDER]);
  const faces = CHIP_TIER_ORDER.map(t => CHIP_TIERS[t].face);
  assert.deepEqual(faces, [...faces].sort((a, b) => a - b));
  assert.equal(new Set(faces).size, faces.length);
  for (const a of ACHIEVEMENTS) {
    assert.ok(CHIP_TIERS[a.tier], `${a.id}: unknown tier ${a.tier}`);
    assert.ok(CHIP_CATEGORY_ORDER.includes(a.category), `${a.id}: unknown category ${a.category}`);
  }
});

test('a fresh cabinet is 36 empty wells sorted into four trays', () => {
  const s = fresh();
  assert.equal(s.total, 36);
  assert.equal(s.owned, 0);
  assert.equal(s.value, 0);
  assert.equal(s.maxValue, ACHIEVEMENTS.reduce((sum, a) => sum + a.points, 0));
  assert.equal(CHIP_CATEGORY_ORDER.reduce((n, c) => n + s.byCategory[c].total, 0), 36);
  assert.equal(CHIP_TIER_ORDER.reduce((n, t) => n + s.byTier[t].total, 0), 36);
  for (const item of s.items) {
    assert.equal(item.unlocked, false);
    assert.match(chipSVG(item), /data-chip-state="(out|sealed)"/);
  }
});

test('a sealed chip leaks nothing: no name, no text, no mark, no progress, and all sealed wells of a tier look alike', () => {
  const secrets = ACHIEVEMENTS.filter(a => a.secret);
  assert.ok(secrets.length >= 1);
  const s = fresh();
  const drawn = new Map();
  for (const a of secrets) {
    const item = s.items.find(x => x.id === a.id);
    assert.equal(item.sealed, true);
    assert.equal(item.mark, '');
    assert.equal(item.title, '未揭晓');
    assert.equal(item.subtitle, '');
    assert.equal(item.condition, '');
    assert.equal(item.progress, null);
    const svg = chipSVG(item);
    assert.match(svg, /data-chip-state="sealed"/);
    for (const secretText of [a.title, a.subtitle, a.flavor, CHIP_MARKS[a.id], a.id]) {
      if (secretText && String(secretText).length > 1) assert.ok(!svg.includes(String(secretText)), `${a.id}: the sealed well shows "${secretText}"`);
    }
    const flat = JSON.stringify(item);
    for (const secretText of [a.title, a.subtitle, a.flavor, a.conditionHint]) {
      if (secretText) assert.ok(!flat.includes(String(secretText)), `${a.id}: the sealed item still carries "${secretText}"`);
    }
    drawn.set(item.tier, (drawn.get(item.tier) || new Set()).add(svg));
  }
  for (const [tier, set] of drawn) assert.equal(set.size, 1, `sealed ${tier} wells can be told apart`);
});

test('an awarded chip shows its inlay, its denomination and when it was won', () => {
  for (const a of ACHIEVEMENTS) {
    const item = award(a.id);
    assert.equal(item.unlocked, true);
    assert.equal(item.sealed, false);
    assert.equal(item.mark, CHIP_MARKS[a.id]);
    assert.equal(item.title, a.title);
    assert.equal(item.face, CHIP_TIERS[a.tier].face);
    assert.equal(item.unlockedAt, 1700000000000);
    const svg = chipSVG(item);
    assert.match(svg, /data-chip-state="in"/);
    assert.ok(svg.includes(`data-chip-tier="${a.tier}"`));
    assert.ok(svg.includes('>' + CHIP_MARKS[a.id].replace(/&/g, '&amp;')) || svg.includes(CHIP_MARKS[a.id]), `${a.id}: inlay missing from the chip face`);
  }
});

test('garbage in, nothing out', () => {
  assert.equal(normalizeChipItem(null), null);
  assert.equal(chipSVG(undefined), '');
  assert.equal(normalizeChipItem({ id: 'x', tier: 'nope', category: 'nope' }).tier, 'bronze');
  assert.match(blankChipSVG('not-a-tier'), /data-chip-tier="bronze"/);
  const s = normalizeChipSummary(null);
  assert.equal(s.total, 0);
  assert.equal(s.owned, 0);
});

test('the cabinet source names no one and no place from the story', async () => {
  const SPOILERS = [/\bsora\b/i, /\belena\b/i, /35mm/i, /\bvictor\b/i, /\bmarcus\b/i, /伙牌/, /死张/, /穆赫兰/, /Mulholland/i, /比佛利/, /Beverly/i, /开曼/, /Cayman/i, /Vespera/i, /长焦/, /杀猪/, /白手套/, /套壳/, /洗钱/];
  for (const file of ['web/ui/chips.mjs', 'web/css/chips.css']) {
    const text = await readFile(new URL(`../${file}`, import.meta.url), 'utf8');
    for (const re of SPOILERS) assert.ok(!re.test(text), `${file} mentions ${re}`);
  }
});
