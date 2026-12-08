// #T1764 MANOVA: the four multivariate test statistics and their F values, pinned to closed forms.
// Sources: Hotelling's two-sample T-squared as the q = 1 case of Roy/Hotelling-Lawley; the exact Wilks F for p = 2
// (Rao's exponent is exactly 2); and the four rows of Table 2 of Ivaldi et al. (2025), Sustainability 17(16): 7420
// (doi:10.3390/su17167420, CC BY 4.0), whose degrees of freedom identify p = 6, q = 35, v = 66.
import { multivariateStats, manova } from '../../src/lib/sci/manova-calculator.ts';

export default async (check, h) => {
  // ---- q = 1: one non-zero eigenvalue, so the four statistics are one number four ways ----
  const lam1 = 7 / 3, p1 = 4, v1 = 23;
  const s1 = multivariateStats([lam1], p1, 1, v1);
  const [pi, wi, hl, ro] = s1;
  h.near('manova q=1: Pillai is exactly 1 - Wilks', pi.value, 1 - wi.value, 1e-12);
  h.near('manova q=1: Hotelling-Lawley is exactly Roy greatest root', hl.value, ro.value, 1e-12);
  h.near('manova q=1: Wilks is exactly 1/(1+lambda)', wi.value, 1 / (1 + lam1), 1e-12);
  check('manova q=1: all four F values are identical', s1.every((s) => Math.abs(s.F - pi.F) < 1e-9 * pi.F));
  // Hotelling's T-squared: F = lambda (v - p + 1)/p on p and v - p + 1 df
  h.near('manova q=1: F is the Hotelling T-squared closed form', pi.F, (lam1 * (v1 - p1 + 1)) / p1, 1e-12);
  check('manova q=1: Roy df are p and v - p + 1', ro.df1 === p1 && ro.df2 === v1 - p1 + 1);

  // ---- p = 2: Rao's exponent is exactly 2, so Wilks' F has a closed form ----
  const p2 = 2, q2 = 3, v2 = 40, L = [1.25, 0.4];
  const w2 = multivariateStats(L, p2, q2, v2)[1];
  const W = L.reduce((a, l) => a / (1 + l), 1);
  h.rel('manova p=2: Wilks value is the product of 1/(1+lambda)', w2.value, W, 1e-12);
  h.rel('manova p=2: Rao F is the exact (1-sqrt W)/sqrt W x (v-1)/q form', w2.F, ((1 - Math.sqrt(W)) / Math.sqrt(W)) * ((v2 - 1) / q2), 1e-10);
  check('manova p=2: exact Wilks df are 2q and 2(v-1)', Math.abs(w2.df1 - 2 * q2) < 1e-9 && Math.abs(w2.df2 - 2 * (v2 - 1)) < 1e-9);

  // ---- the published smart-city table: p = 6, q = 35, v = 66 ----
  const P = 6, Q = 35, V = 66;
  const eq = (n, f) => { let lo = 0, hi = 1e9; for (let i = 0; i < 300; i++) { const m = (lo + hi) / 2; f(m) < 0 ? (lo = m) : (hi = m); } return Array(n).fill((lo + hi) / 2); };
  const pillai = multivariateStats(eq(6, (x) => 6 * (x / (1 + x)) - 4.832697), P, Q, V)[0];
  const wilks = multivariateStats(Array(6).fill(Math.pow(1 / 0.000000205, 1 / 6) - 1), P, Q, V)[1];
  const roy = multivariateStats([316.3226, 0, 0, 0, 0, 0], P, Q, V)[3];
  h.rel('manova Sustainability 17:7420: Pillai 4.832697 gives F 7.8070 (paper prints 7.81)', pillai.F, 7.80700, 2e-5);
  h.rel('manova Sustainability 17:7420: Wilks 2.05e-7 gives Rao F 21.9397 (paper prints 21.94)', wilks.F, 21.93974, 2e-5);
  h.rel('manova Sustainability 17:7420: Roy 316.3226 gives F 596.4940 (paper prints 596.49)', roy.F, 596.49397, 2e-5);
  check('manova Sustainability 17:7420: Wilks df1 is pq = 210 and df2 is Rao 370.0 (as printed)', Math.abs(wilks.df1 - 210) < 1e-9 && Math.abs(wilks.df2 - 370.02) < 0.01);
  h.near('manova Sustainability 17:7420: partial eta-squared from Pillai is V/s', pillai.eta2, 4.832697 / 6, 1e-12);
  // the running text's lambda of 0.011 cannot give the printed F
  const alt = multivariateStats(Array(6).fill(Math.pow(1 / 0.011, 1 / 6) - 1), P, Q, V)[1];
  h.rel('manova Sustainability 17:7420: lambda 0.011 would give F 2.0099, not 21.94', alt.F, 2.00990, 1e-4);

  // ---- more than 12 groups is refused by manova() (a confirmed limit, not a bug) ----
  let threw = false;
  try { manova({ y: Array.from({ length: 39 }, (_, i) => [i % 7, (i * 3) % 5]), dvNames: ['a', 'b'], a: Array.from({ length: 39 }, (_, i) => 'g' + (i % 13)) }); } catch { threw = true; }
  check('manova: a grouping column with 13 levels is refused with a message', threw);
};
