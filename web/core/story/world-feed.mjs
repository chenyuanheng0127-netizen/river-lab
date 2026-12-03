// Career Mode Backstory & 16 Deep Non-Converging Short-Bubble Side Threads (unlockOrder 1..16)
// Authored with distinct per-character texting cadence, English-mindset direct translations for Western pros,
// and true tree routing (`id` / `nextId`) with cooling & salvage gates.

export const BACKSTORY_THREADS = [
  {
    id: 'bs-mark-lin',
    from: 'Mark Lin',
    dateLabel: '2025年11月14日',
    messages: [
      { dir: 'out', text: '林哥你们坐哪桌，底下没车位我停街对面了' },
      { dir: 'in', text: '进门往里走靠窗，不急刚点上锅' }
    ]
  },
  {
    id: 'bs-danny-usc',
    from: 'Danny',
    dateLabel: '1月24日',
    messages: [
      { dir: 'in', text: '哥们下个月长周末来不来LA吃烤肉？Ktown新开一家牛小排绝了🤤' },
      { dir: 'out', text: '二月底要封版发Q1包，等三月闲下来飞过去找你' },
      { dir: 'in', text: '行吧大忙人，别卷秃了就行' }
    ]
  },
  {
    id: 'bs-mom-1',
    from: '老妈',
    dateLabel: '2月8日',
    messages: [
      { dir: 'in', text: '今天立春，记得吃点热乎的，别老穿个单卫衣到处跑。' },
      { dir: 'out', text: '这边不冷妈，你们吃春饼没' },
      { dir: 'in', text: '吃了👍👍' }
    ]
  }
];

// ==================== 1-1 FREE-ROAM COMPANION TREES (Chronological Alhambra Arrival & Deposit Battle) ====================
export const CH11_FREE_ROAM_NODES = [
  {
    id: 'tree-danny-01-ramen',
    from: 'Danny',
    unlockOrder: 1,
    trigger: 'room_quiet',
    timeLabel: '2月15日 · 23:42',
    turns: [
      {
        id: 'root',
        beats: [
          '别翻身了大哥',
          '这破老楼隔音跟纸糊的一样',
          '隔着墙都能听见19块9新被子噼里啪啦带闪电💀',
          '干嘛呢，刷题刷魔怔了还是饿了'
        ],
        hesitateDraft: { text: '吵醒你了？', holdMs: 850 },
        choices: [
          {
            label: '快被电麻了，想起大一宿舍你半夜偷煮辛拉面那回',
            sendText: '快被电麻了，想起大一在村里宿舍你半夜偷煮辛拉面那回',
            nextId: 'A1',
            replyBeats: [
              '草哈哈哈哈哈哈',
              '八百年前的黑历史你还记着呢😭😭',
              '那天考数据结构前夜是谁在上面铺叹气馋泡面的',
              '我怕味儿飘走廊拿书扇风，结果整栋楼火警炸了💀'
            ],
            effects: { dannyBond: 1 }
          },
          {
            label: '白天投了二十家全进黑洞，626这会儿还有吃的吗',
            sendText: '白天投了二十家全进黑洞，626这会儿还有吃的吗',
            nextId: 'B1',
            replyBeats: [
              '你在南湾八点半街上绝迹的鬼地方待傻了吧💀',
              '这儿是626，半夜十二点夜宵摊刚上人',
              '全统广场后头潮州砂锅粥开到凌晨三点',
              '往西街口还有云吞面和烤鸡架'
            ],
            effects: { dannyBond: 1 }
          },
          {
            label: '没事，刚想起来南湾那个房东老太还没退我押金',
            sendText: '没事，刚想起来南湾那个房东老太婆还没退我押金',
            nextId: 'C1',
            replyBeats: [
              '就那个半夜十一点敲门涨租的吴老太？？',
              '我赌五毛她正拿放大镜找印子扣你五百刀清洁费🤡'
            ],
            effects: { dannyBond: 1 }
          }
        ]
      },
      {
        id: 'A1',
        beats: [
          '警报一响三百多个老美大冬天穿裤衩站草坪上骂街',
          '我现在想起来脚趾头还抠地'
        ],
        choices: [
          {
            label: '最绝的是三百号人空手跑路，就你拿脏卫衣裹着热锅冲下楼',
            sendText: '三百号人空手跑路，就你拿脏卫衣裹着热锅冲下楼',
            nextId: 'A1_sub',
            replyBeats: [
              '废话，留屋里当场抓包罚四百刀好吗！',
              '两辆消防车闪红灯，咱俩蹲棕榈树底下把汤都喝干了',
              '当时你还吹牛说进了大厂高低租大1b1b买双门冰箱涮肥牛'
            ],
            effects: { dannyBond: 1, usc_ramen_alarm: true }
          },
          {
            label: '后来那个一米九的白人RA查寝，你是怎么忽悠过去的',
            sendText: '后来那个一米九的白人RA推门查寝，你怎么忽悠过去的',
            nextId: 'A2_sub',
            replyBeats: [
              '顶级临场操作好吗！！',
              '我先把锅塞进你球鞋包，再拿半杯牛奶开高火转糊了',
              '满屋焦奶味把辣味盖死，写封检讨邮件就撤了💀'
            ],
            effects: { dannyBond: 1 }
          }
        ]
      },
      {
        id: 'A1_sub',
        beats: [],
        choices: [
          {
            label: '结果四年转一圈，又滚回你客厅睡沙发了',
            sendText: '结果四年转一圈，大冰箱没混上，又滚回你客厅睡沙发了',
            replyBeats: [
              '少扯伤感文学，橱柜还剩两包黑袋辛拉面',
              '吃的话自己煮顺便带我一碗😂'
            ],
            effects: { dannyBond: 2, ego: -2 },
            endChat: true
          },
          {
            label: '肥牛先记账上，等翻身去ktown请你吃牛小排',
            sendText: '肥牛先记账上，等缓过来去ktown请你吃牛小排',
            replyBeats: [
              'ok已截图留证，少点一盘牛舌都不好使🤡',
              '关屏睡了，明早还得混早会呢'
            ],
            effects: { dannyBond: 1, ego: 2 },
            endChat: true
          }
        ]
      },
      {
        id: 'A2_sub',
        beats: [],
        choices: [
          {
            label: '你只要蒙混过关一回，下次胆子就敢再肥一圈',
            sendText: '你从小到大只要蒙混过关一回，下次胆子就敢再肥一圈',
            replyBeats: [
              '放屁，这叫灵活应变',
              '困死了，明早九点还得挂着会装在线，睡了'
            ],
            effects: { rep: 2, ego: -1 },
            endChat: true
          },
          {
            label: '那封检讨邮件最后还是我帮你改完语法发的',
            sendText: '那封检讨邮件最后还是我帮你改完语法发出去的',
            replyBeats: [
              '哈哈哈哈咱俩分工明确，我惹事你擦屁股🤡',
              '睡了睡了，别翻身发电了👍'
            ],
            effects: { dannyBond: 2 },
            endChat: true
          }
        ]
      },
      {
        id: 'B1',
        beats: [
          '湾里那帮人白天啃草晚上盯盘',
          '这儿半夜全是刚收工的餐馆老板，烟火气足得很'
        ],
        choices: [
          {
            label: '说饿了，去街口整碗云吞面？我请',
            sendText: '说饿了，去街口整碗云吞面？我请',
            replyBeats: [
              '拉倒吧还你请，走走走我也馋牛腩面了',
              '穿拖鞋就行，我套个卫衣出来了'
            ],
            effects: { dannyBond: 2, ego: -1, sgv_late_food_map: true },
            endChat: true
          },
          {
            label: '算了大晚上控碳水，喝口牛奶垫一下就行',
            sendText: '算了大晚上不吃碳水了，去厨房喝口牛奶垫一下',
            replyBeats: [
              '省钱就直说，冰箱下层有Costco烤鸡胸你自己热',
              '吃完盘子顺手冲了别招蟑螂👍'
            ],
            effects: { dannyBond: 2, ego: -2 },
            endChat: true
          }
        ]
      },
      {
        id: 'C1',
        beats: [],
        choices: [
          {
            label: '走那天全屋录了视频，少一分钱直接小额法庭见',
            sendText: '她敢乱扣试试，走那天我全屋录了视频，少一分直接小额法庭',
            replyBeats: [
              '哈哈哈哈惹谁不好惹你，替老太婆默哀🙏',
              '困了，关灯睡了啊'
            ],
            effects: { dannyBond: 1, rep: 1 },
            endChat: true
          }
        ]
      }
    ]
  },
  {
    id: 'soc-str-wu-deposit',
    from: '房东吴太',
    displaySub: '短信 · 南湾前房东',
    unlockOrder: 1,
    trigger: 'room_quiet',
    timeLabel: '3月2日 · 15:18',
    turns: [
      {
        id: 'root',
        beats: [
          '小陈啊，在洛杉矶安顿好了吧？新工作找得怎么样啦？'
        ],
        choices: [
          {
            label: '挺好的吴太，上月那1580刀押金今天方便退我吗',
            sendText: '挺好的吴太，上个月那1580刀押金今天方便zelle退我吗',
            nextId: 'deduct',
            replyBeats: [
              '正要跟你说这个事呢',
              '这周请师傅做了全屋深度保洁320，修旧纱门50',
              '加上后院草坪修剪分摊80，一共扣450，待会儿转你1130哈'
            ]
          }
        ]
      },
      {
        id: 'deduct',
        beats: [],
        choices: [
          {
            label: '拿退房录像与加州125刀正规发票法规硬刚到底',
            sendText: '交钥匙前我录了全屋反光视频，加州扣超125刀没正规发票无效',
            nextId: 'law_push',
            replyBeats: [
              '熟人老钟付现金哪有发票啦，出门在外好聚好散嘛',
              '草坪纱门阿姨贴了，扣150辛苦费退你1430行了吧？'
            ],
            effects: { rep: 1 }
          },
          {
            label: '顺嘴提一句市政官网查不到后院ADU出租许可',
            sendText: '刚改报税地址查了市政官网，后院车库偏房好像没办ADU出租许可？',
            replyBeats: [
              '哎呀你看阿姨老眼昏花，把另一户退租账单看串了！',
              '你那屋干净得很一分不扣！1580全转过去了，在LA顺利哈！'
            ],
            effects: { ego: 2, rep: 1, wuDepositRecovered: true },
            endChat: true
          },
          {
            label: '懒得扯皮，最多认80块擦地费今天退1500两清',
            sendText: '草坪旧纱门免谈，最多认80擦地费，五点前退1500不然法庭见',
            replyBeats: [
              '80块买清洁剂都不够啦……转了转了1500，别烦我了。'
            ],
            effects: { ego: -2 },
            endChat: true
          }
        ]
      },
      {
        id: 'law_push',
        beats: [],
        choices: [
          {
            label: '自然损耗一分不扣，后天满21天不到账1580直接交传票',
            sendText: '自然损耗一分不扣，后天满21天不到账1580直接交小额法庭传票',
            replyBeats: [
              '1580全转给你了。',
              '现在的年轻人真系计较，一点人情味都无。'
            ],
            effects: { rep: 2, ego: 1, wuDepositRecovered: true },
            endChat: true
          }
        ]
      }
    ]
  }
];

