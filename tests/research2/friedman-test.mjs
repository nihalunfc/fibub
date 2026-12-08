// Friedman test: per-pair Wilcoxon method (item 180) and design facts (item 183).
// References: scipy 1.x studentized_range.ppf for the critical difference, scipy.stats.wilcoxon (method exact / approx,
// correction False) for the p-values, and 2 / 2^n times the pair count for the Holm floor, all computed on the tables below.
import * as F from '../../src/lib/sci/friedman-test.ts';
let fails = 0, n = 0;
const check = (ok, msg) => { n++; if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); };
const near = (a, b, t = 1e-6) => Math.abs(a - b) <= t * Math.max(1, Math.abs(b));
// 180: three conditions, 8 subjects. A vs B differences are 1.5 .. 8.5 (all distinct, all positive): exact. A vs C has tied differences: normal approximation.
const A = [10, 11, 12, 13, 14, 15, 16, 17], B = A.map((v, i) => v - (1.5 + i)), Cc = [9, 10, 10, 10, 9, 10, 9, 10];
const data = A.map((v, i) => [v, B[i], v - [1, 1, 2, 3, 4, 5, 6, 7][i]]);
const w = F.pairwiseWilcoxon(data, 'none');
check(w[0].method === 'exact' && near(w[0].p, 0.0078125, 1e-9), 'A vs B: all differences distinct, so "exact", p = 0.0078125 (scipy exact)');
check(w[1].method === 'normal approximation' && near(w[1].p, 0.011616044899262472, 1e-7), 'A vs C: tied differences, so "normal approximation", p = 0.011616 (scipy approx)');
check(w[0].p < w[1].p, 'the exact p can differ from the approximation on a similar pattern (0.0078 vs 0.0116)');
const same = F.pairwiseWilcoxon([[1, 1, 2], [2, 2, 3], [3, 3, 5], [4, 4, 4.5]], 'none');
check(same[0].method === 'none' && same[0].p === 1, 'two identical columns: method "none", p = 1');
const ex = F.pairwiseWilcoxon([[7.2, 8.1, 9.3, 6.5], [6.8, 7.9, 8.8, 7.1], [8.0, 8.4, 9.9, 7.7], [5.9, 7.0, 8.1, 6.2], [7.5, 7.5, 9.0, 6.9], [6.1, 6.8, 8.5, 6.1], [7.9, 8.8, 9.7, 7.4], [6.4, 7.2, 8.0, 6.6], [7.0, 7.7, 9.1, 7.0], [8.2, 8.0, 9.6, 7.9]], 'holm');
check(ex[0].method === 'normal approximation' && ex[1].method === 'exact', 'built-in example: pair 1 has ties (approximation), pair 2 does not (exact)');
// 183
const d1 = F.designFacts(4, 10, 0.05, 'holm');
check(near(d1.cd, 1.4832311854364129, 1e-6) && d1.span === 3 && near(d1.cdPct, 49.4410395145471, 1e-6) && !d1.cdUseless, 'k=4, n=10: critical difference 1.483 of 3 rank units (49.4 %)');
check(near(d1.minRaw, 0.001953125, 1e-12) && near(d1.minAdj, 0.01171875, 1e-12) && !d1.adjUseless, 'k=4, n=10: smallest Holm-adjusted p = 6 x 2/2^10 = 0.01171875');
const d2 = F.designFacts(8, 5, 0.05, 'holm');
check(near(d2.cd, 4.695416703894232, 1e-6) && near(d2.cdPct, 67.07738148420331, 1e-6) && d2.pairs === 28 && d2.minAdj === 1 && d2.adjUseless, 'k=8, n=5: CD 4.695 of 7 (67.1 %); 28 pairs x 2/32 exceeds 1, so no Holm p can reach 0.05');
const d3 = F.designFacts(12, 4, 0.05, 'none');
check(near(d3.cd, 8.331807890675329, 1e-6) && near(d3.minAdj, 0.125, 1e-12) && d3.adjUseless, 'k=12, n=4, unadjusted: floor is 2/2^4 = 0.125, above alpha');
const d4 = F.designFacts(3, 30, 0.05, 'bonferroni');
check(near(d4.cd, 0.6051408893026756, 1e-6) && near(d4.minAdj, 5.587935447692871e-9, 1e-6), 'k=3, n=30, Bonferroni: CD 0.605 (30.3 %), floor 5.59e-9');
const d5 = F.designFacts(40, 3, 0.05, 'holm');
check(d5.cdUseless === (d5.cd >= 39) && d5.cdPct > 0, 'a wide design reports whether the critical difference exceeds the rank span');
console.log(fails ? `${fails} of ${n} FAILED` : `all ${n} passed`); process.exit(fails ? 1 : 0);
