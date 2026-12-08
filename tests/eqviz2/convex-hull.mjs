// Checks for src/lib/sci/convex-hull.ts (node tests/eqviz2/convex-hull.mjs)
import assert from 'node:assert/strict';
import * as H from '../../src/lib/sci/convex-hull.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m}: got ${a}, want ${b}`);
const key = (h) => h.map((p) => p.join(',')).join(';');
// 1. unit square plus interior and edge points: hull is the 4 corners, area 1, perimeter 4
{ const P = [[0, 0], [1, 0], [1, 1], [0, 1], [0.5, 0.5], [0.5, 0], [1, 0.5], [0.2, 0.7], [0, 0]];
  for (const [id, a] of Object.entries(H.ALGOS)) { const r = a.run(P, false); ok(r.hull.length === 4, `${id} finds 4 corners (got ${r.hull.length})`); near(H.area(r.hull), 1, 1e-12, `${id} area`); near(H.perimeter(r.hull), 4, 1e-12, `${id} perimeter`); } }
// 2. all five algorithms agree on random sets of every kind, including heavy degeneracy (integer grid)
for (const kind of ['square', 'disc', 'gauss', 'circle', 'line', 'dupes']) for (const nn of [3, 10, 80, 300]) {
  const P = H.randomPoints(kind, nn, nn + 5), ref = key(H.monotone(P, false).hull);
  for (const [id, a] of Object.entries(H.ALGOS)) ok(key(a.run(P, false).hull) === ref, `${id} agrees with monotone chain on ${kind} n=${nn}`);
}
{ const r = H.mulberry32(9); for (let t = 0; t < 40; t++) { const P = Array.from({ length: 60 }, () => [Math.floor(r() * 6), Math.floor(r() * 6)]), ref = key(H.monotone(P, false).hull);
  for (const [id, a] of Object.entries(H.ALGOS)) ok(key(a.run(P, false).hull) === ref, `${id} agrees on an integer grid (trial ${t})`); } }
// 3. degenerate inputs
{ const line = Array.from({ length: 20 }, (_, i) => [i, 2 * i]); for (const [id, a] of Object.entries(H.ALGOS)) ok(a.run(line, false).hull.length === 2, `${id}: collinear points give 2 corners`);
  const dup = Array.from({ length: 9 }, () => [3, 4]); for (const [id, a] of Object.entries(H.ALGOS)) ok(a.run(dup, false).hull.length === 1, `${id}: identical points give 1 corner`);
  ok(H.monotone([], false).hull.length === 0, 'empty input'); }
// 4. naive scan keeps collinear points and duplicates: square with 3 extra points on the bottom edge and a duplicate corner
{ const P = [[0, 0], [1, 0], [2, 0], [3, 0], [3, 3], [0, 3], [0, 0]]; ok(H.naiveScan(P).hull.length > H.monotone(P, false).hull.length, 'naive scan reports extra vertices'); ok(H.monotone(P, false).hull.length === 4, 'careful scan reports 4'); }
// 5. points on a circle: every point is a vertex; Jarvis makes ~n*h tests, Graham/monotone ~n log n
{ const P = H.randomPoints('circle', 400, 3), j = H.jarvis(P, false), g = H.monotone(P, false);
  ok(j.hull.length === 400 && g.hull.length === 400, 'circle: h = n'); ok(j.tests > 400 * 399 * 0.9, `circle: Jarvis ~ n^2 tests (${j.tests})`); ok(g.tests < 400 * 12, `circle: monotone ~ n log n tests (${g.tests})`); }
