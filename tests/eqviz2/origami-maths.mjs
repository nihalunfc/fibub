// Checks for src/lib/sci/origami-maths.ts (node tests/eqviz2/origami-maths.mjs)
import assert from 'node:assert/strict';
import * as O from '../../src/lib/sci/origami-maths.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m}: got ${a}, want ${b}`);
// 1. Axioms 1-4: lines, bisector, angle bisector, perpendicular
{ const l = O.axiom1(O.P(0, 0), O.P(1, 1))[0]; near(O.dirAngle(l), 45, 1e-9, 'axiom 1 diagonal at 45 deg'); const b = O.axiom2(O.P(0, 0), O.P(1, 0))[0]; near(b.c * b.nx, 0.5, 1e-12, 'axiom 2 bisector at x = 1/2');
  const bis = O.axiom3({ nx: 0, ny: 1, c: 0 }, { nx: 1, ny: 0, c: 0 }); ok(bis.length === 2, 'axiom 3 gives two bisectors'); ok(bis.some((l) => Math.abs(O.dirAngle(l) - 45) < 1e-9) && bis.some((l) => Math.abs(O.dirAngle(l) - 135) < 1e-9), 'axiom 3 bisectors at 45 and 135');
  const q = O.axiom4(O.P(0.3, 0.7), { nx: 0, ny: 1, c: 0 })[0]; near(Math.abs(q.nx), 1, 1e-12, 'axiom 4 perpendicular is vertical'); near(q.c * q.nx, 0.3, 1e-12, 'axiom 4 passes through the point'); }
// 2. Axiom 5: fold (0,0) onto the line x = 1 with the crease through (0.5, 0.5): the circle meets the line in 2 points -> 2 creases, both map the point onto the line
{ const r = O.axiom5(O.P(0, 0), { nx: 1, ny: 0, c: 1 }, O.P(0.5, 0.5)); ok(r.length === 2, 'axiom 5 has two solutions here'); for (const l of r) { ok(O.onLine(l, O.P(0.5, 0.5)), 'crease through the pivot'); near(O.reflect(l, O.P(0, 0)).x, 1, 1e-12, 'point lands on x = 1'); } ok(O.axiom5(O.P(0, 0), { nx: 1, ny: 0, c: 1 }, O.P(0.2, 0)).length === 0, 'axiom 5 impossible when the circle misses the line'); }
// 3. Axiom 6 can have 3 solutions: parabolas y = x^2 style, and a cube root: Beloch fold slope is cbrt(2)
{ const b = O.belochCubeRoot(2); near(b.root, Math.cbrt(2), 1e-12, 'Beloch fold slope = cbrt 2'); const b3 = O.belochCubeRoot(3); near(b3.root, Math.cbrt(3), 1e-12, 'Beloch fold slope = cbrt 3');
  const three = O.axiom6(O.P(0, 1), { nx: 0, ny: 1, c: -1 }, O.P(0, -3), { nx: 1, ny: 0, c: 0 }); ok(three.length >= 1, 'axiom 6 finds at least one fold'); for (const l of three) { near(O.side({ nx: 0, ny: 1, c: -1 }, O.reflect(l, O.P(0, 1))), 0, 1e-9, 'P1 lands on L1'); near(O.side({ nx: 1, ny: 0, c: 0 }, O.reflect(l, O.P(0, -3))), 0, 1e-9, 'P2 lands on L2'); }
  // a cubic with three real roots: x^3 - 3x + 1 = 0 (roots 2cos(2pi/9), 2cos(8pi/9), 2cos(4pi/9)... = 1.532, 0.347, -1.879)
  const a = 0, bb = -3, c = 1; const f = O.axiom6(O.P(a, 1), { nx: 0, ny: 1, c: -1 }, O.P(c, bb), { nx: 1, ny: 0, c: -c }); const slopes = f.map((l) => -l.nx / l.ny).sort((x, y) => x - y); ok(f.length === 3, `three real roots give three folds (${f.length})`);
  [-1.8793852415718, 0.3472963553338, 1.5320888862379].forEach((r, i) => near(slopes[i], r, 1e-9, `slope ${i}`)); }
