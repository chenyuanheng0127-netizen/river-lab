export function sanitizePuzzleEffects(raw = {}, { isMainlineChoice = false } = {}) {
  const out = { ...raw };
  delete out.FAMILY;
  delete out.family;
  if (!isMainlineChoice) {
    for (const key of ['EGO', 'ZOEY', 'DANNY', 'REP', 'ego', 'zoey', 'danny', 'rep']) {
      if (!(key in out)) continue;
      if (!Number.isFinite(out[key])) delete out[key];
      else out[key] = Math.max(-3, Math.min(3, Math.trunc(out[key])));
    }
  }
  return out;
}

const spot = (x, y, r, text, flag) => ({ x, y, r, text, flag });
const photo = stem => `assets/photos/${stem}.jpg`;

export const CAMERA_SCAN_TARGETS = [
  { id: 'SCAN_I5_WINGED_BULL', stage: '1-2', scene: 'citadel_i5_drive', title: '五号公路 · 翼牛石墙',
    date: '2026-03-28', window: ['17:15','18:15'], minZoom: 3, ratio: 16/9, art: 'wall',
    wide: 'assets/backdrops/ch1_2_citadel_i5_drive.jpg', src: photo('pz_cam_i5_assyrian_wall'),
    outside: '光线角度不对，铁牌上的冲压浅痕全糊在反光里——得等傍晚太阳贴着山脊斜照过来再看。',
    spots: [spot(.31,.68,.14,'760-555-0198 · * PIN = TALLEST °F + FROZEN NIGHT #','mys1_saw_dial_760')] },
  { id: 'SCAN_BAKER_THERMOMETER', stage: '1-3', scene: 'baker_thermometer', title: '贝克 · 温度计底座',
    date: '2026-04-19', window: ['02:00','11:30'], minZoom: 2, ratio: 9/16, art: 'tower',
    src: photo('pz_cam_baker_thermometer'), outside: '黄铜白得刺眼。凌晨或上午的侧光才能压住铭牌上的光斑。',
    spots: [spot(.50,.78,.15,'HEIGHT: 134 FEET — 134°F RECORD (1913)','mys1_saw_134')] },
  { id: 'SCAN_ROOM204_BIBLE', stage: '2-1', scene: 'room204_bible', title: '204 房 · 床头圣经',
    date: '2026-06-04', window: ['00:30','12:30'], minZoom: 2, ratio: 4/3, art: 'book',
    wide: photo('motel_204_neon'), src: photo('pz_cam_room204_bible'), outside: '纸页贴着窗帘。调整角度避开反光，页眉才会透出墨迹。',
    spots: [spot(.62,.24,.16,"Psalms 37:21 · Pass = [Worst Hand] + [Year Binion's Lost WSOP]",'mys3_saw_bible_cipher')] },
  { id: 'SCAN_VEGAS_PAWN_WATCH', stage: '2-1', scene: 'vegas_pawn_watch', title: 'Silver Dollar · 典当行橱窗',
    date: '2026-06-04', window: ['06:30','12:30'], minZoom: 2.5, ratio: 4/3, art: 'watch',
    src: photo('pz_cam_pawn_hamilton_0419'), outside: '玻璃上映着对街的车。上午斜光照过来时才能看清表盘。',
    spots: [spot(.22,.76,.13,'04:19 · TICKET #LV-0919 · +1 702-555-0173','mys1_saw_pawn_0919')] },
];

