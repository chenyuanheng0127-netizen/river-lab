// Local app server (127.0.0.1 only): serves the game, proxies AI reviews with an in-memory key,
// and can open a LAN room on the network for friends.
//
//   node server/local-server.mjs            # asks for AI configuration JSON on hidden stdin
//   node server/local-server.mjs --no-ai    # local game only
//   REVIEW_API_KEY=… node server/local-server.mjs

import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import worker from '../worker.mjs';
import { createLanRoom, createDiscovery, DISCOVERY_PORT } from './lan.mjs';
import { canTunnel, startTunnel } from './tunnel.mjs';

const HOST = '127.0.0.1';
const PORT = Number(process.env.RIVER_LAB_PORT) || 8081;
const EXPLICIT_LAN_PORT = Boolean(process.env.RIVER_LAB_LAN_PORT);
const LAN_PORT = Number(process.env.RIVER_LAB_LAN_PORT) || 8082;
const MAX_BODY = 100 * 1024;
// The backend keeps running after the app's window is closed. This number goes up whenever a copy that is still running has to be
// replaced for the game to work as built; the Mac launcher and 启动后台.command compare it and offer to restart an older one.
export const BACKEND = 2;
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'web');
let BUILD_ID = '';
try {
  BUILD_ID = (await readFile(path.resolve(ROOT, '..', 'build-id.txt'), 'utf8')).trim();
} catch {
  try { BUILD_ID = Math.trunc((await stat(path.join(ROOT, 'main.mjs'))).mtimeMs).toString(36); } catch { BUILD_ID = 'dev'; }
}
const DEFAULT_API = 'https://llm-proxy.ftai.chat/v1/chat/completions';
const DEFAULT_MODEL = 'deepseek-flash';
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.gif': 'image/gif', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.json': 'application/json; charset=utf-8', '.m4a': 'audio/mp4', '.mp3': 'audio/mpeg', '.wav': 'audio/wav' };

async function hiddenConfiguration() {
  process.stdout.write('Ready for local AI configuration JSON on stdin (input is hidden).\n');
  const wasRaw = Boolean(process.stdin.isRaw);
  if (process.stdin.isTTY) process.stdin.setRawMode(true);
  try {
    return await new Promise((resolve, reject) => {
      let input = '';
      const cleanup = () => { process.stdin.off('data', onData); process.stdin.off('end', onEnd); process.stdin.pause(); };
      const finish = () => { cleanup(); try { resolve(JSON.parse(input.split(/[\r\n]/, 1)[0])); } catch { reject(new Error('Invalid startup configuration.')); } };
      const onData = chunk => {
        input += chunk.toString('utf8');
        if (input.length > 8192 || input.includes('\u0003')) { cleanup(); reject(new Error('cancelled')); }
        else if (/[\r\n]/.test(input)) finish();
      };
      const onEnd = () => finish();
      process.stdin.on('data', onData); process.stdin.once('end', onEnd); process.stdin.resume();
    });
  } finally {
    if (process.stdin.isTTY) process.stdin.setRawMode(wasRaw);
  }
}

export function configuration(value) {
  const key = value?.REVIEW_API_KEY;
  if (typeof key !== 'string' || !key.trim() || key.length > 4096 || /[^\x20-\x7e]/.test(key)) throw new Error('A valid REVIEW_API_KEY is required, or start with --no-ai.');
  let url;
  try { url = new URL(value.REVIEW_API_URL || DEFAULT_API); } catch { throw new Error('Invalid API URL.'); }
  if ((url.protocol !== 'https:' && !(url.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname))) || url.username || url.password || url.search || url.hash) throw new Error('Use HTTPS or a local API URL.');
  if (!url.pathname.endsWith('/chat/completions')) url.pathname = url.pathname.replace(/\/$/, '') + '/chat/completions';
  const model = value.REVIEW_MODEL || DEFAULT_MODEL;
  if (typeof model !== 'string' || !/^[a-zA-Z0-9][a-zA-Z0-9._:/-]{0,150}$/.test(model)) throw new Error('Invalid model.');
  return { REVIEW_API_KEY: key.trim(), REVIEW_API_URL: url.href, REVIEW_MODEL: model };
}

async function readBody(req) {
  let size = 0; const chunks = [];
  for await (const chunk of req) { size += chunk.length; if (size <= MAX_BODY) chunks.push(chunk); }
  return { size, body: Buffer.concat(chunks) };
}

function send(res, status, data, headers = {}) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...headers });
  res.end(typeof data === 'string' ? data : JSON.stringify(data));
}

