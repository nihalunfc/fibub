// #T1607 Benford's law. Reference values are closed forms, not printed decimals: the first-digit share of
// d is log10(1 + 1/d), so digit 1 is exactly log10 2 and digit 9 exactly log10(10/9); the nine of them sum
// to 1; the second-digit and first-two-digit tables sum to 1 as well and nest inside the first-digit table.
// Chi-square critical values 15.507 (5 %) and 20.090 (1 %) on 8 degrees of freedom are standard tables.
// Pearson's chi-square on counts is n times a function of the shares alone, so for a published chi-square X
// printed beside a one-sample Kolmogorov-Smirnov D, the sample size obeys n <= X/(4 D^2):
// 2D <= sum|p - e| <= sqrt(X/n) by Cauchy-Schwarz with sum e = 1.
// Published pairs: Ivanova, Feckova Skrabulakova, Jandera, Sarosiova and Skovranek (2025), ISPRS
// International Journal of Geo-Information 14(11), 450, doi:10.3390/ijgi14110450 (CC BY 4.0 per Crossref).
// Added with /blog/discoveries/benford-road-length-chi-square-implies-small-samples/.
import { benford1, benford2, benford12, expected, labels, lead, fit, chiSquareP, MAD_BANDS, CHI_CRIT } from '../../src/lib/sci/benford-law.ts';

