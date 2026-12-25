// Equation discovery (SINDy): estimate derivatives from a time series, build a library of candidate terms
// (polynomials and optional sin/cos) and find a sparse set of terms that explains the derivatives by
// sequentially thresholded least squares (Brunton, Proctor and Kutz 2016, PNAS 113, 3932).
// Plain TypeScript, no DOM.

// ---------------------------------------------------------------- derivatives

export type DerivMethod = 'fd2' | 'fd4' | 'sg' | 'tv';

/** Derivative at ta of the parabola through (ta,fa), (tb,fb), (tc,fc). */
function deriv3(ta: number, tb: number, tc: number, fa: number, fb: number, fc: number, at: number): number {
  return fa * (2 * at - tb - tc) / ((ta - tb) * (ta - tc)) + fb * (2 * at - ta - tc) / ((tb - ta) * (tb - tc)) + fc * (2 * at - ta - tb) / ((tc - ta) * (tc - tb));
}

/** Second-order differences: central inside (as numpy.gradient, also for uneven times), three-point one-sided at the ends. */
export function gradient2(t: ArrayLike<number>, x: ArrayLike<number>): number[] {
  const n = x.length, d = new Array<number>(n);
  if (n < 3) { for (let i = 0; i < n; i++) d[i] = n < 2 ? 0 : (x[1] - x[0]) / (t[1] - t[0]); return d; }
  d[0] = deriv3(t[0], t[1], t[2], x[0], x[1], x[2], t[0]);
  for (let i = 1; i < n - 1; i++) d[i] = deriv3(t[i - 1], t[i], t[i + 1], x[i - 1], x[i], x[i + 1], t[i]);
  d[n - 1] = deriv3(t[n - 3], t[n - 2], t[n - 1], x[n - 3], x[n - 2], x[n - 1], t[n - 1]);
  return d;
}

/** Fourth-order differences on an evenly spaced grid (five-point stencils; second order next to the ends). */
export function gradient4(dt: number, x: ArrayLike<number>): number[] {
  const n = x.length;
  if (n < 6) return gradient2(Array.from({ length: n }, (_, i) => i * dt), x);
  const d = new Array<number>(n);
  d[0] = (-25 * x[0] + 48 * x[1] - 36 * x[2] + 16 * x[3] - 3 * x[4]) / (12 * dt);
  d[1] = (x[2] - x[0]) / (2 * dt);
  for (let i = 2; i < n - 2; i++) d[i] = (x[i - 2] - 8 * x[i - 1] + 8 * x[i + 1] - x[i + 2]) / (12 * dt);
  d[n - 2] = (x[n - 1] - x[n - 3]) / (2 * dt);
  d[n - 1] = (25 * x[n - 1] - 48 * x[n - 2] + 36 * x[n - 3] - 16 * x[n - 4] + 3 * x[n - 5]) / (12 * dt);
  return d;
}

/** Least-squares polynomial coefficients (lowest power first) through (xs, ys), by normal equations on scaled xs. */
function polyfit(xs: number[], ys: number[], p: number): number[] {
  const m = p + 1, s = Math.max(...xs.map(Math.abs)) || 1;
  const A = Array.from({ length: m }, () => new Array<number>(m + 1).fill(0));
  for (let k = 0; k < xs.length; k++) {
    const u = xs[k] / s, pw = [1]; for (let j = 1; j < 2 * m; j++) pw.push(pw[j - 1] * u);
    for (let i = 0; i < m; i++) { for (let j = 0; j < m; j++) A[i][j] += pw[i + j]; A[i][m] += pw[i] * ys[k]; }
  }
  for (let c = 0; c < m; c++) {
    let piv = c; for (let r = c + 1; r < m; r++) if (Math.abs(A[r][c]) > Math.abs(A[piv][c])) piv = r;
    [A[c], A[piv]] = [A[piv], A[c]];
    for (let r = 0; r < m; r++) if (r !== c) { const f = A[r][c] / A[c][c]; for (let j = c; j <= m; j++) A[r][j] -= f * A[c][j]; }
  }
  return A.map((row, i) => row[m] / row[i] / s ** i);
}

