// Matrix console: the number crunching (plain TypeScript, no DOM). Matrices are column-major with an optional
// imaginary part, like MATLAB / GNU Octave. Reuses the eigenvalue solver and the Jacobi SVD of matrix.ts and the
// Dormand-Prince stepper of ode.ts.
import { eigenvalues, svd as jacobiSvd } from './matrix.ts';

export type Mat = { t: 'm'; r: number; c: number; re: number[]; im: number[] | null; cls?: 'char' | 'bool' };
export class MErr extends Error {}

export const mk = (r: number, c: number, re: number[], im: number[] | null = null, cls?: 'char' | 'bool'): Mat => {
  const m: Mat = { t: 'm', r, c, re, im: im && im.some((x) => x !== 0) ? im : null };
  if (cls) m.cls = cls;
  return m;
};
export const scalar = (x: number): Mat => ({ t: 'm', r: 1, c: 1, re: [x], im: null });
export const cscalar = (a: number, b: number): Mat => mk(1, 1, [a], [b]);
export const bool = (b: boolean | number): Mat => ({ t: 'm', r: 1, c: 1, re: [b ? 1 : 0], im: null, cls: 'bool' });
export const str = (s: string): Mat => ({ t: 'm', r: s.length ? 1 : 0, c: s.length, re: Array.from(s, (ch) => ch.codePointAt(0)!), im: null, cls: 'char' });
export const isStr = (m: Mat) => m.cls === 'char';
export const toStr = (m: Mat): string => String.fromCodePoint(...m.re.map((x) => Math.max(0, Math.round(x)))).replace(/\0/g, ' ');
export const rowVec = (v: number[]): Mat => mk(1, v.length, v);
export const colVec = (v: number[]): Mat => mk(v.length, 1, v);
export const numel = (m: Mat) => m.re.length;
export const isScalar = (m: Mat) => m.re.length === 1;
export const zeros = (r: number, c: number): Mat => mk(r, c, new Array(r * c).fill(0));
export const eye = (n: number, m = n): Mat => { const z = zeros(n, m); for (let i = 0; i < Math.min(n, m); i++) z.re[i + i * n] = 1; return z; };
export const fromRows = (A: number[][]): Mat => { const r = A.length, c = r ? A[0].length : 0, re = new Array(r * c); for (let i = 0; i < r; i++) for (let j = 0; j < c; j++) re[i + j * r] = A[i][j]; return mk(r, c, re); };
export const toRows = (A: Mat): number[][] => Array.from({ length: A.r }, (_, i) => Array.from({ length: A.c }, (_, j) => A.re[i + j * A.r]));
export const isReal = (m: Mat) => !m.im;
export const needReal = (m: Mat, what: string) => { if (m.im) throw new MErr(`${what}: complex input is not supported here.`); };
const BIG = 4e6;
export const checkSize = (r: number, c: number) => { if (!(r >= 0 && c >= 0) || !Number.isFinite(r * c)) throw new MErr('Matrix sizes must be non-negative numbers.'); if (r * c > BIG) throw new MErr(`That matrix would have ${r * c} elements; the limit here is ${BIG}.`); };

// ---------- elementwise machinery ----------
export function broadcast(A: Mat, B: Mat, opname: string): [number, number] {
  const r = A.r === B.r ? A.r : A.r === 1 ? B.r : B.r === 1 ? A.r : -1;
  const c = A.c === B.c ? A.c : A.c === 1 ? B.c : B.c === 1 ? A.c : -1;
  if (r < 0 || c < 0) throw new MErr(`Operator '${opname}': nonconformant arguments (op1 is ${A.r}x${A.c}, op2 is ${B.r}x${B.c}).`);
  return [r, c];
}
/** Apply a real binary function elementwise with implicit expansion. */
export function map2(A: Mat, B: Mat, op: string, f: (a: number, b: number) => number, cls?: 'bool'): Mat {
  if (A.re.length === 1 && B.re.length === 1) return mk(1, 1, [f(A.re[0], B.re[0])], null, cls);
  const [r, c] = broadcast(A, B, op), out = new Array(r * c);
  const sameA = A.r === r && A.c === c, sameB = B.r === r && B.c === c;
  if (sameA && sameB) for (let k = 0; k < out.length; k++) out[k] = f(A.re[k], B.re[k]);
  else for (let j = 0; j < c; j++) for (let i = 0; i < r; i++) out[i + j * r] = f(A.re[(A.r === 1 ? 0 : i) + (A.c === 1 ? 0 : j) * A.r], B.re[(B.r === 1 ? 0 : i) + (B.c === 1 ? 0 : j) * B.r]);
  return mk(r, c, out, null, cls);
}
/** Complex binary elementwise: f returns [re, im]. */
export function map2c(A: Mat, B: Mat, op: string, f: (a: number, b: number, c: number, d: number) => [number, number]): Mat {
  const [r, c] = broadcast(A, B, op), re = new Array(r * c), im = new Array(r * c);
  for (let j = 0; j < c; j++) for (let i = 0; i < r; i++) {
    const ka = (A.r === 1 ? 0 : i) + (A.c === 1 ? 0 : j) * A.r, kb = (B.r === 1 ? 0 : i) + (B.c === 1 ? 0 : j) * B.r;
    const [x, y] = f(A.re[ka], A.im ? A.im[ka] : 0, B.re[kb], B.im ? B.im[kb] : 0);
    re[i + j * r] = x; im[i + j * r] = y;
  }
  return mk(r, c, re, im);
}
export const cmul = (a: number, b: number, c: number, d: number): [number, number] => [a * c - b * d, a * d + b * c];
export const cdiv = (a: number, b: number, c: number, d: number): [number, number] => {
  if (d === 0) return [a / c, b / c];
  if (Math.abs(c) >= Math.abs(d)) { const t = d / c, den = c + d * t; return [(a + b * t) / den, (b - a * t) / den]; }
  const t = c / d, den = c * t + d; return [(a * t + b) / den, (b * t - a) / den];
};
export const cexp = (a: number, b: number): [number, number] => { const e = Math.exp(a); return b === 0 ? [e, 0] : [e * Math.cos(b), e * Math.sin(b)]; };
export const clog = (a: number, b: number): [number, number] => [Math.log(Math.hypot(a, b)), Math.atan2(b, a)];
export const csqrt = (a: number, b: number): [number, number] => {
  if (b === 0) return a >= 0 ? [Math.sqrt(a), 0] : [0, Math.sqrt(-a)];
  const m = Math.hypot(a, b), re = Math.sqrt((m + a) / 2), im = Math.sqrt((m - a) / 2);
  return [re, b < 0 ? -im : im];
};
export function cpow(a: number, b: number, c: number, d: number): [number, number] {
  if (a === 0 && b === 0) return c === 0 && d === 0 ? [1, 0] : [0, 0];
  if (d === 0 && Number.isInteger(c) && Math.abs(c) <= 64) { // repeated multiplication, exact for integer powers
    let rr = 1, ri = 0, br = a, bi = b, n = Math.abs(c);
    while (n > 0) { if (n & 1) [rr, ri] = cmul(rr, ri, br, bi); [br, bi] = cmul(br, bi, br, bi); n >>= 1; }
    return c < 0 ? cdiv(1, 0, rr, ri) : [rr, ri];
  }
  const [lr, li] = clog(a, b), [pr, pi] = cmul(lr, li, c, d);
  return cexp(pr, pi);
}
const cplx = (m: Mat) => m.im !== null;

