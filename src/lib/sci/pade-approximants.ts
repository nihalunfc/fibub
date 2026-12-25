// Padé approximants: Taylor coefficients of a typed formula (truncated power-series arithmetic, no numerical
// differentiation), the [L/M] rational approximant, its poles and zeros, evaluation, and the Padé table.
// Pure maths, no DOM.
import { parse, ExprError, type Node } from './expr.ts';

export class PadeError extends Error {}

// ---------- truncated power series: arrays of length N+1 ----------
type Ser = number[];
const mul = (a: Ser, b: Ser): Ser => { const n = a.length, r = new Array(n).fill(0); for (let i = 0; i < n; i++) { if (a[i] === 0) continue; for (let j = 0; i + j < n; j++) r[i + j] += a[i] * b[j]; } return r; };
const add = (a: Ser, b: Ser): Ser => a.map((v, i) => v + b[i]);
const sub = (a: Ser, b: Ser): Ser => a.map((v, i) => v - b[i]);
const scale = (a: Ser, k: number): Ser => a.map((v) => v * k);
const konst = (c: number, n: number): Ser => { const r = new Array(n).fill(0); r[0] = c; return r; };
function inv(a: Ser): Ser {
  if (a[0] === 0) throw new PadeError('The formula has a pole or zero of the denominator at the centre, so it has no Taylor series there.');
  const n = a.length, r = new Array(n).fill(0); r[0] = 1 / a[0];
  for (let k = 1; k < n; k++) { let s = 0; for (let j = 1; j <= k; j++) s += a[j] * r[k - j]; r[k] = -s / a[0]; }
  return r;
}
function expS(a: Ser): Ser { // b' = a' b
  const n = a.length, b = new Array(n).fill(0); b[0] = Math.exp(a[0]);
  for (let k = 1; k < n; k++) { let s = 0; for (let j = 1; j <= k; j++) s += j * a[j] * b[k - j]; b[k] = s / k; }
  return b;
}
function logS(a: Ser): Ser { // b' = a'/a
  if (!(a[0] > 0)) throw new PadeError('The logarithm needs a positive value at the centre.');
  const n = a.length, b = new Array(n).fill(0); b[0] = Math.log(a[0]);
  for (let k = 1; k < n; k++) { let s = k * a[k]; for (let j = 1; j < k; j++) s -= j * b[j] * a[k - j]; b[k] = s / (k * a[0]); }
  return b;
}
function sinCos(a: Ser): [Ser, Ser] {
  const n = a.length, s = new Array(n).fill(0), c = new Array(n).fill(0); s[0] = Math.sin(a[0]); c[0] = Math.cos(a[0]);
  for (let k = 1; k < n; k++) { let ss = 0, cc = 0; for (let j = 1; j <= k; j++) { ss += j * a[j] * c[k - j]; cc -= j * a[j] * s[k - j]; } s[k] = ss / k; c[k] = cc / k; }
  return [s, c];
}
function sinhCosh(a: Ser): [Ser, Ser] {
  const n = a.length, s = new Array(n).fill(0), c = new Array(n).fill(0); s[0] = Math.sinh(a[0]); c[0] = Math.cosh(a[0]);
  for (let k = 1; k < n; k++) { let ss = 0, cc = 0; for (let j = 1; j <= k; j++) { ss += j * a[j] * c[k - j]; cc += j * a[j] * s[k - j]; } s[k] = ss / k; c[k] = cc / k; }
  return [s, c];
}
function integral(d: Ser, c0: number): Ser { const r = new Array(d.length).fill(0); r[0] = c0; for (let k = 1; k < d.length; k++) r[k] = d[k - 1] / k; return r; }
function deriv(a: Ser): Ser { const r = new Array(a.length).fill(0); for (let k = 0; k + 1 < a.length; k++) r[k] = (k + 1) * a[k + 1]; return r; }
function powS(a: Ser, p: number): Ser {
  if (Number.isInteger(p) && p >= 0 && p <= 64) { let r = konst(1, a.length); for (let i = 0; i < p; i++) r = mul(r, a); return r; }
  if (Number.isInteger(p) && p < 0 && p >= -64) return inv(powS(a, -p));
  if (!(a[0] > 0)) throw new PadeError('A non-whole power needs a positive value at the centre.');
  return expS(scale(logS(a), p));
}

