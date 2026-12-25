// Checks for src/lib/sci/eulers-formula.ts (node tests/eqviz2/eulers-formula.mjs)
import assert from 'node:assert/strict';
import * as E from '../../src/lib/sci/eulers-formula.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m}: got ${a}, want ${b}`);
const nearC = (a, b, tol, m) => { near(a[0], b[0], tol, m + ' (re)'); near(a[1], b[1], tol, m + ' (im)'); };

// 1. e^{i pi} + 1 = 0 (the imaginary part is only the floating-point error 1.2246e-16); e^{i pi/2} = i; e^{2 pi i} = 1
{ const z = E.exp([0, Math.PI]); nearC(E.add(z, [1, 0]), [0, 0], 2e-16, 'e^{i pi} + 1'); near(z[1], 1.2246467991473532e-16, 1e-30, 'sin(pi) in floating point'); nearC(E.exp([0, Math.PI / 2]), [0, 1], 1e-15, 'e^{i pi/2} = i'); nearC(E.exp([0, 2 * Math.PI]), [1, 0], 3e-16, 'e^{2 pi i}'); }
// 2. Taylor series: the series sum of (i theta)^k / k! equals cos + i sin; the error after N terms is below |theta|^(N+1)/(N+1)!
{ const th = 2.5, N = 12, { sums } = E.seriesPath(th, N), z = E.cis(th); const err = E.abs(E.sub(sums[N], z)); const fact = (m) => (m < 2 ? 1 : m * fact(m - 1)); ok(err <= Math.pow(th, N + 1) / fact(N + 1) * 1.001 && err > 0, 'series error ' + err + ' is within the Taylor remainder bound');
  // the odd terms make sin, even terms make cos: first terms 1, i theta, -theta^2/2, -i theta^3/6
  const { terms } = E.seriesPath(th, 3); nearC(terms[1], [0, th], 1e-15, 'term 1'); nearC(terms[2], [-th * th / 2, 0], 1e-15, 'term 2'); nearC(terms[3], [0, -(th ** 3) / 6], 1e-15, 'term 3'); }
// 3. The limit (1 + i theta / n)^n tends to e^{i theta} with error about theta^2 / (2n)
{ const th = 2; for (const N of [100, 10000, 1000000]) { const err = E.abs(E.sub(E.limitValue(th, N), E.cis(th))); near(err / (th * th / (2 * N)), 1, 0.02, `limit error at n = ${N} follows theta^2/(2n)`); }
  const path = E.limitPath(1.5, 60); nearC(path[60], E.limitValue(1.5, 60), 1e-12, 'repeated multiplication equals the closed form'); ok(path.length === 61, 'n rotations give n+1 corners'); }
