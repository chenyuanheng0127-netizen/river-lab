// Chapter 1-2《见底与黄筹码》— Mainline Screenlife & Phone Call Ink Script (50% Tightened Edition)
// Strict Compliance:
// 1. Sole ecosystem: iOS 18 native Messages (iMessage / SMS), native Phone Call, Chase Zelle, JPM Private Bank, IBKR, CloudOps, Notes.
// 2. Decoupled timestamps: `# stamp: [ANCHOR: ...]` at scene start & `# time: +30m` for in-scene relative offsets.
// 3. Crisp pacing: every major conversation runs 2~3 interactive choice turns and 18~26 short bubbles per path (`s6` <= 28).
// 4. Strict WeClone / Sparkling Dialogue + MBTI voice anchors:
//    - Young characters (`我`, `Zoey`, `Danny`, `Oliver`) in SMS/iMessage: single bubble <= 18 chars (mostly 2~14 chars); direct choice boxes 4~16 chars.
//    - 20% first-person immediate inner mood : 80% direct spoken line; zero narrator summary, zero indirect paraphrase.
//    - Zero WeChat terms, zero intra-Chinese spaces, zero peer nanny preaching, zero amateur "算赔率" clichés.

EXTERNAL get_bankroll()
EXTERNAL get_axis(name)
EXTERNAL has_flag(name)

VAR zoey_ins_state = "accidental_2023"
VAR zoey_warm = false
VAR origin_fund = "NONE"
VAR dad_call_choice = "silent"
VAR danny_agent_mode = "confirm_required"
VAR danny_loan_branch = "warm"

-> s1_zoey_icebreak

// ============================================================================
// S1 · 落日阳台：Zoey 三年破冰（[C2.0 · T1] · 2~3 轮交互 · 单路径 18~24 条短气泡）
// ============================================================================
=== s1_zoey_icebreak ===
# contact: Zoey
# channel: imessage
# stamp: [ANCHOR: S1_SUNSET_BALCONY]
{
    - zoey_ins_state == "dm_sent_coffee" or has_flag("zoeyDmCoffee"):
        # slot: s1-z-open-c1
        Zoey: 前天五点看ins弹窗还以为眼花了
        # delay_ms: 880
        # slot: s1-z-open-c2
        Zoey: 美东凌晨四点半突然诈尸
        # delay_ms: 900
        # slot: s1-z-open-c3
        Zoey: 盘点前任风衣揣几杯冰美式？🙂
    - zoey_ins_state == "dm_sent_usc" or has_flag("zoeyDmUsc"):
        # slot: s1-z-open-u1
        Zoey: 前天在地铁看私信差点坐过站
        # delay_ms: 900
        # slot: s1-z-open-u2
        Zoey: 你什么时候从湾里搬回LA了？
    - zoey_ins_state == "recent" or has_flag("zoeyLikeRecent"):
        # slot: s1-z-open-r1
        Zoey: 前天醒来看见你的赞
        # delay_ms: 850
        # slot: s1-z-open-r2
        Zoey: 还以为出bug了，失踪人口冒泡？
    - zoey_ins_state == "none" or has_flag("zoeyInsNone"):
        # slot: s1-z-open-n1
        Zoey: 昨天在曼哈顿碰见工院林师妹了
        # delay_ms: 900
        # slot: s1-z-open-n2
        Zoey: 听她说你退了南湾房，搬回LA了？
    - else:
        # slot: s1-z-open-a1
        Zoey: 前天四点半锁屏弹了条ins提醒
        # delay_ms: 900
        # slot: s1-z-open-a2
        Zoey: 翻我三年前的照片手滑了？🙂
}

* [{zoey_ins_state == "dm_sent_usc" or has_flag("zoeyDmUsc") or zoey_ins_state == "none" or has_flag("zoeyInsNone"): 三年没说话了……既然问起近况，聊两句吧 | 被她抓个正着……扯两句近况糊弄过去吧}]
    ~ zoey_warm = true
    {
        - zoey_ins_state == "dm_sent_coffee" or has_flag("zoeyDmCoffee"):
            # slot: s1-z-w1-c1
            我: 那晚失眠刷到，随口损你一句
            # delay_ms: 900
            # slot: s1-z-w1-c2
            Zoey: 昨天碰见林师妹，说你把南湾房退了？
            # slot: s1-z-w1-c3
            我: 刚搬回626，蹭Danny客厅呢
        - zoey_ins_state == "recent" or has_flag("zoeyLikeRecent"):
            # slot: s1-z-w1-r1
            我: 那晚失眠正好看见，顺手点了个赞
            # delay_ms: 900
            # slot: s1-z-w1-r2
            Zoey: 昨天碰见林师妹，说你把南湾房退了？
            # slot: s1-z-w1-r3
            我: 刚搬回626，蹭Danny客厅呢
        - zoey_ins_state == "dm_sent_usc" or has_flag("zoeyDmUsc") or zoey_ins_state == "none" or has_flag("zoeyInsNone"):
            # slot: s1-z-w1-u1
            我: 嗯，上个月把南湾房子退了
            # slot: s1-z-w1-u2
            我: 刚搬回626，蹭Danny客厅呢
            # delay_ms: 900
            # slot: s1-z-w1-u3
            Zoey: 行啊，悄无声息跑回南加晒太阳
        - else:
            # slot: s1-z-w1-a1
            我: 半夜失眠瞎划，屏幕太滑摁到了
            # delay_ms: 900
            # slot: s1-z-w1-a2
            Zoey: 精准划到底部最后一张手滑是吧🙄
            # delay_ms: 900
            # slot: s1-z-w1-a3
            Zoey: 听林师妹说你退了南湾房？
            # slot: s1-z-w1-a4
            我: 刚搬回626，蹭Danny客厅呢
    }
    # delay_ms: 850
    # slot: s1-z-w1-rem1
    Zoey: ？
    # delay_ms: 900
    # slot: s1-z-w1-rem2
    Zoey: 你们组现在让全职remote了？

    * * [组里换老板折腾，拿包出来歇俩月]
        # draft_erase: 上个月组里裁员把我踢了
        # hesitate_ms: 1100
        # slot: s1-z-w2a-1
        我: 前阵子组里换老板瞎折腾
        # slot: s1-z-w2a-2
        我: 拿了包出来歇两个月
        # delay_ms: 920
        # slot: s1-z-w2a-3
        Zoey: 工作狂居然舍得歇两个月🙂

    * * [大厂拧螺丝腻了，出来透口气]
        # draft_erase: 差十一天归属的股票全作废了
        # hesitate_ms: 1050
        # slot: s1-z-w2b-1
        我: 大厂螺丝钉拧久了没意思
        # slot: s1-z-w2b-2
        我: 正好退了房出来透口气
        # delay_ms: 920
        # slot: s1-z-w2b-3
        Zoey: 半夜改风控的人也嫌没意思了🙂

    - -
    # delay_ms: 920
    # slot: s1-z-w2-d1
    Zoey: 不过你住Danny客厅受得了？
    # delay_ms: 900
    # slot: s1-z-w2-d2
    Zoey: 大四他水池里的碗都快长灵芝了
    # slot: s1-z-w2-d3
    我: 他现在直接点外卖连碗都不买
    # slot: s1-z-w2-f1
    我: 刚去FedEx寄完前司旧电脑
    # slot: s1-z-w2-f2
    我: 赶上报税季刚让国税局刮走一笔
    # slot: s1-z-w2-f3
    我: 只好在隔壁买个一块八菠萝包回血
    # delay_ms: 920
    # slot: s1-z-w2-p1
    Zoey: 曼哈顿买个贝果加美式快十五刀了
    # delay_ms: 900
    # slot: s1-z-w2-p2
    Zoey: 我晚饭就啃半盒冷沙拉，窗外还下冻雨
    # delay_ms: 920
    # slot: s1-z-w2-p3
    Zoey: 暖气片又敲铁管了，主编催稿先撤了

    * * [去改稿吧，别又拿半盒冷沙拉凑合]
        # slot: s1-z-w3a-1
        我: 行，去改稿吧
        # slot: s1-z-w3a-2
        我: 交完稿别又拿半盒冷沙拉糊弄
        # delay_ms: 880
        # slot: s1-z-w3a-3
        Zoey: 管好你的一块八菠萝包吧🙂
        # delay_ms: 820
        # slot: s1-z-w3a-4
        # effect: zoey=8,ego=-2,zoeyWarm=true
        Zoey: 先跟主编对线了，回聊☕️ # tapback_last: 👍

    * * [隔着三小时时差贫两句，胸口闷气倒散了不少]
        # draft_erase: 这三年其实挺少有人能这么说话了
        # hesitate_ms: 900
        # slot: s1-z-w3b-1
        我: 行，不耽误大记者跟主编对线了
        # slot: s1-z-w3b-2
        我: 村口北门吞硬币那台可乐机据说都拆了
        # delay_ms: 880
        # slot: s1-z-w3b-3
        Zoey: 记仇三年还得是你
        # delay_ms: 820
        # slot: s1-z-w3b-4
        # effect: zoey=8,ego=-2,zoeyWarm=true
        Zoey: 交完大稿再损你，回聊☕️ # tapback_last: 👍