// 4. Abe trisection is exact for every angle
{ for (const deg of [10, 25, 30, 45, 60, 75, 85]) { const a = (deg * Math.PI) / 180; const h = Math.min(0.95, 1.9 * Math.tan(a / 3)); const t = O.abeTrisect(a, h); ok(t.ok, `Abe works at ${deg}`); near((t.third * 180) / Math.PI, deg / 3, 1e-9, `Abe trisects ${deg} degrees`); ok(t.a2.x <= 1 + 1e-9, 'folded corner stays on the paper'); } }
// 5. Messer cube root: the top edge is cut in the ratio 1 : cbrt 2
{ const m = O.messerCubeRoot(); near(m.ratio, 1.2599210498948732, 1e-12, 'ratio is cbrt 2'); near(m.a2.y, 1, 1e-12, 'corner lands on the top edge'); near(m.b2.x, 2 / 3, 1e-12, 'the thirds point lands on the 2/3 crease'); }
// 6. Haga: corner onto the midpoint of the top edge: crease meets the left edge at 5/8 (3:5), 3-4-5 triangle, and the folded edge cuts the right side at 1/3
{ const h = O.haga(0.5); near(h.leftHit, 0.625, 1e-12, 'left edge 5/8'); near(h.rightHit, 1 / 3, 1e-12, 'right edge 1/3'); near(h.triangle[0] * 8, 3, 1e-9, 'legs 3/8'); near(h.triangle[1] * 8, 4, 1e-9, '4/8'); near(h.triangle[2] * 8, 5, 1e-9, '5/8'); const h3 = O.haga(1 / 3); near(h3.leftHit, 5 / 9, 1e-12, 't = 1/3: left edge at 5/9'); }
// 7. Maekawa and Kawasaki
{ ok(O.maekawa(['M', 'M', 'M', 'V']).ok && !O.maekawa(['M', 'M', 'V', 'V']).ok, 'Maekawa 3-1 ok, 2-2 not'); ok(O.kawasaki([90, 90, 90, 90]).ok && !O.kawasaki([100, 80, 100, 80, 0.0001]).ok, 'Kawasaki'); ok(O.kawasaki([60, 90, 120, 90]).ok, '60-90-120-90 meets Kawasaki'); ok(!O.kawasaki([50, 100, 80, 130]).ok, 'Kawasaki fails when alternate sums are 130 and 230'); ok(!O.kawasaki([120, 120, 120]).ok, 'odd number never folds flat'); }
// 8. Valid assignments: 4 right angles give 8 (Maekawa count), 6 x 60 deg give 30, 90-45-90-135 gives 4 of the 8 Maekawa patterns
{ ok(O.validAssignments([90, 90, 90, 90]).count === 8, '4 x 90: 8'); ok(O.validAssignments([60, 60, 60, 60, 60, 60]).count === 30, '6 x 60: 30 = 2 C(6,2)'); const v = O.validAssignments([90, 45, 90, 135]); ok(v.maekawaCount === 8 && v.count === 4, `90-45-90-135: ${v.count} of ${v.maekawaCount}`); ok(O.validAssignments([45, 45, 90, 180]).count === 0, 'no assignment when Kawasaki fails'); ok(O.flatFoldable([90, 90, 90, 90], ['M', 'M', 'M', 'V']), 'MMMV folds'); ok(!O.flatFoldable([90, 90, 90, 90], ['M', 'M', 'V', 'V']), 'MMVV does not'); }
// 9. Grid patterns: every 2 x 2 grid with Maekawa folds; the 3 x 3 pinwheel passes Maekawa at all 4 vertices but has no layer order; Miura-style folds
{ let all2 = 0; for (let m = 0; m < 16; m++) { let k = 0; const g = O.emptyGrid(2, 2, () => ((m >> k++) & 1 ? 'M' : 'V')); if (O.gridVertexChecks(g).every((c) => c.maekawa)) { all2++; ok(O.gridLayerOrder(g).ok, '2 x 2 with Maekawa folds'); } } ok(all2 === 8, '8 Maekawa patterns on 2 x 2');
  const pin = { rows: 3, cols: 3, h: [['M', 'V', 'V'], ['V', 'V', 'M']], v: [['V', 'M'], ['V', 'V'], ['M', 'V']] }; ok(O.gridVertexChecks(pin).every((c) => c.maekawa), 'pinwheel passes Maekawa at every vertex'); const r = O.gridLayerOrder(pin); ok(!r.ok && r.reason.startsWith('No'), 'pinwheel has no layer order');
  let good = 0, bad = 0; for (let m = 0; m < 4096; m++) { let k = 0; const g = O.emptyGrid(3, 3, () => ((m >> k++) & 1 ? 'M' : 'V')); if (!O.gridVertexChecks(g).every((c) => c.maekawa)) continue; if (O.gridLayerOrder(g).ok) good++; else bad++; } ok(good === 252 && bad === 4, `3 x 3: 252 fold, 4 do not (${good}/${bad})`);
  const strip = { rows: 1, cols: 3, h: [], v: [['V', 'V']] }; ok(O.gridLayerOrder(strip).ok, 'a strip with two valleys rolls up'); }
// 10. Strip polygons
{ const s = O.stripPolygon(5, 1); near(s.turn, 72, 1e-12, 'pentagon turn 72'); near(s.interior, 108, 1e-12, 'pentagon 108'); near(s.creaseAngle, 36, 1e-12, 'crease at 36'); near(s.creaseLength, 1 / Math.sin(Math.PI / 5), 1e-12, 'crease length'); }
console.log(`origami-maths: ${n} checks passed`);
{ const g = O.emptyGrid(3, 3, () => 'V'); ok(!O.gridLayerOrder(g).ok, 'all-valley grid fails (Maekawa)'); console.log(`origami-maths: ${n} checks passed (incl. all-valley)`); }
