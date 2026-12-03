// Interactive Two-Tier Poker Academy HUD + Reusable 13×13 Preflop Range Matrix
// Tier 1 (Stage 1-1): Danny's Garage Beginner Academy (Position wheel, Best-5, 9-Outs 4-2 Rule, Flush>Straight, 72o discipline)
// Tier 2 (Stage 1-2): Justin's Black Grid Notebook Pro Trainer (Interactive 13×13 RFI Matrix, Dry C-Bet & SPR, BB Pot Odds Scale, Domination X-Ray)

import { bestFive, evaluate, classOf, className, classFromName, classInfo, parseCard, rankOf, suitOf } from '../core/cards.mjs';
import { OPEN_PCT, DEFEND_PCT, RFI_WIDTH, EQ_VS_RANDOM } from '../core/preflop.mjs';
import { drawInfo } from '../core/probability.mjs';
import { legalActions, positionOf } from '../core/engine.mjs';
import { esc, miniCard, money } from './format.mjs';

const RANKS_DESC = ['A', 'K', 'Q', 'J', 'T', '9', '8', '7', '6', '5', '4', '3', '2'];
const HAND_ZH = ['高牌', '一对', '两对', '三条', '顺子', '同花', '葫芦', '四条', '同花顺'];
const SAMPLE_STRAIGHT_8 = ['8c', '7h', '6c', '5s', '4h'].map(parseCard);

export const MATRIX_POSITIONS = [
  { key: 'UTG', idx: 3, label: 'UTG 枪口', width: 0.11,         desc: '8人桌最先行动，身后7人未说话，只打前 11% 顶级强牌（KTs/AJo 在紧桌均属边缘/弃牌）。' },
  { key: 'HJ',  idx: 6, label: 'HJ 中后位', width: RFI_WIDTH[6], desc: '身后只剩 4 人，可扩宽到前 25%（口袋对 + 同花高张 + 同花连张）。' },
  { key: 'CO',  idx: 7, label: 'CO 劫位',   width: RFI_WIDTH[7], desc: '仅次于庄位的好位置，范围放宽至前 31%，开始主动偷盲。' },
  { key: 'BTN', idx: 0, label: 'BTN 庄位',  width: RFI_WIDTH[0], desc: '翻后永远最后行动！只需穿过两个盲注，开池宽度高达 46%。' },
  { key: 'BB',  idx: 2, label: 'BB 防守',   width: 0.54,         desc: '已强制投入 1BB 享受赔率折扣，面对 BTN 加注防守最宽（约 54%）。' },
];

// Authentic 8-max 100bb UTG RFI chart (146 combos ≈ 11.0%): keeps KTs/AJo in realistic marginal/fold territory.
const UTG_PURE_OPEN = new Set(['AA', 'KK', 'QQ', 'JJ', 'TT', '99', '88', '77', 'AKs', 'AQs', 'AJs', 'ATs', 'KQs', 'KJs', 'QJs', 'AKo', 'AQo']);
const UTG_MARGINAL = new Set(['66', 'A9s', 'A5s', 'KTs', 'QTs', 'JTs', 'T9s', 'AJo', 'KQo']);
const DOMINATION_SET_AJ = new Set(['AA', 'KK', 'QQ', 'JJ', 'AKs', 'AKo', 'AQs', 'AQo']);

function posMeta(key) {
  return MATRIX_POSITIONS.find(p => p.key === key) || MATRIX_POSITIONS[3];
}

export function handClassAtCell(r, c) {
  const a = RANKS_DESC[r], b = RANKS_DESC[c];
  if (r === c) return `${a}${b}`;
  return r < c ? `${a}${b}s` : `${b}${a}o`;
}

/**
 * Reusable interactive 13×13 Preflop Range Heatmap powered by real solver OPEN_PCT / DEFEND_PCT.
 * Shared between Stage 1-2 Black Notebook HUD and the Codex "范围与赔率" explorer.
 */
