// Opponent personalities. Every bot uses the same decision framework (strategy.mjs);
// a personality only moves its parameters. Leaks are deliberate and human-like
// (calling stations call, nits fold, maniacs barrel), never random nonsense.
// Personalities are private: the UI and the AI review never see them.

export const STYLE_DEFAULTS = {
  open: 1,          // opening-range width multiplier
  limp: 0,          // share of opens played as limps (recreational)
  flat: 0,          // preference for calling over re-raising, and looser calls preflop
  threeBet: 1,      // 3-bet (value) width multiplier
  bluff3: 1,        // light 3-bet frequency multiplier
  fourBet: 1,
  aggression: 1,    // postflop betting frequency
  bluff: 1,         // bluff ratio multiplier
  raise: 1,         // raising (check-raise / raise vs bets) multiplier
  sticky: 0,        // calling-station credit when facing bets (−0.2 … 1)
  foldBig: 0,       // over-folds against large bets (0 … 1)
  trap: 0.12,       // slow-play tendency with strong hands
  thin: 0,          // thinner value bets (lowers the value threshold)
  overbet: 0.15,    // preference for overbet sizes where they make sense
  small: 0.35,      // preference for small sizes
  sizingTell: 0,    // size correlates with hand strength (exploitable tell)
  discipline: 0.85, // defends close to minimum-defence frequency on the river
  exploit: 0.85,    // weight on opponents' observed tendencies
  noise: 0.025,     // estimation noise (mistakes)
  drawChase: 0,     // pays too much for draws
  overvalue: 0,     // overrates one-pair hands
  float: 0,         // calls in position with weak hands planning to take it away later
  tiltProne: 0.4,
  tempo: 1,         // thinking-time multiplier
};

const style = values => ({ ...STYLE_DEFAULTS, ...values });

// Normal table: recognisable recreational types plus two hidden stronger seats (see expertize).
export const PROFILES = [
  { name: 'Ethan', playbook: 'counter', risk: .18, aggression: .2, looseness: .25, color: '#84a9c0', archetype: 'nit',
    personality: style({ open: .72, threeBet: .55, bluff3: .25, fourBet: .7, aggression: .72, bluff: .35, raise: .6, sticky: -.05, foldBig: .38, trap: .22, thin: -.03, discipline: .35, overbet: 0, small: .2, noise: .03, tempo: 1.2, tiltProne: .25 }) },
  { name: 'Blake', playbook: 'creative', risk: .85, aggression: .82, looseness: .74, color: '#df9079', archetype: 'maniac',
    personality: style({ open: 2.3, flat: .22, threeBet: 2.6, bluff3: 2.8, fourBet: 1.9, aggression: 1.55, bluff: 2.1, raise: 1.85, sticky: .3, foldBig: -.15, trap: .05, overbet: .45, small: .2, discipline: .45, noise: .06, tiltProne: .85, tempo: .75 }) },
  { name: 'Oliver', playbook: 'pressure', risk: .48, aggression: .65, looseness: .34, color: '#b9a0d6', archetype: 'tag',
    personality: style({ open: 1, threeBet: 1.15, aggression: 1.15, bluff: .95, raise: 1.1, overvalue: .06, discipline: .7, noise: .03 }) },
  { name: 'Mason', playbook: 'elastic', risk: .66, aggression: .16, looseness: .94, color: '#ddbd78', archetype: 'station',
    personality: style({ open: 1.6, limp: .65, flat: .45, threeBet: .35, bluff3: .2, fourBet: .5, aggression: .55, bluff: .3, raise: .45, sticky: .9, foldBig: -.1, trap: .15, drawChase: .6, discipline: 0, noise: .05, tempo: .9, float: .2 }) },
  { name: 'Logan', playbook: 'counter', risk: .1, aggression: .12, looseness: .44, color: '#7bb9aa', archetype: 'weak-tight',
    personality: style({ open: .85, flat: .08, threeBet: .45, bluff3: .3, aggression: .6, bluff: .5, raise: .5, sticky: .18, foldBig: .45, trap: .2, discipline: .2, noise: .035, tempo: 1.15 }) },
  { name: 'Noah', playbook: 'elastic', risk: .46, aggression: .4, looseness: .65, color: '#8ca5df', archetype: 'rec',
    personality: style({ open: 1.8, limp: .6, flat: .42, threeBet: .5, bluff3: .4, aggression: .8, bluff: .7, raise: .7, sticky: .42, trap: .18, sizingTell: .55, drawChase: .3, discipline: .1, noise: .08 }) },
  { name: 'Ryder', playbook: 'creative', risk: .97, aggression: .63, looseness: .88, color: '#d990b4', archetype: 'gambler',
    personality: style({ open: 2.0, limp: .12, flat: .32, threeBet: 1.3, bluff3: 1.3, aggression: 1.25, bluff: 1.4, raise: 1.2, sticky: .2, drawChase: .5, overbet: .35, sizingTell: .35, discipline: .3, noise: .06, tiltProne: .9, tempo: .85 }) },
];

