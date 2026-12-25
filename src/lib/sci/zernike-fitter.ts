// Zernike polynomials and wavefront analysis: Noll, OSA/ANSI and Fringe indexing with orthonormal (unit-RMS) scaling, least-squares fits
// to a wavefront or surface-height map on a circular or annular pupil (standard polynomials, or polynomials orthonormalised on the
// pupil's own samples by Gram-Schmidt), removal of piston, tilt and defocus, PV and RMS, Seidel coefficients from the low-order terms,
// synthetic maps, the PSF as the squared FFT of the pupil function, Strehl (exact and Marechal) and the MTF.
// Plain TypeScript with no DOM. Maths: Noll (1976) J. Opt. Soc. Am. 66, 207; ANSI Z80.28; Born and Wolf, Principles of Optics, section 9.2.

export type Indexing = 'noll' | 'osa' | 'fringe';
/** n is the radial order, m the signed azimuthal order: m > 0 gives cos(m theta), m < 0 gives sin(|m| theta) (the OSA/ANSI sign). */
export type NM = { n: number; m: number };

export const nollToNM = (j: number): NM => {
  const n = Math.floor((Math.sqrt(8 * j - 7) - 1) / 2), k = j - (n * (n + 1)) / 2 - 1;
  const ma = n % 2 === 0 ? 2 * Math.floor((k + 1) / 2) : 2 * Math.floor(k / 2) + 1;
  return { n, m: ma === 0 ? 0 : j % 2 === 0 ? ma : -ma };
};
export const nmToNoll = ({ n, m }: NM): number => {
  const ma = Math.abs(m); let j = (n * (n + 1)) / 2;
  const k = n % 2 === 0 ? (ma === 0 ? 0 : 2 * (ma / 2) - 1) : ma - 1; // first of the pair
  j += k + 1;
  if (ma === 0) return j;
  // within a pair the even j is cos (m > 0) and the odd j is sin (m < 0)
  const wantEven = m > 0;
  return j % 2 === 0 === wantEven ? j : j + 1;
};
export const osaToNM = (j: number): NM => { const n = Math.ceil((Math.sqrt(8 * j + 9) - 3) / 2 - 1e-9); return { n, m: 2 * j - n * (n + 2) }; };
export const nmToOsa = ({ n, m }: NM) => (n * (n + 2) + m) / 2;
export const nmToFringe = ({ n, m }: NM) => (1 + (n + Math.abs(m)) / 2) ** 2 - 2 * Math.abs(m) + (m < 0 ? 1 : 0);
export function fringeToNM(j: number): NM {
  for (let n = 0; n <= 20; n++) for (let m = -n; m <= n; m += 2) if (nmToFringe({ n, m }) === j) return { n, m };
  throw new Error('Fringe index too large.');
}
export const indexToNM = (j: number, ix: Indexing): NM => (ix === 'noll' ? nollToNM(j) : ix === 'osa' ? osaToNM(j) : fringeToNM(j));
export const nmToIndex = (t: NM, ix: Indexing) => (ix === 'noll' ? nmToNoll(t) : ix === 'osa' ? nmToOsa(t) : nmToFringe(t));
/** First index of each scheme: Noll and Fringe count from 1, OSA from 0. */
export const firstIndex = (ix: Indexing) => (ix === 'osa' ? 0 : 1);

const fact = (n: number) => { let f = 1; for (let i = 2; i <= n; i++) f *= i; return f; };
const RC: Map<string, number[]> = new Map();
function radialCoef(n: number, ma: number): number[] {
  const key = n + ',' + ma; let c = RC.get(key); if (c) return c;
  c = []; for (let s = 0; s <= (n - ma) / 2; s++) c.push(((s % 2 ? -1 : 1) * fact(n - s)) / (fact(s) * fact((n + ma) / 2 - s) * fact((n - ma) / 2 - s)));
  RC.set(key, c); return c;
}
/** Radial polynomial R_n^|m|(rho), equal to 1 at the edge. */
export function radial(n: number, m: number, rho: number): number {
  const ma = Math.abs(m); if ((n - ma) % 2 || ma > n) return 0;
  const c = radialCoef(n, ma); let u = 0;
  for (let s = 0; s < c.length; s++) u += c[s] * Math.pow(rho, n - 2 * s);
  return u;
}
/** Normalisation: orthonormal over the unit disc when the mean of Z_i Z_j over the disc is delta_ij. */
export const norm = ({ n, m }: NM) => Math.sqrt(m === 0 ? n + 1 : 2 * (n + 1));
/** Z_n^m(rho, theta), orthonormal over the unit disc (mean square 1). */
export function zernike(t: NM, rho: number, theta: number): number {
  const a = Math.abs(t.m), R = radial(t.n, t.m, rho) * norm(t);
  return t.m === 0 ? R : t.m > 0 ? R * Math.cos(a * theta) : R * Math.sin(a * theta);
}
/** Values of Noll terms 1..K at one point. */
export function nollRow(K: number, rho: number, theta: number): number[] { const r: number[] = new Array(K); for (let j = 1; j <= K; j++) r[j - 1] = zernike(nollToNM(j), rho, theta); return r; }

