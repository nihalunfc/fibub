// Continuation solver: checks against exact results (fold, pitchfork, Hopf formulas), scipy/sympy references and normal forms.
import { readFileSync } from 'node:fs';
import * as C from '../../src/lib/sci/continuation-solver.ts';
let fails = 0;
const check = (ok, msg) => { if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); };
const near = (a, b, t) => Math.abs(a - b) <= t * Math.max(1, Math.abs(b));
// 1 folds of x^3 - x + p
{ const s = C.parseSystem("x' = -(x^3 - x + p)", 'p = -1'), b = C.continueEquilibria(s, [1.3], s.pvals, { index: 0, pmin: -1, pmax: 1 });
  const lp = b.specials.filter((q) => q.type === 'LP'), want = 2 / (3 * Math.sqrt(3));
  check(lp.length === 2 && near(lp[0].p, -want, 1e-8) && near(lp[1].p, want, 1e-8), `x^3 - x + p: folds at p = ${lp.map((q) => q.p.toFixed(10)).join(', ')} (exact +-${want.toFixed(10)})`);
  check(Math.abs(Math.abs(lp[0].x[0]) - 1 / Math.sqrt(3)) < 1e-6, 'fold states at x = +-1/sqrt(3)');
  const st = b.points.filter((q) => q.stable).length; check(st > 10 && st < b.points.length, 'stable and unstable parts of the S-curve are told apart'); }
// 2 Lorenz: pitchfork at r = 1 and Hopf at r = sigma(sigma + b + 3)/(sigma - b - 1)
{ const s = C.parseSystem("x' = s*(y - x)\ny' = r*x - y - x*z\nz' = x*y - b*z", 's = 10, r = 0.5, b = 2.6666666666666665'), br = C.continueEquilibria(s, [0, 0, 0], s.pvals, { index: 1, pmin: 0, pmax: 30, followBranchPoints: true });
  const bp = br.specials.filter((q) => q.type === 'BP'), hp = br.specials.filter((q) => q.type === 'H'), want = 10 * (10 + 8 / 3 + 3) / (10 - 8 / 3 - 1);
  check(bp.length >= 1 && near(bp[0].p, 1, 1e-8), `Lorenz branch point at r = ${bp[0]?.p.toFixed(10)} (exact 1)`);
  check(hp.length >= 1 && near(hp[0].p, want, 1e-6), `Lorenz Hopf at r = ${hp[0]?.p.toFixed(8)} (exact sigma(sigma+b+3)/(sigma-b-1) = ${want.toFixed(8)})`);
  check(hp[0] && near(hp[0].omega, Math.sqrt((8 / 3) * (10 + want)), 1e-5) && hp[0].l1 > 0, `Lorenz Hopf: omega ${hp[0]?.omega.toFixed(5)} (exact ${Math.sqrt((8 / 3) * (10 + want)).toFixed(5)}), l1 ${hp[0]?.l1.toFixed(4)} > 0 (subcritical)`);
  const x = br.extra ? br.extra.length : 0; check(x >= 2, `the two convective branches leave the branch point (${x} branches followed)`); }
// 3 Brusselator Hopf and its Lyapunov coefficient
{ const a = 1.5, s = C.parseSystem("x' = a - (b + 1)*x + x^2*y\ny' = b*x - x^2*y", `a = ${a}, b = 1`), br = C.continueEquilibria(s, [1.5, 0.7], s.pvals, { index: 1, pmin: 0.5, pmax: 5 });
  const hp = br.specials.filter((q) => q.type === 'H');
  check(hp.length === 1 && near(hp[0].p, 1 + a * a, 1e-8) && near(hp[0].omega, a, 1e-6), `Brusselator Hopf at b = ${hp[0]?.p.toFixed(10)} (exact 1 + a^2 = ${1 + a * a}), omega ${hp[0]?.omega.toFixed(6)} (a = ${a})`);
  const ref = JSON.parse(readFileSync(new URL('./continuation-solver.ref.json', import.meta.url), 'utf8'));
  check(hp[0] && near(hp[0].l1, ref.brusselator_l1, 1e-4) && hp[0].l1 < 0, `Brusselator l1 = ${hp[0]?.l1.toFixed(6)} (sympy ${ref.brusselator_l1.toFixed(6)}), negative: supercritical`); }
// 4 Lyapunov coefficient of the Hopf normal form z' = (mu + i w) z + c z|z|^2 with the critical eigenvector of unit length (Kuznetsov's convention): the critical coordinate is (x + iy)/sqrt 2, so c1 = 2c and l1 = 2 Re c / w
for (const [cre, w] of [[1, 1], [-1, 1], [-0.5, 2]]) {
  const s = C.parseSystem(`x' = mu*x - ${w}*y + ${cre}*x*(x^2 + y^2)\ny' = ${w}*x + mu*y + ${cre}*y*(x^2 + y^2)`, 'mu = 0'), l = C.lyapunov1(s, [0, 0], [0]);
  check(l && near(l.omega, w, 1e-6) && near(l.l1, 2 * cre / w, 1e-5), `normal form c = ${cre}, omega = ${w}: l1 = ${l?.l1.toFixed(6)} (2 Re c / omega = ${2 * cre / w})`); }
