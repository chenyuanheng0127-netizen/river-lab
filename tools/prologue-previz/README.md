# 序幕白模分镜预演（Forma → Three.js）

用极简几何把序幕九个长镜头的空间、机位和运动先钉死，再把这些片段当参考喂给 Codex 生图 / Seedance 出片。

## 产出

| 路径 | 内容 |
| :-- | :-- |
| `web/assets/cg/prologue/previz/set_whitebox.glb` | Forma 导出的整场白模 |
| `web/assets/cg/prologue/previz/clips/L*.mp4` | 九个镜头的运镜预演（21:9，24fps） |
| `web/assets/cg/prologue/previz/clips/_reel_prologue_whitebox.mp4` | 九镜串成一条 |
| `web/assets/cg/prologue/previz/contact_sheet.png` | 九镜中帧拼图 |
| `web/assets/cg/prologue/previz/frames/<shot>/` | 逐帧 PNG |

坐标与设定集一致：原点在舞台圆心，+X 东，+Y 北，+Z 上；幕布 / 走廊在西（−X）。

## 重建

```bash
# 1) 白模
cd web/assets/cg/prologue/previz
npx -y forma-3d eval --strict --scene \
  --out set_whitebox.glb \
  --render set_whitebox_iso.png --size 1024 \
  ../../../../../tools/prologue-previz/scene.forma

# 2) 运镜预演（需要本机 Chrome；ffmpeg 默认 /tmp/bin/ffmpeg）
cd ../../../../../tools/prologue-previz
npm i --no-fund --no-audit   # 首次
node render-previz.mjs --all
# 或只跑几个：node render-previz.mjs L5_threshold L7_table_north
```

浏览器里手动看机位：先在仓库根起一个静态服务，打开

`/tools/prologue-previz/viewer.html?glb=/web/assets/cg/prologue/previz/set_whitebox.glb&hud=1`

## 喂给后续生成

视频提示词里把对应 `clips/L*.mp4` 当参考视频（若渠道支持），或把中帧 PNG 当构图锁定；人物脸和服装仍用 `bible/char_*_sheet.png`。