* [嗯，换个城市待阵子，刚安顿好]
    ~ zoey_warm = false
    # slot: s1-z-c1-1
    我: 嗯，换个城市待阵子
    # slot: s1-z-c1-2
    我: 住东边，刚安顿好
    # delay_ms: 1200
    # slot: s1-z-c1-3
    Zoey: 东边华人区吃饭倒比西边方便
    # slot: s1-z-c1-4
    我: 下楼就是烧腊铺，比南湾八点关门强
    # delay_ms: 920
    # slot: s1-z-c1-5
    Zoey: 听说今年湾里好几家大厂在缩编
    # delay_ms: 880
    # slot: s1-z-c1-6
    Zoey: 你这是换组remote还是出来单干？

    * * [没必要跟前任提被裁……就说出来接私活吧]
        # draft_erase: 上个月被裁了，卡里刚被扣完补税
        # hesitate_ms: 980
        # slot: s1-z-c2a-1
        我: 出来接点独立顾问的活，清净
        # slot: s1-z-c2a-2
        我: 刚去把前司旧电脑寄走，交接清了
        # delay_ms: 920
        # slot: s1-z-c2a-3
        Zoey: 倒像你的性格，无事一身轻

    * * [先歇阵子，南湾冬雨下得人烦]
        # slot: s1-z-c2b-1
        我: 先歇阵子，南湾冬雨下得人烦
        # delay_ms: 920
        # slot: s1-z-c2b-2
        Zoey: 纽约三月中旬窗外还在下冻雨
        # delay_ms: 880
        # slot: s1-z-c2b-3
        Zoey: 破公寓暖气片半夜跟敲铁管一样

    - -
    # delay_ms: 920
    # slot: s1-z-c2-m1
    Zoey: 前两天听说北门那排旧平房全拆了
    # slot: s1-z-c2-m2
    我: 吞硬币那台破可乐机早该拆了
    # delay_ms: 900
    # slot: s1-z-c2-m3
    Zoey: 三年了还记着那两块钱烂账🙂
    # delay_ms: 950
    # slot: s1-z-c2-e1
    Zoey: 行，不打扰你安顿了
    # delay_ms: 900
    # slot: s1-z-c2-e2
    Zoey: 我这还有篇并购稿赶九点截稿
    # slot: s1-z-c2-e3
    我: 好，忙你的
    # delay_ms: 800
    # slot: s1-z-c2-e4
    # effect: zoey=-4,ego=4,zoeyWarm=false
    Zoey: 回见

-
-> DONE

// ============================================================================
// S2B · 路径 A：向 Zoey 开口借 $2,000（[C1.2 · T3] · 3 轮交互 · 21~23 条短气泡）
// ============================================================================
=== s2b_fund_zoey ===
# contact: Zoey
# channel: imessage
# stamp: [ANCHOR: S2B_SATURDAY_MORNING]
# draft_erase: 在忙吗，手头出了点急事能不能借我两千刀
# hesitate_ms: 1050
# slot: s2b-z-o1
我: 在吗
# delay_ms: 1100
# slot: s2b-z-o2
Zoey: 刚下楼买完咖啡回公寓
# delay_ms: 880
# slot: s2b-z-o3
Zoey: 美西大清早找我，又手滑点错了？

* [三年没找她帮过忙……硬着头皮直说吧]
    # draft_erase: 不好意思突然跟你开口
    # hesitate_ms: 1000
    # slot: s2b-z-t1a-1
    我: 没手滑，跟你说个正事
    # slot: s2b-z-t1a-2
    我: 我这边有笔钱临时卡住了
    # slot: s2b-z-t1a-3
    我: 方便zelle借我两千刀周转一周吗

* [有笔钱卡住了，能借两千周转吗]
    # slot: s2b-z-t1b-1
    我: 我手头有笔钱临时卡住了
    # slot: s2b-z-t1b-2
    我: 方便借我2000刀周转一周吗
    # slot: s2b-z-t1b-3
    我: 下周五前准时打回你卡上

-
# delay_ms: 1300
# slot: s2b-z-v1
Zoey: ？号让人盗了？
# delay_ms: 920
# slot: s2b-z-v2
Zoey: 先验个身
# delay_ms: 880
# slot: s2b-z-v3
Zoey: Danny大一炸响宿舍火警那回
# delay_ms: 880
# slot: s2b-z-v4
Zoey: 锅里煮的是啥

* [辛拉面卧俩蛋，停电夜抢哈根达斯]
    # slot: s2b-z-t2a-1
    我: 辛拉面卧俩蛋
    # slot: s2b-z-t2a-2
    我: 大三停电夜咱俩抢三折草莓哈根达斯
    # delay_ms: 920
    # slot: s2b-z-t2a-3
    Zoey: 行，确认是活人，抠门细节骗子编不出🙂

* [辛拉面卧双蛋，他抱锅替我背了处分]
    # slot: s2b-z-t2b-1
    我: 辛拉面卧双蛋
    # slot: s2b-z-t2b-2
    我: 他端滚烫的锅跑走廊替我背了处分
    # delay_ms: 920
    # slot: s2b-z-t2b-3
    Zoey: 行，确认是陈廷本人

-
# delay_ms: 900
# slot: s2b-z-s0
Zoey: 还是尾号4918那个zelle吧
# delay_ms: 1350
# card: zelle_in_2000_zoey
# banner: chase :: Chase · Zelle® :: ZHIWEI WANG 转入 +$2,000.00 · 备注：周转
# slot: s2b-z-s1
Zoey: 转过去了，看下到没
# delay_ms: 950
# slot: s2b-z-s2
Zoey: 不打听你填什么窟窿了
# delay_ms: 900
# slot: s2b-z-s3
Zoey: 你这人心里没谱不会乱伸手
# delay_ms: 880
# slot: s2b-z-s4
Zoey: 先把眼前的火灭了再说

* [收到了，南湾押金跟补税撞一块了]
    ~ origin_fund = "FUND_ZOEY"
    # slot: s2b-z-t3a-1
    我: 收到了，南湾押金跟补税撞一块了
    # slot: s2b-z-t3a-2
    我: 记着账呢，下周五准时清
    # delay_ms: 900
    # slot: s2b-z-t3a-3
    Zoey: 不凑手也不用硬挤，提前吱一声
    # delay_ms: 820
    # slot: s2b-z-t3a-4
    # effect: zoey=20,ego=-4,ORIGIN_FUND=FUND_ZOEY
    Zoey: 我进十一点选题会了，回见☕️ # tapback_last: 👍

* [到了，救急了，下周五前准时清]
    ~ origin_fund = "FUND_ZOEY"
    # slot: s2b-z-t3b-1
    我: 到了，真救了急
    # slot: s2b-z-t3b-2
    我: 下周五前准时给你清回去
    # delay_ms: 900
    # slot: s2b-z-t3b-3
    Zoey: 少客套，别死要面子硬扛
    # delay_ms: 820
    # slot: s2b-z-t3b-4
    # effect: zoey=20,ego=-4,ORIGIN_FUND=FUND_ZOEY
    Zoey: 我进十一点选题会了，回见☕️ # tapback_last: 👍

-
-> DONE

// ============================================================================
// S2B · 路径 B：隔门找室友 Danny 借 $2,000（[C1.2 · T3] · 3 轮交互 · 20~22 条短气泡）
// ============================================================================
=== s2b_fund_danny ===
# contact: Danny
# channel: imessage
# stamp: [ANCHOR: S2B_SATURDAY_MORNING]
# slot: s2b-d-o1
我: 醒了没
# delay_ms: 1650
# slot: s2b-d-o2
Danny: 刚被你震醒🥱
# delay_ms: 900
# slot: s2b-d-o3
Danny: 昨晚在一楼深码夜收了多少米👀

* [真丢人……昨晚拿尖子被陈叔两对河杀了]
    # draft_erase: 卡里只剩二十三块两毛了
    # hesitate_ms: 1000
    # slot: s2b-d-t1a-1
    我: 翻车了，最后一锅拿AA跟陈叔单挑
    # slot: s2b-d-t1a-2
    我: 让他方块86河牌成两对清光了
    # slot: s2b-d-t1a-3
    我: 扣完补税见底了，能借两千周转吗

* [昨晚跟陈叔单挑清光了，能借两千吗]
    # slot: s2b-d-t1b-1
    我: 昨晚K832面我拿AA把一千二全推了
    # slot: s2b-d-t1b-2
    我: 陈叔拿86死跟，河牌掉张6全收走了
    # slot: s2b-d-t1b-3
    我: 手头见底了，方便借我2000当子弹吗

-
# delay_ms: 920
# slot: s2b-d-g1
Danny: 卧槽688老头真拿86接全下啊💀
# delay_ms: 900
# slot: s2b-d-g2
Danny: 等着啊我摸眼镜开手机银行
# delay_ms: 1450
# card: zelle_in_2000_danny_reserve
# banner: chase :: Chase · Zelle® :: DANNY ZHOU (SAVINGS - CAR INS & TAX) 转入 +$2,000.00
# slot: s2b-d-g3
Danny: 过去了！今晚去拔光他烧鸭毛😤
# slot: s2b-d-g4
我: 不对，刚看水单备注
# slot: s2b-d-g5
我: 怎么是从你车险和报税备用户转出来的
# delay_ms: 1050
# card: sticker_cat_sweat
# slot: s2b-d-g6
Danny: [梗图贴纸：橘猫满头大汗往左瞟]
# delay_ms: 900
# slot: s2b-d-g7
Danny: 害，支票卡前两天扣完账单空了一点

* [别把底钱掏给我自己喝西北风]
    # slot: s2b-d-t2a-1
    我: 别把交车险的底钱掏给我
    # slot: s2b-d-t2a-2
    我: 回头你自己下礼拜喝西北风
    # delay_ms: 920
    # slot: s2b-d-t2a-3
    Danny: 半年车险四月底才续费呢，先拿去干！

