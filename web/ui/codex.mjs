import { evaluate, scoreCards, parseCard, suitOf, rankOf, classOf, className } from '../core/cards.mjs';
import { drawInfo } from '../core/probability.mjs';
import { CAREER_CAST } from '../core/personalities.mjs';
import { STAGES, STAGE_BY_ID } from '../core/career.mjs';
import { getAchievementSummary } from '../core/achievements.mjs';
import { renderChipShelf, openChipInspector } from './chips.mjs';
import { renderRangeMatrixHTML } from './tutorial-coach.mjs';
import { trophySVG, ensureTrophyDefs } from './trophies.mjs';
import { esc, miniCard, initials, money } from './format.mjs';

const RANK_CHARS_ZH = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];

const HAND_LADDER = [
  {
    rank: 1, key: 'royal', zh: '皇家同花顺', en: 'Royal Flush',
    cards: ['As', 'Ks', 'Qs', 'Js', 'Ts'],
    note: '同花色的 10-J-Q-K-A，德州扑克绝对天花板，永不输牌。',
  },
  {
    rank: 2, key: 'sf', zh: '同花顺', en: 'Straight Flush',
    cards: ['9h', '8h', '7h', '6h', '5h'],
    note: '五张连续数字且同花色，罕见巨无霸；最大张决定谁更大。',
  },
  {
    rank: 3, key: 'quads', zh: '四条（金刚）', en: 'Four of a Kind',
    cards: ['Kd', 'Kh', 'Ks', 'Kc', '9d'],
    note: '四张相同数字加一张杂牌，几乎稳赢全桌。',
  },
  {
    rank: 4, key: 'fh', zh: '葫芦（满堂红）', en: 'Full House',
    cards: ['Qd', 'Qh', 'Qs', '7c', '7s'],
    note: '三条带一对；比大小时先比「三条」那组数字，再比对子。',
  },
  {
    rank: 5, key: 'flush', zh: '同花', en: 'Flush',
    callout: '同花 > 顺子',
    cards: ['Ah', 'Jh', '8h', '4h', '2h'],
    note: '五张花色完全相同，数字不用连起来。记住：同花大过顺子！',
  },
  {
    rank: 6, key: 'straight', zh: '顺子', en: 'Straight',
    cards: ['9c', '8d', '7s', '6h', '5c'],
    note: '五张数字连续但花色不同（A-2-3-4-5 是最小顺子，10-J-Q-K-A 最大）。',
  },
  {
    rank: 7, key: 'trips', zh: '三条', en: 'Three of a Kind',
    callout: '三条 > 两对 > 一对',
    cards: ['Ts', 'Td', 'Tc', 'Ah', '4s'],
    note: '三张相同数字。手握一对撞中暗三（Set）最隐蔽，容易赢到大底池。',
  },
  {
    rank: 8, key: 'twopair', zh: '两对', en: 'Two Pair',
    cards: ['Ks', 'Kd', '8h', '8c', 'As'],
    note: '两组对子加一张踢脚；小心公共牌本身带对子时的「公对踢脚」别看花眼。',
  },
  {
    rank: 9, key: 'pair', zh: '一对', en: 'One Pair',
    cards: ['Ad', 'Ac', 'Qh', '9s', '5d'],
    note: '两张相同数字加三张踢脚；对子相同时比最大踢脚，公对不代表你有大牌。',
  },
  {
    rank: 10, key: 'high', zh: '高牌', en: 'High Card',
    cards: ['As', 'Jd', '9c', '6h', '3s'],
    note: '既无对子也无顺子/同花，纯比手中与公共牌拼出的最大单张。',
  },
];

