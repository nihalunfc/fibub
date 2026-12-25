// Optimisation solver against published test problems (paper tests, 2026-12). Single values only, no tables copied.
// Marchildon & Zingg (2025), "A Framework for Nonlinearly-Constrained Gradient-Enhanced Local Bayesian Optimization with
//   Comparisons to Quasi-Newton Optimizers", arXiv:2506.00648, Eqs. 61-63: constrained quadratic, product and Rosenbrock, optimum 0.
// Marchildon & Zingg (2025), arXiv:2504.09375, Eq. 39: Rosenbrock (a = 100) has its minimum 0 at x = 1 in every dimension.
// "Optimization problems constrained by parameter sums", arXiv:2501.02388 (authors not shown on the fetched page): minimise
//   x^2+2y^2+3z^2 subject to x+y+z=1 gives (0.5454545, 0.2727273, 0.1818182), 0.5454545; maximum product at 1/n gives -5^-5;
//   negative log-likelihood form (natural log) 8.04719 for n = 5.
import * as O from '../../src/lib/sci/optimisation-solver.ts';

export default async (check, h) => {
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

  // ---- Response-surface audit, added with
  // /blog/discoveries/response-surface-turbine-efficiency-equation-cannot-reach-its-optimum/
  // Aloyod and Honra (2026), E3S Web of Conferences 727, 01005, doi:10.1051/e3sconf/202672701005 (CC BY 4.0):
  // fifteen Box-Behnken runs in real units with measured torque (N m) and efficiency (%), and the two printed
  // nine-term quadratics. Reported optimum 52.02 mm, 112.49 mm, 64.99 deg -> 31.22 N m and 85.31 %.
  {
    const RUNS = [[72, 145.8, 45, 27.53, 75.35], [48, 121.5, 65, 31.21, 85.31], [60, 97.2, 25, 24.39, 66.64], [60, 121.5, 45, 27.75, 75.84],
      [48, 97.2, 45, 27.60, 75.42], [60, 121.5, 45, 27.75, 75.85], [48, 121.5, 25, 24.42, 66.73], [60, 97.2, 65, 31.17, 85.18],
      [60, 145.8, 25, 24.42, 66.83], [72, 97.2, 45, 27.62, 75.46], [60, 121.5, 45, 27.63, 75.58], [72, 121.5, 65, 31.06, 84.88],
      [48, 145.8, 45, 27.55, 75.40], [60, 145.8, 65, 30.99, 84.82], [72, 121.5, 25, 24.45, 66.83]];
    const CT = [16.29287, 0.050170, 0.042040, 0.166298, -0.000203, -0.000110, -0.000353, -0.000159, 0.000294];
    const CE = [45.51277, 0.127048, 0.096510, 0.452485, -0.000556, -0.000282, -0.000964, -0.000351, 0.000804];
    const MON = ['1', 'A', 'B', 'C', 'A*C', 'B*C', 'A^2', 'B^2', 'C^2'];
    const terms = (A, B, C) => [1, A, B, C, A * C, B * C, A * A, B * B, C * C];
    const pred = (c) => (A, B, C) => terms(A, B, C).reduce((s, t, i) => s + c[i] * t, 0);
    const sse = (c, col) => RUNS.reduce((s, r) => s + (pred(c)(r[0], r[1], r[2]) - r[col]) ** 2, 0);
    const LO = [48, 97.2, 25], HI = [72, 145.8, 65];
    // The tool's own least-squares fit of the same nine terms is the floor any printed equation must beat.
    const best = (col) => {
      const lines = RUNS.map((r) => terms(r[0], r[1], r[2]).map((v, i) => `(${v})*c${i}`).join(' + ') + ` - (${r[col]})`).join('\n');
      const P = O.compileProblem(lines, 'lsq', '');
      const run = O.levenbergMarquardt(P.res.r, P.res.jac, Array(9).fill(0), { maxIter: 600, gtol: 1e-14 });
      return { sse: 2 * run.f, converged: run.converged };
    };
    const bT = best(3), bE = best(4);
    check('opt (turbine RSM 2026): the nine-coefficient least-squares fit converges for both responses', bT.converged && bE.converged);
    h.rel('opt (turbine RSM 2026): best possible torque sum of squares', bT.sse, 0.012121, 0.02);
    h.rel('opt (turbine RSM 2026): best possible efficiency sum of squares', bE.sse, 0.063139, 0.02);
    // Control: the printed torque equation IS the fit (within 5 % of the floor).
    h.rel('opt (turbine RSM 2026): printed torque equation sum of squares', sse(CT, 3), 0.0127834, 0.01);
    check('opt (turbine RSM 2026): the printed torque equation is within 6 per cent of the best possible fit', sse(CT, 3) / bT.sse < 1.06);
    // The printed efficiency equation misses every run on the same side.
    const rE = RUNS.map((r) => pred(CE)(r[0], r[1], r[2]) - r[4]);
    check('opt (turbine RSM 2026): the printed efficiency equation is below all fifteen of its own runs', rE.every((v) => v < 0) && Math.min(...rE) > -0.8 && Math.max(...rE) < -0.4);
    check(`opt (turbine RSM 2026): its sum of squares is ${(sse(CE, 4) / bE.sse).toFixed(0)} times the best possible`, sse(CE, 4) / bE.sse > 80 && sse(CE, 4) / bE.sse < 95);
    // One coefficient is enough: refit the A term alone and the fit reaches the nine-coefficient floor.
    const one = (c, col, i) => { let num = 0, den = 0; for (const r of RUNS) { const t = terms(r[0], r[1], r[2]); const rest = t.reduce((a, v, j) => a + (j === i ? 0 : c[j] * v), 0); num += (r[col] - rest) * t[i]; den += t[i] * t[i]; } const c2 = c.slice(); c2[i] = num / den; return c2; };
    const CR = one(CE, 4, 1);
    h.near('opt (turbine RSM 2026): refitting the A coefficient alone gives 0.137015', CR[1], 0.137015, 2e-5);
    check('opt (turbine RSM 2026): that one change reaches the nine-coefficient floor to within 1 per cent', sse(CR, 4) / bE.sse < 1.01);
    let runnerUp = Infinity;
    for (let i = 0; i < 9; i++) if (i !== 1) runnerUp = Math.min(runnerUp, sse(one(CE, 4, i), 4));
    check('opt (turbine RSM 2026): no other single coefficient gets within a factor of 2.5 of the floor', runnerUp / bE.sse > 2.5);
    // Maximise each surface inside the design box with the bounded solver.
    const maxIn = (c) => {
      const P = O.compileProblem('-(' + c.map((v, i) => `(${v})*${MON[i]}`).join(' + ') + ')', 'min', '', ['A', 'B', 'C']);
      let b = null;
      for (const st of [[60, 121.5, 45], [48, 97.2, 65], [72, 145.8, 65], [52, 112, 65]]) { const r = O.runMethod(P, 'lbfgsb', st, LO, HI, { gtol: 1e-13, maxIter: 3000 }); if (!b || r.f < b.f) b = r; }
      return { x: b.x, v: -b.f };
    };
    const mT = maxIn(CT), mE = maxIn(CE), mR = maxIn(CR);
    h.near('opt (turbine RSM 2026): printed torque surface peaks at 31.2266 N m', mT.v, 31.22664, 1e-3);
    h.near('opt (turbine RSM 2026): printed efficiency surface peaks at 84.817 %, below the reported 85.31', mE.v, 84.81708, 1e-3);
    check('opt (turbine RSM 2026): the printed efficiency surface cannot reach the reported optimum anywhere in the box', mE.v < 85.31);
    h.near('opt (turbine RSM 2026): the repaired efficiency surface peaks at 85.3135 %', mR.v, 85.3135, 2e-3);
    h.near('opt (turbine RSM 2026): the repaired surface at the reported point gives 85.308 %', pred(CR)(52.02, 112.49, 64.99), 85.3078, 2e-3);
    // Both printed surfaces are still climbing at the highest angle tested, so the optimum is on the bound.
    const dC = (c, A, B, C) => c[3] + c[4] * A + c[5] * B + 2 * c[8] * C;
    check('opt (turbine RSM 2026): both surfaces have a positive slope in the nozzle angle at 65 degrees', dC(CT, 52.02, 112.49, 65) > 0 && dC(CE, 52.02, 112.49, 65) > 0);
    check('opt (turbine RSM 2026): both solvers put the nozzle angle on its 65 degree bound', Math.abs(mT.x[2] - 65) < 1e-6 && Math.abs(mE.x[2] - 65) < 1e-6);
  }
};