export function renderRangeMatrixHTML({
  selectedPos = 'BTN',
  heroClass = '',
  mode = 'rfi', // 'rfi' | 'domination'
  compact = true,
  inspectedClass = '',
  showTabs = true,
  idPrefix = 'tut',
} = {}) {
  const pm = posMeta(selectedPos);
  const isBB = pm.key === 'BB';
  const pctTable = isBB ? DEFEND_PCT : OPEN_PCT;
  const width = pm.width;
  const targetCls = inspectedClass || heroClass || '';

  const tabsHTML = showTabs ? `
    <div class="rm-tabs" role="tablist" aria-label="切换座位范围">
      ${MATRIX_POSITIONS.filter(p => mode === 'domination' ? ['UTG', 'CO', 'BTN'].includes(p.key) : true).map(p => `
        <button type="button" class="rm-tab ${p.key === pm.key ? 'active' : ''}" data-rm-pos="${p.key}">
          ${p.key}<small>${Math.round(p.width * 100)}%</small>
        </button>`).join('')}
    </div>` : '';

  let cells = '';
  for (let r = 0; r < 13; r++) {
    for (let c = 0; c < 13; c++) {
      const nm = handClassAtCell(r, c);
      const clsId = classFromName(nm);
      const pRank = pctTable[clsId];
      const inRange = pm.key === 'UTG' ? UTG_PURE_OPEN.has(nm) : (pRank <= width);
      const marginal = pm.key === 'UTG' ? (!inRange && UTG_MARGINAL.has(nm)) : (!inRange && pRank <= width + 0.055);
      const isHero = heroClass && nm === heroClass;
      const isInspected = inspectedClass && nm === inspectedClass;
      const isDom = mode === 'domination' && pm.key === 'UTG' && DOMINATION_SET_AJ.has(nm);

      let stateCls = 'rm-fold';
      if (isDom) stateCls = 'rm-dom';
      else if (inRange) stateCls = isBB ? 'rm-defend' : 'rm-open';
      else if (marginal) stateCls = 'rm-mix';

      const extra = `${isHero ? ' rm-hero' : ''}${isInspected ? ' rm-inspected' : ''}`;
      const label = nm.length === 2 ? nm : nm.slice(0, 2) + (nm[2] === 's' ? 's' : '');
      cells += `<button type="button" class="rm-cell ${stateCls}${extra}" data-rm-hand="${nm}" title="${nm} · Top ${Math.max(1, Math.round(OPEN_PCT[clsId] * 100))}%">${label}</button>`;
    }
  }

  let inspectLine = '';
  if (targetCls) {
    try {
      const cid = classFromName(targetCls);
      const info = classInfo(cid);
      const topPct = Math.max(1, Math.round(OPEN_PCT[cid] * 100));
      const eqRand = Math.round(EQ_VS_RANDOM[cid] * 100);
      const pRank = pctTable[cid];
      const inTargetRange = pm.key === 'UTG' ? UTG_PURE_OPEN.has(targetCls) : (pRank <= width);
      const isTargetMarginal = pm.key === 'UTG' ? (!inTargetRange && UTG_MARGINAL.has(targetCls)) : (!inTargetRange && pRank <= width + 0.055);
      let verdict = '';
      if (mode === 'domination' && pm.key === 'UTG' && DOMINATION_SET_AJ.has(targetCls)) {
        verdict = '⚠️ 强支配区间：撞上此牌 A-J 严重落后';
      } else if (mode === 'domination' && pm.key === 'UTG' && targetCls === heroClass) {
        verdict = '✗ 面对 UTG 紧范围易被 AK/AQ/AA/JJ 支配，推荐弃牌';
      } else if (inTargetRange) {
        verdict = isBB ? '✓ 落在 BB 防守区内（跟注/3-Bet）' : `✓ 落在 ${pm.key} 绿色开池区（主动加注）`;
      } else if (isTargetMarginal) {
        verdict = `△ ${pm.key} 边缘牌（紧桌直接弃牌，避免身后 7 人反加）`;
      } else {
        verdict = `✗ 超出 ${pm.key} 范围（翻前直接弃牌）`;
      }
      const typeZh = info.pair ? '口袋对' : info.suited ? '同花' : '杂色';
      inspectLine = `
        <div class="rm-inspect">
          <span class="rm-badge">${esc(targetCls)}</span>
          <span>${typeZh} · Top ${topPct}% · 单挑随机胜率 ${eqRand}%</span>
          <strong>${verdict}</strong>
        </div>`;
    } catch { /* ignore */ }
  }

  const legend = mode === 'domination' && pm.key === 'UTG'
    ? `<span class="rm-leg"><i class="sw dom"></i>支配你(AK/AQ/AA/JJ)</span><span class="rm-leg"><i class="sw open"></i>UTG 其余开池</span><span class="rm-leg"><i class="sw hero"></i>你的手牌</span>`
    : `<span class="rm-leg"><i class="sw ${isBB ? 'defend' : 'open'}"></i>${isBB ? 'BB 防守' : '建议加注'}</span><span class="rm-leg"><i class="sw mix"></i>边缘</span><span class="rm-leg"><i class="sw hero"></i>你的手牌</span>`;

  return `
    <div class="rm-wrap ${compact ? 'rm-compact' : 'rm-full'}" data-rm-prefix="${idPrefix}">
      ${tabsHTML}
      <div class="rm-pos-desc">${esc(pm.desc)}</div>
      <div class="rm-grid" role="grid" aria-label="13×13 起手牌范围矩阵">${cells}</div>
      <div class="rm-legend">${legend}</div>
      ${inspectLine}
    </div>`;
}

// ---------------------------------------------------------------- Visual Widgets for 1-1 & 1-2
const POS_RING_META = {
  UTG: { name: 'UTG 枪口位', tip: '翻前最先说话，后面全桌都在盯着你——只打最顶尖强牌。', rank: '最难' },
  HJ:  { name: 'HJ 中后位',  tip: '位置居中，起手牌可以比枪口位略微放宽。', rank: '中等' },
  CO:  { name: 'CO 劫位',    tip: '紧挨庄位，只要前面弃牌就可以积极加注抢底池。', rank: '极佳' },
  BTN: { name: 'BTN 庄位(D)', tip: '全桌最黄金的位置！翻牌后永远最后行动，信息拉满。', rank: '黄金位' },
  SB:  { name: 'SB 小盲',    tip: '强制先投半个大盲，翻牌后还要最先说话，非常被动。', rank: '劣势' },
  BB:  { name: 'BB 大盲',    tip: '强制先投 1 个大盲，但翻前有“打折跟注”的防守优势。', rank: '防守位' },
};

function renderPositionRingHTML(heroPos = 'BTN', selectedPos = 'BTN') {
  const order = ['UTG', 'HJ', 'CO', 'BTN', 'SB', 'BB'];
  const coords = [
    [54, 24], [140, 14], [226, 24],
    [244, 68], [140, 82], [36, 68],
  ];
  const active = POS_RING_META[selectedPos] || POS_RING_META.BTN;
  return `
    <div class="tut-pos-ring">
      <svg viewBox="0 0 280 98" class="tpr-svg" aria-hidden="true">
        <ellipse cx="140" cy="48" rx="96" ry="32" fill="rgba(22,74,52,0.42)" stroke="rgba(230,208,155,0.45)" stroke-width="1.5"/>
        <text x="140" y="46" text-anchor="middle" fill="#e6d09b" font-size="9.5" font-weight="700" letter-spacing="1.2">顺时针行动 ↻</text>
        <text x="140" y="59" text-anchor="middle" fill="rgba(241,231,211,0.72)" font-size="8.5">庄位(D) 永远最后出手</text>
      </svg>
      <div class="tpr-seats">
        ${order.map((pos, i) => {
          const [x, y] = coords[i];
          const isHero = pos === heroPos;
          const isSel = pos === selectedPos;
          return `<button type="button" class="tpr-seat ${isHero ? 'is-hero' : ''} ${isSel ? 'is-sel' : ''}" data-pos-pick="${pos}" style="left:${(x / 280 * 100).toFixed(1)}%;top:${(y / 98 * 100).toFixed(1)}%">
            ${pos}${isHero ? '·你' : ''}
          </button>`;
        }).join('')}
      </div>
      <div class="tpr-info">
        <span class="tpr-tag">${esc(active.name)} · ${esc(active.rank)}</span>
        <span>${esc(active.tip)}</span>
      </div>
    </div>`;
}

