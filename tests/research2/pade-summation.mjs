// Checks for src/lib/sci/pade-summation.ts against numpy/scipy (pade-summation.ref.json: Rayleigh-Schrödinger perturbation theory in an
// oscillator basis, scipy eigh, scipy quad, scipy.interpolate.pade) and exact identities. Run with `node tests/research2/pade-summation.mjs`.
import { readFileSync } from 'node:fs';
import * as P from '../../src/lib/sci/pade-summation.ts';
const REF = JSON.parse(readFileSync(new URL('./pade-summation.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const rel = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol * Math.abs(b), `${msg} (got ${a}, want ${b})`);
const bw = P.anharmonicCoeffs(6); REF.bw.forEach((v, i) => rel(bw[i], v, 1e-12, `Bender-Wu coefficient E_${i} (RS perturbation theory)`));
for (const [g, E] of REF.ex) rel(P.anharmonicExact(g), E, 1e-10, `anharmonic ground state at g = ${g} (scipy eigh, 300 states)`);
for (const [x, v] of REF.euler) rel(P.eulerSum(x), v, 1e-12, `Euler series Borel sum at x = ${x} (scipy quad)`);
const ce = P.eulerCoeffs(24);
rel(P.borelPade(ce, 1, 0, 1).value, REF.euler[2][1], 1e-12, 'Borel-Padé [0/1] of the Euler series is exact (Borel transform 1/(1+t))');
rel(P.padeValue(ce, 1, 10, 10), REF.pade_euler_10_10_x1, 1e-8, 'direct [10/10] Padé of the Euler series at x = 1 (scipy pade)');
const ca = P.anharmonicCoeffs(40);
for (const [g, E] of REF.ex.slice(0, 3)) rel(P.borelPade(ca, g, 15, 15).value, E, g < 0.2 ? 1e-11 : 2e-5, `Borel-Padé [15/15] of the anharmonic series at g = ${g}`);
{ const xs = [0, 0.3, 0.6, 0.9, 1.2, 1.5], a = P.thiele(xs, xs.map(Math.tan)); for (const [x, v] of REF.tan) rel(P.evalThiele(a, xs, x), v, 1e-3, `Thiele interpolation of tan at ${x}`); xs.forEach((x) => rel(P.evalThiele(a, xs, x) + 1, Math.tan(x) + 1, 1e-12, `Thiele passes through node ${x}`)); }
{ const xs = [1, 2, 3, 4, 5], f = (x) => (2 * x + 1) / (x * x + 3), a = P.thiele(xs, xs.map(f)); rel(P.evalThiele(a, xs, 7.5), f(7.5), 1e-10, 'Thiele reproduces a [1/2] rational function exactly'); }
{ const poles = [{ e: -1, w: 0.5 }, { e: 1.5, w: 0.5 }], d = P.modelMatsubara('poles', 20, 12, { poles }), a = P.nPointCoeffs(d.z, d.u); const z = [0.3, 0.05], g = P.nPointEval(a, d.z, z), w = P.polesG(z, poles); rel(Math.hypot(g[0] - w[0], g[1] - w[1]) + 1, 1, 1e-9, 'N-point Padé recovers a two-pole Green function exactly off the axis'); }
{ const d = P.modelMatsubara('semicircle', 50, 60, { D: 1 }), a = P.nPointCoeffs(d.z, d.u); rel(P.spectral(a, d.z, 0, 0.01), P.spectralExact('semicircle', 0, 0.01, { D: 1 }), 1e-3, 'N-point Padé of semicircle data: A(0) at eta = 0.01'); }
for (const [w, v] of REF.sc) rel(P.spectralExact('semicircle', w, 1e-9, { D: 1 }), v, 1e-6, `semicircle spectral function at w = ${w}`);
rel(P.optimalTruncation(ce, 0.1).smallest, 3628800e-10, 1e-12, 'optimal truncation: smallest term of the Euler series at x = 0.1 is 9!/10^9 = 10!/10^10');
{ const d = P.anharmonicCoeffsDD(50); for (const [g, n, v] of [[0.5, 10, 1.39235162941], [1, 15, 1.60754113928], [2, 25, 1.9031368921]]) rel(2 * P.borelPade([], g, n, n, 0, d).value, v, g === 2 ? 5e-8 : 1e-10, `double-double Borel-Padé [${n}/${n}] at g = ${g} matches 60-digit mpmath`); }
// edge cases
ok(P.eulerSum(-1) !== P.eulerSum(-1), 'Euler sum is undefined (NaN, shown as a message) for negative x');
ok(P.borelPade(P.eulerCoeffs(10).map((v) => Math.abs(v)), 1, 0, 1).onAxis, 'non-alternating n! series: Borel pole on the positive axis is flagged');
try { P.thiele([0, 1, 2], [1, 1, 2]); ok(false, 'equal values break Thiele'); } catch (e) { ok(e instanceof P.PadeError, 'equal leading values give a friendly Thiele error'); }
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