export function binary(op: string, A: Mat, B: Mat): Mat {
  const anyC = cplx(A) || cplx(B);
  switch (op) {
    case '+': return anyC ? map2c(A, B, '+', (a, b, c, d) => [a + c, b + d]) : map2(A, B, '+', (a, b) => a + b);
    case '-': return anyC ? map2c(A, B, '-', (a, b, c, d) => [a - c, b - d]) : map2(A, B, '-', (a, b) => a - b);
    case '.*': return anyC ? map2c(A, B, '.*', cmul) : map2(A, B, '.*', (a, b) => a * b);
    case './': return anyC ? map2c(A, B, './', cdiv) : map2(A, B, './', (a, b) => a / b);
    case '.\\': return binary('./', B, A);
    case '.^': {
      if (!anyC) {
        // A negative base with a non-integer exponent gives a complex result.
        let needC = false;
        const neg = A.re.some((x) => x < 0);
        if (neg) needC = B.re.some((x) => !Number.isInteger(x));
        if (!needC) return map2(A, B, '.^', Math.pow);
      }
      return map2c(A, B, '.^', cpow);
    }
    case '==': return anyC ? map2cmp(A, B, '==', (a, b, c, d) => a === c && b === d) : map2(A, B, '==', (a, b) => (a === b ? 1 : 0), 'bool');
    case '~=': return anyC ? map2cmp(A, B, '~=', (a, b, c, d) => !(a === c && b === d)) : map2(A, B, '~=', (a, b) => (a !== b ? 1 : 0), 'bool');
    case '<': return map2(A, B, '<', (a, b) => (a < b ? 1 : 0), 'bool');
    case '<=': return map2(A, B, '<=', (a, b) => (a <= b ? 1 : 0), 'bool');
    case '>': return map2(A, B, '>', (a, b) => (a > b ? 1 : 0), 'bool');
    case '>=': return map2(A, B, '>=', (a, b) => (a >= b ? 1 : 0), 'bool');
    case '&': return map2(A, B, '&', (a, b) => (a !== 0 && b !== 0 ? 1 : 0), 'bool');
    case '|': return map2(A, B, '|', (a, b) => (a !== 0 || b !== 0 ? 1 : 0), 'bool');
  }
  throw new MErr(`Unknown operator ${op}`);
}
function map2cmp(A: Mat, B: Mat, op: string, f: (a: number, b: number, c: number, d: number) => boolean): Mat {
  const r = map2c(A, B, op, (a, b, c, d) => [f(a, b, c, d) ? 1 : 0, 0]); r.cls = 'bool'; return r;
}

export function mapUnary(A: Mat, f: (x: number) => number, cls?: 'bool'): Mat { return mk(A.r, A.c, A.re.map(f), null, cls); }
export function mapC(A: Mat, f: (a: number, b: number) => [number, number]): Mat {
  const re = new Array(A.re.length), im = new Array(A.re.length);
  for (let k = 0; k < re.length; k++) { const [x, y] = f(A.re[k], A.im ? A.im[k] : 0); re[k] = x; im[k] = y; }
  return mk(A.r, A.c, re, im);
}

// ---------- products and transposes ----------
export function transpose(A: Mat, conj: boolean): Mat {
  const re = new Array(A.re.length), im = A.im ? new Array(A.re.length) : null;
  for (let i = 0; i < A.r; i++) for (let j = 0; j < A.c; j++) { re[j + i * A.c] = A.re[i + j * A.r]; if (im) im[j + i * A.c] = conj ? -A.im![i + j * A.r] : A.im![i + j * A.r]; }
  const m = mk(A.c, A.r, re, im); if (A.cls) m.cls = A.cls; return m;
}
export function matmul(A: Mat, B: Mat): Mat {
  if (A.re.length === 1 || B.re.length === 1) return binary('.*', A, B);
  if (A.c !== B.r) throw new MErr(`Operator '*': nonconformant arguments (op1 is ${A.r}x${A.c}, op2 is ${B.r}x${B.c}).`);
  const n = A.r, m = B.c, p = A.c;
  checkSize(n, m);
  const re = new Array(n * m).fill(0);
  if (!A.im && !B.im) {
    for (let j = 0; j < m; j++) for (let k = 0; k < p; k++) { const b = B.re[k + j * p]; if (b === 0) continue; for (let i = 0; i < n; i++) re[i + j * n] += A.re[i + k * n] * b; }
    return mk(n, m, re);
  }
  const im = new Array(n * m).fill(0);
  for (let j = 0; j < m; j++) for (let k = 0; k < p; k++) {
    const br = B.re[k + j * p], bi = B.im ? B.im[k + j * p] : 0;
    for (let i = 0; i < n; i++) { const ar = A.re[i + k * n], ai = A.im ? A.im[i + k * n] : 0; re[i + j * n] += ar * br - ai * bi; im[i + j * n] += ar * bi + ai * br; }
  }
  return mk(n, m, re, im);
}

