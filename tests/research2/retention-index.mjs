// Checks for src/lib/sci/retention-index.ts against scipy.stats.linregress and an independent python implementation of the
// Kovats and van den Dool and Kratz formulas (retention-index.ref.json). Run with `node tests/research2/retention-index.mjs`.
import { readFileSync } from 'node:fs';
import * as R from '../../src/lib/sci/retention-index.ts';
const REF = JSON.parse(readFileSync(new URL('./retention-index.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const near = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${msg} (got ${a}, want ${b})`);
const { ladder } = R.parseLadder(R.EXAMPLE.ladder), t0 = REF.t0;
ok(ladder.length === 9 && ladder[0].n === 8, 'ladder text with "C8, 4.52" lines is read');
for (const [t, v] of Object.entries(REF.vdk)) near(R.retentionIndex(Number(t), ladder, t0, 'vdk').index, v, 1e-9, `van den Dool and Kratz index at ${t} min`);
for (const [t, v] of Object.entries(REF.kov)) near(R.retentionIndex(Number(t), ladder, t0, 'kovats').index, v, 1e-9, `Kovats index at ${t} min`);
const f = R.ladderFit(ladder, t0);
near(f.slope, REF.fit.slope, 1e-9, 'log t\' versus carbon number: slope'); near(f.intercept, REF.fit.intercept, 1e-9, 'intercept'); near(f.r2, REF.fit.r2, 1e-9, 'R squared');
near(f.se[0], REF.fit.se_slope, 1e-8, 'standard error of the slope'); near(f.se[1], REF.fit.se_int, 1e-8, 'standard error of the intercept');
for (const [t, v] of Object.entries(REF.fitidx)) near(R.indexFromFit(Number(t), t0, f), v, 1e-9, `regression index at ${t} min`);
near(R.expectedTime(1100, ladder, t0, 'vdk'), REF.inv_vdk_1100, 1e-12, 'expected time from a VDK index');
near(R.expectedTime(1250, ladder, t0, 'kovats'), REF.inv_kov_1250, 1e-12, 'expected time from a Kovats index');
for (const m of ['kovats', 'vdk']) for (const idx of [905, 1000, 1234.5, 1500]) near(R.retentionIndex(R.expectedTime(idx, ladder, t0, m), ladder, t0, m).index, idx, 1e-9, `round trip ${m} ${idx}`);
near(R.retentionIndex(ladder[3].t, ladder, t0, 'kovats').index, 1100, 1e-9, 'an alkane has index 100 n');
const pr = R.columnConversion(R.parsePairs(R.EXAMPLE.pairs));
near(pr.slope, REF.conv.slope, 1e-9, 'column conversion slope'); near(pr.intercept, REF.conv.intercept, 1e-9, 'column conversion intercept'); near(pr.r2, REF.conv.r2, 1e-9, 'column conversion R squared');
near(R.deadTimeFromAlkanes(6.31, 8.37, 10.55), REF.dead, 1e-12, 'dead time from three alkanes');
ok(R.retentionIndex(3, ladder, t0, 'vdk').extrapolated && !R.retentionIndex(9, ladder, t0, 'vdk').extrapolated, 'times outside the ladder are flagged as extrapolated');
try { R.retentionIndex(1, ladder, 2, 'kovats'); ok(false, 'peak before the dead time is refused'); } catch (e) { ok(e instanceof R.RiError, 'a peak before the dead time gives a friendly error'); }
try { R.retentionIndex(5, [{ n: 8, t: 4 }], 1, 'vdk'); ok(false, 'one alkane is refused'); } catch (e) { ok(e instanceof R.RiError, 'a one-alkane ladder gives a friendly error'); }
const lib = R.parseLibrary(R.EXAMPLE.library);
ok(lib.length === 6 && lib[0].tol === 10, 'library lines with and without a tolerance'); ok(R.matchLibrary(1032, lib, 5)[0].name === 'limonene' && R.matchLibrary(1032, lib, 5).length === 1, 'library match picks limonene within the window');
ok(R.matchLibrary(1700, lib, 5).length === 0, 'no library hit outside the window');
process.exit(fails ? 1 : 0);
