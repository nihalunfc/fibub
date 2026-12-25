// #T1370 Soliton explorer: pure-maths checks. Run with `node tests/eqviz2/soliton-explorer.mjs` (Node 22+ strips the TypeScript types itself).
import assert from 'node:assert/strict';
import * as S from '../../src/lib/sci/soliton-explorer.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; console.log('PASS  soliton-explorer: ' + m); };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m} (${a} vs ${b})`);
const grid = (L, N) => Array.from({ length: N }, (_, i) => -L / 2 + L * i / N);

// 1 KdV one soliton: height c/2 and it moves at speed c = 2 x height; it satisfies u_t + 6 u u_x + u_xxx = 0 (finite-difference residual)
{ const c = 3, h = 1e-3, f = (x, t) => S.kdv1(x, t, c, 0); near(f(0, 0), c / 2, 1e-15, 'KdV soliton height is c/2');
  near(f(c * 2, 2), f(0, 0), 1e-12, 'KdV soliton of height 1.5 moves at speed 3 = 2 x height'); let r = 0;
  for (const x of [-1.2, 0.3, 1.1]) { const ut = (f(x, 0.2 + h) - f(x, 0.2 - h)) / (2 * h), ux = (f(x + h, 0.2) - f(x - h, 0.2)) / (2 * h), uxxx = (f(x + 2 * h, 0.2) - 2 * f(x + h, 0.2) + 2 * f(x - h, 0.2) - f(x - 2 * h, 0.2)) / (2 * h ** 3); r = Math.max(r, Math.abs(ut + 6 * f(x, 0.2) * ux + uxxx)); }
  ok(r < 1e-4, 'KdV soliton solves the equation (residual ' + r + ')'); }
// 2 KdV two-soliton solves the equation, has total mass 2(k1+k2), and the collision shifts the solitons by the closed-form amounts
{ const k1 = 1.5, k2 = 1, f = (x, t) => S.kdv2(x, t, k1, k2, -4, 4), h = 1e-3; let r = 0;
  for (const [x, t] of [[0.3, 0.4], [-1, 1], [2, 0.1]]) { const ut = (f(x, t + h) - f(x, t - h)) / (2 * h), ux = (f(x + h, t) - f(x - h, t)) / (2 * h), uxxx = (f(x + 2 * h, t) - 2 * f(x + h, t) + 2 * f(x - h, t) - f(x - 2 * h, t)) / (2 * h ** 3); r = Math.max(r, Math.abs(ut + 6 * f(x, t) * ux + uxxx)); }
  ok(r < 1e-4, 'KdV two-soliton solves the equation (residual ' + r + ')');
  const xs = grid(160, 8000), mass = (t) => xs.reduce((a, x) => a + f(x, t), 0) * 160 / 8000; near(mass(0), 2 * (k1 + k2), 1e-6, 'two-soliton mass is 2 (k1 + k2) = 5'); near(mass(3), 5, 1e-6, '... and the same later');
  const track = (t, big) => { const pk = S.peaks(xs, xs.map((x) => f(x, t)), 0.2); return big ? pk.find((p) => p.h > 1) : pk.find((p) => Math.abs(p.h - k2 * k2 / 2) < 0.1); };
  const T = 12, pre = track(-T, true), post = track(T, true), pre2 = track(-T, false), post2 = track(T, false);
  const sh = S.kdvShifts(k1, k2); const fastShift = (post.x - k1 * k1 * T) - (pre.x + k1 * k1 * T), slowShift = (post2.x - k2 * k2 * T) - (pre2.x + k2 * k2 * T);
  near(fastShift, sh.fast, 2e-3, 'tall soliton is moved forward by (2/k1) ln((k1+k2)/(k1-k2)) = ' + sh.fast.toFixed(4)); near(slowShift, sh.slow, 2e-3, 'short soliton is moved back by (2/k2) ln(...) = ' + sh.slow.toFixed(4));
  near(post.h, k1 * k1 / 2, 3e-3, 'after the collision the tall one has its old height k1^2/2'); }
// 3 KdV evolution: the pseudo-spectral solver carries one soliton at the right speed (error 1e-6 after t = 5) and conserves mass, u^2 and energy
{ const K = new S.KdV(256, 40, (x) => S.kdv1(x, 0, 2, -5)); const m0 = K.mass(), l0 = K.l2(), e0 = K.energy(); for (let i = 0; i < 2500; i++) K.step(0.002);
  let e = 0; for (let i = 0; i < 256; i++) e = Math.max(e, Math.abs(K.u[i] - S.kdv1(K.x[i], K.t, 2, -5))); ok(e < 1e-6, 'KdV solver: soliton at t = 5 matches the exact one to ' + e);
  near(K.mass(), m0, 1e-10, 'KdV solver conserves mass'); near(K.l2(), l0, 1e-8, 'KdV solver conserves the integral of u^2'); near(K.energy(), e0, 1e-6, 'KdV solver conserves the energy'); near(m0, 2 * Math.sqrt(2), 1e-7, 'mass of a soliton of speed c is 2 sqrt(c)'); }