// ---------- LU, solve, inverse, determinant (complex capable) ----------
type LUc = { n: number; re: number[]; im: number[]; piv: number[]; sign: number; singular: boolean; rcondBad: boolean };
export function luFactor(A: Mat): LUc {
  const n = A.r;
  const re = A.re.slice(), im = A.im ? A.im.slice() : new Array(n * n).fill(0), piv = Array.from({ length: n }, (_, i) => i);
  let sign = 1, singular = false;
  const at = (i: number, j: number) => i + j * n;
  let maxd = 0, mind = Infinity;
  for (let k = 0; k < n; k++) {
    let p = k, best = -1;
    for (let i = k; i < n; i++) { const v = Math.abs(re[at(i, k)]) + Math.abs(im[at(i, k)]); if (v > best) { best = v; p = i; } }
    if (best === 0) { singular = true; continue; }
    if (p !== k) {
      for (let j = 0; j < n; j++) { [re[at(k, j)], re[at(p, j)]] = [re[at(p, j)], re[at(k, j)]]; [im[at(k, j)], im[at(p, j)]] = [im[at(p, j)], im[at(k, j)]]; }
      [piv[k], piv[p]] = [piv[p], piv[k]]; sign = -sign;
    }
    maxd = Math.max(maxd, best); mind = Math.min(mind, best);
    const pr = re[at(k, k)], pi = im[at(k, k)];
    for (let i = k + 1; i < n; i++) {
      const [lr, li] = cdiv(re[at(i, k)], im[at(i, k)], pr, pi);
      re[at(i, k)] = lr; im[at(i, k)] = li;
      if (lr === 0 && li === 0) continue;
      for (let j = k + 1; j < n; j++) { const [xr, xi] = cmul(lr, li, re[at(k, j)], im[at(k, j)]); re[at(i, j)] -= xr; im[at(i, j)] -= xi; }
    }
  }
  return { n, re, im, piv, sign, singular, rcondBad: singular || mind < maxd * 1e-16 };
}
function luSolve(F: LUc, B: Mat): Mat {
  const n = F.n, m = B.c, xr = new Array(n * m), xi = new Array(n * m);
  for (let j = 0; j < m; j++) {
    const yr: number[] = new Array(n), yi: number[] = new Array(n);
    for (let i = 0; i < n; i++) { yr[i] = B.re[F.piv[i] + j * n]; yi[i] = B.im ? B.im[F.piv[i] + j * n] : 0; }
    for (let i = 0; i < n; i++) for (let k = 0; k < i; k++) { const [a, b] = cmul(F.re[i + k * n], F.im[i + k * n], yr[k], yi[k]); yr[i] -= a; yi[i] -= b; }
    for (let i = n - 1; i >= 0; i--) {
      for (let k = i + 1; k < n; k++) { const [a, b] = cmul(F.re[i + k * n], F.im[i + k * n], yr[k], yi[k]); yr[i] -= a; yi[i] -= b; }
      [yr[i], yi[i]] = cdiv(yr[i], yi[i], F.re[i + i * n], F.im[i + i * n]);
    }
    for (let i = 0; i < n; i++) { xr[i + j * n] = yr[i]; xi[i + j * n] = yi[i]; }
  }
  return mk(n, m, xr, xi);
}
export type Warn = (s: string) => void;
export function det(A: Mat): Mat {
  if (A.r !== A.c) throw new MErr('det: A must be a square matrix.');
  if (A.r === 0) return scalar(1);
  const F = luFactor(A);
  let dr = F.sign, di = 0;
  for (let i = 0; i < F.n; i++) [dr, di] = cmul(dr, di, F.re[i + i * F.n], F.im[i + i * F.n]);
  return F.singular ? scalar(0) : mk(1, 1, [dr], [di]);
}
export function inv(A: Mat, warn?: Warn): Mat {
  if (A.r !== A.c) throw new MErr('inverse: argument must be a square matrix.');
  const F = luFactor(A);
  if (F.singular) { warn?.('Warning: Matrix is singular to working precision.'); return mk(A.r, A.c, new Array(A.r * A.c).fill(Infinity)); }
  if (F.rcondBad) warn?.('Warning: Matrix is close to singular or badly scaled. Results may be inaccurate.');
  return luSolve(F, eye(A.r));
}
/** MATLAB's A \ B: LU for square, least squares by Householder QR otherwise (minimum norm when under-determined). */
export function solve(A: Mat, B: Mat, warn?: Warn): Mat {
  if (A.re.length === 1) return binary('./', B, A);
  if (A.r !== B.r) throw new MErr(`Operator '\\': nonconformant arguments (op1 is ${A.r}x${A.c}, op2 is ${B.r}x${B.c}).`);
  if (A.r === A.c) {
    const F = luFactor(A);
    if (F.singular) { warn?.('Warning: Matrix is singular to working precision.'); return mk(A.c, B.c, new Array(A.c * B.c).fill(Infinity)); }
    if (F.rcondBad) warn?.('Warning: Matrix is close to singular or badly scaled. Results may be inaccurate.');
    return luSolve(F, B);
  }
  needReal(A, 'A\\b'); needReal(B, 'A\\b');
  if (A.r > A.c) return lstsq(A, B);
  // under-determined: minimum-norm x = A' (A A')^-1 b via QR of A'
  const { Q, R } = qrFull(transpose(A, false)); // A' = Q R, A = R' Q'
  const k = A.r, Rk = sub(R, 0, k, 0, k), Qk = sub(Q, 0, A.c, 0, k);
  const y = triSolve(transpose(Rk, false), B, false);
  return matmul(Qk, y);
}
const sub = (A: Mat, r0: number, r1: number, c0: number, c1: number): Mat => { const re: number[] = []; for (let j = c0; j < c1; j++) for (let i = r0; i < r1; i++) re.push(A.re[i + j * A.r]); return mk(r1 - r0, c1 - c0, re); };
function triSolve(T: Mat, B: Mat, upper: boolean): Mat {
  const n = T.r, out = B.re.slice();
  for (let j = 0; j < B.c; j++) {
    if (upper) for (let i = n - 1; i >= 0; i--) { let s = out[i + j * n]; for (let k = i + 1; k < n; k++) s -= T.re[i + k * n] * out[k + j * n]; out[i + j * n] = s / T.re[i + i * n]; }
    else for (let i = 0; i < n; i++) { let s = out[i + j * n]; for (let k = 0; k < i; k++) s -= T.re[i + k * n] * out[k + j * n]; out[i + j * n] = s / T.re[i + i * n]; }
  }
  return mk(n, B.c, out);
}
function lstsq(A: Mat, B: Mat): Mat {
  const { Q, R } = qrFull(A), n = A.c;
  const QtB = matmul(transpose(Q, false), B);
  const Rn = sub(R, 0, n, 0, n);
  for (let i = 0; i < n; i++) if (Math.abs(Rn.re[i + i * n]) < 1e-13 * Math.abs(Rn.re[0] || 1)) {
    // rank deficient: fall back to the pseudo-inverse
    return matmul(pinv(A), B);
  }
  return triSolve(Rn, sub(QtB, 0, n, 0, B.c), true);
}

