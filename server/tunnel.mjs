// Ephemeral public HTTPS tunnel (Cloudflare Quick Tunnel) so friends on different networks
// (home broadband, 5G mobile, WeChat / browser or another Mac's River Lab) can join a hosted room
// without buying a server or configuring router port forwarding.

import { spawn } from 'node:child_process';
import { access, constants } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const URL_RE = /https:\/\/[a-z0-9-]+\.trycloudflare\.com/i;

async function executable(file) {
  try { await access(file, constants.X_OK); return file; } catch { return null; }
}

export async function resolveTunnelBinary() {
  const override = process.env.RIVER_LAB_CLOUDFLARED;
  if (override === 'off') return null;
  if (override) return executable(override);
  const candidates = [
    path.resolve(HERE, '..', '..', 'cloudflared'),              // River Lab.app/Contents/Resources/cloudflared
    path.resolve(HERE, '..', 'desktop', 'bin', 'cloudflared'),  // repo checkout
    '/opt/homebrew/bin/cloudflared',
    '/usr/local/bin/cloudflared',
  ];
  for (const c of candidates) { if (await executable(c)) return c; }
  return null;
}

export async function canTunnel() {
  return Boolean(await resolveTunnelBinary());
}

export async function startTunnel({ port, code, onReady, onError } = {}) {
  const bin = await resolveTunnelBinary();
  if (!bin) {
    const err = '未找到内置公网隧道组件，当前仅支持局域网联机。';
    onError?.(err);
    return { status: () => ({ enabled: true, state: 'error', url: '', origin: '', error: err }), async close() {} };
  }
  let state = 'starting', origin = '', url = '', error = '', closed = false;
  const env = { ...process.env, NO_PROXY: [process.env.NO_PROXY, 'localhost,127.0.0.1'].filter(Boolean).join(',') };
  const child = spawn(bin, ['tunnel', '--protocol', 'http2', '--no-autoupdate', '--url', `http://127.0.0.1:${port}`], {
    stdio: ['ignore', 'pipe', 'pipe'],
    env,
  });
  const onExitCleanup = () => { try { child.kill('SIGTERM'); } catch { /* exited */ } };
  process.on('exit', onExitCleanup);

  let logs = '', settleTimer = null;
  const timeout = setTimeout(() => {
    if (state !== 'starting' || closed) return;
    state = 'error';
    error = '公网链接生成超时，请检查本机互联网连接后重试。';
    try { child.kill('SIGTERM'); } catch { /* ignore */ }
    onError?.(error);
  }, 20000);
  timeout.unref?.();

  const onChunk = chunk => {
    if (closed || state === 'ready') return;
    logs = (logs + chunk.toString('utf8')).slice(-8192);
    const match = logs.match(URL_RE);
    if (!match || origin) return;
    origin = match[0].toLowerCase();
    url = `${origin}/join?code=${encodeURIComponent(code)}`;
    clearTimeout(timeout);
    // Give Cloudflare's edge DNS a brief moment before advertising the link, unless running under a test mock.
    const delay = process.env.RIVER_LAB_CLOUDFLARED ? 0 : 500;
    settleTimer = setTimeout(() => {
      if (closed) return;
      state = 'ready'; error = '';
      onReady?.({ origin, url });
    }, delay);
  };
  child.stdout?.on('data', onChunk);
  child.stderr?.on('data', onChunk);
  child.once('error', () => {
    if (closed) return;
    clearTimeout(timeout); clearTimeout(settleTimer);
    state = 'error'; error = '无法启动公网隧道进程。';
    onError?.(error);
  });
  child.once('exit', () => {
    process.off('exit', onExitCleanup);
    if (closed) return;
    clearTimeout(timeout); clearTimeout(settleTimer);
    if (state !== 'error') {
      state = 'error'; origin = ''; url = '';
      error = '异地公网隧道已断开，可重新开关「异地公网链接」恢复。';
      onError?.(error);
    }
  });

  return {
    status: () => ({ enabled: !closed, state, origin, url, error }),
    async close() {
      if (closed) return;
      closed = true; state = 'off'; origin = ''; url = ''; error = '';
      clearTimeout(timeout); clearTimeout(settleTimer);
      process.off('exit', onExitCleanup);
      if (child.exitCode !== null) return;
      await new Promise(resolve => {
        const force = setTimeout(() => { try { child.kill('SIGKILL'); } catch { /* */ } resolve(); }, 400);
        child.once('exit', () => { clearTimeout(force); resolve(); });
        try { child.kill('SIGTERM'); } catch { clearTimeout(force); resolve(); }
      });
    },
  };
}
