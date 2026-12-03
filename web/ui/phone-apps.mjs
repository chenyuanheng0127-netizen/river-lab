import { CITIES, STAGES, applyChoiceEffects, buildFriendHandExchange, payCareerBill } from '../core/career.mjs';
import * as story from '../core/story/index.mjs';
import { isContactReachable } from '../core/story/index.mjs';
import { getScenePainter } from './art/scene-painters.mjs';
import { contactAvatar, ensureContactAvatarStyles, hasPortrait, appIcon, uiIcon } from './screenlife-icons.mjs';
import { esc as escapeHTML, money } from './format.mjs';

import { createPhoneSocialApps, phoneText, bindPhonePhotoFallbacks, soraAccountGone } from './phone-social-apps.mjs';
export { phoneText, bindPhonePhotoFallbacks, soraAccountGone };
const esc = v => escapeHTML(phoneText(v));

export function isPhoneContactReachable(contact,c) {
  if (phoneText(contact).toLowerCase() !== 'sora') return isContactReachable(contact,c);
  const order = STAGES.find(s=>s.id===c?.currentStageId)?.order || 1;
  return order >= 11 || (order >= 5 && !soraAccountGone(c));
}

export function ensurePhoneAppStyles() {
  if (typeof document === 'undefined') return;
  ensureContactAvatarStyles();
  if (!document.getElementById('iosSocialAppStyles')) {
    const social = document.createElement('link');
    social.id = 'iosSocialAppStyles';
    social.rel = 'stylesheet';
    social.href = new URL('../css/phone-social-apps.css', import.meta.url).href;
    document.head?.appendChild(social);
  }
  if (!document.getElementById('m3SocialOverflowFix')) {
    const fix = document.createElement('style');
    fix.id = 'm3SocialOverflowFix';
    fix.textContent = '#iosViewport .ps-profile,#iosViewport .ps-card{box-sizing:border-box;max-width:100%;overflow-x:hidden;}#iosViewport .ps-profile .ps-grid{margin:0;max-width:100%;}';
    document.head?.appendChild(fix);
  }
  if (!document.getElementById('iosAppStyles')) {
    const link = document.createElement('link');
    link.id = 'iosAppStyles';
    link.rel = 'stylesheet';
    link.href = new URL('../css/phone-apps.css', import.meta.url).href;
    document.head?.appendChild(link);
  }
  if (!document.getElementById('iosDesignMdStyles')) {
    const dmd = document.createElement('link');
    dmd.id = 'iosDesignMdStyles';
    dmd.rel = 'stylesheet';
    dmd.href = new URL('../css/phone-design-md.css', import.meta.url).href;
    document.head?.appendChild(dmd);
  }
}

const photo = name => `assets/photos/${name}.jpg`;
const CITY_PHOTOS = {
  la: 'danny_taco_truck', online: 'online_4table_hud', vegas: 'cajon_pass_sunrise',
  beverly: 'beverly_champagne_chips', motel: 'el_monte_laundromat', taipei: 'taipei_raohe_lanterns',
  europe: 'barcelona_cafe_croissant', macau: 'macau_ferry_ticket', jeju: 'jeju_tangerine_tea',
};
const location = (c, stage) => stage.city;

const ROLL = [
  [2,'layoff_box_badge','副驾上的工牌与纸箱'], [2,'sgv_folding_chair_chips','一楼车库折叠椅旁的筹码'],
  [2,'danny_taco_truck','山谷大道夜宵餐车'], [2,'la_rent_money_order','阿罕布拉房租转账回执'],
  [3,'online_4table_hud','深夜的四桌终端'], [4,'cajon_pass_sunrise','Cajon Pass 晨光'],
  [6,'wspt_feature_lights','直播桌开播前'], [7,'beverly_champagne_chips','半山露台的气泡水'],
  [8,'beverly_arm_patent','机械发牌臂铭牌'], [9,'el_monte_laundromat','旅馆旁的投币洗衣房'],
  [10,'taipei_raohe_lanterns','饶河夜市灯笼'], [11,'barcelona_cafe_croissant','巴塞罗那的早饭'],
  [12,'macau_ferry_ticket','澳门渡轮船票'], [13,'jeju_tangerine_tea','济州岛橘子茶'],
  [2,'accord_odometer_160k','旧雅阁的十六万英里'], [2,'alhambra_balcony_dawn_beers','阳台天亮时的两罐啤酒'],
  [2,'str_wu_stove_macro','吴太发来的炉头旧油渍'],[1,'zoey_usc_mug_2023','USC 图书馆的红色马克杯'],
  [1,'mom_sausage_balcony','北京阳台晾起的香肠'],[2,'mom_braised_ribs','老妈的排骨汤'],
  [2,'sgv_99ranch_rain','大华超市外的雨'],[2,'danny_chip_rack','Danny 的筹码架'],[2,'commerce_ante_structure_sheet','Commerce 的盲注结构表'],
  [2,'zoey_courthouse_coffee','法院台阶上的外带咖啡'],[2,'dad_nvidia_loss_crop','老陈头裁过的持仓截图'],
  [9,'twoplustwo_redline_graph','存档里的红线图'],[3,'equinox_joshua_tree_mile114','Evelyn 在约书亚树下留下的铝杯'],
  [4,'vegas_i15_dawn','I-15 尽头的晨光'],[4,'vegas_convention_corridor','赛场外的连廊'],[4,'motel_204_neon','204 房窗外的霓虹'],
  [4,'mom_winter_balcony','老妈存下的冬日阳台'],[5,'vegas_19f_ice_machine_35mm','十九楼制冰机'],[5,'zoey_wynn_bentley_200mm','永利北门的长焦底片'],
  [6,'wsop_seat_card_table42','WSOP 第 42 桌座位卡'],[6,'danny_stream_tv','客厅电视上的切片'],[7,'danny_fake_blowout_tire','Danny 发来的爆胎照'],
  [7,'beverly_dark_ridge_gate','半山暗处的铁门'],[8,'beverly_gate_rain','雨夜铁门'],[8,'mom_dad_parcel','家里寄来的包裹'],
  [9,'justinian_escrow_receipt','百万单挑托管凭单'],[9,'pacific_wing_dawn','越过太平洋的机翼'],
  [10,'taipei_beef_noodle','台北街头的牛肉面'],[10,'taipei_trophy_case','台北奖杯'],[11,'sora_barcelona_wind','巴塞罗那海边的风'],
  [11,'barcelona_port_dusk','日落前的港口'],[11,'ept_golden_envelopes','金色信封'],[12,'macau_cotai_storm','路氹八号风球'],
  [12,'macau_main_bracelet','澳门手链'],[12,'mom_typhoon_tv','爸妈家电视上的风球预报'],[14,'jeju_basalt_fog','西归浦玄武岩海岸'],
  [15,'dad_1985_dict_checkraise','老陈头手电下的 1985 年词典'],[15,'dad_oxford_notes','牛津词典的边注'],
  [16,'jeju_squid_plaque','KPC LIVE 鱿鱼铭牌'],[17,'wsop_bracelet_dawn','破晓时的金手链'],
];

function mergePhoneRecords(authored, saved) {
  const records = Object.values(saved || {}).reverse();
  const ids = new Set(records.map(item => item.id));
  return [...records, ...(authored || []).filter(item => !ids.has(item.id))];
}

export function authoredPhoneState(stageId, c = null) {
  if (stageId === '1-1') {
    if (c && !c.seenActCg?.cg_1_1_s6_sofa_arrive && !c.seenScreenlife?.sl_1_1_s6_s9_alhambra && !c.seenActCg?.prologue_1_1 && story.OS_LIFE_STATE.la_1_1_sunnyvale) {
      return story.OS_LIFE_STATE.la_1_1_sunnyvale;
    }
    const base11 = story.OS_LIFE_STATE.la_1_1 || story.OS_LIFE_STATE.la;
    if (c && !c.seenActCg?.cg_1_1_s10_downstairs && !c.seenActCg?.prologue_1_1) {
      return {
        ...base11,
        notes: (base11.notes || []).filter(n => n.id !== 'note-la-2'),
        safari: {
          autofill: (base11.safari?.autofill || []).filter(q => !/扑克|同花/.test(q)),
          tabs: (base11.safari?.tabs || []).filter(t => !/Holdem|upswingpoker/i.test(`${t.title} ${t.url}`)),
        },
      };
    }
    return base11;
  }
  if (stageId === '1-2' && c && !c.axes?.uncleChenCleared && story.OS_LIFE_STATE.la_1_2_pre) {
    const pre12 = story.OS_LIFE_STATE.la_1_2_pre;
    if (c.axes?.ch12BustoutDone) {
      return {
        ...pre12,
        topNoteTitle: '黑色硬壳方格本 · 第 1 页（3号位陈叔）',
        topNoteSnippet: '688号门牌6/8死跟 · 砍光空气诈唬，顶对以上连打三条街重价值',
        notes: [
          {
            id: 'note-la12-notebook-p1',
            title: '黑色硬壳方格本 · 第 1 页（烧腊陈叔）',
            updated: '今天 19:20',
            lines: [
              { text: '3号位烧腊陈叔：铺头门牌688，见6/8或买花死不弃牌', crossed: false },
              { text: '铁律一：对陈叔纯空气诈唬频率直接砍到 0%', crossed: false },
              { text: '铁律二：击中顶对强踢脚以上，翻牌/转牌/河牌打满重价值', crossed: false },
            ],
          },
          ...(pre12.notes || []),
        ],
      };
    }
    return pre12;
  }
  if (stageId === '2-1') {
    const vg = story.OS_LIFE_STATE.vegas;
    return {
      ...vg,
      topNoteTitle: 'WSOP #18 · $1,500 夏季深筹赛备忘',
      topNoteSnippet: 'Horseshoe 千人主厅 · 平衡价值与诈唬下注尺度，消除尺度马脚',
      alarms: (vg.alarms || []).filter(a => a.id !== 'al-strip'),
      notes: [{ id: 'note-vg-21', title: '维加斯首战备忘', updated: '6月4日 11:10', lines: [
        { text: '携 $32,000 实盘抵达 Horseshoe 会展厅', crossed: false },
        { text: '老 Ray 提点：价值与诈唬统一三分之二池尺寸', crossed: false },
      ] }],
      safari: { autofill: ['Horseshoe WSOP Event #18 structure'], tabs: (vg.safari?.tabs || []).slice(0, 1) },
      mail: [],
    };
  }
  if (stageId === '2-2') {
    const vg = story.OS_LIFE_STATE.vegas;
    return {
      ...vg,
      topNoteTitle: 'WSOP #41 · $3,000 六人桌备忘',
      topNoteSnippet: '6-Max 盲注攻防与阻断牌抓鸡 · 护栏外有人在举着胶片机看牌',
      alarms: (vg.alarms || []).filter(a => a.id !== 'al-strip'),
      notes: [{ id: 'note-vg-22', title: '6-Max 短桌笔记', updated: '6月16日 13:20', lines: [
        { text: '短桌少三个弃牌位，3-bet 频率全面放宽', crossed: false },
        { text: '河牌手握关键同花阻断牌时顶住极化超池', crossed: false },
      ] }],
      safari: { autofill: ['WSOP Event #41 $3,000 6-Max payouts'], tabs: (vg.safari?.tabs || []).slice(0, 1) },
      mail: [],
    };
  }
  if (stageId === '3-1') {
    const bev = story.OS_LIFE_STATE.beverly;
    return {
      ...bev,
      topNoteTitle: '穆赫兰道 · 半山玻璃客厅暖场局',
      topNoteSnippet: '黄铜机械发牌臂 · 留意 Marcus 平跟顿拍与 Victor 后位挤压',
      notes: [{ id: 'note-bev-31', title: '穆赫兰道暖场记录', updated: '7月18日 21:10', lines: [
        { text: '线上 RFID 曝光后被围猎，先来私宅暖场局摸清路数', crossed: false },
        { text: '注意前位平跟垫死钱与后位宽挤压节奏', crossed: false },
      ] }],
      safari: { autofill: ['Mulholland Drive Canyon security gate'], tabs: [] },
      mail: [],
    };
  }
  if (stageId === '5-1') {
    const jj = story.OS_LIFE_STATE.jeju;
    return {
      ...jj,
      topNoteTitle: '济州岛 $50,000 超高额揭幕战',
      topNoteSnippet: 'RFID 全球直播主桌 · 阳光下直面孤立无援的 Marcus 与 Victor',
      alarms: [{ id: 'al-jj-51', time: '14:00', label: '济州岛 $50,000 揭幕战检录', repeat: '单次', on: true }],
      notes: [{ id: 'note-jj-51', title: '济州岛揭幕战备忘', updated: '6月5日 13:30', lines: [
        { text: '公开 RFID 直播桌零暗箱：高频挤压怕丢脸的 Victor', crossed: false },
        { text: '抓死 Marcus 转牌过牌封顶的习惯', crossed: false },
      ] }],
      safari: { autofill: ['Triton Jeju $50K Opener seat draw'], tabs: [] },
      mail: [],
    };
  }
  if (stageId === '5-3' || stageId === '5-4') {
    return {
      wallpaper: 'assets/photos/vegas_i15_dawn.jpg',
      topNoteTitle: stageId === '5-4' ? '终章 · WSOP $10,000 主赛世界冠军决赛桌' : '重返维加斯 · WSOP 主赛 Day 7 泡沫战',
      topNoteSnippet: stageId === '5-4' ? '已集齐亚洲/欧洲/三叉戟三冠 · 决战 Phil Ivey 与丹牛冲击四大满贯' : '万人主赛剩最后两桌 18 进 9 · 顶住筹码王窒息 ICM 全下',
      alarms: [{ id: 'al-wsop-ft', time: stageId === '5-4' ? '20:00' : '12:00', label: stageId === '5-4' ? 'WSOP 主赛九人决赛桌开赛' : 'WSOP 主赛 Day 7 检录', repeat: '单次', on: true }],
      notes: [{ id: `note-wsop-${stageId}`, title: '四大满贯终极备忘', updated: stageId === '5-4' ? '7月16日 18:30' : '7月8日 11:20', lines: [
        { text: '第 1 冠：台北亚洲主赛 ✓ · 第 2 冠：EPT 巴塞罗那 ✓ · 第 3 冠：Triton 三叉戟 ✓', crossed: true },
        { text: stageId === '5-4' ? '终极战：WSOP 世界冠军金手链 · 保持本心，打好每一手牌' : 'Day 7 生死线：转牌控池诱敌偷鸡，拒绝沦为泡沫 Scared money', crossed: false },
      ] }],
      safari: { autofill: ['WSOP Main Event Final Table chip counts'], tabs: [{ title: 'PokerNews · Justinian Leads Quest for Modern Poker Grand Slam', url: 'pokernews.com', snippet: 'Three crowns down; only the WSOP Main Event bracelet remains...' }] },
      mail: [{ id: `m-wsop-${stageId}`, from: 'WSOP Tournament Desk', subject: stageId === '5-4' ? 'Main Event Final Table · Official Seat Card' : 'Main Event Day 7 · Table Redraw (18 Players Left)', time: '10:30', body: 'Player: JUSTIN ("Justinian") · Horseshoe Event Center Feature Stage.', unread: false }],
    };
  }
  return story.OS_LIFE_STATE[STAGES.find(s => s.id === stageId)?.city] || story.OS_LIFE_STATE.la;
}

function lifeFor(c, stage) {
  const city = location(c, stage);
  const authored = authoredPhoneState(stage.id, c);
  const current = v => stage.order > 3 || !/Hustler|\bHCL\b|Sora|Elena|比佛利|Beverly/i.test(JSON.stringify(v));
  const tabs = (authored.safari?.tabs || []).filter(current).map(p => [p.title, p.domain || p.url, p.snippet]);
  for (const post of Object.values(c.forumThreads || {})) {
    if (!current(post)) continue;
    tabs.unshift([post.threadTitle, post.forum, post.statsLine, post]);
  }
  const recent = (authored.safari?.autofill || tabs.map(t => t[0])).filter(current);
  const results = recent.map(q => tabs.find(t => t[0] === q) || [q, 'Safari · 最近搜索', '已保存搜索词。轻点标签页查看离线网页。']);
  const notes = mergePhoneRecords(authored.notes, c.phoneNotes).filter(current);
  return { act:stage.act, tabs, recent, results, notes, checks:[], pinnedTitle:authored.topNoteTitle,
    preview:authored.topNoteSnippet, wallpaper:authored.wallpaper || photo(CITY_PHOTOS[city]),
    mail:mergePhoneRecords((authored.mail || []).filter(m => isPhoneContactReachable(m.from, c)), c.phoneMail).filter(current),
    alarms:mergePhoneRecords(authored.alarms, c.phoneAlarms) };
}