// 4. De Moivre: (cos t + i sin t)^n = cos nt + i sin nt
{ let z = [1, 0]; const c = E.cis(0.4); for (let i = 0; i < 7; i++) z = E.mul(z, c); nearC(z, E.cis(2.8), 1e-13, 'de Moivre n = 7'); }
// 5. Roots of unity: n of them, z^n = 1, they sum to 0 (n > 1) and multiply to (-1)^(n+1)
for (const N of [2, 3, 5, 12]) { const r = E.roots(N); ok(r.length === N, 'count'); let s = [0, 0], p = [1, 0]; for (const z of r) { s = E.add(s, z); p = E.mul(p, z); let w = [1, 0]; for (let i = 0; i < N; i++) w = E.mul(w, z); nearC(w, [1, 0], 1e-12, `root^${N} = 1`); } nearC(s, [0, 0], 1e-12, `sum of ${N}th roots`); nearC(p, [N % 2 ? 1 : -1, 0], 1e-12, `product of ${N}th roots`); }
// 6. Multiplying adds angles and multiplies sizes
{ const a = E.mul([2 * Math.cos(0.5), 2 * Math.sin(0.5)], [3 * Math.cos(1.1), 3 * Math.sin(1.1)]); near(E.abs(a), 6, 1e-12, 'moduli multiply'); near(E.arg(a), 1.6, 1e-12, 'angles add'); }
// 7. cos and sin from exponentials: cos t = (e^{it} + e^{-it}) / 2, sin t = (e^{it} - e^{-it}) / 2i
{ const t = 0.9, a = E.cis(t), b = E.cis(-t); nearC([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], [Math.cos(t), 0], 1e-15, 'cos from exponentials'); nearC([(a[1] - b[1]) / 2, -(a[0] - b[0]) / 2], [Math.sin(t), 0], 1e-15, 'sin from exponentials'); }
// 8. i^i = e^{-pi/2} = 0.2078795763507619 (principal), and the other values are e^{-pi/2 - 2 pi k}: all real
{ const v = E.pow([0, 1], [0, 1]); nearC(v, [0.20787957635076193, 0], 1e-15, 'i^i'); const v1 = E.pow([0, 1], [0, 1], 1); nearC(v1, [Math.exp(-Math.PI / 2 - 2 * Math.PI), 0], 1e-15, 'i^i, branch k = 1'); nearC(E.pow([0, 1], [0, 1], -1), [Math.exp(-Math.PI / 2 + 2 * Math.PI), 0], 1e-9, 'i^i, branch k = -1 = 111.3'); }
// 9. Branch problems: principal Log(-1) = i pi; Log(e^{4i}) = i (4 - 2 pi), not 4i; (e^{2 pi i})^{1/2} is 1 by the principal power but e^{pi i} = -1 by the exponent rule; (-1)^{1/3} has three values
{ nearC(E.log([-1, 0]), [0, Math.PI], 1e-15, 'Log(-1)'); nearC(E.log(E.cis(4)), [0, 4 - 2 * Math.PI], 1e-15, 'Log(e^{4i})'); near(E.principal(4), 4 - 2 * Math.PI, 1e-15, 'principal angle of 4');
  const a = E.pow(E.exp([0, 2 * Math.PI]), [0.5, 0]); nearC(a, [1, 0], 1e-12, '(e^{2 pi i})^{1/2} by the principal power is 1'); nearC(E.exp([0, Math.PI]), [-1, 0], 1e-15, 'but e^{2 pi i / 2} is -1');
  const c = E.nthRoots([-1, 0], 3); ok(c.length === 3, 'three cube roots'); nearC(c[0], [0.5, Math.sqrt(3) / 2], 1e-15, 'principal cube root of -1'); nearC(c[1], [-1, 0], 1e-12, 'the real cube root -1'); nearC(c[2], [0.5, -Math.sqrt(3) / 2], 1e-12, 'third cube root');
  nearC(E.pow([-1, 0], [1 / 3, 0]), c[0], 1e-12, 'principal power (-1)^(1/3)'); ok(E.log([0, 0]) === null && E.pow([0, 0], [-1, 0]) === null, 'no log of 0, no 0^-1'); }
// 10. Spirals e^{(a+ib)t}: modulus e^{at}, period 2 pi / b, half-life ln 2 / |a|
{ const a = -0.25, b = 3, z = (t) => E.exp([a * t, b * t]); near(E.abs(z(4)), Math.exp(-1), 1e-14, 'modulus'); const T = 2 * Math.PI / b; near(E.arg(z(T)), 0, 1e-12, 'back on the real axis after one period'); near(E.abs(z(Math.log(2) / 0.25)), 0.5, 1e-14, 'half-life'); }
// 11. Parser for typed complex numbers
{ nearC(E.parseComplex('1+2i'), [1, 2], 0, '1+2i'); nearC(E.parseComplex('-i'), [0, -1], 0, '-i'); nearC(E.parseComplex(' 3 - 0.5i '), [3, -0.5], 0, '3 - 0.5i'); nearC(E.parseComplex('2i'), [0, 2], 0, '2i'); nearC(E.parseComplex('-1'), [-1, 0], 0, '-1'); nearC(E.parseComplex('pi/2'), [Math.PI / 2, 0], 1e-15, 'pi/2'); nearC(E.parseComplex('1/3'), [1 / 3, 0], 1e-15, '1/3'); nearC(E.parseComplex('1e-2+i'), [0.01, 1], 1e-15, '1e-2+i'); ok(E.parseComplex('abc') === null && E.parseComplex('') === null && E.parseComplex('1+') === null, 'bad text gives null'); }
console.log(`eulers-formula: ${n} checks passed`);
