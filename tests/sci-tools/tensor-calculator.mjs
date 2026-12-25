// #tensor-calculator checked against recent papers: closed-form curvature of static spherical metrics ds² = -f dt² + dr²/f + r² dΩ².
// Zare et al. (2025), arXiv 2510.05166, Eq. 2.4: f = 1 - (2M/r) exp(-αM^(2/3)/r²) has R = 4αM^(5/3)(2αM^(2/3) - r²)/r⁷ · exp(-αM^(2/3)/r²).
// Casadio, Kamenshchik, Ovalle (2025), arXiv 2502.13627, Eq. 19-20 (n = 3): f = 1 - (4 - 3r/h) r²/h², R = 12 (4 - 5r/h)/h² (inside r <= h).
// Lan, Zhang, Yang (2025), arXiv 2506.01035, Eq. 4c-4d: R = (2r m'' + 4m')/r², K = 4[r(r m'' - 2m') + 2m]²/r⁶ + 16(m - r m')²/r⁶ + 16m²/r⁶.
// Wang and Battista, arXiv 2605.03428, Eq. 2a-2b: R = -B'' - 2(2rB' + B - 1)/r², K = B''² + 4B'²/r² + 4(B - 1)²/r⁴ (Dymnikova-type B, Eq. 79).
import { computeTensors } from '../../src/lib/sci/tensor-calculator.ts';

export default async (check, hh) => {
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

  // added 2026-12-08 with the article "A regular black hole's curvature checked exactly, and the mass it needs
  // for a horizon" (Albanese 2026, Quantum Reports 8(2) 53, doi:10.3390/quantum8020053): the Gaussian-core lapse
  // f = 1 - (2M/r)(1 - exp(-(r/b)^3)) with G = 1. Pinned to closed forms, never to printed decimals.
  { const F = '1-2*M/r*(1-exp(-r^3/b^3))', M = 1, b = 1;
    // The Kretschmann expression is 0/0 at r = 0 and is written with exp(-u) rather than expm1, so evaluating it
    // numerically below about 0.005 r_c loses the limit to cancellation (it returns -96 at 1e-3 and 9.7e6 at 3e-4).
    // r = 0.01 r_c is inside the safe window and still 4e-5 from the limit; the symbolic result itself is exact.
    const tiny = run(F, 1e-3, { M, b }), safe = run(F, 0.01, { M, b });
    hh.rel('Albanese 2026: Ricci scalar at the core is 4 Lambda_eff = 24 G M / r_c^3', tiny.scalar, 24 * M / b ** 3, 1e-5);
    hh.rel('Albanese 2026: Kretschmann at the core is (8/3) Lambda_eff^2 = 96 G^2 M^2 / r_c^6', safe.kretschmann, 96 * M * M / b ** 6, 1e-4);
    const zero = run(F, Math.cbrt(4 / 3) * b, { M, b });
    hh.near('Albanese 2026: the Ricci scalar changes sign at r = (4/3)^(1/3) r_c', zero.scalar, 0, 1e-9);
    // p_r = -rho exactly: G^r_r = G^t_t, i.e. G_rr g^rr = G_tt g^tt with g^rr = f and g^tt = -1/f
    const r0 = 0.73, v = run(F, r0, { M, b }), f0 = 1 - (2 * M / r0) * (1 - Math.exp(-((r0 / b) ** 3)));
    hh.rel('Albanese 2026: the radial pressure equals minus the density (G^r_r = G^t_t)', v.einstein[1][1] * f0, -v.einstein[0][0] / f0, 1e-8);
    // the extremal horizon: dividing x = alpha (1 - e^-u) by 1 = 3 alpha x^2 e^-u leaves e^u = 1 + 3u
    let lo = 0.5, hi = 5; for (let i = 0; i < 200; i++) { const m = 0.5 * (lo + hi); if (Math.exp(m) - 1 - 3 * m < 0) lo = m; else hi = m; }
    const u = 0.5 * (lo + hi), x = Math.cbrt(u), al = (x * (1 + 3 * u)) / (3 * u);
    hh.near('Albanese 2026: the extremal root solves e^u = 1 + 3u', Math.exp(u) - 1 - 3 * u, 0, 1e-12);
    hh.near('Albanese 2026: ... and then f(r_h) = 0 at alpha = 1.4563918, r_h = 1.2393905 r_c', 1 - (al / x) * (1 - Math.exp(-u)), 0, 1e-12);
    check(`tensor-calculator: extremal alpha = ${al.toFixed(7)} and r_h/r_c = ${x.toFixed(7)}`, Math.abs(al - 1.4563918) < 1e-6 && Math.abs(x - 1.2393905) < 1e-6); }
};
