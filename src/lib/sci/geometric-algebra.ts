// Geometric (Clifford) algebra Cl(p,q,r): multivectors on 2^n basis blades, geometric / outer / inner products, reverse, duals, inverses, exp,
// rotors and reflections, projective (PGA) and conformal (CGA) constructions, an expression parser and matrix representations.
// Plain TypeScript, no DOM. Basis vectors are e1..en in order: the first p square to +1, the next q to -1, the last r to 0.
// A blade is a bitmask (bit k set = basis vector k is in the blade); a multivector is a Float64Array of length 2^n.

export type MV = Float64Array;
export type Algebra = { name: string; n: number; p: number; q: number; r: number; metric: number[]; size: number; labels: string[]; grade: number[]; tables: { sign: Int8Array } };

const popcount = (x: number) => { let c = 0; while (x) { c += x & 1; x >>= 1; } return c; };
export const MAX_DIM = 6;

/** Sign from reordering the basis vectors of blade a followed by blade b into increasing order (without the metric). */
function reorderSign(a: number, b: number): number {
  let s = 0; a >>= 1;
  while (a) { s += popcount(a & b); a >>= 1; }
  return s & 1 ? -1 : 1;
}

export type Preset = { id: string; name: string; p: number; q: number; r: number; labels?: string[]; about: string; examples: { name: string; text: string; note: string }[] };
export function makeAlgebra(p: number, q: number, r: number, labels?: string[], name?: string): Algebra {
  const n = p + q + r;
  if (![p, q, r].every((v) => Number.isInteger(v) && v >= 0) || n < 1 || n > MAX_DIM) throw new Error(`Cl(p,q,r) needs whole numbers p, q, r of 0 or more with 1 to ${MAX_DIM} dimensions in all.`);
  const metric = [...Array(p).fill(1), ...Array(q).fill(-1), ...Array(r).fill(0)];
  const size = 1 << n; const grade = Array.from({ length: size }, (_, i) => popcount(i));
  const lab = labels && labels.length === n ? labels : Array.from({ length: n }, (_, i) => String(i + 1));
  const sign = new Int8Array(size * size);
  for (let a = 0; a < size; a++) for (let b = 0; b < size; b++) {
    let s = reorderSign(a, b); const c = a & b;
    for (let k = 0; k < n; k++) if (c & (1 << k)) s *= metric[k];
    sign[a * size + b] = s;
  }
  return { name: name ?? `Cl(${p},${q}${r ? ',' + r : ''})`, n, p, q, r, metric, size, labels: lab, grade, tables: { sign } };
}
export const zero = (A: Algebra): MV => new Float64Array(A.size);
export const scalar = (A: Algebra, v: number): MV => { const m = zero(A); m[0] = v; return m; };
export const basis = (A: Algebra, k: number): MV => { const m = zero(A); m[1 << k] = 1; return m; };
export const blade = (A: Algebra, mask: number, v = 1): MV => { const m = zero(A); m[mask] = v; return m; };
export const clone = (a: MV): MV => Float64Array.from(a);
export const add = (a: MV, b: MV): MV => a.map((x, i) => x + b[i]);
export const sub = (a: MV, b: MV): MV => a.map((x, i) => x - b[i]);
export const scale = (a: MV, s: number): MV => a.map((x) => x * s);
export const neg = (a: MV): MV => a.map((x) => -x);

