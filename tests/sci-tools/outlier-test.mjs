// #T1293 Outlier test. Grubbs critical values are the NIST/SEMATECH handbook table (e-Handbook 1.3.5.17.1):
// n = 3: 1.1543 (two-sided 5 %), n = 8: 2.0317 one-sided and 2.1266 two-sided, n = 10: 2.1761 and 2.2900.
// Generalised ESD critical values for n = 54, alpha 0.05 are the handbook's lambda 3.158, 3.151, 3.143 (it truncates).
// The other numbers are worked by hand in the comments.
import * as O from '../../src/lib/sci/outlier-test.ts';

export default async (check, h) => {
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

  // ---- New with /blog/discoveries/seven-outlier-tests-dam-piezometers-counts-and-percentages/
  // A single pass of Grubbs can flag at most ONE point, whatever the data. That ceiling is what shows the
  // 28 Grubbs flags over 23 series in Lach (2018), doi:10.1051/e3sconf/20184500045 (CC BY 4.0), were iterated.
  const masked = [4.8, 4.9, 4.9, 5.0, 5.0, 5.0, 5.1, 5.1, 5.1, 5.1, 5.2, 5.2, 5.2, 5.3, 5.3, 7.0, 7.2];
  const one = O.grubbs(masked, 0.05, 'both', false), many = O.grubbs(masked, 0.05, 'both', true);
  check('outlier: one Grubbs pass flags at most one point, the repeated version two', one.flagged.length === 1 && many.flagged.length === 2);
  check('outlier: a single pass never exceeds one flag even for two huge values', O.grubbs([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 900, 901], 0.05, 'both', false).flagged.length <= 1);
  // The generalised ESD's first critical value IS the two-sided Grubbs value, so step one is the same test.
  const lam1 = O.generalizedEsd(Array.from({ length: 121 }, (_, i) => Math.sin(i * 1.7)), 2, 0.05).rows[0].lambda;
  h.near('outlier: ESD lambda_1 at n = 121 equals the two-sided Grubbs critical value', lam1, O.grubbsCritical(121, 0.05, 2), 1e-12);
  h.near('outlier: Grubbs two-sided 5 % at n = 121 is 3.447875', O.grubbsCritical(121, 0.05, 2), 3.447875, 5e-6);
  h.near('outlier: Grubbs one-sided 5 % at n = 121 is 3.273368', O.grubbsCritical(121, 0.05, 1), 3.273368, 5e-6);
  // Hampel's 4.5 MAD rule is exactly a modified-z cut of 4.5 x 0.6745.
  h.near('outlier: Hampel 4.5 MAD is a modified-z cut of exactly 3.03525', 4.5 * 0.6745, 3.03525, 1e-15);
  // A level shift, not outliers: 89 readings at 0 and 32 at 6. The MAD rule flags the whole block; the three
  // tests built around the mean and the quartiles flag nothing at all.
  const shift = Array.from({ length: 121 }, (_, i) => (i >= 89 ? 6 : 0) + ((i % 7) - 3) * 0.05);
  const hs = O.modifiedZ(shift, 4.5 * 0.6745), qs = O.iqrFences(shift, 1.5);
  check('outlier: a level shift of 32 of 121 readings gives the MAD rule exactly 32 flags', hs.flagged.length === 32);
  check('outlier: and Grubbs, the generalised ESD and the 1.5 IQR fences give none', O.grubbs(shift, 0.05, 'both', false).flagged.length === 0 && O.generalizedEsd(shift, 10, 0.05).flagged.length === 0 && qs.flagged.length === 0);
  check('outlier: because Q3 sits inside the shifted block, so the fences open past the data', qs.q3 > 5 && qs.hi > Math.max(...shift));
  // The quartile fences switch off exactly when the block passes a quarter of a 121-reading record, because
  // quartile type 7 puts Q3 at the 91st value: 30 shifted readings keep it out, 31 bring it in.
  const blk = (k) => O.iqrFences(Array.from({ length: 121 }, (_, i) => (i >= 121 - k ? 6 : 0) + ((i % 7) - 3) * 0.05), 1.5).flagged.length;
  check('outlier: 30 shifted readings are all flagged by the fences, 31 are not flagged at all', blk(30) === 30 && blk(31) === 0);
  // Singh and Gupta (2024), E3S Web of Conferences 596: 01005 (CC BY 4.0): ten groundwater sites, seven metals,
  // three seasons, and the heavy metal pollution index derived from them. See
  // src/blog/discoveries/groundwater-pollution-index-one-cell-uses-another-seasons-cadmium.md
  {
    const LIM = { Cd: 0.003, Cu: 1.5, Cr: 0.05, Fe: 0.3, Mn: 0.1, Zn: 5, Pb: 0.01 };
    const MS = Object.keys(LIM), SW = MS.reduce((s, m) => s + 1 / LIM[m], 0);
    // With unit weight 1/S and rating 100*M/S (ideal value zero) the index is 100*sum(M/S^2)/sum(1/S).
    const index = (c) => (100 * MS.reduce((s, m) => s + c[m] / LIM[m] / LIM[m], 0)) / SW;
    h.rel('outlier: sum of the seven unit weights', SW, 1 / 0.003 + 1 / 1.5 + 1 / 0.05 + 1 / 0.3 + 1 / 0.1 + 1 / 5 + 1 / 0.01, 1e-12);
    h.rel('outlier: cadmium moves the index by 100/(S^2 sum 1/S) points per mg/L',
      index({ Cd: 1, Cu: 0, Cr: 0, Fe: 0, Mn: 0, Zn: 0, Pb: 0 }), 100 / (0.003 * 0.003 * SW), 1e-12);
    check('outlier: and zinc moves it by less than a millionth as much',
      index({ Cd: 0, Cu: 0, Cr: 0, Fe: 0, Mn: 0, Zn: 1, Pb: 0 }) * 1e6 < index({ Cd: 1, Cu: 0, Cr: 0, Fe: 0, Mn: 0, Zn: 0, Pb: 0 }));
    // Site 3, monsoon row of Table 2, against the 101.151 printed in Table 5.
    const c3 = { Cd: 0.0024, Cu: 0.0430, Cr: 0.0393, Fe: 0.3540, Mn: 0.1153, Zn: 3.3510, Pb: 0.0130 };
    check('outlier: site 3 monsoon index is more than 9 points below the published cell', 101.151 - index(c3) > 9);
    h.near('outlier: substituting the same site winter cadmium reproduces the published cell',
      index({ ...c3, Cd: 0.0028 }), 101.151, 0.15);
    // Grubbs on the winter spread column of each metal: site 6 (index 5) for five of the seven.
    const WIN = { Cd: [0.0002, 0.0002, 0.0004, 0.0003, 0.0006, 0.0016, 0.0002, 0.0001, 0.0003, 0.0002], Cu: [0.007, 0.004, 0.006, 0.007, 0.004, 0.019, 0.006, 0.008, 0.004, 0.003], Cr: [0.003, 0.003, 0.005, 0.005, 0.003, 0.004, 0.003, 0.002, 0.004, 0.003], Fe: [0.039, 0.046, 0.005, 0.026, 0.016, 0.177, 0.043, 0.009, 0.009, 0.008], Mn: [0.004, 0.010, 0.011, 0.010, 0.004, 0.049, 0.007, 0.006, 0.004, 0.007], Zn: [0.077, 0.446, 0.177, 0.124, 0.281, 1.694, 0.205, 0.143, 0.105, 0.296], Pb: [0.002, 0.002, 0.001, 0.007, 0.003, 0.007, 0.001, 0.003, 0.002, 0.001] };
    const SUM = { Cd: [0.0004, 0.0002, 0.0004, 0.0003, 0.0007, 0.0004, 0.0003, 0.0004, 0.0004, 0.0002], Cu: [0.007, 0.004, 0.006, 0.007, 0.004, 0.008, 0.007, 0.008, 0.004, 0.003], Cr: [0.004, 0.004, 0.006, 0.006, 0.004, 0.004, 0.003, 0.003, 0.004, 0.003], Fe: [0.004, 0.051, 0.006, 0.028, 0.019, 0.048, 0.050, 0.011, 0.010, 0.012], Mn: [0.004, 0.012, 0.011, 0.011, 0.004, 0.008, 0.008, 0.006, 0.004, 0.008], Zn: [0.076, 0.501, 0.223, 0.138, 0.331, 0.341, 0.238, 0.171, 0.112, 0.319], Pb: [0.003, 0.002, 0.001, 0.007, 0.003, 0.001, 0.001, 0.004, 0.002, 0.001] };
    const atSix = (T) => MS.filter((m) => { const st = O.grubbs(T[m], 0.05, 'high').steps[0]; return st.flagged && st.index === 5; });
    check('outlier: Grubbs flags site 6 in five of the seven winter spread columns', atSix(WIN).length === 5);
    check('outlier: and in none of the summer ones', atSix(SUM).length === 0);
    check('outlier: the two winter columns it misses are the coarsely rounded Cr and Pb',
      MS.filter((m) => !atSix(WIN).includes(m)).join(',') === 'Cr,Pb');
    h.rel('outlier: the manganese winter column statistic', O.grubbs(WIN.Mn, 0.05, 'high').steps[0].stat, 2.792053466647936, 1e-9);
    check('outlier: against the handbook one-sided critical value at n = 10', near(O.grubbsCritical(10, 0.05, 1), 2.1761, 5e-5));
    // The published index columns have no outlier by any of the four methods.
    const HPI = [[125.320, 86.030, 111.0166], [170.133, 126.371, 152.1675], [121.435, 101.151, 106.117], [180.683, 134.401, 158.1452], [198.214, 144.171, 167.4247], [143.412, 106.810, 122.1100], [126.190, 91.413, 107.3229], [98.897, 71.428, 85.3385], [88.141, 63.857, 74.3221], [67.931, 49.214, 58.4417]];
    for (const k of [0, 1, 2]) {
      const col = HPI.map((r) => r[k]), f = O.iqrFences(col, 1.5);
      check(`outlier: no index outlier in season ${k + 1}, by any of the four methods`,
        O.grubbs(col, 0.05, 'both').flagged.length === 0 && O.generalizedEsd(col, 3, 0.05).flagged.length === 0
        && col.every((v) => v >= f.lo && v <= f.hi) && O.modifiedZ(col, 3.5).flagged.length === 0);
    }
  }
};
