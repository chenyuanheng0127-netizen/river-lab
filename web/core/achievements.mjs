// River Lab Achievement & Pixel Medal Core Engine
// Pure, DOM-free module managing all 36 achievements across 4 categories & 5 prestige tiers,
// real-time hand/career/mystery/ending/gauntlet triggers, idempotent unlocks, spoiler-safe
// secret redaction, and retrospective backfill for existing saves.

import { scoreCards, categoryOf, rankOf, suitOf, parseCard } from './cards.mjs';

export const ACHIEVEMENT_CATEGORIES = [
  { id: 'story',    label: '公路生涯', desc: '跨越五幕十六章的公路里程碑与世界冠军王冠' },
  { id: 'mystery',  label: '暗线抉择', desc: '深埋在短信、暗记、账本与终局分岔中的抉择印记' },
  { id: 'poker',    label: '牌桌神技', desc: '实战牌桌上的经典操作、极端牌型与绝境翻盘' },
  { id: 'gauntlet', label: '试炼殿堂', desc: '单场巡回赛、36 关真桌残局与深夜复盘试炼' },
];

export const ACHIEVEMENT_TIERS = {
  bronze:    { id: 'bronze',    label: '铜铸',       points: 10,  order: 1 },
  silver:    { id: 'silver',    label: '银辉',       points: 25,  order: 2 },
  gold:      { id: 'gold',      label: '鎏金',       points: 50,  order: 3 },
  diamond:   { id: 'diamond',   label: '曜钻',       points: 100, order: 4 },
  prismatic: { id: 'prismatic', label: '虹彩大满贯', points: 200, order: 5 },
};

const SECRET_REDACTED = {
  displayTitle: '？？？ · 隐藏奖牌',
  displaySubtitle: '继续推进生涯或探索暗线后揭晓',
  displayFlavor: '有些真相只留在尚未翻开的河牌之后。',
  displayIconId: 'locked_secret',
  conditionHint: '隐藏解锁条件 · 推进生涯与暗线抉择后揭晓',
};

