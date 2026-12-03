// Table talk uses the public betting record and the cards already on the felt.
import { rankOf, suitOf, RANK_CHARS, cardText, evaluate } from '../core/cards.mjs';
import { PRO_TABLE_TALK, COLLUSION_TELLS } from '../core/story/table-talk.mjs';
import { queryInkTableStorylet } from '../core/story/index.mjs';
import { normalizeContactName } from '../core/career.mjs';

const BUST_LINES = {
  Danny:          ['靠，撞钢板上了……你稳住。', '先去外头吧台等你。'],
  Marcus:         ['……不可能。', '（推开椅子一言不发离开）'],
  'Tony Lin':     ['……这手你打得确实细。济州岛见。', '服了，漂亮。'],
  'Leo Lin':      ['……这手你打得确实好。下次见。', '服了。'],
  Elena:          ['看来今晚风向在你那边。', '打得漂亮。'],
  Boundless:      ['GG，下一站再算账。', '下次没这么便宜了。'],
  'Tom Dwan':     ['Good game, man.', 'Sick hand……精彩。'],
  'Dom Twan':     ['Good game.', '……精彩。'],
  '老 Ray':        ['行了，老头子先去喝杯热美式。', '后面靠你自己了。'],
  Sora:           ['辛苦了，你继续加油。', '场外见。'],
  '谭轩':          ['哈哈哈痛快，算你赢！黑猪肉我请！', '这把认栽！'],
  '谭老板':        ['哈哈哈痛快，算你赢！', '这把认栽！'],
  Victor:         ['……算你狠，账记着。', '后面还有得算，别走太远。'],
  Kasper:         ['Good hand.', '（摘下耳机点点头，推开椅子离席）'],
  '老臧':          ['后浪推前浪啊，后面稳着打。', '我去外头透口气，决赛见。'],
  '老臧 Arron':    ['这手认了，后面稳着打。', '我去外头抽根烟，决赛桌再碰。'],
  'TS Wang':      ['下风期撞钢板上了，GG。', '好牌，先撤了。'],
  '烨哥':          ['靠，真被你抓到了……算你厉害。', '这把交学费了，回头再战。'],
  'Elton Tsang':  ['打得很冷静，后面注意控池。', 'Good game，场边见。'],
  'Alton Tsang':  ['打得很冷静，后面注意控池。', 'Good game，场边见。'],
  'Linus Loeliger': PRO_TABLE_TALK['Linus Loeliger'].bust,
  'Phil Galfond': PRO_TABLE_TALK['Phil Galfond'].bust,
  Jungleman: PRO_TABLE_TALK.Jungleman.bust,
  'Adrian Mateos': PRO_TABLE_TALK['Adrian Mateos'].bust,
  'Stephen Chidwick': PRO_TABLE_TALK['Stephen Chidwick'].bust,
  'Fedor Holz': PRO_TABLE_TALK['Fedor Holz'].bust,
  'Jason Koon': PRO_TABLE_TALK['Jason Koon'].bust,
  'Phil Ivey': PRO_TABLE_TALK['Phil Ivey'].bust,
  'Daniel Negreanu': PRO_TABLE_TALK['Daniel Negreanu'].bust,
};

const pick = arr => Array.isArray(arr) && arr.length ? arr[Math.floor(Math.random() * arr.length)] : '';
const SUIT_NAMES = ['黑桃', '红桃', '方块', '梅花'];
const STREET_NAMES = { preflop: '翻前', flop: '翻牌', turn: '转牌', river: '河牌' };
const HAND_NAMES = ['高牌', '一对', '两对', '三条', '顺子', '同花', '葫芦', '四条', '同花顺'];
const rankName = r => r === 8 ? '10' : RANK_CHARS[r];
const bbCount = (amount, bb) => Number((amount / bb).toFixed(1));
const handKey = game => [game.sessionKey, game.handNo, game.handUid].join('|');

function straightWindow(ranks) {
  let best = 0;
  for (let low = -1; low <= 8; low++) {
    let hits = 0;
    // In the wheel only, the ace sits below the deuce.
    for (let i = low; i < low + 5; i++) if (ranks.has(i === -1 ? 12 : i)) hits++;
    best = Math.max(best, hits);
  }
  return best;
}