// 5 pitchfork x' = mu x - x^3: branch switching
{ const s = C.parseSystem("x' = mu*x - x^3", 'mu = -1'), br = C.continueEquilibria(s, [0.01], s.pvals, { index: 0, pmin: -1, pmax: 1, followBranchPoints: true });
  const bp = br.specials.find((q) => q.type === 'BP'); const ex = br.extra ?? [];
  const ok = ex.length >= 2 && ex.every((e) => e.points.slice(5).every((q) => near(q.x[0] * q.x[0], q.p, 1e-8) && q.p > 0));
  check(bp && Math.abs(bp.p) < 1e-8 && ok, `pitchfork: branch point at mu = ${bp?.p.toExponential(1)}, ${ex.length} switched branches satisfy x^2 = mu`);
  check(br.points.filter((q) => q.p > 0 && Math.abs(q.x[0]) < 1e-6).every((q) => !q.stable) && br.points.filter((q) => q.p < 0).every((q) => q.stable), 'stability of the trivial branch flips at the pitchfork'); }
// 6 fold curve of the cusp normal form: 4 beta^3 = 27 mu^2, cusp at the origin
{ const s = C.parseSystem("x' = mu + beta*x - x^3", 'mu = 0, beta = 1'), b1 = C.continueEquilibria(s, [1.3], s.pvals, { index: 0, pmin: -1, pmax: 1 }), lp = b1.specials.find((q) => q.type === 'LP' && q.p > 0);
  const p = s.pvals.slice(); p[0] = lp.p;
  const cv = C.continueFold(s, lp.x, p, { i1: 0, i2: 1, p1min: -2, p1max: 2, p2min: 0, p2max: 2 });
  const e = Math.max(...cv.points.map((q) => Math.abs(27 * q.p1 * q.p1 - 4 * q.p2 ** 3)));
  check(cv.points.length > 20 && e < 1e-7, `fold curve of the cusp form: ${cv.points.length} points, max |27 mu^2 - 4 beta^3| = ${e.toExponential(1)}`);
  const cp = cv.specials.find((q) => q.type === 'CP'); check(!!cp && Math.abs(cp.p1) < 1e-3 && Math.abs(cp.p2) < 1e-2, `cusp point found at (mu, beta) = (${cp?.p1.toExponential(1)}, ${cp?.p2.toExponential(1)})`); }
// 7 Hopf curve of the Brusselator: b = 1 + a^2
{ const s = C.parseSystem("x' = a - (b + 1)*x + x^2*y\ny' = b*x - x^2*y", 'a = 1.5, b = 1'), br = C.continueEquilibria(s, [1.5, 0.7], s.pvals, { index: 1, pmin: 0.5, pmax: 5 }), hp = br.specials.find((q) => q.type === 'H');
  const p = s.pvals.slice(); p[1] = hp.p;
  const cv = C.continueHopf(s, hp.x, p, { i1: 1, i2: 0, p1min: 0.2, p1max: 8, p2min: 0.2, p2max: 2.5 });
  const e = Math.max(...cv.points.map((q) => Math.abs(q.p1 - 1 - q.p2 * q.p2))), om = Math.max(...cv.points.map((q) => Math.abs(Math.abs(q.omega) - q.p2)));
  check(cv.points.length > 20 && e < 1e-7 && om < 1e-6, `Hopf curve of the Brusselator: ${cv.points.length} points, max |b - 1 - a^2| = ${e.toExponential(1)}, |omega| = a to ${om.toExponential(1)}`); }
// 8 CSTR: the folds agree with scipy's solution of f = 0, det J = 0
{ const ref = JSON.parse(readFileSync(new URL('./continuation-solver.ref.json', import.meta.url), 'utf8')), ex = C.EXAMPLES.find((e) => e.id === 'cstr');
  const s = C.parseSystem(ex.eqs, ex.params), br = C.continueEquilibria(s, [0.01, 0.1], s.pvals, { index: 0, pmin: 0, pmax: 0.2 });
  const lp = br.specials.filter((q) => q.type === 'LP').map((q) => q.p).sort((a, b) => a - b);
  check(lp.length === 2 && near(lp[0], ref.cstr_folds[0], 1e-7) && near(lp[1], ref.cstr_folds[1], 1e-7), `CSTR folds at Da = ${lp.map((v) => v.toFixed(8)).join(', ')} (scipy ${ref.cstr_folds.map((v) => v.toFixed(8)).join(', ')})`); }
// 9 friendly errors
{ const msg = (f) => { try { f(); return ''; } catch (e) { return e.message; } };
  check(/Give a value for k/.test(msg(() => C.parseSystem("x' = k - x", ''))), 'missing parameter value gives a clear message');
  check(/Write each equation/.test(msg(() => C.parseSystem('x = 3', 'k = 1'))), 'bad equation gives a clear message');
  const s = C.parseSystem("x' = a + x^2", 'a = 1'); check(/No equilibrium was found/.test(msg(() => C.continueEquilibria(s, [0], s.pvals, { index: 0, pmin: 0, pmax: 2 }))), 'no equilibrium near the start gives a clear message'); }
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
