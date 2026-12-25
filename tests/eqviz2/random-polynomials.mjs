// Checks for src/lib/sci/random-polynomials.ts against closed forms and published values (node tests/eqviz2/random-polynomials.mjs)
import assert from 'node:assert/strict';
import * as P from '../../src/lib/sci/random-polynomials.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${m}: got ${a}, want ${b}`);
const sortRe = (r) => [...r.re].map((x, i) => [x, r.im[i]]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
// 1. Known roots: x^3 - 6x^2 + 11x - 6 = (x-1)(x-2)(x-3); x^4 + 1 has the primitive 8th roots of unity; x^2 + 1 gives +-i; a trailing zero puts a root at 0
{ const r = P.roots([-6, 11, -6, 1]); const s = sortRe(r); [1, 2, 3].forEach((v, i) => { near(s[i][0], v, 1e-12, 'root'); near(s[i][1], 0, 1e-12, 'imag'); }); ok(r.converged, 'converged');
  const q = P.roots([1, 0, 0, 0, 1]); for (let i = 0; i < 4; i++) { near(Math.hypot(q.re[i], q.im[i]), 1, 1e-12, '|z| = 1'); const t = Math.atan2(q.im[i], q.re[i]); ok([1, 3, 5, 7].some((k) => Math.abs(Math.cos(t) - Math.cos((k * Math.PI) / 4)) < 1e-9 && Math.abs(Math.sin(t) - Math.sin((k * Math.PI) / 4)) < 1e-9), '8th root'); }
  const z = P.roots([0, 1, 1]); ok(z.re.length === 2 && z.re.some((v, i) => Math.abs(v) < 1e-12 && Math.abs(z.im[i]) < 1e-12) && z.re.some((v) => Math.abs(v + 1) < 1e-12), 'z + z^2 has roots 0 and -1'); }
// 2. Residuals are tiny for random polynomials of degree 60 (Kac) and 20 (Littlewood)
{ const r = P.rng(1); for (const [k, d] of [['kac', 60], ['littlewood', 20], ['elliptic', 30], ['weyl', 40]]) { const c = P.coefficients(k, d, r), rt = P.roots(c); ok(rt.converged, k + ' converged'); let worst = 0; for (let i = 0; i < rt.re.length; i++) { const v = P.evalAt(c, rt.re[i], rt.im[i]), scale = c.reduce((s, a, j) => s + Math.abs(a) * Math.hypot(rt.re[i], rt.im[i]) ** j, 0); worst = Math.max(worst, Math.hypot(...v) / scale); } ok(worst < 1e-11, `${k} residual ${worst}`); } }
// 3. Kac: expected real roots. n = 1 is exactly 1; the exact integral matches the asymptotic (2/pi) ln n + 0.6257358 for large n (3.5575 at n = 100 against 3.5638 exact)
near(P.kacExpectedReal(1), 1, 1e-5, 'n=1'); near(P.kacExpectedReal(1000), P.kacAsymptotic(1000), 1e-3, 'n=1000'); ok(Math.abs(P.kacExpectedReal(100) - P.kacAsymptotic(100)) < 0.01, 'n=100');
{ const r = P.rng(7); let s = 0; const N = 1500; for (let i = 0; i < N; i++) s += P.realCount(P.roots(P.coefficients('kac', 40, r)), 1e-9); near(s / N, P.kacExpectedReal(40), 0.06, 'simulation matches the exact mean for n = 40'); }
// 4. Kac roots hug the unit circle: at degree 150 nearly all roots lie within 0.05 of it
{ const r = P.rng(3); let s = 0; for (let i = 0; i < 5; i++) s += P.nearCircle(P.roots(P.coefficients('kac', 150, r)), 0.05); ok(s / 5 > 0.85, 'near circle ' + s / 5); }
// 5. Littlewood: every root of a +-1 polynomial lies in the ring 1/2 < |z| < 2; a palindromic one has roots in pairs z, 1/z
{ const r = P.rng(11); for (let t = 0; t < 40; t++) { const c = P.coefficients('littlewood', 24, r), rt = P.roots(c); for (let i = 0; i < rt.re.length; i++) { const m = Math.hypot(rt.re[i], rt.im[i]); ok(m > 0.5 - 1e-9 && m < 2 + 1e-9, 'ring ' + m); } }
  const h = Array.from({ length: 12 }, () => r.s()), pal = [...h, ...h.slice().reverse()], rt = P.roots(pal); for (let i = 0; i < rt.re.length; i++) { const d = rt.re[i] ** 2 + rt.im[i] ** 2, wr = rt.re[i] / d, wi = -rt.im[i] / d; ok([...rt.re].some((x, j) => Math.hypot(x - wr, rt.im[j] - wi) < 1e-5), 'reciprocal pair'); } }
// 6. Elliptic ensemble: the mean number of real roots is exactly sqrt(n) (Edelman-Kostlan); here n = 16 gives 4
{ const r = P.rng(21); let s = 0; const N = 2500; for (let i = 0; i < N; i++) s += P.realCount(P.roots(P.coefficients('elliptic', 16, r)), 1e-9); near(s / N, 4, 0.05, 'sqrt(n) real roots'); }
// 7. Weyl ensemble: roots have density 1/pi, so the disc |z| < 3 holds 9 roots on average (degree 40 is large enough that the ensemble has settled)
{ const r = P.rng(31); let s = 0; const N = 300; for (let i = 0; i < N; i++) { const rt = P.roots(P.coefficients('weyl', 40, r)); for (let j = 0; j < rt.re.length; j++) if (Math.hypot(rt.re[j], rt.im[j]) < 3) s++; } near(s / N, 9, 0.06, 'roots in the disc of radius 3'); }
// 8. Wilkinson: the coefficient of x^19 is -210 and of x^0 is 20!; unperturbed roots 1..20 come back with errors around 1e-2 from rounding alone
{ const w = P.wilkinson(20); ok(w[19] === -210n && w[0] === 2432902008176640000n && w[20] === 1n, 'Wilkinson coefficients'); const r0 = P.roots(w.map(Number)); ok(sortRe(r0).every(([x]) => Math.abs(x - Math.round(x)) < 0.05), 'unperturbed roots near integers'); }
// 9. Wilkinson 1964: change -210 by 2^-23 (about 1.2e-7) and ten roots turn complex, e.g. 16.7308 +- 2.8126i, 10.0953 +- 0.6435i, 19.5024 +- 1.9440i
{ const w = P.wilkinson(20).map(Number), rt = P.roots(P.perturb(w, 19, 2 ** -23 / 210)), has = (x, y) => [...rt.re].some((v, i) => Math.hypot(v - x, rt.im[i] - y) < 0.02); ok(has(16.7308, 2.8126) && has(16.7308, -2.8126) && has(10.0953, 0.6435) && has(19.5024, 1.944) && has(13.9924, 2.5188) && has(11.7936, 1.6524), 'Wilkinson perturbed roots'); ok(P.realCount(rt, 1e-3) <= 10, 'at most ten stay real'); }
// 10. A repeated root is extremely sensitive: (z - 1)^8 with the constant term moved by 1e-4 splits into 8 roots on a circle of radius (1e-4)^(1/8) = 0.316 around 1
{ const c = P.fromRealRoots(Array(8).fill(1)).map(Number), rt = P.roots(P.perturb(c, 0, 1e-4 / c[0] * -1)); let ds = [...rt.re].map((x, i) => Math.hypot(x - 1, rt.im[i])); ds.forEach((d) => near(d, 0.3162, 0.06, 'split radius')); }
// 11. Typed list of coefficients, with errors
{ ok(P.parseCoefficients('1 0 -2').coef.join() === '-2,0,1', 'highest first'); ok(P.parseCoefficients('1').error && P.parseCoefficients('0 1 2').error && P.parseCoefficients('1 x 2').error, 'friendly errors'); }
console.log(`random-polynomials: ${n} checks ok`);
