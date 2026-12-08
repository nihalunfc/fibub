// Checks for src/lib/sci/isotope-dilution.ts against sympy derivatives (exact symbolic sensitivities), scipy.stats.linregress and an
// independent python implementation of the IDMS equations (isotope-dilution.ref.json). Run with `node tests/research2/isotope-dilution.mjs`.
import { readFileSync } from 'node:fs';
import * as I from '../../src/lib/sci/isotope-dilution.ts';
const REF = JSON.parse(readFileSync(new URL('./isotope-dilution.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const near = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol * Math.max(1e-300, Math.abs(b)), `${msg} (got ${a}, want ${b})`);
near(I.single(REF.vals), REF.single, 1e-12, 'single IDMS concentration');
const inputs = Object.keys(REF.vals).map((k) => ({ key: k, label: k, unit: '', value: REF.vals[k], u: REF.us[k] }));
const b = I.budget(I.single, inputs);
for (const c of b.items) near(c.sens, REF.sens[c.key], 1e-6, `sensitivity d c / d ${c.key} against sympy`);
near(b.u, REF.uc, 1e-6, 'combined standard uncertainty');
near(b.U, 2 * REF.uc, 1e-6, 'expanded uncertainty with k = 2');
near(b.items.reduce((s, c) => s + c.share, 0), 100, 1e-9, 'variance shares add up to 100 %');
near(I.double(REF.v2), REF.double, 1e-12, 'double IDMS concentration');
const bd = I.budget(I.double, Object.keys(REF.v2).map((k) => ({ key: k, label: k, unit: '', value: REF.v2[k], u: 0.001 * REF.v2[k] })));
for (const c of bd.items) near(c.sens, REF.sensd[c.key], 1e-6, `double IDMS sensitivity to ${c.key}`);
// exactness: build a blend of known amounts and recover the amount
{ const Ax = 0.9, Bx = 0.1, Ay = 0.02, By = 0.98, nx = 3.7, ny = 1.9, R = (nx * Ax + ny * Ay) / (nx * Bx + ny * By);
  near(I.single({ cy: ny, mx: 1, my: 1, Rb: R, K: 1, Ax, Bx, Ay, By }), nx, 1e-12, 'a blend made from known amounts gives the sample amount back');
  near(I.blendRatio(ny / nx, Ax, Bx, Ay, By), R, 1e-12, 'blend ratio from the spike to sample amount ratio');
  near(I.spikeToSample(R, Ax, Bx, Ay, By), ny / nx, 1e-12, 'spike to sample amount ratio from the blend ratio'); }
for (const [r, e] of Object.entries(REF.emf)) near(I.emf(Number(r), 0.9, 0.1, 0.02, 0.98), e, 1e-9, `error magnification factor at R = ${r} against sympy`);
near(I.optimumRatio(0.9, 0.1, 0.02, 0.98), REF.ropt, 1e-12, 'optimum blend ratio is the geometric mean of sample and spike ratios');
{ const r0 = REF.ropt, e0 = I.emf(r0, 0.9, 0.1, 0.02, 0.98); ok(e0 < I.emf(r0 * 1.2, 0.9, 0.1, 0.02, 0.98) && e0 < I.emf(r0 / 1.2, 0.9, 0.1, 0.02, 0.98), 'the magnification factor is smallest at the optimum ratio'); }
const pts = I.parseCal(`0.5, 1.0, 0.52\n1.0, 1.0, 1.01\n2.0, 1.0, 2.05\n4.0, 1.0, 3.98\n8.0, 1.0, 8.10`), f = I.isCalibrate(pts);
near(f.slope, REF.cal.slope, 1e-12, 'internal-standard calibration slope'); near(f.intercept, REF.cal.intercept, 1e-12, 'intercept'); near(f.r2, REF.cal.r2, 1e-12, 'R squared');
near(f.se[0], REF.cal.se_slope, 1e-9, 'standard error of the slope'); near(f.se[1], REF.cal.se_int, 1e-9, 'standard error of the intercept'); near(f.s, REF.cal.s, 1e-12, 'residual standard deviation');
{ const u = I.isUnknown(f, 3.0, 3, 2.0); near(u.x0, REF.cal.x0, 1e-12, 'amount ratio of an unknown'); near(u.uX, REF.cal.ux, 1e-12, 'standard uncertainty of the amount ratio'); near(u.c, REF.cal.x0 * 2, 1e-12, 'concentration = amount ratio x standard added'); }
{ const z = I.isCalibrate(pts, true); near(z.slope, REF.cal.b0, 1e-12, 'through-zero slope'); near(z.s, REF.cal.s0, 1e-12, 'through-zero residual deviation'); }
ok(I.problems(0.5, 0.9, 0.1, 0.02, 0.98) === '' && I.problems(20, 0.9, 0.1, 0.02, 0.98).includes('must lie between'), 'a blend ratio outside the two materials is explained');
ok(I.problems(1, 0.9, 0.1, 0.9, 0.1).includes('almost the same'), 'a spike with the sample composition is refused');
try { I.isCalibrate([{ ca: 1, cis: 1, y: 1 }]); ok(false, 'two points refused'); } catch (e) { ok(e instanceof I.IdError, 'too few calibration lines give a friendly error'); }
{ const k = I.kFactor(1.2, 0.001, 1.19, 0.002); near(k.K, 1.2 / 1.19, 1e-12, 'K factor'); near(k.u, (1.2 / 1.19) * Math.hypot(0.001 / 1.2, 0.002 / 1.19), 1e-12, 'K factor uncertainty'); }
const fr = I.fromRatio(9); near(fr.A, 0.9, 1e-12, 'fractions from a ratio (A)'); near(fr.B, 0.1, 1e-12, 'fractions from a ratio (B)');
process.exit(fails ? 1 : 0);
