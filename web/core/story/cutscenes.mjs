// Multi-Shot First-Person 3D Environmental Cutscene Scripts (5-Act · 16-Stage Justinian Grand Slam Edition)
// Protagonist: Justin (Online ID: Justinian — Emperor Justinian).
// Includes English `voEn` lines on beats for seamless Full-Flow English Voiceover synthesis & playback.

// ==================== CHAPTER 1-1: S2, S4, S5, S6, S10 CINEMATIC & EMPTY SHOTS ====================

const CG_1_1_S2_REDLIGHT_SHOTS = [
  {
    id: 'c_1_1_s2_parking',
    painter: 'cg_1_1_parking_rain',
    sceneId: 'sgv_rain_room_to_club',
    city: 'la',
    bgmCue: 'bgm_101_red_light',
    locationTag: '08:13 · 南湾桑尼维尔四号楼露天停车场 · 冷雨',
    caption: '副驾杯架里放着昨晚没喝完的半杯冰美式，冰块早就化成了水。',
    cta: '抓起工牌推门走进雨里 →',
    beats: [
      {
        speaker: 'Justin',
        speakerId: 'hero',
        variant: 'hero',
        pose: 'sitting',
        tag: '手机黑屏扣在副驾上 · 雨刮器慢吞吞刮过玻璃',
        cta: '抓起工牌推门走进雨里 →',
        lines: [
          '雨刮器在挡风玻璃上一下一下刮过去，慢得像某种倒计时。邮件里明明写了“请勿前往办公园区”，右手还是自己摸向了车门把手——大概人总得亲眼看见那盏红灯，才肯相信昨天晚上留在工位上的马克杯真的拿不回来了。'
        ],
        voEn: 'The wipers keep dragging across the glass like a slow countdown. The email clearly said do not come to campus... yet my hand still reaches for the door handle. Guess you have to see that red light yourself before any of it feels real.'
      }
    ]
  },
  {
    id: 'c_1_1_s2_turnstile',
    painter: 'cg_1_1_turnstile_red',
    sceneId: 'sgv_rain_room_to_club',
    city: 'la',
    bgmCue: 'bgm_101_red_light',
    locationTag: '08:17 · 四号楼一楼玻璃大堂翼闸',
    caption: '',
    cta: '转身走回雨里 →',
    beats: [
      {
        speaker: 'Justin',
        speakerId: 'hero',
        variant: 'hero',
        pose: 'corridor_lean',
        tag: '闷红灯连闪两下 · 玻璃门映出淋湿的刘海',
        cta: '转身走回雨里 →',
        lines: [
          '排在前面的男同事刷出清脆的绿灯，冲锋衣下摆带起一点潮湿的雨水味。我把白卡贴上去，红灯；翻过来拿卫衣袖口擦干水珠再贴一次，还是闷声不响的红灯。',
          '玻璃门里头的大堂沙发边站着七八个同样淋湿了肩膀的年轻人，全都低着头滑手机，安静得像凌晨三点的急诊候诊室。白头发老保安走过来，没看我的眼睛，往我手心塞了一张印着 800 离职热线的塑封白卡片。'
        ],
        voEn: 'Green light for the guy ahead of me. I tap my badge—red. Wipe it dry on my hoodie sleeve, tap again—still dead red. Seven or eight wet-shouldered engineers stand by the lobby couches staring at their phones like a hospital waiting room, while an old guard quietly slips an eight-hundred hotline card into my palm.'
      }
    ]
  },
  {
    id: 'c_1_1_s2_rearview',
    painter: 'cg_1_1_campus_rearview',
    sceneId: 'sgv_alley_rain',
    city: 'la',
    bgmCue: 'bgm_101_red_light',
    locationTag: '08:28 · 驶离南湾园区大道',
    caption: '',
    cta: '停靠路边，点亮手机 →',
    beats: [
      {
        speaker: 'Justin',
        speakerId: 'hero',
        variant: 'hero',
        pose: 'sitting',
        tag: '后视镜里的四层玻璃楼被雨雾吞没',
        cta: '停靠路边，点亮手机 →',
        lines: [
          '带着雨水的工牌连着挂绳随手扔进副驾储物格，咔哒一声扣死。拐过第二个红绿灯，后视镜里那栋亮着冷白光的四层玻璃楼，被南湾的雨雾彻底吞没了。'
        ],
        voEn: 'I toss the wet badge into the glove box and snap it shut. Past the second stoplight, that cold four-story glass building vanishes into the rain.'
      }
    ]
  }
];

const CG_1_1_S4_SUNNYVALE_NIGHT_SHOTS = [
  {
    id: 'c_1_1_s4_empty_night',
    painter: 'cg_1_1_sunnyvale_adu_night',
    sceneId: 'ch1_sunnyvale_night_skyline',
    city: 'la',
    bgmCue: 'sfx_101_tinnitus',
    locationTag: '22:40 · 桑尼维尔阳台躺椅 · 望向硅谷夜色天际线',
    caption: '',
    cta: '……',
    beats: [
      {
        speaker: 'Justin',
        speakerId: 'hero',
        variant: 'hero',
        pose: 'sitting',
        tag: '雨停后的南湾冷得像一口洗干净的铁锅',
        cta: '身后门廊忽然响起敲门声 →',
        lines: [
          '雨停以后的南湾冷清得吓人。我就陷在阳台那张折叠躺椅里，盯着矮树丛外零星的车灯，脑子里什么都没想，只剩空调外机停掉之后嗡嗡的耳鸣。'
        ],
        voEn: 'After the rain stops, the Bay Area feels ice-cold and hollow. I just sink into the folding chair on the balcony staring at distant taillights, mind blank, ears ringing in the dark.'
      }
    ]
  },
  {
    id: 'c_1_1_s4_landlord_knock',
    painter: 'cg_1_1_landlord_door',
    sceneId: 'ch1_sunnyvale_night_skyline',
    city: 'la',
    bgmCue: 'off',
    hardCutBgm: true,
    locationTag: '23:05 · 门廊敲门声 · 房东吴太太',
    caption: '',
    cta: '关上门，走回阳台摸起手机 →',
    beats: [
      {
        speaker: '房东吴太太',
        speakerId: 'MrsWu',
        pose: 'corridor_lean',
        tag: '站在湿漉漉的门廊黄灯下攥着钥匙串',
        lines: [
          '小陈？我看你车中午就停路边没动啦。今天电视新闻都在讲你们公司大裁员的事……你那个租约下个月到期，续的话要调到两千九百五喔。',
          '……大晚上的，你怎么连屋里灯都不开啊？不然礼拜天以前跟我讲也可以啦。'
        ],
        voEn: "Justin? I saw your car parked by the curb since noon. The news has been talking about layoffs at your company all day... Your lease is up next month, and renewal goes up to twenty-nine fifty. Why don't you even have a light on in there? Just let me know by Sunday, okay?"
      },
      {
        speaker: 'Justin',
        speakerId: 'hero',
        variant: 'hero',
        pose: 'sitting',
        tag: '扶着半开的木门望向夜街',
        cta: '关上门，走回阳台摸起手机 →',
        lines: [
          '不用等到礼拜天了吴太。下个月我不续了，明天中午前收拾干净，钥匙给您放信箱里。'
        ],
        voEn: "No need to wait till Sunday, Mrs. Wu. I won't be renewing next month. I'll pack up before noon tomorrow and leave the keys in the mailbox."
      }
    ]
  }
];

const CG_1_1_S5_LA_BASIN_SHOTS = [
  {
    id: 'c_1_1_s5_basin_open',
    painter: 'cg_1_1_tejon_la_basin',
    sceneId: 'ch1_alhambra_day_skyline',
    city: 'la',
    bgmCue: 'bgm_102_i5_south_swell',
    locationTag: '15:40 · 翻越葡萄藤山口 · 俯瞰洛杉矶盆地天际线',
    caption: "JUSTINIAN'S CHIPS · 第一幕 · 342 MILES SOUTH",
    cta: '驶下五号公路，拐进阿罕布拉 →',
    beats: [
      {
        speaker: 'Justin',
        speakerId: 'hero',
        variant: 'hero',
        pose: 'sitting',
        tag: '五百公里外的冷雨被甩在干枯山脊背后',
        cta: '驶下五号公路，拐进阿罕布拉 →',
        lines: [
          '爬过海拔四千英尺的最后一道灰黄色山脊，漫无边际的南加州阳光迎面砸在挡风玻璃上。南湾那场冷雨像上辈子的事，整座洛杉矶盆地与远方灰金色的天际线，在棕榈树影里一望无际地铺开。'
        ],
        voEn: 'Cresting the last dry four-thousand-foot ridge of the Grapevine, blinding Southern California sunlight floods the windshield. That cold Bay Area rain feels like another lifetime as the entire Los Angeles basin stretches out below.'
      }
    ]
  }
];

const CG_1_1_S6_SOFA_ARRIVE_SHOTS = [
  {
    id: 'c_1_1_s6_danny_sofa',
    painter: 'cg_1_1_danny_sofa_welcome',
    sceneId: 'ch1_alhambra_day_skyline',
    city: 'la',
    bgmCue: 'bgm_102_i5_south',
    locationTag: '16:30 · 阿罕布拉二楼外廊阳台 · 远眺圣盖博山脉',
    caption: '',
    cta: '在阳台躺椅坐下，掏出手机投简历 →',
    beats: [
      {
        speaker: 'Danny',
        speakerId: 'Danny',
        variant: 'Danny',
        pose: 'corridor_lean',
        tag: '扶着掉漆的二楼铁栏杆，拉开一罐冒白气的冰气泡水递给你',
        cta: '在阳台躺椅坐下，掏出手机投简历 →',
        lines: [
          '真有你的，五个半钟头一脚油门踩到底！主卧让我造得没法下脚，客厅这张灯芯绒大沙发和朝南阳台全归你——被子刚从 Target 抱回来的，十九块九，拆封还噼里啪啦带静电呢。',
          '房租水电半个字别提，住到你拿新包裹为止，实在找不着咱哥俩就趴栏杆上看棕榈树混吃等死！'
        ],
        voEn: "Five and a half hours straight down I-Five—you really floored it! My bedroom's a warzone, so the corduroy couch and this south-facing balcony are all yours—fresh nineteen-dollar quilt straight from Target, static and all. Don't mention a dime about rent. Crash here till you land an offer, or we just watch the palm trees together!"
      }
    ]
  }
];