export function analyzeTableSpot(game, evContext = {}) {
  const history = game.history || [];
  const action = evContext.event || (evContext.type ? evContext : null);
  const board = action?.board || game.board || [];
  const street = evContext.street || (STREET_NAMES[action?.street] ? action.street : null)
    || (STREET_NAMES[game.street] ? game.street : ({ 3: 'flop', 4: 'turn', 5: 'river' }[board.length] || 'preflop'));
  const bb = Math.max(1, game.bigBlind || 1);
  const suits = [0, 0, 0, 0], ranks = new Map();
  for (const card of board) {
    suits[suitOf(card)]++;
    const rank = rankOf(card);
    ranks.set(rank, (ranks.get(rank) || 0) + 1);
  }
  const suitCount = Math.max(...suits);
  const flushSuit = suits.indexOf(suitCount);
  const pairs = [...ranks].filter(([, n]) => n >= 2).sort((a, b) => b[1] - a[1] || b[0] - a[0]);
  const connected = straightWindow(ranks);
  const flop = board.slice(0, 3);
  const flopRanks = new Set(flop.map(rankOf));
  const lastCard = board.at(-1);
  const seat = evContext.seat ?? action?.seat;
  const eventIndex = action ? history.lastIndexOf(action) : -1;
  const line = (eventIndex >= 0 ? history.slice(0, eventIndex + 1) : history).filter(h => h.street === street);
  const last = action || line.findLast(h => ['raise', 'bet', 'check', 'call', 'fold'].includes(h.type));
  const raising = last?.type === 'raise' || last?.type === 'bet';
  const amount = last?.amount || 0;
  const pot = action?.pot ?? (game.result?.totalPot || game.pot || 0);
  const potBeforeBet = raising ? Math.max(0, (last.pot ?? pot) - amount) : pot;
  const raises = line.filter(h => h.type === 'raise' || h.type === 'bet').length;
  const previousAction = raising && line.slice(0, line.lastIndexOf(last)).findLast(h => h.seat === (seat ?? last.seat));
  const isAllIn = last?.allIn ?? evContext.isAllIn ?? false;
  return {
    street, board, bb, pot, potBeforeBet, last, raises, isAllIn,
    suitCount, flushSuit, suitName: SUIT_NAMES[flushSuit],
    monotoneFlop: flop.length === 3 && flop.every(c => suitOf(c) === suitOf(flop[0])),
    threeFlush: suitCount >= 3, fourFlush: suitCount >= 4,
    newFlushCard: board.length > 0 && suitOf(lastCard) === flushSuit,
    pairedBoard: pairs.length > 0, pairedRank: pairs.length ? rankName(pairs[0][0]) : '',
    pairNames: pairs.map(([r]) => rankName(r)),
    tripsBoard: pairs.some(([, n]) => n >= 3), quadsBoard: pairs.some(([, n]) => n === 4),
    doublePaired: pairs.length >= 2, riverPair: board.length === 5 && ranks.get(rankOf(lastCard)) >= 2,
    fourStraight: connected >= 4, wetConnected: connected >= 3, boardStraight: connected === 5,
    aceHighDry: flopRanks.has(12) && new Set(flop.map(suitOf)).size === 3 && flopRanks.size === 3 && straightWindow(flopRanks) < 3,
    checkRaise: previousAction?.type === 'check',
    preflop3BetOr4Bet: street === 'preflop' && raises >= 2,
    riverPolarizedOverbet: street === 'river' && raising && potBeforeBet > 0 && amount > 0.85 * potBeforeBet,
    // At an all-in the contribution is the stack the bettor still had in front of them.
    shortStackJam: raising && isAllIn && amount > 0 && amount <= 14 * bb,
  };
}

function texture(s) {
  if (s.quadsBoard) return `四张 ${s.pairedRank} 都在桌上`;
  if (s.tripsBoard && s.doublePaired) return `桌上的葫芦是 ${s.pairNames.join(' 带 ')}`;
  if (s.tripsBoard) return `桌上三张 ${s.pairedRank}`;
  if (s.doublePaired) return `${s.pairNames.join(' 和 ')} 都成了公对`;
  if (s.suitCount === 5) return `五张公共牌全是${s.suitName}`;
  if (s.fourFlush) return `桌上四张${s.suitName}`;
  if (s.threeFlush) return s.street === 'flop' ? `翻牌三张全是${s.suitName}` : `桌上三张${s.suitName}`;
  if (s.pairedBoard) return `桌上一对 ${s.pairedRank}`;
  if (s.boardStraight) return '公共牌自己就成顺了';
  if (s.fourStraight) return '手里一张牌就能凑顺子';
  if (s.street === 'flop' && s.aceHighDry) return '翻牌一个 A，三种花色';
  if (s.wetConnected) return '这几张牌已经连得出顺子';
  return '';
}

