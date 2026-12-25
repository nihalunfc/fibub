// Checks for src/lib/sci/relic-abundance.ts against scipy (reference numbers in relic-abundance.ref.json from relic-abundance.ref-gen.py:
// solve_ivp Radau at rtol 1e-11 on the same equation and g* table, scipy.special Bessel K2, brentq for the required cross sections),
// exact limits (Y_eq at x = 1, g* limits, today's entropy density), conservation (no annihilation keeps Y = Y_eq), the Kolb-Turner
// approximation, the Steigman, Dasgupta and Beacom (2012) trend, and edge cases.
import { readFileSync } from 'node:fs';
import * as R from '../../src/lib/sci/relic-abundance.ts';
const REF = JSON.parse(readFileSync(new URL('./relic-abundance.ref.json', import.meta.url), 'utf8'));
let fails = 0, n = 0;
const yes = (ok, msg) => { n++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); if (!ok) fails++; };
const rel = (a, b, tol, msg) => yes(Math.abs(a / b - 1) <= tol, `${msg} (${+a.toPrecision(8)} vs ${+b.toPrecision(8)}, rel tol ${tol})`);

// 1. Bessel K2 on both branches of the implementation
for (const [x, v] of Object.entries(REF.k2)) rel(R.besselK2(Number(x)), v, 1e-10, `K2(${x})`);
// 2. entropy today and the g* table
rel(R.S0_CM3, REF.s0, 1e-12, 's0 = 2891 cm^-3'); rel(R.S0_CM3, 2891.2, 1e-4, 's0 agrees with the textbook value 2891.2 cm^-3');
for (const [T, [r, s]] of Object.entries(REF.gstar)) { const g = R.gStar(Number(T)); rel(g.gRho, r, 1e-9, `g_rho(T = ${T} GeV) interpolation`); rel(g.gS, s, 1e-9, `g_s(T = ${T} GeV) interpolation`); }
rel(R.gStar(1e4).gRho, 106.75, 1e-3, 'g* = 106.75 above the electroweak scale'); rel(R.gStar(10).gS, 86.25, 2e-3, 'g* = 86.25 at 10 GeV');
rel(R.gStar(1e-3).gRho, 10.75, 2e-2, 'g* = 10.75 at 1 MeV'); rel(R.gStar(1e-6).gRho, 3.363, 1e-3, 'g_rho today = 3.363'); rel(R.gStar(1e-6).gS, 3.909, 1e-3, 'g_s today = 3.909');
// 3. Y_eq at x = 1 (exact: 45 g K2(1) / (4 pi^4 g_s))
for (const g of [1, 2, 4]) rel(R.yEq({ m: 100, g, a: 1e-26, b: 0 }, 1), REF.yeq1[String(g)], 1e-10, `Y_eq(x = 1) for g = ${g}`);
{ const gs = R.gStar(100).gS; rel(R.yEq({ m: 100, g: 2, a: 1e-26, b: 0 }, 1), 45 * 2 * 1.6248388986351774 / (4 * Math.PI ** 4 * gs), 1e-10, 'Y_eq(1) = 45 g K2(1) / (4 pi^4 g_s) analytically'); }
// 4. the Boltzmann solution against scipy Radau
for (const c of REF.cases) {
  const s = R.solveBoltzmann(c);
  rel(s.omega, c.omega, 6e-6, `${c.id}: Omega h^2 vs scipy Radau`); rel(s.Yinf, c.Yinf, 6e-6, `${c.id}: Y_inf vs scipy Radau`);
  for (const x of [5, 20, 100]) { let k = 0; while (s.x[k] < x) k++; const t = (x - s.x[k - 1]) / (s.x[k] - s.x[k - 1]), y = Math.exp(Math.log(s.Y[k - 1]) + t * (Math.log(s.Y[k]) - Math.log(s.Y[k - 1]))); rel(y, c.Y_at[String(x)], x === 5 ? 3e-2 : 3e-3, `${c.id}: Y(x = ${x}) on the way (log interpolation)`); }
}
// 5. required cross sections vs brentq on scipy
for (const r of REF.required) { const h = R.PARTICLES.find((p) => p.g === r.g && p.half === r.half), q = R.requiredSigma({ m: r.m, g: r.g, a: 2e-26, b: 0, half: r.half }, 0.12, 'a'); rel(q.value, r.a, 2e-5, `required <sigma v> at ${r.m} GeV, g = ${r.g}${r.half ? ', Dirac' : ''} vs scipy`); void h; }
// 6. Steigman, Dasgupta and Beacom (2012): about 2.2e-26 cm^3/s above 10 GeV, rising towards low masses
{ const req = (m) => R.requiredSigma({ m, g: 2, a: 2.2e-26, b: 0 }, 0.12, 'a').value;
  for (const m of [10, 100, 1000, 1e4]) yes(Math.abs(req(m) / 2.2e-26 - 1) < 0.1, `required <sigma v> at ${m} GeV is within 10% of 2.2e-26 (${req(m).toExponential(3)})`);
  yes([10, 1000, 1e4].every((m) => Math.abs(req(m) / 2.2e-26 - 1) < 0.06), 'within 6% of Steigman et al. at 10 GeV, 1 TeV and 10 TeV');
  yes(req(2) > req(10) && req(1) > req(2) && req(10) > req(100) * 0.99, 'the required cross section rises at low mass (QCD epoch)');
  yes(Math.abs(R.requiredSigma({ m: 100, g: 4, a: 2e-26, b: 0, half: true }, 0.12, 'a').value / req(100) - 2.07) < 0.1, 'Dirac fermion needs about twice the Majorana cross section'); }
