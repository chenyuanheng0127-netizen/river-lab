// Chapter 1-2 Modular Narrative Nodes (`docs/phone_universe/00`–`05`)
// Covers: T0 Clamping & FAMILY Lock, 4 Deepening Trees, 2 Strangers, IG/Live Hooks, Mystery 4 & Mystery 1 Step 2.
// Zero Sora/Elena/Contax T2 traces, zero Act-3 spoilers in 1-2, zero duplicate SMS photo paths.

import { snapshotAxisState, collectCoreAxisDeltas, emitAxisDelta } from '../axis-events.mjs';

export const T0_AXIS_BOUNDS = {
  perNodeMin: -3,
  perNodeMax: 3,
  actMin: -4,
  actMax: 4,
  careerMin: -8,
  careerMax: 8,
  min: -4,
  max: 4,
};

export const T0_AXES = [
  'ego',
  'zoey',
  'danny',
  'rep',
  'dannyBond',
  'ajieBond',
  'zoeyBond',
  'chenBond',
  'coldness',
];

export const FAMILY_PROTECTED_AXES = new Set(['family', 'FAMILY', 'momBond', 'dadBond']);

const T0_AXIS_KEY_MAP = {
  ego: 'ego',
  EGO: 'ego',
  zoey: 'zoey',
  ZOEY: 'zoey',
  danny: 'danny',
  DANNY: 'danny',
  rep: 'rep',
  REP: 'rep',
  dannyBond: 'dannyBond',
  ajieBond: 'ajieBond',
  zoeyBond: 'zoeyBond',
  chenBond: 'chenBond',
  coldness: 'coldness',
  COLDNESS: 'coldness',
};

const CORE_100_AXES = new Set(['ego', 'zoey', 'danny', 'rep']);

function resolveActKey(careerState, opts = {}) {
  const stageId = String(opts.stageId || careerState?.currentStageId || '1-2');
  const m = /^(\d+)-/.exec(stageId);
  return m ? m[1] : '1';
}

/**
 * Enforce Act-1..5 T0 bounds:
 *  - Per-node numeric delta clamped to [-3, +3] (unless opts.isMainlineChoice === true)
 *  - Act cumulative T0 delta clamped to [-4, +4] (tracked on careerState.t0ActTotals)
 *  - Career cumulative T0 delta clamped to [-8, +8] (tracked on careerState.t0CareerTotals)
 *  - Strictly locks FAMILY (0 delta on all non-C* nodes)
 *  - Preserves discrete boolean / string flags verbatim
 */
export function applyT0Effects(careerState, rawEffects = {}, opts = {}) {
  if (!careerState || typeof careerState !== 'object' || !rawEffects || typeof rawEffects !== 'object') {
    return {};
  }
  const axes = (careerState.axes ||= {});
  const prevAxisSnap = snapshotAxisState(axes);
  const isMainline = Boolean(opts.isMainlineChoice);
  const actKey = resolveActKey(careerState, opts);
  const actTotalsAll = (careerState.t0ActTotals ||= {});
  const actTotals = (actTotalsAll[actKey] ||= {});
  const careerTotals = (careerState.t0CareerTotals ||= {});
  const applied = {};

  for (const [rawKey, rawVal] of Object.entries(rawEffects)) {
    if (FAMILY_PROTECTED_AXES.has(rawKey)) {
      if (isMainline && rawKey === 'family' && typeof rawVal === 'number' && Number.isFinite(rawVal)) {
        const nextFam = Math.max(0, Math.min(4, Math.round((axes.family || 0) + rawVal)));
        applied.family = nextFam - (axes.family || 0);
        axes.family = nextFam;
      }
      continue;
    }

    const mappedAxis = T0_AXIS_KEY_MAP[rawKey];
    if (mappedAxis && typeof rawVal === 'number' && Number.isFinite(rawVal)) {
      if (isMainline) {
        const prev = typeof axes[mappedAxis] === 'number' ? axes[mappedAxis] : (CORE_100_AXES.has(mappedAxis) ? 40 : 0);
        const nextVal = CORE_100_AXES.has(mappedAxis)
          ? Math.max(0, Math.min(100, Math.round(prev + rawVal)))
          : prev + Math.trunc(rawVal);
        axes[mappedAxis] = nextVal;
        applied[mappedAxis] = nextVal - prev;
        continue;
      }

      const nodeClamped = Math.max(
        T0_AXIS_BOUNDS.perNodeMin,
        Math.min(T0_AXIS_BOUNDS.perNodeMax, Math.trunc(rawVal)),
      );
      if (nodeClamped === 0) continue;

      const curActSum = Number(actTotals[mappedAxis] || 0);
      const nextActSum = Math.max(
        T0_AXIS_BOUNDS.actMin,
        Math.min(T0_AXIS_BOUNDS.actMax, curActSum + nodeClamped),
      );
      let effectiveDelta = nextActSum - curActSum;

      const curCareerSum = Number(careerTotals[mappedAxis] || 0);
      const nextCareerSum = Math.max(
        T0_AXIS_BOUNDS.careerMin,
        Math.min(T0_AXIS_BOUNDS.careerMax, curCareerSum + effectiveDelta),
      );
      effectiveDelta = nextCareerSum - curCareerSum;

      actTotals[mappedAxis] = curActSum + effectiveDelta;
      careerTotals[mappedAxis] = curCareerSum + effectiveDelta;

      if (effectiveDelta !== 0) {
        const base = typeof axes[mappedAxis] === 'number'
          ? axes[mappedAxis]
          : (CORE_100_AXES.has(mappedAxis) ? 40 : 0);
        axes[mappedAxis] = CORE_100_AXES.has(mappedAxis)
          ? Math.max(0, Math.min(100, Math.round(base + effectiveDelta)))
          : base + effectiveDelta;
      }
      applied[mappedAxis] = (applied[mappedAxis] || 0) + effectiveDelta;
      continue;
    }

    if (typeof rawVal === 'boolean' || typeof rawVal === 'string') {
      axes[rawKey] = rawVal;
      applied[rawKey] = rawVal;
    } else if (typeof rawVal === 'number' && Number.isFinite(rawVal)) {
      const clampedNum = isMainline
        ? Math.trunc(rawVal)
        : Math.max(T0_AXIS_BOUNDS.perNodeMin, Math.min(T0_AXIS_BOUNDS.perNodeMax, Math.trunc(rawVal)));
      axes[rawKey] = (typeof axes[rawKey] === 'number' ? axes[rawKey] : 0) + clampedNum;
      applied[rawKey] = clampedNum;
    }
  }
  if (!opts.silentAxisWhisper) {
    const axisDeltas = collectCoreAxisDeltas(prevAxisSnap, axes, rawEffects);
    if (axisDeltas.length) emitAxisDelta(careerState, axisDeltas);
  }
  return applied;
}

// ============================================================================
// 1. Four Chapter 1-2 Deepening Free-Roam Trees (CH12_DEEPENING_TREES)
// ============================================================================

