// The live table: a CSS-3D felt with 2D overlays positioned by the same projection maths.
// Every history event becomes an animation (deal, bet, collect, board, fold, showdown, payout).
// The view never decides game logic; it only animates frames rebuilt from the public history.

import { cardHTML, miniCard, chipsHTML, esc, money, initials, toneOf, positionName, actionLabel, sleep } from './format.mjs';
import { handFrames, isRunout } from './frames.mjs';
import { describeHand, bestFive, className, classOf } from '../core/cards.mjs';
import { showdownEquity } from '../core/equity.mjs';
import { squidMultiplier } from '../core/squid.mjs';
import { createArmRig } from './arm.mjs';
import { createHumanDealerRig } from './dealer.mjs';
import { broadcastFeed, createBroadcastStudio } from './broadcast-studio.mjs';

let TABLE_THEMES = null;
let resolveTableThemeMod = null;
try {
  const mod = await import('./art/table-themes.mjs');
  if (mod?.TABLE_THEMES) TABLE_THEMES = mod.TABLE_THEMES;
  if (typeof mod?.resolveTableTheme === 'function') resolveTableThemeMod = mod.resolveTableTheme;
} catch {}

const FALLBACK_THEMES = {
  sgv_daily: {
    id: 'sgv_daily', title: 'SAN GABRIEL', sub: 'DAILY $60/$120',
    felt: ['#18533c', '#103b2a', '#082218'], felt3: '#050c09',
    badge: '圣盖博日赛桌', props: ['plastic_chips', 'coffee_cup'], lightingKey: 'la', dealerType: 'human', goldTie: false,
  },
  sgv_night_mtt: {
    id: 'sgv_night_mtt', title: 'SGV CLUB', sub: 'NIGHT TURBO MTT',
    felt: ['#4e1d26', '#371219', '#1e090d'], felt3: '#0a0406',
    badge: '夜场深筹赛', props: ['ceramic_chips', 'lamp_brass'], lightingKey: 'la', dealerType: 'human', goldTie: false,
  },
  online_dark_desk: {
    id: 'online_dark_desk', title: 'NIGHT GRIND', sub: 'ONLINE HIGH STAKES',
    felt: ['#15394f', '#0d2637', '#06151f'], felt3: '#03080d',
    badge: '深夜多桌客户端', props: ['hud_monitor', 'energy_can'], lightingKey: 'online', dealerType: 'none', goldTie: false,
  },
  wspt_convention: {
    id: 'wspt_convention', title: 'WSPT VEGAS', sub: 'CONVENTION HALL',
    felt: ['#1b4466', '#122f49', '#091b2b'], felt3: '#040a11',
    badge: '维加斯会展大厅', props: ['wspt_plaque', 'timer_puck'], lightingKey: 'vegas', dealerType: 'human', goldTie: false,
  },
  wspt_tv_baller: {
    id: 'wspt_tv_baller', title: 'ARIA STUDIO', sub: 'TV FEATURE TABLE',
    felt: ['#361b47', '#241131', '#12081a'], felt3: '#07030b',
    badge: '电视转播主桌', props: ['rfid_rail', 'camera_rig'], lightingKey: 'vegas', dealerType: 'human', goldTie: true,
  },
  beverly_private: {
    id: 'beverly_private', title: 'BEVERLY HILLS', sub: 'PRIVATE SALON',
    felt: ['#4c281b', '#331910', '#1a0c07'], felt3: '#090402',
    badge: '比佛利私人局', props: ['whiskey_glass', 'brass_ashtray'], lightingKey: 'beverly', dealerType: 'arm', goldTie: false,
  },
  road_cardroom: {
    id: 'road_cardroom', title: 'HIGHWAY 10', sub: 'ROAD CARDROOM',
    felt: ['#1d4f3a', '#133728', '#0a2017'], felt3: '#050c08',
    badge: '公路牌室', props: ['oak_rail', 'bounty_chip'], lightingKey: 'motel', dealerType: 'human', goldTie: false,
  },
  desert_casino: {
    id: 'desert_casino', title: 'DESERT PALACE', sub: 'CASH & SATELLITE',
    felt: ['#55311b', '#3b2010', '#201007'], felt3: '#0a0502',
    badge: '沙漠巡回赛厅', props: ['clay_rack', 'neon_rim'], lightingKey: 'motel', dealerType: 'human', goldTie: false,
  },
  taipei_tour: {
    id: 'taipei_tour', title: 'TAIPEI TOUR', sub: 'XINYI CHAMPIONSHIP',
    felt: ['#184e4a', '#103634', '#081f1e'], felt3: '#040b0a',
    badge: '台北信义锦标桌', props: ['jade_button', 'oolong_cup'], lightingKey: 'taipei', dealerType: 'human', goldTie: false,
  },
  europe_ect: {
    id: 'europe_ect', title: 'ECT EUROPE', sub: 'MEDITERRANEAN MAIN',
    felt: ['#1a3c63', '#112844', '#081526'], felt3: '#040912',
    badge: '欧洲巡回主桌', props: ['silver_inlay', 'espresso_cup'], lightingKey: 'europe', dealerType: 'human', goldTie: false,
  },
  jeju_gpc: {
    id: 'jeju_gpc', title: 'GPC JEJU', sub: 'SHINHWA VIP ROOM',
    felt: ['#1a3556', '#10233b', '#071220'], felt3: '#03070d',
    badge: '济州神桦高额桌', props: ['squid_marker', 'gold_plaque'], lightingKey: 'jeju', dealerType: 'human', goldTie: false,
  },
  macau_titan: {
    id: 'macau_titan', title: 'TITAN MACAU', sub: 'WORLD MAIN EVENT',
    felt: ['#143b31', '#0c2720', '#061511'], felt3: '#030806',
    badge: '澳门泰坦至尊桌', props: ['titan_plaque', '24k_trim'], lightingKey: 'macau', dealerType: 'human', goldTie: true,
  },
};

const CHIP_SET_LABELS = {
  plastic_budget: '普通塑料筹码',
  club_ceramic: '俱乐部陶瓷筹码',
  club_foil: '烫金纪念筹码',
  digital_vector: '线上数字筹码',
  wspt_clay: 'WSPT 粘土筹码',
  wspt_6max_clay: '六人快赛粘土筹码',
  studio_ceramic: '演播室陶瓷筹码',
  marble_inlay: '大理石嵌金筹码',
  gunmetal_composite: '枪灰复合私局筹码',
  bounty_clay: '赏金粘土筹码',
  tech_ceramic: '硅谷陶瓷筹码',
  resort_clay: '度假村粘土筹码',
  jade_ceramic: '青瓷手感筹码',
  crest_porcelain: '欧巡骨瓷筹码',
  gpc_lacquer: '济州漆金筹码',
  envelope_foil: '神秘赏金金箔筹码',
  obsidian_crimson: '黑曜绯红牌板',
  championship_metal: '传奇金属铭牌筹码',
  hu_plaque_gold: '单挑金边牌板',
  world_final_gold: '世界总决赛金筹码',
};

function formatChipSetLabel(chipSet) {
  const raw = String(chipSet || '').trim();
  if (!raw) return '';
  if (CHIP_SET_LABELS[raw]) return CHIP_SET_LABELS[raw];
  const lower = raw.toLowerCase();
  if (lower.includes('plastic')) return '普通塑料筹码';
  if (lower.includes('ceramic') || lower.includes('porcelain')) return '俱乐部陶瓷筹码';
  if (lower.includes('clay')) return '高额粘土筹码';
  if (lower.includes('gold') || lower.includes('foil')) return '传奇金边筹码';
  if (lower.includes('metal') || lower.includes('plaque')) return '金属铭牌筹码';
  return '';
}

function resolveFallbackTheme(venueOrTheme) {
  if (!venueOrTheme) return FALLBACK_THEMES.sgv_daily;
  if (typeof venueOrTheme === 'string') {
    const k = venueOrTheme.trim();
    if (FALLBACK_THEMES[k]) return FALLBACK_THEMES[k];
    if (k === '1-1' || k === 'la' || k === 'normal') return FALLBACK_THEMES.sgv_daily;
    if (k.startsWith('1-')) return FALLBACK_THEMES.sgv_night_mtt;
    if (k === 'online' || k.startsWith('2-')) return FALLBACK_THEMES.online_dark_desk;
    if (k === '3-4') return FALLBACK_THEMES.wspt_tv_baller;
    if (k === 'vegas' || k === 'advanced' || k.startsWith('3-')) return FALLBACK_THEMES.wspt_convention;
    if (k === 'beverly' || k.startsWith('4-')) return FALLBACK_THEMES.beverly_private;
    if (k === '5A-2' || k === '5A-4' || k === '5B-4') return FALLBACK_THEMES.desert_casino;
    if (k === 'motel' || k.startsWith('5A-') || k.startsWith('5B-')) return FALLBACK_THEMES.road_cardroom;
    if (k === 'taipei' || k.startsWith('5C-')) return FALLBACK_THEMES.taipei_tour;
    if (k === 'europe' || k.startsWith('6-')) return FALLBACK_THEMES.europe_ect;
    if (k === 'jeju' || k === 'kpc-squid' || k.startsWith('7-')) return FALLBACK_THEMES.jeju_gpc;
    if (k === 'macau' || k.startsWith('8-') || k.startsWith('9-')) return FALLBACK_THEMES.macau_titan;
    return FALLBACK_THEMES.sgv_daily;
  }
  const key = venueOrTheme.tableTheme || venueOrTheme.theme || venueOrTheme.id || venueOrTheme.stageId || venueOrTheme.tableLevel || venueOrTheme.city;
  let base = resolveFallbackTheme(key);
  if (!venueOrTheme.tableTheme && !venueOrTheme.theme && venueOrTheme.title) {
    const up = String(venueOrTheme.title).toUpperCase();
    if (up.includes('ARIA') || up.includes('BALLER')) base = FALLBACK_THEMES.wspt_tv_baller;
    else if (up.includes('WSPT')) base = FALLBACK_THEMES.wspt_convention;
    else if (up.includes('BEVERLY')) base = FALLBACK_THEMES.beverly_private;
    else if (up.includes('ONLINE')) base = FALLBACK_THEMES.online_dark_desk;
    else if (up.includes('TITAN') || up.includes('MACAU')) base = FALLBACK_THEMES.macau_titan;
    else if (up.includes('GPC') || up.includes('JEJU')) base = FALLBACK_THEMES.jeju_gpc;
    else if (up.includes('ECT') || up.includes('EUROPE')) base = FALLBACK_THEMES.europe_ect;
    else if (up.includes('TAIPEI')) base = FALLBACK_THEMES.taipei_tour;
  }
  return {
    ...base,
    title: venueOrTheme.title || base.title,
    sub: venueOrTheme.sub || base.sub,
    felt: Array.isArray(venueOrTheme.felt) && venueOrTheme.felt.length === 3 ? venueOrTheme.felt : base.felt,
    badge: venueOrTheme.badge || base.badge,
    props: Array.isArray(venueOrTheme.props) ? venueOrTheme.props : base.props,
  };
}

