// The dealer: a two-link robot arm seen from above, drawn in stage coordinates (1120 × 690).
// Its head is the card shoe — it carries the deck, aims at a seat and pitches the card out of its mouth.
//   const arm = DealerArm.mount(overlay, { base: {x, y}, rest: {x, y}, upper: 215, fore: 200 });
//   await arm.moveTo(x, y, { ms, face });  await arm.pitch({x, y}, { ms });  arm.head();  arm.rest();  arm.setBusy(bool);
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const RAD = Math.PI / 180, DEG = 180 / Math.PI;
  const HEAD = 50;                 // wrist axis → mouth lip
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const f = n => (Math.round(n * 100) / 100).toString();
  const polar = (r, deg) => [r * Math.cos(deg * RAD), r * Math.sin(deg * RAD)];
  let uid = 0;

  // radial tick marks as one path
  function ticks(n, r0, r1, every = 0, rLong = r1) {
    let d = '';
    for (let i = 0; i < n; i++) {
      const a = (360 / n) * i, [x0, y0] = polar(r0, a), [x1, y1] = polar(every && i % every === 0 ? rLong : r1, a);
      d += `M${f(x0)},${f(y0)}L${f(x1)},${f(y1)}`;
    }
    return d;
  }
  const bolts = (n, r, size, fill, start = 0) => Array.from({ length: n }, (_, i) => {
    const [x, y] = polar(r, start + (360 / n) * i);
    return `<circle cx="${f(x)}" cy="${f(y)}" r="${size}" fill="${fill}"/>`;
  }).join('');

  const defs = p => `<defs>
  <linearGradient id="${p}beam" gradientUnits="userSpaceOnUse" x1="0" y1="-16" x2="0" y2="16">
    <stop offset="0" stop-color="#0d0a08"/><stop offset=".16" stop-color="#40372f"/><stop offset=".5" stop-color="#2b2521"/><stop offset=".86" stop-color="#1a1512"/><stop offset="1" stop-color="#0a0706"/>
  </linearGradient>
  <linearGradient id="${p}slim" gradientUnits="userSpaceOnUse" x1="0" y1="-9" x2="0" y2="9">
    <stop offset="0" stop-color="#0d0a08"/><stop offset=".2" stop-color="#463c33"/><stop offset=".55" stop-color="#2d2622"/><stop offset="1" stop-color="#0c0908"/>
  </linearGradient>
  <linearGradient id="${p}brass" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#f6e6bb"/><stop offset=".45" stop-color="#c8ab6e"/><stop offset="1" stop-color="#6f5a2f"/>
  </linearGradient>
  <linearGradient id="${p}steel" gradientUnits="userSpaceOnUse" x1="0" y1="-2.2" x2="0" y2="2.2">
    <stop offset="0" stop-color="#f4efe4"/><stop offset=".5" stop-color="#b0a899"/><stop offset="1" stop-color="#5f584e"/>
  </linearGradient>
  <radialGradient id="${p}plate" cx=".42" cy=".3" r=".9">
    <stop offset="0" stop-color="#3a312b"/><stop offset=".6" stop-color="#211b17"/><stop offset="1" stop-color="#120e0c"/>
  </radialGradient>
  <radialGradient id="${p}hub" cx=".4" cy=".3" r=".8">
    <stop offset="0" stop-color="#4a4038"/><stop offset=".55" stop-color="#251f1b"/><stop offset="1" stop-color="#0e0b09"/>
  </radialGradient>
  <linearGradient id="${p}back" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" style="stop-color: var(--back-1, #8c1d29)"/><stop offset="1" style="stop-color: var(--back-2, #5a0e17)"/>
  </linearGradient>
  <linearGradient id="${p}ivory" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#fbf5e7"/><stop offset="1" stop-color="#d6c9aa"/>
  </linearGradient>
</defs>`;

  // what the arm throws on the table; blurred as a whole in CSS
  const shadow = () => `<g class="da-shadow">
  <circle class="da-s0" r="47"/><line class="da-s1"/><line class="da-s2"/>
  <g class="da-s3"><rect x="-17" y="-23" width="71" height="46" rx="7"/></g>
</g>`;

  // the turret: a bolted plate, a gear, and an index ring that turns with the shoulder
  const base = (p, B) => `<g class="da-base" transform="translate(${B.x} ${B.y})">
  <path d="M-33,-46H33L46,-33V33L33,46H-33L-46,33V-33Z" fill="url(#${p}plate)" stroke="#070504" stroke-width="1.2"/>
  <path d="M-31.5,-42.5H31.5L42.5,-31.5V31.5L31.5,42.5H-31.5L-42.5,31.5V-31.5Z" fill="none" stroke="#c8ab6e" stroke-opacity=".34" stroke-width=".8"/>
  ${[[-35, -35], [35, -35], [35, 35], [-35, 35]].map(([x, y], i) => `<g transform="translate(${x} ${y}) rotate(${i * 37 + 20})"><circle r="3.3" fill="url(#${p}brass)" stroke="#3d3118" stroke-width=".6"/><path d="M-2.2,0H2.2" stroke="#4a3b1c" stroke-width=".9"/></g>`).join('')}
  <circle r="38.5" fill="#0b0807"/>
  <circle r="36" fill="none" stroke="#2f2823" stroke-width="4.6" stroke-dasharray="2.5 2.2"/>
  <circle r="32.6" fill="#191411" stroke="url(#${p}brass)" stroke-width="1.5"/>
  <g class="da-index">
    <path d="${ticks(48, 26.5, 29.4, 4, 31)}" stroke="#d9cdb1" stroke-opacity=".55" stroke-width=".7"/>
    <path d="M30.4,0L26,-2.3V2.3Z" fill="#f1e7d3"/>
  </g>
  <circle r="24.6" fill="url(#${p}hub)" stroke="#070504" stroke-width="1"/>
  ${bolts(12, 21, 1.35, '#c8ab6e', 15)}
  <text class="da-mark" x="0" y="41.2" text-anchor="middle">RIVER LAB · D‑01</text>
</g>`;

  // upper arm: a tapered plate cut into a truss, drawn along +x from the shoulder to the elbow
  function upper(p, L) {
    const hw = x => 15 - 3.5 * x / L, s = 56, n = 6, pw = (L - 24 - s) / n, k = 0.7;
    const tri = pts => {
      const cx = (pts[0][0] + pts[1][0] + pts[2][0]) / 3, cy = (pts[0][1] + pts[1][1] + pts[2][1]) / 3;
      return 'M' + pts.map(([x, y]) => `${f(cx + (x - cx) * k)},${f(cy + (y - cy) * k)}`).join('L') + 'Z';
    };
    let holes = '', nodes = '';
    for (let i = 0; i < n; i++) {
      const x0 = s + i * pw, x1 = x0 + pw, xm = x0 + pw / 2, ih = x => hw(x) - 3.4;
      holes += tri([[x0, ih(x0)], [x1, ih(x1)], [xm, -ih(xm)]]);
      if (i < n - 1) holes += tri([[xm, -ih(xm)], [xm + pw, -ih(xm + pw)], [x1, ih(x1)]]);
      nodes += `<circle cx="${f(x0)}" cy="${f(hw(x0) - 2)}" r="1.15"/><circle cx="${f(xm)}" cy="${f(-hw(xm) + 2)}" r="1.15"/>`;
    }
    return `<g class="da-upper">
  <path fill-rule="evenodd" fill="url(#${p}beam)" stroke="#070504" stroke-width="1" d="M0,-15L${L},-11.5A11.5,11.5 0 0 1 ${L},11.5L0,15Z${holes}"/>
  <path d="M30,${f(-hw(30) + 1.5)}L${L - 12},${f(-hw(L - 12) + 1.5)}" stroke="#ffeccc" stroke-opacity=".2" stroke-width=".8"/>
  <g fill="#c8ab6e">${nodes}</g>
  <rect x="25" y="-12.6" width="24" height="25.2" rx="2" fill="#1c1714" stroke="#070504" stroke-width=".9"/>
  <path d="M30,-9V9M34.5,-9V9M39,-9V9M43.5,-9V9" stroke="#3b332d" stroke-width="1.5"/>
  <rect x="${L - 126}" y="10.5" width="14" height="10" rx="2" fill="#1c1714" stroke="#070504" stroke-width=".8"/>
  <rect x="${L - 172}" y="-18.5" width="10" height="7" rx="1.6" fill="#1c1714" stroke="#070504" stroke-width=".8"/>
</g>`;
  }

  // forearm: a slim beam with a lead screw in a slot, a travelling carriage and a push rod alongside
  const fore = (p, L) => `<g class="da-fore">
  <path d="M8,-13.2L${L - 12},-10.6" stroke="url(#${p}steel)" stroke-width="1.9"/>
  <path d="M8,-13.2V-6M${L - 12},-10.6V-5" stroke="#1c1714" stroke-width="3.4" stroke-linecap="round"/>
  <path fill="url(#${p}slim)" stroke="#070504" stroke-width="1" d="M0,-8.6L${L},-6.2A6.2,6.2 0 0 1 ${L},6.2L0,8.6Z"/>
  <path d="M40,-6.4L${L - 14},-5" stroke="#ffeccc" stroke-opacity=".18" stroke-width=".7"/>
  <rect x="46" y="-2.2" width="${L - 88}" height="4.4" rx="2.2" fill="#070504"/>
  <path d="M49,0H${L - 45}" stroke="#c8ab6e" stroke-width="1.5" stroke-dasharray="1.1 1.5" stroke-opacity=".85"/>
  <g class="da-carriage"><rect x="-8" y="-7.6" width="16" height="15.2" rx="1.8" fill="#1c1714" stroke="#070504" stroke-width=".8"/><rect x="-5" y="-1.4" width="10" height="2.8" rx="1.4" fill="url(#${p}brass)"/><circle cx="-5" cy="-5" r=".9" fill="#c8ab6e"/><circle cx="5" cy="5" r=".9" fill="#c8ab6e"/></g>
  <rect x="17" y="-10.4" width="21" height="20.8" rx="2" fill="#1c1714" stroke="#070504" stroke-width=".9"/>
  <path d="M22,-7V7M26,-7V7M30,-7V7M34,-7V7" stroke="#3b332d" stroke-width="1.4"/>
  <rect x="57" y="5" width="13" height="9.5" rx="2" fill="#1c1714" stroke="#070504" stroke-width=".8"/>
  <circle cx="8" cy="-13.2" r="2.3" fill="url(#${p}brass)"/><circle cx="${L - 12}" cy="-10.6" r="2.1" fill="url(#${p}brass)"/>
  <rect x="${L - 62}" y="-10" width="8" height="5" rx="1.2" fill="#1c1714" stroke="#070504" stroke-width=".7"/>
</g>`;

  // the piston between the two links: its rod slides as the elbow opens
  const piston = p => `<g class="da-piston">
  <rect class="da-rod" x="20" y="-1.7" width="40" height="3.4" fill="url(#${p}steel)"/>
  <g class="da-rodend"><rect x="-10" y="-3" width="9" height="6" rx="1.4" fill="#1c1714"/><circle r="3.7" fill="url(#${p}brass)" stroke="#3d3118" stroke-width=".6"/><circle r="1.1" fill="#1c1714"/></g>
  <rect x="2" y="-4.9" width="58" height="9.8" rx="2.2" fill="url(#${p}slim)" stroke="#070504" stroke-width=".8"/>
  <rect x="54.5" y="-5.5" width="4" height="11" rx="1" fill="url(#${p}brass)"/><rect x="9" y="-5" width="1.8" height="10" fill="#0b0807"/>
  <circle r="4.7" fill="url(#${p}brass)" stroke="#3d3118" stroke-width=".6"/><circle r="1.5" fill="#1c1714"/>
</g>`;

  const elbow = p => `<g class="da-elbow">
  <circle r="18.4" fill="#0a0706"/>
  <circle r="16" fill="url(#${p}hub)" stroke="url(#${p}brass)" stroke-width="2.6"/>
  <g class="da-eticks"><path d="${ticks(36, 9.6, 11.6, 3, 12.8)}" stroke="#d9cdb1" stroke-opacity=".5" stroke-width=".7"/></g>
  <g class="da-epoint"><path d="M13.6,0L9.8,-2V2Z" fill="#f1e7d3"/></g>
  <path d="${[0, 60, 120, 180, 240, 300].map((a, i) => (i ? 'L' : 'M') + polar(5, a).map(f).join(',')).join('')}Z" fill="url(#${p}brass)" stroke="#3d3118" stroke-width=".6"/>
  <circle r="1.7" fill="#1c1714"/>
</g>`;

  // the shoulder cap sits on top of the upper arm's root and turns with it
  const shoulder = p => `<g class="da-shoulder">
  <path d="M-9,-19H23V-13.5H-9ZM-9,13.5H23V19H-9Z" fill="#1c1714" stroke="#070504" stroke-width=".9"/>
  <circle r="16.4" fill="url(#${p}hub)" stroke="url(#${p}brass)" stroke-width="2.2"/>
  <circle r="8.2" fill="#14100d" stroke="#070504" stroke-width=".8"/>
  <path d="M-5.6,0H5.6" stroke="#c8ab6e" stroke-width="1.6" stroke-linecap="round"/>
  <circle cx="11.8" r="1.2" fill="#f1e7d3"/><circle cx="-11.8" r="1.2" fill="#c8ab6e"/><circle cy="11.8" r="1.2" fill="#c8ab6e"/><circle cy="-11.8" r="1.2" fill="#c8ab6e"/>
</g>`;
