import { STAGES_ACT_1_3 } from './stages-act1-3.mjs';
import { STAGES_ACT_4_5 } from './stages-act4-5.mjs';
import { STAGES_ACT_6_9 } from './stages-act6-9.mjs';
import { BACKSTORY_THREADS, CH11_FREE_ROAM_NODES, SIDE_THREADS } from './world-feed.mjs';
import { PRO_TABLE_TALK, COLLUSION_TELLS, BROADCAST_LINES } from './table-talk.mjs';
import { EXTRA_PUZZLES } from './extra-puzzles.mjs';
import { CUTSCENE_SCRIPTS, getCutsceneScript } from './cutscenes.mjs';
import {
  OS_LIFE_STATE,
  WALLET_PASSES,
  FACETIME_CALL_SCRIPTS,
  SCREENLIFE_SEQUENCES,
  STAGE_SCREENLIFE_MAP,
  getScreenlifeSequence,
  getFaceTimeScript,
  getOsLifeState,
} from './screenlife.mjs';
import {
  STORY_STATE_NODES,
  STATE_NODE_BY_STAGE,
  getStageStateNode,
  getChapterClockContext,
  isZoeySleepFocus,
  hasSoraVanished,
  getActiveKnowledgeFlags,
  isContactReachable,
  getInstagramState,
  validateNarrativeStateGraph,
} from './state-graph.mjs';
import {
  T0_AXIS_BOUNDS,
  T0_AXES,
  FAMILY_PROTECTED_AXES,
  applyT0Effects,
  CH12_DEEPENING_TREES,
  CH12_STRANGERS,
  CH12_SOCIAL_HOOKS,
  SOC_X_1_2_LAYOFF_LEAK,
  MYSTERY_1_STEP_2,
  CH12_MYSTERY_THREADS,
  CH12_NODES,
} from './ch1-2-nodes.mjs';
import { createInkSession, parseInkTags, parseEffectSpec } from './ink-runtime.mjs';
import { INK_STORY_DATA as CH1_1_MAINLINE_INK } from './compiled/ch1_1_mainline.ink.mjs';
import { INK_STORY_DATA as CH1_2_MAINLINE_INK } from './compiled/ch1_2_mainline.ink.mjs';
import { INK_STORY_DATA as CH1_3_MAINLINE_INK } from './compiled/ch1_3_mainline.ink.mjs';
import { INK_STORY_DATA as CH2_1_MAINLINE_INK } from './compiled/ch2_1_mainline.ink.mjs';
import { INK_STORY_DATA as CH1_2_FUNDING_INK } from './compiled/ch1_2_funding.ink.mjs';
import { INK_STORY_DATA as TABLE_STORYLETS_INK } from './compiled/table_storylets.ink.mjs';

const TABLE_STORYLET_KNOT_BY_SPEAKER = {
  '烧腊陈叔': 'table_bark_chen_uncle',
  '老 Ray': 'table_bark_old_ray',
  Sora: 'table_bark_sora',
  '老臧': 'table_bark_old_zang',
  '老臧 Arron': 'table_bark_old_zang',
};

export function queryInkTableStorylet(speakerName, spot = {}, career = null) {
  const knot = TABLE_STORYLET_KNOT_BY_SPEAKER[String(speakerName || '').trim()];
  if (!knot) return '';
  try {
    const session = createInkSession(TABLE_STORYLETS_INK, {
      storyId: 'table_storylets',
      career,
      spot,
      persistState: Boolean(career),
    });
    session.jumpTo(knot);
    const batch = session.stepNextBatch(8);
    return batch.beats.find((b) => b.text)?.text || '';
  } catch {
    return '';
  }
}

export const STAGE_SCRIPTS = {
  ...STAGES_ACT_1_3,
  ...STAGES_ACT_4_5,
  ...STAGES_ACT_6_9,
};

export function getStageScript(stageId) {
  return STAGE_SCRIPTS[stageId] || null;
}

export {
  BACKSTORY_THREADS,
  CH11_FREE_ROAM_NODES,
  SIDE_THREADS,
  PRO_TABLE_TALK,
  COLLUSION_TELLS,
  BROADCAST_LINES,
  EXTRA_PUZZLES,
  CUTSCENE_SCRIPTS,
  getCutsceneScript,
  OS_LIFE_STATE,
  WALLET_PASSES,
  FACETIME_CALL_SCRIPTS,
  SCREENLIFE_SEQUENCES,
  STAGE_SCREENLIFE_MAP,
  getScreenlifeSequence,
  getFaceTimeScript,
  getOsLifeState,
  STORY_STATE_NODES,
  STATE_NODE_BY_STAGE,
  getStageStateNode,
  getChapterClockContext,
  isZoeySleepFocus,
  hasSoraVanished,
  getActiveKnowledgeFlags,
  isContactReachable,
  getInstagramState,
  validateNarrativeStateGraph,
  T0_AXIS_BOUNDS,
  T0_AXES,
  FAMILY_PROTECTED_AXES,
  applyT0Effects,
  CH12_DEEPENING_TREES,
  CH12_STRANGERS,
  CH12_SOCIAL_HOOKS,
  SOC_X_1_2_LAYOFF_LEAK,
  MYSTERY_1_STEP_2,
  CH12_MYSTERY_THREADS,
  CH12_NODES,
  createInkSession,
  parseInkTags,
  parseEffectSpec,
  CH1_1_MAINLINE_INK,
  CH1_2_MAINLINE_INK,
  CH1_3_MAINLINE_INK,
  CH2_1_MAINLINE_INK,
  CH1_2_FUNDING_INK,
  TABLE_STORYLETS_INK,
};
