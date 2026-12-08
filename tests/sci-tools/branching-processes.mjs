// Branching processes (#T1676): checks for src/lib/sci/branching-processes.ts.
// Added 2026-12-08 with src/blog/discoveries/superspreading-cluster-size-and-the-recovered-sse-threshold.md,
// which rebuilds the fitted offspring law of Zhao et al. (2022), BMC Infectious Diseases 22: 936,
// doi:10.1186/s12879-022-07928-9 (CC BY 4.0): mean R = 0.561, negative-binomial dispersion k = 0.221.
import * as B from '../../src/lib/sci/branching-processes.ts';

const sum = (v) => v.reduce((a, b) => a + b, 0);

// The negative-binomial offspring law, built from its recurrence so no gamma function is needed:
// p(0) = (k/(k+R))^k and p(j) = p(j-1) * (j-1+k)/j * R/(k+R).
function negBinomial(R, k, n) {
  const ratio = R / (k + R), out = [Math.pow(k / (k + R), k)];
  for (let j = 1; j <= n; j++) out.push((out[j - 1] * (j - 1 + k) * ratio) / j);
  return out;
}

export default async (check, h) => {
  // ---- closed forms that cannot drift
  const q2 = B.extinction(B.offspring('poisson', 2).pmf);
  h.near('branching: Poisson(2) extinction solves q = exp(2(q-1))', q2, Math.exp(2 * (q2 - 1)), 1e-12);
  h.near('branching: Poisson(2) extinction is 0.2031878700', q2, 0.20318786998, 1e-9);
  for (const m of [2, 3, 4]) h.near(`branching: geometric mean ${m} has extinction exactly 1/m`, B.extinction(B.offspring('geometric', m).pmf), 1 / m, 1e-9);
  const crit = B.offspring('poisson', 1);
  h.near('branching: a critical law dies out with probability 1', B.extinction(crit.pmf), 1, 1e-12);
  h.near('branching: Kolmogorov 2/(sigma^2 n) matches the critical survival at n = 1000', 1 - B.dieOutBy(crit.pmf, 1000)[1000], B.kolmogorov(crit.variance, 1000), 2e-5);
  h.near('branching: mean size of generation n is m^n', B.meanSize(1.3, 7), Math.pow(1.3, 7), 1e-12);

  // ---- the law fitted in BMC Infectious Diseases 22: 936
  const R = 0.561, K = 0.221, pmf = negBinomial(R, K, 4000);
  const mean = sum(pmf.map((p, j) => j * p));
  h.near('branching: BMC 22:936 law has mean R = 0.561', mean, R, 1e-9);
  h.near('branching: ... and variance exactly R + R^2/k = 1.985077', sum(pmf.map((p, j) => j * j * p)) - mean * mean, R + (R * R) / K, 1e-9);
  h.near('branching: ... no children with probability 0.756331', pmf[0], 0.756331, 1e-6);
  h.near('branching: ... extinction is exactly 1 because R < 1', B.extinction(pmf), 1, 1e-15);
  // the tail that recovers the paper's unstated superspreading threshold of six
  h.near('branching: ... 1.748 % of cases infect six or more (the paper prints 1.75 %)', 100 * sum(pmf.slice(6)), 1.748, 0.002);
  h.near('branching: ... 4.335 % infect four or more, so the threshold is not four', 100 * sum(pmf.slice(4)), 4.335, 0.002);
  h.near('branching: ... a Poisson law of the same mean gives 0.00268 % at six or more', 100 * sum(B.offspring('poisson', R).pmf.slice(6)), 0.00268, 1e-5);

  // random trees from the tool's own generator: the total cluster size from one seed
  const rand = B.rng(20221212), RUNS = 40000;
  let ge10 = 0, tot = 0;
  for (let r = 0; r < RUNS; r++) {
    const t = B.growTree(pmf, rand, 200, 20000), n = sum(t.sizes);
    tot += n;
    if (n >= 10) ge10++;
  }
  h.near('branching: ... 40k trees (seed 20221212) put P(cluster of 10 or more) within 0.4 points of the exact 3.868 %', (100 * ge10) / RUNS, 3.868, 0.4);
  h.near('branching: ... and the mean cluster size near 1/(1-R) = 2.278', tot / RUNS, 1 / (1 - R), 0.08);
};
