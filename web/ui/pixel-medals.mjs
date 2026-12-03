// 16-Bit / Hi-Bit (32×32 Native Grid) Pixel-Art Medal Renderer, VFX Animator & Cabinet UI
// Crisp integer pixel rendering with category ribbons, 5 tiered bezels, and 38 bespoke sprites.

export const PIXEL_MEDAL_IDS = Object.freeze([
  // Story (12)
  'red_badge',
  'twenty_three_card',
  'yellow_chips',
  'justinian_crown',
  'spring_mtn_ramen',
  'stopwatch_480',
  'rain_gas_ten',
  'cracked_redline',
  'crown_taipei',
  'crown_barcelona',
  'crown_trident',
  'grand_slam_bracelet',
  // Mystery & Choices (10)
  'pier_fish_taco',
  'black_card_2999',
  'broken_rod_dict',
  'assyrian_bull_3x',
  'crt_foia_8841',
  'blood_clock_12_3',
  'brass_ledger_lock',
  'white_civic_dawn',
  'ice_spade_throne',
  'beijing_boarding_pass',
  // Poker Table Feats (8)
  'spark_chips',
  'gold_pot_50bb',
  'jester_72_bluff',
  'flaming_72',
  'royal_quads_fan',
  'golden_soul_eye',
  'ash_phoenix',
  'neon_kraken_squid',
  // Modes & Gauntlet (6)
  'tourney_pennant',
  'seven_gem_star',
  'wax_seal_s',
  'golden_abacus',
  'holo_pyramid_36',
  'midnight_odds_mug',
  // System (2)
  'locked_secret',
  'rank_crest',
]);

const PIXEL_MEDAL_SET = new Set(PIXEL_MEDAL_IDS);

const CATEGORY_META = Object.freeze({
  story: { id: 'story', label: '公路生涯', short: '生涯', accent: '#d94848' },
  mystery: { id: 'mystery', label: '暗线抉择', short: '暗线', accent: '#5c7cfa' },
  poker: { id: 'poker', label: '牌桌神技', short: '牌技', accent: '#37b87d' },
  gauntlet: { id: 'gauntlet', label: '试炼殿堂', short: '试炼', accent: '#b16dff' },
  system: { id: 'system', label: '收藏勋阶', short: '勋阶', accent: '#e6d09b' },
});

const CATEGORY_ORDER = Object.freeze(['story', 'mystery', 'poker', 'gauntlet']);

const TIER_META = Object.freeze({
  bronze: { id: 'bronze', label: '铜铸', en: 'BRONZE', points: 10, order: 1, color: '#d48248' },
  silver: { id: 'silver', label: '银辉', en: 'SILVER', points: 25, order: 2, color: '#c4d1e5' },
  gold: { id: 'gold', label: '鎏金', en: 'GOLD', points: 50, order: 3, color: '#f2c44d' },
  diamond: { id: 'diamond', label: '曜钻', en: 'DIAMOND', points: 100, order: 4, color: '#58dfff' },
  prismatic: { id: 'prismatic', label: '虹彩大满贯', en: 'PRISMATIC', points: 200, order: 5, color: '#ff8ee0' },
});

const TIER_ORDER = Object.freeze(['bronze', 'silver', 'gold', 'diamond', 'prismatic']);

const DEFAULT_CATEGORY_BY_ICON = Object.freeze({
  red_badge: 'story',
  twenty_three_card: 'story',
  yellow_chips: 'story',
  justinian_crown: 'story',
  spring_mtn_ramen: 'story',
  stopwatch_480: 'story',
  rain_gas_ten: 'story',
  cracked_redline: 'story',
  crown_taipei: 'story',
  crown_barcelona: 'story',
  crown_trident: 'story',
  grand_slam_bracelet: 'story',
  pier_fish_taco: 'mystery',
  black_card_2999: 'mystery',
  broken_rod_dict: 'mystery',
  assyrian_bull_3x: 'mystery',
  crt_foia_8841: 'mystery',
  blood_clock_12_3: 'mystery',
  brass_ledger_lock: 'mystery',
  white_civic_dawn: 'mystery',
  ice_spade_throne: 'mystery',
  beijing_boarding_pass: 'mystery',
  spark_chips: 'poker',
  gold_pot_50bb: 'poker',
  jester_72_bluff: 'poker',
  flaming_72: 'poker',
  royal_quads_fan: 'poker',
  golden_soul_eye: 'poker',
  ash_phoenix: 'poker',
  neon_kraken_squid: 'poker',
  tourney_pennant: 'gauntlet',
  seven_gem_star: 'gauntlet',
  wax_seal_s: 'gauntlet',
  golden_abacus: 'gauntlet',
  holo_pyramid_36: 'gauntlet',
  midnight_odds_mug: 'gauntlet',
  locked_secret: 'system',
  rank_crest: 'system',
});

const RIBBON_THEMES = Object.freeze({
  story: {
    out: '#240b0e',
    outer: '#8f1f2b',
    outerHi: '#b92c38',
    stripe: '#e8c468',
    mid: '#6e1620',
    center: '#f7de94',
    stitch: '#ffefba',
  },
  mystery: {
    out: '#0b1024',
    outer: '#1f2c63',
    outerHi: '#2f4391',
    stripe: '#89a3de',
    mid: '#16204a',
    center: '#f0b048',
    stitch: '#ffe099',
  },
  poker: {
    out: '#071f15',
    outer: '#145e3e',
    outerHi: '#1d8256',
    stripe: '#f2e6ca',
    mid: '#b82534',
    center: '#114730',
    stitch: '#fff7e0',
  },
  gauntlet: {
    out: '#190b26',
    outer: '#4e2273',
    outerHi: '#7437a8',
    stripe: '#f0c75e',
    mid: '#391857',
    center: '#c78cff',
    stitch: '#fff0b3',
  },
  system: {
    out: '#120e0b',
    outer: '#2b221c',
    outerHi: '#42352c',
    stripe: '#c8ab6e',
    mid: '#1f1814',
    center: '#e8d097',
    stitch: '#fff2cc',
  },
});

const PRISMATIC_RAMP = Object.freeze([
  '#ffe978',
  '#ffb057',
  '#ff6ba8',
  '#df6bff',
  '#8c7aff',
  '#4cc2ff',
  '#47f0ff',
  '#54f5b2',
  '#a6f768',
  '#ffe05c',
  '#ff8a73',
  '#f078ff',
]);

const PRISMATIC_DARK_RAMP = Object.freeze([
  '#a67c1f',
  '#a8521c',
  '#a12760',
  '#7e2ca3',
  '#4437a6',
  '#1f67a3',
  '#198599',
  '#1f8f62',
  '#568f24',
  '#a67d1b',
  '#a13f31',
  '#8f319c',
]);