export const FORENSIC_PHOTOS = [
  { id: 'PHOTO_IG_MOJAVE_EXIT130', stage: '1-1', title: '五号公路雨夜', art: 'exit', src: photo('ig_mojave_exit130_rain'), ratio: 4/5,
    date: '2025-09-14 21:18 PDT', device: 'Leica M6', lens: '35mm Scan · Cinestill 800T', focal: '35 mm', iso: '800',
    size: '3.8 MB', resolution: '2400 × 3000', location: 'Citadel / I-5 S', gps: '34.0059° N, 118.1518° W',
    spots: [spot(.18,.74,.12,'EXIT 130 · LA-130-19 · WING-L4 // 17:45 SUNSET SHADOW','mys1_saw_exit130_shadow')] },
  { id: 'PHOTO_WU_STOVE_DISPUTE', stage: '1-1', title: '不锈钢灶圈微距油渍照', art: 'stove', src: photo('str_wu_stove_macro'), ratio: 4/3,
    date: '2024年8月19日 星期一 14:03', received: '2026-03-02', device: 'Apple iPhone 13', lens: '广角主摄 · 26 mm ƒ/1.6', focal: '26 mm', aperture: '1.6', shutter: '1/60', iso: '125',
    size: '2.4 MB', resolution: '4032 × 3024', anomalyFields: ['date'], anomaly: '拍摄日期早于入住前整整一年半——这是她循环拿来扣租客押金的旧照。',
    spots: [spot(.50,.50,.20,'同一圈焦黑的旧油渍 · 对照拍摄日期','wuExifCaught')] },
  { id: 'PHOTO_WU_DOOR_CHIP', stage: '1-1', title: '纱门下角掉漆照', art: 'stove', src: photo('accord_odometer_160k'), ratio: 4/3,
    date: '2024年8月19日 星期一 14:05', received: '2026-03-02', device: 'Apple iPhone 13', lens: '广角主摄 · 26 mm ƒ/1.6', focal: '26 mm', aperture: '1.6', shutter: '1/60', iso: '125',
    size: '1.8 MB', resolution: '4032 × 3024', anomalyFields: ['date'], anomaly: '与灶台照同一天拍摄的陈年旧档，入住前早已掉漆。',
    spots: [spot(.50,.50,.20,'2024年旧档照片','wuExifCaught')] },
  { id: 'PHOTO_RISK8841_BOARD', stage: '1-2', title: '4 号楼 · 白板', art: 'board', src: photo('x_null_bldg4_whiteboard'), ratio: 16/9,
    date: '2026-03-26 23:48 PDT', device: 'Strip-EXIF Anonymous Upload', size: '348 KB', resolution: '2048 × 1152',
    spots: [spot(.81,.79,.13,'JIRA-RISK-8841 // BOT_TRAFFIC_31%_UNBILLED','mys4_saw_risk8841')] },
  { id: 'PHOTO_ZOEY_WYNN_VALET', stage: '2-2', title: '永利北门 · 代客泊车', art: 'valet', src: photo('zoey_wynn_bentley_200mm'), ratio: 3/2,
    date: '2026-06-13 01:11:18 PDT', device: 'Sony ILCE-7RM5', lens: 'FE 70-200mm F2.8 GM OSS II', focal: '200 mm', ev: '0', aperture: '2.8', shutter: '1/320', iso: '6400',
    size: '24.6 MB', resolution: '9504 × 6336', location: 'Wynn North Valet · 约 68 m', gps: '36.1265° N, 115.1657° W',
    spots: [spot(.72,.66,.11,'CA TEMP BD94K21 · VESPERA FLEET LLC // COLDWATER CYN','FORENSIC_2A_TEMP_PLATE'),
      spot(.54,.41,.09,'KVNY - HANGAR 7','mys2_valet_hangar'), spot(.33,.58,.09,'$1,200 NAD+ IV · 左手背的止血棉贴','mys2_valet_tape')] },
  { id: 'PHOTO_DANNY_FAKE_TIRE', stage: '3-1', title: 'Danny 的补胎照', art: 'tire', src: photo('danny_fake_blowout_tire'), ratio: 4/3,
    date: '2025-11-08 19:22:04 EST', received: '2026-07-19 15:35 PDT', device: 'Samsung Galaxy S23 Ultra', lens: 'Wide Camera', focal: '23 mm', aperture: '1.7', shutter: '1/90', iso: '250',
    source: 'i.redd.it/tire_blowout_mechanic_99.jpg', size: '186 KB', resolution: '1600 × 1200', anomalyFields: ['date','device','source'], anomaly: '去年美东的网图。Danny 自用的是 iPhone 15 Pro。',
    spots: [spot(.65,.72,.15,'干燥的秋枫叶 · OHIO 修理厂车牌','FORENSIC_2B_EXIF_CAUGHT')] },
  { id: 'PHOTO_DAD_DICT_1985', stage: '5-3', title: '爸的 1985 年词典', art: 'book', src: photo('dad_1985_dict_checkraise'), fallback: photo('dad_oxford_notes'), ratio: 4/3,
    date: '2027-07-17 03:38:12 CST', device: 'HUAWEI Mate 60', lens: 'SMS MMS Compressed', size: '234 KB', resolution: '1280 × 960',
    spots: [spot(.48,.52,.18,'1985 · check-raise = 检查并举起。爸把两个词分开画了铅笔星号。','sawDadDictZoom')] },
  { id: 'PHOTO_OLIVER_4TABLE', stage: '1-3', title: 'Oliver 四宫格六人常规桌截图', art: 'board', src: photo('online_4table_hud'), ratio: 16/9,
    date: '27寸副屏直出截图', device: 'macOS Screenshot', lens: '4× 6-Max Regular Tables (50NL)', size: '1.9 MB', resolution: '2560 × 1440',
    spots: [spot(.50,.50,.22,'固定座位 6-Max 常规桌 · ~280 手/小时 · 盯死常客范围讲故事','sawOliver4Table')] },
  { id: 'PHOTO_MOM_RIBS_13', stage: '1-3', title: '甜玉米炖小排砂锅', art: 'stove', src: photo('mom_braised_ribs'), ratio: 4/3,
    date: '北京午后厨房实拍', device: 'Apple iPhone 15 Plus', lens: '主摄 · 26 mm ƒ/1.6', size: '2.1 MB', resolution: '4032 × 3024', location: '北京 · 海淀家中厨房',
    spots: [spot(.50,.50,.22,'头茬水果玉米焖小排 · 锅边擦得一尘不染','sawMomRibs13')] },
  { id: 'PHOTO_REDLINE_DROP_13', stage: '1-3', title: '50NL 五通宵非摊牌红线探底图', art: 'board', src: photo('twoplustwo_redline_graph'), ratio: 16/9,
    date: '凌晨 03:52 导出', device: 'PokerTracker Local Export', lens: '31,420 Hands · Non-Showdown Redline', size: '612 KB', resolution: '1920 × 1080',
    spots: [spot(.62,.68,.20,'底池 >$30 时转牌过牌弃牌率飙至 79.4%','sawRedlineDrop13')] },
  { id: 'PHOTO_DAD_CORPUS_BOOK', stage: '1-3', title: '书房旧藏《民法大全》内页批注', art: 'book', src: photo('dad_justinian_corpus_book'), ratio: 4/3,
    date: '北京书房台灯实拍', device: 'HUAWEI Mate 60', lens: 'SMS MMS 彩信原图 · 24 mm', size: '318 KB', resolution: '1280 × 960', location: '北京 · 书房玻璃书柜第三格',
    anomalyFields: ['lens'], anomaly: '页边留着父亲年轻时写下的半行凌厉钢笔小字：「善弈者不败于局中，败于帐下埋金。」——整条彩信连一句多余的话都没有。',
    spots: [spot(.52,.54,.22,'「善弈者不败于局中，败于帐下埋金。」','dadCorpusZoomed')] },
  { id: 'PHOTO_MONITORS_PACKED_13', stage: '1-3', title: '浴巾缠紧的两台 27 寸显示器', art: 'tire', src: photo('danny_duffel_monitors_packed'), ratio: 4/3,
    date: '出发前夜装包实拍', device: 'Apple iPhone 15 Pro', lens: '广角主摄 · 24 mm', size: '2.6 MB', resolution: '4032 × 3024', location: 'Alhambra · Valley Blvd Apt',
    spots: [spot(.50,.50,.22,'两条条纹浴巾缠了三层 · 明早 05:40 上 I-15','sawMonitorsPacked')] },
  { id: 'PHOTO_MOTEL_POOL_21', stage: '2-1', title: '后街 $69 旅馆抽干见底的水泥泳池', art: 'wall', src: photo('motel_204_neon'), ratio: 4/3,
    date: '2026-05-16 16:42 PDT', device: 'Apple iPhone 15 Pro', lens: '广角主摄 · 24 mm', size: '2.4 MB', resolution: '4032 × 3024', location: 'Koval Ln · Las Vegas Backstreet',
    spots: [spot(.50,.55,.22,'干裂水泥池底积满枯棕榈叶 · 照收 $45 Resort Fee','sawDryPool21')] },
  { id: 'PHOTO_BAY101_21', stage: '2-1', title: '圣何塞雨夜 Bay 101 霓虹灯牌倒影', art: 'wall', src: photo('bay101_rain_neon'), ratio: 4/3,
    date: '2026-05-17 21:48 PDT', device: 'Apple iPhone 14', lens: '主摄 · 26 mm', size: '1.8 MB', resolution: '4032 × 3024', location: 'North First St · San Jose',
    spots: [spot(.50,.50,.22,'湾区冷雨湿沥青倒影 · 前司师弟下晚班路过','sawBay101Neon')] },
  { id: 'PHOTO_RAY_PIE_21', stage: '2-1', title: '公路餐吧黑樱桃派与 1921 摩根银元', art: 'watch', src: photo('ray_mojave_cherry_pie'), ratio: 4/3,
    date: '2026-05-19 14:15 PDT', device: 'Kyocera DuraXV Extreme', lens: 'SMS MMS 彩信 · 3.2 MP', size: '192 KB', resolution: '1280 × 960', location: 'Spring Mountain Rd · Las Vegas',
    spots: [spot(.62,.64,.20,'磨得发亮的 1921 年摩根银元 · 虎口平推莫掐顶码','sawRayCoin21')] },
  { id: 'PHOTO_MOM_MELON_21', stage: '2-1', title: '北京阳台绣球花与冰镇沙瓤西瓜', art: 'stove', src: photo('mom_summer_iced_watermelon'), ratio: 4/3,
    date: '2026-05-20 15:10 CST', device: 'Apple iPhone 15 Plus', lens: '主摄 · 26 mm', size: '2.2 MB', resolution: '4032 × 3024', location: '北京 · 海淀家中阳台',
    spots: [spot(.50,.50,.22,'庞各庄头茬沙瓤西瓜 · 蓝绣球开满阳台','sawMomMelon21')] },
  { id: 'PHOTO_SORA_NEON_21', stage: '2-1', title: '春山路霓虹侧影与夹着 $20 的手机壳', art: 'watch', src: photo('sora_vegas_neon_profile'), ratio: 4/3,
    date: '2026-05-21 03:38 PDT', device: 'CONTAX T3 · Carl Zeiss Sonnar 35mm', lens: '35 mm ƒ/2.8 胶片冲扫档', size: '3.1 MB', resolution: '3600 × 2400', location: 'Spring Mountain Rd · Chinatown LV',
    anomalyFields: ['device'], anomaly: '透明手机壳背面折着刚赌芥末赢走的那张 $20 现钞，底下隐约压着半截永利高额私人酒廊黑金门卡。',
    spots: [spot(.54,.58,.22,'折成方块的 $20 战利品 · 永利私人酒廊门卡边角','soraExif21Seen')] },
  { id: 'PHOTO_ZOEY_RAIN_21', stage: '2-1', title: '曼哈顿凌晨两点雨窗与财报书桌', art: 'book', src: photo('zoey_ny_2am_desk_rain'), ratio: 4/3,
    date: '2026-05-27 02:14 EDT', device: 'Apple iPhone 15 Pro', lens: '主摄 · 24 mm', size: '1.9 MB', resolution: '4032 × 3024', location: 'Midtown Manhattan · New York',
    spots: [spot(.48,.52,.22,'厚厚一摞并购尽调打印稿 · 右手边半杯冷美式','sawZoeyRain21')] },
  { id: 'PHOTO_DANNY_IOU_21', stage: '2-1', title: '百乐宫顶楼车库方向盘上的手写借条', art: 'book', src: photo('danny_handwritten_iou'), ratio: 4/3,
    date: '2026-06-01 03:36 PDT', device: 'Apple iPhone 15 Pro', lens: '主摄 · 24 mm', size: '2.0 MB', resolution: '4032 × 3024', location: 'Bellagio Parking Structure · Roof Level',
    anomalyFields: ['location'], anomaly: '圆珠笔字迹抖得厉害，写借条的纸背面是一张凌晨 02:18 百乐宫 ATM 四千美金重买取现回执单。',
    spots: [spot(.50,.50,.22,'凌晨 02:18 百乐宫 $4,000 重买取现单背面','dannyIouExif21Seen')] },
  { id: 'PHOTO_CHEN_DUCKS_21', stage: '2-1', title: '山谷大道 688 明档出炉烧鸭', art: 'stove', src: photo('uncle_chen_space_roaster_ducks'), ratio: 4/3,
    date: '2026-05-23 17:20 PDT', device: 'Apple iPhone 13', lens: 'SMS MMS 彩信 · 26 mm', size: '285 KB', resolution: '1280 × 960', location: 'Valley Blvd · Alhambra',
    spots: [spot(.50,.50,.22,'太空炉刚挂起的油亮明炉烧鸭','sawChenDucks21')] },
  { id: 'PHOTO_GRAVEYARD_RACK_21', stage: '2-1', title: '大道凌晨疯人班散场筹码盘', art: 'board', src: photo('ig_dealer_graveyard_rack'), ratio: 4/3,
    date: '2026-05-18 01:42 PDT', device: 'Apple iPhone 15 Pro', lens: '主摄 · 24 mm', size: '1.7 MB', resolution: '4032 × 3024', location: 'Bellagio Poker Room · Table 09',
    spots: [spot(.50,.50,.22,'连遭三次精准秒弃后微跌的 $5/$10 筹码盒','sawGraveyardRack21')] },
];