function wager(s) {
  const h = s.last;
  const size = bbCount(h.raiseTo ?? h.amount, s.bb) + ' 个大盲';
  if (s.checkRaise) return `先过牌，再加到 ${size}`;
  if (s.shortStackJam) return `最后 ${bbCount(h.amount, s.bb)} 个大盲全推了`;
  if (s.preflop3BetOr4Bet) return `翻前 ${s.raises + 1}-bet 到 ${size}`;
  if (s.riverPolarizedOverbet) return `河牌这注是底池的 ${Math.round(100 * h.amount / s.potBeforeBet)}%`;
  if (s.isAllIn) return `${STREET_NAMES[s.street]}全下，${size}`;
  return `${STREET_NAMES[s.street]}${h.bet || h.type === 'bet' ? '下注' : '加到'} ${size}`;
}

// Continuations answer the specific wager or public card that precedes them.
const VOICES = {
  Mason: { bet: '来，陪叔看个结果。', face: '哎哟，一对还舍得往里放吗？', deal: '我这心又提起来了。' },
  Logan: { bet: '这点码放着也不生利息。', face: '追牌可真贵啊，老弟。', deal: '哎，这下拿顶对的人难受喽。' },
  Noah: { bet: '我想好了，就这么多。', face: '刚想跟你坐一会儿，就收这么贵？', deal: '行，荷官真会吊人胃口。' },
  Ethan: { bet: '大伙儿慢慢想，我等着。', face: '让我数数，别一激动跟错了。', deal: '我的乖乖，这张够闹心的。' },
  Danny: { bet: '兄弟，这回你自己琢磨。', face: 'Justin，你连自己人都收这价？', deal: '嚯，Justin，你也瞧见了吧？' },
  'Leo Lin': { bet: '你拿什么牌抓我？', face: '你想让我拿哪手更差的牌付钱？', deal: '这张一落，价值组合得重数。' },
  'Tony Lin': { bet: '这枪开出来，你拿哪手抓？', face: '来，看看你这口价里藏了几手空气。', deal: '这张牌一掉，咱俩的故事都得重编喽。' },
  Kasper: { bet: '筹码过线了。', face: '给我几秒，算下跟注要赢几次。', deal: '强牌的组合数变了。' },
  Boundless: { bet: '想抓就得掏够。', face: '你把我读成只能抓诈的牌了？', deal: '拿着阻断牌的人该高兴了。' },
  '老 Ray': { bet: '码放这儿了，你慢慢挑。', face: '年轻人，容我把前面那几步想一遍。', deal: '先前喜欢的牌，这会儿得再掂量掂量。' },
  '老臧 Arron': { bet: '数清楚再跟，别着急。', face: '先把这口价算明白。', deal: '原来那笔账，得重算了。' },
  '老臧': { bet: '数清楚再跟，别着急。', face: '先把这口价算明白。', deal: '这张落下来，底池账目得重算了。' },
  '谭老板': { bet: '来，谁陪我把这锅做大？', face: '这才像个大池嘛！', deal: '好，这锅有看头了。' },
  '谭轩': { bet: '来，谁陪我把这锅做大？', face: '这才像个大池嘛！', deal: '好，这张牌有看头了。' },
  'Elton Tsang': { bet: '价码摆上桌了，请吧。', face: '容我把这几条街的尺度对一对。', deal: '这张牌改了不少胜率。' },
  'TS Wang': { bet: '慢慢想，时间够。', face: '先别催，我数数你的价值线。', deal: '这面越长越有意思了。' },
  '烨哥': { bet: '直播镜头看着呢，推过去！', face: '这么狠？让我看看是不是偷我！', deal: '嚯，导播快给这张牌切个特写！' },
  Victor: { bet: '私局讲究爽快，跟不跟？', face: '有意思，我倒要看看底牌。', deal: '这张牌挺妙啊。' },
  Elena: { bet: '筹码在这儿。轮到你了。', face: '能把大面值的筹码摊开一点吗？谢谢。', deal: '嗯。这张牌值得多看一眼。' },
  Marcus: { bet: '价开好了。', face: '开这个价，你打算卖我什么？', deal: '这下谁肯付钱，我倒想看看。' },
  'Dom Twan': { bet: '轮到你。', face: '多少？再报一次。', deal: '这张有意思。' },
  'Tom Dwan': { bet: '轮到你。', face: '多少？荷官再报一次数。', deal: '这张有意思。' },
  'Linus Loeliger': { bet: '到你。', face: '确认一下尺度。', deal: '范围变了。' },
  'Phil Galfond': { bet: '看看你怎么处理。', face: '你想我拿什么更差的牌跟？', deal: '这张对两边的范围都挺有意思。' },
  Jungleman: { bet: '来啊，接不接？', face: '认真的？这么大？', deal: '这牌也能发出来？！' },
  'Adrian Mateos': { bet: '到你决定了。', face: '给我一会儿。', deal: '压力变了。' },
  'Stephen Chidwick': { bet: '轮到你。', face: '劳驾，报个数。', deal: '价值范围变了。' },
  'Fedor Holz': { bet: '看你怎么应付。', face: '真想让我扔一对？', deal: '这张牌让阻断张有意思了。' },
  'Jason Koon': { bet: '慢慢想。', face: '多少筹码？', deal: '能成的牌多了。' },
  'Phil Ivey': { bet: '到你。', face: '后手多少？', deal: '局面变了。' },
  'Daniel Negreanu': { bet: '你猜，两对？', face: '等等，你这是想让我跟吧？', deal: '哎哟！这张帮谁了？' },
};