const RAW_ACHIEVEMENTS = [
  // ============================ 1. STORY · 公路生涯 (12) ============================
  {
    id: 'ach_ch11_red_badge',
    iconId: 'red_badge',
    category: 'story',
    tier: 'bronze',
    title: '红灯与纸箱',
    subtitle: '跨过南湾门禁红灯，走下一楼卷帘门车库赢下首晚牌局',
    flavor: '后视镜里四层玻璃楼淡进冷雨，塑料筹码与山谷大道夜风推开了另一条公路。',
    conditionHint: '通关第 1-1 章《一楼卷帘门》',
    secret: false,
    progressMax: null,
  },
  {
    id: 'ach_ch12_twenty_three',
    iconId: 'twenty_three_card',
    category: 'story',
    tier: 'silver',
    title: '二十三块二毛',
    subtitle: '遭遇河牌绝杀跌至 $23.20 谷底，携黑色硬壳方格本杀回一楼车库清台',
    flavor: '把傲慢咽回肚里，翻开方格本第一页，每一颗跌进泥里的筹码都算数。',
    conditionHint: '经历第 1-2 章清零谷底后携方格本杀回清台并结清借款或通关 1-2',
    secret: false,
    progressMax: null,
  },
  {
    id: 'ach_ch12_yellow_chips',
    iconId: 'yellow_chips',
    category: 'story',
    tier: 'silver',
    title: '五号公路黄筹码',
    subtitle: '横扫洛杉矶本地牌室并冻结 $12,000 留美备用金',
    flavor: '站在停车楼顶层俯瞰五号公路滚烫的尾灯长河，留美与上桌的底气终于都攒齐了。',
    conditionHint: '通关第 1-2 章《见底与黄筹码》',
    secret: false,
    progressMax: null,
  },
  {
    id: 'ach_ch13_justinian',
    iconId: 'justinian_crown',
    category: 'story',
    tier: 'gold',
    title: '查士丁尼诞生',
    subtitle: '在双屏暗室敲下 Justinian，以第一名全胜夺得周日 $525 赏金主赛首冠',
    flavor: '重名提示闪过之后顺手补上的三个字母，在九小时熬战里烧成了线上的新名号。',
    conditionHint: '以第 1 名夺冠通关第 1-3 章《查士丁尼》',
    secret: false,
    progressMax: null,
  },
  {
    id: 'ach_ch21_old_ray',
    iconId: 'spring_mtn_ramen',
    category: 'story',
    tier: 'silver',
    title: '春山路深夜拉面',
    subtitle: '零重开站稳拉斯维加斯大道 $10/$25 现金桌，或在单场净赢 $1,500 以上离桌',
    flavor: '凌晨两点的热汤拉面里只捞牛肉不吃面，戒掉指腹捏码的破绽，荒漠霓虹才肯低头。',
    conditionHint: '零重开通关第 2-1 章，或单场净入账 ≥ $1,500 过关',
    secret: false,
    progressMax: null,
  },
  {
    id: 'ach_ch23_four_eight',
    iconId: 'stopwatch_480',
    category: 'story',
    tier: 'gold',
    title: '四点八秒掉马',
    subtitle: '焦点桌零重开或以第一名收官，凭 4.80 秒肌肉记忆抓诈惊动全场',
    flavor: '暗室里练成骨髓节拍的 4.80 秒，在聚光灯下只响了一拍，便惊动整座赛场。',
    conditionHint: '以第 1 名或零重开通关第 2-3 章《四点八秒》',
    secret: false,
    progressMax: null,
  },
  {
    id: 'ach_ch32_ten_dollar_gas',
    iconId: 'rain_gas_ten',
    category: 'story',
    tier: 'gold',
    title: '防弹玻璃十块钱',
    subtitle: '暴雨夜卡剩 $140，隔着防弹夜窗塞进十美元重头再来',
    flavor: '跌落半山迷雾后的凌晨暴雨里，揉皱的十元旧钞与霓虹旅馆撑住了最冷的一夜。',
    conditionHint: '经历第 3-2 章半山迷雾终局之夜',
    secret: true,
    progressMax: null,
  },
  {
    id: 'ach_ch41_redline',
    iconId: 'cracked_redline',
    category: 'story',
    tier: 'diamond',
    title: '斜刺苍穹的红线',
    subtitle: '靠裂屏旧电脑 $500 苦战十四万手，赢下百万单挑擂台',
    flavor: '屏幕左上角的裂纹划过十四万两千八百手血战，那条陡峭红线亲手把一切赢了回来。',
    conditionHint: '通关第 4-1 章《查士丁尼百万单挑赛》',
    secret: false,
    progressMax: null,
  },
  {
    id: 'ach_crown_taipei',
    iconId: 'crown_taipei',
    category: 'story',
    tier: 'gold',
    title: '台北冬雨 · 亚洲王冠',
    subtitle: '十一月雨夜杀入最终单挑并登顶，捧起 WPT/APT 台北主赛金杯',
    flavor: '一碗滚烫的半筋半肉牛肉面驱散旧日寒意，阳光裁判桌上的第一座金杯分量刚好。',
    conditionHint: '以第 1 名夺冠通关第 4-2 章《台北冬雨》',
    secret: false,
    progressMax: null,
  },
  {
    id: 'ach_crown_barcelona',
    iconId: 'crown_barcelona',
    category: 'story',
    tier: 'gold',
    title: '地中海白帆 · 欧洲王冠',
    subtitle: '在海滨电视主舞台力压群雄夺魁，摘下 EPT 巴塞罗那桂冠',
    flavor: '奥林匹克港的海风与刺眼白墙之间，所有旧账都摊开在明亮的公共牌面上。',
    conditionHint: '以第 1 名夺冠通关第 4-3 章《巴塞罗那阳光》',
    secret: false,
    progressMax: null,
  },
  {
    id: 'ach_crown_trident',
    iconId: 'crown_trident',
    category: 'story',
    tier: 'diamond',
    title: '西归浦玄武岩 · 三叉戟',
    subtitle: '在济州岛全球直播聚光灯下单挑夺魁，高举 Triton 十万刀主赛三叉戟',
    flavor: '黑色火山岩海岸线外海浪翻涌，八路镜头见证旧敌落幕与纯金三叉戟加冕。',
    conditionHint: '以第 1 名夺冠通关第 5-2 章《三叉戟》',
    secret: true,
    progressMax: null,
  },
  {
    id: 'ach_grand_slam',
    iconId: 'grand_slam_bracelet',
    category: 'story',
    tier: 'prismatic',
    title: '查士丁尼大满贯',
    subtitle: '集齐台北、巴塞罗那、济州岛三冠，再于拉斯维加斯主赛夺魁加冕金手链',
    flavor: '合上那本从阿罕布拉一楼车库带出来的黑色方格本，四座巅峰王冠尽数归位。',
    conditionHint: '通关全部四座大满贯主赛（4-2 / 4-3 / 5-2 / 5-4）并在第 5-4 章夺冠',
    secret: false,
    progressMax: 4,
  },

  // ============================ 2. MYSTERY · 暗线抉择 (10) ============================
  {
    id: 'ach_origin_zoey_taco',
    iconId: 'pier_fish_taco',
    category: 'mystery',
    tier: 'silver',
    title: '栈桥欠了三年的卷饼',
    subtitle: '在圣莫尼卡海风里把 $2,000 借款连带炸鱼卷饼亲手还清',
    flavor: '三年冰层敲开一道缝，海风与青柠辣酱里，体面和心意一样都没落下。',
    conditionHint: '第 1-2 章向 Zoey 筹措 $2,000 并真正完成还清与栈桥重连',
    secret: false,
    progressMax: null,
  },
  {
    id: 'ach_origin_card_wolf',
    iconId: 'black_card_2999',
    category: 'mystery',
    tier: 'silver',
    title: '29.99% 的傲骨',
    subtitle: '谷底不向任何人低头，吞下高息独自翻身并全额结清本息',
    flavor: '热敏凭条塞进兜底，谁的头也不低，靠自己把每一分高息连本带利挣回来。',
    conditionHint: '第 1-2 章选择信用卡预支独自翻身并亲手结清本息',
    secret: false,
    progressMax: null,
  },
  {
    id: 'ach_family_mirror',
    iconId: 'broken_rod_dict',
    category: 'mystery',
    tier: 'silver',
    title: '父子同命末日期权',
    subtitle: '守住深厚跨洋家书牵挂并揭开老陈头期权心事',
    flavor: '隔着太平洋与十五小时时差，折断的钓竿与翻皱的词典藏着父子如出一辙的倔强。',
    conditionHint: '达成深厚家庭羁绊（FAMILY ≥ 3）且触发老陈头期权深谈',
    secret: false,
    progressMax: null,
  },
  {
    id: 'ach_mys_winged_bull',
    iconId: 'assyrian_bull_3x',
    category: 'mystery',
    tier: 'gold',
    title: '五号公路带翼公牛',
    subtitle: '日落时分用手机 3.0× 光学变焦锁死 I-5 Exit 130 浮雕暗记',
    flavor: '傍晚斜阳擦过古亚述翼牛石墙，铁牌上的冲压浅痕只肯在落日一小时里显影。',
    conditionHint: '发现 I-5 Exit 130 翼牛浮雕线索或完成 3.0× 日落拍摄取证',
    secret: false,
    progressMax: null,
  },
  {
    id: 'ach_mys_foia_8841',
    iconId: 'crt_foia_8841',
    category: 'mystery',
    tier: 'gold',
    title: 'JIRA-RISK-8841',
    subtitle: '破译 SEC-FOIA 藏头密文并揪出南湾裁员黑幕单号',
    flavor: '凌晨三点的匿名截屏背后，六枚精确到分钟的时间戳拼出了无人敢提的旧单号。',
    conditionHint: '破译 SEC-FOIA 暗线并完成 JIRA-RISK-8841 后续抉择',
    secret: false,
    progressMax: null,
  },
  {
    id: 'ach_mys_clock_tell',
    iconId: 'blood_clock_12_3',
    category: 'mystery',
    tier: 'diamond',
    title: '十二点与三点的暗记',
    subtitle: '复盘钟面护牌筹码方位，还原三人迷局真相',
    flavor: '十二点与三点两道无声指针，把那夜半山迷雾里的牌桌玄机钉在了方格本上。',
    conditionHint: '在复盘工具中完成钟面护牌筹码推理并锁定暗记真相',
    secret: true,
    progressMax: null,
  },
  {
    id: 'ach_iron_ledger',
    iconId: 'brass_ledger_lock',
    category: 'mystery',
    tier: 'gold',
    title: '铁算盘 · 零坏账',
    subtitle: '当场核查拆穿假账差额并依法终结代理权，彻底守住账本底线',
    flavor: '人情归人情，账本归账本；把私钥与水单锁进铜锁，才能在风浪来前守住底线。',
    conditionHint: '完成假账审计拆穿差额或依法终止经纪代理权',
    secret: true,
    progressMax: null,
  },
  {
    id: 'ach_end_true_highway',
    iconId: 'white_civic_dawn',
    category: 'mystery',
    tier: 'prismatic',
    title: '驶离喧嚣',
    subtitle: '两杯热美式与白色旧思域，驶向莫哈韦晨光公路',
    flavor: '避开喧闹的香槟与闪光灯，把整座不夜城留在后视镜里，清晨公路刚好只容得下两个人。',
    conditionHint: '达成终章真结局《驶离喧嚣》',
    secret: true,
    progressMax: null,
  },
  {
    id: 'ach_end_cold_peak',
    iconId: 'ice_spade_throne',
    category: 'mystery',
    tier: 'diamond',
    title: '孤高寒峰',
    subtitle: '关掉满屏祝贺独揽荒漠日出，立于最高最冷之巅',
    flavor: '当年怕摔碎的年轻人，终究亲手把自己锻造成了牌坛最高、也最冷的一座山峰。',
    conditionHint: '达成终章结局《孤高寒峰》',
    secret: true,
    progressMax: null,
  },
  {
    id: 'ach_end_homecoming',
    iconId: 'beijing_boarding_pass',
    category: 'mystery',
    tier: 'gold',
    title: '卸甲归京',
    subtitle: '卸下传奇盔甲踏上归家航程，或与生死战友清茶道别',
    flavor: '仗已经打赢了，把金手链收进旧双肩包，该飞回北京陪二老吃顿热饭，或与战友各赴高处。',
    conditionHint: '达成终章《越洋归家》或《清醒独行》结局',
    secret: true,
    progressMax: null,
  },

  // ============================ 3. POKER · 牌桌神技 (8) ============================
  {
    id: 'ach_poker_first_pot',
    iconId: 'spark_chips',
    category: 'poker',
    tier: 'bronze',
    title: '十池立身',
    subtitle: '在实战牌桌上累计赢下 10 个底池，真正坐稳牌桌',
    flavor: '十次清脆的收池声之后，绿毡才算记住你把筹码推向中线的手势。',
    conditionHint: '在任意实战牌局中累计赢下 10 个底池',
    secret: false,
    progressMax: 10,
  },
  {
    id: 'ach_poker_monster_pot',
    iconId: 'gold_pot_50bb',
    category: 'poker',
    tier: 'silver',
    title: '百盲巨锅',
    subtitle: '单手净赢达到或超过 100 BB 的深筹巨型底池',
    flavor: '当整座百盲金色筹码山推到面前，刚才屏住的那口气才终于吐得痛快。',
    conditionHint: '单手实战净赢 ≥ 100 BB',
    secret: false,
    progressMax: null,
  },
  {
    id: 'ach_poker_show_bluff',
    iconId: 'jester_72_bluff',
    category: 'poker',
    tier: 'gold',
    title: '河牌诛心',
    subtitle: '累计 3 次在河牌打进 ≥ 75% 底池重注逼退全场，或在 20 BB 以上底池不摊牌亮牌诛心',
    flavor: '在河牌推下重注并轻轻翻开底牌的一刻，真正被赢走的远不止桌面上的筹码。',
    conditionHint: '累计 3 次河牌 ≥ 75% 底池重注逼退全场，或 ≥ 20 BB 底池不摊牌亮牌',
    secret: false,
    progressMax: 3,
  },
  {
    id: 'ach_poker_seven_deuce',
    iconId: 'flaming_72',
    category: 'poker',
    tier: 'gold',
    title: '7-2 杂色猎手',
    subtitle: '手持最差起手牌 7-2 杂色进入翻后，净赢 ≥ 15 BB 拿下底池',
    flavor: '牌桌最荒唐的两张废牌，唯有在翻后胆色与时机齐备时才能烧穿整张牌桌。',
    conditionHint: '手持 7-2 杂色（不同花）进入翻后并单手净赢 ≥ 15 BB',
    secret: false,
    progressMax: null,
  },
  {
    id: 'ach_poker_royale',
    iconId: 'royal_quads_fan',
    category: 'poker',
    tier: 'diamond',
    title: '金刚与同花顺',
    subtitle: '实战击中四条、同花顺或皇家同花顺并赢下底池',
    flavor: '万分之一的概率在绿毡上绽开金光，连发牌声都为这手神牌停了一拍。',
    conditionHint: '实战组成四条、同花顺或皇家同花顺并赢下底池',
    secret: false,
    progressMax: null,
  },
  {
    id: 'ach_poker_soul_read',
    iconId: 'golden_soul_eye',
    category: 'poker',
    tier: 'gold',
    title: '灵魂抓鸡',
    subtitle: '累计 2 次在河牌面对 ≥ 75% 底池重注或全下，仅凭一对或高牌跟注抓诈赢下摊牌',
    flavor: '数清对手范围里的每一组价值与空气，在满屏重注前平静推入跟注筹码。',
    conditionHint: '累计 2 次河牌跟注对手 ≥ 75% 底池重注（或全下），以高牌/一对摊牌胜出',
    secret: false,
    progressMax: 2,
  },
  {
    id: 'ach_poker_phoenix_10bb',
    iconId: 'ash_phoenix',
    category: 'poker',
    tier: 'gold',
    title: '绝境不死鸟',
    subtitle: '锦标赛或生涯牌局跌至 ≤ 6 BB 濒死绝境后逆转夺冠过关',
    flavor: '哪怕筹码跌到只剩六个大盲，只要椅子还在，故事就远远没到合上牌谱的时候。',
    conditionHint: '锦标赛或生涯关卡中一度跌至 ≤ 6 BB 后翻盘过关',
    secret: false,
    progressMax: null,
  },
  {
    id: 'ach_poker_squid_kraken',
    iconId: 'neon_kraken_squid',
    category: 'poker',
    tier: 'diamond',
    title: '深海巨鱿猎手',
    subtitle: '在无限鱿鱼模式或豪客鱿鱼局中单轮独占 ≥ 5 条鱿鱼标记',
    flavor: '霓虹深筹桌上连续五次独吞主池收割鱿鱼，逼得满桌无鱼者坐立难安。',
    conditionHint: '无限鱿鱼模式单轮累计独占 ≥ 5 条鱿鱼',
    secret: false,
    progressMax: 5,
  },

  // ============================ 4. GAUNTLET · 试炼殿堂 (6) ============================
  {
    id: 'ach_mode_quick_win',
    iconId: 'tourney_pennant',
    category: 'gauntlet',
    tier: 'gold',
    title: '单场巡回冠军',
    subtitle: '在「单场锦标赛」模式中累计夺得 2 场不同赛制冠军或通关目标',
    flavor: '独立赛场不看剧情光环，只凭一轮轮盲注与泡沫博弈挂起连冠锦旗。',
    conditionHint: '在「单场锦标赛」中通关 2 种不同赛制',
    secret: false,
    progressMax: 2,
  },
  {
    id: 'ach_mode_quick_master',
    iconId: 'seven_gem_star',
    category: 'gauntlet',
    tier: 'diamond',
    title: '多赛制制霸',
    subtitle: '在「单场锦标赛」中通关至少 6 种不同赛制',
    flavor: '从单桌、赏金、六人短桌到单挑与鱿鱼，全能牌手在几乎所有规则下都能接管牌局。',
    conditionHint: '在「单场锦标赛」中通关至少 6 种不同赛制',
    secret: false,
    progressMax: 6,
  },
  {
    id: 'ach_puz_first_s',
    iconId: 'wax_seal_s',
    category: 'gauntlet',
    tier: 'bronze',
    title: '算无遗策 · 五枚 S 印',
    subtitle: '在真桌残局闯关中累计打出 5 关 S 级完美决策',
    flavor: '没有场外提示，仅凭筹码深度、位置与阻断牌，连续五关落下朱红 S 印。',
    conditionHint: '在真桌残局闯关中累计获得 5 关 S 级评价',
    secret: false,
    progressMax: 5,
  },
  {
    id: 'ach_puz_18_cleared',
    iconId: 'golden_abacus',
    category: 'gauntlet',
    tier: 'silver',
    title: '半部兵书',
    subtitle: '在 36 关真桌残局试炼中通关满 20 关（且至少 10 关达到 S 级）',
    flavor: '二十局生死残局磨亮了范围直觉，从翻前 3-bet 到泡沫 ICM 皆有章法可循。',
    conditionHint: '真桌残局闯关累计通关 20 关（A/S），且至少 10 关为 S 级',
    secret: false,
    progressMax: 20,
  },
  {
    id: 'ach_puz_36_grandmaster',
    iconId: 'holo_pyramid_36',
    category: 'gauntlet',
    tier: 'prismatic',
    title: '三十六计 · 残局宗师',
    subtitle: '全通全部 36 关真桌残局试炼（且至少 24 关达到 S 级）',
    flavor: '三十六道从新手到传奇的真桌试炼尽数攻克，你的决策树已自成殿堂。',
    conditionHint: '全通 36 关真桌残局试炼，且其中至少 24 关达到 S 级',
    secret: false,
    progressMax: 36,
  },
  {
    id: 'ach_study_grinder',
    iconId: 'midnight_odds_mug',
    category: 'gauntlet',
    tier: 'silver',
    title: '深夜复盘人',
    subtitle: '累计完成 200 手实盘对局，且在教练面板答对 25 道概率实战题',
    flavor: '台灯、凉掉的美式与不断跳动的胜率曲线——真正拉开差距的，永远是无人看见的复盘深夜。',
    conditionHint: '累计完成 200 手实盘对局，且答对 25 道教练概率题',
    secret: false,
    progressMax: 200,
  },
];

