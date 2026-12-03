// KPC "infinite squid" side game (rules unchanged from earlier versions so saves keep working).
//  - A round hands out players + 4 squids. Only the unique winner of the MAIN pot earns squid.
//  - First pot of a round pays 2; with 2 left the last pot pays 2; a split main pot pays none and adds +1 next hand.
//  - Squid #1–2 ×1, #3–4 ×2, #5–6 ×4, #7–8 ×6, #9+ ×8 the base unit.
//  - When all are dealt, or only one player still has none: every squidless player pays every holder his total value.

export const SQUID_BASE_BB = 50;
export const squidUnit = g => g.tableLevel === 'kpc-squid' || g.bigBlind === 200 ? 5000 : g.bigBlind * SQUID_BASE_BB;
export const squidMultiplier = index => index >= 9 ? 8 : index >= 7 ? 6 : index >= 5 ? 4 : index >= 3 ? 2 : 1;
export const squidValue = (g, index) => squidUnit(g) * squidMultiplier(index);

const isLiveSquidSeat = (g, s) => !g.players[s]?.out && !g.players[s]?.busted;
const liveSquidCount = g => g.players.filter((_, s) => isLiveSquidSeat(g, s)).length;

export function ensureSquidRound(g) {
  const n = g.players.length;
  if (!Array.isArray(g.squidCounts) || g.squidCounts.length !== n) {
    g.squidCounts = Array(n).fill(0); g.squidValues = Array(n).fill(0);
    g.squidDealt = 0; g.squidCarry = 0; g.squidFirstPending = true; g.squidSettlement = null;
  }
  if (!Array.isArray(g.squidValues) || g.squidValues.length !== n) g.squidValues = Array(n).fill(0);
  if (g.squidRewardScale !== 10) {
    const factor = 10 / (g.squidRewardScale || 1);
    g.squidValues = g.squidValues.map(v => v * factor);
    g.squidRewardScale = 10;
  }
  if (!Number.isInteger(g.squidRound) || g.squidRound < 1) g.squidRound = 1;
  if (!Number.isInteger(g.squidTotal) || g.squidTotal <= 0) g.squidTotal = Math.max(2, liveSquidCount(g)) + 4;
  if (!Number.isInteger(g.squidDealt)) g.squidDealt = 0;
  if (!Number.isInteger(g.squidCarry)) g.squidCarry = 0;
  if (typeof g.squidFirstPending !== 'boolean') g.squidFirstPending = true;
}

/** Squids the next main pot would award. */
export function nextSquidAward(g) {
  ensureSquidRound(g);
  const rem = Math.max(0, g.squidTotal - g.squidDealt);
  if (rem <= 0) return 0;
  return Math.min(rem, 1 + (g.squidCarry || 0) + (g.squidFirstPending ? 1 : 0) + (!g.squidFirstPending && rem === 2 ? 1 : 0));
}

export function squidLabel(g) {
  if (!g.squidMode) return '';
  ensureSquidRound(g);
  const rem = Math.max(0, g.squidTotal - g.squidDealt), next = nextSquidAward(g);
  const tag = g.squidFirstPending ? '首池双鱼' : rem === 2 ? '尾池双鱼' : g.squidCarry ? `Split pot 递延 +${g.squidCarry}` : `本池 ${next} 条`;
  return `无限鱿鱼 · 第 ${g.squidRound} 轮 · 已发 ${g.squidDealt}/${g.squidTotal}（${tag}）`;
}

/** Public value of winning the main pot for `seat` (only public squid counts are used). */
export function squidPotBonus(g, seat) {
  if (!g.squidMode || seat < 0 || seat >= g.players.length) return 0;
  ensureSquidRound(g);
  const award = nextSquidAward(g);
  if (!award) return 0;
  const mine = g.squidCounts[seat] || 0;
  let added = 0;
  for (let i = 1; i <= award; i++) added += squidValue(g, mine + i);
  const otherZeros = g.squidCounts.filter((c, i) => i !== seat && isLiveSquidSeat(g, i) && c === 0).length;
  const payers = Math.max(1, Math.min(otherZeros, Math.ceil(otherZeros * 0.65)));
  let bonus = added * payers;
  if (mine === 0) {
    const others = g.squidValues.reduce((sum, v, i) => i === seat ? sum : sum + (v || 0), 0);
    const rem = g.squidTotal - g.squidDealt;
    const urgency = otherZeros <= 1 ? 1 : rem <= 3 ? 0.85 : 0.5;
    bonus += (others + squidUnit(g) * Math.max(2, g.squidDealt)) * urgency;
  } else if (otherZeros === 1) bonus += (g.squidValues[seat] || 0) * 0.75;
  return Math.round(bonus);
}

