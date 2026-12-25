// #T2216 Tidal disruption, pinned to recent papers:
//  - Mummery (2024), arXiv:2312.00557, eq. 64: equatorial Hills mass with the relativistic tidal tensor,
//    M_H = [5 R*^3 c^6 / (G^3 M*)]^(1/2) / (1 + sqrt(1 - a))^3 (about 9e7 Msun for the Sun at a = 0 and 8 times more at a = 1).
//  - Fancher, Bandopadhyay, Coughlin and Nixon (2025), arXiv:2507.16912, Sec. 3: r_t / r_g of about 50 for a Sun-like star and a
//    1e6 Msun hole, and the frozen-in fallback time t_fb = (r_t^2 / 2 R*)^(3/2) 2 pi / sqrt(G M).
import * as T from '../../src/lib/sci/tidal-disruption.ts';

export default async (check) => {
  const eq64 = (a) => Math.sqrt(5 * (T.RSUN ** 3) * T.C ** 6 / (T.G ** 3 * T.MSUN)) / (1 + Math.sqrt(1 - a)) ** 3 / T.MSUN;
  for (const a of [0, 0.5, 0.99, 1]) check(`tidal-disruption: relativistic Hills mass at a = ${a} is ${T.hillsMassGR(1, 1, a).toExponential(3)} (Mummery 2024 eq. 64: ${eq64(a).toExponential(3)})`, Math.abs(T.hillsMassGR(1, 1, a) / eq64(a) - 1) < 1e-9);
  check(`tidal-disruption: Sun-like Hills mass 9.0e7 Msun at a = 0 and 7.2e8 at a = 1 (paper's scale)`, Math.abs(T.hillsMassGR(1, 1, 0) / 9.04e7 - 1) < 0.01 && Math.abs(T.hillsMassGR(1, 1, 1) / 7.23e8 - 1) < 0.01);
  const o = T.tde({ mbh: 1e6, ms: 1, rs: 1, beta: 1, gamma: '5/3', spin: 0 });
  check(`tidal-disruption: r_t / r_g = ${(o.rt / o.rg).toFixed(1)} (paper: about 50)`, Math.abs(o.rt / o.rg - 50) < 5);
  const tfb = Math.pow(o.rt ** 2 / (2 * T.RSUN), 1.5) * 2 * Math.PI / Math.sqrt(T.G * 1e6 * T.MSUN);
  check(`tidal-disruption: t_min = ${(o.tmin / T.DAY).toFixed(3)} d equals the paper's t_fb formula ${(tfb / T.DAY).toFixed(3)} d`, Math.abs(o.tmin / tfb - 1) < 1e-12);
};
