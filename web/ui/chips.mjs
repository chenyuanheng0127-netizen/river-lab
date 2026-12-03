// Commemorative chips — the house presses one for everything worth remembering.
//
// Every achievement is a clay chip you can pick up: a coloured base, contrasting edge inserts, a
// suited mold pressed into the rim and a printed inlay in the middle (the anatomy collectors use for
// real casino chips). The five tiers are five face values, 10 / 25 / 50 / 100 and a 200 plaque — the
// same numbers the achievement engine already awards as points, so a collection has a face value.
// Chips not yet earned are empty wells in the tray. Everything is inline SVG: no assets, no canvas loop.

import { BRAND } from '../brand.mjs';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = n => Number(n || 0).toLocaleString('en-US');
const r2 = n => Math.round(n * 100) / 100;

const IVORY = '#eadfc6';
const BRASS = '#c8ab6e';

/** tier → the chip the house presses for it. Colours follow the usual cage convention (blue 10, green 25, black 100). */
export const CHIP_TIERS = Object.freeze({
  bronze:    { face: 10,  shape: 'chip',   colour: '蓝', clay: ['#41708d', '#1f4359', '#0e2431'], inlay: ['#f4ecd9', '#dbcfb3'], ink: '#17384b', pattern: { n: 6, parts: [[-11, 22, IVORY]] } },
  silver:    { face: 25,  shape: 'chip',   colour: '绿', clay: ['#3f8060', '#1d5239', '#0c2b1d'], inlay: ['#f4ecd9', '#dbcfb3'], ink: '#123625', pattern: { n: 4, parts: [[-17, 34, IVORY], [-3.5, 7, BRASS]] } },
  gold:      { face: 50,  shape: 'chip',   colour: '红', clay: ['#a34046', '#6c2028', '#391015'], inlay: ['#f4ecd9', '#dbcfb3'], ink: '#57151b', pattern: { n: 8, parts: [[-8, 16, IVORY], [20.5, 4, BRASS]] } },
  diamond:   { face: 100, shape: 'chip',   colour: '黑', clay: ['#40382f', '#1a1613', '#070605'], inlay: ['#27201a', '#0d0a08'], ink: '#e6d09b', pattern: { n: 6, parts: [[-14, 28, BRASS], [-4, 8, IVORY]] } },
  prismatic: { face: 200, shape: 'plaque', colour: '牌', clay: ['#f8f1e1', '#e4d8be', '#c9ba99'], inlay: ['#f8f1e1', '#d9ccb0'], ink: '#6a4d17', pattern: null },
});
export const CHIP_TIER_ORDER = Object.freeze(['bronze', 'silver', 'gold', 'diamond', 'prismatic']);
export const CHIP_CATEGORY_ORDER = Object.freeze(['story', 'mystery', 'poker', 'gauntlet']);

const CATEGORY_FALLBACK = Object.freeze({
  story: { label: '公路生涯', desc: '' },
  mystery: { label: '暗线抉择', desc: '' },
  poker: { label: '牌桌神技', desc: '' },
  gauntlet: { label: '试炼殿堂', desc: '' },
});

/** What is printed on each chip's inlay: a couple of characters that only mean something once you have been there. */
export const CHIP_MARKS = Object.freeze({
  ach_ch11_red_badge: '一楼',
  ach_ch12_twenty_three: '23.2',
  ach_ch12_yellow_chips: 'I-5',
  ach_ch13_justinian: 'J',
  ach_ch21_old_ray: '春山',
  ach_ch23_four_eight: '4.8',
  ach_ch32_ten_dollar_gas: '$10',
  ach_ch41_redline: '红线',
  ach_crown_taipei: '台北',
  ach_crown_barcelona: 'BCN',
  ach_crown_trident: '三叉',
  ach_grand_slam: '大满贯',
  ach_origin_zoey_taco: '卷饼',
  ach_origin_card_wolf: 'APR',
  ach_family_mirror: '父子',
  ach_mys_winged_bull: '翼牛',
  ach_mys_foia_8841: '8841',
  ach_mys_clock_tell: '12·3',
  ach_iron_ledger: '零账',
  ach_end_true_highway: '驶离',
  ach_end_cold_peak: '寒峰',
  ach_end_homecoming: '归京',
  ach_poker_first_pot: '首池',
  ach_poker_monster_pot: '50BB',
  ach_poker_show_bluff: '亮牌',
  ach_poker_seven_deuce: '7·2',
  ach_poker_royale: '金刚',
  ach_poker_soul_read: '抓鸡',
  ach_poker_phoenix_10bb: '10BB',
  ach_poker_squid_kraken: '鱿鱼',
  ach_mode_quick_win: '夺冠',
  ach_mode_quick_master: '4×',
  ach_puz_first_s: 'S',
  ach_puz_18_cleared: '18',
  ach_puz_36_grandmaster: '三十六',
  ach_study_grinder: '复盘',
});

