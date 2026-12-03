// Chapter 2-1《大道现金桌》— Full-Scale Ink-Native Mainline & Companion Discovery Script
// 100% Aligned with docs/story_master_outline.md (Act 2 Ch 4), CLAUDE.md & ink_narrative_pipeline.md
// Showcases Inkle `ink` Engine Native Strengths:
//   1. `LIST` finite-state algebra (`VegasClues`, `TellDiscipline`) + `LIST_COUNT` synthesis
//   2. Automatic weave/knot visit counters (`countAllVisits`: `{s2_old_ray_tell.asked_cap}`, `{disc_21_room206_hal}`)
//   3. Parameterized reusable Tunnels (`=== tunnel_notebook_log(entry) === ... ->->`)
//   4. Stopping/sequence text (`{!首次|复访}`) + Cross-chapter `EXTERNAL` queries (`get_bankroll`, `get_axis`, `has_flag`)
//   5. Dual Photo `ⓘ` EXIF Re-entry Unlocks (`sora_wasabi_choices` & `danny_garage_c41_choices` with `# exif_unlock`)
// Strict Editorial Calibration:
//   - Single playthrough path per knot: 2~3 choice turns, 18~25 crisp short bubbles
//   - Young-person single bubble strictly <= 18 chars; verbatim choice strictly 4~16 chars
//   - Exact 20.0% first-person mental state (12/60) : 80.0% verbatim sent lines (48/60)

EXTERNAL get_bankroll()
EXTERNAL get_axis(name)
EXTERNAL has_flag(name)

// Ink Native Finite-State Sets (`LIST`)
LIST VegasClues = omc_nit_tell, aria_graveyard_lore, ray_thumb_tell, sora_blocker_style, sora_salon_card, hal_backing_warning, danny_atm_reload
LIST TellDiscipline = (raw_online), caught_pinching, taped_200_reps, stoic_uniform

VAR dad_0dte_known = false
VAR vegas_pact_mode = "free_ride"
VAR c41_loan_mode = "none"

=== function clue_count() ===
~ return LIST_COUNT(VegasClues)

=== function is_strict_pact() ===
~ return vegas_pact_mode == "strict_ledger" or has_flag("vegasPactStrict")

=== function is_zoey_warm() ===
~ return has_flag("zoeyWarm") or get_axis("zoey") >= 15

// Ink Native Parameterized Tunnel: Black Hardcover Grid Notebook Micro-Staging
=== tunnel_notebook_log(page_note) ===
# tell: {拔开0.4mm极细黑笔帽，翻开黑色硬壳方格本新起一页记下|指尖按住黑色硬壳方格本页脚，在空白格里补上一行}——「{page_note}」
->->

-> s1_danny_drained_pool

// ============================================================================
// S1-A · 后街 $69 干泳池老酒店与三大牌室温差摸底（3 轮 · 21~23 气泡）
// 【心境配额 1/12】：跨章联动 `1-3` `vegas_pact_mode` 与 `1-1` 吴太退押金记忆
// ============================================================================
=== s1_danny_drained_pool ===
# contact: Danny
# channel: imessage
# stamp: [ANCHOR: S1_PARADISE_DRY_POOL]
# card: photo_motel_dry_pool
# delay_ms: 850
# slot: s21-pool-1
Danny: [图片：二楼铁栏杆俯拍抽干见底的裂缝水泥泳池与远处霓虹塔尖]
# delay_ms: 780
# slot: s21-pool-2
Danny: 一滴水没有还敢收45刀度假费😂
# delay_ms: 750
# slot: s21-pool-3
Danny: 走廊制冰机倒活的，刚打了一桶
{
    - has_flag("wuDepositRecovered"):
        # delay_ms: 780
        # slot: s21-pool-3w
        Danny: 比南湾吴太扣押金还能抢钱
    - else:
        # delay_ms: 780
        # slot: s21-pool-3n
        Danny: 池底干棕榈叶厚得能直接点篝火了
}
# delay_ms: 800
# slot: s21-pool-4
Danny: 顺手刷了下大道三家排队表
# delay_ms: 780
# slot: s21-pool-5
Danny: 百乐宫5/10排十八个，冷气巨足

* [先把双屏架好，傍晚过去排号]
    # slot: s21-pool-r1a-1
    我: 先把遮光帘拉死架好双屏
    # slot: s21-pool-r1a-2
    我: 垫口东西傍晚去百乐宫排5/10
    # delay_ms: 780
    # slot: s21-pool-r1a-3
    Danny: 妥，我先把咱俩名字挂队上

* [四十五块买桶冰块……这破旅馆真会做生意]
    # draft_erase: 早知道多花几十住正经赌场酒店了
    # hesitate_ms: 950
    # slot: s21-pool-r1b-1
    我: 能落脚就行，院里还免停车费
    # delay_ms: 780
    # slot: s21-pool-r1b-2
    Danny: 也是，主街泊车一天还得三十刀

-
~ VegasClues += omc_nit_tell
# delay_ms: 820
# slot: s21-pool-mid1-1
Danny: 刚在冰机边听下班荷官聊了嘴
# delay_ms: 800
# slot: s21-pool-mid1-2
Danny: 百乐宫白天全是零三年老白男
# delay_ms: 780
# slot: s21-pool-mid1-3
Danny: 抱咖啡等坚果，天天骂软件毁牌
# delay_ms: 800
# slot: s21-pool-mid1-4
Danny: 永利走廊坐满背范围表的连帽衫
# delay_ms: 820
# slot: s21-pool-mid1-5
Danny: 阿丽雅过两点直接变凌晨疯人班

* [先拿5/10老头桌热身练推码]
    # slot: s21-pool-r2a-1
    我: 头两天先打百乐宫5/10热身
    # slot: s21-pool-r2a-2
    我: 线上转现场，先把拿牌推码练顺
    # delay_ms: 780
    {
        - is_strict_pact():
            # slot: s21-pool-r2a-3s
            Danny: 记着账呢，我锁死隔壁2/5封顶桌
        - else:
            # slot: s21-pool-r2a-3f
            Danny: 行，我打隔壁2/5封顶桌探路
    }

* (asked_graveyard) [凌晨疯人班底池能翻多大？]
    ~ VegasClues += aria_graveyard_lore
    # slot: s21-pool-r2b-1
    我: 阿丽雅两点后底池能翻多大？
    # delay_ms: 800
    # slot: s21-pool-r2b-2
    Danny: 游客散光只剩醉少爷和失眠鲨鱼
    # delay_ms: 780
    # slot: s21-pool-r2b-3
    Danny: 听说5/10经常推出五万刀大锅

-
# delay_ms: 800
# slot: s21-pool-mid2-1
Danny: 收工回来顺路拎打廉价冰啤
# delay_ms: 750
# slot: s21-pool-mid2-2
Danny: 坐空泳池深水区台阶吹风正好

* [行，带包盐焗花生，六点发车]
    # slot: s21-pool-r3a-1
    我: 行，顺手抓包盐焗花生
    # slot: s21-pool-r3a-2
    我: 六点整拿房卡楼下发车
    # delay_ms: 750
    # effect: danny=2,vegasPoolBeer=true
    # slot: s21-pool-r3a-3
    Danny: 收到，冲把脸就下楼

* [先把45块泳池税赢回来再喝]
    # slot: s21-pool-r3b-1
    我: 先把45块干泳池税赢回来再喝
    # slot: s21-pool-r3b-2
    我: 六点楼下见
    # delay_ms: 750
    # effect: danny=1,ego=1,vegasPoolBeer=true
    # slot: s21-pool-r3b-3
    Danny: 笑死，冲把凉水脸六点下楼

