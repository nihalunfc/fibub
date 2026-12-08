// CT reconstruction maths (plain TypeScript, no DOM): parallel-beam Radon transform, filtered back projection,
// ART, SART, noise and quality measures. Images are square n x n, pixel size 1; the sinogram has one row per angle.
import { fft1, nextPow2 } from './image-deconvolution.ts';

export type Ellipse = { x: number; y: number; a: number; b: number; phi: number; v: number }; // y up, phi in degrees, v = added density
// The "modified Shepp-Logan" head phantom (Toft 1996 intensities) and two simpler phantoms, as ellipse lists on [-1, 1].
export const PHANTOMS: Record<string, Ellipse[]> = {
  shepp: [
    { x: 0, y: 0, a: 0.69, b: 0.92, phi: 0, v: 1 }, { x: 0, y: -0.0184, a: 0.6624, b: 0.874, phi: 0, v: -0.8 },
    { x: 0.22, y: 0, a: 0.11, b: 0.31, phi: -18, v: -0.2 }, { x: -0.22, y: 0, a: 0.16, b: 0.41, phi: 18, v: -0.2 },
    { x: 0, y: 0.35, a: 0.21, b: 0.25, phi: 0, v: 0.1 }, { x: 0, y: 0.1, a: 0.046, b: 0.046, phi: 0, v: 0.1 },
    { x: 0, y: -0.1, a: 0.046, b: 0.046, phi: 0, v: 0.1 }, { x: -0.08, y: -0.605, a: 0.046, b: 0.023, phi: 0, v: 0.1 },
    { x: 0, y: -0.606, a: 0.023, b: 0.023, phi: 0, v: 0.1 }, { x: 0.06, y: -0.605, a: 0.023, b: 0.046, phi: 0, v: 0.1 },
  ],
  dots: [
    { x: 0, y: 0, a: 0.8, b: 0.8, phi: 0, v: 0.4 }, { x: -0.35, y: 0.3, a: 0.25, b: 0.25, phi: 0, v: 0.6 }, { x: 0.4, y: 0.25, a: 0.12, b: 0.12, phi: 0, v: 0.5 },
    { x: 0.3, y: -0.4, a: 0.2, b: 0.1, phi: 30, v: 0.4 }, { x: -0.3, y: -0.4, a: 0.05, b: 0.05, phi: 0, v: 0.6 }, { x: -0.15, y: -0.55, a: 0.025, b: 0.025, phi: 0, v: 0.6 },
    { x: 0, y: 0.7, a: 0.03, b: 0.03, phi: 0, v: 0.6 }, { x: 0, y: -0.05, a: 0.08, b: 0.08, phi: 0, v: -0.3 },
  ],
  bars: [
    { x: 0, y: 0, a: 0.85, b: 0.85, phi: 0, v: 0.3 }, { x: -0.4, y: 0, a: 0.04, b: 0.5, phi: 0, v: 0.7 }, { x: -0.2, y: 0, a: 0.04, b: 0.5, phi: 0, v: 0.7 },
    { x: 0, y: 0, a: 0.04, b: 0.5, phi: 0, v: 0.7 }, { x: 0.2, y: 0, a: 0.04, b: 0.5, phi: 0, v: 0.7 }, { x: 0.4, y: 0, a: 0.04, b: 0.5, phi: 0, v: 0.7 },
  ],
};
/** Draws ellipses (3 x 3 samples per pixel) on an n x n grid. Row 0 is the top. */
export function rasterise(es: Ellipse[], n: number): Float32Array {
  const out = new Float32Array(n * n), S = 3, h = n / 2;
  for (const e of es) {
    const c = Math.cos(e.phi * Math.PI / 180), s = Math.sin(e.phi * Math.PI / 180);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      let cnt = 0;
      for (let q = 0; q < S; q++) for (let p = 0; p < S; p++) {
        const x = (i + (p + 0.5) / S - h) / h - e.x, y = -((j + (q + 0.5) / S - h) / h) - e.y, u = x * c + y * s, w = -x * s + y * c;
        if ((u / e.a) ** 2 + (w / e.b) ** 2 <= 1) cnt++;
      }
      out[j * n + i] += (e.v * cnt) / (S * S);
    }
  }
  return out;
}
/** Exact line integrals of the ellipses (pixel units) in the same orientation as `forward`: x right, y down. */
export function analyticSinogram(es: Ellipse[], n: number, angles: ArrayLike<number>, nd: number): Float32Array {
  const out = new Float32Array(angles.length * nd), h = n / 2;
  for (let k = 0; k < angles.length; k++) {
    const th = angles[k], ct = Math.cos(th), st = Math.sin(th);
    for (const e of es) {
      const cx = e.x * h, cy = -e.y * h, ph = (-e.phi * Math.PI) / 180, a = e.a * h, b = e.b * h;
      const a2 = a * a * Math.cos(th - ph) ** 2 + b * b * Math.sin(th - ph) ** 2, s0 = cx * ct + cy * st;
      for (let d = 0; d < nd; d++) { const t = d - (nd - 1) / 2 - s0; if (t * t < a2) out[k * nd + d] += (e.v * 2 * a * b * Math.sqrt(a2 - t * t)) / a2; }
    }
  }
  return out;
}
export const detectorSize = (n: number) => 2 * Math.ceil((n * Math.SQRT2) / 2) + 1;
export function makeAngles(count: number, rangeDeg: number, startDeg = 0) { return Float64Array.from({ length: count }, (_, k) => ((startDeg + (rangeDeg * k) / count) * Math.PI) / 180); }

