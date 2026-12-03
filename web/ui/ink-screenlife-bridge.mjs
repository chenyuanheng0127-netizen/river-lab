// Thin Screenlife UI Playback Adapter for Headless Ink Sessions
// Drives River Lab's existing bespoke iOS 18 Messages / App primitives (`incoming`, `sendDraft`,
// `hesitateDraft`, `dropBanner`, `incomingCard`, `choice`) from `.ink` structured beats & #tags.

import { createInkSession } from '../core/story/ink-runtime.mjs';

/**
 * Play a compiled `.ink` knot through River Lab's native iOS 18 Screenlife UI.
 * All visuals remain 100% River Lab's bespoke components; `.ink` only supplies text, subtext choices, and tags.
 */
export async function playInkScreenlifeKnot(ui, storyData, knotName, hooks, opts = {}) {
  const {
    incoming,
    sendDraft,
    hesitateDraft,
    dropBanner,
    incomingCard,
    composer = '',
    choice,
    waitChoiceId,
    renderCard,
    onContactSwitch,
  } = hooks;

  const session = createInkSession(storyData, {
    storyId: opts.storyId || knotName,
    career: ui.career || null,
    persistState: opts.persistState !== false,
  });

  if (opts.vars) {
    for (const [k, v] of Object.entries(opts.vars)) session.setVar(k, v);
  }

  session.jumpTo(knotName);
  let currentContact = opts.initialContact || '';
  let slotSeq = 0;

  async function renderBatch(batch) {
    for (const beat of batch.beats) {
      const { tags } = beat;
      if (tags.contact && tags.contact !== currentContact) {
        const prevContact = currentContact;
        currentContact = tags.contact;
        if (onContactSwitch) {
          await onContactSwitch(currentContact, prevContact, beat);
        }
      }
      const who = currentContact || beat.contact || beat.speaker;

      if (tags.banner && dropBanner) {
        const parts = tags.banner.split('::').map((s) => s.trim());
        dropBanner(ui, {
          app: parts[0] || 'messages',
          title: parts[1] || who,
          text: parts[2] || beat.text,
        });
      }

      if (tags.draft_erase && hesitateDraft) {
        await hesitateDraft(ui, tags.draft_erase, tags.hesitate_ms || 720);
      }

      if (tags.card && renderCard && incomingCard) {
        const cardMarkup = renderCard(tags.card, beat);
        if (cardMarkup) {
          await incomingCard(ui, who, cardMarkup, tags.delay_ms || 860);
        }
      }

      if (beat.text) {
        const slot = tags.slot || `${knotName}-${++slotSeq}`;
        if (beat.dir === 'out') {
          await sendDraft(ui, beat.text, {
            who,
            time: tags.time,
            slot,
          });
        } else {
          await incoming(ui, beat.speaker || who, beat.text, {
            ms: tags.delay_ms,
            time: tags.time,
            slot,
            tapback: tags.tapback,
          });
        }
      }

      if (tags.tapback_last) {
        const bubbles = ui.screen?.querySelectorAll?.('.ch-chat .ch-bubble');
        const lastBubble = bubbles?.[bubbles.length - 1];
        if (lastBubble && !lastBubble.querySelector('.ch-tapback-pill')) {
          lastBubble.insertAdjacentHTML(
            'afterbegin',
            `<i class="ch-tapback-pill" aria-label="表情回应">${tags.tapback_last}</i>`,
          );
        }
      }

      if (Object.keys(tags.effects).length > 0) {
        ui.onEffect?.(tags.effects);
      }
    }
  }

  let batch = session.stepNextBatch();
  while (true) {
    await renderBatch(batch);
    if (batch.done || batch.choices.length === 0) break;

    const ids = batch.choices.map((c) => c.id);
    ui.controls(
      composer +
        batch.choices
          .map((c, idx) => choice(c.id, c.label, idx))
          .join(''),
    );
    const pickedId = await waitChoiceId(ui, ids);
    const picked = batch.choices.find((c) => c.id === pickedId) || batch.choices[0];
    ui.controls(composer);
    if (Object.keys(picked.tags.effects).length > 0) {
      ui.onEffect?.(picked.tags.effects);
    }
    batch = session.choose(picked.index);
  }

  return session;
}