// ---------- QR, LU (matrix form), Cholesky, SVD, pinv, eig ----------
/** Householder QR with LAPACK's sign convention: Q is m x m, R is m x n. */
export function qrFull(A: Mat): { Q: Mat; R: Mat } {
  needReal(A, 'qr');
  const m = A.r, n = A.c, R = A.re.slice(), Q = eye(m).re;
  for (let c = 0; c < Math.min(m - 1, n); c++) {
    let alpha = 0;
    for (let i = c; i < m; i++) alpha += R[i + c * m] ** 2;
    alpha = Math.sqrt(alpha);
    if (alpha === 0) continue;
    if (R[c + c * m] >= 0) alpha = -alpha;
    const v = new Array(m).fill(0);
    v[c] = R[c + c * m] - alpha;
    for (let i = c + 1; i < m; i++) v[i] = R[i + c * m];
    const vv = v.reduce((s, x) => s + x * x, 0);
    if (vv === 0) continue;
    for (let j = 0; j < n; j++) { let s = 0; for (let i = c; i < m; i++) s += v[i] * R[i + j * m]; s = (2 * s) / vv; for (let i = c; i < m; i++) R[i + j * m] -= s * v[i]; }
    for (let i = 0; i < m; i++) { let s = 0; for (let j = c; j < m; j++) s += Q[i + j * m] * v[j]; s = (2 * s) / vv; for (let j = c; j < m; j++) Q[i + j * m] -= s * v[j]; }
    for (let i = c + 1; i < m; i++) R[i + c * m] = 0;
  }
  return { Q: mk(m, m, Q), R: mk(m, n, R) };
}
export function luMat(A: Mat): { L: Mat; U: Mat; P: Mat } {
  if (A.r !== A.c) throw new MErr('lu: only square matrices are supported here.');
  const F = luFactor(A), n = F.n, L = eye(n), U = zeros(n, n), Li = zeros(n, n), Ui = zeros(n, n), P = zeros(n, n);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    if (i > j) { L.re[i + j * n] = F.re[i + j * n]; Li.re[i + j * n] = F.im[i + j * n]; } else { U.re[i + j * n] = F.re[i + j * n]; Ui.re[i + j * n] = F.im[i + j * n]; }
  }
  for (let i = 0; i < n; i++) P.re[i + F.piv[i] * n] = 1;
  return { L: mk(n, n, L.re, Li.re), U: mk(n, n, U.re, Ui.re), P };
}
export function chol(A: Mat): Mat {
  needReal(A, 'chol');
  if (A.r !== A.c) throw new MErr('chol: A must be a square matrix.');
  const n = A.r, R = new Array(n * n).fill(0);
  for (let j = 0; j < n; j++) {
    let s = A.re[j + j * n];
    for (let k = 0; k < j; k++) s -= R[k + j * n] ** 2;
    if (!(s > 0)) throw new MErr('chol: input matrix must be positive definite.');
    R[j + j * n] = Math.sqrt(s);
    for (let i = j + 1; i < n; i++) { let t = A.re[j + i * n]; for (let k = 0; k < j; k++) t -= R[k + j * n] * R[k + i * n]; R[j + i * n] = t / R[j + j * n]; }
  }
  return mk(n, n, R);
}
export function svdThin(A: Mat): { U: Mat; S: number[]; V: Mat } {
  needReal(A, 'svd');
  if (A.re.length === 0) return { U: zeros(A.r, 0), S: [], V: zeros(A.c, 0) };
  const r = jacobiSvd(toRows(A));
  return { U: fromRows(r.U), S: r.S, V: fromRows(r.V) };
}
export function svals(A: Mat): number[] {
  if (!A.im) return svdThin(A).S;
  // a complex matrix: its singular values are those of the real embedding [Re -Im; Im Re], each appearing twice
  const m = A.r, n = A.c, E = zeros(2 * m, 2 * n);
  for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) { const re = A.re[i + j * m], im = A.im[i + j * m]; E.re[i + j * 2 * m] = re; E.re[i + m + (j + n) * 2 * m] = re; E.re[i + m + j * 2 * m] = im; E.re[i + (j + n) * 2 * m] = -im; }
  return svdThin(E).S.filter((_, k) => k % 2 === 0);
}
export function rank(A: Mat, tol?: number): number {
  const s = svals(A); if (!s.length) return 0;
  const t = tol ?? Math.max(A.r, A.c) * s[0] * 2.220446049250313e-16;
  return s.filter((x) => x > t).length;
}
export function pinv(A: Mat): Mat {
  const { U, S, V } = svdThin(A), tol = Math.max(A.r, A.c) * (S[0] ?? 0) * 2.220446049250313e-16;
  const Si = zeros(S.length, S.length); S.forEach((s, i) => { Si.re[i + i * S.length] = s > tol ? 1 / s : 0; });
  return matmul(matmul(V, Si), transpose(U, false));
}
export function eigSymmetric(A: Mat): { values: number[]; vectors: Mat } {
  const n = A.r, a = toRows(A), v = toRows(eye(n));
  for (let sweep = 0; sweep < 80; sweep++) {
    let off = 0, tot = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { tot += a[i][j] ** 2; if (i !== j) off += a[i][j] ** 2; }
    if (off <= 1e-32 * tot || off === 0) break;
    for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
      if (Math.abs(a[p][q]) < 1e-300) continue;
      const th = (a[q][q] - a[p][p]) / (2 * a[p][q]), t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), s = t * c;
      for (let k = 0; k < n; k++) { const kp = a[k][p], kq = a[k][q]; a[k][p] = c * kp - s * kq; a[k][q] = s * kp + c * kq; }
      for (let k = 0; k < n; k++) { const pk = a[p][k], qk = a[q][k]; a[p][k] = c * pk - s * qk; a[q][k] = s * pk + c * qk; }
      for (let k = 0; k < n; k++) { const kp = v[k][p], kq = v[k][q]; v[k][p] = c * kp - s * kq; v[k][q] = s * kp + c * kq; }
    }
  }
  const idx = a.map((_, i) => i).sort((i, j) => a[i][i] - a[j][j]);
  const V = zeros(n, n);
  idx.forEach((src, dst) => {
    // sign convention: make the largest component of each vector... leave as computed but normalise so the first nonzero is negative like LAPACK often gives is not guaranteed
    for (let i = 0; i < n; i++) V.re[i + dst * n] = v[i][src];
  });
  return { values: idx.map((i) => a[i][i]), vectors: V };
}
export const isSymmetric = (A: Mat) => { if (A.r !== A.c || A.im) return false; for (let i = 0; i < A.r; i++) for (let j = i + 1; j < A.c; j++) if (Math.abs(A.re[i + j * A.r] - A.re[j + i * A.r]) > 1e-14 * (Math.abs(A.re[i + j * A.r]) + Math.abs(A.re[j + i * A.r]) + 1e-300)) return false; return true; };

