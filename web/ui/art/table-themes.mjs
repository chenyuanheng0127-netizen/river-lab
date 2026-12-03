export const TABLE_THEMES = {
  sgv_daily: {
    id: 'sgv_daily', tableStyle: 'flat', title: 'S CHAPEL AVE', sub: '$1 / $2 · ALHAMBRA', badge: '一楼车库',
    felt: ['#286346', '#1a4934', '#102f24'], felt3: '#091b15',
    rail: { bg: 'linear-gradient(180deg, #413a33, #282420 49%, #171412)', grainOpacity: 0.45, stitch: '#b5987346', trim: 'steel', finish: 'matte', material: 'folding_rim' },
    chipSet: 'plastic_budget', props: ['binder_clips', 'mooncakes_tin', 'face_down_phone'],
    dealerType: 'human', goldTie: false, lightingKey: 'la', cssClass: 'theme-sgv-daily',
    back: ['#8c1d29', '#5a0e17'], carpet: ['#393027', '#211c19', '#0e0b0a'],
  },
  sgv_night_mtt: {
    id: 'sgv_night_mtt', tableStyle: '3d', title: 'COMMERCE', sub: 'FRIDAY DEEPSTACK', badge: 'COMMERCE',
    felt: ['#583944', '#402832', '#291922'], felt3: '#190f15',
    rail: { bg: 'linear-gradient(180deg, #463a34, #332720 49%, #201a15)', grainOpacity: 0.38, stitch: '#b59b8446', trim: 'copper', finish: 'copper', material: 'saddle' },
    chipSet: 'club_ceramic', props: ['ante_ring', 'coffee_cup'],
    dealerType: 'human', goldTie: false, lightingKey: 'la', cssClass: 'theme-sgv-night-mtt',
    back: ['#593853', '#362035'], carpet: ['#37292a', '#231a1c', '#100c0e'],
  },
  sgv_night_mtt_gold: {
    id: 'sgv_night_mtt_gold', tableStyle: '3d', title: 'S CHAPEL AVE', sub: '$1 / $2 · DEEP NIGHT', badge: '车库深码夜',
    felt: ['#21573c', '#153b29', '#0b2217'], felt3: '#06130d',
    rail: { bg: 'linear-gradient(180deg, #4b3d30, #2f251d 49%, #18130f)', grainOpacity: 0.44, stitch: '#c7ae8146', trim: 'polished_brass', finish: 'satin_brass', material: 'saddle' },
    chipSet: 'club_foil', props: ['binder_clips', 'grid_notebook_closed', 'mooncakes_tin'],
    dealerType: 'human', goldTie: false, lightingKey: 'la', cssClass: 'theme-sgv-night-mtt-gold',
    back: ['#8c232d', '#4f1219'], carpet: ['#362d26', '#211b17', '#0e0b0a'],
  },
  online_dark_desk: {
    id: 'online_dark_desk', tableStyle: 'flat', title: 'INTERNATIONAL', sub: '$525 SUNDAY BOUNTY', badge: 'JUSTINIAN',
    felt: ['#354956', '#293b47', '#1b2b35'], felt3: '#111e26',
    rail: { bg: 'linear-gradient(180deg, #393e44, #22272c 49%, #14181d)', grainOpacity: 0.33, stitch: '#839ba246', trim: 'cyan', finish: 'pewter', material: 'nubuck' },
    chipSet: 'digital_vector', props: ['hud_strip', 'timer_48s_led'],
    dealerType: 'none', goldTie: false, lightingKey: 'online', cssClass: 'theme-online-dark-desk',
    back: ['#206579', '#133d4d'], carpet: ['#263239', '#182127', '#0c1115'],
  },
  wspt_convention: {
    id: 'wspt_convention', tableStyle: '3d', title: 'LAS VEGAS STRIP', sub: '$10 / $25 · CASH MAIN', badge: 'VEGAS $10/$25',
    felt: ['#315b45', '#244837', '#163325'], felt3: '#0b2019',
    rail: { bg: 'linear-gradient(180deg, #4b3e30, #302820 49%, #1c1715)', grainOpacity: 0.38, stitch: '#c8ae7746', trim: 'steel', finish: 'satin_brass', material: 'saddle' },
    chipSet: 'wspt_clay', props: ['chip_rack', 'zippo_lighter'],
    dealerType: 'human', goldTie: false, lightingKey: 'vegas', cssClass: 'theme-wspt-convention',
    back: ['#514383', '#30244d'], carpet: ['#38362c', '#25241e', '#100f0d'],
  },
  wspt_convention_deep: {
    id: 'wspt_convention_deep', tableStyle: '3d', title: 'WSOP MAIN EVENT', sub: 'HORSESHOE · DAY 7 BUBBLE', badge: 'WSOP · DAY 7',
    felt: ['#305044', '#233e34', '#172c25'], felt3: '#0c1b16',
    rail: { bg: 'linear-gradient(180deg, #514234, #33291f 49%, #1b1713)', grainOpacity: 0.48, stitch: '#c7aa7646', trim: 'deep_brass', finish: 'deep_brass', material: 'walnut' },
    chipSet: 'wspt_clay', props: ['wspt_badge', 'deep_stack_marker', 'tamper_seal_bag'],
    dealerType: 'human', goldTie: true, lightingKey: 'vegas', cssClass: 'theme-wspt-convention-deep',
    back: ['#5d4c80', '#372a4f'], carpet: ['#39352c', '#242219', '#11100c'],
  },
  wspt_6max: {
    id: 'wspt_6max', tableStyle: '3d', title: 'WSOP VEGAS', sub: '$3,000 · SIX-MAX FEATURE', badge: 'WSOP 6-MAX',
    felt: ['#2c5551', '#21403e', '#152e2c'], felt3: '#0a1e1b',
    rail: { bg: 'linear-gradient(180deg, #3b3f3d, #2a2e2d 49%, #191c1b)', grainOpacity: 0.33, stitch: '#aab9ae46', trim: 'electric_sapphire', finish: 'pewter', material: 'nubuck' },
    chipSet: 'wspt_6max_clay', props: ['wspt_badge', 'shot_clock_ring'],
    dealerType: 'human', goldTie: false, lightingKey: 'vegas', cssClass: 'theme-wspt-6max',
    back: ['#365f96', '#1f3b62'], carpet: ['#2b3534', '#1b2422', '#0d1211'],
  },
  wspt_tv_baller: {
    id: 'wspt_tv_baller', tableStyle: '3d', title: 'STRIP STUDIO LIVE', sub: 'LAS VEGAS · $50/$100 FEATURE', badge: 'STRIP · ON AIR',
    felt: ['#46394d', '#37313e', '#26212d'], felt3: '#130f1a',
    rail: { bg: 'linear-gradient(180deg, #413b3d, #2d292b 49%, #18171b)', grainOpacity: 0.33, stitch: '#b3a1ad46', trim: 'smoked_chrome', finish: 'gunmetal', material: 'nubuck' },
    chipSet: 'studio_ceramic', props: ['hole_cam_slot', 'studio_rig'],
    dealerType: 'human', goldTie: false, lightingKey: 'vegas', cssClass: 'theme-wspt-tv-baller',
    back: ['#583c67', '#35243e'], carpet: ['#342c33', '#211b22', '#100d12'],
  },
  beverly_private: {
    id: 'beverly_private', tableStyle: '3d', title: 'MULHOLLAND', sub: '$100 / $200 · PRIVATE LEDGER', badge: 'PRIVATE',
    felt: ['#5b383b', '#42272c', '#2a191d'], felt3: '#190f11',
    rail: { bg: 'linear-gradient(180deg, #684433, #412920 49%, #271915)', grainOpacity: 0.48, stitch: '#ccae7e46', trim: 'inlaid_brass', finish: 'satin_brass', material: 'walnut' },
    chipSet: 'marble_inlay', props: ['crystal_glass', 'arm_mount', 'faraday_pouch_green'],
    dealerType: 'arm', goldTie: false, lightingKey: 'beverly', cssClass: 'theme-beverly-private',
    back: ['#662f36', '#36191e'], carpet: ['#372922', '#241a17', '#110d0c'],
  },
  beverly_private_cold: {
    id: 'beverly_private_cold', tableStyle: '3d', title: 'OAK HAVEN', sub: 'CLOSED VAULT SESSION', badge: 'VAULT #4088',
    felt: ['#3d4d50', '#2b3b3f', '#1b2a2d'], felt3: '#111c1e',
    rail: { bg: 'linear-gradient(180deg, #403e3c, #2c2b2a 49%, #1b1b1b)', grainOpacity: 0.48, stitch: '#9ba8a446', trim: 'gunmetal', finish: 'gunmetal', material: 'walnut' },
    chipSet: 'gunmetal_composite', props: ['cold_cone', 'arm_mount', 'clock_tell_protectors', 'faraday_pouch_green'],
    dealerType: 'arm', goldTie: false, lightingKey: 'beverly', cssClass: 'theme-beverly-private-cold',
    back: ['#455664', '#25313a'], carpet: ['#303233', '#202224', '#0e1011'],
  },
  road_cardroom: {
    id: 'road_cardroom', tableStyle: '3d', title: 'PACIFIC CARDROOM', sub: 'WEST COAST CIRCUIT', badge: 'ROAD SERIES',
    felt: ['#626049', '#4a4837', '#343326'], felt3: '#201f17',
    rail: { bg: 'linear-gradient(180deg, #5b4937, #403123 49%, #251c16)', grainOpacity: 0.38, stitch: '#b49a7046', trim: 'antique_brass', finish: 'antique_brass', material: 'saddle' },
    chipSet: 'bounty_clay', props: ['bounty_plaque', 'brass_studs'],
    dealerType: 'human', goldTie: false, lightingKey: 'motel', cssClass: 'theme-road-cardroom',
    back: ['#885337', '#51301f'], carpet: ['#403729', '#2a251d', '#14110e'],
  },
  road_cardroom_tech: {
    id: 'road_cardroom_tech', tableStyle: 'flat', title: 'JUSTINIAN $1M', sub: 'HEADS-UP CHALLENGE · 4 TABLES', badge: '$1,000,000 HU',
    felt: ['#2c5060', '#223e4a', '#172d36'], felt3: '#0d1e26',
    rail: { bg: 'linear-gradient(180deg, #3a4447, #273236 49%, #182227)', grainOpacity: 0.33, stitch: '#99abb046', trim: 'brushed_cyan', finish: 'pewter', material: 'nubuck' },
    chipSet: 'tech_ceramic', props: ['hu_ring_glow', 'grid_notebook_open'],
    dealerType: 'none', goldTie: false, lightingKey: 'motel', cssClass: 'theme-road-cardroom-tech',
    back: ['#2a5d76', '#16384a'], carpet: ['#2e353a', '#1e2529', '#0f1417'],
  },
  desert_casino: {
    id: 'desert_casino', tableStyle: '3d', title: 'DESERT CLASSIC', sub: 'RESORT CIRCUIT', badge: 'RESORT',
    felt: ['#4d5d47', '#394936', '#263424'], felt3: '#192319',
    rail: { bg: 'linear-gradient(180deg, #694a39, #482f23 49%, #2a1e18)', grainOpacity: 0.48, stitch: '#c2a48146', trim: 'sunburst_brass', finish: 'copper', material: 'walnut' },
    chipSet: 'resort_clay', props: ['brass_cupholder', 'cactus_chip'],
    dealerType: 'human', goldTie: false, lightingKey: 'motel', cssClass: 'theme-desert-casino',
    back: ['#a14537', '#602920'], carpet: ['#46372b', '#2c231b', '#15110e'],
  },
  taipei_tour: {
    id: 'taipei_tour', tableStyle: '3d', title: 'APT / WPT TAIPEI', sub: 'ASIAN MAIN EVENT', badge: 'TAIPEI CROWN 1',
    felt: ['#416861', '#30514c', '#203b37'], felt3: '#122723',
    rail: { bg: 'linear-gradient(180deg, #524035, #382c23 49%, #201913)', grainOpacity: 0.38, stitch: '#b5ba9f46', trim: 'celadon', finish: 'celadon', material: 'saddle' },
    chipSet: 'jade_ceramic', props: ['celadon_cup', 'tea_coaster'],
    dealerType: 'human', goldTie: false, lightingKey: 'taipei', cssClass: 'theme-taipei-tour',
    back: ['#386662', '#21433e'], carpet: ['#343b30', '#232a22', '#101710'],
  },
  europe_ect: {
    id: 'europe_ect', tableStyle: '3d', title: 'EPT BARCELONA', sub: 'PORT OLÍMPIC MAIN EVENT', badge: 'EPT CROWN 2',
    felt: ['#354d64', '#293b51', '#1b2b3e'], felt3: '#0f1b2c',
    rail: { bg: 'linear-gradient(180deg, #655747, #4b3e34 49%, #30271f)', grainOpacity: 0.51, stitch: '#c7b69b46', trim: 'sterling', finish: 'champagne', material: 'suede' },
    chipSet: 'crest_porcelain', props: ['ect_crest', 'silver_inlay'],
    dealerType: 'human', goldTie: false, lightingKey: 'europe', cssClass: 'theme-europe-ect',
    back: ['#464f89', '#282e53'], carpet: ['#484137', '#302b24', '#18150f'],
  },
  jeju_gpc: {
    id: 'jeju_gpc', tableStyle: '3d', title: 'TRITON JEJU', sub: '$50,000 · 8-CAM RFID LIVE', badge: 'RFID · LIVE',
    felt: ['#325760', '#25424c', '#192f37'], felt3: '#101e26',
    rail: { bg: 'linear-gradient(180deg, #444540, #30332f 49%, #1c201c)', grainOpacity: 0.33, stitch: '#b1b8aa46', trim: 'satin_gold', finish: 'pewter', material: 'nubuck' },
    chipSet: 'gpc_lacquer', props: ['rfid_bezel_glow', 'tamper_seal_bag'],
    dealerType: 'human', goldTie: true, lightingKey: 'jeju', cssClass: 'theme-jeju-gpc',
    back: ['#645736', '#3f3422'], carpet: ['#343d3b', '#222c29', '#101513'],
  },
  jeju_gpc_mystery: {
    id: 'jeju_gpc_mystery', tableStyle: '3d', title: 'KPC JEJU', sub: 'MYSTERY BOUNTY', badge: 'KPC MYSTERY',
    felt: ['#41545d', '#304149', '#212f36'], felt3: '#141e24',
    rail: { bg: 'linear-gradient(180deg, #524839, #372f26 49%, #211c17)', grainOpacity: 0.51, stitch: '#cab78e46', trim: 'champagne', finish: 'champagne', material: 'suede' },
    chipSet: 'envelope_foil', props: ['gpc_crest', 'gold_foil', 'mystery_envelope'],
    dealerType: 'human', goldTie: false, lightingKey: 'jeju', cssClass: 'theme-jeju-gpc-mystery',
    back: ['#867044', '#51432e'], carpet: ['#393b39', '#282826', '#141412'],
  },
  jeju_gpc_squid: {
    id: 'jeju_gpc_squid', tableStyle: '3d', title: 'KPC LIVE · OBSIDIAN', sub: 'MILLION-DOLLAR INFINITE SQUID', badge: 'KPC LIVE',
    felt: ['#4f3039', '#39212a', '#28151e'], felt3: '#190e14',
    rail: { bg: 'linear-gradient(180deg, #413234, #2e2024 49%, #1a1415)', grainOpacity: 0.38, stitch: '#b1958546', trim: 'crimson_gold', finish: 'rosewood', material: 'saddle' },
    chipSet: 'obsidian_crimson', props: ['squid_counter', 'arm_mount', 'crimson_rim'],
    dealerType: 'arm', goldTie: false, lightingKey: 'jeju', cssClass: 'theme-jeju-gpc-squid',
    back: ['#7d2237', '#43101d'], carpet: ['#36292d', '#241a1e', '#120d10'],
  },
  macau_titan: {
    id: 'macau_titan', tableStyle: '3d', title: 'MACAU HIGH ROLLER', sub: '$25,000 · COTAI SERIES', badge: 'MACAU $25K',
    felt: ['#603943', '#482730', '#301a22'], felt3: '#201117',
    rail: { bg: 'linear-gradient(180deg, #443a34, #302824 49%, #1b1715)', grainOpacity: 0.48, stitch: '#d2b47746', trim: 'brushed_24k', finish: 'brushed_24k', material: 'walnut' },
    chipSet: 'championship_metal', props: ['gold_protector', 'spotlight_array'],
    dealerType: 'human', goldTie: true, lightingKey: 'macau', cssClass: 'theme-macau-titan',
    back: ['#67562e', '#3c321c'], carpet: ['#42332d', '#2c211c', '#130f0c'],
  },
  macau_titan_hu: {
    id: 'macau_titan_hu', tableStyle: 'flat', title: 'KPC LIVE · 1V1', sub: '$50,000 · HEADS-UP CHAMPIONSHIP', badge: 'KPC · 1V1',
    felt: ['#423338', '#302329', '#21181d'], felt3: '#140f12',
    rail: { bg: 'linear-gradient(180deg, #433b37, #302724 49%, #1b1615)', grainOpacity: 0.51, stitch: '#cbb07346', trim: 'spotlight_amber', finish: 'brushed_24k', material: 'suede' },
    chipSet: 'hu_plaque_gold', props: ['hu_ring_glow', 'spotlight_array'],
    dealerType: 'none', goldTie: false, lightingKey: 'jeju', cssClass: 'theme-macau-titan-hu',
    back: ['#7a5c28', '#443215'], carpet: ['#382c28', '#261d19', '#120d0b'],
  },
  macau_titan_main: {
    id: 'macau_titan_main', tableStyle: '3d', title: 'TRITON JEJU', sub: '$100,000 · SUPER HIGH ROLLER', badge: 'TRIDENT CROWN 3',
    felt: ['#643843', '#4d2832', '#361a24'], felt3: '#210f17',
    rail: { bg: 'linear-gradient(180deg, #493a33, #302620 49%, #1a1512)', grainOpacity: 0.48, stitch: '#e0c48b46', trim: 'championship_24k', finish: 'championship_24k', material: 'walnut' },
    chipSet: 'world_final_gold', props: ['gold_protector', 'trident_trophy_mount', 'rfid_bezel_glow', 'spotlight_array'],
    dealerType: 'human', goldTie: true, lightingKey: 'jeju', cssClass: 'theme-macau-titan-main',
    back: ['#846b2f', '#4b3b19'], carpet: ['#48382c', '#30241b', '#17100c'],
  },
};