const CAST_META = [
  ['danny', 'Danny', '1-1', '合租室友与复盘搭档', '会把翻前范围画在餐巾纸上。'],
  ['llin', 'Tony Lin', '1-3', '线上赏金赛对手', '留意他如何用大筹码施压短码。'],
  ['oldRay', '老 Ray', '2-1', '维加斯牌桌前辈', '会等对手下注，再看他收回手的节奏。'],
  ['sora', 'Sora', '2-1', '带着胶片相机的牌友', '少说话，记得每个人在转牌的下注尺寸。'],
  ['yeGe', '烨哥', '2-3', '直播桌对手', '有位置时愿意跟一枪，把决定留到转牌。'],
  ['marcus', 'Marcus', '3-1', '比佛利私局的常客', '前位平跟的底池尤其值得记下来。'],
  ['victor', 'Victor', '3-1', '洛杉矶私局牌友', '身后还有跟注者时，小心他的挤压加注。'],
  ['elena', 'Elena', '3-2', '私局东道主', '开口报价前会把整桌人的筹码数一遍。'],
  ['llinus', 'Linus Loeliger', '4-1', '线上高额桌对手', '大底池里，价值下注与诈唬看起来几乎一样。'],
  ['galfond', 'Phil Galfond', '4-1', '单挑桌对手', '河牌前会重新检查整条下注线。'],
  ['jungleman', 'Jungleman', '4-1', '高额单挑对手', '连续过牌后仍可能打出高强度反击。'],
  ['arron', '老臧', '4-2', '亚太巡回的分股伙伴', '薄价值下注时依然用大尺寸。'],
  ['alton', 'Elton Tsang', '4-2', '亚太巡回对手', '深码局里尤其留意他的反加。'],
  ['mateos', 'Adrian Mateos', '4-3', '欧洲主赛对手', '能抓住过宽的开池范围连续再加注。'],
  ['chidwick', 'Stephen Chidwick', '5-2', '豪客赛桌对手', '奖金跳级时细看他针对中码的尺度。'],
  ['fedor', 'Fedor Holz', '5-2', '豪客赛桌对手', '阻断牌会影响他的河牌下注选择。'],
  ['ivey', 'Phil Ivey', '5-4', '世界锦标赛对手', '留意他在两次下注之间观察了谁。'],
  ['negreanu', 'Daniel Negreanu', '5-4', '世界锦标赛对手', '边聊边读牌，常用小注争取薄价值。'],
];

const CROWNS = [
  ['4-2', 'taipei', 'WPT/APT 台北主赛冠军', '青玉鎏银双耳尊 · 亚洲王冠'],
  ['4-3', 'barcelona', 'EPT 巴塞罗那主赛冠军', '曜银黑桃尖碑 · 欧洲王冠'],
  ['5-2', 'trident', 'Triton $100K 超级豪客主赛', '玄武岩纯金三叉戟'],
  ['5-4', 'bracelet', 'WSOP $10,000 世界锦标赛主赛', '世界冠军金手链'],
];

function careerPage(career) {
  ensureTrophyDefs();
  const cleared = new Set(career.completedStages);
  return `<section class="dossier-record"><h4>Justin <small>ID · Justinian</small></h4>
    <dl><div><dt>生涯资金</dt><dd>$${money(career.bankroll)}</dd></div>
    <div><dt>已过关卡</dt><dd>${STAGES.filter(s => cleared.has(s.id)).length} / 16</dd></div></dl>
    <h5>四项大满贯</h5><ol>${CROWNS.map(([id, trophyId, name, prize]) => `<li class="${cleared.has(id) ? 'won' : ''}">
      <span class="dossier-seal dossier-trophy" aria-hidden="true">${trophySVG(trophyId, { locked: !cleared.has(id), compact: true })}</span><div><strong>${name}</strong>
      <small>${prize} · ${id}</small></div><em>${cleared.has(id) ? '已夺冠' : '待夺冠'}</em></li>`).join('')}</ol></section>`;
}