export function gp(A: Algebra, a: MV, b: MV): MV {
  const out = zero(A), N = A.size, S = A.tables.sign;
  for (let i = 0; i < N; i++) { const x = a[i]; if (x === 0) continue; for (let j = 0; j < N; j++) { const y = b[j]; if (y === 0) continue; const s = S[i * N + j]; if (s !== 0) out[i ^ j] += s * x * y; } }
  return out;
}
/** Grade selection: keep the parts whose grade satisfies the test. */
const filt = (A: Algebra, a: MV, test: (g: number) => boolean): MV => a.map((x, i) => (test(A.grade[i]) ? x : 0));
export const gradePart = (A: Algebra, a: MV, k: number): MV => filt(A, a, (g) => g === k);
/** Product restricted by a rule on the grades (ga, gb) -> keep grade gc of each blade pair. */
function graded(A: Algebra, a: MV, b: MV, keep: (ga: number, gb: number, gc: number) => boolean): MV {
  const out = zero(A), N = A.size, S = A.tables.sign;
  for (let i = 0; i < N; i++) { const x = a[i]; if (x === 0) continue; const gi = A.grade[i]; for (let j = 0; j < N; j++) { const y = b[j]; if (y === 0) continue; const s = S[i * N + j]; if (s === 0) continue; const k = i ^ j; if (keep(gi, A.grade[j], A.grade[k])) out[k] += s * x * y; } }
  return out;
}
/** Outer (wedge) product: grade r + s part. */
export const wedge = (A: Algebra, a: MV, b: MV): MV => graded(A, a, b, (ga, gb, gc) => gc === ga + gb);
/** Left contraction a ⌋ b: grade s - r part (zero if r > s). */
export const leftContraction = (A: Algebra, a: MV, b: MV): MV => graded(A, a, b, (ga, gb, gc) => gc === gb - ga);
export const rightContraction = (A: Algebra, a: MV, b: MV): MV => graded(A, a, b, (ga, gb, gc) => gc === ga - gb);
/** Symmetric inner product: grade |r - s| part (for vectors, the dot product). */
export const inner = (A: Algebra, a: MV, b: MV): MV => graded(A, a, b, (ga, gb, gc) => gc === Math.abs(ga - gb));
export const scalarProduct = (A: Algebra, a: MV, b: MV): number => gp(A, a, b)[0];
export const commutator = (A: Algebra, a: MV, b: MV): MV => scale(sub(gp(A, a, b), gp(A, b, a)), 0.5);
/** Reverse: grade k picks up (-1)^(k(k-1)/2). */
export const reverse = (A: Algebra, a: MV): MV => a.map((x, i) => { const g = A.grade[i]; return (g * (g - 1)) / 2 % 2 ? -x : x; });
/** Grade involution (main involution): grade k picks up (-1)^k. */
export const involute = (A: Algebra, a: MV): MV => a.map((x, i) => (A.grade[i] % 2 ? -x : x));
export const conjugate = (A: Algebra, a: MV): MV => involute(A, reverse(A, a));
export const pseudoscalar = (A: Algebra): MV => blade(A, A.size - 1);
export const isZero = (a: MV, tol = 1e-12) => a.every((x) => Math.abs(x) <= tol);
/** Squared magnitude <a reverse(a)>_0 (can be negative or zero in indefinite metrics). */
export const norm2 = (A: Algebra, a: MV) => gp(A, a, reverse(A, a))[0];
/** Euclidean (coefficient) norm, sqrt of the sum of squared coefficients. */
export const coefNorm = (a: MV) => Math.sqrt(a.reduce((s, x) => s + x * x, 0));
export const gradesPresent = (A: Algebra, a: MV, tol = 1e-12): number[] => { const g = new Set<number>(); a.forEach((x, i) => { if (Math.abs(x) > tol) g.add(A.grade[i]); }); return [...g].sort((x, y) => x - y); };

