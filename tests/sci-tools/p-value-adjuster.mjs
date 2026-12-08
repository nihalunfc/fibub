// #T1291 P-value adjuster. Reference numbers come from a direct numpy translation of R's stats:::p.adjust source
// (run for these inputs; python3 had numpy but no scipy or R here), and hand sums. Storey's q: pi0 = mean(p > 0.5)/0.5.
import { adjust, parse, run } from '../../src/lib/sci/p-value-adjuster.ts';
import { pT } from '../../src/lib/sci/correlation-matrix.ts';
import { tInv } from '../../src/lib/sci/stats.ts';

export default async (check, h) => {
  const same = (a, b, t = 1e-9) => a.length === b.length && a.every((x, i) => Math.abs(x - b[i]) <= t);
  const A = [0.01, 0.02, 0.03, 0.04, 0.05];
  const B = [0.0001, 0.003, 0.012, 0.04, 0.045, 0.2, 0.33, 0.6, 0.81, 0.97];
  const C = [0.021, 0.001, 0.0049, 0.5, 0.07, 0.8, 0.012, 0.0003];
  check('p-adj: Bonferroni and Holm on 0.01..0.05', same(adjust(A, 'bonferroni'), [0.05, 0.1, 0.15, 0.2, 0.25]) && same(adjust(A, 'holm'), [0.05, 0.08, 0.09, 0.09, 0.09]));
  check('p-adj: BH on 0.01..0.05 is 0.05 each; BY multiplies by 1+1/2+1/3+1/4+1/5', same(adjust(A, 'bh'), [0.05, 0.05, 0.05, 0.05, 0.05]) && same(adjust(A, 'by'), Array(5).fill(0.1141666667), 1e-9));
  check('p-adj: Holm on set B', same(adjust(B, 'holm'), [0.001, 0.027, 0.096, 0.28, 0.28, 1, 1, 1, 1, 1]));
  check('p-adj: Hochberg and Hommel on set B', same(adjust(B, 'hochberg'), [0.001, 0.027, 0.096, 0.27, 0.27, 0.97, 0.97, 0.97, 0.97, 0.97]) && same(adjust(B, 'hommel'), [0.001, 0.027, 0.096, 0.24, 0.27, 0.825, 0.97, 0.97, 0.97, 0.97]));
  check('p-adj: BH and BY on set B', same(adjust(B, 'bh'), [0.001, 0.015, 0.04, 0.09, 0.09, 0.3333333333, 0.4714285714, 0.75, 0.9, 0.97], 1e-9) && same(adjust(B, 'by'), [0.0029289683, 0.0439345238, 0.1171587302, 0.2636071429, 0.2636071429, 0.9763227513, 1, 1, 1, 1], 1e-9));
  check('p-adj: unsorted input keeps its order (set C, Holm, Hommel, BH)', same(adjust(C, 'holm'), [0.084, 0.007, 0.0294, 1, 0.21, 1, 0.06, 0.0024]) && same(adjust(C, 'hommel'), [0.084, 0.007, 0.0294, 0.8, 0.21, 0.8, 0.0525, 0.0024]) && same(adjust(C, 'bh'), [0.0336, 0.004, 0.0130666667, 0.5714285714, 0.0933333333, 0.8, 0.024, 0.0024], 1e-9));
  check('p-adj: Sidak = 1-(1-p)^m', Math.abs(adjust([0.01, 0.5], 'sidak')[0] - (1 - 0.99 ** 2)) < 1e-12);
  const s = run(B.map((p, i) => ({ label: 'g' + i, p, line: i })), 'storey', 0.05, 0.5);
  check('p-adj: Storey pi0 = 0.6 and q-values', Math.abs(s.pi0 - 0.6) < 1e-12 && same(s.rows.map((r) => r.adj), [0.0006, 0.009, 0.024, 0.054, 0.054, 0.2, 0.2828571429, 0.45, 0.54, 0.582], 1e-9));
  check('p-adj: edge cases, one p-value and no p above lambda', same(adjust([0.2], 'hommel'), [0.2]) && (() => { try { adjust([0.01, 0.02], 'storey', 0.5); return false; } catch { return true; } })());
  const t = parse('gene\tp\nA\t0.01\nB\t<0.001\nC\tn/a\nD\t0.2');
  check('p-adj: parse picks the p column, a header, skips junk', t.items.length === 3 && t.header && t.skipped === 1 && t.items[0].label === 'A' && t.items[1].p === 0.001);
  // ---- Correlations on a tiny sample, and what a correction does to them (added with the
  // article on SHS Web of Conferences 242, 04009, 2026-12-08). Pinned to closed forms: the
  // critical correlation is r = t / sqrt(t^2 + df) for the two-sided t quantile, so at that r the
  // p-value is exactly alpha; Bonferroni crosses alpha at exactly alpha / m.
  const df = 4, tCrit = tInv(0.975, df), rCrit = tCrit / Math.sqrt(tCrit * tCrit + df);
  const pOf = (r, n) => pT((r * Math.sqrt(n - 2)) / Math.sqrt(1 - r * r), n - 2);
  h.near('p-adj: at the critical correlation the two-sided p is exactly alpha', pOf(rCrit, 6), 0.05, 1e-12);
  h.near('p-adj: and that critical correlation is t / sqrt(t^2 + df)', rCrit, 0.8114, 5e-5);
  const five = [0.92, 0.86, 0.78, 0.75, 0.61].map((r) => pOf(r, 6));
  check('p-adj: on six films only r = 0.92 and r = 0.86 are significant before correction',
    five.filter((p) => p < 0.05).length === 2 && five[1] < 0.05 && five[2] > 0.05);
  check('p-adj: and only one of the five survives any family-wise correction',
    ['bonferroni', 'holm', 'sidak', 'bh'].every((m) => adjust(five, m).filter((p) => p < 0.05).length === 1)
    && adjust(five, 'by').filter((p) => p < 0.05).length === 0);
  h.near('p-adj: Bonferroni on the strongest is 5 x its raw p', adjust(five, 'bonferroni')[0], 5 * five[0], 1e-12);
  check('p-adj: Bonferroni crosses alpha at exactly alpha / m', (() => {
    const m = 5, a = 0.05, e = 1e-12;
    return adjust([a / m - e], 'bonferroni', 0.5, m)[0] < a && adjust([a / m + e], 'bonferroni', 0.5, m)[0] > a;
  })());
  check("p-adj: Storey refuses a list with nothing above lambda rather than guessing", (() => {
    try { run(five.map((p, i) => ({ label: 'c' + i, p, line: i })), 'storey', 0.05, 0.5); return false; }
    catch (e) { return /lambda|λ/.test(e.message); }
  })());
  // Inverting the adjusted-R-squared definition: 1 - (1 - R2)(n - 1)/(n - k - 1) = A solves to
  // n = [(1 - R2) - (1 - A)(k + 1)] / [(1 - R2) - (1 - A)], exactly.
  const nFor = (R2, A, k) => ((1 - R2) - (1 - A) * (k + 1)) / ((1 - R2) - (1 - A));
  const adjR2 = (R2, n, k) => 1 - (1 - R2) * (n - 1) / (n - k - 1);
  h.near('p-adj: the adjusted-R2 inversion is exact', adjR2(0.89, nFor(0.89, 0.85, 5), 5), 0.85, 1e-12);
  h.near('p-adj: R2 0.89 with adjusted 0.85 and five predictors needs n = 19.75', nFor(0.89, 0.85, 5), 19.75, 1e-9);
  check('p-adj: and six observations with five predictors leave no residual degrees of freedom', 6 - 5 - 1 === 0);
};
