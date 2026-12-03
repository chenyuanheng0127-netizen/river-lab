// River Lab Career Mode: 5 Razor-Sharp Acts, 16 Real-World Stages (1-1 .. 5-4) — The Justinian Grand Slam.
// Protagonist: Justin (Online ID: Justinian — Emperor Justinian).
//   Act 1: Google Mountain View Layoff -> Alhambra $150 Club -> Commerce $400 Deepstack -> GGPoker $525 PKO ("Justinian" born)
//   Act 2: 4-Month Online Legend -> WSOP #18 $1,500 -> WSOP #41 $3,000 6-Max (Unmasked!) -> Vegas Strip $50/$100 Livestream
//   Act 3: Mulholland Half-Hill Probe -> Beverly Underground 3-Way Collusion Trap ($140 left & "@sora.35mm User not found")
//   Act 4: $500 -> $520K Public Red-Line Grind -> The Justinian $1M HU Challenge -> WPT/APT Taipei (#1) -> EPT Barcelona (#2 & Sora) -> Macau Typhoon $25K HR
//   Act 5: Triton Jeju $50K Opener (Daylight Reckoning vs Marcus & Victor) -> Triton $100K Main (#3 Trident) -> WSOP Main Event Day 7 Bubble -> WSOP $10K Final Table (#4 Gold Bracelet & 4 Endings)

import { createTournament } from './tournament.mjs';
import { scoreCards, rankOf, suitOf } from './cards.mjs';
import { drawInfo } from './probability.mjs';
import { getStageScript } from './story/index.mjs';
import { isContactReachable } from './story/state-graph.mjs';
import { snapshotAxisState, collectCoreAxisDeltas, emitAxisDelta } from './axis-events.mjs';

const clone = v => JSON.parse(JSON.stringify(v));

export function roundCents(n) {
  return Math.round((Number(n) || 0) * 100) / 100;
}

export function formatUsd(n, { decimals } = {}) {
  const v = roundCents(n);
  const abs = Math.abs(v);
  const digits = typeof decimals === 'number'
    ? decimals
    : (Number.isInteger(abs) ? 0 : 2);
  const body = abs.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
  return v < 0 ? `-$${body}` : `$${body}`;
}

export function ensureFinancialState(career) {
  if (!career || typeof career !== 'object') return career;
  if (typeof career.bankroll !== 'number' || !Number.isFinite(career.bankroll)) career.bankroll = 3200;
  else career.bankroll = roundCents(career.bankroll);
  if (typeof career.frozenReserve !== 'number' || !Number.isFinite(career.frozenReserve)) career.frozenReserve = 0;
  else career.frozenReserve = roundCents(career.frozenReserve);
  if (typeof career.cardDebt !== 'number' || !Number.isFinite(career.cardDebt)) career.cardDebt = 0;
  else career.cardDebt = roundCents(career.cardDebt);
  if (typeof career.cardApr !== 'number' || !Number.isFinite(career.cardApr)) career.cardApr = 0;
  if (typeof career.originLoanDebt !== 'number' || !Number.isFinite(career.originLoanDebt)) career.originLoanDebt = 0;
  else career.originLoanDebt = roundCents(career.originLoanDebt);
  if (typeof career.dannyDebt !== 'number' || !Number.isFinite(career.dannyDebt)) career.dannyDebt = 0;
  else career.dannyDebt = roundCents(career.dannyDebt);
  if (!Array.isArray(career.ledgerEntries)) career.ledgerEntries = [];
  if (typeof career.ledgerBaseline !== 'number' || !Number.isFinite(career.ledgerBaseline) || career.ledgerEntries.length === 0) {
    career.ledgerBaseline = roundCents(career.bankroll ?? 3200);
  } else {
    career.ledgerBaseline = roundCents(career.ledgerBaseline);
  }
  if (!Array.isArray(career.paidBills)) career.paidBills = [];
  if (!career.answeredThreads || typeof career.answeredThreads !== 'object') career.answeredThreads = {};
  if (!career.axes || typeof career.axes !== 'object') career.axes = {};
  return career;
}

export function recordLedgerEntry(career, entry = {}) {
  if (!career || typeof career !== 'object') return { ok: false, bankroll: 0 };
  ensureFinancialState(career);
  const id = entry.id ? String(entry.id) : '';
  if (id && career.ledgerEntries.some(e => e && e.id === id)) {
    return { ok: false, duplicate: true, bankroll: career.bankroll };
  }
  const requestedAmount = roundCents(entry.amount || 0);
  const prevBankroll = roundCents(career.bankroll || 0);
  const nextBankroll = Math.max(0, roundCents(prevBankroll + requestedAmount));
  const appliedAmount = roundCents(nextBankroll - prevBankroll);
  career.bankroll = nextBankroll;
  career.ledgerEntries.push({
    ...(id ? { id } : {}),
    ts: entry.ts ? String(entry.ts) : '',
    stageId: entry.stageId || career.currentStageId || '1-1',
    label: String(entry.label || ''),
    amount: appliedAmount,
    category: String(entry.category || 'general'),
    balanceAfter: nextBankroll,
  });
  return { ok: true, bankroll: nextBankroll };
}

export function reconcileBankrollTo(career, target, meta = {}) {
  if (!career || typeof career !== 'object') return { ok: false, bankroll: 0 };
  ensureFinancialState(career);
  const id = meta.id ? String(meta.id) : '';
  if (id && career.ledgerEntries.some(e => e && e.id === id)) {
    return { ok: false, duplicate: true, bankroll: career.bankroll };
  }
  const targetVal = Math.max(0, roundCents(target));
  const delta = roundCents(targetVal - roundCents(career.bankroll || 0));
  if (delta === 0) return { ok: true, delta: 0, bankroll: career.bankroll };
  return recordLedgerEntry(career, { ...meta, amount: delta });
}

export const CH12_RENT_BILL = {
  id: 'la-rent-1-2',
  title: '阿罕布拉次卧半边房租（四月）',
  amount: 1450,
  due: '4月1日自动扣款',
};
const NARRATION = new Set(['停车场夜雨', '晚餐休息 · 露台', '酒店顶层露台', '终局时刻', '提醒', '赛场广播', '主赛场广播']);
const LIFE_ONLY_CONTACTS = new Set(['老妈', '妈', '老陈头', '老爸', 'Mirage 戒网瘾五排群', '开黑小分队', '阿杰']);
const SANITIZE_AXES = ['dannyBond', 'elenaTension', 'soraWarmth', 'coldness', 'ego', 'rep', 'zoey', 'danny', 'family'];

function cleanChoiceText(raw = '') {
  return String(raw || '')
    .replace(/^\s*(?:回复|回)\s*[：:]\s*/, '')
    .replace(/^\s*回[“"「『](.+)[”"」』]\s*$/, '$1')
    .replace(/^\s*[“"](.+)[”"]\s*$/, '$1')
    .trim();
}

function sanitizeEffects(effects) {
  if (!effects || typeof effects !== 'object') return {};
  const out = {};
  for (const k of SANITIZE_AXES) {
    if (typeof effects[k] === 'number' && Number.isFinite(effects[k])) {
      out[k] = Math.max(-3, Math.min(3, Math.trunc(effects[k])));
    }
  }
  if (effects.elenaSpark) out.elenaSpark = true;
  if (effects.elenaRouteUnlocked) out.elenaRouteUnlocked = true;
  if (effects.homecomingPact) out.homecomingPact = true;
  return out;
}

function normalizeChoices(rawChoices) {
  if (!Array.isArray(rawChoices) || !rawChoices.length) return null;
  return rawChoices.slice(0, 4).map(ch => {
    const replyBeats = Array.isArray(ch.replyBeats) && ch.replyBeats.length
      ? ch.replyBeats.slice()
      : (ch.reply ? [String(ch.reply)] : []);
    const label = cleanChoiceText(ch.label || ch.sendText || '');
    return {
      label,
      ...(ch.sendText ? { sendText: cleanChoiceText(ch.sendText) } : {}),
      ...(ch.nextId ? { nextId: String(ch.nextId) } : {}),
      ...(ch.triggerSideId ? { triggerSideId: ch.triggerSideId } : {}),
      ...(ch.replyAttach ? { replyAttach: clone(ch.replyAttach) } : {}),
      ...(ch.endChat ? { endChat: true } : {}),
      replyBeats,
      reply: replyBeats.join(' '),
      effects: sanitizeEffects(ch.effects),
    };
  });
}

function normalizeTurns(m) {
  if (Array.isArray(m.turns) && m.turns.length) {
    return m.turns.map((t, i) => ({
      ...(t.id ? { id: String(t.id) } : {}),
      ...(t.clockTime ? { clockTime: t.clockTime } : (i === 0 && m.clockTime ? { clockTime: m.clockTime } : {})),
      beats: Array.isArray(t.beats) && t.beats.length ? t.beats.slice() : (t.text ? [String(t.text)] : []),
      attachment: t.attachment ? clone(t.attachment) : (i === 0 && m.attachment ? clone(m.attachment) : null),
      choices: normalizeChoices(t.choices),
    }));
  }
  const beats = Array.isArray(m.beats) && m.beats.length ? m.beats.slice() : (m.text ? [String(m.text)] : []);
  return [{
    ...(m.id ? { id: String(m.id) } : {}),
    ...(m.clockTime ? { clockTime: m.clockTime } : {}),
    beats,
    attachment: m.attachment ? clone(m.attachment) : null,
    choices: normalizeChoices(m.choices),
  }];
}

const CONTACT_ALIASES = {
  '妈': '老妈',
  '老妈': '老妈',
  mom: '老妈',
  '老爸': '老陈头',
  '老陈头': '老陈头',
  dad: '老陈头',
  '老Ray': '老 Ray',
  '老 Ray': '老 Ray',
  oldRay: '老 Ray',
  OldRay: '老 Ray',
  '老臧': '老臧',
  '老臧 Arron': '老臧',
  Arron: '老臧',
  arron: '老臧',
  danny: 'Danny',
  DannyCoach: 'Danny',
  north: 'Danny',
  North: 'Danny',
  '林小北': 'Danny',
  '林小北 North': 'Danny',
  sora: 'Sora',
  elena: 'Sora',
  elenaTrap: 'Elena',
  marcus: 'Marcus',
  marcusTrap: 'Marcus',
  victorTrap: 'Victor',
  UncleZhou: '周叔',
  UncleChen: '烧腊陈叔',
  AuntieLin: '月嫂林姐',
  AhQiang: '贴膜阿强',
  OldZhao: '物流老赵',
  CommerceFloor: 'Commerce 场务',
  KenSGV: '阿Ken',
  '阿 Ken': '阿Ken',
  Jay: '阿杰',
  'Mark Miller': 'Mark Lin',
  Mark: 'Mark Lin',
  RyanHCL: 'Ryan',
  '制片人 Ryan': 'Ryan',
  llin: 'Tony Lin',
  TonyLin: 'Tony Lin',
  LLin_00: 'Tony Lin',
  'Leo Lin': 'Tony Lin',
  ghostK: 'Kasper',
  ghost_k: 'Kasper',
  llinus: 'Linus Loeliger',
  LLinusLLove: 'Linus Loeliger',
  galfond: 'Phil Galfond',
  OMGClayAiken: 'Phil Galfond',
  jungleman: 'Jungleman',
  'Dan Cates': 'Jungleman',
  mateos: 'Adrian Mateos',
  chidwick: 'Stephen Chidwick',
  fedor: 'Fedor Holz',
  koon: 'Jason Koon',
  ivey: 'Phil Ivey',
  negreanu: 'Daniel Negreanu',
  victor: 'Victor',
  yeGe: '烨哥',
  tsWang: 'TS Wang',
  alton: 'Elton Tsang',
  'Alton Tsang': 'Elton Tsang',
  bossTan: '谭轩',
  '谭老板': '谭轩',
  boundless: 'Boundless',
  domTwan: 'Tom Dwan',
  'Dom Twan': 'Tom Dwan',
};

export function normalizeContactName(name = '') {
  const s = String(name || '').trim();
  return CONTACT_ALIASES[s] || s;
}

