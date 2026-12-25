// Checks for src/lib/sci/qed-scattering.ts against a numpy calculation that builds Dirac spinors and gamma matrices and sums |M|^2 over
// spins and polarisations (no analytic formula shared with the library), plus textbook identities. Run: node tests/research2/qed-scattering.mjs
import * as Q from '../../src/lib/sci/qed-scattering.ts';
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const near = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol * Math.abs(b), `${msg} (got ${a}, want ${b})`);
// 1-2 e+e- -> mu+mu- from explicit spinors, with mass
near(Q.mumuDiff(100, 0.3, 0.105658), 1.4513162379983703e-07, 1e-6, 'mu pair dσ/dΩ at √s = 10 GeV, cosθ = 0.3 (spinor sum)');
near(Q.mumuDiff(100, -0.6, 0.105658), 1.8105221444989576e-07, 1e-6, 'mu pair at cosθ = -0.6');
near(Q.mumuDiff(10000, 0.2, 1.77686), 1.3852736799930415e-09, 1e-6, 'tau pair at √s = 100 GeV (mass term)');
// 3 total from numerical integral of the spinor calculation
near(Q.mumuTotal(100, 0.105658), 2.230587355249275e-06, 1e-6, 'mu pair total equals the integral of the spinor calculation');
// 4-5 Bhabha and Moller
near(Q.bhabhaDiff(100, 0.3), 2.5941288678395173e-06, 1e-6, 'Bhabha dσ/dΩ (spinor sum, both diagrams)'); near(Q.bhabhaDiff(100, -0.6), 5.87096183587773e-07, 1e-6, 'Bhabha at cosθ = -0.6');
near(Q.mollerDiff(100, 0.3), 6.139949983052114e-06, 1e-6, 'Moller dσ/dΩ (spinor sum)'); near(Q.mollerDiff(100, -0.6), 1.4677404589694323e-05, 1e-6, 'Moller at cosθ = -0.6');
// 6-8 Compton: lab frame, x = E/m (python in units m = 1, so dσ/dΩ scales with 1/m^2)
for (const [x, c, r] of [[0.1, 0.3, 2.5455427447987886e-05], [2.0, -0.5, 5.824366900672349e-06], [10, 0.9, 1.5376328617775044e-05]]) near(Q.comptonDiff(x * Q.M_E, c) * Q.M_E ** 2, r, 1e-6, `Klein-Nishina dσ/dΩ, x = ${x}, cosθ = ${c} (spinor sum)`);
for (const [x, r] of [[0.1, 0.0003753356756815244], [2, 0.0001401322872082352], [10, 5.476527969045842e-05]]) near(Q.comptonTotal(x * Q.M_E) * Q.M_E ** 2, r, 1e-7, `Klein-Nishina total, x = ${x} (integral of spinor sum)`);
near(Q.comptonTotal(1e-8 * Q.M_E), Q.thomson, 1e-6, 'Compton total goes to the Thomson cross section 8π r_e²/3 (0.6652 barn)'); near(Q.thomson * Q.GEV2_TO_BARN, 0.665246e-24 / 1e-24 * 1, 1e-4, 'Thomson cross section in barn');
// 9-10 annihilation: differential (spinor sum) and total (Dirac) with the numerical integral
near(Q.annihDiff(1e-5, 0.3), 7.746996819208667, 1e-6, 'e+e- to γγ dσ/dΩ near threshold (spinor sum)'); near(Q.annihDiff(4, 0.8), 6.0647368878893614e-05, 1e-6, 'e+e- to γγ at √s = 2 GeV (spinor sum)');
near(Q.annihTotalDirac(Q.gammaFromT(0) + (4 / (2 * Q.M_E * Q.M_E)) * 0 + (4 / (2 * Q.M_E ** 2) - 2)), 0.001300258694914946, 1e-6, 'Dirac total equals the integral of the spinor calculation at √s = 2 GeV');
{ const s = 1e-5, g = s / (2 * Q.M_E ** 2) - 1; near(Q.annihTotalDirac(g), 108.39449684964508, 1e-5, 'Dirac total near threshold (spinor integral)'); near(Q.integrate((c) => Q.annihDiff(s, c), -1, 1) * Math.PI, Q.annihTotalDirac(g), 1e-6, 'library angular integral agrees with the closed form'); }
// 11 low-energy limit: sigma v -> pi r_e^2 c
{ const g = 1 + 1e-6, b = Math.sqrt(1 - 1 / (g * g)); near(Q.annihTotalDirac(g) * b, Math.PI * Q.RE_GEV ** 2, 1e-3, 'σ v tends to π r_e² c at low speed'); }
// 12 Mott: closed-form total against numerical integration; Mott to Rutherford ratio
{ const T = 0.5, Z = 79, th = 0.2, num = Q.integrate((x) => Q.mottDiff(T, x, Z) * 2 * Math.PI * Math.sin(x), th, Math.PI, 40); near(Q.mottTotalAbove(T, th, Z), num, 1e-8, 'Mott total above θ_min equals the numerical integral'); }
{ const T = 1.0, p = Q.mottMomentum(T), b = p / (T + Q.M_E), th = 2.0; near(Q.mottDiff(T, th, 79) / Q.rutherfordDiff(T, th, 79), 1 - b * b * Math.sin(th / 2) ** 2, 1e-12, 'Mott / Rutherford = 1 - β² sin²(θ/2)'); }
near(Q.mottDiff(1e-10, Math.PI / 2, 1) / Q.rutherfordDiff(1e-10, Math.PI / 2, 1), 1, 1e-6, 'Mott goes to Rutherford at low speed');
// 13 identities: Bhabha s-channel part equals the muon formula; sigma(mumu) = 86.8 nb / s[GeV^2] at high energy
near(Q.mumuTotal(10000, 0) * 1e4 * Q.GEV2_TO_NB, 86.8, 1e-3, 'σ(e+e- → μ+μ-) = 86.8 nb / s (massless limit)');
near(Q.mumuDiff(100, 0.3, 0) / (1 + 0.09), Q.ALPHA ** 2 / (4 * 100), 1e-12, 'massless 1 + cos²θ shape');
// 14-15 edge cases: below threshold gives zero, no NaN
ok(Q.mumuTotal(0.01, 0.105658) === 0 && Q.mumuDiff(0.01, 0.2, 0.105658) === 0, 'below the muon threshold the cross section is 0');
for (const pr of ['mumu', 'bhabha', 'moller', 'compton', 'mott', 'annih']) { const r = Q.evaluate(pr, { ...Q.DEFAULTS, E: pr === 'annih' || pr === 'mott' || pr === 'compton' ? 0.001 : 10 }); ok(Number.isFinite(r.total) && Number.isFinite(r.diff(0.2)), `${pr}: finite total and angular value at default input`); }
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