// ---------------------------------------------------------------------------
// 38 Bespoke 16×16 Hi-Bit Center Pixel Sprites (strictly 16 chars × 16 rows)
// ---------------------------------------------------------------------------
const SPRITE_DEFS = Object.freeze({
  // 1. Cracked red-light Silicon Valley ID badge + iced coffee accent
  red_badge: {
    anim: 'pulse_red',
    pal: {
      k: '#161822', s: '#aeb8c9', l: '#e6edf7', w: '#ffffff',
      r: '#ff2e43', p: '#ff9ca6', d: '#7a1622',
      g: '#5c6678', c: '#7a4524', f: '#b87c4b', i: '#d4f1fa', m: '#3c2214',
    },
    grid: [
      '....kkskk.......',
      '....ksssk.......',
      '.kkkkkkkkkk.....',
      '.krrrrrrrrk..i..',
      '.krpprrrrpk..i..',
      '.klllllllkll.i..',
      '.klglllkllk.iii.',
      '.klgglkllkk.ifi.',
      '.klggkllllk.ici.',
      '.kllkllsslk.ici.',
      '.klklggsslk.imi.',
      '.klllssgllk.imi.',
      '.kllggggllk.ici.',
      '.kllllllllk.kkk.',
      '.kkkkkkkkkk.....',
      '................',
    ],
  },

  // 2. Blue Chase bank card & black grid notebook with red pen strike
  twenty_three_card: {
    pal: {
      k: '#101420', b: '#1e5cc4', h: '#3d86ff', d: '#123980',
      y: '#f2c44d', w: '#eef4ff', n: '#1b1f29', g: '#2d3748',
      e: '#e8dfc8', r: '#ff2e46', p: '#ff8a96',
    },
    grid: [
      '.kkkkkkkkkk.....',
      '.kbbbbhhbhk.....',
      '.kbbbbbwhbk.....',
      '.kbyybbbbdk.....',
      '.kbyybbkkkkkkk..',
      '.kbddbkngngngke.',
      '.kkkkkngngnrgke.',
      '.....kngngrrgke.',
      '.....kngnrrpgke.',
      '.....kngrrpngke.',
      '.....knrrpngnke.',
      '.....krrpngngke.',
      '.....krpngngnke.',
      '.....kngngngnke.',
      '.....kkkkkkkkke.',
      '................',
    ],
  },

  // 3. Stack of California $5 bright yellow casino chips
  yellow_chips: {
    pal: {
      k: '#261704', y: '#ffd93d', l: '#fff4a3', o: '#e3a218',
      d: '#996008', r: '#d92638', w: '#fff8e0',
    },
    grid: [
      '...kkkkkk.......',
      '..klrllrlk......',
      '.kyywrrwyyk.....',
      '.koyyyyyyok.....',
      '.kdrryyrrdk.....',
      '.koyyyyyyok.....',
      '.kdyyrrkkkkkk...',
      '.koyyoklrllrlk..',
      '.kdrrdkwryyrwk..',
      '.koyyokoyyyyyok.',
      '.kdyydkdrryyrdk.',
      '.koyyokoyyyyyok.',
      '.kdyydkdyyrrydk.',
      '..kkkkkoyyyyyok.',
      '.......kkkkkkk..',
      '................',
    ],
  },

  // 4. Byzantine purple-gold pixel crown + dual monitor glow
  justinian_crown: {
    anim: 'screen_glow',
    pal: {
      k: '#1a0f24', g: '#ffd65c', h: '#fff4b0', d: '#b37614',
      p: '#7a2ec2', v: '#a95bf0', r: '#ff3855', e: '#3be08c',
      c: '#40e8ff', a: '#ffbe42', m: '#232a3b', s: '#52617d',
    },
    grid: [
      '.......hg.......',
      '......hghg......',
      '...k..kggk..k...',
      '..kpkkgppgkpk...',
      '..kpvpvvvvppk...',
      '..kgggggggggk...',
      '..kgrgegegrgk...',
      '..kdddddddddk...',
      '.kkkkkk..kkkkkk.',
      '.kmccmk..kmaamk.',
      '.kmccmk..kmcamk.',
      '.kmacmk..kmaamk.',
      '.kmssmk..kmssmk.',
      '.kkkkkk..kkkkkk.',
      '...ss......ss...',
      '..ssss....ssss..',
    ],
  },

  // 5. Steaming midnight ramen bowl + casino chip
  spring_mtn_ramen: {
    anim: 'steam',
    pal: {
      k: '#1a1210', s: '#eef5ff', t: '#9eb2cc', w: '#d99e57',
      b: '#e8a638', n: '#ffe27a', p: '#ff8fb1', g: '#4ec968',
      r: '#c92632', d: '#292226', c: '#fff5df',
    },
    grid: [
      '....s...s.......',
      '...t...t....ww..',
      '....s...s..ww...',
      '..........ww....',
      '.kkkkkkkkkk.....',
      '.kbnngnpnbk.....',
      '.knnnbpcpnk.....',
      '.krrbbbbnnk.....',
      '.krrrrrrrrk.....',
      '..kddddddk.kkk..',
      '..kddrrddkkrwrk.',
      '...kddddkkwrrwk.',
      '....kkkk.kkrwrk.',
      '....kkkk..kkk...',
      '................',
      '................',
    ],
  },

  // 6. Retro digital stopwatch frozen at 4.80 + spotlight spade
  stopwatch_480: {
    anim: 'screen_glow',
    pal: {
      k: '#141720', g: '#f2c85b', h: '#fff3ad', s: '#b7c4d9',
      d: '#637085', l: '#12241c', a: '#ffd24c', w: '#ffffff',
      b: '#242b38',
    },
    grid: [
      '.....kkkk.......',
      '.....khhk.......',
      '......gg...k....',
      '....kkkkkkkg....',
      '...ksssssssk....',
      '..ksllllllldk...',
      '..kslalaalddk...',
      '..kslaalalldk...',
      '..kslalallldk...',
      '..kslallaaldk...',
      '..ksllllllkww...',
      '...kssssskwwwk..',
      '....kkkkkwwwww..',
      '.........kkwkk..',
      '..........www...',
      '................',
    ],
  },

  // 7. Rainy neon gas window + crumpled green $10 bill
  rain_gas_ten: {
    anim: 'pulse_red',
    pal: {
      k: '#0e141f', f: '#364359', n: '#141f33', r: '#69b4ff',
      p: '#ff3d8b', c: '#3ee8ff', g: '#3ca35c', l: '#75de8f',
      d: '#1d5e33', e: '#e8f5d8',
    },
    grid: [
      '.kkkkkkkkkkkkkk.',
      '.kfppppppccccfk.',
      '.kfnnnnrnnnnrfk.',
      '.kfnrnnnnnrnnfk.',
      '.kfnnnnrnnnnnfk.',
      '.kfnrnnnnnnrnfk.',
      '.kfnnnnnrnnnnfk.',
      '.kkkkkkkkkkkkkk.',
      '..kggggggggggk..',
      '.kggllgeegllggk.',
      '.kglggedeggglgk.',
      '.kggdggeeggddgk.',
      '.kgddddggddddgk.',
      '..kkkkkkkkkkkk..',
      '................',
      '................',
    ],
  },

  // 8. Cracked laptop screen with soaring red-line graph
  cracked_redline: {
    anim: 'spark',
    pal: {
      k: '#12151f', s: '#505c73', b: '#162033', g: '#24344f',
      w: '#e8f4ff', r: '#ff2b47', o: '#ff7b6b', y: '#fff0a6',
      l: '#8b99b3',
    },
    grid: [
      '.............yr.',
      '..kkkkkkkkkkryr.',
      '..kbbwbbbbbrrrk.',
      '..kbbbwbggbrbbk.',
      '..kbbbwbbbrbbbk.',
      '..kbbgwbbrgbbbk.',
      '..kbbbwbrbbbbbk.',
      '..kbbwrrbbbbbbk.',
      '..kbrrrgbbgbbbk.',
      '..krrbbbbbbbbbk.',
      '..kkkkkkkkkkkkk.',
      '.klllllllllllllk',
      'ksssssllllsssssk',
      'kkkkkkkkkkkkkkkk',
      '................',
      '................',
    ],
  },

  // 9. Asian championship gold cup + warm steam bowl accent
  crown_taipei: {
    anim: 'steam',
    pal: {
      k: '#241508', g: '#f2bd42', h: '#fff2a6', d: '#ad7014',
      e: '#34d48c', b: '#3d281c', r: '#d9483b', w: '#f5efe6',
      s: '#ffcf70',
    },
    grid: [
      '....kkkkkkkk....',
      '..kkghhhhhhgkk..',
      '.kghghggggghghk.',
      '.kgkghgeegghkgk.',
      '.kgkghgeegghkgk.',
      '..kkggggggggkk..',
      '....kggddggk..w.',
      '.....kggdgk..w..',
      '......kggk......',
      '.....kghdgk.kkk.',
      '....kggggggksssk',
      '...kbbbbbbbbkrrk',
      '...kbbbbbbbbkrrk',
      '...kkkkkkkkkkbbk',
      '.............kk.',
      '................',
    ],
  },

  // 10. Mediterranean sunset sail + European trophy cup
  crown_barcelona: {
    pal: {
      k: '#1c1824', o: '#ff6f3d', y: '#ffc857', w: '#ffffff',
      c: '#3ec2f5', b: '#1b72b5', s: '#d9e6f7', m: '#8fa4c4',
      g: '#ffd55e', d: '#b37e1c',
    },
    grid: [
      '....yy..kkkkkk..',
      '...yyyykssggssk.',
      '..yooyyksmggmsk.',
      '...wookkssggsskk',
      '..wwookksmggmskk',
      '..wwwookksssskk.',
      '.wwwwook..kggk..',
      '.kkkkkk...kggk..',
      '.cccccck..kssk..',
      '.bbbbbbk.ksggsk.',
      '.cccccckkssggssk',
      '.bbbbbbkkddddddk',
      '........kkkkkkkk',
      '................',
      '................',
      '................',
    ],
  },

  // 11. Volcanic dark stone + electrified golden Triton trident
  crown_trident: {
    anim: 'spark',
    pal: {
      k: '#13151d', g: '#f5be3b', h: '#fff4a8', d: '#a36b10',
      c: '#4df2ff', w: '#ffffff', r: '#313542', s: '#4d5366',
    },
    grid: [
      '.......hh.......',
      '...h..cggc..h...',
      '..hgh..gg..hgh..',
      '..kggc.gg.cggk..',
      '..kggk.gg.kggk..',
      '..kggwkggwkggk..',
      '...kggggggggk...',
      '....kkddddkk....',
      '......kggk......',
      '......kggk......',
      '.....ckggkc.....',
      '...kkrrggsrkk...',
      '..krrsrggrssrk..',
      '.krrssrrrrssrrk.',
      '.kkkkkkkkkkkkkk.',
      '................',
    ],
  },

  // 12. Jeweled WSOP world champion gold bracelet + 4 stars
  grand_slam_bracelet: {
    anim: 'spark',
    pal: {
      k: '#261708', g: '#f5be38', h: '#fff3a6', d: '#a66b10',
      w: '#ffffff', c: '#54f0ff', r: '#ff3b5c', e: '#42e894',
      n: '#1c1824',
    },
    grid: [
      '.....w....w.....',
      '..r..c....e..r..',
      '.....w....w.....',
      '................',
      '...kkkkkkkkkk...',
      '..kghhggggghgk..',
      '.kghdgwwwwgdhgk.',
      '.kgdgwwnnwwgdgk.',
      '.kgdgwnnnnwgdgk.',
      '.kgdgwwrnwwgdgk.',
      '.kghdgwwwwgdhgk.',
      '..kghhggggghgk..',
      '...kddddddddk...',
      '....kkkkkkkk....',
      '................',
      '................',
    ],
  },

  // 13. Santa Monica ferris silhouette + lime fish taco
  pier_fish_taco: {
    pal: {
      k: '#1c1524', p: '#5a3d80', o: '#ff9654', y: '#ffd666',
      t: '#f2c15a', d: '#bd8124', f: '#d97230', g: '#54c960',
      l: '#94f54c', w: '#fff9eb',
    },
    grid: [
      '...yyyy.........',
      '..ypyypy........',
      '.yppyyppy.......',
      '.yyyyyyyy.......',
      '.yppyyppy.......',
      '..ypyypy..kkkk..',
      '...ooookkkggffk.',
      '..ookkkttgwfggfk',
      '.ooktttttggffgtk',
      '..ktttttttfftttk',
      '..kttttdtttttltk',
      '...ktttttddtllk.',
      '...kddtttttlllk.',
      '....kkkkkkkkkk..',
      '................',
      '................',
    ],
  },

  // 14. Obsidian metallic card rimmed in blue flame
  black_card_2999: {
    anim: 'flame_blue',
    pal: {
      k: '#0b0e17', c: '#47d4ff', b: '#1d5eff', w: '#dffaff',
      n: '#1e2433', s: '#364159', g: '#ffd259', r: '#ff3b52',
    },
    grid: [
      '.....c....b.....',
      '...b.wc..bc.b...',
      '..bc.bb..cb.cb..',
      '..ckkkkkkkkkkc..',
      '.bcknnnnssnnkcb.',
      '.ccknnnssnnnkcc.',
      '.bcknggnnnrrkcb.',
      '.bcknggnnrrrkcb.',
      '.ccknnnssnnnkcc.',
      '.bcknnssnnnnkcb.',
      '..ckkkkkkkkkkc..',
      '..bc.bb..bb.cb..',
      '...b..c..c..b...',
      '................',
      '................',
      '................',
    ],
  },

  // 15. Reading glasses + green dictionary + snapped fishing rod
  broken_rod_dict: {
    pal: {
      k: '#141c18', y: '#ffd866', c: '#a6ecff', w: '#ffffff',
      g: '#228752', l: '#38b572', d: '#145232', e: '#f5ebd1',
      b: '#d49a48', m: '#8c5a1c',
    },
    grid: [
      '.............b..',
      '..kkk..kkk..bm..',
      '.kycwkyywc.bm...',
      '.kycckyycc.b....',
      '..kkk..kkkwb....',
      '.kkkkkkkkk.w....',
      '.kgggggggk.wb...',
      '.kgyyggggke.bm..',
      '.kgglggggke..bm.',
      '.kggllgggke...b.',
      '.kgggggggke.....',
      '.kgyyggggke.....',
      '.kdddddddke.....',
      '.kkkkkkkkke.....',
      '................',
      '................',
    ],
  },

  // 16. Camera golden reticle locking winged Assyrian bull relief
  assyrian_bull_3x: {
    anim: 'pulse_red',
    pal: {
      k: '#1f160c', y: '#ffd84d', r: '#ff384c', s: '#e6be7c',
      h: '#fff0c4', m: '#b58442', d: '#734d20',
    },
    grid: [
      '.yyy........yyy.',
      '.y...........ry.',
      '.y..hh........y.',
      '....hssmm...hh..',
      '....hsssmm.hss..',
      '....mssssmmsss..',
      '.....mssssssssk.',
      '.....dssssssssk.',
      '......ssssssss..',
      '......smssssms..',
      '......sm....sm..',
      '......dm....dm..',
      '................',
      '.y............y.',
      '.yyy........yyy.',
      '................',
    ],
  },

  // 17. Glowing green CRT magnifier + encrypted floppy disk
  crt_foia_8841: {
    anim: 'screen_glow',
    pal: {
      k: '#0d141c', s: '#c2d1e0', d: '#5c6b80', n: '#0d2919',
      g: '#3dff82', w: '#ccffdf', b: '#274d96', l: '#4176d9',
      y: '#ffd254',
    },
    grid: [
      '..kkkkkk........',
      '.kssssssk.......',
      'ksnnnnnnsk......',
      'ksnggwngsk......',
      'ksnngnnnsk......',
      'ksngggngsk......',
      'ksnnnnnnskkkkkk.',
      '.ksssssskbswwbk.',
      '..kkddkkkbsssbk.',
      '.kddk...kbbllbk.',
      'kddk....kbyyybk.',
      'kkk.....kbykybk.',
      '........kbyyybk.',
      '........kbbbbbk.',
      '........kkkkkkk.',
      '................',
    ],
  },

  // 18. Crimson pocket watch hands at 12 & 3 + ace of spades shadow
  blood_clock_12_3: {
    anim: 'spark',
    pal: {
      k: '#140c10', g: '#f2c450', h: '#fff2a6', r: '#c41e32',
      w: '#f7efe0', d: '#6e101c', s: '#1c1220', m: '#8c2238',
    },
    grid: [
      '.....kkkk.......',
      '.....khhk.......',
      '...kkgrrgkk.....',
      '..kgrwwwwrgk....',
      '.kgrwwkwwwrgk...',
      '.krwwwkwwwwrk...',
      '.krwwwkwwwwrk...',
      '.krwwwkkkkwrk...',
      '.krwwwwwwwwrk...',
      '.kgrwwwwwwrgms..',
      '..kgrwwwwrgmmss.',
      '...kkgrrgkmmssss',
      '.....kkkk.mmssss',
      '...........kmsk.',
      '............mm..',
      '................',
    ],
  },

  // 19. Heavy brass padlock + sealed leather ledger
  brass_ledger_lock: {
    pal: {
      k: '#1c100c', r: '#782622', l: '#a63a32', e: '#f0e2c4',
      g: '#f0bd42', h: '#fff0a3', d: '#9c6716', s: '#aeb8c9',
    },
    grid: [
      '.kkkkkkkkk......',
      '.kgrrrrrgk......',
      '.kerrrrrrk......',
      '.kerrlllkkkk....',
      '.kerrllkssssk...',
      '.kerrllks..sk...',
      '.kerrllks..sk...',
      '.kerrlkkkkkkkkk.',
      '.kerrlkghhhhhgk.',
      '.kerrlkgghkgggk.',
      '.kerrlkggkkkggk.',
      '.kerrlkgggkgggk.',
      '.kgdddkgdddddgk.',
      '.kkkkkkkkkkkkkk.',
      '................',
      '................',
    ],
  },

  // 20. White pixel sedan driving into Mojave dawn + 2 coffee cups
  white_civic_dawn: {
    anim: 'steam',
    pal: {
      k: '#1c141c', p: '#c94c7a', o: '#ff8c52', y: '#ffe37a',
      m: '#4a3245', w: '#ffffff', s: '#cfdcf0', b: '#25314a',
      r: '#ff3347', c: '#f2e4cc', d: '#3d2c24',
    },
    grid: [
      '..pppppppppppp..',
      '.pppooyyyyooopp.',
      '.ppooyyyyyyoopp.',
      '.mmmmmooooommmm.',
      '....kkkkkkkk....',
      '...kwbbbbbbwk...',
      '..kwwbbbbbbwwk..',
      '.kwwwwwwwwwwwwk.',
      '.kwrrwwwwwwrrwk.',
      '.kssssssssssssk.',
      '..kk........kk..',
      '.w..kk....kk..w.',
      '.d..kk....kk..d.',
      '.c............c.',
      '.c............c.',
      '................',
    ],
  },

  // 21. Frosted sapphire-ice spade throne on desert peak
  ice_spade_throne: {
    anim: 'spark',
    pal: {
      k: '#0d1529', w: '#e8fcff', c: '#5ce1ff', b: '#2072db',
      d: '#123880', m: '#3c3047', s: '#5c4a6b',
    },
    grid: [
      '.......ww.......',
      '......wccw......',
      '.....wccbcw.....',
      '....wccbcbcw....',
      '...wccbbcbccw...',
      '..wccbbbbbcbcw..',
      '..wccbbbbbbbcw..',
      '..wccbbddbbbcw..',
      '...wcbddddbcw...',
      '....kkwbbwkk....',
      '.....kwbbwk.....',
      '...kkwccccwkk...',
      '..kmmswwwwsmmk..',
      '.kmmssmmmmssmmk.',
      '.kkkkkkkkkkkkkk.',
      '................',
    ],
  },

  // 22. Crimson-gold boarding pass + warm home lantern
  beijing_boarding_pass: {
    anim: 'flame_warm',
    pal: {
      k: '#21100e', r: '#d62839', g: '#ffd259', h: '#fff4b3',
      w: '#fff3db', s: '#bfa988', o: '#ff8636',
    },
    grid: [
      '...........gg...',
      '..........kggk..',
      '.kkkkkkkkkrork..',
      '.krrrrrrkrorork.',
      '.kwwgwwwkrohork.',
      '.kwwggwwkrohork.',
      '.kwwgwwwkrorork.',
      '.ksssssskrrorrk.',
      '.kwwkwwwk.kggk..',
      '.kwwkkwwk..rr...',
      '.kwwwwwwk..rg...',
      '.kwwsswwk..rr...',
      '.kkkkkkkk.......',
      '................',
      '................',
      '................',
    ],
  },

  // 23. Clashing red/white poker chips throwing pixel sparks
  spark_chips: {
    anim: 'spark',
    pal: {
      k: '#1a1014', y: '#ffe652', w: '#ffffff', o: '#ff8c2b',
      r: '#d92638', d: '#8a1320', c: '#f2ece0', b: '#2653a3',
    },
    grid: [
      '.......w........',
      '.....y.o.y......',
      '......wyw.......',
      '........kkkkk...',
      '..kkkkkkcbcbck..',
      '.krwrrkccrrccck.',
      'krrwrrkbcccccbk.',
      'krwwrrkccrrccck.',
      'krrwrrkcbcbcbck.',
      '.krddrk.kkkkk...',
      '..kkkk....y.....',
      '.....y..o.w.....',
      '......w.........',
      '................',
      '................',
      '................',
    ],
  },

  // 24. Overflowing golden mountain pot of chips
  gold_pot_50bb: {
    anim: 'spark',
    pal: {
      k: '#241506', h: '#fff6b3', g: '#ffd24c', o: '#d9901c',
      d: '#8c520a', r: '#d92b3a', w: '#ffffff',
    },
    grid: [
      '.......w........',
      '.....kkkkk......',
      '....kghhhgk.....',
      '....kgrrrgk.....',
      '...kkgggggkk....',
      '..kghhggghhgk...',
      '..kgrgggggrgk...',
      '.kkggoooooggkk..',
      '.kghhggggghhgk..',
      '.kgrgggrgggrgk..',
      'kggooogggoooggk.',
      'kghggggggggghgk.',
      'kdddddddddddddk.',
      '.kkggkkggkkggk..',
      '..kkkkkkkkkkk...',
      '................',
    ],
  },

  // 25. Winking pixel jester mask + flipped cards
  jester_72_bluff: {
    pal: {
      k: '#17101f', r: '#d92b42', p: '#7f35bd', g: '#ffd84d',
      w: '#fff6e8', s: '#d6c8b4', b: '#1f2330',
    },
    grid: [
      '.gg..........gg.',
      '.krrk......kppk.',
      '..krrkk..kkppk..',
      '...krrrkkpppk...',
      '...krrwwwwppk...',
      '...krwkwkkwpk...',
      '...krwwwwwppk...',
      '....kwkwwkwk....',
      '....kwwkkwwk....',
      '..kkkkkkkkkkkk..',
      '.kwwrwwkkwwbwwk.',
      '.kwwrwwkkwwbwwk.',
      '.kwwwwwkkwwwwwk.',
      '.kssssskksssssk.',
      '..kkkkk..kkkkk..',
      '................',
    ],
  },

  // 26. Blazing pixel fire engulfing 7♣ and 2♦ cards
  flaming_72: {
    anim: 'flame_warm',
    pal: {
      k: '#240c0a', r: '#ff301f', o: '#ff881c', y: '#ffe84d',
      w: '#fff9eb', b: '#1b2230', c: '#d92638',
    },
    grid: [
      '.......y........',
      '.....r.oy.r.....',
      '....ro.yo.or....',
      '..r.oyyyyyo.r...',
      '.rokkkkkkkkkkor.',
      '.oykwwwwkwwwwyo.',
      '.oykwbbwkwwcwyo.',
      '.rokwbbwkwccwor.',
      '.roykwwbkwwcyor.',
      '.roykbbwkwccyor.',
      '..rokwwwkwwwor..',
      '..roykkkkyyyor..',
      '...rrooooooor...',
      '....rrrrrrrr....',
      '................',
      '................',
    ],
  },

  // 27. Shimmering royal flush / four-of-a-kind golden card fan
  royal_quads_fan: {
    anim: 'spark',
    pal: {
      k: '#211508', g: '#f5c242', h: '#fff4a8', w: '#fffaf0',
      r: '#d92638', b: '#1c212e',
    },
    grid: [
      '.......h........',
      '.....h.g.h......',
      '....ggggggg.....',
      '..kkkkkkkkkkk...',
      '.kgwwgwwwgwwgk..',
      'kgwbgwrwrgwbgwk.',
      'kgwbgwwrwwgbgwk.',
      'kgwwgwrwrgwwgwk.',
      'kgwwgwwwwwgwwgk.',
      'kgwwgwwbwwgwwgk.',
      '.kgwgwbbbwgwgk..',
      '.kgwgwwbwwgwgk..',
      '..kgggggggggk...',
      '...kkkkkkkkk....',
      '................',
      '................',
    ],
  },

  // 28. All-seeing golden pixel eye piercing mist
  golden_soul_eye: {
    anim: 'spark',
    pal: {
      k: '#140f21', m: '#463875', l: '#7360b3', g: '#ffd859',
      h: '#fff5b8', d: '#b37517', w: '#fff8e8', o: '#ff6f1f',
    },
    grid: [
      '.......h........',
      '..m....g....m...',
      '.mlm..ggg..mlm..',
      '...kkgggggkk....',
      '..kghhgggghgk...',
      '.kghwwoooowhgk..',
      'kghwwohkhoowhgk.',
      'kghwwohkhoowhgk.',
      '.kghwwoooowhgk..',
      '..kgddggggdgk...',
      '...kkdddddkk....',
      '.mlm..ggg..mlm..',
      '..m....g....m...',
      '.......h........',
      '................',
      '................',
    ],
  },

  // 29. Fiery pixel phoenix rising from low-stack chip ashes
  ash_phoenix: {
    anim: 'flame_warm',
    pal: {
      k: '#1c1012', r: '#d92432', o: '#ff701f', y: '#ffe247',
      w: '#fff9d6', a: '#4a464f', s: '#7d7885',
    },
    grid: [
      '.......y........',
      '.r....ywy....r..',
      '.ro...oyy...or..',
      '.roy..ryr..yor..',
      '.rooy.oyy.yoor..',
      '..royyoyyyyor...',
      '...rrooyyoor....',
      '....rrooyrr.....',
      '.....rooor......',
      '......ryr.......',
      '....kkryrkk.....',
      '...kaasysask....',
      '..kaasooosaak...',
      '.kaaaasssaaaak..',
      '.kkkkkkkkkkkkk..',
      '................',
    ],
  },

  // 30. Glowing purple-gold deep-sea pixel squid clutching chips
  neon_kraken_squid: {
    anim: 'spark',
    pal: {
      k: '#150c21', p: '#9132d1', l: '#d66bff', d: '#521b7a',
      c: '#47f5ff', g: '#ffd44d', r: '#d92b3a',
    },
    grid: [
      '......kkk.......',
      '.....kplpk......',
      '....kplglpk.....',
      '...kppplpppk....',
      '..klppplppplk...',
      '.klppkpppkpplk..',
      '..kkpcpkpcpkk...',
      '....kpppppk.....',
      '...kpddpddpk....',
      '..kppkgggkppk...',
      '.kppkgrrrgkppk..',
      '.kpk.kgggk.kpk..',
      '..kppkrrrkppk...',
      '...kk.kkk.kk....',
      '................',
      '................',
    ],
  },

  // 31. Golden octagon medallion with championship pennant
  tourney_pennant: {
    pal: {
      k: '#211508', g: '#f5c242', h: '#fff4a8', d: '#a66b10',
      r: '#d92638', m: '#8c1622',
    },
    grid: [
      '..kk............',
      '..khk...........',
      '..kgkkkkkkkk....',
      '..kgkrrrrrggkk..',
      '..kgkrrrgggrrkk.',
      '..kgkrgggrrrggk.',
      '..kgkrrrrrrrkk..',
      '..kgkmmmmkkk....',
      '..kgk...kkkk....',
      '..kgk..kghhgk...',
      '..kgk.kghggdgk..',
      '..kgk.kggggdgk..',
      '..kgk..kddddk...',
      '..kdk...kkkk....',
      '.kdddk..........',
      '................',
    ],
  },

  // 32. 7-colored pixel gemstone master star
  seven_gem_star: {
    anim: 'spark',
    pal: {
      k: '#171221', g: '#ffd659', w: '#ffffff', c: '#7af4ff',
      r: '#ff364e', o: '#ff9626', y: '#ffe842', e: '#30e37e',
      b: '#3b8bff', p: '#c75eff',
    },
    grid: [
      '.......kk.......',
      '......krrk......',
      '..kk..krrk..kk..',
      '.kppkgkrrkgkook.',
      '.kppkggggggkook.',
      '..kkggwccwggkk..',
      '....ggwwwwgg....',
      '....ggcwwcgg....',
      '..kkggwccwggkk..',
      '.kbbkggggggkyyk.',
      '.kbbkgkeekgkyyk.',
      '..kk..keek..kk..',
      '......keek......',
      '.......kk.......',
      '................',
      '................',
    ],
  },

  // 33. Crimson-gold wax seal stamped "S" on tactical scroll
  wax_seal_s: {
    pal: {
      k: '#24120e', p: '#f2e2bd', s: '#c7aa77', d: '#6e4724',
      r: '#c41d2e', l: '#eb4250', m: '#730f1a', g: '#ffe66d',
    },
    grid: [
      '.kkkkkkkkkkkkkk.',
      '.kddddddddddddk.',
      '..kppppppppppk..',
      '..kppkkkkkkppk..',
      '..kpkrllllrkpk..',
      '..kkrllggglrkk..',
      '..kkrlgglllrkk..',
      '..kkrllggglrkk..',
      '..kkrlllgglrkk..',
      '..kkrmggglmrkk..',
      '..kpkrmmmmrmpk..',
      '..kppskkkkkspk..',
      '..kssssssssssk..',
      '.kddddddddddddk.',
      '.kkkkkkkkkkkkkk.',
      '................',
    ],
  },

  // 34. Precision pixel golden abacus + tactical gear
  golden_abacus: {
    pal: {
      k: '#211408', g: '#f2c044', h: '#fff2a6', d: '#9c6314',
      w: '#6e3d1a', r: '#e63946', s: '#c4cddb',
    },
    grid: [
      '................',
      '.kkkkkkkkkkk....',
      '.kgggggggggk....',
      '.kgwrrghhggk....',
      '.kgwwwwwwwwk....',
      '.kgwhhgrrwgk....',
      '.kgwwwwwwwwk....',
      '.kgwrrgwwggkk...',
      '.kgwwwwwwkghgk..',
      '.kgwhhgrkggkggk.',
      '.kggggggkghkggk.',
      '.kkkkkkkkggkggk.',
      '.........kggdk..',
      '..........kkk...',
      '................',
      '................',
    ],
  },

  // 35. Levitating holographic golden pixel pyramid + star crown
  holo_pyramid_36: {
    anim: 'spark',
    pal: {
      k: '#0e1624', w: '#ffffff', h: '#fff4a3', g: '#f5c242',
      d: '#bd7a18', c: '#4ef0ff', b: '#1f84b8',
    },
    grid: [
      '.......w........',
      '.....h.w.h......',
      '......hhh.......',
      '.......c........',
      '......chc.......',
      '.....chggc......',
      '....chhggdc.....',
      '...chhhggddc....',
      '..chhhhggdddc...',
      '.chhhhhggddddc..',
      '.cccccccccccccc.',
      '................',
      '...bbccccccbb...',
      '..bccccccccccb..',
      '...bbbbbbbbbb...',
      '................',
    ],
  },

  // 36. Late-night brass desk lamp + steaming mug + odds screen
  midnight_odds_mug: {
    anim: 'steam',
    pal: {
      k: '#14171c', g: '#f2c44d', e: '#2ea35f', l: '#5ee08e',
      y: '#fff0a6', w: '#eef5ff', m: '#593b2e', c: '#232c3d',
      s: '#7d8fa8',
    },
    grid: [
      '..kkkk..........',
      '.keeeeek........',
      'keggggggk.......',
      '.kkkyykk.kkkkkk.',
      '..kg..y..kcccck.',
      '..kg...w.kcclck.',
      '..kg..w..kcllck.',
      '..kg...w.kclgck.',
      '..kg.kkkkkcggck.',
      '..kg.kmmmkcccck.',
      '..kg.kmmmkskkkk.',
      '..kg.kmmmk..ss..',
      '.kgggkmmmk.ssss.',
      '.kkkkkkkkk......',
      '................',
      '................',
    ],
  },

  // 37. Mysterious dithered pixel padlock with `?` glyph
  locked_secret: {
    pal: {
      k: '#0d0f17', s: '#7d879c', l: '#b3bdd1', d: '#3c4354',
      b: '#232736', m: '#30364a', g: '#ffd86b', h: '#fff4bd',
      r: '#9e7d40',
    },
    grid: [
      '.....kkkkkk.....',
      '....kllllllk....',
      '...klskkkksdk...',
      '...ksk....kdk...',
      '...ksk....kdk...',
      '..kkkkkkkkkkkk..',
      '..krbbmbbmbbrk..',
      '..kbbmghhgmbmk..',
      '..kbmbbbmggbbk..',
      '..kbbmbmggbmbk..',
      '..kbmbbmggbbbk..',
      '..kbbmbbmbmbmk..',
      '..kbmbbmggbmbk..',
      '..krbmbbmbbmrk..',
      '..kkkkkkkkkkkk..',
      '................',
    ],
  },

  // 38. Collector rank pixel shield emblem
  rank_crest: {
    anim: 'spark',
    pal: {
      k: '#1c1208', g: '#f2c244', h: '#fff4a6', d: '#a66b12',
      r: '#b82232', n: '#1b1e2b', w: '#ffffff',
    },
    grid: [
      '....k..kk..k....',
      '...khkkhhkkhk...',
      '...kggggggggk...',
      '..kkkkkkkkkkkk..',
      '..kghhhhhhhggk..',
      '..kgrrrggnnngk..',
      '..kgrrhggnnngk..',
      '..kgrhhgghnngk..',
      '..kgnnhhhhrngk..',
      '...kgnnhhrngk...',
      '...kgnnghrngk...',
      '....kgnngngk....',
      '.....kggggk.....',
      '......kggk......',
      '.......kk.......',
      '................',
    ],
  },
});

