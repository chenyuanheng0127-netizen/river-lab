// Chapter 1-3《查士丁尼》— Mainline Screenlife, AI Replay Autopsy & Pre-Vegas Ink Script (50% Tightened Pacing Edition)
// 100% Aligned with docs/story_master_outline.md, CLAUDE.md & docs/specs/ink_narrative_pipeline.md
// Strict Rules:
// 0. Choice labels (* [...]): strictly 20% first-person immediate inner thoughts (8/40) : 80% direct spoken replies (32/40, 4-16 chars on mobile) — ZERO narrator commentary!
// 1. Young characters (我 / Danny / Zoey / Oliver): short rapid-fire 2-14 char bubbles (hard cap 18), only 老妈 SMS & Gemini × GPT desktop terminal exempted.
// 2. iOS 18 native Messages (iMessage / SMS), Notes, Chase Zelle & local AI Replay Terminal only.
// 3. Decoupled timestamps via scene anchors (# stamp: [ANCHOR: ...]) + relative offsets (# time: +Xm); zero intra-Chinese space punctuation.

EXTERNAL get_bankroll()
EXTERNAL get_axis(name)
EXTERNAL has_flag(name)

VAR danny_loan_branch = "warm"
VAR danny_debt = 3000
VAR danny_agent_mode = "confirm_required"
VAR parents_know_layoff = false
VAR origin_fund = "NONE"
VAR dad_0dte_known = false
VAR zoey_warm = true
VAR vegas_pact_mode = "strict_ledger"

-> s1_oliver_online_start

// ============================================================================
// S1（一）· 线上起步问路：Oliver 四宫格常规桌截图（3 轮选择 · 24 条短气泡）
// ============================================================================
=== s1_oliver_online_start ===
# contact: Oliver
# channel: imessage
# stamp: [ANCHOR: S1_DUAL_MONITOR_NIGHT]
# slot: s1-oliver-1
我: 在忙吗，请教你个事
# delay_ms: 750
# slot: s1-oliver-2
Oliver: 刚挂上四张桌热身，咋了
{
    - danny_loan_branch == "half" or get_bankroll() >= 1800:
        # slot: s1-oliver-3h-a
        我: 刚交完420刀转签费
        # slot: s1-oliver-3h-b
        我: 活钱就剩两千出头了
    - else:
        # slot: s1-oliver-3w-a
        我: 刚交完420刀转签费
        # slot: s1-oliver-3w-b
        我: 活钱就剩一千出头了
}

* [打5/5才两发子弹，线上打哪档？]
    # slot: s1-oliver-r1a-1
    我: 去打5/5才两发子弹
    # slot: s1-oliver-r1a-2
    我: 打1/2限买一百每锅抽七块
    # slot: s1-oliver-r1a-3
    我: 转线上从哪档起步合适

* [小桌每锅宰七块，线上哪档稳？]
    # slot: s1-oliver-r1b-1
    我: 洛城1/2每锅硬抽七块水
    # slot: s1-oliver-r1b-2
    我: 去5/5这点钱又扛不住波动
    # slot: s1-oliver-r1b-3
    我: 搬去线上从哪档打稳妥

-
# delay_ms: 950
# card: photo_oliver_4table
# slot: s1-oliver-4
Oliver: [图片：二十七寸屏幕上整齐排开的四张六人常规桌实况截图]
# delay_ms: 750
# slot: s1-oliver-5a
Oliver: 去打两毛五五毛的50NL
# delay_ms: 700
# slot: s1-oliver-5b
Oliver: 正好二十来个买入
# delay_ms: 750
# slot: s1-oliver-5c
Oliver: 别碰弃牌秒换桌的极速池
# delay_ms: 750
# slot: s1-oliver-5d
Oliver: 全是刷返水的机器没法针对人
# delay_ms: 800
# slot: s1-oliver-5e
Oliver: 就开四张固定座位六人常规桌
# delay_ms: 750
# slot: s1-oliver-5f
Oliver: 一小时两百八十手上下
# delay_ms: 750
# slot: s1-oliver-5g
Oliver: 盯死常客范围记笔记

* [固定桌选座和记人有啥门道？]
    # slot: s1-oliver-r2a-1
    我: 固定桌选座和记人有啥门道
    # delay_ms: 750
    # slot: s1-oliver-r2a-2
    Oliver: 抢松浪娱乐客左手边位置坐
    # delay_ms: 750
    # slot: s1-oliver-r2a-3
    Oliver: 半夜东欧常客翻前猛抢位置
    # delay_ms: 750
    # slot: s1-oliver-r2a-4
    Oliver: 翻后连开三枪，记他们讲故事

* [50NL常客比洛城大叔凶很多？]
    # slot: s1-oliver-r2b-1
    我: 50NL常客比洛城大叔凶很多？
    # delay_ms: 750
    # slot: s1-oliver-r2b-2
    Oliver: 半夜全是东欧常客抢位置
    # delay_ms: 750
    # slot: s1-oliver-r2b-3
    Oliver: 占住范围优势就连开三枪
    # delay_ms: 750
    # slot: s1-oliver-r2b-4
    Oliver: 少平跟看翻牌，盯紧故事线

-
# delay_ms: 800
# slot: s1-oliver-6a
Oliver: 留够二十个买入止损底线
# delay_ms: 750
# slot: s1-oliver-6b
Oliver: 跌破立马降25NL别硬撑
# delay_ms: 750
# slot: s1-oliver-6c
Oliver: 链接发邮箱了，右上来大锅先撤

