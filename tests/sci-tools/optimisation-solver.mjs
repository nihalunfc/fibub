// Optimisation solver against published test problems (paper tests, 2026-12). Single values only, no tables copied.
// Marchildon & Zingg (2025), "A Framework for Nonlinearly-Constrained Gradient-Enhanced Local Bayesian Optimization with
//   Comparisons to Quasi-Newton Optimizers", arXiv:2506.00648, Eqs. 61-63: constrained quadratic, product and Rosenbrock, optimum 0.
// Marchildon & Zingg (2025), arXiv:2504.09375, Eq. 39: Rosenbrock (a = 100) has its minimum 0 at x = 1 in every dimension.
// "Optimization problems constrained by parameter sums", arXiv:2501.02388 (authors not shown on the fetched page): minimise
//   x^2+2y^2+3z^2 subject to x+y+z=1 gives (0.5454545, 0.2727273, 0.1818182), 0.5454545; maximum product at 1/n gives -5^-5;
//   negative log-likelihood form (natural log) 8.04719 for n = 5.
import * as O from '../../src/lib/sci/optimisation-solver.ts';

export default async (check) => {
  const near = (a, b, t) => Math.abs(a - b) <= t;
  const fill = (n, v) => Array(n).fill(v);
  const names = (n) => [...Array(n)].map((_, i) => 'x' + (i + 1));
  const INF = (n) => fill(n, Infinity);

  { const n = 3, nm = names(n), A = [...Array(n)].map((_, i) => [...Array(n)].map((_, j) => 0.1 * Math.exp(-((i - j) ** 2) / 2)));
    const lmin = Math.min(...O.eigSym(A).values), terms = [];
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) terms.push(`${A[i][j]}*${nm[i]}*${nm[j]}`);
    const P = O.compileProblem(terms.join('+') + `-${4 * lmin}`, 'min', nm.map((v) => v + '^2').join('+') + ' >= 4', nm);
    const r = O.runMethod(P, 'auglag', fill(n, 1), fill(n, -10), fill(n, 10));
    check('opt (Marchildon 2025, Eq. 61): constrained quadratic reaches optimum 0 on the circle', near(r.f, 0, 1e-8) && near(r.x.reduce((s, v) => s + v * v, 0), 4, 1e-6)); }
  { const n = 5, nm = names(n);
    const P = O.compileProblem(`1-${n ** (n / 2)}*` + nm.join('*'), 'min', nm.map((v) => v + '^2').join('+') + ' = 1', nm);
    const r = O.runMethod(P, 'auglag', fill(n, 0.3), fill(n, 0), fill(n, 1));
    check('opt (Marchildon 2025, Eq. 62): constrained product, optimum 0 at x = n^-1/2', near(r.f, 0, 1e-7) && r.x.every((v) => near(v, n ** -0.5, 1e-6))); }
  { const n = 3, nm = names(n), f = [];
    for (let i = 0; i < n - 1; i++) f.push(`100*(${nm[i + 1]}-${nm[i]}^2)^2+(1-${nm[i]})^2`);
    const P = O.compileProblem(f.join('+'), 'min', nm.map((v) => v + '^2').join('+') + ` <= ${n}`, nm);
    const r = O.runMethod(P, 'auglag', fill(n, -1.2), fill(n, -10), fill(n, 10));
    check('opt (Marchildon 2025, Eq. 63): constrained Rosenbrock keeps the unconstrained minimum 0 at (1,...,1)', near(r.f, 0, 1e-8) && r.x.every((v) => near(v, 1, 1e-6))); }
  { const n = 10, nm = names(n), f = [];
    for (let i = 0; i < n - 1; i++) f.push(`100*(${nm[i + 1]}-${nm[i]}^2)^2+(1-${nm[i]})^2`);
    const P = O.compileProblem(f.join('+'), 'min', '', nm);
    const r = O.runMethod(P, 'bfgs', fill(n, -1.2), fill(n, -Infinity), INF(n), { gtol: 1e-9 });
    check('opt (Marchildon 2025, Eq. 39): 10-D Rosenbrock a = 100 reaches x = 1 with BFGS', r.x.every((v) => near(v, 1, 1e-5)) && r.f < 1e-10); }
  { const P = O.compileProblem('x^2+2*y^2+3*z^2', 'min', 'x+y+z=1'); const r = O.runMethod(P, 'auglag', fill(3, 0.3), fill(3, -Infinity), INF(3));
    check('opt (parameter sums, 2025): weighted squares on a plane, (6/11, 3/11, 2/11), 6/11', near(r.x[0], 0.5454545, 1e-6) && near(r.x[1], 0.2727273, 1e-6) && near(r.x[2], 0.1818182, 1e-6) && near(r.f, 0.5454545, 1e-6)); }
  { const nm = names(5); const P = O.compileProblem('-' + nm.join('*'), 'min', nm.join('+') + '=1', nm);
    const r = O.runMethod(P, 'auglag', fill(5, 0.3), fill(5, 0), fill(5, 1)); check('opt (parameter sums, 2025): maximum product at 1/5 each, -5^-5 = -0.00032', near(r.f, -(5 ** -5), 1e-9)); }
  { const nm = names(5); const P = O.compileProblem(nm.map((v) => `-ln(${v})`).join('+'), 'min', nm.join('+') + '=1', nm);
    const r = O.runMethod(P, 'auglag', fill(5, 0.15), fill(5, 1e-6), fill(5, 1)); check('opt (parameter sums, 2025): negative log-likelihood form, 8.04719 (ln is natural, log is base 10)', near(r.f, 8.04719, 1e-5)); }
};
