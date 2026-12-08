// Chebyshev solver against a recent paper (tested 2026-12-08, paper-tests/chebyshev-solver.md).
// Gana, "Numerical computation of spectral solutions for Sturm-Liouville eigenvalue problems", arXiv 2305.04176 (2023):
// Example 2, -y'' + x^4 y = lambda y on [-10, 10], y(+-10) = 0: 1.0603620904849, 3.7996730297979, 7.4556979379858, 11.6447455113774 (4th level),
// 43.9811580972898 (10th), 190.229238652464 (29th; the paper numbers its table rows from 0 but skips one, the levels are matched by value).
// Example 3, -y'' = lambda/(1+x)^2 y on [0, 1], exact lambda_n = 1/4 + (n pi / ln 2)^2.
import * as C from '../../src/lib/sci/chebyshev-solver.ts';
export default async (check) => {
  const D0 = C.dirichlet(0), rel = (a, b) => Math.abs(a - b) / Math.abs(b);
  const q = C.eigenproblem({ operator: "-u'' + x^4*u", a: -10, b: 10, left: D0, right: D0, count: 30 });
  const want = [[0, 1.0603620904849], [1, 3.7996730297979], [2, 7.4556979379858], [3, 11.6447455113774], [9, 43.9811580972898], [28, 190.229238652464]];
  check('cheb: quartic oscillator levels agree with Gana 2023 to 1e-11 (1.0603620905, 3.7996730298, ..., 190.22923865)', want.every(([i, v]) => rel(q.values[i], v) < 1e-11));
  const w = C.eigenproblem({ operator: "-u''", weight: '1/(1+x)^2', a: 0, b: 1, left: D0, right: D0, count: 30 });
  check('cheb: weighted problem -y\'\' = lambda/(1+x)^2 y has lambda_1 = 20.79228845517 and lambda_30 = 18488.3096097008', rel(w.values[0], 20.79228845517) < 1e-10 && rel(w.values[29], 18488.3096097008) < 1e-10 && w.values.every((v, i) => rel(v, 0.25 + ((i + 1) * Math.PI / Math.LN2) ** 2) < 1e-10));
};
