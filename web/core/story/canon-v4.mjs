// Story v4 canon: the single code source for myth mirrors, final-table interludes, god hands,
// crowns, the dawn endings and the Danny coda. Prose source: docs/story_master_outline.md (v4).

export const STORY_VERSION = 4;

// ---------------------------------------------------------------- crowns (three, no grand slam)
export const CROWNS = Object.freeze([
  { stageId: '1-3', title: '线上周日赏金赛冠军', short: '周日赛' },
  { stageId: '4-3', title: '欧洲巡回赛巴塞罗那主赛冠军', short: '巴塞罗那' },
  { stageId: '5-4', title: 'WSOP 世界冠军金手链', short: '金手链' },
]);
export const CROWN_STAGE_IDS = Object.freeze(CROWNS.map(c => c.stageId));

export function crownForStage(stageId) {
  return CROWNS.find(c => c.stageId === stageId) || null;
}

// ---------------------------------------------------------------- myths: once forward, once mirrored
export const MYTH_MIRRORS = Object.freeze([
  {
    id: 'nika',
    myth: '尼卡暴动 · 狄奥多拉',
    book: '普罗科匹厄斯《战记》中译本',
    first: { stageId: '1-3', beat: '少年记忆：查士丁尼下令砍断逃船缆绳，留了下来（误记）' },
    second: { stageId: '2-3', beat: '同一组幻灯片重放：船已备好，是狄奥多拉说"紫袍是最好的裹尸布"' },
  },
  {
    id: 'midir',
    myth: '米迪尔三盘棋',
    book: '一本爱尔兰神话集',
    first: { stageId: '3-2', beat: '陈廷是国王：前两盘被喂，第三盘被夺；黎姐与 Sora 坐同一辆车离开' },
    second: { stageId: '5-1', beat: '陈廷当米迪尔：故意输给黎姐两手，第三手关门' },
  },
  {
    id: 'polycrates',
    myth: '波吕克拉底之戒',
    book: '希罗多德《历史》',
    first: { stageId: '3-1', beat: '运气把钱退回来，是杀局的预兆' },
    second: { endingId: 'ending-sunken-ring', beat: '他把奖金扔进父亲的窟窿，这一次海没有把戒指还回来' },
  },
  {
    id: 'palamedes',
    myth: '帕拉墨得斯帐下金',
    book: '希腊悲剧残篇选 ·《民法大全》页边批注',
    first: { stageId: '1-3', beat: '父亲批注"善弈者不败于局中，败于帐下埋金"，像一句提醒' },
    second: { endingId: 'ending-sunken-ring', beat: '那句话是老头写给自己的' },
  },
  {
    id: 'nala',
    myth: '那罗王的脚后跟',
    book: '《摩诃婆罗多》选译',
    first: { stageId: '4-2', beat: 'Danny 进暗门前，左脚后跟留了一块泥' },
    second: { stageId: '5-4', beat: '清晨五点十二分，洒水车洗掉那块泥' },
  },
  {
    id: 'zhuangzi',
    myth: '庄子 · 瓦注与黄金注（附纪渻子木鸡）',
    book: '《庄子》',
    first: { stageId: '2-2', beat: '对他们来说黄金是瓦片；对他来说瓦片变成了黄金' },
    second: { endingId: 'ending-sunken-ring', beat: '父子用一盒儿童塑料筹码在书房打一手牌' },
  },
]);

