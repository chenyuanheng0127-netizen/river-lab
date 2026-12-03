// Career Mode Act 4 Part 2 & Act 5 Scripts (Stages 4-3 .. 5-4) — Protagonist: Justin (Online ID: Justinian)
// 4-3: EPT Barcelona Main Event (Crown #2 + Daylight Reunion with Elena vs Mateos, Chidwick, Fedor)
// 4-4: Macau $25K May Typhoon High Roller (2-Page Clean Swap with Arron Zang vs Boss Tan & Tony Lin)
// 5-1: Jeju $50K RFID Opener at KPC/Triton Arena (Daylight Bustout of Solo Marcus & Victor)
// 5-2: Triton $100K Super High Roller Main Event (Crown #3 Trident vs Fedor, Koon, Elena, Arron)
// 5-3: WSOP Main Event Day 7 Final Table Bubble (18-to-9 ICM Crucible at Horseshoe)
// 5-4: WSOP $10,000 Main Event Final Table (Crown #4 Gold Bracelet vs Phil Ivey, Negreanu, Chidwick, Arron, Tony Lin)

export const STAGES_ACT_6_9 = {
  // =========================================================================
  // 4-3: EPT Barcelona €5,300 Main Event — Crown #2 & Daylight Reunion with Elena
  // =========================================================================
  '4-3': {
    clock: { time: '14:40', date: '3月8日 星期一', bat: 88, carrier: 'Orange ES' },
    dateTag: '地中海早春 · EPT 巴塞罗那欧洲主赛舞台',
    venue: 'Casino Barcelona · 奥林匹克港深蓝电视直播桌',
    sceneId: 'barcelona_main_tv_stage',
    tableTheme: 'europe_ect',
    broadcast: true,
    roomCaption: '刺眼的地中海白阳光铺满海港游艇桅杆。走入直播舞台检录区的一瞬，你与胸前挂着正规选手证、身穿沙色风衣的 Elena 迎面撞上——今天没有暗箱，只有头顶八台高清转播机位与欧洲最恐怖的三巨头。',
    leaveLabel: '与 Elena 擦肩步入聚光灯，迎战 Mateos、Chidwick 与 Fedor →',
    lockNotifs: [
      { app: 'safari', title: 'PokerNews 焦点桌预告', time: '14:10', body: 'EPT Barcelona Feature Table: Adrian Mateos, Stephen Chidwick, Fedor Holz, Elena & Justinian!' },
      { app: 'msg', title: '老臧', time: '14:25', body: '刚下香港早茶，欧洲人翻前 3-bet 凶得很，挑带阻断牌的组合冷 4-bet 反咬他们！', contact: '老臧' }
    ],
    introMessages: [],
    outroMessages: [],
    inPersonBeats: [
      {
        id: '4-3-arrive-elena',
        phase: 'arrival',
        speaker: 'Elena',
        speakerId: 'elena',
        variant: 'elena',
        pose: 'corridor_lean',
        line: '（检录台前停住半步，海风吹起她侧分微卷的长发，目光平静直视着你）好久不见，Justin。我把比佛利的烂账烧了，今天这五千三百欧报名费，是我自己一手一手打出来的干净钱。',
        choices: [
          {
            label: '欢迎来到有裁判的地方 桌上撞牌我不会留半点情面',
            reply: '终于舍得走到太阳底下了。待会儿 3 号位对 7 号位，少半颗筹码我都不会让。',
            speakerReply: '你要是敢让半颗子儿，反倒看不起我这张门票了。桌上见。',
            effects: { elenaTension: 2, soraWarmth: 1 }
          },
          {
            label: '离了他们俩报死张 先看看你单枪匹马能活过几轮',
            reply: '没有 Marcus 和 Victor 在旁边递花色暗号，今天这张欧洲主赛桌可没人惯着你。',
            speakerReply: '正好，我也想看看自己一个人的底牌到底有多硬。请落座吧，台北冠军。',
            effects: { coldness: 2, elenaTension: 1 }
          }
        ]
      },
      {
        id: '4-3-mid-mateos',
        phase: 'mid',
        speaker: 'Adrian Mateos',
        speakerId: 'mateos',
        variant: 'Adrian Mateos',
        pose: 'sitting',
        line: '（在你用一记干脆的小尺度冷 4-bet 直接打掉他的宽范围挤压、紧接着又顶住 Chidwick 泡沫施压后，这位西班牙金童挑了挑眉）有意思。大多数亚洲牌手第一次坐欧洲电视桌都会在泡沫期缩成石头——你反倒拿我们的弃牌率当提款机？',
        choices: [
          {
            label: '你们挤压频率拉得太满 不冷 4-bet 惩罚你们说不过去',
            reply: '你在小盲位连挤三圈了，手里有一半是杂色高张，小尺度冷 4-bet 刚好卡死你的赔率。',
            speakerReply: '算得很准。看来网上关于 Justinian 红线的传闻没有夸大其词。',
            effects: { coldness: 2 }
          },
          {
            label: '死过一回的人 不会在钱圈边上做 Scared money',
            reply: '连只剩一百四十块美金的雨夜都熬过来了，几万欧的跳级奖金吓不住我。',
            speakerReply: '（斜对面的 Fedor Holz 闻言微笑着朝你举了举矿泉水瓶）我喜欢这个态度，继续发牌！',
            effects: { dannyBond: 1, soraWarmth: 1 }
          }
        ]
      },
      {
        id: '4-3-exit-win',
        phase: 'exit',
        branch: 'win',
        speaker: 'Stephen Chidwick',
        speakerId: 'chidwick',
        variant: 'Stephen Chidwick',
        pose: 'corridor_lean',
        line: '（赛后选手通道口，向来不苟言笑的英国豪客霸主主动伸出手与你一握）无懈可击的终局单挑。连拿台北和巴塞罗那两座主赛金杯——六月济州岛 Triton 十万刀主赛，希望还能坐你左手边。',
        choices: [
          {
            label: '荣幸之至 五月先去趟澳门 六月济州岛主赛不见不散',
            reply: '五月我先回澳门打场热身豪客赛，六月济州岛三叉戟主赛一定奉陪到底。',
            speakerReply: '一言为定，祝旅途顺利，Justinian。',
            effects: { coldness: 1, dannyBond: 1 }
          },
          {
            label: '刚才泡沫期跟你过招那两手 让我受益良多',
            reply: '多谢承让，中盘你在大筹码位给我的那两记施压，是我打过最硬的现场硬仗。',
            speakerReply: '彼此彼此。去捧你的欧洲银杯吧，你应得的。',
            effects: { dannyBond: 2 }
          }
        ]
      },
      {
        id: '4-3-exit-bust',
        phase: 'exit',
        branch: 'bust',
        speaker: 'Fedor Holz',
        speakerId: 'fedor',
        variant: 'Fedor Holz',
        pose: 'corridor_lean',
        line: '欧洲电视桌的 3-bet 和 4-bet 密度是全世界最高的，刚才那手冷跟注稍微给了 Mateos 太多翻后空间。去海港吹口风，重整旗鼓再来！'
      }
    ],
    phoneEvents: [
      {
        id: 'pe-4-3-arron-croissant',
        trigger: 'hand_shuffle',
        minHand: 2,
        from: '老臧',
        preview: '刚在中环过关去码头，看直播你跟 Mateos 和 Chidwick 分一桌了？',
        attachment: {
          type: 'photo',
          src: 'assets/photos/barcelona_cafe_croissant.jpg',
          alt: '海港晨光咖啡桌上的牛角包与热美式咖啡'
        },
        turns: [
          {
            id: 'root',
            beats: [
              '刚在香港码头边喝咖啡边看EPT直播信号',
              '好家伙 Mateos加Chidwick加Fedor 这张主赛桌硬得赶上十万刀豪客碗了！'
            ],
            choices: [
              {
                label: '越硬越好 刚用冷 4-bet 反咬了 Mateos 一口大的',
                sendText: '打的就是精锐 刚抓着Mateos宽挤压反手冷4-bet拿下一大锅',
                replyBeats: [
                  '痛快！！五月路氹两万五千刀台风豪客赛给你留好位子了 拿完欧洲杯回亚洲汇合！'
                ],
                effects: { dannyBond: 2 },
                endChat: true
              },
              {
                label: '而且在桌上碰见老熟人了 先专心拿第二冠下播细聊',
                sendText: '同桌还碰见去年比佛利那位老熟人了 这次全是明牌 赢下奖杯跟您细说',
                replyBeats: [
                  '哦？心稳手就不乱 专心收官！'
                ],
                effects: { coldness: 1 },
                endChat: true
              }
            ]
          }
        ]
      },
      {
        id: 'pe-4-3-danny-bubble',
        trigger: 'bubble_key',
        minHand: 5,
        from: 'Danny',
        preview: '卧槽镜头刚扫过 7 号位，那不是 Sora 吗？！？！',
        turns: [
          {
            id: 'root',
            beats: [
              '卧槽我没看花眼吧？！阿罕布拉大清早起来看你直播',
              '7号位那个名牌写着Elena的女牌手 不就是去年删号跑路的Sora吗？！她怎么敢坐你对面？！'
            ],
            choices: [
              {
                label: '她跟Victor那伙人拆伙单干了 放心 头顶八台摄像机我稳压全场',
                sendText: '她早跟那两个混蛋散伙自己掏钱打公开赛了 放心吧 这儿是巴塞罗那电视桌 没人能做半点手脚',
                replyBeats: [
                  '妈的吓我一跳……别心软 连她带那帮欧洲大神一块儿给我清了！'
                ],
                effects: { dannyBond: 2 },
                endChat: true
              },
              {
                label: '公开赛场按筹码说话 我只看7号位的下注尺寸不看人',
                sendText: '头顶有国际裁判和RFID 我只看7号位的尺寸破绽 不管对面坐着谁',
                replyBeats: [
                  '够狠 心态稳得一匹 冲冠！！'
                ],
                effects: { coldness: 2 },
                endChat: true
              }
            ]
          }
        ]
      }
    ],
    tableMilestones: {
      arrival: ['深蓝 EPT 直播主舞台灯光炽热，欧洲三巨头与重归阳光赛场的 Elena 同台落座！'],
      midGame: ['面对 Mateos 暴风骤雨般的翻前 3-bet，你用精准小尺度冷 4-bet 撕开缺口！'],
      bubble: ['高额跳级泡沫期，Chidwick 携深码连续施压，你寸步不让守住中坚范围反超登顶！'],
      headsUp: ['力克欧洲群雄高举 EPT 巴塞罗那主赛银杯——现代扑克大满贯第 2/4 冠正式加冕！']
    },
    winFinale: {
      eyebrow: 'CROWN 2 OF 4 · EPT BARCELONA CHAMPION',
      title: '横扫欧洲三巨头登顶巴塞罗那，欧亚双冠加身',
      body: '奥林匹克港的金色夕阳映在 EPT 冠军奖杯锋利的棱角上。短短五个月内连夺台北与巴塞罗那两座主赛王冠，「Justinian」之名已威震东西半球；而脱离暗局束缚的 Elena 在港口海风中隔空举杯，将你们未完的故事留向了更高处的舞台。'
    },
    bustFinale: {
      eyebrow: 'BARCELONA · EUROPEAN AGGRESSION',
      title: '地中海高密度火力网的淬炼',
      body: '面对欧洲顶尖职业牌手连绵不绝的翻前冷 4-bet 与泡沫挤压，必须果断反击才能立足。'
    }
  },

  // =========================================================================
  // 4-4: Macau $25,000 May Typhoon High Roller — Clean 2-Page Swap & Warchest
  // =========================================================================
  '4-4': {
    clock: { time: '20:15', date: '5月16日 星期日', bat: 92, carrier: 'CTM 5G' },
    dateTag: '五月八号风球夜 · 澳门路氹超高额赛厅',
    venue: '路氹金光大道 VIP 锦标赛厅 · $25,000 台风豪客赛',
    sceneId: 'macau_titan_salon',
    tableTheme: 'macau_titan',
    broadcast: false,
    roomCaption: '五月南海热带气旋横抽着落地防弹玻璃幕墙，室外挂起八号风球。室内老班章茶香袅袅，你刚与老臧签完那张没有任何霸王回补条款的两页君子换股单。',
    leaveLabel: '折好两页换股单，入座迎战谈轩、老臧与 Tony Lin →',
    lockNotifs: [
      { app: 'mail', title: 'Cotai High Roller Desk', time: '19:50', body: '$25,000 Typhoon HR Seat 01 Confirmed（15% Clean Swap with Arron Zang）' },
      { app: 'safari', title: 'Triton 赛程预告', time: '20:05', body: '下月济州岛 KPC × Triton 超高额传奇周名单公布：Marcus 与 Victor 确认报名五万刀揭幕赛' }
    ],
    introMessages: [],
    outroMessages: [],
    inPersonBeats: [
      {
        id: '4-4-arrive-tan',
        phase: 'arrival',
        speaker: '谭轩',
        speakerId: 'bossTan',
        variant: '谭轩',
        pose: 'sitting',
        line: '（豪爽地拍着桌子大笑，把一摞沉甸甸的高额筹码推到桌沿）老臧天天在茶局夸这个前硅谷皇帝，今天总算抓着活人了！外头八号风球飞机停航谁也走不了，Justin 老弟，今晚敢不敢陪老哥在翻后浪一把大的？',
        choices: [
          {
            label: '早听说谭总不按套路出牌 今晚舍命陪君子',
            reply: '早听老臧说在亚洲豪客桌死背软件公式活不过三圈，今晚就按江湖规矩陪谭总过招。',
            speakerReply: '哈哈哈哈痛快！我就烦那帮捂着鼻子算半天弃牌的小年轻，发牌发牌！',
            effects: { dannyBond: 2 }
          },
          {
            label: '风浪越大底池越值钱 请谭总赐教',
            reply: '八号风球夜最适合造大底池，只要谭总敢开枪，我手里的牌随时奉陪。',
            speakerReply: '有种！Tony 你瞧瞧，这小子眼神比你还野！',
            effects: { coldness: 2 }
          }
        ]
      },
      {
        id: '4-4-mid-tony',
        phase: 'mid',
        speaker: 'Tony Lin',
        speakerId: 'llin',
        variant: 'TonyLin',
        pose: 'sitting',
        line: '（见你面对谭轩毫无征兆的转牌反主动超池领打稳如泰山，挑出完全不卡买花死张的顶对跟注抓死后，忍不住竖起大拇指）漂亮！换个欧洲机器这把早被谭哥吓跑了——半年不见，你现在是既有软件的骨头，又有老江湖的鼻子啊！',
        choices: [
          {
            label: '谭总连喝两口冰水才推超池 明显在逼我弃中等牌',
            reply: '谭总真中了暗三条只会笑眯眯秒打半池引诱加注，突然憋住不说话直接推满，反而漏了底。',
            speakerReply: '（谭轩拍腿大笑）好你个鬼精的小子，连老子喝口水都给你算进去了！',
            effects: { dannyBond: 2 }
          },
          {
            label: '主要是手里没挡任何买花牌 赔率够接到底',
            reply: '牌面两张红桃听花破产，我手里两张黑牌一点没挡他的诈唬组合，闭着眼也得接。',
            speakerReply: '硬桥硬马，下个月去济州岛那帮老外有苦头吃了！',
            effects: { coldness: 2 }
          }
        ]
      },
      {
        id: '4-4-exit-win',
        phase: 'exit',
        branch: 'win',
        speaker: '老臧',
        speakerId: 'arron',
        variant: '老臧',
        pose: 'corridor_lean',
        line: '（窗外暴风雨渐歇，海面透出青白晨光，老臧把清算好的高额支票推到你面前）这一战赢下三十多万美金，冲击十万刀级超级豪客赛的军火库彻底装满了。下个月济州岛五万刀揭幕战，Marcus 和 Victor 那两个家伙就在签表上——去阳光最亮的地方把旧账彻底翻篇吧。',
        choices: [
          {
            label: '等这一天等了整整十个月 济州岛直播桌见',
            reply: '去年在阴暗地下室欠我的那堂课，下个月在济州岛全球直播镜头底下，我要连本带利还给他们。',
            speakerReply: '不急不躁，用实力堂堂正正碾过去，这才是宗师气象！',
            effects: { coldness: 2, dannyBond: 1 }
          },
          {
            label: '多谢臧总一路护航 下月咱们一起去拿三叉戟金杯',
            reply: '两页纸的情谊我记一辈子。下个月去济州岛，第三座大满贯三叉戟咱们一起冲！',
            speakerReply: '好！老哥陪你闯这一趟济州岛！',
            effects: { dannyBond: 2 }
          }
        ]
      },
      {
        id: '4-4-exit-bust',
        phase: 'exit',
        branch: 'bust',
        speaker: '老臧',
        speakerId: 'arron',
        variant: '老臧',
        pose: 'corridor_lean',
        line: '跟谭轩这种天马行空的松凶高手同桌，不能被他的狂野节奏带偏了底池控制。喝杯热普洱定定神，重整再来！'
      }
    ],
    phoneEvents: [
      {
        id: 'pe-4-4-danny-storm',
        trigger: 'hand_shuffle',
        minHand: 2,
        from: 'Danny',
        preview: '看香港天气台说澳门挂八号风球了，窗户没漏风吧？',
        attachment: {
          type: 'photo',
          src: 'assets/photos/macau_cotai_storm.jpg',
          alt: '八号风球狂风暴雨笼罩下的澳门路氹金光大道霓虹夜景'
        },
        turns: [
          {
            id: 'root',
            beats: [
              '刚刷新闻看到珠江口挂八号风球 喷射船全停了',
              '今晚两万五千刀豪客赛照常开打？老臧给你的换股合同没坑吧？'
            ],
            choices: [
              {
                label: '一共就两页白纸 清爽得不能再清爽 正在跟谈轩和Tony过招',
                sendText: '一共就两页纸 零霸王回补条款 今晚跟老臧还有谈轩同桌 底池大得惊人',
                replyBeats: [
                  '这才是真大佬格局！！攒厚子弹 下个月我直飞济州岛跟你汇合看你手撕那俩狗东西！'
                ],
                effects: { dannyBond: 2 },
                endChat: true
              },
              {
                label: '防弹玻璃稳得很 桌上底池比外头台风猛多了 收工聊',
                sendText: '防弹幕墙稳得很 桌上三千大盲巨池比外头台风刺激多了 收工给你发战报',
                replyBeats: [
                  '稳住别浪 等你好消息！'
                ],
                effects: { coldness: 1 },
                endChat: true
              }
            ]
          }
        ]
      },
      {
        id: 'pe-4-4-elena-macau',
        trigger: 'night_return',
        from: 'Elena',
        preview: '听说下个月济州岛五万刀揭幕赛，Marcus 和 Victor 报了名。',
        turns: [
          {
            id: 'root',
            beats: [
              '刚拿到济州岛赛程签表',
              'Marcus和Victor报了6月5号那场五万刀RFID直播揭幕赛',
              '给你提个醒：没有第三个人替他们核死张的时候 Victor一进大底池转牌就会心虚过牌封顶'
            ],
            choices: [
              {
                label: '不用你递刀子 就算他们穿铁板上来我也能拆干净',
                sendText: '就算没有这条情报 在八台摄像机底下他们也活不过十圈 不过还是谢了',
                replyBeats: [
                  '我知道你不需要',
                  '只是这笔旧账 我也想看着它在阳光下干干净净烧完 济州岛见'
                ],
                effects: { elenaTension: 1, soraWarmth: 2 },
                endChat: true
              },
              {
                label: '记下了 你自己十万刀主赛也别掉链子 决赛桌见',
                sendText: '收到 6月12号那场十万刀Triton主赛你也报了吧 别倒在半路 决赛桌见',
                replyBeats: [
                  '放心 我的筹码留着跟你争三叉戟呢 晚安'
                ],
                effects: { soraWarmth: 2, elenaSpark: true },
                endChat: true
              }
            ]
          }
        ]
      }
    ],
    tableMilestones: {
      arrival: ['窗外八号风球暴雨倾盆，两页清爽君子换股单落笔，华语超高额全明星桌正式开战！'],
      midGame: ['面对谭轩天马行空的超池反打与老臧老辣的薄价值，你在松凶与严谨之间自如换挡！'],
      bubble: ['40 人豪客仅取前 6 进圈，你利用无阻断抓鸡牌连赢两座关键巨池稳居榜首！'],
      headsUp: ['台风夜圆满收官，百万级远征军火库彻底充盈——剑指济州岛阳光清算与 Triton 三叉戟！']
    },
    winFinale: {
      eyebrow: 'MACAU TYPHOON HR · WARCHEST READY',
      title: '八号风球夜大捷，携百万弹药直扑济州岛',
      body: '当南海的晨曦刺破台风云层，你的职业总资金正式突破百万美金大关。十个月前在比佛利地下室夺走你一切的 Marcus 与 Victor，此刻正坐在飞往韩国济州岛的航班上——这一次，头顶是全球同步直播的聚光灯。'
    },
    bustFinale: {
      eyebrow: 'MACAU · HIGH ROLLER SWINGS',
      title: '超高额江湖局的风浪磨砺',
      body: '面对不按常理出牌的亚洲顶级豪客，死守单一节奏容易被反主动打乱阵脚。'
    }
  },

  // =========================================================================
  // 5-1: Jeju $50,000 RFID Opener — Daylight Reckoning vs Solo Marcus & Victor!
  // =========================================================================
  '5-1': {
    clock: { time: '14:10', date: '6月5日 星期六', bat: 95, carrier: 'KT 5G' },
    dateTag: '济州岛正午 · 全球直播阳光清算之战',
    venue: '济州岛 KPC × Triton 联合演播主舞台 · $50,000 超高额揭幕战',
    sceneId: 'jeju_main_broadcast',
    tableTheme: 'jeju_gpc',
    broadcast: true,
    roomCaption: '玄武岩海岸的阳光直射进挑高演播大厅。没有地下室的屏蔽匣，没有暗中递死张的第三双眼睛——RFID 直播主桌 2 号位与 6 号位上，孤立无援的 Marcus 与 Victor 脸色僵硬地看着你拉开 1 号主位座椅。',
    leaveLabel: '迎着全球直播镜头落座，堂堂正正清空旧敌 →',
    lockNotifs: [
      { app: 'safari', title: 'Triton × KPC Live Stream', time: '13:55', body: '全球英文直播已开启：$50,000 Opener Feature Table — Justinian vs Marcus & Victor!' },
      { app: 'msg', title: 'Danny', time: '14:03', body: '刚下金浦转机航班落地济州！给老子在十万观众眼皮底下把他们底裤赢光！！', contact: 'Danny' }
    ],
    introMessages: [],
    outroMessages: [],
    inPersonBeats: [
      {
        id: '5-1-arrive-marcus',
        phase: 'arrival',
        speaker: 'Marcus',
        speakerId: 'marcus',
        variant: 'Marcus',
        pose: 'sitting',
        line: '（强撑着华尔街精英的冷笑理了理袖扣，眼神却不敢与头顶的摇臂镜头对视）真是风水轮流转啊，阿罕布拉打一百五小桌的工程师居然混进五万刀级别了。不过别以为赢了两场锦标赛就能在这儿撒野。',
        choices: [
          {
            label: '今天头顶有八台高清机位 记得把摸黑码停四秒的小动作收干净',
            reply: '你平静地把四万起始筹码推齐，声音不大却刚好收进桌面领夹麦：「没有地下室屏蔽器，也没有人替你们报黑桃死张——今天看看你们自己到底会打几手真牌。」',
            speakerReply: '（脸色瞬间铁青，手指死死扣住桌沿）少逞口舌之快，发牌！',
            effects: { coldness: 2 }
          },
          {
            label: '我不是来吵架的 我是来拿你们交的五万刀报名费热身的',
            reply: '你甚至懒得多看他第二眼，转头朝荷官微笑点头：「麻烦发牌吧。」',
            speakerReply: '……狂妄的小子，走着瞧！',
            effects: { coldness: 2, dannyBond: 1 }
          }
        ]
      },
      {
        id: '5-1-mid-victor-crack',
        phase: 'mid',
        speaker: 'Victor',
        speakerId: 'victor',
        variant: 'Victor',
        pose: 'sitting',
        line: '（连续三次被你在后位精准挤压抢走死钱，又在单挑底池转牌心虚过牌封顶后被你河牌两倍超池逼得满头冷汗）你……你每把都在针对我大盲位开火，真拿着强牌还是故意在镜头前搞我心态？！',
        choices: [
          {
            label: '付费跟注就能看底牌 十五分钟后全球观众也会替你看的',
            reply: '你双手交叠搁在桌前，连呼吸都没变过：「五万刀赛事按规矩说话，想看底牌把筹码推过线就行。」',
            speakerReply: '（咬牙盯着读秒器走完最后一秒，灰溜溜把牌扔进弃牌堆）……算你狠！',
            effects: { coldness: 2 }
          },
          {
            label: '离开没人监督的客厅 原来你连转牌过牌保护范围都不会做',
            reply: '你淡淡扫了一眼他发颤的指尖：「转牌一过牌就把顶对写在脸上了，这种漏洞在线上活不过两百手。」',
            speakerReply: '（全桌老臧与 Elton 忍俊不禁，Victor 耳根涨得通红）……',
            effects: { dannyBond: 1, coldness: 2 }
          }
        ]
      },
      {
        id: '5-1-exit-win',
        phase: 'exit',
        branch: 'win',
        speaker: '老臧',
        speakerId: 'arron',
        variant: '老臧',
        pose: 'corridor_lean',
        line: '（随着荷官清脆一声「Seat Open」，Marcus 与 Victor 先后在十几万全球观众注视下灰头土脸提包离场。老臧与刚赶到护栏边的 Danny 一同为你鼓掌）痛快！一滴脏水没沾，纯靠阳光底下的硬实力把这两个家伙剃了个光头——从今天起，比佛利那页旧账彻底翻篇了！',
        choices: [
          {
            label: '旧账清干净了 后天全力冲击十万刀 Triton 三叉戟主赛！',
            reply: '看着他们走出玻璃门的时候，心里居然一点波澜都没有了。他们本来就不配做我的终点——后天十万美金主赛，我要去拿第三座大满贯三叉戟！',
            speakerReply: '好！心无挂碍，后天才是真正的神仙打架！',
            effects: { dannyBond: 2, coldness: 1 }
          },
          {
            label: '走 Danny 今晚济州岛黑猪肉烤肉我管够！',
            reply: '十个月前你在 204 室喂我那盒烧鸭饭的账，今晚先拿这顿五万刀级别的黑猪肉收点利息！',
            speakerReply: '（Danny 冲上来狠狠捶了下你肩膀）妈的看得老子眼泪都快笑出来了！走，吃垮济州岛去！',
            effects: { dannyBond: 3 }
          }
        ]
      },
      {
        id: '5-1-exit-bust',
        phase: 'exit',
        branch: 'bust',
        speaker: '老臧',
        speakerId: 'arron',
        variant: '老臧',
        pose: 'corridor_lean',
        line: '看见旧仇人坐对面别急着一把牌就把他们按死，越想快刀斩乱麻越容易给别人送赔率。平心静气，把他们当普通鱼剥削就行！'
      }
    ],
    phoneEvents: [
      {
        id: 'pe-5-1-danny-basalt',
        trigger: 'hand_shuffle',
        minHand: 2,
        from: 'Danny',
        preview: '出租车刚过西归浦海边黑石滩，十分钟到赛场护栏外！！',
        attachment: {
          type: 'photo',
          src: 'assets/photos/jeju_basalt_fog.jpg',
          alt: '济州岛西归浦黑色玄武岩海岸与散去的海雾晨光'
        },
        turns: [
          {
            id: 'root',
            beats: [
              '刚路过西归浦玄武岩海边 雾全散了太阳亮得晃眼',
              '我在车上开着手机看英文直播呢 刚才Victor被你超池打弃牌那张猪肝脸我连截了八张图做表情包哈哈哈哈！！'
            ],
            choices: [
              {
                label: '留着点内存 待会儿还有 Marcus 清零出局的特写给你截',
                sendText: '省点手机内存 待会儿把Marcus清出场外那把让你截个够',
                replyBeats: [
                  '哈哈哈哈杀人诛心！！五分钟后看台第一排见！'
                ],
                effects: { dannyBond: 2 },
                endChat: true
              },
              {
                label: '进来坐稳别瞎起哄 看我安安静静把他们两家收干净',
                sendText: '进场别大喊大叫暴露牌路 安静看我把他们两家筹码全收过来',
                replyBeats: [
                  '懂规矩 我把嘴拉链拉死 纯鼓掌！'
                ],
                effects: { coldness: 1, dannyBond: 1 },
                endChat: true
              }
            ]
          }
        ]
      },
      {
        id: 'pe-5-1-oldray-cleanse',
        trigger: 'bubble_key',
        minHand: 5,
        from: '老 Ray',
        preview: '维加斯这头刚看完你连拔那两个小丑的底池，干得漂亮！',
        turns: [
          {
            id: 'root',
            beats: [
              '老头子我在维加斯看着直播直拍桌子',
              '当年我栽在山顶私局之后憋屈了十年 没想到今天看着你在全球镜头底下替咱们讨回公道了！'
            ],
            choices: [
              {
                label: '不用脏手也不用暗招 纯按规矩赢光他们才最解气',
                sendText: '按您教的 堂堂正正用公开赛的死规矩把他们打回原形 七月回维加斯看我冲主赛！',
                replyBeats: [
                  '好孩子 我把那枚1921摩根银元擦亮了在Horseshoe等你回来！'
                ],
                effects: { dannyBond: 2 },
                endChat: true
              },
              {
                label: '清完他俩心里反而彻底静下来了 后天专心冲三叉戟',
                sendText: '清完他俩心里一点杂念都没了 后天十万刀主赛全力争三叉戟',
                replyBeats: [
                  '心静如水 必成大器！'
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
      arrival: ['全球 RFID 直播信号切入一号桌，失去暗室死张掩护的 Marcus 与 Victor 无处遁形！'],
      midGame: ['连续后位挤压精准打击怕丢脸的 Victor，转牌过牌封顶的破绽在高清镜头下暴露无遗！'],
      bubble: ['河牌极化两倍超池正面击穿 Marcus 最后一摞筹码，十万观众弹幕沸腾见证阳光清算！'],
      headsUp: ['昂首杀入揭幕战前三！旧怨彻底随海风散尽，后天直扑十万美金买入的 Triton 三叉戟之巅！']
    },
    winFinale: {
      eyebrow: 'JEJU $50K OPENER · DAYLIGHT RECKONING',
      title: '聚光灯下正面清光旧敌，轻装奔赴十万刀三叉戟之巅',
      body: '当 Marcus 与 Victor 低着头匆匆逃离演播厅走廊，你没有追上去多说半句废话。真正的报复从来不是纠缠，而是站在他们仰望都够不着的地方。两天后，代表着超高额锦标赛最高荣耀的 Triton $100,000 超级豪客主赛正式敲响战鼓。'
    },
    bustFinale: {
      eyebrow: 'JEJU · KEEP COMPOSURE',
      title: '放下执念，把旧敌当作普通筹码',
      body: '一旦带着情绪去追杀特定对手，范围就会失真。用最纯粹的剥削重来一局！'
    }
  },

  // =========================================================================
  // 5-2: Triton $100,000 Super High Roller Main Event — Grand Slam Crown #3 (Trident)
  // =========================================================================
  '5-2': {
    clock: { time: '16:30', date: '6月12日 星期六', bat: 90, carrier: 'KT 5G' },
    dateTag: '十万美金单场买入 · Triton 三叉戟主赛决战',
    venue: 'Triton Poker Series Jeju · 黑金超级豪客一号直播台',
    sceneId: 'macau_penthouse_table1',
    tableTheme: 'macau_titan_main',
    broadcast: true,
    roomCaption: '单人买入 $100,000，桌上坐着的无一不是人类扑克食物链最顶端的名字：十冠王 Jason Koon、德国金童 Fedor Holz、Stephen Chidwick、老臧，以及同样一路杀进主赛决赛圈的 Elena。舞台正中央，那尊纯金流线的三叉戟奖杯熠熠生辉。',
    leaveLabel: '整好黑丝绒西装领口，落座冲击大满贯第三冠 · 三叉戟 →',
    lockNotifs: [
      { app: 'safari', title: 'Triton Poker Live', time: '16:15', body: '$100,000 Main Event Final Table Set — Justinian Eyes Third Major Crown!' },
      { app: 'msg', title: 'Jungleman', time: '16:22', body: 'Koon 和 Fedor 在十万刀主赛的河牌诈唬极凶，数清楚你手里有没有挡住他们的买花破产张！', contact: 'Jungleman' }
    ],
    introMessages: [],
    outroMessages: [],
    inPersonBeats: [
      {
        id: '5-2-arrive-koon',
        phase: 'arrival',
        speaker: 'Jason Koon',
        speakerId: 'koon',
        variant: 'Jason Koon',
        pose: 'sitting',
        line: '（双手抱臂靠在椅背上，冲你露出一个既友善又充满压迫感的微笑）欢迎来到十万美金俱乐部，Justinian。我听 Phil 和 Dan 聊过你那场线上擂台——不过在这张桌子上，每一次眨眼都值一套公寓首付。',
        choices: [
          {
            label: '你是十座三叉戟纪录保持者 今天借一座摆我书架不过分吧',
            reply: '早听说这儿是你的后花园，不过今天这座三叉戟，我刚好缺它凑齐大满贯第三冠。',
            speakerReply: '哈哈，想从我手里抢三叉戟，得先把筹码推过这条红线再说！',
            effects: { dannyBond: 1, coldness: 1 }
          },
          {
            label: '不管是二十五刀还是十万刀 桌面上都只是两百五十个大盲',
            reply: '如果把筹码换算成首付早就手抖了，在我眼里这只是两百五十个标准大盲而已。',
            speakerReply: '漂亮的职业心态。荷官，让我们看看这位新王的成色！',
            effects: { coldness: 2 }
          }
        ]
      },
      {
        id: '5-2-mid-fedor-elena',
        phase: 'mid',
        speaker: 'Fedor Holz',
        speakerId: 'fedor',
        variant: 'Fedor Holz',
        pose: 'sitting',
        line: '（前一圈你冷静弃掉顶对躲过 Elena 的真同花——只因你手里恰恰卡着她本该用来诈唬的买花大牌；这一圈面对 Fedor 河牌两倍底池全下，零同花阻断的你却在读秒尽头果断跟注，当场抓死他的裸 A 偷鸡！）天哪……上一把盖得那么果断，这一把又接得这么快，你在我们牌上装雷达了？',
        choices: [
          {
            label: '上一把我挡死了她的买花诈唬 这一把你的买花破产全在牌堆里',
            reply: '上一手同花张握在我自己手里，她只能是真花；这一手我两张黑牌零阻断，你的破产听牌太多了。',
            speakerReply: '（邻座的 Elena 嘴角浮起一抹极浅的笑意，轻轻鼓了两下掌）干净得挑不出半点毛病。',
            effects: { coldness: 2, soraWarmth: 1 }
          },
          {
            label: '你在转牌超池蓄力太满 反而把中等两对全筛掉了',
            reply: '你在十万刀主赛最喜欢用裸坚果阻断张讲极化故事，可惜今天河牌这张砖头帮不了你。',
            speakerReply: '认栽认栽！这座三叉戟看来今天真要刻上新名字了！',
            effects: { coldness: 2 }
          }
        ]
      },
      {
        id: '5-2-exit-win',
        phase: 'exit',
        branch: 'win',
        speaker: 'Elena',
        speakerId: 'elena',
        variant: 'elena',
        pose: 'corridor_lean',
        line: '（颁奖舞台金雨落下，你双手高举沉甸甸的纯金三叉戟奖杯。后台走廊转角，拿到第四名的 Elena 靠在窗边看你走近）台北、巴塞罗那、再加上今天这座十万刀 Triton 三叉戟——只差下个月回拉斯维加斯那条 WSOP 世界冠军金手链了。当年在 19 楼借插座的年轻人，真走到这一步了。',
        choices: [
          {
            label: '七月你也回维加斯吧 来亲眼看我摘下最后那顶王冠',
            reply: '去年在维加斯没拿到的手链，下个月我要在万人主赛拿双倍的回来。你敢不敢来现场看？',
            speakerReply: '机票我已经改签到拉斯维加斯了。19 楼那台吵死人的制冰机旁，到时候见，Justin。',
            effects: { soraWarmth: 2, elenaSpark: true }
          },
          {
            label: '刚才在决赛桌跟你交手那两把 比去年地下室痛快多了',
            reply: '今天在聚光灯底下凭真本事赢过你，心里的疙瘩算彻底平了。下个月维加斯主赛见。',
            speakerReply: '是痛快多了。去庆祝你的第三冠吧，准大满贯得主。',
            effects: { dannyBond: 1, soraWarmth: 1 }
          }
        ]
      },
      {
        id: '5-2-exit-bust',
        phase: 'exit',
        branch: 'bust',
        speaker: 'Jason Koon',
        speakerId: 'koon',
        variant: 'Jason Koon',
        pose: 'corridor_lean',
        line: '十万刀级别最凶险的就是反向阻断牌陷阱——当你自己手里捏着对方用来诈唬的买花张时，顶对也得舍得扔。调整呼吸再来！'
      }
    ],
    phoneEvents: [
      {
        id: 'pe-5-2-oldray-trident',
        trigger: 'hand_shuffle',
        minHand: 2,
        from: '老 Ray',
        preview: '导播刚扫过舞台中间那尊三叉戟奖杯，比当年 Tom Dwan 他们打的时候还壮观！',
        attachment: {
          type: 'photo',
          src: 'assets/photos/kpc_hu_obsidian_trophy.jpg',
          alt: '黑金聚光灯舞台中央熠熠生辉的超级豪客主赛金杯'
        },
        turns: [
          {
            id: 'root',
            beats: [
              '刚在维加斯扑克室大屏上看你跟Koon还有Fedor坐一桌',
              '几年前大家还在看Tom Dwan和Ivey在亚洲打超高额 没想到今天坐主位领跑的是咱们自己人！'
            ],
            choices: [
              {
                label: '先把这座三叉戟抱稳 下个月回 Horseshoe 跟您喝庆功茶',
                sendText: '等我先把这第三冠拿下来 七月回Horseshoe主厅冲最后那条世界冠军手链！',
                replyBeats: [
                  '稳稳拿下 全场老伙计都在替你盯着呢！'
                ],
                effects: { dannyBond: 2 },
                endChat: true
              },
              {
                label: '这桌每个人都是人精 我先把眼下这圈盲注守稳下播聊',
                sendText: 'Koon和Fedor盯得极紧 我先把眼下这圈盲注守稳 下播聊',
                replyBeats: [
                  '去吧 不打扰你算牌 加油！'
                ],
                effects: { coldness: 1 },
                endChat: true
              }
            ]
          }
        ]
      },
      {
        id: 'pe-5-2-jungleman-bubble',
        trigger: 'bubble_key',
        minHand: 5,
        from: 'Jungleman',
        preview: '刚看见你抓死 Fedor 裸 A 那手牌了，变态级的阻断牌阅读！',
        turns: [
          {
            id: 'root',
            beats: [
              'Fedor刚下桌就在选手群发语音哀嚎 说被你拿零阻断抓了个底朝天',
              '别在济州岛把运气用光了 七月WSOP主赛留点力气！'
            ],
            choices: [
              {
                label: '不靠运气靠算账 七月维加斯见',
                sendText: '放心 留着最好的状态回维加斯拿大满贯最后一冠',
                replyBeats: [
                  '够狂 维加斯见！'
                ],
                effects: { coldness: 1 },
                endChat: true
              },
              {
                label: '他转牌蓄力太满漏了底 换你坐这儿抓得比我还快',
                sendText: '他转牌超池故事讲太满 换你坐我这位置抓得比我还快',
                replyBeats: [
                  '算你会说话 捧着金叉子回美国吧！'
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
      arrival: ['十万美金买入的 Triton 超级豪客主赛开战，Jason Koon、Fedor Holz、Chidwick、老臧与 Elena 齐聚一堂！'],
      midGame: ['精准辨析反向买花阻断牌，先弃顶对避开真花，再以零阻断冷血生擒 Fedor 河牌两倍超池！'],
      bubble: ['仅前 6 进圈的百万美金泡沫生死线，你稳控全场筹码脉搏杀入最终二人巅峰对决！'],
      headsUp: ['高举纯金三叉戟奖杯（大满贯第 3/4 冠）！最后一站：重返拉斯维加斯 Horseshoe，冲击人类扑克终极圣杯 WSOP 主赛！']
    },
    winFinale: {
      eyebrow: 'CROWN 3 OF 4 · TRITON $100K TRIDENT',
      title: '加冕十万美金三叉戟王冠，三冠在握班师拉斯维加斯',
      body: '纯金三叉戟在聚光灯下折射出刺目光芒。从亚洲主赛、欧洲主赛再到十万美金超级豪客之巅，现代扑克四大满贯已集其三。盛夏七月，八千六百名全球牌手正涌向内华达沙漠——你带着满身荣耀，重新踏进了一年前蹲在墙角借插座的 Horseshoe 会展长廊。'
    },
    bustFinale: {
      eyebrow: 'TRITON $100K · BLOCKER PRECISION',
      title: '食物链顶端的阻断牌博弈',
      body: '在十万刀主赛桌上，看清自己手牌究竟挡住了对手的价值还是诈唬，是通往冠军的唯一钥匙。'
    }
  },

  // =========================================================================
  // 5-3: WSOP $10,000 Main Event Day 7 Bubble (18 Down to Final 9!)
  // =========================================================================
  '5-3': {
    clock: { time: '21:20', date: '7月8日 星期四', bat: 84, carrier: 'Verizon 5G' },
    dateTag: '万人血战第七天 · WSOP 主赛 18 进 9 决赛泡沫夜',
    venue: 'Horseshoe Las Vegas 主转播厅 · WSOP $10,000 主赛 Day 7',
    sceneId: 'wynn_tour_ballroom',
    tableTheme: 'wspt_convention',
    broadcast: true,
    roomCaption: '整整七天鏖战，8,600 名参赛者已被淘汰得只剩最后两张桌子 18 个人。进前 9 名即是载入史册的千万美金世界冠军决赛桌；第 10 名出局，则成为整整一年被人扼腕叹息的终极泡沫。路过东侧墙角那个熟悉的电源插座时，你摸了摸口袋里老 Ray 送你的那枚 1921 摩根银元。',
    leaveLabel: '握紧摩根银元，踏上万人主赛 18 进 9 决胜泡沫桌 →',
    lockNotifs: [
      { app: 'safari', title: 'PokerGO Global Live', time: '21:05', body: 'WSOP Main Event Day 7: 18 Remain! Can Triple-Crown Winner Justinian Make the Final Nine?' },
      { app: 'msg', title: '老臧', time: '21:12', body: '我已经提前晋级隔壁桌大码了，稳住别被你们桌筹码王拿泡沫吓住，决赛桌汇合！', contact: '老臧' }
    ],
    introMessages: [],
    outroMessages: [],
    inPersonBeats: [
      {
        id: '5-3-arrive-tony',
        phase: 'arrival',
        speaker: 'Tony Lin',
        speakerId: 'llin',
        variant: 'TonyLin',
        pose: 'sitting',
        line: '（与你在最后两桌重逢，指了指场边水泄不通的全球媒体长枪短炮）乖乖，八千六百人杀剩咱们十八个了！Koon 跟 Mateos 手里堆着小山一样的筹码正挨个欺负中码呢——兄弟，咱们可千万别倒在第 10 名门口，九人决赛桌必须一起进！',
        choices: [
          {
            label: '谁想趁泡沫白捡我的盲注 都得做好把半座山留下的准备',
            reply: '越是所有人怕死在第 10 名的时候，大筹码开池就越虚。今天咱们顶门立户，一起进九人桌！',
            speakerReply: '有底气！来，让全世界看看咱们华人的大心脏！',
            effects: { dannyBond: 2 }
          },
          {
            label: '转牌控好底池 专等筹码王自己把绳套往脖子上钻',
            reply: 'Koon 借着 ICM 压力连推三圈了，我正好在转牌过牌藏一手强牌等他送上门。',
            speakerReply: '老谋深算啊 Justinian，坐稳开战！',
            effects: { coldness: 2 }
          }
        ]
      },
      {
        id: '5-3-mid-koon-bubble',
        phase: 'mid',
        speaker: 'Jason Koon',
        speakerId: 'koon',
        variant: 'Jason Koon',
        pose: 'sitting',
        line: '（石破天惊的第 10 名泡沫轮！邻桌同时有一名短码濒死，身为本桌筹码王的 Koon 在河牌借着三张黑桃牌面直接朝你推出满池全下——一旦跟错，七天苦战瞬间化为泡影！你在转牌刻意随后过牌隐藏的顶两对稳稳亮出，零黑桃阻断当场抓死他的泡沫极限施压！）漂亮得让人窒息的转牌陷阱……在八千人主赛泡沫上敢这么控池钓鱼，我心服口服！',
        choices: [
          {
            label: '你笃定我不敢在泡沫期拿整个锦标赛生命接全下 所以转牌必须过牌诱你开枪',
            reply: '如果转牌我打出去，你只会平跟或弃牌；只有假装怕死过牌，你才会在河牌把破产空气全推进来。',
            speakerReply: '教科书级的逆向 ICM 反杀。九人决赛桌头号种子归你了！',
            effects: { coldness: 2 }
          },
          {
            label: '去年在这栋楼连倒两次门外 今年绝不会再退半步',
            reply: '一年前我在这间大厅差半步摸到边赛手链，今年八千六百人的主赛决赛桌，谁也拦不住我。',
            speakerReply: '去享受全场的掌声吧，后天九人决战再见真章！',
            effects: { dannyBond: 2 }
          }
        ]
      },
      {
        id: '5-3-exit-win',
        phase: 'exit',
        branch: 'win',
        speaker: 'Tony Lin',
        speakerId: 'llin',
        variant: 'TonyLin',
        pose: 'corridor_lean',
        line: '（隔壁桌泡沫应声破裂，赛事总监拿着话筒高喊「Ladies and Gentlemen, your WSOP Main Event Final Table Nine!」全场观众起立欢呼！Tony 激动得一把搂住你肩膀）进了进了！！你、我、还有隔壁桌的老臧，再加上 Phil Ivey、Daniel Negreanu 和 Chidwick——人类扑克史上最豪华的一届九人世界冠军决赛桌！！',
        choices: [
          {
            label: '回酒店睡满十个小时 后天把最后那条金手链留在咱们手里！',
            reply: '二十二个月前在阿罕布拉淋着雨端起三千塑料码的时候，做梦都想不到这一幕。走，休整一天，后天决战世界之巅！',
            speakerReply: '冲啊兄弟！！全世界都在看你封王了！',
            effects: { dannyBond: 2 }
          },
          {
            label: 'Ivey 跟丹牛同场 拿这条金手链才算真正没有遗憾',
            reply: '不击败跨时代的传奇，大满贯就少一分含金量。后天一号直播台见！',
            speakerReply: '这心气绝了！后天见真章！',
            effects: { coldness: 2 }
          }
        ]
      },
      {
        id: '5-3-exit-bust',
        phase: 'exit',
        branch: 'bust',
        speaker: 'Tony Lin',
        speakerId: 'llin',
        variant: 'TonyLin',
        pose: 'corridor_lean',
        line: '主赛 18 进 9 的泡沫压力是全世界最恐怖的，既不能盲目跟大码硬拼，也不能缩手被蚕食。稳住转牌控池节奏再来一次！'
      }
    ],
    phoneEvents: [
      {
        id: 'pe-5-3-arron-corridor',
        trigger: 'hand_shuffle',
        minHand: 2,
        from: '老臧',
        preview: '隔壁桌刚休息路过东走廊，你那桌 Koon 逼得紧不紧？',
        attachment: {
          type: 'photo',
          src: 'assets/photos/vegas_convention_corridor.jpg',
          alt: 'Horseshoe 会展长廊通往主转播厅的璀璨灯带与墙角电源插座'
        },
        turns: [
          {
            id: 'root',
            beats: [
              '刚在隔壁桌把筹码锁进安全线 路过去年你说借插座那条东走廊拍了一张',
              'Koon最擅长拿九人桌泡沫吓唬中码 留一手强牌在过牌线治治他的威风！'
            ],
            choices: [
              {
                label: '正有此意 待会儿九人决赛桌拍定妆照汇合！',
                sendText: '英雄所见略同 网已经张好了 半小时后九人决赛桌合影见！',
                replyBeats: [
                  '好 等你会师！'
                ],
                effects: { dannyBond: 2 },
                endChat: true
              },
              {
                label: '茶先温上 等我借泡沫反吃 Koon 一锅大的就过来',
                sendText: '您先在休息室把茶温上 等我反吃筹码王一锅大的就过来汇合',
                replyBeats: [
                  '茶管够 稳扎稳打！'
                ],
                effects: { coldness: 1 },
                endChat: true
              }
            ]
          }
        ]
      },
      {
        id: 'pe-5-3-danny-ft',
        trigger: 'night_return',
        from: 'Danny',
        preview: '嗓子彻底喊哑了！！WSOP 主赛九人决赛桌筹码王 Justinian！！',
        turns: [
          {
            id: 'root',
            beats: [
              '老子嗓子彻底喊哑了 连含三片润喉糖都没用！！',
              '刚看官方排出后天九人桌名单：Phil Ivey、丹牛、Chidwick、Fedor、Koon、老臧、Tony加上你',
              '解说员刚在电视上说只要你后天夺冠 就是扑克史上最快集齐四大满贯的传奇！！'
            ],
            choices: [
              {
                label: '保护好嗓子 后天最后一手牌还得留着你在第一排吼呢',
                sendText: '少喝冰啤酒护好嗓子 后天最后一手牌落定 我第一个往看台找你',
                replyBeats: [
                  '放心 哪怕拿扩音喇叭老子也给你吼穿Horseshoe屋顶！早点睡兄弟！'
                ],
                effects: { dannyBond: 3 },
                endChat: true
              },
              {
                label: '进九人桌只是拿到门票 等真正戴上手链咱们再开香槟',
                sendText: '还差最后一张桌子 香槟先冰着 等后天戴上金手链咱们再开',
                replyBeats: [
                  '听你的 冰桶给你备得死死的 晚安冠军！'
                ],
                effects: { coldness: 1, dannyBond: 1 },
                endChat: true
              }
            ]
          }
        ]
      }
    ],
    tableMilestones: {
      arrival: ['8,600 人大逃杀仅剩最后 18 人，千万美金决赛桌大门近在咫尺！'],
      midGame: ['面对筹码王借生死泡沫展开的连环施压，你冷静在转牌随后过牌布下天罗地网！'],
      bubble: ['第 10 名终极泡沫轮，零黑桃阻断生擒河牌全下，一战跃居全场筹码领跑者！'],
      headsUp: ['昂首挺进 WSOP 主赛世界冠军九人决赛桌——传奇众神已悉数就位，静候终章加冕！']
    },
    winFinale: {
      eyebrow: 'WSOP MAIN EVENT · FINAL NINE LOCKED',
      title: '突破万人泡沫炼狱，以领跑之姿杀入世界冠军决赛桌',
      body: '当赛事总监念出你的名字，整座 Horseshoe 主厅掌声雷动。从硅谷失业雨夜的一百五美金折叠桌，到比佛利暴雨夜的 $140 残局，再到如今站在 Phil Ivey 与 Daniel Negreanu 对面的世界主赛决赛席——距离史无前例的现代扑克四大满贯，只剩明晚最后一张九人桌。'
    },
    bustFinale: {
      eyebrow: 'MAIN EVENT BUBBLE · ICM DISCIPLINE',
      title: '倒在黎明前的万人泡沫线',
      body: '距离九人世界决赛桌仅差毫厘，善用转牌控池反制筹码王施压即可破局晋级。'
    }
  },

  // =========================================================================
  // 5-4: FINALE — WSOP $10,000 Main Event World Championship Final Table (Crown #4!)
  // =========================================================================
  '5-4': {
    clock: { time: '19:55', date: '7月16日 星期五', bat: 99, carrier: 'Verizon 5G' },
    dateTag: '终章决战夜 · 冲击现代扑克四大满贯与世界冠军金手链',
    venue: 'Horseshoe 主演播穹顶 · WSOP $10,000 主赛世界冠军决赛桌',
    sceneId: 'jeju_b1_obsidian',
    tableTheme: 'wspt_tv_baller',
    broadcast: true,
    roomCaption: '环形看台座无虚席，红丝绒托盘中央静静躺着镶满碎钻与黄金的 WSOP 世界冠军主赛金手链，以及一千万美金头奖花砖。没有狗血反派，坐在桌边的全是这项运动最纯粹的巅峰名字：十条手链传奇 Phil Ivey、六条手链 Daniel Negreanu、Stephen Chidwick、Fedor Holz、老臧、Tony Lin。看台第一排，Danny、老 Ray 与拎着银色相机的 Elena 正同时注视着你。',
    leaveLabel: '深吸一口气迈入聚光灯中心，向第四座大满贯终极王冠发起总攻 →',
    lockNotifs: [
      { app: 'wallet', title: 'WSOP Championship Seat 01', time: '19:30', body: 'Final Table Chip Leader: JUSTIN ("Justinian") · 1st Place: $10,000,000 + Gold Bracelet' },
      { app: 'msg', title: '老妈', time: '19:45', body: '家里顶灯擦得雪亮，老爸把牛津词典摆正了——打完最后一手牌咱们视频见！', contact: '老妈' }
    ],
    introMessages: [],
    outroMessages: [],
    inPersonBeats: [
      {
        id: '5-4-arrive-negreanu-ivey',
        phase: 'arrival',
        speaker: 'Daniel Negreanu',
        speakerId: 'negreanu',
        variant: 'Daniel Negreanu',
        pose: 'sitting',
        line: '（搓着手冲全场摄像机爽朗一笑，随即转头看向 1 号位的你与左手边一言不发的 Phil Ivey）各位，我打了快三十年 WSOP，还是头一回见到有人在同一年连拿台北、巴塞罗那和三叉戟之后杀进主赛决赛桌！Phil，今晚咱们两个老家伙要是不出力，明天头条可全归这位查士丁尼皇帝了！',
        choices: [
          {
            label: '刚开始学牌时看你们的录像入行 今晚能同桌争手链已经是最高敬意',
            reply: '二十二个月前我连同花压顺子都得低头看朋友抄的纸条。今晚能跟两位同台打完最后这九人桌，每一手牌我都会拼尽全力。',
            speakerReply: '（一旁的 Phil Ivey 微微颔首，眼神锐利如鹰）说得好，年轻人。牌桌上不讲资历，拿筹码说话吧。',
            effects: { dannyBond: 2 }
          },
          {
            label: '前三座奖杯在箱子里太孤单 今晚这条金手链我志在必得',
            reply: '既然走到了最后九个人的桌子，我就没打算空着手腕回酒店。请两位前辈出招吧。',
            speakerReply: '哈哈我就爱听这种冠军宣言！导播，切主镜头，Shuffle up and deal！',
            effects: { coldness: 2 }
          }
        ]
      },
      {
        id: '5-4-mid-thin-value',
        phase: 'mid',
        speaker: 'Daniel Negreanu',
        speakerId: 'negreanu',
        variant: 'Daniel Negreanu',
        pose: 'sitting',
        line: '（在公对面河牌，你精准读透丹牛跟注范围上限，用仅高出一粒踢脚的两对打出恰到好处的半池薄价值！丹牛对着嘴里碎碎念猜了整整四十秒你的底牌，最后笑着丢出跟注筹码，看清牌面后仰天长叹）天杀的！连我手里是 Q 踢脚都被你算得死死的——少下五千多下五千我都不会中计，你这把尺子是拿激光刻出来的吗？！',
        choices: [
          {
            label: '你在转牌秒跟的时候就已经把葫芦排除了 只剩两对比大小',
            reply: '要是你真中了葫芦，转牌早开始跟摄像机聊天演戏了；安安静静秒跟，说明你也在防河牌公对。',
            speakerReply: '（全场观众哄堂大笑）救命啊，现在连我不说话都成马脚了！',
            effects: { dannyBond: 2 }
          },
          {
            label: '在九人决赛桌 每一粒踢脚的薄价值都不能放过',
            reply: '面对你们这个级别的防守，等坚果牌早被盲注磨干了，能抠半池绝不放过。',
            speakerReply: '服气！Phil，剩下的交给你来治他了！',
            effects: { coldness: 2 }
          }
        ]
      },
      {
        id: '5-4-mid-ivey-hu',
        phase: 'mid',
        speaker: 'Phil Ivey',
        speakerId: 'ivey',
        variant: 'Phil Ivey',
        pose: 'sitting',
        line: '（场上七位豪强相继出局，整座演播穹顶灯光骤然收束——世界冠军最终单挑：Justin vs 十条金手链传奇 Phil Ivey！Ivey 微侧过身，那双令无数高额桌巨鳄胆寒的眼睛静静锁住你）只剩我们两个了，Justinian。没有外桌，没有泡沫，把你这两年学会的所有东西摆上来吧。',
        choices: [
          {
            label: '河牌三分之一池阻挡注设伏 诱捕 Ivey 裸 A♣ 极化全下！',
            reply: '草花听牌河牌落空，你没有过牌示弱，反而故意推出一记看似心虚的三分之一池薄注——正如所料，手握单张 A♣ 坚果阻断的 Ivey 瞬间起推全下，而你秒亮暗三条一剑封喉！',
            speakerReply: '（Ivey 盯着牌面静了足足三秒，缓缓站起身露出罕见的真切笑容，伸出右手）精彩绝伦的诱捕。世界冠军属于你了，Justin。',
            effects: { coldness: 2, dannyBond: 1 }
          },
          {
            label: '屏息凝神 迎着全场雷鸣般的倒计时推出最后一摞筹码',
            reply: '从山景城熄灭的工牌到拉斯维加斯之巅，二十二个月的日日夜夜化作最平静的一声「Call」！',
            speakerReply: '（Ivey 起身越过牌桌与你重重相拥）实至名归的四冠王。欢迎载入史册，年轻人！',
            effects: { dannyBond: 2, soraWarmth: 1 }
          }
        ]
      },
      {
        id: '5-4-exit-win',
        phase: 'exit',
        branch: 'win',
        speaker: 'Phil Ivey',
        speakerId: 'ivey',
        variant: 'Phil Ivey',
        pose: 'corridor_lean',
        line: '漫天金雨倾泻而下，解说席高喊着「JUSTIN "JUSTINIAN" — THE POKER GRAND SLAM WORLD CHAMPION!」。手腕上那条沉甸甸的十克拉碎钻金手链折射着聚光灯的暖光——去拥抱台下一直在等你的人吧，冠军。'
      },
      {
        id: '5-4-exit-bust',
        phase: 'exit',
        branch: 'bust',
        speaker: 'Phil Ivey',
        speakerId: 'ivey',
        variant: 'Phil Ivey',
        pose: 'corridor_lean',
        line: '能在世界主赛决赛桌走到这一步已是顶级水准。记住跟我单挑时别在河牌轻易过牌交出主动权，用小尺度诱捕再来定胜负！'
      }
    ],
    phoneEvents: [
      {
        id: 'pe-5-4-oldray-dawn',
        trigger: 'hand_shuffle',
        minHand: 2,
        from: '老 Ray',
        preview: '我在第一排看着托盘里那条主赛金手链，今天它终于等来主人了。',
        attachment: {
          type: 'photo',
          src: 'assets/photos/wsop_bracelet_dawn.jpg',
          alt: '红丝绒托盘上的 WSOP 世界冠军钻石金手链与破晓微光'
        },
        turns: [
          {
            id: 'root',
            beats: [
              '刚隔着媒体绳拍下托盘里这条主赛金手链',
              '记住打Phil Ivey千万别怕他的眼神 他越盯着你看越是在算你敢不敢反诱他 放手去拿你的大满贯吧孩子！'
            ],
            choices: [
              {
                label: '摩根银元就在西装内袋里 看着我把这条手链戴回来！',
                sendText: '您送的摩根银元就揣在胸口 看着我把这条金手链戴回台下给您摸摸！',
                replyBeats: [
                  '好 老头子眼眶都热了 冲吧！！'
                ],
                effects: { dannyBond: 2 },
                endChat: true
              },
              {
                label: '走到最后这张桌子心率反而更慢了 台上见真章',
                sendText: '坐到最后这张桌子心率反而比打一百五那天还稳 荷官发牌了！',
                replyBeats: [
                  '这就是天生吃这碗饭的大心脏 去吧！'
                ],
                effects: { coldness: 2 },
                endChat: true
              }
            ]
          }
        ]
      },
      {
        id: 'pe-5-4-mirage-world',
        trigger: 'bubble_key',
        minHand: 5,
        from: 'Mirage 戒网瘾五排群',
        preview: '阿杰：全硅谷华人工程师群都在刷你的ESPN直播链接！！！',
        turns: [
          {
            id: 'root',
            beats: [
              '阿杰：救命啊Justin！！以前裁咱们的那个山景城Director刚在朋友圈转你的决赛直播 吹自己当年慧眼识珠带过世界冠军哈哈哈哈！！',
              '老周：爽翻天了！！剩最后单挑Phil Ivey了 给全天下打工人拿个一千万美金总冠军回来！！'
            ],
            choices: [
              {
                label: '等我打完这最后几手 回湾区包整间烧烤店请你们喝到天亮！',
                sendText: '别急 最后单挑局马上开打 等我拿完金手链回加州包场请你们喝通宵！',
                replyBeats: [
                  '阿杰：全体起立给查士丁尼大帝助威！！！'
                ],
                effects: { dannyBond: 2 },
                endChat: true
              },
              {
                label: '随他蹭去吧 先关屏幕了 跟 Ivey 的单挑局开始了',
                sendText: '随他蹭去吧 先关手机了 跟Phil Ivey的终极单挑开始了！',
                replyBeats: [
                  '老周：全群静音屏息 等你捧杯！！'
                ],
                effects: { coldness: 1, dannyBond: 1 },
                endChat: true
              }
            ]
          }
        ]
      }
    ],
    tableMilestones: {
      arrival: ['WSOP $10,000 世界锦标赛九人决赛桌正式开赛，金手链与一千万美金头奖静卧台心！'],
      midGame: ['公对面精准尺码抠下丹牛薄价值，连续赢下翻前生死跑马挺进前三决战圈！'],
      bubble: ['巅峰单挑对决十条金手链传奇 Phil Ivey，河牌三分之一池阻挡注设下绝世诱捕陷阱！'],
      headsUp: ['一剑封喉击败 Phil Ivey！集齐台北、巴塞罗那、Triton 三叉戟与 WSOP 主赛金手链——加冕现代扑克四大满贯世界总冠军！']
    },
    winFinale: {
      eyebrow: 'POKER GRAND SLAM · WORLD CHAMPION OF POKER',
      title: '击败传奇 Phil Ivey 捧起世界冠军金手链，成就史诗四大满贯！',
      body: '漫天金色的彩带落在绿毡与你手腕的钻石金手链上。Phil Ivey 与 Daniel Negreanu 带头鼓掌，Danny 在护栏边喊哑了嗓子，老 Ray 擦了擦眼角，而远在北京的客厅与 19 楼走廊的制冰机旁，属于你的终章正在缓缓拉开帷幕。'
    },
    bustFinale: {
      eyebrow: 'WSOP FINAL TABLE · ONE STEP AWAY',
      title: '距离四大满贯仅差最后一步之遥',
      body: '在传奇云集的九人世界决赛桌上，善用河牌小尺度诱捕激进高手的阻断牌诈唬，再来登顶加冕！'
    }
  }
};
