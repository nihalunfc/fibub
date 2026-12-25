// #T1626 Orthogonal polynomials: pure maths, no DOM.
// Families, three-term recurrences, zeros and Gaussian quadrature (Golub-Welsch), Rodrigues formulas,
// Gram-Schmidt against a typed weight, Chebyshev interpolation nodes.
export type Family = 'legendre' | 'chebT' | 'chebU' | 'hermite' | 'laguerre' | 'jacobi';
export type Par = { a?: number; b?: number };

export function lgamma(x: number): number {
  if (x < 0.5) return Math.log(Math.PI / Math.abs(Math.sin(Math.PI * x))) - lgamma(1 - x);
  x -= 1; const g = 7, c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  let s = c[0]; for (let i = 1; i < g + 2; i++) s += c[i] / (x + i);
  const t = x + g + 0.5; return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(s);
}

export const FAMILIES: { id: Family; name: string; weight: string; interval: string; lo: number; hi: number }[] = [
  { id: 'legendre', name: 'Legendre P_n', weight: 'w(x) = 1', interval: '[−1, 1]', lo: -1, hi: 1 },
  { id: 'chebT', name: 'Chebyshev T_n', weight: 'w(x) = 1/√(1−x²)', interval: '(−1, 1)', lo: -1, hi: 1 },
  { id: 'chebU', name: 'Chebyshev U_n', weight: 'w(x) = √(1−x²)', interval: '[−1, 1]', lo: -1, hi: 1 },
  { id: 'hermite', name: 'Hermite H_n', weight: 'w(x) = e^(−x²)', interval: '(−∞, ∞)', lo: -Infinity, hi: Infinity },
  { id: 'laguerre', name: 'Laguerre L_n', weight: 'w(x) = e^(−x)', interval: '[0, ∞)', lo: 0, hi: Infinity },
  { id: 'jacobi', name: 'Jacobi P_n(α,β)', weight: 'w(x) = (1−x)^α (1+x)^β', interval: '(−1, 1)', lo: -1, hi: 1 },
];

/** The standard polynomial of degree n at x, by its three-term recurrence (stable for the whole interval of orthogonality). */
export function evalPoly(f: Family, n: number, x: number, p: Par = {}): number {
  if (n < 0) return 0;
  const a = p.a ?? 0, b = p.b ?? 0;
  let p0 = 1, p1: number;
  switch (f) {
    case 'legendre': p1 = x; for (let k = 1; k < n; k++) { const q = ((2 * k + 1) * x * p1 - k * p0) / (k + 1); p0 = p1; p1 = q; } return n === 0 ? 1 : p1;
    case 'chebT': p1 = x; for (let k = 1; k < n; k++) { const q = 2 * x * p1 - p0; p0 = p1; p1 = q; } return n === 0 ? 1 : p1;
    case 'chebU': p1 = 2 * x; for (let k = 1; k < n; k++) { const q = 2 * x * p1 - p0; p0 = p1; p1 = q; } return n === 0 ? 1 : p1;
    case 'hermite': p1 = 2 * x; for (let k = 1; k < n; k++) { const q = 2 * x * p1 - 2 * k * p0; p0 = p1; p1 = q; } return n === 0 ? 1 : p1;
    case 'laguerre': p1 = 1 - x; for (let k = 1; k < n; k++) { const q = ((2 * k + 1 - x) * p1 - k * p0) / (k + 1); p0 = p1; p1 = q; } return n === 0 ? 1 : p1;
    case 'jacobi': {
      p1 = (a + 1) + ((a + b + 2) * (x - 1)) / 2;
      for (let k = 1; k < n; k++) {
        const c = 2 * k + a + b;
        const q = ((c + 1) * ((c + 2) * c * x + a * a - b * b) * p1 - 2 * (k + a) * (k + b) * (c + 2) * p0) / (2 * (k + 1) * (k + a + b + 1) * c);
        p0 = p1; p1 = q;
      }
      return n === 0 ? 1 : p1;
    }
  }
}

