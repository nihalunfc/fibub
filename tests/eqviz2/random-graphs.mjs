// Checks for src/lib/sci/random-graphs.ts (node tests/eqviz2/random-graphs.mjs)
import assert from 'node:assert/strict';
import * as R from '../../src/lib/sci/random-graphs.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const near = (a, b, t, m) => ok(Math.abs(a - b) <= t, `${m}: ${a} vs ${b}`);

// 1. Giant component fraction: S = 1 - exp(-cS). c = 2 gives 0.7968121300; c = 3 gives 0.9404798; c <= 1 gives 0.
near(R.giantFraction(2), 0.7968121300200, 1e-9, 'S(2)');
near(R.giantFraction(3), 0.9404798, 1e-6, 'S(3)');
near(R.giantFraction(1), 0, 0, 'S(1)'); near(R.giantFraction(0.5), 0, 0, 'S(0.5)');
{ const S = R.giantFraction(1.5); near(S, 1 - Math.exp(-1.5 * S), 1e-12, 'fixed point at c=1.5'); ok(S > 0.58 && S < 0.59, 'S(1.5) about 0.583'); }
// 2. Connectivity limit and isolated vertices
near(R.pConnectedLimit(0), Math.exp(-1), 1e-15, 'P(connected) at x = 0 is 1/e'); ok(R.pConnectedLimit(6) > 0.99 && R.pConnectedLimit(-2) < 1e-3, 'limit tends to 1 and 0');
near(R.expectedIsolated(1000, Math.log(1000) / 1000), 1, 0.02, 'about one isolated vertex at p = ln n / n');
// 3. G(n,p) sampling: edge count, triangles, and the giant component, averaged over seeds
{ let e = 0, t = 0; const reps = 300; for (let s = 1; s <= reps; s++) { const g = R.erdosRenyi(60, 0.2, R.rng(s)); e += R.edgeCount(g); t += R.triangles(g); }
  near(e / reps / (60 * 59 / 2 * 0.2), 1, 0.02, 'mean edges = C(n,2) p'); near(t / reps / R.expectedTriangles(60, 0.2), 1, 0.04, 'mean triangles = C(n,3) p^3'); }
{ let f = 0; const reps = 12; for (let s = 1; s <= reps; s++) f += R.components(R.erdosRenyi(5000, 2 / 4999, R.rng(s))).largest / 5000; near(f / reps, R.giantFraction(2), 0.01, 'giant fraction of G(5000, 2/n)'); }
{ const c = R.components(R.erdosRenyi(5000, 0.5 / 4999, R.rng(3))); ok(c.largest < 120, 'subcritical c = 0.5: largest piece is tiny (' + c.largest + ')'); }
// 3b. Coupled G(n,p): raising p only adds edges, and the edge count still follows C(n,2) p
{ const u = R.pairUniforms(80, R.rng(7)), a = R.erdosRenyiCoupled(80, 0.05, u), b = R.erdosRenyiCoupled(80, 0.1, u);
  ok(a.adj.every((l, v) => l.every((w) => b.adj[v].includes(w))), 'the graph at p = 0.05 sits inside the graph at p = 0.1'); near(R.edgeCount(b) / (80 * 79 / 2), 0.1, 0.03, 'coupled edge density'); ok(R.edgeCount(R.erdosRenyiCoupled(80, 0, u)) === 0 && R.edgeCount(R.erdosRenyiCoupled(80, 1.01, u)) === 3160, 'p = 0 is empty, p = 1 is complete'); }
