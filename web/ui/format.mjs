// Small formatting helpers shared by every view.
import { RANK_CHARS, suitOf } from '../core/cards.mjs';

export const $ = id => document.getElementById(id);
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const money = n => {
  const v = Number(n || 0);
  return Number.isInteger(v)
    ? v.toLocaleString('en-US')
    : v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};
export const signed = n => `${n > 0 ? '+' : n < 0 ? '−' : ''}${money(Math.abs(n))}`;
export const pct = (x, digits = 0) => x === null || x === undefined || !Number.isFinite(x) ? '—' : `${(x * 100).toFixed(digits)}%`;
export const bb = (amount, bigBlind) => `${(amount / Math.max(1, bigBlind)).toFixed(amount / bigBlind >= 100 ? 0 : 1)} BB`;
export const sleep = ms => new Promise(r => setTimeout(r, Math.max(0, ms)));

/** Copy text on both localhost and plain-HTTP LAN origins where navigator.clipboard is unavailable. */
export async function copyText(text) {
  const value = String(text ?? '');
  try {
    if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(value); return true; }
  } catch { /* fall through to textarea fallback */ }
  try {
    const area = Object.assign(document.createElement('textarea'), { value, readOnly: true });
    area.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
    document.body.appendChild(area);
    area.focus(); area.select(); area.setSelectionRange(0, value.length);
    const ok = document.execCommand('copy');
    area.remove();
    return !!ok;
  } catch { return false; }
}

const SUIT_GLYPH = ['♠', '♥', '♦', '♣'];

/** Card markup. Face-down when `down`; `undefined` card renders an empty slot. */
export function cardHTML(card, { size = '', down = false, cls = '' } = {}) {
  if (card === undefined || card === null || card < 0) return `<span class="card ${size} empty ${cls}"></span>`;
  const r = card % 13, s = suitOf(card), rank = r === 8 ? '10' : RANK_CHARS[r], glyph = SUIT_GLYPH[s];
  const red = s === 1 || s === 2 ? 'red' : '', ten = r === 8 ? 'ten' : '';
  return `<span class="card ${size} ${red} s-${s} ${down ? 'down' : ''} ${cls}" data-card="${card}" aria-label="${down ? '暗牌' : glyph + rank}">`
    + `<span class="face"><span class="rank ${ten}">${rank}</span><span class="pip"></span><span class="big"></span><span class="rank2 ${ten}">${rank}</span><span class="pip2"></span></span>`
    + `<span class="back"></span></span>`;
}

export function miniCard(card) {
  if (card === undefined || card < 0) return '';
  const r = card % 13, s = suitOf(card);
  return `<span class="mini-card s-${s} ${s === 1 || s === 2 ? 'red' : ''}">${r === 8 ? '10' : RANK_CHARS[r]}${SUIT_GLYPH[s]}</span>`;
}

export function cardsText(cards) {
  return (cards || []).map(c => `${c % 13 === 8 ? '10' : RANK_CHARS[c % 13]}${SUIT_GLYPH[suitOf(c)]}`).join(' ');
}

/** Two-letter monogram: CJK names use the first character, Latin names the initials. */
export function initials(name = '') {
  const cjk = name.match(/[一-鿿]/);
  if (cjk) return { text: cjk[0], cjk: true };
  const parts = name.trim().split(/\s+/);
  const text = parts.length > 1 ? parts[0][0] + parts[1][0] : name.slice(0, 2);
  return { text: text.toUpperCase(), cjk: false };
}

const DENOMS = [[100000, 'c100k'], [25000, 'c25k'], [5000, 'c5k'], [1000, 'c1k'], [500, 'c500'], [100, 'c100'], [50, 'c50'], [10, 'c10']];

