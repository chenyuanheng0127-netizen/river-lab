// Behavioral tests for Table Themes, Free Mode + Squid Mode theme/broadcast decoupling,
// 2D/3D Scene Painters, Cast Models, Music Engine cue transitions & hard-cuts,
// referenced media asset existence on disk, and real-table Endgame Challenge execution.

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { CITIES, STAGES } from '../web/core/career.mjs';
import { FREE_VENUES } from '../web/core/free-venues.mjs';
import { PUZZLES } from '../web/core/puzzles.mjs';
import { EXTRA_PUZZLES } from '../web/core/story/extra-puzzles.mjs';
import * as storyMod from '../web/core/story/index.mjs';
import { legalActions } from '../web/core/table.mjs';
import { TABLE_THEMES, resolveTableTheme } from '../web/ui/art/table-themes.mjs';
import { SCENE_PAINTERS, getScenePainter } from '../web/ui/art/scene-painters.mjs';
import { EXTRA_CAST_PRESETS, CAST_POSES } from '../web/ui/art/cast-models.mjs';
import { broadcastFeed } from '../web/ui/broadcast-studio.mjs';
import { CITY_SCALES, createMusicEngine } from '../web/ui/music.mjs';
import { createSound } from '../web/ui/sound.mjs';
import { createLocalController } from '../web/ui/local.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function memoryStorage(initial = {}) {
  const store = new Map(Object.entries(initial));
  return {
    getItem: k => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => { store.set(k, String(v)); },
    removeItem: k => { store.delete(k); },
  };
}

function createMockCanvasCtx() {
  const grad = () => ({ addColorStop() {} });
  const noop = () => {};
  return new Proxy({
    fillStyle: '#000',
    strokeStyle: '#000',
    lineWidth: 1,
    globalAlpha: 1,
    font: '12px sans-serif',
    textAlign: 'left',
    textBaseline: 'alphabetic',
    shadowColor: 'transparent',
    shadowBlur: 0,
    globalCompositeOperation: 'source-over',
    createLinearGradient: grad,
    createRadialGradient: grad,
    createPattern: () => ({}),
    measureText: t => ({ width: String(t || '').length * 8 }),
  }, {
    get(target, prop) {
      return prop in target ? target[prop] : noop;
    },
  });
}

// 1. Table Themes: Career stages + Free Mode venues preserve true felt even when Squid Mode is ON
{
  assert.ok(Object.keys(TABLE_THEMES).length >= 12, 'At least 12 distinct table themes registered');
  const stageThemes = new Map();
  for (const st of STAGES) {
    const theme = resolveTableTheme(st);
    assert.ok(theme?.id && Array.isArray(theme.felt) && theme.felt.length === 3, `Valid theme for stage ${st.id}`);
    stageThemes.set(st.id, theme.id);
  }
  assert.notEqual(stageThemes.get('1-1'), stageThemes.get('1-2'));
  assert.notEqual(stageThemes.get('2-3'), stageThemes.get('3-2'));
  assert.notEqual(stageThemes.get('5-2'), stageThemes.get('5-4'));

  // Regression guard: Free Mode venues with Squid Mode ON must keep their own felt/rail (never forced to jeju_gpc_squid)
  for (const fv of FREE_VENUES) {
    const normalSpec = { ...fv, squidMode: false, preserveVenueTheme: true };
    const squidSpec = { ...fv, squidMode: true, preserveVenueTheme: true };
    const tOff = resolveTableTheme(normalSpec);
    const tOn = resolveTableTheme(squidSpec);
    assert.equal(
      tOn.id,
      tOff.id,
      `Free Mode venue "${fv.id}" must preserve its felt theme (${tOff.id}) when Squid Mode is ON, got ${tOn.id}`,
    );
    if (fv.id !== 'jeju_gpc_squid') {
      assert.notEqual(tOn.id, 'jeju_gpc_squid', `Non-Jeju Free Mode venue "${fv.id}" must not turn into jeju_gpc_squid`);
    }
  }

  // Legacy / Career Squid table without preserveVenueTheme still resolves to jeju_gpc_squid
  const careerSquidTheme = resolveTableTheme({ city: 'jeju', squidMode: true, format: 'squid' });
  assert.equal(careerSquidTheme.id, 'jeju_gpc_squid');
}

