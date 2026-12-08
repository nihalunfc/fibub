// 3-D deconvolution maths for z-stacks (plain TypeScript, no DOM): 3-D FFT, 3-D point spread functions (Gaussian with separate xy and z width,
// a scalar Born-Wolf style widefield PSF, a measured bead stack), Richardson-Lucy (optionally with total variation), Wiener and Tikhonov filters,
// voxel-anisotropy handling and a multi-page TIFF writer. The 2-D tool keeps using image-deconvolution.ts, which this file never changes.
import { nextPow2 } from './image-deconvolution.ts';

export type Vol = { w: number; h: number; d: number; data: Float32Array };
const idx = (v: { w: number; h: number }, x: number, y: number, z: number) => (z * v.h + y) * v.w + x;

// ---------- 3-D FFT (radix 2, table of twiddles per length) ----------
const tabs = new Map<number, { c: Float64Array; s: Float64Array; rev: Uint32Array }>();
function table(n: number) {
  let t = tabs.get(n); if (t) return t;
  const c = new Float64Array(n / 2), s = new Float64Array(n / 2), rev = new Uint32Array(n);
  for (let i = 0; i < n / 2; i++) { c[i] = Math.cos((2 * Math.PI * i) / n); s[i] = Math.sin((2 * Math.PI * i) / n); }
  for (let i = 1, j = 0; i < n; i++) { let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; rev[i] = j; }
  t = { c, s, rev }; tabs.set(n, t); return t;
}
/** In-place FFT of one line of length n (a power of two). sign -1 forward, +1 inverse (not scaled). */
export function fftLine(re: Float64Array, im: Float64Array, sign: number) {
  const n = re.length; if (n < 2) return;
  const { c, s, rev } = table(n);
  for (let i = 1; i < n; i++) { const j = rev[i]; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
  for (let len = 2; len <= n; len <<= 1) {
    const half = len >> 1, step = n / len;
    for (let i = 0; i < n; i += len) for (let k = 0; k < half; k++) {
      const wr = c[k * step], wi = sign * s[k * step], a = i + k, b = a + half, tr = re[b] * wr - im[b] * wi, ti = re[b] * wi + im[b] * wr;
      re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti;
    }
  }
}
/** 3-D FFT of a W x H x D array (all powers of two), x fastest, in place. The inverse is scaled by 1/(W H D). */
export function fft3(re: Float64Array, im: Float64Array, W: number, H: number, D: number, inverse = false) {
  const sg = inverse ? 1 : -1;
  for (let r = 0; r < H * D; r++) fftLine(re.subarray(r * W, r * W + W), im.subarray(r * W, r * W + W), sg);
  if (H > 1) { const a = new Float64Array(H), b = new Float64Array(H);
    for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) { const o = z * H * W + x; for (let y = 0; y < H; y++) { a[y] = re[o + y * W]; b[y] = im[o + y * W]; } fftLine(a, b, sg); for (let y = 0; y < H; y++) { re[o + y * W] = a[y]; im[o + y * W] = b[y]; } } }
  if (D > 1) { const a = new Float64Array(D), b = new Float64Array(D), P = W * H;
    for (let p = 0; p < P; p++) { for (let z = 0; z < D; z++) { a[z] = re[p + z * P]; b[z] = im[p + z * P]; } fftLine(a, b, sg); for (let z = 0; z < D; z++) { re[p + z * P] = a[z]; im[p + z * P] = b[z]; } } }
  if (inverse) { const k = 1 / (W * H * D); for (let i = 0; i < re.length; i++) { re[i] *= k; im[i] *= k; } }
}

