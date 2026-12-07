// Checks for src/lib/sci/random-matrices.ts against scipy (Airy functions, quadrature), numpy sampling (reference file written by a scratch script)
// and exact textbook identities. Run with `node tests/research2/random-matrices.mjs`.
import { readFileSync } from 'node:fs';
import * as M from '../../src/lib/sci/random-matrices.ts';
const REF = JSON.parse(readFileSync(new URL('./random-matrices.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const near = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol, `${msg} (got ${a}, want ${b})`);
// 1 Airy function and derivative against scipy.special.airy
{ let worst = 0; for (const [x, [a, ap]] of Object.entries(REF.airy)) { const r = M.airy(Number(x)); worst = Math.max(worst, Math.abs(r.ai - a), Math.abs(r.aip - ap)); } ok(worst < 1e-8, `Airy Ai and Ai' at 10 points (largest difference ${worst.toExponential(2)})`); }
// 2 Fredholm determinants F1, F2 against an independent numpy implementation
for (const s of [-3, -2, 0, 1.5]) { near(M.twFredholm(s, 2), REF.F2at[s], 1e-9, `Tracy-Widom F2(${s})`); near(M.twFredholm(s, 1), REF.F1at[s], 1e-9, `Tracy-Widom F1(${s})`); }
// 3 mean and variance of the three Tracy-Widom laws
for (const b of [1, 2, 4]) { const c = M.twCurve(b); const [m, v] = REF['tw' + b]; near(c.mean, m, 4e-3, `TW${b} mean`); near(c.variance, v, 8e-3, `TW${b} variance`); }
// 4 literature values (computed here, not copied into the tool)
near(M.twCurve(2).mean, -1.7711, 2e-3, 'TW2 mean is -1.7711'); near(M.twCurve(1).mean, -1.2065, 3e-3, 'TW1 mean is -1.2065');
// 5 r-ratio surmise integrals
for (const b of [1, 2, 4]) near(M.ratioSurmise(b), REF.surmise[b], 1e-5, `r-ratio surmise, beta = ${b}`);
near(M.ratioSurmise(0), 2 * Math.log(2) - 1, 1e-5, 'Poisson mean r = 2 ln 2 - 1');
// 6 sampled r-ratio against numpy direct GOE and GUE matrices (N = 100)
{ const o = M.run({ kind: 'goe', N: 100, samples: 300, seed: 1 }), g = M.run({ kind: 'gue', N: 100, samples: 300, seed: 2 });
  near(o.ratio.mean, REF.r_goe[0], 0.006, `GOE <r> from the tridiagonal model vs numpy matrices (se ${o.ratio.se.toFixed(4)})`); near(g.ratio.mean, REF.r_gue[0], 0.006, 'GUE <r> vs numpy matrices');
  const f = M.run({ kind: 'goe', N: 100, samples: 100, seed: 3, full: true }); near(f.ratio.mean, REF.r_goe[0], 0.01, 'GOE <r> from full matrices vs numpy matrices'); }
// 7 semicircle moments, Marchenko-Pastur moments
{ const R = new M.Rand(4); let m2 = 0, m4 = 0, c = 0; for (let k = 0; k < 200; k++) for (const x of M.gaussianTri(2, 100, R)) { m2 += x * x; m4 += x ** 4; c++; } near(m2 / c, 1, 0.02, 'GUE second moment is 1 (semicircle of radius 2)'); near(m4 / c, 2, 0.06, 'GUE fourth moment is 2');
  let s1 = 0, s2 = 0; c = 0; for (let k = 0; k < 200; k++) for (const x of M.wishartTri(1, 60, 120, R)) { s1 += x; s2 += x * x; c++; } near(s1 / c, REF.wish[0], 0.01, 'Wishart mean eigenvalue vs numpy'); near(s2 / c, REF.wish[1], 0.02, 'Wishart second moment 1 + c vs numpy (c = 1/2)'); }
// 8 density formulas integrate to 1
{ let s = 0; for (let i = 0; i < 4000; i++) s += M.semicircleDensity(-2 + (i + 0.5) * 0.001); near(s * 0.001, 1, 1e-4, 'semicircle density integrates to 1'); const [a, b] = M.mpEdges(0.5); s = 0; for (let i = 0; i < 20000; i++) s += M.mpDensity(a + (i + 0.5) * (b - a) / 20000, 0.5); near(s * (b - a) / 20000, 1, 2e-3, 'Marchenko-Pastur density integrates to 1'); near(M.mpCdf(b - 1e-9, 0.5), 1, 1e-4, 'MP CDF reaches 1'); }
// 9 circular ensembles
{ const U = M.haarUnitary(12, new M.Rand(8)); let worst = 0; for (let a = 0; a < 12; a++) for (let b = 0; b < 12; b++) { let re = 0, im = 0; for (let k = 0; k < 12; k++) { re += U.re[k * 12 + a] * U.re[k * 12 + b] + U.im[k * 12 + a] * U.im[k * 12 + b]; im += U.re[k * 12 + a] * U.im[k * 12 + b] - U.im[k * 12 + a] * U.re[k * 12 + b]; } worst = Math.max(worst, Math.abs(re - (a === b ? 1 : 0)), Math.abs(im)); } ok(worst < 1e-12, 'Haar unitary columns are orthonormal');
  // eigenphases of a known unitary: diagonal phases
  const re = new Float64Array(9), im = new Float64Array(9); [0.3, -2, 3.0].forEach((t, i) => { re[i * 3 + i] = Math.cos(t); im[i * 3 + i] = Math.sin(t); }); const ph = M.unitaryPhases({ re, im }, 3); near(Math.max(...[-2, 0.3, 3.0].map((t, i) => Math.abs(ph[i] - t))), 0, 1e-10, 'eigenphases of a diagonal unitary');
  const c = M.run({ kind: 'cue', N: 60, samples: 30, seed: 1 }); near(c.ratio.mean, REF.r_gue[0], 0.03, 'CUE <r> near GUE'); const s = M.run({ kind: 'cse', N: 30, samples: 30, seed: 2 }); ok(s.ratio.mean > 0.64 && s.ratio.mean < 0.71, `CSE <r> near the GSE value 0.674 (${s.ratio.mean.toFixed(3)})`); }
// 10 number variance and form factor of GUE against the exact asymptotics
{ const g = M.run({ kind: 'gue', N: 200, samples: 100, seed: 5 }); const i = g.nv.L.indexOf(3); near(g.nv.value[i], g.nv.theory[i], 0.04, 'GUE number variance at L = 3 vs (1/pi^2)(ln 2 pi L + gamma + 1)'); const k = g.ff.tau.findIndex((t) => Math.abs(t - 0.5) < 1e-9); near(g.ff.value[k], 0.5, 0.1, 'GUE form factor at tau = 0.5 is about tau'); const kp = g.ff.tau.findIndex((t) => Math.abs(t - 2) < 1e-9); near(g.ff.value[kp], 1, 0.12, 'GUE form factor plateaus at 1'); }
// 11 classify a pasted spectrum: random (Poisson) levels vs a GOE spectrum
{ const R = new M.Rand(9); const pois = Array.from({ length: 600 }, () => R.u() * 100); const c1 = M.classify(pois); near(c1.ratio, 0.386, 0.03, 'Poisson levels give <r> = 0.386'); ok(c1.verdict.includes('Poisson'), 'Poisson levels are called integrable');
  const goe = Array.from(M.gaussianTri(1, 600, R)); const c2 = M.classify(goe); near(c2.ratio, 0.53, 0.04, 'GOE levels give <r> about 0.53'); ok(c2.verdict.includes('chaotic'), 'GOE levels are called chaotic'); }
// 12 edge cases
{ let msg = ''; try { M.classify([1, 2, 3]); } catch (e) { msg = e.message; } ok(msg.includes('at least 20'), 'too few levels gives a message'); }
process.exit(fails ? 1 : 0);
