// Opponent personalities & real-world high-stakes legends.
// Every bot uses the same decision framework (strategy.mjs); a personality tunes its parameters,
// including solver/exploitative extensions and Beverly Hills private-game collusion coordination.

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
  sticky: 0,        // calling-station credit when facing bets (-0.2 ... 1)
  foldBig: 0,       // over-folds against large bets (0 ... 1)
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
  // ---- Elite & Solver-Pro extensions
  blockerSkill: 0,    // exact combinatorial river blocker/unblocker bluffing & hero-calling
  cappedPunish: 0,    // capped-range detection & geometric turn/river overbets
  tellExploit: 0,     // exploits observed Hero sizing tells & cbet-then-giveup leaks
  checkRaiseProt: 0,  // balanced OOP check-raise protection on caller-favorable textures
  icmSkill: 0,        // tournament ICM bubble-factor survival & big-stack bullying
  bountySkill: 0,     // PKO bounty equity conversion
  collusionTeam: null,// private-game partner tag (used in Act 3 Beverly Hills collusion stages)
  tier: 'reg',        // 'rookie' | 'rec' | 'reg' | 'pro' | 'genius'
};

export const TIER_ORDER = { rookie: 1, rec: 2, reg: 3, pro: 4, genius: 5 };

const style = values => ({ ...STYLE_DEFAULTS, ...values });

// Keep the original recreational baselines for rookie tables and early Career casts.
const clubArchetypes = [
  { name: 'Ethan', playbook: 'counter', risk: .18, aggression: .2, looseness: .25, color: '#84a9c0', archetype: 'nit',
    personality: style({ tier: 'rec', open: .72, threeBet: .55, bluff3: .25, fourBet: .7, aggression: .72, bluff: .35, raise: .6, sticky: -.05, foldBig: .38, trap: .22, thin: -.03, discipline: .35, overbet: 0, small: .2, noise: .03, tempo: 1.2, tiltProne: .25 }) },
  { name: 'Blake', playbook: 'creative', risk: .85, aggression: .82, looseness: .74, color: '#df9079', archetype: 'maniac',
    personality: style({ tier: 'rec', open: 2.3, flat: .22, threeBet: 2.6, bluff3: 2.8, fourBet: 1.9, aggression: 1.55, bluff: 2.1, raise: 1.85, sticky: .3, foldBig: -.15, trap: .05, overbet: .45, small: .2, discipline: .45, noise: .06, tiltProne: .85, tempo: .75 }) },
  { name: 'Oliver', playbook: 'pressure', risk: .48, aggression: .65, looseness: .34, color: '#b9a0d6', archetype: 'tag',
    personality: style({ tier: 'reg', open: 1, threeBet: 1.15, aggression: 1.15, bluff: .95, raise: 1.1, overvalue: .06, discipline: .7, noise: .03 }) },
  { name: 'Mason', playbook: 'elastic', risk: .66, aggression: .16, looseness: .94, color: '#ddbd78', archetype: 'station',
    personality: style({ tier: 'rec', open: 1.6, limp: .65, flat: .45, threeBet: .35, bluff3: .2, fourBet: .5, aggression: .55, bluff: .3, raise: .45, sticky: .9, foldBig: -.1, trap: .15, drawChase: .6, discipline: 0, noise: .05, tempo: .9, float: .2 }) },
  { name: 'Logan', playbook: 'counter', risk: .1, aggression: .12, looseness: .44, color: '#7bb9aa', archetype: 'weak-tight',
    personality: style({ tier: 'rec', open: .85, flat: .08, threeBet: .45, bluff3: .3, aggression: .6, bluff: .5, raise: .5, sticky: .18, foldBig: .45, trap: .2, discipline: .2, noise: .035, tempo: 1.15 }) },
  { name: 'Noah', playbook: 'elastic', risk: .46, aggression: .4, looseness: .65, color: '#8ca5df', archetype: 'rec',
    personality: style({ tier: 'rec', open: 1.8, limp: .6, flat: .42, threeBet: .5, bluff3: .4, aggression: .8, bluff: .7, raise: .7, sticky: .42, trap: .18, sizingTell: .55, drawChase: .3, discipline: .1, noise: .08 }) },
  { name: 'Ryder', playbook: 'creative', risk: .97, aggression: .63, looseness: .88, color: '#d990b4', archetype: 'gambler',
    personality: style({ tier: 'rec', open: 2.0, limp: .12, flat: .32, threeBet: 1.3, bluff3: 1.3, aggression: 1.25, bluff: 1.4, raise: 1.2, sticky: .2, drawChase: .5, overbet: .35, sizingTell: .35, discipline: .3, noise: .06, tiltProne: .9, tempo: .85 }) },
];

export const PROFILES = clubArchetypes.map(p => ({
  ...p,
  personality: expertize({ ...p.personality, playbook: p.playbook, archetype: p.archetype }),
}));

