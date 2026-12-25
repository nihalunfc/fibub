// #T1308 Aperture photometry, pinned to recent papers:
//  - Xiao et al. (2025), "The Mini-SiTian Array: Imaging Processing Pipeline", arXiv:2504.01616, Sec. 4.3 Eqs. 1-5 and the example
//    (G band, m_sky 21 mag, D 30 cm, t 300 s, seeing 2", 0.86"/pixel, lambda 5400 A, dlambda 900 A, eta 0.32): the CCD equation
//    SNR = N*/sqrt(N* + N_sky n_pix) with n_pix = pi (seeing / pixel)^2 (read noise and dark neglected) gives SNR 623, 148 and 46.7
//    (1.74, 7.3 and 23 mmag) at G = 13, 16, 18; the tool must give the same SNR for the same electrons.
//  - Tokovinin (2024), arXiv:2408.12384, Eq. 2: m_inst = 25 - 2.5 log10(g F / t) counts electrons, so it is 2.5 log10(g) below the tool's ADU-based magnitude.
//  - Tierras (2026), arXiv:2611.12849, Sec. 4.1: a flat of 20000 ADU at 5.9 e-/ADU (118000 e-) has photon noise 1/sqrt(118000) = 2.9 ppt, 0.43 ppt for 45 flats.
import { measure } from '../../src/lib/sci/aperture-photometry.ts';

export default async (check) => {
  const c = 2.998e10, h = 6.626e-27, lam = 5400e-8, dl = 900e-8, eta = 0.32, D = 30, t = 300, size = 0.86, seeing = 2;
  const dnu = (c * dl) / lam ** 2, hnu = (h * c) / lam, area = Math.PI * (D / 2) ** 2, N = (m) => eta * area * Math.pow(10, -(m + 48.6) / 2.5) * t * dnu / hnu;
  const npix = Math.PI * ((0.5 * 2 * seeing) / size) ** 2, nsky = N(21 - 2.5 * Math.log10(size * size));
  const run = (G) => { const w = 101, img = { w, h: w, data: new Float32Array(w * w).fill(nsky) }; img.data[50 * w + 50] += N(G); return measure(img, 50, 50, { r: Math.sqrt(npix / Math.PI), rin: 20, rout: 40, gain: 1, readNoise: 0, dark: 0, exptime: t, zeroPoint: 25, saturation: 1e12 }); };
  const want = { 13: 622.8, 16: 148.0, 18: 46.7 };
  for (const G of [13, 16, 18]) { const m = run(G); check(`aperture-photometry: Mini-SiTian example, G = ${G}: CCD-equation SNR ${m.snr.toFixed(1)} (formula gives ${want[G]})`, Math.abs(m.snr / want[G] - 1) < 0.003 && Math.abs(m.npix - 16.99) < 0.01); }
  const m16 = run(16); check('aperture-photometry: magnitude error 1.0857 / SNR is 7.3 mmag at G = 16', Math.abs(m16.magErr * 1000 - 7.34) < 0.05);
  // Tokovinin Eq. 2: electron-based magnitude is 2.5 log10(g) lower than the ADU-based one
  { const g = 10.1, F = 5000, texp = 0.05, w = 41, img = { w, h: w, data: new Float32Array(w * w) }; img.data[20 * w + 20] = F; const m = measure(img, 20, 20, { r: 2, rin: 8, rout: 15, gain: g, readNoise: 4.5, dark: 0, exptime: texp, zeroPoint: 25, saturation: 1e9 });
    check('aperture-photometry: instrumental magnitude differs from the electron-based 25 - 2.5 log10(g F / t) by 2.5 log10(g)', Math.abs(m.mag - 2.5 * Math.log10(g) - (25 - 2.5 * Math.log10((g * F) / texp))) < 1e-9); }
  // Tierras flat-field photon noise
  { const e = 20000 * 5.9, w = 31, img = { w, h: w, data: new Float32Array(w * w) }; img.data[15 * w + 15] = e; const m = measure(img, 15, 15, { r: 3, rin: 5, rout: 12, gain: 1, readNoise: 0, dark: 0, exptime: 1, zeroPoint: 25, saturation: 1e9 });
    check('aperture-photometry: Tierras flat of 118000 electrons: 1 / SNR = 2.9 ppt, and 0.43 ppt for 45 flats', Math.abs(1000 / m.snr - 2.91) < 0.03 && Math.abs(1000 / m.snr / Math.sqrt(45) - 0.43) < 0.01); }
};
