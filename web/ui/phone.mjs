import * as careerCore from '../core/career.mjs';
import {
  CITIES, STAGES, getStage,
  payCareerBill, pickPhoneChoice, chooseSurvivalRoute,
  buildFriendHandExchange,
} from '../core/career.mjs';
import {
  getStageScript, BACKSTORY_THREADS, CH11_FREE_ROAM_NODES, SIDE_THREADS,
  CH12_DEEPENING_TREES, CH12_STRANGERS, CH12_MYSTERY_THREADS, applyT0Effects,
} from '../core/story/index.mjs';
import { createPhoneApps, ensurePhoneAppStyles, canVideoCall, rememberBroadcastHand, agentRevoked, accessModeLabel, receiptMarkup, isZoeySleepFocusAt } from './phone-apps.mjs';
import { soraAccountGone, bindPhonePhotoFallbacks, phoneText, isJumboEmojiText } from './phone-social-apps.mjs';
import {
  computeTypingMs,
  computeReadPauseMs,
  computeBurstGapMs,
  computeHumanKeyDelays,
  computeBackspaceDelays,
  isCarrierSmsContact,
  getPlaybackSpeedScale,
  advanceClockOrganic,
  clockGapMinutes,
} from './phone-screenlife.mjs';
import { contactAvatar, ensureContactAvatarStyles, hasPortrait, uiIcon } from './screenlife-icons.mjs';
import { esc as escapeHTML, money } from './format.mjs';
import { createInkSession } from '../core/story/ink-runtime.mjs';
import { resolveInkCardAttachment } from './phone-ink-cards.mjs';

const CH12_FREE_ROAM_NODES = [
  ...(CH12_DEEPENING_TREES || []),
  ...(CH12_STRANGERS || []),
  ...(CH12_MYSTERY_THREADS || []),
];
const ALL_SIDE_THREADS = [...(SIDE_THREADS || []), ...(CH11_FREE_ROAM_NODES || []), ...CH12_FREE_ROAM_NODES];

const esc = value => escapeHTML(phoneText(value));

function normalizeContact(name) {
  const raw = String(name || '').trim();
  if (/^(elena|sora)$/i.test(raw)) return 'Sora';
  return phoneText(careerCore.normalizeContactName?.(raw) ?? (raw === '妈' ? '老妈' : raw));
}

const STAGE_CLOCK_TABLE = Object.fromEntries([
  ['1-1','2026-02-11','08:32','AT&T 5G',41], ['1-2','2026-03-28','17:42','AT&T 5G',64],
  ['1-3','2026-04-20','02:15','AT&T 5G',79,'Wi-Fi'], ['2-1','2026-05-06','02:35','T-Mobile 5G',58,'1格'],
  ['2-2','2026-06-13','01:15','T-Mobile 5G',84], ['2-3','2026-06-25','19:45','T-Mobile 5G',72],
  ['3-1','2026-07-18','20:50','AT&T 5G',52], ['3-2','2026-07-26','01:42','AT&T LTE',11],
  ['4-1','2026-10-25','19:20','AT&T 5G',88], ['4-2','2026-11-20','20:00','中華電信 5G',76,'UTC+8'],
  ['4-3','2027-03-04','00:45','Orange 5G',91,'UTC+1'], ['4-4','2027-05-16','21:10','CTM 5G',85,'T8 风球'],
  ['5-1','2027-06-05','21:04','SKT 5G',63,'UTC+9'], ['5-2','2027-06-12','23:05','SKT 5G',74,'UTC+9'],
  ['5-3','2027-07-16','23:48','T-Mobile 5G',37], ['5-4','2027-07-17','05:12','T-Mobile 5G',94],
].map(([id,iso,time,carrier,bat,netMode='']) => {
  const d = new Date(iso+'T12:00:00Z');
  const date = `${d.getUTCMonth()+1}月${d.getUTCDate()}日 星期${'日一二三四五六'[d.getUTCDay()]}`;
  const tz = {'4-2':'CST','4-3':'CET','4-4':'HKT','5-1':'KST','5-2':'KST','1-1':'PST'}[id] || 'PDT';
  return [id,{iso,time,date,carrier,bat,netMode,tz}];
}));
const STORY_CLOCK = Object.fromEntries(STAGES.map(s => [s.city, STAGE_CLOCK_TABLE[s.id]]));
const SGV_GROUP = '山谷大道老街坊短信群 (14人)';
function isSmsContact(name) {
  return name === SGV_GROUP || isCarrierSmsContact(name);
}
function secondaryLine(name,c) {
  return ['Clara Vance','Evelyn','Eli','Marty'].includes(name) || /杀猪盘|\+855/.test(name)
    || c.messages?.some(m => normalizeContact(m.from) === name && m.simLine === 'sub');
}
function failedLine(contact,c,stage) {
  return (contact === 'Danny' && stage.order >= 15 && c.axes?.dannyBlocked)
    || (contact === 'Sora' && stage.order < 11 && soraAccountGone(c));
}
const nextFrame = fn => typeof globalThis.window?.requestAnimationFrame === 'function' ? window.requestAnimationFrame(fn) : fn();
const LIFE_ONLY_CONTACTS = new Set(['老妈', '妈', 'Mirage 戒网瘾五排群', '开黑小分队', '阿杰']);

const barcelonaReplies = [
  { stance:'ZERO', label:'不用换卡试探。明天公开桌上见。', reply:'应该的。我欠你的。明天一号桌见。', effects:{ego:12,rep:-2} },
  { stance:'EXPOSE', label:'我要那张签单原件，把那晚的账说清楚。', reply:'四十万，是家里断供留下的旧债。你手上的钟面和底单，我们逐笔对。', effects:{ego:6,zoey:6,rep:-4} },
  { stance:'CLOSURE', label:'我听。说完，明天到太阳底下好好打一场。', reply:'是家里那四十万旧债。我坐在白墙下面想了七个月，今天终于说出口了。', effects:{ego:-10,rep:12} },
];
function soraStance(c) {
  return c.axes?.FLAG_SORA_STANCE || c.flags?.FLAG_SORA_STANCE || c.FLAG_SORA_STANCE;
}
function authoredThreads(c,stage) {
  const items=[];
  if(stage.order>=15 && (c.gates?.G4==='4B'||agentRevoked(c)||((c.axes?.danny ?? 40)<25))) {
    items.push({stageId:'5-3',from:SGV_GROUP,beats:['烧腊陈叔：那八万块里有我换明炉的钱。','周叔：先把转账回执都留着，慢慢说。','月嫂林姐：我手机里还有上周那张。','五金老赵：发票和收条，我拍到一个相册了。','Danny：周叔，我欠的不会算在廷哥头上。']});
  }
  if(stage.order>=11)items.push({stageId:'4-3',from:'Sora',beats:['是我。这个 +34 的号刚开。海边那排白墙，你还认得吧。']});
  if(stage.order>=15 || c.completedStages?.includes('5-2')) {
    const stance=soraStance(c);
    if(stance==='ZERO') items.push({stageId:'5-2',from:'Triton Poker Series',beats:['Final Table Update: Sora Lin finishes 4th ($512,000).']});
    else items.push({stageId:'5-2',from:'Sora',beats:stance==='EXPOSE'?
      ['第四名。税后奖金够把家里最后一点尾账平了。','回加州读完艺术史。恭喜你拿到三叉戟，陈廷。']:
      ['西归浦的风太大。我用奖金买回一台九四年的旧胶片机。','下个月回维加斯，把最后那条金手链拿下来。再见啦，查士丁尼。'],
      attachment:stance==='CLOSURE'?{type:'photo',src:'assets/photos/jeju_basalt_fog.jpg',caption:'西归浦的黑色玄武岩海岸'}:undefined});
  }
  return items.filter(m=>!c.messages?.some(existing=>existing.stageId===m.stageId && normalizeContact(existing.from)===m.from));
}

function cleanDirectLabel(raw = '') {
  return String(raw || '')
    .replace(/^\s*(?:回复|回)\s*[：:]\s*/, '')
    .replace(/^\s*回[“"「『](.+)[”"」』]\s*$/, '$1')
    .replace(/^\s*[“"](.+)[”"]\s*$/, '$1')
    .trim();
}
const OFFICIAL_CONTACTS = new Set([
  'KPC 赛事官方', 'APT 赛务中心', '系统提醒', 'Chase · 尾号4092',
  'Shinhwa Resort', 'Les A 赛务台', 'GGPoker 官方', 'WSOP 赛务台',
]);
const isOfficial = name => OFFICIAL_CONTACTS.has(name) || /Hotel|Resort|赛务|赛事|银行|Chase|系统|官方/.test(name || '');
const isGroupThread = name => /群|三人组|小分队|\(\d+人\)/.test(name || '');

function parseGroupSpeaker(text, isGroup) {
  const raw = String(text || '');
  if (!isGroup) return { speaker: '', body: raw };
  const m = /^([A-Za-z0-9\u4e00-\u9fa5·_\s]{1,14})[：:]\s*(.+)$/s.exec(raw);
  if (!m) return { speaker: '', body: raw };
  return { speaker: m[1].trim(), body: m[2].trim() };
}

const BILL_PAYEE = {
  'la-rent-1': 'Danny',
  'la-rent-1-2': 'Danny',
  'vegas-motel': 'Danny',
  'ept-euro-trip': '老臧',
  'jeju-shinhwa': 'Shinhwa Resort',
};

const SWAP_CONTACT = { danny: 'Danny', sora: 'Sora' };
const REVIEW_FRIEND_ID = { '老 Ray': 'oldRay', Sora: 'sora', Danny: 'danny', '老臧': 'arron' };

const SPECIAL_INITIALS = {
  '老 Ray': 'R', '老臧': '臧',
  '烨哥': '烨', '谭轩': '谭', '谭老板': '谭', '妈': '妈', '老妈': '妈',
  'Mirage 戒网瘾五排群': '群',
};

function initialsOf(name = '?') {
  const s = String(name).trim();
  if (SPECIAL_INITIALS[s]) return SPECIAL_INITIALS[s];
  if (s.endsWith('群') || s.includes('小分队') || s.includes('三人组')) return '群';
  if (/^[A-Za-z]/.test(s)) {
    return s.split(/\s+/).slice(0, 2).map(w => w[0].toUpperCase()).join('');
  }
  return s.slice(0, 1) || '?';
}

function derivePacificTz(isoOrDate, hmStr = '12:00') {
  const s = String(isoOrDate || '').trim();
  let md = '';
  const isoM = /^(\d{4})-(\d{2})-(\d{2})/.exec(s);
  if (isoM) {
    md = `${isoM[2]}-${isoM[3]}`;
  } else {
    const cnM = s.match(/(?:(\d{4})年)?\s*(\d{1,2})月\s*(\d{1,2})日/);
    if (cnM) md = `${cnM[2].padStart(2, '0')}-${cnM[3].padStart(2, '0')}`;
  }
  if (!md) return 'PST';
  const hm = String(hmStr || '12:00').slice(0, 5);
  if (md === '03-08') return hm >= '02:00' ? 'PDT' : 'PST';
  if (md > '03-08' && md < '11-01') return 'PDT';
  if (md === '11-01') return hm < '02:00' ? 'PDT' : 'PST';
  return 'PST';
}

function stageClock(stageId,c=null) {
  const stage = getStage(stageId);
  const base = STAGE_CLOCK_TABLE[stageId] || STORY_CLOCK[stage?.city] || STAGE_CLOCK_TABLE['1-1'];
  const live = c?.liveStageClock?.[stageId];
  const clock = {...base, ...(typeof live === 'string' ? {time:live} : live)};
  if (typeof live === 'object' && live?.date && !live?.iso) {
    const cnM = String(live.date).match(/(?:(\d{4})年)?\s*(\d{1,2})月\s*(\d{1,2})日/);
    if (cnM) {
      const yr = cnM[1] || String(base.iso || '2026-02-11').slice(0, 4);
      clock.iso = `${yr}-${cnM[2].padStart(2, '0')}-${cnM[3].padStart(2, '0')}`;
    }
  }
  if (stageId === '1-1' && clock.time === '20:25') Object.assign(clock,{bat:68,iso:'2026-03-14',date:'3月14日 星期六'});
  if (stageId === '1-2' && clock.time === '23:52') Object.assign(clock,{bat:22,time:'23:52',iso:'2026-04-12',date:'4月12日 星期日'});
  if (['la','online','vegas','beverly','motel'].includes(stage?.city || 'la')) {
    const explicitTz = typeof live === 'object' && live?.tz && live.tz !== 'PT' ? live.tz : '';
    clock.tz = explicitTz || derivePacificTz(clock.iso || clock.date, clock.time);
  }
  if (stageId === '1-1' && /I-5/.test(c?.screenlifeScene || '')) clock.carrier = 'AT&T LTE';
  if (stageId === '2-1' && c?.axes?.unlockedRoom206Wifi) clock.netMode = 'Wi-Fi (千兆)';
  if (stageId === '5-4' && (clock.time === '05:45' || c?.endingId)) Object.assign(clock,{time:'05:45',iso:'2027-07-18',date:'7月18日 星期日'});
  clock.locked = ['3-1','3-2','5-1','5-3'].includes(stageId) && c?.inFaradayBag === true;
  if (clock.locked) Object.assign(clock,{carrier:'无服务',netMode:'屏蔽袋已锁'});
  return clock;
}

function shortDateOf(dateStr = '') {
  const m = /(\d+月\d+日)/.exec(String(dateStr));
  return m ? m[1] : String(dateStr).split(/[·\s]+/)[0] || '早前';
}

function splitIntoBeats(textOrMsg) {
  if (typeof textOrMsg === 'object' && Array.isArray(textOrMsg?.beats) && textOrMsg.beats.length) {
    return textOrMsg.beats;
  }
  const raw = String(typeof textOrMsg === 'string' ? textOrMsg : (textOrMsg?.text || '')).trim();
  if (!raw) return [];
  if (raw.length <= 28) return [raw];
  const parts = raw.split(/(?<=[。！？?!])/).map(s => s.trim()).filter(Boolean);
  if (parts.length <= 1) return [raw];
  const out = [];
  for (const p of parts) {
    if (out.length && out[out.length - 1].length + p.length < 34) out[out.length - 1] += p;
    else out.push(p);
  }
  return out.slice(0, 5);
}

// Photo enclosures for older authored threads that predate explicit attachment fields.
const SIDE_PHOTOS = {
  'side-mom-act2': [1, 'mom_winter_balcony', '家里的阳台'],
  'side-mom-act3': [0, 'mom_dad_parcel', '爸爸的新包裹'],
  'side-mom-act8': [0, 'mom_typhoon_tv', '电视上的台风预报'],
  'north_stream_watch': [0, 'danny_stream_tv', '直播回放'],
};
function getMsgTurns(m, c = null) {
  const mode = c?.axes?.dannyAgentMode || 'confirm_required';
  const mapChoice = ch => ({
    ...ch,
    label: cleanDirectLabel(ch.label || ch.sendText),
    ...('sendText' in ch ? { sendText: ch.sendText ? cleanDirectLabel(ch.sendText) : '' } : {}),
  });
  if (Array.isArray(m?.turns) && m.turns.length) {
    const enclosure = SIDE_PHOTOS[m.id];
    const hasExplicitPhoto = m.turns.some(t => t?.attachment?.type === 'photo');
    return m.turns.map((t,i) => {
      const modeBeats = t.beatsByAgentMode?.[mode] || t.beatsByAgentMode?.confirm_required;
      const beats = Array.isArray(modeBeats) && modeBeats.length
        ? modeBeats
        : (Array.isArray(t.beats) && t.beats.length ? t.beats : splitIntoBeats(t.text || ''));
      return {
        id: t.id, hesitateDraft: t.hesitateDraft, clockTime: t.clockTime, silenceType: t.silenceType,
        beats,
        attachment: t.attachment || (!hasExplicitPhoto && enclosure?.[0] === i ? { type: 'photo', src: `assets/photos/${enclosure[1]}.jpg`, alt: enclosure[2] } : null),
        choices: Array.isArray(t.choices) && t.choices.length
          ? t.choices.slice(0, 4).map(mapChoice)
          : null,
      };
    });
  }
  return [{
    hesitateDraft: m?.hesitateDraft,
    beats: splitIntoBeats(m),
    attachment: m?.attachment || null,
    choices: Array.isArray(m?.choices) && m.choices.length
      ? m.choices.slice(0, 4).map(mapChoice)
      : null,
  }];
}

// Include consecutive narrative beats up to the next choice. A named sibling is
// entered only by a choice that references it, so an unlabelled leaf can end a branch.
function turnRun(turns, start, branched = false) {
  const path = [];
  for (let i = start; i >= 0 && i < turns.length; i++) {
    path.push(i);
    if (turns[i].choices?.length || (branched && turns[i + 1]?.id)) break;
  }
  return path;
}

function historyPath(state, turns) {
  if (state.visitedTurns?.length) return state.visitedTurns.filter(i => turns[i]);
  const last = state.turnIndex ?? (state.picked != null || !turns.some(t => t.choices?.length) ? turns.length - 1 : 0);
  return turns.slice(0, last + 1).map((_, i) => i);
}

function choiceTurn(state, turns) {
  if (state.picked != null) return -1;
  const i = turnRun(turns, state.turnIndex || 0).at(-1);
  return turns[i]?.choices?.length ? i : -1;
}

const APP_MODES = new Set(['home', 'safari', 'notes', 'mail', 'alarms', 'video', 'wallet', 'photos', 'reeftok', 'camera', 'instagram', 'x', 'twoplustwo', 'pokeratlas', 'settings', 'keypad', 'cloudops', 'equity', 'calendar', 'slack', 'linkedin', 'workday', 'flighty']);
const appMode = mode => mode === 'voyago' ? 'wallet' : mode;

// A side thread referenced by a reply must never arrive via stage catch-up.
const replySideIds = new Set();
function registerSideTriggers(message) {
  for (const turn of message.turns || [message]) {
    for (const choice of turn.choices || []) {
      for (const id of [].concat(choice.triggerSideId || [])) replySideIds.add(id);
    }
  }
}
for (const side of ALL_SIDE_THREADS) registerSideTriggers(side);
for (const stage of STAGES) {
  for (const event of getStageScript(stage.id)?.phoneEvents || []) registerSideTriggers(event);
}

function sideDelivered(c, side) {
  return Boolean(c.deliveredSideIds?.[side.id]) || Boolean(c.sideState?.[side.id]?.read) || c.answeredThreads?.[`side-${side.id}`] !== undefined;
}
function sideVisible(c, stage, side) {
  if (side.precondition && !side.precondition(c) && !sideDelivered(c, side)) return false;
  const isPastCompletedAct = !replySideIds.has(side.id) && stage.order > side.unlockOrder && c.completedStages?.length > 0;
  return isPastCompletedAct || sideDelivered(c, side);
}
function billInMessages(c, stage) {
  if (['la-rent-1', 'la-rent-1-2'].includes(stage.bill?.id) && !c?.axes?.sawDannyCashShort) return false;
  if (stage.id !== '1-1') return true;
  const payee = BILL_PAYEE[stage.bill?.id];
  return c.messages?.some(m => normalizeContact(m.from) === payee)
    || Object.keys(c.chatLog || {}).some(key => key.endsWith('|' + payee))
    || ALL_SIDE_THREADS.some(t => normalizeContact(t.from) === payee && sideVisible(c, stage, t));
}

const CONTACT_CADENCE = {
  busyContacts: new Set(['老妈', '老臧', 'Sora', 'Victor']),
};
const replyLines = ch => ch?.replyBeats?.length ? ch.replyBeats : ch?.reply ? [ch.reply] : [];
function attachmentPreview(att) {
  if (!att) return '';
  if (att.type === 'photo') return `[图片] ${att.alt || att.title || ''}`.trim();
  if (att.type === 'transfer') return `[转账] $${money(att.amount)}`;
  if (att.type === 'voice') return '[语音]';
  if (att.type === 'map_route') return `[路线] ${att.from} → ${att.to}`;
  if (att.type === 'wallet_pass') return `[钱包] ${att.from} → ${att.to}`;
  if (att.type === 'video_clip') return `[视频] ${att.title || 'ReefTok'}`;
  return att.label || att.title || '';
}

function latestPreviewOfMsg(m, c = null) {
  const turns = getMsgTurns(m, c);
  let preview = '';
  const picks = { ...m.turnPicks };
  if (!Object.keys(picks).length && m.picked != null) picks[turns.findIndex(t => t.choices?.length)] = m.picked;
  for (const i of historyPath(m, turns)) {
    const t = turns[i];
    if (!m.relayedTurns?.[i]) preview = attachmentPreview(t.attachment) || t.beats.at(-1) || preview;
    const chosen = t.choices?.[picks[i]];
    if (chosen && !m.loggedPicks?.[i]) preview = replyLines(chosen).at(-1) || `你：${chosen.sendText || chosen.label}`;
    if (chosen?.endChat) break;
  }
  return preview || m.text || '';
}

