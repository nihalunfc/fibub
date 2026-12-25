// Checks for src/lib/sci/anderson-localisation.ts against numpy (eigh), scipy (Bessel kicked rotor), exact results
// (clean chain, Aubry-Andre Lyapunov exponent ln(V/2), weak-disorder 1/(2(4-E^2)) var) and random-matrix values.
// Reference values come from numpy/scipy (tests/research2/ref/anderson-localisation.json, made by ref/anderson-localisation.py); run with `node tests/research2/anderson-localisation.mjs`.
import * as A from '../../src/lib/sci/anderson-localisation.ts';
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const maxd = (a, b) => Math.max(...Array.from(a, (x, i) => Math.abs(x - b[i])));
const eps = [0.3, -0.4, 0.1, 0.7, -0.2, 0.5, -0.6, 0.25, 0.0, 0.45];
// 1 open chain: tridiagonal eigen-solver and eigenvectors (numpy eigh)
let t = A.tridiagEig(eps, new Float64Array(9).fill(1), true);
const REF = JSON.parse((await import('node:fs')).readFileSync(new URL('./ref/anderson-localisation.json', import.meta.url), 'utf8'));
ok(maxd(t.values, REF.open_eig) < 1e-12, `open 10-site chain: all eigenvalues equal numpy (max diff ${maxd(t.values, REF.open_eig).toExponential(1)})`);
{ const n = 10, ipr = []; for (let j = 0; j < n; j++) { let s = 0; for (let i = 0; i < n; i++) s += t.vectors[i * n + j] ** 4; ipr.push(s); } ok(maxd(ipr, REF.open_ipr) < 1e-10, 'open chain: inverse participation ratios equal numpy'); }
// 2 periodic dense solver
{ const m = { kind: '1d', L: 10, W: 0, dist: 'box', periodic: true, beta: 0, phase: 0 }; const v = A.symEig(A.dense(m, eps), 10).values; ok(maxd(v, REF.per_eig) < 1e-12, 'periodic 10-site ring: eigenvalues equal numpy'); }
{ const m = { kind: '2d', L: 4, W: 0, dist: 'box', periodic: true, beta: 0, phase: 0 }; const v = A.symEig(A.dense(m, REF.eps2), 16).values; ok(maxd(v, REF.eig2) < 1e-12, '4 x 4 periodic square lattice with disorder: eigenvalues equal numpy'); }
{ const m = { kind: '3d', L: 3, W: 0, dist: 'box', periodic: true, beta: 0, phase: 0 }; const v = A.symEig(A.dense(m, REF.eps3), 27).values; ok(maxd(v, REF.eig3) < 1e-12, '3 x 3 x 3 periodic cubic lattice with disorder: eigenvalues equal numpy'); }
// 3 clean open chain: 2 cos(pi k/(n+1))
{ const n = 40, v = A.tridiagEig(new Float64Array(n), new Float64Array(n - 1).fill(1)).values, ex = Array.from({ length: n }, (_, k) => 2 * Math.cos(Math.PI * (n - k) / (n + 1))); ok(maxd(v, ex) < 1e-12, 'clean open chain of 40: eigenvalues 2 cos(pi k/(n+1))'); }
// 4 transfer matrix against the python loop, and weak disorder theory
{ const l = [0, 0.7, -1.3].map((E) => A.lyapunov(REF.lyap_eps, E)); ok(maxd(l, REF.lyap) < 1e-12, `Lyapunov exponent of a fixed 2000-site chain equals numpy loop (${l.map((x) => x.toFixed(5))})`); }
{ const r = A.rng(5), W = 1, e = A.potential({ kind: '1d', L: 400000, W, dist: 'box', periodic: false, beta: 0, phase: 0 }, r); const g = A.lyapunov(e, 0), th = A.gammaWeak(0, W); ok(g / th > 0.88 && g / th < 0.97, `band-centre anomaly (Kappus and Wegner 1981): at E = 0 gamma ${g.toFixed(5)} is about 7% below W^2/96 = ${th.toFixed(5)}`); }
{ const r = A.rng(6), W = 1, e = A.potential({ kind: '1d', L: 400000, W, dist: 'box', periodic: false, beta: 0, phase: 0 }, r); const g = A.lyapunov(e, 1.2), th = A.gammaWeak(1.2, W); ok(Math.abs(g / th - 1) < 0.08, `weak disorder, E = 1.2: gamma ${g.toFixed(5)} vs theory ${th.toFixed(5)}`); }
// 5 Aubry-Andre: gamma = ln(V/2) at energies inside the spectrum, 0 for V < 2
{ const m = { kind: 'aa', L: 987, W: 3, dist: 'box', periodic: false, beta: A.GOLDEN, phase: 0.3 }, E = A.tridiagEig(A.potential(m, A.rng(1)), new Float64Array(986).fill(1)).values, big = { ...m, L: 300000 };
  const g = [E[300], E[500], E[700]].map((x) => A.lyapunov(A.potential(big, A.rng(1)), x)); ok(g.every((x) => Math.abs(x - Math.log(1.5)) < 2e-3), `Aubry-Andre V = 3 (inside the spectrum): gamma = ln 1.5 = 0.4055 (${g.map((x) => x.toFixed(4))})`);
  const m2 = { ...m, W: 1.5 }, E2 = A.tridiagEig(A.potential(m2, A.rng(1)), new Float64Array(986).fill(1)).values, g2 = A.lyapunov(A.potential({ ...big, W: 1.5 }, A.rng(1)), E2[400]); ok(Math.abs(g2) < 2e-3 && A.aaGamma(1.5) === 0 && Math.abs(A.aaGamma(3) - Math.log(1.5)) < 1e-12, `Aubry-Andre V = 1.5 (extended): gamma about 0 (${g2.toFixed(5)})`); }
