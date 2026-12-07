// #tensor-calculator checked against recent papers: closed-form curvature of static spherical metrics ds² = -f dt² + dr²/f + r² dΩ².
// Zare et al. (2025), arXiv 2510.05166, Eq. 2.4: f = 1 - (2M/r) exp(-αM^(2/3)/r²) has R = 4αM^(5/3)(2αM^(2/3) - r²)/r⁷ · exp(-αM^(2/3)/r²).
// Casadio, Kamenshchik, Ovalle (2025), arXiv 2502.13627, Eq. 19-20 (n = 3): f = 1 - (4 - 3r/h) r²/h², R = 12 (4 - 5r/h)/h² (inside r <= h).
// Lan, Zhang, Yang (2025), arXiv 2506.01035, Eq. 4c-4d: R = (2r m'' + 4m')/r², K = 4[r(r m'' - 2m') + 2m]²/r⁶ + 16(m - r m')²/r⁶ + 16m²/r⁶.
// Wang and Battista, arXiv 2605.03428, Eq. 2a-2b: R = -B'' - 2(2rB' + B - 1)/r², K = B''² + 4B'²/r² + 4(B - 1)²/r⁴ (Dymnikova-type B, Eq. 79).
import { computeTensors } from '../../src/lib/sci/tensor-calculator.ts';

export default async (check) => {
  const run = (f, r, consts) => computeTensors({ coords: 't, r, θ, φ', metric: `-(${f}), 1/(${f}), r^2, r^2*sin(θ)^2`, full: false }, true, { point: [0, r, 1.0, 0.3], consts }).values;
  const near = (a, b, t = 1e-6) => Math.abs(a - b) <= t * Math.max(1e-3, Math.abs(b));
  const d1 = (F, r, e = 1e-4) => (F(r + e) - F(r - e)) / (2 * e), d2 = (F, r, e = 1e-4) => (F(r + e) - 2 * F(r) + F(r - e)) / (e * e);
  { const a = 0.5, M = 1.7, r = 1.2, b = a * M ** (2 / 3); // the tool takes whole and half powers only, so αM^(2/3) is passed as one constant b
    check('Zare 2025: Ricci scalar of the regularised Schwarzschild metric', near(run('1 - 2*M/r*exp(-b/r^2)', r, { M, b }).scalar, 4 * a * M ** (5 / 3) * (2 * b - r * r) / r ** 7 * Math.exp(-b / (r * r)), 1e-9)); }
  { const h = 1.3, r = 0.5; check('Casadio 2025: Ricci scalar 12(4 - 5r/h)/h² of the n = 3 interior', near(run('1 - (4 - 3*r/h)*r^2/h^2', r, { h }).scalar, 12 * (4 - 5 * r / h) / h ** 2, 1e-9)); }
  { const m = (r) => r ** 3 / (r * r + 1), r = 0.8, v = run('1 - 2*r^3/(r^2+1)/r', r, {});
    const R = (2 * r * d2(m, r) + 4 * d1(m, r)) / r ** 2, K = 4 * (r * (r * d2(m, r) - 2 * d1(m, r)) + 2 * m(r)) ** 2 / r ** 6 + 16 * (m(r) - r * d1(m, r)) ** 2 / r ** 6 + 16 * m(r) ** 2 / r ** 6;
    check('Lan 2025: R and Kretschmann in terms of the mass function m(r) = r³/(r²+1)', near(v.scalar, R, 1e-6) && near(v.kretschmann, K, 1e-6)); }
  { const B = (x) => 1 - (1 / (3 * x)) * (1 - Math.exp(-(x ** 3))), r = 0.9, v = run('1 - (1/(3*r))*(1-exp(-r^3))', r, {});
    check('Wang and Battista: R and Kretschmann of a Dymnikova-type metric', near(v.scalar, -d2(B, r) - 2 * (2 * r * d1(B, r) + B(r) - 1) / r ** 2, 1e-6) && near(v.kretschmann, d2(B, r) ** 2 + 4 * d1(B, r) ** 2 / r ** 2 + 4 * (B(r) - 1) ** 2 / r ** 4, 1e-6)); }
};
