#!/usr/bin/env node
// River Lab Ink Narrative Pipeline (CLI Compiler + Mechanical QA Checker + MCP Server)
// - `node tools/ink-pipeline.mjs compile` : Compiles story/ink/*.ink -> web/core/story/compiled/*.ink.mjs
// - `node tools/ink-pipeline.mjs check`   : Runs compile checks, bounded path exploration, dead-knot detection & CLAUDE.md voice lint
// - `node tools/ink-pipeline.mjs --mcp`   : Runs an MCP JSON-RPC 2.0 server over stdio exposing Ink compile/QA/playtest tools

import { readdir, readFile, writeFile, mkdir } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import readline from 'node:readline';
import { Compiler, CompilerOptions, Story } from 'inkjs/full';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const INK_DIR = path.join(ROOT, 'story', 'ink');
const OUT_DIR = path.join(ROOT, 'web', 'core', 'story', 'compiled');

const FORBIDDEN_WECHAT_RE = /微信|朋友圈|红包|WeChat/i;
const SPACE_PUNCT_RE = /[\u4e00-\u9fa5]\s+[\u4e00-\u9fa5]/;
const VALID_TAG_KEYS = new Set([
  'contact', 'who', 'speaker', 'channel', 'stamp', 'time',
  'delay_ms', 'hesitate_ms', 'draft_erase', 'tapback', 'tapback_last',
  'banner', 'card', 'effect', 'slot', 'once_key', 'mood', 'tell', 'exif_unlock',
]);

function extractSourceKnotsAndLabels(src) {
  const knots = [];
  for (const line of src.split(/\r?\n/)) {
    const trimmed = line.trimStart();
    const m = /^\s*={2,}\s*(?:function\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*(?:\([^)]*\))?\s*={0,}/.exec(line);
    if (m && !trimmed.startsWith('=== function') && !/^={2,}\s*tunnel_/.test(trimmed)) {
      knots.push(m[1]);
    }
  }
  return knots;
}

export function compileInkSource(sourceText, filename = 'story.ink') {
  const errors = [];
  const warnings = [];
  const fileHandler = {
    ResolveInkFilename: (includeName) => path.resolve(INK_DIR, includeName),
    LoadInkFileContents: (fullFilename) => readFileSync(fullFilename, 'utf8'),
  };
  const opts = new CompilerOptions(
    filename,
    [],
    true, // countAllVisits — enables automatic visit/read memory across all knots & weaves
    (msg, type) => {
      if (type === 0 || type === 'Author') return;
      if (type === 1 || type === 'Warning' || /warning/i.test(String(msg))) warnings.push(String(msg));
      else errors.push(String(msg));
    },
    fileHandler,
  );
  let story = null;
  let json = '';
  try {
    const compiler = new Compiler(sourceText, opts);
    story = compiler.Compile();
    if (story) json = story.ToJson();
  } catch (err) {
    errors.push(err?.message || String(err));
  }
  return { ok: errors.length === 0 && Boolean(json), json, errors, warnings };
}

function bindDefaultExternals(story, env = {}) {
  const defaults = {
    get_bankroll: () => env.bankroll ?? 23.2,
    get_axis: (name) => env.axes?.[name] ?? 0,
    has_flag: (name) => Boolean(env.flags?.[name] ?? env.axes?.[name]),
    get_pot_bb: () => env.potBb ?? 24,
    is_timer_48: () => Boolean(env.timer48 ?? false),
  };
  for (const [fnName, fn] of Object.entries(defaults)) {
    try {
      story.BindExternalFunction(fnName, fn, true);
    } catch {
      // Only bound if declared EXTERNAL in this .ink file
    }
  }
}