* [你支票卡该不会又送去牌桌了吧？]
    # slot: s2b-d-t2b-1
    我: 你支票卡该不会又送去牌桌了吧
    # delay_ms: 920
    # slot: s2b-d-t2b-2
    Danny: 咳咳，上周试水摸了两把小局而已💀

-
# delay_ms: 900
# slot: s2b-d-e1
Danny: 想通今晚怎么治688老头没
# delay_ms: 880
# slot: s2b-d-e2
Danny: 跟他对轰空气纯属肉包子打狗

* [记着了，十天内原路给你填回去]
    ~ origin_fund = "FUND_DANNY"
    # slot: s2b-d-t3a-1
    我: 下午去书局买本方格本标清他们软肋
    # slot: s2b-d-t3a-2
    我: 这两千十天内原路填回你车险户
    # delay_ms: 880
    # slot: s2b-d-t3a-3
    # effect: danny=16,ego=-2,ORIGIN_FUND=FUND_DANNY,dannyUsedReserveForYou=true
    Danny: 放手去干！我再眯个回笼觉🫡

* [算欠你的，赢回来请你吃烧腊双拼]
    ~ origin_fund = "FUND_DANNY"
    # slot: s2b-d-t3b-1
    我: 不偷鸡了，拿强牌收足三条街价值
    # slot: s2b-d-t3b-2
    我: 赢回来请你吃他家烧鸭叉烧双拼
    # delay_ms: 880
    # slot: s2b-d-t3b-3
    # effect: danny=16,ego=-2,ORIGIN_FUND=FUND_DANNY,dannyUsedReserveForYou=true
    Danny: 必须加只油鸡腿！我再眯会儿🫡

-
-> DONE

// ============================================================================
// S2B · 路径 C：谁都不求 · Chase 29.99% 高息取现（[C1.2 · T3] · 2 轮屏幕暗战）
// ============================================================================
=== s2b_fund_card ===
# contact: Danny
# channel: imessage
# stamp: [ANCHOR: S2B_SATURDAY_MORNING]
# draft_erase: 醒了没，手头方便借我两千周转几天吗
# hesitate_ms: 1150

* [刚跟Zoey恢复联系……算了，别一上来就开口借钱]
    # contact: Zoey
    # channel: imessage
    # draft_erase: 在吗，我这边有笔钱临时卡住了能不能周转两千
    # hesitate_ms: 1100
    # contact: 备忘录
    # channel: notes
    # slot: s2b-c-t1a-1
    我: 现状核对：支票户仅余$23.20，不欠熟人人情，走尾号8841信用卡预借现金。

* [谁的人情我都不想欠……直接走信用卡取现吧]
    # contact: 备忘录
    # channel: notes
    # slot: s2b-c-t1b-1
    我: 现状核对：支票户仅余$23.20，不敲隔壁门也不找前任，启用8841取现额度。

-
# contact: Chase
# channel: sms
# delay_ms: 950
# slot: s2b-c-terms
Chase: Chase取现条款：尾号8841预借现金上限$2,000.00，立收5%手续费（$100.00），年化利率29.99%按日复利计息，零免息期。
# time: +18m
# delay_ms: 1250
# card: chase_cash_advance_2000
# banner: chase :: Chase Alerts (72166) :: Sapphire 尾号8841 预借现金 $2,000.00（手续费 $100.00 · 年化 29.99%）
# slot: s2b-c-atm-sms
Chase: Chase提醒：您尾号8841信用卡于山谷大道ATM完成预借现金$2,000.00（当前高息欠款本金$2,100.00，年化29.99%计息中）。

* [记账：两千一百刀，十天内连息平掉]
    ~ origin_fund = "FUND_CARD"
    # contact: 备忘录
    # channel: notes
    # slot: s2b-c-t2a-1
    # effect: ego=10,rep=-8,ORIGIN_FUND=FUND_CARD
    我: 记账：二十张百元现钞入袋，死线锁死十天内结清；下午去书局买方格本重画八人范围。

* [备忘：十天清掉取现账单，不留日息]
    ~ origin_fund = "FUND_CARD"
    # contact: 备忘录
    # channel: notes
    # slot: s2b-c-t2b-1
    # effect: ego=10,rep=-8,ORIGIN_FUND=FUND_CARD
    我: 备忘：日息约$1.72，十天内清掉8841取现账单；今晚起只看对手范围打价值。

-
-> DONE

// ============================================================================
// S2B · 路径 D：副卡查出 -$4.62M 0DTE 爆仓 → 越洋三选一（2~3 轮 · 10~21 拍）
// ============================================================================
=== s2b_fund_dad_card_choice ===
# contact: JPMorgan
# channel: sms
# stamp: [ANCHOR: S2B_SATURDAY_MORNING]
# card: jpm_supp_draw_20000
# banner: jpm :: J.P. Morgan Private Bank :: 白金副卡 ••7710 支取 -$20,000.00 · 剩余可用额度 $318.50（低额预警）
# slot: s2b-dad-jpm-alert
JPMorgan: 摩根私行提醒：主卡人CHIANHENG CHEN名下附属白金卡（尾号7710）支取$20,000.00成功。当前剩余可用额度：$318.50。
# contact: IBKR
# channel: app_ibkr
# delay_ms: 1250
# card: ibkr_0dte_liquidation_ledger
# banner: ibkr :: IBKR Mobile · 保证金警报 :: 账户 U8849201 维持保证金跌至 $318.50（低于 $18,000 周一开盘寄纸质追保函）
# slot: s2b-dad-ibkr-alert
IBKR: 保证金警报：账户 U8849201 当前维持保证金剩余 $318.50（过去八个月科技股末日期权 0DTE 已实现盈亏 -$4,619,681.50，下单集中于北京时间 02:00-04:00）。若美东周一 09:30 开盘低于 $18,000.00，将触发强平并向登记地址寄送纸质追保函。
# contact: JPMorgan
# channel: sms
# delay_ms: 1350
# card: jpm_supp_return_18000
# banner: jpm :: J.P. Morgan Private Bank :: 已退回保证金户 +$18,000.00（净值恢复至 $18,318.50）· 仅留 $2,000.00 应急
# slot: s2b-dad-jpm-return
JPMorgan: 资金划回确认：$18,000.00已原路退回关联保证金账户（当前净值$18,318.50，纸质追保函预警已解除），个人支票户留存$2,000.00。

* [四百六十万美金亏空……手都在抖，直接打给爸问个明白]
    ~ dad_call_choice = "call_dad"
    ~ origin_fund = "FUND_DAD_CARD"
    # contact: 老陈头
    # channel: phone_call
    # time: +6m
    # delay_ms: 1700
    # tell: 通话接通·走廊脚步声·书房木门反锁与打火机声
    # slot: s2b-d1-1
    老陈头: 喂。
    # delay_ms: 900
    # slot: s2b-d1-1b
    老陈头: 怎么这会儿打电话，搬家添置东西了？
    # slot: s2b-d1-2a
    我: 刚搬到洛杉矶周转了一下。
    # slot: s2b-d1-2b
    我: 爸，我刚刷了7710副卡，看余额不对立马退了一万八回去，只留了两千。
    # delay_ms: 1400
    # tell: 电话那头吐出一口烟，停顿两秒
    # slot: s2b-d1-3
    老陈头: 看到了，手机刚响过。

    * * [爸，厂里今年建材回款还好吗？]
        # draft_erase: 盈透账上那四百六十万末日期权怎么全爆仓了
        # hesitate_ms: 1100
        # slot: s2b-d1-t2a-1
        我: 爸，国内厂里今年建材回款还好吗？
        # delay_ms: 1000
        # slot: s2b-d1-t2a-2
        老陈头: 厂里好得很，轮不到你瞎操心。
        # slot: s2b-d1-t2a-3
        我: 那海外账上原本放着的那几百万……
        # delay_ms: 950
        # slot: s2b-d1-t2a-4
        老陈头: 那边钱我上半年调去做长期实业配置了，放活期白吃灰。

    * * [以前绑的券商端刚跳了保证金提醒]
        # draft_erase: 您别在半夜两点赌末日期权翻本了，那玩意儿吃人不吐骨头
        # hesitate_ms: 1100
        # slot: s2b-d1-t2b-1
        我: 爸，以前帮您绑的券商只读端刚跳了保证金提醒。
        # delay_ms: 1100
        # slot: s2b-d1-t2b-2
        老陈头: 那个软件早不用了，没事把关联解绑了。
        # slot: s2b-d1-t2b-3
        我: 厂里周转要是难，您别一个人硬顶着。
        # delay_ms: 950
        # slot: s2b-d1-t2b-4
        老陈头: 我做了二十多年建材，什么风浪没见过，用得着你教我看账？

    - -
    # delay_ms: 1000
    # slot: s2b-d1-m1
    老陈头: 倒是你，好端端搬去洛杉矶干什么，总部调岗还是跳槽了？
    # draft_erase: 上个月被裁员踢出来了
    # hesitate_ms: 950
    # slot: s2b-d1-m2
    我: 分部业务扩张，申请调过来换个太阳好的城市。
    # delay_ms: 1000
    # slot: s2b-d1-m3a
    老陈头: 平时打电话，少拿外头烦心事跟你妈唠叨，她换季睡眠浅。
    # delay_ms: 950
    # slot: s2b-d1-m3b
    老陈头: 家里天塌下来有我顶着，用不着她操半点心。

    * * [知道了，两千下周补回，药按时吃]
        # slot: s2b-d1-t3a-1
        我: 知道了，留的这两千下周给您补回去，降压药您记得按时吃。
        # delay_ms: 950
        # slot: s2b-d1-t3a-2
        # effect: ego=-2,rep=4,family=1,ORIGIN_FUND=FUND_DAD_CARD,dad0dteKnown=true,dadCallChoice=call_dad
        老陈头: 吃过了。你也少熬夜，挂了。

    * * [放心吧爸，您半夜也少盯着平板熬]
        # slot: s2b-d1-t3b-1
        我: 放心吧爸，您半夜在书房也少盯着平板熬了，美股期权那东西吃人不吐骨头。
        # delay_ms: 1300
        # tell: 听筒里沉默了两秒，传来按灭烟头的轻响
        # slot: s2b-d1-t3b-2
        # effect: ego=-2,rep=4,family=1,ORIGIN_FUND=FUND_DAD_CARD,dad0dteKnown=true,dadCallChoice=call_dad
        老陈头: ……行了，管好你自己吧，挂了。