export const ADVANCED_PROFILES = [
  { name: 'Adrian', playbook: 'counter', risk: .58, aggression: .76, looseness: .34, color: '#94b9d4', personality: style({ tier: 'reg', open: .98, threeBet: 1.05, aggression: 1.05, trap: .25, discipline: .95, noise: .018, exploit: 1, blockerSkill: .45, checkRaiseProt: .45, icmSkill: .5 }) },
  { name: 'Victor', playbook: 'creative', risk: .88, aggression: .92, looseness: .83, color: '#dc927d', personality: style({ tier: 'pro', open: 1.35, threeBet: 1.5, bluff3: 1.5, aggression: 1.35, bluff: 1.4, raise: 1.3, overbet: .35, discipline: .85, noise: .022, cappedPunish: .55, tellExploit: .55, icmSkill: .6 }) },
  { name: 'Julian', playbook: 'pressure', risk: .49, aggression: .81, looseness: .29, color: '#b6a1d9', personality: style({ tier: 'reg', open: .95, threeBet: 1.3, aggression: 1.25, bluff: 1.05, raise: 1.15, discipline: .9, noise: .02, blockerSkill: .4, checkRaiseProt: .5 }) },
  { name: 'Carter', playbook: 'elastic', risk: .77, aggression: .85, looseness: .76, color: '#d8b96f', personality: style({ tier: 'reg', open: 1.2, flat: .2, aggression: 1, bluff: .95, sticky: .22, float: .35, discipline: .95, noise: .022, tellExploit: .45 }) },
  { name: 'Miles', playbook: 'pressure', risk: .44, aggression: .69, looseness: .27, color: '#83b9ad', personality: style({ tier: 'reg', open: .9, threeBet: 1.1, aggression: 1.2, bluff: .9, discipline: .9, noise: .02, tempo: 1.1, icmSkill: .55 }) },
  { name: 'Dominic', playbook: 'creative', risk: .91, aggression: .95, looseness: .89, color: '#889ed8', personality: style({ tier: 'pro', open: 1.45, threeBet: 1.7, bluff3: 1.7, fourBet: 1.4, aggression: 1.4, bluff: 1.6, raise: 1.4, overbet: .45, discipline: .8, noise: .025, tiltProne: .6, cappedPunish: .6 }) },
  { name: 'Wesley', playbook: 'counter', risk: .65, aggression: .79, looseness: .38, color: '#cf93b5', personality: style({ tier: 'pro', open: 1.02, flat: .15, trap: .32, raise: 1.25, aggression: 1.05, discipline: 1, noise: .018, exploit: 1, blockerSkill: .55, checkRaiseProt: .55 }) },
].map(p => ({
  ...p,
  personality: {
    ...p.personality, tier: 'pro', playbook: p.playbook,
    blockerSkill: .72 + .28 * p.personality.blockerSkill, cappedPunish: .74 + .26 * p.personality.cappedPunish,
    checkRaiseProt: .68 + .32 * p.personality.checkRaiseProt, tellExploit: .7 + .3 * p.personality.tellExploit,
  },
}));

// KPC Live Jeju Squid-table legends (exported under both KPC_SQUID_PROFILES and GPC_SQUID_PROFILES).
export const KPC_SQUID_PROFILES = [
  { name: 'Tom Dwan', playbook: 'creative', style: '传奇超松凶读牌天才', risk: .95, aggression: .94, looseness: .88, color: '#e67e5f', description: '网名 durrrr，世界高额桌最具想象力的传奇天才，极宽范围入池、连开三枪超池施压与神级阻断牌抓诈。',
    personality: style({ tier: 'genius', open: 1.58, threeBet: 1.88, bluff3: 1.92, fourBet: 1.52, aggression: 1.48, bluff: 1.68, raise: 1.4, overbet: .58, float: .44, discipline: .96, exploit: 1.28, noise: .012, blockerSkill: .97, cappedPunish: .94, tellExploit: .96, checkRaiseProt: .78, icmSkill: .86, bountySkill: .82 }) },
  { name: '谭轩', playbook: 'creative', style: 'KPC 豪客统治施压', risk: .96, aggression: .96, looseness: .91, color: '#e0a958', description: '济州岛 KPC 血战鱿鱼局核心焦点，为抢首尾双鱼敢拿任意同花连张做 3-bet/4-bet 造百万大池。',
    personality: style({ tier: 'pro', open: 1.72, threeBet: 1.95, bluff3: 2.05, fourBet: 1.68, aggression: 1.42, bluff: 1.5, raise: 1.32, overbet: .48, discipline: .88, exploit: 1.1, noise: .02, blockerSkill: .65, cappedPunish: .8, tellExploit: .7, checkRaiseProt: .6, icmSkill: .85, bountySkill: .9 }) },
  { name: 'Boundless', playbook: 'pressure', style: '极化超池机器', risk: .92, aggression: .95, looseness: .82, color: '#7ea8e0', description: '东欧线上超高额鼻祖，翻后高频使用几何超池与全下把封顶范围逼入绝境。',
    personality: style({ tier: 'genius', open: 1.38, threeBet: 1.52, bluff3: 1.48, fourBet: 1.42, aggression: 1.58, bluff: 1.58, raise: 1.42, overbet: .82, small: .18, discipline: .98, exploit: 1.18, noise: .012, blockerSkill: .9, cappedPunish: 1.0, tellExploit: .85, checkRaiseProt: .85, icmSkill: .92, bountySkill: .85 }) },
  { name: 'TS Wang', playbook: 'counter', style: '慢打设伏大师', risk: .84, aggression: .86, looseness: .74, color: '#8cc7a1', description: '亚洲深筹名将，极擅用强牌过牌设伏与过牌加注反杀偷池者。',
    personality: style({ tier: 'pro', open: 1.24, flat: .22, threeBet: 1.12, aggression: 1.12, raise: 1.52, trap: .42, discipline: 1, exploit: 1.1, noise: .016, blockerSkill: .75, cappedPunish: .6, tellExploit: .8, checkRaiseProt: .92, icmSkill: .8, bountySkill: .7 }) },
  { name: '烨哥', playbook: 'elastic', style: '粘性缠打反击', risk: .86, aggression: .82, looseness: .85, color: '#c496d8', description: '翻前极难被打走，擅长有位置浮跟并在转河牌反客为主。',
    personality: style({ tier: 'pro', open: 1.42, flat: .3, threeBet: 1.12, aggression: 1.18, bluff: 1.22, sticky: .18, float: .58, discipline: .95, exploit: 1.1, noise: .018, blockerSkill: .7, cappedPunish: .7, tellExploit: .85, checkRaiseProt: .68, icmSkill: .75, bountySkill: .78 }) },
  { name: '老臧', playbook: 'pressure', style: '华语传奇重锤', risk: .78, aggression: .88, looseness: .68, color: '#7ab8c9', description: '臧书奴 Aaron Zang，百万美金豪客赛冠军传奇，深谙底池赔率、薄价值与鱿鱼罚金溢价，出手稳准狠。',
    personality: style({ tier: 'genius', open: 1.15, threeBet: 1.32, bluff3: 1.2, fourBet: 1.28, aggression: 1.25, bluff: 1.08, thin: .04, overbet: .42, discipline: 1, exploit: 1.22, noise: .011, blockerSkill: .88, cappedPunish: .82, tellExploit: .92, checkRaiseProt: .82, icmSkill: .96, bountySkill: .95 }) },
  { name: 'Elton Tsang', playbook: 'counter', style: '老辣豪客猎手', risk: .82, aggression: .84, looseness: .76, color: '#d98cb3', description: '亚洲超高额常青树，对失衡偷池与绝望抢鱼有极准的抓诈与反加嗅觉。',
    personality: style({ tier: 'pro', open: 1.28, threeBet: 1.35, aggression: 1.22, bluff: 1.18, raise: 1.48, trap: .26, discipline: 1, exploit: 1.2, noise: .015, blockerSkill: .82, cappedPunish: .75, tellExploit: .88, checkRaiseProt: .8, icmSkill: .88, bountySkill: .85 }) },
].map(p => ({ ...p, personality: { ...p.personality, tier: 'genius', playbook: p.playbook } }));
export const GPC_SQUID_PROFILES = KPC_SQUID_PROFILES;