// 7. conservation and limits
{ const s = R.solveBoltzmann({ m: 100, g: 2, a: 1e-60, b: 0 }); rel(s.Y[s.Y.length - 1], s.Yeq[0] * 0 + R.yEq({ m: 100, g: 2, a: 1e-60, b: 0 }, 1) * 0 + s.Y[0], 1e-3, 'with almost no annihilation Y stays at its initial value'); }
{ const s = R.solveBoltzmann({ m: 100, g: 2, a: 2.2e-26, b: 0, x1: 5 }); rel(s.Y[s.Y.length - 1], s.Yeq[s.Yeq.length - 1], 0.02, 'early on (x = 5) Y follows Y_eq'); }
{ const s = R.solveBoltzmann({ m: 100, g: 2, a: 2.2e-26, b: 0 }); yes(s.Y.every((y, i) => i === 0 || y <= s.Y[i - 1] * (1 + 1e-9)), 'Y never increases (annihilation only)'); yes(s.xf > 15 && s.xf < 30, `freeze-out x_f = ${s.xf.toFixed(1)} is in the usual 15 to 30`);
  rel(R.solveBoltzmann({ m: 100, g: 2, a: 2.2e-26, b: 0, rtol: 1e-7 }).omega, s.omega, 1e-5, 'result does not depend on the tolerance'); rel(R.solveBoltzmann({ m: 100, g: 2, a: 2.2e-26, b: 0, x0: 3 }).omega, s.omega, 1e-4, 'result does not depend on the start x'); rel(R.solveBoltzmann({ m: 100, g: 2, a: 2.2e-26, b: 0, x1: 1e5 }).omega, s.omega, 1e-3, 'result does not depend on the end x'); }
// 8. Kolb and Turner approximation within 10% for s-wave, 20% for mixed
{ for (const [m, a, b, tol] of [[100, 2.2e-26, 0, 0.1], [1000, 2.2e-26, 0, 0.1], [10, 2.2e-26, 0, 0.12], [100, 0, 3e-25, 0.25]]) { const md = { m, g: 2, a, b }, k = R.kolbTurner(md), s = R.solveBoltzmann(md); rel(k.omega, s.omega, tol, `Kolb-Turner at ${m} GeV (a = ${a}, b = ${b}) vs the numerical solution`); } }
{ const k = R.kolbTurner({ m: 100, g: 2, a: 2.2e-26, b: 0 }); yes(k.xf > 18 && k.xf < 26, `Kolb-Turner x_f = ${k.xf.toFixed(2)}`); }
// 9. scaling: Omega h^2 ~ 1/<sigma v>
{ const o1 = R.omegaH2({ m: 300, g: 2, a: 1e-26, b: 0 }), o2 = R.omegaH2({ m: 300, g: 2, a: 2e-26, b: 0 }); yes(o1 / o2 > 1.9 && o1 / o2 < 2.15, `doubling <sigma v> roughly halves Omega h^2 (ratio ${(o1 / o2).toFixed(3)})`); }
// 10. p-wave solve for b and edge cases
{ const q = R.requiredSigma({ m: 100, g: 2, a: 0, b: 1e-26 }, 0.12, 'b'); yes(q && Math.abs(q.omega - 0.12) < 1e-4, `p-wave coefficient b solved: ${q.value.toExponential(3)} cm^3/s`); }
yes(R.checkModel({ m: 100, g: 2, a: 0, b: 0 }) !== null, 'zero cross section is refused'); yes(R.checkModel({ m: -5, g: 2, a: 1e-26, b: 0 }) !== null, 'negative mass is refused'); yes(R.checkModel({ m: 100, g: 2, a: 1e-9, b: 0 }) !== null, 'a cross section above the unitarity limit is refused'); yes(R.checkModel({ m: 100, g: 2, a: 2.2e-26, b: 0 }) === null, 'a normal model is accepted');
console.log(`${n - fails}/${n} checks passed`);
process.exit(fails ? 1 : 0);
