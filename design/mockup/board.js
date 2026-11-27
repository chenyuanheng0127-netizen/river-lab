// Design-rules sheet under the style frame. Reuses card() / chips() from mock.js.
(() => {
  const seat = (cls, mono, name, pos, stack, tone, tag = '', extra = '') =>
    `<div class="bs-item"><div class="seat static ${cls}" style="--tone:${tone}"><div class="avatar-wrap"><div class="avatar">${mono}</div></div>`
    + `<div class="plate"><div class="name">${name}<span class="pos">${pos}</span></div><div class="stack">${stack}</div>${extra}</div>`
    + `<div class="bubble-slot">${tag}</div></div></div>`;
  const cap = (t, d = '') => `<figcaption>${t}${d ? `<span>${d}</span>` : ''}</figcaption>`;
  const sw = (hex, name, use) => `<div class="bs-sw"><i style="background:${hex}"></i><b>${name}</b><code>${hex.toUpperCase()}</code><span>${use}</span></div>`;
  const stack = (cls, n, label) => `<figure class="bs-chip"><div class="chips">${chips(Array(n).fill(cls))}</div>${cap(label)}</figure>`;

  document.getElementById('boardMount').innerHTML = `
<section class="sheet">
  <header class="sheet-head">
    <h2>设计规则</h2>
    <p>一句话：<b>只有真东西才有形状。</b>牌、筹码、庄码保留它们本来的样子；界面本身只用直角、发丝线和字——不发光，不透明，不抢戏。</p>
  </header>

  <div class="sheet-grid">
    <div class="bs-col">
      <h4><em>01</em>形状</h4>
      <div class="bs-shapes">
        <figure><div class="shape-box"></div>${cap('界面', '直角 ≤ 2px')}</figure>
        <figure>${card('Kh')}${cap('牌', '比例 5 : 7')}</figure>
        <figure><div class="shape-round"><div class="chips">${chips(['c5k', 'c5k', 'c1k'])}</div><div class="dealer-btn static">D</div></div>${cap('筹码 · 庄码', '只有它们圆')}</figure>
      </div>
      <p class="bs-no">不做<s>大圆角卡片</s><s>毛玻璃</s><s>霓虹光晕</s><s>胶囊标签</s></p>
    </div>

    <div class="bs-col">
      <h4><em>02</em>颜色</h4>
      ${sw('#0a0807', '房间', '背景，只点一盏灯')}
      ${sw('#ede4d2', '纸白', '所有的字')}
      ${sw('#c8ab6e', '黄铜', '细线 · 选中 · 关键数')}
      ${sw('#a9252d', '赌场红', '只给 All-in 和危险')}
      <div class="bs-ratio"><i style="flex:76;background:#14100d"></i><i style="flex:17;background:var(--felt-1)"></i><i style="flex:5;background:#ede4d2"></i><i style="flex:1.5;background:#c8ab6e"></i><i style="flex:.6;background:#a9252d"></i></div>
      <p class="bs-note">用量：黑 76 · 台呢 17 · 纸白 5 · 黄铜 1.5 · 红 0.5</p>
    </div>

    <div class="bs-col">
      <h4><em>03</em>字</h4>
      <div class="bs-type"><span class="t-latin">RIVER LAB</span><small>牌子 · Bodoni</small></div>
      <div class="bs-type"><span class="t-song">轮到你了</span><small>中文标题 · 宋体</small></div>
      <div class="bs-type"><span class="t-num">235,200</span><small>所有数字 · 窄体等宽</small></div>
      <div class="bs-type"><span class="t-rank">A K Q J 10</span><small>牌面 · Baskerville</small></div>
      <div class="bs-type"><span class="t-ui">Call 8,500 去赢 21,600</span><small>正文 · 苹方</small></div>
    </div>

    <div class="bs-col">
      <h4><em>04</em>材质</h4>
      <div class="bs-mats">
        <figure><div class="mat leather"></div>${cap('皮', '桌边，带缝线')}</figure>
        <figure><div class="mat brass"></div>${cap('铜', '只有一条细边')}</figure>
        <figure><div class="mat felt"></div>${cap('呢', '台面，只印线')}</figure>
        <figure><div class="mat ivory"></div>${cap('纸', '牌和主按钮')}</figure>
      </div>
    </div>
  </div>

  <div class="sheet-row">
    <h4><em>05</em>组件与状态</h4>
    <div class="bs-line">
      <span class="bs-label">按钮</span>
      <button class="act"><kbd>F</kbd><span>Fold</span></button>
      <button class="act"><kbd>C</kbd><span>Call</span><b>8,500</b></button>
      <button class="act primary"><kbd>R</kbd><span>Raise to</span><b>25,500</b></button>
      <button class="act danger"><kbd>A</kbd><span>All-in</span><b>235,200</b></button>
      <button class="act off"><span>Check</span></button>
      <span class="bs-hint">默认 · 默认 · 主操作 · 危险 · 不可用</span>
    </div>
    <div class="bs-line seats">
      <span class="bs-label">名牌</span>
      ${seat('', 'ET', 'Elton Tsang', 'CO', '305,700', '#d98cb3', '<div class="bubble">Call<b>8,500</b></div>')}
      ${seat('active', 'TD', 'Tom Dwan', 'SB', '268,300', '#e67e5f', '', '<i class="timer"></i>')}
      ${seat('folded', 'LI', 'Limitless', 'STR', '199,600', '#7ea8e0', '<div class="bubble fold">Fold</div>')}
      ${seat('', 'SW', 'ST Wang', 'UTG', '0', '#8cc7a1', '<div class="bubble allin">All-in<b>200,000</b></div>')}
      ${seat('winner', 'TX', 'Tan Xuan', 'BB', '430,200', '#e0a958', '<div class="bubble win">Flush<b>+21,600</b></div>')}
    </div>
    <div class="bs-line">
      <span class="bs-label">牌</span>
      ${card('As')}${card('Kh')}${card('10d')}${card('7c')}${card('x', { down: true })}${card()}
      <span class="bs-label gap">筹码</span>
      <div class="bs-felt">${stack('c100', 4, '100')}${stack('c500', 4, '500')}${stack('c1k', 4, '1K')}${stack('c5k', 4, '5K')}${stack('c25k', 4, '25K')}${stack('c100k', 4, '100K')}</div>
    </div>
  </div>
</section>`;
})();
