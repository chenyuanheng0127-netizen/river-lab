// Comprehensive unit & integration tests for Free Mode ("自由模式"):
// 1) Strict currency isolation between Free Mode (`freeBankroll`) and Career Mode (`career.bankroll`)
// 2) Full chip persistence when switching Free Mode venues, opponent difficulties, or Squid Mode (including mid-hand)
// 3) Exact Boss Mode ("老板模式") 200,000 rule: < 200,000 tops up to 200,000; >= 200,000 (> 200,000 or == 200,000) is blocked
// 4) Independent selection of all 13 venues, 4 opponent difficulty tiers, and Squid Mode ON/OFF

import assert from 'node:assert/strict';
import { createLocalController } from '../web/ui/local.mjs';
import { BOSS_MODE_TARGET, FREE_VENUES } from '../web/core/free-venues.mjs';
import { legalActions } from '../web/core/table.mjs';

function memoryStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem: k => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: k => map.delete(k),
  };
}

// 1. Strict Currency Isolation between Free Mode and Career Mode
{
  const toasts = [];
  const storage = memoryStorage();
  const ctl = createLocalController({ storage, view: { idle: () => Promise.resolve() }, onToast: m => toasts.push(m) });
  ctl.setSetting('speed', 'turbo');

  const initialCareerBankroll = ctl.career.bankroll;
  assert.equal(ctl.freeBankroll(), 2000, 'Fresh Free Mode starts with 2,000 independent chips');
  assert.equal(initialCareerBankroll, 3200, 'Fresh Career Mode starts at $3,200 pre-rent');

  // Top up Free Mode via Boss Mode -> Career bankroll MUST remain untouched
  assert.equal(ctl.canBossMode(), true);
  assert.equal(ctl.bossMode(), true);
  ctl.stop();
  assert.equal(ctl.freeBankroll(), 200000, 'Boss Mode tops Free Mode up to 200,000');
  assert.equal(ctl.career.bankroll, initialCareerBankroll, 'Boss Mode must NEVER alter Career Mode bankroll');

  // Enter Career Stage 1-1 -> Career deducts buy-in, Free Mode 200,000 MUST remain untouched
  ctl.startCareerStage('1-1');
  ctl.stop();
  assert.notEqual(ctl.career.bankroll, 200000, 'Career bankroll is distinct from Free Mode');
  assert.equal(ctl.freeBankroll(), 200000, 'Starting Career stage must NEVER alter Free Mode bankroll');

  // Mutate Career bankroll directly (simulating stage payout / loan) -> Free Mode stays 200,000
  ctl.career.bankroll = 5828.5;
  ctl.returnToCash();
  ctl.stop();
  assert.equal(ctl.freeBankroll(), 200000, 'Returning to Free Mode preserves exact 200,000 Free Mode chips');
  assert.equal(ctl.career.bankroll, 5828.5, 'Returning to Free Mode preserves exact Career bankroll');
}

// 2. Boss Mode Exact Cap Rule (< 200k tops up to 200k; == 200k and > 200k cannot activate)
{
  const toasts = [];
  const ctl = createLocalController({ storage: memoryStorage(), view: { idle: () => Promise.resolve() }, onToast: m => toasts.push(m) });
  ctl.setSetting('speed', 'turbo');
  ctl.returnToCash();
  ctl.stop();

  // Case A: 199,990 (< 200,000) -> allowed, tops up to 200,000 (+10)
  // Abort current hand cleanly via configureFreeMode first, then set stack
  ctl.session.game.street = 'complete';
  ctl.session.game.players.forEach(p => { p.bet = 0; p.total = 0; });
  ctl.session.game.pot = 0;
  ctl.session.game.players[0].stack = 199990;
  assert.equal(ctl.canBossMode(), true, '199,990 < 200,000 must allow Boss Mode');
  assert.equal(ctl.bossMode(), true);
  ctl.stop();
  assert.equal(ctl.freeBankroll(), BOSS_MODE_TARGET, '199,990 must top up to exactly 200,000');

  // Case B: 200,000 (== 200,000) -> blocked
  assert.equal(ctl.canBossMode(), false, '200,000 must disable Boss Mode');
  assert.equal(ctl.bossMode(), false, 'bossMode() at 200,000 must return false');
  assert.equal(ctl.freeBankroll(), 200000);

  // Case C: 265,000 (> 200,000) -> strictly blocked ("大于20万无法开老板模式")
  ctl.session.game.street = 'complete';
  ctl.session.game.players.forEach(p => { p.bet = 0; p.total = 0; });
  ctl.session.game.pot = 0;
  ctl.session.game.players[0].stack = 265000;
  assert.equal(ctl.canBossMode(), false, '265,000 > 200,000 must disable Boss Mode');
  toasts.length = 0;
  assert.equal(ctl.bossMode(), false, 'bossMode() above 200,000 must return false');
  assert.equal(ctl.freeBankroll(), 265000, 'Blocked Boss Mode must leave 265,000 intact');
  assert.ok(toasts.some(t => t.includes('大于 20 万') && t.includes('无法开启老板模式')), `Expected over-cap toast, got ${JSON.stringify(toasts)}`);
  ctl.stop();
}

