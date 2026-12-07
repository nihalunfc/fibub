// Signal smoother: Savitzky-Golay (like scipy.signal.savgol_filter, mode='interp'), moving average, running median,
// baselines (polynomial through chosen regions, Eilers asymmetric least squares), area under a curve and
// normalisation. Plain maths, no DOM.

/** Solve A x = b by Gaussian elimination with partial pivoting (A is small). */
export function solveSmall(A: number[][], b: number[]): number[] {
  const n = b.length, M = A.map((r, i) => [...r, b[i]]);
  for (let c = 0; c < n; c++) {
    let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    [M[c], M[p]] = [M[p], M[c]];
    if (Math.abs(M[c][c]) < 1e-300) return new Array(n).fill(NaN);
    for (let r = c + 1; r < n; r++) { const f = M[r][c] / M[c][c]; for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]; }
  }
  const x = new Array(n).fill(0);
  for (let r = n - 1; r >= 0; r--) { let s = M[r][n]; for (let k = r + 1; k < n; k++) s -= M[r][k] * x[k]; x[r] = s / M[r][r]; }
  return x;
}

/** Least-squares polynomial fit (coefficients c0..cd, in the variable (x - x0) / sc) using the normal equations. */
export function polyFit(x: number[], y: number[], deg: number): { coef: number[]; x0: number; sc: number; at: (v: number) => number } {
  const x0 = x.reduce((s, v) => s + v, 0) / x.length;
  let sc = 0; for (const v of x) sc = Math.max(sc, Math.abs(v - x0)); sc = sc || 1;
  const m = deg + 1, A = Array.from({ length: m }, () => new Array(m).fill(0)), b = new Array(m).fill(0);
  for (let i = 0; i < x.length; i++) {
    const t = (x[i] - x0) / sc; const pw = [1]; for (let k = 1; k < 2 * m; k++) pw.push(pw[k - 1] * t);
    for (let r = 0; r < m; r++) { b[r] += pw[r] * y[i]; for (let c = 0; c < m; c++) A[r][c] += pw[r + c]; }
  }
  const coef = solveSmall(A, b);
  return { coef, x0, sc, at: (v: number) => { const t = (v - x0) / sc; let s = 0; for (let k = m - 1; k >= 0; k--) s = s * t + coef[k]; return s; } };
}

const fact = (n: number) => { let f = 1; for (let i = 2; i <= n; i++) f *= i; return f; };

/** Savitzky-Golay coefficients for position `pos` (0 = window centre, in samples) and derivative order `deriv`; result in 1/delta^deriv. */
export function sgCoeffs(window: number, order: number, deriv = 0, delta = 1, pos?: number): number[] {
  const half = (window - 1) / 2, p = pos ?? half, m = order + 1;
  // A[k][j] = (j - p)^k, rows k = 0..order. Coefficients c solve (A A^T) g = e_deriv * deriv!, c = A^T g.
  const A: number[][] = Array.from({ length: m }, (_, k) => Array.from({ length: window }, (_, j) => (j - p) ** k));
  const AAt = A.map((r) => A.map((s) => r.reduce((acc, v, j) => acc + v * s[j], 0)));
  const e = new Array(m).fill(0); if (deriv <= order) e[deriv] = fact(deriv);
  const g = solveSmall(AAt, e);
  return Array.from({ length: window }, (_, j) => A.reduce((acc, r, k) => acc + g[k] * r[j], 0) / delta ** deriv);
}

/** scipy.signal.savgol_filter(y, window, order, deriv, delta, mode='interp'): edges come from a polynomial fitted to the first/last window. */
export function savgol(y: number[], window: number, order: number, deriv = 0, delta = 1): number[] {
  const n = y.length;
  if (window % 2 === 0 || window < 3) throw new Error('The window must be an odd number, 3 or more.');
  if (order >= window) throw new Error('The polynomial order must be smaller than the window.');
  if (window > n) throw new Error(`The window (${window}) is longer than the data (${n} points).`);
  const half = (window - 1) / 2, out = new Array(n).fill(0), c = sgCoeffs(window, order, deriv, delta);
  for (let i = half; i < n - half; i++) { let s = 0; for (let j = 0; j < window; j++) s += c[j] * y[i - half + j]; out[i] = s; }
  for (let i = 0; i < half; i++) {
    const cl = sgCoeffs(window, order, deriv, delta, i), cr = sgCoeffs(window, order, deriv, delta, window - 1 - i);
    let a = 0, b = 0; for (let j = 0; j < window; j++) { a += cl[j] * y[j]; b += cr[j] * y[n - window + j]; }
    out[i] = a; out[n - 1 - i] = b;
  }
  return out;
}

