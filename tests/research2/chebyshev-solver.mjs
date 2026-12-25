// Chebyshev solver: checks against scipy (reference values in chebyshev-solver.ref.json, computed by a scratch script) and exact identities.
import { readFileSync } from 'node:fs';
import * as C from '../../src/lib/sci/chebyshev-solver.ts';
const REF = JSON.parse(readFileSync(new URL('./chebyshev-solver.ref.json', import.meta.url), 'utf8'));
let fails = 0, n = 0;
const check = (ok, msg) => { n++; if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); };
const fn = (s) => { const f = C.compileFormula(s, ['x']); return (x) => f([x]); };
const near = (a, b, t) => Math.abs(a - b) <= t * (1 + Math.abs(b));
const D0 = C.dirichlet(), N0 = C.neumann();
// 1. roots of J0 on [0, 50] against scipy jn_zeros
{ const f = C.chebfun(fn('J0(x)'), 0, 50), r = C.roots(f.f); const err = Math.max(...REF.j0zeros.map((z, i) => Math.abs(r[i] - z)));
  check(f.converged && r.length === 16 && err < 1e-12, `J0 on [0,50]: degree ${C.degree(f.f)}, ${r.length} roots, max error ${err.toExponential(1)}`); }
// 2. integrals of known functions
{ const f = C.chebfun(fn('sin(x) + sin(x^2)'), 0, 10); check(near(C.integral(f.f), REF.int_chirp, 1e-12), `integral of sin x + sin x^2 on [0,10] = ${C.integral(f.f).toFixed(13)} (scipy ${REF.int_chirp.toFixed(13)})`); }
{ const f = C.chebfun(fn('exp(-x^2)*cos(3*x)'), -4, 4); check(near(C.integral(f.f), REF.int_gauss, 1e-11), `integral of exp(-x^2) cos 3x on [-4,4] agrees with scipy`); }
{ const f = C.chebfun(fn('1/(1+25*x^2)'), -1, 1); check(near(C.integral(f.f), 2 * Math.atan(5) / 5, 1e-13), 'Runge function integral = (2/5) atan 5'); }
// 3. derivative, antiderivative, norms, extrema of exact functions
{ const f = C.chebfun(fn('sin(3*x)'), 0, 2).f, d = C.diffCheb(f), F = C.intCheb(f);
  check(near(C.evalCheb(d, 0.7), 3 * Math.cos(2.1), 1e-12) && near(C.evalCheb(F, 1.3), (1 - Math.cos(3.9)) / 3, 1e-13), 'derivative 3cos(3x) and antiderivative (1 - cos 3x)/3');
  const N = C.norms(f), l1 = 2 / 3 + (Math.cos(6) + 1) / 3; // zeros of sin 3x in [0,2]: 0 and pi/3
  check(near(N.l2, Math.sqrt(1 - Math.sin(12) / 12), 1e-12) && near(N.linf, 1, 1e-12) && near(N.l1, l1, 1e-12), `norms of sin 3x on [0,2]: L1 ${N.l1.toFixed(10)}, L2 ${N.l2.toFixed(10)}, Linf ${N.linf.toFixed(10)}`);
  const ex = C.extrema(f).filter((e) => e.kind !== 'end'); check(ex.length === 2 && near(ex[0].x, Math.PI / 6, 1e-12) && ex[0].kind === 'max' && ex[1].kind === 'min', 'extrema of sin 3x: max at pi/6 then min at pi/2'); }
// 4. u'' = -u, u(0)=0, u(pi/2)=1  ->  sin x
{ const r = C.solveBVP({ equation: "u'' = -u", a: 0, b: Math.PI / 2, left: D0, right: C.dirichlet(1), exact: 'sin(x)' }); check(r.converged && r.error < 1e-12 && r.n <= 33, `u''=-u: error vs sin x ${r.error.toExponential(1)} with ${r.n} points`); }
// 5. Airy BVP against the exact Ai/Bi combination from scipy
{ const r = C.solveBVP({ equation: "u'' = x*u", a: -10, b: 2, left: D0 && C.dirichlet(1), right: D0 }); const e = Math.max(...[-5, 0, 1].map((x, i) => Math.abs(C.evalCheb(r.u, x) - REF.airy_mid[i])));
  check(r.converged && e < 1e-9, `Airy BVP: max difference from scipy.special.airy solution ${e.toExponential(1)} (${r.n} points)`); }