// ------------------------------------------------------------------ item model

/** A chip as the UI sees it. A secret that is still locked never carries its real name, text or mark. */
export function normalizeChipItem(input) {
  if (!input || typeof input !== 'object') return null;
  const raw = input.achievement
    ? { ...input.achievement, unlocked: true, unlockedAt: input.record?.at ?? input.record?.unlockedAt ?? input.unlockedAt ?? Date.now(), unlockedStageId: input.record?.stageId ?? input.record?.unlockedStageId ?? input.unlockedStageId ?? null }
    : input;
  const unlocked = Boolean(raw.unlocked);
  const sealed = Boolean(raw.secret) && !unlocked;
  const tier = CHIP_TIERS[raw.tier] ? raw.tier : 'bronze';
  const category = CATEGORY_FALLBACK[raw.category] ? raw.category : 'story';
  const progress = raw.progress && typeof raw.progress === 'object' && Number(raw.progress.max) > 0
    ? { current: Math.max(0, Math.min(Number(raw.progress.max), Number(raw.progress.current) || 0)), max: Number(raw.progress.max) }
    : null;
  return {
    id: String(raw.id || ''),
    tier,
    category,
    face: CHIP_TIERS[tier].face,
    points: Number.isFinite(Number(raw.points)) ? Number(raw.points) : CHIP_TIERS[tier].face,
    unlocked,
    sealed,
    secret: Boolean(raw.secret),
    mark: sealed ? '' : (CHIP_MARKS[raw.id] || ''),
    title: sealed ? '未揭晓' : String(raw.displayTitle || raw.title || ''),
    subtitle: sealed ? '' : String(raw.displaySubtitle || raw.subtitle || ''),
    flavor: sealed ? '有些真相只留在尚未翻开的河牌之后。' : String(raw.displayFlavor || raw.flavor || ''),
    condition: sealed ? '' : String(raw.conditionHint || ''),
    progress: sealed ? null : progress,
    unlockedAt: unlocked ? (raw.unlockedAt ?? raw.at ?? null) : null,
    unlockedStageId: unlocked ? (raw.unlockedStageId ?? raw.stageId ?? null) : null,
  };
}

export function normalizeChipSummary(summary) {
  const s = summary || {};
  const items = (Array.isArray(s.items) ? s.items : []).map(normalizeChipItem).filter(Boolean);
  const owned = items.filter(x => x.unlocked);
  const byCategory = {};
  for (const id of CHIP_CATEGORY_ORDER) {
    const list = items.filter(x => x.category === id);
    byCategory[id] = {
      id,
      label: s.byCategory?.[id]?.label || CATEGORY_FALLBACK[id].label,
      desc: s.byCategory?.[id]?.desc || CATEGORY_FALLBACK[id].desc,
      items: list,
      total: list.length,
      owned: list.filter(x => x.unlocked).length,
    };
  }
  const byTier = {};
  for (const id of CHIP_TIER_ORDER) {
    const list = items.filter(x => x.tier === id);
    byTier[id] = { id, face: CHIP_TIERS[id].face, total: list.length, owned: list.filter(x => x.unlocked).length };
  }
  return {
    items,
    total: items.length,
    owned: owned.length,
    value: owned.reduce((sum, x) => sum + x.points, 0),
    maxValue: items.reduce((sum, x) => sum + x.points, 0),
    rankTitle: String(s.rankTitle || ''),
    byCategory,
    byTier,
  };
}

// ------------------------------------------------------------------ drawing