export default async (check, h) => {
  // ---- closed forms for the three tables
  h.near('benford-law: the first digit 1 has share log10 2', benford1(1), Math.log10(2), 1e-15);
  h.near('benford-law: the first digit 9 has share log10(10/9)', benford1(9), Math.log10(10 / 9), 1e-15);
  const e1 = expected(1);
  h.near('benford-law: the nine first-digit shares sum to 1', e1.reduce((a, b) => a + b, 0), 1, 1e-14);
  h.near('benford-law: the ten second-digit shares sum to 1', expected(2).reduce((a, b) => a + b, 0), 1, 1e-13);
  h.near('benford-law: the ninety first-two-digit shares sum to 1', expected(12).reduce((a, b) => a + b, 0), 1, 1e-13);
  check('benford-law: the three tables have 9, 10 and 90 entries with matching labels', e1.length === 9 && expected(2).length === 10 && expected(12).length === 90 && labels(1)[0] === '1' && labels(12)[0] === '10');
  // The first-digit share of d is the sum of the ten first-two-digit shares that begin with d.
  let worstNest = 0;
  for (let d = 1; d <= 9; d++) { let s = 0; for (let k = 0; k < 10; k++) s += benford12(10 * d + k); worstNest = Math.max(worstNest, Math.abs(s - benford1(d))); }
  check(`benford-law: each first-digit share is the sum of its ten first-two-digit shares (worst ${worstNest.toExponential(1)})`, worstNest < 1e-15);
  h.near('benford-law: the second digit 0 has share 0.11968', benford2(0), 0.11967927, 1e-7);
  // Leading digit from a base-10 logarithm, including the wrap at a whole number of decades.
  check('benford-law: lead() reads the leading digit off a logarithm', lead(Math.log10(3.7), 1) === 3 && lead(Math.log10(0.00042), 1) === 4 && lead(Math.log10(9.999), 1) === 9 && lead(Math.log10(1000), 1) === 1);

  // ---- chi-square tail against the standard table, 8 degrees of freedom
  h.near('benford-law: chi-square 15.507 on 8 df has p = 0.05', chiSquareP(CHI_CRIT[8][0], 8), 0.05, 2e-5);
  h.near('benford-law: chi-square 20.090 on 8 df has p = 0.01', chiSquareP(CHI_CRIT[8][1], 8), 0.01, 2e-5);
  check('benford-law: the stored critical values are 15.507 and 20.090', CHI_CRIT[8][0] === 15.507 && CHI_CRIT[8][1] === 20.090);

  // ---- a fixed set of shares: the chi-square is proportional to n, the MAD is not
  // Numbers spread log-uniformly over 1.9868 decades (the worked example in the article).
  const DEC = 1.98682, N = 400000, cnt = new Array(9).fill(0);
  for (let i = 0; i < N; i++) cnt[lead((DEC * (i + 0.5)) / N, 1) - 1]++;
  const P = cnt.map((v) => v / N);
  const sample = (n) => { const logs = []; let left = n; for (let d = 1; d <= 9; d++) { const k = d === 9 ? left : Math.round(n * P[d - 1]); left -= k; for (let i = 0; i < k; i++) logs.push(Math.log10(d + 0.5)); } return Float64Array.from(logs); };
  const f5 = fit(sample(5000), 1), f20 = fit(sample(20000), 1), f100 = fit(sample(100000), 1);
  check('benford-law: fit() reports 8 degrees of freedom for the first digit', f5.df === 8 && f20.df === 8);
  h.rel('benford-law: the chi-square quadruples when the sample size quadruples', f20.chi2 / f5.chi2, 4, 0.02);
  h.rel('benford-law: and multiplies by 20 when the sample size does', f100.chi2 / f5.chi2, 20, 0.02);
  h.near('benford-law: the MAD of the same shares does not move with n', f100.mad - f5.mad, 0, 1e-5);
  check('benford-law: that distribution is close conformity by MAD at every sample size', f5.mad < MAD_BANDS[1][0] && f20.mad < MAD_BANDS[1][0] && f100.mad < MAD_BANDS[1][0]);
  check('benford-law: while its p-value falls from above 0.5 to below 0.0001', f5.p > 0.5 && f100.p < 1e-4);
  // The inequality the audit rests on, verified on this distribution.
  const sumAbs = P.reduce((s, v, i) => s + Math.abs(v - e1[i]), 0);
  const chiProp = P.reduce((s, v, i) => s + (v - e1[i]) ** 2 / e1[i], 0);
  let c = 0, D = 0; for (let i = 0; i < 9; i++) { c += P[i] - e1[i]; D = Math.max(D, Math.abs(c)); }
  check('benford-law: 2D <= sum|p - e| <= sqrt(chi-square on proportions)', 2 * D <= sumAbs + 1e-12 && sumAbs <= Math.sqrt(chiProp) + 1e-12);

  // ---- the published pairs: the sample-size ceiling and the MAD window
  const ROWS = [['Belgium', 0.0449, 0.0074, 205], ['Poland', 0.0511, 0.0097, 136], ['Austria', 0.0918, 0.0112, 183],
    ['Cyprus', 0.0927, 0.0071, 460], ['Netherlands', 0.0952, 0.0082, 354], ['Portugal', 1.1101, 0.0319, 273], ['Malta', 1.5100, 0.0333, 340]];
  for (const [name, chi2, Dv, ceil] of ROWS) h.rel(`benford-law: ${name}'s printed pair caps the sample size at ${ceil}`, chi2 / (4 * Dv * Dv), ceil, 0.005);
  check('benford-law: every published pair satisfies chi-square/100 >= 4 D^2, so the percentage reading is self-consistent', ROWS.every(([, chi2, Dv]) => chi2 / 100 >= 4 * Dv * Dv));
  // MAD windows under the percentage reading, and the verdicts they force.
  const win = (chi2, Dv) => [(2 * Dv) / 9, Math.sqrt(chi2 / 100) / 9];
  const closeOnes = ROWS.filter(([, chi2, Dv]) => win(chi2, Dv)[1] < MAD_BANDS[1][0]).map(([n]) => n);
  check(`benford-law: five of the seven countries are close conformity whatever their sample size (${closeOnes.join(', ')})`, closeOnes.length === 5 && !closeOnes.includes('Portugal') && !closeOnes.includes('Malta'));
  const beyond = ROWS.filter(([, chi2, Dv]) => win(chi2, Dv)[0] > MAD_BANDS[1][0]).map(([n]) => n);
  check('benford-law: Portugal and Malta are outside the close band whatever their sample size', beyond.length === 2 && beyond.includes('Portugal') && beyond.includes('Malta'));
  h.near('benford-law: Malta’s MAD window reaches into the acceptable-to-marginal range', win(1.5100, 0.0333)[1], 0.013648, 1e-5);
  // The paper's own p column is the right tail of its own chi-square column.
  h.near('benford-law: p for Malta’s 1.5100 on 8 df is 0.9925', chiSquareP(1.5100, 8), 0.99254, 1e-4);
  h.near('benford-law: p for Portugal’s 1.1101 on 8 df is 0.9975', chiSquareP(1.1101, 8), 0.99746, 1e-4);
};
