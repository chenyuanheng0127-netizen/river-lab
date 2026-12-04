// Submit Director's Cut 5x30s Seedance 2.5 clips via yioapp.top OpenAPI (https://yioapp.top/openapi/v1)
// Automatically spins up a local HTTP file server + cloudflared quick HTTPS tunnel when --host is omitted!
// Usage:
//   node tools/submit-director-seedance.mjs --seg=1 --dry-run
//   node tools/submit-director-seedance.mjs --seg=1 --submit
//   node tools/submit-director-seedance.mjs --resume
import { createServer } from 'node:http';
import { spawn, spawnSync } from 'node:child_process';
import { once } from 'node:events';
import { createReadStream, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const API = 'https://yioapp.top/openapi/v1';
const OUT_DIR = path.join(ROOT, 'web/assets/cg/prologue/video/director_720p');
const JOBS_FILE = path.join(OUT_DIR, 'jobs.json');
const CLOUDFLARED = path.join(ROOT, 'desktop/bin/cloudflared');
const FFMPEG = process.env.FFMPEG || '/tmp/bin/ffmpeg';

const argv = process.argv.slice(2);
const opt = (name, def = '') => {
  const hit = argv.find((a) => a.startsWith(`--${name}=`));
  return hit ? hit.split('=').slice(1).join('=') : def;
};
const segNum = Number(opt('seg', '1'));
const model = opt('model', 'lingdong-seedance25-promo-720p');
const FALLBACK_MODELS = ['lingdong-seedance25-promo-720p', 'mili-seedance25', 'wt-seedance-2.5-720', 'chaomeng-video-full-301010'];
const resolution = opt('resolution', '720p');
const ratio = opt('ratio', '21:9');
const customHost = opt('host', '').replace(/\/$/, '');
const submit = argv.includes('--submit');
const resume = argv.includes('--resume');

const key = () => readFileSync(path.join(os.homedir(), '.seedance_key'), 'utf8').trim();
const api = async (method, route, body) => {
  const res = await fetch(`${API}${route}`, {
    method,
    headers: { Authorization: `Bearer ${key()}`, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`${method} ${route} -> ${res.status} ${text.slice(0, 400)}`);
  return JSON.parse(text);
};

// Clean, monster-free multi-lighting official Axis Studios "The Tall Grass" HD stills
const TG_REFS = [
  'web/assets/photos/ref_tallgrass_incg_cover.jpg',
  'web/assets/photos/tallgrass_refs/tallgrass_02.jpg',
  'web/assets/photos/tallgrass_refs/tallgrass_03.jpg',
  'web/assets/photos/tallgrass_refs/tallgrass_04.jpg',
  'web/assets/photos/tallgrass_refs/tallgrass_06_laird_character.jpg',
].filter((rel) => existsSync(path.join(ROOT, rel)));

const S30 = 'web/assets/cg/prologue/previz/editroom/chip-oner/seedance_30s';
const KF = `${S30}/keyframes`;
const BIBLE = 'web/assets/cg/prologue/bible';

function buildSegmentSpec(n) {
  const styleBlock = `【核心规则：8 色高对比圆柱走位白模 + 色彩人物对照设定图（@图片1）+ 真实世界物理细节】
1. @视频1 仅作为摄影机运镜轨迹、空间站位、时间节拍、人物身高比例与大跨度光圈景深变化（T1.2↔T8.0）的调度参考。画面中所有高饱和亮色圆柱体均为“角色站位标识”，绝非门框或墙体；必须严格对照 @图片1（8 色圆柱↔人物形象与动态行为对照设定图）把画面中每一个亮色圆柱 100% 替换为对应生动活跃的雕塑油画风 3D 动画人物，绝不允许画面任何角落残留任何圆柱或几何假人：
   - 亮钴蓝圆柱 = 主角陈廷（严格参考 @图片1 第一格及定妆图：年轻华人面孔、略长黑碎发、细黑框眼镜，仅穿炭灰重磅连帽卫衣无任何背包/肩带、深灰长裤、胸前白挂绳 WSOP 选手证，沉稳迈步前行/侧肩挤穿人群）；
   - 鲜红圆柱 = 资深酒保（@图片1 第二格：白衬衫挽袖、黑马甲领结，自然倾身单手沿大理石滑出带冰块的琥珀威士忌杯）；
   - 明黄圆柱 = 酒廊女侍应生/赛事场务（@图片1 第三格：酒廊内端托盘快步穿行；外场/后台为戴耳麦的赛事证件检录或拉幕场务）；
   - 亮橙圆柱 = 酒廊宾客/决赛桌对手（@图片1 第四格：酒廊内端鸡尾酒杯倾身谈笑互动；决赛桌为沉静专注的其余牌手）；
   - 亮翠绿圆柱 = 行进中的 WSOP 扑克牌手（@图片1 第五格：穿卫衣、鸭舌帽、牛仔帽、墨镜、挂选手证，全部处于迈步赶路、侧肩错身挤压前行的真实动态中，绝不插兜或抱臂干站）；
   - 亮紫圆柱 = 追拍中的摄影记者与转播摄制组（@图片1 第六格：高举单反频闪冷白镁光灯、肩扛带线缆转播摄像机与高举毛绒防风罩挑杆麦边走边拍）；
   - 亮品红圆柱 = 热烈欢呼的亲友团与观众（@图片1 第七格：挥舞 WSOP 小旗、高举手机录像、探身欢呼，充满赛场动态感，绝不僵立发呆）；
   - 亮青圆柱 = 女记者周怡（@图片1 第八格及周怡定妆图：黑衬衫挽袖、金丝圆框眼镜、左眼下小痣、耳后蓝笔、蓝色 MEDIA 证，举单反拍摄/伸手接机）。
2. 【画风与真实世界物理细节】严格统一附带参考图的雕塑油画笔触 3D 渲染质感（宽油画笔触、清晰骨相、暖琥珀与冷青阴影对比、轻微胶片颗粒，2.39:1 变形宽银幕；非写实真人、非二次元）。根据镜头内容主动补全符合真实世界规律的丰富物理细节：手指肌腱受力真实贴合筹码/酒杯/门把/手机（绝不悬空穿模）、酒液与方冰滑动惯性、厚重木门重量阻力、人群侧肩避让与布料垂坠褶皱、镁光灯在镜片/金属/衣料上的瞬时高光反射、地毯织纹与空气微尘。
3. 【摄影与声音】摄影机保留真实斯泰尼康电影呼吸感与清晰可辨的光圈景深反差（T1.2 奶油极浅虚化 ↔ T4.0 人海纵深 ↔ T8.0 宏大锐利全景；开尾筹码微距保持沉稳锁定）。画面内全员闭嘴，绝不开口说话。`;

  const justinDesc = `主角陈廷（仅穿炭灰色重磅连帽卫衣带袋鼠兜，绝无背包或肩带，配深灰直筒裤与白色 WSOP 挂绳选手证）。`;

  const prevTailRel = `web/assets/cg/prologue/video/director_720p/seg0${n - 1}_lastframe.png`;

  if (n === 1) {
    const imgs = [
      `${KF}/cast_color_legend.png`,
      `${KF}/KF1_bar_chip_21x9.png`,
      `${KF}/KF2_baroque_door_21x9.png`,
      `${KF}/KF4_concourse_crowd_21x9.png`,
      `${BIBLE}/char_justin_sheet.png`,
      ...TG_REFS,
    ].filter((r) => existsSync(path.join(ROOT, r)));
    return {
      id: 'seg01',
      video: `${S30}/seg01_000_030s.mp4`,
      images: imgs,
      prompt: `${styleBlock}
【本段参考图分工】@图片1 为 8 色圆柱人物形象与动态总设定图，@图片2 锁定起幅吧台转筹码构图与笔触，@图片3 锁定巴洛克红木鎏金双开门与炭灰连帽卫衣质感，@图片4 锁定第 30 秒推开门后外场走廊的动态人海与镁光灯构图，@图片5 为陈廷定妆，其余参考图统一多光照雕塑油画质感。${justinDesc}
0–8.5 秒（50mm，光圈 T1.2 极致极浅景深）：第一人称主观俯视，镜头沉稳锁定不晃。起幅在暖金色大虚焦散景中，前 1.8 秒丝滑拉焦至画面正中陈廷的右手——白模中仅以红白筹码标示滚动节拍，请完整生成陈廷松弛自然的修长右手，骨节肌腱随发力细微变化，指腹真实贴合一枚有重量感与细微磨损边缘的红白粘土扑克筹码（无穿模无悬空），从左到右、再从右到左流畅往返翻滚；下方深纹大理石吧台反射暖光、旁有杯垫与水渍，背景暖琥珀酒瓶与吊灯融成奶油圆形光斑。
8.5–12.5 秒（50mm→40mm，光圈 T1.2→T1.8）：镜头带柔和电影呼吸感流畅上移并微带右移，吧台后鲜红圆柱按 @图片1 第二格替换为资深酒保；酒保自然上前，顺滑单手沿大理石台面推出厚底刻花威士忌杯，杯内琥珀酒液与大块方冰随滑动惯性微微晃荡减速停稳，背后酒架补全带酒标的玻璃酒瓶、暖光灯带与黄铜扶栏，保持柔美散景。
12.5–18.5 秒（40mm→35mm，光圈 T1.8→T2.2）：镜头如丝绒般平滑绕过陈廷右肩向后拉远，亮钴蓝圆柱按 @图片1 第一格化为穿炭灰连帽卫衣的陈廷；他自然把筹码收进卫衣袋鼠兜，五指真实握杯端起，琥珀酒液随杯口倾斜真实流入并饮尽，落杯轻叩台面，重心前移松弛起身（高脚凳微微受推轻晃、卫衣褶皱自然垂落）。
18.5–30 秒（35mm，光圈 T2.2→T2.4→推门瞬间收至 T3.8）：斯泰尼康带真实摄影师呼吸感平滑弧线跟拍——亮钴蓝陈廷以沉稳均匀步速往画面左侧走，经过亮橙圆柱对应的谈笑酒廊宾客（@图片1 第四格）与明黄圆柱对应的端托盘快步穿行的女侍应生（@图片1 第三格），绕过暖光壁灯照亮的鎏金红木立柱，走向雕花巴洛克红木鎏金双开门；陈廷右手自然握住黄铜门把、借肩部重心推开沉重的右扇木门，冷白明亮的会展外场强光瞬间涌入，光圈随光线骤亮收缩至 T3.8 景深变清晰；门外严格按 @图片1 与 @图片4 将翠绿/亮紫/品红圆柱分别替换为大步赶路错身的牌手、举单反频闪镁光灯的记者与挥旗欢呼的亲友团（全部处于鲜活动态中，绝不插兜干站），第 29–30 秒陈廷自然迈过门槛步入人海，镜头稳稳带呼吸感咬住正后中轴。
仅保留筹码轻叩指节、冰块轻碰杯壁、厚重木门合页微响与门外骤然涌入的喧闹人声与快门声，全片无人开口说话。`,
    };
  }

  if (n === 2) {
    const imgs = [
      `${KF}/cast_color_legend.png`,
      existsSync(path.join(ROOT, prevTailRel)) ? prevTailRel : `${KF}/KF4_concourse_crowd_21x9.png`,
      `${KF}/KF4_concourse_crowd_21x9.png`,
      `${BIBLE}/char_justin_sheet.png`,
      ...TG_REFS,
    ].filter((r) => existsSync(path.join(ROOT, r)));
    return {
      id: 'seg02',
      video: `${S30}/seg02_030_060s.mp4`,
      images: imgs,
      prompt: `${styleBlock}
【本段参考图分工】严格对照 @图片1（8 色圆柱人物与动态设定图），无缝承接 @图片2 并以 @图片3 的走廊动态人海质感为基准，@图片4 锁定陈廷形象，其余附带参考图统一多光照雕塑油画质感。${justinDesc}
0–30 秒（35mm，光圈收至 T3.8–T4.0 清晰纵深）：斯泰尼康咬住亮钴蓝陈廷正后方中轴，带真实摄影师微呼吸与人群穿梭轻微晃动感长跟拍。拉斯维加斯马蹄铁 WSOP 主赛决赛日外场走廊极度喧闹拥挤，严格按 @视频1 中的亮色圆柱替换为鲜活行动中的真实人群——亮翠绿圆柱全部化为戴帽衫/牛仔帽/墨镜挂选手证、大步迎面或同向赶路并侧肩错身的扑克选手；亮紫圆柱化为高举单反频闪镁光灯的记者及肩扛带线缆红灯摄像机、高挑毛绒防风罩杆麦追拍的转播组；亮品红圆柱化为挥舞小旗、举手机录像呼喊的亲友团观众（全员处于真实走动/避让/拍摄/欢呼的物理动态中，严禁僵站或双手插兜）；陈廷放松沉肩微侧身体在人海中挤着往前走，前方人群自然侧肩收包让出窄缝随即在他身后合拢；不停有人从陈廷身后极近距离擦镜掠过形成流动暗部前景虚焦；两侧冷白镁光灯此起彼伏高频闪烁，在陈廷炭灰卫衣褶皱、眼镜镜片与金属桁架上激起真实瞬时高光反射。约第 21–25 秒经过明黄圆柱对应的证件安检台工作人员时陈廷不减速、自然轻抬左手亮出白色选手证，工作人员松弛点头放行。密集脚步、衣料摩擦、喧闹人海、镁光灯与天花板越来越响的英文赛事广播声，画面内全员闭嘴。`,
    };
  }

  if (n === 3) {
    const imgs = [
      `${KF}/cast_color_legend.png`,
      existsSync(path.join(ROOT, prevTailRel)) ? prevTailRel : `${S30}/frame_060s.png`,
      `${KF}/KF3_zoey_closeup_21x9.png`,
      `${BIBLE}/char_justin_sheet.png`,
      `${BIBLE}/char_zoey_sheet.png`,
      `${BIBLE}/set_backstage_master.png`,
      ...TG_REFS.slice(0, 4),
    ].filter((r) => existsSync(path.join(ROOT, r)));
    return {
      id: 'seg03',
      video: `${S30}/seg03_060_090s.mp4`,
      images: imgs,
      prompt: `${styleBlock}
【本段参考图分工】对照 @图片1（8 色圆柱人物与动态设定图），从 @图片2 无缝承接，严格参考 @图片3 与 @图片5 锁定周怡的人物形象与 85mm T1.2 特写质感，@图片4 锁定陈廷形象，@图片6 参考冷青暗调后台媒体区环境，其余附带参考图统一多光照笔触质感。${justinDesc}
0–21 秒（35mm，光圈 T4.0→T2.4 随人海退去逐渐变浅，带自然呼吸感）：陈廷继续在亮翠绿/亮紫/亮品红圆柱对应的鲜活奔忙人海中自然挤步前行，路人不断从身后极近擦镜虚焦掠过；第 5–9 秒他边走边双手自然向下扯平重磅卫衣下摆并理顺袖口（真实布料拉扯回弹与重力垂坠）；跨过顶部灯箱照亮的 PLAYERS ONLY 门框后，人海与喧嚣骤然退在身后，空气安静微凉，光线转为冷青深暗、地面微反金属冷光、场内转播解说声隐约逼近。
21–27.5 秒（40mm，光圈 T2.0）：陈廷闻声自然放缓重心停步转身；镜头平滑移至左侧形成左右对称 50/50 侧面双人构图——左半边亮青圆柱化为周怡（@图片1 第八格 / @图片3 / @图片5），右半边亮钴蓝圆柱为陈廷，正中是微垂的暗红天鹅绒栏绳与铜柱，远端漆黑幕布走廊正中透出一道暖琥珀光缝；周怡松弛利落地举起单反食指轻压快门（镜片闪过一瞬真实冷白反光），放下相机让背带自然受力垂回胸前，隔红绳自然伸出摊开的左手。
27.5–30 秒（硬切 85mm 近景特写，光圈骤然全开至 T1.2 极浅奶油景深）：利落切至周怡（严格参考 @图片3 / @图片5）肩上特写，左眼下小痣、耳后蓝笔、发丝碎影与金丝镜框边缘反光极致锐利，前后景瞬间化作浓郁奶油暗部散景，与走廊的 T4.0 形成强烈光学反差，平静凝视陈廷定格至第 30 秒。保留环境低频底噪与清脆机械快门声，两人闭嘴不说话。`,
    };
  }

  if (n === 4) {
    const imgs = [
      `${KF}/cast_color_legend.png`,
      existsSync(path.join(ROOT, prevTailRel)) ? prevTailRel : `${KF}/KF3_zoey_closeup_21x9.png`,
      `${BIBLE}/char_justin_sheet.png`,
      `${BIBLE}/char_zoey_sheet.png`,
      `${BIBLE}/set_backstage_master.png`,
      ...TG_REFS.slice(0, 4),
    ].filter((r) => existsSync(path.join(ROOT, r)));
    return {
      id: 'seg04',
      video: `${S30}/seg04_090_120s.mp4`,
      images: imgs,
      prompt: `${styleBlock}
【本段参考图分工】对照 @图片1（8 色圆柱人物与动态设定图），严格从 @图片2 的周怡 85mm T1.2 极浅特写无缝起幅，参考 @图片3 锁定陈廷形象，参考 @图片4 锁定周怡形象，参考 @图片5 补全冷青暗调媒体前厅与厚重黑幕走廊细节，其余附带参考图统一多光照笔触质感。${justinDesc}
0–5.5 秒（85mm T1.2 → 40mm T2.2）：在周怡极浅景深特写上静静停留 2 秒后，摄影机带轻微呼吸感丝滑向后拉开，景深同步从奶油散景平滑过渡到双人清晰的对称 50/50 侧面构图（左亮青周怡、右亮钴蓝陈廷隔暗红天鹅绒绳对视）。
5.5–20.5 秒（40mm，光圈 T2.2）：保持 15 秒克制凝滞的 50/50 对视与极缓微呼吸推近（留给后期雨天独白），画面呈现细腻真实物理生命感——两人肩胸极轻微自然呼吸起伏、偶有克制眨眼、镜片边缘微弱反射远处暖光、远端幕布随空调气流细不可察地轻拂。
20.5–23 秒（42mm，光圈微开至 T1.6 锁定交接）：陈廷自然松弛地探手进卫衣兜掏出一部带细微玻璃反光的无壳哑黑手机，五指真实受力握持，在画面正中稳稳落进周怡摊开的掌心，周怡指尖顺势合拢承重、陈廷缓缓撤手。
23–30 秒（35mm，光圈收至 T2.8）：陈廷转身沉稳走进两侧挂满褶皱吸音黑幕的后台走廊（两侧补全静音设备箱与微弱地面安全引导灯），镜头轻留一拍后缓缓带呼吸感滑行跟上，直到第 30 秒陈廷炭灰连帽卫衣背影稳稳回到画面正中间，前方正中是一道越来越亮的暖琥珀光缝。仅极轻环境低频底噪与沉稳脚步声，全段严禁任何人声或对白，两人全程闭嘴。`,
    };
  }

  // seg 5
  const imgs = [
    `${KF}/cast_color_legend.png`,
    existsSync(path.join(ROOT, prevTailRel)) ? prevTailRel : `${S30}/frame_120s.png`,
    `${BIBLE}/char_justin_sheet.png`,
    `${BIBLE}/set_backstage_master.png`,
    `${BIBLE}/set_arena_master.png`,
    'web/assets/photos/ref_wsop2026_ft_set.jpg',
    ...TG_REFS.slice(0, 4),
  ].filter((r) => existsSync(path.join(ROOT, r)));
  return {
    id: 'seg05',
    video: `${S30}/seg05_120_150s.mp4`,
    images: imgs,
    prompt: `${styleBlock}
【本段参考图分工】对照 @图片1（8 色圆柱人物与动态设定图），无缝承接 @图片2 的极暗后台走廊画面，参考 @图片3 锁定陈廷形象，参考 @图片4 后台质感，参考 @图片5 与 @图片6 布局与灯光呈现 2026 WSOP 主赛决赛桌母舰场馆（统一按其余附带参考图的雕塑油画笔触 3D 风格渲染，绝不写实，并把场馆内所有亮色圆柱替换为真实生动的人物与物理细节）。${justinDesc}
0–10 秒（35mm，光圈 T2.8→T3.2，带自然呼吸感）：正后中轴跟拍亮钴蓝陈廷穿越漆黑褶皱黑幕走廊，鞋底踏在薄毯木地板上，逼近前方透出空气微尘的垂直暖白光缝。
10–15 秒（35mm→28mm，光圈大幅收缩至 T8.0 深景深锐利全景，真实虹膜过曝回落）：黑幕旁明黄圆柱对应的戴耳麦场务双手受力拉起沉重黑丝绒幕布（布料随拉力堆积出真实厚重褶皱），陈廷迈出黑暗瞬间触发真实强光过曝白闪与暖白光晕回落；随着瞳孔适应强光、光圈骤收至 T8.0 呈现出通透锐利、前景至三层看台全部清晰宏大的 2026 马蹄铁 WSOP 主赛决赛桌母舰场馆——头顶双层环形 LED 屏与细密光柱中的飘浮微尘、青绿灯带椭圆牌桌、挥舞彩旗的观众看台、带滑轨与配重的转播摇臂，以及牌桌旁亮橙圆柱对应的八名沉静决赛选手与明黄圆柱对应的发牌女荷官。
15–23 秒（28mm，光圈 T8.0→T5.6）：镜头带真实斯泰尼康呼吸感沿黑色圆台微坡弧线流畅跟进，陈廷自然走至东端 07 JUSTIN CHEN 七号位，单手真实拉出有滚轮阻力的黑色真皮扶手椅、转身落座（座垫随体重微微下陷，卫衣自然起皱），摄影机平滑绕过椅背降落到他右肩上方。
23–30 秒（28mm → 68mm 微距，光圈从 T5.6 骤然全开至 T1.2 极致极浅景深！）：镜头推近陈廷搭在细密绿色台呢旁的右手并完全稳住不晃，强烈展现光圈骤开的光学反差——一秒前还锐利清晰的远端选手、看台与桌面上高耸微斜的彩色粘土筹码塔瞬间融化为大片迷人奶油圆形散景；红白筹码变戏法般现于陈廷修长骨节指间（真实接触摩擦、绝无悬空穿模），流畅地从左到右、再从右到左往返翻滚定格至第 30 秒，台呢微绒与木质皮边质感清晰可辨。穿幕瞬间千人掌声与欢呼轰然打开，落座推手时喧嚣抽远，最后只剩清脆的筹码轻叩指节声，全员闭嘴。`,
  };
}

async function uploadTmpfiles(relPath) {
  const full = path.join(ROOT, relPath);
  const up = spawnSync('curl', ['-sS', '--max-time', '60', '-F', `file=@${full}`, 'https://tmpfiles.org/api/v1/upload'], { encoding: 'utf8' });
  if (up.status !== 0) throw new Error(`upload failed for ${relPath}: ${up.stderr}`);
  const j = JSON.parse(up.stdout);
  const pageUrl = j?.data?.url;
  if (!pageUrl) throw new Error(`unexpected tmpfiles response for ${relPath}: ${up.stdout}`);
  const html = await fetch(pageUrl).then((r) => r.text());
  const m = html.match(/https:\/\/tmpfiles\.org\/dl\/[^"'\s<>]+/);
  if (!m) throw new Error(`signed /dl/ URL not found on ${pageUrl}`);
  return m[0];
}

const loadJobs = () => (existsSync(JOBS_FILE) ? JSON.parse(readFileSync(JOBS_FILE, 'utf8')) : {});
const saveJobs = (j) => writeFileSync(JOBS_FILE, JSON.stringify(j, null, 2) + '\n');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function pollTask(id, taskId, jobs) {
  for (let i = 0; i < 90; i++) {
    const t = await api('GET', `/videos/${taskId}`);
    console.log(`[poll ${i}] ${id} status=${t.status} progress=${t.progress ?? ''}`);
    if (t.status === 'completed') {
      const res = await fetch(`${API}/videos/${taskId}/content`, { headers: { Authorization: `Bearer ${key()}` } });
      if (!res.ok) throw new Error(`download ${id} -> ${res.status}`);
      const mp4Path = path.join(OUT_DIR, `${id}_720p.mp4`);
      writeFileSync(mp4Path, Buffer.from(await res.arrayBuffer()));
      // Auto-extract lossless last frame for seamless next-segment continuation!
      const lastPng = path.join(OUT_DIR, `${id}_lastframe.png`);
      spawnSync(FFMPEG, ['-hide_banner', '-loglevel', 'error', '-y', '-sseof', '-0.12', '-i', mp4Path, '-update', '1', '-frames:v', '1', lastPng]);
      jobs[id] = { ...jobs[id], status: 'completed', file: path.relative(ROOT, mp4Path), lastFrame: path.relative(ROOT, lastPng) };
      saveJobs(jobs);
      return jobs[id];
    }
    if (t.status === 'failed') {
      jobs[id] = { ...jobs[id], status: 'failed', reason: t.failure_reason || t.error || JSON.stringify(t) };
      saveJobs(jobs);
      return jobs[id];
    }
    await sleep(15000);
  }
  throw new Error(`poll timeout for ${id}`);
}

mkdirSync(OUT_DIR, { recursive: true });
const jobs = loadJobs();

if (resume) {
  const open = Object.entries(jobs).filter(([, j]) => j.status === 'submitted');
  for (const [id, j] of open) {
    const res = await pollTask(id, j.task, jobs);
    console.log('DONE:', id, res);
  }
} else {
  const spec = buildSegmentSpec(segNum);
  const toUrl = (base, rel) => `${base}/${rel.split('/').map(encodeURIComponent).join('/')}`;

  if (!submit) {
    console.log('=== DRY RUN ===');
    console.log('Segment:', spec.id, '| Model:', model, '| Resolution:', resolution, '| Ratio:', ratio);
    console.log('Video ref:', spec.video);
    console.log('Image refs:', spec.images);
    console.log('Prompt:\n' + spec.prompt);
    process.exit(0);
  }

  const acc = await api('GET', '/account');
  console.log('Account balance:', acc.balance, 'points');

  let imageUrls, videoUrls;
  if (customHost) {
    imageUrls = spec.images.map((r) => toUrl(customHost, r));
    videoUrls = [toUrl(customHost, spec.video)];
  } else {
    console.log(`Uploading ${spec.images.length} images + 1 video to signed HTTPS tmpfiles...`);
    imageUrls = await Promise.all(spec.images.map((r) => uploadTmpfiles(r)));
    videoUrls = [await uploadTmpfiles(spec.video)];
    console.log('Uploaded all refs cleanly.');
  }

  const candidates = [model, ...FALLBACK_MODELS.filter((m) => m !== model)];
  let finalRes = null;
  for (const cand of candidates) {
    const body = {
      model: cand,
      prompt: spec.prompt,
      duration: 30,
      ratio,
      resolution,
      image_urls: imageUrls,
      video_urls: videoUrls,
    };
    console.log(`Submitting ${spec.id} (${cand}, ${resolution}, ${ratio})...`);
    let created;
    try {
      created = await api('POST', '/videos', body);
    } catch (err) {
      console.log(`Create rejected on ${cand}: ${err.message}`);
      continue;
    }
    const taskId = created.id || created.task_id;
    jobs[spec.id] = { task: taskId, status: 'submitted', model: cand, resolution, ratio, at: new Date().toISOString() };
    saveJobs(jobs);
    console.log(`Submitted ${spec.id} -> taskId=${taskId}`);

    // Quick initial check (3s) to catch instant channel-migration / disabled rejections
    await sleep(3500);
    const first = await api('GET', `/videos/${taskId}`);
    if (first.status === 'failed') {
      const reason = first.failure_reason || first.error || JSON.stringify(first);
      console.log(`Instant reject on ${cand}: ${reason}`);
      jobs[spec.id] = { ...jobs[spec.id], status: 'failed', reason };
      saveJobs(jobs);
      continue;
    }
    finalRes = await pollTask(spec.id, taskId, jobs);
    break;
  }
  console.log('FINAL RESULT:', JSON.stringify(finalRes, null, 2));
}