export const PHONE_DIAL_ROUTES = {
  '7605550198': { stage: '1-2', name: 'Barstow Route 66 Self-Storage', clip: 'vo_ivr_barstow19' },
  '7025550149': { stage: '1-1', name: '中继号码', message: '该中继号仅接收 SMS 短信指令。', sms: true },
  '7025550173': { stage: '2-1', name: 'Silver Dollar Pawn', message: "Silver Dollar Pawn. Window inquiries by text only. Don't waste my breath.", sms: true },
  '7025550112': { stage: '2-1', name: 'Prof. Hal · 206', message: "I don't pick up voice calls after midnight, 204. Text me—or knock on the steam pipe.", sms: true },
  '8005550199': { stage: '1-1', name: 'People Operations', clip: 'vo_ivr_hr800' },
  '3105550350': { stage: '2-1', name: 'Sora', message: '请在提示音后留言。' },
  '639175550184': { stage: '5-1', name: 'Archipelago Clearing', message: 'Archipelago Clearing Cage Desk. All lien settlements require multi-sig wire reference.' },
};

export const PHONE_CLIPS = {
  vo_ivr_hr800: { name: 'People Ops · 离职专线', duration: 7, lines: [[0,'人事离职专线。'],[2,'企业单点登录权限与待归属股权已于太平洋时间凌晨三点终止。'],[5,'请在五个工作日内通过 FedEx 寄回设备。']] },
  vo_ivr_barstow19: { name: '巴斯托自助仓 · 19', duration: 5, lines: [[0,'这里是巴斯托 66 号公路自助仓储 19 号柜专线。'],[3,'请在滴声后留言。']] },
  vo_vm_artie_last: { name: 'Artie Vance', duration: 46, lines: [
    [0,'[喷雾器响了两下，远处一声火车长笛]'],[3,'Clara，或者不管是谁解开了这串数字……灰西装那帮人连根毛都拿不到。'],
    [8,'左胸像压了块烫铅板。今晚大概走不过十五号公路，也好，总比医院的塑料管子体面。'],
    [14,'巴斯托老车站往西半英里，66 号自助仓，19 号铁皮柜。租金用现金付到了二七年底。'],
    [21,'黄铜钥匙封在 Silver Dollar 老当铺橱窗左下角，停在四点十九分的汉密尔顿裂纹怀表后盖里。'],
    [28,'夜班掌柜叫 Sal。发短信，替老修表匠赎那块慢了四分钟的表。别提我的真名。'],
    [34,'[识别不清的风声] 上层铁盒的国债是 Clara 的学费。底下黑皮手账记着洗牌机和护牌做局，千万别卖给赌城掮客。'],
    [42,'云端备忘录锁着。死人手牌加柜号。走了。']] },
  vo_sit_sora_dead: { name: '运营商提示', duration: 6, lines: [[0,'正在连接…'],[1.1,'The number you have reached has been disconnected or is no longer in service.'],[4,'您拨打的号码已注销或暂停服务。']] },
  vo_vm_ray_3_1: { name: '老 Ray', duration: 14, lines: [[0,'小子，是 Ray。没回信，手机大概已经进了半山的橡胶袋。'],[6,'要是两个人提前弃牌，把护牌码放在牌边上摆成表盘刻度，'],[11,'立刻起身走人。']] },
};

