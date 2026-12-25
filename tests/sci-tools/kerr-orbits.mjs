// Pinned headline values from recent papers (values only, see /mnt/project-files/fibub/ideas/paper-tests/kerr-orbits.md).
import * as K from '../../src/lib/sci/kerr-orbits.ts';
import { bound } from '../../src/lib/sci/phgr.ts';
const T_SUN = 4.925490947e-6;
export default async (check) => {
  // GRS 1915+105, arXiv 2307.00867 (2024): M 12.4 Msun, a 0.706 -> ISCO 3.36 r_g, nodal precession at the ISCO 67.7 Hz
  { const r = K.isco(0.706), c = K.circular(r, 0.706), nu = (c.Omega - c.nu) / (2 * Math.PI * 12.4 * T_SUN);
    check('kerr-orbits: GRS 1915+105 ISCO 3.36 and nodal frequency 67.7 Hz (arXiv 2307.00867)', Math.abs(r - 3.36) < 0.01 && Math.abs(nu - 67.7) < 0.2); }
  // arXiv 2505.13119 (2025): the Schwarzschild horizon 2M is the ISCO of an a ~ 0.94 hole
  check('kerr-orbits: ISCO of a = 0.94 is about 2 (arXiv 2505.13119)', Math.abs(K.isco(0.94) - 2) < 0.03);
  // arXiv 2605.11698 (2026): orbital period near the ISCO about 30 min for 4e6 Msun
  { const P = 2 * Math.PI * 6 ** 1.5 * 4e6 * T_SUN / 60; check('kerr-orbits: Schwarzschild ISCO period for 4e6 Msun is about 30 min (arXiv 2605.11698)', Math.abs(P - 30) < 1); }
  // New with the S301 article (GRAVITY+ 2026, Nature 657, 359: 83.0 mas, e 0.9832, 4.297e6 suns at 8277 pc). A wide orbit
  // with spin used to be refused: the solver lost the constants of motion to rounding when E is a few 1e-5 below 1.
  { const D = 180 / Math.PI, rp = 272.11354, ra = 32122.35604, p = 2 * rp * ra / (rp + ra);
    const adv = (a, inc) => { const c = K.constantsFor(a, rp, ra, inc), o = c && K.describe(c); return o ? 2 * Math.PI * (Math.abs(o.Oph) / o.Or - 1) * D : NaN; };
    const s0 = adv(0, 0), pro = adv(0.998, 0), ret = adv(0.998, 180), lt = 8 * Math.PI * 0.998 / p ** 1.5 * D;
    check('kerr-orbits: S301 without spin advances 2.0190 deg per orbit, as the Schwarzschild closed form', Math.abs(s0 - 2.01904) < 1e-5 && Math.abs(s0 / (bound(rp, ra).precession * D) - 1) < 1e-6);
    check('kerr-orbits: S301 with spin 0.998 advances 1.9044 deg (with) and 2.1375 deg (against)', Math.abs(pro - 1.90439) < 1e-5 && Math.abs(ret - 2.13754) < 1e-5);
    check('kerr-orbits: S301 spin term matches the first-order Lense-Thirring formula within 4 %', Math.abs((s0 - pro) / lt - 1) < 0.04 && Math.abs((ret - s0) / lt - 1) < 0.04);
    const n = K.describe(K.constantsFor(0.998, rp, ra, 90)).nodal * D, t = K.trace(K.constantsFor(0.998, rp, ra, 0), 2, 500);
    check('kerr-orbits: S301 polar orbit, plane turns 0.0578 deg per orbit; the integrated path shows the same 1.9044 deg advance', Math.abs(n - 0.05779) < 1e-5 && Math.abs((t.ph.at(-1) - 4 * Math.PI) / 2 * D - pro) < 1e-4); }
};
