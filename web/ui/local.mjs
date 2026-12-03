// Single-player controller: owns the saved session, Career Mode, Quick Tournaments,
// runs the bots with human pacing, waits for table animations before settling eliminations,
// and tells the views what changed.

import { createGame, createPlayableSpotGame, migrateGame, startHand, act, legalActions, botAction, resolveRunTwice, runTwiceConsent, showBluff as tableShowBluff, KPC_DEFAULT_STACK, heroTotalChips, squidUnit } from '../core/table.mjs';
import { BOSS_MODE_TARGET, FREE_VENUES, getFreeVenue } from '../core/free-venues.mjs';
import { PUZZLES } from '../core/puzzles.mjs';
import { EXTRA_PUZZLES } from '../core/story/extra-puzzles.mjs';

const ORDERED_ENDGAME_LIST = [...PUZZLES, ...EXTRA_PUZZLES]
  .map((p, origIdx) => ({ p, origIdx, diff: Math.max(1, Math.min(5, Math.round(Number(p?.difficulty) || 2))) }))
  .sort((a, b) => a.diff - b.diff || a.origIdx - b.origIdx)
  .map((x, idx) => ({ ...x.p, stageNumber: idx + 1 }));
const GRADE_RANK = { S: 4, A: 3, B: 2, C: 1 };
import { SEATS, tableRandom } from '../core/engine.mjs';
import { parseCard, shuffled } from '../core/cards.mjs';
import { CAREER_CAST, PROFILES, resolveStyle } from '../core/personalities.mjs';
import { thinkingPlan, createDecisionClock, humanTempo } from '../core/sizing.mjs';
import { createTournament, attachTournamentHooks, startTournamentHand, onTournamentHandComplete, liveGoalProgress, continueAfterGoal } from '../core/tournament.mjs';
import { createCareerState, prepareStageArrival, launchCareerStage, settleCareerStage, getStage } from '../core/career.mjs';
import { ensureAchievementState, evaluateHandAchievements, evaluateCareerAchievements, getAchievementSummary } from '../core/achievements.mjs';
import { emptyStats } from '../core/stats.mjs';
import { sleep } from './format.mjs';

function toCardInt(c) {
  if (Number.isInteger(c) && c >= 0 && c < 52) return c;
  const parsed = parseCard(c);
  return parsed >= 0 ? parsed : -1;
}

function inferPuzzleVillain(puzzle) {
  const haystack = `${puzzle?.spot || ''} ${puzzle?.title || ''}`;
  const castList = Object.values(CAREER_CAST).filter(c => !['elenaTrap', 'marcusTrap'].includes(c.id));
  for (const c of castList) {
    if (haystack.includes(c.name) || (c.id === 'llin' && /LLin_00/i.test(haystack)) || (c.id === 'ghostK' && /ghost_k/i.test(haystack))) {
      return c;
    }
  }
  const tpl = PROFILES[(Number(puzzle?.difficulty) || 1) % PROFILES.length];
  return { ...JSON.parse(JSON.stringify(tpl)), name: /UTG/i.test(haystack) ? 'UTG 紧凶' : /BTN|按钮/i.test(haystack) ? 'BTN 对手' : '桌上对手' };
}

function normalizePlayableSpotForHeroSeat0(spot) {
  if (!spot || !Number.isInteger(spot.heroSeat) || spot.heroSeat === 0) return spot;
  const shift = (SEATS - (spot.heroSeat % SEATS) + SEATS) % SEATS;
  const rot = s => (Number.isInteger(s) && s >= 0 ? (s + shift) % SEATS : s);
  return {
    ...spot,
    heroSeat: 0,
    buttonSeat: rot(spot.buttonSeat ?? 0),
    seats: Array.isArray(spot.seats) ? spot.seats.map(seatSpec => ({ ...seatSpec, seat: rot(seatSpec.seat) })) : spot.seats,
    priorActions: Array.isArray(spot.priorActions)
      ? spot.priorActions.map(a => (a && Number.isInteger(a.seat) && a.seat >= 0 ? { ...a, seat: rot(a.seat) } : a))
      : spot.priorActions,
  };
}

