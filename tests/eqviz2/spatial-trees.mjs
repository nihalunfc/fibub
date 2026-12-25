// Checks for src/lib/sci/spatial-trees.ts (node tests/eqviz2/spatial-trees.mjs)
import assert from 'node:assert/strict';
import * as S from '../../src/lib/sci/spatial-trees.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m}: got ${a}, want ${b}`);
// 1. Morton codes: Z shape on a 2x2 block, (3,5) = 0b100111 = 39, round trip, 16-bit corner
ok(S.morton(0, 0) === 0 && S.morton(1, 0) === 1 && S.morton(0, 1) === 2 && S.morton(1, 1) === 3, 'Z order on 2 x 2');
ok(S.morton(3, 5) === 39, `morton(3,5) = ${S.morton(3, 5)}`); ok(S.morton(65535, 65535) === 0xffffffff, 'morton of the 16-bit corner');
{ const r = S.mulberry32(3); let all = true; for (let i = 0; i < 500; i++) { const x = Math.floor(r() * 65536), y = Math.floor(r() * 65536), [a, b] = S.unmorton(S.morton(x, y)); if (a !== x || b !== y) all = false; } ok(all, 'morton round trip'); }
{ const P = [[0.1, 0.1], [0.6, 0.1], [0.1, 0.6], [0.6, 0.6]]; ok(S.mortonOrder(P, 1).join() === '0,1,2,3', 'bottom-left, bottom-right, top-left, top-right'); }
// 2. Quadtree shape: one point in each quadrant, capacity 1: root + 4 leaves; capacity 4: just the root
{ const P = [[0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]], q = S.buildQuad(P, 1); ok(q.depth === 1 && q.nodes === 5 && q.leaves === 4 && q.overfull === 0, 'four quadrant points'); const q4 = S.buildQuad(P, 4); ok(q4.depth === 0 && q4.nodes === 1, 'capacity 4 keeps one leaf'); }
// 3. Duplicates: ten identical points cannot be separated; the depth hits the cap and one leaf is overfull
{ const q = S.buildQuad(Array.from({ length: 10 }, () => [0.3, 0.3]), 1); ok(q.depth === S.MAX_DEPTH && q.overfull === 1, `duplicates: depth ${q.depth}, overfull ${q.overfull}`); }
// 4. Two points very close together force a deep quadtree: depth about log2(1/gap)
{ const q = S.buildQuad([[0.5, 0.5], [0.5 + 2 ** -10, 0.5]], 1); ok(q.depth >= 10 && q.depth <= 12, `close pair depth ${q.depth}`); }
// 5. Balanced k-d tree depth is ceil(log2(n+1)); insertion of sorted points gives a chain of depth n (the line) while random insertion stays near 2 ln n .. 3 log2 n
for (const m of [1, 7, 8, 100, 1000]) ok(S.buildKdMedian(S.makePoints('uniform', m, 4)).depth === Math.ceil(Math.log2(m + 1)), `median kd depth for ${m}`);
{ const L = S.makePoints('line', 500), t = S.buildKdInsert(L); ok(t.depth === 500, `line inserted in order: depth ${t.depth}`); const R = S.buildKdInsert(S.makePoints('uniform', 1000, 6)); ok(R.depth < 40, `random insertion depth ${R.depth}`); const gr = S.buildKdInsert(S.makePoints('grid', 400, 6)); ok(gr.depth >= 40, `grid fed in row order: depth ${gr.depth}`); }
// 6. Nearest neighbour agrees with brute force on every query, for all three trees, and does far less work on uniform points
{ const P = S.makePoints('uniform', 2000, 11), kb = S.buildKdMedian(P), ki = S.buildKdInsert(P), qt = S.buildQuad(P, 2), r = S.mulberry32(5); let work = 0, wq = 0, good = true;
  for (let i = 0; i < 200; i++) { const q = [r(), r()], b = S.bruteNN(P, q), a = S.nnKd(kb, P, q), c = S.nnKd(ki, P, q), d = S.nnQuad(qt, P, q); if (Math.abs(a.d2 - b.d2) > 1e-15 || Math.abs(c.d2 - b.d2) > 1e-15 || Math.abs(d.d2 - b.d2) > 1e-15) good = false; work += a.dists; wq += d.dists; }
  ok(good, 'nearest neighbour matches brute force (balanced kd, inserted kd, quadtree)'); ok(work / 200 < 60, `kd tree examines ${work / 200} of 2000 points on average`); ok(wq / 200 < 60, `quadtree examines ${wq / 200} points on average`); }
