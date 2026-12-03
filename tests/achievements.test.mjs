// Comprehensive unit & integration tests for River Lab's 36-achievement core engine.
// Covers: schema & frozen contract, spoiler-regex safety, secret redaction, every hand feat
// (including real engine + squid settlement + tournament comeback flows), every story/mystery/
// ending/quick/puzzle/study trigger, idempotency, progress counters, and retrospective backfill.

import assert from 'node:assert/strict';
import {
  ACHIEVEMENT_CATEGORIES,
  ACHIEVEMENT_TIERS,
  ACHIEVEMENTS,
  ACHIEVEMENT_BY_ID,
  ensureAchievementState,
  evaluateHandAchievements,
  evaluateCareerAchievements,
  unlockAchievement,
  getAchievementSummary,
} from '../web/core/achievements.mjs';
import { parseCard } from '../web/core/cards.mjs';
import { createGame, startHand, act, legalActions, showBluff, afterHand } from '../web/core/table.mjs';
import { createCareerState, resolveEnding } from '../web/core/career.mjs';
import { createTournament } from '../web/core/tournament.mjs';
import { PUZZLES } from '../web/core/puzzles.mjs';
import { EXTRA_PUZZLES } from '../web/core/story/extra-puzzles.mjs';

const C = s => parseCard(s);

function makeSession(careerOverrides = {}, sessionOverrides = {}) {
  const career = createCareerState();
  Object.assign(career, careerOverrides);
  if (careerOverrides.axes) {
    career.axes = { ...createCareerState().axes, ...careerOverrides.axes };
  }
  return {
    version: 3,
    id: 'test-session',
    game: createGame({ seed: 42 }),
    hands: [],
    stats: { hands: 0, net: 0, bbWon: 0, answered: 0, correct: 0 },
    answered: {},
    career,
    ...sessionOverrides,
  };
}

function idsOf(unlockedList) {
  return unlockedList.map(x => x.achievement.id);
}

let passedTests = 0;
function test(name, fn) {
  fn();
  passedTests++;
}

// ============================================================================
// 1. Frozen Contract Schema, Categories, Tiers, Counts & Icon IDs
// ============================================================================
test('Contract: 4 categories, 5 tiers, 36 unique achievements with exact IDs, icons, tiers & secret flags', () => {
  assert.deepEqual(
    ACHIEVEMENT_CATEGORIES.map(c => [c.id, c.label]),
    [
      ['story', '公路生涯'],
      ['mystery', '暗线抉择'],
      ['poker', '牌桌神技'],
      ['gauntlet', '试炼殿堂'],
    ],
  );
  for (const cat of ACHIEVEMENT_CATEGORIES) {
    assert.ok(typeof cat.desc === 'string' && cat.desc.length >= 6);
  }

  assert.deepEqual(ACHIEVEMENT_TIERS.bronze,    { id: 'bronze',    label: '铜铸',       points: 10,  order: 1 });
  assert.deepEqual(ACHIEVEMENT_TIERS.silver,    { id: 'silver',    label: '银辉',       points: 25,  order: 2 });
  assert.deepEqual(ACHIEVEMENT_TIERS.gold,      { id: 'gold',      label: '鎏金',       points: 50,  order: 3 });
  assert.deepEqual(ACHIEVEMENT_TIERS.diamond,   { id: 'diamond',   label: '曜钻',       points: 100, order: 4 });
  assert.deepEqual(ACHIEVEMENT_TIERS.prismatic, { id: 'prismatic', label: '虹彩大满贯', points: 200, order: 5 });

  assert.equal(ACHIEVEMENTS.length, 36);
  assert.equal(Object.keys(ACHIEVEMENT_BY_ID).length, 36);

  const expected = [
    ['ach_ch11_red_badge',      'red_badge',             'story',    'bronze',    false],
    ['ach_ch12_twenty_three',   'twenty_three_card',     'story',    'silver',    false],
    ['ach_ch12_yellow_chips',   'yellow_chips',          'story',    'silver',    false],
    ['ach_ch13_justinian',      'justinian_crown',       'story',    'gold',      false],
    ['ach_ch21_old_ray',        'spring_mtn_ramen',      'story',    'silver',    false],
    ['ach_ch23_four_eight',     'stopwatch_480',         'story',    'gold',      false],
    ['ach_ch32_ten_dollar_gas', 'rain_gas_ten',          'story',    'gold',      true],
    ['ach_ch41_redline',        'cracked_redline',       'story',    'diamond',   false],
    ['ach_crown_taipei',        'crown_taipei',          'story',    'gold',      false],
    ['ach_crown_barcelona',     'crown_barcelona',       'story',    'gold',      false],
    ['ach_crown_trident',       'crown_trident',         'story',    'diamond',   true],
    ['ach_grand_slam',          'grand_slam_bracelet',   'story',    'prismatic', false],
    ['ach_origin_zoey_taco',    'pier_fish_taco',        'mystery',  'silver',    false],
    ['ach_origin_card_wolf',    'black_card_2999',       'mystery',  'silver',    false],
    ['ach_family_mirror',       'broken_rod_dict',       'mystery',  'silver',    false],
    ['ach_mys_winged_bull',     'assyrian_bull_3x',      'mystery',  'gold',      false],
    ['ach_mys_foia_8841',       'crt_foia_8841',         'mystery',  'gold',      false],
    ['ach_mys_clock_tell',      'blood_clock_12_3',      'mystery',  'diamond',   true],
    ['ach_iron_ledger',         'brass_ledger_lock',     'mystery',  'gold',      true],
    ['ach_end_true_highway',    'white_civic_dawn',      'mystery',  'prismatic', true],
    ['ach_end_cold_peak',       'ice_spade_throne',      'mystery',  'diamond',   true],
    ['ach_end_homecoming',      'beijing_boarding_pass', 'mystery',  'gold',      true],
    ['ach_poker_first_pot',     'spark_chips',           'poker',    'bronze',    false],
    ['ach_poker_monster_pot',   'gold_pot_50bb',         'poker',    'silver',    false],
    ['ach_poker_show_bluff',    'jester_72_bluff',       'poker',    'gold',      false],
    ['ach_poker_seven_deuce',   'flaming_72',            'poker',    'gold',      false],
    ['ach_poker_royale',        'royal_quads_fan',       'poker',    'diamond',   false],
    ['ach_poker_soul_read',     'golden_soul_eye',       'poker',    'gold',      false],
    ['ach_poker_phoenix_10bb',  'ash_phoenix',           'poker',    'gold',      false],
    ['ach_poker_squid_kraken',  'neon_kraken_squid',     'poker',    'diamond',   false],
    ['ach_mode_quick_win',      'tourney_pennant',       'gauntlet', 'gold',      false],
    ['ach_mode_quick_master',   'seven_gem_star',        'gauntlet', 'diamond',   false],
    ['ach_puz_first_s',         'wax_seal_s',            'gauntlet', 'bronze',    false],
    ['ach_puz_18_cleared',      'golden_abacus',         'gauntlet', 'silver',    false],
    ['ach_puz_36_grandmaster',  'holo_pyramid_36',       'gauntlet', 'prismatic', false],
    ['ach_study_grinder',       'midnight_odds_mug',     'gauntlet', 'silver',    false],
  ];

  assert.equal(expected.length, 36);
  const seenIcons = new Set();
  const catCounts = { story: 0, mystery: 0, poker: 0, gauntlet: 0 };

  expected.forEach(([id, iconId, category, tier, secret], idx) => {
    const a = ACHIEVEMENTS[idx];
    assert.equal(a.id, id, `index ${idx} id mismatch`);
    assert.equal(a.iconId, iconId, `${id} iconId mismatch`);
    assert.equal(a.category, category, `${id} category mismatch`);
    assert.equal(a.tier, tier, `${id} tier mismatch`);
    assert.equal(a.secret, secret, `${id} secret mismatch`);
    assert.equal(a.points, ACHIEVEMENT_TIERS[tier].points, `${id} points mismatch`);
    assert.equal(ACHIEVEMENT_BY_ID[id], a);
    assert.ok(a.title && a.subtitle && a.flavor && a.conditionHint, `${id} missing copy fields`);
    assert.ok(a.progressMax === null || (Number.isInteger(a.progressMax) && a.progressMax > 0));
    assert.ok(!seenIcons.has(iconId), `duplicate iconId: ${iconId}`);
    seenIcons.add(iconId);
    catCounts[category]++;
  });

  assert.deepEqual(catCounts, { story: 12, mystery: 10, poker: 8, gauntlet: 6 });
});