/** Savitzky-Golay derivative (window w, polynomial order p), as scipy.signal.savgol_filter(deriv=1, mode='interp'). */
export function savgolDerivative(dt: number, x: ArrayLike<number>, w: number, p: number): number[] {
  const n = x.length;
  if (w % 2 === 0) w++;
  if (w > n) w = n % 2 ? n : n - 1;
  p = Math.min(p, w - 1);
  const h = (w - 1) / 2, d = new Array<number>(n);
  const offs = Array.from({ length: w }, (_, i) => i - h);
  // weights of the centred window: derivative of the fitted polynomial at the middle = coefficient of x^1
  const wt = new Array<number>(w);
  for (let j = 0; j < w; j++) { const y = new Array(w).fill(0); y[j] = 1; wt[j] = polyfit(offs, y, p)[1]; }
  for (let i = h; i < n - h; i++) { let s = 0; for (let j = 0; j < w; j++) s += wt[j] * x[i - h + j]; d[i] = s / dt; }
  const edge = (start: number) => {
    const ys = Array.from({ length: w }, (_, j) => x[start + j]), c = polyfit(offs, ys, p);
    return (k: number) => { const u = k; let s = 0; for (let j = 1; j < c.length; j++) s += j * c[j] * u ** (j - 1); return s / dt; };
  };
  const a = edge(0), b = edge(n - w);
  for (let i = 0; i < h; i++) { d[i] = a(i - h); d[n - 1 - i] = b(h - i); }
  return d;
}

/** Total-variation regularised derivative (Chartrand 2011, ISRN Applied Mathematics): the smoothest-in-the-TV-sense u with integral(u) close to x.
 *  alpha is the regularisation strength for data scaled to unit spread on the time span [0, 1]. */
