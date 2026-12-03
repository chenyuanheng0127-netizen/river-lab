// Headless Ink Narrative Runtime & Rich-Line Entity Adapter for River Lab
// Keep 100% of River Lab's bespoke iOS 18 Phone UI & 3D Poker Table UI untouched:
// `.ink` files strictly manage dialogue text, subtext choices, state memory, and #tag metadata,
// emitting structured beat objects for our existing UI components to render.

import { Story } from '../../vendor/ink.mjs';

function coerceValue(raw) {
  const s = String(raw ?? '').trim();
  if (s === 'true') return true;
  if (s === 'false') return false;
  if (/^-?\d+(\.\d+)?$/.test(s)) return Number(s);
  return s;
}

export function parseEffectSpec(spec = '') {
  const out = {};
  for (const part of String(spec || '').split(',')) {
    const eq = part.indexOf('=');
    if (eq <= 0) continue;
    const k = part.slice(0, eq).trim();
    const v = coerceValue(part.slice(eq + 1));
    if (k) out[k] = v;
  }
  return out;
}

export function parseInkTags(rawTags = []) {
  const meta = {
    raw: [...rawTags],
    effects: {},
  };
  for (const t of rawTags) {
    const idx = t.indexOf(':');
    const key = (idx >= 0 ? t.slice(0, idx) : t).trim();
    const val = idx >= 0 ? t.slice(idx + 1).trim() : 'true';
    if (key === 'effect') {
      Object.assign(meta.effects, parseEffectSpec(val));
    } else if (key === 'hesitate_ms' || key === 'delay_ms') {
      meta[key] = Number(val) || 600;
    } else {
      meta[key] = val;
    }
  }
  return meta;
}

export function parseSpeakerAndBody(rawLine = '', defaultContact = '') {
  const trimmed = String(rawLine || '').trim();
  const m = /^([A-Za-z0-9\u4e00-\u9fa5·_\s()（）+-]{1,20}?)[：:]\s*(.+)$/s.exec(trimmed);
  if (!m) {
    return { speaker: defaultContact || 'Narrator', text: trimmed, isExplicitSpeaker: false };
  }
  const rawWho = m[1].trim();
  const speaker = rawWho === '我' || rawWho === 'Hero' ? 'Justin' : rawWho;
  return { speaker, text: m[2].trim(), isExplicitSpeaker: true };
}

export function createInkSession(storyData, { storyId = 'default', career = null, spot = null, persistState = true } = {}) {
  const jsonPayload = typeof storyData === 'string' ? storyData : JSON.stringify(storyData);
  const story = new Story(jsonPayload);

  const bindSafe = (name, fn) => {
    try {
      story.BindExternalFunction(name, fn, true);
    } catch {
      // Only bound if declared EXTERNAL in this .ink file
    }
  };

  bindSafe('get_bankroll', () => Number(career?.bankroll ?? 0));
  bindSafe('get_axis', (axisName) => Number(career?.axes?.[axisName] ?? 0));
  bindSafe('has_flag', (flagName) => Boolean(career?.axes?.[flagName] ?? career?.flags?.[flagName]));
  bindSafe('get_pot_bb', () => Number(spot?.potBb ?? 0));
  bindSafe('is_timer_48', () => Boolean(spot?.timer48));

  if (persistState && career?.inkStates?.[storyId]) {
    try {
      story.state.LoadJson(career.inkStates[storyId]);
    } catch {
      // Ignore stale schema snapshot on hot reload
    }
  }

  let activeContact = '';

  function saveSnapshot() {
    if (!persistState || !career || typeof career !== 'object') return;
    career.inkStates ||= {};
    try {
      career.inkStates[storyId] = story.state.ToJson();
    } catch {
      // Ignore transient serialization failure
    }
  }

  function jumpTo(knotOrStitch) {
    story.ChoosePathString(knotOrStitch);
    saveSnapshot();
  }

  function stepNextBatch(maxBeats = 64) {
    const beats = [];
    let pending = null;
    let guard = 0;

    const mergePending = (nextTags) => {
      if (!pending) return nextTags;
      const merged = {
        ...pending,
        ...nextTags,
        raw: [...(pending.raw || []), ...(nextTags.raw || [])],
        effects: { ...(pending.effects || {}), ...(nextTags.effects || {}) },
      };
      pending = null;
      return merged;
    };

    const hasStandalonePayload = (p) =>
      p && (Object.keys(p.effects).length > 0 || p.card || p.banner || p.tapback_last || p.draft_erase || p.tell);

    while (story.canContinue && guard < maxBeats) {
      guard++;
      const rawText = story.Continue();
      const curTags = parseInkTags(story.currentTags || []);
      if (
        hasStandalonePayload(pending) &&
        ((curTags.contact && pending.contact && curTags.contact !== pending.contact) ||
          (curTags.draft_erase && pending.draft_erase))
      ) {
        beats.push({
          speaker: pending.speaker || pending.contact || activeContact || 'System',
          contact: pending.contact || activeContact,
          text: '',
          dir: 'in',
          tags: pending,
        });
        pending = null;
      }
      if (curTags.contact) activeContact = curTags.contact;
      const trimmed = rawText.trim();
      if (!trimmed) {
        pending = mergePending(curTags);
        continue;
      }
      const tags = mergePending(curTags);
      const parsed = parseSpeakerAndBody(trimmed, tags.speaker || tags.who || activeContact);
      beats.push({
        speaker: tags.speaker || parsed.speaker,
        contact: activeContact || (parsed.speaker !== 'Justin' ? parsed.speaker : ''),
        text: parsed.text,
        dir: parsed.speaker === 'Justin' ? 'out' : 'in',
        tags,
      });
    }

    if (hasStandalonePayload(pending)) {
      beats.push({
        speaker: pending.speaker || pending.contact || activeContact || 'System',
        contact: pending.contact || activeContact,
        text: '',
        dir: 'in',
        tags: pending,
      });
      pending = null;
    }

    const choices = (story.currentChoices || []).map((c, index) => ({
      index,
      id: `ink-choice-${index}`,
      label: c.text.trim(),
      tags: parseInkTags(c.tags || []),
    }));
    saveSnapshot();
    return { beats, choices, done: !story.canContinue && choices.length === 0 };
  }

  function choose(choiceIndex) {
    story.ChooseChoiceIndex(choiceIndex);
    return stepNextBatch();
  }

  function getVar(name) {
    try {
      return story.variablesState.$(name);
    } catch {
      return undefined;
    }
  }

  function setVar(name, val) {
    try {
      story.variablesState.$(name, val);
      saveSnapshot();
    } catch {
      // Variable not declared in this .ink file
    }
  }

  return {
    story,
    jumpTo,
    stepNextBatch,
    choose,
    getVar,
    setVar,
    saveSnapshot,
  };
}