function renderBestFiveHTML(hole, board, subtitle = '') {
  if (!hole || hole.length !== 2 || !board || board.length < 3) return '';
  const all = [...hole, ...board];
  const five = bestFive(all);
  const ev = evaluate(all);
  const name = (ev.category === 8 && ev.kickers[0] === 14) ? '皇家同花顺' : (HAND_ZH[ev.category] || '高牌');
  return `
    <div class="tut-best5">
      <div class="tb5-head">
        <span>最强 5 张拼牌</span>
        <strong>${esc(name)}</strong>
      </div>
      <div class="tb5-cards">${five.map(miniCard).join('')}</div>
      ${subtitle ? `<div class="tb5-sub">${esc(subtitle)}</div>` : ''}
    </div>`;
}

function renderOutsFanHTML(hole, board, street = 'flop', { extraPairOuts = false } = {}) {
  if (!hole || hole.length !== 2 || !board || board.length < 3 || board.length >= 5) return '';
  const info = drawInfo(hole, board, false);
  const directCards = (info?.cards || [])
    .map(c => (typeof c === 'number' ? c : parseCard(c)))
    .filter(c => Number.isInteger(c) && c >= 0)
    .sort((a, b) => rankOf(b) - rankOf(a));
  const directSet = new Set(directCards);
  const directOuts = directCards.length;
  const known = new Set([...hole, ...board]);
  const extraCards = [];
  if (extraPairOuts) {
    // Include outs to hit two pair or trips with hole ranks (e.g. 9h 7h on 9c 5d 2s Jh -> remaining 9s + 7s)
    for (const h of hole) {
      const r = rankOf(h);
      for (let s = 0; s < 4; s++) {
        const card = s * 13 + r;
        if (!known.has(card) && !directSet.has(card)) extraCards.push(card);
      }
    }
  }
  const totalOuts = directOuts + extraCards.length;
  const mult = street === 'flop' ? 4 : 2;
  const approxPct = Math.min(95, totalOuts * mult);
  const ruleLabel = street === 'flop' ? '4 倍法则（还有转+河两张）' : '2 倍法则（只剩河牌一张）';
  return `
    <div class="tut-outs-box">
      <div class="tob-top">
        <span>救命牌 Outs 实景</span>
        <strong>共 ${totalOuts} 张 · ${totalOuts} × ${mult} ≈ ${approxPct}%</strong>
      </div>
      <div class="tob-cards">
        ${directCards.slice(0, 12).map(miniCard).join('')}
        ${extraCards.length ? `<span class="tob-plus">＋</span>${extraCards.slice(0, 6).map(miniCard).join('')}` : ''}
      </div>
      <div class="tob-formula">${ruleLabel}${extraCards.length ? `（${directOuts} 张同花 + ${extraCards.length} 张两对/三条）` : ''}</div>
    </div>`;
}

function renderPotOddsScaleHTML({ pot = 0, toCall = 0, estEquityPct = 40, equityLabel = '你的估计胜率' } = {}) {
  if (toCall <= 0) return '';
  const totalPot = pot + toCall;
  const reqPct = Math.round((toCall / Math.max(1, totalPot)) * 1000) / 10;
  const surplus = Math.round((estEquityPct - reqPct) * 10) / 10;
  const positive = surplus >= 0;
  return `
    <div class="tut-odds-scale">
      <div class="tos-formula">
        底池赔率门槛：<b>${money(toCall)} ÷ (${money(pot)} + ${money(toCall)}) = ${reqPct}%</b>
      </div>
      <div class="tos-bars">
        <div class="tos-row">
          <span>跟注门槛</span>
          <div class="tos-track"><i class="tos-fill req" style="width:${Math.min(100, reqPct)}%"></i></div>
          <b>${reqPct}%</b>
        </div>
        <div class="tos-row">
          <span>${esc(equityLabel)}</span>
          <div class="tos-track"><i class="tos-fill ${positive ? 'good' : 'bad'}" style="width:${Math.min(100, estEquityPct)}%"></i></div>
          <b class="${positive ? 'ok' : 'warn'}">${estEquityPct}%</b>
        </div>
      </div>
      <div class="tos-verdict ${positive ? 'ok' : 'warn'}">
        ${positive ? `✓ 胜率高于门槛 +${surplus}% → 长期 +EV，果断跟注防守！` : `✗ 胜率低于门槛 ${surplus}% → 长期亏钱，建议弃牌`}
      </div>
    </div>`;
}

function renderBoardTextureAndSprHTML(game, street = 'flop') {
  const board = game?.board || [];
  if (board.length < 3) return '';
  const suits = new Set(board.map(suitOf));
  const ranks = board.map(rankOf).sort((a, b) => b - a);
  const uniqueRanks = new Set(ranks);
  const paired = uniqueRanks.size < ranks.length;
  const spread = ranks[0] - ranks[ranks.length - 1];
  const suitTag = suits.size === 1 ? '单花湿面' : suits.size === 2 ? '双花听牌面' : '彩虹干燥面';
  const connTag = paired ? '公对面' : spread <= 4 ? '高连张动态面' : '分散静态面';
  const isDry = suits.size >= 3 && !paired && spread > 4;

  const hero = game.players[0];
  const opp = game.players.filter((p, i) => i > 0 && !p.folded && !p.busted);
  const eff = Math.min(hero.stack, Math.max(0, ...opp.map(p => p.stack + p.bet - hero.bet)));
  const spr = game.pot > 0 ? eff / game.pot : 0;
  const sprZone = spr < 3 ? '低 SPR（承诺全下区）' : spr < 7 ? '中 SPR（控池拉锯区）' : '高 SPR（深筹规划区）';
  const sizingHint = street === 'flop'
    ? (isDry ? '推荐 ⅓ 池高频小尺度 C-Bet' : '推荐 ⅔ 池重注保护底池')
    : street === 'turn'
      ? '空白张落地 → 放大至 ⅔ 池榨取粘池对手'
      : '对手范围封顶 → ½ 池薄价值收尾';

  return `
    <div class="tut-texture-box">
      <div class="ttb-pills">
        <span class="ttb-pill ${isDry ? 'dry' : 'wet'}">${suitTag}</span>
        <span class="ttb-pill">${connTag}</span>
        <span class="ttb-pill spr">SPR ${spr.toFixed(1)} · ${sprZone}</span>
      </div>
      <div class="ttb-adv">
        <span>范围优势</span>
        <div class="ttb-adv-bar"><i style="width:63%"></i></div>
        <b>进攻方占优 → ${sizingHint}</b>
      </div>
    </div>`;
}