/** Centred moving average; near the ends the window shrinks so no point is invented. */
export function movingAverage(y: number[], window: number): number[] {
  const n = y.length, h = Math.floor(window / 2), pre = [0]; for (const v of y) pre.push(pre[pre.length - 1] + v);
  return y.map((_, i) => { const a = Math.max(0, i - h), b = Math.min(n - 1, i + h); return (pre[b + 1] - pre[a]) / (b - a + 1); });
}

/** Running median over a centred window (shrinks at the ends). Good against single-point spikes. */
export function medianFilter(y: number[], window: number): number[] {
  const n = y.length, h = Math.floor(window / 2);
  return y.map((_, i) => { const w = y.slice(Math.max(0, i - h), Math.min(n, i + h + 1)).sort((a, b) => a - b), m = w.length >> 1; return w.length % 2 ? w[m] : (w[m - 1] + w[m]) / 2; });
}

/** Baseline: polynomial of the given degree fitted only to points whose x lies in one of the regions [lo, hi]. */
export function polyBaseline(x: number[], y: number[], regions: [number, number][], deg: number): number[] {
  const xs: number[] = [], ys: number[] = [];
  x.forEach((v, i) => { if (regions.some(([a, b]) => v >= Math.min(a, b) && v <= Math.max(a, b)) && Number.isFinite(y[i])) { xs.push(v); ys.push(y[i]); } });
  if (xs.length < deg + 1) throw new Error(`The chosen regions hold ${xs.length} points; a degree-${deg} baseline needs at least ${deg + 1}.`);
  const f = polyFit(xs, ys, deg);
  return x.map((v) => f.at(v));
}

/** "10-20, 80-90" or "10 to 20; 80 to 90" as pairs. */
export function parseRegions(s: string): [number, number][] {
  const out: [number, number][] = [];
  for (const part of s.split(/[;,\n]+/)) {
    const t = part.replace(/[−–—]/g, '-').trim(); if (!t) continue;
    const m = t.match(/^(-?[\d.]+(?:e[-+]?\d+)?)\s*(?:to|-|\s)\s*(-?[\d.]+(?:e[-+]?\d+)?)$/i);
    if (!m) throw new Error(`"${t}" is not a region. Write two numbers, like 400-600.`);
    out.push([Number(m[1]), Number(m[2])]);
  }
  return out;
}

/** Eilers and Boelens (2005) asymmetric least squares baseline: smooth z minimising sum w (y - z)^2 + lambda sum (second difference of z)^2, with w = p above z and 1 - p below. */
export function alsBaseline(y: number[], lambda: number, p: number, iterations = 10): number[] {
  const n = y.length; if (n < 3) return y.slice();
  let w = new Array(n).fill(1), z = y.slice();
  for (let it = 0; it < iterations; it++) {
    // Symmetric pentadiagonal system (W + lambda D'D) z = W y, stored as three diagonals d0, d1, d2.
    const d0 = new Array(n).fill(0), d1 = new Array(n).fill(0), d2 = new Array(n).fill(0);
    // D'D for second differences
    for (let i = 0; i < n; i++) {
      d0[i] = (i === 0 || i === n - 1 ? 1 : i === 1 || i === n - 2 ? 5 : 6) * lambda + w[i];
      if (i < n - 1) d1[i] = (i === 0 || i === n - 2 ? -2 : -4) * lambda;
      if (i < n - 2) d2[i] = lambda;
    }
    z = solvePenta(d0, d1, d2, y.map((v, i) => w[i] * v));
    const nw = y.map((v, i) => (v > z[i] ? p : 1 - p));
    let same = true; for (let i = 0; i < n; i++) if (nw[i] !== w[i]) { same = false; break; }
    w = nw; if (same) break;
  }
  return z;
}

/** Solve a symmetric positive definite pentadiagonal system by banded Cholesky (LDL^T). */
function solvePenta(d0: number[], d1: number[], d2: number[], b: number[]): number[] {
  const n = b.length, D = new Array(n).fill(0), L1 = new Array(n).fill(0), L2 = new Array(n).fill(0), x = b.slice();
  for (let i = 0; i < n; i++) {
    let d = d0[i];
    if (i >= 1) d -= L1[i - 1] ** 2 * D[i - 1];
    if (i >= 2) d -= L2[i - 2] ** 2 * D[i - 2];
    D[i] = d;
    if (i + 1 < n) { let v = d1[i]; if (i >= 1) v -= L1[i - 1] * L2[i - 1] * D[i - 1]; L1[i] = v / d; }
    if (i + 2 < n) L2[i] = d2[i] / d;
  }
  for (let i = 0; i < n; i++) { if (i >= 1) x[i] -= L1[i - 1] * x[i - 1]; if (i >= 2) x[i] -= L2[i - 2] * x[i - 2]; }
  for (let i = 0; i < n; i++) x[i] /= D[i];
  for (let i = n - 1; i >= 0; i--) { if (i + 1 < n) x[i] -= L1[i] * x[i + 1]; if (i + 2 < n) x[i] -= L2[i] * x[i + 2]; }
  return x;
}