* [收到了，卡死止损线，你先忙]
    # slot: s1-oliver-r3a-1
    我: 收到了，止损线记本子上了
    # effect: rep=1
    # slot: s1-oliver-r3a-2
    我: 你先打那锅，谢了 # tapback_last: 👌

* [懂了，今晚就开四张常规桌试试]
    # slot: s1-oliver-r3b-1
    我: 懂了，今晚挂四张固定桌试试
    # effect: ego=-1,rep=1
    # slot: s1-oliver-r3b-2
    我: 你先忙，谢了 # tapback_last: 👍

-
-> DONE

// ============================================================================
// S1（二）· 客厅 27 寸副屏与夏蕙鸡饭：承接 1-2 三态（3 轮选择 · 21~22 条短气泡）
// ============================================================================
=== s1_danny_monitor_savoy ===
# contact: Danny
# channel: imessage
# stamp: [ANCHOR: S1_DUAL_MONITOR_NIGHT]
# time: +18m
{
    - danny_loan_branch == "strict" or has_flag("dannyLoanStrict"):
        # slot: s1-danny-st-1
        我: 27寸副屏接上了，色温略黄
        # delay_ms: 750
        # slot: s1-danny-st-2
        Danny: 按右下第二个键关护眼模式
        # delay_ms: 750
        # slot: s1-danny-st-3
        Danny: 止损备忘录我置顶了🫡
        # delay_ms: 700
        # slot: s1-danny-st-4
        Danny: 正搁好市多排加油呢💀
    - danny_loan_branch == "half" or has_flag("dannyLoanHalf"):
        # slot: s1-danny-hf-1
        我: 刚醒，客厅那台27寸接亮了
        # delay_ms: 800
        # slot: s1-danny-hf-2
        Danny: 右下第二个键关护眼模式
        # delay_ms: 750
        # slot: s1-danny-hf-3
        Danny: 昨晚那1500月底发薪结你
        # delay_ms: 750
        # slot: s1-danny-hf-4
        Danny: 我搁好市多排加油买水呢
    - else:
        # slot: s1-danny-wm-1
        我: 27寸副屏亮了，就是偏黄
        # delay_ms: 750
        # slot: s1-danny-wm-2
        Danny: 哈哈右下第二个键关护眼
        # delay_ms: 750
        # slot: s1-danny-wm-3
        Danny: 下午进屋看你睡得跟死猪一样💀
        # delay_ms: 700
        # slot: s1-danny-wm-4
        Danny: 正搁好市多排加油呢🫠
}

* [桌角那盒夏蕙鸡饭是你顺路带的？]
    # slot: s1-danny-r1a-1
    我: 桌角夏蕙鸡饭是你带的？
    {
        - danny_loan_branch == "half" or has_flag("dannyLoanHalf"):
            # draft_erase: 昨晚留着交签证费实在没法全借你
            # hesitate_ms: 1050
            # slot: s1-danny-r1a-2h
            我: 屏幕刚好顶两百刀，这回带现钞了？
        - else:
            # slot: s1-danny-r1a-2w
            我: 这回进夏蕙记得揣现金了？
    }

* [去骨腿肉刚拆开，这回揣现钞了？]
    # slot: s1-danny-r1b-1
    我: 刚拆开夏蕙去骨腿肉
    # slot: s1-danny-r1b-2
    我: 这回进门记得揣现金了？

-
# delay_ms: 750
# slot: s1-danny-sav-1
Danny: 特意揣四十现钞免遭白眼🤡
# delay_ms: 700
# slot: s1-danny-sav-2
Danny: 袋底两盒姜虫油别扔了
# delay_ms: 420
# slot: s1-danny-sav-3
Danny: *姜葱
# delay_ms: 750
# slot: s1-danny-sav-4
Danny: 看百家乐路单的破软件全卸了

* [卸了就行，哪有什么连开七口必跳]
    # slot: s1-danny-r2a-1
    我: 独立事件哪来的必跳庄
    # slot: s1-danny-r2a-2
    我: 百家乐每口固定被扒层皮
    # slot: s1-danny-r2a-3
    我: 德州好歹是跟活人抢范围位置
    # delay_ms: 800
    # slot: s1-danny-r2a-4
    Danny: 说不过你个前大厂风控😭😭

* [删干净好，别再给百家乐白交房租]
    # slot: s1-danny-r2b-1
    我: 百家乐每口固定让庄家抽层皮
    # slot: s1-danny-r2b-2
    我: 不如琢磨活人的范围和位置
    # delay_ms: 800
    # card: sticker_cat_sweat
    # slot: s1-danny-r2b-3
    Danny: [贴纸：橘猫满头大汗立正敬礼]
    # delay_ms: 700
    # slot: s1-danny-r2b-4
    Danny: 再碰庄闲我去夏蕙刷碗！！

-
# delay_ms: 800
# slot: s1-danny-end-1
Danny: 转旅游签那个539表交了没
# delay_ms: 750
# slot: s1-danny-end-2
Danny: 后备箱塞了两提水够你熬夜了

