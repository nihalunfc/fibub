// #T1337 PINN playground: pure-maths checks. Run with `node tests/eqviz2/physics-informed-nets.mjs`.
import assert from 'node:assert/strict';
import * as Q from '../../src/lib/sci/physics-informed-nets.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; console.log('PASS  physics-informed-nets: ' + m); };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m} (${a} vs ${b})`);

// 1 the hand-written derivatives of the network match finite differences (first and second, both inputs)
{ const r = Q.rng(4), net = Q.initNet([2, 6, 5, 1], r), x = [0.3, 0.7], h = 1e-4, j = Q.forwardJet(net, x, Q.makeCache(net)); let worst = 0;
  for (let a = 0; a < 2; a++) { const xp = x.slice(), xm = x.slice(); xp[a] += h; xm[a] -= h; const up = Q.forwardJet(net, xp, Q.makeCache(net)).u, um = Q.forwardJet(net, xm, Q.makeCache(net)).u; worst = Math.max(worst, Math.abs(j.ua[a] - (up - um) / (2 * h)), Math.abs(j.uaa[a] - (up - 2 * j.u + um) / (h * h)) / 10); }
  ok(worst < 1e-6, `autodiff: du/dx, du/dt, d2u/dx2, d2u/dt2 agree with finite differences (worst ${worst.toExponential(1)})`); }
// 2 gradient of the whole loss with respect to the weights matches finite differences (oscillator and heat)
for (const id of ['oscillator', 'heat']) {
  const P = Q.makeProblem(id, { ...Q.defaultParams, gamma: 0.3, omega: 2, T: 1, mode: 1, D: 0.3 }), r = Q.rng(4), net = Q.initNet([P.dim, 6, 5, 1], r), B = Q.sampleBatch(P, r, 5, 3), g = Q.zeroGrads(net); Q.lossAndGrad(net, P, B, 1, 0.7, g.dW, g.db); let worst = 0;
  for (let l = 0; l < net.W.length; l++) for (const idx of [0, 3, net.W[l].length - 1]) { const w0 = net.W[l][idx], e = 1e-6; net.W[l][idx] = w0 + e; const a = Q.lossAndGrad(net, P, B, 1, 0.7).total; net.W[l][idx] = w0 - e; const b = Q.lossAndGrad(net, P, B, 1, 0.7).total; net.W[l][idx] = w0; const fd = (a - b) / (2 * e); worst = Math.max(worst, Math.abs(fd - g.dW[l][idx]) / (1e-8 + Math.abs(fd))); }
  for (const idx of [0, 2]) { const b0 = net.b[0][idx], e = 1e-6; net.b[0][idx] = b0 + e; const a = Q.lossAndGrad(net, P, B, 1, 0.7).total; net.b[0][idx] = b0 - e; const b = Q.lossAndGrad(net, P, B, 1, 0.7).total; net.b[0][idx] = b0; worst = Math.max(worst, Math.abs((a - b) / (2 * e) - g.db[0][idx]) / (1e-8 + Math.abs((a - b) / (2 * e)))); }
  ok(worst < 1e-5, `${id}: loss gradient matches finite differences (worst relative ${worst.toExponential(1)})`);
}
// 3 the exact solutions satisfy their own equations
{ const p = { ...Q.defaultParams, omega: 3, gamma: 0.8, T: 4, D: 0.2, mode: 2, lambda: 1.7 }, h = 1e-4;
  for (const id of ['decay', 'oscillator']) { const P = Q.makeProblem(id, p); let worst = 0; for (const t of [0.4, 1.3, 2.9]) { const f = (s) => P.exact([s]); const j = { u: f(t), ua: [(f(t + h) - f(t - h)) / (2 * h)], uaa: [(f(t + h) - 2 * f(t) + f(t - h)) / (h * h)] }; worst = Math.max(worst, Math.abs(P.residual([t], j).r)); } ok(worst < 1e-5, `exact ${id} solution has zero residual (${worst.toExponential(1)})`); }
  const P = Q.makeProblem('heat', p); const f = (x, t) => P.exact([x, t]); const x = 0.37, t = 0.6; const j = { u: f(x, t), ua: [(f(x + h, t) - f(x - h, t)) / (2 * h), (f(x, t + h) - f(x, t - h)) / (2 * h)], uaa: [(f(x + h, t) - 2 * f(x, t) + f(x - h, t)) / (h * h), 0] };
  near(P.residual([x, t], j).r, 0, 1e-5, 'exact heat solution exp(-D k^2 pi^2 t) sin(k pi x) has zero residual'); near(f(0, 0.5), 0, 1e-15, 'heat: u(0, t) = 0'); }