/** Monic recurrence x p_k = p_{k+1} + alpha_k p_k + beta_k p_{k-1} (beta_0 is the total mass of the weight). */
export function recurrence(f: Family, n: number, p: Par = {}): { alpha: number[]; beta: number[]; mu0: number } {
  const alpha: number[] = [], beta: number[] = [];
  const a = p.a ?? 0, b = p.b ?? 0;
  let mu0 = 0;
  for (let k = 0; k < n; k++) {
    switch (f) {
      case 'legendre': alpha.push(0); beta.push(k === 0 ? 2 : (k * k) / (4 * k * k - 1)); mu0 = 2; break;
      case 'chebT': alpha.push(0); beta.push(k === 0 ? Math.PI : k === 1 ? 0.5 : 0.25); mu0 = Math.PI; break;
      case 'chebU': alpha.push(0); beta.push(k === 0 ? Math.PI / 2 : 0.25); mu0 = Math.PI / 2; break;
      case 'hermite': alpha.push(0); beta.push(k === 0 ? Math.sqrt(Math.PI) : k / 2); mu0 = Math.sqrt(Math.PI); break;
      case 'laguerre': alpha.push(2 * k + 1); beta.push(k === 0 ? 1 : k * k); mu0 = 1; break;
      case 'jacobi': {
        mu0 = Math.exp((a + b + 1) * Math.LN2 + lgamma(a + 1) + lgamma(b + 1) - lgamma(a + b + 2));
        const s = a + b;
        alpha.push(k === 0 ? (b - a) / (s + 2) : (b * b - a * a) / ((2 * k + s) * (2 * k + s + 2)));
        beta.push(k === 0 ? mu0 : (4 * k * (k + a) * (k + b) * (k + s)) / ((2 * k + s) * (2 * k + s) * (2 * k + s + 1) * (2 * k + s - 1)));
        break;
      }
    }
  }
  return { alpha, beta, mu0 };
}

/** Eigenvalues of the symmetric tridiagonal Jacobi matrix (diagonal d, off-diagonal e) and the first components of the unit eigenvectors (implicit QL). */
export function jacobiEigen(d0: number[], e0: number[]): { x: number[]; z: number[] } {
  const n = d0.length, d = d0.slice(), e = [...e0, 0], z = new Array(n).fill(0); z[0] = 1;
  for (let l = 0; l < n; l++) {
    let iter = 0, m: number;
    do {
      for (m = l; m < n - 1; m++) { const dd = Math.abs(d[m]) + Math.abs(d[m + 1]); if (Math.abs(e[m]) <= 1e-16 * dd) break; }
      if (m !== l) {
        if (iter++ > 200) break;
        let g = (d[l + 1] - d[l]) / (2 * e[l]), r = Math.hypot(g, 1);
        g = d[m] - d[l] + e[l] / (g + (g >= 0 ? Math.abs(r) : -Math.abs(r)));
        let s = 1, c = 1, p = 0, i: number;
        for (i = m - 1; i >= l; i--) {
          let f = s * e[i]; const b = c * e[i];
          r = Math.hypot(f, g); e[i + 1] = r;
          if (r === 0) { d[i + 1] -= p; e[m] = 0; break; }
          s = f / r; c = g / r; g = d[i + 1] - p; r = (d[i] - g) * s + 2 * c * b; p = s * r; d[i + 1] = g + p; g = c * r - b;
          f = z[i + 1]; z[i + 1] = s * z[i] + c * f; z[i] = c * z[i] - s * f;
        }
        if (r === 0 && i >= l) continue;
        d[l] -= p; e[l] = g; e[m] = 0;
      }
    } while (m !== l);
  }
  const idx = d.map((_, i) => i).sort((i, j) => d[i] - d[j]);
  return { x: idx.map((i) => d[i]), z: idx.map((i) => z[i]) };
}