export const CITIES = {
  la:      { id: 'la',      name: '洛杉矶 · 圣盖博谷', theme: 'la',      dateTag: '被裁宽限期 · 第 32 天', venue: 'Alhambra / Commerce Casino', distance: '沿 Valley Blvd 12 分钟', felt: ['#184a36', '#103526', '#091f16'], lamp: 'rgba(255,220,165,.14)', cgTitle: '阿罕布拉 · 山谷大道夜风', cgSub: '楼下卷帘门半拉着，塑料筹码与粤语笑声飘进夜风里。' },
  online:  { id: 'online',  name: '阿罕布拉 · 双屏暗室', theme: 'online',  dateTag: '星期日 · 02:35', venue: 'GGPoker 国际客户端', distance: '次卧双显示器终端', felt: ['#143448', '#0d2231', '#07141e'], lamp: 'rgba(130,195,255,.15)', cgTitle: '暗室 · Justinian 诞生', cgSub: 'Justin 重名已被占用，顺手补上三个字母：Justinian。' },
  vegas:   { id: 'vegas',   name: '拉斯维加斯 · 大道赛区', theme: 'vegas',   dateTag: '夏赛黄金月 · WSOP', venue: 'Horseshoe Las Vegas / Strip Studio', distance: '沿 Las Vegas Strip 步行连廊', felt: ['#2b4628', '#1c311a', '#0f1c0e'], lamp: 'rgba(255,205,130,.18)', cgTitle: '19楼走廊 · 凌晨三点十四分', cgSub: '走廊尽头制冰机嗡嗡落冰，钛银色 Contax T2 快门轻响了一声。' },
  beverly: { id: 'beverly', name: '比佛利山庄 · 穆赫兰道', theme: 'beverly', dateTag: '星期六 · 23:20', venue: 'Mulholland Dr · Oak Haven 私宅', distance: '铁门密码 0819', felt: ['#591a24', '#3b1017', '#20080c'], lamp: 'rgba(255,175,155,.16)', cgTitle: '穆赫兰道 · 浓雾玻璃房', cgSub: '黄铜机械臂发着真随机的 52 张牌，杀人的从来不是牌盒。' },
  motel:   { id: 'motel',   name: '阿罕布拉 · 实盘擂台室', theme: 'motel',   dateTag: '$500 滚向百万 · 第 84 天', venue: 'The Justinian Challenge 四桌擂台', distance: 'Chase $140 + 救命钱 $360 起步', felt: ['#1c3038', '#122026', '#091216'], lamp: 'rgba(240,210,145,.14)', cgTitle: '斜刺苍穹的红线', cgSub: '从 NL25 二十五刀买入熬过 142,800 手，向全球单挑群神挂出百万战书。' },
  taipei:  { id: 'taipei',  name: '台北 · 信义会展赛场', theme: 'taipei',  dateTag: '十一月 · WPT/APT 台北主赛', venue: '台北国际会议中心主赛厅', distance: '距夜市骑楼步行 8 分钟', felt: ['#1b4844', '#11322f', '#091d1b'], lamp: 'rgba(245,215,155,.16)', cgTitle: '台北冬雨 · 第一座金杯', cgSub: '一碗滚烫红烧牛肉面驱散私局阴影，阳光裁判桌上寸土不让。' },
  europe:  { id: 'europe',  name: '巴塞罗那 · 奥林匹克港', theme: 'europe',  dateTag: '三月 · EPT 欧洲主赛', venue: 'Casino Barcelona · 海滨电视桌', distance: '海港游艇步道旁', felt: ['#193954', '#10263a', '#081521'], lamp: 'rgba(190,220,255,.16)', cgTitle: '地中海阳光 · 宿敌重逢', cgSub: '摘掉私局伪装的 Sora 挂着选手证迎面走来，身后是欧洲最硬的牌桌。' },
  macau:   { id: 'macau',   name: '澳门 · 路氹金光大道', theme: 'macau',   dateTag: '五月 · 八号风球豪客周', venue: '路氹超高额锦标赛厅', distance: 'VIP 西翼直达', felt: ['#153e38', '#0d2a26', '#061614'], lamp: 'rgba(255,218,145,.22)', cgTitle: '五月台风夜 · 两页白纸', cgSub: '南海暴雨横抽玻璃幕墙，老班章茶香里签下干干净净的君子换股单。' },
  jeju:    { id: 'jeju',    name: '韩国 · 济州岛西归浦', theme: 'jeju',    dateTag: '六月 · Triton 超高额传奇周', venue: 'Triton Poker Series · Jeju', distance: 'RFID 全球直播主舞台', felt: ['#222c4a', '#151c30', '#0a0e1a'], lamp: 'rgba(255,205,140,.18)', cgTitle: '玄武岩海风 · 三叉戟之巅', cgSub: '在最敞亮的 RFID 聚光灯下清空旧敌，向三叉戟与最终金手链进发。' },
};

export const ACTS = [
  { id: 1, title: '第一幕 · 硅谷裁员与查士丁尼诞生', city: 'la', summary: 'Google 山景城被裁南下阿罕布拉，从华人折叠桌打进 GGPoker 周日赏金赛，挂出神秘 ID Justinian。' },
  { id: 2, title: '第二幕 · 维加斯掉马与直播成名夜', city: 'vegas', summary: 'WSOP 连进深圈却两失手链；六人桌抓鸡切片引爆全网扒出 Justinian 真身，拆股五万杀上 Strip 直播桌。' },
  { id: 3, title: '第三幕 · 穆赫兰道三人伙牌局', city: 'beverly', summary: '自以为看穿双人挤压全仓上山，却撞上 Sora 坐庄的三人死张污染绝杀；雨夜归零，@sora.35mm 用户不存在。' },
  { id: 4, title: '第四幕 · 百万擂台与欧亚双冠', city: 'taipei', summary: '靠 $500 种子金实盘滚上五十万，设百万单挑擂台连斩三神；转战台北与巴塞罗那连夺亚洲、欧洲双冠并重逢 Sora。' },
  { id: 5, title: '第五幕 · 三叉戟与世界冠军金手链', city: 'jeju', summary: '济州岛直播桌堂堂正正清光 Marcus 与 Victor，捧起 Triton 三叉戟；重返维加斯决战传奇群星，集齐扑克四大满贯。' },
];

