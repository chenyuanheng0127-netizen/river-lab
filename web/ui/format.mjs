// Small formatting helpers shared by every view.
import { RANK_CHARS, suitOf } from '../core/cards.mjs';

export const $ = id => document.getElementById(id);
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const money = n => Number(n || 0).toLocaleString('en-US');
export const signed = n => `${n > 0 ? '+' : n < 0 ? '−' : ''}${money(Math.abs(n))}`;
export const pct = (x, digits = 0) => x === null || x === undefined || !Number.isFinite(x) ? '—' : `${(x * 100).toFixed(digits)}%`;
export const bb = (amount, bigBlind) => `${(amount / Math.max(1, bigBlind)).toFixed(amount / bigBlind >= 100 ? 0 : 1)} BB`;
export const sleep = ms => new Promise(r => setTimeout(r, Math.max(0, ms)));

const SUIT_GLYPH = ['♠', '♥', '♦', '♣'];

/** Card markup. Face-down when `down`; `undefined` card renders an empty slot. */
export function cardHTML(card, { size = '', down = false, cls = '' } = {}) {
  if (card === undefined || card === null || card < 0) return `<span class="card ${size} empty ${cls}"></span>`;
  const r = card % 13, s = suitOf(card), rank = r === 8 ? '10' : RANK_CHARS[r], glyph = SUIT_GLYPH[s];
  const red = s === 1 || s === 2 ? 'red' : '';
  return `<span class="card ${size} ${red} s-${s} ${down ? 'down' : ''} ${cls}" data-card="${card}" aria-label="${down ? '暗牌' : glyph + rank}">`
    + `<span class="face"><span class="rank ${r === 8 ? 'ten' : ''}">${rank}</span><span class="pip">${glyph}</span><span class="big">${glyph}</span></span>`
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
export function chipsHTML(amount, { max = 9 } = {}) {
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
  return chips.map((cls, i) => `<i class="chip ${cls}" style="--i:${i}"></i>`).join('');
}

export function actionLabel(h, { short = false } = {}) {
  switch (h.type) {
    case 'blind': return h.label || '盲注';
    case 'fold': return '弃牌';
    case 'check': return '过牌';
    case 'call': return h.allIn ? `全下 ${money(h.amount)}` : `跟注 ${money(h.amount)}`;
    case 'raise': {
      const to = money(h.raiseTo ?? h.amount);
      if (h.allIn) return `全下 ${to}`;
      return h.bet || h.toCall === 0 ? `${short ? '下注' : '下注'} ${to}` : `加注至 ${to}`;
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
