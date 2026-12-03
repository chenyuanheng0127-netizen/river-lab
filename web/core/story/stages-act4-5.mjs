// Career Mode Act 4 Part 1 Scripts (Stages 4-1 .. 4-2) — Protagonist: Justin (Online ID: Justinian)
// 4-1: $500 -> $520K NL25-to-HighStakes Red-Line Grind + "The Justinian $1M HU Challenge" (Linus -> Galfond -> Jungleman)
// 4-2: WPT/APT Taipei Main Event (Grand Slam Crown #1 & Overcoming Live Scared Money with Arron Zang)

export const STAGES_ACT_4_5 = {
  // =========================================================================
  // 4-1: The Justinian $1M Heads-Up Challenge
  // =========================================================================
  '4-1': {
    clock: { time: '20:55', date: '10月25日 星期日', bat: 96, carrier: 'Spectrum Fiber' },
    dateTag: '归零第 92 天 · 十四万手红线与百万擂台夜',
    venue: '阿罕布拉双屏暗室 · The Justinian 百万美金单挑擂台',
    sceneId: 'sgv_shared_desk_dawn',
    tableTheme: 'online_dark_desk',
    broadcast: true,
    roomCaption: '整整九十二个日夜，你从 NL25（$0.10/$0.25）二十个买入起步，熬过 142,800 手牌将 $500 实盘滚上 $520,000。今晚，$300,000 滚动托管金已锁入公证账户——三位世界单挑宗师依次登门攻擂！',
    leaveLabel: '锁定 $300K 滚动托管池，迎战首轮攻擂宗师 Linus Loeliger →',
    lockNotifs: [
      { app: 'safari', title: 'TwoPlusTwo 置顶战书', time: '20:30', body: '「THE JUSTINIAN CHALLENGE：3 赔 1 外围赔率，零例外——含 Galfond 与 Jungleman」' },
      { app: 'mail', title: 'High-Stakes Escrow', time: '20:42', body: 'Rolling $300,000 Challenge Escrow Active · Round 1 vs LLinusLLove Ready' }
    ],
    introMessages: [],
    outroMessages: [],
    inPersonBeats: [
      {
        id: '4-1-arrive-danny',
        phase: 'arrival',
        speaker: 'Danny',
        speakerId: 'Danny',
        pose: 'corridor_lean',
        line: '（把一壶刚泡的浓黑咖啡搁在桌角，盯着左屏 TwoPlusTwo 破百万浏览的战书帖倒吸一口凉气）三个月前揣着五百刀去打两毛五分钱盲注连点外卖都省，今晚拿三十万美金滚动托管单挑全地球最强的三尊大神——Linus 已经坐进 4 号位了，顶不顶得住？',
        choices: [
          {
            label: '十四万手红线是一手一手磨出来的 今晚没有半点水分',
            reply: '从二十五刀买入爬回来这九十天，所有花架子早磨没了。Linus 平衡得再完美也是血肉之躯，开战吧。',
            speakerReply: 'Twitch 转播间已经十万人蹲守了，去把查士丁尼的旗重新插回山顶！',
            effects: { dannyBond: 2 }
          },
          {
            label: '零例外战书是我自己敲出去的 来几个接几个',
            reply: '既然敢写「Phil Galfond 与 Jungleman 绝不例外」，今晚就没给自己留后路。帮我把房门反锁。',
            speakerReply: '霸气！门外天塌下来我都给你顶着，专心拆解他们！',
            effects: { coldness: 2 }
          }
        ]
      },
      {
        id: '4-1-mid-gauntlet',
        phase: 'mid',
        speaker: 'Danny',
        speakerId: 'Danny',
        pose: 'coach_standing',
        line: '（压着嗓子挥了下拳头）第一轮过关，Linus 认输敲 GG 了！第二轮 Phil Galfond 跟压轴的 Jungleman 已经在等候通道热身——记住 Galfond 最爱河牌打极薄价值，别被他温文尔雅的下注尺寸骗了！',
        choices: [
          {
            label: '他敢打薄价值 我就在过牌线埋好极化加注等他',
            reply: 'Galfond 的薄价值线越厚，面对河牌超池反推就越难受。喝口黑咖啡，直接开第二轮！',
            speakerReply: '头脑清醒得吓人！继续冲！',
            effects: { coldness: 2 }
          },
          {
            label: '帮我递条湿毛巾擦把脸 后面两场才是真硬仗',
            reply: '跟 Linus 对抗太烧精力了，擦把冷水脸清清神，把 Galfond 和 Jungleman 一鼓作气拿下来。',
            speakerReply: '冰毛巾早备好了，接稳！',
            effects: { dannyBond: 2 }
          }
        ]
      },
      {
        id: '4-1-exit-win',
        phase: 'exit',
        branch: 'win',
        speaker: 'Danny',
        speakerId: 'Danny',
        pose: 'corridor_lean',
        line: '赢了！！连斩 Linus、Phil Galfond、Jungleman 三大宗师，连托管带外围赔付一举冲破六十万美金大关！整个扑克界论坛服务器都快给你干宕机了——接下来往哪儿走，留在网上当一辈子幽灵皇帝？',
        choices: [
          {
            label: '线上已经打穿了 订机票飞台北和巴塞罗那 我要去拿线下四大满贯',
            reply: '躲在屏幕后面算不算真翻身，得回到有真人、有裁判、有阳光的赛场检验。第一站飞台北打 WPT/APT 主赛，我要把现代扑克四大满贯一座一座赢回来！',
            speakerReply: '卧槽，四大满贯？！行，护照找出来，兄弟陪你把整个地球的奖杯全搬回阿罕布拉！',
            effects: { dannyBond: 2 }
          },
          {
            label: '先去台北破掉线下心魔 明年去济州岛和维加斯结总账',
            reply: '比佛利那晚留下的线下阴影，必须靠公开主赛的冠军金杯亲手敲碎。明晚飞台北！',
            speakerReply: '干脆利落！这就给你查长荣航空夜航航班！',
            effects: { coldness: 2, dannyBond: 1 }
          }
        ]
      },
      {
        id: '4-1-exit-bust',
        phase: 'exit',
        branch: 'bust',
        speaker: 'Danny',
        speakerId: 'Danny',
        pose: 'corridor_lean',
        line: '毕竟是人类单挑天花板的三连关，有一条街频率被抓死很正常。滚动托管本金还在，调整过牌跟注线的保护牌再来守擂！'
      }
    ],
    phoneEvents: [
      {
        id: 'pe-4-1-oldray-escrow',
        trigger: 'hand_shuffle',
        minHand: 2,
        from: '老 Ray',
        preview: '刚在维加斯看到你挂出去的 3 赔 1 零例外托管单，好骨气！！',
        attachment: {
          type: 'photo',
          src: 'assets/photos/justinian_escrow_receipt.jpg',
          alt: 'THE JUSTINIAN CHALLENGE 三十万美金滚动托管与零例外战书公证页'
        },
        turns: [
          {
            id: 'root',
            beats: [
              '八月之后整整三个月没听见你的动静 老头子我还怕你一蹶不振了',
              '结果今天一看论坛——从NL25二十五刀买入硬磨十四万手打回五十万 还敢给Galfond和Jungleman开零例外战书！'
            ],
            choices: [
              {
                label: '在204旅馆想明白了 只有一块砖一块砖重砌的本事谁也抢不走',
                sendText: '摔进泥里才听懂您当年的话 这十四万手没有一分侥幸 今晚打完我就重回公开巡回赛',
                replyBeats: [
                  '好！！这才是真正脱胎换骨的大牌手！真去台北打亚洲主赛记得找老臧喝杯茶！'
                ],
                effects: { dannyBond: 2 },
                endChat: true
              },
              {
                label: '正在跟Linus拼按钮位3-bet频率 守下擂台给您报喜',
                sendText: '第一轮正跟Linus贴身换血 等我把三轮全守下来给您报信',
                replyBeats: [
                  '稳住呼吸 狠狠打！'
                ],
                effects: { coldness: 1 },
                endChat: true
              }
            ]
          }
        ]
      },
      {
        id: 'pe-4-1-galfond-respect',
        trigger: 'night_return',
        from: 'Phil Galfond',
        preview: '打得太漂亮了 Justinian，很久没遇到这么干净的河牌反推了。',
        turns: [
          {
            id: 'root',
            beats: [
              '打得漂亮 Justinian',
              '第二轮第64手你在河牌过牌加注反推我那组两对 是我今年见过最锋利的平衡线',
              '很难想象三个月前你还在打两毛五分钱的桌子'
            ],
            choices: [
              {
                label: '看你的教学视频长大的 能正面赢你一轮是我的荣幸',
                sendText: '刚学线上那会儿看了几十遍你的复盘视频 今天能在真金白银单挑桌赢下一轮 荣幸之至',
                replyBeats: [
                  '现在轮到我把你的录像剪进教材里了 祝你线下巡回赛一路顺风！'
                ],
                effects: { dannyBond: 1 },
                endChat: true
              },
              {
                label: '因为你在转牌打七成池的时候 范围里已经没有坚果顺了',
                sendText: '你在转牌选70%尺寸的时候就已经把顶顺筛出去了 我只是顺着数学推到底',
                replyBeats: [
                  '哈哈 一点面子都不留！明年夏天维加斯见朋友！'
                ],
                effects: { coldness: 1 },
                endChat: true
              }
            ]
          }
        ]
      }
    ],
    tableMilestones: {
      arrival: ['首轮攻擂者瑞士平衡之神 Linus Loeliger 入座，十万观众涌入公证直播间！'],
      midGame: ['过牌跟注线里深埋强牌截断 Linus 攻势，紧接着第二轮迎战单挑哲学家 Phil Galfond！'],
      bubble: ['压轴决死战直面狂魔 Jungleman，四 bet 底池河牌全下——你数清阻断张冷静按下跟注键！'],
      headsUp: ['三战全胜守擂成功！从 $500 泥潭到线上封神，「Justinian」正式启程奔赴台北冲击第一座大满贯王冠！']
    },
    winFinale: {
      eyebrow: 'THE JUSTINIAN CHALLENGE · 3-0 SWEEP',
      title: '连斩三大单挑宗师，携六十万实盘出征四大满贯',
      body: '当 Jungleman 在聊天框敲出最后一行 GG，那条从 $500 斜刺苍穹跨过六十万美金的红线正式写进线上扑克史册。你合上发烫的笔记本，订下飞往台北桃园的长荣夜航机票——现代扑克四大满贯的第一顶王冠，正在太平洋彼岸等你。'
    },
    bustFinale: {
      eyebrow: 'CHALLENGE ARENA · RECALIBRATE',
      title: '单挑巅峰的毫厘之争',
      body: '面对人类最顶尖的 1v1 大脑，任何一条街的范围失衡都会被立刻放大。复盘重整，再开擂台！'
    }
  },

  // =========================================================================
  // 4-2: WPT / APT Taipei Main Event — Grand Slam Crown #1 & Curing Live Scared Money
  // =========================================================================
  '4-2': {
    clock: { time: '14:15', date: '11月20日 星期五', bat: 86, carrier: '台湾大哥大 5G' },
    dateTag: '台北冬雨 · 大满贯第一冠攻坚战',
    venue: '台北信义国际会展中心 · WPT/APT 亚洲主赛决赛厅',
    sceneId: 'taipei_grand_hyatt',
    tableTheme: 'taipei_tour',
    broadcast: true,
    roomCaption: '台北十一月的细雨敲打着骑楼檐角。这是比佛利雨夜之后你第一次重新摸到实体筹码——指尖刚触到筹码边缘，地下室那晚被三人围猎的寒意还是让手指僵了半秒。',
    leaveLabel: '喝干纸杯里的热乌龙，迈步坐进台北主赛焦点桌 →',
    lockNotifs: [
      { app: 'safari', title: 'Somuchpoker 赛况快讯', time: '13:45', body: '线上百万擂台霸主 Justinian 空降台北主赛，同桌遭遇老臧与 Elton Tsang！' },
      { app: 'msg', title: 'Danny', time: '14:02', body: '饶河街胡椒饼替你探好路了！记住这儿头顶全是裁判，别自己吓自己！', contact: 'Danny' }
    ],
    introMessages: [],
    outroMessages: [],
    inPersonBeats: [
      {
        id: '4-2-arrive-arron',
        phase: 'arrival',
        speaker: '老臧',
        speakerId: 'arron',
        variant: '老臧',
        pose: 'corridor_lean',
        line: '（开赛前在走廊自动贩卖机旁递给你一罐温热的铁观音，目光温和却极毒）老 Ray 托我照看一眼的年轻人就是你吧？刚才看你在热身圈连弃三手边缘强牌——怎么，线上敢跟 Jungleman 拼命的查士丁尼，一摸到真筹码倒怕桌子底下有鬼了？',
        choices: [
          {
            label: '实话实说 八月在私局栽过一次大坑 手感还没退干净那层紧绷',
            reply: '不瞒臧总，三个月前在洛杉矶地下局被人拿死张做局清零过一回，刚坐回真人桌确实有点条件反射地防着后手。',
            speakerReply: '坦诚就是好药！抬头看看头顶——四名持牌国际裁判、八路无死角直播机位。在这张阳光桌子上没人能互通半张死牌，谁缩手做 Scared money，谁才是替自己修牢笼！',
            effects: { dannyBond: 2 }
          },
          {
            label: '只是刚倒时差先探探亚洲桌的底 马上换回正常档位',
            reply: '刚飞过太平洋还在适应现场洗牌节奏，探清同桌深浅自然会放开手脚。',
            speakerReply: '哈哈，Elton 那帮老狼鼻子尖得很，闻见半点犹豫就会扑上来咬你大盲。放开打，我在桌上等着接你的招！',
            effects: { coldness: 2 }
          }
        ]
      },
      {
        id: '4-2-mid-elton',
        phase: 'mid',
        speaker: 'Elton Tsang',
        speakerId: 'alton',
        variant: 'Elton Tsang',
        pose: 'sitting',
        line: '（见你在大盲位不再退让，反手一记干脆利落的过牌加注截断他的转牌延迟偷池，忍不住咧嘴一笑）这才对味嘛！前半个钟头看你缩手缩脚，我还以为网上那个 Justinian 是找代打的呢！',
        choices: [
          {
            label: '刚热好身 后面的盲注没那么好拿了',
            reply: '刚才倒时差打了个盹，现在醒透了，后面抢我盲注得先交买路钱。',
            speakerReply: '够劲！来，看看今天这座台北主赛狮子杯归谁！',
            effects: { dannyBond: 1, coldness: 1 }
          },
          {
            label: '你在按钮位开池太宽 转牌代表不了任何两对以上强牌',
            reply: '你按钮位连开三圈，在干燥牌面延迟持续下注封顶得太明显，不加注你对不起底池。',
            speakerReply: '啧，跟老臧说的一样，眼里全是刀子啊！',
            effects: { coldness: 2 }
          }
        ]
      },
      {
        id: '4-2-exit-win',
        phase: 'exit',
        branch: 'win',
        speaker: '老臧',
        speakerId: 'arron',
        variant: '老臧',
        pose: 'corridor_lean',
        line: '（礼花碎金落在信义赛场深青色桌呢上，老臧笑着拍了拍你怀里沉甸甸的亚洲主赛冠军金杯）第一座公开主赛大满贯到手！刚才单挑最后那把河牌跟注，再没见你手指抖过一下——走，永康街老店红烧牛肉面我请，顺便聊聊开春去巴塞罗那啃欧洲硬骨头的事！',
        choices: [
          {
            label: '多谢臧总赛前那罐热茶点醒我 牛肉面我买单请您',
            reply: '没有开赛前您那句「阳光底下别替自己修牢笼」，我今天过不了心魔这关。面钱算晚辈孝敬您的！',
            speakerReply: '哈哈跟我抢单你还得再拿两个冠军！走，雨停了，去吃热面！',
            effects: { dannyBond: 2 }
          },
          {
            label: '亚洲这顶王冠拿稳了 三月直接去巴塞罗那会会欧洲三巨头',
            reply: '心里的结彻底解开了。四大满贯第一冠落袋，三月飞巴塞罗那拿 EPT 欧洲主赛！',
            speakerReply: '好志气！五月回亚洲来澳门找我，给你留张真正顶级的豪客桌！',
            effects: { coldness: 1, dannyBond: 1 }
          }
        ]
      },
      {
        id: '4-2-exit-bust',
        phase: 'exit',
        branch: 'bust',
        speaker: '老臧',
        speakerId: 'arron',
        variant: '老臧',
        pose: 'corridor_lean',
        line: '刚才泡沫边上那手牌还是受以前吃亏的阴影影响盖早了。记住，公开裁判桌上只信概率和对手呼吸，去吃碗热牛肉面散散寒气再来！'
      }
    ],
    phoneEvents: [
      {
        id: 'pe-4-2-danny-nightmarket',
        trigger: 'hand_shuffle',
        minHand: 2,
        from: 'Danny',
        preview: '我在阿罕布拉看着台北直播馋哭了，赢了替我去饶河街啃两个胡椒饼！',
        attachment: {
          type: 'photo',
          src: 'assets/photos/taipei_raohe_lanterns.jpg',
          alt: '雨夜台北饶河街夜市亮起的暖黄红灯笼与热气腾腾的摊位'
        },
        turns: [
          {
            id: 'root',
            beats: [
              '刚看中文流切你特写 前两把你摸筹码怎么比平时慢半拍？',
              '别又想起比佛利那间破地下室啊 头顶四个裁判杵着呢 放开了抡！！'
            ],
            choices: [
              {
                label: '刚被老臧当面骂醒了 已经找回节奏把 Elton 反偷了一锅',
                sendText: '刚被老臧点醒了 心魔已除 刚在大盲位过牌加注反杀Elton一锅大的！',
                replyBeats: [
                  '卧槽牛逼！！把第一座金杯给我抱回来！！'
                ],
                effects: { dannyBond: 2 },
                endChat: true
              },
              {
                label: '已经切回线上进攻频率了 等我捧杯照片',
                sendText: '已经调回正常档位了 等我拿完亚洲第一冠拍给你',
                replyBeats: [
                  '冲！！查士丁尼出征寸草不生！'
                ],
                effects: { coldness: 1 },
                endChat: true
              }
            ]
          }
        ]
      },
      {
        id: 'pe-4-2-linus',
        trigger: 'bubble_key',
        minHand: 5,
        from: 'Linus Loeliger',
        preview: '在维也纳看你台北决赛桌直播，大盲位那手过牌加注很干净。',
        turns: [
          {
            id: 'root',
            beats: [
              '刚打开台北主赛直播流',
              '你在45大盲深度对按钮位那手转牌过牌加注 尺寸选得很漂亮',
              '看来你不止会点鼠标 现场也一样难缠'
            ],
            choices: [
              {
                label: '三月巴塞罗那 EPT 主赛你也去吧 到时候现场桌上见',
                sendText: '谢了Linus 三月巴塞罗那EPT主赛见 真桌再讨教',
                replyBeats: [
                  '机票早订好了 先把台北这座奖杯拿稳吧'
                ],
                effects: { coldness: 1 },
                endChat: true
              },
              {
                label: '被你在单挑擂台逼了三天 现在打45大盲反而觉得宽裕了',
                sendText: '跟你打完两千手单挑 现在看现场45大盲只觉得时间充裕得很',
                replyBeats: [
                  '哈哈 那巴塞罗那见真章'
                ],
                effects: { dannyBond: 1 },
                endChat: true
              }
            ]
          }
        ]
      }
    ],
    tableMilestones: {
      arrival: ['信义主赛厅聚光灯亮起，老臧一句「别替自己修牢笼」劈开残留的私局阴霾。'],
      midGame: ['面对 Elton Tsang 犀利的后位偷盲，你果断祭出转牌过牌加注，彻底找回凌厉锋芒！'],
      bubble: ['48 人强敌环伺进入钱圈泡沫，你顶住筹码压力在公开裁判桌上演教科书级控池！'],
      headsUp: ['高举职业生涯首座线下大赛金杯——WPT/APT 台北主赛冠军（大满贯第 1/4 冠）正式收入囊中！']
    },
    winFinale: {
      eyebrow: 'CROWN 1 OF 4 · TAIPEI CHAMPION',
      title: '斩获台北亚洲主赛王冠，彻底粉碎线下心魔',
      body: '捧起人生第一座公开巡回赛主赛金杯的那一刻，比佛利地下室留在指尖的最后一丝寒意终于烟消云散。老臧在永康街热气腾腾的牛肉面汤雾对面朝你举杯——下一站，巴塞罗那地中海阳光下的欧洲主赛，与那场注定到来的重逢。'
    },
    bustFinale: {
      eyebrow: 'TAIPEI · OVERCOMING SCARED MONEY',
      title: '放下防备，重拾进攻利刃',
      body: '在公开透明的裁判桌上，过度紧缩防守只会沦为老手的提款机。挺直脊梁再来一战！'
    }
  }
};