const ROUTE_THREADS = {
  Victor: {
    route: 'A',
    preview: '听说比佛利那晚你翻车了。我出钱让你跑西海岸四场 PKO...',
    beats: [
      '刚从朋友那听说比佛利山庄的事了，那帮人的局水深，栽一次不丢人。',
      '我看过你在维加斯的牌谱，底子没问题。我出本金让你跑西海岸四场 PKO 赏金猎人赛，50/50 分成，先挂 $1,500 Makeup 欠水，填平就能分红。',
      '签不签？明天圣地亚哥第一场下午四点截报，不等人。',
    ],
    replyLabel: '好，合同发来。这笔坑我自己一桌桌填平。',
    reactionBeats: ['爽快。电子合同已经发你邮箱，圣地亚哥赛场见。'],
  },
  '老 Ray': {
    route: 'B',
    preview: '千万别签 Victor 的卖身契！算力服务器密码发你了...',
    beats: [
      '车停在哪家旅馆？先告诉我人还在。',
      '千万别病急乱投医去签 Victor 的马主合同，他那个欠水条款跟卖身契没区别。我把云端算力服务器账号密码发你了，白天先接几单残局复盘挣饭钱。',
      '晚上我带你去打 $120 超级卫星海选赛，咱们顺便把 Marcus 伙牌的数据铁证扒出来。怎么样？',
    ],
    replyLabel: '谢了兄弟。不签马主，我自己打海选爬回去。',
    reactionBeats: ['这才是你。今晚八点，圣盖博门口见，先去吃口热饭。'],
  },
  Danny: {
    route: 'C',
    preview: '[语音消息 0:42] 我把那辆旧雅阁卖了四千五...',
    beats: [
      '我知道你现在看见我名字就烦，拉黑我也认。',
      '下午我去二手车行把那辆旧雅阁卖了 $4,500，刚全转进你尾号 4092 卡里了。',
      '你不用原谅我。台北巡回赛下周开打，带我过去给你跑外围打听消息，欠你的账还清那天我立马滚蛋。',
    ],
    replyLabel: '钱我记在账上。戒掉私局和现金桌，下周飞台北。',
    reactionBeats: ['好！我发誓再碰一手私局我自己剁手。机票我今晚去订，机场见。'],
  },
};

