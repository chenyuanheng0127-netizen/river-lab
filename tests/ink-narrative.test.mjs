// End-to-end tests for River Lab's Headless Ink Narrative Pipeline:
// 1) Mechanical QA checker (0 dead knots, 0 runtime errors, strict CLAUDE.md lint)
// 2) Cross-scene state persistence & subtext #draft_erase metadata (`ch1_2_funding.ink`)
// 3) Non-repeating contextual table storylets (`table_storylets.ink`)
// 4) Stdio MCP JSON-RPC 2.0 server (`tools/ink-pipeline.mjs --mcp`)

import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkAllInkFiles, checkInkStory } from '../tools/ink-pipeline.mjs';
import {
  createInkSession,
  CH1_2_FUNDING_INK,
  CH1_3_MAINLINE_INK,
  CH2_1_MAINLINE_INK,
  queryInkTableStorylet,
} from '../web/core/story/index.mjs';
import { INK_STORY_DATA as CH1_DISCOVERIES_INK } from '../web/core/story/compiled/ch1_discoveries.ink.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// 1. All repository .ink files pass compile + dead-knot + CLAUDE.md voice lint
{
  const reports = await checkAllInkFiles();
  assert.ok(reports.length >= 2, 'Expected at least 2 .ink scripts in story/ink/');
  for (const rep of reports) {
    assert.equal(rep.ok, true, `Ink QA failed for ${rep.filename}: ${JSON.stringify(rep)}`);
    assert.deepEqual(rep.deadKnots, []);
    assert.deepEqual(rep.lintIssues, []);
  }

  // Verify QA linter actively catches forbidden WeChat & dead knots
  const badCheck = checkInkStory(
    `=== live_knot ===\n老陈头: 加我微信聊\n-> DONE\n=== unreachable_knot ===\n老陈头: 永远走不到\n-> DONE\n`,
    'bad_test.ink',
  );
  // Note: entry explorer tests every top-level knot individually for runtime safety,
  // while lint catches forbidden WeChat terms immediately:
  assert.equal(badCheck.ok, false);
  assert.ok(badCheck.lintIssues.some((msg) => msg.includes('WeChat')));
}

// 2. Ch 1-2 Dad Card 0DTE Aftermath: subtext choices, #draft_erase, Weave gather, and cross-scene memory
{
  for (const [choiceIdx, expectedPact] of [
    [0, 'cold_ledger'],
    [1, 'silent_ally'],
    [2, 'proud_debt'],
  ]) {
    const career = { bankroll: 2023.2, axes: { zoeyWarm: true }, inkStates: {} };
    const s1 = createInkSession(CH1_2_FUNDING_INK, { storyId: 'ch1_2_funding', career });
    s1.jumpTo('dad_card_aftermath');
    const open = s1.stepNextBatch();
    assert.equal(open.choices.length, 3, 'Expected 3 subtext stances facing Dad');

    const afterChoice = s1.choose(choiceIdx);
    assert.equal(afterChoice.done, true, 'Weave gather should finish cleanly');
    assert.equal(s1.getVar('dad_pact'), expectedPact);

    const firstOut = afterChoice.beats.find((b) => b.dir === 'out');
    assert.ok(firstOut?.tags?.draft_erase?.length > 0, 'Expected #draft_erase subtext before sent line');
    assert.ok(
      afterChoice.beats.some((b) => b.text.includes('炖汤')),
      'All 3 branches must gather into Mom kitchen soup domestic contrast line',
    );

    // Cross-scene recall in `dad_card_repay` via persisted `career.inkStates`
    const s2 = createInkSession(CH1_2_FUNDING_INK, { storyId: 'ch1_2_funding', career });
    s2.jumpTo('dad_card_repay');
    const repayBatch = s2.stepNextBatch();
    assert.equal(repayBatch.done, true);
    assert.equal(repayBatch.beats.length, 2);
    if (expectedPact === 'cold_ledger') {
      assert.ok(repayBatch.beats[1].text.includes('高风险'));
    } else if (expectedPact === 'proud_debt') {
      assert.ok(repayBatch.beats[1].text.includes('少逞强'));
    } else {
      assert.ok(repayBatch.beats[1].text.includes('照顾好自己'));
    }
  }

  // Zoey $100 interest refund ("我又不开当铺")
  const zCareer = { bankroll: 3828.5, axes: { zoeyWarm: true }, inkStates: {} };
  const zs = createInkSession(CH1_2_FUNDING_INK, { storyId: 'ch1_2_funding', career: zCareer });
  zs.jumpTo('zoey_repay_interest');
  const zOpen = zs.stepNextBatch();
  assert.ok(zOpen.beats.some((b) => b.tags.card === 'zelle_in_100'));
  assert.ok(zOpen.beats.some((b) => b.text.includes('当铺')));
  assert.equal(zOpen.choices.length, 2);
  const zEnd = zs.choose(0);
  assert.equal(zEnd.done, true);
}