-
-> DONE

// ============================================================================
// S1-B · 湾区雨夜 Bay 101 霓虹与前司师弟阿杰问候（2 轮 · 18~20 气泡）
// 【心境配额 2/12】：阿杰 INFP-T 零粗口，陈廷严守分寸零炫耀零保姆腔
// ============================================================================
=== s1_ajie_bay101 ===
# contact: 阿杰
# channel: imessage
# stamp: [ANCHOR: S1_AJIE_BAY101_RAIN]
# card: photo_bay101_neon
# delay_ms: 900
# slot: s21-ajie-1
阿杰: [图片：圣何塞雨夜湿沥青路面上倒映着Bay 101俱乐部的霓虹灯牌]
# delay_ms: 820
# slot: s21-ajie-2
阿杰: 刚下外包晚班路过圣何塞这儿
# delay_ms: 800
# slot: s21-ajie-3
阿杰: 看见灯牌想起Danny说你去赌城了
# delay_ms: 780
# slot: s21-ajie-4
阿杰: 真去那边打比赛了吗哥？

* [过来待几周，先打打线下常规桌]
    # slot: s21-ajie-r1a-1
    我: 嗯，过来待几周换换脑子
    # slot: s21-ajie-r1a-2
    我: 先打线下常规桌练手，没报大赛
    # delay_ms: 820
    # slot: s21-ajie-r1a-3
    阿杰: 真好啊，湾里这周又在下冷雨

* [没必要跟前司同事聊太多牌桌的事……平淡带过吧]
    # draft_erase: 刚赢下两万六凑了三万多本金过来冲一把
    # hesitate_ms: 980
    # slot: s21-ajie-r1b-1
    我: 陪Danny自驾过来转转，玩几把小牌
    # delay_ms: 820
    # slot: s21-ajie-r1b-2
    阿杰: 真羡慕还能出门透口气

-
# delay_ms: 850
# slot: s21-ajie-mid-1
阿杰: 外包组天天九点半下班，闷死了
# delay_ms: 820
# slot: s21-ajie-mid-2
阿杰: 抢你代码的Kevin在新厂天天背锅
# delay_ms: 800
# slot: s21-ajie-mid-3
阿杰: 我每次路过这灯牌都不敢往里迈
# slot: s21-ajie-mid-4
我: 圣何塞那家盲注结构贼凶
# slot: s21-ajie-mid-5
我: 没备足三十个买入进去纯送菜
# delay_ms: 820
# slot: s21-ajie-mid-6
阿杰: 听着就肉疼，我还是老实搬砖吧
# delay_ms: 800
# slot: s21-ajie-mid-7
阿杰: 对了林哥上周吃面还问起你了
# slot: s21-ajie-mid-8
我: 下回碰面替我向林哥问好

* [不进门最好，里头九成是交学费的]
    # slot: s21-ajie-r2a-1
    我: 不进门最好，里头九成交学费
    # slot: s21-ajie-r2a-2
    我: 攒够外包跳槽资历早点回正轨
    # delay_ms: 820
    # effect: rep=2
    # slot: s21-ajie-r2a-3
    阿杰: 记住了哥，祝你在那边一切顺利
    # slot: s21-ajie-r2a-4
    我: 谢了，回见

* [先把流水攒住，改简历随时发我]
    # slot: s21-ajie-r2b-1
    我: 先把工资流水攒住，年底看机会
    # slot: s21-ajie-r2b-2
    我: 要改简历随时发我私人邮箱
    # delay_ms: 820
    # effect: rep=2,ego=-1
    # slot: s21-ajie-r2b-3
    阿杰: 太感谢哥了🙏不耽误你忙啦
    # slot: s21-ajie-r2b-4
    我: 嗯

-
-> DONE

// ============================================================================
// S2-0 · 第一局 $5/$10 连遭三次“透视级”秒弃收工闷气夜聊（2 轮 · 19~21 气泡）
// 【心境配额 3/12】：刚下桌推门走向春山路拉面馆前，复盘诡异的“透明底牌”挫败感
// ============================================================================
=== s2_danny_soulread_vent ===
~ TellDiscipline = caught_pinching
# contact: Danny
# channel: imessage
# stamp: [ANCHOR: S2_510_SOULREAD_NIGHT]
# card: photo_graveyard_rack
# delay_ms: 850
# slot: s21-vent-1
我: [图片：百乐宫九号桌收工时少了两摞绿码的筹码盒]
# slot: s21-vent-2
我: 先撤了，去春山路吃碗热拉面
# delay_ms: 800
# slot: s21-vent-3
Danny: ？？这才一点半你怎么下桌了
# delay_ms: 780
# slot: s21-vent-4
Danny: 九号桌那帮老头不是挺好打的吗
# slot: s21-vent-5
我: 邪门透了，跟底牌明着发一样
# slot: s21-vent-6
我: 连拿三把暗三条打价值重注
# slot: s21-vent-7
我: 对面戴老花镜那老头连数两秒都不到
# slot: s21-vent-8
我: 顶对顶踢脚直接亮牌秒扔

* [反过来偷一把空气，当场被他秒抓]
    # slot: s21-vent-r1a-1
    我: 第四把憋着火拿破顺听牌偷了一枪
    # slot: s21-vent-r1a-2
    我: 他眼皮都不抬直接扔一颗码抓我鸡
    # delay_ms: 820
    # slot: s21-vent-r1a-3
    Danny: 卧槽？？牌背不会有问题吧

* [四秒八节奏卡得死死的……到底哪儿漏了破绽？]
    # draft_erase: 难道线下发牌机跟那帮老常客有什么猫腻
    # hesitate_ms: 1020
    # slot: s21-vent-r1b-1
    我: 出手时间全卡在四秒八，一秒没差
    # slot: s21-vent-r1b-2
    我: 可我一拿真牌他就像长了透视眼
    # delay_ms: 820
    # slot: s21-vent-r1b-3
    Danny: 连弃三把顶对这也太邪门了

-
# delay_ms: 800
# slot: s21-vent-mid-1
Danny: 百乐宫发牌靴每半小时换一副新牌
# delay_ms: 780
# slot: s21-vent-mid-2
Danny: 老白男肯定没胆子在监控底下出千
# slot: s21-vent-mid-3
我: 不是牌的问题，肯定是我身上有马脚
# delay_ms: 780
# slot: s21-vent-mid-3b
Danny: 先吃口热面缓一下，别自己钻牛角尖
# slot: s21-vent-mid-3c
我: 嗯，刚推门进面馆坐下
# delay_ms: 800
# slot: s21-vent-mid-4
Danny: 你在春山路哪家面馆？待会儿捎我

* [红灯笼博多拉面，靠门第二桌]
    # slot: s21-vent-r2a-1
    我: 红灯笼那家博多拉面，靠门拼桌呢
    # slot: s21-vent-r2a-2
    我: 对面坐了个拿折刀削苹果的白人老头
    # delay_ms: 800
    # effect: soulReadFrustrated=true
    # slot: s21-vent-r2a-3
    Danny: 行，我打完这圈两点半门口汇合

* [你打完先回旅馆，我想静静复盘]
    # slot: s21-vent-r2b-1
    我: 今晚不拼车了，吃完面我自己走回去
    # slot: s21-vent-r2b-2
    我: 不把这马脚揪出来明晚没法上桌
    # delay_ms: 800
    # effect: ego=1,soulReadFrustrated=true
    # slot: s21-vent-r2b-3
    Danny: 行吧，别跟老石头较劲，回屋聊

