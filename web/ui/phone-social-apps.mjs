import { esc } from './format.mjs';
import { uiIcon, appIcon } from './screenlife-icons.mjs';
import {
  hasSoraVanished,
  CH12_SOCIAL_HOOKS,
  SOC_X_1_2_LAYOFF_LEAK,
  applyT0Effects,
} from '../core/story/index.mjs';

const home = '<button type="button" class="pa-back" data-nav="home">‹ 主屏幕</button>';
const photoPath = file => `assets/photos/${file.includes('.') ? file : file + '.jpg'}`.replace(/ig_zoey_bar_2\.jpg/g, 'ig_zoey_bar_1.jpg');
const photo = (file, alt, extra = '') => `<img ${extra} src="${esc(photoPath(file))}" alt="${esc(alt)}" decoding="async">`;
const btn = (act, label, value = '', extra = '') => `<button type="button" data-social="${act}" data-value="${esc(value)}" ${extra}>${label}</button>`;
const tabs = (act, choices, current) => `<nav class="ps-tabs">${choices.map(([id, label]) => btn(act, label, id, `aria-pressed="${current === id}"`)).join('')}</nav>`;
const post = (file, caption, order = 1, date = '') => ({ file, caption, order, date });

const accounts = {
  'zoey.w': {
    name: 'Zoey Wang',
    bio: 'New York · 记者。照片按快门，稿子按截稿日期。',
    avatar: 'ig_zoey_avatar',
    stats: ['38', '1,420', '186'],
    stories: ['ig_zoey_tv.gif', 'ig_zoey_bar.gif', 'ig_zoey_hotel.gif'],
    storyLabels: ['财经台', '夜雨小馆', 'NYC 精选'],
    posts: [
      post('ig_zoey_newsroom_late', '头版截稿。Vespera Ridge LP 的钱从哪里来？', 13),
      post('barcelona_port_dusk', '海风把录音笔里的声音吹成了两条轨。', 11),
      post('ig_zoey_tv_1', '六点新闻。领口上的别针忘了还。'),
      post('ig_zoey_courthouse_steps', '法院台阶上，咖啡凉得比证词快。'),
      post('ig_zoey_bar_1', '收工以后，点了最便宜的那杯。'),
      post('ig_zoey_brooklyn_diner', '布鲁克林的全天早餐。'),
      post('ig_zoey_hotel_1', '酒店窗外的夜班车。'),
      post('ig_zoey_newsroom_late', '灯还开着。'),
      post('ig_zoey_pier_camera', '码头边收好相机。'),
      post('ig_zoey_usc_hoodie_2023', 'Doheny 图书馆。那只缺口的红马克杯，你说毕业以后要拿回去。', 1, '2023年5月'),
    ],
  },
  'kevin.infra': {
    name: 'Kevin',
    bio: 'Infra · San Francisco',
    avatar: 'ig_kevin_avatar',
    stats: ['12', '502', '209'],
    posts: [post('ig_kevin_openai_lobby', '访客贴纸贴在旧工牌上。第一天。')],
  },
  'sora.35mm': {
    name: 'Sora',
    min: 5,
    bio: '35mm / no flash',
    avatar: 'sora_vegas_neon_profile',
    stats: ['35', '2,048', '119'],
    stories: ['sora_19f_soda'],
    storyLabels: ['19F'],
    close: true,
    posts: [
      post('sora_contax_mirror', 'Contax T2。镜子里多收进一盏灯。', 5),
      post('sora_darkroom_ruby', '显影液还温着。', 5),
      post('justin_6max_river_call_35mm', '河牌以后。', 5),
      post('sora_mulholland_dusk', '山路。日落比路灯晚一格。', 7),
    ],
  },
  'mojave.grain': {
    name: 'Liam · Mojave Grain',
    bio: '负片扫描 / I-5 到 I-15',
    avatar: 'ig_mojave_grain_avatar',
    stats: ['91', '846', '114'],
    posts: [
      post('ig_mojave_bulletproof_gas', '凌晨只剩防弹玻璃下的找零槽亮着。', 7),
      post('pz_cam_baker_thermometer', 'Baker，温度计指着同一个数。', 3),
      post('ig_mojave_exit130_rain', '亚述翼牛的倒影落在出口护栏下面。', 1, '2025-09-14'),
    ],
  },
  'graveyard.dealer': {
    name: 'Graveyard Dealer',
    bio: '下班时间是别人的早餐时间。',
    avatar: 'ig_graveyard_dealer_avatar',
    stats: ['27', '609', '46'],
    posts: [post('ig_dealer_graveyard_rack', '早班接走最后一排筹码，夜班去吃两只鸡蛋。', 4)],
  },
  'sgv.wokhei': {
    min: 2,
    name: '626 锅气夜宵志',
    bio: '山谷大道 · 最后一炉留给晚班。',
    avatar: 'ig_sgv_wokhei_avatar',
    stats: ['68', '1,908', '206'],
    posts: [post('ig_sgv_688_roast_duck', '688 号陈叔：鸭皮不等人。出炉以后谁催都没用 · CASH ONLY。')],
  },
  'last.exit.books': {
    min: 2,
    name: 'Last Exit Books',
    bio: '独立书店 · 二手书与旧黑胶，雨天照常营业。',
    avatar: 'ig_last_exit_books_avatar',
    stats: ['84', '412', '76'],
    posts: [post('ig_books_carver_rain', '今日橱窗：卡佛短篇旧版与东罗马史并排上架。', 9)],
  },
};

const handles = s => Object.keys(accounts).filter(k => s.order >= (accounts[k].min || 1));

export function soraAccountGone(c) {
  return hasSoraVanished(c) || (c.currentStageId === '3-2' && (c.inFaradayBag === false || c.axes?.soraVanished || evidence(c, 'sora_vanished')));
}

export function isJumboEmojiText(raw) {
  const s = String(raw ?? '').trim();
  if (!s || s.length > 24) return false;
  if (/[\p{L}\p{N}\p{P}\p{S}]/u.test(s.replace(/[\p{Extended_Pictographic}\uFE0F\u200D\u{1F3FB}-\u{1F3FF}]/gu, ''))) {
    return false;
  }
  const stripped = s.replace(/\s+/g, '');
  if (!stripped || !/\p{Extended_Pictographic}/u.test(stripped)) return false;
  const count = typeof Intl !== 'undefined' && Intl.Segmenter
    ? [...new Intl.Segmenter('zh', { granularity: 'grapheme' }).segment(stripped)].length
    : [...stripped].length;
  return count >= 1 && count <= 3;
}

export function ensureIgDmLog(c, handle = 'zoey.w') {
  if (!c || typeof c !== 'object') return [];
  c.igDmLog ||= {};
  if (!Array.isArray(c.igDmLog[handle])) {
    c.igDmLog[handle] = handle === 'zoey.w'
      ? [
          { kind: 'stamp', text: '2023年4月28日 23:14' },
          { dir: 'in', kind: 'share', title: '@ktown.eats · 六街新开铁板芝士排骨' },
          { dir: 'in', text: '考完final去吃这家' },
          { dir: 'out', text: '好，周四考完350带你去', seen: true },
        ]
      : [];
    for (const legacy of c.socialMessages?.[handle] || []) {
      if (legacy) c.igDmLog[handle].push({ dir: 'out', text: String(legacy) });
    }
  }
  return c.igDmLog[handle];
}

export function phoneText(value) {
  return String(value ?? '')
    .replace(/\u6797\u5c0f\u5317(?: North)?/g, '老 Ray')
    .replace(/\u9648\u9ed8/g, '陈廷')
    .replace(/\u963f\u54f2/g, 'Justin')
    .replace(/\u5fae\u4fe1|We\u0043hat/gi, '信息');
}

export function bindPhonePhotoFallbacks(root) {
  root?.querySelectorAll('img').forEach(img => {
    if (img.dataset.paFallbackBound) return;
    img.dataset.paFallbackBound = 'true';
    const missing = () => {
      if (!img.parentNode) return;
      if (img.getAttribute?.('src')?.endsWith('/dad_1985_dict_checkraise.jpg')) {
        img.src = photoPath('dad_oxford_notes');
        return;
      }
      const frame = img.ownerDocument.createElement('span');
      frame.className = 'pa-photo-fallback';
      frame.innerHTML = `${uiIcon('film')}<small>${esc(img.alt || '未显影的底片')}</small>`;
      img.replaceWith(frame);
    };
    img.onerror = missing;
    if (img.complete && img.naturalWidth === 0) missing();
  });
}

