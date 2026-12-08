// Two-dimensional Fourier transform of a square greyscale picture, spectrum masks, JPEG-style 8x8 blocks and the
// aliasing and ringing facts that go with them (plain TypeScript, no DOM). Pixels are numbers 0 to 255 in row order.

export function rng(seed: number): () => number {
  let a = (seed >>> 0) || 1;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const isPow2 = (n: number) => n > 1 && (n & (n - 1)) === 0;

/** In-place radix-2 FFT of length n (a power of two). Forward uses e^(-i...); inverse uses e^(+i...) and does not scale. */
export function fft1(re: Float64Array, im: Float64Array, inverse = false) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) { let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = ((inverse ? 2 : -2) * Math.PI) / len, wr = Math.cos(ang), wi = Math.sin(ang), half = len >> 1;
    for (let i = 0; i < n; i += len) {
      let cr = 1, ci = 0;
      for (let k = 0; k < half; k++) {
        const a = i + k, b = a + half, xr = re[b] * cr - im[b] * ci, xi = re[b] * ci + im[b] * cr;
        re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi;
        const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t;
      }
    }
  }
}
/** In-place 2-D FFT of an N x N picture stored row by row. The inverse divides by N*N, so fft2 then inverse gives the picture back. */
export function fft2(re: Float64Array, im: Float64Array, N: number, inverse = false) {
  const rr = new Float64Array(N), ri = new Float64Array(N);
  for (let y = 0; y < N; y++) { const o = y * N; rr.set(re.subarray(o, o + N)); ri.set(im.subarray(o, o + N)); fft1(rr, ri, inverse); re.set(rr, o); im.set(ri, o); }
  for (let x = 0; x < N; x++) { for (let y = 0; y < N; y++) { rr[y] = re[y * N + x]; ri[y] = im[y * N + x]; } fft1(rr, ri, inverse); for (let y = 0; y < N; y++) { re[y * N + x] = rr[y]; im[y * N + x] = ri[y]; } }
  if (inverse) { const s = 1 / (N * N); for (let i = 0; i < re.length; i++) { re[i] *= s; im[i] *= s; } }
}
/** Swap quadrants so the zero frequency sits in the middle (and back: for even N it is its own inverse). */
export function fftshift<T extends Float64Array | Float32Array>(a: T, N: number): T {
  const out = new (a.constructor as any)(a.length) as T, h = N >> 1;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) out[((y + h) % N) * N + ((x + h) % N)] = a[y * N + x];
  return out;
}
export const magnitude = (re: Float64Array, im: Float64Array) => { const m = new Float64Array(re.length); for (let i = 0; i < m.length; i++) m[i] = Math.hypot(re[i], im[i]); return m; };
export const phase = (re: Float64Array, im: Float64Array) => { const m = new Float64Array(re.length); for (let i = 0; i < m.length; i++) m[i] = Math.atan2(im[i], re[i]); return m; };
/** Brightness 0..1 for showing a magnitude spectrum: log(1 + |F|) scaled so the largest is 1. */
export function logScale(mag: ArrayLike<number>): Float32Array {
  let mx = 0; for (let i = 0; i < mag.length; i++) if (mag[i] > mx) mx = mag[i];
  const out = new Float32Array(mag.length), d = Math.log1p(mx) || 1; for (let i = 0; i < mag.length; i++) out[i] = Math.log1p(mag[i]) / d; return out;
}

