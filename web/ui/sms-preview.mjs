// Direct Mount of Genuine In-Game Phone (`createPhoneUI` from `web/ui/phone.mjs`)
// Zero custom shell duplication — uses the exact phone component, ResizeObserver sheet push-up,
// persona reading/typing cadence, sound engine, inbox/home/apps, and forensic EXIF `ⓘ` drawer.

import { createCareerState } from '../core/career.mjs';
import { createPhoneUI } from './phone.mjs';
import { createSound } from './sound.mjs';
import * as phonePuzzleToolsMod from './phone-puzzle-tools.mjs';
import { INK_STORY_DATA as CH1_DISC } from '../core/story/compiled/ch1_discoveries.ink.mjs';
import { INK_STORY_DATA as CH1_1 } from '../core/story/compiled/ch1_1_mainline.ink.mjs';
import { INK_STORY_DATA as CH1_2 } from '../core/story/compiled/ch1_2_mainline.ink.mjs';
import { INK_STORY_DATA as CH1_3 } from '../core/story/compiled/ch1_3_mainline.ink.mjs';
import { INK_STORY_DATA as CH2_1 } from '../core/story/compiled/ch2_1_mainline.ink.mjs';

globalThis.riverLabPuzzleTools = phonePuzzleToolsMod;
phonePuzzleToolsMod.ensurePhonePuzzleStyles?.();
globalThis.__riverLabPhoneSpeedScale = 1;

