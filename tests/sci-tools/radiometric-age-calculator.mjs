// #121 Radiometric age calculator. The core checks (isochrons, York fit, K-Ar, U-Pb) live in tests/sci.mjs.
// Added with /blog/discoveries/pb-isotopes-ancient-crust-reservoirs-vanish-2-63-billion-years-change-point/:
// concordant U-Pb ratios for 2.63 Ga give back 2630 Ma on all three clocks, and the radiogenic 207Pb/206Pb made
// between 4.0 and 2.63 Ga (0.7755) is over four times that made since 2.63 Ga (0.1776), with the tool's constants.
import { L238, L235, U85, uPbAges, pb76 } from '../../src/lib/sci/geochron.ts';
export default async (check) => {
  const near = (a, b, tol) => Math.abs(a - b) <= tol;
  const r68 = Math.expm1(L238 * 2.63e9), r75 = Math.expm1(L235 * 2.63e9), u = uPbAges(r68, r75);
  check('radiometric: concordant 2.63 Ga ratios (0.50378, 12.3318) give 2630 Ma on all three clocks', near(r68, 0.50378, 5e-6) && near(r75, 12.3318, 5e-5) && [u.t68, u.t75, u.t76].every((t) => near(t, 2.63e9, 1e3)) && near(u.concordance, 1, 1e-9));
  const r76 = (t1, t2) => (Math.exp(L235 * t1) - Math.exp(L235 * t2)) / (U85 * (Math.exp(L238 * t1) - Math.exp(L238 * t2)));
  check('radiometric: radiogenic 207/206 from 4.0 to 2.63 Ga is 0.7755, since 2.63 Ga 0.1776 (= pb76(2.63 Ga))', near(r76(4.0e9, 2.63e9), 0.7755, 5e-5) && near(r76(2.63e9, 0), 0.1776, 5e-5) && near(r76(2.63e9, 0), pb76(2.63e9), 1e-12));
};