const C = 60;
function polar(r, deg) {
  const a = (deg - 90) * Math.PI / 180;
  return [r2(C + r * Math.cos(a)), r2(C + r * Math.sin(a))];
}
function sector(rIn, rOut, a0, a1) {
  const [x0, y0] = polar(rOut, a0), [x1, y1] = polar(rOut, a1), [x2, y2] = polar(rIn, a1), [x3, y3] = polar(rIn, a0);
  return `M${x0} ${y0}A${rOut} ${rOut} 0 0 1 ${x1} ${y1}L${x2} ${y2}A${rIn} ${rIn} 0 0 0 ${x3} ${y3}Z`;
}
function arc(r, a0, a1) {
  const [x0, y0] = polar(r, a0), [x1, y1] = polar(r, a1);
  return `M${x0} ${y0}A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1}`;
}

function markSpec(mark) {
  const n = [...String(mark)].length;
  if (/[㐀-鿿]/.test(mark)) return { cls: 'cjk', size: n <= 1 ? 31 : n === 2 ? 22.5 : 15.5 };
  return { cls: 'lat', size: n <= 1 ? 42 : n === 2 ? 32 : n === 3 ? 25 : n === 4 ? 20.5 : 17 };
}

/** Shared gradients, filters and text paths. One hidden <svg> per document; chips refer to it by id. */
export const CHIP_DEFS_SVG = `<svg id="chipDefs" width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute;left:-9999px;top:0;overflow:hidden">
<defs>
${CHIP_TIER_ORDER.map(id => {
  const t = CHIP_TIERS[id];
  return `<radialGradient id="chipClay-${id}" cx="34%" cy="26%" r="86%"><stop offset="0" stop-color="${t.clay[0]}"/><stop offset=".52" stop-color="${t.clay[1]}"/><stop offset="1" stop-color="${t.clay[2]}"/></radialGradient>
<radialGradient id="chipInlay-${id}" cx="40%" cy="30%" r="80%"><stop offset="0" stop-color="${t.inlay[0]}"/><stop offset="1" stop-color="${t.inlay[1]}"/></radialGradient>`;
}).join('\n')}
<linearGradient id="chipSheen" x1=".16" y1=".08" x2=".84" y2=".96"><stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset=".42" stop-color="#fff" stop-opacity="0"/><stop offset=".62" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".42"/></linearGradient>
<linearGradient id="chipNacre" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f2c4b0" stop-opacity=".0"/><stop offset=".3" stop-color="#e9b9c9" stop-opacity=".16"/><stop offset=".55" stop-color="#a9d4cf" stop-opacity=".14"/><stop offset=".8" stop-color="#f1dfa6" stop-opacity=".18"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<linearGradient id="chipFoil" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8d6a26"/><stop offset=".45" stop-color="#c9a55a"/><stop offset=".6" stop-color="#7a5a1e"/><stop offset="1" stop-color="#a98339"/></linearGradient>
<radialGradient id="chipWell" cx="50%" cy="62%" r="62%"><stop offset="0" stop-color="#000" stop-opacity=".2"/><stop offset=".8" stop-color="#000" stop-opacity=".44"/><stop offset="1" stop-color="#000" stop-opacity=".62"/></radialGradient>
<linearGradient id="chipWellLip" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".62"/><stop offset=".34" stop-color="#000" stop-opacity="0"/></linearGradient>
<filter id="chipGrain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="1.15" numOctaves="2" seed="7" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .55 -.14"/><feComposite in2="SourceGraphic" operator="in"/></filter>
<path id="chipRimPath" d="M60 8.6A51.4 51.4 0 1 1 59.99 8.6"/>
<path id="chipArcTop" d="M30 60A30 30 0 0 1 90 60"/>
<path id="chipArcBot" d="M25.4 60A34.6 34.6 0 0 0 94.6 60"/>
</defs>
</svg>`;

const RIM_SUITS = Array.from({ length: 6 }, () => '♠ ♥ ♣ ♦').join(' ') + ' ';

