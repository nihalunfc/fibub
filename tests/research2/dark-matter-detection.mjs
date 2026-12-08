// Checks for src/lib/sci/dark-matter-detection.ts against scipy: the velocity integral eta(v_min) by 2-D numerical integration of the
// truncated Maxwell-Boltzmann distribution, a full independent numpy/scipy dR/dE (Helm form factor via spherical_jn), a quad window integral
// and Poisson limits (chi-square and brentq). Run: node tests/research2/dark-matter-detection.mjs
import * as D from '../../src/lib/sci/dark-matter-detection.ts';
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const near = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol * Math.max(1e-300, Math.abs(b)), `${msg} (got ${a}, want ${b})`);
// 1-5 eta against dblquad (tolerance 1e-4: the numerical reference has a cut-off edge)
for (const [vm, vE, r] of [[50, 232, 0.00365106171794076], [300, 232, 0.0014235365169691168], [600, 232, 3.37035166949499e-05], [300, 202, 0.0013029159065829892], [500, 262, 0.00023456350004637453], [700, 262, 6.1402718612521945e-06]]) near(D.eta(vm, vE), r, 2e-4, `eta(${vm}, ${vE}) equals 2-D numerical integral`);
ok(D.eta(900, 232) === 0, 'no WIMP is fast enough above v_esc + v_E');
// 6 total WIMP flux normalisation: eta(0) with no escape cut is <1/v> = 2/(sqrt(pi) v0)  (exact for a Maxwell-Boltzmann at rest)
near(D.eta(0, 1e-3, 220, 1e9) * Math.sqrt(Math.PI) * 220 / 2, 1, 2e-6, '<1/v> of a Maxwell-Boltzmann halo');
// 7-10 dR/dE against the independent scipy implementation
const xe = D.TARGETS[0].nuclei[0], ar = D.TARGETS[1].nuclei[0], ge = D.TARGETS[2].nuclei[0];
const mk = (mchi, nu, vE) => ({ mchi, sigma: 1e-45, halo: D.SHM, nucleus: nu, vE });
near(D.dRdE(2, mk(100, xe, 232)), 4.2569893569259695e-05, 3e-4, 'Xe, 100 GeV, 2 keV'); near(D.dRdE(10, mk(100, xe, 232)), 2.4844145064331408e-05, 3e-4, 'Xe, 100 GeV, 10 keV');
near(D.dRdE(30, mk(100, xe, 232)), 5.690324848163913e-06, 3e-4, 'Xe, 100 GeV, 30 keV'); near(D.dRdE(10, mk(30, ar, 232)), 7.80445953415883e-06, 3e-4, 'Ar, 30 GeV, 10 keV');
near(D.dRdE(10, mk(30, ar, 262)), 8.06757028825635e-06, 3e-4, 'Ar, 30 GeV, 10 keV in June'); near(D.dRdE(3, mk(10, ge, 232)), 4.4242478758547686e-05, 3e-4, 'Ge, 10 GeV, 3 keV');
near(D.rateInWindow(2, 30, mk(100, xe, 232)), 0.0005279881952688091, 3e-4, 'rate in 2 to 30 keV equals scipy quad');
// 11 form factor: F(0) = 1 and falls with q
near(D.helm(1e-6, 131), 1, 1e-9, 'Helm F(0) = 1'); ok(D.helm(0.2, 131) < D.helm(0.1, 131) && D.helm(0.1, 131) > 0.3, 'Helm form factor falls with momentum transfer');
// 12 zero-recoil rate for no escape speed and a still detector: R0 = n sigma0 <v> / m_N with <v> = 2 v0 / sqrt(pi) (analytic)
{ const mchi = 100, nu = { sym: 'X', A: 100, mass: 100 / D.AMU, frac: 1 }, h = { ...D.SHM, vesc: 1e9 }, sig = 1e-45;
  const R = D.dRdE(1e-6, { mchi, sigma: sig, halo: h, nucleus: nu, vE: 1e-3 });
  // integrate dR/dE over all E to get the total: should equal R0 * (E_R-integral); instead compare with the closed form of the total rate
  const tot = D.rateInWindow(1e-6, 1e6, { mchi, sigma: sig, halo: h, nucleus: nu, vE: 1e-3 }, 4000);
  const mN = 100, muA = mchi * mN / (mchi + mN), muN = mchi * D.M_PROTON / (mchi + D.M_PROTON), s0 = sig * 1e4 * (muA / muN) ** 2;
  // total = n sigma0 <v> / m_N for a point-like nucleus (F = 1): the form factor lowers it, so check it lies between 0.5 and 1 of that
  const full = (0.3 / mchi) * s0 * (2 * 220e5 / Math.sqrt(Math.PI)) / (mN * D.KG_PER_GEV) * 86400;
  ok(R > 0 && tot < full && tot > 0.5 * full, `total rate with form factor (${tot.toExponential(3)}) lies below the point-nucleus value ${full.toExponential(3)}`);
}
// 13 annual modulation: June above December at high energy, phase flips at low energy for light WIMPs
{ const t = D.TARGETS[0], m = { mchi: 100, sigma: 1e-45, halo: D.SHM };
  const hi = D.modulation(40, 60, m, t); ok(hi.relative > 0.03 && Math.abs(hi.peakDay - 152.5) < 1, 'modulation peaks near 2 June above the crossover energy (40 to 60 keV, xenon, 100 GeV)');
  const lo = D.modulation(2, 6, m, t); ok(lo.relative < 0 && Math.abs(lo.peakDay - 335) < 1, 'phase flips to early December at low energy (2 to 6 keV)');
  const lt = D.modulation(1, 2, { mchi: 6, sigma: 1e-45, halo: D.SHM }, D.TARGETS[1]); ok(lt.relative >= -1 && Number.isFinite(lt.mean), 'light WIMP modulation is finite'); }
// 14 Poisson limits
near(D.poissonUpper(0, 0), 2.302585092994046, 1e-9, '0 events: 2.3026'); near(D.poissonUpper(3, 0), 6.680783, 1e-6, '3 events, no background (chi-square)');
near(D.poissonUpper(2, 1.5), 4.126152848302227, 1e-9, '2 events on 1.5 background (scipy brentq)');
near(D.poissonUpper(0, 5), 2.302585092994046, 1e-9, '0 events with background: same limit (CLs)');
// 15 limit scales as 1/exposure and the curve has the usual minimum
const o = { E1: 5, E2: 40, exposureTyr: 1, efficiency: 0.5, observed: 0, background: 0, cl: 0.9 };
near(D.sigmaLimit(50, D.SHM, D.TARGETS[0], { ...o, exposureTyr: 2 }) * 2, D.sigmaLimit(50, D.SHM, D.TARGETS[0], o), 1e-9, 'limit is inversely proportional to exposure');
const cu = D.limitCurve(D.SHM, D.TARGETS[0], o); const imin = cu.lim.indexOf(Math.min(...cu.lim));
ok(cu.mass[imin] > 20 && cu.mass[imin] < 200 && cu.lim[0] > cu.lim[imin] * 100 && cu.lim.at(-1) > cu.lim[imin], 'limit curve is lowest for xenon near tens of GeV and rises at both ends');
// 16 edge cases: absurd inputs stay finite
ok(D.dRdE(10, mk(0.01, xe, 232)) === 0, 'a 10 MeV WIMP cannot recoil a xenon nucleus by 10 keV');
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