const POS_CN = {
  BTN: '庄',
  SB: '小盲',
  BB: '大盲',
  STR: '抓头',
  UTG: '枪口',
  'UTG+1': '枪口+1',
  LJ: '劫位前',
  HJ: '劫位',
  CO: '关煞',
};

function translateHandDesc(text) {
  if (!text) return '';
  const s = String(text).trim();
  const cleanRank = r => String(r).replace(/s$/i, '');
  if (s === 'Royal Flush') return '皇家同花顺';
  let m;
  if ((m = /^Straight Flush,\s*(\S+)\s+high$/i.exec(s))) return `同花顺（${cleanRank(m[1])} 高）`;
  if ((m = /^Quads\s+(\S+)$/i.exec(s))) return `四条 ${cleanRank(m[1])}`;
  if ((m = /^Full House,\s*(\S+)\s+full of\s+(\S+)$/i.exec(s))) return `葫芦（${cleanRank(m[1])} 带 ${cleanRank(m[2])}）`;
  if ((m = /^Flush,\s*(\S+)\s+high$/i.exec(s))) return `同花（${cleanRank(m[1])} 高）`;
  if ((m = /^Straight,\s*(\S+)\s+high$/i.exec(s))) return `顺子（${cleanRank(m[1])} 高）`;
  if ((m = /^Set of\s+(\S+)$/i.exec(s))) return `暗三条 ${cleanRank(m[1])}`;
  if ((m = /^Trips\s+(\S+)$/i.exec(s))) return `明三条 ${cleanRank(m[1])}`;
  if ((m = /^Three of a Kind,?\s*(\S+)$/i.exec(s))) return `三条 ${cleanRank(m[1])}`;
  if ((m = /^Two Pair,\s*(\S+)\s*&\s*(\S+)$/i.exec(s))) return `两对 ${cleanRank(m[1])} & ${cleanRank(m[2])}`;
  if ((m = /^Pair of\s+(\S+)$/i.exec(s))) return `一对 ${cleanRank(m[1])}`;
  if ((m = /^High Card\s+(\S+)$/i.exec(s))) return `高牌 ${cleanRank(m[1])}`;
  if ((m = /^([2-9TJQKA])\1$/i.exec(s))) return `口袋对 ${m[1].toUpperCase()}`;
  if ((m = /^([2-9TJQKA])([2-9TJQKA])([so])$/i.exec(s))) {
    const a = m[1] === 'T' ? '10' : m[1].toUpperCase();
    const b = m[2] === 'T' ? '10' : m[2].toUpperCase();
    return `${a}${b} ${m[3].toLowerCase() === 's' ? '同花' : '杂色'}`;
  }
  return s;
}

