// The director follows the displayed history frame. Private opponent cards never enter the graphics feed.
import { miniCard, money } from './format.mjs';

const programs = {
  '2-3': ['strip', 'STRIP', 'STRIP HIGH STAKES LIVE · $50/$100 (+200 STRADDLE)', '37.4K'],
  '4-3': ['ept', 'EPT', 'EPT BARCELONA · €5,300 MAIN EVENT FEATURE TABLE', '84.6K'],
  '5-1': ['jeju', 'TRITON', 'TRITON JEJU · $50,000 SHR OPENER · RFID LIVE', '96.2K'],
  '5-2': ['trident', 'TRITON', 'TRITON POKER SERIES · $100,000 MAIN EVENT', '142.8K'],
  '5-3': ['series', 'WSOP', 'WSOP LAS VEGAS · $10,000 MAIN EVENT TV TABLE', '217.6K'],
  '5-4': ['series', 'WSOP', 'WSOP LAS VEGAS · $10,000 MAIN EVENT TV TABLE', '318.5K'],
  squid: ['jeju', 'KPC', 'KPC LIVE JEJU · INFINITE SQUID', '62.8K'],
  feature: ['ept', 'JC', "JUSTINIAN'S CHIPS · FEATURE TABLE", '21.6K'],
};
const themePrograms = new Map([
  ['wspt_tv_baller', '2-3'], ['europe_ect', '4-3'], ['jeju_gpc', '5-1'],
  ['jeju_gpc_squid', 'squid'], ['macau_titan_main', '5-3'],
]);

export function broadcastFeed(vs, venue, currentTheme) {
  const stageId = vs?.careerStage?.id || vs?.tournament?.stageId || vs?.stageId || venue?.stageId || venue?.id || vs?.tournament?.id;
  const byStage = Object.hasOwn(programs, stageId) && /^\d-\d$/.test(stageId);
  const isFree = Boolean(vs?.game?.freeMode || venue?.preserveVenueTheme);
  const program = byStage ? stageId : themePrograms.get(currentTheme?.id)
    || ((!isFree && vs?.game?.squidMode) ? 'squid' : vs?.careerStage?.broadcast || vs?.tournament?.broadcast || vs?.broadcast || venue?.broadcast ? 'feature' : null);
  return program ? { stageId: stageId || program, program } : null;
}

const hardware = `
  <div class="studio-softbox"></div>
  <svg class="studio-jib" viewBox="0 0 240 105" fill="none" aria-hidden="true">
    <path d="M-12 9 132 44l-1 11L-12 27Z" fill="#171c22" stroke="#66717a" stroke-width="1.4"/>
    <path d="m1 16 22 12 16-3 18 13 14-6 22 13 12-5 22 10" stroke="#788389" stroke-width="1.5"/>
    <path d="m-2 7 134 32m-6 17 12 7" stroke="#070c11" stroke-width="3"/>
    <path d="M129 40c-1 17-2 36 15 37l8-2" stroke="#787f84" stroke-width="2"/>
    <path d="m131 46 6 19 17 5" stroke="#111820" stroke-width="9"/>
    <circle cx="132" cy="49" r="8" fill="#20272d" stroke="#8b9599"/><circle cx="132" cy="49" r="3" fill="#13161b"/>
    <g transform="rotate(13 174 71)">
      <path d="M141 59h16l5-6h20l5 9 7 2v21h-51z" fill="#171d23" stroke="#778189" stroke-width="1.4"/>
      <path d="M157 56v-6h19l3 5" stroke="#a3a9ac" stroke-width="2.2"/>
      <path d="M151 66h12m-12 4h12m-12 4h12" stroke="#41505a" stroke-width="2"/>
      <path d="M187 65h14v15h-14z" fill="#38424c"/><path d="M194 65v15m4-15v15" stroke="#717a80"/>
      <path d="m201 66 14-6v25l-14-6z" fill="#0d1117" stroke="#88949a"/>
      <path d="m214 64 2 2v15l-2 1z" fill="#6682a2"/><rect x="181" y="55" width="7" height="4" rx="1" fill="#ff4f56"/>
    </g>
    <rect x="139" y="89" width="53" height="12" rx="2" fill="#191217"/><circle cx="146" cy="95" r="2.5" fill="#ff505a"/>
    <text x="152" y="98.3" fill="#ffabab" font-family="Arial,sans-serif" font-size="8" font-weight="700" letter-spacing="1">ON AIR</text>
  </svg>
  <svg class="studio-ptz" viewBox="0 0 60 70" fill="none" aria-hidden="true">
    <path d="M6 65h49l-3-7H11z" fill="#202831" stroke="#707c85"/><path d="M17 58V47h27v11" fill="#10171d"/>
    <path d="M10 32v9c0 12 39 13 39 0V30" stroke="#69747a" stroke-width="6"/><path d="M10 32v9c0 11 39 12 39 0V30" stroke="#28323c" stroke-width="4"/>
    <rect x="14" y="13" width="32" height="29" rx="11" fill="#192029" stroke="#889096"/>
    <circle cx="32" cy="28" r="10" fill="#0d1015" stroke="#4d606e"/><circle cx="32" cy="28" r="6" fill="#223749"/><circle cx="30" cy="26" r="2" fill="#829eaa"/>
    <rect x="25" y="10" width="9" height="3" fill="#ff555b"/>
  </svg>`;
