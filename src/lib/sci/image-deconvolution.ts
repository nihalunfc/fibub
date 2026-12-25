// Image deconvolution maths (plain TypeScript, no DOM): 2-D FFT, point spread functions (Gaussian, Airy, measured),
// Richardson-Lucy (optionally with total-variation regularisation, Dey et al. 2006), Wiener and Tikhonov filters.
export type Img = { w: number; h: number; data: Float32Array };

// ---------- FFT ----------
export const nextPow2 = (n: number) => { let p = 1; while (p < n) p <<= 1; return p; };
/** In-place radix-2 FFT of length n (a power of two). sign -1 forward, +1 inverse (not scaled). */
export function fft1(re: Float64Array, im: Float64Array, sign: number) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) { let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = (sign * 2 * Math.PI) / len, wr = Math.cos(ang), wi = Math.sin(ang), half = len >> 1;
    for (let i = 0; i < n; i += len) {
      let cr = 1, ci = 0;
      for (let k = 0; k < half; k++) {
        const a = i + k, b = a + half, tr = re[b] * cr - im[b] * ci, ti = re[b] * ci + im[b] * cr;
        re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti;
        const nr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = nr;
      }
    }
  }
}
/** 2-D FFT of a w x h array (both powers of two), in place. The inverse is scaled by 1/(w h). */
export function fft2(re: Float64Array, im: Float64Array, w: number, h: number, inverse = false) {
  const s = inverse ? 1 : -1, rr = new Float64Array(w), ri = new Float64Array(w);
  for (let y = 0; y < h; y++) { rr.set(re.subarray(y * w, y * w + w)); ri.set(im.subarray(y * w, y * w + w)); fft1(rr, ri, s); re.set(rr, y * w); im.set(ri, y * w); }
  const cr = new Float64Array(h), ci = new Float64Array(h);
  for (let x = 0; x < w; x++) { for (let y = 0; y < h; y++) { cr[y] = re[y * w + x]; ci[y] = im[y * w + x]; } fft1(cr, ci, s); for (let y = 0; y < h; y++) { re[y * w + x] = cr[y]; im[y * w + x] = ci[y]; } }
  if (inverse) { const k = 1 / (w * h); for (let i = 0; i < re.length; i++) { re[i] *= k; im[i] *= k; } }
}