* [快两点了，赢了四百就见好收工]
    # slot: s21-vent-r2c-1
    我: 你那边2/5赢了四百就见好收工
    # slot: s21-vent-r2c-2
    我: 别耗到两点跟疯人班硬碰
    # delay_ms: 800
    # effect: rep=1,soulReadFrustrated=true
    # slot: s21-vent-r2c-3
    Danny: 安啦，打完这把按钮位就去兑码

-
-> DONE

// ============================================================================
// S2-A · 春山路拉面馆点破“左手大拇指掐顶码”后老 Ray 短信（2 轮 · 18~20 气泡）
// 【心境配额 4/12】：老 Ray ISTP-A 绿气泡 SMS，植入 Ink Tunnel 方格本记录与 `(asked_cap)` 访问记忆
// ============================================================================
=== s2_old_ray_tell ===
~ VegasClues += ray_thumb_tell
~ TellDiscipline = taped_200_reps
# contact: 老 Ray
# channel: sms
# stamp: [ANCHOR: S2_OLD_RAY_SMS]
# card: photo_ray_cherry_pie
# delay_ms: 1100
# slot: s21-ray-1
老 Ray: [彩信照片：公路餐吧搪瓷盘里的黑樱桃派配黑咖啡，桌角压着1921年摩根银元]
# delay_ms: 950
# slot: s21-ray-2
老 Ray: 昨晚回旅馆对着镜子练推码了？
# delay_ms: 980
# slot: s21-ray-3
老 Ray: 大拇指别悬顶上，虎口卡侧面平推。
# delay_ms: 960
# slot: s21-ray-3b
老 Ray: 食指搭边，落桌别带脆响。
# delay_ms: 1020
# slot: s21-ray-4
老 Ray: 练顺了去永利排十刀二十五刀，百乐宫那帮老石头榨不出油。

* [缠着胶布练了两百遍，今晚去永利]
    # slot: s21-ray-r1a-1
    我: 缠着白胶布练了两百遍，改掉了
    # slot: s21-ray-r1a-2
    我: 今晚就去永利10/25试水
    # delay_ms: 980
    # slot: s21-ray-r1a-3
    老 Ray: 嗯。永利那帮连帽衫迷信翻前表，转牌加注就慌。

* [隔着两张桌子都被他看穿了……这退伍老头眼睛真毒]
    # draft_erase: 您昨晚坐哪桌怎么连我被弃哪三把都看见了
    # hesitate_ms: 1050
    # slot: s21-ray-r1b-1
    我: 昨晚多亏您点破，少交好几千学费
    # slot: s21-ray-r1b-2
    我: 改天春山路拉面我请
    # delay_ms: 980
    # slot: s21-ray-r1b-3
    老 Ray: 十块钱的面留着买码吧。去永利深码桌见真章。

-
# delay_ms: 980
# slot: s21-ray-mid-1
老 Ray: 深码桌买入两千五起，别带怕输的钱上桌。
# delay_ms: 980
# slot: s21-ray-mid-1b
老 Ray: 线上打惯的人爱盯筹码数，现场先盯人手腕和呼吸。
# slot: s21-ray-mid-1c
我: 难怪昨晚那老头光盯我左手不看牌面
# delay_ms: 980
# slot: s21-ray-mid-1d
老 Ray: 那老家伙在百乐宫蹲了十九年，专吃线上下来的生瓜蛋子。
# delay_ms: 1000
# slot: s21-ray-mid-2
老 Ray: 永利要是撞见戴棒球帽爱推超池的姑娘，盯死她的阻断牌。
# delay_ms: 960
# slot: s21-ray-mid-3
老 Ray: 别被她桌下笑眯眯的样子骗了。
# slot: s21-ray-mid-4
我: 永利十刀二十五刀一般几点开好桌？
# delay_ms: 960
# slot: s21-ray-mid-5
老 Ray: 晚饭后八点半，周末能一路打到天亮。

* [记下了，强牌空气全走一套动作]
    ~ TellDiscipline = stoic_uniform
    -> tunnel_notebook_log("P.14 · 虎口侧面平推，强牌空气同速同尺") ->
    # slot: s21-ray-r2a-1
    我: 记进方格本了，强弱牌全走同一套动作
    # delay_ms: 950
    # effect: rep=2,thumbTellFixed=true,metOldRay=true
    # slot: s21-ray-r2a-2
    老 Ray: 手稳心才稳。桌下见。
    # slot: s21-ray-r2a-3
    我: 回见Ray叔。

* (asked_cap) [戴棒球帽的姑娘？永利那边的熟客？]
    ~ TellDiscipline = stoic_uniform
    -> tunnel_notebook_log("P.14 · 永利10/25留神棒球帽超池常客阻断牌") ->
    # slot: s21-ray-r2b-1
    我: 戴棒球帽的姑娘？是永利头牌常客？
    # delay_ms: 950
    # effect: ego=1,thumbTellFixed=true,metOldRay=true
    # slot: s21-ray-r2b-2
    老 Ray: 撞上你就认出来了，故事讲得凶得很。走了。
    # slot: s21-ray-r2b-3
    我: 好，今晚去会会。

-
-> DONE

// ============================================================================
// S2-B · 老妈北京初夏冰西瓜与老陈头戒酒关书房伏笔（2 轮 · 18~20 气泡）
// 【心境配额 5/12】：老妈 ESFJ-A 唯一合法叮嘱权，跨章联动 `dad0dteKnown` 零期权剧透
// ============================================================================
=== s2_mom_watermelon ===
# contact: 老妈
# channel: sms
# stamp: [ANCHOR: S2_MOM_WATERMELON]
# card: photo_mom_watermelon
# delay_ms: 1150
# slot: s21-mom-1
老妈: [彩信照片：玻璃果盘里切好的沙瓤冰西瓜，阳台蓝绣球开得正旺]
# delay_ms: 1000
# slot: s21-mom-2
老妈: 廷廷，北京这两天一下蹿到三十度啦
# delay_ms: 980
# slot: s21-mom-3
老妈: 刚切了半个庞各庄沙瓤瓜，可甜了
# delay_ms: 1050
# slot: s21-mom-4
老妈: 看预报你们沙漠那边都四十度了，多喝水别上火啊

* [室内冷气足着呢，蓝绣球开得真满]
    # slot: s21-mom-r1a-1
    我: 屋里冷气跟冰窖一样，热不着
    # slot: s21-mom-r1a-2
    我: 阳台那盆蓝绣球今年开得真满
    # delay_ms: 980
    # slot: s21-mom-r1a-3
    老妈: 天天早起浇淘米水呢😊

* [刚搬了两提水，冰瓜您放放再吃]
    # slot: s21-mom-r1b-1
    我: 刚在超市搬了两提矿泉水搁屋里
    # slot: s21-mom-r1b-2
    我: 冰镇瓜太凉，您放十分钟再吃
    # delay_ms: 980
    # slot: s21-mom-r1b-3
    老妈: 知道啦，就吃两小牙解解馋😊