export const ADVANCED_PROFILES = [
  { name: 'Adrian', playbook: 'counter', risk: .58, aggression: .76, looseness: .34, color: '#94b9d4', personality: style({ open: .98, threeBet: 1.05, aggression: 1.05, trap: .25, discipline: .95, noise: .018, exploit: 1 }) },
  { name: 'Victor', playbook: 'creative', risk: .88, aggression: .92, looseness: .83, color: '#dc927d', personality: style({ open: 1.35, threeBet: 1.5, bluff3: 1.5, aggression: 1.35, bluff: 1.4, raise: 1.3, overbet: .35, discipline: .85, noise: .025 }) },
  { name: 'Julian', playbook: 'pressure', risk: .49, aggression: .81, looseness: .29, color: '#b6a1d9', personality: style({ open: .95, threeBet: 1.3, aggression: 1.25, bluff: 1.05, raise: 1.15, discipline: .9, noise: .02 }) },
  { name: 'Carter', playbook: 'elastic', risk: .77, aggression: .85, looseness: .76, color: '#d8b96f', personality: style({ open: 1.2, flat: .2, aggression: 1, bluff: .95, sticky: .22, float: .35, discipline: .95, noise: .022 }) },
  { name: 'Miles', playbook: 'pressure', risk: .44, aggression: .69, looseness: .27, color: '#83b9ad', personality: style({ open: .9, threeBet: 1.1, aggression: 1.2, bluff: .9, discipline: .9, noise: .02, tempo: 1.1 }) },
  { name: 'Dominic', playbook: 'creative', risk: .91, aggression: .95, looseness: .89, color: '#889ed8', personality: style({ open: 1.45, threeBet: 1.7, bluff3: 1.7, fourBet: 1.4, aggression: 1.4, bluff: 1.6, raise: 1.4, overbet: .45, discipline: .8, noise: .03, tiltProne: .6 }) },
  { name: 'Wesley', playbook: 'counter', risk: .65, aggression: .79, looseness: .38, color: '#cf93b5', personality: style({ open: 1.02, flat: .15, trap: .32, raise: 1.25, aggression: 1.05, discipline: 1, noise: .018, exploit: 1 }) },
];

