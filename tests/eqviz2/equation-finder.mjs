// #T1336 Equation finder: pure-maths checks. Run with `node tests/eqviz2/equation-finder.mjs`.
import assert from 'node:assert/strict';
import * as E from '../../src/lib/sci/equation-finder.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; console.log('PASS  equation-finder: ' + m); };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m} (${a} vs ${b})`);
const lcg = (seed) => { let a = seed; return () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; }; };
const rk4 = (f, x0, dt, N) => { const T = [], X = x0.map(() => []); let x = x0.slice(); for (let i = 0; i < N; i++) { T.push(i * dt); x.forEach((v, k) => X[k].push(v)); const k1 = f(x), k2 = f(x.map((v, j) => v + dt / 2 * k1[j])), k3 = f(x.map((v, j) => v + dt / 2 * k2[j])), k4 = f(x.map((v, j) => v + dt * k3[j])); x = x.map((v, j) => v + dt / 6 * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j])); } return { T: Float64Array.from(T), X: X.map((a) => Float64Array.from(a)) }; };
const coefOf = (c, name) => { const i = c.names.indexOf(name); return i < 0 ? 0 : c.coef[i]; };

// 1 least squares: exact line through noiseless points
{ const x = Float64Array.from({ length: 20 }, (_, i) => i), y = x.map((v) => 4 - 2.5 * v); const c = E.lstsq([new Float64Array(20).fill(1), x], y); near(c[0], 4, 1e-9, 'lstsq intercept'); near(c[1], -2.5, 1e-9, 'lstsq slope'); }
// 2 a duplicated column does not break it (rank deficient)
{ const x = Float64Array.from({ length: 20 }, (_, i) => i / 3), y = x.map((v) => 2 * v); const c = E.lstsq([x, x], y); near(c[0] + c[1], 2, 1e-8, 'duplicate columns share the coefficient'); }
// 3 y = 3x^2 + 2 recovered from clean data
{ const x = Float64Array.from({ length: 60 }, (_, i) => -3 + 6 * i / 59), y = x.map((v) => 3 * v * v + 2); const lib = E.makeLibrary(['x'], { ...E.defaultLib, degree: 4, trig: true, exp: true }); const { terms, cols } = E.evalLibrary(lib, [x]); const r = E.discover('y', terms, cols, y);
  ok(r.best.names.join() === '1,x^2', 'y = 3x^2 + 2: the chosen model has exactly the terms 1 and x^2'); near(coefOf(r.best, 'x^2'), 3, 1e-9, 'x^2 coefficient'); near(coefOf(r.best, '1'), 2, 1e-9, 'constant'); ok(r.front[0].complexity < r.best.complexity, 'the ranked list also has a simpler, worse model'); }
// 4 Lorenz from clean data, derivatives by finite differences
{ const { T, X } = rk4((s) => [10 * (s[1] - s[0]), s[0] * (28 - s[2]) - s[1], s[0] * s[1] - 8 / 3 * s[2]], [-8, 7, 27], 0.001, 8000); const m = E.discoverDynamics(T, X, ['x', 'y', 'z'], { ...E.defaultLib, degree: 2 });
  near(coefOf(m[0].best, 'x'), -10, 1e-3, 'Lorenz: dx/dt has -10 x'); near(coefOf(m[0].best, 'y'), 10, 1e-3, 'Lorenz: dx/dt has +10 y');
  near(coefOf(m[1].best, 'x'), 28, 1e-3, 'Lorenz: dy/dt has 28 x'); near(coefOf(m[1].best, 'x·z'), -1, 1e-3, 'Lorenz: dy/dt has -x z'); near(coefOf(m[1].best, 'y'), -1, 1e-3, 'Lorenz: dy/dt has -y');
  near(coefOf(m[2].best, 'x·y'), 1, 1e-3, 'Lorenz: dz/dt has x y'); near(coefOf(m[2].best, 'z'), -8 / 3, 1e-3, 'Lorenz: dz/dt has -8/3 z'); ok(m[0].best.names.length === 2 && m[1].best.names.length === 3 && m[2].best.names.length === 2, 'Lorenz: exactly 2, 3 and 2 terms (7 in all)'); }
