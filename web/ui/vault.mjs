// The hub outside the story: seven one-off tournaments, the thirty-six endgames, the chip collection and the room.
// One row of names on top; under it, a list on the left and the thing you picked on the right.

import { STAGES, getStage } from '../core/career.mjs';
import { parseCard } from '../core/cards.mjs';
import { PUZZLES } from '../core/puzzles.mjs';
import { EXTRA_PUZZLES } from '../core/story/index.mjs';
import { CAREER_CAST } from '../core/personalities.mjs';
import { getAchievementSummary } from '../core/achievements.mjs';
import { renderChipCabinet, renderChipShelf } from './chips.mjs';
import { renderTrophyHall, collectPlayerTrophies, resolveTrophySpec, trophySVG, ensureTrophyDefs, openTrophyInspector } from './trophies.mjs';
import { BRAND } from '../brand.mjs';
import { cardHTML, esc, money, initials, moveInk } from './format.mjs';

const ALL_PUZZLES = [...PUZZLES, ...EXTRA_PUZZLES];
export const ORDERED_ENDGAME_STAGES = ALL_PUZZLES
  .map((p, origIdx) => ({ p, origIdx, diff: Math.max(1, Math.min(5, Math.round(Number(p?.difficulty) || 2))) }))
  .sort((a, b) => a.diff - b.diff || a.origIdx - b.origIdx)
  .map((x, idx) => ({ ...x.p, stageNumber: idx + 1 }));

export const isEndgameStageCleared = entry => Boolean(entry && ['S', 'A'].includes(entry.grade));

export function getEndgameStageProgress(solved = {}) {
  let frontierIndex = ORDERED_ENDGAME_STAGES.length - 1;
  let clearedCount = 0;
  let perfectCount = 0;
  for (let i = 0; i < ORDERED_ENDGAME_STAGES.length; i++) {
    const entry = solved[ORDERED_ENDGAME_STAGES[i].id];
    if (isEndgameStageCleared(entry)) {
      clearedCount++;
      if (entry.grade === 'S') perfectCount++;
    } else if (frontierIndex === ORDERED_ENDGAME_STAGES.length - 1 && i < frontierIndex) {
      // keep scanning clearedCount, lock first uncleared as frontier
    }
  }
  const firstUncleared = ORDERED_ENDGAME_STAGES.findIndex(p => !isEndgameStageCleared(solved[p.id]));
  frontierIndex = firstUncleared >= 0 ? firstUncleared : ORDERED_ENDGAME_STAGES.length - 1;
  return {
    total: ORDERED_ENDGAME_STAGES.length,
    clearedCount,
    perfectCount,
    frontierIndex,
    frontierPuzzle: ORDERED_ENDGAME_STAGES[frontierIndex] || ORDERED_ENDGAME_STAGES[0],
  };
}

const PUZZLE_TIERS = {
  1: { code: 'T1', name: '入门' },
  2: { code: 'T2', name: '进阶' },
  3: { code: 'T3', name: '职业' },
  4: { code: 'T4', name: '高额' },
  5: { code: 'T5', name: '终局' },
};
const puzzleLevel = p => Math.max(1, Math.min(5, Math.round(Number(p?.difficulty) || 2)));

function collectEncounteredCast(career) {
  const curStage = getStage(career?.currentStageId || '1-1');
  const curOrder = curStage?.order || 1;
  const completed = new Set(career?.completedStages || []);
  const encountered = new Set();
  const firstStageByCast = new Map();

  const registerCast = (rawKey, st) => {
    if (!rawKey) return;
    let id = String(rawKey).trim();
    if (id === 'elenaTrap') id = 'elena';
    if (id === 'marcusTrap') id = 'marcus';
    if (!CAREER_CAST[id]) {
      const hit = Object.values(CAREER_CAST).find(c => c.name === id);
      if (hit) id = hit.id;
    }
    if (!CAREER_CAST[id]) return;
    if (!firstStageByCast.has(id) || st.order < firstStageByCast.get(id).order) {
      firstStageByCast.set(id, st);
    }
    const reached = Boolean(
      career?.endingId
      || completed.has(st.id)
      || st.id === curStage?.id
      || (st.order < curOrder && (!st.route || st.route === career?.route)),
    );
    if (reached) encountered.add(id);
  };

  if (career?.started || curOrder >= 1) {
    encountered.add('danny');
  }
  for (const st of STAGES) {
    for (const opp of (st.opponents || [])) registerCast(opp, st);
    for (const opp of (st.reserveOpponents || [])) registerCast(opp, st);
    for (const opp of (st.huOpponents || [])) registerCast(opp, st);
    if (st.swapOffer?.with) registerCast(st.swapOffer.with, st);
  }
  return { encountered, firstStageByCast };
}