const evidence = (c, key) => Boolean(c.axes?.[key] || c.flags?.[key] || c[key] || c.evidence?.includes?.(key));

function g3Won(c) {
  const result = c.gates?.G3 ?? c.axes?.G3 ?? c.G3;
  if (result != null) return ['3A', 'G3-3A', true].includes(result);
  return (c.axes?.zoey ?? 0) >= 45 && ['CLUE_SORA_DEBT', 'CLUE_CLOCK_TELL', 'EVIDENCE_SORA_SLIP'].filter(k => evidence(c, k)).length >= 2;
}

const sixPosts = [
  ['03:04', 'Scaling autonomous agents requires painful pruning.'],
  ['03:08', "Efficiency isn't cruelty. It's fiduciary duty."],
  ['03:15', 'Cloud unit economics improved 38% post-restructure.'],
  ['03:16', 'Fraud-bot false positives remain within Q1 guidance.'],
  ['03:23', 'Our advertisers saw record click-through last quarter.'],
  ['03:42', 'Innovation never sleeps. Accountability starts at the next earnings call.'],
];

function feed(c, s) {
  const hand = c.answeredThreads?.['reeftok-baller'];
  const done = id => Boolean(c.completedStages?.includes(id));
  return [
    [1, 'sf_eng_confess', '两台 Agent 给对方发了 PIP。到人来上班，整个服务已经挂了六小时。'],
    [1, 'Layoffsfyi', '南湾风控组今日裁撤。周一的周会还在日历上。'],
    [1, 'MU_afterhours', 'MU 末日看涨期权 −95%。开盘时我的早餐还热着。'],
    [2, 'bayarea_layoff_leak', '西雅图 VP 在凌晨转了六次表，一条比一条准时。', 'leak'],
    [3, 'barstow_scanner', '2025-09-19 · Baker 134 英尺温度计故障，寒流中卡死在 088°F。Barstow 发现弃置的银色皮卡。'],
    [done('2-3') ? 6 : 7, 'StripHighStakes', 'Justin 在转牌圈顶住 Victor Hale。最后一池 $138,000。'],
    [6, 'PokerGO', `Tony Lin 拍了桌子：“你是那个 Justinian？周日那把葫芦。” ${hand?.caption || (hand ? `第 ${hand.handNo ?? String(hand.key || '').split('|').pop()} 手 · 河牌${hand.action === 'raise' ? '加注' : '跟注'}` : '现场切片 · 河牌镜头回放。')}`],
    [done('4-1') ? 9 : 10, 'PhilGalfond', '五千手单挑结束。Justinian 赢了 Linus，也赢了我。那条非摊牌红线值得一看。'],
    [9, 'junglemandan', '九点开桌。看看那条红线遇到真人还往不往上走。'],
    [13, 'zoey_wang_nyt', `Vespera Ridge LP：从半山私桌到开曼母基金。${g3Won(c) ? '检方与金管局联合冻结账户，Marcus 提交原始日志。' : '律所发函否认，记者要求出示原始底单。'}`],
    [done('5-4') || c.endingId ? 16 : 99, 'WSOP', 'Justinian wins the Main Event. 第四座冠军奖杯。$10,000,000，掌声一直送到天亮。'],
  ].filter(([at]) => at <= s.order).reverse();
}

const forumThreads = {
  archive: { at: 1, board: 'nvg', title: 'DesertRail_99 · 旧牌桌与 Mojave 铁路', author: 'DesertRail_99', date: '09-14-2023, 05:45 PM', body: 'Arthur “Artie” Vance 的旧帖。坐庄的人把车停在哈维屋后面，每次离桌都把最后一枚泥码留在原位。' },
  timing: { at: 3, board: 'nvg', id: 'C3.1', title: '[NVG] Who is “Justinian”? Crushed Sunday $525 Bounty in 9h — Weird 4.80s Timing Tell Graph', author: 'ValleyRailbird', date: '04-20-2026, 12:42 AM', body: '九小时，四张桌。每次河牌跟注之间都隔四点八秒。谁还存着原始 hand history？', replies: ['锁住战绩，撤下公开牌谱。', '四点八秒够我算完。你们继续猜。'], reaction: ['第 104 楼 · 战绩已设为私密，楼主撤下索引。', '第 217 楼 · 匿名回帖被截了图，夜班版主锁了楼。'] },
  million: { at: 9, board: 'hu', id: 'C9.1', title: '[Official Challenge] The Justinian $1,000,000 Heads-Up Challenge — $300,000 Escrow Verified', author: 'Justinian', date: '10-18-2026, 12:00 PM', body: '142,800 hands. $500 → $520,000. 托管已验真。对手名单：Linus、Galfond、Jungleman。', replies: ['Escrow verified. Table #01 & #02, 21:00 PDT.', 'Keep your wire window open for the rebuy.'], reaction: ['第 304 楼 · LLinusLLove 点赞了托管凭单。', '第 501 楼 · Jungleman 把回帖置顶，约战照常。'] },
};

const boards = [['nvg', 'News, Views, and Gossip'], ['hu', 'High Stakes Online / HU Challenge']];

// Unified PokerAtlas Cardroom Directory (matches 1-2 S5 .ch-pa2 real-world cardroom layout)
const ATLAS_VENUES = {
  la: [
    {
      id: 'gardena',
      chip: 'Gardena',
      tag: '$6+$2 Drop',
      felt: '#1c5a43',
      name: 'Larry’s / Gardena Card Club',
      where: 'Gardena · 距阿罕布拉 24 英里 · 免费自助咖啡',
      live: '15 桌在开',
      rakeTitle: '抽水 Rake · $6+$2 Flat Drop',
      rakeRows: [
        ['翻前不抽水', 'No Flop, No Drop · 翻前收池全额归赢家'],
        ['$6 + $2 固定落袋', '底池满 $20 封顶落袋，不按底池比例累进'],
      ],
      rows: [
        ['$1/$2 NLH', '$40–$100', '6', '2', false],
        ['$2/$3 NLH', '$100–$300', '9', '4', true],
      ],
    },
    {
      id: 'bike',
      chip: 'The Bike',
      tag: '黄筹码主力场',
      felt: '#234a68',
      name: 'The Bicycle Casino · Bell Gardens',
      where: 'Bell Gardens · I-710 出口 · EZ Baccarat 旁注不计买入',
      live: '25 桌在开',
      rakeTitle: '抽水 Rake · $7 Flat Drop',
      rakeRows: [
        ['$5/$5 黄筹码主桌', '$5 黄色泥码整摞推池 · 禁止桌面外私下补码'],
        ['$7 Flat Drop', '看到翻牌固定落袋，深筹底池零额外抽成'],
      ],
      rows: [
        ['$2/$3 NLH', '$100–$300', '14', '3', false],
        ['$5/$5 NLH', '$300–$1,000', '11', '5', true],
      ],
    },
    {
      id: 'commerce',
      chip: 'Commerce',
      tag: '240 桌 · 零老虎机',
      felt: '#5a3a1e',
      name: 'The Commerce Casino',
      where: 'Commerce · I-5 亚述城墙下 · 240 张扑克桌',
      live: '28 桌在开',
      rakeTitle: '抽水 Rake · $7 Flat Drop',
      rakeRows: [
        ['加州牌室制度', 'Zero Slot Machines · 独立荷官与清点银台'],
        ['周末 $400 深筹赛', '20,000 起始筹码 · Lv.8 截止报名'],
      ],
      rows: [
        ['$5/$5 NLH', '$300–$1,000', '28', '8', true],
        ['$5/$10 NLH', '$500–$2,000', '7', '3', false],
      ],
    },
  ],
  vegas: [
    {
      id: 'bellagio',
      chip: 'Bellagio',
      tag: 'Time $8/30m',
      felt: '#1c5240',
      name: 'Bellagio Poker Room',
      where: 'Las Vegas Strip · Bobby’s Room 玻璃门外',
      live: '31 桌在开',
      rakeTitle: '抽水 Time Rake · $8 / 30 min',
      rakeRows: [
        ['高额桌计时费', '每半小时由荷官统一收取 $8 座位费'],
        ['Uncapped 买入', '$10/$25 允许覆盖全场最深筹码买入'],
      ],
      rows: [
        ['$2/$5 NLH', '$200–$1,000', '16', '7', false],
        ['$10/$25 NLH', 'Uncapped', '3', '6', true],
      ],
    },
    {
      id: 'wynn',
      chip: 'Wynn',
      tag: 'Encore 深筹',
      felt: '#5e2b27',
      name: 'Wynn / Encore Poker Room',
      where: 'Encore Esplanade · 焦点直播桌需邀请验证',
      live: '26 桌在开',
      rakeTitle: '抽水 Time Rake · $9 / 30 min',
      rakeRows: [
        ['深筹结构', '100–300BB 标准桌面深度，读牌与尺度要求极高'],
        ['Feature Table', '$50/$100 直播演播厅采用 RFID 延迟 30 分钟播出'],
      ],
      rows: [
        ['$10/$25 NLH', 'Uncapped', '3', '4', true],
        ['$50/$100 NLH', 'By Invite', '1', '2', false],
      ],
    },
    {
      id: 'wsop',
      chip: 'Horseshoe',
      tag: 'WSOP 主赛场',
      felt: '#2d3f66',
      name: 'Horseshoe & Paris Convention Center',
      where: 'WSOP Rule 64 · 严禁场边与牌桌区间打开任何电子解算器',
      live: '赛事进行中',
      rakeTitle: '赛事规则 · WSOP Rule 64',
      rakeRows: [
        ['电子辅助禁令', '进入钱圈后牌桌半径三米内禁止查看 Solver 图表'],
        ['Big Blind Ante', '由大盲位统一代缴全桌前注，加快线下手数节奏'],
      ],
      rows: [
        ['WSOP Cash $2/$5', '$200–$1,500', '18', '9', false],
        ['WSOP PLO/NLH Mix', '$500–$3,000', '6', '2', true],
      ],
    },
  ],
};

