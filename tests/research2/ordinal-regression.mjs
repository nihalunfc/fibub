// Ordinal and multinomial regression checks: statsmodels OrderedModel (logit, probit) and MNLogit, R MASS::polr (values quoted
// in the comments), and an independent numpy implementation of the Brant test (ordinal-regression.ref.json).
import { readFileSync } from 'node:fs';
import * as O from '../../src/lib/sci/ordinal-regression.ts';
const REF = JSON.parse(readFileSync(new URL('./ordinal-regression.ref.json', import.meta.url), 'utf8'));
const rows = readFileSync(new URL('./ordinal-regression.csv', import.meta.url), 'utf8').trim().split('\n').slice(1).map((l) => l.split(','));
let fails = 0;
const check = (ok, msg) => { if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); };
const near = (a, b, t) => Math.abs(a - b) <= t * (1 + Math.abs(b));
const D = O.buildX([{ name: 'age', values: rows.map((r) => r[2]), numeric: true }, { name: 'income', values: rows.map((r) => r[3]), numeric: true }, { name: 'plan', values: rows.map((r) => r[4]), numeric: false }]);
const order = ['Poor', 'Fair', 'Good', 'Excellent'], y = rows.map((r) => order.indexOf(r[0]));
check(D.names.join() === 'age,income,plan[Premium],plan[Standard]', 'dummy coding: text predictor against its first level');
for (const link of ['logit', 'probit']) {
  const f = O.ordinalFit(D.X, y, order, D.names, link), R = REF['ord_' + link];
  check(f.beta.every((b, i) => near(b, R.beta[i], 2e-3)) && f.theta.every((t, i) => near(t, R.theta[i], 2e-3)), `${link}: coefficients and thresholds equal statsmodels OrderedModel`);
  const se = [...f.coefs.map((c) => c.se), ...f.thresholds.map((c) => c.se)];
  check(se.every((s, i) => near(s, R.se[i], 5e-3)), `${link}: standard errors equal statsmodels (numerical Hessian)`);
  check(near(f.ll, R.ll, 1e-6) && near(f.aic, R.aic, 1e-6) && near(f.bic, R.bic, 1e-6) && near(f.llNull, R.llnull, 1e-9), `${link}: log-likelihood ${f.ll.toFixed(3)}, AIC, BIC and null log-likelihood`);
  const mean = D.names.map((_, j) => D.X.reduce((s, r) => s + r[j], 0) / D.X.length), pr = O.ordPredict(f, mean);
  check(pr.every((p, i) => near(p, R.probs_mean[i], 2e-3)) && near(pr.reduce((a, b) => a + b, 0), 1, 1e-12), `${link}: predicted category probabilities at the means sum to 1 and match`);
}
{ const f = O.ordinalFit(D.X, y, order, D.names, 'logit'); // R MASS::polr: age 0.01248629, income 0.03035803, planPremium 1.65520373, SE income 0.008319082, zeta Fair|Good 2.60230383 (SE 0.641893818)
  check(near(f.beta[1], 0.03035803, 1e-5) && near(f.beta[2], 1.65520373, 1e-5) && near(f.coefs[1].se, 0.008319082, 1e-4) && near(f.thresholds[1].est, 2.60230383, 1e-5) && near(f.thresholds[1].se, 0.641893818, 1e-4), 'logit: matches R MASS::polr output (estimates, SE, thresholds)');
  check(near(f.lr, 2 * (f.ll - f.llNull), 1e-12) && f.lrDf === 4 && f.lrP < 1e-6 && near(f.coefs[2].or, Math.exp(1.65520373), 1e-5), 'likelihood-ratio test against thresholds-only, df = 4, odds ratio = exp(beta)');
  const B = O.brantTest(D.X, y, 4, D.names), r = REF.brant;
  check(B && near(B.rows[0].chi2, r.all[0], 1e-6) && B.rows[0].df === r.all[1] && near(B.rows[0].p, r.all[2], 1e-5) && B.rows.slice(1).every((x, i) => near(x.chi2, Object.values(r)[i + 1][0], 1e-6)), `Brant test: overall chi-square ${B.rows[0].chi2.toFixed(3)} on 8 df and each predictor equal the numpy implementation`);
  check(f.classif.counts.flat().reduce((a, b) => a + b, 0) === 240 && f.classif.accuracy > 0.3, 'classification table adds up to N'); }
{ const names = REF.mn.cols, mord = ['Bike', 'Bus', 'Car'], ym = rows.map((r) => mord.indexOf(r[1])), f = O.multinomialFit(D.X, ym, mord, D.names, 0);
  const P = REF.mn.params, ok = f.B.every((row, a) => row.every((b, u) => near(b, P[u][a], 1e-4))), okse = f.coefs.every((cs, a) => cs.every((c, u) => near(c.se, REF.mn.bse[u][a], 1e-4)));
  check(ok && okse, 'multinomial: coefficients and standard errors equal statsmodels MNLogit'); void names;
  check(near(f.ll, REF.mn.ll, 1e-8) && near(f.llNull, REF.mn.llnull, 1e-8) && near(f.aic, REF.mn.aic, 1e-8) && near(f.bic, REF.mn.bic, 1e-8), `multinomial: log-likelihood ${f.ll.toFixed(3)}, null, AIC and BIC`);
  const pr = O.mnPredict(f, D.X[0]); check(near(pr.reduce((a, b) => a + b, 0), 1, 1e-12), 'multinomial probabilities sum to 1');
  const g = O.multinomialFit(D.X, ym, mord, D.names, 2); check(near(g.ll, f.ll, 1e-9), 'changing the reference category leaves the likelihood unchanged'); }
{ let msg = ''; try { O.ordinalFit(D.X, y.map((v) => (v === 3 ? 2 : v)).map((v) => (v === 2 ? 0 : v)), order, D.names); } catch (e) { msg = e.message; } check(/No rows have the category/.test(msg), 'edge case: an unused category gives a friendly message'); }
{ let msg = ''; try { O.ordinalFit(D.X.map((r) => [r[2], r[2]]), y, order, ['a', 'b']); } catch (e) { msg = e.message; } check(/exactly related|nearly a copy/.test(msg), 'edge case: duplicate predictors give a friendly message'); }
{ let msg = ''; const sx = rows.map((r, i) => [y[i] >= 2 ? 1 : 0]); try { O.ordinalFit(sx, y, order, ['x']); } catch (e) { msg = e.message; } check(/perfectly separated|diverged/.test(msg), 'edge case: perfect separation is detected'); }
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
