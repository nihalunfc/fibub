// Chebyshev solver: adaptive Chebyshev interpolation ("chebfun" style), roots by the colleague matrix, extrema, integrals,
// derivatives, norms, linear and nonlinear boundary-value problems by Chebyshev collocation, and Sturm-Liouville eigenproblems.
// Plain TypeScript, no DOM. Method: Trefethen, Approximation Theory and Approximation Practice (SIAM, 2013); Boyd, Solving Transcendental
// Equations (SIAM, 2014); Trefethen, Spectral Methods in MATLAB (SIAM, 2000).
import { besselJ, besselY, airy, erf, erfc, gamma } from './special-functions.ts';
import { eigenvalues } from './matrix.ts';

export class ChebError extends Error {}

// ---------------------------------------------------------------- formulas
type Tok = { k: 'num' | 'id' | 'op' | '(' | ')' | ','; v: string; at: number };
function lex(src: string): Tok[] {
  const s = src.replace(/[×·∙]/g, '*').replace(/÷/g, '/').replace(/[−–]/g, '-').replace(/\*\*/g, '^').replace(/²/g, '^2').replace(/³/g, '^3').replace(/√/g, 'sqrt').replace(/λ/g, 'lambda').replace(/π/g, 'pi');
  const out: Tok[] = []; let i = 0;
  while (i < s.length) {
    const ch = s[i];
    if (/\s/.test(ch)) { i++; continue; }
    const nm = /^(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?/.exec(s.slice(i));
    if (nm) { out.push({ k: 'num', v: nm[0], at: i }); i += nm[0].length; continue; }
    const id = /^[A-Za-z_][A-Za-z0-9_]*/.exec(s.slice(i));
    if (id) { out.push({ k: 'id', v: id[0], at: i }); i += id[0].length; continue; }
    if ('+-*/^'.includes(ch)) { out.push({ k: 'op', v: ch, at: i }); i++; continue; }
    if (ch === '(' || ch === '[') { out.push({ k: '(', v: '(', at: i }); i++; continue; }
    if (ch === ')' || ch === ']') { out.push({ k: ')', v: ')', at: i }); i++; continue; }
    if (ch === ',') { out.push({ k: ',', v: ',', at: i }); i++; continue; }
    throw new ChebError(`"${ch}" is not something a formula can use`);
  }
  return out;
}
const bj = (n: number, x: number) => besselJ(n, x);
const F1: Record<string, (x: number) => number> = {
  sin: Math.sin, cos: Math.cos, tan: Math.tan, asin: Math.asin, acos: Math.acos, atan: Math.atan, sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh,
  exp: Math.exp, ln: Math.log, log: Math.log, log10: Math.log10, log2: Math.log2, sqrt: Math.sqrt, abs: Math.abs, cbrt: Math.cbrt, sign: Math.sign,
  erf, erfc, gamma, J0: (x) => bj(0, x), J1: (x) => bj(1, x), Y0: (x) => besselY(0, x), Y1: (x) => besselY(1, x), Ai: (x) => airy(x).ai, Bi: (x) => airy(x).bi,
};
const F2: Record<string, (a: number, b: number) => number> = { besselj: bj, bessely: (n, x) => besselY(n, x), atan2: Math.atan2, pow: Math.pow, min: Math.min, max: Math.max, hypot: Math.hypot };
export const FORMULA_FUNCTIONS = [...Object.keys(F1), ...Object.keys(F2)];
type Ev = (v: ArrayLike<number>) => number;
/** Turn a formula into a function of the named variables. e and pi are constants unless they are variable names. */
export function compileFormula(src: string, vars: string[]): Ev {
  const toks = lex(src); let p = 0;
  const peek = () => toks[p], next = () => toks[p++];
  const consts: Record<string, number> = { pi: Math.PI, e: Math.E, inf: Infinity };
  function expr(): Ev { let a = term(); for (;;) { const t = peek(); if (t && t.k === 'op' && (t.v === '+' || t.v === '-')) { next(); const b = term(), x = a; a = t.v === '+' ? (v) => x(v) + b(v) : (v) => x(v) - b(v); } else return a; } }
  function term(): Ev {
    let a = unary();
    for (;;) {
      const t = peek();
      if (t && t.k === 'op' && (t.v === '*' || t.v === '/')) { next(); const b = unary(), x = a; a = t.v === '*' ? (v) => x(v) * b(v) : (v) => x(v) / b(v); continue; }
      if (t && (t.k === 'num' || t.k === 'id' || t.k === '(')) { const b = unary(), x = a; a = (v) => x(v) * b(v); continue; }
      return a;
    }
  }
  function unary(): Ev { const t = peek(); if (t && t.k === 'op' && (t.v === '-' || t.v === '+')) { next(); const a = unary(); return t.v === '-' ? (v) => -a(v) : a; } return power(); }
  function power(): Ev { const a = atom(); const t = peek(); if (t && t.k === 'op' && t.v === '^') { next(); const b = unary(); return (v) => Math.pow(a(v), b(v)); } return a; }
  function atom(): Ev {
    const t = next();
    if (!t) throw new ChebError('The formula ends too soon');
    if (t.k === 'num') { const n = Number(t.v); return () => n; }
    if (t.k === '(') { const e = expr(); if (next()?.k !== ')') throw new ChebError('A bracket is not closed'); return e; }
    if (t.k === 'id') {
      const name = t.v, vi = vars.indexOf(name);
      if (vi >= 0) return (v) => v[vi];
      if (peek()?.k === '(' && (name in F1 || name in F2)) {
        next(); const args: Ev[] = [];
        if (peek()?.k !== ')') { args.push(expr()); while (peek()?.k === ',') { next(); args.push(expr()); } }
        if (next()?.k !== ')') throw new ChebError('A bracket is not closed');
        if (name in F1) { if (args.length !== 1) throw new ChebError(`${name}() takes one value`); const f = F1[name], a = args[0]; return (v) => f(a(v)); }
        if (args.length !== 2) throw new ChebError(`${name}() takes two values`); const f = F2[name], [a, b] = args; return (v) => f(a(v), b(v));
      }
      if (name in F1 || name in F2) throw new ChebError(`${name} needs brackets, like ${name}(x)`);
      if (name in consts) { const c = consts[name]; return () => c; }
      throw new ChebError(`I do not know "${name}". Use x${vars.length > 1 ? ' and ' + vars.slice(1).join(', ') : ''}, numbers, pi, e and functions such as sin, exp, J0, besselj(n,x), Ai`);
    }
    throw new ChebError(`Unexpected "${t.v}"`);
  }
  const f = expr();
  if (p < toks.length) throw new ChebError(`Unexpected "${toks[p].v}"`);
  return f;
}

// ---------------------------------------------------------------- Chebyshev series
export type Cheb = { a: number; b: number; c: number[] };
const EPS = 2.220446049250313e-16;
const COSTAB: Map<number, Float64Array> = new Map();
function cosTable(n: number): Float64Array { // cos(pi m / n) for m = 0..2n-1
  let t = COSTAB.get(n); if (!t) { t = new Float64Array(2 * n); for (let m = 0; m < 2 * n; m++) t[m] = Math.cos((Math.PI * m) / n); COSTAB.set(n, t); if (COSTAB.size > 6) COSTAB.delete(COSTAB.keys().next().value as number); }
  return t;
}
/** Chebyshev coefficients from values at the points t_j = cos(pi j / n), j = 0..n (n >= 1). */
export function coeffsFromValues(f: ArrayLike<number>): number[] {
  const n = f.length - 1; if (n === 0) return [f[0]];
  const T = cosTable(n), c = new Array<number>(n + 1);
  for (let k = 0; k <= n; k++) {
    let s = 0.5 * (f[0] + (k % 2 ? -1 : 1) * f[n]);
    for (let j = 1; j < n; j++) s += f[j] * T[(j * k) % (2 * n)];
    c[k] = (2 * s) / n;
  }
  c[0] /= 2; c[n] /= 2; return c;
}
export const chebPoints = (n: number): number[] => Array.from({ length: n + 1 }, (_, j) => (n === 0 ? 0 : Math.cos((Math.PI * j) / n)));
export const mapTo = (t: number, a: number, b: number) => a + ((b - a) * (t + 1)) / 2;
export const mapFrom = (x: number, a: number, b: number) => (2 * x - a - b) / (b - a);
/** Clenshaw evaluation of the series at t in [-1, 1]. */
export function clenshaw(c: number[], t: number): number {
  let b1 = 0, b2 = 0; const t2 = 2 * t;
  for (let k = c.length - 1; k >= 1; k--) { const b0 = c[k] + t2 * b1 - b2; b2 = b1; b1 = b0; }
  return c[0] + t * b1 - b2;
}
export const evalCheb = (f: Cheb, x: number) => clenshaw(f.c, mapFrom(x, f.a, f.b));
/** How many coefficients are needed so the rest is below tol (relative to the largest); null when the series has not decayed. */
export function chopLength(c: number[], tol: number, vscale = 0): number | null {
  const m = Math.max(vscale, ...c.map(Math.abs)); if (!(m > 0)) return 1; if (!Number.isFinite(m)) return null;
  let k = c.length; while (k > 1 && Math.abs(c[k - 1]) <= tol * m) k--;
  // Need the decay to be real: the dropped tail must be at least a quarter of the series.
  return k <= Math.floor(0.76 * c.length) || c.length <= 17 && k < c.length ? k : null;
}
export type Fit = { f: Cheb; converged: boolean; n: number; sampled: number; tol: number; maxAbsErrEst: number; allC: number[] };
/** Adaptive interpolation: double the number of Chebyshev points until the coefficients decay to rounding level. */
export function chebfun(fn: (x: number) => number, a: number, b: number, o: { tol?: number; maxN?: number; vscale?: number } = {}): Fit {
  if (!(Number.isFinite(a) && Number.isFinite(b) && b > a)) throw new ChebError('The interval needs a < b, both finite.');
  const tol = o.tol ?? 2e-15, maxN = o.maxN ?? 8192;
  let n = 16, c: number[] = [], sampled = 0;
  for (;;) {
    const t = chebPoints(n), v = t.map((tt) => fn(mapTo(tt, a, b))); sampled += n + 1;
    for (let j = 0; j < v.length; j++) if (!Number.isFinite(v[j])) throw new ChebError(`The function is not a finite number at x = ${+mapTo(t[j], a, b).toPrecision(6)}. Pick an interval where it is smooth and finite.`);
    c = coeffsFromValues(v);
    const k = chopLength(c, tol, o.vscale ?? 0);
    if (k !== null) { const m = Math.max(...c.map(Math.abs)); return { f: { a, b, c: c.slice(0, Math.max(1, k)) }, converged: true, n: n + 1, sampled, tol, maxAbsErrEst: Math.abs(c[Math.min(c.length - 1, k)] ?? 0) + EPS * m, allC: c }; }
    if (n >= maxN) { return { f: { a, b, c }, converged: false, n: n + 1, sampled, tol, maxAbsErrEst: Math.abs(c[c.length - 1]), allC: c }; }
    n *= 2;
  }
}
export const degree = (f: Cheb) => f.c.length - 1;
export function diffCheb(f: Cheb): Cheb {
  const n = f.c.length - 1; if (n === 0) return { ...f, c: [0] };
  const d = new Array<number>(n + 2).fill(0);
  for (let k = n; k >= 1; k--) d[k - 1] = d[k + 1] + 2 * k * f.c[k];
  d[0] /= 2; const s = 2 / (f.b - f.a);
  return { a: f.a, b: f.b, c: d.slice(0, n).map((x) => x * s) };
}
/** Antiderivative that is 0 at a. */
export function intCheb(f: Cheb): Cheb {
  const n = f.c.length, c = [...f.c, 0, 0], s = (f.b - f.a) / 2, r = new Array<number>(n + 1).fill(0);
  for (let k = 1; k <= n; k++) r[k] = (s * ((k === 1 ? 2 * c[0] : c[k - 1]) - c[k + 1])) / (2 * k);
  const out: Cheb = { a: f.a, b: f.b, c: r }; r[0] -= clenshaw(r, -1); return out;
}
/** Definite integral over [a, b] (Clenshaw-Curtis weights on the coefficients). */
export function integral(f: Cheb): number {
  let s = 0; for (let k = 0; k < f.c.length; k += 2) s += (2 * f.c[k]) / (1 - k * k);
  return (s * (f.b - f.a)) / 2;
}
/** Integral of f^2 over [a, b]. */
export function integralSquare(f: Cheb): number {
  const c = f.c, n = c.length; let s = 0;
  for (let j = 0; j < n; j++) for (let k = j % 2; k < n; k += 2) s += c[j] * c[k] * (1 / (1 - (j + k) ** 2) + 1 / (1 - (j - k) ** 2));
  return (s * (f.b - f.a)) / 2;
}
/** Real roots in [a, b], sorted. Long series are split in halves first (Boyd), then each piece goes through the colleague matrix. */
export function roots(f: Cheb): number[] {
  const out: number[] = [], vs = Math.max(...f.c.map(Math.abs));
  const rec = (g: Cheb, depth: number) => {
    let c = g.c.slice(); const m = Math.max(...c.map(Math.abs)); if (!(m > 1e-13 * vs)) return;
    while (c.length > 1 && Math.abs(c[c.length - 1]) <= 1e-16 * m) c.pop();
    const n = c.length - 1; if (n === 0) return;
    if (n > 48 && depth < 9) {
      const mid = g.a + 0.5078125 * (g.b - g.a), h = (x: number) => clenshaw(c, mapFrom(x, g.a, g.b));
      rec(chebfun(h, g.a, mid, { maxN: 256, vscale: vs }).f, depth + 1); rec(chebfun(h, mid, g.b, { maxN: 256, vscale: vs }).f, depth + 1); return;
    }
    let zs: number[] = [];
    if (n === 1) zs = [-c[0] / c[1]];
    else {
      const A = Array.from({ length: n }, () => new Array<number>(n).fill(0));
      A[0][1] = 1; for (let i = 1; i < n - 1; i++) { A[i][i - 1] = 0.5; A[i][i + 1] = 0.5; }
      A[n - 1][n - 2] += 0.5; for (let j = 0; j < n; j++) A[n - 1][j] -= c[j] / (2 * c[n]);
      if (n === 2) { A[0][1] = 0.5; A[0][0] = 0; A[1][0] = 0.5; A[1][1] = 0; A[1][0] -= c[0] / (2 * c[2]); A[1][1] -= c[1] / (2 * c[2]); A[0][0] = 0; A[0][1] = 1; A[1][0] = 0.5 - c[0] / (2 * c[2]); }
      zs = eigenvalues(A).filter((z) => Math.abs(z.im) <= 1e-7 && Math.abs(z.re) <= 1 + 1e-6).map((z) => Math.max(-1, Math.min(1, z.re)));
    }
    const d = diffCheb({ a: -1, b: 1, c });
    for (let z of zs) {
      for (let it = 0; it < 3; it++) { const fz = clenshaw(c, z), dz = clenshaw(d.c, z); if (dz === 0 || !Number.isFinite(fz / dz)) break; const zn = z - fz / dz; if (Math.abs(zn) > 1 + 1e-6) break; z = zn; }
      if (Math.abs(z) <= 1 + 1e-6 && Math.abs(clenshaw(c, z)) <= 1e-8 * m) out.push(mapTo(Math.max(-1, Math.min(1, z)), g.a, g.b));
    }
  };
  rec(f, 0);
  out.sort((p, q) => p - q);
  const scale = Math.max(Math.abs(f.a), Math.abs(f.b), f.b - f.a), res: number[] = [];
  for (const r of out) if (!res.length || Math.abs(r - res[res.length - 1]) > 1e-8 * scale) res.push(r);
  return res;
}
export type Extremum = { x: number; y: number; kind: 'max' | 'min' | 'end'; };
export function extrema(f: Cheb): Extremum[] {
  const d = diffCheb(f), d2 = diffCheb(d), out: Extremum[] = [];
  const m = Math.max(...d.c.map(Math.abs));
  if (m > 0) for (const x of roots(d)) { if (x <= f.a + 1e-12 * (f.b - f.a) || x >= f.b - 1e-12 * (f.b - f.a)) continue; const s = evalCheb(d2, x); out.push({ x, y: evalCheb(f, x), kind: s < 0 ? 'max' : 'min' }); }
  out.push({ x: f.a, y: evalCheb(f, f.a), kind: 'end' }, { x: f.b, y: evalCheb(f, f.b), kind: 'end' });
  return out.sort((p, q) => p.x - q.x);
}
export type Norms = { l1: number; l2: number; linf: number; max: Extremum; min: Extremum; integral: number; mean: number };
export function norms(f: Cheb): Norms {
  const ex = extrema(f), F = intCheb(f), zs = [f.a, ...roots(f).filter((r) => r > f.a && r < f.b), f.b];
  let l1 = 0; for (let i = 0; i + 1 < zs.length; i++) l1 += Math.abs(evalCheb(F, zs[i + 1]) - evalCheb(F, zs[i]));
  const mx = ex.reduce((p, q) => (q.y > p.y ? q : p)), mn = ex.reduce((p, q) => (q.y < p.y ? q : p)), I = integral(f);
  return { l1, l2: Math.sqrt(Math.max(0, integralSquare(f))), linf: Math.max(Math.abs(mx.y), Math.abs(mn.y)), max: mx, min: mn, integral: I, mean: I / (f.b - f.a) };
}

// ---------------------------------------------------------------- collocation
export type Mat = number[][];
/** Chebyshev differentiation matrix on the interval [a, b] with n+1 points x_j = mapTo(cos(pi j / n)) (Trefethen, cheb.m). */
export function diffMatrix(n: number, a: number, b: number): { D: Mat; x: number[] } {
  const t = chebPoints(n), cc = t.map((_, i) => (i === 0 || i === n ? 2 : 1) * (i % 2 ? -1 : 1));
  const D: Mat = Array.from({ length: n + 1 }, () => new Array<number>(n + 1).fill(0)), s = 2 / (b - a);
  for (let i = 0; i <= n; i++) { let row = 0; for (let j = 0; j <= n; j++) if (i !== j) { D[i][j] = (cc[i] / cc[j]) / (t[i] - t[j]); row += D[i][j]; } D[i][i] = -row; }
  return { D: D.map((r) => r.map((v) => v * s)), x: t.map((tt) => mapTo(tt, a, b)) };
}
export const matMul = (A: Mat, B: Mat): Mat => { const n = A.length, m = B[0].length, k = B.length, C: Mat = Array.from({ length: n }, () => new Array<number>(m).fill(0)); for (let i = 0; i < n; i++) for (let l = 0; l < k; l++) { const a = A[i][l]; if (a !== 0) for (let j = 0; j < m; j++) C[i][j] += a * B[l][j]; } return C; };
/** Solve A x = b by Gaussian elimination with partial pivoting; throws when the matrix is singular. */
export function solveLinear(A0: Mat, b0: number[], soft = false): number[] {
  const n = A0.length, A = A0.map((r) => r.slice()), b = b0.slice(); let big = 0; for (const r of A) for (const v of r) big = Math.max(big, Math.abs(v));
  for (let k = 0; k < n; k++) {
    let p = k, mx = Math.abs(A[k][k]); for (let i = k + 1; i < n; i++) if (Math.abs(A[i][k]) > mx) { mx = Math.abs(A[i][k]); p = i; }
    if (!soft && (!(mx > 1e-13 * big) || !(mx > 1e-300))) throw new ChebError('The problem has no unique solution (the matrix is singular). Check the boundary conditions.');
    if (!(mx > 1e-250)) { A[p][k] = 1e-250; }
    if (p !== k) { [A[p], A[k]] = [A[k], A[p]]; [b[p], b[k]] = [b[k], b[p]]; }
    for (let i = k + 1; i < n; i++) { const f = A[i][k] / A[k][k]; if (f !== 0) { for (let j = k; j < n; j++) A[i][j] -= f * A[k][j]; b[i] -= f * b[k]; } }
  }
  const x = new Array<number>(n).fill(0);
  for (let i = n - 1; i >= 0; i--) { let s = b[i]; for (let j = i + 1; j < n; j++) s -= A[i][j] * x[j]; x[i] = s / A[i][i]; }
  return x;
}

/** The unknown is called u; u', u'' (or u''' ) are its derivatives. Returns the text with u, u', u'' turned into u0, u1, u2. */
export function prepareEquation(src: string): string {
  return src.replace(/[’′]/g, "'").replace(/(^|[^A-Za-z0-9_])u('*)(?![A-Za-z0-9_])/g, (_m, pre: string, pr: string) => `${pre}u${pr.length}`).replace(/\bu\(\s*x\s*\)/g, 'u0');
}
export type Residual = { order: number; G: (x: number, u: number[]) => number; linear: boolean; text: string };
/** G(x, u0, u1, u2) = left - right. Detect the highest derivative and whether the equation is linear in u. */
export function parseResidual(text: string): Residual {
  const t = prepareEquation(text.trim()); if (!t) throw new ChebError('Type an equation such as u\'\' + x*u = sin(x)');
  const parts = t.split('='); if (parts.length > 2) throw new ChebError('Use only one "=" in the equation.');
  const names = ['x', 'u0', 'u1', 'u2'];
  let L: Ev, R: Ev;
  try { L = compileFormula(parts[0], names); R = parts.length === 2 ? compileFormula(parts[1], names) : () => 0; }
  catch (e) { if (e instanceof ChebError) throw new ChebError(e.message.replace(/\bu[0-2]\b/g, 'u') + '. Write the unknown as u, u\' and u\'\'.'); throw e; }
  const hasOrder = (k: number) => new RegExp(`\\bu${k}\\b`).test(t);
  const order = hasOrder(2) ? 2 : hasOrder(1) ? 1 : hasOrder(0) ? 0 : -1;
  if (/\bu3\b|\bu[3-9]\b/.test(t)) throw new ChebError('Only first and second derivatives are supported (u\' and u\'\').');
  if (order < 0) throw new ChebError('The equation must contain the unknown u.');
  const G = (x: number, u: number[]) => L([x, u[0], u[1], u[2]]) - R([x, u[0], u[1], u[2]]);
  // linearity test at a few points
  let linear = true; const xs = [0.13, 0.57, 0.91, -0.44];
  for (const x of xs) {
    const g0 = G(x, [0, 0, 0]), a = [1, 0, 0].map((_, k) => G(x, [k === 0 ? 1 : 0, k === 1 ? 1 : 0, k === 2 ? 1 : 0]) - g0);
    const u = [0.7, -1.3, 0.4], pred = g0 + a[0] * u[0] + a[1] * u[1] + a[2] * u[2], act = G(x, u);
    if (!(Math.abs(pred - act) <= 1e-9 * (1 + Math.abs(act) + Math.abs(pred)))) { linear = false; break; }
  }
  return { order, G, linear, text: t };
}
export type BC = { alpha: number; beta: number; gamma: number }; // alpha u + beta u' = gamma
export type BVPInput = { equation: string; a: number; b: number; left: BC; right: BC; guess?: string; exact?: string };
export type BVPResult = { u: Cheb; n: number; converged: boolean; newton: { it: number; res: number }[]; linear: boolean; order: number; residual: number; error?: number; rows: [number, number][] };
function bcRows(o: number, left: BC, right: BC): { which: 'L' | 'R'; bc: BC }[] {
  if (o === 2) return [{ which: 'L', bc: left }, { which: 'R', bc: right }];
  if (o === 1) return [{ which: 'L', bc: left }];
  return [];
}
function derivs(u: number[], Ds: Mat[], j: number): number[] {
  const out = [u[j], 0, 0]; for (let m = 1; m <= 2; m++) { let s = 0; const r = Ds[m][j]; for (let k = 0; k < u.length; k++) s += r[k] * u[k]; out[m] = s; } return out;
}
/** Solve G(x, u, u', u'') = 0 with boundary conditions by collocation at n+1 Chebyshev points. */
export function collocate(res: Residual, a: number, b: number, left: BC, right: BC, n: number, guess?: (x: number) => number): { u: number[]; x: number[]; newton: { it: number; res: number }[] } {
  const { D, x } = diffMatrix(n, a, b), D2 = matMul(D, D), Ds = [[], D, D2] as Mat[], N = n + 1, rows = bcRows(res.order, left, right);
  if (res.order === 0) throw new ChebError('The equation has no derivative of u; it is not a differential equation.');
  const bcIdx = (w: 'L' | 'R') => (w === 'L' ? n : 0); // x_n = a (left end), x_0 = b
  const bcRes = (u: number[]) => rows.map((r) => { const i = bcIdx(r.which), du = D[i].reduce((s, v, k) => s + v * u[k], 0); return r.bc.alpha * u[i] + r.bc.beta * du - r.bc.gamma; });
  const rowOf = (r: { which: 'L' | 'R'; bc: BC }) => { const i = bcIdx(r.which); return D[i].map((v, k) => r.bc.beta * v + (k === i ? r.bc.alpha : 0)); };
  const replaced = rows.map((r) => bcIdx(r.which));
  const resid = (u: number[]) => { const F = new Array<number>(N); for (let j = 0; j < N; j++) F[j] = res.G(x[j], derivs(u, Ds, j)); rows.forEach((r, q) => { F[replaced[q]] = bcRes(u)[q]; }); return F; };
  const newton: { it: number; res: number }[] = [];
  let u = x.map((xx) => (guess ? guess(xx) : 0));
  const maxIt = res.linear ? 1 : 40;
  if (res.linear && !guess) u = new Array<number>(N).fill(0);
  for (let it = 0; it < maxIt; it++) {
    const F = resid(u), J: Mat = Array.from({ length: N }, () => new Array<number>(N).fill(0));
    for (let j = 0; j < N; j++) {
      if (replaced.includes(j)) continue;
      const du = derivs(u, Ds, j), g = new Array<number>(3);
      for (let m = 0; m <= res.order; m++) { const h = 1e-6 * (1 + Math.abs(du[m])), p = du.slice(), q = du.slice(); p[m] += h; q[m] -= h; g[m] = (res.G(x[j], p) - res.G(x[j], q)) / (2 * h); }
      for (let k = 0; k < N; k++) { let s = g[0] * (k === j ? 1 : 0); for (let m = 1; m <= res.order; m++) s += g[m] * Ds[m][j][k]; J[j][k] = s; }
    }
    rows.forEach((r, q) => { J[replaced[q]] = rowOf(r); });
    const nrm = Math.sqrt(F.reduce((s, v) => s + v * v, 0) / N); newton.push({ it, res: nrm });
    if (!res.linear && nrm < 1e-13) break;
    const dlt = solveLinear(J, F.map((v) => -v));
    let step = 1, best = u;
    if (res.linear) { u = u.map((v, k) => v + dlt[k]); break; }
    for (let ls = 0; ls < 12; ls++) { const un = u.map((v, k) => v + step * dlt[k]), Fn = resid(un), r2 = Math.sqrt(Fn.reduce((s, v) => s + v * v, 0) / N); if (Number.isFinite(r2) && r2 < nrm * (1 - 1e-4 * step) || ls === 11) { best = un; break; } step /= 2; }
    u = best;
    const dn = Math.sqrt(dlt.reduce((s, v) => s + v * v, 0) / N) * step; if (dn < 1e-14 * (1 + Math.max(...u.map(Math.abs)))) { newton.push({ it: it + 1, res: Math.sqrt(resid(u).reduce((s, v) => s + v * v, 0) / N) }); break; }
  }
  if (!res.linear) { const last = Math.sqrt(resid(u).reduce((s, v) => s + v * v, 0) / N); if (!(newton[newton.length - 1].it >= 0 && last === newton[newton.length - 1].res)) newton.push({ it: newton.length, res: last }); }
  return { u, x, newton };
}
function nodalToCheb(u: number[], a: number, b: number): number[] { return coeffsFromValues(u); }
/** Adaptive BVP solve: double n until the coefficients of u decay (or give the best answer at n = maxN). */
export function solveBVP(inp: BVPInput, o: { maxN?: number; tol?: number } = {}): BVPResult {
  if (!(Number.isFinite(inp.a) && Number.isFinite(inp.b) && inp.b > inp.a)) throw new ChebError('The interval needs a < b, both finite.');
  const res = parseResidual(inp.equation);
  const needed = res.order === 2 ? 2 : res.order === 1 ? 1 : 0;
  if (needed === 0) throw new ChebError('The equation has no derivative of u; it is not a differential equation.');
  for (const [nm, bc] of [['left', inp.left], ['right', inp.right]] as const) if (!(Number.isFinite(bc.alpha) && Number.isFinite(bc.beta) && Number.isFinite(bc.gamma)) || (bc.alpha === 0 && bc.beta === 0)) { if (nm === 'left' || needed === 2) throw new ChebError(`The ${nm} boundary condition needs a number for u or u' (not both zero).`); }
  const guess = inp.guess && inp.guess.trim() ? compileFormula(inp.guess, ['x']) : undefined, maxN = o.maxN ?? 512, tol = o.tol ?? 1e-12;
  let n = 16, last: BVPResult | null = null;
  for (;;) {
    const g = guess ? (x: number) => guess([x]) : undefined;
    const { u, x, newton } = collocate(res, inp.a, inp.b, inp.left, inp.right, n, g);
    for (const v of u) if (!Number.isFinite(v)) throw new ChebError('The solver produced numbers that are not finite. Try a different starting guess or interval.');
    const c = nodalToCheb(u, inp.a, inp.b), k = chopLength(c, tol);
    const f: Cheb = { a: inp.a, b: inp.b, c: k === null ? c : c.slice(0, Math.max(1, k)) };
    // residual of the chosen series at test points
    const d1 = diffCheb(f), d2 = diffCheb(d1); let rmax = 0, rsc = 1;
    for (let i = 0; i <= 200; i++) { const xx = inp.a + ((inp.b - inp.a) * (i + 0.5)) / 201, uu = [evalCheb(f, xx), evalCheb(d1, xx), evalCheb(d2, xx)]; rmax = Math.max(rmax, Math.abs(res.G(xx, uu))); rsc = Math.max(rsc, Math.abs(uu[res.order])); }
    last = { u: f, n: n + 1, converged: k !== null, newton, linear: res.linear, order: res.order, residual: rmax / rsc, rows: [] };
    if (k !== null || n * 2 > maxN) break;
    n *= 2;
  }
  if (inp.exact && inp.exact.trim()) { const ex = compileFormula(inp.exact, ['x']); let m = 0; for (let i = 0; i <= 400; i++) { const xx = inp.a + ((inp.b - inp.a) * i) / 400; m = Math.max(m, Math.abs(evalCheb(last.u, xx) - ex([xx]))); } last.error = m; }
  return last!;
}

// ---------------------------------------------------------------- eigenproblems
export type EigInput = { operator: string; weight?: string; a: number; b: number; left: BC; right: BC; count: number; exact?: string };
export type EigResult = { values: number[]; funcs: Cheb[]; n: number; converged: boolean; change: number; exact?: number[]; maxErr?: number; spurious: number;
  /** Per eigenvalue: the value found on a grid half as large again (about 1.5 N), the difference from it, and whether it agrees to within `EIG_TOL` (relative to 1 + |lambda|). */
  check?: { n: number; values: number[]; diff: number[]; ok: boolean[] } };
/** An eigenvalue counts as converged when the grids N and about 1.5 N agree to this relative amount (of 1 + |lambda|). */
export const EIG_TOL = 1e-9;
/** Reduced matrices for L u = lambda w u after eliminating the boundary values through the boundary conditions. */
function reduced(op: Residual, wf: Ev | null, a: number, b: number, left: BC, right: BC, n: number) {
  const { D, x } = diffMatrix(n, a, b), D2 = matMul(D, D), N = n + 1;
  const A: Mat = Array.from({ length: N }, () => new Array<number>(N).fill(0));
  for (let j = 0; j < N; j++) {
    const c0 = op.G(x[j], [1, 0, 0]) - op.G(x[j], [0, 0, 0]), c1 = op.G(x[j], [0, 1, 0]) - op.G(x[j], [0, 0, 0]), c2 = op.G(x[j], [0, 0, 1]) - op.G(x[j], [0, 0, 0]);
    for (let k = 0; k < N; k++) A[j][k] = c0 * (k === j ? 1 : 0) + c1 * D[j][k] + c2 * D2[j][k];
  }
  const w = x.map((xx) => (wf ? wf([xx]) : 1));
  const bi = [0, n], ii = Array.from({ length: n - 1 }, (_, i) => i + 1);
  // boundary rows: x_0 = b (right), x_n = a (left)
  const R = [right, left], idx = [0, n];
  const Pm: Mat = [[0, 0], [0, 0]], Qm: Mat = [new Array<number>(ii.length).fill(0), new Array<number>(ii.length).fill(0)];
  R.forEach((bc, r) => { const i = idx[r]; const row = D[i].map((v, k) => bc.beta * v + (k === i ? bc.alpha : 0)); bi.forEach((cidx, q) => { Pm[r][q] = row[cidx]; }); ii.forEach((cidx, q) => { Qm[r][q] = row[cidx]; }); });
  const det = Pm[0][0] * Pm[1][1] - Pm[0][1] * Pm[1][0];
  if (!(Math.abs(det) > 1e-12 * (Math.abs(Pm[0][0] * Pm[1][1]) + Math.abs(Pm[0][1] * Pm[1][0]) + 1e-300))) throw new ChebError('These boundary conditions cannot be eliminated (periodic or degenerate conditions are not supported).');
  // u_b = -P^{-1} Q u_i
  const Pi: Mat = [[Pm[1][1] / det, -Pm[0][1] / det], [-Pm[1][0] / det, Pm[0][0] / det]];
  const E: Mat = [0, 1].map((r) => ii.map((_, q) => -(Pi[r][0] * Qm[0][q] + Pi[r][1] * Qm[1][q])));
  const M = ii.length, Rm: Mat = Array.from({ length: M }, () => new Array<number>(M).fill(0));
  ii.forEach((ri, r) => ii.forEach((ci, q) => { Rm[r][q] = A[ri][ci] + A[ri][0] * E[0][q] + A[ri][n] * E[1][q]; }));
  const Wi = ii.map((i) => w[i]);
  for (const v of Wi) if (!(Math.abs(v) > 0) || !Number.isFinite(v)) throw new ChebError('The weight must be a nonzero number at every point.');
  const Mw: Mat = Rm.map((row, r) => row.map((v) => v / Wi[r]));
  return { Mw, Rm, Wi, E, x, ii, n };
}
function inverseIteration(Rm: Mat, Wi: number[], lam: number): number[] {
  const M = Rm.length, delta = 1e-9 * (1 + Math.abs(lam));
  const B: Mat = Rm.map((row, r) => row.map((v, c) => v - (r === c ? (lam + delta) * Wi[r] : 0)));
  let v = Array.from({ length: M }, (_, i) => 1 + 0.01 * Math.sin(7 * i));
  for (let it = 0; it < 3; it++) { v = solveLinear(B, v.map((q, i) => q * Wi[i]), true); const m = Math.sqrt(v.reduce((s, q) => s + q * q, 0)); v = v.map((q) => q / m); }
  return v;
}
export function eigenproblem(inp: EigInput): EigResult {
  if (!(Number.isFinite(inp.a) && Number.isFinite(inp.b) && inp.b > inp.a)) throw new ChebError('The interval needs a < b, both finite.');
  const op = parseResidual(inp.operator.includes('=') ? inp.operator.split('=')[0] : inp.operator);
  if (!op.linear) throw new ChebError('The operator must be linear in u (an eigenproblem L u = λ w u).');
  if (op.order !== 2) throw new ChebError('Type a second-order operator, for example -u\'\' + x^2 u.');
  let wf: Ev | null = null; if (inp.weight && inp.weight.trim()) wf = compileFormula(inp.weight, ['x']);
  const k = Math.max(1, Math.min(40, Math.round(inp.count)));
  let prev: number[] | null = null, n = Math.max(40, 3 * k + 24), final: { vals: number[]; fn: Cheb[]; n: number } | null = null, change = Infinity, conv = false;
  const maxN = 200;
  for (;;) {
    const r = reduced(op, wf, inp.a, inp.b, inp.left, inp.right, n);
    const ev = eigenvalues(r.Mw).filter((z) => Math.abs(z.im) <= 1e-7 * (1 + Math.abs(z.re))).map((z) => z.re).sort((p, q) => p - q);
    if (ev.length < k) throw new ChebError('Could not find that many real eigenvalues. Try fewer, or check the operator and boundary conditions.');
    const vals = ev.slice(0, k);
    if (prev) { change = Math.max(...vals.map((v, i) => Math.abs(v - prev![i]) / (1 + Math.abs(v)))); }
    if (prev && change < 1e-11) conv = true;
    if (conv || n >= maxN) {
      const fn: Cheb[] = vals.map((lam) => {
        const v = inverseIteration(r.Rm, r.Wi, lam), full = new Array<number>(n + 1);
        for (let q = 0; q < v.length; q++) full[r.ii[q]] = v[q];
        full[0] = r.E[0].reduce((s, e, q) => s + e * v[q], 0); full[n] = r.E[1].reduce((s, e, q) => s + e * v[q], 0);
        const c = coeffsFromValues(full), kk = chopLength(c, 1e-12) ?? c.length, f: Cheb = { a: inp.a, b: inp.b, c: c.slice(0, kk) };
        const nr = Math.sqrt(Math.max(1e-300, integralSquare(f))); let big = 0, bigv = 0; for (const q of full) if (Math.abs(q) > bigv) { bigv = Math.abs(q); big = q; }
        const s = (big < 0 ? -1 : 1) / nr; return { ...f, c: f.c.map((q) => q * s) };
      });
      final = { vals, fn, n }; break;
    }
    prev = vals; n = Math.min(maxN, Math.round(n * 1.4));
  }
  const out: EigResult = { values: final!.vals, funcs: final!.fn, n: final!.n + 1, converged: conv, change, spurious: 0 };
  try {
    const n2 = Math.round(final!.n * 1.5), r2 = reduced(op, wf, inp.a, inp.b, inp.left, inp.right, n2);
    const ev2 = eigenvalues(r2.Mw).filter((z) => Math.abs(z.im) <= 1e-7 * (1 + Math.abs(z.re))).map((z) => z.re).sort((p, q) => p - q).slice(0, k);
    if (ev2.length === k) { const diff = final!.vals.map((v, i) => Math.abs(v - ev2[i])); out.check = { n: n2 + 1, values: ev2, diff, ok: diff.map((d, i) => d <= EIG_TOL * (1 + Math.abs(final!.vals[i]))) }; }
  } catch { /* the check grid is optional */ }
  if (inp.exact && inp.exact.trim()) { const ef = compileFormula(inp.exact, ['n']); out.exact = out.values.map((_, i) => ef([i])); out.maxErr = Math.max(...out.values.map((v, i) => Math.abs(v - out.exact![i]))); }
  return out;
}
export const dirichlet = (g = 0): BC => ({ alpha: 1, beta: 0, gamma: g });
export const neumann = (g = 0): BC => ({ alpha: 0, beta: 1, gamma: g });

// ---------------------------------------------------------------- presets
export type Preset = { id: string; name: string; mode: 'function' | 'bvp' | 'eigen'; blurb: string; f?: string; a: number; b: number; eq?: string; weight?: string; left?: { type: 'dirichlet' | 'neumann' | 'robin'; alpha: number; beta: number; gamma: number }; right?: { type: 'dirichlet' | 'neumann' | 'robin'; alpha: number; beta: number; gamma: number }; guess?: string; exact?: string; count?: number; exactInt?: string };
const D0 = (g = 0) => ({ type: 'dirichlet' as const, alpha: 1, beta: 0, gamma: g });
const N0 = (g = 0) => ({ type: 'neumann' as const, alpha: 0, beta: 1, gamma: g });
export const PRESETS: Preset[] = [
  { id: 'j0', name: 'Roots of the Bessel function J0 on [0, 50]', mode: 'function', f: 'J0(x)', a: 0, b: 50, blurb: 'Sixteen zeros, found as eigenvalues of one colleague matrix (after splitting the interval).' },
  { id: 'runge', name: 'Runge function 1/(1+25x²)', mode: 'function', f: '1/(1+25*x^2)', a: -1, b: 1, exactInt: '2*atan(5)/5', blurb: 'Equispaced interpolation fails here; Chebyshev points converge geometrically. Exact integral (2/5) arctan 5.' },
  { id: 'wiggly', name: 'sin(x) + sin(x²) on [0, 10]', mode: 'function', f: 'sin(x) + sin(x^2)', a: 0, b: 10, blurb: 'A chirp: more coefficients are needed where it oscillates faster. Roots and extrema by the colleague matrix.' },
  { id: 'abs', name: '|x - 0.3| (not smooth)', mode: 'function', f: 'abs(x - 0.3)', a: -1, b: 1, blurb: 'A kink makes the coefficients decay only like 1/n²: the solver says it did not reach rounding level.' },
  { id: 'sho', name: 'u″ = −u, u(0) = 0, u(π/2) = 1', mode: 'bvp', eq: "u'' = -u", a: 0, b: Math.PI / 2, left: D0(0), right: D0(1), exact: 'sin(x)', blurb: 'The simplest boundary-value problem; the exact solution is sin x.' },
  { id: 'airy', name: 'Airy equation u″ = x u', mode: 'bvp', eq: "u'' = x*u", a: -10, b: 2, left: D0(1), right: D0(0), blurb: 'u″ = x u with u(−10) = 1 and u(2) = 0: a mixture of Ai and Bi; compare scipy.integrate.solve_bvp.' },
  { id: 'robin', name: 'u″ + 4u = x with Robin condition', mode: 'bvp', eq: "u'' + 4*u = x", a: 0, b: 1, left: N0(0), right: { type: 'robin', alpha: 1, beta: 1, gamma: 0 }, blurb: 'Neumann at x = 0 and u + u′ = 0 at x = 1.' },
  { id: 'bratu', name: 'Bratu (nonlinear): u″ + e^u = 0', mode: 'bvp', eq: "u'' + exp(u) = 0", a: 0, b: 1, left: D0(0), right: D0(0), guess: '0', blurb: 'Newton\'s method on the collocation equations; the lower of the two solutions, u(1/2) = 0.140539.' },
  { id: 'sho-eig', name: 'Harmonic oscillator: −½u″ + ½x²u = E u', mode: 'eigen', eq: "-0.5*u'' + 0.5*x^2*u", a: -10, b: 10, left: D0(), right: D0(), count: 8, exact: 'n + 1/2', blurb: 'The box [−10, 10] is wide enough that the first eigenvalues are n + 1/2 to rounding.' },
  { id: 'mathieu', name: 'Mathieu: −u″ + 2q cos 2x u = a u, q = 5', mode: 'eigen', eq: "-u'' + 10*cos(2*x)*u", a: 0, b: Math.PI, left: N0(), right: N0(), count: 6, blurb: 'Neumann ends on [0, π] give the characteristic values a₀, a₁, a₂ … (a₀(5) = −5.80004602); Dirichlet ends give b₁, b₂ ….' },
  { id: 'string', name: 'Vibrating string with density: −u″ = λ (1 + x) u', mode: 'eigen', eq: "-u''", weight: '1 + x', a: 0, b: 1, left: D0(), right: D0(), count: 6, blurb: 'A Sturm-Liouville problem with a weight: the eigenvalues are no longer (nπ)².' },
];