function chipFaceSVG(item, t) {
  const inserts = [];
  const { n, parts } = t.pattern;
  for (let i = 0; i < n; i++) {
    const base = (360 / n) * i;
    for (const [off, span, fill] of parts) inserts.push(`<path d="${sector(44.6, 58, base + off, base + off + span)}" fill="${fill}"/>`);
  }
  const m = item.mark ? markSpec(item.mark) : null;
  const dark = item.tier === 'diamond';
  return `
<circle cx="60" cy="60" r="58" fill="url(#chipClay-${item.tier})"/>
<g class="chip-inserts">${inserts.join('')}</g>
<circle cx="60" cy="60" r="58" fill="#000" opacity=".5" filter="url(#chipGrain)"/>
<text class="chip-rim" dy="1.9"><textPath href="#chipRimPath" textLength="322" lengthAdjust="spacing">${RIM_SUITS}</textPath></text>
<circle cx="60" cy="60" r="57.3" fill="none" stroke="#000" stroke-opacity=".5" stroke-width="1.4"/>
<circle cx="60" cy="60" r="45.1" fill="none" stroke="#000" stroke-opacity=".55" stroke-width="1.1"/>
<circle cx="60" cy="60" r="44.1" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width=".6"/>
<circle cx="60" cy="60" r="40.6" fill="url(#chipInlay-${item.tier})"/>
<circle cx="60" cy="60" r="40.6" fill="#000" opacity="${dark ? '.5' : '.26'}" filter="url(#chipGrain)"/>
<g fill="none" stroke="${t.ink}">
  <circle cx="60" cy="60" r="37.6" stroke-width=".7" stroke-opacity=".8"/>
  <circle cx="60" cy="60" r="36.3" stroke-width=".3" stroke-opacity=".7"/>
  <circle cx="60" cy="60" r="26.6" stroke-width=".3" stroke-opacity=".55"/>
</g>
<g fill="${t.ink}">
  <text class="chip-arc"><textPath href="#chipArcTop" startOffset="50%" text-anchor="middle">${esc(BRAND.en)}</textPath></text>
  <text class="chip-arc chip-arc-face"><textPath href="#chipArcBot" startOffset="50%" text-anchor="middle">${t.face}</textPath></text>
  <path d="M27.9 60l2.1-2.1 2.1 2.1-2.1 2.1zM87.9 60l2.1-2.1 2.1 2.1-2.1 2.1z" opacity=".85"/>
  ${m ? `<text class="chip-mark ${m.cls}" x="60" y="60" font-size="${m.size}" text-anchor="middle" dominant-baseline="central">${esc(item.mark)}</text>` : ''}
</g>
<circle cx="60" cy="60" r="58" fill="url(#chipSheen)"/>
<path d="${arc(57.1, 212, 304)}" fill="none" stroke="#f4a940" stroke-opacity=".62" stroke-width="1.1" stroke-linecap="round"/>
<path d="${arc(57.1, 62, 128)}" fill="none" stroke="#7fb0cc" stroke-opacity=".26" stroke-width="1" stroke-linecap="round"/>`;
}

function plaqueFaceSVG(item, t) {
  const m = item.mark ? markSpec(item.mark) : null;
  return `
<rect x="6" y="24" width="108" height="72" rx="7" fill="url(#chipClay-prismatic)"/>
<rect x="6" y="24" width="108" height="72" rx="7" fill="url(#chipNacre)"/>
<rect x="6" y="24" width="108" height="72" rx="7" fill="#000" opacity=".2" filter="url(#chipGrain)"/>
<rect x="6.6" y="24.6" width="106.8" height="70.8" rx="6.4" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="1.2"/>
<g fill="none" stroke="url(#chipFoil)">
  <rect x="11" y="29" width="98" height="62" rx="3.6" stroke-width="1.1"/>
  <rect x="13.4" y="31.4" width="93.2" height="57.2" rx="2.4" stroke-width=".4"/>
</g>
<g fill="url(#chipFoil)">
  <text class="chip-arc chip-arc-face" x="18.5" y="41.5">${t.face}</text>
  <text class="chip-arc chip-arc-face" x="18.5" y="41.5" transform="rotate(180 60 60)">${t.face}</text>
  ${m ? `<text class="chip-mark ${m.cls}" x="60" y="57" font-size="${m.cls === 'cjk' ? Math.min(21, m.size + 5) : Math.min(26, m.size)}" text-anchor="middle" dominant-baseline="central">${esc(item.mark)}</text>` : ''}
  <path d="M44 71.5h13M63 71.5h13" stroke="url(#chipFoil)" stroke-width=".4"/>
  <path d="M60 69.6l1.9 1.9-1.9 1.9-1.9-1.9z"/>
  <text class="chip-arc" x="60" y="81" text-anchor="middle">${esc(BRAND.en)}</text>
</g>
<rect x="6" y="24" width="108" height="72" rx="7" fill="url(#chipSheen)" opacity=".8"/>
<path d="M12.4 24.7H88" fill="none" stroke="#f4a940" stroke-opacity=".7" stroke-width="1" stroke-linecap="round"/>`;
}

