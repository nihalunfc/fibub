// Checks for src/lib/sci/image-deconvolution.ts against numpy / scipy. The references (image-deconvolution.ref.json) were made with
// numpy.fft (2-D FFT, same mirrored padding and centred PSF), scipy.special.j1 and a numpy Richardson-Lucy, Wiener and Tikhonov filter.
// Run: node tests/research2/image-deconvolution.mjs
import { readFileSync } from 'node:fs';
import * as D from '../../src/lib/sci/image-deconvolution.ts';
const R = JSON.parse(readFileSync(new URL('./image-deconvolution.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS' : 'FAIL') + '  ' + m); if (!c) fails++; };
const maxrel = (a, b) => { let m = 0, s = 0; for (let i = 0; i < b.length; i++) s = Math.max(s, Math.abs(b[i])); for (let i = 0; i < b.length; i++) m = Math.max(m, Math.abs(a[i] - b[i])); return m / s; };
const img = { w: R.w, h: R.h, data: Float32Array.from(R.img) }, psf = D.gaussianPsf(R.sigma);
// 1. FFT vs numpy
{ const re = Float64Array.from(R.fft.re), im = new Float64Array(16); D.fft1(re, im, -1); let m = 0; R.fft.F.forEach(([a, b], i) => { m = Math.max(m, Math.abs(re[i] - a), Math.abs(im[i] - b)); }); ok(m < 1e-12, `FFT of 16 numbers equals numpy.fft.fft (worst ${m.toExponential(1)})`);
  D.fft1(re, im, 1); let r = 0; for (let i = 0; i < 16; i++) r = Math.max(r, Math.abs(re[i] / 16 - R.fft.re[i])); ok(r < 1e-12, 'the inverse FFT returns the numbers'); }
// 2. Bessel J1 vs scipy.special.j1
{ let m = 0; for (const [x, v] of R.j1) m = Math.max(m, Math.abs(D.besselJ1(x) - v)); ok(m < 2e-7, `Bessel J1 at 9 points (small, large and negative arguments) equals scipy.special.j1 (worst ${m.toExponential(1)})`); }
// 3. Airy PSF vs numpy/scipy with the same sampling
{ const a = D.airyPsf(R.airy.lambda, R.airy.na, R.airy.pixel), mid = (a.w - 1) / 2, row = Array.from(a.data.slice(mid * a.w, mid * a.w + a.w));
  ok(a.w === R.airy.n, `Airy PSF size ${a.w} x ${a.w} equals the reference`); ok(maxrel(row, R.airy.row) < 2e-6, 'Airy PSF centre row equals the scipy reference'); }
// 4. PSF normalised, Gaussian PSF width, sigma from NA
{ const g = D.gaussianPsf(2); ok(Math.abs(g.data.reduce((s, v) => s + v, 0) - 1) < 1e-6, 'PSFs sum to 1'); ok(Math.abs(D.psfFwhm(g) - 2.3548 * 2) < 0.15, `Gaussian PSF FWHM = 2.355 sigma (got ${D.psfFwhm(g).toFixed(3)})`);
  ok(Math.abs(D.sigmaFromNA(520, 1.2) - 0.21 * 520 / 1.2) < 1e-9 && Math.abs(D.airyRadius(520, 1.2) - 264.333333) < 1e-4, 'sigma = 0.21 lambda / NA and Airy radius = 0.61 lambda / NA'); }
// 5. Wiener, Tikhonov and Richardson-Lucy (15 iterations) vs the numpy versions
ok(maxrel(D.wiener(img, psf, R.K).data, R.wiener) < 1e-4, 'Wiener filter result equals the numpy filter (K = 0.01)');
ok(maxrel(D.tikhonov(img, psf, R.lam).data, R.tik) < 1e-4, 'Tikhonov (Laplacian) result equals the numpy filter (lambda = 0.02)');
{ const rl = D.richardsonLucy(img, psf, { iterations: 15 }); ok(maxrel(rl.data, R.rl15) < 1e-4, 'Richardson-Lucy after 15 iterations equals the numpy implementation');
  const s0 = img.data.reduce((a, b) => a + b, 0), s1 = rl.data.reduce((a, b) => a + b, 0); ok(Math.abs(s1 - s0) / s0 < 0.02, `RL keeps the total intensity (${((s1 / s0 - 1) * 100).toFixed(2)} % change)`); }
// 6. Deconvolving the synthetic beads makes them sharper and keeps values >= 0; TV and stopping
{ const ex = D.exampleBeads(), peak = (im, x, y) => { let m = 0; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) m = Math.max(m, im.data[(y + j) * im.w + x + i]); return m; };
  const rl = D.richardsonLucy(ex.data, ex.psf, { iterations: 30 });
  ok(peak(rl, 64, 64) > 2 * peak(ex.data, 64, 64), 'RL (30 iterations) at least doubles the peak of an isolated bead');
  let neg = 0; for (const v of rl.data) if (v < 0) neg++; ok(neg === 0, 'RL never makes a negative value');
  const between = (im) => im.data[30 * im.w + 32]; ok(between(rl) / peak(rl, 28, 30) < between(ex.data) / peak(ex.data, 28, 30), 'two beads 8 px apart are better separated after RL (the dip between them is deeper)');
  let calls = 0; D.richardsonLucy(ex.data, ex.psf, { iterations: 50, onIter: (k) => { calls++; return k < 3; } }); ok(calls === 3, 'a callback that returns false stops the iterations');
  const tv = D.richardsonLucy(ex.data, ex.psf, { iterations: 30, tv: 0.002 }); const rough = (im) => { let s = 0; for (let y = 1; y < im.h - 1; y++) for (let x = 1; x < im.w - 1; x++) s += Math.abs(im.data[y * im.w + x + 1] - im.data[y * im.w + x]); return s; };
  ok(rough(tv) < rough(rl), 'TV regularisation gives a smoother (less noisy) result'); }
// 7. edge cases: tiny image, measured PSF
{ const t = D.richardsonLucy({ w: 3, h: 3, data: new Float32Array(9).fill(5) }, D.gaussianPsf(1), { iterations: 5 }); ok(Array.from(t.data).every((v) => Number.isFinite(v) && Math.abs(v - 5) < 0.05), 'a flat 3 x 3 image stays flat');
  const bead = D.blur({ w: 41, h: 41, data: Float32Array.from({ length: 1681 }, (_, i) => (i === 20 * 41 + 20 ? 1000 : 10)) }, D.gaussianPsf(1.5)), m = D.measuredPsf(bead);
  ok(Math.abs(m.data.reduce((a, b) => a + b, 0) - 1) < 1e-6 && Math.abs(D.psfFwhm(m) - 2.3548 * 1.5) < 0.3, `a measured bead gives a normalised PSF of the right width (FWHM ${D.psfFwhm(m).toFixed(2)} vs ${(2.3548 * 1.5).toFixed(2)})`); }
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
