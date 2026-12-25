// Checks for src/lib/sci/signed-distance-fields.ts (node tests/eqviz2/signed-distance-fields.mjs)
import assert from 'node:assert/strict';
import * as D from '../../src/lib/sci/signed-distance-fields.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m}: got ${a}, want ${b}`);
const circ = (r, x = 0, y = 0, o = {}) => ({ ...D.defaultShape('circle', x, y), p1: r, ...o });
const scene = (A, B = null, o = {}) => ({ A, B, op: 'union', k: 0.3, off: 0, onion: 0, rep: 0, fix: false, ...o });
// 1. exact primitives
near(D.sdCircle(3, 4, 2), 3, 1e-12, 'circle'); near(D.sdBox(2, 0, 1, 1), 1, 1e-12, 'box face'); near(D.sdBox(2, 2, 1, 1), Math.SQRT2, 1e-12, 'box corner'); near(D.sdBox(0, 0, 1, 2), -1, 1e-12, 'box inside');
near(D.sdSegment(0, 1, -1, 0, 1, 0, 0), 1, 1e-12, 'segment side'); near(D.sdSegment(3, 0, -1, 0, 1, 0, 0.25), 1.75, 1e-12, 'capsule end');
near(D.sdRoundBox(2, 2, 1, 1, 0.5), Math.hypot(1.5, 1.5) - 0.5, 1e-12, 'rounded box corner');
// 2. polygon matches the box and brute-force distance (random points, a concave star)
{ const sq = [[-1, -1], [1, -1], [1, 1], [-1, 1]]; let r = 7; const rnd = () => ((r = (r * 1103515245 + 12345) % 2147483648) / 2147483648) * 4 - 2;
  for (let i = 0; i < 200; i++) { const x = rnd(), y = rnd(); near(D.sdPolygon(x, y, sq), D.sdBox(x, y, 1, 1), 1e-9, 'polygon equals box'); }
  const star = D.starPolygon(5, 1, 0.4), segs = []; for (let i = 0; i < 10; i++) { const a = star[i], b = star[(i + 1) % 10]; segs.push(a[0], a[1], b[0], b[1]); }
  for (let i = 0; i < 200; i++) { const x = rnd(), y = rnd(); near(Math.abs(D.sdPolygon(x, y, star)), D.distToSegs(x, y, segs), 1e-9, 'star distance'); }
  ok(D.sdPolygon(0, 0, star) < 0, 'star centre is inside'); }
// 3. scaling: uniform is exact; stretching without the factor is wrong, with the min factor it is a lower bound
{ const f = D.shapeSdf(circ(0.5, 0, 0, { sx: 2, sy: 2 })); near(f(3, 0), 2, 1e-12, 'uniform scale 2 makes radius 1'); const e = circ(0.5, 0, 0, { sy: 0.4 });
  near(D.shapeSdf(e, false)(0, 1.3), 2.75, 1e-12, 'naive stretched distance'); near(D.shapeSdf(e, true)(0, 1.3), 1.1, 1e-12, 'safe stretched distance equals the true 1.3 - 0.2'); }
// 4. union exact outside, intersection a bound: two unit circles at x = -0.5 and 0.5, point (0, 1.2); the lens corner is at (0, sqrt(0.75))
{ const A = circ(1, -0.5), B = circ(1, 0.5), I = D.sceneSdf(scene(A, B, { op: 'intersect' })).fn; near(I(0, 1.2), 0.3, 1e-12, 'max gives 0.3');
  near(1.2 - Math.sqrt(0.75), 0.3340, 1e-4, 'true distance to the lens corner is 0.334 (bigger)'); }
// 5. smooth min: equals min when far apart, drops by k/4 when equal; offset and onion
near(D.smin(0.2, 0.2, 0.5), 0.075, 1e-12, 'smin of equal values'); near(D.smin(0.1, 2, 0.5), 0.1, 1e-12, 'smin far apart'); near(D.smin(0.3, 0.1, 0), 0.1, 1e-12, 'k = 0 is min');
near(D.sceneSdf(scene(circ(0.5), null, { off: 0.2 })).fn(1, 0), 0.3, 1e-12, 'offset by 0.2'); near(D.sceneSdf(scene(circ(0.5), null, { onion: 0.1 })).fn(0.5, 0), -0.1, 1e-12, 'onion at the outline'); near(D.sceneSdf(scene(circ(0.2), null, { rep: 1 })).fn(2.9, 0.1), Math.hypot(0.1, 0.1) - 0.2, 1e-12, 'repeat folds space');
// 6. marching squares perimeter of a circle and a box, and verdict
{ const box = [-2, -2, 2, 2], g = D.sampleGrid(D.shapeSdf(circ(1)), box, 200), s = D.marchingSquares(g, box, 200); near(D.segLength(s), 2 * Math.PI, 2e-3, 'circle perimeter'); ok(Math.abs(D.distToSegs(1.5, 0, s) - 0.5) < 1e-3, 'brute-force distance to the circle');
  const gb = D.sampleGrid(D.shapeSdf({ ...D.defaultShape('box'), p1: 1, p2: 0.5 }), box, 200); near(D.segLength(D.marchingSquares(gb, box, 200)), 6, 0.06, 'box perimeter'); }
// 7. gradient norm: exact circle is about 1 away from the centre; naive stretch is not
{ const box = [-1.5, -1.5, 1.5, 1.5], N = 120, h = 3 / N, bad = (s) => { const g = D.sampleGrid(D.shapeSdf(s), box, N), e = D.gradientNorm(g, N, h); let k = 0; for (const v of e) if (Math.abs(v - 1) > 0.1) k++; return k / e.length; };
  ok(bad(circ(0.6)) < 0.02, 'exact circle: |grad d| = 1'); ok(bad(circ(0.6, 0, 0, { sy: 0.4 })) > 0.5, 'naive stretch: |grad d| is not 1 over most of the view'); }
// 8. sphere tracing
{ const f = D.shapeSdf(circ(0.5)), t = D.sphereTrace(f, -2, 0, 0); ok(t.status === 'hit' && t.steps === 1, 'head-on ray hits a circle in one step'); near(t.pts[1][0], -0.5, 1e-9, 'hit point');
  const g = D.sphereTrace(f, -2, 0.3, 0); ok(g.status === 'hit' && g.steps === 4, `ray at height 0.3 needs 4 steps (${g.steps})`); ok(D.sphereTrace(f, -2, 0.9, 0, { maxDist: 5 }).status === 'escaped', 'a ray that misses escapes');
  const bad = D.shapeSdf(circ(0.5, 0, 0, { sy: 0.4 })), tr = D.sphereTrace(bad, 0.15, 1.3, -90); ok(tr.status === 'escaped', 'with the naive stretch the ray leaps over the shape'); ok(D.sphereTrace(f, 0, 0, 0).status === 'start-inside', 'starting inside is reported'); }
// 9. typed formula: first-order estimate is right on the curve's neighbourhood and wrong far away
{ const r = D.formulaSdf('x^2 + y^2 - 1'); near(r.fn(1.01, 0), 0.01, 1e-3, 'near the curve'); near(r.fn(2, 0), 0.75, 1e-6, 'far away f/|grad f| = 3/4, true distance 1'); ok(D.formulaSdf('x^2 +').error.length > 0, 'bad formula gives a message'); ok(D.formulaSdf('x^2+y^2=1').fn(1, 0) === 0 || Math.abs(D.formulaSdf('x^2+y^2=1').fn(1, 0)) < 1e-9, 'an equation with = is accepted'); }
console.log(`signed-distance-fields: ${n} checks passed`);