// 7. Range queries match brute force and visit few nodes for a small box
{ const P = S.makePoints('clusters', 1500, 8), kb = S.buildKdMedian(P), qt = S.buildQuad(P, 4); const lo = [0.15, 0.2], hi = [0.3, 0.35], b = S.bruteRange(P, lo, hi).sort((x, y) => x - y), a = S.rangeKd(kb, P, lo, hi), c = S.rangeQuad(qt, P, lo, hi);
  ok(a.inside.slice().sort((x, y) => x - y).join() === b.join() && c.inside.slice().sort((x, y) => x - y).join() === b.join(), `range query finds the same ${b.length} points`); ok(b.length > 10, 'the box is not empty'); ok(a.visited < 300 && c.visited < 300, `visited ${a.visited} and ${c.visited} of 1500`); }
// 8. Barnes-Hut: theta = 0 is the exact sum; error grows and interactions fall as theta grows; theta 0.5 is within a few percent
{ const P = S.makePoints('clusters', 1200, 2), e0 = S.bhSweep(P, 0, 100), e5 = S.bhSweep(P, 0.5, 100), e1 = S.bhSweep(P, 1, 100);
  ok(e0.err < 1e-12 && e0.interactions === 1199, `theta 0 exact (${e0.err}, ${e0.interactions} interactions)`); ok(e5.err < 0.03 && e5.interactions < 150, `theta 0.5: error ${e5.err}, ${e5.interactions} interactions`); ok(e1.err > e5.err && e1.interactions < e5.interactions, 'larger theta: more error, fewer interactions');
  const tiny = [[0.2, 0.2], [0.8, 0.2]]; const f = S.directForce(tiny, 0), g = S.bhForce(S.buildBH(tiny), tiny, 0, 0.5); near(f.fx, 1 / 0.36, 1e-3, 'two bodies 0.6 apart: force 1/r^2'); near(g.fx, f.fx, 1e-9, 'BH equals direct for two bodies'); }
{ const P = S.makePoints('uniform', 300, 5), root = S.buildBH(P); let all = true; for (let i = 0; i < 300; i += 7) { const a = S.bhForce(root, P, i, 0), b = S.directForce(P, i); if (Math.hypot(a.fx - b.fx, a.fy - b.fy) > 1e-9 * Math.hypot(b.fx, b.fy) + 1e-12) all = false; } ok(all, 'theta 0 matches direct sum for uniform points'); }
// 9. Coincident bodies do not crash Barnes-Hut
{ const P = Array.from({ length: 6 }, () => [0.4, 0.4]); P.push([0.9, 0.9]); const f = S.bhForce(S.buildBH(P), P, 6, 0.5); ok(Number.isFinite(f.fx) && f.fx < 0, 'coincident bodies pull the far body'); }
// 10. High dimensions: a k-d tree beats brute force in 2D but examines nearly everything by 16 dimensions
{ const f2 = S.highDimStudy(2, 3000, 40), f16 = S.highDimStudy(16, 3000, 40); ok(f2 < 0.03, `2D examines ${(100 * f2).toFixed(1)}%`); ok(f16 > 0.9, `16D examines ${(100 * f16).toFixed(1)}%`); }
// 11. Depth study: balanced depth is ceil(log2(n+1)); line depth is n; duplicates hit the cap; quadtree on random points stays around log4 n + a few
{ const d = S.depthStudy([64, 512], 3); ok(d[1].kdMedian === 10 && d[0].kdMedian === 7, 'balanced kd depths 7 and 10'); ok(d[1].kdLine === 512, 'line depth = n'); ok(d[1].quadDup === S.MAX_DEPTH, 'duplicates cap the quadtree depth'); ok(d[1].quad >= 5 && d[1].quad <= 14, `random quadtree depth ${d[1].quad}`); }
// 12. Z-order locality: most nearest neighbours are NOT adjacent in the order (the curve jumps), but far more than chance
{ const P = S.makePoints('uniform', 400, 9), f = S.mortonLocality(P, 8); ok(f > 0.1 && f < 0.7, `neighbour adjacent in Z-order for ${(100 * f).toFixed(0)}% of points`); }
console.log(`spatial-trees: ${n} checks passed`);