export const NOTEBOOK_PAGES = [
  { stage:'1-2', n:1, title:'一楼卷帘门', type:'garage', heading:'门牌 688', note:'陈叔见 6 / 8 跟死三条街。下次看他的手，别看他的脸。' },
  { stage:'1-3', n:3, title:'四点八秒律令', type:'pulse', heading:'4.80 s', note:'同一拍再按。仓位到凯利上限的一半，先起身喝水。' },
  { stage:'2-1', n:5, title:'赌城老江湖', type:'ray', heading:'Ray 的手', note:'戒掉抓诈前捏顶码。指腹先动，牌就已经给人看了。' },
  { stage:'3-2', n:8, title:'谷底那一手', type:'clock', heading:'油印 $4.99', note:'山谷大道汽车旅馆。油从烤鸡的纸袋慢慢洇到这里。' },
  { stage:'4-1', n:11, title:'裂屏十四万手', type:'redline', heading:'142,800 hands', note:'Linus 的转牌极化，Galfond 的薄价值，Jungleman 的河牌超池。', image:photo('twoplustwo_redline_graph') },
  { stage:'4-2', n:13, title:'君子拆股与防线', type:'swap', heading:'口头拆股', note:'台北，老臧，15%。一杯茶作见证。' },
  { stage:'5-1', n:16, title:'西归浦八路镜头', type:'rfid', heading:'RFID · 转牌圈', note:'八台镜头同时对准桌面。失去弃牌暗号，Marcus 的转牌二枪频率塌了下去。' },
  { stage:'5-4', n:19, title:'母舰舞台终章', type:'final', heading:'Final Nine', note:'第一页写陈叔，最后一页坐在世界冠军中间。', image:photo('wsop_bracelet_dawn') },
];

