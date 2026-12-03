// Long-Form Multi-App Screen Life Choreography & Living iOS State (5-Act · 16-Stage Justinian Grand Slam Edition)
// Protagonist: Justin (Online ID: Justinian — Emperor Justinian).
// Features Searching / Modern Family style auto-timeline beats, locked-UI hotspots, TwoPlusTwo Red-Line forum threads,
// interactive Staking/Escrow signature sheets, and Full-Flow FaceTime scripts.

import { hasSoraVanished } from './state-graph.mjs';

export const OS_LIFE_STATE = {
  la_1_1_sunnyvale: {
    wallpaper: 'assets/backdrops/ch1_sunnyvale_balcony_dusk.jpg',
    topNoteTitle: '桑尼维尔后院 ADU · 随身备忘',
    topNoteSnippet: '四号楼权限已锁 · 核对遣散赔偿周数与月底退租',
    alarms: [
      { id: 'al-standup', time: '08:30', label: 'Ads Infra 晨会 Standup', repeat: '工作日', on: false },
      { id: 'al-oncall', time: '09:45', label: '集群巡检 Oncall', repeat: '周三', on: false }
    ],
    notes: [
      {
        id: 'note-la11-sv',
        title: '桑尼维尔生活与工作备忘',
        updated: '今天 18:10',
        lines: [
          { text: '年底拿完四万二受限股归属换车', crossed: true },
          { text: '找房东吴太商量下月后院一居室续租价格', crossed: false },
          { text: '核对12周底薪遣散协议与COBRA医保截止日', crossed: false }
        ]
      }
    ],
    safari: {
      autofill: [
        'H-1B 60 day grace period B-2 I-539',
        'COBRA 医保六十天追溯补缴规则'
      ],
      tabs: [
        { title: 'USCIS · Options for Nonimmigrant Workers Following Termination', url: 'uscis.gov', snippet: 'Up to 60 consecutive days of discretionary grace period to find new sponsorship...' }
      ]
    },
    mail: [
      {
        id: 'm-google',
        from: 'People Operations',
        subject: 'Notice Regarding Your Employment & SSO Access',
        time: '2月11日',
        body: 'Justin, your role in Ads Integrity Infrastructure has been eliminated. Corporate SSO and campus badge access have ended.',
        unread: false
      }
    ]
  },

  la_1_1: {
    wallpaper: 'assets/photos/sgv_99ranch_rain.jpg',
    topNoteTitle: '阿罕布拉客厅暂住与求职备忘',
    topNoteSnippet: 'H-1B 失业宽限期倒计时 · 每日海投后端基础设施岗',
    alarms: [
      { id: 'al-standup', time: '08:30', label: 'Ads Infra 晨会 Standup', repeat: '工作日', on: false },
      { id: 'al-oncall', time: '09:45', label: '集群巡检 Oncall', repeat: '周三', on: false },
      { id: 'al-leetcode', time: '10:00', label: '刷新 Workday 投递回执', repeat: '每天', on: true }
    ],
    notes: [
      {
        id: 'note-la11-1',
        title: '南下阿罕布拉随身备忘',
        updated: '周三 21:10',
        lines: [
          { text: '年底拿完四万二受限股归属换车', crossed: true },
          { text: '退掉桑尼维尔后院小屋，顺五号公路开三百四十英里投奔 Danny', crossed: true },
          { text: '六十天宽限期内严禁任何产生税表记录的兼职或网约车', crossed: false },
          { text: '已海投 94 家后端岗（勾选需雇主担保 H-1B）', crossed: false }
        ]
      },
      {
        id: 'note-la-2',
        title: 'Danny 手抄德州牌力顺序',
        updated: '周六 20:25',
        lines: [
          { text: '同花（5张同花色）＞ 顺子（5张连号）', crossed: false },
          { text: '葫芦 ＞ 同花 ＞ 顺子 ＞ 三条 ＞ 两对', crossed: false },
          { text: '街坊娱乐桌大叔拿顶对死不弃牌，少演空气诈唬，打满实牌价值', crossed: false }
        ]
      }
    ],
    safari: {
      autofill: [
        'H-1B 60 day grace period B-2 I-539',
        'COBRA 医保六十天追溯补缴规则',
        '德州扑克底池赔率与同花听牌概率'
      ],
      tabs: [
        { title: 'USCIS · Options for Nonimmigrant Workers Following Termination', url: 'uscis.gov', snippet: 'Up to 60 consecutive days of discretionary grace period to find new sponsorship...' },
        { title: 'Texas Holdem Hand Rankings & Pot Odds Chart', url: 'upswingpoker.com', snippet: 'Flush beats Straight; 9 outs on the flop = ~35% equity by the river...' }
      ]
    },
    mail: [
      {
        id: 'm-google',
        from: 'People Operations',
        subject: 'Notice Regarding Your Employment & SSO Access',
        time: '2月11日',
        body: 'Justin, your role in Ads Integrity Infrastructure has been eliminated. Corporate SSO and campus badge access have ended.',
        unread: false
      },
      {
        id: 'm-arroyo',
        from: 'Arroyo Recruiting',
        subject: 'Update on your Senior Backend Engineer application',
        time: '今天 16:18',
        body: 'Thank you for speaking with our engineering team. While your coding speed was impressive, we have decided to move forward with other candidates.',
        unread: false
      }
    ]
  },

  la_1_2_pre: {
    wallpaper: 'assets/photos/sgv_99ranch_rain.jpg',
    topNoteTitle: '阿罕布拉一楼车库备忘',
    topNoteSnippet: 'FedEx 已退回前司电脑 · 周叔一楼卷帘门车库深码局',
    alarms: [
      { id: 'al-standup', time: '08:30', label: 'Ads Infra 晨会 Standup', repeat: '工作日', on: false },
      { id: 'al-oncall', time: '09:45', label: '集群巡检 Oncall', repeat: '周三', on: false },
      { id: 'al-garage', time: '20:30', label: '一楼周叔车库开局', repeat: '周五 · 周六', on: true }
    ],
    notes: [
      {
        id: 'note-la12-pre',
        title: '三月阿罕布拉随身备忘',
        updated: '周五 17:45',
        lines: [
          { text: 'Valley Blvd FedEx 寄回前司 16 寸电脑与两把安全密钥', crossed: true },
          { text: '六十天宽限期继续投递后端岗，留心身份兜底方案', crossed: false },
          { text: '一楼周叔车库街坊局：现金当面清，严禁上头追码', crossed: false }
        ]
      },
      {
        id: 'note-la-2',
        title: 'Danny 手抄德州牌力顺序',
        updated: '周六 20:25',
        lines: [
          { text: '同花（5张同花色）＞ 顺子（5张连号）', crossed: false },
          { text: '葫芦 ＞ 同花 ＞ 顺子 ＞ 三条 ＞ 两对', crossed: false },
          { text: '街坊娱乐桌大叔拿顶对不弃牌，少演空气诈唬，打满实牌价值', crossed: false }
        ]
      }
    ],
    safari: {
      autofill: [
        'H-1B 60 day grace period B-2 I-539',
        '德州扑克底池赔率与跟注站剥削打法'
      ],
      tabs: [
        { title: 'USCIS · Options for Nonimmigrant Workers Following Termination', url: 'uscis.gov', snippet: 'Up to 60 consecutive days of discretionary grace period to find new sponsorship...' },
        { title: 'Exploiting Calling Stations in Live Low-Stakes Holdem', url: 'upswingpoker.com', snippet: 'Cut pure air bluffs to zero; size up relentlessly across three streets with top pair or better...' }
      ]
    },
    mail: [
      {
        id: 'm-google',
        from: 'People Operations',
        subject: 'Notice Regarding Your Employment & SSO Access',
        time: '2月11日',
        body: 'Justin, your role in Ads Integrity Infrastructure has been eliminated. Corporate SSO and badge access have ended.',
        unread: false
      },
      {
        id: 'm-fedex',
        from: 'FedEx Ship Center · Valley Blvd',
        subject: 'Drop-Off Receipt · Tracking #7749-8821-0042',
        time: '周三 16:42',
        body: 'Prepaid corporate equipment return accepted (1× 16" Laptop + 2× Security Keys).',
        unread: false
      }
    ]
  },

  la: {
    wallpaper: 'assets/photos/sgv_99ranch_rain.jpg',
    topNoteTitle: '阿罕布拉暂住与加州牌桌备忘',
    topNoteSnippet: '电脑已由 FedEx 退回 · 加州反色筹码：蓝 $1 / 黄 $5 / 紫 $25 / 大白码 $100',
    alarms: [
      { id: 'al-standup', time: '08:30', label: 'Ads Infra 晨会 Standup', repeat: '工作日', on: false },
      { id: 'al-oncall', time: '09:45', label: '集群巡检 Oncall', repeat: '周三', on: false },
      { id: 'al-club', time: '14:15', label: 'Commerce $400 周末深筹赛出发', repeat: '周六', on: true }
    ],
    notes: [
      {
        id: 'note-la-1',
        title: '三月阿罕布拉本地牌本账册',
        updated: '周四 17:55',
        lines: [
          { text: '年底拿完四万二受限股归属换车', crossed: true },
          { text: 'Valley Blvd FedEx 寄回前司电脑与两把密钥', crossed: true },
          { text: '一楼周叔车库九场净赢现钞：+$3,800.00', crossed: false },
          { text: '加州牌室铁律：$7 固定抽水 · 大小盲 Chop · 黄码 $5 / 大白码 $100', crossed: false }
        ]
      },
      {
        id: 'note-la-2',
        title: 'Danny 手抄德州牌力顺序',
        updated: '周日 20:25',
        lines: [
          { text: '同花（5张同花色）＞ 顺子（5张连号）', crossed: false },
          { text: '葫芦 ＞ 同花 ＞ 顺子 ＞ 三条 ＞ 两对', crossed: false },
          { text: '街坊娱乐桌大叔拿顶对不弃牌，少演空气诈唬，打满实价值', crossed: false }
        ]
      }
    ],
    safari: {
      autofill: [
        'Commerce Casino $400 周末深筹赛结构表',
        '加州牌室 $7 Flat Drop 与黄筹码 $5/$5',
        'Bicycle Casino 与 Hustler Gardena 夜场常规桌'
      ],
      tabs: [
        { title: 'The Hendon Mob · Live Poker Database', url: 'thehendonmob.com', snippet: 'Search 840,000+ live tournament players, cashes, and Grand Slam titles...' },
        { title: 'Commerce Casino · Weekend $400 Deepstack', url: 'commercecasino.com', snippet: '8,000 Starting Stack · Big Blind Ante kicks in at Level 3...' }
      ]
    },
    mail: [
      {
        id: 'm-google',
        from: 'People Operations',
        subject: 'Notice Regarding Your Employment & SSO Access',
        time: '2月12日',
        body: 'Justin, your role in Ads Integrity Infrastructure has been eliminated. Corporate SSO and badge access have ended.',
        unread: false
      },
      {
        id: 'm-fedex',
        from: 'FedEx Ship Center · Valley Blvd',
        subject: 'Drop-Off Receipt · Tracking #7749-8821-0042',
        time: '周二 14:16',
        body: 'Prepaid corporate equipment return accepted (1× 16" Laptop + 2× Security Keys).',
        unread: false
      }
    ]
  },

  online: {
    wallpaper: 'assets/photos/online_4table_hud.jpg',
    topNoteTitle: 'Justinian 线上赏金与资金铁律',
    topNoteSnippet: '覆盖短码时 1 份起始赏金 ≈ 33% 起始筹码底池权益',
    alarms: [
      { id: 'al-standup', time: '08:30', label: 'Ads Infra 晨会 Standup', repeat: '工作日', on: false },
      { id: 'al-gg', time: '02:30', label: 'GGPoker $525 周日赏金猎人赛', repeat: '周日', on: true }
    ],
    notes: [
      {
        id: 'note-on-1',
        title: 'Justinian 双屏复盘笔记',
        updated: '02:18',
        lines: [
          { text: '拿线下打街坊大叔的平跟习惯去打线上常客', crossed: true },
          { text: 'LLinusLLove 小盲 3-bet 平衡极严，有位置同花高张坚决防守', crossed: false },
          { text: '攒满 $32,000 干净实盘，六月开车北上拉斯维加斯打 WSOP', crossed: false }
        ]
      }
    ],
    safari: {
      autofill: [
        'PKO Bounty Factor 筹码换算表',
        'I-15 North Alhambra to Las Vegas 车程'
      ],
      tabs: [
        { title: 'GTO Wizard · Progressive Knockout (PKO) Strategy', url: 'gtowizard.com', snippet: 'Convert covered short-stack bounties directly into extra pot odds...' }
      ]
    },
    mail: [
      {
        id: 'm-gg',
        from: 'GGPoker Cashier',
        subject: 'Registration Confirmed: $525 Bounty Hunters HR (ID: Justinian)',
        time: '02:20',
        body: 'Player Justinian seated. Starting stack: 12,000 chips (120 BB).',
        unread: false
      }
    ]
  },

  vegas: {
    wallpaper: 'assets/photos/cajon_pass_sunrise.jpg',
    topNoteTitle: 'WSOP 夏赛与 Strip 直播桌备忘',
    topNoteSnippet: '老 Ray 提点：价值与诈唬统一三分之二池尺寸，离私局远点',
    alarms: [
      { id: 'al-wsop', time: '11:15', label: 'Horseshoe 赛区检录入座', repeat: '每天', on: true },
      { id: 'al-strip', time: '16:30', label: 'Strip Live RFID 演播厅试麦', repeat: '周日', on: true }
    ],
    notes: [
      {
        id: 'note-vg-1',
        title: '维加斯 19 楼随记',
        updated: '6月28日 03:20',
        lines: [
          { text: '回湾区面自动驾驶初创公司架构岗', crossed: true },
          { text: '15秒抓鸡视频掉马：全网已知 Justinian 真身', crossed: false },
          { text: 'Strip 直播桌五万锁仓：自持70% + 老 Ray 15% + Danny 10% + 阿Ken 5%', crossed: false }
        ]
      }
    ],
    safari: {
      autofill: [
        'TwoPlusTwo Who is Justinian WSOP 6-Max clip',
        'Strip High Stakes Live $50/$100 RFID lineup'
      ],
      tabs: [
        { title: 'The Hendon Mob · Justin ("Justinian") Profile', url: 'pokerdb.thehendonmob.com', snippet: 'United States / China · Back-to-back WSOP Deep Runs & Triple Crown Contender!' }
      ]
    },
    mail: [
      {
        id: 'm-strip',
        from: 'Strip High Stakes Live Production',
        subject: 'Seat 01 Confirmed — Sunday $50/$100 Broadcast ($50K Min)',
        time: '14:00',
        body: 'Please arrive at the studio green room 45 mins prior to air for RFID card check & lapel mic setup.',
        unread: false
      }
    ]
  },

  beverly: {
    wallpaper: 'assets/photos/beverly_champagne_chips.jpg',
    topNoteTitle: 'Mulholland 门禁 0819 与桌面观察',
    topNoteSnippet: 'Marcus 摸黑码停顿四秒平跟 · Oak Haven 地下托管 $85,000',
    alarms: [
      { id: 'al-dnd', time: '23:00', label: '进半山私宅前开启静音勿扰', repeat: '单次', on: true }
    ],
    notes: [
      {
        id: 'note-bev-1',
        title: '穆赫兰道观察记录',
        updated: '7月25日 23:55',
        lines: [
          { text: '线上 RFID 曝光被围猎回撤至 $71,140', crossed: true },
          { text: '半山暖场局识破 Marcus 四秒暗号赢回 +$14,000（余额 $85,140）', crossed: false },
          { text: '今晚地下玻璃房锁仓 $85,000，赢完这一票彻底收手', crossed: false }
        ]
      }
    ],
    safari: {
      autofill: [
        'Oak Haven Escrow Beverly Hills private game',
        '三人互通死张 阻断牌范围污染'
      ],
      tabs: [
        { title: 'TwoPlusTwo · High Stakes Gossip: Avoid Canyon Closed Games', url: 'forumserver.twoplustwo.com', snippet: 'Even with a legit shuffler, three players sharing folded suit blockers will murder your hero-calls...' }
      ]
    },
    mail: [
      {
        id: 'm-wire',
        from: 'Chase Wire Services',
        subject: 'Outgoing Wire Completed: -$85,000.00 (Oak Haven Escrow)',
        time: '23:50',
        body: 'Wire transfer settled. Remaining Checking •••• 4092 balance: $140.00.',
        unread: true
      }
    ]
  },

  motel: {
    wallpaper: 'assets/photos/el_monte_laundromat.jpg',
    topNoteTitle: '$500 → $520,000 苦修与百万擂台',
    topNoteSnippet: 'NL25 二十个买入起步 · 142,800 手红线 · $300K 滚动托管已锁',
    alarms: [
      { id: 'al-grind', time: '06:00', label: '四桌常规局早班（严禁越级）', repeat: '每天', on: true },
      { id: 'al-hu', time: '21:00', label: 'The Justinian Challenge 第一轮 vs Linus', repeat: '单次', on: true }
    ],
    notes: [
      {
        id: 'note-motel-1',
        title: '重砌地基铁律（El Monte 204 → 阿罕布拉）',
        updated: '10月25日 20:15',
        lines: [
          { text: '拿最后 $500 去打一把 $2/$5 博运气翻本', crossed: true },
          { text: '严格按 20 个买入从 NL25（$25 桌）重打 142,800 手至 $520,000', crossed: false },
          { text: '$300,000 滚动公证托管：连战 Linus → Galfond → Jungleman', crossed: false }
        ]
      }
    ],
    safari: {
      autofill: [
        'TwoPlusTwo The Justinian $1M Heads-Up Challenge',
        'WPT APT Taipei Main Event 赛程表'
      ],
      tabs: [
        { title: 'TwoPlusTwo · [OFFICIAL] THE JUSTINIAN CHALLENGE — 3:1 Odds, Zero Exceptions', url: 'forumserver.twoplustwo.com', snippet: '142,800 hands from $500 to $520k verified. LLinusLLove, OMGClayAiken & Jungleman accepted!' }
      ]
    },
    mail: [
      {
        id: 'm-escrow-hu',
        from: 'High-Stakes Challenge Escrow',
        subject: 'Rolling $300,000 Escrow Locked — Round 1 vs LLinusLLove',
        time: '20:40',
        body: '3:1 side-bet escrow funded and verified. Match 1 tables open at 21:00 PT.',
        unread: false
      }
    ]
  },

  taipei: {
    wallpaper: 'assets/photos/taipei_raohe_lanterns.jpg',
    topNoteTitle: '大满贯第 1 站 · 台北亚洲主赛',
    topNoteSnippet: '老臧提点：头顶有四名国际裁判，绝不在阳光桌上做 Scared money',
    alarms: [
      { id: 'al-tpe', time: '13:30', label: '信义会展中心 WPT/APT 主赛检录', repeat: '每天', on: true }
    ],
    notes: [
      {
        id: 'note-tpe-1',
        title: '现代扑克四大满贯路线图',
        updated: '11月20日 13:10',
        lines: [
          { text: '[冲击中] 第 1 冠：WPT/APT 台北亚洲主赛', crossed: false },
          { text: '[待出征] 第 2 冠：EPT 巴塞罗那欧洲主赛', crossed: false },
          { text: '[待出征] 第 3 冠：Triton $100K 超级豪客三叉戟', crossed: false },
          { text: '[终极战] 第 4 冠：WSOP $10,000 世界锦标赛主赛金手链', crossed: false }
        ]
      }
    ],
    safari: {
      autofill: ['Somuchpoker Justinian Taipei Main Event', '永康街老张牛肉面营业时间'],
      tabs: [
        { title: 'Somuchpoker · Online Legend Justinian Enters Taipei Main Event Day 2', url: 'somuchpoker.com', snippet: 'Seated alongside Aaron Zang and Elton Tsang on the feature stage...' }
      ]
    },
    mail: [
      {
        id: 'm-tpe',
        from: 'Taipei Championship Desk',
        subject: 'Main Event Feature Table Seat Draw',
        time: '12:30',
        body: 'Player: JUSTIN · Table 01 Seat 01 · Starting Stack: 200 BB.',
        unread: false
      }
    ]
  },

  europe: {
    wallpaper: 'assets/photos/barcelona_cafe_croissant.jpg',
    topNoteTitle: '大满贯第 2 站 · EPT 巴塞罗那主赛',
    topNoteSnippet: '小尺度冷 4-bet 反制 Mateos 宽挤压 · 平常心面对 7 号位 Sora',
    alarms: [
      { id: 'al-ept', time: '14:00', label: 'Casino Barcelona 主赛电视桌检录', repeat: '每天', on: true }
    ],
    notes: [
      {
        id: 'note-eur-1',
        title: '巴塞罗那深蓝电视桌笔记',
        updated: '3月8日 13:50',
        lines: [
          { text: '第 1 冠：台北亚洲主赛金杯（已夺冠 ✓）', crossed: true },
          { text: 'Mateos 与 Fedor 翻前 3-bet 极宽，带 A/K 阻断果断冷 4-bet', crossed: false },
          { text: 'Sora 已脱离私局自费参赛，公开桌上按纯职业对手全力博弈', crossed: false }
        ]
      }
    ],
    safari: {
      autofill: ['PokerNews EPT Barcelona Main Event Live Updates', 'Stephen Chidwick ICM pressure'],
      tabs: [
        { title: 'PokerNews · Taipei Champ Justinian Clashes with Mateos & Chidwick in Barcelona', url: 'pokernews.com', snippet: 'A stacked European Main Event TV table is underway at Port Olímpic...' }
      ]
    },
    mail: [
      {
        id: 'm-ept',
        from: 'EPT Tournament Office',
        subject: 'TV Feature Table Assignment — Casino Barcelona',
        time: '13:15',
        body: 'Seat 03: JUSTIN · Seat 05: Adrian Mateos · Seat 06: Stephen Chidwick · Seat 07: Sora.',
        unread: false
      }
    ]
  },

  macau: {
    wallpaper: 'assets/photos/macau_ferry_ticket.jpg',
    topNoteTitle: '澳门八号风球夜 · 两页清爽换股单',
    topNoteSnippet: '与老臧 15% 无回补对等互换 · 备足十万刀 Triton 三叉戟军火库',
    alarms: [
      { id: 'al-macau', time: '19:45', label: '路氹 VIP 西翼 $25,000 台风豪客赛', repeat: '单次', on: true }
    ],
    notes: [
      {
        id: 'note-mac-1',
        title: '澳门与济州岛远征账本',
        updated: '5月16日 19:30',
        lines: [
          { text: '把 $25,000 买入换算成以前几个礼拜工资', crossed: true },
          { text: '老臧两页君子换股单已签（零 Makeup 欠水捆绑）', crossed: false },
          { text: '下月济州岛五万刀揭幕赛：Marcus 与 Victor 已确认入座', crossed: false }
        ]
      }
    ],
    safari: {
      autofill: ['澳门地球物理气象局 八号风球', 'Triton Poker Jeju $100k Main Event schedule'],
      tabs: [
        { title: 'Triton Poker · Jeju Super High Roller Series Entry List', url: 'triton-series.com', snippet: 'Jason Koon, Fedor Holz, Stephen Chidwick, Aaron Zang & Justinian headline the $100K Main...' }
      ]
    },
    mail: [
      {
        id: 'm-macau-vip',
        from: 'Cotai High Roller Host',
        subject: 'Typhoon Signal No. 8 Advisory & Salon Schedule',
        time: '18:20',
        body: 'All $25,000 High Roller play inside the Grand Salon proceeds on schedule.',
        unread: false
      }
    ]
  },

  jeju: {
    wallpaper: 'assets/photos/jeju_tangerine_tea.jpg',
    topNoteTitle: '大满贯第 3 站 · 济州岛清算与三叉戟',
    topNoteSnippet: 'RFID 聚光灯下清空旧敌 · 反向买花阻断牌决战 $100K 三叉戟',
    alarms: [
      { id: 'al-triton', time: '16:00', label: 'Triton $100,000 主赛黑金舞台检录', repeat: '单次', on: true }
    ],
    notes: [
      {
        id: 'note-jeju-1',
        title: '济州岛三叉戟决战备忘',
        updated: '6月12日 15:40',
        lines: [
          { text: '比佛利旧怨与地下室阴影（已在五万刀直播桌彻底翻篇 ✓）', crossed: true },
          { text: '手里卡着对手买花诈唬张时，顶对果断弃牌绝不粘池', crossed: false },
          { text: '手里零同花阻断时，顶住 Fedor 与 Koon 的河牌极化超池', crossed: false }
        ]
      }
    ],
    safari: {
      autofill: ['Triton Poker Live YouTube Justinian', 'WSOP $10,000 Main Event Las Vegas July schedule'],
      tabs: [
        { title: 'Reddit r/poker · [Live Thread] Ex-Google SWE Justinian Going for Crown #3 in Triton $100K!', url: 'reddit.com/r/poker', snippet: '4.8k upvotes · First he felted Marcus & Victor on stream, now heads-up for the Trident...' }
      ]
    },
    mail: [
      {
        id: 'm-triton-main',
        from: 'Triton Tournament Director',
        subject: '$100,000 Super High Roller Main Event — Final Table Seat 01',
        time: '15:50',
        body: 'Player: JUSTIN ("Justinian") · 250 BB Starting Stack · Global RFID Broadcast Live.',
        unread: false
      }
    ]
  }
};