/** Taylor coefficients c_0..c_N of the formula in variable x around x0 (default 0). */
export function taylor(src: string, N: number, x0 = 0): number[] {
  let tree: Node;
  try { tree = parse(src); } catch (e) { if (e instanceof ExprError) throw new PadeError(e.message); throw e; }
  const n = N + 1;
  const X: Ser = konst(x0, n); if (n > 1) X[1] = 1;
  const ev = (t: Node): Ser => {
    switch (t.t) {
      case 'num': return konst(t.v, n);
      case 'var': if (t.name === 'x') return X; if (t.name === 'e') return konst(Math.E, n); throw new PadeError(`The only letter allowed is x (found "${t.name}").`);
      case 'neg': return scale(ev(t.a), -1);
      case 'bin': {
        const a = ev(t.a);
        if (t.op === '^') { const bn = t.b; if (bn.t === 'num' || (bn.t === 'neg' && bn.a.t === 'num')) return powS(a, bn.t === 'num' ? bn.v : -(bn.a as { v: number }).v); const b = ev(bn); if (!(a[0] > 0)) throw new PadeError('A power with x in the exponent needs a positive base at the centre.'); return expS(mul(b, logS(a))); }
        const b = ev(t.b);
        return t.op === '+' ? add(a, b) : t.op === '-' ? sub(a, b) : t.op === '*' ? mul(a, b) : mul(a, inv(b));
      }
      case 'fn': {
        const nm = t.name, a = t.args[0] ? ev(t.args[0]) : konst(0, n);
        switch (nm) {
          case 'exp': return expS(a);
          case 'ln': return logS(a);
          case 'log': case 'log10': return scale(logS(a), 1 / Math.LN10);
          case 'log2': return scale(logS(a), 1 / Math.LN2);
          case 'sqrt': return powS(a, 0.5);
          case 'cbrt': return powS(a, 1 / 3);
          case 'sin': return sinCos(a)[0];
          case 'cos': return sinCos(a)[1];
          case 'tan': { const [s, c] = sinCos(a); return mul(s, inv(c)); }
          case 'sinh': return sinhCosh(a)[0];
          case 'cosh': return sinhCosh(a)[1];
          case 'tanh': { const [s, c] = sinhCosh(a); return mul(s, inv(c)); }
          case 'atan': { const one = konst(1, n); return integral(mul(deriv(a), inv(add(one, mul(a, a)))), Math.atan(a[0])); }
          case 'asin': { const one = konst(1, n); return integral(mul(deriv(a), powS(sub(one, mul(a, a)), -0.5)), Math.asin(a[0])); }
          case 'pow': { const b = ev(t.args[1]); if (!(a[0] > 0)) throw new PadeError('pow needs a positive base at the centre.'); return expS(mul(b, logS(a))); }
          default: throw new PadeError(`"${nm}" has no Taylor series here. Use exp, ln, sqrt, sin, cos, tan, atan, sinh, cosh, tanh, powers and + - * /.`);
        }
      }
    }
  };
  const out = ev(tree);
  if (out.some((v) => !Number.isFinite(v))) throw new PadeError('The series has a value that is not a finite number at the centre.');
  return out;
}

/** Stieltjes' series sum (-1)^k k! x^k of the integral of e^-t / (1 + x t) dt: divergent for every x != 0. */
export function stieltjesCoeffs(N: number): number[] { const c = [1]; for (let k = 1; k <= N; k++) c.push(-k * c[k - 1]); return c; }
/** The function itself: integral from 0 to infinity of e^-t / (1 + x t) dt, by a fine Simpson rule (x > -something small; x >= 0 is safe). */
export function stieltjes(x: number): number {
  if (!(x > -1e-12)) return NaN;
  const T = 45, n = 9000, h = T / n; let s = 0;
  for (let i = 0; i <= n; i++) { const t = i * h, w = i === 0 || i === n ? 1 : i % 2 ? 4 : 2; s += w * Math.exp(-t) / (1 + x * t); }
  return s * h / 3;
}

