// #T1346 ANCOVA calculator, checked against statsmodels 0.15: anova_lm Type III (Sum coding) and Type I (covariates first),
// OLS coefficients, predictions at the covariate means (the adjusted means, as emmeans), pairwise differences with the
// Tukey p-value from scipy.stats.studentized_range (sqrt(2)|t|, k, df) and the equal-slopes F from comparing the
// additive model with the group x covariate model. Data set 1: 18 rows, 3 methods, 1 covariate (typed by hand);
// data set 2: 27 rows, 3 unequal groups, 2 covariates (numpy seed 11).
import { ancova, adjustedPairs, slopesVerdict } from '../../src/lib/sci/ancova-calculator.ts';
import { anova as hypAnova } from '../../src/lib/sci/hyptest.ts';
const D1 = [["A", 12, 20], ["A", 15, 24], ["A", 9, 17], ["A", 14, 22], ["A", 11, 19], ["A", 17, 27], ["B", 13, 24], ["B", 10, 19], ["B", 16, 29], ["B", 12, 22], ["B", 18, 32], ["B", 8, 16], ["C", 14, 22], ["C", 11, 17], ["C", 9, 14], ["C", 16, 26], ["C", 12, 19], ["C", 15, 24]];
const D2 = [["ctl", 50.3, 12.7, 32.36], ["ctl", 45.9, 9.4, 30.62], ["ctl", 54.6, 9.9, 36.91], ["ctl", 35.2, 13.1, 21.69], ["ctl", 55.4, 9.7, 35.3], ["ctl", 53.7, 11.6, 32.52], ["ctl", 48.8, 11.4, 28.98], ["ctl", 37.9, 10.8, 24.65], ["ctl", 34.6, 8.4, 26.28], ["low", 40.5, 7.0, 34.92], ["low", 57.2, 9.5, 38.71], ["low", 53.1, 11.4, 35.27], ["low", 54.4, 12.1, 35.27], ["low", 43.5, 10.7, 32.41], ["low", 58.8, 7.4, 42.2], ["low", 43.3, 6.5, 37.1], ["high", 54.2, 8.5, 45.67], ["high", 56.6, 11.3, 41.54], ["high", 57.6, 7.3, 47.27], ["high", 54.8, 6.5, 46.29], ["high", 48.0, 11.6, 35.2], ["high", 49.9, 10.7, 36.36], ["high", 54.8, 9.8, 42.62], ["high", 45.8, 12.2, 35.47], ["high", 48.6, 11.3, 39.26], ["high", 64.3, 6.9, 51.64], ["high", 53.7, 9.8, 39.08]];
const R1 = {"a3": {"C(method, Sum)": [35.61259325, 2.0, 36.78090915, 2.671116616e-06], "pretest": [341.389016, 1.0, 705.1774239, 2.23821938e-13], "Residual": [6.777650648, 14.0, null, null]}, "a1": {"C(method)": [34.33333333, 35.4596815, 3.310161287e-06], "pretest": [341.389016, 705.1774239, 2.23821938e-13], "Residual": [6.777650648, null, null]}, "params": [1.598398169, 2.421815408, -0.9115179252, 1.530892449], "mse": 0.4841179035, "dfe": 14.0, "adj": [[21.32990084, 0.2841255843], [23.75171625, 0.2840714256], [20.41838291, 0.2840714256]], "pairs": [[-2.421815408, 0.4018270187, -6.027009871, 8.659174535e-05, 9.321726207e-05], [0.9115179252, 0.4018270187, 2.268433637, 0.0939641563, 0.118949993], [3.333333333, 0.4017121289, 8.297816007, 2.525621755e-06, 2.677798238e-06]], "slopeF": 19.96524188, "slopeP": 0.0001522485856, "r2": 0.9822806519};
const R2 = {"a3": {"C(grp, Sum)": [188.2073654, 2.0, 47.6748002, 1.005429731e-08], "x1": [306.834603, 1.0, 155.448522, 1.900482366e-11], "x2": [134.1042648, 1.0, 67.93989189, 3.582555519e-08], "Residual": [43.42505917, 22.0, null, null]}, "params": [19.13694902, 2.749608208, 6.794019767, 0.5174103559, -1.220332097], "adj": [[33.02253797, 0.5067408307], [35.77214617, 0.5405542503], [39.81655773, 0.4450915697]], "pairs": [[-2.749608208, 0.7544921613, -3.644316467, 0.003924251413, 0.004290416253], [-6.794019767, 0.7094381863, -9.576619779, 7.755120435e-09, 7.909619048e-09], [-4.04441156, 0.6976552976, -5.797148783, 2.262873791e-05, 2.351324735e-05]], "slopeF": 1.047403384, "slopeP": 0.4105385683, "r2": 0.9653969806};
const near = (a, b, tol = 1e-6) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
export default async (check, h) => {
  const f1 = ancova(D1.map((r) => r[0]), D1.map((r) => r[2]), [D1.map((r) => r[1])], ['pretest'], 'III', 'method');
  const a = R1.a3['C(method, Sum)'], c = R1.a3.pretest;
  check('ancova: group row SS, F, p match statsmodels anova_lm (Type III)', near(f1.rows[0].ss, a[0]) && near(f1.rows[0].F, a[2]) && near(f1.rows[0].p, a[3], 1e-4) && f1.rows[0].df === 2);
  check('ancova: covariate row and error SS match', near(f1.rows[1].ss, c[0]) && near(f1.rows[1].F, c[2]) && near(f1.error.ss, R1.a3.Residual[0]) && f1.error.df === 14);
  check('ancova: adjusted means and SE match predictions at the covariate mean', f1.adjusted.every((m, i) => near(m.adj, R1.adj[i][0]) && near(m.se, R1.adj[i][1])));
  check('ancova: equal-slopes F matches the nested-model comparison', near(f1.slopeAll.F, R1.slopeF) && near(f1.slopeAll.p, R1.slopeP, 1e-4));
  const pt = adjustedPairs(f1, 'tukey'), pb = adjustedPairs(f1, 'bonferroni');
  check('ancova: pairwise differences, SE and Tukey p-values match', pt.every((p, i) => near(p.diff, R1.pairs[i][0]) && near(p.se, R1.pairs[i][1]) && near(p.t, R1.pairs[i][2]) && near(p.p, R1.pairs[i][3], 1e-4)));
  check('ancova: Bonferroni p is three times the unadjusted p (capped at 1)', pb.every((p, i) => near(p.p, R1.pairs[i][4], 1e-6)));
  const f1s = ancova(D1.map((r) => r[0]), D1.map((r) => r[2]), [D1.map((r) => r[1])], ['pretest'], 'I', 'method');
    check('ancova: sequential Type I (covariate first) matches nested OLS explained sums of squares (pretest alone, then method)', near(f1s.rows[1].ss, 340.109756097561) && near(f1s.rows[0].ss, 35.612593254079));
  const f2 = ancova(D2.map((r) => r[0]), D2.map((r) => r[3]), [D2.map((r) => r[1]), D2.map((r) => r[2])], ['x1', 'x2'], 'III', 'grp');
  const keys = ['C(grp, Sum)', 'x1', 'x2'];
  check('ancova: two covariates, unequal groups: all three Type III rows match', f2.rows.length === 3 && keys.every((k, i) => near(f2.rows[i].ss, R2.a3[k][0]) && near(f2.rows[i].F, R2.a3[k][2])));
  check('ancova: two covariates: coefficients, adjusted means and slope test match', near(f2.slopes[0], R2.params[3]) && near(f2.slopes[1], R2.params[4]) && f2.adjusted.every((m, i) => near(m.adj, R2.adj[i][0]) && near(m.se, R2.adj[i][1])) && near(f2.slopeAll.F, R2.slopeF) && f2.slopeAll.df1 === 4);
  check('ancova: two covariates: Tukey pairs match', adjustedPairs(f2, 'tukey').every((p, i) => near(p.diff, R2.pairs[i][0]) && near(p.p, R2.pairs[i][3], 1e-4)));
  check('ancova: R-squared matches', near(f2.r2, R2.r2) && near(f1.r2, R1.r2));
  check('ancova: slope verdict says parallel for data 2 only when p is large', slopesVerdict(f2).ok === (R2.slopeP >= 0.05));
  let msg = ''; try { ancova(['a', 'a', 'b'], [1, 2, 3], [[1, 2, 3]], ['x']); } catch (e) { msg = e.message; }
  check('ancova: a group with one row gives a friendly message', msg.includes('at least 2 rows'));
  msg = ''; try { ancova(['a', 'a', 'a', 'a'], [1, 2, 3, 4], [[1, 2, 3, 4]], ['x']); } catch (e) { msg = e.message; }
  check('ancova: a single group gives a friendly message', msg.includes('at least 2 different groups'));

  // ---- added 2026-12-08 with the Frontiers in Education 11:1747651 audit (doi:10.3389/feduc.2026.1747651) ----
  // A deterministic group of n rows with exactly the given means, SDs and within-group correlation.
  const basis = (n) => {
    const ctr = (v) => { const m = v.reduce((s, x) => s + x, 0) / v.length; return v.map((x) => x - m); };
    const dp = (u, v) => u.reduce((s, x, i) => s + x * v[i], 0);
    const sdv = (v) => Math.sqrt(dp(v, v) / (v.length - 1));
    const z = ctr(Array.from({ length: n }, (_, i) => Math.cos(((i + 0.5) * Math.PI) / n)));
    let w = ctr(Array.from({ length: n }, (_, i) => Math.sin((2 * (i + 0.5) * Math.PI) / n)));
    w = w.map((x, i) => x - (dp(w, z) / dp(z, z)) * z[i]);
    return [z.map((x) => x / sdv(z)), w.map((x) => x / sdv(w))];
  };
  const ARMS = [{ name: 'Experimental', n: 183, xm: 12.77, xs: 3.58, ym: 22.26, ys: 5.35 }, { name: 'Control', n: 199, xm: 13.38, xs: 4.02, ym: 12.99, ys: 4.54 }];
  const buildArms = (r) => { const g = [], x = [], y = [];
    for (const q of ARMS) { const [z, w] = basis(q.n);
      for (let i = 0; i < q.n; i++) { g.push(q.name); x.push(q.xm + q.xs * z[i]); y.push(q.ym + q.ys * (r * z[i] + Math.sqrt(1 - r * r) * w[i])); } }
    return { g, x, y }; };
  // degrees of freedom: a one-covariate ANCOVA on two groups has error df = n - 3, never n - 2
  const d0 = buildArms(0), fa0 = ancova(d0.g, d0.y, [d0.x], ['pretest'], 'III', 'Group');
  check('ancova: two groups and one covariate leave n - 3 error degrees of freedom (382 rows -> 379)', fa0.error.df === 379 && fa0.rows[0].df === 1 && fa0.rows[1].df === 1);
  // a covariate with zero within-group correlation reproduces the plain one-way ANOVA
  const ys = ARMS.map((q) => { const [z] = basis(q.n); return z.map((v) => q.ym + q.ys * v); });
  const aovF = hypAnova(ys);
  h.near('ancova: at zero within-group correlation the fitted slope is exactly zero', fa0.coef[fa0.coef.length - 1].est, 0, 1e-12);
  h.rel('ancova: and the error sum of squares is then the one-way ANOVA within-group sum of squares', fa0.error.ss, aovF.ssw, 1e-10);
  h.rel('ancova: but the group F is 332.070, below the ANOVA 335.081, because the covariate means differ between groups', fa0.rows[0].F, 332.07001, 1e-6);
  h.rel('ancova: the between-group sum of squares from the published means is 8192.1948', aovF.ssb, 8192.194814921419, 1e-10);
  // the correlation recovered from the published F reproduces both printed cells
  const far = (() => { const d = buildArms(0.5512710562247); return ancova(d.g, d.y, [d.x], ['pretest'], 'III', 'Group'); })();
  h.rel('ancova: a within-group correlation of 0.55127 reproduces the printed F of 518.114', far.rows[0].F, 518.114, 1e-5);
  h.rel('ancova: and the printed partial eta-squared of .577', far.rows[0].peta2, 0.57749, 1e-4);
  // the adjusted mean identity: raw mean minus the pooled slope times the covariate gap
  const slope = far.coef[far.coef.length - 1].est ?? far.beta[far.beta.length - 1];
  const gx = far.covMeans[0];
  check('ancova: each adjusted mean is the raw mean minus the pooled slope times the covariate gap', far.adjusted.every((m, i) => {
    const want = m.raw - slope * (ARMS[i].xm - gx);
    return Math.abs(m.adj - want) < 1e-9 * Math.max(1, Math.abs(want));
  }));
};