* [不敢直接捅破老头子，先打给妈探探家里最近什么情况吧]
    ~ dad_call_choice = "call_mom"
    ~ origin_fund = "FUND_DAD_CARD"
    # contact: 老妈
    # channel: phone_call
    # time: +6m
    # delay_ms: 1350
    # tell: 通话接通·厨房砂锅咕嘟轻响与瓷勺碰碗沿声
    # slot: s2b-d2-1
    老妈: 喂，小廷？怎么美西大清早就给妈打电话啦？
    # slot: s2b-d2-2
    我: 醒得早，看北京十点半还没太晚。妈您还在厨房忙活呢？
    # delay_ms: 1000
    # slot: s2b-d2-3
    老妈: 替张姨把老鸭山药汤撇下浮油调小火，你爸最近老上火嘴角起泡。
    # slot: s2b-d2-3b
    我: 爸这会儿在书房呢？上次您说他把司机老刘也辞了？
    # delay_ms: 1000
    # slot: s2b-d2-4a
    老妈: 可不嘛！老刘开了八年车稳当得很，你爸非给人结遣散费让回老家了。
    # delay_ms: 1000
    # slot: s2b-d2-4b
    老妈: 今年还配了新老花镜，天天半夜两三点抱枕头躲书房盯平板看美国财经新闻。

    * * [听着砂锅咕嘟声实在说不出口……先确认妈的生活卡没事吧]
        # draft_erase: 妈，爸把海外几百万美金全赔在末日期权上了
        # hesitate_ms: 1150
        # slot: s2b-d2-t2a-1
        我: 妈，那平时家里日常花销和您的生活卡都没受影响吧？
        # delay_ms: 950
        # slot: s2b-d2-t2a-2
        老妈: 能有啥影响呀，你爸月初照常往生活卡打钱呢，你别瞎操心家里。

    * * [自己开车精神集中点，让他开慢点吧]
        # draft_erase: 爸最近要是有压力您别跟他呛火
        # hesitate_ms: 950
        # slot: s2b-d2-t2b-1
        我: 自己开车确实精神集中点，他愿意开就让他开慢点吧。
        # delay_ms: 950
        # slot: s2b-d2-t2b-2
        老妈: 每天出门我都盯他吃完降压药，前两天蹭了地库柱子还嫌物业刷得不够白呢。

    - -
    # delay_ms: 1050
    # slot: s2b-d2-m1a
    老妈: 对了小廷，上礼拜跟王叔吃饭你爸喝了两盅，端着茶杯在桌上夸了你十分钟。
    # delay_ms: 1000
    # slot: s2b-d2-m1b
    老妈: 说我儿子在硅谷大厂干核心风控一分没靠家里，回来坐副驾还偷着乐呢。
    {
        - has_flag("parentsKnowLayoff"):
            # delay_ms: 950
            # slot: s2b-d2-lay1
            老妈: 你在洛杉矶换工作别急火火的，按点吃饭养胃，外公那两瓶辅酶等你安顿稳了再寄。
        - else:
            # delay_ms: 950
            # slot: s2b-d2-lay2
            老妈: 你在外头好好上班注意胃，外公那两瓶辅酶不急着寄，等你空了再说。
    }

    * * [好，汤调小火您就赶紧回屋睡吧]
        # slot: s2b-d2-t3a-1
        我: 好，汤调好小火您就赶紧回屋睡吧，晚安妈。
        # delay_ms: 880
        # slot: s2b-d2-t3a-2
        # effect: ego=-4,rep=3,family=2,ORIGIN_FUND=FUND_DAD_CARD,dad0dteKnown=true,dadCallChoice=call_mom
        老妈: 哎，你也好好吃早饭啊，挂了宝贝。

    * * [辅酶下周寄，以后发消息我让着他]
        # slot: s2b-d2-t3b-1
        我: 辅酶下周顺路寄回去，以后给我爸发消息我让着他点，晚安妈。
        # delay_ms: 880
        # slot: s2b-d2-t3b-2
        # effect: ego=-4,rep=3,family=2,ORIGIN_FUND=FUND_DAD_CARD,dad0dteKnown=true,dadCallChoice=call_mom
        老妈: 好嘞，去吃早饭吧，妈挂啦。

* [……谁都别打，按灭屏幕就当什么都没看见吧]
    ~ dad_call_choice = "silent"
    ~ origin_fund = "FUND_DAD_CARD"
    # contact: 老陈头
    # channel: sms
    # time: +6m
    # draft_erase: 爸，盈透账上那四百六十万末日期权怎么全爆仓了
    # hesitate_ms: 1200
    # contact: IBKR
    # channel: app_ibkr
    # delay_ms: 1100
    # banner: ibkr :: IBKR Mobile · 安全提醒 :: 账户 U8849201 刚由关联设备 iPad (Beijing, CN) 登录
    # slot: s2b-d3-ibkr-1
    IBKR: 安全提醒：账户 U8849201 刚由关联设备 iPad (Beijing, CN) 通过面容验证登录。
    # delay_ms: 1300
    # banner: ibkr :: IBKR Mobile · 偏好变更 :: 账户 U8849201 已关闭纸质追保函邮寄（变更为 Paperless）
    # slot: s2b-d3-ibkr-2
    IBKR: 偏好变更：账户 U8849201 已由主账户持有人手动关闭「纸质追保函邮寄」，变更为仅电子投递（Paperless）。
    # contact: JPMorgan
    # channel: sms
    # delay_ms: 1150
    # slot: s2b-d3-jpm-sync
    JPMorgan: 摩根私行通知：尾号7710附属白金卡单笔限额与激活状态维持不变。

    * * [他刚在北京平板关了纸质信……两边心照不宣吧]
        # contact: 备忘录
        # channel: notes
        # draft_erase: 华北建材民企资金链违约
        # hesitate_ms: 950
        # slot: s2b-d3-t2a-1
        # effect: ego=6,rep=2,ORIGIN_FUND=FUND_DAD_CARD,dad0dteKnown=true,dadCallChoice=silent
        我: 老头子刚在北京iPad关了纸质追保函也没停我的7710；这两千十天内悄悄填回，谁也别揭谁底裤。

    * * [备忘：各自烂在肚里，十天填平]
        # contact: 备忘录
        # channel: notes
        # slot: s2b-d3-t2b-1
        # effect: ego=6,rep=2,ORIGIN_FUND=FUND_DAD_CARD,dad0dteKnown=true,dadCallChoice=silent
        我: 他怕开口问刷卡被问穿空账，我也怕他问我怎会连两千都掏不出——十天内赢回填平7710。

-
-> DONE

// ============================================================================
// S3 · 九晚净赢 $3,800 后还款 A：Zoey 秒退 +$100（3 轮交互 · 19~21 条短气泡）
// ============================================================================
=== s3_repay_zoey ===
# contact: Zoey
# channel: imessage
# stamp: [ANCHOR: S3_DAY10_REPAY]
# card: zelle_out_2100_zoey
# banner: chase :: Chase · Zelle® :: 已向 ZHIWEI WANG 转出 -$2,100.00 · 备注：2000周转+100请你喝咖啡
# slot: s3-z-o1
我: 上周周转的两千转回你zelle了
# slot: s3-z-o2
我: 多加了一百，请你喝半个月冰美式
# time: +30m
# delay_ms: 1450
# card: zelle_in_100_zoey
# banner: chase :: Chase · Zelle® :: ZHIWEI WANG 退回 +$100.00 · 备注：我又不开当铺
# slot: s3-z-r1
Zoey: 🙄
# delay_ms: 900
# slot: s3-z-r2
Zoey: 我又不开当铺，收你哪门子印子钱
# delay_ms: 880
# slot: s3-z-r3
Zoey: 一百块原路踢回去了，收好

* [一百块算啥印子钱，也就十杯美式]
    # slot: s3-z-t1a-1
    我: 按曼哈顿物价也就够买十杯冰美式
    # delay_ms: 900
    # slot: s3-z-t1a-2
    Zoey: 少扯，中城精品美式加税快八块五了

* [多转一百图个吉利，这都踢回来]
    # slot: s3-z-t1b-1
    我: 救急周转图个吉利你都踢回来
    # delay_ms: 900
    # slot: s3-z-t1b-2
    Zoey: 少来这套，本金分文不少就够了

-
# delay_ms: 900
# slot: s3-z-m1
Zoey: 你那边窟窿真填平了？
# delay_ms: 880
# slot: s3-z-m2
Zoey: 别是拆东墙补西墙硬充胖子

