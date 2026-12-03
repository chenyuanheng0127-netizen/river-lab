// Chapter 1-2《见底与黄筹码》— Deep Subtext & Micro-Reactive Ink Script
// Strict CLAUDE.md Compliance:
// - 100% iOS 18 native Messages (iMessage / SMS) & Chase / JPM Wealth apps (zero WeChat)
// - Zero intra-Chinese space punctuation; strict MBTI voice anchors:
//   Justin (INTJ-A), 老陈头 (ISTJ-A, zero emoji, period-ended), Zoey (ENTJ-A, dry wit)

EXTERNAL get_bankroll()
EXTERNAL get_axis(name)
EXTERNAL has_flag(name)

VAR dad_pact = "silent_ally"

// ============================================================================
// 1. 盗刷老爸私行美金副卡 $20,000 查出末日期权爆仓 -$4.62M 后的父子短信暗战
// Subtext Spine: 两个死要面子的赌徒刚刚互相撞破了底裤——谁先提“爆仓”两个字谁就输了体面。
// ============================================================================
=== dad_card_aftermath ===
# contact: 老陈头

* [账上那四百六十万到底怎么没的……真想直接发消息问他一句]
    # draft_erase: 你券商账上那四百六十万怎么没的
    # hesitate_ms: 1050
    # time: 09:44
    # slot: dad-swipe-c1-1a
    我: 刚看到副卡余额不对。
    # time: 09:44
    # slot: dad-swipe-c1-1b
    我: 一万八退回去了，免得寄强平信回家。
    # time: 09:44
    # slot: dad-swipe-c1-2
    我: 剩下两千我周转一周，下周五补齐。
    ~ dad_pact = "cold_ledger"
    # delay_ms: 1500
    # time: 09:45
    # slot: dad-swipe-r1-1
    老陈头: 谁让你乱翻账户的。
    # delay_ms: 1250
    # time: 09:45
    # slot: dad-swipe-r1-2
    老陈头: 大人的账不用你操心。
    # effect: ego=2,dadPact=cold_ledger,dad0dteKnown=true

* [知道了，退了一万八垫着强平线。]
    # draft_erase: 妈说你半夜两点反锁书房就是在盯末日期权？
    # hesitate_ms: 920
    # time: 09:44
    # slot: dad-swipe-c2-1
    我: 知道了。
    # time: 09:44
    # slot: dad-swipe-c2-2a
    我: 退回一万八垫着强平线。
    # time: 09:44
    # slot: dad-swipe-c2-2b
    我: 我只拿两千应急，下周填平。
    ~ dad_pact = "silent_ally"
    # delay_ms: 1350
    # time: 09:45
    # slot: dad-swipe-r2-1
    老陈头: 嗯。
    # delay_ms: 1200
    # time: 09:45
    # slot: dad-swipe-r2-2
    老陈头: 在外头别混得太难看。
    # effect: ego=-2,rep=4,dadPact=silent_ally,dad0dteKnown=true

* [一万八退回去了，留两千算我借你的。]
    # draft_erase: 我不用你施舍
    # hesitate_ms: 680
    # time: 09:44
    # slot: dad-swipe-c3-1a
    我: 一万八原路退回去了。
    # time: 09:44
    # slot: dad-swipe-c3-1b
    我: 留两千算我借你的，下周五连利息还。
    ~ dad_pact = "proud_debt"
    # delay_ms: 1400
    # time: 09:45
    # slot: dad-swipe-r3-1
    老陈头: 我差你那点利息？
    # delay_ms: 1300
    # time: 09:45
    # slot: dad-swipe-r3-2
    老陈头: 先把你自己的窟窿填上再说硬话。
    # effect: ego=5,rep=-2,dadPact=proud_debt,dad0dteKnown=true

// Weave Gather (-): 三种交锋姿态自然收束回老陈头临睡前泄出的一丝人味与名媛母亲反差
-
# delay_ms: 1650
# time: 09:46
# slot: dad-swipe-tail-1
老陈头: 你妈刚在厨房看阿姨炖汤，还念叨给你寄干香菇。
# delay_ms: 1250
# time: 09:46
# slot: dad-swipe-tail-2
{ dad_pact == "silent_ally":
    老陈头: 早点把账平了，睡了。
- else:
    老陈头: 嘴严实点。睡了。
}
-> DONE

// ============================================================================
// 2. 九晚车库赢回 $3,800 后：悄悄填平老爸副卡最后 $2,000 缺口（跨场微反应回响）
// ============================================================================
=== dad_card_repay ===
# contact: 老陈头
# time: 16:51
# slot: dad-repay-notify
{ dad_pact == "proud_debt":
    我: 两千美金打回7710副卡了，额度已恢复。
- else:
    我: 副卡那两千填回去了。
}
# delay_ms: 1600
# time: 16:53
# slot: dad-repay-ack
{ dad_pact == "cold_ledger":
    老陈头: 知道了。别再碰高风险的玩意儿。
- else:
    { dad_pact == "proud_debt":
        老陈头: 收到了。少逞强。
    - else:
        老陈头: 嗯。照顾好自己。
    }
}
-> DONE

// ============================================================================
// 3. 九晚车库赢回 $3,800 后：给 Zoey 转 $2,100 被退回 $100 利息（去套路慢火日常）
// ============================================================================
=== zoey_repay_interest ===
# contact: Zoey
# time: 16:50
# slot: zoey-repay-msg-1
我: 上周那两千转回你zelle了
# time: 16:50
# slot: zoey-repay-msg-2
我: 多加了一百请你喝咖啡
# delay_ms: 1450
# time: 16:52
# card: zelle_in_100
# banner: chase :: Chase · Zelle® :: ZHIYU WANG 退回 +$100.00 · 备注：我又不开当铺
# slot: zoey-repay-refund
Zoey: 🙄
# delay_ms: 1100
# time: 16:52
# slot: zoey-repay-pawn
Zoey: 我又不开当铺，收你哪门子印子钱

* [那这一百先记账上，下回请你吃饭]
    # time: 16:53
    # slot: zoey-repay-c1a
    我: 行，那这一百先记账上
    # time: 16:53
    # slot: zoey-repay-c1b
    我: 下回飞纽约请你吃顿像样的
    # delay_ms: 1200
    # time: 16:54
    # slot: zoey-repay-r1a
    Zoey: 这还差不多
    # delay_ms: 850
    # time: 16:54
    # slot: zoey-repay-r1b
    Zoey: 先去开选题会了，回聊
    # effect: zoey=3,zoeyInterestRefunded=true

* [谢了，这回真帮大忙了]
    # time: 16:53
    # slot: zoey-repay-c2
    我: 谢了，这回真帮大忙了
    # delay_ms: 1150
    # time: 16:54
    # slot: zoey-repay-r2
    { has_flag("zoeyWarm"):
        Zoey: 少见外，缓过来就行，忙去了☕️
    - else:
        Zoey: 客气，人没事就行，先忙了
    }
    # effect: zoey=2,ego=1,zoeyInterestRefunded=true

-
-> DONE
