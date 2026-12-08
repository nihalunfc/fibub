// Numerical optimisation in plain TypeScript (no DOM): Nelder-Mead, BFGS, conjugate gradient, a projected
// L-BFGS for box bounds, Levenberg-Marquardt for residual vectors, an augmented Lagrangian for equality and
// inequality constraints (with Lagrange multipliers), and a seeded multi-start search.
// Formulas come from expr.ts; gradients are symbolic when every function in the formula has a known derivative.
import { parse, variables, compile, ExprError, type Node } from './expr.ts';

// ---------- small linear algebra ----------
const dot = (a: ArrayLike<number>, b: ArrayLike<number>) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; };
export const norm2 = (a: ArrayLike<number>) => Math.sqrt(dot(a, a));
const normInf = (a: ArrayLike<number>) => { let m = 0; for (let i = 0; i < a.length; i++) m = Math.max(m, Math.abs(a[i])); return m; };
const axpy = (a: number, x: number[], y: number[]) => y.map((v, i) => v + a * x[i]);

/** Solve A x = b (Gaussian elimination, partial pivoting). Returns null if singular. */
export function solve(A: number[][], b: number[]): number[] | null {
  const n = b.length, M = A.map((r, i) => [...r, b[i]]);
  for (let c = 0; c < n; c++) {
    let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    if (Math.abs(M[p][c]) < 1e-300) return null;
    [M[c], M[p]] = [M[p], M[c]];
    for (let r = c + 1; r < n; r++) { const f = M[r][c] / M[c][c]; if (f) for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]; }
  }
  const x = new Array(n).fill(0);
  for (let r = n - 1; r >= 0; r--) { let s = M[r][n]; for (let k = r + 1; k < n; k++) s -= M[r][k] * x[k]; x[r] = s / M[r][r]; }
  return x.every(Number.isFinite) ? x : null;
}

/** Eigenvalues and eigenvectors (columns) of a symmetric matrix, by cyclic Jacobi rotations. Values ascending. */
export function eigSym(A: number[][]): { values: number[]; vectors: number[][] } {
  const n = A.length, a = A.map((r) => [...r]), v = A.map((_, i) => A.map((__, j) => (i === j ? 1 : 0)));
  for (let sweep = 0; sweep < 60; sweep++) {
    let off = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) off += a[i][j] ** 2;
    if (off < 1e-30) break;
    for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
      if (Math.abs(a[p][q]) < 1e-300) continue;
      const th = (a[q][q] - a[p][p]) / (2 * a[p][q]), t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), s = t * c;
      for (let k = 0; k < n; k++) { const kp = a[k][p], kq = a[k][q]; a[k][p] = c * kp - s * kq; a[k][q] = s * kp + c * kq; }
      for (let k = 0; k < n; k++) { const pk = a[p][k], qk = a[q][k]; a[p][k] = c * pk - s * qk; a[q][k] = s * pk + c * qk; }
      for (let k = 0; k < n; k++) { const kp = v[k][p], kq = v[k][q]; v[k][p] = c * kp - s * kq; v[k][q] = s * kp + c * kq; }
    }
  }
  const idx = a.map((_, i) => i).sort((i, j) => a[i][i] - a[j][j]);
  return { values: idx.map((i) => a[i][i]), vectors: v.map((row) => idx.map((i) => row[i])) };
}

/** A seeded random generator (mulberry32) and a normal draw from it. */
export function rng(seed: number) {
  let s = (seed >>> 0) || 1;
  const u = () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  let spare: number | null = null;
  const n = () => { if (spare !== null) { const r = spare; spare = null; return r; } let a = 0; while (a === 0) a = u(); const b = u(), m = Math.sqrt(-2 * Math.log(a)); spare = m * Math.sin(2 * Math.PI * b); return m * Math.cos(2 * Math.PI * b); };
  return { u, n };
}

// ---------- symbolic derivatives of expr.ts formulas ----------
const K = (v: number): Node => ({ t: 'num', v });
const isK = (a: Node, v?: number): a is { t: 'num'; v: number } => a.t === 'num' && (v === undefined || a.v === v);
const A = (a: Node, b: Node): Node => (isK(a, 0) ? b : isK(b, 0) ? a : isK(a) && isK(b) ? K(a.v + b.v) : { t: 'bin', op: '+', a, b });
const M = (a: Node, b: Node): Node => (isK(a, 0) || isK(b, 0) ? K(0) : isK(a, 1) ? b : isK(b, 1) ? a : isK(a) && isK(b) ? K(a.v * b.v) : { t: 'bin', op: '*', a, b });
const Ng = (a: Node): Node => (isK(a) ? K(-a.v) : { t: 'neg', a });
const S = (a: Node, b: Node): Node => (isK(b, 0) ? a : isK(a, 0) ? Ng(b) : { t: 'bin', op: '-', a, b });
const D = (a: Node, b: Node): Node => (isK(a, 0) ? K(0) : isK(b, 1) ? a : { t: 'bin', op: '/', a, b });
const P = (a: Node, b: Node): Node => (isK(b, 1) ? a : isK(b, 0) ? K(1) : { t: 'bin', op: '^', a, b });
const F = (name: string, ...args: Node[]): Node => ({ t: 'fn', name, args });
const has = (n: Node, v: string): boolean => (n.t === 'var' ? n.name === v : n.t === 'neg' ? has(n.a, v) : n.t === 'bin' ? has(n.a, v) || has(n.b, v) : n.t === 'fn' ? n.args.some((a) => has(a, v)) : false);