export const ACHIEVEMENTS = RAW_ACHIEVEMENTS.map(a => ({
  ...a,
  points: ACHIEVEMENT_TIERS[a.tier].points,
}));

export const ACHIEVEMENT_BY_ID = Object.fromEntries(ACHIEVEMENTS.map(a => [a.id, a]));

const MAX_POINTS = ACHIEVEMENTS.reduce((sum, a) => sum + a.points, 0);

const DEFAULT_COUNTERS = {
  handsPlayed: 0,
  handsWon: 0,
  bigPot50bb: 0,
  heroBluffsShown: 0,
  sevenDeuceWins: 0,
  monsterHands: 0,
  riverHeroCalls: 0,
  shortStackComebacks: 0,
  maxSquidInRound: 0,
  quickWinsById: {},
  coachCorrect: 0,
};

const TRUE_ENDING_IDS = new Set([
  'true-ending-drive-away',
  'true_ending_drive_away',
  'true-highway',
  'true_highway',
]);

const COLD_PEAK_ENDING_IDS = new Set([
  'lone-summit',
  'lone_summit',
  'cold-peak',
  'cold_peak',
  'sunlit-horizon',
  'sunlit_horizon',
]);

const HOMECOMING_ENDING_IDS = new Set([
  'homecoming-beijing',
  'homecoming_beijing',
  'allies-dawn-coffee',
  'allies_dawn_coffee',
  'new-peak-brothers',
  'new_peak_brothers',
  'homecoming',
  'clear-eyed-allies',
]);

// Non-serializing guards so calling evaluateHandAchievements twice on the same
// completed hand (e.g. hand end + voluntary showBluff) never double-counts stats.
const processedHandResults = new WeakSet();
const processedBluffResults = new WeakSet();
const processedPhoenixTours = new WeakSet();

function nonNegInt(v) {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
}