export const WALLET_PASSES = {
  'pass-wsop-2-1': {
    id: 'pass-wsop-2-1',
    stageId: '2-1',
    kindType: 'event',
    carrier: 'WSOP LAS VEGAS',
    code: 'EVENT #18',
    from: 'HORSESHOE',
    fromCity: 'Las Vegas',
    to: 'TABLE 42',
    toCity: 'Silver Hall',
    gate: 'EAST CORRIDOR',
    seat: 'SEAT 01',
    boarding: '12:00 PM',
    holder: 'JUSTIN'
  },
  'pass-hcl-2-3': {
    id: 'pass-hcl-2-3',
    stageId: '2-3',
    kindType: 'vip',
    carrier: 'STRIP HIGH STAKES LIVE',
    code: 'ON AIR · RFID',
    from: 'GREEN ROOM',
    fromCity: 'Las Vegas Strip',
    to: 'FEATURE SET',
    toCity: '$50/$100+$200',
    gate: 'STUDIO A',
    seat: 'SEAT 01 ($50K)',
    boarding: '17:00 PT',
    holder: 'JUSTIN'
  },
  'pass-br11-tpe': {
    id: 'pass-br11-tpe',
    stageId: '4-2',
    kindType: 'flight',
    carrier: 'EVA AIR · 长荣航空',
    code: 'BR 011',
    from: 'LAX 洛杉矶',
    fromCity: 'Tom Bradley',
    to: 'TPE 台北桃园',
    toCity: 'Terminal 2',
    gate: 'GATE 148',
    seat: '24A (靠窗)',
    boarding: '00:15 AM',
    holder: 'JUSTIN'
  },
  'pass-ke-cju': {
    id: 'pass-ke-cju',
    stageId: '5-1',
    kindType: 'flight',
    carrier: 'KOREAN AIR · 大韩航空',
    code: 'KE 1237',
    from: 'GMP 首尔金浦',
    fromCity: 'Seoul',
    to: 'CJU 济州国际',
    toCity: 'Jeju Island',
    gate: 'GATE 12',
    seat: '07F (靠窗)',
    boarding: '11:20 AM',
    holder: 'JUSTIN'
  },
  'pass-wsop-final-nine': {
    id: 'pass-wsop-final-nine',
    stageId: '5-4',
    kindType: 'vip',
    carrier: 'WSOP WORLD CHAMPIONSHIP',
    code: 'FINAL NINE',
    from: 'HORSESHOE',
    fromCity: '8,600 Entries',
    to: 'MAIN STAGE',
    toCity: '$10M Bracelet',
    gate: 'TUNNEL 01',
    seat: 'SEAT 01 · CL',
    boarding: '20:00 PT',
    holder: 'JUSTIN'
  }
};