// ---------------------------------------------------------------------------
// Color Helpers & 32×32 Pixel Buffer Renderer
// ---------------------------------------------------------------------------
function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, ch => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[ch]));
}

function hexToRgb(hex) {
  if (!hex || hex[0] !== '#' || hex.length < 7) return [0, 0, 0];
  return [
    parseInt(hex.slice(1, 3), 16) || 0,
    parseInt(hex.slice(3, 5), 16) || 0,
    parseInt(hex.slice(5, 7), 16) || 0,
  ];
}

function rgbToHex(r, g, b) {
  const clamp = v => Math.max(0, Math.min(255, Math.round(v)));
  return '#' + [clamp(r), clamp(g), clamp(b)].map(v => v.toString(16).padStart(2, '0')).join('');
}

function mixHex(a, b, t) {
  const [r1, g1, b1] = hexToRgb(a);
  const [r2, g2, b2] = hexToRgb(b);
  return rgbToHex(r1 + (r2 - r1) * t, g1 + (g2 - g1) * t, b1 + (b2 - b1) * t);
}

const PEWTER_CACHE = new Map();
function toLockedPewter(hex, x, y, isCavity) {
  const key = `${hex}|${(x & 1) + ((y & 1) << 1)}|${isCavity ? 1 : 0}`;
  const cached = PEWTER_CACHE.get(key);
  if (cached) return cached;
  const [r, g, b] = hexToRgb(hex);
  const lum = 0.299 * r + 0.587 * g + 0.114 * b;
  const bayer = ((x & 1) ^ (y & 1)) ? 0.92 : 1.06;
  const base = isCavity ? (12 + lum * 0.16) : (22 + lum * 0.34);
  const v = base * bayer;
  const out = rgbToHex(v * 0.94, v * 0.97, v * 1.12);
  PEWTER_CACHE.set(key, out);
  return out;
}

