// Checks for src/lib/sci/swarm-intelligence.ts (node tests/eqviz2/swarm-intelligence.mjs)
import assert from 'node:assert/strict';
import * as S from '../../src/lib/sci/swarm-intelligence.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m}: got ${a}, want ${b}`);
const F = Object.fromEntries(S.FUNCS.map((f) => [f.id, f])), O = (fn, o = {}) => ({ n: 30, w: 0.72, c1: 1.49, c2: 1.49, iters: 100, lo: fn.lo, hi: fn.hi, vmax: 0, ...o });
// 1. test functions at their published minima and some known values
near(F.sphere.f(0, 0), 0, 0, 'sphere'); near(F.sphere.f(3, 4), 25, 1e-12, 'sphere(3,4)');
near(F.rosenbrock.f(1, 1), 0, 0, 'Rosenbrock minimum'); near(F.rosenbrock.f(0, 0), 1, 1e-12, 'Rosenbrock(0,0) = 1'); near(F.rosenbrock.f(-1, 1), 4, 1e-12, 'Rosenbrock(-1,1) = 4');
near(F.rastrigin.f(0, 0), 0, 1e-12, 'Rastrigin minimum'); near(F.rastrigin.f(1, 1), 2, 1e-12, 'Rastrigin(1,1) = 2'); near(F.rastrigin.f(0.5, 0.5), 40.5, 1e-9, 'Rastrigin(0.5,0.5) = 40.5');
near(F.ackley.f(0, 0), 0, 1e-12, 'Ackley minimum'); near(F.himmelblau.f(0, 0), 170, 1e-12, 'Himmelblau(0,0) = 170');
for (const [x, y] of F.himmelblau.at) near(F.himmelblau.f(x, y), 0, 1e-4, `Himmelblau minimum at (${x}, ${y})`);
// 2. PSO converges on easy functions, best never gets worse
{ const r = S.rng(1), run = S.runPSO(F.sphere.f, O(F.sphere), r); ok(run.best.at(-1) < 1e-8, `sphere reaches ${run.best.at(-1)}`); ok(run.best.every((v, i) => i === 0 || v <= run.best[i - 1]), 'best value never increases'); ok(run.frames.length === 101 && run.frames[0].length === 180 && run.evals === 3030, 'frames and evaluation count');
  const g = S.runPSO(F.rosenbrock.f, O(F.rosenbrock, { iters: 300 }), r); ok(g.best.at(-1) < 1e-3, `Rosenbrock reaches ${g.best.at(-1)}`);
  const h = S.runPSO(F.himmelblau.f, O(F.himmelblau), r); ok(h.best.at(-1) < 1e-6, 'Himmelblau: one of the four minima found'); const a = S.runPSO(F.ackley.f, O(F.ackley), r); ok(a.best.at(-1) < 1e-3, 'Ackley found'); }
// 3. stability: the standard settings are stable, w = 1.3 makes the swarm fly apart
near(S.stableLimit(0.72), 24 * (1 - 0.5184) / (7 - 3.6), 1e-12, 'Poli limit at w = 0.72'); ok(S.isStable(0.7298, 1.49618, 1.49618), 'Clerc-Kennedy constriction settings are stable'); ok(!S.isStable(1.3, 1.49, 1.49) && !S.isStable(0.9, 1.5, 1.5) && S.stableLimit(1.2) === 0, 'w above 1 or too large a pull is not stable');
{ const r = S.rng(2), good = S.runPSO(F.sphere.f, O(F.sphere), r), bad = S.runPSO(F.sphere.f, O(F.sphere, { w: 1.3 }), r); ok(good.spread.at(-1) < good.spread[0] * 1e-2, 'stable swarm collapses'); ok(bad.spread.at(-1) > bad.spread[0] * 1e3, `w = 1.3: spread grows from ${bad.spread[0].toFixed(2)} to ${bad.spread.at(-1).toExponential(1)}`);
  const lim = S.runPSO(F.sphere.f, O(F.sphere, { w: 1.3, vmax: 0.1 }), r); ok(lim.spread.at(-1) < 100 * 10, 'a speed limit keeps a runaway swarm finite'); }
