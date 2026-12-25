// Chebyshev solver against a recent paper (tested 2026-12-08, paper-tests/chebyshev-solver.md).
// Gana, "Numerical computation of spectral solutions for Sturm-Liouville eigenvalue problems", arXiv 2305.04176 (2023):
// Example 2, -y'' + x^4 y = lambda y on [-10, 10], y(+-10) = 0: 1.0603620904849, 3.7996730297979, 7.4556979379858, 11.6447455113774 (4th level),
// 43.9811580972898 (10th), 190.229238652464 (29th; the paper numbers its table rows from 0 but skips one, the levels are matched by value).
// Example 3, -y'' = lambda/(1+x)^2 y on [0, 1], exact lambda_n = 1/4 + (n pi / ln 2)^2.
import * as C from '../../src/lib/sci/chebyshev-solver.ts';
export default async (check, h) => {
  const D0 = C.dirichlet(0), rel = (a, b) => Math.abs(a - b) / Math.abs(b);
  const q = C.eigenproblem({ operator: "-u'' + x^4*u", a: -10, b: 10, left: D0, right: D0, count: 30 });
  const want = [[0, 1.0603620904849], [1, 3.7996730297979], [2, 7.4556979379858], [3, 11.6447455113774], [9, 43.9811580972898], [28, 190.229238652464]];
  check('cheb: quartic oscillator levels agree with Gana 2023 to 1e-11 (1.0603620905, 3.7996730298, ..., 190.22923865)', want.every(([i, v]) => rel(q.values[i], v) < 1e-11));
  const w = C.eigenproblem({ operator: "-u''", weight: '1/(1+x)^2', a: 0, b: 1, left: D0, right: D0, count: 30 });
  check('cheb: weighted problem -y\'\' = lambda/(1+x)^2 y has lambda_1 = 20.79228845517 and lambda_30 = 18488.3096097008', rel(w.values[0], 20.79228845517) < 1e-10 && rel(w.values[29], 18488.3096097008) < 1e-10 && w.values.every((v, i) => rel(v, 0.25 + ((i + 1) * Math.PI / Math.LN2) ** 2) < 1e-10));
  // ---- added 2026-12-08 with src/blog/discoveries/bessel-boundary-value-problem-chebyshev-accuracy.md:
  // the test problem of Bakulin and Revenko (2022), MATEC Web of Conferences 362: 01002 (CC BY 4.0),
  // x y'' + y' + x y = 0 on [1, 12] with y(1) = 3, y(12) = 5. That is Bessel's equation of order zero,
  // so the exact answer is 6.3264434639 J0(x) - 20.8593159653 Y0(x) (solved from the two end values).
  const EXACT = '6.3264434639*J0(x) - 20.8593159653*Y0(x)';
  const bvp = C.solveBVP({ equation: "x*u'' + u' + x*u = 0", a: 1, b: 12, left: C.dirichlet(3), right: C.dirichlet(5), exact: EXACT });
  h.near('cheb: MATEC 362:01002 test problem matches its J0/Y0 closed form to 2e-11', bvp.error, 0, 2e-11);
  check('cheb: ... and the adaptive solve converges inside 128 points', bvp.converged && bvp.n <= 128);
  const zz = C.roots(bvp.u), want4 = [1.16866, 4.25014, 7.37984, 10.51648];
  check('cheb: ... with four interior zeros at 1.16866, 4.25014, 7.37984, 10.51648', zz.length === 4 && zz.every((v, i) => Math.abs(v - want4[i]) < 1e-5));
  const nn = C.norms(bvp.u);
  h.near('cheb: ... and a minimum of -10.69598 at x = 2.50943', nn.min.y, -10.69598, 1e-4);
  h.near('cheb: ... found at x = 2.50943', nn.min.x, 2.50943, 1e-4);
  // the paper claims better than 1e-3 with 32 unknowns; collocation first beats 1e-3 at 15 unknowns
  const res0 = C.parseResidual("x*u'' + u' + x*u = 0"), ex0 = C.compileFormula(EXACT, ['x']);
  const errAt = (n) => { const { u } = C.collocate(res0, 1, 12, C.dirichlet(3), C.dirichlet(5), n); const f = { a: 1, b: 12, c: C.coeffsFromValues(u) }; let e = 0; for (let i = 0; i <= 2000; i++) { const x = 1 + (11 * i) / 2000; e = Math.max(e, Math.abs(C.evalCheb(f, x) - ex0([x]))); } return e; };
  check('cheb: ... 15 unknowns beat 1e-3 and 13 do not', errAt(14) < 1e-3 && errAt(12) > 1e-3);
  check('cheb: ... and 32 unknowns reach 1e-7 or better', errAt(31) < 1e-7);
  // the matching Sturm-Liouville problem: -(x u')' = lambda x u, u(1) = u(12) = 0, lambda = k^2 with
  // J0(k) Y0(12k) - Y0(k) J0(12k) = 0. First six roots found by bisection here.
  const eg = C.eigenproblem({ operator: "-x*u'' - u'", weight: 'x', a: 1, b: 12, left: D0, right: D0, count: 6 });
  const wantL = [0.07258160351, 0.3130596344, 0.7186042425, 1.288170707, 2.021350136, 2.91794733];
  check('cheb: Bessel cross-product eigenvalues 0.0725816 ... 2.9179473 to one part in 1e-9', eg.spurious === 0 && wantL.every((v, i) => rel(eg.values[i], v) < 1e-9));
};
