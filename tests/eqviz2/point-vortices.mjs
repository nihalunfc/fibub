// #T1506 Point vortices: pure-maths checks. Run with `node tests/eqviz2/point-vortices.mjs`.
import assert from 'node:assert/strict';
import * as P from '../../src/lib/sci/point-vortices.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; console.log('PASS  point-vortices: ' + m); };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m} (${a} vs ${b})`);
const vel = (S) => { const m = S.v.G.length, s = new Float64Array(2 * m); s.set(S.x); s.set(S.y, m); const o = new Float64Array(2 * m); P.rhs(s, S.v, 0, o); return o; };
const state = (S) => { const m = S.v.G.length, s = new Float64Array(2 * m); s.set(S.x); s.set(S.y, m); return s; };

// 1 a vortex pair of opposite sign translates at speed G / (2 pi d), perpendicular to the line joining them
{ const o = vel(P.pair(1, -1, 2)); near(o[0], -1 / (4 * Math.PI), 1e-15, 'pair d = 2: speed G/(2 pi d) = 0.0796'); near(o[0], o[1], 1e-15, 'both vortices of the pair move together'); near(o[2], 0, 1e-15, 'no sideways motion'); }
// 2 an equal pair circles its centre with angular speed G / (pi d^2); after one period it is back where it started
{ const S = P.pair(1, 1, 1.5), T = 2 * Math.PI / (1 / (Math.PI * 1.5 * 1.5)), s = state(S); const r = P.advance(s, T, S.v, 0, 1e-12, 1e-3); ok(r.stopped === 'done', 'co-rotating pair integrates one period');
  near(s[0], S.x[0], 1e-8, 'co-rotating pair: back at x after T = 2 pi / omega'); near(s[2], S.y[0], 1e-8, 'co-rotating pair: back at y after T'); }
// 3 ring of n identical vortices rotates rigidly at omega = G (n - 1) / (4 pi R^2)
{ for (const m of [3, 5, 7]) { const S = P.ring(m, 1, 1.3), o = vel(S), om = (m - 1) / (4 * Math.PI * 1.3 * 1.3); const vt = -S.y[0] * o[0] + S.x[0] * o[m]; near(vt / (1.3 * 1.3), om, 1e-14, `ring of ${m}: omega = (n-1)/(4 pi R^2)`); } }
// 4 Hamilton's equations: G_k dx_k/dt = dH/dy_k and G_k dy_k/dt = -dH/dx_k (finite differences)
{ const S = { v: { G: [1, 0.7, -1.2, 0.4] }, x: [0.1, 0.9, -0.6, 0.3], y: [0.5, -0.2, 0.8, -0.9] }, o = vel(S), h = 1e-6; let worst = 0;
  for (let k = 0; k < 4; k++) { const f = (dx, dy) => { const x = S.x.slice(), y = S.y.slice(); x[k] += dx; y[k] += dy; return P.hamiltonian(x, y, S.v); };
    const dHdy = (f(0, h) - f(0, -h)) / (2 * h), dHdx = (f(h, 0) - f(-h, 0)) / (2 * h); worst = Math.max(worst, Math.abs(S.v.G[k] * o[k] - dHdy), Math.abs(S.v.G[k] * o[4 + k] + dHdx)); }
  ok(worst < 1e-8, 'Gk dxk/dt = dH/dyk and Gk dyk/dt = -dH/dxk (worst error ' + worst.toExponential(1) + ')'); }
// 5 chaotic four vortices: H, impulse and angular impulse stay put to 1e-9 over 40 time units
{ const S = { v: { G: [1, 1, 1, -1] }, x: [-0.01, 0.43, 0.24, -0.9], y: [0.56, 0.05, 0.43, 0.91] }, r = P.run(S, 40, 1e-12, 100); ok(r.stopped === 'done', 'four vortices run to t = 40');
  near(r.H.at(-1), r.H[0], 1e-9, 'four vortices: H conserved'); near(r.P.at(-1)[0], r.P[0][0], 1e-9, 'four vortices: sum G x conserved'); near(r.P.at(-1)[1], r.P[0][1], 1e-9, 'four vortices: sum G y conserved'); near(r.Lz.at(-1), r.Lz[0], 1e-8, 'four vortices: angular impulse conserved'); }
// 6 and it is sensitive: a 1e-9 nudge grows by thousands
{ const S = { v: { G: [1, 1, 1, -1] }, x: [-0.01, 0.43, 0.24, -0.9], y: [0.56, 0.05, 0.43, 0.91] }, S2 = { v: S.v, x: [-0.01 + 1e-9, ...S.x.slice(1)], y: S.y }; const a = P.run(S, 30, 1e-12, 30).final, b = P.run(S2, 30, 1e-12, 30).final;
  ok(Math.hypot(a[0] - b[0], a[4] - b[4]) > 1e-6, 'four vortices: a 1e-9 nudge has grown past 1e-6 by t = 30'); }