// 2. Broadcast Studio Routing: TV overlays only on true TV venues, never leaked onto non-TV Free Mode Squid tables
{
  // Career TV stages activate broadcast feeds
  for (const [stageId, expectedProg] of [['2-3', '2-3'], ['4-3', '4-3'], ['5-1', '5-1'], ['5-2', '5-2'], ['5-3', '5-3'], ['5-4', '5-4']]) {
    const st = STAGES.find(s => s.id === stageId);
    const theme = resolveTableTheme(st);
    const feed = broadcastFeed({ careerStage: st, game: { freeMode: false, squidMode: st.format === 'squid' } }, st, theme);
    assert.equal(feed?.program, expectedProg, `Career stage ${stageId} must activate broadcast program ${expectedProg}`);
  }

  // Non-TV Career stages (e.g. 1-1 Alhambra club, 3-2 Beverly private vault) have no broadcast feed
  for (const stageId of ['1-1', '1-2', '1-3', '3-1', '3-2']) {
    const st = STAGES.find(s => s.id === stageId);
    const theme = resolveTableTheme(st);
    const feed = broadcastFeed({ careerStage: st, game: { freeMode: false, squidMode: false } }, st, theme);
    assert.equal(feed, null, `Private/club Career stage ${stageId} must not attach TV broadcast overlay`);
  }

  // Regression guard: Free Mode + Squid Mode ON at non-TV venues must NOT attach KPC LIVE JEJU TV overlay
  const nonTvFreeIds = new Set([
    'sgv_daily', 'gardena_local', 'bicycle_yellow_chip', 'commerce_deepstack',
    'online_dark_desk', 'wspt_convention', 'beverly_private', 'taipei_tour', 'macau_titan',
  ]);
  for (const fv of FREE_VENUES) {
    const venueSpec = { ...fv, squidMode: true, preserveVenueTheme: true };
    const theme = resolveTableTheme(venueSpec);
    const vs = { game: { freeMode: true, squidMode: true } };
    const feed = broadcastFeed(vs, venueSpec, theme);
    if (nonTvFreeIds.has(fv.id)) {
      assert.equal(feed, null, `Non-TV Free Mode venue "${fv.id}" with Squid Mode ON must NOT show TV broadcast feed`);
    }
  }

  // Free Mode TV feature venues still get their proper TV broadcast program
  for (const tvId of ['wspt_tv_baller', 'europe_ect', 'jeju_gpc_squid']) {
    const fv = FREE_VENUES.find(v => v.id === tvId);
    if (!fv) continue;
    const venueSpec = { ...fv, squidMode: true, preserveVenueTheme: true };
    const theme = resolveTableTheme(venueSpec);
    const feed = broadcastFeed({ game: { freeMode: true, squidMode: true } }, venueSpec, theme);
    assert.ok(feed?.program, `TV Free Mode venue "${tvId}" must attach broadcast program`);
  }
}

// 3. 2D/3D Scene Painters & Cast Models execute cleanly across every city, stage, and Free Mode venue
{
  const ctx = createMockCanvasCtx();
  for (const cityId of Object.keys(CITIES)) {
    const painter = getScenePainter(cityId);
    assert.equal(typeof painter, 'function');
    painter(ctx, 1440, 840, 1.2, { x: 0.15, y: -0.1 }, { stageId: '1-1' });
  }
  for (const st of STAGES) {
    const painter = getScenePainter(st);
    assert.equal(typeof painter, 'function', `Painter missing for stage ${st.id}`);
    painter(ctx, 1440, 840, 2.0, { x: 0, y: 0 }, { stageId: st.id });
  }
  for (const fv of FREE_VENUES) {
    const painter = getScenePainter(fv);
    assert.equal(typeof painter, 'function', `Painter missing for Free Mode venue ${fv.id}`);
    painter(ctx, 1440, 840, 2.5, { x: -0.1, y: 0.08 }, {});
  }
  assert.ok(Object.keys(SCENE_PAINTERS).length >= 45);
  for (const req of ['DannyCoach', 'elenaTrap', 'marcusTrap', 'llin', 'ghostK']) {
    assert.ok(req in EXTRA_CAST_PRESETS, `Missing cast preset ${req}`);
  }
  for (const pose of ['sitting', 'coach_standing', 'trap_watch', 'corridor_lean']) {
    assert.ok(pose in CAST_POSES, `Missing cast pose ${pose}`);
  }
}

