// Checks for src/lib/sci/fluid-instabilities.ts against scipy (linalg.eig of the Orr-Sommerfeld and Taylor-Couette
// generalised eigenproblems built independently in numpy, special.iv, optimize.minimize_scalar / brentq) and exact
// textbook values (Rayleigh-Benard 27 pi^4 / 4 for free walls, Chandrasekhar's 1707.76 and 1100.65, the narrow-gap
// Taylor number tending to 1707.76 / ((1 + mu)/2)). Run with `node tests/research2/fluid-instabilities.mjs` (about 10 s).
import * as F from '../../src/lib/sci/fluid-instabilities.ts';
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const rel = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol * Math.abs(b), `${msg} (got ${a}, want ${b})`);
// 1 closed forms
rel(F.rtGrowth(100, 1000, 1.2, 9.81, 0.072), 30.112036104155997, 1e-12, 'Rayleigh-Taylor growth, water over air, k = 100 /m');
{ const m = F.khMinShear(1000, 1.2, 9.81, 0.072); rel(m.dU, 6.657402344971018, 1e-9, 'minimum wind for KH waves on water (m/s)'); rel(m.k, 368.89903073876326, 1e-6, 'wavenumber of the first KH wave'); }
rel(F.besselI(0, 0.7), 1.126303018306809, 1e-14, 'I0(0.7)'); rel(F.besselI(1, 2.5), 2.5167162452887006, 1e-14, 'I1(2.5)');
{ const f = F.rpFastest(); rel(f.x, 0.6970188944192809, 1e-6, 'Rayleigh-Plateau fastest ka'); rel(f.w, 0.34333870186129933, 1e-10, 'Rayleigh-Plateau max growth (sigma/rho a^3)^1/2'); }
// 2 Rayleigh-Benard
{ const ff = F.rbCritical('free', 'free'); rel(ff.Ra, 27 * Math.PI ** 4 / 4, 1e-8, 'free-free Ra_c = 27 pi^4 / 4'); rel(ff.k, Math.PI / Math.SQRT2, 1e-4, 'free-free k_c = pi / sqrt 2');
  rel(F.rbRayleigh(3, 'free', 'free').Ra, (Math.PI ** 2 + 9) ** 3 / 9, 1e-9, 'free-free Ra(k) = (pi^2 + k^2)^3 / k^2 at k = 3');
  const rr = F.rbCritical('rigid', 'rigid'); rel(rr.Ra, 1707.762, 1e-6, 'rigid-rigid Ra_c = 1707.762'); rel(rr.k, 3.117, 1e-3, 'rigid-rigid k_c = 3.117');
  rel(F.rbCritical('rigid', 'free').Ra, 1100.65, 1e-5, 'rigid-free Ra_c = 1100.65'); }
// 3 Taylor-Couette against scipy generalised eig
for (const [eta, mu, k, Re] of [[0.5, 0, 3.162436050865808, 68.1862683306223], [0.875, 0, 3.1295449501075696, 118.15713979779383], [0.5, 0.2, 3.145020518964875, 124.71655087347922]]) {
  const c = F.tcCritical(eta, mu); rel(c.Re, Re, 1e-7, `Taylor-Couette Re_c, eta = ${eta}, mu = ${mu}`); rel(c.k, k, 1e-4, `Taylor-Couette k_c, eta = ${eta}, mu = ${mu}`); }
rel(F.tcCritical(0.9999, 0.999).Ta, 1707.762 / ((1 + 0.999) / 2), 2e-3, 'narrow gap, co-rotating: Ta_c -> 1707.76 / ((1 + mu)/2)');
// 4 Orr-Sommerfeld
{ const c = F.osLeast(1, 10000); rel(c.re, 0.23752648843730256, 1e-8, 'Orr-Sommerfeld least stable c_r at alpha = 1, Re = 10^4'); rel(c.im, 0.003739670777878997, 1e-6, 'and c_i'); }
{ const c = F.osCritical(); rel(c.Re, 5772.221579264856, 1e-6, 'plane Poiseuille Re_c (scipy 5772.2216; Orszag 1971 5772.22)'); rel(c.alpha, 1.0205409831956656, 2e-5, 'alpha_c'); rel(c.c, 0.26400, 1e-4, 'critical wave speed c = 0.264'); }
// 5 edge cases
ok(!F.rtSummary(1, 2, 9.81, 0.07).unstable && F.rtGrowth(10, 1, 2, 9.81, 0.07) === 0, 'light over heavy is stable');
ok(F.tcCritical(0.5, 0.3) === null, 'mu above eta^2 is Rayleigh-stable: no axisymmetric onset');
ok(F.rpGrowthNd(1.2) === 0, 'jet disturbances shorter than the circumference do not grow');
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
