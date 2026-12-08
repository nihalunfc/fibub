// Checks for src/lib/sci/image-fourier.ts (node tests/eqviz2/image-fourier.mjs)
import assert from 'node:assert/strict';
import * as F from '../../src/lib/sci/image-fourier.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m}: got ${a}, want ${b}`);
const N = 32;
const spec = (img) => { const re = Float64Array.from(img), im = new Float64Array(img.length); F.fft2(re, im, N); return [re, im]; };

// 1. An impulse has a flat spectrum of size 1; a constant picture has all its energy at zero frequency (N*N * value)
{ const d = new Float64Array(N * N); d[0] = 1; const [re, im] = spec(d); const m = F.magnitude(re, im); ok(m.every((v) => Math.abs(v - 1) < 1e-12), 'impulse is flat');
  const c = new Float64Array(N * N).fill(7), [cr, ci] = spec(c); near(cr[0], 7 * N * N, 1e-9, 'DC of a constant'); ok(F.magnitude(cr, ci).slice(1).every((v) => v < 1e-9), 'constant has nothing else'); }
// 2. A cosine with 5 cycles across has two spikes of size N*N/2 at (+5, 0) and (-5, 0) and nothing else
{ const d = new Float64Array(N * N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) d[y * N + x] = Math.cos((2 * Math.PI * 5 * x) / N); const [re, im] = spec(d), m = F.magnitude(re, im);
  near(m[5], N * N / 2, 1e-9, 'spike at +5'); near(m[N - 5], N * N / 2, 1e-9, 'spike at -5'); let other = 0; for (let i = 0; i < m.length; i++) if (i !== 5 && i !== N - 5) other = Math.max(other, m[i]); ok(other < 1e-9, 'no other energy'); }
// 3. Parseval and the round trip
{ const u = F.rng(2), d = Float64Array.from({ length: N * N }, () => u() * 255), [re, im] = spec(d); let e1 = 0, e2 = 0; for (let i = 0; i < d.length; i++) { e1 += d[i] ** 2; e2 += re[i] ** 2 + im[i] ** 2; } near(e1, e2 / (N * N), 1e-6 * e1, 'Parseval');
  F.fft2(re, im, N, true); let mx = 0; for (let i = 0; i < d.length; i++) mx = Math.max(mx, Math.abs(re[i] - d[i]), Math.abs(im[i])); ok(mx < 1e-9, `round trip error ${mx}`); }
// 4. Shift theorem: moving the picture (wrapping) leaves the magnitude alone and multiplies each coefficient by e^(-2 pi i (u dx + v dy)/N)
{ const img = F.makePreset('photo', N, 1), sh = F.shiftPicture(img, N, 3, 5), [ar, ai] = spec(img), [br, bi] = spec(sh); const ma = F.magnitude(ar, ai), mb = F.magnitude(br, bi); let d = 0; for (let i = 0; i < ma.length; i++) d = Math.max(d, Math.abs(ma[i] - mb[i])); ok(d < 1e-8, `magnitude changed by ${d}`);
  const u = 2, v = 3, idx = v * N + u, ang = (-2 * Math.PI * (u * 3 + v * 5)) / N, er = ar[idx] * Math.cos(ang) - ai[idx] * Math.sin(ang), ei = ar[idx] * Math.sin(ang) + ai[idx] * Math.cos(ang); near(br[idx], er, 1e-8, 'shift phase real'); near(bi[idx], ei, 1e-8, 'shift phase imag'); }