export const STAGES = [
  // ============================ ACT 1: LAYOFF & BIRTH OF JUSTINIAN ============================
  {
    id: '1-1', act: 1, order: 1, city: 'la', sceneId: 'sgv_alley_rain', tableTheme: 'sgv_daily', tableStyle: 'flat',
    dealerType: 'human', format: 'sng', tier: 'rookie', difficultyTier: 1,
    title: '阿罕布拉 · 一楼卷帘门车库局', subtitle: '周叔车库铁夹绿毡桌 · 街坊熟人局',
    buyIn: 150, fieldSize: 6, maxSeats: 6, startStack: 3000, baseBB: 40, handsPerLevel: 8, paidPlaces: 3,
    passGoal: { type: 'hands_or_profit', hands: 6, minHands: 6, minStackPct: 1.2, minStackRatio: 1.2, minPotsWon: 1, minTutorialHands: 3, topN: 3, label: '完成教学后打满6手且筹码≥120%或赢下1个底池' },
    guideFocus: '完成 Danny 3手教学，打满6手且筹码≥120%（$3,600）或赢下1个底池',
    skillFocus: '娱乐桌剥削基本功：面对粘池不弃顶对的街坊大叔，少拿空气偷鸡，摸到好牌重注打满价值。',
    coach: 'danny',
    presentInScene: ['danny'],
    opponents: ['UncleChen', 'AuntieLin', 'AhQiang', 'OldZhao', 'Mason'],
    scriptedHands: [
      {
        handNumber: 1,
        tier: 'beginner',
        topic: 'top_pair_value',
        lessonTitle: '第 1 课 · 位置优势与顶对打价值',
        conceptTag: '庄位 BTN · 顶对顶踢脚',
        buttonSeat: 0,
        heroPosition: 'BTN',
        heroHole: ['As', 'Kd'],
        board: ['Kc', '8h', '3d', 'Ts', '4c'],
        opponentHoles: { 1: ['Kh', '9d'], 2: ['Qc', '7c'] },
        scriptedFoldSeats: [3, 4, 5, 2],
        scriptedCallSeats: [1],
        scriptedCheckSeats: [1],
        microQuiz: {
          id: 'q-1-1-h1',
          prompt: '为什么庄位（BTN）是德州扑克最值钱的座位？',
          options: [
            { id: 'last', label: '翻牌后永远最后一个行动，信息最多', correct: true, reply: '答对！先看清全桌人的动作再出手，控池、价值、偷鸡全都占尽先机。' },
            { id: 'cards', label: '庄位发到大牌的概率更高', correct: false, reply: '发牌概率每个座位都完全一样——庄位强就强在“最后说话”的信息优势！' },
          ],
        },
        postHandReveal: '陈叔摊出 K♥ 9♦！同样是一对 K，你靠 A 踢脚死死压住他，这就是“好牌别慢打、连收两条街价值”的威力。',
        coachBeats: [
          '先认座位：带 D 标志的庄位（BTN）翻牌后最后行动，是全桌最赚的位置。前面全弃牌，你手握 Top 3% 顶级起手 A♠ K♦。',
          'A♠ K♦ 在庄位千万别平跟！点推荐的 2.5BB 主动加注，把弱牌赶跑、让更差的 K 带着底池进来付钱。',
          '翻牌 K♣ 8♥ 3♦ 击中「顶对顶踢脚」（一对 K 带最大踢脚 A）！面对爱跟注的陈叔别慢打，打半池（½）直接收价值。',
          '转牌 T♠ 安全落地！你依然稳压更差的 K 和中对，继续打第二枪半池价值，不给对手免费看河牌的机会。',
          '河牌 4♣ 无顺无花，陈叔一路过牌跟注多半是弱 K——再补一记薄价值下注（½ 池），摊牌收米！',
        ],
      },
      {
        handNumber: 2,
        tier: 'beginner',
        topic: 'flush_beats_straight',
        lessonTitle: '第 2 课 · 听牌数 Outs 与同花大过顺子',
        conceptTag: '9 张红桃 · 4-2 法则 · 同花＞顺子',
        buttonSeat: 2,
        heroPosition: 'HJ',
        heroHole: ['Qh', '9h'],
        board: ['Jh', '7h', '5s', '4h', '3d'],
        opponentHoles: { 1: ['8c', '6c'] },
        scriptedFoldSeats: [5, 2, 3, 4],
        scriptedCallSeats: [1],
        scriptedBetPlan: { seat: 1, streets: { flop: 0.35 } },
        microQuiz: {
          id: 'q-1-1-h2',
          prompt: '你手握两张红桃，翻牌再掉两张红桃，牌堆里还剩几张红桃能让你做成同花？',
          options: [
            { id: 'nine', label: '9 张（13 − 4），翻牌看两张约 36%', correct: true, reply: '神算！记住 4-2 法则：翻牌把 Outs × 4（9×4≈36%），转牌 × 2（9×2≈18%）！' },
            { id: 'eleven', label: '11 张，差不多一半概率成花', correct: false, reply: '一副牌每种花色只有 13 张，扣除你手里 2 张和桌上 2 张，只剩 9 张红桃！' },
          ],
        },
        postHandReveal: '看清了吗！陈叔拿着 8♣ 6♣ 凑出了 4-5-6-7-8 顺子，但你的红桃同花（#5）稳压顺子（#6）一头，把他的筹码全收了！',
        coachBeats: [
          'Q♥ 9♥ 是两张同花隔张，有做成同花和顺子的双潜力。前面没人加注，便宜跟进看翻牌就行，别为它急着全下。',
          '翻牌 J♥ 7♥ 5♠ 掉出两张红桃！你凑齐 4 张红桃（9 张红桃 Outs，按 4 倍法则到河牌约 36% 成花）。对手下注很便宜，稳稳跟注买花！',
          'boom！转牌 4♥ 直接成同花！顺子（#6）也同时出来了——记住牌型铁律：同花（#5）＞ 顺子（#6），直接打半池以上重价值！',
          '河牌 3♦ 落地，牌面四连张让对手更相信自己的顺子——继续下注收满他的价值，摊牌给他上一课！',
        ],
      },
      {
        handNumber: 3,
        tier: 'beginner',
        topic: 'trash_fold',
        lessonTitle: '第 3 课 · 弃牌纪律与沉没成本',
        conceptTag: '7-2o 垫底牌 · 80% 弃牌率',
        buttonSeat: 4,
        heroPosition: 'BB',
        heroHole: ['7c', '2d'],
        board: ['As', 'Ks', 'Qd', '9c', '4s'],
        opponentHoles: { 1: ['Ah', 'Kc'] },
        forceOpenRaiseSeat: 1,
        scriptedFoldSeats: [2, 3, 4, 5],
        microQuiz: {
          id: 'q-1-1-h3',
          prompt: '在正规六人桌里，职业牌手翻牌前大约会直接弃掉多少起手牌？',
          options: [
            { id: 'eighty', label: '大约 75%～80%（只打好牌和好位置）', correct: true, reply: '完全正确！德州扑克赢钱的第一秘诀不是抓神牌，而是把烂牌全扔在翻牌前。' },
            { id: 'thirty', label: '只弃 30%，每把都该看看翻牌碰运气', correct: false, reply: '每把都看翻牌正是鱼玩家输光筹码的头号原因——高手四把里有三把直接弃！' },
          ],
        },
        postHandReveal: 'X 光揭秘：陈叔枪口位加注拿的是 A♥ K♣！大盲那 40 块是已经花出去的沉没成本，果断弃掉 7♣ 2♦ 直接替你省下了后续大坑！',
        coachBeats: [
          '7♣ 2♦ 是德州扑克公认的“史上最烂起手牌”：不同花、点数断层做不出两张顺子、中顶对也只有一对 7。',
          '前位直接加注到 3 倍大盲！别心疼你大盲已经放进去的 40 筹码（那是沉没成本），跟注只会拿好钱去追烂牌。',
          '果断点击「弃牌」！省下来的每一个筹码，都比赢回来的更值钱。',
        ],
      },
    ],
    bill: { id: 'la-rent-1', title: '阿罕布拉次卧房租分摊', amount: 1450, due: '本月底' },
    introMessages: [],
    outroMessages: [],
  },
  {
    id: '1-2', act: 1, order: 2, city: 'la', sceneId: 'sgv_rainy_cardroom', tableTheme: 'sgv_night_mtt_gold', tableStyle: '3d',
    dealerType: 'human', format: 'mtt', tier: 'rec', difficultyTier: 2,
    title: '阿罕布拉 · 一楼车库深码复仇局', subtitle: '见底与重买 · 方格本剥削清台烧腊陈叔',
    buyIn: 400, fieldSize: 18, startStack: 8000, baseBB: 80, handsPerLevel: 10, paidPlaces: 5,
    passGoal: { type: 'topN', n: 4, label: '按黑色方格本砍掉空气诈唬、打满实牌价值，打穿深码车库局稳进前 4 名' },
    guideFocus: '砍掉对粘池街坊的空气诈唬，顶对以上打满三条街重价值稳进前 4 名',
    skillFocus: '针对铁杆跟注站（烧腊陈叔）的极化剥削：删掉一切纯空气偷鸡，一旦击中强顶对以上果断放大尺度连打三条街价值。',
    scriptedHands: [
      {
        handNumber: 1,
        tier: 'advanced',
        topic: 'open_range_btn',
        lessonTitle: '进阶课 1 · 13×13 位置范围与干燥面 C-Bet',
        conceptTag: 'RFI 范围矩阵 · ⅓ 池 C-Bet · SPR',
        buttonSeat: 0,
        heroPosition: 'BTN',
        heroHole: ['Ks', 'Ts'],
        board: ['Kd', '8c', '4s', '2h', '7d'],
        opponentHoles: { 1: ['Qc', 'Jc'], 2: ['Kh', '9h'] },
        scriptedFoldSeats: [3, 4, 5, 6, 7, 1],
        scriptedCallSeats: [2],
        scriptedCheckSeats: [2],
        microQuiz: {
          id: 'q-1-2-h1',
          prompt: '把这手 K♠ T♠ 从庄位（BTN 46% 宽范围）搬到枪口位（UTG 11% 紧范围），决策会怎么变？',
          options: [
            { id: 'tighten', label: '从必加注变成边缘/弃牌（身后 7 人随时反加）', correct: true, reply: '精准！高手不是看“这两张牌好不好”，而是看“它落不落在当前座位的开池矩阵里”。' },
            { id: 'same', label: '一样加注 2.5BB，K-T 同花在哪都强', correct: false, reply: '在 8 人桌 UTG，身后还有 7 个人没行动，KTs 极易撞上 AK/KQ/AA 被支配，必须收紧！' },
          ],
        },
        postHandReveal: '林姐大盲摊出 K♥ 9♥！干燥 K 高面你先用 ⅓ 池 C-Bet 保住全范围优势，转河牌再针对粘池对手放大尺度收满两条街重价值！',
        coachBeats: [
          '方格本第 1 页 · RFI 位置矩阵：你在庄位只需穿过 2 个盲注，开池范围宽达 46%，K♠ T♠ 稳在绿色加注区；点矩阵里的 UTG 切换对比看看！',
          '前面 5 人全弃牌，庄位加注到 2.5BB 拿走翻前主动权（Initiative），同时把翻后 SPR 压进更好控池的区间。',
          '翻牌 K♦ 8♣ 4♠ 是教科书级「干燥彩虹静态面」：你拥有明显范围优势（大量 AK/KQ/KK），用小尺度 ⅓ 池持续下注（C-Bet）即可高频收效！',
          '转牌 2♥ 是绝对空白张（Brick），对手过牌说明多半是弱 K 或中对。剥削跟注站的核心：在转牌放大到 ⅔ 池打重价值！',
          '河牌 7♦ 无顺无花，对手范围已封顶（Capped），再打半池薄价值，榨干更差一对 K 的最后一滴水！',
        ],
      },
      {
        handNumber: 2,
        tier: 'advanced',
        topic: 'defend_bb_range',
        lessonTitle: '进阶课 2 · 大盲底池赔率与过牌跟注控池',
        conceptTag: 'Pot Odds 精算 · OOP 控池 · 转牌重算 Outs',
        buttonSeat: 6,
        heroPosition: 'BB',
        heroHole: ['9h', '7h'],
        board: ['9c', '5h', '2s', 'Jh', '3c'],
        opponentHoles: { 6: ['Ah', 'Qd'] },
        forceOpenRaiseSeat: 6,
        scriptedFoldSeats: [1, 2, 3, 4, 5, 7],
        scriptedBetPlan: { seat: 6, streets: { flop: 0.4, turn: 0.5 } },
        microQuiz: {
          id: 'q-1-2-h2',
          prompt: 'BTN 加注到 3BB，你坐大盲已投 1BB，再补 2BB 争夺约 6.5BB 底池，最低需要多少胜率才不亏？',
          options: [
            { id: '31', label: '约 31%（2 ÷ 6.5），同花连张胜率够高直接跟注', correct: true, reply: '秒杀！大盲享受“已付 1BB 折扣 + 结束行动权”，面对 BTN 宽开池必须用 97s 这类同花连张积极防守。' },
            { id: '50', label: '必须超过 50% 胜率才能跟注', correct: false, reply: '底池里已经有对手和盲注的钱了！只需 补跟额 ÷ (底池 + 补跟额) ≈ 31%，远不需要 50%！' },
          ],
        },
        postHandReveal: '对手摊出 A♥ Q♦ 纯空气两枪！翻牌拒绝“驴打”用过牌跟注留住他的诈唬，转牌靠 14 张补强 Outs 稳接第二枪，河牌轻松抓鸡赢锅！',
        coachBeats: [
          '方格本第 2 页 · 大盲底池赔率：你坐在大盲（BB）已强制投入 1BB，按钮位（BTN）用 46% 宽范围加注到 3BB。',
          '算账：需补 2BB 赢 6.5BB，门槛仅 30.8%；9♥ 7♥ 对抗按钮宽范围实现胜率超 40%，而且跟注直接关闭翻前行动——果断跟注防守！',
          '翻牌 9♣ 5♥ 2♠ 击中顶对 9（弱踢脚 + 后门红桃同花），但你是无位置（OOP）防守方：绝不主动“驴打”（Donk Bet）！先过牌给进攻方，等他 C-Bet 再跟注控池（Check-Call）。',
          '转牌掉超张 J♥，你降成中对，但同时多出 9 张红桃同花听牌 + 5 张两对/三条 = 14 张潜力 Outs（2 倍法则 ≈ 28%）！看清对手半池价格（门槛 25%），数学支持继续过牌跟注！',
          '河牌 3♣ 错过所有顺花听牌，对手范围里混着大量没中牌的 AK/AQ/KQ 诈唬。过牌抓鸡或跟注合理尺度，绝不轻易把好牌弃掉！',
        ],
      },
      {
        handNumber: 3,
        tier: 'advanced',
        topic: 'dominated_fold',
        lessonTitle: '进阶课 3 · 反向隐含赔率与被支配陷阱',
        conceptTag: 'Domination 支配 · 反向隐含赔率',
        buttonSeat: 1,
        heroPosition: 'CO',
        heroHole: ['Ad', 'Jd'],
        board: ['Ac', 'Qh', '8s', '7c', '2d'],
        opponentHoles: { 4: ['Ah', 'Kc'] },
        forceOpenRaiseSeat: 4,
        scriptedFoldSeats: [5, 6, 7, 1, 2, 3],
        scriptedBetPlan: { seat: 4, streets: { flop: 0.55, turn: 0.65 } },
        microQuiz: {
          id: 'q-1-2-h3',
          prompt: '在深筹码桌面对紧凶枪口位（UTG）开池，手里 A♦ J♦ 最大的风险叫什么？',
          options: [
            { id: 'rio', label: '反向隐含赔率：翻牌中了 A 却撞上 AK/AQ 输掉大锅', correct: true, reply: '职业级理解！被支配的牌最致命的地方在于“赢时只赢小池，输时必输大池”。' },
            { id: 'nof', label: '成不了同花，概率太低', correct: false, reply: 'A♦ J♦ 其实是同花牌，真正要命的是踢脚 J 被 UTG 11% 紧范围里的 AK/AQ/AA/JJ 全面压制！' },
          ],
        },
        postHandReveal: 'X 光揭秘：枪口位拿着 A♥ K♣！翻牌正好掉出 A♣ Q♥ 8♠——这要是跟进去，击中顶对 A 反而会被对手三条街扒干筹码！顶级牌手的护城河就是躲开支配陷阱。',
        coachBeats: [
          '方格本第 3 页 · 被支配警告：枪口位（UTG）在 8 人桌率先加注 3BB，范围紧缩到前 11%（AA–77、AK、AQ、ATs+、KQs）。',
          '看下方 X 光矩阵：A♦ J♦ 虽然看着漂亮，却被 UTG 范围里的 AK、AQ、AA、JJ 死死支配（反向隐含赔率极高：你中 A 反而容易输大锅！）。',
          '你在劫位（CO），身后还有按钮位与大小盲随时可能 3-Bet 挤压。对抗紧凶前位，果断弃牌躲坑！',
          '（若你执意跟注体验：翻牌 A♣ Q♥ 8♠ 看似中了顶对，实则正中 UTG 的 AK/AQ 支配陷阱——面对重注切忌死扛到底！）',
        ],
      },
    ],
    opponents: ['UncleChen', 'AuntieLin', 'AhQiang', 'OldZhao', 'Blake', 'Noah', 'Ethan'],
    reserveOpponents: ['Wesley', 'Miles'],
    bill: CH12_RENT_BILL,
    introMessages: [],
    outroMessages: [],
  },
  {
    id: '1-3', act: 1, order: 3, city: 'online', sceneId: 'sgv_dual_monitor_desk', tableTheme: 'online_dark_desk', tableStyle: 'flat',
    dealerType: 'none', format: 'pko', tier: 'reg', difficultyTier: 3,
    title: 'GGPoker $525 周日赏金猎人赛', subtitle: 'ID「Justinian」首秀 · 同桌硬撼 Linus 与 Tony Lin',
    buyIn: 525, fieldSize: 48, startStack: 12000, baseBB: 100, handsPerLevel: 9, paidPlaces: 7,
    passGoal: { type: 'pko', n: 3, knockouts: 1, label: '至少淘汰 1 人拿人头赏金，且打进前 3 名' },
    guideFocus: '覆盖短码时折算赏金果断接推，淘汰 ≥1 人并进前 3',
    skillFocus: 'PKO 赏金折算与防守范围顶端：覆盖短码时赏金等于额外底池权益；河牌手握关键阻断牌处在防守范围上沿时绝不退缩。',
    presentInScene: ['danny'],
    opponents: ['llinus', 'llin', 'ghostK', 'Dominic', 'Wesley', 'Julian', 'Carter'],
    reserveOpponents: ['Adrian', 'Oliver'],
    introMessages: [],
    outroMessages: [],
  },

  // ============================ ACT 2: VEGAS UNMASKING & STRIP LIVESTREAM ============================
  {
    id: '2-1', act: 2, order: 4, city: 'vegas', sceneId: 'wspt_concourse_day', tableTheme: 'wspt_convention', tableStyle: '3d',
    dealerType: 'human', format: 'mtt', tier: 'reg', difficultyTier: 3,
    title: 'WSOP #18 · $1,500 夏季深筹赛', subtitle: 'Horseshoe 千人主厅 · 老 Ray 摩根银元与走廊借插座',
    buyIn: 1500, fieldSize: 64, startStack: 15000, baseBB: 100, handsPerLevel: 10, paidPlaces: 9,
    passGoal: { type: 'topN', n: 4, label: '适应线下长结构深码拉锯，打进前 4 名' },
    guideFocus: '平衡价值与诈唬下注尺度，杀进前 4 名（首冲手链）',
    skillFocus: '消除尺度马脚：在老 Ray 这种老江湖面前，强牌重打、偷鸡轻打会被一眼看透范围。',
    opponents: ['oldRay', 'danny', 'Adrian', 'Miles', 'Julian', 'Carter', 'Oliver'],
    reserveOpponents: ['Wesley', 'Dominic'],
    bill: { id: 'vegas-motel', title: '维加斯夏赛住宿分摊', amount: 980, due: '入住即付' },
    introMessages: [],
    outroMessages: [],
  },
  {
    id: '2-2', act: 2, order: 5, city: 'vegas', sceneId: 'wspt_amazon_6max', tableTheme: 'wspt_6max', tableStyle: '3d',
    dealerType: 'human', format: 'sixmax', tier: 'pro', difficultyTier: 4,
    title: 'WSOP #41 · $3,000 六人桌锦标赛', subtitle: '6-Max 刺刀战 · 护栏外 15 秒抓鸡切片引爆全网掉马',
    buyIn: 3000, fieldSize: 36, maxSeats: 6, startStack: 20000, baseBB: 100, handsPerLevel: 9, paidPlaces: 6,
    passGoal: { type: 'topN', n: 3, label: '在六人短桌高频 3-bet 战火中打进前 3 名' },
    guideFocus: '顶住 6-Max 超池施压，用阻断牌守住防守范围进前 3',
    skillFocus: '6-Max 盲注攻防与阻断牌抓鸡：少三个弃牌位意味着范围全面放宽，河牌手握高张同花阻断牌时敢于接下极化超池。',
    presentInScene: ['sora'],
    opponents: ['boundless', 'llin', 'ghostK', 'Wesley', 'Dominic'],
    reserveOpponents: ['Adrian', 'Julian'],
    introMessages: [],
    outroMessages: [],
  },
  {
    id: '2-3', act: 2, order: 6, city: 'vegas', sceneId: 'aria_baller_studio', tableTheme: 'wspt_tv_baller', tableStyle: '3d',
    dealerType: 'human', format: 'cash', tier: 'pro', difficultyTier: 4, broadcast: true,
    title: 'Las Vegas Strip Live · $50/$100 焦点直播桌', subtitle: 'RFID 演播厅真人首秀 · 拆股五万硬刚 Tony Lin 与大老板',
    buyIn: 10000, fieldSize: 8, startStack: 10000, baseBB: 50, straddle: 100, handsPerLevel: 99, paidPlaces: 1,
    passGoal: { type: 'profit', chips: 4000, hands: 10, minNet: 1500, label: '10 手内净赢 $1,500+ 筹码，或提前净赢 $4,000 锁胜下播' },
    guideFocus: '抓头深筹直播桌放宽挤压与薄价值，净赢 1,500+ 或提前赢满 4,000',
    skillFocus: '带抓头直播现金局：底池死钱翻倍，对平跟封顶的娱乐老板打足三条街价值，警惕 Victor 试探性喂码。',
    presentInScene: ['sora'],
    opponents: ['llin', 'yeGe', 'oldRay', 'Victor', 'Dominic', 'Blake', 'Carter'],
    introMessages: [],
    outroMessages: [],
  },

  // ============================ ACT 3: MULHOLLAND 3-WAY COLLUSION TRAP ============================
  {
    id: '3-1', act: 3, order: 7, city: 'beverly', sceneId: 'beverly_mansion_amber', tableTheme: 'beverly_private', tableStyle: '3d',
    dealerType: 'arm', format: 'sng', collusionMode: 'probe', tier: 'pro', difficultyTier: 4,
    title: '穆赫兰道 · 半山玻璃客厅暖场局', subtitle: '黄铜机械发牌臂（真随机）· 看破双人浅层挤压收米 $14,000',
    buyIn: 5000, fieldSize: 8, startStack: 15000, baseBB: 100, handsPerLevel: 9, paidPlaces: 3,
    passGoal: { type: 'topN', n: 3, label: '识破 Marcus 平跟与 Victor 后位挤压配合，打进前 3 名收米' },
    guideFocus: '抓 Marcus 顿四秒平跟封顶破绽，用强牌慢打反杀进前 3',
    skillFocus: '浅层双人挤压拆解：前位故意平跟垫死钱、后位高频轻挤压时，握住顶两对强牌平跟设伏，诱敌打光三街。',
    presentInScene: ['sora'],
    opponents: ['victorTrap', 'marcusTrap', 'Wesley', 'Ryder', 'Noah', 'Blake', 'Carter'],
    introMessages: [],
    outroMessages: [],
  },
  {
    id: '3-2', act: 3, order: 8, city: 'beverly', sceneId: 'beverly_basement_cold', tableTheme: 'beverly_private_cold', tableStyle: '3d',
    dealerType: 'arm', format: 'collusion', collusionMode: 'lethal', tier: 'genius', difficultyTier: 5,
    title: 'Oak Haven 地下玻璃房 · 闭门猎杀局', subtitle: 'Sora 庄席揭面 · 三人互通死张污染范围与唯一 1 组同花顺绝杀',
    buyIn: 15000, fieldSize: 8, startStack: 30000, baseBB: 200, handsPerLevel: 99, paidPlaces: 2,
    trapHandsTarget: 3,
    onPassBankrollReset: 140,
    passGoal: { type: 'trap', label: '在 Sora、Marcus、Victor 三人伙牌围猎下撑到终局世纪摊牌' },
    guideFocus: '深陷三人死张互通与范围污染，直面 A♠K♠ 顶同花终局摊牌',
    skillFocus: '范围推理的死角：牌是 100% 真随机的，但当三人互通无黑桃死张并用反常冷 4-bet 与平跟垫死 SPR 时，你最引以为傲的防守顶端成了必死牢笼。',
    opponents: ['elenaTrap', 'marcusTrap', 'victorTrap', 'Wesley', 'Dominic', 'Julian', 'Carter'],
    introMessages: [],
    outroMessages: [],
  },

  // ============================ ACT 4: $1M HU GAUNTLET & EURASIAN CROWNS ============================
  {
    id: '4-1', act: 4, order: 9, city: 'motel', sceneId: 'sgv_shared_desk_dawn', tableTheme: 'online_dark_desk', tableStyle: 'flat',
    dealerType: 'none', format: 'headsup', tier: 'genius', difficultyTier: 4,
    title: 'The Justinian 百万美金线上单挑擂台赛', subtitle: '零例外 3 赔 1 战书 · 连斩 Linus → Phil Galfond → Jungleman',
    buyIn: 240, fieldSize: 2, startStack: 20000, baseBB: 200, handsPerLevel: 8, paidPlaces: 1,
    challengeBonus: 48000,
    passGoal: { type: 'win', label: '连续守擂击败 Linus、Phil Galfond 与 Jungleman 三大单挑宗师！' },
    guideFocus: '连过 Linus → Galfond → Jungleman 三轮 1v1 巅峰单挑守擂',
    skillFocus: '顶级 Heads-Up 平衡与换挡：过牌跟注线埋强牌防封顶，对薄价值宗师反推极化超池，河牌精准数清阻断牌生擒狂魔。',
    presentInScene: ['danny'],
    opponents: ['llinus'],
    huOpponents: ['llinus', 'galfond', 'jungleman'],
    introMessages: [],
    outroMessages: [],
  },
  {
    id: '4-2', act: 4, order: 10, city: 'taipei', sceneId: 'taipei_grand_hyatt', tableTheme: 'taipei_tour', tableStyle: '3d',
    dealerType: 'human', format: 'mtt', tier: 'pro', difficultyTier: 4,
    title: 'WPT / APT 台北主赛（大满贯第 1 冠）', subtitle: '破除线下 Scared Money 心魔 · 结识老臧与 Elton 夺取亚洲王冠',
    buyIn: 2200, fieldSize: 48, startStack: 20000, baseBB: 100, handsPerLevel: 10, paidPlaces: 7,
    crownTitle: 'WPT/APT 台北主赛冠军',
    passGoal: { type: 'topN', n: 3, label: '在阳光裁判桌上破除紧绷，杀进前 3 名夺取亚洲主赛王冠！' },
    guideFocus: '谨记老臧牛肉面点拨，守住防守范围底线杀进前 3 名',
    skillFocus: '阳光裁判桌定力：公开赛场无人能互通死张，面对 Elton 等老狼抢盲，该过牌加注反制时一寸不退。',
    opponents: ['arron', 'alton', 'tsWang', 'yeGe', 'Wesley', 'Dominic', 'Adrian'],
    reserveOpponents: ['Julian', 'Carter'],
    introMessages: [],
    outroMessages: [],
  },
  {
    id: '4-3', act: 4, order: 11, city: 'europe', sceneId: 'barcelona_main_tv_stage', tableTheme: 'europe_ect', tableStyle: '3d',
    dealerType: 'human', format: 'mtt', tier: 'genius', difficultyTier: 5, broadcast: true,
    title: 'EPT 巴塞罗那 €5,300 主赛（大满贯第 2 冠）', subtitle: '奥林匹克港重逢 Sora · 硬撼 Mateos、Chidwick 与 Fedor 登顶欧洲',
    buyIn: 5300, fieldSize: 56, startStack: 25000, baseBB: 100, handsPerLevel: 10, paidPlaces: 8,
    crownTitle: 'EPT 巴塞罗那主赛冠军',
    passGoal: { type: 'topN', n: 3, label: '突破欧洲三巨头防线，杀进前 3 名摘取 EPT 欧洲王冠！' },
    guideFocus: '反制 Mateos 宽挤压与 Chidwick 泡沫施压，杀进前 3 名',
    skillFocus: '欧洲高密度 3-bet/4-bet 破局：用小尺度冷 4-bet 惩罚宽挤压，在巨额跳级泡沫期拒绝做 Scared money。',
    opponents: ['mateos', 'chidwick', 'fedor', 'sora', 'ghostK', 'boundless', 'Dominic'],
    reserveOpponents: ['Wesley', 'Adrian'],
    bill: { id: 'ept-euro-trip', title: '欧洲与亚太巡回差旅结算', amount: 1850, due: '赛周结算' },
    introMessages: [],
    outroMessages: [],
  },
  {
    id: '4-4', act: 4, order: 12, city: 'macau', sceneId: 'macau_titan_salon', tableTheme: 'macau_titan', tableStyle: '3d',
    dealerType: 'human', format: 'mtt', tier: 'genius', difficultyTier: 5,
    title: '澳门 $25,000 五月台风豪客锦标赛', subtitle: '八号风球夜两页清爽换股单 · 激战老臧、Tony Lin 与谈轩',
    buyIn: 25000, fieldSize: 40, startStack: 40000, baseBB: 200, handsPerLevel: 10, paidPlaces: 6,
    passGoal: { type: 'topN', n: 3, label: '在华语超高额全明星桌杀进前 3 名，攒足十万刀级主赛弹药' },
    guideFocus: '善用老臧清爽分股平滑波动，抓死谈轩狂野三枪进前 3',
    skillFocus: '松凶江湖派与严谨派同桌换挡：对狂野反主动领打留住无阻断抓鸡牌，对老手精准抠薄价值。',
    opponents: ['arron', 'alton', 'bossTan', 'llin', 'tsWang', 'yeGe', 'oldRay'],
    reserveOpponents: ['boundless', 'ghostK'],
    actionSellAllowed: true,
    introMessages: [],
    outroMessages: [],
  },

  // ============================ ACT 5: TRITON TRIDENT & WSOP WORLD CHAMPIONSHIP ============================
  {
    id: '5-1', act: 5, order: 13, city: 'jeju', sceneId: 'jeju_main_broadcast', tableTheme: 'jeju_gpc', tableStyle: '3d',
    dealerType: 'human', format: 'mtt', tier: 'genius', difficultyTier: 5, broadcast: true,
    title: '济州岛 $50,000 超高额揭幕战（阳光清算）', subtitle: 'RFID 全球直播主桌 · 正面清光失去伙牌掩护的 Marcus 与 Victor',
    buyIn: 50000, fieldSize: 48, startStack: 40000, baseBB: 200, handsPerLevel: 10, paidPlaces: 7,
    passGoal: { type: 'topN', n: 3, label: '在全球直播镜头下击溃孤立无援的旧敌，杀进前 3 名！' },
    guideFocus: '高频挤压怕死的 Victor，抓死 Marcus 转牌过牌封顶破绽进前 3',
    skillFocus: '阳光下的降维清算：脱离暗室死张情报后，怕丢脸的私局猎手一到转牌就过牌封顶，直接用极化超池吃光其顶对。',
    opponents: ['marcus', 'victor', 'arron', 'alton', 'bossTan', 'tsWang', 'ghostK'],
    reserveOpponents: ['llin', 'boundless'],
    actionSellAllowed: true,
    bill: { id: 'jeju-shinhwa', title: '济州岛赛周海景套房账单', amount: 1600, due: '入住结算' },
    introMessages: [],
    outroMessages: [],
  },
  {
    id: '5-2', act: 5, order: 14, city: 'jeju', sceneId: 'macau_penthouse_table1', tableTheme: 'macau_titan_main', tableStyle: '3d',
    dealerType: 'human', format: 'mtt', tier: 'genius', difficultyTier: 5, broadcast: true,
    title: 'Triton $100,000 超级豪客主赛（大满贯第 3 冠）', subtitle: '十万刀食物链之巅 · 同台 Fedor、Koon、老臧与 Sora 夺取三叉戟金杯',
    buyIn: 100000, fieldSize: 36, startStack: 50000, baseBB: 200, handsPerLevel: 10, paidPlaces: 6,
    crownTitle: 'Triton $100K 三叉戟金杯',
    passGoal: { type: 'topN', n: 2, label: '在十万美金群狼主赛杀进最终前 2 巅峰单挑，加冕三叉戟！' },
    guideFocus: '冷静识别自己手牌是否阻断对手买花诈唬，杀进前 2 捧起三叉戟',
    skillFocus: '反向阻断牌弃牌与抓鸡：手里卡着对方买花诈唬张时果断弃掉顶对；手里零同花阻断时顶住 Fedor 裸 A 超池。',
    opponents: ['fedor', 'koon', 'sora', 'arron', 'alton', 'chidwick', 'llin'],
    reserveOpponents: ['mateos', 'boundless'],
    actionSellAllowed: true,
    introMessages: [],
    outroMessages: [],
  },
  {
    id: '5-3', act: 5, order: 15, city: 'vegas', sceneId: 'wynn_tour_ballroom', tableTheme: 'wspt_convention', tableStyle: '3d',
    dealerType: 'human', format: 'mtt', tier: 'genius', difficultyTier: 5, broadcast: true,
    title: '重返维加斯 · WSOP 主赛 Day 7 泡沫决胜战', subtitle: '万人血战剩最后两桌 18 进 9 · 顶住筹码王窒息 ICM 全下杀入九人桌',
    buyIn: 10000, fieldSize: 18, startStack: 60000, baseBB: 300, handsPerLevel: 10, paidPlaces: 9,
    passGoal: { type: 'topN', n: 3, label: '顶住决赛桌泡沫生死线，强势杀入世界冠军九人主桌！' },
    guideFocus: '转牌控池诱敌偷鸡，拒绝沦为泡沫 Scared money 突围进九人桌',
    skillFocus: '万人主赛终极泡沫博弈：面对大筹码借短码威慑的横行霸道，用转牌随后过牌隐藏顶对，河牌无黑桃阻断一锤定音。',
    opponents: ['llin', 'koon', 'mateos', 'boundless', 'ghostK', 'Dominic', 'Wesley'],
    reserveOpponents: ['Adrian', 'Julian'],
    actionSellAllowed: false,
    introMessages: [],
    outroMessages: [],
  },
  {
    id: '5-4', act: 5, order: 16, city: 'vegas', sceneId: 'jeju_b1_obsidian', tableTheme: 'wspt_tv_baller', tableStyle: '3d',
    dealerType: 'human', format: 'mtt', tier: 'genius', difficultyTier: 5, broadcast: true,
    title: '终章 · WSOP $10,000 主赛世界冠军决赛桌', subtitle: '同台 Phil Ivey、丹牛、Chidwick、老臧、Tony Lin · 冲击扑克四大满贯！',
    buyIn: 0, staked: true, fieldSize: 9, startStack: 80000, baseBB: 400, handsPerLevel: 11, paidPlaces: 4,
    crownTitle: 'WSOP 世界冠军金手链',
    isFinalStage: true,
    passGoal: { type: 'topN', n: 1, label: '在跨时代传奇九人决赛桌上夺魁，高举 WSOP 金手链集齐扑克大满贯！' },
    guideFocus: '公对面精准打薄价值、河牌小注诱捕宗师反推，夺取世界冠军金手链！',
    skillFocus: '大满贯宗师终局：无钦定单一反派，坦然面对翻前五五开跑马，对丹牛抠一粒踢脚极薄价值，用三分之一阻挡注诱捕 Phil Ivey 裸 A♣ 全下。',
    opponents: ['ivey', 'negreanu', 'chidwick', 'arron', 'llin', 'fedor', 'koon'],
    reserveOpponents: ['mateos'],
    actionSellAllowed: false,
    introMessages: [],
    outroMessages: [],
  },
];

