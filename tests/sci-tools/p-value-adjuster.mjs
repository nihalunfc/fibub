// #T1291 P-value adjuster. Reference numbers come from a direct numpy translation of R's stats:::p.adjust source
// (run for these inputs; python3 had numpy but no scipy or R here), and hand sums. Storey's q: pi0 = mean(p > 0.5)/0.5.
import { adjust, parse, run } from '../../src/lib/sci/p-value-adjuster.ts';

export default async (check) => {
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
};