// 6. Chan beats Jarvis on a big disc (h about 100)
{ const P = H.randomPoints('disc', 30000, 11), j = H.jarvis(P, false), c = H.chan(P, false); ok(c.tests < j.tests / 2, `Chan ${c.tests} tests vs Jarvis ${j.tests}`); ok(c.hull.length === j.hull.length, 'same hull'); }
// 7. diameter and rectangle: unit square diameter sqrt 2, min rectangle area 1; rotated 2x1 rectangle area 2; calipers = brute force
{ const sq = [[0, 0], [1, 0], [1, 1], [0, 1]]; near(H.diameter(H.hullOf(sq)).d, Math.SQRT2, 1e-12, 'unit square diameter'); near(H.minRect(H.hullOf(sq)).area, 1, 1e-12, 'unit square min rectangle');
  const c = Math.cos(0.6), s = Math.sin(0.6), rot = [[0, 0], [2, 0], [2, 1], [0, 1]].map(([x, y]) => [x * c - y * s, x * s + y * c]); near(H.minRect(H.hullOf(rot)).area, 2, 1e-12, 'rotated 2x1 rectangle recovered');
  const P = H.randomPoints('gauss', 500, 4), h = H.hullOf(P); let b = 0; for (const p of h) for (const q of h) b = Math.max(b, Math.hypot(p[0] - q[0], p[1] - q[1])); near(H.diameter(h).d, b, 1e-12, 'calipers diameter = brute force'); }
// 8. area of the regular 100-gon inscribed in the unit circle: (n/2) sin(2 pi / n)
{ const P = H.randomPoints('circle', 3, 1); ok(P.length === 3, 'sanity'); const reg = Array.from({ length: 100 }, (_, i) => [Math.cos(2 * Math.PI * i / 100), Math.sin(2 * Math.PI * i / 100)]); near(H.area(H.hullOf(reg)), 50 * Math.sin(2 * Math.PI / 100), 1e-12, 'regular 100-gon area'); }
// 9. convex layers: a 5x5 grid has layers of 4 corners... strict hull removes edge-collinear points to the next layer
{ const g = []; for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) g.push([i, j]); const L = H.layers(g); ok(L[0].length === 4, 'grid first layer is 4 corners'); ok(L.reduce((s, l) => s + l.length, 0) === 25, 'every point lands in exactly one layer'); ok(L.length >= 3, `grid has several layers (${L.length})`); }
// 10. expected hull size: simulation agrees with the Renyi-Sulanke leading terms within the slow convergence
{ const sq = H.meanHullSize('square', 1000, 60), th = H.expectedHull('square', 1000); ok(Math.abs(sq - th) < 5, `square n=1000: mean ${sq} vs (8/3) ln n = ${th}`);
  const sc = H.meanHullSize('square', 100000, 4) - sq; near(sc, (8 / 3) * Math.log(100), 2.0, 'square: hull grows by (8/3) ln 100 when n grows 100-fold');
  const d = H.meanHullSize('disc', 2000, 40), dt = H.expectedHull('disc', 2000); ok(Math.abs(d / dt - 1) < 0.12, `disc n=2000: mean ${d} vs c n^(1/3) = ${dt}`);
  const g = H.meanHullSize('gauss', 2000, 40), gt = H.expectedHull('gauss', 2000); ok(Math.abs(g / gt - 1) < 0.3, `gauss n=2000: mean ${g} vs ${gt}`); }
// 11. exact orientation: Kettner grid. Exact sign of cross for p = (0.5+x u, 0.5+y u), q=(12,12), r=(24,24) is sign(y - x); floating point is wrong somewhere
{ const e0 = H.orientExact([0.5, 0.5], [12, 12], [24, 24]); ok(e0 === 0, 'exactly collinear gives 0');
  ok(H.orientExact([0.5 + 2 ** -53, 0.5], [12, 12], [24, 24]) === -1, 'p moved right of the line by one ulp: exact sign -1');
  ok(H.orientExact([0, 0], [1, 1], [2, 2]) === 0 && H.orientExact([0, 0], [1, 0], [0, 1]) === 1 && H.orientExact([0, 0], [0, 1], [1, 0]) === -1, 'simple turns');
  const g = H.kettnerGrid(48); let consistent = true; for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) if (g.ex[y * 48 + x] !== Math.sign(y - x)) consistent = false;
  ok(consistent, 'exact sign equals sign(y - x) on the whole grid'); ok(g.wrong > 100, `floating point disagrees with exact on ${g.wrong} of ${48 * 48} cells`); }
console.log(`convex-hull: ${n} checks passed`);
