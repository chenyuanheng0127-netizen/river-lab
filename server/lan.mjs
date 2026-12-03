// LAN room server: authoritative game on the host machine, real-time updates over SSE,
// actions over POST. Each client only ever receives its own hole cards (plus legal showdowns).
//
// Start standalone:  node server/lan.mjs [--port 8082]
// Or from the local app server (server/local-server.mjs) via createLanRoom().

import http from 'node:http';
import dgram from 'node:dgram';
import { randomBytes, randomInt } from 'node:crypto';
import { networkInterfaces } from 'node:os';
import { readFile, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { createGame, startHand, act, legalActions, botAction, migrateGame, PROFILES } from '../web/core/table.mjs';
import { resolveStyle } from '../web/core/personalities.mjs';
import { thinkingPlan, humanTempo } from '../web/core/sizing.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'web');
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.gif': 'image/gif', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.json': 'application/json' };
const SEATS = 8;
const COLORS = ['#e9c982', '#8fd0b0', '#93bdf0', '#f0a08f', '#c3a6ea', '#e8b56c', '#7fc8d6', '#e793b8'];

/** UDP port on which open rooms announce themselves to the local network (the room itself speaks TCP). */
export const DISCOVERY_PORT = 8082;
const BEACON = 'river-lab';
const cleanName = value => typeof value === 'string' ? value.replace(/[\x00-\x1f<>]/g, '').trim().slice(0, 14) : '';

const interfaces = () => Object.entries(networkInterfaces())
  .filter(([name]) => !/^(utun|tun|tap|lo|awdl|llw|bridge|vmnet|veth|docker|vnic|vboxnet)/i.test(name))
  .sort(([a], [b]) => (a === 'en0' ? -1 : b === 'en0' ? 1 : a.localeCompare(b)))
  .flatMap(([, list]) => list || [])
  .filter(a => a.family === 'IPv4' && !a.internal && !/^(169\.254\.|198\.1[89]\.)/.test(a.address));
const quad = ip => ip.split('.').reduce((n, part) => n * 256 + Number(part), 0);
const dotted = n => [24, 16, 8, 0].map(shift => (n >>> shift) & 255).join('.');

export function lanAddresses() {
  return interfaces().map(a => a.address);
}

/** The broadcast address of every local network this machine is on. */
export function lanBroadcasts(list = interfaces()) {
  return [...new Set(list.map(a => dotted((quad(a.address) | ~quad(a.netmask)) >>> 0)))];
}

/** Is this peer on one of this machine's own networks? Loopback is not: a tunnel that forwards strangers arrives from there. */
export function isLanPeer(address, list = interfaces()) {
  const ip = String(address || '').replace(/^::ffff:/i, '');
  if (!/^\d{1,3}(\.\d{1,3}){3}$/.test(ip)) return false;
  return list.some(a => ((quad(ip) ^ quad(a.address)) & quad(a.netmask)) === 0);
}

/** Listen for the rooms that other machines announce on the local network. */
export async function createDiscovery({ port = DISCOVERY_PORT, ttl = 5000, accept = isLanPeer } = {}) {
  const found = new Map();
  let closing = null;
  const whole = (v, lo, hi, fallback) => Number.isInteger(v) && v >= lo && v <= hi ? v : fallback;
  const socket = dgram.createSocket({ type: 'udp4', reuseAddr: true });
  socket.on('message', (data, from) => {
    // anything on the network can send here: take nothing on trust, and never an address out of the payload
    if (data.length > 600 || !accept(from.address)) return;
    let m;
    try { m = JSON.parse(data.toString('utf8')); } catch { return; }
    if (!m || m.app !== BEACON || m.v !== 1 || typeof m.id !== 'string' || !/^[0-9a-f]{6,32}$/.test(m.id)) return;
    const key = `${from.address} ${m.id}`;
    if (m.bye === true) { found.delete(key); return; }
    if (!whole(m.port, 1, 65535, 0) || (found.size >= 50 && !found.has(key))) return;
    found.set(key, {
      id: m.id, address: from.address, port: m.port, name: cleanName(m.name) || '房主',
      players: whole(m.players, 1, SEATS, 1), hand: whole(m.hand, 0, 1e9, 0), bigBlind: whole(m.bb, 1, 1e9, 0), open: m.open === true, seen: Date.now(),
    });
  });
  await new Promise((resolve, reject) => {
    socket.once('error', reject);
    socket.bind(port, () => { socket.off('error', reject); socket.on('error', () => {}); resolve(); });
  });
  return {
    port: socket.address().port,
    rooms() {
      const now = Date.now();
      for (const [key, r] of found) if (now - r.seen > ttl) found.delete(key);
      return [...found.values()].map(({ seen, ...r }) => ({ ...r, url: `http://${r.address}:${r.port}/join` }));
    },
    close() { return closing ||= new Promise(resolve => socket.close(() => resolve())); },
  };
}