const clocks = {
  la: ['Commerce · $400 Weekend Deepstack', 14, 2000, 4000, 48, 148000, '洛杉矶 · 实时牌桌'],
  vegas: ['Horseshoe & Paris · WSOP', 18, 5000, 10000, 36, 386000, '拉斯维加斯 · 实时牌桌'],
  taipei: ['APT Taipei Main Event', 21, 10000, 20000, 24, 655000, '台北 · 亚洲扑克巡回赛'],
  europe: ['EPT Barcelona Main Event', 24, 15000, 30000, 18, 938000, '巴塞罗那 · 欧洲扑克巡回赛'],
  macau: ['Macau High Roller', 16, 4000, 8000, 16, 312000, '澳门路氹 · 豪客赛场'],
  jeju: ['Triton Jeju', 19, 8000, 16000, 12, 588000, '济州岛 · 传奇超高额巡回赛'],
};

function renderUnifiedAtlas(s, state, getLive) {
  const city = clocks[s.city] ? s.city : 'la';
  const [event, level, small, big, players, stack, locLabel] = s.id === '1-1'
    ? ['Alhambra · 一楼车库 $1/$2 街坊局', 1, 1, 2, 6, 300, '阿罕布拉 · 街坊牌局']
    : clocks[city];
  const active = getLive?.();
  const live = active && (active.stageId === s.id || active.id === s.id || (active.city === s.city && active.status === 'playing')) ? active : null;
  const blinds = live?.schedule?.[live.levelIndex];
  const nextBlinds = live?.schedule?.[(live.levelIndex ?? 0) + 1];
  const curLv = blinds?.level ?? live?.level ?? level;
  const curSb = blinds?.sb ?? small;
  const curBb = blinds?.bb ?? big;
  const curAnte = blinds?.ante ?? curBb;
  const nxtSb = nextBlinds?.sb ?? Math.round(curSb * 1.5);
  const nxtBb = nextBlinds?.bb ?? Math.round(curBb * 1.5);
  const remaining = live?.remaining ?? players;
  const avg = live?.fieldSize && live.startStack && remaining > 0 ? Math.round((live.fieldSize * live.startStack) / remaining) : stack;

  const venueList = ATLAS_VENUES[city] || [
    {
      id: city,
      chip: event.split(' · ')[0],
      tag: '锦标赛主厅',
      felt: '#1f4e3d',
      name: event,
      where: `${locLabel} · 官方持牌赛事场地`,
      live: `余 ${remaining} 人`,
      rakeTitle: '赛事规程 · Big Blind Ante',
      rakeRows: [
        ['赛制结构', `当前第 ${curLv} 级别 · 平均筹码 ${avg.toLocaleString()}`],
        ['场边守则', '牌局进行中严禁使用实时解算软件或外部通讯指导'],
      ],
      rows: [
        ['Feature Cash', `${curSb.toLocaleString()}/${curBb.toLocaleString()}`, '4', '1', true],
      ],
    },
  ];
  const v = venueList.find(item => item.id === state.venue) || venueList[0];

  const venueChips = venueList.length > 1
    ? `<div class="ch-pa2-venues" role="tablist" aria-label="牌室">${venueList.map(x => btn(
        'atlas-venue',
        `<i style="--felt:${x.felt}"></i><b>${esc(x.chip)}</b><small>${esc(x.tag)}</small>`,
        x.id,
        `class="ch-pa2-venue${x.id === v.id ? ' on' : ''}" aria-pressed="${x.id === v.id}"`,
      )).join('')}</div>`
    : '';

  const cashBoard = `<div class="ch-pa2-grid" role="table" aria-label="${esc(v.name)} 现金桌排队">
    <div class="ch-pa2-row ch-pa2-hd" role="row"><span role="columnheader">级别</span><span role="columnheader">买入上限</span><span role="columnheader">在开</span><span role="columnheader">排队</span></div>
    ${v.rows.map(([lvl, cap, open, wait, star]) => `<div class="ch-pa2-row${star ? ' ch-pa2-star' : ''}" role="row"><span role="cell">${esc(lvl)}</span><span role="cell">${esc(cap)}</span><span role="cell">${esc(open)}</span><span role="cell"><em>${esc(wait || '—')}</em></span></div>`).join('')}
  </div>`;

  const clockBoard = `<section class="ch-pa2-clock" aria-label="${esc(event)} 赛事钟">
    <header><b>${esc(event)}</b><small>${esc(locLabel)} · 官方实时盲注钟</small></header>
    <div class="ch-pa2-face"><span class="ch-pa2-lv">Lv.${esc(curLv)}</span><time data-blind-clock>18:42</time><small>距下一级别</small></div>
    <div class="ch-pa2-blinds">
      <span><small>当前盲注</small><b>${curSb.toLocaleString()} / ${curBb.toLocaleString()}</b><em>Big Blind Ante ${curAnte.toLocaleString()}</em></span>
      <span><small>下一级别</small><b>${nxtSb.toLocaleString()} / ${nxtBb.toLocaleString()}</b><em>BB Ante ${nxtBb.toLocaleString()}</em></span>
    </div>
    <div class="ch-pa2-stats">
      <span><b>${esc(remaining)}</b><small>余下选手</small></span>
      <span><b>${avg.toLocaleString()}</b><small>平均筹码</small></span>
      <span><b>${Math.max(1, Math.round(avg / Math.max(1, curBb)))} BB</b><small>均码深度</small></span>
      <span><b>LIVE</b><small>同步状态</small></span>
    </div>
  </section>`;

  const rakeDrawer = `${btn('atlas-rake', `<span>${esc(v.rakeTitle)}</span>${uiIcon('down')}`, '', `class="ch-pa2-rake${state.rake ? ' on' : ''}" aria-expanded="${state.rake}"`)}
    <dl class="ch-pa2-drawer"${state.rake ? '' : ' hidden'}>${v.rakeRows.map(([k, d]) => `<div><dt>${esc(k)}</dt><dd>${esc(d)}</dd></div>`).join('')}</dl>`;

  return `<section class="pa-page ch-pa ch-pa2 ps-atlas">
    <header class="ps-top pa-atlas-top">${home}<div class="ch-pa2-mast"><span>${appIcon('pokeratlas')}PokerAtlas</span><b class="ch-pa-live">LIVE</b></div></header>
    <div class="pa-scroll">
      <small class="ch-pa-location">${uiIcon('pin')}${esc(locLabel)}</small>
      ${venueChips}
      <section class="ch-pa2-hero" style="--felt:${v.felt}"><h3>${esc(v.name)}</h3><p>${esc(v.where)}</p><span class="ch-pa2-livepill">${esc(v.live)}</span></section>
      <div class="ch-pa-pills" role="tablist">
        ${btn('atlas', '现金桌 · 排队', 'cash', `class="ch-pa-pill${state.tab === 'cash' ? ' on' : ''}" aria-pressed="${state.tab === 'cash'}"`)}
        ${btn('atlas', '赛事盲注钟', 'clock', `class="ch-pa-pill${state.tab === 'clock' ? ' on' : ''}" aria-pressed="${state.tab === 'clock'}"`)}
      </div>
      <section class="ch-pa2-board">${state.tab === 'clock' ? clockBoard : cashBoard}</section>
      ${rakeDrawer}
    </div>
  </section>`;
}