// 4. Rastrigin traps small swarms in a local minimum (many local minima near each integer)
{ const r = S.rng(3), small = S.psoSuccess(F.rastrigin, O(F.rastrigin, { n: 5 }), 100, 1e-3, r), big = S.psoSuccess(F.rastrigin, O(F.rastrigin, { n: 60 }), 100, 1e-3, r); ok(small.rate < 0.5, `5 particles on Rastrigin: success ${small.rate}`); ok(big.rate > 0.8, `60 particles on Rastrigin: success ${big.rate}`); ok(small.median > 0.5, `typical stuck value ${small.median} (next local minimum is 0.9950)`); near(F.rastrigin.f(1, 0), 1, 1e-12, 'Rastrigin(1,0) = 1: a local minimum sits near each integer'); }
{ const r = S.rng(4), pso = S.runPSO(F.sphere.f, O(F.sphere), r).best.at(-1), rnd = S.randomSearchCurve(F.sphere.f, O(F.sphere), 9, r).at(-1); ok(rnd > pso * 1e3, `random search ${rnd} vs swarm ${pso}`); }
ok(S.runPSO((x, y) => (x > 1 ? NaN : x * x + y * y), O(F.sphere), S.rng(5)).best.at(-1) < 1e-6, 'NaN values are treated as bad, not as best');
// 5. input checks
ok(S.checkPso(O(F.sphere)) === null && S.checkPso(O(F.sphere, { n: 1 })) !== null && S.checkPso(O(F.sphere, { w: 3 })) !== null && S.checkPso(O(F.sphere, { lo: 2, hi: 1 })) !== null && S.checkPso(O(F.sphere, { iters: 0 })) !== null, 'PSO input checks');
ok(S.checkBridge({ ants: 300, ratio: 2, alpha: 2, beta: 0, rho: 0.02, head: 0 }) === null && S.checkBridge({ ants: 5, ratio: 2, alpha: 2, beta: 0, rho: 0, head: 0 }) !== null && S.checkBridge({ ants: 300, ratio: 0.5, alpha: 2, beta: 0, rho: 0, head: 0 }) !== null, 'bridge input checks');
ok(S.checkAco({ ants: 20, iters: 100, alpha: 1, beta: 1, rho: 0.1 }) === null && S.checkAco({ ants: 0, iters: 100, alpha: 1, beta: 1, rho: 0.1 }) !== null && S.checkAco({ ants: 20, iters: 100, alpha: 1, beta: 1, rho: 2 }) !== null, 'ACO input checks');
// 6. double bridge (Goss et al. 1989; Deneubourg et al. 1990): the colony picks the shorter branch, equal branches give a coin flip, no pheromone gives chance
{ const r = S.rng(6), base = { ants: 300, ratio: 2, alpha: 2, beta: 0, rho: 0.02, head: 0 };
  const a = S.bridgeStats(base, 200, r); ok(a.shortWins > 0.9 && a.mean > 0.85, `ratio 2: the short branch wins ${a.shortWins} of colonies, mean share ${a.mean}`);
  const b = S.bridgeStats({ ...base, ratio: 1, ants: 1000 }, 400, r); ok(b.shortWins > 0.35 && b.shortWins < 0.65, `equal branches: either can win (${b.shortWins})`); ok(b.shares.filter((v) => v > 0.8 || v < 0.2).length / 400 > 0.9, 'equal branches: colonies commit to one branch (bimodal)');
  const c = S.bridgeStats({ ...base, alpha: 0 }, 300, r); near(c.mean, 0.5, 0.05, 'alpha = 0: no pheromone effect, half and half');
  const d = S.bridgeStats({ ...base, alpha: 0, beta: 2 }, 300, r); near(d.mean, 4 / 5, 0.05, 'beta = 2, ratio 2: chance 2^2 / (1 + 2^2) = 0.8 for the short branch');
  const lock = S.bridgeStats({ ...base, rho: 0, head: 30 }, 300, r); ok(lock.shortWins < 0.1, `no evaporation + a trail on the long branch: the colony stays there (${lock.shortWins})`);
  const free = S.bridgeStats({ ...base, rho: 0.05, head: 30 }, 300, r); ok(free.shortWins > 0.8, `with 5 % evaporation it escapes (${free.shortWins})`);
  const run = S.runBridge(base, r); ok(run.choice.length === 300 && run.running.at(-1) === run.shortShare && run.tauS.length > 300, 'run shapes'); ok(S.runBridge({ ...base, rho: 1 }, r).tauS.every((v) => v <= 300), 'pheromone is bounded'); }
// 7. the graph: Dijkstra against brute force on small graphs
function brute(g) { let best = Infinity; const seen = new Array(g.n).fill(false); const go = (u, len) => { if (len >= best) return; if (u === g.dst) { best = len; return; } seen[u] = true; for (const { to, e } of g.adj[u]) if (!seen[to]) go(to, len + g.edges[e].len); seen[u] = false; }; go(g.src, 0); return best; }
for (const seed of [1, 2, 3, 4, 5, 6]) { const g = S.makeGraph(9, seed), d = S.dijkstra(g); near(d.len, brute(g), 1e-12, `Dijkstra equals brute force, seed ${seed}`); ok(d.path[0] === g.src && d.path.at(-1) === g.dst, 'path runs from source to target'); }
for (const seed of [1, 2, 3, 7, 11]) ok(Number.isFinite(S.dijkstra(S.makeGraph(30, seed)).len), `graph with 30 nodes (seed ${seed}) is connected`);
// 8. ant colony on the graph: pheromone plus a little length information converges; ants with no information wander
{ const g = S.makeGraph(24, 5), opt = S.dijkstra(g).len, r = S.rng(8);
  const run = S.runACO(g, { ants: 20, iters: 100, alpha: 1, beta: 1, rho: 0.1 }, r); ok(run.bestPath[0] === g.src && run.bestPath.at(-1) === g.dst, 'best path goes from source to target'); let len = 0; for (let i = 0; i + 1 < run.bestPath.length; i++) { const e = g.adj[run.bestPath[i]].find((q) => q.to === run.bestPath[i + 1]); ok(!!e, 'consecutive path nodes are joined by an edge'); len += g.edges[e.e].len; } near(len, run.bestLen, 1e-9, 'best length is the sum of its edges'); ok(run.bestLen >= opt - 1e-9, 'never shorter than the true shortest path'); ok(run.best.every((v, i) => i === 0 || v <= run.best[i - 1] + 1e-12), 'best-so-far never gets longer');
  ok(S.acoSuccess(g, { ants: 20, iters: 100, alpha: 1, beta: 1, rho: 0.1 }, 40, r) > 0.5, 'alpha 1, beta 1, evaporation 0.1: most colonies converge');
  ok(S.acoSuccess(g, { ants: 20, iters: 100, alpha: 0, beta: 0, rho: 0.5 }, 40, r) < 0.1, 'alpha 0, beta 0: ants wander at random and do not converge');
  const lock = S.acoSuccess(g, { ants: 20, iters: 100, alpha: 3, beta: 0, rho: 0 }, 40, r), good = S.acoSuccess(g, { ants: 20, iters: 100, alpha: 1, beta: 1, rho: 0.1 }, 40, r); ok(lock < good - 0.3, `no evaporation, strong pull: locks in early (${lock} against ${good})`); }
console.log(`swarm-intelligence: ${n} checks passed`);