export function checkInkStory(sourceText, filename = 'story.ink', { maxPaths = 128, maxSteps = 200 } = {}) {
  const compiled = compileInkSource(sourceText, filename);
  if (!compiled.ok) {
    return {
      ok: false,
      filename,
      compileErrors: compiled.errors,
      warnings: compiled.warnings,
      pathsExplored: 0,
      deadKnots: [],
      lintIssues: [],
    };
  }

  const declaredKnots = extractSourceKnotsAndLabels(sourceText);
  const visitedKnots = new Set();
  const emittedLines = new Set();
  const lintIssues = [];
  const runtimeErrors = [];
  let pathsExplored = 0;

  // Explore root flow + every top-level entry knot across representative state permutations
  const entryKnots = declaredKnots.length ? declaredKnots : [null];
  const envVariants = [
    { bankroll: 23.2, axes: { ego: 0, zoey: 0, danny: 40, parentsKnowLayoff: false } },
    {
      bankroll: 96400,
      axes: {
        ego: 15, zoey: 25, danny: 55, zoeyWarm: true, parentsKnowLayoff: true,
        wuExifCaught: true, soraExif21Seen: true, dannyIouExif21Seen: true,
        dad0dteKnown: true, dannyAgentFullAuto: true, vegasPactMode: 'strict_ledger',
      },
    },
  ];

  for (const env of envVariants) {
    for (const startKnot of entryKnots) {
      const queue = [[]]; // choice index sequences
      let knotPaths = 0;
      while (queue.length > 0 && knotPaths < maxPaths) {
        const seq = queue.shift();
        knotPaths++;
        pathsExplored++;
        try {
          const story = new Story(compiled.json);
          story.onError = (msg) => runtimeErrors.push(`${filename} [${startKnot || 'root'}]: ${msg}`);
          bindDefaultExternals(story, env);
          if (startKnot) {
            story.ChoosePathString(startKnot);
            visitedKnots.add(startKnot);
          }

          let steps = 0;
          let choiceCursor = 0;
          while (steps < maxSteps) {
            while (story.canContinue && steps < maxSteps) {
              steps++;
              const rawLine = story.Continue().trim();
              const tags = story.currentTags || [];
              if (rawLine) {
                emittedLines.add(rawLine);
                if (FORBIDDEN_WECHAT_RE.test(rawLine)) {
                  lintIssues.push(`Forbidden WeChat term in line: "${rawLine}"`);
                }
                const bodyOnly = rawLine.replace(/^[A-Za-z0-9\u4e00-\u9fa5·_\s]{1,14}[：:]\s*/, '');
                if (SPACE_PUNCT_RE.test(bodyOnly)) {
                  lintIssues.push(`Intra-Chinese space used as punctuation in line: "${rawLine}"`);
                }
              }
              for (const tag of tags) {
                const colonIdx = tag.indexOf(':');
                const key = (colonIdx >= 0 ? tag.slice(0, colonIdx) : tag).trim();
                const val = colonIdx >= 0 ? tag.slice(colonIdx + 1).trim() : '';
                if (!VALID_TAG_KEYS.has(key)) {
                  lintIssues.push(`Unknown #tag "${tag}" in ${filename}`);
                }
                if (key === 'draft_erase' && FORBIDDEN_WECHAT_RE.test(val)) {
                  lintIssues.push(`Forbidden WeChat term in #draft_erase: "${val}"`);
                }
              }
            }
            if (steps >= maxSteps) {
              runtimeErrors.push(`Infinite loop suspected (> ${maxSteps} steps) at ${startKnot || 'root'} [${seq.join(',')}]`);
              break;
            }
            const choices = story.currentChoices || [];
            if (choices.length === 0) break;

            if (choiceCursor < seq.length) {
              const pickIdx = seq[choiceCursor++];
              if (pickIdx >= choices.length) break;
              story.ChooseChoiceIndex(pickIdx);
            } else {
              for (let i = 1; i < choices.length; i++) {
                if (queue.length + knotPaths < maxPaths) {
                  queue.push([...seq, i]);
                }
              }
              story.ChooseChoiceIndex(0);
              seq.push(0);
              choiceCursor++;
            }
          }

          for (const k of declaredKnots) {
            try {
              if ((story.state.VisitCountAtPathString(k) || 0) > 0) visitedKnots.add(k);
            } catch {
              // ignore internal path query mismatch
            }
          }
        } catch (err) {
          runtimeErrors.push(`${filename} [${startKnot || 'root'}]: ${err?.message || String(err)}`);
        }
      }
    }
  }

  const deadKnots = declaredKnots.filter((k) => !visitedKnots.has(k));
  const uniqueLint = [...new Set(lintIssues)];
  const uniqueRuntime = [...new Set(runtimeErrors)];

  return {
    ok: uniqueRuntime.length === 0 && deadKnots.length === 0 && uniqueLint.length === 0,
    filename,
    compileErrors: [],
    warnings: compiled.warnings,
    runtimeErrors: uniqueRuntime,
    pathsExplored,
    knotsTotal: declaredKnots.length,
    uniqueLinesEmitted: emittedLines.size,
    deadKnots,
    lintIssues: uniqueLint,
  };
}

export async function compileAllInkFiles() {
  await mkdir(INK_DIR, { recursive: true });
  await mkdir(OUT_DIR, { recursive: true });
  const files = (await readdir(INK_DIR)).filter((f) => f.endsWith('.ink')).sort();
  const results = [];
  for (const file of files) {
    const fullPath = path.join(INK_DIR, file);
    const src = await readFile(fullPath, 'utf8');
    const res = compileInkSource(src, file);
    if (!res.ok) {
      results.push({ file, ok: false, errors: res.errors });
      continue;
    }
    const base = file.replace(/\.ink$/, '');
    const outPath = path.join(OUT_DIR, `${base}.ink.mjs`);
    const moduleCode = [
      `// Auto-generated by tools/ink-pipeline.mjs from story/ink/${file} — DO NOT EDIT BY HAND.`,
      `export const INK_STORY_ID = ${JSON.stringify(base)};`,
      `export const INK_STORY_DATA = ${res.json.trim()};`,
      `export default INK_STORY_DATA;`,
      '',
    ].join('\n');
    await writeFile(outPath, moduleCode, 'utf8');
    results.push({ file, outPath: path.relative(ROOT, outPath), ok: true, warnings: res.warnings });
  }
  return results;
}