/** Matrix of left multiplication by a (2^n x 2^n real): a faithful matrix representation of the algebra. */
export function leftMatrix(A: Algebra, a: MV): number[][] {
  const N = A.size; const M = Array.from({ length: N }, () => new Array(N).fill(0)); const S = A.tables.sign;
  for (let i = 0; i < N; i++) { if (a[i] === 0) continue; for (let j = 0; j < N; j++) { const s = S[i * N + j]; if (s !== 0) M[i ^ j][j] += s * a[i]; } }
  return M;
}
/** Inverse by solving the left-multiplication system a x = 1 (Gaussian elimination); null if a is not invertible. */
export function inverse(A: Algebra, a: MV): MV | null {
  // quick path: a versor or blade has a^-1 = reverse(a) / <a reverse(a)>
  const ra = reverse(A, a); const pr = gp(A, a, ra);
  const onlyScalar = pr.every((x, i) => i === 0 || Math.abs(x) < 1e-12 * Math.max(1, Math.abs(pr[0])));
  if (onlyScalar && Math.abs(pr[0]) > 1e-12) return scale(ra, 1 / pr[0]);
  const N = A.size; const M = leftMatrix(A, a).map((r, i) => [...r, i === 0 ? 1 : 0]);
  for (let c = 0; c < N; c++) {
    let piv = c; for (let r = c + 1; r < N; r++) if (Math.abs(M[r][c]) > Math.abs(M[piv][c])) piv = r;
    if (Math.abs(M[piv][c]) < 1e-12) return null;
    [M[c], M[piv]] = [M[piv], M[c]];
    for (let r = 0; r < N; r++) if (r !== c) { const f = M[r][c] / M[c][c]; if (f) for (let k = c; k <= N; k++) M[r][k] -= f * M[c][k]; }
  }
  const x = new Float64Array(N); for (let i = 0; i < N; i++) x[i] = M[i][N] / M[i][i];
  // verify a x = 1
  const chk = gp(A, a, x); chk[0] -= 1; return coefNorm(chk) < 1e-8 ? x : null;
}
/** Dual. Where the metric is non-degenerate: a times the inverse pseudoscalar. Where it has null vectors (PGA): the right complement (Poincare duality) with the sign that makes a ^ complement = I. */
export function dual(A: Algebra, a: MV): MV {
  if (A.r === 0) { const I = pseudoscalar(A); return gp(A, a, inverse(A, I)!); }
  return complement(A, a);
}
/** Right complement: blade b -> blade (I xor b) with sign s such that b ^ comp = +I (unit pseudoscalar e12...n). */
export function complement(A: Algebra, a: MV): MV {
  const out = zero(A), full = A.size - 1;
  for (let i = 0; i < A.size; i++) if (a[i] !== 0) { const c = full ^ i; out[c] += reorderSign(i, c) * a[i]; }
  return out;
}
/** Regressive (meet-type) product: the dual of the wedge of duals; in PGA the antiwedge, the intersection of two objects. */
export function regressive(A: Algebra, a: MV, b: MV): MV {
  if (A.r === 0) return dual(A, wedge(A, dual(A, a), dual(A, b))).map((x) => x);
  // complement is a bijection; antiwedge(a,b) = comp^-1( comp(a) ^ comp(b) ); left complement = (-1)^{k(n-k)} times right complement
  const inv = (m: MV): MV => m.map((x, i) => { const k = A.grade[i]; return ((k * (A.n - k)) & 1 ? -x : x); });
  return inv(complement(A, wedge(A, complement(A, a), complement(A, b))));
}
/** Join (the smallest object containing both) and meet (their intersection). In the projective algebras here points are grade n-1, so join is the regressive product and meet the wedge; in the conformal and Euclidean algebras it is the other way round. */
export const join = (A: Algebra, a: MV, b: MV): MV => (A.r > 0 ? regressive(A, a, b) : wedge(A, a, b));
export const meet = (A: Algebra, a: MV, b: MV): MV => (A.r > 0 ? wedge(A, a, b) : regressive(A, a, b));
/** exp(a) by scaling and squaring of the Taylor series; exact for rotors, boosts and translations of any signature. */
export function exp(A: Algebra, a: MV): MV {
  const nrm = coefNorm(a) * A.size; let k = 0; let s = 1; while (nrm / s > 0.5 && k < 60) { s *= 2; k++; }
  const x = scale(a, 1 / s); let term = scalar(A, 1), sum = scalar(A, 1);
  for (let i = 1; i < 30; i++) { term = scale(gp(A, term, x), 1 / i); sum = add(sum, term); if (coefNorm(term) < 1e-18) break; }
  for (let i = 0; i < k; i++) sum = gp(A, sum, sum);
  return sum;
}
/** Versor (sandwich) product: V x V^-1 with the grade involution, so a rotor rotates and a unit vector reflects in the hyperplane it is normal to. */
export function sandwich(A: Algebra, v: MV, x: MV): MV | null {
  const vi = inverse(A, v); if (!vi) return null; return gp(A, gp(A, involute(A, v), x), vi);
}
/** Rotor exp(-B theta / 2) for a bivector plane B (normalised here so B^2 = -1 or +1 or 0), rotating by theta in that plane. */
export function rotor(A: Algebra, B: MV, theta: number): MV {
  const b2 = gp(A, B, B)[0]; const nb = Math.sqrt(Math.abs(b2));
  const Bn = nb > 1e-12 ? scale(B, 1 / nb) : B;
  return exp(A, scale(Bn, -theta / 2));
}

// ---------- naming ----------
export function bladeName(A: Algebra, mask: number): string { if (mask === 0) return '1'; let s = 'e'; for (let k = 0; k < A.n; k++) if (mask & (1 << k)) s += A.labels[k]; return s; }
export function format(A: Algebra, a: MV, digits = 6, tol = 1e-10): string {
  const terms: string[] = [];
  const order = Array.from({ length: A.size }, (_, i) => i).sort((x, y) => A.grade[x] - A.grade[y] || x - y);
  for (const i of order) {
    const v = a[i]; if (Math.abs(v) <= tol) continue; const c = +Math.abs(v).toPrecision(digits); const nm = bladeName(A, i);
    const body = i === 0 ? String(c) : c === 1 ? nm : `${c}${nm}`;
    terms.push(terms.length ? (v < 0 ? ' − ' : ' + ') + body : (v < 0 ? '−' : '') + body);
  }
  return terms.length ? terms.join('') : '0';
}