function resolveSessionParts(sessionOrCareer) {
  if (!sessionOrCareer || typeof sessionOrCareer !== 'object') {
    return { session: null, career: null };
  }
  if (sessionOrCareer.career && typeof sessionOrCareer.career === 'object') {
    return { session: sessionOrCareer, career: sessionOrCareer.career };
  }
  return { session: { career: sessionOrCareer, stats: sessionOrCareer.stats || {}, hands: sessionOrCareer.hands || [] }, career: sessionOrCareer };
}

function toCardInt(c) {
  if (Number.isInteger(c) && c >= 0 && c <= 51) return c;
  if (typeof c === 'string') {
    const parsed = parseCard(c);
    if (parsed >= 0 && parsed <= 51) return parsed;
  }
  return -1;
}

function parseCards(list) {
  if (!Array.isArray(list)) return [];
  const out = [];
  for (const item of list) {
    const c = toCardInt(item);
    if (c >= 0) out.push(c);
  }
  return out;
}

function readFlag(career, key) {
  if (!career || typeof career !== 'object') return undefined;
  if (career.axes && key in career.axes && career.axes[key] !== undefined) return career.axes[key];
  if (career.flags && key in career.flags && career.flags[key] !== undefined) return career.flags[key];
  if (career.sideState && key in career.sideState && career.sideState[key] !== undefined) return career.sideState[key];
  return career[key];
}

function isSevenDeuceOffsuit(holeCards) {
  if (!Array.isArray(holeCards) || holeCards.length !== 2) return false;
  const [a, b] = holeCards;
  if (a < 0 || b < 0 || a === b) return false;
  const ra = rankOf(a);
  const rb = rankOf(b);
  // cards.mjs: 0 = '2', 5 = '7'
  const is72 = (ra === 5 && rb === 0) || (ra === 0 && rb === 5);
  return is72 && suitOf(a) !== suitOf(b);
}

function evaluateHeroBestCategory(game, hole, board) {
  const res = game?.result || {};
  let bestCat = -1;

  if (hole.length === 2 && board.length >= 3) {
    const all = [...hole, ...board];
    if (all.length <= 7 && new Set(all).size === all.length) {
      bestCat = Math.max(bestCat, categoryOf(scoreCards(all)));
    }
  }

  const evalEntry = Array.isArray(res.evaluations)
    ? res.evaluations.find(e => e && e.seat === 0)
    : null;
  if (evalEntry) {
    if (Number.isInteger(evalEntry.category)) bestCat = Math.max(bestCat, evalEntry.category);
    else if (Number.isInteger(evalEntry.score)) bestCat = Math.max(bestCat, categoryOf(evalEntry.score));
  }

  // Run It Twice: also inspect individual winning run boards
  if (Array.isArray(res.runs)) {
    for (const run of res.runs) {
      const heroWonRun = Array.isArray(run?.winners) && run.winners.some(w => w.seat === 0 && (w.amount == null || w.amount > 0));
      if (!heroWonRun) continue;
      const runEval = Array.isArray(run?.evaluations) ? run.evaluations.find(e => e && e.seat === 0) : null;
      if (runEval && Number.isInteger(runEval.category)) {
        bestCat = Math.max(bestCat, runEval.category);
      } else if (hole.length === 2 && Array.isArray(run?.board) && run.board.length >= 3) {
        const rb = parseCards(run.board);
        const all = [...hole, ...rb];
        if (all.length <= 7 && new Set(all).size === all.length) {
          bestCat = Math.max(bestCat, categoryOf(scoreCards(all)));
        }
      }
    }
  }

  return bestCat;
}

function extractHeroPotStatus(game) {
  const res = game?.result;
  if (!res || typeof res !== 'object') {
    return { heroWonPot: false, heroNet: 0, bb: Math.max(1, Number(game?.bigBlind) || 20) };
  }
  const hero = game.players?.[0] || null;
  const bb = Math.max(1, Number(game.bigBlind) || 20);
  const winners = Array.isArray(res.winners) ? res.winners : [];
  const heroWinEntry = winners.find(w => w && w.seat === 0) || null;
  const heroPayout = Number(heroWinEntry?.amount || 0);
  const heroTotalIn = Number(hero?.total || 0);
  const heroPotProfit = heroPayout - heroTotalIn;
  const hasExplicitNet = typeof res.heroNet === 'number' && Number.isFinite(res.heroNet);
  const heroNet = hasExplicitNet ? res.heroNet : (heroWinEntry ? heroPotProfit : 0);

  const heroWonPot = Boolean(
    (heroWinEntry && (heroWinEntry.amount == null || heroPayout > 0) && (!hasExplicitNet || heroNet > 0 || heroPotProfit > 0))
    || (hasExplicitNet && heroNet > 0 && !hero?.folded)
  );

  return { heroWonPot, heroNet, bb };
}

function isRiverHeavyBetFoldOut(game, heroWonPot) {
  const res = game?.result;
  if (!res || res.showdown || !heroWonPot) return false;
  const history = Array.isArray(game.history) ? game.history : [];
  const riverActs = history.filter(h => h && h.street === 'river' && ['fold', 'check', 'call', 'raise'].includes(h.type));
  if (!riverActs.length) return false;

  const lastRaise = riverActs.filter(h => h.type === 'raise').at(-1);
  if (!lastRaise || lastRaise.seat !== 0) return false;

  const afterRaise = riverActs.slice(riverActs.indexOf(lastRaise) + 1);
  if (afterRaise.some(h => h.seat !== 0 && h.type === 'call')) return false;

  if (lastRaise.allIn) return true;
  const betAmt = Number(lastRaise.amount || lastRaise.raiseTo || 0);
  if (betAmt <= 0) return false;

  let potBefore = 0;
  if (Number.isFinite(lastRaise.pot) && lastRaise.pot > betAmt) {
    potBefore = lastRaise.pot - betAmt;
  } else if (Number.isFinite(res.totalPot) && res.totalPot > 0) {
    potBefore = res.totalPot;
  }
  if (potBefore <= 0) return false;
  return betAmt / potBefore >= 0.75 - 1e-9;
}

function isRiverSoulReadCall(game, heroWonPot, heroCat) {
  const res = game?.result;
  if (!res || !res.showdown || !heroWonPot) return false;
  // Must win showdown with ONLY High Card (0) or One Pair (1)
  if (heroCat < 0 || heroCat > 1) return false;

  const board = parseCards(game.board);
  if (board.length !== 5) return false;

  const history = Array.isArray(game.history) ? game.history : [];
  const riverActs = history.filter(h => h && h.street === 'river' && ['fold', 'check', 'call', 'raise'].includes(h.type));
  if (!riverActs.length) return false;

  let lastVillainRaise = null;
  for (let i = 0; i < riverActs.length; i++) {
    const h = riverActs[i];
    if (h.seat !== 0 && h.type === 'raise') {
      lastVillainRaise = h;
      continue;
    }
    if (h.seat === 0 && h.type === 'raise') {
      // Hero raised instead of bluff-catching; reset pending villain bet
      lastVillainRaise = null;
      continue;
    }
    if (h.seat === 0 && h.type === 'call' && lastVillainRaise) {
      // Ensure hero did not re-raise later on the river
      const heroRaisedAfter = riverActs.slice(i + 1).some(a => a.seat === 0 && a.type === 'raise');
      if (heroRaisedAfter) continue;

      if (lastVillainRaise.allIn) return true;
      const betAmt = Number(lastVillainRaise.amount || h.toCall || h.amount || 0);
      if (betAmt <= 0) continue;

      let potBefore = 0;
      if (Number.isFinite(lastVillainRaise.pot) && lastVillainRaise.pot > betAmt) {
        potBefore = lastVillainRaise.pot - betAmt;
      } else if (Number.isFinite(h.pot) && h.pot > (Number(h.amount || 0) + betAmt)) {
        potBefore = h.pot - Number(h.amount || 0) - betAmt;
      }
      if (potBefore > 0 && betAmt / potBefore >= 0.75 - 1e-9) {
        return true;
      }
    }
  }
  return false;
}