// ---------------------------------------------------------------- the 19-hour final as frame
// Interludes may only show route-invariant artifacts; the finale is the first point allowed to read career.chatLog.
export const FRAME_INTERLUDES = Object.freeze([
  {
    id: 'prologue', beforeStageId: '1-1', clock: '09:50', table: '九人决赛桌开赛', opens: 'lockscreen',
    artifact: '锁屏亮了一下，内容模糊', finalTableHands: 1, readsChatLog: false,
    line: '帮我拿着。密码没换。',
  },
  {
    id: 'interlude-1', beforeStageId: '2-1', clock: '13:00', table: '九人打到七人', opens: 'photos',
    artifact: '凌晨三点一碗十块钱的豆腐汤，桌上两把勺子', finalTableHands: 2, readsChatLog: false,
  },
  {
    id: 'interlude-2', beforeStageId: '3-1', clock: '18:00', table: '剩六人 · 晚饭休息', opens: 'bank',
    artifact: '备签专户余额 $0.00 · 转出日期六月三十日', finalTableHands: 2, readsChatLog: false,
  },
  {
    id: 'interlude-3', beforeStageId: '4-1', clock: '23:00', table: '剩三人', opens: 'messages:dad',
    artifact: '旧英汉词典 check-raise「检查并举起。稳住。」· 玻璃板下五城时差表，维加斯一行还空着', finalTableHands: 2, readsChatLog: false,
  },
  {
    id: 'interlude-4', beforeStageId: '5-1', clock: '03:00', table: '进入单挑', opens: 'zoey-own-phone',
    artifact: '编辑催稿 · 两个文档：Justinian_人物稿 / 穆赫兰道', finalTableHands: 2, readsChatLog: false,
  },
  {
    id: 'finale', afterStageId: '5-4', clock: '05:12', table: '最后一手之后', opens: 'returned',
    artifact: '她把手机还给他，锁屏上三十七条通知', finalTableHands: 0, readsChatLog: true,
  },
]);

export function interludeBeforeStage(stageId) {
  return FRAME_INTERLUDES.find(i => i.beforeStageId === stageId) || null;
}

// The nine-handed Main Event final table (docs/scripts/0-prologue-bible.md §2.3). Seats run clockwise from the dealer's left.
// The engine is 8-max, so 5-4 is played from eight-handed: Park Ji-ho is the first elimination, before the playable hands.
export const FINAL_TABLE = Object.freeze([
  { seat: 1, castId: 'brenner', name: 'Lukas Brenner', from: 'GER', age: 31 },
  { seat: 2, castId: 'park', name: 'Park Ji-ho', from: 'KOR', age: 27, firstOut: true },
  { seat: 3, castId: 'vidal', name: 'Ana Vidal', from: 'ESP', age: 44 },
  { seat: 4, castId: 'rocha', name: 'Mateus Rocha', from: 'BRA', age: 35 },
  { seat: 5, castId: 'kowalski', name: 'Dale Kowalski', from: 'USA', age: 52 },
  { seat: 6, castId: 'gallagher', name: 'Niamh Gallagher', from: 'IRL', age: 38 },
  { seat: 7, castId: 'hero', name: 'Justin Chen', from: 'CHN', age: 29 },
  { seat: 8, castId: 'hale', name: 'Walter Hale', from: 'USA', age: 40, headsUp: true },
  { seat: 9, castId: 'haddad', name: 'Samir Haddad', from: 'FRA', age: 46 },
]);
export const FINAL_TABLE_OPPONENTS = Object.freeze(FINAL_TABLE.filter(p => p.castId !== 'hero' && !p.firstOut).map(p => p.castId));

// Act 4 chapter map = the time-zone table under the glass on his father's desk.
export const WORLD_TOUR_MAP = Object.freeze([
  { stageId: '4-2', city: '台北', beijingOffsetHours: 0 },
  { stageId: '4-3', city: '巴塞罗那', beijingOffsetHours: -7 },
  { stageId: '4-4', city: '澳门', beijingOffsetHours: 0 },
  { stageId: '5-1', city: '济州', beijingOffsetHours: 1 },
  { stageId: '5-4', city: '拉斯维加斯', beijingOffsetHours: -15 },
]);

export function worldTourTicks(career) {
  const done = new Set(Array.isArray(career?.completedStages) ? career.completedStages : []);
  return WORLD_TOUR_MAP.map(row => ({ ...row, ticked: done.has(row.stageId) }));
}

// ---------------------------------------------------------------- god hands
export const GOD_HANDS = Object.freeze({
  '1-3': {
    id: 'gh-1-3-sunday-boat', correct: 'call',
    heroHole: ['Kd', 'Tc'], villainHole: ['Qs', 'Js'], board: ['Ks', 'Td', 'Ts', '4c', '2s'],
    read: '它就是真的大',
  },
  '2-2': {
    id: 'gh-2-2-vivian-river', correct: 'call', villain: '黎姐',
    read: '她三条街讲的故事前后对不上',
  },
  '3-2': {
    id: 'gh-3-2-cliff', correct: 'fold', villain: 'Sora', foldFlag: 'cliffFold',
    heroHole: ['6s', '5s'], villainHole: ['Js', 'Ts'], board: ['9s', '8s', '2d', '7s', 'Kc'],
    read: '七个人共用一个钱包，同一个钱包里的人不会互相往一个池子里堆钱，除非其中一个已经锁死结果',
  },
  '5-3': {
    id: 'gh-5-3-last-hand', correct: null, villain: 'Danny',
    options: ['call', 'muck', 'show'],
    read: '读你自己',
  },
});