/** Pixel-driven Radon transform: every pixel adds its value to the two nearest detector bins (linear weights). */
export function forward(img: Float32Array, n: number, angles: ArrayLike<number>, nd: number): Float32Array {
  const out = new Float32Array(angles.length * nd), c0 = (n - 1) / 2, d0 = (nd - 1) / 2;
  for (let k = 0; k < angles.length; k++) {
    const ct = Math.cos(angles[k]), st = Math.sin(angles[k]), o = k * nd;
    for (let j = 0; j < n; j++) { const y = j - c0;
      for (let i = 0; i < n; i++) { const v = img[j * n + i]; if (v === 0) continue; const u = (i - c0) * ct + y * st + d0, u0 = Math.floor(u), w = u - u0; out[o + u0] += v * (1 - w); out[o + u0 + 1] += v * w; } }
  }
  return out;
}
/** Exact transpose of `forward`: smears each projection back across the image, summed over angles, times `scale`. */
export function backproject(sino: Float32Array, n: number, angles: ArrayLike<number>, nd: number, scale = 1): Float32Array {
  const out = new Float32Array(n * n), c0 = (n - 1) / 2, d0 = (nd - 1) / 2;
  for (let k = 0; k < angles.length; k++) {
    const ct = Math.cos(angles[k]), st = Math.sin(angles[k]), o = k * nd;
    for (let j = 0; j < n; j++) { const y = j - c0;
      for (let i = 0; i < n; i++) { const u = (i - c0) * ct + y * st + d0, u0 = Math.floor(u), w = u - u0; out[j * n + i] += (1 - w) * sino[o + u0] + w * sino[o + u0 + 1]; } }
  }
  if (scale !== 1) for (let i = 0; i < out.length; i++) out[i] *= scale; return out;
}

export const FILTERS = ['ramp', 'shepp-logan', 'cosine', 'hamming', 'hann', 'none'] as const;
export type FilterName = (typeof FILTERS)[number];
/** Frequency response (length P) of the filter: the band-limited ramp of Kak and Slaney with an optional window. 'none' gives 1 (plain back projection). */
export function filterResponse(P: number, name: FilterName): Float64Array {
  const re = new Float64Array(P), im = new Float64Array(P);
  if (name === 'none') return re.fill(1);
  for (let k = 0; k < P; k++) { const m = k <= P / 2 ? k : P - k; re[k] = m === 0 ? 0.25 : m % 2 === 0 ? 0 : -1 / (Math.PI * Math.PI * m * m); }
  fft1(re, im, -1);
  const H = new Float64Array(P);
  for (let k = 0; k < P; k++) {
    const f = (k <= P / 2 ? k : P - k) / P; let w = 1;
    if (name === 'shepp-logan') w = f === 0 ? 1 : Math.sin(Math.PI * f) / (Math.PI * f); else if (name === 'cosine') w = Math.cos(Math.PI * f);
    else if (name === 'hamming') w = 0.54 + 0.46 * Math.cos(2 * Math.PI * f); else if (name === 'hann') w = 0.5 + 0.5 * Math.cos(2 * Math.PI * f);
    H[k] = re[k] * w;
  }
  return H;
}
export function filterSinogram(sino: Float32Array, na: number, nd: number, name: FilterName): Float32Array {
  const P = nextPow2(2 * nd), H = filterResponse(P, name), out = new Float32Array(sino.length), re = new Float64Array(P), im = new Float64Array(P);
  for (let k = 0; k < na; k++) {
    re.fill(0); im.fill(0); for (let d = 0; d < nd; d++) re[d] = sino[k * nd + d];
    fft1(re, im, -1); for (let i = 0; i < P; i++) { re[i] *= H[i]; im[i] *= H[i]; } fft1(re, im, 1);
    for (let d = 0; d < nd; d++) out[k * nd + d] = re[d] / P;
  }
  return out;
}
/** Filtered back projection. Each projection is weighted by the angular step in radians (pi / number of angles over 180 degrees; over 360 degrees the weight is halved because every ray is seen twice). */
export function fbp(sino: Float32Array, n: number, angles: ArrayLike<number>, nd: number, name: FilterName): Float32Array {
  const na = angles.length, step = Math.min(na > 1 ? Math.abs(angles[na - 1] - angles[0]) / (na - 1) : Math.PI, Math.PI / na);
  return backproject(filterSinogram(sino, na, nd, name), n, angles, nd, step);
}