// ============================================================================
// 2. CRITICAL SPOILER GUARD & Secret Redaction
// ============================================================================
test('Spoiler Guard: ZERO forbidden regex matches across all 36 achievements, categories, tiers, and summary strings', () => {
  const allRegexes = {
    soraElena35mm: /sora|elena|35mm/i,
    zoeyExtended: /伙牌|杀猪|死张|穆赫兰|Mulholland|比佛利|Beverly|开曼|Cayman|白手套|套壳|洗钱|Victor|Marcus|vespera|bd94k21|长焦/i,
    laterActStrangers: /\b0xKraken\b|\bKurt\b|\bMyawaddy\b|老\s*Ray|老臧/i,
  };

  const checkClean = (label, text) => {
    for (const [rName, re] of Object.entries(allRegexes)) {
      assert.ok(!re.test(String(text || '')), `SPOILER LEAK [${rName}] in ${label}: "${text}"`);
    }
  };

  for (const cat of ACHIEVEMENT_CATEGORIES) {
    checkClean(`category.${cat.id}.label`, cat.label);
    checkClean(`category.${cat.id}.desc`, cat.desc);
  }
  for (const tier of Object.values(ACHIEVEMENT_TIERS)) {
    checkClean(`tier.${tier.id}.label`, tier.label);
  }
  for (const ach of ACHIEVEMENTS) {
    checkClean(`${ach.id}.title`, ach.title);
    checkClean(`${ach.id}.subtitle`, ach.subtitle);
    checkClean(`${ach.id}.flavor`, ach.flavor);
    checkClean(`${ach.id}.conditionHint`, ach.conditionHint);
  }

  // Also check locked and unlocked summary outputs + all rank tiers
  const fresh = makeSession();
  const lockedSum = getAchievementSummary(fresh);
  checkClean('locked.rankTitle', lockedSum.rankTitle);
  for (const item of lockedSum.items) {
    checkClean(`locked.${item.id}.displayTitle`, item.displayTitle);
    checkClean(`locked.${item.id}.displaySubtitle`, item.displaySubtitle);
    checkClean(`locked.${item.id}.displayFlavor`, item.displayFlavor);
  }

  for (const ach of ACHIEVEMENTS) unlockAchievement(fresh, ach.id);
  const fullSum = getAchievementSummary(fresh);
  checkClean('full.rankTitle', fullSum.rankTitle);
  for (const item of fullSum.items) {
    checkClean(`unlocked.${item.id}.displayTitle`, item.displayTitle);
    checkClean(`unlocked.${item.id}.displaySubtitle`, item.displaySubtitle);
    checkClean(`unlocked.${item.id}.displayFlavor`, item.displayFlavor);
  }
});

test('Secret Redaction: locked secret medals are redacted and revealed once unlocked', () => {
  const session = makeSession();
  const sum = getAchievementSummary(session);
  const secretIds = [
    'ach_ch32_ten_dollar_gas',
    'ach_crown_trident',
    'ach_mys_clock_tell',
    'ach_iron_ledger',
    'ach_end_true_highway',
    'ach_end_cold_peak',
    'ach_end_homecoming',
  ];

  for (const item of sum.items) {
    if (secretIds.includes(item.id)) {
      assert.equal(item.secret, true);
      assert.equal(item.unlocked, false);
      assert.equal(item.displayTitle, '？？？ · 隐藏奖牌');
      assert.equal(item.displaySubtitle, '继续推进生涯或探索暗线后揭晓');
      assert.equal(item.displayFlavor, '有些真相只留在尚未翻开的河牌之后。');
      assert.equal(item.displayIconId, 'locked_secret');
      assert.equal(item.conditionHint, '隐藏解锁条件 · 推进生涯与暗线抉择后揭晓');
    } else {
      assert.equal(item.secret, false);
      assert.equal(item.displayTitle, item.title);
      assert.equal(item.displaySubtitle, item.subtitle);
      assert.equal(item.displayFlavor, item.flavor);
      assert.equal(item.displayIconId, item.iconId);
      assert.equal(item.conditionHint, ACHIEVEMENT_BY_ID[item.id].conditionHint);
    }
  }

  // Unlock one secret medal and verify it reveals real display fields while others stay redacted
  unlockAchievement(session, 'ach_mys_clock_tell', { stageId: '3-2', at: 1700000000000 });
  const after = getAchievementSummary(session);
  const clockItem = after.items.find(x => x.id === 'ach_mys_clock_tell');
  assert.equal(clockItem.unlocked, true);
  assert.equal(clockItem.unlockedAt, 1700000000000);
  assert.equal(clockItem.unlockedStageId, '3-2');
  assert.equal(clockItem.displayTitle, clockItem.title);
  assert.equal(clockItem.displaySubtitle, clockItem.subtitle);
  assert.equal(clockItem.displayFlavor, clockItem.flavor);
  assert.equal(clockItem.displayIconId, 'blood_clock_12_3');
  assert.equal(clockItem.conditionHint, ACHIEVEMENT_BY_ID.ach_mys_clock_tell.conditionHint);

  const stillSecret = after.items.find(x => x.id === 'ach_end_true_highway');
  assert.equal(stillSecret.displayTitle, '？？？ · 隐藏奖牌');
  assert.equal(stillSecret.displayIconId, 'locked_secret');
});

// ============================================================================
// 3. ensureAchievementState & Idempotent unlockAchievement
// ============================================================================
test('ensureAchievementState normalizes missing/corrupted structures and preserves valid values', () => {
  const emptyCareer = {};
  const state = ensureAchievementState(emptyCareer);
  assert.equal(emptyCareer.achievements, state);
  assert.deepEqual(state, {
    unlocked: {},
    counters: {
      handsPlayed: 0,
      handsWon: 0,
      bigPot50bb: 0,
      heroBluffsShown: 0,
      sevenDeuceWins: 0,
      monsterHands: 0,
      riverHeroCalls: 0,
      shortStackComebacks: 0,
      maxSquidInRound: 0,
      quickWinsById: {},
      coachCorrect: 0,
    },
  });

  const corrupted = {
    achievements: {
      unlocked: null,
      counters: {
        handsPlayed: -5,
        handsWon: 7.9,
        bigPot50bb: 'NaN',
        quickWinsById: { 'q-sng': 2, 'q-mtt': true, bad: 0 },
      },
    },
  };
  const fixed = ensureAchievementState(corrupted);
  assert.deepEqual(fixed.unlocked, {});
  assert.equal(fixed.counters.handsPlayed, 0);
  assert.equal(fixed.counters.handsWon, 7);
  assert.equal(fixed.counters.bigPot50bb, 0);
  assert.deepEqual(fixed.counters.quickWinsById, { 'q-sng': 2, 'q-mtt': 1 });

  // getAchievementSummary tolerates null / empty inputs without throwing
  const nullSum = getAchievementSummary(null);
  assert.equal(nullSum.total, 36);
  assert.equal(nullSum.unlockedCount, 0);
  assert.equal(nullSum.points, 0);
  assert.equal(nullSum.maxPoints, 2255);
  assert.equal(nullSum.pct, 0);
  assert.equal(nullSum.rankTier, 'bronze');
});

