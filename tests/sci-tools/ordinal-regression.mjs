// Ordinal regression: the proportional-odds model, its thresholds and Brant's test.
// Added 2026-12-08 with src/blog/discoveries/vr-robotic-surgery-survey-ordinal-model-recovered-cross-tabs.md,
// which rebuilds two cross-tabulations from the running text of Szydlak R et al. (2026), Educ. Sci. 16(12): 2084
// (doi:10.3390/educsci16122084, CC BY 4.0): 303 medical students, a five-level curricular-support item
// (8 / 16 / 36 / 137 / 106) and a three-level "could use it longer" item (66 / 68 / 169).
import { ordinalFit, ordPredict, ordProbs, brantTest } from '../../src/lib/sci/ordinal-regression.ts';
import { readTable, design, logit } from '../../src/lib/sci/regression.ts';

export default async (check, h) => {
  // ---- ordProbs inverts the cumulative logits exactly (an identity, not a fit) ----
  const SUP = [8, 16, 36, 137, 106], N = SUP.reduce((a, b) => a + b, 0);
  check('ordinal-regression: the five printed counts sum to 303', N === 303);
  let c = 0;
  const theta = SUP.slice(0, 4).map((k) => { c += k / N; return Math.log(c / (1 - c)); });
  const back = ordProbs(theta, 0, 'logit');
  SUP.forEach((k, i) => h.rel(`ordinal-regression: ordProbs returns count ${k} from the cumulative logits`, back[i] * N, k, 1e-10));
  h.near('ordinal-regression: ordProbs sums to exactly 1', back.reduce((a, b) => a + b, 0), 1, 1e-12);
  h.rel('ordinal-regression: the first threshold is log(8/295)', theta[0], Math.log(8 / 295), 1e-12);
  h.rel('ordinal-regression: the last threshold is log(197/106)', theta[3], Math.log(197 / 106), 1e-12);
  check('ordinal-regression: the thresholds increase', theta.every((v, i) => i === 0 || v > theta[i - 1]));

  // ---- the recovered three-by-two table ----
  const SUPP = [40, 56, 147], OTHER = [26, 12, 22];           // disagree / no opinion / agree
  check('ordinal-regression: the recovered rows sum to 243 and 60', SUPP.reduce((a, b) => a + b, 0) === 243 && OTHER.reduce((a, b) => a + b, 0) === 60);
  const y = [], X = [];
  SUPP.forEach((n, k) => { for (let i = 0; i < n; i++) { y.push(k); X.push([1]); } });
  OTHER.forEach((n, k) => { for (let i = 0; i < n; i++) { y.push(k); X.push([0]); } });
  const fit = ordinalFit(X, y, ['Disagree', 'No opinion', 'Agree'], ['Supports integration'], 'logit');
  check('ordinal-regression: the fit converges on 303 rows', fit.converged && fit.n === 303);
  h.near('ordinal-regression: the proportional-odds slope is 1.1497', fit.coefs[0].est, 1.1497, 5e-4);
  h.rel('ordinal-regression: the odds ratio is exp of the slope', fit.coefs[0].or, Math.exp(fit.coefs[0].est), 1e-12);
  h.rel('ordinal-regression: the interval is symmetric on the log scale', Math.log(fit.coefs[0].orHi) - fit.coefs[0].est, fit.coefs[0].est - Math.log(fit.coefs[0].orLo), 1e-10);
  check('ordinal-regression: the two thresholds increase', fit.thresholds[1].est > fit.thresholds[0].est);

  // predicted probabilities are a proper distribution in both groups
  const pS = ordPredict(fit, [1]), pO = ordPredict(fit, [0]);
  h.near('ordinal-regression: predicted shares sum to 1 for supporters', pS.reduce((a, b) => a + b, 0), 1, 1e-12);
  h.near('ordinal-regression: predicted shares sum to 1 for the others', pO.reduce((a, b) => a + b, 0), 1, 1e-12);
  check('ordinal-regression: supporters are predicted to agree more often', pS[2] > pO[2] && pS[0] < pO[0]);

  // ---- Brant's test: the separate cumulative logits, and the slope between them ----
  const brant = brantTest(X, y, 3, ['Supports integration']);
  check('ordinal-regression: Brant returns an overall row plus one per predictor', !!brant && brant.rows.length === 2);
  const cuts = brant.betas.map((b) => b[0]);
  h.near('ordinal-regression: cut 1 log odds ratio is 1.3561', cuts[0], 1.3561, 5e-4);
  h.near('ordinal-regression: cut 2 log odds ratio is 0.9726', cuts[1], 0.9726, 5e-4);
  h.rel('ordinal-regression: cut 1 is the 2x2 log odds ratio above "disagree"', cuts[0], Math.log((203 * 26) / (40 * 34)), 1e-8);
  h.rel('ordinal-regression: cut 2 is the 2x2 log odds ratio at "agree"', cuts[1], Math.log((147 * 38) / (96 * 22)), 1e-8);
  check('ordinal-regression: the proportional-odds slope lies between the two cut points', fit.coefs[0].est < Math.max(...cuts) && fit.coefs[0].est > Math.min(...cuts));
  h.near('ordinal-regression: Brant chi-squared is 2.1316', brant.rows[0].chi2, 2.1316, 5e-4);
  check('ordinal-regression: Brant has K-2 = 1 degree of freedom', brant.rows[0].df === 1);
  check('ordinal-regression: Brant does not reject proportional odds here', brant.rows[0].p > 0.05);
  h.rel('ordinal-regression: with one predictor the overall and per-predictor Brant rows agree', brant.rows[1].chi2, brant.rows[0].chi2, 1e-12);

  // ---- the same cut point as a logistic regression, with the Woolf standard error ----
  const woolf = (a, b, d, e) => Math.sqrt(1 / a + 1 / b + 1 / d + 1 / e);
  const csv = (rows) => ['y,x', ...rows.flatMap(([x, one, zero]) => [...Array(one).fill(`1,${x}`), ...Array(zero).fill(`0,${x}`)])].join('\n');
  const cut1 = logit(design(readTable(csv([[1, 203, 40], [0, 34, 26]])), { kind: 'logistic', y: 'y', xs: ['x'], intercept: true }));
  h.rel('ordinal-regression: the cut-1 logistic slope is the 2x2 log odds ratio', cut1.coefs[1].est, Math.log((203 * 26) / (40 * 34)), 1e-8);
  h.rel('ordinal-regression: its standard error is the Woolf formula', cut1.coefs[1].se, woolf(203, 40, 34, 26), 1e-8);

  // ---- the per-point crude odds ratio of the recovered table (the Regression workbench route) ----
  const scored = logit(design(readTable(csv([[1, SUPP[0], OTHER[0]], [2, SUPP[1], OTHER[1]], [3, SUPP[2], OTHER[2]]])), { kind: 'logistic', y: 'y', xs: ['x'], intercept: true }));
  h.near('ordinal-regression: the crude per-point odds ratio is 2.0676', Math.exp(scored.coefs[1].est), 2.0676, 5e-4);

  // ---- the guard rails the tool puts up instead of guessing ----
  const refuses = (f) => { try { f(); return false; } catch { return true; } };
  check('ordinal-regression: a two-category outcome is refused with a message', refuses(() => ordinalFit(X, y.map((k) => (k > 1 ? 1 : 0)), ['No', 'Yes'], ['Supports integration'], 'logit')));
  check('ordinal-regression: a constant predictor is refused', refuses(() => ordinalFit(X.map(() => [1]), y, ['Disagree', 'No opinion', 'Agree'], ['Constant'], 'logit')));
  check('ordinal-regression: an empty outcome category is refused', refuses(() => ordinalFit(X, y.map((k) => (k === 1 ? 0 : k)), ['Disagree', 'No opinion', 'Agree'], ['Supports integration'], 'logit')));
};