// 4. Components on a hand-made graph
{ const g = { n: 6, adj: [[1], [0, 2], [1], [4], [3], []] }; const c = R.components(g); ok(c.count === 3 && c.largest === 3 && c.isolated === 1 && c.sizes.join() === '3,2,1', 'components of two paths and a point'); }
// 5. Watts-Strogatz: ring clustering 3(k-2)/(4(k-1)), exact ring path length, rewiring keeps the edge count
{ const g = R.wattsStrogatz(1000, 10, 0, R.rng(1)); near(R.clustering(g), 2 / 3, 1e-12, 'C(0) for k = 10'); near(R.ringClustering(10), 2 / 3, 1e-15, 'formula');
  near(R.avgPath(g, R.rng(1)).mean, R.ringPathExact(1000, 10), 1e-9, 'ring mean path from BFS equals the closed form'); near(R.ringPathExact(1000, 10), 50.45, 0.1, 'about n / 2k = 50');
  const h = R.wattsStrogatz(1000, 10, 0.1, R.rng(2)); ok(R.edgeCount(h) === R.edgeCount(g), 'rewiring keeps 5000 edges'); ok(R.avgPath(h, R.rng(1)).mean < 10 && R.clustering(h) > 0.45, 'beta = 0.1: short paths, still clustered (L ' + R.avgPath(h, R.rng(1)).mean.toFixed(2) + ', C ' + R.clustering(h).toFixed(3) + ')');
  near(R.clustering(R.wattsStrogatz(1000, 10, 1, R.rng(3))), 0.01, 0.01, 'beta = 1 is random: C about k/n'); }
// 6. Barabasi-Albert: edge count, mean degree near 2m, exponent near 3, exact degree law sums to 1
{ const g = R.barabasiAlbert(20000, 3, R.rng(5)); near(R.edgeCount(g), 6 + 3 * (20000 - 4), 0, 'edges = C(m+1,2) + m (n - m - 1)'); near(R.meanDegree(g), 6, 0.01, 'mean degree about 2m');
  const deg = R.degrees(g); ok(Math.min(...deg) === 3, 'every vertex has degree >= m'); const f = R.powerLawFit(deg, 6); near(f.gamma, 3, 0.2, 'fitted exponent about 3 (' + f.gamma.toFixed(2) + ')');
  let s = 0; for (let k = 3; k < 2e6; k++) s += R.baDegreeLaw(3, k); near(s, 1, 1e-6, 'BA degree law sums to 1'); near(R.baDegreeLaw(3, 3), 2 * 3 * 4 / (3 * 4 * 5), 1e-15, 'P(m) = 2/(m+2)'); }
// 7. Configuration model: stubs, Molloy-Reed, predicted giant
{ const deg = new Array(1000).fill(3); const r = R.configurationModel(deg, R.rng(4)); ok(R.edgeCount(r.g) + r.loops + r.multi === 1500, 'every stub pair is an edge, a loop or a repeat'); ok(R.components(r.g).largest > 990, '3-regular graph is connected almost surely'); near(R.configGiant(deg), 1, 1e-9, 'predicted giant of a 3-regular graph is everything'); }
near(R.molloyReed(new Array(10).fill(2)).q, 0, 0, '2-regular: Q = 0, no giant'); near(R.configGiant(new Array(10).fill(2)), 0, 1e-9, '2-regular: no giant');
{ const rand = R.rng(8); const deg = Array.from({ length: 20000 }, () => R.poissonSample(2, rand)); near(R.molloyReed(deg).mean, 2, 0.05, 'Poisson degrees have mean 2'); near(R.configGiant(deg), R.giantFraction(2), 0.01, 'Poisson configuration model matches G(n,p): ' + R.configGiant(deg).toFixed(4));
  const gg = R.components(R.configurationModel(deg, R.rng(9)).g).largest / 20000; near(gg, R.configGiant(deg), 0.02, 'measured giant matches the prediction'); }
// 8. Critical window: the largest component at c = 1 grows like n^(2/3), far above log n and far below n
{ const mean = (N) => { let s = 0; const reps = 60; for (let i = 1; i <= reps; i++) s += R.components(R.erdosRenyi(N, 1 / (N - 1), R.rng(1000 * N + i))).largest; return s / reps; };
  const a = mean(1000), b = mean(8000), slope = Math.log(b / a) / Math.log(8); near(slope, 2 / 3, 0.15, 'scaling slope at c = 1 is about 2/3 (' + slope.toFixed(2) + ')'); }
console.log(`random-graphs: ${n} checks passed`);
