// Bayesian t-test: the one-way ANOVA Bayes factor (several groups). Reference values (tests/research2/bayesian-t-test.ref.json)
// come from an independent Python/scipy implementation that works on the full N x N data covariance (not on group means),
// integrating g with scipy.integrate.quad against the Inverse-Gamma(1/2, r^2/2) density, plus scipy.stats.f_oneway for F.
// BayesFactor (R) is not installable here, so it was not used. The two-group case must equal the JZS t-test at scale sqrt(2) r.
import { readFileSync } from 'node:fs';
import * as B from '../../src/lib/sci/bayesian-t-test.ts';
const REF = JSON.parse(readFileSync(new URL('./bayesian-t-test.ref.json', import.meta.url), 'utf8'));
let fails = 0, n = 0;
const check = (ok, msg) => { n++; if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); };
const rel = (a, b, t) => Math.abs(a / b - 1) <= t;
// 1. balanced three groups, four prior scales
{ const R = REF.bal, a = B.anovaFromData(R.groups);
  check(a.balanced && rel(a.F, R.F, 1e-10) && a.dfB === 2 && a.dfW === 15, `balanced 3 x 6: F = ${a.F.toFixed(4)} on 2, 15 df (scipy f_oneway)`);
  check(Object.entries(R.bf).every(([r, v]) => rel(B.anovaBf10(a, +r), v, 1e-8)), `balanced: BF10 = ${B.anovaBf10(a, 0.5).toFixed(5)} at r = 0.5, and at 0.25, 0.707, 1 (all within 1e-8 of the reference)`);
  check(rel(B.anovaBf10Balanced(a, 0.5), R.bf['0.5'], 1e-8), 'balanced closed form (one integral over g) agrees with the reference'); }
// 2. unbalanced four groups (sizes 5, 8, 6, 9): strong evidence
{ const R = REF.unb, a = B.anovaFromData(R.groups);
  check(!a.balanced && a.N === 28 && rel(a.F, R.F, 1e-10), `unbalanced 4 groups: N = 28, F = ${a.F.toFixed(3)} (scipy)`);
  check(Object.entries(R.bf).every(([r, v]) => rel(B.anovaBf10(a, +r), v, 1e-8)), `unbalanced: BF10 = ${B.anovaBf10(a, 0.5).toFixed(2)} at r = 0.5 matches the full-covariance reference at 4 scales`); }
// 3. evidence for the null: F well below 1
{ const R = REF.nul, a = B.anovaFromData(R.groups), b = B.anovaBf10(a, 0.5);
  check(rel(b, R.bf['0.5'], 1e-8) && b < 1 / 3 && B.evidence(b).favours === 'H0', `null data (F = ${a.F.toFixed(3)}): BF10 = ${b.toFixed(4)}, evidence for no group differences`); }
// 4. two groups equal the t-test at scale sqrt(2) r (so r = 0.5 is the t-test default 0.7071)
{ const g = REF.bal.groups, a = B.anovaFromData([g[0], g[1]]), t = B.tFromData('two', g[0], g[1]);
  check(rel(B.anovaBf10(a, 0.5), B.bf10(t.t, t.N, t.df, Math.SQRT1_2), 1e-6) && rel(a.F, t.t * t.t, 1e-10), 'two groups: ANOVA BF10 at r = 0.5 equals the t-test BF10 at r = 0.7071 (F = t squared)');
  check(rel(B.anovaBf10(a, 0.3), B.bf10(t.t, t.N, t.df, 0.3 * Math.SQRT2), 1e-6), 'two groups: the same at r = 0.3 against t-test scale 0.4243'); }
// 5. from F, k and N (equal group sizes) equals the data route for balanced data
{ const R = REF.bal, a = B.anovaBf10(B.anovaFromData(R.groups), 0.5), f = B.anovaFromF(R.F, 3, 18);
  check(rel(B.anovaBf10(f, 0.5), a, 1e-9) && rel(f.etaSq, B.anovaFromData(R.groups).etaSq, 1e-9), 'F, groups and total N give the same BF10 and eta squared as the raw data (balanced)'); }
// 6. robustness curve and errors
{ const a = B.anovaFromData(REF.unb.groups), rb = B.robustnessAnova(a, 0.1, 2, 5);
  check(rb.rs.length === 5 && rb.bf.every((v) => v > 10 && Number.isFinite(v)) && rel(rb.bf[0], B.anovaBf10(a, 0.1), 1e-12), 'robustness curve over r returns finite values that match single calls');
  const bad = (f) => { try { f(); return ''; } catch (e) { return e.message; } };
  check(/at least 2 groups/.test(bad(() => B.anovaFromData([[1, 2, 3]]))) && /more values than groups/.test(bad(() => B.anovaFromData([[1], [2]]))) && /whole number of at least 2/.test(bad(() => B.anovaFromF(3, 1, 20))), 'one group, no spare df and a bad k give friendly messages'); }
console.log(`${n - fails}/${n} checks passed`);
process.exit(fails ? 1 : 0);