/** Chip stack markup for an amount: largest denominations at the bottom, max ~9 chips. */
export function chipsHTML(amount, { max = 9, cols = 1 } = {}) {
  let left = Math.max(0, Math.round(amount)), chips = [];
  for (const [value, cls] of DENOMS) {
    while (left >= value && chips.length < 40) { chips.push(cls); left -= value; }
  }
  if (!chips.length && amount > 0) chips.push('c10');
  if (chips.length > max) {
    // keep the look of the big chips, compress the count
    const big = chips.slice(0, max - 2), small = chips.slice(-2);
    chips = [...big, ...small];
  }
  if (cols <= 1) return chips.map((cls, i) => `<i class="chip ${cls}" style="--i:${i}"></i>`).join('');
  // several stacks side by side (the pot): big chips first, at most `per` high
  const per = Math.max(3, Math.ceil(chips.length / cols));
  return chips.map((cls, i) => `<i class="chip ${cls}" style="--i:${i % per};--col:${Math.floor(i / per)}"></i>`).join('');
}

export function actionLabel(h, { short = false } = {}) {
  switch (h.type) {
    case 'blind': {
      // old saves carry Chinese labels ("小盲", "抓头 400"); new ones may carry English
      const l = String(h.label || '');
      const name = /小盲|\bSB\b/i.test(l) ? 'SB' : /抓头|straddle/i.test(l) ? 'Straddle' : /大盲|\bBB\b/i.test(l) ? 'BB' : 'Blind';
      return `${name} ${money(h.amount)}`;
    }
    case 'fold': return 'Fold';
    case 'check': return 'Check';
    case 'call': return h.allIn ? `All-in ${money(h.amount)}` : `Call ${money(h.amount)}`;
    case 'raise': {
      const to = money(h.raiseTo ?? h.amount);
      if (h.allIn) return `All-in ${to}`;
      return h.bet || h.toCall === 0 ? `Bet ${to}` : `${short ? 'Raise' : 'Raise to'} ${to}`;
    }
    case 'refund': return `退回 ${money(h.amount)}`;
    case 'payout': return `赢得 ${money(h.amount)}`;
    case 'squid-payout': return `鱿鱼结算 +${money(h.amount)}`;
    default: return '';
  }
}

export function positionName(button, seat, seats = 8) {
  return ['BTN', 'SB', 'BB', 'UTG', 'UTG+1', 'LJ', 'HJ', 'CO'][(seat - button + seats) % seats];
}

export function toneOf(player) {
  return player?.profile?.color || player?.color || '#9fb8a8';
}

/** Slide a container's indicator (::before / ::after using --ink-x / --ink-w) under its active item. */
export function moveInk(container, selector, { instant = false } = {}) {
  const active = container?.querySelector(selector);
  if (!container || !active || !active.offsetWidth) return;
  if (instant) container.classList.add('ink-instant');
  container.style.setProperty('--ink-x', `${active.offsetLeft}px`);
  container.style.setProperty('--ink-w', `${active.offsetWidth}px`);
  if (instant) requestAnimationFrame(() => requestAnimationFrame(() => container.classList.remove('ink-instant')));
}

// Block-level tags start a new sentence; inline tags (b, span, small…) continue the current one.
const BLOCK_TAG = /^<\/?(p|li|td|th|div|summary|h[1-6]|dd|dt|section|ul|ol|table|tr|thead|tbody|details|br)\b/i;
const KEEP_LOWER = /^(vs|x)\b/;
/**
 * In mixed Chinese/English prose an English term that opens a sentence is capitalised
 * ("pot 130，…" → "Pot 130，…"). Works on text nodes only, so markup and attributes are untouched.
 */
export function capSentences(html) {
  let start = true;
  return String(html ?? '').split(/(<[^>]+>)/).map(part => {
    if (!part) return part;
    if (part[0] === '<') { if (BLOCK_TAG.test(part)) start = true; return part; }
    let out = '';
    for (let i = 0; i < part.length; i++) {
      const ch = part[i];
      if (start && ch >= 'a' && ch <= 'z' && !KEEP_LOWER.test(part.slice(i))) { out += ch.toUpperCase(); start = false; continue; }
      if (start && !/[\s"“「『（(·•—-]/.test(ch)) start = false;
      out += ch;
      if (ch === '。' || ch === '！' || ch === '？') start = true;
    }
    return out;
  }).join('');
}