// ---------- Padé ----------
export type Pade = { L: number; M: number; Mused: number; p: number[]; q: number[]; degenerate: boolean; /** Smallest pivot of the (scaled) linear system: near 1 is healthy, below 1e-9 means the answer has lost digits. 1 when M = 0. */ minPivot: number };
/** Solve a small dense linear system with partial pivoting; returns null if singular (relative pivot below tol). */
let lastPivot = 1;
function solve(A0: number[][], b0: number[], tol = 1e-12): number[] | null {
  lastPivot = Infinity;
  const n = b0.length;
  // equilibrate: scale every row, then every column, so tiny and huge coefficients (like 1/24! next to 1) do not look singular
  const rs = A0.map((r, i) => Math.max(Math.abs(b0[i]), ...r.map(Math.abs)) || 1), A = A0.map((r, i) => r.map((v) => v / rs[i])), b = b0.map((v, i) => v / rs[i]);
  const cs = Array.from({ length: n }, (_, j) => Math.max(...A.map((r) => Math.abs(r[j]))) || 1); for (const r of A) r.forEach((v, j) => (r[j] = v / cs[j]));
  const M = A.map((r, i) => [...r, b[i]]);
  for (let c = 0; c < n; c++) {
    let piv = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[piv][c])) piv = r;
    if (Math.abs(M[piv][c]) <= tol) return null;
    lastPivot = Math.min(lastPivot, Math.abs(M[piv][c]));
    [M[c], M[piv]] = [M[piv], M[c]];
    for (let r = c + 1; r < n; r++) { const f = M[r][c] / M[c][c]; if (f) for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]; }
  }
  const x = new Array(n).fill(0);
  for (let r = n - 1; r >= 0; r--) { let s = M[r][n]; for (let k = r + 1; k < n; k++) s -= M[r][k] * x[k]; x[r] = s / M[r][r]; }
  return x.map((v, j) => v / cs[j]);
}

/** [L/M] Padé from Taylor coefficients c (needs at least L+M+1). q[0] = 1. If the system is singular M is lowered until it is not. */
export function pade(c: number[], L: number, M: number): Pade {
  if (L < 0 || M < 0 || !Number.isInteger(L) || !Number.isInteger(M)) throw new PadeError('L and M must be whole numbers from 0 up.');
  if (c.length < L + M + 1) throw new PadeError(`Need ${L + M + 1} Taylor coefficients, have ${c.length}.`);
  const cc = (k: number) => (k < 0 ? 0 : c[k]);
  let m = M, q: number[] = [1], pivot = 1;
  for (; m >= 0; m--) {
    if (m === 0) { q = [1]; break; }
    const A: number[][] = [], b: number[] = [];
    for (let i = 1; i <= m; i++) { A.push(Array.from({ length: m }, (_, j) => cc(L + i - (j + 1)))); b.push(-cc(L + i)); }
    const sol = solve(A, b); if (sol) { q = [1, ...sol]; pivot = lastPivot; break; }
  }
  const p: number[] = []; for (let k = 0; k <= L; k++) { let s = 0; for (let j = 0; j <= Math.min(k, q.length - 1); j++) s += q[j] * cc(k - j); p.push(s); }
  return { L, M, Mused: m, p, q, degenerate: m < M, minPivot: pivot };
}

const horner = (a: number[], x: number) => { let s = 0; for (let i = a.length - 1; i >= 0; i--) s = s * x + a[i]; return s; };
export const evalPoly = horner;
/** Value of the Padé approximant at x (x measured from the centre). NaN at a pole. */
export function evalPade(P: Pade, x: number): number { const d = horner(P.q, x); return d === 0 ? NaN : horner(P.p, x) / d; }
/** Taylor polynomial of the given degree at x. */
export function evalTaylor(c: number[], deg: number, x: number): number { return horner(c.slice(0, deg + 1), x); }