// 6. Robin condition
{ const r = C.solveBVP({ equation: "u'' + 4*u = x", a: 0, b: 1, left: N0, right: { alpha: 1, beta: 1, gamma: 0 } }); const e = Math.max(...[0.3, 0.7, 1].map((x, i) => Math.abs(C.evalCheb(r.u, x) - REF.robin[i]))); check(e < 1e-11, `Robin BVP matches the closed form (${e.toExponential(1)})`); }
// 7. nonlinear Bratu u'' + exp(u) = 0, u(0)=u(1)=0, against shooting
{ const r = C.solveBVP({ equation: "u'' + exp(u) = 0", a: 0, b: 1, left: D0, right: D0, guess: '0' }); check(!r.linear && near(C.evalCheb(r.u, 0.5), REF.bratu_mid, 1e-10), `Bratu: u(1/2) = ${C.evalCheb(r.u, 0.5).toFixed(10)} (shooting ${REF.bratu_mid.toFixed(10)}), ${r.newton.length} Newton steps`); }
// 8. eigenproblems
{ const r = C.eigenproblem({ operator: "-0.5*u'' + 0.5*x^2*u", a: -10, b: 10, left: D0, right: D0, count: 8 }); const e = Math.max(...r.values.map((v, i) => Math.abs(v - REF.HO[i]))); check(r.converged && e < 1e-9, `harmonic oscillator: first 8 levels n + 1/2, max error ${e.toExponential(1)}`);
  const u0 = r.funcs[0], g = (x) => Math.PI ** -0.25 * Math.exp(-x * x / 2); check(Math.abs(Math.abs(C.evalCheb(u0, 0.7)) - g(0.7)) < 1e-9, 'ground state is the Gaussian pi^(-1/4) exp(-x^2/2) (normalised)'); }
{ const r = C.eigenproblem({ operator: "-u'' + 10*cos(2*x)*u", a: 0, b: Math.PI, left: N0, right: N0, count: 6 }); const e = Math.max(...r.values.map((v, i) => Math.abs(v - REF.mathieu_a06[i]))); check(e < 1e-9, `Mathieu a_0..a_5 at q = 5 vs scipy.special.mathieu_a: max error ${e.toExponential(1)}`);
  const b = C.eigenproblem({ operator: "-u'' + 10*cos(2*x)*u", a: 0, b: Math.PI, left: D0, right: D0, count: 6 }); const eb = Math.max(...[0, 1, 2].map((i) => Math.abs(b.values[2 * i + 1] - REF.mathieu_b[i]))); check(eb < 1e-9, `Mathieu b_2, b_4, b_6 (Dirichlet) vs scipy: ${eb.toExponential(1)}`); }
{ const r = C.eigenproblem({ operator: "-u''", weight: '1 + x', a: 0, b: 1, left: D0, right: D0, count: 6 }); const e = Math.max(...r.values.map((v, i) => Math.abs(v - REF.string[i]) / REF.string[i])); check(e < 1e-9, `weighted string problem vs shooting: relative error ${e.toExponential(1)}`); }
{ const r = C.eigenproblem({ operator: "-u''", a: 0, b: 1, left: D0, right: D0, count: 5, exact: '(n+1)^2*pi^2' }); check(r.maxErr < 1e-9, `-u''=lambda u on [0,1]: (n pi)^2, max error ${r.maxErr.toExponential(1)}`); }
// 10. per-eigenvalue convergence flags (grid N against about 1.5 N)
{ const r = C.eigenproblem({ operator: "-u''", a: 0, b: 1, left: D0, right: D0, count: 5 }), k = r.check;
  check(k && k.ok.every(Boolean) && k.n > r.n * 1.3 && Math.max(...k.diff) < 1e-8, `-u''=lambda u, 5 lowest: all flagged converged, check grid ${k && k.n} vs ${r.n} points, max change ${k && Math.max(...k.diff).toExponential(1)}`);
  check(k && r.values.every((v, i) => Math.abs(k.values[i] - (i + 1) ** 2 * Math.PI ** 2) < 1e-8 * (i + 1) ** 2 * 10), 'check-grid eigenvalues are still (n pi)^2'); }
{ const r = C.eigenproblem({ operator: "-u''", weight: '1 + 50*exp(-200*(x-0.5)^2)', a: 0, b: 1, left: D0, right: D0, count: 30 }), k = r.check; const bad = k.ok.filter((o) => !o).length;
  check(k.ok[0] && k.ok[1] && !k.ok[29] && bad > 0 && bad < 30, `narrow Gaussian weight, 30 eigenvalues: the lowest are flagged converged, the highest are not (${bad} of 30 flagged), last change ${k.diff[29].toExponential(1)}`);
  check(k.diff[0] < 1e-9 && k.diff[29] > 1e-3, 'the change at 1.5 N is tiny for the lowest and large for the highest'); }
{ const r = C.eigenproblem({ operator: "-u''", a: 0, b: 1, left: D0, right: D0, count: 40 }); check(r.check.ok.every(Boolean), "-u'' with 40 eigenvalues: all 40 still flagged converged (the grid grew enough)"); }
{ const r = C.eigenproblem({ operator: "-0.5*u'' + 0.5*x^2*u", a: -10, b: 10, left: D0, right: D0, count: 8 }), k = r.check; check(k.ok.every(Boolean), 'harmonic oscillator: 8 lowest eigenvalues all converged'); }
// 9. edge cases
{ const f = C.chebfun(fn('abs(x - 0.3)'), -1, 1); check(!f.converged, '|x-0.3| is reported as not resolved to rounding level'); }
{ let m = ''; try { C.chebfun(fn('ln(x)'), -1, 1); } catch (e) { m = e.message; } check(/not a finite number/.test(m), `ln(x) on [-1,1]: friendly message "${m.slice(0, 60)}"`); }
{ let m = ''; try { C.solveBVP({ equation: "u'' = 0", a: 0, b: 1, left: N0, right: N0 }); } catch (e) { m = e.message; } check(/no unique solution/.test(m), 'u\'\'=0 with two Neumann ends: singular problem message'); }
{ let m = ''; try { C.compileFormula('foo(x)', ['x']); } catch (e) { m = e.message; } check(/do not know "foo"/.test(m), 'unknown name message'); }
console.log(fails ? `${fails} of ${n} FAILED` : `all ${n} passed`);
process.exit(fails ? 1 : 0);