export const STAGE_BY_ID = Object.fromEntries(STAGES.map(s => [s.id, s]));

// ---------------------------------------------------------------- Career state management
export function createCareerState() {
  return {
    version: 3,
    protagonist: 'Justin',
    onlineHandle: 'Justinian',
    started: false,
    currentStageId: '1-1',
    route: null,
    bankroll: 3200,
    frozenReserve: 0,
    cardDebt: 0,
    cardApr: 0,
    originLoanDebt: 0,
    ledgerBaseline: 3200,
    ledgerEntries: [],
    makeup: 0,
    actionSoldPct: 0,
    activeSwap: null,
    paidBills: [],
    completedStages: [],
    stageResults: {},
    retries: {},
    puzzlesSolved: {},
    trophies: [],
    axes: {
      ego: 45,
      zoey: 15,
      danny: 40,
      rep: 35,
      family: 0,
      parentsKnowLayoff: false,
      knowDownstairsGarage: false,
      knowDannyDownstairsLoss: false,
      sawDannyCashShort: false,
      zoeyWarm: false,
      zoeyVideoUnlocked: false,
      zoeySpark: 0,
      zoeyChatDepth: 0,
      originFund: 'none',
      c12LoanRecorded: false,
      c22LoanRecorded: false,
      wroteAntiSleepScript: false,
      zoeyRomance: false,
      dadTeapotAlibi: 'none',
      zoeyInvestigationHint: false,
      dannyLoan12Branch: 'none',
      zoeyInsLike: 'none',
      dannyBond: 1,
      elenaTension: 0,
      soraWarmth: 0,
      coldness: 0,
      hasProof: false,
      elenaSpark: false,
      elenaRouteUnlocked: false,
      homecomingPact: false,
    },
    messages: [],
    scenes: {},
    sideState: {},
    chatLog: {},
    reviewedHands: {},
    answeredThreads: {},
    snapshots: [],
    endingId: null,
    seenActCg: {},
    seenScreenlife: {},
    deliveredSideIds: {},
    walletPasses: {},
    mailFolders: {},
    mailRead: {},
    alarmSwitches: {},
    noteChecks: {},
    reefTok: {},
    tutorialCompleted: false,
    tutorialSkipped: false,
    tutorialStarted: false,
    tutSkipped: {},
    tutQuizSolved: {},
    triggeredPhoneEvents: {},
    liveStageClock: {},
    dannyDebt: 0,
    dannyMotelStaked: false,
  };
}