// ---------- point spread functions ----------
const normalise = (d: Float32Array) => { let s = 0; for (let i = 0; i < d.length; i++) s += d[i]; if (s > 0) for (let i = 0; i < d.length; i++) d[i] /= s; return d; };
/** Bessel function J0 (Numerical Recipes rational approximations, error below 1e-7). */
export function besselJ0(x: number): number {
  const ax = Math.abs(x);
  if (ax < 8) {
    const y = x * x, a = 57568490574.0 + y * (-13362590354.0 + y * (651619640.7 + y * (-11214424.18 + y * (77392.33017 + y * -184.9052456))));
    const b = 57568490411.0 + y * (1029532985.0 + y * (9494680.718 + y * (59272.64853 + y * (267.8532712 + y))));
    return a / b;
  }
  const z = 8 / ax, y = z * z, xx = ax - 0.785398164;
  const a = 1 + y * (-0.1098628627e-2 + y * (0.2734510407e-4 + y * (-0.2073370639e-5 + y * 0.2093887211e-6)));
  const b = -0.1562499995e-1 + y * (0.1430488765e-3 + y * (-0.6911147651e-5 + y * (0.7621095161e-6 - y * 0.934935152e-7)));
  return Math.sqrt(0.636619772 / ax) * (Math.cos(xx) * a - z * Math.sin(xx) * b);
}
/** Lateral Gaussian sigma (same unit as lambda): 0.21 lambda / NA, the Gaussian fit to the Airy pattern (Zhang et al. 2007). */
export const sigmaXYFromNA = (lambda: number, na: number) => (0.21 * lambda) / na;
/** Distance along the axis from the focus to the first dark point of a widefield PSF: lambda / (n - sqrt(n^2 - NA^2)), which is 2 n lambda / NA^2 for small NA. */
export const axialZero = (lambda: number, na: number, n: number) => lambda / (n - Math.sqrt(n * n - na * na));
/** Axial Gaussian sigma of a widefield PSF: the on-axis intensity is sinc^2 with its first zero at axialZero, whose full width at half maximum is 0.886 of that zero; sigma = FWHM / 2.3548 = 0.376 axialZero. */
export const sigmaZFromNA = (lambda: number, na: number, n: number) => 0.376 * axialZero(lambda, na, n);
export function checkOptics(lambda: number, na: number, n: number): string {
  if (!(lambda > 0 && na > 0 && n > 0)) return 'Wavelength, NA and refractive index must all be above 0.';
  if (na >= n) return `The NA (${na}) must be smaller than the refractive index of the medium (${n}).`;
  return '';
}
/** Gaussian 3-D PSF with sigma in voxels along x and y (sxy) and along z (sz); odd size, normalised to sum 1. Window half-width 4 sigma (at most 40 voxels). */
export function gaussianPsf3(sxy: number, sz: number): Vol {
  const Rx = Math.max(1, Math.min(40, Math.ceil(4 * sxy))), Rz = Math.max(1, Math.min(40, Math.ceil(4 * sz))), w = 2 * Rx + 1, d = 2 * Rz + 1, o = new Float32Array(w * w * d);
  for (let z = -Rz; z <= Rz; z++) for (let y = -Rx; y <= Rx; y++) for (let x = -Rx; x <= Rx; x++) o[((z + Rz) * w + y + Rx) * w + x + Rx] = Math.exp(-(x * x + y * y) / (2 * sxy * sxy) - (z * z) / (2 * sz * sz));
  return { w, h: w, d, data: normalise(o) };
}
/** Intensity of the scalar widefield (Born and Wolf) pattern at lateral v = 2 pi NA r / lambda and axial u = 4 pi (n - sqrt(n^2 - NA^2)) z / lambda: |2 int_0^1 J0(v rho) exp(-i u rho^2 / 2) rho d rho|^2 (midpoint rule). */
export function bornWolf(v: number, u: number, steps = 200): number {
  let re = 0, im = 0;
  for (let i = 0; i < steps; i++) { const r = (i + 0.5) / steps, j = besselJ0(v * r) * r, ph = (u * r * r) / 2; re += j * Math.cos(ph); im -= j * Math.sin(ph); }
  re = (2 * re) / steps; im = (2 * im) / steps; return re * re + im * im;
}
/** Born-Wolf style PSF on a voxel grid: pixel size and z step in the same unit as the wavelength (nm). Point-sampled at each voxel centre; no aberrations, no refractive-index mismatch, no vector effects. Normalised to sum 1; odd size. */
export function bornWolfPsf(lambda: number, na: number, n: number, pixel: number, zstep: number, rings = 3, maxR = 24): Vol {
  const rad = (0.61 * lambda) / na / pixel, Rx = Math.max(2, Math.min(maxR, Math.ceil(rad * (rings + 0.5)))), z0 = axialZero(lambda, na, n) / zstep, Rz = Math.max(2, Math.min(maxR, Math.ceil(z0 * 1.5))), w = 2 * Rx + 1, d = 2 * Rz + 1, o = new Float32Array(w * w * d);
  for (let z = -Rz; z <= Rz; z++) { const u = (4 * Math.PI * (n - Math.sqrt(n * n - na * na)) * z * zstep) / lambda;
    for (let y = -Rx; y <= Rx; y++) for (let x = -Rx; x <= Rx; x++) { const v = (2 * Math.PI * na * Math.hypot(x, y) * pixel) / lambda; o[((z + Rz) * w + y + Rx) * w + x + Rx] = bornWolf(v, u); } }
  return { w, h: w, d, data: normalise(o) };
}
/** A measured PSF from a bead stack: the brightest voxel is the centre, an odd window is cut (half-width `half` in xy and `halfZ` in z, or as large as fits up to 20 and 15), the median of the window's outer shell is subtracted as background, values below 0 are clipped and the sum is set to 1. The bead stack must have the same voxel size as the image. */
export function measuredPsf3(v: Vol, half = 0, halfZ = 0): Vol {
  let bi = 0; for (let i = 1; i < v.data.length; i++) if (v.data[i] > v.data[bi]) bi = i;
  const cx = bi % v.w, cy = Math.floor(bi / v.w) % v.h, cz = Math.floor(bi / (v.w * v.h));
  const R = half > 0 ? half : Math.max(1, Math.min(cx, cy, v.w - 1 - cx, v.h - 1 - cy, 20)), Z = halfZ > 0 ? halfZ : Math.max(1, Math.min(cz, v.d - 1 - cz, 15)), w = 2 * R + 1, d = 2 * Z + 1, o = new Float32Array(w * w * d), shell: number[] = [];
  for (let z = -Z; z <= Z; z++) for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) {
    const X = cx + x, Y = cy + y, Zc = cz + z, val = X >= 0 && Y >= 0 && Zc >= 0 && X < v.w && Y < v.h && Zc < v.d ? v.data[idx(v, X, Y, Zc)] : 0;
    o[((z + Z) * w + y + R) * w + x + R] = val; if (Math.abs(x) === R || Math.abs(y) === R || Math.abs(z) === Z) shell.push(val);
  }
  shell.sort((a, b) => a - b); const bg = shell[Math.floor(shell.length / 2)] ?? 0;
  for (let i = 0; i < o.length; i++) o[i] = Math.max(0, o[i] - bg);
  return { w, h: w, d, data: normalise(o) };
}
/** Full width at half maximum along x, y and z through the PSF's centre (voxels, linear interpolation); NaN where the profile never falls to half. */
export function psfFwhm3(p: Vol): { x: number; y: number; z: number } {
  const cx = (p.w - 1) / 2, cy = (p.h - 1) / 2, cz = (p.d - 1) / 2;
  const fw = (n: number, at: (i: number) => number) => {
    const m = at((n - 1) / 2), half = m / 2, c = (n - 1) / 2; let l = NaN, r = NaN;
    for (let i = c; i > 0; i--) if (at(i - 1) <= half) { l = i - (at(i) - half) / (at(i) - at(i - 1)); break; }
    for (let i = c; i < n - 1; i++) if (at(i + 1) <= half) { r = i + (at(i) - half) / (at(i) - at(i + 1)); break; }
    return r - l;
  };
  return { x: fw(p.w, (i) => p.data[idx(p, i, cy, cz)]), y: fw(p.h, (i) => p.data[idx(p, cx, i, cz)]), z: fw(p.d, (i) => p.data[idx(p, cx, cy, i)]) };
}

