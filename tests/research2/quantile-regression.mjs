// Quantile regression checks: exact LP solutions (scipy linprog/HiGHS), statsmodels QuantReg standard errors, pseudo-R1,
// bandwidth and sparsity, plus an R quantreg anova.rq joint slope test for scale (quantile-regression.ref.json).
import { readFileSync } from 'node:fs';
import * as Q from '../../src/lib/sci/quantile-regression.ts';
const REF = JSON.parse(readFileSync(new URL('./quantile-regression.ref.json', import.meta.url), 'utf8'));
const rows = readFileSync(new URL('./quantile-regression.csv', import.meta.url), 'utf8').trim().split('\n').slice(1).map((l) => l.split(','));
let fails = 0;
const check = (ok, msg) => { if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); };
const near = (a, b, t) => Math.abs(a - b) <= t * (1 + Math.abs(b));
const D = Q.buildX([{ name: 'age', values: rows.map((r) => r[1]), numeric: true }, { name: 'educ', values: rows.map((r) => r[2]), numeric: true }, { name: 'sex', values: rows.map((r) => r[3]), numeric: false }], rows.length);
const y = rows.map((r) => +r[0]), n = y.length;
check(D.names.join() === 'Intercept,age,educ,sex[M]', 'design: intercept, numbers, text predictor against its first level');
const fits = {};
for (const [t, R] of Object.entries(REF.taus)) {
  const tau = +t, f = Q.fitAt(D.X, y, tau); fits[t] = f;
  check(f.beta.every((b, j) => near(b, R.lp_beta[j], 1e-7)) && near(f.loss, R.lp_obj, 1e-9), `tau ${t}: coefficients and loss equal the exact linear-programming solution (${f.beta.map((b) => b.toFixed(3)).join(', ')})`);
}
{ const R = REF.taus['0.25'], f = fits['0.25'], se = Q.covariance(D.X, f, 'kernel').map((r, i) => Math.sqrt(r[i]));
  check(se.every((s, j) => near(s, R.se_robust[j], 0.05)), 'robust kernel standard errors agree with statsmodels QuantReg within 5 % (tau 0.25; they differ only in how the zero residuals at the fitted vertex are signed)');
  const si = Q.covariance(D.X, f, 'iid').map((r, i) => Math.sqrt(r[i])); check(si.every((s, j) => near(s, R.se_iid[j], 1e-4)), 'iid standard errors equal statsmodels (tau 0.25)');
  check(near(f.pseudoR1, R.prsq, 1e-6) && near(f.bandwidth, R.bw, 1e-6) && near(f.sparsity, R.sparsity, 1e-4), `pseudo-R1 ${f.pseudoR1.toFixed(4)}, kernel bandwidth and sparsity equal statsmodels`);
  const ct = Q.coefTable(f, Q.covariance(D.X, f, 'kernel'), D.names, n, 0.95); check(ct.every((c, j) => near(c.t, R.t_robust[j], 0.05) && Math.abs(c.p - R.p_robust[j]) < 0.01), 't statistics and p values agree with statsmodels'); }
for (const t of ['0.1', '0.9']) { const R = REF.taus[t], se = Q.covariance(D.X, fits[t], 'kernel').map((r, i) => Math.sqrt(r[i])); check(se.every((s, j) => near(s, R.se_robust[j], 0.1)) && near(fits[t].pseudoR1, R.prsq, 1e-6), `tau ${t}: robust SE (within 10 %) and pseudo-R1 (exact) agree with statsmodels`); }
{ const taus = [0.25, 0.5, 0.75], fs = taus.map((t) => fits[String(t)] ?? Q.fitAt(D.X, y, t)), V = Q.jointCov(D.X, fs, 'kernel'), tests = Q.equalityTests(fs.map((f) => f.beta), V, D.names);
  // R quantreg anova.rq (nid sparsity): F = 8.017 on 6 df, p = 2.5e-8; our Wald chi-square is about 6 F
  check(tests[0].df === 6 && tests[0].chi2 / 6 > 4 && tests[0].chi2 / 6 < 16 && tests[0].p < 1e-4, `Wald equality of slopes across tau 0.25, 0.5, 0.75: chi-square ${tests[0].chi2.toFixed(1)} on 6 df (R anova.rq F = 8.0)`);
  const V0 = Q.jointCov(D.X, fs, 'kernel'); const diag = fs.map((f, k) => Q.covariance(D.X, f, 'kernel')); check(diag.every((C, k) => C.every((r, i) => near(V0[k * 4 + i][k * 4 + i], r[i], 1e-9))), 'joint covariance diagonal blocks equal the single-quantile covariances'); }
{ // homoscedastic simulated data: equality should not be rejected
  const R = (s) => { let a = s; return () => { a = (a * 1664525 + 1013904223) % 4294967296; return a / 4294967296; }; }, u = R(9), nn = 300, xs = Array.from({ length: nn }, () => u() * 10);
  const yy = xs.map((x) => 2 + 1.5 * x + (u() + u() + u() - 1.5) * 4), X = xs.map((x) => [1, x]), taus = [0.25, 0.5, 0.75], fs = taus.map((t) => Q.fitAt(X, yy, t));
  const t = Q.equalityTests(fs.map((f) => f.beta), Q.jointCov(X, fs, 'kernel'), ['Intercept', 'x']);
  check(t[0].p > 0.01, `equal slopes are not rejected for homoscedastic data (p = ${t[0].p.toFixed(2)})`); }
{ const taus = [0.5], b1 = Q.makeBoot(D.X, y, taus, 120, 4), b2 = Q.makeBoot(D.X, y, taus, 120, 4); b1.run(60); b1.run(100); b2.run(500);
  check(b1.done === 120 && b2.done === 120 && b1.draws[0][5][1] === b2.draws[0][5][1], 'bootstrap is repeatable with the same seed and can run in chunks');
  const s = b1.summary(0, 0.95), k = Q.covariance(D.X, fits['0.5'], 'kernel').map((r, i) => Math.sqrt(r[i]));
  check(s.se.every((v, j) => v > 0.5 * k[j] && v < 2 * k[j]) && s.lo.every((l, j) => l < fits['0.5'].beta[j] && fits['0.5'].beta[j] < s.hi[j]), 'bootstrap SE is the same size as the kernel SE and the percentile interval covers the estimate'); }
{ let msg = ''; try { Q.buildX([{ name: 'c', values: ['a', 'a', 'a'], numeric: false }], 3); } catch (e) { msg = e.message; } check(/only one value/.test(msg), 'edge case: a text predictor with one value gives a friendly message'); }
{ const f = Q.fitAt([[1, 0], [1, 1], [1, 2], [1, 3], [1, 4]], [1, 3, 2, 5, 4], 0.5); check(Number.isFinite(f.beta[0]) && Number.isFinite(f.loss), 'edge case: a tiny data set (5 rows) still fits'); }
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