export function tvDerivative(dt: number, x: ArrayLike<number>, alpha: number, iterations = 25): number[] {
  const n = x.length;
  if (n < 5) return gradient2(Array.from({ length: n }, (_, i) => i * dt), x);
  const T = dt * (n - 1), dx = 1 / (n - 1);
  let mean = 0; for (let i = 0; i < n; i++) mean += x[i]; mean /= n;
  let sd = 0; for (let i = 0; i < n; i++) sd += (x[i] - mean) ** 2; sd = Math.sqrt(sd / n) || 1;
  const f = Float64Array.from({ length: n }, (_, i) => (x[i] - x[0]) / sd);
  // A u: trapezoid cumulative integral on [0,1]
  const A = (u: Float64Array) => { const r = new Float64Array(n); let s = 0; for (let i = 1; i < n; i++) { s += 0.5 * (u[i - 1] + u[i]) * dx; r[i] = s; } return r; };
  const At = (v: Float64Array) => { // adjoint of A
    const r = new Float64Array(n);
    const w = new Float64Array(n); let tail = 0;
    for (let j = n - 1; j >= 0; j--) { // sum_{i>j} v_i
      w[j] = tail; tail += v[j];
    }
    for (let j = 0; j < n; j++) {
      // term from the step (j-1 -> j) gives 0.5 dx * (sum_{i>=j} v_i), from the step (j -> j+1) gives 0.5 dx * (sum_{i>j} v_i)
      const ge = w[j] + v[j];
      r[j] = dx * 0.5 * ((j >= 1 ? ge : 0) + (j <= n - 2 ? w[j] : 0));
    }
    return r;
  };
  const eps = 1e-6;
  let u = Float64Array.from(gradient2(Array.from({ length: n }, (_, i) => i * dx), f));
  for (let it = 0; it < iterations; it++) {
    const Du = new Float64Array(n - 1); for (let i = 0; i < n - 1; i++) Du[i] = u[i + 1] - u[i];
    const q = new Float64Array(n - 1); for (let i = 0; i < n - 1; i++) q[i] = 1 / Math.sqrt(Du[i] * Du[i] + eps);
    const res = A(u); for (let i = 0; i < n; i++) res[i] -= f[i];
    const g = At(res); for (let i = 0; i < n; i++) g[i] *= dx;
    for (let i = 0; i < n - 1; i++) { const t = alpha * Du[i] * q[i]; g[i] -= t; g[i + 1] += t; }
    const H = (s: Float64Array) => {
      const r = At(A(s)); for (let i = 0; i < n; i++) r[i] *= dx;
      for (let i = 0; i < n - 1; i++) { const t = alpha * q[i] * (s[i + 1] - s[i]); r[i] -= t; r[i + 1] += t; }
      return r;
    };
    // conjugate gradients on H s = -g
    const s = new Float64Array(n), r = Float64Array.from(g, (v) => -v), pd = Float64Array.from(r);
    let rr = 0; for (let i = 0; i < n; i++) rr += r[i] * r[i];
    const rr0 = rr;
    for (let k = 0; k < 300 && rr > 1e-16 * rr0 && rr > 0; k++) {
      const Hp = H(pd); let pHp = 0; for (let i = 0; i < n; i++) pHp += pd[i] * Hp[i];
      if (!(pHp > 0)) break;
      const a = rr / pHp; let rn = 0;
      for (let i = 0; i < n; i++) { s[i] += a * pd[i]; r[i] -= a * Hp[i]; rn += r[i] * r[i]; }
      const b = rn / rr; rr = rn;
      for (let i = 0; i < n; i++) pd[i] = r[i] + b * pd[i];
    }
    let sn = 0, un = 0; for (let i = 0; i < n; i++) { u[i] += s[i]; sn += s[i] * s[i]; un += u[i] * u[i]; }
    if (Math.sqrt(sn) < 1e-6 * (Math.sqrt(un) || 1)) break;
  }
  // back to physical units: u is d(f)/d(s) with s = t / T and f = x / sd
  const out = new Array<number>(n); for (let i = 0; i < n; i++) out[i] = (u[i] * sd) / T;
  return out;
}

export interface DerivOptions { method: DerivMethod; window?: number; order?: number; alpha?: number }

/** Time derivative of one variable. t may be uneven only for 'fd2'. */
export function derivative(t: ArrayLike<number>, x: ArrayLike<number>, o: DerivOptions): number[] {
  const n = x.length;
  if (o.method === 'fd2') return gradient2(t, x);
  const dt = (t[n - 1] - t[0]) / (n - 1);
  for (let i = 1; i < n; i++) if (Math.abs(t[i] - t[i - 1] - dt) > 1e-6 * Math.abs(dt)) throw new Error('This derivative method needs evenly spaced times; use second-order differences for uneven times.');
  if (o.method === 'fd4') return gradient4(dt, x);
  if (o.method === 'sg') return savgolDerivative(dt, x, o.window ?? 11, o.order ?? 3);
  return tvDerivative(dt, x, o.alpha ?? 1e-6);
}

// ---------------------------------------------------------------- library

export interface Term { label: string; pow?: number[]; fn?: 'sin' | 'cos'; v?: number }
export interface LibraryOptions { degree: number; trig: boolean; constant: boolean }

const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const sup = (n: number) => String(n).split('').map((c) => SUP[+c]).join('');

