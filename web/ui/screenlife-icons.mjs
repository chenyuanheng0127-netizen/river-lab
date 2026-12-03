// App tiles supply the color and corner shape. All marks scale in the same 64-point frame.
const appMarks = {
  x: '<path d="M12 11h11l11 15 13-15h5L36 30l17 23H41L28 35 13 53H8l18-21Z" fill="none" stroke="#f4f5f7" stroke-width="3"/>',
  twoplustwo: '<circle cx="32" cy="32" r="25" fill="#272a30" stroke="#e5a94e" stroke-width="3" stroke-dasharray="9 3"/><text x="32" y="39" fill="#f4d7a6" font-size="19" font-weight="800" text-anchor="middle">2+2</text>',
  settings: '<g fill="none" stroke="#e1e4e8"><circle cx="32" cy="32" r="20" stroke-width="7" stroke-dasharray="5 5"/><circle cx="32" cy="32" r="13" stroke-width="4"/><circle cx="32" cy="32" r="6" stroke-width="3"/></g>',
  keypad: '<path d="m17 11 10 3 1 11-6 3q5 10 14 14l5-7 11 4v8q-1 8-11 5C24 47 12 33 10 20q-1-7 7-9Z" fill="#fff"/>',
  flighty: '<path d="m8 33 20-8 1-16 4-4 3 19 20 12v5l-21-5v12l6 5v3l-11-3-10 3v-3l7-6V36L8 39Z" fill="#fff"/>',
  pokeratlas: `<g fill="none" stroke="#e2c881" stroke-width="1.35"><circle cx="32" cy="32" r="23"/><path d="M32 6v6m0 40v6M6 32h6m40 0h6"/></g><path fill="#fff5d6" d="M32 14c-3.6 6.9-16.3 12-16.3 20.1 0 7.5 9.4 11.8 15 4.6-.4 4-1.9 6.8-5 10h12.6c-3.1-3.2-4.7-6.1-5-10 5.6 7.2 15 2.9 15-4.6C48.3 26 35.6 20.9 32 14Z"/><path fill="#20694f" d="m27 35 5-12 5 12-5-2.6z"/>`,
  equity: `<g fill="none" stroke="#bce9d7" opacity=".3"><path d="M12 20h40M12 32h40M12 44h40M21 13v38m11-38v38m11-38v38"/></g><path d="M12 43 23 32l8 5 20-21v35H12Z" fill="#91e9c4" opacity=".21"/><path d="m12 43 11-11 8 5 20-21m-10 0h10v10" fill="none" stroke="#eefff6" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>`,
  messages: '<path fill="#fff" d="M55 29.4c0 10.4-10.3 18.4-23.2 18.4-2.2 0-4.3-.2-6.4-.7L13 52l3.1-9.1C11.5 39.6 8.5 35 8.5 29.4 8.5 19 18.9 11 31.8 11S55 19 55 29.4Z"/>',
  mail: '<rect x="8" y="16" width="48" height="33" rx="5" fill="#fff"/><path d="m10 19 20 16q2 1.6 4 0l20-16M10 46l15-14m29 14L39 32" fill="none" stroke="#469af4" stroke-width="2.4"/>',
  slack: `<g><rect x="23.5" y="11" width="6.6" height="17.5" rx="3.3" fill="#36c5f0"/><path d="M12.5 25.3a3.3 3.3 0 0 1 6.6 0v3.3h-3.3a3.3 3.3 0 0 1-3.3-3.3Z" fill="#36c5f0"/><rect x="35.5" y="23.5" width="17.5" height="6.6" rx="3.3" fill="#2eb67d"/><path d="M38.7 12.5a3.3 3.3 0 0 1 0 6.6h-3.3v-3.3a3.3 3.3 0 0 1 3.3-3.3Z" fill="#2eb67d"/><rect x="33.9" y="35.5" width="6.6" height="17.5" rx="3.3" fill="#ecb22e"/><path d="M51.5 38.7a3.3 3.3 0 0 1-6.6 0v-3.3h3.3a3.3 3.3 0 0 1 3.3 3.3Z" fill="#ecb22e"/><rect x="11" y="33.9" width="17.5" height="6.6" rx="3.3" fill="#e01e5a"/><path d="M25.3 51.5a3.3 3.3 0 0 1 0-6.6h3.3v3.3a3.3 3.3 0 0 1-3.3 3.3Z" fill="#e01e5a"/></g>`,
  instagram: '<g fill="none" stroke="#fff" stroke-width="3.8"><rect x="12" y="12" width="40" height="40" rx="12"/><circle cx="32" cy="32" r="9.4"/></g><circle cx="44" cy="20.5" r="2.7" fill="#fff"/>',
  linkedin: '<g fill="#fff"><circle cx="16.4" cy="17" r="4.6"/><path d="M12.4 25h8v27h-8zm14 0h7.7v3.7c2.1-3 4.7-4.6 8.7-4.6 7.8 0 9.9 5 9.9 12.6V52h-8.1V38.2c0-4.1-.4-7-4.7-7-4.4 0-5.5 3.2-5.5 7V52h-8Z"/></g>',
  workday: '<path fill="none" stroke="#ffb13e" stroke-width="4" stroke-linecap="round" d="M9 28c7-18 39-18 46 0"/><path fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round" d="m14 29 6 17 7-15 6 15 7-17"/>',
  chase: '<g fill="#fff"><path d="M25 11h17l9 9v3H25Z"/><path d="M53 25v17l-9 9h-3V25Z"/><path d="M39 53H22l-9-9v-3h26Z"/><path d="M11 39V22l9-9h3v26Z"/></g>',
  notes: '<rect x="10" y="9" width="44" height="46" rx="7" fill="#fffdf6"/><path d="M10 16a7 7 0 0 1 7-7h30a7 7 0 0 1 7 7v4H10Z" fill="#ffcf3e"/><path d="M17 29h30M17 37h30M17 45h19" stroke="#c9c2b0" stroke-width="2.2" stroke-linecap="round"/>',
  maps: '<path d="M8 15 23 9l18 6 15-6v40l-15 6-18-6-15 6Z" fill="#f3f1ea"/><path d="M23 9v40m18-34v40" stroke="#d7d3c6" stroke-width="1.6"/><path d="M8 38 23 32l18 7 15-6v8l-15 6-18-7-15 6Z" fill="#9fd88f"/><path d="M14 45c8-9 14-4 21-12s9-10 17-12" fill="none" stroke="#2f80ed" stroke-width="3.4" stroke-linecap="round"/><circle cx="46" cy="20" r="5.2" fill="#ff4d3d"/><circle cx="46" cy="20" r="2" fill="#fff"/>',
  photos: '<g transform="translate(32 32)"><ellipse rx="7" ry="15" cy="-12" fill="#f8b63c"/><ellipse rx="7" ry="15" cy="-12" fill="#f27b3b" transform="rotate(45)"/><ellipse rx="7" ry="15" cy="-12" fill="#e2445c" transform="rotate(90)"/><ellipse rx="7" ry="15" cy="-12" fill="#a95bd5" transform="rotate(135)"/><ellipse rx="7" ry="15" cy="-12" fill="#4a7ef0" transform="rotate(180)"/><ellipse rx="7" ry="15" cy="-12" fill="#3dbbd8" transform="rotate(225)"/><ellipse rx="7" ry="15" cy="-12" fill="#5bc554" transform="rotate(270)"/><ellipse rx="7" ry="15" cy="-12" fill="#c9d93a" transform="rotate(315)"/></g>',
  cloud: '<rect x="10" y="13" width="44" height="16" rx="5" fill="#d9ecff" opacity=".92"/><rect x="10" y="34" width="44" height="16" rx="5" fill="#9cc8f7" opacity=".88"/><circle cx="18" cy="21" r="2.6" fill="#179b63"/><circle cx="18" cy="42" r="2.6" fill="#179b63"/><path d="M27 21h19M27 42h15" stroke="#18304d" stroke-width="2.6" stroke-linecap="round"/>',
  safari: '<circle cx="32" cy="32" r="25" fill="url(#sfGrad)"/><defs><linearGradient id="sfGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#33b6ff"/><stop offset="100%" stop-color="#0b6ee8"/></linearGradient></defs><circle cx="32" cy="32" r="21" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="1.8" stroke-dasharray="1.4 3.8"/><polygon points="45,19 35.5,35.5 28.5,28.5" fill="#ff4b42"/><polygon points="19,45 28.5,28.5 35.5,35.5" fill="#fff"/>',
  alarms: '<circle cx="32" cy="32" r="25" fill="#fff"/><circle cx="32" cy="32" r="21.5" fill="none" stroke="#2c2c2e" stroke-width="2" stroke-dasharray="1.4 5.3"/><path d="M32 19v13l8.5 5" fill="none" stroke="#1c1c1e" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M32 32v14" stroke="#ff9500" stroke-width="2" stroke-linecap="round"/><circle cx="32" cy="32" r="2.6" fill="#ff9500"/>',
  video: '<rect x="10" y="18" width="29" height="28" rx="7" fill="#fff"/><path d="m42 26 12-7v26l-12-7Z" fill="#fff"/>',
  camera: '<path d="M12 22h8l4-5h16l4 5h8a4 4 0 0 1 4 4v21a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4V26a4 4 0 0 1 4-4Z" fill="#2c2e35"/><circle cx="32" cy="36" r="10.5" fill="#14161b" stroke="#aeb4c0" stroke-width="2.6"/><circle cx="32" cy="36" r="5" fill="#3a6ea5"/><circle cx="46" cy="28" r="2.2" fill="#ffd60a"/>',
  reeftok: '<path d="M36 13v24.5a8.5 8.5 0 1 1-6.5-8.2" fill="none" stroke="#25f4ee" stroke-width="5.2" stroke-linecap="round" transform="translate(-1.8 -1)"/><path d="M36 13c1.8 6.4 6.2 10.2 12.5 10.8" fill="none" stroke="#fe2c55" stroke-width="5.2" stroke-linecap="round" transform="translate(1.6 1)"/><path d="M36 13v24.5a8.5 8.5 0 1 1-6.5-8.2M36 13c1.8 6.4 6.2 10.2 12.5 10.8" fill="none" stroke="#fff" stroke-width="4.6" stroke-linecap="round"/>',
};

