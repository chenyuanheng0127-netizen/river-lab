const fractions = { third: 1 / 3, half: .5, three: .75, fivefour: 1.25, pot: 1, double: 2, triple: 3 };
const labels = { third: '⅓ pot', half: '½ pot', three: '¾ pot', fivefour: '5/4 pot', pot: '1 pot', double: '2 倍超池', triple: '3 倍超池' };
const clamp = (n, min, max) => Math.max(min, Math.min(max, n));

export function roundRaiseTo(desired, legal) {
  const unit = legal.chipUnit || 10;
  return clamp(Math.round(desired / unit) * unit, legal.minRaiseTo, legal.maxRaiseTo);
}

export function createDecisionClock() {
  let accumulated = 0, activeSince = null, lastNow = 0;
  const time = now => lastNow = Math.max(lastNow, Number.isFinite(now) ? now : lastNow);
  return {
    setActive(active, now) {
      now = time(now);
      if (!active && activeSince !== null) { accumulated += now - activeSince; activeSince = null; }
      if (active && activeSince === null) activeSince = now;
    },
    elapsed(now) { return Math.min(120000, accumulated + (activeSince === null ? 0 : time(now) - activeSince)); },
  };
}

export function potPreset(g, legal, size) {
  const player = g.players[g.actor];
  if (!player) return null;
  if (!legal.canRaise || legal.toCall > player.stack || (size !== 'all' && !Object.hasOwn(fractions, size))) return null;
  const ownBet = player.bet, toCall = legal.toCall, potAfterCall = g.pot + toCall;
  const unit = legal.chipUnit || 10;
  const extra = size === 'all' ? null : potAfterCall * fractions[size];
  const desiredRaiseTo = size === 'all' ? legal.maxRaiseTo : ownBet + toCall + extra;
  const roundedRaiseTo = Math.round(desiredRaiseTo / unit) * unit;
  const raiseTo = size === 'all' ? legal.maxRaiseTo : roundRaiseTo(desiredRaiseTo, legal);
  const contribution = raiseTo - ownBet, actualExtra = contribution - toCall;
  const adjustment = roundedRaiseTo < legal.minRaiseTo ? 'minimum' : roundedRaiseTo > legal.maxRaiseTo ? 'all-in' : null;
  const rounded = size !== 'all' && roundedRaiseTo !== desiredRaiseTo;
  const allIn = raiseTo === legal.maxRaiseTo;
  const fullMinimum = g.currentBet < g.bigBlind ? g.bigBlind : g.currentBet + (g.minRaise || g.bigBlind);
  const shortAllIn = allIn && raiseTo < fullMinimum;
  let description;
  if (size === 'all') description = `All-in：本次投入 ${contribution}，本轮总额 ${raiseTo}。`;
  else {
    description = toCall > 0
      ? `${labels[size]} raise：先 call ${toCall}，call 后 pot ${potAfterCall} × ${Number(fractions[size].toFixed(4))} ≈ ${Number(extra.toFixed(2))}；`
      : `${labels[size]} ${g.currentBet ? 'raise' : 'bet'}：当前 pot ${g.pot} × ${Number(fractions[size].toFixed(4))} ≈ ${Number(extra.toFixed(2))}；`;
    if (rounded) description += `按 ${unit} 筹码单位取整；`;
    description += `本轮总额 ${raiseTo}，本次投入 ${contribution}。`;
    if (adjustment === 'minimum') description += `目标总额 ${desiredRaiseTo} 低于最低合法额，已调至 ${raiseTo}。`;
    if (adjustment === 'all-in') description += `目标总额 ${desiredRaiseTo} 超过可用筹码，已调为 all-in ${raiseTo}。`;
    if (adjustment || rounded) description += `实际${toCall > 0 || ownBet > 0 ? '在 call 外加' : ' bet'} ${actualExtra}（${toCall ? 'call 后' : '当前'} pot 的 ${(actualExtra / Math.max(1, potAfterCall) * 100).toFixed(1)}%）。`;
  }
  if (shortAllIn) description += '这次 all-in 不足一次完整 raise。';
  return { raiseTo, contribution, toCall, potAfterCall, desiredRaiseTo, rounded, chipUnit: unit, actualFraction: actualExtra / Math.max(1, potAfterCall), adjustment, allIn, shortAllIn, description };
}

export function thinkingPlan(g, legal, rng = Math.random) {
  const p = g.players[g.actor];
  const call = Math.min(legal.toCall, p.stack), beforeBet = Math.max(g.bigBlind, g.pot - call);
  const raises = g.history.filter(h => h.street === g.street && h.type === 'raise').length;
  const pressure = Math.min(2, call / beforeBet) * 550 + Math.min(1, call / Math.max(1, p.stack)) * 700;
  const complexity = Math.min(1900, pressure + Math.max(0, raises - 1) * 300);
  const random = () => clamp(Number(rng()) || 0, 0, 1);
  const jitter = random() * 1400, extraPause = random() < .1 ? 600 : 0;
  const delayMs = Math.round(clamp(1250 + (g.street === 'preflop' ? 150 : 350) + complexity + jitter + extraPause, 1200, 5800));
  const opening = ['观察牌面', '看了看 pot', '考虑行动'];
  const later = ['整理筹码', '再次确认 bet size', '重新看了看牌面'];
  return { delayMs, stages: [
    { atMs: 0, label: opening[Math.min(opening.length - 1, Math.floor(random() * opening.length))] },
    { atMs: Math.round(delayMs * .52), label: later[Math.min(later.length - 1, Math.floor(random() * later.length))] },
  ] };
}

/** Timing that matches what is being decided: snap folds preflop, quick routine checks, slower big spots. */
export function humanTempo(game, legal, action) {
  const preflop = game.street === 'preflop';
  const big = legal.toCall > Math.max(game.bigBlind * 6, game.pot * 0.5);
  if (action.type === 'fold') return preflop && !big ? 0.32 : big ? 0.9 : 0.6;
  if (action.type === 'check') return preflop ? 0.45 : 0.62;
  if (action.type === 'call') return big ? 1.15 : preflop ? 0.7 : 0.9;
  return big || !preflop ? 1.1 : 0.85; // bets and raises
}