export function buildTerms(names: string[], o: LibraryOptions): Term[] {
  const nv = names.length, terms: Term[] = [];
  const rec = (i: number, left: number, pw: number[]) => {
    if (i === nv) { const deg = pw.reduce((a, b) => a + b, 0); if (deg === 0 && !o.constant) return; terms.push({ pow: [...pw], label: deg === 0 ? '1' : pw.map((p, k) => (p === 0 ? '' : names[k] + (p > 1 ? sup(p) : ''))).filter(Boolean).join(' ') }); return; }
    for (let p = 0; p <= left; p++) { pw[i] = p; rec(i + 1, left - p, pw); }
    pw[i] = 0;
  };
  rec(0, o.degree, new Array(nv).fill(0));
  terms.sort((a, b) => a.pow!.reduce((s, v) => s + v, 0) - b.pow!.reduce((s, v) => s + v, 0) || b.pow!.join('').localeCompare(a.pow!.join('')));
  if (o.trig) for (let v = 0; v < nv; v++) for (const fn of ['sin', 'cos'] as const) terms.push({ fn, v, label: `${fn}(${names[v]})` });
  return terms;
}

export function evalTerm(term: Term, s: ArrayLike<number>): number {
  if (term.fn) return term.fn === 'sin' ? Math.sin(s[term.v!]) : Math.cos(s[term.v!]);
  let r = 1; const pw = term.pow!;
  for (let k = 0; k < pw.length; k++) { const p = pw[k]; if (p) r *= p === 1 ? s[k] : p === 2 ? s[k] * s[k] : s[k] ** p; }
  return r;
}

/** Library matrix as columns (one Float64Array of n values per term). X[v][i] is variable v at sample i. */
export function buildTheta(terms: Term[], X: ArrayLike<number>[]): Float64Array[] {
  const n = X[0].length, nv = X.length, s = new Float64Array(nv);
  const cols = terms.map(() => new Float64Array(n));
  for (let i = 0; i < n; i++) { for (let v = 0; v < nv; v++) s[v] = X[v][i]; for (let k = 0; k < terms.length; k++) cols[k][i] = evalTerm(terms[k], s); }
  return cols;
}

// ---------------------------------------------------------------- sparse regression

export interface Gram { G: Float64Array[]; b: Float64Array[]; yy: number[]; m: number }

/** Normal-equation pieces: G = Theta^T Theta (m x m), b[k] = Theta^T y_k, yy[k] = y_k . y_k. */
export function gram(theta: Float64Array[], Y: ArrayLike<number>[]): Gram {
  const m = theta.length, n = theta[0]?.length ?? 0;
  const G = Array.from({ length: m }, () => new Float64Array(m));
  for (let i = 0; i < m; i++) for (let j = i; j < m; j++) { let s = 0; const a = theta[i], c = theta[j]; for (let r = 0; r < n; r++) s += a[r] * c[r]; G[i][j] = s; G[j][i] = s; }
  const b = Y.map((y) => Float64Array.from(theta, (c) => { let s = 0; for (let r = 0; r < n; r++) s += c[r] * y[r]; return s; }));
  const yy = Y.map((y) => { let s = 0; for (let r = 0; r < n; r++) s += y[r] * y[r]; return s; });
  return { G, b, yy, m };
}

/** Solve (G[idx,idx] + alpha I) c = b[idx] by Cholesky after scaling the diagonal to one (same answer, far better conditioned). */
export function solveSubset(G: Float64Array[], b: Float64Array, idx: number[], alpha: number): number[] {
  const k = idx.length;
  if (!k) return [];
  const d = idx.map((i) => Math.sqrt(G[i][i] + alpha) || 1);
  const S = Array.from({ length: k }, (_, r) => Float64Array.from({ length: k }, (_, c) => (G[idx[r]][idx[c]] + (r === c ? alpha : 0)) / (d[r] * d[c])));
  const rhs = idx.map((i, r) => b[i] / d[r]);
  for (let jitter = 0; ; jitter = jitter ? jitter * 100 : 1e-14) {
    const L = S.map((r) => Float64Array.from(r));
    for (let r = 0; r < k; r++) L[r][r] += jitter;
    let ok = true;
    for (let j = 0; j < k && ok; j++) {
      let s = L[j][j]; for (let p = 0; p < j; p++) s -= L[j][p] * L[j][p];
      if (!(s > 1e-300)) { ok = false; break; }
      const dj = Math.sqrt(s); L[j][j] = dj;
      for (let i = j + 1; i < k; i++) { let t = L[i][j]; for (let p = 0; p < j; p++) t -= L[i][p] * L[j][p]; L[i][j] = t / dj; }
    }
    if (!ok) { if (jitter > 1e-3) return idx.map(() => 0); continue; }
    const z = new Array<number>(k);
    for (let i = 0; i < k; i++) { let t = rhs[i]; for (let p = 0; p < i; p++) t -= L[i][p] * z[p]; z[i] = t / L[i][i]; }
    for (let i = k - 1; i >= 0; i--) { let t = z[i]; for (let p = i + 1; p < k; p++) t -= L[p][i] * z[p]; z[i] = t / L[i][i]; }
    return z.map((v, i) => v / d[i]);
  }
}