const symbols = {
  film: '<rect x="2" y="5" width="20" height="14" rx="1"/><path d="M5 5v14m14-14v14M2 9h3m-3 6h3m14-6h3m-3 6h3"/>',
  heart: '<path d="M12 21 4 13C-2 6 7-1 12 7c5-8 14-1 8 6Z"/>',
  comment: '<path d="M20 11a8 8 0 0 1-8 8H7l-4 2 1-5a8 8 0 1 1 16-5Z"/>',
  bookmark: '<path d="M6 3h12v18l-6-4-6 4Z"/>',
  moon: '<path d="M19 16A9 9 0 0 1 8 4a9 9 0 1 0 11 12Z"/>',
  back: '<path d="m14.5 4-8 8 8 8"/>',
  more: '<g fill="currentColor" stroke="none"><circle cx="4" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="20" cy="12" r="1.8"/></g>',
  video: '<rect x="2" y="5.3" width="13.5" height="13.4" rx="3.3"/><path d="m15.5 10 6-3.4v10.8l-6-3.4"/>',
  voice: '<circle cx="12" cy="12" r="9.2"/><path d="M9 10.1c1.2 1 1.2 2.8 0 3.8m2.9-6.2c2.9 2.3 2.9 6.3 0 8.6"/>',
  smile: '<circle cx="12" cy="12" r="9.2"/><path d="M7.8 14a4.7 4.7 0 0 0 8.4 0"/><g fill="currentColor" stroke="none"><circle cx="8.6" cy="9.1" r="1"/><circle cx="15.4" cy="9.1" r="1"/></g>',
  plus: '<circle cx="12" cy="12" r="9.2"/><path d="M12 7.7v8.6m-4.3-4.3h8.6"/>',
  check: '<path d="m4.5 12.4 4.6 4.6L19.5 6.7"/>',
  transfer: '<path d="M3 8h16m-4-4 4 4-4 4M21 16H5m4-4-4 4 4 4"/>',
  bolt: '<path d="M14.8 2 5.5 13.1h6.1L9.5 22l9.2-12h-6Z" fill="currentColor" stroke="none"/>',
  pin: '<path d="M19 9c0 5.7-7 12.3-7 12.3S5 14.7 5 9a7 7 0 1 1 14 0Z"/><circle cx="12" cy="9" r="2.3"/>',
  note: '<rect x="4" y="2.8" width="16" height="18.4" rx="3"/><path d="M4 7.8h16m-12 5h8m-8 3.5h5"/>',
  music: '<path d="M9 17V6l11-2v11M9 8l11-2"/><ellipse cx="6" cy="17.5" rx="3" ry="2"/><ellipse cx="17" cy="15.5" rx="3" ry="2"/>',
  send: '<path d="M12 19V5m-6 6 6-6 6 6"/>',
  compose: '<path d="M4 20h4L19 9l-4-4L4 16Z"/><path d="m13.5 6.5 4 4"/>',
  search: '<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5"/>',
  next: '<path d="m9.5 4 8 8-8 8"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.6 2H4.4Z"/><path d="M10 20.5a2.2 2.2 0 0 0 4 0"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.4"/><path d="M8.2 10.5V8a3.8 3.8 0 0 1 7.6 0v2.5"/><circle cx="12" cy="15.4" r="1.1" fill="currentColor" stroke="none"/>',
  clock: '<circle cx="12" cy="12" r="8.6"/><path d="M12 7.4V12l3.2 2"/>',
  down: '<path d="m5 9 7 7 7-7"/>',
  card: '<rect x="2.6" y="5.4" width="18.8" height="13.2" rx="2.6"/><path d="M2.6 9.6h18.8M6 15h4"/>',
  shield: '<path d="M12 2.8 19.4 6v5.6c0 4.6-3.2 8.2-7.4 9.6-4.2-1.4-7.4-5-7.4-9.6V6Z"/><path d="m8.6 12 2.3 2.3 4.6-4.8"/>',
  code: '<path d="m8.5 7-5 5 5 5m7-10 5 5-5 5M13.6 4.6l-3.2 14.8"/>',
  pen: '<path d="M4 20l1.2-4.6L16.4 4.2a2 2 0 0 1 2.8 0l.6.6a2 2 0 0 1 0 2.8L8.6 18.8Z"/><path d="m14.6 6 3.4 3.4"/>',
};

