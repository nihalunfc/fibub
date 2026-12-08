// #T1629 Voronoi diagrams: pure-maths checks. Run with `node tests/eqviz2/voronoi-delaunay.mjs`.
import assert from 'node:assert/strict';
import * as V from '../../src/lib/sci/voronoi-delaunay.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; console.log('PASS  voronoi-delaunay: ' + m); };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m} (${a} vs ${b})`);
const rand = (seed, m) => { const r = V.rng(seed); return Array.from({ length: m }, () => ({ x: r(), y: r() })); };
const BOX = [0, 0, 1, 1];

// 1 circumcircle of the 3-4-5 right triangle has the hypotenuse as diameter
{ const c = V.circumcircle({ x: 0, y: 0 }, { x: 4, y: 0 }, { x: 0, y: 3 }); near(c.x, 2, 1e-12, 'circumcentre x = 2'); near(c.y, 1.5, 1e-12, 'circumcentre y = 1.5'); near(c.r, 2.5, 1e-12, 'circumradius 2.5');
  ok(V.circumcircle({ x: 0, y: 0 }, { x: 1, y: 1 }, { x: 2, y: 2 }) === null, 'three points on a line have no circumcircle'); }
// 2 Euler's formulas for a triangulation of n points with h on the hull: 2n - 2 - h triangles, 3n - 3 - h edges; and the empty-circle property, over 120 random sets
{ let allOk = true, empties = true;
  for (let t = 0; t < 120; t++) { const m = 3 + (t * 7) % 70, pts = rand(100 + t, m), T = V.delaunay(pts), h = V.hull(pts).length;
    if (T.length !== 2 * m - 2 - h || V.edgesOf(T).length !== 3 * m - 3 - h) allOk = false; if (V.emptyCircle(pts, T).violations) empties = false; }
  ok(allOk, 'triangles = 2n - 2 - h and edges = 3n - 3 - h for 120 random sets'); ok(empties, 'no point inside any circumcircle in 120 random sets'); }
// 3 the Voronoi cells tile the box: areas add up to 1, for plain and for power diagrams (cells may be empty)
{ const pts = rand(7, 40); near(V.cells(pts, BOX).reduce((s, c) => s + (c.length > 2 ? V.polyArea(c) : 0), 0), 1, 1e-12, 'Voronoi cell areas add up to the box (40 points)');
  const wp = pts.map((p, i) => ({ ...p, w: 0.01 * ((i * 37) % 11) })); near(V.cells(wp, BOX, true).reduce((s, c) => s + (c.length > 2 ? V.polyArea(c) : 0), 0), 1, 1e-12, 'power cell areas add up to the box'); }
// 4 two points: the Voronoi border is the perpendicular bisector (x = 0.5), each cell has area 1/2; a heavier weight moves the border by (w1 - w2) / (2 d)
{ const a = V.cells([{ x: 0.25, y: 0.5 }, { x: 0.75, y: 0.5 }], BOX); near(V.polyArea(a[0]), 0.5, 1e-14, 'two points split the box in half');
  const b = V.cells([{ x: 0.25, y: 0.5, w: 0.1 }, { x: 0.75, y: 0.5, w: 0 }], BOX, true); near(V.polyArea(b[0]), 0.5 + 0.1 / (2 * 0.5), 1e-12, 'power diagram: weight 0.1 moves the border by 0.1 / (2 * 0.5)'); }
// 5 a heavy site swallows a light one (empty cell), the broken case of the power diagram
{ const c = V.cells([{ x: 0.5, y: 0.5, w: 0.5 }, { x: 0.55, y: 0.5, w: 0 }], BOX, true); ok(c[1].length === 0, 'a site inside a much heavier circle gets no cell'); }
// 6 Lloyd's iteration never increases the quantisation energy and ends near a centroidal diagram
{ let pts = rand(3, 25), prev = V.energy(pts, V.cells(pts, BOX)), mono = true; for (let i = 0; i < 40; i++) { pts = V.lloyd(pts, BOX); const e = V.energy(pts, V.cells(pts, BOX)); if (e > prev + 1e-13) mono = false; prev = e; }
  ok(mono, 'Lloyd: energy never goes up in 40 steps'); const cs = V.cells(pts, BOX); let moved = 0; cs.forEach((c, i) => { const [x, y] = V.polyCentroid(c); moved = Math.max(moved, Math.hypot(x - pts[i].x, y - pts[i].y)); }); ok(moved < 0.02, 'Lloyd: after 40 steps points sit near their centroids (' + moved.toFixed(4) + ')'); }