export interface StlsqOptions { threshold: number; alpha: number; maxIter?: number; unbias?: boolean }
export interface StlsqResult { coef: Float64Array[]; iterations: number }

/** Sequentially thresholded ridge regression: fit, zero the coefficients smaller than the threshold, refit the rest, repeat. */
export function stlsq(g: Gram, o: StlsqOptions): StlsqResult {
  const maxIter = o.maxIter ?? 20, m = g.m, nt = g.b.length;
  const coef = Array.from({ length: nt }, () => new Float64Array(m));
  let iterations = 0;
  for (let k = 0; k < nt; k++) {
    let ind = Array.from({ length: m }, (_, i) => i);
    let c = new Float64Array(m);
    for (let it = 0; it < maxIter && ind.length; it++) {
      iterations = Math.max(iterations, it + 1);
      const sol = solveSubset(g.G, g.b[k], ind, o.alpha);
      c = new Float64Array(m); ind.forEach((i, r) => { c[i] = sol[r]; });
      const keep = ind.filter((i) => Math.abs(c[i]) >= o.threshold);
      for (const i of ind) if (Math.abs(c[i]) < o.threshold) c[i] = 0;
      if (keep.length === ind.length) break;
      ind = keep;
    }
    if (!ind.length) c = new Float64Array(m);
    else if (o.unbias !== false) { const sol = solveSubset(g.G, g.b[k], ind, 0); c = new Float64Array(m); ind.forEach((i, r) => { c[i] = sol[r]; }); }
    coef[k] = c;
  }
  return { coef, iterations };
}

/** Relative root-sum-of-squares error of the model's derivatives: ||Y - Theta C|| / ||Y||. */
export function derivError(theta: Float64Array[], Y: ArrayLike<number>[], coef: Float64Array[]): number {
  const n = Y[0].length; let num = 0, den = 0;
  for (let k = 0; k < Y.length; k++) {
    const nz = coef[k].reduce<number[]>((a, v, i) => (v !== 0 ? (a.push(i), a) : a), []);
    for (let r = 0; r < n; r++) { let s = 0; for (const i of nz) s += coef[k][i] * theta[i][r]; const e = Y[k][r] - s; num += e * e; den += Y[k][r] * Y[k][r]; }
  }
  return den > 0 ? Math.sqrt(num / den) : 0;
}

export const countTerms = (coef: Float64Array[]) => coef.reduce((a, c) => a + c.reduce((s, v) => s + (v !== 0 ? 1 : 0), 0), 0);

export interface SweepPoint { threshold: number; terms: number; error: number }
export interface Sweep { points: SweepPoint[]; best: SweepPoint[]; suggested: SweepPoint | null }

