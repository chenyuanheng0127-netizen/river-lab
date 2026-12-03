// Tournament trophies — four Grand Slam museum sculptures, seven circuit trophies, and stage cups.
// Matches the house language of chips.mjs: inline sculpted SVG with shared material defs, museum
// alcoves in the trophy room, mini emblems in the lobby and notebook, a finale centerpiece on victory,
// and a 3D-tilt spotlight inspector.

import { STAGES } from '../core/career.mjs';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const r2 = n => Math.round(n * 100) / 100;
const reducedMotion = () => typeof document !== 'undefined' && (
  document.body.classList.contains('reduced-motion')
  || Boolean(globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches)
);

// ------------------------------------------------------------------ catalog

export const GRAND_SLAM_TROPHIES = Object.freeze([
  {
    id: 'taipei',
    group: 'grand',
    stageId: '4-2',
    matchLabels: ['WPT/APT 台北主赛冠军'],
    plaque: 'TAIPEI · 4-2',
    title: '青玉鎏银双耳尊',
    event: 'WPT / APT 台北主赛',
    crown: '大满贯第一冠 · 亚洲王冠',
    craft: '台湾青玉底座 · 925 铸银莲瓣杯身 · 鎏金卷云双耳',
    flavor: '破除线下紧绷心魔后的第一座阳光奖杯。夜灯照在青玉底座上，那一晚你第一次不再回头找退路。',
    condition: '在生涯第 4-2 章「WPT / APT 台北主赛」夺冠晋级。',
  },
  {
    id: 'barcelona',
    group: 'grand',
    stageId: '4-3',
    matchLabels: ['EPT 巴塞罗那主赛冠军'],
    plaque: 'BARCELONA · 4-3',
    title: '曜银黑桃尖碑',
    event: 'EPT 巴塞罗那 €5,300 主赛',
    crown: '大满贯第二冠 · 欧洲王冠',
    craft: '黑曜板岩阶座 · 铂银与香槟金双面切棱黑桃',
    flavor: '奥林匹克港的海风带着盐味。顶住欧洲高密度 4-Bet 防线之后，曜银黑桃在直播灯下折出冷光。',
    condition: '在生涯第 4-3 章「EPT 巴塞罗那主赛」夺冠晋级。',
  },
  {
    id: 'trident',
    group: 'grand',
    stageId: '5-2',
    matchLabels: ['Triton $100K 三叉戟金杯'],
    plaque: 'JEJU · $100K',
    title: '玄武岩纯金三叉戟',
    event: 'Triton $100,000 超级豪客主赛',
    crown: '大满贯第三冠 · 三叉戟金杯',
    craft: '济州六棱玄武岩柱 · 24K 铸金海浪护托 · 倒刺三刃戟锋',
    flavor: '十万美金深水之巅。济州玄武岩托着纯金三叉戟，从此牌桌上再无人敢把你当作线上来的过客。',
    condition: '在生涯第 5-2 章「Triton $100K 超级豪客主赛」摘冠。',
  },
  {
    id: 'bracelet',
    group: 'grand',
    stageId: '5-4',
    matchLabels: ['WSOP 世界冠军金手链'],
    plaque: 'WSOP · MAIN',
    title: '世界冠军金手链',
    event: 'WSOP $10,000 世界锦标赛主赛',
    crown: '大满贯终冠 · 世界冠军',
    craft: '18K 金古巴链环 · 密镶白钻冠徽 · 乌金珐琅黑桃 A · 酒红绒枕',
    flavor: '万人主赛的终极答案。把金手链扣在手腕上走进维加斯晨光，一路所有筹码终于落下定音。',
    condition: '在生涯终章第 5-4 章「WSOP $10,000 主赛决赛桌」夺得世界冠军。',
  },
]);

export const CIRCUIT_TROPHIES = Object.freeze([
  {
    id: 'q-sng',
    group: 'circuit',
    quickId: 'q-sng',
    plaque: 'SNG · 8',
    title: '铸银八角杯',
    event: '单桌赛 · 8 人',
    crown: '单场锦标赛奖杯',
    craft: '胡桃木阶座 · 八棱抛光铸银杯身',
    flavor: '八个人，一张桌，盲注越升越紧。撑到最后只剩自己面前还堆着筹码。',
    condition: '在单场锦标赛「单桌赛（SNG · 8 人）」夺得冠军。',
  },
  {
    id: 'q-mtt',
    group: 'circuit',
    quickId: 'q-mtt',
    plaque: 'MTT · 32',
    title: '鎏金冠军鼎',
    event: '多桌锦标赛 · 32 人',
    crown: '单场锦标赛奖杯',
    craft: '乌木嵌铜台座 · 鎏金月桂束腰宽口杯 · 双环耳',
    flavor: '四张桌拆成一张，跨过泡沫期的 ICM 窒息，把所有筹码收进最后一袋。',
    condition: '在单场锦标赛「多桌锦标赛（MTT · 32 人）」夺得冠军。',
  },
  {
    id: 'q-6max',
    group: 'circuit',
    quickId: 'q-6max',
    plaque: '6-MAX',
    title: '六棱铂金柱',
    event: '六人桌 · 24 人',
    crown: '单场锦标赛奖杯',
    craft: '深岩六角座 · 六面钻石切棱铂金方尖碑',
    flavor: '人少、位置快、躲无可躲。每一圈盲注都在逼你亮出真正的范围上限。',
    condition: '在单场锦标赛「六人桌（6-Max · 24 人）」夺得冠军。',
  },
  {
    id: 'q-pko',
    group: 'circuit',
    quickId: 'q-pko',
    plaque: 'PKO · BOUNTY',
    title: '黑金猎手盾',
    event: '赏金赛 · 24 人',
    crown: '单场锦标赛奖杯',
    craft: '黑曜石盾面 · 古铜鎏金双刃交叉纹 · 嵌红玉赏金核',
    flavor: '收走别人的头颅赏金，也把最重的靶子挂在自己胸前，直到无人能摘下。',
    condition: '在单场锦标赛「赏金赛（PKO · 24 人）」夺得冠军。',
  },
  {
    id: 'q-sat',
    group: 'circuit',
    quickId: 'q-sat',
    plaque: 'SATELLITE',
    title: '金箔入场章',
    event: '卫星赛 · 16 人',
    crown: '单场锦标赛奖杯',
    craft: '黄铜陈列架 · 精压 24K 金箔通行券勋章',
    flavor: '第一和第二拿同一张门票。敢在泡沫期弃掉大牌的人，才配走上更大的牌桌。',
    condition: '在单场锦标赛「卫星赛（Satellite · 16 人）」抢下前 2 名门票。',
  },
  {
    id: 'q-hu',
    group: 'circuit',
    quickId: 'q-hu',
    plaque: 'HU · 3-0',
    title: '黑曜石双刃碑',
    event: '单挑三连战 · 3 轮',
    crown: '单场锦标赛奖杯',
    craft: '双片切割黑曜石柱 · 熔金裂锋竖嵌',
    flavor: '一对一，没有第三个人可以躲在后面。连斩三位宗师，碑身自裂一道金锋。',
    condition: '在单场锦标赛「单挑三连战（Heads-Up）」连胜三轮封王。',
  },
  {
    id: 'q-squid',
    group: 'circuit',
    quickId: 'q-squid',
    plaque: 'SQUID · DEEP',
    title: '深海镀金鱿鱼尊',
    event: '鱿鱼局 · 1,000 BB',
    crown: '单场锦标赛奖杯',
    craft: '火山岩台座 · 镀金触腕王冠 · 镶翠绿海珠',
    flavor: '千倍大盲、强制 Straddle、机械臂发牌。深筹豪客桌里最狠的猎食者。',
    condition: '在单场锦标赛「鱿鱼局（Squid）」12 手内达成盈利目标过关。',
  },
]);