// Reuse an existing physical rail assembly, changing only the venue-specific finishes.
function venue(id, base, title, sub, badge, felt, props, chipSet, rail) {
  const parent = TABLE_THEMES[base];
  return { ...parent, id, title, sub, badge, props, chipSet, felt: felt.slice(0, 3), felt3: felt[3],
    rail: { ...parent.rail, ...rail }, cssClass: 'theme-' + id.replaceAll('_', '-') };
}
TABLE_THEMES.gardena_local = venue('gardena_local', 'sgv_night_mtt', 'GARDENA CLUB', '$2 / $3 · NO-LIMIT', 'GARDENA',
  ['#2f7a55','#215c40','#17432e','#0d291c'], ['plastic_water_cup','flat_drop_plaque'], 'club_clay',
  { bg: 'linear-gradient(#574033,#342720 48%,#211713)', stitch: '#c6a37f60' });
TABLE_THEMES.bicycle_yellow_chip = venue('bicycle_yellow_chip', 'sgv_night_mtt_gold', 'THE BICYCLE', '$5 / $5 · BELL GARDENS', '黄筹码主力场',
  ['#1f4f9a','#193f79','#122d58','#0b1d3d'], ['yellow_chip_rack'], 'yellow_5_clay',
  { material: 'walnut', bg: 'linear-gradient(#423027,#271d19 50%,#160f0d)' });