/** Thresholds from tiny to large; the model for each; the lowest-error model for every term count; the simplest model within 1.5 times the best error. */
export function sweepThreshold(g: Gram, theta: Float64Array[], Y: ArrayLike<number>[], o: { alpha: number; unbias?: boolean; steps?: number; maxIter?: number }): Sweep {
  const full = stlsq(g, { threshold: 0, alpha: o.alpha, unbias: o.unbias, maxIter: 1 });
  let top = 0; for (const c of full.coef) for (const v of c) top = Math.max(top, Math.abs(v));
  if (!(top > 0)) return { points: [], best: [], suggested: null };
  const steps = o.steps ?? 40, pts: SweepPoint[] = [];
  for (let s = 0; s < steps; s++) {
    const th = top * 10 ** (-5 + (5 * s) / (steps - 1)); // 1e-5 top ... top
    const r = stlsq(g, { threshold: th, alpha: o.alpha, unbias: o.unbias, maxIter: o.maxIter });
    const terms = countTerms(r.coef);
    pts.push({ threshold: th, terms, error: terms ? derivError(theta, Y, r.coef) : 1 });
  }
  const byCount = new Map<number, SweepPoint>();
  for (const p of pts) if (p.terms > 0) { const q = byCount.get(p.terms); if (!q || p.error < q.error) byCount.set(p.terms, p); }
  const best = [...byCount.values()].sort((a, b) => a.terms - b.terms);
  let suggested: SweepPoint | null = null;
  if (best.length) {
    const lo = Math.min(...best.map((p) => p.error));
    suggested = best.find((p) => p.error <= 1.5 * lo + 1e-12) ?? best[best.length - 1];
    // the threshold midway (geometrically) between this model's and the next larger-threshold model's thresholds is safest; keep the swept one
  }
  return { points: pts, best, suggested };
}

// ---------------------------------------------------------------- the model, its text, its simulation

export interface Model { names: string[]; terms: Term[]; coef: Float64Array[] }

export function fmtCoef(v: number): string {
  const a = Math.abs(v);
  if (a === 0) return '0';
  const s = a >= 1e4 || a < 1e-3 ? a.toExponential(3).replace(/e\+?(-?)0*(\d+)/, (_, sg, e) => ` × 10${[...(sg + e)].map((c) => (c === '-' ? '⁻' : SUP[+c])).join('')}`) : String(+a.toPrecision(4));
  return s;
}

/** "dx/dt = -10 x + 10 y" for each variable. */
export function equationLines(m: Model): string[] {
  return m.names.map((n, k) => {
    const parts: string[] = [];
    m.coef[k].forEach((c, i) => {
      if (c === 0) return;
      const t = m.terms[i].label, mag = fmtCoef(c), body = t === '1' ? mag : /^1(\.0+)?$/.test(mag) ? t : `${mag} ${t}`;
      parts.push(`${c < 0 ? '−' : '+'} ${body}`);
    });
    const rhs = parts.length ? parts.join(' ').replace(/^\+ /, '').replace(/^− /, '−') : '0';
    return `d${n}/dt = ${rhs}`;
  });
}

/** Python-style text of the model. */
export function equationPython(m: Model): string[] {
  return m.names.map((n, k) => {
    const parts: string[] = [];
    m.coef[k].forEach((c, i) => { if (c !== 0) parts.push(`${c.toPrecision(6)}*${termPython(m.terms[i], m.names)}`); });
    return `d${n}/dt = ${parts.length ? parts.join(' + ').replace(/\+ -/g, '- ') : '0'}`;
  });
}
function termPython(t: Term, names: string[]): string {
  if (t.fn) return `${t.fn}(${names[t.v!]})`;
  const f = t.pow!.map((p, k) => (p === 0 ? '' : p === 1 ? names[k] : `${names[k]}**${p}`)).filter(Boolean);
  return f.length ? f.join('*') : '1';
}

export function rhsFn(m: Model): (s: ArrayLike<number>, out: Float64Array) => void {
  const act = m.coef.map((c) => c.reduce<number[]>((a, v, i) => (v !== 0 ? (a.push(i), a) : a), []));
  return (s, out) => {
    for (let k = 0; k < m.coef.length; k++) { let r = 0; for (const i of act[k]) r += m.coef[k][i] * evalTerm(m.terms[i], s); out[k] = r; }
  };
}