// 4 damped oscillator exact formula: start values u(0) = 1, u'(0) = 0
{ const P = Q.makeProblem('oscillator', { ...Q.defaultParams, omega: 3, gamma: 0.8, T: 4 }); near(P.exact([0]), 1, 1e-15, 'damped oscillator: u(0) = 1'); const h = 1e-6; near((P.exact([h]) - P.exact([0])) / h, 0, 1e-5, "damped oscillator: u'(0) = 0"); }
// 5 RK4 is fourth order: halving the step cuts the error by about 16
{ const p = { ...Q.defaultParams, lambda: 1, T: 2 }, P = Q.makeProblem('decay', p), e1 = Q.rk4End(P, p, 10), e2 = Q.rk4End(P, p, 20); near(Math.log2(e1 / e2), 4, 0.15, 'RK4 convergence order is 4'); }
// 6 Adam finds the minimum of a simple problem through the same code path (fit u(t) to a constant IC only)
{ const P = Q.makeProblem('decay', { ...Q.defaultParams, lambda: 1, T: 2 }), T = new Q.Trainer(P, [8], 2, 0.02, 1, 1); T.wPde = 0; for (let i = 0; i < 400; i++) T.step(); near(T.predict([0]), 1, 0.02, 'Adam drives u(0) to the initial value 1'); }
// 7 y' = -y is learned from the equation alone (no data): relative error under 2%
{ const P = Q.makeProblem('decay', { ...Q.defaultParams, lambda: 1, T: 2 }), T = new Q.Trainer(P, [16, 16], 1, 0.01, 40, 5); for (let i = 0; i < 2000; i++) T.step(); const e = T.error(); ok(e < 0.02, `PINN learns y' = -y on [0, 2] with relative L2 error ${(e * 100).toFixed(2)}%`); }
// 8 failure: with zero weight on the initial condition the network settles on the trivial solution u = 0
{ const P = Q.makeProblem('oscillator', { ...Q.defaultParams, omega: 2, T: 3 }), T = new Q.Trainer(P, [24, 24], 1, 0.01, 40, 5); T.wCond = 0; let L; for (let i = 0; i < 2000; i++) L = T.step(); ok(L.pde < 1e-3 && T.error() > 0.8, `no initial condition: equation residual ${L.pde.toExponential(1)} is tiny yet the error is ${(T.error() * 100).toFixed(0)}% (trivial solution)`); }
// 9 failure: a stiff decay y' = -50 y collapses to zero
{ const P = Q.makeProblem('decay', { ...Q.defaultParams, lambda: 50, T: 1 }), T = new Q.Trainer(P, [16, 16], 1, 0.01, 40, 5); for (let i = 0; i < 3000; i++) T.step(); ok(T.error() > 0.5, `stiff y' = -50y: PINN error ${(T.error() * 100).toFixed(0)}% (it misses the fast decay)`); }
// 10 failure: outside the trained window the learned oscillator is wrong
{ const P = Q.makeProblem('oscillator', { ...Q.defaultParams, omega: 2, T: 3 }), T = new Q.Trainer(P, [24, 24], 1, 0.01, 40, 5); for (let i = 0; i < 3000; i++) T.step(); ok(T.error(41, 1) < 0.1 && T.error(41, 2) > 3 * T.error(41, 1), `extrapolation: error ${(T.error(41, 1) * 100).toFixed(1)}% inside the window, ${(T.error(41, 2) * 100).toFixed(0)}% when the window is doubled`); }
console.log(`physics-informed-nets: ${n} checks passed`);