const callChoice = (heroSay, remoteReply, flipCamera = false, heroVoEn = '', remoteVoEn = '', effects = null) => ({ heroSay, remoteReply, flipCamera, heroVoEn, remoteVoEn, effects });
export const CALLS = {
  zoey_ny_hotel: { contact: 'Zoey', opening: '刚从曼哈顿编辑部回来卸完妆，这会儿纽约十一点半还在飘冷雨……太阳打西边出来了陈廷，今晚西区没约局？', openingVoEn: "Just got back from the Manhattan newsroom and took my makeup off—eleven-thirty here and it's still drizzling... Rare honor, Justin. No Westside game tonight?", turns: [
    [
      callChoice(
        '推了两个局在家看模型。倒是你，这件红卫衣看着眼熟，不是大三我落你那儿那件？',
        '少臭美了，南加大书店三十五刀一件满大街都是。你每次一闲下来就爱翻旧账，这毛病真讨厌。',
        false,
        "Turned down two invites to stay in and tune a model. Wait—that red hoodie looks familiar. Isn't that the one I left at your place junior year?",
        "Don't flatter yourself, the USC bookstore sold ten thousand of these for thirty-five bucks. Every time you're bored you start digging up old history—still your most annoying habit.",
        { zoey: 4, zoeySpark: 1 },
      ),
      callChoice(
        '刚跟前同事吐槽完组里那摊烂账，顺手看看你今晚是不是又拿冷披萨糊弄晚饭。',
        '行行行，全天下就你最操心我吃什么。桌上是温的乌龙茶——看在你没半夜两点打扰我的份上，陪你聊五分钟。',
        false,
        "Just finished trading war stories with ex-coworkers, figured I'd check if you're eating cold pizza for dinner again.",
        "Yeah, yeah, suddenly you're my nutritionist. It's warm oolong tea on the desk—and since you actually called before midnight my time, you get five minutes.",
        { zoey: 3, ego: 1 },
      ),
    ],
    [
      callChoice(
        '给你看一眼我这儿窗外，南加州今晚连风都是热的。',
        '……故意的吧你。等我把手头这组并购调查收完尾，下回飞洛杉矶非宰你一顿狠的不可。早点睡，挂了。',
        true,
        'Take a look outside my window—even the night breeze in SoCal is warm tonight.',
        "...You're doing that on purpose. Once I wrap this M&A series, next flight to L.A. I'm bleeding your wallet dry. Get some rest, Justin—hanging up.",
        { zoey: 5, zoeySpark: 1 },
      ),
      callChoice(
        '不耽误你休息了，纽约降温记得把暖气开足。',
        '知道了，嘴上永远这么体面。你也少熬夜盯屏幕，晚安。',
        false,
        "Won't keep you up—crank the radiator up if Manhattan drops below forty tonight.",
        "Got it, Mr. Effortlessly Polite as always. Don't stare at screens all night either. Goodnight, Justin.",
        { zoey: 2 },
      ),
    ],
  ]},
  mom_kitchen: { contact: '老妈', opening: '听得见吗？汤刚烧开，我把火关小一点。', openingVoEn: 'Can you hear me, sweetheart? The soup just came to a boil, let me turn the heat down.', turns: [
    [
      callChoice('给我看看那锅排骨。', '这块骨头记得吧？小时候一过年你就抢这块。', false, 'Show me that pot of pork ribs, Mom.', 'Remember this rib bone? Every New Year when you were little, you fought for this exact piece.'),
      callChoice('听得见，你坐着说。', '好。你爸出去买葱了，厨房里就咱俩。', false, 'Loud and clear. Sit down while we talk.', 'Okay. Your dad stepped out for scallions—just the two of us in the kitchen.'),
    ],
    [
      callChoice('你看，我桌上也有碗。', '看见了。吃完放水里泡一泡，别留到明天。', true, 'Look, I have a bowl on my desk too.', 'I see it. Soak it in the sink when you finish—do not leave it overnight.'),
      callChoice('改天教我做吧。', '行，先把糖炒出颜色。下回你做，我在电话这头看。', false, 'Teach me how to make it sometime.', 'Deal—you caramelize the rock sugar first. Next time you cook, I will coach over FaceTime.'),
    ],
  ]},
  mom_balcony_day: { contact: '老妈', opening: '我在阳台晒被子。你那里怎么还黑着？', openingVoEn: 'I am airing out the quilt on the balcony. Why is your room still so dark?', turns: [
    [
      callChoice('刚躺下，没开灯。', '那我说小声点。你那边墙上怎么一闪一闪的？', false, 'Just lay down, turned the lights off.', 'Then I will keep my voice low. Why is there a red light blinking on your wall?'),
      callChoice('给你看窗外。', '看见了，有块红色的灯牌。晚上把窗帘拉好。', true, 'Let me show you outside the window.', 'I see a red neon sign out there. Pull the blackout curtains tight tonight.'),
    ],
    [
      callChoice('妈，我可能要在这儿多住几天。', '住几天都行。明早醒了告诉我，你早饭吃了什么。', false, 'Mom, I might stay out here a few extra days.', 'Stay as long as you need. Just text me what you had for breakfast when you wake up.'),
      callChoice('阳台那盆葱还活着啊。', '可不是。给你留着呢，回家下面条的时候剪。', false, 'Those scallions on the balcony are still alive?', 'You bet they are. Saving them to snip over your noodles when you come home.'),
    ],
    [
      callChoice('那你晒被子吧。', '嗯，我给你把被角夹紧。睡吧。', false, 'Go ahead and finish airing the quilt.', 'All right, clipping the corners tight now. Get some sleep.'),
      callChoice('先别告诉爸我没睡。', '好，咱俩的小秘密。', false, 'Do not tell Dad I am still awake.', 'Deal—our little secret.'),
    ],
  ]},
  danny_corridor: { contact: 'Danny', opening: '你到哪儿了？我举着两杯咖啡，门都推不开。', openingVoEn: 'Where are you, man? I am holding two iced coffees and cannot even push the door open.', turns: [
    [
      callChoice('东门，给我指个方向。', '别跟长队走。往蓝色挂牌那边，我把杯子举起来。', false, 'East entrance—point me the right way.', 'Skip the long line. Head toward the blue sign, I am holding your cup up high.'),
      callChoice('看我身后，是这条走廊吗？', '对，镜头右边就是。再过两根柱子。', true, 'Check behind me—is this the right hallway?', 'Yep, right side of your frame! Two more pillars and you are here.'),
    ],
    [
      callChoice('给我留没糖的那杯。', '我在杯盖上画了个小黑桃，别拿错。', false, 'Save me the unsweetened one.', 'Drew a little spade on the lid for you—do not grab the wrong cup.'),
      callChoice('你先喝，别等我。', '那可不行，第一口已经替你试过烫不烫了。', false, 'Start drinking yours, do not wait on me.', 'No shot, already tested mine—ice cold and ready to roll.'),
    ],
  ]},
  sora_port: { contact: 'Sora', opening: '听到了吗？十九楼的制冰机又开始响了。', openingVoEn: 'Hear that? The ice machine on the nineteenth floor just kicked on again.', turns: [
    [
      callChoice('再听一会儿。', '好。我离制冰机远一点，你就听清了。', false, 'Let me listen for another second.', 'Okay. I will step back from the machine so the hum does not drown me out.'),
      callChoice('我也还没睡。', '走廊的灯一直亮着。', true, 'Still wide awake over here too.', 'The corridor lights never go out up here.'),
    ],
    [
      callChoice('我下来走走。', '带件外套，走廊冷气很足。', false, 'Let me walk down there.', 'Bring a jacket—the AC in this hallway is freezing.'),
      callChoice('帮我拍张照片吧。', '等这卷胶片拍完，看看凌晨的灯是什么颜色。', false, 'Save a frame on your roll for me.', 'Once this roll is developed, let us see what color three AM really is.'),
    ],
  ]},
  arron_macau: { contact: '老臧', opening: '窗外都起雾了。你下船了没有？', openingVoEn: 'Sea fog is rolling past the suite window. Did you get off the ferry yet?', turns: [
    [
      callChoice('你看，到了接驳站。', '看见蓝牌了。就站在那底下，别淋雨。', true, 'Look—just reached the shuttle bay.', 'I see the blue sign. Stay right under the canopy out of the rain.'),
      callChoice('刚靠岸，还在等开门。', '别挤。我这壶茶才第一泡，时间够。', false, 'Just docked, waiting on the gangway.', 'No rush. I am still on the first steep of tea—plenty of time.'),
    ],
    [
      callChoice('明天几点集合？', '八点半西翼。先把早餐吃完再过来。', false, 'What time are we meeting up?', 'Eight-thirty in the West Wing. Eat a proper meal before you head over.'),
      callChoice('给我留一杯。', '杯子都烫好了。你人到了再出汤。', false, 'Keep a cup warm for me.', 'Cups are already rinsed hot. I will pour the moment you walk in.'),
    ],
  ]},
  sora_ice_19f: { contact: 'Sora', opening: '19楼制冰机刚落完一轮冰。两罐不加糖的冰苏打，等你戴着金手链上来开拉环。', openingVoEn: 'The nineteenth-floor ice machine just cycled again. Two cans of plain club soda waiting for you when you bring that gold bracelet upstairs.', turns: [
    [
      callChoice('替我看着别让人顺走。', '放心，谁敢碰我就拿 Contax 拍下证据。', false, 'Guard them for me—nobody touches those cans.', 'Relax. Anyone reaches for them, my Contax gets the evidence.'),
      callChoice('看我这边，刚走出赛场长廊。', '看见聚光灯了，快上来喘口气吧，冠军。', true, 'Look—just stepped out of the feature tunnel.', 'I see the arena lights behind you. Come upstairs and catch your breath, champ.'),
    ],
  ]},
  mom_dad_home: { contact: '老妈', opening: '接通了老头子快过来！！哎哟我的傻儿子，整整二十二个月没见着正脸，瘦了一圈！', openingVoEn: 'It connected, honey hurry over! Oh my silly boy, twenty-two months without seeing your face properly—you lost weight!', turns: [
    [
      callChoice('爸，妈——你看腕子上这条世界冠军金手链！', '老爸：精神着呢！老陈家真出世界冠军了！！', false, 'Dad, Mom—look at the World Champion gold bracelet on my wrist!', 'He looks sharp as a tack! Hold your wrist up to the camera, son, let Dad see that World Champion gold bracelet!'),
      callChoice('让你们担心这么久，下礼拜我就飞回北京陪你们。', '好好好，排骨给你炖一整锅，家里顶灯一直给你留着！', false, 'Dad, Mom—sorry for making you worry all this time. I cleared the final table tonight. Next week I am flying home to Beijing.', 'Wonderful! I am braising a whole pot of ribs, and the living room light stays on till you walk through the door!'),
    ],
  ]},
};

function pendingCall(c, stage) {
  if (c.endingId) return null;
  const catalog = story.FACETIME_CALL_SCRIPTS || {};
  const explicit = story.getStageScript(stage.id)?.incomingCall || Object.values(catalog).find(s => s.stageId === stage.id);
  const spec = typeof explicit === 'string' ? { id: explicit, ...catalog[explicit] } : explicit;
  return spec && isPhoneContactReachable(spec.contact, c) && !c.answeredThreads?.['call-' + (spec.id || spec.preset)] ? spec : null;
}
const CALL_PRESET_GATE = {
  mom_kitchen: { minOrder: 1 },
  zoey_ny_hotel: { minOrder: 2 },
  danny_corridor: { minOrder: 4 },
  sora_port: { minOrder: 5 },
  arron_macau: { minOrder: 12 },
  sora_ice_19f: { minOrder: 16, reqCompleted: '5-4' },
  mom_dad_home: { minOrder: 16, reqCompleted: '5-4' },
};

function isCallPresetUnlocked(preset, c) {
  if (preset === 'mom_balcony_day') return false;
  const gate = CALL_PRESET_GATE[preset];
  if (!gate) return true;
  const order = STAGES.find(s => s.id === c?.currentStageId)?.order || 1;
  if (order < gate.minOrder) return false;
  if (gate.reqCompleted && !c?.completedStages?.includes(gate.reqCompleted) && !c?.endingId) return false;
  return true;
}

// phone.mjs calls this legacy API without a career argument; use its app instance's live getter.
let careerForCalls = () => null;
let livePresenceForCalls = () => false;
export const canVideoCall = (contact, c = careerForCalls()) => {
  const name = contact === '老臧 Arron' ? '老臧' : contact;
  if (livePresenceForCalls(name)) return false;
  if (name === 'Zoey') return isPhoneContactReachable(name, c) && Boolean(c?.axes?.zoeyVideoUnlocked);
  if (!isPhoneContactReachable(name, c)) return false;
  return Object.entries(CALLS).some(([preset, s]) => s.contact === name && isCallPresetUnlocked(preset, c));
};

function derivePacificTzFromIso(isoDate, hm = '12:00') {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(isoDate || '').trim());
  if (!m) return 'PDT';
  const md = `${m[2]}-${m[3]}`;
  const t = String(hm || '12:00').slice(0, 5);
  if (md === '03-08') return t >= '02:00' ? 'PDT' : 'PST';
  if (md > '03-08' && md < '11-01') return 'PDT';
  if (md === '11-01') return t < '02:00' ? 'PDT' : 'PST';
  return 'PST';
}

function parseStageIsoDate(rawDate, stageId) {
  const s = String(rawDate || '').trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
  const cn = s.match(/(?:(\d{4})年)?\s*(\d{1,2})月\s*(\d{1,2})日/);
  const fallbackIso = String(story.getChapterClockContext?.(stageId)?.dateISO || (stageId === '1-1' ? '2026-02-11' : '2026-03-28'));
  if (cn) {
    const yr = cn[1] || fallbackIso.slice(0, 4) || '2026';
    return `${yr}-${cn[2].padStart(2, '0')}-${cn[3].padStart(2, '0')}`;
  }
  return fallbackIso.slice(0, 10);
}

function resolveNewYorkClockForZoey(c, stage) {
  const liveRaw = c?.liveStageClock?.[stage?.id];
  const scriptClock = story.getStageScript?.(stage?.id)?.clock;
  const timeStr = (typeof liveRaw === 'string' ? liveRaw : liveRaw?.time)
    || scriptClock?.time
    || '19:30';
  const m = /^(\d{1,2}):(\d{2})/.exec(String(timeStr).trim());
  const localH = m ? Number(m[1]) : 19;
  const localM = m ? Number(m[2]) : 30;
  const hmStr = `${String(localH).padStart(2, '0')}:${String(localM).padStart(2, '0')}`;
  const rawDate = (typeof liveRaw === 'object' && (liveRaw?.iso || liveRaw?.date))
    || scriptClock?.iso || scriptClock?.date || '';
  const isoDate = parseStageIsoDate(rawDate, stage?.id);
  const pacificCities = new Set(['la', 'online', 'vegas', 'beverly', 'motel']);
  const city = stage?.city || 'la';
  const isPacific = pacificCities.has(city);
  const ctx = story.getChapterClockContext?.(stage?.id, isoDate);
  const usDst = derivePacificTzFromIso(isoDate, hmStr) === 'PDT';
  const tzLocal = isPacific ? (usDst ? 'PDT' : 'PST') : (ctx?.localTZ || 'UTC');
  const tzNy = usDst ? 'EDT' : 'EST';
  const nonPacificUtc = { taipei: 8, macau: 8, jeju: 9, europe: (isoDate.slice(5, 10) >= '03-29' && isoDate.slice(5, 10) <= '10-24') ? 2 : 1 };
  const offsetToNY = isPacific
    ? (ctx?.nyOffsetHours ?? 3)
    : ((usDst ? -4 : -5) - (nonPacificUtc[city] ?? 0));
  const localMins = localH * 60 + localM;
  const nyTotalMins = ((localMins + offsetToNY * 60) % 1440 + 1440) % 1440;
  const nyH = Math.floor(nyTotalMins / 60);
  const nyM = nyTotalMins % 60;
  const nyLabel = `${String(nyH).padStart(2, '0')}:${String(nyM).padStart(2, '0')} ${tzNy.replace('DT', 'T').replace('ST', 'T')}`;
  const ptTotalMins = ((nyTotalMins - 180) % 1440 + 1440) % 1440;
  const ptLabel = isPacific
    ? `${String(localH).padStart(2, '0')}:${String(localM).padStart(2, '0')} PT`
    : `${String(Math.floor(ptTotalMins / 60)).padStart(2, '0')}:${String(ptTotalMins % 60).padStart(2, '0')} PT`;
  // 01:30–05:30 PT (04:30–08:30 ET): Zoey has iOS Sleep Focus enabled
  const asleep = isPacific
    ? (typeof ctx?.isZoeySleepFocus === 'function'
        ? ctx.isZoeySleepFocus(localH, localM)
        : (localMins >= 90 && localMins <= 330))
    : (nyTotalMins >= 270 && nyTotalMins < 510);
  const inLaPier = Boolean(stage?.id === '1-2' && !c?.axes?.zoeyVideoUnlocked && !asleep && localH === 18 && localM === 8);
  return { nyH, localM: nyM, nyLabel, ptLabel, asleep, inLaPier, tzLocal, tzNy };
}

export function isZoeySleepFocusAt(c, stage) {
  return Boolean(resolveNewYorkClockForZoey(c, stage)?.asleep);
}

function waitCallVo(voPromise, { fallbackMs = 1550, maxMs = 9500, breathMs = 220 } = {}) {
  if (!voPromise || typeof voPromise.then !== 'function') {
    return new Promise(r => { const t = setTimeout(r, fallbackMs); t.unref?.(); });
  }
  return new Promise(resolve => {
    let settled = false;
    const done = ms => {
      if (settled) return;
      settled = true;
      clearTimeout(guard);
      const b = setTimeout(resolve, Math.max(0, ms));
      b.unref?.();
    };
    const guard = setTimeout(() => done(0), maxMs);
    guard.unref?.();
    voPromise.then(played => done(played ? breathMs : fallbackMs), () => done(fallbackMs));
  });
}