function wellSVG(item, t) {
  const m = item.mark ? markSpec(item.mark) : null;
  const ghost = item.sealed
    ? '<text class="chip-mark cjk chip-ghost" x="60" y="60" font-size="26" text-anchor="middle" dominant-baseline="central">?</text>'
    : m ? `<text class="chip-mark ${m.cls} chip-ghost" x="60" y="${t.shape === 'plaque' ? 57 : 60}" font-size="${m.size}" text-anchor="middle" dominant-baseline="central">${esc(item.mark)}</text>` : '';
  // A sealed secret is always a plain round well: its shape must not give the denomination away.
  if (t.shape === 'plaque' && !item.sealed) {
    return `
<rect x="6" y="24" width="108" height="72" rx="7" fill="url(#chipWell)"/>
<rect x="6" y="24" width="108" height="72" rx="7" fill="url(#chipWellLip)"/>
<rect x="6.5" y="24.5" width="107" height="71" rx="6.5" fill="none" stroke="#c8ab6e" stroke-opacity=".3" stroke-width=".8"/>
<path d="M112.6 40V89.5a6 6 0 0 1-6 6H30" fill="none" stroke="#ffe9c0" stroke-opacity=".2" stroke-width=".9" stroke-linecap="round"/>
<rect x="13.4" y="31.4" width="93.2" height="57.2" rx="2.4" fill="none" stroke="#ede4d2" stroke-opacity=".16" stroke-width=".5" stroke-dasharray="1.2 2.6"/>
${ghost}`;
  }
  return `
<circle cx="60" cy="60" r="56" fill="url(#chipWell)"/>
<circle cx="60" cy="60" r="56" fill="url(#chipWellLip)"/>
<circle cx="60" cy="60" r="55.5" fill="none" stroke="#c8ab6e" stroke-opacity=".3" stroke-width=".8"/>
<path d="${arc(54.9, 78, 196)}" fill="none" stroke="#ffe9c0" stroke-opacity=".22" stroke-width=".9" stroke-linecap="round"/>
<circle cx="60" cy="60" r="40.6" fill="none" stroke="#ede4d2" stroke-opacity=".17" stroke-width=".5" stroke-dasharray="1.2 2.6"/>
${ghost}`;
}

/** One chip (or the empty well waiting for it) as an inline SVG string. */
export function chipSVG(itemInput, { title = '' } = {}) {
  const item = itemInput?.face ? itemInput : normalizeChipItem(itemInput);
  if (!item) return '';
  const t = CHIP_TIERS[item.tier];
  const state = item.unlocked ? 'in' : item.sealed ? 'sealed' : 'out';
  const body = item.unlocked ? (t.shape === 'plaque' ? plaqueFaceSVG(item, t) : chipFaceSVG(item, t)) : wellSVG(item, t);
  return `<svg class="chip-svg" data-chip-tier="${item.tier}" data-chip-state="${state}" viewBox="0 0 120 120" role="img" aria-label="${esc(title || item.title)}">${body}</svg>`;
}

/** A plain chip of a tier with nothing printed in the middle — used for legends and icons. */
export function blankChipSVG(tier = 'bronze') {
  const id = CHIP_TIERS[tier] ? tier : 'bronze';
  return chipSVG({ id: '', tier: id, category: 'story', face: CHIP_TIERS[id].face, points: CHIP_TIERS[id].face, unlocked: true, sealed: false, mark: '', title: `${CHIP_TIERS[id].face}` });
}

// ------------------------------------------------------------------ DOM

/** Chips are drawn against shared gradients; call this before putting a chip SVG anywhere outside this module. */
export function ensureChipDefs() {
  if (typeof document === 'undefined' || document.getElementById('chipDefs')) return;
  const holder = document.createElement('div');
  holder.innerHTML = CHIP_DEFS_SVG;
  document.body.appendChild(holder.firstElementChild);
}

function reducedMotion() {
  if (typeof document === 'undefined') return true;
  if (document.body?.classList.contains('reduced-motion')) return true;
  return Boolean(globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);
}

function formatDate(ts) {
  if (!ts) return '';
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) return '';
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
}