export const CH12_DEEPENING_TREES = [
  // ---- Tree Z-01: INT_ZOEY_1_2_FOEHN ----
  {
    id: 'INT_ZOEY_1_2_FOEHN',
    treeId: 'Z-01',
    from: 'Zoey',
    stageId: '1-2',
    unlockOrder: 2,
    trigger: 'night_return',
    dateLabel: '3月28日',
    clockTime: '22:48',
    timestamp: '2026-03-28 22:48 PDT',
    nyTimestamp: '2026-03-29 01:48 EDT',
    timeLabel: '3月28日 · 22:48',
    weatherHint: 'Santa Ana Winds · 湿度 11%',
    precondition: (c) => Boolean(c?.axes?.zoeyWarm || c?.axes?.originFund === 'FUND_ZOEY'),
    shelveFollowUp: {
      clockTime: '06:15',
      nyClockTime: '09:15 EDT',
      silenceType: 'unread_shelve',
      text: '昨晚熬糊涂发错窗口了，当我没打扰，祝南加晴天愉快',
      effects: { zoey: -2, ego: 2 },
    },
    backstoryDateLabel: '2023年6月14日',
    backstoryMessages: [
      { dir: 'in', text: '托运行李刚过安检' },
      { dir: 'in', text: '公寓信箱钥匙我放玄关鞋柜上了' },
      { dir: 'out', text: '嗯，刚拿到了' },
      { dir: 'out', text: '一路平安' },
    ],
    turns: [
      {
        id: 'root',
        clockTime: '22:48',
        attachment: {
          type: 'photo',
          src: 'assets/photos/zoey_ny_2am_desk_rain.jpg',
          alt: '曼哈顿百叶窗外挂着冷雨，暖黄台灯旁放着亮红灯的录音笔充电座与半杯凉茶',
        },
        beats: [
          '刚对完最后一行信源',
          '公寓破暖气片坏了一半，冻得套着羽绒背心改稿🥶',
          '看天气说LA今晚刮大妖风？院子棕榈树是不是又砸干叶子呢',
        ],
        choices: [
          {
            label: '当初是谁嫌LA一年到头一个样非去纽约过冬天的',
            sendText: '刚下楼扔垃圾被铁栏杆电了一下，当初是谁嫌LA一年到头一个样非去纽约过冬天的',
            nextId: 'A2',
            effects: { zoey: 1 },
          },
          {
            label: '一刮这破风就想起大三十月全校停电断网那晚',
            sendText: '棕榈叶掉了一院子，一刮这破风就想起大三十月北门停电断网那晚',
            nextId: 'B2',
            effects: { zoey: 1 },
          },
          {
            label: '东边风也挺大，改完早点睡',
            sendText: '东边风也挺大，改完早点睡',
            nextId: 'C2',
            effects: { ego: 1 },
          },
          {
            label: '先不回了，锁屏睡觉吧',
            sendText: '',
            silenceType: 'unread_shelve',
            nextId: 'C_SHELVE',
            effects: { coldness: 1 },
          },
        ],
      },
      // Branch A: NY broken radiator vs LA dry wind
      {
        id: 'A2',
        clockTime: '22:51',
        beats: [
          '闭嘴吧陈廷🙄',
          '当时脑子进水信了美剧的邪',
          '纽约三月底还跟冰窖一样，物业修暖气拖了三天没来',
        ],
        choices: [
          {
            label: '绝不能提这周都在一楼车库赢烧腊大叔的钱……拿白天大太阳气气她吧',
            sendText: '这边白天二十七度大太阳，楼下房东老头穿个背心在院子里冲地呢',
            hesitateDraft: { text: '这礼拜天天泡在一楼车库赢烧腊大叔的钱没顾上看天气', holdMs: 1400 },
            nextId: 'A3_1',
            effects: { zoey: 2, ego: -2, zoeyNyVsLa: true, zoeyBond: 1 },
          },
          {
            label: '嘴上嫌LA俗，结果半夜在曼哈顿老破小冻得缩脖子改稿',
            sendText: '嘴上嫌LA俗，结果半夜在曼哈顿老破小冻得缩脖子改稿',
            nextId: 'A3_2',
            effects: { zoey: 2, ego: 1, zoeyNyVsLa: true, zoeyBond: 1 },
          },
        ],
      },
      {
        id: 'A3_1',
        clockTime: '22:53',
        beats: [
          '拉黑了再见',
          '不过LA刮干风容易流鼻血，你以前半夜老找纸巾，屋里放杯水没',
        ],
        choices: [
          {
            label: '三年了她居然还记得我刮干风流鼻血这毛病……',
            sendText: '桌角放了，比你们曼哈顿百年老破小强点',
            nextId: 'A4_1',
          },
        ],
      },
      {
        id: 'A4_1',
        clockTime: '22:55',
        beats: [
          '嘴硬吧你就，我钻被窝开电热毯去了',
          '明早八点还有选题会，睡了',
        ],
        choices: [
          {
            label: '嗯，早点睡，晚安',
            sendText: '嗯，早点睡，晚安',
            replyBeats: ['晚安'],
            endChat: true,
          },
        ],
      },
      {
        id: 'A3_2',
        clockTime: '22:53',
        beats: [
          '你是不是三天没跟人斗嘴手痒？',
          '纽约冷归冷好歹四季分明，不像LA头顶永远一排棕榈树',
        ],
        choices: [
          {
            label: '望着窗外这排棕榈树……白花花的太阳确实藏不住穷相',
            sendText: '那倒是，阿罕布拉这太阳白花花的，藏不住穷相',
            nextId: 'A4_2',
          },
        ],
      },
      {
        id: 'A4_2',
        clockTime: '22:55',
        beats: [
          '知道藏不住就少熬夜',
          '困得眼皮打架了，滚去睡了',
        ],
        choices: [
          {
            label: '早点睡，晚安',
            sendText: '早点睡，晚安',
            endChat: true,
          },
        ],
      },
      // Branch B: USC Blackout & CVS Haagen-Dazs
      {
        id: 'B2',
        clockTime: '22:51',
        beats: [
          '哈哈哈哈那晚绝了！！',
          '整条街黑得像鬼片，你作业没存上脸比锅底还黑',
          '硬拉着我在图书馆侧门铁梯上蹭手机热点',
        ],
        choices: [
          {
            label: '我热点刚连上三秒，某人拔我充电宝去拍街对面救火车闪红灯',
            sendText: '我热点刚连上三秒，某人拔我充电宝去拍街对面救火车闪红灯',
            nextId: 'B3_1',
            effects: { zoey: 2, ego: -1, zoeyBlackoutMemo: true, zoeyBond: 1 },
          },
          {
            label: '你还拉我去北门CVS买蜡烛，结果店员把哈根达斯全打三折清仓',
            sendText: '你还拉我去北门CVS买蜡烛，结果店员怕冰柜断电把哈根达斯全打三折清仓',
            nextId: 'B3_2',
            effects: { zoey: 2, ego: -2, zoeyBlackoutTalk: true, zoeyBond: 1 },
          },
        ],
      },
      {
        id: 'B3_1',
        clockTime: '22:53',
        beats: [
          '胡说八道，我明明给你留了5%的电够敲git push了！',
          '不过那篇停电作业真拿了A，结尾蹲铁梯盲敲键盘的男生就是拿你凑字数🙂',
        ],
        choices: [
          {
            label: '肖像权出场费记账上，以后碰面折成冰美式',
            sendText: '肖像权出场费记账上，以后碰面折成冰美式',
            replyBeats: ['美得你，顶多请你喝便利店美式', '困死了睡了'],
            endChat: true,
          },
        ],
      },
      {
        id: 'B3_2',
        clockTime: '22:53',
        beats: [
          '对！！咱俩蹲图书馆台阶挖完一整桶草莓味的🙂',
          '第二天你嗓子哑得跟破锣一样，现在学校北门那排店全拆平盖公寓了',
        ],
        choices: [
          {
            label: '那是被风吹哑的，跟冰淇淋没关系，睡吧',
            sendText: '那是被风吹哑的，跟冰淇淋没关系，睡吧',
            replyBeats: ['死鸭子嘴硬三年不改', '睡了啊晚安'],
            endChat: true,
          },
        ],
      },
      // Branch C: Polite wind / Shelve
      {
        id: 'C2',
        clockTime: '22:51',
        beats: ['嗯，电脑刚合上，晚安'],
        choices: [
          {
            label: '晚安',
            sendText: '晚安',
            endChat: true,
          },
        ],
      },
      {
        id: 'C_SHELVE',
        clockTime: '06:15',
        silenceType: 'unread_shelve',
        effects: { zoey: -2, ego: 2 },
        beats: ['昨晚熬糊涂发错窗口了，当我没打扰，祝南加晴天愉快'],
        choices: [
          {
            label: '早安，昨晚睡太死没看见',
            sendText: '早安，昨晚睡太死没看见',
            endChat: true,
          },
        ],
      },
    ],
  },

  // ---- Tree DANNY-03: CloudOps Agent & LA Cardroom Lore ----
  {
    id: 'TREE-DANNY-03',
    treeId: 'DANNY-03',
    from: 'Danny',
    stageId: '1-2',
    unlockOrder: 2,
    trigger: 'night_return',
    dateLabel: '3月26日',
    clockTime: '23:15',
    timestamp: '2026-03-26 23:15 PDT',
    timeLabel: '3月26日 · 23:15',
    precondition: (c) => Boolean(c?.axes?.dannyAgentMode || c?.seenScreenlife?.sl_1_2_s4a_script_repay),
    turns: [
      {
        id: 'root',
        clockTime: '23:15',
        beatsByAgentMode: {
          confirm_required: [
            '兄弟，你挂那个AWS巡检Agent神了！！🔥',
            '刚医院半夜更新呼吸机滤芯询价，30秒就推三行摘要到手机上',
            '就是最后还得我伸手指点一下审批确认提交报价',
          ],
          full_auto: [
            '兄弟受我一拜！！🫡',
            '刚医院半夜发呼吸机滤芯询价，全自动Bot 0.8秒算完折扣直接秒回了！！',
          ],
        },
        beats: [
          '兄弟，你挂那个AWS巡检Agent神了！！🔥',
          '刚医院半夜更新呼吸机滤芯询价，30秒就推三行摘要到手机上',
          '就是最后还得我伸手指点一下审批确认提交报价',
        ],
        choices: [
          {
            label: '别高兴太早，机器替你干了脏活，省出来的时间准备干嘛？',
            sendText: '别高兴太早，机器替你干了脏活，省出来的时间准备干嘛？',
            nextId: 'A2',
          },
          {
            label: '公司内网登录和威尼斯办公室门禁刷卡，脚本可替不了你',
            sendText: '采购网API只抓公开页，公司内网Okta登录和威尼斯办公室Badge门禁刷卡它是替不了你的',
            nextId: 'B2',
          },
          {
            label: '服务器账单每月十二刀，记得拿Savoy海南鸡饭抵',
            sendText: '服务器账单每月十二刀，记得拿Savoy海南鸡饭抵',
            nextId: 'C2',
          },
        ],
      },
      // Branch A
      {
        id: 'A2',
        clockTime: '23:17',
        beats: [
          '干嘛？当然是带你去东边Commerce打五块钱一颗的明黄色筹码啊！！',
          '周叔刚在楼下倒茶渣还直叹气，说再让你在一楼打下去，陈叔换双门烤炉的钱都要姓陈名廷了💀',
        ],
        choices: [
          {
            label: '周叔车库不抽水，外面正规牌室每锅固定抽7刀，小底池纯给赌场打工',
            sendText: '周叔车库是不抽水的熟人局，外面正规牌室每锅固定抽$7 Flat Drop水钱，小底池纯给赌场打工',
            nextId: 'A3_1',
          },
          {
            label: '先把你那份本职工作捂稳了，打牌没有旱涝保收的底薪',
            sendText: '先把你那份本职工作捂稳了，打牌没有旱涝保收的底薪，波动起来睡不着觉',
            nextId: 'A3_2',
          },
        ],
      },
      {
        id: 'A3_1',
        clockTime: '23:19',
        beats: ['所以LA正规场1/2和2/3买入锁死一两百刀根本没法打，真挣钱必须上5/5黄筹码主战场！'],
        choices: [
          {
            label: '一小时三十手就是两百一十刀水钱，没纪律乱入池三个月就被磨干',
            sendText: '一小时三十手就是两百一十刀水钱，没纪律乱入池三个月就会被抽水磨干',
            replyBeats: ['妥🫡听你算账比看风控报表还醒脑，周末带你去薅老墨包工头羊毛！'],
            effects: { rep: 2, ego: -1, laCardroomLore: true },
            endChat: true,
          },
          {
            label: '行，小级别纯给赌场交租，要上就直接打有效筹码够深的5/5黄码桌',
            sendText: '行，小级别纯给赌场交租，要上就直接打有效筹码够深的5/5黄码桌',
            nextId: 'A4_1B',
            effects: { ego: 2, danny: 2, dannyBond: 1, laCardroomLore: true },
          },
        ],
      },
      {
        id: 'A4_1B',
        clockTime: '23:21',
        attachment: {
          type: 'photo',
          src: 'assets/photos/danny_commerce_card_worn.jpg',
          alt: '磨毛边的暗红 THE COMMERCE CASINO 会员卡',
        },
        beats: ['痛快！礼拜六带你去两百四十张桌子全开的大厅见真章🔥'],
        choices: [
          {
            label: '先把这几天账算清，周六见',
            sendText: '先把这几天账算清，周六见',
            endChat: true,
          },
        ],
      },
      {
        id: 'A3_2',
        clockTime: '23:19',
        beats: ['安啦，MedLine那种老牌医疗器械厂跟养老院似的，只要医院询价单没漏没人管我'],
        choices: [
          {
            label: '越是养老院换新VP清洗冗员的时候越不讲情面',
            sendText: '越是养老院换新VP清洗冗员的时候越不讲情面',
            replyBeats: ['呸呸呸别拿你南湾那套晦气吓唬我😂我这铁饭碗稳着呢！'],
            effects: { rep: 2 },
            endChat: true,
          },
          {
            label: '你自己心里有数就行，别把主业玩脱了',
            sendText: '你自己心里有数就行，别把主业玩脱了',
            replyBeats: ['放心，哥心里有谱，睡了！'],
            effects: { danny: 1 },
            endChat: true,
          },
        ],
      },
      // Branch B: Okta & Badge Swipe
      {
        id: 'B2',
        clockTime: '23:18',
        beatsByAgentMode: {
          confirm_required: ['切，我每天早上蹲马桶点一下确认按钮顺手扫眼企业邮箱不就完了，威尼斯海边来回堵车两小时谁去谁冤大头'],
          full_auto: ['连报价都全自动秒回了，威尼斯那破办公室又不强制坐班，去一趟油钱都十五刀'],
        },
        beats: ['切，我每天早上点一下确认顺手看眼邮箱不就完了，威尼斯来回堵车两小时谁去谁冤大头'],
        choices: [
          {
            label: '现在后台都在抓Badge门禁刷卡记录，连续四周零记录直接进HR红名单',
            sendText: '现在公司后台都在抓Badge门禁刷卡记录，连续四周零记录直接进HR红名单',
            nextId: 'B3_1',
          },
          {
            label: '半夜三点0.8秒秒回询价，正常活人不用睡觉？后台给你加个随机延迟吧',
            sendText: '半夜三点0.8秒秒回询价，正常活人不用睡觉？后台给你加个随机延迟吧',
            nextId: 'B3_2',
          },
        ],
      },
      {
        id: 'B3_1',
        clockTime: '23:20',
        beats: ['卧槽真的假的？？我们组住尔湾那个老印也俩礼拜才露一回面啊'],
        choices: [
          {
            label: '俩礼拜去一回叫低频，整月零记录叫旷工，礼拜一老老实实去海边刷下卡',
            sendText: '俩礼拜去一回叫低频，整月零记录叫旷工，礼拜一老老实实去海边刷下卡',
            replyBeats: ['得令🫡礼拜一早高峰后我就去威尼斯买杯咖啡顺便刷一下门禁！'],
            effects: { rep: 2, danny: -1, c21_warned_badge_swipe: true },
            endChat: true,
          },
          {
            label: '话放这了，工牌挂绳别落灰就行',
            sendText: '话放这了，工牌挂绳别落灰就行',
            replyBeats: ['知道啦，工牌就挂我车后视镜上呢，跑不了！'],
            effects: { ego: 1, c21_warned_badge_swipe: true },
            endChat: true,
          },
        ],
      },
      {
        id: 'B3_2',
        clockTime: '23:20',
        beats: ['哈哈哈哈医院采购科大妈只会夸我半夜三点还在岗敬业！！'],
        choices: [
          {
            label: '合规审计一看响应时间戳方差为零就知道是脚本，后台给你加个随机延迟',
            sendText: '合规审计一看响应时间戳方差为零就知道是脚本，我后台给你加个随机延迟窗口',
            replyBeats: ['还得是你周到，售后五星好评🙏'],
            effects: { rep: 2, ego: -1 },
            endChat: true,
          },
          {
            label: '随你，反正跑在外部独立云实例上查不到我头上',
            sendText: '随你，反正跑在外部独立云实例上查不到我头上',
            replyBeats: ['放一万个心，我们IT连打印机卡纸都修不明白，睡了！'],
            effects: { ego: 2, rep: -2, c21_full_ghost_ops: true },
            endChat: true,
          },
        ],
      },
      // Branch C: $12 AWS bill vs Savoy Chicken
      {
        id: 'C2',
        clockTime: '23:18',
        beats: ['瞧不起谁呢！礼拜六中午山谷大道夏蕙西餐Savoy，去骨海南鸡配鸡油饭管够！'],
        choices: [
          {
            label: '夏蕙门口贴着大红纸CASH ONLY，兜里备好零钞别到时候刷不了卡',
            sendText: '夏蕙门口贴着大红纸CASH ONLY，兜里备好零钞别到时候刷不了卡',
            nextId: 'C3_1',
          },
          {
            label: '姜葱蓉多要一碟，鸡皮归你，鸡胸肉归我',
            sendText: '姜葱蓉多要一碟，鸡皮归你，鸡胸肉归我',
            nextId: 'C3_2',
          },
        ],
      },
      {
        id: 'C3_1',
        clockTime: '23:19',
        beats: ['笑话！！哥皮夹子里常备两百刀现钞好吗，吃顿二十几块的简餐还能露怯？'],
        choices: [
          {
            label: '行，礼拜六中午十二点半看你表演',
            sendText: '行，礼拜六中午十二点半看你表演',
            replyBeats: ['包在哥身上！谁抢着买单谁孙子啊，睡了！'],
            effects: { danny: 1 },
            endChat: true,
          },
          {
            label: '你这礼拜下午老溜去东边打牌，现钞还在不在皮夹里两说',
            sendText: '你这礼拜下午老溜去东边打牌，现钞还在不在皮夹里两说',
            replyBeats: ['少咒我，礼拜六中午不见不散！'],
            effects: { rep: 1, ego: 1 },
            endChat: true,
          },
        ],
      },
      {
        id: 'C3_2',
        clockTime: '23:19',
        beats: ['吃海南鸡饭剥鸡皮？？跟广东人说这话会被陈叔拿斩骨刀追三条街的💀'],
        choices: [
          {
            label: '所以我才把鸡皮全留给你',
            sendText: '所以我才把鸡皮全留给你',
            replyBeats: ['行行行鸡皮鸡油饭全归我，礼拜六见！'],
            effects: { danny: 2 },
            endChat: true,
          },
          {
            label: '控碳水脑子清醒，以后打十小时长局你就懂了',
            sendText: '控碳水脑子清醒，以后打十小时长局你就懂了',
            replyBeats: ['服了你这自律狂魔，礼拜六见！'],
            effects: { ego: 1, rep: 1 },
            endChat: true,
          },
        ],
      },
    ],
  },

  // ---- Tree SGV-01: Uncle Chen 688 Roast Duck (Short Cantonese Handwritten SMS) ----
  {
    id: 'TREE-SGV-01',
    treeId: 'TREE-SGV-01',
    from: '烧腊陈叔',
    number: '+1 626-555-0688',
    stageId: '1-2',
    unlockOrder: 2,
    trigger: 'night_return',
    dateLabel: '3月24日',
    clockTime: '16:40',
    timestamp: '2026-03-24 16:40 PDT',
    timeLabel: '3月24日 · 16:40',
    precondition: (c) => c?.axes?.uncleChenCleared !== false && Boolean(c?.axes?.uncleChenCleared || (c?.axes?.ch12BustoutDone && Number(c?.bankroll ?? 0) >= 1000)),
    turns: [
      {
        id: 'root',
        clockTime: '16:40',
        attachment: {
          type: 'photo',
          src: 'assets/photos/uncle_chen_space_roaster_ducks.jpg',
          alt: '不锈钢挂钩上一排刚出太空炉、枣红油亮的明炉烧鸭',
        },
        beats: [
          '阿廷，寻晚三枪清晒阿叔堆码，服晒你台硅谷电脑👍',
          '啱出炉留咗只靓烧鸭左髀同燶边叉烧头，行过六八八入嚟拎啦，唔收钱！',
        ],
        choices: [
          {
            label: '前两晚刚赢了人家大几百，哪好意思白拿这只烧鸭髀',
            sendText: '无功不受禄，前两晚在周叔车库刚赢了您大几百，五点半过去找您买盒双拼',
            nextId: 'A2',
          },
          {
            label: '这炉烧鸭皮色火候绝了，您掌炉三十年准头，怎么一上桌见6和8就刹不住车？',
            sendText: '这炉烧鸭皮色火候绝了，您掌炉三十年准头，怎么一上桌见6和8就刹不住车？',
            nextId: 'B2',
          },
          {
            label: '多谢陈叔，我跟Danny十分钟过去，顺手带两罐冰镇青啤',
            sendText: '多谢陈叔，我跟Danny十分钟过去，顺手带两罐冰镇青啤',
            nextId: 'C2',
          },
        ],
      },
      // Branch A
      {
        id: 'A2',
        clockTime: '16:42',
        beats: [
          '买乜鬼，直接入嚟拎盒饭走！',
          '上礼拜阿叔八六河牌咬烂你对A，你一声唔吭上楼，隔晚带齐码杀翻落嚟，够硬净👍',
        ],
        choices: [
          {
            label: '说实话那晚回楼上卡里只剩二十三块二，硬撑着没在桌上露相而已',
            sendText: '说实话那晚回楼上卡里只剩二十三块二，硬撑着没在桌上露相而已',
            nextId: 'A3_1',
          },
          {
            label: '周叔车库规矩干净，愿赌服输现钞当面清，打着痛快',
            sendText: '周叔车库规矩干净，愿赌服输现钞当面清，打着痛快',
            nextId: 'A3_2',
          },
        ],
      },
      {
        id: 'A3_1',
        clockTime: '16:45',
        beats: [
          '廿三蚊怕乜！九二年我落脚蒙市成副身家得四十七蚊同两把斩骨刀',
          '有手艺有胆色，廿三蚊够翻身有突啦！',
        ],
        choices: [
          {
            label: '四十七块和两把斩骨刀……老爷子这话听得人心里真敞亮',
            sendText: '听完您九二年四十七块闯出来的事，心里敞亮多了',
            nextId: 'A4_1',
          },
        ],
      },
      {
        id: 'A4_1',
        clockTime: '16:47',
        beats: [
          '铺头台旧炉烧咗十八年，年尾换新双门太空炉请你试头炉鸭！',
        ],
        choices: [
          {
            label: '一言为定陈叔，十分钟到铺头拎鸭腿',
            sendText: '一言为定陈叔，十分钟到铺头拎鸭腿',
            effects: { rep: 2, ego: -2, chenBond: 1, chen_roast_duck_bond: true },
            endChat: true,
          },
        ],
      },
      {
        id: 'A3_2',
        clockTime: '16:45',
        beats: [
          '系㗎，十一点半落闸现钞清，街坊玩牌最紧要干手净脚🤝',
        ],
        choices: [
          {
            label: '五点半准时到铺头，谢陈叔阿婶',
            sendText: '五点半准时到铺头，谢陈叔阿婶',
            replyBeats: ['快啲落嚟，冻咗唔好食！'],
            effects: { rep: 2, ego: -1, chenBond: 1, chen_roast_duck_bond: true },
            endChat: true,
          },
        ],
      },
      // Branch B
      {
        id: 'B2',
        clockTime: '16:42',
        beats: [
          '哈哈改唔到㗎啦，六八八发财门牌嚟㗎💰',
          '烧鸭就唔同，头十分钟猛火逼油，后廿分钟文火收干，心急开炉成炉鸭皮缩晒水！',
        ],
        choices: [
          {
            label: '打牌也是一个理，翻前选牌挂皮水，河牌沉住气不乱开炉',
            sendText: '打牌也是一个理，翻前选牌挂皮水，河牌沉住气不乱开炉',
            replyBeats: ['叻仔！下回烧腊档挂块牌写德扑明炉鸭😂快啲落嚟拎啦！'],
            effects: { rep: 1, ego: -1, chenBond: 1, chen_roast_duck_bond: true },
            endChat: true,
          },
          {
            label: '那您怎么一摸到8和6就把文火收干全忘光了？',
            sendText: '那您怎么一摸到8和6就把文火收干全忘光了？',
            nextId: 'B3_2',
          },
        ],
      },
      {
        id: 'B3_2',
        clockTime: '16:45',
        beats: [
          '阿叔日头斩十个钟烧味，夜晚落车库系买开心㗎嘛！',
          '你去出面大赌场就唔同，人哋系买你条命，记紧睇准火候先落刀啊！',
        ],
        choices: [
          {
            label: '“睇准火候先落刀”……记下老爷子这句提点',
            sendText: '记在心里了陈叔，多谢提点，这就过来',
            effects: { rep: 2, ego: -2, chenBond: 1, chen_roast_duck_bond: true },
            endChat: true,
          },
        ],
      },
      // Branch C
      {
        id: 'C2',
        clockTime: '16:42',
        beats: ['带乜鬼啤酒啊，铺头雪柜大把冻柠茶！'],
        choices: [
          {
            label: '阿婶留的叉烧头太香，白拿不好意思',
            sendText: '阿婶留的叉烧头太香，白拿不好意思',
            replyBeats: ['阿婶话你斯文后生仔唔饮酒唔讲粗口，抵你赢钱🤝趁热落嚟拎！'],
            effects: { rep: 2, ego: -1, chenBond: 1, chen_roast_duck_bond: true },
            endChat: true,
          },
          {
            label: '正好请教陈叔，昨晚那手河牌您怎么猜出我真是葫芦的？',
            sendText: '正好请教陈叔，昨晚那手河牌您怎么猜出我真是葫芦的？',
            replyBeats: ['你摸到真大牌会低头望一眼只黑皮簿仔啰！快啲过嚟啦！'],
            effects: { rep: 1, ego: -2, chenBond: 1, chen_roast_duck_bond: true },
            endChat: true,
          },
        ],
      },
    ],
  },

  // ---- Tree 1.1: 阿杰 H-1B Day 38 & NVDA 0DTE ----
  {
    id: 'peer_ajie_grace_period_and_nvda',
    treeId: '1.1',
    from: '阿杰',
    stageId: '1-2',
    unlockOrder: 2,
    trigger: 'night_return',
    dateLabel: '3月26日',
    clockTime: '23:18',
    timestamp: '2026-03-26 23:18 PDT',
    timeLabel: '3月26日 · 23:18',
    precondition: (c) => Boolean(c?.completedStages?.includes('1-1')),
    shelveFollowUp: {
      clockTime: '08:12',
      silenceType: 'read_no_reply',
      readAt: '23:21',
      text: '哈哈没事，你肯定忙着面大厂呢，我再刷两道系统设计去',
      effects: { ego: 1 },
    },
    turns: [
      {
        id: 'root',
        clockTime: '23:18',
        attachment: {
          type: 'photo',
          src: 'assets/photos/ajie_frozen_dumplings_cursor.jpg',
          alt: '桑尼维尔空荡荡的厨房台面，半袋冻出冰碴的水饺旁放着一台亮着 Cursor 终端的 MacBook',
        },
        beats: [
          '廷哥，还没睡吧',
          '今天倒计时第38天，下午面了家做企业Agent的A轮厂🫠',
          '面试官直接把题粘进Coding Agent跑了一遍，让我跟AI比手速',
          '差四十秒没跑赢自动补全当场拒了，说只招顶十个L4的特种兵',
        ],
        choices: [
          {
            label: '以前是我们写基础设施喂模型，现在轮到我们给模型当人肉陪练了',
            sendText: '以前是我们写基础设施喂模型，现在轮到我们给模型当人肉陪练了',
            nextId: 'A2',
          },
          {
            label: '这种拿算力刷优越感的作坊不去也罢，赔偿包到账没',
            sendText: '这种拿投资人算力刷优越感的作坊不去也罢，赔偿包到账没',
            nextId: 'B2',
          },
          {
            label: '南湾连速冻水饺看着都冷，顺五号公路下来吃六块五的明炉烧鸭',
            sendText: '南湾连速冻水饺看着都冷，顺五号公路下来吃六块五的明炉烧鸭',
            nextId: 'C2',
          },
          {
            label: '太累了，先不回了',
            sendText: '',
            silenceType: 'read_no_reply',
            nextId: 'AJIE_SILENCE',
            effects: { ego: 1 },
          },
        ],
      },
      // Branch A: Coding Agent / ICC $4,500 / I-539
      {
        id: 'A2',
        clockTime: '23:22',
        beats: [
          '太真实了！！他屏幕共享忘关侧边栏，我一眼瞥见他们用来做API防抖的开源库，置顶Contributor还是你的GitHub ID',
          '那孙子一边白嫖你两年前写的轮子，一边拿AI生成的三千行胶水代码嫌弃我们老派工程师手慢',
        ],
        choices: [
          {
            label: '胶水代码跑顺风局谁都会，等线上雪崩看他们找哪个Agent签字背锅',
            sendText: '胶水代码跑顺风局谁都会，等线上雪崩的时候看他们找哪个Agent签字背锅',
            nextId: 'A3_Tech',
          },
          {
            label: '别跟草台班子较劲了，你还剩二十二天，身份退路想好没',
            sendText: '别跟草台班子较劲了，你还剩二十二天，身份退路想好没',
            nextId: 'A3_Visa',
          },
        ],
      },
      {
        id: 'A3_Tech',
        clockTime: '23:25',
        beats: [
          '哈哈哈Mark上周也这么骂，说新接手反作弊组那帮人用大模型改风控规则，上礼拜误封三千个正常广告主一晚赔掉两百万',
          '对了廷哥，我今天被逼急了，新泽西有家印度老哥开的ICC咨询公司联系我，说先交 $4,500 “培训押金”帮我挂H-1B，工资抽成百分之三十五……你说我要不要签？',
        ],
        choices: [
          {
            label: '把那份PDF删了，去移民局官网交一份420刀的I-539转B-2合法留半年',
            sendText: '把那份PDF删了，去移民局官网交一份 $420 的I-539转B-2合法留半年，别让人拿签证捏碎脊梁骨',
            nextId: 'A4_CleanB2',
            effects: { rep: 2, ego: -1, ajieSavedFromICC: true, ajieBond: 1 },
          },
          {
            label: '把护照复印件押给外包等于交出root权限，先把桑尼维尔房租退了保现金流',
            sendText: '把护照复印件押给外包作坊等于交出root权限，先把桑尼维尔房租退了保现金流',
            replyBeats: ['对啊，我一个月三千一房租才是最大出血点，明早就找房东退租！'],
            effects: { rep: 1, ego: -1 },
            endChat: true,
          },
        ],
      },
      {
        id: 'A3_Visa',
        clockTime: '23:25',
        beats: [
          '我这两天头发一把一把掉，昨晚加了个新泽西ICC中介，说交 $4,500 押金就能挂H-1B，签两年竞业违约赔三万，工资抽走三成五',
          '看着那份英文PDF手都在抖，你在南加是怎么扛住倒计时的？',
        ],
        choices: [
          {
            label: '抽成35%还要背三万违约金，这手烂牌入池就是死路，干脆断臂离场',
            sendText: '抽成35%还要背三万违约金，这手烂牌入池就是死路，干脆断臂离场',
            nextId: 'A4_CutLoss',
            effects: { ego: 2, rep: 1, ajieReturnedHome: true },
          },
          {
            label: '我也没找下家，准备交I-539转B-2合法留半年，别给黑中介当血包',
            sendText: '我也没找下家，准备交I-539转B-2合法留半年，哪怕回国也别给黑中介当血包',
            nextId: 'A4_CleanB2',
            effects: { rep: 2, ego: -1, ajieSavedFromICC: true, ajieBond: 1 },
          },
        ],
      },
      {
        id: 'A4_CleanB2',
        clockTime: '23:29',
        beats: [
          '卧槽……还能自己网上交 $420 I-539？？律师楼张嘴就要我两千五！',
          '懂了廷哥，我现在就把那个中介拉黑，明早退掉桑尼维尔这间三千一的破公寓！欠你一顿大的🙏',
        ],
        choices: [
          {
            label: '手里留着方向盘，别被倒计时吓懵了',
            sendText: '手里留着方向盘，别被倒计时吓懵了',
            endChat: true,
          },
        ],
      },
      {
        id: 'A4_CutLoss',
        clockTime: '23:29',
        beats: [
          '……拿打牌讲道理还得是你',
          '行，不给吸血鬼送人头了，我这两天把家具挂Craigslist清掉，先回趟深圳喘口气，江湖再见兄弟',
        ],
        choices: [
          {
            label: '一路平安，回去吃顿好的',
            sendText: '一路平安，回去吃顿好的',
            endChat: true,
          },
        ],
      },
      // Branch B: $36k RSU & NVDA 0DTE -88% IV Crush
      {
        id: 'B2',
        clockTime: '23:22',
        beats: [
          '最呕血的是券商账户，3月1号的Cliff归属日，HR硬是卡在2月底把权限锁了，整整36k的RSU直接变成Forfeited',
          '越想越咽不下这口气，刚把遣散费最后两万刀转进Robinhood，准备明天全仓干周五到期NVDA 0DTE $155 Out-of-the-Money Call！',
        ],
        choices: [
          {
            label: '立刻把预埋单撤了，财报前夜IV飙到110%，做市商早把跳空写进权利金了',
            sendText: '立刻把预埋单撤了，财报前夜IV飙到110%，做市商早把跳空写进权利金了，这跟拿买饭钱去押免佣百家乐没任何区别',
            nextId: 'B3_MathStop',
          },
          {
            label: '带着怨气拿救命钱全仓赌末日期权……简直跟老头子一模一样',
            sendText: '别拿活着的救命钱去给死掉的RSU陪葬，财报开盘波动率一塌，十分钟就能亏掉九成五',
            nextId: 'B3_DadMirror',
          },
        ],
      },
      {
        id: 'B3_MathStop',
        clockTime: '23:26',
        beats: [
          '……你怎么连做市商定价都背得跟风控文档似的，可看着群里没被裁的前同事天天晒NVDA翻倍截图，真觉得自己像个傻子',
        ],
        choices: [
          {
            label: '群里永远只晒翻倍交割单，先把那两万刀提回支票户，活着比赌气重要',
            sendText: '群里永远只晒翻倍交割单，先把那两万刀提回支票户，活着比赌气重要',
            nextId: 'B4_SavedBullet',
            effects: { rep: 3, ego: -2, ajieOptionsSaved: true, ajieBond: 1 },
          },
          {
            label: '去做市商盘口送钱，不如明天拿五十刀买顿牛排犒劳自己',
            sendText: '去做市商盘口送钱，不如明天拿五十刀买顿牛排犒劳自己',
            replyBeats: ['行……听你的秒撤预埋单，我去煮碗热汤面压压惊'],
            effects: { rep: 2, ego: -1, ajieOptionsSaved: true },
            endChat: true,
          },
        ],
      },
      {
        id: 'B3_DadMirror',
        clockTime: '23:26',
        beats: ['……被你这么一骂后背真出了一层冷汗，我手指刚才真悬在Swipe Up to Submit上了'],
        choices: [
          {
            label: '真憋不住就留两百刀看做市商绞肉，剩下一万九千八立刻锁进Chase',
            sendText: '真憋不住就留两百刀看做市商绞肉，剩下一万九千八立刻锁进Chase',
            nextId: 'B4_CoffeeHedge',
            effects: { rep: 2, ego: -1, ajieOptionsSaved: true },
          },
          {
            label: '现在就把期权权限关掉，别等明早开盘手抖',
            sendText: '现在就把期权权限关掉，别等明早开盘手抖',
            replyBeats: ['关了！听廷哥一句劝省了两万刀学费！'],
            effects: { rep: 2, ego: -2, ajieOptionsSaved: true },
            endChat: true,
          },
        ],
      },
      {
        id: 'B4_SavedBullet',
        clockTime: '13:08',
        attachment: {
          type: 'photo',
          src: 'assets/photos/ajie_robinhood_cancelled.jpg',
          alt: 'Robinhood Order Cancelled · $19,840.00 Available Cash',
        },
        beats: [
          '撤了撤了！！听廷哥的，乖乖滚去睡了',
          '[次日 13:08 PDT] 廷哥你是神仙吧！！NVDA财报后先涨后横盘，今天周五末日Call开盘暴跌-88% IV crush！！我昨晚要是滑上去今天天台见了😭救命之恩！！',
        ],
        choices: [
          {
            label: '活着才能继续坐在桌上',
            sendText: '活着才能继续坐在桌上',
            endChat: true,
          },
        ],
      },
      {
        id: 'B4_CoffeeHedge',
        clockTime: '23:29',
        beats: ['行！就留一百八十刀买张彩票，剩下的全转回Chase了！'],
        choices: [
          {
            label: '去煮宵夜早点睡',
            sendText: '去煮宵夜早点睡',
            endChat: true,
          },
        ],
      },
      // Branch C: $23.20 & Black Notebook
      {
        id: 'C2',
        clockTime: '23:22',
        beats: [
          '噗，你在洛杉矶待一个月口气怎么跟广东老街坊似的',
          '我这礼拜在Sunnyvale连去大华超市都不敢抬头，前天撞见隔壁组没被裁的师兄，结账我偷偷把牛小排塞回冷柜换了打折鸡腿，在湾区没了工牌连呼吸都像在偷氧气',
        ],
        choices: [
          {
            label: '南湾只有一种计分板，来南加看看，烧腊阿叔和牌室老头没人管你L几',
            sendText: '南湾只有一种计分板，来南加看看，烧腊阿叔和牌室老头没人管你L几',
            nextId: 'C3_Scoreboard',
          },
          {
            label: '打折鸡腿算啥，我上周五卡里最低剩过$23.20，第二天照样在二楼阳台吹风',
            sendText: '打折鸡腿算啥，我上周五卡里最低剩过$23.20，第二天照样在二楼阳台吹风',
            nextId: 'C3_TwentyThree',
          },
        ],
      },
      {
        id: 'C3_Scoreboard',
        clockTime: '23:25',
        beats: ['？等等，凌晨牌室数筹码的老头？上次你在车库说搓一块两块塑料码，该不会真打进正规赌场了吧？？'],
        choices: [
          {
            label: '没改行，换张桌子盯对手下注范围和破绽而已，比写周报痛快',
            sendText: '没改行，换张桌子盯对手下注范围和破绽而已，比写周报痛快',
            nextId: 'C4_TableCode',
            effects: { ego: 2, rep: 1, ajieKnowsPoker: true },
          },
          {
            label: '去本地平民牌室见见世面，比闷在家里刷绿框领英强',
            sendText: '去本地平民牌室见见世面，比闷在家里刷绿框领英强',
            replyBeats: ['哈哈等我退完租下来当面观战！'],
            effects: { ego: 1, rep: 1 },
            endChat: true,
          },
        ],
      },
      {
        id: 'C3_TwentyThree',
        clockTime: '23:25',
        beats: ['二十三块二？？？你堂堂前组核心骨干混到二十三块二还能笑出来？？老实交待你在LA捣鼓什么野生路子呢'],
        choices: [
          {
            label: '混口海南鸡饭钱，哪天在南湾闷不住随时踩油门顺五号公路下来',
            sendText: '混口海南鸡饭钱，不值一提，哪天在南湾闷不住随时踩油门顺五号公路下来',
            replyBeats: ['哈哈一言为定，突然没那么焦虑了，我先煮冻水饺去，晚安廷哥'],
            effects: { ego: -1, rep: 2 },
            endChat: true,
          },
          {
            label: '先不投了，靠一本三块五的方格本在常规桌抓对手范围破绽攒点子弹',
            sendText: '先不投了，大厂HC全冻着，靠一本三块五的方格本在常规桌抓对手范围破绽攒点子弹',
            nextId: 'C4_TableCode',
            effects: { ego: -1, rep: 2, ajieKnowsPoker: true },
          },
        ],
      },
      {
        id: 'C4_TableCode',
        clockTime: '23:29',
        attachment: {
          type: 'photo',
          src: 'assets/photos/justin_notebook_wanglaoji.jpg',
          alt: '黑色硬壳方格本翻开的一角记着对手下注范围与习惯批注，旁边放着红罐王老吉',
        },
        beats: [
          '我操……这字迹这范围复盘，味儿太冲了🔥',
          '行，保密！等哪天你在电视直播桌上把华尔街那帮人清光了，记得让师弟吹一辈子牛逼！',
        ],
        choices: [
          {
            label: '少胡思乱想，煮水饺吃吧',
            sendText: '少胡思乱想，煮水饺吃吧',
            endChat: true,
          },
        ],
      },
      {
        id: 'AJIE_SILENCE',
        clockTime: '08:12',
        silenceType: 'read_no_reply',
        beats: ['哈哈没事，你肯定忙着面大厂呢，我再刷两道系统设计去'],
        choices: [
          {
            label: '昨晚没看手机，加油兄弟，有事随时吱声',
            sendText: '昨晚没看手机，加油兄弟，有事随时吱声',
            endChat: true,
          },
        ],
      },
    ],
  },
];