function actionLine(name, spot, facing) {
  if (!VOICES[name]) name = normalizeContactName(name);
  const board = texture(spot), voice = VOICES[name];
  const fact = [board, wager(spot)].filter(Boolean).join('，');
  const size = bbCount(spot.last.raiseTo ?? spot.last.amount, spot.bb);
  const regular = ['Mason', 'Logan', 'Noah', 'Ethan'].includes(name);
  if (spot.shortStackJam && !spot.checkRaise && regular) {
    const chips = bbCount(spot.last.amount, spot.bb);
    return facing ? `最后这 ${chips} 个大盲也推过来了？叔得想想。` : `就剩 ${chips} 个盲，留着也不够转几圈。全下吧。`;
  }
  if (facing && spot.checkRaise && (regular || name === 'Danny')) {
    return `刚才还过牌，这就加到 ${size} 个大盲了？${spot.pairedBoard ? '桌上那对 ' + spot.pairedRank + ' 真跟你有关系？' : '原来在这儿等我呢。'}`;
  }
  if (facing && spot.suitCount === 4 && (regular || name === 'Danny')) {
    return `四张${spot.suitName}，${spot.last.bet ? '还下' : '还加到'} ${size} 个大盲？手里真攥着那张大的？`;
  }
  if (facing && spot.street === 'flop' && spot.aceHighDry && name === 'Danny') {
    return `一个 A，三种花色，你就打 ${size} 个大盲？哥们儿，你把把有 A 啊？`;
  }
  if (facing && spot.riverPolarizedOverbet && ['Kasper', 'Leo Lin', 'Tony Lin', 'Boundless'].includes(name)) {
    return `${fact}。拿什么挡住你的价值牌，才值得抓？`;
  }
  return `${fact}。${voice?.[facing ? 'face' : 'bet'] || (facing ? '让我想一下。' : '到你了。')}`;
}

function liveSeats(game, frame) {
  return game.players.flatMap((p, seat) =>
    seat > 0 && !p.out && !p.busted && !p.human && !(frame?.folded[seat] ?? p.folded) ? [seat] : []);
}

