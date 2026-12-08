// Checks for src/lib/sci/differential-forms.ts (node tests/eqviz2/differential-forms.mjs)
import assert from 'node:assert/strict';
import * as D from '../../src/lib/sci/differential-forms.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${m}: got ${a}, want ${b}`);
const rot = (x, y) => [-y, x], src = (x, y) => [x, y];

// 1. Rotation field (-y, x): curl 2 everywhere, so circulation round a circle of radius r is 2 pi r^2 on both sides
{ const g = D.green(rot, { kind: 'circle', cx: 0.7, cy: -0.4, r: 1.3 }); near(g.circ, 2 * Math.PI * 1.69, 1e-9, 'circulation'); near(g.curlInt, 2 * Math.PI * 1.69, 1e-6, 'integral of curl'); near(g.flux, 0, 1e-9, 'rotation has no flux'); ok(D.agree(g.circ, g.curlInt), 'sides agree'); }
// 2. Source (x, y): divergence 2, flux 2 pi r^2
{ const g = D.green(src, { kind: 'circle', cx: 0, cy: 0, r: 2 }); near(g.flux, 8 * Math.PI, 1e-9, 'flux'); near(g.divInt, 8 * Math.PI, 1e-6, 'integral of div'); near(g.circ, 0, 1e-9, 'source has no circulation'); }
// 3. Rectangle [0,2] x [0,1], F = (x^2 y, x y^2): curl = y^2 - x^2, integral 2/3 - 8/3 = -2; div = 2xy + 2xy, integral 4 * (2) * (1/2) /... = 4 * int x dx * int y dy = 4 * 2 * 0.5 = 4
{ const F = (x, y) => [x * x * y, x * y * y]; const g = D.green(F, { kind: 'rect', cx: 1, cy: 0.5, w: 2, h: 1 }); near(g.circ, -2, 1e-9, 'rectangle circulation'); near(g.curlInt, -2, 1e-6, 'rectangle integral of curl'); near(g.flux, 4, 1e-9, 'rectangle flux'); near(g.divInt, 4, 1e-6, 'rectangle integral of div'); }
// 4. Polygons: a triangle and a concave L, either direction round (clockwise input is turned round)
{ const tri = { kind: 'poly', pts: [[0, 0], [2, 0], [0, 2]] }; const g = D.green(rot, tri); near(g.circ, 4, 1e-9, 'triangle circulation = 2 x area'); near(g.curlInt, 4, 1e-6, 'triangle integral of curl');
  const L = [[0, 0], [2, 0], [2, 1], [1, 1], [1, 2], [0, 2]]; const gl = D.green(rot, { kind: 'poly', pts: L }); near(gl.area, 3, 1e-12, 'L-shape area'); near(gl.circ, 6, 1e-9, 'L-shape circulation'); near(gl.curlInt, 6, 1e-6, 'L-shape integral of curl'); near(D.areaIntegral(() => 1, { kind: 'poly', pts: L }), 3, 1e-9, 'ear clipping covers the L exactly');
  const gcw = D.green(rot, { kind: 'poly', pts: L.slice().reverse() }); near(gcw.circ, 6, 1e-9, 'clockwise input is turned round'); }
// 5. The vortex (-y, x)/(x^2 + y^2): curl 0 everywhere it is defined, yet circulation 2 pi round the origin
{ const V = (x, y) => { const r2 = x * x + y * y; return [-y / r2, x / r2]; };
  const a = D.green(V, { kind: 'circle', cx: 0, cy: 0, r: 1.5 }); near(a.circ, 2 * Math.PI, 1e-9, 'vortex circulation round the origin'); near(a.curlInt, 0, 1e-6, 'vortex curl integrates to 0'); ok(!D.agree(a.circ, a.curlInt), 'the two sides disagree'); near(a.gapCirc, 2 * Math.PI, 1e-6, 'gap is 2 pi');
  const b = D.green(V, { kind: 'circle', cx: 3, cy: 0, r: 1 }); near(b.circ, 0, 1e-9, 'loop that misses the origin'); ok(D.agree(b.circ, b.curlInt), 'agree away from the origin');
  const tp = D.troublePoints(V, { kind: 'circle', cx: 0, cy: 0, r: 1.5 }); ok(tp.length > 0 && Math.hypot(tp[0][0], tp[0][1]) < 1e-9, 'the hole at the origin is found'); ok(D.troublePoints(V, { kind: 'circle', cx: 3, cy: 0, r: 1 }).length === 0, 'no hole in a loop that misses it');
  const e = D.exactness(V); ok(e.closed && !e.exact && Math.abs(e.ringCirc - 2 * Math.PI) < 1e-6, 'vortex is closed but not exact'); }
