// Checks for src/lib/sci/lyapunov-fractal.ts (node tests/eqviz2/lyapunov-fractal.mjs)
import assert from 'node:assert/strict';
import * as L from '../../src/lib/sci/lyapunov-fractal.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m}: got ${a}, want ${b}`);
const M = L.MAPS.logistic, lam = (seq, a, b, N = 200000, x0 = 0.3) => L.lyapunov(seq, a, b, M, N, 1000, x0);

// 1. Attracting fixed point of the logistic map, r = 2.5: x* = 0.6, f' = -0.5, so the exponent is ln 0.5 = -0.693147
near(lam('A', 2.5, 2.5), Math.log(0.5), 1e-9, 'r = 2.5'); near(L.logisticFixedExponent(2.5), Math.log(0.5), 1e-15, 'formula');
// 2. Period-2 cycle at r = 3.2: exponent (1/2) ln|-r^2 + 2r + 4| = (1/2) ln 0.16 = -0.916291
near(lam('A', 3.2, 3.2), 0.5 * Math.log(0.16), 1e-9, 'r = 3.2'); near(L.logisticPeriod2Exponent(3.2), 0.5 * Math.log(0.16), 1e-12, 'period-2 formula');
// 3. Full chaos r = 4: exponent ln 2 = 0.693147 (the orbit is conjugate to the doubling map), to the accuracy of a 200000-step average
near(lam('A', 4, 4), Math.LN2, 0.003, 'r = 4');
// 4. Feigenbaum point r = 3.5699456718695...: the exponent is 0 (the edge of chaos)
near(lam('A', 3.5699456718695445, 3.5699456718695445, 400000), 0, 0.001, 'accumulation point');
// 5. Sequence AB with a = b = r is the plain logistic map; AAAA..., AB cycled and shifted (BA) agree for a long run
near(lam('AB', 3.2, 3.2), lam('A', 3.2, 3.2), 1e-12, 'AB with a = b'); near(lam('AABAB', 3.5, 3.9, 400000), lam('ABABA', 3.5, 3.9, 400000), 0.01, 'cyclic shift of a sequence');
// 6. A stable 2-cycle of AB with a = 3.2, b = 3.3: exponent equals (1/2) ln|f'_a(x) f'_b(f_a(x))| at the cycle found by iterating the composed map
{ const a = 3.2, b = 3.3, fa = (x) => a * x * (1 - x), fb = (x) => b * x * (1 - x); let x = 0.4; for (let i = 0; i < 5000; i++) x = fb(fa(x));
  const direct = 0.5 * Math.log(Math.abs(a * (1 - 2 * x) * b * (1 - 2 * fa(x)))); near(L.lyapunov('AB', a, b, M, 20000, 5000, 0.4), direct, 1e-9, 'AB 2-cycle by composition'); ok(direct < 0, 'it is stable'); }
// 7. Broken: r above 4 escapes to infinity and gives NaN, never a number; r = 2 starts on the critical point and the log is clamped (very negative, finite)
ok(Number.isNaN(L.lyapunov('A', 4.2, 4.2, M, 400, 100, 0.5)), 'r = 4.2 escapes'); const sup = L.lyapunov('A', 2, 2, M, 400, 100, 0.5); ok(Number.isFinite(sup) && sup < -100, 'superstable gives a large negative number ' + sup);
// 8. Near a bifurcation few iterations are unreliable: at r = 3 (period doubling) the exponent tends to 0 from below like 1/N; 100 iterations are far from the converged value
{ const short = L.lyapunov('A', 3, 3, M, 100, 100, 0.3), long = L.lyapunov('A', 3, 3, M, 1e6, 1000, 0.3); near(long, 0, 0.002, 'r = 3 long run'); ok(Math.abs(short) > Math.abs(long), `100 iterations (${short}) are less accurate than 1e6 (${long})`); }
// 9. Sine map r sin(pi x): fixed point at r = 0.5 is x = 0.5, f' = r pi cos(pi/2) = 0 (superstable); at r = 0.4 the fixed point x* has exponent ln|r pi cos(pi x*)|, found by Newton
{ const S = L.MAPS.sine, r = 0.4; let x = 0.3; for (let i = 0; i < 80; i++) { const g = r * Math.sin(Math.PI * x) - x, dg = r * Math.PI * Math.cos(Math.PI * x) - 1; x -= g / dg; }
  near(L.lyapunov('A', r, r, S, 5000, 500, 0.3), Math.log(Math.abs(r * Math.PI * Math.cos(Math.PI * x))), 1e-9, 'sine map fixed point'); }
// 10. Grid and line helpers: the diagonal of the AB picture is the logistic exponent; the grid has one number per pixel
{ const g = L.lyapunovGrid('AB', M, 3, 4, 3, 4, 8, 8, 300, 100); ok(g.length === 64, 'grid size'); const line = L.lyapunovLine('A', M, 'diag', 0, 2.5, 2.5, 2, 1000, 200); ok(line.v.length === 2 && Math.abs(line.v[0] - Math.log(0.5)) < 1e-6, 'diag line'); ok(L.cleanSequence('a b xAB!!') === 'ABAB', 'sequence cleaned'); }
console.log(`lyapunov-fractal: ${n} checks passed`);
