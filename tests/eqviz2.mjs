// Runs the maths checks for the equation visualisers batch 2 (#T1323-#T1337): node tests/eqviz2.mjs
import { readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const dir = fileURLToPath(new URL('./eqviz2/', import.meta.url));
let failed = 0;
for (const f of readdirSync(dir).filter((f) => f.endsWith('.mjs')).sort()) {
  try { const out = execFileSync(process.execPath, [dir + f], { encoding: 'utf8' }); console.log(`ok  ${f} ${out.trim().split('\n').pop()}`); }
  catch (e) { failed++; console.log(`FAIL ${f}\n${e.stdout || ''}${e.stderr || ''}`); }
}
if (failed) { console.log(`${failed} eqviz2 file(s) failed`); process.exit(1); }
console.log('eqviz2: all files passed');
