// #T1742 Particle detectors, pinned to recent papers (checked 2026-12-08).
// arXiv:2601.12511 (SiPM RICH prototype for ALICE 3): aerogel n = 1.03, saturated Cherenkov angle 242 mrad, pion at 10 GeV/c 241.5 mrad,
// kaon at 8 GeV/c about 234 mrad (expected), pi/K separation above 3 sigma to 10 GeV/c with 3.8 mrad single-photon resolution and 28 photons.
// arXiv:2404.12016 (aligned PbWO4 showers, Soldani et al.): X0 about 0.89 cm for PbWO4 (PDG).
import * as D from '../../src/lib/sci/particle-detectors.ts';

export default async (check) => {
  const c = (p, m) => D.cherenkov(p * 1000, m, 1, 1.03, 2, 1, 1);
  const pi = 139.57039, K = 493.677;
  check('detectors: saturated Cherenkov angle in n = 1.03 aerogel is 242 mrad', Math.abs(D.cherenkov(1e7, pi, 1, 1.03, 2, 1, 1).thetaC * 1000 - 242) < 0.2);
  check('detectors: 10 GeV/c pion angle 241.5 mrad', Math.abs(c(10, pi).thetaC * 1000 - 241.5) < 0.2);
  check('detectors: 8 GeV/c kaon angle about 234 mrad', Math.abs(c(8, K).thetaC * 1000 - 234) < 0.5);
  { const d = (c(10, pi).thetaC - c(10, K).thetaC) * 1000, s = 3.8 / Math.sqrt(28); check('detectors: pi/K separation at 10 GeV/c exceeds 3 sigma for 28 photons', d / s > 3); }
  check('detectors: PbWO4 radiation length about 0.89 cm', Math.abs(D.material({ formula: 'PbWO4', density: 8.28 }).X0cm - 0.89) < 0.01);
};
