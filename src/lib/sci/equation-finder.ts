// Equation finder: sparse regression (SINDy-style) over a library of candidate terms, plus a small
// symbolic regression, ranked by fit against complexity. Plain TypeScript, no DOM.

// ---------------------------------------------------------------------------------------------
// Linear algebra: least squares by Householder QR on column-scaled data
/** Solve min |A x - b| for a column list `cols` (each of length n). Returns coefficients (rank-deficient columns get 0). */
export function lstsq(cols: Float64Array[], b: Float64Array): Float64Array {
  const p = cols.length, n = b.length; if (p === 0) return new Float64Array(0);
  const scale = cols.map((c) => { let s = 0; for (let i = 0; i < n; i++) s += c[i] * c[i]; return Math.sqrt(s) || 1; });
  const A = cols.map((c, j) => { const a = new Float64Array(n); for (let i = 0; i < n; i++) a[i] = c[i] / scale[j]; return a; });
  const y = Float64Array.from(b); const R = new Float64Array(p * p); const used: number[] = []; const dead = new Set<number>();
  for (let j = 0; j < p; j++) {
    // Householder on column j below row j
    const v = new Float64Array(n); let nrm = 0; for (let i = j; i < n; i++) { v[i] = A[j][i]; nrm += v[i] * v[i]; } nrm = Math.sqrt(nrm);
    if (nrm < 1e-10) { dead.add(j); continue; }
    const alpha = v[j] > 0 ? -nrm : nrm; v[j] -= alpha; let vn = 0; for (let i = j; i < n; i++) vn += v[i] * v[i];
    if (vn > 0) {
      for (let k = j; k < p; k++) { let d = 0; for (let i = j; i < n; i++) d += v[i] * A[k][i]; const f = 2 * d / vn; for (let i = j; i < n; i++) A[k][i] -= f * v[i]; }
      let d = 0; for (let i = j; i < n; i++) d += v[i] * y[i]; const f = 2 * d / vn; for (let i = j; i < n; i++) y[i] -= f * v[i];
    }
    used.push(j);
  }
  // back substitution on the upper triangle (rows j, columns k >= j)
  const x = new Float64Array(p);
  for (let jj = used.length - 1; jj >= 0; jj--) {
    const j = used[jj]; let s = y[j]; for (let kk = jj + 1; kk < used.length; kk++) { const k = used[kk]; s -= A[k][j] * x[k]; }
    const d = A[j][j]; x[j] = Math.abs(d) > 1e-12 ? s / d : 0;
  }
  void R; for (let j = 0; j < p; j++) x[j] = x[j] / scale[j];
  return x;
}

// ---------------------------------------------------------------------------------------------
// Libraries of candidate terms
export type Term = { name: string; cost: number; f: (v: ArrayLike<number>) => number };
export type LibOptions = { degree: number; trig: boolean; exp: boolean; inv: boolean; sqrt: boolean; log: boolean };
export const defaultLib: LibOptions = { degree: 3, trig: false, exp: false, inv: false, sqrt: false, log: false };