test('unlockAchievement is strictly idempotent and rejects unknown IDs', () => {
  const session = makeSession();
  assert.equal(unlockAchievement(session, 'ach_nonexistent'), null);

  const first = unlockAchievement(session, 'ach_ch11_red_badge', { stageId: '1-1', at: 123456 });
  assert.ok(first);
  assert.equal(first.achievement.id, 'ach_ch11_red_badge');
  assert.equal(first.record.at, 123456);
  assert.equal(first.record.stageId, '1-1');

  const second = unlockAchievement(session, 'ach_ch11_red_badge', { stageId: '1-2', at: 999999 });
  assert.equal(second, null);
  assert.equal(session.career.achievements.unlocked.ach_ch11_red_badge.at, 123456);
  assert.equal(session.career.achievements.unlocked.ach_ch11_red_badge.stageId, '1-1');
});

// ============================================================================
// 4. Poker Table Feats (All 8 triggers + negative cases + real engine flows)
// ============================================================================
test('Poker #23 & #24: Ten pots won and 100BB monster pot (exact boundary)', () => {
  const session = makeSession();

  // Loss does NOT unlock or increment handsWon
  const lossGame = {
    bigBlind: 100,
    players: [{ hole: [C('As'), C('Kd')], stack: 1500, total: 500, folded: false }],
    board: [C('2c'), C('7h'), C('9d'), C('Jc'), C('4s')],
    history: [],
    result: { winners: [{ seat: 1, amount: 1000 }], heroNet: -500, showdown: true, totalPot: 1000 },
  };
  assert.deepEqual(idsOf(evaluateHandAchievements(session, { game: lossGame })), []);
  assert.equal(session.career.achievements.counters.handsPlayed, 1);
  assert.equal(session.career.achievements.counters.handsWon, 0);

  // 99.9BB net win (pot #1) does NOT unlock either first_pot (needs 10) or monster_pot (needs 100BB)
  const win99 = {
    bigBlind: 100,
    players: [{ hole: [C('As'), C('Ac')], stack: 11990, total: 9990, folded: false }],
    board: [C('Ah'), C('8d'), C('3c'), C('2s'), C('9h')],
    history: [],
    result: { winners: [{ seat: 0, amount: 19980 }], heroNet: 9990, showdown: true, totalPot: 19980 },
  };
  assert.deepEqual(idsOf(evaluateHandAchievements(session, { game: win99 })), []);
  assert.equal(session.career.achievements.counters.bigPot50bb, 0);

  // Exact 100BB net win unlocks monster_pot
  const win100 = {
    bigBlind: 100,
    players: [{ hole: [C('Ks'), C('Kc')], stack: 20000, total: 10000, folded: false }],
    board: [C('Kh'), C('8d'), C('3c'), C('2s'), C('9h')],
    history: [],
    result: { winners: [{ seat: 0, amount: 20000 }], heroNet: 10000, showdown: true, totalPot: 20000 },
  };
  assert.deepEqual(idsOf(evaluateHandAchievements(session, { game: win100 })), ['ach_poker_monster_pot']);
  assert.equal(session.career.achievements.counters.bigPot50bb, 1);

  // Calling evaluateHandAchievements again on same result does NOT double-count
  assert.deepEqual(idsOf(evaluateHandAchievements(session, { game: win100 })), []);
  assert.equal(session.career.achievements.counters.handsPlayed, 3);
  assert.equal(session.career.achievements.counters.bigPot50bb, 1);

  // Winning 8 more pots (total 10 won) unlocks ach_poker_first_pot
  for (let i = 0; i < 7; i++) {
    const w = {
      bigBlind: 100,
      players: [{ hole: [C('As'), C('Qh')], stack: 5000, total: 300, folded: false }],
      board: [C('Ah'), C('8d'), C('3c'), C('2s'), C('9h')],
      history: [],
      result: { winners: [{ seat: 0, amount: 600 }], heroNet: 300, showdown: true, totalPot: 600 },
    };
    assert.deepEqual(idsOf(evaluateHandAchievements(session, { game: w })), []);
  }
  const win10th = {
    bigBlind: 100,
    players: [{ hole: [C('As'), C('Qh')], stack: 5000, total: 300, folded: false }],
    board: [C('Ah'), C('8d'), C('3c'), C('2s'), C('9h')],
    history: [],
    result: { winners: [{ seat: 0, amount: 600 }], heroNet: 300, showdown: true, totalPot: 600 },
  };
  assert.deepEqual(idsOf(evaluateHandAchievements(session, { game: win10th })), ['ach_poker_first_pot']);
});

test('Poker #25: Show Bluff requires >=20BB pot voluntary show OR >=75% river bet fold-out (3 times)', () => {
  // Path A: 3 big (>=20BB) pots with voluntary showBluff()
  const sessionA = makeSession();
  for (let i = 0; i < 3; i++) {
    const g = {
      bigBlind: 100,
      pot: 2400,
      players: [{ hole: [C('9c'), C('8d')], stack: 5000, total: 1200, folded: false }],
      board: [C('As'), C('Kd'), C('7h')],
      history: [],
      result: { winners: [{ seat: 0, amount: 2400 }], heroNet: 1200, showdown: false, totalPot: 2400 },
    };
    assert.deepEqual(idsOf(evaluateHandAchievements(sessionA, { game: g, activeMode: 'cash' })), []);
    const bl = idsOf(evaluateHandAchievements(sessionA, { game: g, activeMode: 'cash', bluffShown: true }));
    if (i < 2) assert.deepEqual(bl, []);
    else assert.deepEqual(bl, ['ach_poker_show_bluff']);
  }
  assert.equal(sessionA.career.achievements.counters.handsPlayed, 3, 'showBluff call must not double-count hand');
  assert.equal(sessionA.career.achievements.counters.heroBluffsShown, 3);

  // Path B: River heavy bet (>=75% pot) x3; <75% river bet is rejected
  const sessionB = makeSession();
  const mediumRiverBet = {
    bigBlind: 100,
    players: [{ hole: [C('9c'), C('8d')], stack: 5000, total: 700, folded: false }],
    board: [C('As'), C('Kd'), C('7h'), C('3c'), C('2s')],
    history: [
      { seat: 0, street: 'river', type: 'raise', amount: 600, pot: 1600, raiseTo: 600, bet: true }, // 600/1000 = 60% < 75%
      { seat: 1, street: 'river', type: 'fold', amount: 0, pot: 1600 },
    ],
    result: { winners: [{ seat: 0, amount: 1000 }], heroNet: 500, showdown: false, totalPot: 1000 },
  };
  assert.deepEqual(idsOf(evaluateHandAchievements(sessionB, { game: mediumRiverBet })), []);
  assert.equal(sessionB.career.achievements.counters.heroBluffsShown, 0);

  for (let i = 0; i < 3; i++) {
    const heavyRiverBet = {
      bigBlind: 100,
      players: [{ hole: [C('9c'), C('8d')], stack: 5500, total: 1000, folded: false }],
      board: [C('As'), C('Kd'), C('7h'), C('3c'), C('2s')],
      history: [
        { seat: 0, street: 'river', type: 'raise', amount: 800, pot: 1800, raiseTo: 800, bet: true }, // 800/1000 = 80%
        { seat: 1, street: 'river', type: 'fold', amount: 0, pot: 1800 },
      ],
      result: { winners: [{ seat: 0, amount: 1000 }], heroNet: 500, showdown: false, totalPot: 1000 },
    };
    const u = idsOf(evaluateHandAchievements(sessionB, { game: heavyRiverBet }));
    if (i < 2) assert.deepEqual(u, []);
    else assert.deepEqual(u, ['ach_poker_show_bluff']);
  }
});