const eye = '<svg viewBox="0 0 20 12" aria-hidden="true"><path d="M1 6s3.3-5 9-5 9 5 9 5-3.3 5-9 5-9-5-9-5Z" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="10" cy="6" r="2.5" fill="currentColor"/></svg>';
const trident = '<svg class="studio-trident" viewBox="0 0 16 20" fill="none" aria-hidden="true"><path d="M8 19V2m-5 2v4l5 4 5-4V4" stroke="currentColor" stroke-width="2"/></svg>';
const playerRow = '<div class="studio-player"><b></b><span class="studio-cards"></span><strong></strong></div>';
const readers = [
  [50, 94, 0], [17, 89, 26], [3, 46, 85], [19, 10, -22],
  [50, 5, 0], [81, 10, 22], [97, 46, -85], [83, 89, -26],
];
const names = [
  ['Tony Lin', /tony\s*lin|llin_00|leo lin/i], ['Phil Ivey', /ivey/i], ['Daniel Negreanu', /negreanu/i],
  ['Stephen Chidwick', /chidwick/i], ['Fedor Holz', /holz/i], ['Adrian Mateos', /mateos/i],
  ['Aaron Zang', /aaron zang|老臧|arron/i], ['Elton Tsang', /(?:elton|alton)(?: tsang)?/i],
  ['Elena', /elena/i], ['Marcus', /marcus/i], ['Victor', /victor/i], ['Brother Ye', /烨哥|yege/i],
  ['Old Ray', /老\s*ray|old\s*ray/i], ['Tom Dwan', /dwan/i], ['Justinian', /justinian/i],
];
const nameOf = (game, seat) => seat === 0 ? 'Justinian' : game.players[seat]?.name || '';
const onAirName = name => names.find(([, re]) => re.test(name))?.[0] || name;
const knownPair = cards => cards?.length === 2 && cards.every(c => Number.isInteger(c) && c >= 0 && c < 52);
const line = (eventType, speaker, priority, en, zh, badge, clipId = null, voEn = null) => ({ eventType, speaker, priority, en, zh, badge, clipId, voEn });

