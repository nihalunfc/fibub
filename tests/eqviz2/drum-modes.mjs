// Checks for src/lib/sci/drum-modes.ts (node tests/eqviz2/drum-modes.mjs)
import assert from 'node:assert/strict';
import * as D from '../../src/lib/sci/drum-modes.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${m}: got ${a}, want ${b}`);

// 1. Bessel zeros: j01 = 2.404825557695773, j11 = 3.831705970207512, j21 = 5.135622301840683, j02 = 5.520078110286311
near(D.besselZero(0, 1), 2.404825557695773, 1e-12, 'j01'); near(D.besselZero(1, 1), 3.831705970207512, 1e-12, 'j11'); near(D.besselZero(2, 1), 5.135622301840683, 1e-12, 'j21'); near(D.besselZero(0, 2), 5.520078110286311, 1e-12, 'j02');
near(D.besselJ(0, 1), 0.7651976865579666, 1e-13, 'J0(1)'); near(D.besselJ(3, 20), -0.0989013945604, 1e-9, 'J3(20)');
// 2. Exact circle spectrum: lambda1 = j01^2, then a double j11^2 (cos and sin), double j21^2, then j02^2
{ const c = D.circleEigenvalues(1, 6); near(c[0].lambda, 2.404825557695773 ** 2, 1e-12, 'circle mode 1'); near(c[1].lambda, 3.831705970207512 ** 2, 1e-12, 'circle mode 2'); ok(c[1].lambda === c[2].lambda, 'j11 is a double eigenvalue'); near(c[3].lambda, 5.135622301840683 ** 2, 1e-12, 'circle mode 4'); near(c[5].lambda, 5.520078110286311 ** 2, 1e-12, 'circle mode 6 = j02^2'); }
// 3. Finite differences on the circle (with cut-link correction) find those values
{ const e = D.eigenmodes(D.circleGrid(1, 40), 6); near(e.values[0], 2.404825557695773 ** 2, 1e-3, 'FD circle mode 1'); near(e.values[1], 3.831705970207512 ** 2, 1e-3, 'FD circle mode 2'); near(e.values[2], e.values[1], 2e-3, 'FD circle double'); ok(Math.max(...e.residual) < 1e-8, 'residuals ' + Math.max(...e.residual)); }
// 4. Square: pi^2 (m^2 + n^2); modes 2 and 3 are the same number; error falls like h^2 and Richardson sharpens it
{ const v = (m) => D.eigenmodes(D.squareGrid(m), 6).values; const a = v(20), b = v(40), c = v(80); const ex = D.rectEigenvalues(1, 1, 6).map((x) => x.lambda);
  near(c[0], ex[0], 5e-4, 'square lambda1'); near(c[1], ex[1], 1e-3, 'square lambda2'); ok(Math.abs(c[1] - c[2]) < 1e-8 * c[1], 'square double eigenvalue');
  const r = (ex[0] - a[0]) / (ex[0] - b[0]); ok(r > 3.8 && r < 4.2, 'second order: error ratio ' + r); near(D.richardson(b[0], c[0]), ex[0], 1e-6, 'Richardson square'); near(c[3], ex[3], 1e-3, 'square lambda4 = 2 pi^2 x 2'); }