// ---------- padded convolution ----------
const refl = (i: number, n: number) => { if (n === 1) return 0; const p = 2 * n - 2; i = ((i % p) + p) % p; return i < n ? i : p - i; };
export type Frame3 = { W: number; H: number; D: number; ox: number; oy: number; oz: number; w: number; h: number; d: number };
/** Power-of-two working size with a mirrored margin at least as wide as the PSF, so the FFT's wrap-around does not leak. */
export function frameFor3(w: number, h: number, d: number, psf: Vol): Frame3 {
  const W = nextPow2(w + psf.w), H = nextPow2(h + psf.h), D = nextPow2(d + psf.d);
  return { W, H, D, ox: Math.floor((W - w) / 2), oy: Math.floor((H - h) / 2), oz: Math.floor((D - d) / 2), w, h, d };
}
export const MAX_PADDED = 1 << 23;
/** The padded size and a rough time (seconds) for a run, so the page can warn before a slow one. Each Richardson-Lucy iteration is four 3-D FFTs; the one-step filters are two. */
export function costOf(w: number, h: number, d: number, psf: Vol, iterations: number, oneStep = false) {
  const f = frameFor3(w, h, d, psf), N = f.W * f.H * f.D, ffts = oneStep ? 4 : 4 * iterations + 2;
  return { frame: f, voxels: N, seconds: ffts * N * Math.log2(N) * 7e-9, tooBig: N > MAX_PADDED };
}
export function padVol(v: Vol, f: Frame3): Float64Array {
  const o = new Float64Array(f.W * f.H * f.D);
  for (let z = 0; z < f.D; z++) { const sz = refl(z - f.oz, f.d); for (let y = 0; y < f.H; y++) { const sy = refl(y - f.oy, f.h), so = (sz * f.h + sy) * f.w, oo = (z * f.H + y) * f.W; for (let x = 0; x < f.W; x++) o[oo + x] = v.data[so + refl(x - f.ox, f.w)]; } }
  return o;
}
export function cropVol(a: ArrayLike<number>, f: Frame3): Vol {
  const o = new Float32Array(f.w * f.h * f.d);
  for (let z = 0; z < f.d; z++) for (let y = 0; y < f.h; y++) { const so = ((z + f.oz) * f.H + y + f.oy) * f.W + f.ox, oo = (z * f.h + y) * f.w; for (let x = 0; x < f.w; x++) o[oo + x] = a[so + x]; }
  return { w: f.w, h: f.h, d: f.d, data: o };
}
export type Spec = { re: Float64Array; im: Float64Array };
/** FFT of the PSF with its centre moved to the origin. */
export function otf3(psf: Vol, f: Frame3): Spec {
  const N = f.W * f.H * f.D, re = new Float64Array(N), im = new Float64Array(N), Rx = (psf.w - 1) / 2, Ry = (psf.h - 1) / 2, Rz = (psf.d - 1) / 2;
  for (let z = 0; z < psf.d; z++) for (let y = 0; y < psf.h; y++) for (let x = 0; x < psf.w; x++) re[(((z - Rz + f.D) % f.D) * f.H + ((y - Ry + f.H) % f.H)) * f.W + ((x - Rx + f.W) % f.W)] += psf.data[(z * psf.h + y) * psf.w + x];
  fft3(re, im, f.W, f.H, f.D); return { re, im };
}
/** Multiplies the spectrum of (wre, wim) by H (or its conjugate) and transforms back: with wim = 0 on entry, wre ends as the circular (conj: correlation) convolution. */
function convInPlace(wre: Float64Array, wim: Float64Array, H: Spec, f: Frame3, conj: boolean) {
  fft3(wre, wim, f.W, f.H, f.D);
  for (let i = 0; i < wre.length; i++) { const hr = H.re[i], hi = conj ? -H.im[i] : H.im[i], r = wre[i] * hr - wim[i] * hi; wim[i] = wre[i] * hi + wim[i] * hr; wre[i] = r; }
  fft3(wre, wim, f.W, f.H, f.D, true);
}
export function convolve3(a: Float64Array, H: Spec, f: Frame3, conj = false): Float64Array {
  const re = Float64Array.from(a), im = new Float64Array(a.length); convInPlace(re, im, H, f, conj); return re;
}