* [刚交完锁好收据，到楼下喊我搬水]
    # slot: s1-danny-r3a-1
    我: 刚交完，旧简历也清空了
    # slot: s1-danny-r3a-2
    我: 到楼下按喇叭，我下去搬水
    # delay_ms: 750
    {
        - danny_loan_branch == "strict" or has_flag("dannyLoanStrict"):
            # effect: danny=1,rep=1
        - danny_loan_branch == "half" or has_flag("dannyLoanHalf"):
            # effect: danny=2,ego=-1
        - else:
            # effect: danny=2
    }
    # slot: s1-danny-r3a-3
    Danny: 妥，十五分钟到家👌
    # slot: s1-danny-r3a-4
    我: 到楼下响一声 # tapback_last: 🫡

* [交完了，水放铁梯口我吃完下去拎]
    # slot: s1-danny-r3b-1
    我: 交完了，一万二存款锁死了
    # slot: s1-danny-r3b-2
    我: 水搁铁梯口，吃完我下去拎
    # delay_ms: 750
    {
        - danny_loan_branch == "half" or has_flag("dannyLoanHalf"):
            # effect: rep=1
        - else:
            # effect: danny=1,rep=1
    }
    # slot: s1-danny-r3b-3
    Danny: 行，拔油枪往回开了
    # slot: s1-danny-r3b-4
    我: ok # tapback_last: 👍

-
-> DONE

// ============================================================================
// S1（三）· 老妈甜玉米炖小排照：老爸半夜书房亮灯擦旧书伏笔，零期权剧透（2 轮 · 20 条气泡）
// ============================================================================
=== s1_mom_ribs_night ===
# contact: 老妈
# channel: sms
# stamp: [ANCHOR: S1_DUAL_MONITOR_NIGHT]
# time: +45m
# card: photo_mom_ribs
# delay_ms: 1050
# slot: s1-mom-1
老妈: [彩信照片：砂锅里咕嘟冒泡的甜玉米炖小排]
# delay_ms: 1050
# slot: s1-mom-2a
老妈: 中午张阿姨挑了两根头茬水果玉米焖肋排，汤都是甜的😊
# delay_ms: 1050
# slot: s1-mom-2b
老妈: 北京这两天暖和了，院里老槐树都冒绿芽了。
{
    - parents_know_layoff or has_flag("parentsKnowLayoff") or origin_fund == "FUND_PARENTS" or has_flag("fundParents"):
        # delay_ms: 1100
        # slot: s1-mom-3k-a
        老妈: 妈算着日子快满六十天了吧，转旅游身份的表交没？
        # delay_ms: 1000
        # slot: s1-mom-3k-b
        老妈: 你那边十一点多了，晚饭好好吃了没？
    - else:
        # delay_ms: 1100
        # slot: s1-mom-3h-a
        老妈: 你那边晚上十一点多了吧，还在忙项目？
        # delay_ms: 1000
        # slot: s1-mom-3h-b
        老妈: 晚饭按点吃了没？
}

* [刚吃完海南鸡饭，这边手续都妥了]
    {
        - parents_know_layoff or has_flag("parentsKnowLayoff") or origin_fund == "FUND_PARENTS" or has_flag("fundParents"):
            # draft_erase: 刚交掉四百二十刀申请费，卡里活钱只剩几百块了
            # hesitate_ms: 1200
            # slot: s1-mom-r1a-1k
            我: 刚吃完海南鸡饭，玉米看着挺嫩
            # slot: s1-mom-r1a-2k
            我: 539延期表刚交完，能待到十月底
            # slot: s1-mom-r1a-3k
            我: 备用金锁得好好的，放心吧妈
        - else:
            # draft_erase: 妈我二月就离职搬来LA了，刚交完转旅游签的表
            # hesitate_ms: 1200
            # slot: s1-mom-r1a-1h
            我: 刚吃完一盒去骨海南鸡饭
            # slot: s1-mom-r1a-2h
            我: 最近封闭跟个新项目，回消息慢
            # slot: s1-mom-r1a-3h
            我: 砂锅里那玉米看着挺嫩的
    }

* [吃过了妈，接了点线上活不用惦记]
    {
        - parents_know_layoff or has_flag("parentsKnowLayoff") or origin_fund == "FUND_PARENTS" or has_flag("fundParents"):
            # draft_erase: 正对着两块屏幕装线上扑克客户端呢
            # hesitate_ms: 1200
            # slot: s1-mom-r1b-1k
            我: 吃过了妈，刚办利索延期回执
            # slot: s1-mom-r1b-2k
            我: 接了点线上活，不用买机票
            # slot: s1-mom-r1b-3k
            我: 水果玉米炖排骨最出味
        - else:
            # draft_erase: 我早不在硅谷上班了，这会儿借住在Danny这边
            # hesitate_ms: 1200
            # slot: s1-mom-r1b-1h
            我: 吃过了妈，刚热了盒鸡饭
            # slot: s1-mom-r1b-2h
            我: 刚换了个线上数据项目，顺当着呢
            # slot: s1-mom-r1b-3h
            我: 中午你们多喝两碗汤
    }

-
# delay_ms: 1100
# slot: s1-mom-4a
老妈: 吃上热乎米饭就好，外公吃你寄的辅酶这月量血压稳当多了👍👍
# delay_ms: 1150
# slot: s1-mom-4b
老妈: 对了，你爸这阵子半夜书房老亮着灯，不知道忙活啥。
# delay_ms: 1150
# slot: s1-mom-4c
老妈: 午饭后还戴老花镜拿干抹布擦你高中那柜历史旧书呢，谁都不让动。
# delay_ms: 1050
# slot: s1-mom-5
老妈: 夜里盯电脑手边备杯温水，冰箱里的凉水少喝啊。

