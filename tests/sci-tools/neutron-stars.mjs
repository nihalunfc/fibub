// #T1942 neutron stars: pinned checks against recent papers.
// Chen, Zhou and Zhang (2026), arXiv:2607.00070, Tables 3 and A5: eps = a1 p^G1 + a2 p^G2 in solar units (MAP, median, mean models):
//   M_max 2.444 / 2.491 / 2.446 Msun, R(1.4) 11.329 / 11.317 / 11.357 km, Lambda(1.4) 512.1 / 484.5 / 494.0, k2(1.4) 0.1554 / 0.1479 / 0.1481, C(1.4) 0.182.
//   (Found a tool bug: the default surface cut-off of 1e-10 of the central pressure left Lambda 2.5 % low for this soft-surface EOS; now 1e-14.)
// arXiv:2509.11882 (2026), Sec. 3 and 8: SLy-type crust polytrope with Gamma = 1.35692; APR4 gives R(1.4) = 11.37 km (the fit here gives 11.32).
import * as N from '../../src/lib/sci/neutron-stars.ts';
export default async (check, h) => {
  const M = [['MAP', [0.00532781, 0.191371, 84.4709, 1.61011], 2.444, 11.329, 512.1, 0.1554], ['median', [0.00783, 0.22713, 3743.13781, 2.20319], 2.491, 11.317, 484.5, 0.1479], ['mean', [0.00786, 0.22835, 1958.45576, 2.09076], 2.446, 11.357, 494.0, 0.1481]];
  for (const [name, a, mm, r14, l14, k14] of M) {
    const eos = N.powerPair(...a), cur = N.curve(eos, 1e14, 6e15, 40), s = N.starOfMass(eos, 1.4, cur);
    h.near(`neutron-stars paper 2607.00070 ${name}: maximum mass`, cur.Mmax, mm, 0.006); h.near(`neutron-stars paper 2607.00070 ${name}: R(1.4)`, s.R, r14, 0.02); h.rel(`neutron-stars paper 2607.00070 ${name}: Lambda(1.4)`, s.Lambda, l14, 0.01); h.rel(`neutron-stars paper 2607.00070 ${name}: k2(1.4)`, s.k2, k14, 0.01); h.near(`neutron-stars paper 2607.00070 ${name}: compactness at 1.4`, s.C, 0.182, 0.002);
  }
  check('neutron-stars paper 2509.11882: crust polytrope index 1.35692', N.READ_CRUST.Gamma[3] === 1.35692);
  { const e = N.readPiecewise('ap4', 34.269, 2.830, 3.445, 3.348), c = N.curve(e, 2.5e14, 4e15, 28), s = N.starOfMass(e, 1.4, c); h.rel('neutron-stars paper 2509.11882: APR4 R(1.4) = 11.37 km (fit 11.32, within 0.6 %)', s.R, 11.37, 0.01); }
};