const TROPHY_BY_ID = Object.freeze(Object.fromEntries([
  ...GRAND_SLAM_TROPHIES,
  ...CIRCUIT_TROPHIES,
].map(t => [t.id, t])));

export function resolveTrophySpec({ stageId = '', quickId = '', trophyLabel = '' } = {}) {
  if (quickId && TROPHY_BY_ID[quickId]) return TROPHY_BY_ID[quickId];
  const byStage = GRAND_SLAM_TROPHIES.find(t => t.stageId === stageId);
  if (byStage) return byStage;
  if (trophyLabel) {
    const byLabel = GRAND_SLAM_TROPHIES.find(t => t.matchLabels.includes(trophyLabel));
    if (byLabel) return byLabel;
  }
  // Story-matched trophy silhouettes for non-Grand-Slam 1st-place career stages
  const st = STAGES.find(s => s.id === stageId || s.title === trophyLabel || s.crownTitle === trophyLabel);
  const sid = stageId || st?.id || '';
  const name = trophyLabel || st?.crownTitle || st?.title || '巡回分站冠军杯';
  if (sid === '1-3') {
    return {
      id: 'q-pko',
      group: 'stage',
      stageId: sid,
      plaque: 'STAGE · 1-3',
      title: name,
      event: st?.title || '线上周日赏金赛',
      crown: '生涯分站冠军',
      craft: '黑金猎手徽盾 · 线上首冠纪念款',
      flavor: '那个通宵把 ID 打进榜单第一页的黎明，桌边只有一杯凉透的咖啡。',
      condition: '在生涯第 1-3 章夺得第 1 名。',
    };
  }
  if (sid === '4-1') {
    return {
      id: 'q-hu',
      group: 'stage',
      stageId: sid,
      plaque: 'STAGE · 4-1',
      title: name,
      event: st?.title || '百万单挑擂台',
      crown: '生涯单挑冠军',
      craft: '黑曜石双刃碑 · 擂台守关纪念款',
      flavor: '连过三位世界级单挑宗师，重新拿回走向国际主赛场的底气。',
      condition: '在生涯第 4-1 章连胜守擂夺冠。',
    };
  }
  if (sid === '4-4' || sid === '5-1') {
    return {
      id: 'highroller',
      group: 'stage',
      stageId: sid,
      plaque: `HIGH ROLLER · ${sid}`,
      title: name,
      event: st?.title || '超级豪客分站赛',
      crown: '生涯豪客赛冠军',
      craft: '乌木阶座 · 切面金晶方柱 · 鎏金桂冠环',
      flavor: '在灯光最亮、筹码最重的豪客主桌正面赢下属于自己的筹码。',
      condition: `在生涯第 ${sid} 章夺得第 1 名。`,
    };
  }
  return {
    id: 'stage-cup',
    group: 'stage',
    stageId: sid,
    plaque: sid ? `STAGE · ${sid}` : 'CHAMPION',
    title: name,
    event: st?.title || name,
    crown: '生涯分站冠军',
    craft: '暗红漆木座 · 鎏金高脚冠军杯',
    flavor: '每一座分站冠军，都是通往四大满贯路上的稳固基石。',
    condition: '在生涯赛场夺得冠军。',
  };
}

// ------------------------------------------------------------------ shared SVG defs