async function serveFile(res, pathname, method) {
  const rel = pathname === '/' ? '/index.html' : decodeURIComponent(pathname);
  const file = path.join(ROOT, path.normalize(rel));
  if (!file.startsWith(ROOT + path.sep)) return send(res, 403, { error: 'forbidden' });
  try {
    const info = await stat(file);
    if (!info.isFile()) throw new Error('not a file');
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'same-origin' });
    res.end(method === 'HEAD' ? undefined : await readFile(file));
  } catch { send(res, 404, { error: 'Not found' }); }
}

// discovery: { port } is the UDP port on which rooms announce themselves to the local network and are looked for; false keeps this server off the network.
// (It also takes targets and accept, for the tests: where to announce, and whose announcements count.)
export async function startLocalServer({ env = {}, port = PORT, lanPort = LAN_PORT, discovery = false, quiet = false } = {}) {
  let config = env;
  let room = null, creating = null, tunnel = null, tunnelSeq = 0;

  async function setPublicTunnel(enabled) {
    const seq = ++tunnelSeq;
    const prev = tunnel; tunnel = null;
    if (!enabled && room) room.setPublicInfo({ enabled: false, state: 'off', url: '', error: '' });
    if (prev) await prev.close();
    if (!room || closed || !enabled) return;
    const targetRoom = room;
    targetRoom.setPublicInfo({ enabled: true, state: 'starting', url: '', error: '' });
    const started = await startTunnel({
      port: targetRoom.port,
      code: targetRoom.code,
      onReady: ({ url }) => { if (seq === tunnelSeq && room === targetRoom) targetRoom.setPublicInfo({ enabled: true, state: 'ready', url, error: '' }); },
      onError: error => { if (seq === tunnelSeq && room === targetRoom) targetRoom.setPublicInfo({ enabled: true, state: 'error', url: '', error }); },
    });
    if (seq !== tunnelSeq || room !== targetRoom || closed) { await started.close(); return; }
    tunnel = started;
  }
  // Other people's rooms on the local network. The listener only runs while the 联机 page keeps asking.
  let radar = null, tuning = null, radarIdle = null, closed = false;
  const nearby = async () => {
    if (!discovery || closed) return null;
    if (!radar) {
      tuning ||= createDiscovery({ port: discovery.port, accept: discovery.accept }).finally(() => { tuning = null; });
      let opened;
      try { opened = await tuning; } catch { return null; } // the port belongs to something else: rooms can still be joined by address
      if (closed) { opened.close(); return null; }
      radar ||= opened;
    }
    clearTimeout(radarIdle);
    radarIdle = setTimeout(() => { radar?.close(); radar = null; }, 30000);
    radarIdle.unref?.();
    return radar.rooms();
  };
  const sameOrigin = req => req.headers.origin === `http://${req.headers.host}` && req.headers['sec-fetch-site'] !== 'cross-site' && /^application\/json/.test(req.headers['content-type'] || '');
  const server = http.createServer(async (req, res) => {
    const allowedHosts = [`127.0.0.1:${server.address().port}`, `localhost:${server.address().port}`];
    if (!allowedHosts.includes(req.headers.host) || !req.url?.startsWith('/') || req.url.startsWith('//')) {
      res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('Local access only.'); return;
    }
    const url = new URL(req.url, `http://${req.headers.host}`);
    try {
      if (url.pathname === '/api/settings') {
        if (req.method !== 'POST' || !sameOrigin(req)) return send(res, 403, { error: 'Local settings only.' });
        const { size, body } = await readBody(req);
        if (size > MAX_BODY) return send(res, 413, { error: 'too large' });
        try {
          const value = JSON.parse(body.toString('utf8'));
          config = configuration({ ...value, REVIEW_API_KEY: value.REVIEW_API_KEY || config.REVIEW_API_KEY });
          return send(res, 200, { aiAvailable: true, model: config.REVIEW_MODEL });
        } catch { return send(res, 400, { error: '请输入有效密钥、HTTPS API 地址和模型名。' }); }
      }
      if (url.pathname.startsWith('/api/lan/')) {
        if (req.method === 'GET' && url.pathname === '/api/lan/status') {
          return send(res, 200, room ? { open: true, code: room.code, urls: room.urls, hostURL: room.hostURL, port: room.port, lanJoin: room.lanJoin, public: room.publicInfo, members: [...room.room.members.values()].map(m => ({ name: m.name, seat: m.seat, host: !!m.host, online: m.streams > 0, active: m.active })), hand: room.room.game.handNo } : { open: false });
        }
        if (req.method === 'GET' && url.pathname === '/api/lan/discover') {
          const rooms = await nearby();
          return send(res, 200, { available: !!rooms, rooms: (rooms || []).filter(r => r.id !== room?.id) });
        }
        if (req.method !== 'POST' || !sameOrigin(req)) return send(res, 403, { error: '请从本机游戏页面操作' });
        const { size, body } = await readBody(req);
        let input = {};
        try { if (size && size <= 2048) input = JSON.parse(body.toString('utf8')) || {}; } catch { /* defaults */ }
        if (url.pathname === '/api/lan/create') {
          if (!room) {
            const openOn = p => createLanRoom({ port: p, name: input.name, settings: { lanJoin: input.lanJoin !== false }, announce: discovery ? { port: discovery.port, targets: discovery.targets } : false, onTogglePublic: on => { setPublicTunnel(on); } });
            // a double click must not open two rooms; if the default TCP port is busy, fall back to a free port
            creating ||= openOn(lanPort).catch(err => err?.code === 'EADDRINUSE' && lanPort > 0 && !EXPLICIT_LAN_PORT ? openOn(0) : Promise.reject(err)).finally(() => { creating = null; });
            try { room = await creating; }
            catch { return send(res, 409, { error: `局域网端口 ${lanPort} 被占用，请关闭占用它的程序后重试。` }); }
            if (input.publicRoom === true) setPublicTunnel(true);
          }
          return send(res, 200, { open: true, code: room.code, urls: room.urls, hostURL: room.hostURL, port: room.port, public: room.publicInfo });
        }
        if (url.pathname === '/api/lan/access') {
          if (!room) return send(res, 409, { error: '房间还没开' });
          if (typeof input.lanJoin === 'boolean') room.setLanJoin(input.lanJoin);
          if (typeof input.publicRoom === 'boolean') setPublicTunnel(input.publicRoom);
          return send(res, 200, { open: true, lanJoin: room.lanJoin, public: room.publicInfo });
        }
        if (url.pathname === '/api/lan/close') {
          tunnelSeq++;
          if (tunnel) { await tunnel.close(); tunnel = null; }
          if (room) { await room.close(); room = null; }
          return send(res, 200, { open: false });
        }
        return send(res, 404, { error: '没有这个接口' });
      }
      if (url.pathname === '/api/config') {
        const r = await worker.fetch(new Request(url.href, { method: req.method, headers: { host: req.headers.host } }), config);
        const data = await r.json();
        return send(res, r.status, { ...data, lan: true, local: true, version: 40, backend: BACKEND, buildId: BUILD_ID, root: ROOT, discovery: !!discovery, tunnel: await canTunnel() });
      }
      if (url.pathname.startsWith('/api/')) {
        const { size, body } = await readBody(req);
        if (size > MAX_BODY) return send(res, 413, { error: '牌谱过长，请缩短后重试。' });
        const headers = new Headers();
        for (const [name, value] of Object.entries(req.headers)) if (value !== undefined) headers.set(name, Array.isArray(value) ? value.join(', ') : value);
        const request = new Request(url.href, { method: req.method, headers, ...(['GET', 'HEAD'].includes(req.method) ? {} : { body }) });
        const response = await worker.fetch(request, config);
        res.writeHead(response.status, Object.fromEntries(response.headers));
        res.end(Buffer.from(await response.arrayBuffer()));
        return;
      }
      if (!['GET', 'HEAD'].includes(req.method)) return send(res, 405, { error: 'Method not allowed' });
      return serveFile(res, url.pathname, req.method);
    } catch {
      if (!res.headersSent) send(res, 500, { error: '本地服务暂时无法处理请求，请重试。' });
    }
  });
  server.requestTimeout = 300000;
  await new Promise((resolve, reject) => { server.once('error', reject); server.listen(port, HOST, resolve); });
  if (!quiet) process.stdout.write(`RIVER LAB ready: http://${HOST}:${server.address().port}/ (${config.REVIEW_API_KEY ? 'AI review configured' : 'local review only'})\n`);
  return {
    server, port: server.address().port,
    get room() { return room; },
    async close() { closed = true; tunnelSeq++; clearTimeout(radarIdle); await radar?.close(); radar = null; if (tunnel) { await tunnel.close(); tunnel = null; } if (room) await room.close(); await new Promise(r => server.close(r)); },
  };
}

export async function main() {
  const args = process.argv.slice(2);
  if (args.some(a => a !== '--no-ai')) throw new Error('Use node server/local-server.mjs [--no-ai].');
  const env = args.includes('--no-ai') ? {} : configuration(process.env.REVIEW_API_KEY ? process.env : await hiddenConfiguration());
  // RIVER_LAB_DISCOVERY_PORT=off keeps rooms off the network broadcast; friends then join by address or QR code only
  const udp = process.env.RIVER_LAB_DISCOVERY_PORT;
  await startLocalServer({ env, discovery: udp === 'off' ? false : { port: Number(udp) || DISCOVERY_PORT } });
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  main().catch(() => {
    process.stderr.write(`Could not start RIVER LAB. Check the configuration and whether port ${PORT} is free.\n`);
    process.exitCode = 1;
  });
}