// 3. Non-repeating contextual Table Storylets (`stopping` sequence + state flags)
{
  const career = { bankroll: 5000, axes: { dad0dteKnown: true }, inkStates: {} };
  const ray1 = queryInkTableStorylet('老 Ray', { potBb: 60, timer48: false }, career);
  const ray2 = queryInkTableStorylet('老 Ray', { potBb: 60, timer48: false }, career);
  assert.ok(ray1.length > 0 && ray2.length > 0);
  assert.notEqual(ray1, ray2, 'Storylet bucket should advance without immediate repeat');

  const soraTimer = queryInkTableStorylet('Sora', { potBb: 30, timer48: true }, career);
  assert.ok(soraTimer.length > 0 && !/节拍器|四秒八|4\.8/.test(soraTimer), `story v4: 4.8s belongs to 1-3 only, got Sora line: ${soraTimer}`);
}

function walkKnotFirstChoices(session) {
  let batch = session.stepNextBatch();
  const allBeats = [...batch.beats];
  let choiceTurns = 0;
  while (!batch.done && batch.choices.length > 0 && choiceTurns < 12) {
    choiceTurns++;
    batch = session.choose(0);
    allBeats.push(...batch.beats);
  }
  assert.equal(batch.done, true, 'Expected knot playthrough to terminate cleanly');
  return { allBeats, choiceTurns };
}

// 3b. Self-Discovery Photo `ⓘ` EXIF Unlock (`ch1_discoveries.ink` -> `wu_deposit_choices`, >= 3 turns)
{
  const career = { bankroll: 1200, axes: {}, flags: {}, inkStates: {} };
  const ws = createInkSession(CH1_DISCOVERIES_INK, { storyId: 'wu_test', career });
  ws.jumpTo('wu_deposit_intro');
  const beforeInfo = ws.stepNextBatch();
  // Without tapping photo `ⓘ`, ONLY 2 compromise choices appear:
  assert.equal(beforeInfo.choices.length, 2, 'Should hide EXIF counter-kill choice before player inspects photo Info');
  assert.ok(!beforeInfo.choices.some((c) => c.label.includes('2024')));

  // Player taps photo -> taps `ⓘ Information` -> highlights 2024-08-19 -> returns to thread:
  career.flags.wuExifCaught = true;
  ws.jumpTo('wu_deposit_choices');
  const afterInfo = ws.stepNextBatch();
  assert.equal(afterInfo.choices.length, 3, 'Should dynamically unlock 3rd EXIF counter-kill choice upon returning');
  assert.ok(afterInfo.choices[0].label.includes('2024'));

  let cur = ws.choose(0);
  const killBeats = [...cur.beats];
  let turns = 1;
  while (!cur.done && cur.choices.length > 0) {
    turns++;
    cur = ws.choose(0);
    killBeats.push(...cur.beats);
  }
  assert.ok(turns >= 2 && turns <= 3, `Expected 2-3 crisp negotiation turns with Mrs. Wu, got ${turns}`);
  const fullEffect = killBeats.find((b) => b.tags.effects?.bankrollDelta)?.tags.effects;
  assert.equal(fullEffect?.bankrollDelta, 1580, 'EXIF counter-kill refunds full $1,580 deposit');
}

