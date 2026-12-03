// Chapter 1-1《一楼卷帘门》— Mainline Screenlife & Native Messages / Call Ink Script
// 100% Aligned with docs/story_master_outline.md, CLAUDE.md & docs/specs/ink_narrative_pipeline.md
// Rules:
// 1. iOS 18 native Messages (iMessage / SMS), Phone Call & Instagram Direct only.
// 2. Decoupled timestamps via scene anchors (# stamp: [ANCHOR: ...]) + relative offsets (# time: +Xm).
// 3. Choice ratio strictly 20.0% first-person immediate inner thoughts (11/55) : 80.0% direct spoken replies (44/55, 4~16 chars).
// 4. Young characters (`我`, `Danny`, `阿杰`, `Mark Lin`, `阿凯`) strictly <= 18 chars per bubble; 2~3 turns & 18~26 bubbles per knot (s8: 30~37).

EXTERNAL get_bankroll()
EXTERNAL get_axis(name)
EXTERNAL has_flag(name)

VAR parents_know_layoff = false
VAR know_downstairs_garage = false
VAR know_danny_downstairs_loss = false
VAR zoey_ins_like = "none"
VAR zoey_ig_dm = "none"

-> s1_mark_lin

// ============================================================================
// S1（上）· 南湾雨晨车内：Mark Lin 实时私信与 Slack 掉线横幅打断（交还主屏查邮件）
// ============================================================================
=== s1_mark_lin ===
# contact: Mark Lin
# channel: imessage
# stamp: [ANCHOR: S1_RAIN_MORNING]
# delay_ms: 950
# slot: s1-mark-live-1
Mark Lin: 我也是刚看slack少人了才知道
# delay_ms: 950
# slot: s1-mark-live-2a
Mark Lin: 西雅图半夜直接划的名额
# delay_ms: 950
# slot: s1-mark-live-2b
Mark Lin: 事前一点没跟我们通气
-> slack_cut

= slack_cut
# draft_erase: 出什么事了
# hesitate_ms: 520
# banner: slack :: Slack :: 会话已过期——你已被移出企业工作区
-> DONE

// ============================================================================
// S1（下）· 读完清晨裁员邮件重返 Mark Lin 会话（2 轮交互 · 20 气泡）
// ============================================================================
=== s1_mark_lin_after_mail ===
# contact: Mark Lin
# channel: imessage
# stamp: [ANCHOR: S1_RAIN_MORNING]
# time: +2m
# delay_ms: 1000
# slot: s1-mark-followup-1
Mark Lin: 唉，昨晚两点VP直接锁死的表格
# delay_ms: 880
# slot: s1-mark-followup-2
Mark Lin: 明知你差十一天归属那批四万二股票
# delay_ms: 880
# slot: s1-mark-followup-3
Mark Lin: 卡在节骨眼一刀切，太不地道了
# delay_ms: 880
# slot: s1-mark-followup-4
Mark Lin: 你还在家吧，别冒雨白跑园区了

* [刚看到邮件，没白跑，多谢林哥提醒]
    # draft_erase: 我已经停在四号楼底下了
    # hesitate_ms: 1100
    # time: +3m
    # slot: s1-mark-c1a-1
    我: 刚在邮箱看到通知了
    # slot: s1-mark-c1a-2
    我: 没白跑，多谢林哥特意提醒
    # delay_ms: 900
    # slot: s1-mark-r1a-1
    Mark Lin: 没出门就好，早上门禁六点就停了

* [我都开到四号楼车场了……算了，别提这茬徒增尴尬了]
    # draft_erase: 我已经停在四号楼底下了
    # hesitate_ms: 1100
    # time: +3m
    # slot: s1-mark-c1b-1
    我: 看到了，刚点开HR那封信
    # slot: s1-mark-c1b-2
    我: 按比例硬砍也没办法，不怪林哥
    # delay_ms: 900
    # slot: s1-mark-r1b-1
    Mark Lin: 去年Q4大促风控全靠你顶着，唉

-
# delay_ms: 900
# slot: s1-mark-mid1-1
Mark Lin: 工位上你的红轴键盘和杯子我帮你收着？
# delay_ms: 900
# slot: s1-mark-mid1-2a
Mark Lin: 八点一刻Kevin就突然私聊我
# delay_ms: 880
# slot: s1-mark-mid1-2b
Mark Lin: 打听你反作弊仓库权限，我都看傻了
# delay_ms: 900
# slot: s1-mark-mid2-1
Mark Lin: 记一下我私人邮箱
# delay_ms: 820
# slot: s1-mark-mid2-2
Mark Lin: marklin@gmail.com
# delay_ms: 880
# slot: s1-mark-mid2-3
Mark Lin: 60天工签期紧，内推背调随时找我

* [键盘寄我就行，这两年多谢林哥照应]
    # slot: s1-mark-end1-1
    我: 键盘寄我就行，杯子直接扔了吧
    # slot: s1-mark-end1-2a
    我: Kevin想要权限就批给他
    # slot: s1-mark-end1-2b
    我: 祝他下月半夜oncall愉快
    # slot: s1-mark-end1-3
    我: 邮箱存下了，这两年多谢林哥照应
    # delay_ms: 900
    # effect: laidOff=true,rep=1
    # slot: s1-mark-end1-4
    Mark Lin: 等天晴了哥请你吃饭，保重！
    # slot: s1-mark-end1-5
    我: 好，林哥保重 # tapback_last: 👍
    -> DONE

* [东西直接清掉吧，改好简历发您邮箱]
    # slot: s1-mark-end2-1
    我: 旧物件直接清掉吧，别麻烦林哥了
    # slot: s1-mark-end2-2a
    我: Kevin积极接盘挺好
    # slot: s1-mark-end2-2b
    我: 正好省得补交接文档了
    # slot: s1-mark-end2-3
    我: 周末改好简历发您gmail
    # delay_ms: 900
    # effect: laidOff=true,ego=1
    # slot: s1-mark-end2-4
    Mark Lin: 好，我进十点早会了，随时联系！
    # slot: s1-mark-end2-5
    我: 嗯，您忙 # tapback_last: 👍
    -> DONE

// ============================================================================
// S3 · 黄昏旧雅阁车内（一）：母亲林婉的优渥日常短信（2 轮交互 · 19~20 气泡 · 零期权剧透）
// ============================================================================
=== s3_mom_sms ===
# contact: 老妈
# channel: sms
# stamp: [ANCHOR: S3_CAR_DUSK]
# delay_ms: 1000
# slot: s3-mom-open-1a
老妈: 还没下班呢儿子？看你半天没回信。
# delay_ms: 950
# slot: s3-mom-open-1b
老妈: 天气预报说旧金山南边连着下一礼拜冬雨，湿冷湿冷的。
# delay_ms: 950
# slot: s3-mom-open-2
老妈: 北京外头虽然还零下，好在室内阳台太阳足，那两盆君子兰今年抽箭可精神了！