/** An order that visits angles far apart from each other (helps ART and SART converge faster than sweeping in order). */
export function spreadOrder(na: number): number[] {
  if (na <= 2) return Array.from({ length: na }, (_, i) => i);
  let s = Math.max(1, Math.round(na * 0.618)); const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a); while (gcd(s, na) !== 1) s++;
  return Array.from({ length: na }, (_, k) => (k * s) % na);
}
/** One sweep over all angles. 'sart': each angle updates all its pixels at once (Andersen and Kak 1984). 'art': each ray updates in turn (Kaczmarz; Gordon, Bender and Herman 1970). */
export function sweep(x: Float32Array, sino: Float32Array, n: number, angles: ArrayLike<number>, nd: number, method: 'art' | 'sart', relax: number, nonneg: boolean, order = spreadOrder(angles.length)) {
  const c0 = (n - 1) / 2, d0 = (nd - 1) / 2, N = n * n, ub = new Int32Array(N), uw = new Float32Array(N);
  const pred = new Float64Array(nd), rows = new Float64Array(nd);
  for (const k of order) {
    const ct = Math.cos(angles[k]), st = Math.sin(angles[k]), o = k * nd;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const u = (i - c0) * ct + (j - c0) * st + d0, u0 = Math.floor(u); ub[j * n + i] = u0; uw[j * n + i] = u - u0; }
    if (method === 'sart') {
      pred.fill(0); rows.fill(0);
      for (let p = 0; p < N; p++) { const u0 = ub[p], w = uw[p]; pred[u0] += x[p] * (1 - w); pred[u0 + 1] += x[p] * w; rows[u0] += 1 - w; rows[u0 + 1] += w; }
      for (let b = 0; b < nd; b++) pred[b] = rows[b] > 1e-6 ? (sino[o + b] - pred[b]) / rows[b] : 0;
      for (let p = 0; p < N; p++) { const u0 = ub[p], w = uw[p]; let v = x[p] + relax * ((1 - w) * pred[u0] + w * pred[u0 + 1]); if (nonneg && v < 0) v = 0; x[p] = v; }
    } else {
      // rays one by one: bucket the pixels by detector bin
      const start = new Int32Array(nd + 2), idx = new Int32Array(2 * N), wt = new Float32Array(2 * N);
      for (let p = 0; p < N; p++) { start[ub[p] + 1]++; start[ub[p] + 2]++; }
      for (let b = 1; b < nd + 2; b++) start[b] += start[b - 1];
      const fill = start.slice(0, nd + 1);
      for (let p = 0; p < N; p++) { const u0 = ub[p], w = uw[p]; idx[fill[u0]] = p; wt[fill[u0]++] = 1 - w; idx[fill[u0 + 1]] = p; wt[fill[u0 + 1]++] = w; }
      for (let b = 0; b < nd; b++) {
        let ps = 0, nn = 0; for (let q = start[b]; q < start[b + 1]; q++) { ps += x[idx[q]] * wt[q]; nn += wt[q] * wt[q]; }
        if (nn < 1e-9) continue; const g = (relax * (sino[o + b] - ps)) / nn;
        for (let q = start[b]; q < start[b + 1]; q++) { let v = x[idx[q]] + g * wt[q]; if (nonneg && v < 0) v = 0; x[idx[q]] = v; }
      }
    }
  }
}

