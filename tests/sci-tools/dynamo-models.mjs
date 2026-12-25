// #T2031 Dynamo models, pinned from a recent open-access paper (see paper-tests/dynamo-models.md).
// Parker's 1D benchmark in arXiv 2401.04505 (2024): A_t = alpha B + eta (A_xx - l^2 A), alpha = -alpha0 sin(2 pi x / L), L = 10, eta = l = Omega' = 1,
// D = Omega' alpha0 / (eta^2 l^3): linear instability (travelling waves) for D > 20; the frequency at D = 30 is 3.558 (saturated, with a B^3 term).
import * as D from '../../src/lib/sci/dynamo-models.ts';

export default async (check, h) => {
  const L = 10, mk = (Dd, N) => ({ ...D.defaults('slab'), N, Ca: 1, Cw: -Dd * L ** 3, kappa2: L * L, alphaProfile: 'sin2' });
  const c = D.critical(mk(1, 100), -1, { N: 100, parity: 'any' });
  check('dynamo paper: Parker benchmark turns unstable just above D = 20 (found ' + Math.abs(c.Dc / L ** 3).toFixed(2) + ')', c.found && Math.abs(c.Dc) / L ** 3 > 20 && Math.abs(c.Dc) / L ** 3 < 20.6);
  const m = D.modes(mk(30, 100), 'any')[0];
  check('dynamo paper: D = 30 grows and oscillates with omega within 1.5 percent of 3.558', m.sigma > 0 && Math.abs(m.omega / L ** 2 / 3.558 - 1) < 0.015);
  check('dynamo paper: onset is a travelling wave (non-zero frequency)', c.omega > 0.5 * L * L);
  check('dynamo paper: Parker-Yoshimura rule, D < 0 travels equatorward', D.parkerDirection(-5) === 1 && D.parkerDirection(5) === -1);
};