* [刚丢工作实在说不出口，先装作刚下班把话接过去吧]
    # draft_erase: 妈我今天早上被裁了
    # hesitate_ms: 1050
    # effect: ego=1
    # slot: s3-mom-c1a-1
    我: 刚下班停回租房路边呢
    # slot: s3-mom-c1a-2a
    我: 这边傍晚雨刚停
    # slot: s3-mom-c1a-2b
    我: 外公那两瓶辅酶周末我去好市多买

* [刚到家楼下，山药排骨汤看着挺香]
    # draft_erase: 我们组今天撤了一半
    # hesitate_ms: 950
    # effect: family=1
    # slot: s3-mom-c1b-1
    我: 刚开车到楼下，山药汤看着挺香
    # slot: s3-mom-c1b-2a
    我: 红盖子那款辅酶我认得
    # slot: s3-mom-c1b-2b
    我: 周末买好寄回去

-
# time: +1m
# delay_ms: 1050
# slot: s3-mom-mid1-1
老妈: 还是儿子办事牢靠！二月天容易倒春寒，出门记得把防风外套套上。
# delay_ms: 1050
# slot: s3-mom-mid2-1a
老妈: 提起家里我就憋气——开了八年车的司机老刘，上个月硬是被你爸找借口辞了！
# delay_ms: 1000
# slot: s3-mom-mid2-1b
老妈: 非说坐后排久了腰疼，想自己握方向盘上下班活动筋骨。
# delay_ms: 1050
# slot: s3-mom-mid2-2a
老妈: 晚上吃完饭就把自己反锁在书房对着平板发呆。
# delay_ms: 1000
# slot: s3-mom-mid2-2b
老妈: 半夜还嫌主卧空调响，抱个枕头跑去睡书房沙发。
# delay_ms: 1000
# slot: s3-mom-mid2-3
老妈: 算了不提他扫兴了，张阿姨喊盛山药汤了，你晚饭弄点热乎的吃没？

* [我爸那脾气谁劝得动，您快去喝汤吧]
    # draft_erase: 我打算把南湾房子退了去洛杉矶找Danny住阵子
    # hesitate_ms: 920
    # slot: s3-mom-end1-1a
    我: 他自己拿主意惯了，您少跟他置气
    # slot: s3-mom-end1-1b
    我: 待会儿回屋下碗热汤面
    # slot: s3-mom-end1-2
    我: 您快去喝汤吧
    # delay_ms: 950
    # slot: s3-mom-end1-3
    老妈: 乖儿子，面里卧俩鸡蛋加把青菜，早点洗洗睡啊🍎
    # slot: s3-mom-end1-4
    我: 好，你们慢吃
    # delay_ms: 820
    # slot: s3-mom-end1-5
    老妈: 👍👍
    -> DONE

* [正准备进屋热饭呢，别让阿姨等急了]
    # draft_erase: 冰箱里其实就剩两罐气泡水了
    # hesitate_ms: 880
    # slot: s3-mom-end2-1
    我: 老刘挺稳当的，辞了怪可惜
    # slot: s3-mom-end2-2a
    我: 正准备拎包进屋热饭呢
    # slot: s3-mom-end2-2b
    我: 您快去喝汤吧
    # delay_ms: 950
    # slot: s3-mom-end2-3
    老妈: 行，少喝冰美式注意护眼，买完辅酶拍个照啊🍎
    # slot: s3-mom-end2-4
    我: 知道了妈
    # delay_ms: 820
    # slot: s3-mom-end2-5
    老妈: 👍👍
    -> DONE

// ============================================================================
// S3 · 黄昏旧雅阁车内（二）：同组师弟阿杰确认被裁（2 轮交互 · 22~23 气泡 · INFP-T 零粗口）
// ============================================================================
=== s3_ajie_layoff ===
# contact: 阿杰
# channel: imessage
# stamp: [ANCHOR: S3_CAR_DUSK]

* [早上收信了，中了]
    # slot: s3-ajie-a-1
    我: 早上六点收信了，中了
    # delay_ms: 820
    # slot: s3-ajie-a-2a
    阿杰: 啊？？真假的廷哥……
    # delay_ms: 850
    # slot: s3-ajie-a-2b
    阿杰: 连你都动？？我坐工位上手都是凉的🫠
    # slot: s3-ajie-a-3
    我: 西雅图按比例划的，小队走了一半

* [下午开车没看手机，早上被裁了]
    # slot: s3-ajie-b-1a
    我: 下午在湾里瞎开车没看手机
    # slot: s3-ajie-b-1b
    我: 早上去刷卡全是红灯，门禁早停了
    # delay_ms: 850
    # slot: s3-ajie-b-2a
    阿杰: 啊？？三年连回工位收杯子都不让🫠
    # delay_ms: 850
    # slot: s3-ajie-b-2b
    阿杰: 难怪问林哥，林哥盯着地板半天没吭声

-
# delay_ms: 880
# slot: s3-ajie-mid1-1a
阿杰: 最让人心寒的是下午两点开短会
# delay_ms: 880
# slot: s3-ajie-mid1-1ba
阿杰: Kevin五分钟不到就开麦
# delay_ms: 820
# slot: s3-ajie-mid1-1bb
阿杰: 主动把你那摊repo揽走了😮‍💨
# slot: s3-ajie-mid1-2a
我: 他连分布式并发锁都没看懂
# slot: s3-ajie-mid1-2b
我: 祝他下个月半夜oncall愉快
# delay_ms: 900
# slot: s3-ajie-mid1-3
阿杰: 对了哥，这次pkg给几周啊
# slot: s3-ajie-mid1-4a
我: 写的是8周，压在法务流程后头等好几周
# slot: s3-ajie-mid1-4b
我: 差11天归属那四万二股票直接全作废了
# delay_ms: 900
# slot: s3-ajie-mid1-5a
阿杰: 卡11天cliff砍人太狠了吧😭😭
# delay_ms: 880
# slot: s3-ajie-mid1-5b
阿杰: 我晚上问问隔壁厂师兄还有没有工签坑位

* [谢了，你也赶紧清干净公司电脑]
    # slot: s3-ajie-end1-1
    我: 谢了，有信随缘就行
    # slot: s3-ajie-end1-2a
    我: 林哥说下月指不定还有第二刀
    # slot: s3-ajie-end1-2b
    我: 私人东西别留公司电脑上 # tapback_last: 👍
    # delay_ms: 880
    # slot: s3-ajie-end1-3
    阿杰: 嗯！我今晚回家就开始改简历，保重哥🙏
    # slot: s3-ajie-end1-4
    我: 好，随时联系
    -> DONE