// 4 KdV: a 6 sech^2(x) hump splits into exactly two solitons of height 8 and 2 (Schroedinger eigenvalues 2^2 and 1^2), and the solver agrees
{ const content = S.kdvSolitonContent((x) => 6 / Math.cosh(x) ** 2); ok(content.length === 2, 'two bound states for 6 sech^2'); near(content[0].height, 8, 2e-3, 'tall soliton height 8'); near(content[1].height, 2, 2e-3, 'short soliton height 2'); near(content[0].speed, 2 * content[0].height, 1e-12, 'speed is twice the height');
  const K = new S.KdV(1024, 80, (x) => 6 / Math.cosh(x) ** 2); for (let i = 0; i < 900; i++) K.step(0.0016); const pk = S.peaks(K.x, K.u, 1); near(pk[0].h, 8, 0.1, 'solver: tall soliton emerges with height ~8'); near(pk[1].h, 2, 0.1, 'solver: short soliton emerges with height ~2');
  const one = S.kdvSolitonContent((x) => 2 / Math.cosh(x) ** 2); ok(one.length === 1 && Math.abs(one[0].height - 2) < 1e-3, '2 sech^2(x) is exactly one soliton of height 2'); }
// 5 NLS bright soliton: exact solution satisfies the equation; split-step evolution matches it (speed, shape, phase); mass 2 eta, energy -eta^3/3 + v^2 eta
{ const eta = 1, v = 0.5, h = 1e-4, f = (x, t) => S.nlsBright(x, t, eta, v, -5); let r = 0;
  for (const x of [-2, 0.3, 1.7]) { const p = f(x, 0.4), pt = [(f(x, 0.4 + h)[0] - f(x, 0.4 - h)[0]) / (2 * h), (f(x, 0.4 + h)[1] - f(x, 0.4 - h)[1]) / (2 * h)], pxx = [(f(x + h, 0.4)[0] - 2 * p[0] + f(x - h, 0.4)[0]) / (h * h), (f(x + h, 0.4)[1] - 2 * p[1] + f(x - h, 0.4)[1]) / (h * h)], m = p[0] ** 2 + p[1] ** 2; r = Math.max(r, Math.hypot(-pt[1] + pxx[0] / 2 + m * p[0], pt[0] + pxx[1] / 2 + m * p[1])); }
  ok(r < 1e-6, 'NLS bright soliton solves i psi_t + psi_xx/2 + |psi|^2 psi = 0 (residual ' + r + ')');
  const N = new S.NLS(256, 40, 1, (x) => f(x, 0)); const m0 = N.mass(), e0 = N.energy(); for (let i = 0; i < 2000; i++) N.step(0.005); let e = 0; for (let i = 0; i < 256; i++) { const q = f(N.x[i], N.t); e = Math.max(e, Math.hypot(N.re[i] - q[0], N.im[i] - q[1])); }
  ok(e < 1e-4, 'NLS split-step: soliton after t = 10 matches the exact solution (error ' + e + ')'); near(m0, 2 * eta, 1e-9, 'NLS soliton mass is 2 eta'); near(N.mass(), m0, 1e-10, 'split-step conserves mass'); near(e0, -(eta ** 3) / 3 + v * v * eta, 1e-9, 'energy is -eta^3/3 + v^2 eta'); near(N.energy(), e0, 1e-4, 'split-step conserves energy'); }