const PROLOGUE_1_1_S10_SHOTS = [
  {
    id: 'c_1_1_s10_alhambra_empty',
    painter: 'cg_1_1_alhambra_dingbat_night',
    sceneId: 'ch1_alhambra_night_skyline',
    city: 'la',
    bgmCue: 'amb_valley_garage',
    locationTag: '20:20 · 阿罕布拉 Valley Blvd 夜风与一楼卷帘门空镜',
    caption: '',
    cta: '听见身后二楼外廊脚步声 →',
    beats: [
      {
        speaker: 'Justin',
        speakerId: 'hero',
        variant: 'hero',
        pose: 'sitting',
        tag: '山谷大道霓虹微暖 · 铁皮卷帘门缝飘出烤鸭香与洗牌声',
        cta: '听见身后外廊脚步声 →',
        lines: [
          '栏杆外早就换了一座城市。远处山谷大道上烧腊铺和参茸行的繁体霓虹亮着温吞的橘红光，一楼半拉着的铁皮卷帘门缝底下，一阵阵飘上来塑料筹码碰撞的脆响和粤语笑骂。'
        ],
        voEn: 'Beyond the rusted railing is another city altogether. Warm neon signs glow down Valley Boulevard, while plastic chips clatter between bursts of Cantonese laughter under the half-shut garage door downstairs.'
      }
    ]
  },
  {
    id: 'c_1_1_s10_danny_invite',
    painter: 'cg_1_1_danny_sofa_doorway',
    sceneId: 'ch1_alhambra_night_skyline',
    city: 'la',
    bgmCue: 'amb_valley_garage',
    locationTag: '20:25 · 二楼外廊栏杆边',
    caption: '',
    cta: '揣上现钞，跟 Danny 走下外挂铁梯 →',
    beats: [
      {
        speaker: 'Danny',
        speakerId: 'Danny',
        variant: 'Danny',
        pose: 'corridor_lean',
        tag: '趴在铁栏杆上朝一楼漏光的车库门努了努嘴',
        lines: [
          '别在阳台当兵马俑吹冷风了。走，哥带你下楼打两把德州透透气。',
          '就一楼管楼的广东老头周叔，把自家卷帘门车库腾出来拿黑铁票夹绷了张绿毡桌。一块两块盲注不抽水，进门往美心月饼铁盒塞五刀糖水钱，十一点半准点散场。'
        ],
        voEn: "Quit freezing out here like a statue all night. Come on, let's head downstairs and play a few hands of Hold'em. Uncle Joe—the Cantonese building manager on the ground floor—clipped green felt onto a folding table in his garage. One-two blinds, zero rake, five bucks in the mooncake tin for sweet red-bean soup."
      },
      {
        speaker: 'Justin',
        speakerId: 'hero',
        variant: 'hero',
        pose: 'sitting',
        tag: '低头看了一眼黑着的手机屏幕，扶着栏杆起身',
        cta: '揣上现钞，跟 Danny 走下外挂铁梯 →',
        lines: [
          '总比在楼上盯着灰掉的提交按钮强。走吧，下去算两把。'
        ],
        voEn: "Beats staring at greyed-out submit buttons upstairs. Yeah... let's go run some numbers."
      }
    ]
  },
  {
    id: 'c_1_1_s10_garage_enter',
    painter: 'cg_1_1_zhou_garage_table',
    sceneId: 'sgv_rainy_cardroom',
    city: 'la',
    bgmCue: 'bgm_106_garage_felt',
    locationTag: '20:32 · 一楼 1 号卷帘门车库 · 铁票夹绿毡长桌',
    caption: '八只黑铁长尾票夹绷紧深绿绒布，旧海尔小冰箱嗡嗡响着，泡沫箱里油纸包着半只明炉烧鸭。',
    cta: '把手机屏幕朝下扣在桌沿，看第一手底牌 →',
    beats: [
      {
        speaker: '周叔',
        speakerId: 'UncleZhou',
        variant: 'UncleZhou',
        pose: 'corridor_lean',
        tag: '从老花镜上方笑眯眯打量你一眼',
        cta: '把手机屏幕朝下扣在桌沿，看第一手底牌 →',
        lines: [
          '硅谷南下嘅大工程师啊？我哋街坊细局嚟㗎，唔抽水唔赊账，饿咗雪柜顶有明炉烧鸭同陈皮红豆沙。坐稳睇牌啦后生仔！'
        ],
        voEn: '硅谷南下嘅大工程师啊？我哋街坊细局嚟㗎，唔抽水唔赊账，饿咗雪柜顶有明炉烧鸭同陈皮红豆沙。坐稳睇牌啦后生仔！'
      }
    ]
  }
];

