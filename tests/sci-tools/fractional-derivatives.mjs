// #T1323 Fractional derivatives (src/lib/sci/fractional-derivatives.ts). Pinned to closed forms, not decimals:
// the Caputo power rule D^alpha x^k = Gamma(k+1)/Gamma(k+1-alpha) x^(k-alpha) gives, at x = 1,
//   D^1.5 x^2 = Gamma(3)/Gamma(1.5) = 4/sqrt(pi)        (exact)
//   D^0.5 x^2 = Gamma(3)/Gamma(2.5) = 8/(3 sqrt(pi))    (exact, since Gamma(2.5) = 3 sqrt(pi)/4)
//   D^0.3 (x^2 - x^3) = 2/Gamma(2.7) - 6/Gamma(3.7)
//   D^0.7 (x^5 - x^4) = Gamma(6)/Gamma(5.3) - Gamma(5)/Gamma(4.3) = 120/Gamma(5.3) - 24/Gamma(4.3)
// The numerical Gruenwald-Letnikov derivative with Richardson extrapolation must reach these and must show an
// observed order of 2 in the step. The four orders are the ones used by the test problems of
// Pasca, Razzaghi and Lapadat (2019), ITM Web Conf. 29, 01011, doi:10.1051/itmconf/20192901011 (CC BY 4.0).
// Last check: that paper's Application 3 error table is reproduced by a cubic residual whose coefficients sum
// to zero (its own error is 0 at x = 1) and whose linear term is the coefficient it prints, 9.51518e-10.
// Added with /blog/discoveries/fractional-forcing-rebuilt-caputo-power-rule/.
import { caputoPower, caputo, rgamma } from '../../src/lib/sci/fractional-derivatives.ts';

export default async (check, hh) => {
  const G = (x) => 1 / rgamma(x);
  const rootPi = Math.sqrt(Math.PI);

  // 1. Exact power rule against closed forms.
  hh.rel('fractional: D^1.5 x^2 at 1 is 4/sqrt(pi)', caputoPower(2, 1.5, 1), 4 / rootPi, 1e-12);
  hh.rel('fractional: D^0.5 x^2 at 1 is 8/(3 sqrt(pi))', caputoPower(2, 0.5, 1), 8 / (3 * rootPi), 1e-12);
  hh.rel('fractional: D^0.3 (x^2-x^3) at 1', caputoPower(2, 0.3, 1) - caputoPower(3, 0.3, 1), 2 / G(2.7) - 6 / G(3.7), 1e-12);
  hh.rel('fractional: D^0.7 (x^5-x^4) at 1', caputoPower(5, 0.7, 1) - caputoPower(4, 0.7, 1), 120 / G(5.3) - 24 / G(4.3), 1e-12);
  // Gamma(2.5) = 3 sqrt(pi)/4 exactly, so the reciprocal-Gamma helper is pinned too.
  hh.rel('fractional: Gamma(2.5) is 3 sqrt(pi)/4', G(2.5), (3 * rootPi) / 4, 1e-12);

  // 2. The numerical Caputo derivative reaches those values, and does so at order 2 in the step.
  const CASES = [
    { alpha: 0.5, f: (t) => t * t, want: 8 / (3 * rootPi) },
    { alpha: 1.5, f: (t) => t * t, want: 4 / rootPi },
    { alpha: 0.3, f: (t) => t * t - t ** 3, want: 2 / G(2.7) - 6 / G(3.7) },
    { alpha: 0.7, f: (t) => t ** 5 - t ** 4, want: 120 / G(5.3) - 24 / G(4.3) },
  ];
  for (const c of CASES) {
    const at = (n) => { const r = caputo(c.f, 1, n, c.alpha, true); return r.d[r.d.length - 1]; };
    const e1 = Math.abs(at(320) - c.want), e2 = Math.abs(at(2560) - c.want);
    check(`fractional: numerical Caputo reaches the power rule (alpha ${c.alpha})`, e2 < 1e-6);
    const order = Math.log(e1 / e2) / Math.log(8);
    check(`fractional: observed order 2 in the step (alpha ${c.alpha}), got ${order.toFixed(2)}`, order > 1.8 && order < 2.2);
  }

  // 3. The published Application 3 error table comes from a cubic residual, not from the printed polynomial.
  const xs = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9];
  const printed = [2.46e-10, 7.24e-10, 1.32e-9, 1.94e-9, 2.47e-9, 2.8e-9, 2.82e-9, 2.43e-9, 1.53e-9];
  const c1 = 9.51518e-10;                       // the paper's own printed linear coefficient
  const shape = (x) => x * x - x ** 3;          // what is left once c3 = -(c1 + c2), from its own zero at x = 1
  let num = 0, den = 0;
  for (const [i, x] of xs.entries()) { const y = printed[i] - (c1 * x - c1 * x ** 3); num += shape(x) * y; den += shape(x) ** 2; }
  const c2 = num / den, c3 = -(c1 + c2);
  const rms = Math.sqrt(xs.reduce((s, x, i) => s + (c1 * x + c2 * x * x + c3 * x ** 3 - printed[i]) ** 2, 0) / xs.length);
  check(`fractional: Application 3 table fits a cubic residual (rms ${rms.toExponential(2)})`, rms < Math.max(...printed) / 500);
  check('fractional: the recovered x^2 and x^3 corrections are near 1.7e-8', Math.abs(c2 - 1.688e-8) < 2e-10 && Math.abs(c3 + 1.783e-8) < 2e-10);
  // and the printed polynomial, read literally, is NOT zero at x = 1 the way the table says.
  hh.rel('fractional: printed Application 3 answer errs by its linear coefficient at x = 1', c1 * 1, 9.51518e-10, 1e-12);
};
