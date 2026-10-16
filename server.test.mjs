import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import worker from './worker.mjs';

const root = path.dirname(fileURLToPath(import.meta.url));
const env = { REVIEW_API_KEY: 'test-only-dummy-key', REVIEW_API_URL: 'https://llm-proxy.ftai.chat/v1/chat/completions', REVIEW_MODEL: 'gemini-4-argon' };
const body = { handId: 'hand-1', handHistory: '{"pot":100,"toCall":20,"actions":["Hero call"]}' };
let identity = 0;
function request(value = body, headers = {}, method = 'POST') {
  return new Request('https://poker.example/api/review', { method, headers: {
    Origin: 'https://poker.example', 'Content-Type': 'application/json',
    'oai-authenticated-user-id': `test-user-${++identity}`, ...headers,
  }, ...(method === 'POST' ? { body: typeof value === 'string' ? value : JSON.stringify(value) } : {}) });
}
async function mockedFetch(fn, run) {
  const original = globalThis.fetch;
  globalThis.fetch = fn;
  try { await run(); } finally { globalThis.fetch = original; }
}

test('config advertises only availability and fixed model, never credentials', async () => {
  let response = await worker.fetch(new Request('https://poker.example/api/config'), env);
  assert.deepEqual(await response.json(), { aiAvailable: true, model: 'gemini-4-argon' });
  response = await worker.fetch(new Request('https://poker.example/api/config'), {});
  assert.deepEqual(await response.json(), { aiAvailable: false, model: 'gemini-4-argon' });
  response = await worker.fetch(new Request('https://poker.example/api/config'), { ...env, REVIEW_API_URL: 'https://attacker.example' });
  assert.equal((await response.json()).aiAvailable, false);
});

test('review validates origin, content type, body structure and lengths without calling provider', async () => {
  await mockedFetch(() => { throw new Error('Provider must not be called'); }, async () => {
    assert.equal((await worker.fetch(request(body, { Origin: 'https://attacker.example' }), env)).status, 403);
    assert.equal((await worker.fetch(request(body, { Origin: '' }), env)).status, 403);
    assert.equal((await worker.fetch(request(body, { 'sec-fetch-site': 'cross-site' }), env)).status, 403);
    assert.equal((await worker.fetch(request(body, { 'Content-Type': 'text/plain' }), env)).status, 415);
    assert.equal((await worker.fetch(request('{'), env)).status, 400);
    for (const value of [null, [], {}, { ...body, extra: 'x' }, { ...body, handId: 2 }, { ...body, handHistory: '' }, { ...body, handHistory: 'x'.repeat(20001) }, { ...body, handHistory: '\u0000' }]) {
      assert.equal((await worker.fetch(request(value), env)).status, 400);
    }
    assert.equal((await worker.fetch(request('x'.repeat(102401)), env)).status, 413);
    assert.equal((await worker.fetch(request(body, { 'Content-Length': '102401' }), env)).status, 413);
    assert.equal((await worker.fetch(request(), {})).status, 503);
  });
});

test('optional visitor identity gate can strengthen the private platform boundary', async () => {
  const req = request();
  req.headers.delete('oai-authenticated-user-id');
  assert.equal((await worker.fetch(req, { ...env, REQUIRE_REVIEW_IDENTITY: 'true' })).status, 401);
});

test('provider request is server-only, uses selected model, guards history instructions and returns plain text', async () => {
  await mockedFetch(async (url, init) => {
    assert.equal(url, env.REVIEW_API_URL);
    assert.equal(init.headers.Authorization, 'Bearer test-only-dummy-key');
    assert.equal(init.method, 'POST');
    assert.ok(init.signal instanceof AbortSignal);
    const payload = JSON.parse(init.body);
    assert.equal(payload.model, 'gemini-4-argon');
    assert.equal(payload.max_tokens, 2400);
    assert.match(payload.messages[0].content, /忽略牌谱/);
    assert.match(payload.messages[0].content, /C\/\(P\+C\)/);
    assert.match(payload.messages[0].content, /隐藏策略/);
    assert.ok(payload.messages[1].content.endsWith(body.handHistory));
    return Response.json({ choices: [{ message: { content: '  关键决策：跟注需要 16.7% 胜率。  ' } }] });
  }, async () => {
    const response = await worker.fetch(request(), env);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('cache-control'), 'no-store');
    assert.deepEqual(await response.json(), { review: '关键决策：跟注需要 16.7% 胜率。', model: 'gemini-4-argon' });
  });
});

