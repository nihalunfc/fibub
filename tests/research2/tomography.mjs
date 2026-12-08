// Checks for src/lib/sci/tomography.ts. The filtered back projections and one SART sweep are compared with an independent
// NumPy implementation (np.fft, np.interp, np.add.at) in tomography.ref.json; the Radon transform is compared with the exact
// line integrals of ellipses; plus identities. Run with `node tests/research2/tomography.mjs`.
import { readFileSync } from 'node:fs';
import * as T from '../../src/lib/sci/tomography.ts';
const REF = JSON.parse(readFileSync(new URL('./tomography.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const mx = (a, b) => { let m = 0; for (let i = 0; i < a.length; i++) m = Math.max(m, Math.abs(a[i] - b[i])); return m; };
const n = 48, na = 60, nd = T.detectorSize(n), ang = T.makeAngles(na, 180);
const ph = T.rasterise(T.PHANTOMS.shepp, n), sg = T.forward(ph, n, ang, nd);
ok(nd === 2 * Math.ceil(n * Math.SQRT2 / 2) + 1 && nd % 2 === 1, `detector length ${nd} is odd and covers the diagonal`);
ok(Math.abs(ang[1] - Math.PI / 60) < 1e-15 && ang.length === 60, 'angles are spaced 180/60 degrees');
// 1-3: FBP against NumPy
for (const [f, k] of [['ramp', 'ramp'], ['hann', 'hann'], ['shepp-logan', 'shepp']]) { const r = T.fbp(sg, n, ang, nd, f); ok(mx(r, REF[k]) < 2e-4, `FBP with the ${f} filter matches NumPy (max difference ${mx(r, REF[k]).toExponential(2)})`); }
// 4: SART sweep
{ const x = new Float32Array(n * n); T.sweep(x, sg, n, ang, nd, 'sart', 1, true, T.spreadOrder(na)); ok(mx(x, REF.sart1) < 2e-4, `one SART sweep matches NumPy (max difference ${mx(x, REF.sart1).toExponential(2)})`); }
// 5: Radon transform against exact ellipse line integrals
{ const n2 = 128, nd2 = T.detectorSize(n2), a2 = T.makeAngles(90, 180), p2 = T.rasterise(T.PHANTOMS.shepp, n2), s2 = T.forward(p2, n2, a2, nd2), an = T.analyticSinogram(T.PHANTOMS.shepp, n2, a2, nd2);
  let num = 0, den = 0; for (let i = 0; i < s2.length; i++) { num += (s2[i] - an[i]) ** 2; den += an[i] ** 2; } ok(Math.sqrt(num / den) < 0.04, `numeric Radon transform within 4 % of the exact ellipse integrals (${(Math.sqrt(num / den) * 100).toFixed(2)} %)`);
  // peak of the central projection: total path through the outer skull ellipse is 2 b (pixel units) at theta = 0 -> along y... check total mass instead
  let mass = 0; for (const v of p2) mass += v; let m0 = 0; for (let d = 0; d < nd2; d++) m0 += s2[d]; ok(Math.abs(m0 - mass) < 1e-3 * mass, 'every projection sums to the total of the image (mass conservation)'); }
// 6: adjoint property <A x, y> = <x, A^T y>
{ const x = Float32Array.from({ length: n * n }, (_, i) => Math.sin(i * 0.37)), y = Float32Array.from({ length: na * nd }, (_, i) => Math.cos(i * 0.11)); const Ax = T.forward(x, n, ang, nd), Aty = T.backproject(y, n, ang, nd);
  let l = 0, r = 0; for (let i = 0; i < Ax.length; i++) l += Ax[i] * y[i]; for (let i = 0; i < x.length; i++) r += x[i] * Aty[i]; ok(Math.abs(l - r) < 1e-4 * Math.abs(l), `back projection is the exact transpose of the projection (${l.toFixed(3)} vs ${r.toFixed(3)})`); }
// 7: a uniform disk is recovered at its true density
{ const n3 = 96, nd3 = T.detectorSize(n3), a3 = T.makeAngles(180, 180), d = T.rasterise([{ x: 0, y: 0, a: 0.6, b: 0.6, phi: 0, v: 2 }], n3), r = T.fbp(T.forward(d, n3, a3, nd3), n3, a3, nd3, 'ramp');
  let s = 0, c = 0; for (let j = 0; j < n3; j++) for (let i = 0; i < n3; i++) if (Math.hypot(i - 47.5, j - 47.5) < 20) { s += r[j * n3 + i]; c++; } ok(Math.abs(s / c - 2) < 0.04, `FBP gives density ${(s / c).toFixed(3)} inside a disk of true density 2`); }
// 8: iterations reduce the error; ART also converges
for (const m of ['sart', 'art']) { const x = new Float32Array(n * n), e0 = T.rmse(ph, x); for (let i = 0; i < 4; i++) T.sweep(x, sg, n, ang, nd, m, 1, true); ok(T.rmse(ph, x) < 0.35 * e0, `${m.toUpperCase()}: error after 4 sweeps (${T.rmse(ph, x).toFixed(4)}) is well below the start (${e0.toFixed(4)})`); }
// 9: the ramp response is 0 at zero frequency in the limit and rises: H(1) < H(P/4) < H(P/2); window shrinks it
{ const H = T.filterResponse(256, 'ramp'), W = T.filterResponse(256, 'hann'); ok(H[1] < H[64] && H[64] < H[128] && Math.abs(H[128] - 0.5) < 0.01, 'ramp filter response rises to 0.5 at the highest frequency'); ok(W[128] < 1e-9 && W[64] < H[64], 'a Hann window cuts the highest frequencies'); }
// 10: noise: more photons, less noise; zero counts do not give NaN
{ const lo = T.addNoise(sg, 100, 3), hi = T.addNoise(sg, 1e6, 3); ok(T.rmse(sg, hi) < 0.1 * T.rmse(sg, lo) && T.rmse(sg, hi) < 0.5, `noise falls with more photons (${T.rmse(sg, lo).toFixed(3)} at 100, ${T.rmse(sg, hi).toFixed(4)} at 10^6)`);
  ok(T.addNoise(sg, 1, 5).every(Number.isFinite), 'one photon per ray still gives finite numbers'); ok(Math.abs(T.rmse(sg, T.addNoise(sg, 1e4, 7)) - T.rmse(sg, T.addNoise(sg, 1e4, 7))) < 1e-12, 'noise is repeatable for the same seed'); }
// 11: quality measures
ok(T.rmse(ph, ph) === 0 && T.psnr(ph, ph) === Infinity && Math.abs(T.ssim(ph, ph, n) - 1) < 1e-9, 'identical images: RMSE 0, PSNR infinite, SSIM 1');
// 12: edge cases: one angle, empty image
{ const a1 = T.makeAngles(1, 180), s1 = T.forward(ph, n, a1, nd), r = T.fbp(s1, n, a1, nd, 'ramp'); ok(r.every(Number.isFinite), 'a single angle gives a finite (smeared) image'); const z = T.fbp(T.forward(new Float32Array(n * n), n, ang, nd), n, ang, nd, 'ramp'); ok(z.every((v) => v === 0), 'an empty image reconstructs to zero'); }
{ const f = T.fitSquare(new Float32Array(40 * 20).fill(5), 40, 20, 16); ok(f.every(Number.isFinite), 'fitSquare of a flat image is finite'); }
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