export interface SimResult { t: number[]; X: number[][]; diverged: boolean; divergedAt?: number }

/** Fixed-step RK4 of dx/dt = f(x) from x0, sampled at the times t (several steps between samples). */
export function simulate(f: (s: ArrayLike<number>, out: Float64Array) => void, x0: number[], t: ArrayLike<number>, sub = 4): SimResult {
  const nv = x0.length, n = t.length, X = x0.map(() => [] as number[]);
  const s = Float64Array.from(x0), k1 = new Float64Array(nv), k2 = new Float64Array(nv), k3 = new Float64Array(nv), k4 = new Float64Array(nv), tmp = new Float64Array(nv);
  const rec = () => { for (let v = 0; v < nv; v++) X[v].push(s[v]); };
  rec();
  for (let i = 1; i < n; i++) {
    const h = (t[i] - t[i - 1]) / sub;
    for (let q = 0; q < sub; q++) {
      f(s, k1); for (let v = 0; v < nv; v++) tmp[v] = s[v] + 0.5 * h * k1[v];
      f(tmp, k2); for (let v = 0; v < nv; v++) tmp[v] = s[v] + 0.5 * h * k2[v];
      f(tmp, k3); for (let v = 0; v < nv; v++) tmp[v] = s[v] + h * k3[v];
      f(tmp, k4); for (let v = 0; v < nv; v++) s[v] += (h / 6) * (k1[v] + 2 * k2[v] + 2 * k3[v] + k4[v]);
    }
    let bad = false; for (let v = 0; v < nv; v++) if (!Number.isFinite(s[v]) || Math.abs(s[v]) > 1e9) bad = true;
    if (bad) { return { t: Array.from(t).slice(0, i), X: X.map((c) => c), diverged: true, divergedAt: t[i] }; }
    rec();
  }
  return { t: Array.from(t), X, diverged: false };
}

// ---------------------------------------------------------------- example systems

export interface PresetSpec { id: string; name: string; names: string[]; x0: number[]; dt: number; steps: number; rhs: (s: ArrayLike<number>, out: Float64Array) => void; truth: string[]; degree: number; threshold: number; trig?: boolean; note: string }

export const PRESETS: PresetSpec[] = [
  { id: 'lorenz', name: 'Lorenz system', names: ['x', 'y', 'z'], x0: [-8, 8, 27], dt: 0.005, steps: 2000, degree: 2, threshold: 0.1,
    rhs: (s, o) => { o[0] = 10 * (s[1] - s[0]); o[1] = s[0] * (28 - s[2]) - s[1]; o[2] = s[0] * s[1] - (8 / 3) * s[2]; },
    truth: ['dx/dt = −10 x + 10 y', 'dy/dt = 28 x − y − x z', 'dz/dt = −2.667 z + x y'], note: 'Lorenz 1963 with sigma = 10, rho = 28, beta = 8/3.' },
  { id: 'lotka', name: 'Lotka-Volterra predator and prey', names: ['x', 'y'], x0: [10, 5], dt: 0.02, steps: 1500, degree: 2, threshold: 0.05,
    rhs: (s, o) => { o[0] = 1.0 * s[0] - 0.1 * s[0] * s[1]; o[1] = -1.5 * s[1] + 0.075 * s[0] * s[1]; },
    truth: ['dx/dt = x − 0.1 x y', 'dy/dt = −1.5 y + 0.075 x y'], note: 'Prey x grows at rate 1, predators y die at rate 1.5; each meeting changes them by -0.1 and +0.075.' },
  { id: 'damped', name: 'Damped oscillator', names: ['x', 'v'], x0: [2, 0], dt: 0.02, steps: 1000, degree: 3, threshold: 0.05,
    rhs: (s, o) => { o[0] = s[1]; o[1] = -4 * s[0] - 0.4 * s[1]; },
    truth: ['dx/dt = v', 'dv/dt = −4 x − 0.4 v'], note: 'A mass on a spring: frequency 2 rad/s, damping 0.4 per second.' },
  { id: 'duffing', name: 'Duffing oscillator (double well)', names: ['x', 'v'], x0: [0.5, 0.5], dt: 0.02, steps: 1500, degree: 3, threshold: 0.05,
    rhs: (s, o) => { o[0] = s[1]; o[1] = -0.2 * s[1] + s[0] - s[0] ** 3; },
    truth: ['dx/dt = v', 'dv/dt = x − 0.2 v − x³'], note: 'x″ = x − x³ − 0.2 x′, a damped particle in a double well.' },
  { id: 'vdp', name: 'Van der Pol oscillator', names: ['x', 'v'], x0: [0.5, 0], dt: 0.02, steps: 1500, degree: 3, threshold: 0.1,
    rhs: (s, o) => { o[0] = s[1]; o[1] = 2 * (1 - s[0] * s[0]) * s[1] - s[0]; },
    truth: ['dx/dt = v', 'dv/dt = −x + 2 v − 2 x² v'], note: 'Self-sustained oscillation with nonlinear damping, mu = 2.' },
  { id: 'logistic', name: 'Logistic growth', names: ['x'], x0: [0.5], dt: 0.05, steps: 300, degree: 3, threshold: 0.02,
    rhs: (s, o) => { o[0] = s[0] - 0.1 * s[0] * s[0]; },
    truth: ['dx/dt = x − 0.1 x²'], note: 'Growth rate 1, carrying capacity 10.' },
];

