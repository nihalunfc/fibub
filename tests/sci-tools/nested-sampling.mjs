// Nested sampling checked against evidences quoted in recent papers (one headline value each; fixed seeds, |z| < 3):
//  - reddemcee, arXiv 2509.24870 (2025): 2-d Gaussian shells ln Z = -1.746 (r = 2, w = 0.1, prior +-6); egg-box ln Z = 235.856;
//    hybrid Rosenbrock a = 1/20, b = 100/20, 2-d ln Z = 1.838 (integral of the likelihood, prior density 1).
//  - PolyStan, arXiv 2505.17620 (2025): Bernoulli example, ln Z = -6.20 (the exact value for 2 successes in 10 is ln B(3, 9) = -6.2046).
//  - Nautilus, arXiv 2306.16923 (2023): correlated funnel, flat prior [-10, 10], ln Z = 0 (tested at 5 dimensions here).
import * as N from '../../src/lib/sci/nested-sampling.ts';
export default async (check) => {
  const run = (d, prior, loglike, method, nlive, seed = 1) => N.runNested({ ndim: d, prior, loglike, nlive, method, seed, dlogz: 0.1 });
  const unif = (lo, hi, d) => (u, o) => { for (let k = 0; k < d; k++) o[k] = lo + (hi - lo) * u[k]; };
  const within = (r, ref, k = 3) => Math.abs(r.logz - ref) <= k * r.logzerr;
  { const lc = (t, cx) => { const x = t[0] - cx, y = t[1], dist = Math.hypot(x, y); return -0.5 * ((dist - 2) / 0.1) ** 2 - 0.5 * Math.log(2 * Math.PI * 0.01); }, ll = (t) => { const a = lc(t, -3.5), b = lc(t, 3.5), m = Math.max(a, b); return m + Math.log(Math.exp(a - m) + Math.exp(b - m)); };
    const r = run(2, unif(-6, 6, 2), ll, 'multi', 500); check('nested: 2-d Gaussian shells ln Z = -1.746 (reddemcee 2509.24870)', within(r, -1.746)); }
  { const r = run(2, (u, o) => { o[0] = u[0] * 10 * Math.PI; o[1] = u[1] * 10 * Math.PI; }, N.eggboxLogL, 'multi', 500); check('nested: egg-box ln Z = 235.856 (reddemcee 2509.24870)', within(r, 235.856)); }
  { const B = [25, 700], logV = Math.log(50) + Math.log(1400), r = run(2, (u, o) => { for (let k = 0; k < 2; k++) o[k] = (2 * u[k] - 1) * B[k]; }, (t) => -(0.05 * (t[0] - 1) ** 2 + 5 * (t[1] - t[0] ** 2) ** 2) + logV, 'multi', 1000);
    check('nested: hybrid Rosenbrock 2-d ln Z = ln 2 pi = 1.838 (reddemcee 2509.24870, wide prior box)', within(r, 1.8379)); }
  { const r = run(1, (u, o) => { o[0] = u[0]; }, (t) => 2 * Math.log(t[0]) + 8 * Math.log(1 - t[0]), 'multi', 500); check('nested: Bernoulli 2/10, ln Z = ln B(3, 9) = -6.2046 (PolyStan 2505.17620: -6.20)', within(r, Math.log(2 * 40320 / 39916800))); }
  { const k = 4, c = 0.95, logdetM = (k - 1) * Math.log(0.05) + Math.log(0.05 + c * k), ll = (t) => { let s = 0, sum = 0; for (let i = 1; i < 5; i++) { s += t[i] * t[i]; sum += t[i]; } const quad = (s - (c / (0.05 + c * k)) * sum * sum) / 0.05; return 5 * Math.log(20) - 0.5 * t[0] * t[0] - 0.5 * Math.log(2 * Math.PI) - 0.5 * k * Math.log(2 * Math.PI) - 0.5 * (k * t[0] + logdetM) - 0.5 * quad * Math.exp(-t[0]); };
    const r = run(5, unif(-10, 10, 5), ll, 'multi', 800); check('nested: correlated funnel (5-d) ln Z = 0 (Nautilus 2306.16923)', within(r, 0)); }
};