export function isCliffFoldRoute(career) {
  return Boolean(career?.axes?.cliffFold);
}

// ---------------------------------------------------------------- Danny's last hand & coda
export const DANNY_LAST_HAND = Object.freeze({
  call: {
    id: 'call', label: '跟注', name: '公道',
    coda: '洒水车冲掉他鞋跟上的泥，他朝警局走过去。',
  },
  muck: {
    id: 'muck', label: '盖牌弃掉', name: '暗恩',
    coda: '一个月后，阿罕布拉图书馆的 Wi-Fi 连上，那条煎培根的消息终于送达，晚了整整一个月。紧接着跳出第二条。',
    lateMessages: ['后门这儿有家煎培根香疯了，给你带个不加酱的？', '哥，再借我两千，下把能翻。'],
  },
  show: {
    id: 'show', label: '亮牌弃掉', name: '明恩',
    coda: '一年后，烧腊陈叔发来一张照片，店里换上了双门烤炉。钱是 Danny 送了一年外卖还上的。',
    lateMessages: ['换咗新炉啦', '👍'],
  },
});

export const DANNY_UNDELIVERED_TEXT = '后门这儿有家煎培根香疯了，给你带个不加酱的？';

export function recordDannyLastHand(career, action) {
  if (!career || !DANNY_LAST_HAND[action]) return false;
  career.axes = career.axes || {};
  career.axes.dannyLastHand = action;
  return true;
}

export function dannyCoda(career) {
  const pick = career?.axes?.dannyLastHand;
  return DANNY_LAST_HAND[pick] || null;
}

// ---------------------------------------------------------------- dawn: the first thing he opens
const num = (v, d) => (Number.isFinite(Number(v)) ? Number(v) : d);

export const DAWN_CHOICES = Object.freeze([
  {
    id: 'secretHistory', endingId: 'ending-secret-history', opens: 'Zoey 共享的文档',
    gate: a => num(a.zoey, 15) >= 40 && num(a.rep, 35) >= 45,
  },
  {
    id: 'sunkenRing', endingId: 'ending-sunken-ring', opens: '银行 App',
    gate: a => num(a.family, 0) >= 2,
  },
  {
    id: 'purpleRobe', endingId: 'ending-purple-robe', opens: 'Sora',
    gate: a => num(a.soraWarmth, 0) >= 6 && num(a.ego, 45) >= 55,
  },
  {
    id: 'emptyPalace', endingId: 'ending-empty-palace', opens: '什么都不点',
    gate: () => true,
  },
]);

export function availableDawnChoices(career) {
  const axes = career?.axes || {};
  return DAWN_CHOICES.filter(c => c.gate(axes)).map(({ gate, ...rest }) => rest);
}

export function recordDawnPick(career, choiceId) {
  if (!career) return false;
  if (!availableDawnChoices(career).some(c => c.id === choiceId)) return false;
  career.axes = career.axes || {};
  career.axes.dawnPick = choiceId;
  return true;
}