// KPC Live squid-table personas: stylised, elite and aggressive. Inspired by public footage; not real strategies.
export const KPC_SQUID_PROFILES = [
  { name: 'Tom Dwan', playbook: 'creative', style: '超松凶读牌大师', risk: .94, aggression: .93, looseness: .88, color: '#e67e5f', description: '极宽范围入池，擅长连开三枪超池施压与不可思议的阻断牌抓诈。',
    personality: style({ open: 1.6, threeBet: 1.9, bluff3: 1.9, fourBet: 1.5, aggression: 1.45, bluff: 1.7, raise: 1.35, overbet: .5, float: .35, discipline: .9, exploit: 1.2, noise: .02 }) },
  { name: '谈轩 Tan Xuan', playbook: 'creative', style: '豪客统治施压', risk: .96, aggression: .96, looseness: .91, color: '#e0a958', description: 'KPC 鱿鱼王，为抢首尾双鱼敢拿任意同花与连张做 3-bet/4-bet 造大池。',
    personality: style({ open: 1.75, threeBet: 2.0, bluff3: 2.1, fourBet: 1.7, aggression: 1.4, bluff: 1.5, raise: 1.3, overbet: .4, discipline: .85, noise: .025 }) },
  { name: 'Limitless', playbook: 'pressure', style: '极化超池机器', risk: .92, aggression: .95, looseness: .82, color: '#7ea8e0', description: '线上高额鼻祖 Wiktor，翻后高频使用几何超池与全下将对手逼入绝境。',
    personality: style({ open: 1.4, threeBet: 1.5, bluff3: 1.4, aggression: 1.6, bluff: 1.6, raise: 1.4, overbet: .7, small: .15, discipline: .95, exploit: 1.1, noise: .018 }) },
  { name: 'ST Wang', playbook: 'counter', style: '慢打设伏大师', risk: .84, aggression: .86, looseness: .74, color: '#8cc7a1', description: '深筹码极擅用强牌过牌设伏（Check-Trap）与过牌加注反杀偷池者。',
    personality: style({ open: 1.25, flat: .2, threeBet: 1.1, aggression: 1.1, raise: 1.5, trap: .42, discipline: 1, noise: .018 }) },
  { name: '王烨 Wang Ye', playbook: 'elastic', style: '粘性缠打反击', risk: .86, aggression: .82, looseness: .85, color: '#c496d8', description: '翻前极难被打走，擅长有位置浮跟（Float）并在转牌河牌反客为主。',
    personality: style({ open: 1.45, flat: .32, threeBet: 1.1, aggression: 1.15, bluff: 1.2, sticky: .2, float: .55, discipline: .95, noise: .022 }) },
  { name: '臧书奴 Aaron', playbook: 'pressure', style: '精准重锤收割', risk: .78, aggression: .88, looseness: .68, color: '#7ab8c9', description: '传奇高额冠军，深谙底池赔率与鱿鱼赏金溢价，出手即是致命重注。',
    personality: style({ open: 1.15, threeBet: 1.3, aggression: 1.25, bluff: 1.05, thin: .03, overbet: .35, discipline: 1, exploit: 1.1, noise: .015 }) },
  { name: 'Elton Tsang', playbook: 'counter', style: '老辣豪客猎手', risk: .82, aggression: .84, looseness: .76, color: '#d98cb3', description: '攻守极具弹性，对无鱼玩家的绝望抢池有极准的抓诈与反加嗅觉。',
    personality: style({ open: 1.3, threeBet: 1.35, aggression: 1.2, bluff: 1.15, raise: 1.5, trap: .25, discipline: 1, exploit: 1.2, noise: .018 }) },
];

export const NORMAL_REPLACEMENT_NAMES = 'Aaron Austin Bennett Caleb Colin Dylan Elliot Felix Gavin Harvey Isaac Jasper Joel Keith Liam Nathan Owen Parker Quentin Reid Samuel Spencer Tristan Wyatt Zachary Oscar Hugo Leon Simon Tobias Grant Dean'.split(' ');

/** Stronger hidden seats on the normal table: same flavour, far fewer leaks. */
export function expertize(s) {
  return {
    ...s,
    discipline: Math.max(s.discipline, .88), noise: Math.min(s.noise, .02), exploit: Math.max(s.exploit, 1),
    sticky: s.sticky * .3, foldBig: s.foldBig * .3, drawChase: s.drawChase * .25, sizingTell: s.sizingTell * .2,
    overvalue: s.overvalue * .3, limp: s.limp * .3, open: 1 + (s.open - 1) * .6, bluff: 1 + (s.bluff - 1) * .6,
    aggression: 1 + (s.aggression - 1) * .7, threeBet: 1 + (s.threeBet - 1) * .7,
  };
}

/**
 * Resolve the personality of any saved opponent profile. Old saves only stored
 * risk/aggression/looseness/playbook: map them onto the nearest new parameters.
 */
export function resolveStyle(profile = {}, { expert = false } = {}) {
  const roster = [...PROFILES, ...ADVANCED_PROFILES, ...KPC_SQUID_PROFILES];
  let base = profile.personality || (typeof profile.style === 'object' ? profile.style : null);
  if (!base) {
    const known = roster.find(p => p.name === profile.name) || roster.find(p => ['risk', 'aggression', 'looseness'].every(k => p[k] === profile[k]));
    base = known ? (known.personality || known.style) : null;
  }
  if (!base || typeof base !== 'object') {
    const risk = profile.risk ?? .5, aggr = profile.aggression ?? .5, loose = profile.looseness ?? .5;
    base = style({
      open: .7 + loose * .9, limp: Math.max(0, loose - aggr - .2), flat: Math.max(0, loose - aggr) * .4,
      threeBet: .4 + aggr * 1.4, bluff3: .3 + aggr * 1.5, aggression: .6 + aggr * .9, bluff: .4 + aggr * 1.3 + risk * .3,
      sticky: Math.max(-.05, loose - aggr - .1), foldBig: Math.max(0, .4 - risk) * .8, discipline: .3 + risk * .4, noise: .04,
    });
  }
  const resolved = { ...STYLE_DEFAULTS, ...base };
  return expert ? expertize(resolved) : resolved;
}
