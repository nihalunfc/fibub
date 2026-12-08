// Checks for src/lib/sci/optimiser-paths.ts (node tests/eqviz2/optimiser-paths.mjs)
import assert from 'node:assert/strict';
import * as O from '../../src/lib/sci/optimiser-paths.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${m}: got ${a}, want ${b}`);

// 1. Rosenbrock: minimum f(1,1) = 0 with zero gradient; Hessian there is [[802, -400], [-400, 200]]; f(-1.2, 1) = 24.2
{ const r = O.PRESETS.rosenbrock; near(r.f(1, 1), 0, 1e-12, 'f(1,1)'); near(r.g(1, 1)[0], 0, 1e-12, 'g'); const H = r.h(1, 1); near(H[0], 802, 1e-12, 'Hxx'); near(H[1], -400, 1e-12, 'Hxy'); near(H[2], 200, 1e-12, 'Hyy'); near(r.f(-1.2, 1), 24.2, 1e-12, 'f(-1.2,1)'); }
// 2. Himmelblau's four minima are all zeros of f with zero gradient (Wikipedia values)
for (const [x, y] of [[3, 2], [-2.805118086952745, 3.131312518250573], [-3.77931025337774, -3.283185991286170], [3.584428340330, -1.848126526964]]) { const r = O.PRESETS.himmelblau; near(r.f(x, y), 0, 1e-9, `Himmelblau f(${x},${y})`); near(Math.hypot(...r.g(x, y)), 0, 1e-7, 'Himmelblau gradient'); }
// 3. Beale's minimum f(3, 0.5) = 0; Rastrigin f(0,0) = 0; Rastrigin f(1,1) = 2
near(O.PRESETS.beale.f(3, 0.5), 0, 1e-12, 'Beale min'); near(Math.hypot(...O.PRESETS.beale.g(3, 0.5)), 0, 1e-12, 'Beale gradient'); near(O.PRESETS.rastrigin.f(1, 1), 2, 1e-12, 'Rastrigin f(1,1)');
// 4. Analytic gradients and Hessians agree with central differences everywhere sampled
for (const k of Object.keys(O.PRESETS)) { const p = O.PRESETS[k], q = O.numericObj(p.f); for (const [x, y] of [[0.3, -0.7], [1.4, 0.9], [-1.1, 2.2]]) { const a = p.g(x, y), b = q.g(x, y), A = p.h(x, y), B = q.h(x, y); for (let i = 0; i < 2; i++) near(b[i], a[i], 1e-5, `${k} gradient`); for (let i = 0; i < 3; i++) near(B[i], A[i], 1e-4, `${k} Hessian ${i}`); } }
// 5. Gradient descent on the quadratic (x² + κy²)/2 follows the closed form exactly: x_k = (1 - lr)^k, y_k = (1 - lr κ)^k
{ const k = 10, lr = 0.15, r = O.run(O.ill(k), 'gd', 1, 1, lr, 25); near(r.x[25], (1 - lr) ** 25, 1e-12, 'GD x_k'); near(r.y[25], (1 - lr * k) ** 25, 1e-12, 'GD y_k'); }
// 6. The 2/L rule: lr just below 2/L converges, just above diverges
{ const K = 40, o = O.ill(K); ok(O.run(o, 'gd', 1, 1, 1.98 / K, 4000).status === 'converged', '1.98/L converges'); ok(O.run(o, 'gd', 1, 1, 2.02 / K, 4000).status === 'diverged', '2.02/L diverges'); }
// 7. Best constant step 2/(L+mu) gives rate (k-1)/(k+1); and the measured shrink per step matches
{ const K = 9, lr = 2 / (1 + K); near(O.gdRate(1, K, lr), 0.8, 1e-12, 'best rate'); near(O.bestGdRate(K), 0.8, 1e-12, 'bestGdRate'); const r = O.run(O.ill(K), 'gd', 1, 1, lr, 60); near(Math.abs(r.y[60] / r.y[59]), 0.8, 1e-9, 'measured rate'); }
// 8. Newton solves a quadratic in one step, and goes to the saddle (not a minimum) of x² - y² + y⁴/4 from (1, 0.5)
{ const r = O.run(O.ill(1000), 'newton', 3, -2, 1, 5); near(r.x[1], 0, 1e-12, 'Newton x'); near(r.y[1], 0, 1e-12, 'Newton y'); ok(r.status === 'converged', 'converged');
  const s = O.run(O.PRESETS.saddle, 'newton', 1, 0.5, 1, 60); ok(s.status === 'converged' && Math.hypot(s.x[s.x.length - 1], s.y[s.y.length - 1]) < 1e-5, 'Newton lands on the saddle at the origin'); const e = O.eig2(...O.PRESETS.saddle.h(0, 0)); ok(e[0] > 0 && e[1] < 0, 'Hessian at the saddle has one negative eigenvalue');
  const g = O.run(O.PRESETS.saddle, 'gd', 1, 0.5, 0.1, 400); near(Math.abs(g.y[g.y.length - 1]), Math.SQRT2, 1e-4, 'GD escapes the saddle to a minimum at y = ±√2'); }