/** Is x evenly spaced (within 1 %)? Returns the mean step. */
export function spacing(x: number[]): { step: number; even: boolean; increasing: boolean } {
  const n = x.length; if (n < 2) return { step: 1, even: true, increasing: true };
  const step = (x[n - 1] - x[0]) / (n - 1); let even = true, inc = true;
  for (let i = 1; i < n; i++) { const d = x[i] - x[i - 1]; if (d <= 0) inc = false; if (Math.abs(d - step) > 0.01 * Math.abs(step)) even = false; }
  return { step, even, increasing: inc };
}

/** Linear interpolation onto n evenly spaced x values (x must be increasing). */
export function resample(x: number[], y: number[], n = x.length): { x: number[]; y: number[] } {
  const xs = Array.from({ length: n }, (_, i) => x[0] + ((x[x.length - 1] - x[0]) * i) / (n - 1)), ys: number[] = [];
  let j = 0;
  for (const v of xs) { while (j < x.length - 2 && x[j + 1] < v) j++; const t = (v - x[j]) / (x[j + 1] - x[j]); ys.push(y[j] + (y[j + 1] - y[j]) * (Number.isFinite(t) ? t : 0)); }
  return { x: xs, y: ys };
}

export type Area = { total: number; above: number; below: number; peakY: number; peakX: number; from: number; to: number; points: number };
/** Area between x = from and x = to by the trapezoid rule against a baseline y = b (GraphPad Prism's AUC): total is signed; "above" counts only the parts above the baseline (crossings are cut where the line crosses it). */
export function auc(x: number[], y: number[], from: number, to: number, base = 0): Area {
  if (from > to) [from, to] = [to, from];
  const px: number[] = [], py: number[] = [];
  const at = (v: number) => { for (let i = 0; i < x.length - 1; i++) if (v >= x[i] && v <= x[i + 1]) { const t = x[i + 1] === x[i] ? 0 : (v - x[i]) / (x[i + 1] - x[i]); return y[i] + t * (y[i + 1] - y[i]); } return NaN; };
  if (!(from >= x[0] && to <= x[x.length - 1]) || from === to) throw new Error(`Choose two different x values inside the data (${+x[0].toPrecision(6)} to ${+x[x.length - 1].toPrecision(6)}).`);
  px.push(from); py.push(at(from));
  for (let i = 0; i < x.length; i++) if (x[i] > from && x[i] < to) { px.push(x[i]); py.push(y[i]); }
  px.push(to); py.push(at(to));
  let total = 0, above = 0, below = 0, peakY = -Infinity, peakX = NaN;
  for (let i = 0; i < px.length - 1; i++) {
    const a = py[i] - base, b = py[i + 1] - base, dx = px[i + 1] - px[i];
    total += ((a + b) / 2) * dx;
    if (a >= 0 && b >= 0) above += ((a + b) / 2) * dx;
    else if (a <= 0 && b <= 0) below += ((a + b) / 2) * dx;
    else { const t = a / (a - b), xc = dx * t; if (a > 0) { above += (a * xc) / 2; below += (b * (dx - xc)) / 2; } else { below += (a * xc) / 2; above += (b * (dx - xc)) / 2; } }
    if (py[i] > peakY) { peakY = py[i]; peakX = px[i]; }
  }
  if (py[py.length - 1] > peakY) { peakY = py[py.length - 1]; peakX = px[px.length - 1]; }
  return { total, above, below, peakY, peakX, from, to, points: px.length };
}

export type Norm = 'none' | 'max' | 'area' | 'minmax';
export function normalise(x: number[], y: number[], how: Norm): number[] {
  const ok = y.filter(Number.isFinite);
  if (how === 'none' || !ok.length) return y.slice();
  let hi = -Infinity, lo = Infinity; for (const v of ok) { if (v > hi) hi = v; if (v < lo) lo = v; }
  if (how === 'max') { const s = hi >= Math.abs(lo) ? hi : lo; if (!s) throw new Error('The largest value is 0, so it cannot be scaled to 1.'); return y.map((v) => v / s); }
  if (how === 'minmax') { if (hi === lo) throw new Error('All values are the same, so min-max scaling is not possible.'); return y.map((v) => (v - lo) / (hi - lo)); }
  let a = 0; for (let i = 0; i < x.length - 1; i++) a += Math.abs(((y[i] + y[i + 1]) / 2) * (x[i + 1] - x[i]));
  if (!a) throw new Error('The area is 0, so it cannot be scaled to 1.');
  return y.map((v) => v / a);
}