/** Time series of a preset, sampled every dt (RK4 with many sub-steps, so the data are exact to rounding). */
export function generate(p: PresetSpec): { t: number[]; X: number[][] } {
  const t = Array.from({ length: p.steps }, (_, i) => i * p.dt);
  const r = simulate(p.rhs, p.x0, t, 20);
  return { t: r.t, X: r.X };
}

/** Mulberry32 uniform generator in [0,1). */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/** Add Gaussian noise whose standard deviation is `pct` per cent of each variable's own standard deviation. */
export function addNoise(X: number[][], pct: number, seed: number): number[][] {
  if (!(pct > 0)) return X;
  const u = rng(seed);
  const gauss = () => Math.sqrt(-2 * Math.log(u() || 1e-12)) * Math.cos(2 * Math.PI * u());
  return X.map((c) => { const m = c.reduce((a, b) => a + b, 0) / c.length, sd = Math.sqrt(c.reduce((a, b) => a + (b - m) ** 2, 0) / c.length); return c.map((v) => v + (pct / 100) * sd * gauss()); });
}

// ---------------------------------------------------------------- the whole pipeline

export interface DiscoverOptions { deriv: DerivOptions; library: LibraryOptions; threshold: number; alpha: number; maxIter?: number; unbias?: boolean }
export interface Discovery { model: Model; theta: Float64Array[]; Y: number[][]; gram: Gram; error: number; iterations: number }

export function discover(names: string[], t: ArrayLike<number>, X: number[][], o: DiscoverOptions): Discovery {
  if (!X.length || X.length > 4) throw new Error('Use between one and four variables.');
  const n = X[0].length;
  if (n < 10) throw new Error('Need at least 10 rows of data.');
  const Y = X.map((x) => derivative(t, x, o.deriv));
  const terms = buildTerms(names, o.library);
  if (n < terms.length + 2) throw new Error(`The library has ${terms.length} terms but there are only ${n} rows. Lower the degree or add data.`);
  const theta = buildTheta(terms, X), g = gram(theta, Y);
  const r = stlsq(g, { threshold: o.threshold, alpha: o.alpha, maxIter: o.maxIter, unbias: o.unbias });
  return { model: { names, terms, coef: r.coef }, theta, Y, gram: g, error: derivError(theta, Y, r.coef), iterations: r.iterations };
}