-
# delay_ms: 1050
# slot: s21-mom-mid-1
老妈: 对了，你爸这阵子晚饭连酒都不沾了
# delay_ms: 1020
# slot: s21-mom-mid-2
老妈: 吃完就关进书房按计算器核对旧账本
# delay_ms: 1020
# slot: s21-mom-mid-3
老妈: 前天还问我你旅游签批没，嘴硬不让我提
# slot: s21-mom-mid-4
我: 他自己身体检查指标都还正常吧
# delay_ms: 1000
# slot: s21-mom-mid-5
老妈: 空腹血糖降下来了，就是夜里睡得浅
# delay_ms: 980
# slot: s21-mom-mid-6
老妈: 书房台灯常常亮到一两点才熄
# slot: s21-mom-mid-7
我: 让他在家少操闲心，傍晚多去公园散步
# delay_ms: 960
# slot: s21-mom-mid-8
老妈: 说他也不听，就认他那本破账册

* [戒酒护肝是好事，延期回执早拿到了]
    # slot: s21-mom-r2a-1
    我: 戒酒护肝挺好，省得血压又高
    # slot: s21-mom-r2a-2
    我: 延期回执早锁包里了，您放心
    # delay_ms: 980
    # effect: family=1
    # slot: s21-mom-r2a-3
    老妈: 那就好，少熬夜按点吃饭啊儿子
    # slot: s21-mom-r2a-4
    我: 好，知道了妈

* [心里清楚书房门后头在算什么窟窿……别戳破让妈跟着悬心了]
    {
        - dad_0dte_known or has_flag("dad0dteKnown"):
            # draft_erase: 他哪是算厂里旧账，是在算券商强平窟窿
        - else:
            # draft_erase: 他不打电话训人我耳根正好清静
    }
    # hesitate_ms: 1100
    # slot: s21-mom-r2b-1
    我: 挺好的，年底前我把这边手续理顺就稳了
    # delay_ms: 980
    # effect: family=1,rep=1
    # slot: s21-mom-r2b-2
    老妈: 嗯嗯你在外头平平安安妈就踏实👍👍
    # slot: s21-mom-r2b-3
    我: 您早点歇着妈

-
-> DONE

// ============================================================================
// S3 · 凌晨四点春山路辣豆腐汤后：Sora 陌生号码首信 + 照片 ⓘ 动态解锁永利私密厅黑卡
// （3 轮 · 20~24 气泡 · 【心境配额 6/12】· 去网文油腻腔纯松弛真人口吻）
// ============================================================================
=== s3_sora_wasabi_bet ===
~ VegasClues += sora_blocker_style
# contact: Sora
# channel: imessage
# stamp: [ANCHOR: S3_SORA_3AM_WASABI]
# card: photo_sora_neon_35mm
# delay_ms: 900
# slot: s21-sora-1
Sora: [图片：春山路霓虹车窗反光里的半张侧脸与透明手机壳背面折好的20美金（点 ⓘ 查看）]
# delay_ms: 820
# slot: s21-sora-2
Sora: 到房间了
# delay_ms: 780
# slot: s21-sora-3
Sora: 谢啦，凌晨那口热汤救命了
# delay_ms: 800
# slot: s21-sora-4
Sora: 你那二十块我塞手机壳里辟邪了
# delay_ms: 780
# slot: s21-sora-5
Sora: 刚下车忘留号，Sora
-> sora_wasabi_choices

=== sora_wasabi_choices ===
# contact: Sora
# channel: imessage

* {has_flag("soraExif21Seen")} # exif_unlock [手机壳里露着张永利黑金卡？]
    ~ VegasClues += sora_salon_card
    # slot: s21-sora-exif-1
    我: 二十块底下露着半截黑金卡
    # slot: s21-sora-exif-2
    我: 永利楼上私密厅的门禁？
    # delay_ms: 920
    # slot: s21-sora-exif-3
    Sora: ？这你都能看清
    # delay_ms: 820
    # effect: sora=5,ego=1,spottedSoraSalonCard=true
    # slot: s21-sora-exif-4
    Sora: 车窗反光糊成那样你拿放大镜看的
    # delay_ms: 800
    # slot: s21-sora-exif-5
    Sora: 是楼上包厢卡，周五那边有局

* [存好了，陈廷，桌上叫Justin]
    # slot: s21-sora-r1a-1
    我: 存好了，陈廷，桌上叫Justin
    # delay_ms: 820
    # slot: s21-sora-r1a-2
    Sora: 行，记下了
    # delay_ms: 800
    # slot: s21-sora-r1a-3
    Sora: 对了你弃我那两把前是不是在默数
    # slot: s21-sora-r1a-4
    我: 这都被你看见了？
    # delay_ms: 780
    # slot: s21-sora-r1a-5
    Sora: 两把都卡在四五秒，准得跟闹钟似的

* [那二十块纯属那老哥眼神太差]
    # slot: s21-sora-r1b-1
    我: 那二十块纯属隔壁老哥喝懵了
    # slot: s21-sora-r1b-2
    我: 谁能把绿芥末当牛油果酱铲啊
    # delay_ms: 820
    # slot: s21-sora-r1b-3
    Sora: 笑死，他呛得后头那桌全站起来了
    # delay_ms: 780
    # slot: s21-sora-r1b-4
    Sora: 下回换个正常点的再赌二十

-
# delay_ms: 850
# slot: s21-sora-mid1-1
Sora: 不过最后那把顶两对真能忍住啊
# delay_ms: 820
# slot: s21-sora-mid1-2
Sora: 桌上那几个连帽衫小孩肯定跟到底了
# slot: s21-sora-mid1-3
我: 你转牌打太重了，不太像暗三条
# delay_ms: 800
# slot: s21-sora-mid1-4
Sora: 行吧，被你算穿了

* [就是没想到真拿单张黑桃A硬推]
    # slot: s21-sora-r2a-1
    我: 就是没想到你真拿单张黑桃A硬推
    # slot: s21-sora-r2a-2
    我: 不翻那一下我这会儿还在复盘
    # delay_ms: 820
    # slot: s21-sora-r2a-3
    Sora: 看你弃那么纠结，给你个痛快

* [刚认识第一晚……先别主动打听她周五那场高额局了]
    {
        - s2_old_ray_tell.asked_cap:
            # draft_erase: 难怪Ray叔专门提了一嘴戴棒球帽推超池的人
        - else:
            # draft_erase: 你刚下车说的周五五十百直播局缺人吗
    }
    # hesitate_ms: 1100
    # slot: s21-sora-r2b-1
    我: 永利半夜这桌比百乐宫有意思多了
    # delay_ms: 800
    # slot: s21-sora-r2b-2
    Sora: 百乐宫全是等AA的老大爷，困死人

-
# delay_ms: 850
# slot: s21-sora-mid2-1
Sora: 下周五楼上有场50/100直播局
# delay_ms: 800
# slot: s21-sora-mid2-2
Sora: 名额卡得紧，得熟人跟统筹打招呼
# delay_ms: 780
# slot: s21-sora-mid2-3
Sora: 困得睁不开眼了，先睡了

* [行，名额我去问问熟人]
    # slot: s21-sora-r3a-1
    我: 行，名额我去问问熟人
    # delay_ms: 820
    # effect: ego=3,soraMet=true,soraStreamHook=bold
    # slot: s21-sora-r3a-2
    Sora: 真来啊？进了名单发我，我坐七号位
    # slot: s21-sora-r3a-3
    我: 好，早点睡

* [50/100先不去，我还在10/25攒码]
    # slot: s21-sora-r3b-1
    我: 50/100先不去了，还在10/25攒子弹
    # delay_ms: 820
    # effect: rep=2,soraMet=true,soraStreamHook=measured
    # slot: s21-sora-r3b-2
    Sora: 挺稳，比桌上那帮上头怪强多了
    # slot: s21-sora-r3b-3
    我: 早点睡

