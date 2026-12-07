// #T1335 Neural fields: pure-maths checks. Run with `node tests/eqviz2/neural-fields.mjs` (Node 22+ strips the TypeScript types itself).
import assert from 'node:assert/strict';
import * as N from '../../src/lib/sci/neural-fields.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; console.log('PASS  neural-fields: ' + m); };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m} (${a} vs ${b})`);

// 1 seeded random numbers repeat exactly
{ const a = N.rng(7), b = N.rng(7); ok([a(), a(), a()].join() === [b(), b(), b()].join(), 'the seeded random numbers repeat'); }
// 2 FFT: a cosine with 3 waves lands in bins 3 and n-3 with height n/2, and the inverse restores it
{ const m = 64, re = new Float64Array(m), im = new Float64Array(m); for (let i = 0; i < m; i++) re[i] = Math.cos(2 * Math.PI * 3 * i / m); const c = Float64Array.from(re);
  N.fft(re, im); near(re[3], m / 2, 1e-9, 'FFT of cos(3x): bin 3 = n/2'); near(re[5], 0, 1e-9, 'FFT of cos(3x): other bins are 0'); N.fft(re, im, true); let e = 0; for (let i = 0; i < m; i++) e = Math.max(e, Math.abs(re[i] - c[i])); ok(e < 1e-12, 'the inverse FFT restores the input'); }
// 3 sphere: the Laplacian of z (an l=1 harmonic) is -2 z, and of constants is 0
{ const S = N.sphere(3000), out = new Float64Array(S.n), u = new Float64Array(S.n); const h2 = 4 * Math.PI / S.n;
  for (let i = 0; i < S.n; i++) u[i] = S.pos[i * 3 + 2]; N.applyLap(S, u, out); let a = 0, b = 0; for (let i = 0; i < S.n; i++) { a += out[i] * u[i]; b += u[i] * u[i]; }
  near(a / b / (-2 * N.STENCIL * h2), 1, 1e-9, 'sphere: Laplacian of z is -2 z (calibration)');
  for (let i = 0; i < S.n; i++) u[i] = (3 * S.pos[i * 3 + 2] ** 2 - 1) / 2; N.applyLap(S, u, out); a = 0; b = 0; for (let i = 0; i < S.n; i++) { a += out[i] * u[i]; b += u[i] * u[i]; }
  near(a / b / (-6 * N.STENCIL * h2), 1, 0.1, 'sphere: Laplacian of the l=2 harmonic is about -6 (within 10%)');
  u.fill(3.7); N.applyLap(S, u, out); ok(out.every((v) => Math.abs(v) < 1e-12), 'sphere: Laplacian of a constant is 0'); }
// 4 donut: the Laplace-Beltrami operator of sin(theta) matches the formula, and the area-weighted total is 0
{ const R = 2, r = 1, nth = 128, nph = 64, S = N.donut(nth, nph, R, r), h2 = N.STENCIL * S.area / S.n, u = new Float64Array(S.n), out = new Float64Array(S.n);
  for (let a = 0; a < nth; a++) for (let b = 0; b < nph; b++) u[a * nph + b] = Math.sin(a * 2 * Math.PI / nth);
  N.applyLap(S, u, out); let worst = 0;
  for (let a = 0; a < nth; a++) { const th = a * 2 * Math.PI / nth; const exact = (-Math.sin(th) / (r * r) - Math.sin(th) * Math.cos(th) / (r * (R + r * Math.cos(th)))) * h2; worst = Math.max(worst, Math.abs(out[a * nph] - exact)); }
  ok(worst < 3e-3 * h2 * 10, `donut: Laplacian of sin(theta) agrees with the exact formula (worst error ${worst.toExponential(2)} cell units)`);
  let tot = 0; for (let i = 0; i < S.n; i++) tot += out[i] * S.areaW[i]; ok(Math.abs(tot) < 1e-9, 'donut: the area-weighted total of a Laplacian is 0 (diffusion conserves stuff)'); }
// 5 Gray-Scott: the empty state (u=1, v=0) is a fixed point and the reacting fixed points satisfy both equations
{ const g = new N.GrayScott(N.flatTorus(24), { F: 0.04, k: 0.06, Du: 1, Dv: 0.5, dt: 1 }); for (let i = 0; i < 200; i++) g.step(1); ok(g.U.every((v) => v === 1) && g.V.every((v) => v === 0), 'Gray-Scott: u=1, v=0 stays exactly there');
  const fp = N.GrayScott.fixedPoints(0.04, 0.06); ok(fp.length === 2, 'Gray-Scott: F=0.04, k=0.06 has two reacting fixed points');
  for (const { u, v } of fp) { near(-u * v * v + 0.04 * (1 - u), 0, 1e-12, 'fixed point: du/dt = 0'); near(u * v * v - 0.1 * v, 0, 1e-12, 'fixed point: dv/dt = 0'); }
  ok(N.GrayScott.fixedPoints(0.01, 0.1).length === 0, 'Gray-Scott: F=0.01, k=0.1 has no reacting state (4(F+k)^2 > F)'); }