// Crisp Inline SVGs (zero emojis anywhere in the iPhone UI)
const SVG = {
  msgApp: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none"><path d="M12 3.5c-5 0-9 3.4-9 7.6 0 2.3 1.2 4.3 3.1 5.7-.2 1.3-.9 2.6-1.5 3.3 1.6-.2 3.2-.8 4.4-1.6.9.2 2 .3 3 .3 5 0 9-3.4 9-7.7s-4-7.6-9-7.6z" fill="#fff"/></svg>`,
  bankApp: `<svg viewBox="0 0 24 24" width="21" height="21" fill="none"><path d="M12 4L4 8.2v1.6h16V8.2L12 4zM5.8 11.4v6.2M9.8 11.4v6.2M14.2 11.4v6.2M18.2 11.4v6.2M4 19.2h16" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/></svg>`,
  travelApp: `<svg viewBox="0 0 24 24" width="21" height="21" fill="none"><path d="M20.5 14.2l-6.6-3.9V4.8a1.9 1.9 0 00-3.8 0v5.5l-6.6 3.9v1.9l6.6-2.1v4.6l-1.9 1.4v1.5l3.8-1 3.8 1v-1.5l-1.9-1.4V14l6.6 2.1v-1.9z" fill="#fff"/></svg>`,
  newsApp: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none"><rect x="4" y="5" width="16" height="14" rx="2" stroke="#fff" stroke-width="1.8"/><path d="M7.5 9h5M7.5 12.5h9M7.5 15.5h6" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/></svg>`,
  mapApp: `<svg viewBox="0 0 24 24" width="21" height="21" fill="none"><path d="M12 3.5a6 6 0 00-6 6c0 4.3 6 11 6 11s6-6.7 6-11a6 6 0 00-6-6zm0 8.2a2.2 2.2 0 110-4.4 2.2 2.2 0 010 4.4z" fill="#fff"/></svg>`,
  building: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none"><path d="M5 20V6.5L12 3l7 3.5V20M9 20v-4h6v4M8.5 9.5h2M13.5 9.5h2M8.5 13h2M13.5 13h2" stroke="#fff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  torch: `<svg viewBox="0 0 24 24" width="21" height="21" fill="none"><path d="M8.5 4h7l-.9 3.6a3 3 0 01-.9 1.7v9.2a1.2 1.2 0 01-1.2 1.2h-1a1.2 1.2 0 01-1.2-1.2V9.3a3 3 0 01-.9-1.7L8.5 4z" stroke="#fff" stroke-width="1.7" stroke-linejoin="round"/><path d="M12 11.2v1.6" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/></svg>`,
  camera: `<svg viewBox="0 0 24 24" width="21" height="21" fill="none"><path d="M4.5 8.5A2 2 0 016.5 6.5h2l1.2-1.8h4.6l1.2 1.8h2a2 2 0 012 2v8.5a2 2 0 01-2 2h-11a2 2 0 01-2-2V8.5z" stroke="#fff" stroke-width="1.7"/><circle cx="12" cy="12.6" r="3" stroke="#fff" stroke-width="1.7"/></svg>`,
  backArrow: `<svg viewBox="0 0 14 22" width="12" height="20" fill="none"><path d="M11.5 2L3 11l8.5 9" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  faceTime: `<svg viewBox="0 0 26 18" width="23" height="16" fill="none"><rect x="1.2" y="2" width="16.5" height="14" rx="3.2" stroke="#0a84ff" stroke-width="1.7"/><path d="M18.2 6.8l5.8-3.4v11.2l-5.8-3.4" stroke="#0a84ff" stroke-width="1.7" stroke-linejoin="round"/></svg>`,
  compose: `<svg viewBox="0 0 24 24" width="21" height="21" fill="none"><path d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5" stroke="#0a84ff" stroke-width="1.8" stroke-linecap="round"/><path d="M18.5 3.5a1.8 1.8 0 012.5 2.5L12.5 14.5l-3.5.9.9-3.5 8.6-8.4z" stroke="#0a84ff" stroke-width="1.8" stroke-linejoin="round"/></svg>`,
  search: `<svg viewBox="0 0 18 18" width="14" height="14" fill="none"><circle cx="7.8" cy="7.8" r="5.3" stroke="currentColor" stroke-width="1.7"/><path d="M12 12l3.8 3.8" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>`,
  mic: `<svg viewBox="0 0 18 22" width="14" height="17" fill="none"><rect x="6" y="2" width="6" height="11" rx="3" stroke="currentColor" stroke-width="1.6"/><path d="M3.5 10.5a5.5 5.5 0 0011 0M9 16v3.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`,
  play: `<svg viewBox="0 0 16 16" width="14" height="14" fill="none"><path d="M4.5 2.8l8.5 5.2-8.5 5.2V2.8z" fill="currentColor"/></svg>`,
  signal: `<svg class="sb-ico" viewBox="0 0 18 12"><rect x="1" y="7.5" width="2.6" height="3.8" rx="0.8" fill="currentColor"/><rect x="5.2" y="5.3" width="2.6" height="6" rx="0.8" fill="currentColor"/><rect x="9.4" y="3" width="2.6" height="8.3" rx="0.8" fill="currentColor"/><rect x="13.6" y="0.8" width="2.6" height="10.5" rx="0.8" fill="currentColor"/></svg>`,
  arrowUp: `<svg viewBox="0 0 16 16" width="15" height="15" fill="none"><path d="M8 13V3.2M4 6.8L8 2.8l4 4" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
};

export function createPhoneUI(host, {
  getCareer, getActiveTournament, getCareerTournament, isRoomOpen, getLastHand, getLiveStats, getGame,
  bannerRoot = (typeof document !== 'undefined' ? document.getElementById('tableSmsBanner') : null),
  alwaysOpen = false,
  onUnreadChange,
  onSave, onStartStage, onCallEnded, onResumeTable, onRouteChosen, onSceneReadyToLeave, onClose,
  sound, music, toast,
}) {
  ensurePhoneAppStyles();
  ensureContactAvatarStyles(host?.ownerDocument || (typeof document !== 'undefined' ? document : null));
  let open = false;
  let visible = true;
  let screenMode = 'lock'; // Messages retains the 'lock' | 'list' | 'thread' entry points.
  let activeContact = 'Danny';
  let seqToken = 0;

  // Per-thread storyboard & session UI states
  const playedThreads = {};      // `${stageId}|${contact}` -> boolean
  const revealedCount = {};      // `${stageId}|${contact}` -> revealed beat count on initial open
  const userScrolledUp = {};     // `${contact}` -> boolean (explicit upward scroll tracking)
  let revealingThreadKey = '';   // active key while openThread is animating incoming beats
  let freshRevealIdx = -1;       // index of the single beat just revealed in openThread for one-shot spring animation
  let actionSheetOpen = false;
  let deliveryTimer = 0;
  const sideTimers = new Map();
  let lastSideCareer, lastSideState;
  let localSeq = 0, lastSeqAt = 0, sequenceOwner;
  function seedSequence(c) {
    if (sequenceOwner === c) return;
    sequenceOwner = c;
    for (const m of c.messages || []) lastSeqAt = Math.max(lastSeqAt, m.seqAt || m.at || 0);
    for (const log of Object.values(c.chatLog || {})) {
      for (const ev of log) lastSeqAt = Math.max(lastSeqAt, ev.seqAt || 0);
    }
  }
  function nextSeqAt() {
    seedSequence(getCareer());
    lastSeqAt = Math.max(lastSeqAt + 0.001, Date.now() + (++localSeq * 0.001));
    return lastSeqAt;
  }
  let voicePlayback = null;
  let typingNow = false;
  let replySheetOpen = false;
  let stagedOptionIdx = null;
  let activeInkRuntime = null;
  let composerDraftState = null; // { text, ready } while typing outgoing message in #icField
  let topBanner = null;
  let topBannerTimer = 0;
  const topBannerShown = {};     // stageId -> boolean
  const bankSynth = {};          // stageId -> { text, time }
  const deferredBills = {};      // billId -> true (deferred while short on cash)

  // Dynamic non-blocking table SMS banner state
  const pendingDynamicQueue = [];
  const deliveredDynamicIds = new Set();
  const dynamicUnreadContacts = new Set();
  let tableBannerTimer = 0;
  let peekAlertTimer = 0;
  let activeTableBanner = null;
  let prevUnreadCount = 0;

  let lockNotifsShown = [];
  let skipWaitResolver = null;
  let skipActive = false;

  // Non-blocking frosted iOS Dark banner at the top of the table
  let smsBanner = bannerRoot;
  if (!smsBanner && typeof document !== 'undefined') {
    smsBanner = document.createElement('div');
    smsBanner.className = 'table-sms-banner';
    smsBanner.id = 'tableSmsBanner';
    smsBanner.hidden = true;
    (host || document.body).appendChild(smsBanner);
  }

  // 1:1 iPhone 16 Pro Shell — rests diegetically at the right edge showing ONLY its titanium bezel when closed
  const shell = document.createElement('div');
  shell.className = 'phone-overlay peeking';
  shell.id = 'phoneOverlay';
  shell.hidden = !visible;
  shell.innerHTML = `
    <div class="phone-backdrop" data-phone-close></div>
    <div class="ios-hardware" id="iosHardware" role="dialog" aria-label="iPhone · 点击边框展开手机">
      <i class="phone-edge-glow" id="phoneEdgeGlow" aria-hidden="true"></i>
      <div class="phone-peek-tag" id="phonePeekTag" hidden></div>
      <i class="hw-btn hw-mute"></i><i class="hw-btn hw-vol1"></i><i class="hw-btn hw-vol2"></i><i class="hw-btn hw-pwr"></i>
      <div class="ios-bezel">
        <div class="ios-statusbar" id="iosStatusbar">
          <span class="sb-left" id="iosSbLeft">21:41</span>
          <div class="ios-island" id="iosIsland"><i class="island-lens"></i></div>
          <div class="sb-right">
            ${SVG.signal}
            <span class="sb-5g" id="iosNetwork">5G</span>
            <span class="sb-bat"><i id="iosBatFill"></i></span>
          </div>
        </div>
        <div id="iosLineStatus" class="pa-line-status"></div>
        <div class="ios-top-banner" id="iosTopBanner" hidden></div>
        <div class="ios-viewport" id="iosViewport"></div>
        <aside id="iosFloatingCall" hidden aria-label="FaceTime 小窗"></aside>
        <div class="ios-photo-viewer" id="iosPhotoViewer" hidden></div>
        <button class="ios-homebar" id="iosHomeBar" title="返回"><i></i></button>
      </div>
    </div>
  `;
  host.appendChild(shell);

  const hwEl = shell.querySelector('#iosHardware');
  const peekTagEl = shell.querySelector('#phonePeekTag');
  const photoViewerEl = shell.querySelector('#iosPhotoViewer');

  function pressFeedback(el, cb) {
    if (typeof globalThis.window?.requestAnimationFrame !== 'function' || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return cb();
    if (el.dataset.pressing === '1' || el.classList.contains('pa-is-pressed') || el.classList.contains('pa-is-released')) return;
    el.dataset.pressing = '1';
    const token = seqToken;
    sound?.play('ios_tap');
    el.classList.add('pa-is-pressed');
    setTimeout(() => {
      el.classList.remove('pa-is-pressed');
      el.classList.add('pa-is-released');
      setTimeout(() => {
        el.classList.remove('pa-is-released');
        delete el.dataset.pressing;
        if (token === seqToken && open) cb();
      }, 25);
    }, 95);
  }

  let pendingHesitateCommit = null;
  function flushPendingHesitate() {
    if (!pendingHesitateCommit) return false;
    const fn = pendingHesitateCommit;
    pendingHesitateCommit = null;
    fn();
    return true;
  }

  const isPresentAtLiveTable = (contact, stage = getStage(getCareer()?.currentStageId)) => {
    const active = getActiveTournament?.();
    if (!active || active.status !== 'playing') return false;
    if (isRoomOpen && isRoomOpen()) return false;
    return careerCore.isPresentInScene?.(contact, stage, active.game) ?? false;
  };

  function clearPeekAlert() {
    clearTimeout(peekAlertTimer);
    peekAlertTimer = 0;
    hwEl?.classList.remove('peek-alert');
    if (peekTagEl) peekTagEl.hidden = true;
  }

  function triggerProactivePeek({ contact = '老妈', preview = '', hasPhoto = false, ms = 5400 } = {}) {
    if (open || !visible || !hwEl) return false;
    const inStoryContext = Boolean(getActiveTournament?.() || (isRoomOpen && isRoomOpen()));
    if (!inStoryContext) return false;
    const norm = normalizeContact(contact);
    dynamicUnreadContacts.add(norm);
    const snippet = hasPhoto && !String(preview).startsWith('[图片]')
      ? (preview ? `[图片] ${preview}` : '[图片]')
      : (preview || '发来一条新消息');
    if (peekTagEl) {
      peekTagEl.innerHTML = `<b>${esc(norm)}</b><span>${esc(snippet)}</span>`;
      peekTagEl.hidden = false;
    }
    hwEl.classList.add('has-unread', 'peek-alert');
    clearTimeout(peekAlertTimer);
    peekAlertTimer = setTimeout(() => clearPeekAlert(), ms);
    return true;
  }

  function openPhotoViewer(src, alt = '照片', puzzleId = '') {
    if (!photoViewerEl || !src) return;
    photoViewerEl.innerHTML = `
      <div class="ipv-top">
        <span>${esc(alt)}</span>
        <button type="button" class="ipv-close" data-ipv-close>完成</button>
      </div>
      <button type="button" class="ipv-stage" aria-label="缩放照片" aria-pressed="false">
        <img src="${escapeHTML(src)}" alt="${esc(alt)}">
      </button>
    `;
    const delegated=apps.mountPhotoTool(photoViewerEl,src,alt,closePhotoViewer,puzzleId);
    bindPhonePhotoFallbacks(photoViewerEl);
    const zoom = !delegated && photoViewerEl.querySelector('.ipv-stage');
    if(zoom) zoom.onclick = e => {
      const rect = zoom.getBoundingClientRect();
      const img = zoom.querySelector('img');
      if(img) img.style.transformOrigin = e.detail ? `${100*(e.clientX-rect.left)/rect.width}% ${100*(e.clientY-rect.top)/rect.height}%` : 'center';
      zoom.setAttribute('aria-pressed', String(zoom.getAttribute('aria-pressed') !== 'true'));
    };
    photoViewerEl.hidden = false;
    void photoViewerEl.offsetWidth;
    photoViewerEl.classList.add('show');
    photoViewerEl.querySelectorAll('[data-ipv-close]').forEach(el => {
      el.onclick = e => {
        e.stopPropagation();
        closePhotoViewer();
      };
    });
  }

  function closePhotoViewer() {
    if (!photoViewerEl || photoViewerEl.hidden) return;
    apps.clearPhoto();
    photoViewerEl.classList.remove('show');
    setTimeout(() => {
      if (photoViewerEl && !photoViewerEl.classList.contains('show')) {
        photoViewerEl.hidden = true;
        photoViewerEl.innerHTML = '';
      }
    }, 200);
    if (activeInkRuntime && activeInkRuntime.reenterKnot && activeInkRuntime.waitingChoices) {
      const c = getCareer();
      if (c?.axes && c?.flags) {
        for (const [k, v] of Object.entries(c.axes)) {
          if (typeof v === 'boolean' && v) c.flags[k] = true;
        }
      }
      activeInkRuntime.session.jumpTo(activeInkRuntime.reenterKnot);
      const refreshed = activeInkRuntime.session.stepNextBatch();
      activeInkRuntime.choices = refreshed.choices || [];
      if (activeInkRuntime.choices.length > 0 && open && screenMode === 'thread') {
        userScrolledUp[normalizeContact(activeContact)] = false;
        replySheetOpen = true;
        render();
      }
      onSave?.();
    }
  }

  const apps = createPhoneApps({
    getCareer, getStage, unreadCount, openThread, navigate, onCallEnded, render, save: onSave, sound,
    getClock: () => stageClock(getCareer().currentStageId,getCareer()), pushDynamicEvent, openPhotoViewer, getLiveTournament:getActiveTournament,
    isPresentAtLiveTable,
    onUnlockSide: id => deliverSideThread(id, { peek: true }),
    log: pushChatEvent,
    sendPhoto(contact, attach, reaction) {
      const c = getCareer(), stage = getStage(c.currentStageId);
      if (isPresentAtLiveTable(contact, stage)) return;
      const key = isAct5Choice(c) ? 'act5-route' : stage.id;
      queueConversation(c, key, contact, { attach }, [reaction]);
      openThread(contact, { progressive: false });
    },
  });

  hwEl.tabIndex = 0;
  hwEl.addEventListener('keydown', e => {
    if (!open && e.target === hwEl && ['Enter', ' '].includes(e.key)) {
      e.preventDefault();
      hwEl.click();
    }
  });
  hwEl.addEventListener('click', e => {
    const touchedEdge = e.target === hwEl || e.target.closest('#phonePeekTag, .hw-btn, #phoneEdgeGlow');
    if (!open && touchedEdge) {
      e.preventDefault();
      e.stopPropagation();
      clearPeekAlert();
      const latestContact = [...dynamicUnreadContacts].at(-1);
      if (latestContact) openThread(latestContact, { progressive: true });
      else openPhone('home');
    }
  });

  shell.querySelector('[data-phone-close]').onclick = () => { if (!alwaysOpen) close(); };
  const homeBar = shell.querySelector('#iosHomeBar');
  homeBar.onclick = () => pressFeedback(homeBar, () => {
    if (!photoViewerEl.hidden) { closePhotoViewer(); return; }
    if (screenMode === 'thread') navigate('list');
    else if (screenMode !== 'home') navigate('home');
    else if (!alwaysOpen) close();
  });

  function navigate(mode, context) {
    mode = appMode(mode);
    flushPendingHesitate();
    voicePlayback?.(); voicePlayback=null;
    closePhotoViewer();
    if (!APP_MODES.has(mode) && !['lock', 'list', 'thread'].includes(mode)) return;
    seqToken++;
    const previous = screenMode;
    screenMode = mode;
    actionSheetOpen = false;
    typingNow = false;
    composerDraftState = null;
    freshRevealIdx = -1;
    skipWaitResolver?.();
    skipActive = false;
    replySheetOpen = false;
    stagedOptionIdx = null;
    topBanner = null;
    if (APP_MODES.has(previous)) apps.leave({next:mode});
    apps.enter(mode, context);
    render();
    animateNavigation(mode);
  }

  function animateNavigation(mode) {
    const page = shell.querySelector('#iosViewport')?.firstElementChild;
    page?.classList.add(mode === 'home' ? 'pa-anim-home' : mode === 'list' ? 'pa-anim-pop' : 'pa-anim-push');
  }

  function islandPulse() {
    const isl = shell.querySelector('#iosIsland');
    isl?.classList.remove('pulse');
    void isl?.offsetWidth;
    isl?.classList.add('pulse');
  }

  function isAct5Choice() {
    return false;
  }

  function ensureSideState(c, side) {
    if (!c.sideState || typeof c.sideState !== 'object') c.sideState = {};
    if (!c.sideState[side.id]) {
      const turns = getMsgTurns(side);
      const leg = c.answeredThreads?.[`side-${side.id}`];
      const hasAnyChoices = turns.some(t => t.choices?.length);
      if (leg !== undefined) {
        c.sideState[side.id] = {
          read: true,
          turnIndex: turns.length,
          turnPicks: hasAnyChoices ? { [turns.findIndex(t => t.choices?.length)]: leg } : {},
          picked: typeof leg === 'number' ? leg : 0,
        };
      } else {
        c.sideState[side.id] = {
          read: false,
          turnIndex: 0,
          visitedTurns: [0],
          turnPicks: {},
          picked: hasAnyChoices ? null : 0,
        };
      }
    }
    const state = c.sideState[side.id];
    state.turnPicks ||= {};
    return state;
  }

  function pushChatEvent(c, stageKey, rawContact, ev) {
    const contact = normalizeContact(rawContact);
    if (!c.chatLog || typeof c.chatLog !== 'object') c.chatLog = {};
    const k = `${stageKey}|${contact}`;
    if (!Array.isArray(c.chatLog[k])) c.chatLog[k] = [];
    const prevEvTime = c.chatLog[k].at(-1)?.time;
    ev.seqAt ??= nextSeqAt();
    ev.time ||= prevEvTime ? advanceClockOrganic(prevEvTime, 0, 2) : stageClock(stageKey, c).time;
    c.chatLog[k].push(ev);
    onSave?.();
    return ev;
  }

  function primaryContactForStage(c, stage) {
    if (isAct5Choice(c)) return 'Danny';
    const curMsgs = (c.messages || []).filter(m => m.stageId === stage.id && m.id.startsWith('in-')).slice().reverse();
    const pokerMsgs = curMsgs.filter(m => !LIFE_ONLY_CONTACTS.has(normalizeContact(m.from)));
    const pool = pokerMsgs.length ? pokerMsgs : curMsgs;
    const withChoice = pool.filter(m => m.choices?.length || m.turns?.some(t => t.choices?.length)).at(-1);
    if (withChoice) return normalizeContact(withChoice.from);
    const lastIn = pool.at(-1);
    if (lastIn) return normalizeContact(lastIn.from);
    const anyCur = (c.messages || []).filter(m => m.stageId === stage.id && !LIFE_ONLY_CONTACTS.has(normalizeContact(m.from))).at(0);
    return normalizeContact(anyCur?.from || 'Danny');
  }

  function unreadCount(c) {
    const stage = getStage(c.currentStageId);
    const contacts = new Set(isAct5Choice(c) ? Object.keys(ROUTE_THREADS) : []);
    for (const [key, events] of Object.entries(c.chatLog || {})) {
      if (events.some(ev => ev.unread && !ev.screenlifePreview)) contacts.add(normalizeContact(key.split('|')[1]));
    }
    for (const contact of dynamicUnreadContacts) {
      contacts.add(normalizeContact(contact));
    }
    for (const m of (c.messages || [])) {
      const from = normalizeContact(m.from);
      if (m.unread) contacts.add(from);
    }
    for (const t of ALL_SIDE_THREADS) {
      if (sideVisible(c, stage, t) && sideDelivered(c, t) && !ensureSideState(c, t).read) contacts.add(normalizeContact(t.from));
    }
    if (stage?.bill && billInMessages(c, stage) && !c.paidBills.includes(stage.bill.id) && !deferredBills[stage.bill.id]) {
      const payee = normalizeContact(BILL_PAYEE[stage.bill.id]);
      if (payee) contacts.add(payee);
    }
    return contacts.size;
  }

  function refreshBadge(hasNew = false) {
    const c = getCareer();
    const n = unreadCount(c);
    lastSideCareer = c; lastSideState = c.sideState;
    const grew = Boolean(hasNew || n > prevUnreadCount);
    prevUnreadCount = n;
    hwEl?.classList.toggle('has-unread', n > 0);
    if (grew && n > 0 && hwEl) {
      hwEl.classList.remove('bezel-buzz');
      void hwEl.offsetWidth;
      hwEl.classList.add('bezel-buzz');
      setTimeout(() => hwEl.classList.remove('bezel-buzz'), 650);
    }
    onUnreadChange?.(n, { hasNew: grew });
  }

  function isHeroTurnNow(ctx = {}) {
    if (typeof ctx?.heroTurn === 'boolean') return ctx.heroTurn;
    const gNow = getGame?.();
    if (gNow && gNow.actor === 0 && !['complete', 'runout'].includes(gNow.street)) return true;
    return false;
  }

  function hideTableSmsBanner({ keepUnread = true } = {}) {
    clearTimeout(tableBannerTimer);
    tableBannerTimer = 0;
    activeTableBanner = null;
    if (!smsBanner) return;
    smsBanner.classList.remove('show');
    setTimeout(() => {
      if (!activeTableBanner && smsBanner) smsBanner.hidden = true;
    }, 220);
    if (keepUnread) refreshBadge(false);
  }

  function showTableSmsBanner(ev) {
    if (!smsBanner || !ev || !visible) return;
    if (typeof document !== 'undefined') {
      if (document.body.classList.contains('mode-cash')) return;
      if (document.querySelector('.cine-world.on.title-mode:not([hidden]), .cine-world.on.cutscene-mode:not([hidden])')) return;
    }
    clearTimeout(tableBannerTimer);
    activeTableBanner = ev;
    const contact = normalizeContact(ev.contact || ev.from || ev.title || '老妈');
    const preview = String(ev.preview || ev.text || ev.body || ev.beats?.[0] || '').trim();
    smsBanner.hidden = false;
    smsBanner.innerHTML = `
      <div class="tsb-card" role="button" tabindex="0" aria-label="来自 ${esc(contact)} 的新消息">
        <div class="tsb-ico in-ico msg">${SVG.msgApp}</div>
        <div class="tsb-body">
          <div class="tsb-head"><b>${esc(contact)}</b><span>现在</span></div>
          <p class="tsb-preview">${esc(preview)}</p>
        </div>
        <div class="tsb-actions">
          <button type="button" class="tsb-reply" id="tsbReplyBtn">回复</button>
          <button type="button" class="tsb-close" id="tsbDismissBtn" aria-label="关闭提醒">×</button>
        </div>
      </div>
    `;
    const openFromBanner = () => {
      hideTableSmsBanner({ keepUnread: false });
      openThread(contact, { progressive: true });
    };
    smsBanner.querySelector('.tsb-card')?.addEventListener('click', (e) => {
      if (e.target.closest('#tsbDismissBtn')) return;
      openFromBanner();
    });
    smsBanner.querySelector('#tsbReplyBtn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      openFromBanner();
    });
    smsBanner.querySelector('#tsbDismissBtn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      sound?.play('button');
      hideTableSmsBanner({ keepUnread: true });
    });
    nextFrame(() => smsBanner.classList.add('show'));
    tableBannerTimer = setTimeout(() => {
      hideTableSmsBanner({ keepUnread: true });
    }, 6000);
  }

  function showMessageBanner(stage,contact,preview) {
    if (screenMode === 'lock') {
      lockNotifsShown.push({ app:'msg', title:contact, contact, body:preview, time:stageClock(stage.id,getCareer()).time });
      return;
    }
    clearTimeout(topBannerTimer);
    topBanner = {kind:'message', contact, title:contact, body:preview};
    islandPulse();
    renderTopBanner(stage);
    topBannerTimer = setTimeout(() => { topBanner = null; renderTopBanner(stage); },5800);
  }

  function deliverSideThread(sideId, {peek = true, openNow = false, force = false} = {}) {
    const c = getCareer(), stage = getStage(c.currentStageId);
    const side = ALL_SIDE_THREADS.find(t => t.id === sideId);
    if (!side || sideDelivered(c,side)) return false;
    if (!force && typeof side.unlockOrder === 'number' && side.unlockOrder > stage.order) return false;
    if (side.precondition && !side.precondition(c)) return false;
    const contact = normalizeContact(side.from);
    if (!force && isPresentAtLiveTable(contact, stage)) return false;
    (c.deliveredSideIds ||= {})[sideId] = true;
    const state = ensureSideState(c,side);
    state.read = false;
    state.seqAt = nextSeqAt();
    const first = getMsgTurns(side, c)[0];
    const hasPhoto = first?.attachment?.type === 'photo';
    const preview = [attachmentPreview(first?.attachment), first?.beats[0]].filter(Boolean).join(' ');
    onSave?.();
    if (openNow || (open && screenMode === 'thread' && activeContact === contact)) {
      openThread(contact, {progressive: openNow});
    } else {
      if (peek) {
        sound?.play('ios_notif');
        if (open) showMessageBanner(stage,contact,preview);
        else {
          triggerProactivePeek({contact,preview,hasPhoto});
          showTableSmsBanner({contact,preview});
        }
      }
      if (open && (screenMode === 'list' || screenMode === 'home')) render({keepScrollIfUp:true});
      else refreshBadge(true);
    }
    return true;
  }

  function scheduleSideDeliveries(c) {
    const curStage = getStage(c?.currentStageId);
    for (const [id, due] of Object.entries(c.pendingSideDeliveries || {})) {
      const side = ALL_SIDE_THREADS.find(t => t.id === id);
      if (side && typeof side.unlockOrder === 'number' && curStage && side.unlockOrder > curStage.order) continue;
      if (sideTimers.has(id)) continue;
      sideTimers.set(id, setTimeout(() => {
        sideTimers.delete(id);
        if (getCareer() !== c || c.pendingSideDeliveries?.[id] !== due) return;
        const latestStage = getStage(c.currentStageId);
        if (side && typeof side.unlockOrder === 'number' && latestStage && side.unlockOrder > latestStage.order) return;
        delete c.pendingSideDeliveries[id];
        if (!deliverSideThread(id)) onSave?.();
      }, Math.max(0, due - Date.now())));
    }
  }

  function deliverCurrentStageSides({stageId = null, trigger = 'night_return'} = {}) {
    const c = getCareer();
    const targetStage = getStage(stageId || c.currentStageId);
    const curStage = getStage(c.currentStageId);
    if (!targetStage || targetStage.order > curStage.order) return 0;
    const pending = ALL_SIDE_THREADS.filter(t => t.unlockOrder === targetStage.order && !sideDelivered(c,t) && !replySideIds.has(t.id)
      && !sideTimers.has(t.id) && (!t.precondition || t.precondition(c)) && (!trigger || !t.trigger || t.trigger === trigger));
    pending.forEach((t,i) => {
      const timer = setTimeout(() => {
        sideTimers.delete(t.id);
        if (getCareer() !== c) return;
        const nowStage = getStage(c.currentStageId);
        if (targetStage.order > nowStage.order) return;
        deliverSideThread(t.id);
      }, i*2200);
      sideTimers.set(t.id,timer);
    });
    return pending.length;
  }

  function deliverCh12Nodes({ immediate = false, trigger = null, peek = true } = {}) {
    const c = getCareer(), stage = getStage(c.currentStageId);
    if (stage?.id !== '1-2') return 0;
    const pending = CH12_FREE_ROAM_NODES.filter(t =>
      !sideDelivered(c, t) && !replySideIds.has(t.id) && (!t.precondition || t.precondition(c))
      && (!trigger || !t.trigger || t.trigger === trigger));
    if (immediate) {
      pending.forEach((t, idx) => deliverSideThread(t.id, { peek: peek ? idx === 0 : false }));
    } else {
      pending.forEach((t, idx) => {
        if (sideTimers.has(t.id)) return;
        const timer = setTimeout(() => {
          sideTimers.delete(t.id);
          if (getCareer() === c && c.currentStageId === '1-2') deliverSideThread(t.id, { peek: peek ? idx === 0 : false });
        }, idx * 1400);
        sideTimers.set(t.id, timer);
      });
    }
    return pending.length;
  }

  function deliverDynamicEvent(ev) {
    if (!ev) return;
    const c = getCareer();
    const stage = getStage(c.currentStageId);
    const contact = normalizeContact(ev.contact || ev.from || ev.title || '老妈');
    const evId = ev.id || `dyn-${ev.stageId || stage.id}-${contact}-${ev.trigger || 'msg'}`;
    if (ev.deliveryKey) {
      releaseQueuedReply(ev);
      return;
    }
    if (deliveredDynamicIds.has(evId) || c.messages?.some(m => m.id === evId)) return;
    deliveredDynamicIds.add(evId);

    const beats = Array.isArray(ev.beats) && ev.beats.length
      ? ev.beats.slice()
      : (ev.text || ev.body ? [String(ev.text || ev.body)] : []);
    if (ev.kind==='read_receipt_toggle' || ev.type==='read_receipt_toggle') {
      (c.readReceiptsOff ||= {})[contact]=ev.enabled===false || ev.off===true;
      onSave?.();if(open)render();return;
    }
    const turns = Array.isArray(ev.turns) && ev.turns.length
      ? ev.turns
      : [{ beats, attachment: ev.attachment || null, choices: Array.isArray(ev.choices) && ev.choices.length ? ev.choices : null }];
    registerSideTriggers({turns});
    const text = beats.join('') || String(ev.text || ev.body || '');

    if (!c.messages) c.messages = [];
    const targetStageId = ev.stageId || stage.id;
    if (ev.clockTime) {
      if (!c.liveStageClock || typeof c.liveStageClock !== 'object') c.liveStageClock = {};
      const prevLive = c.liveStageClock[targetStageId];
      c.liveStageClock[targetStageId] = (prevLive && typeof prevLive === 'object')
        ? { ...prevLive, time: ev.clockTime }
        : ev.clockTime;
    }
    c.messages.unshift({
      id: evId,
      from: contact,
      notDelivered:ev.notDelivered, status:ev.status, dir:ev.dir, simLine:ev.simLine, hesitateDraft:ev.hesitateDraft,
      text,
      beats,
      turns,
      turnIndex: 0,
      visitedTurns: [0],
      turnPicks: {},
      choices: turns[0]?.choices || null,
      attachment: turns[0]?.attachment || null,
      stageId: targetStageId,
      ...(ev.clockTime ? { clockTime: ev.clockTime } : {}),
      picked: null,
      unread: !(open && screenMode === 'thread' && contact === activeContact),
      dynamic: true,
      trigger: ev.trigger || 'hand_shuffle',
      at: Date.now(), seqAt: nextSeqAt(),
    });
    if (!c.triggeredPhoneEvents || typeof c.triggeredPhoneEvents !== 'object') c.triggeredPhoneEvents = {};
    c.triggeredPhoneEvents[evId] = true;
    if (!(open && screenMode === 'thread' && contact === activeContact)) dynamicUnreadContacts.add(contact);
    onSave?.();
    sound?.play('ios_notif');
    refreshBadge(true);

    if (open) {
      if (screenMode === 'thread' && activeContact === contact) {
        const thKey = `${isAct5Choice(c) ? 'act5-route' : stage.id}|${contact}`;
        // Do NOT clobber playedThreads mid-reveal if openThread is currently animating this thread!
        if (revealingThreadKey !== thKey) {
          playedThreads[thKey] = true;
          userScrolledUp[contact] = false;
          render({ keepScrollIfUp: false });
        }
      } else {
        showMessageBanner(stage, contact, ev.preview || attachmentPreview(turns[0]?.attachment) || beats[0] || text);
        render({ keepScrollIfUp: true });
      }
      return;
    }
    const hasPhoto = Boolean(turns[0]?.attachment?.type === 'photo' || ev.attachment?.type === 'photo');
    triggerProactivePeek({ contact, preview: ev.preview || beats[0] || text, hasPhoto });
    showTableSmsBanner({ ...ev, id: evId, contact, text, beats, preview: hasPhoto && !(ev.preview || beats[0] || '').startsWith('[图片]') ? `[图片] ${ev.preview || beats[0] || ''}`.trim() : (ev.preview || beats[0] || text) });
  }

  function pushDynamicEvent(ev, ctx = {}) {
    if (!ev) return false;
    const contact = normalizeContact(ev.contact || ev.from || ev.title || '老妈');
    const evId = ev.id || `dyn-${ev.stageId || getCareer()?.currentStageId || '1-1'}-${contact}-${ev.trigger || 'msg'}`;
    if (deliveredDynamicIds.has(evId) || getCareer().triggeredPhoneEvents?.[evId] || pendingDynamicQueue.some(q => q.id === evId)) {
      return false;
    }
    const normalizedEv = { ...ev, id: evId, contact };
    if (isHeroTurnNow(ctx)) {
      pendingDynamicQueue.push(normalizedEv);
      return false;
    }
    deliverDynamicEvent(normalizedEv);
    return true;
  }

  function flushPendingBanner(ctx = {}) {
    const tournament = getActiveTournament?.();
    if (tournament?.id === '2-3') {
      const hand = tournament.game?.result ? tournament.game : getLastHand?.();
      if (rememberBroadcastHand(getCareer(), hand)) onSave?.();
    }
    if (isHeroTurnNow(ctx) || !pendingDynamicQueue.length) return false;
    let delivered = false;
    while (pendingDynamicQueue.length) {
      const nextEv = pendingDynamicQueue.shift();
      deliverDynamicEvent(nextEv);
      delivered = true;
    }
    return delivered;
  }

  function clearPendingBanners() {
    pendingDynamicQueue.length = 0;
    scheduleDeliveries();
    hideTableSmsBanner({ keepUnread: false });
  }

  function wait(ms) {
    if (skipActive || ms <= 0) return Promise.resolve();
    return new Promise(resolve => {
      const done = () => { if (skipWaitResolver === skip) skipWaitResolver = null; resolve(); };
      const timer = setTimeout(done, ms);
      const skip = () => { clearTimeout(timer); done(); };
      skipWaitResolver = skip;
    });
  }

  function triggerSkip() {
    const active = pendingReplies().filter(j => j.contact === activeContact && !j.ev.delivery.away);
    if (active.length) {
      for (const {ev} of active) ev.delivery.fast = true;
      pumpDeliveries();
    }
    if (!typingNow && !skipWaitResolver) return;
    skipActive = true;
    skipWaitResolver?.();
  }

  function currentSpeedScale() {
    return getPlaybackSpeedScale();
  }

  function isTurboMode() {
    return currentSpeedScale() <= 0.3;
  }

  function typingMs(text = '', contact = activeContact, opts = {}) {
    return computeTypingMs(text, contact, { respectPlaybackSpeed: true, ...opts });
  }

  function avatarMarkup(name, sizeClass = '') {
    const norm = normalizeContact(name);
    if (isOfficial(norm)) {
      return `<span class="ios-av official ${sizeClass}">${SVG.building}</span>`;
    }
    if (hasPortrait(norm)) {
      return contactAvatar(norm, `ios-av-illus ${sizeClass}`.trim());
    }
    return `<span class="ios-av ${sizeClass}" data-who="${esc(norm)}">${esc(initialsOf(norm))}</span>`;
  }

  function notifIconMarkup(app) {
    if (app === 'bank') return `<div class="in-ico bank">${SVG.bankApp}</div>`;
    if (app === 'travel') return `<div class="in-ico travel">${SVG.travelApp}</div>`;
    if (app === 'news' || app === 'calendar' || app === 'wallet') return `<div class="in-ico news">${SVG.newsApp}</div>`;
    return `<div class="in-ico msg">${SVG.msgApp}</div>`;
  }

  function pausedOrActiveMatch(stage) {
    const paused = getCareerTournament?.();
    if (paused && paused.id === stage.id && paused.status === 'playing') return paused;
    const active = getActiveTournament?.();
    if (active && active.id === stage.id && active.status === 'playing') return active;
    return null;
  }

  function goToMatch(stage) {
    topBanner = null;
    clearTimeout(topBannerTimer);
    const match = pausedOrActiveMatch(stage);
    close({ silentSync: true });
    if (match) onResumeTable?.(stage.id);
    else onStartStage?.(stage.id);
  }

  function maybeShowTopBanner(c, stage, rawContact) {
    const contact = normalizeContact(rawContact);
    if (c.endingId || isAct5Choice(c)) return;
    if (contact !== normalizeContact(primaryContactForStage(c, stage))) return;

    const script = getStageScript(stage.id);
    const city = CITIES[stage.city] || CITIES.la;
    const isOnline = stage.city === 'online';
    // ALWAYS notify the room exit bar even if a tournament is paused!
    onSceneReadyToLeave?.(stage, script?.leaveLabel);

    if (topBannerShown[stage.id]) return;
    topBannerShown[stage.id] = true;

    const match = pausedOrActiveMatch(stage);
    topBanner = match
      ? {
          kind: isOnline ? 'online' : 'map',
          title: '牌局已保存 · 点击继续',
          body: `${stage.title}（第 ${Math.max(1, match.game?.handNo || 1)} 手 · 余 ${match.remaining} 人）`,
        }
      : {
          kind: isOnline ? 'online' : 'map',
          title: isOnline ? 'GG PokerNet' : '地图 · 该出发了',
          body: isOnline ? '牌桌已开放入座 · 点击立即切入客户端' : `${script?.venue || city.venue || stage.title}`,
        };
    islandPulse();
    sound?.play('ios_notif');
    renderTopBanner(stage);
    clearTimeout(topBannerTimer);
    topBannerTimer = setTimeout(() => {
      if (!topBanner) return;
      topBanner = null;
      const node = shell.querySelector('#iosTopBanner');
      node?.classList.remove('show');
      setTimeout(() => { if (!topBanner && node) node.hidden = true; }, 280);
    }, 6500);
  }

  // ------------------------------------------------------------------ Director Shot 2: Lock Screen Queue
  async function playLockSequence() {
    const token = ++seqToken;
    if (APP_MODES.has(screenMode)) apps.leave({next:'lock'});
    skipActive = false;
    typingNow = false;
    freshRevealIdx = -1;
    actionSheetOpen = false;
    replySheetOpen = false;
    stagedOptionIdx = null;
    topBanner = null;
    clearTimeout(topBannerTimer);
    const c = getCareer();
    const stage = getStage(c.currentStageId);
    screenMode = 'lock';
    lockNotifsShown = [];
    open = true;
    shell.hidden = false;
    hideTableSmsBanner({ keepUnread: false });
    sound?.play('ios_lock');
    render();
    nextFrame(() => { if (open) shell.classList.add('open'); });

    const script = getStageScript(stage.id);
    const primary = primaryContactForStage(c, stage);
    let queue = [];

    if (isAct5Choice(c)) {
      queue = [
        { app: 'bank', title: 'Chase Mobile', time: '3分钟前', body: `尾号 4092 余额预警：当前可用余额 $${money(c.bankroll)}.00` },
        { app: 'msg', title: 'Victor', time: '2分钟前', body: ROUTE_THREADS.Victor.preview, contact: 'Victor' },
        { app: 'msg', title: '老 Ray', time: '1分钟前', body: ROUTE_THREADS['老 Ray'].preview, contact: '老 Ray' },
        { app: 'msg', title: 'Danny', time: '现在', body: ROUTE_THREADS.Danny.preview, contact: 'Danny' },
      ];
    } else if (Array.isArray(script?.lockNotifs) && script.lockNotifs.length) {
      const normal = [];
      const primaryItems = [];
      for (const item of script.lockNotifs) {
        const copy = { ...item };
        if (copy.app === 'msg') {
          copy.contact = normalizeContact(copy.contact || copy.title);
          copy.title = normalizeContact(copy.title || copy.contact);
        }
        if (copy.app === 'msg' && copy.contact === primary) primaryItems.push(copy);
        else normal.push(copy);
      }
      queue = [...normal, ...primaryItems].slice(-4);
    } else {
      const stageMsgs = (c.messages || []).filter(m => m.stageId === stage.id).slice().reverse();
      for (const m of stageMsgs) {
        const from = normalizeContact(m.from);
        queue.push({ app: 'msg', title: from, time: '现在', body: getMsgTurns(m)[0]?.beats?.[0] || m.text, contact: from });
      }
      if (!queue.length) {
        queue.push({ app: 'msg', title: primary, time: '现在', body: `${stage.title} 马上开放入座，准备好了吗？`, contact: primary });
      }
      queue = queue.slice(-4);
    }

    for (let i = 0; i < queue.length; i++) {
      await wait(i === 0 ? 480 : 1050);
      if (token !== seqToken || !open || screenMode !== 'lock') return;
      const n = queue[i];
      if (n.app === 'bank') bankSynth[stage.id] = { text: n.body, time: n.time };
      lockNotifsShown.unshift(n);
      islandPulse();
      sound?.play('ios_notif');
      render();
    }
  }


  // ------------------------------------------------------------------ Director Shot 3: Thread Timeline & Multi-Turn Engine
  function collectContactTimeline(c, stage, rawContact) {
    const contact = normalizeContact(rawContact);
    const motelMode = isAct5Choice(c);
    const timelineGroups = [];

    // 1. Pre-game 3-week backstory history at the very top of scrollable chat!
    const backstories = (BACKSTORY_THREADS || []).filter(b => normalizeContact(b.from) === contact);
    backstories.forEach((b, idx) => {
      if (Array.isArray(b.messages) && b.messages.length) {
        timelineGroups.push({
          stageId: null,
          dateHeader: b.dateLabel || '早前',
          order: -100 + idx,
          isCurrent: false,
          isBackstory: true,
          entries: b.messages,
          chatEvents: [],
        });
      }
    });

    // Story items and the phone log share stage boundaries, including legacy contact aliases.
    const groupsMap = new Map();
    const ensureGroup = sid => {
      if (!groupsMap.has(sid)) {
        const st = getStage(sid);
        groupsMap.set(sid, {
          stageId: sid,
          order: st?.order || 0,
          isCurrent: !motelMode && sid === stage.id,
          entries: [],
          chatEvents: Array.isArray(c.chatLog?.[`${sid}|${contact}`]) ? [...c.chatLog[`${sid}|${contact}`]] : [],
        });
      }
      return groupsMap.get(sid);
    };

    const msgsFrom = [...authoredThreads(c,stage), ...(c.messages || [])].filter(m => normalizeContact(m.from) === contact).slice().reverse();
    for (const m of msgsFrom) {
      ensureGroup(m.stageId || stage.id).entries.push(m);
    }
    for (const ck of Object.keys(c.chatLog || {})) {
      const [sid, who] = ck.split('|');
      if (normalizeContact(who) === contact && sid && sid !== 'act5-route' && c.chatLog[ck]?.length) {
        const grp = ensureGroup(sid);
        if (who !== contact) {
          for (const ev of c.chatLog[ck]) {
            if (!grp.chatEvents.includes(ev)) grp.chatEvents.push(ev);
          }
        }
      }
    }

    if (!motelMode) {
      // Synthetic Bank notice message if user tapped bank notif
      if (contact === '银行 · 尾号4092' && bankSynth[stage.id]) {
        ensureGroup(stage.id).entries.push({
          id: `bank-${stage.id}`, from: contact, beats: [bankSynth[stage.id].text], unread: false, official: true,
        });
      }

      // Synthetic Action sell message from 老臧 (before match begins)
      if (stage.actionSellAllowed && !pausedOrActiveMatch(stage) && contact === '老臧') {
        const grp = ensureGroup(stage.id);
        const hasActionMsg = grp.entries.some(e => e.id?.startsWith('action-prompt-') || normalizeContact(e.from) === '老臧');
        if (!hasActionMsg) {
          grp.entries.push({
            id: `action-prompt-${stage.id}`,
            from: '老臧',
            beats: [`这场买入 $${money(stage.buyIn)}。要不要匀点股份给我和几个熟人投资方？`],
            unread: c.answeredThreads[`action-${stage.id}`] === undefined,
          });
        }
      }

      // Synthetic unpaid bill reminder if payee has no message on current stage
      const stageBill = stage.bill && billInMessages(c, stage) && !c.paidBills.includes(stage.bill.id) && normalizeContact(BILL_PAYEE[stage.bill.id]) === contact ? stage.bill : null;
      if (stageBill) {
        const grp = ensureGroup(stage.id);
        if (grp.entries.length === 0) {
          const text = /Hotel|Resort/.test(contact)
            ? `您好，入住预授权 $${money(stageBill.amount)} 已生成，请确认结清（${stageBill.title}）。`
            : `对了，${stageBill.title} $${money(stageBill.amount)} 方便的时候转我一下就行。`;
          grp.entries.push({ id: `bill-synth-${stageBill.id}`, from: contact, beats: [text], unread: true });
        }
      }
    }

    // 3. Unlocked ALL_SIDE_THREADS conversations for this contact (including CH12 backstoryMessages)
    const unlockedSides = ALL_SIDE_THREADS.filter(t => normalizeContact(t.from) === contact && sideVisible(c, stage, t));
    unlockedSides.forEach((side, sIdx) => {
      if (Array.isArray(side.backstoryMessages) && side.backstoryMessages.length) {
        timelineGroups.push({
          stageId: null,
          dateHeader: side.backstoryDateLabel || side.backstoryMessages[0]?.dateLabel || '早前',
          order: -50 + sIdx,
          isCurrent: false,
          isBackstory: true,
          entries: side.backstoryMessages,
          chatEvents: [],
        });
      }
      const st = ensureSideState(c, side);
      const turns = getMsgTurns(side, c);
      const sideStage = STAGES.find(s => s.order === side.unlockOrder && (!s.route || s.route === c.route));
      const grp = ensureGroup(sideStage?.id || stage.id);
      grp.dateHeader ||= side.timeLabel || '';
      grp.entries.unshift({
        ...st, id: `side-${side.id}`, from: contact, turns,
        unread: !st.read && !motelMode && side.unlockOrder === stage.order,
      });
    });
    for (const group of groupsMap.values()) group.entries.sort((a,b) => (a.seqAt || a.at || 0) - (b.seqAt || b.at || 0));
    timelineGroups.push(...groupsMap.values());

    // 4. Act 5 Motel survival route message sits at the bottom after prior history (including Danny's 4-2 confession!)
    const routeLog = c.chatLog?.[`act5-route|${contact}`] || [];
    const showRouteThread = (motelMode || routeLog.length) && ROUTE_THREADS[contact];
    if (showRouteThread || routeLog.length) {
      const rt = ROUTE_THREADS[contact];
      timelineGroups.push({
        stageId: 'act5-route',
        dateHeader: '今天 01:48',
        order: 12.9,
        isCurrent: motelMode,
        entries: showRouteThread ? [{ id: `route-${contact}`, from: contact, beats: rt.beats, unread: motelMode, isRoute: true, route: rt }] : [],
        chatEvents: Array.isArray(c.chatLog?.[`act5-route|${contact}`]) ? c.chatLog[`act5-route|${contact}`] : [],
      });
    }

    timelineGroups.sort((a, b) => a.order - b.order);
    return timelineGroups.slice(-28);
  }

  // Flatten only the active unrevealed beats in `isCurrent` groups for initial open progressive typing
  function flattenInitialBeats(c, stage, rawContact) {
    const contact = normalizeContact(rawContact);
    const groups = collectContactTimeline(c, stage, contact);
    const out = [];
    for (const grp of groups) {
      if (!grp.isCurrent || grp.isBackstory) continue;
      for (const m of grp.entries) {
        if (m.notDelivered || m.dir==='out' || /Not Delivered|未送达/i.test(m.status||'')) continue;
        if (m.isRoute) {
          for (const text of m.beats || []) out.push({ text, msg: m });
          continue;
        }
        const turns = getMsgTurns(m, c);
        const picks = m.turnPicks || {};
        if (Object.keys(picks).length > 0 || (m.picked != null && turns.some(t => t.choices?.length))) {
          continue;
        }
        // Always start from turn 0 on unpicked messages so preamble turns before the first choice turn are never skipped!
        for (const t of turnRun(turns, 0)) {
          for (const text of turns[t].beats || []) out.push({ text, msg: m, turnIdx: t });
          if (turns[t].choices?.length) break;
        }
      }
    }
    return out;
  }

  function advancePreambleTurnsForContact(c, stage, rawContact) {
    const contact = normalizeContact(rawContact);
    function advance(state, turns) {
      if (state.turnIndex || Object.keys(state.turnPicks || {}).length) return;
      state.visitedTurns = turnRun(turns, 0);
      state.turnIndex = state.visitedTurns.at(-1) ?? 0;
    }
    for (const m of c.messages || []) {
      if (normalizeContact(m.from) === contact && m.picked == null && m.turns?.length) advance(m, getMsgTurns(m, c));
    }
    for (const side of ALL_SIDE_THREADS.filter(t => normalizeContact(t.from) === contact && sideVisible(c, stage, t))) {
      advance(ensureSideState(c, side), getMsgTurns(side, c));
    }
  }

  async function openThread(rawContact, { progressive = true } = {}) {
    const contact = normalizeContact(rawContact);
    const cInit = getCareer();
    if (contact === 'Sora' && !activeInkRuntime && !cInit?.axes?.soraMet && !cInit?.flags?.soraMet && getStage(cInit.currentStageId).order < 5) return;
    const token = ++seqToken;
    closePhotoViewer();
    if (APP_MODES.has(screenMode)) apps.leave({next:'thread'});
    topBanner = null;
    skipActive = false;
    activeContact = contact;
    screenMode = 'thread';
    typingNow = false;
    actionSheetOpen = false;
    replySheetOpen = false;
    stagedOptionIdx = null;
    if (!open) {
      open = true;
      shell.hidden = false;
      nextFrame(() => { if (open) shell.classList.add('open'); });
    }

    const c = getCareer();
    const stage = getStage(c.currentStageId);
    const k = `${isAct5Choice(c) ? 'act5-route' : stage.id}|${contact}`;
    const newBeats = flattenInitialBeats(c, stage, contact);
    const hasUnreadMsg = (c.messages || []).some(m => (m.stageId === stage.id || m.dynamic) && normalizeContact(m.from) === contact && m.unread);
    const unlockedSides = ALL_SIDE_THREADS.filter(t => normalizeContact(t.from) === contact && t.unlockOrder === stage.order && sideVisible(c, stage, t));
    const hasUnreadSide = unlockedSides.some(t => !ensureSideState(c, t).read);

    // Clear unread flags once opened
    dynamicUnreadContacts.delete(contact);
    for (const [key, events] of Object.entries(c.chatLog || {})) {
      if (normalizeContact(key.split('|')[1]) === contact) for (const ev of events) ev.unread = false;
    }
    for (const m of c.messages || []) {
      if (normalizeContact(m.from) === contact) m.unread = false;
    }
    for (const side of ALL_SIDE_THREADS.filter(t => normalizeContact(t.from) === contact && sideVisible(c, stage, t))) {
      ensureSideState(c, side).read = true;
    }

    // Already-arrived unread messages (previewed in lock screen, banner, or inbox) MUST sit statically on Frame 1
    // when opening the thread — never wipe and re-pop them! Only live follow-up replies after player action animate.
    const shouldPlay = false;
    userScrolledUp[contact] = false;
    if (!shouldPlay) {
      revealingThreadKey = '';
      advancePreambleTurnsForContact(c, stage, contact);
      onSave?.();
      revealedCount[k] = newBeats.length;
      playedThreads[k] = true;
      const optsNow = availableOptions(c, stage, contact);
      replySheetOpen = optsNow.length > 0;
      render();
      if (optsNow.filter(o => o.kind !== 'review').length === 0) {
        maybeShowTopBanner(c, stage, contact);
      }
      return;
    }

    revealingThreadKey = k;
    freshRevealIdx = -1;
    onSave?.();
    revealedCount[k] = 0;
    render();

    const sms = isSmsContact(contact);
    const turbo = isTurboMode();
    await wait(turbo ? 75 : (sms ? 260 : 320));
    if (token !== seqToken || !open || screenMode !== 'thread' || activeContact !== contact) {
      if (revealingThreadKey === k) revealingThreadKey = '';
      freshRevealIdx = -1;
      return;
    }
    revealedCount[k] = 1;
    freshRevealIdx = 0;
    sound?.play('ios_recv');
    render();

    for (let i = 1; i < newBeats.length; i++) {
      const gapMs = computeBurstGapMs(newBeats[i - 1]?.text || '', i - 1, contact, { respectPlaybackSpeed: true });
      await wait(gapMs);
      if (token !== seqToken || !open || screenMode !== 'thread' || activeContact !== contact) {
        if (revealingThreadKey === k) revealingThreadKey = '';
        freshRevealIdx = -1;
        return;
      }
      const nextTypeMs = typingMs(newBeats[i].text, contact, { burstIndex: i });
      if (sms) {
        // Carrier SMS never renders iMessage typing dots: wait silently with realistic delivery cadence
        await wait(Math.round(nextTypeMs * 0.65));
      } else {
        typingNow = true;
        render();
        await wait(nextTypeMs);
      }
      if (token !== seqToken || !open || screenMode !== 'thread' || activeContact !== contact) {
        typingNow = false;
        if (revealingThreadKey === k) revealingThreadKey = '';
        freshRevealIdx = -1;
        return;
      }
      typingNow = false;
      revealedCount[k] = i + 1;
      freshRevealIdx = i;
      sound?.play('ios_recv');
      render();
    }

    if (revealingThreadKey === k) revealingThreadKey = '';
    freshRevealIdx = -1;
    advancePreambleTurnsForContact(c, stage, contact);
    onSave?.();
    playedThreads[k] = true;
    skipActive = false;

    const opts = availableOptions(c, stage, contact);
    if (opts.length > 0) {
      await wait(isTurboMode() ? 80 : 280);
      if (token !== seqToken || !open || screenMode !== 'thread' || activeContact !== contact) return;
      actionSheetOpen = false;
      replySheetOpen = true;
      render();
    }
    if (opts.filter(o => o.kind !== 'review').length === 0) {
      maybeShowTopBanner(c, stage, contact);
    }
  }

  // Collect active turn's story choices + side choices + organic in-chat actions
  function availableOptions(c, stage, rawContact) {
    const contact = normalizeContact(rawContact);
    const opts = [];
    if (activeInkRuntime && normalizeContact(activeInkRuntime.contact) === contact) {
      if (!activeInkRuntime.waitingChoices || !activeInkRuntime.choices?.length) return opts;
      const exifUnlocked = Boolean(c?.axes?.wuExifCaught || c?.flags?.wuExifCaught);
      return activeInkRuntime.choices.map((ch, idx) => ({
        kind: 'ink',
        idx,
        inkIndex: ch.index,
        choiceTags: ch.tags,
        label: cleanDirectLabel(ch.label),
        isExifUnlocked: Boolean(ch.tags?.exif_unlock) || (exifUnlocked && /2024|旧图|前任租客/.test(ch.label)),
      }));
    }
    if (pendingReplies(c).some(j => j.contact === contact && (!j.ev.delivery.away || j.ev.silent))) return opts;
    if (isPresentAtLiveTable(contact, stage)) return opts;

    // 1. Route choice (Act 5 Motel)
    if (isAct5Choice(c) && ROUTE_THREADS[contact]) {
      const rt = ROUTE_THREADS[contact];
      opts.push({ kind: 'route', label: rt.replyLabel, sendText: rt.replyLabel, contact });
      return opts;
    }

    // 1.5 Unreachable / vanished contact (e.g. Sora in 4-1..4-2) must fail delivery BEFORE old side-thread options!
    if (failedLine(contact,c,stage)) {
      if (!c.chatLog?.[stage.id+'|'+contact]?.some(e=>e.dir==='out' && e.notDelivered)) {
        return [{kind:'unreachable',label:contact==='Danny'?'Danny，你还在吗？':'你到家了吗？'}];
      }
      return opts;
    }

    // 2. Story choices from earliest pending message for this contact (supporting multi-turn `turns`)
    const chronMsgs = (c.messages || []).filter(m => normalizeContact(m.from) === contact).slice().reverse();
    const pending = chronMsgs.find(m => (m.choices?.length || m.turns?.some(t => t.choices?.length)) && m.picked == null);
    if (pending) {
      const turns = getMsgTurns(pending, c);
      const tIdx = choiceTurn(pending, turns);
      const activeChoices = turns[tIdx]?.choices || [];
      activeChoices.forEach((ch, idx) => {
        opts.push({ kind: 'story', msgId: pending.id, idx, hesitateDraft: ch.hesitateDraft || turns[tIdx].hesitateDraft || pending.hesitateDraft, label: ch.label, sendText: 'sendText' in ch ? ch.sendText : ch.label, silenceType: ch.silenceType });
      });
      return opts;
    }

    // 2.5 High-priority stage narrative beats (Barcelona reunion & Jeju farewell) take precedence over stale side threads
    if (contact==='Sora' && stage.id==='4-3' && !soraStance(c) && c.answeredThreads?.['C11.1']==null) {
      return barcelonaReplies.map((r,idx)=>({kind:'barcelona',label:r.label,idx}));
    }
    if (contact==='Sora' && (stage.id==='5-2' && c.completedStages?.includes('5-2')) && soraStance(c)!=='ZERO' && c.answeredThreads?.['S-06']==null) {
      const label=soraStance(c)==='EXPOSE'?'账清了。读书顺利。':'这张没废，光漏得挺好看。保重，Sora。';
      return [{kind:'farewell',label}];
    }

    // 3. Multi-turn Side thread choices (prioritize current/newest stage thread; ignore stale unstarted earlier-act chats)
    const pendingSides = ALL_SIDE_THREADS.filter(t => {
      if (normalizeContact(t.from) !== contact || !sideVisible(c, stage, t)) return false;
      if (typeof t.unlockOrder === 'number' && t.unlockOrder > stage.order) return false;
      const turns = getMsgTurns(t, c);
      if (!turns.some(x => x.choices?.length)) return false;
      const st = ensureSideState(c, t);
      if (st.picked != null) return false;
      const inProgress = Boolean((st.turnIndex || 0) > 0 || Object.keys(st.turnPicks || {}).length > 0);
      if (!inProgress && typeof t.unlockOrder === 'number' && stage.order >= t.unlockOrder + 2) return false;
      return true;
    }).sort((a, b) => (b.unlockOrder || 0) - (a.unlockOrder || 0));
    const pendingSide = pendingSides[0];
    if (pendingSide) {
      const st = ensureSideState(c, pendingSide);
      const turns = getMsgTurns(pendingSide, c);
      const tIdx = choiceTurn(st, turns);
      (turns[tIdx]?.choices || []).forEach((ch, idx) => {
        if (typeof ch.condition === 'function' && !ch.condition(c)) return;
        opts.push({ kind: 'side', sideId: pendingSide.id, idx, hesitateDraft: ch.hesitateDraft || turns[tIdx].hesitateDraft, label: ch.label, sendText: 'sendText' in ch ? ch.sendText : ch.label, silenceType: ch.silenceType });
      });
      return opts;
    }

    const matchLive = Boolean(pausedOrActiveMatch(stage));

    // 4. Current-act unpaid bill action (natural spoken sendText + graceful deferral when short on bankroll)
    const bill = STAGES.filter(s =>
      s.bill && s.act === stage.act && s.order <= stage.order
      && (!['la-rent-1', 'la-rent-1-2'].includes(s.bill.id) || Boolean(c?.axes?.sawDannyCashShort))
      && !c.paidBills.includes(s.bill.id) && !deferredBills[s.bill.id]
      && normalizeContact(BILL_PAYEE[s.bill.id]) === contact,
    ).map(s => s.bill)[0];
    if (bill) {
      const canAfford = c.bankroll >= bill.amount;
      const naturalBillSend = /Hotel|Resort/.test(contact)
        ? '麻烦直接刷预授权结清这笔住宿费吧，谢谢'
        : contact === '房东林叔'
          ? '林叔，这月房租刚转过去了，您查收一下'
          : contact === 'Sora'
            ? '机票和酒店我那份转你啦，收一下'
            : '房费我转你卡里了，收一下';
      opts.push({
        kind: 'bill',
        bill,
        canAfford,
        label: canAfford ? `转账 $${money(bill.amount)} · ${bill.title}` : `手头紧，打完这场再结（需 $${money(bill.amount)}）`,
        sendText: canAfford ? naturalBillSend : (/Hotel|Resort/.test(contact) ? '您好，预授权先挂账上，我打完今天这场过来前台结清' : '这两天手头稍微有点紧，打完眼前这场周转开马上转你'),
      });
    }

    // 5. Friend swap offer (locked once tournament has started!)
    if (!matchLive && stage.swapOffer && normalizeContact(SWAP_CONTACT[stage.swapOffer.with]) === contact && c.answeredThreads[`swap-${stage.id}`] === undefined) {
      opts.push({
        kind: 'swap', accept: true, pct: stage.swapOffer.pct,
        label: `换 ${stage.swapOffer.pct}% 股份，谁进深圈请吃宵夜`,
        sendText: `行啊，咱俩这场互换 ${stage.swapOffer.pct}%，谁进钱圈谁请吃宵夜`,
      });
      opts.push({
        kind: 'swap', accept: false, pct: stage.swapOffer.pct,
        label: '这场我想自己扛，先不换了',
        sendText: '这场我想自己独打试试，先不换啦，祝你那边顺',
      });
    }

    // 6. Action sell with 老臧 (2 direct conversational options, locked once tournament has started!)
    if (!matchLive && stage.actionSellAllowed && contact === '老臧' && c.answeredThreads[`action-${stage.id}`] === undefined) {
      for (const pct of [50, 0]) {
        opts.push({
          kind: 'action',
          pct,
          label: pct === 0
            ? '臧哥，这场我想自己全扛试试，股份先留着自己打'
            : `臧哥，这场匀 ${pct}% 给你那边分担波动，自付 $${money(Math.round(stage.buyIn * (100 - pct) / 100))}`,
          sendText: pct === 0
            ? '臧哥，这场我想自己全扛试试，股份先留着自己打'
            : `臧哥，这场匀 ${pct}% 给你那边吧，剩下的我自己扛`,
        });
      }
    }

    // 7. Authentic human mid-match friend hand-chat (colloquial slang, zero telemetry, once per hand)
    const active = getActiveTournament?.();
    const lastHand = getLastHand?.();
    const fid = REVIEW_FRIEND_ID[contact];
    const handRevKey = lastHand ? `${contact}|${lastHand.sessionKey || ''}|${lastHand.handNo}` : '';
    if (active && active.status === 'playing' && lastHand?.result && fid && !c.reviewedHands?.[handRevKey]) {
      const ex = buildFriendHandExchange(lastHand, fid, { career: c, liveStats: getLiveStats?.(), stage, matchState: active.game });
      if (ex) {
        opts.push({ kind: 'review', fid, handRevKey, ex, label: cleanDirectLabel(ex.heroText || ex.promptLabel), sendText: ex.heroText });
      }
    }

    return opts.slice(0, 4).map(o => ({ ...o, label: cleanDirectLabel(o.label) }));
  }

  // A delivery lives on its outgoing bubble so closing the phone, saving, or reloading
  // cannot separate the promise of a reply from the player's committed choice.
  function pendingReplies(c = getCareer()) {
    const jobs = [];
    for (const [key, events] of Object.entries(c.chatLog || {})) {
      const [stageKey, contact] = key.split('|');
      for (const ev of events) if (ev.delivery) jobs.push({ key, stageKey, contact, ev });
    }
    return jobs;
  }
  function scheduleDeliveries() {
    clearTimeout(deliveryTimer);
    const due = pendingReplies().filter(({ev}) => !pendingDynamicQueue.some(q => q.deliverySeq === ev.seqAt));
    if (due.length) {
      const next = Math.min(...due.map(({ev}) => ev.delivery.fast ? 0 : ev.delivery.due));
      deliveryTimer = setTimeout(pumpDeliveries, Math.max(0, next - Date.now()));
      deliveryTimer.unref?.();
    }
  }
  function queueConversation(c, stageKey, contact, outgoing, beats, { final = true, transfer, route, notDelivered=false, silent=false, readLabel='' } = {}) {
    const sms = isSmsContact(contact);
    const busy = stageKey !== 'act5-route' && !isAct5Choice(c) && CONTACT_CADENCE.busyContacts.has(contact);
    const away = silent || (busy && final && Boolean(getActiveTournament?.()));
    const lines = beats.filter(Boolean).map(b => typeof b === 'string' ? {text: b} : b);
    const readAfter = computeReadPauseMs(outgoing?.text || '', contact, {
      busy,
      away,
      silent,
      respectPlaybackSpeed: true,
    });
    const needDelivery = lines.length > 0 || (!silent && !sms);
    const ev = {
      ...outgoing,
      dir: 'out',
      status: silent === 'read_no_reply' ? (readLabel || '已读 23:21') : (silent || sms ? '' : '已送达'),
      ...(silent ? { silent } : {}),
      fresh: !silent, seqAt: nextSeqAt(),
      ...(needDelivery
        ? { delivery: { lines, phase: away ? 'away' : 'read', away, sms, burstIndex: 0, due: Date.now() + readAfter, route } }
        : {}),
    };
    const key = `${stageKey}|${contact}`;
    const events = ((c.chatLog ||= {})[key] ||= []);
    if (!silent && (notDelivered || failedLine(contact,c,getStage(c.currentStageId)))) {
      ev.notDelivered=true;ev.status='未送达 · Not Delivered';delete ev.delivery;
    }
    events.push(ev);
    if (transfer && !ev.notDelivered) events.push({ dir: 'out', attach: transfer, seqAt: nextSeqAt(), fresh: true });
    playedThreads[key] = true;
    replySheetOpen = false;
    onSave?.();
    scheduleDeliveries();
    if (!silent) sound?.play(transfer ? 'ios_pay' : 'ios_send');
    if (open) render();
  }

  function releaseQueuedReply(event) {
    const c = getCareer();
    const ev = c.chatLog?.[event.deliveryKey]?.find(e => e.seqAt === event.deliverySeq);
    if (ev?.delivery) {
      applyReplyStep(c, event.deliveryKey, event.contact, ev, true);
      scheduleDeliveries();
    }
  }
  function applyReplyStep(c, key, contact, ev, receive) {
    const job = ev.delivery;
    const sms = job.sms ?? isSmsContact(contact);
    const inside = open && screenMode === 'thread' && activeContact === contact;
    const stage = getStage(c.currentStageId);
    const line = receive && job.lines.shift();
    if (!ev.silent && !sms && (job.phase === 'read' || job.phase === 'away')) {
      ev.status = `已读 ${advanceClockOrganic(ev.time || stageClock(stage.id, c).time, job.away ? 4 : 1, job.away ? 9 : 3)}`;
    }
    if (line) {
      job.burstIndex = (job.burstIndex || 0) + 1;
      const { effects: lineEffects, ...lineClean } = line;
      if (lineEffects) {
        applyT0Effects(c, lineEffects, { stageId: stage.id });
      }
      c.chatLog[key].push({ ...lineClean, dir: 'in', seqAt: nextSeqAt(), fresh: true, unread: !inside });
      if (inside) sound?.play('ios_recv');
      else {
        const preview = attachmentPreview(line.attach) || line.text;
        dynamicUnreadContacts.add(contact);
        sound?.play('ios_notif');
        if (!open) {
          triggerProactivePeek({ contact, preview });
          if (getActiveTournament?.()) showTableSmsBanner({ contact, preview });
        } else showMessageBanner(stage,contact,preview);
      }
    }
    if (job.lines.length) {
      const pause = receive;
      if (pause) {
        job.phase = 'pause';
        job.due = Date.now() + computeBurstGapMs(line?.text || '', Math.max(0, (job.burstIndex || 1) - 1), contact, { respectPlaybackSpeed: true });
      } else {
        const nextTypeMs = typingMs(job.lines[0].text || '', contact, { burstIndex: job.burstIndex || 0 });
        if (sms) {
          job.phase = 'sms_wait';
          job.due = Date.now() + Math.round(nextTypeMs * 0.72);
        } else {
          job.phase = 'typing';
          job.due = Date.now() + nextTypeMs;
        }
      }
    } else {
      delete ev.delivery;
      if (inside) {
        replySheetOpen = availableOptions(c, stage, contact).some(o => o.kind !== 'review');
        if (replySheetOpen) actionSheetOpen = false;
      }
    }
    onSave?.();
    if (open && (inside || screenMode === 'list' || screenMode === 'home')) render({ keepScrollIfUp: true });
    else refreshBadge();
    if (!ev.delivery && inside && !replySheetOpen) maybeShowTopBanner(c, stage, contact);
    if (!ev.delivery && job.route && c.route === job.route && c.currentStageId === `5${job.route}-1`) onRouteChosen?.(job.route);
  }
  function pumpDeliveries() {
    if (!shell.isConnected || shell.ownerDocument !== globalThis.document) return;
    const c = getCareer();
    for (const {key, contact, ev} of pendingReplies(c)) {
      const job = ev.delivery;
      if (!job.fast && job.due > Date.now()) continue;
      const receive = job.phase === 'typing' || job.phase === 'sms_wait' || job.phase === 'away';
      if (job.away && receive && getActiveTournament?.()) {
        pushDynamicEvent({ id: `reply-${ev.seqAt}-${job.lines.length}`, deliveryKey: key, deliverySeq: ev.seqAt, contact });
      } else applyReplyStep(c, key, contact, ev, receive);
    }
    scheduleDeliveries();
  }

  function hesitateDraft(draft,done) {
    const field=shell.querySelector('#icField'), send=shell.querySelector('#icSend');
    if (!draft?.text || !field || typeof globalThis.window?.requestAnimationFrame !== 'function' || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return done();
    if (pendingHesitateCommit) return;
    const token=++seqToken;
    pendingHesitateCommit = done;
    shell.querySelectorAll('.irs-opt').forEach(b => { b.disabled = true; });
    const text=phoneText(draft.text);
    const chars=Array.from(text);
    const typeDelays=computeHumanKeyDelays(text, { baseCharMs: draft.charMs ?? 56, respectPlaybackSpeed: true });
    const eraseDelays=computeBackspaceDelays(chars.length, { baseMs: draft.eraseMs ?? 48, respectPlaybackSpeed: true });
    const holdScale=isTurboMode() ? 0.14 : currentSpeedScale();
    const holdMs=Math.max(isTurboMode() ? 160 : 400, Math.round((draft.holdMs ?? 1350) * holdScale));
    field.textContent='';send?.classList.add('im-hesitate');
    const step=(count,erasing=false)=>{
      if(token!==seqToken||!open||screenMode!=='thread')return;
      const current=shell.querySelector('#icField');
      if(current)current.textContent=chars.slice(0,count).join('');
      if(!erasing && count>0) sound?.play('ios_key');
      if(erasing && count<chars.length) sound?.play('ios_backspace_tick', { streak: chars.length - 1 - count });
      if(erasing&&count===0){
        send?.classList.remove('im-hesitate');
        const commit = pendingHesitateCommit;
        pendingHesitateCommit = null;
        commit?.();
        return;
      }
      if(!erasing&&count===chars.length){setTimeout(()=>step(count-1,true),holdMs);return;}
      const delay=erasing ? (eraseDelays[chars.length - 1 - count] ?? 45) : (typeDelays[count] ?? 52);
      setTimeout(()=>step(count+(erasing?-1:1),erasing),delay);
    };
    step(0);
  }

  async function typeComposerDraft(rawText, { eraseAfterHoldMs = 0, token } = {}) {
    const text = phoneText(rawText || '');
    const chars = Array.from(text);
    if (!chars.length) return;
    if (typeof globalThis.window?.requestAnimationFrame !== 'function' || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    const typeDelays = computeHumanKeyDelays(text, {
      baseCharMs: eraseAfterHoldMs > 0 ? 54 : 44,
      totalCapMs: eraseAfterHoldMs > 0 ? 1550 : 1180,
      respectPlaybackSpeed: true,
    });
    composerDraftState = { text: '', ready: eraseAfterHoldMs <= 0 };
    const syncFieldDom = (val, ready, hesitating = false) => {
      const f = shell.querySelector('#icField');
      const s = shell.querySelector('#icSend');
      if (f) {
        f.textContent = val;
        f.classList.toggle('filled', Boolean(val));
        f.classList.remove('prompt-hint');
      }
      if (s) {
        s.classList.toggle('ready', Boolean(ready && val));
        s.classList.toggle('idle', !(ready && val));
        s.classList.toggle('im-hesitate', Boolean(hesitating));
      }
    };
    syncFieldDom('', eraseAfterHoldMs <= 0, eraseAfterHoldMs > 0);
    for (let i = 0; i < chars.length; i++) {
      await wait(typeDelays[i] ?? 44);
      if (token !== seqToken || !open || screenMode !== 'thread') {
        composerDraftState = null;
        return;
      }
      const partial = chars.slice(0, i + 1).join('');
      composerDraftState = { text: partial, ready: eraseAfterHoldMs <= 0 };
      syncFieldDom(partial, eraseAfterHoldMs <= 0, eraseAfterHoldMs > 0);
      sound?.play('ios_key');
    }

    if (eraseAfterHoldMs > 0) {
      const sp = currentSpeedScale();
      const hold = Math.max(sp <= 0.3 ? 160 : 420, Math.round(eraseAfterHoldMs * sp));
      await wait(hold);
      const eraseDelays = computeBackspaceDelays(chars.length, {
        baseMs: 46,
        totalCapMs: 1100,
        respectPlaybackSpeed: true,
      });
      for (let i = chars.length - 1; i >= 0; i--) {
        await wait(eraseDelays[chars.length - 1 - i] ?? 38);
        if (token !== seqToken || !open || screenMode !== 'thread') {
          composerDraftState = null;
          return;
        }
        const partial = chars.slice(0, i).join('');
        composerDraftState = partial ? { text: partial, ready: false } : null;
        syncFieldDom(partial, false, true);
        sound?.play('ios_backspace_tick', { streak: chars.length - 1 - i });
      }
      const isSmsNow = activeInkRuntime?.channelOverride === 'sms' || isSmsContact(normalizeContact(activeContact));
      syncFieldDom(isSmsNow ? '短信' : 'iMessage', false, false);
      const f = shell.querySelector('#icField');
      f?.classList.remove('filled');
      composerDraftState = null;
    } else {
      await wait(Math.max(55, Math.round(145 * currentSpeedScale())));
      composerDraftState = null;
    }
  }

  function applyInkEffectsToCareer(c, effects, stageId) {
    if (!effects || typeof effects !== 'object' || !c) return;
    if (Number.isFinite(effects.bankrollDelta)) {
      c.bankroll = Math.round(((Number(c.bankroll) || 0) + effects.bankrollDelta) * 100) / 100;
    }
    const rest = {};
    for (const [k, v] of Object.entries(effects)) {
      if (k === 'bankrollDelta') continue;
      rest[k] = v;
      if (typeof v === 'boolean' || typeof v === 'string' || typeof v === 'number') {
        (c.axes ||= {})[k] = v;
        if (typeof v === 'boolean') (c.flags ||= {})[k] = v;
      }
    }
    if (Object.keys(rest).length) {
      try { applyT0Effects(c, rest, { stageId: stageId || c.currentStageId || '1-1' }); } catch { /* custom flags stored on axes/flags */ }
    }
    activeInkRuntime?.onEffect?.(effects);
    onSave?.();
  }

  async function playInkBatch(batch, token, { isFirstBatch = false } = {}) {
    const c = getCareer();
    let stageId = c.currentStageId || '1-1';
    let prevDir = isFirstBatch && activeInkRuntime?.hadSeedIn ? 'in' : '';
    let prevText = activeInkRuntime?.lastText || '';
    let prevHadCard = false;
    let inBurstIdx = prevDir === 'in' ? 1 : 0;
    let outBurstIdx = 0;

    for (const beat of batch.beats || []) {
      if (token !== seqToken || !activeInkRuntime) return;
      skipActive = false;
      const { tags } = beat;

      if (tags.contact && normalizeContact(tags.contact) !== normalizeContact(activeContact)) {
        const nextContact = normalizeContact(tags.contact);
        activeContact = nextContact;
        activeInkRuntime.contact = nextContact;
        if (tags.channel) activeInkRuntime.channelOverride = tags.channel;
        const k = `${stageId}|${nextContact}`;
        playedThreads[k] = true;
        userScrolledUp[nextContact] = false;
        typingNow = false;
        render();
        await wait(Math.round(380 * currentSpeedScale()));
        if (token !== seqToken || !activeInkRuntime) return;
        prevDir = '';
        inBurstIdx = 0;
        outBurstIdx = 0;
      } else if (tags.channel) {
        activeInkRuntime.channelOverride = tags.channel;
      }

      const contact = normalizeContact(activeContact);
      const isSms = activeInkRuntime.channelOverride === 'sms'
        ? true
        : activeInkRuntime.channelOverride === 'imessage' || activeInkRuntime.channelOverride === 'ai_terminal'
          ? false
          : isSmsContact(contact);
      const chatKey = `${stageId}|${contact}`;
      const events = ((c.chatLog ||= {})[chatKey] ||= []);
      playedThreads[chatKey] = true;

      if (tags.time) {
        const rawTime = String(tags.time).trim();
        const curClk = stageClock(stageId, c).time;
        let nextClk = '';
        if (/^\+\d+m$/i.test(rawTime)) {
          const mins = parseInt(rawTime.slice(1), 10) || 1;
          nextClk = advanceClockOrganic(curClk, mins, mins, { deterministic: true });
        } else if (/^\d{1,2}:\d{2}$/.test(rawTime)) {
          const [hh, mm] = rawTime.split(':');
          nextClk = `${hh.padStart(2, '0')}:${mm}`;
        }
        if (nextClk) {
          (c.liveStageClock ||= {})[stageId] = nextClk;
          const sbLeft = shell.querySelector('#iosSbLeft');
          if (sbLeft && screenMode !== 'lock') sbLeft.textContent = nextClk;
        }
      }

      if (tags.stamp && !/^\[ANCHOR:/i.test(String(tags.stamp).trim())) {
        events.push({ kind: 'stamp', text: String(tags.stamp).trim(), seqAt: nextSeqAt() });
        render();
      }

      if (tags.tell) {
        events.push({ kind: 'tell', text: String(tags.tell).trim(), seqAt: nextSeqAt() });
        render();
        await wait(Math.round(520 * currentSpeedScale()));
        if (token !== seqToken || !activeInkRuntime) return;
      }

      if (tags.banner) {
        const parts = String(tags.banner).split('::').map(x => x.trim());
        topBanner = {
          kind: 'online',
          title: parts[1] || 'Chase · Zelle®',
          body: parts.slice(2).join(' · ') || parts[0],
        };
        islandPulse();
        sound?.play('ios_notif');
        renderTopBanner(getStage(stageId));
        clearTimeout(topBannerTimer);
        topBannerTimer = setTimeout(() => {
          topBanner = null;
          renderTopBanner(getStage(stageId));
        }, 3600);
      }

      if (tags.draft_erase) {
        await typeComposerDraft(tags.draft_erase, { eraseAfterHoldMs: tags.hesitate_ms || 820, token });
        if (token !== seqToken || !activeInkRuntime) return;
      }

      let cardConsumedLine = false;
      if (tags.card) {
        const cardSpec = resolveInkCardAttachment(tags.card, beat.dir);
        if (cardSpec) {
          if (cardSpec.reenterKnot) activeInkRuntime.reenterKnot = cardSpec.reenterKnot;
          const pauseBeforeCard = cardSpec.dir === 'out'
            ? Math.round(420 * currentSpeedScale())
            : computeBurstGapMs(prevText, inBurstIdx, beat.speaker || contact, { respectPlaybackSpeed: true, capMs: 1100 });
          await wait(pauseBeforeCard);
          if (token !== seqToken || !activeInkRuntime) return;
          events.push({
            dir: cardSpec.dir,
            attach: cardSpec.attach,
            time: stageClock(stageId, c).time,
            fresh: true,
            seqAt: nextSeqAt(),
          });
          sound?.play(cardSpec.dir === 'out' ? 'ios_send' : 'ios_recv');
          render();
          prevHadCard = true;
          prevDir = cardSpec.dir;
          if (cardSpec.isPhoto || /^\[.*\]$/.test(String(beat.text || '').trim())) {
            cardConsumedLine = true;
          }
        }
      }

      if (beat.text && !cardConsumedLine) {
        const cleanText = String(beat.text).trim();
        if (beat.dir === 'out') {
          inBurstIdx = 0;
          if (outBurstIdx > 0 || prevHadCard) {
            const outGap = computeBurstGapMs(prevText, Math.max(0, outBurstIdx - 1), 'Justin', {
              prevHadCard,
              respectPlaybackSpeed: true,
              capMs: 1150,
            });
            await wait(outGap);
            if (token !== seqToken || !activeInkRuntime) return;
          }
          await typeComposerDraft(cleanText, { eraseAfterHoldMs: 0, token });
          if (token !== seqToken || !activeInkRuntime) return;
          events.push({
            dir: 'out',
            text: cleanText,
            tapback: tags.tapback_last || tags.tapback || '',
            status: isSms ? '' : '已送达',
            time: stageClock(stageId, c).time,
            fresh: true,
            seqAt: nextSeqAt(),
          });
          sound?.play('ios_send');
          render();
          prevDir = 'out';
          prevText = cleanText;
          prevHadCard = false;
          outBurstIdx++;
        } else {
          outBurstIdx = 0;
          const speaker = beat.speaker || contact;
          if (prevDir === 'out' || (inBurstIdx === 0 && prevText)) {
            const readMs = computeReadPauseMs(prevText, speaker, {
              prevHadCard,
              respectPlaybackSpeed: true,
            });
            if (prevDir === 'out' && !isSms) {
              const halfRead = Math.round(readMs * 0.46);
              await wait(halfRead);
              if (token !== seqToken || !activeInkRuntime) return;
              const lastOut = [...events].reverse().find(e => e.dir === 'out');
              if (lastOut) {
                lastOut.status = `已读 · ${stageClock(stageId, c).time}`;
                render({ keepScrollIfUp: true });
              }
              await wait(Math.max(120, readMs - halfRead));
            } else {
              await wait(readMs);
            }
          } else if (inBurstIdx > 0 || prevHadCard) {
            const burstGap = computeBurstGapMs(prevText, Math.max(0, inBurstIdx - 1), speaker, {
              prevHadCard,
              respectPlaybackSpeed: true,
            });
            await wait(burstGap);
          }
          if (token !== seqToken || !activeInkRuntime) return;

          const baseTypeMs = computeTypingMs(cleanText, speaker, {
            burstIndex: inBurstIdx,
            respectPlaybackSpeed: true,
          });
          if (isSms) {
            await wait(Math.round(baseTypeMs * 0.8));
            if (token !== seqToken || !activeInkRuntime) return;
          } else {
            typingNow = true;
            render();
            await wait(baseTypeMs);
            typingNow = false;
            if (token !== seqToken || !activeInkRuntime) return;
          }

          const aiSpeaker = (speaker === 'Gemini' || speaker === 'GPT') ? speaker : '';
          events.push({
            dir: 'in',
            text: cleanText,
            aiSpeaker,
            tapback: tags.tapback_last || tags.tapback || '',
            time: stageClock(stageId, c).time,
            fresh: true,
            seqAt: nextSeqAt(),
          });
          sound?.play('ios_recv');
          render();
          prevDir = 'in';
          prevText = cleanText;
          prevHadCard = false;
          inBurstIdx++;
        }
      } else if (tags.tapback_last && events.length > 0) {
        const lastBbl = [...events].reverse().find(e => e.text);
        if (lastBbl) {
          lastBbl.tapback = tags.tapback_last;
          render({ keepScrollIfUp: true });
        }
      }

      if (tags.effects && Object.keys(tags.effects).length > 0) {
        applyInkEffectsToCareer(c, tags.effects, stageId);
      }
    }

    if (token !== seqToken || !activeInkRuntime) return;
    activeInkRuntime.lastText = prevText;
    activeInkRuntime.choices = batch.choices || [];

    if (activeInkRuntime.choices.length > 0 && !batch.done) {
      const settleRead = computeReadPauseMs(prevText, 'Justin', {
        prevHadCard,
        capMs: 920,
        respectPlaybackSpeed: true,
      });
      await wait(Math.round(settleRead * 0.62));
      if (token !== seqToken || !activeInkRuntime) return;
      activeInkRuntime.waitingChoices = true;
      if (activeInkRuntime.knotName === 'wu_deposit_intro') {
        activeInkRuntime.reenterKnot ||= 'wu_deposit_choices';
      }
      userScrolledUp[normalizeContact(activeContact)] = false;
      actionSheetOpen = false;
      replySheetOpen = true;
      render();
    } else {
      activeInkRuntime.waitingChoices = false;
      replySheetOpen = false;
      render({ keepScrollIfUp: true });
      const doneCb = activeInkRuntime.onDone;
      doneCb?.({ career: c });
    }
  }

  async function playInkThread(storyData, knotName, opts = {}) {
    const c = getCareer();
    const stageId = opts.stageId || c.currentStageId || '1-1';
    c.currentStageId = stageId;
    const initContact = normalizeContact(opts.contact || 'Danny');
    const token = ++seqToken;

    closePhotoViewer();
    if (APP_MODES.has(screenMode)) apps.leave({ next: 'thread' });
    open = true;
    shell.hidden = false;
    shell.classList.add('peeking', 'open');
    screenMode = 'thread';
    activeContact = initContact;
    typingNow = false;
    composerDraftState = null;
    actionSheetOpen = false;
    replySheetOpen = false;
    stagedOptionIdx = null;
    skipActive = false;
    topBanner = null;
    userScrolledUp[initContact] = false;

    if (opts.clearChat !== false) {
      c.chatLog = {};
    }
    const chatKey = `${stageId}|${initContact}`;
    const events = ((c.chatLog ||= {})[chatKey] ||= []);
    playedThreads[chatKey] = true;

    let lastSeedText = '';
    if (Array.isArray(opts.seedIn) && opts.seedIn.length) {
      for (const seed of opts.seedIn) {
        const sText = typeof seed === 'string' ? seed : seed?.text;
        if (sText) {
          lastSeedText = sText;
          events.push({
            dir: 'in',
            text: sText,
            time: stageClock(stageId, c).time,
            fresh: false,
            seqAt: nextSeqAt(),
          });
        }
      }
    }

    const session = createInkSession(storyData, {
      storyId: opts.storyId || `ink_${stageId}_${knotName}`,
      career: c,
      persistState: Boolean(opts.persistState),
    });
    if (opts.vars) {
      for (const [k, v] of Object.entries(opts.vars)) session.setVar(k, v);
    }
    session.jumpTo(knotName);

    activeInkRuntime = {
      session,
      storyData,
      knotName,
      contact: initContact,
      channelOverride: opts.channel || '',
      choices: [],
      waitingChoices: false,
      reenterKnot: opts.reenterKnot || '',
      hadSeedIn: Boolean(lastSeedText),
      lastText: lastSeedText,
      onEffect: opts.onEffect,
      onDone: opts.onDone,
    };

    render();
    const firstBatch = session.stepNextBatch();
    await playInkBatch(firstBatch, token, { isFirstBatch: true });
  }

  function handleOptionPick(optIdx, drafted=false) {
    const c = getCareer(), stage = getStage(c.currentStageId), contact = normalizeContact(activeContact);
    const opt = availableOptions(c, stage, contact)[optIdx];
    if (!opt) return;
    stagedOptionIdx = null;
    if (opt.kind === 'ink' && activeInkRuntime) {
      const token = ++seqToken;
      skipActive = false;
      activeInkRuntime.waitingChoices = false;
      activeInkRuntime.choices = [];
      activeInkRuntime.reenterKnot = '';
      replySheetOpen = false;
      userScrolledUp[contact] = false;
      render();
      if (opt.choiceTags?.effects && Object.keys(opt.choiceTags.effects).length > 0) {
        applyInkEffectsToCareer(c, opt.choiceTags.effects, stage.id);
      }
      const nextBatch = activeInkRuntime.session.choose(opt.inkIndex);
      playInkBatch(nextBatch, token, { isFirstBatch: false });
      return;
    }
    const draft=opt.hesitateDraft || (contact==='Danny' && stage.id==='5-3' ? {text:'那床十九块九的被子 我一直记得'} : null);
    if (!drafted && draft) return hesitateDraft(draft,()=>handleOptionPick(optIdx,true));
    ++seqToken;
    skipActive = false;
    let stageKey = stage.id, text = opt.silenceType ? '' : (opt.sendText || opt.label), beats = [], options = {};
    if (opt.kind === 'route') {
      const rt = ROUTE_THREADS[contact];
      if (!chooseSurvivalRoute(c, rt.route)) return;
      stageKey = 'act5-route';
      beats = rt.reactionBeats;
      options.route = rt.route;
    } else if (opt.kind === 'story' || opt.kind === 'side') {
      const side = opt.kind === 'side';
      const msg = side ? ALL_SIDE_THREADS.find(t => t.id === opt.sideId) : c.messages.find(m => m.id === opt.msgId);
      if (!msg) return;
      const state = side ? ensureSideState(c, msg) : msg;
      state.picked ??= null;
      const turns = getMsgTurns(msg, c);
      const pickedTurn = choiceTurn(state, turns);
      const chosen = turns[pickedTurn]?.choices?.[opt.idx];
      if (!chosen) return;
      const path = historyPath(state, turns);
      if (!path.includes(pickedTurn)) path.push(...turnRun(turns, state.turnIndex || 0).filter(i => !path.includes(i)));
      if (side) {
        if (msg.id === 'mystery4_ajie_ping' && chosen.effects?.mys4RoutePicked && c.axes?.mys4RoutePicked) return;
        state.read = chosen.silenceType ? chosen.silenceType === 'read_no_reply' : true;
        applyT0Effects(c, chosen.effects || {}, { stageId: stage?.id });
      } else if (!pickPhoneChoice(c, msg.id, opt.idx)) return;
      if (chosen.silenceType) {
        (c.ghostedThreads ||= {})[msg.id] = chosen.silenceType;
        options.silent = chosen.silenceType;
        options.readLabel = msg.shelveFollowUp?.readAt ? `已读 ${msg.shelveFollowUp.readAt}` : '已读 23:21';
        text = '';
      } else {
        text = cleanDirectLabel(chosen.sendText || chosen.label);
      }
      (state.turnPicks ||= {})[pickedTurn] = opt.idx;
      (state.loggedPicks ||= {})[pickedTurn] = true;
      options.notDelivered=chosen.notDelivered || msg.notDelivered || /未送达|Not Delivered/i.test(chosen.status||msg.status||'');
      if (chosen.read_receipt_toggle !== undefined) (c.readReceiptsOff ||= {})[contact]=!chosen.read_receipt_toggle;
      beats = [...replyLines(chosen)];
      const nextIdx = chosen.nextId ? turns.findIndex(t => t.id === chosen.nextId) : pickedTurn + 1;
      const branch = chosen.endChat ? [] : turnRun(turns, nextIdx, Boolean(chosen.nextId));
      for (const i of branch) {
        (state.relayedTurns ||= {})[i] = true;
        const tTime = turns[i].clockTime || '';
        const rawTurn = msg.turns?.[i] || turns[i];
        const tEffects = rawTurn?.effects || (turns[i].silenceType ? msg.shelveFollowUp?.effects : null);
        (turns[i].beats || []).forEach((b, bIdx) => {
          const beatObj = tTime ? { text: b, time: tTime } : { text: b };
          if (bIdx === 0 && side && tEffects) beatObj.effects = tEffects;
          beats.push(beatObj);
        });
        if (turns[i].attachment) beats.push({ attach: turns[i].attachment, ...(tTime ? { time: tTime } : {}) });
      }
      state.visitedTurns = [...path, ...branch];
      const nextChoices = turns[branch.at(-1)]?.choices;
      state.turnIndex = nextChoices ? branch.at(-1) : turns.length;
      state.picked = nextChoices ? null : opt.idx;
      if (chosen.endChat) state.endedEarly = true;
      if (!side && msg.turns?.length) msg.choices = nextChoices || null;
      const answerKey = side ? `side-${msg.id}` : msg.id;
      if (nextChoices) delete c.answeredThreads[answerKey];
      else c.answeredThreads[answerKey] = opt.idx;
      if (chosen.triggerSideId) {
        const ids = [].concat(chosen.triggerSideId);
        for (const id of ids) (c.pendingSideDeliveries ||= {})[id] ??= Date.now() + 1200;
        scheduleSideDeliveries(c);
      }
      options.final = state.picked != null;
      userScrolledUp[contact] = false;
    } else if (opt.kind === 'barcelona') {
      const {stance,reply,effects}=barcelonaReplies[opt.idx];
      const ownsEvidence=k=>c.axes?.[k] || c.flags?.[k] || c.evidence?.includes?.(k);
      const getsSlip=stance==='CLOSURE' && (c.axes?.rep ?? 0)>=45 || stance==='EXPOSE' && (ownsEvidence('CLUE_SORA_DEBT') || ownsEvidence('CLUE_CLOCK_TELL'));
      careerCore.applyChoiceEffects(c,{...effects,FLAG_SORA_STANCE:stance,...(getsSlip?{EVIDENCE_SORA_SLIP:true}:{})});
      (c.answeredThreads ||= {})['C11.1']=opt.idx;
      beats=[reply];
      if (getsSlip) beats.push('公证过的签单原件在附件里。把它留好。',{attach:{type:'note',title:'签单原件 · 公证副本',subtitle:'Barcelona · Sora',lines:['四十万旧债','比佛利私局结算单 · EVIDENCE_SORA_SLIP']}});
    } else if (opt.kind === 'farewell') {
      (c.answeredThreads ||= {})['S-06']=true;
    } else if (opt.kind === 'unreachable') {
      options.notDelivered=true;
    } else if (opt.kind === 'bill') {
      const hotel = /Hotel|Resort/.test(contact);
      if (payCareerBill(c, opt.bill).ok) {
        options.transfer = { type: 'transfer', title: opt.bill.title, amount: opt.bill.amount, done: true };
        beats = [hotel ? '感谢您的确认，入住预授权已结清，祝您参赛顺利。' : '收到了，这边记上啦，安心去忙你的。'];
      } else {
        deferredBills[opt.bill.id] = true;
        beats = [hotel ? '好的，已为您暂挂房账，退房前到前台结清即可。' : '没事不急这几天，你先顾好眼前的比赛。'];
      }
    } else if (opt.kind === 'swap') {
      c.activeSwap = opt.accept ? { ...stage.swapOffer } : null;
      c.answeredThreads[`swap-${stage.id}`] = opt.accept ? 0 : 1;
      beats = [opt.accept ? `说定了，咱们互换 ${opt.pct}%，谁进深圈谁请吃宵夜，决赛桌见！` : '没问题，各自稳着打，场外见。'];
    } else if (opt.kind === 'action') {
      c.actionSoldPct = opt.pct;
      c.answeredThreads[`action-${stage.id}`] = opt.pct;
      beats = [opt.pct ? `好，给你锁下 ${opt.pct}% 股份，赢输都按比例干净结算，放手去打。` : '有魄力。状态在线的时候自己全扛确实最痛快。'];
    } else if (opt.kind === 'review') {
      (c.reviewedHands ||= {})[opt.handRevKey] = true;
      text = opt.ex.heroText;
      beats = opt.ex.replyBeats;
    }
    queueConversation(c, stageKey, contact, { text }, beats, options);
  }

  // ------------------------------------------------------------------ Renderers
  function renderTopBanner(stage) {
    const node = shell.querySelector('#iosTopBanner');
    if (!node) return;
    if (!topBanner || screenMode === 'lock') {
      node.hidden = true;
      node.dataset.bannerKey = '';
      node.classList.remove('show');
      return;
    }
    const key = `${topBanner.kind || ''}|${topBanner.contact || ''}|${topBanner.title || ''}|${topBanner.body || ''}`;
    const sameBanner = !node.hidden && node.dataset.bannerKey === key;
    node.hidden = false;
    node.dataset.bannerKey = key;
    if (!sameBanner) {
      node.innerHTML = `
        <button class="itb-card" id="itbGo">
          <div class="in-ico ${topBanner.contact ? 'msg' : topBanner.kind === 'online' ? 'bank' : 'map'}">${topBanner.contact ? SVG.msgApp : topBanner.kind === 'online' ? SVG.newsApp : SVG.mapApp}</div>
          <div class="in-body">
            <div class="in-head"><b>${esc(topBanner.title)}</b><span>现在</span></div>
            <p>${esc(topBanner.body)}</p>
          </div>
        </button>
      `;
    }
    const btn = node.querySelector('#itbGo');
    if (btn) btn.onclick = topBanner.contact ? () => openThread(topBanner.contact) : () => goToMatch(stage);
    if (!sameBanner) nextFrame(() => { if (topBanner) node.classList.add('show'); });
  }

  function renderAttachment(att,dir,contact) {
    if (!att) return '';
    if (att.type === 'multisig_auth') {
      const mode=att.mode || att.authLevel || att.auth || getCareer().axes?.C9_2_AUTH;
      return `<article class="im-att-card im-auth"><small>Action Staking · C9.2</small><b>${esc(accessModeLabel(mode))}</b><svg viewBox="0 0 130 35" role="img" aria-label="Justin 签名"><path d="M9 24c-3 12 13 14 18-18l-7 17c6 7 10 1 14-6-5 12-1 15 7 2m-1 8c17-19 5-3 7-2s9-7 13-17l-7 18 15-7-5 8 10-7 2 6 12-3m-11 8 42-5" fill="none" stroke="#e5a94e" stroke-width="1.4"/></svg></article>`;
    }
    if (att.type === 'cloudops') return `<button class="im-att-card im-ops" data-nav="cloudops"><small>us-west-2</small><b>hospital-bid-watcher-agent</b><em>RUNNING</em><code>${esc(att.mode||getCareer().axes?.dannyAgentMode||'confirm_required')}</code></button>`;
    if (att.type === 'map_route') {
      return `<article class="im-att-card im-route"><svg viewBox="0 0 240 85" aria-hidden="true"><rect width="240" height="85" fill="#23352f"/>
        <g fill="none" stroke="#48564c" stroke-width="3"><path d="m0 24 240 42M16 0l58 85M98 0l53 85M176 0l40 85M0 64l240-42"/></g>
        <path d="m35 62 47-6 28-25 45 9 51-20" fill="none" stroke="#66bbff" stroke-linecap="round" stroke-linejoin="round" stroke-width="5"/>
        <circle cx="35" cy="62" r="5" fill="#f5faff"/><circle cx="206" cy="20" r="6" fill="#ff5e62"/></svg>
        <small>地图 · 驾车路线</small><b>${esc(att.title || [att.from,att.to].filter(Boolean).join(' → '))}</b><span>${esc([att.via || att.highway,att.distance || att.miles,att.duration].filter(Boolean).join(' · '))}</span></article>`;
    }
    if (att.type === 'video_clip') {
      const src = att.src || 'assets/photos/danny_stream_tv.jpg';
      return `<button class="im-att-card im-clip" data-open-clip="${esc(att.clipId || '')}" data-src="${esc(src)}" data-author="${esc(att.author || '')}" data-title="${esc(att.title || '')}">
        <img src="${esc(src)}" alt=""><i>${SVG.play}</i><small>ReefTok · @${esc(att.author || 'ReefTok')}</small><b>${esc(att.title || '查看视频')}</b></button>`;
    }
    if (att.type === 'wallet_pass') {
      return `<button class="im-att-card im-pass" data-nav="wallet"><small>${esc(att.carrier || 'Apple Wallet')}</small><b>${esc(att.from)} → ${esc(att.to)}</b><span>座位 ${esc(att.seat || '待分配')}　·　打开钱包 ›</span></button>`;
    }
    if (att.type === 'app_card' && APP_MODES.has(appMode(att.app || att.screenMode))) {
      const mode = appMode(att.app || att.screenMode);
      return `<button type="button" class="im-app-card" data-nav="${esc(mode)}" data-call-contact="${esc(att.contact || '')}"><small>${mode === 'video' ? 'FaceTime' : '钱包'}</small><b>${esc(att.title)}</b><span>${esc(att.label || '打开 →')}</span></button>`;
    }
    if (att.type === 'voice') {
      const dur = att.duration || '0:21';
      const rawTrans = String(att.transcript || att.caption || att.subtitle || '').replace(/^(?:已?转为?文字[：:\s·]*)/, '').trim();
      const bars = [4, 9, 13, 7, 15, 11, 6, 14, 10, 5, 12, 8, 14, 7, 10, 5, 8, 14, 5, 16, 9, 12, 5, 8];
      return `
        <div class="im-bbl in im-voice">
          <div class="iv-row">
            <button type="button" class="iv-play" data-voice="${esc(rawTrans)}" data-audio="${esc(att.audioSrc || att.src || '')}" aria-label="播放语音">${SVG.play}</button>
            <div class="iv-wave">${bars.map(h => `<i style="height:${h}px"></i>`).join('')}</div>
            <span class="iv-dur">${esc(dur)}</span>
          </div>
          ${rawTrans ? `<details class="iv-trans"><summary>语音转文字</summary><small class="im-voice-trans">${esc(rawTrans)}</small></details>` : ''}
        </div>
      `;
    }
    if (att.type === 'transfer') return receiptMarkup(att,dir,contact,stageClock(getCareer().currentStageId,getCareer()).date);
    if (att.type === 'finance_card') {
      return `
        <div class="im-att-card transfer zelle">
          <div class="iac-top"><span>${esc(att.topLeft || 'Chase · Zelle®')}</span><span>${esc(att.topRight || '')}</span></div>
          <div class="iac-title">${esc(att.title || '')}</div>
          <div class="iac-sub">${esc(att.sub || '')}</div>
        </div>
      `;
    }
    if (att.type === 'photo') {
      const fallback = /窗|漏水/.test(att.title || '') ? 'lin_window_leak' : /直播|截屏/.test(att.title || '') ? 'danny_stream_tv' : 'danny_chip_rack';
      const src = att.src || `assets/photos/${fallback}.jpg`;
      const alt = att.alt || att.caption || att.title || '照片';
      const pzAttr = att.puzzleId ? ` data-photo-puzzle="${esc(att.puzzleId)}"` : '';
      return `<button type="button" class="im-photo-bubble" data-photo-src="${esc(src)}" data-photo-alt="${esc(alt)}"${pzAttr} aria-label="查看照片：${esc(alt)}"><img src="${esc(src)}" alt="${esc(alt)}" decoding="async"></button>`;
    }
    if (att.type === 'note') {
      const lines = Array.isArray(att.lines) ? att.lines : [];
      return `
        <div class="im-att-card note">
          <div class="iac-photo-head">${esc(att.title || '备忘')}</div>
          ${att.subtitle ? `<div class="iac-sub">${esc(att.subtitle)}</div>` : ''}
          ${lines.length ? `<div class="iac-lines">${lines.map(l => `<div>${esc(l)}</div>`).join('')}</div>` : ''}
        </div>
      `;
    }
    if (att.type === 'sticker') {
      return `<div class="im-sticker-card ch-sticker-card" role="img" aria-label="${esc(att.label || '贴纸')}"><span>${esc(att.emoji || '🐕')}</span>${att.label ? `<small>${esc(att.label)}</small>` : ''}</div>`;
    }
    if (att.type === 'gate') {
      return `<div class="im-bbl in"><span>门禁码：${esc(att.code || att.title || '')}${att.meta ? ` · ${esc(att.meta)}` : ''}</span></div>`;
    }
    return `<div class="im-bbl in"><span>${esc(att.title || '')}${att.subtitle ? `：${esc(att.subtitle)}` : ''}</span></div>`;
  }

  function renderLock(c, stage, clk) {
    const wallCity = isAct5Choice(c) ? 'motel' : (stage.city || 'la');
    const focusOn = Boolean(c.alarmSwitches?.focus || isZoeySleepFocusAt(c, stage));
    return `
      <div class="ios-lock city-${esc(wallCity)}${focusOn ? ' is-sleep-focus' : ''}">
        <div class="lock-top">
          <div class="lock-date">${esc(clk.date)}</div>
          <div class="lock-clock">${esc(clk.time)}</div>
        </div>
        <div class="lock-notifs">
          ${lockNotifsShown.map((n, i) => `
            <button class="ios-notif" data-notif="${i}">
              ${notifIconMarkup(n.app)}
              <div class="in-body">
                <div class="in-head"><b>${esc(n.title)}</b><span>${esc(n.time)}</span></div>
                <p>${esc(n.body)}</p>
              </div>
            </button>
          `).join('')}
        </div>
        ${focusOn ? `<div class="lock-focus-pill" role="status">${uiIcon('moon')} 睡眠专注模式</div>` : ''}
        <div class="lock-foot">
          <button class="lock-circle-btn" type="button" aria-label="手电筒">${SVG.torch}</button>
          <button class="lock-hint" data-unlock>轻点进入主屏</button>
          <button class="lock-circle-btn" type="button" data-nav="camera" aria-label="相机">${SVG.camera}</button>
        </div>
      </div>
    `;
  }

  function renderList(c, stage, clk) {
    const prevStage = STAGES.find(s => s.order === stage.order - 1);
    const byContact = new Map();

    const byRecency = (a,b) => b.order - a.order || b.seqAt - a.seqAt || b.priority - a.priority;
    const upsertContact = (rawFrom, info) => {
      const from = normalizeContact(rawFrom);
      const soraMetNow = Boolean(activeInkRuntime || c?.axes?.soraMet || c?.flags?.soraMet);
      if (!from || (from === 'Sora' && !soraMetNow && stage.order < 5)) return;
      info.order ??= stage.order;
      info.seqAt ||= 0;
      const prev = byContact.get(from);
      if (!prev || byRecency(info, prev) < 0) {
        byContact.set(from, {
          from, order: info.order, seqAt: info.seqAt || 0,
          preview: info.preview,
          unread: Boolean(info.unread || prev?.unread),
          timeLabel: info.timeLabel,
          priority: info.priority,
        });
      } else if (info.unread) {
        prev.unread = true;
      }
    };

    if (isAct5Choice(c)) {
      let p = 100;
      for (const [who, data] of Object.entries(ROUTE_THREADS)) {
        upsertContact(who, { preview: data.preview, unread: true, timeLabel: clk.time, priority: p-- });
      }
    }
    // 1. Pre-game Backstory baseline (lowest priority, overridden by newer messages)
    (BACKSTORY_THREADS || []).forEach((b, idx) => {
      const lastMsg = b.messages?.at(-1);
      if (!lastMsg) return;
      upsertContact(b.from, {
        order: -1, preview: attachmentPreview(lastMsg.attachment) || lastMsg.text || '',
        unread: false,
        timeLabel: shortDateOf(b.dateLabel),
        priority: 10 + idx * 0.01,
      });
    });

    // 2. Unlocked Side Threads (chronological priority by unlockOrder; floats to top when unlocked on current stage!)
    ALL_SIDE_THREADS.forEach((t, idx) => {
      if (!sideVisible(c, stage, t)) return;
      const st = ensureSideState(c, t);
      const isCurrentStageSide = t.unlockOrder === stage.order;
      upsertContact(t.from, {
        order: t.unlockOrder, seqAt: st.seqAt || 0,
        preview: latestPreviewOfMsg({ ...t, ...st }, c),
        unread: !st.read && sideDelivered(c,t),
        timeLabel: shortDateOf(t.timeLabel),
        priority: isCurrentStageSide ? 82 + idx * 0.01 : 20 + t.unlockOrder + idx * 0.01,
      });
    });

    // 3. Earlier & current stage messages from c.messages (newest first in c.messages)
    const msgsChron = [...(c.messages || []),...authoredThreads(c,stage)].reverse();
    msgsChron.forEach((m, idx) => {
      const mOrder = getStage(m.stageId)?.order || 0;
      const isCur = m.stageId === stage.id;
      const isPrev = prevStage && m.stageId === prevStage.id;
      const mClk = stageClock(m.stageId || stage.id, c);
      const unread = Boolean(m.unread || (!m.markedRead && (m.choices?.length || m.turns?.some(t => t.choices?.length)) && m.picked == null));
      upsertContact(m.from, {
        order: mOrder, seqAt: m.seqAt || m.at, preview: latestPreviewOfMsg(m),
        unread,
        timeLabel: isCur ? (m.clockTime || clk.time) : (isPrev ? '昨天' : shortDateOf(mClk.date)),
        priority: isCur ? 95 + idx * 0.01 : 20 + mOrder + idx * 0.01,
      });
    });

    if (!isAct5Choice(c)) {
      // 4. Unpaid bill & Action sell
      if (stage.bill && billInMessages(c, stage) && !c.paidBills.includes(stage.bill.id) && !deferredBills[stage.bill.id]) {
        const payee = normalizeContact(BILL_PAYEE[stage.bill.id]);
        if (payee) {
          upsertContact(payee, {
            preview: /Hotel|Resort/.test(payee) ? `入住预授权：${stage.bill.title} $${money(stage.bill.amount)}` : `${stage.bill.title} $${money(stage.bill.amount)}`,
            unread: true,
            timeLabel: clk.time,
            priority: 92,
          });
        }
      }
      if (stage.actionSellAllowed && !pausedOrActiveMatch(stage)) {
        upsertContact('老臧', {
          preview: `这场买入 $${money(stage.buyIn)}。要不要匀点股份给我和几个熟人投资方？`,
          unread: c.answeredThreads[`action-${stage.id}`] === undefined,
          timeLabel: clk.time,
          priority: 91,
        });
      }
    }

    for (const [key, events] of Object.entries(c.chatLog || {})) {
      const [sid, contact] = key.split('|'), last = events.at(-1);
      if (!last) continue;
      const preview = attachmentPreview(last.attach) || last.text || '';
      const lastTime = String(last.time || '').trim();
      upsertContact(contact, {
        order: sid === 'act5-route' ? 12.9 : getStage(sid).order, seqAt: last.seqAt || last.at || 0,
        priority: 110, unread: events.some(ev => ev.unread),
        timeLabel: sid === stage.id ? (lastTime ? lastTime.split(/\s+/).at(-1) : clk.time) : shortDateOf(stageClock(sid, c).date),
        preview: last.dir === 'out' ? `你：${preview}` : preview,
      });
    }
    const items = [...byContact.values()].sort(byRecency);
    const inRoom = isRoomOpen ? isRoomOpen() : true;
    const match = pausedOrActiveMatch(stage);
    const canGo = inRoom && !isAct5Choice(c) && !c.endingId;
    const script = getStageScript(stage.id);
    const city = CITIES[stage.city] || CITIES.la;

    const stageDisplayTitle = (stage.id === '1-2' && !c.axes?.ch12BustoutDone)
      ? '阿罕布拉 · 一楼车库周五深码夜'
      : stage.title;
    const venuePillHtml = canGo ? `
      <button class="ios-venue-pill" id="iosVenueGo">
        <div class="in-ico ${stage.city === 'online' ? 'bank' : 'map'}">${stage.city === 'online' ? SVG.newsApp : SVG.mapApp}</div>
        <div class="ivp-mid">
          <b>${esc(match ? `回到牌桌 · ${stageDisplayTitle}` : (stage.city === 'online' ? `切入客户端 · ${stageDisplayTitle}` : `出发前往 · ${stageDisplayTitle}`))}</b>
          <span>${esc(match ? `第 ${Math.max(1, match.game?.handNo || 1)} 手进行中 · 剩余 ${match.remaining} 人` : (script?.venue || city.venue || city.name))}</span>
        </div>
        <em class="ivp-go">›</em>
      </button>
    ` : '';

    return `
      <div class="ios-app ios-list-app">
        <div class="ios-list-topbar">
          <button class="ios-link" data-nav="home">‹ 主屏幕</button>
          <b class="ios-nav-title">信息</b>
          <div class="ios-topbar-r">
            <button class="ios-link" id="iosEditBtn">已读</button>
            <span class="ios-compose-ico" aria-hidden="true">${uiIcon('compose')}</span>
          </div>
        </div>
        <div class="ios-search">
          <span class="is-l">${uiIcon('search')}<span>搜索</span></span>
        </div>
        ${venuePillHtml}
        <div class="ios-list">
          ${items.map(item => `
            <button class="ios-row ${item.unread ? 'is-unread' : ''}" data-open-thread="${esc(item.from)}">
              <i class="ios-dot ${item.unread ? 'on' : ''}"></i>
              ${avatarMarkup(item.from, 'lg')}
              <div class="ios-row-mid">
                <div class="ios-row-top"><b>${esc(item.from)}${secondaryLine(item.from,c) ? '<small class="im-sim">副</small>' : ''}</b><span>${esc(item.timeLabel)}</span></div>
                <p>${esc(item.preview)}</p>
              </div>
            </button>
          `).join('')}
        </div>
      </div>
    `;
  }

  function renderThread(c, stage, { deferSheetOpen = false } = {}) {
    const contact = normalizeContact(activeContact);
    const inkChannel = (activeInkRuntime && normalizeContact(activeInkRuntime.contact) === contact) ? activeInkRuntime.channelOverride : '';
    const isSms = inkChannel === 'sms' ? true : (inkChannel === 'imessage' || inkChannel === 'ai_terminal' ? false : isSmsContact(contact));
    const presentHere = isPresentAtLiveTable(contact, stage);
    const callAvailable = !isSms && !presentHere && canVideoCall(contact,c);
    const isGrp = isGroupThread(contact);
    const key = `${isAct5Choice(c) ? 'act5-route' : stage.id}|${contact}`;
    const timeline = collectContactTimeline(c, stage, contact);
    const initialBeats = flattenInitialBeats(c, stage, contact);
    const initialRevealed = playedThreads[key]
      ? initialBeats.length
      : Math.min(initialBeats.length, revealedCount[key] ?? initialBeats.length);
    const allDone = !typingNow && initialRevealed >= initialBeats.length;

    const rows = [];
    let initialCursor = 0;
    const pushIn = (rawText, extra = {}) => {
      const { speaker, body } = parseGroupSpeaker(rawText, isGrp);
      rows.push({ kind: 'bbl', dir: 'in', text: body, speaker, isSms, ...extra });
    };

    timeline.forEach(grp => {
      if (grp.isBackstory) {
        if (activeInkRuntime) return;
        rows.push({ kind: 'time', html: `<span class="t-bold">${esc(grp.dateHeader)}</span>` });
        for (const bm of grp.entries) {
          const dir = bm.dir === 'out' ? 'out' : 'in';
          if (bm.text) {
            if (dir === 'in') pushIn(bm.text);
            else rows.push({ kind: 'bbl', dir: 'out', text: bm.text, speaker: '', isSms });
          }
          if (bm.attachment) rows.push({ kind: 'att', dir, attach: bm.attachment, speaker: '' });
        }
        return;
      }

      const gClk = stageClock(grp.stageId, c);
      const cleanChatEvents = grp.chatEvents.filter(ev => !ev?.screenlifePreview);
      const firstEntryTime = String(grp.entries[0]?.clockTime || '').trim();
      const firstEvTime = grp.entries.length === 0 ? String(cleanChatEvents[0]?.time || '').trim() : firstEntryTime;
      const timeHeader = grp.dateHeader
        ? `<span class="t-bold">${esc(shortDateOf(grp.dateHeader))}</span> ${esc(String(grp.dateHeader).replace(/^.*?[·\s]+/, ''))}`
        : firstEvTime
          ? `<span class="t-bold">${esc(firstEvTime.includes(' ') ? firstEvTime.split(/\s+/)[0] : (grp.isCurrent ? '今天' : shortDateOf(gClk.date)))}</span> ${esc(firstEvTime.includes(' ') ? firstEvTime.split(/\s+/).slice(1).join(' ') : firstEvTime)}`
          : grp.isCurrent
            ? `<span class="t-bold">今天</span> ${esc(gClk.time)}`
            : `<span class="t-bold">${esc(shortDateOf(gClk.date))}</span> ${esc(gClk.time)}`;
      rows.push({ kind: 'time', html: timeHeader });
      let lastGrpEvTime = firstEvTime || gClk.time;

      const legacyEnd = Math.max(0, ...grp.entries.filter(m => !m.seqAt).map(m => m.at || 0));
      const ordered = [
        ...grp.entries.map(m => ({m, at: m.seqAt || m.at || 0})),
        ...cleanChatEvents.map(ev => ({ev, at: ev.seqAt || ev.at || legacyEnd})),
      ].sort((a,b) => a.at - b.at);
      for (const {m, ev} of ordered) {
        if (ev) {
          if (ev.silent) {
            if (ev.silent === 'read_no_reply') rows.push({ kind: 'read_stub', text: ev.status || '已读 23:21' });
            continue;
          }
          const evTime = String(ev.time || '').trim();
          if (evTime && clockGapMinutes(lastGrpEvTime, evTime) >= 12) {
            const parts = evTime.split(/\s+/);
            const tHtml = parts.length > 1
              ? `<span class="t-bold">${esc(parts[0])}</span> ${esc(parts.slice(1).join(' '))}`
              : `<span class="t-bold">${grp.isCurrent ? '今天' : esc(shortDateOf(gClk.date))}</span> ${esc(evTime)}`;
            rows.push({ kind: 'time', html: tHtml });
            lastGrpEvTime = evTime;
          }
          if (ev.kind === 'stamp') {
            rows.push({ kind: 'time', html: esc(ev.text) });
            continue;
          }
          if (ev.kind === 'tell') {
            rows.push({ kind: 'tell', text: ev.text });
            continue;
          }
          const attObj = ev.attach || ev.attachment;
          if (attObj) rows.push({ kind: 'att', dir: ev.dir, current:grp.isCurrent, attach: attObj, notDelivered: ev.notDelivered, status: ev.status, fresh: ev.fresh });
          else if (ev.dir === 'in') pushIn(ev.text, { fresh: ev.fresh, tapback: ev.tapback, aiSpeaker: ev.aiSpeaker || '' });
          else rows.push({ kind: 'bbl', dir: 'out', text: ev.text, tapback: ev.tapback, isSms, current:grp.isCurrent, notDelivered: ev.notDelivered, status: ev.status, fresh: ev.fresh });
          ev.fresh = false;
          continue;
        }
        const mTime = String(m?.clockTime || '').trim();
        if (mTime && clockGapMinutes(lastGrpEvTime, mTime) >= 12) {
          rows.push({
            kind: 'time',
            html: `<span class="t-bold">${grp.isCurrent ? '今天' : esc(shortDateOf(gClk.date))}</span> ${esc(mTime)}`,
          });
          lastGrpEvTime = mTime;
        }
        if (m.notDelivered || m.dir==='out' || /Not Delivered|未送达/i.test(m.status||'')) {
          const outgoing={dir:'out',current:grp.isCurrent,isSms,status:m.status,notDelivered:m.notDelivered};
          if (m.text || m.beats?.length) rows.push({...outgoing,kind:'bbl',text:m.text || m.beats.join(' ')});
          if (m.attachment) rows.push({...outgoing,kind:'att',attach:m.attachment});
          continue;
        }
        if (m.isRoute) {
          for (const text of m.beats || []) {
            if (grp.isCurrent && !playedThreads[key]) {
              if (initialCursor < initialRevealed) pushIn(text, { fresh: revealingThreadKey === key && initialCursor === freshRevealIdx });
              initialCursor++;
            } else {
              pushIn(text);
            }
          }
          continue;
        }

        const turns = getMsgTurns(m, c);
        const picks = (m.turnPicks && Object.keys(m.turnPicks).length)
          ? m.turnPicks
          : (() => {
              if (m.picked == null) return {};
              const idx = turns.findIndex(t => t.choices?.length);
              return idx >= 0 ? { [idx]: m.picked } : {};
            })();
        const hasPickedAny = Object.keys(picks).length > 0;
        // Initial progressive reveal ONLY when in current stage, nothing picked yet, and thread hasn't finished initial open
        if (grp.isCurrent && !hasPickedAny && !playedThreads[key]) {
          for (const t of turnRun(turns, 0)) {
            for (const text of turns[t].beats || []) {
              if (initialCursor < initialRevealed) pushIn(text, { fresh: revealingThreadKey === key && initialCursor === freshRevealIdx });
              initialCursor++;
            }
            if (initialCursor <= initialRevealed && turns[t].attachment) {
              rows.push({ kind: 'att', dir: 'in', attach: turns[t].attachment, speaker: '' });
            }
            if (turns[t].choices?.length) break;
          }
          continue;
        }

        for (const t of historyPath(m, turns)) {
          const turn = turns[t];
          if (!m.relayedTurns?.[t]) {
            for (const text of turn.beats || []) pushIn(text);
            if (turn.attachment) rows.push({ kind: 'att', dir: 'in', attach: turn.attachment });
          }
          const choice = turn.choices?.[picks[t]];
          if (choice && !m.loggedPicks?.[t]) {
            rows.push({ kind: 'bbl', dir: 'out', text: choice.sendText || choice.label, isSms, current:grp.isCurrent, notDelivered: choice.notDelivered || m.notDelivered, status: choice.status || '已读' });
            replyLines(choice).forEach(line => pushIn(line));
          }
          if (choice?.endChat) break;
          if (!choice && turn.choices?.length) break;
        }
      }
    });
    freshRevealIdx = -1;
    if (!isSms && !failedLine(contact,c,stage) && (typingNow || pendingReplies(c).some(j => j.contact === contact && j.ev.delivery.phase === 'typing'))) rows.push({ kind: 'typing' });

    const streamHtml = rows.map((r, idx) => {
      if (r.kind === 'time') return `<div class="ios-chat-time">${r.html}</div>`;
      if (r.kind === 'tell') return `<div class="im-tell-note">${esc(r.text)}</div>`;
      if (r.kind === 'read_stub') return `<div class="im-status" style="align-self:flex-start;margin:2px 12px">${esc(r.text)}</div>`;
      if (r.kind === 'typing') {
        return `<div class="im-row in new-sender"><div class="im-msg-line">${isGrp ? avatarMarkup(contact, 'chat') : ''}<div class="im-typing" aria-label="正在输入"><i></i><i></i><i></i></div></div></div>`;
      }
      const prev = rows[idx - 1];
      const next = rows[idx + 1];
      const samePrev = prev && (prev.kind === 'bbl' || prev.kind === 'att') && prev.dir === r.dir && (prev.speaker || prev.aiSpeaker || '') === (r.speaker || r.aiSpeaker || '');
      const sameNext = next && (next.kind === 'bbl' || next.kind === 'att') && next.dir === r.dir && (next.speaker || next.aiSpeaker || '') === (r.speaker || r.aiSpeaker || '');
      const bblSameNext = next && next.kind === 'bbl' && next.dir === r.dir && (next.speaker || next.aiSpeaker || '') === (r.speaker || r.aiSpeaker || '');
      const spaceCls = samePrev ? 'same-sender' : 'new-sender';
      const tailCls = r.kind === 'bbl' && !bblSameNext ? `tail ${r.dir} ic-cluster-end ch-msg-cluster-end` : '';
      const rowWho = r.dir === 'out' ? 'Justin' : (r.speaker || contact);

      const isLastOut = r.dir === 'out' && !rows.slice(idx + 1).some(x => x.dir === 'out' );
      const failed = r.notDelivered || /未送达|Not Delivered/i.test(r.status || '') || (isLastOut && r.current && failedLine(contact,c,stage));
      const receiptOff = c.readReceiptsOff?.[contact] || (contact === 'Sora' && stage.id === '3-2')
        || (contact === 'Danny' && (c.axes?.FLAG_AUDIT_TRAP || c.FLAG_AUDIT_TRAP || c.flags?.FLAG_AUDIT_TRAP));
      const receipt = receiptOff ? '已送达' : (!r.status || r.status === '已读' ? `已读 · ${advanceClockOrganic(stageClock(stage.id,c).time, 1, 3, { deterministic: true })}` : r.status);
      const bang = failed ? '<i class="im-fail-bang" aria-label="发送失败">!</i>' : '';
      const statusHtml = failed ? '<span class="im-status im-failed">[!] 未送达（Not Delivered）</span>' : isLastOut && !isSms ? `<span class="im-status" data-last-status>${esc(receipt)}</span>` : '';
      if (r.kind === 'att') {
        return `<div class="im-row ${r.dir} ${spaceCls}${!sameNext ? ' ch-msg-cluster-end' : ''} ${r.fresh ? 'fresh' : ''}"><div class="im-msg-line">${isGrp && r.dir === 'in' ? avatarMarkup(rowWho, 'chat') : ''}${renderAttachment(r.attach, r.dir, contact)}${bang}</div>${statusHtml}</div>`;
      }
      const jumboCls = isJumboEmojiText(r.text) ? ' im-jumbo-emoji ch-jumbo-emoji' : '';
      const tapbackHtml = r.tapback ? `<i class="im-tapback-pill ch-tapback-pill" aria-label="表情回应">${esc(r.tapback)}</i>` : '';
      const aiBadgeHtml = r.dir === 'in' && r.aiSpeaker
        ? `<small class="im-ai-speaker${r.aiSpeaker === 'GPT' ? ' is-gpt' : ''}">${esc(r.aiSpeaker)}</small>`
        : '';
      const bblCls = r.dir === 'out' ? (r.isSms ? 'out sms' : 'out') : 'in';
      if (isGrp && r.dir === 'in' && r.speaker) {
        const showName = !samePrev;
        const showAv = !sameNext;
        return `
          <div class="im-row in ${spaceCls} im-grp-row ${r.fresh ? 'fresh' : ''}">
            ${showName ? `<span class="im-grp-name">${esc(r.speaker)}</span>` : ''}
            <div class="im-grp-wrap">
              <span class="im-grp-slot">${showAv ? avatarMarkup(r.speaker, 'sm') : ''}</span>
              <div class="im-bbl ${bblCls} ${tailCls}${jumboCls}">${tapbackHtml}${aiBadgeHtml}<span>${esc(r.text)}</span></div>
            </div>
          </div>
        `;
      }

      return `
        <div class="im-row ${r.dir} ${spaceCls} ${r.fresh ? 'fresh' : ''}">
          <div class="im-msg-line">
            <div class="im-bbl ${bblCls} ${tailCls}${jumboCls}">${tapbackHtml}${aiBadgeHtml}<span>${esc(r.text)}</span></div>${bang}
          </div>
          ${statusHtml}
        </div>
      `;
    }).join('');

    const opts = allDone ? availableOptions(c, stage, contact) : [];
    if (stagedOptionIdx != null && !opts[stagedOptionIdx]) stagedOptionIdx = null;
    const totalUnread = unreadCount(c);
    const canReopenSheet = opts.length > 0 && !replySheetOpen;
    const showSendBtn = opts.length > 0 || Boolean(composerDraftState);
    const hasStaged = replySheetOpen && stagedOptionIdx != null && Boolean(opts[stagedOptionIdx]);
    const sendCls = (hasStaged || composerDraftState?.ready) ? 'ready' : 'idle';
    const fieldCls = (hasStaged || composerDraftState?.text) ? 'filled' : (canReopenSheet ? 'prompt-hint' : '');
    const fieldText = composerDraftState?.text
      ? composerDraftState.text
      : hasStaged
        ? cleanDirectLabel(opts[stagedOptionIdx].silenceType ? opts[stagedOptionIdx].label : (opts[stagedOptionIdx].sendText || opts[stagedOptionIdx].label))
        : (canReopenSheet ? '轻点回复 ▲' : (opts.length > 0 && replySheetOpen ? '选择下方回复…' : (isSms ? '短信' : 'iMessage')));
    const zoeyAsleep = contact === 'Zoey' && !isSms && isZoeySleepFocusAt(c, stage);
    const sideSub = inkChannel === 'ai_terminal'
      ? 'AI 复盘终端'
      : ALL_SIDE_THREADS.find(t => normalizeContact(t.from) === contact && sideVisible(c, stage, t) && t.displaySub)?.displaySub;

    return `
      <div class="ios-app ios-thread${isSms ? ' ios-sms' : ''}">
        <div class="ios-thread-head">
          <button class="ios-back-pill" data-nav="list">
            ${uiIcon('back')}<span>信息</span>
            ${totalUnread > 0 ? `<span class="ibp-count">${totalUnread}</span>` : ''}
          </button>
          <div class="ios-contact-center">
            ${isGrp ? `<span class="im-group-cluster">${['周叔','烧腊陈叔','Danny'].map(w => avatarMarkup(w,'sm')).join('')}</span>` : avatarMarkup(contact, 'hdr')}
            <span class="icc-name"><b>${esc(contact)}</b> <small>${sideSub ? esc(sideSub) : (contact === SGV_GROUP ? '14 人 · 混合短信群组' : isSms ? '短信 · SMS' : (contact === 'Sora' && stage.order >= 11 ? 'iMessage · +34 Barcelona' : 'iMessage'))}</small>${secondaryLine(contact,c) ? '<small class="im-sim">[副 · Mint 0149]</small>' : ''}</span>
          </div>
          ${callAvailable ? `<button type="button" class="ios-nav-r" data-nav="video" aria-label="FaceTime 视频通话">${uiIcon('video')}</button>` : `<span class="ios-nav-r ios-nav-r-inert" aria-hidden="true">${uiIcon('video')}</span>`}
        </div>

        <div class="ios-chat-scroll" id="iosChatScroll">
          <div class="im-service-tag">${inkChannel === 'ai_terminal' ? 'AI 复盘终端 · 本地加密流' : (isSms ? '短信 · SMS' : 'iMessage')}</div>
          ${streamHtml}
        </div>
        <button type="button" class="ios-jump-bottom" id="iosJumpBottom" hidden>↓ 最新消息</button>
        ${presentHere ? `<div class="ios-focus-status" role="status">${esc(contact)} 就在牌桌现场 · 直接抬头说话就行</div>` : ''}
        ${!presentHere && zoeyAsleep ? `<div class="ios-focus-status" role="status">${uiIcon('moon')} Zoey 已开启睡眠专注模式 · 对方通知已静音</div>` : ''}

        ${opts.length ? `
          <div class="ios-reply-sheet ${replySheetOpen && !deferSheetOpen ? 'open' : ''}" id="iosReplySheet">
            <div class="irs-head">
              <span>选择回复</span>
              <button class="irs-toggle" type="button" id="irsCloseBtn">暂不回复 ⌄</button>
            </div>
            <div class="irs-list">
              ${opts.map((o, i) => `<button class="irs-opt${stagedOptionIdx === i ? ' is-staged' : ''}${o.isExifUnlocked ? ' is-exif-unlocked' : ''}" data-opt-pick="${i}">${esc(cleanDirectLabel(o.label))}</button>`).join('')}
            </div>
          </div>` : ''}

        ${actionSheetOpen ? `<div class="pa-action-sheet"><button type="button" data-nav="camera">${SVG.camera} 拍摄现场照片发送（打开相机）</button><button type="button" data-dismiss-sheet>取消</button></div>` : ''}
        <div class="ios-composer" id="iosComposer">
          <button type="button" class="ic-plus" id="icPlusBtn" aria-expanded="${actionSheetOpen}" aria-label="更多操作">${uiIcon('plus')}</button>
          <div class="ic-input-wrap ${canReopenSheet ? 'clickable' : ''}" ${canReopenSheet ? 'id="icOpenSheet"' : ''}>
            <div class="ic-field ${fieldCls}" id="icField">${esc(fieldText)}</div>
          </div>
          ${showSendBtn
            ? `<button type="button" class="ic-send ${sendCls}" id="icSend" aria-label="发送">${SVG.arrowUp}</button>`
            : `<span class="ic-mic" aria-hidden="true">${uiIcon('voice')}</span>`}
        </div>
      </div>
    `;
  }

  function render({ keepScrollIfUp = false } = {}) {
    const c = getCareer();
    const stage = getStage(c.currentStageId);
    const clk = stageClock(stage.id, c);
    const vp = shell.querySelector('#iosViewport');
    const prevScroll = vp?.querySelector('#iosChatScroll');
    const normActive = normalizeContact(activeContact);
    const prevWasScrolledUp = Boolean(
      keepScrollIfUp && prevScroll && userScrolledUp[normActive]
      && (prevScroll.scrollHeight - prevScroll.scrollTop - prevScroll.clientHeight > 56),
    );
    const savedScrollTop = prevWasScrolledUp ? prevScroll.scrollTop : 0;

    const sbLeft = shell.querySelector('#iosSbLeft');
    if (sbLeft) {
      sbLeft.textContent = screenMode === 'lock'
        ? (clk.carrier || 'AT&T 5G').replace(/\s*5G\b/i, '').trim() || 'AT&T'
        : clk.time;
    }
    shell.querySelector('#iosIsland')?.classList.toggle('is-sleep-focus', Boolean(c.alarmSwitches?.focus || isZoeySleepFocusAt(c, stage)));
    const network = shell.querySelector('#iosNetwork'), lines = shell.querySelector('#iosLineStatus');
    if (network) network.textContent = clk.locked ? '无服务' : clk.netMode || (/\b5G\b/i.test(clk.carrier || '') ? '5G' : clk.carrier || '5G');
    shell.querySelector('#iosStatusbar')?.classList.toggle('pa-offline', Boolean(clk.locked));
    if (lines) {
      const dual = stage.id === '1-2' || (stage.id === '1-1' && (clk.time === '03:17' || c.axes?.mintActivated));
      lines.textContent = clk.locked ? '屏蔽袋已锁' : dual ? '主 AT&T / 副 Mint 5G' : '';
      lines.hidden = !lines.textContent;
    }
    const bat = shell.querySelector('#iosBatFill');
    if (bat) {
      bat.style.width = `${clk.bat}%`;
      bat.classList.toggle('low', clk.bat <= 20);
    }

    const prevSheetWasOpen = Boolean(vp?.querySelector('#iosReplySheet.open'));
    const hasRaf = typeof globalThis.window?.requestAnimationFrame === 'function';
    const shouldAnimateSheetOpen = screenMode === 'thread' && replySheetOpen && !prevSheetWasOpen && hasRaf;

    vp._chatResizeObs?.disconnect?.();
    vp._chatResizeObs = null;
    const appScroll = vp.querySelector('.pa-scroll')?.scrollTop || 0;
    vp.innerHTML = screenMode === 'lock' ? renderLock(c, stage, clk)
      : screenMode === 'list' ? renderList(c, stage, clk)
      : screenMode === 'thread' ? renderThread(c, stage, { deferSheetOpen: shouldAnimateSheetOpen }) : apps.markup(screenMode, c, stage);
    if (APP_MODES.has(screenMode)) {
      apps.mount(vp, screenMode, c, stage);
      const scroll = vp.querySelector('.pa-scroll');
      if (scroll && keepScrollIfUp) scroll.scrollTop = appScroll;
    }

    bindPhonePhotoFallbacks(vp);
    const bezel = shell.querySelector('.ios-bezel');
    bezel.style.backgroundImage = vp.querySelector('.pa-home')?.style.backgroundImage || '';
    apps.mountCall(shell, screenMode);
    renderTopBanner(stage);

    const scroll = vp.querySelector('#iosChatScroll');
    const jumpBtn = vp.querySelector('#iosJumpBottom');
    const replySheet = vp.querySelector('#iosReplySheet');
    if (scroll) {
      const syncJumpVisibility = () => {
        const dist = scroll.scrollHeight - scroll.scrollTop - scroll.clientHeight;
        userScrolledUp[normActive] = dist > 56;
        if (jumpBtn) jumpBtn.hidden = !(dist > 96);
      };
      const pinBottom = () => {
        scroll.scrollTop = scroll.scrollHeight;
        userScrolledUp[normActive] = false;
        if (jumpBtn) jumpBtn.hidden = true;
      };
      if (prevWasScrolledUp) {
        scroll.scrollTop = savedScrollTop;
        syncJumpVisibility();
      } else {
        pinBottom();
        nextFrame(() => {
          if (scroll.isConnected && !userScrolledUp[normActive]) pinBottom();
        });
      }
      if (shouldAnimateSheetOpen && replySheet) {
        window.requestAnimationFrame(() => {
          if (!replySheet.isConnected || !replySheetOpen) return;
          replySheet.classList.add('open');
          const animStart = performance.now();
          const trackPushUp = now => {
            if (!scroll.isConnected || !replySheet.isConnected) return;
            if (!userScrolledUp[normActive]) pinBottom();
            if (now - animStart < 310) window.requestAnimationFrame(trackPushUp);
          };
          window.requestAnimationFrame(trackPushUp);
        });
      }
      if (typeof globalThis.ResizeObserver === 'function') {
        let lastH = scroll.clientHeight;
        vp._chatResizeObs = new globalThis.ResizeObserver(() => {
          if (!scroll.isConnected) return;
          const curH = scroll.clientHeight;
          if (curH < lastH || (replySheet?.classList.contains('open') && !userScrolledUp[normActive])) {
            lastH = curH;
            pinBottom();
          } else {
            lastH = curH;
          }
        });
        vp._chatResizeObs.observe(scroll);
        if (replySheet) vp._chatResizeObs.observe(replySheet);
      }
      scroll.addEventListener('scroll', syncJumpVisibility, { passive: true });
      scroll.querySelectorAll('img').forEach(img => {
        if (!img.complete) {
          img.addEventListener('load', () => {
            if (scroll.isConnected && !userScrolledUp[normActive]) pinBottom();
            else if (scroll.isConnected) syncJumpVisibility();
          }, { once: true });
        }
      });
      if (jumpBtn) {
        jumpBtn.onclick = e => {
          e.stopPropagation();
          sound?.play('button');
          pinBottom();
        };
      }
      scroll.onclick = e => { if (!e.target.closest('button')) triggerSkip(); };
    }

    vp.querySelector('#irsCloseBtn')?.addEventListener('click', () => {
      sound?.play('button');
      replySheetOpen = false;
      stagedOptionIdx = null;
      if (replySheet && hasRaf) {
        replySheet.classList.remove('open');
        setTimeout(() => {
          if (open && screenMode === 'thread' && !replySheetOpen) render({ keepScrollIfUp: true });
        }, 230);
      } else {
        render({ keepScrollIfUp: true });
      }
    });
    vp.querySelector('#icOpenSheet')?.addEventListener('click', () => {
      sound?.play('button');
      actionSheetOpen = false;
      replySheetOpen = true;
      render();
    });
    vp.querySelector('#icSend')?.addEventListener('click', (e) => {
      e.stopPropagation();
      triggerSkip();
      if (screenMode !== 'thread') return;
      const optsNow = availableOptions(c, stage, normalizeContact(activeContact));
      if (!optsNow.length) return;
      if (!replySheetOpen) {
        stagedOptionIdx = null;
        actionSheetOpen = false;
        sound?.play('button');
        replySheetOpen = true;
        render();
        return;
      }
      if (replySheetOpen && stagedOptionIdx != null && optsNow[stagedOptionIdx]) {
        const idx = stagedOptionIdx;
        stagedOptionIdx = null;
        handleOptionPick(idx);
        return;
      }
      stagedOptionIdx = null;
      if (optsNow.length === 1) {
        handleOptionPick(0);
        return;
      }
      stagedOptionIdx = 0;
      sound?.play('button');
      render({ keepScrollIfUp: true });
    });

    vp.querySelectorAll('[data-notif]').forEach(b => b.onclick = () => {
      const idx = Number(b.dataset.notif);
      const n = lockNotifsShown[idx];
      if (!n) return;
      sound?.play('button');
      if (n.app === 'msg') {
        openThread(n.contact || n.title || primaryContactForStage(c, stage), { progressive: true });
      } else if (n.app === 'bank') {
        bankSynth[stage.id] = { text: n.body, time: n.time };
        openThread('银行 · 尾号4092', { progressive: true });
      } else {
        if (b.classList.contains('dismissing')) return;
        b.classList.add('dismissing');
        setTimeout(() => {
          const curIdx = lockNotifsShown.indexOf(n);
          if (curIdx >= 0) lockNotifsShown.splice(curIdx, 1);
          if (screenMode === 'lock') render();
        }, 230);
      }
    });

    vp.querySelector('[data-unlock]')?.addEventListener('click', () => {
      sound?.play('button');
      navigate('home');
    });

    vp.querySelector('#iosVenueGo')?.addEventListener('click', () => {
      sound?.play('button');
      goToMatch(stage);
    });

    vp.querySelectorAll('[data-nav]').forEach(b => b.onclick = () => pressFeedback(b, () => {
      const contact = screenMode === 'thread' ? activeContact : '';
      navigate(b.dataset.nav, { returnToContact: contact, callContact: b.dataset.callContact || contact });
    }));
    vp.querySelectorAll('[data-open-clip]').forEach(b => b.onclick = () => {
      navigate('reeftok', { clip: {clipId:b.dataset.openClip, src:b.dataset.src, author:b.dataset.author, title:b.dataset.title} });
    });
    const toggleActions = () => { actionSheetOpen = !actionSheetOpen; replySheetOpen = false; stagedOptionIdx = null; render(); };
    vp.querySelector('#icPlusBtn')?.addEventListener('click', toggleActions);
    vp.querySelector('[data-dismiss-sheet]')?.addEventListener('click', toggleActions);

    vp.querySelectorAll('[data-open-thread]').forEach(b => b.onclick = () => pressFeedback(b, () => {
      openThread(b.dataset.openThread, { progressive: true });
      animateNavigation('thread');
    }));

    vp.querySelector('#iosEditBtn')?.addEventListener('click', () => {
      dynamicUnreadContacts.clear();
      for (const events of Object.values(c.chatLog || {})) for (const ev of events) ev.unread = false;
      for (const m of c.messages || []) { m.unread = false; m.markedRead = true; }
      for (const t of ALL_SIDE_THREADS) {
        if (sideVisible(c, stage, t)) ensureSideState(c, t).read = true;
      }
      onSave?.();
      sound?.play('button');
      render();
    });

    vp.querySelectorAll('[data-opt-pick]').forEach(b => b.onclick = () => pressFeedback(b, () => handleOptionPick(Number(b.dataset.optPick))));
    vp.querySelectorAll('[data-ledger-hash]').forEach(b=>b.onclick=()=>navigate('safari',{txHash:b.dataset.ledgerHash}));
    vp.querySelectorAll('[data-voice]').forEach(b=>b.onclick=()=>{
      if(voicePlayback){voicePlayback();voicePlayback=null;}
      const src=b.dataset.audio, text=b.dataset.voice;
      if(src && typeof Audio==='function'){
        const audio=new Audio(src);audio.onended=()=>b.classList.remove('playing');
        voicePlayback=()=>{audio.pause();b.classList.remove('playing');};
        b.classList.add('playing');audio.play().catch(voicePlayback);
      }else if(text && globalThis.speechSynthesis && typeof SpeechSynthesisUtterance==='function'){
        const line=new SpeechSynthesisUtterance(text);line.lang='zh-CN';line.onend=()=>b.classList.remove('playing');
        voicePlayback=()=>{speechSynthesis.cancel();b.classList.remove('playing');};
        b.classList.add('playing');speechSynthesis.speak(line);
      }else b.closest('.im-voice')?.querySelector('details')?.setAttribute('open','');
    });
    vp.querySelectorAll('[data-photo-src]').forEach(b => {
      b.onclick = e => {
        e.stopPropagation();
        sound?.play('button');
        openPhotoViewer(b.dataset.photoSrc, b.dataset.photoAlt || '照片', b.dataset.photoPuzzle || '');
      };
    });
    refreshBadge();
  }

  function syncPeekingVisibility() {
    if (open) {
      clearPeekAlert();
      shell.hidden = false;
      shell.classList.add('peeking', 'open');
      return;
    }
    if (visible) {
      shell.hidden = false;
      shell.classList.remove('open');
      shell.classList.add('peeking');
    } else {
      clearPeekAlert();
      shell.classList.remove('open', 'peeking');
      shell.hidden = true;
    }
  }

  function openPhone(mode = 'list', context) {
    mode = appMode(mode);
    clearPeekAlert();
    closePhotoViewer();
    open = true;
    shell.hidden = false;
    shell.classList.add('peeking');
    hideTableSmsBanner({ keepUnread: false });
    navigate(APP_MODES.has(mode) || ['lock', 'thread'].includes(mode) ? mode : 'list', context);
    nextFrame(() => { if (open) shell.classList.add('open'); });
    sound?.play('button');
  }

  function close({ silentSync = false } = {}) {
    flushPendingHesitate();
    voicePlayback?.();voicePlayback=null;
    if (!open) return;
    seqToken++;
    skipActive = false;
    typingNow = false;
    freshRevealIdx = -1;
    actionSheetOpen = false;
    replySheetOpen = false;
    stagedOptionIdx = null;
    open = false;
    closePhotoViewer();
    apps.leave();
    if (APP_MODES.has(screenMode)) shell.querySelector('#iosViewport').innerHTML = '';
    shell.querySelector('#iosFloatingCall').hidden = true;
    shell.classList.remove('open');
    if (visible) {
      shell.hidden = false;
      shell.classList.add('peeking');
    } else {
      setTimeout(() => { if (!open && !visible) shell.hidden = true; }, 280);
    }
    refreshBadge();
    apps.finishCall();
    if (!silentSync) onClose?.();
  }

  function toggle(mode) {
    if (open) close(); else openPhone(mode || 'list');
  }

  syncPeekingVisibility();
  for (const message of getCareer().messages || []) registerSideTriggers(message);
  scheduleSideDeliveries(getCareer());
  scheduleDeliveries();
  refreshBadge();
  return {
    open: openPhone,
    startIncomingCall(callSpec, { onComplete } = {}) {
      openPhone('video', { callSpec, onComplete, returnToContact: screenMode === 'thread' ? activeContact : '' });
    },
    deliverSideThread,
    deliverCurrentStageSides,
    deliverCh12Nodes,
    playLockSequence,
    playInkThread,
    openThread,
    close,
    toggle,
    isOpen: () => open,
    isVisible: () => visible,
    setVisible(v) {
      visible = !!v;
      if (!visible) hideTableSmsBanner({ keepUnread: false });
      syncPeekingVisibility();
    },
    pushDynamicEvent,
    triggerProactivePeek,
    clearPeekAlert,
    openPhotoViewer,
    closePhotoViewer,
    flushPendingBanner,
    clearPendingBanners,
    resetState() {
      seqToken++;
      clearTimeout(deliveryTimer);
      deliveryTimer = 0;
      apps.leave({ discard: true });
      if (APP_MODES.has(screenMode)) screenMode = 'home';
      for (const timer of sideTimers.values()) clearTimeout(timer);
      sideTimers.clear();
      const c = getCareer();
      // Rewinding replaces sideState with the checkpoint copy. Preserve delivery-only legacy saves.
      if (c === lastSideCareer && lastSideState && lastSideState !== c.sideState) {
        for (const id of Object.keys(c.deliveredSideIds || {})) {
          if (lastSideState[id] && !c.sideState?.[id]) delete c.deliveredSideIds[id];
        }
      }
      shell.querySelector('#iosFloatingCall').hidden = true;
      clearPeekAlert();
      closePhotoViewer();
      activeInkRuntime = null;
      composerDraftState = null;
      typingNow = false;
      freshRevealIdx = -1;
      actionSheetOpen = false;
      replySheetOpen = false;
      stagedOptionIdx = null;
      topBanner = null;
      clearTimeout(topBannerTimer);
      clearPendingBanners();
      deliveredDynamicIds.clear();
      dynamicUnreadContacts.clear();
      prevUnreadCount = 0;
      for (const k of Object.keys(playedThreads)) delete playedThreads[k];
      for (const k of Object.keys(revealedCount)) delete revealedCount[k];
      for (const k of Object.keys(topBannerShown)) delete topBannerShown[k];
      for (const k of Object.keys(bankSynth)) delete bankSynth[k];
      for (const k of Object.keys(deferredBills)) delete deferredBills[k];
      if (open) render(); else refreshBadge();
    },
    save: onSave,
    render,
    refreshBadge,
    refresh() { scheduleSideDeliveries(getCareer()); scheduleDeliveries(); refreshBadge(); if (open) render({ keepScrollIfUp: true }); },
    notify(pulseText) {
      refreshBadge(true);
      sound?.play('ios_notif');
      music?.playSting('phone');
      if (pulseText) toast?.(pulseText);
    },
  };
}
