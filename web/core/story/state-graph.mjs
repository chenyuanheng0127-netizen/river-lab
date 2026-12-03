// Explicit Narrative State & Knowledge Graph (5 Acts · 16 Stages: 1-1 .. 5-4 · The Justinian Grand Slam)
// Enforces:
//  1) Strict channel & knowledge isolation
//  2) Permanent @sora.35mm disappearance (`sora_vanished` -> "用户不存在 · User not found" after Stage 3-2)
//  3) Daylight tournament return of Sora (`Sora` open-circuit identity from Stage 4-3 onward, zero Sora before Stage 2-2)
//  4) Spatial isolation (characters physically at the venue never send mid-hand remote SMS)
//  5) Zero duplicate attachments across SMS threads

export const STORY_STATE_NODES = [
  // ================= ACT 1: SILICON VALLEY LAYOFF & BIRTH OF JUSTINIAN =================
  {
    stageId: '1-1', act: 1, order: 1, dateISO: '2026-02-11', endDateISO: '2026-03-15',
    city: 'la', tableStyle: 'flat',
    locationLabel: '加州阿罕布拉 · S Chapel Ave 一楼卷帘门车库局',
    presentContacts: ['Danny', '周叔', '烧腊陈叔'],
    soraStatus: 'unmet',
    collusionMode: null,
    grantsKnowledge: ['google_laid_off', 'la_club_started'],
    privateKnowledge: {
      google_laid_off: ['Hero', 'Danny'],
    },
  },
  {
    stageId: '1-2', act: 1, order: 2, dateISO: '2026-03-18', endDateISO: '2026-04-12',
    city: 'la', tableStyle: '3d',
    locationLabel: '阿罕布拉 · 一楼车库深码复仇局与洛杉矶本地牌室',
    presentContacts: ['周叔', '烧腊陈叔', '月嫂林姐', '贴膜阿强', '物流老赵'],
    soraStatus: 'unmet',
    collusionMode: null,
    grantsKnowledge: ['commerce_cashed'],
    privateKnowledge: {},
  },
  {
    stageId: '1-3', act: 1, order: 3, dateISO: '2026-04-19', startDateISO: '2026-04-12', endDateISO: '2026-04-28',
    city: 'online', tableStyle: 'flat',
    locationLabel: '阿罕布拉合租屋次卧 · GGPoker 双屏终端',
    presentContacts: ['Danny'],
    soraStatus: 'unmet',
    collusionMode: null,
    grantsKnowledge: ['justinian_born', 'ggpoker_bounty_won', 'vegas_roll_ready'],
    privateKnowledge: {},
  },

  // ================= ACT 2: VEGAS UNMASKING & STRIP LIVESTREAM =================
  {
    stageId: '2-1', act: 2, order: 4, dateISO: '2026-06-04',
    city: 'vegas', tableStyle: '3d',
    locationLabel: '拉斯维加斯 · Horseshoe WSOP 会展主厅',
    presentContacts: ['Danny', '老 Ray'],
    soraStatus: 'unmet',
    collusionMode: null,
    grantsKnowledge: ['met_old_ray'],
    privateKnowledge: {},
  },
  {
    stageId: '2-2', act: 2, order: 5, dateISO: '2026-06-16',
    city: 'vegas', tableStyle: '3d',
    locationLabel: '拉斯维加斯 · WSOP #41 $3,000 六人桌焦点区',
    presentContacts: ['Sora', 'Boundless', 'Tony Lin'],
    soraStatus: 'active',
    collusionMode: null,
    grantsKnowledge: ['justinian_unmasked', 'wsop_6max_deep'],
    privateKnowledge: {},
  },
  {
    stageId: '2-3', act: 2, order: 6, dateISO: '2026-06-28',
    city: 'vegas', tableStyle: '3d',
    locationLabel: '拉斯维加斯大道 · Strip Live $50/$100 直播演播厅',
    presentContacts: ['Tony Lin', '烨哥', '老 Ray', 'Victor', 'Sora', 'Ryan'],
    soraStatus: 'active',
    collusionMode: null,
    grantsKnowledge: ['strip_stream_won', 'vegas_3am_confession', 'beverly_invited'],
    privateKnowledge: {
      vegas_3am_confession: ['Hero', 'Sora'],
      beverly_invited: ['Hero', 'Sora'],
    },
  },

  // ================= ACT 3: MULHOLLAND 3-WAY COLLUSION TRAP =================
  {
    stageId: '3-1', act: 3, order: 7, dateISO: '2026-07-18',
    city: 'beverly', tableStyle: '3d',
    locationLabel: '比佛利山庄 · 穆赫兰道半山私宅客厅',
    presentContacts: ['Marcus', 'Victor', 'Sora'],
    soraStatus: 'active',
    collusionMode: 'probe',
    grantsKnowledge: ['spotted_marcus_probe', 'garage_fight_danny'],
    privateKnowledge: {},
  },
  {
    stageId: '3-2', act: 3, order: 8, dateISO: '2026-07-25',
    city: 'beverly', tableStyle: '3d',
    locationLabel: '比佛利山庄 · Oak Haven 地下玻璃房闭门局',
    presentContacts: ['Sora', 'Marcus', 'Victor'],
    soraStatus: 'active_until_exit',
    collusionMode: 'lethal',
    grantsKnowledge: ['beverly_wiped_out', 'sora_vanished'],
    privateKnowledge: {},
  },

  // ================= ACT 4: $1M HU CHALLENGE & EURASIAN CROWNS =================
  {
    stageId: '4-1', act: 4, order: 9, dateISO: '2026-10-25',
    city: 'motel', tableStyle: 'flat',
    locationLabel: '阿罕布拉双屏室 · The Justinian 百万单挑擂台',
    presentContacts: ['Danny'],
    soraStatus: 'vanished',
    collusionMode: null,
    grantsKnowledge: ['danny_emergency_roll', 'redline_520k', 'justinian_challenge_won'],
    privateKnowledge: {},
  },
  {
    stageId: '4-2', act: 4, order: 10, dateISO: '2026-11-20',
    city: 'taipei', tableStyle: '3d',
    locationLabel: '台北 · WPT/APT 亚洲主赛大厅',
    presentContacts: ['老臧', 'Elton Tsang', 'TS Wang', '烨哥'],
    soraStatus: 'vanished',
    collusionMode: null,
    grantsKnowledge: ['met_aaron_zang', 'crown_1_taipei'],
    privateKnowledge: {},
  },
  {
    stageId: '4-3', act: 4, order: 11, dateISO: '2027-03-08',
    city: 'europe', tableStyle: '3d',
    locationLabel: '巴塞罗那奥林匹克港 · EPT 欧洲主赛舞台',
    presentContacts: ['Adrian Mateos', 'Stephen Chidwick', 'Fedor Holz', 'Sora'],
    soraStatus: 'open_circuit',
    collusionMode: null,
    grantsKnowledge: ['sora_reunited_daylight', 'crown_2_ept'],
    privateKnowledge: {},
  },
  {
    stageId: '4-4', act: 4, order: 12, dateISO: '2027-05-16',
    city: 'macau', tableStyle: '3d',
    locationLabel: '澳门路氹金光大道 · $25,000 豪客赛厅',
    presentContacts: ['老臧', 'Elton Tsang', '谭轩', 'Tony Lin', '老 Ray'],
    soraStatus: 'open_circuit',
    collusionMode: null,
    grantsKnowledge: ['macau_typhoon_cashed'],
    privateKnowledge: {},
  },

  // ================= ACT 5: TRITON TRIDENT & WSOP WORLD CHAMPIONSHIP =================
  {
    stageId: '5-1', act: 5, order: 13, dateISO: '2027-06-05',
    city: 'jeju', tableStyle: '3d',
    locationLabel: '韩国济州岛 · $50,000 超高额 RFID 直播揭幕战',
    presentContacts: ['Marcus', 'Victor', '老臧', 'Elton Tsang', '谭轩'],
    soraStatus: 'open_circuit',
    collusionMode: null,
    grantsKnowledge: ['busted_marcus_daylight'],
    privateKnowledge: {},
  },
  {
    stageId: '5-2', act: 5, order: 14, dateISO: '2027-06-12',
    city: 'jeju', tableStyle: '3d',
    locationLabel: '韩国济州岛 · Triton $100,000 超级豪客主赛',
    presentContacts: ['Fedor Holz', 'Jason Koon', 'Sora', '老臧', 'Elton Tsang', 'Stephen Chidwick', 'Tony Lin'],
    soraStatus: 'open_circuit',
    collusionMode: null,
    grantsKnowledge: ['crown_3_triton'],
    privateKnowledge: {},
  },
  {
    stageId: '5-3', act: 5, order: 15, dateISO: '2027-07-08',
    city: 'vegas', tableStyle: '3d',
    locationLabel: '拉斯维加斯 Horseshoe · WSOP 主赛 Day 7 泡沫决胜桌',
    presentContacts: ['Tony Lin', 'Jason Koon', 'Adrian Mateos'],
    soraStatus: 'open_circuit',
    collusionMode: null,
    grantsKnowledge: ['wsop_final_table_made'],
    privateKnowledge: {},
  },
  {
    stageId: '5-4', act: 5, order: 16, dateISO: '2027-07-16',
    city: 'vegas', tableStyle: '3d',
    locationLabel: '拉斯维加斯 Horseshoe · WSOP $10,000 主赛世界冠军决赛桌',
    presentContacts: ['Phil Ivey', 'Daniel Negreanu', 'Stephen Chidwick', '老臧', 'Tony Lin', 'Fedor Holz', 'Jason Koon'],
    soraStatus: 'open_circuit',
    collusionMode: null,
    grantsKnowledge: ['crown_4_wsop', 'grand_slam_complete'],
    privateKnowledge: {},
  },
];

