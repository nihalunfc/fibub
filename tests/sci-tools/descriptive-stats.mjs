// #T1294 Descriptive statistics. Reference numbers for the 20 fill times (mean, SD, quartile types 6 and 7, G1, G2,
// geometric mean, Anderson-Darling A²) come from an independent numpy calculation (no scipy here); 95 % CI uses
// t(0.975, 19) = 2.093024. Shapiro-Wilk is the same Royston code that hypothesis-tests checks against scipy.
// D'Agostino-Pearson follows scipy.stats.normaltest's formulas (D'Agostino 1970, Anscombe-Glynn 1983); the
// Anderson-Darling p-value uses D'Agostino and Stephens' formulas as R nortest::ad.test.
import * as D from '../../src/lib/sci/descriptive-stats.ts';

export default async (check, h) => {
  const near = (a, b, t = 1e-9) => Math.abs(a - b) <= t;
  const x = [12.1, 11.8, 12.6, 13.0, 11.5, 12.2, 12.4, 14.9, 11.9, 12.0, 12.7, 12.3, 11.7, 15.6, 12.5, 12.2, 12.9, 11.6, 12.8, 13.4];
  const s = D.describe(x, 0, 7), s6 = D.describe(x, 0, 6);
  check('desc: mean, SD, SEM, CI', near(s.mean, 12.605) && near(s.sd, 1.0374437207310143) && near(s.sem, 1.0374437207310143 / Math.sqrt(20)) && near(s.ciLo, 12.605 - 2.093024054 * s.sem, 1e-6));
  check('desc: quartiles type 7 (Excel INC) and type 6 (Excel EXC)', near(s.q1, 11.975) && near(s.q3, 12.825) && near(s6.q1, 11.925) && near(s6.q3, 12.875) && near(s.median, 12.35));
  check('desc: Excel/SPSS skewness and kurtosis', near(s.skew, 1.8358035817281464, 1e-9) && near(s.kurt, 3.491910235261431, 1e-9));
  check('desc: geometric mean, CV, mode', near(s.gmean, 12.56757065574537, 1e-9) && near(s.cv, 100 * 1.0374437207310143 / 12.605, 1e-9) && s.mode.values[0] === 12.2 && s.mode.count === 2);
  const ad = D.andersonDarling(x);
  check('desc: Anderson-Darling A² = 1.28635 and A²* = 1.34183', near(ad.A2, 1.2863535734063305, 1e-9) && near(ad.A2star, 1.3418275712594787, 1e-9) && near(ad.p, Math.exp(1.2937 - 5.709 * ad.A2star + 0.0186 * ad.A2star ** 2), 1e-12));
  const dp = D.dagostinoPearson(x);
  check('desc: K² = Zs² + Zk², p = exp(-K²/2), right-skewed data rejected', near(dp.K2, dp.Zs ** 2 + dp.Zk ** 2) && near(dp.p, Math.exp(-dp.K2 / 2), 1e-12) && dp.p < 0.001 && dp.Zs > 3);
  const sym = D.dagostinoPearson([-2, -1.5, -1, -0.5, -0.2, 0, 0.1, 0.4, 0.8, 1.2, 1.4, 2.1]);
  check('desc: symmetric data give skew Z near 0', Math.abs(sym.Zs) < 0.5 && sym.p > 0.3);
  check('desc: Shapiro-Wilk rejects the skewed sample', s.normality[0].p < 0.01 && s.normality[0].value < 0.85);
  const e = D.describe([5], 0);
  check('desc: n = 1 gives no SD and no NaN crash, tests say how many values they need', Number.isNaN(e.sd) && e.mean === 5 && e.normality.every((r) => r.p === null && /at least/.test(r.note)));
  check('desc: geometric mean blank when a value is not positive', Number.isNaN(D.describe([1, 0, 2]).gmean));
  const c = D.readColumns('a\tb\n1\t2\n3\t\n5\tx\nNA\t4');
  check('desc: columns, missing and text cells are counted', c.header && c.columns[0].values.join() === '1,3,5' && c.columns[0].missing === 1 && c.columns[1].values.join() === '2,4' && c.columns[1].missing === 1 && c.columns[1].text === 1);

  // ---- New with /blog/discoveries/esg-composite-score-cannot-be-a-weighted-mean-of-its-own-pillars/
  // Popoviciu's inequality, variance <= (mean - min)(max - mean), bounds the POPULATION variance of any
  // bounded sample. Pinned to closed forms, never to a printed decimal.
  const popCeil = (m, mn, mx) => (m - mn) * (mx - m);
  const popVar = (v) => { const m = v.reduce((a, b) => a + b, 0) / v.length; return v.reduce((s, q) => s + (q - m) ** 2, 0) / v.length; };
  const half = [0, 0, 0, 1, 1, 1];
  h.near('desc: Popoviciu is tight for a two-point sample, both exactly 1/4', popVar(half), popCeil(0.5, 0, 1), 1e-15);
  h.near('desc: Popoviciu ceiling of a symmetric sample is exactly (range/2) squared', popCeil(1, 0, 2), 1, 1e-15);
  const three = [0, 1, 2], d3 = D.describe(three);
  // Sample SD = sqrt(n/(n-1)) x population SD, so the sample ceiling is sqrt(3/2) here.
  h.near('desc: 0,1,2 has sample SD 1 against a sample Popoviciu ceiling of sqrt(3/2)', d3.sd, 1, 1e-15);
  h.near('desc: and sqrt(3/2) is that ceiling', Math.sqrt(popCeil(1, 0, 2) * (3 / 2)), Math.sqrt(1.5), 1e-15);
  // The twelve rows of Table 1 of Fu (2024), doi:10.1051/shsconf/202418102002 (CC BY 4.0): every row passes.
  const T1 = [[2.107, -71.505, 1614.194, 21.171], [46.241, 0, 2698.939, 43.58], [5.993, 1.9, 9.75, 0.819], [1.721, 0, 10, 2.048],
    [4.021, 0, 10, 1.852], [6.406, 0, 10, 1.019], [22.694, 19.477, 28.577, 1.134], [0.477, -1.616, 3.972, 0.357],
    [0.699, -15824.416, 1104.102, 176.004], [0.43, 0.008, 1.545, 0.213], [0.046, 0, 0.52, 0.048], [11.873, 1, 33, 8.552]];
  const nobs = 248208, rat = T1.map(([m, mn, mx, sd]) => (Math.sqrt(popCeil(m, mn, mx)) * Math.sqrt(nobs / (nobs - 1))) / sd);
  check('desc: all 12 rows of the ESG paper Table 1 satisfy Popoviciu', rat.every((v) => v > 1));
  h.rel('desc: tightest ESG-paper row (firm age) has ratio 1.772257', Math.min(...rat), 1.772257, 1e-6);
  h.rel('desc: widest ESG-paper row (return on equity) has ratio 23.742085', Math.max(...rat), 23.742085, 1e-6);
  const hd = D.describe([16.27, 8.04, 4.79, 1.84, 2.65, 4.71, 3.84, 7.58, 23.74, 3.22, 3.08, 1.77]);
  h.near('desc: the rounded headroom column summarises to median 4.2750 and mean 6.7942', hd.median + hd.mean, 4.275 + 6.7942, 5e-5);
  // The three pillar means average to 4.0493, well below the printed composite mean of 5.993.
  const pm = D.describe([1.721, 4.021, 6.406]);
  h.rel('desc: the three ESG pillar means average 4.049333', pm.mean, 12.148 / 3, 1e-12);
  check('desc: and the printed composite mean 5.993 is above all but the G pillar', pm.max > 5.993 && pm.median < 5.993);
  // Two identities an audit of a published summary table rests on, from
  // src/blog/discoveries/indoor-pm-moments-reject-normality-and-one-spread-is-a-variance.md
  // (Bartolomeus et al. 2025, E3S Web of Conferences 650: 02039, CC BY 4.0).
  {
    // 1, 2, 3, 4, 5: mean exactly 3, sample SD exactly sqrt(2.5), so CV is exactly 100*sqrt(2.5)/3.
    const five = D.describe([1, 2, 3, 4, 5]);
    h.rel('desc: coefficient of variation is exactly 100 x SD / mean', five.cv, (100 * Math.sqrt(2.5)) / 3, 1e-12);
    // The wrong reading, variance over mean, is larger by exactly the SD. That factor is what hides the slip
    // when the SD is near 1 and shows it when the SD is large.
    h.rel('desc: variance over mean exceeds the true CV by exactly the SD', (100 * five.sd ** 2) / five.mean / five.cv, five.sd, 1e-12);
    // 2. The omnibus test depends only on n, G1 and G2: two differently shaped samples with the same three agree.
    const momentsOf = (x) => { const m = D.moments(x); return [x.length, m.G1, m.G2]; };
    const a = [1, 2, 3, 4, 5, 6, 7, 8, 9, 20], b = a.map((v) => 7 * v + 13);
    check('desc: a positive linear map leaves n, G1 and G2 alone', momentsOf(a).every((v, i) => Math.abs(v - momentsOf(b)[i]) < 1e-12));
    h.rel('desc: so the omnibus K squared is unchanged by a change of units', D.dagostinoPearson(b).K2, D.dagostinoPearson(a).K2, 1e-12);
    h.rel('desc: and so is its p-value', D.dagostinoPearson(b).p, D.dagostinoPearson(a).p, 1e-12);
    // A gamma shape satisfies excess kurtosis = 1.5 * skewness^2; the printed PM2.5 pair sits within 3 % of it.
    h.rel('desc: the gamma moment relation on the printed PM2.5 pair', 1.5 * 1.3 ** 2, 2.535, 1e-12);
    check('desc: the printed PM2.5 kurtosis is within 3 per cent of the gamma prediction', Math.abs(2.6 / (1.5 * 1.3 ** 2) - 1) < 0.03);
  }
};
