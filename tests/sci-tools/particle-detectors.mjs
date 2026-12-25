// #T1742 Particle detectors, pinned to recent papers (checked 2026-12-08).
// arXiv:2601.12511 (SiPM RICH prototype for ALICE 3): aerogel n = 1.03, saturated Cherenkov angle 242 mrad, pion at 10 GeV/c 241.5 mrad,
// kaon at 8 GeV/c about 234 mrad (expected), pi/K separation above 3 sigma to 10 GeV/c with 3.8 mrad single-photon resolution and 28 photons.
// arXiv:2404.12016 (aligned PbWO4 showers, Soldani et al.): X0 about 0.89 cm for PbWO4 (PDG).
import * as D from '../../src/lib/sci/particle-detectors.ts';

export default async (check, hh) => {
  const c = (p, m) => D.cherenkov(p * 1000, m, 1, 1.03, 2, 1, 1);
  const pi = 139.57039, K = 493.677;
  check('detectors: saturated Cherenkov angle in n = 1.03 aerogel is 242 mrad', Math.abs(D.cherenkov(1e7, pi, 1, 1.03, 2, 1, 1).thetaC * 1000 - 242) < 0.2);
  check('detectors: 10 GeV/c pion angle 241.5 mrad', Math.abs(c(10, pi).thetaC * 1000 - 241.5) < 0.2);
  check('detectors: 8 GeV/c kaon angle about 234 mrad', Math.abs(c(8, K).thetaC * 1000 - 234) < 0.5);
  { const d = (c(10, pi).thetaC - c(10, K).thetaC) * 1000, s = 3.8 / Math.sqrt(28); check('detectors: pi/K separation at 10 GeV/c exceeds 3 sigma for 28 photons', d / s > 3); }
  check('detectors: PbWO4 radiation length about 0.89 cm', Math.abs(D.material({ formula: 'PbWO4', density: 8.28 }).X0cm - 0.89) < 0.01);

  // Jang (2025), EPJ Web of Conferences 320, 00050 (doi:10.1051/epjconf/202532000050, CC BY 4.0): dual-readout absorbers.
  // See src/blog/discoveries/dual-readout-calorimeter-absorbers-timing-and-resolution.md.
  {
    const W = D.material({ formula: 'W', density: 19.3 }), Fe = D.material({ formula: 'Fe', density: 7.874 });
    hh.rel('detectors: tungsten X0 at 19.3 g/cm3 is 0.35042 cm', W.X0cm, 0.35042, 1e-4);
    hh.rel('detectors: iron X0 at 7.874 g/cm3 is 1.75749 cm', Fe.X0cm, 1.75749, 1e-4);
    hh.rel('detectors: the iron-to-tungsten X0 ratio is 5.0155', Fe.X0cm / W.X0cm, 5.0155, 1e-4);
    hh.rel('detectors: 98 % shower containment in tungsten at 20 GeV is 8.000 cm', D.shower(20, W, 'e').L98cm, 8.0002, 1e-4);
    hh.rel('detectors: 98 % shower containment in iron at 20 GeV is 31.590 cm', D.shower(20, Fe, 'e').L98cm, 31.5904, 1e-4);
    // 81 photoelectrons per GeV is a perfect square, so the floor is exactly 100/9 per cent
    hh.rel('detectors: photon-counting floor for 81 pe/GeV is exactly 100/9 per cent', D.stochasticFromPhotoelectrons(81) * 100, 100 / 9, 1e-12);
    // the two printed pion points fix both resolution terms
    hh.rel('detectors: a 25.52 %, b 3.175 % gives 6.53 % at 20 GeV', D.calResolution(20, 0.2552, 0.03175, 0) * 100, 6.5302, 1e-4);
    hh.rel('detectors: the same terms give 4.00 % at 110 GeV', D.calResolution(110, 0.2552, 0.03175, 0) * 100, 4.0002, 1e-4);
  }
};