/** Eigenvalues of a real square matrix (complex pairs allowed), sorted by real part then imaginary part. */
export function eigvals(A: Mat): { re: number[]; im: number[] } {
  needReal(A, 'eig');
  if (A.r !== A.c) throw new MErr('eig: argument must be a square matrix.');
  if (A.re.some((x) => !Number.isFinite(x))) throw new MErr('eig: matrix contains Inf or NaN.');
  if (A.r === 0) return { re: [], im: [] };
  if (isSymmetric(A)) return { re: eigSymmetric(A).values, im: new Array(A.r).fill(0) };
  const ev = eigenvalues(toRows(A));
  // clean up tiny imaginary parts of real eigenvalues
  const scale = Math.max(1e-300, ...A.re.map(Math.abs));
  const z = ev.map((e) => ({ re: e.re, im: Math.abs(e.im) < 1e-13 * scale ? 0 : e.im }));
  z.sort((a, b) => a.re - b.re || a.im - b.im);
  return { re: z.map((e) => e.re), im: z.map((e) => e.im) };
}
export function eigFull(A: Mat): { V: Mat; D: Mat } {
  const n = A.r;
  if (isSymmetric(A)) {
    const { values, vectors } = eigSymmetric(A), D = zeros(n, n);
    values.forEach((v, i) => { D.re[i + i * n] = v; });
    return { V: vectors, D };
  }
  const ev = eigvals(A), Vr = zeros(n, n), Vi = zeros(n, n), Dr = zeros(n, n), Di = zeros(n, n);
  const scale = Math.max(1e-300, ...A.re.map(Math.abs));
  const found: { lr: number; li: number; vr: number[]; vi: number[] }[] = [];
  for (let k = 0; k < n; k++) {
    const lr = ev.re[k], li = ev.im[k];
    const sh = mk(n, n, A.re.map((x, idx) => (idx % (n + 1) === 0 ? x - (lr + scale * 1e-10) : x)), (() => { const im = new Array(n * n).fill(0); for (let i = 0; i < n; i++) im[i + i * n] = -(li + (li === 0 ? 0 : scale * 1e-10)); return im; })());
    const F = luFactor(sh);
    let xr = new Array(n), xi = new Array(n).fill(0);
    const same = found.filter((f) => Math.abs(f.lr - lr) < 1e-8 * scale && Math.abs(f.li - li) < 1e-8 * scale);
    for (let i = 0; i < n; i++) xr[i] = Math.sin(1.7 * (i + 1) + 0.9 * (k + 1)) + 1.3;
    for (let it = 0; it < 4; it++) {
      for (const f of same) { // stay orthogonal to vectors already found for the same value
        let pr = 0, pi = 0; for (let i = 0; i < n; i++) { pr += f.vr[i] * xr[i] + f.vi[i] * xi[i]; pi += f.vr[i] * xi[i] - f.vi[i] * xr[i]; }
        for (let i = 0; i < n; i++) { xr[i] -= pr * f.vr[i] - pi * f.vi[i]; xi[i] -= pr * f.vi[i] + pi * f.vr[i]; }
      }
      const y = luSolve(F, mk(n, 1, xr, xi));
      xr = y.re; xi = y.im ?? new Array(n).fill(0);
      const nn = Math.hypot(...xr, ...xi) || 1; xr = xr.map((x) => x / nn); xi = xi.map((x) => x / nn);
    }
    // make the component of largest size real (stable phase)
    let big = 0; for (let i = 1; i < n; i++) if (Math.hypot(xr[i], xi[i]) > Math.hypot(xr[big], xi[big]) + 1e-12) big = i;
    const pr = xr[big], pi = xi[big], pm = Math.hypot(pr, pi) || 1;
    for (let i = 0; i < n; i++) { const [a, b] = cdiv(xr[i], xi[i], pr / pm, pi / pm); xr[i] = a; xi[i] = b; }
    found.push({ lr, li, vr: xr, vi: xi });
    for (let i = 0; i < n; i++) { Vr.re[i + k * n] = xr[i]; Vi.re[i + k * n] = Math.abs(xi[i]) < 1e-14 ? 0 : xi[i]; }
    Dr.re[k + k * n] = lr; Di.re[k + k * n] = li;
  }
  return { V: mk(n, n, Vr.re, Vi.re), D: mk(n, n, Dr.re, Di.re) };
}