* [总不能实话实说是在一楼车库赢了烧腊大叔三千八……]
    # draft_erase: 在一楼房东车库打了九晚牌赢了三千八
    # hesitate_ms: 1050
    # slot: s3-z-t2a-1
    我: 接了个短期风控私活，还富余三千多
    # delay_ms: 900
    # slot: s3-z-t2a-2
    Zoey: 行，上礼拜还怕你让人套进传销窝了
    # slot: s3-z-t2a-3
    我: 传销窝嫌我话少，初试就得刷下来
    # delay_ms: 880
    # slot: s3-z-t2a-4
    Zoey: 倒也是，你有自知之明就行🙂

* [真缓过来了，还富余三千多，没硬撑]
    # slot: s3-z-t2b-1
    我: 真缓过来了，手头还富余三千多
    # delay_ms: 900
    # slot: s3-z-t2b-2
    Zoey: 听语气不像装的，你撒谎不超五个字
    # delay_ms: 880
    # slot: s3-z-t2b-3
    Zoey: 上礼拜还怕你在LA让人套进传销窝了
    # slot: s3-z-t2b-4
    我: 传销窝嫌我话少，初试就得刷下来

-
# delay_ms: 920
# slot: s3-z-e1
Zoey: 地铁进站信号要断了
# delay_ms: 880
# slot: s3-z-e2
Zoey: 坐F线去布鲁克林跑并购外采
# delay_ms: 850
# slot: s3-z-e3
Zoey: 破车厢跟拖拉机一样吵

* [去忙吧，别顾着看手机坐过站]
    # slot: s3-z-t3a-1
    我: 去忙吧，收起手机看站牌
    # slot: s3-z-t3a-2
    我: 那一百先记账，以后碰面请你吃饭
    # delay_ms: 850
    # slot: s3-z-t3a-3
    # effect: zoey=5,ego=-1,zoeyInterestRefunded=true
    Zoey: 记小本上了，回聊☕️ # tapback_last: 👍

* [出大稿发我链接瞻仰一下]
    # slot: s3-z-t3b-1
    我: 还是当年赶校报头版那股狠劲
    # slot: s3-z-t3b-2
    我: 出大稿发我链接瞻仰一下
    # delay_ms: 850
    # slot: s3-z-t3b-3
    # effect: zoey=5,ego=-1,zoeyInterestRefunded=true
    Zoey: 本报付费墙不给熟人打折🙂回聊☕️ # tapback_last: 👍

-
-> DONE

// ============================================================================
// S3 · 九晚净赢 $3,800 后还款 B：归还 Danny 车险备用金（2 轮交互 · 19~20 条短气泡）
// ============================================================================
=== s3_repay_danny ===
# contact: Danny
# channel: imessage
# stamp: [ANCHOR: S3_DAY10_REPAY]
# card: zelle_out_2000_danny
# banner: chase :: Chase · Zelle® :: 已向 DANNY ZHOU 转出 -$2,000.00 · 备注：归还车险备用金
# slot: s3-d-o1
我: 上礼拜借你的两千转回去了
# slot: s3-d-o2
我: 赶紧挪回你车险备用户里锁好
# delay_ms: 920
# slot: s3-d-o3
Danny: 卧槽这么快就回血结清了？？🔥
# delay_ms: 900
# slot: s3-d-o4
Danny: 昨晚陈叔拎着空冰桶直摇头
# delay_ms: 880
# slot: s3-d-o5
Danny: 说你拿小黑本坐那儿跟阎王点卯一样💀

* [他拿顶对不扔，输完还塞我烧鹅脾]
    # slot: s3-d-t1a-1
    我: 他拿顶对不扔，我连打三条街实牌价值
    # slot: s3-d-t1a-2
    我: 九晚净赢三千八，还塞我半只热烧鹅脾

* [三块五方格本立功，专治陈叔粘池]
    # slot: s3-d-t1b-1
    我: 三块五方格本把他和梁伯软肋标清了
    # slot: s3-d-t1b-2
    我: 九晚净赢三千八，陈叔还塞我烧鹅脾

-
# delay_ms: 920
# slot: s3-d-m1
Danny: 688老头格局这一块没得黑！
# delay_ms: 880
# slot: s3-d-m1b
Danny: 口水已经流方向盘上了🤤
# slot: s3-d-m2
我: 德扑拼的是范围跟人性软肋
# slot: s3-d-m3
我: 底池比例两秒估个大概就够用了
# slot: s3-d-m4
我: 烧鹅脾放烤箱锡纸温着呢
# delay_ms: 920
# slot: s3-d-m5
Danny: 哥前两天去东边大赌场
# delay_ms: 880
# slot: s3-d-m5b
Danny: 办了张commerce会员卡！
# delay_ms: 900
# slot: s3-d-m6
Danny: 两百四十张桌全是五刀明黄色筹码
# delay_ms: 880
# slot: s3-d-m7
Danny: 周末带你过去开开眼！

* [六点半拎两罐冰啤回来，先吃烧鹅]
    # slot: s3-d-t2a-1
    我: 六点半顺路拎两罐冰啤回来
    # slot: s3-d-t2a-2
    我: 边啃烧鹅脾边听你吹
    # delay_ms: 850
    # slot: s3-d-t2a-3
    # effect: danny=4,rep=2,dannyReserveRepaid=true
    Danny: 十号高速刚下匝道，十分钟上楼🫡

* [开车看路别发消息，回来细聊大场]
    # slot: s3-d-t2b-1
    我: 两千先锁回储蓄户，开车看路别打字
    # slot: s3-d-t2b-2
    我: 回来热了烧鹅细聊大场规矩
    # delay_ms: 850
    # slot: s3-d-t2b-3
    # effect: danny=4,rep=2,dannyReserveRepaid=true
    Danny: 等红灯呢，买两听冰啤马上到家🫡

-
-> DONE

// ============================================================================
// S3 · 九晚净赢 $3,800 后还款 C：结清 Chase 29.99% 取现（2 轮核算）
// ============================================================================
=== s3_repay_card ===
# contact: Chase
# channel: sms
# stamp: [ANCHOR: S3_DAY10_REPAY]
# slot: s3-c-bill
Chase: Chase账单试算：尾号8841预借现金本金$2,000.00 + 手续费$100.00 + 9天复利日息$8.87，全额结清需划扣$2,108.87。

* [九天利息八块八毛七……没欠任何人情把坑填上了]
    # contact: 备忘录
    # channel: notes
    # slot: s3-c-t1a-1
    我: 九晚一楼车库毛利+$3,800，立即从4918支票户发起全额还款掐断高息。

* [备忘：核对九天日息，立即清账]
    # contact: 备忘录
    # channel: notes
    # slot: s3-c-t1b-1
    我: 本息合计$2,108.87，比十天死线提前一天平仓。

-
# contact: Chase
# channel: sms
# delay_ms: 1050
# card: chase_repay_2108
# banner: chase :: Chase Alerts (72166) :: 尾号8841预借现金本息 $2,108.87 已全额结清
# slot: s3-c-paid
Chase: Chase还款确认：已从支票账户划扣$2,108.87，尾号8841预借现金欠款清零。

* [记账：净牌本三千七，转战正规牌室]
    # contact: 备忘录
    # channel: notes
    # slot: s3-c-t2a-1
    # effect: rep=3,cardAdvanceCleared=true
    我: 支票户净结余$3,714.33，一楼小池见顶，准备试水本地$2/$3与$5/$5正规现金桌。

* [备忘：锁死铁律，绝不借高息上桌]
    # contact: 备忘录
    # channel: notes
    # slot: s3-c-t2b-1
    # effect: rep=3,cardAdvanceCleared=true
    我: 资金铁律：往后绝不动用高息信贷上桌，预留七百饭钱拿三千底仓进军本地牌室。

-
-> DONE

// ============================================================================
// S3 · 九晚净赢 $3,800 后还款 D：填平老爸副卡 $2,000（承接三态 · 各 2 轮）
// ============================================================================
=== s3_repay_dad ===
# contact: JPMorgan
# channel: sms
# stamp: [ANCHOR: S3_DAY10_REPAY]
# card: jpm_repay_2000
# banner: jpm :: J.P. Morgan Private Bank :: 副卡 ••7710 还款入账 +$2,000.00 · 差额已清零
# slot: s3-dad-jpm-1
JPMorgan: 摩根私行入账通知：尾号7710附属白金卡收到还款+$2,000.00，本期消费差额已全部填平，当前可用额度$2,318.50。
{
    - dad_call_choice == "call_dad" or has_flag("dadCallDad"):
        -> repay_d1
    - dad_call_choice == "call_mom" or has_flag("dadCallMom"):
        -> repay_d2
    - else:
        -> repay_d3
}

= repay_d1
# contact: 老陈头
# channel: sms
# time: +15m
# delay_ms: 1400
# slot: s3-d1-o1
老陈头: 银行短信看到了，两千到了。
# delay_ms: 1100
# slot: s3-d1-o2
老陈头: 手头自己留够吃饭交房租的底，别一天到晚死逞强。

* [留够了爸，还富余三千多呢]
    # slot: s3-d1-t1a-1
    我: 留够了爸，手头还富余三千多呢。
    # delay_ms: 1000
    # slot: s3-d1-t1a-2
    老陈头: 嗯，刚去厂里顺道拿了体检单，指标都还行。

* [记着了，北京这礼拜降温没？]
    # slot: s3-d1-t1b-1
    我: 记着了，北京这礼拜倒春寒降温没？
    # delay_ms: 1000
    # slot: s3-d1-t1b-2
    老陈头: 屋里有暖气不冷，刚去厂里拿了上周体检单，指标正常。