export const TROPHY_DEFS_SVG = `<svg id="trophyDefs" width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute;left:-9999px;top:0;overflow:hidden">
<defs>
  <linearGradient id="trGold" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#fff4cc"/><stop offset=".24" stop-color="#ebd08c"/><stop offset=".55" stop-color="#c39a4b"/><stop offset=".82" stop-color="#8a6522"/><stop offset="1" stop-color="#d7b467"/>
  </linearGradient>
  <linearGradient id="trGoldH" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#8a6624"/><stop offset=".22" stop-color="#e5c882"/><stop offset=".42" stop-color="#fff4d1"/><stop offset=".68" stop-color="#c59d4f"/><stop offset="1" stop-color="#6b4d18"/>
  </linearGradient>
  <linearGradient id="trRoseGold" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#fbe3cf"/><stop offset=".35" stop-color="#d69c77"/><stop offset=".75" stop-color="#8d583c"/><stop offset="1" stop-color="#c28965"/>
  </linearGradient>
  <linearGradient id="trSilverH" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#667078"/><stop offset=".22" stop-color="#cfd8de"/><stop offset=".4" stop-color="#f7fbff"/><stop offset=".66" stop-color="#9ca7b0"/><stop offset="1" stop-color="#4e575e"/>
  </linearGradient>
  <linearGradient id="trSilverL" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#f4f8fb"/><stop offset=".45" stop-color="#b8c3cc"/><stop offset="1" stop-color="#5d6770"/>
  </linearGradient>
  <linearGradient id="trChampagne" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#f9ecc8"/><stop offset=".4" stop-color="#cfb57c"/><stop offset="1" stop-color="#7c6334"/>
  </linearGradient>
  <linearGradient id="trJade" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#254239"/><stop offset=".3" stop-color="#5c8a79"/><stop offset=".52" stop-color="#78a895"/><stop offset=".82" stop-color="#355a4d"/><stop offset="1" stop-color="#1d352d"/>
  </linearGradient>
  <linearGradient id="trBasalt" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#121418"/><stop offset=".28" stop-color="#2e323c"/><stop offset=".52" stop-color="#404654"/><stop offset=".8" stop-color="#1e2128"/><stop offset="1" stop-color="#0d0e11"/>
  </linearGradient>
  <linearGradient id="trObsidian" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#3c424f"/><stop offset=".32" stop-color="#1c1f26"/><stop offset=".7" stop-color="#0b0c10"/><stop offset="1" stop-color="#2c313b"/>
  </linearGradient>
  <linearGradient id="trWalnut" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#1d120c"/><stop offset=".34" stop-color="#4e3222"/><stop offset=".58" stop-color="#613f2c"/><stop offset="1" stop-color="#1b100b"/>
  </linearGradient>
  <linearGradient id="trVelvet" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#6e2330"/><stop offset=".45" stop-color="#45121b"/><stop offset="1" stop-color="#22070d"/>
  </linearGradient>
  <linearGradient id="trBronze" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#4d311d"/><stop offset=".3" stop-color="#be8d58"/><stop offset=".5" stop-color="#e5be8d"/><stop offset=".8" stop-color="#855a30"/><stop offset="1" stop-color="#3c2514"/>
  </linearGradient>
  <radialGradient id="trRuby" cx="38%" cy="32%" r="65%">
    <stop offset="0" stop-color="#ff9ea4"/><stop offset=".45" stop-color="#c4232d"/><stop offset="1" stop-color="#53080e"/>
  </radialGradient>
  <radialGradient id="trEmerald" cx="38%" cy="30%" r="68%">
    <stop offset="0" stop-color="#b9ffe8"/><stop offset=".42" stop-color="#2d9e7e"/><stop offset="1" stop-color="#09382c"/>
  </radialGradient>
  <radialGradient id="trHalo" cx="50%" cy="46%" r="50%">
    <stop offset="0" stop-color="#ebd08c" stop-opacity=".28"/><stop offset=".55" stop-color="#c8ab6e" stop-opacity=".08"/><stop offset="1" stop-color="#c8ab6e" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="trLockedMetal" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#3c3732"/><stop offset=".5" stop-color="#272320"/><stop offset="1" stop-color="#171412"/>
  </linearGradient>
  <linearGradient id="trLockedBase" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#151210"/><stop offset=".5" stop-color="#241f1c"/><stop offset="1" stop-color="#120f0d"/>
  </linearGradient>
</defs>
</svg>`;

export function ensureTrophyDefs() {
  if (typeof document === 'undefined' || document.getElementById('trophyDefs')) return;
  const host = document.createElement('div');
  host.innerHTML = TROPHY_DEFS_SVG;
  document.body.appendChild(host.firstElementChild);
}

// ------------------------------------------------------------------ sculptures (viewBox 0 0 140 164)

function drawTaipei(locked) {
  const m = locked ? 'url(#trLockedMetal)' : 'url(#trSilverH)';
  const g = locked ? '#4a4238' : 'url(#trGoldH)';
  const j = locked ? 'url(#trLockedBase)' : 'url(#trJade)';
  const w = locked ? '#171412' : 'url(#trWalnut)';
  const hi = locked ? 'rgba(235,220,190,.12)' : 'rgba(255,255,255,.55)';
  return `
    ${locked ? '' : '<ellipse cx="70" cy="76" rx="54" ry="52" fill="url(#trHalo)"/>'}
    <!-- Ground shadow -->
    <ellipse cx="70" cy="150" rx="44" ry="7" fill="rgba(0,0,0,.55)"/>
    <!-- Stepped walnut & Taiwanese celadon-jade plinth -->
    <path d="M28 144h84l4 6H24z" fill="${w}"/>
    <path d="M33 130h74l5 14H28z" fill="${j}" stroke="${hi}" stroke-width=".6" stroke-opacity=".35"/>
    <path d="M40 123h60l4 7H36z" fill="${j}"/>
    <rect x="52" y="133.5" width="36" height="7" rx="1" fill="${g}"/>
    ${locked ? '' : '<line x1="56" y1="137" x2="84" y2="137" stroke="#2c1d08" stroke-width=".9" stroke-opacity=".65"/>'}
    <!-- Twin S-scroll dragon/cloud handles -->
    <path d="M42 52C20 48 16 68 25 80c6 8 15 8 19 15" fill="none" stroke="${m}" stroke-width="5.2" stroke-linecap="round"/>
    <path d="M42 52C20 48 16 68 25 80c6 8 15 8 19 15" fill="none" stroke="${g}" stroke-width="1.6" stroke-linecap="round" stroke-opacity=".7"/>
    <path d="M98 52c22-4 26 16 17 28-6 8-15 8-19 15" fill="none" stroke="${m}" stroke-width="5.2" stroke-linecap="round"/>
    <path d="M98 52c22-4 26 16 17 28-6 8-15 8-19 15" fill="none" stroke="${g}" stroke-width="1.6" stroke-linecap="round" stroke-opacity=".7"/>
    <circle cx="24" cy="56" r="3" fill="${g}"/>
    <circle cx="116" cy="56" r="3" fill="${g}"/>
    <!-- Pedestal foot & ringed stem -->
    <path d="M49 123c3-8 10-12 13-19h16c3 7 10 11 13 19z" fill="${m}"/>
    <rect x="61" y="96" width="18" height="8" rx="3" fill="${g}"/>
    <path d="M58 96h24l-3 5H61z" fill="${m}"/>
    <!-- Fluted lotus-petal chalice body -->
    <path d="M35 42h70c-2 29-11 49-24 55H59C46 91 37 71 35 42z" fill="${m}"/>
    <!-- Flared rim & interior bowl depth -->
    <ellipse cx="70" cy="42" rx="35.5" ry="7.2" fill="${g}"/>
    <ellipse cx="70" cy="42.5" rx="31.5" ry="5" fill="${locked ? '#131110' : '#2a241c'}"/>
    <path d="M37 49c11 3.2 55 3.2 66 0" fill="none" stroke="${g}" stroke-width="2.4"/>
    <!-- Sculpted lotus flutes & central Asian crest -->
    <path d="M53 56c2 18 6 30 9 37M70 55v40M87 56c-2 18-6 30-9 37" fill="none" stroke="${hi}" stroke-width="1.1" stroke-opacity=".45"/>
    <polygon points="70,60 77,69 70,79 63,69" fill="${g}" opacity=".9"/>
    <polygon points="70,64 73.5,69 70,74 66.5,69" fill="${locked ? '#24201c' : '#fdf6dc'}" opacity=".85"/>
    <!-- Specular blade highlight -->
    <path d="M46 47c1 20 6 35 12 45" fill="none" stroke="${hi}" stroke-width="2.2" stroke-linecap="round" opacity=".55"/>`;
}