// Career Mode recurring characters & world circuit regulars.
export const CAREER_CAST = {
  danny: {
    id: 'danny', name: 'Danny', role: '阿罕布拉合租死党 · 算力怪咖', color: '#e2a366', playbook: 'pressure', risk: .76, aggression: .82, looseness: .58,
    personality: style({ tier: 'pro', open: 1.24, flat: .16, threeBet: 1.38, bluff3: 1.42, fourBet: 1.25, aggression: 1.28, bluff: 1.26, raise: 1.24, discipline: .88, exploit: 1.08, noise: .02, blockerSkill: .72, cappedPunish: .74, icmSkill: .76, bountySkill: .8, tempo: .88 }),
  },
  // Legacy cast key preserved for standalone puzzle compatibility
  north: {
    id: 'north', name: 'Danny', role: '合租死党 · Solver 复盘搭档', color: '#74b8c8', playbook: 'pressure', risk: .74, aggression: .88, looseness: .52,
    personality: style({ tier: 'genius', open: 1.14, threeBet: 1.45, bluff3: 1.52, fourBet: 1.35, aggression: 1.34, bluff: 1.28, raise: 1.32, small: .52, overbet: .52, thin: .03, discipline: .98, exploit: 1.15, noise: .013, blockerSkill: .88, cappedPunish: .88, tellExploit: .78, checkRaiseProt: .88, icmSkill: .88, bountySkill: .9, tempo: .85 }),
  },
  sora: {
    id: 'sora', name: 'Sora', role: '维加斯夜行女牌手 · 35mm 胶片客', color: '#a89bd8', playbook: 'counter', risk: .52, aggression: .76, looseness: .36,
    personality: style({ tier: 'pro', open: 1.02, threeBet: 1.22, bluff3: 1.18, fourBet: 1.18, aggression: 1.16, bluff: 1.04, raise: 1.22, thin: .03, discipline: 1.0, exploit: 1.15, noise: .014, tiltProne: .12, blockerSkill: .82, cappedPunish: .72, tellExploit: .85, checkRaiseProt: .84, icmSkill: .96, bountySkill: .88, tempo: 1.05 }),
  },
  oldRay: {
    id: 'oldRay', name: '老 Ray', role: '维加斯老派读牌前辈', color: '#c8b288', playbook: 'counter', risk: .48, aggression: .72, looseness: .34,
    personality: style({ tier: 'pro', open: .94, flat: .16, threeBet: 1.08, bluff3: 1.0, aggression: 1.08, bluff: .98, raise: 1.28, trap: .3, thin: .03, discipline: .96, exploit: 1.22, noise: .016, tiltProne: .15, blockerSkill: .76, cappedPunish: .65, tellExploit: .95, checkRaiseProt: .86, icmSkill: .9, bountySkill: .75, tempo: 1.18 }),
  },
  elena: {
    id: 'elena', name: 'Elena', role: '穆赫兰道私局操盘女主人（Sora 真身）', color: '#d47c8e', playbook: 'counter', risk: .86, aggression: .9, looseness: .62,
    personality: style({ tier: 'genius', open: 1.24, flat: .18, threeBet: 1.48, bluff3: 1.46, fourBet: 1.38, aggression: 1.34, bluff: 1.3, raise: 1.38, trap: .3, thin: .04, overbet: .52, discipline: 1.0, exploit: 1.3, noise: .01, tiltProne: .08, blockerSkill: .95, cappedPunish: .92, tellExploit: .98, checkRaiseProt: .9, icmSkill: .94, bountySkill: .86, tempo: 1.0 }),
  },
  elenaTrap: {
    id: 'elenaTrap', name: 'Sora', role: '被黎姐强令上桌的女牌手（欠分合约）', color: '#d47c8e', playbook: 'counter', risk: .9, aggression: .94, looseness: .66,
    personality: style({ tier: 'genius', open: 1.3, flat: .26, threeBet: 1.72, bluff3: 1.68, fourBet: 1.52, aggression: 1.4, bluff: 1.38, raise: 1.48, trap: .36, thin: .04, overbet: .58, discipline: 1.0, exploit: 1.32, noise: .009, tiltProne: .04, blockerSkill: .96, cappedPunish: .96, tellExploit: .98, checkRaiseProt: .92, collusionTeam: 'beverly' }),
  },
  marcus: {
    id: 'marcus', name: 'Marcus', role: '前华尔街量化交易员 · 私局执行搭档', color: '#7a8ea8', playbook: 'pressure', risk: .8, aggression: .85, looseness: .58,
    personality: style({ tier: 'pro', open: 1.22, flat: .2, threeBet: 1.48, bluff3: 1.45, fourBet: 1.3, aggression: 1.28, bluff: 1.32, raise: 1.34, trap: .24, overbet: .42, discipline: .9, exploit: 1.15, noise: .016, tiltProne: .65, blockerSkill: .78, cappedPunish: .8, tellExploit: .82, checkRaiseProt: .74, icmSkill: .82 }),
  },
  marcusTrap: {
    id: 'marcusTrap', name: 'Marcus', role: '比佛利伙牌前位搭档', color: '#7a8ea8', playbook: 'pressure', risk: .88, aggression: .92, looseness: .66,
    personality: style({ tier: 'genius', open: 1.28, flat: .34, threeBet: 1.72, bluff3: 1.65, fourBet: 1.48, aggression: 1.36, bluff: 1.4, raise: 1.45, trap: .32, overbet: .52, discipline: .96, exploit: 1.25, noise: .012, tiltProne: .2, blockerSkill: .88, cappedPunish: .9, tellExploit: .9, checkRaiseProt: .84, collusionTeam: 'beverly' }),
  },
  vivian: {
    id: 'vivian', name: '黎姐', role: '华人社交组局红人 · 双天鹅胸针', color: '#c99a6b', playbook: 'elastic', risk: .82, aggression: .86, looseness: .84,
    personality: style({ tier: 'pro', open: 1.42, flat: .34, threeBet: 1.1, aggression: 1.24, bluff: 1.48, raise: 1.2, sticky: .3, overbet: .46, discipline: .78, exploit: 1.05, noise: .024, tiltProne: .35, blockerSkill: .6, cappedPunish: .62, tellExploit: .8 }),
  },
  vivianTrap: {
    id: 'vivianTrap', name: '黎姐', role: '穆赫兰道做马庄家', color: '#c99a6b', playbook: 'pressure', risk: .86, aggression: .9, looseness: .8,
    personality: style({ tier: 'genius', open: 1.36, flat: .3, threeBet: 1.6, bluff3: 1.55, fourBet: 1.3, aggression: 1.3, bluff: 1.42, raise: 1.36, overbet: .5, discipline: .9, exploit: 1.2, noise: .016, blockerSkill: .78, cappedPunish: .8, tellExploit: .86, collusionTeam: 'beverly' }),
  },
  victorTrap: {
    id: 'victorTrap', name: 'Victor', role: '比佛利暖场桌挤压枪手', color: '#b58d6b', playbook: 'pressure', risk: .82, aggression: .88, looseness: .6,
    personality: style({ tier: 'pro', open: 1.24, flat: .24, threeBet: 1.62, bluff3: 1.58, fourBet: 1.35, aggression: 1.32, bluff: 1.32, raise: 1.36, discipline: .9, exploit: 1.18, noise: .018, blockerSkill: .74, cappedPunish: .78, tellExploit: .84, collusionTeam: 'beverly' }),
  },
  llin: {
    id: 'llin', name: 'Tony Lin', role: 'GGPoker 大使 · 世界豪客超新星', color: '#6b9be0', playbook: 'pressure', risk: .86, aggression: .94, looseness: .64,
    personality: style({ tier: 'genius', open: 1.22, threeBet: 1.56, bluff3: 1.62, fourBet: 1.5, aggression: 1.46, bluff: 1.42, raise: 1.42, small: .5, overbet: .72, thin: .045, discipline: 1.0, exploit: 1.26, noise: .01, tiltProne: .12, blockerSkill: .96, cappedPunish: .98, tellExploit: .94, checkRaiseProt: .95, icmSkill: .96, bountySkill: .92, tempo: .88 }),
  },
  ghostK: {
    id: 'ghostK', name: 'Kasper', role: '北欧线上高额传奇 ghost_k', color: '#8ab5b0', playbook: 'creative', risk: .9, aggression: .92, looseness: .68,
    personality: style({ tier: 'genius', open: 1.3, threeBet: 1.52, bluff3: 1.58, fourBet: 1.48, aggression: 1.42, bluff: 1.48, raise: 1.48, trap: .3, thin: .04, overbet: .68, float: .4, discipline: 1.0, exploit: 1.2, noise: .01, tiltProne: .08, blockerSkill: 1.0, cappedPunish: .95, tellExploit: .88, checkRaiseProt: .94, icmSkill: .92, bountySkill: .88, tempo: .92 }),
  },
  victor: {
    id: 'victor', name: 'Victor', role: '私局外围组局掮客', color: '#b58d6b', playbook: 'pressure', risk: .72, aggression: .8, looseness: .48,
    personality: style({ tier: 'pro', open: 1.08, threeBet: 1.28, bluff3: 1.2, aggression: 1.22, bluff: 1.12, raise: 1.22, discipline: .92, exploit: 1.18, noise: .018, blockerSkill: .7, cappedPunish: .72, tellExploit: .86, checkRaiseProt: .72, icmSkill: .88, bountySkill: .92 }),
  },
  llinus: {
    id: 'llinus', name: 'Linus Loeliger', role: 'LLinusLLove · 瑞士线上高额常客', color: '#b8ab82', playbook: 'counter', risk: .78, aggression: .85, looseness: .53,
    personality: style({ tier: 'genius', open: 1.10, threeBet: 1.35, bluff3: 1.37, fourBet: 1.34, small: .56, overbet: .53, discipline: 1, noise: .006, tiltProne: .04, blockerSkill: .99, cappedPunish: .95, checkRaiseProt: 1, icmSkill: .82, tempo: 1.08 }),
  },
  galfond: {
    id: 'galfond', name: 'Phil Galfond', role: 'OMGClayAiken · 美国单挑名将、Run It Once 创办人', color: '#b7aa8a', playbook: 'counter', risk: .71, aggression: .76, looseness: .62,
    personality: style({ tier: 'genius', flat: .24, threeBet: 1.18, trap: .32, thin: .035, float: .34, discipline: 1, exploit: 1.28, noise: .009, tiltProne: .05, blockerSkill: .96, tellExploit: .91, checkRaiseProt: .97, icmSkill: .80, tempo: 1.20 }),
  },
  jungleman: {
    id: 'jungleman', name: 'Jungleman', role: 'Dan Cates · 美国高额单挑高手', color: '#d09b64', playbook: 'creative', risk: .92, aggression: .94, looseness: .72,
    personality: style({ tier: 'genius', open: 1.38, threeBet: 1.56, bluff3: 1.64, fourBet: 1.46, aggression: 1.43, bluff: 1.44, raise: 1.51, overbet: .67, float: .38, discipline: .97, exploit: 1.25, blockerSkill: .92, cappedPunish: .99, checkRaiseProt: .97, icmSkill: .83, tempo: .85 }),
  },
  mateos: {
    id: 'mateos', name: 'Adrian Mateos', role: '西班牙锦标赛名将 · 翻前挤压高手', color: '#8caed2', playbook: 'pressure', risk: .82, aggression: .93, looseness: .61,
    personality: style({ tier: 'genius', open: 1.24, flat: -.08, threeBet: 1.78, bluff3: 1.69, fourBet: 1.52, aggression: 1.34, small: .48, discipline: .98, noise: .012, blockerSkill: .91, cappedPunish: .88, icmSkill: .97, bountySkill: .92, tempo: .91 }),
  },
  chidwick: {
    id: 'chidwick', name: 'Stephen Chidwick', role: '英国豪客赛常客 · 决赛桌奖金跳级专家', color: '#91abad', playbook: 'counter', risk: .80, aggression: .86, looseness: .50,
    personality: style({ tier: 'genius', threeBet: 1.32, fourBet: 1.36, aggression: 1.21, overbet: .44, thin: .037, discipline: 1, exploit: 1.20, noise: .005, tiltProne: .02, blockerSkill: .96, cappedPunish: .94, checkRaiseProt: .96, icmSkill: .99, bountySkill: .90, tempo: 1.12 }),
  },
  fedor: {
    id: 'fedor', name: 'Fedor Holz', role: '德国豪客赛冠军 · 河牌阻断诈唬高手', color: '#c5ab83', playbook: 'creative', risk: .89, aggression: .91, looseness: .63,
    personality: style({ tier: 'genius', open: 1.20, threeBet: 1.44, bluff3: 1.58, fourBet: 1.50, aggression: 1.31, bluff: 1.48, overbet: .71, discipline: .99, exploit: 1.19, noise: .011, blockerSkill: 1, cappedPunish: .97, icmSkill: .96, bountySkill: .89, tempo: .92 }),
  },
  koon: {
    id: 'koon', name: 'Jason Koon', role: '美国 Triton 多冠王 · 深码豪客赛老将', color: '#8ebba7', playbook: 'pressure', risk: .84, aggression: .89, looseness: .57,
    personality: style({ tier: 'genius', open: 1.16, threeBet: 1.40, fourBet: 1.38, aggression: 1.30, raise: 1.34, discipline: 1, exploit: 1.22, noise: .009, tiltProne: .06, blockerSkill: .93, tellExploit: .93, checkRaiseProt: .94, icmSkill: .98, bountySkill: .87, tempo: 1.02 }),
  },
  ivey: {
    id: 'ivey', name: 'Phil Ivey', role: '十冠时期的 WSOP 传奇 · 现场读牌大师', color: '#a797b4', playbook: 'counter', risk: .85, aggression: .88, looseness: .60,
    personality: style({ tier: 'genius', flat: .22, threeBet: 1.40, fourBet: 1.36, trap: .34, bluff: 1.25, overbet: .56, thin: .04, discipline: 1, exploit: 1.36, noise: .006, tiltProne: .03, blockerSkill: 1.0, tellExploit: 1.0, cappedPunish: .97, icmSkill: .94, tempo: 1.18 }),
  },
  brenner: {
    id: 'brenner', name: 'Lukas Brenner', role: '主赛决赛桌筹码第一 · 德国线上常规桌出身', color: '#7f93b0', playbook: 'pressure', risk: .80, aggression: .90, looseness: .58,
    personality: style({ tier: 'genius', open: 1.2, threeBet: 1.45, fourBet: 1.3, aggression: 1.35, bluff: 1.2, overbet: .5, thin: .04, discipline: 1, exploit: 1.2, noise: .01, blockerSkill: .92, cappedPunish: .9, icmSkill: .96, tempo: .82 }),
  },
  park: {
    id: 'park', name: 'Park Ji-ho', role: '主赛决赛桌 · 韩国年轻牌手', color: '#8aa39a', playbook: 'creative', risk: .86, aggression: .9, looseness: .66,
    personality: style({ tier: 'genius', open: 1.3, threeBet: 1.5, bluff3: 1.5, aggression: 1.38, bluff: 1.36, discipline: .9, exploit: 1.1, noise: .016, tiltProne: .3, icmSkill: .8 }),
  },
  vidal: {
    id: 'vidal', name: 'Ana Vidal', role: '主赛决赛桌 · 唯一第二次坐上这张桌子的人', color: '#a88b9c', playbook: 'counter', risk: .62, aggression: .78, looseness: .44,
    personality: style({ tier: 'genius', open: 1.0, flat: .2, threeBet: 1.15, trap: .32, thin: .045, discipline: 1, exploit: 1.28, noise: .008, tiltProne: .04, blockerSkill: .95, tellExploit: .96, icmSkill: .98, tempo: 1.12 }),
  },
  rocha: {
    id: 'rocha', name: 'Mateus Rocha', role: '主赛决赛桌 · 巴西深码老手', color: '#7da07a', playbook: 'elastic', risk: .74, aggression: .8, looseness: .6,
    personality: style({ tier: 'genius', open: 1.15, flat: .3, float: .5, small: .6, thin: .04, discipline: .96, exploit: 1.18, noise: .012, checkRaiseProt: .86, icmSkill: .9 }),
  },
  kowalski: {
    id: 'kowalski', name: 'Dale Kowalski', role: '主赛决赛桌 · 俄亥俄业余选手', color: '#b49a7c', playbook: 'elastic', risk: .58, aggression: .48, looseness: .7,
    personality: style({ tier: 'pro', open: 1.12, flat: .42, sticky: .32, aggression: .9, bluff: .8, discipline: .86, exploit: .95, noise: .03, tiltProne: .22, icmSkill: .72 }),
  },
  gallagher: {
    id: 'gallagher', name: 'Niamh Gallagher', role: '主赛决赛桌 · 爱尔兰锦标赛常客', color: '#c08a6e', playbook: 'pressure', risk: .78, aggression: .86, looseness: .55,
    personality: style({ tier: 'genius', open: 1.18, threeBet: 1.36, aggression: 1.28, bluff: 1.18, overbet: .42, discipline: .98, exploit: 1.22, noise: .011, blockerSkill: .9, icmSkill: .95 }),
  },
  hale: {
    id: 'hale', name: 'Walter Hale', role: '两条金手链 · 终局单挑的对手', color: '#a08a72', playbook: 'counter', risk: .84, aggression: .86, looseness: .58,
    personality: style({ tier: 'genius', flat: .24, threeBet: 1.38, fourBet: 1.34, trap: .36, bluff: 1.22, overbet: .55, thin: .045, discipline: 1, exploit: 1.36, noise: .006, tiltProne: .02, blockerSkill: 1.0, tellExploit: 1.0, cappedPunish: .97, icmSkill: .96, tempo: 1.2 }),
  },
  haddad: {
    id: 'haddad', name: 'Samir Haddad', role: '主赛决赛桌 · 法国豪客赛老将', color: '#9a96a8', playbook: 'counter', risk: .66, aggression: .76, looseness: .48,
    personality: style({ tier: 'genius', open: 1.02, threeBet: 1.2, trap: .3, thin: .04, discipline: 1, exploit: 1.24, noise: .009, blockerSkill: .9, icmSkill: .97, tempo: 1.05 }),
  },
  negreanu: {
    id: 'negreanu', name: 'Daniel Negreanu', role: '六冠时期的 WSOP 名将 · 健谈的薄价值高手', color: '#c89576', playbook: 'elastic', risk: .70, aggression: .78, looseness: .68,
    personality: style({ tier: 'genius', open: 1.23, flat: .28, threeBet: 1.14, small: .66, thin: .05, overbet: .25, float: .24, discipline: .98, exploit: 1.31, noise: .013, blockerSkill: .87, tellExploit: .95, checkRaiseProt: .86, icmSkill: .95, tempo: 1.13 }),
  },
  '老陈头': {
    id: '老陈头', name: '老爸', role: 'Justin 的爸爸 · 捧着牛津词典看直播', color: '#b1ac90', playbook: 'elastic', risk: .29, aggression: .34, looseness: .52,
    personality: style({ tier: 'rec', open: .80, limp: .24, flat: .31, threeBet: .51, bluff3: .21, aggression: .68, bluff: .46, sticky: .21, small: .58, discipline: .47, tellExploit: .22, noise: .055, tempo: 1.20 }),
  },
  domTwan: { id: 'domTwan', ...KPC_SQUID_PROFILES[0], role: '世界高额扑克传奇天才 (durrrr)' },
  TomDwan: { id: 'TomDwan', ...KPC_SQUID_PROFILES[0], role: '世界高额扑克传奇天才 (durrrr)' },
  bossTan: { id: 'bossTan', ...KPC_SQUID_PROFILES[1], role: 'KPC 鱿鱼局核心东道主' },
  boundless: { id: 'boundless', ...KPC_SQUID_PROFILES[2], role: '东欧线上超池鼻祖' },
  tsWang: { id: 'tsWang', ...KPC_SQUID_PROFILES[3], role: '亚洲深码设伏名将' },
  yeGe: { id: 'yeGe', ...KPC_SQUID_PROFILES[4], role: '缠打浮跟高手' },
  arron: { id: 'arron', ...KPC_SQUID_PROFILES[5], role: '华语超高额传奇（臧书奴）' },
  Arron: { id: 'Arron', ...KPC_SQUID_PROFILES[5], role: '华语超高额传奇（臧书奴）' },
  alton: { id: 'alton', ...KPC_SQUID_PROFILES[6], role: '亚洲豪客猎手' },
  Elton: { id: 'Elton', ...KPC_SQUID_PROFILES[6], role: '亚洲豪客伯乐' },
  Danny: { id: 'Danny', name: 'Danny', role: '阿罕布拉合租死党 · 算力怪咖', color: '#e2a366', playbook: 'pressure', risk: .76, aggression: .82, looseness: .58, personality: style({ tier: 'pro' }) },
  Sora: { id: 'Sora', name: 'Sora', role: '独立赛事摄影师 · 35mm 胶片客', color: '#a89bd8', playbook: 'counter', risk: .52, aggression: .76, looseness: .36, personality: style({ tier: 'pro' }) },
  OldRay: { id: 'OldRay', name: '老 Ray', role: '维加斯退休精算师前辈', color: '#c8b288', playbook: 'counter', risk: .48, aggression: .72, looseness: .34, personality: style({ tier: 'pro' }) },
  Elena: { id: 'Elena', name: 'Elena', role: '穆赫兰道私局主理人', color: '#d47c8e', playbook: 'counter', risk: .88, aggression: .92, looseness: .64, personality: style({ tier: 'genius' }) },
  Marcus: { id: 'Marcus', name: 'Marcus', role: '前华尔街高频交易员 · 伙牌主谋', color: '#7a8ea8', playbook: 'pressure', risk: .84, aggression: .88, looseness: .60, personality: style({ tier: 'genius' }) },
  Victor: { id: 'Victor', name: 'Victor', role: '比佛利私局外围掮客', color: '#b58d6b', playbook: 'pressure', risk: .74, aggression: .82, looseness: .52, personality: style({ tier: 'pro' }) },
  UncleZhou: { id: 'UncleZhou', name: '周叔', role: '阿罕布拉华人牌室老板', color: '#c9a36e', playbook: 'counter', risk: .35, aggression: .45, looseness: .38, personality: style({ tier: 'reg' }) },
  UncleChen: { id: 'UncleChen', name: '烧腊陈叔', role: '山谷大道688号明炉烧腊店老板 · 铁杆跟注站', color: '#d88c52', playbook: 'elastic', risk: .72, aggression: .18, looseness: .94, personality: style({ tier: 'rookie', archetype: 'station' }) },
  AuntieLin: { id: 'AuntieLin', name: '月嫂林姐', role: '圣盖博金牌月嫂 · 粘池买花派', color: '#c98bb8', playbook: 'elastic', risk: .58, aggression: .22, looseness: .82, personality: style({ tier: 'rookie', archetype: 'station' }) },
  AhQiang: { id: 'AhQiang', name: '贴膜阿强', role: '山谷大道汽车贴膜店老板', color: '#79a8c9', playbook: 'pressure', risk: .62, aggression: .55, looseness: .68, personality: style({ tier: 'rec' }) },
  OldZhao: { id: 'OldZhao', name: '物流老赵', role: '东区海外仓货运老板', color: '#9ab07a', playbook: 'elastic', risk: .48, aggression: .32, looseness: .64, personality: style({ tier: 'rec' }) },
  CommerceFloor: { id: 'CommerceFloor', name: 'Commerce 场务', role: '主赛厅值班裁判', color: '#8fa8c4', playbook: 'counter', risk: .30, aggression: .40, looseness: .30, personality: style({ tier: 'reg' }) },
  RyanHCL: { id: 'RyanHCL', name: 'Ryan', role: 'Hustler 直播秀制片人', color: '#78b4d6', playbook: 'creative', risk: .65, aggression: .70, looseness: .60, personality: style({ tier: 'reg' }) },
  KenSGV: { id: 'KenSGV', name: '阿Ken', role: '圣盖博常驻半职业牌手', color: '#d4946a', playbook: 'elastic', risk: .68, aggression: .64, looseness: .62, personality: style({ tier: 'reg' }) },
  Jay: { id: 'Jay', name: '阿杰', role: '前 Google Search Ads 同组工程师', color: '#7eb2cc', playbook: 'counter', risk: .28, aggression: .35, looseness: .32, personality: style({ tier: 'rec' }) },
  TonyLin: { id: 'TonyLin', name: 'Tony Lin', role: '世界豪客巡回赛名将', color: '#6b9be0', playbook: 'pressure', risk: .86, aggression: .94, looseness: .64, personality: style({ tier: 'genius' }) },
  Kasper: { id: 'Kasper', name: 'Kasper', role: '北欧线上高额传奇', color: '#8ab5b0', playbook: 'creative', risk: .90, aggression: .92, looseness: .68, personality: style({ tier: 'genius' }) },
  ArthurButler: { id: 'ArthurButler', name: '庄园管家', role: '穆赫兰道私宅管家', color: '#a39d93', playbook: 'counter', risk: .25, aggression: .30, looseness: .25, personality: style({ tier: 'rec' }) },
};