export function getStage(id) {
  return STAGE_BY_ID[id] || STAGES[0];
}

export function getBillById(billId) {
  if (!billId) return null;
  if (billId === CH12_RENT_BILL.id) return CH12_RENT_BILL;
  const st = STAGES.find(s => s.bill?.id === billId);
  return st?.bill || null;
}

export function nextStageId(stageId) {
  const pos = STAGES.findIndex(x => x.id === stageId);
  if (pos >= 0 && pos + 1 < STAGES.length) return STAGES[pos + 1].id;
  return null;
}

export function chooseSurvivalRoute(career, route = 'A') {
  career.route = route;
  prepareStageArrival(career, '4-1');
  return true;
}

export function prepareStageArrival(career, stageId) {
  const stage = getStage(stageId);
  if (!stage) return;
  ensureFinancialState(career);
  const alreadyHere = career.currentStageId === stageId;
  career.currentStageId = stageId;
  if (!alreadyHere) {
    career.actionSoldPct = stage.actionSellAllowed ? 50 : 0;
    career.activeSwap = null;
  }
  // At 4-1 (after $140 Beverly Hills wipeout), Danny's $360 roast-duck-rice cash brings seed bankroll to $500!
  if (stage.id === '4-1' && !career.dannyMotelStaked && career.bankroll <= 200) {
    recordLedgerEntry(career, {
      id: 'ch41-danny-lifeline',
      stageId: '4-1',
      label: 'Danny 烧鸭饭 $360 救命现金凑整 $500 种子金',
      amount: 360,
      category: 'loan',
    });
    career.dannyMotelStaked = true;
  }

  const snapKey = `act-${stage.act}`;
  const actMeta = ACTS.find(a => a.id === stage.act);
  const snapObj = {
    key: snapKey,
    label: `${actMeta?.title || ''} · ${stage.title}`,
    stageId,
    route: career.route,
    bankroll: roundCents(career.bankroll),
    frozenReserve: roundCents(career.frozenReserve || 0),
    cardDebt: roundCents(career.cardDebt || 0),
    cardApr: Number(career.cardApr || 0),
    originLoanDebt: roundCents(career.originLoanDebt || 0),
    ledgerBaseline: roundCents(career.ledgerBaseline ?? career.bankroll),
    ledgerEntries: clone(career.ledgerEntries || []),
    makeup: career.makeup,
    axes: { ...career.axes },
    completedStages: [...career.completedStages],
    paidBills: [...(career.paidBills || [])],
    answeredThreads: clone(career.answeredThreads || {}),
    sideState: clone(career.sideState || {}),
    deliveredSideIds: clone(career.deliveredSideIds || {}),
    seenScreenlife: clone(career.seenScreenlife || {}),
    walletPasses: clone(career.walletPasses || {}),
    dannyDebt: roundCents(career.dannyDebt || 0),
    dannyMotelStaked: Boolean(career.dannyMotelStaked),
  };
  const existingIdx = career.snapshots.findIndex(sn => sn.key === snapKey);
  if (existingIdx < 0) career.snapshots.push(snapObj);
  else if (career.snapshots[existingIdx].stageId === stageId && !alreadyHere) career.snapshots[existingIdx] = snapObj;
  if (!career.scenes || typeof career.scenes !== 'object') career.scenes = {};
  if (!career.liveStageClock || typeof career.liveStageClock !== 'object') career.liveStageClock = {};
}

export function payCareerBill(career, bill, stageId = career.currentStageId) {
  ensureFinancialState(career);
  if (!bill || career.paidBills.includes(bill.id)) return { ok: false, reason: '已缴清' };
  const amount = roundCents(bill.amount);
  if (roundCents(career.bankroll) < amount) return { ok: false, reason: '余额暂时不够' };
  recordLedgerEntry(career, {
    id: `bill-${bill.id}`,
    stageId,
    label: bill.title || bill.id,
    amount: -amount,
    category: 'bill',
  });
  career.paidBills.push(bill.id);
  career.answeredThreads[`bill-${bill.id}`] = stageId;
  return { ok: true };
}

function syncStoryEconomyChoice(career, msg, ch) {
  const stage = getStage(msg.stageId || career.currentStageId);
  if (!stage || !ch?.label) return;
  const lbl = String(ch.label);
  if (stage.actionSellAllowed && (msg.from === '老臧' || msg.from === '老臧 Arron')) {
    const pctMatch = /(\d{1,2})\s*%/.exec(lbl);
    if (pctMatch) {
      const pct = clampPct(Number(pctMatch[1]));
      career.actionSoldPct = pct;
      career.answeredThreads[`action-${stage.id}`] = pct;
    } else if (/全留|自己扛|不卖|独打|0%/.test(lbl)) {
      career.actionSoldPct = 0;
      career.answeredThreads[`action-${stage.id}`] = 0;
    }
  }
  const swapContactMap = { danny: 'Danny' };
  if (stage.swapOffer && swapContactMap[stage.swapOffer.with] === msg.from && /换|Swap|自己打|不换|下场再/.test(lbl)) {
    const declined = /自己|不换|下场再|算了/.test(lbl) && !/换\s*\d/.test(lbl);
    career.activeSwap = declined ? null : { ...stage.swapOffer };
    career.answeredThreads[`swap-${stage.id}`] = declined ? 1 : 0;
  }
}

const CLAMPED_100_AXES = new Set(['ego', 'zoey', 'danny', 'rep']);
const SPECIAL_FINANCIAL_EFFECT_KEYS = new Set([
  'bankrollDelta', 'bankrollSet', 'dannyDebt', 'originFund',
  'repayOriginLoan', 'repayAmount', 'frozenReserveSet', 'skipFreezeLedger',
  'dannyLoan12Branch', 'ledgerId', 'ledgerLabel', 'ledgerCategory',
]);

export function applyChoiceEffects(career, effects) {
  if (!effects || typeof effects !== 'object' || !career?.axes) return;
  ensureFinancialState(career);
  const prevAxisSnap = snapshotAxisState(career.axes);

  for (const [k, v] of Object.entries(effects)) {
    if (SPECIAL_FINANCIAL_EFFECT_KEYS.has(k)) continue;
    if (CLAMPED_100_AXES.has(k) && typeof v === 'number' && Number.isFinite(v)) {
      const base = typeof career.axes[k] === 'number' ? career.axes[k] : 40;
      career.axes[k] = Math.max(0, Math.min(100, Math.round(base + v)));
    } else if (k === 'family' && typeof v === 'number' && Number.isFinite(v)) {
      career.axes.family = Math.max(0, Math.min(4, Math.round((career.axes.family || 0) + v)));
    } else if (typeof v === 'number' && Number.isFinite(v)) {
      career.axes[k] = (typeof career.axes[k] === 'number' ? career.axes[k] : 0) + v;
    } else if (typeof v === 'boolean' || typeof v === 'string') {
      career.axes[k] = v;
    }
  }

  const axisDeltas = collectCoreAxisDeltas(prevAxisSnap, career.axes, effects);
  if (axisDeltas.length) emitAxisDelta(career, axisDeltas);

  let c12LoanHandled = false;
  if (typeof effects.originFund === 'string' && effects.originFund) {
    career.axes.originFund = effects.originFund;
    const isC12OriginFund = ['FUND_CARD', 'FUND_ZOEY', 'FUND_DANNY', 'FUND_PARENTS'].includes(effects.originFund);
    if (isC12OriginFund) {
      c12LoanHandled = true;
    }
    if (effects.originFund === 'FUND_CARD' && !career.axes.c12LoanRecorded) {
      career.cardDebt = 2100;
      career.cardApr = 29.99;
      career.originLoanDebt = 2100;
      career.axes.c12LoanRecorded = true;
      if (typeof effects.bankrollDelta === 'number' && Number.isFinite(effects.bankrollDelta)) {
        recordLedgerEntry(career, {
          id: 'ch12-c12-loan',
          stageId: career.currentStageId || '1-2',
          label: '[C1.2] 信用卡应急预支 ($2,000 到账 · $100 手续费 / 29.99% APR)',
          amount: roundCents(effects.bankrollDelta),
          category: 'loan',
        });
      }
    } else if (['FUND_ZOEY', 'FUND_DANNY', 'FUND_PARENTS'].includes(effects.originFund) && !career.axes.c12LoanRecorded) {
      career.originLoanDebt = 2000;
      career.axes.c12LoanRecorded = true;
      if (typeof effects.bankrollDelta === 'number' && Number.isFinite(effects.bankrollDelta)) {
        const fundLabels = {
          FUND_ZOEY: '[C1.2] Zoey Zelle 应急借款 (+$2,000)',
          FUND_DANNY: '[C1.2] Danny 周转借款 (+$2,000)',
          FUND_PARENTS: '[C1.2] 老陈头华美卡 Zelle 借款 (+$2,000)',
        };
        recordLedgerEntry(career, {
          id: 'ch12-c12-loan',
          stageId: career.currentStageId || '1-2',
          label: fundLabels[effects.originFund] || '[C1.2] 应急借款 (+$2,000)',
          amount: roundCents(effects.bankrollDelta),
          category: 'loan',
        });
      }
    }
  }

  if (effects.repayOriginLoan && !career.axes.originLoanRepaid) {
    const repayAmt = (typeof effects.repayAmount === 'number' && Number.isFinite(effects.repayAmount))
      ? Math.abs(roundCents(effects.repayAmount))
      : (career.axes.originFund === 'FUND_CARD' ? 2100 : (roundCents(career.originLoanDebt) || 2000));
    recordLedgerEntry(career, {
      id: 'ch12-s4-loan-repay',
      stageId: career.currentStageId || '1-2',
      label: career.axes.originFund === 'FUND_CARD'
        ? '还清信用卡预支与手续费 (-$2,100.00)'
        : '还清 [C1.2] 应急周转借款 (-$2,000.00)',
      amount: -repayAmt,
      category: 'loan',
    });
    career.cardDebt = 0;
    career.cardApr = 0;
    career.originLoanDebt = 0;
    career.axes.originLoanRepaid = true;
  }

  if (typeof effects.frozenReserveSet === 'number' && Number.isFinite(effects.frozenReserveSet)) {
    const targetFreeze = Math.max(0, roundCents(effects.frozenReserveSet));
    const prevFreeze = roundCents(career.frozenReserve || 0);
    const freezeDelta = roundCents(targetFreeze - prevFreeze);
    career.frozenReserve = targetFreeze;
    career.axes.i539Frozen = targetFreeze > 0;
    const callerDeductsFreeze = typeof effects.bankrollDelta === 'number' && effects.bankrollDelta <= -12000;
    if (freezeDelta !== 0 && !effects.skipFreezeLedger && !callerDeductsFreeze) {
      recordLedgerEntry(career, {
        id: 'ch12-s6-i539-freeze',
        stageId: career.currentStageId || '1-2',
        label: 'I-539 / B-2 签证财力证明冻结专户',
        amount: -freezeDelta,
        category: 'reserve',
      });
    }
  }

  const hasCh12Branch = typeof effects.dannyLoan12Branch === 'string' && ['warm', 'strict', 'half'].includes(effects.dannyLoan12Branch);
  const c22AlreadyRecorded = Boolean(career.axes.c22LoanRecorded);
  const c22LoanHandled = hasCh12Branch && c22AlreadyRecorded;
  if (typeof effects.dannyLoan12Branch === 'string') {
    career.axes.dannyLoan12Branch = effects.dannyLoan12Branch;
  }
  if (hasCh12Branch) {
    const callerDeductsFreeze = typeof effects.bankrollDelta === 'number' && effects.bankrollDelta <= -12000;
    if (!career.axes.i539Frozen && !callerDeductsFreeze) {
      career.frozenReserve = 12000;
      career.axes.i539Frozen = true;
      recordLedgerEntry(career, {
        id: 'ch12-s6-i539-freeze',
        stageId: career.currentStageId || '1-2',
        label: 'I-539 / B-2 签证财力证明冻结专户',
        amount: -12000,
        category: 'reserve',
      });
    }
  }

  if (typeof effects.dannyDebt === 'number' && Number.isFinite(effects.dannyDebt)) {
    const loanDelta = roundCents(effects.dannyDebt);
    if (hasCh12Branch) {
      if (!career.axes.c22LoanRecorded) {
        career.dannyDebt = Math.max(0, roundCents((career.dannyDebt || 0) + loanDelta));
        career.axes.c22LoanRecorded = true;
        if (loanDelta > 0 && effects.bankrollDelta === undefined) {
          recordLedgerEntry(career, {
            id: 'ch12-c22-danny-loan',
            stageId: career.currentStageId || '1-2',
            label: `[C2.2] 借给 Danny 救急 (${formatUsd(loanDelta)})`,
            amount: -loanDelta,
            category: 'loan',
          });
        }
      }
    } else {
      career.dannyDebt = Math.max(0, roundCents((career.dannyDebt || 0) + loanDelta));
    }
  }

  if (typeof effects.bankrollSet === 'number' && Number.isFinite(effects.bankrollSet)) {
    reconcileBankrollTo(career, effects.bankrollSet, {
      id: effects.ledgerId || undefined,
      stageId: career.currentStageId || '1-1',
      label: effects.ledgerLabel || '账户余额校准',
      category: effects.ledgerCategory || 'adjustment',
    });
  }

  if (!c12LoanHandled && !c22LoanHandled && typeof effects.bankrollDelta === 'number' && Number.isFinite(effects.bankrollDelta)) {
    recordLedgerEntry(career, {
      id: effects.ledgerId || undefined,
      stageId: career.currentStageId || '1-1',
      label: effects.ledgerLabel || '剧情资金变动',
      amount: roundCents(effects.bankrollDelta),
      category: effects.ledgerCategory || 'story',
    });
  }
}

