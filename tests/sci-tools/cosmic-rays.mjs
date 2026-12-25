// #T2014 Cosmic rays, pinned to published results (builder 43, 2026-12-08).
// Alves Batista (2024/25), arXiv:2412.17201, eqs. 1-2: Hillas E_max <~ 10 Z beta (B / 1 nT)(R / 1 kpc) EeV; R >~ (1/Z)(B / 1 nT)^-1 (E / 10 EeV) kpc.
// Schroer, Evoli and Blasi (2025), arXiv:2502.15115: critical grammage m_p / (45 A^(2/3) mb) = 8 g/cm2 for A = 10 and 15 g/cm2 for helium, 10Be mean life 2 Myr from T1/2 = 1.387 Myr,
//   eq. 22 for 10Be/9Be (tau_G ~ 1 Myr overshoots the ISOMAX 0.317 at 1-2 GeV/n by more than a factor of two; agreement needs tau_G >~ 10 Myr), eq. 15 positron loss time ~ 1 Myr (E/TeV)^-1 for 0.3 eV/cm3 and 1 microgauss.
// Zhao et al. (2025), arXiv:2504.10742, eq. 1: force-field flux and the shift (|Z| e / A) phi of the kinetic energy per nucleon.
import * as C from '../../src/lib/sci/cosmic-rays.ts';

export default async (check) => {
  const rel = (a, b, t) => Math.abs(a - b) <= t * Math.abs(b);
  check('cosmic-rays: Hillas 1 nT x 1 kpc x beta 1 gives 9.25 EeV, the paper\'s "10 Z beta ... EeV" (arXiv:2412.17201)', rel(C.hillasEmax(1, 1, 10, 1000), 9.25e18, 1e-3) && rel(C.hillasEmax(26, 1, 10, 1000) / C.hillasEmax(1, 1, 10, 1000), 26, 1e-12));
  check('cosmic-rays: Hillas size for 10 EeV protons in 1 nT is 1.08 kpc, the paper\'s ~1 kpc (arXiv:2412.17201)', rel(C.hillasSize(1e19, 1, 1, 10), 1081, 2e-3));
  const mp = C.MP_G, chi = (A) => mp / (C.sigmaInel(A) * 1e-27);
  check('cosmic-rays: critical grammage 8 g/cm2 for A = 10 and 15 g/cm2 for helium (arXiv:2502.15115 eq. 19)', rel(chi(10), 8, 0.01) && rel(chi(4), 15, 0.02));
  check('cosmic-rays: 10Be half-life 1.387 Myr is a mean life of 2.00 Myr (arXiv:2502.15115)', rel(C.DEFAULT_PROP.tHalf / Math.LN2, 2.0, 1e-3));
  check('cosmic-rays: positron loss time ~ 1 Myr at 1 TeV for 0.3 eV/cm3 of light and 1 microgauss (arXiv:2502.15115 eq. 15)', rel(C.electronLossYears(1e12, { B_uG: 1, Urad_eV: 0.3 }).years / 1e6, 1, 0.06));
  const P = { ...C.DEFAULT_PROP, mode: 'box', X0: 1.1, delta: 0, nBox: 0.5, ratio10: 0.8, sCB: 71, sOB: 37 }, R = C.rigidityFromTkn(1.5, 4, 9), b = C.betaFromRigidity(R, 4, 9), gam = 1 / Math.sqrt(1 - b * b);
  const tauG = 1.1 / (0.5 * mp * b * C.C) / 3.15576e13, eq22 = 0.8 * (1 + 1.1 / chi(9)) / (1 + 1.1 / chi(10) + tauG / (gam * C.DEFAULT_PROP.tHalf / Math.LN2));
  check('cosmic-rays: leaky-box 10Be/9Be equals the paper\'s eq. 22 at 1.5 GeV/n, X = 1.1 g/cm2, n = 0.5 /cm3 (0.633)', rel(C.beRatio(P, R).ratio, eq22, 1e-9) && rel(eq22, 0.633, 2e-3));
  check('cosmic-rays: tau_G ~ 1.5 Myr overshoots the measured 0.317 by a factor 2 and tau_G ~ 20 Myr fits (arXiv:2502.15115: "tau_G >~ 10 Myr")', C.beRatio(P, R).ratio / 0.317 > 1.95 && rel(C.beRatio({ ...P, X0: 15 }, R).ratio, 0.317, 0.05));
  const phi = 0.32e3, Jis = (T) => (T + 1) ** -2.7, m0 = C.MP_GEV, shift = (1 / 1) * 0.32;
  const paper = (T) => T * (T + 2 * m0) / ((T + shift) * (T + shift + 2 * m0)) * Jis(T + shift);
  check('cosmic-rays: force-field flux equals eq. 1 of arXiv:2504.10742 for protons with phi = 0.32 GV', [0.3, 1, 10].every((T) => rel(C.forceField(Jis, T, phi, 1, 1, C.MP_GEV), paper(T), 1e-12)));
  check('cosmic-rays: helium loses half as much per nucleon, (Z/A) phi = 0.16 GeV/n', rel(C.forceField(Jis, 1, phi, 2, 4, C.massGeV(4) / 4), (1 * (1 + 2 * (C.massGeV(4) / 4))) / ((1.16) * (1.16 + 2 * (C.massGeV(4) / 4))) * Jis(1.16), 1e-12));
};