/** How badly a seat needs a pot (0..1): squidless near settlement, or one squid from a multiplier jump. */
export function squidNeed(g, seat) {
  if (!g.squidMode) return 0;
  ensureSquidRound(g);
  const mine = g.squidCounts[seat] || 0, left = g.squidTotal - g.squidDealt;
  const zeros = g.squidCounts.filter((c, i) => isLiveSquidSeat(g, i) && c === 0).length;
  const doublePot = g.squidFirstPending || left === 2 || (g.squidCarry || 0) > 0;
  if (mine === 0) return zeros <= 2 || left <= 3 ? 1 : doublePot ? 0.85 : 0.65;
  return mine === 2 || mine === 4 || mine === 6 ? 0.75 : doublePot ? 0.6 : 0.35;
}

function settle(g, reason, log) {
  ensureSquidRound(g);
  const holders = g.squidCounts.flatMap((c, s) => c > 0 && !g.players[s]?.out ? [s] : []);
  const zeros = g.squidCounts.flatMap((c, s) => c === 0 && isLiveSquidSeat(g, s) ? [s] : []);
  const payments = [];
  const totalClaim = holders.reduce((sum, h) => sum + (g.squidValues[h] || 0), 0);
  const unit = g.chipUnit || 10;
  for (const payer of zeros) {
    const avail = g.players[payer].stack;
    if (avail <= 0 || totalClaim <= 0) continue;
    if (avail >= totalClaim) {
      for (const holder of holders) {
        const amount = g.squidValues[holder];
        if (amount <= 0) continue;
        g.players[payer].stack -= amount; g.players[holder].stack += amount;
        payments.push({ from: payer, to: holder, amount });
        log(holder, 'squid-payout', amount, { from: payer });
      }
    } else {
      let rem = avail;
      holders.forEach((holder, idx) => {
        const share = idx === holders.length - 1 ? rem : Math.min(rem, Math.floor((avail * (g.squidValues[holder] / totalClaim)) / unit) * unit);
        if (share <= 0) return;
        rem -= share;
        g.players[payer].stack -= share; g.players[holder].stack += share;
        payments.push({ from: payer, to: holder, amount: share });
        log(holder, 'squid-payout', share, { from: payer });
      });
    }
  }
  const total = payments.reduce((s, p) => s + p.amount, 0);
  g.squidSettlement = {
    round: g.squidRound, reason, unit: squidUnit(g),
    holders: holders.map(s => ({ seat: s, name: g.players[s].name, count: g.squidCounts[s], value: g.squidValues[s] })),
    zeros: zeros.map(s => g.players[s].name), payments, total,
  };
  const detail = holders.map(s => `${g.players[s].name} ×${g.squidCounts[s]}`).join('、') || '无人有鱼';
  g.squidCounts = Array(g.players.length).fill(0);
  g.squidValues = Array(g.players.length).fill(0);
  g.squidDealt = 0; g.squidCarry = 0; g.squidFirstPending = true;
  g.squidRound += 1; g.squidTotal = Math.max(2, liveSquidCount(g)) + 4;
  return `${reason}：${detail}；${zeros.length} 人无鱼，合计结算 ${total} 筹码`;
}

/** Called once per finished hand with the main pot. Returns a human-readable event. */
export function updateSquidRound(g, mainPot, log) {
  ensureSquidRound(g);
  const remaining = g.squidTotal - g.squidDealt;
  const winners = mainPot?.winners || [];
  const unique = winners.length === 1 ? winners[0] : null;
  const notes = [];
  let award = 0;
  if (unique === null) {
    if (remaining > 1) g.squidCarry += 1;
    notes.push('Split main pot：无人得鱼，下一手 +1 条');
  } else if (remaining > 0) {
    award = nextSquidAward(g);
    const before = g.squidValues[unique];
    for (let i = 0; i < award; i++) { g.squidCounts[unique] += 1; g.squidValues[unique] += squidValue(g, g.squidCounts[unique]); }
    g.squidDealt += award; g.squidCarry = 0;
    notes.push(`${g.players[unique].name} 得 ${award} 条鱿鱼（累计 ${g.squidCounts[unique]} 条，新增价值 ${g.squidValues[unique] - before}）`);
  }
  g.squidFirstPending = false;
  const zeros = g.squidCounts.filter((c, s) => isLiveSquidSeat(g, s) && c === 0).length, left = g.squidTotal - g.squidDealt;
  g.squidSettlement = null;
  if (left <= 0 || (zeros === 1 && left > 0)) notes.push(settle(g, left <= 0 ? '本轮鱿鱼已发完' : '只剩一人没有鱿鱼', log));
  g.squidEvent = notes.join('；');
  g.squidAward = unique !== null && award ? { seat: unique, count: award } : null;
  return g.squidEvent;
}