// ---------- pictures ----------
export type Preset = 'stripes' | 'grid' | 'circle' | 'checker' | 'photo' | 'photostripes' | 'text' | 'bars';
export const PRESETS: { id: Preset; name: string }[] = [
  { id: 'stripes', name: 'Stripes (16 cycles)' }, { id: 'grid', name: 'Grid' }, { id: 'circle', name: 'Circle' }, { id: 'checker', name: 'Checkerboard' },
  { id: 'text', name: 'Text' }, { id: 'photo', name: 'Photo-like noise (1/f)' }, { id: 'photostripes', name: 'Photo-like noise with stripes' }, { id: 'bars', name: 'Step edge (bars)' },
];
/** Random picture with a natural-photo spectrum (amplitude 1/f), built in the Fourier domain, scaled to 20..235. */
export function naturalNoise(N: number, seed: number): Float64Array {
  const u = rng(seed), re = new Float64Array(N * N), im = new Float64Array(N * N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const fx = x <= N / 2 ? x : x - N, fy = y <= N / 2 ? y : y - N, f = Math.hypot(fx, fy); if (f === 0) continue; const a = 1 / Math.pow(f, 1.15), ph = 2 * Math.PI * u(); re[y * N + x] = a * Math.cos(ph); im[y * N + x] = a * Math.sin(ph); }
  // make the spectrum Hermitian by transforming and keeping the real part (the real part of an inverse FFT has a Hermitian spectrum)
  fft2(re, im, N, true); return stretch(re, 20, 235);
}
export function stretch(a: ArrayLike<number>, lo: number, hi: number): Float64Array {
  let mn = Infinity, mx = -Infinity; for (let i = 0; i < a.length; i++) { if (a[i] < mn) mn = a[i]; if (a[i] > mx) mx = a[i]; }
  const out = new Float64Array(a.length), s = mx > mn ? (hi - lo) / (mx - mn) : 0; for (let i = 0; i < a.length; i++) out[i] = lo + (a[i] - mn) * s; return out;
}
export function makePreset(id: Preset, N: number, seed = 3): Float64Array {
  const img = new Float64Array(N * N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    let v = 0; const cx = (x + 0.5) / N, cy = (y + 0.5) / N;
    if (id === 'stripes') v = 128 + 100 * Math.sin(2 * Math.PI * 16 * cx);
    else if (id === 'grid') v = 128 + 55 * Math.sin(2 * Math.PI * 12 * cx) + 55 * Math.sin(2 * Math.PI * 12 * cy);
    else if (id === 'circle') { const r = Math.hypot(x + 0.5 - N / 2, y + 0.5 - N / 2); v = 20 + 215 * Math.min(1, Math.max(0, N / 4 - r + 0.5)); }
    else if (id === 'checker') v = (Math.floor(cx * 8) + Math.floor(cy * 8)) % 2 ? 235 : 20;
    else if (id === 'bars') v = x < N / 2 ? 20 : 235;
    else v = 128;
    img[y * N + x] = v;
  }
  if (id === 'photo' || id === 'photostripes') {
    const p = naturalNoise(N, seed);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let v = p[y * N + x]; if (id === 'photostripes') v += 28 * Math.sin(2 * Math.PI * 24 * ((x + 0.5) / N)); img[y * N + x] = v; }
    return clampImg(img);
  }
  return img;
}
export const clampImg = (a: Float64Array) => { for (let i = 0; i < a.length; i++) a[i] = a[i] < 0 ? 0 : a[i] > 255 ? 255 : a[i]; return a; };
export function psnr(a: ArrayLike<number>, b: ArrayLike<number>): number { let s = 0; for (let i = 0; i < a.length; i++) s += (a[i] - b[i]) ** 2; s /= a.length; return s === 0 ? Infinity : 10 * Math.log10((255 * 255) / s); }
export function correlation(a: ArrayLike<number>, b: ArrayLike<number>): number {
  const n = a.length; let ma = 0, mb = 0; for (let i = 0; i < n; i++) { ma += a[i]; mb += b[i]; } ma /= n; mb /= n; let c = 0, va = 0, vb = 0; for (let i = 0; i < n; i++) { c += (a[i] - ma) * (b[i] - mb); va += (a[i] - ma) ** 2; vb += (b[i] - mb) ** 2; }
  return va > 0 && vb > 0 ? c / Math.sqrt(va * vb) : 0;
}
/** Greyscale from RGBA pixel data, centre-cropped to a square and resampled (box average when shrinking) to size N. */
export function toSquareGrey(rgba: Uint8ClampedArray | Uint8Array, w: number, h: number, N: number): Float64Array {
  const s = Math.min(w, h), ox = Math.floor((w - s) / 2), oy = Math.floor((h - s) / 2), out = new Float64Array(N * N), k = s / N;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const x0 = ox + Math.floor(x * k), x1 = Math.max(x0 + 1, ox + Math.floor((x + 1) * k)), y0 = oy + Math.floor(y * k), y1 = Math.max(y0 + 1, oy + Math.floor((y + 1) * k)); let a = 0, c = 0;
    for (let yy = y0; yy < y1 && yy < h; yy++) for (let xx = x0; xx < x1 && xx < w; xx++) { const i = (yy * w + xx) * 4; a += 0.299 * rgba[i] + 0.587 * rgba[i + 1] + 0.114 * rgba[i + 2]; c++; }
    out[y * N + x] = c ? a / c : 0;
  }
  return out;
}

