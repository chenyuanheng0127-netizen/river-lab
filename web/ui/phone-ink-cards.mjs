// Attachment & Forensic Photo Card Resolver for Native Phone `.ink` Playback

const PHOTO_CARDS = {
  photo_wu_stove_macro: {
    puzzleId: 'PHOTO_WU_STOVE_DISPUTE',
    src: 'assets/photos/str_wu_stove_macro.jpg',
    alt: '不锈钢灶圈微距油渍照',
    reenterKnot: 'wu_deposit_choices',
  },
  photo_wu_door_chip: {
    puzzleId: 'PHOTO_WU_DOOR_CHIP',
    src: 'assets/photos/accord_odometer_160k.jpg',
    alt: '纱门下角掉漆照',
    reenterKnot: 'wu_deposit_choices',
  },
  photo_wu_exif_proof: {
    puzzleId: 'PHOTO_WU_STOVE_DISPUTE',
    src: 'assets/photos/str_wu_stove_macro.jpg',
    alt: 'EXIF 元数据截图（拍摄日期：2024年8月19日）',
  },
  photo_oliver_4table: {
    puzzleId: 'PHOTO_OLIVER_4TABLE',
    src: 'assets/photos/online_4table_hud.jpg',
    alt: 'Oliver 四张固定座位六人常规桌截图',
  },
  photo_mom_ribs: {
    puzzleId: 'PHOTO_MOM_RIBS_13',
    src: 'assets/photos/mom_braised_ribs.jpg',
    alt: '甜玉米炖小排砂锅照',
  },
  photo_redline_drop: {
    puzzleId: 'PHOTO_REDLINE_DROP_13',
    src: 'assets/photos/twoplustwo_redline_graph.jpg',
    alt: '五个通宵 50NL 非摊牌红线探底走势图',
  },
  photo_dad_corpus_book: {
    puzzleId: 'PHOTO_DAD_CORPUS_BOOK',
    src: 'assets/photos/dad_justinian_corpus_book.jpg',
    alt: '精装旧藏《民法大全》钢笔批注（点 ⓘ 查看）',
  },
  photo_monitors_packed: {
    puzzleId: 'PHOTO_MONITORS_PACKED_13',
    src: 'assets/photos/danny_duffel_monitors_packed.jpg',
    alt: '两条浴巾裹紧的 27 寸双屏与支架',
  },
  photo_motel_dry_pool: {
    puzzleId: 'PHOTO_MOTEL_POOL_21',
    src: 'assets/photos/motel_204_neon.jpg',
    alt: '后街 $69 旅馆抽干见底的水泥泳池',
  },
  photo_bay101_neon: {
    puzzleId: 'PHOTO_BAY101_21',
    src: 'assets/photos/bay101_rain_neon.jpg',
    alt: '圣何塞雨夜 Bay 101 霓虹灯牌倒影',
  },
  photo_ray_cherry_pie: {
    puzzleId: 'PHOTO_RAY_PIE_21',
    src: 'assets/photos/ray_mojave_cherry_pie.jpg',
    alt: '公路餐吧黑樱桃派与 1921 摩根银元',
  },
  photo_mom_watermelon: {
    puzzleId: 'PHOTO_MOM_MELON_21',
    src: 'assets/photos/mom_summer_iced_watermelon.jpg',
    alt: '北京阳台绣球花与冰镇沙瓤西瓜',
  },
  photo_sora_neon_35mm: {
    puzzleId: 'PHOTO_SORA_NEON_21',
    src: 'assets/photos/sora_vegas_neon_profile.jpg',
    alt: '春山路霓虹侧影与夹着 $20 的手机壳（点 ⓘ 查看）',
    reenterKnot: 'sora_wasabi_choices',
  },
  photo_zoey_ny_rain: {
    puzzleId: 'PHOTO_ZOEY_RAIN_21',
    src: 'assets/photos/zoey_ny_2am_desk_rain.jpg',
    alt: '曼哈顿凌晨两点雨窗与财报书桌',
  },
  photo_danny_iou_10k: {
    puzzleId: 'PHOTO_DANNY_IOU_21',
    src: 'assets/photos/danny_handwritten_iou.jpg',
    alt: '百乐宫顶楼车库方向盘上的手写借条（点 ⓘ 查看）',
    reenterKnot: 'danny_garage_c41_choices',
  },
  photo_chen_688_ducks: {
    puzzleId: 'PHOTO_CHEN_DUCKS_21',
    src: 'assets/photos/uncle_chen_space_roaster_ducks.jpg',
    alt: '山谷大道 688 号刚出炉的太空炉烧鸭',
  },
  photo_graveyard_rack: {
    puzzleId: 'PHOTO_GRAVEYARD_RACK_21',
    src: 'assets/photos/ig_dealer_graveyard_rack.jpg',
    alt: '凌晨三点半空荡荡的高额桌筹码架',
  },
};

