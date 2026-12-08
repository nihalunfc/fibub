// Checks for src/lib/sci/zernike-fitter.ts against an independent numpy/scipy implementation (Zernike polynomials from scipy's Jacobi
// polynomials; reference numbers in zernike-fitter.ref.json made by a scratch script): polynomial values, least-squares and
// Gram-Schmidt fits on a full and an annular pupil, a numpy FFT PSF, Strehl and MTF, plus exact identities (orthonormality,
// index round trips, the Airy pattern, the Marechal approximation, Seidel conversion).
import { readFileSync } from 'node:fs';
import * as Z from '../../src/lib/sci/zernike-fitter.ts';
const REF = JSON.parse(readFileSync(new URL('./zernike-fitter.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const close = (a, b, tol, msg) => { const ok = Math.abs(a - b) <= tol; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg} (${+a.toPrecision(6)} vs ${+b.toPrecision(6)}, tol ${tol})`); if (!ok) fails++; };
const yes = (ok, msg) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); if (!ok) fails++; };

// 1. polynomial values, 36 Noll terms at 12 points
{ let worst = 0; for (const p of REF.values) for (let j = 1; j <= 36; j++) worst = Math.max(worst, Math.abs(Z.zernike(Z.nollToNM(j), p.rho, p.th) - p.z[j - 1])); close(worst, 0, 1e-10, 'orthonormal Zernike values, Noll terms 1-36, match scipy Jacobi form'); }
// 2. orthonormality by exact polar quadrature (Gauss-Legendre in rho^2 is overkill: a fine midpoint rule suffices for polynomials this size)
{ const K = 36, nr = 400, nt = 128; const pts = []; for (let i = 0; i < nr; i++) for (let k = 0; k < nt; k++) { const u = (i + 0.5) / nr; pts.push([Math.sqrt(u), (2 * Math.PI * (k + 0.5)) / nt]); }
  const rows = pts.map(([r, t]) => Z.nollRow(K, r, t)); let worst = 0;
  for (let a = 0; a < K; a++) for (let b = a; b < K; b++) { let s = 0; for (const r of rows) s += r[a] * r[b]; s /= rows.length; worst = Math.max(worst, Math.abs(s - (a === b ? 1 : 0))); }
  close(worst, 0, 1e-3, 'orthonormality over the unit disc: mean of Z_i Z_j = delta_ij for the first 36 terms'); }
// 3. index conversions round trip, and known terms
{ let ok = true; for (let j = 1; j <= 66; j++) { const t = Z.nollToNM(j); if (Z.nmToNoll(t) !== j || Z.osaToNM(Z.nmToOsa(t)).m !== t.m || Z.osaToNM(Z.nmToOsa(t)).n !== t.n || Z.fringeToNM(Z.nmToFringe(t)).m !== t.m) ok = false; } yes(ok, 'Noll, OSA and Fringe index conversions round-trip for 66 terms');
  const d = Z.nollToNM(4), s = Z.nollToNM(11); yes(d.n === 2 && d.m === 0 && s.n === 4 && s.m === 0 && Z.nmToOsa(Z.nollToNM(7)) === 7 && Z.nmToFringe({ n: 4, m: 0 }) === 9, 'Noll 4 = defocus, Noll 11 = spherical, Noll 7 = OSA 7, spherical = Fringe 9'); }
// 4. fit of a noisy synthetic map on the full circle against numpy lstsq
{ const g = Z.parseGrid(REF.full.text, 1); const s = g.s, p = Z.autoPupil(s); const q = Z.toPolar(s, p); const f = Z.fit(q.rho, q.theta, q.w, REF.full.K);
  let worst = 0; for (let j = 0; j < REF.full.K; j++) worst = Math.max(worst, Math.abs(f.c[j] - REF.full.c[j]));
  close(worst, 0, 1e-6, `fit of a 41 x 41 map with ${q.rho.length} points, 36 terms: coefficients match numpy lstsq`);
  close(f.rmsRes, REF.full.rms, 1e-7, 'residual RMS matches numpy');
  let tr = 0; for (let j = 0; j < 21; j++) tr = Math.max(tr, Math.abs(f.c[j] - REF.full.truth[j])); close(tr, 0, 0.02, 'recovered coefficients are within the noise of the injected ones'); }
// 5. annular pupil: standard lstsq coefficients and Gram-Schmidt (pupil-orthonormal) coefficients
{ const g = Z.parseGrid(REF.annulus.text, 1), s = g.s, p = Z.autoPupil(s); const q = Z.toPolar(s, p); const f = Z.fit(q.rho, q.theta, q.w, REF.annulus.K);
  let wc = 0, wb = 0; for (let j = 0; j < REF.annulus.K; j++) { wc = Math.max(wc, Math.abs(f.c[j] - REF.annulus.c[j])); wb = Math.max(wb, Math.abs(Math.abs(f.cp[j]) - Math.abs(REF.annulus.b[j]))); }
  close(wc, 0, 1e-6, `annulus (obscuration ${REF.annulus.eps}, ${q.rho.length} points): standard coefficients match numpy lstsq`);
  close(wb, 0, 1e-8, 'annulus: pupil-orthonormal coefficients match numpy QR (up to sign)');
  const rm = Z.rmsFromCoefficients(f.cp), sd = Z.stats(q.w, true).rms; close(Math.hypot(rm, f.rmsRes), sd, 1e-9, 'annulus: RMS^2 of the data = sum of squared pupil-orthonormal coefficients (terms 2..K) + residual RMS^2'); }
// 6. exact removal of piston, tilt and defocus leaves the right RMS
{ const g = Z.parseGrid(REF.full.text, 1), p = Z.autoPupil(g.s), q = Z.toPolar(g.s, p), f = Z.fit(q.rho, q.theta, q.w, 36);
  const rem = Z.removal(f, { piston: true, tilt: true, defocus: false }, 'standard'), left = q.rho.map((r, i) => q.w[i] - Z.evalSum(rem, r, q.theta[i]));
  const want = Math.sqrt(f.c.slice(3).reduce((a, b) => a + b * b, 0) + f.rmsRes ** 2); close(Z.stats(left).rms, want, 0.003, 'RMS after removing piston and tilt equals sqrt(sum of the remaining squared coefficients + residual^2)'); }
// 7. Seidel conversion by building a wavefront from the Seidel form and fitting it
{ const W040 = 0.3, W131 = 0.2, a = 0.4, W222 = 0.25, b = 0.2, W020 = 0.1, W111 = 0.15, t = -0.5;
  const N = 60, rho = [], th = [], w = []; for (let i = 0; i < N * 6; i++) { const r = Math.sqrt((i % N + 0.5) / N), tt = (2 * Math.PI * (Math.floor(i / N) * 0.173 + (i % 7) * 0.31)) % (2 * Math.PI) - Math.PI; rho.push(r); th.push(tt); w.push(W040 * r ** 4 + W131 * r ** 3 * Math.cos(tt - a) + W222 * r * r * Math.cos(tt - b) ** 2 + W020 * r * r + W111 * r * Math.cos(tt - t)); }
  const f = Z.fit(rho, th, w, 15), S = Z.seidel(f.c);
  close(S.W040, W040, 1e-6, 'Seidel spherical W040 recovered'); close(S.W131, W131, 1e-6, 'Seidel coma W131 recovered'); close(S.W222, W222, 1e-6, 'Seidel astigmatism W222 recovered');
  close(S.W020, W020, 1e-6, 'Seidel defocus W020 recovered'); close(S.W111, W111, 1e-6, 'Seidel tilt W111 recovered'); }
// 8. PSF, Strehl and MTF against a numpy FFT
{ const c = REF.psf.coef; const W = (r, t) => { let v = 0; for (const j of Object.keys(c)) v += c[j] * Z.zernike(Z.nollToNM(+j), r, t); return v; };
  const O = Z.opticsOf(W, 0, 128, 512);
  close(O.strehl, REF.psf.strehl, 1e-9, `Strehl (peak of the FFT PSF, ${REF.psf.strehl.toFixed(4)}) matches numpy`); close(O.central, REF.psf.central, 1e-9, 'central (on-axis) Strehl matches numpy');
  let w = 0; for (let k = 0; k <= 128; k++) w = Math.max(w, Math.abs(O.mtfx[k] - REF.psf.mtfx[k]), Math.abs(O.mtfy[k] - REF.psf.mtfy[k])); close(w, 0, 1e-9, 'MTF slices along x and y match numpy');
  close(Z.marechal(REF.psf.rms), Math.exp(-((2 * Math.PI * REF.psf.rms) ** 2)), 1e-15, 'Marechal formula'); }
// 9. Airy pattern, perfect MTF, Maréchal at small error
{ const O = Z.opticsOf(() => 0, 0, 128, 512); close(O.strehl, 1, 1e-12, 'aberration-free circular pupil has Strehl 1');
  for (const s of [0.25, 0.5, 0.75]) { const k = Math.round(s * 128); close(O.mtfx[k], Z.mtfCircular(k / 128), 0.012, `diffraction-limited MTF at s = ${s} matches (2/pi)(acos s - s sqrt(1-s^2))`); }
  close(O.ee.e[Math.round(1.22 / 0.1) - 1] ?? 0, 0.84, 0.03, 'encircled energy at 1.22 lambda/D is about 84% (the Airy disc)');
  const W = (r, t) => 0.04 * Z.zernike({ n: 4, m: 0 }, r, t), O2 = Z.opticsOf(W, 0); close(O2.strehl, Z.marechal(0.04), 0.004, 'Strehl of 0.04 waves RMS spherical aberration agrees with Marechal'); }
// 10. edge cases
yes(typeof Z.fit([0.1, 0.2, 0.3], [0, 1, 2], [1, 2, 3], 15) === 'string', 'too few points gives a plain message');
yes(typeof Z.parseGrid('1 2 3\n4 5 6', 1) === 'string', 'a tiny grid gives a plain message');
yes(typeof Z.parseCoefficients('Z4 0.1 x', 'noll') === 'string' && Z.parseCoefficients('Z4=0.1, Z11 = -0.05', 'noll').length === 2, 'coefficient text parsing');
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