export function expm(A: Mat): Mat {
  if (A.r !== A.c) throw new MErr('expm: A must be a square matrix.');
  const n = A.r;
  if (n === 0) return A;
  let nrm = 0; for (let j = 0; j < n; j++) { let s = 0; for (let i = 0; i < n; i++) s += Math.hypot(A.re[i + j * n], A.im ? A.im[i + j * n] : 0); nrm = Math.max(nrm, s); }
  const sq = nrm > 0.25 ? Math.max(0, Math.ceil(Math.log2(nrm / 0.25))) : 0;
  const sc = 1 / 2 ** sq, As = mk(n, n, A.re.map((x) => x * sc), A.im ? A.im.map((x) => x * sc) : null);
  let term = eye(n), sum = eye(n);
  for (let k = 1; k <= 22; k++) { term = matmul(term, As); term = mk(n, n, term.re.map((x) => x / k), term.im ? term.im.map((x) => x / k) : null); sum = binary('+', sum, term); }
  // Upper triangular input: repeated squaring multiplies the rounding error of the diagonal 2^sq times (an error of about 1e-8 for
  // [-2000 1e7; 0 3]), so the diagonal and first superdiagonal of exp(A 2^(i-sq)) are rewritten with their exact formulas
  // (Al-Mohy and Higham 2009, section on triangular matrices) after every squaring.
  let tri = !A.im && n >= 2; for (let j = 0; j < n && tri; j++) for (let i = j + 1; i < n; i++) if (A.re[i + j * n] !== 0) { tri = false; break; }
  const fixTri = (t: number) => {
    for (let j = 0; j < n; j++) sum.re[j + j * n] = Math.exp(A.re[j + j * n] * t);
    for (let j = 0; j + 1 < n; j++) {
      const l1 = A.re[j + j * n] * t, l2 = A.re[j + 1 + (j + 1) * n] * t, diff = Math.abs(l1 - l2), top = Math.max(l1, l2);
      const dd = diff < 1e-8 ? Math.exp((l1 + l2) / 2) : (Math.exp(top) * -Math.expm1(-diff)) / diff; // (e^l1 - e^l2)/(l1 - l2), without overflow
      sum.re[j + (j + 1) * n] = A.re[j + (j + 1) * n] * t * dd;
    }
  };
  if (tri) fixTri(sc);
  for (let i = 0; i < sq; i++) { sum = matmul(sum, sum); if (tri) fixTri(sc * 2 ** (i + 1)); }
  return sum;
}
export function mpower(A: Mat, p: number, warn?: Warn): Mat {
  if (A.r !== A.c) throw new MErr('for x^y, only square matrix arguments are permitted and one argument must be scalar. Use .^ for elementwise power.');
  if (!Number.isInteger(p)) throw new MErr('A^p with a non-integer power p is not supported; use expm(p*logm(A)) is not available either. Use .^ for elementwise power.');
  let base = p < 0 ? inv(A, warn) : A, n = Math.abs(p), res = eye(A.r);
  while (n > 0) { if (n & 1) res = matmul(res, base); base = matmul(base, base); n = Math.floor(n / 2); }
  return res;
}
export function kron(A: Mat, B: Mat): Mat {
  const r = A.r * B.r, c = A.c * B.c; checkSize(r, c);
  const re = new Array(r * c), im = new Array(r * c);
  for (let i = 0; i < A.r; i++) for (let j = 0; j < A.c; j++) for (let k = 0; k < B.r; k++) for (let l = 0; l < B.c; l++) {
    const [x, y] = cmul(A.re[i + j * A.r], A.im ? A.im[i + j * A.r] : 0, B.re[k + l * B.r], B.im ? B.im[k + l * B.r] : 0);
    re[i * B.r + k + (j * B.c + l) * r] = x; im[i * B.r + k + (j * B.c + l) * r] = y;
  }
  return mk(r, c, re, im);
}