const FINANCE_CARDS = {
  zelle_in_100: { dir: 'in', top: ['Chase · Zelle®', '已退回'], title: '+$100.00', sub: '来自 ZHIYU WANG · 我又不开当铺' },
  zelle_in_100_zoey: { dir: 'in', top: ['Chase · Zelle®', '已退回'], title: '+$100.00', sub: '来自 ZHIYU WANG · 我又不开当铺' },
  zelle_zoey_refund_100: { dir: 'in', top: ['Chase · Zelle®', '已退回'], title: '+$100.00', sub: '来自 ZHIYU WANG · 我又不开当铺' },
  zelle_in_2000_zoey: { dir: 'in', top: ['Chase · Zelle®', '已入账'], title: '+$2,000.00', sub: '来自 ZHIYU WANG · 周转' },
  zelle_out_2100_zoey: { dir: 'out', top: ['Chase · Zelle®', '已转出'], title: '-$2,100.00', sub: '转给 ZHIYU WANG · 2000周转+100咖啡' },
  zelle_in_2000_danny_reserve: { dir: 'in', top: ['Chase · Zelle®', '已入账'], title: '+$2,000.00', sub: '来自 DANNY ZHOU (SAVINGS - CAR INS & TAX)' },
  zelle_out_2000_danny: { dir: 'out', top: ['Chase · Zelle®', '已转出'], title: '-$2,000.00', sub: '转给 DANNY ZHOU · 归还车险备用金' },
  zelle_out_1450_rent: { dir: 'out', top: ['Chase · Zelle®', '已转出'], title: '-$1,450.00', sub: '转给 DANNY ZHOU · 分摊房租' },
  zelle_out_1200_danny_rent: { dir: 'out', top: ['Chase · Zelle®', '已转出'], title: '-$1,200.00', sub: '转给 DANNY ZHOU · 5月房租' },
  zelle_out_10000_danny: { dir: 'out', top: ['Chase · Zelle®', '已转出'], title: '-$10,000.00', sub: '转给 DANNY ZHOU · 维加斯周转' },
  zelle_out_5000_danny: { dir: 'out', top: ['Chase · Zelle®', '已转出'], title: '-$5,000.00', sub: '转给 DANNY ZHOU · 2/5封顶本金' },
  jpm_supp_draw_20000: { dir: 'out', top: ['J.P. Morgan Private Bank', '低额预警'], title: '-$20,000.00', sub: '白金副卡 ••7710 · 剩余额度 $318.50' },
  jpm_supp_return_18000: { dir: 'out', top: ['J.P. Morgan Private Bank', '已退回'], title: '+$18,000.00', sub: '退回关联保证金户 · 解除纸质追保函警报' },
  jpm_repay_2000: { dir: 'out', top: ['J.P. Morgan Private Bank', '已平账'], title: '+$2,000.00', sub: '补齐 ••7710 副卡 · 可用额度 $2,318.50' },
  ibkr_0dte_liquidation_ledger: { dir: 'in', top: ['IBKR Mobile · U8849201', '强平交割单'], title: '-$4,619,681.50', sub: '北京时间 02:00–04:00 · 科技股末日期权 (0DTE)' },
  chase_cash_advance_2000: { dir: 'out', top: ['Chase Sapphire ••8841', '29.99% APR'], title: '+$2,000.00', sub: 'ATM 取现 · 立扣手续费 $100.00（按日计息）' },
  chase_repay_2108: { dir: 'out', top: ['Chase Sapphire ••8841', '已结清'], title: '-$2,108.87', sub: '本金 $2,000 + 手续费 $100 + 9天日息 $8.87' },
  file_hand_history_video: { dir: 'out', top: ['LOCAL ATTACHMENT', '1.84 GB'], title: '50NL_31400.txt + 录屏_04am.mp4', sub: '双屏实战录像与全量手牌日志' },
};

const STICKER_CARDS = {
  sticker_cat_sweat: ['🐱💦', '橘猫满头大汗贴纸'],
  sticker_shiba_drive: ['🐕🕶️', '柴犬墨镜上车贴纸'],
  sticker_shiba_bow: ['🐕🙏', '柴犬磕头求救贴纸'],
  sticker_clown_nose: ['🤡🔴', '小丑红鼻头贴纸'],
  sticker_smirk_doge: ['🐕😏', '柴犬贱兮兮斜眼坏笑贴纸'],
};

const fmtUsd = (n) => '$' + Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function resolveInkCardAttachment(cardKey, defaultDir = 'in') {
  const key = String(cardKey || '').trim();
  if (!key) return null;

  if (PHOTO_CARDS[key]) {
    const spec = PHOTO_CARDS[key];
    return {
      dir: defaultDir === 'out' ? 'out' : 'in',
      isPhoto: true,
      reenterKnot: spec.reenterKnot || '',
      attach: {
        type: 'photo',
        src: spec.src,
        alt: spec.alt,
        title: spec.alt,
        puzzleId: spec.puzzleId,
      },
    };
  }

  const zelleWu = /^zelle_wu_(\d+)$/.exec(key);
  if (zelleWu) {
    const amt = Number(zelleWu[1]);
    return {
      dir: 'in',
      isPhoto: false,
      reenterKnot: '',
      attach: {
        type: 'finance_card',
        topLeft: 'Chase · Zelle®',
        topRight: '已入账',
        title: `+${fmtUsd(amt)}`,
        sub: '来自 MEI LING WU · 退还押金',
      },
    };
  }

  if (key === 'map_la_to_vegas') {
    return {
      dir: defaultDir === 'out' ? 'out' : 'in',
      isPhoto: false,
      reenterKnot: '',
      attach: {
        type: 'map_route',
        title: 'I-15 N → Las Vegas',
        from: 'Los Angeles',
        to: 'Las Vegas',
        via: '经卡洪山口与贝克镇',
        distance: '268 英里',
        duration: '3小时56分',
      },
    };
  }

  if (FINANCE_CARDS[key]) {
    const spec = FINANCE_CARDS[key];
    return {
      dir: spec.dir || defaultDir,
      isPhoto: false,
      reenterKnot: '',
      attach: {
        type: 'finance_card',
        topLeft: spec.top[0],
        topRight: spec.top[1],
        title: spec.title,
        sub: spec.sub,
      },
    };
  }

  if (STICKER_CARDS[key]) {
    const [emoji, label] = STICKER_CARDS[key];
    return {
      dir: defaultDir === 'out' ? 'out' : 'in',
      isPhoto: false,
      reenterKnot: '',
      attach: {
        type: 'sticker',
        emoji,
        label,
      },
    };
  }

  return null;
}
