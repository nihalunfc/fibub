// #T1741 Floquet systems, pinned to arXiv:2603.13821 (driven two-level system H = (D/2) sigma_z + (g cos(w t)/2) sigma_x, w = 1):
// quasienergy crossing near D/w = 1.82 at g/w = 1, and the high-frequency value (D/2) J0(g) for D much below w.
// Our x drive is amp cos(w t) sigma_x, so amp = g/2.
import * as F from '../../src/lib/sci/floquet-systems.ts';
import { besselJ } from '../../src/lib/sci/special-functions.ts';

export default async (check) => {
  const eps = (delta) => F.twoLevelFloquet({ delta, tun: 0, amp: 0.5, omega: 1, axis: 'x' }).eps;
  check('floquet: exact crossing near D/w = 1.82 at g/w = 1 (quasienergies degenerate)', Math.abs(eps(1.82)[1]) < 3e-3 && Math.abs(eps(1.824)[1]) < 1e-3);
  check('floquet: away from the crossing the levels are split (D = 1.5: 0.26)', Math.abs(eps(1.5)[1] - 0.13027) < 1e-4);
  check('floquet: D = 0.1, g = 1 gives (D/2) J0(g) to 0.5%', Math.abs(eps(0.1)[1] / (0.05 * besselJ(0, 1)) - 1) < 5e-3);
};