function shieldHalfW(y) {
  if (y < 8 || y > 31) return -1;
  if (y <= 21) return 11.5;
  const table = [11.0, 10.5, 9.5, 8.5, 7.0, 5.5, 4.0, 2.5, 1.0, 0.5];
  return table[y - 22] ?? -1;
}

function renderMedalGrid(iconId, { tier = 'gold', locked = false, secret = false, frame = 0, category } = {}) {
  const grid = new Array(1024).fill(null);
  const mask = new Uint8Array(1024); // 1=ribbon, 2=bezel metal, 3=inner cavity, 4=sprite, 5=vfx
  const f = Math.max(0, Math.floor(Number(frame) || 0));

  const isSecretLocked = Boolean(locked && secret) || iconId === 'locked_secret';
  const resolvedIconId = isSecretLocked
    ? 'locked_secret'
    : (SPRITE_DEFS[iconId] ? iconId : 'rank_crest');
  const resolvedTier = TIER_META[tier] ? tier : 'bronze';
  const resolvedCategory = CATEGORY_META[category]
    ? category
    : (DEFAULT_CATEGORY_BY_ICON[resolvedIconId] || DEFAULT_CATEGORY_BY_ICON[iconId] || 'story');

  const setPx = (x, y, col, m = 0) => {
    if (x < 0 || x >= 32 || y < 0 || y >= 32 || !col) return;
    const idx = (y << 5) + x;
    grid[idx] = col;
    if (m) mask[idx] = m;
  };

  const getMask = (x, y) => (x < 0 || x >= 32 || y < 0 || y >= 32) ? 0 : mask[(y << 5) + x];

  // ---------------- Layer 1: Stitched Pixel Top Ribbon & Clasp (y = 0..8)
  const rib = RIBBON_THEMES[resolvedCategory] || RIBBON_THEMES.story;
  const barHi = resolvedTier === 'silver' ? '#e3ecfa'
    : resolvedTier === 'diamond' ? '#9cf2ff'
    : resolvedTier === 'prismatic' ? PRISMATIC_RAMP[f % 12]
    : resolvedTier === 'bronze' ? '#edb07b'
    : '#ffeba0';
  const barMid = resolvedTier === 'silver' ? '#8c9db8'
    : resolvedTier === 'diamond' ? '#2c84d4'
    : resolvedTier === 'prismatic' ? '#d4a13b'
    : resolvedTier === 'bronze' ? '#a6572b'
    : '#c98e27';
  const barLo = resolvedTier === 'silver' ? '#48566e'
    : resolvedTier === 'diamond' ? '#163c80'
    : resolvedTier === 'bronze' ? '#632e15'
    : '#73440d';

  for (let x = 9; x <= 22; x++) {
    setPx(x, 0, rib.out, 1);
    setPx(x, 1, x < 14 ? barHi : x > 19 ? barLo : barMid, 2);
    setPx(x, 2, rib.out, 1);
  }
  setPx(8, 1, rib.out, 1);
  setPx(23, 1, rib.out, 1);

  for (let y = 2; y <= 6; y++) {
    const inset = y === 6 ? 1 : 0;
    const x0 = 10 + inset;
    const x1 = 21 - inset;
    setPx(x0 - 1, y, rib.out, 1);
    setPx(x1 + 1, y, rib.out, 1);
    for (let x = x0; x <= x1; x++) {
      let col = rib.outer;
      if (x === 10 || x === 11) col = y <= 3 ? rib.outerHi : rib.outer;
      else if (x === 20 || x === 21) col = rib.outer;
      else if (x === 12 || x === 19) col = rib.stripe;
      else if (x === 15 || x === 16) col = rib.center;
      else col = rib.mid;
      if ((x === 11 || x === 20) && (y === 3 || y === 5)) col = rib.stitch;
      setPx(x, y, col, 1);
    }
  }

  // Clasp ring connecting ribbon to bezel (y = 6..8)
  for (let x = 13; x <= 18; x++) {
    setPx(x, 6, x === 13 || x === 18 ? rib.out : barHi, x === 13 || x === 18 ? 1 : 2);
  }
  setPx(13, 7, rib.out, 1);
  setPx(14, 7, barMid, 2);
  setPx(15, 7, barHi, 2);
  setPx(16, 7, barHi, 2);
  setPx(17, 7, barLo, 2);
  setPx(18, 7, rib.out, 1);

  // ---------------- Layer 2: 5 Distinct Tiered Pixel Bezels (cx=15.5, cy=18.5)
  const cx = 15.5;
  const cy = 18.5;

  if (resolvedTier === 'bronze') {
    // Riveted Hammered Copper Octagon
    for (let y = 7; y <= 30; y++) {
      for (let x = 4; x <= 27; x++) {
        const dx = Math.abs(x - cx);
        const dy = Math.abs(y - cy);
        const m = Math.max(dx, dy);
        const s = dx + dy;
        if (m <= 11.6 && s <= 16.6) {
          if (m > 10.6 || s > 15.3) {
            setPx(x, y, '#29130a', 1);
          } else if (m > 8.6 || s > 12.7) {
            const light = (x - cx) + (y - cy);
            const hammer = ((x * 3 + y * 5) & 3) === 0 ? 1 : 0;
            let col = '#a65529';
            if (light < -7.5) col = '#f5ba82';
            else if (light < -1.5) col = hammer ? '#e09355' : '#cc773d';
            else if (light < 5.5) col = hammer ? '#944a22' : '#a65529';
            else col = '#6b3216';
            if (m <= 9.2 && s <= 13.3) col = light < 0 ? '#5e2b14' : '#d68549';
            setPx(x, y, col, 2);
          } else {
            const cav = (y - 10) < 7 ? '#1d130f' : (y - 10) > 12 ? '#120b08' : '#170f0b';
            setPx(x, y, cav, 3);
          }
        }
      }
    }
    // Hammered corner rivets (4 chamfer corners + 4 cardinal studs)
    const rivets = [[8, 11], [23, 11], [8, 26], [23, 26], [5, 18], [26, 18], [15, 8], [16, 29]];
    for (const [rx, ry] of rivets) {
      setPx(rx, ry, '#ffe0b5', 2);
      setPx(rx + 1, ry, '#5c2810', 2);
    }
  } else if (resolvedTier === 'silver') {
    // Beveled Brushed Chrome Heater Shield
    for (let y = 7; y <= 31; y++) {
      const hw = shieldHalfW(y);
      if (y === 7) {
        for (let x = 5; x <= 26; x++) setPx(x, 7, '#19202e', 1);
        continue;
      }
      if (hw < 0) continue;
      for (let x = 3; x <= 28; x++) {
        const dx = Math.abs(x - cx);
        if (dx <= hw + 0.6) {
          const isOuterEdge = dx > hw - 0.45 || y === 8 || y >= 30;
          const innerW = y >= 10 && y <= 26 ? Math.max(0, hw - 2.9) : -1;
          if (isOuterEdge && (y === 31 || dx > hw - 0.45)) {
            setPx(x, y, '#19202e', 1);
          } else if (y >= 10 && y <= 26 && dx <= innerW) {
            const cav = y < 16 ? '#141b29' : y > 22 ? '#0b0f18' : '#101521';
            setPx(x, y, cav, 3);
          } else {
            const light = (x - cx) * 0.8 + (y - cy) * 0.65;
            const brush = (x & 1) === 0 ? 1 : 0;
            let col = '#8c9db8';
            if (y === 8 || light < -7.5) col = '#f2f7ff';
            else if (light < -1.5) col = brush ? '#d4e0f2' : '#bccbe0';
            else if (light < 5.5) col = brush ? '#98a9c4' : '#7f91ad';
            else col = '#516078';
            // Inner bevel catchline
            if (y === 10 && dx <= innerW + 1) col = '#3d4a61';
            setPx(x, y, col, 2);
          }
        }
      }
    }
    // Shoulder chrome bevel studs + pointed bottom jewel
    setPx(6, 9, '#ffffff', 2);
    setPx(25, 9, '#d4e0f2', 2);
    setPx(15, 28, '#ffffff', 2);
    setPx(16, 28, '#9fd0ff', 2);
  } else if (resolvedTier === 'gold') {
    // Laurel-Wreathed Imperial Gold Coin
    // First draw outer sculpted laurel wreath branches flanking the coin
    const laurelLeft = [
      [4, 11], [5, 11], [3, 12], [4, 12], [5, 12],
      [2, 14], [3, 14], [4, 14], [2, 15], [3, 15], [4, 15],
      [2, 17], [3, 17], [4, 17], [2, 18], [3, 18], [4, 18],
      [2, 20], [3, 20], [4, 20], [3, 21], [4, 21],
      [3, 23], [4, 23], [5, 23], [4, 24], [5, 24],
      [5, 26], [6, 26], [7, 27], [8, 28], [9, 28], [10, 29], [11, 29], [12, 29],
    ];
    for (const [lx, ly] of laurelLeft) {
      const rx = 31 - lx;
      // 1px dark outline behind leaves
      for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        if (!getMask(lx + ox, ly + oy)) setPx(lx + ox, ly + oy, '#301b05', 1);
        if (!getMask(rx + ox, ly + oy)) setPx(rx + ox, ly + oy, '#301b05', 1);
      }
    }
    for (const [lx, ly] of laurelLeft) {
      const rx = 31 - lx;
      const hi = ((ly + lx) & 1) === 0;
      setPx(lx, ly, hi ? '#ffe880' : '#d69c28', 2);
      setPx(rx, ly, hi ? '#ebb63d' : '#a86f16', 2);
    }
    // Sovereign gold coin body
    for (let y = 7; y <= 30; y++) {
      for (let x = 4; x <= 27; x++) {
        const dx = x - cx;
        const dy = y - cy;
        const r = Math.hypot(dx, dy);
        if (r <= 11.45) {
          if (r > 10.55) {
            setPx(x, y, '#331c05', 1);
          } else if (r > 8.65) {
            const light = dx + dy;
            const milled = ((Math.round(Math.atan2(dy, dx) * 9)) & 1) === 0;
            let col = '#c78c20';
            if (light < -7.5) col = '#fff2a6';
            else if (light < -1.5) col = milled ? '#f5cb56' : '#e3ae34';
            else if (light < 5.5) col = milled ? '#c78c20' : '#ad7216';
            else col = '#7a490c';
            if (r <= 9.15) col = light < 0 ? '#78460b' : '#ffe380';
            setPx(x, y, col, 2);
          } else {
            const cav = r < 5.5 ? '#211014' : '#14090c';
            setPx(x, y, cav, 3);
          }
        }
      }
    }
    // Bottom laurel ribbon knot
    setPx(14, 29, '#c92638', 1);
    setPx(15, 29, '#ffdf78', 2);
    setPx(16, 29, '#ffdf78', 2);
    setPx(17, 29, '#c92638', 1);
    setPx(15, 30, '#331c05', 1);
    setPx(16, 30, '#331c05', 1);
  } else if (resolvedTier === 'diamond') {
    // Faceted Cyber-Cyan & Sapphire Crystal Crest
    for (let y = 6; y <= 31; y++) {
      for (let x = 1; x <= 30; x++) {
        const dx = x - cx;
        const dy = y - cy;
        const adx = Math.abs(dx);
        const ady = Math.abs(dy);
        const oct = adx <= 11.4 && ady <= 11.4 && (adx + ady) <= 15.9;
        const topSpike = adx <= 1.6 && y >= 6 && y <= 8 && (adx + (8 - y)) <= 2.1;
        const botSpike = adx <= 1.6 && y >= 29 && y <= 31 && (adx + (y - 29)) <= 2.1;
        const sideSpike = ady <= 1.6 && (x <= 3 || x >= 28) && (ady + (x <= 3 ? (3 - x) : (x - 28))) <= 2.1;
        const inOuter = oct || topSpike || botSpike || sideSpike;
        if (!inOuter) continue;

        const inRim = (adx <= 10.4 && ady <= 10.4 && (adx + ady) <= 14.8)
          || (adx <= 0.8 && (y === 7 || y === 30))
          || (ady <= 0.8 && (x === 2 || x === 29));
        const inWell = adx <= 8.3 && ady <= 8.3 && (adx + ady) <= 12.3;

        if (!inRim) {
          setPx(x, y, '#0a142e', 1);
        } else if (inWell) {
          const dust = ((x * 7 + y * 13) % 23) === 0;
          const cav = dust ? '#1b3566' : (y < 16 ? '#0d1933' : '#070e1f');
          setPx(x, y, cav, 3);
        } else {
          // 8 distinct angular crystal facets
          const angle = Math.atan2(dy, dx);
          const facet = Math.floor(((angle + Math.PI) / (Math.PI / 4))) & 7;
          const facetPalette = [
            '#8ff6ff', '#45cbf5', '#216ec4', '#163b87',
            '#2b8ce0', '#59e0ff', '#c9fbff', '#3196eb',
          ];
          let col = facetPalette[facet];
          if ((adx + ady) > 13.7 && (dx + dy) < -4) col = '#ffffff';
          setPx(x, y, col, 2);
        }
      }
    }
  } else {
    // Prismatic: Animated Palette-Cycling Mythic Star-Frame + Holographic Scanline Shimmer
    // 4 diagonal star tips + 4 cardinal long spikes
    const diagTips = [
      [5, 8], [6, 8], [6, 9], [7, 9], [5, 9],
      [26, 8], [25, 8], [25, 9], [24, 9], [26, 9],
      [5, 29], [6, 29], [6, 28], [7, 28], [5, 28],
      [26, 29], [25, 29], [25, 28], [24, 28], [26, 28],
    ];
    for (const [tx, ty] of diagTips) {
      for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        if (!getMask(tx + ox, ty + oy)) setPx(tx + ox, ty + oy, '#1b0c29', 1);
      }
    }
    for (const [tx, ty] of diagTips) {
      const idx = (Math.floor((tx + ty) / 2) + f) % PRISMATIC_RAMP.length;
      setPx(tx, ty, PRISMATIC_RAMP[idx], 2);
    }

    for (let y = 5; y <= 31; y++) {
      for (let x = 1; x <= 30; x++) {
        const dx = x - cx;
        const dy = y - cy;
        const adx = Math.abs(dx);
        const ady = Math.abs(dy);
        const r = Math.hypot(dx, dy);
        const cardSpike = (adx <= 1.6 && (y <= 8 || y >= 29)) || (ady <= 1.6 && (x <= 4 || x >= 27));
        const inStar = r <= 11.65 || (cardSpike && (r <= 14.2));
        if (!inStar) continue;

        const inWell = r <= 8.45;
        const isBorder = !cardSpike && r > 10.75;
        const isSpikeBorder = cardSpike && r > 13.15;

        if (isBorder || isSpikeBorder) {
          setPx(x, y, '#1d0d2e', 1);
        } else if (inWell) {
          const scan = ((x - y + f) & 7) === 0;
          const cav = scan ? '#1e1336' : (r < 5.5 ? '#150c26' : '#0b0614');
          setPx(x, y, cav, 3);
        } else {
          const pIdx = (((x + y) >> 1) + f) % PRISMATIC_RAMP.length;
          const isInnerFiligree = r <= 9.2;
          const holoLine = ((x - y + f * 2) & 7) === 0;
          let col = isInnerFiligree
            ? (dx + dy < 0 ? '#fff2a6' : '#d49a2a')
            : (dx + dy > 8 ? PRISMATIC_DARK_RAMP[pIdx] : PRISMATIC_RAMP[pIdx]);
          if (holoLine) col = mixHex(col, '#ffffff', 0.65);
          setPx(x, y, col, 2);
        }
      }
    }
  }

  // ---------------- Layer 3: Bespoke 16×16 Center Sprite (ox=8, oy=11)
  const sprite = SPRITE_DEFS[resolvedIconId] || SPRITE_DEFS.rank_crest;
  const ox = 8;
  const oy = 11;
  const sPixels = [];

  for (let sy = 0; sy < 16; sy++) {
    const row = sprite.grid[sy] || '';
    for (let sx = 0; sx < 16; sx++) {
      const ch = row[sx];
      if (!ch || ch === '.') continue;
      let col = sprite.pal[ch];
      if (!col) continue;

      // Subtle quantized sprite micro-animation when unlocked
      let tx = ox + sx;
      let ty = oy + sy;
      if (!locked && sprite.anim) {
        const phase = f % 8;
        if (sprite.anim === 'steam' && (ch === 's' || ch === 't' || (resolvedIconId === 'midnight_odds_mug' && ch === 'w') || (resolvedIconId === 'crown_taipei' && ch === 'w') || (resolvedIconId === 'white_civic_dawn' && ch === 'w' && sy >= 11))) {
          if (phase >= 4) tx += (sy & 1) ? 1 : -1;
          if (phase === 2 || phase === 6) ty -= 1;
        } else if (sprite.anim === 'flame_warm' && (ch === 'y' || ch === 'o' || ch === 'r') && sy <= 4) {
          if ((phase + sx) % 3 === 0) col = '#fff8bd';
          if (phase % 2 === 1 && sy <= 2) ty -= 1;
        } else if (sprite.anim === 'flame_blue' && (ch === 'c' || ch === 'b' || ch === 'w') && (sy <= 3 || sx <= 2 || sx >= 13)) {
          if ((phase + sy) % 3 === 0) col = '#ffffff';
          if (phase % 2 === 1 && sy <= 2) ty -= 1;
        } else if (sprite.anim === 'pulse_red' && ch === 'r' && (phase === 0 || phase === 1)) {
          col = '#ff9eaa';
        } else if (sprite.anim === 'screen_glow' && (ch === 'g' || ch === 'a' || ch === 'c' || ch === 'w') && phase === 3 && ((sx + sy) & 1) === 0) {
          col = '#ffffff';
        } else if (sprite.anim === 'spark' && (ch === 'w' || ch === 'h' || ch === 'c' || ch === 'y') && sy <= 3 && phase % 2 === 1) {
          col = '#ffffff';
        }
      }
      sPixels.push([tx, ty, col]);
    }
  }

  // 1px dark contrast separation outline on cavity pixels behind sprite
  const occupied = new Set(sPixels.map(([x, y]) => (y << 5) + x));
  for (const [px, py] of sPixels) {
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      const nx = px + dx;
      const ny = py + dy;
      if (nx < 0 || nx >= 32 || ny < 0 || ny >= 32) continue;
      const nIdx = (ny << 5) + nx;
      if (!occupied.has(nIdx) && mask[nIdx] === 3) {
        grid[nIdx] = '#090608';
      }
    }
  }

  // Paint center sprite pixels
  for (const [px, py, col] of sPixels) {
    setPx(px, py, col, 4);
  }

  // ---------------- Layer 4: Locked Pewter Shader OR Unlocked Specular Glint + Pixel Sparkles
  if (locked) {
    for (let y = 0; y < 32; y++) {
      for (let x = 0; x < 32; x++) {
        const idx = (y << 5) + x;
        const col = grid[idx];
        if (!col) continue;
        // Keep the mysterious amber `?` glowing softly on locked_secret
        if (isSecretLocked && mask[idx] === 4 && (col === '#ffd86b' || col === '#fff4bd')) {
          continue;
        }
        grid[idx] = toLockedPewter(col, x, y, mask[idx] === 3);
      }
    }
  } else {
    // 1. Diagonal stepped specular glint sweeping across metallic rim (mask === 2)
    const sweepPhase = f % 24;
    if (sweepPhase < 14) {
      const sweepDiag = 10 + sweepPhase * 3;
      const glintColor = resolvedTier === 'diamond' ? '#e8fdff'
        : resolvedTier === 'prismatic' ? '#ffffff'
        : resolvedTier === 'silver' ? '#ffffff'
        : '#fff8d4';
      for (let y = 0; y < 32; y++) {
        for (let x = 0; x < 32; x++) {
          const idx = (y << 5) + x;
          if (mask[idx] !== 2) continue;
          const d = x + y;
          if (d === sweepDiag || d === sweepDiag + 1) {
            grid[idx] = d === sweepDiag ? glintColor : mixHex(grid[idx], glintColor, 0.55);
          }
        }
      }
    }

    // 2. Twinkling 4-point pixel stars (+ / ✦) & rising pixel embers on gold / diamond / prismatic
    const drawPixelStar = (sx, sy, stage, colCore, colArm) => {
      if (stage <= 0) return;
      setPx(sx, sy, colCore, 5);
      if (stage >= 2) {
        setPx(sx - 1, sy, colArm, 5);
        setPx(sx + 1, sy, colArm, 5);
        setPx(sx, sy - 1, colArm, 5);
        setPx(sx, sy + 1, colArm, 5);
      }
      if (stage >= 3) {
        setPx(sx - 2, sy, colArm, 5);
        setPx(sx + 2, sy, colArm, 5);
        setPx(sx, sy - 2, colArm, 5);
        setPx(sx, sy + 2, colArm, 5);
      }
    };

    if (resolvedTier === 'gold') {
      const stars = [
        [4, 9, 0],
        [27, 11, 5],
        [26, 27, 10],
      ];
      for (const [sx, sy, off] of stars) {
        const st = [0, 1, 2, 1, 0, 0, 0, 0][(f + off) % 8];
        drawPixelStar(sx, sy, st, '#ffffff', '#ffe678');
      }
      // Subtle rising gold pixel ember
      const ey = 14 - (f % 8);
      setPx(28, ey, (f & 1) ? '#ffe678' : '#ffb838', 5);
    } else if (resolvedTier === 'diamond') {
      const stars = [
        [15, 6, 0],
        [2, 18, 3],
        [29, 19, 6],
        [25, 10, 9],
      ];
      for (const [sx, sy, off] of stars) {
        const st = [0, 1, 2, 3, 2, 1, 0, 0][(f + off) % 8];
        drawPixelStar(sx, sy, st, '#ffffff', '#6ef2ff');
      }
      const ey1 = 15 - (f % 9);
      const ey2 = 25 - ((f + 4) % 9);
      setPx(3, ey1, '#8cf7ff', 5);
      setPx(28, ey2, '#ffffff', 5);
    } else if (resolvedTier === 'prismatic') {
      const stars = [
        [4, 7, 0, '#ffe870'],
        [27, 7, 2, '#ff73d0'],
        [2, 18, 4, '#54f0ff'],
        [29, 19, 6, '#6bffb8'],
        [26, 28, 3, '#fff099'],
      ];
      for (const [sx, sy, off, arm] of stars) {
        const st = [1, 2, 3, 2, 1, 0, 1, 2][(f + off) % 8];
        drawPixelStar(sx, sy, st, '#ffffff', arm);
      }
      // Rising iridescent pixel embers
      const e1y = 26 - (f % 12);
      const e2y = 22 - ((f + 5) % 12);
      setPx(1, e1y, PRISMATIC_RAMP[f % 12], 5);
      setPx(30, e2y, PRISMATIC_RAMP[(f + 6) % 12], 5);
    }
  }

  return { grid, resolvedIconId, resolvedTier, resolvedCategory };
}