// ---------- deconvolution ----------
export type Rl3Opts = { iterations: number; tv?: number; zScale?: number; onIter?: (k: number, current: Vol) => boolean | void; onStep?: (k: number, step: number, steps: number) => void };
/** The ratio xy pixel size / z step: how much a one-voxel difference along z counts, in physical units, in the total-variation and Tikhonov roughness terms. */
export const zScaleOf = (xy: number, z: number) => (xy > 0 && z > 0 ? xy / z : 1);
/** 3-D Richardson-Lucy: u <- u * (H^T (d / (H u))) / (1 - tv div(grad u / |grad u|)); starts from the data. `zScale` weights the z difference in the TV term (xy size / z step). Values stay non-negative. */
export function richardsonLucy3(v: Vol, psf: Vol, o: Rl3Opts): Vol {
  const f = frameFor3(v.w, v.h, v.d, psf), H = otf3(psf, f), d = padVol(v, f), eps = 1e-12, n = d.length, tv = o.tv ?? 0, s = o.zScale ?? 1;
  let dmax = 0; for (let i = 0; i < n; i++) if (d[i] > dmax) dmax = d[i]; dmax = dmax || 1; for (let i = 0; i < n; i++) d[i] = Math.max(d[i], 0);
  const u = new Float64Array(n), wre = new Float64Array(n), wim = new Float64Array(n);
  for (let i = 0; i < n; i++) u[i] = Math.max(d[i], 1e-6 * dmax);
  const px = tv > 0 ? new Float64Array(n) : null, py = tv > 0 ? new Float64Array(n) : null, pz = tv > 0 ? new Float64Array(n) : null;
  for (let k = 1; k <= o.iterations; k++) {
    wre.set(u); wim.fill(0); o.onStep?.(k, 1, 4); convInPlace(wre, wim, H, f, false);
    for (let i = 0; i < n; i++) wre[i] = d[i] / Math.max(wre[i], eps * dmax);
    wim.fill(0); o.onStep?.(k, 3, 4); convInPlace(wre, wim, H, f, true);
    if (px && py && pz) {
      const W = f.W, Hh = f.H, D = f.D;
      for (let z = 0; z < D; z++) for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) {
        const i = (z * Hh + y) * W + x, gx = u[(z * Hh + y) * W + ((x + 1) % W)] - u[i], gy = u[(z * Hh + ((y + 1) % Hh)) * W + x] - u[i], gz = s * (u[(((z + 1) % D) * Hh + y) * W + x] - u[i]), m = Math.sqrt(gx * gx + gy * gy + gz * gz) + 1e-9 * dmax;
        px[i] = gx / m; py[i] = gy / m; pz[i] = gz / m;
      }
      for (let z = 0; z < D; z++) for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) {
        const i = (z * Hh + y) * W + x, div = px[i] - px[(z * Hh + y) * W + ((x - 1 + W) % W)] + py[i] - py[(z * Hh + ((y - 1 + Hh) % Hh)) * W + x] + s * (pz[i] - pz[(((z - 1 + D) % D) * Hh + y) * W + x]);
        u[i] = (u[i] * wre[i]) / Math.max(0.2, 1 - tv * div);
      }
    } else for (let i = 0; i < n; i++) u[i] *= wre[i];
    if (o.onIter && o.onIter(k, cropVol(u, f)) === false) break;
  }
  return cropVol(u, f);
}
function filter3(v: Vol, psf: Vol, pen: (x: number, y: number, z: number, f: Frame3) => number, onStep?: (k: number, step: number, steps: number) => void): Vol {
  const f = frameFor3(v.w, v.h, v.d, psf), H = otf3(psf, f), re = padVol(v, f), im = new Float64Array(re.length); onStep?.(1, 1, 2); fft3(re, im, f.W, f.H, f.D);
  for (let z = 0; z < f.D; z++) for (let y = 0; y < f.H; y++) for (let x = 0; x < f.W; x++) {
    const i = (z * f.H + y) * f.W + x, hr = H.re[i], hi = H.im[i], den = hr * hr + hi * hi + pen(x, y, z, f), r = (re[i] * hr + im[i] * hi) / den;
    im[i] = (im[i] * hr - re[i] * hi) / den; re[i] = r;
  }
  onStep?.(1, 2, 2); fft3(re, im, f.W, f.H, f.D, true); return cropVol(re, f);
}
/** Wiener filter: F = conj(H) G / (|H|^2 + K); K is the noise-to-signal power ratio (a constant). */
export const wiener3 = (v: Vol, psf: Vol, K: number, onStep?: (k: number, step: number, steps: number) => void) => filter3(v, psf, () => K, onStep);
/** Tikhonov filter with a Laplacian penalty |L|^2 = (2cos(wx) - 2 + 2cos(wy) - 2 + zScale^2 (2cos(wz) - 2))^2: zScale = xy size / z step makes the roughness count in physical units. */
export const tikhonov3 = (v: Vol, psf: Vol, lambda: number, zScale = 1, onStep?: (k: number, step: number, steps: number) => void) =>
  filter3(v, psf, (x, y, z, f) => { const l = 2 * Math.cos((2 * Math.PI * x) / f.W) + 2 * Math.cos((2 * Math.PI * y) / f.H) - 4 + zScale * zScale * (2 * Math.cos((2 * Math.PI * z) / f.D) - 2); return lambda * l * l; }, onStep);
