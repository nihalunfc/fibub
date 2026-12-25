// Compressed sensing (no DOM): random measurement matrices, minimum-L2 least squares, basis pursuit (ADMM), LASSO (FISTA), OMP, phase transitions, 2D Lp balls, Haar images.
export function mulberry32(seed: number) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const gauss = (r: () => number) => Math.sqrt(-2 * Math.log(Math.max(r(), 1e-12))) * Math.cos(2 * Math.PI * r());
export type Mat = { rows: number; cols: number; a: Float64Array };
export const mat = (rows: number, cols: number): Mat => ({ rows, cols, a: new Float64Array(rows * cols) });
export const norm = (v: ArrayLike<number>) => { let s = 0; for (let i = 0; i < v.length; i++) s += v[i] * v[i]; return Math.sqrt(s); };
export function mulV(M: Mat, x: ArrayLike<number>, out = new Float64Array(M.rows)) { const { rows, cols, a } = M; for (let i = 0; i < rows; i++) { let s = 0; const o = i * cols; for (let j = 0; j < cols; j++) s += a[o + j] * x[j]; out[i] = s; } return out; }
export function mulTV(M: Mat, y: ArrayLike<number>, out = new Float64Array(M.cols)) { const { rows, cols, a } = M; out.fill(0); for (let i = 0; i < rows; i++) { const yi = y[i], o = i * cols; if (yi !== 0) for (let j = 0; j < cols; j++) out[j] += a[o + j] * yi; } return out; }
export function mulMM(A: Mat, B: Mat): Mat { const C = mat(A.rows, B.cols); for (let i = 0; i < A.rows; i++) for (let k = 0; k < A.cols; k++) { const v = A.a[i * A.cols + k]; if (v !== 0) for (let j = 0; j < B.cols; j++) C.a[i * B.cols + j] += v * B.a[k * B.cols + j]; } return C; }

// ---------- bases and signals ----------
export type Basis = 'spikes' | 'cosine';
/** Orthonormal DCT-II synthesis matrix: column j is the cosine of frequency j. */
export function dctMatrix(n: number): Mat { const P = mat(n, n); for (let t = 0; t < n; t++) for (let j = 0; j < n; j++) P.a[t * n + j] = (j === 0 ? Math.sqrt(1 / n) : Math.sqrt(2 / n)) * Math.cos((Math.PI * (t + 0.5) * j) / n); return P; }
export type SigKind = 'sparse' | 'compressible' | 'dense';
/** Coefficient vector s: k spikes (random signs, sizes 1 to 2), a power-law decaying one, or fully dense. */
export function makeCoeffs(kind: SigKind, n: number, k: number, r: () => number): Float64Array {
  const s = new Float64Array(n), idx = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
  if (kind === 'sparse') for (let i = 0; i < Math.min(k, n); i++) s[idx[i]] = (r() < 0.5 ? -1 : 1) * (1 + r());
  else if (kind === 'compressible') for (let i = 0; i < n; i++) s[idx[i]] = (r() < 0.5 ? -1 : 1) / Math.pow(i + 1, 1.2);
  else for (let i = 0; i < n; i++) s[i] = gauss(r);
  return s;
}
export function toSignal(s: Float64Array, basis: Basis): Float64Array { if (basis === 'spikes') return s.slice(); return mulV(dctMatrix(s.length), s); }

// ---------- measurement matrices ----------
export type MatKind = 'gauss' | 'bernoulli' | 'random-samples' | 'even-samples' | 'blocks';
export function makeA(kind: MatKind, m: number, n: number, r: () => number): Mat {
  const A = mat(m, n);
  if (kind === 'gauss') for (let i = 0; i < m * n; i++) A.a[i] = gauss(r) / Math.sqrt(m);
  else if (kind === 'bernoulli') for (let i = 0; i < m * n; i++) A.a[i] = (r() < 0.5 ? -1 : 1) / Math.sqrt(m);
  else if (kind === 'random-samples') { const idx = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; } idx.slice(0, m).sort((a, b) => a - b).forEach((c, i) => { A.a[i * n + c] = 1; }); }
  else if (kind === 'even-samples') for (let i = 0; i < m; i++) A.a[i * n + Math.min(n - 1, Math.floor((i * n) / m))] = 1;
  else for (let i = 0; i < m; i++) { const lo = Math.floor((i * n) / m), hi = Math.max(lo + 1, Math.floor(((i + 1) * n) / m)); for (let j = lo; j < hi; j++) A.a[i * n + j] = 1 / (hi - lo); }
  return A;
}
/** Sensing matrix seen from the coefficients: A times the basis. */
export function sensing(A: Mat, basis: Basis): Mat { return basis === 'spikes' ? A : mulMM(A, dctMatrix(A.cols)); }