function liveEvaluation(game) {
  const hero = game?.players?.[0];
  const hole = hero?.hole || [];
  const board = game?.board || [];
  if (hole.length !== 2) return null;

  if (board.length >= 3) {
    const combined = [...hole, ...board];
    const rawScore = scoreCards(combined);
    const ev = evaluate(combined);
    let rank = 10;
    if (ev.category === 8 && ev.kickers[0] === 14) rank = 1;
    else rank = [10, 9, 8, 7, 6, 5, 4, 3, 2][ev.category] ?? 10;
    const row = HAND_LADDER.find(x => x.rank === rank);
    const draws = board.length < 5 ? drawInfo(hole, board, false) : null;
    return {
      rank,
      score: rawScore,
      title: `你当前手中：${row?.zh || '高牌'}`,
      detail: board.length < 5 && draws?.draws?.length
        ? '已成牌型如下方高亮，同时还有听牌机会可升级成更大牌。'
        : '下方金色高亮行就是你目前的成牌大小位置。',
      hole,
      board,
      draws: draws?.draws || [],
    };
  }

  // Preflop plain-language guidance
  const r0 = rankOf(hole[0]), r1 = rankOf(hole[1]);
  const hi = Math.max(r0, r1), lo = Math.min(r0, r1);
  const suited = suitOf(hole[0]) === suitOf(hole[1]);
  const pair = r0 === r1;
  const hiCh = RANK_CHARS_ZH[hi], loCh = RANK_CHARS_ZH[lo];
  if (pair) {
    return {
      rank: 9,
      title: `你当前手中：口袋对子 ${hiCh}${loCh}（已自带一对）`,
      detail: hi >= 9
        ? '翻牌前自带大对子！已经比对手两张高牌都要大。'
        : '中小对子翻牌前就是「一对」，翻牌再撞到同数字就能变成「三条」。',
      hole,
      board: [],
      draws: [],
    };
  }
  return {
    rank: 10,
    title: `你当前手中：${hiCh}${loCh}${suited ? ' 同花' : ' 杂色'}（高牌起步）`,
    detail: suited
      ? '两张花色相同：翻牌只要再凑到 3 张同花色就能做成「同花」（比顺子还大）。'
      : (hi >= 10 && lo >= 9 ? '两张大高张：翻牌凑到对子就是好顶对；没中牌时别硬撑。' : '翻牌前暂未成对，看公共牌能否配出对子或顺子再决定投入。'),
    hole,
    board: [],
    draws: [],
  };
}

function resolveEncounteredCast(career, game) {
  const unlocked = new Set();
  const livePlayers = game?.players || [];
  for (const p of livePlayers) {
    if (!p) continue;
    const id = String(p.id || '').replace(/Trap$/, '');
    unlocked.add(id);
    unlocked.add(p.name);
    for (const [key, val] of Object.entries(CAREER_CAST)) {
      if (key === 'elenaTrap' || key === 'marcusTrap') continue;
      if (val.name === p.name) unlocked.add(key);
    }
  }
  if (career?.started) {
    const completed = new Set(career.completedStages || []);
    const curStage = STAGE_BY_ID[career.currentStageId];
    const curOrder = curStage?.order ?? 1;
    const curAct = curStage?.act ?? 1;
    for (const s of STAGES) {
      const reached = completed.has(s.id)
        || s.id === career.currentStageId
        || (s.order < curOrder && (!s.route || s.route === career.route))
        || (s.act < curAct && (!s.route || s.route === career.route));
      if (!reached) continue;
      for (const opp of [...(s.opponents || []), ...(s.huOpponents || [])]) {
        const clean = String(opp).replace(/Trap$/, '');
        unlocked.add(clean);
      }
    }
    // Once 1-1 begins, Danny is standing beside you as coach, so keep Danny unlocked.
    if (career.started || curOrder >= 1) unlocked.add('danny');
  }
  return unlocked;
}