/** d n / d v as a formula, or null if some function has no derivative here (min, max). */
export function deriv(n: Node, v: string): Node | null {
  if (!has(n, v)) return K(0);
  switch (n.t) {
    case 'num': return K(0);
    case 'var': return K(n.name === v ? 1 : 0);
    case 'neg': { const a = deriv(n.a, v); return a && Ng(a); }
    case 'bin': {
      const a = deriv(n.a, v), b = deriv(n.b, v);
      if (!a || !b) return null;
      switch (n.op) {
        case '+': return A(a, b);
        case '-': return S(a, b);
        case '*': return A(M(a, n.b), M(n.a, b));
        case '/': return D(S(M(a, n.b), M(n.a, b)), P(n.b, K(2)));
        case '^':
          if (!has(n.b, v)) return M(M(n.b, P(n.a, isK(n.b) ? K(n.b.v - 1) : S(n.b, K(1)))), a);
          if (!has(n.a, v)) return M(M(n, F('ln', n.a)), b);
          return M(n, A(M(b, F('ln', n.a)), D(M(n.b, a), n.a)));
      }
      return null;
    }
    case 'fn': {
      const u = n.args[0], du = deriv(u, v);
      if (!du) return null;
      const chain = (g: Node) => M(g, du);
      switch (n.name) {
        case 'sin': return chain(F('cos', u));
        case 'cos': return chain(Ng(F('sin', u)));
        case 'tan': return chain(D(K(1), P(F('cos', u), K(2))));
        case 'asin': return chain(D(K(1), F('sqrt', S(K(1), P(u, K(2))))));
        case 'acos': return chain(Ng(D(K(1), F('sqrt', S(K(1), P(u, K(2)))))));
        case 'atan': return chain(D(K(1), A(K(1), P(u, K(2)))));
        case 'sinh': return chain(F('cosh', u));
        case 'cosh': return chain(F('sinh', u));
        case 'tanh': return chain(D(K(1), P(F('cosh', u), K(2))));
        case 'exp': return chain(n);
        case 'ln': return chain(D(K(1), u));
        case 'log': case 'log10': return chain(D(K(1), M(u, K(Math.LN10))));
        case 'log2': return chain(D(K(1), M(u, K(Math.LN2))));
        case 'sqrt': return chain(D(K(1), M(K(2), n)));
        case 'cbrt': return chain(D(K(1), M(K(3), P(n, K(2)))));
        case 'abs': return chain(D(u, n));
        case 'pow': { const w = deriv({ t: 'bin', op: '^', a: n.args[0], b: n.args[1] }, v); return w; }
        case 'hypot': { const [a, b] = n.args, da = deriv(a, v), db = deriv(b, v); return da && db ? D(A(M(a, da), M(b, db)), n) : null; }
        case 'atan2': { const [a, b] = n.args, da = deriv(a, v), db = deriv(b, v); return da && db ? D(S(M(da, b), M(a, db)), A(P(a, K(2)), P(b, K(2)))) : null; }
        default: return null;
      }
    }
  }
}

/** A formula as readable text. */
export function show(n: Node): string {
  const w = (x: Node, prec: number) => { const s = show(x); return prec > precOf(x) ? `(${s})` : s; };
  const precOf = (x: Node): number => (x.t === 'bin' ? ({ '+': 1, '-': 1, '*': 2, '/': 2, '^': 4 } as Record<string, number>)[x.op] : x.t === 'neg' ? 3 : 5);
  switch (n.t) {
    case 'num': return n.v < 0 ? `(${n.v})` : String(+n.v.toPrecision(10));
    case 'var': return n.name;
    case 'neg': return '-' + w(n.a, 3);
    case 'fn': return `${n.name}(${n.args.map(show).join(', ')})`;
    case 'bin': {
      const p = precOf(n);
      if (n.op === '^') return `${w(n.a, 5)}^${w(n.b, 5)}`;
      return `${w(n.a, p)} ${n.op} ${w(n.b, n.op === '-' || n.op === '/' ? p + 1 : p)}`;
    }
  }
}

// ---------- problem definition ----------
export type Mode = 'min' | 'lsq';
export type Compiled = {
  names: string[]; n: number; mode: Mode; symbolic: boolean; gradText: string[] | null;
  f: (x: number[]) => number; grad: (x: number[]) => number[];
  /** For residual problems. */
  res?: { m: number; r: (x: number[]) => number[]; jac: (x: number[]) => number[][] };
  eq: { text: string[]; h: (x: number[]) => number[]; jac: (x: number[]) => number[][] };
  ineq: { text: string[]; c: (x: number[]) => number[]; jac: (x: number[]) => number[][] };
  evals: { f: number };
};

function fdGradOf(f: (x: number[]) => number, x: number[]): number[] {
  return x.map((xi, i) => { const h = 6e-6 * Math.max(1, Math.abs(xi)), a = x.slice(), b = x.slice(); a[i] += h; b[i] -= h; return (f(a) - f(b)) / (2 * h); });
}
function fdJac(g: (x: number[]) => number[], x: number[], m: number): number[][] {
  const J = Array.from({ length: m }, () => new Array(x.length).fill(0));
  x.forEach((xi, i) => { const h = 6e-6 * Math.max(1, Math.abs(xi)), a = x.slice(), b = x.slice(); a[i] += h; b[i] -= h; const ga = g(a), gb = g(b); for (let k = 0; k < m; k++) J[k][i] = (ga[k] - gb[k]) / (2 * h); });
  return J;
}

/** Split "x^2 + y <= 4" into a constraint: kind 'eq' (h = 0) or 'ineq' (c >= 0), with the node for h or c. */
export function parseConstraint(line: string): { kind: 'eq' | 'ineq'; node: Node; text: string } {
  const m = /^(.*?)(<=|>=|=<|=>|≤|≥|==|<|>|=)(.*)$/s.exec(line.trim());
  if (!m || !m[1].trim() || !m[3].trim()) throw new ExprError('Write a constraint like x + y <= 4, x^2 + y^2 = 1 or y >= 0', 0);
  const l = parse(expandSums(m[1])), r = parse(expandSums(m[3])), op = m[2];
  const text = line.trim().replace(/\s+/g, ' ');
  if (op === '=' || op === '==') return { kind: 'eq', node: { t: 'bin', op: '-', a: l, b: r }, text };
  if (op === '>=' || op === '≥' || op === '=>' || op === '>') return { kind: 'ineq', node: { t: 'bin', op: '-', a: l, b: r }, text };
  return { kind: 'ineq', node: { t: 'bin', op: '-', a: r, b: l }, text };
}

export const MAX_VARS = 50;
/** Nelder-Mead gets slow and unreliable on large problems; the page warns above this many variables. */
export const NM_COMFORT_VARS = 12;
/** A plain-language warning for a method that is a poor choice for this many variables, or null. */
export function varWarning(n: number, method: string): string | null {
  if (method === 'nelder-mead' && n > NM_COMFORT_VARS) return `Nelder-Mead with ${n} variables is slow and often stalls (a simplex needs about ${n + 1} points and many steps). L-BFGS-B, BFGS or conjugate gradient are much better here.`;
  if (method === 'lm' && n > 30) return `Levenberg-Marquardt with ${n} variables builds a ${n} by ${n} matrix at every step; it works but can be slow.`;
  return null;
}

