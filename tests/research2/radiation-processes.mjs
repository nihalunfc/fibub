// Checks for src/lib/sci/radiation-processes.ts against scipy (Bessel K_5/3 integral, angle-averaged kernel, a brute-force
// Blumenthal-Gould sum, KAB06 formulas) in radiation-processes.ref.json, plus exact limits: single-electron synchrotron power,
// Thomson-limit Compton power, spectral indices, bremsstrahlung loss rate, pi0 symmetry about m_pi/2, energy normalisation.
// Run with `node tests/research2/radiation-processes.mjs`.
import { readFileSync } from 'node:fs';
import * as R from '../../src/lib/sci/radiation-processes.ts';
const REF = JSON.parse(readFileSync(new URL('./radiation-processes.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const rel = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol * Math.abs(b), `${msg} (got ${a}, want ${b})`);
const one = (E) => ({ E: Float64Array.of(E), N: Float64Array.of(1 / E), dlnE: 2 }); // exactly one particle
const logspace = (a, b, n) => Array.from({ length: n }, (_, i) => a * Math.pow(b / a, i / (n - 1)));
const slope = (x, y, i, j) => Math.log(y[j] / y[i]) / Math.log(x[j] / x[i]);
// 1 synchrotron kernels
for (const [x, f] of REF.F) rel(R.synF(x), f, 2e-4, `F(x) at x = ${x}`);
for (const [x, g] of REF.G) rel(R.synG(x), g, 6e-3, `pitch-angle averaged kernel G at x = ${x}`);
// 2 total synchrotron power of one electron: (4/3) sigma_T c gamma^2 B^2 / (8 pi)
{ const B = 1e-4, gam = 1e4, E = gam * R.MEC2, nu = logspace(1e5, 1e18, 900); let P = 0;
  for (let i = 1; i < nu.length; i++) P += 0.5 * (R.synPower(nu[i], E, B) + R.synPower(nu[i - 1], E, B)) * (nu[i] - nu[i - 1]);
  rel(P, (4 / 3) * R.SIGMA_T * R.C * gam * gam * B * B / (8 * Math.PI), 2e-3, 'single electron: total synchrotron power = (4/3) sigma_T c gamma^2 U_B'); }
// 3 distribution normalisation and spectral index of a power law (L_nu ~ nu^-(p-1)/2)
{ const d = { shape: 'pl', index: 2.4, Emin: 1e-3 * 1.6e-6 * 1e6 / 1e6, Emax: 1e3, W: 1e47 }; d.Emin = 5e5 * R.MEC2 / 5e5 * 1e2; d.Emax = 1e5 * R.MEC2 * 1e3;
  const g = R.distGrid(d, 20); let W = 0; const w = R.binWeights(g); g.E.forEach((E, i) => { W += w[i] * E; });
  rel(W, 1e47, 1e-9, 'distribution carries exactly the requested energy');
  const B = 1e-3, nu = logspace(1e8, 1e11, 40), { Lnu } = R.synchrotron(g, B, nu);
  const nuLo = R.nuCrit(d.Emin / R.MEC2, B), nuHi = R.nuCrit(d.Emax / R.MEC2, B); ok(nuLo < 1e8 && nuHi > 1e12, `test band lies between the edge frequencies (${nuLo.toExponential(1)}, ${nuHi.toExponential(1)})`);
  near(slope(nu, Lnu, 10, 30), -(2.4 - 1) / 2, 0.02, 'synchrotron index = -(p-1)/2');
  const V = 1e45, a = R.synchrotron(g, B, nu, V).alpha; near(slope(nu, a, 5, 20), -(2.4 + 4) / 2, 0.03, 'self-absorption coefficient follows nu^-(p+4)/2'); ok(a[10] > 0, 'absorption coefficient is positive'); }
function near(a, b, tol, msg) { ok(Math.abs(a - b) <= tol, `${msg} (got ${a.toFixed(4)}, want ${b})`); }
// 4 self-absorption escape factor limits
near(R.sphereEscape(1e-6), 1, 1e-5, 'escape factor -> 1 for tau -> 0'); near(R.sphereEscape(1e3) * 2 * 1e3 / 3, 1, 1e-2, 'escape factor -> 3/(2 tau) for large tau');
// 5 inverse Compton against a brute-force sum (scipy-side) and the Thomson power
{ const { gam, T, E1, v } = REF.ic, f = R.blackbodyField(T, 1, 4000), out = R.inverseCompton(one(gam * R.MEC2), f, E1);
  E1.forEach((e, i) => { if (v[i] > 0) rel(out[i], v[i], 5e-3, `Compton nu L_nu at E1 = ${e} m c^2`); else ok(out[i] === 0, 'no scattering above the kinematic limit'); }); }
{ const gam = 100, T = 2.725, f = R.blackbodyField(T, 1, 600), u = R.energyDensity(f); rel(u, R.ARAD * T ** 4, 2e-3, 'photon field energy density = a T^4');
  const E1 = logspace(1e-7, 1e-2, 2000).filter((e) => e < gam), L = R.inverseCompton(one(gam * R.MEC2), f, E1); let P = 0;
  for (let i = 1; i < E1.length; i++) P += 0.5 * (L[i] / E1[i] + L[i - 1] / E1[i - 1]) * (E1[i] - E1[i - 1]);
  rel(P, (4 / 3) * R.SIGMA_T * R.C * gam * gam * u, 0.03, 'Thomson limit: P = (4/3) sigma_T c gamma^2 u'); }
// 6 bremsstrahlung: energy loss rate 4 alpha r0^2 n c Z(Z+1) E (ln 2 gamma - 1/3) (Blumenthal and Gould 1970)
{ const gam = 1e4, E0 = gam * R.MEC2, k = logspace(1e-6 * E0, E0 * (1 - 2 / gam), 1500), L = R.bremsstrahlung(one(E0), 1, k); let P = 0;
  for (let i = 1; i < k.length; i++) P += 0.5 * (L[i] / k[i] + L[i - 1] / k[i - 1]) * (k[i] - k[i - 1]);
  rel(P, 4 * R.ALPHA_F * R.R0 ** 2 * R.C * 2 * E0 * (Math.log(2 * gam) - 1 / 3), 0.06, 'bremsstrahlung loss rate'); }
// 7 pion decay: KAB06 values, energy fraction, pi0 bump symmetry, scaling
for (const [x, Ep, v] of REF.kab) rel(R.kabF(x, Ep), v, 1e-9, `KAB06 F(x = ${x}, E_p = ${Ep} TeV)`);
for (const [Ep, fr] of REF.kab_int) { let s = 0; const n = 4000; for (let i = 0; i < n; i++) { const x = 1e-3 * Math.pow(1e3, (i + 0.5) / n); s += x * R.kabF(x, Ep) * x * Math.log(1e3) / n; } rel(s, fr, 2e-3, `gamma-ray energy fraction at E_p = ${Ep} TeV (about 17 %)`); }
{ const GEV = 1.602176634e-3, g = R.distGrid({ shape: 'pl', index: 2.2, Emin: 2 * GEV, Emax: 50 * GEV, W: 1e50 }, 20), pi2 = R.MPIC2 / 2;
  const E1 = pi2 * 0.5, E2 = pi2 * pi2 / E1, q = R.pionDecay(g, 1, [E1, E2], 1); rel(q[0] / (E1 * E1), q[1] / (E2 * E2), 1e-6, 'pi0 bump: dN/dE is symmetric about m_pi/2 in log energy (delta-function branch)'); }
{ const TeV = 1.602176634, g1 = R.distGrid({ shape: 'pl', index: 2, Emin: 0.2 * TeV, Emax: 1e3 * TeV, W: 1e50 }, 10), a = R.pionDecay(g1, 1, [10 * 1.602e-3 * 1e3], 1), b = R.pionDecay(g1, 2, [10 * 1.602e-3 * 1e3], 1);
  rel(b[0], 2 * a[0], 1e-9, 'pion luminosity is proportional to the gas density'); ok(a[0] > 0, 'gamma-ray emission is positive'); rel(R.pionDecay(g1, 1, [1.602], 1.8)[0], 1.8 * R.pionDecay(g1, 1, [1.602], 1)[0], 1e-9, 'nuclear enhancement multiplies the emission'); }
ok(R.sigmaPP(0.1 * 1.602e-3) === 0, 'no pion production below threshold'); near(R.sigmaPP(1.602 * 10) / 1e-27, 34.3 + 1.88 * Math.log(10) + 0.25 * Math.log(10) ** 2 + 0 * 1, 0.5, 'sigma_inel(10 TeV) from KAB06, about 40 mb');
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