/**
 * Draw a crisp 32×32 native pixel-art medal onto a `<canvas>` at integer pixel scaling.
 */
export function drawPixelMedal(canvas, iconId, { tier = 'gold', locked = false, secret = false, frame = 0, scale = 2, category } = {}) {
  if (!canvas || typeof canvas.getContext !== 'function') return null;
  const s = Math.max(1, Math.round(Number(scale) || 2));
  const targetSize = 32 * s;
  if (canvas.width !== targetSize) canvas.width = targetSize;
  if (canvas.height !== targetSize) canvas.height = targetSize;

  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, targetSize, targetSize);

  const { grid, resolvedIconId, resolvedTier, resolvedCategory } = renderMedalGrid(iconId, {
    tier,
    locked,
    secret,
    frame,
    category,
  });

  // Run-length batched fillRect for crisp zero-blur rendering and high FPS
  let pixelCount = 0;
  let lastFill = '';
  for (let y = 0; y < 32; y++) {
    const rowOff = y << 5;
    let x = 0;
    while (x < 32) {
      const col = grid[rowOff + x];
      if (!col) { x++; continue; }
      let run = 1;
      while (x + run < 32 && grid[rowOff + x + run] === col) run++;
      if (col !== lastFill) {
        ctx.fillStyle = col;
        lastFill = col;
      }
      ctx.fillRect(x * s, y * s, run * s, s);
      pixelCount += run;
      x += run;
    }
  }

  return {
    width: targetSize,
    height: targetSize,
    iconId: resolvedIconId,
    tier: resolvedTier,
    category: resolvedCategory,
    pixelCount,
  };
}

