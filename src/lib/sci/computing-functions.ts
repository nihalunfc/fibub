// How a calculator finds sin, exp, sqrt and log: range reduction, Taylor / Chebyshev / minimax polynomials, CORDIC, Newton and the fast inverse square root. No DOM.
export const PIO2_1 = 1.57079632673412561417e+00, PIO2_1T = 6.07710050650619224932e-11; // pi/2 split (fdlibm): k * PIO2_1 is exact for small k
export const LN2_HI = 6.93147180369123816490e-01, LN2_LO = 1.90821492927058770002e-10;
export const CORDIC_LIMIT = (() => { let s = 0; for (let i = 0; i < 60; i++) s += Math.atan(2 ** -i); return s; })(); // 1.7432866...
export const EPS = 2 ** -52;

// ---------- ULPs ----------
export function ulp(x: number): number { x = Math.abs(x); if (x === 0 || !Number.isFinite(x)) return Number.MIN_VALUE; const e = Math.floor(Math.log2(x)); let u = 2 ** (e - 52); if (x < 2 ** e) u = 2 ** (e - 53); return u; }
/** Error of `approx` against `ref` in units in the last place of ref. */
export const ulpError = (approx: number, ref: number) => (approx === ref ? 0 : Math.abs(approx - ref) / ulp(ref));

// ---------- range reduction ----------
export type Reduced = { k: number; r: number; quadrant: number };
export function reduceSin(x: number): Reduced { const k = Math.round(x / (Math.PI / 2)); const r = (x - k * PIO2_1) - k * PIO2_1T; return { k, r, quadrant: ((k % 4) + 4) % 4 }; }
export function reduceExp(x: number): Reduced { const k = Math.round(x / Math.LN2); const r = (x - k * LN2_HI) - k * LN2_LO; return { k, r, quadrant: 0 }; }
export function taylorSinPoly(r: number, terms: number): number { // r - r^3/3! + ... with `terms` terms, Horner in r^2
  const r2 = r * r; let s = 0; for (let j = terms - 1; j >= 0; j--) s = (j % 2 ? -1 : 1) / factorial(2 * j + 1) + r2 * s; return r * s;
}
export function taylorCosPoly(r: number, terms: number): number { const r2 = r * r; let s = 0; for (let j = terms - 1; j >= 0; j--) s = (j % 2 ? -1 : 1) / factorial(2 * j) + r2 * s; return s; }
export function taylorExpPoly(r: number, terms: number): number { let s = 0; for (let j = terms - 1; j >= 0; j--) s = 1 / factorial(j) + r * s; return s; }
function factorial(n: number) { let f = 1; for (let i = 2; i <= n; i++) f *= i; return f; }
export function sinReduced(x: number, terms = 8): number { const { r, quadrant } = reduceSin(x); const s = taylorSinPoly(r, terms), c = taylorCosPoly(r, terms); return [s, c, -s, -c][quadrant]; }
export function expReduced(x: number, terms = 10): number { if (x > 709.78) return Infinity; if (x < -745.2) return 0; const { k, r } = reduceExp(x); return taylorExpPoly(r, terms) * 2 ** k; }
/** Naive Taylor series for sin at x with no range reduction, summing term by term in double precision. Returns the sum and the biggest term met. */
export function naiveSinTaylor(x: number, terms: number): { value: number; biggest: number } {
  let term = x, sum = x, biggest = Math.abs(x);
  for (let j = 1; j < terms; j++) { term *= -(x * x) / ((2 * j) * (2 * j + 1)); sum += term; biggest = Math.max(biggest, Math.abs(term)); }
  return { value: sum, biggest };
}
/** Correct decimal digits of `got` against `ref` (0 to 16). */
export const goodDigits = (got: number, ref: number) => { if (got === ref) return 16; const e = Math.abs(got - ref) / Math.max(Math.abs(ref), 1e-300); return Number.isFinite(e) ? Math.max(0, Math.min(16, -Math.log10(e))) : 0; };

