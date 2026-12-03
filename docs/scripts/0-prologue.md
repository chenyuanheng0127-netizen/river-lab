# 序幕《密码没换》· 美术质感导演脚本（v4 · 第三版）

> 依据：`docs/story_master_outline.md` 第二节「叙事骨架」与第六节「序幕」、`CLAUDE.md` §3.1 / §5。
> 第三版改动：删去脚步闪回，第二乐章改为一个不切断的跟拍长镜头。
> 时长：CG 约 1 分 40 秒，后接一手可玩牌局、定格和"十七个月前"报幕。
> 关键帧由 Codex CLI 生图（`tools/gen-prologue-keyframes.mjs`），视频由 CDS2.5 图生视频，配乐、解说、呼吸与音效由 ElevenLabs 生成。资产落盘 `web/assets/cg/prologue/`。

---

## 一、这场戏要做到什么

这是玩家打开游戏看到的第一分钟，它要同时完成四件事：

1. **结果先给**：他坐上了世界主赛决赛桌。全剧的悬念从这一刻起不是"他能不能赢"，而是"这一路花掉了什么"。
2. **一个人从黑暗里走出来**：一个不切断的跟拍长镜头，镜头在他前面倒退、越拉越长，直到他停在 Zoey 面前。不插闪回、不解释他是谁，情绪只靠呼吸、脚步和越来越清楚的转播解说。
3. **手机离手**：他没有把手机放进主办方的封条袋，而是隔着天鹅绒绳交给了 Zoey。
4. **一刀切回现实**：配乐在荷官发牌那一帧冲到顶点，然后彻底切断——连混响尾巴都不留，只剩空调声和一枚筹码的轻响。

**硬性约束**：序幕零 Sora；锁屏通知内容不可读；不出现方格本；对白只有四句。

---

## 二、真实原型考据（已联网核实）