const CLIPS = [
  { id:'taco', at:1, photo:'danny_taco_truck', by:'Valley夜食', title:'Valley Blvd 的雨夜和热玉米饼。', comments:['绿酱单要，老板手很重。'], reply:'绿酱我记下了。' },
  { id:'rack', at:2, photo:'sgv_folding_chair_chips', by:'Danny在路上', title:'折叠椅，塑料筹码，打完先吃饭。', comments:['还是熟悉的桌子。'], reply:'先吃饭再复盘。' },
  { id:'solver', at:3, photo:'online_4table_hud', by:'GGPoker复盘室', title:'赏金桌别只算底池，还要算覆盖短码的价值。', comments:['保存这张终端布局。'], reply:'明天睡醒再看。' },
  { id:'road', at:4, photo:'cajon_pass_sunrise', by:'Danny在路上', title:'I-15 第一束光，翻过山口就是拉斯维加斯。', comments:['先补水再赶路。'], reply:'下一站买咖啡。' },
  { id:'baller', at:6, photo:'wspt_feature_lights', by:'HCL制作台', title:'Gardena 直播灯亮，RFID 桌准备就绪。', comments:['河牌翻开前屏住呼吸。'], reply:'开播前真的很安静。' },
  { id:'laundry', at:9, photo:'el_monte_laundromat', by:'ElMonte街角', title:'投币洗衣机转到最后一圈，天也快亮了。', comments:['等衣服晾干再出发。'], reply:'明天重新开始。' },
  { id:'taipei', at:10, photo:'taipei_raohe_lanterns', by:'台北夜行', title:'饶河夜市收摊前，灯笼还亮着。', comments:['这条街走到底有热汤。'], reply:'落地来一碗。' },
  { id:'cafe', at:11, photo:'barcelona_cafe_croissant', by:'海边早餐', title:'EPT 开赛前，一杯咖啡和一个可颂。', comments:['先吃早餐。'], reply:'今天慢一点。' },
  { id:'ferry', at:12, photo:'macau_ferry_ticket', by:'路氹旅记', title:'渡轮票收进护照夹，下一站澳门。', comments:['留意码头登船口。'], reply:'船票存好了。' },
  { id:'tea', at:13, photo:'jeju_tangerine_tea', by:'济州窗边', title:'橘子茶，海风，赛前五分钟。', comments:['这杯看着暖和。'], reply:'喝完再出发。' },
  { id:'tunnel', at:15, photo:'wspt_feature_lights', by:'KPC LIVE', title:'Tom Dwan、谭轩、老臧、Elton Tsang、Tony Lin 的超级豪客桌。', comments:['灯光亮起。'], reply:'准备看牌。' },
  { id:'squid', at:16, photo:'jeju_squid_plaque', by:'KPC规则台', title:'血战鱿鱼局：先赢一池，再看清留在桌上的代价。', comments:['别漏掉鱿鱼结算。'], reply:'进桌前再看一遍。' },
];

