// Checks for src/lib/sci/poincare-sections.ts: section crossings against scipy.integrate.solve_ivp (DOP853, rtol 1e-13, with events) for four
// Hamiltonians, energy conservation, the standard map against a numpy iteration, Henon-Heiles regular at E = 1/12 and chaotic near 1/6,
// chaos indicators (Lyapunov, SALI, GALI2) on regular and chaotic orbits, and edge cases (typed Hamiltonians, inaccessible points).
import { readFileSync } from 'node:fs';
import * as P from '../../src/lib/sci/poincare-sections.ts';
const REF = JSON.parse(readFileSync(new URL('./poincare-sections.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const close = (a, b, tol, msg) => { const ok = Math.abs(a - b) <= tol; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg} (${+a.toPrecision(6)} vs ${+b.toPrecision(6)}, tol ${tol})`); if (!ok) fails++; };
const yes = (ok, msg) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); if (!ok) fails++; };

// ---- crossings vs scipy (the reference list starts with the start point itself)
const cases = [['hh', P.makeFlow('hh'), 1e-9, 24], ['quartic', P.makeFlow('quartic', { a: 0.5 }), 1e-9, 19], ['pendulum', P.makeFlow('pendulum'), 5e-8, 11], ['crtbp', P.makeFlow('crtbp', { mu: 0.01 }), 5e-8, 9]];
for (const [id, sys, tol, n] of cases) {
  const r = REF[id], z = P.initialOnSection(sys, r.E, r.pts[0][0], r.pts[0][1]);
  close(Math.max(...z.map((v, i) => Math.abs(v - r.z0[i]))), 0, 1e-12, `${id}: initial state from the energy equals scipy's root-find`);
  const o = P.runFlowOrbit(sys, z, { h: 0.02, maxCross: n, tMax: 400, indicators: false });
  let worst = 0; for (let k = 0; k < Math.min(n, o.n); k++) worst = Math.max(worst, Math.abs(o.pts[2 * k] - r.pts[k + 1][0]), Math.abs(o.pts[2 * k + 1] - r.pts[k + 1][1]));
  close(worst, 0, tol, `${id}: ${Math.min(n, o.n)} section crossings agree with solve_ivp events (largest difference)`);
}
// ---- energy conservation and integrator order
{ const s = P.makeFlow('hh'), z = P.initialOnSection(s, 1 / 8, 0.15, 0), a = P.runFlowOrbit(s, z, { h: 0.1, tMax: 2000, maxCross: 1e9, indicators: false }), b = P.runFlowOrbit(s, z, { h: 0.05, tMax: 2000, maxCross: 1e9, indicators: false });
  yes(a.energyErr < 1e-7 && b.energyErr < 1e-9, `Henon-Heiles: energy error stays small over 2000 time units (${a.energyErr.toExponential(1)} at h = 0.1, ${b.energyErr.toExponential(1)} at h = 0.05)`);
  close(Math.log2(a.energyErr / b.energyErr), 6, 1.0, 'Yoshida integrator converges at sixth order'); }
{ const s = P.makeFlow('pendulum'), z = P.initialOnSection(s, -1, 0.4, 0.3), a = P.runFlowOrbit(s, z, { h: 0.05, tMax: 500, maxCross: 1e9, indicators: false }); yes(a.energyErr < 1e-7, `double pendulum: Gauss-Legendre energy error ${a.energyErr.toExponential(1)} over 500 time units`); yes(a.method.includes('Gauss'), 'a non-separable Hamiltonian uses the implicit symplectic integrator'); }
// ---- standard map
{ const m = REF.map, r = P.runStandardMap(m.K, m.q0, m.p0, m.n, 1000); close(r.pts[2 * 999], m.qp[0], 1e-9, 'standard map: q after 1000 iterations matches numpy'); close(r.pts[2 * 999 + 1], m.qp[1], 1e-9, 'standard map: p after 1000 iterations matches numpy'); }
{ const r = P.runStandardMap(5, 1, 2, 200000, 0); close(r.lyap / REF.maplyap.lyap, 1, 0.05, 'standard map K = 5: Lyapunov exponent agrees with the numpy tangent-map value'); }
{ const r = P.runStandardMap(0, 1, 2, 500, 500); let ok = true; for (let i = 0; i < r.n; i++) if (Math.abs(r.pts[2 * i + 1] - 2) > 1e-12) ok = false; yes(ok, 'standard map with K = 0: p is constant (straight lines)'); close(r.lyap, 0, 1e-3, 'standard map with K = 0: Lyapunov exponent is 0'); }
{ const g = (Math.sqrt(5) - 1) / 2, a = P.runStandardMap(0.5, 0, 2 * Math.PI * g, 100000, 0), b = P.runStandardMap(1.2, 0, 2 * Math.PI * g, 100000, 0); yes(a.lyap < 2e-3 && a.chaotic === false, `standard map K = 0.5 (below 0.9716): orbit near the golden torus is regular (lambda ${a.lyap.toExponential(1)})`); yes(b.lyap > 0.05 && b.chaotic === true, `standard map K = 1.2 (above 0.9716): the same start is chaotic (lambda ${b.lyap.toFixed(3)})`);
  const f1 = P.mapChaoticFraction(0.5, 16, 2000).fraction, f2 = P.mapChaoticFraction(0.9716, 16, 2000).fraction, f3 = P.mapChaoticFraction(1.5, 16, 2000).fraction; yes(f1 < f2 && f2 < f3 && f3 > 0.5, `standard map: chaotic share grows with K (${f1.toFixed(2)}, ${f2.toFixed(2)}, ${f3.toFixed(2)} at K = 0.5, 0.97, 1.5)`); }
// ---- chaos indicators
{ const s = P.makeFlow('hh'); const reg = P.runFlowOrbit(s, P.initialOnSection(s, 1 / 12, 0.1, 0), { h: 0.05, tMax: 4000, maxCross: 1e9 }), ch = P.runFlowOrbit(s, P.initialOnSection(s, 1 / 6 - 0.002, -0.3, 0), { h: 0.05, tMax: 4000, maxCross: 1e9 });
  yes(reg.lyap < 0.005 && reg.sali > 0.1 && reg.chaotic === false, `Henon-Heiles E = 1/12: regular orbit (lambda ${reg.lyap.toExponential(1)}, SALI ${reg.sali.toFixed(2)}, GALI2 ${reg.gali2.toFixed(2)})`);
  yes(ch.lyap > 0.05 && ch.sali < 1e-5 && ch.gali2 < 1e-5 && ch.chaotic === true, `Henon-Heiles E near 1/6: chaotic orbit (lambda ${ch.lyap.toFixed(3)}, SALI ${ch.sali.toExponential(1)})`); }
{ for (const a of [0, 3]) { const s = P.makeFlow('quartic', { a }), o = P.runFlowOrbit(s, P.initialOnSection(s, 0.5, 0.3, 0.1), { h: 0.05, tMax: 4000, maxCross: 1e9 }); yes(o.lyap < 0.005 && o.chaotic === false, `quartic oscillators with a = ${a} (integrable): Lyapunov exponent about 0 (${o.lyap.toExponential(1)})`); } }
// ---- fraction of chaotic area grows with energy
{ const s = P.makeFlow('hh'), f = [1 / 12, 1 / 8, 1 / 6 - 0.002].map((E) => P.chaoticFraction(s, E, 12).fraction); yes(f[0] < 0.05 && f[0] < f[1] && f[1] < f[2] && f[2] > 0.85, `Henon-Heiles: chaotic share of the section is ${f.map((v) => v.toFixed(2)).join(', ')} at E = 1/12, 1/8, 1/6`); }
// ---- typed Hamiltonians and edge cases
{ const s = P.customFlow('(p1^2 + p2^2)/2 + (q1^2 + q2^2)/2 + q1^2*q2 - q2^3/3', 1, 0), h = P.makeFlow('hh'), z = P.initialOnSection(s, 1 / 8, 0.15, 0), o = P.runFlowOrbit(s, z, { h: 0.05, maxCross: 20, tMax: 300, indicators: false }), p = REF.hh.pts;
  let w = 0; for (let k = 0; k < 19; k++) w = Math.max(w, Math.abs(o.pts[2 * k] - p[k + 1][0]), Math.abs(o.pts[2 * k + 1] - p[k + 1][1])); close(w, 0, 1e-7, 'typed Henon-Heiles Hamiltonian (finite-difference derivatives) matches scipy'); yes(h.fd === false && s.fd === true, 'built-in systems use exact derivatives, typed ones finite differences'); }
yes(typeof P.customFlow('p1^2 + (', 1, 0) === 'string', 'a typo in a typed Hamiltonian gives a message');
yes(typeof P.customFlow('1/(q1-q1) + p1', 1, 0) === 'string', 'a Hamiltonian that is not finite gives a message');
yes(P.initialOnSection(P.makeFlow('hh'), 0.01, 0.9, 0) === null, 'a section point outside the energy surface returns null');
{ const s = P.makeFlow('hh'), reg = P.sectionRegion(s, 1 / 6 - 0.001); yes(reg.bounds && reg.pts.length > 300, 'the accessible region of the section is found for E just below 1/6'); }
process.exit(fails ? 1 : 0);