/** Per-member view: rotate so the member sits at seat 0, hide everything private. */
export function viewFor(room, member, urls, publicInfo) {
  const g = room.game, me = member.seat;
  // A member who has not been dealt in yet (or has left) must not see the cards of the bot playing that seat.
  const seated = member.active && room.members.get(member.token) === member;
  const rot = s => s < 0 ? s : (s - me + SEATS) % SEATS;
  const rotate = values => values ? Array.from({ length: SEATS }, (_, i) => values[(me + i) % SEATS]) : [];
  const showdown = g.street === 'complete' && g.result?.showdown;
  const players = rotate(g.players.map((p, s) => ({
    name: p.name, stack: p.stack, bet: p.bet, total: p.total, folded: p.folded, allIn: p.allIn, lastAction: p.lastAction,
    human: !!p.human, profile: { color: p.profile?.color || p.color || '#9fb8a8' },
    hole: (s === me && seated) || (showdown && !p.folded) ? [...(p.hole || [])] : [],
  })));
  const decisions = (seated ? g.heroDecisions || [] : []).filter(d => d.heroSeat === me).map(({ opponents, ...d }) => ({
    ...d, heroSeat: 0, button: rot(d.button), pendingAfterHero: (d.pendingAfterHero || []).map(rot),
    opponents: (opponents || []).map(o => ({ ...o, seat: rot(o.seat) })),
  }));
  const result = g.result ? {
    ...g.result,
    heroNet: seated ? g.players[me].stack - g.startingStacks[me] : 0, heroFinalStack: g.players[me].stack,
    startingStacks: rotate(g.result.startingStacks),
    winners: g.result.winners.map(w => ({ ...w, seat: rot(w.seat) })),
    pots: (g.result.pots || []).map(p => ({ ...p, eligible: p.eligible.map(rot), winners: p.winners.map(rot) })),
    evaluations: (g.result.evaluations || []).map(e => ({ ...e, seat: rot(e.seat) })),
    runs: g.result.runs ? g.result.runs.map(r => ({ ...r, pots: r.pots.map(p => ({ ...p, eligible: p.eligible.map(rot), winners: p.winners.map(rot) })), evaluations: r.evaluations.map(e => ({ ...e, seat: rot(e.seat) })), winners: r.winners.map(w => ({ ...w, seat: rot(w.seat) })) })) : null,
  } : null;
  if (result) result.summary = g.result.winners.map(w => `${w.name} 赢得 ${w.amount}`).join('；') + `。你本局${result.heroNet >= 0 ? '净赢' : '净输'} ${Math.abs(result.heroNet)} 筹码。`;
  const game = {
    multiplayer: true, version: 2, handNo: g.handNo, street: g.street, board: [...g.board], pot: g.pot, currentBet: g.currentBet, minRaise: g.minRaise,
    smallBlind: g.smallBlind, bigBlind: g.bigBlind, straddle: g.straddle || 0, chipUnit: g.chipUnit, button: rot(g.button),
    smallBlindSeat: rot(g.smallBlindSeat), bigBlindSeat: rot(g.bigBlindSeat), straddleSeat: rot(g.straddleSeat ?? -1),
    actor: rot(g.actor), pending: (g.pending || []).map(rot), actedAt: rotate(g.actedAt), players,
    startingStacks: rotate(g.startingStacks), heroDecisions: decisions,
    history: g.history.map(h => ({ ...h, seat: rot(h.seat), ...(Number.isInteger(h.from) ? { from: rot(h.from) } : {}) })),
    stats: rotate(g.stats), tableLevel: 'normal', squidMode: false, result,
  };
  const now = Date.now();
  const members = [...room.members.values()];
  return {
    revision: room.revision, gameRevision: room.gameRevision, roomId: room.code, code: member.host ? room.code : undefined, urls: member.host ? urls : undefined, public: member.host ? publicInfo : undefined, host: !!member.host, mySeat: me,
    game,
    humans: rotate(Array.from({ length: SEATS }, (_, s) => members.some(m => m.seat === s && m.active))),
    connected: rotate(Array.from({ length: SEATS }, (_, s) => { const m = members.find(x => x.seat === s && x.active); return m ? m.streams > 0 || now - m.seen < 20000 : null; })),
    timer: room.turn && g.actor === room.turn.seat ? { seat: rot(room.turn.seat), deadline: room.turn.deadline, total: room.turn.total } : null,
    thinking: room.thinking ? { seat: rot(room.thinking.seat), label: room.thinking.label } : null,
    members: members.map(m => ({ seat: rot(m.seat), name: m.name, color: m.color, host: !!m.host, active: m.active, online: m.streams > 0 || now - m.seen < 20000, net: m.active ? g.players[m.seat].stack - m.buyIn : 0, me: m === member })),
    settings: { ...room.settings },
    chat: room.chat.slice(-40),
    canNext: member.host && (g.street === 'complete' || g.handNo === 0),
    pendingJoin: !member.active,
  };
}

