// Run every test file in tests/ (and the Mac bundle smoke test when the app is built).
import { readdir, access } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const files = (await readdir(dir)).filter(f => f.endsWith('.test.mjs')).sort().map(f => path.join(dir, f));
try { await access(path.join(dir, '..', 'desktop', "Justinian's Chips.app", 'Contents', 'Resources', 'node')); files.push(path.join(dir, '..', 'desktop', 'bundle.test.mjs')); } catch { /* app not built */ }
let failed = 0;
for (const file of files) {
  const start = Date.now();
  const r = spawnSync(process.execPath, [file], { encoding: 'utf8' });
  const ok = r.status === 0;
  if (!ok) failed++;
  const last = (r.stdout.trim().split('\n').at(-1) || '').slice(0, 150);
  console.log(`${ok ? '✓' : '✗'} ${path.basename(file).padEnd(22)} ${((Date.now() - start) / 1000).toFixed(1).padStart(5)}s  ${ok ? last : (r.stderr || r.stdout).trim().split('\n').slice(0, 6).join('\n    ')}`);
}
console.log(failed ? `\n${failed} test file(s) failed` : `\nAll ${files.length} test files passed.`);
process.exitCode = failed ? 1 : 0;
