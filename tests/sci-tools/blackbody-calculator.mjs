// Blackbody calculator: the band-fraction integral (Simpson's rule in x = hc/λkT) against a separate brute-force
// midpoint sum of Planck's law over wavelength, and the whole spectrum against σT⁴/π. New with the MERTIS article
// (Hiesinger et al. 2020, Space Sci Rev 216, 110): Mercury's noon (450 °C) and midnight (−150 °C) surface.
import { planckLam, bandFraction, SIGMA, WIEN_LAM } from '../../src/lib/sci/blackbody.ts';

export default async (check) => {
  const brute = (l1, l2, T, n = 200000) => { let s = 0; const h = (l2 - l1) / n; for (let i = 0; i < n; i++) s += planckLam(l1 + (i + 0.5) * h, T); return (s * h * Math.PI) / (SIGMA * T ** 4); };
  const cases = [[723.15, 7e-6, 14e-6], [723.15, 7e-6, 40e-6], [123.15, 7e-6, 14e-6], [123.15, 7e-6, 40e-6]];
  check('blackbody: band fractions match a brute-force sum over wavelength (noon and midnight on Mercury, 7-14 and 7-40 µm)',
    cases.every(([T, a, b]) => Math.abs(bandFraction(a, b, T) - brute(a, b, T)) < 2e-5));
  check('blackbody: MERTIS values: 723.15 K gives 27.53 % and 35.35 %, 123.15 K gives 3.09 % and 62.42 %',
    Math.abs(bandFraction(7e-6, 14e-6, 723.15) - 0.2753) < 1e-4 && Math.abs(bandFraction(7e-6, 40e-6, 723.15) - 0.3533) < 1e-4
    && Math.abs(bandFraction(7e-6, 14e-6, 123.15) - 0.0309) < 1e-4 && Math.abs(bandFraction(7e-6, 40e-6, 123.15) - 0.6242) < 1e-4);
  check('blackbody: the whole spectrum holds all the power, and Wien puts 123.15 K at 23.53 µm, 723.15 K at 4.007 µm',
    Math.abs(bandFraction(1e-9, 1, 300) - 1) < 1e-6 && Math.abs(WIEN_LAM / 123.15 * 1e6 - 23.530) < 1e-3 && Math.abs(WIEN_LAM / 723.15 * 1e6 - 4.0071) < 1e-3);
};