// ---------- linear algebra ----------
/** Cholesky factor of a symmetric positive definite matrix (lower triangle, in place copy); a small ridge guards against rank loss. */
function chol(G: Mat): Float64Array { const n = G.rows, L = new Float64Array(n * n); let tr = 0; for (let i = 0; i < n; i++) tr += G.a[i * n + i]; const ridge = 1e-10 * (tr / n || 1);
  for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) { let s = G.a[i * n + j] + (i === j ? ridge : 0); for (let k = 0; k < j; k++) s -= L[i * n + k] * L[j * n + k]; if (i === j) L[i * n + i] = Math.sqrt(Math.max(s, 1e-300)); else L[i * n + j] = s / L[j * n + j]; } return L; }
function cholSolve(L: Float64Array, n: number, b: ArrayLike<number>) { const y = new Float64Array(n), x = new Float64Array(n); for (let i = 0; i < n; i++) { let s = b[i]; for (let k = 0; k < i; k++) s -= L[i * n + k] * y[k]; y[i] = s / L[i * n + i]; } for (let i = n - 1; i >= 0; i--) { let s = y[i]; for (let k = i + 1; k < n; k++) s -= L[k * n + i] * x[k]; x[i] = s / L[i * n + i]; } return x; }
function gram(T: Mat): Mat { const m = T.rows, n = T.cols, G = mat(m, m); for (let i = 0; i < m; i++) for (let j = 0; j <= i; j++) { let s = 0; for (let k = 0; k < n; k++) s += T.a[i * n + k] * T.a[j * n + k]; G.a[i * m + j] = G.a[j * m + i] = s; } return G; }

