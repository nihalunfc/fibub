// Runs every maths check in tests/research2/ (research tools batch 2: one standalone script per tool).
//
// !!! TWO TRAPS FOR TEST WRITERS (calibration log item 207) !!!
// Files here are STANDALONE scripts (this runner passes them nothing), so they have their own `ok`/`near` helpers.
// But the same checks are often ported to tests/sci-tools/<id>.mjs, where the runner (tests/sci.mjs) passes
// `(check, h)` and these two traps apply:
//  1. `h.near(...)` and `h.rel(...)` REGISTER THEIR OWN pass/fail. Never wrap one in `check()`. They now return a
//     boolean too, so a wrapped call is redundant rather than a false failure, but write them on their own line.
//  2. Several libs declare a local `h` that shadows the helper (micromagnetics, particle-detectors, zeeman-stark,
//     matrix-console...). Name the helper argument `hh` in any file that also needs an `h` of its own.
// Where checks live: see tests/README.md.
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