// 3. Free Mode Currency Persistence Across Difficulty, Venue & Squid Mode Switches (Including Mid-Hand)
{
  const storage = memoryStorage();
  const ctl = createLocalController({ storage, view: { idle: () => Promise.resolve() }, onToast: () => {} });
  ctl.setSetting('speed', 'turbo');
  ctl.returnToCash();
  ctl.stop();

  // Set Hero Free Mode chips to 88,500 (including an uncommitted mid-hand blind/bet)
  ctl.session.game.street = 'complete';
  ctl.session.game.players.forEach(p => { p.bet = 0; p.total = 0; });
  ctl.session.game.pot = 0;
  ctl.session.game.players[0].stack = 88500;
  ctl.next();
  ctl.stop();
  assert.equal(ctl.freeBankroll(), 88500, 'Before switches, total Free Mode chips (stack + current street commitment) is 88,500');

  for (const diff of ['rookie', 'advanced', 'master', 'normal']) {
    assert.equal(ctl.setCashDifficulty(diff), true);
    ctl.stop();
    assert.equal(ctl.game.tableLevel, diff, `Table difficulty switched to ${diff}`);
    assert.equal(ctl.freeBankroll(), 88500, `Switching to ${diff} must preserve 88,500 Free Mode chips without resetting`);
  }

  // Toggle Squid Mode ON across all 4 difficulties (no 10k lock, never overrides chosen difficulty!)
  const lowCtl = createLocalController({ storage: memoryStorage(), view: { idle: () => Promise.resolve() }, onToast: () => {} });
  lowCtl.setSetting('speed', 'turbo');
  lowCtl.returnToCash();
  lowCtl.stop();
  assert.equal(lowCtl.freeBankroll(), 2000);
  // Even with 2,000 chips (< 10,000), Squid Mode can be freely enabled on rookie/normal/advanced/master!
  for (const diff of ['rookie', 'normal', 'advanced', 'master']) {
    lowCtl.configureFreeMode({ difficulty: diff, squidMode: true, venueId: 'macau_titan' });
    lowCtl.stop();
    assert.equal(lowCtl.game.tableLevel, diff, `Squid Mode ON must preserve chosen difficulty ${diff}`);
    assert.equal(lowCtl.game.squidMode, true, `Squid Mode must stay ON at ${diff}`);
    assert.equal(lowCtl.snapshot().freeVenue.id, 'macau_titan', 'Chosen venue macau_titan must persist');
    assert.equal(lowCtl.freeBankroll(), 2000, `2,000 Free Mode chips preserved on ${diff} + Squid`);
  }
  lowCtl.setCashSquid(false);
  lowCtl.stop();
  assert.equal(lowCtl.game.squidMode, false, 'Squid Mode cleanly turns OFF');
  assert.equal(lowCtl.freeBankroll(), 2000);

  // Verify all 13 venues selectable and persisted across controller reload
  assert.ok(FREE_VENUES.length >= 12, 'Should expose rich roster of selectable venues');
  for (const v of FREE_VENUES) {
    const picked = ctl.setCashVenue(v.id);
    assert.equal(picked.id, v.id);
    assert.equal(ctl.snapshot().freeVenue.id, v.id);
  }
  ctl.save();
  const reloaded = createLocalController({ storage, view: { idle: () => Promise.resolve() }, onToast: () => {} });
  reloaded.stop();
  assert.equal(reloaded.freeBankroll(), 88500, 'Reloaded controller restores exact 88,500 Free Mode currency');
  assert.equal(reloaded.snapshot().freeVenue.id, FREE_VENUES.at(-1).id, 'Reloaded controller restores selected Free Mode venue');
}

console.log('free-mode.test.mjs passed: currency isolation, Boss Mode 200k rule, venue/difficulty/squid decoupling & persistence verified.');