export function pickPhoneChoice(career, msgId, choiceIdx) {
  const msg = career.messages.find(m => m.id === msgId);
  if (!msg || msg.picked !== null) return false;

  if (Array.isArray(msg.turns) && msg.turns.length) {
    let tIdx = typeof msg.turnIndex === 'number' ? msg.turnIndex : 0;
    while (tIdx < msg.turns.length && !msg.turns[tIdx]?.choices?.length) tIdx++;
    const turn = msg.turns[tIdx];
    const ch = turn?.choices?.[choiceIdx];
    if (!ch) return false;

    if (!Array.isArray(msg.visitedTurns)) msg.visitedTurns = [tIdx];
    else if (!msg.visitedTurns.includes(tIdx)) msg.visitedTurns.push(tIdx);

    if (!msg.turnPicks || typeof msg.turnPicks !== 'object') msg.turnPicks = {};
    msg.turnPicks[tIdx] = choiceIdx;
    msg.unread = false;
    applyChoiceEffects(career, ch.effects);
    syncStoryEconomyChoice(career, msg, ch);

    if (ch.endChat) {
      msg.turnIndex = msg.turns.length;
      msg.choices = null;
      msg.picked = choiceIdx;
      msg.endedEarly = true;
      career.answeredThreads[msgId] = choiceIdx;
      return { ok: true, chosen: ch, hasNextTurn: false, endedEarly: true, completed: true };
    }

    let nextIdx = -1;
    if (ch.nextId) {
      nextIdx = msg.turns.findIndex(t => t.id === ch.nextId);
    } else {
      nextIdx = tIdx + 1;
    }

    if (nextIdx >= 0 && nextIdx < msg.turns.length) {
      msg.turnIndex = nextIdx;
      if (!msg.visitedTurns.includes(nextIdx)) msg.visitedTurns.push(nextIdx);
      const nextTurn = msg.turns[nextIdx];
      const hasMoreChoices = Boolean(nextTurn?.choices?.length) || (!ch.nextId && msg.turns.slice(nextIdx).some(t => t.choices?.length));
      msg.choices = nextTurn?.choices || null;
      if (!hasMoreChoices) {
        msg.picked = choiceIdx;
        career.answeredThreads[msgId] = choiceIdx;
      }
      return { ok: true, chosen: ch, hasNextTurn: true, nextTurnIndex: nextIdx, completed: !hasMoreChoices };
    }

    msg.turnIndex = msg.turns.length;
    msg.picked = choiceIdx;
    career.answeredThreads[msgId] = choiceIdx;
    return { ok: true, chosen: ch, hasNextTurn: false, completed: true };
  }

  if (!msg.choices?.[choiceIdx]) return false;
  const ch = msg.choices[choiceIdx];
  msg.picked = choiceIdx;
  msg.unread = false;
  career.answeredThreads[msgId] = choiceIdx;
  applyChoiceEffects(career, ch.effects);
  syncStoryEconomyChoice(career, msg, ch);
  return { ok: true, chosen: ch, hasNextTurn: false, completed: true };
}

export function isStageIntroReady() {
  return true;
}

const VALID_SMS_TRIGGERS = new Set(['room_quiet', 'hand_shuffle', 'blind_up', 'bubble_key', 'night_return']);

export function isPresentInScene(contactId, stage, matchState = null) {
  if (!contactId || !stage) return false;
  const canonicalPresence = id => {
    const norm = normalizeContactName(id);
    return norm === 'Elena' ? 'Sora' : norm;
  };
  const target = canonicalPresence(contactId);
  const present = new Set();
  if (stage.coach) present.add(canonicalPresence(stage.coach));
  for (const id of (stage.presentInScene || [])) present.add(canonicalPresence(id));
  if (present.has(target)) return true;
  if (LIFE_ONLY_CONTACTS.has(target)) return false;
  if (stage.city !== 'online' && stage.dealerType !== 'none') {
    for (const opp of (stage.opponents || [])) {
      const name = typeof opp === 'string' ? opp : (opp?.name || opp?.id);
      if (name) present.add(canonicalPresence(name));
    }
    for (const opp of (stage.huOpponents || [])) {
      const name = typeof opp === 'string' ? opp : (opp?.name || opp?.id);
      if (name) present.add(canonicalPresence(name));
    }
    for (const p of (matchState?.players || [])) {
      if (p && !p.busted && !p.out && p.name && p.name !== '你') {
        present.add(canonicalPresence(p.name));
      }
    }
  }
  return present.has(target);
}

export function getStageDynamicPhoneEvents(stage, trigger, ctx = {}) {
  if (!stage || !VALID_SMS_TRIGGERS.has(trigger)) return [];
  const script = getStageScript(stage.id);
  const rawEvents = Array.isArray(script?.phoneEvents) ? script.phoneEvents : [];
  const career = ctx.career || null;
  const triggered = career?.triggeredPhoneEvents || ctx.triggeredIds || {};
  const outcome = ctx.outcome || null;
  const handNo = ctx.handNo ?? ctx.matchState?.handNo ?? 0;

  const out = [];
  for (let i = 0; i < rawEvents.length; i++) {
    const ev = rawEvents[i];
    if (!ev || ev.trigger !== trigger) continue;
    const from = normalizeContactName(ev.from || ev.contact || '');
    if (!from || NARRATION.has(from)) continue;
    if (career && !isContactReachable(from, career)) continue;
    if (isPresentInScene(from, stage, ctx.matchState) && trigger !== 'night_return') continue;
    if (ev.whenOutcome && outcome && ev.whenOutcome !== outcome) continue;
    if (typeof ev.minHand === 'number' && handNo < ev.minHand) continue;

    const eventId = ev.id || `${stage.id}:${trigger}:${i}`;
    if (triggered[eventId]) continue;

    const turns = normalizeTurns(ev);
    const beats = turns[0]?.beats || [];
    out.push({
      id: eventId,
      stageId: stage.id,
      trigger,
      from,
      preview: ev.preview || beats[0] || '',
      beats,
      turns,
      ...(ev.attachment ? { attachment: clone(ev.attachment) } : {}),
      ...(ev.clockTime ? { clockTime: ev.clockTime } : {}),
      choices: turns.find(t => t.choices?.length)?.choices || null,
      delayMs: typeof ev.delayMs === 'number' ? ev.delayMs : 0,
      isSms: from === '老妈' || from === '老陈头',
    });
  }
  return out;
}

export function stageEntryCost(career, stage) {
  if (stage.staked || stage.buyIn === 0) return 0;
  const keepPct = stage.actionSellAllowed ? (100 - clampPct(career.actionSoldPct)) / 100 : 1;
  return roundCents(stage.buyIn * keepPct);
}
const clampPct = x => Math.max(0, Math.min(75, Number(x) || 0));

export function launchCareerStage(career, stageId = career.currentStageId, options = {}) {
  ensureFinancialState(career);
  const stage = getStage(stageId);
  if (!career.tutSkipped || typeof career.tutSkipped !== 'object') career.tutSkipped = {};
  if (options.skipTutorial) {
    career.tutSkipped[stage.id] = true;
    if (stage.id === '1-1') career.tutorialSkipped = true;
  }
  const stageSkipped = Boolean(career.tutSkipped[stage.id])
    || (stage.id === '1-1' && Boolean(career.tutorialSkipped));
  const started = Boolean(career.tutStarted?.[stage.id]) || (stage.id === '1-1' && (career.tutorialStarted || career.tutorialCompleted));
  const useTutorial = Array.isArray(stage.scriptedHands)
    && stage.scriptedHands.length > 0
    && !options.forceRestart
    && !options.skipTutorial
    && !stageSkipped
    && !started
    && !(career.retries?.[stage.id] > 0);
  if (useTutorial) {
    if (!career.tutStarted) career.tutStarted = {};
    career.tutStarted[stage.id] = true;
    if (stage.id === '1-1') career.tutorialStarted = true;
  }

  const cost = stageEntryCost(career, stage);
  let financedNote = '';
  let paidFromBankroll = 0;
  let financedMakeup = 0;
  if (cost > 0 && roundCents(career.bankroll) < cost) {
    if (stage.actionSellAllowed) {
      career.actionSoldPct = 75;
      career.answeredThreads[`action-${stage.id}`] = 75;
      const reduced = stageEntryCost(career, stage);
      if (roundCents(career.bankroll) >= reduced) {
        paidFromBankroll = reduced;
        recordLedgerEntry(career, { stageId: stage.id, label: `${stage.title} · 报名买入`, amount: -reduced, category: 'buyin' });
        financedNote = `周转吃紧，老臧吃下 75% 清爽分股，自付 $${reduced.toLocaleString('en-US')} 入场`;
      } else {
        paidFromBankroll = roundCents(career.bankroll);
        financedMakeup = roundCents(reduced - career.bankroll);
        career.makeup = roundCents((career.makeup || 0) + financedMakeup);
        if (paidFromBankroll > 0) {
          recordLedgerEntry(career, { stageId: stage.id, label: `${stage.title} · 自付报名部分`, amount: -paidFromBankroll, category: 'buyin' });
        }
        financedNote = '老臧先替你把差额挂在账上入场，赛后平水结清';
      }
    } else if (stage.buyIn >= 1000) {
      paidFromBankroll = roundCents(career.bankroll);
      financedMakeup = roundCents(cost - career.bankroll);
      career.makeup = roundCents((career.makeup || 0) + financedMakeup);
      if (paidFromBankroll > 0) {
        recordLedgerEntry(career, { stageId: stage.id, label: `${stage.title} · 自付报名部分`, amount: -paidFromBankroll, category: 'buyin' });
      }
      financedNote = `现金周转差一口，Danny 与老 Ray 先替你认购 $${financedMakeup.toLocaleString('en-US')} 平水份子`;
    } else {
      paidFromBankroll = Math.min(roundCents(career.bankroll), cost);
      if (paidFromBankroll > 0) {
        recordLedgerEntry(career, { stageId: stage.id, label: `${stage.title} · 报名买入`, amount: -paidFromBankroll, category: 'buyin' });
      }
    }
  } else if (cost > 0) {
    paidFromBankroll = cost;
    recordLedgerEntry(career, { stageId: stage.id, label: `${stage.title} · 报名买入`, amount: -cost, category: 'buyin' });
  }
  const tournament = createTournament({
    ...stage,
    heroName: '你',
    scriptedHands: useTutorial ? stage.scriptedHands : null,
    skipTutorial: !useTutorial,
  });
  tournament.heroEntryCost = paidFromBankroll;
  tournament.financedMakeup = financedMakeup;
  return { tournament, stage, cost: paidFromBankroll, financedNote };
}

