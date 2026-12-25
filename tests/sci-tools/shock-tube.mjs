// #shock-tube checked against recent papers (one headline value each, in the papers' own setups).
// Shkoller (2026, arXiv 2603.16830): exact wave positions of the Sod problem at t = 0.15, interface x = 0: contact 0.139118, shock 0.262823.
// Shkoller (2026, arXiv 2603.22084): Toro test 4 (two shocks, gamma 1.4) has p* = 1691.6 and u* = 8.690.
import * as S from '../../src/lib/sci/shock-tube.ts';

export default async (check) => {
  const e = S.exactRiemann({ rho: 1, u: 0, p: 1 }, { rho: 0.125, u: 0, p: 0.1 }, 1.4);
  check('shock-tube: Sod contact and shock positions at t = 0.15 (Shkoller 2026)', Math.abs(e.uStar * 0.15 - 0.139118) < 1e-6 && Math.abs(e.right.head * 0.15 - 0.262823) < 1e-6);
  const t4 = S.exactRiemann({ rho: 5.999, u: 19.598, p: 460.9 }, { rho: 5.992, u: -6.196, p: 46.1 }, 1.4);
  check('shock-tube: Toro test 4 star pressure 1691.6 and velocity 8.690 (Shkoller 2026)', Math.abs(t4.pStar - 1691.6) < 0.05 && Math.abs(t4.uStar - 8.690) < 5e-4);
};