const TABLE_VIEW_STYLE_ID = 'table-view-runtime-styles';
function ensureTableViewStyles() {
  if (typeof document === 'undefined' || !document.head) return;
  if (document.getElementById(TABLE_VIEW_STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = TABLE_VIEW_STYLE_ID;
  style.textContent = `
    .danny-coach-rig {
      position: absolute;
      left: 830px;
      top: 536px;
      width: 112px;
      height: 132px;
      z-index: 44;
      pointer-events: none;
    }
    .danny-coach-rig[hidden] { display: none; }
    .stage.tall .danny-coach-rig {
      left: auto;
      right: 12px;
      top: 636px;
      width: 84px;
      height: 108px;
    }
    .stage.tall .proactive-hand-note {
      left: 50%;
      bottom: 128px;
      width: 250px;
      margin-left: -125px;
      padding: 7px 10px;
    }
    .coach-portrait {
      position: absolute;
      right: 0;
      bottom: 0;
      width: 84px;
      height: 108px;
      border-radius: 6px;
      overflow: hidden;
      border: 1px solid rgba(230, 208, 155, 0.52);
      background: linear-gradient(180deg, rgba(28, 22, 18, 0.96), rgba(10, 8, 7, 0.98));
      box-shadow: 0 10px 26px rgba(0, 0, 0, 0.7);
    }
    .coach-portrait canvas.coach-figure {
      display: block;
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
    }
    .coach-name-tag {
      position: absolute;
      left: 0;
      right: 0;
      bottom: 0;
      padding: 2px 4px;
      background: rgba(10, 8, 7, 0.82);
      border-top: 1px solid rgba(230, 208, 155, 0.25);
      color: var(--brass-hi, #e6d09b);
      font: 600 10px/1.2 var(--f-ui);
      text-align: center;
      letter-spacing: 0.04em;
    }
    .coach-bubble {
      position: absolute;
      right: calc(100% + 12px);
      bottom: 18px;
      width: 256px;
      padding: 9px 12px;
      border-radius: 10px;
      background: rgba(24, 18, 14, 0.95);
      border: 1px solid rgba(230, 208, 155, 0.55);
      color: #f6eedc;
      font: 500 12.5px/1.45 var(--f-ui);
      box-shadow: 0 10px 26px rgba(0, 0, 0, 0.72);
      opacity: 0;
      transform: translateY(6px);
      transition: opacity 0.24s ease, transform 0.24s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .coach-bubble::after {
      content: "";
      position: absolute;
      left: 100%;
      bottom: 14px;
      border: 6px solid transparent;
      border-left-color: rgba(230, 208, 155, 0.55);
    }
    .coach-bubble.in { opacity: 1; transform: none; }
    .coach-bubble.out { opacity: 0; transform: translateY(4px); }
    .coach-bubble[hidden] { display: none; }
    .table-theme-badge {
      position: absolute;
      left: 50%;
      top: 14%;
      transform: translateX(-50%);
      padding: 2px 10px;
      border-radius: 999px;
      background: rgba(8, 6, 5, 0.36);
      border: 1px solid rgba(255, 240, 208, 0.14);
      color: rgba(255, 240, 208, 0.42);
      font: 600 9.5px/1.4 var(--f-ui);
      letter-spacing: 0.14em;
      pointer-events: none;
    }
    .table-props {
      position: absolute;
      inset: 0;
      pointer-events: none;
    }
    .table-prop-chip {
      position: absolute;
      right: 9%;
      top: 16%;
      padding: 2px 7px;
      border-radius: 4px;
      border: 1px solid rgba(255, 240, 208, 0.14);
      background: rgba(12, 10, 9, 0.34);
      color: rgba(255, 240, 208, 0.32);
      font: 500 9px/1.3 var(--f-ui);
      letter-spacing: 0.08em;
    }
  `;
  document.head.appendChild(style);
}

// Two stage designs: a wide oval for desktops/landscape and a tall oval for phones in portrait.
export const LAYOUTS = {
  wide: { name: 'wide', W: 1120, H: 690, cx: 560, cy: 333, hw: 450, hh: 220, tilt: 24, d: 1500, oy: 0.34,
    angles: [90, 146, 187, 230, 270, 310, 353, 34], seatR: [1.01, 1.12], heroY: 610, heroCards: { x: 492, y: 612 }, messageY: 416, betTop: [0.5, 0.3], betSide: [0.62, 0.56] },
  tall: { name: 'tall', W: 500, H: 860, cx: 250, cy: 412, hw: 185, hh: 300, tilt: 20, d: 1300, oy: 0.36,
    angles: [90, 143, 182, 222, 270, 318, 358, 37], seatR: [1.2, 1.06], heroY: 790, heroCards: { x: 205, y: 792 }, messageY: 560, betTop: [0.42, 0.42], betSide: [0.56, 0.5] },
};

function geometry(L) {
  const tilt = L.tilt * Math.PI / 180, oy = L.oy * L.H, ox = L.W / 2;
  const project = (px, py) => {
    const k = L.d / (L.d - py * Math.sin(tilt));
    return { x: ox + (L.cx + px - ox) * k, y: oy + (L.cy + py * Math.cos(tilt) - oy) * k, k };
  };
  const seats = L.angles.map((deg, seat) => {
    const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
    const avatar = project(L.hw * L.seatR[0] * c, L.hh * L.seatR[1] * s);
    const top = s < -0.45;
    const [bx, by] = top ? L.betTop : L.betSide;
    const besideBoard = L.name === 'tall' && Math.abs(s) < 0.35;
    // the hero's chips sit right of centre so they never touch the pot label below the board
    const bet = seat === 0 ? project(L.name === 'tall' ? 0 : L.hw * 0.23, L.hh * 0.6) : besideBoard ? project(L.hw * 0.6 * c, -L.hh * 0.25) : project(L.hw * bx * c, L.hh * by * s);
    // the button sits on the cloth beside its seat; at the far-centre seat it goes to the left, the dealer arm stands on the right
    const da = seat === 4 ? -0.21 : 0.21;
    const dealer = seat === 0 ? project(-L.hw * 0.26, L.hh * 0.68) : project(L.hw * 0.74 * Math.cos(a + da), L.hh * 0.72 * Math.sin(a + da));
    const side = c < -0.35 ? 'left' : c > 0.35 ? 'right' : 'top';
    if (L.name === 'tall') avatar.x = Math.max(60, Math.min(L.W - 60, avatar.x));
    return { avatar, bet, dealer, side, scale: Math.max(0.84, Math.min(1.03, Math.pow(avatar.k, 1.7))) };
  });
  return {
    L, seats, project,
    POT: project(0, L.hh * (L.name === 'tall' ? 0.33 : 0.42)),
    BOARD: project(0, L.hh * (L.name === 'tall' ? 0.04 : 0.06)),
    DECK: project(0, -L.hh * 0.62),
    HERO_CARDS: L.heroCards,
  };
}

export function createTableView(stage, { sound, settings, onSeatClick, onClimax } = {}) {
  ensureTableViewStyles();
  let currentTableStyle = '3d';
  let layout = LAYOUTS.wide, G = geometry(layout), GEOMETRY = G.seats, POT = G.POT, BOARD = G.BOARD, DECK = G.DECK, HERO_CARDS = G.HERO_CARDS;
  let arm = null;                    // the dealer: robot arm or 3D ink-sketch human dealer (ui/cast.mjs draws it)
  let dealerMode = 'arm';            // 'arm' | 'human' | 'none'
  let dealerOpts = { goldTie: false };
  let feltTitle = "JUSTINIAN'S CHIPS", feltSub = 'HIGH LIMIT ROOM';
  let currentTheme = FALLBACK_THEMES.sgv_daily;
  let themeKey = '', note = null, noteHand = null;
  let venue = null, studio = null;
  let hostWidth = 0, hostHeight = 0;
  const coachState = { visible: false, text: '', name: 'Danny', tone: '#e2a366', pose: 'coach_standing' };
  const dealFlipTimers = new Set();
  const dummyRig = () => ({ rect: [0, 0, 1, 1], live: false, tucked: false, step: () => false, head: () => DECK, cardAngle: r => r, deal() {}, ready() {}, street() {}, kick() {}, flash() {}, nod() {}, bow() {}, rest() {}, watch() {}, frame: () => null });
  function mountDealer() {
    const armCanvas = el('tvArm');
    if (!armCanvas) return;
    if (dealerMode === 'none') {
      arm = dummyRig();
      armCanvas.armRig = null;
      armCanvas.classList.remove('on');
      armCanvas.style.display = 'none';
      return;
    }
    armCanvas.style.display = '';
    arm = dealerMode === 'human' ? createHumanDealerRig(G.L, DECK, dealerOpts) : createArmRig(G.L, DECK);
    const [ax, ay, aw, ah] = arm.rect;
    armCanvas.style.cssText = `left:${ax}px;top:${ay}px;width:${aw}px;height:${ah}px`;
    armCanvas.armRig = arm;
  }
  function applyThemeToDOM(theme) {
    if (!theme) return;
    currentTheme = theme;
    const key = JSON.stringify([theme.id, currentTableStyle, theme.felt, theme.felt3, theme.back, feltTitle, feltSub, theme.badge, theme.props, theme.chipSet]);
    if (key === themeKey) return;
    themeKey = key;
    stage.dataset.theme = theme.id || 'sgv_daily';
    stage.dataset.tableStyle = currentTableStyle;
    const plane = stage.querySelector('.table-plane');
    if (plane) { plane.dataset.theme = theme.id || 'sgv_daily'; plane.dataset.tableStyle = currentTableStyle; }
    const felt = theme.felt;
    if (Array.isArray(felt) && felt.length === 3) {
      stage.style.setProperty('--felt-hi', felt[0]);
      stage.style.setProperty('--felt-1', felt[1]);
      stage.style.setProperty('--felt-2', felt[2]);
      stage.style.setProperty('--felt-3', theme.felt3 || '#050a08');
    }
    if (Array.isArray(theme.back) && theme.back.length >= 2) {
      stage.style.setProperty('--back-1', theme.back[0]);
      stage.style.setProperty('--back-2', theme.back[1]);
    }
    const logo = el('tvFeltLogo');
    if (logo) logo.innerHTML = `${esc(feltTitle)}<small>${esc(feltSub)}</small>`;
    const badge = el('tvThemeBadge');
    if (badge) {
      badge.textContent = theme.badge || '';
      badge.hidden = !theme.badge;
    }
    const propsEl = el('tvTableProps');
    if (propsEl) {
      const props = Array.isArray(theme.props) ? theme.props : [];
      propsEl.dataset.props = props.join(',');
      const chipLabel = formatChipSetLabel(theme.chipSet);
      propsEl.innerHTML = chipLabel ? `<span class="table-prop-chip">${esc(chipLabel)}</span>` : '';
    }
  }
  function applyCoachToDOM() {
    const rig = el('dannyCoachRig');
    if (!rig) return;
    rig.hidden = !coachState.visible;
    const fig = rig.querySelector('.coach-figure');
    if (fig) {
      fig.dataset.fig = coachState.name || 'Danny';
      fig.dataset.tone = coachState.tone || '#e2a366';
      fig.dataset.pose = coachState.pose || 'coach_standing';
    }
    const nm = rig.querySelector('.coach-name-tag');
    if (nm) nm.textContent = coachState.name || 'Danny';
    const bubble = rig.querySelector('.coach-bubble');
    if (bubble) {
      if (coachState.text) {
        bubble.textContent = coachState.text;
        bubble.hidden = false;
        bubble.classList.remove('out');
        bubble.classList.add('in');
      } else {
        bubble.textContent = '';
        bubble.classList.remove('in', 'out');
        bubble.hidden = true;
      }
    }
  }
  function syncGeometry() {
    G = geometry(currentTableStyle === 'flat' ? { ...layout, tilt: 0 } : layout);
    GEOMETRY = G.seats; POT = G.POT; BOARD = G.BOARD; DECK = G.DECK; HERO_CARDS = G.HERO_CARDS;
    stage.classList.toggle('tall', layout.name === 'tall');
    // the CSS felt and the JS overlay share one projection: tilt, camera distance and horizon
    stage.style.setProperty('--tilt', `${G.L.tilt}deg`);
    stage.style.setProperty('--persp', `${layout.d}px`);
    stage.style.setProperty('--po', `${layout.oy * 100}%`);
  }
  function reposition() {
    syncGeometry();
    const place = (node, x, y) => { node.style.left = `${x}px`; node.style.top = `${y}px`; };
    place(el('tvPot'), POT.x, POT.y);
    place(el('tvBoard'), BOARD.x, BOARD.y);
    place(el('tvBoard2'), BOARD.x, BOARD.y + (layout.name === 'tall' ? 84 : 98));
    el('tvMessage').style.top = `${BOARD.y - 84}px`;
    el('tvBanner').style.top = `${BOARD.y - (layout.name === 'tall' ? 112 : 104)}px`;
    GEOMETRY.forEach((g, seat) => {
      place(bets[seat], g.bet.x - 15, g.bet.y - 20);
      place(labels[seat], g.bet.x, g.bet.y + 15);
      if (seat) { place(seats[seat], g.avatar.x, g.avatar.y); seats[seat].style.setProperty('--s', g.scale.toFixed(3)); }
    });
    delete el('tvDealer').dataset.button;
    mountDealer();
    if (latest && shown.frames?.[shown.index]) paint(latest, shown.frames[shown.index]);
    document.dispatchEvent(new CustomEvent('codex:rendered'));
  }
  function build() {
    syncGeometry();
    stage.innerHTML = `
    <div class="scene">
      <div class="carpet"></div>
      <div class="table-plane table">
        <div class="table-shadow"></div><div class="table-rail"></div><div class="rail-stitch"></div><div class="table-trim"></div>
        <div class="table-felt"><div class="felt-line"></div><div class="table-theme-badge" id="tvThemeBadge" hidden></div><div class="table-props" id="tvTableProps"></div><div class="felt-logo" id="tvFeltLogo">${esc(feltTitle)}<small>${esc(feltSub)}</small></div></div>
      </div>
    </div>
    <canvas class="dealer-arm" id="tvArm" aria-hidden="true"></canvas>
    <div class="overlay" id="tvOverlay">
      <div class="dealer-btn" id="tvDealer">D</div>
      <div class="pot-zone" id="tvPot" style="left:${POT.x}px;top:${POT.y}px"><div class="chips" id="tvPotChips" style="position:relative"></div><div class="pot-label" id="tvPotLabel">底池 <b>0</b><small></small></div><div class="side-pots" id="tvSidePots"></div></div>
      <div class="board" id="tvBoard" style="left:${BOARD.x}px;top:${BOARD.y}px"></div>
      <div class="board board-run2" id="tvBoard2" style="left:${BOARD.x}px;top:${BOARD.y + (layout.name === 'tall' ? 84 : 98)}px" hidden></div>
      <div class="table-message" id="tvMessage" style="top:${BOARD.y - 84}px"></div>
      <div class="winner-banner" id="tvBanner" style="top:${BOARD.y - (layout.name === 'tall' ? 112 : 104)}px" hidden></div>
      ${GEOMETRY.map((g, seat) => `<div class="chips" data-bet="${seat}" style="left:${g.bet.x - 15}px;top:${g.bet.y - 20}px"></div><div class="bet-label" data-betlabel="${seat}" style="left:${g.bet.x}px;top:${g.bet.y + 15}px" hidden></div>`).join('')}
      ${GEOMETRY.slice(1).map((g, i) => `<div class="seat ${g.side}" data-seat="${i + 1}" style="left:${g.avatar.x}px;top:${g.avatar.y}px;--s:${g.scale.toFixed(3)}"><div class="avatar-wrap"></div><div class="hole compact"></div><div class="plate"></div><div class="bubble-slot"></div></div>`).join('')}
      <div class="hero-seat" id="tvHero" style="top:${layout.heroY}px"><div class="hero-cards"></div><div class="hero-plate"></div><div class="bubble-slot"></div></div>
    </div>
    <div class="danny-coach-rig" id="dannyCoachRig" hidden>
      <div class="coach-portrait">
        <canvas class="figure coach-figure" data-fig="Danny" data-tone="#e2a366" data-pose="coach_standing"></canvas>
        <div class="coach-name-tag">Danny</div>
      </div>
      <div class="coach-bubble" hidden></div>
    </div>
    <aside class="proactive-hand-note" id="proactiveHandNote" aria-label="桌边手记" hidden></aside>
    <div class="fx-layer" id="tvFx"></div>`;
    nodes.clear();
    themeKey = '';
    overlay = el('tvOverlay'); fx = el('tvFx');
    seats = [el('tvHero'), ...overlay.querySelectorAll('.seat[data-seat]')];
    bets = [...overlay.querySelectorAll('[data-bet]')];
    labels = [...overlay.querySelectorAll('[data-betlabel]')];
    el('proactiveHandNote').addEventListener('click', e => {
      if (e.target.closest('.phn-link')) note?.onOpen?.();
    });
    mountDealer();
    applyThemeToDOM(currentTheme);
    applyCoachToDOM();
    studio?.attach();
    target.clear(); displayed.clear();
    overlay.addEventListener('click', e => { const s = e.target.closest('[data-seat]'); if (s) onSeatClick?.(Number(s.dataset.seat)); });
  }
  const nodes = new Map();
  const el = id => {
    if (!nodes.has(id)) nodes.set(id, stage.querySelector('#' + id));
    return nodes.get(id);
  };
  let seats, bets, labels;
  let overlay = null, fx = null;
  // numbers that count instead of jumping: key -> last target / value currently on screen
  const target = new Map(), displayed = new Map();
  build();
  const seatEl = seat => seats[seat];
  const betEl = seat => bets[seat];
  const betLabel = seat => labels[seat];

  let latest = null, pumping = false, idleWaiters = [];
  const shown = { key: null, index: -1, revealed: new Set(), showdownDone: false, frames: null };
  let timerRaf = 0;

  // ------------------------------------------------------------ helpers
  // If the game moved on to another hand mid-animation (or was reset), stop painting the old one at once:
  // the live game object now holds the new hand's cards.
  const STALE = Symbol('stale');
  const keyOf = game => `${game.sessionKey || ''}|${game.handNo}|${game.button}|${(game.startingStacks || []).join(',')}|${game.handUid || ''}`;
  function syncStudio(vs) {
    const feed = broadcastFeed(vs, venue, currentTheme);
    if (feed?.program === studio?.feed.program && feed?.stageId === studio?.feed.stageId) return;
    studio?.destroy();
    studio = feed ? createBroadcastStudio(stage, feed, () => { studio = null; }) : null;
  }
  const stale = () => !latest || keyOf(latest.game) !== shown.key;
  async function guard(promise) { const value = await promise; if (stale()) throw STALE; return value; }
  const speed = () => {
    const base = settings?.animSpeed?.() ?? 1;
    const backlog = latest ? Math.max(0, (latest.game.history?.length || 0) - shown.index) : 0;
    return base * (backlog > 10 ? 0.25 : backlog > 4 ? 0.55 : 1);
  };
  const reduceMotion = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  // While another page of the app (or Title / Room / Cutscene / Screenlife) covers the table,
  // nothing here should animate or emit card/chip sounds in the background.
  const occludedByStory = () => typeof document !== 'undefined' && Boolean(
    document.querySelector('.cine-world.on:not([hidden]), .cine-world:not([hidden]), #phoneOverlay.screenlife-stage-active')
  );
  const onScreen = () => !occludedByStory() && (!fx || fx.getClientRects().length > 0);
  const animationsOn = () => settings?.animations?.() !== false && !document.hidden && !reduceMotion.matches && onScreen();
  const dur = ms => Math.round(ms * speed());
  const play = (name, opts) => { if (!onScreen()) return; sound?.play(name, opts); };

  // ------------------------------------------------------------ motion primitives
  // One motion language for the whole table: things arrive on an ease-out (fast, soft landing),
  // travel between two resting places on an ease-in-out, and leave on an ease-in. Paths are arcs.
  const EASE_OUT = 'cubic-bezier(0.22, 1, 0.36, 1)';
  const EASE_IN_OUT = 'cubic-bezier(0.65, 0, 0.35, 1)';
  const travel = (dist, min, max) => Math.round(Math.max(min, Math.min(max, min + dist * 0.45)));

  /** Keyframes along a quadratic arc from offset `a` to offset `b` (px, relative to the element's resting place). */
  function arc(a, b, { lift = 0, n = 16, s0 = 1, s1 = 1, r0 = 0, r1 = 0, fadeIn = 0, fadeOut = 0, base = '' } = {}) {
    const cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2 - lift, frames = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const x = u * u * a.x + 2 * u * t * cx + t * t * b.x, y = u * u * a.y + 2 * u * t * cy + t * t * b.y;
      const o = Math.min(fadeIn ? Math.min(1, t / fadeIn) : 1, fadeOut ? Math.min(1, (1 - t) / fadeOut) : 1);
      frames.push({ offset: t, opacity: +o.toFixed(3),
        transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${(r0 + (r1 - r0) * t).toFixed(2)}deg) scale(${(s0 + (s1 - s0) * t).toFixed(3)})${base ? ' ' + base : ''}` });
    }
    return frames;
  }

  /** A temporary sprite (cards, chips) that travels from `from` to `to` in stage pixels and is then removed. */
  function fly(html, from, to, { duration = null, cls = '', rotate = 0, rotateTo = 0, scaleFrom = 1, scaleTo = 1, fade = false, fadeIn = 0, lift = null, delay = 0, easing = EASE_OUT } = {}) {
    if (!animationsOn()) return Promise.resolve();
    const node = document.createElement('div');
    node.className = `fly ${cls}`;
    node.innerHTML = html;
    fx.appendChild(node);
    const w = node.offsetWidth / 2, h = node.offsetHeight / 2;
    node.style.left = `${to.x - w}px`; node.style.top = `${to.y - h}px`;
    const dist = Math.hypot(to.x - from.x, to.y - from.y);
    const frames = arc({ x: from.x - to.x, y: from.y - to.y }, { x: 0, y: 0 }, { lift: lift ?? Math.min(64, dist * 0.16), s0: scaleFrom, s1: scaleTo, r0: rotate, r1: rotateTo, fadeIn, fadeOut: fade ? 0.35 : 0 });
    const anim = node.animate(frames, { duration: dur(duration ?? travel(dist, 260, 520)), delay: dur(delay), easing, fill: 'both' });
    return anim.finished.catch(() => {}).then(() => node.remove());
  }

  /** Centre of a resting overlay element, in stage pixels. */
  function restCenter(node) { return { x: node.offsetLeft + node.offsetWidth / 2, y: node.offsetTop + node.offsetHeight / 2 }; }

  /** The real element plays in from `from` to where it already rests, so the landing is seamless. */
  function arriveFrom(node, from, { duration = null, s0 = 0.86, fadeIn = 0.12, lift = null, easing = EASE_OUT } = {}) {
    if (!node || !animationsOn()) return Promise.resolve();
    const c = restCenter(node), a = { x: from.x - c.x, y: from.y - c.y }, dist = Math.hypot(a.x, a.y);
    return node.animate(arc(a, { x: 0, y: 0 }, { lift: lift ?? Math.min(48, dist * 0.18), s0, fadeIn }), { duration: dur(duration ?? travel(dist, 200, 340)), easing, fill: 'backwards' }).finished.catch(() => {});
  }

  /** The real element leaves its resting place for `to`; the caller clears it afterwards. */
  function departTo(node, to, { duration = null, s1 = 0.82, fadeOut = 0.3, lift = null, delay = 0, easing = EASE_IN_OUT } = {}) {
    if (!node || !animationsOn()) return Promise.resolve();
    const c = restCenter(node), b = { x: to.x - c.x, y: to.y - c.y }, dist = Math.hypot(b.x, b.y);
    const anim = node.animate(arc({ x: 0, y: 0 }, b, { lift: lift ?? Math.min(40, dist * 0.12), s1, fadeOut }), { duration: dur(duration ?? travel(dist, 260, 460)), delay: dur(delay), easing, fill: 'forwards' });
    return anim.finished.catch(() => {}).then(() => anim);
  }

  /** A short settle when something lands on a pile (pot, stack). */
  function bump(node, amount = 0.06) {
    if (!node || !animationsOn()) return;
    node.animate([{ transform: 'scale(1)' }, { transform: `scale(${1 + amount})`, offset: 0.35 }, { transform: 'scale(1)' }], { duration: 320, easing: EASE_OUT, composite: 'add' });
  }

  // Write markup only when it changed: persistent nodes keep their CSS transitions and entrance
  // animations play once, when the thing they show actually changes.
  const written = new WeakMap();
  function setHTML(node, html) {
    if (!node || written.get(node) === html) return false;
    node.innerHTML = html; written.set(node, html);
    return true;
  }
  const forget = node => { if (node) written.delete(node); };

  /** Count a number on screen towards its new value instead of jumping. */
  function countTo(key, value, find, { ms = 420, unit = 10 } = {}) {
    if (target.get(key) === value && displayed.get(key) === value) return;
    const node = find();
    if (value === null || value === undefined) { target.delete(key); displayed.delete(key); return; }
    if (target.get(key) === value) { if (node && displayed.has(key) && displayed.get(key) !== value) node.textContent = money(displayed.get(key)); return; }
    const from = displayed.has(key) ? displayed.get(key) : value;
    target.set(key, value);
    if (from === value || !animationsOn()) { displayed.set(key, value); if (node) node.textContent = money(value); return; }
    const start = performance.now(), length = dur(ms);
    if (node) node.textContent = money(from);
    const step = now => {
      if (target.get(key) !== value) return;            // a newer count took over
      const t = Math.min(1, (now - start) / Math.max(1, length)), e = 1 - Math.pow(1 - t, 3);
      const v = t >= 1 ? value : Math.round((from + (value - from) * e) / unit) * unit;
      displayed.set(key, v);
      const n = find(); if (n) n.textContent = money(v);
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  function seatPoint(seat) { return seat === 0 ? { x: layout.W / 2, y: layout.heroY - 10 } : GEOMETRY[seat].avatar; }
  function holePoint(seat) {
    if (seat === 0) return HERO_CARDS;
    const g = GEOMETRY[seat], hole = part(seat, '.hole');
    if (hole?.offsetWidth) return centerOf(hole);
    return { x: g.avatar.x + (g.side === 'right' ? -18 : 18) * g.scale, y: g.avatar.y - 24 * g.scale };
  }

  // ------------------------------------------------------------ painting (static)
  function heroStrength(game, frame) {
    if (frame?.folded?.[0] || game.players[0]?.folded) return '已弃牌';
    const hole = game.players[0].hole || [];
    if (hole.length !== 2) return '';
    const board = frame.board || [];
    if (board.length >= 3) return translateHandDesc(describeHand(hole, board));
    return translateHandDesc(className(classOf(hole[0], hole[1])));
  }

  // Each seat is a set of persistent parts; paint() rewrites a part only when its markup changed.
  function bubbleHTML(frame, seat) {
    const last = frame.last[seat];
    if (!last || frame.complete || last.type === 'blind') return '';
    const kind = last.type === 'raise' ? (last.allIn ? 'allin' : 'raise') : last.type === 'call' && last.allIn ? 'allin' : last.type;
    return `<div class="bubble ${kind}">${esc(actionLabel(last, { short: true }))}</div>`;
  }

  // every seat wears its position, the way a broadcast overlay does
  function posTagHTML(game, seat, pos) {
    const raw = seat === game.smallBlindSeat ? 'SB' : seat === game.bigBlindSeat ? 'BB' : seat === game.straddleSeat ? 'STR' : pos;
    const label = POS_CN[raw] || raw;
    return `<span class="pos-tag p-${raw.replace('+', '').toLowerCase()}">${label}</span>`;
  }
  const squidTagHTML = (game, seat) => {
    const count = game.squidCounts?.[seat] || 0;
    if (!game.squidMode || !count) return '';
    const mult = squidMultiplier(count);
    return `<span class="squid-tag${mult > 1 ? ' boosted' : ''}" data-multiplier="${mult}" title="${count} 条鱿鱼，当前倍率 ×${mult}，价值 ${money(game.squidValues?.[seat] || 0)}"><i class="ico squid"></i>${count}${mult > 1 ? `<b class="squid-multiplier">×${mult}</b>` : ''}</span>`;
  };
  const bountyTagHTML = (vs, seat) => {
    const tournament = vs.tournament || vs.game?.tournament;
    if (tournament?.format === 'mystery') {
      const locked = tournament.remaining > tournament.paidPlaces;
      return `<span class="bounty-tag mystery ${locked ? 'locked' : 'live'}">${locked ? '🔒 进圈开信封' : '✉️ 神秘信封'}</span>`;
    }
    return vs.bounties?.[seat] > 0 ? `<span class="bounty-tag" title="淘汰赏金 $${money(vs.bounties[seat])}">$${money(vs.bounties[seat])}</span>` : '';
  };

  function seatParts(game, frame, seat, vs) {
    const p = game.players[seat];
    if (p.busted || p.out) {
      return { hole: '', avatar: '', plate: p.out ? '' : `<div class="name"><span class="nm muted">${esc(p.name)} · 出局</span></div>`, stack: null, bubble: '', empty: true };
    }
    const tone = toneOf(p);
    const ini = initials(p.name);
    const pos = positionName(game.button, seat);
    const posTag = posTagHTML(game, seat, pos);
    const squid = squidTagHTML(game, seat);
    const bounty = bountyTagHTML(vs, seat);
    const human = vs.humans?.[seat] ? `<span class="human-tag ${vs.connected?.[seat] === false ? 'off' : ''}">${vs.connected?.[seat] === false ? '离线' : '玩家'}</span>` : '';
    const allIn = frame.allIn[seat] && frame.stacks[seat] === 0 && !frame.complete;
    const reveal = (shown.revealed.has(seat) || game.result?.voluntaryShows?.includes(seat)) && p.hole?.length === 2;
    const hole = !frame.folded[seat] && game.handNo > 0 && shown.dealt?.has(seat)
      ? (reveal ? p.hole.map(c => cardHTML(c)) : [cardHTML(0, { down: true }), cardHTML(0, { down: true })]).join('')
      : '';
    return {
      hole,
      avatar: `<div class="ring"></div><div class="avatar ${ini.cjk ? 'cjk' : ''}" style="--tone:${esc(tone)}"><span class="mono">${esc(ini.text)}</span><canvas class="figure" data-fig="${esc(p.name)}" data-tone="${esc(tone)}"></canvas></div>`,
      plate: `<div class="tags">${allIn ? '<span class="stack allin">全下</span>' : `<span class="stack num">${money(frame.stacks[seat])}</span>`}${bounty}</div><div class="name">${posTag}<span class="nm">${esc(p.name)}</span>${human}${squid}</div>`,
      stack: allIn ? null : frame.stacks[seat],
      bubble: bubbleHTML(frame, seat),
      empty: false,
    };
  }

  function heroParts(game, frame, vs) {
    const p = game.players[0];
    const reveal = (p.hole || []).length === 2 && shown.dealt?.has(0);
    const pos = positionName(game.button, 0);
    const squid = squidTagHTML(game, 0);
    const bounty = bountyTagHTML(vs || {}, 0);
    const allIn = frame.allIn[0] && frame.stacks[0] === 0 && !frame.complete;
    return {
      cards: reveal ? p.hole.map(c => cardHTML(c, { down: !!shown.heroDown })).join('') : '',
      plate: `<div class="tags">${posTagHTML(game, 0, pos)}<span class="stack num ${allIn ? 'allin' : ''}">${allIn ? '全下' : money(frame.stacks[0])}</span>${bounty}</div>
        <div class="who"><span class="nm">${esc(p.name === '你' ? '你' : p.name)}</span>${squid}</div><div class="strength">${esc(reveal && !shown.heroDown ? heroStrength(game, frame) : '')}</div>
        <div class="hero-timer" hidden><i></i></div>`,
      stack: allIn ? null : frame.stacks[0],
      bubble: bubbleHTML(frame, 0),
    };
  }

  const bubbles = Array(8).fill('');
  const part = (seat, sel) => seatEl(seat)?.querySelector(sel);

  function paintHandNote(game, frame) {
    const node = el('proactiveHandNote');
    const visible = !!note && note.visible !== false && noteHand === shown.key && !!shown.dealt?.has(0) && !shown.heroDown;
    if (node.hidden !== !visible) node.hidden = !visible;
    if (!visible) return;
    const hole = game.players[0]?.hole || [], board = frame.board || [];
    setHTML(node, `<div class="phn-head"><b>${esc(note.title || '桌边手记')}</b>${note.onOpen ? '<button type="button" class="phn-link">翻开图鉴</button>' : ''}</div>
      <div class="phn-cards">${hole.map(miniCard).join('')}${board.length ? '<span class="phn-vs">＋</span>' + board.map(miniCard).join('') : ''}</div>
      <p class="phn-body">${esc(note.body || '')}</p>`);
  }

  function paint(vs, frame) {
    const game = vs.game;
    for (let seat = 1; seat < 8; seat++) {
      const node = seatEl(seat), parts = seatParts(game, frame, seat, vs);
      setHTML(part(seat, '.hole'), parts.hole);
      setHTML(part(seat, '.avatar-wrap'), parts.avatar);
      setHTML(part(seat, '.plate'), parts.plate);
      countTo(`stack${seat}`, parts.stack, () => part(seat, '.plate .stack.num'));
      bubbles[seat] = parts.bubble;
      node.classList.toggle('empty-seat', !!parts.empty);
      node.classList.toggle('seat-unused', !!game.players[seat]?.out);
      node.classList.toggle('folded', frame.folded[seat]);
      node.classList.toggle('showdown', shown.revealed.has(seat) && !frame.folded[seat]);
      const title = parts.empty ? '' : (vs.seatTitles?.[seat] || '');
      if (node.title !== title) node.title = title;
    }
    const hero = heroParts(game, frame, vs);
    const heroCards = part(0, '.hero-cards');
    setHTML(heroCards, hero.cards);
    heroCards?.classList.toggle('folded', !!frame.folded[0]);
    setHTML(part(0, '.hero-plate'), hero.plate);
    countTo('stack0', hero.stack, () => part(0, '.hero-plate .stack.num:not(.allin)'));
    bubbles[0] = hero.bubble;
    // bets
    for (let seat = 0; seat < 8; seat++) paintBet(seat, frame.bets[seat]);
    // pot: chips in the middle exclude bets still in front of players
    const middle = frame.pot - frame.bets.reduce((a, b) => a + b, 0);
    const potChips = el('tvPotChips');
    if (setHTML(potChips, middle > 0 ? chipsHTML(middle, { max: 12, cols: 3 }) : '')) potChips.style.setProperty('--cols', Math.max(1, new Set([...potChips.children].map(c => c.style.getPropertyValue('--col'))).size));
    const total = frame.complete ? 0 : frame.pot;
    const shownPot = total || (game.result?.totalPot && frame.complete ? game.result.totalPot : 0);
    setHTML(el('tvPotLabel'), `<span>底池</span><b class="num">${money(shownPot)}</b><small>${total ? (total / game.bigBlind).toFixed(1) + ' BB' : ''}</small>`);
    countTo('pot', shownPot, () => el('tvPotLabel')?.querySelector('b'));
    el('tvPot').classList.toggle('empty', !(total || frame.complete));
    paintBoard(frame);
    paintHandNote(game, frame);
    applyShowdownMarks();
    // dealer button
    const d = GEOMETRY[game.button]?.dealer;
    if (d) {
      const b = el('tvDealer');
      if (b.dataset.button !== String(game.button)) {
        b.dataset.button = game.button; b.style.left = d.x + 'px'; b.style.top = d.y + 'px';
      }
    }
    paintLive(vs);
  }

  const betAmounts = new WeakMap();
  function paintBet(seat, amount) {
    const node = betEl(seat), label = betLabel(seat);
    if (betAmounts.get(node) === amount) return;
    betAmounts.set(node, amount);
    setHTML(node, amount > 0 ? chipsHTML(amount, { max: 7 }) : '');
    label.hidden = !(amount > 0);
    label.classList.toggle('show', amount > 0);
    if (amount > 0) label.textContent = money(amount);
  }

  const boardMarkup = (frame, highlight = shown.highlight) => Array.from({ length: 5 }, (_, i) => frame.board[i])
    .map(c => c === undefined ? cardHTML(undefined) : cardHTML(c, { cls: highlight ? (highlight.has(c) ? 'win' : 'dim') : '' })).join('');

  function paintBoard(frame, { highlight = shown.highlight } = {}) {
    setHTML(el('tvBoard'), boardMarkup(frame, highlight));
    const b2 = el('tvBoard2');
    if (frame.board2) {
      if (b2.hidden) b2.hidden = false;
      setHTML(b2, `<span class="board-label">第二次发牌</span>` + frame.board2.map(c => cardHTML(c, { cls: highlight?.run2 ? (highlight.run2.has(c) ? 'win' : 'dim') : '' })).join(''));
    } else if (!b2.hidden) b2.hidden = true;
  }

  // live overlays that change without history events: actor ring, thinking bubble, timers, message
  function paintLive(vs) {
    const game = vs.game;
    const frame = shown.frames?.at(-1);
    const caughtUp = frame && shown.index >= (shown.frames.length - 1);
    for (let seat = 0; seat < 8; seat++) {
      const node = seatEl(seat);
      const active = caughtUp && game.actor === seat && !['complete', 'runout'].includes(game.street);
      node.classList.toggle('active', active);
      node.classList.toggle('thinking', active && vs.thinking?.seat === seat);
      const slot = node.querySelector('.bubble-slot');
      if (active && vs.thinking?.seat === seat && seat !== 0) {
        const label = vs.thinking.label || '思考中', open = slot.querySelector('.bubble.thinking .tl');
        if (open) { if (open.textContent !== label) open.textContent = label; }
        else setHTML(slot, `<div class="bubble thinking"><span class="tl">${esc(label)}</span><span class="thinking-dots"><i></i><i></i><i></i></span></div>`);
      } else setHTML(slot, bubbles[seat]);
    }
    const msg = el('tvMessage');
    let text = '';
    if (game.handNo === 0) text = vs.lobbyMessage || '等待开始';
    else if (!caughtUp) text = '';
    else if (game.street === 'complete') text = '';
    else if (game.street === 'runout') text = '全下 · 协商发牌中';
    else if (game.actor === 0) text = '';
    else if (game.actor >= 0 && !vs.thinking) text = `${esc(game.players[game.actor].name)} 行动中…`;
    if (text) setHTML(msg, text);
    msg.classList.toggle('show', !!text);
    cancelAnimationFrame(timerRaf);
    if (vs.timer && caughtUp) tickTimer(vs.timer);
  }

  function tickTimer(timer) {
    const node = seatEl(timer.seat);
    const left = Math.max(0, timer.deadline - Date.now()), p = left / Math.max(1, timer.total);
    if (timer.seat === 0) {
      const bar = node.querySelector('.hero-timer');
      if (bar) { bar.hidden = false; bar.style.setProperty('--p', p.toFixed(3)); bar.classList.toggle('urgent', left < 6000); }
    } else {
      node.style.setProperty('--p', p.toFixed(3));
      node.classList.toggle('urgent', left < 6000);
    }
    if (left > 0) timerRaf = requestAnimationFrame(() => tickTimer(timer));
  }

  // ------------------------------------------------------------ animations per event
  async function animateDeal(vs) {
    const game = vs.game;
    const seats = [0, 1, 2, 3, 4, 5, 6, 7].filter(s => !game.players[s]?.busted && !game.players[s]?.out && (game.players[s]?.hole?.length === 2));
    shown.dealt = new Set(seats);
    if (!animationsOn()) { studio?.pulse(seats); return; }
    // Lay every card out first (hidden) so each flight lands exactly on the card it becomes.
    shown.heroDown = true;
    paint(vs, shown.frames[0]);
    const seatsSet = new Set(seats);
    const slots = [0, 1, 2, 3, 4, 5, 6, 7].map(s => seatsSet.has(s) ? [...((s === 0 ? part(0, '.hero-cards') : part(s, '.hole'))?.querySelectorAll('.card') || [])] : []);
    const dealKey = shown.key, order = [];
    for (let r = 0; r < 2; r++) for (let j = 1; j <= 8; j++) { const s = (game.button + j) % 8; if (seatsSet.has(s)) order.push([s, r]); }
    // Batch-measure all target card rects & rotations once before hiding/mutating DOM to avoid 16 mid-animation reflows.
    const stageRect = stage.getBoundingClientRect();
    const cardMetrics = new Map();
    for (const [seat, r] of order) {
      const card = slots[seat][r];
      if (!card) continue;
      const to = centerOf(card, stageRect);
      const m = new DOMMatrixReadOnly(getComputedStyle(card).transform);
      cardMetrics.set(card, { to, turn: Math.atan2(m.b, m.a) * 180 / Math.PI, w: card.offsetWidth, h: card.offsetHeight });
    }
    slots.flat().forEach(c => { c.style.visibility = 'hidden'; });
    play('shuffle');
    // the dealer turns round the table once per card, timed to the flights below
    arm.deal(order.map(([seat, r]) => cardMetrics.get(slots[seat][r])?.to || null), order.map((_, i) => dur(240) + dur(i * 55)));
    await guard(sleep(dur(240)));
    const flights = order.map(([seat, r], i) => sleep(dur(i * 55)).then(() => {
      const card = slots[seat][r];
      const info = card && cardMetrics.get(card);
      if (!card || !info || shown.key !== dealKey) return;
      const { to, turn, w, h } = info;
      const from = arm.live ? arm.head() : DECK, tilt = arm.live ? arm.cardAngle(turn) : -26;   // out of the shoe, wherever it is right now
      if (arm.live) arm.kick();
      const sprite = cardHTML(0, { down: true }).replace('<span class="card', `<span style="--w:${w}px;--h:${h}px" class="card`);
      play(dealerMode === 'arm' ? 'arm_deal' : 'deal', { pan: (to.x - layout.W / 2) / (layout.W / 2) });
      return fly(sprite, from, to, { duration: travel(Math.hypot(to.x - DECK.x, to.y - DECK.y), 220, 360), rotate: tilt, rotateTo: turn, scaleFrom: 0.5, scaleTo: seat === 0 ? 1 : GEOMETRY[seat].scale, lift: 26 })
        .then(() => {
          card.style.visibility = '';
          if (shown.key === dealKey && r === 1) studio?.pulse([seat]);
        });
    }));
    await guard(Promise.all(flights));
    // the hero looks at their cards
    const mine = [...(part(0, '.hero-cards')?.querySelectorAll('.card') || [])];
    if (mine.length) {
      await guard(sleep(dur(80)));
      play('flip');
      mine.forEach((c, i) => {
        const tid = setTimeout(() => {
          dealFlipTimers.delete(tid);
          if (shown.key === dealKey && c.isConnected) c.classList.remove('down');
        }, dur(i * 110));
        dealFlipTimers.add(tid);
      });
      await guard(sleep(dur(560)));
    }
    shown.heroDown = false;
    const heroCards = part(0, '.hero-cards');
    if (heroCards) written.set(heroCards, heroParts(game, shown.frames[0], vs).cards);
    const stEl = part(0, '.hero-plate .strength');
    if (stEl) stEl.textContent = heroStrength(game, shown.frames[0]);
  }

  function armReady(count) { const slot = el('tvBoard')?.children[count]; arm.ready(slot ? centerOf(slot) : BOARD); }
  async function animateEvent(vs, frames, i) {
    const f = frames[i], prev = frames[i - 1], h = f.event, game = vs.game;
    const seat = h.seat;
    // the board comes next: the dealer turns to its first empty box while this action plays
    if (h.type !== 'street' && frames[i + 1]?.event?.type === 'street') armReady(f.board.length);
    switch (h.type) {
      case 'blind': case 'call': case 'raise': {
        const allin = h.allIn;
        if (allin && h.type !== 'blind') { play('allin'); arm.flash(); } else play('chip', { count: Math.max(1, Math.min(6, Math.round(Math.log2(1 + h.amount / Math.max(1, game.bigBlind))) + 1)) });
        paint(vs, f);                                   // the stack starts counting down as the chips leave
        const label = betLabel(seat);
        label.classList.remove('show');
        await guard(arriveFrom(betEl(seat), seatPoint(seat), { s0: 0.78 }));
        label.classList.add('show');
        if (allin && h.type !== 'blind') await guard(sleep(dur(260)));
        break;
      }
      case 'check': play('check'); paint(vs, f); await guard(sleep(dur(220))); break;
      case 'fold': {
        play('fold');
        arm.nod(seatPoint(seat));
        if (seat !== 0 && animationsOn()) {
          const from = holePoint(seat);
          paint(vs, f);
          const s = GEOMETRY[seat].scale;
          await guard(fly(`<div class="muck">${cardHTML(0, { down: true })}${cardHTML(0, { down: true })}</div>`, from, { x: POT.x, y: POT.y + 46 }, { fade: true, scaleFrom: s, scaleTo: 0.62, rotateTo: 14, easing: EASE_IN_OUT, lift: 18 }));
        } else { paint(vs, f); await guard(sleep(dur(160))); }
        break;
      }
      case 'street': {
        armReady(prev.board.length);
        // collect: the real bet stacks slide into the pot, one after another
        const bettors = prev.bets.map((b, s) => b > 0 ? s : -1).filter(s => s >= 0);
        if (bettors.length) {
          play('collect');
          const pot = centerOf(el('tvPotChips'));
          for (const s of bettors) betLabel(s).classList.remove('show');
          const anims = await guard(Promise.all(bettors.map((s, k) => departTo(betEl(s), { x: pot.x, y: pot.y - 4 }, { delay: k * 45 }))));
          for (const s of bettors) paintBet(s, 0);
          anims.forEach(a => a?.cancel());              // empty now, so returning them home is invisible
          paint(vs, { ...f, board: prev.board });
          bump(el('tvPotChips'), 0.08);
        }
        // all-in runout: players table their hands, show equities, trigger cinema climax if hero is all-in
        const runout = isRunout(prev) && game.street === 'complete' && game.result?.showdown;
        if (runout) {
          if (!prev.folded[0]) onClimax?.('start', { game, street: f.street, pot: f.pot });
          await guard(revealContenders(vs, { ...prev, bets: prev.bets.map(() => 0), pot: f.pot }));
        }
        // deal the new board cards: they travel face down together, settle, then turn in order
        const newCards = f.board.slice(prev.board.length);
        const isRiverClimax = (runout && !prev.folded[0] && f.board.length === 5) || (game.isCoolerClimaxHand && f.board.length === 5);
        paint(vs, { ...f, board: prev.board });
        const board = el('tvBoard');
        const slots = newCards.map((_, k) => board.children[prev.board.length + k]);
        arm.street(slots.map(slot => slot ? centerOf(slot) : BOARD), newCards.map((_, k) => dur(k * 70)));
        await guard(Promise.all(newCards.map((card, k) => sleep(dur(k * 70)).then(() => {
          const slot = slots[k], to = slot ? centerOf(slot) : BOARD;
          play('deal');
          const from = arm.live ? arm.head() : DECK, tilt = arm.live ? arm.cardAngle(0) : -12;
          if (arm.live) arm.kick();
          return fly(cardHTML(card, { down: true }), from, to, { cls: 'board', duration: travel(Math.hypot(to.x - DECK.x, to.y - DECK.y), 260, 520), rotate: tilt, scaleFrom: 0.6, lift: 22 })
            .then(() => { if (slot?.isConnected) { const fresh = document.createRange().createContextualFragment(cardHTML(card, { down: true })).firstElementChild; slot.replaceWith(fresh); slots[k] = fresh; } });
        }))));
        if (frames[i + 1]?.event?.type === 'street') armReady(f.board.length);   // a runout: stay turned to the board
        await guard(sleep(dur(newCards.length > 1 ? 90 : 40)));
        for (let k = 0; k < newCards.length; k++) {
          if (isRiverClimax && k === newCards.length - 1) {
            onClimax?.('river', { game });
            await guard(sleep(dur(980)));
          }
          play('flip');
          slots[k]?.classList.remove('down');
          await guard(sleep(dur(newCards.length > 1 ? 110 : 60)));
        }
        await guard(sleep(dur(420)));                  // let the last card finish turning
        written.set(board, boardMarkup(f));             // the DOM already shows this board: no rebuild
        paint(vs, f);
        if (runout) { updateEquities(vs, f); await guard(sleep(dur(f.board.length === 5 ? 500 : 900))); }
        else await guard(sleep(dur(80)));
        break;
      }
      case 'run2': {
        paint(vs, f);
        const row = el('tvBoard2');
        const cards = [...row.querySelectorAll('.card')];
        const from = Math.max(0, h.runFrom || 0);
        cards.forEach((c, k) => { if (k >= from) c.classList.add('down'); });
        for (let k = from; k < cards.length; k++) { play('flip'); cards[k].classList.remove('down'); await guard(sleep(dur(320))); }
        await guard(sleep(dur(400)));
        break;
      }
      case 'refund': {
        play('chip', { count: 2 });
        betLabel(seat).classList.remove('show');
        const back = await guard(departTo(betEl(seat), seatPoint(seat), { s1: 0.7 }));
        paint(vs, f);
        back?.cancel();
        break;
      }
      case 'payout': {
        if (!shown.showdownDone) { await guard(showdown(vs, prev)); shown.showdownDone = true; }
        play('collect');
        const from = centerOf(el('tvPotChips'));
        paint(vs, f);
        await guard(fly(chipsHTML(h.amount, { max: 8 }), from, seatPoint(seat), { scaleTo: 0.72, fade: true, duration: travel(Math.hypot(seatPoint(seat).x - from.x, seatPoint(seat).y - from.y), 380, 620) }));
        bump(seat === 0 ? part(0, '.hero-plate') : seatEl(seat), 0.05);
        if (seat === 0) play('win');
        break;
      }
      case 'squid-payout': {
        play('squid');
        const a = seatPoint(h.from), b = seatPoint(seat), modelled = document.documentElement.classList.contains('squid-on');
        const heading = modelled ? Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI + 58 : 0;   // the model swims nose first
        await guard(fly('<i class="ico squid squid-fly"></i>', a, b, { duration: modelled ? 640 : 520, rotate: heading, rotateTo: heading, scaleFrom: modelled ? 0.82 : 1 }));
        paint(vs, f);
        break;
      }
      case 'show': {
        shown.revealed.add(seat);
        paint(vs, f);
        play('flip');
        await guard(sleep(dur(320)));
        break;
      }
      default: paint(vs, f);
    }
  }

  function centerOf(node, s = stage.getBoundingClientRect()) {
    const r = node.getBoundingClientRect();
    const scale = s.width / layout.W;
    return { x: (r.left + r.width / 2 - s.left) / scale, y: (r.top + r.height / 2 - s.top) / scale };
  }

  async function revealContenders(vs, frame, animate = true) {
    const game = vs.game;
    const cleanFrame = frame.bets?.some(b => b > 0) ? { ...frame, bets: frame.bets.map(() => 0) } : frame;
    const contenders = cleanFrame.folded.map((f, s) => f ? -1 : s).filter(s => s >= 0 && game.players[s].hole?.length === 2);
    let flipped = false;
    for (const s of contenders) if (!shown.revealed.has(s)) { shown.revealed.add(s); flipped = true; }
    studio?.runout();
    if (flipped) studio?.pulse(contenders, true);
    studio?.render(game, cleanFrame, shown, equitiesFor);
    if (!animate) return;
    if (flipped) { play('flip'); paint(vs, cleanFrame); flipOpen(contenders); await guard(sleep(dur(450))); }
    updateEquities(vs, cleanFrame);
    await guard(sleep(dur(700)));
  }

  function flipOpen(seats) {
    for (const s of seats) {
      if (s === 0) continue;
      const cards = seatEl(s).querySelectorAll('.hole .card');
      cards.forEach(c => { c.classList.add('down'); requestAnimationFrame(() => requestAnimationFrame(() => c.classList.remove('down'))); });
    }
  }

  // The reader strip and the seat plaques use the same draw, including split-pot shares.
  let equityCache = null;
  function equitiesFor(game, board, contenders) {
    const holes = contenders.map(s => game.players[s].hole);
    const key = `${holes.join('|')}:${board}`;
    if (equityCache?.key !== key) equityCache = { key, shares: showdownEquity(holes, board, [], { samples: 3000 }) };
    return equityCache.shares;
  }

  function updateEquities(vs, frame) {
    const game = vs.game;
    const contenders = frame.folded.map((f, s) => f ? -1 : s).filter(s => s >= 0 && game.players[s].hole?.length === 2);
    for (let s = 0; s < 8; s++) seatEl(s).querySelectorAll('.equity-tag').forEach(n => n.remove());
    if (contenders.length < 2 || frame.board.length >= 5) return;
    const eq = equitiesFor(game, frame.board, contenders);
    contenders.forEach((s, i) => {
      const target = s === 0 ? el('tvHero').querySelector('.hero-plate') : seatEl(s).querySelector('.plate');
      target?.insertAdjacentHTML('beforeend', `<span class="equity-tag"><i>胜率</i>${(eq[i] * 100).toFixed(eq[i] > 0.995 || eq[i] < 0.005 ? 0 : 1)}%</span>`);
    });
  }

  async function showdown(vs, frame) {
    const game = vs.game, result = game.result;
    if (!result) return;
    // the dealer draws back and turns to whoever takes the pot: the middle of the table now belongs to the hands and the result
    const honour = result.winners?.find(w => w.seat === 0) || [...(result.winners || [])].sort((a, b) => b.amount - a.amount)[0];
    arm.bow(honour ? seatPoint(honour.seat) : null);
    for (let s = 0; s < 8; s++) seatEl(s).querySelector('.equity-tag')?.remove();
    if (result.showdown) {
      const contenders = frame.folded.map((f, s) => f ? -1 : s).filter(s => s >= 0 && game.players[s].hole?.length === 2);
      const fresh = contenders.filter(s => !shown.revealed.has(s));
      for (const s of contenders) shown.revealed.add(s);
      studio?.pulse(contenders, true);
      if (fresh.length) { play('flip'); paint(vs, frame); flipOpen(fresh); await guard(sleep(dur(520))); }
      studio?.showdown(game);
      studio?.render(game, frame, shown, equitiesFor);
      // highlight the winning five on the first board
      const mainWinners = result.pots?.[0]?.winners || [];
      const best = new Set();
      for (const s of mainWinners) for (const c of bestFive([...game.players[s].hole, ...game.board])) best.add(c);
      let run2 = null;
      if (result.runs?.[1]) {
        run2 = new Set();
        for (const s of result.runs[1].pots?.[0]?.winners || []) for (const c of bestFive([...game.players[s].hole, ...result.runs[1].board])) run2.add(c);
      }
      const hl = best; hl.run2 = run2;
      shown.highlight = hl; shown.winners = new Set(mainWinners);
      shown.handNames = new Map(contenders.map(s => [s, result.evaluations?.find(e => e.seat === s)]));
      paintBoard(frame);
      applyShowdownMarks();
      await guard(sleep(dur(650)));
    }
    banner(vs);
  }

  function applyShowdownMarks() {
    if (!shown.highlight) return;
    for (const [s, ev] of shown.handNames || []) {
      const cards = s === 0 ? el('tvHero').querySelectorAll('.hero-cards .card') : seatEl(s).querySelectorAll('.hole .card');
      cards.forEach(c => { const card = Number(c.dataset.card); c.classList.toggle('win', shown.highlight.has(card) && shown.winners.has(s)); c.classList.toggle('dim', !(shown.winners.has(s) && shown.highlight.has(card))); });
      // the hand's name is written on the plate's action line, ahead of the slot, so the last action gives the line up (css/seats.css)
      const desc = ev ? translateHandDesc(ev.description || ev.name) : '';
      if (ev && s !== 0 && !seatEl(s).querySelector('.hand-name')) seatEl(s).querySelector('.bubble-slot').insertAdjacentHTML('beforebegin', `<div class="hand-name${desc.length > 22 ? ' long' : ''}">${esc(desc)}</div>`);
      if (s === 0 && ev) { const st = el('tvHero').querySelector('.strength'); if (st) st.textContent = desc; }
    }
  }

  function banner(vs) {
    const game = vs.game, result = game.result;
    if (!result) return;
    const node = el('tvBanner');
    const top = [...(result.winners || [])].sort((a, b) => b.amount - a.amount)[0];
    if (!top) { node.hidden = true; return; }
    const heroWin = result.winners.find(w => w.seat === 0);
    const ev = result.evaluations?.find(e => e.seat === top.seat);
    const title = heroWin ? `你赢得 ${money(heroWin.amount)}` : `${game.players[top.seat].name} 赢得 ${money(top.amount)}`;
    const split = result.winners.length > 1 ? ` · ${result.runTwice ? '两次发牌 · 平分底池' : '平分底池'}` : '';
    const desc = ev?.description ? translateHandDesc(ev.description) : '';
    const sub = result.showdown ? `${desc}${split}` : '对手全部弃牌';
    node.innerHTML = `<div class="title">${esc(title)}</div><div class="sub">${esc(sub)}</div>`;
    node.classList.toggle('quiet', !result.showdown && (result.totalPot || 0) < 15 * game.bigBlind);
    node.hidden = false;
    for (const w of result.winners) seatEl(w.seat).classList.add('winner');
  }

  function resetHandVisuals() {
    for (const tid of dealFlipTimers) clearTimeout(tid);
    dealFlipTimers.clear();
    el('tvBanner').hidden = true;
    arm.rest();
    shown.heroDown = false;
    for (let s = 0; s < 8; s++) {
      const n = seatEl(s); n.classList.remove('winner', 'showdown'); n.querySelector('.hand-name')?.remove(); n.querySelector('.equity-tag')?.remove();
      const cards = s === 0 ? part(0, '.hero-cards') : part(s, '.hole');
      if (cards) { cards.innerHTML = ''; forget(cards); }
    }
    for (let s = 0; s < 8; s++) { betEl(s)?.getAnimations().forEach(a => a.cancel()); betLabel(s)?.classList.remove('show'); }
    fx.innerHTML = '';
  }

  // ------------------------------------------------------------ pump
  let replay = null;
  function framesFor(game, key) {
    const history = game.history;
    const lastEvent = history?.at(-1);
    const start = game.players.map((p, i) => p.busted || p.out ? '-' : game.startingStacks?.[i] ?? p.stack).join(',');
    // History entries are appended. Settlement can also remove a seat without adding an event.
    if (!replay || replay.key !== key || replay.start !== start || replay.history !== history ||
        replay.lastEvent !== lastEvent || replay.frames.length !== (history?.length || 0) + 1) {
      replay = { key, start, history, lastEvent, frames: handFrames(game) };
    }
    return replay.frames;
  }

  async function pump() {
    if (pumping) return;
    pumping = true;
    try {
      for (let guard = 0; guard < 2000; guard++) {
        const vs = latest;
        if (!vs) break;
        const game = vs.game;
        const key = keyOf(game);
        const frames = framesFor(game, key);
        studio?.begin(game, key);
        if (key !== shown.key || shown.index > frames.length - 1) {
          resetHandVisuals();
          shown.key = key; shown.index = 0; shown.revealed = new Set([0]); shown.showdownDone = false; shown.frames = frames;
          shown.dealt = new Set(); shown.highlight = null; shown.winners = null; shown.handNames = null;
          onFrame?.(0, frames.length - 1);
          paint(vs, frames[0]);
          studio?.render(game, frames[0], shown, equitiesFor);
          if (game.handNo === 0) break;
          try {
            if (game.street !== 'complete' || frames.length < 40) {
              const fresh = vs.freshHand !== false;
              if (fresh) await animateDeal(vs); else shown.dealt = new Set([0, 1, 2, 3, 4, 5, 6, 7]);
            } else shown.dealt = new Set([0, 1, 2, 3, 4, 5, 6, 7]);
          } catch (error) { if (error === STALE) continue; throw error; }
          paint(vs, frames[0]);
          studio?.render(game, frames[0], shown, equitiesFor);
          continue;
        }
        shown.frames = frames;
        if (shown.index < frames.length - 1) {
          const next = shown.index + 1, prev = frames[shown.index], f = frames[next];
          try {
            if (animationsOn() && speed() > 0.2) await animateEvent(vs, frames, next);
            else {
              if (studio && f.event?.type === 'street' && isRunout(prev) && game.result?.showdown) await revealContenders(vs, prev, false);
              if (f.event?.type === 'payout' && !shown.showdownDone) { await showdown(vs, prev); shown.showdownDone = true; }
              paint(vs, f);
            }
          } catch (error) { if (error === STALE) continue; throw error; }
          if (studio && f.event?.type === 'runout') {
            await revealContenders(vs, f, false);
            paint(vs, f);
          }
          shown.index = next;
          studio?.event(game, f, prev);
          studio?.render(game, f, shown, equitiesFor);
          if (frames[next].event?.type === 'street') {
            stage.dispatchEvent(new CustomEvent('table:street-dealt', { detail: { game, frame: frames[next] } }));
          }
          onFrame?.(next, frames.length - 1);
          continue;
        }
        paint(vs, frames[shown.index]);
        studio?.render(game, frames[shown.index], shown, equitiesFor);
        if (game.street === 'complete' && game.result && !shown.showdownDone) {
          try { await showdown(vs, frames[shown.index]); shown.showdownDone = true; } catch (error) { if (error === STALE) continue; throw error; }
        }
        break;
      }
    } catch (error) {
      console.error('table animation error', error);
    } finally {
      pumping = false;
      if (latest && (keyOf(latest.game) !== shown.key || shown.index < (latest.game.history?.length || 0))) { pump(); return; }
      const waiters = idleWaiters; idleWaiters = [];
      waiters.forEach(fn => fn());
    }
  }

  let onFrame = null;
  return {
    update(vs) { latest = vs; syncStudio(vs); if (!pumping) pump(); else if (shown.frames) paintLive(vs); },
    live(vs) { latest = vs; syncStudio(vs); if (!pumping) paintLive(vs); },
    idle() { return pumping || (latest && shown.index < (latest.game.history?.length || 0)) ? new Promise(r => idleWaiters.push(r)) : Promise.resolve(); },
    onFrame(fn) { onFrame = fn; },
    shownIndex: () => shown.index,
    setDealerType(type = 'arm', opts = {}) {
      const next = type === 'human' ? 'human' : type === 'none' ? 'none' : 'arm';
      const gold = !!opts.goldTie;
      if (next === dealerMode && gold === !!dealerOpts.goldTie) return;
      dealerMode = next; dealerOpts = { goldTie: gold };
      mountDealer();
    },
    setVenue(venueOrTheme = {}) {
      venue = typeof venueOrTheme === 'string' ? { id: venueOrTheme } : venueOrTheme;
      const resolved = resolveTableThemeMod?.(venueOrTheme) || resolveFallbackTheme(venueOrTheme);
      const isPlainObj = venueOrTheme && typeof venueOrTheme === 'object' && !venueOrTheme.tableTheme && !venueOrTheme.theme && !venueOrTheme.id;
      const theme = isPlainObj
        ? {
            ...resolved,
            title: venueOrTheme.title || resolved.title,
            sub: venueOrTheme.sub || resolved.sub,
            felt: Array.isArray(venueOrTheme.felt) && venueOrTheme.felt.length === 3 ? venueOrTheme.felt : resolved.felt,
            badge: venueOrTheme.badge || resolved.badge,
            props: Array.isArray(venueOrTheme.props) ? venueOrTheme.props : resolved.props,
          }
        : {
            ...resolved,
            title: (venueOrTheme && typeof venueOrTheme === 'object' && venueOrTheme.title) ? venueOrTheme.title : resolved.title,
            sub: (venueOrTheme && typeof venueOrTheme === 'object' && venueOrTheme.sub) ? venueOrTheme.sub : resolved.sub,
            badge: (venueOrTheme && typeof venueOrTheme === 'object' && venueOrTheme.badge !== undefined) ? venueOrTheme.badge : resolved.badge,
          };
      feltTitle = theme.title || feltTitle;
      feltSub = theme.sub || feltSub;
      const nextStyle = venueOrTheme?.tableStyle || theme.tableStyle || '3d';
      const styleChanged = currentTableStyle !== nextStyle;
      currentTableStyle = nextStyle === 'flat' ? 'flat' : '3d';
      applyThemeToDOM(theme);
      syncStudio(latest);
      // Keep persistent card nodes alive if a venue changes during a deal animation.
      if (styleChanged) reposition();
    },
    setCoach({ visible, text, name, tone, pose } = {}) {
      const nextVis = visible !== undefined ? !!visible : coachState.visible;
      const nextText = text !== undefined ? (text || '') : coachState.text;
      const nextName = name !== undefined ? (name || 'Danny') : coachState.name;
      const nextTone = tone !== undefined ? (tone || '#e2a366') : coachState.tone;
      const nextPose = pose !== undefined ? (pose || 'coach_standing') : coachState.pose;
      const changed = nextVis !== coachState.visible || nextText !== coachState.text ||
        nextName !== coachState.name || nextTone !== coachState.tone || nextPose !== coachState.pose;
      if (!changed) return;
      const rigChanged = nextVis !== coachState.visible || nextTone !== coachState.tone || nextPose !== coachState.pose;
      coachState.visible = nextVis;
      coachState.text = nextText;
      coachState.name = nextName;
      coachState.tone = nextTone;
      coachState.pose = nextPose;
      applyCoachToDOM();
      if (rigChanged) document.dispatchEvent(new CustomEvent('codex:rendered'));
    },
    setProactiveHandNote(value) {
      note = value || null;
      noteHand = latest ? keyOf(latest.game) : null;
      if (latest && shown.frames) paintHandNote(latest.game, shown.frames[shown.index]);
    },
    resize(host) {
      const w = host.clientWidth, h = host.clientHeight;
      if (!w || !h || (w === hostWidth && h === hostHeight)) return;
      hostWidth = w; hostHeight = h;
      const want = h / w > 1.12 && w < 820 ? LAYOUTS.tall : LAYOUTS.wide;
      const rebuild = want !== layout;
      if (rebuild) { layout = want; build(); }
      const scale = Math.min(w / layout.W, h / layout.H);
      stage.style.width = layout.W + 'px'; stage.style.height = layout.H + 'px';
      stage.style.setProperty('--stage-scale', Math.max(0.3, scale).toFixed(4));
      if (rebuild && latest && shown.frames) paint(latest, shown.frames[shown.index]);
    },
  };
}