// ---------- changing the picture (to see the properties) ----------
/** Move the picture by (dx, dy) pixels, wrapping round the edges: exact, so the spectrum's size never changes. */
export function shiftPicture(a: Float64Array, N: number, dx: number, dy: number): Float64Array {
  const out = new Float64Array(a.length); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) out[((y + dy + N * 8) % N) * N + ((x + dx + N * 8) % N)] = a[y * N + x]; return out;
}
/** Turn a quarter turn about the top-left pixel (wrapping): exact, so the spectrum turns by exactly a quarter turn too. */
export function rotate90(a: Float64Array, N: number): Float64Array { const out = new Float64Array(a.length); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) out[x * N + ((N - y) % N)] = a[y * N + x]; return out; }
function bilinear(a: Float64Array, N: number, x: number, y: number, fill: number): number {
  if (x < 0 || y < 0 || x > N - 1 || y > N - 1) return fill; const x0 = Math.floor(x), y0 = Math.floor(y), x1 = Math.min(N - 1, x0 + 1), y1 = Math.min(N - 1, y0 + 1), fx = x - x0, fy = y - y0;
  return a[y0 * N + x0] * (1 - fx) * (1 - fy) + a[y0 * N + x1] * fx * (1 - fy) + a[y1 * N + x0] * (1 - fx) * fy + a[y1 * N + x1] * fx * fy;
}
/** Rotate by `deg` degrees about the centre and scale by `s` (s > 1 zooms in); outside the picture is mid-grey. */
export function rotateScale(a: Float64Array, N: number, deg: number, s: number): Float64Array {
  const out = new Float64Array(a.length), c = Math.cos((deg * Math.PI) / 180), sn = Math.sin((deg * Math.PI) / 180), m = (N - 1) / 2;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const dx = (x - m) / s, dy = (y - m) / s; out[y * N + x] = bilinear(a, N, m + c * dx + sn * dy, m - sn * dx + c * dy, 128); }
  return out;
}
/** Multiply by a 2-D Hann window, which fades the edges to the mean so the picture no longer looks like a tile with sharp seams. */
export function hannWindow(a: Float64Array, N: number): Float64Array {
  let mean = 0; for (let i = 0; i < a.length; i++) mean += a[i]; mean /= a.length; const out = new Float64Array(a.length);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const w = 0.5 * (1 - Math.cos((2 * Math.PI * (x + 0.5)) / N)) * 0.5 * (1 - Math.cos((2 * Math.PI * (y + 0.5)) / N)); out[y * N + x] = mean + (a[y * N + x] - mean) * w; }
  return out;
}