-
-> DONE

// ============================================================================
// S4 · 牌本冲向 $96,000 途中：曼哈顿凌晨两点 Zoey 雨夜截稿（3 轮 · 20~22 气泡）
// 【心境配额 7/12】：Zoey ENTJ-A 干脆纯文字零死亡微笑，联动 `is_zoey_warm()` 与 `{disc_21_room206_hal}`
// ============================================================================
=== s4_zoey_ny_rain ===
# contact: Zoey
# channel: imessage
# stamp: [ANCHOR: S4_ZOEY_NY_RAIN]
# card: photo_zoey_ny_rain
# delay_ms: 880
# slot: s21-zoey-1
Zoey: [图片：曼哈顿凌晨两点挂满雨珠的玻璃窗与堆满财报打印稿的台灯书桌]
# delay_ms: 820
# slot: s21-zoey-2
Zoey: 刚交完并购深稿，纽约又下暴雨了
# delay_ms: 780
# slot: s21-zoey-2b
Zoey: 窗外警笛响了一宿，脑仁疼
# delay_ms: 800
# slot: s21-zoey-3
Zoey: 看Danny动态你们去沙漠避暑了？

* [四十二度避暑，柏油路都快晒化了]
    # slot: s21-zoey-r1a-1
    我: 四十二度避暑，鞋底都快晒化了
    # slot: s21-zoey-r1a-2
    我: 你那边这会儿都凌晨两点多了吧
    # delay_ms: 820
    # slot: s21-zoey-r1a-3
    Zoey: 法务审稿拖了两钟头，习惯了

* [刚从永利兑完码回来……高额桌和Sora的事还是半个字都别提]
    {
        - VegasClues ? sora_salon_card:
            # draft_erase: 这两周赢上八万多，正准备去闯永利私密直播厅
        - else:
            # draft_erase: 这两周在永利深码桌刚赢上八万多
    }
    # hesitate_ms: 1080
    # slot: s21-zoey-r1b-1
    我: 过来待阵子，白天太晒基本不出门
    # delay_ms: 820
    # slot: s21-zoey-r1b-2
    Zoey: 你这昼夜颠倒的作息倒一点没变

-
# delay_ms: 850
# slot: s21-zoey-mid1-1
Zoey: 下月中旬主编派我去赌城跑科技峰会
# delay_ms: 800
# slot: s21-zoey-mid1-2
Zoey: 就在会展中心那边驻三天
# delay_ms: 780
# slot: s21-zoey-mid1-3
Zoey: 到时候你们还在那边吗？

* [在，六月一直住这，落地发消息]
    # slot: s21-zoey-r2a-1
    我: 在，六月一直住这边
    # slot: s21-zoey-r2a-2
    我: 春山路有几家馆子不错，落地发我
    # delay_ms: 820
    {
        - is_zoey_warm():
            # slot: s21-zoey-r2a-3w
            Zoey: 行啊，总算能把某人欠的咖啡清了
        - else:
            # slot: s21-zoey-r2a-3c
            Zoey: 好，排完采访表给你发消息
    }

* [应该还在，看你峰会排期空不空]
    # slot: s21-zoey-r2b-1
    我: 应该还在，看你采访排期忙不忙
    # delay_ms: 820
    # slot: s21-zoey-r2b-2
    Zoey: 晚饭空档总归挤得出来

-
# delay_ms: 820
# slot: s21-zoey-mid2-1
Zoey: 雨小点了，叫辆车回布鲁克林了
# slot: s21-zoey-mid2-1b
我: 这点地铁F线又停运检修了吧
# delay_ms: 800
# slot: s21-zoey-mid2-1c
Zoey: 大都会运输署的传统艺能😂
# delay_ms: 800
# slot: s21-zoey-mid2-2
Zoey: 那边名利场水深，你自己心里有数

* [放心，进出止损线都记本子上呢]
    {
        - disc_21_room206_hal:
            # tell: 想起隔壁206老教授提过的私局买马盘，把方格本拉链合紧了些
    }
    # slot: s21-zoey-r3a-1
    我: 放心，进出止损都记在方格本上呢
    # delay_ms: 800
    # effect: zoey=3,zoeyVegasDinnerHook=true
    # slot: s21-zoey-r3a-2
    Zoey: 像你的作风，上车了回聊
    # slot: s21-zoey-r3a-3
    我: 好，六月见

* [行，下月落地维加斯发我消息]
    # slot: s21-zoey-r3b-1
    我: 有数，下月落地维加斯发我
    # delay_ms: 800
    # effect: zoey=2,zoeyVegasDinnerHook=true
    # slot: s21-zoey-r3b-2
    Zoey: 上车了，下月见
    # slot: s21-zoey-r3b-3
    我: 回见

-
-> DONE

// ============================================================================
// S5-A · 凌晨三点半百乐宫顶层闷热车库：Danny 疯人班剥光九千哭借 $10,000 [C4.1]
// + 借条照片 ⓘ 动态解锁凌晨 02:18 ATM 重买单拆穿线（2~3 轮 · 20~24 气泡 · 【心境配额 8/12】）
// ============================================================================
=== s5_danny_garage_10k ===
# contact: Danny
# channel: imessage
# stamp: [ANCHOR: S5_BELLAGIO_GARAGE_10K]
# delay_ms: 850
# slot: s21-gar-1
Danny: 廷哥，睡了没
# delay_ms: 800
# slot: s21-gar-2
Danny: 百乐宫顶楼车库闷得跟蒸笼一样
# delay_ms: 780
# slot: s21-gar-3
Danny: 买瓶冰水还让自动售货机吞了两块
# slot: s21-gar-4
我: 三点半还没散？不是说十一点收工吗
# delay_ms: 950
# slot: s21-gar-5
Danny: ……我还在车里坐着没敢发动呢
# delay_ms: 820
# slot: s21-gar-6
Danny: 前半夜2/5太紧，一小时磨不出两百
# delay_ms: 820
# slot: s21-gar-7
Danny: 两点看5/10不封顶空了个座就坐了

* [不是说好回本前绝不碰不封顶桌吗]
    # slot: s21-gar-r1a-1
    我: 来之前怎么说的？回本前只打封顶桌
    # delay_ms: 850
    # slot: s21-gar-r1a-2
    Danny: 那桌有个醉酒油老板把把盲推嘛

* [深更半夜躲闷车库不敢回旅馆……八成是把本金全送光了]
    {
        - s1_danny_drained_pool.asked_graveyard:
            # draft_erase: 第一天就提醒过你凌晨疯人班全是吃人鲨鱼
        - else:
            # draft_erase: 你又拿空气去撞老狐狸的坚果了？
    }
    # hesitate_ms: 1050
    # slot: s21-gar-r1b-1
    我: 别绕圈子了，到底输了多少
    # delay_ms: 880
    # slot: s21-gar-r1b-2
    Danny: ……全交代在里头了