const PATHS = {
  ins: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/>',
  flight: '<path d="m3 13 8-3V3l2-1 1 8 7 4v2l-7-2v5l3 2H8l3-2v-5l-8 1Z" fill="currentColor"/>',
  list: '<path fill="currentColor" stroke="none" d="M12 3c-5.4 0-9.5 3.7-9.5 8.3 0 2.7 1.2 4.7 3.2 6.2L4 21l5.3-1.8c.9.2 1.7.3 2.7.3 5.4 0 9.5-3.7 9.5-8.2S17.4 3 12 3Z"/>',
  video: '<rect x="2.5" y="6" width="13" height="12" rx="3" fill="currentColor" stroke="none"/><path d="m17 9 5-3v12l-5-3Z" fill="currentColor" stroke="none"/>',
  reeftok: '<path d="M9 18a3.5 3.5 0 1 1-3-3.4m6 3.4V3q2 4.7 7 5" stroke-width="3.5"/>',
  wallet: '<rect x="2" y="4" width="20" height="16" rx="3" fill="#f5a758"/><path stroke="#8fd3ca" stroke-width="3" d="M4 8h16"/><path stroke="#a8b0d8" stroke-width="3" d="M4 11h16"/><path fill="#483d3d" stroke="none" d="M2 12q10 5 20 0v6q0 3-3 3H5q-3 0-3-3Z"/>',
  safari: '<circle cx="12" cy="12" r="10" fill="#1499ed" stroke="white"/><circle cx="12" cy="12" r="7.8" stroke="#fff" stroke-dasharray=".65 2" stroke-width="1.6"/><path fill="#fc504a" stroke="none" d="m17.6 5.4-4.2 8.2-3-2.8Z"/><path fill="white" stroke="none" d="m6.4 18.6 4-7.8 3 2.8Z"/>',
  notes: '<path d="M4 9h16M4 14h16M4 19h12" stroke="#b5b5af" stroke-width="1.3"/>',
  mail: '<rect x="1.5" y="5" width="21" height="15" rx="2" fill="white" stroke="none"/><path d="m2.5 6 9.5 7.8L21.5 6" stroke="#408bf9"/>',
  alarms: '<circle cx="12" cy="12" r="10.7" fill="white" stroke="none"/><circle cx="12" cy="12" r="8.8" stroke="#353535" stroke-dasharray=".45 4.1" stroke-width="1.5"/><path d="m8 7 4 5 5-2" stroke="#1b1b1b"/><path d="M12 12v6" stroke="#f38640" stroke-width=".7"/>',
  photos: Array.from({length:8}, (_,i) => '<ellipse cx="12" cy="6.8" rx="3.3" ry="5.6" opacity=".87" transform="rotate('+i*45+' 12 12)" fill="hsl('+i*45+' 81% 52%)"/>').join(''),
  pip: '<rect x="2" y="4" width="20" height="16" rx="3"/><rect x="12" y="12" width="7" height="5" rx="1" fill="currentColor"/>',
  accept: '<path fill="currentColor" stroke="none" d="m5 3 4 1 1 5-3 1q2 5 7 7l2-3 5 2v4q-1 3-5 1C8 18 3 12 2 6q0-3 3-3Z"/>',
  camera: '<path d="M3 8h4l2-3h6l2 3h4v12H3Z"/><circle cx="12" cy="13" r="3.5"/>',
  mic: '<rect x="9" y="3" width="6" height="12" rx="3"/><path d="M6 12a6 6 0 0 0 12 0M12 18v3"/>',
  flip: '<path d="M4 9a8 8 0 0 1 14-3l2 3M20 4v5h-5M20 15a8 8 0 0 1-14 3l-2-3M4 20v-5h5"/>',
  blur: '<circle cx="12" cy="12" r="8"/><path d="m7 16 9-11M10 19l9-11"/>',
  end: '<path d="M2 14q0-5 10-5t10 5l-1 3-5-1v-3q-4-2-8 0v3l-5 1Z" fill="currentColor" stroke="none"/>',
  heart: '<path d="M12 21 4 13C-2 6 7-1 12 7c5-8 14-1 8 6Z"/>',
  chat: '<path d="M3 4h18v13H9l-6 4Z"/><path d="M7 9h10M7 12h7"/>',
};
const icon = id => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${PATHS[id]}</svg>`;
const homeLink = '<button type="button" class="pa-back" data-nav="home">‹ 主屏幕</button>';
const fmtTime = seconds => [Math.floor(seconds / 60), seconds % 60].map(x => String(x).padStart(2, '0')).join(':');
const sceneCanvas = id => `<canvas class="pa-scene" data-scene="${esc(id)}" aria-hidden="true"></canvas>`;
const appNames = { list:'信息', safari:'Safari', notes:'备忘录', mail:'邮件', alarms:'时钟', photos:'照片', wallet:'Chase', video:'FaceTime', reeftok:'ReefTok', camera:'相机', instagram:'Instagram', x:'X', twoplustwo:'2+2 论坛', pokeratlas:'PokerAtlas', settings:'设置', keypad:'电话', cloudops:'CloudOps', flighty:'Flighty', equity:'EquiView', slack:'Slack', calendar:'日历', linkedin:'领英', workday:'Workday' };
const socialModes = new Set(['instagram','x','twoplustwo','pokeratlas']);
const appHeader = title => `<header class="pa-page-nav">${homeLink}</header><h2>${esc(title)}</h2>`;
const homeIconKey = id => ({ list: 'messages', wallet: 'chase', cloudops: 'cloud' }[id] || id);
function home(c, stage, unread, page=0) {
  const city = location(c, stage);
  const life = lifeFor(c, stage), note = life.notes[0];
  const rawDate = (typeof c?.liveStageClock?.[stage.id] === 'object' ? c.liveStageClock[stage.id]?.date : '') || '';
  const dayMatch = String(rawDate).match(/(\d{1,2})日/);
  const calDay = dayMatch ? Number(dayMatch[1]) : (stage.id === '1-1' ? 11 : stage.id === '1-2' ? 21 : 19);
  const app = (id, dock = false) => `<button data-nav="${id}" aria-label="${appNames[id]}"><span class="pa-icon pa-i-${id}">${appIcon(homeIconKey(id), calDay)}${id === 'list' && unread ? `<b>${Math.min(99,unread)}</b>` : ''}</span>${dock ? '' : appNames[id]}</button>`;
  const fmtBank = n => { const v = Number(n || 0); return Number.isInteger(v) ? money(v) : v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
  const homeBg = stage.id === '1-1' && !c?.seenActCg?.cg_1_1_s6_sofa_arrive && !c?.seenScreenlife?.sl_1_1_s6_s9_alhambra && !c?.seenActCg?.prologue_1_1
    ? 'assets/backdrops/ch1_sunnyvale_dusk_skyline.jpg'
    : (stage.order <= 2 ? 'assets/backdrops/ch1_alhambra_balcony_sunset.jpg' : life.wallpaper);
  return `<section class="pa-home" style="background-image:linear-gradient(170deg,#080b1840,#0b10235c 62%,#090c1688),url('${esc(homeBg)}')">
    <div class="pa-home-scroll"><div class="pa-widgets">
      <button class="pa-bank-widget${Number(c.bankroll || 0) < 100 ? ' is-low' : ''}" data-nav="wallet"><span class="pa-w-head"><i class="pa-w-mark">${appIcon('chase')}</i><b>CHASE · 4092</b></span><small>Available balance</small><strong>$${fmtBank(c.bankroll)}</strong>${c.makeup > 0 ? `<em>Makeup 欠水 $${money(c.makeup)}</em>` : c.frozenReserve > 0 ? `<em>I-539 冻结 $${money(c.frozenReserve)}</em>` : ''}</button>
      <button class="pa-note-widget" data-nav="notes"><span class="pa-w-head"><b>备忘录 · 置顶</b></span><strong>${esc(life.pinnedTitle || note?.title || '备忘录')}</strong>${life.preview ? `<em>${esc(life.preview)}</em>` : ''}<small>${esc(CITIES[city]?.name || city)} · ${esc(stage.title)}</small></button>
    </div><div class="pa-grid">${Object.keys(appNames).slice(page*16,(page+1)*16).map(id => app(id)).join('')}</div><nav class="ps-pages" aria-label="主屏页">${[0,1].map(i=>`<button data-home-page="${i}" aria-label="第 ${i+1} 页" aria-pressed="${i===page}"></button>`).join('')}</nav></div>
    <nav class="pa-dock" aria-label="常用 App">${['list','safari','notes','wallet'].map(id => app(id,true)).join('')}</nav></section>`;
}
const safePhoto = src => String(src || '').replace(/ig_zoey_bar_2\.jpg/g, 'ig_zoey_bar_1.jpg');

export function instagramProfileMarkup(profile) {
  const deleted = profile.mode === 'deleted' || profile.soraDeleted;
  const parseStats = () => {
    if (deleted) return ['--', '--', '--'];
    if (Array.isArray(profile.stats) && profile.stats.length === 3) return profile.stats;
    const nums = String(profile.statsLine || '39 帖子 · 1,420 粉丝 · 186 关注').match(/[\d,]+/g);
    return nums && nums.length >= 3 ? nums.slice(0, 3) : ['39', '1,420', '186'];
  };
  const [postsNum, followersNum, followingNum] = parseStats();
  const avatarSrc = safePhoto(profile.avatar);
  const avatarInner = deleted
    ? ''
    : avatarSrc
      ? `<img src="${esc(avatarSrc)}" alt="${esc(profile.displayName || '')}" style="width:100%;height:100%;object-fit:cover;border-radius:50%">`
      : '<span>35</span>';
  const highlights = deleted
    ? []
    : (Array.isArray(profile.highlights) && profile.highlights.length
        ? profile.highlights
        : (profile.handle === 'zoey.w' || /Zoey/i.test(profile.displayName || '')
            ? [
                { label: 'NYC', img: 'assets/photos/ig_zoey_tv_1.jpg' },
                { label: 'Courts', img: 'assets/photos/ig_zoey_courthouse_steps.jpg' },
                { label: "USC '23", img: 'assets/photos/ig_zoey_usc_hoodie_2023.jpg' },
              ]
            : []));
  const live = !deleted && profile.live ? profile.live : null;
  const posts = deleted ? [] : (profile.posts || []);
  const featured = posts[0];
  return `<div class="pa-ins-profile ${deleted ? 'is-deleted' : ''}">
    <div class="pa-ins-summary">
      <div class="pa-ins-avatar ${live ? 'is-live' : ''}">${avatarInner}${live ? '<em class="pa-ins-live-pill">LIVE</em>' : ''}</div>
      <div class="pa-ins-stats" role="list" aria-label="账号统计">
        <div role="listitem"><b>${esc(postsNum)}</b><span>帖子</span></div>
        <div role="listitem"><b>${esc(followersNum)}</b><span>粉丝</span></div>
        <div role="listitem"><b>${esc(followingNum)}</b><span>关注</span></div>
      </div>
    </div>
    <b>${esc(deleted ? 'Instagram 用户' : (profile.displayName || 'Instagram 用户'))}</b><p>${esc(deleted ? '' : (profile.bio || ''))}</p>
    <div class="pa-ins-buttons"><button type="button" data-ins-follow ${deleted ? 'disabled' : ''}>${deleted ? '关注' : '已关注'}</button><button type="button" data-ins-message>发消息</button></div>
    ${highlights.length ? `<div class="pa-ins-highlights" aria-label="精选快拍">${highlights.map(h => `<div class="pa-ins-hl"><i><img src="${esc(safePhoto(h.img))}" alt="${esc(h.label)}" loading="lazy"></i><small>${esc(h.label)}</small></div>`).join('')}</div>` : ''}
    ${live ? `<div class="pa-ins-live" role="status"><span class="pa-ins-live-badge">LIVE</span><small class="pa-ins-viewers">${esc(live.viewers || '148')}</small><p>${esc(live.caption || '正在直播')}</p></div>` : ''}
    ${featured && !deleted && profile.showFeedActions ? `<div class="pa-ins-actions" aria-label="帖子互动"><span>${uiIcon("heart")}</span><span>${uiIcon("comment")}</span><span>${uiIcon("send")}</span><span class="pa-ins-bookmark" aria-label="收藏">${uiIcon("bookmark")}</span></div>${(featured.slides || 1) > 1 ? `<div class="pa-ins-dots">${Array.from({ length: Math.min(5, featured.slides) }, (_, idx) => `<i class="${idx === 0 ? 'on' : ''}"></i>`).join('')}</div>` : ''}` : ''}
    ${deleted ? `<div class="pa-ins-unavailable"><span aria-hidden="true">⊘</span><b>${esc(profile.statusTitle || 'User not found')}</b><p>${esc(profile.statusSub || 'The link you followed may be broken, or the page may have been removed.')}</p></div>` : ''}
    <div class="pa-ins-grid">${posts.map((p,i) => `<button type="button" data-ins-post="${i}" aria-label="${esc(p.caption || '查看照片')}"><img src="${esc(safePhoto(p.img || p.src))}" alt="${esc(p.caption || '胶片照片')}" loading="lazy" decoding="async"></button>`).join('')}</div></div>`;
}

export function flightPoint(progress) {
  const t = Math.min(1, Math.max(0, Number(progress) || 0)), u = 1 - t;
  return { x:u*u*35 + 2*u*t*145 + t*t*285, y:u*u*158 + 2*u*t*5 + t*t*102,
    angle:Math.atan2(2*u*(5-158) + 2*t*(102-5), 2*u*(145-35) + 2*t*(285-145))*180/Math.PI };
}
export function flightTrackerMarkup(step) {
  const t = Math.min(1, Math.max(0, Number(step.progress) || 0)), plane = flightPoint(t);
  return `<div class="pa-flight-tracker"><small>FLIGHTY · ${t < 1 ? 'EN ROUTE' : 'ARRIVED'}</small><h3>${esc(step.airline || 'EVA Air · BR11')}</h3>
    <div class="pa-flight-airports"><div><b>${esc(step.fromCode || 'LAX')}</b><small>${esc(step.fromCity || '')}</small></div><span>${appIcon('flighty')}</span><div><b>${esc(step.toCode || 'TPE')}</b><small>${esc(step.toCity || '')}</small></div></div>
    <svg class="pa-flight-map" viewBox="0 0 320 210" role="img" aria-label="航线进度 ${Math.round(t*100)}%">
      <path class="pa-flight-grid" d="M0 35H320M0 70H320M0 105H320M0 140H320M0 175H320M40 0V210M80 0V210M120 0V210M160 0V210M200 0V210M240 0V210M280 0V210"/>
      <path class="pa-flight-land" d="M0 28 38 18 48 42 36 66 56 81 43 109 26 128 19 171 0 186ZM320 14 279 22 265 48 278 62 262 90 285 108 302 146 320 139Z"/>
      <text x="95" y="184">NORTH PACIFIC</text><path class="pa-flight-track" d="M35 158Q145 5 285 102"/>
      <path class="pa-flight-progress" pathLength="1" stroke-dasharray="${t} 1" d="M35 158Q145 5 285 102"/>
      <circle cx="35" cy="158" r="4" fill="#5ee7de"/><circle cx="285" cy="102" r="4" fill="#6ef3b6"/>
      <g transform="translate(${plane.x} ${plane.y}) rotate(${plane.angle})"><path d="M11 0-8-7-4 0-8 7Z" fill="#b2ffe6"/></g></svg>
    <div class="pa-flight-telemetry">${[['高度',step.altitude],['地速',step.speed],['预计到达',step.eta]].map(([k,v]) => `<div><small>${k}</small><b>${esc(v || '—')}</b></div>`).join('')}</div></div>`;
}

// Use the same article in the staged browser and the saved Safari tab.
export function forumThreadMarkup(step) {
  const fallback = [500, 4200, 2400, 8600, 7500, 32000, 26000, 54000, 41000, 97000, 124000, 108000, 190000, 162000, 246000, 218000, 337000, 289000, 418000, 384000, 520000];
  const source = Array.isArray(step.graphPoints) && step.graphPoints.length > 1 ? step.graphPoints : fallback;
  const series = source.map((p, i) => {
    const net = Number(typeof p === 'number' ? p : Array.isArray(p) ? p[1] : p?.net ?? p?.bankroll ?? p?.y);
    const red = Number(Array.isArray(p) ? p[2] : p?.red ?? p?.redLine ?? p?.ev);
    return { net, red: Number.isFinite(red) ? red : net * .58 - Math.sin(i * 1.7) * net * .07 };
  }).filter(p => Number.isFinite(p.net));
  const values = series.flatMap(p => [p.net, p.red]);
  const high = Math.max(1, ...values), low = Math.min(0, ...values);
  const points = key => series.map((p,i) => `${(46 + 208*i/Math.max(1,series.length-1)).toFixed(1)},${(89-82*(p[key]-low)/(high-low)).toFixed(1)}`).join(' ');
  const forum = step.forum || 'TwoPlusTwo';
  return `<article class="pa-forum"><header>${esc(forum)}<small>${forum === 'r/poker' ? 'Poker community' : 'Poker forums'}</small></header>
    <div class="pa-forum-body"><small>${esc(step.author || 'Justinian')}${step.badge ? ' · ' + esc(step.badge) : ''}</small>
    <h3>${esc(step.threadTitle)}</h3><p>${esc(step.statsLine)}</p>
    <figure><figcaption><span>净收益</span><span>Non-showdown winnings</span></figcaption>
    <svg viewBox="0 0 260 96" role="img" aria-label="纵轴：净收益（USD），横轴：累计手数"><path d="M45 8H256 M45 48H256 M45 89H256 M45 8V89" stroke="#424b53" fill="none"/>
    <g fill="#bac6cf" text-anchor="end" font-size="8"><text x="41" y="10">$${money(high)}</text><text x="41" y="91">$${money(low)}</text></g>
    <polyline class="pa-graph-red" pathLength="1" points="${points('red')}"/><polyline class="pa-graph-net" pathLength="1" points="${points('net')}"/></svg>
    <div class="pa-chart-range"><span>Hand 1</span><span>Hands played</span><span>${step.handsPlayed ? money(step.handsPlayed) : "Last hand"}</span></div></figure>
    <section class="pa-forum-comments" aria-label="评论">${(step.comments || []).map(c => `<article><small>${esc(c.user)}</small><p>${esc(c.text)}</p><span>↑ ${esc(c.score ?? 0)}</span></article>`).join('')}</section>
    ${step.posted && step.composeReply ? `<article class="pa-forum-post"><small>${esc(step.author || 'Justinian')}</small><p>${esc(step.composeReply)}</p></article>` : ''}</div></article>`;
}

function safari(life, selected, switching, missing) {
  const page = selected < -1 ? life.results[-selected - 2] : life.tabs[selected];
  const previews = life.tabs.map(([title,host,body],i) => `<button class="pa-tab-preview" data-query="${i}"><small>${esc(host)}</small><b>${esc(title)}</b><span>${esc(body)}</span></button>`).join('');
  const recent = life.recent.map((q,i) => `<button class="pa-search-row" data-recent="${i}"><i>⌕</i>${esc(q?.query || q?.title || q)}<span>↖</span></button>`).join('');
  return `<section class="pa-page pa-safari"><header class="pa-page-nav">${homeLink}</header>
    <div class="pa-scroll"><button class="ps-web-link" data-nav="twoplustwo">Two Plus Two · 扑克论坛 ›</button>${switching ? `<h2>标签页</h2><div class="pa-tabs">${previews}</div>` : page?.[3] ? forumThreadMarkup(page[3]) : page ? `<h2>${selected < -1 ? '搜索结果' : '阅读器'}</h2><article class="pa-result"><small>${esc(page[1])}</small><h3>${esc(page[0])}</h3><p>${esc(page[2])}</p></article>` : `<h2>${missing ? '搜索结果' : '起始页'}</h2>${missing ? `<p>已存网页里没有找到“${esc(missing)}”。</p>` : ''}<h3>最近搜索</h3>${recent}`}</div>
    <nav class="pa-safari-bar"><button data-search-home aria-label="最近搜索">‹</button><form class="pa-address" data-safari-search><span aria-hidden="true">⌕</span><input type="search" aria-label="搜索网页或最近记录" placeholder="搜索或输入网站名称" value="${esc(!switching && (missing || page?.[1]) || '')}" enterkeyhint="search" list="paSuggestions"><datalist id="paSuggestions">${life.recent.map(q => `<option value="${esc(q)}"></option>`).join('')}</datalist></form><button data-tabs aria-label="${switching ? '完成' : '查看打开的标签页'}">${switching ? '完成' : '▢'}</button></nav></section>`;
}
function notes(c, life, selected) {
  const note = life.notes[selected] || life.notes[0];
  if (!note) return `<section class="pa-page pa-notes">${appHeader('备忘录')}<p class="pa-empty">没有备忘录</p></section>`;
  const items = [...note.lines];
  if (note === life.notes[0]) items.push(...life.checks.map(text => ({text,check:true})));
  const lines = items.map((line,i) => {
    const text = esc(typeof line === 'string' ? line : line.text || line.label);
    if (line.crossed || line.struck || line.type === 'strike') return `<p><s>${text}</s></p>`;
    if (line.check || line.type === 'check' || line.checked !== undefined) {
      const id = `${note.id || life.act}-${i}`, checked = c.noteChecks?.[id] ?? Boolean(line.checked);
      return `<button class="pa-check" data-note-check="${esc(id)}" role="checkbox" aria-checked="${checked}"><i>${checked ? uiIcon('check') : ''}</i>${text}</button>`;
    }
    return `<p>${text}</p>`;
  }).join('');
  return `<section class="pa-page pa-notes">${appHeader('备忘录')}<div class="pa-scroll"><article><small>${selected ? '我的 iPhone' : '置顶 · 我的 iPhone'}</small><h3>${esc(note.title)}</h3>${lines}<p class="pa-math">可用 $${money(c.bankroll)} − 欠水 $${money(c.makeup)}<br><b>净额 $${money(c.bankroll - (c.makeup || 0))}</b></p></article>${life.notes.map((n,i) => n !== note ? `<button class="pa-note-link" data-note-id="${i}">${esc(n.title)} ›</button>` : '').join('')}</div></section>`;
}
const mailFolders = {inbox: '收件箱', archive: '归档', trash: '废纸篓'};
function mail(c, life, folder, selected) {
  const messages = life.mail.filter(m => (c.mailFolders?.[m.id] || 'inbox') === folder);
  const message = messages.find(m => m.id === selected);
  return `<section class="pa-page pa-mail">${appHeader(mailFolders[folder])}
    <nav class="pa-mail-folders">${Object.entries(mailFolders).map(([id,label]) => `<button data-mail-folder="${id}" aria-pressed="${folder === id}">${label}</button>`).join('')}</nav>
    <div class="pa-scroll">${message ? `<article class="pa-letter"><button data-mail-back>‹ ${mailFolders[folder]}</button><h3>${esc(message.subject)}</h3><small>${esc(message.from)} → Justin</small><p>${esc(message.body)}</p>${message.signed ? '<p class="pa-signed">已签署 · Justin</p>' : ''}
    ${folder === 'inbox' ? '<button data-mail-archive="archive">归档</button>' : '<button data-mail-archive="inbox">移回收件箱</button>'} ${folder !== 'trash' ? '<button data-mail-archive="trash">拖入废纸篓</button>' : ''}</article>` :
    messages.map(m => `<button class="pa-mail-row" data-unread="${!!m.unread && !c.mailRead?.[m.id]}" data-mail-id="${esc(m.id)}"><b>${esc(m.from)}</b><strong>${esc(m.subject)}</strong><span>${esc(m.body)}</span></button>`).join('') || '<p class="pa-empty">没有邮件</p>'}</div></section>`;
}
function alarms(c, life) {
  const rows = [...life.alarms, { id: 'focus', label: '勿扰模式 / 专注状态', enabled: false }];
  return `<section class="pa-page pa-alarms">${appHeader('闹钟')}<div class="pa-scroll">${rows.map((a,i) => {
    const id = a.id || 'alarm-' + i, enabled = c.alarmSwitches?.[id] ?? a.on ?? !!a.enabled;
    return `<button class="pa-alarm" data-alarm="${esc(id)}" role="switch" aria-checked="${enabled}" aria-label="${esc(a.label)}"><span>${a.time ? `<time>${esc(a.time)}</time>` : ''}${esc(a.label)}</span><i class="pa-switch"></i></button>`;
  }).join('')}</div></section>`;
}

const usd = n => Number(n||0).toLocaleString('en-US',{style:'currency',currency:'USD'});
const modeValue = (c,key) => c.axes?.[key] ?? c[key] ?? c.flags?.[key];
export function agentRevoked(c) {
  const choice=c.answeredThreads?.['C14.1'];
  return modeValue(c,'agentRevoked') || modeValue(c,'C14_1_FIRED') || modeValue(c,'C14_1')==='A' || choice===0 || choice==='A' || choice==='C14.1-A' || c.answeredThreads?.['C14.1-A']===true;
}
export function accessModeLabel(mode){
  return {full_power:'FULL POWER · 全权代签买入金与拆股',limited_audit:'LIMITED AUDIT · 主私钥自留每站凭单对账',salary_only:'SALARY ONLY · 仅领月薪严禁触碰资金池'}[mode] || '等待签署';
}
export function receiptMarkup(att,dir,contact,date) {
  const incoming = att.direction==='received' || (att.direction!=='sent' && dir!=='out');
  const service = att.service || (/Zelle/i.test(att.title||'')?'Chase · Zelle®':'Apple Cash');
  const heading=/zelle/i.test(service)?`Zelle® Payment ${incoming?'Received':'Sent'}`:service;
  const amount=Number(att.amount)||0, from=att.sourceAccount || att.source || (incoming?contact:'Chase Checking •••• 4092');
  const rows=[['Recipient',att.recipient || att.to || att.payee || (incoming?'Justin':contact)],['Date',att.date || date],['Memo',att.memo || att.title],['From',from]];
  return `<article class="im-att-card transfer ${/zelle/i.test(service)?'zelle':''}"><small>${esc(service)}</small><b>${esc(heading)}</b><strong>${incoming?'+':'−'}${att.currency==='USDT'?`${money(Math.abs(amount))} USDT`:usd(Math.abs(amount))}</strong><em>${esc(att.status || att.subtitle || (incoming?'已入账':'已发送'))}</em><dl>${rows.filter(([,v])=>v).map(([k,v])=>`<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>${att.txHash?`<button data-ledger-hash="${esc(att.txHash)}">TxHash: ${esc(att.txHash)}</button>`:''}</article>`;
}
const STAGE_BANK_LEDGERS = {
  '1-1':[['Target Alhambra · Quilt',-19.99],['Chevron I-5 Kettleman',-46.20],['Employer Payroll Final',0]],
  '1-2':[['FedEx Office Valley Blvd · Prepaid Return',0],['Savoy Kitchen · ATM / Zelle Rent Split',-1450]],
  '1-3':[['USCIS I-539 Reserve Transfer',-12000],['Sunday $525 Bounty · Buy-in',-525]],
  '2-1':[['Paradise Motel · Room 204',-78],['Downtown Coffee',-2.75]],
  '2-2':[['WYNN ESPLANADE ATELIER',-6800],['ENCORE XS TABLE',-12500],['REVIV WYNN SUITE NAD+ IV DRIP',-1200],['02:48 · TACOS EL GORDO LAS VEGAS',-11.50]],
  '2-3':[['WSOP Registration · Seat 42',-10000]],
  '3-1':[['Canyon Valet · Gate 4088',-20]],
  '3-2':[['76 GAS #4109 PRE-AUTH',175,'DECLINED · 交易拒绝'],['VALLEY STAR MOTEL',-85],['COSTCO WHSE #0428 ROTISSERIE',-4.99]],
  '4-1':[['Justinian Challenge · Custody Escrow',-300000]],
  '4-2':[['APT Taipei · Main Event',-3500]],'4-3':[['EPT Barcelona · Main Event',-5300]],
  '4-4':[['Cotai Water Jet · HKG → MFM',-22]],'5-1':[['Jeju · Main Event',-25000]],
  '5-2':[['Triton Jeju · Super High Roller',-100000]],'5-3':[['WSOP Main Event · Registration',-10000]],
  '5-4':[['WSOP MAIN EVENT 1ST PLACE WIRE',10000000]],
};
const walletPasses=[
  [2,'Commerce Casino','会员红卡','Valley Blvd · California'],[6,'WSOP','Seat 42','Horseshoe · Tournament Entry'],
  [9,'EVA Air · BR11','LAX → TPE','长荣航空 · Boarding Pass'],[11,'Iberia','BCN','Barcelona · Boarding Pass'],
  [12,'金光飞航','HKG → MFM','Cotai Water Jet'],[13,'Triton Jeju','Player Access','Black & Gold'],
  [15,'WSOP Main Event','Final Table','选手证 · Justinian'],
];
function wallet(c,stage,tab='chase',zelleConfirm=null) {
  const fund=c.axes?.originFund && c.axes.originFund!=='none'?c.axes.originFund:modeValue(c,'ORIGIN_FUND');
  const stageLedgerRows = stage.id === '5-4' && !c.completedStages?.includes('5-4') && !c.endingId
    ? [['WSOP Main Event · Final Table Seat Bag', 0]]
    : stage.id === '3-2' && !c.completedStages?.includes('3-2')
      ? [['Oak Haven Escrow · Wire Hold', -15000]]
      : (STAGE_BANK_LEDGERS[stage.id] || []);
  const ledger=[...stageLedgerRows];
  const passMap=new Map(walletPasses.filter(([at])=>at<=stage.order).map(([,title,route,detail])=>[title,[title,route,detail]]));
  for(const p of [...Object.values(story.WALLET_PASSES||{}),...Object.values(c.walletPasses||{})]){
    if(!p?.from||!p.to || !p.stageId || !STAGES.some(st=>st.id===p.stageId&&st.order<=stage.order) || (stage.order<=3 && /HCL|Hustler/i.test([p.carrier,p.from,p.to].join(' '))))continue;
    passMap.set(p.id||p.carrier,[p.carrier,`${p.from} → ${p.to}`,`座位 ${p.seat||'待分配'}`]);
  }
  if(stage.id==='1-2' && fund){
    const who={FUND_CARD:'Sapphire Cash Advance',FUND_DANNY:'Danny · Car Ins Reserve',FUND_ZOEY:'Zoey Wang',FUND_PARENTS:'跨境电汇 · 家里'}[fund]||'Origin funding';
    ledger.push([who,2000]);if(c.axes?.originFundRepaid || c.completedStages?.includes('1-2') || c.axes?.repaidOrigin || c.axes?.originRepaid || Object.values(c.chatLog||{}).some(events=>events.some(ev=>ev.dir==='out' && (ev.attach?.amount===2000 || /repay-(danny|zoey)/.test(ev.id||ev.slot||'')))))ledger.push([`${who} · 归还`,-2000]);
  }
  const billAllowed = stage.bill
    && (!['la-rent-1', 'la-rent-1-2'].includes(stage.bill.id) || Boolean(c?.axes?.sawDannyCashShort))
    && !(c.paidBills||[]).includes(stage.bill.id);
  const bill = billAllowed ? stage.bill : null;
  const paid=STAGES.filter(s=>s.bill && (c.paidBills||[]).includes(s.bill.id)).reverse();
  const nav=[['chase','Chase •••• 4092'],['passes','Apple Wallet 票夹'],['staking','多签股份账本']].map(([k,v])=>`<button data-wallet-tab="${k}" aria-pressed="${tab===k}">${v}</button>`).join('');
  const frozenAmt = stage.order <= 9 ? (Number(c.frozenReserve) || (stage.order>=3 ? 12000 : 0)) : 0;
  const availAmt = Number(c.bankroll) || 0;
  const curAmt = availAmt + frozenAmt;
  const m1Entries = Array.isArray(c.ledgerEntries) ? [...c.ledgerEntries].reverse() : [];
  const activityItems = m1Entries.length
    ? m1Entries.map(e => ({ date: e.ts || e.date || stage.id, label: e.label, amt: Number(e.amount) || 0, state: e.status || '' }))
    : [...ledger.map(([label, amt, state]) => ({ date: stage.id === '1-1' ? '2026-02-11' : stage.id === '1-2' ? '2026-03-18' : '最近交易', label, amt, state })), ...paid.map(s => ({ date: '已支付账单', label: s.bill.title, amt: -s.bill.amount, state: '' }))];
  if (m1Entries.length) {
    // Some scene purchases are preserved as statement snapshots in older saves.
    const recordedLabels = new Set(activityItems.map(row=>row.label));
    for (const [label,amt,state] of stageLedgerRows) {
      if (!recordedLabels.has(label)) activityItems.push({date:'本章消费记录',label,amt,state});
    }
  }
  const grouped = new Map();
  for (const it of activityItems) {
    const grp = String(it.date || '最近交易').split(/\s+/)[0];
    if (!grouped.has(grp)) grouped.set(grp, []);
    grouped.get(grp).push(it);
  }
  function activityRow({label,amt,state,date}) {
    const transfer=/Zelle|Car Ins Reserve|Zoey Wang/i.test(label);
    const details=transfer?` data-chase-receipt data-date="${esc(date)}" data-amount="${Number(amt) || 0}" data-payee="${esc(label)}"`:'';
    const tag=transfer?'button':'div';
    return `<${tag} class="pa-ledger"${details}><span>${esc(label)}${state?`<em class="ps-declined">${esc(state)}</em>`:''}</span><b class="${amt>0&&!state?'is-pos':''}">${state?'':amt<0?'-':'+'}${usd(Math.abs(amt))}</b></${tag}>`;
  }
  let body;
  if(tab==='passes')body=[...passMap.values()].reverse().map(([brand,route,detail])=>`<article class="pa-pass"><small>${esc(brand)}</small><strong>${esc(route)}</strong><span>Justin　·　${esc(detail)}</span><div class="pa-barcode"></div></article>`).join('') || '<p class="pa-empty">暂无票券</p>';
  else if(tab==='staking')body=`<h3>Action Staking</h3>${stage.order>=9?`<article class="ps-record"><small>C9.2 · Agent authorization</small><b>${esc(accessModeLabel(modeValue(c,'C9_2_AUTH')))}</b></article>`:'<p class="pa-empty">暂无已签授权</p>'}${stage.order>=10?'<p class="pa-ledger">台北 · 老臧 <b>15% 平水换股</b></p>':''}${stage.order>=12?'<p class="pa-ledger">澳门 → 济州 <b>25% 直签备忘</b></p>':''}${stage.order>=14 && agentRevoked(c)?'<strong class="ps-revoked">[AGENT REVOKED] · 代理权已法务终止</strong>':''}${Object.values(c.stakingSheets||{}).map(p=>`<p class="pa-ledger">${esc(p.title)} <b>已签署 · Justin</b></p>`).join('')}`;
  else if(zelleConfirm) {
    body = `<article class="ch-chase-sheet ch-chase-zelle-confirm" role="status">
      <div class="ch-pay-ok"><i>${uiIcon('check')}</i><span>Zelle® Payment ${zelleConfirm.received?'Received':'Sent'}</span></div>
      <strong class="ch-chase-amt">${usd(zelleConfirm.amount)}</strong>
      <div class="ch-zelle-box">
        <div class="ch-zelle-row"><span>Recipient</span><b>${esc(zelleConfirm.to)}</b></div>
        <div class="ch-zelle-row"><span>From</span><b>${esc(zelleConfirm.source || "Total Checking (...4092)")}</b></div>
        ${zelleConfirm.conf?`<div class="ch-zelle-row"><span>Confirmation #</span><b>${esc(zelleConfirm.conf)}</b></div>`:""}
        <div class="ch-zelle-row"><span>Memo</span><b>${esc(zelleConfirm.memo || zelleConfirm.to)}</b></div>
        <div class="ch-zelle-row"><span>Date</span><b>${esc(zelleConfirm.date)}</b></div>
      </div>
      <button type="button" class="pa-chase-done" data-chase-done>Done</button>
    </article>`;
  } else body=`<article class="pa-debit pa-chase-card">
      <div class="pa-chase-top"><b>CHASE TOTAL CHECKING (...4092)</b><i class="pa-chase-mark">${appIcon('chase')}</i></div>
      <div class="pa-chase-balances">
        <div><span>Available balance</span><strong>${usd(availAmt)}</strong></div>
        <div><span>Current balance</span><b>${usd(curAmt)}</b></div>
      </div>
      <div class="pa-chase-pills" aria-label="快捷操作"><span>Pay &amp; transfer</span><span>Deposit checks</span><span>Plan &amp; track</span></div>
    </article>
    ${frozenAmt>0?`<article class="ps-record frozen ch-chase-sheet"><small>${uiIcon('lock')} USCIS Form I-539 B-2 Reserve</small><strong>${usd(frozenAmt)}</strong><em>已冻结 · 不可用于牌桌买入</em></article>`:''}
    ${(c.cardDebt>0 || fund==='FUND_CARD')?`<details class="ps-record ch-chase-sheet"><summary>Chase Sapphire Cash Advance</summary><p>Principal　${usd(2000)}</p>${c.cardDebt>0?`<p>Outstanding balance　${usd(c.cardDebt)}</p>`:''}<p>Cash Advance APR　<b>29.99% APR</b></p><small>${stage.order>2||c.axes?.originFundRepaid?'已结清':'已入账'}</small></details>`:''}
    ${c.dannyDebt>0?`<article class="ps-record ch-chase-sheet"><small>Roommate Loan · Danny</small><strong>${usd(c.dannyDebt)}</strong><em>待结清借款</em></article>`:''}
    ${bill?`<button class="pa-pay pa-chase-pay" data-pay-bill ${c.bankroll<bill.amount?'disabled':''}>${esc(bill.title)}　${usd(bill.amount)}<b>${c.bankroll<bill.amount?'余额不足':'Zelle 支付'}</b></button>`:''}
    <h3>Account activity</h3>
    <div class="ch-chase-sheet">${[...grouped.entries()].map(([dateLbl, rows]) => `<div class="pa-ledger-date">${esc(dateLbl)}</div>${rows.map(activityRow).join('')}`).join('')}</div>`;
  return `<section class="pa-page pa-wallet ${tab==='chase'?'pa-chase-theme':''}">${appHeader('Chase')}<nav class="ps-tabs">${nav}</nav><div class="pa-scroll">${body}</div></section>`;
}

function photos(stage,c) {
  const unlockedOrder = (c.completedStages?.includes('5-4') || c.endingId) ? 17 : stage.order;
  const roll = ROLL.filter(([at, file]) => {
    if (file === 'layoff_box_badge' && c.triggeredPhoneEvents?.['pe-1-1-ajie']) return true;
    if (file === 'str_wu_stove_macro' && c.deliveredSideIds?.['soc-str-wu-deposit']) return true;
    if ((file === 'accord_odometer_160k' || file === 'alhambra_balcony_dawn_beers') && (c.seenActCg?.cg_1_1_s6_sofa_arrive || c.seenActCg?.prologue_1_1)) return true;
    return at <= unlockedOrder;
  }).sort((a,b)=>b[0]-a[0]);
  if(c.axes?.ITEM_MOJAVE_GHOST_CHIP || c.flags?.ITEM_MOJAVE_GHOST_CHIP)roll.unshift([stage.order,'mojave_ghost_chip_1998','1998 年银芯泥码']);
  const captures = Object.values(c.phonePuzzle?.capturePhotos ?? {})
    .filter(item => typeof item?.src === 'string' && item.src.length > 0)
    .sort((a,b) => `${b.date ?? ''} ${b.time ?? ''}`.localeCompare(`${a.date ?? ''} ${a.time ?? ''}`));
  const items = captures.concat(roll.map(([,file,alt]) => ({src:photo(file),alt})));
  const tiles = items.map(item => {
    const src = escapeHTML(item.src), alt = esc(item.alt || '现场照片');
    return `<button data-photo-src="${src}" data-photo-alt="${alt}"><img src="${src}" alt="${alt}" loading="lazy" decoding="async"></button>`;
  }).join('');
  return `<section class="pa-page pa-photos">${appHeader('照片')}<div class="pa-scroll"><h3>最近项目 <small>${items.length} 张照片</small></h3><div class="pa-photo-grid">${tiles}</div></div></section>`;
}

// Keep the player's actual broadcast hand for later chapters, when the table and
// the session's most-recent hand have both changed.
export function rememberBroadcastHand(c, hand) {
  if (!hand?.result || !hand.sessionKey?.startsWith('tour-2-3-')) return false;
  const key = `${hand.sessionKey}|${hand.handNo}`;
  const previous = c.answeredThreads?.['reeftok-baller'];
  if (previous?.key === key) return false;
  const riverAction = hand.history?.findLast(a => a.seat === 0 && a.street === 'river' && ['call', 'raise'].includes(a.type));
  if (!riverAction) return false;
  const exchange = buildFriendHandExchange(hand, 'danny');
  if (!exchange) return false;
  (c.answeredThreads ||= {})['reeftok-baller'] = {
    key, action: riverAction.type,
    caption: `第 ${hand.handNo} 手 · ${riverAction.type === 'call' ? '河牌跟注' : '河牌加注'}。Justin复盘：“${exchange.heroText}。”`,
  };
  return true;
}

let faceArt, loadingFaceArt;
function loadFaceArt() {
  loadingFaceArt ||= import('./art/facetime-3d.mjs').then(({renderFaceTimeRemote, renderFaceTimeSelf, pauseFaceTimeRenderer}) => {
    faceArt = {renderFaceTimeRemote, renderFaceTimeSelf, pauseFaceTimeRenderer};
  }).catch(() => { loadingFaceArt = null; });
}
function portrait(ctx,w,h,time,state,self) {
  const preset = self ? state.selfPreset : state.preset;
  const daylight = ['mom_balcony_day','sora_port'].includes(preset);
  const cool = daylight || ['sgv_desk','danny_corridor','car_rain'].includes(preset);
  const wall = ctx.createLinearGradient(0,0,w,h);
  wall.addColorStop(0,cool ? '#9cabaa' : '#977449');
  wall.addColorStop(1,cool ? '#243844' : '#342024');
  ctx.fillStyle = wall; ctx.fillRect(0,0,w,h);
  ctx.save(); ctx.scale(w,h);
  if (self && state.blur && !state.flipped) ctx.filter = 'blur(4px)';
  const box = (x,y,bw,bh,color) => { ctx.fillStyle = color; ctx.fillRect(x,y,bw,bh); };
  const oval = (x,y,rx,ry,color) => { ctx.fillStyle = color; ctx.beginPath(); ctx.ellipse(x,y,rx,ry,0,0,Math.PI * 2); ctx.fill(); };
  box(.04,.08,.42,.54,'#3d3736'); box(.056,.095,.39,.505, daylight ? '#bad4c4' : '#485d70'); box(.25,.09,.014,.52,'#433c36');
  box(.05,.37,.4,.012,'#433c36'); box(.02,.65,.96,.15,'#695448'); box(.76,.47,.07,.17,'#c69c66'); oval(.8,.45,.16,.055,'#dac59d');
  if (preset?.startsWith('mom')) {
    box(.12,.55,.12,.1,'#986240');
    for(let n=0;n<6;n++) oval(.17 + Math.sin(n)*.05,.48 + Math.cos(n)*.05,.035,.06,'#506848');
  }
  ctx.filter = 'none';
  if (!(self && state.flipped)) {
    ctx.translate(.5 + .01*Math.sin(time*.9),.51 + .006*Math.cos(time));
    oval(0,.51,.45,.33,preset === 'sora_port' ? '#b7a386' : preset?.startsWith('mom') ? '#914e4c' : '#304354');
    box(-.068,.12,.136,.15,'#b98465'); oval(0,-.04,.19,.25,'#30282a'); oval(0,-.006,.165,.207,'#d0a082');
    oval(-.074,-.045,.025,.009,'#332b2b'); oval(.074,-.045,.025,.009,'#332b2b'); box(-.009,-.026,.018,.071,'#b98470');
    oval(0,.094,.056,state.speaking ? .009+.016*Math.abs(Math.sin(time*9)) : .007,'#874f4a'); oval(-.03,-.18,.16,.064,'#393033');
  }
  ctx.restore();
}

export function createPhoneApps({ getCareer, getStage, unreadCount, openThread, navigate, render, save, log, sendPhoto, sound, onCallEnded, getClock, pushDynamicEvent, openPhotoViewer, getLiveTournament, onUnlockSide, isPresentAtLiveTable = () => false }) {
  careerForCalls = getCareer;
  livePresenceForCalls = contact => Boolean(isPresentAtLiveTable?.(contact));
  let homePage = 0, flightDetail = false, walletTab = 'chase', zelleConfirm = null, noteTab = 'notes', ledgerCase = '', settingsTab = '', wifiError = '';
  let call = null, callTask = 0, callFrame = 0;
  let feedIndex = 0, sharedClip = null, comments = false, camera, frame = 0;
  let noteIndex = 0, searchPage = -1, missingQuery = '', tabSwitcher = false, mailFolder = 'inbox', mailId = null;
  let focus = { x: 0, y: 0 };
  const stageNow = () => getStage(getCareer().currentStageId);


  let puzzleInstance = null, puzzleLoading = null;
  const puzzleHostDeps = {
    getCareer, getStage:id=>getStage(id || getCareer().currentStageId),
    getClock:()=>{
      const clk=getClock?.()||{};
      const stId=getCareer()?.currentStageId;
      const stObj=getStage(stId);
      const hm=String(clk.time||'').slice(0,5);
      const isoDate=parseStageIsoDate(clk.date||clk.iso||'', stId);
      const acceptedDates=new Set(story.MYSTERY_1_STEP_2?.acceptedDates||['2026-03-28','2026-04-04']);
      const normDate=(stId==='1-2' && acceptedDates.has(isoDate) && hm>='17:15' && hm<='18:15')
        ? '2026-03-28'
        : isoDate;
      const isPac=['la','online','vegas','beverly','motel'].includes(stObj?.city||'la');
      const defaultTz=isPac ? derivePacificTzFromIso(isoDate, hm) : (clk.tz || 'PST');
      const normTz=isPac ? defaultTz : ((clk.tz==='PT' || !clk.tz) ? defaultTz : clk.tz);
      return {...clk,date:normDate,tz:normTz};
    },sound,save,
    applyEffects: effects=>applyChoiceEffects(getCareer(),effects),
    unlockThread(id,opts={}){
      const messages={
        MYS1_03_PAWNSHOP:['当铺 Sal','那只怀表停在四点十九。来之前先给我发个短信。'],
        FORENSIC_2C:['Zoey','十二点和三点。把那个钟面留好，别再靠记忆复原。'],
        FORENSIC_2D:['老臧','马尼拉的底单我收到了。等我亲自打电话对账。'],
        ROOM206:['Prof. Hal','206 的网关刚多出一台设备。你也在等凌晨那张空桌？'],
      };
      const mapped=messages[id] || (/206|hal|fiber|7025550112/i.test(id)?messages.ROOM206:null);
      if(mapped)pushDynamicEvent?.({id:mapped===messages.ROOM206?'room206-hal':id,contact:mapped[0],text:mapped[1],...opts});
      else if(opts.contact||opts.from)pushDynamicEvent?.({...opts,id});
      else (getCareer().unlockedPhoneThreads ||= {})[id]=true;
    },
    navigateHome:()=>navigate('home'),
    isPresentAtLiveTable: contact => Boolean(isPresentAtLiveTable?.(contact)),
    openThread:(contact,ctx)=>ctx?.attachment && sendPhoto?sendPhoto(contact,{type:'photo',...ctx.attachment},'照片收到了。'):openThread(contact,ctx),
  };
  function getPuzzleTools() {
    if(puzzleInstance)return puzzleInstance;
    const mod=globalThis.riverLabPuzzleTools;
    if(mod?.createPhonePuzzleTools) {
      mod.ensurePhonePuzzleStyles?.();
      puzzleInstance=mod.createPhonePuzzleTools(puzzleHostDeps);
      return puzzleInstance;
    }
    // The optional browser module mounts canvas and observes DOM replacements.
    if (!globalThis.document?.head?.append) return null;
    puzzleLoading ||= import('./phone-puzzle-tools.mjs').then(m=>{
      if(!puzzleInstance){
        m.ensurePhonePuzzleStyles?.();
        puzzleInstance=m.createPhonePuzzleTools(puzzleHostDeps);
        render();
        if(activePhoto && activePhoto.root.isConnected && !activePhoto.root.hidden) mountPhotoTool(activePhoto.root,activePhoto.src,activePhoto.alt,activePhoto.close,activePhoto.explicitId);
      }
      return puzzleInstance;
    }).catch(()=>null);
    return null;
  }
  let activePhoto=null;
  function mountPhotoTool(root,src,alt,close,explicitId='') {
    activePhoto={root,src,alt,close,explicitId};
    const pz=getPuzzleTools(), id=explicitId || src.split('/').pop()?.split('.')[0], state={src,alt,title:alt};
    if(!pz?.renderPhotoExifMarkup || !id || !src.startsWith('assets/'))return false;
    root.innerHTML=`<header class="ipv-top"><span>${esc(alt)}</span><button data-ipv-close>完成</button></header><div class="ps-exif-panel">${pz.renderPhotoExifMarkup(id,state)}</div>`;
    pz.mountPhotoExif?.(root,id,state);
    const done=root.querySelector('[data-ipv-close]');if(done)done.onclick=close;
    return true;
  }
  const social=createPhoneSocialApps({
    render,
    save,
    getPuzzleTools,
    applyEffects:applyChoiceEffects,
    openPhotoViewer,
    forumThreadMarkup,
    getLiveTournament,
    resolveZoeyClock:(c,s)=>resolveNewYorkClockForZoey(c,s),
    onUnlockSide,
    sound,
  });
  const noteTools = {
    locked:['加密备忘录','renderLockedNoteMarkup','mountLockedNote','NOTE_BARSTOW_19',2],
    clock:['钟面画板','renderClockTellBoardMarkup','mountClockTellBoard',undefined,8],
    book:['黑色硬壳方格本','renderBlackNotebookMarkup','mountBlackNotebook',0,2],
  };
  function noteToolPage(c,stage) {
    const picks=Object.entries(noteTools).filter(([,a])=>stage.order>=a[4]);
    const nav=`<nav class="ps-tabs">${[['notes','我的备忘录'],...picks.map(([id,a])=>[id,a[0]])].map(([id,label])=>`<button data-note-tab="${id}" aria-pressed="${noteTab===id}">${label}</button>`).join('')}</nav>`;
    if(noteTab==='notes')return notes(c,lifeFor(c,stage),noteIndex).replace('<div class="pa-scroll">',nav+'<div class="pa-scroll">');
    const [label,method,,arg]=noteTools[noteTab];
    const html=getPuzzleTools()?.[method]?.(arg);
    return `<section class="pa-page pa-notes pa-notes-tool">${homeLink}${nav}<div class="pa-scroll">${html || `<h3>${label}</h3><p>此记录尚未解锁。</p>`}</div></section>`;
  }
  function settingsPage(c,stage) {
    const wifi=c.axes?.unlockedRoom206Wifi;
    const row=(k,name,subtitle='')=>`<button class="ps-setting" data-settings="${k}"><b>${name}</b><span>${subtitle} ›</span></button>`;
    const wifiHere=stage.city==='vegas' && stage.order<=6;
    const receipts=[...new Set(['Danny','Zoey',...(stage.order>=5?['Sora']:[]),...Object.keys(c.readReceiptsOff||{})])];
    const forced=w=>(w==='Sora' && stage.id==='3-2') || (w==='Danny' && modeValue(c,'FLAG_AUDIT_TRAP'));
    let body;
    if(settingsTab==='cell')body=`<div class="ps-settings-group"><article class="ps-record"><b>主卡 · AT&T</b><p>+1 408-555-0183</p></article>${stage.order >= 4 ? '<article class="ps-record"><b>副卡 · Mint Mobile</b><p>+1 702-555-0149</p><small>二手交易与历史换绑短信</small></article>' : ''}</div>`;
    else if(settingsTab==='receipts')body=`<div class="ps-settings-group">${receipts.map(w=>`<button class="ps-setting" data-receipt="${esc(w)}" ${forced(w)?'disabled':''}><b>${esc(w)}</b><span>${c.readReceiptsOff?.[w]||forced(w)?'已关闭':'已开启'}</span></button>`).join('')}</div>`;
    else if(settingsTab==='wifi'||settingsTab==='password')body=wifiHere?`<div class="ps-settings-group"><div class="ps-record"><b>Paradise_Motel_Guest</b><small>1 格 · 512 kbps</small></div>${row('password','Room206_Fiber_5G',wifi?'已连接 · 1,000 Mbps':'满格 · WPA2 Enterprise')}</div>${settingsTab==='password'&&!wifi?`<form data-wifi-form class="ps-record"><label>输入网络密码<input name="password" type="password" autocomplete="off" required></label><button>加入</button><span role="status">${wifiError}</span></form>`:''}`:'<p class="ps-empty">当前地点没有可加入的网络。</p>';
    else body=`<div class="ps-settings-group">${row('wifi','无线局域网',wifi&&wifiHere?'Room206_Fiber_5G':'Wi-Fi')}${row('cell','蜂窝网络',stage.order >= 4 ? 'AT&T / Mint' : 'AT&T 5G')}${row('receipts','信息','发送已读回执')}</div>`;
    return `<section class="pa-page ps-settings pa-ios-light"><header class="ps-top">${settingsTab?'<button class="pa-back" data-settings="">‹ 设置</button>':homeLink}</header><h2>${({wifi:'无线局域网',password:'无线局域网',cell:'蜂窝网络',receipts:'信息'})[settingsTab]||'设置'}</h2><div class="pa-scroll">${body}</div></section>`;
  }
  function museum(mode,c,s) {
    const guard=c.axes?.dannyAgentMode || c.axes?.agentMode || modeValue(c,'C2_1_MODE') || c.axes?.dannyScriptMode || (c.axes?.wroteAntiSleepScript?'full_auto':'confirm_required');
    const critical=s.order>=6;
    const archivedNote = s.order>=4 ? '<p class="pa-work-note">前司账户已封存 · 当前身份：职业牌手</p>' : '';

    // 1. CloudOps -> Linear DESIGN.md
    if (mode === 'cloudops') {
      const stateBadge = critical ? 'CRITICAL' : s.order >= 2 ? 'RUNNING' : 'STANDBY';
      const stateCls = critical ? 'is-crit' : s.order >= 2 ? '' : 'is-idle';
      const logs = critical
        ? [
            ['02:14', 'ERR', 'SSO token revoked · zero badge-in 42d', true],
            ['02:04', 'WARN', 'Retry 3/3 failed (401 hospital-sso)', true],
            ['01:54', 'OK', 'Heartbeat synced · 32 portals cached', false],
          ]
        : s.order >= 2
          ? [
              ['02:10', 'OK', 'Polled 32 SoCal hospital RFPs · 0 delta', false],
              ['02:00', 'OK', `Guardrail check: ${esc(guard || 'confirm_required')}`, false],
              ['01:50', 'OK', 'Container healthy · RSS 118 MB · 42 ms', false],
            ]
          : [
              ['00:00', 'INIT', 'Container image built · awaiting deploy', false],
              ['00:00', 'IDLE', 'Watcher cron paused (600s interval)', false],
            ];
      return `<section class="pa-page pa-cloudops dmd-linear">
        <header class="pa-page-nav">${homeLink}<span class="ln-brand-pill"><i></i>OPS-204</span></header>
        <h2>CloudOps</h2>
        <p class="ln-subhead">us-west-2 · Production Agents &amp; Telemetry</p>
        <div class="pa-scroll">
          <article class="ln-card ${critical ? 'is-critical' : ''}">
            <div class="ln-card-head">
              <span class="ln-region">oregon-prod-01</span>
              <b class="ln-state ${stateCls}">● ${stateBadge}</b>
            </div>
            <strong class="ln-svc-title">hospital-bid-watcher-agent</strong>
            <p class="ln-svc-desc">${critical ? 'CRITICAL: Upstream Hospital SSO Token Revoked (42d Zero Badge-In)' : s.order < 2 ? '容器尚未挂起 · 等待部署招标巡检守护脚本' : '南加 32 家州立医院耗材门户实时轮询中'}</p>
            <div class="ln-metrics">
              <div><span>POLLING</span><b>600s</b></div>
              <div><span>GUARDRAIL</span><b>${esc(guard || 'confirm_required')}</b></div>
              <div><span>TARGETS</span><b>32 portals</b></div>
              <div><span>LATENCY</span><b>${critical ? 'ERR 401' : s.order >= 2 ? '42 ms' : '—'}</b></div>
            </div>
          </article>
          <section class="ln-log-panel" aria-label="Runtime Stream">
            <header class="ln-log-head"><span>STREAM · stdout</span><span>us-west-2</span></header>
            ${logs.map(([t, tag, msg, isErr]) => `<div class="ln-log-row ${isErr ? 'is-err' : ''}"><time>${t}</time><span><em>${tag}</em>${msg}</span></div>`).join('')}
          </section>
          <div class="ln-accent-bar">
            <span>Cluster · ${critical ? 'Action Required' : 'Read-Only Mirror'}</span>
            <b>${critical ? 'Token Expired' : 'Synced'}</b>
          </div>
        </div>
      </section>`;
    }

    // 2. EquiView -> Stripe DESIGN.md
    if (mode === 'equity') {
      return `<section class="pa-page pa-work-page dmd-stripe">
        <header class="pa-page-nav">${homeLink}<span class="st-top-badge">EQUIVIEW · READ-ONLY</span></header>
        <div class="st-hero-band">
          <small>Morgan Stanley Shareworks · Grant #2023-RSU</small>
          <h2>EquiView</h2>
          <p>归属权益总览与离岸行情快照</p>
        </div>
        <div class="pa-scroll">
          ${archivedNote}
          <article class="st-card">
            <div class="st-card-head">
              <span class="st-label">Unvested RSU · 限制性股票</span>
              <span class="st-tag danger">FORFEITED</span>
            </div>
            <strong class="st-amount is-void">$42,000.00</strong>
            <p class="st-desc">因裁员生效日早于归属节点，未归属限制性股票已全额作废收回。</p>
            <div class="st-vest-bar">
              <div class="st-vest-track"><i class="st-vest-done"></i><i class="st-vest-lost"></i></div>
              <div class="st-vest-meta"><span>已归属 25%</span><span>已作废收回 75%</span></div>
            </div>
            <div class="st-kv">
              <div><span>Grant ID</span><b>RSU-2023-MV04</b></div>
              <div><span>Termination Effective</span><b>Cliff Missed (−11d)</b></div>
            </div>
          </article>
          <article class="st-card">
            <div class="st-card-head">
              <span class="st-label">NASDAQ · MU · 离线行情快照</span>
              <span class="st-tag indigo">WATCHLIST</span>
            </div>
            <div class="st-spark-row">
              <div>
                <div class="st-ticker-price">Micron Technology</div>
                <div class="st-ticker-chg">盘后异动 −6.24%</div>
              </div>
              <svg viewBox="0 0 106 32" fill="none" aria-hidden="true">
                <path d="M2 7 L20 9 L36 6 L52 14 L68 12 L84 22 L104 27" stroke="#c53030" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                <circle cx="104" cy="27" r="2.6" fill="#c53030"/>
              </svg>
            </div>
            <p class="st-desc">财报季隐含波动率回落，期权价差较昨日收窄。</p>
            <div class="st-cta-row">已导出税务归档 · 仅离线浏览</div>
          </article>
        </div>
      </section>`;
    }

    // 5. Slack -> Superhuman DESIGN.md
    if (mode === 'slack') {
      return `<section class="pa-page pa-work-page dmd-superhuman">
        <header class="pa-page-nav">${homeLink}<span class="sh-kbd">⌘K</span></header>
        <h2>Slack</h2>
        <div class="sh-workspace-meta"><span>mountainview-eng.slack.com</span><span class="sh-kbd">SSO LOCKED</span></div>
        <div class="pa-scroll">
          ${archivedNote}
          <article class="sh-alert-card">
            <div class="sh-alert-top">
              <span class="sh-pill-err">SSO REVOKED</span>
              <span class="sh-kbd">401</span>
            </div>
            <b># risk-infra · Mountain View</b>
            <p>企业身份提供商 (Okta SSO) 已终止当前设备令牌，无法拉取历史频道消息。</p>
          </article>
          <div class="sh-list" aria-label="Locked Channels">
            <div class="sh-row is-active">
              <div class="sh-row-left"><strong># risk-infra</strong><small>最后同步 · 离职日 17:00 PT</small></div>
              <span class="sh-kbd">LOCKED</span>
            </div>
            <div class="sh-row">
              <div class="sh-row-left"><strong># oncall-prod-usw2</strong><small>权限已吊销 · 仅保留缓存摘要</small></div>
              <span class="sh-kbd">REVOKED</span>
            </div>
            <div class="sh-row">
              <div class="sh-row-left"><strong>DM · HR Offboarding Bot</strong><small>最终离职确认已归档</small></div>
              <span class="sh-kbd">ARCHIVED</span>
            </div>
          </div>
          <div class="sh-footer-bar">
            <span>Device Token Terminated</span>
            <span>Okta Verify · Offline</span>
          </div>
        </div>
      </section>`;
    }

    // 6. Calendar -> Cal.com DESIGN.md
    if (mode === 'calendar') {
      const days = [['一','16',true],['二','17',false],['三','18',false],['四','19',false],['五','20',false],['六','21',false],['日','22',false]];
      return `<section class="pa-page pa-work-page dmd-cal">
        <header class="pa-page-nav">${homeLink}<span class="cal-sync-pill"><i></i>企业同步已停用</span></header>
        <h2>日历</h2>
        <div class="pa-scroll">
          ${archivedNote}
          <div class="cal-week-strip" aria-label="本周日程">
            ${days.map(([w, d, on]) => `<div class="cal-day ${on ? 'is-today' : ''}"><span>${w}</span><b>${d}</b></div>`).join('')}
          </div>
          <article class="cal-event-card is-cancelled">
            <div class="cal-ev-top"><span>周一 · 10:00 – 10:45</span><span class="cal-ev-badge red">已取消</span></div>
            <strong><s>Risk Platform Weekly Sync (Bldg 4)</s></strong>
            <p>会议室邀请已随企业日历账户失效自动移除。</p>
          </article>
          <article class="cal-event-card is-free">
            <div class="cal-ev-top"><span>全天 · 个人空闲</span><span class="cal-ev-badge green">无冲突</span></div>
            <strong>今日无即将开始的日程</strong>
            <p>所有前司周期性站会与评审日程均已清空。</p>
          </article>
          <div class="cal-dark-footer">
            <div><small>WORKSPACE CALENDAR</small><b>仅保留本地个人日程</b></div>
            <span>已断开</span>
          </div>
        </div>
      </section>`;
    }

    // 7. Workday -> Notion DESIGN.md
    if (mode === 'workday') {
      return `<section class="pa-page pa-work-page dmd-notion">
        <header class="pa-page-nav">${homeLink}<span class="nt-crumb">HR / Offboarding</span></header>
        <div class="nt-doc-head">
          <span class="nt-doc-icon" aria-hidden="true">🗂️</span>
          <h2>Justin Chen · Employment Ended</h2>
        </div>
        <div class="pa-scroll">
          ${archivedNote}
          <div class="nt-props">
            <div class="nt-prop-row"><span>状态 Status</span><div><span class="nt-tag red">ARCHIVED</span></div></div>
            <div class="nt-prop-row"><span>医保 COBRA</span><div><span class="nt-tag yellow">60 天延续窗口</span></div></div>
            <div class="nt-prop-row"><span>税务 W-2</span><div><span class="nt-tag blue">已发至个人邮箱</span></div></div>
            <div class="nt-prop-row"><span>办公地</span><div><span class="nt-tag gray">Mountain View · Bldg 4</span></div></div>
          </div>
          <aside class="nt-callout">
            <b>Employee Self-Service · 离职归档说明</b>
            最终薪资结算单、W-2 税表与 COBRA 医疗延续通知已归档至个人邮箱。
          </aside>
          <div class="nt-section-h">Archived Documents</div>
          <div class="nt-doc-list">
            <div class="nt-doc-item"><span>最终薪资结算单 (Final Paystub)</span><small>PDF</small></div>
            <div class="nt-doc-item"><span>W-2 年度税表归档</span><small>PDF</small></div>
            <div class="nt-doc-item"><span>COBRA 医疗延续通知</span><small>60d</small></div>
          </div>
        </div>
      </section>`;
    }

    // 8. LinkedIn -> Jobright DESIGN.md
    return `<section class="pa-page pa-work-page dmd-jobright">
      <header class="pa-page-nav">${homeLink}<span class="jr-mint-pill">PROFILE PULSE</span></header>
      <div class="pa-scroll">
        ${archivedNote}
        <section class="jr-hero-dark">
          <small>LINKEDIN PREMIUM · 7D INSIGHTS</small>
          <strong>近期有 14 位同行浏览了你的档案</strong>
          <p>包含湾区基础设施猎头与前同事，档案曝光较上周上升 38%。</p>
        </section>
        <div class="jr-stats-band">
          <div class="jr-stat"><b>9</b><span>湾区 Infra</span></div>
          <div class="jr-stat"><b>3</b><span>AI 实验室</span></div>
          <div class="jr-stat"><b>2</b><span>前同事</span></div>
        </div>
        <article class="jr-mint-band">
          <b>解锁完整访客名单 · $39.99/月</b>
          <p>查看是谁搜索了「Risk Infra / Distributed Systems」并对比岗位匹配度。</p>
        </article>
        <div class="jr-cta-stack">
          <div class="jr-btn-mint">暂不订阅 Premium</div>
          <div class="jr-btn-black">保持档案低调可见</div>
        </div>
      </div>
    </section>`;
  }

  function stopFrame() {
    if (frame) globalThis.cancelAnimationFrame?.(frame);
    frame = 0;
  }
  function finishCall({ discard = false, returnTo = false } = {}) {
    const ended = call;
    if (!ended) return false;
    call = null;
    clearTimeout(callTask);
    globalThis.cancelAnimationFrame?.(callFrame);
    callFrame = 0;
    faceArt?.pauseFaceTimeRenderer?.();
    try { globalThis.riverLabVoiceover?.stop?.('facetime'); } catch { /* ignore */ }
    if (!discard && ended.status === 'dnd') {
      if (returnTo) {
        if (ended.returnToContact) openThread(ended.returnToContact, { progressive: false });
        else navigate('video');
      }
    } else if (!discard && ended.career === getCareer()) {
      ended.duration = ended.start ? fmtTime(Math.max(0, Math.floor((Date.now() - ended.start) / 1000))) : '00:00';
      ended.status = ended.start ? 'ended' : 'declined';
      (ended.career.answeredThreads ||= {})['call-' + ended.id] = true;
      log(ended.career, ended.stageKey, ended.contact, { dir: ended.outbound ? 'out' : 'in', text: ended.start ? `[FaceTime 视频通话 ${ended.duration}]` : '[FaceTime 视频通话未接通]' });
      if (returnTo) {
        if (ended.returnToContact) openThread(ended.returnToContact, { progressive: false });
        else navigate('home');
      }
    } else {
      ended.status = 'cancelled';
    }
    try {
      onCallEnded?.(ended);
    } finally {
      ended.onComplete?.(ended);
    }
    return true;
  }
  function leave({ discard = false, next } = {}) {
    stopFrame();
    if (next && next !== 'video' && (call?.status === 'ringing' || call?.status === 'dnd')) finishCall();
    camera = null;
    social.leave();
    comments = false;
    if (discard) {
      finishCall({discard});
      feedIndex = 0; sharedClip = null; searchPage = -1; missingQuery = ''; tabSwitcher = false; mailFolder = 'inbox'; mailId = null;
    }
  }
  function beginCall(spec, { outbound = false, onComplete, returnToContact = '' } = {}) {
    const c = getCareer(), stage = stageNow(), catalog = story.FACETIME_CALL_SCRIPTS || {};
    const requested = typeof spec === 'string' ? {id: spec} : spec || {};
    const saved = catalog[requested.id] || Object.values(catalog).find(s => requested.preset ? s.preset === requested.preset : s.contact === requested.contact);
    const details = {...saved, ...requested};
    const contact = phoneText(details.contact || details.from || details.caller);
    const preset = details.preset || details.remotePreset || (CALLS[details.id] && details.id) ||
      Object.keys(CALLS).find(p => CALLS[p].contact === contact && isCallPresetUnlocked(p, c)) || 'mom_kitchen';
    const fallback = CALLS[preset] || CALLS.mom_kitchen;
    if (!isPhoneContactReachable(contact || fallback.contact, c) || (outbound && livePresenceForCalls(contact || fallback.contact))) { onComplete?.({ status:'unreachable' }); return false; }
    const turns = (details.turns || []).map(turn => {
      const choices = (Array.isArray(turn) ? turn : turn.choices || []).slice(0, 4).map(ch => ({
        ...ch, heroSay: ch.heroSay || ch.sendText || ch.label, remoteReply: ch.remoteReply || ch.reply || ch.replyBeats?.join(''),
      })).filter(ch => ch.heroSay && ch.remoteReply);
      return { prompt: turn.prompt || turn.remoteSay || turn.line, choices };
    }).filter(t => t.choices.length);
    const resolvedContact = contact || fallback.contact;
    const nyClock = outbound && resolvedContact === 'Zoey' ? resolveNewYorkClockForZoey(c, stage) : null;
    call = {
      ...details, id: outbound ? 'out-' + preset : details.id || preset, contact: resolvedContact, preset, career: c, outbound, returnToContact, onComplete,
      nyClock,
      stageKey: stage.id, selfPreset: details.selfPreset || (stage.city === 'motel' ? 'motel_dark' : stage.city === 'taipei' ? 'hero_plane' : ['macau','jeju'].includes(stage.city) ? 'macau_suite' : stage.act === 1 ? 'sgv_desk' : 'sgv_desk'),
      status: nyClock?.asleep ? 'dnd' : 'ringing', turnIdx: 0, start: 0, busy: false, speaking: false, flipped: false, muted: false, blur: false,
      caption: details.openingLine || details.opening || details.greeting || details.lines?.[0]?.text || turns[0]?.prompt || fallback.opening,
      openingVoEn: details.lines?.[0]?.voEn || details.openingVoEn || fallback.openingVoEn || '',
      turns: [...turns, ...fallback.turns.slice(turns.length).map(choices => ({choices}))],
    };
    loadFaceArt();
    if (outbound && call.status === 'ringing') callTask = setTimeout(connect, 900);
  }
  function connect() {
    if (call?.status !== 'ringing') return;
    clearTimeout(callTask);
    call.status = 'connected'; call.start = Date.now(); call.speaking = true;
    const active = call;
    const firstLine = active.lines?.[0];
    let voPromise = null;
    try {
      voPromise = globalThis.riverLabVoiceover?.speakFaceTimeLine?.({
        speaker: firstLine?.speaker || active.contact,
        text: firstLine?.text || active.caption,
        voEn: firstLine?.voEn || active.openingVoEn,
        callId: active.id,
        lineIndex: 0,
      });
    } catch { /* ignore */ }
    waitCallVo(voPromise, { fallbackMs: 1850, breathMs: 180 }).then(() => {
      if (call === active) {
        active.speaking = false;
        if (!active.minimized) render();
      }
    });
    render();
  }
  function say(index) {
    const active = call, choice = active?.turns[active.turnIdx]?.choices[index];
    if (!choice || active.status !== 'connected' || active.busy) return;
    clearTimeout(callTask);
    active.muted = false; active.busy = true; active.speaking = false;
    active.caption = '我：' + choice.heroSay;
    if (choice.effects && active.career) {
      applyChoiceEffects(active.career, choice.effects);
      save?.();
    }
    let heroVo = null;
    try {
      heroVo = globalThis.riverLabVoiceover?.speakFaceTimeLine?.({
        speaker: 'Justin',
        text: choice.heroSay,
        voEn: choice.heroVoEn,
        callId: active.id,
      });
    } catch { /* ignore */ }
    if (choice.flipCamera) active.flipped = true;
    if (choice.blur || choice.blurBackground || choice.label?.startsWith('开启背景虚化')) active.blur = true;
    render();
    waitCallVo(heroVo, { fallbackMs: 1350, breathMs: 240 }).then(() => {
      if (call !== active) return;
      active.speaking = true; active.mood = choice.mood || active.mood;
      active.caption = `${active.contact}：${choice.remoteReply}`;
      let remoteVo = null;
      try {
        remoteVo = globalThis.riverLabVoiceover?.speakFaceTimeLine?.({
          speaker: active.contact,
          text: choice.remoteReply,
          voEn: choice.remoteVoEn,
          callId: active.id,
        });
      } catch { /* ignore */ }
      if (!active.minimized) render();
      waitCallVo(remoteVo, { fallbackMs: 1850, breathMs: 220 }).then(() => {
        if (call !== active) return;
        active.speaking = false; active.busy = false; active.turnIdx++;
        if (active.turns[active.turnIdx]?.prompt) active.caption = `${active.contact}：${active.turns[active.turnIdx].prompt}`;
        if (!active.minimized) render();
      });
    });
  }
  function feedClips(stage) {
    const clips = CLIPS.filter(x => x.at <= stage.order);
    if (sharedClip && (!sharedClip.at || sharedClip.at <= stage.order) && !clips.some(c => c.id === sharedClip.id)) clips.push(sharedClip);
    return clips;
  }
  function enter(mode, {returnToContact = '', callContact = '', callSpec, onComplete, clip, txHash} = {}) {
    const c = getCareer(), stage = stageNow();
    if (mode === 'video') {
      if (callSpec) {
        finishCall();
        beginCall(callSpec, {onComplete,returnToContact});
      } else if (!call) {
        const storyCall = pendingCall(c, stage);
        if (storyCall && (!callContact || storyCall.contact === callContact)) beginCall(storyCall, {returnToContact});
        else if (callContact) beginCall({contact: callContact}, {outbound: true,returnToContact});
      }
    }
    if (mode === 'reeftok' && clip) {
      const id = clip.clipId || 'shared-' + (clip.title || 'video');
      sharedClip = CLIPS.find(x => x.id === id) || {id, src: clip.src, by: clip.author || 'ReefTok', title: clip.title || '视频片段', comments: [], reply: '看到了。'};
      feedIndex = feedClips(stage).findIndex(x => x.id === id);
    }
    if (socialModes.has(mode)) social.enter(mode);
    if (mode === 'wallet') { walletTab='chase'; zelleConfirm=null; }
    if (mode === 'settings') { settingsTab=''; wifiError=''; }
    if (mode === 'safari') ledgerCase=txHash || '';
    if (mode === 'notes') {noteIndex=0; noteTab='notes';}
    if (mode === 'camera') {
      camera = {returnToContact, zoom: 1, shot: '', city: location(c,stage), scene: stage.sceneId || stage.city};
      focus = {x:0,y:0};
    }
  }
  function video() {
    if (call && !isPhoneContactReachable(call.contact, getCareer())) finishCall({discard:true});
    if (!call) {
      const cNow = getCareer(), stNow = stageNow();
      const contacts = Object.entries(CALLS).filter(([preset, spec]) => isCallPresetUnlocked(preset, cNow) && canVideoCall(spec.contact, cNow));
      return `<section class="pa-page pa-video pa-recents">${appHeader('FaceTime')}<div class="pa-scroll"><h3>通话记录</h3>${contacts.map(([preset,{contact}]) => {
        const sub = contact === 'Zoey'
          ? (() => {
              const ny = resolveNewYorkClockForZoey(cNow, stNow);
              if (ny.inLaPier) return `圣莫尼卡栈桥 ${ny.ptLabel} · 待飞纽约`;
              return ny.asleep ? `纽约 ${ny.nyLabel} · 睡眠勿扰` : `纽约 ${ny.nyLabel} · 可视频连线`;
            })()
          : 'FaceTime 视频通话';
        return `<button class="pa-recent" data-dial="${preset}">${hasPortrait(contact) ? contactAvatar(contact) : `<i>${esc(contact === '老臧' ? '臧' : contact[0])}</i>`}<span><b>${esc(contact)}</b><small>${esc(sub)}</small></span>${icon('video')}</button>`;
      }).join('')}</div></section>`;
    }
    const remote = `<canvas class="pa-ft-remote" aria-label="${esc(call.contact)}的视频"></canvas>`;
    if (call.status === 'dnd') {
      return `<section class="pa-video pa-ringing pa-dnd" data-call-state="dnd">${remote}
        <header><small>${uiIcon('moon')} 睡眠专注模式 · 跨时区保护</small><h2>${esc(call.contact)}</h2>
        <p>纽约当地时间 <b>${esc(call.nyClock?.nyLabel || '05:30 ET')}</b>（美西 ${esc(call.nyClock?.ptLabel || '02:30 PT')}）<br>对方已开启睡眠勿扰，请在美西傍晚 16:00–21:30 PT 回拨</p></header>
        <div class="pa-ring-actions"><button data-call="decline"><i>${icon('end')}</i>不吵她了，返回</button></div></section>`;
    }
    if (call.status === 'ringing') return `<section class="pa-video pa-ringing${call.returnToContact ? ' pa-ringing-compact' : ''}" data-call-state="ringing">${remote}
      <header><small>FaceTime 视频通话…</small><h2>${esc(call.contact)}</h2><p>${call.outbound ? (call.nyClock ? (call.nyClock.inLaPier ? `正在呼叫 · 圣莫尼卡栈桥 ${esc(call.nyClock.ptLabel)}…` : `正在呼叫 · 纽约 ${esc(call.nyClock.nyLabel)}…`) : '正在呼叫…') : '视频来电'}</p></header>
      <div class="pa-ring-actions"><button data-call="decline"><i>${icon('end')}</i>${call.outbound ? '取消' : '拒绝'}</button>
      ${call.outbound ? '' : `<button data-call="accept"><i>${icon('accept')}</i>接听</button>`}</div></section>`;
    const choices = call.turns[call.turnIdx]?.choices || [];
    const subTag = call.nyClock ? (call.nyClock.inLaPier ? `FaceTime · 栈桥 ${esc(call.nyClock.ptLabel)}　` : `FaceTime · 纽约 ${esc(call.nyClock.nyLabel)}　`) : 'FaceTime　';
    return `<section class="pa-video" data-call-state="connected">${remote}
      <div class="pa-call-head"><b>${esc(call.contact)}</b><span>${subTag}<time data-duration></time></span><button data-call="pip">${icon('pip')} 小窗多任务</button></div>
      <div class="pa-pip"><canvas class="pa-ft-self" aria-label="我的镜头"></canvas><small>${call.flipped ? '后置' : '我'}</small></div>
      <div class="pa-call-bottom"><p aria-live="polite">${esc(call.caption)}</p><div class="pa-call-pills">
      ${call.busy ? '' : choices.length ? choices.map((ch,i) => `<button data-say="${i}">${esc(ch.label || ch.heroSay)}</button>`).join('') : '<button class="pa-finish" data-call="end">好了先这样，挂断电话 →</button>'}</div>
      <div class="pa-controls">${[['mic', '静音', call.muted], ['flip', '翻转', call.flipped], ['blur', '人像', call.blur], ['end', '挂断', false]].map(([id,label,on]) => `<button data-call="${id}" aria-pressed="${on}"><i>${icon(id)}</i>${label}</button>`).join('')}</div></div></section>`;
  }
  function mountCall(shell,mode) {
    if (call && !isPhoneContactReachable(call.contact, getCareer())) finishCall({discard:true});
    globalThis.cancelAnimationFrame?.(callFrame);
    const floating = shell.querySelector('#iosFloatingCall');
    const active = call;
    const mini = active?.status === 'connected' && mode !== 'video';
    floating.hidden = !mini;
    if (!mini && floating.firstChild) floating.replaceChildren();
    if (!active || (mode !== 'video' && !mini)) return;
    active.minimized = mini;
    if (active.presentation === undefined) active.presentation = shell.querySelector('#slStageLayer');
    const root = mini ? floating : shell.querySelector('#iosViewport');
    if (mini) {
      if (!floating.firstChild) floating.innerHTML = `<button data-call="expand" aria-label="展开 FaceTime">
        <canvas class="pa-ft-remote"></canvas><span class="pa-float-label"></span></button>
        <button data-call="end" aria-label="挂断小窗通话">×</button>`;
      floating.querySelector('[data-call="expand"]').onclick = () => navigate('video');
      floating.querySelector('[data-call="end"]').onclick = () => finishCall({returnTo:true});
      floating.querySelector('.pa-float-label').textContent = active.contact;
    }
    const remote = root.querySelector('.pa-ft-remote');
    const self = root.querySelector('.pa-ft-self');
    const timer = root.querySelector('[data-duration]');
    const remoteCtx = remote?.getContext?.('2d');
    const selfCtx = self?.getContext?.('2d');
    let previous = -Infinity;
    const selfState = {}, remoteState = {};
    const paint = (canvas,ctx,now,isSelf) => {
      if (!ctx || !canvas.clientWidth || !canvas.clientHeight) return;
      const scale = Math.min(globalThis.devicePixelRatio || 1,1.5);
      const w = Math.round(canvas.clientWidth * scale), h = Math.round(canvas.clientHeight * scale);
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      const painter = isSelf ? faceArt?.renderFaceTimeSelf : faceArt?.renderFaceTimeRemote;
      const vo = globalThis.riverLabVoiceover;
      const voActive = Boolean(vo?.isSpeaking?.('facetime'));
      const voSelf = voActive && Boolean(vo?.isSpeaking?.('facetime', 'Justin'));
      const state = isSelf ? selfState : remoteState;
      if (isSelf) {
        state.selfPreset = active.selfPreset;
        state.flipped = active.flipped; state.blur = active.blur; state.muted = active.muted;
        state.speaking = voActive ? voSelf : (active.busy && !active.speaking);
      } else {
        Object.assign(state, active, { speaking: voActive ? !voSelf : active.speaking });
      }
      if (painter) painter(ctx,w,h,now/1000,state);
      else portrait(ctx,w,h,now/1000,state,isSelf);
    };
    function tick(now) {
      if (active !== call || !root.isConnected) return;
      // A scripted call can be skipped while another app occupies the viewport.
      if (mini && active.presentation && !active.presentation.isConnected) {
        finishCall();
        floating.hidden = true;
        return;
      }
      if (!document.hidden && now - previous >= 1000/30 - 1) {
        previous = now;
        paint(remote,remoteCtx,now,false); paint(self,selfCtx,now,true);
        if (timer) {
          const label = fmtTime(Math.max(0,Math.floor((Date.now()-active.start)/1000)));
          if (timer.textContent !== label) timer.textContent = label;
        }
      }
      if (typeof globalThis.window?.requestAnimationFrame === 'function') callFrame = window.requestAnimationFrame(tick);
    }
    tick(performance.now());
  }

  function reef(c, stage) {
    const clips = feedClips(stage);
    feedIndex = Math.min(feedIndex, clips.length - 1);
    const clip = clips[feedIndex], entry = c.reefTok?.[clip.id] || {};
    const broadcast = clip.id === 'baller' && c.answeredThreads?.['reeftok-baller'];
    const remarks = broadcast?.action === 'raise' ? ['Valley夜猫：卧槽这哥们不是以前写代码的吗？河牌这一下真敢打。', ...clip.comments.slice(1)] : clip.comments;
    const creatorInitial = esc((clip.by || 'R').slice(0, 1).toUpperCase());
    return `<section class="pa-feed dmd-spotify" data-clip="${esc(clip.id)}">
      <img class="pa-clip-image" src="${esc(clip.src || photo(clip.photo))}" alt="" decoding="async"><canvas class="pa-reef-visualizer" aria-hidden="true"></canvas>
      <header>${homeLink}<span class="sp-top-pills"><span class="sp-pill is-on">为你推荐</span><span class="sp-pill">ReefTok</span></span></header>
      <div class="pa-clip-actions"><button data-like aria-pressed="${!!entry.like}" aria-label="喜欢">${icon('heart')}<small>${entry.like ? '已喜欢' : '喜欢'}</small></button><button data-comments>${icon('chat')}<small>评论</small></button></div>
      <div class="pa-clip-copy">
        <div class="sp-creator-row"><span class="sp-creator-dot" aria-hidden="true">${creatorInitial}</span><b>@${esc(clip.by)}</b><span class="sp-now-tag">${feedIndex + 1} / ${clips.length}</span></div>
        <p>${esc(broadcast?.caption || clip.title)}</p>
        <div class="sp-progress-bar" aria-hidden="true"><i></i></div>
        <div class="sp-nav-row"><button data-step="-1">▲ 上一条</button><button data-step="1">▼ 下一条</button></div>
      </div>
      ${comments ? `<aside class="pa-comments"><header><b>评论</b><button data-comments>关闭</button></header>${remarks.map(line => `<p>${esc(line)}</p>`).join('')}${entry.replied ? `<p><b>Justin</b>　${esc(clip.reply)}</p>` : `<button data-comment-reply>回复 · ${esc(clip.reply)}</button>`}</aside>` : ''}</section>`;
  }
  function cameraView() {
    const contacts = [...new Set([camera.returnToContact, '老妈', 'Danny', 'Mirage 戒网瘾五排群', 'Sora'].filter(n => n && isPhoneContactReachable(n, getCareer()) && !isPresentAtLiveTable?.(n)))];
    return `<section class="pa-camera"><header>${homeLink}<b>相机</b></header>
      <div class="pa-viewfinder">${camera.shot ? `<img src="${esc(camera.shot)}" alt="现场照片">` : `${sceneCanvas(camera.scene)}<i class="pa-reticle" hidden></i>`}</div>
      ${camera.shot ? `<div class="pa-share"><header><b>发送现场照片</b><button data-retake>重拍</button></header>${contacts.map(n => `<button data-share="${esc(n)}">发送给 ${esc(n)} ›</button>`).join('')}</div>` :
      `<div class="pa-camera-foot"><div class="pa-zoom">${[0.5,1,2].map(z => `<button data-zoom="${z}" aria-pressed="${camera.zoom === z}">${z}×</button>`).join('')}</div><button class="pa-shutter" aria-label="拍摄现场照片" data-shutter></button></div>`}</section>`;
  }
  function flight(stage) {
    const passes = Object.values(story.WALLET_PASSES || {}).filter(p => p.kindType === 'flight' && STAGES.find(s => s.id === p.stageId)?.order <= stage.order);
    const pass = passes.at(-1), live = stage.id === '4-2';
    const statusText = pass ? (live ? 'IN FLIGHT' : 'ARRIVED') : 'STANDBY';
    return `<section class="pa-page pa-flight dmd-tesla"><header class="pa-page-nav"><button class="pa-back" data-nav="home">‹ 主屏幕</button><span class="ts-status-dot"><i></i>${statusText}</span></header><div class="pa-scroll">${!pass ? '<h2>Flighty</h2><p class="pa-empty">暂无航班<br>登机牌添加至钱包后在这里查看航程。</p>' : flightTrackerMarkup({airline:pass.carrier + ' · ' + (pass.code || ''),fromCode:pass.from.split(' ')[0],toCode:pass.to.split(' ')[0], progress:live ? .78 : 1,altitude:live ? '36,000 ft' : '已落地',speed:live ? '542 kt' : '—',eta:live ? '2 小时 45 分' : '已到达'}) + `<button class="pa-flight-details" data-flight-detail>${flightDetail ? '收起' : '查看'}航班详情 ›</button>${flightDetail ? `<p class="ts-flight-meta">座位 ${esc(pass.seat)} · ${esc(pass.gate)}<br>登机时间 ${esc(pass.boarding)}</p>` : ''}`}</div></section>`;
  }
  function markup(mode, c, stage) {
    if (socialModes.has(mode)) return social.markup(mode, c, stage);
    if (mode === 'flighty') return flight(stage);
    if (mode === 'settings') return settingsPage(c,stage);
    if (['cloudops','equity','slack','calendar','linkedin','workday'].includes(mode)) return museum(mode,c,stage);
    if (mode === 'safari' && ledgerCase) {
      const ledgerHtml = getPuzzleTools()?.renderLedgerExplorerMarkup?.(ledgerCase);
      return ledgerHtml
        ? `<section class="pa-page pa-safari dmd-coinbase-host"><div class="pa-scroll">${ledgerHtml}</div></section>`
        : `<section class="pa-page pa-safari dmd-coinbase-host"><header class="pa-page-nav">${homeLink}</header><div class="pa-scroll"><p>未找到已缓存的交易。</p></div></section>`;
    }
    if (mode === 'keypad') return getPuzzleTools()?.renderPhoneKeypadMarkup?.('keypad') || `<section class="pa-page">${appHeader('电话')}<div class="pa-scroll"><h3>最近通话</h3>${Object.values(CALLS).filter(v=>isPhoneContactReachable(v.contact,c)).map(v=>`<p>${esc(v.contact)}</p>`).join('')}<h3>语音信箱</h3><p>没有新留言</p></div></section>`;
    if (mode === 'video') return video();
    if (mode === 'wallet') return wallet(c, stage, walletTab, zelleConfirm);
    if (mode === 'photos') return photos(stage,c);
    const life = lifeFor(c, stage);
    if (mode === 'safari') return safari(life, searchPage, tabSwitcher, missingQuery);
    if (mode === 'notes') return noteToolPage(c,stage);
    if (mode === 'mail') return mail(c, life, mailFolder, mailId);
    if (mode === 'alarms') return alarms(c, life);
    if (mode === 'reeftok') return reef(c, stage);
    if (mode === 'camera') {
      if (camera) {
        const clk = puzzleHostDeps.getClock();
        const hm = String(clk.time || '').slice(0, 5);
        const acceptedDates = new Set(story.MYSTERY_1_STEP_2?.acceptedDates || ['2026-03-28', '2026-04-04']);
        if (stage?.id === '1-2' && acceptedDates.has(clk.date) && hm >= '17:15' && hm <= '18:15') {
          camera.clock = { ...clk, date: '2026-03-28' };
          camera.targetId ||= 'SCAN_I5_WINGED_BULL';
          if (camera.scene === stage.city || camera.scene === stage.sceneId) camera.scene = '';
        }
      }
      return getPuzzleTools()?.renderCameraMarkup?.(camera) || cameraView();
    }
    return home(c, stage, unreadCount(c),homePage);
  }
  function animate(root, mode) {
    const canvas = root.querySelector('canvas.pa-scene,canvas.pa-reef-visualizer');
    const ctx = canvas?.getContext?.('2d');
    if (!ctx) return;
    const painter = getScenePainter(canvas.dataset.scene);
    const visualizer = canvas.classList.contains('pa-reef-visualizer');
    const reduced = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let last = -Infinity;
    function paint(now) {
      if (!canvas.isConnected) return;
      if (now - last >= 1000/30 - 1 && !document.hidden) {
        last = now;
        const w = Math.max(1, Math.round(canvas.clientWidth * 1.5)), h = Math.max(1, Math.round(canvas.clientHeight * 1.5));
        if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
        let live = false;
        if (visualizer) {
          ctx.clearRect(0,0,w,h);
          ctx.fillStyle = '#1db954cc';
          for (let i=0;i<24;i++) {
            const height = (8 + 18*Math.abs(Math.sin(now/350+i*.67)))*h/500;
            ctx.fillRect(w*.07+i*w*.012,h*.16-height,w*.006,height);
          }
        } else live = painter(ctx, w, h, now / 1000, mode === 'camera' ? focus : {});
        if (mode === 'camera') canvas.dataset.liveScene = live ? 'yes' : 'no';
      }
      if (!reduced && typeof globalThis.window?.requestAnimationFrame === 'function') frame = window.requestAnimationFrame(paint);
    }
    paint(performance.now());
  }

  function mount(root, mode, c, stage) {
    stopFrame();
    const bind = (sel, fn) => root.querySelectorAll(sel).forEach(el => el.addEventListener('click', () => fn(el)));
    if (mode === 'settings') {
      bind('[data-settings]',el=>{settingsTab=el.dataset.settings;wifiError='';render();});
      bind('[data-receipt]',el=>{const off=c.readReceiptsOff ||= {};off[el.dataset.receipt]=!off[el.dataset.receipt];save?.();render();});
      root.querySelector('[data-wifi-form]')?.addEventListener('submit',ev=>{
        ev.preventDefault();
        const input=ev.currentTarget.querySelector('input').value, ssid='Room206_Fiber_5G';
        const verified=getPuzzleTools()?.verifyWifiCipher?.(ssid,input);
        if (verified===true || verified?.ok===true || input.trim()==='Hammer2004') {
          if(!c.axes?.unlockedRoom206Wifi){
            Object.assign(c.axes ||= {},{unlockedRoom206Wifi:true,BUFF_204_FIBER:true}); save?.();
            puzzleHostDeps.unlockThread('ROOM206');
          }
          settingsTab='wifi';wifiError='';
        }else wifiError='密码不正确';
        render();
      });
    }
    if (mode==='keypad') {getPuzzleTools()?.mountPhoneKeypad?.(root);return;}
    if (mode==='camera' && getPuzzleTools()?.mountCamera && !root.querySelector('.pa-viewfinder')) {
      if (camera) {
        const clk = puzzleHostDeps.getClock();
        const hm = String(clk.time || '').slice(0, 5);
        const acceptedDates = new Set(story.MYSTERY_1_STEP_2?.acceptedDates || ['2026-03-28', '2026-04-04']);
        if (stage?.id === '1-2' && acceptedDates.has(clk.date) && hm >= '17:15' && hm <= '18:15') {
          camera.clock = { ...clk, date: '2026-03-28' };
          camera.targetId ||= 'SCAN_I5_WINGED_BULL';
          if (camera.scene === stage.city || camera.scene === stage.sceneId) camera.scene = '';
        }
      }
      root.querySelector('[data-pz-view="camera"]')?.classList.add('pa-camera');
      root.querySelector('[data-pz="shutter"]')?.classList.add('pa-shutter');
      getPuzzleTools().mountCamera(root,camera);
      const syncZoomAttrs = () => root.querySelectorAll('[data-pz="focal"]').forEach(btn => {
        if (btn.dataset.value) btn.setAttribute('data-zoom', btn.dataset.value);
      });
      syncZoomAttrs();
      root.addEventListener('click', () => setTimeout(syncZoomAttrs, 0));
      return;
    }
    if(mode==='notes'){
      bind('[data-note-tab]',el=>{noteTab=el.dataset.noteTab;render();});
      if(noteTab!=='notes'){const [,,method,arg]=noteTools[noteTab];getPuzzleTools()?.[method]?.(root,arg);return;}
    }
    if(mode==='safari' && ledgerCase){getPuzzleTools()?.mountLedgerExplorer?.(root,ledgerCase);return;}
    if (socialModes.has(mode)) {
      social.mount(root,mode,c,stage);
      return;
    }
    if (mode === 'home') bind('[data-home-page]',el=>{homePage=Number(el.dataset.homePage);render();});
    if (mode === 'flighty') bind('[data-flight-detail]',()=>{flightDetail=!flightDetail;render();});
    if (mode === 'wallet') bind('[data-wallet-tab]',el=>{walletTab=el.dataset.walletTab; zelleConfirm=null; render();});
    if (mode === 'wallet') bind('[data-chase-done]',()=>{zelleConfirm=null; render();});
    if (mode === 'wallet') bind('[data-chase-receipt]',el=>{
      const amount=Number(el.dataset.amount),label=el.dataset.payee;
      const party=/Car Ins Reserve/i.test(label)?'Danny':label.replace(/ · 归还$/,'');
      zelleConfirm={amount:Math.abs(amount),received:amount>0,to:amount>0?'Justin':party,
        source:amount>0?(/Danny/.test(party)?'Tax & Car Ins Reserve':party):'Total Checking (...4092)',memo:label,date:el.dataset.date || getClock?.()?.date};
      render();
    });
    if (mode === 'wallet') bind('[data-pay-bill]', () => {
      if (stageNow().id !== stage.id || !payCareerBill(c,stage.bill,stage.id).ok) return;
      log(c,stage.id, '银行 · 尾号4092', { dir: 'out', attach: { type: 'transfer', service:'Chase · Zelle®', title: stage.bill.title, amount: stage.bill.amount, done: true } });
      zelleConfirm = {
        amount: stage.bill.amount,
        to: stage.bill.title,
        conf: `ZL${String(stage.id).replace('-', '')}4092`,
        date: getClock?.()?.date || '今天',
      };
      sound?.play('ios_pay'); render();
    });
    if (mode === 'safari') {
      const life = lifeFor(c, stage);
      const select = (i, missing = '') => { searchPage = i; missingQuery = missing; tabSwitcher = false; render(); };
      const form = root.querySelector('[data-safari-search]');
      const input = form.querySelector('input');
      input.addEventListener('focus', () => input.select());
      form.addEventListener('submit', event => {
        event.preventDefault();
        const q = input.value.trim().toLowerCase();
        if (!q) return select(-1);
        if (/^(?:0x|txhash|case_)|archipelago/i.test(q)) {ledgerCase=input.value.trim();render();return;}
        if (/twoplustwo|2\+2|desertrail|artie|论坛/i.test(q)) {navigate('twoplustwo');return;}
        const query = life.recent.findIndex(text => text.toLowerCase().includes(q));
        if (query >= 0) return select(-2 - query);
        const tab = life.tabs.findIndex(([title,host]) => [title,host].some(text => text?.toLowerCase().includes(q)));
        select(tab, tab < 0 ? input.value.trim() : '');
      });
      bind('[data-query]', el => select(Number(el.dataset.query)));
      bind('[data-recent]', el => {
        select(-2 - Number(el.dataset.recent));
      });
      bind('[data-tabs]', () => { tabSwitcher = !tabSwitcher; render(); });
      bind('[data-search-home]', () => select(-1));
    }
    if (mode === 'notes') bind('[data-note-id]', el => { noteIndex = Number(el.dataset.noteId); render(); });
    if (mode === 'notes') bind('[data-note-check]', el => {
      (c.noteChecks ||= {})[el.dataset.noteCheck] = el.getAttribute('aria-checked') !== 'true';
      save?.(); render();
    });
    if (mode === 'mail') {
      bind('[data-mail-folder]', el => { mailFolder = el.dataset.mailFolder; mailId = null; render(); });
      bind('[data-mail-id]', el => {
        mailId = el.dataset.mailId;
        (c.mailRead ||= {})[mailId] = true;
        save?.(); render();
      });
      bind('[data-mail-back]', () => { mailId = null; render(); });
      bind('[data-mail-archive]', el => {
        (c.mailFolders ||= {})[mailId] = el.dataset.mailArchive;
        mailId = null; save?.(); render();
      });
    }
    if (mode === 'alarms') bind('[data-alarm]', el => {
      (c.alarmSwitches ||= {})[el.dataset.alarm] = el.getAttribute('aria-checked') !== 'true';
      save?.(); render();
    });
    if (mode === 'video') {
      bind('[data-dial]', el => {
        const preset = el.dataset.dial === 'mom_kitchen' && location(c,stage) === 'motel' ? 'mom_balcony_day' : el.dataset.dial;
        beginCall({preset}, {outbound:true}); render();
      });
      bind('[data-say]', el => say(Number(el.dataset.say)));
      bind('[data-call]', el => {
        const action = el.dataset.call;
        if (action === 'accept') connect();
        else if (action === 'end' || action === 'decline') finishCall({returnTo: true});
        else if (action === 'pip') navigate('home');
        else {
          const key = {mic: 'muted', flip: 'flipped', blur: 'blur'}[action];
          if (call && key) { call[key] = !call[key]; render(); }
        }
      });
    }
    if (mode === 'reeftok') {
      const clips = feedClips(stage), clip = clips[feedIndex];
      function step(n) { comments = false; feedIndex = (feedIndex + n + clips.length) % clips.length; render(); }
      bind('[data-step]', el => step(Number(el.dataset.step)));
      bind('[data-comments]', () => { comments = !comments; render(); });
      const record = () => ((c.reefTok ||= {})[clip.id] ||= {});
      bind('[data-like]', () => { const e = record(); e.like = !e.like; save?.(); render(); });
      bind('[data-comment-reply]', () => { record().replied = true; save?.(); render(); });
      const feed = root.querySelector('.pa-feed');
      let y = null;
      feed.addEventListener('touchstart', e => { y = e.touches[0].clientY; }, { passive: true });
      feed.addEventListener('touchend', e => {
        const dy = y == null ? 0 : y - e.changedTouches[0].clientY;
        if (!comments && Math.abs(dy) > 42) step(Math.sign(dy));
      });
      feed.addEventListener('wheel', e => {
        if (comments || Math.abs(e.deltaY) < 15 || performance.now() < wheelAfter) return;
        e.preventDefault(); wheelAfter = performance.now() + 550; step(Math.sign(e.deltaY));
      }, { passive: false });
    }
    if (mode === 'camera') {
      const finder = root.querySelector('.pa-viewfinder');
      const canvas = finder.querySelector('canvas');
      const scale = () => { if (canvas) canvas.style.transform = `scale(${camera.zoom / 0.5})`; };
      scale();
      bind('[data-zoom]', el => { camera.zoom = Number(el.dataset.zoom); render(); });
      finder.addEventListener('click', e => {
        if (camera.shot) return;
        const rect = finder.getBoundingClientRect(), x = (e.clientX - rect.left) / rect.width, y = (e.clientY - rect.top) / rect.height;
        focus = { x: x * 2 - 1, y: y * 2 - 1 };
        const point = finder.querySelector('.pa-reticle');
        point.style.left = `${x * 100}%`; point.style.top = `${y * 100}%`; point.hidden = false;
      });
      bind('[data-shutter]', () => {
        if (camera.shot) return;
        let src = photo(CITY_PHOTOS[camera.city]);
        if (canvas?.dataset.liveScene === 'yes' && canvas.width > 1 && canvas.height > 1) {
          const capture = document.createElement('canvas'), zoom = camera.zoom / 0.5;
          capture.width = Math.min(540, canvas.width); capture.height = Math.round(capture.width * canvas.height / canvas.width);
          const w = canvas.width / zoom, h = canvas.height / zoom;
          capture.getContext('2d').drawImage(canvas, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h, 0, 0, capture.width, capture.height);
          src = capture.toDataURL('image/jpeg', 0.72);
        }
        camera.shot = src; sound?.play('button'); render();
        root.querySelector('.pa-viewfinder')?.animate?.([{ opacity: 0.12 }, { opacity: 1 }], 220);
      });
      bind('[data-retake]', () => { camera.shot = ''; render(); });
      bind('[data-share]', el => {
        if (!camera.shot || !isPhoneContactReachable(el.dataset.share, getCareer()) || isPresentAtLiveTable?.(el.dataset.share)) return;
        const recipient = el.dataset.share, src = camera.shot, city = camera.city;
        camera.shot = '';
        const replies = {
          '老妈': `原来${CITIES[city].name.split(' · ')[0]}是这个样子。照片我存了，你爸回来我给他看。`,
          Danny: city === 'vegas' ? '就这个路口！右转进去，我在门口等你。' : '你站那儿别动，这个角度好。下回我也来拍一张。',
          'Mirage 戒网瘾五排群': '阿靖：认出来了！哪天带我们也去走一圈。',
          Sora: '光刚刚好。下次一起走到这里的时候，帮我也拍一张吧。',
        };
        sendPhoto(recipient, { type: 'photo', src, alt: `${CITIES[city].name} · 现场照片` }, replies[recipient] || '看到了。原来你今天在这边，路上慢点。');
      });
    }
    animate(root, mode);
  }
  let wheelAfter = 0;
  return { enter, leave, markup, mount, mountCall, finishCall, mountPhotoTool, clearPhoto:()=>{activePhoto=null;} };
}