export const FACETIME_CALL_SCRIPTS = {
  mom_act1: {
    id: 'mom_act1',
    contact: '老妈',
    preset: 'mom_kitchen',
    selfPreset: 'car_rain',
    durationLabel: '00:42',
    lines: [
      { speaker: '老妈', text: 'Justin 啊，刚炖上排骨，你们加州这礼拜下雨冷不冷？', voEn: 'Justin sweetheart, I just put the pork ribs on the stove. Is it cold in California with the rain this week?' },
      { speaker: 'Justin', text: '不冷妈，刚忙完坐车里歇会儿，这边一切都顺。', voEn: 'Not cold at all, Mom. Just resting in the car after work—everything out here is going smoothly.' },
      { speaker: '老妈', text: '那就好，少喝冰美式，早点回屋休息啊。', voEn: 'Good to hear. Stop drinking iced coffee on an empty stomach and get home early.' }
    ]
  },
  danny_vegas: {
    id: 'danny_vegas',
    contact: 'Danny',
    preset: 'danny_corridor',
    selfPreset: 'sgv_desk',
    durationLabel: '00:28',
    lines: [
      { speaker: 'Danny', text: '快下来大堂！冰美式给你拿稳了，六人桌马上开始检录了！', voEn: 'Hurry down to the lobby, Justin! Got your iced Americano—six-max check-in is about to close!' }
    ]
  },
  sora_19f_call: {
    id: 'sora_19f_call',
    contact: 'Sora',
    preset: 'sora_ice_19f',
    selfPreset: 'macau_suite',
    durationLabel: '00:46',
    lines: [
      { speaker: 'Sora', text: '19楼制冰机刚落完一轮冰。两罐不加糖的苏打水，等你戴着金手链上来开拉环。', voEn: 'The nineteenth-floor ice machine just cycled again. Two cans of plain club soda waiting for you when you bring that gold bracelet upstairs.' },
      { speaker: 'Justin', text: '替我看着别让人顺走。打完最后一手牌，19楼见。', voEn: 'Guard them for me. Right after the final river card lands, I will see you on nineteen.' }
    ]
  },
  mom_grand_slam_home: {
    id: 'mom_grand_slam_home',
    contact: '老妈',
    preset: 'mom_dad_home',
    selfPreset: 'macau_suite',
    durationLabel: '01:15',
    lines: [
      { speaker: '老妈', text: '接通了老头子快过来！！哎哟我的傻儿子，整整二十二个月没见着正脸，瘦了一圈！', voEn: 'It connected, honey hurry over! Oh my silly boy, twenty-two months without seeing your face properly—you lost weight!' },
      { speaker: '老陈头', text: '（凑在镜头边推老花镜）瘦啥瘦，精神着呢！快把腕子上那条世界冠军金手链举起来让爸瞧瞧！', voEn: 'He looks sharp as a tack! Hold your wrist up to the camera, son, let Dad see that World Champion gold bracelet!' },
      { speaker: 'Justin', text: '爸，妈——让你俩担心了这么久。这边的比赛全部打通关了，下礼拜我就飞回北京陪你们。', voEn: 'Dad, Mom—sorry for making you worry all this time. I cleared the final table tonight. Next week I am flying home to Beijing.' }
    ]
  }
};