// ---------- expression parser ----------
// Grammar (lowest to highest): + -  |  * (geometric) / (by a scalar or an invertible multivector)  |  ^ (wedge) and | (inner) and << (left contraction) |
// unary - and ~ (reverse) and ! (dual)  |  atoms: numbers, blades like e12, names defined above, pi, functions f(...), brackets.
type Tok = { t: 'num' | 'id' | 'op' | 'end'; v: string };
function tokenize(s: string): Tok[] {
  const out: Tok[] = []; let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/\s/.test(c)) { i++; continue; }
    if (/[0-9.]/.test(c)) { const m = /^(\d+\.?\d*|\.\d+)/.exec(s.slice(i)); if (!m) throw new Error(`Cannot read the number at "${s.slice(i, i + 6)}".`); out.push({ t: 'num', v: m[0] }); i += m[0].length; continue; }
    if (/[A-Za-z_]/.test(c)) { const m = /^[A-Za-z_][A-Za-z_0-9']*/.exec(s.slice(i))!; out.push({ t: 'id', v: m[0] }); i += m[0].length; continue; }
    if (s.startsWith('<<', i)) { out.push({ t: 'op', v: '<<' }); i += 2; continue; }
    if ('+-*/^|~!(),'.includes(c)) { out.push({ t: 'op', v: c }); i++; continue; }
    if (c === '−') { out.push({ t: 'op', v: '-' }); i++; continue; }
    if (c === '·') { out.push({ t: 'op', v: '|' }); i++; continue; }
    if (c === '∧') { out.push({ t: 'op', v: '^' }); i++; continue; }
    throw new Error(`The character "${c}" is not understood. Use + - * / ^ | << ~ ! and brackets.`);
  }
  out.push({ t: 'end', v: '' }); return out;
}
export const FUNCTIONS = ['exp', 'rev', 'inv', 'dual', 'grade', 'norm', 'norm2', 'sqrt', 'sin', 'cos', 'rotor', 'meet', 'join', 'point', 'plane', 'sphere', 'line', 'invol', 'conj', 'lc', 'scalar'] as const;