export function uiIcon(name) {
  return `<svg class="ch-symbol" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${symbols[name] || ''}</svg>`;
}

export function appIcon(name, day = 21) {
  const calendar = `<rect width="64" height="64" rx="13" fill="#fff"/><rect width="64" height="18" fill="#f44e49"/><path d="M14 8h36" stroke="#fff" opacity=".8" stroke-width="2" stroke-dasharray="2 3"/><text x="32" y="51" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="420" font-size="36" fill="#202128">${Number(day) || 1}</text>`;
  return `<svg class="ch-app-mark" viewBox="0 0 64 64" aria-hidden="true" focusable="false">${name === 'calendar' ? calendar : appMarks[name] || ''}</svg>`;
}

// Small illustrated contact photos remain distinct at 34px and when viewed without color.
const portraits = {
  Danny: '<circle cx="31" cy="11" r="4.6" fill="#ffe3aa"/><path d="m-2 26 12-8 11 4 11-8 13 6v22H-2Z" fill="#425669"/><path d="m5 32 5-2 5-7h12l5 7 6 2v4H4Z" fill="#efbc83"/><path d="m13 29 3-4h9l3 4Z" fill="#475562"/><g fill="#2c3946"><circle cx="11" cy="35" r="3"/><circle cx="31" cy="35" r="3"/></g>',
  老妈: '<path d="M9 43c8-13 10-20 15-33" stroke="#476847" stroke-width="2" fill="none"/><path d="M13 33Q2 33 4 23q11-1 12 8m1-3q1-11 14-10-2 9-14 10" fill="#557957"/><g fill="#a64c56"><ellipse cx="21.5" cy="11" rx="4.5" ry="7"/><ellipse cx="27" cy="16" rx="7" ry="4.5" transform="rotate(-24 27 16)"/><ellipse cx="23" cy="20" rx="5" ry="6"/><ellipse cx="16" cy="16" rx="6" ry="5"/></g><circle cx="21.5" cy="15.8" r="3" fill="#ffd891"/>',
  老陈头: '<path d="M5 34h33" stroke="#907256" stroke-width="2"/><path d="M9 23 3 17l2-2 10 5m14-1q11-5 9 2t-8 5" fill="none" stroke="#814822" stroke-width="3.4"/><path d="M10 23q1-7 12-7t11 7q2 10-11 10T10 23Z" fill="#a75f37"/><path d="M13 18q8-8 16 0Z" fill="#784729"/><circle cx="21" cy="12.5" r="2.2" fill="#79452b"/><path d="M15 23q1-3 4-3" stroke="#e0aa7c" fill="none"/>',
  周叔: '<g transform="rotate(-25 21 21)"><path d="M8 21C16 7 28 12 33 20c-7 10-18 13-25 1Z" fill="#f8edc7"/><path d="m11 21-8-6v13Z" fill="#d89962"/><path d="M19 15q5-3 8 0l-2 5-7 2Z" fill="#d37848"/><circle cx="29" cy="19" r="1.3" fill="#264d4a"/></g><path d="M4 31q6 2 10 0m13-22q5 2 10 0" fill="none" stroke="#b4dccd"/>',
  Zoey: '<path d="m6 15 9-1 3-4h9l3 4 6 1v17H6Z" fill="#303b53"/><path d="M6 18h30v4H6Z" fill="#6a8194"/><circle cx="22" cy="23" r="8" fill="#d1d1c7"/><circle cx="22" cy="23" r="5.7" fill="#3b526b"/><circle cx="24" cy="21" r="2" fill="#9fc3cc"/><path d="M9 16h5" stroke="#fff3d2" stroke-width="2"/>',
  Justin: '<circle cx="30" cy="12" r="5" fill="#f1dcb4"/><path d="m-3 32 14-15 9 6 9-9 16 16v14H-3Z" fill="#5f8094"/><path d="m-2 34 17-9 7 3 11-9 12 8v17H-2Z" fill="#314d61"/><path d="m14 43 10-9-4-1 8-6-3 6 4 1-8 9Z" fill="#b4cdd4"/>',
  阿杰: '<rect x="7" y="12" width="28" height="18" rx="3" fill="#273247"/><rect x="10" y="15" width="22" height="12" rx="1.5" fill="#7fc4ff" opacity=".82"/><path d="m14 21 3 2.5-3 2.5m6 0h5" stroke="#182235" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M4 32h34l-3 4H7Z" fill="#cbd5e4"/>',
  'Mark Lin': '<circle cx="21" cy="13.5" r="6" fill="#eef3f8"/><path d="M7 39c1.5-9 7-13 14-13s12.5 4 14 13Z" fill="#36485e"/><path d="m19.2 26 1.8 9 1.8-9-1.8-2Z" fill="#b85a52"/>',
  'Mark Miller': '<circle cx="21" cy="13.5" r="6" fill="#eef3f8"/><path d="M7 39c1.5-9 7-13 14-13s12.5 4 14 13Z" fill="#36485e"/><path d="m19.2 26 1.8 9 1.8-9-1.8-2Z" fill="#b85a52"/>',
};