* [有信发我，你自己也早做打算]
    # slot: s3-ajie-end2-1
    我: 谢了兄弟，你自己也把简历更新出来
    # slot: s3-ajie-end2-2
    我: 浏览器书签和私人密钥全清干净 # tapback_last: 👍
    # delay_ms: 880
    # slot: s3-ajie-end2-3a
    阿杰: 刚已经在偷偷导书签了
    # delay_ms: 850
    # slot: s3-ajie-end2-3b
    阿杰: 缓过来请你吃火锅哥🙏
    # slot: s3-ajie-end2-4
    我: 去吧，有事发信
    -> DONE

// ============================================================================
// S3 · 黄昏旧雅阁车内（三）：死党 Danny 损友互怼与睡沙发邀约（2 轮交互 · 19~20 气泡）
// ============================================================================
=== s3_danny_invite ===
# contact: Danny
# channel: imessage
# stamp: [ANCHOR: S3_CAR_DUSK]
# time: +6m
# slot: s3-danny-1
我: 刚看手机，早上被踢了
# delay_ms: 750
# slot: s3-danny-2a
Danny: ？怪不得中午拉你打游戏半天不吭声💀
# delay_ms: 850
# slot: s3-danny-2b
Danny: 先白拿大礼包躺平俩月呗，急啥
# slot: s3-danny-3a
我: 遣散费压在法务流程后头还得等个把月
# slot: s3-danny-3b
我: 下周归属那批四万二股票也黄了
# delay_ms: 850
# slot: s3-danny-4a
Danny: 妈的卡点省钱真狗啊🤡
# delay_ms: 820
# slot: s3-danny-4b
Danny: 你一下午搁车里干嘛，当自闭儿童呢

* [懒得动，搁驾驶座缓会儿]
    # slot: s3-danny-c1a-1
    我: 顺着280瞎开了一圈，搁车里听会儿雨
    # slot: s3-danny-c1a-2
    我: 顺手把半杯化透的冷美式喝完了
    # delay_ms: 850
    # slot: s3-danny-r1a-1
    Danny: 隔夜冰水你也灌，铁胃啊大哥💀

* [刚拿钥匙把包上公司铭牌剪了]
    # slot: s3-danny-c1b-1
    我: 刚拿车钥匙把包上纪念铭牌锯断了
    # slot: s3-danny-c1b-2
    我: 连工牌一块锁进副驾抽屉，清静
    # delay_ms: 850
    # slot: s3-danny-r1b-1
    Danny: 早该扔了，挂包上留着辟邪啊

-
# time: +8m
# delay_ms: 880
# slot: s3-danny-mid1-1a
Danny: 你桑尼维尔那后院房下月快到期了吧
# delay_ms: 880
# slot: s3-danny-mid1-1b
Danny: 不用打卡还月烧三千给老太婆养老干嘛
# delay_ms: 880
# slot: s3-danny-mid1-2a
Danny: 退了开车下LA睡我客厅灯芯绒沙发呗
# delay_ms: 850
# slot: s3-danny-mid1-2b
Danny: 626遍地烧腊粥铺，比湾里啃草强多了

* [过去白住半个月你不嫌晃眼啊？]
    # slot: s3-danny-end1-1
    我: 霸占你客厅半个月，你不嫌晃眼？
    # delay_ms: 850
    # slot: s3-danny-end1-2a
    Danny: 嫌啥，宝宝晚上直接跟哥睡呗😘
    # slot: s3-danny-end1-2b
    我: 去你丫的🤮我睡客厅沙发
    # delay_ms: 800
    # slot: s3-danny-end1-3
    Danny: 🌚不识抬举，打大乱斗喊我
    -> DONE

* [没跟家里说，先回屋躺会儿晚点喊你]
    # slot: s3-danny-end2-1
    我: 没跟老头子提，省得又催我回厂坐班
    # slot: s3-danny-end2-2
    我: 退房的事我琢磨下，晚点打大乱斗喊你
    # delay_ms: 850
    # slot: s3-danny-end2-3
    Danny: 行，上线开黑直接拉我，回见👍
    # slot: s3-danny-end2-4
    我: 嗯
    -> DONE

// ============================================================================
// S4 · 桑尼维尔深夜：涨租退房、拧紧后院洒水阀与南下筹备（3 轮交互 · 23~24 气泡）
// ============================================================================
=== s4_danny_move ===
# contact: Danny
# channel: imessage
# stamp: [ANCHOR: S4_ADU_NIGHT]
# time: +20m
# slot: s4-move-1
我: 刚前屋二房东吴太过来敲门了
# delay_ms: 820
# slot: s4-move-2
Danny: 大半夜敲门干嘛？？
# slot: s4-move-3a
我: 她不知道我被裁
# slot: s4-move-3b
我: 跑来说下月涨到2950，水电网另算
# delay_ms: 850
# slot: s4-move-4
Danny: ？？？她怎么不去抢运钞车啊💀

* [懒得跟她掰扯涨租，连漏了半年的洒水阀都替她拧死了，彻底两清]
    # draft_erase: 两千九百五留着租给大冤种吧
    # hesitate_ms: 850
    # slot: s4-move-c1a-1
    我: 没争，当场赔违约金退租，明早交钥匙
    # slot: s4-move-c1a-2a
    我: 临进屋嫌后院漏水半年的洒水阀太吵
    # slot: s4-move-c1a-2b
    我: 摸扳手蹲泥地给拧死了

* [直接赔违约金退了，明早交钥匙]
    # slot: s4-move-c1b-1
    我: 按合同赔违约金退了，明早腾空交钥匙
    # slot: s4-move-c1b-2a
    我: 顺手拿扳手去草坪边
    # slot: s4-move-c1b-2b
    我: 把她漏水半年的洒水阀也拧紧了

-
# delay_ms: 900
# slot: s4-move-mid1-1a
Danny: ……服了你这强迫症了大哥🤡
# delay_ms: 850
# slot: s4-move-mid1-1b
Danny: 赔违约金还免费替地主婆修水管

* [客厅沙发还留着吗，明早装车下LA]
    # draft_erase: 反正打死也不可能回北京找老头子要钱
    # hesitate_ms: 900
    # slot: s4-move-c2a-1
    我: 拧死耳根清静，你客厅沙发还算数吗
    # slot: s4-move-c2a-2a
    我: 两纸箱加台显示器塞后备箱
    # slot: s4-move-c2a-2b
    我: 宜家床垫刚挂二手群0元自提了

* [两纸箱加显示器，明早九点半走五号]
    # draft_erase: 宁可睡你客厅沙发也不给家里打电话
    # hesitate_ms: 880
    # slot: s4-move-c2b-1
    我: 两纸箱加显示器，床垫约了八点0元自提
    # slot: s4-move-c2b-2a
    我: 九点半录完退房视频扔钥匙
    # slot: s4-move-c2b-2b
    我: 直接走五号高速投奔你