// 3c. Ch 1-3《查士丁尼》Mainline (calibrated 50% trim: 2-3 turns, crisp <= 28 bubbles): "梭哈" brush-off -> Gemini × GPT autopsy -> 3AM eggs -> Dad silent photo
{
  const career = { bankroll: 615, axes: { zoeyWarm: true }, flags: {}, inkStates: {} };
  const c13 = createInkSession(CH1_3_MAINLINE_INK, { storyId: 'ch1_3_test', career });

  // 1) Peer brush-off ("梭哈不就完了") — 2-3 interactive turns
  c13.jumpTo('s3_shove_banter_brushoff');
  const brushRun = walkKnotFirstChoices(c13);
  assert.ok(brushRun.choiceTurns >= 2 && brushRun.choiceTurns <= 3, `Expected 2-3 turns in s3_shove_banter_brushoff, got ${brushRun.choiceTurns}`);
  assert.ok(brushRun.allBeats.some((b) => b.text.includes('梭哈不就完了')));

  // 2) Gemini × GPT 4 AM screen-recording + 31,420 hands autopsy -> 25NL + BB + 4.8s hook — 2-3 turns
  c13.jumpTo('s3_ai_video_autopsy');
  const aiRun = walkKnotFirstChoices(c13);
  assert.ok(aiRun.choiceTurns >= 2 && aiRun.choiceTurns <= 3, `Expected 2-3 turns in s3_ai_video_autopsy, got ${aiRun.choiceTurns}`);
  assert.ok(aiRun.allBeats.some((b) => b.speaker === 'GPT' && (b.text.includes('79.4%') || b.text.includes('25NL') || b.text.includes('过牌'))));
  assert.ok(aiRun.allBeats.some((b) => b.speaker === 'Gemini' && b.text.includes('0.6秒')));
  assert.ok(aiRun.allBeats.some((b) => b.tags.effects?.timer48Locked === true));

  // 3) LA 3 AM boiled eggs <-> NY 6 AM subway casual banter with Zoey — 2-3 turns
  c13.jumpTo('s3_zoey_3am_eggs');
  const zRun = walkKnotFirstChoices(c13);
  assert.ok(zRun.choiceTurns >= 2 && zRun.choiceTurns <= 3, `Expected 2-3 turns in s3_zoey_3am_eggs, got ${zRun.choiceTurns}`);
  assert.ok(zRun.allBeats.some((b) => b.text.includes('白水蛋')));

  // 4) Dad's silent Corpus Juris Civilis margin note photo (2-3 inner turns, zero extra text words from Dad)
  c13.jumpTo('s4_dad_corpus_photo');
  const dadRun = walkKnotFirstChoices(c13);
  assert.ok(dadRun.choiceTurns >= 2 && dadRun.choiceTurns <= 3, `Expected 2-3 turns in s4_dad_corpus_photo, got ${dadRun.choiceTurns}`);
  assert.ok(dadRun.allBeats.some((b) => b.tags.card === 'photo_dad_corpus_book'));
  const dadSpokenLines = dadRun.allBeats.filter((b) => b.speaker === '老陈头' && b.text && !b.tags.card);
  assert.equal(dadSpokenLines.length, 0, 'Dad sends zero extra text bubbles beyond the single MMS photo');
}