// ---------- recovery methods ----------
/** Minimum-L2-norm solution of T x = y: x = T' (T T')^-1 y. */
export function minNorm(T: Mat, y: ArrayLike<number>): Float64Array { const L = chol(gram(T)); return mulTV(T, cholSolve(L, T.rows, y)); }
/** Basis pursuit, min |x|_1 subject to T x = y, by ADMM (Boyd et al., 2011, section 6.2). */
export function basisPursuit(T: Mat, y: ArrayLike<number>, iters = 1500, tol = 1e-9): { x: Float64Array; iters: number } {
  const n = T.cols, m = T.rows, L = chol(gram(T)); const z = new Float64Array(n), u = new Float64Array(n), x = new Float64Array(n), v = new Float64Array(n), r = new Float64Array(m); let it = 0;
  for (; it < iters; it++) {
    for (let j = 0; j < n; j++) v[j] = z[j] - u[j]; mulV(T, v, r); for (let i = 0; i < m; i++) r[i] -= y[i]; const w = mulTV(T, cholSolve(L, m, r)); for (let j = 0; j < n; j++) x[j] = v[j] - w[j];
    let d = 0; for (let j = 0; j < n; j++) { const t = x[j] + u[j], zn = t > 1 ? t - 1 : t < -1 ? t + 1 : 0; d += (x[j] - zn) ** 2; z[j] = zn; u[j] += x[j] - zn; } if (Math.sqrt(d) < tol) { it++; break; }
  }
  return { x: z, iters: it };
}
/** LASSO, min 1/2 |T x - y|^2 + lambda |x|_1, by FISTA. */
export function lasso(T: Mat, y: ArrayLike<number>, lambda: number, iters = 800): Float64Array {
  const n = T.cols; let p = new Float64Array(n).map((_, i) => (i === 0 ? Math.random() : 0)); p = p.map(() => 1 / Math.sqrt(n)); let L = 1; for (let i = 0; i < 30; i++) { const w = mulTV(T, mulV(T, p)); L = norm(w); for (let j = 0; j < n; j++) p[j] = w[j] / (L || 1); } L *= 1.05;
  let x = new Float64Array(n), zz = new Float64Array(n), t = 1; const r = new Float64Array(T.rows);
  for (let it = 0; it < iters; it++) { mulV(T, zz, r); for (let i = 0; i < r.length; i++) r[i] -= y[i]; const g = mulTV(T, r), xn = new Float64Array(n); for (let j = 0; j < n; j++) { const v = zz[j] - g[j] / L, th = lambda / L; xn[j] = v > th ? v - th : v < -th ? v + th : 0; } const tn = (1 + Math.sqrt(1 + 4 * t * t)) / 2; for (let j = 0; j < n; j++) zz[j] = xn[j] + ((t - 1) / tn) * (xn[j] - x[j]); x = xn; t = tn; }
  return x;
}
/** Least squares restricted to a support (normal equations), zeros elsewhere. */
export function lsOnSupport(T: Mat, y: ArrayLike<number>, supp: number[]): Float64Array {
  const x = new Float64Array(T.cols), s = supp.length; if (!s) return x; const G = mat(s, s), b = new Float64Array(s), m = T.rows, n = T.cols;
  for (let i = 0; i < s; i++) { let bb = 0; for (let k = 0; k < m; k++) bb += T.a[k * n + supp[i]] * y[k]; b[i] = bb; for (let j = 0; j <= i; j++) { let g = 0; for (let k = 0; k < m; k++) g += T.a[k * n + supp[i]] * T.a[k * n + supp[j]]; G.a[i * s + j] = G.a[j * s + i] = g; } }
  const c = cholSolve(chol(G), s, b); supp.forEach((j, i) => { x[j] = c[i]; }); return x;
}
/** Orthogonal matching pursuit: pick the column most correlated with the residual, refit by least squares, repeat k times. */
export function omp(T: Mat, y: ArrayLike<number>, k: number): { x: Float64Array; support: number[] } {
  const m = T.rows, n = T.cols, supp: number[] = [], res = Float64Array.from(y); const cn = new Float64Array(n); for (let j = 0; j < n; j++) { let s = 0; for (let i = 0; i < m; i++) s += T.a[i * n + j] ** 2; cn[j] = Math.sqrt(s) || 1; }
  const y0 = norm(y); let x = new Float64Array(n);
  for (let it = 0; it < Math.min(k, m); it++) { if (norm(res) < 1e-10 * (y0 || 1)) break; const c = mulTV(T, res); let bj = -1, bv = -1; for (let j = 0; j < n; j++) if (!supp.includes(j)) { const v = Math.abs(c[j]) / cn[j]; if (v > bv) { bv = v; bj = j; } } if (bj < 0) break; supp.push(bj); x = lsOnSupport(T, y, supp); const fit = mulV(T, x); for (let i = 0; i < m; i++) res[i] = y[i] - fit[i]; }
  return { x, support: supp.slice().sort((a, b) => a - b) };
}
export const relErr = (a: ArrayLike<number>, b: ArrayLike<number>) => { let d = 0, s = 0; for (let i = 0; i < a.length; i++) { d += (a[i] - b[i]) ** 2; s += b[i] ** 2; } return s > 0 ? Math.sqrt(d / s) : Math.sqrt(d); };
export function support(x: ArrayLike<number>, tol = 1e-3): number[] { let mx = 0; for (let i = 0; i < x.length; i++) mx = Math.max(mx, Math.abs(x[i])); const o: number[] = []; for (let i = 0; i < x.length; i++) if (Math.abs(x[i]) > tol * (mx || 1)) o.push(i); return o; }
/** The usual rule of thumb: about 2 k ln(n / k) random measurements are needed for L1 recovery of k spikes. */
export const thumb = (n: number, k: number) => (k >= n ? n : 2 * k * Math.log(n / Math.max(1, k)));