/** Blurs a stack with a PSF (mirrored edges), for making examples and tests. */
export function blur3(v: Vol, psf: Vol): Vol { const f = frameFor3(v.w, v.h, v.d, psf); return cropVol(convolve3(padVol(v, f), otf3(psf, f), f), f); }

// ---------- views ----------
/** Maximum-intensity projection along z (axis 'z'), y ('y') or x ('x'): size w x h, w x d or h x d (rows are z for the side views). */
export function mip(v: Vol, axis: 'x' | 'y' | 'z'): { w: number; h: number; data: Float32Array } {
  if (axis === 'z') { const o = new Float32Array(v.w * v.h).fill(-Infinity); for (let z = 0; z < v.d; z++) for (let i = 0; i < v.w * v.h; i++) { const t = v.data[z * v.w * v.h + i]; if (t > o[i]) o[i] = t; } return { w: v.w, h: v.h, data: o }; }
  if (axis === 'y') { const o = new Float32Array(v.w * v.d).fill(-Infinity); for (let z = 0; z < v.d; z++) for (let y = 0; y < v.h; y++) for (let x = 0; x < v.w; x++) { const t = v.data[idx(v, x, y, z)]; if (t > o[z * v.w + x]) o[z * v.w + x] = t; } return { w: v.w, h: v.d, data: o }; }
  const o = new Float32Array(v.h * v.d).fill(-Infinity); for (let z = 0; z < v.d; z++) for (let y = 0; y < v.h; y++) for (let x = 0; x < v.w; x++) { const t = v.data[idx(v, x, y, z)]; if (t > o[z * v.h + y]) o[z * v.h + y] = t; } return { w: v.h, h: v.d, data: o };
}
/** One plane: 'z' = the xy plane at index i (w x h), 'y' = the xz plane at row i (w x d), 'x' = the yz plane at column i (h x d). */
export function slice3(v: Vol, axis: 'x' | 'y' | 'z', i: number): { w: number; h: number; data: Float32Array } {
  if (axis === 'z') return { w: v.w, h: v.h, data: v.data.subarray(i * v.w * v.h, (i + 1) * v.w * v.h) };
  if (axis === 'y') { const o = new Float32Array(v.w * v.d); for (let z = 0; z < v.d; z++) for (let x = 0; x < v.w; x++) o[z * v.w + x] = v.data[idx(v, x, i, z)]; return { w: v.w, h: v.d, data: o }; }
  const o = new Float32Array(v.h * v.d); for (let z = 0; z < v.d; z++) for (let y = 0; y < v.h; y++) o[z * v.h + y] = v.data[idx(v, i, y, z)]; return { w: v.h, h: v.d, data: o };
}

