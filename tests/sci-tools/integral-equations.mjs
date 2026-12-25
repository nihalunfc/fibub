// #T1326 Integral equations, pinned to closed-form spectra of three classic kernels on L^2(0, 1), as reported by
// Maharani et al. (2025), "Eigenvalues of Volterra Operator", ITM Web Conf 75: 02004,
// doi:10.1051/itmconf/20257502004 (CC BY 4.0):
//   min(x, t):      mu_n = 1/((n - 1/2)^2 pi^2)            (the paper's Eq. 15, and it reproduces)
//   1 - max(x, t):  the same operator after x -> 1 - x, so the same spectrum (the paper never says so)
//   max(x, t):      mu phi'' = phi with phi'(0) = 0 and phi(1) = phi'(1), giving ONE positive eigenvalue
//                   1/k^2 with k tanh k = 1, then -1/k^2 at the roots of k tan k = -1. The paper's
//                   -1/((n - 1/2)^2 pi^2) is what the wrong condition phi(1) = 0 would give, and it also
//                   breaks the trace identity sum(mu) = integral of K(x, x) dx = +1/2.
// All targets below are closed forms, never a printed decimal. The min and max kernels have a kink on the diagonal,
// so Gauss-Legendre quadrature converges slowly and leaves an ABSOLUTE error near 5e-6 at every eigenvalue: these
// checks use h.near, not h.rel, which the small eigenvalues would fail at any sensible fraction.
import * as I from '../../src/lib/sci/integral-equations.ts';

export default async (check, h) => {
  const PI = Math.PI, N = 160;
  const KMIN = (x, t) => Math.min(x, t), KMAX = (x, t) => Math.max(x, t), KPAP = (x, t) => 1 - Math.max(x, t);
  const root = (f, a, b) => { for (let i = 0; i < 300; i++) { const m = (a + b) / 2; if (f(a) * f(m) <= 0) b = m; else a = m; } return (a + b) / 2; };

  // min(x, t): the classical spectrum, and refining the grid must move towards it
  const coarse = I.kernelSpectrum(KMIN, 0, 1, 20), fine = I.kernelSpectrum(KMIN, 0, 1, N);
  let closer = true;
  for (let n = 1; n <= 4; n++) {
    const want = 1 / ((n - 0.5) ** 2 * PI * PI);
    h.near(`integral-equations: min(x, t) eigenvalue ${n} is 1/((n-1/2)^2 pi^2)`, fine.mu[n - 1], want, 1e-5);
    if (Math.abs(fine.mu[n - 1] - want) >= Math.abs(coarse.mu[n - 1] - want)) closer = false;
  }
  check('integral-equations: refining the Nystrom grid from 20 to 160 points moves every min(x, t) eigenvalue closer to its closed form', closer);
  h.rel('integral-equations: the operator norm of min(x, t) is 4/pi^2', fine.radius, 4 / (PI * PI), 2e-5);

  // 1 - max(x, t) is min(u, v) after u = 1 - x: identical spectrum
  const pap = I.kernelSpectrum(KPAP, 0, 1, N);
  check('integral-equations: 1 - max(x, t) and min(x, t) have identical spectra (the same operator after x -> 1 - x)',
    pap.mu.length === fine.mu.length && pap.mu.every((v, i) => Math.abs(v - fine.mu[i]) < 1e-12));

  // max(x, t): one positive eigenvalue from k tanh k = 1, then negatives from k tan k = -1
  const mx = I.kernelSpectrum(KMAX, 0, 1, N);
  const kPos = root((k) => k * Math.tanh(k) - 1, 0.5, 3);
  h.rel('integral-equations: the largest eigenvalue of max(x, t) is 1/k^2 with k tanh k = 1', mx.mu[0], 1 / kPos ** 2, 2e-5);
  check(`integral-equations: max(x, t) has a POSITIVE largest eigenvalue (${mx.mu[0].toFixed(6)}), not the negative value of the published formula`, mx.mu[0] > 0);
  for (let i = 1; i <= 3; i++) {
    const k = root((j) => -(j * Math.tan(j) + 1), (i - 0.5) * PI + 1e-9, i * PI - 1e-12);
    h.near(`integral-equations: max(x, t) eigenvalue ${i + 1} is -1/k^2 at root ${i} of k tan k = -1`, mx.mu[i], -1 / k ** 2, 1e-5);
  }
  // trace identity: the eigenvalues must sum to the integral of K(x, x) = +1/2, so a partial sum is near it
  const partial = mx.mu.reduce((a, b) => a + b, 0);
  check(`integral-equations: the computed max(x, t) eigenvalues sum to ${partial.toFixed(4)}, near the trace +1/2, while the published formula sums to -1/2`, partial > 0.5 && partial < 0.56);

  // the paper's own case still solves: lambda = 1 is well inside |lambda| < pi^2/4
  const sol = I.fredholm2(KPAP, () => 1, 1, 0, 1, 80);
  check('integral-equations: the paper kernel with lambda = 1 and f = 1 solves without a singular matrix', !sol.singular);
  h.near('integral-equations: that solution has y(1) = f(1) = 1, because K(1, t) = 0', sol.at(1), 1, 1e-9);
  h.rel('integral-equations: the real convergence edge of the Neumann iteration for that kernel is pi^2/4', 1 / pap.radius, (PI * PI) / 4, 2e-5);
};
