// Paper checks for transmission-spectra: HIP 67522 b (Thao et al. 2024, arXiv:2409.16355: R = 9.763 R_earth, M = 13.8 M_earth,
// Teq = 1176 K, mu = 2.3, quoted scale height about 3000 km) and TOI-776 c (Teske et al. 2025, arXiv:2502.20501: 2.047 R_earth,
// 6.9 M_earth, Teq 420 K, R* = 0.547 R_sun, mu about 7.7, CO2 peak-to-trough about 46 ppm). Kempton et al. (2018) scale factors for the TSM.
import * as S from '../../src/lib/sci/transmission-spectra.ts';
export default async (check) => {
  const R = 9.763 * S.R_EARTH, H = S.scaleHeight(1176, 2.3, S.gravity(13.8 * S.M_EARTH, R)) / 1000;
  check('transmission-spectra: HIP 67522 b scale height about 3000 km', Math.abs(H - 3000) < 60);
  const R2 = 2.047 * S.R_EARTH, H2 = S.scaleHeight(420, 7.7, S.gravity(6.9 * S.M_EARTH, R2)), ppm = S.featureSize(H2, R2, 0.547 * S.R_SUN) * 1e6;
  check('transmission-spectra: TOI-776 c one scale height is about 5 ppm, so a 46 ppm CO2 feature is about 9 H', Math.abs(ppm - 5.07) < 0.1 && Math.abs(46 / ppm - 9.07) < 0.3);
  check('transmission-spectra: TSM scale factors 0.190 / 1.26 / 1.28 / 1.15 (Kempton 2018 Table 1)', [S.tsmScale(1.4).s, S.tsmScale(2.0).s, S.tsmScale(3.0).s, S.tsmScale(6).s].join() === '0.19,1.26,1.28,1.15');
  // BOWIE-ALIGN HAT-P-30 b (Kirk et al. 2024 RASTI survey table: 0.711 MJ, 1.417 RJ, 1630 K, K = 9.2, printed TSM 333): a 1.201 R_sun star gives that TSM.
  const hp = S.tsm((1.417 * S.R_JUP) / S.R_EARTH, (0.711 * S.M_JUP) / S.M_EARTH, 1630, 1.201, 9.2), Hh = S.scaleHeight(1630, 2.3, S.gravity(0.711 * S.M_JUP, 1.417 * S.R_JUP));
  check('transmission-spectra: HAT-P-30 b TSM 333 with Rs 1.201, H 671 km, 195 ppm per H', Math.abs(hp.value - 333) < 1 && Math.abs(Hh / 1000 - 671.3) < 1 && Math.abs(S.featureSize(Hh, 1.417 * S.R_JUP, 1.201 * S.R_SUN) * 1e6 - 194.8) < 0.5);
  // Pinned by the blog article on TRAPPIST-1 e's false signs of life (Sneed et al. 2026, ApJ 1013: 146): 180 K stratosphere, N2 with 10 % CO2.
  { const Rp = 0.92 * S.R_EARTH, Rs = 0.1192 * S.R_SUN, Ht = S.scaleHeight(180, 29.6, S.gravity(0.692 * S.M_EARTH, Rp));
    check('transmission-spectra: TRAPPIST-1 e H 6.31 km, 10.77 ppm per H', Math.abs(Ht / 1000 - 6.311) < 0.002 && Math.abs(S.featureSize(Ht, Rp, Rs) * 1e6 - 10.771) < 0.005);
    const m = { Rp, H: Ht, Rs, alpha: 0, lamRef: 1, refP: 0.1, bands: [{ name: 'CH4', centre: 3.3, fwhm: 0.3, height: 4 }] }, o = { area: 25, eff: 0.3, duration: 0.9293, transits: 1, floorPpm: 10, Teff: 2566, Rs, dist: 12.43 * S.PC };
    check('transmission-spectra: its 4 H methane band is 0.93 sigma in one transit, 5.01 in 29', Math.abs(S.bandSignificance(m, o, 0.6, 5.3, 50, 0) - 0.9304) < 1e-3 && Math.abs(S.bandSignificance(m, { ...o, transits: 29 }, 0.6, 5.3, 50, 0) - 5.011) < 5e-3); }
};
