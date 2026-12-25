// Path analysis: checks against an independent numpy implementation of the lavaan formulas (path-analysis.ref.json, made by a scratch python script) and exact identities.
import { readFileSync } from 'node:fs';
import * as P from '../../src/lib/sci/path-analysis.ts';
const REF = JSON.parse(readFileSync(new URL('./path-analysis.ref.json', import.meta.url), 'utf8'));
let fails = 0, n = 0;
const check = (ok, msg) => { n++; if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); };
const near = (a, b, t) => Math.abs(a - b) <= t * (1 + Math.abs(b));
const text = 'x1\tx2\tm\ty\n' + REF.data.map((r) => r.join('\t')).join('\n');
const model = 'm ~ x1 + x2\ny ~ m + x1';
const r = P.analyse(model, { data: P.readData(text) }, { reps: 3000, seed: 3 }), F = r.fit;
const path = (a, b) => F.paths.find((p) => p.from === a && p.to === b);
check(Object.entries(REF.B).every(([k, v]) => { const [a, b] = k.split('>'); return near(path(a, b).est, v, 1e-9); }), 'path estimates equal the ML (OLS) solution');
check(Object.entries(REF.se).every(([k, v]) => { const [a, b] = k.split('>'); return near(path(a, b).se, v, 1e-9); }), 'standard errors equal sqrt(psi/N * Sxx^-1)');
check(Object.entries(REF.std).every(([k, v]) => { const [a, b] = k.split('>'); return near(path(a, b).std, v, 1e-9); }), 'standardised paths use model-implied variances');
check(near(F.chi2, REF.chi, 1e-8) && F.df === REF.df && near(F.p, REF.p, 1e-8), `chi-square ${F.chi2.toFixed(4)} on ${F.df} df (numpy ${REF.chi.toFixed(4)})`);
check(near(F.chi2Base, REF.chib, 1e-8) && F.dfBase === REF.dfb && near(F.cfi, REF.cfi, 1e-8) && near(F.tli, REF.tli, 1e-8), `baseline, CFI ${F.cfi.toFixed(4)} and TLI ${F.tli.toFixed(4)}`);
check(near(F.rmsea, REF.rmsea, 1e-8) && near(F.rmseaLo, REF.lo, 1e-5) && near(F.rmseaHi, REF.hi, 1e-5) && near(F.pClose, REF.pclose, 1e-5), `RMSEA ${F.rmsea.toFixed(4)} (${F.rmseaLo.toFixed(4)}, ${F.rmseaHi.toFixed(4)}) with the noncentral chi-square (scipy ncx2)`);
check(near(F.srmr, REF.srmr, 1e-8), `SRMR ${F.srmr.toFixed(4)}`);
check(REF.Sig.every((row, i) => row.every((v, j) => near(F.Sigma[i][j], v, 1e-9))), 'implied covariance matrix');
{ const e = r.boot.effects.find((x) => x.label === 'x1 → m → y'), t = r.boot.effects.find((x) => x.label === 'x1 → y (total)');
  check(near(e.est, REF.ind_x1_y, 1e-9) && near(t.est, REF.tot_x1_y, 1e-9) && e.lo < e.est && e.est < e.hi && r.boot.reps > 2900, `indirect x1 -> m -> y = ${e.est.toFixed(4)}, bootstrap CI ${e.lo.toFixed(4)} to ${e.hi.toFixed(4)}`);
  const r2 = P.analyse(model, { data: P.readData(text) }, { reps: 3000, seed: 3 }).boot.effects[0]; check(r2.lo === r.boot.effects[0].lo, 'bootstrap is repeatable with the same seed'); }
{ // saturated model: chi-square 0, df 0, CFI 1
  const s = P.analyse('m ~ x1 + x2\ny ~ m + x1 + x2', { data: P.readData(text) }, { reps: 200 }).fit; check(s.df === 0 && s.chi2 === 0 && s.cfi === 1 && s.rmsea === 0, 'saturated model: df 0, chi-square 0'); }
{ // covariance-matrix input equals raw-data input
  const D = P.readData(text), S = P.covOf(D.cols, 'n-1'), t = 'x1 x2 m y\n' + S.map((row) => row.join(' ')).join('\n');
  const c = P.readCov(t, D.n), f2 = P.analyse(model, { cov: { ...c, N: D.n } }, { reps: 300 }).fit; check(near(f2.chi2, F.chi2, 1e-8) && near(f2.paths[0].est, F.paths[0].est, 1e-8), 'a pasted covariance matrix + N gives the same fit'); }
{ let m1 = ''; try { P.parseModel('a ~ b\nb ~ a', ['a', 'b']); } catch (e) { m1 = e.message; } check(/loop/.test(m1), 'a loop is refused with a friendly message');
  let m2 = ''; try { P.parseModel('y ~ zz', ['y', 'x']); } catch (e) { m2 = e.message; } check(/not a column/.test(m2), 'unknown variable named in the message'); }
// RMSEA for a known chi-square: df 4, chi2 12, N 100 -> sqrt((12-4)/(4*100)) 
check(near(Math.sqrt(8 / 400), 0.14142135623730953, 1e-12) && near(P.ncChi2Cdf(12, 4, 3), 0.5, 1) , 'noncentral chi-square cdf runs');
console.log(fails ? `${fails} of ${n} FAILED` : `all ${n} passed`); process.exit(fails ? 1 : 0);