-
# delay_ms: 880
# slot: s4-move-mid2-1a
Danny: 卧槽必须算数啊！跑路还得是你利索
# delay_ms: 880
# slot: s4-move-mid2-1b
Danny: 五号过养牛场看见白风车记得关外循环💀
# delay_ms: 850
# slot: s4-move-mid2-2a
Danny: 我午休去Target给你抱床新被子
# delay_ms: 880
# slot: s4-move-mid2-2b
Danny: 二楼左手第一间，栏杆密码盒0842
# delay_ms: 650
# slot: s4-move-mid2-3a
Danny: *0824
# delay_ms: 820
# slot: s4-move-mid2-3b
Danny: 手滑打反了，科比号码

* [0824记下了，明早出发发你消息]
    # slot: s4-move-end1-1
    我: 0824记住了，明早上高速发你信
    # delay_ms: 880
    # card: sticker_shiba_drive
    # slot: s4-move-end1-2
    Danny: [贴纸：戴墨镜的柴犬单手扶方向盘回头示意上车]
    # delay_ms: 850
    # effect: danny=1,dannyBond=1
    # slot: s4-move-end1-3
    Danny: 妥，刷牙睡了，一路顺风🫡
    # slot: s4-move-end1-4
    我: 明儿见 # tapback_last: 🫡
    -> DONE

* [谢了兄弟，明晚到LA请你吃卷饼]
    # slot: s4-move-end2-1
    我: 0824收到，明晚请你吃牛肉卷饼
    # delay_ms: 880
    # card: sticker_shiba_drive
    # slot: s4-move-end2-2
    Danny: [贴纸：戴墨镜的柴犬单手扶方向盘回头示意上车]
    # delay_ms: 850
    # effect: danny=1,dannyBond=1
    # slot: s4-move-end2-3
    Danny: 明晚宰你两份牛腱子！睡了🫡
    # slot: s4-move-end2-4
    我: 好，明晚见 # tapback_last: 👍
    -> DONE

// ============================================================================
// S5 · 五号公路南下：老妈跨洋免提来电 / 休息站回信（2~3 轮 · 18~24 气泡 · 0 期权字眼！）
// ============================================================================
=== s5_mom_i5_call ===
# contact: Danny
# channel: imessage
# stamp: [ANCHOR: S5_I5_NOON]
# time: +25m
# banner: messages :: Danny :: 过养牛场没，味儿够冲吧哈哈哈哈
# delay_ms: 850
# slot: s5-danny-beer-1
Danny: 过养牛场没，味儿够冲吧哈哈哈哈
# delay_ms: 850
# slot: s5-danny-beer-2a
Danny: 刚去大华买完菜，冰箱塞了半打冰啤
# delay_ms: 820
# slot: s5-danny-beer-2b
Danny: 被子扔沙发上了，到了输0824进
-> mom_ring

= mom_ring
# contact: 老妈
# channel: call
# time: +38m
# banner: phone :: 老妈 :: 手机语音来电（北京清晨）

* [前面十八轮大货车正压线超车呢，先别接电话了，下个休息站再回短信吧]
    ~ parents_know_layoff = false
    # channel: sms
    # time: +42m
    # delay_ms: 1100
    # slot: s5-mom-miss-1a
    老妈: 在开会还是在路上开车呢？
    # delay_ms: 1000
    # slot: s5-mom-miss-1b
    老妈: 妈刚让张阿姨把开春穿的几件风衣挂出来通通风，忘了你那边是上班点。
    # delay_ms: 1050
    # slot: s5-mom-miss-2a
    老妈: 你爸上个月硬把开了八年车的老刘给辞了，非说想自己开车活动筋骨！
    # delay_ms: 1050
    # slot: s5-mom-miss-2b
    老妈: 这半个月还嫌主卧空调响，天天半夜两三点抱枕头去睡书房，早起眼底全是青的。
    # delay_ms: 1000
    # slot: s5-mom-miss-3a
    老妈: 对了小廷，这两天新闻总推硅谷科技公司裁员，你们风控组还稳当吧？
    # delay_ms: 950
    # slot: s5-mom-miss-3b
    老妈: 上礼拜北京刚下过小雪，外公还在客厅念叨你呢。
    # delay_ms: 900
    # slot: s5-mom-miss-3ba
    老妈: 不急回，忙完手头活儿给妈发个信儿。
    # delay_ms: 950
    # slot: s5-mom-miss-3c
    老妈: 周末去好市多给外公带那两瓶辅酶软胶囊别忘了哈🍎

    * * [刚进休息站，我们组稳得很您放心]
        # draft_erase: 昨天早上刚被裁了，后备箱塞满行李正往LA开呢
        # hesitate_ms: 980
        # time: +55m
        # slot: s5-miss-end1-1a
        我: 刚在高速开车没腾出手接
        # slot: s5-miss-end1-1b
        我: 这会儿拐进休息站，出来跑趟外勤
        # slot: s5-miss-end1-2a
        我: 我们核心组稳得很，辅酶记着呢
        # slot: s5-miss-end1-2b
        我: 我爸愿意睡书房您就随他去吧
        # delay_ms: 1000
        # slot: s5-miss-end1-3a
        老妈: 那就好！妈这颗心就放回肚子里了。
        # delay_ms: 950
        # slot: s5-miss-end1-3b
        老妈: 休息站少买冰镇饮料，喝点常温水。
        # delay_ms: 950
        # effect: ego=2,parentsKnowLayoff=false
        # slot: s5-miss-end1-3c
        老妈: 专心看路别看手机了，到地方报平安🍎
        # slot: s5-miss-end1-4
        我: 好，上路了 # tapback_last: 👍
        -> DONE

    * * [在跑外勤呢，辅酶周末买好寄出]
        # time: +55m
        # slot: s5-miss-end2-1a
        我: 刚在高速听电话会
        # slot: s5-miss-end2-1b
        我: 停进休息站买瓶水歇五分钟
        # slot: s5-miss-end2-2a
        我: 裁的都是边缘实验组，我们稳得很
        # slot: s5-miss-end2-2b
        我: 辅酶周末买好就寄，您少跟我爸置气
        # delay_ms: 1000
        # slot: s5-miss-end2-3a
        老妈: 好嘞，听你这么说妈就踏实了！
        # delay_ms: 950
        # slot: s5-miss-end2-3b
        老妈: 休息站少买冰镇水喝，注意胃。
        # delay_ms: 950
        # effect: ego=1,parentsKnowLayoff=false
        # slot: s5-miss-end2-3c
        老妈: 握稳方向盘慢点开，到地方报个信🍎
        # slot: s5-miss-end2-4
        我: 嗯 # tapback_last: 👍
        -> DONE