export function createCodexDrawer(root, { getGame, getCareer, getStage, getSession, onOpenMedals, sound, onRender, onFoldToCorner } = {}) {
  let open = false;
  let activeTab = 'hands';
  let lastState = null;
  let proactiveCoachBanner = '';
  let matrixPos = 'BTN';
  let matrixHand = '';

  let pro = false;
  function syncIdentity() {
    const career = getCareer?.() || lastState?.career;
    const stage = STAGE_BY_ID[career?.currentStageId] || getStage?.() || lastState?.careerStage;
    const nextPro = Boolean(career?.started && (stage?.order >= 3 || career.completedStages?.length >= 2));
    if (nextPro !== pro) activeTab = nextPro ? 'career' : 'hands';
    pro = nextPro;
    const name = pro ? '牌手档案' : '随身手记';
    const peek = root?.ownerDocument?.getElementById('codexPeekBtn');
    if (peek && peek.querySelector('.cpb-title')?.textContent !== name) {
      peek.querySelector('.cpb-title').textContent = name;
      peek.title = name + '（T）';
      peek.setAttribute('aria-label', name);
    }
    peek?.classList.toggle('is-dossier', pro);
    root?.classList.toggle('is-dossier', pro);
    root?.setAttribute('aria-label', name);
  }

  function render() {
    if (!root) return;
    const game = getGame?.() || lastState?.game || null;
    const career = getCareer?.() || lastState?.career || null;
    const stage = getStage?.() || lastState?.careerStage || lastState?.tournament || null;

    let bodyHTML = '';
    if (activeTab === 'career') {
      bodyHTML = careerPage(career);
    } else if (activeTab === 'medals') {
      bodyHTML = '<div class="codex-medals-host" id="codexMedalsHost"></div>';
    } else if (activeTab === 'ranges') {
      const heroHole = game?.players?.[0]?.hole || [];
      const heroCls = heroHole.length === 2 ? className(classOf(heroHole[0], heroHole[1])) : '';
      bodyHTML = `
        <div class="codex-live-banner">
          <div class="clb-top">
            <strong>13×13 位置开池与防守范围矩阵</strong>
            ${heroCls ? `<span class="rm-badge">当前手牌 · ${esc(heroCls)}</span>` : ''}
          </div>
          <p>点击上方座位切换开池松紧（UTG 11% → BTN 46% → BB 防守），点击任意一格查看该起手牌排名与决策建议。</p>
        </div>
        ${renderRangeMatrixHTML({ selectedPos: matrixPos, heroClass: heroCls, mode: 'rfi', compact: false, inspectedClass: matrixHand, idPrefix: 'codex' })}
        <div class="codex-math-cards">
          <div class="cmc-card">
            <h5>4-2 听牌速算法（Outs → 胜率）</h5>
            <div class="cmc-row"><span>花顺双听（15 outs）</span><b>翻牌 54% / 转牌 33%</b></div>
            <div class="cmc-row"><span>同花听牌（9 outs）</span><b>翻牌 35% / 转牌 20%</b></div>
            <div class="cmc-row"><span>两头顺听（8 outs）</span><b>翻牌 32% / 转牌 17%</b></div>
            <div class="cmc-row"><span>卡顺听牌（4 outs）</span><b>翻牌 17% / 转牌 9%</b></div>
            <div class="cmc-row"><span>口袋对中暗三（2 outs）</span><b>翻牌 8% / 转牌 4%</b></div>
          </div>
          <div class="cmc-card">
            <h5>常见下注尺度 · 底池赔率门槛</h5>
            <div class="cmc-row"><span>面对 ⅓ 池下注</span><b>需 ≥ 20% 胜率</b></div>
            <div class="cmc-row"><span>面对 ½ 池下注</span><b>需 ≥ 25% 胜率</b></div>
            <div class="cmc-row"><span>面对 ⅔ 池下注</span><b>需 ≥ 29% 胜率</b></div>
            <div class="cmc-row"><span>面对满池下注</span><b>需 ≥ 33% 胜率</b></div>
            <div class="cmc-row"><span>SPR 分界线</span><b>＜3 全下 · 3-6 控池 · ＞6 深筹</b></div>
          </div>
        </div>`;
    } else if (activeTab === 'hands') {
      const live = liveEvaluation(game);
      const liveBanner = live ? `
        <div class="codex-live-banner">
          <div class="clb-top">
            <strong>${esc(live.title)}</strong>
            <div class="clb-cards">${live.hole.map(miniCard).join('')}${live.board.length ? `<span class="muted" style="margin:0 3px">+</span>${live.board.map(miniCard).join('')}` : ''}</div>
          </div>
          <p>${esc(live.detail)}</p>
          ${live.draws.length ? `<div class="codex-draw-chips">${live.draws.map(d => `<span class="codex-draw-chip">差 ${d.outs} 张凑成 ${esc(d.label)}</span>`).join('')}</div>` : ''}
        </div>` : `
        <div class="codex-live-banner">
          <div class="clb-top"><strong>牌型实时探测就绪</strong></div>
          <p>发到手牌后，这里会自动高亮你当前的牌型并提示差几张听牌。</p>
        </div>`;

      const ladderHTML = HAND_LADDER.map(row => {
        const hit = live && live.rank === row.rank;
        const cards = row.cards.map(c => miniCard(parseCard(c))).join('');
        return `
          <div class="codex-rank-row ${hit ? 'live-hit' : ''}">
            <div class="crr-head">
              <div class="crr-title">
                <span class="crr-num">#${row.rank}</span>
                <b>${esc(row.zh)}</b>
                <small>${esc(row.en)}</small>
                ${row.callout ? `<span class="codex-callout">${esc(row.callout)}</span>` : ''}
              </div>
              <div class="crr-cards">${cards}</div>
            </div>
            <div class="crr-note">${esc(row.note)}</div>
          </div>`;
      }).join('');

      const refHTML = `
        <details class="codex-ref" open>
          <summary>起手牌强弱速查（发到这两张牌该怎么选）</summary>
          <div class="codex-ref-body">
            <div><b>顶级起手（AA / KK / QQ）：</b>拿到直接加注做大底池，是最强起手牌。</div>
            <div><b>强力高张（AK / AQ / JJ / TT）：</b>翻牌前主动加注抢底池，翻牌命中顶对就能打价值。</div>
            <div><b>潜力同花连张（QJ 同花 / 98 同花）：</b>位置好、底池便宜时可以跟进看翻牌，中顺子或同花能赢大池。</div>
            <div><b>新手必弃垃圾牌（72 杂色 / 83 杂色）：</b>既不成对也不连不同花，直接点「弃牌」省下筹码。</div>
          </div>
        </details>
        <details class="codex-ref" open>
          <summary>位置优势与 4 个基本动作</summary>
          <div class="codex-ref-body">
            <div><b>D 庄位（Button）最后说话最占便宜：</b>你能先看清前面所有人弃牌、跟注还是加注，再做决定。</div>
            <div><b>弃牌 (Fold)：</b>牌太差，不花冤枉钱；好牌手八成时间都在弃牌。</div>
            <div><b>过牌 (Check)：</b>没人下注时免费看下一张公共牌。</div>
            <div><b>跟注 (Call)：</b>掏出和对手一样的筹码继续看牌。</div>
            <div><b>加注 (Raise)：</b>手里有好牌把底池做大，或者施压逼对手弃掉中等牌。</div>
          </div>
        </details>`;

      bodyHTML = `${liveBanner}<div class="codex-ladder">${ladderHTML}</div>${refHTML}`;
    } else {
      const unlocked = resolveEncounteredCast(career, game);
      const cardsHTML = CAST_META.map(([id, alias, fallbackStage, relation, style]) => {
        const cast = CAREER_CAST[id] || {};
        const first = STAGES.find(s => s.id === fallbackStage || [...(s.opponents || []), ...(s.huOpponents || [])]
          .some(opp => String(opp).replace(/Trap$/, '').toLowerCase() === id.toLowerCase()));
        const firstLabel = first?.id || fallbackStage;
        const isUnlocked = unlocked.has(id) || unlocked.has(alias)
          || (career?.started && STAGE_BY_ID[career.currentStageId]?.order >= first?.order);
        const ini = initials(alias);
        if (!isUnlocked) {
          return `
            <div class="codex-cast-card locked">
              <div class="codex-cast-av"><span>?</span></div>
              <div class="codex-cast-meta">
                <h4>未遭遇人物</h4>
                <div class="ccm-stage">${esc(firstLabel)} 登场</div>
                <div class="ccm-line">推进生涯剧情或在赛场同桌相遇后解锁完整人物档案。</div>
              </div>
            </div>`;
        }
        return `
          <div class="codex-cast-card">
            <div class="codex-cast-av" style="--tone:${esc(cast.color || '#c8ab6e')}">
              <span class="mono">${esc(ini.text)}</span>
              <canvas class="figure" data-fig="${esc(alias)}" data-tone="${esc(cast.color || '#c8ab6e')}" aria-hidden="true"></canvas>
            </div>
            <div class="codex-cast-meta">
              <h4>${esc(alias)}</h4>
              <div class="ccm-line"><b>与 Justin</b> · ${esc(relation)}</div>
              <div class="ccm-line"><b>已知牌风：</b>${esc(style)}</div>
              <div class="ccm-stage">首次记录：${esc(firstLabel)}</div>
            </div>
          </div>`;
      }).join('');
      bodyHTML = `<div class="codex-cast-grid">${cardsHTML}</div>`;
    }

    const tabs = pro ? [['career', '大满贯与生涯'], ['ranges', '范围与赔率'], ['cast', '对手情报库'], ['hands', '牌型速查'], ['medals', '筹码']]
      : [['hands', '牌型与新手指南'], ['ranges', '范围与赔率'], ['cast', '人物档案'], ['medals', '筹码']];
    const stageLabel = stage?.title ? `${stage.id} · ${stage.title}` : '自由牌桌随时查阅';
    const coachStrip = proactiveCoachBanner ? `
      <div class="codex-proactive-strip">
        <span>${esc(proactiveCoachBanner)}</span>
        <button class="codex-fold-corner-btn" id="codexFoldCornerBtn" type="button">记住了，收拢到左下桌角 ↙</button>
      </div>` : '';
    root.innerHTML = `
      <div class="codex-head">
        <div>
          <h3>${pro ? 'Justinian · 职业牌手档案' : '随身手记'}</h3>
          <small>${esc(stageLabel)}</small>
        </div>
        <button class="codex-close" id="codexCloseBtn" type="button" aria-label="关闭">×</button>
      </div>
      ${coachStrip}
      <div class="codex-tabs" role="tablist">
        ${tabs.map(([id, label]) => `<button class="codex-tab ${activeTab === id ? 'active' : ''}"
          data-codex-tab="${id}" type="button" role="tab" aria-selected="${activeTab === id}">${label}</button>`).join('')}
      </div>
      <div class="codex-body">${bodyHTML}</div>`;

    root.querySelector('#codexCloseBtn')?.addEventListener('click', () => close({ foldToCorner: Boolean(proactiveCoachBanner) }));
    root.querySelector('#codexFoldCornerBtn')?.addEventListener('click', () => {
      sound?.play('button');
      close({ foldToCorner: true });
    });
    root.querySelectorAll('[data-codex-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        activeTab = btn.dataset.codexTab;
        sound?.play('button');
        render();
      });
    });
    root.querySelectorAll('[data-rm-pos]').forEach(btn => {
      btn.addEventListener('click', () => {
        matrixPos = btn.dataset.rmPos;
        sound?.play('button');
        render();
      });
    });
    root.querySelectorAll('[data-rm-hand]').forEach(btn => {
      btn.addEventListener('click', () => {
        matrixHand = btn.dataset.rmHand;
        sound?.play('button');
        render();
      });
    });

    if (activeTab === 'medals') {
      const medalHost = root.querySelector('#codexMedalsHost');
      if (medalHost) {
        const sessionObj = getSession?.() || lastState?.session || (career ? { career } : {});
        const achSum = getAchievementSummary(sessionObj);
        renderChipShelf(medalHost, achSum, {
          limit: 12,
          sound,
          onOpenFullShowcase: () => {
            close();
            onOpenMedals?.();
          },
        });
      }
    }

    onRender?.();
    if (typeof document !== 'undefined') {
      document.dispatchEvent(new CustomEvent('codex:rendered', { detail: { tab: activeTab } }));
    }
  }

  function openDrawer(tab, { coachBanner = '' } = {}) {
    syncIdentity();
    activeTab = tab || (pro ? 'career' : 'hands');
    proactiveCoachBanner = coachBanner || '';
    open = true;
    root.hidden = false;
    root.classList.remove('folding-corner');
    root.classList.toggle('compact-coach', Boolean(proactiveCoachBanner));
    render();
    requestAnimationFrame(() => {
      root.classList.add('open');
      const hitRow = root.querySelector('.codex-rank-row.live-hit');
      hitRow?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' });
    });
    sound?.play('button');
  }

  function close({ foldToCorner = false } = {}) {
    if (!open && root.hidden) return;
    open = false;
    const wasProactive = Boolean(proactiveCoachBanner) || foldToCorner;
    proactiveCoachBanner = '';
    root.classList.remove('open');
    if (wasProactive) {
      root.classList.add('folding-corner');
      onFoldToCorner?.();
    }
    setTimeout(() => {
      if (!open) {
        root.classList.remove('folding-corner', 'compact-coach');
        root.hidden = true;
      }
    }, 320);
  }

  function toggle(tab) {
    if (open && (!tab || tab === activeTab)) close();
    else openDrawer(tab);
  }

  return {
    open: openDrawer,
    openProactive(bannerText = 'Danny 已替你摊开手绘牌型手记') {
      openDrawer('hands', { coachBanner: bannerText });
    },
    close,
    toggle,
    inspectMedal: item => openChipInspector(item, { sound }),
    isOpen: () => open,
    isProactiveOpen: () => open && Boolean(proactiveCoachBanner),
    refresh(state) {
      if (state) lastState = state;
      syncIdentity();
      if (open) render();
    },
  };
}