// ---------- masks on the (shifted) spectrum: mask[y*N + x] with the zero frequency at (N/2, N/2) ----------
const smooth = (t: number) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
/** Pass what is inside radius r (low-pass), outside it (high-pass) or between r1 and r2 (band). `soft` is the half-width of the fade in pixels; 0 is a brick wall. */
export function radialMask(N: number, kind: 'low' | 'high' | 'band', r1: number, r2: number, soft: number): Float32Array {
  const m = new Float32Array(N * N), c = N / 2;
  const edge = (r: number, r0: number) => (soft <= 0 ? (r <= r0 ? 1 : 0) : 1 - smooth((r - (r0 - soft)) / (2 * soft))); // 1 below r0
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const r = Math.hypot(x - c, y - c);
    m[y * N + x] = kind === 'low' ? edge(r, r1) : kind === 'high' ? 1 - edge(r, r1) : edge(r, r2) * (1 - edge(r, r1));
  }
  return m;
}
/** Set a disc of the mask to `value` (0 removes, 1 restores), and its mirror through the centre so the picture stays real. */
export function paintDisc(m: Float32Array, N: number, cx: number, cy: number, rad: number, value: number) {
  const disc = (px: number, py: number) => { const x0 = Math.max(0, Math.floor(px - rad)), x1 = Math.min(N - 1, Math.ceil(px + rad)), y0 = Math.max(0, Math.floor(py - rad)), y1 = Math.min(N - 1, Math.ceil(py + rad)); for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if ((x - px) ** 2 + (y - py) ** 2 <= rad * rad + 0.25) m[y * N + x] = value; };
  disc(cx, cy); disc(N - cx, N - cy);
}
/** Strongest spectral spikes away from the centre (one from each mirror pair), for removing stripes: positions in shifted coordinates. */
export function findPeaks(mag: Float64Array, N: number, count: number, minR = 3): { x: number; y: number; v: number }[] {
  const sh = fftshift(mag, N), c = N / 2, cand: { x: number; y: number; v: number }[] = [];
  for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) {
    if (Math.hypot(x - c, y - c) < minR) continue; if (y > c || (y === c && x > c)) continue; const v = sh[y * N + x]; let top = true;
    for (let dy = -1; dy <= 1 && top; dy++) for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && sh[(y + dy) * N + x + dx] > v) { top = false; break; }
    if (top) cand.push({ x, y, v });
  }
  cand.sort((a, b) => b.v - a.v); const out: typeof cand = [];
  for (const p of cand) { if (out.every((q) => Math.hypot(p.x - q.x, p.y - q.y) > 4)) out.push(p); if (out.length >= count) break; }
  return out;
}
/** Multiply the spectrum by a (shifted-coordinates) mask. */
export function applyMask(re: Float64Array, im: Float64Array, mask: Float32Array, N: number): [Float64Array, Float64Array] {
  const h = N >> 1, ore = new Float64Array(re.length), oim = new Float64Array(re.length);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const m = mask[((y + h) % N) * N + ((x + h) % N)], i = y * N + x; ore[i] = re[i] * m; oim[i] = im[i] * m; }
  return [ore, oim];
}
/** Take the magnitude of one spectrum and the phase of another. */
export function swapMagPhase(reMag: Float64Array, imMag: Float64Array, rePh: Float64Array, imPh: Float64Array): [Float64Array, Float64Array] {
  const re = new Float64Array(reMag.length), im = new Float64Array(reMag.length);
  for (let i = 0; i < re.length; i++) { const m = Math.hypot(reMag[i], imMag[i]), p = Math.atan2(imPh[i], rePh[i]); re[i] = m * Math.cos(p); im[i] = m * Math.sin(p); }
  return [re, im];
}
/** One pass: transform, mask, transform back. Returns the picture (real part). */
export function filterPicture(img: Float64Array, N: number, mask: Float32Array): { out: Float64Array; imagLeak: number } {
  const re = Float64Array.from(img), im = new Float64Array(img.length); fft2(re, im, N); const [mr, mi] = applyMask(re, im, mask, N); fft2(mr, mi, N, true);
  let leak = 0; for (let i = 0; i < mi.length; i++) leak = Math.max(leak, Math.abs(mi[i])); return { out: mr, imagLeak: leak };
}

// ---------- aliasing (moire) ----------
/** Frequency (cycles per picture) that k cycles across N pixels appear at after keeping every f-th pixel (N/f pixels left). */
export function aliasFrequency(k: number, N: number, f: number): number { const M = N / f; let a = ((k % M) + M) % M; if (a > M / 2) a = M - a; return a; }
export const nyquist = (N: number, f: number) => N / f / 2;
/** Keep every f-th pixel, no filtering. */
export function subsample(a: Float64Array, N: number, f: number): Float64Array { const M = Math.floor(N / f), out = new Float64Array(M * M); for (let y = 0; y < M; y++) for (let x = 0; x < M; x++) out[y * M + x] = a[y * f * N + x * f]; return out; }
/** Cut everything above the new Nyquist frequency (a brick-wall low-pass in the Fourier domain), then keep every f-th pixel. */
export function subsampleFiltered(a: Float64Array, N: number, f: number): Float64Array {
  const mask = radialMask(N, 'low', N / f / 2, 0, 0); // a disc; a square cut-off would be exact but the disc is simpler to show
  const sq = new Float32Array(N * N), c = N / 2, lim = N / f / 2; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) sq[y * N + x] = Math.abs(x - c) < lim && Math.abs(y - c) < lim ? 1 : 0; void mask;
  return subsample(filterPicture(a, N, sq).out, N, f);
}
/** Strongest frequency (cycles per picture, along x) of a square picture's mean row: used to read where stripes ended up. */
export function strongestStripe(a: Float64Array, N: number): number {
  const re = new Float64Array(N), im = new Float64Array(N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) re[x] += a[y * N + x] / N; fft1(re, im);
  let best = 1, bv = -1; for (let k = 1; k <= N / 2; k++) { const v = Math.hypot(re[k], im[k]); if (v > bv) { bv = v; best = k; } } return best;
}
/** Overshoot of a unit step (0 to 1) after keeping only the lowest `keep` harmonics of a square wave of M samples: the Gibbs phenomenon, about 0.0895. */
export function gibbsOvershoot(M = 1024, keep = 100): number {
  const re = new Float64Array(M), im = new Float64Array(M); for (let i = 0; i < M; i++) re[i] = i < M / 2 ? 1 : 0; fft1(re, im);
  for (let k = 0; k < M; k++) { const f = Math.min(k, M - k); if (f > keep) { re[k] = 0; im[k] = 0; } } fft1(re, im, true);
  let mx = -Infinity; for (let i = 0; i < M; i++) mx = Math.max(mx, re[i] / M); return mx - 1;
}