* [别让他爬高擦书柜，你们睡午觉吧]
    # draft_erase: 等我这阵子攒够本钱站稳了，秋天一定回北京看你们
    # hesitate_ms: 1200
    # slot: s1-mom-r2a-1
    我: 别让我爸踩凳子爬高擦书柜了
    # slot: s1-mom-r2a-2
    我: 手边泡着温水呢
    # slot: s1-mom-r2a-3
    我: 你们赶紧睡会儿午觉吧
    # delay_ms: 1050
    # slot: s1-mom-r2a-4
    老妈: 哎，妈拿条薄毯眯半个钟头，你也别熬太晚🍎
    # slot: s1-mom-r2a-5
    我: 好，去睡吧妈
    # delay_ms: 800
    # effect: family=2,rep=1
    # slot: s1-mom-r2a-6
    老妈: 👍👍

* [知道了妈，手头还有点活我先忙了]
    # draft_erase: 其实我现在一分固定工资都没有，今晚才刚开始闯新路子
    # hesitate_ms: 1200
    # slot: s1-mom-r2b-1
    我: 没想到高二那柜旧书他还留着
    # slot: s1-mom-r2b-2
    我: 没喝冰水，手头还有活我先忙了
    # slot: s1-mom-r2b-3
    我: 替我向外公问好
    # delay_ms: 1050
    # slot: s1-mom-r2b-4
    老妈: 行，不耽误你干活了，夜里披件外套别着凉🍎
    # slot: s1-mom-r2b-5
    我: 嗯，知道了妈
    # delay_ms: 800
    # effect: ego=1,family=1
    # slot: s1-mom-r2b-6
    老妈: 👍👍

-
-> DONE

// ============================================================================
// S3（一）· 五通宵红线暴跌求教：遭“没牌就梭哈”戏谑旁观（2 轮 · 21 条短气泡）
// 【20% 心境配额 1-2】：末轮关门不再求人
// ============================================================================
=== s3_shove_banter_brushoff ===
# contact: Oliver
# channel: imessage
# stamp: [ANCHOR: S3_SCARED_MONEY_WALL]
# card: photo_redline_drop
# slot: s3-brush-1
我: [图片：五个通宵50NL非摊牌红线一路陡峭探底的走势截图]
# slot: s3-brush-2a
我: 五天50NL本金磨剩六百一十五了
# slot: s3-brush-2b
我: 发两手牌进小群问，全在刷表情包
# slot: s3-brush-2c
我: 帮我瞅眼东欧常客三枪咋防呗
# delay_ms: 1250
# slot: s3-brush-3a
Oliver: 刚醒，搁牌室等位啃辣鸡翅呢
# delay_ms: 750
# slot: s3-brush-3b
Oliver: 哈哈哈哈红线跟跳台滑雪似的
# delay_ms: 750
# slot: s3-brush-3c
Oliver: 想那么多干嘛，梭哈不就完了？
# delay_ms: 750
# slot: s3-brush-3d
Oliver: 这级别对面过牌就是没牌
# delay_ms: 750
# slot: s3-brush-3e
Oliver: 没牌你就直接梭哈抢他呗！

* [可底池一过三十刀转牌超池怎么防？]
    # slot: s3-brush-r1a-1
    我: 我刚转那两手文本你点开了吗
    # slot: s3-brush-r1a-2
    我: 底池过三十刀，对面转牌砸超池
    # slot: s3-brush-r1a-3
    我: 顶对弱踢脚到底怎么防极化

* [不是醉鬼局，转牌超池三十刀咋守？]
    # slot: s3-brush-r1b-1
    我: 线上常客哪像现场醉鬼那么好偷
    # slot: s3-brush-r1b-2
    我: 底池过三十刀，对面转牌砸超池
    # slot: s3-brush-r1b-3
    我: 顶对弱踢脚跟不跟得下去

-
# delay_ms: 900
# slot: s3-brush-4a
Oliver: 手上全是鸡翅酱懒得点文本了
# delay_ms: 750
# slot: s3-brush-4b
Oliver: 三十刀够干啥，这盘鸡翅都二十八
# delay_ms: 750
# slot: s3-brush-4c
Oliver: 撞钢板大不了重买一发呗
# delay_ms: 750
# slot: s3-brush-4d
Oliver: 码农别钻牛角尖了
# delay_ms: 700
# slot: s3-brush-4e
Oliver: 广播喊我上5/10桌了先撤！

* [三十美金够我吃两天盒饭了，外人只当笑话听……以后谁也不问了]
    # draft_erase: 可我全身上下就剩六百一十五刀活钱了，哪经得起瞎推重买
    # hesitate_ms: 1350
    # slot: s3-brush-r2a-1
    我: 行，懂了，你先上桌吧
    # delay_ms: 700
    # slot: s3-brush-r2a-2
    Oliver: 放开推，输了算交学费👌
    # effect: ego=1,rep=1
    # tell: 按灭手机屏幕，起身走到次卧门边，咔哒一声反手拧死了门锁——从此谁也不问了