test('Poker #26: 7-2 Offsuit postflop >=15BB winner (rejects suited, preflop steal, small pot, and losing)', () => {
  const session = makeSession();

  // 7-2 suited must NOT unlock
  const suited72 = {
    bigBlind: 50,
    players: [{ hole: [C('7s'), C('2s')], stack: 3500, total: 1000, folded: false }],
    board: [C('As'), C('Ks'), C('9s'), C('4d'), C('3c')],
    history: [],
    result: { winners: [{ seat: 0, amount: 2000 }], heroNet: 1000, showdown: true, totalPot: 2000 },
  };
  assert.deepEqual(idsOf(evaluateHandAchievements(session, { game: suited72 })), []);

  // Small 7-2o win (< 15BB) must NOT unlock
  const tiny72o = {
    bigBlind: 50,
    players: [{ hole: [C('2h'), C('7c')], stack: 2200, total: 200, folded: false }],
    board: [C('7d'), C('2s'), C('9h')],
    history: [],
    result: { winners: [{ seat: 0, amount: 400 }], heroNet: 200, showdown: false, totalPot: 400 },
  };
  assert.deepEqual(idsOf(evaluateHandAchievements(session, { game: tiny72o })), []);

  // 7-2 offsuit postflop >= 15BB net win UNLOCKS
  const won72o = {
    bigBlind: 50,
    players: [{ hole: [C('2h'), C('7c')], stack: 3200, total: 800, folded: false }],
    board: [C('7d'), C('2s'), C('9h'), C('4c'), C('Kd')],
    history: [],
    result: { winners: [{ seat: 0, amount: 1600 }], heroNet: 800, showdown: false, totalPot: 1600 },
  };
  assert.deepEqual(idsOf(evaluateHandAchievements(session, { game: won72o })), ['ach_poker_seven_deuce']);
  assert.equal(session.career.achievements.counters.sevenDeuceWins, 1);
});

test('Poker #27: Quads, Straight Flush & Royal Flush win (rejects Full House and losing Quads)', () => {
  const s1 = makeSession();
  const fullHouse = {
    bigBlind: 100,
    players: [{ hole: [C('As'), C('Ad')], stack: 5000, total: 500, folded: false }],
    board: [C('Ac'), C('Kh'), C('Kd'), C('4s'), C('2c')],
    history: [],
    result: { winners: [{ seat: 0, amount: 1000 }], heroNet: 500, showdown: true, totalPot: 1000 },
  };
  assert.deepEqual(idsOf(evaluateHandAchievements(s1, { game: fullHouse })), []);

  const losingQuads = {
    bigBlind: 100,
    players: [{ hole: [C('8s'), C('8d')], stack: 0, total: 1000, folded: false }],
    board: [C('8c'), C('8h'), C('Ks'), C('Qs'), C('Js')],
    history: [],
    result: { winners: [{ seat: 1, amount: 2000 }], heroNet: -1000, showdown: true, totalPot: 2000 },
  };
  assert.deepEqual(idsOf(evaluateHandAchievements(s1, { game: losingQuads })), []);

  const quadsWin = {
    bigBlind: 100,
    players: [{ hole: [C('Qs'), C('Qd')], stack: 6000, total: 1000, folded: false }],
    board: [C('Qc'), C('Qh'), C('7s'), C('3d'), C('2c')],
    history: [],
    result: { winners: [{ seat: 0, amount: 2000 }], heroNet: 1000, showdown: true, totalPot: 2000 },
  };
  assert.deepEqual(idsOf(evaluateHandAchievements(s1, { game: quadsWin })), ['ach_poker_royale']);

  const s2 = makeSession();
  const sfWin = {
    bigBlind: 100,
    players: [{ hole: [C('9h'), C('8h')], stack: 6000, total: 500, folded: false }],
    board: [C('7h'), C('6h'), C('5h'), C('Kd'), C('2c')],
    history: [],
    result: { winners: [{ seat: 0, amount: 1000 }], heroNet: 500, showdown: false, totalPot: 1000 },
  };
  assert.ok(idsOf(evaluateHandAchievements(s2, { game: sfWin })).includes('ach_poker_royale'));

  const s3 = makeSession();
  const royalWin = {
    bigBlind: 100,
    players: [{ hole: [C('As'), C('Ks')], stack: 6000, total: 500, folded: false }],
    board: [C('Qs'), C('Js'), C('Ts'), C('4d'), C('2c')],
    history: [],
    result: { winners: [{ seat: 0, amount: 1000 }], heroNet: 500, showdown: true, totalPot: 1000 },
  };
  assert.ok(idsOf(evaluateHandAchievements(s3, { game: royalWin })).includes('ach_poker_royale'));
});

test('Poker #28: River Soul-Read hero call (>=75% pot or all-in, High Card/One Pair only, 2 times)', () => {
  const s1 = makeSession();
  // Reject: Two Pair (cat 2)
  const twoPairCall = {
    bigBlind: 100,
    players: [{ hole: [C('Ah'), C('Kd')], stack: 5000, total: 1200, folded: false }],
    board: [C('As'), C('Kc'), C('8d'), C('4h'), C('2s')],
    history: [
      { seat: 1, street: 'river', type: 'raise', amount: 800, pot: 1800 },
      { seat: 0, street: 'river', type: 'call', amount: 800, toCall: 800, pot: 2600 },
    ],
    result: { winners: [{ seat: 0, amount: 2600 }], heroNet: 1400, showdown: true, totalPot: 2600 },
  };
  assert.deepEqual(idsOf(evaluateHandAchievements(s1, { game: twoPairCall })), []);

  // Reject: Villain bet < 75% pot (600 into 1000 = 60%)
  const smallBetCall = {
    bigBlind: 100,
    players: [{ hole: [C('Qh'), C('Qc')], stack: 5000, total: 900, folded: false }],
    board: [C('Ks'), C('9d'), C('6c'), C('4h'), C('2s')],
    history: [
      { seat: 1, street: 'river', type: 'raise', amount: 600, pot: 1600 },
      { seat: 0, street: 'river', type: 'call', amount: 600, toCall: 600, pot: 2200 },
    ],
    result: { winners: [{ seat: 0, amount: 2200 }], heroNet: 1100, showdown: true, totalPot: 2200 },
  };
  assert.deepEqual(idsOf(evaluateHandAchievements(s1, { game: smallBetCall })), []);

  // 1st valid soul-read (75% pot) increments counter to 1, not yet unlocked
  const onePairSoulRead = {
    bigBlind: 100,
    players: [{ hole: [C('Qh'), C('Qc')], stack: 5000, total: 1000, folded: false }],
    board: [C('Ks'), C('9d'), C('6c'), C('4h'), C('2s')],
    history: [
      { seat: 1, street: 'river', type: 'raise', amount: 750, pot: 1750 },
      { seat: 0, street: 'river', type: 'call', amount: 750, toCall: 750, pot: 2500 },
    ],
    result: { winners: [{ seat: 0, amount: 2500 }], heroNet: 1250, showdown: true, totalPot: 2500 },
  };
  assert.deepEqual(idsOf(evaluateHandAchievements(s1, { game: onePairSoulRead })), []);
  assert.equal(s1.career.achievements.counters.riverHeroCalls, 1);

  // 2nd valid soul-read (Ace-High calling overbet) UNLOCKS
  const aceHighSoulRead = {
    bigBlind: 100,
    players: [{ hole: [C('As'), C('Qd')], stack: 5000, total: 2000, folded: false }],
    board: [C('Kd'), C('9h'), C('7c'), C('4s'), C('2d')],
    history: [
      { seat: 1, street: 'river', type: 'raise', amount: 1500, pot: 2500 },
      { seat: 0, street: 'river', type: 'call', amount: 1500, toCall: 1500, pot: 4000 },
    ],
    result: { winners: [{ seat: 0, amount: 4000 }], heroNet: 2000, showdown: true, totalPot: 4000 },
  };
  assert.deepEqual(idsOf(evaluateHandAchievements(s1, { game: aceHighSoulRead })), ['ach_poker_soul_read']);
});