// ---------- stacks from several images, TIFF export ----------
/** Joins single images (all the same size) into a stack, in the order given. */
export function stackFrom(planes: { w: number; h: number; data: Float32Array }[]): Vol {
  const { w, h } = planes[0]; for (let i = 0; i < planes.length; i++) if (planes[i].w !== w || planes[i].h !== h) throw new Error(`Image ${i + 1} is ${planes[i].w} × ${planes[i].h} but the first is ${w} × ${h}: all slices must be the same size.`);
  const o = new Float32Array(w * h * planes.length); planes.forEach((p, i) => o.set(p.data, i * w * h)); return { w, h, d: planes.length, data: o };
}
/** The z-stack inside an opened TIFF. ImageJ hyperstacks store planes with the channel changing fastest, then z, then time: index = c + C (z + Z t). A stack saved with only a "frames" count (no slices) is taken as z when there is one channel. */
export function pickZ(s: { w: number; h: number; planes: { data: Float32Array }[]; channels: number; slices: number; frames: number }, channel = 0, frame = 0): { vol: Vol; channels: number; frames: number; zSwapped: boolean } {
  let C = s.channels, Z = s.slices, T = s.frames, swapped = false;
  if (C * Z * T !== s.planes.length) { C = 1; Z = s.planes.length; T = 1; }
  if (C === 1 && Z === 1 && T > 1) { Z = T; T = 1; swapped = true; }
  const c = Math.min(Math.max(channel, 0), C - 1), t = Math.min(Math.max(frame, 0), T - 1), o = new Float32Array(s.w * s.h * Z);
  for (let z = 0; z < Z; z++) o.set(s.planes[c + C * (z + Z * t)].data, z * s.w * s.h);
  return { vol: { w: s.w, h: s.h, d: Z, data: o }, channels: C, frames: T, zSwapped: swapped };
}
/** Writes a stack as a multi-page little-endian TIFF with ImageJ-style info (slices, z spacing and pixel size in micrometres). bits 16 writes whole numbers 0..65535 (the caller scales), bits 32 writes float. */
export function writeStackTiff(v: Vol, bits: 16 | 32, pixelUm?: number, zUm?: number): Uint8Array {
  const n = v.d, bps = bits / 8, size = v.w * v.h * bps;
  const desc = new TextEncoder().encode(`ImageJ=1.53t\nimages=${n}\nslices=${n}\n${zUm && zUm > 0 ? `spacing=${zUm}\n` : ''}unit=micron\n\0`);
  const res = pixelUm && pixelUm > 0;
  const dataAt = 8, extraAt = dataAt + n * size, descAt = extraAt, resAt = descAt + desc.length + (desc.length & 1), ifdAt = resAt + (res ? 16 : 0);
  const entries = (page: number) => 10 + (page === 0 ? 1 + (res ? 2 : 0) : 0), ifdSize = (page: number) => 2 + entries(page) * 12 + 4;
  const starts: number[] = []; let at = ifdAt; for (let p = 0; p < n; p++) { starts.push(at); at += ifdSize(p); }
  const out = new Uint8Array(at), dv = new DataView(out.buffer); out[0] = 0x49; out[1] = 0x49; dv.setUint16(2, 42, true); dv.setUint32(4, starts[0], true);
  for (let p = 0; p < n; p++) for (let i = 0; i < v.w * v.h; i++) { const q = dataAt + p * size + i * bps, t = v.data[p * v.w * v.h + i]; if (bits === 16) dv.setUint16(q, Math.max(0, Math.min(65535, Math.round(t))), true); else dv.setFloat32(q, t, true); }
  out.set(desc, descAt);
  if (res) { const den = 1e6, num = Math.round(den / pixelUm!); dv.setUint32(resAt, num, true); dv.setUint32(resAt + 4, den, true); dv.setUint32(resAt + 8, num, true); dv.setUint32(resAt + 12, den, true); }
  for (let p = 0; p < n; p++) {
    let e = starts[p]; dv.setUint16(e, entries(p), true); e += 2;
    const put = (tag: number, type: number, count: number, val: number) => { dv.setUint16(e, tag, true); dv.setUint16(e + 2, type, true); dv.setUint32(e + 4, count, true); if (type === 3 && count === 1) dv.setUint16(e + 8, val, true); else dv.setUint32(e + 8, val, true); e += 12; };
    put(256, 4, 1, v.w); put(257, 4, 1, v.h); put(258, 3, 1, bits); put(262, 3, 1, 1);
    if (p === 0) put(270, 2, desc.length, descAt);
    put(273, 4, 1, dataAt + p * size); put(277, 3, 1, 1); put(278, 4, 1, v.h); put(279, 4, 1, size);
    if (p === 0 && res) { put(282, 5, 1, resAt); put(283, 5, 1, resAt + 8); }
    put(296, 3, 1, 1); put(339, 3, 1, bits === 16 ? 1 : 3);
    dv.setUint32(e, p + 1 < n ? starts[p + 1] : 0, true);
  }
  return out;
}

