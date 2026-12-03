// Local server, AI-review Worker and LAN room: HTTP-level checks.
import assert from 'node:assert/strict';
import http from 'node:http';
import dgram from 'node:dgram';
import worker from '../worker.mjs';
import { startLocalServer } from '../server/local-server.mjs';
import { createLanRoom, createDiscovery, lanBroadcasts, isLanPeer } from '../server/lan.mjs';
import { parseRoomAddress } from '../web/ui/lan-page.mjs';

// ---------------------------------------------------------------- worker (Sites + local AI proxy)
{
  const cfg = await (await worker.fetch(new Request('http://x/api/config'), {})).json();
  assert.equal(cfg.aiAvailable, false);
  const on = await (await worker.fetch(new Request('http://x/api/config'), { REVIEW_API_KEY: 'k', REVIEW_API_URL: 'https://example.invalid/v1/chat/completions', REVIEW_MODEL: 'm' })).json();
  assert.equal(on.aiAvailable, true);
  const post = (body, headers = {}) => worker.fetch(new Request('http://x/api/review', { method: 'POST', headers: { origin: 'http://x', 'content-type': 'application/json', ...headers }, body }), {});
  assert.equal((await post('{}', { origin: 'http://evil' })).status, 403, 'cross-origin review rejected');
  assert.equal((await post('{}', { 'content-type': 'text/plain' })).status, 415);
  assert.equal((await post('{"handId":"a"}')).status, 400, 'malformed hand rejected');
  assert.equal((await post(JSON.stringify({ handId: 'h1', handHistory: '{"a":1}' }))).status, 503, 'no AI configured');
}