export type Method = 'ls' | 'l1' | 'omp';
export type Trial = { n: number; m: number; k: number; kind: SigKind; basis: Basis; signalBasis: Basis; mat: MatKind; noise: number; lambda: number; seed: number };
export type TrialOut = { s: Float64Array; y: Float64Array; A: Mat; T: Mat; est: Record<Method, Float64Array>; err: Record<Method, number>; hit: Record<Method, number>; true: number[]; iters: number; x: Float64Array };
/** One experiment: make a signal that is sparse in signalBasis, measure it, and recover assuming sparsity in `basis`. */
export function runTrial(t: Trial): TrialOut {
  const r = mulberry32(t.seed), s = makeCoeffs(t.kind, t.n, t.k, r), x = toSignal(s, t.signalBasis), A = makeA(t.mat, t.m, t.n, r), T = sensing(A, t.basis);
  const y = mulV(A, x); if (t.noise > 0) { const ny = norm(y), e = new Float64Array(t.m); let en = 0; for (let i = 0; i < t.m; i++) { e[i] = gauss(r); en += e[i] * e[i]; } for (let i = 0; i < t.m; i++) y[i] += (e[i] / Math.sqrt(en)) * ny * t.noise; }
  // the target is the coefficient vector in the basis used for recovery
  const target = t.basis === t.signalBasis ? s : (t.basis === 'spikes' ? x : mulTV(dctMatrix(t.n), x));
  const est = { ls: minNorm(T, y), l1: new Float64Array(t.n), omp: new Float64Array(t.n) } as Record<Method, Float64Array>; let iters = 0;
  if (t.noise > 0) { const lam = t.lambda * Math.max(...Array.from(mulTV(T, y), Math.abs)); const lx = lasso(T, y, lam); est.l1 = lsOnSupport(T, y, support(lx, 1e-3).slice(0, t.m - 1)); } else { const b = basisPursuit(T, y); est.l1 = b.x; iters = b.iters; }
  est.omp = omp(T, y, t.k).x;
  const err = {} as Record<Method, number>, hit = {} as Record<Method, number>, tru = support(target, 1e-9);
  (['ls', 'l1', 'omp'] as Method[]).forEach((mt) => { err[mt] = relErr(est[mt], target); const sp = new Set(support(est[mt], 0.05)); hit[mt] = tru.filter((i) => sp.has(i)).length; });
  return { s: target, y, A, T, est, err, hit, true: tru, iters, x };
}
/** Fraction of trials of exact recovery (relative error below 1e-2) for given n, m, k with Gaussian measurements. */
export function successRate(n: number, m: number, k: number, trials: number, method: 'l1' | 'omp', seed: number): number {
  let ok = 0; for (let i = 0; i < trials; i++) { const r = mulberry32(seed + i * 977 + m * 31 + k), s = makeCoeffs('sparse', n, k, r), A = makeA('gauss', m, n, r), y = mulV(A, s); const x = method === 'l1' ? basisPursuit(A, y, 600, 1e-8).x : omp(A, y, k).x; if (relErr(x, s) < 1e-2) ok++; } return ok / trials;
}

// ---------- the picture in two dimensions ----------
/** Point on the line a . x = y with the smallest Lp "norm" (p between 0.3 and 2), by scanning along the line. */
export function lpOnLine(angle: number, y: number, p: number): { x: [number, number]; r: number; unique: boolean } {
  const a: [number, number] = [Math.cos(angle), Math.sin(angle)], f = (t: number) => { const x1 = y * a[0] - t * a[1], x2 = y * a[1] + t * a[0]; return Math.pow(Math.abs(x1), p) + Math.pow(Math.abs(x2), p); };
  if (Math.abs(p - 2) < 1e-9) return { x: [y * a[0], y * a[1]], r: Math.abs(y), unique: true };
  const T = 6 * Math.abs(y) + 1; let bt = 0, bv = Infinity, ties = 0; const N = 24000;
  for (let i = 0; i <= N; i++) { const t = -T + (2 * T * i) / N, v = f(t); if (v < bv - 1e-12) { bv = v; bt = t; ties = 0; } else if (Math.abs(v - bv) <= 1e-12) ties++; }
  const dt = (2 * T) / N; let lo = bt - dt, hi = bt + dt; for (let i = 0; i < 80; i++) { const m1 = lo + (hi - lo) / 3, m2 = hi - (hi - lo) / 3; if (f(m1) < f(m2)) hi = m2; else lo = m1; } bt = (lo + hi) / 2;
  return { x: [y * a[0] - bt * a[1], y * a[1] + bt * a[0]], r: Math.pow(f(bt), 1 / p), unique: ties < 3 };
}
export function lpBall(p: number, r: number, N = 240): [number, number][] { const o: [number, number][] = []; for (let i = 0; i <= N; i++) { const th = (2 * Math.PI * i) / N, c = Math.cos(th), s = Math.sin(th), d = Math.pow(Math.pow(Math.abs(c), p) + Math.pow(Math.abs(s), p), 1 / p); o.push([(r * c) / d, (r * s) / d]); } return o; }

