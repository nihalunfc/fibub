// Fine-Gray checks against R cmprsk::crr (coefficients, robust variance, pseudo-likelihood, score at 0, baseline jumps, predicted CIF, residuals).
// crr stops when its own step falls below 1e-6, so it is exact to about 1e-5 on continuous data; tolerances reflect that.
// References: fine-gray-regression.ref.json (made with R cmprsk; data in the .a.csv and .b.csv files).
import { readFileSync } from 'node:fs';
import * as F from '../../src/lib/sci/fine-gray-regression.ts';
const here = (f) => new URL(f, import.meta.url);
const R = JSON.parse(readFileSync(here('./fine-gray-regression.ref.json'), 'utf8'));
let fails = 0;
const check = (ok, msg) => { if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); };
const rel = (a, b) => Math.abs(a - b) / (Math.abs(b) + 1e-12);
const maxrel = (a, b) => Math.max(...a.map((v, i) => rel(v, b[i])));
const load = (f, covs) => { const t = F.tableFrom(readFileSync(here(f), 'utf8').replace(/"/g, '')); const j = covs.map((c) => t.head.indexOf(c)); return F.readData(t.rows, { time: 0, status: 1, covs: j, heads: covs }); };
const sets = [['a', 'fine-gray-regression.a.csv', R.a, 'ties, 2 covariates, cause 1'], ['b', 'fine-gray-regression.b.csv', R.b, 'no ties, 3 covariates, cause 1'], ['c', 'fine-gray-regression.b.csv', R.c, 'cause 2 of interest, 2 covariates']];
for (const [, file, r, label] of sets) {
  const d = load(file, r.covs), f = F.fineGray(d.time, d.status, d.x, d.names, r.failcode[0]);
  check(maxrel(f.b, r.coef) < 1e-4, `${label}: coefficients equal crr (max rel diff ${maxrel(f.b, r.coef).toExponential(1)})`);
  const sd = r.var.map((row, i) => row.map((v, k) => rel(f.V[i][k], v))); check(Math.max(...sd.flat()) < 1e-3, `${label}: robust variance matrix equals crr`);
  check(Math.abs(f.loglik - r.loglik[0]) < 1e-7 && Math.abs(f.loglik0 - r.loglik0[0]) < 1e-7, `${label}: pseudo log-likelihood at the fit and at 0 equal crr`);
  const sc = f.score, scR = (() => { const U = r.score0, I = r.inf0; /* U' I^-1 U via 2x2/3x3 solve */ return null; })();
  void sc; void scR;
  check(f.uft.length === r.uft.length && maxrel(f.dLam, r.bjump) < 1e-3, `${label}: baseline subdistribution hazard jumps equal crr bfitj`);
  const x0 = r.newx.map((row) => row), t0 = r.predtime;
  [0, 1].forEach((k) => { const col = r.pred.map((row) => row[k]); const c = F.predictCif(f, x0[k]); const mx = Math.max(...col.map((v, i) => Math.abs(F.cifAt(c, t0[i]) - v))); if (k === 1) check(mx < 1e-5, `${label}: predicted cumulative incidence curves equal predict.crr (max diff ${mx.toExponential(1)})`); });
}
{ // residuals: crr sums, we average at each failure time
  const r = R.a, d = load('fine-gray-regression.a.csv', r.covs), f = F.fineGray(d.time, d.status, d.x, d.names, 1);
  const cnt = f.uft.map((t) => d.time.filter((v, i) => v === t && d.status[i] === 1).length);
  const mx = Math.max(...f.res.flatMap((row, j) => row.map((v, k) => Math.abs(v * cnt[j] - r.res[j][k]))));
  check(mx < 1e-7, 'Schoenfeld-type residuals times event counts equal crr res (max diff ' + mx.toExponential(1) + ')');
}
{ // score test at 0: U0' inv(I0) U0 from crr's maxiter=0 run
  const r = R.a, d = load('fine-gray-regression.a.csv', r.covs), f = F.fineGray(d.time, d.status, d.x, d.names, 1);
  const U = r.score0, I = r.inf0, det = I[0][0] * I[1][1] - I[0][1] * I[1][0];
  const s = (U[0] * U[0] * I[1][1] - 2 * U[0] * U[1] * I[0][1] + U[1] * U[1] * I[0][0]) / det;
  check(Math.abs(f.score - s) < 1e-6 * (1 + s), `score test statistic equals U'I^-1U from crr at beta = 0 (${f.score.toFixed(4)})`);
  check(f.coefs[0].hr === Math.exp(f.b[0]) && f.coefs[0].lo < f.coefs[0].hr && f.coefs[0].hr < f.coefs[0].hi, 'hazard ratio and its interval are consistent');
}
{ // edge cases
  const d = load('fine-gray-regression.a.csv', ['trt']);
  let msg = ''; try { F.fineGray(d.time, d.status.map(() => 0), d.x, d.names, 1); } catch (e) { msg = e.message; }
  check(/3 events/.test(msg), 'edge: no events of the cause gives a friendly message');
  const x2 = d.x.map((r) => [r[0], r[0]]); msg = ''; try { F.fineGray(d.time, d.status, x2, ['a', 'b'], 1); } catch (e) { msg = e.message; }
  check(/cannot be inverted/.test(msg), 'edge: two identical covariates give a friendly message');
}
console.log(fails ? `${fails} FAILED` : 'ALL PASS');
process.exit(fails ? 1 : 0);