// 4. Music Engine cue transitions (harmonic family vs hardCut vs stemStage) & on-disk audio/photo asset integrity
{
  for (const city of Object.keys(CITIES)) {
    assert.ok(city in CITY_SCALES, `CITY_SCALES must cover city "${city}"`);
  }

  const music = createMusicEngine({ muted: true });
  assert.equal(music.mode, 'off');

  music.playDirectorCue('bgm_102_i5_south', { stemStage: 0 });
  assert.equal(music.mode, 'director');
  assert.equal(music.directorCue, 'bgm_102_i5_south');
  assert.equal(music.stemStage, 0);

  // Harmonic swell within same cue family preserves stemStage unless overridden
  music.setCueStemStage(2);
  assert.equal(music.stemStage, 2);
  music.playDirectorCue('bgm_102_i5_south_swell');
  assert.equal(music.directorCue, 'bgm_102_i5_south_swell');
  assert.equal(music.stemStage, 2);

  // Switching to an unrelated cue resets stemStage to 0; hardCut cleanly cuts without throwing
  music.playDirectorCue('bgm_122_commerce_pulse', { hardCut: true });
  assert.equal(music.directorCue, 'bgm_122_commerce_pulse');
  assert.equal(music.stemStage, 0);

  // Stem stage clamps strictly to [0, 3]
  music.setStemStage(99);
  assert.equal(music.stemStage, 3);
  music.setStemStage(-5);
  assert.equal(music.stemStage, 0);

  // Hard cut to off immediately zeroes mode and directorCue
  music.playDirectorCue('off', { hardCut: true });
  assert.equal(music.mode, 'off');
  assert.equal(music.directorCue, '');

  music.setMode('squid', { city: 'macau', intensity: 0.85 });
  assert.equal(music.mode, 'squid');
  assert.equal(music.city, 'macau');
  assert.equal(music.getState().intensity, 0.85);
  music.setVoiceDuck(true, 0.35);
  music.setVoiceDuck(false);
  music.hardStop();
  assert.equal(music.mode, 'off');

  const sound = createSound({ muted: true });
  for (const sfx of ['button', 'card', 'chip', 'check', 'fold', 'win', 'collect', 'ios_ring']) {
    assert.doesNotThrow(() => sound.play(sfx));
  }

  // Verify all 10 studio BGM files exist and are non-empty on disk
  const expectedBgm = [
    'bgm_101_red_light.m4a', 'bgm_102_i5_south.m4a', 'bgm_103_sixty_days.m4a',
    'bgm_105_doomscroll.m4a', 'bgm_106_garage_felt.m4a', 'bgm_121_valley_sun.m4a',
    'bgm_122_commerce_pulse.m4a', 'bgm_123_commerce_montage.m4a',
    'bgm_123_rooftop_ledger.m4a', 'bgm_ig_rooftop_bar.m4a',
  ];
  for (const f of expectedBgm) {
    const p = path.join(ROOT, 'web/assets/bgm', f);
    assert.ok(fs.existsSync(p) && fs.statSync(p).size > 1024, `Studio BGM missing or empty: ${f}`);
  }

  // Verify every media path referenced across story data exists on disk (prevents broken <img>/<video> 404s)
  const storyBlob = JSON.stringify({
    stages: storyMod.STAGE_SCRIPTS,
    backstory: storyMod.BACKSTORY_THREADS,
    sides: storyMod.SIDE_THREADS,
    screenlife: storyMod.SCREENLIFE_SEQUENCES,
    ch12: storyMod.CH12_NODES,
  });
  const mediaRefs = new Set(
    [...storyBlob.matchAll(/assets\/[A-Za-z0-9_./-]+\.(?:jpg|jpeg|png|webp|gif|svg|m4a|mp3|wav)/g)].map(m => m[0]),
  );
  assert.ok(mediaRefs.size >= 20, `Expected >=20 story media references, found ${mediaRefs.size}`);
  for (const rel of mediaRefs) {
    const full = path.join(ROOT, 'web', rel);
    assert.ok(fs.existsSync(full) && fs.statSync(full).size > 0, `Referenced story asset missing on disk: web/${rel}`);
  }
}