-
# delay_ms: 950
# slot: s3-d1-e1
老陈头: 到厂门口了，你那边天黑早点做饭吃。

* [好，早高峰您慢点，您忙吧]
    # slot: s3-d1-t2a-1
    我: 好，您忙吧。
    # delay_ms: 880
    # slot: s3-d1-t2a-2
    # effect: family=1,rep=3,dadCardRepaid=true
    老陈头: 嗯。

* [刚热了烧鹅腿，这就吃了]
    # slot: s3-d1-t2b-1
    我: 刚热了半只烧鹅腿，这就吃了。
    # delay_ms: 880
    # slot: s3-d1-t2b-2
    # effect: family=1,rep=3,dadCardRepaid=true
    老陈头: 少吃油腻的。下了。

-
-> DONE

= repay_d2
# contact: 老妈
# channel: sms
# time: +45m
# delay_ms: 1400
# slot: s3-d2-o1
老妈: 小廷，你爸今早破天荒多喝了一碗小米粥，出门前突然让我叮嘱你在洛杉矶别省吃饭钱😊
# delay_ms: 1000
# slot: s3-d2-o2
老妈: 这两天他半夜也没往书房跑了，十一点半就老实关灯睡觉👍👍🍎

* [没啥事妈，让爸早高峰开车慢点]
    # slot: s3-d2-t1a-1
    我: 没啥事妈，让爸早高峰开车慢点
    # delay_ms: 920
    # slot: s3-d2-t1a-2
    老妈: 盯着他吃完降压药才下地库的，嘴角泡也消啦！

* [估计是看天气好突然良心发现]
    # slot: s3-d2-t1b-1
    我: 估计是他今早看天气好突然良心发现
    # delay_ms: 920
    # slot: s3-d2-t1b-2
    老妈: 哈哈太阳打西边出来了，阳台君子兰今早也抽新花箭了😊

-
# delay_ms: 920
# slot: s3-d2-e1
老妈: 你那边天快黑了吧，晚饭有着落没？

* [有着落，留了半只烧鹅腿]
    # slot: s3-d2-t2a-1
    我: 有着落，楼下烧腊店留了半只烧鹅腿
    # delay_ms: 880
    # slot: s3-d2-t2a-2
    # effect: family=1,rep=2,dadCardRepaid=true
    老妈: 听着就香，搭点青菜吃啊🌹🌹

* [准备下碗面卧俩鸡蛋，您去遛弯吧]
    # slot: s3-d2-t2b-1
    我: 准备下碗面卧俩蛋，您去遛弯吧
    # delay_ms: 880
    # slot: s3-d2-t2b-2
    # effect: family=1,rep=2,dadCardRepaid=true
    老妈: 好嘞，平安就好🌹🌹

-
-> DONE

= repay_d3
# contact: 老陈头
# channel: sms
# time: +30m
# draft_erase: 7710副卡那两千我补齐了
# hesitate_ms: 1100

* [备忘：去券商端核对保证金净值]
    # contact: IBKR
    # channel: app_ibkr
    # slot: s3-d3-t1a-1
    IBKR: 账户状态同步：U8849201 当前维持保证金净值 $20,318.50，过去九日零新增0DTE委托记录。

* [备忘：核对保证金回升，封存副卡]
    # contact: IBKR
    # channel: app_ibkr
    # slot: s3-d3-t1b-1
    IBKR: 账户状态同步：U8849201 当前维持保证金净值已回升至 $20,318.50，无未决期权头寸。

-
# contact: 老陈头
# channel: sms
# time: +90m
# draft_erase: 爸，别再碰末日期权了
# hesitate_ms: 1050

* [备忘：零通话零短信，哑剧演到底]
    # contact: 备忘录
    # channel: notes
    # slot: s3-d3-t2a-1
    # effect: ego=2,rep=2,dadCardRepaid=true
    我: 过去九个凌晨他没再下一笔期权单，7710塞回皮夹最底层，父子哑剧彻底翻篇。

* [备忘：自有牌本三千八，从此靠自己]
    # contact: 备忘录
    # channel: notes
    # slot: s3-d3-t2b-1
    # effect: ego=2,rep=2,dadCardRepaid=true
    我: 支票户净剩$3,823.20全是一手手赢回来的干净筹码，下一站去东边正规牌室。

-
-> DONE

// ============================================================================
// S4A · 周叔铁观音劝出师（2 轮交互 · 18~20 条地道粤语短句）
// ============================================================================
=== s4_zhou_grad ===
# contact: 周叔
# channel: sms
# stamp: [ANCHOR: S4_GARAGE_GRADUATION]
# slot: s4-z-o1
周叔: 阿廷，今晚一楼唔开德州台啦🍵
# delay_ms: 900
# slot: s4-z-o1b
周叔: 啱啱冲起一壶铁观音，同你讲声先。
# delay_ms: 1000
# slot: s4-z-o2
周叔: 陈叔同吟粤曲梁伯输到怕咗你本黑皮簿，话你一眼睇穿晒佢哋底牌路数。
# delay_ms: 1000
# slot: s4-z-o2b
周叔: 连修车阿强都话，你每次落注个故事圆到冇缝，接又死唔接又心痒。
# delay_ms: 1050
# slot: s4-z-o3
周叔: 今晚起一楼改打台湾麻雀，我呢度街坊细庙水太浅，养唔住真鲨鱼啦👍

* [多谢周叔照顾，改天送罐铁观音下楼]
    # slot: s4-z-t1a-1
    我: 多谢周叔这阵子照顾
    # slot: s4-z-t1a-1b
    我: 改天去买罐好铁观音送楼下
    # delay_ms: 950
    # slot: s4-z-t1a-2
    周叔: 使乜破费吖，陈叔仲笑住话输俾读书人好过输俾老千，当交学费戒手瘾喎。

* [替我谢陈叔的烧鹅脾，祝早换新炉]
    # slot: s4-z-t1b-1
    我: 替我再谢陈叔那半只烧鹅脾
    # slot: s4-z-t1b-1b
    我: 祝他早日换上双门烤炉
    # delay_ms: 950
    # slot: s4-z-t1b-2
    周叔: 哈哈梁伯都松一口气，唔使再俾你转牌重注逼到唱《帝女花》弃牌咯👍

-
# delay_ms: 1000
# slot: s4-z-m1
周叔: 叫阿Dan带你去东边正规牌室揾食啦，阿叔九十年代喺Bicycle派过三年牌，提你两句。
# delay_ms: 950
# slot: s4-z-m2
周叔: 出面五蚊系明黄色主力码，成张台黄澄澄一片睇多都晕浪。
# slot: s4-z-m3
我: 明白，把黄筹码当一楼塑料片看就行
# delay_ms: 1000
# slot: s4-z-m4
周叔: 加州牌室见翻牌不论池大小平扣七蚊台费，1/2净系抽水都食干你，储够本要上5/5黄筹码桌。
# delay_ms: 1050
# slot: s4-z-m5
周叔: 最紧要大堂外圈摆满免佣百家乐，千祈咪学阿Dan心散去掂庄闲无底洞！
# slot: s4-z-m6
我: 周叔这几句话比筹码值钱多了
# delay_ms: 900
# slot: s4-z-m7
周叔: 一楼折叠绿绒布阿叔收进纸箱封存咯，顺便帮阿叔睇住阿Dan少少！

* [一楼这张绿绒布桌，算是真正救了我一命的地方]
    # draft_erase: 要不是这九晚赢回三千八，我连下个月房租都悬着
    # hesitate_ms: 950
    # slot: s4-z-t2a-1
    我: 记在方格本扉页了，绝不碰一口庄闲
    # slot: s4-z-t2a-2
    我: 阿Dan那边我也会盯着他点
    # delay_ms: 900
    # slot: s4-z-t2a-3
    # effect: rep=2,garageGraduated=true
    周叔: 铁梯口盏灯夜里同你留住，去大江大河闯吓啦🤝

* [记住了周叔，只打德州绝不碰外圈]
    # slot: s4-z-t2b-1
    我: 记住了周叔，只打德州绝不碰外圈百家乐
    # slot: s4-z-t2b-2
    我: 阿Dan要是往外圈凑我把他拽回来
    # delay_ms: 900
    # slot: s4-z-t2b-3
    # effect: rep=2,ego=-1,garageGraduated=true
    周叔: 有分寸就得，出山顺风顺水👍

-
-> DONE

// ============================================================================
// S4B · Danny 赌场洗手间求挂云端巡检（[C2.1 · T1] · 2 轮交互 · 19~21 条短气泡）
// ============================================================================
=== s4_danny_cloudops ===
# contact: Danny
# channel: imessage
# stamp: [ANCHOR: S4_THURSDAY_AFTERNOON]
# slot: s4-cl-o1
Danny: 江湖救急廷哥！！😭😭
# delay_ms: 750
# slot: s4-cl-o1b
Danny: 在屋里没
# slot: s4-cl-o2
我: 在，咋了
# delay_ms: 880
# card: sticker_shiba_bow
# slot: s4-cl-o3
Danny: [梗图贴纸：柴犬疯狂磕头]
# delay_ms: 900
# slot: s4-cl-o4
Danny: 下午溜来东边摸2/3，手机静音了
# delay_ms: 920
# slot: s4-cl-o5
Danny: 刚去洗手间看slack魂都吓飞了💀
# delay_ms: 900
# slot: s4-cl-o6a
Danny: 南加32家医院接口页连更四条
# delay_ms: 850
# slot: s4-cl-o6b
Danny: PM正在群里夺命连环圈我