export function createTableDialogue(stageEl) {
  const timers = new Map();
  const pendingTimers = new Set();
  let sessionToken = 0;
  let currentHand = null;
  let remarks = 0, lastRemark = -Infinity;
  const tried = new Set();

  function schedule(fn, ms) {
    const tok = sessionToken;
    const id = setTimeout(() => {
      pendingTimers.delete(id);
      if (tok !== sessionToken) return;
      fn();
    }, ms);
    pendingTimers.add(id);
    return id;
  }

  function clearTimers() {
    sessionToken++;
    for (const id of pendingTimers) clearTimeout(id);
    pendingTimers.clear();
    for (const id of timers.values()) clearTimeout(id);
    timers.clear();
    stageEl?.querySelectorAll('.seat-speech').forEach(el => el.remove());
    const coachBubble = stageEl?.querySelector('#dannyCoachRig .coach-bubble');
    if (coachBubble) {
      coachBubble.classList.remove('in', 'out');
      coachBubble.hidden = true;
    }
  }

  function say(seat, text, ms = 3800, { speaker, spot } = {}) {
    if (!text) return;
    if (seat === 0 || seat === 'coach') {
      const rig = stageEl?.querySelector('#dannyCoachRig');
      const bubble = rig?.querySelector('.coach-bubble');
      if (!rig || !bubble || rig.hidden) return;
      bubble.textContent = text;
      bubble.hidden = false;
      bubble.classList.remove('out');
      bubble.classList.add('in');
      globalThis.riverLabVoiceover?.speakTableTalk?.({ speaker: 'Danny', text, spot, seat: 'coach' });
      clearTimeout(timers.get('coach'));
      pendingTimers.delete(timers.get('coach'));
      const tok = sessionToken;
      timers.set('coach', schedule(() => {
        if (tok !== sessionToken) return;
        bubble.classList.remove('in');
        bubble.classList.add('out');
        schedule(() => {
          if (tok === sessionToken && bubble.classList.contains('out')) {
            bubble.classList.remove('out');
            bubble.hidden = true;
          }
        }, 300);
      }, ms));
      return;
    }
    if (!(seat > 0)) return;
    const node = stageEl?.querySelector(`[data-seat="${seat}"]`);
    if (!node) return;
    let tip = node.querySelector('.seat-speech');
    if (!tip) {
      tip = document.createElement('div');
      tip.className = 'seat-speech';
      node.appendChild(tip);
    }
    tip.textContent = text;
    tip.classList.remove('out');
    tip.classList.add('in');
    const who = speaker || node.querySelector('.plate .nm')?.textContent || 'Opponent';
    globalThis.riverLabVoiceover?.speakTableTalk?.({ speaker: normalizeContactName(who), text, spot, seat });
    clearTimeout(timers.get(seat));
    pendingTimers.delete(timers.get(seat));
    const tok = sessionToken;
    timers.set(seat, schedule(() => {
      if (tok !== sessionToken) return;
      tip.classList.remove('in');
      tip.classList.add('out');
      schedule(() => { if (tok === sessionToken && tip.classList.contains('out')) tip.remove(); }, 300);
    }, ms));
  }

  function beginHand(game) {
    const key = handKey(game);
    if (currentHand === key) return;
    clearTimers();
    currentHand = key;
    remarks = 0;
    lastRemark = -Infinity;
    tried.clear();
  }

  function remark(game, key, seat, line, chance = 1, spot) {
    if (!line || !(seat > 0)) return;
    if (currentHand === null) beginHand(game);
    if (handKey(game) !== currentHand || tried.has(key)) return;
    tried.add(key);
    if (remarks >= 2 || performance.now() - lastRemark < 3600 || Math.random() >= chance) return;
    if (!stageEl?.querySelector(`[data-seat="${seat}"]`)) return;
    remarks++;
    lastRemark = performance.now();
    say(seat, line, 3200, { speaker: game.players[seat].name, spot });
  }

  function reactToRaise(game, seat, isAllIn, isOverbet) {
    const h = game?.history?.at(-1);
    if (!h || h.seat !== seat || !['raise', 'bet'].includes(h.type) || h.street !== game.street) return;
    const spot = analyzeTableSpot(game, { event: h, seat, isAllIn });
    const facing = seat === 0;
    const candidates = liveSeats(game).filter(i => !game.players[i].allIn);
    const speaker = facing ? (candidates.includes(game.actor) ? game.actor : pick(candidates)) : seat;
    const p = game.players[speaker];
    if (!p || p.out || p.busted || p.human || p.folded) return;
    const notable = spot.checkRaise || spot.preflop3BetOr4Bet || spot.riverPolarizedOverbet || spot.isAllIn || isOverbet
      || (spot.pot >= 8 * spot.bb && Boolean(texture(spot)));
    // Roll only once on an ordinary hand, however many routine raises it contains.
    const key = notable ? 'raise-' + game.history.length : 'routine';
    let line = actionLine(p.name, spot, facing);
    if (facing && notable && spot.pot >= 24 * spot.bb) {
      const inkLine = queryInkTableStorylet(
        p.name,
        { potBb: bbCount(spot.pot, spot.bb), timer48: Boolean(game?.heroHit48Timer) },
        game?.career || null,
      );
      if (inkLine) line = inkLine;
    }
    let forceCollusionBubble = false;
    if (game.collusionActive && !facing && ['Sora', '黎姐', 'Elena', 'Marcus', 'Victor'].includes(p.name)) {
      const tellPool = p.name === 'Marcus'
        ? COLLUSION_TELLS.chip_touch
        : COLLUSION_TELLS.drink_pass;
      const isSyndicateSqueeze = /collusion|cooler/i.test(String(h.reason || '')) || game.isCollusionShowcaseHand || game.isCoolerClimaxHand;
      if (isSyndicateSqueeze || (notable && Math.random() < 0.72)) {
        line = `${wager(spot)}。${pick(tellPool) || ''}`;
        forceCollusionBubble = true;
      }
    }
    if (forceCollusionBubble) {
      say(speaker, line, 4200, { speaker: p.name, spot: { ...spot, facing } });
      remarks++;
      lastRemark = performance.now();
      return;
    }
    remark(game, key, speaker, line, notable ? 0.65 : 0.35, { ...spot, facing });
  }

  function onStreetDeal(game, street, tournament, frame) {
    if (!game || !['flop', 'turn', 'river'].includes(street)) return;
    const event = frame?.event || game.history?.findLast(h => h.type === 'street' && h.street === street);
    if (!event && game.street !== street) return;
    const s = analyzeTableSpot(game, { street, event });
    if (s.pot < 8 * s.bb || s.board.length !== ({ flop: 3, turn: 4, river: 5 })[street]) return;
    const flushHit = s.fourFlush && s.newFlushCard;
    if (!(street === 'flop' && s.monotoneFlop) && !flushHit && !s.riverPair) return;
    // The controller can deal ahead of the animation. The view calls again once the card is face up.
    const row = stageEl?.querySelector('#tvBoard');
    if (!frame && row && !row.querySelector(`.card[data-card="${s.board.at(-1)}"]:not(.down)`)) return;
    const seat = pick(liveSeats(game, frame));
    if (!(seat > 0)) return;
    const lastRank = rankName(rankOf(s.board.at(-1)));
    let fact = `翻牌三张全是${s.suitName}`;
    if (s.riverPair) fact = `河牌又来一张 ${lastRank}，${s.tripsBoard || s.doublePaired ? texture(s) : '牌面配对了'}`;
    else if (flushHit) fact = `${STREET_NAMES[street]}是第${s.suitCount === 5 ? '五' : '四'}张${s.suitName}`;
    const name = game.players[seat].name;
    const voice = VOICES[name] || VOICES[normalizeContactName(name)];
    remark(game, 'deal-' + street, seat, `${fact}。${voice?.deal || '这池难打了。'}`, 0.48, { ...s, kind: 'deal' });
  }

  stageEl?.addEventListener?.('table:street-dealt', ({ detail }) => {
    onStreetDeal(detail.game, detail.frame.street, null, detail.frame);
  });

  return {
    say,
    reset() {
      globalThis.riverLabVoiceover?.stop?.('tabletalk');
      clearTimers();
      currentHand = null;
    },
    onMatchStart(game) {
      if (!game) return;
      beginHand(game);
      if (tried.has('arrival')) return;
      tried.add('arrival');
      const seat = pick(liveSeats(game));
      if (!(seat > 0)) return;
      const name = game.players[seat].name;
      const greeting = pick((PRO_TABLE_TALK[name] || PRO_TABLE_TALK[normalizeContactName(name)])?.opening?.filter(line => line.length <= 14)) || '晚上好，祝各位手顺。';
      schedule(() => {
        if (currentHand !== handKey(game) || game.street !== 'preflop' || game.players[seat].folded
          || game.history?.some(h => ['raise', 'bet', 'check', 'call', 'fold'].includes(h.type))) return;
        remark(game, 'greeting', seat, greeting);
      }, 700);
    },
    onHandStart(game) { if (game) beginHand(game); },
    onStreetDeal,
    onBigBet(game, seat, isAllIn, isOverbet) { if (seat > 0) reactToRaise(game, seat, isAllIn, isOverbet); },
    onCollusionCall(game, seat, ev) {
      if (!(seat > 0) || !game?.collusionActive) return;
      const p = game.players?.[seat];
      if (!p || p.human || p.busted || p.out) return;
      if (p.name !== 'Marcus' && p.profile?.personality?.collusionTeam !== 'beverly') return;
      if (!game.isCollusionShowcaseHand && !/collusion/i.test(String(ev?.reason || '')) && game.street !== 'preflop') return;
      const tell = pick(COLLUSION_TELLS.chip_touch) || '';
      if (!tell) return;
      say(seat, `平跟入池。${tell}`, 4200, { speaker: p.name, spot: analyzeTableSpot(game, { event: ev }) });
      lastRemark = performance.now();
    },
    onHeroRaise(game) { reactToRaise(game, 0); },
    onHeroBigWin(game) {
      if (!game?.result) return;
      const spot = analyzeTableSpot(game);
      const { heroNet, evaluations, showdown, runTwice } = game.result;
      if (!(heroNet >= 22 * spot.bb)) return;
      const folders = game.history?.filter(h => h.type === 'fold' && h.seat > 0) || [];
      const seat = showdown ? pick(liveSeats(game)) : folders.at(-1)?.seat;
      const p = game.players[seat];
      if (!p || p.human || p.busted || p.out) return;
      const hand = !runTwice && evaluations?.find(e => e.seat === 0);
      const fact = hand ? `亮出来是${HAND_NAMES[hand.category]}` : texture(spot);
      const reply = p.name === 'Danny' ? 'Justin，宵夜你请啊。'
        : pick(PRO_TABLE_TALK[p.name]?.heroBigWin?.filter(line => /^(好牌|收好|漂亮|拿走|归你)/.test(line) && line.length < 14)) || '好牌。';
      remark(game, 'win', seat, `${fact ? fact + '，' : ''}一手净赢 ${bbCount(heroNet, spot.bb)} 个大盲。${reply}`, 0.56, { ...spot, kind: 'win', won: bbCount(heroNet, spot.bb) });
    },
    onShowBluff(game) {
      if (!game?.result || !game.result.voluntaryShows?.includes(0)) return;
      const spot = analyzeTableSpot(game);
      const seat = game.history?.findLast(h => h.type === 'fold' && h.seat > 0)?.seat;
      const p = game.players[seat], cards = game.players[0]?.hole;
      if (!p || p.human || p.busted || p.out || cards?.length !== 2) return;
      const hand = evaluate([...cards, ...spot.board]);
      const fact = `你亮的是 ${cards.map(cardText).join('、')}？`;
      const bluff = spot.board.length >= 3 && hand.category === 0;
      let reply = bluff ? (p.name === 'Danny' ? '连一对都没，哥们儿你真敢！' : '就一手高牌，让你偷走了。')
        : (p.name === 'Leo Lin' || p.name === 'Kasper' ? '这手牌也在你这个尺度里。记下了。' : '行，这两张我记住了。');
      if (spot.suitCount === 3 && cards.filter(c => suitOf(c) === spot.flushSuit).length === 1) {
        reply = `就一张${spot.suitName}啊。我还得替你算那几手同花。`;
      }
      remark(game, 'show', seat, fact + reply, 1, { ...spot, kind: 'show' });
    },
    onOpponentBust(game, seat) {
      const p = game?.players?.[seat];
      if (seat <= 0 || !p || p.human || !(p.busted || p.stack === 0)) return;
      const jam = game.history?.findLast(h => h.seat === seat && h.allIn && h.type === 'raise');
      const spot = analyzeTableSpot(game, { event: jam });
      const fact = jam && spot.shortStackJam ? `最后 ${bbCount(jam.amount, spot.bb)} 个大盲也交了。` : '';
      const line = pick(BUST_LINES[p.name] || BUST_LINES[normalizeContactName(p.name)]) || pick(PRO_TABLE_TALK[p.name]?.bust) || '筹码打光了，各位慢慢打。';
      remark(game, 'bust-' + seat, seat, fact + line, 1, { ...spot, kind: 'bust', line });
    },
  };
}