function introduction(game) {
  const guests = game.players.slice(1).filter(p => !p.busted && !p.out && p.stack + (p.total || 0) > 0);
  const featured = guests.filter(p => names.some(([, re]) => re.test(p.name)));
  const list = featured.length ? featured : guests;
  const guest = list[(game.handNo - 1) % list.length]?.name;
  if (!guest) return line('hand-start', 'Lon', 1, 'The cards are in the air. Our feature seat belongs to Justinian.', '新一手发牌，主镜头交给 Justinian。', undefined, 'booth_deal');
  const name = onAirName(guest);
  const introPool = [
    ['booth_intro_open', 'Back at the feature table with Justinian. The blinds are out—let’s see who opens.'],
    ['booth_intro_lineup', 'Another deal under the bright studio lights. Justinian is right in the middle of the action.'],
    ['booth_intro_track', 'Cards in the air at the feature table. Justinian will track every chip that goes into this pot.'],
  ];
  const [clipId, voEn] = introPool[(game.handNo - 1) % introPool.length];
  const intros = [
    [`Back on Justinian and ${name}. The blinds are out. Let’s see who opens.`, `镜头对准 Justinian 和${guest}，荷官开始发牌。`],
    [`Back at the feature table with Justinian. ${name} is in the lineup for hand ${game.handNo}.`, `回到主桌，第 ${game.handNo} 手，Justinian 与${guest}在场。`],
    [`Watch ${name} on this deal. Justinian will have to track every chip that goes in.`, `本手关注${guest}，看看 Justinian 怎么读下注。`],
  ];
  return line('hand-start', 'Lon', 1, ...intros[(game.handNo - 1) % intros.length], undefined, clipId, voEn);
}