const SCENES = {
  discoveries: [
    {
      id: 'disc-wu',
      title: '★ 吴太退押金（点照片 ⓘ 解锁隐藏选项）',
      sub: '不点 ⓘ 仅退 $1130/$1350；点 ⓘ 高亮日期退全款 $1580',
      data: CH1_DISC,
      knot: 'wu_deposit_intro',
      stageId: '1-1',
      contact: '南湾房东吴太',
      channel: 'sms',
      seedIn: [{ who: '南湾房东吴太', text: '小陈啊，在洛杉矶那边安顿好了吧？新工作找得怎么样啦？' }],
      bankroll: 1200,
    },
    {
      id: 'disc-ramen',
      title: 'Danny：隔墙静电与大一辛拉面火警',
      sub: '入住第 4 晚 · 19块9 化纤被与抱锅背处分',
      data: CH1_DISC,
      knot: 'danny_ramen_night',
      stageId: '1-1',
      contact: 'Danny',
      channel: 'imessage',
      seedIn: [
        { who: 'Danny', text: '别翻身了大哥' },
        { who: 'Danny', text: '隔着墙都能听见你那床19块9被子噼里啪啦带闪电💀' },
      ],
      bankroll: 1200,
    },
    {
      id: 'disc-chen',
      title: '烧腊陈叔：留靓叉烧头',
      sub: '地道粤语手写短信',
      data: CH1_DISC,
      knot: 'chen_roast_pork',
      stageId: '1-2',
      contact: '烧腊陈叔',
      channel: 'sms',
      seedIn: [
        { who: '烧腊陈叔', text: '阿廷' },
        { who: '烧腊陈叔', text: '啱出炉留咗盒靓燶边叉烧头喺铺头，路过六八八入嚟攞啦👍' },
      ],
      bankroll: 3800,
    },
    {
      id: 'disc-wrapper',
      title: '白嫖套壳厂路演欠费当场停服瓜',
      sub: '冷幽默现世报',
      data: CH1_DISC,
      knot: 'wrapper_founder_karma',
      stageId: '1-1',
      contact: 'Danny',
      channel: 'imessage',
      seedIn: [{ who: 'Danny', text: '笑死我了刚刷论坛吃了个巨爽的瓜💀' }],
      bankroll: 1600,
    },
  ],
  ch11: [
    { id: '11-s1', title: 'S1 · Mark Lin 锁屏私信', sub: '半夜锁名单 + Kevin 打听权限 + 留私人邮箱', data: CH1_1, knot: 's1_mark_lin_after_mail', stageId: '1-1', contact: 'Mark Lin', channel: 'imessage', bankroll: 3200 },
    { id: '11-s3-mom', title: 'S3 · 老妈山药排骨汤与君子兰', sub: '代购辅酶胶囊 + 辞老刘睡书房 · 零期权剧透', data: CH1_1, knot: 's3_mom_sms', stageId: '1-1', contact: '老妈', channel: 'sms', bankroll: 3200 },
    { id: '11-s3-ajie', title: 'S3 · 阿杰被裁噩耗与股票归零', sub: '差 11 天 $42k 作废 + Kevin 当场抢代码', data: CH1_1, knot: 's3_ajie_layoff', stageId: '1-1', contact: '阿杰', channel: 'imessage', bankroll: 3200 },
    { id: '11-s4-move', title: 'S4 · 深夜退租与拧死漏水阀', sub: '吴太涨租 $2950 + 宜家 0 元自提 + *0824 密码', data: CH1_1, knot: 's4_danny_move', stageId: '1-1', contact: 'Danny', channel: 'imessage', bankroll: 1950 },
    { id: '11-s5-i5', title: 'S5 · 五号公路老妈问候', sub: '凯特尔曼城风声 + 半夜抱枕头睡书房伏笔', data: CH1_1, knot: 's5_mom_i5_call', stageId: '1-1', contact: '老妈', channel: 'sms', bankroll: 1900 },
    { id: '11-s7-wrapper', title: 'S7 · 415 套壳厂骗周末白嫖网关', sub: '卡 60 天倒计时吸血 · 删空拉黑或冷刺揭穿', data: CH1_1, knot: 's7_wrapper_startup', stageId: '1-1', contact: '+1 (415) 890-4312', channel: 'sms', bankroll: 1820 },
    { id: '11-s8-danny', title: 'S8 · 圣盖博晚霞 Danny 堵车闲聊', sub: '盘出一楼周叔车库与水下一千四老底', data: CH1_1, knot: 's8_danny_sunset', stageId: '1-1', contact: 'Danny', channel: 'imessage', bankroll: 1800 },
    { id: '11-s9-zoey', title: 'S9 · 深夜翻看 Zoey 主页与私信', sub: '吐槽晒工牌 + 红马克杯旧照 + 凌晨私信', data: CH1_1, knot: 's9_zoey_ig_dm', stageId: '1-1', contact: 'Danny', channel: 'imessage', bankroll: 1800 },
    { id: '11-s10-ajie', title: 'S10 · 车库局间隙阿杰雨夜二波被裁', sub: '林哥八年被踢红眼眶 vs 一楼车库塑料筹码', data: CH1_1, knot: 's10_ajie_wave2', stageId: '1-1', contact: '阿杰', channel: 'imessage', bankroll: 240 },
  ],
  ch12: [
    { id: '12-s1-zoey', title: 'S1 · Zoey 三年破冰闲聊', sub: 'ENTJ 冷幽默 · 菠萝包 vs 曼哈顿贝果', data: CH1_2, knot: 's1_zoey_icebreak', stageId: '1-2', contact: 'Zoey', channel: 'imessage', vars: { zoey_ins_state: 'accidental_2023' }, bankroll: 1223.2 },
    { id: '12-s2b-zoey', title: 'S2B · 找 Zoey 借 $2,000 对暗号验身', sub: '大一辛拉面火警防盗号 · 干脆秒转留分寸', data: CH1_2, knot: 's2b_fund_zoey', stageId: '1-2', contact: 'Zoey', channel: 'imessage', bankroll: 23.2 },
    { id: '12-s2b-danny', title: 'S2B · 找 Danny 借 $2,000 掏车险底钱', sub: '水单露馅半年车险户 · 损友共患难', data: CH1_2, knot: 's2b_fund_danny', stageId: '1-2', contact: 'Danny', channel: 'imessage', bankroll: 23.2 },
    { id: '12-s2b-dad', title: '★ S2B · 盗刷副卡查出老爸 0DTE 爆仓', sub: '-$4.62M 凌晨交割单 · 拨爸 / 拨妈 / 沉默暗战', data: CH1_2, knot: 's2b_fund_dad_card_choice', stageId: '1-2', contact: '老陈头', channel: 'sms', bankroll: 23.2 },
    { id: '12-s3-zoey', title: 'S3 · Zoey 退回 $100（“我又不开当铺”）', sub: '传销窝冷幽默 · 远期记账不快餐约饭', data: CH1_2, knot: 's3_repay_zoey', stageId: '1-2', contact: 'Zoey', channel: 'imessage', bankroll: 5828.5 },
    { id: '12-s4-savoy', title: 'S4 · 夏蕙 CASH ONLY 露馅分摊 $1,450', sub: '掏 $5 社死 + 拆穿外圈百家乐 + 进军大场', data: CH1_2, knot: 's4_savoy_rent', stageId: '1-2', contact: 'Danny', channel: 'imessage', bankroll: 4378.5 },
    { id: '12-s5-oliver', title: 'S5 · 简餐吧偶遇校友 Oliver', sub: '氧气瓶阿婆与冻水饺老哥 · 埋线线上常规桌', data: CH1_2, knot: 's5_oliver_contact', stageId: '1-2', contact: 'Oliver', channel: 'imessage', bankroll: 11300 },
    { id: '12-s6-danny', title: 'S6 · 凌晨两点 Danny 挤牙膏首借 $3,000', sub: '铁盒老本洗白 · 三路线收束', data: CH1_2, knot: 's6_danny_loan_3000', stageId: '1-2', contact: 'Danny', channel: 'imessage', bankroll: 4200 },
  ],
  ch13: [
    { id: '13-s1-oliver', title: 'S1 · Oliver 四宫格六人常规桌指路', sub: '50NL ~280手/h · 拒碰极速桌盯死范围', data: CH1_3, knot: 's1_oliver_online_start', stageId: '1-3', contact: 'Oliver', channel: 'imessage', bankroll: 1080 },
    { id: '13-s1-danny', title: 'S1 · Danny 搬 27 寸副屏与夏蕙鸡饭', sub: '承接借钱余波 · 抢范围位置 vs 赌场扒皮', data: CH1_3, knot: 's1_danny_monitor_savoy', stageId: '1-3', contact: 'Danny', channel: 'imessage', bankroll: 780 },
    { id: '13-s1-mom', title: 'S1 · 老妈甜玉米炖小排砂锅照', sub: '纯主妇家常 · 零股票期权剧透', data: CH1_3, knot: 's1_mom_ribs_night', stageId: '1-3', contact: '老妈', channel: 'sms', bankroll: 780 },
    { id: '13-s3-shove', title: 'S3 · 熟人“没牌就梭哈”戏谑敷衍', sub: '心境选项：外人当笑话听，关门不再求人', data: CH1_3, knot: 's3_shove_banter_brushoff', stageId: '1-3', contact: 'Oliver', channel: 'imessage', bankroll: 615 },
    { id: '13-s3-ai', title: '★ S3 · Gemini × GPT 凌晨四点录屏扒皮', sub: '$30 伙食费阈值 + 降级 25NL 切 BB + 4.8s 锁', data: CH1_3, knot: 's3_ai_video_autopsy', stageId: '1-3', contact: 'Gemini × GPT · 复盘终端', channel: 'ai_terminal', bankroll: 615 },
    { id: '13-s3-zoey', title: 'S3 · LA 凌晨三点白水蛋 ↔ NY 早六点地铁', sub: '跨时差松快闲聊 · 零抓马撒谎', data: CH1_3, knot: 's3_zoey_3am_eggs', stageId: '1-3', contact: 'Zoey', channel: 'imessage', bankroll: 4200 },
    { id: '13-s4-dad', title: '★ S4 · 老爸无声拍来《民法大全》批注照', sub: '「善弈者不败于局中，败于帐下埋金。」点 ⓘ 查看', data: CH1_3, knot: 's4_dad_corpus_photo', stageId: '1-3', contact: '老陈头', channel: 'sms', bankroll: 32600 },
    { id: '13-s5-danny', title: 'S5 · WSOP 前夜装车与 $1,200 房租缺口', sub: '明算账挂账 vs 爽快替垫 · 冲向赌城热浪', data: CH1_3, knot: 's5_danny_vegas_pack', stageId: '1-3', contact: 'Danny', channel: 'imessage', bankroll: 32600 },
  ],
  ch21: [
    { id: '21-s1-pool', title: 'S1 · 后街 $69 干泳池老酒店与三大牌室', sub: '$45 干泳池度假费 + 百乐宫/永利/阿丽雅疯人班', data: CH2_1, knot: 's1_danny_drained_pool', stageId: '2-1', contact: 'Danny', channel: 'imessage', bankroll: 32400 },
    { id: '21-s1-ajie', title: 'S1 · 圣何塞雨夜 Bay 101 霓虹与阿杰', sub: '前司师弟晚班问候 · INFP-T 零粗口克制回应', data: CH2_1, knot: 's1_ajie_bay101', stageId: '2-1', contact: '阿杰', channel: 'imessage', bankroll: 32400 },
    { id: '21-s2-vent', title: 'S2-0 · 5/10 连遭三次透视级秒弃收工夜聊', sub: '下桌走向春山路前 · 4.8s 节拍未乱却底牌透明', data: CH2_1, knot: 's2_danny_soulread_vent', stageId: '2-1', contact: 'Danny', channel: 'imessage', bankroll: 30200 },
    { id: '21-s2-ray', title: '★ S2-A · 老 Ray 点破大拇指掐顶码马脚', sub: '1921 摩根银元 + 胶布苦练 + 指路永利 10/25', data: CH2_1, knot: 's2_old_ray_tell', stageId: '2-1', contact: '老 Ray', channel: 'sms', bankroll: 30200 },
    { id: '21-s2-mom', title: 'S2-B · 老妈冰镇西瓜与老爸戒酒关书房', sub: '初夏蓝绣球 + 书房计算器核旧账 · 零期权剧透', data: CH2_1, knot: 's2_mom_watermelon', stageId: '2-1', contact: '老妈', channel: 'sms', bankroll: 30200 },
    { id: '21-s3-sora', title: '★ S3 · 凌晨辣豆腐汤与 Sora $20 芥末赌约', sub: '点照片 ⓘ 动态解锁私密厅黑卡质问 · 周五邀约', data: CH2_1, knot: 's3_sora_wasabi_bet', stageId: '2-1', contact: 'Sora', channel: 'imessage', bankroll: 58400 },
    { id: '21-s4-zoey', title: 'S4 · 曼哈顿凌晨暴雨 Zoey 截稿与赌城之约', sub: '慢火温茶反差 · 埋线 2-3 六月科技峰会首餐', data: CH2_1, knot: 's4_zoey_ny_rain', stageId: '2-1', contact: 'Zoey', channel: 'imessage', bankroll: 84000 },
    { id: '21-s5-danny', title: '★ S5-A · 顶层车库 Danny 疯人班输九千借一万', sub: '点借条 ⓘ 动态解锁 02:18 重买单拆穿 · [C4.1]', data: CH2_1, knot: 's5_danny_garage_10k', stageId: '2-1', contact: 'Danny', channel: 'imessage', bankroll: 96400 },
    { id: '21-s5-vouch', title: '★ S5-B · 沙漠破晓向老 Ray 求保 50/100 直播局', sub: 'Ink LIST 线索汇总 · 直指下一章 2-2《黄金注》', data: CH2_1, knot: 's5_ray_50_100_vouch', stageId: '2-1', contact: '老 Ray', channel: 'sms', bankroll: 86400 },
    { id: '21-disc-hal', title: '支线 · 206 房退休数学教授跳闸与买马盘暗警', sub: '千兆光纤密码 Euler1707 · 伏笔第三幕七打一围猎', data: CH2_1, knot: 'disc_21_room206_hal', stageId: '2-1', contact: 'Prof. Hal · 206', channel: 'sms', bankroll: 58400 },
    { id: '21-disc-chen', title: '支线 · 688 烧腊陈叔太空炉新鸭与盯紧阿 Dan', sub: '地道粤语 SMS · 廿四小时唔落闸最磨定力', data: CH2_1, knot: 'disc_21_chen_688_watch', stageId: '2-1', contact: '烧腊陈叔', channel: 'sms', bankroll: 58400 },
    { id: '21-disc-oliver', title: '支线 · 校友 Oliver 论坛热帖与深码博弈复盘', sub: '联动 TellDiscipline 状态 · 六月夏赛换股钩子', data: CH2_1, knot: 'disc_21_oliver_vegas_meta', stageId: '2-1', contact: 'Oliver', channel: 'imessage', bankroll: 84000 },
  ],
};

