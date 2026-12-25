// GLM calculator, grouped binomial data (events out of trials) and case weights: checked against statsmodels 0.15
// GLM Binomial with a two-column endog (events, trials - events), the same data expanded to 0/1 rows, and
// freq_weights. Reference values: tests/research2/glm-calculator.ref.json (made by statsmodels, not copied from a paper).
import { readFileSync } from 'node:fs';
import { fitGlm, runGlm, buildGlmDesign } from '../../src/lib/sci/glm-calculator.ts';
import { readTable } from '../../src/lib/sci/regression.ts';
const REF = JSON.parse(readFileSync(new URL('./glm-calculator.ref.json', import.meta.url), 'utf8'));
let fails = 0, n = 0;
const check = (ok, msg) => { n++; if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); };
const near = (a, b, t = 1e-6) => Math.abs(a - b) <= t * (1 + Math.abs(b));
const all = (a, b, t) => a.every((v, i) => near(v, b[i], t));
const E = REF.ex, X1 = E.dose.map((d, i) => [1, d, E.grp[i]]), nm = ['Intercept', 'dose', 'grp'];
const grouped = (X, ev, tr, link, extra = {}) => fitGlm({ X, y: ev.map((v, i) => v / tr[i]), weights: tr, trials: tr, names: X[0].length === 3 ? nm : ['Intercept', 'x'], family: 'binomial', link, ...extra });
// 1-3. three links, grouped
for (const link of ['logit', 'probit', 'cloglog']) {
  const R = REF[link], f = grouped(X1, E.died, E.n, link);
  check(all(f.coefs.map((c) => c.est), R.params, 1e-6) && all(f.coefs.map((c) => c.se), R.bse, 1e-5) && all(f.coefs.map((c) => c.p), R.pvalues, 1e-4), `grouped ${link}: coefficients, SE and p match statsmodels`);
  check(near(f.deviance, R.dev, 1e-6) && near(f.pearson, R.pearson, 1e-6) && near(f.nullDeviance, R.null_dev, 1e-6) && f.dfResid === R.df, `grouped ${link}: deviance ${f.deviance.toFixed(4)}, Pearson ${f.pearson.toFixed(4)}, null deviance, df ${f.dfResid}`);
  check(near(f.logLik, R.llf, 1e-8) && near(f.aic, R.aic, 1e-8) && near(f.bic, R.bic_llf, 1e-8), `grouped ${link}: log-likelihood ${f.logLik.toFixed(4)}, AIC and BIC match (binomial coefficient included)`);
  check(all(f.devResid, R.devres, 1e-6) && all(f.pearsonResid, R.pres, 1e-6) && all(f.mu, R.mu, 1e-6), `grouped ${link}: deviance residuals, Pearson residuals and fitted proportions match`);
  check(f.grouped && near(f.gof.p, R.gof_p, 1e-6) && near(f.overdispersion.ratio, R.pearson / R.df, 1e-8), `grouped ${link}: goodness-of-fit p ${f.gof.p.toPrecision(4)} (deviance on ${f.dfResid} df)`);
}
// 4. the expanded 0/1 form gives the same coefficients but a different deviance and df
{ const R = REF.logit, f = grouped(X1, E.died, E.n, 'logit');
  const X = [], y = [];
  E.died.forEach((e, i) => { for (let k = 0; k < E.n[i]; k++) { X.push(X1[i]); y.push(k < e ? 1 : 0); } });
  const z = fitGlm({ X, y, names: nm, family: 'binomial', link: 'logit' });
  check(all(z.coefs.map((c) => c.est), f.coefs.map((c) => c.est), 1e-6) && all(z.coefs.map((c) => c.se), f.coefs.map((c) => c.se), 1e-5), 'expanded 0/1 form: same coefficients and SE as the grouped form');
  check(near(z.deviance, R.exp.dev, 1e-6) && z.dfResid === R.exp.df && Math.abs(z.deviance - f.deviance) > 100 && f.dfResid === 7, `expanded form: deviance ${z.deviance.toFixed(3)} on ${z.dfResid} df differs from grouped ${f.deviance.toFixed(3)} on ${f.dfResid} df, as statsmodels`);
  const lg = (m) => { let a = 0; for (let i = 2; i <= m; i++) a += Math.log(i); return a; };
  const lchoose = E.died.reduce((a, e, i) => a + lg(E.n[i]) - lg(e) - lg(E.n[i] - e), 0);
  check(near(f.logLik - z.logLik, lchoose, 1e-8), `log-likelihoods differ only by the binomial coefficients (${lchoose.toFixed(4)}); the 0/1 form has none`); }