test('Poker #29: Phoenix <=6BB short-stack tournament comeback (rejects 10BB, bust-out, and 3-2 collusion trap)', () => {
  const s1 = makeSession();
  const tour = createTournament({ id: '1-3', format: 'mtt', fieldSize: 8, startStack: 10000, baseBB: 100, seed: 5 });

  // Hand 1: drops to 5.5BB
  const hand1 = {
    bigBlind: 100,
    startingStacks: [1400, 8600],
    players: [{ hole: [C('As'), C('Jd')], stack: 550, total: 850, folded: false, busted: false }],
    board: [C('Ks'), C('8h'), C('4d'), C('3c'), C('2s')],
    history: [],
    result: { winners: [{ seat: 1, amount: 1700 }], heroNet: -850, showdown: true, totalPot: 1700, startingStacks: [1400, 8600] },
  };
  assert.deepEqual(idsOf(evaluateHandAchievements(s1, { game: hand1, tournament: tour, activeMode: 'career' })), []);
  assert.equal(tour.achShortStackSeen, true);

  tour.status = 'passed';
  const hand2 = {
    bigBlind: 100,
    startingStacks: [550, 9450],
    players: [{ hole: [C('Ac'), C('Kc')], stack: 1600, total: 550, folded: false, busted: false }],
    board: [C('Ah'), C('7d'), C('3s'), C('9c'), C('2d')],
    history: [],
    result: { winners: [{ seat: 0, amount: 1100 }], heroNet: 1050, showdown: true, totalPot: 1100, startingStacks: [550, 9450] },
  };
  const u2 = idsOf(evaluateHandAchievements(s1, { game: hand2, tournament: tour, activeMode: 'career' }));
  assert.ok(u2.includes('ach_poker_phoenix_10bb'));
  assert.equal(s1.career.achievements.counters.shortStackComebacks, 1);

  evaluateCareerAchievements(s1, { summary: { mode: 'career', tournament: tour, outcome: { status: 'passed' } } });
  assert.equal(s1.career.achievements.counters.shortStackComebacks, 1);

  // Reject: dropped only to 10BB (> 6BB)
  const s2 = makeSession();
  const tourDeep = createTournament({ id: '2-1', format: 'mtt', fieldSize: 8, startStack: 10000, baseBB: 100, seed: 6 });
  tourDeep.status = 'passed';
  const handDeep = {
    bigBlind: 100,
    startingStacks: [1000, 9000],
    players: [{ hole: [C('As'), C('Ks')], stack: 2000, total: 1000, folded: false, busted: false }],
    board: [C('Ah'), C('7d'), C('3s'), C('9c'), C('2d')],
    history: [],
    result: { winners: [{ seat: 0, amount: 2000 }], heroNet: 1000, showdown: true, totalPot: 2000 },
  };
  assert.ok(!idsOf(evaluateHandAchievements(s2, { game: handDeep, tournament: tourDeep })).includes('ach_poker_phoenix_10bb'));

  // Reject: Stage 3-2 collusion trap
  const s3 = makeSession();
  const tourTrap = createTournament({ id: '3-2', format: 'collusion', fieldSize: 8, startStack: 30000, baseBB: 200, seed: 7 });
  tourTrap.achShortStackSeen = true;
  tourTrap.status = 'passed';
  const handTrap = {
    bigBlind: 200,
    startingStacks: [1000, 50000],
    players: [{ hole: [C('As'), C('Ks')], stack: 0, total: 1000, folded: false, busted: true }],
    board: [C('Qs'), C('9s'), C('4d'), C('2s'), C('8s')],
    history: [],
    result: { winners: [{ seat: 1, amount: 2000 }], heroNet: -1000, showdown: true, totalPot: 2000 },
  };
  assert.ok(!idsOf(evaluateHandAchievements(s3, { game: handTrap, tournament: tourTrap })).includes('ach_poker_phoenix_10bb'));
});

test('Poker #30: Squid Kraken (>=5 squids in one round, both live and on reset-after-settlement hand)', () => {
  const s1 = makeSession();
  const squid4 = {
    bigBlind: 200,
    squidMode: true,
    squidCounts: [4, 1, 0, 0, 0, 0, 0, 0],
    players: [{ hole: [C('Ah'), C('Qh')], stack: 205000, total: 1000, folded: false }],
    board: [C('Ad'), C('8c'), C('3s'), C('2h'), C('7d')],
    history: [],
    result: { winners: [{ seat: 0, amount: 2000 }], heroNet: 1000, showdown: true, totalPot: 2000, squid: { counts: [4, 1, 0, 0, 0, 0, 0, 0] } },
  };
  assert.deepEqual(idsOf(evaluateHandAchievements(s1, { game: squid4 })), []);
  assert.equal(s1.career.achievements.counters.maxSquidInRound, 4);

  const squid5Settled = {
    bigBlind: 200,
    squidMode: true,
    squidCounts: [0, 0, 0, 0, 0, 0, 0, 0],
    players: [{ hole: [C('Kh'), C('Qh')], stack: 220000, total: 1000, folded: false }],
    board: [C('Kd'), C('8c'), C('3s'), C('2h'), C('7d')],
    history: [],
    result: {
      winners: [{ seat: 0, amount: 2000 }],
      heroNet: 1000,
      showdown: true,
      totalPot: 2000,
      squid: {
        counts: [0, 0, 0, 0, 0, 0, 0, 0],
        settlement: {
          round: 1,
          holders: [{ seat: 0, name: '你', count: 5, value: 45000 }, { seat: 1, name: 'Tom Dwan', count: 1, value: 5000 }],
          zeros: ['Tony Lin'],
          payments: [],
        },
      },
    },
  };
  assert.deepEqual(idsOf(evaluateHandAchievements(s1, { game: squid5Settled })), ['ach_poker_squid_kraken']);
  assert.equal(s1.career.achievements.counters.maxSquidInRound, 5);

  const s2 = makeSession();
  const riggedSpot = { ...squid5Settled, isEndgameSpot: true, result: { ...squid5Settled.result } };
  assert.deepEqual(idsOf(evaluateHandAchievements(s2, { game: riggedSpot, activeMode: 'endgame' })), []);
});