// Two hard light planes, an ink contour and a distinctive silhouette at contact size.
const portraitStudies = {
  Sora: ['#9b6355','#f0b37f','M8 26 9 11l8-7 12 2 6 7 2 18-7-5-2-14-12 4-3 13Z'],
  '老 Ray': ['#53615e','#cfa777','M5 16l6-3 2-7 15-2 5 9 6 3-17 2Z'],
  '烧腊陈叔': ['#854b39','#d9a077','M8 14l5-9 17 1 5 10-10-3-14 3Z'],
  'Victor Hale': ['#525368','#dbad91','M9 18l2-10 7-5 13 2 4 8-6-2-7-3-10 10Z'],
  'Marcus Cole': ['#5d636a','#b38265','M10 15l3-8 10-3 8 3 3 7-11-3Z'],
  'Tony Lin': ['#536d6a','#e9af83','M8 17 9 9l7-3 1-4 14 5 4 9-12-4-10 4Z'],
  '老臧': ['#75634d','#d6a684','M8 16l4-9 11-2 10 5 1 6-10-4-12 4Z'],
  Kevin: ['#465d71','#e5b18d','M9 19V9l14-6 10 5 1 7-12-4-9 6Z'],
  Oliver: ['#715d55','#dca989','M8 17l3-8 5 1 4-7 9 2 5 9-14-2-8 5Z'],
  'Clara Vance': ['#696663','#d3a37d','M6 34 8 11l10-7 13 3 4 8 1 15-7-5-2-13-11 1-3 17Z'],
  'Prof. Hal': ['#655e54','#e4bc98','M9 17l1-7 6-5 8-1 9 5 1 7-8-6-12 3Z'],
  Kurt: ['#5b6569','#ca9270','M6 13l8-9h14l5 9 5 3-19-2Z'],
  Evelyn: ['#81745f','#f0bd8b','M4 15l8-3 2-7 14-1 4 8 8 4-23 2Z'],
  '房东吴太': ['#65596c','#dca382','M8 24l-2-9 3-7 9-5 12 2 6 8-2 12-7-13-12 2Z'],
};
for (const [name,[coat,skin,hair]] of Object.entries(portraitStudies)) {
  portraits[name] = `<rect width="42" height="42" fill="#17202e"/><path d="m0 31 16-16 26-8v35H0Z" fill="#35404b"/><path d="m1 42 5-8 11-7 10-1 12 9 3 7" fill="${coat}"/><path d="m11 13 12-5 9 9-2 10-8 6-8-6Z" fill="${skin}"/><path d="m23 11 8 5-1 11-8 6-2-7 5-4Z" fill="#9a6452"/><path d="${hair}" fill="#312d31"/><path d="m13 18 6-1m5 0 5 1m-8 1-2 5 4 1m-6 3 8-1" fill="none" stroke="#302b31" stroke-width="1.1"/>`;
}
const AVATAR_SHARED_CSS = `
.ch-msg-avatar{display:inline-grid;place-items:center;flex:none;width:29px;height:29px;overflow:hidden;border-radius:50%;background:linear-gradient(150deg,var(--avatar-light,#a8adbe),var(--avatar-dark,#697990));color:#fff;box-shadow:inset 0 0 0 1px #00000014;font:650 13px/1 -apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif}
.ch-msg-avatar svg{display:block;width:100%;height:100%}
[data-who="Danny"]{--avatar-light:#c79778;--avatar-dark:#835e66}
[data-who="老妈"]{--avatar-light:#d0b6a1;--avatar-dark:#b09372}
[data-who="老陈头"]{--avatar-light:#e0c59a;--avatar-dark:#b89a73}
[data-who="周叔"]{--avatar-light:#6caa98;--avatar-dark:#40736f}
[data-who="Zoey"]{--avatar-light:#d2b7c6;--avatar-dark:#9189a6}
[data-who="Justin"]{--avatar-light:#9fbdcc;--avatar-dark:#648392}
[data-who="阿杰"]{--avatar-light:#8c98c4;--avatar-dark:#56628f}
[data-who="Mark Lin"],[data-who="Mark Miller"]{--avatar-light:#93a6bc;--avatar-dark:#56697f}
`;