// ---------- approximating a function on an interval ----------
export type Fn = { id: string; name: string; a: number; b: number; f: (x: number) => number; note: string };
export const FUNCTIONS: Fn[] = [
  { id: 'sin', name: 'sin x on [-π/4, π/4]', a: -Math.PI / 4, b: Math.PI / 4, f: Math.sin, note: 'After range reduction every sine is a sine or cosine of an angle in [-π/4, π/4].' },
  { id: 'cos', name: 'cos x on [-π/4, π/4]', a: -Math.PI / 4, b: Math.PI / 4, f: Math.cos, note: 'The cosine partner of the sine above.' },
  { id: 'exp', name: 'eˣ on [-ln2/2, ln2/2]', a: -Math.LN2 / 2, b: Math.LN2 / 2, f: Math.exp, note: 'After writing x = k ln 2 + r, only e^r with |r| ≤ 0.3466 is needed.' },
  { id: 'log', name: 'ln(1+x) on [-0.2929, 0.4142]', a: 1 / Math.SQRT2 - 1, b: Math.SQRT2 - 1, f: (x) => Math.log1p(x), note: 'A logarithm is reduced to the mantissa m in [1/√2, √2], so ln m = ln(1+x) with x = m - 1.' },
  { id: 'sqrt', name: '√x on [0.5, 2]', a: 0.5, b: 2, f: Math.sqrt, note: 'A square root is reduced to the mantissa in [0.5, 2) by halving the exponent.' },
];
/** Chebyshev basis evaluation by Clenshaw on t in [-1, 1]. */
export function clenshaw(c: number[], t: number) { let b1 = 0, b2 = 0; for (let k = c.length - 1; k >= 1; k--) { const b0 = 2 * t * b1 - b2 + c[k]; b2 = b1; b1 = b0; } return t * b1 - b2 + c[0]; }
export type Approx = { kind: string; deg: number; a: number; b: number; cheb: number[]; err: (x: number) => number; maxErr: number; level?: number; extrema: number[]; iterations?: number };
const toT = (x: number, a: number, b: number) => (2 * x - a - b) / (b - a), toX = (t: number, a: number, b: number) => ((b - a) * t + a + b) / 2;
function gridMax(err: (x: number) => number, a: number, b: number, N = 4000) { let m = 0; for (let i = 0; i <= N; i++) m = Math.max(m, Math.abs(err(a + ((b - a) * i) / N))); return m; }
/** Chebyshev coefficients of the degree-n polynomial that interpolates f at the n+1 Chebyshev points. */
export function chebInterp(fn: Fn, deg: number): Approx {
  const m = deg + 1, t = Array.from({ length: m }, (_, j) => Math.cos((Math.PI * (j + 0.5)) / m)), fv = t.map((tt) => fn.f(toX(tt, fn.a, fn.b)));
  const c = Array.from({ length: m }, (_, k) => (2 / m) * fv.reduce((s, v, j) => s + v * Math.cos((k * Math.PI * (j + 0.5)) / m), 0)); c[0] /= 2;
  const err = (x: number) => clenshaw(c, toT(x, fn.a, fn.b)) - fn.f(x);
  return { kind: 'chebyshev', deg, a: fn.a, b: fn.b, cheb: c, err, maxErr: gridMax(err, fn.a, fn.b), extrema: findExtrema(err, fn.a, fn.b, deg + 2) };
}
/** Taylor polynomial of degree n around the middle of the interval (0 for sin, cos, exp; 0 for ln(1+x); 1 for sqrt), expressed via derivatives. */
export function taylorApprox(fn: Fn, deg: number): Approx {
  const coef = taylorCoeffs(fn.id, deg), c0 = fn.id === 'sqrt' ? 1 : 0;
  const poly = (x: number) => { let s = 0; for (let j = deg; j >= 0; j--) s = coef[j] + (x - c0) * s; return s; };
  const err = (x: number) => poly(x) - fn.f(x);
  return { kind: 'taylor', deg, a: fn.a, b: fn.b, cheb: [], err, maxErr: gridMax(err, fn.a, fn.b), extrema: findExtrema(err, fn.a, fn.b, 4) };
}
export function taylorCoeffs(id: string, deg: number): number[] {
  const c: number[] = [];
  for (let j = 0; j <= deg; j++) {
    if (id === 'sin') c.push(j % 2 ? ((j - 1) / 2) % 2 ? -1 / factorial(j) : 1 / factorial(j) : 0);
    else if (id === 'cos') c.push(j % 2 ? 0 : (j / 2) % 2 ? -1 / factorial(j) : 1 / factorial(j));
    else if (id === 'exp') c.push(1 / factorial(j));
    else if (id === 'log') c.push(j === 0 ? 0 : (j % 2 ? 1 : -1) / j);
    else { let g = 1; for (let i = 0; i < j; i++) g *= 0.5 - i; c.push(g / factorial(j)); } // sqrt(1 + u) around 1: binomial series
  }
  return c;
}
function findExtrema(err: (x: number) => number, a: number, b: number, want: number): number[] {
  const N = 3000, xs: number[] = [], es: number[] = []; for (let i = 0; i <= N; i++) { const x = a + ((b - a) * i) / N; xs.push(x); es.push(err(x)); }
  const pts: number[] = [];
  for (let i = 0; i <= N; i++) { const l = i > 0 ? Math.abs(es[i - 1]) : -1, r = i < N ? Math.abs(es[i + 1]) : -1, v = Math.abs(es[i]); if (v >= l && v >= r && (i === 0 || i === N || v > 0)) pts.push(i); }
  pts.sort((p, q) => Math.abs(es[q]) - Math.abs(es[p])); return pts.slice(0, want).map((i) => xs[i]).sort((p, q) => p - q);
}
/** Local maxima of |error| that reach 98% of the largest: the peaks of an equioscillating error curve. */
function levelPeaks(err: (x: number) => number, a: number, b: number): number[] {
  const N = 6000, es: number[] = []; for (let i = 0; i <= N; i++) es.push(err(a + ((b - a) * i) / N)); const mx = Math.max(...es.map(Math.abs)), out: number[] = [];
  for (let i = 0; i <= N; i++) { const v = Math.abs(es[i]); if (v >= 0.98 * mx && v >= (i > 0 ? Math.abs(es[i - 1]) : 0) && v >= (i < N ? Math.abs(es[i + 1]) : 0)) { const x = a + ((b - a) * i) / N, last = out[out.length - 1]; if (last !== undefined && Math.sign(err(last)) === Math.sign(es[i])) { if (Math.abs(err(last)) < v) out[out.length - 1] = x; } else out.push(x); } }
  return out;
}
function solve(A: number[][], y: number[]): number[] {
  const n = y.length, M = A.map((r, i) => [...r, y[i]]);
  for (let i = 0; i < n; i++) { let p = i; for (let r = i + 1; r < n; r++) if (Math.abs(M[r][i]) > Math.abs(M[p][i])) p = r; [M[i], M[p]] = [M[p], M[i]]; for (let r = i + 1; r < n; r++) { const f = M[r][i] / M[i][i]; for (let c = i; c <= n; c++) M[r][c] -= f * M[i][c]; } }
  const x = new Array(n).fill(0); for (let i = n - 1; i >= 0; i--) { let s = M[i][n]; for (let c = i + 1; c < n; c++) s -= M[i][c] * x[c]; x[i] = s / M[i][i]; } return x;
}
/** Remez exchange: the polynomial of degree n with the smallest possible maximum error. */
export function remez(fn: Fn, deg: number, maxIter = 30): Approx {
  const { a, b } = fn, n2 = deg + 2; let ref = Array.from({ length: n2 }, (_, i) => toX(-Math.cos((Math.PI * i) / (n2 - 1)), a, b));
  let c: number[] = [], E = 0, it = 0, bestC: number[] = [], bestE = 0, bestMax = Infinity, stall = 0; const N = 6000;
  const basis = (t: number) => { const T = [1, t]; for (let k = 2; k <= deg; k++) T[k] = 2 * t * T[k - 1] - T[k - 2]; return T.slice(0, deg + 1); };
  for (; it < maxIter; it++) {
    const A = ref.map((x, i) => [...basis(toT(x, a, b)), i % 2 ? -1 : 1]), sol = solve(A, ref.map(fn.f)); c = sol.slice(0, deg + 1); E = sol[deg + 1];
    const err = (x: number) => clenshaw(c, toT(x, a, b)) - fn.f(x);
    const gm = gridMax(err, a, b, 2000); if (gm < bestMax * (1 - 1e-6)) { bestMax = gm; bestC = c; bestE = E; stall = 0; } else if (++stall >= 3) { it++; break; }
    // sample the error, split into sign runs and take the biggest point of each run
    const runs: { x: number; e: number }[] = []; let cur: { x: number; e: number } | null = null, sgn = 0;
    for (let i = 0; i <= N; i++) { const x = a + ((b - a) * i) / N, e = err(x), s = e >= 0 ? 1 : -1; if (s !== sgn) { if (cur) runs.push(cur); cur = { x, e }; sgn = s; } else if (Math.abs(e) > Math.abs(cur!.e)) cur = { x, e }; }
    if (cur) runs.push(cur);
    while (runs.length > n2) { if (Math.abs(runs[0].e) < Math.abs(runs[runs.length - 1].e)) runs.shift(); else runs.pop(); }
    if (runs.length < n2) break; // error is below what doubles can resolve: nothing left to exchange
    const mx = Math.max(...runs.map((r) => Math.abs(r.e))), mn = Math.min(...runs.map((r) => Math.abs(r.e)));
    ref = runs.map((r) => r.x); if ((mx - mn) / mx < 1e-7) { it++; break; }
  }
  if (bestC.length) { c = bestC; E = bestE; }
  const err = (x: number) => clenshaw(c, toT(x, a, b)) - fn.f(x);
  return { kind: 'remez', deg, a, b, cheb: c, err, maxErr: gridMax(err, a, b), level: Math.abs(E), extrema: levelPeaks(err, a, b), iterations: it };
}
export function compare(fn: Fn, degs: number[]) { return degs.map((d) => ({ deg: d, taylor: taylorApprox(fn, d).maxErr, cheb: chebInterp(fn, d).maxErr, remez: remez(fn, d).maxErr })); }
/** Number of sign alternations of the error at the reported extrema (equioscillation count). */
export function alternations(ap: Approx): number { const e = ap.extrema.map(ap.err); let k = 0; for (let i = 1; i < e.length; i++) if (e[i] * e[i - 1] < 0) k++; return k + 1; }