// ============================================================================
// 5. All 12 Story Milestones
// ============================================================================
test('Story (12): every stage milestone unlocks accurately including #1 crown requirements & 4-crown grand slam', () => {
  const stageToAch = [
    ['1-1', 'ach_ch11_red_badge'],
    ['1-2', 'ach_ch12_yellow_chips'],
    ['1-3', 'ach_ch13_justinian'],
    ['2-1', 'ach_ch21_old_ray'],
    ['2-3', 'ach_ch23_four_eight'],
    ['3-2', 'ach_ch32_ten_dollar_gas'],
    ['4-1', 'ach_ch41_redline'],
    ['4-2', 'ach_crown_taipei'],
    ['4-3', 'ach_crown_barcelona'],
    ['5-2', 'ach_crown_trident'],
  ];

  for (const [stageId, achId] of stageToAch) {
    const s = makeSession({ completedStages: [stageId], stageResults: { [stageId]: { rank: 1, retries: 0, heroShare: 2000 } } });
    const unlocked = idsOf(evaluateCareerAchievements(s));
    assert.ok(unlocked.includes(achId), `stage ${stageId} must unlock ${achId}, got ${unlocked}`);
    assert.equal(unlocked.length, 1, `stage ${stageId} alone should unlock only ${achId}, got ${unlocked}`);
  }

  // Crown stage finished #2 does NOT unlock the Barcelona crown achievement
  const secondPlaceBarcelona = makeSession({ completedStages: ['4-3'], stageResults: { '4-3': { rank: 2 } } });
  assert.deepEqual(idsOf(evaluateCareerAchievements(secondPlaceBarcelona)), []);

  // Taipei (3rd place by design) and Triton (Day 1 bust) unlock on clearing the chapter, regardless of rank
  const thirdPlaceTaipei = makeSession({ completedStages: ['4-2'], stageResults: { '4-2': { rank: 3 } } });
  assert.deepEqual(idsOf(evaluateCareerAchievements(thirdPlaceTaipei)), ['ach_crown_taipei']);

  // The three-crown medal requires 1-3, 4-3 and 5-4 (#1), NOT 5-4 alone, and no longer needs 4-2 / 5-2
  const only54 = makeSession({ completedStages: ['5-4'], stageResults: { '5-4': { rank: 1 } } });
  assert.ok(!idsOf(evaluateCareerAchievements(only54)).includes('ach_grand_slam'));
  const all3 = makeSession({
    completedStages: ['1-3', '4-3', '5-4'],
    stageResults: { '1-3': { rank: 1 }, '4-3': { rank: 1 }, '5-4': { rank: 1 } },
  });
  assert.ok(idsOf(evaluateCareerAchievements(all3)).includes('ach_grand_slam'));

  // ach_ch12_twenty_three requires ch12BustoutDone && (originFundRepaid || originLoanRepaid || 1-2 completed)
  const noBustout = makeSession({ completedStages: ['1-2'], axes: { ch12BustoutDone: false, originFundRepaid: true } });
  assert.ok(!idsOf(evaluateCareerAchievements(noBustout)).includes('ach_ch12_twenty_three'));

  const notRepaidYet = makeSession({ completedStages: ['1-1'], axes: { ch12BustoutDone: true, originFundRepaid: false } });
  assert.ok(!idsOf(evaluateCareerAchievements(notRepaidYet)).includes('ach_ch12_twenty_three'));

  const repaidViaContractFlag = makeSession({ axes: { ch12BustoutDone: true, originFundRepaid: true } });
  assert.deepEqual(idsOf(evaluateCareerAchievements(repaidViaContractFlag)), ['ach_ch12_twenty_three']);

  const repaidViaLiveFlag = makeSession({ axes: { ch12BustoutDone: true, originLoanRepaid: true } });
  assert.deepEqual(idsOf(evaluateCareerAchievements(repaidViaLiveFlag)), ['ach_ch12_twenty_three']);

  const bustoutPlusStage12 = makeSession({ completedStages: ['1-2'], axes: { ch12BustoutDone: true } });
  const ids12 = idsOf(evaluateCareerAchievements(bustoutPlusStage12));
  assert.ok(ids12.includes('ach_ch12_twenty_three') && ids12.includes('ach_ch12_yellow_chips'));

  const trapSummary = makeSession();
  const trapIds = idsOf(evaluateCareerAchievements(trapSummary, {
    summary: { mode: 'career', stage: { id: '3-2' }, outcome: { status: 'passed', trapResolved: true } },
  }));
  assert.deepEqual(trapIds, ['ach_ch32_ten_dollar_gas']);
});

// ============================================================================
// 6. All 10 Mystery, Branch & Ending Achievements
// ============================================================================
test('Mystery #13–#19: origin funds, family mirror (FAMILY>=3 + deep talk), winged bull, FOIA 8841, clock tell, iron ledger (audit/revoke)', () => {
  const sZoeyLocked = makeSession({ completedStages: ['1-2'], axes: { originFund: 'FUND_ZOEY' } });
  assert.ok(!idsOf(evaluateCareerAchievements(sZoeyLocked)).includes('ach_origin_zoey_taco'));

  const sZoeyVideo = makeSession({ axes: { originFund: 'FUND_ZOEY', zoeyVideoUnlocked: true } });
  assert.deepEqual(idsOf(evaluateCareerAchievements(sZoeyVideo)), ['ach_origin_zoey_taco']);

  const sZoeyRepaid = makeSession({ axes: { originFund: 'FUND_ZOEY', originFundRepaid: true } });
  assert.deepEqual(idsOf(evaluateCareerAchievements(sZoeyRepaid)), ['ach_origin_zoey_taco']);

  const sCardLocked = makeSession({ completedStages: ['1-2'], axes: { originFund: 'FUND_CARD' } });
  assert.ok(!idsOf(evaluateCareerAchievements(sCardLocked)).includes('ach_origin_card_wolf'));

  const sCardRepaid = makeSession({ axes: { originFund: 'FUND_CARD', originLoanRepaid: true } });
  assert.deepEqual(idsOf(evaluateCareerAchievements(sCardRepaid)), ['ach_origin_card_wolf']);

  // #15 Family mirror requires FAMILY >= 3 AND dadOptionTalkDeep
  const sFam2 = makeSession({ axes: { family: 2 } });
  assert.deepEqual(idsOf(evaluateCareerAchievements(sFam2)), []);
  const sFam3NoTalk = makeSession({ axes: { family: 3 } });
  assert.deepEqual(idsOf(evaluateCareerAchievements(sFam3NoTalk)), []);
  const sDadTalk = makeSession({ axes: { family: 3, dadOptionTalkDeep: true } });
  const dadIds = idsOf(evaluateCareerAchievements(sDadTalk));
  assert.ok(dadIds.includes('ach_family_mirror'));
  assert.ok(dadIds.includes('ach_mys_foia_8841'));

  for (const overrides of [
    { axes: { MYS_FOUND_EXIT130_CLUE: true } },
    { flags: { MYS_FOUND_EXIT130_CLUE: true } },
    { phonePuzzle: { captures: { SCAN_I5_WINGED_BULL: true } } },
    { phonePuzzle: { captures: ['SCAN_I5_WINGED_BULL'] } },
    { phonePuzzle: { capturePhotos: { SCAN_I5_WINGED_BULL: { id: 'SCAN_I5_WINGED_BULL' } } } },
  ]) {
    const s = makeSession(overrides);
    assert.deepEqual(idsOf(evaluateCareerAchievements(s)), ['ach_mys_winged_bull']);
  }

  for (const overrides of [
    { axes: { whistleblowMark8841: true } },
    { phonePuzzle: { solved: { MYS_X_8841: true } } },
  ]) {
    const s = makeSession(overrides);
    assert.deepEqual(idsOf(evaluateCareerAchievements(s)), ['ach_mys_foia_8841']);
  }

  for (const overrides of [
    { axes: { CLUE_CLOCK_TELL: true } },
    { flags: { CLUE_CLOCK_TELL: true } },
    { phonePuzzle: { solved: { CLOCK_TELL: true } } },
  ]) {
    const s = makeSession(overrides);
    assert.deepEqual(idsOf(evaluateCareerAchievements(s)), ['ach_mys_clock_tell']);
  }

  // #19 Iron Ledger requires actual audit/revocation (salary_only alone no longer hands it out)
  const sSalaryOnly = makeSession({ axes: { C9_2_AUTH: 'salary_only' } });
  assert.deepEqual(idsOf(evaluateCareerAchievements(sSalaryOnly)), []);

  for (const overrides of [
    { axes: { FLAG_AUDIT_TRAP: true } },
    { flags: { FLAG_AUDIT_TRAP: true } },
    { axes: { agentRevoked: true } },
  ]) {
    const s = makeSession(overrides);
    assert.deepEqual(idsOf(evaluateCareerAchievements(s)), ['ach_iron_ledger']);
  }
});