/** All monomials in the named variables up to a degree, plus optional functions of each variable. */
export function makeLibrary(vars: string[], o: LibOptions): Term[] {
  const out: Term[] = [{ name: '1', cost: 1, f: () => 1 }]; const nv = vars.length;
  const rec = (start: number, left: number, pow: number[]) => {
    const deg = pow.reduce((a, b) => a + b, 0);
    if (deg > 0) { const p = pow.slice(); out.push({ name: p.map((e, i) => e === 0 ? '' : e === 1 ? vars[i] : `${vars[i]}^${e}`).filter(Boolean).join('·'), cost: 1 + deg, f: (v) => { let r = 1; for (let i = 0; i < nv; i++) if (p[i]) r *= p[i] === 1 ? v[i] : v[i] ** p[i]; return r; } }); }
    if (left === 0) return; for (let i = start; i < nv; i++) { pow[i]++; rec(i, left - 1, pow); pow[i]--; }
  };
  rec(0, o.degree, new Array(nv).fill(0));
  vars.forEach((nm, i) => {
    if (o.trig) { out.push({ name: `sin(${nm})`, cost: 3, f: (v) => Math.sin(v[i]) }); out.push({ name: `cos(${nm})`, cost: 3, f: (v) => Math.cos(v[i]) }); }
    if (o.exp) out.push({ name: `exp(${nm})`, cost: 3, f: (v) => Math.exp(v[i]) });
    if (o.inv) out.push({ name: `1/${nm}`, cost: 3, f: (v) => 1 / v[i] });
    if (o.sqrt) out.push({ name: `sqrt(${nm})`, cost: 3, f: (v) => Math.sqrt(v[i]) });
    if (o.log) out.push({ name: `log(${nm})`, cost: 3, f: (v) => Math.log(v[i]) });
  });
  return out;
}
/** Evaluate library columns on rows of data (data[var][row]). Columns with non-finite values are dropped. */
export function evalLibrary(lib: Term[], data: Float64Array[]): { terms: Term[]; cols: Float64Array[] } {
  const n = data[0].length, nv = data.length, row = new Float64Array(nv), terms: Term[] = [], cols: Float64Array[] = [];
  for (const t of lib) { const c = new Float64Array(n); let good = true; for (let i = 0; i < n && good; i++) { for (let j = 0; j < nv; j++) row[j] = data[j][i]; const v = t.f(row); if (!Number.isFinite(v)) good = false; c[i] = v; } if (good) { terms.push(t); cols.push(c); } }
  return { terms, cols };
}