const stageHost = document.getElementById('phoneStageHost');
const stBankrollEl = document.getElementById('stBankroll');
const stFlagsEl = document.getElementById('stFlags');

const sound = createSound({ volume: 0.65 });
let career = createCareerState();
let activeScene = SCENES.discoveries[0];

const fmtMoney = (n) => '$' + Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function syncSidebarState() {
  if (stBankrollEl) stBankrollEl.textContent = fmtMoney(career.bankroll);
  const discovered = new Set();
  for (const [k, v] of Object.entries(career.flags || {})) {
    if (v === true) discovered.add(k);
  }
  for (const [k, v] of Object.entries(career.axes || {})) {
    if (v === true) discovered.add(k);
  }
  if (stFlagsEl) stFlagsEl.textContent = discovered.size ? [...discovered].join(', ') : '无';
}

const phone = createPhoneUI(stageHost, {
  getCareer: () => career,
  isRoomOpen: () => false,
  alwaysOpen: true,
  sound,
  onSave: () => syncSidebarState(),
});

async function startScene(scene) {
  activeScene = scene;
  career = createCareerState();
  career.currentStageId = scene.stageId || '1-1';
  career.bankroll = scene.bankroll ?? 1200;
  career.messages = [];
  career.chatLog = {};
  career.flags = {};
  syncSidebarState();

  document.querySelectorAll('.pv-scene-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.sceneId === scene.id);
  });

  phone.resetState();
  await phone.playInkThread(scene.data, scene.knot, {
    stageId: scene.stageId || '1-1',
    contact: scene.contact || 'Danny',
    channel: scene.channel || '',
    seedIn: scene.seedIn || [],
    vars: scene.vars || null,
    onEffect: () => syncSidebarState(),
    onDone: () => syncSidebarState(),
  });
}