| 要素 | 真实情况 | 本场用法 |
| :-- | :-- | :-- |
| 禁电子设备规则 | 2025 WSOP 官方规则第 64 条 c 款：进入最后三桌后，所有电子设备必须移除（[规则 PDF](https://wsop.gg-global-cdn.com/wsop/pdfs/2025-WSOP-Tournament-Rules.pdf)）；第 63 条：转播决赛桌选手须离开赛区才能用手机 | 封条袋手机筐；他不放进去 |
| 决赛桌场馆 | 2026 年马蹄铁启用全新主赛决赛桌场馆，约 25,000 平方英尺，环形 LED 屏与灯光装置，业内称"母舰"；搭建期由高大的黑色幕墙遮挡（[WSOP.com](https://www.wsop.com/news/brand-new-wsop-main-event-final-table-set-revealed-at-the-2026-wsop/)） | 黑色幕墙走廊；第四乐章母舰全景 |
| 安检与围栏 | 决赛日入场须翻包并过手持金属探测器；亲友凭手环上围栏（[poker.org](https://www.poker.org/latest-news/mizrachi-bags-monster-chip-lead-for-final-day-of-2025-wsop-main-event-ax7Tk4Z9orwI/)） | 后台折叠桌上的探测器；媒体围栏 |
| 现金与金手链 | 历年决赛桌把 5 万美元一捆的现金砖码成金字塔，金手链摆在台前（[PokerNews 2023](https://www.pokernews.com/tours/wsop/2023-wsop/main-event/)） | 台前玻璃展台 |
| 转播 | 2026 年起主赛回到 ESPN 直播 | 两位英文解说（虚构人物），中文字幕 |
| 风格母版 | Axis Studios《The Tall Grass》（官方图链接被 CDN 403 拦截，改用项目内已按该风格定稿的成图作风格锚点） | 见第三节 |

*虚构处理*：现实中主赛决赛桌下午开打、分两天；本作设定为上午十点开打、一口气打到次日破晓。

---

## 三、美术总纲

### 3.1 视觉母本：《高草丛》的四条规矩

1. **刀削块面**：脸、手、幕布褶、水泥地、筹码，全部用硬朗的折面转折塑形，不要圆滑过渡。
2. **可见笔触**：明暗交界保留方向性的油画刀厚涂和干刷，画面放大后能看见颜料的走向。
3. **一刀暖光切深冷**：琥珀 `#E88B28` / 钨丝金 `#F4A940` 的轮廓光，切开普鲁士深靛 `#0D1B2A` 和冷青煤烟 `#1B3A4B`；环境漫射光压到最暗，画面里永远只有一个明确的光源方向。
4. **35mm 胶片颗粒**：所有帧叠加有机颗粒和高反差 S 曲线。

### 3.2 色彩脚本

| 乐章 | 时间 | 主色 | 光 | 情绪 |
| :-- | :-- | :-- | :-- | :-- |
| 一 · 黑暗 | 00:00–00:12 | 纯黑 → 深靛 | 幕墙缝里一条琥珀细线 | 屏住 |
| 二 · 走 | 00:12–00:36 | 深靛幕墙走廊，越往前琥珀越多 | 前方幕墙开口漏进来的光 | 不快，但停不下来 |
| 三 · 停 | 00:36–01:04 | 冷青煤烟 | 笔记本屏幕冷光 + 远处钨丝金溢光 | 两个人之间的停顿 |
| 四 · 母舰 | 01:04–01:30 | 琥珀白过曝 → 回落到暖金 | 环形 LED 顶光极硬 | 被吞进去 |
| 五 · 现实 | 01:30–01:40 | 去饱和到约 20% | 只剩牌桌顶灯 | 安静得发冷 |

### 3.3 镜头语言

- **焦段**：24mm（走廊横移）、35mm（双人）、50mm（中近景）、85mm（眼神特写）、100mm 微距（手、手机、牌）。
- **运镜只有四种**：横移跟拍、引导式斯坦尼康倒退、升降臂下摇、固定机位。禁止手持晃动、甩镜、快速变焦。
- **剪辑**：第二乐章是一个整段不切的长镜头（两段视频在他转身迎向镜头时无缝衔接），脚步与配乐的 66 bpm 对齐，一步约 0.91 秒；第三乐章用正反打，镜头时长拉到 3～4 秒，让眼神留够时间；第四乐章跟着解说点名一人一刀；第五乐章一刀切。

### 3.4 人物定妆（每张有人物的关键帧都带上参考图）

- **Justin Chen（陈廷）**：29 岁，偏瘦，颧骨利落；短黑发略乱；细黑框长方形眼镜；纯炭灰圆领针织衫，**没有任何赞助商贴标**；黑挂绳挂 WSOP 选手证；黑色帆布鞋，鞋头磨白。参考图 `web/assets/photos/justin_6max_river_call_35mm.jpg`。
- **Zoey（王知微）**：29 岁，深色微卷发松松盘起，一支圆珠笔斜插在发髻里；细金丝圆框眼镜；黑衬衫袖子挽到小臂；蓝色 MEDIA 记者证挂绳。参考图 `web/assets/photos/ig_zoey_newsroom_late.jpg`。
- **决赛桌对手**（虚构，第四乐章各给一刀）：
  - **Lukas Brenner**（1 号位，德国，筹码第一）：三十出头，灰色连帽衫，下颌紧，码筹码的动作像机器。
  - **Ana Vidal**（3 号位，西班牙）：四十岁，头发一丝不乱地扎起，只喝水，全场唯一来过这张桌子的人。
  - **Rusty Coleman**（5 号位，德州业余玩家）：五十岁，卡车司机帽，笑得最响，身后围栏挤满了他整个小镇的人。
  - **Walter Hale**（8 号位，两条金手链的老宗师）：六十三岁，银发，老花镜挂在细绳上，**双手交叠放在桌沿一动不动**——他是终幕单挑的对手，也是"木头鸡"的第一次露面。
- 场景风格锚点：`web/assets/photos/vegas_convention_corridor.jpg`、`web/assets/photos/wsop_bracelet_dawn.jpg`。

### 3.5 画面里必须清晰可读的文字

| 帧 | 文字 |
| :-- | :-- |
| 封条袋手机筐 | 覆膜告示 `RULE 64` / `FINAL THREE TABLES` / `ALL ELECTRONIC DEVICES MUST BE REMOVED`；纸胶带 `SEAT 2`、`SEAT 5`、`SEAT 8`（**没有 SEAT 7**） |
| 后台道具箱 | 模板喷字 `WSOP MAIN EVENT · FINAL TABLE` |
| 7 号位 | 亚克力名牌 `JUSTIN CHEN` |
| Zoey 的笔记本 | 文档标题行只看得清 `JUSTINIAN` |

### 3.6 绝对禁止

日漫、赛璐璐、磨皮塑料脸、光滑写实摆拍；任何可读的锁屏通知；Sora；任何闪回或往事画面；方格本或任何笔记本；微信界面；赞助商 logo；夸张大字横幅。

### 3.7 生图母版前缀与定妆串

```text
PREFIX: In the signature painted visual style of Axis Studios' "The Tall Grass" (Love, Death + Robots): stylized American neo-noir oil illustration, every frame a painting. Sculpted angular planar geometry, chiseled facial and architectural facets, rich visible impasto brushwork and dry-brush canvas texture, dramatic chiaroscuro rim lighting with warm sodium-amber (#E88B28 / #F4A940) and tungsten gold cutting against deep Prussian indigo (#0D1B2A) and slate teal (#1B3A4B). Tactile 35mm film grain, atmospheric haze. Match the brushwork, palette and faceting of the attached style reference images. Strictly NO anime, NO cel-shading, NO glossy airbrushed skin, NO flat vector art, NO watermark, NO extra text beyond what is specified.
JUSTIN_LOCK: Justin Chen, a lean 29-year-old East Asian man with angular cheekbones, slightly messy short black hair, thin black rectangular glasses, wearing a plain charcoal crewneck knit sweater with no logos or sponsor patches, a black lanyard with a WSOP player credential, and worn black canvas sneakers; same face as the attached Justin reference image
ZOEY_LOCK: Zoey Wang, a 29-year-old East Asian woman with dark wavy hair in a loose low bun with a ballpoint pen pushed through it, thin gold round wire glasses, a black button-up shirt with sleeves rolled to the forearm, a blue MEDIA credential lanyard; same face as the attached Zoey reference image
```

---

## 四、分镜（逐镜头）

画幅 16:9。关键帧按 1536×1024 生成后居中裁成 1536×864，**主体放在画面中间 84% 高度内**。视频 24fps、1080p。"视频"列标"静帧"的镜头不走图生视频，剪辑时用 3% 慢推做出呼吸感。

### 第一乐章 · 黑暗（00:00–00:12）

| # | 时间 | 镜头 | 画面 | 声音 | 关键帧 / 视频 |
| :-- | :-- | :-- | :-- | :-- | :-- |
| 1.1 | 00:00–00:06 | 纯黑 | 什么都没有 | 近距离收音的呼吸，慢、克制、带一点鼻音；隔着墙、像在水下的转播解说，低通到 300Hz，一个字都听不清 | 无 |
| 1.2 | 00:06–00:12 | 85mm 大特写，固定 | 黑暗里一双眼睛睁开。幕墙缝透进来的一条琥珀细线横切过镜框和鼻梁，镜片上有极小的 LED 光点 | 呼吸继续；解说开始漏出零星词："…nine left…"；一个钢琴单音 D 落下，长混响 | `k01_eyes_dark` · 视频：眼睛缓慢睁开，镜片上的光点轻轻跳动 |

### 第二乐章 · 走（00:12–00:36）· 一个长镜头，不切

| # | 时间 | 镜头 | 画面 | 声音 | 关键帧 / 视频 |
| :-- | :-- | :-- | :-- | :-- | :-- |
| 2.1 | 00:12–00:20 | 24mm 横移跟拍 | 他侧身从画左走到画右，穿过黑色幕墙夹出的走廊，只有身体轮廓被琥珀边光勾出来；摄影机与他同速平移。走到画面中线时他转身，迎向镜头 | 脚步落在水泥地上，干、硬，一拍一步；大提琴主旋律在第一步落地时进来 | `k02_corridor_walk` · 视频 |
| 2.2 | 00:20–00:33 | 引导式斯坦尼康倒退 | 衔接 2.1 的转身，看不出剪辑点：摄影机退在他前面，他朝镜头走来，镜头一路拉长。道具箱上的 `WSOP MAIN EVENT · FINAL TABLE`、折叠桌上的金属探测器和塑料筐从两侧掠过，前方幕墙开口的光越来越亮 | 解说越来越清楚、越来越大，到 00:30 已能听清："…and the players are making their way out now…"；中提琴加入对位 | `p01_backstage_start` · 视频 |
| 2.3 | 00:33–00:36 | 50mm，他的主观视角 | 媒体围栏后的 Zoey 低头看笔记本，然后抬起眼。他的脚步慢下来，停住 | 他停下的那一步，配乐撤得只剩一根小提琴泛音；呼吸也停住半拍 | `p03_zoey_rail_start` · 视频 |

### 第三乐章 · 停（00:36–01:04）

| # | 时间 | 镜头 | 画面 | 声音 / 台词 | 关键帧 / 视频 |
| :-- | :-- | :-- | :-- | :-- | :-- |
| 3.1 | 00:36–00:39 | 35mm 过肩双人 | 他停在天鹅绒绳前。两人对视，谁都没先开口 | 只有空调声；解说压成底噪 | `p04_handoff_start`（停顿段） |
| 3.2 | 00:39–00:42 | 85mm Zoey 眼神特写 | 她的视线越过他的肩，落在后面那筐封条袋上 | **Zoey**："Not putting it in the bag?"（字幕：不放袋子里？） | `k04_zoey_eyes` · 视频：视线移动，再回到他脸上 |
| 3.3 | 00:42–00:44 | 50mm 插入 | 封条袋手机筐和第 64 条告示，没有 7 号位 | 塑料封条袋轻响 | `p02_rule64_start` · 视频：他的手悬在筐上方，收回 |
| 3.4 | 00:44–00:49 | 35mm 过肩双人 | 他把手机隔着绳子递过去。她没接 | **Justin**："Hold this for me."（字幕：帮我拿着。） | `p04_handoff_start` · 视频 |
| 3.5 | 00:49–00:52 | 85mm Justin 眼神特写 | 他看着她，等。镜片上映着远处的 LED | 停顿约 2 秒 | `k05_justin_eyes` · 视频：几乎不动，只眨一次眼 |
| 3.6 | 00:52–00:55 | 85mm Justin 眼神特写（续） | 同上 | **Justin**："Same passcode."（字幕：密码没换。） | 同上 |
| 3.7 | 00:55–00:59 | 100mm 微距 | 她的手握住手机，他的手指还停在边上，然后松开 | 一声很轻的呼气 | `p04_handoff_end` · 视频 |
| 3.8 | 00:59–01:04 | 100mm 微距 | 黑屏手机躺在她掌心，像一面镜子，映出他转身走远的身影 | **Zoey**（很轻）："…I know."（字幕：……我知道。） | `p05_black_glass_start` · 视频 |

**表演原则**：两个人都不笑，不叹气，不做多余的手部动作。"密码没换"之后她的停顿比他长。她那句"我知道"是在他已经转身之后说的，他没有回头。

### 第四乐章 · 母舰（01:04–01:30）

| # | 时间 | 镜头 | 画面 | 声音 | 关键帧 / 视频 |
| :-- | :-- | :-- | :-- | :-- | :-- |
| 4.1 | 01:04–01:08 | 35mm，从 Zoey 的位置看 | 场务拉开幕布，琥珀白的光灌进来，他成了一道剪影，走进去 | 幕布一开，观众声和配乐一起爆开 | `p06_spotlight_start` → `p06_spotlight_end` · 视频 |
| 4.2 | 01:08–01:14 | 升降臂高位下摇 | 母舰全景：环形舞台、九人桌、头顶 LED 光环、看台、台前金手链和现金砖金字塔 | **解说 A**："Welcome to the Horseshoe in Las Vegas. Ten thousand and forty-one entries. Nine players left." | `p07_mothership_start` · 视频 |
| 4.3 | 01:14–01:17 | 85mm 肖像 | Lukas Brenner 低头码筹码 | **A**："Seat one, the chip leader, Lukas Brenner." | `k07_brenner` · 视频 |
| 4.4 | 01:17–01:19 | 85mm 肖像 | Ana Vidal 拧开一瓶水，看向镜头外 | **解说 B**："Ana Vidal. The only one here who's sat at this table before." | `k08_vidal` · 视频 |
| 4.5 | 01:19–01:21 | 50mm 肖像 + 后景 | Rusty Coleman 回头冲围栏举了举手，后面一片人跟着喊 | **A**："Rusty Coleman, and that's most of his hometown on the rail." | `k09_coleman` · 视频 |
| 4.6 | 01:21–01:24 | 85mm 肖像 | Walter Hale 双手交叠放在桌沿，一动不动，只有眼睛在看人 | **B**："Walter Hale. Two bracelets. Watch his hands. They don't move." | `k10_hale` · 视频：除眼珠外整个人静止 |
| 4.7 | 01:24–01:26 | 100mm 插入 | 回到媒体区：桌上那部手机的锁屏亮了一下（内容虚焦），又暗下去 | 一声很轻的震动 | `p08_lockscreen_start` · 视频 |
| 4.8 | 01:26–01:30 | 50mm | Justin 在 7 号位坐下，名牌 `JUSTIN CHEN`。他不看看台 | **A**："And in seat seven, a former software engineer from the Bay Area. Online, he plays as Justinian." | `k11_seat_seven` · 视频 |

**配乐在 4.1 爆开，一路往上推，4.8 "Justinian"这个词落在最高点之前的最后一拍。**

### 第五乐章 · 现实（01:30–01:40）

| # | 时间 | 镜头 | 画面 | 声音 | 关键帧 / 视频 |
| :-- | :-- | :-- | :-- | :-- | :-- |
| 5.1 | 01:30–01:33 | 50mm | 荷官的手洗牌、切牌 | **荷官**："Shuffle up and deal." 配乐到达最高点 | 复用 `p09` 的前景 / 视频 |
| 5.2 | 01:33 | 顶拍微距 | 两张牌滑过绒布，停在名牌前 | **牌停住的那一帧，配乐整体切断，连混响尾巴都不留** | `p09_first_hand_start` · 视频 |
| 5.3 | 01:33–01:40 | 顶拍微距，固定 | 他的手指压住牌角，轻轻掀起一点，看不到牌面 | 只剩空调声；看台上有人咳嗽；一枚筹码"嗒"一声 | 同上 |

---

## 五、界面节拍与交互接缝

1. **可玩 · 第一手**：硬切进真实 `#view-table` 牌桌界面。决赛桌九人局，玩家拿到一手边缘牌（建议 `K♠9♦`，枪口位，前面有人加注）。荷官："Action on seat seven." 不弹任何提示；跟注键可用，但这一手由脚本收在翻牌前。全剧第一个动作就是弃牌。
2. **定格**：弃牌的瞬间整桌定格，去饱和到约 20%。所有声音抽空，只有解说 B 一句干声，不带任何混响："Seventeen months ago, he'd never played a hand of live poker."（字幕："十七个月前，他还没打过一手现场牌。"）
3. **报幕**：黑屏，"十七个月前"慢慢浮现、停留、隐去（沿用章节报幕样式）。
4. **声音桥**：黑屏里先进雨声，雨打车顶盖过一切，硬切进 `1-1` 的 `sl_1_1_layoff_car`。

**代码挂点**：在 `main.mjs` 的 1-1 开章链最前面插入 `{ type: 'video', id: 'cg_0_prologue' }`，后接可玩节拍、定格与报幕，再进入现有的 `sl_1_1_layoff_car`；以 `seenActCg.prologue_0` 记已看过，可在设置里重看。

---

## 六、配乐 · M00《紫袍》

全剧主题动机的第一次出现。之后结局《紫袍》会用同一条旋律的大调版本收尾。

- **调性与速度**：D 多利亚，第四乐章转 D 小调；66 bpm，4/4，**速度锁死在脚步上**（一拍一步）。
- **配器**：毡音钢琴、独奏大提琴、中提琴声部、弦乐全奏、圆号四支、定音鼓、无词女低音合唱、极低的合成器持续音（30Hz 附近，几乎只能感觉到）。
- **气质**：阴郁、冷静、悠扬，越推越高，最后一刀切断。不要史诗预告片的鼓点堆砌，不要电子节拍，不要失真吉他。

| 段落 | 时间 | 小节（66bpm） | 写法 |
| :-- | :-- | :-- | :-- |
| A 引子 | 00:06–00:12 | 约 2 小节 | 毡音钢琴单音 D、A，间隔很长，长混响；下面是 30Hz 持续音 |
| B 行走 | 00:12–00:36 | 约 7 小节 | 他第一步落地时，钢琴给出四分音符的脚步律动，独奏大提琴同时进主旋律（下行四度起句，悠扬、偏低音区）；镜头转为倒退跟拍时中提琴加入对位，弦乐颤音慢慢加厚 |
| C 停顿 | 00:36–01:04 | 约 8 小节 | 他停下的那一步全部撤掉，只剩一根小提琴高音 A 泛音，pp，几乎听不见；Zoey 说"我知道"时泛音也停 |
| D 母舰 | 01:04–01:33 | 约 8 小节 | 幕布拉开那一拍全奏进入：弦乐全奏重奏主旋律高八度，圆号托底，女低音合唱无词长音，定音鼓只在每四小节第一拍滚奏；越推越高 |
| E 切断 | 01:33 | — | 牌停在绒布上那一帧，**全体同时休止，零混响、零尾音**，混音上直接硬切 |

**生成提示词（ElevenLabs Music，按段落拼接后在剪辑里对齐脚步）**：

> Dark, restrained cinematic orchestral score in D Dorian at a strict 66 BPM, 4/4. Opens with sparse felt piano single notes (D, A) over a deep sub-bass drone, long reverb. The piano settles into a quiet quarter-note walking pulse; a solo cello enters with a melancholic, lyrical melody starting on a falling fourth in its low-middle register; violas add a counter-line; string tremolo slowly thickens. Then everything drops away to a single, barely audible high violin harmonic. Then a full orchestral entrance in D minor: strings restate the melody an octave higher, four French horns underneath, a wordless alto choir holding long notes, timpani rolls only on the downbeat of every four bars, building steadily to a peak. No epic trailer drums, no electronic beats, no guitars. The cue must end on a hard, dead stop with no reverb tail.

---

## 七、声音设计

- **呼吸**：近距离收音，男性，慢、克制，从第一帧起就有，第三乐章他停下时呼吸也停住半拍。
- **解说**：两位英文转播解说，沿用项目已有的 Lon（主持）与 Nick（评论嘉宾）。处理分三档：00:00–00:20 低通 300Hz、像隔着墙；00:20–00:36 逐渐放开到 3kHz；01:04 起完全清晰、带转播压缩感。第三乐章压成底噪。定格那一句是全片唯一的干声。
- **脚步**：干硬的帆布鞋底落在水泥地上，一拍一步，和钢琴律动对齐；他停在 Zoey 面前那一步之后再没有脚步声，直到他转身走向幕布。
- **其余音效**：幕墙后人声（闷）、金属探测器短鸣、塑料封条袋、键盘、幕布拉开、观众声浪、通知震动、洗牌、发牌滑过绒布、看台咳嗽、筹码轻响、雨打车顶。
- **台词配音**：与全项目一致，对白用英文配音、出中文字幕。Justin 固定 ElevenLabs `Kryuu`（`T7TOOaZZ6tdlmJhBoEjH`），声音低、平、不带情绪；Zoey 用项目已定的 `Lucia`（`EkpXPRVw7LERkOks6f1W`）；荷官沿用 `Sarah`（`EXAVITQu4vr4xnSDxMaL`）；解说 A 用项目里 `Lon` 的声线（`CwhRBWXzGAHq8TQ4Fs17`），解说 B 用 `Nick` 的声线（`JBFqnCBsd6RMkjVDRZzb`）。

---

## 八、交付清单

| 类别 | 内容 | 位置 |
| :-- | :-- | :-- |
| 关键帧 | 20 张：`p01`～`p09`（11 张）、`k01`、`k02`、`k04`、`k05`、`k07`～`k11`；第二版的 10 张闪回帧不用，存档在 `_cut/` | `web/assets/cg/prologue/` |
| 视频 | 按第四节"视频"列逐镜头图生视频，24fps、1080p、H.264 | `web/assets/cg/prologue/video/` |
| 配乐 | M00《紫袍》，分段生成后按脚步对齐 | `web/assets/bgm/bgm_000_purple_robe.m4a` |
| 解说与台词 | 解说 A/B 共 7 句，Justin 2 句，Zoey 2 句，荷官 2 句 | `web/assets/voice/` |
| 音效 | 第七节清单 | `web/assets/sfx/prologue/` |
| 审片标准 | 逐帧对照第三节四条规矩；人物脸与参考图一致；3.5 文字清晰无错；3.6 零违禁；配乐在 5.2 那一帧硬切 |
