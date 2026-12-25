// Checks for src/lib/sci/replicator-dynamics.ts (node tests/eqviz2/replicator-dynamics.mjs)
import assert from 'node:assert/strict';
import * as R from '../../src/lib/sci/replicator-dynamics.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${m}: got ${a}, want ${b}`);
const rps = (w, l) => [[0, -l, w], [w, 0, -l], [-l, w, 0]];
const prod = (x) => x[0] * x[1] * x[2];
const inner = (r) => r.points.find((p) => p.support.length === r.points[0].x.length);

// 1. Hawk-Dove with V = 2, C = 4: A = [[(V-C)/2, V], [0, V/2]]; the mixed rest point has V/C = 1/2 hawks, is stable and an ESS
{ const r = R.restPoints([[-1, 2], [0, 1]]); const m = r.points.find((p) => p.support.length === 2); near(m.x[0], 0.5, 1e-12, 'hawk share V/C'); ok(m.kind === 'stable node' && m.ess, 'mixed point stable ESS'); ok(r.points.filter((p) => p.support.length === 1).every((p) => p.kind === 'unstable node' && !p.ess), 'pure corners unstable'); }
// 2. V = 6, C = 4 (V > C): hawks always win, the only stable point is all hawks
{ const r = R.restPoints([[(6 - 4) / 2, 6], [0, 3]]); ok(r.points.length === 2 && r.points[0].kind === 'stable node' && r.points[0].ess, 'V > C: pure hawk ESS'); }
// 3. Prisoner's dilemma [[3,0],[5,1]]: defection (strategy 2) is the only ESS; no interior rest point
{ const r = R.restPoints([[3, 0], [5, 1]]); ok(r.points.length === 2, 'no interior point'); ok(r.points[1].x[1] === 1 && r.points[1].ess && r.points[1].kind === 'stable node', 'defect is stable ESS'); ok(!r.points[0].ess, 'cooperate not ESS'); }
// 4. Stag hunt [[4,0],[3,3]]: interior rest point at (d-b)/(a-b-c+d) = 3/4, an unstable saddle point of the flow between two stable corners that are both ESS
{ const r = R.restPoints([[4, 0], [3, 3]]); const m = r.points.find((p) => p.support.length === 2); near(m.x[0], 0.75, 1e-12, 'stag hunt threshold'); ok(m.kind === 'unstable node' && !m.ess, 'threshold unstable'); ok(r.points[0].ess && r.points[1].ess, 'both pure strategies ESS'); }
// 5. Rock-paper-scissors centre: eigenvalues (l - w)/6 ± i sqrt(3)(w + l)/6 for win w, loss l (w = l = 1: ±0.5774 i, a centre)
for (const [w, l, kind] of [[1, 1, 'centre (neutral cycles)'], [2, 1, 'stable spiral'], [1, 2, 'unstable spiral']]) { const c = inner(R.restPoints(rps(w, l))); near(c.eig[0][0], (l - w) / 6, 1e-6, `Re at w=${w}, l=${l}`); near(Math.abs(c.eig[0][1]), Math.sqrt(3) * (w + l) / 6, 1e-6, 'Im'); ok(c.kind === kind, `kind ${c.kind}`); ok(c.ess === (w > l), 'ESS exactly when win > loss'); }
// 6. The three pure strategies of RPS are saddles with eigenvalues w and -l
{ const r = R.restPoints(rps(2, 1)); ok(r.points.filter((p) => p.support.length === 1).every((p) => p.kind === 'saddle'), 'corners are saddles'); }
// 7. Conservation: for zero-sum RPS the product x1 x2 x3 is constant; RK4 keeps it, Euler does not (spirals outward)
{ const A = rps(1, 1), x0 = [0.5, 0.3, 0.2]; const a = R.trajectory(A, x0, 60, 0.01, 'rk4'), e = R.trajectory(A, x0, 60, 0.05, 'euler'); const dr = Math.abs(prod(a.x[a.x.length - 1]) / prod(x0) - 1), de = Math.abs(prod(e.x[e.x.length - 1]) / prod(x0) - 1);
  ok(dr < 1e-6, `RK4 drift ${dr}`); ok(de > 0.1 && de > 1e5 * dr, `Euler drift ${de} against RK4 ${dr}`); }
// 8. The shares always add to 1, and the stable spiral RPS(2,1) goes to the centre
{ const t = R.trajectory(rps(2, 1), [0.7, 0.2, 0.1], 200, 0.02); const last = t.x[t.x.length - 1]; near(last.reduce((s, v) => s + v, 0), 1, 1e-12, 'sum 1'); for (const v of last) near(v, 1 / 3, 1e-3, 'reaches the centre'); }
// 9. The unstable spiral RPS(1,2) leaves the centre and heads for the edge of the triangle
{ const t = R.trajectory(rps(1, 2), [0.34, 0.33, 0.33], 400, 0.02); const last = t.x[t.x.length - 1]; ok(Math.min(...last) < 0.01, `spirals out: min share ${Math.min(...last)}`); }
// 10. The field vanishes at every rest point found
for (const A of [rps(1, 1), [[-1, 2], [0, 1]], [[4, 0], [3, 3]]]) for (const p of R.restPoints(A).points) near(Math.hypot(...R.field(A, p.x)), 0, 1e-12, 'field zero at rest point');
// 11. Moran process: neutral drift gives 1/N; N = 2 closed form; the fixation chance of a lone invader
{ const A2 = [[1, 1], [1, 1]]; near(R.fixation(20, A2, 0).rhoA, 1 / 20, 1e-12, 'neutral 1/N'); near(R.fixation(20, A2, 0.5).rhoA, 1 / 20, 1e-12, 'equal payoffs: still 1/N');
  const B = [[3, 0], [5, 1]], N = 2, [f, g] = R.moranFitness(2, B, 1, 1); near(R.fixation(N, B, 1).rhoA, 1 / (1 + g / f), 1e-12, 'N = 2 formula');
  const pd = R.fixation(10, B, 0.1); ok(pd.rhoB > 1 / 10 && pd.rhoA < 1 / 10, 'in a prisoner\'s dilemma a lone defector fixes more often than a lone cooperator'); }
// 12. Moran simulation agrees with the exact fixation probability (20000 runs, fixed seed)
{ const A2 = [[2, 0], [3, 1]], N = 8, w = 0.5, ex = R.fixation(N, A2, w).rhoA, rnd = R.mulberry32(7); let wins = 0; const runs = 20000; for (let i = 0; i < runs; i++) if (R.moranRun(N, A2, w, 1, rnd).winner === 'A') wins++; near(wins / runs, ex, 0.06, `simulated ${wins / runs} vs exact ${ex}`); }
// 13. A zero matrix makes every point a rest point: reported as flat, not as an isolated point
{ const r = R.restPoints([[0, 0], [0, 0]]); ok(r.flat, 'flat flagged'); }
// 14. Dominance: in the prisoner's dilemma cooperate is dominated
ok(R.dominated([[3, 0], [5, 1]]).join() === '0', 'cooperate dominated');
console.log(`replicator-dynamics: ${n} checks passed`);