export const STATE_NODE_BY_STAGE = Object.fromEntries(STORY_STATE_NODES.map(n => [n.stageId, n]));

export function getStageStateNode(stageId) {
  return STATE_NODE_BY_STAGE[stageId] || STORY_STATE_NODES[0];
}

function nthSundayOfMonthISO(year, month1Based, nth) {
  const firstDow = new Date(Date.UTC(year, month1Based - 1, 1)).getUTCDay();
  const firstSun = 1 + ((7 - firstDow) % 7);
  const day = firstSun + (nth - 1) * 7;
  return `${year}-${String(month1Based).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function isPacificDST(dateISO, optTime = null) {
  const year = Number(String(dateISO || '').slice(0, 4));
  if (!Number.isFinite(year)) return false;
  const dstStart = nthSundayOfMonthISO(year, 3, 2);
  const dstEnd = nthSundayOfMonthISO(year, 11, 1);
  if (dateISO < dstStart || dateISO > dstEnd) return false;
  if (dateISO > dstStart && dateISO < dstEnd) return true;
  if (dateISO === dstStart) return optTime ? optTime >= '02:00' : true;
  return optTime ? optTime < '02:00' : false;
}

/**
 * Zoey's NYC Sleep Focus window: 01:30–05:30 PT (inclusive) = 04:30–08:30 ET.
 */
export function isZoeySleepFocus(ptHour, ptMin = 0) {
  if (
    ptHour === null || ptHour === undefined || typeof ptHour === 'boolean' ||
    (typeof ptHour === 'string' && ptHour.trim() === '') ||
    ptMin === null || typeof ptMin === 'boolean' ||
    (typeof ptMin === 'string' && ptMin.trim() === '')
  ) {
    return false;
  }
  const h = Number(ptHour);
  const m = Number(ptMin ?? 0);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return false;
  const hi = Math.trunc(h);
  const mi = Math.trunc(m);
  if (hi < 0 || hi > 23 || mi < 0 || mi > 59) return false;
  const mins = hi * 60 + mi;
  return mins >= 90 && mins <= 330;
}

/**
 * Authoritative chapter/date timezone & Sleep Focus context using pure UTC calendar + US DST math.
 */
export function getChapterClockContext(stageId, overrideISO = null) {
  const node = getStageStateNode(stageId);
  let dateISO = node.dateISO;
  let optTime = null;
  if (typeof overrideISO === 'string') {
    const m = /^(\d{4}-\d{2}-\d{2})(?:[T\s](\d{2}:\d{2}))?/.exec(overrideISO.trim());
    if (m) {
      const [cy, cmo, cd] = m[1].split('-').map(Number);
      const check = new Date(Date.UTC(cy, cmo - 1, cd));
      if (
        Number.isFinite(check.getTime()) &&
        check.getUTCFullYear() === cy &&
        check.getUTCMonth() + 1 === cmo &&
        check.getUTCDate() === cd
      ) {
        dateISO = m[1];
        if (m[2]) {
          const [th, tm] = m[2].split(':').map(Number);
          if (th >= 0 && th <= 23 && tm >= 0 && tm <= 59) optTime = m[2];
        }
      }
    }
  }
  const [y, mo, d] = dateISO.split('-').map(Number);
  const utcDate = new Date(Date.UTC(y, (mo || 1) - 1, d || 1));
  const displayDateZh = `${utcDate.getUTCMonth() + 1}月${utcDate.getUTCDate()}日 星期${'日一二三四五六'[utcDate.getUTCDay()]}`;
  const dst = isPacificDST(dateISO, optTime);
  return {
    stageId: node.stageId,
    city: node.city,
    dateISO,
    displayDateZh,
    localTZ: dst ? 'PDT' : 'PST',
    nyTZ: dst ? 'EDT' : 'EST',
    nyOffsetHours: 3,
    bjOffsetHours: dst ? 15 : 16,
    isZoeySleepFocus,
  };
}

export function hasSoraVanished(career) {
  if (!career) return false;
  if (career.completedStages?.includes('3-2')) return true;
  const cur = STATE_NODE_BY_STAGE[career.currentStageId];
  return Boolean(cur && cur.order >= 9);
}

export function getActiveKnowledgeFlags(career) {
  const flags = new Set();
  const completed = new Set(career?.completedStages || []);
  const curNode = getStageStateNode(career?.currentStageId || '1-1');
  if (curNode.order >= 1) flags.add('google_laid_off');
  for (const node of STORY_STATE_NODES) {
    if (completed.has(node.stageId) || node.order < curNode.order) {
      for (const f of node.grantsKnowledge) flags.add(f);
    }
  }
  return flags;
}

/**
 * Determine whether `contactName` is reachable by phone/DM at the player's current narrative node.
 * - `Sora` is strictly unmet before Stage 2-2 (`order < 5`).
 * - `@sora.35mm` vanishes after Stage 3-2 (`4-1`..`4-2` unreachable), then `Sora` returns on the open circuit from Stage 4-3 (`order >= 11`) onward.
 */
export function isContactReachable(contactName, career) {
  const raw = String(contactName || '').trim();
  if (!raw) return false;
  if (raw === '房东林叔' || raw === '前组长陈哥' || raw === '林小北 North' || raw === 'North') return false;
  if (raw === 'Sora' || raw === 'sora') {
    const cur = getStageStateNode(career?.currentStageId || '1-1');
    if (cur.order < 5) return false;
    if (cur.order >= 11 || Boolean(career?.completedStages?.includes('4-3'))) return true;
    return !hasSoraVanished(career);
  }
  if (raw === 'Elena' || raw === 'elena') {
    const cur = getStageStateNode(career?.currentStageId || '1-1');
    return cur.order >= 11 || Boolean(career?.completedStages?.includes('4-3'));
  }
  if (raw === '老 Ray' || raw === 'oldRay') {
    const cur = getStageStateNode(career?.currentStageId || '1-1');
    return cur.order >= 4;
  }
  if (raw === '老臧' || raw === '老臧 Arron' || raw === 'arron') {
    const cur = getStageStateNode(career?.currentStageId || '1-1');
    return cur.order >= 10;
  }
  return true;
}

/**
 * Compute @sora.35mm's Instagram profile state strictly from the Narrative State Graph.
 * Features @zoey.w in 1-1..2-1, @sora.35mm from 2-2..3-2, and permanent "User not found" after 3-2.
 */
export function getInstagramState(career) {
  const cur = getStageStateNode(career?.currentStageId || '1-1');
  const vanished = hasSoraVanished(career);
  if (vanished) {
    return {
      soraKnown: true,
      soraDeleted: true,
      handle: 'sora.35mm',
      displayName: 'Instagram 用户',
      bio: '',
      statusTitle: '用户不存在 · User not found',
      statusSub: '该页面不可用。链接可能已失效，或该账号已被永久注销。',
      dmStatus: '无法向该用户发送消息（Not Delivered）',
      posts: [],
    };
  }
  if (cur.order < 5) {
    return {
      soraKnown: false,
      soraDeleted: false,
      handle: 'zoey.w',
      displayName: 'Zoey Wang',
      avatar: 'assets/photos/ig_zoey_avatar.jpg',
      statsLine: '28 帖子 · 894 粉丝 · 312 关注',
      bio: 'USC Annenberg ’23 · Business & Finance Desk · NY / LA',
      statusTitle: '',
      statusSub: '',
      dmStatus: '',
      posts: [
        { id: 'zoey_tv', img: 'assets/photos/ig_zoey_tv_1.jpg', caption: 'MARKETDESK LIVE · NY 演播室连线：硅谷过桥信贷与招人冻结条款。', likes: '264', time: '14小时前' },
        { id: 'zoey_1', img: 'assets/photos/ig_zoey_courthouse_steps.jpg', caption: '07:40 AM Foley Square · 雨停前的第三杯冷美式。', likes: '142', time: '2天前' },
        { id: 'zoey_bar', img: 'assets/photos/ig_zoey_bar_1.jpg', caption: 'Orchard St 屋顶酒吧 · 并购特稿截稿夜，Chloe 说只喝一杯都是骗人的🥂', likes: '218', time: '3天前' },
        { id: 'zoey_hotel', img: 'assets/photos/ig_zoey_hotel_1.jpg', caption: '01:10 AM Chicago · 连蹲十四小时取证会后坐酒店地上啃冷披萨。', likes: '193', time: '1周前' },
        { id: 'zoey_3', img: 'assets/photos/ig_zoey_pier_camera.jpg', caption: 'Santa Monica 上次出差存货 · 想念三块五的青柠炸鱼卷饼。', likes: '186', time: '3周前' },
        { id: 'zoey_5', img: 'assets/photos/ig_zoey_usc_hoodie_2023.jpg', caption: '2023.05 · Doheny 图书馆台阶上的最后一杯红马克杯热美式。', likes: '314', time: '2023年5月' },
      ],
    };
  }
  return {
    soraKnown: true,
    soraDeleted: false,
    handle: 'sora.35mm',
    displayName: 'Sora · 35mm',
    bio: 'Contax T2 · 35mm film · Nevada windows bolted shut.',
    statusTitle: '',
    statusSub: '',
    dmStatus: '在线 · 刚刚活跃',
    posts: [
      { id: 'sora_1', img: 'assets/photos/sora_contax_mirror.jpg', caption: '03:14 AM · Windows bolted shut in Nevada. 钛银 T2 最后一格。', likes: '1,842', time: '1小时前' },
      { id: 'sora_2', img: 'assets/photos/sora_darkroom_ruby.jpg', caption: 'Darkroom safelight · 显影液比走廊九块钱美式好闻一点。', likes: '2,319', time: '1天前' },
      { id: 'sora_3', img: 'assets/photos/sora_vegas_neon_profile.jpg', caption: 'Strip rain · 聚光灯外头看牌，比坐在里面清楚。', likes: '1,605', time: '3天前' },
      { id: 'sora_4', img: 'assets/photos/sora_mulholland_dusk.jpg', caption: 'Mulholland Dr. · 起雾的时候，山下十万盏灯像假的。', likes: '1,974', time: '5天前' },
      { id: 'sora_5', img: 'assets/photos/vegas_19f_ice_machine_35mm.jpg', caption: '19F Ice Machine · 凌晨三点的走廊只剩落冰声。', likes: '918', time: '1周前' },
      { id: 'sora_6', img: 'assets/photos/cajon_pass_sunrise.jpg', caption: 'Mojave 05:20 · 还没睡的人算昨天还是今天？', likes: '1,109', time: '2周前' },
    ],
  };
}

/**
 * Programmatically verify the entire story corpus against the Narrative State Graph.
 */
export function validateNarrativeStateGraph({ stages = [], scripts = {}, sideThreads = [], backstoryThreads = [], screenlife = {} } = {}) {
  const errors = [];

  if (stages.length !== STORY_STATE_NODES.length) {
    errors.push(`Stage count mismatch: career has ${stages.length}, state graph has ${STORY_STATE_NODES.length}`);
  }
  let prevDate = '';
  for (let i = 0; i < STORY_STATE_NODES.length; i++) {
    const node = STORY_STATE_NODES[i];
    const st = stages[i];
    if (!st || st.id !== node.stageId) {
      errors.push(`Stage order[${i}] mismatch: expected ${node.stageId}, got ${st?.id}`);
      continue;
    }
    if (prevDate && node.dateISO <= prevDate) {
      errors.push(`Non-monotonic dateISO at ${node.stageId}: ${node.dateISO} <= ${prevDate}`);
    }
    prevDate = node.dateISO;
    if (!scripts[node.stageId]) {
      errors.push(`Missing STAGE_SCRIPTS["${node.stageId}"]`);
    }
    if (!['flat', '3d'].includes(st.tableStyle)) {
      errors.push(`Stage ${st.id} missing valid tableStyle ('flat' | '3d'), got ${st.tableStyle}`);
    }
  }

  const BANNED_CONTACTS = new Set(['房东林叔', '前组长陈哥', '林小北 North', 'North', '林小北']);
  const SORA_NAMES = new Set(['Sora', 'sora', 'Elena', 'elena']);
  for (const node of STORY_STATE_NODES) {
    const sc = scripts[node.stageId] || {};
    const st = stages.find(s => s.id === node.stageId);
    if (node.order < 5 && node.presentContacts.some(c => SORA_NAMES.has(c))) {
      errors.push(`${node.stageId}: Sora/Elena present before Stage 2-2 debut!`);
    }
    for (const ev of (sc.phoneEvents || [])) {
      const sender = String(ev.from || ev.contact || '').trim();
      if (BANNED_CONTACTS.has(sender)) {
        errors.push(`${node.stageId}: banned/obsolete contact "${sender}" in phoneEvents`);
      }
      if (node.order < 5 && SORA_NAMES.has(sender)) {
        errors.push(`${node.stageId}: "${sender}" sent phoneEvent before Stage 2-2 debut!`);
      }
      if ((node.order === 9 || node.order === 10) && SORA_NAMES.has(sender)) {
        errors.push(`${node.stageId}: vanished alias "${sender}" sent phoneEvent during 4-1/4-2 vanished gap!`);
      }
      if (node.presentContacts.includes(sender) && ev.trigger !== 'night_return') {
        errors.push(`${node.stageId}: spatial violation — "${sender}" is physically present but sent remote SMS (${ev.trigger})`);
      }
    }
    if (st) {
      const opps = [...(st.opponents || []), ...(st.reserveOpponents || []), ...(st.huOpponents || [])].map(x => String(x?.id || x?.name || x));
      if (node.order < 5 && opps.some(o => SORA_NAMES.has(o) || o === 'elenaTrap')) {
        errors.push(`${node.stageId}: Sora/elenaTrap appeared on roster before Stage 2-2!`);
      }
      if ((node.order === 9 || node.order === 10) && opps.some(o => SORA_NAMES.has(o) || o === 'elenaTrap')) {
        errors.push(`${node.stageId}: vanished Sora/elenaTrap appeared on roster during 4-1/4-2 vanished gap!`);
      }
      if (node.order >= 11 && opps.includes('elenaTrap')) {
        errors.push(`${node.stageId}: private-game alias elenaTrap appeared on open-circuit roster!`);
      }
    }
  }

  for (const th of [...backstoryThreads, ...sideThreads]) {
    const sender = String(th.from || '').trim();
    if (BANNED_CONTACTS.has(sender)) {
      errors.push(`world-feed(${th.id}): banned/obsolete contact "${sender}"`);
    }
    const uo = th.unlockOrder || 0;
    if (SORA_NAMES.has(sender) && (uo < 5 || uo === 9 || uo === 10)) {
      errors.push(`world-feed(${th.id}): "${sender}" unlocked at forbidden order ${uo} (<5 or 9..10)`);
    }
  }

  const TELEPATHY_PATTERNS = [
    /刚听小北提/,
    /小北刚给我打电话/,
    /Danny\s*偷偷告诉我你跟她/,
  ];
  const scanText = (label, obj) => {
    const walk = (v, pathStr) => {
      if (typeof v === 'string') {
        for (const re of TELEPATHY_PATTERNS) {
          if (re.test(v)) errors.push(`Omniscient telepathy leak at ${label}.${pathStr}: "${v.slice(0, 48)}"`);
        }
      } else if (Array.isArray(v)) {
        v.forEach((item, idx) => walk(item, `${pathStr}[${idx}]`));
      } else if (v && typeof v === 'object') {
        for (const [k, val] of Object.entries(v)) walk(val, pathStr ? `${pathStr}.${k}` : k);
      }
    };
    walk(obj, '');
  };
  scanText('STAGE_SCRIPTS', scripts);
  scanText('SIDE_THREADS', sideThreads);
  scanText('SCREENLIFE', screenlife);

  const seenSmsPhotos = new Map();
  const recordPhoto = (src, origin) => {
    if (!src || typeof src !== 'string') return;
    if (seenSmsPhotos.has(src)) {
      errors.push(`Duplicate SMS photo "${src}" delivered in both ${seenSmsPhotos.get(src)} and ${origin}`);
    } else {
      seenSmsPhotos.set(src, origin);
    }
  };
  for (const th of [...backstoryThreads, ...sideThreads]) {
    for (const m of (th.messages || [])) if (m.attachment?.type === 'photo') recordPhoto(m.attachment.src, `backstory:${th.id}`);
    for (const t of (th.turns || [])) if (t.attachment?.type === 'photo') recordPhoto(t.attachment.src, `side:${th.id}`);
  }
  for (const [sid, sc] of Object.entries(scripts)) {
    for (const ev of (sc.phoneEvents || [])) {
      if (ev.attachment?.type === 'photo') recordPhoto(ev.attachment.src, `phoneEvent:${sid}:${ev.id || ev.from}`);
      for (const t of (ev.turns || [])) if (t.attachment?.type === 'photo') recordPhoto(t.attachment.src, `phoneEvent:${sid}:${ev.id || ev.from}`);
    }
  }

  for (const st of stages) {
    const sc = scripts[st.id];
    if (!sc) continue;
    const blob = JSON.stringify(sc);
    if (st.id === '3-2' && /四条|金刚/.test(blob)) {
      errors.push(`3-2: cooler deck deals straight flush vs nut flush, but script mentions quads (四条)!`);
    }
  }

  return { ok: errors.length === 0, errors };
}
