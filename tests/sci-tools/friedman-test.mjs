// #T1639 Friedman test. Reference numbers computed with Python 3 (scipy 1.18 friedmanchisquare and wilcoxon,
// scikit-posthocs posthoc_nemenyi_friedman, pingouin friedman and cochran, statsmodels mcnemar exact and
// multipletests Holm) on the made-up tables below.
import * as F from '../../src/lib/sci/friedman-test.ts';

const near = (a, b, tol = 1e-6) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
export default async (check) => {
  const d = [[7.2, 8.1, 9.3, 6.5], [6.8, 7.9, 8.8, 7.1], [8.0, 8.4, 9.9, 7.7], [5.9, 7.0, 8.1, 6.2], [7.5, 7.5, 9.0, 6.9], [6.1, 6.8, 8.5, 6.1], [7.9, 8.8, 9.7, 7.4], [6.4, 7.2, 8.0, 6.6], [7.0, 7.7, 9.1, 7.0], [8.2, 8.0, 9.6, 7.9]];
  const f = F.friedman(d);
  check('friedman: chi-square, p and W match scipy and pingouin', near(f.chi2, 25.639175257731964) && near(f.p, 1.134904381913067e-5, 1e-5) && near(f.W, 0.8546391752577321) && f.df === 3);
  check('friedman: mean ranks', JSON.stringify(f.meanRanks) === '[1.75,2.85,4,1.4]');
  const t = F.friedman([[1, 2, 2, 3], [1, 1, 2, 3], [2, 2, 2, 4], [1, 3, 3, 3], [2, 1, 3, 3], [1, 2, 3, 3]]);
  check('friedman: tie correction matches scipy', near(t.chi2, 13.3125) && near(t.p, 0.0040073097423254, 1e-5) && t.tieCorrection < 1);
  const nm = F.nemenyi(f).map((r) => r.p), ref = [0.225741, 5.64e-4, 0.930140, 0.190978, 0.058145, 3.9596e-5];
  check('nemenyi: all six p-values match scikit-posthocs', nm.every((p, i) => near(p, ref[i], 2e-3)));
  check('nemenyi: critical difference k=4, n=10', near(F.criticalDifference(4, 10), 1.4832312545, 1e-6));
  const w = F.pairwiseWilcoxon(d, 'holm');
  check('wilcoxon pairs: exact p without ties, normal approximation with ties (scipy), Holm (statsmodels)', near(w[1].p, 0.001953125) && near(w[0].p, 0.010792782163388177, 1e-6) && near(w[0].padj, 0.0247423864, 1e-5) && near(w[2].padj, 0.2053428667, 1e-6));
  const b = [[1, 1, 0, 1], [1, 0, 0, 1], [0, 1, 0, 1], [1, 1, 1, 1], [0, 0, 0, 1], [1, 0, 0, 0], [1, 1, 0, 1], [0, 1, 0, 0], [1, 1, 1, 1], [0, 0, 0, 1], [1, 1, 0, 1], [1, 0, 0, 1]];
  const c = F.cochranQ(b);
  check("cochran Q matches pingouin", near(c.Q, 12.636363636363637) && near(c.p, 0.005492773187803844, 1e-6) && c.df === 3);
  const mc = F.pairwiseMcnemar(b, 'holm');
  check('cochran post hoc: exact McNemar and Holm match statsmodels', near(mc[1].p, 0.03125) && near(mc[5].p, 0.0078125) && near(mc[5].padj, 0.046875) && near(mc[1].padj, 0.15625));
  // edge cases
  let e1 = ''; try { F.friedman([[1, 2], [2, 1]]); } catch (e) { e1 = e.message; }
  check('edge: two conditions gives a plain message', /at least 3 conditions/.test(e1));
  let e2 = ''; try { F.friedman([[2, 2, 2], [5, 5, 5]]); } catch (e) { e2 = e.message; }
  check('edge: all-equal rows give a message, not NaN', /same value/.test(e2));
  let e3 = ''; try { F.cochranQ([[1, 2, 0], [0, 1, 1]]); } catch (e) { e3 = e.message; }
  check('edge: Cochran needs 0/1', /0 or 1/.test(e3));
  const p = F.parseWide('Subject,A,B,C\ns1,1,2,3\ns2,2,1,x\ns3,3,2,1');
  check('parse: header, subject names, incomplete row dropped', JSON.stringify(p.names) === '["A","B","C"]' && p.data.length === 2 && p.dropped === 1 && p.subjects[1] === 's3');
  check('parse: yes/no for binary', JSON.stringify(F.parseWide('a b c\nyes no yes\nno no yes', true).data) === '[[1,0,1],[0,0,1]]');
  check('cd groups: conditions within the critical difference share a group', JSON.stringify(F.cdGroups([1.75, 2.85, 4, 1.4], 1.4832)) === '[[3,0,1],[1,2]]');
  // New with src/blog/discoveries/friedman-nemenyi-resolution-nine-datasets-seventeen-methods.md:
  // the design limits of a 17-methods-on-9-datasets comparison (Tynchenko et al. 2026, MAKE 8(8): 224, CC BY 4.0).
  // Everything here is pinned to a closed form, not to a decimal we printed.
  const absNear = (a, b, tol) => Math.abs(a - b) <= tol;
  check('W and chi-square are the same quantity: chi2 = W x n x (k - 1)', absNear(f.chi2, f.W * f.n * (f.k - 1), 1e-9));
  // A 9 x 17 table in which each method beats the next on every dataset, with no tied absolute differences,
  // so the exact Wilcoxon test applies.
  const perfect = Array.from({ length: 9 }, (_, i) => Array.from({ length: 17 }, (_, j) => 90 - j * 3 + i * 0.37 - j * i * 0.011));
  const fp = F.friedman(perfect);
  check('perfect agreement over 9 datasets and 17 methods gives W = 1 and chi2 = n(k-1) = 144',
    absNear(fp.W, 1, 1e-9) && absNear(fp.chi2, 144, 1e-9) && JSON.stringify(fp.meanRanks) === JSON.stringify(Array.from({ length: 17 }, (_, j) => 17 - j)));
  const wx = F.pairwiseWilcoxon(perfect, 'holm');
  check('the smallest two-sided exact Wilcoxon p on 9 paired datasets is 2 / 2^9',
    absNear(Math.min(...wx.map((r) => r.p)), 2 / 512, 1e-12) && wx.length === 136);
  check('so the smallest Holm-adjusted p over 136 pairs is 136 x 2 / 2^9 = 17/32, and nothing can be significant',
    absNear(Math.min(...wx.map((r) => r.padj)), 17 / 32, 1e-12) && wx.every((r) => r.padj > 0.5));
  check('Nemenyi, on the same table, does flag pairs (36 of 136 below 0.05)',
    F.nemenyi(fp).filter((r) => r.p < 0.05).length === 36);
  check('the critical difference scales as 1/sqrt(n): CD(17, 9) / CD(17, 18) = sqrt(2)',
    absNear(F.criticalDifference(17, 9) / F.criticalDifference(17, 18), Math.SQRT2, 1e-12));
  check('and it is more than half the 16-unit rank span at 17 methods and 9 datasets',
    F.criticalDifference(17, 9) > 8 && F.criticalDifference(17, 9) < 8.5);
  // With 5 methods the same perfect pattern clears 0.05, because the family is 10 pairs rather than 136.
  const five = Array.from({ length: 9 }, (_, i) => Array.from({ length: 5 }, (_, j) => [90, 87, 84, 81, 78][j] + (i + 1) * 0.07 * (j + 1) + i * 0.013 * j * j));
  const w5 = F.pairwiseWilcoxon(five, 'holm');
  check('5 methods, 9 datasets: smallest Holm p is 10 x 2/2^9 = 0.0390625 and all 10 pairs are significant',
    absNear(Math.min(...w5.map((r) => r.padj)), 10 * 2 / 512, 1e-12) && w5.every((r) => r.padj < 0.05));
  check('but Nemenyi cannot separate neighbours there: CD(5, 9) is above the 1-unit gap',
    F.criticalDifference(5, 9) > 2 && F.nemenyi(F.friedman(five)).filter((r) => Math.abs(r.diff) === 1).every((r) => r.p > 0.5));
};