// ---------------------------------------------------------------------------------------------
// Sequential thresholded least squares and the ranked list of candidate equations
export type Candidate = { support: number[]; coef: number[]; rmse: number; r2: number; complexity: number; bic: number; names: string[]; text: string };
export function fmtCoef(x: number): string { const a = Math.abs(x); if (a === 0) return '0'; if (a >= 1e5 || a < 1e-3) return x.toExponential(2); return String(+x.toPrecision(4)); }
export function equationText(lhs: string, names: string[], coef: number[]): string {
  if (!names.length) return `${lhs} = 0`; let s = `${lhs} =`;
  names.forEach((nm, i) => { const c = coef[i], a = Math.abs(c); const sign = c < 0 ? ' − ' : i === 0 ? ' ' : ' + '; const num = fmtCoef(a); s += nm === '1' ? `${sign}${num}` : `${sign}${a === 1 ? '' : num + '·'}${nm}`; });
  return s.replace('=  −', '= −').replace('= −  ', '= −');
}
function fitSupport(cols: Float64Array[], terms: Term[], y: Float64Array, support: number[], lhs: string): Candidate {
  const n = y.length; const x = lstsq(support.map((j) => cols[j]), y); const res = new Float64Array(n); let ssr = 0, sst = 0, mean = 0; for (let i = 0; i < n; i++) mean += y[i]; mean /= n;
  for (let i = 0; i < n; i++) { let p = 0; for (let k = 0; k < support.length; k++) p += x[k] * cols[support[k]][i]; res[i] = y[i] - p; ssr += res[i] * res[i]; sst += (y[i] - mean) ** 2; }
  const rmse = Math.sqrt(ssr / n), k = support.length;
  const mse = Math.max(ssr / n, 1e-300 + sst * 1e-30); const bic = n * Math.log(mse) + k * Math.log(n);
  const names = support.map((j) => terms[j].name), complexity = support.reduce((a, j) => a + terms[j].cost, 0);
  return { support, coef: Array.from(x), rmse, r2: sst > 0 ? 1 - ssr / sst : 1, complexity, bic, names, text: equationText(lhs, names, Array.from(x)) };
}
/** STLSQ: fit, drop terms whose |coefficient| (in units of the largest scaled one) is below `lambda`, repeat. */
export function stlsq(cols: Float64Array[], y: Float64Array, lambda: number, iters = 12): number[] {
  const p = cols.length; let support = Array.from({ length: p }, (_, j) => j); const norm = cols.map((c) => Math.sqrt(c.reduce((a, v) => a + v * v, 0)) || 1); const ny = Math.sqrt(y.reduce((a, v) => a + v * v, 0)) || 1;
  for (let it = 0; it < iters; it++) {
    const x = lstsq(support.map((j) => cols[j]), y); const keep: number[] = [];
    support.forEach((j, k) => { if (Math.abs(x[k]) * norm[j] / ny >= lambda) keep.push(j); });
    if (keep.length === support.length) break; support = keep; if (!support.length) break;
  }
  return support;
}
/** Run STLSQ for a ladder of thresholds, add forward-selection models of each size, and give the models ranked by BIC with the Pareto front marked. */
export function discover(lhs: string, terms: Term[], cols: Float64Array[], y: Float64Array, maxTerms = 8): { all: Candidate[]; front: Candidate[]; best: Candidate } {
  const seen = new Map<string, Candidate>(); const add = (sup: number[]) => { if (!sup.length || sup.length > maxTerms) return; const key = sup.slice().sort((a, b) => a - b).join(','); if (!seen.has(key)) seen.set(key, fitSupport(cols, terms, y, sup.slice().sort((a, b) => a - b), lhs)); };
  for (let e = -6; e <= 0.2; e += 0.25) add(stlsq(cols, y, Math.pow(10, e)));
  // greedy forward selection (orthogonal-matching-pursuit style) gives one model per size
  const sup: number[] = []; for (let size = 1; size <= Math.min(maxTerms, cols.length); size++) {
    let bestJ = -1, bestS = Infinity; for (let j = 0; j < cols.length; j++) { if (sup.includes(j)) continue; const c = fitSupport(cols, terms, y, [...sup, j], lhs); const s = c.rmse; if (s < bestS) { bestS = s; bestJ = j; } }
    if (bestJ < 0) break; sup.push(bestJ); add(sup.slice());
  }
  const all = [...seen.values()].sort((a, b) => a.bic - b.bic);
  const front = paretoFront(all);
  // the preferred model: the simplest one whose error is within a whisker of the best BIC model's error
  let best = all[0]; const tol = Math.max(best.rmse * 1.01, 1e-5 * (Math.sqrt(y.reduce((a, v) => a + v * v, 0) / y.length) || 1));
  for (const c of front) if (c.rmse <= tol && c.complexity < best.complexity) best = c;
  return { all, front, best };
}
export function paretoFront(cs: Candidate[]): Candidate[] {
  const s = cs.slice().sort((a, b) => a.complexity - b.complexity || a.rmse - b.rmse); const out: Candidate[] = []; let bestE = Infinity;
  for (const c of s) if (c.rmse < bestE * 0.999999) { out.push(c); bestE = c.rmse; } return out;
}