export const SCREENLIFE_SEQUENCES = {
  // ==================== 1-1: S1 Car Notifications -> S3 Home Apps -> S4 Text Danny -> S5 I-5 CarPlay -> S6-S9 Alhambra ====================
  sl_1_1_layoff_car: {
    id: 'sl_1_1_layoff_car',
    stageId: '1-1',
    eyebrow: '08:06 · 南湾桑尼维尔四号楼露天停车场 · 车内',
    title: '凉透的美式与林哥的锁屏私信',
    clock: '08:06',
    dateLabel: '2月11日 星期三',
    bgmCue: 'amb_rain_car',
    silentStart: true,
    steps: [
      {
        kind: 'lock_push',
        app: 'msg',
        contact: 'Mark Lin',
        title: 'Mark Lin',
        time: '08:06',
        clock: '08:06',
        holdMs: 950,
        body: '小廷',
        caption: ''
      },
      {
        kind: 'lock_push',
        app: 'msg',
        contact: 'Mark Lin',
        title: 'Mark Lin',
        time: '08:06',
        clock: '08:06',
        holdMs: 1050,
        body: '你醒了吗，看下私人邮箱',
        caption: ''
      },
      {
        kind: 'lock_push',
        app: 'msg',
        contact: 'Mark Lin',
        title: 'Mark Lin',
        time: '08:07',
        clock: '08:07',
        body: '今天不用来公司了',
        caption: ''
      },
      {
        kind: 'open_thread',
        contact: 'Mark Lin',
        clock: '08:07',
        statusSub: 'iMessage · 直属经理',
        seedHistory: [
          { dir: 'in', text: '小廷', time: '今天 08:06' },
          { dir: 'in', text: '你醒了吗，看下私人邮箱', time: '今天 08:06' },
          { dir: 'in', text: '今天不用来公司了', time: '08:07' }
        ],
        holdMs: 650,
        caption: ''
      },
      {
        kind: 'incoming',
        contact: 'Mark Lin',
        clock: '08:07',
        typingMs: 880,
        beats: [
          '我也是刚看slack少人了才知道',
          '事前一点没跟我们通气',
          '上面直接按名单锁的权限'
        ],
        holdMs: 360,
        caption: ''
      },
      {
        kind: 'hesitate_type',
        contact: 'Mark Lin',
        clock: '08:08',
        draft: '出什么事了',
        charMs: 66,
        holdMs: 360,
        eraseMs: 42,
        caption: ''
      },
      {
        kind: 'banner_interrupt',
        app: 'slack',
        contact: 'Slack',
        title: 'Slack 企业工作区',
        time: '08:08',
        clock: '08:08',
        preview: '会话已过期 —— 你已被移出工作区 corp-ads-infra',
        autoOpenThread: false,
        ctaLabel: '切去私人邮箱查看 →'
      },
      {
        kind: 'mail_action',
        hesitateJitter: true,
        bgmCue: 'bgm_101_red_light',
        from: 'People Operations (no-reply)',
        time: '06:02',
        clock: '08:08',
        subject: '关于你岗位变动的重要通知',
        bodyLines: [
          'Justin，今天我们做出艰难决定，将全球团队缩减约 6%。很遗憾地通知你，你在广告反作弊基础架构组的岗位于今日终止。',
          '你的企业单点登录（SSO）、代码库及园区门禁权限已于太平洋时间今日 06:00 统一停用；未到归属日的受限股自动作废。',
          '请勿前往办公园区。个人物品将寄至登记住址；H-1B 签证 60 天宽限期自最后受薪日起算。'
        ],
        actionLabel: '返回信息 · Mark Lin',
        caption: ''
      },
      {
        kind: 'open_thread',
        contact: 'Mark Lin',
        clock: '08:09',
        statusSub: 'iMessage · 直属经理',
        seedHistory: [
          { dir: 'in', text: '小廷', time: '今天 08:06' },
          { dir: 'in', text: '你醒了吗，看下私人邮箱', time: '今天 08:06' },
          { dir: 'in', text: '今天不用来公司了', time: '08:07' },
          { dir: 'in', text: '我也是刚看slack少人了才知道', time: '08:07' },
          { dir: 'in', text: '事前一点没跟我们通气', time: '08:08' },
          { dir: 'in', text: '上面直接按名单锁的权限', time: '08:08' },
          { dir: 'in', text: '唉，真不知道说啥好', time: '08:09' },
          { dir: 'in', text: '工位有私人东西跟我说，帮你寄', time: '08:09' },
          { dir: 'in', text: '后面需要refer随时找我', time: '08:10' }
        ],
        holdMs: 380,
        caption: ''
      },
      {
        kind: 'draft_erase',
        contact: 'Mark Lin',
        clock: '08:10',
        draft: '我已经停在楼下停车场了',
        charMs: 66,
        holdMs: 850,
        eraseMs: 42,
        hotspot: false,
        caption: ''
      },
      {
        kind: 'choice_tree',
        contact: 'Mark Lin',
        clock: '08:11',
        statusSub: 'iMessage · 直属经理',
        startNode: 'mark_reply',
        hotspot: true,
        endCtaLabel: '放下手机，推门走进雨里',
        nodes: {
          mark_reply: {
            choices: [
              {
                label: '刚看到邮件了，谢谢林哥',
                sendBeats: ['刚看到邮件了', '谢谢林哥，桌上没啥贵重东西'],
                replyBeats: ['唉，好', '需要帮忙随时说话'],
                endChat: true
              },
              {
                label: '看到了，这两年多谢林哥照应',
                sendBeats: ['看到了，这两年多谢林哥照应'],
                replyBeats: ['别这么说，公司瞎折腾', '缓过来请你吃饭，保重啊'],
                endChat: true
              }
            ]
          }
        },
        endCtaLabel: '放下手机，发动旧雅阁驶离停车场 →',
        caption: ''
      }
    ]
  },

  sl_1_1_s3_home_apps: {
    id: 'sl_1_1_s3_home_apps',
    stageId: '1-1',
    eyebrow: '17:48 · 桑尼维尔后院小屋',
    title: '还没缓过神的傍晚 · 主屏幕',
    clock: '17:48',
    dateLabel: '2月11日 星期三',
    bgmCue: 'bgm_101_red_light',
    silentStart: true,
    steps: [
      {
        kind: 'custom_ch1_view',
        viewKind: 's3_home_hub',
        navTitle: '主屏幕 · 桑尼维尔',
        fallbackSummary: '收到阿杰与 Danny 问候短信，老妈发来阳台晒腊肠照片；点开股权账户看见 312 股未归属股票显示「已作废」，按下侧边键把手机关了。',
        ctaLabel: '按侧边键锁屏',
        exitHardCutBgm: false,
        caption: ''
      }
    ]
  },

  sl_1_1_s4_text_danny: {
    id: 'sl_1_1_s4_text_danny',
    stageId: '1-1',
    eyebrow: '23:12 · 桑尼维尔阳台外景 · 深夜',
    title: '第一个自己按出去的决定',
    clock: '23:12',
    dateLabel: '2月11日 星期三',
    bgmCue: 'bgm_104_old_sofa',
    silentStart: true,
    steps: [
      {
        kind: 'open_thread',
        contact: 'Danny',
        clock: '23:12',
        sceneShift: 'ch1_sunnyvale_night_skyline',
        statusSub: 'iMessage · 洛杉矶威尼斯分部',
        seedHistory: [
          { dir: 'in', text: '搁车里干嘛呢，当自闭儿童呢？', time: '17:50' },
          { dir: 'in', text: '你南湾那破房是不是正好月底到期', time: '17:50' },
          { dir: 'in', text: '不用去打卡还续个屁，退了来LA混阵子呗', time: '17:50' },
          { dir: 'in', text: '我客厅灯芯绒大沙发给你留着', time: '17:50' }
        ],
        holdMs: 550,
        caption: ''
      },
      {
        kind: 'choice_tree',
        contact: 'Danny',
        clock: '23:12',
        statusSub: 'iMessage · 洛杉矶威尼斯分部',
        startNode: 'wu_leave',
        nodes: {
          wu_leave: {
            choices: [
              {
                label: '刚跟房东老太退了房，明天一早装车下来',
                sendBeats: [
                  '刚跟前屋房东老太退了房',
                  '听说我们厂裁员，张嘴涨到两千九百五',
                  '明天一早装车南下'
                ],
                replyBeats: [
                  '？？？',
                  '她怎么不去抢啊💀',
                  '2950住她后院漏风车库房，疯了吧',
                  '宜家破床垫挂二手群0元自提，半小时让人抬走'
                ],
                effects: { dannyBond: 1 },
                nextNode: 'route_plan'
              },
              {
                label: '明天到，沙发给我留好',
                sendBeats: ['明天到，下个月不续租了', '你下午说客厅空着还算数吧'],
                replyBeats: [
                  '卧槽真来啊！！',
                  '必须算啊🔥',
                  '走5号路过养牛场记得关外循环，不然熏吐你😂'
                ],
                effects: { dannyBond: 1 },
                nextNode: 'route_plan'
              }
            ]
          },
          route_plan: {
            choices: [
              {
                label: '走5号快一点，大概下午四五点到',
                sendBeats: ['就俩纸箱衣服加台显示器', '走5号快一点，下午四五点到'],
                tapbackOnLastOut: '🫡',
                replyBeats: [
                  '妥！明早去Target给你薅床新被子',
                  '比我早到就开二楼铁栏杆密码盒，0842',
                  '*0824',
                  '手滑打反了，科比号码',
                  { attach: { type: 'sticker', emoji: '🐕', label: '柴犬上车贴纸' } },
                  '明儿见！'
                ],
                effects: { dannyBond: 1 },
                endChat: true
              },
              {
                label: '被子我自己带了，别跑超市折腾',
                sendBeats: ['被子我自己卷床旧的就行', '别跑Target折腾了'],
                tapbackOnLastOut: '🫡',
                replyBeats: [
                  '少客气，十九块九一床又不贵',
                  '二楼铁栏杆密码盒0842',
                  '*0824，科比号码',
                  { attach: { type: 'sticker', emoji: '🐕', label: '柴犬墨镜贴纸' } },
                  '明早出发发个信！'
                ],
                effects: { dannyBond: 2 },
                endChat: true
              }
            ]
          }
        },
        endCtaLabel: '放下手机，收拾行李准备明天南下 →',
        caption: ''
      }
    ]
  },

  sl_1_1_s5_i5_drive: {
    id: 'sl_1_1_s5_i5_drive',
    stageId: '1-1',
    eyebrow: 'I-5 SOUTH · SUNNYVALE → ALHAMBRA',
    title: '五号公路南下 · 342 英里',
    clock: '13:20',
    dateLabel: '2月12日 星期四',
    bgmCue: 'bgm_102_i5_south',
    silentStart: true,
    steps: [
      {
        kind: 'custom_ch1_view',
        viewKind: 's5_carplay',
        navTitle: 'CarPlay · I-5 南向巡航',
        fallbackSummary: '旧雅阁定速 75 英里掠过枯黄牧场与白色风车群，车载 CarPlay 屏幕跳出老妈跨洋手机语音来电。',
        fallbackChoices: [
          { label: '接听老妈电话，听她吐槽老爸买美光期权爆仓并坦白被裁', effects: { family: 1, parentsKnowLayoff: true } },
          { label: '接听电话体面报平安，把被裁的事咽回肚里', effects: { ego: 2, parentsKnowLayoff: false } },
          { label: '专心看五号公路出口路牌，让铃声自己响完', effects: { parentsKnowLayoff: false } }
        ],
        caption: ''
      }
    ]
  },

  sl_1_1_s6_s9_alhambra: {
    id: 'sl_1_1_s6_s9_alhambra',
    stageId: '1-1',
    eyebrow: 'ALHAMBRA BALCONY · DAYS 4 – 31',
    title: '六十天倒计时、十四分钟面试与凌晨天际线',
    clock: '10:15',
    dateLabel: '3月14日 星期六',
    bgmCue: 'bgm_103_sixty_days',
    silentStart: true,
    steps: [
      {
        kind: 'custom_ch1_view',
        viewKind: 's6_job_hunt',
        clock: '10:15',
        sceneShift: 'ch1_alhambra_day_skyline',
        bgmCue: 'bgm_103_sixty_days',
        stemStage: 0,
        navTitle: '领英 / Workday · 手机投简历',
        fallbackSummary: '靠在阿罕布拉二楼阳台用手机海投九十四家岗位，每次亲手勾选「需要 H-1B 签证担保：是」，拒信像南加州的灰尘一样一封封落下来，直到第 26 天收到视频面试通知。',
        ctaLabel: '进入第 27 天视频面试 →',
        caption: ''
      },
      {
        kind: 'custom_ch1_view',
        viewKind: 's7_facetime_interview',
        clock: '13:59',
        sceneShift: 'ch1_alhambra_day_skyline',
        bgmCue: 'amb_facetime_fan',
        navTitle: 'FaceTime · 技术视频面试（14:09）',
        fallbackSummary: '十分钟写完限流器全部单测，对面顶着吊扇的面试官却盯着你往窗外瞥的那一眼怀疑你开了隐形作弊插件，14 分 09 秒匆匆挂断；第 31 天又有旧金山套壳厂发短信要求周末免费试工两天、满 90 天再谈身份。',
        fallbackChoices: [
          { label: '右边是阳台窗户。换道题我把双手放进镜头重写', effects: { ego: -5 } },
          { label: '十分钟写完一道中档题，在你们那儿就算作弊？', effects: { ego: 5 } }
        ],
        caption: ''
      },
      {
        kind: 'choice_tree',
        contact: 'Danny',
        clock: '17:40',
        sceneShift: 'ch1_alhambra_sunset_skyline',
        statusSub: 'iMessage · 威尼斯分部',
        bgmCue: 'bgm_104_old_sofa',
        stemStage: 0,
        startNode: 'doorway',
        nodes: {
          doorway: {
            beats: [
              '刚下10号高速',
              '停北方酒楼门口等现烙牛肉卷饼',
              '老板说还得十五分钟，顺便捎碗酸菜汤？',
              '*酸辣汤',
              '周二面那家有信没？'
            ],
            choices: [
              {
                label: '早挂了，十分钟写完他说我往阳台瞥是开作弊器',
                sendBeats: ['早凉了', '十分钟写完14个单测全绿', '看我往阳台瞟，非说开了AI作弊插件'],
                replyBeats: [
                  '？？？',
                  '什么品种的傻逼草台班子🤡',
                  '自己菜没见过手快的就乱扣帽子',
                  '真进去干活更折寿'
                ],
                nextNode: 'room_china'
              },
              {
                label: '挂了，中午还有个415套壳厂让我周末白干两天',
                sendBeats: ['挂了', '中午还有个415陌生号发短信恶心我', '拉我进库当take-home周末白干两天'],
                replyBeats: [
                  '我操拿线上活当take-home白嫖？？',
                  '专挑60天倒计时的人吸血💀',
                  '拉黑就完事了'
                ],
                nextNode: 'room_china'
              },
              {
                label: '黄了，懒得提，带份卷饼就行',
                sendBeats: ['黄了，懒得提', '带份卷饼就行'],
                tapbackOnLastOut: '🫡',
                replyBeats: [
                  '行，傻逼公司不识货',
                  '老板说现烙还得等七八分钟，顺路再给你加张葱油饼'
                ],
                effects: { ego: 2 },
                nextNode: 'burrito_wait'
              }
            ]
          },
          burrito_wait: {
            choices: [
              {
                label: '顺便问你个事，你每晚八点揣现金下楼干嘛去了',
                sendBeats: ['正好等出锅问你个事', '每晚八点揣一沓现金下楼，十一点半一身烤鸭味回来干嘛去了'],
                stemStage: 1,
                replyBeats: [
                  '卧槽这你都注意到了💀',
                  '就咱们一楼房东广东老头周叔',
                  '把卷帘门车库腾出来支了张1/2小德州桌',
                  '不抽水，进门往月饼铁盒丢五刀糖水钱就行'
                ],
                effects: { knowDownstairsGarage: true },
                nextNode: 'basement_truth'
              },
              {
                label: '对了，刚坐阳台看外头，差点想把车卖了回国',
                sendBeats: ['顺便跟你说一声，刚顺手查了CarMax报价', '破雅阁给估了1w1，真有点想卖车买机票算了'],
                replyBeats: [
                  '？你认真的还是饿昏头了',
                  '回北京去后厂村卷十一点半下班？',
                  '周末还得被你妈押去国贸相亲💀'
                ],
                nextNode: 'room_china_deep'
              },
              {
                label: '行，多带双筷子和辣椒油，饿得前胸贴后背了',
                sendBeats: ['行，多让老板抓把辣椒油', '饿得前胸贴后背了'],
                tapbackOnLastOut: '🫡',
                replyBeats: [
                  '葱油饼+牛肉卷饼+酸辣汤全齐活！',
                  '刚出锅拿到手，上车往回开，十分钟见🔥'
                ],
                endChat: true
              }
            ]
          },
          room_china: {
            choices: [
              {
                label: '刚查了CarMax报价，想把旧雅阁卖了买单程票回国',
                sendBeats: ['刚顺手查了下CarMax报价', '破雅阁给估了1w1', '第31天了，想把车卖了买单程票回国算了'],
                replyBeats: [
                  '？你认真的还是饿昏头了',
                  '回北京去后厂村卷十一点半下班？',
                  '周末还得被你妈押去国贸相亲💀'
                ],
                nextNode: 'room_china_deep'
              },
              {
                label: '坐阳台发呆，觉得当年在村口图书馆刷夜挺没劲的',
                sendBeats: ['刚坐阳台看外头棕榈树', '突然觉得当年在村口图书馆刷夜挺没劲的'],
                replyBeats: [
                  '哎前两天我去ktown路过村口北门',
                  '以前买冰美式那排平房全拆平了',
                  '吞过你硬币那台破可乐机也拉废铁站了💀',
                  '对了前两天刷ins还看见Zoey了……咳当我没说🤐'
                ],
                nextNode: 'basement_gate'
              }
            ]
          },
          room_china_deep: {
            choices: [
              {
                label: '认真的，投了94家全进黑洞，耗着没意思',
                sendBeats: ['认真的，投了94家连活人hr都见不着', '4月12号到期总不能黑在这儿'],
                replyBeats: [
                  '少来这套，我还不知道你死倔脾气？',
                  '大三修350搁地下室死磕到早上七点的是谁',
                  '月底来不及就花420刀交539转旅游签苟半年',
                  '我客厅又不收你钱，车老实停楼下'
                ],
                effects: { dannyBond: 1 },
                nextNode: 'basement_gate'
              },
              {
                label: '相亲好歹混杯咖啡，先过完这礼拜再看吧',
                sendBeats: ['相亲好歹还混杯咖啡呢', '先过完这礼拜再看吧'],
                tapbackOnLastOut: '😂',
                replyBeats: [
                  '哈哈哈哈嘴硬还得是你',
                  '老板还在打包酸辣汤，还得等两分钟'
                ],
                nextNode: 'basement_gate'
              }
            ]
          },
          basement_gate: {
            choices: [
              {
                label: '少管我的车，你每晚八点揣现金下楼干嘛去了',
                sendBeats: ['少管我的车了，还没问你呢', '每晚八点揣一沓现金下楼，十一点半一身烤鸭味回来'],
                stemStage: 1,
                replyBeats: [
                  '卧槽这你都注意到了💀',
                  '就咱们一楼房东广东老头周叔',
                  '把卷帘门车库腾出来支了张1/2小德州桌',
                  '不抽水，进门往月饼铁盒丢五刀糖水钱就行'
                ],
                effects: { knowDownstairsGarage: true },
                nextNode: 'basement_truth'
              },
              {
                label: '行了，卷饼出锅赶紧拎回来，快饿死了',
                sendBeats: ['行了，卷饼好了赶紧拎回来，快饿死了'],
                tapbackOnLastOut: '🫡',
                replyBeats: ['刚拿到手！十分钟上楼🔥'],
                endChat: true
              }
            ]
          },
          basement_truth: {
            choices: [
              {
                label: '连去半个月，没少赢广东大叔买菜钱吧',
                sendBeats: ['连着去半个月，没少赢广东大叔买菜钱吧'],
                recallBubble: '就百八十块街坊局解闷呗，有输有赢',
                replyBeats: [
                  '……赢个屁，别提了😭😭',
                  '街口688号卖烧鸭的陈叔邪门得很',
                  '沾个6或8死跟三条街，我拿空气偷鸡全送了💀',
                  '半个月水下一千四，明晚周六带你下去找场子！',
                  '卷饼到手了，上车往回开，十分钟见'
                ],
                effects: { knowDownstairsGarage: true, knowDannyDownstairsLoss: true, dannyBond: 1 },
                endChat: true
              }
            ]
          }
        },
        endCtaLabel: '放下手机，等 Danny 拎卷饼上楼 →',
        caption: ''
      },
      {
        kind: 'custom_ch1_view',
        viewKind: 's9_night_scroll',
        clock: '01:38',
        sceneShift: 'ch1_alhambra_night_skyline',
        bgmCue: 'bgm_105_doomscroll',
        exitHardCutBgm: true,
        navTitle: '01:38 · Instagram & 领英',
        fallbackSummary: '凌晨一点半失眠点开 Instagram，翻看 @zoey.w 主页与私信框，随后切去领英撞上访客付费墙，烦躁锁屏。',
        fallbackChoices: [
          { label: '算了，看一眼就划走吧', effects: { zoeyInsLike: 'none' }, bgmCue: 'off', hardCutBgm: true },
          { label: '给她刚发的那条法院台阶动态点个赞吧', effects: { zoeyInsLike: 'recent', zoey: 2 }, bgmCue: 'off', hardCutBgm: true },
          { label: '往下翻翻以前的照片……要不要给她点个赞呢？', effects: { zoeyInsLike: 'accidental_2023', zoey: 3 }, bgmCue: 'off', hardCutBgm: true },
          { label: '点进私信框跟她打声招呼吧', effects: { zoeyInsLike: 'dm_sent_coffee', zoey: 3 }, bgmCue: 'off', hardCutBgm: true }
        ],
        caption: ''
      }
    ]
  },

  // ==================== 1-2: 《见底与黄筹码》 · 落日 Zoey 叙旧 → 车库 1v1 破产 → 四选一借 $2,000 → 垫房租 & 跨赌场运镜蒙太奇 ====================
  sl_1_2_s1_fedex: {
    id: 'sl_1_2_s1_fedex',
    stageId: '1-2',
    eyebrow: '14:15 → 17:35 · 退还电脑与落日阳台老同学叙旧',
    title: '告别南湾回执与三年后的第一条短信',
    clock: '14:15',
    bgmCue: 'bgm_121_valley_sun',
    silentStart: true,
    steps: [
      {
        kind: 'custom_ch1_view',
        viewKind: 's1_2_sunset_zoey',
        clock: '14:15',
        sceneShift: 'ch1_2_fedex_strip',
        bgmCue: 'bgm_121_valley_sun',
        navTitle: '退件回执 & 信息收件箱',
        fallbackSummary: '保存前司笔记本退件回执彻底告别硅谷；傍晚 17:35 阳台染上紫红晚霞，收到南加大老同学 Zoey 久违叙旧短信，聊起北门被拆掉的旧咖啡亭与吞硬币贩卖机。',
        fallbackChoices: [
          { label: '阿罕布拉阳光便宜，那台破贩卖机毕业还欠我两罐可乐呢（开启 Zoey 线）', effects: { zoey: 8, ego: -2, zoeyWarm: true } },
          { label: '刚搬来东区还没往学校那边开，纽约降温记得多穿件风衣（保持体面距离）', effects: { zoey: -4, ego: 4, zoeyWarm: false } }
        ],
        caption: ''
      }
    ]
  },

  sl_1_2_s2_bustout_loan: {
    id: 'sl_1_2_s2_bustout_loan',
    stageId: '1-2',
    eyebrow: '23:55 → 09:12 · 余额 $23.20 与清晨四选一筹款 $2,000',
    title: '见底与重买 · 黑色硬壳方格本第一页',
    clock: '23:55',
    bgmCue: 'bgm_103_sixty_days',
    silentStart: true,
    steps: [
      {
        kind: 'custom_ch1_view',
        viewKind: 's1_2_bustout_loan',
        clock: '23:55',
        sceneShift: 'ch1_alhambra_night_skyline',
        bgmCue: 'bgm_103_sixty_days',
        navTitle: 'Chase $23.20 & 四选一筹款 $2,000',
        fallbackSummary: '深码夜 A♠ A♥ 被陈叔 8♦ 6♦ 河牌买两对清零至 $23.20；清晨从前女友 Zoey、室友 Danny、29.99% 信用卡套现或北京父母四条路径筹得 $2,000，并在黑色硬壳方格本第一页画下座位剥削图。',
        fallbackChoices: [
          { label: '找前女友 Zoey 周转 $2,000（核验暗号后秒转）', effects: { zoey: 20, ego: -4, originFund: 'FUND_ZOEY', bankrollDelta: 2000 } },
          { label: '找室友 Danny 周转 $2,000（掏出车险储备金救急）', effects: { danny: 16, dannyBond: 3, ego: -2, originFund: 'FUND_DANNY', bankrollDelta: 2000 } },
          { label: '信用卡 29.99% 高息取现 $2,000（不欠任何人情）', effects: { ego: 10, rep: -8, originFund: 'FUND_CARD', bankrollDelta: 2000 } },
          { label: '向北京老妈与老陈头开口周转 $2,000', effects: { ego: -6, rep: 6, family: 1, originFund: 'FUND_PARENTS', bankrollDelta: 2000 } }
        ],
        caption: ''
      }
    ]
  },

  sl_1_2_s4a_script_repay: {
    id: 'sl_1_2_s4a_script_repay',
    stageId: '1-2',
    eyebrow: '17:10 · 一楼车库毕业、云端挂 AI Agent 与还清人情',
    title: '周叔礼貌劝退与替 Danny 部署云端盯单 Agent',
    clock: '17:10',
    bgmCue: 'bgm_121_valley_sun',
    silentStart: true,
    steps: [
      {
        kind: 'custom_ch1_view',
        viewKind: 's1_2_script_and_repay',
        clock: '17:10',
        sceneShift: 'ch1_alhambra_day_skyline',
        bgmCue: 'bgm_121_valley_sun',
        navTitle: '信息收件箱 · 车库毕业与云端 Agent',
        fallbackSummary: '连赢九晚净攒 $3,800 被周叔笑劝去正规大场；Danny 下午溜号漏盯医院耗材招标页求救，你在私人云服务器上替他挂起 AI Agent；若曾向 Zoey 借款则第一时间归还 $2,000 并补上圣莫尼卡栈桥炸鱼卷饼。',
        fallbackChoices: [
          { label: '在云服务器上挂好巡检摘要 Agent，但报价回执必须本人确认', effects: { danny: 5, rep: 3, ego: -2, wroteAntiSleepScript: false } },
          { label: '直接在云服务器上挂全自动盯单秒回 Bot 全托管', effects: { danny: 6, rep: -5, ego: 3, wroteAntiSleepScript: true } }
        ],
        caption: ''
      }
    ]
  },

  sl_1_2_s3_rent_cover: {
    id: 'sl_1_2_s3_rent_cover',
    stageId: '1-2',
    eyebrow: '13:02 → 13:45 · 房租兜底与洛杉矶牌室实况',
    title: '主动转出 $1,450 分摊房租并锁定洛城牌桌',
    clock: '13:02',
    bgmCue: 'bgm_122_commerce_pulse',
    silentStart: true,
    steps: [
      {
        kind: 'custom_ch1_view',
        viewKind: 's1_2_rent_and_pokeratlas',
        clock: '13:02',
        sceneShift: 'ch1_alhambra_day_skyline',
        bgmCue: 'bgm_122_commerce_pulse',
        navTitle: 'Chase Zelle & PokerAtlas',
        fallbackSummary: '夏蕙西餐 CASH ONLY 结账戳破 Danny 支票账户只剩 $18.40 的窘境。回阳台主动转出 $1,450 替他补齐 1 号房东自动扣款，随后打开 PokerAtlas 锁定洛杉矶各大本地牌室出发。',
        fallbackChoices: [
          { label: '收着吧，周叔那赢了三千八，总不能看你刷信用卡套现顶房租', effects: { sawDannyCashShort: true, dannyBond: 2, danny: 4 } },
          { label: '一码归一码，住你屋子分摊一半天经地义', effects: { sawDannyCashShort: true, dannyBond: 1, danny: 2, ego: 1 } }
        ],
        caption: ''
      }
    ]
  },

  sl_1_2_s7_ledger_and_loan: {
    id: 'sl_1_2_s7_ledger_and_loan',
    stageId: '1-2',
    eyebrow: '01:52 → 02:18 · 冻结 $12,000 备签与 Danny 首借 $3,000',
    title: '签证财力封存与凌晨两点隔门发来的借款短信',
    clock: '01:52',
    bgmCue: 'bgm_123_rooftop_ledger',
    silentStart: true,
    steps: [
      {
        kind: 'custom_ch1_view',
        viewKind: 's1_2_three_weeks_and_loan',
        clock: '01:52',
        sceneShift: 'ch1_2_commerce_rooftop',
        bgmCue: 'bgm_123_rooftop_ledger',
        navTitle: 'Chase 备签冻结 & 凌晨借款',
        fallbackSummary: '在停车楼顶层将 $12,000 干净资金锁入 I-539 签证财力证明专户（留 $4,200 流动牌本）；02:18 回到阿罕布拉凌晨阳台，赔光床底铁盒老本的 Danny 人生第一次开口向你借 $3,000。',
        fallbackChoices: [
          { label: '痛快转他 $3,000，叮嘱先歇两天别去追输掉的锅', effects: { danny: 12, dannyBond: 2, ego: 3, rep: -4, dannyDebt: 3000, dannyLoan12Branch: 'warm' } },
          { label: '先追问哪几手输掉的，点破追百家乐漏洞并要求降级才转 $3,000', effects: { danny: -4, rep: 6, ego: -4, dannyDebt: 3000, dannyLoan12Branch: 'strict' } },
          { label: '只转 $1,500 止损救急，定下月底还款期限', effects: { danny: -10, ego: -5, rep: 4, dannyDebt: 1500, dannyLoan12Branch: 'half' } }
        ],
        caption: ''
      }
    ]
  },

  // ==================== 1-3: Dual Monitor Birth of "Justinian" ====================
  sl_1_3_vegas_grind_night: {
    id: 'sl_1_3_vegas_grind_night',
    stageId: '1-3',
    eyebrow: 'ACT 1 · DUAL MONITOR → BIRTH OF JUSTINIAN',
    title: '凌晨两点半 · 查士丁尼诞生夜',
    clock: '02:22',
    steps: [
      {
        kind: 'notes_edit',
        title: '线上资金风控与夏赛目标',
        lines: [
          { text: '赢两场小钱就回湾区投外包简历', crossed: false },
          { text: '单场锦标赛买入严控在总资金 5% 以内', crossed: false },
          { text: 'PKO 覆盖短码时：人头赏金直接折算进跟注底池赔率', crossed: false }
        ],
        strikeIndex: 0,
        appendLine: '新注册 ID：Justinian · 磨满四个月攒够 $32,000 六月进军维加斯',
        caption: '划掉最后一点退缩念头，把职业资金铁律钉在置顶第一页。',
        ctaLabel: '锁定资金铁律'
      },
      {
        kind: 'camera_selfie_flip',
        selfPreset: 'sgv_desk',
        rearPhoto: 'assets/photos/north_solver_3am.jpg',
        caption: '翻转后置镜头，拍下凌晨两点半次卧幽蓝发光的双显示器战位。',
        ctaLabel: '保存双屏战位照'
      },
      {
        kind: 'alarms_focus',
        caption: '开启周日赏金赛闹钟并切入专注勿扰模式，屏蔽一切场外干扰。',
        alarms: [
          { time: '02:30', label: 'GGPoker $525 周日赏金赛开赛', toggleTo: true }
        ],
        dndLabel: '多桌作战期间静音所有来电与群聊',
        ctaLabel: '开启专注勿扰 →'
      }
    ]
  },

  // ==================== 2-1: Arriving at Horseshoe Las Vegas ====================
  sl_2_1_vegas_arrival: {
    id: 'sl_2_1_vegas_arrival',
    stageId: '2-1',
    eyebrow: 'ACT 2 · MOJAVE DAWN → HORSESHOE LAS VEGAS',
    title: '三万二实盘 · 踏入世界大赛走廊',
    clock: '11:25',
    steps: [
      {
        kind: 'apple_pay',
        cardLabel: 'Chase Checking •••• 4092 ($32,000)',
        title: 'Horseshoe 19楼夏赛住宿分摊',
        amount: 980,
        payee: 'Danny',
        billId: 'vegas-motel',
        caption: '四个月线上苦战攒下 $32,000 干净子弹，入住第一时间结清 19 楼房费分摊。',
        ctaLabel: '确认支付住宿费 $980'
      },
      {
        kind: 'wallet_pass',
        passSpec: WALLET_PASSES['pass-wsop-2-1'],
        caption: '调出 WSOP #18 $1,500 夏季深筹赛电子检录凭证，准备前往银厅 42 号桌。',
        ctaLabel: '添加参赛证至钱包 →'
      }
    ]
  },

  // ==================== 2-2: The Viral 15-Second Clip Unmasks Justinian ====================
  sl_2_2_vegas_3am: {
    id: 'sl_2_2_vegas_3am',
    stageId: '2-2',
    eyebrow: 'ACT 2 · WSOP $3,000 6-MAX UNMASKING',
    title: '护栏外的镜头 · 全网寻找查士丁尼',
    clock: '15:50',
    steps: [
      {
        kind: 'reeftok_scroll',
        clips: [
          {
            author: '@vegas_rail_live',
            desc: '全网悬赏：四个月横扫高额桌的神秘 ID「Justinian」今夏到底有没有来 WSOP 现场？？ #WSOP #Poker',
            likes: '41.2K',
            src: 'assets/photos/wspt_feature_lights.jpg'
          },
          {
            author: '@sora.35mm',
            desc: 'Horseshoe 19F · 内华达被焊死的窗户与凌晨三点的制冰机 #35mm #ContaxT2',
            likes: '2.4K',
            src: 'assets/photos/sora_vegas_neon_profile.jpg'
          }
        ],
        caption: '开赛前刷到扑克圈热搜与神秘胶片摄影师 @sora.35mm 的动态。',
        ctaLabel: '收起短视频'
      },
      {
        kind: 'alarms_focus',
        alarms: [{ time: '16:00', label: 'WSOP #41 $3,000 6-Max 检录', toggleTo: true }],
        dndLabel: '六人短桌肉搏期间开启静音',
        caption: '按下勿扰开关，走向护栏外架满镜头的六人桌副舞台。',
        ctaLabel: '锁屏入座 6-Max →'
      }
    ]
  },

  // ==================== 2-3: Strip Live $50,000 1.0x Staking & @sora.35mm Stalk ====================
  sl_2_3_hcl_greenroom: {
    id: 'sl_2_3_hcl_greenroom',
    stageId: '2-3',
    eyebrow: 'ACT 2 · STRIP HIGH STAKES LIVESTREAM',
    title: '演播厅绿屋 · 五万刀平价拆股与红灯亮起',
    clock: '16:38',
    steps: [
      {
        kind: 'staking_sheet',
        id: 'stake-strip-2-3',
        title: 'Strip Live $50/$100 焦点直播桌平价分股单',
        totalAmount: 50000,
        rows: [
          { holder: 'Justin (自持主仓)', pct: '70%', amount: 35000, status: '已锁仓' },
          { holder: '老 Ray (1.0 平价)', pct: '15%', amount: 7500, status: '已到账' },
          { holder: 'Danny (1.0 平价)', pct: '10%', amount: 5000, status: '已到账' },
          { holder: '阿Ken (1.0 平价)', pct: '5%', amount: 2500, status: '已到账' }
        ],
        terms: '严守资金风控：总资金 $38,000 绝不全压单桌，释出 30% 平价份额凑齐 $50,000 演播厅铁笼买入，当晚下播即刻按比例清算。',
        caption: '两场锦标赛痛失手链后，你严守风控底线签下五万美金直播桌平价分股单。',
        ctaLabel: '签名确认锁仓 · Justin'
      },
      {
        kind: 'ins_profile_stalk_dm',
        handle: 'sora.35mm',
        displayName: 'Sora · 35mm',
        bio: 'Contax T2 · 35mm film · Nevada windows bolted shut.',
        accidentalLike: true,
        posts: [
          { id: 'sora_1', img: 'assets/photos/sora_contax_mirror.jpg', likes: '1,842', caption: '03:14 AM · 钛银 T2 最后一格。' },
          { id: 'sora_2', img: 'assets/photos/sora_darkroom_ruby.jpg', likes: '2,319', caption: 'Darkroom safelight · 暗房红灯。' },
          { id: 'sora_3', img: 'assets/photos/sora_vegas_neon_profile.jpg', likes: '1,605', caption: 'Strip rain · 聚光灯外头。' }
        ],
        caption: '候场时点进 @sora.35mm 的胶片主页，手指一滑误触双击红心，心跳漏了一拍赶紧秒点取消。',
        ctaLabel: '迅速退出主页'
      },
      {
        kind: 'wallet_pass',
        passSpec: WALLET_PASSES['pass-hcl-2-3'],
        caption: '调出演播厅 1 号主位 RFID 通行卡，门外导播已经在倒数开播。',
        ctaLabel: '亮出通行卡，步入聚光灯 →'
      }
    ]
  },

  // ==================== 3-1: Mulholland Gate 0819 & Silencing Danny ====================
  sl_3_1_mulholland_gate: {
    id: 'sl_3_1_mulholland_gate',
    stageId: '3-1',
    eyebrow: 'ACT 3 · RFID BUMHUNT → MULHOLLAND GATE 0819',
    title: '回撤阴霾与半山迷雾铁门',
    clock: '23:06',
    steps: [
      {
        kind: 'notes_edit',
        title: '七月资金回撤与半山探路底线',
        lines: [
          { text: 'Strip 直播夜高点总资金：$109,200', crossed: true },
          { text: 'RFID 底牌全网公开后遭针对性围猎，回撤至 $71,140', crossed: false },
          { text: '今晚 Mulholland 0819 暖场局：最多只掏 $5,000 试水', crossed: false }
        ],
        strikeIndex: 0,
        appendLine: '机械臂若是真随机，正好拿私局老板补回线上掉的血',
        caption: '三周被全网拿着直播录像针对的烦躁，让你把目光投向了免抽水的比佛利半山。',
        ctaLabel: '记下止损底线'
      },
      {
        kind: 'open_thread',
        contact: 'Sora',
        statusSub: 'iMessage · Mulholland Dr',
        seedHistory: [
          { dir: 'in', text: '山腰起雾了 铁门密码 0819 进来右转停露台下就行' }
        ],
        caption: '看着 Sora 发来的四位门禁数字，方向盘拐进了穆赫兰道。'
      },
      {
        kind: 'banner_interrupt',
        contact: 'Danny',
        title: 'Danny',
        preview: '老 Ray 刚提醒过别碰半山无监管私局！！你定位怎么往比佛利山上开了？！',
        ctaLabel: '划开警告，切去勿扰设置'
      },
      {
        kind: 'alarms_focus',
        alarms: [{ time: '23:15', label: '半山私宅静音入场', toggleTo: true }],
        dndLabel: '开启勿扰模式 · 屏蔽 Danny 连环来电',
        caption: '不想听 Danny 喋喋不休的劝阻，你亲手按下勿扰开关，将整个屏幕调暗。',
        ctaLabel: '锁屏输入 0819 进门 →'
      }
    ]
  },

  // ==================== 3-2: Locking $85,000 Wire & "@sora.35mm User not found" ====================
  sl_3_2_vault_wire: {
    id: 'sl_3_2_vault_wire',
    stageId: '3-2',
    eyebrow: 'ACT 3 CLIMAX · $85,000 ESCROW WIRE',
    title: '八万五千美金全仓落锁 · 仅余 $140.00',
    clock: '23:50',
    steps: [
      {
        kind: 'staking_sheet',
        id: 'escrow-oak-haven-3-2',
        title: 'Oak Haven 地下恒温玻璃房闭门托管单',
        totalAmount: 85000,
        rows: [
          { holder: 'Justin (全仓电汇锁入)', pct: '100%', amount: 85000, status: '不可中途撤回' },
          { holder: 'Chase •••• 4092 剩余活期', pct: '—', amount: 140, status: '仅余油费' }
        ],
        terms: '上周二楼暖场局轻松赢走 +$14,000 的甜头让你彻底卸下防备——签下名字，将整整 $85,000 身家锁入地下室托管池。',
        caption: '自以为已经算穿他们双人挤压破绽的你，毫不犹豫在平板上签下了自己的名字。',
        ctaLabel: '签名锁入 $85,000 托管池 · Justin'
      },
      {
        kind: 'mail_action',
        actionKind: 'archive',
        from: 'Chase Wire Services',
        time: '23:52',
        subject: 'Outgoing Wire Completed: -$85,000.00',
        bodyLines: [
          'Beneficiary: Oak Haven Private Escrow LLC.',
          'Available Checking •••• 4092 Balance: $140.00.'
        ],
        caption: '活期余额跳成 $140.00 的下一秒，管家收走了所有手机锁入金属屏蔽匣。',
        ctaLabel: '交出手机，走下螺旋楼梯 →'
      }
    ]
  },

  // ==================== 4-1: Deleted @sora.35mm + 142,800 Hands Red Line + $1M Forum Challenge! ====================
  sl_4_1_motel_zero: {
    id: 'sl_4_1_motel_zero',
    stageId: '4-1',
    eyebrow: 'ACT 4 · FROM $500 NL25 TO $1,000,000 CHALLENGE',
    title: '空号断念 · 斜刺苍穹的红线战书',
    clock: '20:35',
    steps: [
      {
        kind: 'ins_profile_stalk_dm',
        mode: 'deleted',
        handle: 'sora.35mm',
        displayName: 'Instagram 用户',
        statusTitle: '用户不存在 · User not found',
        statusSub: '该页面不可用。链接可能已失效，或该账号已被永久注销。',
        dmDraft: '连19楼制冰机那晚也是算好的吗',
        caption: '在 204 室雨夜之后最后点开一次那个空号，敲出半行质问又逐字删空——从此只信自己手里的筹码。',
        ctaLabel: '彻底关掉空号页面'
      },
      {
        kind: 'notes_edit',
        title: '九十二天苦修实录（$500 → $520,000）',
        lines: [
          { text: '第 1 周：Danny 凑整 $500，严格打 20 买入 NL25（$0.10/$0.25）', crossed: true },
          { text: '第 6 周：连跨 NL200 至 NL2000，非摊牌红线一路斜刺苍穹', crossed: true },
          { text: '第 92 天：142,800 手实盘净赢突破 $520,000，划拨 $300,000 锁入滚动擂台托管', crossed: false }
        ],
        appendLine: '今晚连战 Linus、Galfond、Jungleman——零例外！',
        caption: '没有靠一分钱赌命翻本，十四万手纪律如铁的实盘让你重新站回世界最顶端。',
        ctaLabel: '打开 TwoPlusTwo 论坛发帖'
      },
      {
        kind: 'forum_thread',
        id: 'forum-justinian-1m-challenge',
        forum: 'TwoPlusTwo',
        author: 'Justinian',
        badge: 'Verified High-Stakes Grinder',
        threadTitle: '[OFFICIAL] THE JUSTINIAN CHALLENGE — $300K Rolling Escrow, 3:1 Side Odds, ZERO Exceptions',
        statsLine: '142,800 Hands Verified · $500 (NL25) → $520,410 · Non-Showdown Red Line +11.4 BB/100',
        graphPoints: [500, 1800, 4900, 12400, 19800, 38000, 52000, 89000, 134000, 196000, 268000, 345000, 432000, 520000],
        comments: [
          { user: 'LLinusLLove', text: 'Escrow confirmed. Seated at Table 1 whenever you are ready.', score: 842 },
          { user: 'OMGClayAiken (Phil Galfond)', text: 'Zero exceptions? Respect. Put me down for Round 2.', score: 1105 },
          { user: 'Jungleman', text: 'Save some roll for Round 3 kid, I am bringing the heat.', score: 976 }
        ],
        composeReply: 'Rolling $300,000 escrow is live. All challengers welcome—Phil Galfond and Jungleman included. See you at 21:00 PT.',
        caption: '在全地球高额牌手的注视下敲下零例外战书，锁定三十万美金滚动托管池！',
        ctaLabel: '发布战书 · Lock $300K Escrow →'
      }
    ]
  },

  // ==================== 4-2: Night Flight Across the Pacific to Taipei ====================
  sl_4_2_flight_taipei: {
    id: 'sl_4_2_flight_taipei',
    stageId: '4-2',
    eyebrow: 'ACT 4 · 36,000 FT OVER NORTH PACIFIC',
    title: '三万六千英尺 · 飞赴台北第一冠',
    clock: '04:36',
    steps: [
      {
        kind: 'wallet_pass',
        passSpec: WALLET_PASSES['pass-br11-tpe'],
        caption: '连斩三大单挑宗师次日，夜航客机越过国际日期变更线飞向台北。',
        ctaLabel: '收起长荣登机牌'
      },
      {
        kind: 'facetime_hesitate_cancel',
        contact: '老妈',
        selfPreset: 'hero_plane',
        caption: '万米高空看着老妈头像，想等真正捧起第一座线下大赛金杯再堂堂正正拨过去。',
        ctaLabel: '等夺冠再拨视频'
      },
      {
        kind: 'flight_tracker',
        airline: 'EVA Air · 长荣航空 BR11',
        fromCode: 'LAX',
        fromCity: '洛杉矶',
        toCode: 'TPE',
        toCity: '台北桃园',
        progress: 0.78,
        altitude: '36,000 ft',
        speed: '542 kt',
        eta: '剩余 2 小时 45 分',
        caption: '航旅雷达上，白色小飞机正穿过北太平洋破晓前的深蓝晨雾。',
        ctaLabel: '切到舷窗相机'
      },
      {
        kind: 'camera_selfie_flip',
        selfPreset: 'hero_plane',
        rearPhoto: 'assets/photos/pacific_wing_dawn.jpg',
        caption: '翻转镜头拍下机翼外第一抹破晓金光——大满贯征途正式拉开序幕。',
        ctaLabel: '准备降落台北 →'
      }
    ]
  },

  // ==================== 4-3: Barcelona Daylight Reunion with Sora ====================
  sl_4_3_barcelona_train: {
    id: 'sl_4_3_barcelona_train',
    stageId: '4-3',
    eyebrow: 'ACT 4 · PORT OLÍMPIC BARCELONA',
    title: '地中海阳光 · 来自西班牙新号的问候',
    clock: '14:05',
    steps: [
      {
        kind: 'safari_search',
        query: 'EPT Barcelona €5,300 Main Event Feature Table Draw',
        url: 'pokernews.com/ept-barcelona',
        resultTitle: 'EPT Barcelona TV Table: Justinian, Mateos, Chidwick, Fedor Holz & Sora',
        resultSnippet: 'Taipei Champion Justinian takes Seat 3 facing European titans—and Sora in Seat 7.',
        caption: '刷新 EPT 官方电视桌座位表时，7 号位那个熟悉的名字映入眼帘。',
        ctaLabel: '查看锁屏新消息'
      },
      {
        kind: 'lock_push',
        app: 'msg',
        contact: 'Sora',
        title: '+34 612 ••• 809 (Sora)',
        time: '14:08',
        body: '今天没有屏蔽器也没有暗门，头顶八台摄像机，电视桌见 Justinian。',
        caption: '一条西班牙本地号码发来的短信跳上屏幕。'
      },
      {
        kind: 'open_thread',
        contact: 'Sora',
        statusSub: 'iMessage · Barcelona',
        caption: '看着那个久违的语气，你平静地吸了一口地中海带着咸味的海风。'
      },
      {
        kind: 'choice',
        contact: 'Sora',
        choices: [
          {
            label: '欢迎走到太阳底下 3号位对7号位 一颗子儿都不会让',
            sendText: '欢迎走到太阳底下 待会儿3号位对7号位 我半颗筹码都不会手软',
            replyBeats: ['求之不得 检录口见'],
            effects: { elenaTension: 2, soraWarmth: 1 }
          },
          {
            label: '保护好你的五千三百欧报名费 别还没碰到我就出局了',
            sendText: '看紧你的起始筹码 别还没撑到跟我单挑就让Mateos清出去了',
            replyBeats: ['管好你自己吧 台北冠军'],
            effects: { soraWarmth: 2, elenaSpark: true }
          }
        ]
      }
    ]
  },

  // ==================== 4-4: Macau Typhoon 2-Page Clean Swap with Arron Zang ====================
  sl_4_4_macau_typhoon: {
    id: 'sl_4_4_macau_typhoon',
    stageId: '4-4',
    eyebrow: 'ACT 4 · COTAI SIGNAL NO. 8 TYPHOON',
    title: '八号风球夜 · 两页君子换股单',
    clock: '19:52',
    steps: [
      {
        kind: 'staking_sheet',
        id: 'swap-macau-arron-4-4',
        title: '澳门 $25,000 台风豪客赛 · 两页对等换股协议',
        totalAmount: 25000,
        rows: [
          { holder: 'Justin ↔ 老臧 (对等互换)', pct: '15%', amount: 3750, status: '零回补捆绑' },
          { holder: '个人独立实盘自持', pct: '85%', amount: 21250, status: '当场结清' }
        ],
        terms: '君子之约仅两页白纸：双方仅就本场 $25,000 豪客赛对等互换 15% 奖金权益，不设任何跨场次亏损回补（Zero Makeup）与人身依附条款。',
        caption: '对比当年差点把人吞没的地下黑箱，老臧递来的这两页白纸干脆坦荡得令人心安。',
        ctaLabel: '落笔签署君子换股单 · Justin'
      },
      {
        kind: 'alarms_focus',
        alarms: [{ time: '20:15', label: '路氹 $25,000 台风豪客赛开赛', toggleTo: true }],
        dndLabel: '台风夜超高额决战开启静音',
        caption: '窗外狂风暴雨横抽幕墙，锁屏推开 VIP 锦标赛厅大门。',
        ctaLabel: '步入澳门豪客赛厅 →'
      }
    ]
  },

  // ==================== 5-1: Jeju Arrival & Spotting Marcus/Victor on the Draw ====================
  sl_5_1_jeju_arrival: {
    id: 'sl_5_1_jeju_arrival',
    stageId: '5-1',
    eyebrow: 'ACT 5 · JEJU $50,000 RFID DAYLIGHT RECKONING',
    title: '落地济州岛 · 签表上的旧名字',
    clock: '13:45',
    steps: [
      {
        kind: 'wallet_pass',
        passSpec: WALLET_PASSES['pass-ke-cju'],
        caption: '携欧亚双冠与百万军火库飞抵济州岛，调出航班凭证步出到达大厅。',
        ctaLabel: '收起登机牌'
      },
      {
        kind: 'safari_search',
        query: 'Jeju $50,000 SHR Opener RFID Table 1 Draw',
        url: 'triton-series.com/jeju-opener',
        resultTitle: 'Table 01 RFID Live: Justinian (Seat 1), Marcus (Seat 2), Victor (Seat 6), Aaron Zang',
        resultSnippet: 'Global broadcast with 8 HD cameras and 15-min security delay begins at 14:10 KST.',
        caption: '看着签表上孤零零暴露在 RFID 镜头下的 Marcus 与 Victor，你嘴角浮起一丝冷意。',
        ctaLabel: '拍张海雾发给 Danny'
      },
      {
        kind: 'camera_selfie_flip',
        selfPreset: 'macau_suite',
        rearPhoto: 'assets/photos/jeju_basalt_fog.jpg',
        caption: '对着窗外彻底散去浓雾的玄武岩海岸按下一张快门——阳光正好。',
        ctaLabel: '前往一号直播舞台清算 →'
      }
    ]
  },

  // ==================== 5-2: Triton $100K Trident Prep ====================
  sl_5_2_triton_hundred: {
    id: 'sl_5_2_triton_hundred',
    stageId: '5-2',
    eyebrow: 'ACT 5 · TRITON $100,000 SUPER HIGH ROLLER',
    title: '十万美金报名函 · 冲击三叉戟金杯',
    clock: '16:10',
    steps: [
      {
        kind: 'mail_action',
        actionKind: 'sign',
        from: 'Triton Tournament Director',
        time: '15:55',
        subject: '$100,000 Main Event Buy-In Receipt & Broadcast Release',
        bodyLines: [
          'Buy-In Settled: $100,000.00 (100% Self-Backed Clean Roll).',
          'Table 01 Lineup: Jason Koon, Fedor Holz, Stephen Chidwick, Aaron Zang, Sora, Justinian.'
        ],
        caption: '百分百自有干净资金签署十万美金主赛确认函，向大满贯第三冠进发。',
        ctaLabel: '签署十万刀参赛函 · Justin'
      },
      {
        kind: 'alarms_focus',
        alarms: [{ time: '16:30', label: 'Triton $100K 主赛决赛台检录', toggleTo: true }],
        dndLabel: '冲击三叉戟期间开启深度专注',
        caption: '清屏静心，迈向黑金主舞台。',
        ctaLabel: '登台争夺三叉戟 →'
      }
    ]
  },

  // ==================== 5-3: WSOP Main Event Day 7 Final Table Bubble ====================
  sl_5_3_wsop_bubble: {
    id: 'sl_5_3_wsop_bubble',
    stageId: '5-3',
    eyebrow: 'ACT 5 · RETURN TO HORSESHOE LAS VEGAS',
    title: '东走廊墙角插座 · 8,600 人剩最后 18 人',
    clock: '21:05',
    steps: [
      {
        kind: 'photo_clue',
        src: 'assets/photos/vegas_convention_corridor.jpg',
        zoomOrigin: [68, 74],
        callout: '一年前电量只剩 18% 蹲着借电的墙角插座——如今门内是 WSOP 万人主赛最后两张桌子。',
        caption: '路过 Horseshoe 东侧长廊时停步看了一眼那个熟悉的墙角。',
        ctaLabel: '收起照片，平复呼吸'
      },
      {
        kind: 'alarms_focus',
        alarms: [{ time: '21:20', label: 'WSOP 主赛 Day 7（18进9泡沫战）', toggleTo: true }],
        dndLabel: '万人主赛终极泡沫开启勿扰',
        caption: '摸了摸口袋里的摩根银元，推开主转播厅大门。',
        ctaLabel: '踏入 18 进 9 决胜桌 →'
      }
    ]
  },

  // ==================== 5-4: WSOP $10,000 World Championship Final Table Eve ====================
  sl_5_4_kpc_summit: {
    id: 'sl_5_4_kpc_summit',
    stageId: '5-4',
    eyebrow: 'GRAND FINALE · WSOP $10,000 WORLD CHAMPIONSHIP',
    title: '世界之巅前夜 · 拨通家的约定',
    clock: '19:35',
    steps: [
      {
        kind: 'forum_thread',
        id: 'forum-wsop-grand-slam-eve',
        forum: 'r/poker',
        author: 'PokerGrandSlamBot',
        badge: 'Megathread · 318K Watching',
        threadTitle: '[WSOP FINAL TABLE] Chip Leader Justinian vs Phil Ivey, Negreanu & Chidwick for $10,000,000 & The 4th Crown!',
        statsLine: 'Taipei (#1) ✓ · EPT Barcelona (#2) ✓ · Triton $100K Trident (#3) ✓ · WSOP Main Event (#4) TONIGHT',
        graphPoints: [3200, 32000, 109000, 140, 500, 520000, 890000, 1450000, 2800000, 4600000],
        comments: [
          { user: 'BayAreaExSWE', text: 'Google laid this man off 22 months ago and tonight he is heads-up with immortality against Phil Ivey.', score: 4920 },
          { user: 'VegasOldSchool', text: 'Came back from $140 in a motel room without borrowing a dime of shady stake. Absolute legend.', score: 3610 }
        ],
        composeReply: 'One table left. See you under the lights.',
        caption: '看着那条从 $3,200 跌落 $140 又直冲云霄的人生曲线，指尖稳得没有一丝颤抖。',
        ctaLabel: '留下赛前寄语'
      },
      {
        kind: 'open_thread',
        contact: '老妈',
        statusSub: '短信 · 北京客厅',
        caption: '入场前点开老妈的对话框。'
      },
      {
        kind: 'incoming',
        contact: '老妈',
        beats: [
          '你爸刚把牛津词典端端正正摆电视机前头了 二姨一家全让我屏蔽得死死的',
          '不管今晚拿第几名 打完最后一手牌记得按绿键给家里弹视频 妈把灯留到天亮等你！'
        ]
      },
      {
        kind: 'choice',
        contact: '老妈',
        promptHint: '上场前给老妈回最后一句',
        choices: [
          {
            label: '放心吧妈 打完最后一手牌我当场给您和老爸拨 FaceTime！',
            sendText: '等我好消息妈 打完最后一手牌当场给您和老爸弹视频！',
            replyBeats: ['好！！平平安安上台 开开心心下桌！'],
            effects: { dannyBond: 2, homecomingPact: true }
          },
          {
            label: '让老爸别紧张 今晚这第四顶王冠我拿定了',
            sendText: '让老爸把茶泡好 今晚把最后这条世界冠军金手链拿回来给你们看',
            replyBeats: ['哎！！老陈家等着给你接风！'],
            effects: { dannyBond: 1, coldness: 1, homecomingPact: true }
          }
        ]
      },
      {
        kind: 'wallet_pass',
        passSpec: WALLET_PASSES['pass-wsop-final-nine'],
        caption: 'WSOP 世界锦标赛九人决赛桌 1 号筹码王通行证滑入屏幕。',
        ctaLabel: '亮出决赛桌通行证'
      },
      {
        kind: 'alarms_focus',
        alarms: [{ time: '20:00', label: 'WSOP $10,000 世界冠军决赛桌开赛', on: true }],
        dndLabel: '开启终章决赛勿扰模式',
        caption: '关掉全世界一切杂音——门外只剩 Phil Ivey、Daniel Negreanu 与最后那条钻石金手链。',
        ctaLabel: '锁屏，准备登台'
      },
      {
        kind: 'banner_interrupt',
        contact: 'Danny',
        preview: '“我、老 Ray、老臧还有 19 楼那位全在看台第一排！去拿属于你的四大满贯吧，查士丁尼！！”',
        autoOpenThread: false,
        ctaLabel: '收起手机，迈入世界之巅聚光灯 →'
      }
    ]
  },

  // ==================== POST-VICTORY EPILOGUE: Pressing Mom's FaceTime After 22 Months! ====================
  sl_5_4_post_grand_slam: {
    id: 'sl_5_4_post_grand_slam',
    stageId: '5-4',
    eyebrow: 'EPILOGUE · 22 MONTHS LATER',
    title: '终于按下的绿色视频键',
    clock: '04:28',
    steps: [
      {
        kind: 'facetime_call',
        callSpec: FACETIME_CALL_SCRIPTS.mom_grand_slam_home,
        caption: '手腕上戴着温热的 WSOP 世界冠军金手链，这一次手指再没有半秒犹豫，稳稳按下了老妈的 FaceTime 绿色呼叫键。',
        ctaLabel: '挂断团圆视频，迎接拉斯维加斯破晓 →'
      }
    ]
  }
};