* [轻飘飘一句重买一发，根本没人看我发的牌谱……关起门自己查吧]
    # draft_erase: 在你眼里一盘鸡翅的钱，在我这儿是退路
    # hesitate_ms: 1350
    # slot: s3-brush-r2b-1
    我: 嗯，你忙你的，我自己拉日志看
    # delay_ms: 700
    # slot: s3-brush-r2b-2
    Oliver: 别抠细节了，干就完了
    # effect: ego=-1,rep=2
    # tell: 退出牌手小群并关掉通知，起身反锁次卧房门，独自坐回凌晨四点的双屏前

-
-> DONE

// ============================================================================
// S3（二）· 凌晨四点 Gemini × GPT 复盘终端：录屏扒皮与 4.8s 锁（2 轮 · 15 条精炼气泡）
// 【20% 心境配额 3-4】：吞耻降级 25NL 切纯 BB 显示
// ============================================================================
=== s3_ai_video_autopsy ===
# contact: Gemini × GPT · 复盘终端
# channel: ai_terminal
# stamp: [ANCHOR: S3_SCARED_MONEY_WALL]
# time: +35m
# card: file_hand_history_video
# slot: s3-ai-1a
我: 已挂载：50NL_hands_31400.txt + 双屏录屏_session_04am.mp4
# slot: s3-ai-1b
我: Gemini扫录屏鼠标与读秒帧，GPT跑三万手底池分桶，只列硬数据别说客套话
# speaker: Gemini
# delay_ms: 1150
# slot: s3-ai-2a
Gemini: [视觉铁证A] 抽取01:42:19、02:58:04等41处超$30底池帧：对手下注条刚弹出0.6秒，你的鼠标已本能飘向右下角「弃牌」键微颤，1.1秒内直接逃跑。
# speaker: Gemini
# delay_ms: 1150
# slot: s3-ai-2b
Gemini: [视觉铁证B] 反观你真中暗三条的大锅，光标死盯牌面长达10.8秒才加注；公屏帧03:12:08显示MinskGTO已标注你转牌必弃。
# speaker: GPT
# delay_ms: 1150
# slot: s3-ai-3a
GPT: [分桶断层] 底池<$15时你各项频率正常；一旦底池跨过$30（阿罕布拉两天伙食费），你的翻牌过牌范围全面露怯，转牌过牌弃牌率飙升至79.4%。
# speaker: GPT
# delay_ms: 1100
# slot: s3-ai-3b
GPT: [交叉结论] 怕输伙食费导致防守范围像纸糊的一样，同桌常客拿任意空气连开两枪即可对你零风险提款。

* [脸火辣辣地烧……被冷冰冰的程序扒得底裤都不剩，先退回小桌止血吧]
    # slot: s3-ai-r1a-1
    我: 认了，今晚主动降回25NL常规桌止血，客户端关掉美元符号全改纯BB显示
    # slot: s3-ai-r1a-2
    我: 怎么在输入层彻底焊死0.6秒秒弃马脚？
    # speaker: GPT
    # delay_ms: 1050
    # slot: s3-ai-r1a-3
    GPT: 退守25NL（$615合24.6买）切纯BB可剥离法币刺激。
    # speaker: Gemini
    # delay_ms: 1050
    # slot: s3-ai-r1a-4
    Gemini: 针对0.6秒肌肉条件反射，需在本地输入层挂载固定秒数鼠标冷却钩子。

* [原来不是牌背，是我盯着三十块钱手抖让人看穿了……先把美元符号关了吧]
    # slot: s3-ai-r1b-1
    我: 病灶定位准了，今晚降回25NL六人常规桌，关掉右上角美元符号只留纯BB数字
    # slot: s3-ai-r1b-2
    我: 怎么抹平1.1秒秒弃和10.8秒长考这两个时间马脚？
    # speaker: Gemini
    # delay_ms: 1050
    # slot: s3-ai-r1b-3
    Gemini: 建议在输入层挂载4.5至5.0秒强制冷却锁，把强弱牌出手耗时锁死在同一节拍。
    # speaker: GPT
    # delay_ms: 1050
    # slot: s3-ai-r1b-4
    GPT: 强制空白期刚好够完成「核对前两条街故事自洽度+两秒底池比例粗估」。

-
* [生成18行以内的Python冷却钩子metronome_480.py，轮到行动强制锁死4.8秒]
    # slot: s3-ai-r2a-1
    我: 生成18行以内的Python本地钩子metronome_480.py：轮到行动锁死鼠标点击4.8秒，到点蜂鸣放行
    # slot: s3-ai-r2a-2
    我: 每天下播传录屏过堂，攒满25买逐级反攻50NL和200NL
    # speaker: GPT
    # delay_ms: 1100
    # slot: s3-ai-r2a-3
    GPT: 已生成17行metronome_480.py（Quartz事件拦截+4800ms硬冷却+880Hz轻蜂鸣）。
    # speaker: Gemini
    # delay_ms: 1050
    # slot: s3-ai-r2a-4
    Gemini: 四宫格按钮热区校准完毕，未满4.80秒点击一律静默丢弃。
    # speaker: GPT
    # delay_ms: 1000
    # effect: ego=-2,rep=4,timer48Locked=true
    # slot: s3-ai-r2a-5
    GPT: 审计基线已锁定：【纯BB显示｜4.80秒冷却锁｜每日录屏过堂｜25买反攻200NL】。

