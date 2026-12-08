// #T1587 Friedman test. Reference numbers computed with Python 3 (scipy 1.18 friedmanchisquare and wilcoxon,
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
};