// 7 Karman street: speed U = (G / 2a) tanh(pi h / a) from the periodic kernel
{ for (const h of [0.281, 0.5, 1]) { const o = vel(P.karman(1, 1, h)); near(o[0], 0.5 * Math.tanh(Math.PI * h), 1e-14, `street h/a = ${h}: U = (G/2a) tanh(pi h/a)`); } }
// 8 periodic kernel becomes the plane kernel as the period grows
{ const a = P.velocityAt(0.3, 0.2, [0], [0], { G: [1], period: 1e4 }), b = P.velocityAt(0.3, 0.2, [0], [0], { G: [1] }); near(a[0], b[0], 1e-7, 'period 1e4: u matches the plane'); near(a[1], b[1], 1e-7, 'period 1e4: v matches the plane'); }
// 9 stability of the staggered street: h/a = 0.281 stays tidy, h/a = 0.5 and 0.1 do not (8 cells, one vortex nudged by 1e-3, 80 time units)
{ const dev = (h) => { const S = P.karman(8, 1, h, 1, 1e-3), r = P.run(S, 80, 1e-10, 40), f = r.final, m = 16; let mx = 0; for (let k = 0; k < m; k += 2) mx = Math.max(mx, Math.abs(f[m + k] - h / 2)); for (let k = 1; k < m; k += 2) mx = Math.max(mx, Math.abs(f[m + k] + h / 2)); return mx; };
  const a = dev(0.281), b = dev(0.5), c = dev(0.1); ok(a < 0.01, 'street h/a = 0.281: nudge stays small (' + a.toExponential(1) + ')'); ok(b > 1 && c > 1, 'street h/a = 0.5 and 0.1: nudge grows to the size of the street'); }
// 10 Thomson's rings: 6 vortices stay on their ring, 8 do not (one nudged by 1e-3, 60 time units)
{ const dev = (m) => { const r = P.run(P.ring(m, 1, 1, 1e-3), 60, 1e-11, 30), f = r.final; let mx = 0; for (let k = 0; k < m; k++) mx = Math.max(mx, Math.abs(Math.hypot(f[k], f[m + k]) - 1)); return mx; };
  ok(dev(6) < 0.01, 'ring of 6 stays on its ring'); ok(dev(7) < 0.02, 'ring of 7 stays close (neutral)'); ok(dev(8) > 0.1, 'ring of 8 breaks up'); }
// 11 the collapse: three vortices (1, 1, -1/2) shrink to a point at t = 1, the squared sides falling like (1 - t)
{ const S = P.collapse3(), r = P.run(S, 3, 1e-12, 300, 1e-5); ok(r.stopped === 'collision', 'collapse3 reports a collision'); near(r.t.at(-1), 1, 1e-6, 'collapse at t = 1 (within 1e-6)');
  const s = state(S); P.advance(s, 0.5, S.v, 0, 1e-12, 1e-3); const d = Math.hypot(s[0] - s[1], s[3] - s[4]); near(d * d, 0.5 * Math.hypot(S.x[0] - S.x[1], S.y[0] - S.y[1]) ** 2, 1e-8, 'collapse: squared side halves at t = 1/2'); near(S.v.G[0] * S.v.G[1] + S.v.G[1] * S.v.G[2] + S.v.G[2] * S.v.G[0], 0, 1e-15, 'collapse strengths: G1G2 + G2G3 + G3G1 = 0'); }
// 12 broken: a big fixed Runge-Kutta step on close leapfrogging pairs loses the conservation laws; a small one keeps them
{ const S = P.leapfrog(1, 0.3), run = (h) => { const s = state(S); const w = new Float64Array(s.length * 5), H0 = P.hamiltonian(S.x, S.y, S.v); for (let i = 0; i < Math.round(60 / h); i++) P.rk4(s, h, S.v, 0, w); return Math.abs(P.hamiltonian(s.subarray(0, 4), s.subarray(4, 8), S.v) - H0); };
  const big = run(0.1), small = run(0.002); ok(big > 1e-4 && small < 1e-9, 'RK4 step 0.1: H drifts ' + big.toExponential(1) + '; step 0.002: ' + small.toExponential(1)); }
// 13 tracers: a tracer circles a single vortex at speed G / (2 pi r)
{ const v = { G: [2] }, s = new Float64Array([0, 0, 0.5, 0]); const o = new Float64Array(4); P.rhs(s, v, 1, o); near(o[2], 0, 1e-15, 'tracer at (0.5, 0): no radial speed'); near(o[3], 2 / (2 * Math.PI * 0.5), 1e-14, 'tracer speed G/(2 pi r) = 0.6366'); near(o[0], 0, 1e-15, 'the vortex itself does not move'); }
// 14 leapfrogging: the rear pair overtakes the front pair many times (d = 1, gap 1) and nothing is lost
{ const S = P.leapfrog(1, 1), s = state(S); let swaps = 0, last = Math.sign(S.x[2] - S.x[0]), h = 1e-3; for (let i = 0; i < 600; i++) { const q = P.advance(s, 0.1, S.v, 0, 1e-11, h); h = q.h; const sg = Math.sign(s[2] - s[0]); if (sg !== last) { swaps++; last = sg; } }
  ok(swaps >= 5, 'leapfrog: the pairs swap places ' + swaps + ' times in 60 time units'); }
console.log(`${n} point-vortices checks passed`);