* [写个18行延迟锁脚本挂后台，没等满4.8秒蜂鸣绝不放行点击]
    # slot: s3-ai-r2b-1
    我: 写个18行以内的metronome_480.py挂后台，未满4.8秒蜂鸣绝不放行点击
    # slot: s3-ai-r2b-2
    我: 每天收工传双屏录像查范围漏点，满25买再冲50NL与200NL
    # speaker: GPT
    # delay_ms: 1100
    # slot: s3-ai-r2b-3
    GPT: 17行metronome_480.py守护进程已启动，四张常规桌全部纳入4.80秒硬冷却。
    # speaker: Gemini
    # delay_ms: 1050
    # slot: s3-ai-r2b-4
    Gemini: 强弱牌出手耗时方差已压至0.2秒内，时间马脚归零。
    # speaker: GPT
    # delay_ms: 1000
    # effect: ego=-1,rep=4,timer48Locked=true
    # slot: s3-ai-r2b-5
    GPT: 每日录屏范围审计与25买入晋级铁律已写入持久化配置。

-
-> DONE

// ============================================================================
// S3（三）· LA 凌晨三点破壳白水蛋 ↔ NY 早六点 F 线地铁（3 轮选择 · 22 条短气泡）
// ============================================================================
=== s3_zoey_3am_eggs ===
# contact: Zoey
# channel: imessage
# stamp: [ANCHOR: S3_DAWN_EGGS_SUBWAY]
{
    - zoey_warm or has_flag("zoeyWarm") or origin_fund == "FUND_ZOEY" or has_flag("fundZoey"):
        # delay_ms: 800
        # slot: s3-zoey-open-w1
        Zoey: 刚下曼哈顿F线站台看你亮着
        # delay_ms: 700
        # slot: s3-zoey-open-w2
        Zoey: LA这会儿凌晨三点吧
        # delay_ms: 750
        # slot: s3-zoey-open-w3
        Zoey: 改当美东守夜人了？☕️
    - else:
        # delay_ms: 800
        # slot: s3-zoey-open-c1
        Zoey: 早六点等F线地铁看你在线
        # delay_ms: 700
        # slot: s3-zoey-open-c2
        Zoey: LA才三点吧
        # delay_ms: 750
        # slot: s3-zoey-open-c3
        Zoey: 没睡还是刚起？☕️
}

* [刚收工，搁厨房煮俩白水蛋呢]
    # slot: s3-zoey-r1a-1
    我: 刚收工，拿小奶锅煮俩白水蛋
    # slot: s3-zoey-r1a-2
    我: 走神煮裂皮了，正淋生抽对付
    # delay_ms: 800
    # slot: s3-zoey-r1a-3
    Zoey: 煮个蛋都能翻车，稳定发挥🙂

* [煮俩蛋垫肚子，你六点就出门？]
    # slot: s3-zoey-r1b-1
    我: 刚收工煮俩裂皮蛋淋生抽啃
    # slot: s3-zoey-r1b-2
    我: 你那边才六点就下地铁了？
    # delay_ms: 800
    # slot: s3-zoey-r1b-3
    Zoey: 三点啃白水蛋，比苦行僧还素🙂

-
# delay_ms: 750
# slot: s3-zoey-mid-1
Zoey: 赶早八点中城会，穿堂风吹脑门🙄
# delay_ms: 750
# slot: s3-zoey-mid-2
Zoey: 六块钱餐车美式淡得像刷锅水
# delay_ms: 800
# slot: s3-zoey-mid-3
Zoey: 你半个月天天熬三点，造火箭呢？

* [支了两块屏跟东欧夜猫子死磕数据]
    # slot: s3-zoey-r2a-1
    我: 屋里支了两块屏死磕博弈数据
    # slot: s3-zoey-r2a-2
    我: 前两周差点把买菜钱赔进去
    # slot: s3-zoey-r2a-3
    我: 挂了个四秒八节拍器才稳住

* [前两周差点赔光买菜钱，刚稳住]
    # slot: s3-zoey-r2b-1
    我: 架了两块屏迁就欧洲作息跑模型
    # slot: s3-zoey-r2b-2
    我: 头礼拜让人摩擦得够呛
    # slot: s3-zoey-r2b-3
    我: 写十几行脚本锁住手速才稳住

-
# delay_ms: 800
# slot: s3-zoey-egg-1
Zoey: 栽坑先写代码绑手，很你的路数🙂
# delay_ms: 800
# slot: s3-zoey-egg-2
Zoey: 想起大三你在图书馆买卤蛋卡弹簧
# delay_ms: 750
# slot: s3-zoey-egg-3
Zoey: 面无表情盯十秒硬是不好意思拍

* [后来Danny踹一脚掉出两袋]
    # slot: s3-zoey-r3a-1
    我: 大厅坐满人，拍不下来更丢人
    # slot: s3-zoey-r3a-2
    我: 后来Danny踹了一脚掉出两袋
    # delay_ms: 750
    # slot: s3-zoey-r3a-3
    Zoey: 确实像他干的事☕️
    # delay_ms: 750
    # slot: s3-zoey-r3a-4
    Zoey: 车进隧道没网了，回聊☕️
    # effect: zoey=3,zoeyWarm=true
    # slot: s3-zoey-r3a-5
    我: 好，路上顺当 # tapback_last: 👍