/** Gauss rule for a family (or for any measure given by its recurrence): n nodes and weights, exact for polynomials up to degree 2n - 1. */
export function gaussRule(alpha: number[], beta: number[], mu0: number): { x: number[]; w: number[] } {
  const n = alpha.length, e: number[] = [];
  for (let k = 1; k < n; k++) e.push(Math.sqrt(beta[k]));
  const { x, z } = jacobiEigen(alpha, e);
  return { x, w: z.map((v) => mu0 * v * v) };
}
export function gauss(f: Family, n: number, p: Par = {}) { const r = recurrence(f, n, p); return gaussRule(r.alpha, r.beta, r.mu0); }
/** The n zeros of the degree-n polynomial (the Gauss nodes). */
export const zeros = (f: Family, n: number, p: Par = {}) => (n < 1 ? [] : gauss(f, n, p).x);

/** True when the zeros of degree n and n + 1 alternate strictly. */
export function interlaces(a: number[], b: number[]): boolean {
  if (b.length !== a.length + 1) return false;
  for (let i = 0; i < a.length; i++) if (!(b[i] < a[i] && a[i] < b[i + 1])) return false;
  return true;
}

/** Squared norm h_n = integral of p_n^2 w over the interval. */
export function normSq(f: Family, n: number, p: Par = {}): number {
  const a = p.a ?? 0, b = p.b ?? 0;
  switch (f) {
    case 'legendre': return 2 / (2 * n + 1);
    case 'chebT': return n === 0 ? Math.PI : Math.PI / 2;
    case 'chebU': return Math.PI / 2;
    case 'hermite': return Math.sqrt(Math.PI) * Math.pow(2, n) * Math.exp(lgamma(n + 1));
    case 'laguerre': return 1;
    case 'jacobi': return Math.exp((a + b + 1) * Math.LN2 + lgamma(n + a + 1) + lgamma(n + b + 1) - lgamma(n + a + b + 1) - lgamma(n + 1)) / (2 * n + a + b + 1);
  }
}

// ---------- Rodrigues formulas, done exactly on polynomial coefficients (lowest power first) ----------
const polyDer = (c: number[]) => c.slice(1).map((v, i) => v * (i + 1));
const polyMul = (a: number[], b: number[]) => { const o = new Array(a.length + b.length - 1).fill(0); a.forEach((x, i) => b.forEach((y, j) => (o[i + j] += x * y))); return o; };
const fact = (n: number) => { let f = 1; for (let i = 2; i <= n; i++) f *= i; return f; };
/** Coefficients of the degree-n polynomial from its Rodrigues formula. */
export function rodrigues(f: 'legendre' | 'hermite' | 'laguerre', n: number): number[] {
  if (f === 'legendre') { // (1/(2^n n!)) d^n/dx^n (x^2 - 1)^n
    let c = [1]; for (let i = 0; i < n; i++) c = polyMul(c, [-1, 0, 1]);
    for (let i = 0; i < n; i++) c = polyDer(c);
    return c.map((v) => v / (Math.pow(2, n) * fact(n)));
  }
  if (f === 'hermite') { // (-1)^n e^{x^2} d^n/dx^n e^{-x^2}: d/dx (q e^{-x^2}) = (q' - 2x q) e^{-x^2}
    let q = [1]; for (let i = 0; i < n; i++) { const d = polyDer(q), t = polyMul([0, -2], q), L = Math.max(d.length, t.length); q = Array.from({ length: L }, (_, j) => (d[j] ?? 0) + (t[j] ?? 0)); }
    return q.map((v) => v * (n % 2 ? -1 : 1));
  }
  // laguerre: (e^x / n!) d^n/dx^n (x^n e^{-x}): d/dx (q e^{-x}) = (q' - q) e^{-x}
  let q = new Array(n + 1).fill(0); q[n] = 1;
  for (let i = 0; i < n; i++) { const d = polyDer(q); q = q.map((v, j) => (d[j] ?? 0) - v); }
  return q.map((v) => v / fact(n));
}
export const polyAt = (c: number[], x: number) => { let s = 0; for (let i = c.length - 1; i >= 0; i--) s = s * x + c[i]; return s; };
/** Coefficients of the standard polynomial from the recurrence by exact polynomial arithmetic (lowest power first). */
export function coefficients(f: Family, n: number, p: Par = {}): number[] {
  const add = (a: number[], b: number[], s = 1) => { const L = Math.max(a.length, b.length); return Array.from({ length: L }, (_, i) => (a[i] ?? 0) + s * (b[i] ?? 0)); };
  const sc = (a: number[], s: number) => a.map((v) => v * s);
  const a = p.a ?? 0, b = p.b ?? 0;
  let p0 = [1], p1: number[];
  switch (f) { case 'legendre': case 'chebT': p1 = [0, 1]; break; case 'chebU': case 'hermite': p1 = [0, 2]; break; case 'laguerre': p1 = [1, -1]; break; default: p1 = [a + 1 - (a + b + 2) / 2, (a + b + 2) / 2]; }
  if (n === 0) return [1];
  for (let k = 1; k < n; k++) {
    let q: number[];
    const xp = [0, ...p1];
    switch (f) {
      case 'legendre': q = sc(add(sc(xp, 2 * k + 1), sc(p0, k), -1), 1 / (k + 1)); break;
      case 'chebT': case 'chebU': q = add(sc(xp, 2), p0, -1); break;
      case 'hermite': q = add(sc(xp, 2), sc(p0, 2 * k), -1); break;
      case 'laguerre': q = sc(add(add(sc(p1, 2 * k + 1), xp, -1), sc(p0, k), -1), 1 / (k + 1)); break;
      default: { const c = 2 * k + a + b; q = sc(add(sc(add(sc(xp, (c + 2) * c), sc(p1, a * a - b * b)), c + 1), sc(p0, 2 * (k + a) * (k + b) * (c + 2)), -1), 1 / (2 * (k + 1) * (k + a + b + 1) * c)); }
    }
    p0 = p1; p1 = q;
  }
  return p1;
}

