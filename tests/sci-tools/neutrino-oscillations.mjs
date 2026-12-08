// #T neutrino-oscillations: headline values from recent papers.
// NuFIT 6.0 (Esteban et al., arXiv:2410.05380, JHEP 12 (2024) 216): best fit NO, IC19 without SK-atm: theta12 = 33.68, theta23 = 48.5, theta13 = 8.52 degrees.
// Jesus-Valls, Petcov, Xia (arXiv:2411.12344, 2024): neutrinos cross the Earth's core for cos(zenith) in [-1, -0.84], path length at least 10665.7 km; mantle resonance about 6 to 10 GeV for PREM mantle densities 3.6 to 4.9 g/cm3.
// Denton and Parke (arXiv:2401.10326, 2024): atmospheric matter resonance about 11 GeV at 3 g/cm3.
import * as N from '../../src/lib/sci/neutrino-oscillations.ts';
export default async (check) => {
  const p = N.nufitParams('NO');
  check('NuFIT 6.0 angles: 33.68, 48.5, 8.52 degrees (arXiv:2410.05380)', Math.abs(p.th12 - 33.68) < 0.05 && Math.abs(p.th23 - 48.5) < 0.05 && Math.abs(p.th13 - 8.52) < 0.01);
  const core = (c) => N.earthPath(c).some((l) => l.rho > 10), tot = N.chordLength(Math.cos((146.83 * Math.PI) / 180));
  check('core is crossed at cos(zenith) = -0.85 and not at -0.80 (arXiv:2411.12344)', core(-0.85) && !core(-0.8));
  check('chord at the core-crossing edge 146.83 degrees is 10665.7 km within 0.05% (arXiv:2411.12344)', Math.abs(tot - 10665.7) / 10665.7 < 5e-4);
  const Eres = (dm, th13, rho) => (dm * Math.cos((2 * th13 * Math.PI) / 180)) / (N.A_COEF * 0.5 * rho);
  check('mantle resonance 6 to 10 GeV for rho 3.6 to 4.9 (arXiv:2411.12344)', Eres(2.4e-3 + 7.53e-5, p.th13, 4.9) > 6 && Eres(2.4e-3 + 7.53e-5, p.th13, 3.6) < 10);
  check('atmospheric resonance about 11 GeV at 3 g/cm3 (arXiv:2401.10326)', Math.abs(Eres(N.dm31Of(p), p.th13, 3) - 11) < 1);
};
