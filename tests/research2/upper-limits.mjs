// Checks for src/lib/sci/upper-limits.ts against an independent scipy implementation (tests/research2/upper-limits.ref.json,
// made with scipy.stats.poisson, norm and scipy.optimize) and textbook identities.
import * as U from '../../src/lib/sci/upper-limits.ts';
import { readFileSync } from 'node:fs';
import { rng } from '../../src/lib/sci/optimisation-solver.ts';
const ref = JSON.parse(readFileSync(new URL('./upper-limits.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const close = (a, b, tol, msg) => { const ok = Math.abs(a - b) <= tol; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg} (${+a.toPrecision(5)} vs ${+b.toPrecision(5)}, tol ${tol})`); if (!ok) fails++; };
const yes = (ok, msg) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); if (!ok) fails++; };
const none = (b) => ({ kind: 'none', b, db: 0 });
// Feldman-Cousins (independent grid scan in python, step 0.001)
for (const [n, b] of [[0, 0], [1, 0], [3, 3], [0, 3], [5, 2.5]]) {
  const r = U.fcInterval(n, none(b), 0.9), e = ref[`fc_${n}_${b}`];
  close(r.hi, e[1], 0.012, `FC 90 % upper end, n=${n} b=${b}`); close(r.lo, e[0], 0.012, `FC 90 % lower end, n=${n} b=${b}`);
}
close(U.fcInterval(0, none(0), 0.9).hi, 2.44, 0.01, 'FC n=0 b=0 at 90 % is 2.44 (Feldman and Cousins 1998 table)');
// known-background limits, n=7 b=3.2, 95 %
close(U.classicalUpper(7, none(3.2), 0.95), ref.classical, 1e-6, 'classical upper limit');
close(U.bayesUpper(7, none(3.2), 0.95, 'flat'), ref.bayes, 2e-3, 'Bayesian flat-prior upper limit (scipy quad)');
close(U.clsCountUpper(7, none(3.2), 0.95), ref.cls, 1e-6, 'CLs upper limit, counting statistic');
close(U.rolke(7, none(3.2), 0.95).hi, ref.rolke, 1e-5, 'profile-likelihood upper limit, known b');
// nuisance parameters
close(U.rolke(7, { kind: 'gamma', b: 3, db: Math.sqrt(12) / 4 }, 0.95).hi, ref.rolke_gamma, 1e-4, 'profile likelihood, on/off (gamma) background');
close(U.rolke(7, { kind: 'gauss', b: 3, db: 0.9 }, 0.95).hi, ref.rolke_gauss, 1e-4, 'profile likelihood, Gaussian background');
close(U.classicalUpper(7, { kind: 'gauss', b: 3, db: 0.9 }, 0.95), ref.classical_gauss, 0.01, 'classical limit with a smeared Gaussian background');
// identities
close(U.bayesUpper(0, none(0), 0.9, 'flat'), -Math.log(0.1), 2e-3, 'Bayesian n=0, b=0, 90 %: 2.30');
close(U.clsCountUpper(0, none(0), 0.95), -Math.log(0.05), 1e-6, 'CLs n=0, b=0, 95 %: 3.00');
close(U.classicalUpper(0, none(0), 0.9), 2.302585, 1e-5, 'classical n=0 b=0 90 %: 2.30');
close(U.bayesUpper(0, none(0), 0.95, 'jeffreys'), 1.9207, 5e-3, 'Jeffreys n=0 b=0 95 % (gamma(1/2) quantile 1.9207)');
yes(U.classicalUpper(0, none(5), 0.95) === 0, 'classical limit is 0 when n=0 and b=5 (empty limit, flagged by the tool)');
yes(U.fcInterval(0, none(5), 0.9).hi < 0.9 && U.fcInterval(0, none(5), 0.9).hi > 0.5, 'FC with n=0 and b=5 gives a small but non-empty upper end (0.77), unlike the classical 0');
// significance
close(U.zAsimov(20, 10), ref.asimov, 1e-9, 'Asimov Z');
close(U.zAsimov(20, 10, 3), ref.asimov_unc, 1e-9, 'Asimov Z with background uncertainty');
close(U.liMa(30, 40, 0.5), ref.lima, 1e-9, 'Li-Ma eq. 17');
close(U.zFromP(U.pValue(12, none(3.2))), ref.z_p, 1e-6, 'Z from the Poisson p-value (scipy norm.isf)');
close(U.zAsimov(1e-4, 10) * 1e3, 1e-4 / Math.sqrt(10) * 1e3, 5e-5, 'Asimov Z tends to s/sqrt(b) for small s');
close(U.globalP(1e-3, 10), 1 - 0.999 ** 10, 1e-12, 'look-elsewhere global p');
// Asimov formula against toys: mean of q0 = 2 (n ln(n/b) - (n-b)) over Poisson(s+b) ~ Z_A^2 (the Asimov value)
{
  const s = 20, b = 10, R = rng(5), N = 200000; let tot = 0;
  const draw = (lam) => { const L = Math.exp(-lam); let k = 0, p = 1; do { k++; p *= R.u(); } while (p > L); return k - 1; };
  for (let i = 0; i < N; i++) { const n = draw(s + b); if (n > b) tot += 2 * (n * Math.log(n / b) - (n - b)); }
  close(tot / N / U.zAsimov(s, b) ** 2, 1, 0.04, 'mean of q0 over toys vs Asimov Z squared (ratio)');
}
// CLs toys agree with the exact counting CLs when there is no nuisance parameter
{
  const t = U.clsToys(2, 5.0, none(1.5), 40000, 3), e = U.clsCount(2, 5.0, none(1.5));
  close(t.cls, e.cls, 0.01, 'CLs by toys vs exact (n=2, s=5, b=1.5)');
  close(U.clsToysUpper(2, none(1.5), 0.95, 20000, 4), U.clsCountUpper(2, none(1.5), 0.95), 0.2, 'CLs upper limit by toys vs exact (toys noise)');
}
// asymptotic CLs median expected limit for large b: 1.96 sigma, sigma = sqrt(b) * 1 (Gaussian counting)
{
  const e = U.asymptoticExpected(none(1e5), 0.95);
  close(e.med / (1.96 * Math.sqrt(1e5)), 1, 0.01, 'asymptotic median expected limit is 1.96 sqrt(b) for large b');
  close(e.p1 / (2.7274 * Math.sqrt(1e5)), 1, 0.01, 'asymptotic +1 sigma band is 2.73 sqrt(b)');
  yes(e.m2 < e.m1 && e.m1 < e.med && e.med < e.p1 && e.p1 < e.p2, 'bands are ordered');
}
// expected limit by exact enumeration: for n=0 b=0 every outcome gives the same limit
{ const e = U.expectedLimits('cls', none(0), 0.95); close(e.med, 2.9957, 1e-3, 'expected CLs limit with b=0 is 3.00'); }
{ const e = U.expectedLimits('cls', none(3), 0.95); yes(e.m2 <= e.m1 && e.m1 <= e.med && e.med <= e.p1 && e.p1 <= e.p2 && e.med > 3, `expected band ordered (median ${e.med.toFixed(2)})`); }
// events to branching ratio / cross-section (reference: scipy poisson cdf root for the event limit, then plain arithmetic in numpy)
{
  const n90 = U.classicalUpper(0, none(0), 0.9); close(n90, 2.3025850929940757, 1e-9, 'classical 90 % limit for n = 0 is ln 10 events (scipy root)');
  close(U.limitInUnits(n90, { mode: 'parent', nParent: 1e10, eff: 0.05 }), 4.605170185988092e-9, 1e-17, 'branching ratio from N = 1e10 parents and efficiency 5 % (ln 10 / 5e8)');
  close(U.limitInUnits(2.18, { mode: 'ses', ses: 9.33e-10, sys: 0.09 }), 2.18 * 9.33e-10 * 1.09, 1e-17, 'branching ratio from a single-event sensitivity with a 9 % systematic');
  close(U.limitInUnits(2.99573227355399, { mode: 'xsec', eff: 0.8, lumi: 139 }), 0.026940, 1e-6, 'cross-section limit 3.00 / (0.8 x 139 fb^-1) = 0.02694 fb');
  close(U.normPerEvent({ mode: 'parent', nParent: 2e6, eff: 0.25 }).perEvent, 2e-6, 1e-18, 'single-event sensitivity from N and efficiency is 1 / (N eps)');
  const bad = (i, w) => { let m = ''; try { U.limitInUnits(1, i); } catch (e) { m = e.message; } yes(m.includes(w), `friendly message for ${JSON.stringify(i)}`); };
  bad({ mode: 'ses', ses: 0 }, 'single-event sensitivity above 0'); bad({ mode: 'parent', nParent: 1e6, eff: 1.5 }, 'fraction from 0 to 1'); bad({ mode: 'xsec', eff: 0.5, lumi: -1 }, 'luminosity above 0'); bad({ mode: 'ses', ses: 1e-9, sys: -1 }, 'fraction from 0 up');
}
// (#156) every method says whether it returned a one-sided limit or a two-sided interval; FC switches (independent scipy scan, b = 3, 90 %, step 0.001: n=5 [0, 6.987], n=6 [0.152, 8.469], n=7 [0.895, 9.530])
{ const nb = none(3);
  const a = U.limitWithKind('fc', 5, nb, 0.9); yes(a.sided === 'one-sided' && a.lo === 0, 'FC n=5 b=3: one-sided upper limit'); close(a.hi, 6.987, 0.01, 'FC n=5 b=3 upper end vs scipy scan');
  const c = U.limitWithKind('fc', 6, nb, 0.9); yes(c.sided === 'two-sided' && c.lo > 0, 'FC n=6 b=3: two-sided interval'); close(c.lo, 0.152, 0.01, 'FC n=6 b=3 lower end vs scipy scan'); close(c.hi, 8.469, 0.01, 'FC n=6 b=3 upper end vs scipy scan');
  const d = U.limitWithKind('fc', 7, nb, 0.9); yes(d.sided === 'two-sided', 'FC n=7 b=3: two-sided'); close(d.lo, 0.895, 0.01, 'FC n=7 b=3 lower end vs scipy scan'); close(d.hi, 9.530, 0.01, 'FC n=7 b=3 upper end vs scipy scan');
  for (const m of ['classical', 'cls', 'clsasym', 'bayes-flat', 'bayes-jeffreys', 'rolke']) { const r = U.limitWithKind(m, 7, nb, 0.9); yes(r.sided === 'one-sided' && r.lo === 0 && r.hi > 0 && /one-sided/.test(r.label), `${m}: labelled one-sided upper limit`); }
  yes(U.fcInterval(7, nb, 0.9).sided === 'two-sided' && U.fcInterval(2, nb, 0.9).sided === 'one-sided', 'fcInterval carries the same label'); }
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
