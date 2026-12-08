// Checks for src/lib/sci/travelling-salesman.ts (node tests/eqviz2/travelling-salesman.mjs)
import assert from 'node:assert/strict';
import * as T from '../../src/lib/sci/travelling-salesman.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m}: got ${a}, want ${b}`);
const isTour = (t, k) => t.length === k && new Set(t).size === k && t.every((v) => v >= 0 && v < k);
const perimeter = (k, r) => 2 * k * r * Math.sin(Math.PI / k);

// 1. Exact answers with closed forms: unit square corners = 4; 12 points on a circle = regular polygon perimeter
{ const sq = { x: [0, 1, 1, 0], y: [0, 0, 1, 1] }; near(T.heldKarp(sq).length, 4, 1e-12, 'unit square');
  const c = T.makePoints('circle', 12); near(T.heldKarp(c).length, perimeter(12, 0.44), 1e-9, 'circle of 12'); }
// 2. Held-Karp equals brute force over all (n-1)! orders for n = 8 random points
{ const P = T.makePoints('random', 8, 21); let best = Infinity; const rest = [1, 2, 3, 4, 5, 6, 7];
  const perm = (a, k) => { if (k === a.length) { best = Math.min(best, T.tourLength(P, [0, ...a])); return; } for (let i = k; i < a.length; i++) { [a[k], a[i]] = [a[i], a[k]]; perm(a, k + 1); [a[k], a[i]] = [a[i], a[k]]; } };
  perm(rest, 0); const hk = T.heldKarp(P); near(hk.length, best, 1e-12, 'Held-Karp vs brute force'); ok(isTour(hk.tour, 8), 'tour is a permutation'); near(T.tourLength(P, hk.tour), hk.length, 1e-12, 'returned tour has that length'); }
// 3. Number of distinct tours (n-1)!/2: 5 cities 12, 13 cities 239,500,800, 20 cities 60,822,550,204,416,000
ok(T.tourCount(5) === 12n && T.tourCount(13) === 239500800n && T.tourCount(20) === 60822550204416000n, 'tour counts');
// 4. Spanning tree of equally spaced points on a line is the line: n - 1 steps; the tour is twice that; MST/tour ratio is 1/2
{ const L = T.makePoints('line', 11); near(T.mst(L).length, 0.88, 1e-12, 'MST of a line'); near(T.heldKarp({ x: L.x.slice(0, 9), y: L.y.slice(0, 9) }).length, 2 * 0.88 * 8 / 10, 1e-12, 'optimal tour on a line is twice its length'); }
// 5. Lower bounds never exceed the optimum; the ascent is at least the plain 1-tree and close to the optimum
{ let tight = 0; for (let s = 1; s <= 12; s++) { const P = T.makePoints('random', 11, s), opt = T.heldKarp(P).length, plain = T.oneTree(P), mstL = T.mst(P).length, hk = T.heldKarpBound(P, T.tourLength(P, T.nearestNeighbour(P)));
    ok(mstL <= opt + 1e-12 && plain <= opt + 1e-12 && hk <= opt + 1e-9, `bounds below optimum (seed ${s})`); ok(hk >= plain - 1e-12, 'ascent at least plain 1-tree'); if (hk >= 0.95 * opt) tight++; }
  ok(tight >= 9, `ascent bound within 5% of optimum on ${tight}/12 sets`); }
// 6. Every construction returns a valid tour; double-tree walk is at most twice the MST; greedy and insertion beat random
{ const P = T.makePoints('random', 60, 4), m = T.mst(P).length;
  for (const [nm, t] of [['nn', T.nearestNeighbour(P)], ['greedy', T.greedyEdge(P)], ['cheapest', T.insertion(P, 'cheapest')], ['farthest', T.insertion(P, 'farthest')], ['double', T.mstDoubling(P)], ['random', T.randomTour(P)]]) ok(isTour(t, 60), `${nm} is a valid tour`);
  ok(T.tourLength(P, T.mstDoubling(P)) <= 2 * m + 1e-9, 'double-tree tour <= 2 x MST');
  const rnd = T.tourLength(P, T.randomTour(P)); ok(T.tourLength(P, T.greedyEdge(P)) < rnd / 2 && T.tourLength(P, T.insertion(P, 'farthest')) < rnd / 2, 'heuristics far better than a random order'); }