function drawBarcelona(locked) {
  const left = locked ? '#322e2a' : 'url(#trSilverL)';
  const right = locked ? '#221f1c' : 'url(#trChampagne)';
  const g = locked ? '#4a4238' : 'url(#trGoldH)';
  const base = locked ? 'url(#trLockedBase)' : 'url(#trBasalt)';
  const hi = locked ? 'rgba(235,220,190,.12)' : 'rgba(255,255,255,.7)';
  return `
    ${locked ? '' : '<ellipse cx="70" cy="72" rx="52" ry="54" fill="url(#trHalo)"/>'}
    <ellipse cx="70" cy="150" rx="43" ry="7" fill="rgba(0,0,0,.58)"/>
    <!-- Stepped obsidian-slate & brass plinth -->
    <path d="M27 143h86l4 7H23z" fill="${base}"/>
    <path d="M35 130h70l5 13H30z" fill="${base}" stroke="${g}" stroke-width=".7" stroke-opacity=".55"/>
    <rect x="35" y="128" width="70" height="2.4" fill="${g}"/>
    <rect x="52" y="134" width="36" height="6.5" rx="1" fill="${g}"/>
    <!-- Stem collar -->
    <path d="M55 128l8-24h14l8 24z" fill="${left}"/>
    <path d="M70 104h7l8 24H70z" fill="${right}"/>
    <rect x="58" y="102" width="24" height="4" rx="1.5" fill="${g}"/>
    <!-- Faceted 3D Platinum & Champagne-Gold Spade Monolith -->
    <!-- Left cool-platinum facet -->
    <path d="M70 20C57 42 30 62 30 85c0 14 10 23 23 23 8 0 13-3.5 17-8V20z" fill="${left}"/>
    <!-- Right warm-champagne facet -->
    <path d="M70 20c13 22 40 42 40 65 0 14-10 23-23 23-8 0-13-3.5-17-8V20z" fill="${right}"/>
    <!-- Outer chamfer bezel -->
    <path d="M70 20C57 42 30 62 30 85c0 14 10 23 23 23 8 0 13-3.5 17-8 4 4.5 9 8 17 8 13 0 23-9 23-23 0-23-27-43-40-65z" fill="none" stroke="${g}" stroke-width="1.8" stroke-linejoin="round"/>
    <!-- Inner diamond core & Catalan sunburst lines -->
    <path d="M70 43c-7 13-22 24-22 39 0 8 5.5 13 13 13 4.5 0 7-2 9-5 2 3 4.5 5 9 5 7.5 0 13-5 13-13 0-15-15-26-22-39z" fill="${locked ? '#1a1715' : 'url(#trObsidian)'}" stroke="${g}" stroke-width="1.1"/>
    ${locked ? '' : '<path d="M70 54v32M57 76h26M61 67l18 18M79 67L61 85" stroke="#ebd08c" stroke-width=".75" stroke-opacity=".45"/>'}
    <polygon points="70,63 76,74 70,84 64,74" fill="${g}"/>
    <!-- Crisp vertical center ridge highlight -->
    <line x1="70" y1="22" x2="70" y2="100" stroke="${hi}" stroke-width="1.3" stroke-opacity=".75"/>`;
}

function drawTrident(locked) {
  const g = locked ? 'url(#trLockedMetal)' : 'url(#trGoldH)';
  const g2 = locked ? '#3c3630' : 'url(#trGold)';
  const b = locked ? 'url(#trLockedBase)' : 'url(#trBasalt)';
  const hi = locked ? 'rgba(235,220,190,.12)' : 'rgba(255,248,220,.78)';
  return `
    ${locked ? '' : '<ellipse cx="70" cy="68" rx="54" ry="56" fill="url(#trHalo)"/>'}
    <ellipse cx="70" cy="151" rx="42" ry="7" fill="rgba(0,0,0,.6)"/>
    <!-- Hexagonal Jeju volcanic basalt pedestal -->
    <polygon points="35,148 44,122 96,122 105,148" fill="${b}" stroke="${g2}" stroke-width=".8" stroke-opacity=".5"/>
    <polygon points="55,148 59,122 81,122 85,148" fill="rgba(255,255,255,.04)"/>
    <rect x="42" y="120" width="56" height="4.5" rx="1" fill="${g}"/>
    <rect x="52" y="133" width="36" height="6.5" rx="1" fill="${g}"/>
    <!-- Trident fluted golden shaft & wave collar -->
    <path d="M64 120l2-44h8l2 44z" fill="${g}"/>
    <path d="M51 82c7-6 13-3 19-9 6 6 12 3 19 9-6 5-12 7-19 7s-13-2-19-7z" fill="${g2}" stroke="${hi}" stroke-width=".6" stroke-opacity=".4"/>
    <!-- Left barbed sweeping prong -->
    <path d="M66 84C52 80 39 70 36 52l-3-22 11 14-5 3c2 15 11 23 27 28z" fill="${g2}"/>
    <path d="M33 30l-5 15 8-3z" fill="${g}"/>
    <!-- Right barbed sweeping prong -->
    <path d="M74 84c14-4 27-14 30-32l3-22-11 14 5 3c-2 15-11 23-27 28z" fill="${g2}"/>
    <path d="M107 30l5 15-8-3z" fill="${g}"/>
    <!-- Central razor-faceted spearhead -->
    <path d="M70 14l9 22-4 5 2 39H63l2-39-4-5z" fill="${g}"/>
    <path d="M70 14l9 22-4 5 2 39H70z" fill="rgba(0,0,0,.18)"/>
    <line x1="70" y1="16" x2="70" y2="118" stroke="${hi}" stroke-width="1.3" stroke-opacity=".75"/>
    <!-- Core obsidian jewel at the fork -->
    <polygon points="70,74 75,81 70,88 65,81" fill="${locked ? '#181513' : 'url(#trObsidian)'}" stroke="${hi}" stroke-width=".9"/>`;
}