function slotHTML(item) {
  const state = item.unlocked ? 'is-in' : item.sealed ? 'is-sealed' : 'is-out';
  const prog = !item.unlocked && item.progress
    ? `<span class="cab-prog" aria-label="进度 ${item.progress.current} / ${item.progress.max}"><i style="width:${Math.round((item.progress.current / item.progress.max) * 100)}%"></i></span><span class="cab-prog-n num">${fmt(item.progress.current)} / ${fmt(item.progress.max)}</span>`
    : '';
  return `<button type="button" class="cab-slot ${state}" data-chip-id="${esc(item.id)}" aria-label="${esc(item.title)}${item.unlocked ? ' · 已入藏' : ' · 未入藏'}">
    <span class="cab-chip">${chipSVG(item)}</span>
    <span class="cab-name">${esc(item.title)}</span>
    ${prog}
  </button>`;
}

/**
 * The full collection: a ledger line on top, then one felt-lined tray per category.
 * `onSelectMedal(item)` receives the original summary item (falls back to opening the inspector).
 */
export function renderChipCabinet(root, summaryInput, { sound, onSelectMedal } = {}) {
  if (!root) return null;
  ensureChipDefs();
  const sum = normalizeChipSummary(summaryInput);
  const rawById = new Map((summaryInput?.items || []).map(x => [x.id, x]));
  root.innerHTML = `
    <section class="cab" aria-label="纪念筹码">
      <header class="cab-ledger">
        <div class="cab-fig"><span class="cab-k">收藏面值</span><p><b class="num">${fmt(sum.value)}</b><i class="num">/ ${fmt(sum.maxValue)}</i></p></div>
        <div class="cab-fig"><span class="cab-k">入藏</span><p><b class="num">${sum.owned}</b><i class="num">/ ${sum.total} 枚</i></p></div>
        ${sum.rankTitle ? `<div class="cab-fig cab-rank"><span class="cab-k">头衔</span><p><b>${esc(sum.rankTitle)}</b></p></div>` : ''}
        <ul class="cab-denoms" aria-label="各面值入藏数">
          ${CHIP_TIER_ORDER.map(id => `<li class="${sum.byTier[id].owned ? 'has' : ''}"><span class="cab-denom-chip">${blankChipSVG(id)}</span><b class="num">${CHIP_TIERS[id].face}</b><em class="num">${sum.byTier[id].owned}/${sum.byTier[id].total}</em></li>`).join('')}
        </ul>
      </header>
      <div class="cab-case">
        ${CHIP_CATEGORY_ORDER.map(id => {
          const cat = sum.byCategory[id];
          if (!cat.total) return '';
          return `<section class="cab-tray" data-cat="${id}">
            <header class="cab-plate">
              <h3>${esc(cat.label)}</h3>
              <span class="num">${cat.owned} / ${cat.total}</span>
              ${cat.desc ? `<p>${esc(cat.desc)}</p>` : ''}
            </header>
            <div class="cab-wells">${cat.items.map(slotHTML).join('')}</div>
          </section>`;
        }).join('')}
      </div>
    </section>`;
  root.querySelectorAll('[data-chip-id]').forEach(btn => {
    btn.addEventListener('click', () => {
      sound?.play?.('chip');
      const raw = rawById.get(btn.dataset.chipId);
      if (typeof onSelectMedal === 'function') onSelectMedal(raw, { list: summaryInput?.items || [] });
      else openChipInspector(raw, { sound, list: summaryInput?.items || [] });
    });
  });
  return root.firstElementChild;
}