// 6. The point source (x, y)/(x^2 + y^2): div 0 but flux 2 pi round the origin
{ const S = (x, y) => { const r2 = x * x + y * y; return [x / r2, y / r2]; }; const g = D.green(S, { kind: 'circle', cx: 0, cy: 0, r: 2 }); near(g.flux, 2 * Math.PI, 1e-9, 'source flux'); near(g.divInt, 0, 1e-6, 'its divergence integrates to 0'); }
// 7. Exact versus closed versus neither
{ const G = (x, y) => [2 * x * y, x * x]; const eg = D.exactness(G); ok(eg.closed && eg.exact, 'gradient of x^2 y is exact'); ok(!D.exactness(rot).closed, '(-y, x) is not closed'); const sad = D.exactness((x, y) => [y, x]); ok(sad.exact, 'saddle (y, x) = grad(xy) is exact'); }
// 8. Path independence for a gradient field: along a straight line and along an arc from A to B the integral is f(B) - f(A), f = x^2 y
{ const G = (x, y) => [2 * x * y, x * x], f = (x, y) => x * x * y; const A = [0.5, -1], B = [2, 1.5]; const want = f(...B) - f(...A);
  near(D.pathIntegral(G, D.arcPath(A, B, 0)), want, 1e-9, 'straight'); near(D.pathIntegral(G, D.arcPath(A, B, 0.8)), want, 1e-8, 'arc bulging left'); near(D.pathIntegral(G, D.arcPath(A, B, -1.2)), want, 1e-8, 'arc bulging right');
  const arc = D.arcPath(A, B, 0.8); const mid = arc[arc.length >> 1]; const cx = (A[0] + B[0]) / 2, cy = (A[1] + B[1]) / 2; const dx = B[0] - A[0], dy = B[1] - A[1], c = Math.hypot(dx, dy); near(Math.hypot(mid[0] - cx, mid[1] - cy), 0.8, 1e-9, 'sagitta of the arc'); ok(((mid[0] - cx) * -dy + (mid[1] - cy) * dx) / c > 0, 'positive sagitta bulges left');
  // in a field with curl the two paths differ by exactly the curl integral between them
  const arcP = D.arcPath([0, 0], [2, 0], 0.5); const diff = D.pathIntegral(rot, D.arcPath([0, 0], [2, 0], 0)) - D.pathIntegral(rot, arcP); const r = 1.25, lens = r * r * Math.acos(0.6) - 0.75; near(diff, 2 * lens, 1e-3, 'straight minus arc = curl x area of the lens (curl 2)'); }
// 9. Broken: a jump field (0, sign x). Curl is a spike along x = 0 that central differences step over, so the area integral is 0 but the circulation is 4
{ const J = (x, y) => [0, x < 0 ? -1 : 1]; const g = D.green(J, { kind: 'rect', cx: 0, cy: 1, w: 2, h: 2 }); near(g.circ, 4, 1e-9, 'jump field circulation'); near(g.curlInt, 0, 1e-6, 'numerical curl misses the jump'); ok(!D.agree(g.circ, g.curlInt), 'flagged as disagreeing'); }
// 10. 3D Stokes on a hemisphere of radius a: F = (y, z, x) has curl (-1, -1, -1); circulation, hemisphere and disc all give -pi a^2; the closed sphere gives 0
{ const a = 1.7; const s = D.stokes3((x, y, z) => [y, z, x], a); near(s.circ, -Math.PI * a * a, 1e-9, '3D circulation'); near(s.hemi, -Math.PI * a * a, 1e-6, 'flux through hemisphere'); near(s.disc, -Math.PI * a * a, 1e-6, 'flux through the flat disc'); near(s.closed, 0, 1e-6, 'closed sphere: 0');
  const t = D.stokes3((x, y, z) => [-y, x, z * z], 1); near(t.circ, 2 * Math.PI, 1e-9, 'rotation about z'); near(t.hemi, 2 * Math.PI, 1e-6, 'hemisphere'); near(D.curl3((x, y, z) => [x * y, y * z, z * x], 1, 2, 3)[0], -2, 1e-6, 'curl of (xy, yz, zx) at (1,2,3): x-component = -y'); }
console.log(`differential-forms: ${n} checks passed`);