// Lookup aliases stay out of Object.values so the practice table deals each new opponent once.
const castAliases = {
  'Linus Loeliger': 'llinus', LLinusLLove: 'llinus', 'Phil Galfond': 'galfond', OMGClayAiken: 'galfond',
  Jungleman: 'jungleman', 'Dan Cates': 'jungleman', 'Adrian Mateos': 'mateos', 'Stephen Chidwick': 'chidwick',
  'Fedor Holz': 'fedor', 'Jason Koon': 'koon', 'Phil Ivey': 'ivey', 'Daniel Negreanu': 'negreanu', '老爸': '老陈头',
};
CAREER_CAST.TonyLin.personality = CAREER_CAST.llin.personality;
CAREER_CAST.Kasper.personality = CAREER_CAST.ghostK.personality;
for (const [alias, id] of Object.entries(castAliases)) {
  Object.defineProperty(CAREER_CAST, alias, { value: CAREER_CAST[id] });
}

export const NORMAL_REPLACEMENT_NAMES = 'Aaron Austin Bennett Caleb Colin Dylan Elliot Felix Gavin Harvey Isaac Jasper Joel Keith Liam Nathan Owen Parker Quentin Reid Samuel Spencer Tristan Wyatt Zachary Oscar Hugo Leon Simon Tobias Grant Dean'.split(' ');

