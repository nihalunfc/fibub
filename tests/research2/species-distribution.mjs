// Species distribution: checks against statsmodels (Logit), scipy L-BFGS-B (split-variable L1 MaxEnt) and numpy/scipy (AUC, TSS, BIOCLIM).
import { readFileSync } from 'node:fs';
import * as S from '../../src/lib/sci/species-distribution.ts';
const REF = JSON.parse(readFileSync(new URL('./species-distribution.ref.json', import.meta.url), 'utf8'));
let fails = 0, n = 0;
const check = (ok, msg) => { n++; if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); };
const near = (a, b, t) => Math.abs(a - b) <= t * (1 + Math.abs(b));
const P = S.readPoints(S.EXAMPLE_PRESENCE), B = S.readPoints(S.EXAMPLE_BACKGROUND);
const o = (quad) => ({ quad, prod: false, beta: 1, trueAbsence: false });
// 1. reading
check(P.vars.join() === 'temp,precip,elev' && P.X.length === 110 && B.X.length === 320 && P.lat.length === 110, 'the example tables read as 110 presences and 320 background points with columns temp, precip, elev and lat/lon');
{ const r = S.readPoints('a;b\n1,5;2\nx;3\n4;5'); check(r.X.length === 2 && r.dropped === 1 && r.X[0][0] === 1.5 && r.lat === null, 'decimal commas, semicolons and a bad row are handled (bad row dropped and counted)'); }
// 2. logistic against statsmodels
for (const q of [false, true]) {
  const m = S.fit('logistic', P.vars, P.X, B.X, o(q)), r = REF['logit_quad' + +q], e = S.evaluate(m, P.X, B.X);
  check(m.coefs.every((c, j) => near(c.value, r.coef[j], 1e-6) && near(c.se, r.se[j], 1e-5)) && near(m.info.loglik, r.llf, 1e-8) && near(m.info.aic, r.aic, 1e-8), `logistic ${q ? 'with squares' : 'linear'}: coefficients, standard errors, log-likelihood and AIC equal statsmodels Logit (AIC ${m.info.aic.toFixed(2)})`);
  check(near(e.auc, r.auc, 1e-12) && near(e.tss, r.tss, 1e-12), `logistic ${q ? 'with squares' : 'linear'}: AUC ${e.auc.toFixed(4)} and TSS ${e.tss.toFixed(3)} equal scipy and numpy`);
}
// 3. MaxEnt against L-BFGS-B
for (const q of [false, true]) {
  const m = S.fit('maxent', P.vars, P.X, B.X, o(q)), r = REF['maxent_quad' + +q], e = S.evaluate(m, P.X, B.X);
  check(m.coefs.every((c, j) => Math.abs(c.value - r.lam[j]) < 2e-4) && Math.abs(m.info.objective - r.obj) < 1e-7 && Math.abs(m.info.entropy - r.entropy) < 1e-3, `MaxEnt-style ${q ? 'with squares' : 'linear'}: L1 coefficients, objective and entropy equal an independent L-BFGS-B fit (objective ${m.info.objective.toFixed(5)})`);
  check(Math.abs(e.auc - r.auc) < 1e-3 && Math.abs(e.tss - r.tss) < 0.02, `MaxEnt-style ${q ? 'with squares' : 'linear'}: AUC ${e.auc.toFixed(4)} and TSS ${e.tss.toFixed(3)} match the reference`);
}
// 4. BIOCLIM
{ const m = S.fit('bioclim', P.vars, P.X, B.X, o(false)), e = S.evaluate(m, P.X, B.X), s = [[18, 1300, 400], [17.4, 1105, 187], [25, 900, 100]].map((x) => m.predict(x));
  check(near(e.auc, REF.bioclim.auc, 1e-12) && near(e.tss, REF.bioclim.tss, 1e-12) && s.every((v, i) => near(v, REF.bioclim.sample[i], 1e-12)), `BIOCLIM scores (${s.map((v) => v.toFixed(3)).join(', ')}) and AUC ${e.auc.toFixed(4)} equal numpy (outside the range scores 0)`); }
// 5. AUC and TSS closed forms
check(S.auc([3, 4], [1, 2]) === 1 && S.auc([1, 2], [3, 4]) === 0 && S.auc([1, 2], [1, 2]) === 0.5 && S.tss([3, 4], [1, 2]).tss === 1, 'AUC is 1 for perfect separation, 0 for reversed, 0.5 for ties; TSS is 1 for perfect separation');
// 6. cross-validation is reproducible, honest (not above training AUC by much) and sensible
{ const a = S.crossValidate('maxent', P.vars, P.X, B.X, o(true), 5, 7), b = S.crossValidate('maxent', P.vars, P.X, B.X, o(true), 5, 7), tr = S.evaluate(S.fit('maxent', P.vars, P.X, B.X, o(true)), P.X, B.X);
  check(a.folds === 5 && a.aucMean === b.aucMean && a.aucMean < tr.auc + 0.02 && a.aucMean > 0.8, `5-fold cross-validation is repeatable with the same seed: AUC ${a.aucMean.toFixed(3)} +/- ${a.aucSd.toFixed(3)} (training ${tr.auc.toFixed(3)})`); }
// 7. permutation importance puts temperature first, shares add to 1; curves and surface shapes
{ const m = S.fit('logistic', P.vars, P.X, B.X, o(false)), imp = S.permutationImportance(m, P.X, B.X, 3), all = [...P.X, ...B.X], rc = S.responseCurve(m, P.X, all, 0), sf = S.surface(m, P.X, all, 0, 1, 20);
  check(imp[0].share > 0.8 && Math.abs(imp.reduce((s, v) => s + v.share, 0) - 1) < 1e-9, `temperature carries ${(imp[0].share * 100).toFixed(0)} % of the importance and the shares add to 100 %`);
  check(rc.x.length === 60 && rc.y[0] > rc.y[59] && sf.z.length === 20 && sf.z[0].length === 20 && sf.z.flat().every((v) => v >= 0 && v <= 1), 'response curve falls with temperature as the coefficient says; the 20 x 20 surface stays between 0 and 1'); }
// 8. edge cases
{ let m = ''; try { S.fit('logistic', P.vars, P.X.slice(0, 3), B.X, o(false)); } catch (e) { m = e.message; } check(/at least 5 presence/.test(m), 'fewer than 5 presences gives a readable message');
  m = ''; try { S.readPoints('lat,lon\n1,2'); } catch (e) { m = e.message; } check(/No environmental columns/.test(m), 'a table with only lat and lon gives a readable message');
  const col = P.X.map((r) => [r[0], r[0] * 2]), bcol = B.X.map((r) => [r[0], r[0] * 2]), c = S.fit('logistic', ['a', 'b'], col, bcol, o(false)); check(c.warnings.length > 0 && c.coefs.every((k) => Number.isFinite(k.value)), 'two collinear variables give a warning and no NaN'); }
console.log(`${n - fails}/${n} checks passed`);
process.exit(fails ? 1 : 0);
