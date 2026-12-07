// Checks for src/lib/sci/optimisation-solver.ts against scipy.optimize results and exact textbook answers.
import * as O from '../../src/lib/sci/optimisation-solver.ts';
let fails = 0;
const close = (a, b, tol, msg) => { const ok = Math.abs(a - b) <= tol; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg} (${a} vs ${b})`); if (!ok) fails++; };
const yes = (ok, msg) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); if (!ok) fails++; };
const ros = O.compileProblem('(1-x)^2 + 100*(y-x^2)^2', 'min', '');
const INF = [-Infinity, -Infinity], PINF = [Infinity, Infinity];
yes(ros.symbolic && ros.gradText.length === 2, 'Rosenbrock has a symbolic gradient');
{ const g = ros.grad([-1.2, 1]); close(g[0], -215.6, 1e-9, 'Rosenbrock gradient x (scipy rosen_der)'); close(g[1], -88, 1e-9, 'Rosenbrock gradient y'); }
for (const m of ['nelder-mead', 'bfgs', 'cg', 'lbfgsb']) {
  const r = O.runMethod(ros, m, [-1.2, 1], INF, PINF, { gtol: 1e-9 });
  close(Math.hypot(r.x[0] - 1, r.x[1] - 1), 0, m === 'cg' ? 1e-4 : 1e-5, `Rosenbrock ${m} reaches (1, 1) like scipy`);
}
{ const lsq = O.compileProblem('10*(y-x^2)\n1-x', 'lsq', ''); const r = O.runMethod(lsq, 'lm', [-1.2, 1], INF, PINF); close(r.x[0], 1, 1e-8, 'Levenberg-Marquardt Rosenbrock x (scipy least_squares)'); close(r.f, 0, 1e-12, 'LM cost'); }
{ const him = O.compileProblem('(x^2+y-11)^2 + (x+y^2-7)^2', 'min', '');
  const res = O.multiStart(him, 'bfgs', [0, 0], INF, PINF, 40, 7, 5);
  const want = [[3, 2], [-2.80511809, 3.13131251], [-3.77931026, -3.283186], [3.58442834, -1.84812653]];
  yes(res.minima.length === 4, `Himmelblau multi-start finds 4 minima (found ${res.minima.length})`);
  for (const w of want) yes(res.minima.some((m) => Math.hypot(m.x[0] - w[0], m.x[1] - w[1]) < 1e-5), `Himmelblau minimum near (${w[0]}, ${w[1]}) (scipy)`);
  const again = O.multiStart(him, 'bfgs', [0, 0], INF, PINF, 40, 7, 5);
  yes(JSON.stringify(again.minima.map((m) => m.count)) === JSON.stringify(res.minima.map((m) => m.count)), 'multi-start is reproducible with the same seed');
}
{ const P = O.compileProblem('(x-3)^2 + (y-2)^2', 'min', 'x^2 + y^2 <= 4\nx + 2*y <= 3.2');
  const r = O.runMethod(P, 'auglag', [0.5, 0.5], [0, 0], PINF); const s = O.describeSolution(P, 'auglag', r, [0, 0], PINF);
  close(r.x[0], 1.88963997, 1e-6, 'constrained x (scipy SLSQP)'); close(r.x[1], 0.65518001, 1e-6, 'constrained y'); close(r.f, 3.0414401842, 1e-6, 'constrained f');
  yes(s.maxViolation < 1e-8, 'constraints satisfied'); yes(s.kind === 'minimum', 'second-order check says minimum');
  // Both constraints are active; multipliers from numpy.linalg.solve of grad f = sum(lambda_i grad c_i).
  close(s.lambda.ineq[0], 0.28036877, 1e-5, 'multiplier of the circle (numpy)'); close(s.lambda.ineq[1], 1.16112797, 1e-5, 'multiplier of the line (numpy)');
}
{ const P = O.compileProblem('x^2 + y^2', 'min', 'x + y = 1'); const r = O.runMethod(P, 'auglag', [0, 0], INF, PINF);
  close(r.x[0], 0.5, 1e-7, 'Lagrange example x'); close(r.lambda.eq[0], 1, 1e-6, 'Lagrange multiplier = 1 (exact: grad f = lambda grad h)'); }
{ const P = O.compileProblem('2*(x*y+y*z+x*z)', 'min', 'x*y*z = 1'); const r = O.runMethod(P, 'auglag', [2, 1, 0.5], [0.01, 0.01, 0.01], [Infinity, Infinity, Infinity]);
  close(r.f, 6, 1e-6, 'box of volume 1: minimum surface is the cube, area 6'); close(r.lambda.eq[0], 4, 1e-4, 'box multiplier = 4 (exact)'); }
{ const r = O.runMethod(ros, 'lbfgsb', [-1.2, 1], [-2, -2], [0.5, 2], { gtol: 1e-10 }); close(r.x[0], 0.5, 1e-6, 'bounded Rosenbrock x at its bound (scipy L-BFGS-B)'); close(r.x[1], 0.25, 1e-5, 'bounded Rosenbrock y'); close(r.f, 0.25, 1e-6, 'bounded f'); }
{ const sad = O.compileProblem('x^2 - y^2', 'min', ''); const s = O.describeSolution(sad, 'bfgs', { x: [0, 0], f: 0, iterations: 0, converged: true, message: '', history: [], gradNorm: 0, nfev: 0 }, INF, PINF); yes(s.kind === 'saddle', 'Hessian eigenvalues flag a saddle'); close(s.hessEig[0], -2, 1e-5, 'saddle eigenvalue -2'); }
{ const e = O.eigSym([[2, 1], [1, 2]]); close(e.values[0], 1, 1e-12, 'eigSym 1'); close(e.values[1], 3, 1e-12, 'eigSym 3'); }
try { O.compileProblem('x+', 'min', ''); yes(false, 'bad formula throws'); } catch (e) { yes(/ends too soon|Unexpected/.test(e.message), 'bad formula gives a plain message'); }
try { O.runMethod(O.compileProblem('x^2', 'min', 'x >= 1'), 'bfgs', [3], [-Infinity], [Infinity]); yes(false, 'method without constraints throws'); } catch (e) { yes(/constraints/.test(e.message), 'unsupported method gives a plain message'); }
{ const P = O.compileProblem('max(x,1)^2 + abs(x)', 'min', ''); yes(!P.symbolic, 'min() falls back to finite-difference gradient'); }
process.exit(fails ? 1 : 0);