// ---------- polynomials and interpolation ----------
export function polyfit(x: number[], y: number[], n: number): Mat {
  if (x.length !== y.length) throw new MErr('polyfit: X and Y must be vectors of the same size.');
  if (n < 0 || !Number.isInteger(n)) throw new MErr('polyfit: N must be a non-negative integer.');
  const m = x.length, V = zeros(m, n + 1);
  for (let i = 0; i < m; i++) for (let j = 0; j <= n; j++) V.re[i + j * m] = x[i] ** (n - j);
  return transpose(lstsq(V, colVec(y)), false);
}
export function polyval(p: number[], x: number): number { let s = 0; for (const c of p) s = s * x + c; return s; }
export function polyvalC(p: number[], a: number, b: number): [number, number] { let sr = 0, si = 0; for (const c of p) { [sr, si] = cmul(sr, si, a, b); sr += c; } return [sr, si]; }
export function roots(p: number[]): Mat {
  let q = p.slice(); while (q.length && q[0] === 0) q.shift();
  let nz = 0; while (q.length && q[q.length - 1] === 0) { q.pop(); nz++; }
  const n = q.length - 1;
  if (n < 1) return nz ? zeros(nz, 1) : zeros(0, 0);
  const C = zeros(n, n);
  for (let j = 0; j < n; j++) C.re[0 + j * n] = -q[j + 1] / q[0];
  for (let i = 1; i < n; i++) C.re[i + (i - 1) * n] = 1;
  const ev = n === 1 ? { re: [C.re[0]], im: [0] } : (() => { const z = eigenvalues(toRows(C)); return { re: z.map((e) => e.re), im: z.map((e) => e.im) }; })();
  // sort like MATLAB roughly: descending real part
  const idx = ev.re.map((_, i) => i).sort((a, b) => ev.re[b] - ev.re[a] || ev.im[b] - ev.im[a]);
  const re = idx.map((i) => ev.re[i]).concat(new Array(nz).fill(0)), im = idx.map((i) => (Math.abs(ev.im[i]) < 1e-12 * Math.max(1, Math.abs(ev.re[i])) ? 0 : ev.im[i])).concat(new Array(nz).fill(0));
  return mk(re.length, 1, re, im);
}
export function conv(a: number[], b: number[]): number[] { const o = new Array(a.length + b.length - 1).fill(0); a.forEach((x, i) => b.forEach((y, j) => { o[i + j] += x * y; })); return o; }
export function deconv(b: number[], a: number[]): { q: number[]; r: number[] } {
  if (a[0] === 0) throw new MErr('deconv: divisor cannot be zero.');
  if (b.length < a.length) return { q: [0], r: b.slice() };
  const r = b.slice(), q = new Array(b.length - a.length + 1).fill(0);
  for (let i = 0; i < q.length; i++) { q[i] = r[i] / a[0]; for (let j = 0; j < a.length; j++) r[i + j] -= q[i] * a[j]; }
  return { q, r };
}
/** Not-a-knot cubic spline (MATLAB's spline, scipy CubicSpline default): returns the evaluator. */
export function splineFn(x: number[], y: number[]): (t: number) => number {
  const n = x.length;
  if (n < 2) throw new MErr('spline: need at least two points.');
  const h = x.slice(1).map((v, i) => v - x[i]), d = y.slice(1).map((v, i) => (v - y[i]) / h[i]);
  if (n === 2) return (t) => y[0] + d[0] * (t - x[0]);
  if (n === 3) { // parabola through three points
    const c2 = (d[1] - d[0]) / (x[2] - x[0]);
    return (t) => y[0] + d[0] * (t - x[0]) + c2 * (t - x[0]) * (t - x[1]);
  }
  // unknown slopes s_i with not-a-knot ends
  const A = zeros(n, n), b = new Array(n).fill(0);
  A.re[0 + 0 * n] = h[1]; A.re[0 + 1 * n] = h[0] + h[1]; b[0] = ((2 * h[1] + 3 * h[0]) * h[1] * d[0] + h[0] ** 2 * d[1]) / (h[0] + h[1]);
  for (let i = 1; i < n - 1; i++) { A.re[i + (i - 1) * n] = h[i]; A.re[i + i * n] = 2 * (h[i - 1] + h[i]); A.re[i + (i + 1) * n] = h[i - 1]; b[i] = 3 * (h[i] * d[i - 1] + h[i - 1] * d[i]); }
  A.re[n - 1 + (n - 2) * n] = h[n - 2] + h[n - 3]; A.re[n - 1 + (n - 1) * n] = h[n - 3];
  b[n - 1] = (h[n - 2] ** 2 * d[n - 3] + (2 * h[n - 3] + 3 * h[n - 2]) * h[n - 3] * d[n - 2]) / (h[n - 2] + h[n - 3]);
  const s = luSolve(luFactor(A), colVec(b)).re;
  return (t) => {
    let i = 0; while (i < n - 2 && t > x[i + 1]) i++;
    const hh = h[i], u = t - x[i], c = (3 * d[i] - 2 * s[i] - s[i + 1]) / hh, e = (s[i] + s[i + 1] - 2 * d[i]) / (hh * hh);
    return y[i] + s[i] * u + c * u * u + e * u * u * u;
  };
}
export function interp1(x: number[], y: number[], xi: number[], method: string, extrap: boolean | number): number[] {
  const n = x.length;
  if (n !== y.length) throw new MErr('interp1: X and Y must be vectors of the same length.');
  const idx = x.map((_, i) => i).sort((a, b) => x[a] - x[b]);
  const xs = idx.map((i) => x[i]), ys = idx.map((i) => y[i]);
  for (let i = 1; i < n; i++) if (xs[i] === xs[i - 1]) throw new MErr('interp1: the sample points must be distinct.');
  const sp = method === 'spline' || method === 'cubic' || method === 'pchip' ? splineFn(xs, ys) : null;
  return xi.map((t) => {
    if (Number.isNaN(t)) return NaN;
    if ((t < xs[0] || t > xs[n - 1]) && extrap !== true) return typeof extrap === 'number' ? extrap : NaN;
    if (sp) return sp(t);
    let lo = 0, hi = n - 1; while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (xs[mid] <= t) lo = mid; else hi = mid; }
    if (t < xs[0]) { lo = 0; hi = 1; } if (t > xs[n - 1]) { lo = n - 2; hi = n - 1; }
    if (method === 'nearest') return t - xs[lo] < xs[hi] - t ? ys[lo] : ys[hi];
    if (method === 'previous') return t >= xs[hi] ? ys[hi] : ys[lo];
    if (method === 'next') return t <= xs[lo] ? ys[lo] : ys[hi];
    return ys[lo] + ((ys[hi] - ys[lo]) * (t - xs[lo])) / (xs[hi] - xs[lo]);
  });
}