export function ensureContactAvatarStyles(doc = globalThis.document) {
  if (!doc?.head || doc.getElementById('rlContactAvatarStyles')) return;
  const style = doc.createElement('style');
  style.id = 'rlContactAvatarStyles';
  style.textContent = AVATAR_SHARED_CSS;
  doc.head.appendChild(style);
}

function resolvePortraitKey(who) {
  if (who === 'Victor' || who === 'Marcus') return who === 'Victor' ? 'Victor Hale' : 'Marcus Cole';
  if (who === '妈') return '老妈';
  if (who === '老爸' || who === '爸') return '老陈头';
  return who;
}

export function hasPortrait(who) {
  return Object.hasOwn(portraits, resolvePortraitKey(who));
}

export function contactAvatar(who, extraClass = '') {
  const mapped = resolvePortraitKey(who);
  const known = Object.hasOwn(portraits, mapped);
  const art = known ? portraits[mapped] : '<circle cx="21" cy="15" r="7" fill="#fff"/><path d="M6 39a15 15 0 0 1 30 0" fill="#fff"/>';
  const cls = ('ch-msg-avatar' + (extraClass ? ' ' + extraClass : '')).trim();
  return `<span class="${cls}" data-who="${known ? mapped : 'contact'}" aria-hidden="true"><svg viewBox="0 0 42 42" focusable="false">${art}</svg></span>`;
}