// ---------- images: 2D Haar wavelets on a 2^j square ----------
export function haar1(v: Float64Array, inverse: boolean) { const n = v.length, t = new Float64Array(n), h = Math.SQRT1_2; if (!inverse) { let len = n; v = v.slice(); while (len > 1) { const half = len / 2; for (let i = 0; i < half; i++) { t[i] = (v[2 * i] + v[2 * i + 1]) * h; t[half + i] = (v[2 * i] - v[2 * i + 1]) * h; } for (let i = 0; i < len; i++) v[i] = t[i]; len = half; } return v; } v = v.slice(); let len = 2; while (len <= n) { const half = len / 2; for (let i = 0; i < half; i++) { t[2 * i] = (v[i] + v[half + i]) * h; t[2 * i + 1] = (v[i] - v[half + i]) * h; } for (let i = 0; i < len; i++) v[i] = t[i]; len *= 2; } return v; }
export function haar2(img: Float64Array, size: number, inverse: boolean): Float64Array { let a = img.slice(); const row = new Float64Array(size); const pass = (byRow: boolean) => { for (let i = 0; i < size; i++) { for (let j = 0; j < size; j++) row[j] = byRow ? a[i * size + j] : a[j * size + i]; const o = haar1(row, inverse); for (let j = 0; j < size; j++) { if (byRow) a[i * size + j] = o[j]; else a[j * size + i] = o[j]; } } }; if (!inverse) { pass(true); pass(false); } else { pass(false); pass(true); } return a; }
export type Pic = 'stars' | 'blocks' | 'smile';
export const PICS: Pic[] = ['stars', 'blocks', 'smile'];
export function makePic(kind: Pic, size = 16): Float64Array {
  const im = new Float64Array(size * size), set = (x: number, y: number, v = 1) => { if (x >= 0 && y >= 0 && x < size && y < size) im[y * size + x] = v; };
  if (kind === 'stars') { const r = mulberry32(5); const used = new Set<number>(); while (used.size < 10) { const c = Math.floor(r() * size * size); if (!used.has(c)) { used.add(c); im[c] = 0.5 + 0.5 * r(); } } }
  else if (kind === 'blocks') { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) set(x, y, 1); for (let y = 8; y < 12; y++) for (let x = 8; x < 12; x++) set(x, y, 0.6); for (let y = 12; y < 16; y++) for (let x = 0; x < 8; x++) set(x, y, 0.3); for (let x = 8; x < 16; x++) set(x, 3, 0.8); }
  else { for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const d = Math.hypot(x - 7.5, y - 7.5); if (d > 5.2 && d < 7) set(x, y, 1); } set(5, 5); set(6, 5); set(9, 5); set(10, 5); for (let x = 5; x <= 10; x++) set(x, 10, 1); set(4, 9); set(11, 9); }
  return im;
}
/** Single-pixel camera: m random +-1 masks, recover assuming sparsity in pixels or Haar wavelets. */
export function singlePixel(img: Float64Array, size: number, m: number, basis: 'pixels' | 'haar', seed: number) {
  const n = size * size, r = mulberry32(seed), A = makeA('bernoulli', m, n, r), y = mulV(A, img);
  let T = A; if (basis === 'haar') { T = mat(m, n); const e = new Float64Array(n); for (let j = 0; j < n; j++) { e.fill(0); e[j] = 1; const col = haar2(e, size, true); for (let i = 0; i < m; i++) { let s = 0; for (let k = 0; k < n; k++) s += A.a[i * n + k] * col[k]; T.a[i * n + j] = s; } } }
  const toImg = (c: Float64Array) => (basis === 'haar' ? haar2(c, size, true) : c);
  const ls = toImg(minNorm(T, y)), l1 = toImg(basisPursuit(T, y, 700, 1e-8).x);
  const coef = basis === 'haar' ? haar2(img, size, false) : img;
  return { ls, l1, errLS: relErr(ls, img), errL1: relErr(l1, img), k: support(coef, 1e-6).length };
}
