// Runs every maths check in tests/research2/ (research tools batch 2: one standalone script per tool).
import { readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
const dir = new URL('./research2/', import.meta.url);
let bad = 0;
for (const f of readdirSync(dir).filter((f) => f.endsWith('.mjs')).sort()) {
  const r = spawnSync(process.execPath, [new URL(f, dir).pathname], { encoding: 'utf8' });
  const fails = (r.stdout.match(/^FAIL.*$/gm) || []);
  console.log(`${r.status === 0 ? 'PASS' : 'FAIL'}  research2/${f}${fails.length ? '\n  ' + fails.join('\n  ') : ''}`);
  if (r.status !== 0) { bad++; if (!fails.length) console.log(r.stdout.slice(-800), r.stderr.slice(-800)); }
}
console.log(bad ? `${bad} research2 files FAILED` : 'research2: ALL PASS');
process.exit(bad ? 1 : 0);