export function settleCareerStage(career, tournament, stage, outcome) {
  ensureFinancialState(career);
  const passed = outcome.status === 'passed';
  if (!passed) {
    career.retries[stage.id] = (career.retries[stage.id] || 0) + 1;
    if (stage.staked && stage.buyIn > 0) career.makeup = roundCents((career.makeup || 0) + stage.buyIn);

    let consolation = 0;
    if (typeof tournament.refundFraction === 'number' && tournament.refundFraction > 0 && (tournament.heroEntryCost || 0) > 0) {
      consolation = roundCents(tournament.heroEntryCost * tournament.refundFraction);
    } else if ((tournament.prizeWon || 0) > 0) {
      let share = roundCents(tournament.prizeWon);
      if (stage.actionSellAllowed && career.actionSoldPct > 0) {
        share = roundCents(share * (100 - clampPct(career.actionSoldPct)) / 100);
      }
      if (career.makeup > 0) {
        const mp = Math.min(roundCents(career.makeup), share);
        career.makeup = roundCents(career.makeup - mp);
        share = roundCents(share - mp);
      }
      consolation = Math.max(0, share);
    }
    if (consolation > 0) {
      recordLedgerEntry(career, { stageId: stage.id, label: `${stage.title} · 奖金/退买回款`, amount: consolation, category: 'prize' });
    }
    const tip = outcome.leakTip || '稳住呼吸，看准对手封顶破绽与自己的防守范围再发力。';
    return { passed: false, netGain: consolation, nextId: stage.id, tip };
  }

  if (!career.completedStages.includes(stage.id)) career.completedStages.push(stage.id);
  if (stage.id === '1-1') career.tutorialCompleted = true;
  if (Array.isArray(stage.scriptedHands) && stage.scriptedHands.length) {
    if (!career.tutDone) career.tutDone = {};
    career.tutDone[stage.id] = true;
  }

  let grossPrize = stage.format === 'satellite'
    ? (stage.satelliteCashBonus || 0)
    : (tournament.prizeWon || 0);
  if (stage.challengeBonus) {
    grossPrize = Math.max(grossPrize, stage.challengeBonus);
  }
  if (stage.id === '5-4') {
    grossPrize = Math.max(grossPrize, 2500000);
  }
  let heroShare = roundCents(grossPrize);
  let makeupPaid = 0;
  let swapDelta = 0;

  if (stage.actionSellAllowed && career.actionSoldPct > 0) {
    heroShare = roundCents(grossPrize * (100 - clampPct(career.actionSoldPct)) / 100);
  }
  if (career.makeup > 0 && heroShare > 0) {
    makeupPaid = Math.min(roundCents(career.makeup), heroShare);
    career.makeup = roundCents(career.makeup - makeupPaid);
    heroShare = roundCents(heroShare - makeupPaid);
  }

  if (career.activeSwap && heroShare > 0) {
    const out = roundCents(heroShare * career.activeSwap.pct / 100);
    const friendCash = Math.random() < 0.35 ? roundCents(stage.buyIn * (1.8 + Math.random() * 2.5) * career.activeSwap.pct / 100) : 0;
    swapDelta = roundCents(friendCash - out);
    heroShare = Math.max(0, roundCents(heroShare + swapDelta));
  }

  if (typeof stage.onPassBankrollReset === 'number') {
    reconcileBankrollTo(career, stage.onPassBankrollReset, {
      id: `reset-${stage.id}`,
      stageId: stage.id,
      label: `${stage.title} · 账户清算重置`,
      category: 'reset',
    });
    career.makeup = 0;
    heroShare = 0;
  } else if (heroShare > 0) {
    recordLedgerEntry(career, { stageId: stage.id, label: `${stage.title} · 赛事结算`, amount: heroShare, category: 'prize' });
  }

  const trophyLabel = stage.crownTitle || stage.title;
  if ((tournament.finishRank === 1 || stage.crownTitle || stage.id === '5-4') && !career.trophies.includes(trophyLabel)) {
    career.trophies.push(trophyLabel);
  }
  career.stageResults[stage.id] = {
    rank: tournament.finishRank || 1,
    prize: grossPrize,
    heroShare,
    hands: tournament.handsPlayed,
    retries: career.retries[stage.id] || 0,
  };

  const nextId = nextStageId(stage.id);
  if (nextId) {
    prepareStageArrival(career, nextId);
  } else {
    career.endingId = resolveEnding(career).id;
  }
  return { passed: true, grossPrize, heroShare, makeupPaid, swapDelta, nextId, ending: career.endingId ? resolveEnding(career) : null };
}

export function rewindToSnapshot(career, snapKey) {
  const snap = career.snapshots.find(s => s.key === snapKey);
  if (!snap) return false;
  const targetOrder = getStage(snap.stageId)?.order || 1;
  career.currentStageId = snap.stageId;
  career.route = snap.route || null;
  career.bankroll = roundCents(snap.bankroll);
  career.frozenReserve = roundCents(snap.frozenReserve || 0);
  career.cardDebt = roundCents(snap.cardDebt || 0);
  career.cardApr = Number(snap.cardApr || 0);
  career.originLoanDebt = roundCents(snap.originLoanDebt || 0);
  career.dannyDebt = roundCents(snap.dannyDebt || 0);
  career.ledgerBaseline = roundCents(snap.ledgerBaseline ?? snap.bankroll);
  career.ledgerEntries = Array.isArray(snap.ledgerEntries) ? clone(snap.ledgerEntries) : [];
  career.makeup = snap.makeup;
  career.axes = { ...snap.axes };
  career.completedStages = [...snap.completedStages];
  career.dannyMotelStaked = Boolean(snap.dannyMotelStaked);
  career.endingId = null;

  career.messages = (career.messages || []).filter(m => (getStage(m.stageId)?.order || 0) < targetOrder);
  career.paidBills = Array.isArray(snap.paidBills) ? [...snap.paidBills] : [];
  career.answeredThreads = snap.answeredThreads ? clone(snap.answeredThreads) : {};
  career.sideState = snap.sideState ? clone(snap.sideState) : {};
  career.deliveredSideIds = snap.deliveredSideIds ? clone(snap.deliveredSideIds) : {};
  career.seenScreenlife = snap.seenScreenlife ? clone(snap.seenScreenlife) : {};
  career.walletPasses = snap.walletPasses ? clone(snap.walletPasses) : {};

  for (const sid of Object.keys(career.stageResults || {})) {
    if ((getStage(sid)?.order || 0) >= targetOrder) delete career.stageResults[sid];
  }
  for (const sid of Object.keys(career.retries || {})) {
    if ((getStage(sid)?.order || 0) >= targetOrder) delete career.retries[sid];
  }
  for (const sid of Object.keys(career.scenes || {})) {
    if ((getStage(sid)?.order || 0) >= targetOrder) delete career.scenes[sid];
  }
  for (const ck of Object.keys(career.chatLog || {})) {
    const sid = ck.split('|')[0];
    if ((getStage(sid)?.order || 0) >= targetOrder) delete career.chatLog[ck];
  }
  for (const evId of Object.keys(career.triggeredPhoneEvents || {})) {
    const m = /^(?:pe-|dyn-)?(\d+-\d+)(?:[-:]|$)/.exec(evId);
    const sid = m ? m[1] : evId.split(':')[0];
    if ((getStage(sid)?.order || 0) >= targetOrder) delete career.triggeredPhoneEvents[evId];
  }
  career.reviewedHands = {};
  prepareStageArrival(career, snap.stageId);
  return true;
}

/** Resolve the 4 Grand Slam Endings based on player relationship choices across Acts 1–5. */
export function resolveEnding(career) {
  const {
    ego = 45,
    zoey = 15,
    rep = 35,
    family = 0,
    zoeyRomance = false,
    dannyBond = 1,
    soraWarmth = 0,
    coldness = 0,
    elenaRouteUnlocked = false,
  } = career?.axes || {};

  // G5-1 True Ending: Drive Away from the Noise (with Zoey along the Mojave dawn highway)
  if (zoey >= 65 && (zoeyRomance || zoey >= 72) && ego <= 60) {
    const familyBonus = family >= 2
      ? '车载屏幕忽然亮起北京老妈的视频来电，你们相视一笑按下接听，约好今年冬天一道飞回北京看雪。'
      : '副驾没有录音笔和调查卷宗，只有两杯还烫手的美式咖啡，你们相视一笑，把整座不夜城甩进后视镜。';
    return {
      id: 'true-ending-drive-away',
      title: '真结局 · 驶离喧嚣（莫哈韦晨光公路）',
      subtitle: '查士丁尼四大满贯加冕 · 与 Zoey 并肩驶向黎明',
      body: `凌晨五点，你避开马蹄铁楼下喧闹的香槟庆功宴，顺员工通道走到安静的露天停车场。Zoey 靠在那辆刚洗干净的白色旧思域车门边，风衣领口沾着沙漠清晨的凉气。${familyBonus}`,
    };
  }

  // G5-2 Lone Cold Peak (EGO >= 65: Cold Grandmaster vs Shadow Tyrant)
  if (ego >= 65) {
    const clean = rep >= 55;
    return {
      id: 'lone-summit',
      title: clean ? '终章 · 孤高寒峰（冷血宗师）' : '终章 · 孤高寒峰（暗影暴君）',
      subtitle: 'WSOP 主赛金手链加冕 · 四大满贯独行者',
      body: '关掉全部祝贺短信，你独自乘电梯回到顶层套房落地窗前俯瞰莫哈韦沙漠日出。当年在南湾雨夜里怕摔碎的年轻人，终于把自己锻造成了牌坛最高、最冷的一座山峰。',
    };
  }

  // G5-3 Across the Pacific Homecoming (FAMILY >= 2)
  if (family >= 2 && zoey < 65) {
    return {
      id: 'homecoming-beijing',
      title: '终章 · 越洋归家（洗尽铅华）',
      subtitle: '世界冠军金手链 · 卸下盔甲做回陈廷',
      body: '你在沙漠晨风里拨通了北京的视频电话。镜头那头老妈又哭又笑，老陈头摘下老花镜偷偷抹了把眼角。你举起腕上的金手链订下回京机票——属于查士丁尼的仗已经打赢了，该回家陪二老吃顿热饭了。',
    };
  }

  // G5-4 Clear-Eyed Allies (ZOEY >= 40 && REP >= 50)
  if (zoey >= 40 && rep >= 50) {
    return {
      id: 'allies-dawn-coffee',
      title: '终章 · 清醒独行（战友碰杯）',
      subtitle: '阳光赛场公信标杆 · 与老同学各自登顶',
      body: '清晨六点的路边咖啡馆里，你与准备赶早班机回纽约发稿的 Zoey 碰了碰纸杯。没有儿女情长的牵绊，只有生死并肩后的默契与坦荡——推开玻璃门，你们各自驶向更高的山顶。',
    };
  }

  // Legacy & Additional Grand Slam Endings
  if (elenaRouteUnlocked || (soraWarmth >= 6 && coldness <= 3)) {
    return {
      id: 'dual-monarchs-19f',
      title: '终章 · 双王共行（十九楼制冰机）',
      subtitle: '集齐现代扑克四大满贯 · 与 Sora 并肩破晓',
      body: '凌晨三点十五分，你避开楼下喧闹的庆功香槟，独自乘电梯回到 Horseshoe 十九楼。走廊尽头那台老制冰机依然嗡嗡落冰，穿浅卡其风衣的 Sora 斜靠在墙边，随手抛给你一罐镇透的冰苏打水。沙漠第一缕金光漫进走廊，下一站飞哪儿，你们一人挑一半。',
    };
  }

  if (coldness >= 4 && dannyBond <= 0) {
    return {
      id: 'lone-summit',
      title: '终章 · 查士丁尼法典（孤峰）',
      subtitle: 'WSOP 主赛金手链加冕 · 四大满贯独行者',
      body: '漫天金纸落定，连冷面的 Phil Ivey 都起身与你握手致意。你谢绝了所有夜店香槟邀约，把镶满碎钻的 WSOP 主赛金手链塞进旧双肩包内袋。清晨五点的拉斯维加斯大道空旷安静，盲注从 0 BB 重新发牌。',
    };
  }

  if (dannyBond >= 3) {
    return {
      id: 'new-peak-brothers',
      title: '终章 · 破晓归家（沙漠晨光）',
      subtitle: '世界冠军金手链 · 穿过风沙重见天日',
      body: '清晨五点走出马蹄铁赛场，你在沙漠晨风里掏出手机，大拇指终于按下了右上角那个悬了整整十八个月的视频通话键。老妈和戴着老花镜的老陈头同时挤进镜头——你举起手腕上的金手链笑道：「妈，爸，这趟远门走完了，下礼拜飞回来吃饭。」',
    };
  }

  return {
    id: 'sunlit-horizon',
    title: '终章 · 荒漠独峰（孑然传奇）',
    subtitle: '现代扑克四大满贯得主 · 合上黑色硬壳方格本',
    body: '你合上那本从阿罕布拉一楼车库带出来的黑色硬壳方格本，推开玻璃门独自迎向莫哈韦清晨滚烫的热风。比佛利半山的暴雨与廉价旅馆的霓虹早已留在身后，天地辽阔，来去自由。',
  };
}

const RANK_SLANG = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
const FRIEND_DISPLAY_NAME = { danny: 'Danny', north: 'Danny', oldRay: '老 Ray', sora: 'Sora', elena: 'Sora', arron: '老臧' };

function holeSlang(hole) {
  if (!Array.isArray(hole) || hole.length < 2) return '这手牌';
  const r1 = rankOf(hole[0]), r2 = rankOf(hole[1]);
  const hi = Math.max(r1, r2), lo = Math.min(r1, r2);
  const suited = suitOf(hole[0]) === suitOf(hole[1]);
  if (hi === lo) return hi >= 9 ? `${RANK_SLANG[hi]}${RANK_SLANG[hi]}` : `一对${RANK_SLANG[hi]}`;
  if (suited) return `${RANK_SLANG[hi]}${RANK_SLANG[lo]}同花`;
  return hi >= 11 && lo >= 9 ? `${RANK_SLANG[hi]}${RANK_SLANG[lo]}` : `${RANK_SLANG[hi]}${RANK_SLANG[lo]}杂色`;
}

function madeHandSlang(hole, board) {
  if (!Array.isArray(hole) || hole.length < 2 || !Array.isArray(board) || !board.length) return holeSlang(hole);
  const sc = scoreCards([...hole, ...board]);
  const cat = sc >> 20;
  const topNib = (sc >> 16) & 15;
  const pocket = rankOf(hole[0]) === rankOf(hole[1]) ? rankOf(hole[0]) : -1;
  const maxBoard = Math.max(...board.map(rankOf));
  if (cat === 8) return '同花顺';
  if (cat === 7) return '四条';
  if (cat === 6) return '葫芦';
  if (cat === 5) return '同花';
  if (cat === 4) return '顺子';
  if (cat === 3) return pocket === topNib ? '暗三' : '明三条';
  if (cat === 2) return '两对';
  if (cat === 1) return pocket >= 0 && pocket > maxBoard ? `超对${RANK_SLANG[pocket]}${RANK_SLANG[pocket]}` : topNib === maxBoard ? '顶对' : '一对';
  return '高牌空气';
}