/** Old master-level fundamentals. Bounds are idempotent for saved and expert seats. */
export function expertize(s) {
  return {
    ...s,
    tier: (TIER_ORDER[s.tier] || 3) < 3 ? 'reg' : s.tier,
    discipline: Math.max(s.discipline, .96), noise: Math.min(s.noise, .014), exploit: Math.max(s.exploit, 1.12),
    blockerSkill: Math.max(s.blockerSkill, .86), cappedPunish: Math.max(s.cappedPunish, .82),
    tellExploit: Math.max(s.tellExploit, .86), checkRaiseProt: Math.max(s.checkRaiseProt, .78),
    icmSkill: Math.max(s.icmSkill, .84), bountySkill: Math.max(s.bountySkill, .8),
    open: Math.min(s.open, s.playbook === 'creative' ? 1.6 : 1.32),
    threeBet: Math.max(.62, Math.min(s.threeBet, 1.85)), bluff3: Math.min(1.9, s.bluff3),
    bluff: Math.max(.52, Math.min(1.55, s.bluff)), aggression: Math.max(.76, Math.min(1.43, s.aggression)),
    limp: Math.min(s.limp, .14), flat: Math.min(s.flat, .30), sticky: Math.min(s.sticky, .28),
    foldBig: Math.min(s.foldBig, .09), drawChase: Math.min(s.drawChase, .09),
    sizingTell: Math.min(s.sizingTell, .06), overvalue: Math.min(s.overvalue, .018),
    trap: Math.max(s.trap, s.archetype === 'station' ? .36 : 0),
    float: Math.max(s.float, s.archetype === 'rec' && s.playbook === 'elastic' ? .48 : 0),
  };
}