function renderTrashAnatomyHTML(pot, toCall, bb) {
  return `
    <div class="tut-trash-box">
      <div class="ttr-grid">
        <span class="ttr-x">✗ 不同花色 · 0 同花潜力</span>
        <span class="ttr-x">✗ 断档 4 级 · 难凑两张顺</span>
        <span class="ttr-x">✗ 最高仅 7 · 顶对也极弱</span>
      </div>
      <div class="ttr-sunk">
        <span>已放进大盲的 <b>${money(bb)}</b> 是沉没成本</span>
        <em>再跟 <b>${money(toCall)}</b> = 拿好钱填烂坑！</em>
      </div>
    </div>`;
}

function renderFlushVsStraightHTML(hole, board) {
  const all = [...(hole || []), ...(board || [])];
  const suits = [0, 1, 2, 3].map(su => all.filter(c => c >= 0 && suitOf(c) === su));
  const flushCards = suits.find(arr => arr.length >= 5)?.slice(0, 5) || hole || [];
  return `
    <div class="tut-duel-box">
      <div class="tdb-side win">
        <small>你的牌 · 同花 #5 ✓</small>
        <div class="tdb-cards">${flushCards.map(miniCard).join('')}</div>
      </div>
      <span class="tdb-gt">＞</span>
      <div class="tdb-side lose">
        <small>对手可能 · 顺子 #6</small>
        <div class="tdb-cards">${SAMPLE_STRAIGHT_8.map(miniCard).join('')}</div>
      </div>
    </div>`;
}