// ---------- noise ----------
export function rng(seed: number) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export function poisson(mean: number, r: () => number) {
  if (mean < 30) { const L = Math.exp(-mean); let k = 0, p = 1; do { k++; p *= r(); } while (p > L); return k - 1; }
  const u = Math.max(r(), 1e-12), v = r(); return Math.max(0, Math.round(mean + Math.sqrt(mean) * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)));
}
/** Poisson counting noise: I0 photons per ray with no object. The line integrals are scaled so the largest one attenuates by e^-3 (5 % gets through). Returns noisy line integrals in the original units. */
export function addNoise(sino: Float32Array, I0: number, seed = 1): Float32Array {
  let mx = 0; for (const v of sino) if (v > mx) mx = v; if (!(mx > 0) || !(I0 > 0)) return Float32Array.from(sino);
  const k = 3 / mx, r = rng(seed), out = new Float32Array(sino.length);
  for (let i = 0; i < sino.length; i++) { const c = poisson(I0 * Math.exp(-k * sino[i]), r); out[i] = -Math.log(Math.max(c, 1) / I0) / k; }
  return out;
}

// ---------- quality ----------
export function rmse(a: ArrayLike<number>, b: ArrayLike<number>) { let s = 0; for (let i = 0; i < a.length; i++) s += (a[i] - b[i]) ** 2; return Math.sqrt(s / a.length); }
export function psnr(truth: ArrayLike<number>, est: ArrayLike<number>) { let lo = Infinity, hi = -Infinity; for (let i = 0; i < truth.length; i++) { if (truth[i] < lo) lo = truth[i]; if (truth[i] > hi) hi = truth[i]; } const e = rmse(truth, est), r = hi - lo; return e > 0 && r > 0 ? 20 * Math.log10(r / e) : Infinity; }
/** Mean structural similarity (Wang et al. 2004) over 8 x 8 blocks stepped by 4, uniform weights, k1 = 0.01, k2 = 0.03, range from the truth. */
export function ssim(truth: Float32Array, est: Float32Array, n: number) {
  let lo = Infinity, hi = -Infinity; for (const v of truth) { if (v < lo) lo = v; if (v > hi) hi = v; } const L = hi - lo || 1, c1 = (0.01 * L) ** 2, c2 = (0.03 * L) ** 2; let tot = 0, cnt = 0;
  for (let y = 0; y + 8 <= n; y += 4) for (let x = 0; x + 8 <= n; x += 4) {
    let ma = 0, mb = 0; for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { ma += truth[(y + j) * n + x + i]; mb += est[(y + j) * n + x + i]; } ma /= 64; mb /= 64;
    let va = 0, vb = 0, cv = 0; for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const da = truth[(y + j) * n + x + i] - ma, db = est[(y + j) * n + x + i] - mb; va += da * da; vb += db * db; cv += da * db; }
    va /= 63; vb /= 63; cv /= 63; tot += ((2 * ma * mb + c1) * (2 * cv + c2)) / ((ma * ma + mb * mb + c1) * (va + vb + c2)); cnt++;
  }
  return cnt ? tot / cnt : NaN;
}
/** Fits a grey image of any size onto an n x n square (padding the short side with the edge average, area-averaging down) and scales to 0..1. */
export function fitSquare(data: ArrayLike<number>, w: number, h: number, n: number): Float32Array {
  const m = Math.max(w, h), out = new Float32Array(n * n); let lo = Infinity, hi = -Infinity; for (let i = 0; i < w * h; i++) { if (data[i] < lo) lo = data[i]; if (data[i] > hi) hi = data[i]; }
  const sc = hi > lo ? 1 / (hi - lo) : 0, ox = (m - w) / 2, oy = (m - h) / 2, f = m / n;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x0 = i * f - ox, x1 = (i + 1) * f - ox, y0 = j * f - oy, y1 = (j + 1) * f - oy; let s = 0, c = 0;
    for (let y = Math.max(0, Math.floor(y0)); y < Math.min(h, Math.ceil(y1)); y++) for (let x = Math.max(0, Math.floor(x0)); x < Math.min(w, Math.ceil(x1)); x++) { s += data[y * w + x]; c++; }
    out[j * n + i] = c ? (s / c - lo) * sc : 0;
  }
  return out;
}
