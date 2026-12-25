// Checks for src/lib/sci/fractal-explorer-families.ts (node tests/eqviz2/fractal-explorer-upgrade.mjs)
import assert from 'node:assert/strict';
import * as X from '../../src/lib/sci/fractal-explorer-families.ts';
import { escapeCount } from '../../src/lib/sci/fractal.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m}: got ${a}, want ${b}`);
// 1. z^3 - 1: three roots, the cube roots of unity
{ const r = X.distinctRoots(X.parsePolynomial('z^3 - 1')); ok(r.length === 3 && r.every((x) => x.mult === 1), 'three simple roots'); const m = r.map((x) => [x.re, x.im]); near(m[0][0], -0.5, 1e-9, 'root re -1/2'); near(Math.abs(m[0][1]), Math.sqrt(3) / 2, 1e-9, 'root im sqrt3/2'); ok(r.some((x) => Math.abs(x.re - 1) < 1e-9 && Math.abs(x.im) < 1e-9), 'root 1'); }
// 2. Newton basins of z^3 - 1: the real axis side (x > 0) falls to 1; the three rays 120 degrees apart each go to their own root
{ const p = X.flatten(X.parsePolynomial('z^3 - 1')), R = X.distinctRoots(X.parsePolynomial('z^3 - 1')), roots = R.flatMap((r) => [r.re, r.im]);
  const b = (x, y) => X.newtonBasin(p, roots, x, y, 100).basin; const one = R.findIndex((r) => r.re > 0.9);
  ok(b(2, 0.1) === one && b(0.9, 0.05) === one, 'start near 1 falls to 1'); ok(new Set([b(0.3, 0.3), b(-0.5, 0.9), b(-0.5, -0.9)]).size >= 2, 'different starts reach different roots');
  const seen = new Set(); for (let i = 0; i < 60; i++) for (let j = 0; j < 60; j++) seen.add(b(-2 + i / 15 + 0.01, -2 + j / 15 + 0.013)); seen.delete(-1); ok(seen.size === 3, 'exactly 3 basins on a grid: ' + [...seen]); }
// 3. Double root: (z-1)^2 (z+1) has roots 1 (twice) and -1; Newton is only linear at the double root (error halves each step), so it takes many more steps
{ const q = X.parsePolynomial('(z-1)^2*(z+1)'); const R = X.distinctRoots(q); ok(R.length === 2 && R.find((r) => Math.abs(r.re - 1) < 1e-6).mult === 2, 'double root found with multiplicity 2'); const p = X.flatten(q), roots = R.flatMap((r) => [r.re, r.im]);
  const a = X.newtonBasin(p, roots, 1.5, 0.2, 500), s = X.newtonBasin(X.flatten(X.parsePolynomial('(z-1)*(z+1)*(z+2)')), [1, 0, -1, 0, -2, 0], 1.5, 0.2, 500); ok(a.basin >= 0 && a.steps > 3 * s.steps, `double root is slow: ${a.steps} steps against ${s.steps}`); }
// 4. Newton on z^2 + 1 from the real axis never settles (real starts stay real); off the axis it does
{ const q = X.parsePolynomial('z^2 + 1'), p = X.flatten(q), R = X.distinctRoots(q), roots = R.flatMap((r) => [r.re, r.im]); ok(X.newtonBasin(p, roots, 0.7, 0, 300).basin === -1, 'real start never converges'); ok(X.newtonBasin(p, roots, 0.7, 0.01, 300).basin >= 0, 'start just off the axis converges'); near(R[0].im, -1, 1e-9, 'roots are +-i'); }
// 5. Complex coefficients and i; errors
{ const r = X.distinctRoots(X.parsePolynomial('z^2 - 2*i')); near(r[0].re * r[0].re - r[0].im * r[0].im, 0, 1e-9, 'roots of z^2 = 2i: re^2 = im^2'); ok(Math.abs(Math.abs(r[0].re) - 1) < 1e-9, 'roots are +-(1+i)'); for (const bad of ['sin(z)', 'z^-1', 'z^0.5', 'w + 1', '5']) { let m = ''; try { X.parsePolynomial(bad); } catch (e) { m = e.message; } ok(m.length > 0, 'refuses ' + bad); } }
// 6. Roots of a degree-5 polynomial: z^5 - 1 gives five unit-modulus roots; Vieta: sum of roots of z^4 - 3z^3 + ... = 3
{ const r = X.distinctRoots(X.parsePolynomial('z^5 - 1')); ok(r.length === 5 && r.every((x) => Math.abs(Math.hypot(x.re, x.im) - 1) < 1e-9), 'fifth roots of unity'); const s = X.polyRoots(X.parsePolynomial('z^4 - 3z^3 + 2z - 7')); near(s.reduce((a, c) => a + c[0], 0), 3, 1e-9, 'Vieta sum of roots'); }
// 7. Multibrot d = 2 is the Mandelbrot set; d = 3 has two-fold symmetry about the origin; integer d is symmetric about the real axis
{ for (const [x, y] of [[-0.75, 0.1], [0.3, 0.5], [0, 1.1], [-1.9, 0], [0.25, 0.01], [-0.1, 0.65]]) { const a = X.multibrotValue(x, y, 2, 300), b = escapeCount(0, 0, x, y, 300) < 0; ok((a < 0) === b, `multibrot d=2 agrees with Mandelbrot at ${x},${y}`); }
  ok((X.multibrotValue(0.3, 0.4, 3, 200) < 0) === (X.multibrotValue(-0.3, -0.4, 3, 200) < 0) && (X.multibrotValue(0.9, 0.5, 3, 200) < 0) === (X.multibrotValue(-0.9, -0.5, 3, 200) < 0), 'd = 3 is symmetric under c -> -c'); ok((X.multibrotValue(-1.1, 0.4, 3, 200) < 0) === (X.multibrotValue(-1.1, -0.4, 3, 200) < 0), 'integer d: mirror symmetry'); }