function extractHeroSquidCount(game) {
  if (!game || typeof game !== 'object') return 0;
  const direct = nonNegInt(game.squidCounts?.[0]);
  const resCount = nonNegInt(game.result?.squid?.counts?.[0]);
  const resSettled = nonNegInt(
    game.result?.squid?.settlement?.holders?.find(h => h && h.seat === 0)?.count
  );
  const gameSettled = nonNegInt(
    game.squidSettlement?.holders?.find(h => h && h.seat === 0)?.count
  );
  return Math.max(direct, resCount, resSettled, gameSettled);
}

function getPuzzleStats(career, extraSolved = null) {
  const solvedMap = (career?.puzzlesSolved && typeof career.puzzlesSolved === 'object')
    ? career.puzzlesSolved
    : {};
  let clearedCount = 0;
  let sCount = 0;
  const seenIds = new Set();

  for (const [pid, entry] of Object.entries(solvedMap)) {
    if (!entry) continue;
    seenIds.add(pid);
    const grade = typeof entry === 'string' ? entry : entry.grade;
    const lastGrade = typeof entry === 'object' ? entry.lastGrade : null;
    if (grade === 'S' || lastGrade === 'S') sCount++;
    if (grade === 'S' || grade === 'A') clearedCount++;
  }

  if (extraSolved && typeof extraSolved === 'object') {
    const pid = extraSolved.id || extraSolved.puzzleId || null;
    const grade = extraSolved.grade || extraSolved.lastGrade || null;
    if (grade === 'S' && sCount === 0) sCount = 1;
    if ((!pid || !seenIds.has(pid)) && (grade === 'S' || grade === 'A')) {
      clearedCount++;
    }
  }

  return { clearedCount, sCount };
}

function countQuickWins(counters) {
  const map = counters?.quickWinsById;
  if (!map || typeof map !== 'object') return 0;
  return Object.keys(map).filter(k => Boolean(map[k])).length;
}

function countSessionCoachCorrect(session) {
  const fromStats = nonNegInt(session?.stats?.correct);
  const fromAnswered = (session?.answered && typeof session.answered === 'object')
    ? Object.values(session.answered).filter(v => v && v.correct).length
    : 0;
  return Math.max(fromStats, fromAnswered);
}

function countSessionHands(session) {
  const fromStats = nonNegInt(session?.stats?.hands);
  const fromHistory = Array.isArray(session?.hands) ? session.hands.length : 0;
  return Math.max(fromStats, fromHistory);
}

function computeRank(points) {
  if (points >= 1700) return { rankTier: 'prismatic', rankTitle: '查士丁尼 · 虹彩大满贯' };
  if (points >= 1000) return { rankTier: 'diamond',   rankTitle: '曜钻巡回赛宗师' };
  if (points >= 450)  return { rankTier: 'gold',      rankTitle: '鎏金焦点桌王牌' };
  if (points >= 150)  return { rankTier: 'silver',    rankTitle: '银辉公路牌手' };
  return { rankTier: 'bronze', rankTitle: '铜铸车库新秀' };
}

// ---------------------------------------------------------------- Public API

export function ensureAchievementState(career) {
  const target = (career && typeof career === 'object') ? career : {};
  if (!target.achievements || typeof target.achievements !== 'object' || Array.isArray(target.achievements)) {
    target.achievements = { unlocked: {}, counters: {} };
  }
  const ach = target.achievements;
  if (!ach.unlocked || typeof ach.unlocked !== 'object' || Array.isArray(ach.unlocked)) {
    ach.unlocked = {};
  }
  if (!ach.counters || typeof ach.counters !== 'object' || Array.isArray(ach.counters)) {
    ach.counters = {};
  }

  const c = ach.counters;
  c.handsPlayed = nonNegInt(c.handsPlayed);
  c.handsWon = nonNegInt(c.handsWon);
  c.bigPot50bb = nonNegInt(c.bigPot50bb);
  c.heroBluffsShown = nonNegInt(c.heroBluffsShown);
  c.sevenDeuceWins = nonNegInt(c.sevenDeuceWins);
  c.monsterHands = nonNegInt(c.monsterHands);
  c.riverHeroCalls = nonNegInt(c.riverHeroCalls);
  c.shortStackComebacks = nonNegInt(c.shortStackComebacks);
  c.maxSquidInRound = nonNegInt(c.maxSquidInRound);
  c.coachCorrect = nonNegInt(c.coachCorrect);

  if (!c.quickWinsById || typeof c.quickWinsById !== 'object' || Array.isArray(c.quickWinsById)) {
    c.quickWinsById = {};
  } else {
    for (const [k, v] of Object.entries(c.quickWinsById)) {
      if (!k || !v) {
        delete c.quickWinsById[k];
      } else {
        c.quickWinsById[k] = typeof v === 'number' && Number.isFinite(v) ? Math.max(1, Math.floor(v)) : 1;
      }
    }
  }

  return ach;
}

export function unlockAchievement(session, id, meta = {}) {
  const achievement = ACHIEVEMENT_BY_ID[id];
  if (!achievement) return null;
  const { career } = resolveSessionParts(session);
  if (!career) return null;

  const state = ensureAchievementState(career);
  if (state.unlocked[id]) return null;

  const record = {
    id,
    at: Number.isFinite(meta.at) ? meta.at : Date.now(),
    stageId: meta.stageId !== undefined ? meta.stageId : (career.currentStageId || null),
    ...(meta.detail ? { detail: String(meta.detail) } : {}),
  };
  state.unlocked[id] = record;
  return { achievement, record };
}

function tryUnlock(list, session, id, meta) {
  const hit = unlockAchievement(session, id, meta);
  if (hit) list.push(hit);
  return hit;
}