/** Beginner-friendly Tier 1 table clamp: passive, gentle sizing, zero reckless overbets or early jams. */
export function rookieize(s) {
  return {
    ...s,
    tier: 'rookie',
    open: Math.min(s.open, 1.55),
    limp: Math.max(s.limp, s.open < .9 ? .12 : .32),
    flat: Math.max(s.flat, 0.22),
    threeBet: Math.min(s.threeBet, 0.65),
    bluff3: Math.min(s.bluff3, 0.25),
    fourBet: Math.min(s.fourBet, 0.5),
    aggression: Math.min(s.aggression, 0.85),
    bluff: Math.min(s.bluff, 0.35),
    raise: Math.min(s.raise, 0.7),
    overbet: 0,
    small: Math.max(s.small, 0.45),
    tiltProne: Math.min(s.tiltProne, 0.25),
    icmSkill: 0,
    blockerSkill: 0, cappedPunish: 0, tellExploit: 0, checkRaiseProt: 0,
    discipline: Math.min(s.discipline, .42), exploit: Math.min(s.exploit, .4),
  };
}

export const ROOKIE_PROFILES = clubArchetypes.map(p => ({
  ...p,
  risk: Math.min(p.risk, 0.38),
  aggression: Math.min(p.aggression, 0.32),
  personality: rookieize({ ...p.personality, playbook: p.playbook, archetype: p.archetype, noise: .065 }),
}));