// ============================================================================
// 2. Two Chapter 1-2 Strangers (CH12_STRANGERS)
// ============================================================================

export const CH12_STRANGERS = [
  // ---- Encounter 2.5 (Part I): Jason SF AI Wrapper ----
  {
    id: 'encounter_2_5_part1',
    treeId: 'ENCOUNTER-2.5-P1',
    from: 'Jason',
    number: '+1 415-890-4412',
    displaySub: '+1 (415) 890-4412 · Stealth AI',
    protocol: 'imessage',
    stageId: '1-2',
    unlockOrder: 2,
    trigger: 'room_quiet',
    dateLabel: '3月19日',
    clockTime: '21:10',
    timestamp: '2026-03-19 21:10 PDT',
    timeLabel: '3月19日 · 21:10',
    precondition: (c) => Boolean(c?.completedStages?.includes('1-1') || (c?.currentStageId && c.currentStageId !== '1-1')),
    backstoryMessages: [
      {
        dir: 'in',
        text: 'Hi Justin，看过简历，本周六日先免费远程做48小时网关重构试工，通过后试用期三个月再评估是否转H-1B。',
      },
    ],
    turns: [
      {
        id: 'root',
        clockTime: '21:10',
        beats: [
          'Justin？已读四天不回？',
          '你们大厂被裁的温室工程师最大毛病就是认不清形势',
          '现在一个坑三百个H-1B抢，别等六十天归零哭着求内推',
        ],
        choices: [
          {
            label: '四十八小时重构按独立顾问市价是$9,600，先打预付款再发仓库地址',
            sendText: '四十八小时重构按独立顾问市价是$9,600，先打预付款再发仓库地址',
            replyBeats: [
              '九千六百刀？？傲慢！典型的打工仔思维！',
              '等我们下月进了YC路演高攀不起别后悔！',
            ],
            effects: { ego: 2, rep: 1, jasonWrapperMocked: true },
            endChat: true,
          },
          {
            label: '刚查了贵司Crunchbase账上总共十万刀补贴，留着交大模型API账单吧',
            sendText: '刚查了贵司Crunchbase账上总共十万刀补贴，留着交大模型API账单吧',
            replyBeats: [
              '你查我公司底细干嘛？！早期全靠算力杠杆懂不懂！',
              '等着瞧吧，没我签字你在湾区一个Offer都拿不到！',
            ],
            effects: { ego: 1, rep: 2, jasonWrapperMocked: true },
            endChat: true,
          },
        ],
      },
    ],
  },

  // ---- Encounter 2.1: Evelyn Joshua Tree Mile 114 (SMS/MMS Green) ----
  {
    id: 'encounter_2_1_evelyn',
    treeId: 'SOC_STR_EQUINOX_JOSHUA_TREE',
    from: 'Evelyn',
    number: '+1 760-555-0194',
    displaySub: '+1 (760) 555-0194 · Joshua Tree',
    protocol: 'sms',
    simLine: 'sub',
    stageId: '1-2',
    unlockOrder: 2,
    trigger: 'room_quiet',
    dateLabel: '3月20日',
    clockTime: '20:44',
    timestamp: '2026-03-20 20:44 PDT',
    timeLabel: '3月20日 · 20:44',
    backstoryMessages: [
      { dir: 'in', text: '2024年3月20日 · [彩信图片] 春分夜 29 Palms（未回）' },
      { dir: 'in', text: '2025年3月20日 · [彩信图片] Mile 114 沙漠夜空（未回）' },
    ],
    turns: [
      {
        id: 'root',
        clockTime: '20:44',
        attachment: {
          type: 'photo',
          src: 'assets/photos/equinox_joshua_tree_mile114.jpg',
          alt: '29 Palms 紫黑色春分夜空下 1998 款福特皮卡后挡板两只铝杯与 Mile 114 开花的仙人掌',
        },
        beats: [
          '又是春分了，罗伊。二月那场雨下完，114英里牌子旁边的仙人掌总算开花了。你的铝杯还搁在后挡板上。希望你开去的地方风温和些。',
        ],
        choices: [
          {
            label: '连续三年收到这位老太太发给罗伊的春分彩信了……不能再让她一直空等下去了',
            sendText: '抱歉打扰，这个号码四年前运营商重新分配给我了，前两年工作太忙没留神，114英里的仙人掌开得很好看',
            nextId: 'E1_A2',
            effects: { ego: -1 },
          },
          {
            label: '实在不忍心戳破她的念想……就让这封信有个回音吧',
            sendText: '这边的风比二月份暖和多了，仙人掌开得很好，夜里开车慢点',
            hesitateDraft: { text: '你发错人了，我不叫罗伊', holdMs: 1800 },
            nextId: 'E1_B2',
            effects: { ego: -1, zoey: 1 },
          },
          {
            label: '抱歉您发错了，这个号码几年前就已经换人使用了',
            sendText: '抱歉您发错了，这个号码几年前就已经换人使用了',
            nextId: 'E1_C2',
          },
        ],
      },
      // Branch A
      {
        id: 'E1_A2',
        clockTime: '20:50',
        beats: [
          '天哪，真对不起孩子，大晚上吓着你了吧。',
          '我叫伊芙琳，这原本是我先生罗伊用了十九年的号码。',
          '六年前他在约书亚树测绘断层时走了，后来退休金紧才把卡销了。',
          '一直以为照片只会掉进空气里，没想到对面坐着个活生生的人。',
        ],
        choices: [
          {
            label: '没吓着，我上月刚丢了南湾的工作搬来洛杉矶，今晚正好在阳台上吹风',
            sendText: '没吓着，我上月刚丢了南湾的工作搬来洛杉矶，今晚正好在阳台上吹风',
            nextId: 'E1_A3_RoadAdvice',
          },
          {
            label: '不用删联系人，以后每年春分您照常发，我替罗伊先生存着',
            sendText: '不用删联系人，以后每年春分您照常发，我替罗伊先生存着',
            nextId: 'E1_A3_Keeper',
          },
        ],
      },
      {
        id: 'E1_A3_RoadAdvice',
        clockTime: '20:54',
        beats: [
          '罗伊年轻时最讨厌五号公路，说开久了会以为这辈子只有一条道能走。',
          '他在车门贴过纸条：只要油箱还剩四分之一格，随时能拐下62号公路看野花。',
          '丢了差事不算天塌下来，南湾的雨太冷了，来南边晒太阳是对的。',
        ],
        choices: [
          {
            label: '记下114英里了，等往东闯的时候一定鸣两声笛',
            sendText: '记下114英里了，等往东闯的时候一定鸣两声笛',
            replyBeats: ['好孩子，祝你以后摸到的每一把牌都顺心，晚安。'],
            effects: { ego: -2, rep: 2, evelynEquinoxWarm: true },
            endChat: true,
          },
          {
            label: '把剩四分之一格油也能拐弯看野花记在备忘录上了，晚安女士',
            sendText: '把剩四分之一格油也能拐弯看野花记在备忘录上了，晚安女士',
            replyBeats: ['保温杯见底啦，这就发动车子了，祝你好运。'],
            effects: { ego: -2, rep: 2, evelynEquinoxWarm: true },
            endChat: true,
          },
        ],
      },
      {
        id: 'E1_A3_Keeper',
        clockTime: '20:55',
        beats: [
          '你让一个七十一岁的老太太在皮卡里擦眼泪了，孩子。',
          '罗伊每次路过州界普里姆赌场都要玩二十块二十一点，输光就出来给我买热狗。',
          '他说人活着就得接得住坏牌。',
        ],
        choices: [
          {
            label: '沙漠半夜温差大，喝完热茶早点往回开吧，晚安伊芙琳',
            sendText: '沙漠半夜温差大，喝完热茶早点往回开吧，晚安伊芙琳',
            replyBeats: ['保温杯见底啦，这就发动车子了，祝你好运。'],
            effects: { ego: -2, rep: 1, evelynEquinoxWarm: true },
            endChat: true,
          },
          {
            label: '“人活着就得接得住坏牌”……今晚听见这话真是巧了',
            sendText: '接得住坏牌，正好我今晚也需要这句话，谢谢您和罗伊',
            replyBeats: ['好孩子，祝你以后摸到的每一把牌都顺心，晚安。'],
            effects: { ego: -2, rep: 2, evelynEquinoxWarm: true },
            endChat: true,
          },
        ],
      },
      // Branch B: Poetic Silence
      {
        id: 'E1_B2',
        clockTime: '20:50',
        beats: [
          '……我就知道这个号码早换人了。罗伊打字从来不用空格，他只会发全大写字母和感叹号。',
          '但还是谢谢你没一上来就冷冰冰把我顶回来，陌生人。刚才手机震那一下，我心脏真漏跳了半拍。',
        ],
        choices: [
          {
            label: '我在阿罕布拉二楼，外面全是红尾灯看不见星星，你那张照片刚好替我补上了',
            sendText: '我在阿罕布拉的旧公寓二楼，栏杆外面全是烤鸭店和五号公路的红尾灯，一颗星星都看不见，你那张照片刚好替我补上了',
            nextId: 'E1_B3_TwoSkies',
          },
          {
            label: '后挡板上那两只铝杯磕出了不少坑，里面装的是黑咖啡吗',
            sendText: '后挡板上那两只铝杯磕出了不少坑，里面装的是黑咖啡吗',
            nextId: 'E1_B3_TinMug',
          },
        ],
      },
      {
        id: 'E1_B3_TwoSkies',
        clockTime: '20:54',
        beats: [
          '阿罕布拉！八十年代我和罗伊常去山谷大道吃五块钱一盘的牛肉炒河粉。那时候整条街还没有那么多霓虹灯。',
          '远处刚有两只郊狼叫了一声。我要把铝杯收进后座了。',
        ],
        choices: [
          {
            label: '明年春分要是还路过那块牌子，照片照常发吧，不收你漫游费',
            sendText: '明年春分要是还路过那块牌子，照片照常发吧，不收你漫游费',
            replyBeats: ['一言为定，住在阿罕布拉的年轻人。愿你今晚睡个好觉。'],
            effects: { ego: -2, zoey: 1, rep: 1, evelynPoeticSilence: true },
            endChat: true,
          },
          {
            label: '八十年代五块钱一盘的炒河粉现在涨到十四块五了，不过味道还没变',
            sendText: '八十年代五块钱一盘的炒河粉现在涨到十四块五了，不过味道还没变',
            replyBeats: ['哈哈时光飞逝啊，晚安年轻人。'],
            effects: { ego: -2, rep: 1 },
            endChat: true,
          },
        ],
      },
      {
        id: 'E1_B3_TinMug',
        clockTime: '20:54',
        beats: [
          '是加了蜂蜜的薄荷茶。九四年我们在死谷扎营被狂风吹翻了帐篷。',
          '杯底瘪印是那晚磕出来的，东西磕瘪了还能装热水，人也一样。',
        ],
        choices: [
          {
            label: '一路平安，替我向沙漠说声晚安',
            sendText: '一路平安，替我向沙漠说声晚安',
            replyBeats: ['晚安，陌生人。'],
            effects: { ego: -2, rep: 1, evelynPoeticSilence: true },
            endChat: true,
          },
          {
            label: '东西磕瘪了还能装热水……听着心里真暖和',
            sendText: '磕瘪的杯子确实耐用，我今晚也去泡杯热茶，早点休息',
            replyBeats: ['愿你今晚睡个好觉。'],
            effects: { ego: -2, zoey: 1, evelynPoeticSilence: true },
            endChat: true,
          },
        ],
      },
      // Branch C: Cold boundary
      {
        id: 'E1_C2',
        clockTime: '20:49',
        beats: ['非常抱歉打扰你的夜晚。我这就把这个号码从通讯录里删掉，不会再发来了。'],
        choices: [
          {
            label: '没关系，夜里开车注意安全',
            sendText: '没关系，夜里开车注意安全',
            replyBeats: ['谢谢。再见。'],
            effects: { ego: 2 },
            endChat: true,
          },
          {
            label: '看着她这么客气道歉，心里突然软了一下',
            sendText: '其实不用特地删，照片里的夜空很干净，回程慢点开',
            replyBeats: ['谢谢你的善意，年轻人。还是让过去的留在沙漠里吧，祝你前程似锦。'],
            effects: { rep: 1 },
            endChat: true,
          },
        ],
      },
    ],
  },
];

