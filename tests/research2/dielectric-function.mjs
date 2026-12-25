// Checks for src/lib/sci/dielectric-function.ts against numpy/scipy (reference numbers in dielectric-function.ref.json, made by a scratch
// script: complex Drude + Lorentz, Fresnel, an independent Airy-sum film, scipy.integrate.quad principal values for Tauc-Lorentz),
// the analytic Kramers-Kronig of a Lorentz oscillator, the Drude plasma edge, an injected-parameter fit, and the fdtd-simulator transfer matrix.
import { readFileSync } from 'node:fs';
import * as D from '../../src/lib/sci/dielectric-function.ts';
import { tmm } from '../../src/lib/sci/fdtd-simulator.ts';
const REF = JSON.parse(readFileSync(new URL('./dielectric-function.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const close = (a, b, tol, msg) => { const ok = Math.abs(a - b) <= tol; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg} (${+a.toPrecision(6)} vs ${+b.toPrecision(6)}, tol ${tol})`); if (!ok) fails++; };
const yes = (ok, msg) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); if (!ok) fails++; };
const maxrel = (a, b) => Math.max(...a.map((v, i) => Math.abs(v - b[i]) / Math.max(1e-9, Math.abs(b[i]))));

const M1 = { einf: 2, comps: [{ kind: 'drude', p: [9, 0.05] }, { kind: 'lorentz', p: [3, 2, 0.2] }] };
const eps = D.epsSpectrum(M1, REF.m1_E);
yes(maxrel(eps.map((e) => e[0]), REF.m1_eps.map((e) => e[0])) < 1e-9 && maxrel(eps.map((e) => e[1]), REF.m1_eps.map((e) => e[1])) < 1e-9, 'Drude + Lorentz + eps_inf: eps1 and eps2 at 6 energies match numpy complex arithmetic');
yes(maxrel(eps.map((e) => D.normalR(e)), REF.m1_R0) < 1e-9, 'normal-incidence reflectance matches numpy');
close(Math.max(...eps.map((e, i) => Math.abs(D.absorption(D.refractive(e)[1], REF.m1_E[i]) / REF.m1_alpha[i] - 1))), 0, 1e-9, 'absorption coefficient alpha = 4 pi k / lambda matches numpy');
const obl = eps.map((e) => [D.reflectance(e, 55, 's'), D.reflectance(e, 55, 'p')]);
yes(maxrel(obl.map((o) => o[0]), REF.m1_obl.map((o) => o[0])) < 1e-9 && maxrel(obl.map((o) => o[1]), REF.m1_obl.map((o) => o[1])) < 1e-9, 'oblique reflectance, s and p at 55 degrees, matches numpy');
// film on substrate against an independent Airy-sum formulation
{ const M = { einf: 2, comps: [{ kind: 'lorentz', p: [3, 2, 0.2] }] };
  let worst = 0;
  for (const [E, d, ns, th, pol, R, T] of REF.film) { const e = D.epsAt(M, E), r = D.filmRT(D.refractive(e), d, E, ns, th, pol); worst = Math.max(worst, Math.abs(r.R - R), Math.abs(r.T - T)); }
  close(worst, 0, 1e-9, 'film on substrate (characteristic matrix) matches an independent Airy-sum, s and p, 4 cases'); }
// Tauc-Lorentz eps1 against scipy quad (principal value)
{ const M = { einf: 0, comps: [{ kind: 'tl', p: [100, 3.5, 1.5, 1.5] }] };
  const e = D.epsSpectrum(M, REF.tl_E, 4000);
  close(Math.max(...e.map((v, i) => Math.abs(v[0] - REF.tl_e1[i]))), 0, 2e-3, 'Tauc-Lorentz eps1 from the numerical KK matches scipy quad PV');
  close(Math.max(...e.map((v, i) => Math.abs(v[1] - REF.tl_e2[i]))), 0, 1e-12, 'Tauc-Lorentz eps2 formula'); }
// Sellmeier (fused silica coefficients, lambda 0.6 um): n^2 = 1 + sum
{ const M = { einf: 1, comps: [{ kind: 'sellmeier', p: [0.6961663, 0.0684043 ** 2, 0.4079426, 0.1162414 ** 2, 0.8974794, 9.896161 ** 2] }] };
  close(D.epsAt(M, D.HC / 600)[0], REF.sell[0] + 1, 1e-10, 'Sellmeier eps equals n squared (fused silica, 600 nm)'); close(Math.sqrt(REF.sell[0] + 1), 1.4580, 1e-3, 'fused silica n(600 nm) is 1.458'); }
// Cauchy n = A + B/l^2
{ const M = { einf: 1, comps: [{ kind: 'cauchy', p: [1.5, 0.005, 0] }] }; close(D.refractive(D.epsAt(M, D.HC / 500))[0], 1.5 + 0.005 / 0.25, 1e-12, 'Cauchy n(500 nm) = 1.52'); }

// Kramers-Kronig of a Lorentz oscillator: eps1 from eps2 equals the analytic eps1
{ const p = [3, 2, 0.2], Es = [0.3, 1.0, 1.8, 2.0, 2.4, 3.5, 6];
  const e2 = (E) => (p[0] ** 2 * p[2] * E) / ((p[1] ** 2 - E * E) ** 2 + (p[2] * E) ** 2);
  const kk = D.kkEps1(e2, Es, 20000, 2);
  const exact = Es.map((E) => D.epsAt({ einf: 0, comps: [{ kind: 'lorentz', p }] }, E)[0]);
  close(Math.max(...kk.map((v, i) => Math.abs(v - exact[i]))), 0, 3e-3, 'KK of a Lorentz oscillator reproduces its analytic eps1 (numerical vs analytic)'); }
// KK of R back to n, k: reflectance of a Drude-Lorentz model
{ const M = { einf: 1.5, comps: [{ kind: 'lorentz', p: [4, 3, 0.4] }, { kind: 'lorentz', p: [6, 8, 1] }] };
  const E = D.logGrid(0.01, 300, 900), eps = D.epsSpectrum(M, E), R = eps.map((e) => D.normalR(e));
  const th = D.kkPhase(E, R, { low: 'const', highPower: 0 }), nk = D.nkFromRTheta(R, th);
  const sel = E.map((v, i) => i).filter((i) => E[i] > 0.5 && E[i] < 40);
  const dn = Math.max(...sel.map((i) => Math.abs(nk.n[i] - D.refractive(eps[i])[0]))), dk = Math.max(...sel.map((i) => Math.abs(nk.k[i] - D.refractive(eps[i])[1])));
  close(dn, 0, 0.02, 'KK of R(E) recovers n(E) of a two-oscillator model (0.5 to 40 eV)'); close(dk, 0, 0.02, 'KK of R(E) recovers k(E)'); }
// Drude edge: R minimum near wp / sqrt(eps_inf)
{ const M = { einf: 4, comps: [{ kind: 'drude', p: [9, 0.02] }] }, E = D.linGrid(0.5, 8, 4000), R = D.epsSpectrum(M, E).map((e) => D.normalR(e));
  let im = 0; R.forEach((v, i) => { if (v < R[im]) im = i; });
  // eps1 = 0 at E = wp / sqrt(einf) = 4.5; the reflectance minimum lies just above it (R = ((n-1)/(n+1))^2 with n -> 0 at eps1 = 0)
  const zc = D.zeroCrossings(E, D.epsSpectrum(M, E).map((e) => e[0]))[0].x;
  close(zc, 4.5, 1e-3, 'Drude: eps1 crosses zero at wp / sqrt(eps_inf) = 4.5 eV'); close(E[im], 9 / Math.sqrt(3), 0.01, 'Drude: reflectance minimum where eps1 = 1, at wp / sqrt(eps_inf - 1)');
  const at = (x) => R[Math.round((x - 0.5) / 7.5 * 3999)]; yes(at(4.3) > 0.95 && at(4.8) < 0.5, 'Drude: reflectance edge, R above 0.95 below wp / sqrt(eps_inf) and falling sharply above it'); }
// causality: eps2 >= 0 for all models; eps1 and eps2 satisfy the KK pair for Drude + Lorentz (high-energy limit eps -> eps_inf)
{ const e = D.epsSpectrum(M1, D.logGrid(0.01, 100, 300)); yes(e.every((v) => v[1] >= 0), 'eps2 is never negative (absorption only)'); close(D.epsAt(M1, 5000)[0], 2, 1e-3, 'eps1 tends to eps_inf at high energy'); }
// sum rule: integral of E eps2 dE = pi wp^2 / 2 for Drude (n_eff gives the carrier density), 9 eV -> 5.87e28 m^-3
{ const E = D.logGrid(1e-4, 1e5, 20000), e = D.epsSpectrum({ einf: 1, comps: [{ kind: 'drude', p: [9, 0.05] }] }, E), nc = D.neffCumulative(E, e.map((v) => v[1]));
  close(nc[nc.length - 1] / 5.87e28, 1, 0.01, 'sum rule: effective density of a Drude metal with wp = 9 eV is 5.87e28 per m^3'); close(D.plasmaFromDensity(5.87e28), 9, 0.01, 'plasma frequency from carrier density (9 eV for 5.87e28 per m^3)'); }
// unit conversions
close(D.fromUnit(500, 'nm'), 2.47968, 1e-4, '500 nm is 2.4797 eV'); close(D.toUnit(1, 'cm-1'), 8065.54, 0.01, '1 eV is 8065.54 per cm'); close(D.fromUnit(D.toUnit(1.7, 'THz'), 'THz'), 1.7, 1e-12, 'THz round trip');
// fit recovers injected parameters (R of a Drude + Lorentz metal, bounds on, noise-free), starting 20 percent off
{ const truth = { einf: 2, comps: [{ kind: 'drude', p: [9, 0.05] }, { kind: 'lorentz', p: [3, 2, 0.2] }] };
  const E = D.linGrid(0.3, 6, 300), setup = { kind: 'eps', E, a: D.epsSpectrum(truth, E).map((e) => e[0]), b: D.epsSpectrum(truth, E).map((e) => e[1]) };
  const m = { einf: 2, comps: [{ kind: 'drude', p: [9 * 1.15, 0.05 * 1.3], free: [true, true], lo: [1, 0.001], hi: [20, 1] }, { kind: 'lorentz', p: [3 * 0.85, 2 * 1.08, 0.2 * 1.2], free: [true, true, true], lo: [0.1, 0.5, 0.01], hi: [10, 5, 2] }] };
  const r = D.fitModel(m, setup);
  const got = [...m.comps[0].p, ...m.comps[1].p], want = [9, 0.05, 3, 2, 0.2];
  close(Math.max(...got.map((v, i) => Math.abs(v / want[i] - 1))), 0, 1e-4, `fit of eps1 + eps2 recovers the injected Drude + Lorentz parameters (${r.iterations} iterations)`);
  const m2 = { einf: 2, comps: [{ kind: 'drude', p: [9, 0.05] }, { kind: 'lorentz', p: [3, 2, 0.2] }] };
  const Rdat = D.epsSpectrum(m2, E).map((e) => D.normalR(e));
  const m3 = { einf: 2, comps: [{ kind: 'drude', p: [8.2, 0.07], free: [true, true], lo: [1, 0.001], hi: [20, 1] }, { kind: 'lorentz', p: [3, 2, 0.2] }] };
  D.fitModel(m3, { kind: 'R', E, a: Rdat });
  close(Math.abs(m3.comps[0].p[0] - 9) + Math.abs(m3.comps[0].p[1] - 0.05), 0, 1e-3, 'fit of R alone recovers the Drude wp and gamma');
  const m4 = { einf: 2, comps: [{ kind: 'lorentz', p: [3, 2, 0.2], free: [true, true, true], lo: [0.1, 0.5, 0.01], hi: [2.5, 5, 2] }] };
  D.fitModel(m4, { kind: 'eps', E, a: D.epsSpectrum({ einf: 2, comps: [{ kind: 'lorentz', p: [3, 2, 0.2] }] }, E).map((e) => e[0]), b: D.epsSpectrum({ einf: 2, comps: [{ kind: 'lorentz', p: [3, 2, 0.2] }] }, E).map((e) => e[1]) });
  yes(m4.comps[0].p[0] <= 2.5 + 1e-9, 'a bound is never crossed during the fit (strength limited to 2.5)'); }
// Fresnel against the fdtd-simulator transfer matrix (lossless film, normal incidence)
{ const n = 2.0, nS = 1.5, Dnm = 150, lam = 600, f = 1; const ref = tmm([{ n, d: Dnm / lam }], 1, nS, f);
  const mine = D.filmRT([n, 0], Dnm, D.HC / lam, nS, 0, 's'); close(mine.R, ref.R, 1e-12, 'film R equals the fdtd-simulator transfer matrix'); close(mine.T, ref.T, 1e-12, 'film T equals the fdtd-simulator transfer matrix'); close(mine.A, 0, 1e-12, 'a lossless film absorbs nothing'); }
// edge cases
{ let msg = ''; try { D.fitModel({ einf: 1, comps: [{ kind: 'drude', p: [9, 0.05] }] }, { kind: 'R', E: [1, 2], a: [0.5, 0.6] }); } catch (e) { msg = e.message; } yes(/free parameters|Tick/.test(msg), 'fitting with nothing ticked gives a plain message'); }
{ const e = D.epsAt({ einf: 1, comps: [] }, 2); close(D.normalR(e), 0, 1e-15, 'vacuum reflects nothing'); }
// audit items 166, 197, 198 (2026-12-08). References computed with scipy.constants (e, hbar, h, eps0, m_e, c), not from any paper.
const rl = (a, b, f, msg) => close(a / b, 1, f, msg);
// 166 carrier density from a printed plasma frequency: n = eps0 m* m_e eps_inf (omega_p e / hbar)^2 / e^2
rl(D.densityFromPlasma(9), 5.874493439447731e28, 2e-6, 'densityFromPlasma(9 eV) equals scipy.constants (5.8745e28 per m^3)');
rl(D.densityFromPlasma(2.5, 0.3, 4), 5.439345777266418e27, 2e-6, 'densityFromPlasma with m* = 0.3 and eps_inf = 4 equals scipy.constants');
for (const [n, m, e] of [[5.87e28, 1, 1], [3e26, 0.25, 12], [1e22, 2.1, 5.5]]) { rl(D.densityFromPlasma(D.plasmaFromDensity(n, m, e), m, e), n, 1e-12, `round trip density -> plasma -> density (n = ${n}, m* = ${m}, eps_inf = ${e})`); rl(D.massFromPlasmaAndDensity(D.plasmaFromDensity(n, m, e), n, e), m, 1e-12, `round trip recovers m* = ${m}`); }
// 198 unit converters: factors from scipy.constants: e/hbar = 1.519267447878626e15 rad/s per eV, e/h = 241.79892420849183 THz per eV, 8065.543937349211 cm^-1 per eV
rl(D.evToRadPerS(1), 1.519267447878626e15, 5e-8, '1 eV is 1.51927e15 rad/s'); rl(D.evToTHz(1), 241.79892420849183, 5e-8, '1 eV is 241.799 THz'); rl(D.evToWavenumber(1), 8065.543937349211, 5e-8, '1 eV is 8065.54 cm^-1');
rl(D.evToRadPerS(1), 2 * Math.PI * D.evToTHz(1) * 1e12, 1e-12, 'rad/s per eV is exactly 2 pi times the THz factor');
for (const u of ['eV', 'THz', 'rad/s', 'cm-1']) rl(D.energyFromUnit(D.energyToUnit(0.37, u), u), 0.37, 1e-12, `unit round trip through ${u}`);
rl(D.energyFromUnit(1e15, 'rad/s'), 0.6582, 1e-3, '1e15 rad/s is 0.658 eV'); rl(D.energyFromUnit(9 * 8065.543937349211, 'cm-1'), 9, 5e-8, '72589 cm^-1 is 9 eV');
// 197 d.c. resistivity: rho = gamma / (eps0 omega_p^2). scipy.constants gives 1.8355322 uOhm cm for (9, 0.02 eV), 6.4243628 for (9, 0.07), 1.8319136e-8 ohm m for two Drude bands (9, 0.02) + (2, 0.5)
{ const m1 = { einf: 1, comps: [{ kind: 'drude', p: [9, 0.02] }] }, m2 = { einf: 1, comps: [{ kind: 'drude', p: [9, 0.07] }, { kind: 'lorentz', p: [2.6, 2.7, 0.6] }] }, m3 = { einf: 1, comps: [{ kind: 'drude', p: [9, 0.02] }, { kind: 'drude', p: [2, 0.5] }] };
  rl(D.rhoDCMicroOhmCm(m1), 1.8355322269875012, 5e-7, 'rhoDC of (omega_p 9 eV, gamma 0.02 eV) is 1.8355 uOhm cm'); rl(D.rhoDCMicroOhmCm(m2), 6.424362794456256, 5e-7, 'rhoDC with a Lorentz band added (it does not conduct at d.c.) is 6.4244 uOhm cm'); rl(D.rhoDC(m3), 1.831913632158546e-8, 5e-7, 'two Drude bands conduct in parallel');
  for (const [m, nm] of [[m1, 'one Drude band'], [m2, 'Drude + Lorentz'], [m3, 'two Drude bands']]) { const a = D.rhoDC(m), b = D.rhoDC(m, 'recipe'); close(Math.abs(a / b - 1), 0, 1e-4, `analytic rho_dc agrees with the tiny-energy sigma1 recipe to better than 1 part in 1e4 (${nm}: ${+(Math.abs(a / b - 1)).toPrecision(2)})`); } }
yes(Number.isNaN(D.rhoDC({ einf: 2, comps: [{ kind: 'lorentz', p: [3, 2, 0.2] }] })) && Number.isNaN(D.rhoDC({ einf: 2, comps: [] }, 'recipe')), 'a model with no Drude part has no d.c. resistivity (NaN, not 0 or Infinity)');
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