// ---------- scalar-function numerics ----------
export function fzero(f: (x: number) => number, x0: number, x1?: number): { x: number; fval: number; flag: number } {
  let a: number, b: number, fa: number, fb: number;
  if (x1 !== undefined) { a = x0; b = x1; fa = f(a); fb = f(b); }
  else {
    // search outwards for a sign change (MATLAB's strategy)
    a = x0; fa = f(a);
    if (fa === 0) return { x: a, fval: 0, flag: 1 };
    const dx = a === 0 ? 1 : Math.abs(a) * 0.025;
    b = a; fb = fa;
    let found = false;
    for (const s of [-1, 1]) for (const m of [1, Math.SQRT2, 2, 2 * Math.SQRT2, 4, 4 * Math.SQRT2, 8, 8 * Math.SQRT2, 16, 16 * Math.SQRT2, 32, 64, 128, 256, 512, 1024, 4096, 1e5, 1e7, 1e9, 1e12]) {
      const t = a + s * dx * m, ft = f(t);
      if (Math.sign(ft) !== Math.sign(fa) || ft === 0) { b = t; fb = ft; found = true; break; }
    }
    if (!found) throw new MErr('fzero: could not find an interval around the starting point where the function changes sign.');
  }
  if (fa === 0) return { x: a, fval: 0, flag: 1 };
  if (fb === 0) return { x: b, fval: 0, flag: 1 };
  if (Math.sign(fa) === Math.sign(fb)) throw new MErr('fzero: the function values at the interval endpoints must differ in sign.');
  // Brent's method
  let c = a, fc = fa, d = b - a, e = d;
  for (let it = 0; it < 200; it++) {
    if (Math.sign(fb) === Math.sign(fc)) { c = a; fc = fa; d = b - a; e = d; }
    if (Math.abs(fc) < Math.abs(fb)) { a = b; b = c; c = a; fa = fb; fb = fc; fc = fa; }
    const tol = 2 * 2.220446049250313e-16 * Math.abs(b), m = 0.5 * (c - b);
    if (Math.abs(m) <= tol || fb === 0) return { x: b, fval: fb, flag: 1 };
    if (Math.abs(e) < tol || Math.abs(fa) <= Math.abs(fb)) { d = m; e = m; }
    else {
      let p: number, q: number, r: number; const s = fb / fa;
      if (a === c) { p = 2 * m * s; q = 1 - s; }
      else { q = fa / fc; r = fb / fc; p = s * (2 * m * q * (q - r) - (b - a) * (r - 1)); q = (q - 1) * (r - 1) * (s - 1); }
      if (p > 0) q = -q; else p = -p;
      if (2 * p < Math.min(3 * m * q - Math.abs(tol * q), Math.abs(e * q))) { e = d; d = p / q; } else { d = m; e = m; }
    }
    a = b; fa = fb;
    b += Math.abs(d) > tol ? d : m > 0 ? tol : -tol;
    fb = f(b);
  }
  return { x: b, fval: fb, flag: 1 };
}
export function fminsearch(f: (x: number[]) => number, x0: number[], tolX = 1e-4, tolF = 1e-4, maxIter?: number): { x: number[]; fval: number; iters: number; flag: number } {
  // Lagarias et al. Nelder-Mead with MATLAB's initial simplex (5% perturbation) and stopping rule
  const n = x0.length, maxit = maxIter ?? 200 * n;
  const P: number[][] = [x0.slice()];
  for (let i = 0; i < n; i++) { const p = x0.slice(); p[i] = p[i] !== 0 ? p[i] * 1.05 : 0.00025; P.push(p); }
  let F = P.map(f), it = 0;
  const order = () => { const idx = F.map((_, i) => i).sort((a, b) => F[a] - F[b]); const P2 = idx.map((i) => P[i]), F2 = idx.map((i) => F[i]); for (let i = 0; i <= n; i++) { P[i] = P2[i]; F[i] = F2[i]; } };
  order();
  while (it < maxit) {
    let dx = 0, df = 0; for (let i = 1; i <= n; i++) { for (let k = 0; k < n; k++) dx = Math.max(dx, Math.abs(P[i][k] - P[0][k])); df = Math.max(df, Math.abs(F[i] - F[0])); }
    if (dx <= tolX && df <= tolF) break;
    it++;
    const cen = new Array(n).fill(0); for (let i = 0; i < n; i++) for (let k = 0; k < n; k++) cen[k] += P[i][k] / n;
    const pt = (t: number) => cen.map((c, k) => c + t * (P[n][k] - c));
    const xr = pt(-1), fr = f(xr);
    if (fr < F[0]) { const xe = pt(-2), fe = f(xe); if (fe < fr) { P[n] = xe; F[n] = fe; } else { P[n] = xr; F[n] = fr; } }
    else if (fr < F[n - 1]) { P[n] = xr; F[n] = fr; }
    else {
      let ok = false;
      if (fr < F[n]) { const xc = pt(-0.5), fc = f(xc); if (fc <= fr) { P[n] = xc; F[n] = fc; ok = true; } }
      else { const xc = pt(0.5), fc = f(xc); if (fc < F[n]) { P[n] = xc; F[n] = fc; ok = true; } }
      if (!ok) for (let i = 1; i <= n; i++) { P[i] = P[i].map((v, k) => P[0][k] + 0.5 * (v - P[0][k])); F[i] = f(P[i]); }
    }
    order();
  }
  return { x: P[0], fval: F[0], iters: it, flag: it >= maxit ? 0 : 1 };
}
const GK_X = [0.991455371120813, 0.949107912342759, 0.864864423359769, 0.741531185599394, 0.586087235467691, 0.405845151377397, 0.207784955007898, 0];
const GK_WK = [0.022935322010529, 0.063092092629979, 0.104790010322250, 0.140653259715525, 0.169004726639267, 0.190350578064785, 0.204432940075298, 0.209482141084728];
const GK_WG = [0, 0.129484966168870, 0, 0.279705391489277, 0, 0.381830050505119, 0, 0.417959183673469];
export function integrate(f: (x: number) => number, a: number, b: number, tol = 1e-10, depth = 0): number {
  if (a === b) return 0;
  // map infinite limits
  if (!Number.isFinite(a) || !Number.isFinite(b)) {
    if (a === -Infinity && b === Infinity) return integrate((t) => { const x = t / (1 - t * t); return f(x) * (1 + t * t) / (1 - t * t) ** 2; }, -1, 1, tol);
    if (b === Infinity) return integrate((t) => f(a + t / (1 - t)) / (1 - t) ** 2, 0, 1, tol);
    if (a === -Infinity) return integrate((t) => f(b - (1 - t) / t) / (t * t), 0, 1, tol);
  }
  const seg = (lo: number, hi: number) => {
    const c = (lo + hi) / 2, h = (hi - lo) / 2; let K = 0, G = 0;
    for (let i = 0; i < 8; i++) {
      const dx = h * GK_X[i];
      const s = i === 7 ? f(c) : f(c - dx) + f(c + dx);
      K += GK_WK[i] * s; G += GK_WG[i] * s;
    }
    return [K * h, Math.abs((K - G) * h)];
  };
  const rec = (lo: number, hi: number, whole: number[], d: number): number => {
    if (!(whole[1] > Math.max(tol * Math.abs(whole[0]), 1e-14)) || d > 40) return whole[0];
    const m = (lo + hi) / 2, L = seg(lo, m), R = seg(m, hi);
    return rec(lo, m, L, d + 1) + rec(m, hi, R, d + 1);
  };
  void depth;
  const s0 = seg(a, b); let N = 4, tot = 0; const w = (b - a) / N;
  void s0;
  for (let i = 0; i < N; i++) { const lo = a + i * w, hi = lo + w; tot += rec(lo, hi, seg(lo, hi), 0); }
  return tot;
}