// 5. Real-table Endgame Challenge execution through Local Controller across streets & clean return to Free Mode
{
  const allPuzzles = [...PUZZLES, ...EXTRA_PUZZLES];
  const ctl = createLocalController({
    storage: memoryStorage(),
    view: { idle: () => Promise.resolve() },
    onToast: () => {},
  });
  ctl.setSetting('speed', 'turbo');
  ctl.session.humanize = false;

  try {
    ctl.bossMode();
    ctl.stop();
    assert.equal(ctl.freeBankroll(), 200000);

    // Pick one spot from each street (preflop, flop, turn, river)
    const sampleSpots = ['preflop', 'flop', 'turn', 'river'].map(st =>
      allPuzzles.find(p => p.playableSpot?.street === st),
    ).filter(Boolean);
    assert.equal(sampleSpots.length, 4, 'All 4 streets represented in playable endgame spots');

    for (const puz of sampleSpots) {
      const res = ctl.startEndgameChallenge(puz);
      assert.ok(res, `startEndgameChallenge(${puz.id}) succeeded`);
      assert.equal(ctl.activeMode, 'endgame');

      const ba = puz.playableSpot.bestAction;
      const legal = legalActions(ctl.game);
      let acted = false;
      if (ba.type === 'raise' && legal.canRaise) {
        const amt = Math.max(legal.minRaiseTo, Math.min(legal.maxRaiseTo, ba.amount || legal.minRaiseTo));
        acted = ctl.act('raise', amt);
      } else if (ba.type === 'call' && legal.toCall > 0) {
        acted = ctl.act('call');
      } else if (ba.type === 'check' && legal.canCheck) {
        acted = ctl.act('check');
      } else if (ba.type === 'fold' && legal.toCall > 0) {
        acted = ctl.act('fold');
      }
      if (!acted) {
        acted = (legal.canCheck && ctl.act('check'))
          || (legal.toCall > 0 && ctl.act('call'))
          || (legal.canRaise && ctl.act('raise', legal.minRaiseTo))
          || ctl.act('fold');
      }
      assert.ok(acted, `${puz.id}: hero executed legal action`);

      const deadline = Date.now() + 6000;
      while (Date.now() < deadline) {
        const snap = ctl.snapshot();
        if (ctl.game.street === 'complete' && snap.endgameResult && !snap.endgameResult.pendingShowdown) break;
        if (ctl.game.street === 'runout') ctl.runout(false);
        else if (ctl.game.street !== 'complete' && ctl.game.actor === 0) {
          const curL = legalActions(ctl.game);
          ctl.act(curL.canCheck ? 'check' : curL.toCall > 0 ? 'call' : 'fold');
        }
        await new Promise(r => setTimeout(r, 20));
      }

      const finalSnap = ctl.snapshot();
      assert.equal(ctl.game.street, 'complete', `${puz.id} reached complete`);
      assert.ok(['S', 'A', 'B', 'C'].includes(finalSnap.endgameResult?.matchedOpt?.grade), `${puz.id} graded S/A/B/C`);
      assert.ok(ctl.career.puzzlesSolved[puz.id], `${puz.id} recorded in puzzlesSolved`);
    }

    // Exiting endgame challenge restores Free Mode and preserves exact 200,000 Free Mode bankroll
    ctl.exitEndgameChallenge();
    ctl.stop();
    assert.equal(ctl.activeMode, 'cash');
    assert.equal(ctl.freeBankroll(), 200000, 'Exiting endgame challenge preserves Free Mode bankroll');
  } finally {
    ctl.stop();
  }
}

console.log('themes-art-audio.test.mjs passed: Free Mode/Squid theme & broadcast isolation, painters, BGM cues/assets & endgame spots verified.');
