// #T neutrino-oscillations: headline values from recent papers.
// NuFIT 6.0 (Esteban et al., arXiv:2410.05380, JHEP 12 (2024) 216): best fit NO, IC19 without SK-atm: theta12 = 33.68, theta23 = 48.5, theta13 = 8.52 degrees.
// Jesus-Valls, Petcov, Xia (arXiv:2411.12344, 2024): neutrinos cross the Earth's core for cos(zenith) in [-1, -0.84], path length at least 10665.7 km; mantle resonance about 6 to 10 GeV for PREM mantle densities 3.6 to 4.9 g/cm3.
// Denton and Parke (arXiv:2401.10326, 2024): atmospheric matter resonance about 11 GeV at 3 g/cm3.
import * as N from '../../src/lib/sci/neutrino-oscillations.ts';
export default async (check, h) => {
  const p = N.nufitParams('NO');
  check('NuFIT 6.0 angles: 33.68, 48.5, 8.52 degrees (arXiv:2410.05380)', Math.abs(p.th12 - 33.68) < 0.05 && Math.abs(p.th23 - 48.5) < 0.05 && Math.abs(p.th13 - 8.52) < 0.01);
  const core = (c) => N.earthPath(c).some((l) => l.rho > 10), tot = N.chordLength(Math.cos((146.83 * Math.PI) / 180));
  check('core is crossed at cos(zenith) = -0.85 and not at -0.80 (arXiv:2411.12344)', core(-0.85) && !core(-0.8));
  check('chord at the core-crossing edge 146.83 degrees is 10665.7 km within 0.05% (arXiv:2411.12344)', Math.abs(tot - 10665.7) / 10665.7 < 5e-4);
  const Eres = (dm, th13, rho) => (dm * Math.cos((2 * th13 * Math.PI) / 180)) / (N.A_COEF * 0.5 * rho);
  check('mantle resonance 6 to 10 GeV for rho 3.6 to 4.9 (arXiv:2411.12344)', Eres(2.4e-3 + 7.53e-5, p.th13, 4.9) > 6 && Eres(2.4e-3 + 7.53e-5, p.th13, 3.6) < 10);
  check('atmospheric resonance about 11 GeV at 3 g/cm3 (arXiv:2401.10326)', Math.abs(Eres(N.dm31Of(p), p.th13, 3) - 11) < 1);

  // Mikola, V. for T2K and NOvA (2024), EPJ Web of Conf. 312: 02002, doi:10.1051/epjconf/202431202002 (CC BY 4.0):
  // baselines 295 and 810 km, peak energies 0.6 and 2 GeV, sin^2 2theta13 = 0.085, sin^2 theta23 = 0.5,
  // |dm2_32| = 2.44e-3 eV^2. Crust 2.7 g/cm3 is our assumption. Pinned to closed forms where one exists.
  const TH13 = (Math.asin(Math.sqrt(0.085)) / 2) * (180 / Math.PI), DM32 = 2.44e-3, RHO = 2.7;
  const pp = (delta, ord) => ({ th12: p.th12, th13: TH13, th23: 45, delta, dm21: p.dm21, dm3l: ord === 'NO' ? DM32 + p.dm21 : DM32, ordering: ord });
  h.rel('nu: sin^2 2theta13 = 0.085 gives sin^2 theta13 = 0.021722, 1.1 % from NuFIT 6.0 (EPJ Web Conf 312: 02002)', Math.sin((TH13 * Math.PI) / 180) ** 2, 0.085 / (2 + 2 * Math.sqrt(1 - 0.085)), 1e-12);
  // The first vacuum maximum: at L/E = pi/(2 (K_PHASE/2) dm2) the phase is exactly pi/2.
  const KH = N.K_PHASE / 2, loeMax = Math.PI / (2 * KH * DM32);
  h.near('nu: the first-maximum L/E makes sin^2(phase) exactly 1', Math.sin(KH * DM32 * loeMax) ** 2, 1, 1e-15);
  h.rel('nu: 295 km / 0.6 GeV sits at sin^2(phase) = 0.99741 (T2K)', Math.sin((KH * DM32 * 295) / 0.6) ** 2, 0.9974075, 1e-6);
  h.rel('nu: 810 km / 2 GeV sits at sin^2(phase) = 0.90174, and the maximum is at 1.5940 GeV (NOvA)', Math.sin((KH * DM32 * 810) / 2) ** 2, 0.9017361, 1e-6);
  h.rel('nu: 810 km reaches its first maximum at 1.59403 GeV', 810 / loeMax, 1.5940330, 1e-6);
  // Every row of the probability matrix must sum to 1, in vacuum and in matter.
  let unit = 0;
  for (const [L, E] of [[295, 0.6], [810, 2]]) for (const med of [N.vacuum(L), N.slab(L, RHO)]) for (const anti of [false, true]) {
    for (const row of N.probMatrix(pp(270, 'NO'), E, med, anti)) unit = Math.max(unit, Math.abs(row.reduce((a, b) => a + b, 0) - 1));
  }
  h.near('nu: every probMatrix row sums to 1 in vacuum and in 2.7 g/cm3, both signs', unit, 0, 1e-12);
  // Vacuum with deltaCP = 0 is CP symmetric; matter is not.
  const Pe = (L, E, d, ord, anti, rho) => N.probMatrix(pp(d, ord), E, rho ? N.slab(L, rho) : N.vacuum(L), anti)[1][0];
  let cpSym = 0;
  for (const [L, E] of [[295, 0.6], [810, 2]]) cpSym = Math.max(cpSym, Math.abs(Pe(L, E, 0, 'NO', false, 0) - Pe(L, E, 0, 'NO', true, 0)));
  h.near('nu: in vacuum with deltaCP = 0 neutrino and antineutrino appearance are equal', cpSym, 0, 1e-12);
  const sh = (L, ord) => Pe(L, L === 295 ? 0.6 : 2, 0, ord, false, RHO) / Pe(L, L === 295 ? 0.6 : 2, 0, ord, false, 0) - 1;
  check('nu: matter raises appearance by 9.0 % at 295 km and 18.0 % at 810 km for normal ordering', Math.abs(sh(295, 'NO') - 0.090169) < 1e-5 && Math.abs(sh(810, 'NO') - 0.179529) < 1e-5);
  check('nu: the 810 km matter shift is 1.99 times the 295 km one, between 1.9 and 2.1', sh(810, 'NO') / sh(295, 'NO') > 1.9 && sh(810, 'NO') / sh(295, 'NO') < 2.1);
  check('nu: flipping to inverted ordering flips the sign of the matter shift at both baselines', sh(295, 'IO') < 0 && sh(810, 'IO') < 0);
  // The matter potential is linear in energy, so A(2 GeV)/A(0.6 GeV) = 10/3 exactly.
  h.rel('nu: matterA is linear in energy, so A(2)/A(0.6) = 10/3 exactly', N.matterA(RHO, 0.5, 2) / N.matterA(RHO, 0.5, 0.6), 10 / 3, 1e-12);
  // sin^2 2theta23 = 0.5 has no solution inside the paper's own plotted range 0.3 to 0.7 for sin^2 theta23.
  const a = Math.asin(Math.sqrt(0.5)) / 2, roots = [Math.sin(a) ** 2, Math.cos(a) ** 2];
  h.near('nu: the two roots of sin^2 2theta23 = 0.5 are (1 -/+ 1/sqrt 2)/2', roots[0], (1 - Math.SQRT1_2) / 2, 1e-15);
  check('nu: neither root of sin^2 2theta23 = 0.5 lies in the plotted range 0.3 to 0.7', roots.every((r) => r < 0.3 || r > 0.7));
};
