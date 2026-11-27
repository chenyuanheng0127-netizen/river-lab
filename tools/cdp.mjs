// Minimal Chrome DevTools Protocol driver for visual QA (no dependencies; Node ≥ 22 WebSocket).
// Usage: import { openPage } from './cdp.mjs'; const page = await openPage(url); await page.shot('x.png'); await page.close();
import { spawn } from 'node:child_process';
import { writeFile, mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const sleep = ms => new Promise(r => setTimeout(r, ms));

export async function openPage(url, { width = 1440, height = 900, port = 9333 + Math.floor(Math.random() * 400), log = true } = {}) {
  const profile = await mkdtemp(path.join(tmpdir(), 'rl-chrome-'));
  const chrome = spawn(CHROME, ['--headless=new', '--no-sandbox', ...(process.env.CDP_GPU ? process.env.CDP_GPU.split(' ') : ['--disable-gpu']), '--hide-scrollbars', '--mute-audio', '--autoplay-policy=no-user-gesture-required',
    `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, `--window-size=${width},${height}`, 'about:blank'], { stdio: 'ignore' });
  let targets;
  for (let i = 0; i < 80; i++) {
    try { targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); if (targets.some(t => t.type === 'page')) break; } catch { /* starting */ }
    await sleep(100);
  }
  const target = targets.find(t => t.type === 'page');
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 0;
  const pending = new Map(), logs = [], listeners = new Set();
  ws.onmessage = e => {
    const msg = JSON.parse(e.data);
    for (const fn of listeners) fn(msg);
    if (msg.id && pending.has(msg.id)) { const { resolve, reject } = pending.get(msg.id); pending.delete(msg.id); msg.error ? reject(new Error(msg.error.message)) : resolve(msg.result); return; }
    if (msg.method === 'Runtime.consoleAPICalled') {
      const text = msg.params.args.map(a => a.value ?? a.description ?? '').join(' ');
      logs.push(`[${msg.params.type}] ${text}`);
      if (log && ['error', 'warning'].includes(msg.params.type)) console.log(`  console.${msg.params.type}: ${text}`);
    }
    if (msg.method === 'Runtime.exceptionThrown') {
      const d = msg.params.exceptionDetails;
      const text = `${d.text} ${d.exception?.description || ''}`;
      logs.push(`[exception] ${text}`);
      if (log) console.log(`  EXCEPTION: ${text}`);
    }
  };
  const send = (method, params = {}) => new Promise((resolve, reject) => { const mid = ++id; pending.set(mid, { resolve, reject }); ws.send(JSON.stringify({ id: mid, method, params })); });
  await send('Runtime.enable');
  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url });
  await sleep(800);
  const page = {
    logs, send,
    async eval(expression) {
      const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
      return r.result.value;
    },
    async shot(file, clip) {
      const r = await send('Page.captureScreenshot', { format: 'png', ...(clip ? { clip: { ...clip, scale: 1 } } : {}) });
      await writeFile(file, Buffer.from(r.data, 'base64'));
      return file;
    },
    async key(key, code = key) {
      await send('Input.dispatchKeyEvent', { type: 'keyDown', key, code, windowsVirtualKeyCode: key.length === 1 ? key.toUpperCase().charCodeAt(0) : 0 });
      await send('Input.dispatchKeyEvent', { type: 'keyUp', key, code });
    },
    async click(selector) {
      const box = await page.eval(`(() => { const r = document.querySelector(${JSON.stringify(selector)})?.getBoundingClientRect(); return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; })()`);
      if (!box) throw new Error('no element ' + selector);
      await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: box.x, y: box.y, button: 'left', clickCount: 1 });
      await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: box.x, y: box.y, button: 'left', clickCount: 1 });
    },
    async waitFor(expression, timeout = 30000, every = 200) {
      const start = Date.now();
      while (Date.now() - start < timeout) { try { if (await page.eval(expression)) return true; } catch { /* retry */ } await sleep(every); }
      return false;
    },
    sleep,
    /** Record compositor frames for `ms` milliseconds; returns [{ t (s), data (base64 jpeg) }]. */
    async screencast(ms, { quality = 60, maxWidth, maxHeight } = {}) {
      const frames = [];
      const fn = msg => {
        if (msg.method !== 'Page.screencastFrame') return;
        frames.push({ t: msg.params.metadata.timestamp, data: msg.params.data });
        send('Page.screencastFrameAck', { sessionId: msg.params.sessionId }).catch(() => {});
      };
      listeners.add(fn);
      await send('Page.startScreencast', { format: 'jpeg', quality, everyNthFrame: 1, ...(maxWidth ? { maxWidth } : {}), ...(maxHeight ? { maxHeight } : {}) });
      await sleep(ms);
      await send('Page.stopScreencast');
      listeners.delete(fn);
      return frames;
    },
    async close() { try { ws.close(); } catch { /* */ } chrome.kill('SIGKILL'); },
  };
  return page;
}