export const LEDGER_CASES = {
  CASE_3_1_DANNY_800U: {stage:'3-1', title:'Danny · 中转流水', date:'2026-07-19', zone:'PDT', offset:'-07:00', asOf:'15:40:00', rows:[
    ['0x8c30...77e1',61904412,'02:14:09','0xVictor_Cage_HotWallet','0xDanny_Relay_88','+34,000.00','Transfer','Cage settlement'],
    ['0x77de...991a',61904524,'02:19:44','0xDanny_Relay_88','0x77dE...991A','-800.00','Transfer','SoCal_SportsBook_LiveRoll'],
    ['0x94a1...c802',61920386,'15:32:51','0xDanny_Relay_88','0xJustin_Main_Vault','+33,200.00','Transfer','Net settlement']] },
  CASE_4_1_1M_ESCROW: {stage:'4-1', title:'Justinian · 百万美元单挑赛', date:'2026-10-18', zone:'PDT', offset:'-07:00', asOf:'18:30:00', image:photo('justinian_escrow_receipt'), rows:[
    ['0x30ea...c300',26554716,'18:12:04','0xJustin_Main_Vault','0xEscrow_2of3','300,000.00','Deposit','2-of-3 Multi-Sig Escrow']] },
  CASE_5_1_ARCHIPELAGO_LINK: {stage:'5-1', title:'Archipelago VIP Clearing', date:'2027-06-05', zone:'KST', offset:'+09:00', asOf:'23:18:00', rows:[] },
};
export const AUTH_NOTICES = {
  full_power: 'AC-8809 · 留置权生效。依澳门八号风球期间代理人签署的质押协议，Triton 与赌城夏季奖金总额的 30% 归入清算，领奖后 24 小时内汇款。',
  limited_audit: '私押信用核查。对方提交了护照首页与报名回执影本，未附主钱包私钥或本人授权。请核验文件来源。',
  salary_only: '风控异常询证。申请人无法提供印鉴、股份或报名原件，信用申请已拒绝，未放款。请核查外泄的套房门牌与宾客名单。',
};