function drawBracelet(locked) {
  const g = locked ? 'url(#trLockedMetal)' : 'url(#trGoldH)';
  const rg = locked ? '#3b3530' : 'url(#trRoseGold)';
  const v = locked ? 'url(#trLockedBase)' : 'url(#trVelvet)';
  const w = locked ? '#171412' : 'url(#trWalnut)';
  const dia = locked ? '#47423c' : '#fffdf4';
  const hi = locked ? 'rgba(235,220,190,.12)' : 'rgba(255,248,220,.85)';
  return `
    ${locked ? '' : '<ellipse cx="70" cy="80" rx="58" ry="48" fill="url(#trHalo)"/>'}
    <ellipse cx="70" cy="148" rx="50" ry="8" fill="rgba(0,0,0,.6)"/>
    <!-- Ebony display base & burgundy velvet presentation cushion -->
    <path d="M22 138h96l5 9H17z" fill="${w}"/>
    <rect x="48" y="139.5" width="44" height="5.5" rx="1" fill="${g}"/>
    <path d="M24 138c-5-26 2-56 17-70 12-11 46-11 58 0 15 14 22 44 17 70z" fill="${v}" stroke="${g}" stroke-width=".8" stroke-opacity=".35"/>
    <path d="M35 76c14-9 56-9 70 0" fill="none" stroke="rgba(255,220,220,.14)" stroke-width="1.5"/>
    <!-- Articulated Cuban-link gold bracelet wrapping over the velvet cushion -->
    <g stroke="${locked ? '#1b1816' : '#53380d'}" stroke-width="1.1">
      <rect x="19" y="88" width="15" height="22" rx="5" fill="${rg}" transform="rotate(-14 26 99)"/>
      <rect x="29" y="75" width="16" height="24" rx="5" fill="${g}" transform="rotate(-8 37 87)"/>
      <rect x="41" y="66" width="16" height="25" rx="5" fill="${rg}" transform="rotate(-3 49 78)"/>
      <rect x="106" y="88" width="15" height="22" rx="5" fill="${rg}" transform="rotate(14 114 99)"/>
      <rect x="95" y="75" width="16" height="24" rx="5" fill="${g}" transform="rotate(8 103 87)"/>
      <rect x="83" y="66" width="16" height="25" rx="5" fill="${rg}" transform="rotate(3 91 78)"/>
    </g>
    <!-- Wide sculpted World Champion centerpiece crest plate -->
    <path d="M44 58h52l7 10v24l-7 10H44l-7-10V68z" fill="${g}" stroke="${hi}" stroke-width="1.1"/>
    <path d="M48 63h44l5 7v20l-5 7H48l-5-7V70z" fill="${locked ? '#191614' : 'url(#trObsidian)'}" stroke="${g}" stroke-width="1.2"/>
    <!-- Raised Ace of Spades medallion -->
    <path d="M70 67c-4.5 7.5-12 13-12 19.5 0 4 3 6.5 6.8 6.5 2.4 0 4-1.2 5.2-3 1.2 1.8 2.8 3 5.2 3 3.8 0 6.8-2.5 6.8-6.5C82 80 74.5 74.5 70 67z" fill="${g}"/>
    <path d="M67 91l-2.5 5h11L73 91z" fill="${g}"/>
    <!-- Diamond pavé bezel studs -->
    ${[49, 56, 63, 70, 77, 84, 91].map(x => `<polygon points="${x},59.3 ${x + 2},61.3 ${x},63.3 ${x - 2},61.3" fill="${dia}"/>`).join('')}
    ${[49, 56, 63, 70, 77, 84, 91].map(x => `<polygon points="${x},96.7 ${x + 2},98.7 ${x},100.7 ${x - 2},98.7" fill="${dia}"/>`).join('')}`;
}