function actionCall(game, f, prev) {
  const h = f.event, seat = h.seat, zhName = nameOf(game, seat), who = onAirName(zhName), isHero = seat === 0;
  const { street } = f;
  const before = game.history.slice(0, f.index);
  const raises = before.filter(a => a.type === 'raise' && a.street === street);
  const lastRaise = raises.at(-1);
  const toCall = Math.max(0, Math.max(...prev.bets) - (prev.bets[seat] || 0));
  const overbet = street !== 'preflop' && h.type === 'raise' && h.amount - toCall > prev.pot + toCall;
  if (h.type === 'call' && isHero && street === 'river' && lastRaise && (lastRaise.allIn || lastRaise.amount >= (lastRaise.pot - lastRaise.amount) * .75)) {
    const snap = Number.isFinite(h.decisionMs) && h.decisionMs < 1000;
    return line('hero-call', 'BoothHype', 4,
      snap ? 'SNAP CALL FROM JUSTINIAN! Zero hesitation on that river decision—cards on their backs right now!' : 'JUSTINIAN MAKES THE CALL! Ice in his veins under all that river pressure—show us the cards!',
      snap ? 'Justinian 秒跟！河牌毫不犹豫，来看底牌。' : 'Justinian 跟了！顶住河牌压力，准备亮牌。',
      'HERO CALL', snap ? 'booth_snap' : 'booth_hero_call');
  }
  if (h.allIn && h.type === 'raise') {
    const facingHero = !isHero && !f.folded[0] && !f.allIn[0] && f.bets[seat] > f.bets[0];
    const clipId = isHero ? (overbet ? 'booth_hero_overbet_jam' : 'booth_hero_allin')
      : overbet ? 'booth_villain_overbet_jam' : facingHero ? 'booth_villain_allin_hero' : 'booth_villain_allin';
    return line(overbet ? 'overbet-jam' : 'all-in', 'BoothHype', 4,
      `${who} puts the WHOLE stack in${overbet ? ', bigger than the pot' : ''}!${facingHero ? ' Justinian still has cards—what a massive spot!' : ' Every single chip is across the line!'}`,
      `${zhName}推入全部筹码${overbet ? '，比底池还大' : ''}！${facingHero ? 'Justinian 仍在局中。' : '筹码全过线了。'}`,
      'ALL-IN', clipId);
  }
  if (street === 'preflop' && h.type === 'raise' && raises.length === 1) {
    const squeeze = before.slice(before.lastIndexOf(lastRaise) + 1).some(a => a.type === 'call');
    return squeeze
      ? line('squeeze', 'Nick', 2, `${who} squeezes. That caller’s money is already in there. Two folds would pay for a lot of these raises.`, `${zhName}挤压加注。跟注筹码已进池，逼退两家就很划算。`, '3-BET', isHero ? 'booth_hero_squeeze' : 'booth_squeeze')
      : line('3-bet', 'Nick', 2, `There’s the three-bet from ${who}. The opener now has to pay again just to see a flop.`, `${zhName}翻前三次下注，开池者看翻牌的代价又高了。`, '3-BET', isHero ? 'booth_hero_three_bet' : 'booth_villain_three_bet');
  }
  if (street === 'preflop' && h.type === 'raise' && raises.length === 2) {
    const cold = !before.some(a => a.seat === seat && ['raise', 'call'].includes(a.type));
    return line(cold ? 'cold-4-bet' : '4-bet', cold ? 'BoothHype' : 'Nick', 3,
      cold ? `${who} comes in COLD with a four-bet! Both raisers are still there—what a fearless move!` : `${who} four-bets. The value hands want action here. A bluff would love to block an ace.`,
      cold ? `${zhName}冷四次下注，直接挑战两家的强范围。` : `${zhName}四次下注。价值牌欢迎跟注，诈唬则希望能阻挡 A。`,
      '4-BET', cold ? (isHero ? 'booth_hero_cold4' : 'booth_cold4') : (isHero ? 'booth_hero_four_bet' : 'booth_four_bet'));
  }
  if (street === 'preflop') return null;
  if (overbet) return line('overbet', 'BoothHype', 3, `${who} goes BIGGER than the pot! Absolute maximum pressure on any one-pair hand!`, `${zhName}超池下注，让一对牌很难防守。`, 'OVERBET', isHero ? 'booth_hero_overbet' : 'booth_overbet');
  if (street === 'river' && h.type === 'raise' && h.amount >= prev.pot * .75) {
    return line('river-big-bet', 'BoothHype', 3, `${money(h.amount)} hammered across the line from ${who}! A massive river bomb with zero cards to come!`, `${zhName}河牌重注 ${money(h.amount)}，已经没有下一张牌了。`, 'RIVER BET', isHero ? 'booth_hero_river_bet' : 'booth_river_bet');
  }
  if (['flop', 'turn'].includes(street) && h.type === 'raise' && !lastRaise) {
    const prior = street === 'flop' ? 'preflop' : 'flop';
    if (before.findLast(a => a.street === prior && a.type === 'raise')?.seat === seat) {
      return line('c-bet', 'Nick', 2, street === 'turn'
        ? `${who} fires a second barrel. Hands that peeled the flop have another price to pay.`
        : `${who} follows up on the flop. Even a small bet can put the caller’s unpaired hands in a tough spot.`,
      street === 'turn' ? `${zhName}转牌打出第二枪，翻牌跟进的牌还要再付一次。` : `${zhName}翻牌持续下注，小注也能给未成对的牌施压。`,
      'C-BET', street === 'turn' ? (isHero ? 'booth_hero_turn_barrel' : 'booth_turn_barrel') : (isHero ? 'booth_hero_flop_cbet' : 'booth_flop_cbet'));
    }
  }
  if (['flop', 'turn'].includes(street) && h.type === 'check' && !lastRaise) {
    const others = prev.last.filter((_, i) => i !== seat && !prev.folded[i] && !prev.allIn[i]);
    if (others.length && others.every(a => a?.type === 'check')) {
      return line('check-back', 'Nick', 2, `${who} checks it back. That can cap the range, but I’d leave room for a trap.`, `${zhName}随后过牌，范围可能封顶，但也得提防慢打。`, 'CHECK-BACK', isHero ? 'booth_check' : 'booth_villain_check');
    }
  }
  return null;
}

const studios = new WeakMap();
export function destroy(stage = document.getElementById('stage')) { studios.get(stage)?.destroy(); }
export function setHidden(hidden = true, stage = document.getElementById('stage')) { studios.get(stage)?.setHidden(hidden); }