export function normalizeNumber(value) {
  const raw = String(value ?? '').trim();
  if (!/^\+?[\d().\s-]+$/.test(raw)) return '';
  const digits = raw.replace(/\D/g, '');
  return digits.length === 11 && digits.startsWith('1') ? digits.slice(1) : digits;
}

export function wifiMatches(ssid, input) {
  return ['Room206_Fiber_5G','Psalms_37_21_NoRake'].includes(ssid) && String(input ?? '').trim() === 'Hammer2004';
}
export const ACROSTIC = { postId:'SOC_X_RISK8841', minutes:[4,8,15,16,23,42], letters:['S','E','C','F','O','I','A'], solution:'SEC-FOIA' };

const choice = (label,nextId,effects) => ({label,...(nextId?{nextId}:{endChat:true}),...(effects?{effects:sanitizePuzzleEffects(effects)}:{})});
export const PAWN_THREAD = [
  {id:'window',beats:['窗外那只表？消息里说。'],choices:[choice('替老修表匠赎那块慢了四分钟的表，当票 0919。','ticket'),choice('橱窗左下角那只，我直接买。','offer'),choice('我是替 Artie Vance 家属来的。','identity')]},
  {id:'ticket',beats:['表不慢。戴表的人停在四点十九分。你穿灰连帽衫，拎健身包？'],choices:[choice('隔着玻璃也能看清？','old-cash')]},
  {id:'old-cash',beats:['看店三十年了。三十八，旧钞。把手从衣兜里拿出来。'],choices:[choice('把旧钞放进找零槽。','key')]},
  {id:'offer',beats:['非卖品。你想买表，右边整排劳力士九折。'],choices:[choice('等等，慢了四分钟的表。','fee'),choice('五百现金，行不行？','shutter')]},
  {id:'fee',beats:['口令说晚了。八十块保管费，拿好那张红联。'],choices:[choice('把红联翻到背面。','key')]},
  {id:'shutter',beats:['卷帘门从里面放下来。明天再谈。'],choices:[choice('收起手机。',null,{mys1_sal_rebuffed:true})]},
  {id:'identity',beats:['别往这个号发那个名字。有两件马甲上礼拜也来问过。你怎么知道他？'],choices:[choice('贝克卡在 088 度那晚，他给 Clara 留了口信。','daughter'),choice('我改天再来。','shutter')]},
  {id:'daughter',beats:['她还念天文？那行。先别上手表劲，翻背盖。'],choices:[choice('撬开裂纹表盖。','key')]},
  {id:'key',beats:['黄铜小钥匙压在垫片底下，刻着 19。内盖还有一行字：iCloud Note · Moj-19 // Dead Man’s Hand。'],choices:[choice('把钥匙收进外套内袋。',null,{mys1_has_brass_key:true})]},
];