TABLE_THEMES.commerce_deepstack = venue('commerce_deepstack', 'sgv_night_mtt', 'THE COMMERCE', '$400 WEEKEND DEEPSTACK', 'FINAL TABLE',
  ['#245c45','#1c4636','#123326','#0a1f16'], ['ante_ring','mustard_cash_strap'], 'club_ceramic', { trim: 'antique_brass' });
TABLE_THEMES.wsop_mothership_final = venue('wsop_mothership_final', 'wspt_convention_deep', 'WSOP FINAL NINE', '$10,000 WORLD CHAMPIONSHIP', 'MOTHERSHIP · LIVE',
  ['#54292e','#402025','#2e1419','#170a0c'], ['wsop_bracelet_case','cash_bricks_10m','ghost_chip_slot','grid_notebook_final'], 'world_final_gold',
  { material: 'saddle', trim: 'championship_24k', finish: 'brushed_24k', bg: 'linear-gradient(#553b32,#32221e 48%,#180f0d)' });

const venues = {
  '1-1': 'sgv_daily', la: 'sgv_daily', normal: 'sgv_daily', 'q-sng': 'sgv_daily',
  '1-2': 'sgv_night_mtt_gold', gardena: 'gardena_local', bicycle: 'bicycle_yellow_chip', commerce: 'commerce_deepstack',
  '1-3': 'online_dark_desk', online: 'online_dark_desk',
  '2-1': 'wspt_convention', vegas: 'wspt_convention', 'q-mtt': 'wspt_convention',
  '2-2': 'wspt_tv_baller', '2-3': 'wspt_6max',
  '3-1': 'beverly_private', beverly: 'beverly_private', '3-2': 'beverly_private_cold',
  '4-1': 'road_cardroom_tech', motel: 'road_cardroom_tech', 'q-sat': 'road_cardroom_tech',
  '4-2': 'taipei_tour', taipei: 'taipei_tour',
  '4-3': 'europe_ect', europe: 'europe_ect', 'q-6max': 'europe_ect',
  '4-4': 'macau_titan', macau: 'macau_titan', advanced: 'macau_titan',
  '5-1': 'jeju_gpc', jeju: 'jeju_gpc', 'q-pko': 'jeju_gpc',
  '5-2': 'macau_titan_main', 'q-hu': 'macau_titan_hu', '5-3': 'wspt_convention_deep',
  '5-4': 'wsop_mothership_final', 'kpc-squid': 'jeju_gpc_squid', squid: 'jeju_gpc_squid', 'q-squid': 'jeju_gpc_squid',
};

