// #T1293 Outlier test. Grubbs critical values are the NIST/SEMATECH handbook table (e-Handbook 1.3.5.17.1):
// n = 3: 1.1543 (two-sided 5 %), n = 8: 2.0317 one-sided and 2.1266 two-sided, n = 10: 2.1761 and 2.2900.
// Generalised ESD critical values for n = 54, alpha 0.05 are the handbook's lambda 3.158, 3.151, 3.143 (it truncates).
// The other numbers are worked by hand in the comments.
import * as O from '../../src/lib/sci/outlier-test.ts';

export default async (check) => {
  const near = (a, b, t = 1e-9) => Math.abs(a - b) <= t;
  check('outlier: Grubbs critical values match the NIST table', near(O.grubbsCritical(3, 0.05, 2), 1.1543, 6e-5) && near(O.grubbsCritical(8, 0.05, 1), 2.0317, 6e-5) && near(O.grubbsCritical(8, 0.05, 2), 2.1266, 6e-5) && near(O.grubbsCritical(10, 0.05, 1), 2.1761, 6e-5) && near(O.grubbsCritical(10, 0.05, 2), 2.29, 6e-5));
  // 1,2,3,4,5,100: mean 19.1667, deviations squared sum 7850.83, sd 39.6254, G = 80.8333 / 39.6254 = 2.0400 > 1.887 (n = 6).
  const x = [1, 2, 3, 4, 5, 100], g = O.grubbs(x, 0.05, 'both');
  const m = 115 / 6, sd = Math.sqrt(x.reduce((s, v) => s + (v - m) ** 2, 0) / 5);
  check('outlier: Grubbs G by hand and the 100 is flagged', near(g.steps[0].stat, (100 - m) / sd, 1e-12) && near(g.steps[0].stat, 2.04, 5e-4) && near(g.steps[0].crit, 1.887, 1e-3) && g.flagged.join() === '5');
  check('outlier: Grubbs one-sided low finds nothing, high finds the 100', O.grubbs(x, 0.05, 'low').flagged.length === 0 && O.grubbs(x, 0.05, 'high').flagged.join() === '5');
  const it = O.grubbs([10, 11, 12, 11, 10, 12, 11, 10, 11, 12, 40, 45, 80], 0.05, 'both', true);
  check('outlier: iterative Grubbs removes points one by one and stops', it.flagged.length >= 1 && it.steps.length === it.flagged.length + 1 && !it.steps.at(-1).flagged);
  const x54 = Array.from({ length: 54 }, (_, i) => i + (i === 53 ? 100 : 0));
  check('outlier: generalised ESD lambda for n = 54 matches NIST', O.generalizedEsd(x54, 3).rows.map((r) => Math.floor(r.lambda * 1000) / 1000).join() === '3.158,3.151,3.143');
  const e = O.generalizedEsd([10, 11, 12, 11, 10, 12, 11, 10, 11, 12, 40, 45, 80], 4);
  check('outlier: ESD finds the three planted points, not four', e.count === 3 && e.flagged.slice().sort().join() === '10,11,12');
  // Data 1..6 and 100 (type 7): Q1 = 2.5, Q3 = 5.5, IQR 3, fences -2 and 10.
  const f = O.iqrFences([1, 2, 3, 4, 5, 6, 100], 1.5, 7);
  check('outlier: IQR fences -2 and 10 flag only 100', f.q1 === 2.5 && f.q3 === 5.5 && f.lo === -2 && f.hi === 10 && f.flagged.join() === '6');
  // 1..5 and 100: median 3.5, MAD = median(2.5,1.5,.5,.5,1.5,96.5) = 1.5, M(100) = 0.6745 x 96.5 / 1.5 = 43.39.
  const mz = O.modifiedZ(x);
  check('outlier: modified z-score by hand', near(mz.mad, 1.5) && near(mz.z[5], (0.6745 * 96.5) / 1.5, 1e-9) && mz.flagged.join() === '5');
  check('outlier: edge cases give messages', (() => { try { O.grubbs([1, 2]); return false; } catch (err) { return /at least 3/.test(err.message); } })() && (() => { try { O.modifiedZ([1, 1, 1, 1, 9]); return false; } catch (err) { return /median absolute deviation/.test(err.message); } })() && (() => { try { O.grubbs([4, 4, 4, 4]); return false; } catch (err) { return /same/.test(err.message); } })());
};