// ---------------------------------------------------------------------------
// Stylesheet Idempotent Loader & Motion / rAF Scheduler
// ---------------------------------------------------------------------------
export function ensurePixelAchievementStyles() {
  if (typeof document === 'undefined' || !document.head) return null;
  const existing = document.getElementById('pixelAchievementStyles');
  if (existing) return existing;
  const link = document.createElement('link');
  link.id = 'pixelAchievementStyles';
  link.rel = 'stylesheet';
  link.href = 'css/pixel-achievements.css';
  document.head.appendChild(link);
  return link;
}

function isReducedMotion() {
  if (typeof document !== 'undefined') {
    if (document.body?.classList?.contains('reduced-motion')) return true;
    if (document.documentElement?.classList?.contains('reduced-motion')) return true;
  }
  try {
    if (typeof globalThis.matchMedia === 'function') {
      return Boolean(globalThis.matchMedia('(prefers-reduced-motion: reduce)')?.matches);
    }
  } catch { /* ignore */ }
  return false;
}

// Shared quantized (~10 FPS) animation hub — automatically pauses when hidden, detached, or reduced-motion
const animatedEntries = new Set();
let rafId = null;
let lastTickMs = 0;
let sharedFrame = 0;
let visibilityBound = false;
let intersectionObs = null;

function ensureObservers() {
  if (typeof document !== 'undefined' && !visibilityBound) {
    visibilityBound = true;
    document.addEventListener?.('visibilitychange', () => {
      if (document.hidden) {
        stopAnimator();
      } else if (animatedEntries.size > 0) {
        startAnimator();
      }
    });
  }
  if (!intersectionObs && typeof globalThis.IntersectionObserver === 'function') {
    try {
      intersectionObs = new globalThis.IntersectionObserver(entries => {
        for (const ev of entries) {
          for (const item of animatedEntries) {
            if (item.canvas === ev.target) {
              item.visible = ev.isIntersecting;
            }
          }
        }
      }, { threshold: 0.01 });
    } catch {
      intersectionObs = null;
    }
  }
}

function stopAnimator() {
  if (rafId !== null && typeof globalThis.cancelAnimationFrame === 'function') {
    globalThis.cancelAnimationFrame(rafId);
  }
  rafId = null;
}

function animatorLoop(now) {
  rafId = null;
  if (animatedEntries.size === 0 || (typeof document !== 'undefined' && document.hidden)) {
    return;
  }

  // Prune detached canvases immediately
  for (const entry of [...animatedEntries]) {
    if (entry.canvas && entry.canvas.isConnected === false) {
      intersectionObs?.unobserve?.(entry.canvas);
      animatedEntries.delete(entry);
    }
  }
  if (animatedEntries.size === 0) return;

  if (isReducedMotion()) {
    // Draw clean static frame 0 once and stop ticking
    for (const entry of animatedEntries) {
      if (entry.lastDrawnFrame !== 0) {
        drawPixelMedal(entry.canvas, entry.iconId, { ...entry.opts, frame: 0 });
        entry.lastDrawnFrame = 0;
      }
    }
    return;
  }

  const stepMs = 100; // Authentic 10 FPS quantized pixel animation
  if (!lastTickMs || now - lastTickMs >= stepMs) {
    lastTickMs = now;
    sharedFrame = (sharedFrame + 1) % 240;
    for (const entry of animatedEntries) {
      if (!entry.visible) continue;
      const frame = (sharedFrame + entry.phaseOffset) % 240;
      drawPixelMedal(entry.canvas, entry.iconId, { ...entry.opts, frame });
      entry.lastDrawnFrame = frame;
    }
  }

  if (animatedEntries.size > 0 && typeof globalThis.requestAnimationFrame === 'function') {
    rafId = globalThis.requestAnimationFrame(animatorLoop);
  }
}

function startAnimator() {
  if (rafId !== null) return;
  if (typeof globalThis.requestAnimationFrame !== 'function') return;
  if (typeof document !== 'undefined' && document.hidden) return;
  if (isReducedMotion()) return;
  rafId = globalThis.requestAnimationFrame(animatorLoop);
}

function registerAnimatedMedal(canvas, iconId, opts, phaseOffset = 0) {
  ensureObservers();
  const entry = {
    canvas,
    iconId,
    opts,
    phaseOffset: Math.abs(Math.floor(phaseOffset)) % 24,
    visible: true,
    lastDrawnFrame: 0,
  };
  animatedEntries.add(entry);
  try {
    intersectionObs?.observe?.(canvas);
  } catch { /* ignore */ }
  startAnimator();
  return () => {
    animatedEntries.delete(entry);
    try { intersectionObs?.unobserve?.(canvas); } catch { /* ignore */ }
    if (animatedEntries.size === 0) stopAnimator();
  };
}

// ---------------------------------------------------------------------------
// Data Normalization Helpers
// ---------------------------------------------------------------------------
function normalizeMedalItem(input) {
  if (!input) return null;
  if (typeof input === 'string') {
    const iconId = PIXEL_MEDAL_SET.has(input) ? input : 'rank_crest';
    return {
      id: iconId,
      iconId,
      displayIconId: iconId,
      category: DEFAULT_CATEGORY_BY_ICON[iconId] || 'story',
      tier: 'gold',
      points: 50,
      unlocked: iconId !== 'locked_secret',
      secret: iconId === 'locked_secret',
      displayTitle: iconId,
      displaySubtitle: '',
      displayFlavor: '',
      conditionHint: '',
      progress: null,
      unlockedAt: null,
      unlockedStageId: null,
    };
  }

  const raw = input.achievement ? {
    ...input.achievement,
    unlocked: true,
    unlockedAt: input.record?.at ?? input.record?.unlockedAt ?? input.unlockedAt ?? Date.now(),
    unlockedStageId: input.record?.stageId ?? input.record?.unlockedStageId ?? input.unlockedStageId ?? null,
  } : input;

  const unlocked = Boolean(raw.unlocked);
  const secret = Boolean(raw.secret);
  const iconId = raw.iconId || raw.displayIconId || 'rank_crest';
  const displayIconId = (!unlocked && secret)
    ? 'locked_secret'
    : (raw.displayIconId || iconId);
  const tier = TIER_META[raw.tier] ? raw.tier : 'bronze';
  const category = CATEGORY_META[raw.category]
    ? raw.category
    : (DEFAULT_CATEGORY_BY_ICON[iconId] || 'story');
  const points = Number.isFinite(Number(raw.points)) ? Number(raw.points) : TIER_META[tier].points;

  return {
    ...raw,
    id: raw.id || iconId,
    iconId,
    displayIconId,
    category,
    tier,
    points,
    unlocked,
    secret,
    unlockedAt: raw.unlockedAt ?? raw.at ?? null,
    unlockedStageId: raw.unlockedStageId ?? raw.stageId ?? null,
    displayTitle: (!unlocked && secret)
      ? (raw.displayTitle || '？？？ · 隐藏奖牌')
      : (raw.displayTitle || raw.title || iconId),
    displaySubtitle: (!unlocked && secret)
      ? (raw.displaySubtitle || '继续推进生涯或探索暗线后揭晓')
      : (raw.displaySubtitle || raw.subtitle || ''),
    displayFlavor: (!unlocked && secret)
      ? (raw.displayFlavor || '有些真相只留在尚未翻开的河牌之后。')
      : (raw.displayFlavor || raw.flavor || ''),
    conditionHint: (!unlocked && secret)
      ? '隐藏解锁条件 · 推进生涯与暗线抉择后揭晓'
      : (raw.conditionHint || ''),
    progress: raw.progress && typeof raw.progress === 'object'
      ? {
          current: Math.max(0, Number(raw.progress.current) || 0),
          max: Math.max(1, Number(raw.progress.max) || 1),
        }
      : null,
  };
}

function normalizeSummary(summary) {
  const s = summary || {};
  const items = Array.isArray(s.items) ? s.items.map(normalizeMedalItem).filter(Boolean) : [];
  const total = Number.isFinite(Number(s.total)) ? Number(s.total) : items.length;
  const unlockedCount = Number.isFinite(Number(s.unlockedCount))
    ? Number(s.unlockedCount)
    : items.filter(x => x.unlocked).length;
  const maxPoints = Number.isFinite(Number(s.maxPoints))
    ? Number(s.maxPoints)
    : items.reduce((sum, x) => sum + x.points, 0);
  const points = Number.isFinite(Number(s.points))
    ? Number(s.points)
    : items.filter(x => x.unlocked).reduce((sum, x) => sum + x.points, 0);
  const pct = Number.isFinite(Number(s.pct))
    ? Math.max(0, Math.min(100, Math.round(Number(s.pct))))
    : (total > 0 ? Math.round((unlockedCount / total) * 100) : 0);

  const byCategory = {};
  for (const catId of CATEGORY_ORDER) {
    const provided = s.byCategory?.[catId];
    const catItems = items.filter(x => x.category === catId);
    byCategory[catId] = {
      id: catId,
      label: provided?.label || CATEGORY_META[catId].label,
      total: Number.isFinite(Number(provided?.total)) ? Number(provided.total) : catItems.length,
      unlocked: Number.isFinite(Number(provided?.unlockedCount))
        ? Number(provided.unlockedCount)
        : Number.isFinite(Number(provided?.unlocked))
          ? Number(provided.unlocked)
          : catItems.filter(x => x.unlocked).length,
    };
  }

  const rankTier = TIER_META[s.rankTier]
    ? s.rankTier
    : (pct >= 95 ? 'prismatic' : pct >= 70 ? 'diamond' : pct >= 40 ? 'gold' : pct >= 18 ? 'silver' : 'bronze');
  const rankTitle = s.rankTitle || ({
    bronze: '一楼车库新秀',
    silver: '五号公路牌手',
    gold: '赌城职业常客',
    diamond: '跨洋巡回宗师',
    prismatic: '查士丁尼大满贯殿堂',
  }[rankTier]);

  return {
    total,
    unlockedCount,
    points,
    maxPoints,
    pct,
    rankTitle,
    rankTier,
    byCategory,
    items,
  };
}

function formatUnlockDate(ts) {
  if (!ts) return '';
  try {
    const d = new Date(ts);
    if (Number.isNaN(d.getTime())) return String(ts);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  } catch {
    return '';
  }
}

function hashPhase(str) {
  let h = 0;
  const s = String(str || '');
  for (let i = 0; i < s.length; i++) h = ((h << 5) - h + s.charCodeAt(i)) | 0;
  return Math.abs(h) % 24;
}

function segmentedBarHTML(pct, segments = 16, cls = '') {
  const safePct = Math.max(0, Math.min(100, Number(pct) || 0));
  const filled = Math.round((safePct / 100) * segments);
  let cells = '';
  for (let i = 0; i < segments; i++) {
    cells += `<i class="px-seg-cell ${i < filled ? 'is-on' : ''}"></i>`;
  }
  return `<div class="px-seg-bar ${cls}" role="progressbar" aria-valuenow="${safePct}" aria-valuemin="0" aria-valuemax="100">${cells}</div>`;
}

// ---------------------------------------------------------------------------
// Public UI Component: createPixelMedalElement
// ---------------------------------------------------------------------------
export function createPixelMedalElement(itemInput, { size = 64, animated = true, interactive = true, onInspect, sound } = {}) {
  ensurePixelAchievementStyles();
  const item = normalizeMedalItem(itemInput);
  if (typeof document === 'undefined' || !item) return null;

  const pxSize = Math.max(32, Math.round(Number(size) || 64));
  const scale = Math.max(1, Math.round(pxSize / 32));
  const isLocked = !item.unlocked;
  const isSecretLocked = isLocked && item.secret;

  const el = document.createElement(interactive ? 'button' : 'div');
  if (interactive) el.type = 'button';
  el.className = [
    'px-medal-slot',
    `tier-${item.tier}`,
    `cat-${item.category}`,
    isLocked ? 'is-locked' : 'is-unlocked',
    isSecretLocked ? 'is-secret' : '',
    interactive ? 'is-interactive' : '',
  ].filter(Boolean).join(' ');
  el.dataset.medalId = item.id;
  el.dataset.iconId = item.displayIconId;
  el.dataset.tier = item.tier;
  if (interactive) {
    el.setAttribute('aria-label', `${item.displayTitle}（${TIER_META[item.tier]?.label || item.tier}）`);
  }

  const canvas = document.createElement('canvas');
  canvas.className = 'px-medal-canvas';
  canvas.width = 32 * scale;
  canvas.height = 32 * scale;
  canvas.style.width = `${pxSize}px`;
  canvas.style.height = `${pxSize}px`;
  el.appendChild(canvas);

  const drawOpts = {
    tier: item.tier,
    locked: isLocked,
    secret: item.secret,
    scale,
    category: item.category,
  };
  drawPixelMedal(canvas, item.displayIconId, { ...drawOpts, frame: 0 });

  let disposeAnim = null;
  if (animated && (!isLocked || item.displayIconId === 'rank_crest')) {
    disposeAnim = registerAnimatedMedal(canvas, item.displayIconId, drawOpts, hashPhase(item.id));
  }

  if (interactive) {
    el.addEventListener('click', ev => {
      ev.stopPropagation?.();
      sound?.play?.('button');
      if (typeof onInspect === 'function') onInspect(item);
      else openMedalInspector(item, { sound });
    });
  }

  el._pxCanvas = canvas;
  el._pxDispose = () => disposeAnim?.();
  return el;
}