function evaluateGamePokerFeats(session, game, { tournament = null, activeMode = null, stage = null, bluffShown = false, recordCounters = true } = {}) {
  const newlyUnlocked = [];
  const { career } = resolveSessionParts(session);
  if (!career) return newlyUnlocked;

  const state = ensureAchievementState(career);
  const counters = state.counters;
  const stageId = stage?.id
    || (activeMode === 'quick' ? (tournament?.id || 'quick') : null)
    || (activeMode === 'cash' ? 'cash' : null)
    || career.currentStageId
    || null;

  // Endgame puzzle training spots are rigged scenarios; do not award live poker feats for them.
  if (activeMode === 'endgame' || game?.isEndgame || game?.isEndgameSpot) {
    return newlyUnlocked;
  }

  const res = game?.result || null;
  const alreadyProcessedHand = Boolean(res && processedHandResults.has(res));
  const alreadyProcessedBluff = Boolean(res && processedBluffResults.has(res));

  // Voluntary Show Bluff: requires a real pot (>= 20 BB) or a heavy >= 75% river bet fold-out; accumulates 3 times.
  const { heroWonPot, heroNet, bb } = extractHeroPotStatus(game);
  const totalPot = Math.max(Number(res?.totalPot || 0), Number(game?.pot || 0), heroNet > 0 ? heroNet * 2 : 0);
  const history = Array.isArray(game?.history) ? game.history : [];
  const voluntaryShow = Boolean(
    bluffShown
    || res?.voluntaryShows?.includes(0)
    || history.some(h => h && h.type === 'show' && h.seat === 0)
  );
  const riverFoldOut = isRiverHeavyBetFoldOut(game, heroWonPot);
  const qualifiesShowBluff = (voluntaryShow && !res?.showdown && (!res || (heroWonPot && totalPot >= bb * 20))) || riverFoldOut;

  if (!alreadyProcessedBluff && qualifiesShowBluff) {
    if (res && recordCounters) processedBluffResults.add(res);
    if (recordCounters) counters.heroBluffsShown++;
    if (counters.heroBluffsShown >= 3) {
      tryUnlock(newlyUnlocked, session, 'ach_poker_show_bluff', { stageId });
    }
  }

  if (!res) {
    return newlyUnlocked;
  }

  if (!alreadyProcessedHand) {
    if (recordCounters) {
      processedHandResults.add(res);
      counters.handsPlayed++;
      if (heroWonPot) counters.handsWon++;
    }

    // 23. Ten pots won
    if (counters.handsWon >= 10) {
      tryUnlock(newlyUnlocked, session, 'ach_poker_first_pot', { stageId });
    }

    // 24. Monster pot >= 100 BB net win
    if (heroWonPot && heroNet >= bb * 100) {
      if (recordCounters) counters.bigPot50bb++;
      tryUnlock(newlyUnlocked, session, 'ach_poker_monster_pot', { stageId });
    }

    const hero = game.players?.[0] || null;
    const heroHole = parseCards(hero?.hole);
    const board = parseCards(game.board);

    // 26. 7-2 Offsuit postflop winner with >= 15 BB net profit
    if (heroWonPot && isSevenDeuceOffsuit(heroHole) && board.length >= 3 && heroNet >= bb * 15) {
      if (recordCounters) counters.sevenDeuceWins++;
      tryUnlock(newlyUnlocked, session, 'ach_poker_seven_deuce', { stageId });
    }

    // 27. Quads (7) or Straight Flush / Royal Flush (8) winner
    const heroCat = evaluateHeroBestCategory(game, heroHole, board);
    if (heroWonPot && heroCat >= 7) {
      if (recordCounters) counters.monsterHands++;
      tryUnlock(newlyUnlocked, session, 'ach_poker_royale', { stageId });
    }

    // 28. River soul-read hero call (>= 75% pot bet or all-in, win showdown with High Card or One Pair) x2
    if (isRiverSoulReadCall(game, heroWonPot, heroCat)) {
      if (recordCounters) counters.riverHeroCalls++;
      if (counters.riverHeroCalls >= 2) {
        tryUnlock(newlyUnlocked, session, 'ach_poker_soul_read', { stageId });
      }
    }

    // 30. Squid Kraken (>= 5 squids in a single round)
    const squidCount = extractHeroSquidCount(game);
    if (squidCount > counters.maxSquidInRound) {
      counters.maxSquidInRound = squidCount;
    }
    if (squidCount >= 5 || counters.maxSquidInRound >= 5) {
      tryUnlock(newlyUnlocked, session, 'ach_poker_squid_kraken', { stageId });
    }

    // 29. Short-stack <= 6 BB Phoenix Comeback tracking on tournaments/career stages
    if (tournament && typeof tournament === 'object' && tournament.format !== 'collusion') {
      const startStack = Number(res.startingStacks?.[0] ?? game.startingStacks?.[0] ?? NaN);
      const endStack = Number(hero?.stack ?? res.heroFinalStack ?? NaN);
      const startBB = Number.isFinite(startStack) && startStack > 0 ? startStack / bb : Infinity;
      const endBB = Number.isFinite(endStack) && endStack > 0 ? endStack / bb : Infinity;
      const minBB = Math.min(startBB, endBB);
      if (minBB <= 6 + 1e-9) {
        tournament.achShortStackSeen = true;
        tournament.achMinHeroBB = Math.min(
          Number.isFinite(tournament.achMinHeroBB) ? tournament.achMinHeroBB : Infinity,
          minBB
        );
      }

      const heroAlive = !hero?.busted && (!Number.isFinite(endStack) || endStack > 0);
      const hadShort = Boolean(
        tournament.achShortStackSeen
        || (Number.isFinite(tournament.achMinHeroBB) && tournament.achMinHeroBB <= 6 + 1e-9)
        || (Number.isFinite(tournament.minHeroBB) && tournament.minHeroBB <= 6 + 1e-9)
      );
      if (tournament.status === 'passed' && heroAlive && hadShort && !processedPhoenixTours.has(tournament)) {
        processedPhoenixTours.add(tournament);
        if (recordCounters) counters.shortStackComebacks++;
        tryUnlock(newlyUnlocked, session, 'ach_poker_phoenix_10bb', { stageId });
      }
    }

    // Quick tournament immediate pass handling if caller invoked evaluateHandAchievements after pass
    if (activeMode === 'quick' && tournament?.status === 'passed') {
      const evId = tournament.id || tournament.format || 'quick';
      if (!counters.quickWinsById[evId]) counters.quickWinsById[evId] = 1;
      const quickTotal = countQuickWins(counters);
      if (quickTotal >= 2) {
        tryUnlock(newlyUnlocked, session, 'ach_mode_quick_win', { stageId: evId });
      }
      if (quickTotal >= 6) {
        tryUnlock(newlyUnlocked, session, 'ach_mode_quick_master', { stageId: evId });
      }
    }

    // 36. Study grinder live check when reaching BOTH 200 hands AND 25 correct coach answers
    const totalHands = Math.max(counters.handsPlayed, countSessionHands(session));
    const totalCoach = Math.max(counters.coachCorrect, countSessionCoachCorrect(session));
    if (totalHands >= 200 && totalCoach >= 25) {
      tryUnlock(newlyUnlocked, session, 'ach_study_grinder', { stageId });
    }
  }

  return newlyUnlocked;
}

export function evaluateHandAchievements(session, ctx = {}) {
  const { game = null, tournament = null, activeMode = null, stage = null, bluffShown = false } = ctx || {};
  return evaluateGamePokerFeats(session, game, {
    tournament,
    activeMode,
    stage,
    bluffShown,
    recordCounters: true,
  });
}

