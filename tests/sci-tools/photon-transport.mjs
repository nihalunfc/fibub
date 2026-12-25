// Photon transport pinned to a recent paper: Zugec, Vivoda, Makek and Friscic (2025), arXiv:2511.22630, 511 keV annihilation photons.
// Their closed form F = (40 - 27 ln 3) / 9 is the Klein-Nishina integral at E = m_e c^2: the total cross section per electron is pi F r_e^2 = 3.6084571 r_e^2 (0.2561 b at 662 keV is the standard textbook value).
import * as P from '../../src/lib/sci/photon-transport.ts';

export default async (check) => {
  const F = (40 - 27 * Math.log(3)) / 9;
  check('photon-transport: Klein-Nishina total cross section at 511 keV equals pi (40 - 27 ln 3)/9 r_e^2 (arXiv 2511.22630)', Math.abs(P.kleinNishina(P.ME_C2_KEV) - Math.PI * F) < 1e-9);
  check('photon-transport: Klein-Nishina cross section at 662 keV is 0.2561 barn per electron', Math.abs(P.kleinNishina(662) * 7.9407877e-26 * 1e24 - 0.2561) < 2e-4);
  const r0 = P.rng(3), r = () => r0(); let sc = 0, se = 0; const n = 400000;
  for (let i = 0; i < n; i++) { const c = P.sampleCompton(P.ME_C2_KEV, r); sc += c.cost; se += c.ratio; }
  check('photon-transport: sampled Compton scattering at 511 keV has mean cos(theta) 0.29141 and mean E1/E0 0.65552 (scipy quad of the Klein-Nishina formula)', Math.abs(sc / n - 0.29141) < 0.004 && Math.abs(se / n - 0.65552) < 0.003);
};