export const SIDE_THREADS = [
  // ==================== 1. DANNY (Act 1 · 1-1 Post-Garage 688 Roast Duck & Pitch Crash · TREE-DANNY-02) ====================
  {
    id: 'side-danny-rent',
    from: 'Danny',
    unlockOrder: 1,
    trigger: 'night_return',
    timeLabel: '3月15日 · 23:48',
    turns: [
      {
        id: 'root',
        beats: [
          '笑死我了哈哈哈哈💀',
          '下午去街口688买叉烧拼烧鸭',
          '陈叔边斩鸭子边跟收银阿嫂念叨你！！'
        ],
        choices: [
          {
            label: '念叨我啥，记仇了？',
            sendText: '念叨我啥，记仇了？',
            nextId: 'gossip',
            replyBeats: [
              '记啥仇，老头服得不行',
              '跟阿嫂说二楼那个硅谷仔没牌一秒扔，有牌才下重手',
              '说拿68两对撞你三条A心服口服，还多塞我半颗卤鸭头😂'
            ],
            effects: { dannyBond: 1 }
          },
          {
            label: '他少迷信两把门牌号，昨晚能少输两百',
            sendText: '他但凡少迷信两把自己的门牌号，昨晚能少输两百',
            nextId: 'gossip',
            replyBeats: [
              '广东老老板都信这个，688一路发，天王老子来都不弃牌🤡',
              '老头还多塞了我半颗卤水鸭头问你明晚下不下去'
            ],
            effects: { dannyBond: 1, ego: 1 }
          }
        ]
      },
      {
        id: 'gossip',
        beats: [
          '哎对了，刚刷地里吃了个巨爽的瓜',
          '周五拿take-home白嫖你写网关那个SF创始人阿凯',
          '今天给VC路演没人写限流直接崩了，后台卡还刷爆欠费',
          '投影仪当场弹出红字API欠费停服，投资人扭头就走💀'
        ],
        choices: [
          {
            label: '活该，白天先投几家简历，明晚没事下去喝红豆沙',
            sendText: '活该，明天白天先投几家简历，晚上没事下去喝碗红豆沙',
            replyBeats: [
              '纯纯现世报！！',
              '有你坐镇哥终于不用天天交烧鸭税了，明晚八点喊你👍'
            ],
            effects: { dannyBond: 1, rep: 1, ego: -1 },
            endChat: true
          },
          {
            label: '街坊局谁爱死跟全写在脸上，明晚下去挣点油钱',
            sendText: '楼下谁爱死跟谁见加注就跑全写在脸上，明晚八点下去挣点油钱',
            replyBeats: [
              '哟口气不小啊',
              '周叔说明晚有俩潮州卡车行老板来，池子肯定大，睡了👍'
            ],
            effects: { dannyBond: 1, ego: 2 },
            endChat: true
          }
        ]
      }
    ]
  },

  // ==================== 2. MOM ACT 1 (1-2 · Dad's NVDA Options Hole & Cousin's Banquet) ====================
  {
    id: 'side-mom-act1-nvda',
    from: '老妈',
    unlockOrder: 2,
    trigger: 'night_return',
    timeLabel: '3月21日 · 22:50',
    turns: [
      {
        id: 'root',
        beats: [
          '小廷，睡了没',
          '我刚炖完排骨去北阳台收衣服',
          '抓着你爸躲空调外机后头偷瞄美股软件',
          '账户绿得发光亏了三万八！！原来卖紫砂壶真是去补期权窟窿了！！'
        ],
        attachment: {
          type: 'photo',
          src: 'assets/photos/mom_braised_ribs.jpg',
          alt: '厨房灶台上的红烧排骨砂锅与茶几上的派出所反诈宣传单'
        },
        choices: [
          {
            label: '别急妈，那笔是我让老爸帮忙测科技股对冲的',
            sendText: '妈你先消消气，那笔其实是我让老爸帮忙盯科技股波动的',
            nextId: 'A1',
            triggerSideId: 'side-dad-nvda',
            replyBeats: [
              '？？？你让他盯科技股？？',
              '他连英文K线图都得拿老花镜拼字母，你心怎么这么大！'
            ],
            effects: { dannyBond: 1 }
          },
          {
            label: '老爸买的啥妖股，三万八够买十根进口鱼竿了',
            sendText: '老爸买的啥妖股，三万八够他买十根进口鱼竿了',
            nextId: 'B1',
            triggerSideId: 'side-dad-nvda',
            replyBeats: [
              '什么英伟达末日期权！听名字就跟传销似的',
              '气得我差点把砂锅盖扣他脑门上'
            ],
            effects: { dannyBond: 1 }
          },
          {
            label: '老爸账户你们自己管吧，我手头正忙着呢',
            sendText: '老爸账户你们自己管吧，我这边手头正忙着呢',
            nextId: 'C1',
            replyBeats: [
              '怎么跟妈说话这股冲劲',
              '问你两句还嫌烦了是吧'
            ],
            effects: { coldness: 1 }
          }
        ]
      },
      // --- Branch A: Cover-Up Alliance for Dad ---
      {
        id: 'A1',
        beats: [
          '居委会今天刚上门发反诈传单',
          '我差点以为老头子让人杀猪盘了'
        ],
        choices: [
          {
            label: '正规券商哪来的杀猪盘，别扣他零花钱了',
            sendText: '正规美股券商哪来的杀猪盘，科技股波动大，别扣他零花钱了',
            nextId: 'A2',
            replyBeats: [
              '哼，算他躲过一劫',
              '他正蹲客厅削苹果偷瞄我发短信呢，耳朵竖得跟天线一样'
            ],
            effects: { dannyBond: 1 }
          },
          {
            label: '期权确实费心脏，让他把剩的本金转回银行卡归你管',
            sendText: '期权确实费心脏，你让他把剩的本金转回卡里归你管吧',
            nextId: 'A2',
            replyBeats: [
              '还是儿子向着我！刚让他当面把密码改我生日了',
              '老头子脸都绿了哈哈哈哈'
            ],
            effects: { dannyBond: 2 }
          }
        ]
      },
      {
        id: 'A2',
        beats: [
          '对了，你在洛杉矶那边最近吃住还顺心吧',
          '别老熬夜盯电脑，胃受不了'
        ],
        choices: [
          {
            label: '挺顺心的，626满街中餐馆比南湾强多了',
            sendText: '挺顺心的妈，这边满街中餐馆，比以前在南湾啃沙拉强多了',
            nextId: 'A3',
            replyBeats: [
              '那就好，在外面别省嘴上的钱',
              '排骨收汁了，看在你替他求情份上今晚不训你爸了'
            ],
            effects: { dannyBond: 1 }
          },
          {
            label: '最近作息有点黑白颠倒，不过身体挺好的',
            sendText: '最近忙手头的事作息稍微晚点，身体挺好的不用操心',
            nextId: 'A3',
            replyBeats: [
              '钱多钱少无所谓，别熬坏身子就行',
              '排骨收汁了，刚给你爸盛了两块最大的'
            ],
            effects: { coldness: 1 }
          }
        ]
      },
      {
        id: 'A3',
        beats: [],
        choices: [
          {
            label: '替我多啃两块软骨，你们慢慢吃',
            sendText: '替我多啃两块软骨，你们慢慢吃',
            replyBeats: [
              '好嘞，忙完早点睡啊',
              '👍'
            ],
            effects: { dannyBond: 1 },
            endChat: true
          },
          {
            label: '让老爸晚上少盯盘多下楼溜弯，晚安妈',
            sendText: '让老爸晚上少盯盘多下去溜弯，晚安妈',
            replyBeats: [
              '听见没老头子，儿子都发话了！早点睡啊'
            ],
            effects: { dannyBond: 1 },
            endChat: true
          }
        ]
      },
      // --- Branch B: Snitch & Family Comedy ---
      {
        id: 'B1',
        beats: [
          '前两天涨了两千块非拉我去逛山姆，说自己巴菲特附体',
          '昨晚一根大阴线砸下来，连夜把钓鱼群都退了装老实'
        ],
        choices: [
          {
            label: '标准散户追涨杀跌，先罚他包揽这月洗碗活',
            sendText: '哈哈哈哈标准散户追涨杀跌，罚他包揽这个月洗碗活',
            nextId: 'B2',
            replyBeats: [
              '一个月哪够，直接罚到明年春节！',
              '他刚在旁边急眼了，让我转告你别落井下石'
            ],
            effects: { dannyBond: 2 }
          },
          {
            label: '末日期权十赌九输，让他赶紧收手存定期吧',
            sendText: '末日期权跟扔硬币没区别，让他赶紧销户存定期吧',
            nextId: 'B2',
            replyBeats: [
              '我把这句话截图贴冰箱门上让他每天念三遍',
              '省得退休金全给华尔街交学费'
            ],
            effects: { coldness: 1 }
          }
        ]
      },
      {
        id: 'B2',
        beats: [
          '对了，二姨刚私聊问你年底回不回来参加表哥订婚宴',
          '话里话外打听你在美国大厂一年到底存多少钱'
        ],
        choices: [
          {
            label: '就说钱全锁在四年封闭池里，一分取不出来',
            sendText: '你就说钱全锁在四年封闭池里，一分现金都取不出来',
            nextId: 'B3',
            replyBeats: [
              '聪明！妈也是这么堵她嘴的',
              '亲戚里头就属她算盘珠子崩人脸上'
            ],
            effects: { dannyBond: 1 }
          },
          {
            label: '年底这边走不开，礼金你替我随一份普通红包就行',
            sendText: '年底这边走不开，礼金妈你替我随一份普通红包就行',
            nextId: 'B3',
            replyBeats: [
              '成，一千块钱顶天了，不惯他们毛病'
            ],
            effects: { coldness: 1 }
          }
        ]
      },
      {
        id: 'B3',
        beats: [
          '吃饭去了，你爸正苦着脸端汤呢',
          '你在洛杉矶少喝冰水，晚上锁好门窗'
        ],
        choices: [
          {
            label: '放心吧妈，你们开饭吧',
            sendText: '放心吧妈，这边挺好的，你们开饭吧',
            replyBeats: [
              '嗯，早点睡啊',
              '👍'
            ],
            effects: { dannyBond: 1 },
            endChat: true
          }
        ]
      },
      // --- Branch C: Cooling & Salvage ---
      {
        id: 'C1',
        beats: [
          '行，你大忙人',
          '那我们老两口不耽误你忙正事了'
        ],
        choices: [
          {
            label: '妈刚才是电脑弹窗手忙脚乱，老爸那三万八买啥亏的？',
            sendText: '妈刚才是电脑弹窗手忙脚乱，没冲您，老爸那三万八买啥亏的？',
            nextId: 'B1',
            triggerSideId: 'side-dad-nvda',
            replyBeats: [
              '哼，这还差不多',
              '还能买啥，学人家年轻人炒那个英伟达周权！'
            ],
            effects: { dannyBond: 1 }
          },
          {
            label: '先忙完手头这阵，周末再聊',
            sendText: '先忙完手头这阵，周末再聊',
            replyBeats: [
              '知道了'
            ],
            effects: { coldness: 2 },
            endChat: true
          }
        ]
      }
    ]
  },

  // ==================== 3. AJIE (Act 1 · 1-3 Coder Slang & Genshin Meme) ====================
  {
    id: 'side-ajie-leetcode',
    from: '阿杰',
    unlockOrder: 3,
    trigger: 'room_quiet',
    timeLabel: '4月19日 · 01:40',
    turns: [
      {
        id: 'root',
        beats: [
          'Justin 救命 人麻了',
          '刚面完Meta加面 印度老哥上来让我白板手搓红黑树左旋',
          '面完回屋抽一发原神小保底 还歪了个七七 彻底寄了',
          '邮箱里只躺着这封时薪打七折的无医保外包Offer 你说我接不接'
        ],
        attachment: {
          type: 'photo',
          src: 'assets/photos/chen_offer_crop.jpg',
          alt: '电脑屏幕上的半年期 Contractor 降薪合同邮件截图'
        },
        choices: [
          {
            label: '小保底歪七七确实该停手了 外包先接上保H1B/绿卡流水',
            sendText: '歪七七说明今天牌运水下 先接外包保住身份和房贷流水不寒碜',
            nextId: 'A1',
            replyBeats: [
              '噗 你怎么连抽卡都算上水下期望了',
              '也是 断粮三个月看着房贷扣款短信真顶不住'
            ],
            effects: { dannyBond: 1 }
          },
          {
            label: '手搓红黑树纯属面试官没事找事 我在GGPoker刚组好双屏',
            sendText: '面试考红黑树纯属服从性测试 我在南加刚搭好双屏打线上锦标赛',
            nextId: 'B1',
            replyBeats: [
              '卧槽？？？',
              '上回听你说去华人牌室摸两把 我以为你闹着玩 你真转职打德州了？？'
            ],
            effects: { dannyBond: 1, coldness: 1 }
          },
          {
            label: '七折外包写进简历掉身价 咬牙再刷两百道Hard吧',
            sendText: '七折外包写进履历太掉价 咬牙再刷两百道LeetCode Hard吧',
            nextId: 'C1',
            replyBeats: [
              '……老哥 你单身一人吃饱全家不饿',
              '我家娃下月托儿所账单两千八 哪耗得起啊'
            ],
            effects: { coldness: 1 }
          }
        ]
      },
      // --- Branch A: Grounded Coder Empathy ---
      {
        id: 'A1',
        beats: [
          '最恶心的是LinkedIn上那帮前同事',
          '被裁当天发小作文感恩公司赐予毕业礼 转头内推坑位全藏着掖着'
        ],
        choices: [
          {
            label: '所以我把LinkedIn通知全关了 只看真实的数字和底池',
            sendText: '所以我把LinkedIn早卸载了 现在每天只盯实打实的底池和胜率',
            nextId: 'A2',
            replyBeats: [
              '等会儿 底池？？',
              'Danny前两天在五排群发了张筹码图 你真在洛杉矶靠打牌挣房租啊？！'
            ],
            effects: { dannyBond: 1 }
          },
          {
            label: '下周还有系统设计轮的话 发日历给我 帮你Mock一场',
            sendText: '下周如果还有其他厂系统设计 发链接给我 我替你Mock一轮抓漏洞',
            nextId: 'A2',
            replyBeats: [
              '义父！！有前Google L5帮我压阵稳太多了',
              '不过你老实交代 你自己最近到底在搞啥神秘副业'
            ],
            effects: { dannyBond: 2 }
          }
        ]
      },
      {
        id: 'A2',
        beats: [
          '老周昨晚还在群里猜你是不是偷偷去OpenAI签保密包了',
          '结果你在南加当赌神？？'
        ],
        choices: [
          {
            label: '什么赌神 就是把搜广推那套概率和风控搬到牌桌上而已',
            sendText: '哪门子赌神 就是做资产管理跟范围博弈 凌晨刚注册了个新号叫Justinian',
            nextId: 'A3',
            replyBeats: [
              'Justinian？查士丁尼大帝？这ID中二得有点帅啊',
              '比咱们以前起的什么prod_hotfix_v3强一万倍'
            ],
            effects: { dannyBond: 1 }
          },
          {
            label: '群里先帮我保密 还没打出大样本不想听人瞎议论',
            sendText: '五排群里先别声张 等我把线上资金滚过三万刀再请你们吃烧烤',
            nextId: 'A3',
            replyBeats: [
              '懂 闷声发大财！到时候富哥vivo 50请全群吃疯狂星期四'
            ],
            effects: { dannyBond: 1, coldness: 1 }
          }
        ]
      },
      {
        id: 'A3',
        beats: [
          '行 我这就去回HR邮件先把半年外包签了',
          '你凌晨打赏金赛稳住别上头 咱们换条赛道各自苟住！'
        ],
        choices: [
          {
            label: '稳稳苟住 等你入职好消息',
            sendText: '各自苟住 等你入职好消息',
            replyBeats: [
              '冲！'
            ],
            effects: { dannyBond: 1 },
            endChat: true
          }
        ]
      },
      // --- Branch B: Justinian Online Grinder Reveal ---
      {
        id: 'B1',
        beats: [
          '不是 线上全是东欧跟北欧那帮用Solver武装到牙齿的怪物',
          '你才摸牌俩月就敢打 $525 买入的周日赏金赛？？'
        ],
        choices: [
          {
            label: '线下发牌一小时才二十多手 线上四桌一晚顶线下半个月',
            sendText: '线下洗牌太慢 线上开四桌跑一晚样本顶线下半个月 迭代快得多',
            nextId: 'B2',
            replyBeats: [
              '好家伙 拿打牌当分布式压测跑是吧',
              'ID叫啥 我去OB一眼沾沾喜气'
            ],
            effects: { coldness: 1 }
          },
          {
            label: '卡里严控2%到5%买入 输得起才敢上桌',
            sendText: '严格按凯利回撤控仓位 单场不超总资金百分之五 输了也不伤筋骨',
            nextId: 'B2',
            replyBeats: [
              '服了 连打牌都写好熔断降级策略了',
              '你线上ID叫啥？'
            ],
            effects: { dannyBond: 1 }
          }
        ]
      },
      {
        id: 'B2',
        beats: [
          '快报ID 万一哪天你上电视直播我还能跟老婆吹牛认识本人'
        ],
        choices: [
          {
            label: 'Justinian 刚注册的 查士丁尼',
            sendText: 'Justinian 刚起的名 Justin后面多敲三个字母',
            nextId: 'B3',
            replyBeats: [
              '查士丁尼法典那个皇帝？够狂 我记下了',
              '等夏天你要真杀去拉斯维加斯 我请年假飞过去给你拎包'
            ],
            effects: { dannyBond: 2 }
          }
        ]
      },
      {
        id: 'B3',
        beats: [
          '开赛倒计时了吧 不吵你算人头赏金了',
          '我也去签那个七折卖身契了 回聊！'
        ],
        choices: [
          {
            label: '先骑驴找马稳住阵脚 回聊',
            sendText: '先签下来稳住现金流 回头聊',
            replyBeats: [
              '妥 祝今晚大杀四方！'
            ],
            effects: { dannyBond: 1 },
            endChat: true
          }
        ]
      },
      // --- Branch C: Cooling & Salvage ---
      {
        id: 'C1',
        beats: [
          '算了 跟你说不明白',
          '我去哄娃睡了'
        ],
        choices: [
          {
            label: '刚脑子抽了说错话 有娃和房贷肯定现金流第一 先接下骑驴找马',
            sendText: '刚算牌算傻了说胡话 有家庭肯定现金流第一 先接下保身份最稳',
            nextId: 'A2',
            replyBeats: [
              '唉 主要是落差太大心里堵得慌',
              '刚你说算牌……你真在洛杉矶打德州啊？'
            ],
            effects: { dannyBond: 1 }
          },
          {
            label: '嗯 早点休息',
            sendText: '嗯 你先忙吧',
            replyBeats: [
              '88'
            ],
            effects: { coldness: 2 },
            endChat: true
          }
        ]
      }
    ]
  },

  // ==================== 4. DAD SECRET DM (Act 2 · 2-1 Underground Father-Son Pact) ====================
  {
    id: 'side-dad-nvda',
    from: '老陈头',
    unlockOrder: 4,
    trigger: 'night_return',
    timeLabel: '6月4日 · 23:20',
    turns: [
      {
        id: 'root',
        beats: [
          '儿子 在不在',
          '我躲楼下车棚抽烟呢 千万别往家里群发',
          '上回那张期权亏损图你妈只瞅见一半 其实老爸还偷偷留了两千刀私房钱没上交'
        ],
        attachment: {
          type: 'photo',
          src: 'assets/photos/dad_nvidia_loss_crop.jpg',
          alt: '老爸手机上的 NVDA 周末期权 -54.8% 截图与路亚鱼饵购物车'
        },
        choices: [
          {
            label: '爸你胆子真肥 还敢藏私房钱买路亚饵？',
            sendText: '爸你胆子真肥 账户绿成这样还留着路亚饵购物车呢？',
            nextId: 'A1',
            replyBeats: [
              '嘘 小声点！！那两千刀我早割肉取出来了',
              '爸找你是想私下问你句实话'
            ],
            effects: { dannyBond: 1 }
          },
          {
            label: '放心 我嘴严得很 妈那边一个字没漏',
            sendText: '放心 咱爷俩攻守同盟 妈那边我早替你圆过去了',
            nextId: 'B1',
            replyBeats: [
              '好小子 没白疼你',
              '不过爸是过来人 有些事瞒得住你妈 瞒不住我'
            ],
            effects: { dannyBond: 2 }
          },
          {
            label: '别再碰末日期权了 下回再亏我可不替你圆谎',
            sendText: '期权时间价值掉太快 下回再乱买我可不管了',
            nextId: 'C1',
            replyBeats: [
              '早卸软件了……',
              '其实爸今晚找你 不是为股票这事'
            ],
            effects: { coldness: 1 }
          }
        ]
      },
      // --- Branch A: Honest Confession to Dad ---
      {
        id: 'A1',
        beats: [
          '你这半年回短信全在美国凌晨三四点',
          '前两天我去银行办业务 听留学回来的小伙子说Google去年底搜广推裁了一大半',
          'Justin 跟爸交个实底 你是不是早不在那家公司干了'
        ],
        choices: [
          {
            label: '……爸眼毒 去年秋天被裁了 现在在维加斯打职业扑克锦标赛',
            sendText: '瞒不过您 去年9月那波裁的 我现在在拉斯维加斯打职业智力扑克巡回赛',
            nextId: 'A2',
            replyBeats: [
              '……',
              '我就猜八九不离十',
              '那玩意儿跟电影里地下赌坊一样不安全吗？会不会有人出老千掀桌子？'
            ],
            effects: { dannyBond: 2 }
          },
          {
            label: '确实退了大厂 不过接了量化策略的自由活 没挨饿',
            sendText: '确实离开Google了 现在自己单干做博弈模型变现 手头有三万多美金存款',
            nextId: 'B2',
            replyBeats: [
              '呼……手头有余粮就行！',
              '我就怕你像新闻里写的那样自己憋在车里哭'
            ],
            effects: { dannyBond: 1 }
          }
        ]
      },
      {
        id: 'A2',
        beats: [
          '你别嫌爸土 爸年轻时候在厂里下象棋彩头局也见过红眼的人',
          '你在外头打这个 到底受不受正规裁判管？'
        ],
        choices: [
          {
            label: 'WSOP是全球公开赛 上千张桌子全有裁判监控 跟网球巡回赛一样',
            sendText: '放心爸 WSOP是世界大赛 全程摄像机和持牌裁判 就跟打职业网球一样靠奖金吃饭',
            nextId: 'A3',
            replyBeats: [
              '哦！！电视上播过那种戴墨镜推一摞砖头的是吧！',
              '你从小奥数省一等奖 算概率肯定比那帮老外快'
            ],
            effects: { dannyBond: 2 }
          }
        ]
      },
      {
        id: 'A3',
        beats: [
          '行 这事天知地知咱爷俩知 先绝不能让你妈知道',
          '我这还剩一万四人民币私房钱 要不要爸明天去换点美金给你应急？'
        ],
        choices: [
          {
            label: '千万别 我卡里赢了三万多美金了 留着你自己偷偷买鱼竿吧',
            sendText: '千万别动您私房钱 我靠线上已经攒了三万多刀了 您留着买新路亚竿吧',
            replyBeats: [
              '三万多美金？！好小子 有种！',
              '烟抽完了 我上楼给你妈削梨去了 记住别去没人管的黑局啊！'
            ],
            effects: { dannyBond: 2 },
            endChat: true
          },
          {
            label: '心意领了爸 等我打出名堂正大光明告诉妈',
            sendText: '钱我够用 等我真正拿了冠军奖杯 再堂堂正正跟妈坦白',
            replyBeats: [
              '成 爸在家给你把风 去闯吧儿子！'
            ],
            effects: { dannyBond: 1, coldness: 1 },
            endChat: true
          }
        ]
      },
      // --- Branch B: Tactful Cover + Hush Money ---
      {
        id: 'B1',
        beats: [
          '你这几个月回消息的时间全不对劲',
          '老实说 是不是在硅谷受气跳槽自己单干了？'
        ],
        choices: [
          {
            label: '换了个自由度高的个人竞技盘口 不用看老板脸色',
            sendText: '算是自己出来单干做策略盘口了 时间自由 赚得比坐班还稳点',
            nextId: 'B2',
            replyBeats: [
              '我就说嘛 我儿子哪是给人端茶倒水的脾气'
            ],
            effects: { dannyBond: 1 }
          }
        ]
      },
      {
        id: 'B2',
        beats: [
          '既然咱爷俩互相抓着小辫子 那就签个互不揭发条约',
          '下回你妈再审你工作 我替你打圆场；我那盒进口达亿瓦路亚饵寄朋友家 你别点破'
        ],
        choices: [
          {
            label: '一言为定 不过美股期权你真别再碰了',
            sendText: '一言为定 钓鱼我支持 美股期权你真别再碰了',
            replyBeats: [
              '早戒了 还是水库拉大翘嘴踏实！上楼了啊'
            ],
            effects: { dannyBond: 2 },
            endChat: true
          }
        ]
      },
      // --- Branch C: Salvage ---
      {
        id: 'C1',
        beats: [
          '爸就是看你这半年朋友圈一条不发 心里悬着',
          '你要嫌烦爸就上楼了'
        ],
        choices: [
          {
            label: '别走爸 刚赛场吵没看清 您想问啥直接说',
            sendText: '别上楼爸 刚在走廊人多没看清 您想问啥跟我说',
            nextId: 'A1',
            replyBeats: [
              '成 那爸直说了啊'
            ],
            effects: { dannyBond: 1 }
          },
          {
            label: '我挺好的 快回屋吧外头蚊子多',
            sendText: '我真挺好的 快上楼吧车棚蚊子多',
            replyBeats: [
              '嗯 自己在外头机灵点'
            ],
            effects: { coldness: 1 },
            endChat: true
          }
        ]
      }
    ]
  },

  // ==================== 5. SORA (Act 2 · 2-2 Deep 13-Turn Onee-san Push-Pull Tree) ====================
  {
    id: 'side-sora-darkroom',
    from: 'Sora',
    unlockOrder: 5,
    trigger: 'night_return',
    timeLabel: '6月17日 · 02:48',
    turns: [
      {
        id: 'root',
        beats: [
          '刚在浴室挂完今晚那卷400度胶片',
          '顺手对着走廊凸面镜按了最后一张',
          '顺便祝贺你 Justinian——现在半个维加斯都在搜你的名字'
        ],
        attachment: {
          type: 'photo',
          src: 'assets/photos/sora_contax_mirror.jpg',
          alt: '微光酒店镜面里侧分长卷发女人举着钛银色 Contax T2 的 35mm 胶片自拍'
        },
        choices: [
          {
            label: '你把那段15秒抓鸡视频卖给媒体了？',
            sendText: '护栏外那段15秒视频 是你流出去的？',
            nextId: 'A1',
            replyBeats: [
              '我要是靠卖花絮赚钱 手里就不会端着九十年代的老胶片机了',
              '是坐你斜后方那个穿连帽衫的牌手拍的',
              '我只拍了静态底片 没发给任何人'
            ],
            effects: { soraWarmth: 1, elenaTension: 1 }
          },
          {
            label: 'T2的闪光灯压得刚好 拍牌手也这么准？',
            sendText: '钛银T2闪光灯压得挺冷 拍牌桌也这么毒？',
            nextId: 'B1',
            replyBeats: [
              '喔 认得出Contax T2？',
              '我还以为写底层代码的工程师 只信数码传感器'
            ],
            effects: { soraWarmth: 2 }
          },
          {
            label: '这么晚给我发自拍 不怕男朋友误会？',
            sendText: '凌晨三点发这么好看的自拍 不怕男朋友吃醋吗',
            nextId: 'C1',
            replyBeats: [
              '……',
              '只是试最后一格过期的Portra底片而已',
              '早点休息吧'
            ],
            effects: { coldness: 1 }
          }
        ]
      },
      // --- Branch A: Unmasking & Sharp Observation ---
      {
        id: 'A1',
        beats: [
          '不过我在取景框里盯了你整整二十分钟',
          '发现一件很有意思的事'
        ],
        choices: [
          {
            label: '发现我有马脚？',
            sendText: '发现我下注有马脚？',
            nextId: 'A2',
            replyBeats: [
              '恰恰相反',
              '大多数男人在赢完五万刀底池后 第一反应都是抬头找镜头',
              '你把那颗5000筹码推出去的时候 连眼皮都没抬一下'
            ],
            effects: { soraWarmth: 1 }
          },
          {
            label: '说来听听 咨询费算我的',
            sendText: '说来听听 情报费下回请你喝咖啡',
            nextId: 'A2',
            replyBeats: [
              '会展中心九块钱一杯的焦味美式就算了',
              '我是好奇——你赢下最大那手牌时 为什么连看都不看观众席一眼？'
            ],
            effects: { soraWarmth: 2 }
          }
        ]
      },
      {
        id: 'A2',
        beats: [
          '那种安静 不像练出来的扑克脸',
          '更像以前在别的地方 摔过一次很重的跟头'
        ],
        choices: [
          {
            label: '九个月前工牌刚让人锁了 算不算跟头',
            sendText: '九个月前在硅谷早上九点工牌刷红灯 算不算',
            nextId: 'A3',
            replyBeats: [
              '怪不得',
              '被大机器踢出来过的人 看筹码的眼神都格外冷'
            ],
            effects: { soraWarmth: 2, elenaSpark: true }
          },
          {
            label: '只是算清了他转牌过牌后没有坚果而已',
            sendText: '没那么玄 只是他转牌随后过牌 河牌代表不了同花而已',
            nextId: 'A3',
            replyBeats: [
              '嘴真硬',
              '连半点戏剧感都不留给摄影师'
            ],
            effects: { soraWarmth: 1, coldness: 1 }
          }
        ]
      },
      {
        id: 'A3',
        beats: [
          'Ryan今晚在媒体间找了一圈你的联系方式',
          '周末Strip演播厅那桌 $50/$100 他想拉你坐1号主位',
          '你会去吗'
        ],
        choices: [
          {
            label: '正缺一张够深的现金桌 你当天也在演播厅？',
            sendText: '两场锦标赛刚跑偏 正想去深码现金桌回口血 你周日也在？',
            nextId: 'A4',
            replyBeats: [
              '我在导播玻璃墙后面拍定妆照',
              '你要是真敢坐1号位 记得别穿那件洗白了的灰卫衣'
            ],
            effects: { soraWarmth: 2, elenaSpark: true }
          },
          {
            label: '看桌上都有谁 有肥鱼就去',
            sendText: '看名单里有没有老板送温暖 纯跟一桌GTO机器干瞪眼没意思',
            nextId: 'A4',
            replyBeats: [
              '放心 演播厅老板的钱比沙漠太阳还烫手',
              '就是小心别被灯光晃花了眼'
            ],
            effects: { elenaTension: 1, elenaSpark: true }
          }
        ]
      },
      {
        id: 'A4',
        beats: [
          '显影液时间到了 我得关红灯冲水了',
          '周日聚光灯底下见 Justinian'
        ],
        choices: [
          {
            label: '洗坏了别怪我没笑 周日见',
            sendText: '底片洗出来记得发我那张 周日见',
            replyBeats: [
              '看我心情 晚安'
            ],
            effects: { soraWarmth: 2 },
            endChat: true
          },
          {
            label: '晚安 Sora',
            sendText: '晚安 Sora',
            replyBeats: [
              '好梦'
            ],
            effects: { soraWarmth: 1 },
            endChat: true
          }
        ]
      },
      // --- Branch B: Film, Insomnia & Intimate Tension ---
      {
        id: 'B1',
        beats: [
          '蔡司38毫米镜头有个坏毛病',
          '离太近会失焦 隔着一道护栏反而把人的骨相拍得最清楚'
        ],
        choices: [
          {
            label: '这话听着不像在聊镜头',
            sendText: '这话听着 不太像在聊相机',
            nextId: 'B2',
            replyBeats: [
              '跟聪明人打字就是省力气',
              '还不睡？你也是被内华达封死的窗户闷得睡不着？'
            ],
            effects: { soraWarmth: 2, elenaSpark: true }
          },
          {
            label: '那我那张拍糊了没',
            sendText: '所以刚才护栏边抓拍我那张 糊了没',
            nextId: 'B2',
            replyBeats: [
              '锐得连你推筹码时食指关节发白都看得见',
              '怎么 凌晨三点还不睡 在刷论坛看别人怎么吹你？'
            ],
            effects: { soraWarmth: 1 }
          }
        ]
      },
      {
        id: 'B2',
        beats: [
          '拉斯维加斯所有酒店的窗户都是焊死的',
          '连一丝真风都透不进来 待久了总觉得像关在精致的鱼缸里'
        ],
        choices: [
          {
            label: '同感 走廊尽头只有制冰机每隔十分钟哗啦响一声',
            sendText: '巧了 19楼走廊尽头那台制冰机每隔十分钟落一次冰 吵得人清醒得很',
            nextId: 'B3',
            replyBeats: [
              '你也住19楼？？',
              '怪不得前天半夜闻见有人拎着便利店黑咖啡路过'
            ],
            effects: { soraWarmth: 2, elenaSpark: true }
          },
          {
            label: '打完这周直播局 回洛杉矶就能开窗吹海风了',
            sendText: '熬完这周大道直播桌 回南加就能开窗听雨声了',
            nextId: 'B3',
            replyBeats: [
              '洛杉矶半山夜里的雾确实比沙漠舒服得多',
              '不过先活过周日Ryan那张大桌子再说吧'
            ],
            effects: { soraWarmth: 1, elenaTension: 1 }
          }
        ]
      },
      {
        id: 'B3',
        beats: [
          '周日Strip演播室冷气开到十六度',
          '别像今天这样只套一件单衣就往风口里坐'
        ],
        choices: [
          {
            label: '记下了 到时候坐1号位给你留个好角度',
            sendText: '记下了 周日坐1号位 省得你扛着机器跑',
            replyBeats: [
              '狂妄',
              '那我把最贵的一卷CineStill留给周日晚上 睡了'
            ],
            effects: { soraWarmth: 2, elenaSpark: true },
            endChat: true
          },
          {
            label: '多谢提醒 早点歇着',
            sendText: '谢了 你也别熬太晚',
            replyBeats: [
              '嗯 晚安 Justin'
            ],
            effects: { soraWarmth: 1 },
            endChat: true
          }
        ]
      },
      // --- Branch C: Misread Subtext -> Cooling -> 1 Salvage Gate ---
      {
        id: 'C1',
        beats: [
          '药水泡好了 我先去忙了'
        ],
        choices: [
          {
            label: '刚赢完大池嘴瓢开错玩笑了 抱歉——刚才T2光影压得确实很绝',
            sendText: '刚下桌脑子还木着 开错玩笑了抱歉 那张T2暗房光影压得确实很绝',
            nextId: 'B2',
            replyBeats: [
              '……算你反应快',
              '下回少用硅谷联谊会那套开场白',
              '我只是被酒店焊死的窗户闷得睡不着而已'
            ],
            effects: { soraWarmth: 1 }
          },
          {
            label: '行 你忙你的吧',
            sendText: '行 那不打扰你洗照片了',
            replyBeats: [
              '嗯'
            ],
            effects: { coldness: 2 },
            endChat: true
          }
        ]
      }
    ]
  },

  // ==================== 6. MOM ACT 2 (2-3 · Clickbait Douyin Clip Family Trial!) ====================
  {
    id: 'side-mom-act2-douyin',
    from: '老妈',
    unlockOrder: 6,
    trigger: 'night_return',
    timeLabel: '6月29日 · 03:55',
    turns: [
      {
        id: 'root',
        beats: [
          'Justin！！！给我秒回！！',
          '你二姨刚往「相亲相爱一家人(32)」大群里甩了条抖音视频',
          '大红字标题写着《昔日硅谷大厂高材生流落赌城？！》 配乐跟法制进行时一模一样！',
          '里头那个戴黑框眼镜往桌心推一摞花花绿绿圆片的人 是不是你？！'
        ],
        attachment: {
          type: 'photo',
          src: 'assets/photos/douyin_vegas_rumor_crop.jpg',
          alt: '营销号红字标题《昔日硅谷大厂高材生流落赌城？！》的直播间模糊截图'
        },
        choices: [
          {
            label: '妈别慌 这是全美电视转播的智力扑克巡回赛 我今晚合法赢了十万美金',
            sendText: '妈先深呼吸 这是正规电视台转播的智力扑克职业赛 我今晚刚赢了十万美金 税单都有',
            nextId: 'A1',
            replyBeats: [
              '啥？？十万美金？？',
              '多少人民币？？你别吓妈妈 警察不抓吗？！'
            ],
            effects: { dannyBond: 1 }
          },
          {
            label: '营销号AI换脸骗流量的！公司正好在维加斯办云峰会团建',
            sendText: '二姨什么垃圾营销号都信！我们部门来维加斯开技术峰会 晚上正规娱乐桌团建被偷拍瞎编的',
            nextId: 'B1',
            replyBeats: [
              '真的假的？！我就说你怎么可能流落街头！',
              '你二姨在群里连发三个痛心疾首的表情包 气得我手抖！'
            ],
            effects: { coldness: 1 }
          },
          {
            label: '我成年人了干什么心里有数 让二姨少管闲事',
            sendText: '我三十岁的人了干啥心里有数 让二姨管好她自己家王凯吧',
            nextId: 'C1',
            replyBeats: [
              '你这叫什么话？！所以视频里真是你在赌钱？？',
              '我今晚心脏病都要给你气犯了！'
            ],
            effects: { coldness: 2 }
          }
        ]
      },
      // --- Branch A: Tax Slip -> Mom Flips into Fierce Family Vault Guard! ---
      {
        id: 'A1',
        beats: [
          '你爸刚在旁边拿手机查了 说叫什么德州智力锦标赛 央视体育以前还播过？',
          '不对 你刚才说你还在Google上班 怎么跑去打职业比赛了？！'
        ],
        choices: [
          {
            label: '去年底部门裁撤拿了赔偿金 我靠数学模型转打职业赛了 现在存款十几万刀',
            sendText: '去年底部门裁撤拿了赔偿 怕您担心没敢说 这半年靠数学打比赛 卡里已经有十几万美金了',
            nextId: 'A2',
            replyBeats: [
              '……你这死孩子 裁员这么大事自己一个人憋大半年？！',
              '难怪你爸上月神神秘秘替你遮遮掩掩 合着爷俩合伙瞒我一个人！'
            ],
            effects: { dannyBond: 2 }
          },
          {
            label: '停薪休假半年出来打巡回赛 奖金比坐班工资还高',
            sendText: '请了半年学术假出来打公开赛 正规交联邦税的 比写代码挣得多',
            nextId: 'A2',
            replyBeats: [
              '真交税不犯法啊……妈刚才腿都软了',
              '慢着 十万美金那不是七十多万人民币吗？！'
            ],
            effects: { dannyBond: 1 }
          }
        ]
      },
      {
        id: 'A2',
        beats: [
          '嘘！！打住！！',
          '这件事绝对不准往家族群里发一个字！！',
          '你知道王凯下个月结婚差四十万首付 你二姨正愁找不到冤大头借钱呢！'
        ],
        choices: [
          {
            label: '哈哈哈哈妈你变脸比翻牌还快 群里怎么回她？',
            sendText: '哈哈哈哈妈您反应太快了 那大群里怎么回二姨？',
            nextId: 'A3',
            replyBeats: [
              '看妈操作 我直接在群里哭穷 说美国物价飞涨你连车险都快交不起了',
              '把她借钱的念头死死焊在摇篮里！'
            ],
            effects: { dannyBond: 2 }
          },
          {
            label: '放心 我一分钱都不会外借 不过这行有波动 我自己留着当本金',
            sendText: '放心 亲戚借钱一律说锁定期了 这钱是我后面比赛的周转本金',
            nextId: 'A3',
            replyBeats: [
              '对对对 千万捂紧兜！',
              '不过Justin 妈不管你赢多少 绝对不准去借高利贷 也不准去没摄像头的地方 听见没！'
            ],
            effects: { dannyBond: 1 }
          }
        ]
      },
      {
        id: 'A3',
        beats: [
          '刚在大群回完你二姨 她秒撤回视频装死了哈哈哈哈',
          '行了 快天亮了你赶紧回酒店睡觉 千万记住妈刚叮嘱的那句！'
        ],
        choices: [
          {
            label: '记住了妈 你们也安心吃早饭去吧',
            sendText: '记住了妈 你们安心吃早饭去吧 我睡了',
            replyBeats: [
              '去睡吧儿子 妈心里石头落地了'
            ],
            effects: { dannyBond: 1 },
            endChat: true
          }
        ]
      },
      // --- Branch B: AI Deepfake Dunking on Second Aunt ---
      {
        id: 'B1',
        beats: [
          '她在群里阴阳怪气说「哎呀大姐 听说美国黄赌毒泛滥 可别让孩子误入歧途」',
          '快教教妈 怎么用你们科技圈的词把她怼回去！'
        ],
        choices: [
          {
            label: '就说这是硅谷量化博弈沙盘赛 顺便发个老年人防AI换脸科普给她',
            sendText: '你就回她：这是美国商业台播的量化博弈对抗赛 再顺手转篇《中老年人如何识别营销号造谣》艾特她',
            nextId: 'B2',
            replyBeats: [
              '绝了！！我现在就搜那篇文章甩群里去！',
              '让你三舅他们全看看她那副没见识的劲儿！'
            ],
            effects: { dannyBond: 2 }
          },
          {
            label: '别理她 越描越黑 直接发张酒店会议厅照片镇场',
            sendText: '跟她吵掉价 你直接说是我公司包场办比赛 奖金全归个人',
            nextId: 'B2',
            replyBeats: [
              '也对 不过千万别提有奖金 不然她明天就上门借钱给王凯凑彩礼'
            ],
            effects: { coldness: 1 }
          }
        ]
      },
      {
        id: 'B2',
        beats: [
          '刚甩进群里 三舅带头点了三个赞 你二姨半天没憋出一个屁来！',
          '不过儿子 视频里你黑眼圈重得吓人 真别拿命熬夜啊'
        ],
        choices: [
          {
            label: '演播厅顶灯打出来的阴影 这就回房补觉了',
            sendText: '那是直播间顶灯打下来的眼窝阴影 刚下播这就回房睡十个小时',
            replyBeats: [
              '快睡去吧 锁好房门！'
            ],
            effects: { dannyBond: 1 },
            endChat: true
          }
        ]
      },
      // --- Branch C: Salvage ---
      {
        id: 'C1',
        beats: [
          '你现在翅膀硬了 连妈问一句都要顶嘴是吧',
          '行 我让你爸给你打电话！'
        ],
        choices: [
          {
            label: '妈别急 刚下直播脑子嗡嗡响——这是合法电视智力赛 不是地下赌博',
            sendText: '妈我错了 刚在演播厅熬了六个小时脑子发木 这是正规电视台转播的智力赛 有裁判有税单的',
            nextId: 'A2',
            replyBeats: [
              '……吓死我了 早好好解释不就完了！',
              '慢着 有税单有奖金 那你二姨看见了岂不是要来借钱？！'
            ],
            effects: { dannyBond: 1 }
          },
          {
            label: '明天睡醒再跟你们解释 先挂了',
            sendText: '太困了 明天睡醒再跟你们细说',
            replyBeats: [
              '你这孩子真是让人操碎了心'
            ],
            effects: { coldness: 2 },
            endChat: true
          }
        ]
      }
    ]
  },

  // ==================== 7. OLD RAY (Act 3 · 3-1 Morgan Dollar & Dead-Card Warning) ====================
  {
    id: 'side-oldray-morgan',
    from: '老 Ray',
    unlockOrder: 7,
    trigger: 'room_quiet',
    timeLabel: '7月18日 · 21:40',
    turns: [
      {
        id: 'root',
        beats: [
          'Justin 今晚Strip演播厅补位没见你名字',
          '听Ryan随口提了一嘴 说Victor拉你去比佛利半山喝香槟了？'
        ],
        attachment: {
          type: 'photo',
          src: 'assets/photos/wsop_seat_card_table42.jpg',
          alt: '茶几上压着 1921 摩根旧银元与折角的 42 号桌旧座位卡'
        },
        choices: [
          {
            label: '上去见见世面 只带五千刀探探底 看不对劲立马拉闸',
            sendText: '上去坐一晚探探路 只带一小包筹码 苗头不对立刻下山',
            nextId: 'A1',
            replyBeats: [
              '个个上山前都觉得自己随时能踩刹车',
              '九四年我在好莱坞山顶也这么想过'
            ],
            effects: { coldness: 1 }
          },
          {
            label: 'Ray叔跟Victor同桌打过 觉得他路数有问题？',
            sendText: 'Ray叔上周在演播厅跟他同桌 看出什么名堂了？',
            nextId: 'B1',
            replyBeats: [
              '你在直播桌连抓他两把河牌 他笑得比赢钱还痛快',
              '生意人白送筹码 从来不是因为人傻 是因为山顶有张更大的网'
            ],
            effects: { dannyBond: 1 }
          },
          {
            label: '我算清过他们的入池率 纯娱乐局而已 您多虑了',
            sendText: '我调过他在直播桌的VPIP数据 漏洞百出 Ray叔不用替我担心',
            nextId: 'C1',
            replyBeats: [
              '……年轻赢顺了 最听不进老人啰嗦',
              '行 我少说两句'
            ],
            effects: { coldness: 2 }
          }
        ]
      },
      {
        id: 'A1',
        beats: [
          '不怕发假牌 也不怕洗牌机做手脚',
          '最毒的私局 全用百分百真随机的好牌招待你'
        ],
        choices: [
          {
            label: '真随机怎么杀？打伙牌双人挤压？',
            sendText: '牌是真随机的话 无非就是一前一后打伙牌做轻挤压？',
            nextId: 'A2',
            replyBeats: [
              '双人挤压只是放给你看穿的第一层糖衣',
              '等你以为自己抓住了他们摸筹码的停顿 真正要命的是第三双眼睛'
            ],
            effects: { coldness: 1 }
          }
        ]
      },
      {
        id: 'A2',
        beats: [
          '三个人只要暗地互通各自盖掉的花色死张',
          '你脑子里背得滚瓜烂熟的组合数 当场就会变成催命符',
          '赢点小钱赶紧走 千万别应下第二场地下局'
        ],
        choices: [
          {
            label: '记在心里了 Ray叔 下周回维加斯请您喝早茶',
            sendText: '死张污染……我记住了 今晚绝不恋战',
            replyBeats: [
              '平安下山比赢一万刀强 去吧'
            ],
            effects: { dannyBond: 1 },
            endChat: true
          },
          {
            label: '真有配合我桌上自然能算出来 谢Ray叔提醒',
            sendText: '真敢在我面前打配合 频率肯定会变形 我盯着呢',
            replyBeats: [
              '但愿你真刹得住车'
            ],
            effects: { coldness: 1 },
            endChat: true
          }
        ]
      },
      {
        id: 'B1',
        beats: [
          '记住老头子一句话：赌场抽水明码标价 私局免抽水是因为你本人就是水钱',
          '不管今晚赢多少 钱落袋了就拉黑门禁密码'
        ],
        choices: [
          {
            label: '明白 绝不把大头身家搬上山',
            sendText: '明白 大头资金全锁在银行里 绝不往私局搬',
            replyBeats: [
              '最好如此 夜路雾大 慢点开'
            ],
            effects: { dannyBond: 1 },
            endChat: true
          }
        ]
      },
      {
        id: 'C1',
        beats: [
          '摩根银元我揣了三十年 见过太多自命不凡的天才在半山腰折断腿'
        ],
        choices: [
          {
            label: '是我刚才口气太狂了 您说的私局猫腻能点拨我两句吗',
            sendText: '抱歉Ray叔 刚赢完直播桌有点飘 您说的山顶局猫腻在哪？',
            nextId: 'A1',
            replyBeats: [
              '能听进去还不算晚 听好了'
            ],
            effects: { dannyBond: 1 }
          },
          {
            label: '到山门口了 先开勿扰了',
            sendText: '到铁门口没信号了 回头聊',
            replyBeats: [
              '好自为之'
            ],
            effects: { coldness: 2 },
            endChat: true
          }
        ]
      }
    ]
  },

  // ==================== 8. DANNY (Act 3 · 3-2 Urgent Pre-Vault Warning) ====================
  {
    id: 'side-danny-patent',
    from: 'Danny',
    unlockOrder: 8,
    trigger: 'room_quiet',
    timeLabel: '7月25日 · 22:45',
    turns: [
      {
        id: 'root',
        beats: [
          'Justin 接电话！！怎么又挂勿扰了',
          '我刚托圣盖博做牌具维修的老吴扒了Oak Haven那套黄铜发牌臂型号',
          '牌本身确实不换牌 但阿Ken刚从比佛利代客泊车小弟嘴里问出个吓死人的事！'
        ],
        attachment: {
          type: 'photo',
          src: 'assets/photos/beverly_arm_patent.jpg',
          alt: '双牌靴黄铜机械发牌臂结构图与手写红圈批注'
        },
        choices: [
          {
            label: '上次在车库吵架是我混蛋 先说问出了什么？',
            sendText: '周二在车库冲你发火是我混蛋 你先说泊车小弟讲了什么？',
            nextId: 'A1',
            replyBeats: [
              '谁他妈跟你计较吵架 先调头下山！！',
              '那栋宅子根本不是Victor租的 背后正主是个叫Elena的女人！'
            ],
            effects: { dannyBond: 2 }
          },
          {
            label: '机械臂既然不换牌 那就是纯技术博弈 我已经到半山腰了',
            sendText: '只要牌盒是真随机 我怕他们干嘛 车已经开过半山弯道了',
            nextId: 'B1',
            replyBeats: [
              '你脑子进水了是不是？！八万五千刀是你全部心血啊！',
              '泊车小弟说那帮人专门挑刚下直播桌膨胀的牌手宰肥羊！'
            ],
            effects: { coldness: 2 }
          }
        ]
      },
      {
        id: 'A1',
        beats: [
          '每回都是先在二楼暖光客厅喂你赢个一万多刀',
          '等第二周把你请进地下一层玻璃房锁进托管箱 进去的外人没一个带着筹码走出来过！'
        ],
        choices: [
          {
            label: '……托管电汇十分钟前已经签完了',
            sendText: '……晚了 八万五托管电汇十分钟前刚按了确认',
            nextId: 'A2',
            replyBeats: [
              '操！！！',
              '现在立刻跟管家说家里急事要退电汇 能撕破脸退一半是一半！'
            ],
            effects: { dannyBond: 1 }
          }
        ]
      },
      {
        id: 'A2',
        beats: [
          '我在山脚日落大道口等着',
          '两点之前我看不见你定位往山下动 我直接报警往山顶冲！'
        ],
        choices: [
          {
            label: '别冲动 下去打几手紧牌找机会撤 下山联系你',
            sendText: '别乱来 私人领地报警没用 我只打最顶端的死牌 散局下山找你',
            replyBeats: [
              '答应我 觉得半点不对劲就把面子扔地上保命！！'
            ],
            effects: { dannyBond: 2 },
            endChat: true
          }
        ]
      },
      {
        id: 'B1',
        beats: [
          '上周赢那14000根本就是人家故意露个4秒停顿喂给你的鱼饵！',
          '算我求你了Justin 咱回维加斯慢慢打公开赛不行吗？！'
        ],
        choices: [
          {
            label: '电汇已经锁进托管账户了 打完这晚我就收手',
            sendText: '八万五已经锁进托管箱退不出来了 打完今晚这局我彻底收手回正赛',
            replyBeats: [
              '……你真是撞死南墙都不回头',
              '老子今晚不睡 车钥匙攥手里等你电话'
            ],
            effects: { dannyBond: 1, coldness: 1 },
            endChat: true
          }
        ]
      }
    ]
  },

  // ==================== 9. MOM ACT 4 (4-1 · Snobby Cousin Beverly Hills Steakhouse Bomb!) ====================
  {
    id: 'side-mom-act4-cousin',
    from: '老妈',
    unlockOrder: 9,
    trigger: 'night_return',
    timeLabel: '10月25日 · 21:10',
    turns: [
      {
        id: 'root',
        beats: [
          'Justin 在忙啥呢 两天没吱声',
          '快看截图——表哥王凯下礼拜带新媳妇去洛杉矶度蜜月！',
          '你二姨刚在大群艾特我 让「在硅谷当高管的Justin表弟」开豪车去机场接机 再请他们去比佛利山庄吃什么战斧牛排！！'
        ],
        attachment: {
          type: 'photo',
          src: 'assets/photos/cousin_steak_group_crop.jpg',
          alt: '亲戚家庭群里表哥炫耀去比佛利山庄让表弟请吃牛排的聊天截图'
        },
        choices: [
          {
            label: '比佛利这仨字我现在听见就反胃 跟她说我封闭比赛去外地了',
            sendText: '一分钱牛排都别想 跟她说我闭关打百万线上擂台 人不在洛杉矶',
            nextId: 'A1',
            replyBeats: [
              '我就知道你不乐意伺候这尊大佛！',
              '你都不知道王凯在群里谱摆得多大 连酒店行李都要借放你公寓'
            ],
            effects: { dannyBond: 1 }
          },
          {
            label: '让她先看清楚比佛利一顿牛排小费多少钱 专挑免费的薅是吧',
            sendText: '度蜜月机票订红眼廉航 下飞机倒想起让我请比佛利战斧牛排了？算盘珠子崩太平洋来了',
            nextId: 'B1',
            replyBeats: [
              '哈哈哈哈一针见血！',
              '当年你考上大学她连两百块红包都装忘了 现在倒攀起高枝来了'
            ],
            effects: { dannyBond: 2 }
          },
          {
            label: '别拿亲戚这些破事烦我 我在冲关键场次',
            sendText: '妈别拿二姨家这些破事烦我 我今晚有生死局要打',
            nextId: 'C1',
            replyBeats: [
              '……怎么听着声音这么哑？',
              'Justin 你前阵子是不是出什么事了？'
            ],
            effects: { coldness: 1 }
          }
        ]
      },
      {
        id: 'A1',
        beats: [
          '妈已经替你编好词了：就说你被派去台北和欧洲巡回出差半年 屋子早就退租了！',
          '不过儿子 你实话跟妈说 最近手头是不是紧了？怎么八九月份整整两个月没见你冒泡'
        ],
        choices: [
          {
            label: '八月份确实栽了个大跟头 不过靠五百刀已经重新滚回五十万了',
            sendText: '八月确实在阴沟里翻了次船 不过这两月从五百刀一分分打回五十万美金了 今晚打完就飞台北',
            nextId: 'A2',
            replyBeats: [
              '老天爷……从五百块又打回五十万？！',
              '你这心脏到底什么材料长的 妈听着手心都冒冷汗！'
            ],
            effects: { dannyBond: 2 }
          },
          {
            label: '前两个月关在屋里闭关练内功 没紧 机票都订好去台北了',
            sendText: '前两个月关在屋里闭关磨技术 钱够花得很 下月真要去台北打公开主赛',
            nextId: 'A2',
            replyBeats: [
              '真去台北啊？！那歪打正着 连谎都不用圆了！',
              '台北牛肉面好吃 到了那边多拍两张照给妈看看'
            ],
            effects: { dannyBond: 1 }
          }
        ]
      },
      {
        id: 'A2',
        beats: [
          '对了 你爸昨晚神神秘秘问我怎么给平板装那个什么Twitch软件',
          '说想看你跟老外单挑 被我骂去睡了——你们今晚真在全世界面前比赛啊？'
        ],
        choices: [
          {
            label: '对 连打三位世界顶级单挑宗师 赢了直接去拿亚洲和欧洲主赛冠军',
            sendText: '对 今晚守擂连打三个世界级大神 打赢这仗我就正式去冲四大满贯了',
            replyBeats: [
              '妈不懂什么大满贯 只求你平平安安别熬坏胃',
              '王凯那边妈一力挡回去 你专心上阵！'
            ],
            effects: { dannyBond: 2 },
            endChat: true
          }
        ]
      },
      {
        id: 'B1',
        beats: [
          '我刚在群里回了句：「Justin去欧洲总部封闭开发了 洛杉矶地铁挺方便的祝王凯玩得开心」',
          '你二姨气得发了个微笑表情哈哈哈哈'
        ],
        choices: [
          {
            label: '漂亮 还是老妈段位高 我今晚打完擂台还真要飞台北跟巴塞罗那',
            sendText: '干得漂亮 妈您这手反加注满分 我打完今晚单挑擂台还真要飞台北和巴塞罗那',
            replyBeats: [
              '学会你们扑克词了还“反加注”呢！',
              '去吧去吧 出门在外护照贴身放好！'
            ],
            effects: { dannyBond: 2 },
            endChat: true
          }
        ]
      },
      {
        id: 'C1',
        beats: [
          '妈做梦梦见你淋着大雨站在马路边 醒来心里突突跳了两礼拜',
          '要是在外头受委屈了 别硬撑着跟妈装强'
        ],
        choices: [
          {
            label: '最难熬的那晚Danny拉了我一把 已经爬出来了 妈别担心',
            sendText: '八月确实摔了一跤 幸好Danny拉了我一把 现在全靠真本事打回来了 刚说话急了妈别往心里去',
            nextId: 'A2',
            replyBeats: [
              '哎哟我的傻儿子 人没事比金山银山都重要！',
              '以后代妈好好谢谢人家Danny！'
            ],
            effects: { dannyBond: 2 }
          },
          {
            label: '真没事 开赛读秒了 回头聊',
            sendText: '真没事 裁判读秒了先上桌',
            replyBeats: [
              '好 注意身体'
            ],
            effects: { coldness: 2 },
            endChat: true
          }
        ]
      }
    ]
  },

  // ==================== 10. JUNGLEMAN (Act 4 · 4-1 English-Mindset Direct Syntax!) ====================
  {
    id: 'side-jungleman-redline',
    from: 'Jungleman',
    unlockOrder: 9,
    trigger: 'night_return',
    timeLabel: '10月26日 · 04:30',
    turns: [
      {
        id: 'root',
        beats: [
          '老兄',
          '第1492手',
          '四bet底池河牌全下 你拿一对7接我？？',
          '你血管里流的是液氮还是你真有读心术'
        ],
        attachment: {
          type: 'photo',
          src: 'assets/photos/twoplustwo_redline_graph.jpg',
          alt: 'TwoPlusTwo 论坛疯传的 Justinian 142,800 手斜刺苍穹红线实盘走势图'
        },
        choices: [
          {
            label: '你转牌下注尺寸小了半拍 真正的顺子在那个牌面会直接推满池',
            sendText: '你转牌打半池的时候故事就破功了 拿着真顺子你绝对会超池蓄力',
            nextId: 'A1',
            replyBeats: [
              '该死',
              'Phil刚在语音里跟我说了完全一样的话',
              '我讨厌你们这群前硅谷怪胎'
            ],
            effects: { coldness: 1 }
          },
          {
            label: '手里刚好挡住两张黑桃连张 处于防守范围最顶端 闭眼接的',
            sendText: '手里那张黑桃7刚好挡住你唯一的同花顺组合 数学让我不能盖',
            nextId: 'B1',
            replyBeats: [
              '“数学让我不能盖”',
              '你知道全地球多少人在河牌面对我全下的时候把数学扔进垃圾桶吗',
              '只有你跟Linus真的按下去'
            ],
            effects: { dannyBond: 1, coldness: 1 }
          },
          {
            label: '三赔一的赔率白送上门 不接白不接',
            sendText: '主要你的三赔一外围赔率太香了 谢谢款待',
            nextId: 'C1',
            replyBeats: [
              '好吧 你赢了底池你说了算',
              '汇款托管明早九点自动放行'
            ],
            effects: { coldness: 2 }
          }
        ]
      },
      {
        id: 'A1',
        beats: [
          '不过我刚去翻了你从五百美金打上来的那十四万手红线图',
          '老实交代 为什么不直接借钱回高额桌 要去两毛五分钱的泥潭里磨三个月？'
        ],
        choices: [
          {
            label: '借来的子弹手会抖 我得亲手把烂掉的地基一块砖一块砖重砌一遍',
            sendText: '靠借钱坐高额桌心里有鬼 我需要亲手从25刀买入把每一层重新碾过去',
            nextId: 'A2',
            replyBeats: [
              '疯子',
              '彻头彻尾的苦行僧疯子 我开始有点欣赏你了'
            ],
            effects: { dannyBond: 1 }
          }
        ]
      },
      {
        id: 'A2',
        beats: [
          '听说你下个月要去打线下巡回赛？',
          '给个忠告：别把现场那帮戴围巾的老狐狸当成线上脚本 他们会在读秒最后两秒冲你笑'
        ],
        choices: [
          {
            label: '正好 先去台北和巴塞罗那拿两座奖杯练练手 济州岛Triton见',
            sendText: '记下了 先去台北和巴塞罗那热个身 明年六月济州岛Triton十万刀主赛见',
            replyBeats: [
              '口气不小 到时候我在电视桌等你把我的钱吐出来！'
            ],
            effects: { dannyBond: 1, coldness: 1 },
            endChat: true
          }
        ]
      },
      {
        id: 'B1',
        beats: [
          'Galfond刚才在推特发了段长文夸你是今年线上最干净的猎手',
          '下回你要去巴塞罗那或者维加斯 欠我一杯龙舌兰'
        ],
        choices: [
          {
            label: '一言为定 夏天WSOP主赛决赛桌边上请你喝整瓶',
            sendText: '一言为定 明年夏天WSOP主赛见 我请整瓶',
            replyBeats: [
              '成交 去享受你的百万头条吧 Justinian'
            ],
            effects: { dannyBond: 1 },
            endChat: true
          }
        ]
      },
      {
        id: 'C1',
        beats: [
          '没什么别的事我下线冥想去了'
        ],
        choices: [
          {
            label: '开个玩笑 刚才第三轮你那两记反超池差点把我逼进绝路 打得真过瘾',
            sendText: '刚开玩笑的 第三轮中段你连轰两记反超池差点把我打穿 是我今年打过最爽的一仗',
            nextId: 'B1',
            replyBeats: [
              '哼 这还像句人话',
              '你确实配得上那个皇帝名字'
            ],
            effects: { dannyBond: 1 }
          },
          {
            label: '慢走 期待下次交手',
            sendText: '慢走 下次高额桌再约',
            replyBeats: [
              'GG'
            ],
            effects: { coldness: 1 },
            endChat: true
          }
        ]
      }
    ]
  },

  // ==================== 11. SORA (Act 4 · 4-3 Barcelona Daylight Reunion +34) ====================
  {
    id: 'side-elena-barcelona',
    from: 'Sora',
    unlockOrder: 11,
    trigger: 'room_quiet',
    timeLabel: '3月8日 · 23:45',
    turns: [
      {
        id: 'root',
        beats: [
          '西班牙新卡',
          '奥林匹克港晚上的海风 比内华达焊死的走廊干净多了',
          '今天在主赛舞台隔着三张桌子看见你拿走台北冠军后的打法——恭喜 Justinian'
        ],
        attachment: {
          type: 'photo',
          src: 'assets/photos/sora_barcelona_wind.jpg',
          alt: '巴塞罗那奥林匹克港日光游艇栏杆边穿沙色风衣的 Sora 侧影'
        },
        choices: [
          {
            label: '摘掉半山那层壳 终于敢自己掏钱坐进阳光底下了？',
            sendText: '终于舍得自己掏五千三百欧坐进有裁判有摄像机的赛场了？',
            nextId: 'A1',
            replyBeats: [
              '每一分买入都是我自己赢来的干净筹码',
              'Oak Haven那本烂账 八月二十六号早上我就一把火烧干净了'
            ],
            effects: { elenaTension: 2, soraWarmth: 1 }
          },
          {
            label: '脖子前头还挂着那台钛银色 Contax T2 吗',
            sendText: '风衣口袋里 还揣着那台钛银色的 Contax T2 吗',
            nextId: 'B1',
            replyBeats: [
              '……',
              '揣着',
              '只是再也不用借着拍花絮的名义 站在护栏外头看别人上桌了'
            ],
            effects: { soraWarmth: 2, elenaSpark: true }
          },
          {
            label: '我们之间除了八万五千刀的冷牌 没什么好叙旧的',
            sendText: '除非你是来退Oak Haven那八万五千刀的 否则这个号码没必要存',
            nextId: 'C1',
            replyBeats: [
              '意料之中的回答',
              '你确实不欠我半句好脸色'
            ],
            effects: { coldness: 2, elenaTension: 1 }
          }
        ]
      },
      // --- Branch A: Razor-Sharp Equals on the Circuit ---
      {
        id: 'A1',
        beats: [
          'Victor和Marcus还在亚洲到处找没监控的包厢',
          '我跟他们散伙那天 Victor骂我疯了 说放着稳赚的抽成不要 跑来跟Chidwick和Mateos啃硬骨头'
        ],
        choices: [
          {
            label: '那你为什么散伙？良心发现可不像你的风格',
            sendText: '所以为什么突然散伙？别告诉我是因为愧疚',
            nextId: 'A2',
            replyBeats: [
              '愧疚太廉价了',
              '是因为那天电梯门关上的时候 我在不锈钢门上看见自己那张脸',
              '跟关在地下室鱼缸里等投喂的帮凶没任何区别'
            ],
            effects: { soraWarmth: 2, elenaTension: 1, elenaSpark: true }
          },
          {
            label: '正好 明天电视桌没有死张暗号 看你能靠真本事撑几轮',
            sendText: '挺好 明天EPT直播桌头顶八台摄像机 让我看看真正的Sora有几斤几两',
            nextId: 'A2',
            replyBeats: [
              '放心 就算只剩五十张干净牌',
              '你在按钮位偷我盲注的时候也最好先数清楚自己的阻断张'
            ],
            effects: { elenaTension: 2, soraWarmth: 1 }
          }
        ]
      },
      {
        id: 'A2',
        beats: [
          '明天Day 3重新抽签 咱俩分在同一张深蓝电视桌',
          '3号位对7号位'
        ],
        choices: [
          {
            label: '求之不得 桌上我可不会让着你半颗子儿',
            sendText: '求之不得 桌上撞牌我不会留半点情面',
            nextId: 'A3',
            replyBeats: [
              '你要是敢让半颗筹码 我当场把你拉黑',
              '谁先出局 谁在港口步道买两杯不加糖的冰苏打'
            ],
            effects: { soraWarmth: 2, elenaSpark: true }
          }
        ]
      },
      {
        id: 'A3',
        beats: [
          '海面起雾了 我回酒店看Mateos的翻前表去了',
          '明天电视桌见 Justin'
        ],
        choices: [
          {
            label: '明天见 Sora',
            sendText: '明天桌上见 Sora',
            replyBeats: [
              '晚安'
            ],
            effects: { soraWarmth: 2 },
            endChat: true
          }
        ]
      },
      // --- Branch B: Contax T2 & What Was Real ---
      {
        id: 'B1',
        beats: [
          '在204旅馆之后那三个月 我在TwoPlusTwo上看着那条红线一格一格爬过五十万',
          '不用看ID我就知道那是你'
        ],
        choices: [
          {
            label: '怎么认出来的？',
            sendText: '全网都在猜是北欧神童 你凭什么断定是我？',
            nextId: 'B2',
            replyBeats: [
              '因为全世界只有你会在被河牌超池反杀之后 下一手依然分毫不差地按标准尺度开池',
              '一点怨气都不带进底池里'
            ],
            effects: { soraWarmth: 2, elenaSpark: true }
          },
          {
            label: '问你最后一句 维加斯19楼制冰机那晚 到底有几句是真的',
            sendText: '我只问一句 去年维加斯19楼制冰机旁你说的那些 到底有几句是真的',
            nextId: 'B2',
            replyBeats: [
              '除了那些没说出口的底细',
              '讨厌焊死的窗户是真的 凌晨三点睡不着是真的',
              '希望你在地下室门锁上之前掉头走人……也是真的'
            ],
            effects: { soraWarmth: 3, elenaSpark: true }
          }
        ]
      },
      {
        id: 'B2',
        beats: [
          '我不指望你原谅八月那晚的事',
          '明天电视桌 堂堂正正在五十万观众眼皮底下打一场 算我正式重新认识你一次'
        ],
        choices: [
          {
            label: '好 重新认识一次 你好 Sora牌手',
            sendText: '行 过去的账留在去年了 明天桌上见真章 Sora',
            replyBeats: [
              '明天见 Justin'
            ],
            effects: { soraWarmth: 2, elenaSpark: true },
            endChat: true
          }
        ]
      },
      // --- Branch C: Cold Wall + Salvage Gate ---
      {
        id: 'C1',
        beats: [
          '懂了 明天电视桌只谈筹码 不打扰了'
        ],
        choices: [
          {
            label: '等一下——既然退出了他们的局 明天公开桌上别输给别人 留着筹码让我亲手赢回来',
            sendText: '等等 既然你自己掏钱打公开赛了 明天别死在Mateos手里 留着筹码让我亲手在桌上赢回来',
            nextId: 'A2',
            replyBeats: [
              '……这句倒很像你会说的话',
              '巧了 刚出炉的Day 3座位表 你坐我正对面'
            ],
            effects: { elenaTension: 2, soraWarmth: 1 }
          },
          {
            label: '不送',
            sendText: '桌上见',
            replyBeats: [
              '好'
            ],
            effects: { coldness: 2 },
            endChat: true
          }
        ]
      }
    ]
  },

  // ==================== 12. ARRON ZANG / 老臧 (Act 4 · 4-4 Macau Typhoon & Clean Staking) ====================
  {
    id: 'side-arron-macau',
    from: '老臧',
    unlockOrder: 12,
    trigger: 'room_quiet',
    timeLabel: '5月16日 · 19:20',
    turns: [
      {
        id: 'root',
        beats: [
          '刚从香港港澳码头坐最后一班喷射飞航过来 外头挂上八号风球了',
          '路氹西翼茶室刚烫好零八年的老班章 下楼喝两杯再签今晚的换股单？'
        ],
        attachment: {
          type: 'photo',
          src: 'assets/photos/macau_ferry_ticket.jpg',
          alt: '八号风球暴雨夜的喷射飞航头等舱船票与紫砂茶杯'
        },
        choices: [
          {
            label: '这就下楼 您发的换股单我看了 只有两页纸 干净得不像行内合同',
            sendText: '电梯下来了 刚看了一眼您拟的15%互换单 连亏损回补捆绑都没写 这么干脆？',
            nextId: 'A1',
            replyBeats: [
              '哈哈 那些写二十页回补霸王条款的庄家 本事不在牌桌上 全在捆死年轻人身上',
              '连拿台北和巴塞罗那两座主赛杯的人 还需要靠合同栓着？'
            ],
            effects: { dannyBond: 2 }
          },
          {
            label: '听说Victor和Marcus这周也溜进亚洲豪客圈了？',
            sendText: '茶一定喝 顺便问您一嘴 听说比佛利那两个家伙也来亚洲探路了？',
            nextId: 'B1',
            replyBeats: [
              '消息挺灵通 澳门这站他们没排上号 报了下个月济州岛的五万刀揭幕赛',
              '离了Sora给他们做账控局 那俩货在公开RFID桌上就是两块移动肥肉'
            ],
            effects: { coldness: 1 }
          }
        ]
      },
      {
        id: 'A1',
        beats: [
          '今晚两万五千刀台风豪客赛 谭轩跟Tony都在',
          '亚洲这帮大老板跟欧洲学院派完全两路人 翻前敢拿任意两张同花跟你造三千大盲的锅'
        ],
        choices: [
          {
            label: '明白 少拿纯理论唬大老板 握紧大牌接住他们的风浪',
            sendText: '领教过了 在这桌谁端着GTO架子装清高谁先飞 我今晚稳扎稳打',
            replyBeats: [
              '通透！茶倒好了 推门进来吧'
            ],
            effects: { dannyBond: 1 },
            endChat: true
          }
        ]
      },
      {
        id: 'B1',
        beats: [
          '今晚先把澳门这场台风仗打漂亮 攒厚去济州岛冲三叉戟的弹药',
          '到时候在直播聚光灯底下 堂堂正正把他们连本带利清出场外'
        ],
        choices: [
          {
            label: '正合我意 这就进茶室找您签字',
            sendText: '正合我意 到茶室门口了',
            replyBeats: [
              '进！'
            ],
            effects: { coldness: 1, dannyBond: 1 },
            endChat: true
          }
        ]
      }
    ]
  },

  // ==================== 13. DAD OXFORD DICTIONARY (Act 5 · 5-1 4 AM Boomer Twitch Coaching!) ====================
  {
    id: 'side-dad-oxford',
    from: '老陈头',
    unlockOrder: 13,
    trigger: 'night_return',
    timeLabel: '6月5日 · 04:18',
    turns: [
      {
        id: 'root',
        beats: [
          '儿子 别声张 我把书房门缝拿毛巾堵严实了',
          '刚花三十块钱找楼下计算机系大学生装了个加速器 正在看济州岛英文直播呢！',
          '老爸把压箱底的牛津词典都翻出来了 那个解说老外连喊三声Justinian是不是在夸咱爷俩？！',
          '对了 坐你右边那个大胡子老外老抢你盲注 你下把直接给他来个狠的 3-bet！！'
        ],
        attachment: {
          type: 'photo',
          src: 'assets/photos/dad_oxford_notes.jpg',
          alt: '台灯下翻破皮的牛津高阶英汉双解词典与手写纸条：3-bet=再加注，Justinian=咱儿子'
        },
        choices: [
          {
            label: '哈哈哈哈爸你笔记太硬核了 不过拿J4杂色冲老牌手3-bet会被生吞活剥的',
            sendText: '哈哈哈哈「Justinian=咱儿子」绝了 不过右边那是香港老狼Elton Tsang 乱3-bet裤衩都得赔光',
            nextId: 'A1',
            replyBeats: [
              '啊？？那小子来头这么大啊 我看他一脸凶相跟欠他二百块钱似的',
              '那咱忍一手 君子报仇十手不晚！'
            ],
            effects: { dannyBond: 2 }
          },
          {
            label: '您凌晨三点多不睡觉查词典 小心明早被我妈抓现行罚洗碗',
            sendText: '北京这会儿凌晨三点多吧 您还不睡 明早黑眼圈被妈抓着又以为您偷炒美股了',
            nextId: 'B1',
            replyBeats: [
              '怕啥 我把平板亮度调最低了 戴着老花镜贴屏幕上瞅呢！',
              '刚看见你把那个穿西装叫Marcus的家伙一把清空了 解气！！'
            ],
            effects: { dannyBond: 2 }
          },
          {
            label: '直播有十五分钟延迟 您瞎指挥我也听不见 早点睡吧',
            sendText: 'RFID防作弊有十五分钟延迟 您现在看的都是三把前的录像了 快睡吧',
            nextId: 'C1',
            replyBeats: [
              '哦……还有延迟啊 白激动半天',
              '那爸关平板睡了'
            ],
            effects: { coldness: 1 }
          }
        ]
      },
      {
        id: 'A1',
        beats: [
          '哎呀这个叫Triton的比赛场地真气派 比咱们市棋院考段位排场大一百倍',
          '后天那个十万美金买入的正赛 冠军是不是发一个像海神叉子一样的金杯？'
        ],
        choices: [
          {
            label: '对 叫三叉戟 拿下它我就集齐第三座大满贯 回美国冲最后一条金手链了',
            sendText: '爸功课做得够细啊 那叫三叉戟奖杯 赢下它下个月我就回维加斯冲最后的世界冠军手链',
            nextId: 'A2',
            replyBeats: [
              '好！！咱家祖坟冒青烟 出个世界冠军！',
              '我把电视柜最中间那瓶假茅台挪开了 专门腾出地方等你摆奖杯！'
            ],
            effects: { dannyBond: 2 }
          }
        ]
      },
      {
        id: 'A2',
        beats: [
          '不聊了不聊了 走廊有拖鞋动静 你妈起夜了！！',
          '我假装起来喝枸杞水 后天决赛爸继续蹲点给你镇场！'
        ],
        choices: [
          {
            label: '快撤特工陈同志 赶紧回被窝装睡！',
            sendText: '快撤老头子 把平板塞枕头底下！晚安爸',
            replyBeats: [
              '收到 撤！'
            ],
            effects: { dannyBond: 2 },
            endChat: true
          }
        ]
      },
      {
        id: 'B1',
        beats: [
          '虽然爸听不懂老外哇啦哇啦讲什么赔率',
          '但看你坐在那群世界顶尖高手中间腰杆笔直 一点不怯场 爸这心里比喝了二两五粮液还舒坦'
        ],
        choices: [
          {
            label: '等下个月打完维加斯主赛 我买头等舱接你和妈出来转转',
            sendText: '等下个月打完维加斯最后一战 我回去陪你们 顺便给您背根正经达亿瓦鱼竿回来',
            replyBeats: [
              '嘘 小点声别让你妈看见鱼竿俩字！好儿子 加油干！'
            ],
            effects: { dannyBond: 2 },
            endChat: true
          }
        ]
      },
      {
        id: 'C1',
        beats: [
          '词典合上了 你安心打吧'
        ],
        choices: [
          {
            label: '爸那张词典笔记我存相册置顶了 比任何教练写的攻略都管用',
            sendText: '爸刚开玩笑的 您那张牛津词典笔记我存手机壁纸了 看着心里特别踏实',
            nextId: 'A1',
            replyBeats: [
              '嘿嘿 这还差不多！老爸英语四级当年可是差两分就过了的！'
            ],
            effects: { dannyBond: 2 }
          },
          {
            label: '晚安爸',
            sendText: '晚安爸 保重身体',
            replyBeats: [
              '晚安'
            ],
            effects: { coldness: 1 },
            endChat: true
          }
        ]
      }
    ]
  },

  // ==================== 14. DANNY + MIRAGE GROUP (Act 5 · 5-2 Post-Triton Trident!) ====================
  {
    id: 'side-danny-triton',
    from: 'Danny',
    unlockOrder: 14,
    trigger: 'night_return',
    timeLabel: '6月13日 · 02:10',
    turns: [
      {
        id: 'root',
        beats: [
          '疯了疯了 Mirage五排群彻底炸锅了',
          '阿杰刚把你举着Triton三叉戟金杯的官方高清图设成群头像了 全群排队刷「苟富贵勿相忘 富哥vivo 50」',
          '济州岛柑橘茶给你泡好了 奖杯沉不沉？让我摸两把过过瘾！'
        ],
        attachment: {
          type: 'photo',
          src: 'assets/photos/jeju_tangerine_tea.jpg',
          alt: '济州岛套房茶几上的热柑橘茶与前往拉斯维加斯 WSOP 主赛的行程单'
        },
        choices: [
          {
            label: '沉得手腕发酸 给五排群发个两千刀大红包 奖杯归你摆客厅镇宅',
            sendText: '沉得手腕发酸 回头给阿杰他们发个大红包 这尊三叉戟搬回阿罕布拉归你摆电视柜',
            nextId: 'A1',
            replyBeats: [
              '卧槽 摆咱们那间月租两千九的合租屋客厅？！小偷进来都以为是义乌批发的塑料叉子哈哈哈哈',
              '说真的 昨天看着Marcus灰头土脸拎包滚出直播厅 老子这口恶气憋了快一年终于顺过来了'
            ],
            effects: { dannyBond: 2 }
          },
          {
            label: '还差最后一块拼图——下个月回Horseshoe拿WSOP一万刀主赛金手链',
            sendText: '亚洲 欧洲 三叉戟全齐了 还差七月维加斯最后那条WSOP世界冠军金手链',
            nextId: 'B1',
            replyBeats: [
              '好家伙 一万刀主赛八千多人大逃杀 人类扑克史上含金量最高的终极王冠',
              '去年咱俩蹲在Horseshoe走廊啃冷三明治 今年直接杀回去争世界第一！'
            ],
            effects: { dannyBond: 1, coldness: 1 }
          }
        ]
      },
      {
        id: 'A1',
        beats: [
          '还记得去年八月El Monte 204号房外头那盏坏掉的霓虹灯不',
          '那晚我揣着三百六十块散钞爬铁楼梯 真怕推开门看见你彻底废了'
        ],
        choices: [
          {
            label: '没有那三百六十块和那盒烧鸭饭 就没有今天的Justinian',
            sendText: '没你那三百六十块救命钱跟烧鸭饭 我那晚真交代在10号高速边上了 下月WSOP主赛分你10%干股不用掏钱',
            replyBeats: [
              '滚蛋 老子现在靠自己打边赛也攒了小十万刀 才不白嫖你股份！',
              '走 喝完这杯柑橘茶 收拾行李杀回拉斯维加斯！'
            ],
            effects: { dannyBond: 3 },
            endChat: true
          }
        ]
      },
      {
        id: 'B1',
        beats: [
          '机票跟Horseshoe 19楼老楼层的套房我都订妥了',
          'Phil Ivey跟Daniel Negreanu今年状态火得吓人 全在主赛名单里等着呢'
        ],
        choices: [
          {
            label: '要拿世界冠军 就得踩着传奇的肩膀拿 维加斯见',
            sendText: '打的就是精锐 没Ivey和Negreanu在决赛桌 金手链戴着也没劲 维加斯走起',
            replyBeats: [
              '霸气！！查士丁尼皇帝班师回朝！'
            ],
            effects: { coldness: 1, dannyBond: 1 },
            endChat: true
          }
        ]
      }
    ]
  },

  // ==================== 15. MOM ACT 5 (5-3 · Kitchen Calculator 8 Zeros & Blocking Second Aunt!) ====================
  {
    id: 'side-mom-act5-calculator',
    from: '老妈',
    unlockOrder: 15,
    trigger: 'night_return',
    timeLabel: '7月9日 · 01:30',
    turns: [
      {
        id: 'root',
        beats: [
          'Justin 我刚进书房抓了你爸一个现行！！',
          '老头子半夜不睡觉 对着平板又拍大腿又抹眼泪 我凑过去一看屏幕底下写着 First Prize: $10,000,000',
          '我刚拿厨房买菜计算器按了一遍乘七点二 屏幕位数都不够显示报错了！！那真是七千两百万人民币吗？！？！'
        ],
        attachment: {
          type: 'photo',
          src: 'assets/photos/mom_dad_parcel.jpg',
          alt: '家里餐桌上摆着买菜大按键计算器、老花镜与老爸的直播平板'
        },
        choices: [
          {
            label: '妈计算器没坏 我刚打进WSOP世界锦标赛九人决赛桌 保底一百万 冠军一千万美金',
            sendText: '计算器没坏妈 我刚从八千多人里杀进最后九人决赛桌了 冠军就是一千万美金加金手链',
            nextId: 'A1',
            replyBeats: [
              '老天爷啊……我得坐沙发上扶着胸口缓两分钟',
              '你爸刚才骄傲得下巴快翘到天灵盖了 非说全靠他上个月教你那招什么三倍加注！'
            ],
            effects: { dannyBond: 2 }
          },
          {
            label: '还没拿第一呢 明天对阵Phil Ivey那帮传奇 拿第几名都算圆满了',
            sendText: '明天才打最后九人总决赛 对面坐着扑克界乔丹Phil Ivey 先别急着按计算器哈哈',
            nextId: 'B1',
            replyBeats: [
              '管他什么乔丹牡丹 在妈眼里八千多人能剩最后九个 你已经是全天下第一名了！',
              '不过我刚刚干了件大事'
            ],
            effects: { dannyBond: 2 }
          }
        ]
      },
      {
        id: 'A1',
        beats: [
          '我第一件事就是掏出手机 把你二姨、三姑还有王凯全设成「消息免打扰+不看朋友圈」了！',
          '这要是走漏半点风声 咱家防盗门明天都得让人卸了！'
        ],
        choices: [
          {
            label: '哈哈哈哈老妈风控意识世界顶级！两年没接您视频了 明晚打完第一件事给您弹FaceTime',
            sendText: '哈哈哈哈妈您这风控水平可以直接来拉斯维加斯管金库了 整整二十二个月没敢跟您视频 明晚打完最后一手牌 我立刻给您和爸弹FaceTime',
            nextId: 'A2',
            replyBeats: [
              '二十二个月……妈每次手指头停在视频键上都怕吵着你算牌',
              '说定了啊 不管明晚拿第几名 散场第一秒就按绿键 妈把家里顶灯擦得雪亮等你！'
            ],
            effects: { dannyBond: 2, homecomingPact: true }
          }
        ]
      },
      {
        id: 'A2',
        beats: [
          '快去睡饱觉 明晚咱老陈家不求别的 只求我儿子开开心心上场 平平安安下桌！'
        ],
        choices: [
          {
            label: '一言为定 明晚视频见 爸妈晚安！',
            sendText: '一言为定 明晚视频里见 爸妈晚安！',
            replyBeats: [
              '晚安宝贝儿子！！加油！！'
            ],
            effects: { dannyBond: 1, homecomingPact: true },
            endChat: true
          }
        ]
      },
      {
        id: 'B1',
        beats: [
          '我已经提前把二姨一家全屏蔽了 省得明天上新闻热搜她又来攀亲戚！',
          '答应妈 明晚打完把这快两年欠妈的那通视频电话补上 行不行？'
        ],
        choices: [
          {
            label: '一定补上 打完最后一手牌当场拨给你们',
            sendText: '一定补上 散场第一时间拨给您和老爸',
            replyBeats: [
              '好！妈跟你爸守着手机等你！快去休息吧！'
            ],
            effects: { dannyBond: 2, homecomingPact: true },
            endChat: true
          }
        ]
      }
    ]
  },

  // ==================== 16. SORA FINALE EVE (Act 5 · 5-4 19F Ice Machine True Romance Lock!) ====================
  {
    id: 'side-elena-19f-finale',
    from: 'Sora',
    unlockOrder: 16,
    trigger: 'room_quiet',
    timeLabel: '7月16日 · 03:14',
    turns: [
      {
        id: 'root',
        beats: [
          '03:14 AM',
          'Horseshoe 19楼东侧走廊尽头',
          '制冰机还是去年夏天那台 每隔十分钟落一次冰 吵得一模一样',
          '手里多买了一罐不加糖的冰苏打——明晚等你从决赛桌下来拿？'
        ],
        attachment: {
          type: 'photo',
          src: 'assets/photos/sora_19f_soda.jpg',
          alt: '凌晨 3:14 的 Horseshoe 19 楼走廊暖光制冰机旁，Sora 拎着两罐冒水珠的苏打水与 Contax T2'
        },
        choices: [
          {
            label: '替我冰着 等我把金手链赢下来 19楼制冰机旁当面跟你要',
            sendText: '替我冰着 别让人顺走了 明晚打完Phil Ivey 我戴着手链上19楼拿',
            nextId: 'A1',
            replyBeats: [
              '口气比去年在走廊蹲着借插座那会儿大多了',
              '不过从五百美金一路杀成准四冠王的人 确实有资格说这话'
            ],
            effects: { soraWarmth: 2, elenaSpark: true }
          },
          {
            label: '今年窗户还是焊死的 你怎么没逃去欧洲？',
            sendText: '内华达的窗户今年照样焊死着 你怎么还留在这座鱼缸里没走？',
            nextId: 'B1',
            replyBeats: [
              '本来前天边赛打完就该飞蒙特卡洛了',
              '走到机场航站楼 看着大屏幕上滚出你的九人决赛桌定妆照 又把登机牌撕了'
            ],
            effects: { soraWarmth: 3, elenaSpark: true }
          },
          {
            label: '苏打水你自己喝吧 明晚我只想安安静静打完这最后一仗',
            sendText: '心意领了 明晚对阵Ivey和Chidwick不能分心 苏打水你自己留着吧',
            nextId: 'C1',
            replyBeats: [
              '明白 世界冠军之夜确实不该有杂音',
              '祝你明晚拿到属于你的王冠 Justin'
            ],
            effects: { coldness: 2 }
          }
        ]
      },
      // --- Branch A & B: True Romance Lock (`elenaRouteUnlocked: true`) ---
      {
        id: 'A1',
        beats: [
          '我包里那台钛银T2还留着最后一格底片 整整留了一年没舍得按',
          '去年拍的是还没人认识的Justinian 明晚我想拍真正站在世界之巅的Justin'
        ],
        choices: [
          {
            label: '拍完这最后一张 下一站去哪儿 窗户能推开吹海风的地方你挑',
            sendText: '拍完这格底片 下个月不管是里斯本还是地中海 挑个窗户能推开吹风的地方 一起去？',
            nextId: 'A2',
            replyBeats: [
              '……',
              '你这是在决赛前夜 向对手发起场外合并邀约吗 查士丁尼陛下'
            ],
            effects: { soraWarmth: 3, elenaRouteUnlocked: true }
          },
          {
            label: '先把镜头擦亮 明晚别手抖拍糊了',
            sendText: '先把38毫米镜头擦干净 明晚领奖台灯光晃眼 别给我拍虚了',
            nextId: 'A2',
            replyBeats: [
              '放心 拍别人我可能会走神 拍你从来没失过焦'
            ],
            effects: { soraWarmth: 2, elenaRouteUnlocked: true }
          }
        ]
      },
      {
        id: 'A2',
        beats: [
          '去睡吧 明天全世界最硬的一张九人桌在等你',
          '我就在护栏外头第一排老位置 不管打到凌晨几点都等你出来'
        ],
        choices: [
          {
            label: '好 19楼见 Sora',
            sendText: '等我收工 19楼见 Sora',
            replyBeats: [
              '19楼见 Justin'
            ],
            effects: { soraWarmth: 2, elenaRouteUnlocked: true },
            endChat: true
          }
        ]
      },
      {
        id: 'B1',
        beats: [
          '大概是想亲眼看看 那个在地下室电梯门前没低头的男人',
          '到底能把这副烂牌翻盘到多高的地方'
        ],
        choices: [
          {
            label: '既然撕了机票 就留下来陪我把最后一顶王冠摘下来',
            sendText: '既然机票都撕了 明晚就在台下看着 打完上19楼 机票我重新给你订双人的',
            nextId: 'A2',
            replyBeats: [
              '……一言为定 少拿冠军可不作数'
            ],
            effects: { soraWarmth: 3, elenaRouteUnlocked: true }
          }
        ]
      },
      {
        id: 'C1',
        beats: [
          '苏打水我搁在19楼制冰机台面上了',
          '祝明晚好运 再见'
        ],
        choices: [
          {
            label: '等等——明晚打完别走 留着那罐苏打水等我上楼',
            sendText: '等等 刚才是赛前紧绷说硬话 明晚散场别走 在19楼等我',
            nextId: 'A2',
            replyBeats: [
              '……算你撤回得及时',
              '好 我哪儿也不去'
            ],
            effects: { soraWarmth: 2, elenaRouteUnlocked: true }
          },
          {
            label: '保重 巡回赛江湖再见',
            sendText: '保重 以后公开赛桌上再见',
            replyBeats: [
              '桌上见'
            ],
            effects: { coldness: 2 },
            endChat: true
          }
        ]
      }
    ]
  }
];