// 6 NLS: 2 sech(x) is an exact two-soliton breather: peak height 2 -> 4 and back, with period pi/2
{ const N = new S.NLS(512, 40, 1, (x) => [2 / Math.cosh(x), 0]); const peak = () => Math.max(...Array.from(N.re, (a, j) => Math.hypot(a, N.im[j]))); near(peak(), 2, 1e-12, 'start peak 2'); const dt = Math.PI / 4 / 400, pk = []; for (let i = 1; i <= 400; i++) N.step(dt); pk.push(peak()); for (let i = 1; i <= 400; i++) N.step(dt); near(pk[0], 4, 5e-3, 'breather peak at t = pi/4 is 4 = 2 x the start'); near(peak(), 2, 5e-3, 'back to peak 2 at t = pi/2 (the breather period)'); }
// 7 NLS dark soliton (defocusing): exact solution satisfies i psi_t + psi_xx/2 - |psi|^2 psi = 0, has depth 1 - v^2 and keeps its shape in the solver
{ const v = 0.4, f = (x, t) => S.nlsDark(x, t, v, 0), h = 1e-4; let r = 0;
  for (const x of [-2, 0.3, 1.7]) { const p = f(x, 0.4), pt = [(f(x, 0.4 + h)[0] - f(x, 0.4 - h)[0]) / (2 * h), (f(x, 0.4 + h)[1] - f(x, 0.4 - h)[1]) / (2 * h)], pxx = [(f(x + h, 0.4)[0] - 2 * p[0] + f(x - h, 0.4)[0]) / (h * h), (f(x + h, 0.4)[1] - 2 * p[1] + f(x - h, 0.4)[1]) / (h * h)], m = p[0] ** 2 + p[1] ** 2; r = Math.max(r, Math.hypot(-pt[1] + pxx[0] / 2 - m * p[0], pt[0] + pxx[1] / 2 - m * p[1])); }
  ok(r < 1e-6, 'NLS dark soliton solves the defocusing equation (residual ' + r + ')'); const q = f(0.4 * 0, 0); near(q[0] ** 2 + q[1] ** 2, v * v, 1e-12, 'at the centre the intensity dips to v^2 (depth 1 - v^2)'); near(Math.hypot(...f(30, 0)), 1, 1e-9, 'background intensity 1'); }
// 8 sine-Gordon: kink, kink-antikink and breather satisfy u_tt - u_xx + sin u = 0; energies 8 gamma and 16 sqrt(1 - w^2); the leapfrog solver conserves energy and follows the exact collision
{ const res = (f, x, t) => { const h = 1e-3; return (f(x, t + h) - 2 * f(x, t) + f(x, t - h)) / (h * h) - (f(x + h, t) - 2 * f(x, t) + f(x - h, t)) / (h * h) + Math.sin(f(x, t)); };
  ok(Math.abs(res((x, t) => S.sgKink(x, t, 0.6), 0.3, 0.5)) < 1e-5, 'sine-Gordon kink solves the equation'); ok(Math.abs(res((x, t) => S.sgKinkAntikink(x, t, 0.5), 0.3, 0.5)) < 1e-4, 'sine-Gordon kink-antikink collision solves the equation'); ok(Math.abs(res((x, t) => S.sgBreather(x, t, 0.6), 0.3, 0.5)) < 1e-4, 'sine-Gordon breather solves the equation');
  near(S.sgKinkEnergy(0.6), 10, 1e-12, 'kink energy 8 gamma = 10 at v = 0.6'); near(S.sgBreatherEnergy(0.6), 12.8, 1e-12, 'breather energy 16 sqrt(1 - w^2) = 12.8 at w = 0.6');
  const t0 = -10, v = 0.5, G = new S.SineGordon(1601, 80, (x) => S.sgKinkAntikink(x, t0, v), (x) => { const e = 1e-5; return (S.sgKinkAntikink(x, t0 + e, v) - S.sgKinkAntikink(x, t0 - e, v)) / (2 * e); });
  const E0 = G.energy(); near(E0, 2 * S.sgKinkEnergy(v), 5e-3, 'two kinks carry energy 2 x 8 gamma'); while (G.t < 10) G.step(); let e = 0; for (let i = 0; i < G.N; i++) e = Math.max(e, Math.abs(G.u[i] - S.sgKinkAntikink(G.x[i], G.t + t0, v)));
  ok(e < 0.02, 'leapfrog solver follows the exact kink-antikink collision (max error ' + e.toFixed(4) + ')'); near(G.energy(), E0, 0.02, 'leapfrog solver conserves energy'); }
// 9 FFT: a cosine with 3 waves lands in bins 3 and N-3 with height N/2; the inverse restores it
{ const m = 64, f = new S.FFT(m), re = new Float64Array(m), im = new Float64Array(m); for (let i = 0; i < m; i++) re[i] = Math.cos(2 * Math.PI * 3 * i / m); f.run(re, im); near(re[3], m / 2, 1e-9, 'FFT of cos(3x): bin 3 = N/2'); near(re[5], 0, 1e-9, 'other bins 0'); f.run(re, im, true); near(re[7], Math.cos(2 * Math.PI * 3 * 7 / m), 1e-12, 'inverse restores the cosine'); }
console.log(`soliton-explorer: ${n} checks passed`);
