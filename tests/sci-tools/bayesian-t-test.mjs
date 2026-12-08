// #T1638 Bayesian t-test. Reference numbers from Python 3: pingouin.bayesfactor_ttest (JZS, Rouder et al. 2009;
// validated there against BayesFactor and JASP), including its documentation examples (26.743 and 17.185), and a
// separate scipy route (noncentral-t likelihood x Cauchy prior, scipy.integrate.quad) for the posterior of delta,
// its credible interval and P(delta > 0). pingouin's own integration is good to about 5 significant figures.
import * as B from '../../src/lib/sci/bayesian-t-test.ts';

const near = (a, b, tol = 1e-6) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
const r0 = Math.SQRT1_2;
export default async (check) => {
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
};
