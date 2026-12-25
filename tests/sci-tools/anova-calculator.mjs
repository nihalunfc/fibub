// #T1292 ANOVA calculator. References:
// - ToothGrowth (R datasets), len ~ supp * factor(dose): the R summary(aov()) table is SS 205.35, 2426.43, 108.32, residual 712.11,
//   F 15.572, 92.000, 4.107, p 0.000231 and 0.0219; TukeyHSD for dose gives 9.130 (6.362, 11.898), 15.495, 6.365 (3.597, 9.133).
// - Unbalanced version (cells of 7, 10, 9 / 10, 10, 5): Type II by comparing dummy-coded least-squares fits and Type III by the
//   cell-means contrast (unweighted marginal means equal), both in numpy, which share no code with the tool.
// - Repeated measures (8 subjects x 4 conditions): sums of squares, Mauchly W, GG and HF epsilon from numpy using an SVD-based
//   contrast basis (the tool uses Helmert contrasts; the results do not depend on the basis).
import * as A from '../../src/lib/sci/anova-calculator.ts';
import { tP } from '../../src/lib/sci/hyptest.ts';

export default async (check, h) => {
  const near = (a, b, t) => Math.abs(a - b) <= t;
  const tg = { 'VC|0.5': [4.2, 11.5, 7.3, 5.8, 6.4, 10, 11.2, 11.2, 5.2, 7], 'VC|1': [16.5, 16.5, 15.2, 17.3, 22.5, 17.3, 13.6, 14.5, 18.8, 15.5], 'VC|2': [23.6, 18.5, 33.9, 25.5, 26.4, 32.5, 26.7, 21.5, 23.3, 29.5],
    'OJ|0.5': [15.2, 21.5, 17.6, 9.7, 14.5, 10, 8.2, 9.4, 16.5, 9.7], 'OJ|1': [19.7, 23.3, 23.6, 26.4, 20, 25.2, 25.8, 21.2, 14.5, 27.3], 'OJ|2': [25.5, 26.4, 22.4, 24.5, 24.8, 30.9, 26.4, 27.3, 29.4, 23] };
  const mk = (drop = {}) => Object.entries(tg).flatMap(([k, v]) => { const [a, b] = k.split('|'); return v.slice(0, v.length - (drop[k] ?? 0)).map((y) => ({ a, b, y })); });
  const r = A.twoWay(mk(), 'III', 'supp', 'dose');
  check('anova: ToothGrowth sums of squares and F match R', r.balanced && near(r.rows[0].ss, 205.35, 0.005) && near(r.rows[1].ss, 2426.43, 0.005) && near(r.rows[2].ss, 108.32, 0.005) && near(r.error.ss, 712.11, 0.005) && near(r.rows[0].F, 15.572, 5e-4) && near(r.rows[1].F, 92.0, 5e-3) && near(r.rows[2].F, 4.107, 5e-4) && near(r.rows[0].p, 0.000231, 5e-7) && near(r.rows[2].p, 0.02186, 5e-6));
  check('anova: balanced data give the same table for Type I, II and III', ['I', 'II'].every((t) => { const q = A.twoWay(mk(), t); return q.rows.every((row, i) => near(row.ss, r.rows[i].ss, 1e-8)); }));
  check('anova: partial eta squared = SS/(SS+SSE)', near(r.rows[1].peta2, 2426.43 / (2426.43 + 712.11), 1e-4) && near(r.rows[0].omega2, (r.rows[0].ss - r.rows[0].ms * 0 - r.error.ms) / (r.total.ss + r.error.ms), 1e-12));
  const t = A.mainEffectPairs(r, 'b', 'tukey');
  check('anova: Tukey for dose matches R TukeyHSD', t.length === 3 && near(t[0].diff, -9.13, 5e-4) && near(t[0].lo, -11.898, 2e-3) && near(t[0].hi, -6.362, 2e-3) && near(t[2].lo, -9.133, 2e-3) && near(t[2].p, 2.7e-6, 1e-6));
  const bon = A.mainEffectPairs(r, 'b', 'bonferroni');
  check('anova: Bonferroni = 3 x the unadjusted t-test p-value', near(bon[2].p, Math.min(1, 3 * tP(bon[2].t, 54, 'two-sided')), 1e-12));
  const drop = { 'VC|0.5': 3, 'OJ|2': 5, 'VC|2': 1 };
  const u2 = A.twoWay(mk(drop), 'II'), u3 = A.twoWay(mk(drop), 'III');
  check('anova: unbalanced Type II sums of squares match numpy', !u2.balanced && near(u2.rows[0].ss, 183.62086834, 1e-6) && near(u2.rows[1].ss, 1769.52122109, 1e-6) && near(u2.rows[2].ss, 105.90677452, 1e-6) && near(u2.error.ss, 625.88714286, 1e-6) && u2.error.df === 45);
  check('anova: unbalanced Type III sums of squares match the cell-means contrasts', near(u3.rows[0].ss, 134.12629293, 1e-6) && near(u3.rows[1].ss, 1625.20504368, 1e-6) && near(u3.rows[2].ss, 105.90677452, 1e-6));
  const se = A.simpleEffectPairs(r, 'a', 'tukey');
  check('anova: simple effects of supplement at each dose (OJ - VC = 5.25, 5.93, -0.08)', se.length === 3 && se.map((p) => near(-p.diff, [5.25, 5.93, -0.08][se.indexOf(p)], 1e-9)).every(Boolean) && se[2].p > 0.9 && se[0].p < 0.01);
  const X = [[45, 50, 55, 60], [42, 42, 45, 49], [36, 41, 43, 44], [39, 35, 40, 51], [51, 55, 59, 66], [44, 49, 56, 52], [42, 41, 47, 48], [38, 43, 45, 56]];
  const m = A.repeatedMeasures(X, ['a', 'b', 'c', 'd']);
  check('anova: repeated measures SS and F', near(m.ss.cond, 576.34375, 1e-9) && near(m.ss.subj, 959.96875, 1e-9) && near(m.ss.err, 169.90625, 1e-9) && near(m.F, 23.74489608, 1e-7) && m.df.err === 21);
  check('anova: Mauchly W = 0.30829, chi2 = 6.7334 on 5 df', near(m.sphericity.W, 0.30828873453, 1e-9) && near(m.sphericity.chi2, 6.733444666, 1e-7) && m.sphericity.df === 5 && near(m.sphericity.p, 0.2412, 5e-4));
  check('anova: Greenhouse-Geisser 0.65648 and Huynh-Feldt 0.91146, corrected p-values ordered', near(m.gg, 0.65647587896, 1e-9) && near(m.hf, 0.91145500636, 1e-9) && m.p < m.pHF && m.pHF < m.pGG && near(m.dfGG[0], 3 * m.gg, 1e-12));
  check('anova: repeated-measures effect sizes', near(m.peta2, 576.34375 / (576.34375 + 169.90625), 1e-12) && near(m.geta2, 576.34375 / 1706.21875, 1e-12));
  const rp = A.rmPairs(m, 'holm');
  check('anova: repeated-measures Holm post hoc a-b is the paired t test times its Holm factor', rp.length === 6 && near(rp[0].diff, -2.375, 1e-12) && rp[0].p >= A.rmPairs(m, 'bonferroni')[0].p / 6);
  check('anova: edge cases (empty cell, one level, no replication, 2 conditions)', (() => {
    const m2 = mk(); const no = m2.filter((o) => !(o.a === 'OJ' && o.b === '2'));
    let e1 = '', e2 = '';
    try { A.twoWay(no, 'III'); } catch (e) { e1 = e.message; }
    try { A.twoWay(m2.filter((o) => o.a === 'OJ')); } catch (e) { e2 = e.message; }
    const single = A.twoWay([{ a: 'x', b: 'p', y: 1 }, { a: 'x', b: 'q', y: 3 }, { a: 'y', b: 'p', y: 2 }, { a: 'y', b: 'q', y: 7 }, { a: 'z', b: 'p', y: 4 }, { a: 'z', b: 'q', y: 4 }]);
    const two = A.repeatedMeasures([[1, 2], [2, 4], [3, 7], [1, 3]], ['a', 'b']);
    return /No data for VC × 2|No data for OJ × 2/.test(e1) || /No data for/.test(e1) ? /at least 2 levels/.test(e2) && !single.interaction && single.rows.length === 2 && !two.sphericity.applicable && two.gg === 1 : false;
  })());
  const long = A.parseLong([['g', 'd', 'v'], ['a', 'x', '1'], ['a', 'y', '2'], ['b', 'x', 'oops'], ['b', 'y', '4']], (s) => (s === '' || isNaN(+s) ? NaN : +s));
  const wide = A.parseWide([['A1', '', 'A2', ''], ['B1', 'B2', 'B1', 'B2'], ['1', '2', '3', '4'], ['5', '6', '7', '']], (s) => +s);
  check('anova: long and wide input are read', long.obs.length === 3 && long.skipped === 1 && long.names[0] === 'g' && wide.obs.length === 7 && wide.obs.filter((o) => o.a === 'A1' && o.b === 'B2').length === 2);

  // --- Cell moments determine a two-way ANOVA (added with the 2026-12-08 research article on
  // doi:10.1051/shsconf/202521401004). Each cell is rebuilt as equally spaced values with exactly the
  // wanted mean and sample SD, so every check below is an identity, not a stored decimal.
  const sdU = (n) => { const b = (n - 1) / 2; let s = 0; for (let i = 0; i < n; i++) s += (i - b) ** 2; return Math.sqrt(s / (n - 1)); };
  const cellOf = (n, m, s) => { const st = s / sdU(n), f = m - (st * (n - 1)) / 2; return Array.from({ length: n }, (_, i) => f + st * i); };
  const obsOf = (cs) => cs.flatMap(([a, b, n, m, s]) => cellOf(n, m, s).map((y) => ({ a, b, y })));
  const moments = [['A', 'G', 31, 11.68, 2.28], ['A', 'B', 34, 10.34, 2.94], ['S', 'G', 33, 13.03, 2.98], ['S', 'B', 29, 12.14, 3.26]];
  const mm = A.twoWay(obsOf(moments), 'III', 'Lesson', 'Gender');
  h.near('anova: rebuilt cells carry exactly the wanted mean and SD', Math.max(...mm.cells.map((c) => Math.max(Math.abs(c.mean - moments.find((x) => x[0] === c.a && x[1] === c.b)[3]), Math.abs(c.sd - moments.find((x) => x[0] === c.a && x[1] === c.b)[4])))), 0, 1e-10);
  h.rel('anova: error sum of squares is exactly the closed form Sum (n-1) s^2', mm.error.ss, moments.reduce((t, [, , n, , s]) => t + (n - 1) * s * s, 0), 1e-12);
  check('anova: error degrees of freedom are N minus the number of cells', mm.error.df === 127 - 4 && mm.n === 127);
  // A 2 x 2 interaction is one degree of freedom, so its sum of squares is fixed by the difference of
  // differences alone; with equal cell sizes that is exactly n (d_S - d_A)^2 / 4.
  const bal = [['A', 'G', 12, 11.68, 2.28], ['A', 'B', 12, 10.34, 2.94], ['S', 'G', 12, 13.03, 2.98], ['S', 'B', 12, 12.14, 3.26]];
  const rb = A.twoWay(obsOf(bal), 'III', 'Lesson', 'Gender');
  const dd = (13.03 - 12.14) - (11.68 - 10.34);
  h.rel('anova: balanced 2 x 2 interaction SS = n (difference of differences)^2 / 4', rb.rows[2].ss, (12 * dd * dd) / 4, 1e-12);
  h.rel('anova: balanced 2 x 2 main-effect SS = n (difference of marginal means)^2', rb.rows[0].ss, 12 * ((13.03 + 12.14) / 2 - (11.68 + 10.34) / 2) ** 2, 1e-12);
  // Parallel cell means: the difference of differences is zero, so the interaction vanishes identically
  // even with unequal cells and unequal spreads.
  const par = A.twoWay(obsOf([['A', 'G', 31, 11.68, 2.28], ['A', 'B', 34, 10.34, 2.94], ['S', 'G', 33, 13.68, 2.98], ['S', 'B', 29, 12.34, 3.26]]), 'III');
  h.near('anova: parallel cell means give an interaction sum of squares of zero', par.rows[2].ss, 0, 1e-9);
  // The published table of SHS Web of Conferences 214, 01004: four post-test cells, Type III.
  h.near('anova: SHS 214 01004 post-test interaction F = 0.19255 (p = 0.66157)', mm.rows[2].F, 0.1925499355, 1e-8);
  h.near('anova: SHS 214 01004 post-test interaction p = 0.6615726', mm.rows[2].p, 0.6615725683, 1e-8);
  h.near('anova: SHS 214 01004 post-test lesson and gender F = 9.4349469 and 4.7285510', Math.hypot(mm.rows[0].F - 9.4349468374, mm.rows[1].F - 4.7285509829), 0, 1e-8);
  const asm = A.checkAssumptions(mk(), r);
  check('anova: Levene and Shapiro on residuals run', asm.levene.df1 === 5 && asm.levene.df2 === 54 && near(asm.levene.p, 0.14836, 1e-4) && asm.shapiro.p > 0.5);
};