// 6 kicked rotor against the full Bessel matrix in numpy/scipy
{ const r1 = A.kickedRotor(5, 1, 12, 120), d1 = maxd(r1.m2, REF.kr1); ok(d1 < 1e-6 * Math.max(...REF.kr1) + 1e-9, `kicked rotor K = 5, h = 1: <n^2> for 12 kicks equals scipy (max diff ${d1.toExponential(1)})`);
  const r2 = A.kickedRotor(2, 2.5, 15, 80), d2 = maxd(r2.m2, REF.kr2); ok(d2 < 1e-6 * Math.max(...REF.kr2) + 1e-9, `kicked rotor K = 2, h = 2.5: equals scipy (max diff ${d2.toExponential(1)})`); }
{ const r = A.kickedRotor(8, 1, 40); ok(Math.abs(r.m2[1] - r.classical[1]) / r.classical[1] < 0.5 && r.m2[1] > 0, 'rotor: the first kick gives about the classical diffusion step K^2/(2 h^2)'); }
// 7 level statistics: GOE-like, Poisson, ratio surmise
{ const m = (W) => ({ kind: '3d', L: 7, W, dist: 'box', periodic: true, beta: 0, phase: 0 }); const a = A.meanRatio(m(6), 60, 3), b = A.meanRatio(m(100), 60, 3); ok(Math.abs(a.mean - A.R_GOE) < 0.02, `3D Anderson W = 6 (metal): <r> = ${a.mean.toFixed(3)} near GOE 0.531`); ok(Math.abs(b.mean - A.R_POISSON) < 0.02, `3D Anderson W = 100 (strong insulator): <r> = ${b.mean.toFixed(3)} near Poisson 0.386`); }
{ let s0 = 0, s1 = 0; const N = 20000; for (let i = 0; i < N; i++) { const r = (i + 0.5) / N; s0 += A.ratioSurmise(r, 1) / N; s1 += r * A.ratioSurmise(r, 1) / N; } ok(Math.abs(s0 - 1) < 1e-4 && Math.abs(s1 - (4 - 2 * Math.sqrt(3))) < 1e-4, `GOE ratio surmise is normalised and has mean 4 - 2 sqrt 3 = 0.5359 (${s0.toFixed(5)}, ${s1.toFixed(5)})`);
  let p = 0; for (let i = 0; i < N; i++) p += A.ratioPoisson((i + 0.5) / N) / N; ok(Math.abs(p - 1) < 1e-4, 'Poisson ratio density is normalised'); }
// 8 localisation length from IPR in 1D (exponential states: IPR = 1/(2 xi))
{ const m = { kind: '1d', L: 600, W: 3, dist: 'box', periodic: false, beta: 0, phase: 0 }; const a = A.analyse(m, 6, 4), g = A.gammaWeak(0, 3) ; ok(a.xiIpr > 0.5 * (1 / g) * 0.3 && a.xiIpr < 1 / g * 3, `1D W = 3: xi from IPR ${a.xiIpr.toFixed(1)} is of the order of 1/gamma = ${(1 / g).toFixed(1)}`); }
// 9 edge cases
ok(A.validate({ kind: '3d', L: 20, W: 5, dist: 'box', periodic: true, beta: 0, phase: 0 }) !== '' && A.validate({ kind: '1d', L: 2, W: 5, dist: 'box', periodic: true, beta: 0, phase: 0 }) !== '' && A.validate({ kind: '1d', L: 50, W: -1, dist: 'box', periodic: true, beta: 0, phase: 0 }) !== '', 'too many sites, tiny sizes and negative W are refused with a message');
{ let msg = ''; try { A.kickedRotor(-1, 1, 10); } catch (e) { msg = e.message; } ok(msg.includes('K must'), 'kicked rotor with negative K gives a message'); }
{ const a = A.analyse({ kind: '1d', L: 30, W: 0, dist: 'box', periodic: false, beta: 0, phase: 0 }, 1, 1); ok(Math.abs(a.E[0] + 2 * Math.cos(Math.PI / 31)) < 1e-9 && a.ipr.every((x) => x < 0.1), 'W = 0: clean chain has extended states (IPR small)'); }
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