export type Env = Record<string, MV>;
export function evaluate(A: Algebra, text: string, env: Env = {}): MV {
  const toks = tokenize(text); let pos = 0;
  const peek = () => toks[pos], next = () => toks[pos++];
  const isOp = (v: string) => peek().t === 'op' && peek().v === v;
  const bladeId = /^e([A-Za-z0-9]+)$/;
  const parseBlade = (id: string): MV | null => {
    const m = bladeId.exec(id); if (!m) return null; let acc = scalar(A, 1);
    for (const ch of m[1]) { const k = A.labels.indexOf(ch); if (k < 0) return null; acc = gp(A, acc, basis(A, k)); } // built by products, so e21 = -e12 and e11 = metric
    return acc;
  };
  const need = (cond: boolean, msg: string) => { if (!cond) throw new Error(msg); };
  const num = (a: MV, what: string) => { need(a.every((x, i) => i === 0 || Math.abs(x) < 1e-12), `${what} needs a plain number, not a multivector.`); return a[0]; };
  const cal = (name: string, args: MV[]): MV => {
    const a = args[0]; const ar = (k: number) => need(args.length === k, `${name}() needs ${k} argument${k > 1 ? 's' : ''}.`);
    switch (name) {
      case 'exp': ar(1); return exp(A, a);
      case 'rev': ar(1); return reverse(A, a);
      case 'invol': ar(1); return involute(A, a);
      case 'conj': ar(1); return conjugate(A, a);
      case 'inv': { ar(1); const r = inverse(A, a); need(!!r, 'This multivector has no inverse (it is a null element or a zero divisor).'); return r!; }
      case 'dual': ar(1); return dual(A, a);
      case 'grade': ar(2); return gradePart(A, a, Math.round(num(args[1], 'The grade')));
      case 'scalar': ar(1); return scalar(A, a[0]);
      case 'norm2': ar(1); return scalar(A, norm2(A, a));
      case 'norm': { ar(1); const v = norm2(A, a); return scalar(A, Math.sqrt(Math.abs(v))); }
      case 'sqrt': { ar(1); const v = num(a, 'sqrt'); need(v >= 0, 'sqrt of a negative number is not a real number; use exp with a bivector.'); return scalar(A, Math.sqrt(v)); }
      case 'sin': ar(1); return scalar(A, Math.sin(num(a, 'sin')));
      case 'cos': ar(1); return scalar(A, Math.cos(num(a, 'cos')));
      case 'rotor': { ar(2); return rotor(A, a, num(args[1], 'The angle')); }
      case 'lc': ar(2); return leftContraction(A, a, args[1]);
      case 'meet': ar(2); return meet(A, a, args[1]);
      case 'join': ar(2); return join(A, a, args[1]);
      case 'point': { need(args.length >= 2, 'point(x, y, z) needs coordinates.'); return makePoint(A, args.map((m, i) => num(m, `Coordinate ${i + 1}`))); }
      case 'plane': { need(args.length >= 3, 'plane(a, b, c, d) needs a normal vector and an offset.'); return makePlane(A, args.map((m) => num(m, 'Plane value'))); }
      case 'sphere': { need(args.length >= 3, 'sphere(x, y, z, r) needs a centre and radius.'); return makeSphere(A, args.map((m) => num(m, 'Sphere value'))); }
      case 'line': { ar(2); return join(A, args[0], args[1]); }
    }
    throw new Error(`The function ${name}() is not known. Available: ${FUNCTIONS.join(', ')}.`);
  };
  const expr = (): MV => { let v = term(); while (isOp('+') || isOp('-')) { const o = next().v; const r = term(); v = o === '+' ? add(v, r) : sub(v, r); } return v; };
  const term = (): MV => {
    let v = unary();
    for (;;) {
      if (isOp('*')) { next(); v = gp(A, v, unary()); }
      else if (isOp('/')) { next(); const d = unary(); const di = inverse(A, d); need(!!di, 'Cannot divide: the divisor has no inverse.'); v = gp(A, v, di!); }
      else if (peek().t === 'num' || peek().t === 'id' || isOp('(')) { /* juxtaposition, as in 2e12 or e1 e2 */ v = gp(A, v, unary()); }
      else break;
    }
    return v;
  };
  const unary = (): MV => {
    if (isOp('-')) { next(); return neg(unary()); } if (isOp('+')) { next(); return unary(); }
    if (isOp('~')) { next(); return reverse(A, unary()); } if (isOp('!')) { next(); return dual(A, unary()); }
    return product();
  };
  const product = (): MV => {
    let v = atom();
    for (;;) {
      if (isOp('^')) { next(); v = wedge(A, v, atom()); }
      else if (isOp('|')) { next(); v = inner(A, v, atom()); }
      else if (isOp('<<')) { next(); v = leftContraction(A, v, atom()); }
      else break;
    }
    return v;
  };
  const atom = (): MV => {
    const t = next();
    if (t.t === 'num') return scalar(A, Number(t.v));
    if (t.t === 'op' && t.v === '(') { const v = expr(); need(isOp(')'), 'A closing bracket is missing.'); next(); return v; }
    if (t.t === 'id') {
      if (t.v === 'pi') return scalar(A, Math.PI);
      if (isOp('(') && (FUNCTIONS as readonly string[]).includes(t.v)) { next(); const args: MV[] = []; if (!isOp(')')) { args.push(expr()); while (isOp(',')) { next(); args.push(expr()); } } need(isOp(')'), 'A closing bracket is missing.'); next(); return cal(t.v, args); }
      if (t.v in env) return env[t.v];
      const b = parseBlade(t.v); if (b) return b;
      if (/^e[A-Za-z0-9]*$/.test(t.v) && t.v.length > 1) throw new Error(`"${t.v}" is not a blade of ${A.name}. The basis vectors are ${A.labels.map((l) => 'e' + l).join(', ')}.`);
      throw new Error(`"${t.v}" is not defined. Give it a value on an earlier line, like ${t.v} = e1 + e2.`);
    }
    throw new Error(t.t === 'end' ? 'The expression ends too early.' : `Unexpected "${t.v}".`);
  };
  const v = expr(); need(peek().t === 'end', `Unexpected "${peek().v}" after the expression.`); return v;
}
/** Run several lines: "name = expression" defines, a line without "=" is evaluated; returns the last value and all named values. */
export function run(A: Algebra, text: string): { value: MV; env: Env; results: { line: string; name?: string; value: MV }[] } {
  const env: Env = {}; const results: { line: string; name?: string; value: MV }[] = []; let value = scalar(A, 0); let any = false;
  for (const raw of text.split('\n')) {
    const line = raw.replace(/#.*$/, '').trim(); if (!line) continue; any = true;
    const m = /^([A-Za-z_][A-Za-z_0-9']*)\s*=\s*(.+)$/.exec(line);
    try {
      if (m) { const val = evaluate(A, m[2], env); env[m[1]] = val; results.push({ line, name: m[1], value: val }); value = val; }
      else { value = evaluate(A, line, env); results.push({ line, value }); }
    } catch (e) { throw new Error(`${line}: ${(e as Error).message}`); }
  }
  if (!any) throw new Error('Type an expression, such as e1 * e2.');
  return { value, env, results };
}

// ---------- projective and conformal constructions ----------
const idx = (A: Algebra, ch: string) => { const k = A.labels.indexOf(ch); if (k < 0) throw new Error(`This algebra has no e${ch}.`); return k; };
const vec = (A: Algebra, comps: Record<string, number>): MV => { const m = zero(A); for (const [ch, v] of Object.entries(comps)) m[1 << idx(A, ch)] += v; return m; };
const isPGA3 = (A: Algebra) => A.n === 4 && A.p === 3 && A.r === 1 && A.labels.join('') === '1230';
const isPGA2 = (A: Algebra) => A.n === 3 && A.p === 2 && A.r === 1 && A.labels.join('') === '120';
const isCGA3 = (A: Algebra) => A.n === 5 && A.p === 4 && A.q === 1 && A.labels.join('') === '123pm';
const isCGA2 = (A: Algebra) => A.n === 4 && A.p === 3 && A.q === 1 && A.labels.join('') === '12pm';
const bl = (A: Algebra, s: string): MV => evaluate(A, 'e' + s);
/** Null vectors of CGA: e_inf = e_m + e_p, e_o = (e_m - e_p) / 2, so e_o . e_inf = -1 and both square to 0. */
export function cgaNull(A: Algebra): { einf: MV; eo: MV } {
  const ep = vec(A, { p: 1 }), em = vec(A, { m: 1 });
  return { einf: add(em, ep), eo: scale(sub(em, ep), 0.5) };
}
/** A point. Euclidean algebras: the vector; PGA: the grade-3 (3D) or grade-2 (2D) point with weight 1; CGA: x + (x.x / 2) e_inf + e_o. */
export function makePoint(A: Algebra, c: number[]): MV {
  if (isPGA3(A)) { need3(c); return add(add(add(bl(A, '123'), scale(bl(A, '032'), c[0])), scale(bl(A, '013'), c[1])), scale(bl(A, '021'), c[2])); }
  if (isPGA2(A)) { need2(c); return add(add(bl(A, '12'), scale(bl(A, '20'), c[0])), scale(bl(A, '01'), c[1])); }
  if (isCGA3(A) || isCGA2(A)) {
    const d = isCGA3(A) ? 3 : 2; if (c.length < d) throw new Error(`point() needs ${d} coordinates in ${A.name}.`);
    const x = zero(A); for (let k = 0; k < d; k++) x[1 << k] = c[k];
    const { einf, eo } = cgaNull(A); const x2 = c.slice(0, d).reduce((s, v) => s + v * v, 0);
    return add(add(x, scale(einf, x2 / 2)), eo);
  }
  if (c.length < A.n && A.r === 0) throw new Error(`point() needs ${A.n} coordinates in ${A.name}.`);
  const m = zero(A); for (let k = 0; k < Math.min(A.n, c.length); k++) m[1 << k] = c[k]; return m;
}
const need3 = (c: number[]) => { if (c.length < 3) throw new Error('point(x, y, z) needs three coordinates.'); };
const need2 = (c: number[]) => { if (c.length < 2) throw new Error('point(x, y) needs two coordinates.'); };
/** A plane a x + b y + c z + d = 0 (3D) or line a x + b y + d = 0 (2D PGA): PGA the vector a e1 + b e2 + c e3 + d e0; CGA the vector n + d e_inf (up to sign d/|n|). */
export function makePlane(A: Algebra, c: number[]): MV {
  if (isPGA3(A)) return vec(A, { 1: c[0], 2: c[1], 3: c[2], 0: c[3] ?? 0 });
  if (isPGA2(A)) return vec(A, { 1: c[0], 2: c[1], 0: c[2] ?? 0 });
  if (isCGA3(A)) { const { einf } = cgaNull(A); return add(vec(A, { 1: c[0], 2: c[1], 3: c[2] }), scale(einf, -(c[3] ?? 0))); }
  throw new Error('plane() is for the projective (PGA) and conformal (CGA) algebras; choose one of those.');
}
/** CGA sphere with centre (x, y, z) and radius r, as the dual (IPNS) vector S = c + ((c.c - r^2) / 2) e_inf + e_o. */
export function makeSphere(A: Algebra, c: number[]): MV {
  if (!isCGA3(A)) throw new Error('sphere() is for the conformal algebra Cl(4,1) (3D conformal geometric algebra).');
  const { einf, eo } = cgaNull(A); const r = c[3] ?? 0; const c2 = c[0] * c[0] + c[1] * c[1] + c[2] * c[2];
  return add(add(vec(A, { 1: c[0], 2: c[1], 3: c[2] }), scale(einf, (c2 - r * r) / 2)), eo);
}
/** Radius squared of a CGA dual sphere vector S: S.S / (S.e_inf)^2 (negative for an imaginary sphere). */
export function cgaRadius2(A: Algebra, S: MV): number { const { einf } = cgaNull(A); const w = inner(A, S, einf)[0]; return gp(A, S, S)[0] / (w * w); }

// ---------- matrix representations (complex) ----------
export type CM = { re: number[][]; im: number[][] };
const cm = (re: number[][], im?: number[][]): CM => ({ re, im: im ?? re.map((r) => r.map(() => 0)) });
const cmul = (a: CM, b: CM): CM => { const n = a.re.length, m = b.re[0].length, k = b.re.length; const re = Array.from({ length: n }, () => new Array(m).fill(0)), im = Array.from({ length: n }, () => new Array(m).fill(0)); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) for (let l = 0; l < k; l++) { re[i][j] += a.re[i][l] * b.re[l][j] - a.im[i][l] * b.im[l][j]; im[i][j] += a.re[i][l] * b.im[l][j] + a.im[i][l] * b.re[l][j]; } return { re, im }; };
const cscale = (a: CM, s: number): CM => ({ re: a.re.map((r) => r.map((x) => x * s)), im: a.im.map((r) => r.map((x) => x * s)) });
const cadd = (a: CM, b: CM): CM => ({ re: a.re.map((r, i) => r.map((x, j) => x + b.re[i][j])), im: a.im.map((r, i) => r.map((x, j) => x + b.im[i][j])) });
const eye = (n: number): CM => cm(Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))));
const sx = cm([[0, 1], [1, 0]]), sy = cm([[0, 0], [0, 0]], [[0, -1], [1, 0]]), sz = cm([[1, 0], [0, -1]]);
const kron = (a: CM, b: CM): CM => { const n = a.re.length, m = b.re.length; const re = Array.from({ length: n * m }, () => new Array(n * m).fill(0)), im = Array.from({ length: n * m }, () => new Array(n * m).fill(0)); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (let k = 0; k < m; k++) for (let l = 0; l < m; l++) { re[i * m + k][j * m + l] = a.re[i][j] * b.re[k][l] - a.im[i][j] * b.im[k][l]; im[i * m + k][j * m + l] = a.re[i][j] * b.im[k][l] + a.im[i][j] * b.re[k][l]; } return { re, im }; };
/** Generators in a standard complex matrix representation: Pauli for Cl(3,0) and Cl(2,0); Dirac (gamma^0, gamma^1..3, standard Dirac representation) for Cl(1,3); null if none is built in. */
export function matrixGenerators(A: Algebra): { name: string; gens: CM[]; names: string[] } | null {
  if (A.p === 3 && A.q === 0 && A.r === 0) return { name: 'Pauli matrices', gens: [sx, sy, sz], names: ['σx', 'σy', 'σz'] };
  if (A.p === 2 && A.q === 0 && A.r === 0) return { name: 'Pauli matrices', gens: [sx, sz], names: ['σx', 'σz'] };
  if (A.p === 1 && A.q === 3 && A.r === 0) {
    const g0 = kron(sz, eye(2)); const gi = [sx, sy, sz].map((s) => cmul(kron(cm([[0, 1], [-1, 0]]), eye(2)), kron(cm([[1, 0], [0, 1]]), s)));
    // gamma^i = [[0, sigma_i], [-sigma_i, 0]] = i sigma_y (x) sigma_i
    return { name: 'Dirac gamma matrices (Dirac representation)', gens: [g0, ...gi], names: ['γ⁰', 'γ¹', 'γ²', 'γ³'] };
  }
  return null;
}
/** The matrix of a multivector in the generators' representation: sum over blades of coefficient x product of the generators. */
export function toMatrix(A: Algebra, a: MV, gens: CM[]): CM {
  const d = gens[0].re.length; let sum = cm(Array.from({ length: d }, () => new Array(d).fill(0)));
  for (let i = 0; i < A.size; i++) { if (a[i] === 0) continue; let m = eye(d); for (let k = 0; k < A.n; k++) if (i & (1 << k)) m = cmul(m, gens[k]); sum = cadd(sum, cscale(m, a[i])); }
  return sum;
}
export const matmul = cmul;
// ---------- presets ----------
export const PRESETS: Preset[] = [
  { id: 'cl30', name: 'Euclidean 3D, Cl(3,0)', p: 3, q: 0, r: 0, about: 'Ordinary 3D space. Vectors e1, e2, e3; bivectors e12, e23, e31 act as rotation planes and replace the cross product; the even part is the quaternions.',
    examples: [
      { name: 'Product of two vectors', text: 'a = 1e1 + 2e2 + 3e3\nb = 4e1 - e2 + 2e3\na * b', note: 'a b = a·b + a∧b: a scalar plus a bivector' },
      { name: 'Rotate by 90° about e3', text: 'R = rotor(e12, pi/2)\nx = e1\nR * x * ~R', note: 'the rotor exp(−e12 θ/2) turns e1 into e2' },
      { name: 'Reflect in a plane', text: 'n = e3\nx = 1e1 + 2e2 + 3e3\n-n * x * n', note: 'reflection across the plane normal to the unit vector n flips only the e3 part' },
      { name: 'Cross product by duality', text: 'a = e1\nb = e2\ndual(a ^ b)', note: 'the cross product is the dual of the wedge (sign depends on the orientation convention)' },
    ] },
  { id: 'cl20', name: 'Euclidean plane, Cl(2,0)', p: 2, q: 0, r: 0, about: 'The plane. The bivector e12 squares to −1, so even elements behave like complex numbers.', examples: [{ name: 'e12 squared', text: 'e12 * e12', note: 'e12² = −1, like the imaginary unit' }, { name: 'Rotate (1, 0) by 30°', text: 'R = rotor(e12, pi/6)\nR * e1 * ~R', note: 'cos 30° e1 + sin 30° e2' }] },
  { id: 'cl03', name: 'Quaternions, Cl(0,2)', p: 0, q: 2, r: 0, about: 'Two basis vectors that square to −1. The elements 1, e1, e2, e12 multiply like the quaternions 1, i, j, k.', examples: [{ name: 'i j = k', text: 'e1 * e2', note: 'e1 e2 = e12 and e1² = e2² = e12² = −1 in this algebra' }, { name: 'Hamilton\'s relation', text: 'e1 * e1 * e2 * e2 * e12 * e12', note: 'i² j² k² = −1·−1·−1 = −1' }] },
  { id: 'cl13', name: 'Spacetime algebra, Cl(1,3)', p: 1, q: 3, r: 0, about: 'The algebra of special relativity: e1 is time (squares to +1) and e2, e3, e4 are space (square to −1). Boosts are rotors of the time-space bivectors.', examples: [{ name: 'Boost with rapidity 0.5', text: 'B = exp(-0.5 * e12 / 2)\nB * e1 * ~B', note: 'a boost turns e1 into cosh(0.5) e1 + sinh(0.5) e2' }, { name: 'Pseudoscalar squared', text: 'I = e1234\nI * I', note: 'the spacetime pseudoscalar squares to −1' }, { name: 'Two boosts at right angles', text: 'A = exp(-0.5 * e12 / 2)\nB = exp(-0.5 * e13 / 2)\nB * A', note: 'the product is not a pure boost: its e23 (space-space) part is the Thomas-Wigner rotation' }] },
  { id: 'pga2', name: 'Projective plane (PGA), Cl(2,0,1)', p: 2, q: 0, r: 1, labels: ['1', '2', '0'], about: 'Points and lines of the plane. A point is the bivector e12 + x e20 + y e01 and a line a e1 + b e2 + c e0 is the line ax + by + c = 0; the join of two points is their wedge.', examples: [{ name: 'Line through two points', text: 'A = point(0, 0)\nB = point(1, 1)\njoin(A, B)', note: 'the join of two points is the line through them (y = x)' }, { name: 'Meet of two lines', text: 'l1 = plane(1, 0, -2)\nl2 = plane(0, 1, -3)\nmeet(l1, l2)', note: 'the lines x = 2 and y = 3 meet in the point (2, 3), the same as point(2, 3) up to scale and sign' }] },
  { id: 'pga3', name: 'Projective 3D (PGA), Cl(3,0,1)', p: 3, q: 0, r: 1, labels: ['1', '2', '3', '0'], about: 'Points, lines and planes of 3D space. Planes are vectors a e1 + b e2 + c e3 + d e0, points are trivectors; join = antiwedge (regressive), meet = wedge; motors exp(−(θ B + d t) / 2) move points rigidly.', examples: [{ name: 'Plane through three points', text: 'A = point(0, 0, 1)\nB = point(1, 0, 1)\nC = point(0, 1, 1)\njoin(join(A, B), C)', note: 'the plane through the three points: z = 1' }, { name: 'Meet of three planes', text: 'p1 = plane(1, 0, 0, -1)\np2 = plane(0, 1, 0, -2)\np3 = plane(0, 0, 1, -3)\nmeet(meet(p1, p2), p3)', note: 'the planes x = 1, y = 2, z = 3 meet at the point (1, 2, 3)' }] },
  { id: 'cga3', name: 'Conformal 3D (CGA), Cl(4,1)', p: 4, q: 1, r: 0, labels: ['1', '2', '3', 'p', 'm'], about: 'Points, spheres, planes, circles and lines in one algebra. A point is x + (x·x/2) e∞ + e0 with e∞ = e_m + e_p and e0 = (e_m − e_p)/2; the inner product of two points is −½ × the squared distance between them.', examples: [{ name: 'Distance between two points', text: 'A = point(1, 2, 3)\nB = point(4, 6, 3)\nA | B', note: 'A·B = −d²/2, so d = 5' }, { name: 'Sphere through four points', text: 'A = point(1, 0, 0)\nB = point(-1, 0, 0)\nC = point(0, 1, 0)\nD = point(0, 0, 1)\nA ^ B ^ C ^ D', note: 'the wedge of four points is the sphere in its outer (OPNS) form' }, { name: 'Point on a sphere', text: 'S = sphere(0, 0, 0, 5)\nP = point(3, 4, 0)\nP | S', note: 'zero (up to rounding) when the point lies on the sphere' }] },
];