* [按下方向盘免提键接吧，省得老妈隔着十几个小时时差瞎惦记]
    # channel: call
    # delay_ms: 950
    # slot: s5-mom-call-1
    老妈: 喂，小廷？妈看表你那边刚过中午，怎么音响里呼呼刮风似的？
    # slot: s5-mom-call-2
    我: 没开会妈，连着车载免提在高速办事呢
    # delay_ms: 1050
    # slot: s5-mom-call-3a
    老妈: 刚过完正月，我让张阿姨把衣帽间开春换季穿的风衣挂出来通通风。
    # delay_ms: 1000
    # slot: s5-mom-call-3b
    老妈: 顺便叮嘱你，周末去好市多给外公带那两瓶辅酶软胶囊千万别忘了啊。

    * * [记备忘录了，外公这阵子身体硬朗吧]
        # slot: s5-call-r2a-1
        我: 早记备忘录第一条了，外公腿脚还利索吧
        # delay_ms: 1000
        # slot: s5-call-r2a-2
        老妈: 硬朗着呢，昨天还非要自己下楼买糖炒栗子！

    * * [北京还冷着呢，这么早挂风衣干嘛]
        # slot: s5-call-r2b-1a
        我: 辅酶周末买完就寄
        # slot: s5-call-r2b-1b
        我: 北京二月还冷，这么早挂风衣干嘛
        # delay_ms: 1000
        # slot: s5-call-r2b-2
        老妈: 先挂室内阳台散散味儿，开春刮春风就能穿了嘛！

    - -
    # delay_ms: 1100
    # slot: s5-mom-call-6a
    老妈: 唉，说起家里我就来气——开了八年车的老刘上个月硬被你爸辞了，非说坐后排腰僵想自己开车锻炼！
    # delay_ms: 1100
    # slot: s5-mom-call-6b
    老妈: 这半个月还老嫌主卧空调吵，天天半夜两三点抱枕头去书房睡，早起眼底全是青的……
    # delay_ms: 1050
    # slot: s5-mom-call-6c
    老妈: 不提他了！对了儿子，这两天新闻总说硅谷裁人，你们组稳当吧？

    * * [妈，总部昨天缩编，我也赶上了]
        ~ parents_know_layoff = true
        # slot: s5-mom-truth-1a
        我: 妈，总部昨天按比例缩编，我也赶上了
        # slot: s5-mom-truth-1ba
        我: 南湾房子已经退了
        # slot: s5-mom-truth-1bb
        我: 正开五号去Danny那住阵子
        # delay_ms: 1200
        # slot: s5-mom-truth-2
        老妈: ……昨天的事昨晚怎么半个字不吭？卡里美金够不够，妈下午去银行给你电汇两万私房钱垫着？
        # slot: s5-mom-truth-3a
        我: 千万别汇，工资积蓄加遣散包够花
        # slot: s5-mom-truth-3b
        我: 先别跟我爸提，省得他又催我回厂里坐班
        # delay_ms: 1100
        # effect: family=1,parentsKnowLayoff=true
        # slot: s5-mom-truth-4
        老妈: 行，妈替你瞒着他！高速上专心看路，到了Danny家给妈报平安啊。
        # slot: s5-mom-truth-5
        我: 好，进山口大车多，到了发您信
        -> DONE

    * * [稳着呢妈，裁的都是边缘业务]
        ~ parents_know_layoff = false
        # slot: s5-mom-hide-1a
        我: 稳着呢妈，裁的都是不赚钱的边缘业务
        # slot: s5-mom-hide-1ba
        我: 去年攒了几天年假快过期了
        # slot: s5-mom-hide-1bb
        我: 下LA找Danny待几天晒晒太阳
        # delay_ms: 1100
        # slot: s5-mom-hide-2a
        老妈: 那就好！进休息站买热咖啡别喝冰水啊。
        # delay_ms: 950
        # effect: ego=2,parentsKnowLayoff=false
        # slot: s5-mom-hide-2b
        老妈: 到了替妈问Danny好！
        # slot: s5-mom-hide-3
        我: 知道了妈，前面进葡萄藤下坡先挂了啊
        -> DONE

// ============================================================================
// S7 · 宽限期第 31 天中午：+1 (415) 890-4412 套壳厂骗免费白干（2 轮交互 · 18~20 气泡）
// ============================================================================
=== s7_wrapper_startup ===
# contact: +1 (415) 890-4412
# channel: sms
# stamp: [ANCHOR: S7_WRAPPER_NOON]
# speaker: +1 (415) 890-4412
# delay_ms: 850
# slot: s7-415-open-1a
阿凯: 我们刚拿完一线基金口头TS
# speaker: +1 (415) 890-4412
# delay_ms: 820
# slot: s7-415-open-1ba
阿凯: 做多模型AI流量路由网关
# speaker: +1 (415) 890-4412
# delay_ms: 850
# slot: s7-415-open-1bb
阿凯: 周一要给VC现场demo，不搞八股了
# speaker: +1 (415) 890-4412
# delay_ms: 880
# slot: s7-415-open-2a
阿凯: 今晚拉你进生产repo实战磨合两天
# speaker: +1 (415) 890-4412
# delay_ms: 880
# slot: s7-415-open-2ba
阿凯: 周末把分布式滑动窗口限流写完
# speaker: +1 (415) 890-4412
# delay_ms: 850
# slot: s7-415-open-2bb
阿凯: 再把Stripe计费钩子跑通上线
# speaker: +1 (415) 890-4412
# delay_ms: 820
# slot: s7-415-open-2c
阿凯: 周日半夜十二点前提PR就行

* [拿核心生产模块当免费测试题白嫖？]
    # slot: s7-415-c1a-1a
    我: 限流加计费直接上生产库
    # slot: s7-415-c1a-1b
    我: 这是招人还是找周末免费外包？
    # slot: s7-415-c1a-2
    我: 而且工签入职当天能递交吗
    # speaker: +1 (415) 890-4412
    # delay_ms: 900
    # slot: s7-415-r1a-1a
    阿凯: 话别说那么难听嘛兄弟
    # speaker: +1 (415) 890-4412
    # delay_ms: 850
    # slot: s7-415-r1a-1b
    阿凯: 双向考察创业诚意而已

* [工签入职当天能立刻递交吗？]
    # slot: s7-415-c1b-1
    我: 先把正式JD和签证流程讲明白
    # slot: s7-415-c1b-2
    我: H-1B下周入职能立刻找律所递件吗
    # slot: s7-415-c1b-3
    我: 公司税表和账户流水齐不齐
    # speaker: +1 (415) 890-4412
    # delay_ms: 900
    # slot: s7-415-r1b-1a
    阿凯: 还在60天宽限期里别太焦虑
    # speaker: +1 (415) 890-4412
    # delay_ms: 850
    # slot: s7-415-r1b-1b
    阿凯: 别一上来就把签证卡那么死嘛