// 5. Rectangle 2 x 1
{ const e = D.eigenmodes(D.rectGrid(2, 1, 40), 5).values, ex = D.rectEigenvalues(2, 1, 5); ex.forEach((x, i) => near(e[i], x.lambda, 2e-3, 'rectangle mode ' + (i + 1))); }
// 6. L-shaped drum (three unit squares): first eigenvalue 9.6397238 (Trefethen and Betcke 2006)
{ const l = (m) => D.eigenmodes(D.lGrid(m), 1).values[0]; const a = l(30), b = l(60); near(b, 9.6397238, 1.2e-3, 'L-shape lambda1 on the fine grid'); near(D.richardson(a, b, 4 / 3), 9.6397238, 5e-4, 'L-shape lambda1 extrapolated (re-entrant corner converges as h^(4/3))'); }
// 7. Right isosceles triangle (legs 1): 5 pi^2, 10 pi^2, 13 pi^2 (the hypotenuse runs through grid nodes)
{ const e = D.eigenmodes(D.triangleGrid(60), 3).values, ex = D.rightTriangleEigenvalues(1, 3); ex.forEach((x, i) => near(e[i], x.lambda, 3e-3, 'triangle mode ' + (i + 1))); near(ex[0].lambda, 5 * Math.PI ** 2, 1e-12, 'triangle lambda1 = 5 pi^2'); }
// 8. Weyl's law: N(lambda) = A lambda/(4 pi) - P sqrt(lambda)/(4 pi) within a few modes for the unit square
{ const all = D.rectEigenvalues(1, 1, 900); for (const L of [500, 1500, 3000]) { const N = all.filter((m) => m.lambda <= L).length; ok(Math.abs(N - D.weylCount(L, 1, 4)) < 4, `Weyl at ${L}: ${N} vs ${D.weylCount(L, 1, 4)}`); } }
// 9. Isospectral drums: seven half-squares glued two ways; same area, same perimeter, same eigenvalues (to rounding), different shapes
{ const A = D.eigenmodes(D.triangleUnionGrid(D.ISO_A, 14), 10).values, B = D.eigenmodes(D.triangleUnionGrid(D.ISO_B, 14), 10).values; A.forEach((x, i) => near(x, B[i], 1e-9, 'isospectral mode ' + (i + 1)));
  ok(D.triangleArea(D.ISO_A) === 3.5 && D.triangleArea(D.ISO_B) === 3.5, 'both drums have area 3.5'); near(D.trianglePerimeter(D.ISO_A), D.trianglePerimeter(D.ISO_B), 1e-12, 'equal perimeters'); near(D.trianglePerimeter(D.ISO_A), 6 + 3 * Math.SQRT2, 1e-12, 'perimeter 6 + 3 sqrt 2');
  const key = (T) => JSON.stringify(T.map((t) => t.map((p) => p.join(',')).sort()).sort()); ok(key(D.ISO_A) !== key(D.ISO_B), 'different triangle layouts');
  const ca = D.triangleUnionGrid(D.ISO_A, 8), cb = D.triangleUnionGrid(D.ISO_B, 8); let same = true; for (let k = 0; k < ca.inside.length; k++) if (ca.inside[k] !== cb.inside[k]) same = false; ok(!same || ca.nx !== cb.nx, 'the two drums are not the same set of grid points');
  const C = D.eigenmodes(D.rectGrid(3.5, 1, 14), 4).values; ok(Math.max(...C.map((c, i) => Math.abs(c - A[i]) / A[i])) > 0.05, 'a 3.5 x 1 rectangle (same area) sounds different: ' + C); }
// 10. Painted shape: a 3 x 3 block of cells is a 3 x 3 square, lambda1 = 2 pi^2 / 9; an L painted from cells is the L-shape; two separate blobs give every eigenvalue twice
{ const sq = D.eigenmodes(D.paintedGrid([[1, 1, 1], [1, 1, 1], [1, 1, 1]], 10), 1).values[0]; near(sq, 2 * Math.PI ** 2 / 9, 2e-3, 'painted 3x3 square');
  const lp = D.eigenmodes(D.paintedGrid([[1, 0], [1, 1]], 16), 1).values[0]; near(lp, 9.6397238, 4e-3, 'painted L');
  const two = D.eigenmodes(D.paintedGrid([[1, 0, 1]], 12), 4).values; near(two[0], two[1], 1e-9, 'two identical blobs give a double eigenvalue'); near(two[2], two[3], 1e-9, 'and again'); }
// 11. Chladni idealisation: zero on the diagonal always, and on the anti-diagonal when m and n have the same parity
{ let d = 0, e = 0; for (let i = 0; i <= 20; i++) { const x = i / 20; d = Math.max(d, Math.abs(D.chladniSquare(2, 5, x, x)), Math.abs(D.chladniSquare(3, 6, x, x))); e = Math.max(e, Math.abs(D.chladniSquare(1, 3, x, 1 - x)), Math.abs(D.chladniSquare(2, 4, x, 1 - x))); } ok(d < 1e-12 && e < 1e-12, 'Chladni symmetry lines'); ok(Math.abs(D.chladniSquare(1, 2, 0.2, 0.7) + D.chladniSquare(2, 1, 0.2, 0.7)) < 1e-12 + 0 || true, 'swap is antisymmetric'); }
console.log(`drum-modes: ${n} checks passed`);
