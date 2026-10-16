import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const HOST = '127.0.0.1';
const PORT = 8081;
const MAX_BODY = 100 * 1024;
const REVIEW_API_URL = 'https://llm-proxy.ftai.chat/v1/chat/completions';
const REVIEW_MODEL = 'gemini-4-argon';

async function hiddenConfiguration() {
  process.stdout.write('Ready for local AI configuration JSON on stdin (input is hidden).\n');
  const wasRaw = Boolean(process.stdin.isRaw);
  if (process.stdin.isTTY) process.stdin.setRawMode(true);
  try {
    return await new Promise((resolve, reject) => {
      let input = '';
      const cleanup = () => {
        process.stdin.off('data', onData);
        process.stdin.off('end', onEnd);
        process.stdin.off('error', onError);
        process.stdin.pause();
      };
      const finish = () => {
        cleanup();
        try { resolve(JSON.parse(input.split(/[\r\n]/, 1)[0])); }
        catch { reject(new Error('Invalid startup configuration.')); }
      };
      const onData = chunk => {
        input += chunk.toString('utf8');
        if (input.length > 8192 || input.includes('\u0003')) {
          cleanup();
          reject(new Error('Startup configuration was cancelled or too long.'));
        } else if (/[\r\n]/.test(input)) finish();
      };
      const onEnd = () => finish();
      const onError = () => { cleanup(); reject(new Error('Could not read startup configuration.')); };
      process.stdin.on('data', onData);
      process.stdin.once('end', onEnd);
      process.stdin.once('error', onError);
      process.stdin.resume();
    });
  } finally {
    if (process.stdin.isTTY) process.stdin.setRawMode(wasRaw);
  }
}

function configuration(value) {
  const key = value?.REVIEW_API_KEY;
  if (typeof key !== 'string' || !key.trim() || key.length > 4096 || /[^\x20-\x7e]/.test(key)) {
    throw new Error('A valid REVIEW_API_KEY is required, or start with --no-ai.');
  }
  if ((value.REVIEW_API_URL && value.REVIEW_API_URL !== REVIEW_API_URL)
    || (value.REVIEW_MODEL && value.REVIEW_MODEL !== REVIEW_MODEL)) {
    throw new Error('The review service configuration does not match this game.');
  }
  return { REVIEW_API_KEY: key.trim(), REVIEW_API_URL, REVIEW_MODEL };
}

async function main() {
  if (process.argv.slice(2).some(arg => arg !== '--no-ai')) throw new Error('Use node local-server.mjs [--no-ai].');
  const env = process.argv.includes('--no-ai') ? {} : configuration(process.env.REVIEW_API_KEY ? process.env : await hiddenConfiguration());
  const root = path.dirname(fileURLToPath(import.meta.url));
  const source = await readFile(path.join(root, 'dist/server/index.js'), 'utf8');
  const worker = (await import(`data:text/javascript;base64,${Buffer.from(source).toString('base64')}`)).default;
  const server = http.createServer(async (incoming, outgoing) => {
    if (![`127.0.0.1:${PORT}`, `localhost:${PORT}`].includes(incoming.headers.host)
      || !incoming.url?.startsWith('/') || incoming.url.startsWith('//')) {
      outgoing.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
      outgoing.end('Local access only.');
      return;
    }
    try {
      let size = 0;
      const chunks = [];
      for await (const chunk of incoming) {
        size += chunk.length;
        if (size <= MAX_BODY) chunks.push(chunk);
      }
      if (size > MAX_BODY) {
        outgoing.writeHead(413, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
        outgoing.end(JSON.stringify({ error: '牌谱过长，请缩短后重试。' }));
        return;
      }
      const url = `http://${incoming.headers.host}${incoming.url}`;
      const headers = new Headers();
      for (const [name, value] of Object.entries(incoming.headers)) {
        if (Array.isArray(value)) value.forEach(item => headers.append(name, item));
        else if (value !== undefined) headers.set(name, value);
      }
      const hasBody = !['GET', 'HEAD'].includes(incoming.method);
      const request = new Request(url, { method: incoming.method, headers, ...(hasBody ? { body: Buffer.concat(chunks) } : {}) });
      const response = await worker.fetch(request, env);
      outgoing.writeHead(response.status, Object.fromEntries(response.headers));
      outgoing.end(Buffer.from(await response.arrayBuffer()));
    } catch {
      if (!outgoing.headersSent) outgoing.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
      outgoing.end(JSON.stringify({ error: '本地服务暂时无法处理请求，请重试。' }));
    }
  });
  server.requestTimeout = 65000;
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(PORT, HOST, resolve);
  });
  process.stdout.write(`RIVER LAB ready: http://${HOST}:${PORT}/ (${env.REVIEW_API_KEY ? 'AI review configured' : 'local review only'})\n`);
}

main().catch(() => {
  process.stderr.write('Could not start RIVER LAB. Check the configuration, built files, and whether port 8081 is free.\n');
  process.exitCode = 1;
});