// ============================================================================
// 3. Chapter 1-2 Social Media & Live/IG Hooks (CH12_SOCIAL_HOOKS)
// ============================================================================

export const CH12_SOCIAL_HOOKS = {
  SOC_IG_1_2_SGV_WOKHEI: {
    id: 'SOC_IG_1_2_SGV_WOKHEI',
    handle: 'sgv.wokhei',
    name: '626 锅气夜宵志',
    bio: '山谷大道 · 最后一炉留给晚班。',
    avatar: 'assets/photos/ig_sgv_wokhei_avatar.jpg',
    location: 'Valley Blvd, Alhambra',
    timestamp: '2026-03-22 13:10 PDT',
    order: 2,
    slides: [
      { src: 'assets/photos/ig_sgv_688_roast_duck.jpg', alt: '山谷大道 688 号明炉烧鸭' },
      { src: 'assets/photos/ig_sgv_688_roast_duck.jpg', alt: '隔壁夏蕙西餐 CASH ONLY · NO VENMO NO CARD 手写牌', note: 'CASH ONLY · NO VENMO NO CARD' },
    ],
    caption: '山谷大道 688 号陈叔今天的明炉火候绝了，就是老板看起来昨晚没睡好，一边斩鸭子一边嘀咕“后生仔打牌点解滴酒唔沾似台电脑”。',
    commentPrompt: '陈叔门牌号挺旺，烧鸭更旺',
    effects: { rep: 1 },
  },
  SOC_IG_1_2_LAST_EXIT_BOOKS: {
    id: 'SOC_IG_1_2_LAST_EXIT_BOOKS',
    handle: 'last.exit.books',
    name: 'Last Exit Books',
    bio: '独立书店 · 收旧书，也收走错路的人。',
    avatar: 'assets/photos/ig_last_exit_books_avatar.jpg',
    location: 'Echo Park, Los Angeles',
    timestamp: '2026-03-27 16:20 PDT',
    order: 2,
    src: 'assets/photos/ig_books_carver_rain.jpg',
    caption: '今日橱窗：旧版侦探短篇集与东罗马史并排上架。雨刚停，二手书架补了一批新货。',
    comments: [
      { user: '@zoey.w', time: '2h', text: '以前路过银湖常进去淘旧平装本。' },
    ],
    likeEffects: { zoey: 1, ego: -1 },
  },
  SOC_IG_1_2_ZOEY: {
    id: 'SOC_IG_1_2_ZOEY',
    handle: 'zoey.w',
    name: 'Zoey Wang',
    bio: 'New York · 记者。照片按快门，稿子按截稿日期。',
    avatar: 'assets/photos/ig_zoey_avatar.jpg',
    stats: ['28', '894', '312'],
    highlights: [
      { label: 'NYC', img: 'assets/photos/ig_zoey_tv_1.jpg' },
      { label: 'Courts', img: 'assets/photos/ig_zoey_courthouse_steps.jpg' },
      { label: "USC '23", img: 'assets/photos/ig_zoey_usc_hoodie_2023.jpg' },
    ],
    stories: ['assets/photos/ig_zoey_tv.gif', 'assets/photos/ig_zoey_bar.gif', 'assets/photos/ig_zoey_hotel.gif'],
    posts: [
      { file: 'ig_zoey_tv_1', img: 'assets/photos/ig_zoey_tv_1.jpg', caption: '六点新闻。领口上的别针忘了还。', order: 1 },
      { file: 'ig_zoey_courthouse_steps', img: 'assets/photos/ig_zoey_courthouse_steps.jpg', caption: '法院台阶上，咖啡凉得比证词快。', order: 1 },
      { file: 'ig_zoey_bar_1', img: 'assets/photos/ig_zoey_bar_1.jpg', caption: 'Orchard St 屋顶收工以后，点了最便宜的那杯。', order: 2 },
      { file: 'ig_zoey_brooklyn_diner', img: 'assets/photos/ig_zoey_brooklyn_diner.jpg', caption: '布鲁克林的全天早餐。', order: 2 },
      { file: 'ig_zoey_hotel_1', img: 'assets/photos/ig_zoey_hotel_1.jpg', caption: '01:10 AM · 酒店窗外的夜班车。', order: 2 },
      { file: 'ig_zoey_newsroom_late', img: 'assets/photos/ig_zoey_newsroom_late.jpg', caption: '编辑部灯还开着。', order: 2 },
      { file: 'ig_zoey_pier_camera', img: 'assets/photos/ig_zoey_pier_camera.jpg', caption: 'Santa Monica 码头边收好相机。', order: 2 },
      { file: 'ig_zoey_usc_hoodie_2023', img: 'assets/photos/ig_zoey_usc_hoodie_2023.jpg', caption: 'Doheny 图书馆。那只缺口的红马克杯，你说毕业以后要拿回去。', order: 1, date: '2023年5月' },
    ],
  },
};