export function resolveTableTheme(stageOrVenue) {
  const stage = typeof stageOrVenue === 'string' ? { id: stageOrVenue } : stageOrVenue || {};
  const explicit = stage.tableTheme || stage.id;
  const chapter = Object.hasOwn(venues, stage.id) && /^[1-5]-[1-4]$/.test(stage.id);
  const sideRoom = stage.id==='1-2' && ['gardena_local','bicycle_yellow_chip','commerce_deepstack'].includes(explicit);
  const forceSquidTheme = !stage.preserveVenueTheme && (stage.squidMode || stage.tableLevel === 'kpc-squid' || stage.format === 'squid');
  const key = forceSquidTheme ? 'jeju_gpc_squid'
    : chapter && !sideRoom ? venues[stage.id]
    : Object.hasOwn(TABLE_THEMES, explicit) ? explicit
    : [stage.id, stage.tableLevel, stage.city].filter(k => Object.hasOwn(venues, k)).map(k => venues[k])[0] || 'sgv_daily';
  const theme = TABLE_THEMES[key];
  const props = [...theme.props];
  if (stage.squidMode && !props.includes('squid_counter')) props.push('squid_counter');
  if (stage.format === 'mystery' && !props.includes('mystery_envelope')) props.push('mystery_envelope');
  const career = stage.career ?? globalThis.window?.__riverLab?.controller?.career;
  const flags = stage.flags ?? career?.flags;
  if (flags?.itemGhostChip || flags?.ITEM_MOJAVE_GHOST_CHIP || career?.ITEM_MOJAVE_GHOST_CHIP || career?.axes?.ITEM_MOJAVE_GHOST_CHIP || stage.ITEM_MOJAVE_GHOST_CHIP)
    props.push('ITEM_MOJAVE_GHOST_CHIP');
  const tableStyle = stage.tableStyle || theme.tableStyle;
  return {
    ...theme,
    tableStyle,
    rail: { ...theme.rail },
    felt: [...theme.felt],
    back: [...theme.back],
    carpet: [...theme.carpet],
    props,
  };
}

export const getTableTheme = resolveTableTheme;

// The game view owns its dealer rig. Standalone table previews use the same CSS recipes.
export function applyTableTheme(target, stageOrVenue) {
  const theme = resolveTableTheme(stageOrVenue);
  if (typeof target.setVenue === 'function') {
    target.setVenue(theme);
    target.setDealerType?.(theme.dealerType, { goldTie: theme.goldTie });
  } else {
    target.dataset.theme = theme.id;
    target.dataset.tableStyle = theme.tableStyle;
    target.style.setProperty('--tilt', theme.tableStyle === 'flat' ? '0deg' : target.classList.contains('tall') ? '20deg' : '24deg');
    const props=target.querySelector('.table-props');
    if(props) props.dataset.props=theme.props.join(' ');
    const badge=target.querySelector('.table-theme-badge');
    if(badge){badge.textContent=theme.badge;badge.hidden=!theme.badge;}
    const plane = target.querySelector('.table-plane');
    if (plane) { plane.dataset.theme = theme.id; plane.dataset.tableStyle = theme.tableStyle; }
  }
  return theme;
}
