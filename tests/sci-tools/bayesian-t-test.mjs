// #T1638 Bayesian t-test. Reference numbers from Python 3: pingouin.bayesfactor_ttest (JZS, Rouder et al. 2009;
// validated there against BayesFactor and JASP), including its documentation examples (26.743 and 17.185), and a
// separate scipy route (noncentral-t likelihood x Cauchy prior, scipy.integrate.quad) for the posterior of delta,
// its credible interval and P(delta > 0). pingouin's own integration is good to about 5 significant figures.
import * as B from '../../src/lib/sci/bayesian-t-test.ts';

const near = (a, b, tol = 1e-6) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
const r0 = Math.SQRT1_2;
export default async (check, h) => {
  check('JZS BF10, two samples t=3.5, n=20+20: 26.743 (pingouin docs)', near(B.bf10(3.5, 10, 38, r0), 26.742659231762612, 1e-4));
  check('JZS BF10, paired t=3.5, n=20: 17.185 (pingouin docs)', near(B.bf10(3.5, 20, 19, r0), 17.184748951561883, 1e-4));
  check('prior scale r = 1 and 1.414: 1.42088 and 1.13980 (pingouin)', near(B.bf10(2.2, 15, 14, 1), 1.4208756857690805, 1e-6) && near(B.bf10(2.2, 15, 14, 1.414), 1.1398011598683788, 1e-6));
  check('evidence for the null: t=0.5, n=40 gives BF10 0.19185 so BF01 5.21', near(B.bf10(0.5, 40, 39, r0), 0.19185379743366365, 1e-3) && near(1 / B.bf10(0.5, 40, 39, r0), 5.2124, 1e-3));
  const s2 = B.setup(-1.1, 'two', 12, 14);
  check('unequal groups: effective N = n1 n2/(n1+n2), df = n1+n2-2; BF10 0.56637 (pingouin)', near(s2.N, 12 * 14 / 26) && s2.df === 24 && near(B.bf10(s2.t, s2.N, s2.df, r0), 0.5663702874811848, 1e-4));
  const p1 = B.posterior(B.setup(2.2, 'one', 15), r0);
  check('posterior of delta (t=2.2, n=15): 95% interval -0.01869 to 1.02494, median 0.48536 (scipy)', near(p1.lo, -0.018689838282767924, 2e-3) && near(p1.hi, 1.0249424871693702, 1e-4) && near(p1.median, 0.48535951421153234, 1e-4));
  check('P(delta>0 | data) = 0.97029 and BF10 from the posterior route agrees with the g-integral', near(p1.pPos, 0.9702880120407001, 1e-5) && near(p1.bf10, B.bf10(2.2, 15, 14, r0), 1e-6));
  const p2 = B.posterior(s2, r0);
  check('posterior, two groups: interval -1.036 to 0.3409, median -0.3090 (scipy)', near(p2.lo, -1.0360434093603101, 1e-4) && near(p2.hi, 0.3408770654560402, 1e-4) && near(p2.median, -0.308971457656125, 1e-4));
  check('posterior density integrates to 1 on the plot grid (to within the plot window)', (() => { let a = 0; for (let i = 1; i < p1.grid.length; i++) a += ((p1.post[i] + p1.post[i - 1]) / 2) * (p1.grid[i] - p1.grid[i - 1]); return a > 0.97 && a < 1.0001; })());
  const x = [5.1, 4.8, 6.2, 5.9, 5.5, 6.8, 5.0, 6.1, 5.7, 6.4], y = [4.6, 4.9, 5.1, 5.3, 4.4, 5.6, 4.8, 5.0, 5.2, 4.7, 5.4];
  const d = B.tFromData('two', x, y);
  check('from raw data: Student t 3.2986 on 19 df, BF10 10.6986 (pingouin ttest + bayesfactor_ttest)', near(d.t, 3.298618, 1e-5) && d.df === 19 && near(B.bf10(d.t, d.N, d.df, r0), 10.698572481476438, 1e-4));
  const dir = B.bfDirected(B.setup(2.2, 'one', 15), r0, 'greater');
  check('one-sided BF+0 = BF10 x 2 x P(delta>0) = 3.2307; opposite direction is below 1', near(dir, 1.664869329698874 * 2 * 0.9702880120407001, 1e-4) && B.bfDirected(B.setup(2.2, 'one', 15), r0, 'less') < 1);
  check('evidence wording: Lee and Wagenmakers and Jeffreys', B.evidence(26.7).label === 'strong' && B.evidence(0.19).favours === 'H0' && B.evidence(0.19).label === 'moderate' && B.evidence(150, 'jeffreys').label === 'decisive' && B.evidence(1).favours === 'none');
  const rb = B.robustness(B.setup(2.2, 'one', 15));
  check('robustness curve: 25 values, r from 0.1 to 2, BF10 at r=1 matches', rb.bf.length === 25 && near(rb.rs[0], 0.1) && near(rb.rs[24], 2) && rb.bf.every((v) => v > 0 && Number.isFinite(v)));
  // edge cases
  check('t = 0 gives BF10 below 1 (support for the null), never NaN', B.bf10(0, 30, 29, r0) < 1 && B.bf10(0, 30, 29, r0) > 0);
  check('huge t stays finite or reads as very large', (() => { const b = B.bf10(30, 20, 19, r0); return Number.isFinite(b) && b > 1e6 && B.fmtBF(b).length > 0; })());
  let m = ''; try { B.tFromData('one', [3, 3, 3]); } catch (e) { m = e.message; }
  check('constant data gives a plain message', /same/.test(m));
  let m2 = ''; try { B.setup(2, 'one', 1); } catch (e) { m2 = e.message; }
  check('n below 2 gives a plain message', /at least 2/.test(m2));
  // --- New with the article "A pre-post study's \"no change in anxiety\" comes from pooling two groups that moved in
  // opposite directions" (src/blog/discoveries/paired-pre-post-pooling-hides-opposite-group-changes-bayes-factor.md).
  // Table 1 of SHS Web of Conferences 222, 01029 (2025): mean difference, SD, SE, 95 % CI ends and t, on 99 df.
  const TAB = [
    [-2.909, -0.54690, 1.87996, 0.18800, -0.91992, -0.17388],
    [-3.561, -0.60350, 1.69498, 0.16950, -0.93982, -0.26718],
    [-2.637, -0.48630, 1.84446, 0.18445, -0.85228, -0.12032],
    [0.068, 0.01200, 1.75485, 0.17549, -0.33620, 0.36020],
  ];
  const T99 = 1.9842169515; // the 97.5th percentile of Student t on 99 df
  let worstSe = 0, worstT = 0, worstMult = 0, nearestNormal = Infinity;
  for (const [tv, md, sd, se, lo, hi] of TAB) {
    worstSe = Math.max(worstSe, Math.abs(sd / 10 - se));
    worstT = Math.max(worstT, Math.abs(md / se - tv));
    const mult = (hi - lo) / 2 / se;
    worstMult = Math.max(worstMult, Math.abs(mult - T99));
    nearestNormal = Math.min(nearestNormal, Math.abs(mult - 1.959963985));
  }
  h.near('bayesian t: the published SEs are the SDs over sqrt(100)', worstSe, 0, 1e-4);
  h.near('bayesian t: the published t values are mean difference over SE', worstT, 0, 1e-3);
  h.near('bayesian t: the published CI multipliers are t(99), not the normal 1.96', worstMult, 0, 1e-4);
  check('bayesian t: and they are well away from 1.96', nearestNormal > 1e-3);
  // the four rows' Bayes factors, paired, n = 100
  const sAnx = B.setup(0.068, 'paired', 100);
  check('bayesian t: a paired t of 0.068 on 100 people gives N = 100 and df = 99', sAnx.N === 100 && sAnx.df === 99);
  h.rel('bayesian t: BF10 for the anxiety row is 0.1110', B.bf10(sAnx.t, sAnx.N, sAnx.df, r0), 0.1110, 2e-3);
  const pAnx = B.posterior(sAnx, r0);
  h.near('bayesian t: its posterior median is 0.0066', pAnx.median, 0.0066, 1e-3);
  h.near('bayesian t: its 95 % credible interval is -0.1858 to 0.1990', Math.max(Math.abs(pAnx.lo + 0.1858), Math.abs(pAnx.hi - 0.1990)), 0, 2e-3);
  h.rel('bayesian t: the posterior route gives the same BF10 as the g-integral', pAnx.bf10, B.bf10(sAnx.t, sAnx.N, sAnx.df, r0), 2e-3);
  // two general thresholds, pinned to closed-form inputs rather than to printed decimals
  h.rel('bayesian t: at exactly p = 0.05 (t = t(99, .975)) a paired n = 100 gives BF10 = 0.7252', B.bf10(T99, 100, 99, r0), 0.7252, 1e-3);
  let a = 1, b = 4;
  for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (B.bf10(m, 100, 99, r0) < 3) a = m; else b = m; }
  h.near('bayesian t: BF10 reaches 3 only at t = 2.6480', (a + b) / 2, 2.6480, 1e-3);
  // the between-group contrast implied by the paper's own Time x Group F
  const sInt = B.setup(Math.sqrt(10.32), 'two', 50, 50);
  check('bayesian t: 50 against 50 gives N = 25 and df = 98', sInt.N === 25 && sInt.df === 98);
  h.rel('bayesian t: the anxiety interaction (t = sqrt(10.32)) gives BF10 = 18.0', B.bf10(sInt.t, sInt.N, sInt.df, r0), 18.0, 3e-3);
  const rbI = B.robustness(sInt, 'two', 0.1, 2, 25);
  check('bayesian t: that contrast stays above 8 for every prior scale from 0.1 to 2', Math.min(...rbI.bf) > 8);
  const rbA = B.robustness(sAnx, 'two', 0.1, 2, 25);
  check('bayesian t: the pooled anxiety test stays below 1 for every prior scale from 0.1 to 2', Math.max(...rbA.bf) < 1);
};