/** A short row for small places (the pocket notebook, the trophy room): latest chips first, then the next wells. */
export function renderChipShelf(root, summaryInput, { limit = 12, sound, onOpenFullShowcase } = {}) {
  if (!root) return null;
  ensureChipDefs();
  const sum = normalizeChipSummary(summaryInput);
  const rawById = new Map((summaryInput?.items || []).map(x => [x.id, x]));
  const owned = sum.items.filter(x => x.unlocked).sort((a, b) => (Number(b.unlockedAt) || 0) - (Number(a.unlockedAt) || 0));
  const waiting = sum.items.filter(x => !x.unlocked && !x.sealed);
  const shown = [...owned, ...waiting].slice(0, Math.max(1, limit));
  root.innerHTML = `
    <section class="chip-shelf" aria-label="纪念筹码">
      <header class="chip-shelf-head">
        <p><b class="num">${sum.owned}</b><i class="num">/ ${sum.total}</i><span>面值 <em class="num">${fmt(sum.value)}</em></span></p>
        ${typeof onOpenFullShowcase === 'function' ? '<button type="button" class="link-btn" data-chip-all>全部筹码</button>' : ''}
      </header>
      <div class="chip-shelf-row">
        ${shown.map(item => `<button type="button" class="chip-shelf-slot ${item.unlocked ? 'is-in' : 'is-out'}" data-chip-id="${esc(item.id)}" title="${esc(item.title)}" aria-label="${esc(item.title)}">${chipSVG(item)}</button>`).join('')}
      </div>
    </section>`;
  root.querySelector('[data-chip-all]')?.addEventListener('click', () => { sound?.play?.('button'); onOpenFullShowcase(); });
  root.querySelectorAll('[data-chip-id]').forEach(btn => btn.addEventListener('click', () => {
    sound?.play?.('chip');
    openChipInspector(rawById.get(btn.dataset.chipId), { sound, list: summaryInput?.items || [] });
  }));
  return root.firstElementChild;
}

let inspector = null;

function inspectorHTML(item) {
  const t = CHIP_TIERS[item.tier];
  const cat = CATEGORY_FALLBACK[item.category].label;
  const date = formatDate(item.unlockedAt);
  const stage = item.unlockedStageId ? `第 ${esc(item.unlockedStageId)} 章` : '';
  const foot = item.unlocked
    ? `<p class="ci-stamp"><span>入藏</span>${[date && `<b class="num">${date}</b>`, stage].filter(Boolean).join('<i>·</i>') || '<b>已入藏</b>'}</p>`
    : item.sealed
      ? '<p class="ci-cond"><span>条件</span>未公开。走到那一步，自然会知道。</p>'
      : `<p class="ci-cond"><span>条件</span>${esc(item.condition || '继续打下去。')}</p>`;
  const prog = !item.unlocked && item.progress
    ? `<div class="ci-prog"><span class="cab-prog"><i style="width:${Math.round((item.progress.current / item.progress.max) * 100)}%"></i></span><b class="num">${fmt(item.progress.current)} / ${fmt(item.progress.max)}</b></div>`
    : '';
  return `
    <div class="ci-stage ${item.unlocked ? 'is-in' : 'is-out'}" data-ci-stage>
      <div class="ci-chip" data-ci-chip>${chipSVG(item)}</div>
    </div>
    <div class="ci-text">
      <p class="ci-eyebrow">${esc(cat)}<i>·</i><span class="num">${t.shape === 'plaque' ? '牌匾 ' : ''}${t.face}</span></p>
      <h2>${esc(item.title)}</h2>
      ${item.subtitle ? `<p class="ci-sub">${esc(item.subtitle)}</p>` : ''}
      ${item.flavor ? `<blockquote class="ci-flavor">${esc(item.flavor)}</blockquote>` : ''}
      ${prog}
      ${foot}
    </div>`;
}