// 5. Rotating the picture by 90 degrees rotates its spectrum by 90 degrees
{ const img = F.makePreset('photostripes', N, 4), r = F.rotate90(img, N), [ar, ai] = spec(img), [br, bi] = spec(r), A = F.magnitude(ar, ai), B = F.magnitude(br, bi), A90 = F.rotate90(A, N); let d = 0; for (let i = 0; i < A.length; i++) d = Math.max(d, Math.abs(A90[i] - B[i])); ok(d < 1e-6, `rotated spectrum differs by ${d}`); }
// 6. Scaling: a picture stretched 2x (cycles halve) has spikes at half the frequency (stripes with 8 cycles -> 4)
{ const mk = (k) => { const d = new Float64Array(N * N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) d[y * N + x] = Math.cos((2 * Math.PI * k * x) / N); return d; }; const peak = (d) => { const [re, im] = spec(d), m = F.magnitude(re, im); let b = 1; for (let k = 1; k < N / 2; k++) if (m[k] > m[b]) b = k; return b; }; ok(peak(mk(8)) === 8 && peak(mk(4)) === 4, 'spike moves with the stripe count'); }
// 7. A symmetric mask keeps the picture real; a brick-wall low-pass of a step edge rings (Gibbs): overshoot about 8.95% of the jump
{ const img = F.makePreset('circle', 64, 1), m = F.radialMask(64, 'low', 10, 0, 0), r = F.filterPicture(img, 64, m); ok(r.imagLeak < 1e-9, `imaginary leak ${r.imagLeak}`);
  const g = F.gibbsOvershoot(1024, 100); near(g, 0.0895, 0.003, 'Gibbs overshoot'); near(F.gibbsOvershoot(4096, 400), 0.0895, 0.002, 'Gibbs does not shrink with more harmonics');
  const bars = F.makePreset('bars', 64, 1), soft = F.filterPicture(bars, 64, F.radialMask(64, 'low', 12, 0, 8)).out, hard = F.filterPicture(bars, 64, F.radialMask(64, 'low', 12, 0, 0)).out; const over = (a) => { let mx = -Infinity; for (let i = 0; i < a.length; i++) mx = Math.max(mx, a[i]); return mx - 235; }; ok(over(hard) > 5 && over(soft) < over(hard) * 0.7, `ringing: hard ${over(hard)} soft ${over(soft)}`); }
// 8. Painting a disc also clears its mirror; auto-notch finds the two stripe spikes of "photo with stripes" at (+/-24, 0) and removes them
{ const m = new Float32Array(64 * 64).fill(1); F.paintDisc(m, 64, 40, 20, 2, 0); ok(m[20 * 64 + 40] === 0 && m[(64 - 20) * 64 + 24] === 0 && m[0] === 1, 'disc and its mirror cleared');
  const M = 128, img = F.makePreset('photostripes', M, 3), re = Float64Array.from(img), im = new Float64Array(img.length); F.fft2(re, im, M); const pk = F.findPeaks(F.magnitude(re, im), M, 1); ok(pk[0].x === 64 + 24 && pk[0].y === 64 || pk[0].x === 64 - 24 && pk[0].y === 64, `strongest spike at ${pk[0].x},${pk[0].y}`);
  const mask = new Float32Array(M * M).fill(1); F.paintDisc(mask, M, pk[0].x, pk[0].y, 2, 0); const out = F.filterPicture(img, M, mask).out; const x = new Float64Array(M), xi = new Float64Array(M); for (let y = 0; y < M; y++) for (let c = 0; c < M; c++) x[c] += out[y * M + c] / M; F.fft1(x, xi); const before = new Float64Array(M), bi = new Float64Array(M); for (let y = 0; y < M; y++) for (let c = 0; c < M; c++) before[c] += img[y * M + c] / M; F.fft1(before, bi); ok(Math.hypot(x[24], xi[24]) < 0.02 * Math.hypot(before[24], bi[24]), 'stripe spike removed'); }
// 9. Phase carries the shape: the magnitude of a photo-like noise picture with the phase of a circle gives back the circle
{ const A = F.makePreset('photo', 64, 1), B = F.makePreset('circle', 64, 9), ra = Float64Array.from(A), ia = new Float64Array(A.length), rb = Float64Array.from(B), ib = new Float64Array(B.length); F.fft2(ra, ia, 64); F.fft2(rb, ib, 64);
  const [sr, si] = F.swapMagPhase(ra, ia, rb, ib); F.fft2(sr, si, 64, true); const cB = F.correlation(sr, B), cA = F.correlation(sr, A); ok(cB > 0.5 && Math.abs(cA) < 0.3, `swap correlates with phase donor ${cB} vs magnitude donor ${cA}`); }