// ---------- CORDIC ----------
export const CORDIC_K = (() => { let k = 1; for (let i = 0; i < 60; i++) k /= Math.sqrt(1 + 2 ** (-2 * i)); return k; })();
export type CordicStep = { i: number; d: 1 | -1; x: number; y: number; z: number; angle: number };
export function cordic(theta: number, iters: number): { steps: CordicStep[]; cos: number; sin: number; residual: number } {
  let x = CORDIC_K, y = 0, z = theta; const steps: CordicStep[] = [];
  for (let i = 0; i < iters; i++) { const d: 1 | -1 = z >= 0 ? 1 : -1, a = Math.atan(2 ** -i), nx = x - d * y * 2 ** -i, ny = y + d * x * 2 ** -i; x = nx; y = ny; z -= d * a; steps.push({ i, d, x, y, z, angle: a }); }
  return { steps, cos: x, sin: y, residual: z };
}
/** Full-range CORDIC: reduce to [-pi/2, pi/2] first. */
export function cordicFull(theta: number, iters: number) { const k = Math.round(theta / Math.PI), r = theta - k * Math.PI, o = cordic(r, iters), s = k % 2 ? -1 : 1; return { cos: s * o.cos, sin: s * o.sin }; }

// ---------- Newton square root and the fast inverse square root ----------
export function newtonSqrt(a: number, x0: number, iters: number) { const out: { k: number; x: number; err: number; digits: number }[] = []; let x = x0; const ref = Math.sqrt(a); out.push({ k: 0, x, err: Math.abs(x - ref), digits: goodDigits(x, ref) }); for (let k = 1; k <= iters; k++) { x = (x + a / x) / 2; out.push({ k, x, err: Math.abs(x - ref), digits: goodDigits(x, ref) }); } return out; }
const f32 = new Float32Array(1), u32 = new Uint32Array(f32.buffer);
export const MAGIC = 0x5f3759df;
export function fastInvSqrt(x: number, steps = 1, magic = MAGIC): number {
  f32[0] = x; u32[0] = (magic - (u32[0] >>> 1)) >>> 0; let y = f32[0]; const xh = Math.fround(0.5 * Math.fround(x));
  for (let s = 0; s < steps; s++) y = Math.fround(y * Math.fround(1.5 - Math.fround(xh * Math.fround(y * y)))); return y;
}
export function invSqrtError(steps: number, magic = MAGIC, lo = 1, hi = 4, N = 20000) { let worst = 0, at = lo; for (let i = 0; i < N; i++) { const x = lo + ((hi - lo) * i) / N, xf = Math.fround(x), e = Math.abs(fastInvSqrt(xf, steps, magic) * Math.sqrt(xf) - 1); if (e > worst) { worst = e; at = xf; } } return { worst, at }; }
/** Starting guess for sqrt(a): halve the binary exponent. */
export function sqrtGuess(a: number) { const e = Math.floor(Math.log2(a)); return 2 ** Math.floor(e / 2) * (e % 2 ? 1.5 : 1); }

// ---------- ULP survey ----------
export function ulpSurvey(impl: (x: number) => number, ref: (x: number) => number, lo: number, hi: number, N = 4000) { let max = 0, sum = 0, at = lo; for (let i = 0; i <= N; i++) { const x = lo + ((hi - lo) * i) / N, e = ulpError(impl(x), ref(x)); sum += e; if (e > max) { max = e; at = x; } } return { max, mean: sum / (N + 1), at }; }
/** Plain exp series with no range reduction. */
export function naiveExpTaylor(x: number, terms: number): { value: number; biggest: number } { let term = 1, sum = 1, biggest = 1; for (let j = 1; j < terms; j++) { term *= x / j; sum += term; biggest = Math.max(biggest, Math.abs(term)); } return { value: sum, biggest }; }
/** log10 of each term's size in the plain sin series, for drawing. */
export function termSizes(x: number, terms: number): number[] { const out: number[] = []; let term = x; for (let j = 0; j < terms; j++) { out.push(Math.log10(Math.abs(term) || 1e-320)); term *= -(x * x) / ((2 * j + 2) * (2 * j + 3)); } return out; }