-
# delay_ms: 850
# slot: s21-gar-mid-1
Danny: 油老板早跑了，剩一桌老狐狸夹我
# delay_ms: 820
# slot: s21-gar-mid-2
Danny: 连着三把转牌加注全撞人家暗三条
# delay_ms: 800
# slot: s21-gar-mid-3
Danny: 带去的九千块全洗白了😭
# delay_ms: 950
# card: photo_danny_iou_10k
# slot: s21-gar-mid-4
Danny: [图片：方向盘上摊着的圆珠笔手写一万美金借条与空筹码盒（点 ⓘ 查看）]
# delay_ms: 850
# slot: s21-gar-mid-5
Danny: 你账上不是刚冲上九万六了吗
# delay_ms: 780
# slot: s21-gar-mid-5b
Danny: 我坐车里手都是抖的，实在没脸空手回去
# delay_ms: 800
# slot: s21-gar-mid-6
Danny: 借我一万翻本行不行，打回立刻下桌
# delay_ms: 760
# slot: s21-gar-mid-7
Danny: 求你了廷哥，回LA前一定连本还清
-> danny_garage_c41_choices

=== danny_garage_c41_choices ===
# contact: Danny
# channel: imessage

* {has_flag("dannyIouExif21Seen")} # exif_unlock [借条背面是取现单，你连补三次吧]
    ~ VegasClues += danny_atm_reload
    # slot: s21-gar-exif-1
    我: 借条背面透着两点多四千刀取现单
    # slot: s21-gar-exif-2
    我: 哪是撞三条，你是上头连补三次吧
    # delay_ms: 950
    # slot: s21-gar-exif-3
    Danny: ……纸背透字被你看见了
    # delay_ms: 850
    # slot: s21-gar-exif-4
    Danny: 第一把被河杀脑子就炸了
    # delay_ms: 800
    # slot: s21-gar-exif-5
    Danny: 冲去取款机把卡里额度全取空了

    * * [锁死取现额度，最多给五千回2/5]
        ~ c41_loan_mode = "exif_strict_5k"
        -> tunnel_notebook_log("P.21 · Danny上头重买-$9,000，锁死ATM限额转$5,000") ->
        # card: zelle_out_5000_danny
        # banner: chase :: Chase · Zelle® :: 已向 DANNY ZHOU 转出 -$5,000.00 · 备注：锁限额封顶本金
        # effect: danny=1,rep=6,bankrollDelta=-5000,c41LoanMode=exif_strict_5k,dannyTiltedCaught=true
        # slot: s21-gar-exif-a1
        我: 先把银行卡日取现锁成零，转你五千
        # slot: s21-gar-exif-a2
        我: 再敢进不封顶桌咱俩直接散伙
        # delay_ms: 850
        # slot: s21-gar-exif-a3
        Danny: 现在就锁，马上截图发你
        # slot: s21-gar-exif-a4
        我: 开回204，门留着

    * * [连取现单都瞒我，牌本一分不能再借]
        ~ c41_loan_mode = "exif_refuse_0"
        -> tunnel_notebook_log("P.21 · 拆穿02:18重买单，停发牌本包食宿止血") ->
        # effect: danny=-6,rep=7,ego=2,c41LoanMode=exif_refuse_0,dannyTiltedCaught=true
        # slot: s21-gar-exif-b1
        我: 上头瞒账还敢借一万，借你等于害死你
        # slot: s21-gar-exif-b2
        我: 牌本停掉，这月房费油钱全归我出
        # delay_ms: 920
        # slot: s21-gar-exif-b3
        Danny: ……是我自己打昏头了，这就开回旅馆。
        # slot: s21-gar-exif-b4
        我: 门没反锁。

* [转你一万，立刻开车回204睡觉]
    ~ c41_loan_mode = "full_10k"
    # card: zelle_out_10000_danny
    # banner: chase :: Chase · Zelle® :: 已向 DANNY ZHOU 转出 -$10,000.00 · 备注：周转
    # effect: danny=10,rep=-4,ego=2,bankrollDelta=-10000,c41LoanMode=full_10k
    # slot: s21-gar-r2a-1
    我: 一万转你了，今晚绝不准再进大厅
    # slot: s21-gar-r2a-2
    我: 立刻打火开回204，门没反锁
    # delay_ms: 850
    # slot: s21-gar-r2a-3
    Danny: 廷哥救命了，我这就打火出闸口😭
    # slot: s21-gar-r2a-4
    我: 十一点前别叫我

* [最多借五千，明早锁死2/5封顶桌]
    ~ c41_loan_mode = "capped_5k"
    # card: zelle_out_5000_danny
    # banner: chase :: Chase · Zelle® :: 已向 DANNY ZHOU 转出 -$5,000.00 · 备注：2/5封顶本金
    # effect: danny=2,rep=2,bankrollDelta=-5000,c41LoanMode=capped_5k
    # slot: s21-gar-r2b-1
    我: 一万不可能，最多转五千最后一口气
    # slot: s21-gar-r2b-2
    我: 明早锁死2/5封顶桌，越级一分没有
    # delay_ms: 850
    # slot: s21-gar-r2b-3
    Danny: 五千够了，再碰疯人班我剁手
    # slot: s21-gar-r2b-4
    我: 先开回204，门留着

* [牌本一分不借，房费吃饭全算我的]
    ~ c41_loan_mode = "refuse_0"
    # effect: danny=-8,rep=5,ego=2,c41LoanMode=refuse_0
    # slot: s21-gar-r2c-1
    我: 输红眼借钱上桌等于害你
    # slot: s21-gar-r2c-2
    我: 牌本一分不借，这月房费饭钱算我的
    # delay_ms: 950
    # slot: s21-gar-r2c-3
    Danny: ……行，你的钱你说了算，吹会儿风回。
    # slot: s21-gar-r2c-4
    我: 门没反锁。

-
-> DONE

// ============================================================================
// S5-B · 沙漠破晓终章钩子：向老 Ray 请求作保周五永利 $50/$100 直播局（2 轮 · 18~20 气泡）
// 【心境配额 9/12】：Ink `clue_count()` 汇总全章线索，直通下一章 `2-2`《黄金注》
// ============================================================================
=== s5_ray_50_100_vouch ===
# contact: 老 Ray
# channel: sms
# stamp: [ANCHOR: S5_DAWN_VOUCH_50_100]
{
    - clue_count() >= 4:
        # tell: 清晨五点翻过方格本上记满的{clue_count()}条大道笔记，指尖停在Sora留下的周五直播局时间上
    - else:
        # tell: 清晨五点沙漠天际泛起冷青色，合上方格本点开老Ray的短信框
}
# slot: s21-vouch-1
我: Ray叔，早。
# slot: s21-vouch-2
我: 周五永利50/100那场私密直播局
# slot: s21-vouch-3
我: 能麻烦您跟统筹作保验个资吗？
# delay_ms: 1150
# slot: s21-vouch-4
老 Ray: 五点十分没睡，刚从十刀二十五刀下来？
# delay_ms: 1020
# slot: s21-vouch-5
老 Ray: 你现在手里活钱攒到多少了。

* [刚过八万五，抽五万上桌够打了]
    # slot: s21-vouch-r1a-1
    我: 扣完杂项还剩八万多，拿五万上桌
    # delay_ms: 1020
    # slot: s21-vouch-r1a-2
    老 Ray: 一半身家压一张桌子，这叫打黄金注。
    # delay_ms: 980
    # slot: s21-vouch-r1a-3
    老 Ray: 是冲着那个戴棒球帽的丫头去的吧。

* [明明知道五万买入越了资金红线……可就是想坐上那张桌子见真章]
    # draft_erase: Sora说她在七号位旁边留了座
    # hesitate_ms: 1120
    # slot: s21-vouch-r1b-1
    我: 账上八万六，拿五万买一枪试试深浅
    # delay_ms: 1020
    # slot: s21-vouch-r1b-2
    老 Ray: 年纪轻轻心气倒野，跟当年我一个德行。
    # delay_ms: 980
    # slot: s21-vouch-r1b-3
    老 Ray: 是黎姐攒的那台局吧，水深得很。

