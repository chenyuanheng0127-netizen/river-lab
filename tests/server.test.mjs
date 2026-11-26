// Local server, AI-review Worker and LAN room: HTTP-level checks.
import assert from 'node:assert/strict';
import http from 'node:http';
import worker from '../worker.mjs';
import { startLocalServer } from '../server/local-server.mjs';
import { createLanRoom } from '../server/lan.mjs';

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
  assert.match(await index.text(), /RIVER/);
  assert.equal((await fetch(base + '/core/strategy.mjs')).status, 200);
  assert.equal((await fetch(base + '/../package.json')).status, 404);
  const cfg = await (await fetch(base + '/api/config')).json();
  assert.equal(cfg.version, 40); assert.equal(cfg.lan, true);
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
  assert.equal(status.members.length, 1);
  await fetch(base + '/api/lan/close', { method: 'POST', headers: { 'content-type': 'application/json', origin: base }, body: '{}' });
  assert.equal((await (await fetch(base + '/api/lan/status')).json()).open, false);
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

console.log('Server checks passed: worker validation, local static + host checks, LAN create/close, room auth, privacy (incl. mid-hand joiners), leave/kick, settings timing, game revision, chat limits.');