export function paAppTile(id, badge = '', { day = 11 } = {}) {
  const clsKey = ({ list: 'messages', wallet: 'chase', cloud: 'cloudops', phone: 'keypad' }[id] || id);
  const glyphKey = ({ list: 'messages', wallet: 'chase', cloudops: 'cloud', phone: 'keypad' }[id] || id);
  return `<span class="pa-icon pa-i-${clsKey} ch-icon ${id}">${appIcon(glyphKey, day)}${badge ? `<b style="z-index:2">${badge}</b>` : ''}</span>`;
}

export function renderCanonicalHomeMarkup({
  wallpaper = 'assets/backdrops/ch1_alhambra_balcony_sunset.jpg',
  bankAmount = '$4,820.00',
  bankSub = '',
  bankLow = false,
  bankAction = 'noop-widget-chase',
  noteTitle = '随身备忘',
  notePreview = '',
  dateLine = '2 月 11 日 星期三',
  noteAction = 'noop-widget-notes',
  gridHtml = '',
  dockApps = [['messages', '信息'], ['safari', 'Safari'], ['notes', '备忘录'], ['chase', 'Chase']],
  dockActionFor = (id) => `noop-dock-${id}`,
  badges = {},
  day = 11,
  bannerHtml = '',
} = {}) {
  const dockHtml = dockApps
    .map(([id, label]) => `<button type="button" class="sl-hotspot-active pa-dock-btn" data-ch1="${dockActionFor(id)}" aria-label="${label}">${paAppTile(id, badges[`dock_${id}`] || '', { day })}</button>`)
    .join('');
  return `<section class="pa-home" style="background-image:linear-gradient(170deg,#080b1840,#0b10235c 62%,#090c1688),url('${wallpaper}')">
    ${bannerHtml}
    <div class="pa-home-scroll">
      <div class="pa-widgets">
        <button type="button" class="sl-hotspot-active pa-bank-widget${bankLow ? ' is-low' : ''}" data-ch1="${bankAction}">
          <span class="pa-w-head"><i class="pa-w-mark">${appIcon('chase')}</i><b>CHASE · 4092</b></span>
          <small>Available balance</small>
          <strong>${bankAmount}</strong>
          ${bankSub ? `<em>${bankSub}</em>` : ''}
        </button>
        <button type="button" class="sl-hotspot-active pa-note-widget" data-ch1="${noteAction}">
          <span class="pa-w-head"><b>备忘录 · 置顶</b></span>
          <strong>${noteTitle}</strong>
          ${notePreview ? `<em>${notePreview}</em>` : ''}
          <small class="ch-date">${dateLine}</small>
        </button>
      </div>
      <div class="pa-grid">${gridHtml}</div>
      <nav class="ps-pages" aria-hidden="true"><button type="button" aria-pressed="true" disabled></button><button type="button" aria-pressed="false" disabled></button></nav>
    </div>
    <nav class="pa-dock" aria-label="常用 App">${dockHtml}</nav>
  </section>`;
}

export function flashNativeCue(ui, customSelector = '') {
  const root = ui?.screen;
  if (!root) return;
  const sel = customSelector || '[data-screenlife-next], .ch-cue-target, .ch-app-cue';
  const targets = [...root.querySelectorAll(sel)];
  for (const el of targets) {
    const vis = el.classList?.contains('ch-app') ? (el.querySelector('.pa-icon, .ch-icon') || el) : el;
    vis.classList.remove('ch-nudge-flash');
    void vis.offsetWidth;
    vis.classList.add('ch-nudge-flash');
    el.scrollIntoView?.({ block: 'nearest' });
    setTimeout(() => vis.classList.remove('ch-nudge-flash'), 720);
  }
}