-
# delay_ms: 1050
# slot: s21-vouch-mid-1
老 Ray: 黎姐桌上全是笑里藏刀的人精，爱拿短码搅浑水。
# delay_ms: 1000
# slot: s21-vouch-mid-1b
老 Ray: 镜头一开还有全网观众盯着，心理压力翻倍。
# slot: s21-vouch-mid-1c
我: 镜头无所谓，我只盯筹码底池比
# delay_ms: 1000
# slot: s21-vouch-mid-2
老 Ray: 我跟演播厅统筹老K打个招呼，周五晚七点账房验资。
# delay_ms: 960
# slot: s21-vouch-mid-2b
老 Ray: 记得穿件深色长袖，演播厅冷气冻骨头。
# delay_ms: 980
# slot: s21-vouch-mid-3
老 Ray: 丑话说前头，输光这五万自己滚回10/25。

* [一定守死止损线，周五账房见]
    -> tunnel_notebook_log("P.22 · 周五19:00永利账房验资$50,000，单枪止损绝不重买") ->
    # slot: s21-vouch-r2a-1
    我: 记死了，只带一枪五万，绝不补码
    # slot: s21-vouch-r2a-2
    我: 谢了Ray叔，周五晚账房见
    # delay_ms: 960
    # effect: rep=2,ego=2,stream50100Vouched=true
    # slot: s21-vouch-r2a-3
    老 Ray: 先去睡一觉把眼底红血丝养掉。走了。
    # slot: s21-vouch-r2a-4
    我: 好。

* [黎姐是什么路数？先给我透个底]
    # slot: s21-vouch-r2b-1
    我: 那个黎姐在桌上是什么路数？
    # delay_ms: 1000
    # slot: s21-vouch-r2b-2
    老 Ray: 表面散财大姐大，专抓怕输大锅的聪明人。
    # delay_ms: 960
    # effect: rep=3,ego=1,stream50100Vouched=true,knowVivianStyle=true
    # slot: s21-vouch-r2b-3
    老 Ray: 名单替你递过去了，周五晚自己长眼。
    # slot: s21-vouch-r2b-4
    我: 明白，谢了Ray叔。

-
-> DONE

// ============================================================================
// 【伴随自主发现支线 1】206 房退休数学教授 Prof. Hal：跳闸、光纤密码与买马盘暗警
// （2 轮 · 18~20 气泡 · 【心境配额 10/12】· 绿气泡 SMS · 伏笔第三幕七打一买马局）
// ============================================================================
=== disc_21_room206_hal ===
~ VegasClues += hal_backing_warning
# contact: Prof. Hal · 206
# channel: sms
# stamp: [ANCHOR: DISC_21_ROOM206_BREAKER]
# delay_ms: 1050
# slot: d21-hal-1
Prof. Hal · 206: 204的小子，把你屋里热得快拔了。
# delay_ms: 980
# slot: d21-hal-2
Prof. Hal · 206: 整条二楼走廊空开刚被你们顶跳闸了。
# slot: d21-hal-3
我: 没烧水，就插了两台27寸显示器
# slot: d21-hal-4
我: 我刚去配电箱推上去了，抱歉吵到您
# delay_ms: 1020
# slot: d21-hal-5
Prof. Hal · 206: 两台大屏？又是个跑来沙漠淘金的算牌小子。
# delay_ms: 980
# slot: d21-hal-6
Prof. Hal · 206: 旅馆免费WiFi半夜掉包，连我206的专线吧。

* [多谢老爷子，网费我分摊一半给您]
    # slot: d21-hal-r1a-1
    我: 太救急了，这月网费我塞一半门缝给您
    # delay_ms: 980
    # slot: d21-hal-r1a-2
    Prof. Hal · 206: 免了，别在走廊大声嚷嚷就行。
    # delay_ms: 950
    # slot: d21-hal-r1a-3
    Prof. Hal · 206: 密码是Euler1707，自己连。

* [半夜两点还没睡……这老爷子八成也是常混赌城的夜猫子]
    # draft_erase: 您在隔壁206住了多少年了
    # hesitate_ms: 960
    # slot: d21-hal-r1b-1
    我: 谢了前辈，刚测了下旅馆网确实卡死
    # delay_ms: 980
    # slot: d21-hal-r1b-2
    Prof. Hal · 206: 密码Euler1707，千兆光纤够你跑数据。

-
# delay_ms: 1020
# slot: d21-hal-mid-1
Prof. Hal · 206: 九十年代我在UNLV教随机过程，见过太多聪明人栽跟头。
# delay_ms: 1000
# slot: d21-hal-mid-2
Prof. Hal · 206: 大道公厅抽水明码标价，最毒的是免台费包厢私局。
# slot: d21-hal-mid-2b
我: 免台费私局靠什么抽成？
# delay_ms: 1000
# slot: d21-hal-mid-2c
Prof. Hal · 206: 他们根本不赚你台费，赚的是整副身家。
# delay_ms: 1000
# slot: d21-hal-mid-3
Prof. Hal · 206: 满桌看着各打各的，水下全拴在一个钱袋里吃生客。
# slot: d21-hal-mid-3b
我: 外人坐进去岂不是成了活靶子
# delay_ms: 980
# slot: d21-hal-mid-3c
Prof. Hal · 206: 先喂两口甜头，等深水一刀宰净。

* [拴一个钱袋？桌下换牌出千吗？]
    # slot: d21-hal-r2a-1
    我: 拴在一个钱袋？在牌桌上通牌吗？
    # delay_ms: 1000
    # effect: rep=2,unlockedRoom206Wifi=true,halSyndicateWarned=true
    # slot: d21-hal-r2a-2
    Prof. Hal · 206: 用不着出千，光靠共享弃牌信息和车轮深码就能榨干你。
    # delay_ms: 950
    # slot: d21-hal-r2a-3
    Prof. Hal · 206: 记住我的话。关灯睡了。
    # slot: d21-hal-r2a-4
    我: 记下了，晚安前辈。

* [记下了，我只在大道正规牌室打]
    # slot: d21-hal-r2b-1
    我: 明白，我目前只在永利和百乐宫正规厅打
    # delay_ms: 980
    # effect: rep=3,unlockedRoom206Wifi=true,halSyndicateWarned=true
    # slot: d21-hal-r2b-2
    Prof. Hal · 206: 守得住正规厅最好，别信天上掉馅饼的局。走了。
    # slot: d21-hal-r2b-3
    我: 多谢提醒。

-
-> DONE

// ============================================================================
// 【伴随自主发现支线 2】山谷大道 688 烧腊陈叔：太空炉新鸭与叮嘱看好阿 Dan
// （2 轮 · 18~20 气泡 · 【心境配额 11/12】· 陈叔粤语 SMS × 陈廷北京普通话回应）
// ============================================================================
=== disc_21_chen_688_watch ===
# contact: 烧腊陈叔
# channel: sms
# stamp: [ANCHOR: DISC_21_CHEN_688_DUCKS]
# card: photo_chen_688_ducks
# delay_ms: 1100
# slot: d21-chen-1
烧腊陈叔: [彩信照片：山谷大道688明档玻璃后刚出炉滴着蜜汁的一排太空炉烧鸭]
# delay_ms: 980
# slot: d21-chen-2
烧腊陈叔: 阿廷，去咗赌城大场威水啦？
# delay_ms: 960
# slot: d21-chen-3
烧腊陈叔: 周叔寻日过嚟斩鸭髀仲提起你本黑皮簿仔
# delay_ms: 980
# slot: d21-chen-4
烧腊陈叔: 话你后生仔沉得住气，唔似阿Dan咁心急火燎
# delay_ms: 950
# slot: d21-chen-5
烧腊陈叔: 外头天气干热，记紧煲啲广东凉茶润下喉