// ============================================================================
// 4. Mystery 4 (SOC_X_1_2_LAYOFF_LEAK) & Mystery 1 Step 2
// ============================================================================

export const SOC_X_1_2_LAYOFF_LEAK = {
  id: 'SOC_X_1_2_LAYOFF_LEAK',
  mysteryId: 'MYS4_LAYOFF_ACROSTIC',
  stageId: '1-2',
  timestamp: '2026-03-26 23:45 PDT',
  pingFrom: '阿杰',
  pingLines: [
    '廷哥，还没睡吧！！快上X搜 @bayarea_layoff_leak 刚转的那条匿名热帖',
    '西雅图管广告商业化那个金发VP发了六段裁员鸡汤，结果底下有个零粉丝小号 @null_pointer_409 留了一句怪话，看着像咱们4号楼内部黑话！',
  ],
  handle: 'bayarea_layoff_leak',
  replyHandle: 'null_pointer_409',
  replyHint: "Don't read the corporate lullaby. Check the minute-hand of each post, then read the first capital letter down the spine. 4th Floor breakroom remembers.",
  tweets: [
    { time: '03:04 AM', minute: '04', letter: 'S', text: 'Scaling autonomous agents requires painful pruning.' },
    { time: '03:08 AM', minute: '08', letter: 'E', text: "Efficiency isn't cruelty. It's fiduciary duty." },
    { time: '03:15 AM', minute: '15', letter: 'C', text: 'Cloud unit economics improved 38% post-restructure.' },
    { time: '03:16 AM', minute: '16', letter: 'F', text: 'Fraud-bot false positives remain within Q1 guidance.' },
    { time: '03:23 AM', minute: '23', letter: 'O', text: 'Our advertisers saw record click-through last quarter.' },
    { time: '03:42 AM', minute: '42', letter: 'I-A', text: 'Innovation never sleeps. Accountability starts at the next earnings call.' },
  ],
  acrosticSolution: 'SEC-FOIA',
  acrosticMinutes: '4-8-15-16-23-42',
  bannerPhoto: 'assets/photos/x_null_bldg4_whiteboard.jpg',
  bannerClue: 'JIRA-RISK-8841 // BOT_TRAFFIC_31%_UNBILLED',
  routes: [
    {
      id: 'A',
      key: 'whistleblowMark8841',
      label: '财报前IV飙到140%买末日Put纯属送死……得拦住阿杰，把8841哈希匿名转给林哥',
      contact: '阿杰',
      summary: 'IV 140% 财报前买末日 Put 会被 IV Crush 杀成废纸；用一次性邮箱将 JIRA-RISK-8841 冷备份哈希转交前主管 Mark Lin。',
      effects: { rep: 2, ego: -2, whistleblowMark8841: true },
    },
    {
      id: 'B',
      key: 'dadOptionTalkDeep',
      label: '带着怨气赌财报期权十赌九输……这会儿北京是下午，拿这道波动率题探探老头子口风',
      contact: '老陈头',
      clockTime: '23:56',
      bjClockTime: '周五 14:56 CST',
      summary: '老陈头秒回——方向看对也会被做市商 IV 坍缩扒层皮，父子俩隔着太平洋用盘口常识达成默契（严守 FAMILY 零改写）。',
      effects: { ego: -2, rep: 2, dadOptionTalkDeep: true },
    },
    {
      id: 'C',
      key: 'mys4_iv_crush_lesson',
      label: '硅谷高管跟牌桌老狐狸也没啥区别……关掉X，专心打好我自己的牌吧',
      contact: 'Justin',
      summary: '财报微跌 3.2% 股价跌了但开盘 IV 坍缩 -82%：“永远别去打抽水高达 80% 的外行盘口。回到你看得清对手范围的绿绒布上去。”',
      effects: { ego: 2, rep: -1, mys4_iv_crush_lesson: true },
    },
  ],
};