export const CUTSCENE_SCRIPTS = {
  cg_1_1_s2_redlight: {
    id: 'cg_1_1_s2_redlight',
    stageId: '1-1',
    phase: 'intro',
    title: '红灯与雨刮器',
    eyebrow: 'SUNNYVALE CAMPUS · 08:14 AM',
    skippable: false,
    shots: CG_1_1_S2_REDLIGHT_SHOTS
  },
  cg_1_1_s4_sunnyvale_night: {
    id: 'cg_1_1_s4_sunnyvale_night',
    stageId: '1-1',
    phase: 'intro',
    title: '空白与敲门声',
    eyebrow: 'SUNNYVALE BACK HOUSE · NIGHT',
    skippable: false,
    shots: CG_1_1_S4_SUNNYVALE_NIGHT_SHOTS
  },
  cg_1_1_s5_la_basin: {
    id: 'cg_1_1_s5_la_basin',
    stageId: '1-1',
    phase: 'intro',
    title: '第一幕 · 南加州',
    eyebrow: 'I-5 SOUTH · TEJON PASS',
    skippable: false,
    shots: CG_1_1_S5_LA_BASIN_SHOTS
  },
  cg_1_1_s6_sofa_arrive: {
    id: 'cg_1_1_s6_sofa_arrive',
    stageId: '1-1',
    phase: 'intro',
    title: '灯芯绒沙发与六十天倒计时',
    eyebrow: 'ALHAMBRA APT 2B · DAY 2',
    skippable: false,
    shots: CG_1_1_S6_SOFA_ARRIVE_SHOTS
  },
  cg_1_1_s10_downstairs: {
    id: 'cg_1_1_s10_downstairs',
    stageId: '1-1',
    phase: 'intro',
    title: '一楼卷帘门',
    eyebrow: 'ALHAMBRA DOWNSTAIRS GARAGE · 20:30',
    skippable: false,
    shots: PROLOGUE_1_1_S10_SHOTS
  },
  prologue_1_1: {
    id: 'prologue_1_1',
    aliasId: 'prologue_1_1',
    stageId: '1-1',
    phase: 'intro',
    title: '第一幕 · 一楼卷帘门',
    eyebrow: 'SUNNYVALE → ALHAMBRA',
    skippable: false,
    shots: PROLOGUE_1_1_S10_SHOTS
  },
  stage_1_1_intro: {
    id: 'stage_1_1_intro',
    stageId: '1-1',
    phase: 'intro',
    title: '第一幕 · 一楼卷帘门',
    eyebrow: 'SUNNYVALE → ALHAMBRA',
    skippable: false,
    shots: PROLOGUE_1_1_S10_SHOTS
  },
  stage_1_1_outro: {
    id: 'stage_1_1_outro',
    stageId: '1-1',
    phase: 'exit',
    title: '十一点半 · 落锁的卷帘门',
    eyebrow: 'ALHAMBRA GARAGE · 23:30 · LATE NIGHT',
    skippable: false,
    shots: [
      {
        id: 'c_1_1_out_1',
        painter: 'cg_1_1_alhambra_dingbat_night',
        sceneId: 'sgv_alley_rain',
        city: 'la',
        bgmCue: 'amb_valley_garage',
        locationTag: '23:30 · 一楼车库外挂铁梯口',
        caption: '周叔准点拉下铁皮卷帘门扣死锁舌，二楼外廊安静得只剩山谷大道吹来的晚风。',
        cta: '走上铁梯回屋，开启下一章 →',
        beats: [
          {
            speaker: 'Danny',
            speakerId: 'Danny',
            pose: 'corridor_lean',
            tag: '抛给你一罐冰镇王老吉，拉环噗嗤冒出一丝白气',
            lines: [
              '说真的，五十二张明牌摊在桌面上算赔率，是不是比窝在二楼沙发上刷邮箱等自动拒信痛快一万倍？'
            ],
            voEn: 'Tell me the truth—running the odds on fifty-two open cards feels a hell of a lot cleaner than refreshing Workday for auto-rejections, right?'
          },
          {
            speaker: 'Justin',
            speakerId: 'hero',
            pose: 'sitting',
            tag: '摩挲着卫衣兜里还带体温的纸钞与手机边缘',
            cta: '走上铁梯回屋，开启下一章 →',
            lines: [
              '没有黑箱配额，也没有签证单选框。只要底池赔率算得比对面准，这张桌子当场认账。'
            ],
            voEn: 'No black-box quotas, no visa checkboxes. Price the pot cleaner than the seat across from you, and the felt settles on the spot.'
          }
        ]
      }
    ]
  },

  // ==================== 1-2: 《黄筹码》 · 夏蕙 CASH ONLY → 亚述城墙 → 240 桌修罗场 → 顶层露台 ====================
  cg_1_2_s3_savoy_cash_only: {
    id: 'cg_1_2_s3_savoy_cash_only',
    stageId: '1-2',
    phase: 'intro',
    title: '夏蕙海南鸡饭 · 只收现金',
    eyebrow: 'SATURDAY 12:25 PM · SAVOY KITCHEN · VALLEY BLVD',
    skippable: false,
    shots: [
      {
        id: 'c_1_2_savoy_1',
        painter: 'cg_1_2_savoy_noon',
        sceneId: 'ch1_2_savoy_noon',
        city: 'la',
        bgmCue: 'bgm_121_valley_sun',
        stemStage: 0,
        locationTag: '12:25 · 阿罕布拉山谷大道 · 夏蕙西餐靠窗木桌',
        caption: '正午刺眼的白光穿过贴着黄色告示牌的玻璃窗，白斩鸡配姜葱蓉、甜辣酱与黑豉油三小碟摆在桌心。',
        cta: '接过红色会员卡，等服务员递账单 →',
        beats: [
          {
            speaker: 'Danny',
            speakerId: 'Danny',
            variant: 'Danny',
            pose: 'corridor_lean',
            tag: '把一张磨毛边的暗红塑料卡啪地拍在油光桌面上',
            cta: '看一眼墙上的黄色告示，等服务员放账单 →',
            lines: [
              '周叔一楼车库那几个老街坊哪经得起你拿精算师路子刮！下午哥带你顺五号公路往南开七英里，去东边的 Commerce——全加州最大的德州扑克工厂，大堂里连一台老虎机都没有，两百四十张绿毡牌桌一眼望不到头！',
              '三点整刚好有一场四百刀周末深筹赛，外圈免佣百家乐赢红了眼的老板端着整架纯白百元大码往牌桌冲，那才叫遍地黄金！'
            ],
            voEn: "Uncle Joe's garage regulars never stood a chance against your math! This afternoon we're driving seven miles down I-Five to Commerce—the biggest cardroom on earth. Zero slot machines in the building, just two hundred and forty green-felt tables as far as you can see."
          }
        ]
      },
      {
        id: 'c_1_2_savoy_2',
        painter: 'cg_1_2_savoy_noon',
        sceneId: 'ch1_2_savoy_noon',
        city: 'la',
        eyebrow: 'SATURDAY 12:48 PM · SAVOY KITCHEN · CASH ONLY',
        bgmCue: 'bgm_121_valley_sun',
        stemStage: 2,
        locationTag: '12:48 · 结账手写单 $28.50 · 玻璃窗贴着「CASH ONLY」',
        caption: '服务员拿圆珠笔敲了敲墙上晒褪色的只收现金黄纸牌，Danny 翻遍卫衣口袋，指节一点点僵住了。',
        cta: '抽出两张二十美金替他结清，一块回公寓 →',
        beats: [
          {
            speaker: 'Danny',
            speakerId: 'Danny',
            variant: 'Danny',
            pose: 'sitting',
            tag: '攥着一张皱巴巴的五块纸币，手机银行余额停在 $18.40',
            lines: [
              '……操，我以为冲锋衣内兜还有两张二十的。不瞒你说廷哥，这礼拜看你在楼下连赢九场，我心里痒痒，夜里自己偷溜去 Commerce 打了四趟五块五，散场还在门口百家乐追了两手龙七……',
              '手风背到太平洋底去了，连下礼拜二一号房东自动扣整套房租的支票账户，都让我刮空小半截了。'
            ],
            voEn: "Damn... I swore I had two twenties in my jacket. Look, truth is, watching you win nine straight nights downstairs got in my head. I snuck over to Commerce four nights this week for five-five cash and chased Dragon Seven at baccarat... wiped out half the checking account before rent auto-debits on the first."
          },
          {
            speaker: 'Justin',
            speakerId: 'hero',
            variant: 'hero',
            pose: 'sitting',
            tag: '不动声色抽出两张二十美金压在手写单底下',
            cta: '结完账回阿罕布拉阳台，打开手机 →',
            lines: [
              '先把鸡饭趁热吃完，这顿我请。回公寓拿件外套再出发。'
            ],
            voEn: "Finish your chicken rice while it's warm—lunch is on me. Let's swing back to the apartment first."
          }
        ]
      }
    ]
  },

  cg_1_2_s5_citadel_drive: {
    id: 'cg_1_2_s5_citadel_drive',
    stageId: '1-2',
    phase: 'intro',
    title: '五号公路 · 亚述王宫城墙与洛城牌桌地图',
    eyebrow: 'SATURDAY 14:18 · I-710 TO I-5 SOUTH · TELEGRAPH RD',
    skippable: false,
    shots: [
      {
        id: 'c_1_2_citadel_1',
        painter: 'cg_1_2_citadel_drive',
        sceneId: 'ch1_2_citadel_drive',
        city: 'la',
        bgmCue: 'bgm_122_commerce_pulse',
        locationTag: '14:18 · I-5 South · 掠过 Citadel 巴比伦带翼公牛浮雕城墙',
        caption: '旧轮胎厂改建的半英里米黄色古亚述王宫城墙在左窗外疾驰而过，前方绿底高速牌标出 Exit 130 · Telegraph Rd / Commerce。',
        cta: '下匝道泊车，推开 Commerce 大门 →',
        beats: [
          {
            speaker: 'Danny',
            speakerId: 'Danny',
            variant: 'Danny',
            pose: 'corridor_lean',
            tag: '单手搭着方向盘打转向灯并进 Telegraph Rd 出口匝道',
            cta: '下匝道泊车，推开 Commerce 大门 →',
            lines: [
              '看见左边那排古巴比伦带翅膀的神兽大城墙没？每次顺五号公路下 Telegraph 出口看见这堵墙，我都觉得像开车进古罗马斗兽场！',
              '刚在阳台上你转那一千四百五真救了哥哥老命。从今天下午起，南边的 Gardena、贝尔花园的 Bicycle、还有眼前这座两百四十桌的 Commerce——整条洛杉矶高速走廊的黄筹码牌桌，全归你的算盘了！'
            ],
            voEn: "See those giant Assyrian palace walls flying past the window? Every time I take the Telegraph Road exit off I-Five, it feels like pulling up to the Colosseum. Thanks again for covering half the rent—starting today, Gardena, the Bike, and all two hundred forty tables at Commerce are yours for the taking!"
          }
        ]
      },
      {
        id: 'c_1_2_commerce_floor',
        painter: 'cg_1_2_commerce_floor',
        sceneId: 'ch1_2_commerce_floor',
        city: 'la',
        eyebrow: 'SATURDAY 14:42 · THE COMMERCE CASINO · MAIN POKER FLOOR',
        bgmCue: 'bgm_122_commerce_pulse',
        stemStage: 1,
        locationTag: '14:42 · 两百四十桌绿毡牌海 · $400 DEEPSTACK 倒计时',
        caption: '沉重的黄铜大门在身后合拢，两百四十张绿毡牌桌在暖黄吊灯下铺向视界尽头，洗牌声与塑料筹码碰撞声汇成一片低沉的海潮。',
        cta: '坐进牌海，开启二十一天洛城横扫 →',
        beats: [
          {
            speaker: 'Justin',
            speakerId: 'hero',
            variant: 'hero',
            pose: 'sitting',
            tag: '把第一架明黄 $5 与纯白 $100 筹码轻轻放上绿毡',
            cta: '坐进牌海，开启二十一天洛城横扫 →',
            lines: [
              '没有老虎机刺耳的电子铃声，只有筹码翻飞的清脆声响和头顶跳动的盲注钟。深吸一口气——从南区 Gardena 到贝尔花园再到眼前这座大厅，二十一天，看看这套模型能在这片牌海里走多远。'
            ],
            voEn: 'No slot machines—just two hundred forty green-felt tables humming under warm chandeliers. From Gardena to the Bike to this floor, twenty-one days starts right here.'
          }
        ]
      }
    ]
  },

  stage_1_2_intro: {
    id: 'stage_1_2_intro',
    stageId: '1-2',
    phase: 'intro',
    title: '深码夜 · 一楼卷帘门再开台',
    eyebrow: 'FRIDAY 21:10 · S CHAPEL AVE · $2/$5 DEEP GARAGE',
    skippable: false,
    shots: [
      {
        id: 'c_1_2_in_1',
        painter: 'cg_1_1_zhou_garage_table',
        sceneId: 'sgv_rainy_cardroom',
        city: 'la',
        bgmCue: 'bgm_106_garage_felt',
        locationTag: '21:10 · 阿罕布拉一楼卷帘门车库 · 周五深码局',
        caption: '旧海尔小冰箱嗡嗡低鸣，绿绒布长桌上换成了沉甸甸的五刀红码与百元黑方牌，烧腊陈叔面前高高垒着两千多美金深码。',
        cta: '拉开塑料凳坐进深水区，看第一手底牌 →',
        beats: [
          {
            speaker: '周叔',
            speakerId: 'UncleZhou',
            variant: 'UncleZhou',
            pose: 'corridor_lean',
            tag: '把一碟热腾腾的卤水鸭胗搁在桌角，擦了擦老花镜',
            lines: [
              '阿廷落嚟啦？今晚礼拜五街坊深码夜，盲注升到两蚊五蚊，无封顶买入。陈叔今日烧腊铺出咗两炉大单，面前堆咗两千几蚊深码等你嚟拆招啊！'
            ],
            voEn: '阿廷落嚟啦？今晚礼拜五街坊深码夜，盲注升到两蚊五蚊，无封顶买入。陈叔今日烧腊铺出咗两炉大单，面前堆咗两千几蚊深码等你嚟拆招啊！'
          },
          {
            speaker: '烧腊陈叔',
            speakerId: 'UncleChen',
            variant: 'UncleZhou',
            pose: 'trap_watch',
            tag: '叼着牙签拍了拍面前两摞厚实的百元塑料方牌',
            cta: '把一千两百刀家底换齐筹码，看第一手底牌 →',
            lines: [
              '后生仔，前几晚一块两块俾你算去几百蚊茶钱，今晚两蚊五蚊深水池，睇下你套硅谷算盘仲灵唔灵！'
            ],
            voEn: '后生仔，前几晚一块两块俾你算去几百蚊茶钱，今晚两蚊五蚊深水池，睇下你套硅谷算盘仲灵唔灵！'
          }
        ]
      }
    ]
  },

  stage_1_2_outro: {
    id: 'stage_1_2_outro',
    stageId: '1-2',
    phase: 'exit',
    title: '凌晨一点五十 · 五号公路尾灯河',
    eyebrow: 'COMMERCE ROOFTOP · 01:50 AM · $16,200 BANKROLL',
    skippable: false,
    shots: [
      {
        id: 'c_1_2_out_1',
        painter: 'cg_1_2_commerce_rooftop',
        sceneId: 'ch1_2_commerce_rooftop',
        city: 'la',
        bgmCue: 'bgm_123_commerce_montage',
        stemStage: 3,
        locationTag: '01:50 · 停车楼顶层水泥护栏 · 俯瞰 I-5 高速红色尾灯长河',
        caption: '连续二十一天辗转洛城三大牌室，推开顶层铁门的一刻，夜风瞬间吹散一身筹码味，脚下五号公路的车灯像一条滚烫的红河奔向远方。',
        cta: '按住卫衣内袋里厚实的百元信封，掏出手机看一眼时间 →',
        beats: [
          {
            speaker: 'Justin',
            speakerId: 'hero',
            variant: 'hero',
            pose: 'sitting',
            tag: '夜风吹凉发烫的耳根，指腹还留着粘土筹码的涩感',
            cta: '点亮手机清点 $16,200 现钞入袋，开车回阿罕布拉 →',
            lines: [
              '二十一天前从阿罕布拉一楼车库走出来时，兜里只有抵完房租剩下的两千多块救命钱。现在怀里揣着一万六千两百美金站在顶楼吹着五号公路的夜风，我第一次觉得，就算没有工牌，我也能在这座城市堂堂正正活下去。'
            ],
            voEn: 'Twenty-one days ago I walked out of that Alhambra garage with barely two grand left after rent. Standing on the roof tonight above the I-Five taillights with sixteen thousand two hundred dollars in my jacket, it hits me for the first time—badge or no badge, I can make it in this city.'
          }
        ]
      }
    ]
  },

  // ==================== 1-3 ====================
  stage_1_3_intro: {
    id: 'stage_1_3_intro',
    stageId: '1-3',
    phase: 'intro',
    title: '暗室封帝 · ID「Justinian」诞生',
    eyebrow: '02:30 AM · GGPOKER SUNDAY BOUNTY',
    skippable: false,
    shots: [
      {
        id: 'c_1_3_in_1',
        painter: 'cg_sgv_bedroom_desk',
        sceneId: 'sgv_dual_monitor_desk',
        city: 'online',
        locationTag: '02:32 · 次卧双屏终端 · 昵称注册窗',
        caption: '输入框弹出红字提示「Nickname Justin is already taken」。光标闪烁两下，你在末尾敲下 ian 三个字母：Justinian。',
        cta: '确认注册「Justinian」，切入 $525 赏金主桌 →',
        beats: [
          {
            speaker: 'Justin',
            speakerId: 'hero',
            pose: 'sitting',
            tag: '戴上降噪耳机',
            cta: '确认注册「Justinian」，切入 $525 赏金主桌 →',
            lines: [
              '查士丁尼——那个把杂乱无章的旧罗马判例重修成一部铁律法典的皇帝。',
              '今晚起，没有前硅谷失业工程师了，牌桌上只有 Justinian。'
            ],
            voEn: 'Justinian—the emperor who codified chaos into iron law. Starting tonight, the laid-off engineer is gone. At the tables, there is only Justinian.'
          }
        ]
      }
    ]
  },
  stage_1_3_outro: {
    id: 'stage_1_3_outro',
    stageId: '1-3',
    phase: 'exit',
    title: '四个月幽灵神话 · $32,000 远征军',
    eyebrow: 'APRIL → MAY · ROAD TO LAS VEGAS',
    skippable: false,
    shots: [
      {
        id: 'c_1_3_out_1',
        painter: 'cg_vegas_i15_dawn',
        sceneId: 'sgv_alley_rain',
        city: 'online',
        locationTag: '次年五月末 · 阿罕布拉露台破晓',
        caption: '四个月高强度多桌厮杀，Justinian 成了高额论坛人人热议的神秘黑马，实盘账户稳稳停在 $32,000。',
        cta: '收拾行囊，沿 15 号公路北上拉斯维加斯 →',
        beats: [
          {
            speaker: 'Danny',
            speakerId: 'Danny',
            pose: 'corridor_lean',
            tag: '把两箱冰水扔进老雅阁后备箱',
            cta: '收拾行囊，沿 15 号公路北上拉斯维加斯 →',
            lines: [
              '三万两千刀纯利润，油箱加满！走吧查士丁尼陛下，去拉斯维加斯看看世界大赛的金手链到底长什么样！'
            ],
            voEn: 'Thirty-two grand in cold hard bankroll and a full tank of gas. Come on, Emperor Justinian—Vegas is waiting!'
          }
        ]
      }
    ]
  },

  // ==================== 2-1 ====================
  act_2_intro: {
    id: 'act_2_intro',
    stageId: '2-1',
    phase: 'intro',
    title: '第二幕 · 莫哈韦破晓与东走廊插座',
    eyebrow: 'I-15 NORTH · HORSESHOE LAS VEGAS',
    skippable: false,
    shots: [
      {
        id: 'act_2_1_intro_shot_1',
        painter: 'cg_vegas_i15_dawn',
        city: 'vegas',
        locationTag: '05:40 · 15 号州际高速 · 莫哈韦沙漠尽头',
        caption: '穿过戈壁荒原的橘色晨光，拉斯维加斯大道的玻璃酒店群在地平线上次第亮起。',
        beats: [
          {
            speaker: 'Danny',
            speakerId: 'Danny',
            variant: 'Danny_vegas',
            pose: 'sitting',
            tag: '拧开冰美式灌了一口',
            lines: [
              '大半年以前你在山景城车库抱纸箱发呆那会儿，敢想今天揣着三万多刀杀进 WSOP 主赛场吗？'
            ],
            voEn: 'Nine months ago you were sitting in a Mountain View garage with a cardboard box. Now look at us rolling into the World Series with thirty-two grand.'
          },
          {
            speaker: 'Justin',
            speakerId: 'hero',
            variant: 'Hero_vegas',
            pose: 'sitting',
            tag: '平视前方刺破晨雾的金字塔尖顶',
            lines: [
              '三万二在维加斯只够按规矩打几场中额手链赛。没飘的本钱，一场一场啃。'
            ],
            voEn: 'Thirty-two thousand is barely a starter roll on the Strip. No room for ego—we play disciplined, one level at a time.'
          }
        ]
      },
      {
        id: 'act_2_1_intro_shot_2',
        painter: 'wspt_main_hall',
        city: 'vegas',
        locationTag: '11:32 · Horseshoe 会展东走廊 · 墙角插座',
        caption: '冷气像冰窖一样足。手机只剩 18% 电量，你蹲在墙角唯一空着的插座前核对电子检录码，一枚摩根银元在旁边长椅上轻轻一响。',
        cta: '捏好 42 号桌座位卡，进银厅落座 →',
        beats: [
          {
            speaker: '老 Ray',
            speakerId: 'oldRay',
            variant: 'oldRay',
            pose: 'corridor_lean',
            tag: '把一块半新不旧的快充头推过长椅，指尖正翻着那枚 1921 年摩根银元',
            lines: [
              '电量飘红了吧小子？先插我这口，18 号深筹赛还有八分钟截止入座。',
              '记住老头子一句话：线下千人厅冷气足，别光顾着盯屏幕，坐上桌前把帽衫拉链拉严实点，别让旁边老狐狸看穿你推筹码的手速。'
            ],
            voEn: 'Battery flashing red, kid? Use my brick for five minutes—Silver Ballroom closes late reg in eight. Zip up that hoodie once you sit down, and keep your chip motion steady.',
            choices: [
              {
                label: '多谢前辈救场 这五分钟电正好救命 我叫 Justin',
                reply: '太及时了，手机差点关机连座位号都刷不出来。谢谢您，我叫 Justin。',
                speakerReply: '老 Ray。42 号桌正好在我左手边，进银厅再过招。',
                effects: { dannyBond: 1 }
              },
              {
                label: '多谢 亮出检录二维码就够 不耽误您进场',
                reply: '多谢前辈，充两分钟亮出电子检录码就够了。Justin。',
                speakerReply: '手稳心静比啥都强，42 号桌见。',
                effects: { coldness: 1 }
              }
            ]
          }
        ]
      }
    ]
  },
  act_2_1_outro: {
    id: 'act_2_1_outro',
    stageId: '2-1',
    phase: 'exit',
    title: '首冲手链未果 · $38,000 与摩根银元的忠告',
    eyebrow: 'HORSESHOE SILVER HALL · DEEP CASH',
    skippable: false,
    shots: [
      {
        id: 'c_2_1_out_1',
        painter: 'wspt_main_hall',
        city: 'vegas',
        locationTag: '23:40 · Horseshoe 兑奖大厅走廊',
        caption: '打进前四深圈让总资金涨至 $38,000，却在最后关头翻前跑马失利，眼睁睁看着金手链被邻座抱走。',
        cta: '收好奖金，转战 $3,000 六人短桌 →',
        beats: [
          {
            speaker: '老 Ray',
            speakerId: 'oldRay',
            pose: 'corridor_lean',
            tag: '摩挲着掌心的 1921 摩根银元',
            cta: '收好奖金，转战 $3,000 六人短桌 →',
            lines: [
              '锦标赛最后几个人全看老天爷发牌脸色，别往心里去。下周二那场三千刀六人桌技术含量最高，那儿才是你的主场。'
            ],
            voEn: 'Late-stage tournaments come down to coin flips, kid—shake it off. Next Tuesday is the three-thousand six-max. That is where pure skill eats.'
          }
        ]
      }
    ]
  },

  // ==================== 2-2 ====================
  act_2_2_intro: {
    id: 'act_2_2_intro',
    stageId: '2-2',
    phase: 'intro',
    title: '六人短桌刺刀战 · 护栏外的镜头',
    eyebrow: 'WSOP EVENT #41 · $3,000 6-MAX',
    skippable: false,
    shots: [
      {
        id: 'c_2_2_in_1',
        painter: 'wspt_main_hall',
        city: 'vegas',
        locationTag: '16:10 · 焦点副舞台 · 6-Max 护栏外',
        caption: '六人桌挤满了年轻凶悍的线上高手，Sora 端着相机站在护栏斜后方，冲落座的你轻轻点了一下头。',
        cta: '拉开座椅，直面高密度 3-bet 战火 →',
        beats: [
          {
            speaker: 'Justin',
            speakerId: 'hero',
            pose: 'sitting',
            tag: '理齐面前两万起始筹码',
            cta: '拉开座椅，直面高密度 3-bet 战火 →',
            lines: [
              '少三个弃牌位，所有人都在疯狂偷盲。守住带高张阻断牌的防守上沿，谁敢超池硬抢就拿谁祭旗。'
            ],
            voEn: 'Six-handed means three fewer tight seats and nonstop three-bets. Protect the top of my range with blockers and let them hang themselves.'
          }
        ]
      }
    ]
  },
  act_2_2_outro: {
    id: 'act_2_2_outro',
    stageId: '2-2',
    phase: 'exit',
    title: '全网掉马夜 · 三成平价分股集结',
    eyebrow: 'VIRAL 15s CLIP · STRIP LIVESTREAM INVITE',
    skippable: false,
    shots: [
      {
        id: 'c_2_2_out_1',
        painter: 'wspt_main_hall',
        city: 'vegas',
        locationTag: '00:25 · Horseshoe 媒体走廊',
        caption: '「前硅谷码农 = 神秘线上魔王 Justinian」的 15 秒抓鸡切片刷爆全网，Strip 直播制片人 Ryan 当场发出五万刀焦点桌邀约。',
        cta: '回房敲定 30% 分股，备战周日直播夜 →',
        beats: [
          {
            speaker: 'Ryan',
            speakerId: 'RyanHCL',
            pose: 'coach_standing',
            tag: '递上镶金边的演播厅通行卡',
            cta: '回房敲定 30% 分股，备战周日直播夜 →',
            lines: [
              '周日晚五点 Strip 演播厅 $50/$100 抓头桌，五万美金最低锁仓！全美扑克圈都想看 Justinian 在真金白银镜头底下是不是真神！'
            ],
            voEn: 'Sunday five PM, fifty-one-hundred with a rock, fifty-grand minimum buy-in. Every railbird in America wants to see if Justinian is the real deal under studio lights!'
          }
        ]
      }
    ]
  },

  // ==================== 2-3 ====================
  act_2_3_intro: {
    id: 'act_2_3_intro',
    stageId: '2-3',
    phase: 'intro',
    title: '聚光灯中心 · 五万美金锁入铁笼',
    eyebrow: 'STRIP LIVE STUDIO · $50/$100 ON AIR',
    skippable: false,
    shots: [
      {
        id: 'c_2_3_in_1',
        painter: 'wspt_main_hall',
        city: 'vegas',
        locationTag: '16:55 · Strip 演播厅导播走廊',
        caption: '自掏 $35,000 加上老 Ray 15%、Danny 10%、阿 Ken 5% 的 1.0 平价认购，整整五万美金高额泥码摆上 1 号主位。',
        cta: '穿过隔音厚门，坐上 RFID 直播主桌 →',
        beats: [
          {
            speaker: 'Sora',
            speakerId: 'Sora',
            variant: 'soraCamera',
            pose: 'corridor_lean',
            tag: '隔着导播玻璃替你比了个取景手势',
            cta: '穿过隔音厚门，坐上 RFID 直播主桌 →',
            lines: [
              '四号位那个穿定制马甲的老板叫 Victor，今晚专门冲着你的名气来捧场的。灯亮了，去赢漂亮点，Justinian。'
            ],
            voEn: 'Seat four in the bespoke vest is Victor—he came tonight specifically to play pots with you. Red light is on. Make it look effortless, Justinian.'
          }
        ]
      }
    ]
  },
  act_2_3_outro: {
    id: 'act_2_3_outro',
    stageId: '2-3',
    phase: 'exit',
    title: '凌晨三点十四分 · 19 楼制冰机与门禁 0819',
    eyebrow: '03:14 AM · 19F ICE MACHINE & RFID FALLOUT',
    skippable: false,
    shots: [
      {
        id: 'c_2_3_out_1',
        painter: 'wspt_main_hall',
        city: 'vegas',
        locationTag: '03:14 · Horseshoe 19 楼走廊尽头 · 制冰机旁',
        caption: '单晚狂赢 +$106,000 的喧嚣褪去后，19 楼走廊只剩制冰机每隔十分钟哗啦落冰的声响。Sora 赤脚踩在地毯上，递给你一罐冰苏打。',
        cta: '接过冰苏打，走向暗流涌动的盛夏 →',
        beats: [
          {
            speaker: 'Sora',
            speakerId: 'Sora',
            variant: 'soraCamera',
            pose: 'corridor_lean',
            tag: '靠在暖黄壁灯下轻晃苏打罐',
            lines: [
              '内华达所有酒店的窗户都是拿螺丝焊死的，赢再多筹码也像关在金鱼缸里。',
              '下个月回洛杉矶要是被网上的录像研究烦了，来穆赫兰道半山吹吹真风吧——门禁密码是 0819。'
            ],
            voEn: 'Every hotel window in Nevada is bolted shut. Even when you win six figures, you are still breathing recycled air in a glass tank. Next month in LA, if the online sharks wear you down, come up to Mulholland for real night air. Gate code is zero-eight-one-nine.'
          },
          {
            speaker: 'Justin',
            speakerId: 'hero',
            pose: 'corridor_lean',
            tag: '冰凉铝罐贴在发烫的掌心',
            cta: '接过冰苏打，走向暗流涌动的盛夏 →',
            lines: [
              '（果不其然，接下来三周 RFID 底牌录像被全网逐帧拆解，线上针对性围猎让你的资金一路回撤至 $71,140——那串四位数字开始在深夜发烫。）'
            ],
            voEn: 'Three weeks later, every solver group online had dissected my RFID hole cards. Watching my roll bleed down to seventy-one thousand, those four digits started burning in my pocket.'
          }
        ]
      }
    ]
  },

  // ==================== 3-1 ====================
  act_3_intro: {
    id: 'act_3_intro',
    stageId: '3-1',
    phase: 'intro',
    title: '第三幕 · 穆赫兰道铁门与黄铜机械臂',
    eyebrow: 'MULHOLLAND DR · GATE 0819',
    skippable: false,
    shots: [
      {
        id: 'act_3_1_intro_shot_1',
        painter: 'cg_act4_mulholland_gate',
        city: 'beverly',
        locationTag: '23:10 · 比佛利山脊 · 穆赫兰道私宅铁门',
        caption: '浓雾漫过盘山公路，按下 `0819` 后黑色铸铁大门无声滑开。信号跌剩最后一格，客厅中央的黄铜机械发牌臂泛着温润暖光。',
        cta: '带着五千刀试探码，坐进半山暖场局 →',
        beats: [
          {
            speaker: 'Justin',
            speakerId: 'hero',
            variant: 'Hero_beverly',
            pose: 'sitting',
            tag: '拉起手刹熄火',
            cta: '带着五千刀试探码，坐进半山暖场局 →',
            lines: [
              '只拿五千刀探路，牌序只要真随机，他们双人配合漏出的频率破绽只会给我送钱。'
            ],
            voEn: 'Just a five-grand probe. As long as the shuffler is truly random, any clumsy two-man squeeze they run will only feed my stack.'
          }
        ]
      }
    ]
  },
  act_4_intro: {
    id: 'act_4_intro',
    stageId: '3-1',
    phase: 'intro',
    title: '第三幕 · 穆赫兰道铁门与黄铜机械臂',
    eyebrow: 'MULHOLLAND DR · GATE 0819',
    skippable: false,
    shots: [
      {
        id: 'act_4_intro_alias_1',
        painter: 'cg_act4_mulholland_gate',
        city: 'beverly',
        locationTag: '23:10 · 比佛利山脊 · 穆赫兰道私宅铁门',
        caption: '浓雾漫过盘山公路，按下 `0819` 后黑色铸铁大门无声滑开。',
        cta: '坐进半山暖场局 →',
        beats: [
          {
            speaker: 'Justin',
            speakerId: 'hero',
            pose: 'sitting',
            cta: '坐进半山暖场局 →',
            lines: ['只拿五千刀探路，看清虚实随时撤退。'],
            voEn: 'Five thousand on the felt to test the waters. One wrong Tell and I walk.'
          }
        ]
      }
    ]
  },
  act_3_1_outro: {
    id: 'act_3_1_outro',
    stageId: '3-1',
    phase: 'exit',
    title: '阿罕布拉车库争吵 · 骄傲蒙蔽双眼',
    eyebrow: '+$14,000 BAIT · GARAGE FALLOUT',
    skippable: false,
    shots: [
      {
        id: 'c_3_1_out_1',
        painter: 'cg_danny_doorway',
        city: 'la',
        locationTag: '02:50 · 阿罕布拉合租屋车库',
        caption: '赢回 $14,000 让账户涨至 $85,140。暴雨将至的闷热车库里，Danny 死死按住你的车门不让你签下周六的地下室托管单。',
        cta: '摔门回屋，一步踏入下周六的深渊 →',
        beats: [
          {
            speaker: 'Danny',
            speakerId: 'Danny',
            pose: 'corridor_lean',
            tag: '嗓音嘶哑地堵在车头前',
            lines: [
              '你醒醒行不行 Justin？！人家华尔街出来的老油条会蠢到摸四秒黑码白送你一万四？！下周六让你把八万五全锁进托管箱，那是杀猪盘收网啊！！'
            ],
            voEn: 'Wake up, Justin! A Wall Street shark does not accidentally telegraph a four-second tell and hand you fourteen grand! Locking eighty-five thousand in underground escrow next Saturday is an execution!'
          },
          {
            speaker: 'Justin',
            speakerId: 'hero',
            pose: 'corridor_lean',
            tag: '被连日回撤与赢钱亢奋冲昏头脑，冷冷拨开他的手',
            cta: '摔门回屋，一步踏入下周六的深渊 →',
            lines: [
              '牌是我一手一手算出来的！你一辈子缩在一百五和一三小桌里混日子，根本不懂高额桌的期望！让开！'
            ],
            voEn: 'I solved their frequencies myself! You have been stuck grinding one-three small ball your whole life—do not lecture me about high-stakes EV!'
          }
        ]
      }
    ]
  },

  // ==================== 3-2 ====================
  act_3_2_intro: {
    id: 'act_3_2_intro',
    stageId: '3-2',
    phase: 'intro',
    title: '螺旋阶梯之下 · 八万五千刀落锁',
    eyebrow: 'OAK HAVEN VAULT · ESCROW LOCKED',
    skippable: false,
    shots: [
      {
        id: 'c_3_2_in_1',
        painter: 'beverly_underground_cold',
        city: 'beverly',
        locationTag: '00:05 · Oak Haven 地下一层 · 冷白玻璃房',
        caption: '八万五千美金电汇签字落定，Chase 活期仅余 $140.00。手机锁入金属屏蔽匣，玻璃门在身后咔哒落锁。',
        cta: '坐上 1 号位，直面地下室终局 →',
        beats: [
          {
            speaker: 'Justin',
            speakerId: 'hero',
            variant: 'Hero_beverly',
            pose: 'sitting',
            tag: '听见身后电磁锁闭合的轻响',
            cta: '坐上 1 号位，直面地下室终局 →',
            lines: [
              '没有信号，没有退路。打完今晚这一场，拿够本金彻底离开私局。'
            ],
            voEn: 'Zero bars and the vault door is locked. Just survive tonight, double the roll, and never step inside a private game again.'
          }
        ]
      }
    ]
  },
  act_4_crash: {
    id: 'act_4_crash',
    stageId: '3-2',
    phase: 'exit',
    title: '第三幕终局 · 用户不存在与 204 室的烧鸭饭',
    eyebrow: '$140.00 REMAINING · EL MONTE MOTEL 204',
    skippable: false,
    shots: [
      {
        id: 'c_3_2_crash_1',
        painter: 'beverly_underground_cold',
        city: 'beverly',
        locationTag: '03:10 · 穆赫兰道山坡暴雨 → El Monte 204 室',
        caption: 'A♠K♠ 顶同花倒在三人死张互通围猎出的唯一一组 J♠T♠ 同花顺脚下。走出铁门淋进倾盆大雨，点开 @sora.35mm 只剩冰冷的「用户不存在 · User not found」，活期余额定格在 $140.00。',
        beats: [
          {
            speaker: 'Justin',
            speakerId: 'hero',
            pose: 'sitting',
            tag: '浑身湿透坐在 $48 一晚的旅馆床沿',
            lines: [
              '牌盒一分假都没做。我自以为算穿了全世界，其实从头到尾都踩在别人给我画好的格子上，连最真心劝我的兄弟都被我亲手骂走了。'
            ],
            voEn: 'The deck was completely legitimate. I thought I had outsmarted the room, while walking straight into a three-way dead-card noose—and pushing away the only brother who tried to save me.'
          }
        ]
      },
      {
        id: 'c_3_2_crash_2',
        painter: 'cg_danny_doorway',
        city: 'motel',
        locationTag: '04:12 · El Monte 汽车旅馆 204 室铁门前',
        caption: '门外坏掉的红蓝霓虹灯滋滋闪烁。铁楼梯传来急促脚步声——Danny 浑身滴着雨水踹开门，把两盒热烧鸭饭和一沓皱巴巴的 $360 散钞拍在木桌上。',
        cta: '攥紧凑整的 $500 救命本金，重头来过 →',
        beats: [
          {
            speaker: 'Danny',
            speakerId: 'Danny',
            pose: 'corridor_lean',
            tag: '抹了一把脸上的雨水，把热饭推到你面前',
            cta: '攥紧凑整的 $500 救命本金，重头来过 →',
            lines: [
              '不准说对不起，先把烧鸭吃了！你卡里剩一百四，加老子这三百六正好凑够五百美金。',
              '明天滚回阿罕布拉次卧，从二十五刀买入的 NL25 一手一手给我打回来——让那帮杂碎看看什么叫杀不死的查士丁尼！'
            ],
            voEn: 'Not a single word of apology—eat the roast duck while it is hot. Your hundred and forty plus my three-sixty makes an even five hundred bucks. Tomorrow we go home, start at twenty-five-dollar buy-ins, and show the whole world they could not bury Justinian!'
          }
        ]
      }
    ]
  },
  act_3_2_outro: {
    id: 'act_3_2_outro',
    stageId: '3-2',
    phase: 'exit',
    title: '五百美金火种 · 重返阿罕布拉暗室',
    eyebrow: 'FROM $500 · DISCIPLINE REBORN',
    skippable: false,
    shots: [
      {
        id: 'c_3_2_out_1',
        painter: 'cg_sgv_bedroom_desk',
        city: 'motel',
        locationTag: '清晨 06:30 · 重回阿罕布拉次卧书桌',
        caption: '湿外套晾在椅背上，五百美金存入公开线上账户，屏幕切回最基础的 $0.10/$0.25 级别（20 个标准买入）。',
        cta: '按下第一手 NL25 入座键，开启九十天苦修 →',
        beats: [
          {
            speaker: 'Justin',
            speakerId: 'hero',
            pose: 'sitting',
            cta: '按下第一手 NL25 入座键，开启九十天苦修 →',
            lines: [
              '不赌气、不越级、不碰任何暗箱。哪怕一分钱两毛五分钱地攒，我也要亲手把这座塔重修到云端之上。'
            ],
            voEn: 'No tilt, no shot-taking, no backroom shadows. Quarter by quarter, hand by hand, I am rebuilding this tower higher than before.'
          }
        ]
      }
    ]
  },

  // ==================== 4-1 ====================
  act_5_motel: {
    id: 'act_5_motel',
    stageId: '4-1',
    phase: 'intro',
    title: '第四幕 · 十四万手苍穹红线与百万战书',
    eyebrow: '142,800 HANDS · THE JUSTINIAN CHALLENGE',
    skippable: false,
    shots: [
      {
        id: 'c_4_1_in_1',
        painter: 'cg_sgv_bedroom_desk',
        city: 'motel',
        locationTag: '第 92 夜 · 阿罕布拉双屏室 · 百万擂台开启',
        caption: '九十二天闭关苦修，142,800 手实盘曲线从 $500 笔直刺破 $520,000。$300,000 滚动托管金已锁入公证池，Linus、Phil Galfond、Jungleman 三大宗师齐聚擂台！',
        cta: '坐镇主擂台，迎战第一轮 Linus Loeliger →',
        beats: [
          {
            speaker: 'Justin',
            speakerId: 'hero',
            pose: 'sitting',
            tag: '活动了一下十指关节',
            cta: '坐镇主擂台，迎战第一轮 Linus Loeliger →',
            lines: [
              '三赔一外围赔率，零例外条款。今晚把线上单挑最强的三座大山翻过去，我们就买机票出征四大满贯。'
            ],
            voEn: 'Three-to-one side odds, zero exceptions. Tonight we go through the three greatest heads-up minds alive—and tomorrow we fly for the Grand Slam.'
          }
        ]
      }
    ]
  },
  stage_4_1_outro: {
    id: 'stage_4_1_outro',
    stageId: '4-1',
    phase: 'exit',
    title: '三连斩封神 · 飞越太平洋的夜航',
    eyebrow: 'ONLINE CROWNED · BOUND FOR TAIPEI',
    skippable: false,
    shots: [
      {
        id: 'c_4_1_out_1',
        painter: 'cg_vegas_i15_dawn',
        city: 'taipei',
        locationTag: 'LAX 国际航站楼 · 长荣 BR11 登机口',
        caption: '连克三大单挑传奇轰动全球扑克圈，六十万美金干净实盘在握，飞往台北的夜航客机滑入跑道。',
        cta: '登机跨越太平洋，冲击大满贯第一冠 →',
        beats: [
          {
            speaker: 'Justin',
            speakerId: 'hero',
            pose: 'corridor_lean',
            cta: '登机跨越太平洋，冲击大满贯第一冠 →',
            lines: [
              '线上已经无需再向任何人证明了。去台北，把线下真筹码那道心坎彻底跨过去。'
            ],
            voEn: 'Nothing left to prove behind a monitor. Next stop Taipei—time to conquer live felt under open daylight.'
          }
        ]
      }
    ]
  },

  // ==================== 4-2 ====================
  act_6_intro: {
    id: 'act_6_intro',
    stageId: '4-2',
    phase: 'intro',
    title: '台北冬雨 · 阳光裁判桌前的定心茶',
    eyebrow: 'WPT / APT TAIPEI MAIN EVENT · CROWN #1',
    skippable: false,
    shots: [
      {
        id: 'c_4_2_in_1',
        painter: 'wspt_main_hall',
        city: 'taipei',
        locationTag: '14:00 · 台北信义国际会展中心主赛走廊',
        caption: '时隔四个月重回线下赛场，明亮的顶灯下站满持牌国际裁判，老臧在走廊微笑着递来一罐热乌龙茶。',
        cta: '放下防备，步入台北主赛决赛厅 →',
        beats: [
          {
            speaker: '老臧',
            speakerId: 'arron',
            pose: 'corridor_lean',
            cta: '放下防备，步入台北主赛决赛厅 →',
            lines: [
              '在这张桌子上没人能偷看半张死牌，把你线上杀穿三神的刀亮出来吧，Justin！'
            ],
            voEn: 'Nobody can collude on dead cards under four tournament referees. Unsheathe the blade that beat Jungleman, Justin!'
          }
        ]
      }
    ]
  },
  stage_4_2_outro: {
    id: 'stage_4_2_outro',
    stageId: '4-2',
    phase: 'exit',
    title: '第一顶王冠 · 永康街雨夜牛肉面',
    eyebrow: 'CROWN 1 SECURED · NEXT STOP BARCELONA',
    skippable: false,
    shots: [
      {
        id: 'c_4_2_out_1',
        painter: 'wspt_main_hall',
        city: 'taipei',
        locationTag: '23:30 · 台北永康街老面馆',
        caption: 'WPT/APT 台北主赛冠军奖杯静静立在木桌一角，红烧牛筋面腾起滚烫白雾。',
        cta: '收好第一冠，启程飞往巴塞罗那 EPT →',
        beats: [
          {
            speaker: '老臧',
            speakerId: 'arron',
            pose: 'sitting',
            cta: '收好第一冠，启程飞往巴塞罗那 EPT →',
            lines: [
              '心魔一破，海阔天空。三月巴塞罗那欧洲主赛啃下 Mateos 和 Chidwick，五月回澳门老哥请你喝真正的老班章！'
            ],
            voEn: 'Once the fear breaks, the ocean opens wide. Go take down Mateos and Chidwick in Barcelona—and meet me in Macau this May.'
          }
        ]
      }
    ]
  },

  // ==================== 4-3 ====================
  act_7_intro: {
    id: 'act_7_intro',
    stageId: '4-3',
    phase: 'intro',
    title: '奥林匹克港日光 · 与 Sora 重逢',
    eyebrow: 'EPT BARCELONA MAIN EVENT · CROWN #2',
    skippable: false,
    shots: [
      {
        id: 'c_4_3_in_1',
        painter: 'wspt_main_hall',
        city: 'europe',
        locationTag: '14:30 · 巴塞罗那海港步道 · 选手检录通道',
        caption: '地中海海风吹散过往迷雾。挂着正式参赛证的 Sora 站在阳光里，与你一同走向欧洲三巨头坐镇的深蓝电视桌。',
        cta: '步入 EPT 直播主舞台，冲击大满贯第二冠 →',
        beats: [
          {
            speaker: 'Sora',
            speakerId: 'sora',
            variant: 'Sora_barcelona',
            pose: 'corridor_lean',
            cta: '步入 EPT 直播主舞台，冲击大满贯第二冠 →',
            lines: [
              '今天没有谎言也没有暗门，五十二张牌在头顶八台摄像机下见真章吧，Justin。'
            ],
            voEn: 'No aliases and no locked doors today. Fifty-two clean cards under eight broadcast cameras—see you on the felt, Justin.'
          }
        ]
      }
    ]
  },
  stage_4_3_outro: {
    id: 'stage_4_3_outro',
    stageId: '4-3',
    phase: 'exit',
    title: '欧亚双冠王 · 港湾夕阳下的冰苏打',
    eyebrow: 'CROWN 2 SECURED · PORT OLÍMPIC DUSK',
    skippable: false,
    shots: [
      {
        id: 'c_4_3_out_1',
        painter: 'wspt_main_hall',
        city: 'europe',
        locationTag: '21:15 · 巴塞罗那奥林匹克港游艇栏杆',
        caption: 'EPT 主赛银杯映着地中海琥珀色落日，Sora 履行赌约递来一罐不加糖的冰镇苏打水。',
        cta: '干杯告别欧洲，飞赴五月澳门台风豪客周 →',
        beats: [
          {
            speaker: 'Sora',
            speakerId: 'sora',
            variant: 'Sora_barcelona',
            pose: 'corridor_lean',
            cta: '干杯告别欧洲，飞赴五月澳门台风豪客周 →',
            lines: [
              '连夺亚洲与欧洲两顶王冠……六月济州岛 Triton 十万刀主赛，我会带着自己的筹码去向你讨教的。'
            ],
            voEn: 'Asia and Europe back to back. Come June in Jeju, I will bring my own six-figure stack to challenge you for the Trident.'
          }
        ]
      }
    ]
  },

  // ==================== 4-4 ====================
  stage_4_4_intro: {
    id: 'stage_4_4_intro',
    stageId: '4-4',
    phase: 'intro',
    title: '八号风球夜 · 两页白纸的君子契约',
    eyebrow: 'COTAI GRAND SALON · $25,000 TYPHOON HR',
    skippable: false,
    shots: [
      {
        id: 'c_4_4_in_1',
        painter: 'wspt_main_hall',
        city: 'macau',
        locationTag: '20:05 · 澳门路氹 VIP 西翼茶室',
        caption: '狂风暴雨敲打着巨幅玻璃幕墙，桌上的 15% 对等换股单只有干干净净两页纸，没有任何追偿陷阱。',
        cta: '签下名字，入座华语超高额全明星桌 →',
        beats: [
          {
            speaker: '老臧',
            speakerId: 'arron',
            pose: 'sitting',
            cta: '签下名字，入座华语超高额全明星桌 →',
            lines: [
              '真朋友分担风浪只需两页白纸。今晚赢够弹药，下个月咱们去济州岛拿三叉戟！'
            ],
            voEn: 'Real partners share variance on two clean pages. Build the warchest tonight—next month we hunt the Trident in Jeju!'
          }
        ]
      }
    ]
  },
  stage_4_4_outro: {
    id: 'stage_4_4_outro',
    stageId: '4-4',
    phase: 'exit',
    title: '百万军火库集结 · 剑指济州岛阳光清算',
    eyebrow: 'MACAU VICTORY · BOUND FOR JEJU',
    skippable: false,
    shots: [
      {
        id: 'c_4_4_out_1',
        painter: 'wspt_main_hall',
        city: 'macau',
        locationTag: '清晨 07:10 · 澳门国际机场贵宾室',
        caption: '台风过境后的晴空万里无云，飞往济州岛的航班开始登机——签表上 Marcus 与 Victor 的名字赫然在列。',
        cta: '登机直飞济州岛，开启第五幕终极征途 →',
        beats: [
          {
            speaker: 'Justin',
            speakerId: 'hero',
            pose: 'corridor_lean',
            cta: '登机直飞济州岛，开启第五幕终极征途 →',
            lines: [
              '十个月前淋着雨走下穆赫兰道的时候我就说过——下次见面，一定是在全世界都看得见的直播桌上。'
            ],
            voEn: 'Ten months ago walking down Mulholland in the rain, I made a promise—next time we meet, the whole world will be watching.'
          }
        ]
      }
    ]
  },

  // ==================== 5-1 ====================
  act_8_intro: {
    id: 'act_8_intro',
    stageId: '5-1',
    phase: 'intro',
    title: '第五幕 · 聚光灯下的正面清算',
    eyebrow: 'JEJU $50,000 RFID OPENER · NO SHADOWS LEFT',
    skippable: false,
    shots: [
      {
        id: 'c_5_1_in_1',
        painter: 'cg_act9_main_tunnel',
        city: 'jeju',
        locationTag: '14:00 · 济州岛演播大厅长廊',
        caption: '正午阳光穿过玻璃穹顶，Marcus 在走廊迎面撞见意气风发的你，脚步猛地一僵。',
        cta: '目不斜视步入一号直播桌，堂堂正正清光旧敌 →',
        beats: [
          {
            speaker: 'Marcus',
            speakerId: 'Marcus',
            pose: 'corridor_lean',
            lines: [
              '……Justinian？赢了几个公开赛就敢来五万刀场子撒野了？'
            ],
            voEn: 'Justinian? You bink a couple open tournaments and think you belong in fifty-grand high rollers?'
          },
          {
            speaker: 'Justin',
            speakerId: 'hero',
            pose: 'corridor_lean',
            cta: '目不斜视步入一号直播桌，堂堂正正清光旧敌 →',
            lines: [
              '一号桌见。今天没有 Sora 替你们算账，也没有屏蔽器救你们——捂紧你们面前的筹码吧。'
            ],
            voEn: 'See you at Table One. No Sora to run your book, and no signal jammer to hide behind. Hold onto your chips.'
          }
        ]
      }
    ]
  },
  stage_5_1_outro: {
    id: 'stage_5_1_outro',
    stageId: '5-1',
    phase: 'exit',
    title: '旧怨翻篇 · 吹散在玄武岩海风里',
    eyebrow: 'OLD DEBTS SETTLED · TRIDENT NEXT',
    skippable: false,
    shots: [
      {
        id: 'c_5_1_out_1',
        painter: 'cg_act9_main_tunnel',
        city: 'jeju',
        locationTag: '22:40 · 西归浦海景露台',
        caption: 'Marcus 与 Victor 在全球直播镜头前双双清零出局。海风吹过露台，你与 Danny 碰响了冰啤酒瓶。',
        cta: '轻装上阵，迎战十万美金 Triton 主赛 →',
        beats: [
          {
            speaker: 'Danny',
            speakerId: 'Danny',
            pose: 'corridor_lean',
            cta: '轻装上阵，迎战十万美金 Triton 主赛 →',
            lines: [
              '这下彻底通透了！后天十万刀买入的 Triton 超级豪客主赛，去把那尊纯金三叉戟抱回来！'
            ],
            voEn: 'Clean sweep under bright lights! Day after tomorrow is the hundred-grand Triton Main—go bring home that gold Trident!'
          }
        ]
      }
    ]
  },

  // ==================== 5-2 ====================
  stage_5_2_intro: {
    id: 'stage_5_2_intro',
    stageId: '5-2',
    phase: 'intro',
    title: '十万美金食物链之巅 · 三叉戟争霸',
    eyebrow: 'TRITON $100,000 SUPER HIGH ROLLER · CROWN #3',
    skippable: false,
    shots: [
      {
        id: 'c_5_2_in_1',
        painter: 'cg_act9_main_tunnel',
        city: 'jeju',
        locationTag: '16:25 · Triton 黑金主舞台入场通道',
        caption: '舞台中央纯金三叉戟折射着冷冽金光，Jason Koon、Fedor Holz、Chidwick、老臧与 Sora 已悉数入座。',
        cta: '迈上主舞台，冲击大满贯第三冠 →',
        beats: [
          {
            speaker: 'Justin',
            speakerId: 'hero',
            pose: 'corridor_lean',
            cta: '迈上主舞台，冲击大满贯第三冠 →',
            lines: [
              '不再为向谁复仇而打牌了——今天只为拿下这座三叉戟。'
            ],
            voEn: 'I am done playing for revenge. Today I play purely for the Trident.'
          }
        ]
      }
    ]
  },
  stage_5_2_outro: {
    id: 'stage_5_2_outro',
    stageId: '5-2',
    phase: 'exit',
    title: '三冠加身 · 重返内华达烈日',
    eyebrow: 'CROWN 3 SECURED · RETURN TO LAS VEGAS',
    skippable: false,
    shots: [
      {
        id: 'c_5_2_out_1',
        painter: 'cg_vegas_i15_dawn',
        city: 'vegas',
        locationTag: '七月初 · 拉斯维加斯麦卡伦机场停机坪',
        caption: '怀揣台北、巴塞罗那、Triton 三座大满贯金杯重返内华达——只差最后一条 WSOP $10,000 世界冠军主赛金手链。',
        cta: '重返 Horseshoe 主厅，杀入万人主赛 →',
        beats: [
          {
            speaker: '老 Ray',
            speakerId: 'oldRay',
            pose: 'corridor_lean',
            tag: '将那枚磨亮的 1921 摩根银元拍进你掌心',
            cta: '重返 Horseshoe 主厅，杀入万人主赛 →',
            lines: [
              '这枚护身银元陪了我三十五年，今天借你压牌——去把八千六百人里唯一那条世界冠军手链赢回来！'
            ],
            voEn: 'This 1921 Morgan silver dollar guarded my stack for thirty-five years. Keep it on your cards—and bring home the World Championship bracelet!'
          }
        ]
      }
    ]
  },

  // ==================== 5-3 ====================
  stage_5_3_intro: {
    id: 'stage_5_3_intro',
    stageId: '5-3',
    phase: 'intro',
    title: '东走廊故地 · 万人血战 18 进 9 泡沫夜',
    eyebrow: 'WSOP MAIN EVENT DAY 7 · FINAL TABLE BUBBLE',
    skippable: false,
    shots: [
      {
        id: 'c_5_3_in_1',
        painter: 'wspt_main_hall',
        city: 'vegas',
        locationTag: '21:15 · Horseshoe 东侧走廊墙角插座',
        caption: '走过一年前电量 18% 时借插座的那面墙角，如今走廊巨幅海报上印着你的名字。门内只剩最后两张桌子 18 名幸存者。',
        cta: '推开大门，决战九人世界决赛桌泡沫 →',
        beats: [
          {
            speaker: 'Justin',
            speakerId: 'hero',
            pose: 'corridor_lean',
            cta: '推开大门，决战九人世界决赛桌泡沫 →',
            lines: [
              '去年在这栋楼两次倒在手链门外。今晚，八千六百人的终点线就在门里面。'
            ],
            voEn: 'Last summer I fell short twice in this building. Tonight, out of eighty-six hundred players, the Final Nine awaits behind this door.'
          }
        ]
      }
    ]
  },
  stage_5_3_outro: {
    id: 'stage_5_3_outro',
    stageId: '5-3',
    phase: 'exit',
    title: '决赛桌九人诞生 · 暴风雨前的黎明',
    eyebrow: 'FINAL NINE CONFIRMED · EVE OF IMMORTALITY',
    skippable: false,
    shots: [
      {
        id: 'c_5_3_out_1',
        painter: 'wspt_main_hall',
        city: 'vegas',
        locationTag: '01:05 · Horseshoe 主演播厅定妆照台',
        caption: '你以头号筹码领跑者身份与 Phil Ivey、Daniel Negreanu、Chidwick、老臧、Tony Lin 并肩拍下决赛九人定妆照。',
        cta: '回 19 楼静候明晚世界冠军终极决战 →',
        beats: [
          {
            speaker: 'Danny',
            speakerId: 'Danny',
            pose: 'corridor_lean',
            cta: '回 19 楼静候明晚世界冠军终极决战 →',
            lines: [
              '最后一晚了兄弟！明天全地球所有打德州扑克的人，都会仰着头看你的名字！'
            ],
            voEn: 'One night left, brother! Tomorrow night, every poker player on planet earth will be looking up at your name!'
          }
        ]
      }
    ]
  },

  // ==================== 5-4 & GRAND SLAM ENDINGS ====================
  act_9_finale: {
    id: 'act_9_finale',
    stageId: '5-4',
    phase: 'intro',
    title: '终章 · 世界之巅与第四顶王冠',
    eyebrow: 'WSOP $10,000 MAIN EVENT FINAL TABLE · GRAND SLAM FINALE',
    skippable: false,
    shots: [
      {
        id: 'stage_5_4_intro_shot_1',
        painter: 'cg_act9_main_tunnel',
        city: 'vegas',
        locationTag: '19:55 · Horseshoe 演播穹顶入场长廊',
        caption: '长廊尽头聚光灯亮如白昼，英文解说席双麦传出山呼海啸般的开场介绍。红丝绒托盘中央，世界冠军钻石金手链静候新王，Phil Ivey 与 Daniel Negreanu 已在桌边含笑相迎。',
        cta: '推开双开门，冲击现代扑克四大满贯总冠军 →',
        beats: [
          {
            speaker: 'Justin',
            speakerId: 'hero',
            variant: 'hero',
            pose: 'corridor_lean',
            tag: '摸了摸内袋里的摩根银元，推开黑金大门',
            cta: '推开双开门，冲击现代扑克四大满贯总冠军 →',
            lines: [
              '从山景城雨夜的纸箱，到 El Monte 204 室最后那一百四十美金，再到今天这最后九个人的牌桌。',
              '去赢下最后这顶王冠吧——然后按绿键，给家里打那通迟到了二十二个月的视频电话。'
            ],
            voEn: 'From a layoff box in Mountain View, to a hundred and forty dollars in Motel 204, to the final nine of the World Championship. Let us claim the fourth crown—and finally make that FaceTime call home.'
          }
        ]
      }
    ]
  },
  stage_5_4_outro: {
    id: 'stage_5_4_outro',
    stageId: '5-4',
    phase: 'exit',
    title: '四冠加冕 · 拉斯维加斯破晓与归途',
    eyebrow: 'THE JUSTINIAN GRAND SLAM · DAWN OVER NEVADA',
    skippable: false,
    shots: [
      {
        id: 'c_5_4_out_1',
        painter: 'cg_vegas_i15_dawn',
        city: 'vegas',
        locationTag: '04:20 · Horseshoe 19 楼走廊与破晓天际线',
        caption: '手腕上戴着沉甸甸的 WSOP 世界冠军金手链，四大满贯伟业已成传奇。走廊尽头制冰机轻轻落冰，手机屏幕上北京家里的视频铃声正温暖响起。',
        cta: '步入属于你的终章结局 →',
        beats: [
          {
            speaker: 'Justin',
            speakerId: 'hero',
            pose: 'corridor_lean',
            cta: '步入属于你的终章结局 →',
            lines: [
              '所有的黑夜都已经留在身后了。天亮了。'
            ],
            voEn: 'Every dark night is behind me now. Dawn is breaking over Vegas.'
          }
        ]
      }
    ]
  }
};

export function getCutsceneScript(id) {
  return CUTSCENE_SCRIPTS[id] || null;
}