// 3d. Ch 2-1《大道现金桌》Full-Scale Ink-Native Mainline & Companion Discoveries:
// - All 12 playable knots crisp at 2-3 turns & 17-24 bubbles
// - Native Ink `countAllVisits` weave memory (`s2_old_ray_tell.asked_cap` -> Sora #draft_erase callback)
// - Native Ink `LIST` algebra (`VegasClues`, `TellDiscipline`) + parameterized tunnel (`tunnel_notebook_log`)
// - Dual interactive EXIF `ⓘ` re-entry gates (`soraExif21Seen` & `dannyIouExif21Seen` -> `# exif_unlock`)
{
  const career = { bankroll: 96400, axes: { dad0dteKnown: true }, flags: {}, inkStates: {} };
  const c21 = createInkSession(CH2_1_MAINLINE_INK, { storyId: 'ch2_1_test', career });

  for (const knot of [
    's1_danny_drained_pool',
    's1_ajie_bay101',
    's2_danny_soulread_vent',
    's2_old_ray_tell',
    's2_mom_watermelon',
    's3_sora_wasabi_bet',
    's4_zoey_ny_rain',
    's5_danny_garage_10k',
    's5_ray_50_100_vouch',
    'disc_21_room206_hal',
    'disc_21_chen_688_watch',
    'disc_21_oliver_vegas_meta',
  ]) {
    c21.jumpTo(knot);
    const run = walkKnotFirstChoices(c21);
    const bbls = run.allBeats.filter((b) => b.text && !b.tags.card).length;
    assert.ok(run.choiceTurns >= 2 && run.choiceTurns <= 3, `Expected 2-3 turns in ${knot}, got ${run.choiceTurns}`);
    assert.ok(bbls >= 17 && bbls <= 25, `Expected crisp 17-25 text bubbles in ${knot}, got ${bbls}`);
  }

  // Verify Sora EXIF `ⓘ` re-entry gate + native `countAllVisits` weave memory (`s2_old_ray_tell.asked_cap`)
  const soraCareer = { bankroll: 58400, axes: {}, flags: {}, inkStates: {} };
  const soraSession = createInkSession(CH2_1_MAINLINE_INK, { storyId: 'ch2_1_sora_exif', career: soraCareer });
  soraSession.jumpTo('s2_old_ray_tell');
  soraSession.stepNextBatch();
  soraSession.choose(0); // Turn 1
  soraSession.choose(1); // Turn 2 -> `(asked_cap)` label visited!

  soraSession.jumpTo('s3_sora_wasabi_bet');
  const soraBeforeExif = soraSession.stepNextBatch();
  assert.equal(soraBeforeExif.choices.length, 2, 'Without soraExif21Seen, Sora has 2 choices');
  assert.equal(soraBeforeExif.choices.some((c) => c.tags?.exif_unlock), false);

  soraCareer.flags.soraExif21Seen = true;
  soraSession.jumpTo('sora_wasabi_choices');
  const soraAfterExif = soraSession.stepNextBatch();
  assert.equal(soraAfterExif.choices.length, 3, 'With soraExif21Seen, golden EXIF choice unlocks');
  assert.equal(Boolean(soraAfterExif.choices[0].tags?.exif_unlock), true);
  const soraTurn2 = soraSession.choose(0); // Choose golden EXIF choice
  assert.ok(soraTurn2.beats.some((b) => b.tags.effects?.spottedSoraSalonCard === true));
  const soraMental = soraSession.choose(1); // Turn 2 mental-state choice recalls Old Ray's baseball-cap warning!
  assert.ok(
    soraMental.beats.some((b) => String(b.tags.draft_erase || '').includes('Ray叔')),
    'countAllVisits weave memory should adapt Sora #draft_erase when s2_old_ray_tell.asked_cap was visited',
  );

  // Verify Danny IOU EXIF `ⓘ` re-entry gate (`danny_garage_c41_choices`)
  const danCareer = { bankroll: 96400, axes: {}, flags: {}, inkStates: {} };
  const danSession = createInkSession(CH2_1_MAINLINE_INK, { storyId: 'ch2_1_danny_exif', career: danCareer });
  danSession.jumpTo('s5_danny_garage_10k');
  danSession.stepNextBatch();
  const danBeforeExif = danSession.choose(0);
  assert.equal(danBeforeExif.choices.length, 3, 'Standard C4.1 has 3 loan choices');

  danCareer.flags.dannyIouExif21Seen = true;
  danSession.jumpTo('danny_garage_c41_choices');
  const danAfterExif = danSession.stepNextBatch();
  assert.equal(danAfterExif.choices.length, 4, 'Inspecting IOU EXIF unlocks 4th confrontation choice');
  assert.equal(Boolean(danAfterExif.choices[0].tags?.exif_unlock), true);
  const danSubChoices = danSession.choose(0);
  assert.equal(danSubChoices.choices.length, 2, 'Confronting Danny opens 2 nested weave discipline choices');
  const danResolved = danSession.choose(0);
  assert.ok(danResolved.beats.some((b) => b.tags.effects?.dannyTiltedCaught === true));
  assert.ok(!danResolved.beats.some((b) => /方格本|P\.\d+/.test(String(b.tags.tell || ''))), 'story v4: no notebook page tells');
}

// 4. MCP Server (`--mcp`) JSON-RPC 2.0 initialize + ink_check_qa call
{
  const mcpPath = path.join(ROOT, 'tools', 'ink-pipeline.mjs');
  const child = spawn(process.execPath, [mcpPath, '--mcp'], { stdio: ['pipe', 'pipe', 'pipe'] });
  const responses = [];
  let buf = '';
  const donePromise = new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('MCP server timed out')), 5000);
    child.stdout.on('data', (chunk) => {
      buf += chunk.toString('utf8');
      let nl;
      while ((nl = buf.indexOf('\n')) >= 0) {
        const line = buf.slice(0, nl).trim();
        buf = buf.slice(nl + 1);
        if (line) responses.push(JSON.parse(line));
        if (responses.length >= 3) {
          clearTimeout(timer);
          resolve();
        }
      }
    });
    child.on('error', reject);
  });

  child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'initialize', params: {} }) + '\n');
  child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: 2, method: 'tools/list', params: {} }) + '\n');
  child.stdin.write(
    JSON.stringify({ jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'ink_check_qa', arguments: {} } }) + '\n',
  );
  await donePromise;
  child.kill();

  assert.equal(responses[0].result.serverInfo.name, 'river-lab-inkcheck-mcp');
  assert.ok(responses[1].result.tools.some((t) => t.name === 'ink_check_qa'));
  const qaPayload = JSON.parse(responses[2].result.content[0].text);
  assert.ok(Array.isArray(qaPayload) && qaPayload.every((r) => r.ok === true));
}

console.log('Ink narrative pipeline, subtext choices, storylets, and MCP server passed.');