// ---------- sum(i, 1, n, expr) and prod(...) shorthand, and x[i] indexing: expanded to plain text before parsing ----------
const MAX_TERMS = 2000, MAX_TEXT = 400000;
const constInt = (txt: string, what: string): number => {
  let v: number;
  try { const nd = parse(txt); if (variables(nd, []).length) throw 0; v = compile(nd, [])([]); } catch { throw new ExprError(`${what} must be a whole number such as 1 or 10 (got "${txt.trim()}")`, 0); }
  if (!Number.isFinite(v) || Math.abs(v - Math.round(v)) > 1e-9) throw new ExprError(`${what} must be a whole number such as 1 or 10 (got "${txt.trim()}")`, 0);
  return Math.round(v);
};
/** Replace name[expr] by name<k> where expr is a constant whole number; leave it if it still has an unresolved index. */
function resolveIndex(t: string, final: boolean): string {
  let prev = '';
  while (prev !== t) {
    prev = t;
    t = t.replace(/([A-Za-z_][A-Za-z0-9_]*)\[([^\[\]]*)\]/g, (all, nm: string, ix: string) => {
      let nd: Node;
      try { nd = parse(ix); } catch { return all; }
      if (variables(nd, []).length) return all;
      const v = compile(nd, [])([]);
      if (!Number.isFinite(v) || Math.abs(v - Math.round(v)) > 1e-9) throw new ExprError(`The index in ${nm}[${ix}] must be a whole number`, 0);
      return nm + Math.round(v);
    });
  }
  if (final && /\[/.test(t)) throw new ExprError('An index like x[i] must sit inside sum(i, 1, n, ...) or prod(...), or be a whole number such as x[3]', 0);
  return t;
}
/**
 * Expand sum(i, lo, hi, body) and prod(i, lo, hi, body) into plain formulas. Inside the body, the index name stands for the
 * current whole number and name[i+1] means the variable name<i+1> (x[3] is x3). Sums nest. Example:
 * sum(i, 1, 9, 100*(x[i+1]-x[i]^2)^2 + (1-x[i])^2) is the 10-variable Rosenbrock function.
 */
export function expandSums(src: string): string {
  let t = src, guard = 0;
  const re = /\b(sum|prod)\s*\(/;
  for (;;) {
    const m = re.exec(t);
    if (!m) break;
    if (++guard > 5000 || t.length > MAX_TEXT) throw new ExprError('That sum expands to too much text; use fewer terms', 0);
    const open = m.index + m[0].length - 1;
    let depth = 0, close = -1; const cuts: number[] = [];
    for (let i = open; i < t.length; i++) {
      const c = t[i];
      if (c === '(' || c === '[') depth++;
      else if (c === ')' || c === ']') { depth--; if (depth === 0) { close = i; break; } }
      else if (c === ',' && depth === 1) cuts.push(i);
    }
    if (close < 0) throw new ExprError(`${m[1]}( is missing its closing bracket`, 0);
    const args: string[] = []; let from = open + 1;
    for (const c of cuts) { args.push(t.slice(from, c)); from = c + 1; }
    args.push(t.slice(from, close));
    if (args.length !== 4) throw new ExprError(`Write ${m[1]}(i, first, last, formula), for example ${m[1]}(i, 1, 5, x[i]^2)`, 0);
    const idx = args[0].trim();
    if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(idx)) throw new ExprError(`The first thing in ${m[1]}( is the index name, such as i (got "${idx}")`, 0);
    const lo = constInt(args[1], 'The first index'), hi = constInt(args[2], 'The last index');
    if (hi - lo + 1 > MAX_TERMS) throw new ExprError(`At most ${MAX_TERMS} terms in one ${m[1]}`, 0);
    const idRe = new RegExp(`(?<![A-Za-z0-9_.])${idx}(?![A-Za-z0-9_])`, 'g');
    const terms: string[] = [];
    for (let k = lo; k <= hi; k++) terms.push('(' + resolveIndex(args[3].replace(idRe, `(${k})`), false) + ')');
    const rep = !terms.length ? (m[1] === 'sum' ? '0' : '1') : '(' + terms.join(m[1] === 'sum' ? '+' : '*') + ')';
    t = t.slice(0, m.index) + rep + t.slice(close + 1);
  }
  return resolveIndex(t, true);
}
/** Keep names like x1, x2, ..., x10 in number order (x[i+1] can make x2 appear before x1). Other names keep their order of appearance. */
function orderIndexed(names: string[]): string[] {
  const key = (s: string) => /^([A-Za-z_]+)(\d+)$/.exec(s);
  const first = new Map<string, number>(); names.forEach((v, i) => { const k = key(v); if (k && !first.has(k[1])) first.set(k[1], i); });
  return names.map((v, i) => ({ v, i })).sort((a, b) => {
    const ka = key(a.v), kb = key(b.v);
    if (ka && kb && ka[1] === kb[1]) return Number(ka[2]) - Number(kb[2]);
    const pa = ka ? first.get(ka[1])! : a.i, pb = kb ? first.get(kb[1])! : b.i;
    return pa - pb || a.i - b.i;
  }).map((o) => o.v);
}
/** Read the objective (one formula, or one residual per line) and the constraints. Variable names come from the formulas in order of appearance. */
export function compileProblem(objective: string, mode: Mode, constraints: string, forceNames?: string[]): Compiled {
  const lines = objective.split('\n').map((l) => l.replace(/#.*$/, '').trim()).filter(Boolean);
  if (!lines.length) throw new ExprError(mode === 'lsq' ? 'Type at least one residual' : 'Type a formula to minimise', 0);
  if (mode === 'min' && lines.length > 1) throw new ExprError('Minimise mode takes one formula; use "Least squares" for several residuals, one per line', 0);
  const objNodes = lines.map((l, i) => { try { return parse(expandSums(l)); } catch (e) { throw new ExprError(lines.length > 1 ? `Line ${i + 1}: ${(e as Error).message}` : (e as Error).message, 0); } });
  const cons = constraints.split('\n').map((l) => l.replace(/#.*$/, '').trim()).filter(Boolean).map((l, i) => { try { return parseConstraint(l); } catch (e) { throw new ExprError(`Constraint ${i + 1}: ${(e as Error).message}`, 0); } });
  const names: string[] = [];
  for (const nd of objNodes) variables(nd, names);
  const indexed = /\b(sum|prod)\s*\(|[A-Za-z0-9_]\[/.test(objective + '\n' + constraints);
  if (indexed) { const o = orderIndexed(names); names.splice(0, names.length, ...o); }
  if (forceNames) for (const v of forceNames) if (!names.includes(v)) names.push(v);
  const fromObjective = names.length;
  for (const c of cons) variables(c.node, names);
  if (!names.length) throw new ExprError('The formula needs at least one variable, like x', 0);
  if (names.length > MAX_VARS) throw new ExprError(`Up to ${MAX_VARS} variables, please (found ${names.length}). Fifty is the limit for this page.`, 0);
  if (!forceNames && fromObjective < names.length) throw new ExprError(`Constraint uses "${names[fromObjective]}", which is not in the objective. Add it to the objective (for example + 0*${names[fromObjective]}).`, 0);

  const n = names.length, evals = { f: 0 };
  const build = (nodes: Node[]) => {
    const fns = nodes.map((nd) => compile(nd, names));
    const ders = nodes.map((nd) => names.map((v) => deriv(nd, v)));
    const symbolic = ders.every((row) => row.every((d) => d !== null));
    const dfns = symbolic ? ders.map((row) => row.map((d) => compile(d!, names))) : null;
    const val = (x: number[]) => fns.map((f) => f(x));
    const jac = (x: number[]) => (dfns ? dfns.map((row) => row.map((g) => g(x))) : fdJac(val, x, nodes.length));
    return { val, jac, symbolic, ders };
  };
  let f: (x: number[]) => number, grad: (x: number[]) => number[], res: Compiled['res'], symbolic: boolean, gradText: string[] | null = null;
  const o = build(objNodes);
  if (mode === 'lsq') {
    res = { m: objNodes.length, r: o.val, jac: o.jac };
    f = (x) => { evals.f++; let s = 0; for (const v of o.val(x)) s += v * v; return 0.5 * s; };
    grad = (x) => { const r = o.val(x), J = o.jac(x); return names.map((_, j) => { let s = 0; for (let k = 0; k < r.length; k++) s += J[k][j] * r[k]; return s; }); };
    symbolic = o.symbolic;
  } else {
    f = (x) => { evals.f++; return o.val(x)[0]; };
    grad = (x) => o.jac(x)[0];
    symbolic = o.symbolic;
    if (symbolic) gradText = o.ders[0].map((d) => show(d!));
  }
  const eqN = cons.filter((c) => c.kind === 'eq'), inN = cons.filter((c) => c.kind === 'ineq');
  const E = build(eqN.map((c) => c.node)), I = build(inN.map((c) => c.node));
  return {
    names, n, mode, symbolic, gradText, f, grad, res, evals,
    eq: { text: eqN.map((c) => c.text), h: E.val, jac: E.jac },
    ineq: { text: inN.map((c) => c.text), c: I.val, jac: I.jac },
  };
}

// ---------- solvers ----------
export type Method = 'nelder-mead' | 'bfgs' | 'cg' | 'lbfgsb' | 'lm' | 'auglag';
export type Opts = { gtol?: number; maxIter?: number; lo?: number[]; hi?: number[]; record?: boolean };
export type Step = { iter: number; f: number; g: number; x: number[] };
export type Run = { x: number[]; f: number; iterations: number; converged: boolean; message: string; history: Step[]; gradNorm: number; nfev: number };

const finiteOr = (v: number) => (Number.isFinite(v) ? v : Infinity);

/** Strong-Wolfe line search (Nocedal and Wright, Algorithms 3.5 and 3.6). */
function wolfe(fg: (x: number[]) => { f: number; g: number[] }, x: number[], f0: number, g0: number[], p: number[], a0: number, c2: number) {
  const c1 = 1e-4, d0 = dot(g0, p);
  if (!(d0 < 0)) return null;
  type Pt = { a: number; f: number; g: number[]; d: number; x: number[] };
  const at = (a: number): Pt => { const xn = x.map((v, i) => v + a * p[i]), r = fg(xn); return { a, f: finiteOr(r.f), g: r.g, d: dot(r.g, p), x: xn }; };
  const zoom = (lo: Pt, hi: Pt): Pt | null => {
    for (let it = 0; it < 40; it++) {
      const w = hi.a - lo.a;
      let a = Number.isFinite(lo.f) && Number.isFinite(hi.f) ? lo.a - (0.5 * lo.d * w * w) / (hi.f - lo.f - lo.d * w) : lo.a + 0.5 * w;
      const l = Math.min(lo.a, hi.a), h = Math.max(lo.a, hi.a), pad = 0.1 * (h - l);
      if (!Number.isFinite(a) || a < l + pad || a > h - pad) a = lo.a + 0.5 * w;
      const cur = at(a);
      if (cur.f > f0 + c1 * a * d0 || cur.f >= lo.f) hi = cur;
      else { if (Math.abs(cur.d) <= -c2 * d0) return cur; if (cur.d * (hi.a - lo.a) >= 0) hi = lo; lo = cur; }
      if (Math.abs(hi.a - lo.a) < 1e-16 * Math.max(1, lo.a)) return lo.a > 0 && lo.f < f0 ? lo : null;
    }
    return null;
  };
  let prev: Pt = { a: 0, f: f0, g: g0, d: d0, x }, a = a0;
  for (let i = 0; i < 25; i++) {
    const cur = at(a);
    if (cur.f > f0 + c1 * a * d0 || (i > 0 && cur.f >= prev.f)) return zoom(prev, cur);
    if (Math.abs(cur.d) <= -c2 * d0) return cur;
    if (cur.d >= 0) return zoom(cur, prev);
    prev = cur; a *= 2;
  }
  return prev.a > 0 ? prev : null;
}

export function nelderMead(f: (x: number[]) => number, x0: number[], o: Opts & { xatol?: number; fatol?: number } = {}): Run {
  const n = x0.length, maxIter = o.maxIter ?? 1000 * n, xatol = o.xatol ?? 1e-9, fatol = o.fatol ?? 1e-12;
  const clip = (x: number[]) => (o.lo || o.hi ? x.map((v, i) => Math.min(o.hi?.[i] ?? Infinity, Math.max(o.lo?.[i] ?? -Infinity, v))) : x);
  let nfev = 0; const ff = (x: number[]) => { nfev++; return finiteOr(f(x)); };
  const sim: number[][] = [clip(x0.slice())];
  for (let i = 0; i < n; i++) { const y = x0.slice(); y[i] = y[i] !== 0 ? y[i] * 1.05 : 0.00025; sim.push(clip(y)); }
  let fs = sim.map(ff);
  const history: Step[] = []; let iter = 0, converged = false;
  const order = () => { const idx = fs.map((_, i) => i).sort((a, b) => fs[a] - fs[b]); const s2 = idx.map((i) => sim[i]), f2 = idx.map((i) => fs[i]); for (let i = 0; i <= n; i++) { sim[i] = s2[i]; fs[i] = f2[i]; } };
  order();
  while (iter < maxIter) {
    let dx = 0; for (let i = 1; i <= n; i++) dx = Math.max(dx, normInf(sim[i].map((v, k) => v - sim[0][k])));
    if (dx <= xatol && Math.abs(fs[n] - fs[0]) <= fatol) { converged = true; break; }
    const cen = sim[0].map((_, k) => { let s = 0; for (let i = 0; i < n; i++) s += sim[i][k]; return s / n; });
    const pt = (t: number) => clip(cen.map((c, k) => c + t * (sim[n][k] - c)));
    const xr = pt(-1), fr = ff(xr);
    if (fr < fs[0]) { const xe = pt(-2), fe = ff(xe); if (fe < fr) { sim[n] = xe; fs[n] = fe; } else { sim[n] = xr; fs[n] = fr; } }
    else if (fr < fs[n - 1]) { sim[n] = xr; fs[n] = fr; }
    else {
      let shrink = false;
      if (fr < fs[n]) { const xc = pt(-0.5), fc = ff(xc); if (fc <= fr) { sim[n] = xc; fs[n] = fc; } else shrink = true; }
      else { const xc = pt(0.5), fc = ff(xc); if (fc < fs[n]) { sim[n] = xc; fs[n] = fc; } else shrink = true; }
      if (shrink) for (let i = 1; i <= n; i++) { sim[i] = clip(sim[0].map((b, k) => b + 0.5 * (sim[i][k] - b))); fs[i] = ff(sim[i]); }
    }
    order(); iter++;
    if (o.record !== false) history.push({ iter, f: fs[0], g: NaN, x: sim[0].slice() });
  }
  return { x: sim[0], f: fs[0], iterations: iter, converged, message: converged ? 'The simplex shrank below the tolerance.' : 'Stopped at the iteration limit.', history, gradNorm: NaN, nfev };
}

export function bfgs(fg: (x: number[]) => { f: number; g: number[] }, x0: number[], o: Opts = {}): Run {
  const n = x0.length, gtol = o.gtol ?? 1e-8, maxIter = o.maxIter ?? 200 * n;
  let x = x0.slice(), { f, g } = fg(x), nfev = 1, H = identity(n), message = '', converged = false, k = 0;
  const history: Step[] = [{ iter: 0, f, g: normInf(g), x: x.slice() }];
  for (; k < maxIter; k++) {
    if (normInf(g) <= gtol) { converged = true; message = 'The gradient is below the tolerance.'; break; }
    let p = H.map((row) => -dot(row, g));
    let ls = wolfe((y) => { nfev++; return fg(y); }, x, f, g, p, k === 0 ? Math.min(1, 1 / norm2(g)) : 1, 0.9);
    if (!ls) { H = identity(n); p = g.map((v) => -v); ls = wolfe((y) => { nfev++; return fg(y); }, x, f, g, p, 1 / Math.max(1, norm2(g)), 0.9); }
    if (!ls) { converged = normInf(g) < 1e-5; message = converged ? 'Could not improve further; the gradient is small.' : 'The line search could not find a lower value.'; break; }
    const s = ls.x.map((v, i) => v - x[i]), y = ls.g.map((v, i) => v - g[i]), sy = dot(s, y);
    if (k === 0 && sy > 0) { const sc = sy / dot(y, y); H = identity(n).map((r, i) => r.map((v, j) => (i === j ? sc : 0))); }
    if (sy > 1e-14 * norm2(s) * norm2(y)) {
      const Hy = H.map((row) => dot(row, y)), yHy = dot(y, Hy), r = 1 / sy;
      H = H.map((row, i) => row.map((v, j) => v - r * (Hy[i] * s[j] + s[i] * Hy[j]) + (r * r * yHy + r) * s[i] * s[j]));
    }
    const fold = f; x = ls.x; f = ls.f; g = ls.g;
    history.push({ iter: k + 1, f, g: normInf(g), x: x.slice() });
    if (Math.abs(fold - f) <= 1e-16 * Math.max(1, Math.abs(f)) && normInf(g) < 1e-6) { converged = true; message = 'The value stopped changing and the gradient is small.'; k++; break; }
  }
  if (!message) message = 'Stopped at the iteration limit.';
  return { x, f, iterations: k, converged, message, history, gradNorm: norm2(g), nfev };
}
const identity = (n: number) => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (__, j) => (i === j ? 1 : 0)));

export function conjugateGradient(fg: (x: number[]) => { f: number; g: number[] }, x0: number[], o: Opts = {}): Run {
  const n = x0.length, gtol = o.gtol ?? 1e-8, maxIter = o.maxIter ?? 500 * n;
  let x = x0.slice(), { f, g } = fg(x), nfev = 1, p = g.map((v) => -v), message = '', converged = false, k = 0;
  const history: Step[] = [{ iter: 0, f, g: normInf(g), x: x.slice() }];
  for (; k < maxIter; k++) {
    if (normInf(g) <= gtol) { converged = true; message = 'The gradient is below the tolerance.'; break; }
    let ls = wolfe((y) => { nfev++; return fg(y); }, x, f, g, p, k === 0 ? Math.min(1, 1 / norm2(g)) : 1, 0.1);
    if (!ls) { p = g.map((v) => -v); ls = wolfe((y) => { nfev++; return fg(y); }, x, f, g, p, 1 / Math.max(1, norm2(g)), 0.1); }
    if (!ls) { converged = normInf(g) < 1e-5; message = converged ? 'Could not improve further; the gradient is small.' : 'The line search could not find a lower value.'; break; }
    const gn = ls.g, beta = Math.max(0, dot(gn, gn.map((v, i) => v - g[i])) / dot(g, g));
    p = gn.map((v, i) => -v + beta * p[i]);
    if (dot(p, gn) >= 0) p = gn.map((v) => -v);
    x = ls.x; f = ls.f; g = gn;
    history.push({ iter: k + 1, f, g: normInf(g), x: x.slice() });
  }
  if (!message) message = 'Stopped at the iteration limit.';
  return { x, f, iterations: k, converged, message, history, gradNorm: norm2(g), nfev };
}

/** Quasi-Newton with box bounds: projected gradient steps, L-BFGS directions on the free variables (not the original Fortran L-BFGS-B). */
export function lbfgsb(fg: (x: number[]) => { f: number; g: number[] }, x0: number[], lo: number[], hi: number[], o: Opts = {}): Run {
  const n = x0.length, gtol = o.gtol ?? 1e-8, maxIter = o.maxIter ?? 300 * n, mem = 10;
  const proj = (x: number[]) => x.map((v, i) => Math.min(hi[i], Math.max(lo[i], v)));
  let x = proj(x0), { f, g } = fg(x), nfev = 1, message = '', converged = false, k = 0;
  const S: number[][] = [], Y: number[][] = [];
  const pg = (x: number[], g: number[]) => x.map((v, i) => Math.min(hi[i], Math.max(lo[i], v - g[i])) - v);
  const history: Step[] = [{ iter: 0, f, g: normInf(pg(x, g)), x: x.slice() }];
  for (; k < maxIter; k++) {
    if (normInf(pg(x, g)) <= gtol) { converged = true; message = 'The projected gradient is below the tolerance.'; break; }
    const free = x.map((v, i) => !((v <= lo[i] && g[i] > 0) || (v >= hi[i] && g[i] < 0)));
    const q = g.map((v, i) => (free[i] ? v : 0)), al: number[] = [];
    for (let i = S.length - 1; i >= 0; i--) { const s = S[i].map((v, j) => (free[j] ? v : 0)), y = Y[i].map((v, j) => (free[j] ? v : 0)), r = dot(s, y); al[i] = r > 0 ? dot(s, q) / r : 0; for (let j = 0; j < n; j++) q[j] -= al[i] * y[j]; }
    if (S.length) { const s = S[S.length - 1], y = Y[S.length - 1], gam = dot(s, y) / dot(y, y); for (let j = 0; j < n; j++) q[j] *= gam; }
    else { const gn = norm2(q) || 1; for (let j = 0; j < n; j++) q[j] /= Math.max(gn, 1); }
    for (let i = 0; i < S.length; i++) { const s = S[i].map((v, j) => (free[j] ? v : 0)), y = Y[i].map((v, j) => (free[j] ? v : 0)), r = dot(s, y), be = r > 0 ? dot(y, q) / r : 0; for (let j = 0; j < n; j++) q[j] += s[j] * (al[i] - be); }
    let d = q.map((v, i) => (free[i] ? -v : 0));
    if (!(dot(d, g) < 0)) { d = g.map((v, i) => (free[i] ? -v : 0)); S.length = 0; Y.length = 0; }
    // Backtracking on the projected path.
    let a = 1, xn = x, fn = f, gn = g, ok = false;
    for (let t = 0; t < 50; t++) {
      xn = proj(x.map((v, i) => v + a * d[i]));
      const r = fg(xn); nfev++; fn = finiteOr(r.f); gn = r.g;
      const dec = dot(g, xn.map((v, i) => v - x[i]));
      if (fn <= f + 1e-4 * dec && (fn < f || dec < 0)) { ok = true; break; }
      a *= 0.5;
    }
    if (!ok) { if (S.length) { S.length = 0; Y.length = 0; continue; } converged = normInf(pg(x, g)) < 1e-5; message = converged ? 'Could not improve further; the projected gradient is small.' : 'The line search could not find a lower value.'; break; }
    const s = xn.map((v, i) => v - x[i]), y = gn.map((v, i) => v - g[i]);
    if (dot(s, y) > 1e-12 * norm2(s) * norm2(y)) { S.push(s); Y.push(y); if (S.length > mem) { S.shift(); Y.shift(); } }
    const fold = f; x = xn; f = fn; g = gn;
    history.push({ iter: k + 1, f, g: normInf(pg(x, g)), x: x.slice() });
    if (Math.abs(fold - f) <= 1e-16 * Math.max(1, Math.abs(f)) && normInf(pg(x, g)) < 1e-6) { converged = true; message = 'The value stopped changing and the projected gradient is small.'; k++; break; }
  }
  if (!message) message = 'Stopped at the iteration limit.';
  return { x, f, iterations: k, converged, message, history, gradNorm: norm2(pg(x, g)), nfev };
}

/** Levenberg-Marquardt (Marquardt scaling) for f = ½ Σ r². Bounds, if any, clip each trial step. */
export function levenbergMarquardt(r: (x: number[]) => number[], jac: (x: number[]) => number[][], x0: number[], o: Opts = {}): Run {
  const n = x0.length, gtol = o.gtol ?? 1e-8, maxIter = o.maxIter ?? 200 * (n + 1);
  const clip = (x: number[]) => (o.lo || o.hi ? x.map((v, i) => Math.min(o.hi?.[i] ?? Infinity, Math.max(o.lo?.[i] ?? -Infinity, v))) : x);
  const cost = (res: number[]) => 0.5 * dot(res, res);
  let x = clip(x0.slice()), res = r(x), f = cost(res), lam = 1e-3, nfev = 1, k = 0, converged = false, message = '';
  let J = jac(x), g = Array.from({ length: n }, (_, j) => res.reduce((s, v, i) => s + J[i][j] * v, 0));
  const history: Step[] = [{ iter: 0, f, g: normInf(g), x: x.slice() }];
  for (; k < maxIter; k++) {
    if (normInf(g) <= gtol) { converged = true; message = 'The gradient is below the tolerance.'; break; }
    const JtJ = Array.from({ length: n }, (_, a) => Array.from({ length: n }, (__, b) => J.reduce((s, row) => s + row[a] * row[b], 0)));
    let accepted = false;
    for (let t = 0; t < 40; t++) {
      const M2 = JtJ.map((row, i) => row.map((v, j) => (i === j ? v + lam * Math.max(v, 1e-12) : v)));
      const d = solve(M2, g.map((v) => -v));
      if (d) {
        const xn = clip(x.map((v, i) => v + d[i])), rn = r(xn), fn = cost(rn); nfev++;
        if (Number.isFinite(fn) && fn < f) {
          const small = Math.abs(f - fn) <= 1e-18 * Math.max(1, f);
          x = xn; res = rn; f = fn; lam = Math.max(lam / 3, 1e-15); accepted = true; J = jac(x); g = Array.from({ length: n }, (_, j) => res.reduce((s, v, i) => s + J[i][j] * v, 0));
          if (small) { converged = true; message = 'The cost stopped changing.'; }
          break;
        }
      }
      lam = Math.min(lam * 4, 1e16);
    }
    history.push({ iter: k + 1, f, g: normInf(g), x: x.slice() });
    if (!accepted) { converged = normInf(g) < 1e-5; message = converged ? 'No step lowers the cost; the gradient is small.' : 'No step lowers the cost.'; break; }
    if (converged) { k++; break; }
  }
  if (!message) message = 'Stopped at the iteration limit.';
  return { x, f, iterations: k, converged, message, history, gradNorm: norm2(g), nfev };
}

export type Multipliers = { eq: number[]; ineq: number[]; lo: number[]; hi: number[] };
export type ConRun = Run & { lambda: Multipliers; maxViolation: number; outer: number };

/** Augmented Lagrangian for constraints (Rockafellar form for inequalities; bounds are treated as inequalities), inner solver BFGS. */
export function augmentedLagrangian(P: Compiled, x0: number[], lo: number[], hi: number[], o: Opts = {}): ConRun {
  const n = P.n;
  const bl = lo.map((v, i) => (Number.isFinite(v) ? i : -1)).filter((i) => i >= 0), bh = hi.map((v, i) => (Number.isFinite(v) ? i : -1)).filter((i) => i >= 0);
  const nE = P.eq.text.length, nI = P.ineq.text.length;
  const cAll = (x: number[]) => [...(nI ? P.ineq.c(x) : []), ...bl.map((i) => x[i] - lo[i]), ...bh.map((i) => hi[i] - x[i])];
  const jAll = (x: number[]) => [...(nI ? P.ineq.jac(x) : []), ...bl.map((i) => unit(n, i, 1)), ...bh.map((i) => unit(n, i, -1))];
  const hAll = (x: number[]) => (nE ? P.eq.h(x) : []);
  const mI = nI + bl.length + bh.length;
  let lamE = new Array(nE).fill(0), lamI = new Array(mI).fill(0), rho = 10, x = x0.slice();
  const history: Step[] = []; let nfev = 0, prevViol = Infinity, message = '', converged = false, outer = 0, iterTotal = 0;
  const gtol = o.gtol ?? 1e-8, ctol = Math.max(gtol, 1e-9);
  const viol = (xx: number[]) => { let v = 0; for (const h of hAll(xx)) v = Math.max(v, Math.abs(h)); for (const c of cAll(xx)) v = Math.max(v, -c); return v; };
  const lagGrad = (xx: number[], le: number[], li: number[]) => {
    const g = P.grad(xx).slice();
    if (nE) { const J = P.eq.jac(xx); J.forEach((row, k) => row.forEach((v, j) => { g[j] -= le[k] * v; })); }
    if (mI) { const J = jAll(xx); J.forEach((row, k) => row.forEach((v, j) => { g[j] -= li[k] * v; })); }
    return g;
  };
  for (outer = 1; outer <= 60; outer++) {
    const le = lamE.slice(), li = lamI.slice(), r = rho;
    const fg = (xx: number[]) => {
      let f = P.f(xx); const g = P.grad(xx).slice();
      if (nE) { const h = P.eq.h(xx), J = P.eq.jac(xx); h.forEach((hk, k) => { f += -le[k] * hk + 0.5 * r * hk * hk; const w = le[k] - r * hk; J[k].forEach((v, j) => { g[j] -= w * v; }); }); }
      if (mI) { const c = cAll(xx), J = jAll(xx); c.forEach((ck, k) => { const w = li[k] - r * ck; if (w > 0) { f += (w * w - li[k] * li[k]) / (2 * r); J[k].forEach((v, j) => { g[j] -= w * v; }); } else f -= li[k] * li[k] / (2 * r); }); }
      return { f, g };
    };
    const inner = bfgs(fg, x, { gtol: Math.max(1e-10, gtol * 0.1), maxIter: 400 });
    x = inner.x; nfev += inner.nfev; iterTotal += inner.iterations;
    const h = hAll(x), c = cAll(x);
    lamE = lamE.map((l, k) => l - rho * h[k]);
    lamI = lamI.map((l, k) => Math.max(0, l - rho * c[k]));
    const v = viol(x);
    const comp = c.reduce((m, ck, k) => Math.max(m, Math.abs(Math.min(ck, lamI[k] / rho))), 0);
    const gl = normInf(lagGrad(x, lamE, lamI));
    history.push({ iter: iterTotal, f: P.f(x), g: gl, x: x.slice() });
    if (v <= ctol && gl <= Math.max(gtol, 1e-7) && comp <= Math.max(ctol, 1e-7)) { converged = true; message = 'Constraints satisfied and the Lagrangian gradient is below the tolerance.'; break; }
    if (v > 0.25 * prevViol && rho < 1e7) rho *= 10;
    prevViol = v;
  }
  if (!message) message = 'Stopped after 60 outer rounds.';
  const g = lagGrad(x, lamE, lamI);
  const lamUser = lamI.slice(0, nI), lamLo: number[] = new Array(n).fill(0), lamHi: number[] = new Array(n).fill(0);
  bl.forEach((i, k) => { lamLo[i] = lamI[nI + k]; }); bh.forEach((i, k) => { lamHi[i] = lamI[nI + bl.length + k]; });
  return { x, f: P.f(x), iterations: iterTotal, converged, message, history, gradNorm: norm2(g), nfev, lambda: { eq: lamE, ineq: lamUser, lo: lamLo, hi: lamHi }, maxViolation: viol(x), outer };
}
const unit = (n: number, i: number, s: number) => { const v = new Array(n).fill(0); v[i] = s; return v; };

// ---------- one solve, with diagnostics ----------
export type Solution = Run & {
  method: Method; lambda: Multipliers | null; maxViolation: number; eqViol: number[]; ineqValues: number[];
  hessian: number[][]; hessEig: number[]; reducedEig: number[] | null; kind: 'minimum' | 'saddle' | 'maximum' | 'flat' | 'unknown';
  activeBounds: string[];
};
const hasBounds = (lo: number[], hi: number[]) => lo.some(Number.isFinite) || hi.some(Number.isFinite);
export const isConstrained = (P: Compiled) => P.eq.text.length > 0 || P.ineq.text.length > 0;

export function fgOf(P: Compiled) { return (x: number[]) => ({ f: P.f(x), g: P.grad(x) }); }

/** Run one method from one start. Throws a plain-language Error when the method cannot handle the problem. */
export function runMethod(P: Compiled, method: Method, x0: number[], lo: number[], hi: number[], o: Opts = {}): Run & { lambda?: Multipliers; maxViolation?: number } {
  const constrained = isConstrained(P), bounded = hasBounds(lo, hi);
  if (constrained && method !== 'auglag') throw new Error('This method cannot handle constraints. Use the augmented Lagrangian (it keeps the constraints with multipliers), or remove the constraints.');
  if (method === 'auglag') return augmentedLagrangian(P, x0, lo, hi, o);
  if (method === 'lm') {
    if (!P.res) throw new Error('Levenberg-Marquardt needs residuals: switch to "Least squares" and type one residual per line.');
    return levenbergMarquardt(P.res.r, P.res.jac, x0, { ...o, lo: bounded ? lo : undefined, hi: bounded ? hi : undefined });
  }
  if (method === 'nelder-mead') return nelderMead(P.f, x0, { ...o, lo: bounded ? lo : undefined, hi: bounded ? hi : undefined });
  if (method === 'lbfgsb') return lbfgsb(fgOf(P), x0, lo, hi, o);
  if (bounded) throw new Error('BFGS and conjugate gradient ignore bounds. Use L-BFGS-B, Nelder-Mead or the augmented Lagrangian for a bounded problem.');
  return method === 'bfgs' ? bfgs(fgOf(P), x0, o) : conjugateGradient(fgOf(P), x0, o);
}

/** Hessian of a scalar function by central differences of its gradient. */
export function hessian(grad: (x: number[]) => number[], x: number[]): number[][] {
  const n = x.length, H = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let i = 0; i < n; i++) {
    const h = 1e-5 * Math.max(1, Math.abs(x[i])), a = x.slice(), b = x.slice(); a[i] += h; b[i] -= h;
    const ga = grad(a), gb = grad(b);
    for (let j = 0; j < n; j++) H[j][i] = (ga[j] - gb[j]) / (2 * h);
  }
  return H.map((row, i) => row.map((v, j) => 0.5 * (v + H[j][i])));
}

export function describeSolution(P: Compiled, method: Method, run: Run & { lambda?: Multipliers; maxViolation?: number }, lo: number[], hi: number[]): Solution {
  const x = run.x, n = P.n;
  const eqViol = P.eq.text.length ? P.eq.h(x) : [], ineqValues = P.ineq.text.length ? P.ineq.c(x) : [];
  let mv = 0; for (const h of eqViol) mv = Math.max(mv, Math.abs(h)); for (const c of ineqValues) mv = Math.max(mv, -c);
  x.forEach((v, i) => { mv = Math.max(mv, lo[i] - v, v - hi[i]); });
  const lam = run.lambda ?? null;
  const activeBounds: string[] = [];
  x.forEach((v, i) => { const t = 1e-7 * Math.max(1, Math.abs(v)); if (v - lo[i] <= t) activeBounds.push(`${P.names[i]} at its lower bound`); else if (hi[i] - v <= t) activeBounds.push(`${P.names[i]} at its upper bound`); });
  // Hessian of the Lagrangian when there are multipliers, of f otherwise.
  const gL = (xx: number[]) => {
    const g = P.grad(xx).slice();
    if (lam) {
      if (P.eq.text.length) P.eq.jac(xx).forEach((row, k) => row.forEach((v, j) => { g[j] -= lam.eq[k] * v; }));
      if (P.ineq.text.length) P.ineq.jac(xx).forEach((row, k) => row.forEach((v, j) => { g[j] -= lam.ineq[k] * v; }));
    }
    return g;
  };
  let Hf: number[][] = [], hessEig: number[] = [], reducedEig: number[] | null = null;
  let kind: Solution['kind'] = 'unknown';
  try {
    Hf = hessian(P.grad, x);
    if (Hf.flat().every(Number.isFinite)) {
      hessEig = eigSym(Hf).values;
      let ev = hessEig;
      if (lam) {
        // Reduced Hessian of the Lagrangian on the tangent space of the active constraints.
        const act: number[][] = [];
        if (P.eq.text.length) act.push(...P.eq.jac(x));
        if (P.ineq.text.length) { const c = P.ineq.c(x), J = P.ineq.jac(x); c.forEach((ck, k) => { if (ck <= 1e-6 * Math.max(1, ...c.map(Math.abs)) || lam.ineq[k] > 1e-9) act.push(J[k]); }); }
        x.forEach((v, i) => { if (v - lo[i] <= 1e-7 * Math.max(1, Math.abs(v))) act.push(unit(n, i, 1)); else if (hi[i] - v <= 1e-7 * Math.max(1, Math.abs(v))) act.push(unit(n, i, 1)); });
        const HL = hessian(gL, x);
        const AtA = Array.from({ length: n }, (_, a) => Array.from({ length: n }, (__, b) => act.reduce((s, r) => s + r[a] * r[b], 0)));
        const { values, vectors } = eigSym(AtA), mx = Math.max(...values.map(Math.abs), 1e-300);
        const Z = vectors.map((row) => row.filter((_, c) => values[c] <= 1e-9 * mx));
        const k = Z[0]?.length ?? 0;
        if (k > 0) {
          const R = Array.from({ length: k }, (_, a) => Array.from({ length: k }, (__, b) => { let s = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) s += Z[i][a] * HL[i][j] * Z[j][b]; return s; }));
          reducedEig = eigSym(R).values; ev = reducedEig;
        } else { reducedEig = []; ev = []; }
      } else if (bounded2(lo, hi)) {
        // With active bounds, only the free variables matter.
        const free = x.map((v, i) => !(v - lo[i] <= 1e-7 * Math.max(1, Math.abs(v)) || hi[i] - v <= 1e-7 * Math.max(1, Math.abs(v))));
        const idx = free.map((f2, i) => (f2 ? i : -1)).filter((i) => i >= 0);
        if (idx.length < n) { reducedEig = idx.length ? eigSym(idx.map((i) => idx.map((j) => Hf[i][j]))).values : []; ev = reducedEig; }
      }
      const sc = Math.max(1, ...ev.map(Math.abs)) * 1e-6;
      kind = !ev.length ? 'minimum' : ev.every((v) => v > sc) ? 'minimum' : ev.every((v) => v < -sc) ? 'maximum' : ev.some((v) => v < -sc) ? 'saddle' : 'flat';
    }
  } catch { /* leave unknown */ }
  return { ...run, method, lambda: lam, maxViolation: mv, eqViol, ineqValues, hessian: Hf, hessEig, reducedEig, kind, activeBounds };
}
const bounded2 = hasBounds;

// ---------- multi-start ----------
export type Minimum = { x: number[]; f: number; count: number; sol: Solution };
export type MultiResult = { minima: Minimum[]; starts: number; failed: number; best: Minimum | null };

/** Run `starts` local searches from seeded random points (inside the bounds, or x0 ± range) and group the distinct end points. */
export function multiStart(P: Compiled, method: Method, x0: number[], lo: number[], hi: number[], starts: number, seed: number, range = 5, o: Opts = {}): MultiResult {
  const R = rng(seed), minima: Minimum[] = []; let failed = 0;
  for (let s = 0; s < starts; s++) {
    const start = x0.map((c, i) => {
      const a = Number.isFinite(lo[i]) ? lo[i] : c - range, b = Number.isFinite(hi[i]) ? hi[i] : c + range;
      return s === 0 ? Math.min(b, Math.max(a, c)) : a + (b - a) * R.u();
    });
    let run;
    try { run = runMethod(P, method, start, lo, hi, { ...o, record: false }); } catch (e) { if (s === 0) throw e; failed++; continue; }
    if (!Number.isFinite(run.f) || run.x.some((v) => !Number.isFinite(v))) { failed++; continue; }
    if ((run as ConRun).maxViolation !== undefined && (run as ConRun).maxViolation! > 1e-5) { failed++; continue; }
    if (!run.converged && !(run.gradNorm < 1e-4)) { failed++; continue; }
    const hit = minima.find((m) => norm2(m.x.map((v, i) => v - run.x[i])) <= 1e-3 * (1 + norm2(m.x)) && Math.abs(m.f - run.f) <= 1e-6 * (1 + Math.abs(m.f)));
    if (hit) hit.count++;
    else minima.push({ x: run.x, f: run.f, count: 1, sol: describeSolution(P, method, run, lo, hi) });
  }
  minima.sort((a, b) => a.f - b.f);
  return { minima, starts, failed, best: minima[0] ?? null };
}

/** The constraint region is shaded on a grid: true where every constraint and bound holds. */
export function feasible(P: Compiled, x: number[], lo: number[], hi: number[], tol = 0): boolean {
  if (x.some((v, i) => v < lo[i] - tol || v > hi[i] + tol)) return false;
  if (P.ineq.text.length && P.ineq.c(x).some((c) => !(c >= -tol))) return false;
  return true;
}