export const ENDINGS = Object.freeze({
  'ending-purple-robe': {
    id: 'ending-purple-robe', title: '终章 · 紫袍', myth: '狄奥多拉 · 米迪尔', opens: 'Sora',
    subtitle: '他点开 Sora · 成为新的庄家',
    body: '他点开 Sora，对话框里只有两个字："后门。"他从椅背上拿起那件深紫色外套穿上，Zoey 看着他穿，一句话没说。半年后，穆赫兰道玻璃房的主位上坐着他，一个刚被裁员的年轻工程师把手机放进屏蔽袋。Sora 襟口别着那枚双天鹅胸针。手机推送 Zoey 的新报道，他把通知划掉，接着发牌。',
  },
  'ending-secret-history': {
    id: 'ending-secret-history', title: '终章 · 秘史', myth: '普罗科匹厄斯', opens: 'Zoey 共享的文档',
    subtitle: '他点开 Zoey 的稿子 · 写吧，写全',
    body: '他点开 Zoey 共享给他的文档，打了一行字："写吧，写全。"想了想又补一句："写她的时候公平点。"Zoey 回："我只写核实过的。"紫色外套留在后台椅背上。',
    variants: {
      road: '白色旧思域洗得很干净，杯架里两杯热美式，车一路往西，莫哈韦的晨光铺满挡风玻璃。Zoey 的手机震了一下："已发布。"她把手机扣在腿上。',
      cafe: '清晨六点的街角咖啡馆，两个人拿纸杯碰了一下，各自去赶各自的路。Zoey 的手机震了一下："已发布。"',
    },
  },
  'ending-sunken-ring': {
    id: 'ending-sunken-ring', title: '终章 · 沉戒', myth: '波吕克拉底 · 帕拉墨得斯 · 瓦注', opens: '银行 App',
    subtitle: '他把奖金填进父亲的窟窿 · 回北京',
    body: '他把奖金转进父亲那个只剩保证金的海外账户，然后才拨电话。北京晚上八点十二分，老头响第一声就接了，两个人谁都没提钱。回到书房，玻璃板下那张时差表，维加斯那一行也打上了勾。老头指着《民法大全》页边那行字："那句话不是写给你的。"他从抽屉里摸出一盒儿童塑料筹码，过牌，加注。',
    variants: {
      called: '"爸，你没牌。"老头沉默了很久，翻开一手杂牌，笑了。凌晨三点，书房的灯第一次是灭的。',
      folded: '他没说话。老头把牌扣了回去。凌晨三点，书房的灯第一次是灭的。',
    },
  },
  'ending-empty-palace': {
    id: 'ending-empty-palace', title: '终章 · 空宫', myth: '晚年的查士丁尼', opens: '什么都不点',
    subtitle: '他什么都没点 · 战绩页上没有秘史',
    body: '他什么都没点，把手机扣在桌上。扣在玻璃茶几上的手机一下一下地亮，每亮一次是一个人。最后他开车回到那家六十九块一晚的老酒店，泳池还是干的。他坐在深水区的台阶上，手里两罐啤酒，一罐没开。',
  },
});

export const LEGACY_ENDING_MAP = Object.freeze({
  'true-ending-drive-away': 'ending-secret-history',
  'allies-dawn-coffee': 'ending-secret-history',
  'homecoming-beijing': 'ending-sunken-ring',
  'new-peak-brothers': 'ending-sunken-ring',
  'lone-summit': 'ending-empty-palace',
  'sunlit-horizon': 'ending-empty-palace',
  'dual-monarchs-19f': 'ending-purple-robe',
});

export function canonicalEndingId(id) {
  const key = String(id || '').replace(/_/g, '-');
  if (ENDINGS[key]) return key;
  return LEGACY_ENDING_MAP[key] || null;
}

export function recordDadHand(career, action) {
  if (!career || (action !== 'call' && action !== 'fold')) return false;
  career.axes = career.axes || {};
  career.axes.dadBluffCalled = action === 'call';
  return true;
}

export function resolveDawnEnding(career) {
  const axes = career?.axes || {};
  const available = availableDawnChoices(career);
  const picked = available.find(c => c.id === axes.dawnPick) || available[0];
  const base = ENDINGS[picked.endingId];
  let body = base.body;
  if (base.id === 'ending-secret-history') {
    const together = Boolean(axes.zoeyRomance) || num(axes.zoey, 15) >= 65;
    body = `${body}${together ? base.variants.road : base.variants.cafe}`;
  } else if (base.id === 'ending-sunken-ring') {
    body = `${body}${axes.dadBluffCalled === false ? base.variants.folded : base.variants.called}`;
  }
  const coda = dannyCoda(career);
  return {
    id: base.id,
    title: base.title,
    subtitle: base.subtitle,
    myth: base.myth,
    opens: base.opens,
    body,
    dannyCoda: coda ? { id: coda.id, name: coda.name, text: coda.coda, lateMessages: coda.lateMessages || [] } : null,
    dawnChoices: available.map(c => c.id),
  };
}