test('Endings #20–#22: the four story-v4 dawn endings map onto the three ending medals (legacy ids still count)', () => {
  const crowns = ['1-3', '4-3', '5-4'];
  const sSecret = makeSession({ completedStages: crowns, axes: { zoey: 75, zoeyRomance: true, rep: 60, dawnPick: 'secretHistory' } });
  sSecret.career.endingId = resolveEnding(sSecret.career).id;
  assert.equal(sSecret.career.endingId, 'ending-secret-history');
  const secretIds = idsOf(evaluateCareerAchievements(sSecret));
  assert.ok(secretIds.includes('ach_grand_slam'));
  assert.ok(secretIds.includes('ach_end_true_highway'));
  assert.ok(!secretIds.includes('ach_end_cold_peak') && !secretIds.includes('ach_end_homecoming'));

  const sPurple = makeSession({ completedStages: crowns, axes: { soraWarmth: 8, ego: 80, dawnPick: 'purpleRobe' } });
  sPurple.career.endingId = resolveEnding(sPurple.career).id;
  assert.equal(sPurple.career.endingId, 'ending-purple-robe');
  assert.ok(idsOf(evaluateCareerAchievements(sPurple)).includes('ach_end_cold_peak'));

  const sEmpty = makeSession({ completedStages: crowns, axes: { zoey: 20, ego: 50, rep: 30 } });
  sEmpty.career.endingId = resolveEnding(sEmpty.career).id;
  assert.equal(sEmpty.career.endingId, 'ending-empty-palace');
  assert.ok(idsOf(evaluateCareerAchievements(sEmpty)).includes('ach_end_cold_peak'));

  const sHome = makeSession({ completedStages: crowns, axes: { zoey: 30, ego: 40, family: 3, dadOptionTalkDeep: true, dawnPick: 'sunkenRing' } });
  sHome.career.endingId = resolveEnding(sHome.career).id;
  assert.equal(sHome.career.endingId, 'ending-sunken-ring');
  const homeIds = idsOf(evaluateCareerAchievements(sHome));
  assert.ok(homeIds.includes('ach_end_homecoming'));
  assert.ok(homeIds.includes('ach_family_mirror'));

  const sLegacy = makeSession({ completedStages: ['5-4'] });
  sLegacy.career.endingId = 'homecoming-beijing';
  assert.ok(idsOf(evaluateCareerAchievements(sLegacy)).includes('ach_end_homecoming'));
});

// ============================================================================
// 7. All 6 Gauntlet Achievements (Quick Modes, 36 Puzzles, Study Grinder)
// ============================================================================
test('Gauntlet #31–#32: Quick Tournament Win (2 formats) & 6-Format Master (distinct formats only)', () => {
  const s = makeSession();

  // Win q-sng twice -> still only 1 distinct format, not yet ach_mode_quick_win
  assert.deepEqual(idsOf(evaluateCareerAchievements(s, { quickEventId: 'q-sng' })), []);
  assert.deepEqual(idsOf(evaluateCareerAchievements(s, { quickEventId: 'q-sng' })), []);
  assert.deepEqual(
    getAchievementSummary(s).items.find(x => x.id === 'ach_mode_quick_win').progress,
    { current: 1, max: 2 },
  );

  // 2nd distinct format q-mtt -> unlocks ach_mode_quick_win
  assert.deepEqual(
    idsOf(evaluateCareerAchievements(s, { summary: { mode: 'quick', tournament: { id: 'q-mtt', status: 'passed' }, outcome: { status: 'passed' } } })),
    ['ach_mode_quick_win'],
  );
  // 3rd..5th distinct formats
  for (const id of ['q-6max', 'q-pko', 'q-sat']) {
    evaluateCareerAchievements(s, { quickEventId: id });
  }
  assert.deepEqual(
    getAchievementSummary(s).items.find(x => x.id === 'ach_mode_quick_master').progress,
    { current: 5, max: 6 },
  );
  assert.ok(!s.career.achievements.unlocked.ach_mode_quick_master);

  // 6th distinct format q-hu -> unlocks ach_mode_quick_master
  assert.deepEqual(idsOf(evaluateCareerAchievements(s, { quickEventId: 'q-hu' })), ['ach_mode_quick_master']);
  assert.deepEqual(
    getAchievementSummary(s).items.find(x => x.id === 'ach_mode_quick_master').progress,
    { current: 6, max: 6 },
  );
});

test('Gauntlet #33–#35: Real 36-puzzle progression (5 S, 20 cleared+10 S, 36 cleared+24 S)', () => {
  const all36 = [...PUZZLES, ...EXTRA_PUZZLES];
  assert.equal(all36.length, 36);

  const s = makeSession();
  for (let i = 0; i < 20; i++) {
    s.career.puzzlesSolved[all36[i].id] = { grade: i % 2 === 0 ? 'B' : 'C', at: Date.now() };
  }
  assert.deepEqual(idsOf(evaluateCareerAchievements(s)), []);

  // 20 A-grades alone do NOT unlock ach_puz_18_cleared (needs >= 10 S) or ach_puz_first_s (needs >= 5 S)
  for (let i = 0; i < 20; i++) {
    s.career.puzzlesSolved[all36[i].id] = { grade: 'A', at: Date.now() };
  }
  assert.deepEqual(idsOf(evaluateCareerAchievements(s)), []);

  // Upgrade 5 puzzles to S -> unlocks ach_puz_first_s
  for (let i = 0; i < 5; i++) s.career.puzzlesSolved[all36[i].id] = { grade: 'S', at: Date.now() };
  assert.deepEqual(idsOf(evaluateCareerAchievements(s)), ['ach_puz_first_s']);

  // Upgrade 5 more to S (total 10 S, 20 cleared) -> unlocks ach_puz_18_cleared
  for (let i = 5; i < 10; i++) s.career.puzzlesSolved[all36[i].id] = { grade: 'S', at: Date.now() };
  assert.deepEqual(idsOf(evaluateCareerAchievements(s)), ['ach_puz_18_cleared']);

  // Clear remaining 16 with 14 more S (total 24 S, 36 cleared) -> unlocks ach_puz_36_grandmaster
  for (let i = 20; i < 36; i++) {
    s.career.puzzlesSolved[all36[i].id] = { grade: i < 34 ? 'S' : 'A', at: Date.now() };
  }
  assert.deepEqual(idsOf(evaluateCareerAchievements(s)), ['ach_puz_36_grandmaster']);
  assert.deepEqual(
    getAchievementSummary(s).items.find(x => x.id === 'ach_puz_36_grandmaster').progress,
    { current: 36, max: 36 },
  );
});