export function createPhoneSocialApps({
  render,
  save,
  getPuzzleTools,
  applyEffects,
  openPhotoViewer,
  forumThreadMarkup,
  getLiveTournament,
  resolveZoeyClock,
  onUnlockSide,
  sound,
}) {
  let ig, x, forum, atlas, clockTimer = 0, clockStart, entryStage;
  let igSearchQuery = '', wokheiSlide = 0;

  function enter(mode) {
    if (mode === 'instagram') {
      ig = { handle: 'zoey.w', page: 'profile', post: 0, story: 0, draft: 0, notice: '' };
      igSearchQuery = '';
      wokheiSlide = 0;
    }
    if (mode === 'x') x = { tab: 'for', page: 'feed', query: '', reply: '' };
    if (mode === 'twoplustwo') forum = { board: 'nvg', thread: '', query: '' };
    if (mode === 'pokeratlas') {
      atlas = { tab: 'cash', venue: '', rake: false };
      clockStart = Date.now();
    }
  }

  function leave() {
    clearInterval(clockTimer);
  }

  function renderIgSearchBlock(s, visibleList) {
    let resultBlock = '';
    if (igSearchQuery) {
      const q = igSearchQuery.trim().toLowerCase();
      if (s.order < 5 && q.includes('sora')) {
        resultBlock = '<p class="ps-empty pa-ins-search-empty" data-m3-ig-search-result>用户不存在 · User not found</p>';
      } else {
        const matches = visibleList.filter(h => h.toLowerCase().includes(q));
        resultBlock = matches.length
          ? `<div class="pa-ins-search-results" data-m3-ig-search-result>${matches.map(h => btn('ig-profile', '@' + h, h, 'class="pa-ins-search-pill"')).join('')}</div>`
          : '<p class="ps-empty pa-ins-search-empty" data-m3-ig-search-result>未找到匹配账号</p>';
      }
    }
    return `<form class="pa-ins-search" data-m3-ig-search><span aria-hidden="true">${uiIcon('search')}</span><input type="search" aria-label="搜索 Instagram 用户" placeholder="搜索账号（如 zoey.w）" value="${esc(igSearchQuery)}"><button type="submit">搜索</button></form>${resultBlock}`;
  }

  function renderBooksFeaturedCard(c) {
    const booksHook = CH12_SOCIAL_HOOKS?.SOC_IG_1_2_LAST_EXIT_BOOKS;
    const liked = Boolean(c.axes?.zoeyBookstoreLiked);
    return `<article class="ps-post pa-ins-card" data-m3-ig-books>
      <header class="pa-ins-card-head"><span class="pa-ins-mini-av">${photo('ig_last_exit_books_avatar', 'Last Exit Books')}</span><div><b>@last.exit.books</b><small>Silver Lake · Los Angeles</small></div></header>
      <button class="ps-post-image" type="button" data-photo-src="assets/photos/ig_books_carver_rain.jpg" data-photo-alt="Last Exit Books 橱窗">${photo('ig_books_carver_rain', '雨天橱窗里的卡佛小说集与东罗马史')}</button>
      <div class="pa-ins-actions">
        <button type="button" class="pa-ins-like-pill" data-m3-ig-books-like aria-pressed="${liked}">${uiIcon('heart')}<span>${liked ? '已赞 · Zoey 看见了' : '赞书店帖子（给 Zoey 留个心）'}</span></button>
        <span class="pa-ins-bookmark" aria-hidden="true">${uiIcon('bookmark')}</span>
      </div>
      <p class="pa-ins-caption"><b>last.exit.books</b> ${esc(booksHook?.caption || '今日橱窗：卡佛，旁边是东罗马史。雨把两张价签贴到一起。')}</p>
      <div class="pa-ins-comments">${(booksHook?.comments || []).map(cm => `<p><b>${esc(cm.user || '@zoey.w')}</b> ${esc(cm.text)}</p>`).join('')}</div>
    </article>`;
  }

  function renderWokheiCarouselCard(c) {
    const wokHook = CH12_SOCIAL_HOOKS?.SOC_IG_1_2_SGV_WOKHEI;
    const commented = Boolean(c.axes?.sgvWokheiCommented);
    const slideIdx = wokheiSlide % 2;
    const slideText = slideIdx === 0
      ? 'Slide 1/2 · 烧腊陈叔 · $6.50 明炉烧鸭盒饭（1992 年老摊）'
      : 'Slide 2/2 · CASH ONLY · NO VENMO · NO CARD · 离萨沃伊大旅馆开车 10 分钟';
    return `<article class="ps-post pa-ins-card" data-m3-ig-wokhei>
      <header class="pa-ins-card-head"><span class="pa-ins-mini-av">${photo('ig_sgv_wokhei_avatar', '626 锅气夜宵志')}</span><div><b>@sgv.wokhei</b><small>Valley Blvd · 置顶探店轮播 ${slideIdx + 1}/2</small></div></header>
      <div class="pa-ins-carousel-body">
        <p class="pa-ins-caption">${esc(slideText)}</p>
        ${slideIdx === 1 ? '<code class="pa-ins-cash-tag">CASH ONLY · NO VENMO · NO CARD</code>' : ''}
        <div class="pa-ins-dots" aria-hidden="true"><i class="${slideIdx === 0 ? 'on' : ''}"></i><i class="${slideIdx === 1 ? 'on' : ''}"></i></div>
        <div class="pa-ins-pill-row">
          <button type="button" class="pa-ins-chip-btn" data-m3-wokhei-slide>${slideIdx === 0 ? '滑动看第二张（招牌） ›' : '‹ 切回第一张（烧鸭）'}</button>
          <button type="button" class="pa-ins-chip-btn" data-m3-wokhei-comment aria-pressed="${commented}">${commented ? '已评论 · REP +1' : esc(`评论：${wokHook?.commentPrompt || '陈叔门牌号挺旺 烧鸭更旺'}`)}</button>
        </div>
      </div>
    </article>`;
  }

  function igMarkup(c, s) {
    const list = handles(s);
    if (!list.includes(ig.handle)) Object.assign(ig, { handle: 'zoey.w', page: 'profile' });
    const handle = ig.handle, a = accounts[handle], gone = handle === 'sora.35mm' && soraAccountGone(c);
    const archived = handle === 'kevin.infra' && c.axes?.kevinUnmaskedAI;
    const posts = gone || archived ? [] : a.posts.filter(p => p.order <= s.order);
    const p = posts[ig.post], stories = gone ? [] : (a.stories || []);
    const storyLabels = a.storyLabels || [];
    const old = p?.file === 'ig_zoey_usc_hoodie_2023', liked = c.instagramLikes?.[p?.file];
    const back = btn('ig-back', '‹ ' + (ig.page === 'discard' ? '草稿' : '返回'), '', 'class="pa-back"');
    const profileBack = ig.page === 'profile' || ig.page === 'feed';
    const ny = handle === 'zoey.w' && !gone ? resolveZoeyClock?.(c, s) : null;
    const zoeyLiveActive = Boolean(ny && !ny.asleep && s.order >= 2);
    let content = '';

    if (ig.page === 'story' && stories.length) {
      const idx = ((ig.story % stories.length) + stories.length) % stories.length;
      const file = stories[idx];
      const lbl = storyLabels[idx] || 'Story';
      content = `<div class="ps-story">${photo(file, `${a.name} · ${lbl}`)}<div class="ps-story-bars">${stories.map((_, i) => `<i class="${i <= idx ? 'seen' : ''}"></i>`).join('')}</div><header><b>@${esc(handle)}</b> · <small>${esc(lbl)}</small> ${a.close ? '<em>密友</em>' : ''}</header><footer>${btn('ig-story-prev', '‹ 上一条')}${btn('ig-story-next', '下一条 ›')}</footer></div>`;
    } else if (ig.page === 'post' && p) {
      let extraComments = '';
      if (p.file === 'ig_mojave_exit130_rain') {
        extraComments = '<div class="pa-ins-comments"><p><b>@graveyard.dealer</b> 凌晨四点半下班路过 130 号出口见过一回，夕阳斜着打在翼牛翅膀根的时候，阴影里真有一串号码。</p></div>';
      } else if (p.file === 'ig_books_carver_rain') {
        const booksHook = CH12_SOCIAL_HOOKS?.SOC_IG_1_2_LAST_EXIT_BOOKS;
        extraComments = `<div class="pa-ins-comments">${(booksHook?.comments || []).map(cm => `<p><b>${esc(cm.user || '@zoey.w')}</b> ${esc(cm.text)}</p>`).join('')}</div>`;
      } else if (p.file === 'ig_sgv_688_roast_duck' && s.order >= 2) {
        extraComments = '<div class="pa-ins-comments"><p><b>@sgv.wokhei</b> Valley Blvd 688 号 · 周叔隔壁档口，跟萨沃伊海南鸡饭一样铁规矩：CASH ONLY · 滴酒唔沾也得备齐零钞。</p></div>';
      }
      content = `<article class="ps-post pa-ins-card">
        <header class="pa-ins-card-head"><span class="pa-ins-mini-av">${photo(a.avatar, a.name)}</span><div><b>@${esc(handle)}</b><small>${esc(p.date || '胶片扫描')}</small></div></header>
        <button class="ps-post-image" type="button" data-social-photo aria-label="${old ? '双击喜欢照片' : '放大照片'}">${photo(p.file, p.caption)}${ig.flash ? `<i>${uiIcon('heart')}</i>` : ''}</button>
        <div class="ps-post-tools pa-ins-actions">${btn('ig-like', uiIcon('heart'), ' ', `aria-pressed="${!!liked}" aria-label="${liked ? '取消赞' : '喜欢'}"`)}${btn('ig-zoom', uiIcon('search'), '', 'aria-label="放大照片"')}<span class="pa-ins-bookmark" aria-hidden="true">${uiIcon('bookmark')}</span></div>
        <p class="pa-ins-caption"><b>${esc(a.name)}</b> ${esc(p.caption)}</p>
        ${extraComments}
      </article>`;
    } else if (ig.page === 'dm') {
      const dmItems = gone ? [] : ensureIgDmLog(c, handle);
      const dmHtml = dmItems.map(item => {
        if (item.kind === 'stamp') return `<div class="pa-ins-dm-stamp">${esc(item.text)}</div>`;
        if (item.kind === 'share') return `<div class="pa-ins-dm-row in"><div class="pa-ins-dm-share"><small>转发帖子</small><b>${esc(item.title)}</b></div></div>`;
        const isOut = item.dir !== 'in';
        const jumbo = isJumboEmojiText(item.text) ? ' ch-jumbo-emoji' : '';
        return `<div class="pa-ins-dm-row ${isOut ? 'out' : 'in'}"><p class="pa-ins-dm-bubble ${isOut ? 'out' : 'in'}${jumbo}">${esc(item.text)}</p>${isOut && item.seen ? '<small class="pa-ins-dm-seen">已读</small>' : ''}</div>`;
      }).join('');
      content = `<section class="ps-dm pa-ins-dm-view"><header class="pa-ins-dm-head">${gone ? '' : `<span class="pa-ins-mini-av">${photo(a.avatar, a.name)}</span>`}<b>@${esc(handle)}</b></header>${gone ? '<p class="pa-ins-dm-blocked">无法向该用户发送消息（Not Delivered）</p>' : `<div class="pa-ins-dm-log">${dmHtml || '<small class="pa-ins-dm-hint">Instagram Direct · 消息将发送给对方</small>'}</div>`}<form data-ig-dm class="pa-ins-compose"><input aria-label="私信" placeholder="发消息…" ${gone ? 'disabled' : ''}><button ${gone ? 'disabled' : ''}>发送</button></form></section>`;
    } else if (ig.page === 'compose' || ig.page === 'discard') {
      const images = draftImages(s);
      content = `<section class="ps-compose pa-ins-compose-post"><h3>新帖子</h3>${photo(images[ig.draft], '准备发布的照片')}<div class="ps-thumbs">${images.map((v, i) => btn('ig-pick', photo(v, '选择照片'), i, `aria-pressed="${i === ig.draft}"`)).join('')}</div><textarea data-ig-caption aria-label="帖子草稿">${esc(ig.caption ?? '今天的好消息，至少停车没收我钱……')}</textarea></section>${ig.page === 'discard' ? `<div class="ps-sheet" role="dialog" aria-label="放弃发布"><b>放弃这条帖子？</b>${btn('ig-discard', '放弃发布（不保存草稿）')}${btn('ig-continue', '继续编辑')}</div>` : ''}`;
    } else if (ig.page === 'feed') {
      content = list
        .filter(k => !(k === 'sora.35mm' && soraAccountGone(c)) && !(k === 'kevin.infra' && c.axes?.kevinUnmaskedAI))
        .map(k => {
          const acc = accounts[k];
          const first = acc.posts.find(item => item.order <= s.order);
          return first
            ? btn(
                'ig-feed-post',
                `<span class="pa-ins-feed-head"><i class="pa-ins-mini-av">${photo(acc.avatar, acc.name)}</i><b>@${esc(k)}</b></span>${photo(first.file, first.caption)}<span class="pa-ins-feed-cap"><b>${esc(acc.name)}</b> ${esc(first.caption)}</span>`,
                k,
                'class="ps-feed-card pa-ins-card"',
              )
            : '';
        })
        .join('');
    } else {
      const nums = gone ? ['--', '--', '--'] : archived ? ['0', ...a.stats.slice(1)] : a.stats;
      const avatar = gone
        ? '<span class="ps-avatar pa-ins-avatar gone"></span>'
        : stories.length
          ? btn(
              'ig-story',
              `${photo(a.avatar, a.name)}${zoeyLiveActive ? '<em class="pa-ins-live-pill">LIVE</em>' : ''}`,
              '0',
              `class="ps-avatar pa-ins-avatar ring ${a.close ? 'close-friends ' : ''}${zoeyLiveActive ? 'is-live' : ''}" aria-label="播放 Story"`,
            )
          : `<span class="ps-avatar pa-ins-avatar">${photo(a.avatar, a.name)}</span>`;

      const highlightsStrip = !gone && stories.length
        ? `<div class="pa-ins-highlights" aria-label="精选快拍">${stories.map((stFile, idx) => {
            const lbl = storyLabels[idx] || `精选 ${idx + 1}`;
            return btn('ig-story', `<i>${photo(stFile, lbl)}</i><small>${esc(lbl)}</small>`, String(idx), 'class="pa-ins-hl"');
          }).join('')}</div>`
        : '';

      const zoeyLiveBanner = handle === 'zoey.w' && !gone && s.order >= 2 && ny
        ? (() => {
            const loc = ny.inLaPier
              ? `圣莫尼卡栈桥 ${ny.ptLabel} · 海风很大 · 晚九点半 LAX 红眼飞纽约`
              : `纽约 ${ny.nyLabel} · ${ny.asleep ? '纽约凌晨静音时段 · 仅保留昨日精选' : '曼哈顿灯还亮着 · 收音机和雨声'}`;
            return `<div class="pa-ins-live" data-m3-zoey-live role="status"><span class="pa-ins-live-badge">${ny.asleep ? 'QUIET' : 'LIVE'}</span><p>${esc(loc)}</p></div>`;
          })()
        : '';

      const showBooksCard = handle === 'last.exit.books' && s.order >= 2 && s.order < 9;
      const showWokheiCard = handle === 'sgv.wokhei' && (s.order > 2 || Boolean(c.axes?.uncleChenCleared || c.deliveredSideIds?.['TREE-SGV-01']));

      content = `<section class="ps-profile pa-ins-profile ${gone ? 'is-deleted' : ''}">
        <div class="pa-ins-summary">
          ${avatar}
          <div class="pa-ins-stats" role="list" aria-label="账号统计">
            ${['帖子', '粉丝', '关注'].map((l, i) => `<div role="listitem"><b>${esc(nums[i])}</b><span>${l}</span></div>`).join('')}
          </div>
        </div>
        <b>${esc(gone ? 'Instagram 用户' : a.name)}</b>
        <p>${esc(gone ? '' : archived ? '置顶工牌照已归档。剩下的时间留给自己。' : a.bio)}</p>
        <div class="pa-ins-buttons">
          <button type="button" class="pa-ins-follow-btn" ${gone ? 'disabled' : ''}>${gone ? '关注' : '已关注'}</button>
          ${btn('ig-dm', '发消息', '', 'class="pa-ins-dm-btn"')}
        </div>
        ${zoeyLiveBanner}
        ${highlightsStrip}
        ${showWokheiCard ? renderWokheiCarouselCard(c) : ''}
        ${showBooksCard ? renderBooksFeaturedCard(c) : ''}
        ${gone
          ? '<section class="ps-empty pa-ins-unavailable"><span aria-hidden="true">⊘</span><b>用户不存在 · User not found</b><p>该账号可能已被注销或屏蔽了你</p></section>'
          : `${posts.length ? `<div class="ps-grid pa-ins-grid">${posts.map((item, i) => btn('ig-post', photo(item.file, item.caption), i)).join('')}</div>` : (!showBooksCard ? '<p class="ps-empty">暂无帖子</p>' : '')}`
        }
      </section>`;
    }

    const headerTitle = ig.page === 'profile' || ig.page === 'post' || ig.page === 'dm'
      ? `@${esc(handle)}`
      : 'Instagram';

    return `<section class="pa-page ps-ig pa-ins">
      <header class="ps-top pa-ins-topbar">${profileBack ? home : back}<b>${headerTitle}</b>${btn('ig-compose', uiIcon('plus'), '', 'aria-label="创建帖子"')}</header>
      ${profileBack ? renderIgSearchBlock(s, list) : ''}
      ${profileBack ? `<nav class="ps-accounts" aria-label="关注账号">${btn('ig-feed', 'Feed 动态流', '', `aria-pressed="${ig.page === 'feed'}"`)}${list.map(k => btn('ig-profile', '@' + k, k, `aria-pressed="${ig.page === 'profile' && k === handle}"`)).join('')}</nav>` : ''}
      ${ig.notice ? `<small role="status" class="ps-toast">${esc(ig.notice)}</small>` : ''}
      <div class="pa-scroll">${content}</div>
    </section>`;
  }

  function draftImages(s) {
    return [
      s.order < 3 ? 'alhambra_balcony_dawn_beers' : s.order < 6 ? 'cajon_pass_sunrise' : s.order < 10 ? 'wspt_feature_lights' : s.order < 15 ? 'pacific_wing_dawn' : 'wsop_bracelet_dawn',
      'accord_odometer_160k',
    ];
  }

  function renderMystery4Panel(c) {
    const unlocked = Boolean(c.axes?.mys4_saw_risk8841 || c.axes?.mys4_decoded_sec_foia);
    const picked = c.axes?.mys4RoutePicked;
    const m4Routes = SOC_X_1_2_LAYOFF_LEAK?.routes || [];
    return `<section class="ps-m3-mystery4" data-m3-mystery4>
      <b>Mystery 4 · SEC-FOIA / JIRA-RISK-8841 线索处理</b>
      <small>${unlocked ? (picked ? `已选路线 ${esc(picked)}` : '已还原隐藏证据，选择如何处置这条线：') : '先核对六帖藏头（SEC-FOIA）或点进 @null_pointer_409 放大白板右下角解锁路线。'}</small>
      ${unlocked ? `<div class="ps-m4-routes">${m4Routes.map(r => `<button type="button" data-m3-x-route="${esc(r.id)}" ${picked ? 'disabled' : ''} aria-pressed="${picked === r.id}">${esc(r.id)} · ${esc(r.label)}</button>`).join('')}</div>` : ''}
      ${picked === 'C' ? '<small class="ps-m4-warn">零钱账户 Put 已按 -82% IV Crush 结算：$300 → $54（不影响主线牌本）。</small>' : ''}
    </section>`;
  }

  function xMarkup(c, s) {
    const thread = x.page === 'thread' && s.order >= 2, profile = x.page === 'profile' && s.order >= 2;
    const items = feed(c, s).filter(([, h, t]) =>
      x.tab === 'search' ? `${h} ${t}`.toLowerCase().includes(x.query.toLowerCase()) : x.tab === 'markets' ? !['sf_eng_confess', 'Layoffsfyi'].includes(h) : true,
    );
    const reactions = h => {
      const v = c.xActions?.[h] || {};
      const myHandle = s.order >= 3 ? '@Justinian' : '@justin.chen';
      return `<footer>${btn('x-like', uiIcon('heart'), h, `aria-label="收藏" aria-pressed="${!!v.like}"`)}${btn('x-repost', v.repost ? '已转发' : '转发', h, `aria-pressed="${!!v.repost}"`)}${btn('x-reply', '回复', h)}</footer>${x.reply === h && !v.reply ? `<div class="ps-responses">${['先把原文留在这里。', '在现场。时间对得上。'].map((t, i) => btn('x-comment', t, h + '|' + i)).join('')}</div>` : ''}${v.reply ? `<blockquote>${myHandle} · ${esc(v.reply)}</blockquote>` : ''}`;
    };
    let body;
    if (thread) {
      body = `<h3>@bayarea_layoff_leak</h3><div class="ps-thread">${sixPosts.map(([t, line], i) => `<article><i></i><div><b>Seattle Operations</b><small>${t} AM · ${i + 1}/6</small><p>${esc(line)}</p></div></article>`).join('')}</div><form data-x-acrostic><input aria-label="串推藏头" placeholder="输入藏头短语" autocomplete="off"><button>核对</button></form><small role="status">${esc(x.answerHint || (c.axes?.mys4_decoded_sec_foia ? 'SEC-FOIA · 已核对' : ''))}</small>${btn('x-profile', '@null_pointer_409 · 看我主页背景')}${reactions('bayarea_layoff_leak')}${s.order >= 2 ? renderMystery4Panel(c) : ''}`;
    } else if (profile) {
      body = `<article class="ps-x-profile">${btn('x-banner', photo('x_null_bldg4_whiteboard', '四号楼茶水间白板 · 放大右下角'), '', 'class="ps-banner"')}<h3>@null_pointer_409</h3><button type="button" class="ps-zoom-pill" data-banner-zoom>${uiIcon('search')} 放大白板右下角（查看工单编号）</button><p>4th Floor breakroom remembers.</p>${c.axes?.mys4_saw_risk8841 ? '<code>JIRA-RISK-8841 // BOT_TRAFFIC_31%_UNBILLED</code>' : ''}</article>${s.order >= 2 ? renderMystery4Panel(c) : ''}`;
    } else {
      body = (x.tab === 'search' ? `<form data-x-search><input type="search" aria-label="搜索账号或帖子" placeholder="搜索 X" value="${esc(x.query)}"><button>搜索</button></form>` : '')
        + items.map(([, h, t, k]) => `<article class="ps-x-card"><header class="ps-x-head"><span class="ps-x-av">${esc(h[0].toUpperCase())}</span><b>@${esc(h)}</b></header><p>${esc(t)}</p>${k ? btn('x-thread', '查看完整串推 · 6 帖') : ''}${reactions(h)}</article>`).join('')
        + (x.tab === 'search' && s.order >= 2 && /null_pointer/.test(x.query) ? btn('x-profile', '@null_pointer_409') : '')
        + (items.length ? '' : '<p class="ps-empty">没有匹配的帖子</p>');
    }
    return `<section class="pa-page ps-x"><header class="ps-top">${x.page === 'feed' ? home : btn('x-back', '‹ 返回', '', 'class="pa-back"')}<b>${appIcon('x')}</b><span aria-hidden="true"></span></header>${tabs('x-tab', [['for', '为你推荐'], ['markets', 'Poker & Markets'], ['search', '账号搜索']], x.tab)}<div class="pa-scroll">${body}</div></section>`;
  }

  function forumMarkup(c, s) {
    const selected = forumThreads[forum.thread], visible = Object.entries(forumThreads).filter(([, t]) => t.at <= s.order);
    const header = `<header class="ps-top">${selected ? btn('forum-back', '‹ 板块', '', 'class="pa-back"') : home}<b>Two Plus Two</b><span aria-hidden="true"></span></header>`;
    if (!selected || selected.at > s.order) {
      const listing = visible.filter(([, t]) => (forum.query ? `${t.author} ${t.title} ${t.body}`.toLowerCase().includes(forum.query.toLowerCase()) : t.board === forum.board));
      return `<section class="pa-page ps-forum dmd-claude">${header}${tabs('forum-board', boards, forum.board)}<div class="pa-scroll"><form data-forum-search><input aria-label="检索论坛档案" value="${esc(forum.query)}" placeholder="搜索作者或存档"><button>搜索</button></form>${listing.map(([id, t]) => btn('forum-thread', `<b>${esc(t.title)}</b><small>${t.author} · ${t.date}</small>`, id, 'class="ps-topic"')).join('') || '<p>没有符合条件的存档。</p>'}</div></section>`;
    }
    const t = selected, timing = forum.thread === 'timing';
    const choice = forumPick(c, t), choiceDone = [0, 1].includes(choice);
    const numbered = (n, author, body) => `<article class="ps-floor"><header><time>${t.date}</time><b>Post #${n}</b></header><aside><strong>${author}</strong><small>Join Date: ${n === 1 ? 'Nov 2008' : 'Feb 2012'} · Posts: ${n === 1 ? '1,942' : '613'}</small></aside>${body}</article>`;
    const graph = t.id ? forumThreadMarkup({ threadTitle: timing ? 'Sunday $525 Bounty' : 'Heads-Up Challenge', statsLine: timing ? 'Sunday session · 9 hours' : '142,800 hands · Net won (USD)', handsPlayed: timing ? undefined : 142800, graphPoints: timing ? [0, 10, -200, 50, 400, 100, 1700, 800, 4600, 6300, 9100, 34800] : undefined }) : '';
    const quote = `<blockquote>Quote: Originally Posted by ${t.author}<blockquote>${esc(t.body)}</blockquote></blockquote>`;
    const proof = forum.thread === 'million' ? btn('forum-proof', photo('justinian_escrow_receipt', '锁仓回执 · $300,000')) : '';
    return `<section class="pa-page ps-forum dmd-claude">${header}<div class="pa-scroll"><h3>${esc(t.title)}</h3>${numbered(1, t.author, `<p>${esc(t.body)}</p>${graph}${proof}`)}${numbered(2, timing ? 'RiverClock' : t.id ? 'junglemandan' : 'RailArchive', quote + `<p>${timing ? '连着九小时没有一次破拍？' : t.id ? '三赔一的边注我接了。今晚九点开桌。' : 'Artie 留的最后一枚是 1998 年的银芯泥码。'}</p>`)}${forum.thread === 'million' ? numbered(3, 'PhilGalfond', '<p>更新：Linus 场与我的五千手都已完赛，胜者 Justinian。托管收据仍在首楼。</p>') : ''}${choiceDone ? numbered(timing ? 3 : 4, 'Justinian', `<p>${esc(t.replies[choice])}</p><small>${esc(t.reaction[choice])}</small>`) : t.id ? `<div class="ps-responses"><small>${t.id} · ${timing ? 'T2' : 'T1'}</small>${t.replies.map((v, i) => btn('forum-pick', esc(v), i)).join('')}</div>` : ''}</div></section>`;
  }

  function forumPick(c, t) {
    if (!t?.id) return;
    const saved = c.answeredThreads?.[t.id];
    if (saved === 'A' || saved === 'B') return saved === 'A' ? 0 : 1;
    if (saved != null) return saved;
    if (t.id === 'C3.1' && (c.axes?.forumTraceCleared || c.axes?.forumTrashTalked)) return c.axes.forumTraceCleared ? 0 : 1;
  }

  function markup(mode, c, s) {
    if (entryStage !== s.id) {
      enter(mode);
      entryStage = s.id;
    }
    if (mode === 'instagram') {
      if (!ig) enter(mode);
      return igMarkup(c, s);
    }
    if (mode === 'x') {
      if (!x) enter(mode);
      return xMarkup(c, s);
    }
    if (mode === 'twoplustwo') {
      if (!forum) enter(mode);
      return forumMarkup(c, s);
    }
    if (mode === 'pokeratlas') {
      if (!atlas) enter(mode);
      return renderUnifiedAtlas(s, atlas, getLiveTournament);
    }
    return '';
  }

  function mount(root, mode, c, s) {
    const currentPosts = () => (ig ? accounts[ig.handle].posts.filter(p => p.order <= s.order) : []);
    const like = onlyAdd => {
      const p = currentPosts()[ig.post];
      if (!p) return;
      const likes = (c.instagramLikes ||= {}), before = likes[p.file];
      likes[p.file] = onlyAdd || !before;
      if (p.file === 'ig_zoey_usc_hoodie_2023') {
        if (likes[p.file]) (c.axes ||= {}).zoeyInsLike = 'accidental_2023';
        else ig.notice = '对方锁屏推送已发出';
      }
      if (p.file === 'ig_kevin_openai_lobby') {
        (c.axes ||= {}).kevinBadgeLiked = Boolean(likes[p.file]);
      }
      ig.flash = !!onlyAdd;
      save?.();
      render();
    };
    function zoom(p) {
      if (!p) return;
      if (p.file === 'ig_mojave_exit130_rain') {
        Object.assign((c.axes ||= {}), { MYS_FOUND_EXIT130_CLUE: true, mys1_saw_exit130_shadow: true });
        save?.();
      }
      openPhotoViewer?.(photoPath(p.file), p.caption);
    }

    root.querySelectorAll('[data-social]').forEach(el => {
      el.onclick = () => {
        const k = el.dataset.social, v = el.dataset.value;
        if (k === 'ig-profile' || k === 'ig-feed-post') {
          Object.assign(ig, { handle: v, page: k === 'ig-profile' ? 'profile' : 'post', post: 0, notice: '', flash: false });
        } else if (k === 'ig-feed') ig.page = 'feed';
        else if (k === 'ig-post') Object.assign(ig, { page: 'post', post: Number(v), notice: '', flash: false });
        else if (k === 'ig-like') return like(false);
        else if (k === 'ig-zoom') return zoom(currentPosts()[ig.post]);
        else if (k === 'ig-story') Object.assign(ig, { page: 'story', story: Number.isFinite(Number(v)) ? Number(v) : 0 });
        else if (k.startsWith('ig-story-')) {
          ig.story += k.endsWith('next') ? 1 : -1;
          if (ig.story < 0 || ig.story >= (accounts[ig.handle].stories?.length || 0)) ig.page = 'profile';
        } else if (k === 'ig-compose') Object.assign(ig, { page: 'compose', draft: 0, caption: null, notice: '' });
        else if (k === 'ig-pick') ig.draft = Number(v);
        else if (k === 'ig-continue') ig.page = 'compose';
        else if (k === 'ig-discard') Object.assign(ig, { page: 'profile', caption: null });
        else if (k === 'ig-back') ig.page = ig.page === 'compose' ? 'discard' : ig.page === 'discard' ? 'compose' : 'profile';
        else if (k === 'ig-dm') ig.page = 'dm';
        else if (k === 'x-tab') Object.assign(x, { tab: v, page: 'feed', reply: '' });
        else if (k === 'x-thread') { x.page = 'thread'; x.answerHint = ''; }
        else if (k === 'x-profile') x.page = 'profile';
        else if (k === 'x-back') x.page = x.page === 'profile' ? 'thread' : 'feed';
        else if (k === 'x-banner') {
          (c.axes ||= {}).mys4_saw_risk8841 = true;
          save?.();
          render();
          return openPhotoViewer?.(photoPath('x_null_bldg4_whiteboard'), 'JIRA-RISK-8841 // BOT_TRAFFIC_31%_UNBILLED');
        } else if (k === 'x-reply') x.reply = x.reply === v ? '' : v;
        else if (k === 'x-like' || k === 'x-repost' || k === 'x-comment') {
          const [h, i] = v.split('|'), row = ((c.xActions ||= {})[h] ||= {});
          if (k === 'x-comment') { row.reply = ['先把原文留在这里。', '在现场。时间对得上。'][Number(i)]; x.reply = ''; }
          else { const field = k.slice(2); row[field] = !row[field]; }
          save?.();
        } else if (k === 'forum-board') Object.assign(forum, { board: v, query: '', thread: '' });
        else if (k === 'forum-thread') forum.thread = v;
        else if (k === 'forum-back') forum.thread = '';
        else if (k === 'forum-proof') return openPhotoViewer?.(photoPath('justinian_escrow_receipt'), 'Escrow verified · $300,000');
        else if (k === 'forum-pick') {
          const t = forumThreads[forum.thread], n = Number(v);
          if (!t?.id || t.at > s.order || forumPick(c, t) != null || ![0, 1].includes(n)) return;
          const timing = t.id === 'C3.1';
          (c.answeredThreads ||= {})[t.id] = n;
          (c.axes ||= {})[timing ? (n ? 'forumTrashTalked' : 'forumTraceCleared') : (n ? 'huTrashTalked' : 'huMathReply')] = true;
          applyEffects?.(c, { ego: (timing ? [-8, 10] : [-5, 8])[n], rep: (timing ? [6, -8] : [6, -5])[n] });
          save?.();
        } else if (k === 'atlas') atlas.tab = v;
        else if (k === 'atlas-venue') atlas.venue = v;
        else if (k === 'atlas-rake') atlas.rake = !atlas.rake;
        render();
      };
    });

    if (mode === 'instagram') {
      root.querySelector('[data-m3-ig-search]')?.addEventListener('submit', e => {
        e.preventDefault();
        igSearchQuery = e.currentTarget.querySelector('input')?.value?.trim() || '';
        render();
      });
      root.querySelector('[data-m3-ig-books-like]')?.addEventListener('click', () => {
        if (!c.axes?.zoeyBookstoreLiked) {
          applyT0Effects?.(c, { zoey: 1, ego: -1, zoeyBookstoreLiked: true }, { stageId: s.id });
          save?.();
        }
        render();
      });
      root.querySelector('[data-m3-wokhei-slide]')?.addEventListener('click', () => {
        wokheiSlide = (wokheiSlide + 1) % 2;
        render();
      });
      root.querySelector('[data-m3-wokhei-comment]')?.addEventListener('click', () => {
        if (!c.axes?.sgvWokheiCommented) {
          applyT0Effects?.(c, { rep: 1, sgvWokheiCommented: true }, { stageId: s.id });
          save?.();
        }
        render();
      });
    }

    if (mode === 'x') {
      root.querySelector('[data-banner-zoom]')?.addEventListener('click', () => {
        (c.axes ||= {}).mys4_saw_risk8841 = true;
        save?.();
        render();
        openPhotoViewer?.(photoPath('x_null_bldg4_whiteboard'), 'JIRA-RISK-8841 // BOT_TRAFFIC_31%_UNBILLED');
      });
      root.querySelectorAll('[data-m3-x-route]').forEach(routeBtn => routeBtn.addEventListener('click', () => {
        const rid = routeBtn.dataset.m3XRoute;
        if (c.axes?.mys4RoutePicked) return;
        const routeSpec = (SOC_X_1_2_LAYOFF_LEAK?.routes || []).find(r => r.id === rid);
        if (!routeSpec) return;
        if (rid === 'A') {
          applyT0Effects?.(c, { ...(routeSpec.effects || { rep: 2, ego: -2, whistleblowMark8841: true }), mys4RoutePicked: 'A' }, { stageId: s.id });
          sound?.play?.('ios_send');
        } else if (rid === 'B') {
          applyT0Effects?.(c, { mys4RoutePicked: 'B' }, { stageId: s.id });
          onUnlockSide?.('mystery4_path_b_dad');
          sound?.play?.('ios_notif');
        } else if (rid === 'C') {
          applyT0Effects?.(c, { ...(routeSpec.effects || { ego: 2, rep: -1, mys4_iv_crush_lesson: true }), mys4RoutePicked: 'C' }, { stageId: s.id });
          sound?.play?.('ios_pay');
        }
        save?.();
        render();
      }));
    }

    root.querySelector('[data-ig-caption]')?.addEventListener('input', e => { ig.caption = e.target.value; });
    root.querySelector('[data-ig-dm]')?.addEventListener('submit', e => {
      e.preventDefault();
      if (ig.handle === 'sora.35mm' && soraAccountGone(c)) return;
      const t = e.currentTarget.querySelector('input').value.trim();
      if (t) {
        ensureIgDmLog(c, ig.handle).push({ dir: 'out', text: t });
        ((c.socialMessages ||= {})[ig.handle] ||= []).push(t);
        if (ig.handle === 'zoey.w' && s.id === '1-1' && (!c.axes?.zoeyInsLike || c.axes.zoeyInsLike === 'none')) {
          applyT0Effects?.(c, { zoeyInsLike: 'dm_sent_coffee', zoey: 2 }, { stageId: s.id });
        }
        sound?.play?.('ios_send');
        save?.();
        render();
      }
    });
    root.querySelector('[data-x-acrostic]')?.addEventListener('submit', e => {
      e.preventDefault();
      const answer = e.currentTarget.querySelector('input').value.trim().toUpperCase();
      const result = getPuzzleTools()?.inspectAcrosticPost?.('SOC_X_RISK8841', answer);
      const decoded = result?.ok ?? (answer === 'SEC-FOIA');
      x.answerHint = decoded ? 'SEC-FOIA · 已核对' : '把六条推文的句首再看一遍。';
      if (decoded) {
        (c.axes ||= {}).mys4_decoded_sec_foia = true;
        save?.();
      }
      render();
    });
    const target = root.querySelector('[data-social-photo]');
    if (target) {
      const p = currentPosts()[ig.post];
      if (p?.file === 'ig_zoey_usc_hoodie_2023') {
        target.ondblclick = () => like(true);
        let lastTap = 0;
        target.ontouchend = e => {
          const now = Date.now();
          if (now - lastTap < 350) { e.preventDefault(); like(true); }
          lastTap = now;
        };
      } else if (p) {
        target.onclick = () => zoom(p);
      }
    }
    for (const [selector, state] of [['[data-x-search]', x], ['[data-forum-search]', forum]]) {
      root.querySelector(selector)?.addEventListener('submit', e => {
        e.preventDefault();
        state.query = e.currentTarget.querySelector('input').value.trim();
        render();
      });
    }
    clearInterval(clockTimer);
    const clock = root.querySelector('[data-blind-clock]');
    if (clock) {
      const tick = () => {
        const sec = Math.max(0, 1122 - Math.floor((Date.now() - clockStart) / 1000));
        clock.textContent = `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
      };
      tick();
      clockTimer = setInterval(tick, 1000);
      clockTimer.unref?.();
    }
  }

  return { enter, leave, markup, mount };
}