// ---------------------------------------------------------------- Action Evaluation & Soft Mistake Catcher
export function evaluateTutorialAction(hint, actType, amount, game, legal) {
  if (!hint || !game) return { grade: 'ok' };
  const rec = hint.recommendAct;
  const topic = hint.topic;
  const street = game.street;
  const bLen = game.board?.length || 0;
  const callOrCheck = legal?.toCall > 0 ? 'call' : 'check';
  const normalizedRec = (rec === 'bet') ? 'raise' : rec;
  const normalizedAct = (actType === 'bet') ? 'raise' : actType;

  // Exact match -> celebratory instant positive feedback!
  if (normalizedRec && normalizedAct === normalizedRec) {
    const praises = {
      top_pair_value: street === 'preflop'
        ? '漂亮！庄位 A♠ K♦ 主动 2.5BB 加注，把主动权和价值牢牢抓在手里！'
        : '教科书级价值下注！面对爱跟注的街坊，好牌千万别慢打。',
      flush_beats_straight: street === 'preflop'
        ? '稳健！同花隔张便宜入池看翻牌，进退自如。'
        : bLen === 3
          ? '好算术！9 张红桃 Outs 约 36% 胜率，便宜价格稳稳买花！'
          : '霸气收价值！同花（#5）稳压顺子（#6），这锅稳稳拿捏！',
      trash_fold: '教科书级纪律！顶住沉没成本诱惑扔掉 7-2o，正是赢家和鱼玩家的分水岭！',
      open_range_btn: street === 'preflop'
        ? '精准！庄位 46% 宽范围开池，主动拿走翻后位置与范围优势！'
        : street === 'flop'
          ? '漂亮的小尺度 C-Bet！干燥 K 高面用 ⅓ 池就能低成本实现全范围优势！'
          : '精准剥削！转河牌空白张面对粘池对手放大尺度收满重价值！',
      defend_bb_range: street === 'preflop'
        ? '算得极准！约 31% 赔率门槛 vs 41% 胜率，大盲必防守 +EV！'
        : street === 'flop'
          ? '职业控池！OOP 拒绝驴打，过牌跟注留住对手全部空气诈唬！'
          : '数学胜利！14 张补强 Outs 稳接第二枪，完美演绎底池赔率实战！',
      dominated_fold: '顶级风控！避开 UTG 的 AK/AQ 支配陷阱，直接省下翻中 A 输大锅的冤枉钱！',
    };
    return {
      grade: 'perfect',
      title: hint.tier === 'advanced' ? '★ 职业级决策 (+EV)' : '★ 漂亮！教科书打法',
      detail: praises[topic] || '打法精准，完全契合本课战术要点！',
    };
  }

  // Critical teaching leaks -> trigger soft mistake guard so player sees WHY before chips commit!
  if (topic === 'top_pair_value') {
    if (street === 'preflop' && normalizedAct === 'fold') {
      return {
        grade: 'leak',
        title: '慢着！差点扔掉全桌前 3% 的顶级起手牌！',
        detail: 'A♠ K♦ 是德州扑克最强的非对子起手牌，你在庄位没人加注，应该直接加注 2.5BB 拿主动权！',
        suggestedAct: 'raise',
        suggestedLabel: '↩ 改选：加注 2.5BB',
      };
    }
    if (street === 'preflop' && normalizedAct === 'call') {
      return {
        grade: 'leak',
        title: '平跟太保守了，会白白放一堆垃圾牌免费看翻牌！',
        detail: '庄位拿 A♠ K♦ 一定要主动加注 2.5BB：既做大底池，又把弱牌赶出去。',
        suggestedAct: 'raise',
        suggestedLabel: '↩ 改选：加注 2.5BB',
      };
    }
    if (street === 'flop' && normalizedAct === 'check') {
      return {
        grade: 'leak',
        title: '中了顶对大 K 别慢打，陈叔拿弱 K 肯定愿意付钱！',
        detail: '过牌会白白错过一条街价值，还让对手免费看转牌反超——打半池直接收钱！',
        suggestedAct: 'raise',
        suggestedLabel: '↩ 改选：下注半池收价值',
      };
    }
  }

  if (topic === 'flush_beats_straight') {
    if (bLen === 3 && normalizedAct === 'fold') {
      return {
        grade: 'leak',
        title: '别弃！你手里有 9 张红桃同花听牌（约 36% 成牌率）！',
        detail: '对手只下了很小一注，赔率极其划算，跟注看转牌能赢回大底池！',
        suggestedAct: 'call',
        suggestedLabel: '↩ 改选：跟注买同花',
      };
    }
    if (bLen >= 4 && normalizedAct === 'fold') {
      return {
        grade: 'leak',
        title: '千万别弃牌！你已经做成【五张红桃同花】啦！',
        detail: '同花（#5）大过顺子（#6），你现在稳稳领先对手，应该下注收价值！',
        suggestedAct: 'raise',
        suggestedLabel: '↩ 改选：下注收同花价值',
      };
    }
  }

  if (topic === 'trash_fold' && street === 'preflop' && normalizedAct !== 'fold' && legal?.toCall > 0) {
    return {
      grade: 'leak',
      title: '停手！7♣ 2♦ 面对前位 3BB 加注跟注必亏！',
      detail: '别心疼大盲放进去的 40 块（沉没成本）——7-2 杂色落在大范围后面，果断弃牌才是赢家的选择。',
      suggestedAct: 'fold',
      suggestedLabel: '↩ 改选：果断弃牌',
    };
  }

  if (topic === 'open_range_btn') {
    if (street === 'preflop' && normalizedAct !== 'raise') {
      return {
        grade: 'leak',
        title: '方格本红灯：庄位 K♠ T♠ 落在 46% 绿色开池区！',
        detail: '放弃庄位开池权等于把免费底池和翻后位置优势拱手相让——2.5BB 果断加注开池！',
        suggestedAct: 'raise',
        suggestedLabel: '↩ 改选：庄位开池 2.5BB',
      };
    }
    if (street === 'flop' && normalizedAct === 'check') {
      return {
        grade: 'leak',
        title: '干燥 K 高静态面漏掉了高频 C-Bet 价值！',
        detail: '作为翻前进攻方你拥有明显范围优势，打 ⅓ 池小尺度持续下注几乎必赚！',
        suggestedAct: 'raise',
        suggestedLabel: '↩ 改选：⅓ 池 C-Bet',
      };
    }
  }

  if (topic === 'defend_bb_range') {
    if (street === 'preflop' && normalizedAct === 'fold') {
      return {
        grade: 'leak',
        title: '赔率算错啦！这手大盲防守是明显 +EV！',
        detail: '再补 2BB 争 6.5BB（门槛 31%），9♥ 7♥ 对抗按钮 46% 宽范围胜率超 40%，弃牌太亏！',
        suggestedAct: 'call',
        suggestedLabel: '↩ 改选：跟注防守大盲',
      };
    }
    if (street === 'flop' && legal?.toCall === 0 && normalizedAct === 'raise') {
      return {
        grade: 'leak',
        title: '无位置别「驴打」（Donk Bet）！',
        detail: '你拿顶对 9 弱踢脚，主动领打只会赶走对手的空气诈唬、撞上更强牌——先过牌留住他的 C-Bet！',
        suggestedAct: 'check',
        suggestedLabel: '↩ 改选：过牌控池',
      };
    }
    if (street === 'turn' && legal?.toCall > 0 && normalizedAct === 'fold') {
      return {
        grade: 'leak',
        title: '慢着！转牌 J♥ 给了你 9 张红桃同花 + 5 张补强 = 14 张 Outs！',
        detail: '按 2 倍法则你有约 28% 的硬听牌补强率，加上对手可能拿空气开二枪，跟注完全划算！',
        suggestedAct: 'call',
        suggestedLabel: '↩ 改选：跟注看河牌',
      };
    }
  }

  if (topic === 'dominated_fold' && street === 'preflop' && normalizedAct !== 'fold' && legal?.toCall > 0) {
    return {
      grade: 'leak',
      title: '反向隐含赔率红灯！A♦ J♦ 正在踩进 UTG 支配陷阱！',
      detail: 'UTG 11% 紧范围里满是 AK/AQ/AA/JJ：你跟进去就算翻出 A，也常常给 AK 送出一个大底池！',
      suggestedAct: 'fold',
      suggestedLabel: '↩ 改选：纪律弃牌躲坑',
    };
  }

  return { grade: 'ok', title: '✓ 可以接受', detail: `你选择了可行的替代路线（本课更推荐：${normalizedRec === 'raise' ? '下注/加注' : normalizedRec === 'fold' ? '弃牌' : callOrCheck === 'call' ? '跟注' : '过牌'}）。` };
}

