// #T60 Radio telescope calculator. The general checks (GBT-like 100 m dish, N(N−1) pairs) live in tests/sci.mjs.
// New with the article on the Murriyang cryogenic phased array feed (PASA 2026, doi:10.1017/pasa.2026.10164):
// a 64 m dish at 1420 MHz with Tsys 17 K and aperture efficiency 0.7, worked by hand from the formulas
// G = ηπ(D/2)²/(2k) × 1e-26, SEFD = Tsys/G, σ = SEFD/√(2 B t), HPBW = 1.2 λ/D.
import { scope, KB, C } from '../../src/lib/sci/radiotel.ts';

export default async (check, h) => {
  const near = (a, b, t = 1e-3) => Math.abs(a - b) <= t * Math.max(1, Math.abs(b));
  const s = scope({ D: 64, eta: 0.7, tsys: 17, f: 1420e6, n: 1, npol: 2, bw: 5e3 });
  check('radio: 64 m dish, η 0.7: gain 0.816 K/Jy', near(s.gain, 0.8159, 1e-3));
  check('radio: Tsys 17 K gives SEFD 20.8 Jy', near(s.sefd, 20.83, 1e-3));
  check('radio: 5 kHz, 80 s, two polarisations: 23.3 mJy', near(s.sigma(80) * 1e3, 23.29, 1e-3));
  check('radio: the same noise as a temperature is Tsys/√(2Bt) = 19.0 mK', near(s.gain * s.sigma(80), 17 / Math.sqrt(2 * 5e3 * 80), 1e-9));
  check('radio: beam of a 64 m dish at 1420 MHz is 13.6 arcmin', near((s.hpbw * 180 * 60) / Math.PI, 13.60, 1e-3));
  // New with the article on the Yebes 40 m K/Ka receiver (A&A 705: A17, doi:10.1051/0004-6361/202557378).
  // Table 6 prints the beam width, the aperture efficiency and the Jy/K conversion at every gigahertz; the beam
  // column is 1.14 λ/D on a 40 m dish, but the Jy/K column needs 7.7 % more area than 40 m gives.
  {
    const YE = [[18.5, 95.3, 0.579, 3.52], [19.5, 90.4, 0.558, 3.64], [20.5, 86.0, 0.539, 3.78], [21.5, 82.0, 0.529, 3.86],
      [22.5, 78.4, 0.523, 3.91], [23.5, 75.0, 0.519, 3.93], [24.5, 72.0, 0.509, 4.02], [25.5, 69.2, 0.514, 3.97],
      [26.5, 66.5, 0.483, 4.22], [27.5, 64.1, 0.475, 4.30], [28.5, 61.9, 0.471, 4.33], [29.5, 59.8, 0.459, 4.45],
      [30.5, 57.8, 0.451, 4.53], [31.5, 56.0, 0.464, 4.39]];
    const ASEC = (180 / Math.PI) * 3600, D = 40;
    const y = scope({ D, eta: 0.523, tsys: 50, f: 22.5e9, n: 1, npol: 2, bw: 1e9 });
    // Closed forms: the beam is 1.2 λ/D and the gain is η π (D/2)² × 1e-26 / 2k, so Jy/K = 2k / (η π (D/2)² × 1e-26).
    h.rel('radio: Yebes 22.5 GHz, beam is exactly 1.2 λ/D', y.hpbw, (1.2 * (C / 22.5e9)) / D, 1e-14);
    h.rel('radio: Yebes 22.5 GHz with η 0.523 on 40 m gives 2k/(η π (D/2)² 1e-26) Jy/K', 1 / y.gain,
      (2 * KB) / (0.523 * Math.PI * (D / 2) ** 2 * 1e-26), 1e-12);
    h.rel('radio: beam solid angle is exactly 1.133 HPBW²', y.beamSr, 1.133 * y.hpbw ** 2, 1e-14);
    h.rel('radio: radiometer noise is exactly SEFD/√(npol·B·t)', y.sigma(600), y.sefd / Math.sqrt(2 * 1e9 * 600), 1e-14);
    // The printed 3.91 Jy/K of that row implies 2√(2k/(π η S 1e-26)) = 41.46 m, not 40 m.
    const impliedD = (eta, jyk) => 2 * Math.sqrt((2 * KB) / (Math.PI * eta * jyk * 1e-26));
    h.rel('radio: Yebes 22.5 GHz row implies a 41.464 m dish', impliedD(0.523, 3.91),
      D * Math.sqrt((1 / y.gain) / 3.91), 1e-12);
    const Ds = YE.map(([, , eta, jyk]) => impliedD(eta, jyk));
    check('radio: every Yebes row implies 41.45 to 41.61 m, never 40 m', Ds.every((d) => d > 41.45 && d < 41.61));
    // The beam column, by contrast, is 1.14 λ/D on a 40 m dish in every row.
    check('radio: all 14 printed Yebes beam widths are 1.14 λ/D within 0.1 arcsec',
      YE.every(([f, hp]) => Math.abs(((1.14 * (C / (f * 1e9))) / D) * ASEC - hp) < 0.1));
    check('radio: the tool default 1.2 λ/D is 5.26 % wider than the paper 1.14 λ/D',
      Math.abs(1.2 / 1.14 - 1 - 0.052632) < 1e-6);
  }
};