* [现在学乖了，拿锅煮不卡弹簧]
    # slot: s3-zoey-r3b-1
    我: 现在学乖了，拿锅煮不卡弹簧
    # slot: s3-zoey-r3b-2
    我: 某人借我银色保温杯三年都没还
    # delay_ms: 750
    # slot: s3-zoey-r3b-3
    Zoey: 少倒打一耙🙄
    # delay_ms: 750
    # slot: s3-zoey-r3b-4
    Zoey: 车进隧道断网了，回见大厨🙂
    # effect: zoey=2,zoeyWarm=true
    # slot: s3-zoey-r3b-5
    我: 嗯，开会顺当 # tapback_last: 👍

-
-> DONE

// ============================================================================
// S4 · 周日 $525 首冠 +$26,400 后：老陈头无声《民法大全》批注照（2 轮 · 6~8 拍）
// 【20% 心境配额 5-8】：老陈头全程零台词，只发 1 张照片！
// ============================================================================
=== s4_dad_corpus_photo ===
# contact: 备忘录
# channel: notes
# stamp: [ANCHOR: S4_SUNDAY_CROWN_NIGHT]
# slot: s4-notes-1
我: P.03 · 四点八秒备忘
# slot: s4-notes-2
我: 周日$525主赛第1名（+$26,400），活钱$32,640
# slot: s4-notes-3
我: 11BB短码突围，单挑河牌K♦T♣等满4.80秒全下
-> draft_nobody

= draft_nobody
# contact: 信息
# channel: imessage
# draft_erase: 刚拿了线上周日主赛冠军，奖金两万六千四
# hesitate_ms: 1100
# tell: 凌晨两点划了一圈列表无人可发，默默退回桌面
-> dad_mms_in

= dad_mms_in
# contact: 老陈头
# channel: sms
# time: +25m
# banner: messages :: 老陈头 :: [彩信图片]
# card: photo_dad_corpus_book
# delay_ms: 1350
# slot: s4-dad-photo
老陈头: [彩信照片：北京书房台灯下摊开的精装旧藏《民法大全》内页，泛黄页边留着半行凌厉钢笔小字——「善弈者不败于局中，败于帐下埋金。」]

* [盯着钢笔字愣住了……先把这十四个字抄进方格本扉页吧]
    {
        - dad_0dte_known or has_flag("dad0dteKnown"):
            # draft_erase: 爸你半夜还在书房盯那笔空账吗
        - else:
            # draft_erase: 妈前几天说你擦旧书柜，原来翻出这本了
    }
    # hesitate_ms: 1350
    # tell: 双指放大0.4mm钢笔字，底下没有半句附言；拔开笔帽在黑色方格本扉页一笔一划抄下「善弈者不败于局中，败于帐下埋金。」
    # effect: corpusCopied=true

* [后背窜起一阵凉意……拿钢笔把这行批注默在本子上吧]
    {
        - dad_0dte_known or has_flag("dad0dteKnown"):
            # draft_erase: 你在书房赌期权爆掉四百多万，也是败在帐下吗
        - else:
            # draft_erase: 我在加州刚站稳脚跟，不用家里操心。
    }
    # hesitate_ms: 1400
    # tell: 删掉输入框里轻浮的话，低头在黑色硬壳方格本第一页默下那十四个瘦硬小字，墨迹微洇进纸纹
    # effect: corpusCopied=true

-
* [对着空白输入框停了很久……还是克制地回两句家常话吧]
    # draft_erase: 这十四个字我记下了。
    # hesitate_ms: 1250
    # slot: s4-dad-c1a
    我: 照片存下了。
    # effect: family=2,rep=2,dadCorpusPhoto=true
    # slot: s4-dad-c1b
    我: 北京天热起来了，晚上少熬书房。
    # tell: 绿气泡显示已送达，大洋彼岸的书房始终安安静静，没有再回哪怕半个标点

* [字敲到一半又觉得多余……删干净把照片存进相册就够了]
    {
        - dad_0dte_known or has_flag("dad0dteKnown"):
            # draft_erase: 你自己的保证金户也别再乱加杠杆了。
        - else:
            # draft_erase: 书房台灯暗，别看太久伤眼睛。
    }
    # hesitate_ms: 1450
    # effect: ego=1,rep=2,dadCorpusPhoto=true
    # tell: 把输入框删得干干净净，长按将《民法大全》钢笔批注存进相册，按灭了手机屏幕

-
-> DONE

// ============================================================================
// S5 · WSOP 前夜装车、$1,200 房租缺口 [C3.2] 与冲向赌城（3 轮选择 · 26~27 条短气泡）
// ============================================================================
=== s5_danny_vegas_pack ===
# contact: Danny
# channel: imessage
# stamp: [ANCHOR: S5_VEGAS_DEPARTURE]
# slot: s5-pack-1
我: 刚合上电脑，你刚下楼倒垃圾？
# delay_ms: 750
# slot: s5-pack-2a
Danny: 刚路过门缝瞄了眼你副屏收银台👀
# delay_ms: 750
# slot: s5-pack-2b
Danny: 那串三万二是美金还是欢乐豆？？
# delay_ms: 800
# slot: s5-pack-2c
Danny: 下铁梯差点一脚踩空滚下去💀

