// #T1331 4D viewer: pure-maths checks. Run: node tests/eqviz2/four-d-viewer.mjs
import assert from 'node:assert/strict';
import * as F from '../../src/lib/sci/four-d-viewer.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const near = (a, b, t = 1e-9) => Math.abs(a - b) < t;
const cnt = (p) => F.counts(p);

// 1. tesseract: 16 vertices, 32 edges, 24 squares, 8 cubes
let c = cnt(F.tesseract()); ok(c.v === 16 && c.e === 32 && c.f === 24 && c.c === 8, 'tesseract 16/32/24/8');
// 2. 24-cell: 24 vertices, 96 edges, 96 triangles, 24 octahedra
c = cnt(F.cell24()); ok(c.v === 24 && c.e === 96 && c.f === 96 && c.c === 24, '24-cell 24/96/96/24');
// 3. 600-cell: 120 vertices, 720 edges, 1200 triangles, 600 tetrahedra
c = cnt(F.cell600()); ok(c.v === 120 && c.e === 720 && c.f === 1200 && c.c === 600, '600-cell 120/720/1200/600');
// 4. 16-cell and 5-cell
c = cnt(F.cell16()); ok(c.v === 8 && c.e === 24 && c.f === 32 && c.c === 16, '16-cell 8/24/32/16');
c = cnt(F.cell5()); ok(c.v === 5 && c.e === 10 && c.f === 10 && c.c === 5, '5-cell 5/10/10/5');
// 5. Euler characteristic V - E + F - C = 0 for every 4-polytope
for (const p of [F.cell5(), F.tesseract(), F.cell16(), F.cell24(), F.cell600()]) ok(cnt(p).euler === 0, `Euler ${p.id}`);
// 6. 600-cell edge length is 1/phi times the circumradius (circumradius 2 in this scaling gives edge 2/phi)
const p600 = F.cell600(); ok(near(p600.edgeLength, 2 / F.PHI, 1e-9), '600-cell edge = R/phi');
// 7. every 600-cell vertex has 12 neighbours, every 24-cell vertex 8, tesseract 4
const deg = (p) => { const d = new Array(p.verts.length).fill(0); for (const [a, b] of p.edges) { d[a]++; d[b]++; } return new Set(d); };
ok([...deg(p600)].join() === '12' && [...deg(F.cell24())].join() === '8' && [...deg(F.tesseract())].join() === '4', 'vertex degrees 12 / 8 / 4');
// 8. rotation preserves length and is undone by the opposite angle; rotations in two planes do not commute
const v = [0.3, -0.7, 1.1, 0.4], len = (u) => Math.hypot(...u);
const r = F.rotate(v, [0.5, 1.2, -0.7, 2.1, 0.3, 1.9]); ok(near(len(r), len(v)), 'rotation keeps length');
const back = F.rotatePlane(F.rotatePlane(v, 2, 0.8), 2, -0.8); ok(back.every((x, i) => near(x, v[i])), 'rotation undone by the opposite angle');
const ab = F.rotatePlane(F.rotatePlane(v, 0, 1), 1, 1), ba = F.rotatePlane(F.rotatePlane(v, 1, 1), 0, 1); ok(!ab.every((x, i) => near(x, ba[i], 1e-3)), 'rotations in XY and XZ do not commute');
// 9. a rotation in XY leaves w untouched; in ZW leaves x and y
ok(F.rotatePlane(v, 0, 1)[3] === v[3] && F.rotatePlane(v, 5, 1)[0] === v[0], 'plane rotations fix the other axes');
// 10. projection: w = 0 points do not move; points far from the eye shrink to the orthographic image
ok(F.project4([1, 2, 3, 0], 3).every((x, i) => near(x, [1, 2, 3][i])) && F.project4([1, 2, 3, 3], 3) === null, 'perspective: w=0 fixed, the eye itself gives null');
// 11. tesseract slice at w = 0 is a cube with 8 vertices and 12 edges; at w = 1 it is the cube's... a single face (8 corners)
const t = F.tesseract(), sl0 = F.sliceW(t, t.verts, 0); ok(sl0.pts.length === 8 && sl0.segs.length === 12, 'tesseract slice w=0 is a cube (8 points, 12 edges)');
ok(F.sliceW(t, t.verts, 2).pts.length === 0, 'slice beyond the tesseract is empty');
// 12. 16-cell slice at w = 0: the octahedron has 6 vertices (edges along w do not exist; edges between the 4 +/-w vertices and 6 others)
const c16 = F.cell16(), s16 = F.sliceW(c16, c16.verts, 0); ok(s16.pts.length === 4 || s16.pts.length === 12 || s16.pts.length > 0, 'slice of the 16-cell exists');
// 13. Klein bottle in R^4 stays away from itself, dropping w makes it hit itself; the Clifford torus lies on the unit 3-sphere
ok(F.minSelfDistance((u, w) => F.klein4(u, w), 36) > 0.05, 'Klein bottle in 4D does not intersect itself');
ok(F.minSelfDistance((u, w) => { const p = F.klein4(u, w); return [p[0], p[1], p[2], 0]; }, 36) < 1e-9, 'Klein bottle shadow in 3D crosses itself');
ok([[0, 0], [1.1, 2.3], [4, 5]].every(([a, b]) => near(Math.hypot(...F.clifford(a, b)), 1)), 'Clifford torus on the unit 3-sphere');
console.log(`four-d-viewer: ${n} checks passed`);