export const CLOCK_THREADS = {
  zoey:{contact:'Zoey',turns:[
    {id:'rain',beats:['没睡。听见打雷就猜你下山了。人在哪儿？'],choices:[choice('山谷大道。卡里还剩一百四十。','location')]},
    {id:'location',beats:['发定位，我抓件外套。'],choices:[choice('先翻你那份笔录第七页。看四号位的筹码。','four')]},
    {id:'four',beats:['四号位是谁？'],choices:[choice('Sora。散场再搜她，账号已经消失了。','morning')]},
    {id:'morning',beats:['把图留好。你回有八路镜头的公开桌，他们的壳我来查。天亮给我来条信。'],choices:[choice('天亮聊。',null,{clockSharedWith:'zoey'})]}]},
  ray:{contact:'老 Ray',turns:[
    {id:'call',beats:['你还是上山了。人全乎吗？签过欠条没有？'],choices:[choice('没签。还够买两顿烤鸡。','dallas')]},
    {id:'dallas',beats:['没签就赢了一半。达拉斯有人输到在地下室按手印。把六号位指给我。'],choices:[choice('Marcus，K 高同花推两倍池。','houston')]},
    {id:'houston',beats:['十年前休斯顿油田局，就是这套双针报死张。'],choices:[choice('没录像的地方，怎么抓？','public')]},
    {id:'public',beats:['把他们逼到有 RFID 的直播桌。现在脱了湿衣服，睡觉。'],choices:[choice('下回公开赛钱圈见。',null,{clockSharedWith:'ray',rep:2,ego:-1})]}]},
};