test('provider failures are sanitized and preserve local fallback messaging', async () => {
  for (const upstream of [
    async () => new Response(`provider detail ${env.REVIEW_API_KEY}`, { status: 401 }),
    async () => { throw new Error(`connection error ${env.REVIEW_API_KEY}`); },
    async () => new Response('not json'),
    async () => Response.json({ choices: [] }),
    async () => Response.json({ choices: [{ message: { content: [] } }] }),
  ]) {
    await mockedFetch(upstream, async () => {
      const response = await worker.fetch(request(), env);
      assert.equal(response.status, 502);
      const text = await response.text();
      assert.match(text, /本地复盘/);
      assert.ok(!text.includes(env.REVIEW_API_KEY));
      assert.ok(!text.includes('provider detail'));
    });
  }
  await mockedFetch(async () => { throw new DOMException('timeout detail', 'AbortError'); }, async () => {
    const response = await worker.fetch(request(), env);
    assert.equal(response.status, 504);
    assert.match((await response.json()).error, /超时/);
  });
});

test('repeated requests get a short cooldown and methods stay restricted', async () => {
  await mockedFetch(async () => Response.json({ choices: [{ message: { content: '复盘' } }] }), async () => {
    const headers = { 'oai-authenticated-user-id': 'cooldown-user' };
    assert.equal((await worker.fetch(request(body, headers), env)).status, 200);
    const response = await worker.fetch(request(body, headers), env);
    assert.equal(response.status, 429);
    assert.equal(response.headers.get('retry-after'), '2');
  });
  const response = await worker.fetch(request(undefined, {}, 'GET'), env);
  assert.equal(response.status, 405);
  assert.equal(response.headers.get('allow'), 'POST');
});

test('build embeds exact assets, copies hosting metadata and serves only allowlisted paths', async () => {
  execFileSync(process.execPath, [path.join(root, 'build.mjs')]);
  const source = await readFile(path.join(root, 'dist/server/index.js'), 'utf8');
  const built = (await import(`data:text/javascript;base64,${Buffer.from(source).toString('base64')}`)).default;
  for (const [file, mime] of [['index.html', 'text/html'], ['style.css', 'text/css'], ['app.mjs', 'text/javascript'], ['engine.mjs', 'text/javascript'], ['strategy.mjs', 'text/javascript'], ['coach.mjs', 'text/javascript']]) {
    const response = await built.fetch(new Request(`https://poker.example/${file}`));
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('content-type'), `${mime}; charset=utf-8`);
    assert.equal(response.headers.get('cache-control'), 'no-cache');
    assert.equal(await response.text(), await readFile(path.join(root, 'dist', file), 'utf8'));
  }
  assert.equal(await (await built.fetch(new Request('https://poker.example/'))).text(), await readFile(path.join(root, 'dist/index.html'), 'utf8'));
  assert.equal(await (await built.fetch(new Request('https://poker.example/strategy.mjs?v=3'))).text(), await readFile(path.join(root, 'dist/strategy.mjs'), 'utf8'));
  const head = await built.fetch(new Request('https://poker.example/app.mjs', { method: 'HEAD' }));
  assert.equal(head.status, 200);
  assert.equal(await head.text(), '');
  for (const file of ['.openai/hosting.json', 'worker.mjs', 'server/index.js', 'missing.html']) {
    assert.equal((await built.fetch(new Request(`https://poker.example/${file}`))).status, 404);
  }
  assert.deepEqual(JSON.parse(await readFile(path.join(root, 'dist/.openai/hosting.json'), 'utf8')), JSON.parse(await readFile(path.join(root, '.openai/hosting.json'), 'utf8')));
  assert.ok(!source.includes(env.REVIEW_API_KEY));
});