/** All complex roots of a polynomial (coefficients lowest power first), by the Aberth method. Returns [re, im] pairs. Leading zeros are dropped. */
export function roots(coef: number[]): [number, number][] {
  const a = coef.slice();
  // drop leading (and low) coefficients that are zero or round-off next to their neighbour; the scale of the coefficients themselves may span 20 orders of magnitude (1/24! next to 1)
  while (a.length > 1 && (a[a.length - 1] === 0 || Math.abs(a[a.length - 1]) <= 1e-13 * Math.abs(a[a.length - 2]))) a.pop();
  let zeroRoots = 0; while (a.length > 1 && (a[0] === 0 || Math.abs(a[0]) <= 1e-13 * Math.abs(a[1]))) { a.shift(); zeroRoots++; }
  const deg = a.length - 1, out: [number, number][] = Array.from({ length: zeroRoots }, () => [0, 0] as [number, number]); if (deg < 1) return out;
  // scale the variable so the roots are about size 1 (the geometric mean of their sizes is |a0 / an|^(1/n))
  const r0 = Math.pow(Math.abs(a[0] / a[deg]), 1 / deg) || 1; let b = a.map((v, i) => v * Math.pow(r0, i)); const lead = b[deg]; b = b.map((v) => v / lead);
  const R = 1 + Math.max(...b.slice(0, deg).map(Math.abs));
  const zr = new Array(deg).fill(0), zi = new Array(deg).fill(0);
  for (let k = 0; k < deg; k++) { const th = 2 * Math.PI * k / deg + 0.4, r = Math.min(R, 2) * (0.6 + 0.4 * ((k % 3) / 2)); zr[k] = r * Math.cos(th); zi[k] = r * Math.sin(th); }
  const polyAt = (x: number, y: number) => { let pr = 0, pi = 0, dr = 0, di = 0; for (let i = deg; i >= 0; i--) { const ndr = dr * x - di * y + pr, ndi = dr * y + di * x + pi; dr = ndr; di = ndi; const npr = pr * x - pi * y + b[i], npi = pr * y + pi * x; pr = npr; pi = npi; } return [pr, pi, dr, di]; };
  for (let it = 0; it < 500; it++) {
    let maxMove = 0;
    for (let k = 0; k < deg; k++) {
      const [pr, pi, dr, di] = polyAt(zr[k], zi[k]); const den = dr * dr + di * di; if (den === 0) { zr[k] += 1e-3; continue; }
      const rr = (pr * dr + pi * di) / den, ri = (pi * dr - pr * di) / den;
      let sr = 0, si = 0; for (let j = 0; j < deg; j++) if (j !== k) { const ex = zr[k] - zr[j], ey = zi[k] - zi[j], dd = ex * ex + ey * ey || 1e-300; sr += ex / dd; si += -ey / dd; }
      const nr = 1 - (rr * sr - ri * si), ni = -(rr * si + ri * sr), nd = nr * nr + ni * ni || 1e-300;
      const wr = (rr * nr + ri * ni) / nd, wi = (ri * nr - rr * ni) / nd;
      if (Number.isFinite(wr) && Number.isFinite(wi)) { zr[k] -= wr; zi[k] -= wi; maxMove = Math.max(maxMove, Math.hypot(wr, wi)); }
    }
    if (maxMove < 1e-14) break;
  }
  for (let k = 0; k < deg; k++) out.push([zr[k] * r0, zi[k] * r0]);
  return out.sort((u, v) => Math.hypot(u[0], u[1]) - Math.hypot(v[0], v[1]));
}
export const poles = (P: Pade) => roots(P.q);
export const zeros = (P: Pade) => roots(P.p);

/** Estimate of the radius of convergence from the last few coefficients: the smallest ratio |c_k / c_(k+s)|^(1/s), s = 1 or 2. Infinity if they all vanish. */
export function radiusEstimate(c: number[]): number {
  let best = Infinity;
  for (let k = Math.max(0, c.length - 9); k < c.length - 1; k++) for (const s of [1, 2]) { if (k + s < c.length && c[k] !== 0 && c[k + s] !== 0) best = Math.min(best, Math.pow(Math.abs(c[k] / c[k + s]), 1 / s)); }
  return best;
}
/** Add a relative error of size `level` to every coefficient (fixed pseudo-random numbers, so a run can be repeated). */
export function addNoise(c: number[], level: number, seed = 7): number[] {
  let s = seed >>> 0; const rnd = () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  return c.map((v) => v * (1 + level * (2 * rnd() - 1)));
}
/** Pole-zero pairs closer than tol (relative to their size) that nearly cancel: the "Froissart doublets" of a noisy fit. */
export function doublets(P: Pade, tol = 1e-3): number {
  const pz = poles(P), zz = zeros(P); let n = 0; const used = new Set<number>();
  for (const [pr, pi] of pz) { let bi = -1, bd = Infinity; zz.forEach(([zr, zi], i) => { if (used.has(i)) return; const d = Math.hypot(pr - zr, pi - zi); if (d < bd) { bd = d; bi = i; } }); if (bi >= 0 && bd <= tol * Math.max(1, Math.hypot(pr, pi))) { used.add(bi); n++; } }
  return n;
}

/** How well the approximant reproduces the Taylor coefficients it was built from: the worst relative mismatch over c_(L+1) .. c_(L+M). Near 1e-16 is perfect; above 1e-6 the numbers have lost their digits. */
export function matchError(P: Pade, c: number[]): number {
  let worst = 0;
  for (let k = P.L + 1; k <= P.L + P.M && k < c.length; k++) {
    let s = 0, a = 0; for (let j = 0; j < P.q.length && j <= k; j++) { const t = P.q[j] * c[k - j]; s += t; a += Math.abs(t); }
    if (a > 0) worst = Math.max(worst, Math.abs(s) / a);
  }
  return worst;
}