export const MYSTERY_1_STEP_2 = {
  id: 'SCAN_I5_WINGED_BULL',
  stageId: '1-2',
  title: '五号公路 · 翼牛石墙',
  window: ['17:15', '18:15'],
  acceptedDates: ['2026-03-28', '2026-04-04'],
  minZoom: 3.0,
  src: 'assets/photos/pz_cam_i5_assyrian_wall.jpg',
  wide: 'assets/backdrops/ch1_2_citadel_i5_drive.jpg',
  flag: 'mys1_saw_dial_760',
  dialNumber: '760-555-0198',
  notebookNote: '翼牛左翼：760-555-0198 · * PIN = TALLEST °F + FROZEN NIGHT #',
};

export const CH12_MYSTERY_THREADS = [
  {
    id: 'mystery4_ajie_ping',
    treeId: 'MYS4-PING',
    from: '阿杰',
    stageId: '1-2',
    unlockOrder: 2,
    trigger: 'night_return',
    dateLabel: '3月26日',
    clockTime: '23:45',
    timestamp: '2026-03-26 23:45 PDT',
    precondition: (c) => Boolean(c?.completedStages?.includes('1-1')),
    turns: [
      {
        id: 'root',
        clockTime: '23:45',
        beats: [
          '廷哥，还没睡吧！！快上X搜 @bayarea_layoff_leak 刚转的那条匿名热帖',
          '西雅图管广告商业化那个金发VP发了六段裁员鸡汤，结果底下有个零粉丝小号 @null_pointer_409 留了一句怪话，我怎么看怎么像咱们4号楼内部黑话！',
        ],
        choices: [
          {
            label: '看懂了，是上个月我提的8841号僵尸流量工单，别碰IV 140%的末日Put',
            sendText: '看懂了，是上个月我提的8841号僵尸流量工单，别碰IV 140%的末日Put，哈希我匿名转给Mark了',
            replyBeats: ['卧槽！！怪不得连十一天后的股票都不让你拿！成，咱听你的不送人头，交给Mark处理！'],
            condition: (c) => !c?.axes?.mys4RoutePicked,
            effects: { rep: 2, ego: -2, whistleblowMark8841: true, mys4RoutePicked: 'A', mys4_decoded_sec_foia: true, mys4_saw_risk8841: true },
            endChat: true,
          },
          {
            label: '我切去X看看那六条推文时间戳和4号楼白板',
            sendText: '我切去X看看那六条推文时间戳和4号楼白板',
            replyBeats: ['快看，顺便看下那个零粉小号主页背景图右下角！'],
            endChat: true,
          },
        ],
      },
    ],
  },
  {
    id: 'mystery4_path_b_dad',
    treeId: 'MYS4-B',
    from: '老陈头',
    stageId: '1-2',
    unlockOrder: 2,
    dateLabel: '3月26日',
    clockTime: '23:56',
    timestamp: '2026-03-26 23:56 PDT',
    protocol: 'sms',
    precondition: (c) => Boolean(c?.axes?.mys4RoutePicked === 'B' && (c?.axes?.mys4_saw_risk8841 || c?.axes?.mys4_decoded_sec_foia)),
    turns: [
      {
        id: 'root',
        clockTime: '23:56',
        beats: ['这么晚还没睡。有事说事。'],
        choices: [
          {
            label: '爸，问个盘口问题：隐含波动率飙到145%，买周五到期的虚值末日看跌期权能做吗',
            sendText: '爸，问个盘口问题：假如一家科技公司下周财报有水分，隐含波动率已经飙到145%，买周五到期的虚值末日看跌期权能做吗',
            nextId: 'D2',
          },
        ],
      },
      {
        id: 'D2',
        clockTime: '00:00',
        beats: [
          '不能碰。',
          '财报前波动率挂在天上，开盘双边坍缩，方向看对也是给做市商送钱。',
          '少沾这种一天归零的东西。',
        ],
        choices: [
          {
            label: '老头子嘴上把盘口看得比谁都透，半夜自己赌起来却一点没手软……',
            sendText: '知道了，就是替以前组里一个师弟问问，您也少熬夜盯盘',
            replyBeats: [
              '管好你自己。',
              '带着怨气下注的盘口，十把输九把。早点睡。',
            ],
            effects: { ego: -2, rep: 2, dadOptionTalkDeep: true },
            endChat: true,
          },
        ],
      },
    ],
  },
];

export const CH12_NODES = {
  deepening: CH12_DEEPENING_TREES,
  strangers: CH12_STRANGERS,
  social: CH12_SOCIAL_HOOKS,
  mystery4: SOC_X_1_2_LAYOFF_LEAK,
  mystery1Step2: MYSTERY_1_STEP_2,
  mysteryThreads: CH12_MYSTERY_THREADS,
};