export function evaluateCareerAchievements(session, ctx = {}) {
  const newlyUnlocked = [];
  const { session: fullSession, career } = resolveSessionParts(session);
  if (!career) return newlyUnlocked;

  const state = ensureAchievementState(career);
  const counters = state.counters;
  const axes = (career.axes && typeof career.axes === 'object') ? career.axes : {};
  const flags = (career.flags && typeof career.flags === 'object') ? career.flags : {};
  const phonePuzzle = (career.phonePuzzle && typeof career.phonePuzzle === 'object') ? career.phonePuzzle : {};
  const completedStages = Array.isArray(career.completedStages) ? career.completedStages : [];
  const stageResults = (career.stageResults && typeof career.stageResults === 'object') ? career.stageResults : {};

  const summary = ctx?.summary || null;
  const summaryPassed = Boolean(
    summary?.outcome?.status === 'passed'
    || summary?.settled?.passed === true
    || summary?.tournament?.status === 'passed'
  );
  const summaryStageId = summary?.stage?.id || (summary?.mode === 'career' ? summary?.tournament?.id : null) || null;

  const hasStage = id => Boolean(
    completedStages.includes(id)
    || stageResults[id]
    || (summaryPassed && summaryStageId === id)
  );

  const stageRank = id => {
    const r = stageResults[id]?.rank;
    if (Number.isFinite(r) && r > 0) return r;
    if (summaryPassed && summaryStageId === id && Number.isFinite(summary?.tournament?.finishRank)) {
      return summary.tournament.finishRank;
    }
    return null;
  };
  const stageRetries = id => {
    const rt = stageResults[id]?.retries ?? career.retries?.[id];
    return Number.isFinite(rt) ? rt : 0;
  };
  const stageHeroShare = id => {
    const sh = stageResults[id]?.heroShare;
    if (Number.isFinite(sh)) return sh;
    if (summaryPassed && summaryStageId === id && Number.isFinite(summary?.settled?.heroShare)) {
      return summary.settled.heroShare;
    }
    return 0;
  };
  const wonFirstPlace = id => hasStage(id) && (stageRank(id) === 1 || stageRank(id) === null);

  // Sync monotonic counters from session stats for retrospective backfill
  counters.handsPlayed = Math.max(counters.handsPlayed, countSessionHands(fullSession));
  counters.coachCorrect = Math.max(counters.coachCorrect, countSessionCoachCorrect(fullSession));

  // ---------- 1. Story Milestones (12) ----------
  if (hasStage('1-1')) tryUnlock(newlyUnlocked, session, 'ach_ch11_red_badge', { stageId: '1-1' });

  const originRepaid = Boolean(
    axes.originFundRepaid
    || axes.originLoanRepaid
    || axes.repaidOrigin
    || axes.originRepaid
    || flags.originFundRepaid
    || flags.originLoanRepaid
  );
  if (axes.ch12BustoutDone && (originRepaid || hasStage('1-2'))) {
    tryUnlock(newlyUnlocked, session, 'ach_ch12_twenty_three', { stageId: '1-2' });
  }
  if (hasStage('1-2')) tryUnlock(newlyUnlocked, session, 'ach_ch12_yellow_chips', { stageId: '1-2' });
  if (wonFirstPlace('1-3')) tryUnlock(newlyUnlocked, session, 'ach_ch13_justinian', { stageId: '1-3' });
  if (hasStage('2-1') && (stageRetries('2-1') === 0 || stageHeroShare('2-1') >= 1500)) {
    tryUnlock(newlyUnlocked, session, 'ach_ch21_old_ray', { stageId: '2-1' });
  }
  if (hasStage('2-3') && (stageRank('2-3') === 1 || stageRetries('2-3') === 0)) {
    tryUnlock(newlyUnlocked, session, 'ach_ch23_four_eight', { stageId: '2-3' });
  }

  const experienced32 = Boolean(
    hasStage('3-2')
    || axes.beverlyWipedOut
    || flags.beverlyWipedOut
    || (summaryStageId === '3-2' && summary?.outcome?.trapResolved)
  );
  if (experienced32) tryUnlock(newlyUnlocked, session, 'ach_ch32_ten_dollar_gas', { stageId: '3-2' });

  if (hasStage('4-1')) tryUnlock(newlyUnlocked, session, 'ach_ch41_redline', { stageId: '4-1' });
  if (wonFirstPlace('4-2')) tryUnlock(newlyUnlocked, session, 'ach_crown_taipei', { stageId: '4-2' });
  if (wonFirstPlace('4-3')) tryUnlock(newlyUnlocked, session, 'ach_crown_barcelona', { stageId: '4-3' });
  if (wonFirstPlace('5-2')) tryUnlock(newlyUnlocked, session, 'ach_crown_trident', { stageId: '5-2' });

  const endingId = career.endingId || summary?.settled?.ending?.id || null;
  const allFourCrowns = hasStage('4-2') && hasStage('4-3') && hasStage('5-2') && wonFirstPlace('5-4');
  if (allFourCrowns) {
    tryUnlock(newlyUnlocked, session, 'ach_grand_slam', { stageId: '5-4' });
  }

  // ---------- 2. Mystery & Branch Choices (10) ----------
  const originFund = axes.originFund || flags.originFund || axes.ORIGIN_FUND || null;
  const zoeyPierResolved = originRepaid || Boolean(
    (axes.zoeyVideoUnlocked || flags.zoeyVideoUnlocked || axes.zoeyPierCall || flags.zoeyPierCall)
    && (!axes.ch12BustoutDone || hasStage('1-2') || axes.uncleChenCleared || axes.zoeyPierCall || flags.zoeyPierCall)
  );
  if (originFund === 'FUND_ZOEY' && zoeyPierResolved) {
    tryUnlock(newlyUnlocked, session, 'ach_origin_zoey_taco', { stageId: '1-2' });
  }
  if (originFund === 'FUND_CARD' && originRepaid) {
    tryUnlock(newlyUnlocked, session, 'ach_origin_card_wolf', { stageId: '1-2' });
  }

  const familyVal = Math.max(Number(axes.family || 0), Number(axes.FAMILY || 0));
  if (familyVal >= 3 && Boolean(axes.dadOptionTalkDeep || flags.dadOptionTalkDeep)) {
    tryUnlock(newlyUnlocked, session, 'ach_family_mirror', { stageId: career.currentStageId || '1-2' });
  }

  const wingedBullCaptured = Boolean(
    axes.MYS_FOUND_EXIT130_CLUE
    || flags.MYS_FOUND_EXIT130_CLUE
    || axes.mys1_saw_dial_760
    || flags.mys1_saw_dial_760
    || (Array.isArray(phonePuzzle.captures) && phonePuzzle.captures.includes('SCAN_I5_WINGED_BULL'))
    || (!Array.isArray(phonePuzzle.captures) && phonePuzzle.captures?.SCAN_I5_WINGED_BULL)
    || phonePuzzle.capturePhotos?.SCAN_I5_WINGED_BULL
  );
  if (wingedBullCaptured) {
    tryUnlock(newlyUnlocked, session, 'ach_mys_winged_bull', { stageId: '1-2' });
  }

  const foia8841Solved = Boolean(
    axes.whistleblowMark8841
    || flags.whistleblowMark8841
    || axes.dadOptionTalkDeep
    || flags.dadOptionTalkDeep
    || axes.mys4_decoded_sec_foia
    || flags.mys4_decoded_sec_foia
    || (Array.isArray(phonePuzzle.solved) && phonePuzzle.solved.includes('MYS_X_8841'))
    || (!Array.isArray(phonePuzzle.solved) && phonePuzzle.solved?.MYS_X_8841)
  );
  if (foia8841Solved) {
    tryUnlock(newlyUnlocked, session, 'ach_mys_foia_8841', { stageId: '1-2' });
  }

  const clockTellSolved = Boolean(
    axes.CLUE_CLOCK_TELL
    || flags.CLUE_CLOCK_TELL
    || career.CLUE_CLOCK_TELL
    || (Array.isArray(phonePuzzle.solved) && phonePuzzle.solved.includes('CLOCK_TELL'))
    || (!Array.isArray(phonePuzzle.solved) && phonePuzzle.solved?.CLOCK_TELL)
  );
  if (clockTellSolved) {
    tryUnlock(newlyUnlocked, session, 'ach_mys_clock_tell', { stageId: '3-2' });
  }

  const ironLedgerMet = Boolean(
    readFlag(career, 'FLAG_AUDIT_TRAP')
    || readFlag(career, 'agentRevoked')
    || readFlag(career, 'C14_1_FIRED')
    || career.answeredThreads?.['C14.1-A'] === true
  );
  if (ironLedgerMet) {
    tryUnlock(newlyUnlocked, session, 'ach_iron_ledger', { stageId: career.currentStageId || '4-2' });
  }

  if (endingId) {
    const eid = String(endingId);
    if (TRUE_ENDING_IDS.has(eid)) {
      tryUnlock(newlyUnlocked, session, 'ach_end_true_highway', { stageId: '5-4' });
    } else if (COLD_PEAK_ENDING_IDS.has(eid)) {
      tryUnlock(newlyUnlocked, session, 'ach_end_cold_peak', { stageId: '5-4' });
    } else if (HOMECOMING_ENDING_IDS.has(eid)) {
      tryUnlock(newlyUnlocked, session, 'ach_end_homecoming', { stageId: '5-4' });
    }
  }

  // ---------- 3. Tournament Phoenix Comeback & Retrospective Poker Backfill ----------
  if (summary && summaryPassed && summary.tournament && summary.tournament.format !== 'collusion') {
    const t = summary.tournament;
    const hero = t.game?.players?.[0];
    const heroAlive = !hero?.busted && (hero?.stack == null || hero.stack > 0);
    const hadShort = Boolean(
      t.achShortStackSeen
      || (Number.isFinite(t.achMinHeroBB) && t.achMinHeroBB <= 6 + 1e-9)
      || (Number.isFinite(t.minHeroBB) && t.minHeroBB <= 6 + 1e-9)
    );
    if (heroAlive && hadShort && !processedPhoenixTours.has(t)) {
      processedPhoenixTours.add(t);
      counters.shortStackComebacks++;
      tryUnlock(newlyUnlocked, session, 'ach_poker_phoenix_10bb', { stageId: summaryStageId || t.id || career.currentStageId });
    }
  }

  // Counter-based retrospective poker unlocks (for saves that already accumulated counters)
  if (counters.handsWon >= 10) tryUnlock(newlyUnlocked, session, 'ach_poker_first_pot');
  if (counters.bigPot50bb >= 1) tryUnlock(newlyUnlocked, session, 'ach_poker_monster_pot');
  if (counters.heroBluffsShown >= 3) tryUnlock(newlyUnlocked, session, 'ach_poker_show_bluff');
  if (counters.sevenDeuceWins >= 1) tryUnlock(newlyUnlocked, session, 'ach_poker_seven_deuce');
  if (counters.monsterHands >= 1) tryUnlock(newlyUnlocked, session, 'ach_poker_royale');
  if (counters.riverHeroCalls >= 2) tryUnlock(newlyUnlocked, session, 'ach_poker_soul_read');
  if (counters.shortStackComebacks >= 1) tryUnlock(newlyUnlocked, session, 'ach_poker_phoenix_10bb');
  if (counters.maxSquidInRound >= 5) tryUnlock(newlyUnlocked, session, 'ach_poker_squid_kraken');

  // Scan saved session.hands history retrospectively without inflating counters
  if (Array.isArray(fullSession?.hands) && fullSession.hands.length) {
    for (const h of fullSession.hands) {
      const hg = h?.game || h;
      if (!hg?.result) continue;
      const backfilled = evaluateGamePokerFeats(session, hg, { recordCounters: false });
      for (const item of backfilled) newlyUnlocked.push(item);
    }
  }

  // ---------- 4. Modes, Puzzles & Study Grinder (6) ----------
  const explicitQuickId = typeof ctx?.quickEventId === 'string' && ctx.quickEventId.trim()
    ? ctx.quickEventId.trim()
    : null;
  if (explicitQuickId) {
    counters.quickWinsById[explicitQuickId] = Math.max(1, nonNegInt(counters.quickWinsById[explicitQuickId]));
  }
  if (summary?.mode === 'quick' && summaryPassed) {
    const qId = explicitQuickId || summary.tournament?.id || summary.tournament?.format || 'quick';
    counters.quickWinsById[qId] = Math.max(1, nonNegInt(counters.quickWinsById[qId]));
  }

  const distinctQuickWins = countQuickWins(counters);
  if (distinctQuickWins >= 2) {
    tryUnlock(newlyUnlocked, session, 'ach_mode_quick_win', { stageId: explicitQuickId || summary?.tournament?.id || 'quick' });
  }
  if (distinctQuickWins >= 6) {
    tryUnlock(newlyUnlocked, session, 'ach_mode_quick_master', { stageId: explicitQuickId || summary?.tournament?.id || 'quick' });
  }

  const puzStats = getPuzzleStats(career, ctx?.puzzleSolved || null);
  if (puzStats.sCount >= 5) {
    tryUnlock(newlyUnlocked, session, 'ach_puz_first_s', { stageId: 'endgame' });
  }
  if (puzStats.clearedCount >= 20 && puzStats.sCount >= 10) {
    tryUnlock(newlyUnlocked, session, 'ach_puz_18_cleared', { stageId: 'endgame' });
  }
  if (puzStats.clearedCount >= 36 && puzStats.sCount >= 24) {
    tryUnlock(newlyUnlocked, session, 'ach_puz_36_grandmaster', { stageId: 'endgame' });
  }

  if (counters.handsPlayed >= 200 && counters.coachCorrect >= 25) {
    tryUnlock(newlyUnlocked, session, 'ach_study_grinder', { stageId: career.currentStageId || 'study' });
  }

  return newlyUnlocked;
}

