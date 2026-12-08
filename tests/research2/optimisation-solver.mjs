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

// sum(i, a, b, ...) and prod shorthand, 50 variables (scipy rosen, rosen_der, minimize, numpy)
{ const n = 50, P = O.compileProblem(`sum(i, 1, ${n - 1}, 100*(x[i+1]-x[i]^2)^2 + (1-x[i])^2)`, 'min', '');
  yes(P.n === 50 && P.names[0] === 'x1' && P.names[9] === 'x10' && P.names[49] === 'x50', '50 variables in number order from sum(i,...)');
  const x = Array.from({ length: n }, (_, i) => 0.3 + 0.05 * i);
  close(P.f(x), 17871.525, 1e-6, 'sum-form 50-D Rosenbrock value (scipy rosen)');
  const g = P.grad(x); close(g[0], -32.6, 1e-8, 'gradient x1 (scipy rosen_der)'); close(g[1], 11.85, 1e-8, 'gradient x2'); close(g[25], 358.65, 1e-8, 'gradient x26'); close(g[49], -908, 1e-8, 'gradient x50');
  for (const m of ['lbfgsb', 'bfgs', 'cg']) { const r = O.runMethod(P, m, Array(n).fill(-1.2), Array(n).fill(-Infinity), Array(n).fill(Infinity), { gtol: 1e-8 }); yes(r.x.every((v) => Math.abs(v - 1) < 1e-5) && r.f < 1e-9, `50-D Rosenbrock reaches all ones with ${m}`); } }
{ const n = 30, P = O.compileProblem(`sum(i, 1, ${n}, i*x[i]^2)`, 'min', `sum(i, 1, ${n}, x[i]) = 1`); const r = O.runMethod(P, 'auglag', Array(n).fill(0.1), Array(n).fill(-Infinity), Array(n).fill(Infinity));
  const H = Array.from({ length: n }, (_, i) => 1 / (i + 1)).reduce((a, b) => a + b, 0);
  close(r.f, 1 / H, 1e-7, 'weighted squares on a sum constraint, n = 30 (exact 1/H_30 = 0.25031370)'); close(r.x[0], 1 / H, 1e-6, 'x1 = 1/H'); close(r.x[29], 1 / (30 * H), 1e-6, 'x30 = 1/(30 H)'); close(r.lambda.eq[0], 2 / H, 1e-5, 'multiplier = 2/H'); }
{ const P = O.compileProblem('prod(i, 1, 5, 0.2*i + x[i])', 'min', '', ['x1', 'x2', 'x3', 'x4', 'x5']); close(P.f([1, 1, 1, 1, 1]), 9.6768, 1e-9, 'prod shorthand (numpy.prod)'); }
{ const nm = Array.from({ length: 20 }, (_, i) => 'x' + (i + 1)), c = Array.from({ length: 20 }, (_, i) => Math.cos(i + 1));
  const P = O.compileProblem('sum(i, 1, 19, (x[i+1]-x[i])^2 + sin(x[i]))', 'min', '', nm); close(P.f(c), 8.89591523116334, 1e-9, 'nested index arithmetic x[i+1]-x[i] (numpy)'); }
{ const P = O.compileProblem('sum(i, 1, 3, sum(j, 1, i, x[j]*i))', 'min', ''); close(P.f([1, 2, 3]), 1 * 1 + 2 * (1 + 2) + 3 * (1 + 2 + 3), 1e-12, 'nested sums with j up to i (exact 25)'); }
for (const bad of ['sum(i, 1, 3)', 'sum(i, 1, x, x[i])', 'x[i]', 'sum(1, 1, 3, x[i])']) { try { O.compileProblem(bad, 'min', ''); yes(false, `"${bad}" is refused`); } catch (e) { yes(/sum|whole|index|bracket/i.test(e.message), `"${bad}" gives a plain message`); } }
try { O.compileProblem(Array.from({ length: 51 }, (_, i) => `x${i + 1}^2`).join('+'), 'min', ''); yes(false, '51 variables refused'); } catch (e) { yes(/50/.test(e.message), '51 variables gives a message about the limit of 50'); }
yes(/Nelder-Mead/.test(O.varWarning(20, 'nelder-mead')) && O.varWarning(20, 'bfgs') === null && O.varWarning(5, 'nelder-mead') === null, 'Nelder-Mead warning above 12 variables only');
process.exit(fails ? 1 : 0);
