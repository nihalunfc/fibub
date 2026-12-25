// Checks for src/lib/sci/small-angle-scattering.ts against scipy numbers in small-angle-scattering.ref.json (made with
// scipy.integrate.quad, scipy.special.j1, scipy.stats distributions, numpy.polyfit and scipy.optimize.curve_fit; the
// hard-sphere S(q) reference is built independently from the Percus-Yevick direct correlation function).
// Run with `node tests/research2/small-angle-scattering.mjs`.
import { readFileSync } from 'node:fs';
import * as T from '../../src/lib/sci/small-angle-scattering.ts';
const REF = JSON.parse(readFileSync(new URL('./small-angle-scattering.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const rel = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol * Math.abs(b), `${msg} (got ${a}, want ${b})`);
const base = (id, extra = {}) => ({ ...T.defaults(T.modelOf(id)), ...extra });
const run = (model, p, q, more = {}) => T.intensity([q], { model, p, pd: 0, dist: 'gaussian', bkg: 0, hs: false, ...more })[0];
// 1 Bessel J1 against scipy values
for (const [x, v] of [[0.3, 0.14831882], [1, 0.44005059], [5, -0.32757914], [14.5, 0.0], [30, -0.11875106], [100, -0.07714535]]) if (v !== 0) ok(Math.abs(T.besselJ1(x) - v) < 1e-7, `J1(${x}) = ${T.besselJ1(x)}`);
// 2 form factors
for (const [q, v] of REF.sphere) rel(run('sphere', base('sphere', { radius: 50, phi: 0.01 }), q), v, 1e-9, `sphere I(${q})`);
for (const [q, v] of REF.coreshell) rel(run('coreshell', base('coreshell', { core_radius: 40, thickness: 10, rho_core: 1.0, rho_shell: 2.5, rhos: 6.36, phi: 0.02 }), q), v, 1e-9, `core-shell I(${q})`);
for (const [q, v] of REF.cylinder) rel(run('cylinder', base('cylinder', { radius: 20, length: 400, phi: 0.01 }), q), v, 1e-6, `cylinder I(${q})`);
for (const [q, v] of REF.coreshellcyl) rel(run('coreshellcyl', base('coreshellcyl', { core_radius: 20, thickness: 20, length: 360, rho_core: -1, rho_shell: 1, rhos: 6.36, phi: 0.01 }), q), v, 1e-6, `core-shell cylinder I(${q})`);
for (const [q, v] of REF.ellipsoid) rel(run('ellipsoid', base('ellipsoid', { r_polar: 100, r_equatorial: 30 }), q), v, 1e-6, `prolate ellipsoid I(${q})`);
for (const [q, v] of REF.ellipsoid_oblate) rel(run('ellipsoid', base('ellipsoid', { r_polar: 15, r_equatorial: 60 }), q), v, 1e-6, `oblate ellipsoid I(${q})`);
for (const [q, v] of REF.coil) rel(run('coil', base('coil', { rg: 40, vchain: 1e5 }), q), v, 1e-9, `Gaussian coil I(${q})`);
// 3 hard-sphere structure factor
for (const [q, R, eta, v] of REF.hs) rel(T.hardSphere(q, R, eta), v, 2e-7, `Percus-Yevick S(${q}; R ${R}, eta ${eta})`);
rel(T.hardSphere(0, 50, 0.3), (1 - 0.3) ** 4 / (1 + 0.6) ** 2, 1e-12, 'S(0) = (1-eta)^4/(1+2 eta)^2 (compressibility)');
// 4 polydispersity against the continuous distributions
for (const [d, rows] of Object.entries(REF.poly)) for (const [q, v] of rows) rel(run('sphere', base('sphere', { radius: 50, phi: 0.01 }), q, { pd: 0.1, dist: d, npts: 61 }), v, 3e-3, `${d} polydisperse sphere I(${q})`);
// 5 limits and identities
rel(run('sphere', base('sphere', { radius: 50, phi: 0.01 }), 1e-9), 1e-4 * 0.01 * (4 / 3 * Math.PI * 50 ** 3) * 4.95 ** 2, 1e-9, 'I(0) = phi V drho^2');
rel(T.modelOf('sphere').rg({ radius: 50 }), Math.sqrt(0.6) * 50, 1e-12, 'sphere Rg = sqrt(3/5) R');
rel(run('cylinder', base('cylinder', { radius: 1e-3, length: 400 }), 0.05) / run('cylinder', base('cylinder', { radius: 1e-3, length: 400 }), 1e-9) > 0 ? 1 : 0, 1, 1e-12, 'thin rod stays finite and positive');
{ const e = run('ellipsoid', base('ellipsoid', { r_polar: 50, r_equatorial: 50 }), 0.07), s = run('sphere', base('sphere', { radius: 50 }), 0.07); rel(e, s, 1e-9, 'ellipsoid with equal radii equals the sphere'); }
{ const c = run('coreshell', base('coreshell', { core_radius: 30, thickness: 20, rho_core: 2, rho_shell: 2, rhos: 6.36, phi: 0.01 }), 0.05), s = run('sphere', base('sphere', { radius: 50, rho: 2, phi: 0.01 }), 0.05); rel(c, s, 1e-9, 'core-shell with equal SLDs equals the sphere'); }
// 6 Guinier and Porod
{ const R = REF.guinier, g = T.guinier(R.q, R.I, R.q.map(() => undefined), 0, 1); rel(g.rg, R.rg, 1e-9, 'Guinier Rg equals numpy.polyfit'); rel(g.i0, R.i0, 1e-9, 'Guinier I(0) equals numpy.polyfit');
  ok(Math.abs(g.rg - Math.sqrt(0.6) * 30) / (Math.sqrt(0.6) * 30) < 0.01, `Guinier recovers the sphere Rg (${g.rg.toFixed(3)} vs ${(Math.sqrt(0.6) * 30).toFixed(3)})`);
  ok('error' in T.guinier(R.q, R.I, [], 5, 6), 'empty Guinier range gives a message'); }
{ const q = Array.from({ length: 40 }, (_, i) => 0.3 * (1 + i / 20)), I = q.map((x) => 7e-5 * x ** -4), p = T.porod(q, I, 0.3, 1); rel(p.exponent, 4, 1e-9, 'Porod exponent of an exact q^-4 law'); rel(p.K, 7e-5, 1e-9, 'Porod constant'); }
{ const q = Array.from({ length: 2000 }, (_, i) => 1e-4 + (i * 20) / 2000), I = q.map((x) => 1 / (1 + (x * 30) ** 2) ** 2), Q = T.invariant(q, I); ok(Math.abs(Q / (Math.PI / (4 * 30 ** 3)) - 1) < 0.02, `invariant of a Lorentzian-squared curve (${Q})`); }
// 7 Levenberg-Marquardt against scipy.optimize.curve_fit
{ const F = REF.fit, out = T.fitData({ q: F.q, I: F.I, sigma: F.sigma, setup: { model: 'sphere', p: base('sphere', { radius: 42, phi: 0.01 }), pd: 0, dist: 'gaussian', bkg: 0, hs: false }, fitIds: ['radius', 'phi'], fitPd: false, fitBkg: false, relative: 0.1 });
  rel(out.values[0], F.popt[0], 1e-4, 'fitted radius equals curve_fit'); rel(out.values[1], F.popt[1], 1e-4, 'fitted volume fraction equals curve_fit');
  rel(out.se[0], F.se[0], 2e-3, 'radius uncertainty equals curve_fit (absolute sigma)'); rel(out.se[1], F.se[1], 2e-3, 'phi uncertainty equals curve_fit'); rel(out.chi2, F.chi2, 1e-5, 'chi-square equals curve_fit'); }
{ const d = T.exampleData(), out = T.fitData({ ...d, setup: { model: 'sphere', p: base('sphere', { radius: 40, rho: 1.41 }), pd: 0.05, dist: 'gaussian', bkg: 0, hs: false }, fitIds: ['radius', 'phi'], fitPd: true, fitBkg: true, relative: 0.1 });
  ok(!('error' in out) && Math.abs(out.values[0] - 50) < 1.5 && out.redChi2 < 2, `example data: radius ${out.values?.[0]?.toFixed(2)} Å (true 50), reduced chi-square ${out.redChi2?.toFixed(2)}`); }
// 8 edge cases
ok('error' in T.fitData({ q: [0.1, 0.2], I: [1, 2], setup: { model: 'sphere', p: base('sphere'), pd: 0, dist: 'gaussian', bkg: 0, hs: false }, fitIds: ['radius', 'phi'], fitPd: false, fitBkg: false, relative: 0.1 }), 'too few points gives a message');
ok(T.intensity([0.1, 0.2], { model: 'sphere', p: base('sphere'), pd: 0.3, dist: 'schulz', bkg: 0.1, hs: true }).every(Number.isFinite), 'hard sphere plus polydispersity plus background stays finite');
if (fails) { console.log(`${fails} FAILED`); process.exit(1); }
console.log('all passed');
