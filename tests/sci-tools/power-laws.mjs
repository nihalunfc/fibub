// #T1802 Power laws. Closed-form checks of the Hurwitz zeta and the Pareto identities, plus the discrete
// maximum-likelihood fit pinned to the author-productivity table of Kayhalak et al. (2026),
// Front. Res. Metr. Anal. 11: 1884197 (CC BY 4.0), used in
// src/blog/discoveries/lotka-law-exponent-least-squares-bias-author-productivity.md.
// The paper fits the same 21 classes by log-log least squares and reports beta = 2.888, C = 0.509,
// R-squared = 0.975 and a Kolmogorov-Smirnov distance of 0.379; all four are reproduced here, so the
// checks fail if either the maximum-likelihood fit or the zeta function drifts.
import * as L from '../../src/lib/sci/power-laws.ts';

// [publications per author, number of authors] from the paper's productivity table.
const TABLE = [[1, 16498], [2, 1728], [3, 474], [4, 176], [5, 82], [6, 55], [7, 29], [8, 24], [9, 15], [10, 11],
  [11, 5], [12, 6], [13, 4], [14, 3], [16, 2], [18, 2], [19, 2], [22, 2], [23, 1], [28, 1], [37, 1]];

export default async (check, h) => {
  // ---- the zeta function against closed forms (Basel problem and its fourth-power partner)
  h.rel('power-laws: zetaH(2, 1) = pi^2 / 6', L.zetaH(2, 1), Math.PI ** 2 / 6, 1e-12);
  h.rel('power-laws: zetaH(4, 1) = pi^4 / 90', L.zetaH(4, 1), Math.PI ** 4 / 90, 1e-12);
  h.rel('power-laws: zetaH(s, a) shifts by its own first terms', L.zetaH(2, 3), Math.PI ** 2 / 6 - 1 - 0.25, 1e-12);

  // ---- Pareto identities used by the 80/20 card
  h.rel('power-laws: paretoGini(3) = 1/3', L.paretoGini(3), 1 / 3, 1e-12);
  const a80 = L.paretoAlphaFor(0.2, 0.8);
  h.rel('power-laws: paretoTopShare inverts paretoAlphaFor at the 80/20 point', L.paretoTopShare(0.2, a80), 0.8, 1e-12);

  // ---- the discrete fit on the paper's 19,121 authors
  const vals = []; for (const [x, c] of TABLE) for (let i = 0; i < c; i++) vals.push(x);
  const sorted = Float64Array.from(vals).sort();
  check('power-laws: the table expands to 19,121 authors and 23,919 author slots',
    sorted.length === 19121 && TABLE.reduce((s, r) => s + r[0] * r[1], 0) === 23919);

  const fit = L.fitTail(sorted, 1, true);
  h.rel('power-laws: discrete MLE exponent on the published table is 3.25343', fit.alpha, 3.2534327683, 1e-8);
  h.rel('power-laws: its asymptotic standard error is 0.020373', fit.se, 0.0203734825, 1e-8);
  h.near('power-laws: the fitted law sits within 4e-4 of the data in KS distance', fit.D, 0, 1e-3);

  const scan = L.scan(sorted, true);
  check('power-laws: the KS search over x_min keeps the whole distribution (x_min = 1)', scan.best.xmin === 1);
  h.rel('power-laws: the x_min search returns the same exponent as the fixed fit', scan.best.alpha, fit.alpha, 1e-12);

  // ---- the paper's own recipe: unweighted least squares of log10(share) on log10(publications)
  const N = sorted.length;
  const lx = TABLE.map((r) => Math.log10(r[0])), ly = TABLE.map((r) => Math.log10(r[1] / N));
  const n = lx.length, mx = lx.reduce((a, b) => a + b) / n, my = ly.reduce((a, b) => a + b) / n;
  let sxy = 0, sxx = 0, syy = 0;
  for (let i = 0; i < n; i++) { sxy += (lx[i] - mx) * (ly[i] - my); sxx += (lx[i] - mx) ** 2; syy += (ly[i] - my) ** 2; }
  const slope = sxy / sxx;
  h.near('power-laws: the least-squares recipe reproduces the published beta = 2.888', -slope, 2.8877, 5e-4);
  h.near('power-laws: and the published constant C = 0.509', 10 ** (my - slope * mx), 0.5091, 5e-4);
  h.near('power-laws: and the published R-squared = 0.975', (sxy * sxy) / (sxx * syy), 0.97488, 5e-5);

  // ---- where the published KS distance comes from
  const emp = (x) => { let c = 0; for (const [v, k] of TABLE) if (v <= x) c += k; return c / N; };
  const maxGap = (cdf) => Math.max(...TABLE.map(([x]) => Math.abs(emp(x) - cdf(x))));
  const unnormalised = (x) => { let s = 0; for (let i = 1; i <= x; i++) s += 0.509 * Math.pow(i, -2.888); return s; };
  h.near('power-laws: KS distance against the unnormalised published curve is the published 0.379', maxGap(unnormalised), 0.3789, 5e-4);
  h.near('power-laws: against a normalised power law of the same exponent it is only 0.047', maxGap((x) => L.plCdf(x, 2.888, 1, true)), 0.0471, 5e-4);
  h.near('power-laws: 0.509 x^-2.888 carries only 0.624 of the probability', 0.509 * L.zetaH(2.888, 1), 0.6240, 5e-4);

  // ---- inequality summaries over the same data
  h.near('power-laws: Gini of the 19,121 authors is 0.1832', L.gini(sorted), 0.1832, 5e-5);
  h.near('power-laws: the top 20% of authors hold 36.05% of the publications', L.topShare(sorted, 0.2), 0.3605, 5e-5);

  // ---- item 179: the smallest tail the fit accepts is 10 points (MIN_TAIL), and a tail under 50 (TRUST_TAIL) draws a warning.
  // Quantile samples of a Pareto law (alpha 2.5, xmin 1): x_i = (1 - u_i)^(-1/1.5), u_i = (i + 0.5)/n. The continuous maximum-likelihood
  // exponent is 1 + n / sum ln x_i, computed independently in numpy (2026-12-08): n = 29 gives 2.518066928, standard error (a - 1)/sqrt(n) = 0.281897952;
  // n = 10 with x_min = the smallest value (what the scan must choose when only 10 numbers exist) gives 2.640301964 (numpy, 1 + n / sum ln(x_i / x_0)).
  { const q = (n) => Float64Array.from({ length: n }, (_, i) => Math.pow(1 - (i + 0.5) / n, -1 / 1.5)).sort();
    check('power-laws: MIN_TAIL is 10 and TRUST_TAIL is 50', L.MIN_TAIL === 10 && L.TRUST_TAIL === 50);
    const s29 = L.scan(q(29), false); check('power-laws: 29 numbers can be scanned for a tail', !!s29 && s29.best.n >= 10);
    const f29 = L.fitTail(q(29), 1, false); h.near('power-laws: n = 29 exponent matches numpy 2.518067', f29.alpha, 2.518066928, 1e-8); h.near('power-laws: n = 29 standard error 0.281898', f29.se, 0.2818979517, 1e-8);
    const s10 = L.scan(q(10), false); check('power-laws: exactly 10 numbers give a fit with all 10 in the tail', !!s10 && s10.best.n === 10); h.near('power-laws: n = 10 exponent matches numpy 2.640302', s10.best.alpha, 2.640301963875, 1e-8);
    check('power-laws: 9 numbers give no scan', L.scan(q(9), false) === null);
    const w = L.tailWarning(29, f29.alpha, f29.se); check('power-laws: a 29-point tail draws a warning that names the count and the 95% range 1.97 to 3.07', !!w && w.includes('Only 29 points') && w.includes('1.97 to 3.07'));
    check('power-laws: 49 points warn, 50 do not', L.tailWarning(49, 2.5, 0.2) !== null && L.tailWarning(50, 2.5, 0.2) === null); }
};