// ---------- point spread functions ----------
/** Bessel function J1, from the Numerical Recipes rational approximations (error below 1e-7). */
export function besselJ1(x: number): number {
  const ax = Math.abs(x);
  if (ax < 8) {
    const y = x * x, a = x * (72362614232.0 + y * (-7895059235.0 + y * (242396853.1 + y * (-2972611.439 + y * (15704.4826 + y * -30.16036606)))));
    const b = 144725228442.0 + y * (2300535178.0 + y * (18583304.74 + y * (99447.43394 + y * (376.9991397 + y)))); return a / b;
  }
  const z = 8 / ax, y = z * z, xx = ax - 2.356194491;
  const a = 1 + y * (0.183105e-2 + y * (-0.3516396496e-4 + y * (0.2457520174e-5 + y * -0.240337019e-6)));
  const b = 0.04687499995 + y * (-0.2002690873e-3 + y * (0.8449199096e-5 + y * (-0.88228987e-6 + y * 0.105787412e-6)));
  const ans = Math.sqrt(0.636619772 / ax) * (Math.cos(xx) * a - z * Math.sin(xx) * b);
  return x < 0 ? -ans : ans;
}
/** Gaussian sigma (same unit as lambda) for a widefield fluorescence microscope, the Gaussian fit to the Airy pattern: 0.21 lambda / NA (Zhang et al. 2007, Applied Optics 46:1819). */
export const sigmaFromNA = (lambda: number, na: number) => (0.21 * lambda) / na;
/** Airy disk radius to the first zero: 0.61 lambda / NA. */
export const airyRadius = (lambda: number, na: number) => (0.61 * lambda) / na;
const normalise = (d: Float32Array) => { let s = 0; for (let i = 0; i < d.length; i++) s += d[i]; if (s > 0) for (let i = 0; i < d.length; i++) d[i] /= s; return d; };
/** Gaussian PSF, sigma in pixels, sampled with 1 sub-sample integration over each pixel (centre value), normalised to sum 1. Odd size. */
export function gaussianPsf(sigma: number): Img {
  const R = Math.max(1, Math.ceil(4 * sigma)), n = 2 * R + 1, d = new Float32Array(n * n);
  for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) d[(y + R) * n + x + R] = Math.exp(-(x * x + y * y) / (2 * sigma * sigma));
  return { w: n, h: n, data: normalise(d) };
}
/** Airy PSF (2 J1(v) / v)^2 with v = 2 pi NA r / lambda, r in pixels x pixel size; averaged over 5 x 5 sub-pixels; normalised; odd size covering the first `rings` dark rings. */
export function airyPsf(lambda: number, na: number, pixel: number, rings = 4): Img {
  const rad = (0.61 * lambda) / na / pixel, R = Math.max(2, Math.min(60, Math.ceil(rad * (rings + 0.5)))), n = 2 * R + 1, d = new Float32Array(n * n), S = 5;
  for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) {
    let a = 0;
    for (let sy = 0; sy < S; sy++) for (let sx = 0; sx < S; sx++) { const rx = x + (sx + 0.5) / S - 0.5, ry = y + (sy + 0.5) / S - 0.5, v = (2 * Math.PI * na * Math.hypot(rx, ry) * pixel) / lambda; const j = v < 1e-9 ? 0.5 : besselJ1(v) / v; a += 4 * j * j; }
    d[(y + R) * n + x + R] = a / (S * S);
  }
  return { w: n, h: n, data: normalise(d) };
}
/** A measured PSF (a bead image): take the brightest pixel as centre, cut an odd window of the given half width, subtract the lowest edge-median background, clip below 0, normalise. */
export function measuredPsf(img: Img, half = 0): Img {
  let bi = 0; for (let i = 1; i < img.data.length; i++) if (img.data[i] > img.data[bi]) bi = i;
  const cx = bi % img.w, cy = (bi - cx) / img.w, R = half > 0 ? half : Math.max(2, Math.min(cx, cy, img.w - 1 - cx, img.h - 1 - cy, 30)), n = 2 * R + 1, d = new Float32Array(n * n), edge: number[] = [];
  for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) { const X = cx + x, Y = cy + y, v = X >= 0 && Y >= 0 && X < img.w && Y < img.h ? img.data[Y * img.w + X] : 0; d[(y + R) * n + x + R] = v; if (Math.abs(x) === R || Math.abs(y) === R) edge.push(v); }
  edge.sort((a, b) => a - b); const bg = edge[Math.floor(edge.length / 2)] ?? 0;
  for (let i = 0; i < d.length; i++) d[i] = Math.max(0, d[i] - bg);
  return { w: n, h: n, data: normalise(d) };
}
export function psfFwhm(p: Img): number {
  const R = (p.w - 1) / 2, row = Array.from({ length: p.w }, (_, x) => p.data[R * p.w + x]), m = Math.max(...row), half = m / 2; let l = NaN, r = NaN;
  for (let x = R; x > 0; x--) if (row[x - 1] <= half) { l = x - (row[x] - half) / (row[x] - row[x - 1]); break; }
  for (let x = R; x < p.w - 1; x++) if (row[x + 1] <= half) { r = x + (row[x] - half) / (row[x] - row[x + 1]); break; }
  return r - l;
}