// 7 the moment of the unit square about its centre is 1/6
{ near(V.polyMoment([[0, 0], [1, 0], [1, 1], [0, 1]], 0.5, 0.5), 1 / 6, 1e-14, 'second moment of the unit square about its centre is 1/6'); near(V.polyCentroid([[0, 0], [2, 0], [2, 1], [0, 1]])[0], 1, 1e-14, 'centroid of a 2 x 1 rectangle'); }
// 8 NN graph is inside the MST, which is inside the Delaunay edges (Euclidean): 60 random points, 40 sets
{ let a = true, b = true; for (let t = 0; t < 40; t++) { const pts = rand(500 + t, 60), D = V.edgesOf(V.delaunay(pts)), M = V.mst(pts).edges, N = V.nearestNeighbourEdges(pts); if (!V.edgeSubset(N, M)) a = false; if (!V.edgeSubset(M, D)) b = false; }
  ok(a, 'nearest-neighbour edges are all in the minimum spanning tree'); ok(b, 'minimum spanning tree edges are all Delaunay edges'); }
// 9 MST of the unit square corners has length 3, and has n - 1 edges
{ const sq = [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 0, y: 1 }]; const m = V.mst(sq); near(m.length, 3, 1e-14, 'MST of the unit square corners has length 3'); ok(m.edges.length === 3, 'MST has n - 1 edges'); }
// 10 broken: a square grid is all ties; two insertion orders give different triangulations, both with an empty circle
{ const g = []; for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) g.push({ x: i * 0.2, y: j * 0.2 });
  const T1 = V.delaunay(g), T2 = V.delaunay(g, g.map((_, i) => i).reverse()); const e1 = V.emptyCircle(g, T1), e2 = V.emptyCircle(g, T2);
  ok(e1.violations === 0 && e2.violations === 0, 'grid: both insertion orders give a valid (empty-circle) triangulation'); ok(e1.tieQuads === 16, 'grid: 16 squares are cocircular ties'); ok(JSON.stringify(V.edgesOf(T1)) !== JSON.stringify(V.edgesOf(T2)), 'grid: the two orders give different diagonals (not unique)'); ok(T1.length === 32, 'grid: still 2n - 2 - h = 32 triangles'); }
// 11 broken: collinear points have no triangles; points on a circle all tie
{ ok(V.delaunay([0, 1, 2, 3, 4].map((i) => ({ x: i, y: 2 * i + 1 }))).length === 0, 'collinear points: no triangles');
  const ring = Array.from({ length: 8 }, (_, i) => ({ x: 0.5 + 0.4 * Math.cos(i * Math.PI / 4), y: 0.5 + 0.4 * Math.sin(i * Math.PI / 4) })); const T = V.delaunay(ring); ok(T.length === 6, 'eight points on a circle: 6 triangles (a fan)'); ok(V.cocircularGroups(ring, T).some((g) => g.length === 8), 'eight points on a circle: one group of 8 cocircular points'); }
// 12 other metrics: the bisector of (0,0) and (1,1) is a whole region in L1 (ties), a line in L2
{ const lab = V.labelGrid([{ x: 0.2, y: 0.2 }, { x: 0.8, y: 0.8 }], BOX, 50, 50, 'L1', 1e-9); ok(Array.from(lab).filter((v) => v === -1).length > 100, 'L1: points on a diagonal leave a region of ties');
  const l2 = V.labelGrid([{ x: 0.2, y: 0.2 }, { x: 0.8, y: 0.8 }], BOX, 50, 50, 'L2', 1e-9); ok(Array.from(l2).filter((v) => v === -1).length <= 50, 'L2: the bisector is a line, at most one tie square per row');
  near(V.dist('L1', 3, -4), 7, 0, 'L1 distance of (3,-4)'); near(V.dist('Linf', 3, -4), 4, 0, 'Linf distance of (3,-4)'); near(V.dist('L2', 3, -4), 5, 0, 'L2 distance of (3,-4)'); }
// 13 minimum angle: the equilateral triangle has 60 degrees, and Delaunay maximises the smallest angle (the 4-point flip test)
{ near(V.minAngle({ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 0.5, y: Math.sqrt(3) / 2 }), Math.PI / 3, 1e-12, 'equilateral smallest angle is 60 degrees');
  const q = [{ x: 0, y: 0 }, { x: 4, y: 0 }, { x: 4, y: 1 }, { x: 0, y: 1 }]; const T = V.delaunay(q); const m = Math.min(...T.map((t) => V.minAngle(q[t[0]], q[t[1]], q[t[2]]))); const other = [[0, 1, 2], [0, 2, 3]], alt = [[0, 1, 3], [1, 2, 3]];
  const mm = (set) => Math.min(...set.map((t) => V.minAngle(q[t[0]], q[t[1]], q[t[2]]))); ok(m >= Math.max(mm(other), mm(alt)) - 1e-12, 'Delaunay has the largest smallest angle of the two ways to cut a rectangle'); ok(V.edgesOf(T).length === 5, 'a 4 x 1 rectangle has 5 Delaunay edges (4 sides and a diagonal)'); }
console.log(`${n} voronoi-delaunay checks passed`);