export const STAGE_SCREENLIFE_MAP = {
  '1-1': 'sl_1_1_layoff_car',
  '1-2': 'sl_1_2_s1_fedex',
  '1-3': 'sl_1_3_vegas_grind_night',
  '2-1': 'sl_2_1_vegas_arrival',
  '2-2': 'sl_2_2_vegas_3am',
  '2-3': 'sl_2_3_hcl_greenroom',
  '3-1': 'sl_3_1_mulholland_gate',
  '3-2': 'sl_3_2_vault_wire',
  '4-1': 'sl_4_1_motel_zero',
  '4-2': 'sl_4_2_flight_taipei',
  '4-3': 'sl_4_3_barcelona_train',
  '4-4': 'sl_4_4_macau_typhoon',
  '5-1': 'sl_5_1_jeju_arrival',
  '5-2': 'sl_5_2_triton_hundred',
  '5-3': 'sl_5_3_wsop_bubble',
  '5-4': 'sl_5_4_kpc_summit'
};

export function getScreenlifeSequence(id) {
  return SCREENLIFE_SEQUENCES[id] || null;
}

export function getFaceTimeScript(id) {
  return FACETIME_CALL_SCRIPTS[id] || FACETIME_CALL_SCRIPTS.mom_act1;
}

export function getOsLifeState(city = 'la', career = null) {
  const key = OS_LIFE_STATE[city] ? city : 'la';
  const base = JSON.parse(JSON.stringify(OS_LIFE_STATE[key]));
  if (career && hasSoraVanished(career)) {
    base.soraDeleted = true;
  }
  return base;
}