// ---------- padded convolution ----------
const refl = (i: number, n: number) => { if (n === 1) return 0; const p = 2 * n - 2; i = ((i % p) + p) % p; return i < n ? i : p - i; };
export type Frame = { W: number; H: number; ox: number; oy: number; w: number; h: number };
/** Power-of-two working size with a mirrored margin at least as wide as the PSF, so the FFT's wrap-around does not leak. */
export function frameFor(w: number, h: number, psf: Img): Frame {
  const W = nextPow2(w + psf.w), H = nextPow2(h + psf.h);
  return { W, H, ox: Math.floor((W - w) / 2), oy: Math.floor((H - h) / 2), w, h };
}
export function padImage(img: Img, f: Frame): Float64Array {
  const o = new Float64Array(f.W * f.H);
  for (let y = 0; y < f.H; y++) { const sy = refl(y - f.oy, f.h); for (let x = 0; x < f.W; x++) o[y * f.W + x] = img.data[sy * f.w + refl(x - f.ox, f.w)]; }
  return o;
}
export function cropImage(a: ArrayLike<number>, f: Frame): Img {
  const o = new Float32Array(f.w * f.h); for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) o[y * f.w + x] = a[(y + f.oy) * f.W + x + f.ox]; return { w: f.w, h: f.h, data: o };
}
/** FFT of the PSF with its centre moved to the origin (so that multiplying spectra is a centred convolution). */
export function otf(psf: Img, f: Frame): { re: Float64Array; im: Float64Array } {
  const re = new Float64Array(f.W * f.H), im = new Float64Array(f.W * f.H), R = (psf.w - 1) / 2, Rh = (psf.h - 1) / 2;
  for (let y = 0; y < psf.h; y++) for (let x = 0; x < psf.w; x++) re[((y - Rh + f.H) % f.H) * f.W + ((x - R + f.W) % f.W)] += psf.data[y * psf.w + x];
  fft2(re, im, f.W, f.H); return { re, im };
}
/** Circular convolution of a real array with a spectrum (conjugate = correlation, i.e. convolution with the flipped PSF). */
export function convolve(a: Float64Array, H: { re: Float64Array; im: Float64Array }, f: Frame, conj = false): Float64Array {
  const re = Float64Array.from(a), im = new Float64Array(a.length); fft2(re, im, f.W, f.H);
  for (let i = 0; i < re.length; i++) { const hr = H.re[i], hi = conj ? -H.im[i] : H.im[i], r = re[i] * hr - im[i] * hi; im[i] = re[i] * hi + im[i] * hr; re[i] = r; }
  fft2(re, im, f.W, f.H, true); return re;
}