// ---------- synthetic example ----------
function rng(seed: number) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/** Point-like beads (a pair 4 slices apart in z, a pair 6 px apart in x) and a thin tilted fibre, blurred by an anisotropic Gaussian PSF with Poisson-like and read noise. Pixel 100 nm, z step 300 nm by default. */
export function exampleBeads3(o: { w?: number; h?: number; d?: number; sxy?: number; sz?: number; seed?: number; photons?: number; pixelNm?: number; zNm?: number } = {}) {
  const w = o.w ?? 64, h = o.h ?? 64, d = o.d ?? 24, sxy = o.sxy ?? 1.8, sz = o.sz ?? 1.5, R = rng(o.seed ?? 7), peak = o.photons ?? 300, truth = new Float32Array(w * h * d);
  const gauss = () => Math.sqrt(-2 * Math.log(1 - R())) * Math.cos(2 * Math.PI * R());
  const beads: [number, number, number, number][] = [[16, 16, 7, 1], [16, 16, 11, 0.9], [44, 14, 12, 1], [50, 14, 12, 0.8], [32, 32, 12, 1.2], [14, 48, 16, 1], [50, 50, 6, 0.8]];
  for (const [x, y, z, a] of beads) truth[(z * h + y) * w + x] += a * 50;
  for (let t = 0; t <= 1; t += 0.005) { const x = Math.round(20 + 30 * t), y = Math.round(40 + 6 * Math.sin(t * 6)), z = Math.round(4 + 14 * t); truth[(z * h + y) * w + x] += 3; }
  const psf = gaussianPsf3(sxy, sz), b = blur3({ w, h, d, data: truth }, psf), data = new Float32Array(truth.length), scale = peak / (50 * (1 / (Math.pow(2 * Math.PI, 1.5) * sxy * sxy * sz)));
  for (let i = 0; i < data.length; i++) { const lam = Math.max(0, b.data[i] * scale) + 8; data[i] = Math.max(0, lam + Math.sqrt(lam) * gauss() + 2 * gauss()); }
  return { w, h, d, truth: { w, h, d, data: truth } as Vol, data: { w, h, d, data } as Vol, psf, sxy, sz, pixelNm: o.pixelNm ?? 100, zNm: o.zNm ?? 300 };
}