// ---------------------------------------------------------------------------------------------
// Dynamics: derivatives and the SINDy loop
/** Derivative of each column with respect to the time column, by central differences (order 2 or 4 inside, one-sided at the ends). Returns the rows used. */
export function derivatives(t: Float64Array, X: Float64Array[], order: 2 | 4 = 4): { d: Float64Array[]; rows: number[] } {
  const n = t.length, rows: number[] = [], d = X.map(() => [] as number[]); const m = order === 4 ? 2 : 1;
  for (let i = m; i < n - m; i++) {
    rows.push(i);
    X.forEach((x, k) => {
      if (order === 2) d[k].push((x[i + 1] - x[i - 1]) / (t[i + 1] - t[i - 1]));
      else { const h = (t[i + 2] - t[i - 2]) / 4; d[k].push((-x[i + 2] + 8 * x[i + 1] - 8 * x[i - 1] + x[i - 2]) / (12 * h)); }
    });
  }
  return { d: d.map((a) => Float64Array.from(a)), rows };
}
export type DynModel = { lhs: string; best: Candidate; front: Candidate[]; all: Candidate[] };
export function discoverDynamics(t: Float64Array, X: Float64Array[], names: string[], o: LibOptions, derivs?: Float64Array[], order: 2 | 4 = 4, maxTerms = 8): DynModel[] {
  let D: Float64Array[], rows: number[];
  if (derivs) { D = derivs; rows = D[0].map((_, i) => i); } else { const r = derivatives(t, X, order); D = r.d; rows = r.rows; }
  const data = X.map((x) => Float64Array.from(rows, (i) => x[i])); const lib = makeLibrary(names, o); const { terms, cols } = evalLibrary(lib, data);
  return D.map((y, k) => { const r = discover(`d${names[k]}/dt`, terms, cols, y, maxTerms); return { lhs: `d${names[k]}/dt`, best: r.best, front: r.front, all: r.all }; });
}
/** Integrate dx/dt = sum of terms with RK4, from x0 over the given times (substeps between samples). */
export function simulate(models: DynModel[], terms: Term[][], x0: number[], t: Float64Array, sub = 4): Float64Array[] {
  const nv = x0.length; const out = x0.map(() => new Float64Array(t.length)); let x = x0.slice(); x.forEach((v, k) => (out[k][0] = v));
  const rhs = (s: number[]) => models.map((m, k) => { let r = 0; m.best.support.forEach((j, q) => (r += m.best.coef[q] * terms[k][j].f(s))); return r; });
  for (let i = 1; i < t.length; i++) {
    const h = (t[i] - t[i - 1]) / sub; for (let s = 0; s < sub; s++) {
      const k1 = rhs(x), k2 = rhs(x.map((v, j) => v + h / 2 * k1[j])), k3 = rhs(x.map((v, j) => v + h / 2 * k2[j])), k4 = rhs(x.map((v, j) => v + h * k3[j]));
      x = x.map((v, j) => v + h / 6 * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]));
    }
    x.forEach((v, k) => (out[k][i] = Number.isFinite(v) ? v : NaN));
  }
  void nv; return out;
}