export function createBroadcastStudio(stage, feed, onDispose) {
  destroy(stage);
  const [palette, logo, title, viewers] = programs[feed.program];
  if (!document.getElementById('broadcast-studio-css')) {
    const link = document.createElement('link');
    Object.assign(link, { id: 'broadcast-studio-css', rel: 'stylesheet', href: new URL('../css/broadcast.css', import.meta.url).href });
    document.head.append(link);
  }
  const set = document.createElement('div'), rail = document.createElement('div'), desk = document.createElement('section');
  set.className = 'studio-set'; rail.className = 'studio-readers'; desk.className = 'studio-desk';
  set.dataset.palette = desk.dataset.palette = palette;
  rail.setAttribute('aria-hidden', 'true');
  set.innerHTML = hardware + `<div class="studio-bug" aria-label="Broadcast feed">
    <div class="studio-station"><b>${logo === 'TRITON' ? trident : ''}${logo}</b><span class="studio-live">● LIVE</span></div>
    <div class="studio-ticker"><strong>${title}</strong><div class="studio-metrics"><span class="studio-viewers">${eye} ${viewers} WATCHING</span><span data-blinds></span>${feed.program === '2-3' ? '<span>DELAY 15:00</span>' : ''}</div></div>
    <div class="studio-pot"><span>POT <b>—</b></span><span>SPR <b>—</b></span></div>
    </div>`;
  rail.innerHTML = readers.map(([x,y,turn]) => `<i class="studio-reader" hidden style="left:${x}%;top:${y}%;--angle:${turn}deg"><i></i></i>`).join('');
  desk.setAttribute('aria-label', 'Feature table broadcast');
  desk.innerHTML = `<div class="studio-match" hidden><div class="studio-match-meta"><b>RFID</b><span data-action></span><span data-match-pot></span></div>
    <div class="studio-players">${playerRow}${playerRow}</div><div class="studio-equity" hidden><i></i><i></i></div></div>
    <div id="tvCommentaryBar" class="studio-booth" aria-live="polite" aria-atomic="true" hidden>
    <div class="studio-speaker"><span aria-hidden="true">🎙</span><b></b><span class="studio-wave" aria-hidden="true"><i></i><i></i><i></i><i></i></span></div>
    <div class="studio-caption"><p lang="en"></p><p lang="zh-Hans"></p></div></div>`;

  const bug = set.querySelector('.studio-bug');
  bug.dataset.palette = palette;
  const match = desk.querySelector('.studio-match'), booth = desk.querySelector('.studio-booth');
  const rows = [...desk.querySelectorAll('.studio-player')], equity = desk.querySelector('.studio-equity');
  const sensors = [...rail.children], livePot = set.querySelectorAll('.studio-pot b');
  const host = stage.closest('.stage-host'), wrap = stage.closest('.table-wrap');
  const masks = [...document.querySelectorAll('.cine-world, .cine-finale, .cine-curtain, #phoneOverlay')];
  const view = stage.closest('.view');
  let off = false, hidden = null, handKey, lastIndex = -1, villain = -1, badge = '', runoutCalled = false, pending = null;
  let closed = false, latestFrame = null;
  const put = (node, value) => { if (node.textContent !== value) node.textContent = value; };

  function attach() {
    stage.dataset.studio = palette;
    const scene = stage.querySelector('.scene');
    if (scene) scene.after(set); else stage.prepend(set);
    (stage.querySelector('.table-plane') || stage).append(rail);
    if (wrap && host?.parentElement === wrap) { host.before(bug); host.after(desk); }
    else { set.append(bug); stage.append(desk); }
  }
  function transmit(detail) {
    document.dispatchEvent(new CustomEvent('broadcast:commentary', { detail }));
    try {
      const speech = globalThis.riverLabVoiceover?.speakCommentary?.(detail);
      speech?.catch?.(error => console.warn('Broadcast voiceover', error));
    } catch (error) { console.warn('Broadcast voiceover', error); }
  }
  function visibility() {
    const next = off || document.hidden || !stage.isConnected || view?.hidden || masks.some(node =>
      node.id === 'phoneOverlay' ? node.classList.contains('screenlife-stage-active') || node.classList.contains('open') : !node.hidden);
    if (Boolean(next) === hidden) return;
    hidden = Boolean(next);
    set.hidden = rail.hidden = desk.hidden = bug.hidden = hidden;
    if (hidden) for (const sensor of sensors) sensor.firstElementChild.getAnimations?.().forEach(a => a.cancel());
    else {
      if (latestFrame) render(...latestFrame);
      if (pending) { const detail = pending; pending = null; transmit(detail); }
    }
  }
  const observer = new MutationObserver(() => stage.isConnected ? visibility() : destroy(stage));
  // Watch only direct ancestry and overlay switches, never mutations in animated cards or seats.
  for (let node = stage.parentElement; node; node = node.parentElement) {
    observer.observe(node, node === view
      ? { childList: true, attributes: true, attributeFilter: ['hidden', 'class'] }
      : { childList: true });
  }
  for (const node of masks) observer.observe(node, { attributes: true, attributeFilter: ['hidden', 'class'] });
  document.addEventListener('visibilitychange', visibility);
  attach(); visibility();

  function announce(call) {
    visibility();
    const { speaker, en, zh, priority, eventType, clipId, voEn } = call;
    const detail = { speaker, en, zh, priority, stageId: feed.stageId, eventType, ...(clipId ? { clipId } : {}), ...(voEn ? { voEn } : {}) };
    booth.hidden = false;
    put(booth.querySelector('b'), speaker === 'BoothHype' ? 'BOOTH · CLIMAX' : speaker.toUpperCase());
    put(booth.querySelector('[lang="en"]'), en);
    put(booth.querySelector('[lang="zh-Hans"]'), zh);
    booth.dataset.speaker = speaker;
    if (call.badge) badge = call.badge;
    if (hidden) pending = detail;
    else transmit(detail);
  }
  function pulse(seats, reveal = false) {
    if (hidden || closed || globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    for (const seat of seats) {
      const led = sensors[seat]?.firstElementChild;
      if (!led || sensors[seat].hidden) continue;
      led.getAnimations?.().forEach(a => a.cancel());
      led.style.backgroundColor = reveal ? '#ffca70' : '#8cfefa';
      led.animate?.([{ opacity: 0 }, { opacity: 1, offset: .16 }, { opacity: .85, offset: .42 }, { opacity: 0 }], { duration: 720, easing: 'ease-out' });
    }
  }
  function begin(game, key) {
    if (key === handKey) return;
    latestFrame = null; handKey = key; lastIndex = -1; villain = -1; badge = ''; pending = null; runoutCalled = false;
    match.hidden = booth.hidden = true;
    if (game.handNo > 0) announce(introduction(game));
  }
  function event(game, frame, prev) {
    if (!frame.event || frame.index <= lastIndex) return;
    lastIndex = frame.index;
    const h = frame.event;
    if (h.type === 'street') { if (!runoutCalled) badge = ''; return; }
    if (h.type === 'runout') { runout(); return; }
    if (!['raise', 'call', 'check'].includes(h.type)) return;
    if (h.seat > 0 && (h.type === 'raise' || villain < 0 || frame.folded[villain])) villain = h.seat;
    const call = actionCall(game, frame, prev);
    if (call) announce(call);
    else if (h.type === 'raise' || h.type === 'call') badge = h.allIn ? 'ALL-IN' : h.type === 'raise' ? (h.bet ? 'BET' : 'RAISE') : 'CALL';
  }
  function runout() {
    if (runoutCalled) return;
    runoutCalled = true;
    announce(line('all-in-runout', 'BoothHype', 4, 'ALL IN AND CALLED! Nobody breathe—every eye in the building is locked on the river!', '下注结束，全场盯住公共牌，等荷官揭晓。', 'ALL-IN', 'booth_runout'));
  }
  function showdown(game) {
    const winners = game.result?.winners || [];
    const wonBy = winners.length === 1 ? nameOf(game, winners[0].seat) : '';
    const isHeroWin = winners.length === 1 && winners[0].seat === 0;
    const call = wonBy
      ? line('showdown', 'BoothHype', 4, `${onAirName(wonBy)} TAKES IT DOWN! ${money(game.result.totalPot)} shipped across the felt at showdown!`, `${wonBy}摊牌胜出，收下 ${money(game.result.totalPot)}。`, 'SHOWDOWN', isHeroWin ? 'booth_showdown_hero' : 'booth_showdown_villain')
      : line('showdown', 'Lon', 4, 'Cards on their backs, and more than one player is getting paid. The dealer sorts out the pots.', '底牌亮开，多位选手分得筹码，荷官开始分池。', 'SHOWDOWN', 'booth_split');
    announce(call);
  }
  function render(game, frame, shown, equitiesFor) {
    latestFrame = [game, frame, shown, equitiesFor];
    if (hidden) return;
    const active = game.players.map((p, i) => !p.busted && !p.out && !frame.folded[i]);
    sensors.forEach((sensor, i) => { sensor.hidden = !active[i]; });
    const live = active.flatMap((yes, i) => yes ? [i] : []);
    const pot = frame.complete ? game.result?.totalPot || frame.pot : frame.pot;
    if (villain < 1 || !active[villain]) {
      villain = live.filter(i => i > 0).sort((a,b) => frame.bets[b] - frame.bets[a])[0] ?? -1;
    }
    const effective = villain > 0 ? Math.min(frame.stacks[0], frame.stacks[villain]) : 0;
    put(livePot[0], money(pot));
    put(livePot[1], pot && !frame.complete && active[0] && villain > 0 ? (effective / pot).toFixed(1) : '—');
    put(bug.querySelector('[data-blinds]'), `${money(game.smallBlind)} / ${money(game.bigBlind)}`);
    match.hidden = !game.handNo || !active[0] || villain < 0 || !shown.dealt?.has(0) || shown.heroDown;
    if (match.hidden) return;
    const tabled = live.every(i => shown.revealed.has(i) && knownPair(game.players[i].hole));
    const board = frame.board2 || frame.board;
    const shares = tabled && (runoutCalled || badge === 'SHOWDOWN') ? equitiesFor(game, board, live) : null;
    [0, villain].forEach((seat, i) => {
      const row = rows[i], player = game.players[seat], cards = row.children[1];
      put(row.children[0], nameOf(game, seat));
      const visible = shown.revealed.has(seat) && knownPair(player.hole);
      const cardKey = visible ? player.hole.join(',') : 'down';
      if (cards.dataset.cards !== cardKey) {
        cards.dataset.cards = cardKey;
        cards.innerHTML = visible ? player.hole.map(miniCard).join('') : '<i aria-label="Hidden hole cards"></i><i></i>';
      }
      const share = shares?.[live.indexOf(seat)];
      put(row.children[2], share == null ? '' : `${(share * 100).toFixed(1)}%`);
      if (share != null) equity.children[i].style.width = `${share * 100}%`;
    });
    equity.hidden = !shares;
    put(match.querySelector('.studio-match-meta b'), shares ? 'RFID · EQUITY' : 'RFID');
    const action = badge || (frame.street === 'preflop' ? 'PRE-FLOP' : frame.street.toUpperCase());
    put(match.querySelector('[data-action]'), frame.board2 ? `RUN 2 · ${action}` : action);
    put(match.querySelector('[data-match-pot]'), `POT ${money(pot)}`);
  }

  const api = {
    feed, attach, begin, event, render, pulse, runout, showdown,
    setHidden(value = true) { if (!closed) { off = value; visibility(); } },
    destroy() {
      if (closed) return;
      off = true; visibility(); closed = true; pending = null; latestFrame = null;
      observer.disconnect(); document.removeEventListener('visibilitychange', visibility);
      set.remove(); rail.remove(); desk.remove(); bug.remove(); delete stage.dataset.studio;
      studios.delete(stage); onDispose?.();
    },
  };
  studios.set(stage, api);
  return api;
}