function buildEndgameGame(puzzle) {
  const spot = puzzle?.playableSpot || null;
  if (spot && Array.isArray(spot.heroCards) && spot.heroCards.length === 2) {
    const normalizedSpot = normalizePlayableSpotForHeroSeat0(spot);
    const eg = createPlayableSpotGame(normalizedSpot);
    const uidSuffix = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    eg.isEndgame = true;
    eg.endgameId = puzzle?.id || eg.endgameId || 'endgame';
    eg.sessionKey = `endgame-${eg.endgameId}-${uidSuffix}`;
    eg.handUid = `endgame-${eg.endgameId}-${uidSuffix}`;
    eg.onRunTwice = () => 'once';
    if (eg.players?.[0]) eg.players[0].name = '你';
    return eg;
  }

  const heroCards = (spot?.heroCards || puzzle?.hole || []).map(toCardInt).filter(c => c >= 0);
  const board = (spot?.board || puzzle?.board || []).map(toCardInt).filter(c => c >= 0);
  const street = spot?.street || (board.length === 0 ? 'preflop' : board.length === 3 ? 'flop' : board.length === 4 ? 'turn' : 'river');

  const unit = 10;
  const roundUnit = v => Math.max(0, Math.round((Number(v) || 0) / unit) * unit);
  const blindMatch = /(\d[\d,]*)\s*\/\s*(\d[\d,]*)/.exec(puzzle?.spot || '');
  const parsedSB = blindMatch ? Number(blindMatch[1].replace(/,/g, '')) : 0;
  const parsedBB = blindMatch ? Number(blindMatch[2].replace(/,/g, '')) : 0;
  const rawPot = spot?.pot ?? puzzle?.pot ?? 400;
  const rawToCall = spot?.toCall ?? puzzle?.toCall ?? 0;
  const bb = Math.max(20, roundUnit(spot?.blinds?.bb || spot?.bigBlind || spot?.bb || parsedBB || Math.max(100, rawToCall, Math.round(rawPot / 4))));
  const sb = Math.max(10, roundUnit(spot?.blinds?.sb || spot?.smallBlind || parsedSB || bb / 2));
  const toCall = roundUnit(rawToCall);
  const pot = Math.max(toCall, roundUnit(rawPot));
  const bbDepthMatch = /(\d+)\s*BB/i.exec(puzzle?.spot || '');
  const effectiveBB = spot?.effectiveBB || (bbDepthMatch ? Number(bbDepthMatch[1]) : 60);
  const defaultStack = Math.max(bb * effectiveBB, toCall + bb * 12, pot * 2);

  const eg = createGame({ heroName: '你' });
  eg.tournament = false;
  eg.isEndgame = true;
  eg.endgameId = puzzle?.id || 'endgame';
  eg.sessionKey = `endgame-${eg.endgameId}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  eg.tableLevel = puzzle?.difficulty >= 4 ? 'kpc-squid' : puzzle?.difficulty >= 2 ? 'advanced' : 'normal';
  eg.smallBlind = sb;
  eg.bigBlind = bb;
  eg.ante = roundUnit(spot?.blinds?.ante || spot?.ante || 0);
  eg.straddle = 0;
  eg.chipUnit = unit;
  eg.handNo = 1;
  eg.handUid = `endgame-${Date.now().toString(36)}`;
  eg.street = street;
  eg.board = [...board];
  eg.history = Array.isArray(spot?.priorActions) ? JSON.parse(JSON.stringify(spot.priorActions)) : [];
  eg.heroDecisions = [];
  eg.result = null;
  eg.notice = '';
  eg.actedAt = Array(SEATS).fill(null);
  eg.onRunTwice = () => 'once';

  const used = new Set([...heroCards, ...board]);
  if (Array.isArray(spot?.seats)) {
    for (const s of spot.seats) {
      if (Array.isArray(s?.hole)) {
        for (const c of s.hole) { const ci = toCardInt(c); if (ci >= 0) used.add(ci); }
      }
    }
  }
  let pool = [];
  for (let c = 0; c < 52; c++) if (!used.has(c)) pool.push(c);
  pool = shuffled(() => tableRandom(eg), pool);

  if (Array.isArray(spot?.seats) && spot.seats.length >= 2) {
    const heroSeatRaw = Number.isInteger(spot.heroSeat) ? spot.heroSeat : 0;
    const shift = (SEATS - heroSeatRaw) % SEATS;
    eg.button = ((Number.isInteger(spot.buttonSeat) ? spot.buttonSeat : 0) + shift) % SEATS;
    for (let i = 0; i < SEATS; i++) {
      eg.players[i] = { name: `空位 ${i}`, stack: 0, profile: { name: `空位 ${i}`, color: '#555' }, hole: [], folded: true, allIn: false, bet: 0, total: 0, lastAction: '', busted: true, out: true };
    }
    for (const s of spot.seats) {
      const idx = (s.seat + shift) % SEATS;
      const isHero = idx === 0;
      const hole = isHero
        ? heroCards
        : Array.isArray(s.hole) && s.hole.length === 2
          ? s.hole.map(toCardInt)
          : (!s.folded && !s.busted ? [pool.pop(), pool.pop()] : []);
      const stack = roundUnit(s.stack ?? defaultStack);
      const bet = roundUnit(s.bet ?? 0);
      const total = roundUnit(s.total ?? bet);
      const prof = s.profile || (s.castId && CAREER_CAST[s.castId]) || { name: s.name || '对手', color: '#8ab5b0', risk: 0.72, aggression: 0.8, looseness: 0.54 };
      eg.players[idx] = {
        name: isHero ? '你' : (s.name || prof.name || `对手 ${idx}`),
        stack,
        profile: isHero ? { name: 'Hero', color: '#e9c982' } : JSON.parse(JSON.stringify(prof)),
        hole,
        folded: Boolean(s.folded),
        allIn: Boolean(s.allIn),
        bet,
        total,
        lastAction: s.lastAction || '',
        busted: Boolean(s.busted),
        out: Boolean(s.out),
      };
    }
    const heroBet = eg.players[0].bet || 0;
    const maxBet = Math.max(toCall + heroBet, ...eg.players.map(p => p.bet || 0));
    eg.currentBet = maxBet;
    eg.minRaise = Math.max(bb, maxBet - heroBet);
    const sumTotal = eg.players.reduce((sum, p) => sum + (p.total || 0), 0);
    if (sumTotal < pot) {
      const deadSeat = eg.players.findIndex((p, i) => i > 0 && p.folded && !p.out);
      if (deadSeat > 0) eg.players[deadSeat].total += (pot - sumTotal);
      else eg.players[0].total += (pot - sumTotal);
    }
    eg.pot = eg.players.reduce((sum, p) => sum + (p.total || 0), 0);
  } else {
    const villainProf = inferPuzzleVillain(puzzle);
    const hasRaiseOpt = (puzzle?.options || []).some(o => /raise|bet|3bet|4bet|5bet|squeeze|shove|jam|allin|overbet|third|half|big|small|min|加注|全下|下注|超池|挤压|重注/i.test(`${o.id} ${o.label}`));
    const villainShoved = /全下|All-in/i.test(puzzle?.spot || '') && !hasRaiseOpt;
    const heroStack = defaultStack;
    const villainStack = villainShoved ? 0 : Math.max(bb * 20, defaultStack - toCall);

    for (let i = 0; i < SEATS; i++) {
      eg.players[i] = { name: `空位 ${i}`, stack: 0, profile: { name: `空位 ${i}`, color: '#555' }, hole: [], folded: true, allIn: false, bet: 0, total: 0, lastAction: '', busted: true, out: true };
    }
    eg.players[0] = {
      name: '你',
      stack: heroStack,
      profile: { name: 'Hero', color: '#e9c982' },
      hole: heroCards,
      folded: false,
      allIn: false,
      bet: 0,
      total: 0,
      lastAction: '',
      busted: false,
    };
    eg.players[4] = {
      name: villainProf.name || '对手',
      stack: villainStack,
      profile: JSON.parse(JSON.stringify(villainProf)),
      hole: [pool.pop(), pool.pop()],
      folded: false,
      allIn: villainShoved,
      bet: toCall,
      total: toCall,
      lastAction: toCall > 0 ? (villainShoved ? `全下 ${toCall}` : `下注 ${toCall}`) : '过牌',
      busted: false,
    };
    if (toCall === 0) {
      const halfPot = Math.floor(pot / 2 / unit) * unit;
      eg.players[0].total = halfPot;
      eg.players[4].total = pot - halfPot;
    } else if (pot > toCall) {
      eg.players[1] = {
        name: '盲注 / 弃牌位',
        stack: defaultStack,
        profile: { name: 'Folded', color: '#6b655c' },
        hole: [],
        folded: true,
        allIn: false,
        bet: 0,
        total: pot - toCall,
        lastAction: '弃牌',
        busted: false,
      };
    }
    eg.button = street === 'preflop' && toCall > 0 ? 4 : 0;
    eg.currentBet = toCall;
    eg.minRaise = Math.max(bb, toCall);
    eg.pot = eg.players.reduce((sum, p) => sum + p.total, 0);
  }

  const liveSeats = eg.players.flatMap((p, i) => (!p.busted && !p.out) ? [i] : []);
  eg.smallBlindSeat = liveSeats[0] ?? 0;
  eg.bigBlindSeat = liveSeats[1] ?? liveSeats[0] ?? 0;
  eg.straddleSeat = -1;
  eg.actor = 0;
  eg.pending = [0];
  eg.startingStacks = eg.players.map(p => p.stack + p.total);
  eg.stats = Array.from({ length: SEATS }, emptyStats);
  eg.deck = pool;
  return eg;
}

function matchGradeRuleToOption(puzzle, grade, gradeSpec, actionType, amount, isAllIn, legal) {
  const opts = puzzle?.options || [];
  const canon = actionType === 'bet' ? 'raise' : actionType === 'shove' ? 'allin' : actionType;
  const optMatchesAction = (o) => {
    const hay = `${o.id} ${o.label}`;
    if (canon === 'fold') return /\bfold\b|弃牌/i.test(hay);
    if (canon === 'check') return /\bcheck\b|过牌/i.test(hay);
    if (canon === 'call') return /\b(call|flat)\b|跟注|平跟|冷跟|抓诈|防守/i.test(hay);
    if (isAllIn) return /shove|jam|allin|全下|All-in/i.test(hay);
    return /(raise|bet|3bet|4bet|5bet|squeeze|overbet|third|half|big|small|min|block|iso|xraise)/i.test(o.id)
      || /(加注|下注|超池|挤压|重注|小注|大注|半池)/i.test(o.label);
  };
  const sameGradeOpts = opts.filter(o => o.grade === grade);
  const exactOpt = sameGradeOpts.find(optMatchesAction) || null;
  const fallbackGradeOpt = exactOpt || sameGradeOpts[0] || null;

  const formatAmt = n => (Number.isFinite(Number(n)) ? Number(n).toLocaleString('en-US') : '');
  let label = exactOpt ? exactOpt.label : '';
  if (!label) {
    if (canon === 'fold') label = '弃牌';
    else if (canon === 'check') label = '过牌';
    else if (canon === 'call') label = legal?.toCall > 0 ? `跟注 ${formatAmt(legal.toCall)}` : '跟注';
    else if (isAllIn) label = amount > 0 ? `全下 ${formatAmt(amount)}` : '全下';
    else label = amount > 0 ? `加注到 ${formatAmt(amount)}` : '加注';
  }

  return {
    id: exactOpt?.id || `${grade.toLowerCase()}-${isAllIn ? 'allin' : canon}`,
    label,
    grade,
    ev: gradeSpec?.evDelta || fallbackGradeOpt?.ev || '0.0 BB',
    note: gradeSpec?.note || fallbackGradeOpt?.note || '',
  };
}

function matchEndgameOption(puzzle, type, amount, legal, game) {
  const opts = puzzle?.options || [];
  const resolvedLegal = legal || (game ? legalActions(game) : { canRaise: false, maxRaiseTo: 0, toCall: 0 });
  const canonType = type === 'bet' ? 'raise' : type === 'shove' ? 'allin' : type;
  const numAmt = Number(amount) || 0;
  const isAllIn = canonType === 'allin' || (canonType === 'raise' && (resolvedLegal.maxRaiseTo || 0) > 0 && numAmt >= resolvedLegal.maxRaiseTo);

  const spotGrades = puzzle?.playableSpot?.grades;
  if (spotGrades && typeof spotGrades === 'object') {
    const gradeOrder = ['S', 'A', 'B', 'C'];
    const hasLetterKeys = gradeOrder.some(gr => spotGrades[gr] && Array.isArray(spotGrades[gr].actions));
    if (hasLetterKeys) {
      if (isAllIn) {
        for (const gr of gradeOrder) {
          const spec = spotGrades[gr];
          const actions = Array.isArray(spec?.actions) ? spec.actions : [];
          if (actions.some(r => r && (r.type === 'allin' || r.type === 'shove'))) {
            return matchGradeRuleToOption(puzzle, gr, spec, canonType, numAmt, true, resolvedLegal);
          }
        }
      }

      const matchType = isAllIn ? 'raise' : canonType;
      for (const gr of gradeOrder) {
        const spec = spotGrades[gr];
        const actions = Array.isArray(spec?.actions) ? spec.actions : [];
        const hit = actions.find(r => {
          if (!r) return false;
          const rType = r.type === 'bet' ? 'raise' : r.type === 'shove' ? 'allin' : r.type;
          if (rType !== matchType) return false;
          if (rType === 'raise') {
            if (r.min != null && numAmt < r.min) return false;
            if (r.max != null && numAmt > r.max) return false;
          }
          return true;
        });
        if (hit) {
          return matchGradeRuleToOption(puzzle, gr, spec, canonType, numAmt, isAllIn, resolvedLegal);
        }
      }

      if (canonType === 'raise' || canonType === 'allin') {
        let bestRule = null;
        let bestDist = Infinity;
        for (const gr of gradeOrder) {
          const spec = spotGrades[gr];
          const actions = Array.isArray(spec?.actions) ? spec.actions : [];
          for (const r of actions) {
            if (!r) continue;
            const rType = r.type === 'bet' ? 'raise' : r.type === 'shove' ? 'allin' : r.type;
            let dist = Infinity;
            if (rType === 'allin') {
              const target = (resolvedLegal.maxRaiseTo || 0) > 0 ? resolvedLegal.maxRaiseTo : numAmt;
              dist = Math.abs(numAmt - target);
            } else if (rType === 'raise') {
              const lo = r.min != null ? r.min : 0;
              const hi = r.max != null ? r.max : Infinity;
              dist = numAmt < lo ? lo - numAmt : numAmt > hi ? numAmt - hi : 0;
            }
            if (dist < bestDist) {
              bestDist = dist;
              bestRule = { gr, spec };
            }
          }
        }
        if (bestRule) {
          return matchGradeRuleToOption(puzzle, bestRule.gr, bestRule.spec, canonType, numAmt, isAllIn, resolvedLegal);
        }
      }
    } else {
      const key = isAllIn && spotGrades.allin ? 'allin'
        : isAllIn && spotGrades.shove ? 'shove'
        : spotGrades[canonType] ? canonType
        : null;
      if (key && spotGrades[key]) {
        const target = spotGrades[key];
        const targetId = typeof target === 'string' ? target : target.id;
        const found = opts.find(o => o.id === targetId || o.grade === target);
        if (found) return found;
        if (typeof target === 'object' && target.grade) return target;
      }
    }
  }

  if (!opts.length) return { id: canonType, label: canonType, grade: 'A', ev: '0.0 BB', note: '' };

  if (canonType === 'fold') {
    return opts.find(o => /\bfold\b|弃牌/i.test(`${o.id} ${o.label}`)) || opts[0];
  }
  if (canonType === 'check') {
    return opts.find(o => /\bcheck\b|过牌/i.test(`${o.id} ${o.label}`))
      || opts.find(o => /\bcall\b|跟注|防守/i.test(`${o.id} ${o.label}`))
      || opts[0];
  }
  if (canonType === 'call') {
    return opts.find(o => /\b(call|flat)\b|跟注|平跟|冷跟|抓诈|防守/i.test(`${o.id} ${o.label}`)) || opts[0];
  }

  // raise / bet / allin
  const raiseOpts = opts.filter(o => /(raise|bet|3bet|4bet|5bet|squeeze|shove|jam|allin|overbet|third|half|big|small|min)/i.test(o.id) || /(加注|全下|下注|超池|挤压|重注|小注|大注|半池|All-in)/i.test(o.label));
  if (!raiseOpts.length) return opts[0];
  if (isAllIn) {
    const allInOpt = raiseOpts.find(o => /shove|jam|allin|全下|All-in/i.test(`${o.id} ${o.label}`));
    if (allInOpt) return allInOpt;
  }
  if (raiseOpts.length === 1) return raiseOpts[0];

  const potNow = Math.max(1, game?.pot || puzzle?.pot || 100);
  const ratio = numAmt / potNow;
  let best = raiseOpts[0];
  let bestDiff = Infinity;
  for (const o of raiseOpts) {
    const lbl = `${o.id} ${o.label}`;
    let targetAmt = null;
    if (/shove|jam|allin|全下|All-in/i.test(lbl)) targetAmt = resolvedLegal.maxRaiseTo;
    else if (/overbet|超池|130%|150%|double|2×/i.test(lbl)) targetAmt = potNow * 1.3;
    else if (/big|重注|80%/i.test(lbl)) targetAmt = potNow * 0.8;
    else if (/pot|满池/i.test(lbl)) targetAmt = potNow;
    else if (/half|半池|50%/i.test(lbl)) targetAmt = potNow * 0.5;
    else if (/third|33%|小注|1\/3/i.test(lbl)) targetAmt = potNow * 0.33;
    else {
      const mNum = /(\d[\d,]{2,})/.exec(o.label);
      if (mNum) targetAmt = Number(mNum[1].replace(/,/g, ''));
    }
    const diff = targetAmt !== null ? Math.abs(numAmt - targetAmt) : Math.abs(ratio - 0.65) * potNow;
    if (diff < bestDiff) { bestDiff = diff; best = o; }
  }
  return best;
}

const STORE = 'river-lab-v3';
const LEGACY_STORE = 'river-lab-v2';
const MAX_HANDS = 60;

export const DEFAULT_SETTINGS = {
  sound: true, volume: 0.7, music: true, musicVolume: 0.48, voiceover: true, voiceVolume: 0.85,
  speed: 'normal', animations: true, fourColor: false, rail: true, autoReview: true, autoNext: false,
  kpcBuyIn: KPC_DEFAULT_STACK, rangeEquity: false,
  cashDifficulty: 'normal', freeVenue: 'commerce_deepstack',
};
const SPEED = { normal: 1, fast: 0.5, turbo: 0.25 };

function freshSession() {
  const career = createCareerState();
  prepareStageArrival(career, '1-1');
  ensureAchievementState(career);
  const game = createGame();
  return {
    version: 3, id: Date.now().toString(36), game, hands: [],
    stats: { hands: 0, net: 0, bbWon: 0, answered: 0, correct: 0 },
    answered: {}, settings: { ...DEFAULT_SETTINGS }, squidMode: false, humanize: true,
    freeBankroll: heroTotalChips(game),
    career,
  };
}

function ensureCareer(s) {
  if (!s.career || typeof s.career !== 'object' || !s.career.currentStageId) {
    s.career = createCareerState();
    prepareStageArrival(s.career, '1-1');
  } else {
    const base = createCareerState();
    s.career = {
      ...base,
      ...s.career,
      axes: { ...base.axes, ...(s.career.axes || {}) },
      scenes: { ...base.scenes, ...(s.career.scenes || {}) },
      sideState: { ...base.sideState, ...(s.career.sideState || {}) },
      chatLog: { ...(base.chatLog || {}), ...(s.career.chatLog || {}) },
      reviewedHands: { ...(base.reviewedHands || {}), ...(s.career.reviewedHands || {}) },
    };
  }
  ensureAchievementState(s.career);
}

function trackTournamentShortStack(tour, game) {
  if (!tour || !game || tour.format === 'collusion') return;
  const hero = game.players?.[0];
  const bb = Math.max(1, Number(game.bigBlind) || 20);
  const stack = Number(hero?.stack);
  if (Number.isFinite(stack) && stack > 0 && stack <= bb * 12) {
    tour._shortStackSurvived = true;
    tour.achShortStackSeen = true;
    const curBB = stack / bb;
    tour.achMinHeroBB = Number.isFinite(tour.achMinHeroBB) ? Math.min(tour.achMinHeroBB, curBB) : curBB;
  }
}

function mergeUnlockedLists(...lists) {
  const seen = new Set();
  const out = [];
  for (const list of lists) {
    if (!Array.isArray(list)) continue;
    for (const item of list) {
      const id = item?.achievement?.id || item?.id;
      if (!id || seen.has(id)) continue;
      seen.add(id);
      out.push(item);
    }
  }
  return out;
}

function isPlayableTournament(t) {
  if (!t || t.status !== 'playing') return false;
  const hero = t.game?.players?.[0];
  if (hero && hero.stack <= 0 && (t.game?.street === 'complete' || hero.busted)) {
    if (t.game?.street === 'complete' && t.game?.result && !t.game.result.tournamentProcessed) return true;
    return false;
  }
  return true;
}

function serializeTournament(t) {
  if (!isPlayableTournament(t)) return null;
  const copy = JSON.parse(JSON.stringify(t));
  if (copy.game) delete copy.game.tableStates;
  return copy;
}

function loadSession(storage) {
  let s = null;
  try { s = JSON.parse(storage.getItem(STORE)); } catch { s = null; }
  if (!s?.game?.players) {
    let old = null;
    try { old = JSON.parse(storage.getItem(LEGACY_STORE)); } catch { old = null; }
    if (old?.game?.players) {
      s = {
        version: 3, id: old.id || Date.now().toString(36), game: old.game, hands: Array.isArray(old.hands) ? old.hands : [],
        stats: { hands: old.stats?.hands || 0, net: old.stats?.net || 0, bbWon: 0, answered: old.stats?.answered || 0, correct: old.stats?.correct || 0 },
        answered: old.answered || {}, settings: { ...DEFAULT_SETTINGS, speed: old.fastMode ? 'fast' : 'normal' },
        squidMode: !!old.squidMode, humanize: old.humanize !== false, lessonSeen: old.lessonSeen, migratedFrom: 'v36',
      };
    }
  }
  if (!s?.game?.players) s = freshSession();
  const rawSettings = s.settings || {};
  const inferredDiff = ['rookie', 'normal', 'advanced', 'master'].includes(rawSettings.cashDifficulty)
    ? rawSettings.cashDifficulty
    : (['rookie', 'normal', 'advanced', 'master'].includes(s.game?.tableLevel)
      ? s.game.tableLevel
      : (s.game?.tableLevel === 'kpc-squid' ? 'master' : 'normal'));
  s.settings = {
    ...DEFAULT_SETTINGS,
    ...rawSettings,
    cashDifficulty: inferredDiff,
    freeVenue: getFreeVenue(rawSettings.freeVenue || s.game?.freeVenue || (s.game?.tableLevel === 'kpc-squid' ? 'jeju_gpc_squid' : DEFAULT_SETTINGS.freeVenue)).id,
  };
  s.stats = { hands: 0, net: 0, bbWon: 0, answered: 0, correct: 0, ...(s.stats || {}) };
  ensureCareer(s);
  for (const h of s.hands) if (h.ai?.status === 'pending') h.ai = { status: 'idle' };
  migrateGame(s.game);
  if (Number.isFinite(s.freeBankroll) && s.freeBankroll >= 0 && s.game.street === 'complete') {
    s.game.players[0].stack = s.freeBankroll;
  } else {
    s.freeBankroll = heroTotalChips(s.game);
  }
  // Silent retrospective backfill for existing saves (no toast emitted on boot)
  try { evaluateCareerAchievements(s); } catch { /* ignore backfill error */ }
  return s;
}

export function createLocalController({ storage = globalThis.localStorage, view, onToast, isPaused = () => false } = {}) {
  let session = loadSession(storage);
  const listeners = new Set();
  let thinking = null, botToken = 0, running = false, clock = null, clockKey = '';
  let activeMode = isPlayableTournament(session.savedTournament) ? (session.activeMode || 'career') : 'cash';
  let activeTournament = isPlayableTournament(session.savedTournament) ? session.savedTournament : null;
  let pausedCareerTournament = isPlayableTournament(session.pausedCareerTournament) ? session.pausedCareerTournament : null;
  let activeCareerStage = activeTournament && activeMode === 'career'
    ? getStage(session.activeCareerStageId || activeTournament.id || session.career.currentStageId)
    : null;
  if (activeTournament?.game) migrateGame(activeTournament.game);
  if (pausedCareerTournament?.game) migrateGame(pausedCareerTournament.game);
  let lastStageSummary = null;

  // Endgame challenge state
  let activeEndgame = null;
  let activeEndgameGame = null;
  let endgameResult = null;
  let endgameDecisionTaken = null;

  // Beat timer registry
  const beatTimers = new Set();
  const beatResolvers = new Set();
  function scheduleBeat(ms, fn) {
    let id = 0;
    const cancel = () => {
      if (id) { clearTimeout(id); beatTimers.delete(id); id = 0; }
    };
    id = setTimeout(() => {
      beatTimers.delete(id);
      id = 0;
      fn?.();
    }, Math.max(0, Number(ms) || 0));
    beatTimers.add(id);
    return cancel;
  }
  function waitBeat(ms) {
    return new Promise(resolve => {
      let settled = false;
      const finish = (ok) => {
        if (settled) return;
        settled = true;
        beatResolvers.delete(cancelResolver);
        resolve(ok);
      };
      const cancelTimer = scheduleBeat(ms, () => finish(true));
      const cancelResolver = () => { cancelTimer(); finish(false); };
      beatResolvers.add(cancelResolver);
    });
  }
  function clearBeatTimers() {
    for (const id of beatTimers) clearTimeout(id);
    beatTimers.clear();
    for (const fn of [...beatResolvers]) fn();
    beatResolvers.clear();
  }

  const g = () => (activeMode === 'endgame' && activeEndgameGame
    ? activeEndgameGame
    : activeTournament ? activeTournament.game : session.game);

  const hooks = {};

  function isTutorialActiveNow() {
    if (activeMode !== 'career' || !activeTournament) return false;
    if (!Array.isArray(activeTournament.scriptedHands) || !activeTournament.scriptedHands.length) return false;
    const sid = activeCareerStage?.id || activeTournament.id || '';
    const stageSkipped = Boolean(session.career?.tutSkipped?.[sid])
      || (sid === '1-1' && Boolean(session.career?.tutorialSkipped));
    if (stageSkipped || activeTournament.tutorialSkipped || activeTournament.tutorialCompleted) return false;
    const game = g();
    if (!game) return false;
    const total = Array.isArray(activeTournament.scriptedHands) ? activeTournament.scriptedHands.length : 0;
    return Boolean(game.activeScriptedHand || (total > 0 && game.handNo >= 1 && game.handNo <= total));
  }

  function computeTutorialHint(game) {
    if (!isTutorialActiveNow() || !game || game.street === 'complete') return null;
    const total = Math.max(1, activeTournament?.scriptedHands?.length || 3);
    const spec = game.activeScriptedHand || activeTournament?.scriptedHands?.[Math.max(0, game.handNo - 1)] || null;
    const stepNo = (typeof spec?.index === 'number' ? spec.index + 1 : Math.min(total, game.handNo));
    const tier = spec?.tier || (activeCareerStage?.id === '1-2' ? 'advanced' : 'beginner');
    const badge = `${tier === 'advanced' ? '进阶教学' : '新手教学'} ${stepNo}/${total}`;
    const coachBeats = Array.isArray(spec?.coachBeats) ? spec.coachBeats : [];
    const base = {
      handNo: game.handNo,
      stepNo,
      total,
      tier,
      topic: spec?.topic || null,
      lessonTitle: spec?.lessonTitle || badge,
      conceptTag: spec?.conceptTag || '',
      quiz: spec?.microQuiz || null,
      postHandReveal: spec?.postHandReveal || '',
      badge,
      coachBeats,
      recommendAct: null,
      recommendPreset: null,
      dockCue: '',
    };

    if (game.actor !== 0 || ['complete', 'runout'].includes(game.street)) {
      return {
        ...base,
        note: coachBeats[0] || (tier === 'advanced' ? '观察前位动作与筹码深度，轮到你时对照方格本决策。' : '先观察对手动作，轮到你说话时 Danny 会在身旁提示。'),
      };
    }

    const legal = legalActions(game);
    const topic = spec?.topic || '';
    const street = game.street;
    const bLen = game.board?.length || 0;

    if (topic === 'top_pair_value') {
      if (street === 'preflop') {
        return {
          ...base,
          recommendAct: legal.canRaise ? 'raise' : (legal.toCall > 0 ? 'call' : 'check'),
          recommendPreset: '2.5BB',
          dockCue: '建议：庄位加注 2.5BB 拿主动权',
          note: coachBeats[1] || coachBeats[0],
        };
      }
      const beatIdx = street === 'flop' ? 2 : street === 'turn' ? 3 : 4;
      return {
        ...base,
        recommendAct: legal.canRaise && legal.toCall === 0 ? 'raise' : (legal.toCall > 0 ? 'call' : 'check'),
        recommendPreset: '½',
        dockCue: street === 'river' ? '建议：河牌 ½ 池薄价值收尾' : '建议：½ 池持续打顶对价值',
        note: coachBeats[beatIdx] || coachBeats[2] || coachBeats[0],
      };
    }

    if (topic === 'flush_beats_straight') {
      if (street === 'preflop') {
        return {
          ...base,
          recommendAct: legal.toCall > 0 ? 'call' : 'check',
          dockCue: '建议：便宜跟进看翻牌',
          note: coachBeats[0],
        };
      }
      if (bLen === 3) {
        return {
          ...base,
          recommendAct: legal.toCall > 0 ? 'call' : 'check',
          openCodex: true,
          dockCue: legal.toCall > 0 ? '建议：9 张红桃听牌 · 便宜跟注买花' : '建议：先过牌免费看转牌或跟小注',
          note: coachBeats[1] || coachBeats[0],
        };
      }
      return {
        ...base,
        recommendAct: legal.canRaise ? 'raise' : (legal.toCall > 0 ? 'call' : 'check'),
        recommendPreset: bLen >= 5 ? '¾' : '½',
        openCodex: true,
        dockCue: bLen >= 5 ? '建议：同花＞顺子 · 打 ¾ 池收满价值' : '建议：成同花了！下注 ½ 池收价值',
        note: bLen >= 5 ? (coachBeats[3] || coachBeats[2]) : (coachBeats[2] || coachBeats[0]),
      };
    }

    if (topic === 'trash_fold') {
      return {
        ...base,
        recommendAct: legal.toCall > 0 ? 'fold' : 'check',
        dockCue: legal.toCall > 0 ? '建议：7-2o 果断弃牌保本金' : '建议：免费过牌看翻牌',
        note: (legal.toCall > 0 ? (coachBeats[1] || coachBeats[2]) : coachBeats[0]),
      };
    }

    if (topic === 'open_range_btn') {
      if (street === 'preflop') {
        return {
          ...base,
          recommendAct: legal.canRaise && legal.toCall <= game.bigBlind ? 'raise' : (legal.toCall > 0 ? 'call' : 'check'),
          recommendPreset: '2.5BB',
          dockCue: '建议：BTN 宽范围开池 2.5BB',
          note: coachBeats[1] || coachBeats[0],
        };
      }
      const preset = street === 'flop' ? '⅓' : street === 'turn' ? '¾' : '½';
      const beatIdx = street === 'flop' ? 2 : street === 'turn' ? 3 : 4;
      const cue = street === 'flop'
        ? '建议：干燥 K 高面 · ⅓ 池小尺度 C-Bet'
        : street === 'turn'
          ? '建议：空白转牌 · 放大 ¾ 池剥削粘池对手'
          : '建议：河牌对手范围封顶 · ½ 池薄价值';
      return {
        ...base,
        recommendAct: legal.canRaise && legal.toCall === 0 ? 'raise' : (legal.toCall > 0 ? 'call' : 'check'),
        recommendPreset: preset,
        dockCue: cue,
        note: coachBeats[beatIdx] || coachBeats[2] || coachBeats[0],
      };
    }

    if (topic === 'defend_bb_range') {
      if (street === 'preflop') {
        return {
          ...base,
          recommendAct: legal.toCall > 0 ? 'call' : 'check',
          dockCue: '建议：赔率门槛 ~31% ＜ 胜率 41% · 跟注防守',
          note: coachBeats[1] || coachBeats[0],
        };
      }
      const beatIdx = street === 'flop' ? 2 : street === 'turn' ? 3 : 4;
      const cue = street === 'flop'
        ? (legal.toCall > 0 ? '建议：顶对 9 稳健跟注控池（XC）' : '建议：无位置别驴打 · 先过牌控池')
        : street === 'turn'
          ? (legal.toCall > 0 ? '建议：14 张 Outs (≈28%) · 稳跟看河牌' : '建议：先过牌观察按钮第二枪')
          : (legal.toCall > 0 ? '建议：听牌全失 · 稳健抓鸡跟注' : '建议：过牌摊牌或控制底池');
      return {
        ...base,
        recommendAct: legal.toCall > 0 ? 'call' : 'check',
        dockCue: cue,
        note: coachBeats[beatIdx] || coachBeats[2] || coachBeats[0],
      };
    }

    if (topic === 'dominated_fold') {
      if (street === 'preflop') {
        return {
          ...base,
          recommendAct: legal.toCall > 0 ? 'fold' : 'check',
          dockCue: '建议：对抗 UTG 11% 范围防支配 · 果断弃牌',
          note: coachBeats[1] || coachBeats[0],
        };
      }
      return {
        ...base,
        recommendAct: legal.toCall > game.bigBlind * 4 ? 'fold' : (legal.toCall > 0 ? 'call' : 'check'),
        dockCue: '警示：顶对小踢脚撞 UTG 强范围，切忌盲目全下',
        note: coachBeats[3] || coachBeats[2] || coachBeats[0],
      };
    }

    return {
      ...base,
      recommendAct: legal.toCall > game.bigBlind * 4 ? 'fold' : (legal.toCall > 0 ? 'call' : 'check'),
      dockCue: '稳健观察牌面与赔率决策',
      note: coachBeats[0] || '观察桌面公共牌与对手下注尺度，稳健决策。',
    };
  }

  function attach() {
    const game = g();
    if (activeMode === 'endgame' && activeEndgameGame) {
      activeEndgameGame.onRunTwice = () => 'once';
      return;
    }
    if (activeTournament) {
      attachTournamentHooks(activeTournament);
      return;
    }
    game.freeMode = true;
    game.sessionKey = session.id;
    game.cashDifficulty = ['rookie', 'normal', 'advanced', 'master'].includes(session.settings.cashDifficulty)
      ? session.settings.cashDifficulty
      : 'normal';
    game.freeVenue = getFreeVenue(session.settings.freeVenue).id;
    game.squidMode = !!session.squidMode;
    game.kpcTable = false;
    game.humanize = session.humanize !== false;
    game.kpcBuyIn = session.settings.kpcBuyIn || KPC_DEFAULT_STACK;
    game.onRunTwice = gg => gg.players[0].folded ? 'once' : 'ask';
  }
  attach();

  function syncSquid() {
    if (!activeTournament && activeMode !== 'endgame' && session.squidMode && !g().squidMode) {
      session.squidMode = false;
    }
  }

  let saveTimer = 0;
  const isBrowserStorage = typeof globalThis.localStorage !== 'undefined' && storage === globalThis.localStorage;

  function flushSave() {
    if (saveTimer) {
      clearTimeout(saveTimer);
      saveTimer = 0;
    }
    session.freeBankroll = heroTotalChips(session.game);
    if (activeMode === 'endgame') {
      session.activeMode = pausedCareerTournament ? 'career' : 'cash';
      session.activeCareerStageId = pausedCareerTournament ? pausedCareerTournament.id : null;
      session.savedTournament = pausedCareerTournament;
      session.pausedCareerTournament = pausedCareerTournament;
    } else {
      const playable = isPlayableTournament(activeTournament);
      const serialized = playable ? serializeTournament(activeTournament) : null;
      session.activeMode = playable ? activeMode : 'cash';
      session.activeCareerStageId = playable && activeCareerStage ? activeCareerStage.id : null;
      session.savedTournament = serialized;
      if (activeMode === 'career' && playable) {
        pausedCareerTournament = serialized;
      } else if (activeMode === 'career' && activeTournament && !playable) {
        pausedCareerTournament = null;
      } else if (pausedCareerTournament && (!isPlayableTournament(pausedCareerTournament) || pausedCareerTournament.id !== session.career.currentStageId)) {
        pausedCareerTournament = null;
      }
      session.pausedCareerTournament = pausedCareerTournament;
    }
    try { storage.setItem(STORE, JSON.stringify(session)); }
    catch {
      onToast?.('浏览器存储空间不足，较早的牌谱可能无法保存。');
      session.hands = session.hands.slice(0, 20);
      try { storage.setItem(STORE, JSON.stringify(session)); } catch { /* ignore */ }
    }
  }

  function save({ defer = false } = {}) {
    if (!defer || !isBrowserStorage) {
      flushSave();
      return;
    }
    if (!saveTimer) {
      saveTimer = setTimeout(flushSave, 350);
    }
  }

  function snapshot() {
    const game = g();
    const freeChips = heroTotalChips(session.game);
    return {
      mode: 'local',
      activeMode,
      tournament: activeTournament,
      careerStage: activeCareerStage,
      career: session.career,
      goalProgress: activeTournament ? liveGoalProgress?.(activeTournament) : null,
      lastStageSummary,
      endgame: activeEndgame,
      endgameResult,
      tutorialActive: isTutorialActiveNow(),
      tutorialHint: computeTutorialHint(game),
      game,
      freeBankroll: freeChips,
      canBossMode: freeChips < BOSS_MODE_TARGET,
      bossModeTarget: BOSS_MODE_TARGET,
      freeVenue: getFreeVenue(session.settings.freeVenue),
      freeVenues: FREE_VENUES,
      cashDifficulty: session.settings.cashDifficulty || 'normal',
      squidMode: !!session.squidMode,
      heroSeat: 0,
      thinking,
      session,
      heroTurn: game.actor === 0 && !['complete', 'runout'].includes(game.street),
      canNext: game.street === 'complete' || game.handNo === 0,
      isHost: true,
    };
  }
  function emit() { const s = snapshot(); for (const fn of listeners) fn(s); }

  function syncClock() {
    const game = g();
    const key = game.actor === 0 && game.street !== 'complete' ? `${game.sessionKey || session.id}-${game.handNo}-${game.history.length}` : '';
    if (key !== clockKey) { clockKey = key; clock = key ? createDecisionClock() : null; }
    const visible = typeof document === 'undefined' || (document.visibilityState === 'visible' && document.hasFocus());
    clock?.setActive(visible, performance.now());
  }
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', () => {
      syncClock();
      if (document.hidden && saveTimer) flushSave();
    });
    window.addEventListener('focus', syncClock); window.addEventListener('blur', syncClock);
    window.addEventListener('pagehide', () => { if (saveTimer) flushSave(); });
  }

  // ------------------------------------------------------------ bots & post-animation settlement
  async function waitWhilePaused(token) {
    while (token === botToken && isPaused?.()) {
      await sleep(110);
    }
    return token === botToken;
  }

  async function runBots() {
    if (running) return;
    running = true;
    const token = ++botToken;
    try {
      for (let guard = 0; guard < 200; guard++) {
        if (!await waitWhilePaused(token)) return;
        const game = g();
        if (token !== botToken || game.street === 'complete' || game.street === 'runout' || game.actor <= 0) break;
        await view?.idle();
        if (!await waitWhilePaused(token)) return;
        if (token !== botToken || game.actor <= 0 || ['complete', 'runout'].includes(game.street)) break;
        const seat = game.actor, handNo = game.handNo, len = game.history.length;
        const legal = legalActions(game);
        let action;
        try { action = botAction(game); } catch (e) { console.error(e); action = { type: legal.canCheck ? 'check' : 'fold' }; }
        const plan = thinkingPlan(game, legal);
        const style = resolveStyle(game.players[seat].profile);
        let delay = plan.delayMs * (style.tempo || 1) * humanTempo(game, legal, action);
        if (session.humanize !== false) {
          const r = Math.random();
          if (r < 0.14 && legal.toCall > game.bigBlind * 4 && action.type !== 'fold') { delay *= 1.8; plan.stages.push({ atMs: delay * 0.55, label: '长考' }); }
          else if (r < 0.3) delay *= 0.7;
          else delay *= 0.85 + Math.random() * 0.35;
        }
        const fastTest = session.settings.animations === false && session.settings.speed === 'turbo';
        const factor = fastTest ? 0.04 : (SPEED[session.settings.speed] ?? 1);
        const pollWait = fastTest ? 16 : 90;
        thinking = { seat, label: plan.stages[0].label, startedAt: Date.now() };
        emit();
        let activeMs = 0;
        let lastTick = performance.now();
        while (activeMs < delay * factor) {
          if (token !== botToken) return;
          if (isPaused?.()) {
            await sleep(110);
            if (token !== botToken) return;
            lastTick = performance.now();
            continue;
          }
          const now = performance.now();
          activeMs += Math.max(0, now - lastTick);
          lastTick = now;
          const elapsed = activeMs / factor;
          const stage = plan.stages.filter(s => s.atMs <= elapsed).at(-1);
          if (stage && (!thinking || stage.label !== thinking.label)) {
            thinking = { seat, label: stage.label, startedAt: thinking?.startedAt || Date.now() };
            emit();
          }
          await sleep(pollWait);
        }
        if (!await waitWhilePaused(token)) return;
        if (token !== botToken || g() !== game || game.actor !== seat || game.handNo !== handNo || game.history.length !== len) continue;
        thinking = null;
        const prevStreet = game.street;
        try { act(game, action.type, action.amount); }
        catch (e) { console.error('bot action rejected', action, e); act(game, legal.canCheck ? 'check' : 'fold'); }
        if (activeTournament) trackTournamentShortStack(activeTournament, game);
        if (game.street !== prevStreet && ['flop', 'turn', 'river'].includes(game.street)) {
          hooks.onStreet?.({ game, prevStreet, street: game.street, tournament: activeTournament, stage: activeCareerStage });
        }
        const heroNow = game.actor === 0 && !['complete', 'runout'].includes(game.street);
        save({ defer: !heroNow && game.street !== 'complete' }); emit();
      }
    } finally {
      if (token === botToken) {
        running = false;
        thinking = null;
      }
    }
    if (token !== botToken) return;
    if (!await waitWhilePaused(token)) return;
    const game = g();
    if (game.street === 'complete' && game.handNo) {
      if (activeMode === 'endgame' && endgameResult) {
        endgameResult = { ...endgameResult, pendingShowdown: false };
      }
      await completeHand(game, activeTournament, activeMode, activeCareerStage);
    }
    emit();
  }

  async function completeHand(targetGame = g(), targetTour = activeTournament, targetMode = activeMode, targetStage = activeCareerStage) {
    const resObj = targetGame?.result;
    if (!targetGame || targetGame.street !== 'complete' || !targetGame.handNo || !resObj) return;
    const key = `${targetGame.sessionKey || session.id}-${targetGame.handNo}`;

    if (targetMode === 'endgame') {
      if (g() === targetGame && targetGame.result === resObj) {
        await view?.idle();
      }
      if (endgameResult) {
        endgameResult = { ...endgameResult, pendingShowdown: false };
      }
      if (!resObj.hookNotified) {
        resObj.hookNotified = true;
        hooks.onHandComplete?.({ key, game: targetGame, endgameResult });
      }
      return;
    }

    // 1) Snapshot hand history immediately BEFORE waiting for animations or mutating seats!
    let entry = session.hands.find(h => h.key === key);
    if (!entry) {
      const snap = JSON.parse(JSON.stringify(targetGame));
      delete snap.deck; delete snap.tableStates; delete snap.stats;
      entry = { key, game: snap, ai: { status: 'idle' }, at: Date.now() };
      session.hands.unshift(entry);
      session.hands = session.hands.slice(0, MAX_HANDS);
      session.stats.hands++;
      if (!targetTour) {
        session.stats.net += resObj.heroNet;
        session.stats.bbWon += resObj.heroNet / targetGame.bigBlind;
      }
      save();
    }

    // 2) Wait for flop/turn/river/silence/showdown animations to finish BEFORE busting/balancing seats or firing stage-end modals!
    if (g() === targetGame && targetGame.result === resObj) {
      await view?.idle();
    }

    // 3) Run idempotent tournament bookkeeping (eliminations, bounties, outer tables, pass/fail)
    let stageOutcome = null;
    if (targetTour) trackTournamentShortStack(targetTour, targetGame);
    if (targetTour && targetTour.status === 'playing' && !resObj.tournamentProcessed && targetGame.result === resObj) {
      const outcome = onTournamentHandComplete(targetTour);
      stageOutcome = outcome;
      if (targetStage?.id === '1-1' && targetTour.handsPlayed >= 4) {
        targetTour.tutorialCompleted = true;
      }
      if (outcome.events?.length && activeTournament === targetTour) hooks.onTournamentEvents?.(outcome.events, targetTour);
      if (outcome.status !== 'playing') {
        let settled = null;
        if (targetMode === 'career' && targetStage) {
          pausedCareerTournament = null;
          if (targetTour._careerSettled && outcome.status === 'passed') {
            // Continuing for trophy after already clearing stage goal: credit ONLY incremental prize delta!
            const prevShare = Number(targetTour._careerSettledHeroShare || 0);
            const prevGross = Number(targetTour._careerSettledGross || 0);
            const newGross = Math.max(prevGross, Number(targetTour.prizeWon || 0));
            const keepFrac = targetStage.actionSellAllowed && session.career.actionSoldPct > 0
              ? (100 - Math.max(0, Math.min(75, Number(session.career.actionSoldPct) || 0))) / 100
              : 1;
            const totalShare = Math.round(newGross * keepFrac * 100) / 100;
            const delta = Math.max(0, Math.round((totalShare - prevShare) * 100) / 100);
            if (delta > 0) {
              session.career.bankroll = Math.round(((session.career.bankroll || 0) + delta) * 100) / 100;
              if (Array.isArray(session.career.ledgerEntries)) {
                session.career.ledgerEntries.push({
                  id: `trophy-bonus-${targetStage.id}-${targetTour.finishRank || 1}-${Date.now()}`,
                  stageId: targetStage.id,
                  label: `${targetStage.title} · 冲冠晋级差额奖金`,
                  amount: delta,
                  balanceAfter: session.career.bankroll,
                  category: 'prize',
                });
              }
            }
            const trophyLabel = targetStage.crownTitle || targetStage.title;
            if (targetTour.finishRank === 1 && !session.career.trophies.includes(trophyLabel)) {
              session.career.trophies.push(trophyLabel);
            }
            if (session.career.stageResults?.[targetStage.id]) {
              session.career.stageResults[targetStage.id] = {
                ...session.career.stageResults[targetStage.id],
                rank: Math.min(session.career.stageResults[targetStage.id].rank || 99, targetTour.finishRank || 1),
                prize: Math.max(session.career.stageResults[targetStage.id].prize || 0, newGross),
                heroShare: Math.round((prevShare + delta) * 100) / 100,
                hands: targetTour.handsPlayed,
              };
            }
            targetTour._careerSettledHeroShare = Math.round((prevShare + delta) * 100) / 100;
            targetTour._careerSettledGross = newGross;
            settled = {
              passed: true,
              grossPrize: newGross,
              heroShare: targetTour._careerSettledHeroShare,
              makeupPaid: 0,
              swapDelta: 0,
              nextId: session.career.pendingStageAdvance?.to || session.career.currentStageId,
              ending: null,
            };
          } else {
            settled = settleCareerStage(session.career, targetTour, targetStage, outcome);
            if (outcome.status === 'passed') {
              targetTour._careerSettled = true;
              targetTour._careerSettledHeroShare = settled?.heroShare || 0;
              targetTour._careerSettledGross = settled?.grossPrize || 0;
            }
          }
        }
        lastStageSummary = { mode: targetMode, tournament: targetTour, stage: targetStage, outcome, settled };
        save();
        if (activeTournament === targetTour) hooks.onStageFinished?.(lastStageSummary);
      } else if (activeTournament === targetTour) {
        const isBubble = !['cash', 'squid', 'headsup', 'collusion'].includes(targetTour.format)
          && targetTour.remaining <= targetTour.paidPlaces + 2
          && targetTour.remaining > targetTour.paidPlaces;
        if (isBubble && !targetTour._bubbleNotified) {
          targetTour._bubbleNotified = true;
          hooks.onBubbleOrKey?.({ kind: 'bubble', game: targetGame, tournament: targetTour, stage: targetStage, entry });
        } else if ((targetStage?.id === '3-1' && targetTour.handsPlayed === 2) || (targetStage?.id === '3-2' && targetTour.handsPlayed <= 3)) {
          hooks.onBubbleOrKey?.({ kind: 'beverly_key', game: targetGame, tournament: targetTour, stage: targetStage, entry });
        } else if (resObj.heroNet >= targetGame.bigBlind * 12) {
          hooks.onBubbleOrKey?.({ kind: 'big_pot', game: targetGame, tournament: targetTour, stage: targetStage, entry });
        }
      }
    }

    // 4) Evaluate real-time hand & career achievements
    if (!resObj.achievementsEvaluated && targetGame.result === resObj) {
      resObj.achievementsEvaluated = true;
      const handNew = evaluateHandAchievements(session, {
        game: targetGame,
        tournament: targetTour,
        activeMode: targetMode,
        stage: targetStage,
      });
      const quickWon = targetMode === 'quick' && Boolean(
        stageOutcome?.passed
        || stageOutcome?.won
        || stageOutcome?.status === 'passed'
        || targetTour?.status === 'passed'
      );
      const careerCtx = quickWon && targetTour?.id
        ? { summary: lastStageSummary, quickEventId: targetTour.id }
        : { summary: lastStageSummary };
      const careerNew = evaluateCareerAchievements(session, careerCtx);
      const newlyUnlocked = mergeUnlockedLists(handNew, careerNew);
      if (newlyUnlocked.length) {
        save();
        hooks.onAchievementsUnlocked?.(newlyUnlocked);
      }
    }

    save();
    if (!resObj.hookNotified) {
      resObj.hookNotified = true;
      hooks.onHandComplete?.(entry);
    }
  }

  function abortHandForSwitch() {
    botToken++; running = false; thinking = null;
    clearBeatTimers();
    const game = session.game;
    if (!activeTournament && activeMode !== 'endgame' && game.handNo > 0 && game.street !== 'complete') {
      for (const p of game.players) { p.stack += p.total || 0; p.bet = 0; p.total = 0; p.folded = false; p.allIn = false; p.lastAction = ''; }
      game.pot = 0; game.currentBet = 0; game.street = 'complete'; game.actor = -1; game.pending = []; game.result = null;
      game.handNo = Math.max(0, game.handNo - 1);
    }
  }

  function ensureCashMode() {
    botToken++; running = false; thinking = null; lastStageSummary = null;
    clearBeatTimers();
    if (activeMode === 'career' && isPlayableTournament(activeTournament)) {
      pausedCareerTournament = serializeTournament(activeTournament);
    }
    activeEndgame = null; activeEndgameGame = null; endgameResult = null; endgameDecisionTaken = null;
    activeMode = 'cash'; activeTournament = null; activeCareerStage = null;
  }

  function refundAbortedCareerTournament(t) {
    if (!t) return;
    if (typeof t.heroEntryCost === 'number' && t.heroEntryCost > 0) {
      if (t.format === 'cash' || t.format === 'squid') {
        const frac = Math.min(1, Math.max(0, (t.game?.players?.[0]?.stack || 0) / Math.max(1, t.startStack)));
        session.career.bankroll += Math.round(t.heroEntryCost * frac);
      } else {
        session.career.bankroll += t.heroEntryCost;
      }
    }
    if (typeof t.financedMakeup === 'number' && t.financedMakeup > 0) {
      session.career.makeup = Math.max(0, session.career.makeup - t.financedMakeup);
    }
  }

  const api = {
    get session() { return session; },
    get career() { return session.career; },
    get tournament() { return activeTournament; },
    getCareerTournament() {
      if (activeMode === 'career' && isPlayableTournament(activeTournament) && activeTournament.id === session.career.currentStageId) {
        return activeTournament;
      }
      if (isPlayableTournament(pausedCareerTournament) && pausedCareerTournament.id === session.career.currentStageId) {
        return pausedCareerTournament;
      }
      return null;
    },
    clearCareerTournament() {
      botToken++; running = false; thinking = null;
      clearBeatTimers();
      if (activeMode === 'career') {
        activeTournament = null;
        activeCareerStage = null;
        activeMode = 'cash';
      }
      pausedCareerTournament = null;
      save();
    },
    get activeMode() { return activeMode; },
    get game() { return g(); },
    subscribe(fn) { listeners.add(fn); fn(snapshot()); return () => listeners.delete(fn); },
    snapshot,
    on(name, fn) { hooks[name] = fn; },
    save,
    waitBeat,
    scheduleBeat,
    clearBeatTimers,
    skipTutorial() {
      const sid = activeCareerStage?.id || activeTournament?.id || '1-1';
      if (!session.career.tutSkipped || typeof session.career.tutSkipped !== 'object') session.career.tutSkipped = {};
      session.career.tutSkipped[sid] = true;
      if (sid === '1-1') session.career.tutorialSkipped = true;
      if (activeTournament && Array.isArray(activeTournament.scriptedHands) && activeTournament.scriptedHands.length) {
        activeTournament.tutorialSkipped = true;
        if (activeTournament.game) activeTournament.game.activeScriptedHand = null;
      }
      save(); emit();
      onToast?.(sid === '1-2' ? '已跳过本阶进阶战术教学，接下来将完全随机发牌。' : '已跳过新手教学，接下来将完全随机发牌（1-2 仍可体验进阶教学）。');
      return true;
    },
    start() {
      attach();
      const game = g();
      if (!game.handNo) {
        startHand(game);
        save();
        hooks.onShuffle?.({ game, handNo: game.handNo, tournament: activeTournament, stage: activeCareerStage });
      }
      emit();
      if (game.street === 'complete' && game.handNo) completeHand().then(emit);
      else runBots();
    },
    act(type, amount) {
      const game = g();
      if (game.actor !== 0 || ['complete', 'runout'].includes(game.street)) return false;
      syncClock();
      const legalBefore = legalActions(game);
      if (activeMode === 'endgame' && activeEndgame && !endgameDecisionTaken) {
        endgameDecisionTaken = { type, amount };
        const matchedOpt = matchEndgameOption(activeEndgame, type, amount, legalBefore, game);
        const bestOpt = activeEndgame.options?.find(o => o.grade === 'S') || activeEndgame.options?.[0] || matchedOpt;
        const solveRes = api.solvePuzzle(activeEndgame, matchedOpt);
        const curIdx = ORDERED_ENDGAME_LIST.findIndex(p => p.id === activeEndgame.id);
        const nextPuzzle = curIdx >= 0 && curIdx + 1 < ORDERED_ENDGAME_LIST.length ? ORDERED_ENDGAME_LIST[curIdx + 1] : null;
        const passed = ['S', 'A'].includes(matchedOpt?.grade);
        endgameResult = {
          puzzle: activeEndgame,
          stageNo: curIdx >= 0 ? curIdx + 1 : 1,
          totalStages: ORDERED_ENDGAME_LIST.length,
          passed,
          nextPuzzle,
          matchedOpt,
          bestOpt,
          earned: solveRes?.earned || 0,
          firstTime: Boolean(solveRes?.firstTime),
          pendingShowdown: true,
        };
      }
      const prevStreet = game.street;
      const decisionMs = clock ? Math.round(clock.elapsed(performance.now())) : undefined;
      act(game, type, amount, { decisionMs });
      if (activeTournament) trackTournamentShortStack(activeTournament, game);
      if (game.street !== prevStreet && ['flop', 'turn', 'river'].includes(game.street)) {
        hooks.onStreet?.({ game, prevStreet, street: game.street, tournament: activeTournament, stage: activeCareerStage });
      }
      if (activeMode === 'endgame' && endgameResult) {
        endgameResult = { ...endgameResult, pendingShowdown: game.street !== 'complete' };
      }
      save(); emit();
      runBots();
      return true;
    },
    next() {
      if (activeMode === 'endgame' && activeEndgame) {
        if (g().street !== 'complete') return false;
        api.retryEndgameChallenge();
        return true;
      }
      const game = g();
      if (game.handNo && game.street !== 'complete') return false;
      if (activeTournament && activeTournament.status !== 'playing') return false;
      botToken++; running = false;
      attach();
      if (activeTournament) {
        const { levelNotice } = startTournamentHand(activeTournament);
        trackTournamentShortStack(activeTournament, activeTournament.game);
        if (levelNotice) {
          onToast?.(levelNotice);
          hooks.onBlindUp?.({ levelNotice, tournament: activeTournament, stage: activeCareerStage, levelIndex: activeTournament.levelIndex });
        }
      } else {
        startHand(game);
        syncSquid();
      }
      hooks.onShuffle?.({ game: g(), handNo: g().handNo, tournament: activeTournament, stage: activeCareerStage });
      save(); emit();
      if (!activeTournament && game.notice) onToast?.(game.notice);
      if (game.squidMode && game.squidLabel) onToast?.(game.squidLabel);
      runBots();
      return true;
    },
    showBluff() {
      const game = g();
      const ok = tableShowBluff(game, 0);
      if (ok) {
        onToast?.('已主动亮出底牌');
        const newlyUnlocked = evaluateHandAchievements(session, {
          game,
          tournament: activeTournament,
          activeMode,
          stage: activeCareerStage,
          bluffShown: true,
        });
        save(); emit();
        if (newlyUnlocked.length) hooks.onAchievementsUnlocked?.(newlyUnlocked);
      }
      return ok;
    },
    startCareerStage(stageId, opts = {}) {
      const { forceRestart = false, skipTutorial = false } = opts || {};
      botToken++; running = false; thinking = null; lastStageSummary = null;
      clearBeatTimers();
      activeEndgame = null; activeEndgameGame = null; endgameResult = null; endgameDecisionTaken = null;
      session.career.started = true;
      const targetId = stageId || session.career.currentStageId;
      if (skipTutorial) {
        if (!session.career.tutSkipped || typeof session.career.tutSkipped !== 'object') session.career.tutSkipped = {};
        session.career.tutSkipped[targetId] = true;
        if (targetId === '1-1') session.career.tutorialSkipped = true;
      }
      const existingMatch = (activeMode === 'career' && activeTournament?.id === targetId && isPlayableTournament(activeTournament) ? activeTournament : null)
        || (pausedCareerTournament?.id === targetId && isPlayableTournament(pausedCareerTournament) ? pausedCareerTournament : null);

      if (existingMatch && !forceRestart) {
        activeMode = 'career';
        activeTournament = existingMatch;
        activeCareerStage = getStage(targetId);
        if (skipTutorial && Array.isArray(activeTournament.scriptedHands)) {
          activeTournament.tutorialSkipped = true;
          if (activeTournament.game) activeTournament.game.activeScriptedHand = null;
        }
        migrateGame(activeTournament.game);
        attach();
        if (!activeTournament.game.handNo) {
          startTournamentHand(activeTournament);
          hooks.onShuffle?.({ game: activeTournament.game, handNo: activeTournament.game.handNo, tournament: activeTournament, stage: activeCareerStage });
        }
        save(); emit();
        hooks.onStageArrive?.({ stage: activeCareerStage, tournament: activeTournament, resumed: true, forceRestart: false });
        if (activeTournament.game.street === 'complete' && activeTournament.game.handNo) completeHand().then(emit);
        else runBots();
        return { tournament: activeTournament, stage: activeCareerStage, resumed: true };
      }

      if (existingMatch && forceRestart) {
        refundAbortedCareerTournament(existingMatch);
      }
      pausedCareerTournament = null;
      // Preserve negotiated actionSoldPct / activeSwap if already on `targetId`!
      if (session.career.currentStageId !== targetId) {
        prepareStageArrival(session.career, targetId);
      }
      const { tournament, stage, financedNote } = launchCareerStage(session.career, targetId, { forceRestart, skipTutorial });
      activeMode = 'career';
      activeTournament = tournament;
      activeCareerStage = stage;
      startTournamentHand(activeTournament);
      trackTournamentShortStack(activeTournament, activeTournament.game);
      save(); emit();
      hooks.onStageArrive?.({ stage: activeCareerStage, tournament: activeTournament, resumed: false, forceRestart });
      hooks.onShuffle?.({ game: activeTournament.game, handNo: activeTournament.game.handNo, tournament: activeTournament, stage: activeCareerStage });
      if (financedNote) onToast?.(financedNote);
      if (activeTournament.game.street === 'complete' && activeTournament.game.handNo) completeHand().then(emit);
      else runBots();
      return { tournament, stage, resumed: false };
    },
    startQuickEvent(config) {
      botToken++; running = false; thinking = null; lastStageSummary = null;
      clearBeatTimers();
      activeEndgame = null; activeEndgameGame = null; endgameResult = null; endgameDecisionTaken = null;
      if (activeMode === 'career' && isPlayableTournament(activeTournament)) {
        pausedCareerTournament = serializeTournament(activeTournament);
      }
      activeMode = 'quick';
      activeCareerStage = null;
      activeTournament = createTournament(config);
      startTournamentHand(activeTournament);
      trackTournamentShortStack(activeTournament, activeTournament.game);
      hooks.onShuffle?.({ game: activeTournament.game, handNo: activeTournament.game.handNo, tournament: activeTournament, stage: null });
      save(); emit();
      if (activeTournament.game.street === 'complete' && activeTournament.game.handNo) completeHand().then(emit);
      else runBots();
      return activeTournament;
    },
    startEndgameChallenge(puzzle) {
      if (!puzzle) return null;
      botToken++; running = false; thinking = null; lastStageSummary = null;
      clearBeatTimers();
      if (activeMode === 'career' && isPlayableTournament(activeTournament)) {
        pausedCareerTournament = serializeTournament(activeTournament);
      }
      activeMode = 'endgame';
      activeTournament = null;
      activeCareerStage = null;
      activeEndgame = puzzle;
      endgameResult = null;
      endgameDecisionTaken = null;
      activeEndgameGame = buildEndgameGame(puzzle);
      attach();
      save(); emit();
      return activeEndgameGame;
    },
    retryEndgameChallenge() {
      if (!activeEndgame) return null;
      return api.startEndgameChallenge(activeEndgame);
    },
    exitEndgameChallenge() {
      ensureCashMode();
      attach();
      const game = g();
      if (!game.handNo) startHand(game);
      save(); emit();
    },
    returnToCash() {
      ensureCashMode();
      attach();
      const game = g();
      if (!game.handNo) startHand(game);
      save(); emit();
      if (game.street === 'complete' && game.handNo) completeHand().then(emit);
      else runBots();
    },
    solvePuzzle(puzzle, opt) {
      if (!puzzle || !opt) return null;
      const prev = session.career.puzzlesSolved[puzzle.id];
      const firstTime = !prev;
      const earned = firstTime ? (opt.grade === 'S' ? puzzle.reward : opt.grade === 'A' ? Math.round(puzzle.reward * 0.7) : Math.round(puzzle.reward * 0.3)) : 0;
      const bestGrade = prev?.grade && (GRADE_RANK[prev.grade] || 0) > (GRADE_RANK[opt.grade] || 0) ? prev.grade : opt.grade;
      const bestChoiceId = bestGrade === prev?.grade && prev?.choiceId ? prev.choiceId : opt.id;
      session.career.puzzlesSolved[puzzle.id] = { choiceId: bestChoiceId, grade: bestGrade, lastGrade: opt.grade, reward: (prev?.reward || 0) + earned, at: Date.now() };
      if (earned > 0) session.career.bankroll += earned;
      const newlyUnlocked = evaluateCareerAchievements(session, {
        puzzleSolved: { id: puzzle.id, grade: bestGrade, lastGrade: opt.grade },
      });
      save(); emit();
      if (newlyUnlocked.length) hooks.onAchievementsUnlocked?.(newlyUnlocked);
      return { earned, firstTime };
    },
    nextEndgameChallenge() {
      const curIdx = activeEndgame ? ORDERED_ENDGAME_LIST.findIndex(p => p.id === activeEndgame.id) : -1;
      const nextPuz = curIdx >= 0 && curIdx + 1 < ORDERED_ENDGAME_LIST.length ? ORDERED_ENDGAME_LIST[curIdx + 1] : null;
      if (!nextPuz) return null;
      return api.startEndgameChallenge(nextPuz);
    },
    setCashDifficulty(diff) {
      if (!['rookie', 'normal', 'advanced', 'master'].includes(diff)) return false;
      if (activeTournament || activeMode === 'endgame') ensureCashMode();
      abortHandForSwitch();
      const game = session.game;
      session.settings.cashDifficulty = diff;
      game.cashDifficulty = diff;
      session.freeBankroll = heroTotalChips(game);
      attach();
      startHand(game);
      save(); emit(); runBots();
      return true;
    },
    setCashVenue(venueId) {
      const venue = getFreeVenue(venueId);
      session.settings.freeVenue = venue.id;
      session.game.freeVenue = venue.id;
      save(); emit();
      return venue;
    },
    setCashSquid(on) {
      const want = Boolean(on);
      if (activeTournament || activeMode === 'endgame') ensureCashMode();
      if (Boolean(session.squidMode) === want && session.game.handNo > 0) {
        emit();
        return want;
      }
      abortHandForSwitch();
      session.squidMode = want;
      const game = session.game;
      session.freeBankroll = heroTotalChips(game);
      attach();
      startHand(game);
      save(); emit(); runBots();
      onToast?.(want
        ? `已开启无限鱿鱼模式：单条鱿鱼 ${squidUnit(game).toLocaleString('en-US')} · 阶梯倍乘。`
        : '已关闭无限鱿鱼模式，恢复标准底池结算。');
      return want;
    },
    configureFreeMode({ venueId, difficulty, squidMode } = {}) {
      if (activeTournament || activeMode === 'endgame') ensureCashMode();
      const nextDiff = ['rookie', 'normal', 'advanced', 'master'].includes(difficulty)
        ? difficulty
        : (session.settings.cashDifficulty || 'normal');
      const nextVenue = venueId ? getFreeVenue(venueId).id : getFreeVenue(session.settings.freeVenue).id;
      const nextSquid = typeof squidMode === 'boolean' ? squidMode : Boolean(session.squidMode);
      const needRedeal = session.game.handNo === 0
        || session.settings.cashDifficulty !== nextDiff
        || Boolean(session.squidMode) !== nextSquid;

      session.settings.freeVenue = nextVenue;
      session.game.freeVenue = nextVenue;
      if (needRedeal) {
        abortHandForSwitch();
        session.settings.cashDifficulty = nextDiff;
        session.squidMode = nextSquid;
        session.freeBankroll = heroTotalChips(session.game);
        attach();
        startHand(session.game);
        save(); emit(); runBots();
      } else {
        attach();
        save(); emit();
        if (session.game.street === 'complete' && session.game.handNo) completeHand().then(emit);
        else runBots();
      }
      return snapshot();
    },
    getStageSummary() { return lastStageSummary; },
    continueAfterGoal() {
      if (!activeTournament) return false;
      const ok = continueAfterGoal(activeTournament);
      if (!ok) return false;
      lastStageSummary = null;
      save();
      emit();
      return true;
    },
    runoutConsent() { return runTwiceConsent(g()); },
    runout(twice) {
      const game = g();
      if (game.street !== 'runout') return;
      const prevStreet = game.street;
      const consent = runTwiceConsent(game);
      resolveRunTwice(game, twice && consent.agree);
      if (game.street !== prevStreet && ['flop', 'turn', 'river'].includes(game.street)) {
        hooks.onStreet?.({ game, prevStreet, street: game.street, tournament: activeTournament, stage: activeCareerStage });
      }
      save(); emit();
      if (twice && !consent.agree) onToast?.(`${consent.refusers.join('、')} 只同意发一次。`);
      runBots();
    },
    setSetting(key, value) { session.settings[key] = value; hooks.onSettingsChange?.(session.settings); save(); emit(); },
    heroTotal() { return heroTotalChips(g()); },
    freeBankroll() { return heroTotalChips(session.game); },
    canBossMode() { return heroTotalChips(session.game) < BOSS_MODE_TARGET; },
    squidUnlocked() { return true; },
    toggleSquid() {
      return api.setCashSquid(!session.squidMode);
    },
    bossMode() {
      const current = heroTotalChips(session.game);
      if (current > BOSS_MODE_TARGET) {
        onToast?.(`当前自由模式资金（${current.toLocaleString('en-US')}）大于 20 万，无法开启老板模式。`);
        return false;
      }
      if (current === BOSS_MODE_TARGET) {
        onToast?.('当前自由模式资金已满 20 万，无需开启老板模式。');
        return false;
      }
      if (activeTournament || activeMode === 'endgame') ensureCashMode();
      abortHandForSwitch();
      const game = session.game;
      const added = BOSS_MODE_TARGET - game.players[0].stack;
      game.players[0].stack = BOSS_MODE_TARGET;
      session.freeBankroll = BOSS_MODE_TARGET;
      attach();
      startHand(game);
      save(); emit(); runBots();
      onToast?.(`老板模式已开启：自由模式资金已补足至 200,000（+${added.toLocaleString('en-US')}）。`);
      return true;
    },
    reset({ startCash = false } = {}) {
      botToken++; running = false; thinking = null;
      clearBeatTimers();
      activeMode = 'cash'; activeTournament = null; activeCareerStage = null; pausedCareerTournament = null; lastStageSummary = null;
      activeEndgame = null; activeEndgameGame = null; endgameResult = null; endgameDecisionTaken = null;
      const settings = session.settings;
      session = freshSession(); session.settings = settings;
      attach();
      if (startCash) {
        startHand(g()); save(); emit(); runBots();
      } else {
        save(); emit();
      }
    },
    markAnswered(id, correct, value) {
      if (session.answered[id]) return;
      session.answered[id] = { correct, value };
      session.stats.answered++; if (correct) session.stats.correct++;
      const newlyUnlocked = evaluateCareerAchievements(session);
      save(); emit();
      if (newlyUnlocked.length) hooks.onAchievementsUnlocked?.(newlyUnlocked);
    },
    checkAchievements(ctx = {}) {
      const newlyUnlocked = evaluateCareerAchievements(session, ctx);
      if (newlyUnlocked.length) {
        save();
        hooks.onAchievementsUnlocked?.(newlyUnlocked);
      }
      return newlyUnlocked;
    },
    getAchievementSummary() {
      return getAchievementSummary(session);
    },
    lessonSeen(key) { if (key === undefined) return session.lessonSeen; session.lessonSeen = key; save(); },
    resumeBots() {
      const game = g();
      if (!game || !game.handNo) return;
      if (game.street === 'complete') {
        if (!game.result?.hookNotified) completeHand().then(emit);
        return;
      }
      if (game.street !== 'runout' && game.actor > 0) runBots();
    },
    stop() { botToken++; running = false; thinking = null; clearBeatTimers(); },
  };

  return api;
}