* [大周四下午跑赌场，不要饭碗了？]
    # slot: s4-cl-t1a-1
    我: 大周四下午跑赌场，不要饭碗了？
    # delay_ms: 900
    # slot: s4-cl-t1a-2
    Danny: 两点老年大巴卸客，满桌松鱼嘛🤤

* [写个轮询脚本倒不难……但可不能纵着他彻底旷工]
    # draft_erase: 真被公司查出长期旷工你连医保都没了
    # hesitate_ms: 950
    # slot: s4-cl-t1b-1
    我: PM没抓你包吧？回执补上了没
    # delay_ms: 900
    # slot: s4-cl-t1b-2
    Danny: 躲马桶盖上刚糊弄过去💀

-
# delay_ms: 920
# slot: s4-cl-m1
Danny: 你俄勒冈空实例帮我挂个巡检呗🙏
# delay_ms: 900
# slot: s4-cl-m2
Danny: 顺手把自动回执接通，有更新秒回👀
# slot: s4-cl-m3
我: 你这是想让服务器替你领工资啊
# delay_ms: 880
# slot: s4-cl-m4
Danny: 桌上金链子老板把把盲推两百刀😭

* [挂好了，推摘要但提交得你自己点]
    ~ danny_agent_mode = "confirm_required"
    # time: +4m
    # card: cloudops_confirm_agent
    # slot: s4-cl-t2a-1a
    我: 挂上云实例了，十分钟推一次摘要
    # slot: s4-cl-t2a-1b
    我: 自动回执关死了，提交得你自己点
    # slot: s4-cl-t2a-3
    我: 万一接口改字段瞎回参数你直接卷铺盖
    # delay_ms: 900
    # slot: s4-cl-t2a-4
    # effect: danny=5,rep=3,ego=-2,dannyAgentMode=confirm_required
    Danny: 还是风控稳健🫡六点给你带烧鸭腿！

* [全自动接通了，异常才给你弹警报]
    ~ danny_agent_mode = "full_auto"
    # time: +4m
    # card: cloudops_full_auto_bot
    # slot: s4-cl-t2b-1
    我: 全自动回执接通了，常规更新秒回
    # slot: s4-cl-t2b-2
    我: 异常才弹警报，公司内网你记得登
    # delay_ms: 900
    # slot: s4-cl-t2b-3
    Danny: 卧槽彻底解放双手实现摸鱼自由🔥
    # delay_ms: 880
    # slot: s4-cl-t2b-4
    # effect: danny=6,rep=-5,ego=3,dannyAgentMode=full_auto
    Danny: 拿下这锅晚上请你搓顿好的！

-
-> DONE

// ============================================================================
// S4C · 夏蕙 CASH ONLY 露馅后分摊 $1,450 房租（2 轮交互 · 19~20 条短气泡）
// ============================================================================
=== s4_savoy_rent ===
# contact: Danny
# channel: imessage
# stamp: [ANCHOR: S4_SATURDAY_NOON]
# card: zelle_out_1450_rent
# banner: chase :: Chase · Zelle® :: 已向 DANNY ZHOU 转出 -$1,450.00 · 备注：分摊房租
# slot: s4-r-o1
我: 四月房租分摊转你卡上了
# slot: s4-r-o2
我: 先把自动扣租那个支票户垫上
# delay_ms: 1000
# slot: s4-r-o3
Danny: 收到了哥🙏
# delay_ms: 920
# slot: s4-r-o4
Danny: 中午在夏蕙收银台掏五块钱丢死人了💀
# delay_ms: 920
# slot: s4-r-o5
Danny: 刚拍着红会员卡跟你吹完两百桌大厅
# delay_ms: 900
# slot: s4-r-o6
Danny: 摸遍裤兜连十四块鸡饭现钞都凑不齐

* [少赖发牌员，肯定是又去摸百家乐了]
    # slot: s4-r-t1a-1
    我: 2/3顶多输几百
    # slot: s4-r-t1a-2
    我: 支票户剩十八块四肯定又摸百家乐了
    # delay_ms: 1000
    # card: sticker_clown_nose
    # slot: s4-r-t1a-3
    Danny: [梗图贴纸：小丑默默戴上红鼻头]
    # delay_ms: 900
    # slot: s4-r-t1a-4
    Danny: 路过台湾区押两口庄，连开五口闲🫠

* [二月你免我房租，现在有钱该对半分]
    # slot: s4-r-t1b-1
    我: 二月刚下LA是你免我房租水电
    # slot: s4-r-t1b-2
    我: 现在手头有活钱本来就该对半分摊
    # delay_ms: 950
    # card: sticker_clown_nose
    # slot: s4-r-t1b-3
    Danny: [梗图贴纸：小丑默默戴上红鼻头]
    # delay_ms: 900
    # slot: s4-r-t1b-4
    Danny: 实话招了，前晚手贱押了两口庄🫠

-
# delay_ms: 920
# slot: s4-r-m1
Danny: 要不是你转这笔，明天扣租直接跳票了
# slot: s4-r-m2
我: 牌本跟房租饭钱必须分两张卡隔开
# delay_ms: 900
# slot: s4-r-m3
Danny: 听你的！刚看牌室31张桌全满员了
# delay_ms: 880
# slot: s4-r-m4a
Danny: 先去加迪纳打2/3热身
# delay_ms: 850
# slot: s4-r-m4b
Danny: 再去自行车看五刀黄筹码
# delay_ms: 880
# slot: s4-r-m5
Danny: 打顺手了周末直冲商业赌场深筹赛！

* [我去拿黑方格本，两点楼下发车]
    # slot: s4-r-t2a-1
    我: 我回次卧拿上黑色方格本和极细笔
    # slot: s4-r-t2a-2
    我: 两点整楼下雅阁发车
    # delay_ms: 880
    # slot: s4-r-t2a-3
    # effect: danny=4,ego=-1,savoyRentSplit=true
    Danny: 揣两罐冰气泡水下来，杀进黄码海洋🫡

* [大场每锅抽七块水？路上细讲讲]
    # slot: s4-r-t2b-1
    我: 听说LA牌室见翻牌就平扣七块台费？
    # slot: s4-r-t2b-2
    我: 上五号高速路上你跟我细讲讲
    # delay_ms: 880
    # slot: s4-r-t2b-3
    # effect: danny=4,ego=-1,savoyRentSplit=true
    Danny: 砍锅省抽水门道路上细盘，车库见🫡

-
-> DONE

// ============================================================================
// S5 · 简餐吧偶遇校友 Oliver（2 轮交互 · 19~20 条短气泡 · 埋 1-3 线上引线）
// ============================================================================
=== s5_oliver_contact ===
# contact: Oliver
# channel: imessage
# stamp: [ANCHOR: S5_COMMERCE_BREAK]
# slot: s5-o-o1
Oliver: 存上了，我是Oliver
# delay_ms: 900
# slot: s5-o-o2
Oliver: 刚看你啃牛肉三明治还在翻黑皮方格本
# delay_ms: 880
# slot: s5-o-o3
Oliver: 真有当年村里上随机过程那味儿了

* [本地场太魔幻，刚见识了氧气瓶阿婆]
    # slot: s5-o-t1a-1
    我: 记两笔常客范围偏离，这两周彻底开眼了
    # slot: s5-o-t1a-2
    我: 加迪纳有个拖绿氧气瓶的八十岁越南阿婆
    # slot: s5-o-t1a-3
    我: 平时平跟打瞌睡，冷不丁哑嗓子推全下
    # delay_ms: 920
    # slot: s5-o-t1a-4
    Oliver: 哈哈加迪纳神兽！她全下锁死QQ往上
    # slot: s5-o-t1a-5
    我: 自行车停车场还有开冰柜卖冻水饺的老哥

* [停车场还有卖冻水饺回血的东北老哥]
    # slot: s5-o-t1b-1
    我: 标一下对手跟注软肋，本地场太魔幻了
    # slot: s5-o-t1b-2
    我: 自行车牌室同桌老哥买花输光五百刀
    # slot: s5-o-t1b-3
    我: 中场去停车场开冰柜卖手工冻水饺凑买入
    # delay_ms: 920
    # slot: s5-o-t1b-4
    Oliver: 十五刀酸菜馅那老哥！我买过两袋
    # delay_ms: 880
    # slot: s5-o-t1b-5
    Oliver: 加迪纳那个氧气瓶阿婆全下必是QQ+

-
# delay_ms: 920
# slot: s5-o-m1
Oliver: 本地场松鱼多，就是每锅扣七块太磨人
# slot: s5-o-m2
我: 等大爷数黄码，一小时才发二十五手
# delay_ms: 920
# slot: s5-o-m3
Oliver: 所以我平时全打海外线上六人常规桌
# delay_ms: 900
# slot: s5-o-m4a
Oliver: 别碰一弃牌就换桌的极速桌
# delay_ms: 880
# slot: s5-o-m4b
Oliver: 就开四张固定座位的六人常规桌
# delay_ms: 900
# slot: s5-o-m5a
Oliver: 一小时两百八十手起步
# delay_ms: 850
# slot: s5-o-m5b
Oliver: 全是真刀真枪挤范围
# delay_ms: 880
# slot: s5-o-m6
Oliver: 一晚省下的小费够买两袋冻水饺了😂