export const TERM_NAMES: Record<string, string> = {
  '0,0': 'Piston', '1,1': 'Tilt (x)', '1,-1': 'Tilt (y)', '2,0': 'Defocus', '2,2': 'Astigmatism 0° / 90°', '2,-2': 'Astigmatism 45°',
  '3,1': 'Coma (x)', '3,-1': 'Coma (y)', '3,3': 'Trefoil (x)', '3,-3': 'Trefoil (y)', '4,0': 'Primary spherical', '4,2': 'Secondary astigmatism 0°', '4,-2': 'Secondary astigmatism 45°',
  '4,4': 'Tetrafoil 0°', '4,-4': 'Tetrafoil 45°', '5,1': 'Secondary coma (x)', '5,-1': 'Secondary coma (y)', '5,3': 'Secondary trefoil (x)', '5,-3': 'Secondary trefoil (y)', '5,5': 'Pentafoil (x)', '5,-5': 'Pentafoil (y)', '6,0': 'Secondary spherical',
};
export const termName = (t: NM) => TERM_NAMES[t.n + ',' + t.m] ?? `Order ${t.n}, m = ${t.m}`;

/** Number of Noll terms up to and including radial order nmax. */
export const termsToOrder = (nmax: number) => ((nmax + 1) * (nmax + 2)) / 2;

// ---------- pupil data ----------
export type Samples = { x: number[]; y: number[]; w: number[] };
export type Pupil = { cx: number; cy: number; R: number; eps: number };

/** Read a pasted grid (rows are y, columns x; blank, nan or non-numbers are outside the pupil) into x, y, w samples with x, y in the same
 * unit as the grid spacing (pixels unless dx is given). */