const LEGACY_NAME_MAP = {
  'Dom Twan': 'Tom Dwan',
  '谭老板': '谭轩',
  '老臧 Arron': '老臧',
  'Arron': '老臧',
  'Alton Tsang': 'Elton Tsang',
  'Alton': 'Elton Tsang',
  'Leo Lin': 'Tony Lin',
  'LLin_00': 'Tony Lin',
};

export function resolveStyle(profile = {}, { expert = false, tableTier = null } = {}) {
  const roster = [...PROFILES, ...ADVANCED_PROFILES, ...KPC_SQUID_PROFILES, ...Object.values(CAREER_CAST)];
  let base = profile.personality || (typeof profile.style === 'object' ? profile.style : null);
  if (!base) {
    const mappedName = LEGACY_NAME_MAP[profile.name] || profile.name;
    const known = (Object.hasOwn(CAREER_CAST, profile.id) && CAREER_CAST[profile.id])
      || roster.find(p => p.name === mappedName)
      || (Object.hasOwn(CAREER_CAST, mappedName) && CAREER_CAST[mappedName])
      || roster.find(p => ['risk', 'aggression', 'looseness'].every(k => p[k] === profile[k]));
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
  if ((tableTier === 'rec' || tableTier === 'rookie') && base.tier === 'reg' && base.archetype) {
    base = clubArchetypes.find(p => p.archetype === base.archetype)?.personality || base;
  }
  const resolved = { ...STYLE_DEFAULTS, playbook: profile.playbook, risk: profile.risk ?? .5, archetype: profile.archetype, ...base };
  const styled = expert ? expertize(resolved) : resolved;
  if (tableTier === 'rookie') return rookieize(styled);
  if (tableTier === 'rec' && (TIER_ORDER[styled.tier] || 3) > 2) return { ...styled, tier: 'rec' };
  return styled;
}