// ---------------------------------------------------------------------------
// Public UI Component: renderAchievementShowcase
// ---------------------------------------------------------------------------
export function renderAchievementShowcase(root, summaryInput, {
  initialCategory = 'all',
  initialFilter = 'all',
  sound,
  onSelectMedal,
} = {}) {
  if (!root) return null;
  ensurePixelAchievementStyles();

  const summary = normalizeSummary(summaryInput);
  let activeCategory = ['all', ...CATEGORY_ORDER].includes(initialCategory) ? initialCategory : 'all';
  let activeFilter = ['all', 'unlocked', 'locked'].includes(initialFilter) ? initialFilter : 'all';

  const tierCounts = Object.fromEntries(TIER_ORDER.map(t => [t, { unlocked: 0, total: 0 }]));
  for (const it of summary.items) {
    if (tierCounts[it.tier]) {
      tierCounts[it.tier].total++;
      if (it.unlocked) tierCounts[it.tier].unlocked++;
    }
  }

  root.innerHTML = '';
  const wrap = document.createElement('section');
  wrap.className = 'px-ach-showcase';
  wrap.setAttribute('aria-label', '16-Bit 像素勋章陈列馆');

  // 1. Collector Rank Header
  const header = document.createElement('header');
  header.className = `px-rank-banner tier-${summary.rankTier}`;
  header.innerHTML = `
    <div class="px-rank-crest-box" data-role="rank-crest"></div>
    <div class="px-rank-main">
      <div class="px-rank-eyebrow">
        <span>16-BIT TROPHY CABINET</span>
        <span class="px-tier-pill tier-${esc(summary.rankTier)}">${esc(TIER_META[summary.rankTier]?.label || '铜铸')}勋阶</span>
      </div>
      <h3 class="px-rank-title">${esc(summary.rankTitle)}</h3>
      <div class="px-rank-progress-row">
        ${segmentedBarHTML(summary.pct, 20, `tier-${summary.rankTier}`)}
        <span class="px-rank-pct num">${summary.pct}%</span>
      </div>
      <div class="px-tier-breakdown">
        ${TIER_ORDER.map(t => `
          <span class="px-tier-chip tier-${t}" title="${esc(TIER_META[t].label)}勋章">
            <i></i><b>${tierCounts[t].unlocked}</b>/${tierCounts[t].total}
          </span>
        `).join('')}
      </div>
    </div>
    <div class="px-rank-stats">
      <div class="px-stat-plaque">
        <span class="px-stat-k">已收录勋章</span>
        <strong class="px-stat-v num">${summary.unlockedCount} <small>/ ${summary.total}</small></strong>
      </div>
      <div class="px-stat-plaque is-gold">
        <span class="px-stat-k">殿堂积分</span>
        <strong class="px-stat-v num">${summary.points.toLocaleString('en-US')} <small>/ ${summary.maxPoints.toLocaleString('en-US')} PTS</small></strong>
      </div>
    </div>
  `;

  const crestHost = header.querySelector('[data-role="rank-crest"]');
  if (crestHost) {
    const crestEl = createPixelMedalElement({
      id: 'collector_rank_crest',
      iconId: 'rank_crest',
      displayIconId: 'rank_crest',
      category: 'system',
      tier: summary.rankTier,
      unlocked: true,
      secret: false,
      displayTitle: summary.rankTitle,
    }, { size: 96, animated: true, interactive: false });
    if (crestEl) crestHost.appendChild(crestEl);
  }
  wrap.appendChild(header);

  // 2. Category & Lock Filter Controls
  const controls = document.createElement('div');
  controls.className = 'px-ach-controls';
  const catButtons = [
    { id: 'all', label: '全部', unlocked: summary.unlockedCount, total: summary.total },
    ...CATEGORY_ORDER.map(cid => ({
      id: cid,
      label: summary.byCategory[cid]?.label || CATEGORY_META[cid].label,
      unlocked: summary.byCategory[cid]?.unlocked ?? 0,
      total: summary.byCategory[cid]?.total ?? 0,
    })),
  ];

  controls.innerHTML = `
    <div class="px-cat-pills" role="tablist" aria-label="勋章分类筛选">
      ${catButtons.map(c => `
        <button type="button" role="tab" class="px-pill ${activeCategory === c.id ? 'is-active' : ''}" data-cat="${c.id}" aria-selected="${activeCategory === c.id}">
          <span>${esc(c.label)}</span>
          <em class="num">${c.unlocked}/${c.total}</em>
        </button>
      `).join('')}
    </div>
    <div class="px-lock-filter" role="group" aria-label="解锁状态筛选">
      <button type="button" class="px-seg-btn ${activeFilter === 'all' ? 'is-active' : ''}" data-filter="all">全部</button>
      <button type="button" class="px-seg-btn ${activeFilter === 'unlocked' ? 'is-active' : ''}" data-filter="unlocked">已解锁</button>
      <button type="button" class="px-seg-btn ${activeFilter === 'locked' ? 'is-active' : ''}" data-filter="locked">未解锁</button>
    </div>
  `;
  wrap.appendChild(controls);

  // 3. Dark Velvet Pixel Pedestal Grid
  const gridEl = document.createElement('div');
  gridEl.className = 'px-medal-grid';
  wrap.appendChild(gridEl);
  root.appendChild(wrap);

  function handleInspect(item) {
    if (typeof onSelectMedal === 'function') onSelectMedal(item);
    else openMedalInspector(item, { sound });
  }

  function renderGrid() {
    gridEl.innerHTML = '';
    const filtered = summary.items.filter(it => {
      if (activeCategory !== 'all' && it.category !== activeCategory) return false;
      if (activeFilter === 'unlocked' && !it.unlocked) return false;
      if (activeFilter === 'locked' && it.unlocked) return false;
      return true;
    });

    if (filtered.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'px-empty-cabinet';
      empty.innerHTML = `
        <div class="px-empty-slot" data-role="empty-icon"></div>
        <p>${activeFilter === 'unlocked' ? '该分类暂未收录勋章，坐上牌桌或推进生涯即可点亮。' : '当前筛选下没有匹配的勋章。'}</p>
        <button type="button" class="px-reset-btn">显示全部勋章</button>
      `;
      const iconHost = empty.querySelector('[data-role="empty-icon"]');
      if (iconHost) {
        const lockEl = createPixelMedalElement('locked_secret', { size: 64, animated: false, interactive: false });
        if (lockEl) iconHost.appendChild(lockEl);
      }
      empty.querySelector('.px-reset-btn')?.addEventListener('click', () => {
        sound?.play?.('button');
        activeCategory = 'all';
        activeFilter = 'all';
        syncControls();
        renderGrid();
      });
      gridEl.appendChild(empty);
      return;
    }

    for (const item of filtered) {
      const card = document.createElement('article');
      card.className = [
        'px-medal-card',
        `tier-${item.tier}`,
        `cat-${item.category}`,
        item.unlocked ? 'is-unlocked' : 'is-locked',
        (!item.unlocked && item.secret) ? 'is-secret' : '',
      ].filter(Boolean).join(' ');
      card.tabIndex = 0;
      card.setAttribute('role', 'button');
      card.setAttribute('aria-label', `${item.displayTitle} · ${TIER_META[item.tier]?.label || item.tier} · ${item.unlocked ? '已解锁' : '未解锁'}`);
      card.dataset.medalId = item.id;

      const tierInfo = TIER_META[item.tier] || TIER_META.bronze;
      const catInfo = CATEGORY_META[item.category] || CATEGORY_META.story;
      const progPct = item.progress
        ? Math.min(100, Math.round((item.progress.current / item.progress.max) * 100))
        : (item.unlocked ? 100 : 0);

      card.innerHTML = `
        <div class="px-card-top">
          <span class="px-cat-tag cat-${esc(item.category)}">${esc(catInfo.short)}</span>
          <span class="px-tier-pill tier-${esc(item.tier)}">${esc(tierInfo.label)}</span>
          <span class="px-pts-tag num">+${item.points}</span>
        </div>
        <div class="px-pedestal-stage">
          <div class="px-pedestal-aura"></div>
          <div class="px-pedestal-medal" data-role="medal-mount"></div>
          <div class="px-pedestal-plinth" aria-hidden="true"></div>
        </div>
        <div class="px-card-body">
          <h4 class="px-card-title">${esc(item.displayTitle)}</h4>
          <p class="px-card-sub">${esc(item.displaySubtitle)}</p>
          ${item.progress ? `
            <div class="px-mini-prog">
              ${segmentedBarHTML(progPct, 10, `tier-${item.tier} is-mini`)}
              <span class="num">${item.progress.current}/${item.progress.max}</span>
            </div>
          ` : ''}
        </div>
        <div class="px-card-foot">
          <span class="px-status-dot ${item.unlocked ? 'is-lit' : ''}"></span>
          <span class="px-status-text">${item.unlocked
            ? (item.unlockedStageId ? `收录于 ${esc(item.unlockedStageId)}` : '已点亮收录')
            : (item.secret ? '隐藏暗线勋章' : '点击查看解锁条件')}</span>
        </div>
      `;

      const mount = card.querySelector('[data-role="medal-mount"]');
      if (mount) {
        const medalEl = createPixelMedalElement(item, {
          size: 64,
          animated: true,
          interactive: false,
        });
        if (medalEl) mount.appendChild(medalEl);
      }

      const openCard = () => {
        sound?.play?.('button');
        handleInspect(item);
      };
      card.addEventListener('click', openCard);
      card.addEventListener('keydown', ev => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault?.();
          openCard();
        }
      });

      gridEl.appendChild(card);
    }
  }

  function syncControls() {
    controls.querySelectorAll('[data-cat]').forEach(btn => {
      const on = btn.dataset.cat === activeCategory;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-selected', String(on));
    });
    controls.querySelectorAll('[data-filter]').forEach(btn => {
      btn.classList.toggle('is-active', btn.dataset.filter === activeFilter);
    });
  }

  controls.querySelectorAll('[data-cat]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (activeCategory === btn.dataset.cat) return;
      sound?.play?.('button');
      activeCategory = btn.dataset.cat;
      syncControls();
      renderGrid();
    });
  });

  controls.querySelectorAll('[data-filter]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (activeFilter === btn.dataset.filter) return;
      sound?.play?.('button');
      activeFilter = btn.dataset.filter;
      syncControls();
      renderGrid();
    });
  });

  renderGrid();
  return {
    element: wrap,
    setCategory(cat) {
      if (['all', ...CATEGORY_ORDER].includes(cat)) {
        activeCategory = cat;
        syncControls();
        renderGrid();
      }
    },
    setFilter(flt) {
      if (['all', 'unlocked', 'locked'].includes(flt)) {
        activeFilter = flt;
        syncControls();
        renderGrid();
      }
    },
  };
}

// ---------------------------------------------------------------------------
// Public UI Component: renderCompactMedalShelf (for #codexDrawer & Vault)
// ---------------------------------------------------------------------------
export function renderCompactMedalShelf(root, summaryInput, { limit = 12, sound, onOpenFullShowcase } = {}) {
  if (!root) return null;
  ensurePixelAchievementStyles();
  const summary = normalizeSummary(summaryInput);
  const maxItems = Math.max(1, Math.round(Number(limit) || 12));

  // Prioritize unlocked high-tier / recent medals first, then visible uncollected targets
  const sorted = [...summary.items].sort((a, b) => {
    if (a.unlocked !== b.unlocked) return a.unlocked ? -1 : 1;
    if (a.unlocked && b.unlocked) {
      const ta = Number(a.unlockedAt) || 0;
      const tb = Number(b.unlockedAt) || 0;
      if (tb !== ta) return tb - ta;
      return (TIER_META[b.tier]?.order || 0) - (TIER_META[a.tier]?.order || 0);
    }
    if (a.secret !== b.secret) return a.secret ? 1 : -1;
    const ap = a.progress ? a.progress.current / a.progress.max : 0;
    const bp = b.progress ? b.progress.current / b.progress.max : 0;
    if (bp !== ap) return bp - ap;
    return (TIER_META[a.tier]?.order || 0) - (TIER_META[b.tier]?.order || 0);
  });
  const shown = sorted.slice(0, maxItems);

  root.innerHTML = '';
  const shelf = document.createElement('section');
  shelf.className = 'px-compact-shelf';
  shelf.setAttribute('aria-label', '勋章陈列架概览');

  shelf.innerHTML = `
    <div class="px-compact-head">
      <div class="px-compact-crest" data-role="compact-crest"></div>
      <div class="px-compact-meta">
        <div class="px-compact-title-row">
          <strong>${esc(summary.rankTitle)}</strong>
          <span class="px-tier-pill tier-${esc(summary.rankTier)}">${esc(TIER_META[summary.rankTier]?.label || '铜铸')}</span>
        </div>
        <div class="px-compact-nums num">
          <span>已收集 <b>${summary.unlockedCount}</b>/${summary.total}</span>
          <span>·</span>
          <span><b>${summary.points.toLocaleString('en-US')}</b> PTS</span>
        </div>
        ${segmentedBarHTML(summary.pct, 12, `tier-${summary.rankTier} is-mini`)}
      </div>
      ${typeof onOpenFullShowcase === 'function' ? '<button type="button" class="px-shelf-all-btn" data-role="open-all">全部勋章 →</button>' : ''}
    </div>
    <div class="px-compact-grid" data-role="compact-grid"></div>
  `;

  const crestHost = shelf.querySelector('[data-role="compact-crest"]');
  if (crestHost) {
    const crest = createPixelMedalElement({
      id: 'compact_rank_crest',
      iconId: 'rank_crest',
      displayIconId: 'rank_crest',
      category: 'system',
      tier: summary.rankTier,
      unlocked: true,
      secret: false,
      displayTitle: summary.rankTitle,
    }, { size: 48, animated: true, interactive: false });
    if (crest) crestHost.appendChild(crest);
  }

  shelf.querySelector('[data-role="open-all"]')?.addEventListener('click', () => {
    sound?.play?.('button');
    onOpenFullShowcase?.();
  });

  const grid = shelf.querySelector('[data-role="compact-grid"]');
  for (const item of shown) {
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = `px-compact-tile tier-${item.tier} ${item.unlocked ? 'is-unlocked' : 'is-locked'}`;
    tile.title = `${item.displayTitle}（${TIER_META[item.tier]?.label || item.tier}）`;
    tile.setAttribute('aria-label', `${item.displayTitle}（${item.unlocked ? '已解锁' : '未解锁'}）`);

    const medalEl = createPixelMedalElement(item, { size: 48, animated: true, interactive: false });
    if (medalEl) tile.appendChild(medalEl);

    const label = document.createElement('span');
    label.className = 'px-compact-label';
    label.textContent = item.displayTitle;
    tile.appendChild(label);

    tile.addEventListener('click', () => {
      sound?.play?.('button');
      openMedalInspector(item, { sound });
    });
    grid?.appendChild(tile);
  }

  root.appendChild(shelf);
  return { element: shelf, shownCount: shown.length };
}