// `title` is what the table HUD shows; `kind`, `desc` and `art` are what the lobby shows.
export const QUICK_EVENTS = [
  { id: 'q-sng', title: '单桌赛', kind: 'SNG · 8 人', art: 'ch1_2_commerce_floor_panorama', desc: '八个人，一张桌，打到只剩一个。每 8 手升一次盲，练的是短码怎么往前推。', format: 'sng', tier: 'reg', city: 'la', dealerType: 'human', buyIn: 200, fieldSize: 8, startStack: 5000, baseBB: 50, handsPerLevel: 8, paidPlaces: 3, passGoal: { type: 'win', label: '夺得冠军' } },
  { id: 'q-mtt', title: '多桌锦标赛', kind: 'MTT · 32 人', art: 'ch5_4_wsop_mothership_final_stage', desc: '四张桌打成一张。拆桌、合桌、泡沫期的 ICM，一路打到决赛桌。', format: 'mtt', tier: 'pro', city: 'vegas', dealerType: 'human', buyIn: 1000, fieldSize: 32, startStack: 15000, baseBB: 100, handsPerLevel: 9, paidPlaces: 5, opponents: ['oldRay', 'sora', 'north', 'Adrian', 'Wesley', 'Dominic', 'Julian'], passGoal: { type: 'win', label: '夺得冠军' } },
  { id: 'q-6max', title: '六人桌', kind: '6-Max · 24 人', art: 'ch4_3_barcelona_port_olimpic_sun', desc: '位置少，躲不开，几乎每一手都得打。同桌是线上最凶的那几个 ID。', format: 'sixmax', tier: 'genius', city: 'europe', dealerType: 'human', buyIn: 2500, fieldSize: 24, startStack: 20000, baseBB: 100, handsPerLevel: 9, paidPlaces: 4, opponents: ['boundless', 'llin', 'ghostK', 'sora', 'Wesley'], passGoal: { type: 'win', label: '夺得冠军' } },
  { id: 'q-pko', title: '赏金赛', kind: 'PKO · 24 人', art: 'ch2_1_vegas_pawnshop_night', desc: '每淘汰一个人，当场拿走他一半赏金；另一半，挂到你自己头上。', format: 'pko', tier: 'pro', city: 'jeju', dealerType: 'human', buyIn: 800, fieldSize: 24, startStack: 12000, baseBB: 100, handsPerLevel: 8, paidPlaces: 4, opponents: ['victor', 'north', 'yeGe', 'Dominic', 'Adrian', 'Julian', 'Carter'], passGoal: { type: 'win', label: '夺得冠军' } },
  { id: 'q-sat', title: '卫星赛', kind: 'Satellite · 16 人', art: 'ch2_1_vegas_drained_pool_motel', desc: '前两名拿同一张门票，第一和第二没有区别。泡沫期，连大牌都要先想一想。', format: 'satellite', tier: 'pro', city: 'motel', dealerType: 'human', buyIn: 150, fieldSize: 16, startStack: 6000, baseBB: 60, handsPerLevel: 8, paidPlaces: 2, opponents: ['oldRay', 'sora', 'Adrian', 'Miles', 'Wesley', 'Julian', 'Carter'], passGoal: { type: 'topN', n: 2, label: '拿到前 2 名的门票' } },
  { id: 'q-hu', title: '单挑三连战', kind: 'Heads-Up · 3 轮', art: 'ch2_2_wynn_private_salon_gold', desc: '一对一，连打三轮：Boundless、Kasper、Tom Dwan。没有别人可以躲在后面。', format: 'headsup', tier: 'genius', city: 'jeju', dealerType: 'none', tableStyle: 'flat', buyIn: 25000, fieldSize: 2, startStack: 25000, baseBB: 200, handsPerLevel: 8, paidPlaces: 1, opponents: ['boundless'], huOpponents: ['boundless', 'ghostK', 'domTwan'], passGoal: { type: 'win', label: '连胜三轮' } },
  { id: 'q-squid', title: '鱿鱼局', kind: 'Squid · 8 人', art: 'ch5_1_jeju_seogwipo_basalt_rfid', desc: '1,000 BB 深筹，强制 straddle，机械臂发牌。坐在你对面的是 Tom Dwan 和一桌豪客。', format: 'squid', tier: 'genius', city: 'jeju', dealerType: 'arm', tableStyle: '3d', buyIn: 100000, fieldSize: 8, startStack: 200000, baseBB: 200, straddle: 400, handsPerLevel: 99, paidPlaces: 1, opponents: ['domTwan', 'bossTan', 'boundless', 'tsWang', 'yeGe', 'arron', 'alton'], passGoal: { type: 'profit', chips: 80000, hands: 12, minNet: 25000, label: '12 手内净赢 25,000' } },
];