export function parseGrid(text: string, dx = 1): { s: Samples; rows: number; cols: number } | string {
  const lines = text.replace(/\r/g, '').split('\n').map((l) => l.trim()).filter((l) => l && !/^[#%]/.test(l));
  if (lines.length < 5) return 'A grid needs at least 5 rows of numbers.';
  const rows = lines.map((l) => l.split(/[\s,;\t]+/).filter((t) => t !== ''));
  const cols = Math.max(...rows.map((r) => r.length));
  if (cols < 5) return 'A grid needs at least 5 columns. For x, y, z triples choose "Scattered points".';
  const x: number[] = [], y: number[] = [], w: number[] = []; let bad = 0;
  rows.forEach((r, i) => r.forEach((t, j) => { const v = Number(t); if (t === '' || !Number.isFinite(v) || /^nan$/i.test(t)) { if (!/^(nan|\.|-|na|null|)$/i.test(t) && !Number.isFinite(v)) bad++; return; } x.push(j * dx); y.push((rows.length - 1 - i) * dx); w.push(v); }));
  if (bad > 0.3 * rows.length * cols) return 'Most cells are not numbers. Use a plain grid of numbers; leave cells outside the pupil blank or write nan.';
  if (w.length < 30) return 'Fewer than 30 valid points were found.';
  return { s: { x, y, w }, rows: rows.length, cols };
}
export function parseScatter(text: string): { s: Samples } | string {
  const x: number[] = [], y: number[] = [], w: number[] = [];
  for (const l of text.replace(/\r/g, '').split('\n')) {
    const t = l.trim(); if (!t || /^[#%]/.test(t)) continue;
    const p = t.split(/[\s,;\t]+/).map(Number);
    if (p.length < 3 || p.slice(0, 3).some((v) => !Number.isFinite(v))) { if (x.length === 0) continue; return `Cannot read the line "${t.slice(0, 40)}". Use three numbers per line: x, y, height.`; }
    x.push(p[0]); y.push(p[1]); w.push(p[2]);
  }
  if (w.length < 30) return 'Need at least 30 points (x, y, height).';
  return { s: { x, y, w } };
}
/** The smallest circle around the valid points that is centred on the middle of their bounding box (the usual pupil for a masked map). */
export function autoPupil(s: Samples, eps = 0): Pupil {
  const x0 = Math.min(...s.x), x1 = Math.max(...s.x), y0 = Math.min(...s.y), y1 = Math.max(...s.y);
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  let R = 0; for (let i = 0; i < s.x.length; i++) R = Math.max(R, Math.hypot(s.x[i] - cx, s.y[i] - cy));
  return { cx, cy, R, eps };
}
/** Polar coordinates on the unit disc of the samples inside the pupil (and outside the central obscuration eps). */
export function toPolar(s: Samples, p: Pupil): { rho: number[]; theta: number[]; w: number[]; idx: number[] } {
  const rho: number[] = [], theta: number[] = [], w: number[] = [], idx: number[] = [];
  for (let i = 0; i < s.x.length; i++) {
    const X = (s.x[i] - p.cx) / p.R, Y = (s.y[i] - p.cy) / p.R, r = Math.hypot(X, Y);
    if (r > 1 + 1e-9 || r < p.eps - 1e-9) continue;
    rho.push(Math.min(1, r)); theta.push(Math.atan2(Y, X)); w.push(s.w[i]); idx.push(i);
  }
  return { rho, theta, w, idx };
}

// ---------- the fit ----------
export type Fit = {
  K: number; N: number;
  /** Coefficients of the standard (unit-disc) Noll terms 1..K that reproduce the fitted surface. */
  c: number[];
  /** Coefficients on the orthonormal-on-the-pupil basis (equal to c on a full circle with many samples). */
  cp: number[];
  /** Upper-triangular matrix S (K x K): column j holds the standard-term coefficients of pupil-basis function j. */
  S: number[][];
  /** Residual of each sample, RMS of the residual, condition warning. */
  res: number[]; rmsRes: number; rank: number;
};
/** Least squares of w on the first K standard Noll terms by modified Gram-Schmidt (twice), which also yields the pupil-orthonormal basis. */
export function fit(rho: number[], theta: number[], w: number[], K: number): Fit | string {
  const N = rho.length;
  if (N < K + 5) return `Only ${N} points are inside the pupil, too few for ${K} terms. Use fewer terms.`;
  const cols: Float64Array[] = []; for (let j = 0; j < K; j++) cols.push(new Float64Array(N));
  for (let i = 0; i < N; i++) { const r = nollRow(K, rho[i], theta[i]); for (let j = 0; j < K; j++) cols[j][i] = r[j]; }
  const Q: Float64Array[] = [], Rm: number[][] = Array.from({ length: K }, () => new Array(K).fill(0));
  for (let j = 0; j < K; j++) {
    const v = Float64Array.from(cols[j]);
    for (let pass = 0; pass < 2; pass++) for (let i = 0; i < j; i++) { let d = 0; const q = Q[i]; for (let t = 0; t < N; t++) d += q[t] * v[t]; Rm[i][j] += d; for (let t = 0; t < N; t++) v[t] -= d * q[t]; }
    let nn = 0; for (let t = 0; t < N; t++) nn += v[t] * v[t]; nn = Math.sqrt(nn);
    if (!(nn > 1e-9 * Math.sqrt(N))) return `The pupil samples cannot separate term ${j + 1} from the earlier terms (the pupil is too thin or too lopsided for ${K} terms). Use fewer terms.`;
    Rm[j][j] = nn; for (let t = 0; t < N; t++) v[t] /= nn; Q.push(v);
  }
  const beta = Q.map((q) => { let d = 0; for (let t = 0; t < N; t++) d += q[t] * w[t]; return d; });
  // R^-1 (upper triangular)
  const Ri: number[][] = Array.from({ length: K }, () => new Array(K).fill(0));
  for (let j = 0; j < K; j++) { Ri[j][j] = 1 / Rm[j][j]; for (let i = j - 1; i >= 0; i--) { let s = 0; for (let k = i + 1; k <= j; k++) s += Rm[i][k] * Ri[k][j]; Ri[i][j] = -s / Rm[i][i]; } }
  const c = new Array(K).fill(0); for (let i = 0; i < K; i++) for (let j = i; j < K; j++) c[i] += Ri[i][j] * beta[j];
  const sq = Math.sqrt(N), S = Ri.map((row) => row.map((v) => v * sq)), cp = beta.map((b) => b / sq);
  const res = new Array(N); let ss = 0;
  for (let t = 0; t < N; t++) { let m = 0; for (let j = 0; j < K; j++) m += c[j] * cols[j][t]; res[t] = w[t] - m; ss += res[t] * res[t]; }
  return { K, N, c, cp, S, res, rmsRes: Math.sqrt(ss / N), rank: K };
}

/** Value of a standard-Noll coefficient vector at (rho, theta). */
export function evalSum(c: number[], rho: number, theta: number): number { let v = 0; for (let j = 0; j < c.length; j++) if (c[j] !== 0) v += c[j] * zernike(nollToNM(j + 1), rho, theta); return v; }

/** Standard-term coefficients to subtract so that piston, tilt and/or defocus are removed, in the chosen basis. */
export function removal(f: Fit, opts: { piston: boolean; tilt: boolean; defocus: boolean }, basis: 'standard' | 'pupil'): number[] {
  const J = [opts.piston ? 1 : 0, opts.tilt ? 2 : 0, opts.tilt ? 3 : 0, opts.defocus ? 4 : 0].filter((v) => v > 0);
  const out = new Array(f.K).fill(0);
  if (basis === 'standard') { for (const j of J) if (j <= f.K) out[j - 1] = f.c[j - 1]; return out; }
  for (const j of J) { if (j > f.K) continue; for (let i = 0; i < f.K; i++) out[i] += f.S[i][j - 1] * f.cp[j - 1]; }
  return out;
}

export type Stats = { n: number; mean: number; rms: number; pv: number; min: number; max: number };
export function stats(v: number[], subtractMean = false): Stats {
  const n = v.length; let m = 0; for (const a of v) m += a; m /= n;
  const sh = subtractMean ? m : 0; let ss = 0, lo = Infinity, hi = -Infinity;
  for (const a of v) { const d = a - sh; ss += d * d; if (d < lo) lo = d; if (d > hi) hi = d; }
  return { n, mean: m, rms: Math.sqrt(ss / n), pv: hi - lo, min: lo, max: hi };
}
/** RMS of the wavefront deviation from its mean, from orthonormal coefficients: sqrt(sum of squares of terms 2..K). */
export const rmsFromCoefficients = (c: number[], skip = 1) => Math.sqrt(c.slice(skip).reduce((a, b) => a + b * b, 0));

// ---------- Seidel ----------
export type Seidel = { W040: number; W131: number; coma_angle: number; W222: number; astig_angle: number; W020: number; W111: number; tilt_angle: number; W020_flat: number };
/** Seidel (primary) wave-aberration coefficients, in the unit of c, from standard Noll coefficients c[0..]:
 * W = W040 rho^4 + W131 rho^3 cos(theta - a) + W222 rho^2 cos^2(theta - b) + W020 rho^2 + W111 rho cos(theta - t) + piston.
 * W222 is the full difference between the two focal lines (the cos^2 form), and W020 the defocus left after writing the astigmatism in that form. */
export function seidel(c: number[]): Seidel {
  const g = (j: number) => c[j - 1] ?? 0;
  // term numbers (Noll): 2 tilt x, 3 tilt y, 4 defocus, 5 astig 45 (sin 2t), 6 astig 0 (cos 2t), 7 coma y (sin t), 8 coma x (cos t), 11 spherical
  const W040 = 6 * Math.sqrt(5) * g(11);
  const cx = 3 * Math.sqrt(8) * g(8), cy = 3 * Math.sqrt(8) * g(7), W131 = Math.hypot(cx, cy);
  const ac = Math.sqrt(6) * g(6), as = Math.sqrt(6) * g(5), A = Math.hypot(ac, as); // astig = A rho^2 cos(2(theta - b))
  const W222 = 2 * A;
  const W020 = 2 * Math.sqrt(3) * g(4) - 6 * Math.sqrt(5) * g(11) - A; // coefficient of rho^2 after A rho^2 cos 2(.) = W222/2 (2cos^2 - 1) -> W222 cos^2 - W222/2
  const tx = 2 * g(2) - 2 * Math.sqrt(8) * g(8), ty = 2 * g(3) - 2 * Math.sqrt(8) * g(7);
  return { W040, W131, coma_angle: (Math.atan2(cy, cx) * 180) / Math.PI, W222, astig_angle: (Math.atan2(as, ac) * 90) / Math.PI, W020, W111: Math.hypot(tx, ty), tilt_angle: (Math.atan2(ty, tx) * 180) / Math.PI, W020_flat: 2 * Math.sqrt(3) * g(4) - 6 * Math.sqrt(5) * g(11) };
}

// ---------- synthetic maps ----------
export function parseCoefficients(text: string, ix: Indexing): { j: number; v: number }[] | string {
  const out: { j: number; v: number }[] = [];
  for (const part of text.split(/[\n,;]+/)) {
    const t = part.trim(); if (!t) continue;
    const m = t.match(/^(?:z|c)?\s*(\d+)\s*[:=\s]\s*([-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?)$/i);
    if (!m) return `Cannot read "${t}". Write the term number and its value, like "Z4 = 0.1, Z7 = -0.05".`;
    const j = Number(m[1]); if (j < firstIndex(ix) || j > 120) return `Term ${j} is outside the range for this indexing.`;
    out.push({ j, v: Number(m[2]) });
  }
  return out;
}
export function synthMap(n: number, eps: number, terms: { j: number; v: number }[], ix: Indexing, noise: number, seed = 1, dx = 1): { text: string; truth: number[] } {
  let s = seed >>> 0; const rnd = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
  const gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-12)) * Math.cos(2 * Math.PI * rnd());
  const Knoll = 120, truth = new Array(Knoll).fill(0);
  for (const t of terms) { const j = nmToNoll(indexToNM(t.j, ix)); if (j <= Knoll) truth[j - 1] += t.v; }
  const R = (n - 1) / 2, rows: string[] = [];
  for (let iy = 0; iy < n; iy++) {
    const row: string[] = [];
    for (let ix2 = 0; ix2 < n; ix2++) {
      const X = (ix2 - R) / R, Y = (R - iy) / R, r = Math.hypot(X, Y);
      if (r > 1 || r < eps) { row.push('nan'); continue; }
      const th = Math.atan2(Y, X); let v = 0;
      for (const t of terms) v += t.v * zernike(indexToNM(t.j, ix), r, th);
      row.push(String(+(v + noise * gauss()).toPrecision(6)));
    }
    rows.push(row.join(' '));
  }
  void dx; return { text: rows.join('\n'), truth };
}

// ---------- FFT, PSF, Strehl, MTF ----------
function fft1(re: Float64Array, im: Float64Array, inv: boolean) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) { let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = ((inv ? 2 : -2) * Math.PI) / len, wr = Math.cos(ang), wi = Math.sin(ang);
    for (let i = 0; i < n; i += len) { let cr = 1, ci = 0; for (let k = 0; k < len / 2; k++) {
      const a = i + k, b = a + len / 2, tr = re[b] * cr - im[b] * ci, ti = re[b] * ci + im[b] * cr;
      re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti; const nr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = nr; } }
  }
  if (inv) for (let i = 0; i < n; i++) { re[i] /= n; im[i] /= n; }
}
/** In-place 2D FFT of an n x n array stored row by row. */
export function fft2(re: Float64Array, im: Float64Array, n: number, inv = false) {
  const rr = new Float64Array(n), ri = new Float64Array(n);
  for (let y = 0; y < n; y++) { rr.set(re.subarray(y * n, y * n + n)); ri.set(im.subarray(y * n, y * n + n)); fft1(rr, ri, inv); re.set(rr, y * n); im.set(ri, y * n); }
  for (let x = 0; x < n; x++) { for (let y = 0; y < n; y++) { rr[y] = re[y * n + x]; ri[y] = im[y * n + x]; } fft1(rr, ri, inv); for (let y = 0; y < n; y++) { re[y * n + x] = rr[y]; im[y * n + x] = ri[y]; } }
}

export type Optics = {
  N: number; D: number;
  /** PSF normalised to 1 at the peak of the aberration-free pattern, fftshifted so the origin is at (N/2, N/2). */
  psf: Float64Array;
  strehl: number; central: number;
  /** MTF slices along x and y at normalised frequency s = k / D, k = 0..D, and the aberration-free MTF slice. */
  s: number[]; mtfx: number[]; mtfy: number[]; mtf0: number[];
  ee: { r: number[]; e: number[] };
};
/** PSF, Strehl and MTF of a pupil with uniform amplitude over eps <= rho <= 1 and phase 2 pi W (W in waves, given as a function of rho and theta). */
export function opticsOf(W: (rho: number, theta: number) => number, eps: number, D = 128, N = 512): Optics {
  const re = new Float64Array(N * N), im = new Float64Array(N * N), re0 = new Float64Array(N * N), im0 = new Float64Array(N * N);
  const c0 = (D - 1) / 2; let area = 0;
  for (let iy = 0; iy < D; iy++) for (let ix = 0; ix < D; ix++) {
    const X = (ix - c0) / (D / 2), Y = (iy - c0) / (D / 2), r = Math.hypot(X, Y);
    if (r > 1 || r < eps) continue;
    const ph = 2 * Math.PI * W(r, Math.atan2(Y, X)), k = iy * N + ix;
    re[k] = Math.cos(ph); im[k] = Math.sin(ph); re0[k] = 1; area++;
  }
  const power = (R: Float64Array, I: Float64Array) => { fft2(R, I, N); const p = new Float64Array(N * N); for (let k = 0; k < N * N; k++) p[k] = R[k] * R[k] + I[k] * I[k]; return p; };
  const p = power(re, im), p0 = power(re0, im0), peak0 = area * area;
  const central = p[0] / peak0; let mx = 0; for (let k = 0; k < N * N; k++) if (p[k] > mx) mx = p[k];
  // OTF = FFT of the PSF (normalised); the PSF is real and the OTF is read along the axes
  const mtf = (pp: Float64Array) => { const R = Float64Array.from(pp), I = new Float64Array(N * N); fft2(R, I, N); const dc = Math.hypot(R[0], I[0]); const ax: number[] = [], ay: number[] = []; for (let k = 0; k <= D; k++) { ax.push(Math.hypot(R[k], I[k]) / dc); ay.push(Math.hypot(R[k * N], I[k * N]) / dc); } return { ax, ay }; };
  const a = mtf(p), a0 = mtf(p0);
  // shifted PSF
  const sh = new Float64Array(N * N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) sh[((y + N / 2) % N) * N + ((x + N / 2) % N)] = p[y * N + x] / peak0;
  // encircled energy about the peak, in units of lambda/D (pixel = D/N of lambda/Dia... one pixel is D/N lambda/Dia)
  let px = 0, py = 0, best = -1; for (let k = 0; k < N * N; k++) if (sh[k] > best) { best = sh[k]; py = Math.floor(k / N); px = k % N; }
  let tot = 0; for (let k = 0; k < N * N; k++) tot += sh[k];
  const nb = 120, bins = new Float64Array(nb + 1), pix = D / N; // radius step of 0.1 lambda/D
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const r = Math.hypot(x - px, y - py) * pix, b = Math.min(nb, Math.floor(r / 0.1)); bins[b] += sh[y * N + x]; }
  const er: number[] = [], ee: number[] = []; let cum = 0;
  for (let b = 0; b < nb; b++) { cum += bins[b]; er.push((b + 1) * 0.1); ee.push(cum / tot); }
  return { N, D, psf: sh, strehl: mx / peak0, central, s: Array.from({ length: D + 1 }, (_, k) => k / D), mtfx: a.ax, mtfy: a.ay, mtf0: a0.ax, ee: { r: er, e: ee } };
}
/** Marechal's approximation to the Strehl ratio from the RMS wavefront error (in waves). */
export const marechal = (rmsWaves: number) => Math.exp(-((2 * Math.PI * rmsWaves) ** 2));
/** Diffraction-limited MTF of a circular aperture at s = frequency / cutoff. */
export const mtfCircular = (s: number) => (s >= 1 ? 0 : (2 / Math.PI) * (Math.acos(s) - s * Math.sqrt(1 - s * s)));