/** Pick one chip up and look at it. ← → walk through `list` when one is given. */
export function openChipInspector(itemInput, { sound, list = null, silent = false } = {}) {
  if (typeof document === 'undefined') return null;
  const first = normalizeChipItem(itemInput);
  if (!first) return null;
  ensureChipDefs();
  if (!inspector) {
    const dlg = document.createElement('dialog');
    dlg.className = 'chip-inspect';
    dlg.id = 'chipInspector';
    dlg.innerHTML = `
      <div class="ci-shell">
        <button type="button" class="close-x" data-ci-close aria-label="关闭">×</button>
        <button type="button" class="ci-nav prev" data-ci-nav="-1" aria-label="上一枚">‹</button>
        <button type="button" class="ci-nav next" data-ci-nav="1" aria-label="下一枚">›</button>
        <div class="ci-body" data-ci-body></div>
      </div>`;
    document.body.appendChild(dlg);
    inspector = { dlg, items: [], index: 0, sound: null };
    const step = dir => {
      if (inspector.items.length < 2) return;
      inspector.index = (inspector.index + dir + inspector.items.length) % inspector.items.length;
      inspector.sound?.play?.('chip');
      paint();
    };
    dlg.addEventListener('click', e => {
      if (e.target === dlg || e.target.closest('[data-ci-close]')) { dlg.close(); return; }
      const nav = e.target.closest('[data-ci-nav]');
      if (nav) step(Number(nav.dataset.ciNav));
    });
    dlg.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
    });
    dlg.addEventListener('pointermove', e => {
      const chip = dlg.querySelector('[data-ci-chip]');
      const stage = dlg.querySelector('[data-ci-stage]');
      if (!chip || !stage || reducedMotion()) return;
      const box = stage.getBoundingClientRect();
      const nx = Math.max(-1, Math.min(1, (e.clientX - (box.left + box.width / 2)) / (box.width / 2)));
      const ny = Math.max(-1, Math.min(1, (e.clientY - (box.top + box.height / 2)) / (box.height / 2)));
      chip.style.setProperty('--tilt-x', `${r2(-ny * 9)}deg`);
      chip.style.setProperty('--tilt-y', `${r2(nx * 12)}deg`);
    });
    inspector.step = step;
  }
  function paint() {
    const item = inspector.items[inspector.index];
    const body = inspector.dlg.querySelector('[data-ci-body]');
    body.innerHTML = inspectorHTML(item);
    inspector.dlg.dataset.tier = item.tier;
    inspector.dlg.classList.toggle('has-nav', inspector.items.length > 1);
    inspector.dlg.setAttribute('aria-label', item.title);
  }
  const all = Array.isArray(list) ? list.map(normalizeChipItem).filter(Boolean) : [];
  const at = all.findIndex(x => x.id && x.id === first.id);
  inspector.items = at >= 0 ? all : [first];
  inspector.index = Math.max(0, at);
  inspector.sound = sound || null;
  paint();
  if (!inspector.dlg.open) {
    if (typeof inspector.dlg.showModal === 'function') inspector.dlg.showModal(); else inspector.dlg.setAttribute('open', '');
    if (!silent) sound?.play?.('chip_stack');
  }
  return inspector.dlg;
}

// ------------------------------------------------------------------ unlock toast

const toastQueue = [];
let toastBusy = false;

function toastHost() {
  let host = document.getElementById('chipToastHost');
  if (!host) {
    host = document.createElement('div');
    host.id = 'chipToastHost';
    host.className = 'chip-toast-host';
    host.setAttribute('aria-live', 'polite');
    document.body.appendChild(host);
  }
  return host;
}

function pumpToasts() {
  if (toastBusy) return;
  const next = toastQueue.shift();
  if (!next) return;
  toastBusy = true;
  const { item, raw, sound, onInspect, list } = next;
  const host = toastHost();
  const el = document.createElement('button');
  el.type = 'button';
  el.className = 'chip-toast';
  el.dataset.tier = item.tier;
  el.innerHTML = `
    <span class="chip-toast-chip">${chipSVG(item)}</span>
    <span class="chip-toast-text">
      <span class="chip-toast-k">入藏<i class="num">+${fmt(item.points)}</i></span>
      <b>${esc(item.title)}</b>
      ${item.subtitle ? `<small>${esc(item.subtitle)}</small>` : ''}
    </span>`;
  let done = false;
  const leave = () => {
    if (done) return;
    done = true;
    el.classList.add('out');
    setTimeout(() => { el.remove(); toastBusy = false; pumpToasts(); }, reducedMotion() ? 0 : 320);
  };
  el.addEventListener('click', () => {
    if (typeof onInspect === 'function') onInspect(raw); else openChipInspector(raw, { sound, list });
    leave();
  });
  host.appendChild(el);
  sound?.play?.('medal_unlock', { tier: item.tier });
  setTimeout(leave, 5200);
}

/** A chip lands on the rail: one at a time, each stays long enough to read. */
export function showChipToast(achievementsOrSingle, { sound, onInspect, list = null } = {}) {
  if (typeof document === 'undefined') return 0;
  ensureChipDefs();
  const arr = (Array.isArray(achievementsOrSingle) ? achievementsOrSingle : [achievementsOrSingle]).filter(Boolean);
  let queued = 0;
  for (const raw of arr) {
    const item = normalizeChipItem(raw.achievement ? raw : { ...raw, unlocked: true });
    if (!item) continue;
    toastQueue.push({ item, raw, sound, onInspect, list });
    queued++;
  }
  pumpToasts();
  return queued;
}