// ---------------------------------------------------------------- local server
const local = await startLocalServer({ port: 0, lanPort: 0, quiet: true });
const base = `http://127.0.0.1:${local.port}`;
try {
  const index = await fetch(base + '/');
  assert.equal(index.status, 200);
  assert.match(await index.text(), /RIVER|FIFTH STREET|JUSTINIAN'S CHIPS|查士丁尼的筹码/);
  assert.equal((await fetch(base + '/core/strategy.mjs')).status, 200);
  assert.equal((await fetch(base + '/../package.json')).status, 404);
  const cfg = await (await fetch(base + '/api/config')).json();
  assert.equal(cfg.version, 40); assert.equal(cfg.backend, 2); assert.equal(cfg.lan, true); assert.equal(cfg.discovery, false);
  assert.deepEqual(await (await fetch(base + '/api/lan/discover')).json(), { available: false, rooms: [] }, 'no discovery unless it is switched on');
  assert.equal((await fetch(base + '/api/lan/access', { method: 'POST', headers: { 'content-type': 'application/json', origin: base }, body: '{"lanJoin":true}' })).status, 409, 'no room yet');
  // wrong Host header (DNS rebinding) is refused
  const evilStatus = await new Promise(resolve => http.get({ host: '127.0.0.1', port: local.port, path: '/', headers: { host: 'evil.example' } }, res => { res.resume(); resolve(res.statusCode); }));
  assert.equal(evilStatus, 403);
  // settings require same-origin JSON
  assert.equal((await fetch(base + '/api/settings', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' })).status, 403);
  assert.equal((await fetch(base + '/api/lan/create', { method: 'POST', headers: { 'content-type': 'application/json', origin: 'http://evil' }, body: '{}' })).status, 403);
  // create and close a LAN room through the local server
  const created = await (await fetch(base + '/api/lan/create', { method: 'POST', headers: { 'content-type': 'application/json', origin: base }, body: '{}' })).json();
  assert.equal(created.open, true); assert.match(created.code, /^[A-Z2-9]{6}$/);
  const status = await (await fetch(base + '/api/lan/status')).json();
  assert.equal(status.members.length, 1); assert.equal(status.members[0].name, '房主'); assert.equal(status.lanJoin, true);
  // "no code needed" is for the local network only: from loopback, where a tunnel would arrive, the code is still required
  const guestDoor = 'http://127.0.0.1:' + created.port;
  assert.equal((await fetch(guestDoor + '/api/room/join', { method: 'POST', headers: { 'content-type': 'application/json', origin: guestDoor }, body: '{"name":"T"}' })).status, 403);
  assert.deepEqual(await (await fetch(guestDoor + '/api/room/info')).json(), { name: '房主', players: 1, seats: 8, hand: 0, open: false });
  assert.equal((await (await fetch(guestDoor + '/api/room/info?token=bad')).json()).seated, false);
  await fetch(base + '/api/lan/close', { method: 'POST', headers: { 'content-type': 'application/json', origin: base }, body: '{}' });
  assert.equal((await (await fetch(base + '/api/lan/status')).json()).open, false);

  // if the preferred LAN port is busy, /api/lan/create falls back to a free port automatically
  const blocker = http.createServer();
  await new Promise(r => blocker.listen(0, '0.0.0.0', r));
  const busyPort = blocker.address().port;
  const fallbackApp = await startLocalServer({ port: 0, lanPort: busyPort, quiet: true });
  try {
    const fbBase = `http://127.0.0.1:${fallbackApp.port}`;
    const fbRoom = await (await fetch(fbBase + '/api/lan/create', { method: 'POST', headers: { 'content-type': 'application/json', origin: fbBase }, body: '{}' })).json();
    assert.equal(fbRoom.open, true);
    assert.notEqual(fbRoom.port, busyPort);
  } finally {
    await fallbackApp.close();
    await new Promise(r => blocker.close(r));
  }
} finally { await local.close(); }

// ---------------------------------------------------------------- LAN room
const room = await createLanRoom({ port: 0, settings: { autoNext: 0 } });
const lan = `http://127.0.0.1:${room.port}`;
const json = (path, body, token) => fetch(lan + path, { method: 'POST', headers: { 'content-type': 'application/json', origin: lan, ...(token ? { authorization: 'Bearer ' + token } : {}) }, body: JSON.stringify(body) });
async function firstState(token) {
  const ctrl = new AbortController();
  const res = await fetch(`${lan}/api/room/stream?token=${token}`, { signal: ctrl.signal });
  const reader = res.body.getReader();
  let text = '';
  while (!text.includes('\n\n', text.indexOf('event: state'))) {
    const { value, done } = await reader.read();
    if (done) break;
    text += new TextDecoder().decode(value);
  }
  ctrl.abort();
  const line = text.split('\n').find(l => l.startsWith('data: '));
  return JSON.parse(line.slice(6));
}
try {
  assert.equal((await fetch(lan + '/join')).status, 200);
  assert.equal((await json('/api/room/join', { name: 'A', code: 'WRONG1' })).status, 403);
  assert.equal((await json('/api/room/join', { name: '', code: room.code })).status, 400);
  const joined = await (await json('/api/room/join', { name: '小林', code: room.code })).json();
  assert.ok(joined.token && joined.seat >= 1);
  assert.equal((await fetch(`${lan}/api/room/stream?token=nope`)).status, 401);
  // host starts a hand
  assert.equal((await json('/api/room/next', {}, joined.token)).status, 403, 'only host deals');
  assert.equal((await json('/api/room/next', {}, room.ownerToken)).status, 200);
  const guest = await firstState(joined.token), host = await firstState(room.ownerToken);
  assert.equal(guest.game.players[0].name, '小林', 'each client sits at its own seat 0');
  assert.equal(guest.game.players[0].hole.length, 2);
  assert.ok(guest.game.players.slice(1).every(p => p.hole.length === 0), 'no other hole cards leak to the guest');
  assert.ok(host.game.players.slice(1).every(p => p.hole.length === 0), 'no other hole cards leak to the host');
  assert.equal(host.code, room.code); assert.equal(guest.code, undefined, 'only the host sees the room code in state');
  assert.ok(Array.isArray(host.urls)); assert.equal(guest.urls, undefined, 'only the host receives invite URLs in state');
  assert.equal((await (await fetch(lan + '/api/room/info', { headers: { authorization: 'Bearer ' + joined.token } })).json()).seated, true);
  // host can also toggle lanJoin from inside the room settings
  assert.equal((await json('/api/room/settings', { lanJoin: true }, room.ownerToken)).status, 200);
  assert.equal(room.lanJoin, true);
  // acting out of turn is refused
  const notMine = guest.game.actor !== 0 ? joined.token : room.ownerToken;
  assert.equal((await json('/api/room/action', { type: 'call' }, notMine)).status, 409);
  // chat is broadcast and rate-limited
  assert.equal((await json('/api/room/chat', { text: 'gl' }, joined.token)).status, 200);
  for (let i = 0; i < 4; i++) await json('/api/room/chat', { text: 'spam' + i }, joined.token);
  assert.equal((await json('/api/room/chat', { text: 'more' }, joined.token)).status, 429);
  // kick (by seat; names are not unique identifiers)
  assert.equal((await json('/api/room/kick', { seat: joined.seat }, room.ownerToken)).status, 200);
  assert.equal((await json('/api/room/chat', { text: 'still here?' }, joined.token)).status, 401);
} finally { await room.close(); }

// ---------------------------------------------------------------- LAN regressions from the code review
{
  const r = await createLanRoom({ port: 0, settings: { autoNext: 0 } });
  const base2 = `http://127.0.0.1:${r.port}`;
  const post = (path, body, token) => fetch(base2 + path, { method: 'POST', headers: { 'content-type': 'application/json', origin: base2, ...(token ? { authorization: 'Bearer ' + token } : {}) }, body: JSON.stringify(body) });
  const state = async token => {
    const ctrl = new AbortController();
    const res = await fetch(`${base2}/api/room/stream?token=${token}`, { signal: ctrl.signal });
    const reader = res.body.getReader(); let text = '';
    while (!/data: .*\n\n/s.test(text.slice(text.indexOf('event: state')))) { const { value, done } = await reader.read(); if (done) break; text += new TextDecoder().decode(value); }
    ctrl.abort();
    return JSON.parse(text.split('\n').find(l => l.startsWith('data: ')).slice(6));
  };
  try {
    assert.equal((await post('/api/room/next', {}, r.ownerToken)).status, 200); // hand 1 running
    // a mid-hand joiner sees no cards for the seat a bot is still playing
    const spy = await (await post('/api/room/join', { name: 'Spy', code: r.code })).json();
    const view = await state(spy.token);
    assert.equal(view.pendingJoin, true);
    assert.ok(view.game.players.every(p => p.hole.length === 0), 'pending joiner must not see any hole cards');
    assert.equal(view.game.result, null);
    // same name gets a suffix
    const twin = await (await post('/api/room/join', { name: 'Spy', code: r.code })).json();
    const tv = await state(twin.token);
    assert.ok(tv.members.some(m => m.name === 'Spy 2'));
    // leaving closes that member's access
    assert.equal((await post('/api/room/leave', {}, spy.token)).status, 200);
    assert.equal((await fetch(`${base2}/api/room/stream?token=${spy.token}`)).status, 401);
    // settings saved mid-hand apply at the next hand
    assert.equal((await post('/api/room/settings', { bigBlind: 100, startStack: 5000, turnSeconds: 20, autoNext: 0 }, r.ownerToken)).status, 200);
    const g = r.room.game;
    while (g.street !== 'complete') { const { legalActions, act } = await import('../web/core/table.mjs'); act(g, legalActions(g).canCheck ? 'check' : 'fold'); }
    assert.equal((await post('/api/room/next', {}, r.ownerToken)).status, 200);
    assert.equal(g.bigBlind, 100); assert.equal(g.smallBlind, 50);
    // chat does not invalidate the game revision a client acts on
    const before = (await state(r.ownerToken)).gameRevision;
    await post('/api/room/chat', { text: 'hi' }, r.ownerToken);
    assert.equal((await state(r.ownerToken)).gameRevision, before);
  } finally { await r.close(); }
}

// ---------------------------------------------------------------- LAN discovery (everything stays on loopback: the tests never broadcast)
{
  const office = [{ address: '172.115.9.98', netmask: '255.255.255.0' }, { address: '10.0.3.7', netmask: '255.255.252.0' }];
  assert.deepEqual(lanBroadcasts(office), ['172.115.9.255', '10.0.3.255']);
  assert.equal(isLanPeer('172.115.9.20', office), true, 'same subnet, whatever its numbering');
  assert.equal(isLanPeer('::ffff:10.0.1.200', office), true, 'IPv4-mapped peer on a /22');
  assert.equal(isLanPeer('172.115.10.20', office), false);
  assert.equal(isLanPeer('127.0.0.1', office), false, 'loopback is not the local network');
  assert.equal(isLanPeer('fe80::1', office), false); assert.equal(isLanPeer('', office), false);

  const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
  const until = async (check, ms = 2000) => { const end = Date.now() + ms; while (!(await check())) { if (Date.now() > end) throw new Error('timed out waiting'); await sleep(15); } };
  const noise = dgram.createSocket('udp4');
  const shoutAt = (port, data) => new Promise(resolve => noise.send(typeof data === 'string' ? data : JSON.stringify(data), port, '127.0.0.1', () => resolve()));
  const forged = { app: 'river-lab', v: 1, id: 'abcdef', port: 4000 };

  const radar = await createDiscovery({ port: 0, accept: () => true });
  const table = await createLanRoom({ port: 0, name: '  老王<> ', settings: { autoNext: 0, lanJoin: true }, announce: { port: radar.port, targets: ['127.0.0.1'], interval: 40 }, isLocal: () => true });
  const at = 'http://127.0.0.1:' + table.port;
  const join = body => fetch(at + '/api/room/join', { method: 'POST', headers: { 'content-type': 'application/json', origin: at }, body: JSON.stringify(body) });
  try {
    await until(() => radar.rooms().length === 1);
    const [seen] = radar.rooms();
    assert.deepEqual({ id: seen.id, port: seen.port, name: seen.name, players: seen.players, open: seen.open, url: seen.url }, { id: table.id, port: table.port, name: '老王', players: 1, open: true, url: at + '/join' });
    assert.ok(!JSON.stringify(seen).includes(table.code), 'the room code is never announced');
    // junk changes nothing
    for (const junk of ['not json', 'x'.repeat(700), { ...forged, app: 'other' }, { ...forged, v: 2 }, { ...forged, id: 'ABCDEF' }, { ...forged, port: 99999 }, { ...forged, bye: true }]) await shoutAt(radar.port, junk);
    await sleep(60);
    assert.equal(radar.rooms().length, 1);
    // a room is reachable where its packets come from, whatever the payload claims
    await shoutAt(radar.port, { ...forged, name: '<b>假房间</b>', address: '8.8.8.8', url: 'http://evil.example/', players: 99 });
    await until(() => radar.rooms().length === 2);
    const fake = radar.rooms().find(r => r.id === 'abcdef');
    assert.equal(fake.url, 'http://127.0.0.1:4000/join'); assert.equal(fake.address, '127.0.0.1'); assert.equal(fake.name, 'b假房间/b'); assert.equal(fake.players, 1);
    await shoutAt(radar.port, { ...forged, bye: true });
    await until(() => radar.rooms().length === 1);
    // someone on the host's network sits down without the code, for as long as the host allows it
    assert.deepEqual(await (await fetch(at + '/api/room/info')).json(), { name: '老王', players: 1, seats: 8, hand: 0, open: true });
    assert.equal((await join({ name: '小陈' })).status, 200);
    // forwarded tunnel requests must NEVER bypass the room code even if isLocal returns true
    assert.equal((await fetch(at + '/api/room/info', { headers: { 'cf-connecting-ip': '203.0.113.9' } }).then(r => r.json())).open, false);
    assert.equal((await fetch(at + '/api/room/join', { method: 'POST', headers: { 'content-type': 'application/json', 'x-forwarded-host': 'demo-room.trycloudflare.com', origin: 'https://demo-room.trycloudflare.com', 'cf-connecting-ip': '203.0.113.9' }, body: '{"name":"外网无码"}' })).status, 403);
    assert.equal((await fetch(at + '/api/room/join', { method: 'POST', headers: { 'content-type': 'application/json', 'x-forwarded-host': 'demo-room.trycloudflare.com', origin: 'https://demo-room.trycloudflare.com', 'cf-connecting-ip': '203.0.113.9' }, body: JSON.stringify({ name: '外网朋友', code: table.code }) })).status, 200, 'HTTPS tunnel origin with valid code succeeds');
    table.setLanJoin(false);
    assert.equal((await join({ name: '小周' })).status, 403, 'the code is required once the host turns that off');
    assert.equal((await join({ name: '小周', code: table.code.toLowerCase() })).status, 200);
    assert.equal((await (await fetch(at + '/api/room/info')).json()).open, false);
    await until(() => radar.rooms()[0]?.open === false && radar.rooms()[0].players === 4);
  } finally { await table.close(); }
  // closing says goodbye: the room is gone long before it would expire
  await until(() => radar.rooms().length === 0, 1000);
  await radar.close(); await radar.close();

  // a room that just stops announcing itself expires
  const brief = await createDiscovery({ port: 0, ttl: 80, accept: () => true });
  await shoutAt(brief.port, forged);
  await until(() => brief.rooms().length === 1);
  await sleep(130);
  assert.equal(brief.rooms().length, 0);
  await brief.close();
  // by default only this computer's own networks are listened to, and loopback is not one of them
  const strict = await createDiscovery({ port: 0 });
  await shoutAt(strict.port, forged);
  await sleep(60);
  assert.equal(strict.rooms().length, 0);
  await strict.close();

  // the app backend lists other people's rooms, not its own
  const spare = dgram.createSocket('udp4');
  await new Promise(resolve => spare.bind(0, resolve));
  const udp = spare.address().port;
  await new Promise(resolve => spare.close(resolve));
  const app = await startLocalServer({ port: 0, lanPort: 0, quiet: true, discovery: { port: udp, targets: ['127.0.0.1'], accept: () => true } });
  const home = 'http://127.0.0.1:' + app.port;
  const call = (path, body) => fetch(home + path, body ? { method: 'POST', headers: { 'content-type': 'application/json', origin: home }, body: JSON.stringify(body) } : {}).then(r => r.json());
  let other = null;
  try {
    assert.equal((await call('/api/config')).discovery, true);
    assert.deepEqual(await call('/api/lan/discover'), { available: true, rooms: [] });
    other = await createLanRoom({ port: 0, name: '阿杰', settings: { autoNext: 0 }, announce: { port: udp, targets: ['127.0.0.1'], interval: 40 } });
    await until(async () => (await call('/api/lan/discover')).rooms.length === 1);
    assert.equal((await call('/api/lan/create', { name: '老王', lanJoin: false })).open, true);
    const mine = await call('/api/lan/status');
    assert.equal(mine.members[0].name, '老王'); assert.equal(mine.lanJoin, false);
    assert.equal((await call('/api/lan/access', { lanJoin: true })).lanJoin, true);
    assert.equal((await call('/api/lan/status')).lanJoin, true);
    await sleep(80);
    const listed = (await call('/api/lan/discover')).rooms;
    assert.deepEqual(listed.map(r => r.name), ['阿杰'], 'my own room is not in my own list');
    assert.equal(listed[0].open, false); assert.equal(listed[0].port, other.port);
  } finally { await other?.close(); await app.close(); noise.close(); }
}

// ---------------------------------------------------------------- public tunnel lifecycle (deterministic mock binary)
{
  const { mkdtemp, writeFile, chmod, rm } = await import('node:fs/promises');
  const os = await import('node:os');
  const path = await import('node:path');
  const dir = await mkdtemp(path.join(os.tmpdir(), 'rl-tun-test-'));
  const mockBin = path.join(dir, 'mock-cloudflared.sh');
  await writeFile(mockBin, '#!/bin/sh\necho "INF |  https://river-poker-demo.trycloudflare.com  |" >&2\nsleep 30\n');
  await chmod(mockBin, 0o755);
  const prev = process.env.RIVER_LAB_CLOUDFLARED;
  process.env.RIVER_LAB_CLOUDFLARED = mockBin;
  const app = await startLocalServer({ port: 0, lanPort: 0, quiet: true });
  const home = 'http://127.0.0.1:' + app.port;
  const call = (p, body) => fetch(home + p, body ? { method: 'POST', headers: { 'content-type': 'application/json', origin: home }, body: JSON.stringify(body) } : {}).then(r => r.json());
  try {
    assert.equal((await call('/api/config')).tunnel, true);
    const created = await call('/api/lan/create', { name: '房主', publicRoom: true });
    assert.equal(created.open, true);
    let st = null;
    for (let i = 0; i < 40; i++) {
      st = await call('/api/lan/status');
      if (st.public?.state === 'ready') break;
      await new Promise(r => setTimeout(r, 20));
    }
    assert.equal(st.public?.state, 'ready');
    assert.equal(st.public?.url, `https://river-poker-demo.trycloudflare.com/join?code=${created.code}`);
    await call('/api/lan/access', { publicRoom: false });
    assert.equal((await call('/api/lan/status')).public?.state, 'off');
    await call('/api/lan/close', {});
  } finally {
    if (prev === undefined) delete process.env.RIVER_LAB_CLOUDFLARED; else process.env.RIVER_LAB_CLOUDFLARED = prev;
    await app.close();
    await rm(dir, { recursive: true, force: true });
  }
}

// ---------------------------------------------------------------- the lobby's address box: what a typed address leads to
{
  assert.deepEqual(parseRoomAddress('172.115.9.98'), { origin: 'http://172.115.9.98:8082', code: '' }, 'a bare address means the default room port');
  assert.deepEqual(parseRoomAddress('  192.168.1.20:8090 '), { origin: 'http://192.168.1.20:8090', code: '' });
  assert.deepEqual(parseRoomAddress('http://172.115.9.98:8083/join?code=ab12cd'), { origin: 'http://172.115.9.98:8083', code: 'AB12CD' }, 'a pasted join link brings its code');
  assert.deepEqual(parseRoomAddress('https://river-fox-12.trycloudflare.com/join?code=ab12cd'), { origin: 'https://river-fox-12.trycloudflare.com', code: 'AB12CD' }, 'public HTTPS invite link keeps https and default port 443');
  assert.deepEqual(parseRoomAddress('river-fox-12.trycloudflare.com'), { origin: 'https://river-fox-12.trycloudflare.com', code: '' }, 'bare trycloudflare hostname defaults to https');
  assert.deepEqual(parseRoomAddress('来打德州：https://river-fox-12.trycloudflare.com/join?code=xy23zw（直接点）'), { origin: 'https://river-fox-12.trycloudflare.com', code: 'XY23ZW' }, 'extracts invite URL from pasted chat message');
  assert.deepEqual(parseRoomAddress('Mac-mini.local/join?code=nope#x'), { origin: 'http://mac-mini.local:8082', code: '' }, 'a code that is not six characters is dropped');
  for (const bad of ['', '老王的牌桌', '10.0.0.5:99999', '10.0.0.5:0', 'http://', '1.2.3.4 5']) assert.equal(parseRoomAddress(bad), null, `"${bad}" is not an address`);
}

console.log('Server checks passed: worker validation, local static + host checks, LAN create/close, LAN discovery and code-free seats, lobby addresses, room auth, privacy (incl. mid-hand joiners), leave/kick, settings timing, game revision, chat limits.');