// 6 With F = k = 0 the sum of u + v cannot change (the reaction only turns u into v), and diffusion on a wrap-around grid keeps sums
{ const g = new N.GrayScott(N.flatTorus(32), { F: 0, k: 0, Du: 1, Dv: 0.5, dt: 1 }); g.seed(4, 3); const s0 = g.sums(); const t0 = s0.u + s0.v; for (let i = 0; i < 300; i++) g.step(1); const s1 = g.sums(); near(s1.u + s1.v, t0, 1e-9, 'Gray-Scott with F=k=0 conserves total u+v over 300 steps'); }
// 7 Mitosis: spots split, so the number of spots grows; and the same code runs on the sphere and donut
{ const g = new N.GrayScott(N.flatTorus(96), { F: 0.0367, k: 0.0649, Du: 1, Dv: 0.5, dt: 1 }); g.seed(3, 4); const b0 = g.blobs(); for (let i = 0; i < 3500; i++) g.step(1); ok(g.blobs() > b0 + 5, `mitosis: spot count grows from ${b0} to ${g.blobs()}`);
  const S = new N.GrayScott(N.sphere(2500), { F: 0.0367, k: 0.0649, Du: 1, Dv: 0.5, dt: 1 }); S.seed(2, 5); const sb0 = S.blobs(); for (let i = 0; i < 2500; i++) S.advance(1); ok(!S.blown && S.range().hi > 0.2 && S.blobs() >= sb0 + 2, `sphere: spots appear and multiply (${sb0} to ${S.blobs()}) without blowing up`);
  const D = new N.GrayScott(N.donut(64, 96), { F: 0.0367, k: 0.0649, Du: 1, Dv: 0.5, dt: 1 }); D.seed(2, 5); for (let i = 0; i < 1500; i++) D.advance(1); ok(!D.blown && D.range().hi > 0.2, 'donut: pattern forms without blowing up'); }
// 8 A time step far above the stable limit blows up and is flagged
{ const g = new N.GrayScott(N.flatTorus(32), { F: 0.04, k: 0.06, Du: 1, Dv: 0.5, dt: 2.5 }); g.forceBig = true; g.seed(1, 3); for (let i = 0; i < 200 && !g.blown; i++) g.advance(2.5); ok(g.blown, 'Gray-Scott with time step 2.5 blows up (stable limit is about 1)'); }
// 9 Lenia: kernel adds to 1, a flat field of value c has K*A = c, growth is +1 at mu and -1 far away
{ const L = new N.Lenia(64, N.LENIA_PRESETS.glider.p); L.A.fill(0.37); const P = L.potential(); near(P[100], 0.37, 1e-9, 'Lenia: kernel sums to 1 (flat field of 0.37 gives 0.37)');
  near(N.Lenia.growth(0.15, 0.15, 0.015), 1, 1e-12, 'Lenia: growth at mu is +1'); near(N.Lenia.growth(0.9, 0.15, 0.015), -1, 1e-9, 'Lenia: growth far from mu is -1');
  L.seed(1); for (let i = 0; i < 600; i++) L.step(); const m = L.mass(); ok(m > 400 && m < 800, `Lenia: a drifting creature keeps its mass (${m.toFixed(0)})`);
  const D = new N.Lenia(64, N.LENIA_PRESETS.narrow.p); D.seed(1); for (let i = 0; i < 400; i++) D.step(); ok(D.mass() < 1e-6, 'Lenia: mu = 0.4 dies out (broken example)'); }
// 10 Amari: error function and the bump-width equation
{ near(N.erf(1), 0.8427007929497149, 1e-12, 'erf(1)'); near(N.erf(0.5), 0.5204998778130465, 1e-12, 'erf(0.5)');
  const P = N.AMARI_PRESETS.bump.p, sol = N.Amari.bumpSolutions(P); ok(sol.length === 2 && !sol[0].stable && sol[1].stable, 'Amari: two bump widths, the narrow one unstable and the wide one stable');
  near(N.Amari.W(sol[1].a, P), -P.h, 1e-9, 'Amari: W(a) = -h at the stable width');
  const n1 = 1024, A = new N.Amari(n1, 40, { ...P }); for (let i = 0; i < n1; i++) { const x = (i - n1 / 2) * A.dx; A.I[i] = 2 * Math.exp(-x * x / 2); } for (let s = 0; s < 300; s++) A.step(); A.I.fill(0); for (let s = 0; s < 5000; s++) A.step();
  near(A.bumpWidth(), sol[1].a, 0.2, 'Amari: the simulated bump keeps the width the theory predicts after the push is gone');
  const Q = N.AMARI_PRESETS.weak, W = new N.Amari(256, Q.L1, { ...Q.p }); for (let i = 0; i < 256; i++) { const x = (i - 128) * W.dx; W.I[i] = 2 * Math.exp(-x * x / 2); } for (let s = 0; s < 300; s++) W.step(); W.I.fill(0); for (let s = 0; s < 3000; s++) W.step(); ok(W.bumpWidth() === 0, 'Amari: the weak field forgets the push (broken example)'); }
console.log(`neural-fields: ${n} checks passed`);