export function buildFriendHandExchange(handSnapshot, friendId = 'danny', { stage = null, matchState = null, presenceState = null, career = null } = {}) {
  if (!handSnapshot?.result) return null;
  const friendName = FRIEND_DISPLAY_NAME[friendId] || normalizeContactName(friendId);
  if (career && !isContactReachable(friendName, career)) return null;
  if (presenceState?.[friendId] === 'present' || presenceState?.[friendName] === 'present') return null;
  if (stage && isPresentInScene(friendName, stage, matchState)) return null;

  const g = handSnapshot;
  const hole = g.players?.[0]?.hole || [];
  const board = g.board || [];
  const net = g.result.heroNet || 0;
  const bb = Math.max(1, g.bigBlind || 20);
  const netBB = net / bb;
  const heroActs = (g.history || []).filter(h => h.seat === 0 && ['fold', 'check', 'call', 'raise'].includes(h.type));
  const vpip = heroActs.some(h => h.type === 'call' || h.type === 'raise');
  if (!vpip && Math.abs(netBB) <= 1.5 && board.length === 0) return null;

  const raised = heroActs.filter(h => h.type === 'raise').length;
  const called = heroActs.filter(h => h.type === 'call').length;
  const folded = heroActs.some(h => h.type === 'fold');
  const lastHeroAct = heroActs.at(-1)?.type || '';
  const lastCommitStreet = [...heroActs].reverse().find(h => h.type === 'call' || h.type === 'raise')?.street || 'preflop';
  const showdown = !!g.result.showdown;

  const hSlang = holeSlang(hole);
  const mSlang = madeHandSlang(hole, board);
  const heroCat = hole.length === 2 && board.length ? (scoreCards([...hole, ...board]) >> 20) : 0;
  const pocket = hole.length === 2 && rankOf(hole[0]) === rankOf(hole[1]) ? rankOf(hole[0]) : -1;
  const maxBoard = board.length ? Math.max(...board.map(rankOf)) : -1;

  let villainSeat = -1;
  if (showdown) {
    if (net < 0) villainSeat = g.result.winners?.find(w => w.seat !== 0)?.seat ?? -1;
    else villainSeat = (g.players || []).findIndex((p, i) => i > 0 && !p.folded && p.hole?.length === 2);
  }
  if (villainSeat <= 0) {
    villainSeat = [...(g.history || [])].reverse().find(h => h.seat > 0 && ['raise', 'call', 'fold'].includes(h.type))?.seat ?? -1;
  }
  const villain = villainSeat > 0 ? g.players?.[villainSeat] : null;
  const vName = villain?.name || '对面';
  const vHole = villain?.hole || [];
  const vHandSlang = showdown && vHole.length === 2 && board.length ? madeHandSlang(vHole, board) : '真牌';

  let rivered = false, counterfeited = false;
  if (showdown && net < 0 && board.length === 5 && hole.length === 2 && vHole.length === 2 && lastCommitStreet !== 'preflop') {
    const turnHero = scoreCards([...hole, ...board.slice(0, 4)]);
    const turnVil = scoreCards([...vHole, ...board.slice(0, 4)]);
    if (turnHero > turnVil) {
      rivered = true;
      const riverRank = rankOf(board[4]);
      if ((turnHero >> 20) === 2 && board.slice(0, 4).some(c => rankOf(c) === riverRank)) counterfeited = true;
    }
  }
  let hadBigDraw = false;
  if (folded && hole.length === 2 && (board.length === 3 || board.length === 4)) {
    try { hadBigDraw = (drawInfo(hole, board, false)?.outs || 0) >= 8; } catch { hadBigDraw = false; }
  }

  let scenario = 'normal';
  let promptLabel = '跟朋友复盘刚那手';
  let heroText = `刚拿${hSlang}走了一手 还在摸这桌深浅`;

  if (counterfeited) {
    scenario = 'rivered';
    promptLabel = '吐槽两对被公对反超';
    heroText = `麻了 ${hSlang}转牌两对 河牌叠公对直接被反超`;
  } else if (rivered) {
    scenario = 'rivered';
    promptLabel = '吐槽河牌被买中反杀';
    heroText = `转牌我还死压着${vName} 河牌硬被他买中${vHandSlang}`;
  } else if (showdown && netBB <= -12 && heroCat >= 2) {
    scenario = 'cooler';
    promptLabel = `吐槽${mSlang}撞冤家牌`;
    heroText = `纯冤家牌 套池了没法走 我${mSlang}撞上${vName}的${vHandSlang}`;
  } else if (lastCommitStreet === 'preflop' && showdown && netBB <= -8) {
    scenario = 'flip_lost';
    promptLabel = '吐槽翻前跑马没跑赢';
    heroText = `${hSlang}翻前跟${vName}跑马没跑过 五张纯砖头`;
  } else if (folded && pocket >= 0 && pocket < maxBoard && heroCat <= 1) {
    scenario = 'missed_draw';
    promptLabel = '聊聊小对子没蹲到暗三';
    heroText = `${hSlang}蹲暗三没中 面太湿他砸重注只能先溜`;
  } else if (folded && hadBigDraw) {
    scenario = 'missed_draw';
    promptLabel = '吐槽强听牌死活不来';
    heroText = `${hSlang}买牌死活不发 转牌赔率不够只能盖了`;
  } else if (folded && board.length === 5 && heroCat >= 1) {
    scenario = 'good_fold';
    promptLabel = '聊聊河牌那手弃牌';
    heroText = `河牌${vName}突然超池 我这${mSlang}卡着他诈唬牌 想了想还是盖了`;
  } else if (showdown && netBB <= -8 && heroCat === 0 && lastHeroAct === 'raise') {
    scenario = 'bluff_caught';
    promptLabel = '吐槽河牌偷鸡撞枪口';
    heroText = `买牌破产河牌硬做平衡开了一枪 被${vName}硬接抓鸡了`;
  } else if (showdown && netBB <= -8 && heroCat <= 1 && lastHeroAct === 'call') {
    scenario = 'bad_call';
    promptLabel = '吐槽头铁抓鸡撞真牌';
    heroText = `以为他转牌封顶 拿${mSlang}硬抓了一把 结果人家真摸着${vHandSlang}`;
  } else if (showdown && netBB <= -8 && raised === 0 && called >= 2) {
    scenario = 'passive_loss';
    promptLabel = '聊聊被动连跟三街';
    heroText = `${hSlang}不利位置连跟三街 摊牌果然差一口`;
  } else if (!showdown && board.length >= 3 && netBB >= 6 && heroCat === 0 && raised >= 2) {
    scenario = 'bluff_won';
    promptLabel = '分享看穿封顶偷池成功';
    heroText = `看他转牌过牌范围封顶了 拿${hSlang}河牌重锤直接打盖`;
  } else if (showdown && netBB >= 14 && heroCat >= 2) {
    scenario = 'monster_won';
    promptLabel = `聊聊${mSlang}吃满价值`;
    heroText = `手气好 ${hSlang}中${mSlang} 正好撞我枪口上吃满了`;
  } else if (netBB >= 5) {
    scenario = 'value_won';
    promptLabel = '聊聊顺手抠下的价值';
    heroText = showdown
      ? `${mSlang}在防守范围上沿 顺手抠了${vName}一口薄价值`
      : `后位看死钱厚拿${hSlang}做挤压 直接收池`;
  } else if (netBB <= -4) {
    scenario = 'small_loss';
    promptLabel = '聊聊干净止损那把';
    heroText = `${hSlang}翻后范围不占优 早点弃牌省弹药了`;
  }

  const replyBank = {
    danny: {
      rivered: ['发牌员纯报复社会', '洗把脸喝口冰水 千万别下一把上头找补'],
      cooler: ['套池撞钢板神仙也没招', '翻篇翻篇 数清楚还剩几个大盲接着磨'],
      flip_lost: ['五五开跑马看天吃饭', '别因为跑输一把后面该挤压的又手软'],
      missed_draw: ['赔率不够秒弃一点毛病没有', '记下他转牌爱砸重注 下回摸暗三蹲死他'],
      good_fold: ['弃得硬气！那种线他根本凑不够诈唬组合', '省下来的跟赢回来的是一样花的美金'],
      bluff_caught: ['跟粘池老哥少讲故事 人家眼里只有自己那对牌', '下回摸真货直接满池锤他'],
      bad_call: ['害 谁还没交过两回看牌费', '摸清他河牌不爱偷就行 后面好打多了'],
      passive_loss: ['没位置连跟三街最憋屈 你一过牌就显封顶', '下回要么挑好面反加 要么早溜'],
      bluff_won: ['漂亮 专打他转牌过牌封顶的软肋', '刚偷完老实两圈 小心他挂火反扑'],
      monster_won: ['手气来了挡不住 这口水上吃得结实', '趁码厚多压中短码抢死钱'],
      value_won: ['薄价值抠得地道', '稳住这节奏继续'],
      small_loss: ['不在防守范围里秒扔就对了', '慢慢等位置'],
      normal: ['先看两圈谁爱平跟谁爱轻3bet', '有大池随时发我'],
    },
    oldRay: {
      rivered: ['河牌这张确实损 老头子看着都牙疼', '靠椅背喘两口气 别让这一手带歪后面'],
      cooler: ['两副大牌撞一块 认栽不丢人', '挨得住闷棍的人才坐得到最后'],
      flip_lost: ['抛硬币反面朝上而已', '肩膀松下来 下一手照常打'],
      missed_draw: ['没买到就收手 不跟牌桌赌气', '好牌跟班车一样 等下一趟'],
      good_fold: ['能把舍不得的牌扔进泥里 说明真成气候了', '少输一口比硬抢一口金贵'],
      bluff_caught: ['对面摆明不信邪 下次看准人再开枪', '等他觉得你松的时候拿大牌收他'],
      bad_call: ['看底牌这学费略贵啊小子', '老实人河牌推大码 十有八九真拿着货'],
      passive_loss: ['光跟着掏钱可不行 主动权全在人家手里', '拿不准宁可早撤'],
      bluff_won: ['胆子够肥 刚那枪连我都信你有暗三了', '收好码 脸上别露笑'],
      monster_won: ['痛快 该吃满的时候绝不手软', '码深了更得沉住气'],
      value_won: ['一锤一锤稳稳敲 这路子正', '长局拼的就是谁少犯浑'],
      small_loss: ['小刮小蹭不算事 脑子很清醒', '按你的步子走'],
      normal: ['先瞧瞧桌上谁最坐不住', '手稳心静比啥都强'],
    },
    sora: {
      rivered: ['刚看那张河牌掉下来我都替你屏住气了', '喝口冰水缓十秒 别急着抢回来'],
      cooler: ['撞这种冤家牌换谁都跑不掉的', '好在底子还在 慢慢来'],
      flip_lost: ['翻前五五开本来就看天意', '节奏没乱就好'],
      missed_draw: ['赔率不对果断收手很克制呀', '留着筹码等顺风牌'],
      good_fold: ['那手盖得真干脆 河牌他那尺寸太重了', '能忍住不看底牌已经赢了大半人'],
      bluff_caught: ['做平衡总有被接住的时候嘛', '正好立个松形象 下把真牌好收钱'],
      bad_call: ['是不是又算人家没几组真牌啦？', '翻篇啦 别盯着上一手看'],
      passive_loss: ['没位置一路跟确实太被动了', '下回挑顺手的位置再打'],
      bluff_won: ['刚才推筹码那一下压迫感拉满了', '不过接下来两手收着点锋芒哦'],
      monster_won: ['这口大池收下来踏实多了', '继续保持这股安静劲儿'],
      value_won: ['不声不响把薄价值拿满 真稳', '留意涨盲时间'],
      small_loss: ['小池子早点放掉很聪明', '等好位置'],
      normal: ['先摸清左右两家的脾气', '休息时走廊见'],
    },
    arron: {
      rivered: ['波动而已 只看推出去那一刻范围对不对', '归零 下一手照常'],
      cooler: ['深筹撞顶格牌是巡回赛日常', '别让上一手影响下一手的防守底线'],
      flip_lost: ['标准跑马 不用多想', '盯紧桌上短码分布'],
      missed_draw: ['赔率不够弃牌是本分', '留好后手'],
      good_fold: ['好弃牌 十万刀桌活得久全靠河牌这一下克制', '稳住'],
      bluff_caught: ['记下他的跟注线 后面把薄价值拉宽', '不用调过头'],
      bad_call: ['少打意气球 先把对手真牌组合数清', '沉住气'],
      passive_loss: ['不利位置少平跟缠打 要么反加要么早弃', '收紧一点翻前平跟'],
      bluff_won: ['正好打在他转牌封顶的七寸上', '码收整齐 别松'],
      monster_won: ['尺度很老道 价值吃干榨净了', '借大码继续压中码'],
      value_won: ['薄价值切得准', '保持专注'],
      small_loss: ['干净止损 没毛病', '等位置'],
      normal: ['高额桌拼的是谁少犯最后一个错', '平常心打'],
    },
  };

  const bankKey = friendId === 'north' ? 'danny' : (replyBank[friendId] ? friendId : 'danny');
  const beats = replyBank[bankKey][scenario] || replyBank.danny.normal;
  return { promptLabel, heroText, replyBeats: beats };
}

export function friendReviewHand(handSnapshot, friendId = 'danny', ctx = {}) {
  if (!handSnapshot?.result) return '打完一手再发我呗';
  const ex = buildFriendHandExchange(handSnapshot, friendId, { liveStats: handSnapshot.stats?.[0] || null, ...ctx });
  if (!ex) return '这把常规弃牌没啥好纠结的 稳着等位置就行';
  return ex.replyBeats.join(' ');
}