// name: what the host is called at the table. announce: false, or { port, targets, interval } to broadcast the room to the local network.
// settings.lanJoin: people on the host's own network may sit down without the room code. isLocal: who counts as "on the network".
export async function createLanRoom({ port = 8082, host = '0.0.0.0', settings = {}, name, announce = false, isLocal = isLanPeer, onTogglePublic = null, log = () => {} } = {}) {
  const hostName = cleanName(name) || '房主';
  const joinHtml = await readFile(path.join(ROOT, 'join.html'), 'utf8');
  const code = Array.from({ length: 6 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[randomInt(32)]).join('');
  const token = () => randomBytes(24).toString('hex');
  const room = {
    code, revision: 0, gameRevision: 0, members: new Map(), chat: [], thinking: null, turn: null,
    settings: { smallBlind: 10, bigBlind: 20, startStack: 2000, turnSeconds: 30, bots: true, autoNext: 6, lanJoin: false, ...settings },
    game: createGame({ rng: () => randomInt(0x100000000) / 0x100000000, heroName: hostName }),
  };
  const g = room.game;
  g.multiplayer = true; g.customBlinds = true; g.sessionKey = `lan-${code}`;
  g.humanize = true;
  applySettings();

  function applySettings() {
    g.smallBlind = room.settings.smallBlind; g.bigBlind = room.settings.bigBlind; g.straddle = 0; g.minRaise = g.bigBlind;
    g.rebuyStack = room.settings.startStack;
    if (g.handNo === 0) {
      for (const p of g.players) p.stack = room.settings.startStack;
      for (const m of room.members.values()) if (m.active) m.buyIn = room.settings.startStack;
    }
  }

  const ownerToken = token();
  const owner = { token: ownerToken, seat: 0, name: hostName, color: COLORS[0], host: true, active: true, seen: Date.now(), streams: 0, buyIn: room.settings.startStack, timeouts: 0 };
  room.members.set(ownerToken, owner);
  g.players[0].name = owner.name; g.players[0].human = true; g.players[0].profile = { name: owner.name, color: owner.color };

  const streams = new Set();
  let actual = port;
  let publicInfo = { enabled: false, state: 'off', url: '', error: '' };
  let shout = () => Promise.resolve();
  const currentUrls = () => lanAddresses().map(ip => `http://${ip}:${actual}/join?code=${code}`);
  function bump() {
    room.revision++;
    for (const s of streams) send(s);
  }
  function send(s) {
    if (room.members.get(s.member.token) !== s.member) { closeStream(s); return; }
    try { s.res.write(`event: state\ndata: ${JSON.stringify(viewFor(room, s.member, s.member.host ? currentUrls() : undefined, s.member.host ? publicInfo : undefined))}\n\n`); } catch { /* closed */ }
  }
  function closeStream(s) { try { s.res.end(); } catch { /* */ } streams.delete(s); }
  function dropMember(target) {
    room.members.delete(target.token);
    for (const s of [...streams]) if (s.member === target) closeStream(s);
    if (g.street === 'complete' || g.handNo === 0) freeSeat(target.seat);
    // leaving on your own turn should not freeze the table
    if (room.turn?.member === target) room.turn.deadline = Date.now();
    pushChat({ at: Date.now(), system: true, text: `${target.name} 离开了房间` });
  }
  function pushChat(entry) {
    room.chat.push(entry);
    if (room.chat.length > 120) room.chat.splice(0, room.chat.length - 120);
  }

  // ---------------------------------------------------------------- seating
  function seatHuman(member) {
    // Between hands the human replaces the bot in their seat with a fresh buy-in.
    const p = g.players[member.seat];
    Object.assign(p, { name: member.name, human: true, profile: { name: member.name, color: member.color }, stack: room.settings.startStack, tilt: 0, rebuys: 0 });
    member.active = true; member.buyIn = room.settings.startStack; member.rebuysSeen = 0;
    g.stats[member.seat] = undefined;
  }
  function freeSeat(seat) {
    const template = PROFILES[(seat - 1 + PROFILES.length) % PROFILES.length];
    const p = g.players[seat];
    Object.assign(p, { name: template.name, human: false, profile: JSON.parse(JSON.stringify(template)), stack: room.settings.startStack, tilt: 0 });
    g.stats[seat] = undefined;
  }

  // ---------------------------------------------------------------- hand flow
  let autoTimer = null;
  function nextHand() {
    if (g.handNo && g.street !== 'complete') return false;
    clearTimeout(autoTimer);
    applySettings();
    for (const m of room.members.values()) if (!m.active && m.seat >= 0) seatHuman(m);
    // seats whose human left or was asked to leave go back to a bot
    for (let s = 1; s < SEATS; s++) if (g.players[s].human && ![...room.members.values()].some(m => m.active && m.seat === s)) freeSeat(s);
    migrateGame(g);
    startHand(g);
    room.thinking = null;
    for (const m of room.members.values()) {
      if (!m.active) continue;
      const rebuys = g.players[m.seat].rebuys || 0;
      if (rebuys > (m.rebuysSeen || 0)) { m.buyIn += (rebuys - (m.rebuysSeen || 0)) * (g.rebuyStack || room.settings.startStack); m.rebuysSeen = rebuys; }
    }
    afterChange();
    shout();
    return true;
  }

  function afterChange() {
    room.gameRevision++;
    room.turn = null;
    if (g.street === 'complete') {
      room.thinking = null;
      if (room.settings.autoNext > 0 && g.handNo > 0) { clearTimeout(autoTimer); autoTimer = setTimeout(nextHand, room.settings.autoNext * 1000 + 2500); }
    } else if (g.actor >= 0) {
      const member = [...room.members.values()].find(m => m.active && m.seat === g.actor);
      if (member) {
        const online = member.streams > 0 || Date.now() - member.seen < 20000;
        const total = (online && member.timeouts < 2 ? room.settings.turnSeconds : 4) * 1000;
        room.turn = { seat: g.actor, deadline: Date.now() + total, total, member };
      } else scheduleBot();
    }
    bump();
  }

  let botTimer = null;
  function scheduleBot() {
    clearTimeout(botTimer);
    const seat = g.actor, handNo = g.handNo, len = g.history.length;
    const legal = legalActions(g);
    let decided;
    try { decided = botAction(g); } catch { decided = { type: legal.canCheck ? 'check' : 'fold' }; }
    const plan = thinkingPlan(g, legal);
    const style = resolveStyle(g.players[seat].profile);
    const delay = Math.max(350, plan.delayMs * (style.tempo || 1) * 0.8 * humanTempo(g, legal, decided) * (0.85 + Math.random() * 0.35));
    room.thinking = { seat, label: plan.stages[0].label };
    botTimer = setTimeout(() => {
      if (g.actor !== seat || g.handNo !== handNo || g.history.length !== len || g.street === 'complete') return;
      try { act(g, decided.type, decided.amount); }
      catch { const L = legalActions(g); act(g, L.canCheck ? 'check' : 'fold'); }
      room.thinking = null;
      afterChange();
    }, delay);
  }

  // turn timer (started after listen succeeds)
  let ticker = null;
  const tick = () => {
    if (!room.turn || g.street === 'complete') return;
    if (Date.now() < room.turn.deadline || g.actor !== room.turn.seat) return;
    const m = room.turn.member;
    m.timeouts = (m.timeouts || 0) + 1;
    const L = legalActions(g);
    act(g, L.canCheck ? 'check' : 'fold', undefined, { recordDecision: true });
    pushChat({ at: Date.now(), system: true, text: `${m.name} 超时，自动 ${L.canCheck ? 'check' : 'fold'}` });
    afterChange();
  };

  // ---------------------------------------------------------------- HTTP
  const reply = (res, status, data) => { res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' }); res.end(JSON.stringify(data)); };
  const attempts = new Map();
  const memberOf = req => {
    const auth = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
    const url = new URL(req.url, 'http://x');
    return room.members.get(auth || url.searchParams.get('token') || '');
  };

  async function serveStatic(res, pathname) {
    let rel = pathname === '/' || pathname === '/room' ? '/index.html' : pathname;
    const file = path.join(ROOT, path.normalize(rel).replace(/^(\.\.[/\\])+/, ''));
    if (!file.startsWith(ROOT)) return reply(res, 403, { error: 'forbidden' });
    try {
      const info = await stat(file);
      if (!info.isFile()) throw new Error();
      const body = await readFile(file);
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff' });
      res.end(body);
    } catch { reply(res, 404, { error: '没有这个文件' }); }
  }

  async function readJson(req) {
    let size = 0; const chunks = [];
    for await (const chunk of req) { size += chunk.length; if (size > 8192) throw Object.assign(new Error('too large'), { status: 413 }); chunks.push(chunk); }
    return chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {};
  }

  const isDirectLan = req => !req.headers['cf-connecting-ip'] && !req.headers['x-forwarded-for'] && !req.headers['x-real-ip'] && isLocal(req.socket.remoteAddress || '');

  const server = http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
      const p = url.pathname;
      if (req.method === 'GET' && (p === '/join' || (p === '/' && !url.searchParams.has('room')))) {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' });
        res.end(joinHtml); return;
      }
      if (req.method === 'GET' && p === '/api/config') return reply(res, 200, { aiAvailable: false, lan: false, model: '', room: true });
      // what the join page may know before anyone has a seat: the same facts the room announces to the network
      if (req.method === 'GET' && p === '/api/room/info') {
        const hasToken = Boolean(req.headers.authorization || url.searchParams.has('token'));
        return reply(res, 200, { name: owner.name, players: room.members.size, seats: SEATS, hand: g.handNo, open: !!room.settings.lanJoin && isDirectLan(req), ...(hasToken ? { seated: !!memberOf(req) } : {}) });
      }
      if (req.method === 'GET' && p === '/api/room/stream') {
        const member = memberOf(req);
        if (!member) return reply(res, 401, { error: '请重新加入房间' });
        res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store, no-transform', Connection: 'keep-alive', 'X-Accel-Buffering': 'no' });
        res.write(`retry: 1500\n:${' '.repeat(2048)}\n\n`);
        const s = { res, member };
        streams.add(s); member.streams++; member.seen = Date.now(); member.timeouts = 0;
        send(s);
        bump();
        const heartbeat = setInterval(() => { try { res.write(': ping\n\n'); } catch { /* */ } }, 15000);
        req.on('close', () => { clearInterval(heartbeat); streams.delete(s); member.streams = Math.max(0, member.streams - 1); member.seen = Date.now(); setTimeout(bump, 50); });
        return;
      }
      if (req.method === 'GET' && !p.startsWith('/api/')) return serveStatic(res, p);
      if (req.method !== 'POST') return reply(res, 405, { error: '请求方法不支持' });
      // same-origin JSON only (supports both plain HTTP on LAN and HTTPS over a public tunnel)
      const origin = req.headers.origin;
      const validHosts = [req.headers.host, String(req.headers['x-forwarded-host'] || '').split(',')[0].trim()].filter(Boolean);
      const validOrigin = !origin || validHosts.some(h => origin === `http://${h}` || origin === `https://${h}`);
      if (!validOrigin || req.headers['sec-fetch-site'] === 'cross-site' || !/^application\/json/.test(req.headers['content-type'] || '')) return reply(res, 403, { error: '请从房间页面操作' });
      const body = await readJson(req);
      if (p === '/api/room/join') {
        const rawIp = req.socket.remoteAddress || '', now = Date.now();
        const ip = String((/^(127\.|::1|::ffff:127\.)/.test(rawIp) && req.headers['cf-connecting-ip']) || rawIp).slice(0, 64);
        let rate = attempts.get(ip);
        if (!rate || now - rate.since > 60000) { rate = { since: now, count: 0 }; attempts.set(ip, rate); }
        if (++rate.count > 25) return reply(res, 429, { error: '尝试过多，请一分钟后再试' });
        // the code is the invitation; someone directly on the host's own LAN may sit down without it when the host allows that
        const invited = typeof body.code === 'string' && body.code.trim().toUpperCase() === code;
        if (!invited && !(room.settings.lanJoin && isDirectLan(req))) return reply(res, 403, { error: '房间码不对' });
        let name = cleanName(body.name);
        if (!name) return reply(res, 400, { error: '请填写 1–14 个字符的昵称' });
        const names = new Set([...room.members.values()].map(m => m.name));
        if (names.has(name)) { let i = 2; while (names.has(`${name.slice(0, 12)} ${i}`)) i++; name = `${name.slice(0, 12)} ${i}`; }
        const taken = new Set([...room.members.values()].map(m => m.seat));
        const seat = [1, 2, 3, 4, 5, 6, 7].find(s => !taken.has(s));
        if (seat === undefined) return reply(res, 409, { error: '房间已满' });
        const t = token();
        const member = { token: t, seat, name, color: COLORS[seat % COLORS.length], host: false, active: false, seen: now, streams: 0, buyIn: 0, timeouts: 0 };
        room.members.set(t, member);
        pushChat({ at: now, system: true, text: g.handNo === 0 ? `${name} 入座` : `${name} 加入了房间，下一手入座` });
        if (g.handNo === 0) seatHuman(member); // otherwise nextHand() seats them; a finished hand is never rewritten
        bump(); shout();
        log(`join ${name} seat ${seat}`);
        return reply(res, 200, { token: t, seat });
      }
      const member = memberOf(req);
      if (!member) return reply(res, 401, { error: '请重新加入房间' });
      member.seen = Date.now();
      if (p === '/api/room/action') {
        if (!member.active || g.street === 'complete' || g.actor !== member.seat) return reply(res, 409, { error: '还没轮到你' });
        if (Number.isInteger(body.revision) && body.revision !== room.gameRevision) return reply(res, 409, { error: '牌局已更新，请重试' });
        if (!['fold', 'check', 'call', 'raise'].includes(body.type)) return reply(res, 400, { error: '无效行动' });
        const L = legalActions(g);
        if (body.type === 'raise' && (!L.canRaise || !Number.isInteger(body.amount) || body.amount < L.minRaiseTo || body.amount > L.maxRaiseTo || (body.amount % L.chipUnit && body.amount !== L.maxRaiseTo))) return reply(res, 400, { error: 'bet size 不合法' });
        const decisionMs = room.turn ? room.turn.total - Math.max(0, room.turn.deadline - Date.now()) : undefined;
        act(g, body.type, body.amount, { recordDecision: true, decisionMs });
        member.timeouts = 0;
        afterChange();
        return reply(res, 200, { ok: true, revision: room.gameRevision });
      }
      if (p === '/api/room/next') {
        if (!member.host) return reply(res, 403, { error: '只有房主能发下一手' });
        if (!nextHand()) return reply(res, 409, { error: '请先打完这一手' });
        return reply(res, 200, { ok: true });
      }
      if (p === '/api/room/chat') {
        const text = typeof body.text === 'string' ? body.text.replace(/[\x00-\x1f]/g, '').trim().slice(0, 80) : '';
        if (!text) return reply(res, 400, { error: '空消息' });
        const recent = room.chat.filter(c => c.seat === member.seat && Date.now() - c.at < 5000).length;
        if (recent >= 4) return reply(res, 429, { error: '说慢一点' });
        pushChat({ at: Date.now(), seat: member.seat, name: member.name, color: member.color, text });
        bump();
        return reply(res, 200, { ok: true });
      }
      if (p === '/api/room/settings') {
        if (!member.host) return reply(res, 403, { error: '只有房主能修改设置' });
        const s = room.settings;
        const int = (v, lo, hi, d) => Number.isInteger(v) && v >= lo && v <= hi ? v : d;
        const bb = int(body.bigBlind, 2, 100000, s.bigBlind);
        Object.assign(s, {
          bigBlind: Math.round(bb / 10) * 10 || 20, smallBlind: Math.round(bb / 20) * 10 || 10,
          startStack: Math.round(int(body.startStack, 200, 1000000, s.startStack) / 10) * 10,
          turnSeconds: int(body.turnSeconds, 8, 120, s.turnSeconds),
          autoNext: int(body.autoNext, 0, 30, s.autoNext),
          ...(typeof body.lanJoin === 'boolean' ? { lanJoin: body.lanJoin } : {}),
        });
        if (typeof body.publicRoom === 'boolean' && onTogglePublic) onTogglePublic(body.publicRoom);
        if (g.street === 'complete' || g.handNo === 0) applySettings();
        bump(); shout();
        return reply(res, 200, { ok: true });
      }
      if (p === '/api/room/kick') {
        if (!member.host) return reply(res, 403, { error: '只有房主能请人离开' });
        const target = [...room.members.values()].find(m => !m.host && m.seat === body.seat);
        if (!target) return reply(res, 404, { error: '没有这位玩家' });
        dropMember(target);
        bump(); shout();
        return reply(res, 200, { ok: true });
      }
      if (p === '/api/room/leave') {
        if (member.host) return reply(res, 400, { error: '房主请直接关闭房间' });
        dropMember(member);
        bump(); shout();
        return reply(res, 200, { ok: true });
      }
      return reply(res, 404, { error: '没有这个接口' });
    } catch (error) {
      if (!res.headersSent) reply(res, error.status || 400, { error: error.status === 413 ? '请求过长' : '请求无效' });
    }
  });
  server.requestTimeout = 0; // SSE streams stay open
  server.headersTimeout = 15000;
  await new Promise((resolve, reject) => { server.once('error', reject); server.listen(port, host, resolve); });
  ticker = setInterval(tick, 250);
  actual = server.address().port;

  // ---------------------------------------------------------------- announce the room to the local network
  // A small UDP broadcast every 1.5 s, enough for the other River Labs on the network to list the room. It never carries the room code.
  const id = randomBytes(6).toString('hex');
  let beacon = null, beaconTimer = null;
  shout = extra => {
    if (!beacon) return Promise.resolve();
    const data = Buffer.from(JSON.stringify({ app: BEACON, v: 1, id, port: actual, name: owner.name, players: room.members.size, hand: g.handNo, bb: room.settings.bigBlind, open: !!room.settings.lanJoin, ...extra }));
    return Promise.all((announce.targets || lanBroadcasts()).map(target => new Promise(done => beacon.send(data, announce.port || DISCOVERY_PORT, target, () => done()))));
  };
  if (announce) {
    const socket = dgram.createSocket('udp4');
    try {
      await new Promise((resolve, reject) => { socket.once('error', reject); socket.bind(0, () => { socket.off('error', reject); socket.on('error', () => {}); resolve(); }); });
      socket.setBroadcast(true);
      beacon = socket;
      shout();
      beaconTimer = setInterval(shout, announce.interval || 1500);
    } catch { try { socket.close(); } catch { /* never opened */ } } // the room still works by address and QR code
  }
  return {
    code, id, port: actual,
    get urls() { return currentUrls(); },
    get lanJoin() { return !!room.settings.lanJoin; },
    setLanJoin(value) { room.settings.lanJoin = value === true; bump(); shout(); },
    get publicInfo() { return publicInfo; },
    setPublicInfo(info) { publicInfo = { ...publicInfo, ...info }; bump(); },
    hostURL: `http://localhost:${actual}/room?room=1#${ownerToken}`,
    ownerToken, room,
    async close() {
      clearInterval(ticker); clearInterval(beaconTimer); clearTimeout(botTimer); clearTimeout(autoTimer);
      if (beacon) { const socket = beacon; await shout({ bye: true }); beacon = null; await new Promise(resolve => socket.close(() => resolve())); }
      for (const s of streams) { try { s.res.end(); } catch { /* */ } }
      server.closeAllConnections?.();
      await new Promise(resolve => server.close(resolve));
    },
  };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const port = Number(process.argv[process.argv.indexOf('--port') + 1]) || 8082;
  createLanRoom({ port, announce: {}, settings: { lanJoin: true }, log: m => process.stderr.write(m + '\n') })
    .then(room => process.stdout.write(JSON.stringify({ hostURL: room.hostURL, urls: room.urls, code: room.code }) + '\n'))
    .catch(() => { process.stderr.write(`端口 ${port} 已被占用，或无法创建房间。\n`); process.exitCode = 1; });
}