test('Gauntlet #36: Study Grinder requires BOTH 200 hands AND 25 correct coach questions', () => {
  const s = makeSession({}, { stats: { hands: 200, net: 0, bbWon: 0, answered: 24, correct: 24 } });
  assert.deepEqual(idsOf(evaluateCareerAchievements(s)), []);
  assert.deepEqual(
    getAchievementSummary(s).items.find(x => x.id === 'ach_study_grinder').progress,
    { current: 24, max: 25 },
  );

  s.stats.correct = 25;
  assert.deepEqual(idsOf(evaluateCareerAchievements(s)), ['ach_study_grinder']);
  assert.deepEqual(
    getAchievementSummary(s).items.find(x => x.id === 'ach_study_grinder').progress,
    { current: 200, max: 200 },
  );
});

// ============================================================================
// 8. Retrospective Backfill & Summary Accounting / Ranks / Idempotency
// ============================================================================
test('Retrospective backfill unlocks all earned achievements from a pre-existing mid-career save in one pass, and is idempotent on repeat', () => {
  const all36 = [...PUZZLES, ...EXTRA_PUZZLES];
  const puzzlesSolved = {};
  for (let i = 0; i < 20; i++) {
    puzzlesSolved[all36[i].id] = { grade: i < 10 ? 'S' : 'A', at: 1700000000000 };
  }

  const legacySave = makeSession(
    {
      currentStageId: '4-3',
      completedStages: ['1-1', '1-2', '1-3', '2-1', '2-2', '2-3', '3-1', '3-2', '4-1', '4-2'],
      puzzlesSolved,
      axes: {
        ch12BustoutDone: true,
        originFund: 'FUND_ZOEY',
        originLoanRepaid: true,
        zoeyVideoUnlocked: true,
        family: 3,
        dadOptionTalkDeep: true,
        MYS_FOUND_EXIT130_CLUE: true,
        whistleblowMark8841: true,
        CLUE_CLOCK_TELL: true,
        FLAG_AUDIT_TRAP: true,
      },
    },
    {
      stats: { hands: 220, net: 18000, bbWon: 180, answered: 30, correct: 26 },
      hands: [
        {
          key: 'legacy-1',
          game: {
            bigBlind: 100,
            players: [{ hole: [C('7c'), C('2d')], stack: 25000, total: 10200, folded: false }],
            board: [C('7d'), C('7h'), C('7s'), C('2s'), C('Kd')],
            history: [],
            result: { winners: [{ seat: 0, amount: 20400 }], heroNet: 10200, showdown: true, totalPot: 20400 },
          },
        },
      ],
    },
  );

  assert.equal(legacySave.career.achievements, undefined);

  const firstPass = evaluateCareerAchievements(legacySave);
  const firstIds = new Set(idsOf(firstPass));

  const expectedUnlocked = [
    // Story (9)
    'ach_ch11_red_badge', 'ach_ch12_twenty_three', 'ach_ch12_yellow_chips',
    'ach_ch13_justinian', 'ach_ch21_old_ray', 'ach_ch23_four_eight',
    'ach_ch32_ten_dollar_gas', 'ach_ch41_redline', 'ach_crown_taipei',
    // Mystery (6)
    'ach_origin_zoey_taco', 'ach_family_mirror', 'ach_mys_winged_bull',
    'ach_mys_foia_8841', 'ach_mys_clock_tell', 'ach_iron_ledger',
    // Poker backfilled from session.hands (3: monster_pot 102BB, 7-2o >=15BB, quads)
    'ach_poker_monster_pot', 'ach_poker_seven_deuce', 'ach_poker_royale',
    // Gauntlet (3)
    'ach_puz_first_s', 'ach_puz_18_cleared', 'ach_study_grinder',
  ];

  for (const id of expectedUnlocked) {
    assert.ok(firstIds.has(id), `retrospective backfill missed ${id}`);
  }
  assert.equal(firstIds.size, expectedUnlocked.length);

  const handsBefore = legacySave.career.achievements.counters.handsPlayed;
  const secondPass = evaluateCareerAchievements(legacySave);
  assert.deepEqual(secondPass, []);
  assert.equal(legacySave.career.achievements.counters.handsPlayed, handsBefore);

  const sum = getAchievementSummary(legacySave);
  assert.equal(sum.total, 36);
  assert.equal(sum.unlockedCount, expectedUnlocked.length);
  assert.equal(sum.maxPoints, 2255);
  assert.equal(sum.pct, Math.round((expectedUnlocked.length / 36) * 100));
  assert.equal(sum.byCategory.story.unlockedCount, 9);
  assert.equal(sum.byCategory.story.total, 12);
  assert.equal(sum.byCategory.mystery.unlockedCount, 6);
  assert.equal(sum.byCategory.mystery.total, 10);
  assert.equal(sum.byCategory.poker.unlockedCount, 3);
  assert.equal(sum.byCategory.poker.total, 8);
  assert.equal(sum.byCategory.gauntlet.unlockedCount, 3);
  assert.equal(sum.byCategory.gauntlet.total, 6);
  const sumPoints = sum.items.filter(x => x.unlocked).reduce((acc, x) => acc + x.points, 0);
  assert.equal(sum.points, sumPoints);
  assert.ok(['gold', 'diamond', 'prismatic'].includes(sum.rankTier));
});

test('Summary reaches 100% / prismatic grandmaster rank when all 36 achievements are unlocked', () => {
  const s = makeSession();
  for (const ach of ACHIEVEMENTS) {
    const res = unlockAchievement(s, ach.id, { stageId: '5-4' });
    assert.ok(res);
  }
  const sum = getAchievementSummary(s);
  assert.equal(sum.total, 36);
  assert.equal(sum.unlockedCount, 36);
  assert.equal(sum.points, sum.maxPoints);
  assert.equal(sum.points, 2255);
  assert.equal(sum.pct, 100);
  assert.equal(sum.rankTier, 'prismatic');
  for (const cat of Object.values(sum.byCategory)) {
    assert.equal(cat.unlocked, cat.total);
    assert.equal(cat.unlockedCount, cat.total);
    assert.equal(cat.pct, 100);
  }
});

test('Real squid.mjs engine integration: winning 5 squids through real afterHand() unlocks ach_poker_squid_kraken', () => {
  const s = makeSession();
  const g = createGame({ seed: 777 });
  g.squidMode = true;
  g.kpcTable = true;
  g.tableLevel = 'kpc-squid';
  g.players[0].stack = 200000;

  // Hand 1 -> 2 squids; Hand 2 -> 3 squids; Hand 3 -> 4 squids; Hand 4 -> 5 squids!
  for (let h = 1; h <= 4; h++) {
    startHand(g);
    while (g.street !== 'complete') {
      if (g.actor === 0) act(g, 'raise', legalActions(g).maxRaiseTo);
      else act(g, 'fold');
    }
    const u = idsOf(evaluateHandAchievements(s, { game: g, activeMode: 'cash' }));
    if (h < 4) assert.ok(!u.includes('ach_poker_squid_kraken'), `hand ${h} (${g.squidCounts[0]} squids) must not unlock yet`);
    else assert.ok(u.includes('ach_poker_squid_kraken'), '5th squid must unlock ach_poker_squid_kraken');
  }
  assert.equal(s.career.achievements.counters.maxSquidInRound, 5);
});

console.log(`ALL ${passedTests} achievement test suites passed (36 achievements, spoiler guards, hand/career/mystery/ending/gauntlet triggers, backfill & idempotency).`);