-
# speaker: +1 (415) 890-4412
# delay_ms: 880
# slot: s7-415-mid-1
阿凯: 过完demo先按实习标准发点补贴
# speaker: +1 (415) 890-4412
# delay_ms: 880
# slot: s7-415-mid-2
阿凯: 干满90天看产出再找律所评估工签
# speaker: +1 (415) 890-4412
# delay_ms: 850
# slot: s7-415-mid-3a
阿凯: 今年被裁的大厂码农满街跑
# speaker: +1 (415) 890-4412
# delay_ms: 820
# slot: s7-415-mid-3b
阿凯: 名额有限，抓紧发你github号？

* [真想把身份只剩29天甩他脸上……算了，多回这种人半个字都嫌脏手]
    # draft_erase: 我身份只剩29天了等不了三个月
    # hesitate_ms: 1700
    # speaker: +1 (415) 890-4412
    # delay_ms: 1150
    # slot: s7-415-end1-1a
    阿凯: ？怎么不吭声了
    # speaker: +1 (415) 890-4412
    # delay_ms: 850
    # slot: s7-415-end1-1b
    阿凯: 两点前不发号就算你自动放弃了啊
    # tell: 逐字删空输入框，直接点下「阻挡此来电号码并报告垃圾信息」
    # effect: ego=1
    -> DONE

* [不考虑，留着找免费义工吧]
    # draft_erase: 拿生产模块当免费测试骗傻子呢
    # hesitate_ms: 1050
    # slot: s7-415-end2-1
    我: 口头TS加实习补贴空手套整套计费网关
    # slot: s7-415-end2-2
    我: 不考虑，留着找免费义工吧
    # speaker: +1 (415) 890-4412
    # delay_ms: 900
    # slot: s7-415-end2-3a
    阿凯: 大厂出来的少爷脾气还不小
    # speaker: +1 (415) 890-4412
    # delay_ms: 850
    # slot: s7-415-end2-3b
    阿凯: 祝你耗完倒计时买机票好运
    # tell: 直接点下「阻挡此来电号码并报告垃圾信息」
    # effect: ego=2,rep=1
    -> DONE

* [没限流就敢上路演，祝你下周一好运]
    # slot: s7-415-end3-1a
    我: 限流都没写就敢周一拉去路演
    # slot: s7-415-end3-1b
    我: 小心演示当场把信用卡刷爆
    # slot: s7-415-end3-2
    我: 不奉陪了，慢走不送
    # speaker: +1 (415) 890-4412
    # delay_ms: 900
    # slot: s7-415-end3-3
    阿凯: 吃不到葡萄说葡萄酸，拉倒！
    # tell: 直接点下「阻挡此来电号码并报告垃圾信息」
    # effect: ego=2,rep=1
    -> DONE

// ============================================================================
// S8 · 圣盖博紫红晚霞阳台：十号堵车、绝不回厂与盘出周叔一楼车库（3 轮 · 31~37 气泡）
// ============================================================================
=== s8_danny_sunset ===
# contact: Danny
# channel: imessage
# stamp: [ANCHOR: S8_SUNSET_BALCONY]
# delay_ms: 800
# slot: s8-open-1
Danny: 10号往东四车追尾，堵成狗了💀
# slot: s8-open-2
我: 在阳台吹风呢，周五傍晚10号哪回不堵
# delay_ms: 850
# slot: s8-open-3a
Danny: 下高速去北方酒楼捎两份牛肉卷饼
# delay_ms: 800
# slot: s8-open-3b
Danny: 再配碗酸菜汤咋样
# delay_ms: 650
# slot: s8-open-3c
Danny: *酸辣汤，破输入法服了
# slot: s8-open-4
我: 行，卷饼省得洗碗 # tapback_last: 👍
# delay_ms: 850
# slot: s8-open-5
Danny: 前天面那家小厂有信没，约下一轮了？

* [早凉了，14分钟被个吹吊扇的挂了]
    # time: +3m
    # slot: s8-a1-1a
    我: 早凉了，十分钟跑绿14个单测
    # slot: s8-a1-1b
    我: 头顶转吊扇那哥们看我瞟了眼阳台窗户
    # slot: s8-a1-1c
    我: 非怀疑我开副屏作弊，14分钟挂了
    # delay_ms: 900
    # slot: s8-a1-2
    Danny: ？？自己菜还乱扣帽子，傻逼草台班子🤡
    # slot: s8-a1-3
    我: 中午还有个415老板骗我周末白写限流
    # delay_ms: 880
    # card: sticker_clown_nose
    # slot: s8-a1-4
    Danny: [贴纸：小丑对着镜子戴上红鼻头]

* [挂了，中午还有个415号骗我白干]
    # time: +3m
    # slot: s8-a2-1a
    我: 14分钟挂了，瞄阳台被吹吊扇的疑作弊
    # slot: s8-a2-1ba
    我: 中午还有个415套壳厂老板
    # slot: s8-a2-1bb
    我: 想骗我周末免费白干两天
    # delay_ms: 880
    # card: sticker_clown_nose
    # slot: s8-a2-2
    Danny: [贴纸：小丑对着镜子戴上红鼻头]
    # delay_ms: 850
    # slot: s8-a2-3
    Danny: 卧槽拿线上活当测试白嫖，黑作坊真狗💀
    # slot: s8-a2-4
    我: 打了半行字删了，直接拉黑了

-
# time: +8m
# slot: s8-carmax-1
我: 刚查CarMax，旧雅阁给估了1w1
# delay_ms: 850
# slot: s8-carmax-2a
Danny: ？？好端端卖车干嘛
# delay_ms: 820
# slot: s8-carmax-2b
Danny: 买机票回你爸建材厂当少东家去？
# slot: s8-carmax-3a
我: 回个屁，海投94家勾完工签全没信
# slot: s8-carmax-3ba
我: 真留不下随便去哪打工
# slot: s8-carmax-3bb
我: 绝不回老头子厂里看脸色
# delay_ms: 880
# slot: s8-carmax-4aa
Danny: 我就知道你这头死倔驴！
# delay_ms: 820
# slot: s8-carmax-4ab
Danny: 来不及就交I-539转旅游签留半年
# delay_ms: 880
# slot: s8-carmax-4b
Danny: 周三路过学校北门咖啡亭全拆平了
# delay_ms: 850
# slot: s8-carmax-4ca
Danny: 前两天刷ins还看见Zoey了
# delay_ms: 820
# slot: s8-carmax-4cb
Danny: 站纽约法院门口拍照呢，当我嘴贱没说🤐
# slot: s8-carmax-5a
我: 去你妈的😂
# slot: s8-carmax-5b
我: 堵车都堵不住你这张破嘴
# delay_ms: 820
# card: sticker_smirk_doge
# slot: s8-carmax-5c
Danny: [贴纸：柴犬贱兮兮斜眼坏笑]
# delay_ms: 700
# slot: s8-carmax-5d
Danny: 急了急了🌚