function populateGroup(containerId, list) {
  const box = document.getElementById(containerId);
  if (!box) return;
  for (const scene of list) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'pv-scene-btn';
    btn.dataset.sceneId = scene.id;
    btn.innerHTML = `${esc(scene.title)}<small>${esc(scene.sub)}</small>`;
    btn.addEventListener('click', () => startScene(scene));
    box.appendChild(btn);
  }
}

populateGroup('sceneListDiscoveries', SCENES.discoveries);
populateGroup('sceneListCh11', SCENES.ch11);
populateGroup('sceneListCh12', SCENES.ch12);
populateGroup('sceneListCh13', SCENES.ch13);
populateGroup('sceneListCh21', SCENES.ch21);

document.querySelectorAll('.pv-speed-btn[data-speed]').forEach((btn) => {
  btn.addEventListener('click', () => {
    globalThis.__riverLabPhoneSpeedScale = Number(btn.dataset.speed) || 1;
    document.querySelectorAll('.pv-speed-btn[data-speed]').forEach((b) => b.classList.toggle('active', b === btn));
  });
});

document.getElementById('navHomeBtn')?.addEventListener('click', () => phone.open('home'));
document.getElementById('navInboxBtn')?.addEventListener('click', () => phone.open('list'));
document.getElementById('replaySceneBtn')?.addEventListener('click', () => startScene(activeScene));

const urlScene = new URLSearchParams(window.location.search).get('scene');
const allScenes = [...SCENES.discoveries, ...SCENES.ch11, ...SCENES.ch12, ...SCENES.ch13, ...SCENES.ch21];
const initial = allScenes.find((s) => s.id === urlScene) || SCENES.discoveries[0];
startScene(initial);