// 8. Real d on the principal branch: z^2.5 for z = -1 is exp(2.5 i pi) = i, the cut sits on the negative real axis
{ const a = X.powReal(-1, 0, 2.5), b = X.powReal(-1, -1e-12, 2.5); near(a[0], 0, 1e-9, 'Re (-1)^2.5'); near(a[1], 1, 1e-9, 'Im (-1)^2.5 = 1'); near(b[1], -1, 1e-6, 'just below the cut gives the other side'); near(X.multibrotBail(2), 2, 1e-12, 'bail 2 for d = 2'); near(X.multibrotBail(1.5), 4, 1e-12, 'bail 4 for d = 1.5'); }
// 9. Burning ship: on the real axis it is the same map as the Mandelbrot set (|x|^2 = x^2), so it spans -2 to 1/4 there; it is not mirror symmetric off the axis
{ ok(X.shipValue(0, 0, 500) < 0 && X.shipValue(-1.9, 0, 500) < 0 && X.shipValue(0.2, 0, 2000) < 0, 'real axis points inside'); ok(X.shipValue(0.3, 0, 2000) >= 0 && X.shipValue(-2.1, 0, 500) >= 0, 'real axis points outside'); let diff = 0; for (let i = 0; i < 40; i++) for (let j = 1; j < 40; j++) { const x = -2 + i * 0.07, y = j * 0.05; if ((X.shipValue(x, y, 300) < 0) !== (X.shipValue(x, -y, 300) < 0)) diff++; } ok(diff > 20, 'ship is not symmetric about the real axis: ' + diff + ' pixels differ'); }
// 10. Tricorn: c = 0 inside, c = 1 outside, symmetric under c -> conj(c) rotation by 120 deg: values at c and c*e^{2 pi i/3} agree
{ ok(X.tricornValue(0, 0, 300) < 0 && X.tricornValue(1, 0, 300) >= 0, 'tricorn membership'); const c = [-0.4, 0.3], w = 2 * Math.PI / 3, d = [c[0] * Math.cos(w) - c[1] * Math.sin(w), c[0] * Math.sin(w) + c[1] * Math.cos(w)]; ok((X.tricornValue(c[0], c[1], 400) < 0) === (X.tricornValue(d[0], d[1], 400) < 0), 'tricorn has three-fold rotation symmetry'); }
// 11. Phoenix with p = 0 is the Julia set z^2 + c; with real c, p the picture is symmetric about the real axis
{ for (const [x, y] of [[0.1, 0.2], [1.3, 0.1], [-0.5, 0.7], [0.0, 0.0]]) { const a = X.phoenixValue(x, y, -0.4, 0, 400) < 0, b = escapeCount(x, y, -0.4, 0, 400) < 0; ok(a === b, `phoenix p=0 equals Julia at ${x},${y}`); } ok((X.phoenixValue(0.2, 0.3, 0.5667, -0.5, 300) < 0) === (X.phoenixValue(0.2, -0.3, 0.5667, -0.5, 300) < 0), 'phoenix mirror symmetry'); }
console.log(`fractal-explorer-upgrade: ${n} checks passed`);