* [美金，周日525主赛拿了第一]
    # slot: s5-pack-r1a-1
    我: 美金，周日525主赛拿了第一
    # slot: s5-pack-r1a-2
    我: 连200NL磨的一共三万两千六

* [11个大盲短码一口口咬回来的]
    # slot: s5-pack-r1b-1
    我: 主赛跌剩11BB咬下两万六千四
    # slot: s5-pack-r1b-2
    我: 连常规桌攒的一共三万两千六

-
# delay_ms: 850
# card: map_la_to_vegas
# slot: s5-pack-3
Danny: [地图路线卡片：阿罕布拉→拉斯维加斯·经15号高速北向·268英里]
# delay_ms: 750
# slot: s5-pack-4a
Danny: WSOP刚开锣，攥三十买杀去大道啊💸
{
    - danny_agent_mode == "full_auto" or has_flag("dannyAgentFullAuto"):
        # delay_ms: 750
        # slot: s5-pack-4b-auto
        Danny: 分部有你挂的脚本秒回工单稳得很🫡
    - else:
        # delay_ms: 750
        # slot: s5-pack-4b-conf
        Danny: 云端巡检我坐副驾点两下确认就行🫡
}
# delay_ms: 750
# slot: s5-pack-4c
Danny: 后街有家69刀老酒店
# delay_ms: 700
# slot: s5-pack-4d
Danny: 泳池抽干露着底还照收度假费🤡
# delay_ms: 950
# slot: s5-pack-5a
Danny: 哎对了……今晚十二点自动扣房租
# delay_ms: 750
# slot: s5-pack-5b
Danny: 扣完车险卡里只剩250了🫠
# delay_ms: 700
# slot: s5-pack-5c
Danny: 还差1200，先替我顶下周五发薪转🙏

* [少扯淡，又送去bicycle了？]
    ~ vegas_pact_mode = "strict_ledger"
    # slot: s5-c32-a1a
    我: 四月借你的还没见影
    # slot: s5-c32-a1a2
    我: 房租又送去bicycle了？
    # slot: s5-c32-a1b
    我: 1200记你账上，到了大道牌本切开
    # slot: s5-c32-a1c
    我: 回本前只准打低级别封顶桌
    # delay_ms: 900
    # slot: s5-c32-a2a
    Danny: 靠，想赢两把平旧账撞了暗三条😮‍💨
    # delay_ms: 750
    # slot: s5-c32-a2b
    Danny: 备忘录记上了，亲兄弟明算账

* [这1200不用还了，明早加满油走]
    ~ vegas_pact_mode = "free_ride"
    # draft_erase: 四月借你的那笔到现在还没还呢
    # hesitate_ms: 1250
    # card: zelle_out_1200_danny_rent
    # banner: chase :: Chase · Zelle® :: 已向 DANNY ZHOU 转出 -$1,200.00 · 备注：5月房租
    # slot: s5-c32-b1a
    我: 刚拿了冠军，这1200不用还了
    # slot: s5-c32-b1b
    我: 二月免房租送静电被，两清了
    # delay_ms: 850
    # card: sticker_shiba_drive
    # slot: s5-c32-b2a
    Danny: [贴纸：戴墨镜的柴犬单手扶方向盘回头示意上车]
    # delay_ms: 750
    # slot: s5-c32-b2b
    Danny: 卧槽真不用还？？明天高速我包开😭😭

-
# delay_ms: 800
# slot: s5-pack-wrap-1a
Danny: 我刚扯出两条大条纹浴巾
# delay_ms: 700
# slot: s5-pack-wrap-1b
Danny: 把咱这两台27寸屏幕全带上吧

* [缠满三层浴巾，塞帆布包边上卡死]
    # slot: s5-pack-r3a-1
    我: 拿浴巾缠满三层塞帆布包边上
    # delay_ms: 900
    # card: photo_monitors_packed
    # slot: s5-pack-r3a-2
    Danny: [图片：两条大条纹浴巾缠满三层把两台27寸显示器与支架严实卡在帆布包旁]
    {
        - vegas_pact_mode == "strict_ledger":
            # effect: danny=-8,rep=4,ego=-3,vegasPactMode=strict_ledger
        - else:
            # effect: danny=10,ego=3,rep=-4,vegasPactMode=free_ride
    }
    # delay_ms: 750
    # slot: s5-pack-r3a-3
    Danny: 缠成木乃伊了，明早五点四十打火🔥
    # slot: s5-pack-r3a-4
    我: 行，明早楼下见 # tapback_last: 👍

* [护住屏幕边角，睡前翻眼公司邮箱]
    # slot: s5-pack-r3b-1
    我: 浴巾护住边角，睡前翻眼公司邮箱
    # delay_ms: 850
    # card: photo_monitors_packed
    # slot: s5-pack-r3b-2
    Danny: [图片：裹满三层条纹浴巾的两台27寸显示器与支架已装进帆布包旁]
    {
        - vegas_pact_mode == "strict_ledger":
            # effect: danny=-8,rep=4,ego=-3,vegasPactMode=strict_ledger
        - else:
            # effect: danny=10,ego=3,rep=-4,vegasPactMode=free_ride
    }
    # delay_ms: 750
    # slot: s5-pack-r3b-3
    Danny: 全是周报垃圾，五点半闹钟定死了🫡
    # slot: s5-pack-r3b-4
    我: 嗯，五点半见 # tapback_last: 👍

-
-> DONE