function drawCircuit(id, locked) {
  const g = locked ? 'url(#trLockedMetal)' : 'url(#trGoldH)';
  const g2 = locked ? '#3e3832' : 'url(#trGold)';
  const s = locked ? 'url(#trLockedMetal)' : 'url(#trSilverH)';
  const b = locked ? 'url(#trLockedBase)' : 'url(#trBasalt)';
  const w = locked ? 'url(#trLockedBase)' : 'url(#trWalnut)';
  const br = locked ? 'url(#trLockedMetal)' : 'url(#trBronze)';
  const hi = locked ? 'rgba(235,220,190,.12)' : 'rgba(255,255,255,.55)';
  const halo = locked ? '' : '<ellipse cx="70" cy="76" rx="48" ry="48" fill="url(#trHalo)"/>';

  if (id === 'q-sng') {
    return `${halo}<ellipse cx="70" cy="148" rx="38" ry="6" fill="rgba(0,0,0,.52)"/>
      <path d="M36 134h68l5 13H31z" fill="${w}"/><rect x="52" y="138" width="36" height="5.5" rx="1" fill="${g}"/>
      <path d="M52 134l7-24h22l7 24z" fill="${s}"/>
      <polygon points="42,46 98,46 92,98 70,112 48,98" fill="${s}" stroke="${hi}" stroke-width=".9" stroke-opacity=".5"/>
      <polygon points="56,46 84,46 80,104 70,110 60,104" fill="rgba(255,255,255,.12)"/>
      <ellipse cx="70" cy="46" rx="28.5" ry="5.8" fill="${g}"/><ellipse cx="70" cy="46.4" rx="24.5" ry="3.8" fill="${locked ? '#131110' : '#26211c'}"/>
      <polygon points="70,64 78,74 70,84 62,74" fill="${g}"/>`;
  }
  if (id === 'q-mtt') {
    return `${halo}<ellipse cx="70" cy="148" rx="42" ry="6" fill="rgba(0,0,0,.55)"/>
      <path d="M32 133h76l5 14H27z" fill="${b}"/><rect x="50" y="137" width="40" height="6" rx="1" fill="${g}"/>
      <path d="M40 54c-16 0-18 22-4 32l8 4" fill="none" stroke="${g2}" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M100 54c16 0 18 22 4 32l-8 4" fill="none" stroke="${g2}" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M50 133c4-10 11-16 14-26h12c3 10 10 16 14 26z" fill="${g}"/>
      <path d="M36 44h68c-2 32-12 52-27 63H63C48 96 38 76 36 44z" fill="${g}"/>
      <ellipse cx="70" cy="44" rx="34.5" ry="6.5" fill="${g2}"/><ellipse cx="70" cy="44.4" rx="30" ry="4.4" fill="${locked ? '#131110' : '#2e2112'}"/>
      <path d="M40 62c14 4 46 4 60 0" fill="none" stroke="${hi}" stroke-width="2" stroke-opacity=".55"/>`;
  }
  if (id === 'q-6max') {
    return `${halo}<ellipse cx="70" cy="148" rx="38" ry="6" fill="rgba(0,0,0,.52)"/>
      <polygon points="36,147 45,126 95,126 104,147" fill="${b}"/><rect x="52" y="135" width="36" height="5.5" rx="1" fill="${g}"/>
      <polygon points="70,22 93,44 86,126 54,126 47,44" fill="${s}" stroke="${g}" stroke-width="1.2"/>
      <polygon points="70,22 93,44 86,126 70,126" fill="rgba(0,0,0,.2)"/>
      <polygon points="70,22 57,48 61,126 70,126" fill="rgba(255,255,255,.16)"/>
      <polygon points="70,58 80,64 80,76 70,82 60,76 60,64" fill="${locked ? '#1a1715' : 'url(#trObsidian)'}" stroke="${g}" stroke-width="1.5"/>`;
  }
  if (id === 'q-pko') {
    return `${halo}<ellipse cx="70" cy="148" rx="40" ry="6" fill="rgba(0,0,0,.55)"/>
      <path d="M34 134h72l5 13H29z" fill="${b}"/><rect x="51" y="138" width="38" height="5.5" rx="1" fill="${g}"/>
      <path d="M62 134l2-18h12l2 18z" fill="${br}"/>
      <!-- Crossed blades behind shield -->
      <line x1="36" y1="36" x2="104" y2="104" stroke="${g}" stroke-width="4.5" stroke-linecap="round"/>
      <line x1="104" y1="36" x2="36" y2="104" stroke="${g}" stroke-width="4.5" stroke-linecap="round"/>
      <!-- Obsidian & gold bounty crest shield -->
      <path d="M70 30l30 12v34c0 22-14 35-30 42-16-7-30-20-30-42V42z" fill="${locked ? '#1b1816' : 'url(#trObsidian)'}" stroke="${g}" stroke-width="3.2"/>
      <path d="M70 40l21 8.5v25.5c0 16-9.5 25-21 31-11.5-6-21-15-21-31V48.5z" fill="none" stroke="${br}" stroke-width="1.2"/>
      <polygon points="70,56 81,71 70,86 59,71" fill="${locked ? '#3c3630' : 'url(#trRuby)'}" stroke="${g}" stroke-width="1.3"/>`;
  }
  if (id === 'q-sat') {
    return `${halo}<ellipse cx="70" cy="148" rx="40" ry="6" fill="rgba(0,0,0,.52)"/>
      <path d="M36 136h68l5 11H31z" fill="${w}"/><path d="M53 136l9-28h16l9 28z" fill="${g2}"/>
      <!-- Golden ticket-seal medallion -->
      <circle cx="70" cy="72" r="40" fill="${g}" stroke="${hi}" stroke-width="1.2"/>
      <circle cx="70" cy="72" r="33" fill="${locked ? '#1b1816' : 'url(#trObsidian)'}" stroke="${g2}" stroke-width="1.5"/>
      <rect x="47" y="57" width="46" height="30" rx="3" fill="${g2}" stroke="${hi}" stroke-width=".9"/>
      <circle cx="47" cy="72" r="4.5" fill="${locked ? '#1b1816' : '#15171c'}"/>
      <circle cx="93" cy="72" r="4.5" fill="${locked ? '#1b1816' : '#15171c'}"/>
      <polygon points="70,63 73,69 79,70 74.5,74.5 75.6,80.5 70,77.5 64.4,80.5 65.5,74.5 61,70 67,69" fill="${locked ? '#282420' : '#2c1d08'}"/>`;
  }
  if (id === 'q-hu') {
    return `${halo}<ellipse cx="70" cy="148" rx="40" ry="6" fill="rgba(0,0,0,.58)"/>
      <path d="M32 134h76l5 13H27z" fill="${b}"/><rect x="50" y="138" width="40" height="5.5" rx="1" fill="${g}"/>
      <!-- Twin obsidian monolith blades cleft by liquid gold lightning -->
      <polygon points="44,134 39,42 66,22 63,68 68,86 62,134" fill="${locked ? '#262220' : 'url(#trObsidian)'}" stroke="${hi}" stroke-width=".8" stroke-opacity=".3"/>
      <polygon points="96,134 101,42 74,22 77,68 72,86 78,134" fill="${locked ? '#1c1917' : 'url(#trBasalt)'}" stroke="${hi}" stroke-width=".8" stroke-opacity=".3"/>
      <polygon points="70,18 65,68 71,86 66,134 74,134 75,84 69,67 74,20" fill="${g}"/>`;
  }
  if (id === 'q-squid') {
    return `${halo}<ellipse cx="70" cy="148" rx="40" ry="6" fill="rgba(0,0,0,.58)"/>
      <polygon points="34,147 43,125 97,125 106,147" fill="${b}"/><rect x="51" y="134" width="38" height="5.5" rx="1" fill="${g}"/>
      <!-- Coiled gilded tentacles & deep-sea crown -->
      <path d="M52 125c-10-14-14-30-6-45 4-8 12-10 15-18" fill="none" stroke="${g}" stroke-width="5.2" stroke-linecap="round"/>
      <path d="M88 125c10-14 14-30 6-45-4-8-12-10-15-18" fill="none" stroke="${g}" stroke-width="5.2" stroke-linecap="round"/>
      <path d="M62 125c-4-16-2-32 4-46M78 125c4-16 2-32-4-46" fill="none" stroke="${g2}" stroke-width="4" stroke-linecap="round"/>
      <path d="M70 20c11 12 18 28 14 44H56c-4-16 3-32 14-44z" fill="${g}" stroke="${hi}" stroke-width=".8"/>
      <circle cx="70" cy="86" r="14" fill="${locked ? '#282420' : 'url(#trEmerald)'}" stroke="${g}" stroke-width="2.2"/>
      ${locked ? '' : '<circle cx="66" cy="81" r="3.5" fill="#e6fff6" opacity=".8"/>'}`;
  }
  if (id === 'highroller') {
    return `${halo}<ellipse cx="70" cy="148" rx="40" ry="6" fill="rgba(0,0,0,.58)"/>
      <path d="M32 134h76l5 13H27z" fill="${b}"/><rect x="49" y="138" width="42" height="5.5" rx="1" fill="${g}"/>
      <polygon points="70,18 92,40 85,134 55,134 48,40" fill="${g}" stroke="${hi}" stroke-width="1"/>
      <polygon points="70,18 92,40 85,134 70,134" fill="rgba(0,0,0,.18)"/>
      <ellipse cx="70" cy="78" rx="28" ry="9" fill="none" stroke="${s}" stroke-width="3.2"/>
      <polygon points="70,46 78,60 70,74 62,60" fill="${locked ? '#1a1715' : 'url(#trObsidian)'}" stroke="${hi}" stroke-width="1"/>`;
  }
  // Default classic stage championship chalice
  return `${halo}<ellipse cx="70" cy="148" rx="40" ry="6" fill="rgba(0,0,0,.55)"/>
    <path d="M34 134h72l5 13H29z" fill="${w}"/><rect x="52" y="138" width="36" height="5.5" rx="1" fill="${g}"/>
    <path d="M52 134c4-9 10-16 13-26h10c3 10 9 17 13 26z" fill="${g}"/>
    <path d="M40 46h60c-3 30-11 50-24 62H64C51 96 43 76 40 46z" fill="${g}"/>
    <ellipse cx="70" cy="46" rx="30.5" ry="6" fill="${g2}"/><ellipse cx="70" cy="46.4" rx="26.5" ry="4" fill="${locked ? '#131110' : '#2e2112'}"/>
    <path d="M45 56c12 3.5 38 3.5 50 0" fill="none" stroke="${hi}" stroke-width="1.6" stroke-opacity=".5"/>`;
}