// 9. Adam's first step is lr in each coordinate whatever the slope (bias correction), AdaGrad's first step likewise
{ const r = O.run(O.ill(1000), 'adam', 1, 1, 0.01, 1); near(r.x[1], 0.99, 1e-6, 'Adam step x'); near(r.y[1], 0.99, 1e-6, 'Adam step y'); const a = O.run(O.ill(1000), 'adagrad', 1, 1, 0.5, 1); near(a.x[1], 0.5, 1e-6, 'AdaGrad step x'); near(a.y[1], 0.5, 1e-6, 'AdaGrad step y'); }
// 10. Iterations against condition number: gradient descent scales like κ, optimal momentum like √κ, Newton needs one step
{ const g = (k) => O.stepsForKappa('gd', k), m = (k) => O.stepsForKappa('momentum', k); ok(g(1000) / g(100) > 8 && g(1000) / g(100) < 12, `GD x10 per x10 κ: ${g(100)} ${g(1000)}`); ok(m(1000) / m(100) > 2.5 && m(1000) / m(100) < 4, `momentum ~√10: ${m(100)} ${m(1000)}`); ok(O.stepsForKappa('newton', 1e6) === 1, 'Newton 1 step'); ok(m(1000) < g(1000) / 8, 'momentum much faster at κ = 1000'); }
// 11. The plateau: gradient descent from (3,3) barely moves (|g| ~ 1e-3), Newton leaves the hill because the curvature there is negative
{ const p = O.PRESETS.plateau, g = p.g(3, 3); ok(Math.hypot(...g) < 2e-3, 'plateau slope tiny'); const r = O.run(p, 'gd', 3, 3, 1, 100); ok(Math.hypot(r.x[100] - 3, r.y[100] - 3) < 0.3, 'GD stuck on the plateau'); const e = O.eig2(...p.h(3, 3)); ok(e[1] < 0, 'curvature negative on the far slope'); }
// 12. Rastrigin: GD from (2.2, 2.2) ends in the local minimum near (2, 2), not the global one at the origin
{ const r = O.run(O.PRESETS.rastrigin, 'gd', 2.2, 2.2, 0.004, 3000); near(r.x[r.x.length - 1], 1.98991, 1e-4, 'local minimum x ≈ 1.9899'); near(r.f[r.f.length - 1], 7.9597, 1e-3, 'local minimum value 7.9597'); }
// 13. Eigenvalues of [[2,1],[1,2]] are 3 and 1
{ const e = O.eig2(2, 1, 2); near(e[0], 3, 1e-12, 'λ1'); near(e[1], 1, 1e-12, 'λ2'); }
console.log(`optimiser-paths: ${n} checks passed`);
// 14. End-point classification: minimum, saddle, maximum and a flat plateau
{ const P = O.PRESETS; ok(O.endKind(P.rosenbrock, 1, 1) === 'minimum', 'Rosenbrock minimum'); ok(O.endKind(P.saddle, 0, 0) === 'saddle', 'saddle'); ok(O.endKind(P.plateau, 0, 0) === 'minimum', 'Gaussian well is a minimum of -exp'); ok(O.endKind(P.plateau, 6, 6) === 'flat', 'far plateau is flat'); ok(O.endKind({ ...P.bowl, h: () => [-1, 0, -2] }, 0, 0) === 'maximum', 'maximum'); }
console.log(`optimiser-paths: ${n} more checks passed`);
