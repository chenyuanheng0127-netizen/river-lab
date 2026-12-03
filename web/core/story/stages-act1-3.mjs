// Career Mode Acts 1–3 Scripts (Stages 1-1 .. 3-2) — Protagonist: Justin (Online ID: Justinian)
// Crisp short-bubble chats, authentic poker vernacular, English-mindset direct translations, zero AI clichés.

export const STAGES_ACT_1_3 = {
  // =========================================================================
  // 1-1: Alhambra Downstairs Roll-Up Garage Game (Uncle Zhou's 1B Garage)
  // =========================================================================
  '1-1': {
    clock: { time: '20:35', date: '3月14日 星期六', bat: 52, carrier: 'AT&T 5G' },
    dateTag: '被裁第 31 天 · 阿罕布拉一楼车库',
    venue: '阿罕布拉 S Chapel Ave · 一楼周叔卷帘门车库',
    sceneId: 'sgv_alley_rain',
    tableTheme: 'sgv_daily',
    broadcast: false,
    roomCaption: '二楼客厅的灯芯绒沙发还摊着投递笔记，一楼半拉着的铁皮卷帘门缝里飘出烧鸭油香、陈皮红豆沙热气与塑料筹码碰撞声。',
    leaveLabel: '弯腰钻进一楼卷帘门车库，拉开塑料凳坐下 →',
    lockNotifs: [
      { app: 'mail', title: 'Arroyo Recruiting', time: '16:18', body: '关于本次技术视频评估结果的通知' },
      { app: 'msg', title: '阿杰', time: '20:42', body: '廷哥，南湾今天第二波补刀名单下来了，我也毕业了……', contact: '阿杰' }
    ],
    introMessages: [],
    outroMessages: [],
    inPersonBeats: [
      {
        id: '1-1-arrive-zhou',
        phase: 'arrival',
        speaker: '周叔',
        speakerId: 'UncleZhou',
        variant: 'UncleZhou',
        pose: 'corridor_lean',
        line: '电饭煲里仲温着陈皮红豆沙，夜风凉，饮啖热糖水暖下胃先，今晚慢慢算牌唔使急！'
      },
      {
        id: '1-1-arrive-danny',
        phase: 'arrival',
        speaker: 'Danny',
        speakerId: 'Danny',
        variant: 'DannyCoach',
        pose: 'coach_standing',
        line: '肩膀松下来行不行？坐个折叠塑料凳跟过架构评审似的。左边是山谷大道卖明炉烧鸭的陈叔，对面是贴膜店阿强——头三把拿不准牌力顺序就瞄一眼手记。',
        choices: [
          {
            label: '头几手你在旁边帮我盯着点规矩',
            reply: '第一次摸真筹码，前几把要是不小心报错注码记得提醒我一声。',
            speakerReply: '放心，我就坐斜对面啃着鸭腿给你压阵！',
            effects: { dannyBond: 2, ego: -2 }
          },
          {
            label: '五十二张牌的概率不难 我自己算就行',
            reply: '牌力顺序和底池赔率心里有数，按数学打就行。',
            speakerReply: '哟，硅谷工程师这股傲气还在呢！行，发牌见真章。',
            effects: { dannyBond: 1, coldness: 1, ego: 3 }
          }
        ]
      },
      {
        id: '1-1-mid-1',
        phase: 'mid',
        speaker: 'Danny',
        speakerId: 'Danny',
        variant: 'DannyCoach',
        pose: 'coach_standing',
        line: '（趁周叔低头洗牌凑近半步压低嗓子）廷哥留神，左边烧腊陈叔铺头门牌是 688 号，手里沾上 6 跟 8 或者买同花死都不弃牌，千万别拿纯空气唬他！',
        choices: [
          {
            label: '看出来了 他粘池我就删掉诈唬只打实牌价值',
            reply: '记下了。他喜欢跟到底，我就把空气诈唬全砍掉，只拿强成牌收他满三条街价值。',
            speakerReply: '稳！不愧是写底层风控出身的，散摊哥请你喝冰王老吉！',
            effects: { ego: -2, rep: 2, dannyBond: 1 }
          },
          {
            label: '赔率算不清的人硬跟十次输七次 正好嫌池子小',
            reply: '赔率不够硬跟十次得输七次，我还嫌这张桌子底池不够厚呢。',
            speakerReply: '……得，您算得准您说了算，别怪兄弟没提前递小抄啊。',
            effects: { ego: 3, coldness: 1 }
          }
        ]
      },
      {
        id: '1-1-mid-2',
        phase: 'mid',
        speaker: '周叔',
        speakerId: 'UncleZhou',
        variant: 'UncleZhou',
        pose: 'trap_watch',
        line: '后生仔几沉得住气啵，翻牌唔对路一秒就盖牌，滴酒唔沾眼皮都唔跳一下。渴咗雪柜自己攞王老吉啦。'
      },
      {
        id: '1-1-exit-win',
        phase: 'exit',
        branch: 'win',
        speaker: 'Danny',
        speakerId: 'Danny',
        pose: 'corridor_lean',
        line: '十一点半挂钟敲响收摊！头一回下楼摸真塑料码就把咱们这桌老街坊的跟注路数算得明明白白，快把零散二十块捋平揣兜里！',
        choices: [
          {
            label: '周叔这桌街坊人实在 走 出车库透口气',
            reply: '这桌街坊人挺实在，愿赌服输现钞当面清。先出去吹吹风吧。',
            speakerReply: '哈哈走！这一个月总算头一回见你脸上有点活人血色！',
            effects: { dannyBond: 2, ego: -1 }
          },
          {
            label: '一块两块破绽全是明牌 下回得去真赌场看看',
            reply: '街坊局跟注站漏洞全摆在脸上，赢几百块只能算热身，回头去正规大场试试成色。',
            speakerReply: '好家伙，刚摸一晚上塑料码胃口就醒了！走，先出车库上楼！',
            effects: { dannyBond: 1, coldness: 1, ego: 3 }
          }
        ]
      },
      {
        id: '1-1-exit-bust',
        phase: 'exit',
        branch: 'bust',
        speaker: 'Danny',
        speakerId: 'Danny',
        pose: 'corridor_lean',
        line: '周叔拉卷帘门收工了。第一次摸真筹码撞上街坊局乱跟发出来的怪牌不丢人，路数今晚已经摸清了，先上楼睡一觉！'
      }
    ],
    phoneEvents: [
      {
        id: 'pe-1-1-ajie',
        trigger: 'hand_shuffle',
        minHand: 3,
        from: '阿杰',
        preview: '廷哥，我也没了💀',
        attachment: {
          type: 'photo',
          src: 'assets/photos/layoff_box_badge.jpg',
          alt: '雨夜山景城大华停车场副驾放着湿纸箱与摘下挂绳的空白工牌'
        },
        turns: [
          {
            id: 'root',
            beats: [
              '廷哥',
              '我也没了💀',
              '上月还说帮你问隔壁组hc呢',
              '昨天西雅图补第二刀，把剩下半个组连林哥全端了',
              '开到山景城大华停车场，搁车里坐半小时了'
            ],
            choices: [
              {
                label: '卧槽，连林哥都裁了？pkg给几周',
                sendText: '卧槽，连林哥都裁了？pkg给几周',
                nextId: 'A1',
                replyBeats: [
                  '10周',
                  '林哥干了八年，开会开一半直接被踢出会议室',
                  '走的时候在大堂跟我们握手，眼圈都是红的',
                  '最恶心的是上月抢你项目那个Kevin！！',
                  '把你写的架构贴简历上，前天跳去SF一家AI厂了🤡'
                ],
                effects: { dannyBond: 1, ego: -1 }
              },
              {
                label: '大华停车场我熟，刚被踢那天我也坐了一下午',
                sendText: '大华那停车场我熟，刚被踢那天我也傻坐了一下午',
                nextId: 'B1',
                replyBeats: [
                  '停好车半天没敢进去🫠',
                  '周六晚上大华里全是厂里买菜的熟人',
                  '昨天抱箱子刷不开门，保安在边上看着，脸都烫透了'
                ],
                effects: { dannyBond: 1 }
              }
            ]
          },
          {
            id: 'A1',
            beats: [
              '刚坐车里我妈还发消息问明天去不去旧金山看樱花',
              '我回了句周末组里发版加班，一个字没敢提😭😭'
            ],
            choices: [
              {
                label: '头两天都这样，周一先问公寓退租止血',
                sendText: '头两天都这样，周一先去问1b1b退租违约金，别干烧本金',
                nextId: 'A2',
                replyBeats: [
                  '嗯，早知道二月跟你一块退房往南跑了',
                  '哥你周六晚上在LA干嘛呢'
                ],
                effects: { dannyBond: 1, rep: 1 }
              },
              {
                label: '昨晚刷到Kevin晒新工牌了，随他去吧',
                sendText: '昨晚半夜刷到他晒工牌了，没点开看，周一先去退租止血',
                nextId: 'A2',
                replyBeats: [
                  '留下一堆烂摊子把我们剩下的全坑死了',
                  '对了哥，你周六晚上在LA干嘛呢'
                ],
                effects: { ego: 1 }
              }
            ]
          },
          {
            id: 'A2',
            beats: [],
            choices: [
              {
                label: '被室友拽下楼，在房东车库跟几个大叔打1/2小牌',
                sendText: '被室友拽下楼，在一楼房东车库跟几个大叔打1/2小牌',
                replyBeats: [
                  '哈哈哈哈比南湾这鬼地方有活人味多了',
                  '不耽误你摸牌了，我去拎袋速冻水饺回屋煮了🫡'
                ],
                effects: { dannyBond: 1 },
                endChat: true
              },
              {
                label: '在一楼喝碗陈皮红豆沙透气，顺手算两把赔率',
                sendText: '在一楼喝碗陈皮红豆沙透气，顺手跟街坊算两把1/2赔率',
                replyBeats: [
                  '听着就比大华冷柜热乎多了😂',
                  '你专心打，我买完水饺回屋睡了🫡'
                ],
                effects: { dannyBond: 1, rep: 1 },
                endChat: true
              }
            ]
          },
          {
            id: 'B1',
            beats: [
              '湾里待久了真邪性，没块工牌跟没穿衣服似的',
              '听你口气比上个月松快多了，周六晚在626喝酒呢？'
            ],
            choices: [
              {
                label: '在一楼车库打1/2，至少52张牌是明的当场认账',
                sendText: '在一楼房东车库跟烧鸭大叔打1/2，桌上52张牌是明的当场给现钞',
                replyBeats: [
                  '？？？前风控大佬改行赢大叔买菜钱了哈哈哈哈💀',
                  '你专心打牌，我去拎两盒烤鸡翅回屋睡了🙏'
                ],
                effects: { dannyBond: 1, ego: 1 },
                endChat: true
              },
              {
                label: '下来LA穿拖鞋买盒饭谁管你在哪上班',
                sendText: '下来LA待两天就好了，街上穿拖鞋买盒饭谁管你在哪上班',
                replyBeats: [
                  '草说得我都想退了房下来投奔你们了',
                  '行你先忙，改天缓过来找你聊👍'
                ],
                effects: { dannyBond: 2 },
                endChat: true
              }
            ]
          }
        ]
      }
    ],
    tableMilestones: {
      arrival: ['钻进半拉着的铁皮卷帘门，八只黑铁票夹绷平绿绒布，手机屏幕朝下扣在桌沿。'],
      midGame: ['几圈下来，谁拿顶对死跟三条街、谁见加注就缩手，已经在你脑海里标得一清二楚。'],
      bubble: ['挂钟逼近十一点，桌上筹码渐渐向两三个人集中，陈叔嘬着牙签盯紧底池。'],
      headsUp: ['最后两人隔着折叠绿毡桌相对，没有黑箱配额，只剩五十二张公开的概率。']
    },
    winFinale: {
      eyebrow: 'ALHAMBRA GARAGE · 23:30',
      title: '卷帘门落锁，兜里第一叠自己算出来的现钞',
      body: '十一点半周叔准时拉下铁皮卷帘门，带着烧鸭油香的二十块与百元钞票塞进卫衣内兜——憋了整整三十二天的那口浊气，终于在牌桌上松开了一道缝。'
    },
    bustFinale: {
      eyebrow: 'ALHAMBRA GARAGE · 23:30',
      title: '一楼车库的第一份真实样本',
      body: '撞上了街坊不讲赔率的粘池怪牌，但摸过真正带分量的塑料筹码之后，二楼沙发上那种嗡嗡作响的空白感彻底消失了。'
    }
  },

  // =========================================================================
  // 1-2: 《见底与黄筹码》 · 阿罕布拉自家一楼车库深码局（1v1 破产接管 → 重买 $2,000 复仇清台）
  // =========================================================================
  '1-2': {
    clock: { time: '20:45', date: '3月21日 星期六', bat: 82, carrier: 'AT&T 5G' },
    dateTag: '三月深码夜 · 阿罕布拉一楼车库复仇局',
    venue: '阿罕布拉 S Chapel Ave · 一楼周叔车库深码桌',
    sceneId: 'sgv_rainy_cardroom',
    tableTheme: 'sgv_night_mtt_gold',
    broadcast: false,
    roomCaption: '黑色硬壳方格本第一页画好了一楼车库座位图与粘池阈值，卷帘门底下再次透出暖黄灯光与洗牌声。',
    leaveLabel: '合上黑色硬壳方格本，弯腰钻进一楼车库清台 →',
    lockNotifs: [
      { app: 'safari', title: '黑色方格本 · 第 1 页', time: '19:45', body: '3号位烧腊陈叔（门牌688）：见 6/8 死跟三条街——砍光诈唬，顶对以上打满重价值' },
      { app: 'msg', title: 'Danny', time: '20:20', body: '我先溜去东边打两把，今晚你在楼下替哥好好治治陈叔！', contact: 'Danny' }
    ],
    introMessages: [],
    outroMessages: [],
    inPersonBeats: [
      {
        id: '1-2-arrive-zhou',
        phase: 'arrival',
        speaker: '周叔',
        speakerId: 'UncleZhou',
        variant: 'UncleZhou',
        pose: 'corridor_lean',
        line: '阿廷今晚带足子弹落嚟再战深码台啊？刚沏好靓铁观音，陈叔坐定三号位等你半日啦！'
      },
      {
        id: '1-2-arrive-chen',
        phase: 'arrival',
        speaker: '烧腊陈叔',
        speakerId: 'UncleChen',
        variant: 'UncleZhou',
        pose: 'trap_watch',
        line: '后生仔有骨气！昨晚对尖俾阿叔八六河杀都面不改色，今晚睇下系你部硅谷电脑准，定系阿叔六八八门牌旺！'
      },
      {
        id: '1-2-mid-1',
        phase: 'mid',
        speaker: '周叔',
        speakerId: 'UncleZhou',
        variant: 'UncleZhou',
        pose: 'trap_watch',
        line: '咦，阿廷今晚换晒打法啵——一手虚火都唔开，每次加重注翻开全部系硬货，陈叔面前叠码薄咗一半啦！'
      },
      {
        id: '1-2-mid-2',
        phase: 'mid',
        speaker: '烧腊陈叔',
        speakerId: 'UncleChen',
        variant: 'UncleZhou',
        pose: 'sitting',
        line: '邪门啰……点解你每次推重注都系顶对大踢脚或者暗三条㗎？连偷一把鸡都唔俾阿叔抓！'
      },
      {
        id: '1-2-exit-win',
        phase: 'exit',
        branch: 'win',
        speaker: '周叔',
        speakerId: 'UncleZhou',
        pose: 'corridor_lean',
        line: '服晒你啦大工程师！滴酒唔沾拿本黑皮簿仔记数，一晚将陈叔同老赵刮得干干净净——我呢间小车库以后真系唔敢接你飞刀啦！',
        choices: [
          {
            label: '多谢周叔这几周热茶照顾，这顿宵夜我请街坊',
            reply: '多谢周叔和陈叔承让，今晚赚的先请大伙吃夜宵，以后常回来喝茶。',
            speakerReply: '哈哈有情有义！去外头正规大场放心飞啦后生仔！',
            effects: { rep: 4, ego: -2 }
          },
          {
            label: '一楼车库的账算清了，接下来该去更大的牌桌了',
            reply: '昨晚输掉的连本带利拿回来了，街坊局的上限已经摸到底，该往外走了。',
            speakerReply: '犀利！眼界早就唔系一块两块嘅人啦！',
            effects: { rep: 2, ego: 4 }
          }
        ]
      },
      {
        id: '1-2-exit-bust',
        phase: 'exit',
        branch: 'bust',
        speaker: '周叔',
        speakerId: 'UncleZhou',
        pose: 'corridor_lean',
        line: '深码台波动大唔出奇，你套数学路子已经稳咗好多，饮杯热铁观音定定神再来过！'
      }
    ],
    phoneEvents: [
      {
        id: 'pe-1-2-danny',
        trigger: 'room_quiet',
        clockTime: '21:15',
        from: 'Danny',
        preview: '我在东边牌室排上座了，你在楼下跟陈叔战况咋样？',
        attachment: {
          type: 'photo',
          src: 'assets/photos/sgv_folding_chair_chips.jpg',
          alt: '牌桌边码齐的塑料筹码与热茶纸杯'
        },
        turns: [
          {
            id: 'root',
            beats: [
              '廷哥，我溜出来在东边刚排上桌',
              '今晚你在楼下车库跟陈叔战况咋样，没再拿空气硬轰他了吧？'
            ],
            choices: [
              {
                label: '按方格本全砍了诈唬，刚连收他两锅实牌价值',
                sendText: '把空气偷鸡全砍了，只拿强顶对打满三条街，刚从陈叔手里收回来两锅',
                replyBeats: [
                  '牛逼！！我就知道你睡一觉起来肯定进化🔥',
                  '等把车库打服，哥带你去见识真正的两百四十桌大厅！'
                ],
                effects: { dannyBond: 1, ego: -1 },
                endChat: true
              },
              {
                label: '专心记座位频率呢，你在外头别乱追百家乐',
                sendText: '正在盯陈叔跟注频率，你在外头老实打德州，别去碰免佣百家乐',
                replyBeats: [
                  '安啦安啦，我心里有数，你专心清台🫡'
                ],
                effects: { rep: 2 },
                endChat: true
              }
            ]
          }
        ]
      },
      {
        id: 'pe-1-2-ajie',
        trigger: 'blind_up',
        minHand: 4,
        clockTime: '22:10',
        from: '阿杰',
        preview: '笑死，前司留下的那个马屁精压测把生产库干穿了！你在南加周末干嘛呢？',
        turns: [
          {
            id: 'root',
            beats: [
              '廷哥笑死😂刚听老周说咱们前组留下的那个马屁精，周五晚压测没挂限流把生产库直接干穿了',
              '你周末在阿罕布拉总不会还在苦哈哈刷招聘网吧？'
            ],
            choices: [
              {
                label: '早不刷了，正在一楼深码桌算一笔旧账',
                sendText: '早把招聘标签关了，正在楼下深码牌桌算一笔数学账，回头细聊',
                replyBeats: [
                  '听这口气杀气腾腾啊，稳住收米回头请客！'
                ],
                effects: { dannyBond: 1, rep: 1 },
                endChat: true
              },
              {
                label: '他肯定漏了令牌桶边界，我正忙手头牌局晚点聊',
                sendText: '那孙子八成漏了令牌桶边界条件，我手头正到关键锅，回去细聊',
                replyBeats: [
                  '哈哈哈一眼命中，成你先忙！'
                ],
                effects: { ego: 2 },
                endChat: true
              }
            ]
          }
        ]
      }
    ],
    tableMilestones: {
      arrival: ['20:45 · 合上黑色硬壳方格本第一页，两千美金深码在绿绒布桌沿码成整整齐齐两摞。'],
      midGame: ['21:30 · 砍掉一切虚荣偷鸡之后，烧腊陈叔每一次好奇跟注都在替你的强成牌买单。'],
      bubble: ['22:30 · 铁皮卷帘门外夜风微凉，桌上散碎塑料筹码正一摞接一摞汇向你的座位。'],
      headsUp: ['23:15 · 又一次与烧腊陈叔单挑相对——这一回，概率与筹码都在你掌心！']
    },
    winFinale: {
      eyebrow: 'ALHAMBRA GARAGE · 23:30',
      title: '见底重买清台陈叔，一楼卷帘门正式出师',
      body: '十一点半周叔笑着泡来铁观音劝退——从 $23.20 绝境重买杀回连赢九晚净攒 $3,800，属于自家楼下小车库的日子结束了，前方是整座洛杉矶不眠的黄筹码牌桌。'
    },
    bustFinale: {
      eyebrow: 'ALHAMBRA GARAGE · DEEP NIGHT',
      title: '深码桌的耐心试炼',
      body: '面对粘池到底的街坊跟注站，只需再耐住性子等成牌重锤价值，重整旗鼓即可清台。'
    }
  },

  // =========================================================================
  // 1-3: GGPoker $525 Bounty Hunters HR — Birth of "Justinian"
  // =========================================================================
  '1-3': {
    clock: { time: '02:35', date: '4月19日 星期日', bat: 94, carrier: 'Spectrum Wi-Fi' },
    dateTag: '凌晨两点半 · 阿罕布拉双屏暗室',
    venue: '次卧双显示器终端 · GGPoker $525 周日赏金赛',
    sceneId: 'sgv_dual_monitor_desk',
    tableTheme: 'online_dark_desk',
    broadcast: false,
    roomCaption: '注册框提示「Justin 已被占用」，你顺手多敲了三个字母：Justinian。右屏铺开四张深灰牌桌，左屏亮着赏金折算笔记。',
    leaveLabel: '戴上降噪耳机，以 ID「Justinian」切入周日主战场 →',
    lockNotifs: [
      { app: 'mail', title: 'GGPoker Cashier', time: '02:20', body: 'ID Justinian 已签入 $525 Bounty Hunters HR（起始码 12,000）' },
      { app: 'safari', title: 'PKO 赏金笔记', time: '02:28', body: '覆盖短码全下时，1 份起始人头赏金折合 33% 起始筹码底池权益' }
    ],
    introMessages: [],
    outroMessages: [],
    inPersonBeats: [
      {
        id: '1-3-arrive-danny',
        phase: 'arrival',
        speaker: 'Danny',
        speakerId: 'Danny',
        pose: 'corridor_lean',
        line: '（推门递进一杯冰美式，瞄了眼屏幕左上角）哟，Justinian？查士丁尼大帝？起名够狂啊！同桌那个 LLinusLLove 和 LLin_00 全是世界一线狠角色，覆盖短码抢人头赏金的时候别手软！',
        choices: [
          {
            label: 'Justin 被占了顺手补的 今晚先拿两个人头试试刀',
            reply: '原名让人占了，顺手敲了查士丁尼。放心，PKO 赏金折算率我刚核了两遍。',
            speakerReply: '帅！不吵你多桌操作了，赢够进军维加斯的本金喊我开啤酒！',
            effects: { dannyBond: 2 }
          },
          {
            label: '不管对面挂谁的 ID 只按筹码覆盖率和阻断牌打',
            reply: '线上看不到脸最好，不管是 Linus 还是谁，只看范围和赔率够不够接。',
            speakerReply: '得，冷面机器上线了，门给你带上！',
            effects: { coldness: 2 }
          }
        ]
      },
      {
        id: '1-3-mid-1',
        phase: 'mid',
        speaker: 'Danny',
        speakerId: 'Danny',
        pose: 'coach_standing',
        line: '（从门缝探头看了一眼）漂亮！刚才覆盖那个十三大盲短码果断放宽范围接推，人头赏金直接秒进现金余额了！'
      },
      {
        id: '1-3-exit-win',
        phase: 'exit',
        branch: 'win',
        speaker: 'Danny',
        speakerId: 'Danny',
        pose: 'corridor_lean',
        line: '天都蒙蒙亮了！看着 Justinian 这个新号一晚上把欧洲常客杀得丢盔弃甲，卡里直接破万——六月咱们真可以开车顺着 15 号公路杀去拉斯维加斯打 WSOP 夏赛了！',
        choices: [
          {
            label: '再扎实磨四个月线上 攒够三万刀正经子弹六月北上',
            reply: '一万刀去维加斯连交三个买入都不够。接下来四个月我每天打满八小时线上，攒够三万二千刀子弹，六月咱们堂堂正正杀进 Horseshoe！',
            speakerReply: '有章法！阳台冰镇啤酒留着，走，看阿罕布拉日出去！',
            effects: { dannyBond: 2 }
          },
          {
            label: 'Justinian 这名字今晚算立住了 夏天去现场会会真人',
            reply: '刚和 Linus、Tony Lin 同桌交过手，心里有底了。六月去维加斯看看真人长什么样。',
            speakerReply: '哈哈哈哈到时候全桌没人知道对面坐的就是查士丁尼！',
            effects: { dannyBond: 1, coldness: 1 }
          }
        ]
      },
      {
        id: '1-3-exit-bust',
        phase: 'exit',
        branch: 'bust',
        speaker: 'Danny',
        speakerId: 'Danny',
        pose: 'corridor_lean',
        line: '揉揉眼睛歇会儿，凌晨跟欧洲职业鬼才拼刺刀本来就凶险。把刚才人头赏金池的跟注线微调一下，下一场再开！'
      }
    ],
    phoneEvents: [
      {
        id: 'pe-1-3-mirage',
        trigger: 'hand_shuffle',
        minHand: 3,
        from: 'Mirage 戒网瘾五排群',
        preview: '阿杰：夜猫子还在肝？发张你的双屏驾驶舱开开眼！',
        attachment: {
          type: 'photo',
          src: 'assets/photos/online_4table_hud.jpg',
          alt: '暗室双显示器上同时铺开的四张线上锦标赛牌桌'
        },
        turns: [
          {
            id: 'root',
            beats: [
              '阿杰：卧槽 Danny刚往群里发了张你背影图',
              '老周：这四桌并排跟NASA指挥中心似的 左上角那个Justinian真是你？？'
            ],
            choices: [
              {
                label: '刚收下第一个人头赏金 正在跟欧洲常客抢决赛桌',
                sendText: '刚收掉一个短码人头赏金 同桌全是北欧和亚洲顶尖Reg 刺激得很',
                replyBeats: [
                  '阿杰：牛逼！！前搜广推架构师在线处决北欧牌手 赢了记得发红包！'
                ],
                effects: { dannyBond: 1 },
                endChat: true
              },
              {
                label: '四桌同时读秒回不过来 打完再聊',
                sendText: '四张桌子同时读秒报警了 下播再聊',
                replyBeats: [
                  '老周：撤撤撤 别耽误查士丁尼大帝批奏折！'
                ],
                effects: { coldness: 1 },
                endChat: true
              }
            ]
          }
        ]
      },
      {
        id: 'pe-1-3-danny-dawn',
        trigger: 'night_return',
        from: 'Danny',
        preview: '冰啤酒搁阳台栏杆上了，出来吹两分钟晨风！',
        turns: [
          {
            id: 'root',
            beats: [
              '刚看你关掉客户端风扇终于不响了',
              '两罐冰科罗娜搁阳台栏杆上了 出来碰一个 敬Justinian首战告捷'
            ],
            choices: [
              {
                label: '来了 六月去维加斯订房的事归你管',
                sendText: '这就出来 六月去拉斯维加斯的早鸟房归你盯着了',
                replyBeats: [
                  '包在我身上 19楼老楼层便宜又安静！'
                ],
                effects: { dannyBond: 2 },
                endChat: true
              },
              {
                label: '喝半罐就睡 明晚还得接着磨样本',
                sendText: '喝半罐就去补觉 离三万二的目标还早着呢',
                replyBeats: [
                  '自律得可怕 快出来吧'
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
      arrival: ['ID「Justinian」首次亮起在 $525 周日赏金赛牌桌，同桌坐着 Linus 与 Tony Lin。'],
      midGame: ['筹码压制全场短码，将每一颗人头赏金精准折算进跟注赔率，果断收割！'],
      bubble: ['前 7 名奖励圈泡沫白热化，河牌手握关键同花阻断牌稳稳守住防守范围顶端。'],
      headsUp: ['破晓时分杀入前三决胜圈，四个月滚向 $32,000 维加斯远征军的序幕彻底拉开！']
    },
    winFinale: {
      eyebrow: 'ONLINE · BIRTH OF JUSTINIAN',
      title: '神秘 ID「Justinian」一战立名，剑指夏季维加斯',
      body: '接下来的四个月里，Justinian 成了线上高额锦标赛与常规桌人人忌惮却无人知晓真容的幽灵。当银行卡里的职业资金稳稳停在 $32,000，六月的莫哈韦沙漠已经在窗外发烫。'
    },
    bustFinale: {
      eyebrow: 'ONLINE · PKO CALIBRATION',
      title: '在顶级线上常客群狼中校准尺度',
      body: '第一次直面世界级线上牌手的极化施压，赏金折算与防守边界还需再磨利一分。'
    }
  },

  // =========================================================================
  // 2-1: WSOP #18 $1,500 Summer Deepstack (Horseshoe)
  // =========================================================================
  '2-1': {
    clock: { time: '11:45', date: '6月4日 星期四', bat: 34, carrier: 'Verizon 5G' },
    dateTag: '夏赛首战 · 拉斯维加斯 Horseshoe',
    venue: 'Horseshoe 会展大厅 · WSOP #18 $1,500 深筹赛',
    sceneId: 'wspt_concourse_day',
    tableTheme: 'wspt_convention',
    broadcast: false,
    roomCaption: '走廊东侧插座旁刚借完五分钟电，推开冰窖般的大厅双门，上千名牌手洗牌的轰鸣声震耳欲聋。',
    leaveLabel: '捏紧 42 号桌座位卡，在老 Ray 身旁落座 →',
    lockNotifs: [
      { app: 'wallet', title: 'WSOP Event #18', time: '11:30', body: 'Ballroom Silver · Table 42 · Seat 01 已检录（实盘资金 $32,000）' },
      { app: 'msg', title: '阿杰', time: '11:10', body: '湾区这边又下冷雨了，听说你真杀去维加斯打世界大赛了？', contact: '阿杰' }
    ],
    introMessages: [],
    outroMessages: [],
    inPersonBeats: [
      {
        id: '2-1-arrive-ray',
        phase: 'arrival',
        speaker: '老 Ray',
        speakerId: 'oldRay',
        variant: 'oldRay',
        pose: 'sitting',
        line: '（指尖转着一枚磨得发亮的 1921 年摩根银元，抬眼打量你）第一次打现场慢结构手链赛？记住，这儿不是点鼠标的线上快桌，你摸筹码的手劲重一分轻一分，全桌老狐狸都在盯着看。',
        choices: [
          {
            label: '头一回打千人现场 请前辈多指教',
            reply: '以前在线上窝在屋里打，头一遭坐千人主厅，尺度和手势还得跟您多学。',
            speakerReply: '不狂就好。把价值注和诈唬注统一成同一个尺寸，别让人家光看你推码速度就把你底牌猜透。',
            effects: { dannyBond: 1 }
          },
          {
            label: '多谢提醒 我所有底池都按固定比例推码',
            reply: '多谢提醒，我不管是强牌还是空气，下注尺码全都卡死在三分之二池。',
            speakerReply: '呵，年纪轻轻嘴上倒挺严实，看看打满八个小时你的手还稳不稳。',
            effects: { coldness: 2 }
          }
        ]
      },
      {
        id: '2-1-mid-ray',
        phase: 'mid',
        speaker: '老 Ray',
        speakerId: 'oldRay',
        variant: 'oldRay',
        pose: 'corridor_lean',
        line: '（中场休息走廊边，摩根银元在指节间翻了个面）42 号桌筹码涨得挺稳嘛。记住，后半场盲注翻倍之后，更不能让手里捏顶码的节奏露出半点急躁。',
        choices: [
          {
            label: '记着您的尺度叮嘱 每一手都按固定比例推码',
            reply: '谢谢 Ray 叔提醒，不管手里拿的是暗三条还是纯空气，我都会把下注节奏锁死在同一拍。',
            speakerReply: '沉得住气就好。广播喊恢复发牌了，回去守好你的筹码。',
            effects: { rep: 2, dannyBond: 1 }
          },
          {
            label: '中盘短码太多了 后半场我打算扩大抢盲频率',
            reply: '后半场前注一厚，中等码怕出局，我准备靠位置多收几轮无抵抗死钱。',
            speakerReply: '眼尖心也野。回去坐好吧，小心邻桌老狐狸反偷你一手。',
            effects: { coldness: 1, ego: 1 }
          }
        ]
      },
      {
        id: '2-1-exit-win',
        phase: 'exit',
        branch: 'win',
        speaker: '老 Ray',
        speakerId: 'oldRay',
        variant: 'oldRay',
        pose: 'corridor_lean',
        line: '打进前四深圈拿走厚实奖金，离金手链只差最后一口气跑马没跑赢——别皱眉头，头一回进 WSOP 主厅能有这定力，比我当年强太多了。下周三千刀六人桌才真正对你的胃口！',
        choices: [
          {
            label: '差半步摸到手链确实不甘心 下周 6-Max 再冲一次',
            reply: '翻前五五开跑输没脾气，至少证明线下慢结构我完全立得住，下周六人桌见。',
            speakerReply: '有这股心气就对了，去账房点钱吧小子！',
            effects: { dannyBond: 1, coldness: 1 }
          },
          {
            label: '多谢 Ray 叔那句统一尺度的提点 受用不尽',
            reply: '要不是开局您提醒我统一推码节奏，中段那两把早露馅了，改天请您喝茶。',
            speakerReply: '哈哈，赢了钱别去大道乱逛私局就行，回酒店好好睡一觉！',
            effects: { dannyBond: 2 }
          }
        ]
      },
      {
        id: '2-1-exit-bust',
        phase: 'exit',
        branch: 'bust',
        speaker: 'Danny',
        speakerId: 'Danny',
        pose: 'corridor_lean',
        line: '千人慢结构跟线上快节奏差太多了，前面几手下注尺寸稍微露了点轻重。喝口冰水缓一缓，重新检录下一场！'
      }
    ],
    phoneEvents: [
      {
        id: 'pe-2-1-ajie',
        trigger: 'hand_shuffle',
        minHand: 2,
        from: '阿杰',
        preview: '刚路过圣何塞 Bay 101 霓虹灯牌，想起你在维加斯开战了！',
        attachment: {
          type: 'photo',
          src: 'assets/photos/bay101_rain_neon.jpg',
          alt: '湾区雨夜街头的扑克俱乐部霓虹灯牌倒影'
        },
        turns: [
          {
            id: 'root',
            beats: [
              '刚下外包晚班路过圣何塞Bay 101 瞅见牌室灯牌突然想起你',
              '今天WSOP第一场打上了没？现场跟电视里一样全是戴墨镜的老外吗'
            ],
            choices: [
              {
                label: '在42号桌打着呢 同桌有个转摩根银元的老江湖贼厉害',
                sendText: '刚进中盘 右手边坐着个玩了三十年的华人老前辈 每一手都在过招',
                replyBeats: [
                  '听着就带感 替咱们被裁码农拿条金手链回来争口气！'
                ],
                effects: { dannyBond: 1 },
                endChat: true
              },
              {
                label: '冷气冻得手冰凉 正进关键局下场聊',
                sendText: '会展厅冷气开得像冰库 正在抢一个大底池 休赛再回你',
                replyBeats: [
                  '冲冲冲 不打扰你收米！'
                ],
                effects: { coldness: 1 },
                endChat: true
              }
            ]
          }
        ]
      },
      {
        id: 'pe-2-1-zhou',
        trigger: 'bubble_key',
        minHand: 5,
        from: '周叔',
        preview: '听茶客说维加斯今年人山人海，泡沫期沉住气啊。',
        turns: [
          {
            id: 'root',
            beats: [
              'Justin 店里几个去维加斯的老熟客说今年参赛人数破纪录了',
              '越到钱圈边上越别急 谁手抖谁先送筹码'
            ],
            choices: [
              {
                label: '记着周叔的话呢 刚用统一尺度拿下一锅',
                sendText: '记着您的话呢 刚压住桌上两个中码稳步涨分',
                replyBeats: [
                  '好定力 等你捷报'
                ],
                effects: { dannyBond: 1 },
                endChat: true
              },
              {
                label: '在您茶室练出来的耐性 到这儿面对老美正管用',
                sendText: '在您店里练出来的耐性 到这儿熬长结构正管用',
                replyBeats: [
                  '哈哈别给咱圣盖博丢份 稳稳拿奖'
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
      arrival: ['Horseshoe 银厅 42 号桌落座，老 Ray 手里的 1921 摩根银元在指间无声翻转。'],
      midGame: ['不管是顶三条还是买花破产，你每一次推出三分之二底池的动作都稳得毫无差别。'],
      bubble: ['全场进入前 9 名奖励圈泡沫，邻桌每一次全下喊声都牵动着整片大厅的神经。'],
      headsUp: ['杀入深圈决胜桌，虽然与首条金手链擦肩而过，资金池已顺势推高至 $38,000！']
    },
    winFinale: {
      eyebrow: 'WSOP #18 · DEEP RUN',
      title: '首进 WSOP 深圈，资金涨至 $38,000',
      body: '虽然最后一把跑马与金手链失之交臂，但一笔丰厚的深圈奖金让你的实盘资金涨到 $38,000。老 Ray 捏着那枚 1921 年摩根银元冲你点了点头，下周的六人桌才是真正的试金石。'
    },
    bustFinale: {
      eyebrow: 'WSOP #18 · SIZING TELL',
      title: '老江湖眼皮底下的尺度学费',
      body: '在线下长结构桌面上，下注轻重的一丝差别都会被老手放大成透明底牌。'
    }
  },

  // =========================================================================
  // 2-2: WSOP #41 $3,000 6-Max — The 15-Second Clip That Unmasks Justinian!
  // =========================================================================
  '2-2': {
    clock: { time: '16:20', date: '6月16日 星期二', bat: 76, carrier: 'Verizon 5G' },
    dateTag: '夏赛中段 · 6-Max 掉马之战',
    venue: 'Horseshoe 焦点副舞台 · WSOP #41 $3,000 六人桌',
    sceneId: 'wspt_amazon_6max',
    tableTheme: 'wspt_6max',
    broadcast: false,
    roomCaption: '六人短桌少了三个弃牌位，每一圈盲注都在贴身肉搏。护栏外围满了举着手机和长焦镜头的牌手与记者。',
    leaveLabel: '拉开 6-Max 焦点桌座椅，直面 Tony Lin 与 Boundless →',
    lockNotifs: [
      { app: 'safari', title: 'TwoPlusTwo 热帖', time: '15:40', body: '「神秘线上魔王 Justinian 今夏到底来没来 WSOP 现场？？」' },
      { app: 'msg', title: 'Danny', time: '16:05', body: '我在隔壁厅打日赛，听说你那桌抽到了 Tony Lin 跟北欧狠人，干翻他们！', contact: 'Danny' }
    ],
    introMessages: [],
    outroMessages: [],
    inPersonBeats: [
      {
        id: '2-2-arrive-tony',
        phase: 'arrival',
        speaker: 'Tony Lin',
        speakerId: 'llin',
        variant: 'TonyLin',
        pose: 'sitting',
        line: '（笑眯眯冲你扬了下眉毛）华人新面孔？打三千刀六人桌还坐得这么松弛可不多见啊兄弟。怎么称呼？',
        choices: [
          {
            label: '叫我 Justin 就行 以前在湾区写代码的',
            reply: 'Justin，以前在硅谷写后端的，今年夏天刚过来打现场。',
            speakerReply: '程序员好啊！脑子快脾气稳——不过待会儿 3-bet 底池碰上了我可不留情面啊！',
            effects: { dannyBond: 1 }
          },
          {
            label: 'Justin 常在线上见你 ID 今天领教真人',
            reply: 'Justin。冬天在 GGPoker 周日赛同桌交过手，今天在现场讨教。',
            speakerReply: '哟？你在 GGPoker 叫啥 ID？先卖个关子，打几手我猜猜看！',
            effects: { coldness: 1 }
          }
        ]
      },
      {
        id: '2-2-mid-unmask',
        phase: 'mid',
        speaker: 'Boundless',
        speakerId: 'boundless',
        variant: 'Boundless',
        pose: 'sitting',
        line: '（被你用单张黑桃高张阻断牌秒抓河牌两倍超池诈唬后，死死盯着你推筹码的手势愣了三秒）等一下……这个卡在读秒第 4.8 秒单颗筹码跟注的习惯……上帝，你就是线上那个「Justinian」？！',
        choices: [
          {
            label: '手气好 刚好挡住你的同花组合而已',
            reply: '手气好，手里刚好捏着那张黑桃高张，处在防守范围上沿不得不接。',
            speakerReply: '别装了！全网找了四个月的查士丁尼居然坐在这儿！护栏外面已经全拍下来了！',
            effects: { coldness: 2 }
          },
          {
            label: 'ID 只是个代号 下一手该你发盲注了',
            reply: '线上线下都是五十二张牌，名字不重要，继续发牌吧。',
            speakerReply: '够酷！今天这桌算踢到铁板了！',
            effects: { coldness: 1, soraWarmth: 1 }
          }
        ]
      },
      {
        id: '2-2-exit-win',
        phase: 'exit',
        branch: 'win',
        speaker: 'Sora',
        speakerId: 'Sora',
        variant: 'soraCamera',
        pose: 'corridor_lean',
        line: '（散场通道口，她放下手里的 Contax T2，眼尾带着一丝饶有兴味的笑意）恭喜拿到季军重奖——虽然又差半步金手链，但刚才护栏外那段 15 秒抓鸡视频已经在推特爆了。Strip 演播厅制片人 Ryan 正满走廊堵你想请你上周末 $50/$100 直播桌呢。',
        choices: [
          {
            label: '连着两场被跑马挡在金手链门外 正想去深码现金桌回回神',
            reply: '锦标赛最后两桌全看翻前跑马脸色，确实憋了一肚子火。五万刀上桌的直播现金局，正好去打纯粹的深筹码技术。',
            speakerReply: '那今晚先别急着接 Ryan 电话，晾他一晚，明早他给你的主位待遇会更好。',
            effects: { soraWarmth: 2 }
          },
          {
            label: '五万刀全压一桌超过我资金风控了 得找熟人拆点股份',
            reply: '我现在总资金四万多，直接拿五万上桌违背止损铁律。如果老 Ray 和 Danny 肯按 1.0 平价认购三成，我就接这封战书。',
            speakerReply: '连爆红当晚都在算风控回撤……你这人真是清醒得让人害怕。',
            effects: { soraWarmth: 1, coldness: 2 }
          }
        ]
      },
      {
        id: '2-2-exit-bust',
        phase: 'exit',
        branch: 'bust',
        speaker: 'Tony Lin',
        speakerId: 'llin',
        variant: 'TonyLin',
        pose: 'corridor_lean',
        line: '原来你就是 Justinian 啊兄弟！六人桌刺刀见红差一口气很正常，调整一下，这周维加斯大把高额好局等着你！'
      }
    ],
    phoneEvents: [
      {
        id: 'pe-2-2-danny-viral',
        trigger: 'hand_shuffle',
        minHand: 3,
        from: 'Danny',
        preview: '卧槽你彻底火了！！推上全在转你刚才抓鸡那段15秒切片！！',
        attachment: {
          type: 'photo',
          src: 'assets/photos/justin_6max_river_call_35mm.jpg',
          alt: '护栏外拍下的黑框眼镜青年单指推过一枚 5,000 面额筹码的抓鸡瞬间'
        },
        turns: [
          {
            id: 'root',
            beats: [
              '卧槽Justin你掉马了！！！',
              '刚隔壁厅休息刷手机 推上扑克圈大V全在疯转你4.8秒单颗筹码抓鸡的切片',
              '评论区已经把「前Google工程师 = 线上魔王Justinian」扒了个底朝天！！'
            ],
            choices: [
              {
                label: '刚被同桌Boundless当场认出来了 先打完这桌前三再看手机',
                sendText: '同桌已经炸锅了 护栏外全是举手机的 我先稳住杀进前三再说',
                replyBeats: [
                  '稳住稳住！！老子这边一结束立刻冲过来给你挡记者！'
                ],
                effects: { dannyBond: 2 },
                endChat: true
              },
              {
                label: '扒出来就扒出来 省得以后还要藏着掖着',
                sendText: '早晚要见光的 无所谓 先专心收掉眼下这个底池',
                replyBeats: [
                  '大帝威武！！冲进决赛桌！'
                ],
                effects: { coldness: 1 },
                endChat: true
              }
            ]
          }
        ]
      },
      {
        id: 'pe-2-2-oldray',
        trigger: 'bubble_key',
        minHand: 5,
        from: '老 Ray',
        preview: '原来 42 号桌坐我旁边的小伙子就是 Justinian？哈哈！',
        turns: [
          {
            id: 'root',
            beats: [
              '刚在楼下咖啡厅听几个白人小伙子大呼小叫 凑过去一看屏幕乐了',
              '原来前天坐我左边虚心讨教的年轻人 就是把线上搅得天翻地覆的Justinian啊'
            ],
            choices: [
              {
                label: '线上那套到了现场还得靠您那句统一尺度兜底',
                sendText: '线上样本再大到了现场也是新人 全靠您前天提点的推码节奏',
                replyBeats: [
                  '不骄不躁 好苗子！要是周末直播桌缺平价分股 算老头子我15%！'
                ],
                effects: { dannyBond: 2 },
                endChat: true
              },
              {
                label: '刚被护栏外拍了个正着 以后想低调都难了',
                sendText: '刚被护栏外镜头抓了个正着 以后上桌怕是没法闷声发财了',
                replyBeats: [
                  '真本事藏不住 挺直腰板打你的就行！'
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
      arrival: ['六人短桌节奏快如骤雨，翻前 3-bet 与冷 4-bet 几乎每一圈都在擦枪走火。'],
      midGame: ['读秒第 4.8 秒，你用黑桃阻断牌单指推出跟注筹码——护栏外的手机镜头瞬间记录下「Justinian」掉马的一刻！'],
      bubble: ['仅取前 6 进圈的短桌泡沫，你借全场忌惮你新曝光的魔王名号连偷三轮盲注。'],
      headsUp: ['二度冲击手链虽止步前三，但爆红切片已将你推向拉斯维加斯大道直播演播厅的聚光灯中心！']
    },
    winFinale: {
      eyebrow: 'WSOP #41 · UNMASKED',
      title: '15 秒抓鸡切片引爆全网，Strip 直播邀约送达',
      body: '两度冲击金手链均倒在最后关头的翻前跑马上，但「前硅谷工程师 = 神秘线上魔王 Justinian」的消息一夜刷屏。Strip Live 制片人 Ryan 正式发出周日晚 $50/$100 焦点直播桌主位邀请——老 Ray 认购 15%、Danny 10%、阿 Ken 5%，五万美金子弹集结完毕。'
    },
    bustFinale: {
      eyebrow: 'WSOP #41 · SHORT-HANDED WAR',
      title: '六人短桌的高压洗礼',
      body: '在没有喘息空隙的 6-Max 战场上退半步就是深渊，稳住防守顶端再来一战。'
    }
  },

  // =========================================================================
  // 2-3: Las Vegas Strip Live $50/$100 Broadcast Studio
  // =========================================================================
  '2-3': {
    clock: { time: '17:05', date: '6月28日 星期日', bat: 91, carrier: 'Studio Wi-Fi' },
    dateTag: '周日黄金档 · 大道 RFID 直播首秀',
    venue: 'Las Vegas Strip Studio · $50/$100 抓头直播桌',
    sceneId: 'aria_baller_studio',
    tableTheme: 'wspt_tv_baller',
    broadcast: true,
    roomCaption: '摇臂摄像机从头顶滑过，RFID 读牌感应区泛着暗金微光，玻璃墙外解说席双麦亮起红灯——三万八千名观众正盯着 1 号主位的「Justinian」。',
    leaveLabel: '别好领夹麦，将五万美金筹码柱推上 1 号直播主位 →',
    lockNotifs: [
      { app: 'wallet', title: 'Strip Live ON AIR', time: '16:45', body: 'Seat 01 · $50,000 Cage Lock Confirmed（自持 70% / 平价分股 30%）' },
      { app: 'msg', title: 'Ryan', time: '16:52', body: '比加州周日高额直播档热度还高！放松打，镜头超爱你的冷脸！', contact: 'Ryan' }
    ],
    introMessages: [],
    outroMessages: [],
    inPersonBeats: [
      {
        id: '2-3-arrive-ryan',
        phase: 'arrival',
        speaker: 'Ryan',
        speakerId: 'RyanHCL',
        variant: 'RyanHCL',
        pose: 'coach_standing',
        line: '（帮你扣紧西装翻领上的无线麦发射器，压低声音语速飞快）听着 Justin，今晚同时在线人数直接奔四万去了，连洛杉矶那边的周日直播间都在聊你。记住每手底牌先平贴在 RFID 感应框两秒让导播抓到胜率条——去给观众演一场大的！',
        choices: [
          {
            label: '我不演剧本 只打正期望的底池',
            reply: '观众爱看热闹是导播的事，我带了朋友三成平价股份上桌，每一颗码只认正期望。',
            speakerReply: '哈哈我就喜欢你这股硅谷杀手劲！3、2、1，切全场主摇臂，开播！',
            effects: { coldness: 2 }
          },
          {
            label: '底牌感应框记住了 今晚陪老板们好好玩玩',
            reply: '感应框位置看清了，只要桌上有抓头死钱，底池自然小不了。',
            speakerReply: '漂亮！Victor 和烨哥已经把抓头盲注拍桌上了，请入座！',
            effects: { dannyBond: 1 }
          }
        ]
      },
      {
        id: '2-3-mid-victor',
        phase: 'mid',
        speaker: 'Victor',
        speakerId: 'Victor',
        variant: 'Victor',
        pose: 'sitting',
        line: '（被你精准抠满三条街薄价值后，非但不恼，反而优雅地端起威士忌冲你举杯）名不虚传啊 Justinian。在聚光灯底下连我转牌那点犹豫都算得清清楚楚——不过演播厅十几台机器烤着实在太吵了，下月回洛杉矶，有没有兴趣来比佛利山顶喝杯安静的香槟？',
        choices: [
          {
            label: '先把今晚这桌直播打完 山顶的事以后再说',
            reply: '演播厅灯光我倒挺习惯的，先把今晚这几摞高码结算清再说吧。',
            speakerReply: '随时恭候。像你这种有规矩的聪明人，穆赫兰道的大门永远敞着。',
            effects: { coldness: 1 }
          },
          {
            label: '只要底池够深规矩干净 哪儿打牌都一样',
            reply: '只要桌面上真金白银按规矩说话，换个安静景致倒也不错。',
            speakerReply: '一言为定，下播我让人把门禁时间发给 Sora 转交你。',
            effects: { elenaTension: 1, soraWarmth: 1 }
          }
        ]
      },
      {
        id: '2-3-exit-win',
        phase: 'exit',
        branch: 'win',
        speaker: '老 Ray',
        speakerId: 'oldRay',
        variant: 'oldRay',
        pose: 'corridor_lean',
        line: '（后台结算窗口外，老 Ray 看着你兑出整整 $156,000 筹码单，却低声按住你的手腕）今晚净赚十万六千刀，分完股你个人落袋七万四，漂亮极了。但老头子多句嘴——刚才 RFID 把你的底牌策略全网直播了四个钟头，以后线上线下到处都会有人拿放大镜针对你。还有，离那个叫 Victor 的私局远一点。',
        choices: [
          {
            label: '放心 Ray 叔 分红明天一早转您账上 我有分寸',
            reply: '您的 15% 连本带利两万三千四百刀明早准时到账。Victor 那边我心里有杆秤，不会乱来。',
            speakerReply: '唉，但愿你真听进去了。今晚你是全大道最风光的年轻人，早点回 19 楼歇着吧。',
            effects: { dannyBond: 1 }
          },
          {
            label: '底牌曝光了改一套平衡线就是 谁针对谁还不一定',
            reply: '他们研究的是今晚这套抓头策略，下周我换一套混合频率，照样拿他们开刀。',
            speakerReply: '年轻气盛啊……记住，牌桌外头的人心可没软件那么讲规矩。',
            effects: { coldness: 2 }
          }
        ]
      },
      {
        id: '2-3-exit-bust',
        phase: 'exit',
        branch: 'bust',
        speaker: 'Tony Lin',
        speakerId: 'llin',
        variant: 'TonyLin',
        pose: 'corridor_lean',
        line: '抓头现金桌波动本来就大，头一回顶着四万观众的弹幕和摇臂镜头难免手紧，喝瓶水再来一轮！'
      }
    ],
    phoneEvents: [
      {
        id: 'pe-2-3-danny-tv',
        trigger: 'hand_shuffle',
        minHand: 3,
        from: 'Danny',
        preview: '阿Ken把茶餐厅大电视切你直播间了！！弹幕全在刷查士丁尼！！',
        attachment: {
          type: 'photo',
          src: 'assets/photos/danny_stream_tv.jpg',
          alt: '墙上大屏幕正播放 Strip Live 直播桌胜率条与 Justinian 特写镜头'
        },
        turns: [
          {
            id: 'root',
            beats: [
              '帅炸了兄弟！！十五分钟延迟刚播到你拿两对连抠烨哥三条街价值那把！',
              '英文解说席那俩老哥嗓子都喊劈叉了 全场弹幕都在刷皇帝登基！！',
              '对了 坐你斜对面穿定制马甲那个Victor眼神贼滑头 别吃他灌的迷魂汤'
            ],
            choices: [
              {
                label: '看着呢 他刚在桌上约我去比佛利私局 我先集中精力收锅',
                sendText: '他刚在桌上递话约我去比佛利半山局 我没松口 先把今晚十万刀利润锁死再说',
                replyBeats: [
                  '千万别搭理那种山顶局！！安心在镜头底下收老板的钱！'
                ],
                effects: { dannyBond: 2 },
                endChat: true
              },
              {
                label: '弹幕看着挺热闹 等下播给你分 10% 大红包',
                sendText: '你那10%股份今晚估计能翻两倍 下播直接Zelle转你',
                replyBeats: [
                  '哈哈哈抱紧查士丁尼大腿！稳着打！'
                ],
                effects: { dannyBond: 1 },
                endChat: true
              }
            ]
          }
        ]
      },
      {
        id: 'pe-2-3-mirage',
        trigger: 'night_return',
        from: 'Mirage 戒网瘾五排群',
        preview: '阿杰：十万美金底池连眼睛都不眨一下？？这是我认识的那个Justin吗！！',
        turns: [
          {
            id: 'root',
            beats: [
              '阿杰：卧槽刚看完YouTube回放 一把牌推十万美金出去手都不抖一下？？',
              '老周：九个月前被SVP一封邮件踢出Okta 今晚在拉斯维加斯聚光灯下当皇帝 小说都不敢这么编！'
            ],
            choices: [
              {
                label: '下礼拜回南加请全群吃顶级和牛 不限量',
                sendText: '分完股刚结完账 下月回加州请全群吃和牛烧肉 随便点',
                replyBeats: [
                  '阿杰：义父受我一拜！！我现在就把外包周报扔一边先研究菜单！'
                ],
                effects: { dannyBond: 1 },
                endChat: true
              },
              {
                label: '镜头前装淡定罢了 手心全是汗 回头群里发红包',
                sendText: '桌上七成是我自己的血汗钱 镜头前强装镇定罢了 回头发大红包',
                replyBeats: [
                  '老周：装得太像了 全场都被你镇住了！'
                ],
                effects: { dannyBond: 2 },
                endChat: true
              }
            ]
          }
        ]
      }
    ],
    tableMilestones: {
      arrival: ['顶棚摇臂滑过绿毡，RFID 胜率条跳出「JUSTINIAN · VPIP 26%」，解说席高呼神秘线上魔王真人亮相！'],
      midGame: ['强制抓头让底池死钱翻倍，你在四万在线观众注视下连续精准打薄价值，筹码柱节节攀升！'],
      bubble: ['Victor 笑着将一摞高额筹码送进你的底池，暗地里抛出了穆赫兰道半山私宅的香槟邀约。'],
      headsUp: ['单晚横扫 +$106,000 下播！然而 RFID 底牌全网公开后的几周里，线上围猎让你的资金从十万高点回撤至 $71,140——山顶那扇免抽水的门开始变得无比诱人。']
    },
    winFinale: {
      eyebrow: 'STRIP LIVE · $106,000 NIGHT & RFID FALLOUT',
      title: '一夜成名的聚光灯，与悄悄收紧的围猎网',
      body: '那一晚你在全球观众面前轰下 +$106,000，凌晨三点十九楼制冰机旁与 Sora 的夜聊更让你以为找到了唯一懂你孤独的同类。然而成名的代价接踵而至：整晚 RFID 底牌录像被全网拆解，回到线上后到处是专门针对你的冷僻线与选桌围猎，资金一路回撤到 $71,140。就在此刻，Sora 发来了穆赫兰道门禁密码 `0819`。'
    },
    bustFinale: {
      eyebrow: 'STRIP LIVE · STUDIO HEAT',
      title: '聚光灯与抓头深水区的震荡',
      body: '在带抓头的两百倍深水直播桌上，急于向镜头证明自己反而容易给老手送出破绽。'
    }
  },

  // =========================================================================
  // 3-1: Mulholland Half-Hill Warmup Probe (+$14,000 Honey Pot & Garage Fight)
  // =========================================================================
  '3-1': {
    clock: { time: '23:20', date: '7月18日 星期六', bat: 58, carrier: 'AT&T 1格' },
    dateTag: '七月雾夜 · 比佛利半山客厅试探局',
    venue: 'Mulholland Dr 半山私宅 · 黄铜机械发牌臂暖场桌',
    sceneId: 'beverly_mansion_amber',
    tableTheme: 'beverly_private',
    broadcast: false,
    roomCaption: '落地玻璃窗外是整片洛杉矶盆地的碎钻灯海。桌心没有荷官，只有一台精密黄铜机械臂吐出真随机的五十二张纸牌。',
    leaveLabel: '接过气泡水，在 Marcus 与 Victor 之间落座 →',
    lockNotifs: [
      { app: 'safari', title: '门禁备忘', time: '23:05', body: 'Mulholland Gate #0819 · 试探买入 $5,000（总资金 $71,140）' },
      { app: 'msg', title: 'Danny', time: '23:12', body: '定位怎么开上比佛利半山了？？你真去 Victor 的私局了？！', contact: 'Danny' }
    ],
    introMessages: [],
    outroMessages: [],
    inPersonBeats: [
      {
        id: '3-1-arrive-sora',
        phase: 'arrival',
        speaker: 'Sora',
        speakerId: 'Sora',
        variant: 'soraCamera',
        pose: 'corridor_lean',
        line: '（穿着剪裁利落的米黑针织长裙站在露台门边，把一杯冰镇苏打递到你手心）山道起雾不好开吧？今晚我不上桌，就在露台吹风看你打——右手边那个华尔街退下来的 Marcus 喜欢在前位平跟装死，你留个心眼。',
        choices: [
          {
            label: '连主场客人的底细都透给我 不怕 Victor 怪你？',
            reply: '你这算胳膊肘往外拐给我递情报了，不怕里头主人不高兴？',
            speakerReply: '我只是负责帮朋友组个热闹局，谁赢走筹码我可不管。去坐吧。',
            effects: { soraWarmth: 2 }
          },
          {
            label: '前位平跟装死？正好拿他测测这台机械臂的成色',
            reply: '多谢提醒，只要机械臂发的是真随机牌，双人配合的漏洞比单打独斗更大。',
            speakerReply: '还是这么自信……小心香槟喝多了吹风头疼。',
            effects: { coldness: 2, elenaTension: 1 }
          }
        ]
      },
      {
        id: '3-1-mid-marcus',
        phase: 'mid',
        speaker: 'Marcus',
        speakerId: 'marcusTrap',
        variant: 'Marcus',
        pose: 'sitting',
        line: '（右手食指在黑色高额筹码顶上轻轻摩挲了两下，停顿整整四秒后平跟入池；紧接着左手边的 Victor 立刻抓起一摞筹码重注挤压！）年轻人别紧张，半山客厅没摄像头也没裁判读秒，跟不跟随意。',
        choices: [
          {
            label: '看破四秒停顿暗号 握紧 A♦Q♣ 平跟设伏反杀！',
            reply: '你心底冷笑一声——一前一后双人轻挤压的把戏跟老 Ray 说的一模一样。你故意示弱平跟，等翻出顶两对把他们连根拔起！',
            speakerReply: '（摊牌输掉大锅后脸色微变，随即挤出一丝干笑）呵……线上打出来的反应确实快。',
            effects: { coldness: 2 }
          },
          {
            label: '不动声色收下底池 假装纯粹是撞上了好牌',
            reply: '你把赢来的筹码慢条斯理码齐，嘴上只淡淡说了句「手气好，刚好翻出两对」。',
            speakerReply: '（与对面的 Victor 交换了一个极隐蔽的眼神）Justinian 先生太谦虚了。',
            effects: { coldness: 1, elenaTension: 1 }
          }
        ]
      },
      {
        id: '3-1-exit-win',
        phase: 'exit',
        branch: 'win',
        speaker: 'Victor',
        speakerId: 'victorTrap',
        variant: 'Victor',
        pose: 'corridor_lean',
        line: '（送你到玄关时笑着鼓掌，替你拉开车门）痛快！头一回来半山客厅就干净利落赢走一万四千美金！今晚二楼只是小打小闹的暖场局，下周六晚地下一层恒温玻璃房开真正的闭门大局，八万五封顶托管，敢不敢来拿把大的？',
        choices: [
          {
            label: '既然已经看透你们双人挤压的破绽 八万五就是白送上门的提款机',
            reply: '（看着卡里涨回 $85,140 的数字，你笃定自己已经摸透了这伙人的全部底牌）下周六把位置给我留好，我准时到。',
            speakerReply: '爽快！下周六晚十二点，还是老密码 0819！',
            effects: { coldness: 2, elenaTension: 1 }
          },
          {
            label: '回去看看下周赛程 有空就上来坐坐',
            reply: '今晚多谢招待，下周六看我手头安排再定。',
            speakerReply: '哈哈，1 号主位我让人一直给你空着，下周见 Justinian！',
            effects: { coldness: 1 }
          }
        ]
      },
      {
        id: '3-1-exit-bust',
        phase: 'exit',
        branch: 'bust',
        speaker: 'Sora',
        speakerId: 'Sora',
        variant: 'soraCamera',
        pose: 'corridor_lean',
        line: '山顶雾重，刚才 Marcus 和 Victor 一唱一和夹击你那两把太凶了，先看清他停顿四秒的习惯再回来收拾他们。'
      }
    ],
    phoneEvents: [
      {
        id: 'pe-3-1-danny-gate',
        trigger: 'room_quiet',
        from: 'Danny',
        preview: '老子开车跟到山脚岗亭被保安拦下了！！赶紧给我出来！！',
        attachment: {
          type: 'photo',
          src: 'assets/photos/beverly_dark_ridge_gate.jpg',
          alt: '浓雾笼罩下的比佛利山脊私宅黑色铸铁大门'
        },
        turns: [
          {
            id: 'root',
            beats: [
              'Justin 你是不是疯了？！',
              '线上被针对回撤两万刀很正常 哪有跑来没监控的半山私宅找补的道理！！',
              '我到山脚岗亭被保安拦住了 你现在立刻给我端着筹码出来！'
            ],
            choices: [
              {
                label: '别在岗亭闹笑话 我已经看穿Marcus四秒摸码暗号了 稳赢的局',
                sendText: '你快回去！这帮人水平菜得可怜 Marcus平跟前摸黑码停四秒的破绽全让我抓死了 我赢完这圈就下山',
                replyBeats: [
                  '人家华尔街混出来的老狐狸会白白露四秒破绽给你抓？！你醒醒吧！！'
                ],
                effects: { coldness: 2 },
                endChat: true
              },
              {
                label: '只带了五千刀探路 十二点半准时下山回阿罕布拉跟你细说',
                sendText: '放心我只拿了五千刀上桌 已经水上快一万了 十二点半准时下山回屋聊',
                replyBeats: [
                  '……我在合租屋车库等你 少一分钟下山我跟你没完！'
                ],
                effects: { dannyBond: 1, coldness: 1 },
                endChat: true
              }
            ]
          }
        ]
      },
      {
        id: 'pe-3-1-oldray-night',
        trigger: 'night_return',
        from: '老 Ray',
        preview: '听说你今晚从半山赢了一万四全身而退？听我一句劝……',
        turns: [
          {
            id: 'root',
            beats: [
              '刚听圈里人传了一嘴 说你在穆赫兰道赢了一万四千刀下来',
              'Justin 听老头子最后一句劝：第一晚让你看穿的那点小动作 就是钓大鱼用的甜饵 到此为止吧'
            ],
            choices: [
              {
                label: '机械臂是真随机的 他们的频率漏洞也是实打实的 我心里有数',
                sendText: '谢Ray叔挂念 那台机械臂我验过牌序完全随机 他们就是单纯低估了我的复盘能力',
                replyBeats: [
                  '……唉 话已至此 老头子言尽于此了'
                ],
                effects: { coldness: 2 },
                endChat: true
              },
              {
                label: '今晚只是去探探虚实 赚够已经收手回屋了',
                sendText: '今晚只拿了五千刀探路 赚够已经下山了 您老放心早点歇着',
                replyBeats: [
                  '但愿你下周真刹得住车 晚安'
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
      arrival: ['黄铜机械臂安静吐出底牌，半山玻璃客厅里香槟杯轻碰，没有裁判也没有摄像头。'],
      midGame: ['第 2 手牌，你敏锐捕捉到 Marcus 摸黑码停顿四秒后 Victor 的协同轻挤压，用 A♦Q♣ 顶两对漂亮反杀！'],
      bubble: ['筹码翻倍水上 +$14,000，整张桌子仿佛都在你的计算掌控之中，总资金回升至 $85,140。'],
      headsUp: ['带着一万四千刀战利品下山回到阿罕布拉车库，你与苦苦阻拦你再赴下周地下局的 Danny 爆发了七年来最激烈的一场争吵。']
    },
    winFinale: {
      eyebrow: 'MULHOLLAND · $14,000 BAIT & GARAGE RIFT',
      title: '自以为看穿全局的甜饵，与车库雨夜的决裂',
      body: '赢走 $14,000 让你的账户回到 $85,140，更让你坚信自己已经彻底算透了 Marcus 与 Victor 的双人把戏。回到阿罕布拉车库，Danny 堵在车前求你别去下周六的地下室，你却冷冷甩出一句「你一辈子困在 $1/$3 小池子里，根本不懂高额桌的期望」。门摔上的那一刻，通往地下玻璃房的陷阱彻底合拢。'
    },
    bustFinale: {
      eyebrow: 'MULHOLLAND · FIRST CHILL',
      title: '半山迷雾里的夹击寒意',
      body: '在两人的前后挤压中吃了一次闷亏，盯紧右手边摸黑码停顿四秒的破绽才能全身而退。'
    }
  },

  // =========================================================================
  // 3-2: Oak Haven Underground Vault — 3-Way Dead-Card Collusion Wipeout ($140 Left)
  // =========================================================================
  '3-2': {
    clock: { time: '00:15', date: '7月25日 星期六', bat: 41, carrier: '无服务' },
    dateTag: '七月暴雨夜 · Oak Haven 地下玻璃房与 204 室归零',
    venue: 'Oak Haven 地下恒温玻璃厅 → El Monte 汽车旅馆 204 室',
    sceneId: 'beverly_basement_cold',
    tableTheme: 'beverly_private_cold',
    broadcast: false,
    roomCaption: '螺旋楼梯通向山腹冷白无影灯下的灰黑牌桌。八万五千美金托管电汇已锁死，Chase 活期仅余 $140.00，手机屏幕左上角跳成「无服务」。',
    leaveLabel: '推开冰冷玻璃门，坐进已锁死筹码的 1 号位 →',
    lockNotifs: [
      { app: 'mail', title: 'Chase Wire Completed', time: '23:52', body: 'Oak Haven Escrow 电汇 -$85,000.00 已完成 · 账户仅余 $140.00' },
      { app: 'msg', title: 'Danny（未送达缓存）', time: '23:48', body: '背后庄家叫 Elena！！三个人互通死张做局，千万别下楼！！', contact: 'Danny' }
    ],
    introMessages: [],
    outroMessages: [],
    inPersonBeats: [
      {
        id: '3-2-arrive-marcus',
        phase: 'arrival',
        speaker: 'Marcus',
        speakerId: 'marcusTrap',
        variant: 'Marcus',
        pose: 'sitting',
        line: '准时啊 Justinian。手机按规矩锁进屏蔽匣，八万五千美金深筹已经码在 1 号位——机械臂双牌靴当面拆封洗牌，今晚没有换牌也没有冷靴，百分百真随机，打满这轮才开闸结账。',
        choices: [
          {
            label: '只要牌是真随机 谁吃谁还不一定',
            reply: '你拉开皮椅坐下，指尖触到微凉的筹码——你还以为今晚依旧是上周那套粗糙的双人挤压。',
            speakerReply: '好胆识，那就开局吧。',
            effects: { coldness: 1 }
          },
          {
            label: '庄席 2 号位空着是在等谁？',
            reply: '你扫了一眼左手边空着的 2 号主庄位，后背莫名漫起一丝寒意。',
            speakerReply: '正主刚核完托管水单，这不就下来了。',
            effects: { elenaTension: 1 }
          }
        ]
      },
      {
        id: '3-2-mid-elena-reveal',
        phase: 'mid',
        speaker: 'Elena',
        speakerId: 'elenaTrap',
        variant: 'elenaTrap',
        pose: 'trap_watch',
        line: '（玻璃门滑开，管家躬身唤了一声「Elena 小姐」。熟悉的侧分黑长卷发褪去了摄影师的温和，一袭黑曜石剪裁西装落座在你左手边 2 号庄位）别用那种眼神看我，Justin。在 Horseshoe 走廊借插座、举着 T2 拍花絮的是 Sora；坐在这张桌子上做资金盘清算的，叫 Elena。',
        choices: [
          {
            label: '所以连 19 楼制冰机旁说的失眠 全是你写好的杀猪台本？',
            reply: '你的指节捏得发白，声音压得极低：「从走廊插座到凌晨三点聊焊死的窗户，全是为了今天这八万五千刀？」',
            speakerReply: '失眠是真的，欣赏你的脑子也是真的。但你太信自己算出来的模型了——上周故意让 Marcus 露四秒破绽喂你一万四，你果然连 Danny 的话都听不进去了。',
            effects: { elenaTension: 2 }
          },
          {
            label: '牌盒既然是真随机 你们三个人到底怎么杀我？',
            reply: '你强迫自己稳住呼吸盯紧牌面：「不换牌，你们凭什么笃定能吃光我？」',
            speakerReply: '等你手握自己最引以为傲的防守范围顶端时，自然就明白了。发牌吧。',
            effects: { coldness: 2, elenaTension: 1 }
          }
        ]
      },
      {
        id: '3-2-exit-win',
        phase: 'exit',
        branch: 'win',
        speaker: 'Elena',
        speakerId: 'elenaTrap',
        variant: 'elenaTrap',
        pose: 'corridor_lean',
        line: '（公共牌停在 Q♠ 9♠ 4♦ 2♠ 8♠。你手握 A♠K♠ 顶同花在河牌接下全下——因为按正常范围，她翻前反常冷 4-bet 绝不该有 J♠T♠！然而当 Elena 缓缓翻开 J♠T♠ 黑桃同花顺时，你瞬间全身冰凉：Victor 和 Marcus 早就暗中向她打出了「手里零张黑桃死牌」的暗号，逼着她用唯一一组同花顺专门猎杀你的坚果同花！电梯门合拢前，她停下脚步低声开口）牌盒没做假，杀你的是你们程序员最迷信的完美范围推理。卡里剩下的 $140 够你在山下加箱油——永远别再进没摄像头的房间了，也别再找 Sora 这个号了。',
        choices: [
          {
            label: '不发一言擦过她肩头 走进穆赫兰道的倾盆暴雨',
            reply: '你连看都没再看那扇不锈钢电梯门一眼。雨水瞬间浇透衬衫，手机恢复信号的一秒，Instagram 上的 @sora.35mm 跳出冰冷的「用户不存在 · User not found」。',
            speakerReply: '……再见，Justin。活着爬起来的话，去有阳光的地方打牌吧。',
            effects: { coldness: 2, elenaTension: 1 }
          },
          {
            label: '这一课八万五千刀我认 下次在公开直播桌上连本带利讨回来',
            reply: '你盯着她眼底一闪而过的复杂神色，一字一句开口：「不用躲去空号后面，总有一天在有八台摄像机的公开赛场上，我会亲手赢光你们。」',
            speakerReply: '如果你真能从一百四十块爬回那个高度……我等着你。',
            effects: { dannyBond: 1, soraWarmth: 1 }
          }
        ]
      },
      {
        id: '3-2-exit-bust',
        phase: 'exit',
        branch: 'bust',
        speaker: 'Elena',
        speakerId: 'elenaTrap',
        variant: 'elenaTrap',
        pose: 'corridor_lean',
        line: '筹码清零了，Justin。外头山道雨大，拿着卡里最后那 $140 下山吧，别再回头找这个号码了。'
      }
    ],
    phoneEvents: [
      {
        id: 'pe-3-2-danny-motel',
        trigger: 'night_return',
        from: 'Danny',
        preview: '老子破雅阁刚踩过16万英里下10号高速，El Monte 几号房？开门！！',
        attachment: {
          type: 'photo',
          src: 'assets/photos/accord_odometer_160k.jpg',
          alt: '暴雨夜 10 号高速口老雅阁仪表盘跳上 160,000 英里与副驾热烧鸭饭'
        },
        turns: [
          {
            id: 'root',
            beats: [
              '定位看到了 在10号高速边上那家 $48 一晚的El Monte汽车旅馆是吧',
              '老子这台破雅阁刚踩过十六万英里 顺路买了两盒热烧鸭饭 几号房？'
            ],
            choices: [
              {
                label: '204 室……车库那晚我骂你那么狠 你还过来干嘛',
                sendText: '204室 门外红灯坏掉那间……前天在车库我那么混蛋冲你吼 你别管我了',
                nextId: 'A1',
                replyBeats: [
                  '闭嘴吧你 真兄弟要是在这时候记仇老子还算人吗',
                  '手套箱里揣着我上周赢的三百六十块散钞 加你卡里剩的一百四刚好凑整 $500！'
                ],
                effects: { dannyBond: 3 }
              },
              {
                label: '204 门没锁 我被三人死张污染做局清零了 只剩 $140',
                sendText: '204 门虚掩着 牌没假 是Elena带着那俩货互通黑桃死张把我的A♠K♠顶花杀穿了',
                nextId: 'A1',
                replyBeats: [
                  '操他大爷的……人全须全尾活着出来就行！',
                  '我兜里带了 $360 现金 加上你剩的 $140 正好凑够 $500 种子钱！'
                ],
                effects: { dannyBond: 2 }
              }
            ]
          },
          {
            id: 'A1',
            beats: [
              '听清楚了Justin 不准拿这五百刀去赌一把翻本',
              '回咱阿罕布拉次卧 从两毛五分钱的NL25二十个买入一分一分给我堂堂正正杀回去！'
            ],
            choices: [
              {
                label: '好 从 NL25 二十五刀买入重打地基 再也不进一扇暗门',
                sendText: '我发誓 从NL25二十个买入重砌每一块砖 这辈子只打阳光底下的牌 快进来吧烧鸭凉了',
                replyBeats: [
                  '这就对了 爬上二楼铁梯了 开门！'
                ],
                effects: { dannyBond: 2 },
                endChat: true
              },
              {
                label: '门开了进来吧 这五百刀算我借你的 连本带利自己打回来',
                sendText: '门开了快进来 这三百六十块我记账上 一手一手从底层自己爬回来',
                replyBeats: [
                  '少跟我算利息 先把热饭吃了！'
                ],
                effects: { coldness: 1, dannyBond: 1 },
                endChat: true
              }
            ]
          }
        ]
      },
      {
        id: 'pe-3-2-ajie-rain',
        trigger: 'night_return',
        from: '阿杰',
        preview: '半夜看你突然把群昵称改成一个句号，人还好吗兄弟？',
        turns: [
          {
            id: 'root',
            beats: [
              '刚起夜喂奶 瞅见你凌晨四点在线',
              '前阵子看你在维加斯风光无限 这两周怎么一点动静没了 人还好吧？'
            ],
            choices: [
              {
                label: '摔了个大跟头清零了 准备闭关三个月重头写起',
                sendText: '刚交了人生最贵的一笔八万五千刀学费 不过人没事 准备闭关三个月从底层重练',
                replyBeats: [
                  '卧槽……需要周转几千块随时吱声 哥们外包工资刚发！保重啊Justin！'
                ],
                effects: { dannyBond: 1 },
                endChat: true
              },
              {
                label: '没事 准备闭关打磨一套新模型 出关联系',
                sendText: '没事 闭关三个月重磨基本功 等我出关请你喝酒',
                replyBeats: [
                  '行 随时都在 保重身体！'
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
      arrival: ['地下恒温玻璃房落锁，八万五千美金深筹码在冷白灯光下泛着寒意。'],
      midGame: ['管家一声「Elena 小姐」，将 19 楼走廊那个温柔摄影师的面具彻底撕碎在 2 号庄位上！'],
      bubble: ['公共牌落下四张黑桃 Q♠ 9♠ 4♦ 2♠ 8♠，Victor 与 Marcus 弃牌暗递「零黑桃死张」情报，将底池推成必死牢笼！'],
      headsUp: ['A♠K♠ 坚果同花撞上唯一一组 J♠T♠ 黑桃同花顺！账户归零定格 $140.00，@sora.35mm 化为永久的「用户不存在」——直到 Danny 揣着 $360 散钞和热烧鸭饭敲响 204 室的铁门。']
    },
    winFinale: {
      eyebrow: 'BEVERLY WIPEOUT → MOTEL 204 REBIRTH',
      title: '真随机牌盒里的死张绝杀，与五百美金的重生火种',
      body: '杀掉你的从来不是换牌机关，而是三人互通死张对你完美范围推理的精准围猎。大雨浇透的凌晨四点，El Monte 204 室门外坏掉的霓虹滋滋作响，卡里只剩 $140，点开 @sora.35mm 只有刺眼的「用户不存在」。当被你吼走过的 Danny 拎着热烧鸭饭、拍下凑整 $500 的三百六十块皱巴美钞，所有的虚荣与侥幸终于烧成了灰。'
    },
    bustFinale: {
      eyebrow: 'EL MONTE · $140 ROCK BOTTOM',
      title: '碎掉的幻象与重新接回地面的骄傲',
      body: '带着 $140 走出暴雨夜，从这一刻起，你只信阳光下的裁判与经得起十万手检验的真功夫。'
    }
  }
};