// ---------- Gram-Schmidt from a weight on [lo, hi] ----------
/** A fixed quadrature for the inner product of a weight: Gauss-Legendre panels, nodes x and weights w already multiplied by w(x). */
export function measure(wf: (x: number) => number, lo: number, hi: number, panels = 24, perPanel = 24): { x: Float64Array; w: Float64Array } {
  const gl = gauss('legendre', perPanel), xs: number[] = [], ws: number[] = [], h = (hi - lo) / panels;
  for (let p = 0; p < panels; p++) {
    const mid = lo + (p + 0.5) * h;
    for (let i = 0; i < perPanel; i++) { const x = mid + (gl.x[i] * h) / 2, v = wf(x); xs.push(x); ws.push(Number.isFinite(v) && v > 0 ? (gl.w[i] * h * v) / 2 : 0); }
  }
  return { x: Float64Array.from(xs), w: Float64Array.from(ws) };
}
const dot = (m: { w: Float64Array }, u: Float64Array, v: Float64Array) => { let s = 0; for (let i = 0; i < u.length; i++) s += m.w[i] * u[i] * v[i]; return s; };

/** Stieltjes procedure: monic recurrence coefficients of the weight, working with values at the nodes (stable). */
export function stieltjes(m: { x: Float64Array; w: Float64Array }, n: number): { alpha: number[]; beta: number[]; mu0: number; vals: Float64Array[] } {
  const N = m.x.length, alpha: number[] = [], beta: number[] = [], vals: Float64Array[] = [];
  let pm = new Float64Array(N), pc = new Float64Array(N).fill(1), hPrev = 1;
  const mu0 = dot(m, pc, pc);
  for (let k = 0; k < n; k++) {
    const h = dot(m, pc, pc), xp = Float64Array.from(pc, (v, i) => v * m.x[i]), a = dot(m, xp, pc) / h, b = k === 0 ? mu0 : h / hPrev;
    alpha.push(a); beta.push(b); vals.push(pc);
    const next = new Float64Array(N); for (let i = 0; i < N; i++) next[i] = (m.x[i] - a) * pc[i] - (k === 0 ? 0 : b) * pm[i];
    pm = pc; pc = next; hPrev = h;
  }
  return { alpha, beta, mu0, vals };
}
/** Classical Gram-Schmidt on the monomials 1, x, x^2, ... (sampled at the nodes, scaled to [-1,1] first): loses orthogonality as the degree grows. Returns unit vectors. */
export function gramSchmidtMonomials(m: { x: Float64Array; w: Float64Array }, n: number, lo: number, hi: number): Float64Array[] {
  const N = m.x.length, out: Float64Array[] = [];
  for (let k = 0; k < n; k++) {
    let v = Float64Array.from(m.x, (x) => Math.pow(x, k));
    const orig = v.slice();
    for (const q of out) { const c = dot(m, orig, q); for (let i = 0; i < N; i++) v[i] -= c * q[i]; }
    const nrm = Math.sqrt(dot(m, v, v)); if (!(nrm > 0)) { out.push(new Float64Array(N)); continue; }
    v = v.map((t) => t / nrm); out.push(v);
  }
  void lo; void hi; return out;
}
/** Largest |<q_i, q_j>| over i != j for unit vectors: 0 for a perfectly orthonormal set. */
export function orthogonalityError(m: { w: Float64Array }, qs: Float64Array[]): number {
  let worst = 0;
  for (let i = 0; i < qs.length; i++) for (let j = 0; j < i; j++) worst = Math.max(worst, Math.abs(dot(m, qs[i], qs[j])));
  return worst;
}
/** Normalise the monic Stieltjes polynomials to unit length. */
export function normalise(m: { w: Float64Array }, vals: Float64Array[]): Float64Array[] { return vals.map((v) => { const s = Math.sqrt(dot(m, v, v)); return v.map((t) => t / s); }); }