// 5 damped oscillator x'' = -4x - 0.4 x'
{ const { T, X } = rk4((s) => [s[1], -4 * s[0] - 0.4 * s[1]], [1, 0], 0.01, 2000); const m = E.discoverDynamics(T, X, ['x', 'v'], { ...E.defaultLib, degree: 3 });
  near(coefOf(m[0].best, 'v'), 1, 1e-4, 'oscillator: dx/dt = v'); near(coefOf(m[1].best, 'x'), -4, 1e-4, 'oscillator: dv/dt has -4 x'); near(coefOf(m[1].best, 'v'), -0.4, 1e-4, 'oscillator: dv/dt has -0.4 v');
  const lib = E.makeLibrary(['x', 'v'], { ...E.defaultLib, degree: 3 }); const rows = X[0].length; const sim = E.simulate(m, [E.evalLibrary(lib, [X[0], X[1]]).terms, E.evalLibrary(lib, [X[0], X[1]]).terms], [1, 0], T.slice(0, 500), 2); let e = 0; for (let i = 0; i < 500; i++) e = Math.max(e, Math.abs(sim[0][i] - X[0][i])); ok(e < 1e-3 && rows > 0, `the discovered ODE reproduces the data (max error ${e.toExponential(1)})`); }
// 6 noise: with 5% noise the pure fit gets the leading terms roughly right but may add small extras (honest "broken" case)
{ const r = lcg(3); const x = Float64Array.from({ length: 80 }, (_, i) => -3 + 6 * i / 79), y = x.map((v) => 3 * v * v + 2 + 3 * (r() - 0.5)); const lib = E.makeLibrary(['x'], { ...E.defaultLib, degree: 6 }); const { terms, cols } = E.evalLibrary(lib, [x]); const q = E.discover('y', terms, cols, y);
  ok(q.best.rmse > 0.3 && Math.abs(coefOf(q.best, 'x^2') - 3) < 0.4, 'noisy data: x^2 coefficient is near 3 but the error floor is the noise'); }
// 7 collinear library: on a tiny range x and x^2 look alike; the finder still returns a valid model
{ const x = Float64Array.from({ length: 30 }, (_, i) => 1 + 0.001 * i), y = x.map((v) => v * v); const lib = E.makeLibrary(['x'], { ...E.defaultLib, degree: 3 }); const { terms, cols } = E.evalLibrary(lib, [x]); const q = E.discover('y', terms, cols, y); ok(q.best.rmse < 1e-4 && Number.isFinite(q.best.coef[0]), 'narrow data range: still a finite, accurate (if not unique) model'); }
// 8 symbolic regression finds 3x^2+2 and x e^-x, and the ranked list is ordered by size
{ const x = Float64Array.from({ length: 50 }, (_, i) => -3 + 6 * i / 49); let sr = new E.SymbolicRegression(['x'], [x], x.map((v) => 3 * v * v + 2), lcg(11)); sr.step(40); let f = sr.front(); ok(f.some((c) => c.size <= 3 && c.rmse < 1e-9), 'symbolic regression: 3x^2+2 found with 3 or fewer nodes');
  const x2 = Float64Array.from({ length: 50 }, (_, i) => 5 * i / 49); sr = new E.SymbolicRegression(['x'], [x2], x2.map((v) => v * Math.exp(-v)), lcg(11)); sr.step(60); f = sr.front(); ok(f.some((c) => c.rmse < 1e-9), 'symbolic regression: x exp(-x) found'); ok(f.every((c, i) => i === 0 || c.size > f[i - 1].size && c.rmse < f[i - 1].rmse), 'the symbolic list is a Pareto front (more nodes, smaller error)'); }
// 9 derivative formulas are exact for polynomials of degree up to 4 (order 4)
{ const t = Float64Array.from({ length: 30 }, (_, i) => i * 0.1), x = t.map((v) => v ** 4); const { d, rows } = E.derivatives(t, [x], 4); near(d[0][5], 4 * t[rows[5]] ** 3, 1e-9, 'fourth-order derivative of t^4'); }
console.log(`equation-finder: ${n} checks passed`);