* [忙完签证延期，下周找你讨教客户端]
    # slot: s5-o-t2a-1
    我: 听着对胃口，明早交完签证延期材料
    # slot: s5-o-t2a-2
    我: 下周发消息向你讨教四宫格配置
    # delay_ms: 880
    # slot: s5-o-t2a-3
    # effect: rep=2,oliverMet=true
    Oliver: 随时敲我，剩两分钟了决赛桌拿前三👍

* [一小时两百八十手……这才是真正练刀的地方]
    # draft_erase: 明天锁完一万二签证存款，手头四千二正好够线上起步
    # hesitate_ms: 950
    # slot: s5-o-t2b-1
    我: 记下了，荷官喊就座了先回桌
    # slot: s5-o-t2b-2
    我: 回头向你请教线上六人桌门道
    # delay_ms: 880
    # slot: s5-o-t2b-3
    # effect: rep=2,oliverMet=true
    Oliver: 好说，决赛桌冲进前三，回头聊👍

-
-> DONE

// ============================================================================
// S6 · 凌晨阳台：Danny 挤牙膏首借 $3,000（[C2.2 · T2] · 3 轮交互 · 23~26 条短气泡）
// ============================================================================
=== s6_danny_loan_3000 ===
# contact: Danny
# channel: imessage
# stamp: [ANCHOR: S6_LATE_NIGHT_BALCONY]
# slot: s6-d-o1
Danny: 睡了没
# delay_ms: 800
# slot: s6-d-o2
Danny: 刚听见你雅阁熄火关车门的声音了
# delay_ms: 900
# slot: s6-d-o3
Danny: 今晚400刀深筹赛打得咋样👀

* [进了决赛桌前三，楼顶刚锁死一万二]
    # slot: s6-d-t1a-1
    我: 进决赛桌前三，分了四千九
    # slot: s6-d-t1a-2
    我: 刚在楼顶把一万二锁进定期户备交签
    # slot: s6-d-t1a-3
    我: 十二点去5/5黄码区找你怎么没见人

* [分了四千九，一万二锁死备明早交表]
    # slot: s6-d-t1b-1
    我: 河牌抓偷鸡进前三，三周攒够一万六千二
    # slot: s6-d-t1b-2
    我: 一万二锁死备交I-539，绝不能碰
    # slot: s6-d-t1b-3
    我: 十二点去5/5找你怎么没见你人

-
# delay_ms: 900
# slot: s6-d-m1
Danny: 卧槽牛逼！！三礼拜真打成鲨鱼了🔥
# delay_ms: 1850
# slot: s6-d-m2
Danny: 别提了，十一点我就撤回屋瞪天花板了💀
# delay_ms: 950
# slot: s6-d-m3
Danny: KK撞老墨AA，天顺又让人河成葫芦
# delay_ms: 920
# slot: s6-d-m4
Danny: 这三天加一块水下快三千多了😭😭
# delay_ms: 2100
# slot: s6-d-m5
Danny: 那个，廷哥跟你商量个事
# slot: s6-d-m6
我: 你说
# delay_ms: 1000
# slot: s6-d-m7
Danny: 你留的四千二活钱，方便先借我三千吗🙏
# delay_ms: 920
# slot: s6-d-m8
Danny: 下周五发薪先还一半，月底前肯定清干净
# delay_ms: 880
# slot: s6-d-m9
Danny: 下月初扣房租车贷，卡里比脸都干净了🫠

* [二月刚来洛城他还给我抱过新被子呢……别问了，转他三千吧]
    ~ danny_loan_branch = "warm"
    # draft_erase: 你不是还有床底下铁盒那笔备用现金吗
    # hesitate_ms: 1150
    # card: zelle_out_3000_danny_warm
    # banner: chase :: Chase · Zelle® :: 已向 DANNY ZHOU 转出 -$3,000.00 · 备注：周转
    # slot: s6-d-t2a-1
    我: 转过去了，交完签证费我就剩七百八了
    # slot: s6-d-t2a-2
    我: 这两天先停手歇歇，别再去追了
    # delay_ms: 1050
    # slot: s6-d-t2a-3
    Danny: 卧槽廷哥真救老命了！！😭😭
    # delay_ms: 950
    # slot: s6-d-t2a-4
    Danny: 实话招了，今晚输急眼去追了两口百家乐
    # delay_ms: 920
    # slot: s6-d-t2a-5
    Danny: 把床底铁盒两千八现金老本也搭进去了🤮
    # delay_ms: 900
    # slot: s6-d-t2a-6
    Danny: 这就卸掉记路单软件，绝不再碰庄闲！

    * * [卸干净，明早客厅副屏借我用下]
        # slot: s6-d-t3a1-1
        我: 卸干净，七百八不够去大场了
        # slot: s6-d-t3a1-2
        我: 明早客厅副屏借我搬进次卧
        # delay_ms: 880
        # slot: s6-d-t3a1-3
        Danny: 明早哥帮你擦干净搬屋里接好线🫡
        # delay_ms: 850
        # slot: s6-d-t3a1-4
        # effect: danny=12,ego=3,rep=-4,dannyDebt=3000,dannyLoan12Branch=warm
        Danny: 下周五发薪第一时间转你，睡了！

    * * [别再拿现金追回撤了，睡吧]
        # slot: s6-d-t3a2-1
        我: 记路单卸干净，别再拿现金追回撤了
        # slot: s6-d-t3a2-2
        我: 关灯睡吧
        # delay_ms: 880
        # slot: s6-d-t3a2-3
        # effect: danny=12,ego=3,rep=-4,dannyDebt=3000,dannyLoan12Branch=warm
        Danny: 嗯！！客厅显示器你打线上随时搬🫡

* [5/5封顶五百，咋一宿输三千多？]
    ~ danny_loan_branch = "strict"
    # slot: s6-d-t2b-1
    我: 5/5封顶五百，连铁盒老本咋输光了
    # delay_ms: 1700
    # slot: s6-d-t2b-2
    Danny: ……草，跟干风控的真没法撒谎🫠
    # delay_ms: 950
    # slot: s6-d-t2b-3
    Danny: 十一点连死三把我上头跑去追免佣百家乐
    # delay_ms: 920
    # slot: s6-d-t2b-4
    Danny: 连开四口闲把铁盒老本全洗白了……
    # slot: s6-d-t2b-5
    我: 路单当场删，还清前只准打2/3小桌
    # delay_ms: 920
    # slot: s6-d-t2b-6
    Danny: 行！！再碰一口百家乐你打断我的手！
    # card: zelle_out_3000_danny_strict
    # banner: chase :: Chase · Zelle® :: 已向 DANNY ZHOU 转出 -$3,000.00 · 备注：借款3000·限打2/3

    * * [过去了，明早客厅显示器借我搭双屏]
        # slot: s6-d-t3b1-1
        我: 过去了，交完签证费我就剩七百八了
        # slot: s6-d-t3b1-2
        我: 客厅那台显示器明早借我搭双屏
        # delay_ms: 880
        # slot: s6-d-t3b1-3
        # effect: danny=-4,rep=6,ego=-4,dannyDebt=3000,dannyLoan12Branch=strict
        Danny: 收到！明早帮你擦干净搬过去，晚安哥🫡

    * * [我就剩七百八了，别让我喝西北风]
        # slot: s6-d-t3b2-1
        我: 过去了，交完申请费我就剩七百八活钱了
        # slot: s6-d-t3b2-2
        我: 别让我跟着喝西北风，睡觉
        # delay_ms: 880
        # slot: s6-d-t3b2-3
        # effect: danny=-4,rep=6,ego=-4,dannyDebt=3000,dannyLoan12Branch=strict
        Danny: 路单软件已删！下周五发薪先还头一笔🫡

* [三千拿不出，最多转你一千五应急]
    ~ danny_loan_branch = "half"
    # slot: s6-d-t2c-1
    我: 一万二锁死办签，明早还交申请费
    # slot: s6-d-t2c-2
    我: 最多分你一半，转1500应急月底结
    # card: zelle_out_1500_danny_half
    # banner: chase :: Chase · Zelle® :: 已向 DANNY ZHOU 转出 -$1,500.00 · 备注：应急1500·月底结
    # delay_ms: 2400
    # slot: s6-d-t2c-3
    Danny: 收到了
    # delay_ms: 1100
    # slot: s6-d-t2c-4
    Danny: 够顶一阵了，月底发工资准时转你

    * * [剩下缺口别碰高利贷，找同事挪挪]
        # slot: s6-d-t3c1-1
        我: 剩下缺口跟熟人拆借下，千万别碰高息盘
        # slot: s6-d-t3c1-2
        我: 明早客厅副屏借我用几天
        # delay_ms: 1050
        # slot: s6-d-t3c1-3
        Danny: 知道了，线在电视柜抽屉你自己拿就行
        # delay_ms: 950
        # slot: s6-d-t3c1-4
        # effect: danny=-10,ego=-5,rep=4,dannyDebt=1500,dannyLoan12Branch=half
        Danny: 不打扰你了，睡吧

    * * [明早客厅闲置显示器我搬屋里用几天]
        # slot: s6-d-t3c2-1
        我: 明早客厅闲置显示器我搬次卧用几天
        # slot: s6-d-t3c2-2
        我: 我先睡了
        # delay_ms: 1050
        # slot: s6-d-t3c2-3
        Danny: 嗯，你自己拔电源搬就行
        # delay_ms: 950
        # slot: s6-d-t3c2-4
        # effect: danny=-10,ego=-5,rep=4,dannyDebt=1500,dannyLoan12Branch=half
        Danny: 不打扰你了，睡吧

-
-> DONE