/** Inline sculpted SVG for any Grand Slam, Circuit, or Stage trophy. */
export function trophySVG(id, { locked = false, compact = false } = {}) {
  const body = id === 'taipei' ? drawTaipei(locked)
    : id === 'barcelona' ? drawBarcelona(locked)
    : id === 'trident' ? drawTrident(locked)
    : id === 'bracelet' ? drawBracelet(locked)
    : drawCircuit(id, locked);
  return `<svg class="trophy-svg ${locked ? 'is-locked' : 'is-won'} ${compact ? 'is-compact' : ''}" viewBox="0 0 140 164" aria-hidden="true" focusable="false">${body}</svg>`;
}

// ------------------------------------------------------------------ player state collection

export function collectPlayerTrophies({ career, session } = {}) {
  const c = career || session?.career || {};
  const wonLabels = new Set(Array.isArray(c.trophies) ? c.trophies : []);
  const cleared = new Set(Array.isArray(c.completedStages) ? c.completedStages : []);
  const qMap = c.achievements?.counters?.quickWinsById || session?.achievements?.counters?.quickWinsById || {};

  const grandSlam = GRAND_SLAM_TROPHIES.map(t => {
    const won = cleared.has(t.stageId) || t.matchLabels.some(lbl => wonLabels.has(lbl));
    return { ...t, won, count: won ? 1 : 0 };
  });

  const circuit = CIRCUIT_TROPHIES.map(t => {
    const count = Math.max(0, Math.floor(Number(qMap[t.quickId]) || 0));
    return { ...t, won: count > 0, count };
  });

  const grandLabelSet = new Set(GRAND_SLAM_TROPHIES.flatMap(t => t.matchLabels));
  const stageExtras = [...wonLabels]
    .filter(lbl => lbl && !grandLabelSet.has(lbl))
    .map(lbl => {
      const spec = resolveTrophySpec({ trophyLabel: lbl });
      return { ...spec, title: lbl, won: true, count: 1 };
    });

  const totalWon = grandSlam.filter(t => t.won).length
    + circuit.filter(t => t.won).length
    + stageExtras.length;
  const grandWon = grandSlam.filter(t => t.won).length;
  const circuitWon = circuit.filter(t => t.won).length;

  return { grandSlam, circuit, stageExtras, totalWon, grandWon, circuitWon };
}

// ------------------------------------------------------------------ Trophy Hall (陈列室)