// ---------- Quadrature checks ----------
/** Exact integral of x^k against a family's weight, for the exactness test (k up to 2n). */
export function exactMoment(f: Family, k: number, p: Par = {}): number {
  switch (f) {
    case 'legendre': return k % 2 ? 0 : 2 / (k + 1);
    case 'hermite': return k % 2 ? 0 : Math.exp(lgamma((k + 1) / 2));
    case 'laguerre': return Math.exp(lgamma(k + 1));
    case 'chebT': return k % 2 ? 0 : Math.PI * Math.exp(lgamma(k + 1) - 2 * lgamma(k / 2 + 1)) / Math.pow(2, k);
    default: { void p; return NaN; }
  }
}
export const applyRule = (r: { x: number[]; w: number[] }, g: (x: number) => number) => r.x.reduce((s, x, i) => s + r.w[i] * g(x), 0);

// ---------- Chebyshev nodes versus equally spaced nodes (Runge) ----------
export const chebNodes = (n: number): number[] => Array.from({ length: n + 1 }, (_, j) => Math.cos(((2 * j + 1) * Math.PI) / (2 * n + 2))).reverse();
export const equiNodes = (n: number): number[] => Array.from({ length: n + 1 }, (_, j) => -1 + (2 * j) / n);
/** Barycentric interpolation through nodes xs with values ys (weights from the node type). */
export function interpolant(xs: number[], ys: number[], kind: 'cheb' | 'equi'): (x: number) => number {
  const n = xs.length - 1; let C = 1;
  const w = xs.map((_, j) => {
    if (kind === 'cheb') return (j % 2 ? -1 : 1) * Math.sin(((2 * (n - j) + 1) * Math.PI) / (2 * n + 2));
    const v = (j % 2 ? -1 : 1) * C; C = (C * (n - j)) / (j + 1); return v;
  });
  return (x) => { let num = 0, den = 0; for (let j = 0; j <= n; j++) { const d = x - xs[j]; if (Math.abs(d) < 1e-15) return ys[j]; const t = w[j] / d; num += t * ys[j]; den += t; } return num / den; };
}
/** Maximum error of the degree-n interpolant of g on [-1, 1] over a fine grid. */
export function interpError(g: (x: number) => number, n: number, kind: 'cheb' | 'equi', grid = 4001): number {
  const xs = kind === 'cheb' ? chebNodes(n) : equiNodes(n), P = interpolant(xs, xs.map(g), kind);
  let worst = 0; for (let i = 0; i < grid; i++) { const x = -1 + (2 * i) / (grid - 1); worst = Math.max(worst, Math.abs(P(x) - g(x))); }
  return worst;
}