// ---------- deconvolution ----------
export type RlOpts = { iterations: number; tv?: number; onIter?: (k: number, current: Img) => boolean | void };
/** Richardson-Lucy: u <- u * (H^T (d / (H u))) / (1 - tv * div(grad u / |grad u|)); starts from the data. Intensities are kept non-negative. */
export function richardsonLucy(img: Img, psf: Img, o: RlOpts): Img {
  const f = frameFor(img.w, img.h, psf), H = otf(psf, f), d = padImage(img, f), eps = 1e-12, n = d.length;
  const dmax = d.reduce((a, b) => Math.max(a, b), 0) || 1; for (let i = 0; i < n; i++) d[i] = Math.max(d[i], 0);
  let u = Float64Array.from(d, (v) => Math.max(v, 1e-6 * dmax)); const tv = o.tv ?? 0;
  for (let k = 1; k <= o.iterations; k++) {
    const est = convolve(u, H, f), ratio = new Float64Array(n); for (let i = 0; i < n; i++) ratio[i] = d[i] / Math.max(est[i], eps * dmax);
    const corr = convolve(ratio, H, f, true), nu = new Float64Array(n);
    if (tv > 0) {
      const W = f.W, Hh = f.H, div = new Float64Array(n), px = new Float64Array(n), py = new Float64Array(n);
      for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) { const i = y * W + x, gx = u[y * W + ((x + 1) % W)] - u[i], gy = u[((y + 1) % Hh) * W + x] - u[i], m = Math.hypot(gx, gy) + 1e-9 * dmax; px[i] = gx / m; py[i] = gy / m; }
      for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) { const i = y * W + x; div[i] = px[i] - px[y * W + ((x - 1 + W) % W)] + py[i] - py[((y - 1 + Hh) % Hh) * W + x]; }
      for (let i = 0; i < n; i++) nu[i] = (u[i] * corr[i]) / Math.max(0.2, 1 - tv * div[i]);
    } else for (let i = 0; i < n; i++) nu[i] = u[i] * corr[i];
    u = nu;
    if (o.onIter && o.onIter(k, cropImage(u, f)) === false) break;
  }
  return cropImage(u, f);
}
/** Wiener filter: F = conj(H) G / (|H|^2 + K); K is the noise-to-signal power ratio (a constant). */
export function wiener(img: Img, psf: Img, K: number): Img {
  const f = frameFor(img.w, img.h, psf), H = otf(psf, f), re = padImage(img, f), im = new Float64Array(re.length); fft2(re, im, f.W, f.H);
  for (let i = 0; i < re.length; i++) { const hr = H.re[i], hi = H.im[i], den = hr * hr + hi * hi + K, r = (re[i] * hr + im[i] * hi) / den; im[i] = (im[i] * hr - re[i] * hi) / den; re[i] = r; }
  fft2(re, im, f.W, f.H, true); return cropImage(re, f);
}
/** Tikhonov filter with a Laplacian penalty: F = conj(H) G / (|H|^2 + lambda |L|^2), L = FFT of [0 1 0; 1 -4 1; 0 1 0]. */
export function tikhonov(img: Img, psf: Img, lambda: number): Img {
  const f = frameFor(img.w, img.h, psf), H = otf(psf, f), re = padImage(img, f), im = new Float64Array(re.length); fft2(re, im, f.W, f.H);
  for (let y = 0; y < f.H; y++) for (let x = 0; x < f.W; x++) {
    const i = y * f.W + x, l = 2 * Math.cos((2 * Math.PI * x) / f.W) + 2 * Math.cos((2 * Math.PI * y) / f.H) - 4, hr = H.re[i], hi = H.im[i], den = hr * hr + hi * hi + lambda * l * l, r = (re[i] * hr + im[i] * hi) / den;
    im[i] = (im[i] * hr - re[i] * hi) / den; re[i] = r;
  }
  fft2(re, im, f.W, f.H, true); return cropImage(re, f);
}
/** Blurs with a PSF (periodic-mirrored), for making examples. */
export function blur(img: Img, psf: Img): Img { const f = frameFor(img.w, img.h, psf); return cropImage(convolve(padImage(img, f), otf(psf, f), f), f); }

// ---------- synthetic example ----------
function rng(seed: number) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/** Point-like beads (some close together) and a short fibre, blurred by a Gaussian PSF with Poisson-like and read noise. Returns truth, blurred+noisy image and the PSF used. */
export function exampleBeads(o: { w?: number; h?: number; sigma?: number; seed?: number; photons?: number } = {}) {
  const w = o.w ?? 128, h = o.h ?? 128, sigma = o.sigma ?? 2.2, R = rng(o.seed ?? 5), peak = o.photons ?? 400, truth = new Float32Array(w * h);
  const gauss = () => Math.sqrt(-2 * Math.log(1 - R())) * Math.cos(2 * Math.PI * R());
  const beads: [number, number, number][] = [[28, 30, 1], [36, 30, 0.8], [90, 28, 1], [97, 36, 0.9], [64, 64, 1.2], [30, 96, 1], [100, 100, 0.7], [108, 100, 0.7], [70, 104, 0.9]];
  for (const [x, y, a] of beads) truth[Math.round(y) * w + Math.round(x)] += a * 50;
  for (let t = 0; t <= 1; t += 0.01) { const x = Math.round(20 + 90 * t), y = Math.round(75 + 8 * Math.sin(t * 6)); truth[y * w + x] += 4; }
  const psf = gaussianPsf(sigma), b = blur({ w, h, data: truth }, psf), data = new Float32Array(w * h), scale = peak / (50 * (1 / (2 * Math.PI * sigma * sigma)));
  for (let i = 0; i < data.length; i++) { const lam = Math.max(0, b.data[i] * scale) + 8; data[i] = Math.max(0, lam + Math.sqrt(lam) * gauss() + 2 * gauss()); }
  return { w, h, truth: { w, h, data: truth } as Img, data: { w, h, data } as Img, psf, sigma };
}