export function renderTrophyHall(root, { career, session, sound } = {}) {
  if (!root) return null;
  ensureTrophyDefs();
  const data = collectPlayerTrophies({ career, session });
  const allInspectable = [...data.grandSlam, ...data.stageExtras, ...data.circuit];
  const byKey = new Map();
  allInspectable.forEach((item, idx) => byKey.set(`${item.group}:${item.id}:${idx}`, item));

  const cardHTML = (item, key, sizeCls) => `
    <button type="button" class="trophy-alcove ${sizeCls} ${item.won ? 'is-won' : 'is-locked'}" data-trophy-key="${esc(key)}" aria-label="${esc(item.title)}">
      <div class="ta-stage">
        ${trophySVG(item.id, { locked: !item.won })}
      </div>
      <div class="ta-plaque">
        <span class="ta-code">${esc(item.plaque)}</span>
        <strong>${esc(item.title)}</strong>
        <small>${esc(item.won ? item.event : item.crown)}</small>
      </div>
      ${item.won && item.count > 1 ? `<em class="ta-count num">×${item.count}</em>` : ''}
      ${item.won ? '<span class="ta-tag">已入藏</span>' : '<span class="ta-tag locked">待加冕</span>'}
    </button>`;

  let cursor = 0;
  const grandCards = data.grandSlam.map(item => cardHTML(item, `${item.group}:${item.id}:${cursor++}`, 'is-grand')).join('');
  const extraCards = data.stageExtras.map(item => cardHTML(item, `${item.group}:${item.id}:${cursor++}`, 'is-circuit')).join('');
  const circuitCards = data.circuit.map(item => cardHTML(item, `${item.group}:${item.id}:${cursor++}`, 'is-circuit')).join('');

  root.innerHTML = `
    <div class="trophy-hall">
      <div class="th-group">
        <div class="th-subhead">
          <h4>四大满贯殿堂</h4>
          <span class="num">${data.grandWon} / 4</span>
        </div>
        <div class="trophy-grid is-grand">${grandCards}</div>
      </div>
      ${extraCards ? `
        <div class="th-group">
          <div class="th-subhead">
            <h4>生涯分站冠军</h4>
            <span class="num">${data.stageExtras.length}</span>
          </div>
          <div class="trophy-grid is-circuit">${extraCards}</div>
        </div>` : ''}
      <div class="th-group">
        <div class="th-subhead">
          <h4>七大赛制巡回奖杯</h4>
          <span class="num">${data.circuitWon} / ${data.circuit.length}</span>
        </div>
        <div class="trophy-grid is-circuit">${circuitCards}</div>
      </div>
    </div>`;

  root.querySelectorAll('[data-trophy-key]').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = byKey.get(btn.dataset.trophyKey);
      if (!item) return;
      sound?.play?.('chip');
      openTrophyInspector(item, { sound, list: allInspectable });
    });
  });
  return data;
}

// ------------------------------------------------------------------ 3D-tilt Trophy Inspector

let trophyInspector = null;

function trophyInspectorHTML(item) {
  const statusLine = item.won
    ? `<p class="ti-stamp"><span>收藏状态</span><b>已捧杯入藏</b>${item.count > 1 ? `<i>·</i><b class="num">夺冠 ${item.count} 次</b>` : ''}</p>`
    : `<p class="ti-cond"><span>获取条件</span>${esc(item.condition || '在对应赛事中夺得冠军。')}</p>`;
  return `
    <div class="ti-stage ${item.won ? 'is-won' : 'is-locked'}" data-ti-stage>
      <div class="ti-sculpt" data-ti-sculpt>${trophySVG(item.id, { locked: !item.won })}</div>
    </div>
    <div class="ti-text">
      <p class="ti-eyebrow">${esc(item.crown || '赛事奖杯')}<i>·</i><span class="num">${esc(item.plaque || '')}</span></p>
      <h2>${esc(item.title)}</h2>
      <p class="ti-event">${esc(item.event || '')}</p>
      ${item.craft ? `<p class="ti-craft"><span>工艺</span>${esc(item.craft)}</p>` : ''}
      ${item.flavor ? `<blockquote class="ti-flavor">${esc(item.flavor)}</blockquote>` : ''}
      ${statusLine}
    </div>`;
}

export function openTrophyInspector(itemInput, { sound = null, list = null } = {}) {
  if (typeof document === 'undefined' || !itemInput) return null;
  ensureTrophyDefs();
  if (!trophyInspector) {
    const dlg = document.createElement('dialog');
    dlg.className = 'trophy-inspect';
    dlg.id = 'trophyInspector';
    dlg.innerHTML = `
      <div class="ti-shell">
        <button type="button" class="close-x" data-ti-close aria-label="关闭">×</button>
        <button type="button" class="ti-nav prev" data-ti-nav="-1" aria-label="上一座">‹</button>
        <button type="button" class="ti-nav next" data-ti-nav="1" aria-label="下一座">›</button>
        <div class="ti-body" data-ti-body></div>
      </div>`;
    document.body.appendChild(dlg);
    trophyInspector = { dlg, items: [], index: 0, sound: null };
    const step = dir => {
      if (trophyInspector.items.length < 2) return;
      trophyInspector.index = (trophyInspector.index + dir + trophyInspector.items.length) % trophyInspector.items.length;
      trophyInspector.sound?.play?.('chip');
      paint();
    };
    dlg.addEventListener('click', e => {
      if (e.target === dlg || e.target.closest('[data-ti-close]')) { dlg.close(); return; }
      const nav = e.target.closest('[data-ti-nav]');
      if (nav) step(Number(nav.dataset.tiNav));
    });
    dlg.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
    });
    dlg.addEventListener('pointermove', e => {
      const sculpt = dlg.querySelector('[data-ti-sculpt]');
      const stage = dlg.querySelector('[data-ti-stage]');
      if (!sculpt || !stage || reducedMotion()) return;
      const box = stage.getBoundingClientRect();
      const nx = Math.max(-1, Math.min(1, (e.clientX - (box.left + box.width / 2)) / (box.width / 2)));
      const ny = Math.max(-1, Math.min(1, (e.clientY - (box.top + box.height / 2)) / (box.height / 2)));
      sculpt.style.setProperty('--tilt-x', `${r2(-ny * 8)}deg`);
      sculpt.style.setProperty('--tilt-y', `${r2(nx * 14)}deg`);
    });
    trophyInspector.step = step;
  }
  function paint() {
    const item = trophyInspector.items[trophyInspector.index];
    trophyInspector.dlg.querySelector('[data-ti-body]').innerHTML = trophyInspectorHTML(item);
    trophyInspector.dlg.classList.toggle('has-nav', trophyInspector.items.length > 1);
    trophyInspector.dlg.setAttribute('aria-label', item.title);
  }
  const all = Array.isArray(list) && list.length ? list : [itemInput];
  const at = all.indexOf(itemInput);
  trophyInspector.items = all;
  trophyInspector.index = at >= 0 ? at : 0;
  trophyInspector.sound = sound;
  paint();
  if (!trophyInspector.dlg.open) {
    if (typeof trophyInspector.dlg.showModal === 'function') trophyInspector.dlg.showModal();
    else trophyInspector.dlg.setAttribute('open', '');
  }
  return trophyInspector.dlg;
}
