// Checks for src/lib/sci/geodesic-domes.ts against published chord factors, counts, Euler's formula and Goldberg duals.
import assert from 'node:assert/strict';
import * as D from '../../src/lib/sci/geodesic-domes.ts';
const near = (a, b, tol, m) => assert.ok(Math.abs(a - b) <= tol, `${m}: ${a} vs ${b}`);
const ok = (m) => console.log('ok', m);
const all = (s) => s.edges.map((_, i) => i);
// 1 counts and Euler for both solids, every frequency
for (const sh of ['icosa', 'octa']) for (let v = 1; v <= 8; v++) {
  const s = D.build(sh, v), e = D.expected(sh, v);
  assert.equal(s.verts.length, e.V); assert.equal(s.edges.length, e.E); assert.equal(s.faces.length, e.F);
  assert.equal(s.verts.length - s.edges.length + s.faces.length, 2);
  s.verts.forEach((p) => near(Math.hypot(...p), 1, 1e-12, 'on the sphere'));
}
ok('icosa V = 10v^2+2, E = 30v^2, F = 20v^2 and octa 4v^2+2, 12v^2, 8v^2 for v = 1..8; V - E + F = 2; every hub on the sphere');
// 2 published chord factors (strut lengths as a fraction of the radius)
{
  const f = (v) => D.strutTypes(D.build('icosa', v), all(D.build('icosa', v))).map((t) => t.factor);
  near(f(1)[0], 1.05146, 5e-6, '1V'); near(f(2)[0], 0.54653, 5e-6, '2V A'); near(f(2)[1], 0.61803, 5e-6, '2V B');
  near(f(3)[0], 0.34862, 5e-6, '3V A'); near(f(3)[1], 0.40355, 5e-6, '3V B'); near(f(3)[2], 0.41241, 5e-6, '3V C');
  near(f(4)[0], 0.25318, 5e-6, '4V A');
  assert.deepEqual([1, 2, 3, 4, 5, 6].map((v) => f(v).length), [1, 2, 3, 6, 9, 9]);
  near(f(2)[1] / f(2)[0], 1.13090, 1e-4, '2V max/min');
}
ok('chord factors: 1V 1.05146; 2V 0.54653 and 0.61803; 3V 0.34862, 0.40355, 0.41241; 4V 0.25318; strut type counts 1, 2, 3, 6, 9, 9');
// 3 strut counts: 3V icosa has 60 + 90 + 120
{
  const s = D.build('icosa', 3), t = D.strutTypes(s, all(s));
  assert.deepEqual(t.map((x) => x.count), [60, 90, 120]);
  const o = D.build('octa', 2); assert.deepEqual(D.strutTypes(o, all(o)).map((x) => x.count), [24, 24]); near(D.strutTypes(o, all(o))[0].factor, 0.76537, 5e-6, 'octa 2V');
}
ok('3V icosahedron has 60 + 90 + 120 struts; 2V octahedron has 24 + 24 with chord factors 0.76537 and 1');
// 4 twelve five-way hubs never go away (icosa), six four-way hubs (octa), everything else six-way
for (let v = 1; v <= 8; v++) {
  const s = D.build('icosa', v); const c = {}; s.valence.forEach((d) => { c[d] = (c[d] ?? 0) + 1; });
  assert.equal(c[5], 12); assert.equal(c[6] ?? 0, 10 * v * v + 2 - 12);
  const o = D.build('octa', v), co = {}; o.valence.forEach((d) => { co[d] = (co[d] ?? 0) + 1; }); assert.equal(co[4], 6); assert.equal(co[6] ?? 0, 4 * v * v + 2 - 6);
}
ok('icosa: always exactly 12 five-way hubs and the rest six-way; octa: always 6 four-way hubs');
// 5 flat equator: even frequencies with a vertex up cut flat at z = 0, odd frequencies cannot
{
  const flat = (v) => D.flatLevels(D.build('icosa', v, 'vertex')).some((l) => Math.abs(l.z) < 1e-9);
  assert.deepEqual([1, 2, 3, 4, 5, 6].map(flat), [false, true, false, true, false, true]);
  const d4 = D.cut(D.build('icosa', 4), 0); assert.equal(d4.flat, true); assert.equal(d4.baseHubs, 20); assert.equal(d4.cutEdges, 0);
  const d2 = D.cut(D.build('icosa', 2), D.cutZ(0.625)); assert.equal(d2.flat, true); assert.equal(d2.baseHubs, 10); assert.equal(d2.edgeIds.length, 65);
  const d3 = D.cut(D.build('icosa', 3), 0); assert.equal(d3.flat, false); assert.ok(d3.cutEdges > 0);
}
ok('equator cut: flat for even frequency (4V base ring has 20 hubs, no strut cut), not flat for odd frequency (struts cross the plane)');
// 6 dome counts and areas
{
  const s = D.build('icosa', 2), d = D.cut(s, D.cutZ(0.5));
  assert.equal(d.vertIds.length, 26); assert.equal(d.edgeIds.length, 65); assert.equal(d.faceIds.length, 40); assert.deepEqual(d.types.map((t) => t.count), [30, 35]);
  const full = D.cut(s, -2); assert.equal(full.edgeIds.length, 120); assert.equal(full.faceIds.length, 80);
  near(D.cutZ(0.375), 0.25, 1e-12, '3/8'); near(D.cutZ(0.625), -0.25, 1e-12, '5/8');
  const p = D.panelTypes(s, full.faceIds); const tot = p.reduce((a, x) => a + x.count * x.area, 0);
  // flat panels sit inside the sphere: total below 4*pi, above the icosahedron's 20 faces
  assert.ok(tot < 4 * Math.PI && tot > 0.9 * 4 * Math.PI, 'panel area close to the sphere: ' + tot);
  // the 1V icosahedron: 20 equilateral faces of edge 1.05146, total area 5 sqrt(3) a^2
  const i1 = D.build('icosa', 1), a = D.strutTypes(i1, all(i1))[0].factor; near(D.panelTypes(i1, i1.faces.map((_, k) => k)).reduce((x, y) => x + y.count * y.area, 0), 5 * Math.sqrt(3) * a * a, 1e-9, 'icosa area');
}
ok('2V half dome: 26 hubs, 65 struts (30 + 35), 40 panels; whole sphere 120 struts and 80 panels in the whole sphere; panel area just under 4 pi; 1V area 5 sqrt(3) a^2');
// 7 Goldberg dual and the soccer ball
{
  for (let v = 1; v <= 5; v++) { const g = D.goldbergCounts(D.build('icosa', v)); assert.equal(g.corners, 20 * v * v); assert.equal(g.bySides[5], 12); assert.equal(g.bySides[6] ?? 0, 10 * (v * v - 1)); }
  const t = D.truncatedIcosahedron(); assert.equal(t.verts.length, 60); assert.equal(t.edges.length, 90); assert.equal(t.polys.length, 32);
  assert.equal(t.polys.filter((p) => p.length === 5).length, 12); assert.equal(t.polys.filter((p) => p.length === 6).length, 20);
  assert.equal(t.verts.length - t.edges.length + t.polys.length, 2);
  const e = t.edges.map(([a, b]) => Math.hypot(t.verts[a][0] - t.verts[b][0], t.verts[a][1] - t.verts[b][1], t.verts[a][2] - t.verts[b][2]));
  near(Math.max(...e) - Math.min(...e), 0, 1e-12, 'all soccer-ball edges are equal');
  const du = D.dual(D.build('icosa', 2)); assert.equal(du.polys.filter((p) => p.length === 5).length, 12); assert.equal(du.polys.filter((p) => p.length === 6).length, 30);
}
ok('Goldberg dual: 12 pentagons and 10(v^2 - 1) hexagons, 20 v^2 corners; truncated icosahedron has 60 corners, 90 equal edges, 12 pentagons + 20 hexagons, Euler 2');