const HUB_TABS = ['quick', 'puzzles', 'medals', 'vault'];
const HUB_LEADS = {
  quick: '七种赛制，各打各的规矩。挑一场，坐下就开。',
  puzzles: '三十六张真牌桌，没有提示。打出 A 或 S，下一关才开。',
  medals: '打过的牌，牌室替你记着。每件值得记的事，压一枚筹码。',
  vault: '奖杯、同桌过的人，和这一路的出处。',
};

// What stays put while the hub re-renders: the row you picked, the level you picked, where the diamond was.
let lobbyPick = QUICK_EVENTS[0].id;
let ladderPick = null;
let hubInk = null;
if (typeof window !== 'undefined') {
  window.addEventListener('resize', () => {
    const tabs = document.querySelector('.hub-tabs');
    if (tabs) moveInk(tabs, '.hub-tab.on', { instant: true });
  });
}

const cards = (list, size) => (list || []).map(c => cardHTML(typeof c === 'string' ? parseCard(c) : c, { size })).join('');
const pad2 = n => String(n).padStart(2, '0');

function eventFacts(ev) {
  const depth = Math.round(ev.startStack / Math.max(1, ev.baseBB));
  const blinds = `${money(ev.baseBB / 2)} / ${money(ev.baseBB)}${ev.straddle ? ` / ${money(ev.straddle)}` : ''}`;
  const paid = ev.format === 'squid' ? '现金局'
    : ev.format === 'satellite' ? `前 ${ev.paidPlaces} 名同奖`
      : ev.paidPlaces <= 1 ? '胜者全拿' : `前 ${ev.paidPlaces} 名`;
  return { depth, blinds, paid, levels: ev.handsPerLevel >= 50 ? '不升盲' : `每 ${ev.handsPerLevel} 手` };
}

