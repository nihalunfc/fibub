// #T1327 Transform visualiser. Reference values are closed forms, not printed decimals: the roots of a
// factored polynomial, the inverse Laplace pair 1/(s(s+a)) -> (1 - e^(-a t))/a, and the standard
// second-order step-response peak 1 + exp(-pi zeta / sqrt(1 - zeta^2)).
// Motor numbers: Muralidharan, Balasubramaniyam, Prethesh Kumar and Aswin (2023), E3S Web of Conferences
// 387, 01001, doi:10.1051/e3sconf/202338701001 (CC BY 4.0), Table 1. For the textbook speed model
// omega/V = Kt/((Ls+R)(Js+B) + Kt Kb), the real part of the complex pole pair is (LB + RJ)/(2LJ) and so
// cannot depend on Kt or Kb at all.
// Added with /blog/discoveries/bldc-motor-parameters-rule-out-reported-settling-time/.
import { polyRoots, laplaceInverse, laplaceFormula, rationalAt } from '../../src/lib/sci/transform-visualiser.ts';

export default async (check, h) => {
  const sorted = (rs) => rs.map((z) => z[0]).sort((a, b) => a - b);

  // ---- roots of factored polynomials, coefficients highest power first
  const r1 = sorted(polyRoots([1, 6, 11, 6]));          // (s+1)(s+2)(s+3)
  h.near('transform-visualiser: root of (s+1)(s+2)(s+3) at -3', r1[0], -3, 1e-9);
  h.near('transform-visualiser: root at -2', r1[1], -2, 1e-9);
  h.near('transform-visualiser: root at -1', r1[2], -1, 1e-9);
  const r2 = polyRoots([1, 2, 5]);                      // s^2 + 2s + 5 -> -1 +- 2j
  h.near('transform-visualiser: s^2+2s+5 real part -1', r2[0][0], -1, 1e-9);
  h.near('transform-visualiser: s^2+2s+5 imaginary part 2', Math.abs(r2[0][1]), 2, 1e-9);

  // ---- the inverse Laplace pair 1/(s(s+a)) = (1 - e^(-a t))/a
  const A = 3, inv1 = laplaceInverse([1], [1, A, 0]);
  for (const t of [0.05, 0.3, 1, 2.5]) h.near(`transform-visualiser: inverse of 1/(s(s+3)) at t = ${t}`, inv1.at(t), (1 - Math.exp(-A * t)) / A, 1e-10);
  check('transform-visualiser: 1/(s(s+3)) is strictly proper with two poles', inv1.strictlyProper && inv1.poles.length === 2);
  check('transform-visualiser: its formula mentions the decay e^(-3t)', /e\^\(−3t\)/.test(laplaceFormula(inv1)));
  // and the frequency response at s = 0 of (s+3)/(s+3) style ratios
  h.near('transform-visualiser: 1/(s+3) at s = 0 is 1/3', rationalAt([1], [1, 3], [0, 0])[0], 1 / 3, 1e-12);

  // ---- standard second-order step response: peak = 1 + exp(-pi zeta / sqrt(1 - zeta^2))
  for (const z of [0.2, 0.5, 0.7]) {
    const wn = 7, inv = laplaceInverse([wn * wn], [1, 2 * z * wn, wn * wn, 0]);
    let peak = 0; for (let i = 0; i <= 40000; i++) peak = Math.max(peak, inv.at((i * 6) / 40000));
    h.rel(`transform-visualiser: second-order step peak at zeta = ${z}`, peak, 1 + Math.exp((-Math.PI * z) / Math.sqrt(1 - z * z)), 1e-4);
  }

  // ---- the BLDC parameter table: the decay rate contains neither motor constant
  const Kt = 0.06675, Jm = 0.142e-3, Bf = 0.04, Lm = 0.389e-3, Rm = 0.323;
  const den = (KtKb) => [Lm * Jm, Lm * Bf + Rm * Jm, Rm * Bf + KtKb];
  const realPart = (KtKb) => { const rs = polyRoots(den(KtKb)); return Math.min(...rs.map((z) => Math.abs(z[0]))); };
  const EXPECTED = (Lm * Bf + Rm * Jm) / (2 * Lm * Jm);
  h.near('transform-visualiser: (LB + RJ)/(2LJ) is 556.01 per second', EXPECTED, 556.0121, 1e-3);
  let worst = 0;
  for (const kb of [0.0668, 0.4017, 0.4584, 4.8, 48]) worst = Math.max(worst, Math.abs(realPart(Kt * kb) / EXPECTED - 1));
  check(`transform-visualiser: the motor's decay rate is the same for back-emf constants from 0.067 to 48 (worst departure ${(100 * worst).toExponential(1)} %)`, worst < 1e-9);
  // At Kt Kb = 0 the poles separate into exactly -B/J and -R/L, which is the slowest the plant can be.
  const z0 = sorted(polyRoots(den(0)));
  h.rel('transform-visualiser: at Kt Kb = 0 the fast pole is -R/L', z0[0], -Rm / Lm, 1e-9);
  h.rel('transform-visualiser: at Kt Kb = 0 the slow pole is -B/J', z0[1], -Bf / Jm, 1e-9);
  let slowest = 0;
  for (let i = 0; i <= 2000; i++) slowest = Math.max(slowest, 4 / realPart((i * 0.06) / 2000));
  h.near('transform-visualiser: four time constants can never exceed 14.200 ms on this parameter set', 1000 * slowest, 14.200, 2e-3);
  check('transform-visualiser: the paper’s 9.9942 s is more than 700 times that ceiling', 9.9942 / slowest > 700);
  // Inverting the printed 6.5394 % overshoot gives the back-emf constant, in SI.
  const osTarget = 0.065394, l = Math.log(osTarget);
  const zTarget = -l / Math.sqrt(Math.PI * Math.PI + l * l);
  const a0 = ((Lm * Bf + Rm * Jm) / (2 * zTarget)) ** 2 / (Lm * Jm);
  h.near('transform-visualiser: 6.5394 % overshoot needs a damping ratio of 0.65556', zTarget, 0.65556, 1e-5);
  h.near('transform-visualiser: and a back-emf constant of 0.40173 V s/rad', (a0 - Rm * Bf) / Kt, 0.40173, 1e-4);
  // The printed resistance and friction cap the DC gain at Kt/(R B).
  h.near('transform-visualiser: largest possible DC gain Kt/(R B) is 5.1664 rad/s per V', Kt / (Rm * Bf), 5.16641, 1e-4);
  h.near('transform-visualiser: so 3000 rpm needs at least 60.808 V', ((3000 * 2 * Math.PI) / 60) / (Kt / (Rm * Bf)), 60.80806, 1e-4);
};
