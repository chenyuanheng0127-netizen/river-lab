// Poker vocabulary shown in the UI. Common terms are written in English, the way players actually
// talk ("UTG open, BTN 3-bet, 我 call 了，flop 中了 set"); explanations around them stay in Chinese.
// Put a space between an English term and the Chinese text around it.

export const STREET_NAMES = { preflop: 'Preflop', flop: 'Flop', turn: 'Turn', river: 'River', showdown: 'Showdown', runout: 'Runout', complete: '本手结束' };

export const ACTION_NAMES = { fold: 'Fold', check: 'Check', call: 'Call', bet: 'Bet', raise: 'Raise', allin: 'All-in', blind: 'Blind', straddle: 'Straddle', limp: 'Limp' };

/** Hand categories by evaluator category index (0 = high card … 8 = straight flush). */
export const HAND_CATEGORIES = ['High Card', 'Pair', 'Two Pair', 'Trips', 'Straight', 'Flush', 'Full House', 'Quads', 'Straight Flush'];

/** Seat positions: the short form is used on the table, the long form in explanations. */
export const POSITION_NAMES = { BTN: 'Button', SB: 'Small Blind', BB: 'Big Blind', STR: 'Straddle', UTG: 'UTG', 'UTG+1': 'UTG+1', LJ: 'Lojack', HJ: 'Hijack', CO: 'Cutoff' };

/** Draw names. */
export const DRAW_NAMES = { flush: 'Flush draw', oesd: 'OESD', gutshot: 'Gutshot', doubleGutshot: 'Double gutshot', oneEnded: 'One-ended straight draw', backdoorFlush: 'Backdoor flush', backdoorStraight: 'Backdoor straight', redraw: 'Full house / Quads redraw' };

/**
 * Reference glossary (Chinese → English) for text written around the terms above.
 * Kept here so every file uses the same words.
 */
export const GLOSSARY = {
  弃牌: 'fold', 过牌: 'check', 跟注: 'call', 下注: 'bet', 加注: 'raise', 全下: 'all-in', 跛入: 'limp', 抓头: 'straddle',
  翻牌前: 'preflop', 翻牌: 'flop', 转牌: 'turn', 河牌: 'river', 摊牌: 'showdown',
  高牌: 'high card', 一对: 'pair', 两对: 'two pair', 三条: 'trips', 暗三: 'set', 顺子: 'straight', 同花: 'flush', 葫芦: 'full house', 四条: 'quads', 同花顺: 'straight flush',
  听牌: 'draw', 同花听牌: 'flush draw', 两头顺听牌: 'OESD', 卡顺: 'gutshot', 后门: 'backdoor', 成牌张数: 'outs',
  诈唬: 'bluff', 抓诈: 'bluff catch', 价值下注: 'value bet', 持续下注: 'c-bet', 底池: 'pot', 边池: 'side pot', 胜率: 'equity',
  枪口位: 'UTG', 劫持位: 'HJ (Hijack)', 低劫持位: 'LJ (Lojack)', 关煞位: 'CO (Cutoff)', 按钮位: 'BTN', 小盲: 'SB', 大盲: 'BB',
};