* [八点一楼洗牌，你揣现钞干嘛去了]
    ~ know_downstairs_garage = true
    # time: +15m
    # slot: s8-garage-1a
    我: 少管我车了，每晚八点一楼哗啦洗牌
    # slot: s8-garage-1b
    我: 你揣现钞下楼一身烧鸭味回来干嘛去了
    # delay_ms: 920
    # card: sticker_cat_sweat
    # slot: s8-garage-2
    Danny: [贴纸：橘猫满头大汗眼神往左瞟]
    # delay_ms: 850
    # slot: s8-garage-3a
    Danny: 卧槽这都听见了💀一楼广东房东周叔车库
    # delay_ms: 850
    # slot: s8-garage-3ba
    Danny: 街坊打1/2小德州完全不抽水
    # delay_ms: 820
    # slot: s8-garage-3bb
    Danny: 进门丢五块红豆沙糖水钱就行
    # effect: knowDownstairsGarage=true

    * * [连着跑半个月，没少赢大叔买菜钱吧]
        ~ know_danny_downstairs_loss = true
        # slot: s8-loss-1
        我: 连跑半个月，没少赢大叔买菜钱吧
        # delay_ms: 920
        # slot: s8-loss-2aa
        Danny: ……赢个屁，别提了😭😭
        # delay_ms: 850
        # slot: s8-loss-2ab
        Danny: 688号烧鸭陈叔沾6或8底对都跟到底
        # delay_ms: 880
        # slot: s8-loss-2b
        Danny: 我拿空气偷鸡全撞枪口，偷输一千四了🫠
        # slot: s8-loss-3
        我: 人家不弃对子你还硬诈唬，活该
        # delay_ms: 850
        # slot: s8-loss-4
        Danny: 明晚带你下去！到北方酒楼了十分钟上楼
        # slot: s8-loss-5
        我: 快点，饿了
        # effect: danny=1,dannyBond=1,knowDannyDownstairsLoss=true
        -> DONE

    * * [小日子挺滋润，先去买你的卷饼吧]
        # slot: s8-noloss-1
        我: 糖水配小牌挺滋润啊，快买卷饼去吧
        # delay_ms: 880
        # slot: s8-noloss-2a
        Danny: 滋润个屁，明晚带你下去见识那帮活宝！
        # delay_ms: 820
        # slot: s8-noloss-2b
        Danny: 进北方酒楼点单了，十分钟上楼🫡
        # slot: s8-noloss-3
        我: 好，多拿两包辣油
        -> DONE

* [行了，下高速没，饿得前胸贴后背了]
    ~ know_downstairs_garage = false
    # time: +15m
    # slot: s8-skipgarage-1
    我: 行了，挪下高速没，饿得前胸贴后背了
    # delay_ms: 880
    # slot: s8-skipgarage-2a
    Danny: 刚下嘉伟大道匝道！北方酒楼排了一串人
    # delay_ms: 850
    # slot: s8-skipgarage-2b
    Danny: 要不要再加盒卤牛肚下酒？
    # effect: knowDownstairsGarage=false

    * * [两份牛肉卷饼够了，买完快上来]
        # draft_erase: 一楼天天晚上哗啦哗啦到底在搞啥动静
        # hesitate_ms: 820
        # slot: s8-skip-end1-1
        我: 不用加了，卷饼配酸辣汤够吃了
        # delay_ms: 850
        # slot: s8-skip-end1-2
        Danny: 妥，老板刚装袋，五分钟上铁梯🫡
        # slot: s8-skip-end1-3
        我: 嗯 # tapback_last: 👍
        -> DONE

    * * [切半斤酱牛腱吧，冰箱还有冰啤]
        # slot: s8-skip-end2-1
        我: 牛肚算了，切半斤酱牛腱配剩下两罐冰啤
        # delay_ms: 850
        # slot: s8-skip-end2-2
        Danny: 懂行！老板刚切好装盒，五分钟上楼🫡
        # slot: s8-skip-end2-3
        我: 快点 # tapback_last: 👍
        -> DONE

// ============================================================================
// S9 · 凌晨一点半：隔墙吐槽 Kevin 晒工牌 → 潜入 @zoey.w 主页与私信框（3 轮 · 18~20 气泡）
// ============================================================================
=== s9_zoey_ig_dm ===
# contact: Danny
# channel: imessage
# stamp: [ANCHOR: S9_INSOMNIA_LATE]
# delay_ms: 800
# slot: s9-danny-1a
Danny: 一点半还没睡？起夜刷ins差点吐了💀
# delay_ms: 820
# slot: s9-danny-1ba
Danny: 抢功精Kevin在晒SF新厂胸牌
# delay_ms: 800
# slot: s9-danny-1bb
Danny: 定位旧金山和牛店开香槟庆功呢🤡
# delay_ms: 820
# slot: s9-danny-1ca
Danny: 往下滑还刷着Zoey六小时前动态了
# delay_ms: 800
# slot: s9-danny-1cb
Danny: 穿风衣站曼哈顿法院台阶端着冰美式

* [刚刷到了，直接划走了，懒得脏眼]
    # slot: s9-c1a-1a
    我: Kevin那张自拍直接划走了
    # slot: s9-c1a-1b
    我: 偷架构的水货早晚露馅
    # delay_ms: 820
    # slot: s9-r1a-1a
    Danny: 少装，眼睛早瞟下头那条了吧😏

* [起个夜还兼职当狗仔队是吧]
    # slot: s9-c1b-1a
    我: 起个夜还兼职当狗仔队是吧
    # slot: s9-c1b-1b
    我: 尿完赶紧回屋躺着去
    # delay_ms: 800
    # slot: s9-r1b-1a
    Danny: 🌚待会儿别手滑给人点赞啊

-
# slot: s9-mid1-1a
我: 滚去睡你的吧
# delay_ms: 780
# slot: s9-mid1-1b
Danny: 戴耳塞关灯了🫡

// 切入 @zoey.w Instagram 主页与 2023 毕业前私信存档
# contact: @zoey.w
# channel: ig_dm
# time: +9m
# slot: s9-archive-1
Zoey: [2023年4月] 考完final去吃六街芝士排骨
# slot: s9-archive-2
我: [2023年4月] 好，周四考完350带你去
# slot: s9-archive-3
Zoey: [2023年5月] 毕业袍领到了，北门咖啡亭见☕️
# slot: s9-archive-4
我: [2023年5月] 在路上，给你带了冰美式
# slot: s9-archive-5
Zoey: [2023年5月] 信箱副匙放玄关鞋柜最上层了
# slot: s9-archive-6
我: [2023年5月] 看到了，去机场一路顺风
# tell: 刚滑过她6小时前曼哈顿法院台阶的近照，指尖停在底部最后一张——2023年5月南加大图书馆橡木长桌与红色马克杯