// ---------- JPEG-style 8x8 DCT ----------
const C8 = (() => { const m = new Float64Array(64); for (let u = 0; u < 8; u++) for (let x = 0; x < 8; x++) m[u * 8 + x] = (u === 0 ? Math.sqrt(1 / 8) : 0.5) * Math.cos(((2 * x + 1) * u * Math.PI) / 16); return m; })();
/** Orthonormal 2-D DCT-II of an 8x8 block (64 numbers, row by row): out = C B C^T. */
export function dct8(b: ArrayLike<number>): Float64Array {
  const t = new Float64Array(64), o = new Float64Array(64);
  for (let u = 0; u < 8; u++) for (let x = 0; x < 8; x++) { let s = 0; for (let k = 0; k < 8; k++) s += C8[u * 8 + k] * b[k * 8 + x]; t[u * 8 + x] = s; }
  for (let u = 0; u < 8; u++) for (let v = 0; v < 8; v++) { let s = 0; for (let k = 0; k < 8; k++) s += t[u * 8 + k] * C8[v * 8 + k]; o[u * 8 + v] = s; }
  return o;
}
export function idct8(c: ArrayLike<number>): Float64Array {
  const t = new Float64Array(64), o = new Float64Array(64);
  for (let y = 0; y < 8; y++) for (let v = 0; v < 8; v++) { let s = 0; for (let k = 0; k < 8; k++) s += C8[k * 8 + y] * c[k * 8 + v]; t[y * 8 + v] = s; }
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { let s = 0; for (let k = 0; k < 8; k++) s += t[y * 8 + k] * C8[k * 8 + x]; o[y * 8 + x] = s; }
  return o;
}
/** The standard JPEG luminance table (Annex K), row by row. */
export const JPEG_LUMA = [16, 11, 10, 16, 24, 40, 51, 61, 12, 12, 14, 19, 26, 58, 60, 55, 14, 13, 16, 24, 40, 57, 69, 56, 14, 17, 22, 29, 51, 87, 80, 62, 18, 22, 37, 56, 68, 109, 103, 77, 24, 35, 55, 64, 81, 104, 113, 92, 49, 64, 78, 87, 103, 121, 120, 101, 72, 92, 95, 98, 112, 100, 103, 99];
/** The quality scaling used by the Independent JPEG Group's library: quality 1..100 -> table. */
export function quantTable(q: number): number[] {
  q = Math.max(1, Math.min(100, Math.round(q))); const s = q < 50 ? 5000 / q : 200 - 2 * q;
  return JPEG_LUMA.map((t) => Math.max(1, Math.min(255, Math.floor((t * s + 50) / 100))));
}
export const ZIGZAG = (() => { const z: number[] = []; for (let s = 0; s < 15; s++) { const cells: number[] = []; for (let i = 0; i < 8; i++) { const j = s - i; if (j >= 0 && j < 8) cells.push(i * 8 + j); } if (s % 2 === 0) cells.reverse(); z.push(...cells); } return z; })();
/** Quantise a block of DCT coefficients and return the whole numbers (the part that is stored). */
export const quantise = (c: ArrayLike<number>, qt: number[]) => Array.from({ length: 64 }, (_, i) => Math.round(c[i] / qt[i]));
/** Compress and decompress a whole picture (size a multiple of 8) the JPEG way: shift by 128, DCT per block, divide by the table, round, undo. */
export function jpegRoundTrip(a: Float64Array, N: number, q: number): { out: Float64Array; nonzero: number; total: number; psnr: number } {
  const qt = quantTable(q), out = new Float64Array(a.length), blk = new Float64Array(64); let nz = 0, tot = 0;
  for (let by = 0; by < N; by += 8) for (let bx = 0; bx < N; bx += 8) {
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) blk[y * 8 + x] = a[(by + y) * N + bx + x] - 128;
    const qc = quantise(dct8(blk), qt); for (const v of qc) { tot++; if (v !== 0) nz++; }
    const r = idct8(qc.map((v, i) => v * qt[i])); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) out[(by + y) * N + bx + x] = Math.max(0, Math.min(255, r[y * 8 + x] + 128));
  }
  return { out, nonzero: nz, total: tot, psnr: psnr(a, out) };
}