// ---------------------------------------------------------------- Felt Tutorial Coach HUD Controller
export function createTutorialCoach(host, { sound, onOpenCodex, onExecuteAction, onQuizSolved, getSolvedQuizzes } = {}) {
  const root = document.createElement('aside');
  root.id = 'tutorialCoachHud';
  root.className = 'tut-academy-hud';
  root.setAttribute('aria-label', '德州扑克互动教学');
  root.hidden = true;
  host.appendChild(root);

  let collapsed = false;
  let lastState = null;
  let lastHandNo = 0;
  let lastSessionKey = '';
  let selectedMatrixPos = null;
  let inspectedMatrixHand = '';
  let selectedRingPos = 'BTN';
  let feedback = null; // { grade, title, detail, pendingMistake?: { actType, amount, suggestedAct, suggestedLabel, decisionKey } }
  let bypassedDecisionKey = '';
  let lastRenderedKey = '';
  let lastCompletedReveal = null; // { stageId, handNo, stepNo, total, tier, lessonTitle, reveal, graduation }

  function decisionKeyOf(g) {
    return `${g?.sessionKey || ''}|${g?.handNo || 0}|${g?.street || ''}|${g?.history?.length || 0}`;
  }

  function clearFeedbackIfStale(s) {
    const dk = decisionKeyOf(s?.game);
    if (feedback?.pendingMistake && feedback.pendingMistake.decisionKey !== dk) {
      feedback = null;
    }
    if (feedback && feedback.decisionKey && feedback.decisionKey !== dk && s?.heroTurn) {
      // Keep praise toast briefly until next street/decision changes
      if (feedback.handNo !== s?.game?.handNo || feedback.street !== s?.game?.street) {
        feedback = null;
      }
    }
  }

  function buildVisualWidget(s, hint) {
    const g = s.game;
    const hero = g.players[0];
    const hole = hero?.hole || [];
    const board = g.board || [];
    const legal = legalActions(g);
    const topic = hint.topic;
    const street = g.street;
    const heroCls = hole.length === 2 ? className(classOf(hole[0], hole[1])) : '';

    if (topic === 'top_pair_value') {
      if (street === 'preflop') return renderPositionRingHTML('BTN', selectedRingPos);
      const sub = street === 'flop'
        ? '一对 K 配最大踢脚 A（TPTK）· 面对粘池对手别慢打'
        : street === 'turn'
          ? '转牌 T♠ 安全 · 连打第二枪别让听牌免费看河牌'
          : '河牌 4♣ 干燥落地 · 补一记薄价值摊牌收米';
      return renderBestFiveHTML(hole, board, sub);
    }

    if (topic === 'flush_beats_straight') {
      if (street === 'preflop') {
        return `
          <div class="tut-suited-card">
            <div class="tsc-cards">${hole.map(miniCard).join('')}</div>
            <div class="tsc-tags">
              <span class="tsc-pill">♥ 同花潜力</span>
              <span class="tsc-pill">Q-9 顺子潜力</span>
              <span class="tsc-pill muted">便宜看翻牌</span>
            </div>
          </div>`;
      }
      if (board.length === 3) {
        const outsBox = renderOutsFanHTML(hole, board, 'flop');
        const oddsBox = legal.toCall > 0 ? renderPotOddsScaleHTML({ pot: g.pot, toCall: legal.toCall, estEquityPct: 36, equityLabel: '9 张红桃 (×4)' }) : '';
        return outsBox + oddsBox;
      }
      return renderFlushVsStraightHTML(hole, board);
    }

    if (topic === 'trash_fold') {
      return renderTrashAnatomyHTML(g.pot, legal.toCall || g.bigBlind * 2, g.bigBlind);
    }

    if (topic === 'open_range_btn') {
      if (street === 'preflop') {
        const pos = selectedMatrixPos || 'BTN';
        return renderRangeMatrixHTML({ selectedPos: pos, heroClass: heroCls, mode: 'rfi', compact: true, inspectedClass: inspectedMatrixHand, idPrefix: 'hud-rfi' });
      }
      return renderBoardTextureAndSprHTML(g, street) + renderBestFiveHTML(hole, board, '顶对 K 踢脚 T · 干燥面小尺度 C-Bet 后转牌放大收价值');
    }

    if (topic === 'defend_bb_range') {
      if (street === 'preflop') {
        const callAmt = legal.toCall > 0 ? legal.toCall : g.bigBlind * 2;
        return renderPotOddsScaleHTML({ pot: g.pot, toCall: callAmt, estEquityPct: 41, equityLabel: '9♥7♥ vs BTN 宽范围' });
      }
      if (street === 'flop') {
        const extra = legal.toCall > 0
          ? renderPotOddsScaleHTML({ pot: g.pot, toCall: legal.toCall, estEquityPct: 68, equityLabel: '顶对 9 面对 BTN C-Bet' })
          : `<div class="tut-concept-strip"><b>OOP 控池铁律：</b>无位置拿中等顶对先 <em>过牌</em>，避免“驴打”把对手的空气诈唬全吓跑！</div>`;
        return renderBestFiveHTML(hole, board, '顶对 9（弱踢脚）· 优先控制底池大小') + extra;
      }
      if (street === 'turn') {
        const outsBox = renderOutsFanHTML(hole, board, 'turn', { extraPairOuts: true });
        const oddsBox = legal.toCall > 0 ? renderPotOddsScaleHTML({ pot: g.pot, toCall: legal.toCall, estEquityPct: 31, equityLabel: '14 张 Outs + 摊牌价值' }) : '';
        return outsBox + oddsBox;
      }
      return renderBestFiveHTML(hole, board, '河牌所有听牌均未成 · 一对 9 是标准抓鸡牌（Bluff Catcher）');
    }

    if (topic === 'dominated_fold') {
      if (street === 'preflop') {
        const pos = selectedMatrixPos || 'UTG';
        return renderRangeMatrixHTML({ selectedPos: pos, heroClass: heroCls, mode: 'domination', compact: true, inspectedClass: inspectedMatrixHand, idPrefix: 'hud-dom' })
          + `<div class="tut-dom-warn">⚠️ <b>A♦ J♦ vs A♥ K♣ 单挑胜率仅 28%</b> · 翻出 A 反而会被对手三条街扒光！</div>`;
      }
      return renderBestFiveHTML(hole, board, '⚠️ 警示示范：虽然中了顶对 A，但踢脚 J 已被 UTG 强范围里的 AK / AQ 牢牢压制！');
    }

    return '';
  }

  function renderQuizHTML(quiz) {
    if (!quiz) return '';
    const solvedMap = getSolvedQuizzes?.() || {};
    const record = solvedMap[quiz.id] || null;
    return `
      <div class="tut-quiz ${record ? (record.correct ? 'solved-ok' : 'solved-try') : ''}">
        <div class="tq-head"><span>⚡ 随堂快问</span>${record ? `<em>${record.correct ? '✓ 已掌握' : '已解析'}</em>` : '<em>1 秒测试</em>'}</div>
        <div class="tq-prompt">${esc(quiz.prompt)}</div>
        <div class="tq-opts">
          ${quiz.options.map(opt => {
            const picked = record?.choiceId === opt.id;
            const cls = record
              ? (opt.correct ? 'is-right' : (picked ? 'is-wrong' : 'is-dim'))
              : '';
            return `<button type="button" class="tq-opt ${cls}" data-quiz-id="${esc(quiz.id)}" data-quiz-opt="${esc(opt.id)}" ${record ? 'disabled' : ''}>${esc(opt.label)}</button>`;
          }).join('')}
        </div>
        ${record ? `<div class="tq-explain">${esc(record.reply || '')}</div>` : ''}
      </div>`;
  }

  function renderFeedbackHTML() {
    if (!feedback) return '';
    if (feedback.pendingMistake) {
      const pm = feedback.pendingMistake;
      return `
        <div class="tut-guard-box" role="alert">
          <div class="tgb-title">${esc(feedback.title)}</div>
          <p class="tgb-body">${esc(feedback.detail)}</p>
          <div class="tgb-actions">
            <button type="button" class="tgb-btn fix" data-tut-fix>${esc(pm.suggestedLabel || '↩ 改用推荐打法')}</button>
            <button type="button" class="tgb-btn force" data-tut-force>执意这么打 →</button>
          </div>
        </div>`;
    }
    return `
      <div class="tut-praise-strip ${feedback.grade === 'perfect' ? 'perfect' : 'ok'}">
        <b>${esc(feedback.title)}</b>
        <span>${esc(feedback.detail)}</span>
      </div>`;
  }

  function render(force = false) {
    const s = lastState;
    if (!s || !s.game) { root.hidden = true; return; }
    const g = s.game;

    // Show post-hand lesson reveal card cleanly while waiting for "下一手" right after a tutorial hand completes!
    if (g.street === 'complete' && lastCompletedReveal && lastCompletedReveal.handNo === g.handNo && lastCompletedReveal.sessionKey === (g.sessionKey || '')) {
      const rev = lastCompletedReveal;
      const isAdv = rev.tier === 'advanced';
      const renderKey = `rev|${rev.sessionKey}|${rev.handNo}|${collapsed}`;
      if (!force && renderKey === lastRenderedKey && !root.hidden) return;
      lastRenderedKey = renderKey;
      root.className = `tut-academy-hud ${isAdv ? 'theme-advanced' : 'theme-beginner'} is-reveal ${collapsed ? 'is-collapsed' : ''}`;
      root.hidden = false;
      root.innerHTML = `
        <div class="tah-head">
          <div class="tah-title-row">
            <span class="tah-badge">${rev.graduation ? (isAdv ? '📐 进阶毕业' : '🎓 新手毕业') : `✓ 第 ${rev.stepNo}/${rev.total} 课完成`}</span>
            <b>${esc(rev.lessonTitle)}</b>
          </div>
          <button type="button" class="tah-toggle" data-tut-collapse>${collapsed ? '展开 ▴' : '收起 ▾'}</button>
        </div>
        ${collapsed ? '' : `
          <div class="tah-body">
            <div class="tut-reveal-card">
              <div class="trc-tag">${rev.graduation ? '全套实战演练通关！' : '实战 X 光复盘'}</div>
              <p>${esc(rev.reveal)}</p>
              ${rev.graduation ? `<div class="trc-grad">${isAdv ? '你已掌握位置范围、干燥面 C-Bet、大盲赔率与避开支配陷阱——接下来正式硬碰深码牌桌！' : 'Danny 的 3 堂核心入门课全部掌握！接下来牌桌将完全随机发牌，把刚学到的打法用进车库实战！'}</div>` : ''}
            </div>
          </div>`}`;
      bindEvents();
      return;
    }

    const hint = s.tutorialHint;
    if (!s.tutorialActive || !hint) {
      root.hidden = true;
      lastRenderedKey = '';
      return;
    }

    clearFeedbackIfStale(s);
    const isAdv = hint.tier === 'advanced';
    const solvedMap = getSolvedQuizzes?.() || {};
    const solvedKey = hint.quiz ? `${hint.quiz.id}:${solvedMap[hint.quiz.id]?.choiceId || ''}` : '';
    const renderKey = [
      g.sessionKey, g.handNo, g.street, g.history?.length || 0, g.pot, s.heroTurn,
      collapsed, selectedMatrixPos, inspectedMatrixHand, selectedRingPos,
      solvedKey, feedback?.title || '', Boolean(feedback?.pendingMistake),
    ].join('|');
    if (!force && renderKey === lastRenderedKey && !root.hidden) return;
    lastRenderedKey = renderKey;

    root.className = `tut-academy-hud ${isAdv ? 'theme-advanced' : 'theme-beginner'} ${collapsed ? 'is-collapsed' : ''}`;
    root.hidden = false;

    const pips = Array.from({ length: hint.total || 3 }, (_, i) => {
      const done = i + 1 < hint.stepNo;
      const cur = i + 1 === hint.stepNo;
      return `<i class="tah-pip ${done ? 'done' : ''} ${cur ? 'cur' : ''}"></i>`;
    }).join('');

    const mentorTag = isAdv ? '黑色方格本 · 进阶实战课' : 'Danny · 车库新手课';
    const visualHTML = buildVisualWidget(s, hint);
    const quizHTML = renderQuizHTML(hint.quiz);
    const fbHTML = renderFeedbackHTML();

    root.innerHTML = `
      <div class="tah-head">
        <div class="tah-title-row">
          <span class="tah-badge">${esc(mentorTag)} ${hint.stepNo}/${hint.total}</span>
          <span class="tah-pips" aria-hidden="true">${pips}</span>
        </div>
        <div class="tah-head-actions">
          <button type="button" class="tah-codex-link" data-tut-codex>${isAdv ? '范围矩阵' : '牌型图鉴'}</button>
          <button type="button" class="tah-toggle" data-tut-collapse>${collapsed ? '展开 ▴' : '收起 ▾'}</button>
        </div>
      </div>
      <div class="tah-lesson-title">
        <strong>${esc(hint.lessonTitle || hint.badge)}</strong>
        ${hint.conceptTag ? `<small>${esc(hint.conceptTag)}</small>` : ''}
      </div>
      ${collapsed ? '' : `
        <div class="tah-body">
          ${fbHTML}
          <p class="tah-note">${esc(hint.note || '')}</p>
          ${visualHTML}
          ${quizHTML}
        </div>`}`;

    bindEvents();
  }

  function bindEvents() {
    root.querySelector('[data-tut-collapse]')?.addEventListener('click', () => {
      collapsed = !collapsed;
      sound?.play('button');
      render(true);
    });
    root.querySelector('[data-tut-codex]')?.addEventListener('click', () => {
      sound?.play('button');
      const isAdv = lastState?.tutorialHint?.tier === 'advanced';
      onOpenCodex?.(isAdv ? 'ranges' : 'hands');
    });
    root.querySelectorAll('[data-pos-pick]').forEach(btn => {
      btn.addEventListener('click', () => {
        selectedRingPos = btn.dataset.posPick;
        sound?.play('button');
        render(true);
      });
    });
    root.querySelectorAll('[data-rm-pos]').forEach(btn => {
      btn.addEventListener('click', () => {
        selectedMatrixPos = btn.dataset.rmPos;
        sound?.play('button');
        render(true);
      });
    });
    root.querySelectorAll('[data-rm-hand]').forEach(btn => {
      btn.addEventListener('click', () => {
        inspectedMatrixHand = btn.dataset.rmHand;
        sound?.play('button');
        render(true);
      });
    });
    root.querySelectorAll('[data-quiz-opt]').forEach(btn => {
      btn.addEventListener('click', () => {
        const quiz = lastState?.tutorialHint?.quiz;
        if (!quiz || quiz.id !== btn.dataset.quizId) return;
        const opt = quiz.options.find(o => o.id === btn.dataset.quizOpt);
        if (!opt) return;
        sound?.play(opt.correct ? 'win' : 'button');
        onQuizSolved?.(quiz.id, { choiceId: opt.id, correct: !!opt.correct, reply: opt.reply });
        render(true);
      });
    });
    root.querySelector('[data-tut-fix]')?.addEventListener('click', () => {
      const pm = feedback?.pendingMistake;
      if (!pm) return;
      feedback = {
        grade: 'perfect',
        title: '✓ 及时调整！',
        detail: '已切换为本课推荐打法，继续感受这条行动线的威力！',
        decisionKey: pm.decisionKey,
        handNo: lastState?.game?.handNo,
        street: lastState?.game?.street,
      };
      sound?.play('win');
      const actToRun = pm.suggestedAct === 'check' ? 'call' : pm.suggestedAct;
      const amtToRun = pm.suggestedAmount;
      render(true);
      onExecuteAction?.(actToRun, amtToRun, { bypassGuard: true });
    });
    root.querySelector('[data-tut-force]')?.addEventListener('click', () => {
      const pm = feedback?.pendingMistake;
      if (!pm) return;
      bypassedDecisionKey = pm.decisionKey;
      feedback = {
        grade: 'ok',
        title: '按你的直觉执行',
        detail: '留意接下来牌面和对手摊牌的结果，实战验证刚才的判断！',
        decisionKey: pm.decisionKey,
        handNo: lastState?.game?.handNo,
        street: lastState?.game?.street,
      };
      sound?.play('button');
      render(true);
      onExecuteAction?.(pm.actType, pm.amount, { bypassGuard: true });
    });
  }

  return {
    update(s) {
      const g = s?.game;
      const curHand = g?.handNo || 0;
      const curSess = g?.sessionKey || '';

      // Capture post-hand reveal right when a tutorial hand transitions to complete
      if (g && g.street === 'complete' && g.wasScriptedHand && !s.tournament?.tutorialSkipped) {
        const spec = (s.tournament?.scriptedHands || [])[Math.max(0, (g.handNo || 1) - 1)];
        const total = s.tournament?.scriptedHands?.length || 3;
        if (spec?.postHandReveal && (!lastCompletedReveal || lastCompletedReveal.handNo !== g.handNo || lastCompletedReveal.sessionKey !== curSess)) {
          lastCompletedReveal = {
            sessionKey: curSess,
            stageId: s.careerStage?.id || '',
            handNo: g.handNo,
            stepNo: g.handNo,
            total,
            tier: spec.tier || (s.careerStage?.id === '1-2' ? 'advanced' : 'beginner'),
            lessonTitle: spec.lessonTitle || `第 ${g.handNo} 课`,
            reveal: spec.postHandReveal,
            graduation: g.handNo >= total,
          };
          feedback = null;
        }
      } else if (g && (curHand !== lastHandNo || curSess !== lastSessionKey)) {
        // New hand started: reset per-hand matrix/ring selection
        selectedMatrixPos = null;
        inspectedMatrixHand = '';
        selectedRingPos = 'BTN';
        feedback = null;
        bypassedDecisionKey = '';
        if (lastCompletedReveal && (lastCompletedReveal.handNo !== curHand || lastCompletedReveal.sessionKey !== curSess)) {
          lastCompletedReveal = null;
        }
      }
      lastHandNo = curHand;
      lastSessionKey = curSess;

      lastState = s;
      render();
    },

    /**
     * Soft UI-layer mistake guard called by dock.mjs before dispatching a human button click.
     * Returns true to allow immediate execution, or false when intercepting a clear teaching leak
     * (displaying the 1-click "改用推荐" / "执意这么打" banner inside the HUD).
     */
    interceptAction(actType, amount, { bypassGuard = false, recommendedAmount = null } = {}) {
      const s = lastState;
      if (bypassGuard || !s?.tutorialActive || !s?.tutorialHint || !s?.game) return true;
      const g = s.game;
      const dk = decisionKeyOf(g);
      if (dk === bypassedDecisionKey) return true;
      const legal = legalActions(g);
      const evalRes = evaluateTutorialAction(s.tutorialHint, actType, amount, g, legal);

      if (evalRes.grade === 'leak') {
        collapsed = false;
        feedback = {
          grade: 'leak',
          title: evalRes.title,
          detail: evalRes.detail,
          decisionKey: dk,
          handNo: g.handNo,
          street: g.street,
          pendingMistake: {
            actType,
            amount,
            suggestedAct: evalRes.suggestedAct,
            suggestedLabel: evalRes.suggestedLabel,
            suggestedAmount: recommendedAmount,
            decisionKey: dk,
          },
        };
        sound?.play('button');
        render(true);
        return false;
      }

      feedback = {
        grade: evalRes.grade,
        title: evalRes.title,
        detail: evalRes.detail,
        decisionKey: dk,
        handNo: g.handNo,
        street: g.street,
      };
      render(true);
      return true;
    },

    hide() {
      root.hidden = true;
      feedback = null;
      lastCompletedReveal = null;
      lastRenderedKey = '';
    },
    isVisible: () => !root.hidden,
  };
}