// ---------------------------------------------------------------------------
// Public UI Component: openMedalInspector (5× Scale 160×160 Pedestal Modal)
// ---------------------------------------------------------------------------
let activeInspectorClose = null;

export function openMedalInspector(itemInput, { sound } = {}) {
  const item = normalizeMedalItem(itemInput);
  if (!item || typeof document === 'undefined' || !document.body) return null;
  ensurePixelAchievementStyles();

  // Cleanly replace any existing inspector modal
  if (typeof activeInspectorClose === 'function') {
    activeInspectorClose(true);
  }
  const stale = document.getElementById('pxMedalInspector');
  stale?.remove?.();

  const tierInfo = TIER_META[item.tier] || TIER_META.bronze;
  const catInfo = CATEGORY_META[item.category] || CATEGORY_META.story;
  const isLocked = !item.unlocked;
  const isSecretLocked = isLocked && item.secret;
  const dateText = formatUnlockDate(item.unlockedAt);
  const progPct = item.progress
    ? Math.min(100, Math.round((item.progress.current / item.progress.max) * 100))
    : (item.unlocked ? 100 : 0);

  const overlay = document.createElement('div');
  overlay.id = 'pxMedalInspector';
  overlay.className = `px-inspector-backdrop tier-${item.tier} ${isLocked ? 'is-locked' : 'is-unlocked'}`;
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', `勋章详情：${item.displayTitle}`);

  const showOrbit = !isLocked && ['gold', 'diamond', 'prismatic'].includes(item.tier);
  overlay.innerHTML = `
    <div class="px-inspector-card tier-${esc(item.tier)}">
      <div class="px-inspector-ribbon cat-${esc(item.category)}" aria-hidden="true"></div>
      <button type="button" class="px-inspector-close" data-role="close" aria-label="关闭勋章详情">×</button>

      <div class="px-inspector-layout">
        <div class="px-inspector-pedestal">
          <div class="px-orbit-ring ${showOrbit ? 'is-active' : ''}" aria-hidden="true">
            <i class="px-orb o1"></i><i class="px-orb o2"></i><i class="px-orb o3"></i><i class="px-orb o4"></i>
          </div>
          <div class="px-inspector-stage" data-role="big-medal"></div>
          <div class="px-velvet-pedestal" aria-hidden="true">
            <span class="px-vp-top"></span>
            <span class="px-vp-mid"></span>
            <span class="px-vp-base"></span>
          </div>
          <div class="px-inspector-scale-note num">32×32 NATIVE PIXEL · 5× MUSEUM VIEW</div>
        </div>

        <div class="px-inspector-info">
          <div class="px-inspector-badges">
            <span class="px-cat-tag cat-${esc(item.category)}">${esc(catInfo.label)}</span>
            <span class="px-tier-pill tier-${esc(item.tier)}">${esc(tierInfo.label)} · ${esc(tierInfo.en)}</span>
            <span class="px-pts-pill num">+${item.points} PTS</span>
            <span class="px-lock-pill ${isLocked ? 'is-locked' : 'is-unlocked'}">${isLocked ? (isSecretLocked ? '隐藏未解锁' : '待解锁') : '已收录'}</span>
          </div>

          <h2 class="px-inspector-title">${esc(item.displayTitle)}</h2>
          ${item.displaySubtitle ? `<p class="px-inspector-sub">${esc(item.displaySubtitle)}</p>` : ''}

          ${item.progress ? `
            <div class="px-inspector-prog">
              <div class="px-inspector-prog-head">
                <span>收录进度</span>
                <b class="num">${item.progress.current} / ${item.progress.max} (${progPct}%)</b>
              </div>
              ${segmentedBarHTML(progPct, 16, `tier-${item.tier}`)}
            </div>
          ` : ''}

          ${item.conditionHint ? `
            <div class="px-inspector-cond">
              <span class="px-cond-k">${isLocked ? '解锁线索' : '达成条件'}</span>
              <p>${esc(item.conditionHint)}</p>
            </div>
          ` : ''}

          ${item.displayFlavor ? `
            <blockquote class="px-inspector-flavor">
              <p>${esc(item.displayFlavor)}</p>
            </blockquote>
          ` : ''}

          <div class="px-inspector-stamp">
            ${item.unlocked
              ? `<span>收录记录：${dateText ? esc(dateText) : '已点亮'}${item.unlockedStageId ? ` · 章节 ${esc(item.unlockedStageId)}` : ''}</span>`
              : '<span>尚未在牌桌或生涯中触发收录</span>'}
          </div>
        </div>
      </div>
    </div>
  `;

  // Mount live 5× scale (160×160) animated pixel medal
  const stage = overlay.querySelector('[data-role="big-medal"]');
  let bigMedalEl = null;
  if (stage) {
    bigMedalEl = createPixelMedalElement(item, {
      size: 160,
      animated: true,
      interactive: false,
    });
    if (bigMedalEl) stage.appendChild(bigMedalEl);
  }

  let closed = false;
  function onKeyDown(ev) {
    if (ev.key === 'Escape') {
      ev.preventDefault?.();
      close(false);
    }
  }

  function close(silent = false) {
    if (closed) return;
    closed = true;
    if (activeInspectorClose === close) activeInspectorClose = null;
    if (!silent) sound?.play?.('button');
    document.removeEventListener?.('keydown', onKeyDown);
    bigMedalEl?._pxDispose?.();
    overlay.remove?.();
  }

  activeInspectorClose = close;
  overlay.querySelector('[data-role="close"]')?.addEventListener('click', () => close(false));
  overlay.addEventListener('click', ev => {
    if (ev.target === overlay) close(false);
  });
  document.addEventListener?.('keydown', onKeyDown);
  document.body.appendChild(overlay);

  return { element: overlay, close };
}

// ---------------------------------------------------------------------------
// Public UI Component: showAchievementUnlockToast (Arcade Plaque + Confetti)
// ---------------------------------------------------------------------------
const toastQueue = [];
let toastActive = false;
let toastDismissTimer = null;

function ensureToastHost() {
  if (typeof document === 'undefined' || !document.body) return null;
  let host = document.getElementById('pxAchToastHost');
  if (!host) {
    host = document.createElement('div');
    host.id = 'pxAchToastHost';
    host.className = 'px-ach-toast-host';
    host.setAttribute('aria-live', 'polite');
    host.setAttribute('aria-atomic', 'false');
    // Always float on the topmost in-game layer above #phoneOverlay (below #headphoneSplash 9500)
    host.style.zIndex = '9000';
    host.style.pointerEvents = 'none';
    document.body.appendChild(host);
  }
  return host;
}

function spawnPixelConfetti(container, tier) {
  if (isReducedMotion() || typeof document === 'undefined') return;
  if (!['gold', 'diamond', 'prismatic'].includes(tier)) return;

  const palettes = {
    gold: ['#fff4b0', '#f5c242', '#d98a1c', '#ffffff'],
    diamond: ['#ffffff', '#8af4ff', '#38b6ff', '#2563eb'],
    prismatic: ['#ffe666', '#ff6bc4', '#54f0ff', '#63f5a5', '#c77dff', '#ffffff'],
  };
  const colors = palettes[tier] || palettes.gold;
  const count = tier === 'prismatic' ? 18 : tier === 'diamond' ? 14 : 10;

  const burst = document.createElement('div');
  burst.className = 'px-confetti-burst';
  burst.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < count; i++) {
    const bit = document.createElement('i');
    bit.className = 'px-confetti-bit';
    const angle = (Math.PI * 2 * i) / count + ((i % 3) - 1) * 0.14;
    const dist = 26 + (i % 4) * 14;
    const dx = Math.round(Math.cos(angle) * dist);
    const dy = Math.round(Math.sin(angle) * dist - 10);
    bit.style.background = colors[i % colors.length];
    bit.style.setProperty('--px-dx', `${dx}px`);
    bit.style.setProperty('--px-dy', `${dy}px`);
    bit.style.animationDelay = `${(i % 4) * 35}ms`;
    burst.appendChild(bit);
  }
  container.appendChild(burst);
}

function pumpToastQueue() {
  if (toastActive || toastQueue.length === 0) return;
  const host = ensureToastHost();
  if (!host) {
    toastQueue.length = 0;
    return;
  }

  toastActive = true;
  const { item, sound, onInspect } = toastQueue.shift();
  const tierInfo = TIER_META[item.tier] || TIER_META.gold;
  const reduced = isReducedMotion();

  sound?.play?.('medal_unlock', { tier: item.tier });

  const card = document.createElement('div');
  card.className = [
    'px-ach-toast',
    `tier-${item.tier}`,
    `cat-${item.category}`,
    reduced ? 'is-reduced' : '',
  ].filter(Boolean).join(' ');
  card.setAttribute('role', 'status');
  card.style.pointerEvents = 'auto';

  card.innerHTML = `
    <div class="px-toast-medal-wrap" data-role="toast-medal"></div>
    <div class="px-toast-body">
      <div class="px-toast-kicker">
        <span class="px-toast-tag">ACHIEVEMENT UNLOCKED</span>
        <span class="px-tier-pill tier-${esc(item.tier)}">${esc(tierInfo.label)}</span>
        <span class="px-toast-pts num">+${item.points}</span>
      </div>
      <strong class="px-toast-title">${esc(item.displayTitle)}</strong>
      ${item.displaySubtitle ? `<p class="px-toast-sub">${esc(item.displaySubtitle)}</p>` : ''}
    </div>
    <button type="button" class="px-toast-close" data-role="dismiss" aria-label="关闭通知">×</button>
  `;

  const medalWrap = card.querySelector('[data-role="toast-medal"]');
  let medalEl = null;
  if (medalWrap) {
    medalEl = createPixelMedalElement({ ...item, unlocked: true }, {
      size: 64,
      animated: !reduced,
      interactive: false,
    });
    if (medalEl) {
      medalEl.classList.add('px-coin-reveal');
      medalWrap.appendChild(medalEl);
    }
    spawnPixelConfetti(medalWrap, item.tier);
  }

  let finished = false;
  let hovered = false;
  const dismiss = () => {
    if (finished) return;
    finished = true;
    if (toastDismissTimer) {
      clearTimeout(toastDismissTimer);
      toastDismissTimer = null;
    }
    card.classList.add('is-leaving');
    const finishNow = () => {
      medalEl?._pxDispose?.();
      card.remove?.();
      toastActive = false;
      pumpToastQueue();
    };
    if (reduced) finishNow();
    else setTimeout(finishNow, 240);
  };

  const scheduleAutoDismiss = (ms = 4200) => {
    if (toastDismissTimer) clearTimeout(toastDismissTimer);
    toastDismissTimer = setTimeout(() => {
      if (!hovered) dismiss();
    }, ms);
  };

  card.addEventListener('mouseenter', () => {
    hovered = true;
    if (toastDismissTimer) {
      clearTimeout(toastDismissTimer);
      toastDismissTimer = null;
    }
  });
  card.addEventListener('mouseleave', () => {
    hovered = false;
    if (!finished) scheduleAutoDismiss(1600);
  });

  card.querySelector('[data-role="dismiss"]')?.addEventListener('click', ev => {
    ev.stopPropagation?.();
    dismiss();
  });

  card.addEventListener('click', () => {
    dismiss();
    if (typeof onInspect === 'function') onInspect(item);
    else openMedalInspector({ ...item, unlocked: true }, { sound });
  });

  host.appendChild(card);
  scheduleAutoDismiss(4200);
}

export function showAchievementUnlockToast(achievementsOrSingle, { sound, onInspect } = {}) {
  ensurePixelAchievementStyles();
  const list = Array.isArray(achievementsOrSingle) ? achievementsOrSingle : [achievementsOrSingle];
  const queued = [];
  for (const entry of list) {
    const item = normalizeMedalItem(entry);
    if (!item) continue;
    const unlockedItem = { ...item, unlocked: true };
    toastQueue.push({ item: unlockedItem, sound, onInspect });
    queued.push(unlockedItem);
  }
  pumpToastQueue();
  return queued;
}