export function renderCareerHub(root, { career, session, activeMode, subTab = 'quick', puzzleFilter = 'all', onSubTab, onPuzzleFilter, onEnterCareer, onStartQuick, onReturnCash, onPlayPuzzle, onOpenCodex, sound }) {
  const stage = getStage(career.currentStageId);
  const solved = career.puzzlesSolved || {};
  const egProg = getEndgameStageProgress(solved);
  const achSum = getAchievementSummary(session || { career });
  const tab = HUB_TABS.includes(subTab) ? subTab : 'quick';
  const careerLabel = career.endingId ? '终章回顾' : career.started ? '继续生涯' : '开始生涯';
  const tabs = [
    ['quick', '单场锦标赛', String(QUICK_EVENTS.length)],
    ['puzzles', '残局闯关', `${egProg.clearedCount}/${egProg.total}`],
    ['medals', '纪念筹码', `${achSum.unlockedCount}/${achSum.total}`],
    ['vault', '陈列室', ''],
  ];

  root.innerHTML = `
    <header class="hub-head">
      <nav class="hub-tabs" aria-label="玩法">
        ${tabs.map(([id, name, n]) => `<button type="button" class="hub-tab ${tab === id ? 'on' : ''}" data-vtab="${id}" aria-pressed="${tab === id}">${name}${n ? `<sup class="num">${n}</sup>` : ''}</button>`).join('')}
      </nav>
    </header>
    <p class="hub-lead">${HUB_LEADS[tab]}</p>
    <div class="hub-body" id="vaultBody"></div>
  `;

  const tabsEl = root.querySelector('.hub-tabs');
  if (hubInk) {
    // Put the diamond back where it was, then let it slide to the tab that is on now.
    tabsEl.classList.add('ink-instant');
    tabsEl.style.setProperty('--ink-x', hubInk.x);
    tabsEl.style.setProperty('--ink-w', hubInk.w);
    void tabsEl.offsetWidth;
    tabsEl.classList.remove('ink-instant');
    moveInk(tabsEl, '.hub-tab.on');
  } else moveInk(tabsEl, '.hub-tab.on', { instant: true });
  const inkX = tabsEl.style.getPropertyValue('--ink-x');
  if (inkX) hubInk = { x: inkX, w: tabsEl.style.getPropertyValue('--ink-w') };

  root.querySelectorAll('[data-vtab]').forEach(b => b.onclick = () => {
    if (b.dataset.vtab === tab) return;
    sound?.play('button');
    onSubTab?.(b.dataset.vtab);
  });

  const body = root.querySelector('#vaultBody');
  if (tab === 'quick') renderLobby(body);
  else if (tab === 'puzzles') renderLadder(body);
  else if (tab === 'medals') renderChipCabinet(body, achSum, { sound });
  else renderRoom(body);

  // ---------------------------------------------------------------- tournaments: a board and a ticket
  function renderLobby(el) {
    ensureTrophyDefs();
    const qWins = career?.achievements?.counters?.quickWinsById || session?.achievements?.counters?.quickWinsById || {};
    if (!QUICK_EVENTS.some(ev => ev.id === lobbyPick)) lobbyPick = QUICK_EVENTS[0].id;
    el.innerHTML = `
      <div class="lobby">
        <div class="lobby-board" role="listbox" aria-label="单场锦标赛">
          <div class="lobby-cols" aria-hidden="true"><span>№</span><span>赛事</span><span>人数</span><span>起始深度</span><span>买入</span></div>
          ${QUICK_EVENTS.map((ev, i) => {
            const won = Number(qWins[ev.id] || 0) > 0;
            const tr = resolveTrophySpec({ quickId: ev.id });
            return `
            <button type="button" class="lobby-row ${won ? 'is-won' : ''}" role="option" data-qsel="${esc(ev.id)}">
              <span class="lr-no">${pad2(i + 1)}</span>
              <span class="lr-name">
                <b>${esc(ev.title)}<span class="lr-trophy ${won ? 'is-won' : ''}" title="${esc(tr.title)}">${trophySVG(tr.id, { locked: !won, compact: true })}</span></b>
                <small>${esc(ev.kind)}</small>
              </span>
              <span class="lr-num">${ev.fieldSize}</span>
              <span class="lr-num">${money(eventFacts(ev).depth)} BB</span>
              <span class="lr-num buyin">$${money(ev.buyIn)}</span>
            </button>`;
          }).join('')}
        </div>
        <aside class="house-card lobby-card" aria-live="polite">
          <div class="lobby-art" aria-hidden="true">${QUICK_EVENTS.map(ev => `<i data-art="${esc(ev.id)}"></i>`).join('')}</div>
          <div class="hc-body" data-lobby-card></div>
        </aside>
      </div>`;
    const rows = [...el.querySelectorAll('[data-qsel]')];
    const start = id => {
      const ev = QUICK_EVENTS.find(x => x.id === id);
      if (ev) { sound?.play('button'); onStartQuick?.(ev); }
    };
    const pick = (id, { quiet = false } = {}) => {
      const ev = QUICK_EVENTS.find(x => x.id === id) || QUICK_EVENTS[0];
      lobbyPick = ev.id;
      rows.forEach(r => { const on = r.dataset.qsel === ev.id; r.classList.toggle('on', on); r.setAttribute('aria-selected', String(on)); });
      el.querySelectorAll('[data-art]').forEach(i => {
        const on = i.dataset.art === ev.id;
        if (on && !i.style.backgroundImage) i.style.backgroundImage = `url("assets/backdrops/${ev.art}.jpg")`;
        i.classList.toggle('on', on);
      });
      const f = eventFacts(ev);
      const tr = resolveTrophySpec({ quickId: ev.id });
      const winCount = Math.max(0, Math.floor(Number(qWins[ev.id]) || 0));
      const won = winCount > 0;
      el.querySelector('[data-lobby-card]').innerHTML = `
        <p class="hc-kind">${esc(ev.kind)}</p>
        <h3>${esc(ev.title)}</h3>
        <p class="hc-desc">${esc(ev.desc)}</p>
        <button type="button" class="hc-trophy ${won ? 'is-won' : ''}" data-q-trophy="${esc(ev.id)}" title="端详赛事奖杯">
          <span class="hct-svg">${trophySVG(tr.id, { locked: !won, compact: true })}</span>
          <span class="hct-copy">
            <small>冠军奖杯</small>
            <b>${esc(tr.title)}</b>
          </span>
          <em class="hct-state">${won ? (winCount > 1 ? `已夺冠 ×${winCount}` : '已入藏') : '待夺冠'}</em>
        </button>
        <dl class="hc-facts">
          <div><dt>买入</dt><dd>$${money(ev.buyIn)}</dd></div>
          <div><dt>起始筹码</dt><dd>${money(ev.startStack)}</dd></div>
          <div><dt>盲注</dt><dd>${f.blinds}</dd></div>
          <div><dt>升盲</dt><dd class="txt">${f.levels}</dd></div>
          <div><dt>奖励圈</dt><dd class="txt">${f.paid}</dd></div>
          <div><dt>荷官</dt><dd class="txt">${ev.dealerType === 'arm' ? '机械臂' : ev.dealerType === 'none' ? '自动发牌' : '现场荷官'}</dd></div>
          <div class="wide"><dt>过关</dt><dd class="txt">${esc(ev.passGoal?.label || '')}</dd></div>
        </dl>
        <button type="button" class="btn primary hc-go" data-qstart="${esc(ev.id)}">入座</button>`;
      el.querySelector('[data-qstart]').onclick = () => start(ev.id);
      el.querySelector('[data-q-trophy]')?.addEventListener('click', () => {
        sound?.play('chip');
        openTrophyInspector({ ...tr, won, count: winCount }, { sound });
      });
      if (!quiet) sound?.play('chip');
    };
    rows.forEach((r, i) => {
      r.addEventListener('click', () => { if (r.dataset.qsel !== lobbyPick) pick(r.dataset.qsel); });
      r.addEventListener('dblclick', () => start(r.dataset.qsel));
      r.addEventListener('keydown', e => {
        const step = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
        if (step) {
          e.preventDefault();
          const next = rows[(i + step + rows.length) % rows.length];
          next.focus();
          pick(next.dataset.qsel);
        } else if (e.key === 'Enter') { e.preventDefault(); start(r.dataset.qsel); }
      });
    });
    pick(lobbyPick, { quiet: true });
  }

  // ---------------------------------------------------------------- the thirty-six: a ladder and the spot
  function renderLadder(el) {
    const { total, clearedCount, perfectCount, frontierIndex } = egProg;
    const allCleared = clearedCount >= total;
    const isOpen = (p, idx) => idx <= frontierIndex || Boolean(solved[p.id]);
    const indexOf = id => ORDERED_ENDGAME_STAGES.findIndex(p => p.id === id);
    if (ladderPick === null || indexOf(ladderPick) < 0 || !isOpen(ORDERED_ENDGAME_STAGES[indexOf(ladderPick)], indexOf(ladderPick))) {
      ladderPick = ORDERED_ENDGAME_STAGES[allCleared ? 0 : frontierIndex]?.id || null;
    }
    const tiers = [1, 2, 3, 4, 5].map(lvl => ({ lvl, meta: PUZZLE_TIERS[lvl], list: ORDERED_ENDGAME_STAGES.map((p, idx) => ({ p, idx })).filter(x => puzzleLevel(x.p) === lvl) })).filter(t => t.list.length);

    el.innerHTML = `
      <div class="ladder">
        <div class="ladder-main">
          <div class="ladder-sum">
            <div><span class="ls-k">已通关</span><p><b>${clearedCount}</b><i>/ ${total}</i></p></div>
            <div><span class="ls-k">S 评级</span><p><b>${perfectCount}</b></p></div>
            <div class="ladder-bar" aria-hidden="true"><i style="width:${Math.round((clearedCount / Math.max(1, total)) * 100)}%"></i></div>
          </div>
          ${tiers.map(t => `
            <section class="ladder-tier">
              <h4>${t.meta.name}<small>${t.meta.code} · ${t.list.length} 关</small></h4>
              <div class="ladder-cells">
                ${t.list.map(({ p, idx }) => {
                  const done = solved[p.id];
                  const open = isOpen(p, idx);
                  const current = idx === frontierIndex && !allCleared;
                  const grade = done?.grade ? ` data-grade="${esc(done.grade)}"` : '';
                  return open
                    ? `<button type="button" class="lad-cell is-open ${current ? 'is-current' : ''}" data-puz-sel="${esc(p.id)}"${grade} aria-label="第 ${idx + 1} 关${done?.grade ? `，最高 ${esc(done.grade)}` : ''}">${pad2(idx + 1)}</button>`
                    : `<button type="button" class="lad-cell is-locked" disabled aria-label="第 ${idx + 1} 关，未解锁">${pad2(idx + 1)}</button>`;
                }).join('')}
              </div>
            </section>`).join('')}
        </div>
        <aside class="house-card ladder-card" data-ladder-card aria-live="polite"></aside>
      </div>`;

    const cells = [...el.querySelectorAll('[data-puz-sel]')];
    const play = id => {
      const p = ORDERED_ENDGAME_STAGES.find(x => x.id === id) || ALL_PUZZLES.find(x => x.id === id);
      if (!p) return;
      sound?.play('button');
      if (typeof onPlayPuzzle === 'function') onPlayPuzzle(p);
    };
    const pick = (id, { quiet = false } = {}) => {
      const idx = Math.max(0, indexOf(id));
      const p = ORDERED_ENDGAME_STAGES[idx];
      ladderPick = p.id;
      cells.forEach(c => c.classList.toggle('on', c.dataset.puzSel === p.id));
      const done = solved[p.id];
      const cleared = isEndgameStageCleared(done);
      const current = idx === frontierIndex && !allCleared;
      const spot = p.playableSpot || {};
      const hole = spot.heroCards || p.hole || [];
      const board = spot.board || p.board || [];
      const blinds = spot.blinds ? `${money(spot.blinds.sb)} / ${money(spot.blinds.bb)}` : '—';
      el.querySelector('[data-ladder-card]').innerHTML = `
        <div class="ladder-felt">
          <span class="lf-no">${pad2(idx + 1)} / ${total}</span>
          ${board.length ? `<div class="lf-board">${cards(board, 'sm')}</div>` : '<span class="lf-pre">翻前</span>'}
          <div class="lf-hole">${cards(hole, 'md')}</div>
        </div>
        <div class="hc-body">
          <p class="hc-kind">第 ${pad2(idx + 1)} 关 · ${PUZZLE_TIERS[puzzleLevel(p)].name}</p>
          <h3>${esc(p.title)}</h3>
          <dl class="hc-facts">
            <div><dt>盲注</dt><dd>${blinds}</dd></div>
            <div><dt>${cleared ? '赏金（已领）' : '通关赏金'}</dt><dd>$${money(p.reward || 0)}</dd></div>
            <div><dt>最高评级</dt><dd class="${done?.grade ? '' : 'txt'}">${done?.grade ? esc(done.grade) : '还没打'}</dd></div>
            <div><dt>过关线</dt><dd>A / S</dd></div>
          </dl>
          <button type="button" class="btn ${cleared ? 'secondary' : 'primary'} hc-go" ${current ? 'id="puzContinueBtn" ' : ''}data-puz-play="${esc(p.id)}">${cleared ? '重打' : done?.grade ? '再打' : '开始'}</button>
        </div>`;
      el.querySelector('[data-puz-play]').onclick = () => play(p.id);
      if (!quiet) sound?.play('chip');
    };
    cells.forEach(c => {
      c.addEventListener('click', () => { if (c.dataset.puzSel !== ladderPick) pick(c.dataset.puzSel); });
      c.addEventListener('dblclick', () => play(c.dataset.puzSel));
    });
    if (ladderPick) pick(ladderPick, { quiet: true });
  }

  // ---------------------------------------------------------------- the room: what you keep
  function renderRoom(el) {
    const { encountered, firstStageByCast } = collectEncounteredCast(career);
    // People you have met first, then everyone else in the order the story brings them in.
    const actOf = p => firstStageByCast.get(p.id)?.act || 9;
    const pros = Object.values(CAREER_CAST).filter(p => !['elenaTrap', 'marcusTrap'].includes(p.id))
      .map((p, i) => ({ p, i }))
      .sort((a, b) => (encountered.has(b.p.id) - encountered.has(a.p.id)) || (actOf(a.p) - actOf(b.p)) || (a.i - b.i))
      .map(x => x.p);
    const trophySummary = collectPlayerTrophies({ career, session });
    el.innerHTML = `
      <div class="room">
        <section class="room-sec">
          <header><h3>奖杯陈列</h3><span class="num">${trophySummary.totalWon} / ${4 + trophySummary.circuit.length + trophySummary.stageExtras.length}</span></header>
          <div id="vaultTrophyHall"></div>
        </section>
        <section class="room-sec">
          <header><h3>纪念筹码</h3></header>
          <div id="vaultMedalShelf"></div>
        </section>
        <section class="room-sec">
          <header>
            <h3>同桌过的人</h3><span class="num">${pros.filter(p => encountered.has(p.id)).length} / ${pros.length}</span>
            ${typeof onOpenCodex === 'function' ? '<button type="button" class="hub-link" id="vaultOpenCodex">翻开随身手记</button>' : ''}
          </header>
          <div class="cast-grid">
            ${pros.map(p => {
              if (!encountered.has(p.id)) {
                const firstSt = firstStageByCast.get(p.id);
                return `<div class="cast-card locked">
                  <div class="avatar locked" style="--tone:#46403a"><span class="mono">?</span></div>
                  <div><b>未遇见</b><small>${firstSt?.act ? `第 ${firstSt.act} 幕登场` : '还在路上'}</small></div>
                </div>`;
              }
              const ini = initials(p.name);
              return `<div class="cast-card">
                <div class="avatar ${ini.cjk ? 'cjk' : ''}" style="--tone:${esc(p.color || '#c8ab6e')}"><span class="mono">${esc(ini.text)}</span><canvas class="figure" data-fig="${esc(p.name)}" data-tone="${esc(p.color || '#c8ab6e')}"></canvas></div>
                <div><b>${esc(p.name)}</b><small>${esc(p.role || p.style || '')}</small></div>
              </div>`;
            }).join('')}
          </div>
        </section>
        <section class="room-sec credits-box">
          <header><h3>出处</h3></header>
          <p>《${BRAND.zh}》的概率教学与组合对照数据，按 Creative Commons Attribution 4.0 International（CC BY 4.0）注明来源；剧情与牌桌对话是虚构创作。献给每一个在深夜的灯光和筹码声里认真复盘、独自往前走的牌手。</p>
        </section>
      </div>`;
    renderTrophyHall(el.querySelector('#vaultTrophyHall'), { career, session, sound });
    renderChipShelf(el.querySelector('#vaultMedalShelf'), achSum, { limit: 14, sound, onOpenFullShowcase: () => onSubTab?.('medals') });
    el.querySelector('#vaultOpenCodex')?.addEventListener('click', () => {
      sound?.play('button');
      onOpenCodex?.('cast');
    });
  }
}
