// #T1309 Transit light curve fitter, pinned to published transit solutions (derived quantities from the papers' fitted parameters):
// Rodriguez et al. type tables are not copied; one headline value per system.
//  - TOI-5422 b (Tables 7 of arXiv:2503.05115, "An Oasis in the Brown Dwarf Desert"): P 5.377219 d, Rp/R* 0.05664, a/R* 9.00, b 0.24,
//    u1 0.303, u2 0.279 -> T14 0.1948 +- 0.0017 d, i 88.44 deg, TESS depth 0.003738 +- 0.000078.
//  - TOI-4776 b (same paper, Table 6): P 10.413815 d, Rp/R* 0.0857, a/R* 16.93, b 0.664 -> T14 0.1674 (+0.0022 -0.0025) d, i 87.74 deg.
//  - Long-period giant (GOT 'EM VI, arXiv:2506.20019, Table 10): a/R* 88.4, b 0.080, P 101.94054 d -> i 89.95 deg, rho* 1.30 +- 0.42 g/cm3.
import { durations, derive, transitCurve, fitTransit } from '../../src/lib/sci/transit-fitter.ts';

export default async (check) => {
  const p5 = { t0: 0, P: 5.377219, k: 0.05664, aR: 9.0, b: 0.24, u1: 0.303, u2: 0.279, f0: 1 };
  const d5 = derive(p5);
  check('transit-fitter: TOI-5422 b T14 from the published parameters is 0.1948 d within 1 sigma (0.0017)', Math.abs(d5.T14 - 0.1948) < 0.0017);
  check('transit-fitter: TOI-5422 b limb-darkened mid-transit depth equals the published TESS depth 0.003738 within its error', Math.abs(d5.depth - 0.003738) < 0.000078);
  check('transit-fitter: TOI-5422 b inclination 88.44 deg', Math.abs(d5.inc - 88.44) < 0.05);
  const p4 = { t0: 0, P: 10.413815, k: 0.0857, aR: 16.93, b: 0.664, u1: 0.261, u2: 0.292, f0: 1 };
  check('transit-fitter: TOI-4776 b T14 is 0.1674 d within 1 sigma', Math.abs(durations(p4.P, p4.k, p4.aR, p4.b).T14 - 0.1674) < 0.0025);
  const d6 = derive({ t0: 0, P: 101.94054, k: 0.1268, aR: 88.4, b: 0.08, u1: 0.43, u2: 0.12, f0: 1 });
  check('transit-fitter: long-period giant: i = 89.95 deg and stellar density 1.30 +- 0.42 g/cm3 from a/R* = 88.4', Math.abs(d6.inc - 89.95) < 0.02 && Math.abs(d6.rho - 1.3) < 0.42);
  // a noise-free light curve made from the TOI-5422 b solution is fitted back to its parameters
  const t = Array.from({ length: 1500 }, (_, i) => -0.3 + (0.6 * i) / 1499), y = transitCurve(t, p5), e = t.map(() => 1e-4);
  const start = { t0: 0.002, P: 5.377219, k: 0.06, aR: 8.5, rho: 0.5, b: 0.3, q1: (0.303 + 0.279) ** 2, q2: 0.303 / (2 * (0.303 + 0.279)), f0: 1.0001, slope: 0 };
  const f = fitTransit({ t, y, e }, start, { free: ['t0', 'k', 'aR', 'b', 'f0'], useRho: false });
  check('transit-fitter: noise-free curve from the TOI-5422 b solution is fitted back (k 0.05664, a/R* 9.00)', Math.abs(f.state.k - 0.05664) < 2e-4 && Math.abs(f.state.aR - 9.0) < 0.1);
};