// ---------------------------------------------------------------------------------------------
// Symbolic regression: a small genetic programme with linear scaling (y ~ a + b f(x), a and b by least squares)
export type Tree = { op: string; a?: Tree; b?: Tree; v?: number; k?: number };
const UN: Record<string, (x: number) => number> = { sin: Math.sin, cos: Math.cos, exp: (x) => (x > 50 ? NaN : Math.exp(x)), log: (x) => (x > 0 ? Math.log(x) : NaN), sqrt: (x) => (x >= 0 ? Math.sqrt(x) : NaN), sq: (x) => x * x, neg: (x) => -x, inv: (x) => (Math.abs(x) > 1e-9 ? 1 / x : NaN) };
const BIN: Record<string, (x: number, y: number) => number> = { '+': (x, y) => x + y, '-': (x, y) => x - y, '*': (x, y) => x * y, '/': (x, y) => (Math.abs(y) > 1e-9 ? x / y : NaN) };
export const ALL_OPS = { unary: ['sin', 'cos', 'exp', 'log', 'sqrt', 'sq', 'neg', 'inv'], binary: ['+', '-', '*', '/'] };
export function evalTree(t: Tree, x: ArrayLike<number>): number {
  switch (t.op) { case 'var': return x[t.k!]; case 'const': return t.v!; default: { const u = UN[t.op]; if (u) return u(evalTree(t.a!, x)); return BIN[t.op](evalTree(t.a!, x), evalTree(t.b!, x)); } }
}
export function treeSize(t: Tree): number { return 1 + (t.a ? treeSize(t.a) : 0) + (t.b ? treeSize(t.b) : 0); }
export function treeText(t: Tree, vars: string[], top = true): string {
  const p = (s: string) => (top ? s : `(${s})`);
  switch (t.op) { case 'var': return vars[t.k!]; case 'const': return fmtCoef(t.v!);
    case 'sq': return `${treeText(t.a!, vars, false)}²`; case 'neg': return `−${treeText(t.a!, vars, false)}`; case 'inv': return `1/${treeText(t.a!, vars, false)}`;
    case '+': case '-': return p(`${treeText(t.a!, vars, false)} ${t.op === '-' ? '−' : '+'} ${treeText(t.b!, vars, false)}`);
    case '*': return `${treeText(t.a!, vars, false)}·${treeText(t.b!, vars, false)}`; case '/': return `${treeText(t.a!, vars, false)}/${treeText(t.b!, vars, false)}`;
    default: return `${t.op}(${treeText(t.a!, vars, true)})`; }
}
export type SRResult = { tree: Tree; a: number; b: number; rmse: number; size: number; text: string; r2: number };
export class SymbolicRegression {
  pop: Tree[] = []; fit: number[] = []; best = new Map<number, SRResult>(); gen = 0; r: () => number; ops: { unary: string[]; binary: string[] };
  X: Float64Array[]; y: Float64Array; n: number; vars: string[]; pts: number; scratch: Float64Array; row: Float64Array;
  constructor(vars: string[], X: Float64Array[], y: Float64Array, rand: () => number, ops = { unary: ['sin', 'cos', 'exp', 'sq', 'sqrt'], binary: ['+', '-', '*', '/'] }, popSize = 300) {
    this.vars = vars; this.X = X; this.y = y; this.n = y.length; this.r = rand; this.ops = ops; this.pts = Math.min(this.n, 200); this.scratch = new Float64Array(this.n); this.row = new Float64Array(vars.length);
    for (let i = 0; i < popSize; i++) this.pop.push(this.randTree(1 + Math.floor(rand() * 4)));
    this.seedSimple(); this.fit = this.pop.map((t) => this.score(t));
  }
  /** Put every small expression (a variable, a function of one, or a constant times one, joined by + - * /) into the starting crowd. */
  seedSimple() {
    const base: Tree[] = []; for (let k = 0; k < this.vars.length; k++) { const v: Tree = { op: 'var', k }; base.push(v); for (const u of this.ops.unary) base.push({ op: u, a: v }); base.push({ op: '*', a: { op: 'const', v: 0.5 }, b: v }); }
    const seeds: Tree[] = [...base]; for (const p of base) for (const q of base) for (const o of this.ops.binary) seeds.push({ op: o, a: p, b: q });
    for (let i = seeds.length - 1; i > 0; i--) { const j = Math.floor(this.r() * (i + 1)); [seeds[i], seeds[j]] = [seeds[j], seeds[i]]; }
    for (const t of seeds.slice(0, Math.floor(this.pop.length * 0.6))) this.pop[Math.floor(this.r() * this.pop.length)] = t;
    this.pop.length = Math.max(this.pop.length, 0); for (const t of base) this.pop[Math.floor(this.r() * this.pop.length)] = t;
  }
  randLeaf(): Tree { if (this.r() < 0.7) return { op: 'var', k: Math.floor(this.r() * this.vars.length) }; return { op: 'const', v: [1, 2, 3, 0.5, -1, Math.PI][Math.floor(this.r() * 6)] }; }
  randTree(depth: number): Tree {
    if (depth <= 0 || this.r() < 0.2) return this.randLeaf();
    if (this.ops.unary.length && this.r() < 0.3) return { op: this.ops.unary[Math.floor(this.r() * this.ops.unary.length)], a: this.randTree(depth - 1) };
    return { op: this.ops.binary[Math.floor(this.r() * this.ops.binary.length)], a: this.randTree(depth - 1), b: this.randTree(depth - 1) };
  }
  /** Evaluate on all rows; returns false when something is not finite. */
  private evalAll(t: Tree, out: Float64Array): boolean { const { X, row, vars } = this; for (let i = 0; i < this.n; i++) { for (let j = 0; j < vars.length; j++) row[j] = X[j][i]; const v = evalTree(t, row); if (!Number.isFinite(v) || Math.abs(v) > 1e12) return false; out[i] = v; } return true; }
  /** Linear scaling: the best a + b f, and the rmse of that. */
  scaled(t: Tree): { a: number; b: number; rmse: number } | null {
    const f = this.scratch; if (!this.evalAll(t, f)) return null; const n = this.n, y = this.y; let mf = 0, my = 0; for (let i = 0; i < n; i++) { mf += f[i]; my += y[i]; } mf /= n; my /= n;
    let cov = 0, vf = 0; for (let i = 0; i < n; i++) { cov += (f[i] - mf) * (y[i] - my); vf += (f[i] - mf) ** 2; }
    const b = vf > 1e-18 ? cov / vf : 0, a = my - b * mf; let s = 0; for (let i = 0; i < n; i++) { const e = y[i] - a - b * f[i]; s += e * e; } return { a, b, rmse: Math.sqrt(s / n) };
  }
  score(t: Tree): number { const s = this.scaled(t); if (!s) return Infinity; return s.rmse * (1 + 0.002 * treeSize(t)) + 1e-12 * treeSize(t); }
  private pick(): Tree { let b = Math.floor(this.r() * this.pop.length); for (let k = 0; k < 4; k++) { const c = Math.floor(this.r() * this.pop.length); if (this.fit[c] < this.fit[b]) b = c; } return this.pop[b]; }
  private nodes(t: Tree, out: Tree[] = []): Tree[] { out.push(t); if (t.a) this.nodes(t.a, out); if (t.b) this.nodes(t.b, out); return out; }
  private clone(t: Tree): Tree { return { op: t.op, v: t.v, k: t.k, a: t.a && this.clone(t.a), b: t.b && this.clone(t.b) }; }
  mutate(t: Tree): Tree {
    const c = this.clone(t), ns = this.nodes(c), nd = ns[Math.floor(this.r() * ns.length)], m = this.r();
    if (m < 0.35) { const sub = this.randTree(2); Object.assign(nd, { op: sub.op, v: sub.v, k: sub.k, a: sub.a, b: sub.b }); }
    else if (m < 0.6 && nd.op === 'const') nd.v = nd.v! * (1 + 0.2 * (this.r() - 0.5)) + 0.05 * (this.r() - 0.5);
    else if (m < 0.8 && nd.op === 'var') nd.k = Math.floor(this.r() * this.vars.length);
    else if (nd.a && !nd.b && this.ops.unary.length) nd.op = this.ops.unary[Math.floor(this.r() * this.ops.unary.length)];
    else if (nd.a && nd.b) nd.op = this.ops.binary[Math.floor(this.r() * this.ops.binary.length)];
    else { const sub = this.randTree(1); Object.assign(nd, { op: sub.op, v: sub.v, k: sub.k, a: sub.a, b: sub.b }); }
    return treeSize(c) > 30 ? t : c;
  }
  cross(a: Tree, b: Tree): Tree { const c = this.clone(a), ns = this.nodes(c), nd = ns[Math.floor(this.r() * ns.length)], bs = this.nodes(b), src = this.clone(bs[Math.floor(this.r() * bs.length)]); Object.assign(nd, { op: src.op, v: src.v, k: src.k, a: src.a, b: src.b }); return treeSize(c) > 30 ? a : c; }
  record(t0: Tree) { let t = fold(t0); let s = this.scaled(t); if (!s) return; const size = treeSize(t), cur = this.best.get(size); if (!cur || s.rmse < cur.rmse - 1e-12) { if (this.hasConst(t)) { t = this.tune(t); s = this.scaled(t) || s; } const my = this.y.reduce((p, v) => p + v, 0) / this.n; let sst = 0; for (let i = 0; i < this.n; i++) sst += (this.y[i] - my) ** 2; this.best.set(size, { tree: this.clone(t), a: s.a, b: s.b, rmse: s.rmse, size, text: scaledText(t, s.a, s.b, this.vars), r2: sst > 0 ? 1 - (s.rmse * s.rmse * this.n) / sst : 1 }); } }
  step(gens = 1) {
    for (let g = 0; g < gens; g++) {
      const np: Tree[] = [], nf: number[] = []; let bi = 0; for (let i = 1; i < this.pop.length; i++) if (this.fit[i] < this.fit[bi]) bi = i;
      np.push(this.pop[bi]); nf.push(this.fit[bi]);
      while (np.length < this.pop.length) { const q = this.r(); let c: Tree; if (q < 0.15) c = this.randTree(1 + Math.floor(this.r() * 3)); else if (q < 0.55) c = this.cross(this.pick(), this.pick()); else c = this.mutate(this.pick()); const s = this.score(c); np.push(c); nf.push(s); }
      this.pop = np; this.fit = nf; this.gen++; for (const t of this.pop) this.record(t);
      if (this.gen % 3 === 0) { const idx = this.fit.map((f, i) => [f, i]).sort((a, b) => a[0] - b[0]).slice(0, 8).map((q) => q[1]); for (const i of idx) { const t2 = this.tune(this.pop[i]); const s2 = this.score(t2); if (s2 < this.fit[i]) { this.pop[i] = t2; this.fit[i] = s2; this.record(t2); } } }
    }
  }
  hasConst(t: Tree): boolean { return t.op === 'const' || (!!t.a && this.hasConst(t.a)) || (!!t.b && this.hasConst(t.b)); }
  /** Hill-climb the constants inside a tree (coordinate search), keeping the linear scaling. */
  tune(t: Tree): Tree {
    const c = this.clone(t), cs = this.nodes(c).filter((q) => q.op === 'const'); let cur = this.scaled(c)?.rmse ?? Infinity;
    for (let pass = 0; pass < 6; pass++) for (const q of cs) for (const d of [0.3, 0.1, 0.03, 0.01, 0.003, 0.001, 0.0003, 0.0001]) {
      const v0 = q.v!; let improved = false;
      for (const cand of [v0 * (1 + d), v0 * (1 - d), v0 + d, v0 - d]) { q.v = cand; const r = this.scaled(c)?.rmse ?? Infinity; if (r < cur - 1e-14) { cur = r; improved = true; break; } q.v = v0; }
      if (!improved) q.v = v0;
    }
    return c;
  }
  front(): SRResult[] {
    const all = [...this.best.values()].sort((a, b) => a.size - b.size); const out: SRResult[] = []; let be = Infinity;
    const sd = Math.sqrt(this.y.reduce((p, v) => p + (v - this.y[0]) ** 2, 0) / this.n) || 1; const floor = 1e-9 * sd;
    for (const c of all) if (c.rmse < be * 0.97 && !(be < floor)) { out.push(c); be = c.rmse; } return out;
  }
}
/** Replace parts of a tree that do not depend on any variable by their value, and drop x - x style leftovers. */
export function fold(t: Tree): Tree {
  if (t.op === 'var' || t.op === 'const') return t; const a = fold(t.a!), b = t.b ? fold(t.b) : undefined;
  if (a.op === 'const' && (!b || b.op === 'const')) { const v = b ? BIN[t.op](a.v!, b.v!) : UN[t.op](a.v!); if (Number.isFinite(v)) return { op: 'const', v }; }
  return { op: t.op, a, b };
}
/** y = a + b f(x), written with the constants folded in where that is simple. */
export function scaledText(t: Tree, a: number, b: number, vars: string[]): string {
  const f = treeText(t, vars, true); const bb = Math.abs(b - 1) < 1e-9 ? '' : `${fmtCoef(b)}·`; const core = bb ? `${bb}${/[+\-−]/.test(f.replace(/^−/, '')) && !f.startsWith('(') ? `(${f})` : f}` : f;
  const aa = Math.abs(a) < 1e-9 * Math.max(1, Math.abs(b)) ? '' : (a < 0 ? ` − ${fmtCoef(-a)}` : ` + ${fmtCoef(a)}`);
  return `${core}${aa}`;
}