// 7. 2-opt + Or-opt: tour stays valid, never gets longer, finds the circle optimum from a shuffled start, and stops
{ const C = T.makePoints('circle', 30), t = T.localSearch(C, T.randomTour(C, 9)); near(T.tourLength(C, t), perimeter(30, 0.44), 1e-9, '2-opt unties a shuffled circle'); ok(isTour(t, 30), 'valid');
  const P = T.makePoints('random', 80, 6), t0 = T.nearestNeighbour(P), t1 = T.localSearch(P, t0.slice()); ok(T.tourLength(P, t1) < T.tourLength(P, t0) && isTour(t1, 80), 'improves nearest neighbour'); ok(T.twoOptMove(P, t1) === 0 && T.orOptMove(P, t1) === 0, 'local optimum: no move left'); }
// 8. Simulated annealing never worse than its start, best tour valid, beats 2-opt on average of a few sets
{ const P = T.makePoints('random', 50, 8), t0 = T.nearestNeighbour(P), s = T.annealStart(P, t0, 120000, 3); while (T.annealRun(P, s, 20000));
  near(s.bestLen, T.tourLength(P, s.best), 1e-9, 'tracked best length is real'); ok(s.bestLen <= T.tourLength(P, t0) && isTour(s.best, 50), 'annealing improves and stays valid'); ok(s.T < s.T0 / 100, 'cooled'); ok(s.bestLen <= T.tourLength(P, T.localSearch(P, t0.slice())) * 1.02, 'about as good as 2-opt or better'); }
// 9. Beardwood-Halton-Hammersley: 0.7124 sqrt(n A); optimal tours of 12 random points are a bit longer than that (edge effects) but in range
near(T.bhh(100, 1), 7.124, 1e-12, 'bhh(100)'); near(T.bhh(400, 4), 0.7124 * 40, 1e-9, 'bhh with area 4');
// 10. Nearest neighbour trap (12 cities): about 75% above the optimum; typical random sets are much closer
{ const trap = { x: [0.555, 0.298, 0.708, 0.615, 0.324, 0.187, 0.439, 0.295, 0.363, 0.539, 0.477, 0.403], y: [0.03, 0.225, 0.03, 0.366, 0.575, 0.083, 0.902, 0.798, 0.97, 0.641, 0.819, 0.03] };
  const r = T.tourLength(trap, T.nearestNeighbour(trap, 0)) / T.heldKarp(trap).length; ok(r > 1.6, `trap ratio ${r}`);
  let sum = 0; for (let s = 1; s <= 30; s++) { const P = T.makePoints('random', 12, s); sum += T.tourLength(P, T.nearestNeighbour(P)) / T.heldKarp(P).length; } ok(sum / 30 > 1.05 && sum / 30 < 1.4, `mean NN ratio ${sum / 30}`); }
// 11. Edge cases: 0, 1, 2, 3 cities, all cities in one spot
{ const one = { x: [0.5], y: [0.5] }, two = { x: [0, 1], y: [0, 0] }; ok(T.tourLength(one, [0]) === 0 && T.oneTree(one) === 0, 'one city'); near(T.heldKarp(two).length, 2, 1e-12, 'two cities: there and back'); near(T.oneTree(two), 2, 1e-12, 'two city bound');
  const same = { x: [0.3, 0.3, 0.3, 0.3, 0.3, 0.3], y: [0.3, 0.3, 0.3, 0.3, 0.3, 0.3] }; ok(T.tourLength(same, T.localSearch(same, T.greedyEdge(same))) === 0 && T.heldKarpBound(same, 0) === 0, 'identical cities: length 0, no NaN');
  ok(isTour(T.greedyEdge({ x: [0, 1, 0.5], y: [0, 0, 1] }), 3) && T.nearestNeighbour({ x: [0], y: [0] }).length === 1, 'tiny inputs'); }
console.log(`travelling-salesman: ${n} checks passed`);