* [三年没联系了……看一眼就静静退回动态流吧]
    ~ zoey_ins_like = "none"
    # tell: 拇指悬停两秒未点红心，切进了右上角私信框
    # effect: zoeyInsNone=true

* [给她六小时前发的那条曼哈顿法院近照点个赞吧]
    ~ zoey_ins_like = "recent"
    # tell: 返回顶部轻点曼哈顿法院近照下的空心桃心，随后点进私信框
    # effect: zoey=2,zoeyLikeRecent=true

* [停在2023年南加大图书馆那张红马克杯旧照上……放大看一眼吧]
    ~ zoey_ins_like = "accidental_2023"
    # tell: 放大2023年旧照时误触双击跳出大红心，半秒内慌忙取消——但美东那头的锁屏推送已经发出了
    # effect: zoey=3,zoeyInsState=accidental_2023

-
# time: +12m
# tell: 顶部状态栏 01:47（纽约时间凌晨 04:47）· 输入框光标一明一灭

* [纽约这会儿凌晨四点多……还是别发出去吵醒她了]
    ~ zoey_ig_dm = "dm_erase"
    # draft_erase: 还没睡？
    # hesitate_ms: 1450
    # slot: s9-zoey-dm-erase-note
    # banner: linkedin :: LinkedIn :: 过去一周有 4 位招聘负责人查看了你的主页（升级高级会员 $39.99/月 解锁）
    # tell: 逐字删空草稿，弹出领英 $39.99/月 烫金付费墙后啪地按灭手机锁屏
    # effect: zoey=1,zoeyIgDm=dm_erase
    -> DONE

* [三年了还揣冰美式，纽约快五点了吧]
    ~ zoey_ig_dm = "dm_sent_coffee"
    # slot: s9-zoey-dm-coffee-1
    我: 三年了还往风衣兜里揣冰美式呢
    # slot: s9-zoey-dm-coffee-2
    我: 纽约这会儿快五点了吧
    # effect: zoey=4,zoeyIgDm=dm_sent_coffee,zoeyDmCoffee=true
    -> linkedin_wall

* [刚搬来LA，听说北门咖啡亭全拆了]
    ~ zoey_ig_dm = "dm_sent_usc"
    # slot: s9-zoey-dm-usc-1
    我: 刚从湾里搬来LA
    # slot: s9-zoey-dm-usc-2
    我: 听说学校北门买咖啡那排平房全拆了
    # effect: zoey=4,zoeyIgDm=dm_sent_usc,zoeyDmUsc=true
    -> linkedin_wall

= linkedin_wall
# banner: linkedin :: LinkedIn :: 过去一周有 4 位招聘负责人查看了你的主页（升级高级会员 $39.99/月 解锁）
# tell: 消息状态定格在「已发送」；扫过弹出的领英 $39.99 付费墙通知，按灭屏幕把手机扣在沙发扶手上
-> DONE

// ============================================================================
// S10 · 一楼车库首战第 6~8 手间隙：阿杰雨夜山景城大华停车场来信（2 轮 · 21~22 气泡）
// ============================================================================
=== s10_ajie_wave2 ===
# contact: 阿杰
# channel: imessage
# stamp: [ANCHOR: S10_GARAGE_NIGHT]
# time: +45m

* [卧槽，连林哥都裁了？赔偿怎么给]
    # slot: s10-ajie-a-1
    我: 卧槽，连林哥都裁了？赔偿怎么给
    # delay_ms: 880
    # slot: s10-ajie-a-2a
    阿杰: 给10周，一样压在法务后头慢慢发
    # delay_ms: 880
    # slot: s10-ajie-a-2b
    阿杰: 林哥干满八年，开会一半被踢出去了
    # delay_ms: 850
    # slot: s10-ajie-a-2c
    阿杰: 在大堂握手道别，眼圈都是红的

* [大华车场我熟，那天我也傻坐一下午]
    # slot: s10-ajie-b-1a
    我: 山景城大华那破停车场我熟
    # slot: s10-ajie-b-1b
    我: 被踢那天我也搁车里傻坐了一下午
    # delay_ms: 880
    # slot: s10-ajie-b-2a
    阿杰: 里头全是厂里熟人，怕撞见没敢进🫠
    # delay_ms: 850
    # slot: s10-ajie-b-2b
    阿杰: 连林哥干满八年都被端了，眼圈通红

-
# delay_ms: 880
# slot: s10-mid-1a
阿杰: 刚我妈还问明天去不去旧金山看樱花
# delay_ms: 850
# slot: s10-mid-1b
阿杰: 硬着头皮回周末值班，半个字没敢露😭😭
# delay_ms: 880
# slot: s10-mid-1ca
阿杰: Kevin还偷你架构跳去SF了
# delay_ms: 850
# slot: s10-mid-1cb
阿杰: 留下一堆线上故障把我们全坑惨了😮‍💨
# slot: s10-mid-2a
我: 周一先找房东谈退租，别搁南湾干烧本金
# slot: s10-mid-2b
我: 下来LA穿拖鞋买烧鸭饭谁管你在哪上班
# delay_ms: 880
# slot: s10-mid-3
阿杰: 听你口气松快多了，周六晚干嘛呢？
# slot: s10-mid-4a
我: 在一楼车库跟烧鸭大叔打1/2小德州
# slot: s10-mid-4b
我: 两百块塑料片当破瓦片玩呗
# slot: s10-mid-4c
我: 谁平跟凑热闹、谁抓对子全写在脸上
# delay_ms: 880
# slot: s10-mid-5
阿杰: 下车库摸牌，比在硅谷刷绿圈痛快😂

* [周叔端着砂锅过来催发牌了……叫他下来挤沙发的话到嘴边还是先咽回去吧]
    # draft_erase: 南湾待不下去就开车下来挤沙发，多双筷子的事
    # hesitate_ms: 900
    # slot: s10-end1-1
    我: 房东大叔敲桌子催摸牌了
    # slot: s10-end1-2a
    我: 别在车里干耗电瓶了
    # slot: s10-end1-2b
    我: 进去拎袋速冻水饺回屋吧
    # delay_ms: 880
    # effect: ego=-1,rep=1
    # slot: s10-end1-3
    阿杰: 好嘞，我去买袋水饺回屋了🙏
    # slot: s10-end1-4
    我: 去吧，改简历随时发我 # tapback_last: 🫡
    -> DONE

* [大叔催发牌了，明儿改好简历发我]
    # slot: s10-end2-1
    我: 烧鸭大叔敲绿绒布催发牌了
    # slot: s10-end2-2
    我: 明儿改完简历发我参谋下，先摸牌了
    # delay_ms: 880
    # effect: rep=1
    # slot: s10-end2-3
    阿杰: 好嘞，拎两盒烤鸡翅回屋了，祝哥赢钱🙏
    # slot: s10-end2-4
    我: 行，有事发消息 # tapback_last: 👍
    -> DONE
