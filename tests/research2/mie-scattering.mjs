// Checks for src/lib/sci/mie-scattering.ts against miepython 3.4 (reference numbers in mie-scattering.ref.json, made by a scratch
// script with miepython.efficiencies_mx and S1_S2; its n - ik convention is converted to n + ik), a fine numpy size-distribution
// average, and exact limits: Rayleigh, the extinction paradox, energy conservation and the integral of the phase function.
import { readFileSync } from 'node:fs';
import * as M from '../../src/lib/sci/mie-scattering.ts';
const REF = JSON.parse(readFileSync(new URL('./mie-scattering.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const close = (a, b, tol, msg) => { const ok = Math.abs(a - b) <= tol; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg} (${+a.toPrecision(7)} vs ${+b.toPrecision(7)}, tol ${tol})`); if (!ok) fails++; };
const yes = (ok, msg) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); if (!ok) fails++; };
const rel = (a, b) => Math.abs(a - b) / Math.max(1e-300, Math.abs(b));

// 1. efficiencies and g, 11 (m, x) cases from tiny to large, absorbing and not
{ let worst = 0, w = '';
  for (const c of REF.cases) {
    const r = M.mie([c.n, c.k], c.x);
    for (const key of ['qext', 'qsca', 'qback']) { const e = rel(r[key], c[key]); if (e > worst) { worst = e; w = `${key} m=${c.n}+${c.k}i x=${c.x}`; } }
    const eg = Math.abs(r.g - c.g) / Math.max(1e-3, Math.abs(c.g)); if (eg > worst) { worst = eg; w = `g m=${c.n}+${c.k}i x=${c.x}`; }
  }
  close(worst, 0, 2e-6, `Qext, Qsca, Qback and g of ${REF.cases.length} cases match miepython (worst: ${w})`); }
// 2. S1 and S2 (miepython uses the conjugate time convention: real parts equal, imaginary parts flipped)
for (const a of REF.ang) {
  const r = M.mie([a.n, a.k], a.x); let worst = 0;
  a.theta.forEach((t, i) => { const s = M.amplitude(r, t); for (const [mine, ref] of [[s.s1, a.s1[i]], [s.s2, a.s2[i]]]) worst = Math.max(worst, Math.hypot(mine[0] - ref[0] / 2, mine[1] + ref[1] / 2) / Math.max(1, Math.hypot(ref[0], ref[1]))); });
  close(worst, 0, 1e-8, `S1 and S2 at 5 angles match miepython (norm=bohren, half its factor 2; conjugate convention) (m = ${a.n}+${-a.k}i... x = ${a.x})`);
}
// 3. energy: Qabs = Qext - Qsca is zero without absorption; Qsca equals the angular integral of the phase function
{ const r = M.mie([1.5, 0], 3.7); close(r.qabs, 0, 1e-9, 'non-absorbing sphere: Qext = Qsca'); }
{ const r = M.mie([1.33, 0.01], 8), A = M.angular(r, 1800); let s = 0, gi = 0;
  for (let i = 0; i < A.theta.length - 1; i++) { const t0 = (A.theta[i] * Math.PI) / 180, t1 = (A.theta[i + 1] * Math.PI) / 180; const f0 = (A.i1[i] + A.i2[i]) * Math.sin(t0), f1 = (A.i1[i + 1] + A.i2[i + 1]) * Math.sin(t1); s += 0.5 * (f0 + f1) * (t1 - t0); gi += 0.5 * (f0 * Math.cos(t0) + f1 * Math.cos(t1)) * (t1 - t0); }
  close(s / (r.x * r.x), r.qsca, 1e-4, 'Qsca from the integral of (|S1|^2+|S2|^2) sin(theta) / x^2 matches the series');
  close(gi / (r.x * r.x) / r.qsca, r.g, 1e-4, 'g from the integral of the phase function times cos(theta) matches the series'); }
// 4. Rayleigh limit
{ const m = [1.5, 0.1], x = 0.01, r = M.mie(m, x), ray = M.rayleigh(m, x);
  close(rel(r.qsca, ray.qsca), 0, 1e-3, 'Rayleigh limit of Qsca at x = 0.01'); close(rel(r.qabs, ray.qabs), 0, 1e-3, 'Rayleigh limit of Qabs at x = 0.01'); }
// 5. extinction paradox
{ const r = M.mie([1.33, 0], 2000); close(r.qext, 2.0, 0.03, 'Qext -> 2 for a large non-absorbing sphere (x = 2000)'); }
// 6. size distributions against a 4000-point numpy average
for (const d of [REF.dist, REF.dist2]) {
  const a = M.average([d.n, d.k], 1, d.lam, d.r0, { kind: 'lognormal', sg: d.sg });
  close(rel(a.Cext, d.Cext), 0, 2e-3, `lognormal <Cext>, r0 = ${d.r0} nm, sigma_g = ${d.sg} (${a.n} points) matches the fine numpy average`);
  close(rel(a.Csca, d.Csca), 0, 2e-3, 'lognormal <Csca>');
  close(rel(a.reff, d.reff), 0, 2e-3, 'effective radius <r^3>/<r^2>');
}
// 7. monodisperse = average with a vanishing width; cross sections scale with pi r^2
{ const s = M.section([1.5, 0.002], 1, 550, 200), a = M.average([1.5, 0.002], 1, 550, 200, { kind: 'mono' });
  close(a.Cext, s.Cext, 1e-9, 'monodisperse average equals the single-size cross section'); close(s.Cext, s.res.qext * Math.PI * 200 * 200, 1e-6, 'Cext = Qext pi r^2');
  const n = M.average([1.5, 0.002], 1, 550, 200, { kind: 'lognormal', sg: 1.0001 }); close(rel(n.Cext, s.Cext), 0, 2e-3, 'a very narrow lognormal tends to the single size'); }
// 8. medium: a sphere of n 1.5 in a medium 1.333 equals relative index and the scaled x
{ const s = M.section([1.5, 0], 1.333, 633, 300), r = M.mie([1.5 / 1.333, 0], (2 * Math.PI * 300 * 1.333) / 633); close(s.Cext, r.qext * Math.PI * 300 * 300, 1e-9, 'sphere in a medium uses m/n_med and x = 2 pi r n_med / lambda'); }
// 8b. angular average of a single size equals the single-size phase function; a distribution's phase function averages to 1
{ const m = [1.5, 0.001], r = M.mie(M.relative(m, 1), (2 * Math.PI * 300) / 550), a = M.angular(r, 90), b = M.averageAngular(m, 1, 550, 300, { kind: 'mono' }, 90);
  close(Math.max(...a.phase.map((v, i) => Math.abs(v / b.phase[i] - 1))), 0, 1e-9, 'averageAngular for one size equals angular()');
  const d = M.averageAngular([1.45, 0], 1, 550, 150, { kind: 'lognormal', sg: 1.3 }, 360, 120); let s = 0;
  for (let i = 0; i < 360; i++) { const t0 = (d.theta[i] * Math.PI) / 180, t1 = (d.theta[i + 1] * Math.PI) / 180; s += 0.5 * (d.phase[i] * Math.sin(t0) + d.phase[i + 1] * Math.sin(t1)) * (t1 - t0); }
  close(s / 2, 1, 2e-3, 'phase function of a size distribution averages to 1 over the sphere'); }
// 9. term count (Wiscombe) and n,k table parsing, edge cases
yes(M.termCount(10) === 10 + Math.floor(4 * Math.cbrt(10) + 2) || M.termCount(10) === Math.floor(10 + 4 * Math.cbrt(10) + 2), 'Wiscombe term count');
{ const t = M.parseNK('# nm n k\n400 1.5 0.1\n600 1.3 0.3'); const v = M.atLambda(t, 500); close(v[0], 1.4, 1e-12, 'n,k table interpolates linearly'); yes(M.atLambda(t, 700) === null, 'n,k table: outside the table is null'); yes(typeof M.parseNK('400 a b\n') === 'string', 'n,k table: bad text gives a message'); }
{ let ok = false; try { M.mie([1.5, 0], 0); } catch (e) { ok = /size parameter/.test(e.message); } yes(ok, 'x = 0 gives a plain error'); }
{ const r = M.mie([1, 0], 5); yes(r.qext < 1e-12 && r.qsca < 1e-12, 'm = 1 (no contrast) scatters nothing'); }
// 10. a big size parameter finishes fast
{ const t0 = Date.now(); const r = M.mie([1.333, 0], 5000); yes(Number.isFinite(r.qext) && Date.now() - t0 < 500, `x = 5000 (${r.nmax} terms) in ${Date.now() - t0} ms, Qext = ${r.qext.toFixed(4)}`); }
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