function buildProgress(ach, { counters, crownsCleared, quickWinCount, clearedPuzzles, sPuzzles, handsPlayed, coachCorrect, unlocked }) {
  if (ach.progressMax == null) return null;
  if (ach.id === 'ach_grand_slam') return { current: unlocked ? 4 : Math.min(4, crownsCleared), max: 4 };
  if (ach.id === 'ach_poker_first_pot') return { current: unlocked ? 10 : Math.min(10, counters.handsWon || 0), max: 10 };
  if (ach.id === 'ach_poker_show_bluff') return { current: unlocked ? 3 : Math.min(3, counters.heroBluffsShown || 0), max: 3 };
  if (ach.id === 'ach_poker_soul_read') return { current: unlocked ? 2 : Math.min(2, counters.riverHeroCalls || 0), max: 2 };
  if (ach.id === 'ach_poker_squid_kraken') return { current: unlocked ? 5 : Math.min(5, counters.maxSquidInRound || 0), max: 5 };
  if (ach.id === 'ach_mode_quick_win') return { current: unlocked ? 2 : Math.min(2, quickWinCount), max: 2 };
  if (ach.id === 'ach_mode_quick_master') return { current: unlocked ? 6 : Math.min(6, quickWinCount), max: 6 };
  if (ach.id === 'ach_puz_first_s') return { current: unlocked ? 5 : Math.min(5, sPuzzles), max: 5 };
  if (ach.id === 'ach_puz_18_cleared') return { current: unlocked ? 20 : Math.min(20, clearedPuzzles), max: 20 };
  if (ach.id === 'ach_puz_36_grandmaster') return { current: unlocked ? 36 : Math.min(36, clearedPuzzles), max: 36 };
  if (ach.id === 'ach_study_grinder') {
    const handsCur = Math.min(200, handsPlayed);
    const coachCur = Math.min(25, coachCorrect);
    if (handsCur >= 200 && coachCur < 25) return { current: unlocked ? 25 : coachCur, max: 25 };
    return { current: unlocked ? 200 : handsCur, max: 200 };
  }
  return { current: unlocked ? ach.progressMax : 0, max: ach.progressMax };
}

export function getAchievementSummary(session) {
  const { session: fullSession, career } = resolveSessionParts(session);
  const state = career ? ensureAchievementState(career) : ensureAchievementState({});
  const unlockedMap = state.unlocked || {};
  const counters = state.counters || DEFAULT_COUNTERS;

  const completedSet = new Set(Array.isArray(career?.completedStages) ? career.completedStages : []);
  const crownsCleared = ['4-2', '4-3', '5-2', '5-4'].filter(id => completedSet.has(id) || Boolean(career?.stageResults?.[id])).length;
  const quickWinCount = countQuickWins(counters);
  const { clearedCount: clearedPuzzles, sCount: sPuzzles } = getPuzzleStats(career);
  const handsPlayed = Math.max(counters.handsPlayed, countSessionHands(fullSession));
  const coachCorrect = Math.max(counters.coachCorrect, countSessionCoachCorrect(fullSession));

  const byCategory = {};
  for (const cat of ACHIEVEMENT_CATEGORIES) {
    byCategory[cat.id] = {
      id: cat.id,
      label: cat.label,
      desc: cat.desc,
      total: 0,
      unlocked: 0,
      unlockedCount: 0,
      points: 0,
      maxPoints: 0,
      pct: 0,
    };
  }

  let unlockedCount = 0;
  let points = 0;

  const items = ACHIEVEMENTS.map(ach => {
    const rec = unlockedMap[ach.id] || null;
    const unlocked = Boolean(rec);
    const catBucket = byCategory[ach.category];
    catBucket.total++;
    catBucket.maxPoints += ach.points;
    if (unlocked) {
      unlockedCount++;
      points += ach.points;
      catBucket.unlocked++;
      catBucket.unlockedCount++;
      catBucket.points += ach.points;
    }

    const redact = Boolean(ach.secret && !unlocked);
    const progress = buildProgress(ach, { counters, crownsCleared, quickWinCount, clearedPuzzles, sPuzzles, handsPlayed, coachCorrect, unlocked });

    return {
      ...ach,
      unlocked,
      unlockedAt: unlocked ? (rec.at ?? rec.unlockedAt ?? null) : null,
      unlockedStageId: unlocked ? (rec.stageId ?? rec.unlockedStageId ?? null) : null,
      displayTitle: redact ? SECRET_REDACTED.displayTitle : ach.title,
      displaySubtitle: redact ? SECRET_REDACTED.displaySubtitle : ach.subtitle,
      displayFlavor: redact ? SECRET_REDACTED.displayFlavor : ach.flavor,
      displayIconId: redact ? SECRET_REDACTED.displayIconId : ach.iconId,
      conditionHint: redact ? SECRET_REDACTED.conditionHint : ach.conditionHint,
      progress,
    };
  });

  for (const cat of Object.values(byCategory)) {
    cat.pct = cat.total > 0 ? Math.round((cat.unlockedCount / cat.total) * 100) : 0;
  }

  const total = ACHIEVEMENTS.length;
  const pct = total > 0 ? Math.round((unlockedCount / total) * 100) : 0;
  const { rankTitle, rankTier } = computeRank(points);

  return {
    total,
    unlockedCount,
    points,
    maxPoints: MAX_POINTS,
    pct,
    rankTitle,
    rankTier,
    byCategory,
    items,
  };
}