// 10. Aliasing: 100 cycles across 256 pixels, keeping every 2nd pixel (128 left, Nyquist 64) shows up as 28 cycles; filtering first removes it
{ near(F.aliasFrequency(100, 256, 2), 28, 0, 'alias 100 -> 28'); near(F.aliasFrequency(100, 256, 4), 28, 0, 'alias at 64 px wide: 100 mod 64 = 36 -> 28'); near(F.aliasFrequency(20, 256, 2), 20, 0, 'below Nyquist unchanged'); near(F.nyquist(256, 2), 64, 0, 'Nyquist');
  const K = 256, d = new Float64Array(K * K); for (let y = 0; y < K; y++) for (let x = 0; x < K; x++) d[y * K + x] = 128 + 100 * Math.cos((2 * Math.PI * 100 * x) / K);
  ok(F.strongestStripe(F.subsample(d, K, 2), 128) === 28, `measured alias ${F.strongestStripe(F.subsample(d, K, 2), 128)}`); const f = F.subsampleFiltered(d, K, 2); let mx = 0; for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) mx = Math.max(mx, Math.abs(f[y * 128 + x] - 128)); ok(mx < 1, `filtered version is flat (max ${mx})`); }
// 11. DCT: a flat block of value c has DC = 8c (orthonormal) and nothing else; round trip; energy kept
{ const b = new Float64Array(64).fill(10), c = F.dct8(b); near(c[0], 80, 1e-12, 'DC = 8 c'); ok(c.slice(1).every((v) => Math.abs(v) < 1e-12), 'flat block has only DC'); const u = F.rng(1), r = Float64Array.from({ length: 64 }, () => u() * 255 - 128), back = F.idct8(F.dct8(r)); ok(back.every((v, i) => Math.abs(v - r[i]) < 1e-10), 'DCT round trip'); let e1 = 0, e2 = 0; const cc = F.dct8(r); for (let i = 0; i < 64; i++) { e1 += r[i] ** 2; e2 += cc[i] ** 2; } near(e1, e2, 1e-8, 'DCT keeps energy'); }
// 12. JPEG tables: quality 50 is the standard table, quality 100 is all ones, quality 10 doubles-up (scale 500): 16 -> 80; zigzag starts 0, 1, 8, 16, 9, 2, 3, 10, 17, 24
{ ok(F.quantTable(50).join() === F.JPEG_LUMA.join(), 'quality 50 = Annex K'); ok(F.quantTable(100).every((v) => v === 1), 'quality 100 all ones'); ok(F.quantTable(10)[0] === 80 && F.quantTable(10)[1] === 55, 'quality 10: 80 55'); ok(F.quantTable(90)[0] === 3 && F.quantTable(90)[63] === 20, 'quality 90');
  ok(F.ZIGZAG.slice(0, 10).join() === '0,1,8,16,9,2,3,10,17,24' && F.ZIGZAG[63] === 63 && new Set(F.ZIGZAG).size === 64, 'zigzag order'); }
// 13. JPEG round trip: higher quality means higher PSNR and fewer zeros; quality 100 is nearly lossless; broken: blocky at quality 5
{ const img = F.makePreset('photo', 64, 2), lo = F.jpegRoundTrip(img, 64, 5), mid = F.jpegRoundTrip(img, 64, 50), hi = F.jpegRoundTrip(img, 64, 100); ok(hi.psnr > mid.psnr && mid.psnr > lo.psnr, `PSNR ${lo.psnr} < ${mid.psnr} < ${hi.psnr}`); ok(hi.nonzero > mid.nonzero && mid.nonzero > lo.nonzero, 'non-zero count grows with quality'); ok(hi.psnr > 45, `quality 100 PSNR ${hi.psnr}`); }
console.log(`image-fourier: ${n} checks passed`);