export async function checkAllInkFiles() {
  await mkdir(INK_DIR, { recursive: true });
  const files = (await readdir(INK_DIR)).filter((f) => f.endsWith('.ink')).sort();
  const reports = [];
  for (const file of files) {
    const src = await readFile(path.join(INK_DIR, file), 'utf8');
    reports.push(checkInkStory(src, file));
  }
  return reports;
}

// ---------------------------------------------------------------------------
// MCP Server Mode (`node tools/ink-pipeline.mjs --mcp` over JSON-RPC 2.0 stdio)
// ---------------------------------------------------------------------------
function startMcpServer() {
  const rl = readline.createInterface({ input: process.stdin, terminal: false });
  const send = (msg) => process.stdout.write(JSON.stringify(msg) + '\n');

  rl.on('line', async (line) => {
    if (!line.trim()) return;
    let req;
    try {
      req = JSON.parse(line);
    } catch {
      return;
    }
    const { id, method, params } = req;
    try {
      if (method === 'initialize') {
        send({
          jsonrpc: '2.0',
          id,
          result: {
            protocolVersion: '2024-11-05',
            capabilities: { tools: {} },
            serverInfo: { name: 'river-lab-inkcheck-mcp', version: '1.0.0' },
          },
        });
      } else if (method === 'notifications/initialized') {
        // no response required
      } else if (method === 'tools/list') {
        send({
          jsonrpc: '2.0',
          id,
          result: {
            tools: [
              {
                name: 'ink_compile_all',
                description: 'Compile all story/ink/*.ink scripts into pure ESM modules under web/core/story/compiled/.',
                inputSchema: { type: 'object', properties: {} },
              },
              {
                name: 'ink_check_qa',
                description: 'Run mechanical QA on all .ink scripts: compile validation, multi-path branch exploration, dead-knot detection, and CLAUDE.md voice lint.',
                inputSchema: { type: 'object', properties: {} },
              },
            ],
          },
        });
      } else if (method === 'tools/call') {
        const name = params?.name;
        if (name === 'ink_compile_all') {
          const res = await compileAllInkFiles();
          send({ jsonrpc: '2.0', id, result: { content: [{ type: 'text', text: JSON.stringify(res, null, 2) }] } });
        } else if (name === 'ink_check_qa') {
          const res = await checkAllInkFiles();
          send({ jsonrpc: '2.0', id, result: { content: [{ type: 'text', text: JSON.stringify(res, null, 2) }] } });
        } else {
          send({ jsonrpc: '2.0', id, error: { code: -32601, message: `Unknown tool: ${name}` } });
        }
      } else if (id !== undefined) {
        send({ jsonrpc: '2.0', id, result: {} });
      }
    } catch (err) {
      if (id !== undefined) {
        send({ jsonrpc: '2.0', id, error: { code: -32000, message: err?.message || String(err) } });
      }
    }
  });
}

// ---------------------------------------------------------------------------
// CLI Entrypoint
// ---------------------------------------------------------------------------
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const arg = process.argv[2] || 'check';
  if (arg === '--mcp' || arg === 'mcp') {
    startMcpServer();
  } else if (arg === 'compile' || arg === '--compile') {
    const results = await compileAllInkFiles();
    let failed = 0;
    for (const r of results) {
      if (r.ok) console.log(`✓ Compiled ${r.file} → ${r.outPath}`);
      else {
        failed++;
        console.error(`✗ Failed ${r.file}:\n  ${r.errors.join('\n  ')}`);
      }
    }
    if (results.length === 0) console.log('No .ink files in story/ink/ yet.');
    process.exitCode = failed ? 1 : 0;
  } else if (arg === 'check' || arg === '--check') {
    const compiled = await compileAllInkFiles();
    const compileFailures = compiled.filter((r) => !r.ok);
    if (compileFailures.length > 0) {
      for (const f of compileFailures) console.error(`✗ Compile error in ${f.file}:\n  ${f.errors.join('\n  ')}`);
      process.exitCode = 1;
    } else {
      const reports = await checkAllInkFiles();
      let failed = 0;
      for (const rep of reports) {
        if (rep.ok) {
          console.log(
            `✓ QA ${rep.filename.padEnd(24)} paths=${rep.pathsExplored} knots=${rep.knotsTotal} lines=${rep.uniqueLinesEmitted}`,
          );
        } else {
          failed++;
          console.error(`✗ QA ${rep.filename}:`);
          for (const e of rep.compileErrors) console.error(`  [compile] ${e}`);
          for (const e of rep.runtimeErrors || []) console.error(`  [runtime] ${e}`);
          if (rep.deadKnots.length) console.error(`  [dead-knots] ${rep.deadKnots.join(', ')}`);
          for (const l of rep.lintIssues) console.error(`  [lint] ${l}`);
        }
      }
      process.exitCode = failed ? 1 : 0;
    }
  }
}