* [陈叔新炉烧鸭真靓，回LA来斩半只]
    # slot: d21-chen-r1a-1
    我: 陈叔这炉烧鸭色水真靓，看着都饿了
    # slot: d21-chen-r1a-2
    我: 下月回LA第一时间去688斩半只解馋
    # delay_ms: 980
    # slot: d21-chen-r1a-3
    烧腊陈叔: 随时过嚟，留起最靓只左髀俾你

* [一想到一楼车库那张折叠桌，倒比大道轻松多了……给陈叔报个平安吧]
    # draft_erase: 大道这边一把底池顶一楼车库打半年了
    # hesitate_ms: 950
    # slot: d21-chen-r1b-1
    我: 刚在十刀二十五刀站稳，替我向周叔问好
    # delay_ms: 980
    # slot: d21-chen-r1b-2
    烧腊陈叔: 十蚊廿五蚊好大阵仗咯，稳阵第一
    # slot: d21-chen-r1b-3
    我: 记着呢，备够二十五个买入才动的

-
# delay_ms: 1000
# slot: d21-chen-mid-1
烧腊陈叔: 大道啲赌场廿四小时唔落闸，最易磨烂人定力
# slot: d21-chen-mid-1b
我: 是啊，里头连扇窗户和挂钟都没有
# delay_ms: 980
# slot: d21-chen-mid-1c
烧腊陈叔: 就系要等你唔知日夜先至会乱推码嘛
# delay_ms: 980
# slot: d21-chen-mid-2
烧腊陈叔: 阿Dan耳仔软又唔服输，你帮手睇紧啲佢荷包
# delay_ms: 960
# slot: d21-chen-mid-3
烧腊陈叔: 千祈咪俾佢半夜三更一个人留喺大厅追数
# slot: d21-chen-mid-4
我: 我跟他约好了每天对账，您放心
# delay_ms: 960
# slot: d21-chen-mid-5
烧腊陈叔: 咁就最稳阵，兄弟出门互相照应

* [记住了陈叔，我盯着他锁死封顶桌]
    # slot: d21-chen-r2a-1
    我: 记住了陈叔，已经给他划死封顶红线了
    # slot: d21-chen-r2a-2
    我: 店里午市忙，您先忙着吧
    # delay_ms: 960
    # effect: rep=2,chen688VegasBless=true
    # slot: d21-chen-r2a-3
    烧腊陈叔: 好，出门口做生客生意先，顺风顺水👍
    # slot: d21-chen-r2a-4
    我: 生意兴隆陈叔

* [他在打2/5，我夜里多留个心眼]
    # slot: d21-chen-r2b-1
    我: 他在隔壁打2/5，我夜里多盯着点
    # delay_ms: 960
    # effect: rep=1,danny=1,chen688VegasBless=true
    # slot: d21-chen-r2b-2
    烧腊陈叔: 有你睇住阿叔就放心晒，斩鸭先啦👍
    # slot: d21-chen-r2b-3
    我: 好，回LA见

-
-> DONE

// ============================================================================
// 【伴随自主发现支线 3】校友 Oliver 技术复盘：线上 4.8s 节拍器 vs 线下活人马脚
// （2 轮 · 18~20 气泡 · 【心境配额 12/12】· INTP-A 极客声口，联动 `TellDiscipline`）
// ============================================================================
=== disc_21_oliver_vegas_meta ===
# contact: Oliver
# channel: imessage
# stamp: [ANCHOR: DISC_21_OLIVER_META]
# delay_ms: 820
# slot: d21-oli-1
Oliver: 刚刷两加两论坛永利10/25专帖
# delay_ms: 800
# slot: d21-oli-2
Oliver: 有人提七号桌来了个默数四秒八的华人
# delay_ms: 780
# slot: d21-oli-3
Oliver: 一猜就是你小子杀去大道了
# delay_ms: 760
# slot: d21-oli-3b
Oliver: 线上卷完跑去现场收割游客了是吧
{
    - TellDiscipline == stoic_uniform:
        # slot: d21-oli-4s
        我: 头三天在5/10差点让老头看穿底裤
        # slot: d21-oli-5s
        我: 缠了三天胶布才改掉掐顶码的毛病
    - else:
        # slot: d21-oli-4r
        我: 刚从百乐宫转来永利深码桌适应节奏
        # slot: d21-oli-5r
        我: 现场尺度比线上狂野多了
}

* [永利这帮连帽衫翻前凶，转牌挺软]
    # slot: d21-oli-r1a-1
    我: 永利这帮连帽衫翻前表背得贼熟
    # slot: d21-oli-r1a-2
    我: 一拉进三百大盲深池转牌全懵了
    # delay_ms: 820
    # slot: d21-oli-r1a-3
    Oliver: 求解器只跑百大盲树，深码全靠讲故事

* [线上躲屏幕后头省心多了……现场连呼吸轻重都是信息量]
    # draft_erase: 前晚还撞见个拿单张黑桃A打超池的女牌手
    # hesitate_ms: 980
    # slot: d21-oli-r1b-1
    我: 现场信息比线上多一层，刚摸顺门道
    # slot: d21-oli-r1b-2
    我: 先把现场推码练成肌肉记忆再说
    # delay_ms: 820
    # slot: d21-oli-r1b-3
    Oliver: 活人桌本来就是读人加范围双线挤压

-
# delay_ms: 820
# slot: d21-oli-mid-1
Oliver: 六月夏赛马上开锣，全球鲨鱼都在往那飞
# delay_ms: 800
# slot: d21-oli-mid-2
Oliver: 小心外头攒的邀请局和包厢私局
# delay_ms: 800
# slot: d21-oli-mid-3
Oliver: 看着松浪，水下全是互换股份的围猎盘
# slot: d21-oli-mid-4
我: 嗯，高额桌底细没摸清前绝不乱买股份
# delay_ms: 780
# slot: d21-oli-mid-5
Oliver: 清醒就行，太多聪明人死在熟人攒局上

* [记下了，每一场我都先摸清同桌底细]
    # slot: d21-oli-r2a-1
    我: 记下了，不摸清同桌底细绝不下深水
    # delay_ms: 800
    # effect: rep=2,oliverVegasSync=true
    # slot: d21-oli-r2a-2
    Oliver: 你做事稳，六月中我飞过去打六人桌
    # delay_ms: 760
    # slot: d21-oli-r2a-2b
    Oliver: 落地约顿烤肉对下数据
    # slot: d21-oli-r2a-3
    我: 行，到了约饭

* [六月你过来打哪几场？到时换点股份]
    # slot: d21-oli-r2b-1
    我: 六月你飞过来打哪几场手链赛？
    # delay_ms: 800
    # effect: rep=1,ego=1,oliverVegasSync=true
    # slot: d21-oli-r2b-2
    Oliver: 主攻三千和一万刀六人桌，到时发你表
    # delay_ms: 760
    # slot: d21-oli-r2b-2b
    Oliver: 留点子弹咱们互换百分之十
    # slot: d21-oli-r2b-3
    我: 好，赛场见

-
-> DONE