// 5. non-integer dispersion: unequal trials, overdispersed counts, quasi-binomial
{ const M = REF.mess, X = M.x.map((v) => [1, v]), f = grouped(X, M.ev, M.tr, 'logit'), q = grouped(X, M.ev, M.tr, 'logit', { estimateDispersion: true }), R = REF.mess_logit, Q = REF.mess_quasi;
  check(all(f.coefs.map((c) => c.est), R.params, 1e-6) && near(f.deviance, R.dev, 1e-6) && near(f.pearson, R.pearson, 1e-6) && f.dfResid === 10, `unequal trials: deviance ${f.deviance.toFixed(3)}, Pearson ${f.pearson.toFixed(3)} on 10 df match`);
  check(Math.abs(Q.scale - Math.round(Q.scale)) > 0.05 && near(q.dispersion, Q.scale, 1e-8) && all(q.coefs.map((c) => c.se), Q.bse, 1e-6) && all(q.coefs.map((c) => c.p), [0.8480538993553557, 0.00010191859197104743], 1e-4) && q.useT, `quasi-binomial: dispersion ${q.dispersion.toFixed(4)} (not a whole number), SE match scale = Pearson chi-square / df, p from t on 10 df (scipy)`);
  const bad = grouped(X, M.ev, M.tr.map(() => 400), 'logit');
  check(/Pearson chi-square \/ df = 1\.24/.test(f.overdispersion.text) && f.gof.p < 0.3 && !f.overdispersion.flag, 'moderate overdispersion (1.24) is reported without a false alarm');
  check(/trustworthy only when/.test(f.gof.text) && bad.gof.p >= 0 && bad.overdispersion.text.length > 0, 'goodness-of-fit text states its limits'); }
// 6. case weights on 0/1 rows equal freq_weights
{ const R = REF.freq, f = fitGlm({ X: R.y.map((_, i) => [1, i]), y: R.y, weights: R.w, trials: R.y.map(() => 1), names: ['Intercept', 'x'], family: 'binomial', link: 'logit' });
  check(all(f.coefs.map((c) => c.est), R.params, 1e-6) && all(f.coefs.map((c) => c.se), R.bse, 1e-5) && near(f.deviance, R.dev, 1e-6) && near(f.nullDeviance, R.null_dev, 1e-6), 'case weights: coefficients, SE, deviance and null deviance match freq_weights');
  check(near(f.logLik, R.llf, 1e-8) && near(f.aic, R.aic, 1e-8) && !f.grouped && f.gof === undefined, 'case weights on 0/1 rows: log-likelihood and AIC match, and no grouped goodness-of-fit is claimed'); }
// 7. unweighted 0/1 rows are unchanged (statsmodels reference, expanded form)
{ const f = fitGlm({ X: [[1, 0], [1, 1], [1, 2], [1, 3], [1, 4], [1, 5]], y: [0, 0, 1, 0, 1, 1], names: ['Intercept', 'x'], family: 'binomial', link: 'logit' });
  check(!f.grouped && f.gof === undefined && /0\/1 outcomes/.test(f.overdispersion.text), '0/1 rows keep the old behaviour and text'); }
// 8. table route: events and trials columns, label check, errors
{ const t = readTable('dose,group,died,n\n' + E.dose.map((d, i) => `${d},${E.grp[i] ? 'B' : 'A'},${E.died[i]},${E.n[i]}`).join('\n'));
  const spec = { y: 'died', xs: ['dose', 'group'], categorical: [], reference: {}, family: 'binomial', link: 'logit', trials: 'n' };
  const { fit, design } = runGlm(t, spec);
  check(near(fit.deviance, REF.logit.dev, 1e-6) && design.grouped && fit.n === 10 && design.notes.some((s) => /grouped convention/.test(s)), 'table route: events and trials columns give the statsmodels deviance and explain the convention');
  const bad = (rows, s = spec) => { try { runGlm(readTable('dose,died,n\n' + rows), { ...s, xs: ['dose'] }); return ''; } catch (e) { return e.message; } };
  check(/whole numbers/.test(bad('1,5,3\n2,1,4\n3,2,6\n4,3,5')) && /whole numbers/.test(bad('1,1,0\n2,1,4\n3,2,6\n4,3,5')), 'events above trials, or zero trials, give a friendly message');
  check(/trials column/.test(bad('1,1,4\n2,1,4\n3,2,6\n4,3,5', { ...spec, trials: 'died' })), 'trials column cannot be the response');
  check(runGlm(readTable('dose,died,n\n1,1,4\n2,2,4\n3,3,5\n4,4,5\n5,2,3'), { ...spec, xs: ['dose'] }).fit.dfResid === 3, 'rows count, not trials, set the residual df'); }
console.log(`${n - fails}/${n} checks passed`);
process.exit(fails ? 1 : 0);
