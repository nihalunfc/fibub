// Tensor calculator: exact Christoffel symbols, Riemann, Ricci, Einstein and Kretschmann for a metric typed in any coordinates.
// A small multivariate rational-function engine (BigInt coefficients, polynomial gcd) in which sin, cos, exp, ln, sqrt and
// undefined functions such as a(t) are extra generators with known derivatives, and sin² + cos² = 1 is applied as a rewrite rule.
// Every result is also checked numerically against finite differences of the metric. Plain TypeScript, no DOM.
// Checked against sympy in tests/research2/tensor-calculator.mjs.

export class TensorError extends Error {}

// ======================= polynomials over Z in numbered generators =======================
type Poly = Map<string, bigint>; // key "i^e.j^f" with generator numbers ascending; "" is the monomial 1
const MONO_CACHE = new Map<string, [number, number][]>();
const decode = (k: string): [number, number][] => {
  let r = MONO_CACHE.get(k);
  if (!r) { r = k === '' ? [] : k.split('.').map((t) => { const [a, b] = t.split('^'); return [+a, +b] as [number, number]; }); MONO_CACHE.set(k, r); }
  return r;
};
const encode = (m: [number, number][]) => m.map(([a, b]) => `${a}^${b}`).join('.');
function monoMul(a: string, b: string): string {
  if (a === '') return b;
  if (b === '') return a;
  const x = decode(a), y = decode(b), out: [number, number][] = [];
  let i = 0, j = 0;
  while (i < x.length || j < y.length) {
    if (j >= y.length || (i < x.length && x[i][0] < y[j][0])) out.push(x[i++]);
    else if (i >= x.length || y[j][0] < x[i][0]) out.push(y[j++]);
    else { out.push([x[i][0], x[i][1] + y[j][1]]); i++; j++; }
  }
  return encode(out);
}
/** a / b if b divides a as monomials, else null. */
function monoDiv(a: string, b: string): string | null {
  if (b === '') return a;
  const x = decode(a), y = decode(b), out: [number, number][] = [];
  let i = 0;
  for (const [g, e] of y) {
    while (i < x.length && x[i][0] < g) out.push(x[i++]);
    if (i >= x.length || x[i][0] !== g || x[i][1] < e) return null;
    if (x[i][1] > e) out.push([g, x[i][1] - e]);
    i++;
  }
  while (i < x.length) out.push(x[i++]);
  return encode(out);
}
// Monomial order for division: compare from the highest generator number down.
function monoCmp(a: string, b: string): number {
  const x = decode(a), y = decode(b);
  let i = x.length - 1, j = y.length - 1;
  while (i >= 0 || j >= 0) {
    const gx = i >= 0 ? x[i][0] : -1, gy = j >= 0 ? y[j][0] : -1;
    if (gx !== gy) return gx > gy ? 1 : -1;
    if (x[i][1] !== y[j][1]) return x[i][1] > y[j][1] ? 1 : -1;
    i--; j--;
  }
  return 0;
}
const ZEROP = (): Poly => new Map();
const constP = (c: bigint): Poly => (c === 0n ? new Map() : new Map([['', c]]));
const genP = (i: number): Poly => new Map([[`${i}^1`, 1n]]);
const isZeroP = (p: Poly) => p.size === 0;
const isConstP = (p: Poly) => p.size === 0 || (p.size === 1 && p.has(''));
const isOneP = (p: Poly) => p.size === 1 && p.get('') === 1n;
function addTo(p: Poly, k: string, c: bigint) { const v = (p.get(k) ?? 0n) + c; if (v === 0n) p.delete(k); else p.set(k, v); }
function pAdd(a: Poly, b: Poly): Poly { const r = new Map(a); for (const [k, c] of b) addTo(r, k, c); return r; }
function pSub(a: Poly, b: Poly): Poly { const r = new Map(a); for (const [k, c] of b) addTo(r, k, -c); return r; }
const pNeg = (a: Poly): Poly => new Map([...a].map(([k, c]) => [k, -c]));
function pMul(a: Poly, b: Poly): Poly {
  if (!a.size || !b.size) return new Map();
  const r: Poly = new Map();
  for (const [ka, ca] of a) for (const [kb, cb] of b) addTo(r, monoMul(ka, kb), ca * cb);
  return r;
}
const pScale = (a: Poly, c: bigint): Poly => (c === 0n ? new Map() : new Map([...a].map(([k, v]) => [k, v * c])));
function pPow(a: Poly, n: number): Poly { let r = constP(1n), b = a; while (n > 0) { if (n & 1) r = pMul(r, b); n >>= 1; if (n) b = pMul(b, b); } return r; }
const bgcd = (a: bigint, b: bigint): bigint => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) { [a, b] = [b, a % b]; } return a; };
function leadKey(p: Poly): string { let best = ''; let first = true; for (const k of p.keys()) { if (first || monoCmp(k, best) > 0) { best = k; first = false; } } return best; }
const leadCoef = (p: Poly) => p.get(leadKey(p))!;
function maxGen(p: Poly): number { let m = -1; for (const k of p.keys()) { const d = decode(k); if (d.length && d[d.length - 1][0] > m) m = d[d.length - 1][0]; } return m; }
function degIn(p: Poly, v: number): number { let m = 0; for (const k of p.keys()) for (const [g, e] of decode(k)) if (g === v && e > m) m = e; return m; }
/** Coefficients of p as a polynomial in generator v: result[e] is a Poly free of v. */
function coeffsIn(p: Poly, v: number): Poly[] {
  const out: Poly[] = Array.from({ length: degIn(p, v) + 1 }, () => new Map());
  for (const [k, c] of p) { const d = decode(k); let e = 0; const rest: [number, number][] = []; for (const t of d) { if (t[0] === v) e = t[1]; else rest.push(t); } out[e].set(encode(rest), c); }
  return out;
}
function fromCoeffs(cs: Poly[], v: number): Poly {
  const r: Poly = new Map();
  cs.forEach((c, e) => { for (const [k, x] of c) { const d = decode(k); const m: [number, number][] = e ? [...d.filter((t) => t[0] < v), [v, e], ...d.filter((t) => t[0] > v)] : d; r.set(encode(m), x); } });
  return r;
}
/** Exact quotient a / b over Z, or null. */
function exactDiv(a: Poly, b: Poly): Poly | null {
  if (isZeroP(b)) return null;
  if (isZeroP(a)) return new Map();
  if (b.size === 1) { // monomial divisor
    const [[kb, cb]] = [...b]; const q: Poly = new Map();
    for (const [k, c] of a) { const m = monoDiv(k, kb); if (m === null || c % cb !== 0n) return null; q.set(m, c / cb); }
    return q;
  }
  const lb = leadKey(b), cb = b.get(lb)!;
  let r = new Map(a); const q: Poly = new Map();
  for (let guard = 0; r.size && guard < 100000; guard++) {
    const la = leadKey(r), ca = r.get(la)!;
    const m = monoDiv(la, lb); if (m === null || ca % cb !== 0n) return null;
    const c = ca / cb; q.set(m, c);
    for (const [k, v] of b) addTo(r, monoMul(k, m), -v * c);
  }
  return r.size ? null : q;
}
function contentP(p: Poly): bigint { let g = 0n; for (const c of p.values()) g = bgcd(g, c); return g; }
/** Greatest common divisor over Z (the integer content is included; the sign is made positive in the lead term). */
function pGcd(a: Poly, b: Poly): Poly {
  if (isZeroP(a)) return normSign(b);
  if (isZeroP(b)) return normSign(a);
  const v = Math.max(maxGen(a), maxGen(b));
  if (v < 0) return constP(bgcd(a.get('') ?? 0n, b.get('') ?? 0n));
  if (a.size === 1 && b.size === 1) { // monomials
    const [[ka, ca]] = [...a], [[kb, cb]] = [...b]; const x = decode(ka), y = decode(kb), out: [number, number][] = [];
    for (const [g, e] of x) { const f = y.find((t) => t[0] === g); if (f) out.push([g, Math.min(e, f[1])]); }
    return new Map([[encode(out), bgcd(ca, cb)]]);
  }
  const A = coeffsIn(a, v), B = coeffsIn(b, v);
  if (A.length === 1 || B.length === 1) { // v appears in only one of them (or neither): gcd is the gcd of all coefficients
    let g: Poly = new Map();
    for (const c of A.length === 1 ? B : A) g = pGcd(g, c);
    return pGcd(g, A.length === 1 ? A[0] : B[0]);
  }
  const cont = (Cs: Poly[]) => { let g: Poly = new Map(); for (const c of Cs) { g = pGcd(g, c); if (isOneP(g)) break; } return g; };
  const ca = cont(A), cb = cont(B), g = pGcd(ca, cb);
  let x = A.map((c) => exactDiv(c, ca)!), y = B.map((c) => exactDiv(c, cb)!);
  // primitive pseudo-remainder sequence in v
  const trim = (c: Poly[]) => { while (c.length && isZeroP(c[c.length - 1])) c.pop(); return c; };
  trim(x); trim(y);
  if (x.length < y.length) [x, y] = [y, x];
  while (y.length > 1 || (y.length === 1 && !isZeroP(y[0]))) {
    if (y.length === 1) { x = [constP(1n)]; y = []; break; }
    // pseudo-remainder of x by y
    let r = x.map((c) => c);
    const ly = y[y.length - 1];
    while (r.length >= y.length) {
      const lr = r[r.length - 1], shift = r.length - y.length;
      r = r.map((c) => pMul(c, ly));
      for (let i = 0; i < y.length; i++) r[i + shift] = pSub(r[i + shift], pMul(lr, y[i]));
      trim(r);
      if (!r.length) break;
    }
    x = y;
    if (!r.length) { y = []; break; }
    const cr = cont(r); y = r.map((c) => exactDiv(c, cr)!);
  }
  const prim = fromCoeffs(x, v);
  const cx = cont(coeffsIn(prim, v));
  const pp = exactDiv(prim, cx) ?? prim;
  return normSign(pMul(pp, g));
}
function normSign(p: Poly): Poly { if (isZeroP(p)) return p; return leadCoef(p) < 0n ? pNeg(p) : p; }

// ======================= rational functions =======================
type RF = { n: Poly; d: Poly };
type Atom = { fn: string; index?: number; arg?: RF; coord?: number; order?: number; name?: string; key: string };
type Gen = { kind: 'coord' | 'const' | 'atom'; name: string; coord?: number; atom?: Atom; value?: number };

export type Component = { latex: string; py: string };
export type NumericCheck = { ok: boolean; maxError: number; point: string; note?: string };
export type TensorOutput = {
  coords: string[]; coordsLatex: string[];
  metric: Component[][]; inverse: Component[][]; lineElement: string;
  christoffel: { a: number; b: number; c: number; v: Component }[];
  riemann: { a: number; b: number; c: number; d: number; v: Component }[];
  ricci: { a: number; b: number; v: Component }[];
  scalar: Component; einstein: { a: number; b: number; v: Component }[]; kretschmann: Component;
  geodesic: Component[]; // one equation per coordinate: LaTeX of  ẍ^a + Γ ẋ ẋ = 0
  notes: string[]; check: NumericCheck; sympy: string; ms: number;
  constants: string[]; functions: string[];
  /** Only when a point is given (used by the tests): the symbolic results evaluated there. */
  values?: { gamma: number[][][]; riemann: number[][][][]; ricci: number[][]; scalar: number; einstein: number[][]; kretschmann: number };
};

const GREEK_LATEX: Record<string, string> = { α: '\\alpha', β: '\\beta', γ: '\\gamma', δ: '\\delta', ε: '\\epsilon', ζ: '\\zeta', η: '\\eta', θ: '\\theta', ι: '\\iota', κ: '\\kappa', λ: '\\lambda', μ: '\\mu', ν: '\\nu', ξ: '\\xi', ο: 'o', π: '\\pi', ρ: '\\rho', σ: '\\sigma', τ: '\\tau', υ: '\\upsilon', φ: '\\phi', χ: '\\chi', ψ: '\\psi', ω: '\\omega', Γ: '\\Gamma', Δ: '\\Delta', Θ: '\\Theta', Λ: '\\Lambda', Ξ: '\\Xi', Π: '\\Pi', Σ: '\\Sigma', Φ: '\\Phi', Ψ: '\\Psi', Ω: '\\Omega' };
const GREEK_PY: Record<string, string> = { α: 'alpha', β: 'beta', γ: 'gamma', δ: 'delta', ε: 'epsilon', ζ: 'zeta', η: 'eta', θ: 'theta', ι: 'iota', κ: 'kappa', λ: 'lambda_', μ: 'mu', ν: 'nu', ξ: 'xi', π: 'pi', ρ: 'rho', σ: 'sigma', τ: 'tau', υ: 'upsilon', φ: 'phi', χ: 'chi', ψ: 'psi', ω: 'omega', Γ: 'Gamma', Δ: 'Delta', Θ: 'Theta', Λ: 'Lambda', Ξ: 'Xi', Π: 'Pi', Σ: 'Sigma', Φ: 'Phi', Ψ: 'Psi', Ω: 'Omega' };
const GREEK_WORDS: Record<string, string> = { alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', epsilon: 'ε', zeta: 'ζ', eta: 'η', theta: 'θ', iota: 'ι', kappa: 'κ', lambda: 'λ', mu: 'μ', nu: 'ν', xi: 'ξ', rho: 'ρ', sigma: 'σ', tau: 'τ', upsilon: 'υ', phi: 'φ', chi: 'χ', psi: 'ψ', omega: 'ω', Gamma: 'Γ', Delta: 'Δ', Theta: 'Θ', Lambda: 'Λ', Xi: 'Ξ', Pi: 'Π', Sigma: 'Σ', Phi: 'Φ', Psi: 'Ψ', Omega: 'Ω' };
export function normName(s: string): string { return GREEK_WORDS[s] ?? s; }
const nameLatex = (s: string) => { if (GREEK_LATEX[s]) return GREEK_LATEX[s]; const m = /^([A-Za-zα-ωΑ-Ω]+)_?(\d+)$/.exec(s); if (m) return `${GREEK_LATEX[m[1]] ?? m[1]}_{${m[2]}}`; return s.length > 1 ? `\\mathrm{${s}}` : s; };
const namePy = (s: string) => GREEK_PY[s] ?? s.replace(/[^A-Za-z0-9_]/g, '_');

const FUNCS1 = ['sin', 'cos', 'tan', 'sec', 'csc', 'cot', 'sinh', 'cosh', 'tanh', 'exp', 'ln', 'log', 'sqrt', 'cbrt', 'asin', 'acos', 'atan', 'arcsin', 'arccos', 'arctan'];

class Alg {
  gens: Gen[] = [];
  rules: { gen: number; repl: Poly; deg?: number }[] = [];
  altRules: { gen: number; repl: Poly; deg?: number }[] = [];
  atoms = new Map<string, number>();
  derivCache = new Map<string, RF>();
  nCoords = 0;
  powCache = new Map<string, Poly>();
  funcNames = new Set<string>();

  // ---- generators ----
  addGen(g: Gen): number { this.gens.push(g); return this.gens.length - 1; }
  coord(i: number) { return i; } // coordinates are the first generators
  one(): RF { return { n: constP(1n), d: constP(1n) }; }
  zero(): RF { return { n: ZEROP(), d: constP(1n) }; }
  int(c: bigint): RF { return { n: constP(c), d: constP(1n) }; }
  gen(i: number): RF { return { n: genP(i), d: constP(1n) }; }
  isZero = (a: RF) => isZeroP(a.n);
  isConst(a: RF) { return isConstP(a.n) && isConstP(a.d); }
  constValue(a: RF): [bigint, bigint] | null { if (!this.isConst(a)) return null; return [a.n.get('') ?? 0n, a.d.get('') ?? 1n]; }

  // ---- reduction by rules (sin² + cos² = 1 etc.) ----
  reduceP(p: Poly, rules = this.rules): Poly {
    if (!rules.length || !p.size) return p;
    let cur = p;
    for (let pass = 0; pass < 6; pass++) {
      let changed = false;
      for (const { gen, repl, deg = 2 } of rules) {
        let next: Poly | null = null;
        for (const [k, c] of cur) {
          const d = decode(k); const t = d.find((x) => x[0] === gen);
          if (!t || t[1] < deg) continue;
          if (!next) next = new Map();
          // handled below in a rebuild pass
        }
        if (!next) continue;
        const out: Poly = new Map();
        for (const [k, c] of cur) {
          const d = decode(k), t = d.find((x) => x[0] === gen);
          if (!t || t[1] < deg) { addTo(out, k, c); continue; }
          const q = Math.floor(t[1] / deg), rem = t[1] - deg * q;
          const rest: [number, number][] = d.filter((x) => x[0] !== gen); if (rem) rest.push([gen, rem]); rest.sort((x, y) => x[0] - y[0]);
          const rk = `${gen}:${deg}:${q}:${[...repl].map(([a, b]) => a + '=' + b).join(',')}`;
          let rp = this.powCache.get(rk); if (!rp) { rp = pPow(repl, q); this.powCache.set(rk, rp); }
          const base: Poly = new Map([[encode(rest), c]]);
          for (const [k2, c2] of pMul(base, rp)) addTo(out, k2, c2);
        }
        cur = out; changed = true;
      }
      if (!changed) break;
    }
    return cur;
  }
  /** Normalise a fraction: reduce by the rules, cancel the gcd, make the denominator's lead coefficient positive. */
  mk(n: Poly, d: Poly, rules = this.rules): RF {
    if (isZeroP(d)) throw new TensorError('Division by zero in the metric (a denominator is 0).');
    n = this.reduceP(n, rules); d = this.reduceP(d, rules);
    if (isZeroP(n)) return this.zero();
    for (let it = 0; it < 3; it++) {
      const g = pGcd(n, d);
      if (!isOneP(g)) { n = exactDiv(n, g)!; d = exactDiv(d, g)!; }
      const n2 = this.reduceP(n, rules), d2 = this.reduceP(d, rules);
      const same = n2.size === n.size && d2.size === d.size && [...n2].every(([k, c]) => n.get(k) === c) && [...d2].every(([k, c]) => d.get(k) === c);
      n = n2; d = d2;
      if (same) break;
      if (isZeroP(n)) return this.zero();
    }
    if (leadCoef(d) < 0n) { n = pNeg(n); d = pNeg(d); }
    return { n, d };
  }
  add(a: RF, b: RF): RF {
    if (isZeroP(a.n)) return b; if (isZeroP(b.n)) return a;
    if (isOneP(a.d) && isOneP(b.d)) return this.mk(pAdd(a.n, b.n), a.d);
    const g = pGcd(a.d, b.d), da = exactDiv(a.d, g)!, db = exactDiv(b.d, g)!;
    return this.mk(pAdd(pMul(a.n, db), pMul(b.n, da)), pMul(a.d, db));
  }
  neg(a: RF): RF { return { n: pNeg(a.n), d: a.d }; }
  sub(a: RF, b: RF): RF { return this.add(a, this.neg(b)); }
  mul(a: RF, b: RF): RF {
    if (isZeroP(a.n) || isZeroP(b.n)) return this.zero();
    if (isOneP(a.d) && isOneP(b.d)) return this.mk(pMul(a.n, b.n), a.d);
    const g1 = pGcd(a.n, b.d), g2 = pGcd(b.n, a.d);
    const an = exactDiv(a.n, g1)!, bd = exactDiv(b.d, g1)!, bn = exactDiv(b.n, g2)!, ad = exactDiv(a.d, g2)!;
    return this.mk(pMul(an, bn), pMul(ad, bd));
  }
  inv(a: RF): RF { if (isZeroP(a.n)) throw new TensorError('Division by zero in the metric (a denominator is 0).'); return this.mk(a.d, a.n); }
  div(a: RF, b: RF) { return this.mul(a, this.inv(b)); }
  scale(a: RF, num: bigint, den = 1n): RF { return this.mk(pScale(a.n, num), pScale(a.d, den)); }
  pow(a: RF, n: number): RF {
    if (n === 0) return this.one();
    const m = Math.abs(n); const r = this.mk(pPow(a.n, m), pPow(a.d, m));
    return n < 0 ? this.inv(r) : r;
  }

  // ---- atoms (functions) ----
  private atomKey(a: Atom) { return a.key; }
  atomRF(a: Atom): RF {
    let i = this.atoms.get(a.key);
    if (i === undefined) { i = this.addGen({ kind: 'atom', name: a.key, atom: a }); this.atoms.set(a.key, i); }
    return this.gen(i);
  }
  keyOf(a: RF) { return `[${[...a.n].sort().map(([k, c]) => `${c}:${k}`).join('+')}]/[${[...a.d].sort().map(([k, c]) => `${c}:${k}`).join('+')}]`; }
  private leadNeg(a: RF) { return !isZeroP(a.n) && leadCoef(a.n) < 0n; }
  func(name: string, a: RF): RF {
    switch (name) {
      case 'tan': return this.div(this.func('sin', a), this.func('cos', a));
      case 'sec': return this.inv(this.func('cos', a));
      case 'csc': return this.inv(this.func('sin', a));
      case 'cot': return this.div(this.func('cos', a), this.func('sin', a));
      case 'tanh': return this.div(this.func('sinh', a), this.func('cosh', a));
      case 'arcsin': return this.func('asin', a); case 'arccos': return this.func('acos', a); case 'arctan': return this.func('atan', a);
      case 'log': return this.func('ln', a);
      case 'cbrt': return this.root(a, 3);
    }
    const odd = ['sin', 'sinh', 'asin', 'atan'].includes(name), even = ['cos', 'cosh'].includes(name);
    if ((odd || even) && this.leadNeg(a)) { const r = this.func(name, this.neg(a)); return odd ? this.neg(r) : r; }
    const z = this.isZero(a);
    if (z) { if (['sin', 'sinh', 'asin', 'atan'].includes(name)) return this.zero(); if (['cos', 'cosh', 'exp'].includes(name)) return this.one(); if (name === 'acos') throw new TensorError('acos(0) = π/2 is not supported; write the metric with sin and cos instead.'); if (name === 'ln') throw new TensorError('ln(0) is undefined.'); if (name === 'sqrt') return this.zero(); }
    const cv = this.constValue(a);
    if (cv && cv[0] === 1n && cv[1] === 1n) { if (name === 'ln') return this.zero(); if (name === 'sqrt') return this.one(); }
    if (name === 'sqrt') {
      // exact square of a polynomial? (x² → x) and perfect-square constants
      const rn = this.polySqrt(a.n), rd = this.polySqrt(a.d);
      if (rn && rd) return this.mk(rn, rd);
    }
    if (name === 'sin' || name === 'cos') { this.atomRF({ fn: 'sin', arg: a, key: `sin|${this.keyOf(a)}` }); this.atomRF({ fn: 'cos', arg: a, key: `cos|${this.keyOf(a)}` }); this.addTrigRule(`sin|${this.keyOf(a)}`, `cos|${this.keyOf(a)}`); }
    else if (name === 'sinh' || name === 'cosh') { this.atomRF({ fn: 'sinh', arg: a, key: `sinh|${this.keyOf(a)}` }); this.atomRF({ fn: 'cosh', arg: a, key: `cosh|${this.keyOf(a)}` }); this.addTrigRule(`sinh|${this.keyOf(a)}`, `cosh|${this.keyOf(a)}`, true); }
    const at: Atom = { fn: name, arg: a, key: `${name}|${this.keyOf(a)}` };
    const rf = this.atomRF(at);
    if (name === 'sqrt' && isOneP(a.d)) this.addSqrtRule(this.atoms.get(at.key)!, a.n);
    return rf;
  }
  /** The q-th root of a (q = 3, 4, ...) kept as an atom g with g^q = a, so g^q reduces to a and derivatives stay exact. */
  root(a: RF, q: number): RF {
    if (q === 2) return this.func('sqrt', a);
    if (this.isZero(a)) return this.zero();
    const cv = this.constValue(a);
    if (cv && cv[0] === 1n && cv[1] === 1n) return this.one();
    if (!isOneP(a.d)) return this.div(this.root({ n: a.n, d: constP(1n) }, q), this.root({ n: a.d, d: constP(1n) }, q));
    const exact = this.polyRoot(a.n, q);
    if (exact) return this.mk(exact, constP(1n));
    const at: Atom = { fn: 'root', index: q, arg: a, key: `root${q}|${this.keyOf(a)}` };
    const fresh = !this.atoms.has(at.key), rf = this.atomRF(at);
    if (fresh) this.rules.push({ gen: this.atoms.get(at.key)!, repl: a.n, deg: q });
    return rf;
  }
  /** q-th root of a monomial with a perfect q-th power coefficient and exponents divisible by q (else null). */
  private polyRoot(p: Poly, q: number): Poly | null {
    if (p.size !== 1) return null;
    const [[k, c]] = [...p]; if (c < 0n) return null;
    let r = BigInt(Math.round(Math.pow(Number(c), 1 / q))); let ok = false;
    for (const t of [r - 1n, r, r + 1n]) if (t >= 0n && t ** BigInt(q) === c) { r = t; ok = true; }
    if (!ok) return null;
    const out: [number, number][] = []; for (const [g, e] of decode(k)) { if (e % q) return null; out.push([g, e / q]); }
    return new Map([[encode(out), r]]);
  }
  private polySqrt(p: Poly): Poly | null {
    if (isZeroP(p)) return new Map();
    if (p.size === 1) { // c·monomial with even exponents and square c
      const [[k, c]] = [...p]; if (c < 0n) return null;
      let r = isqrtBig(c); if (r * r !== c) return null;
      const out: [number, number][] = []; for (const [g, e] of decode(k)) { if (e % 2) return null; out.push([g, e / 2]); }
      return new Map([[encode(out), r]]);
    }
    // try a square of the lead-term root: Newton-free approach: test the candidate from the leading term
    const l = leadKey(p), cl = p.get(l)!; if (cl <= 0n) return null;
    const sq = isqrtBig(cl); if (sq * sq !== cl) return null;
    const d = decode(l); if (d.some(([, e]) => e % 2)) return null;
    // Solve term by term (polynomial square root by long division); bail out if it is not an exact square
    let rem = new Map(p), root: Poly = new Map(), guard = 0;
    while (rem.size && guard++ < 200) {
      const lr = leadKey(rem), cr = rem.get(lr)!;
      const rootLead = root.size ? leadKey(root) : null;
      let term: [string, bigint] | null = null;
      if (!root.size) term = [encode(d.map(([g, e]) => [g, e / 2] as [number, number])), sq];
      else {
        const m = monoDiv(lr, rootLead!); const twoLead = 2n * root.get(rootLead!)!;
        if (m === null || cr % twoLead !== 0n) return null; term = [m, cr / twoLead];
      }
      const tp: Poly = new Map([[term[0], term[1]]]);
      const sub = pAdd(pScale(pMul(root, tp), 2n), pMul(tp, tp));
      rem = pSub(rem, sub); root = pAdd(root, tp);
      if (!rem.size) break;
      if (guard > 150) return null;
    }
    const check = pMul(root, root);
    return pSub(check, p).size === 0 ? root : null;
  }
  private addTrigRule(sk: string, ck: string, hyper = false) {
    const s = this.atoms.get(sk)!, c = this.atoms.get(ck)!;
    if (this.rules.some((r) => r.gen === c)) return;
    // cos² = 1 − sin²  (cosh² = 1 + sinh²)
    this.rules.push({ gen: c, repl: pAdd(constP(1n), hyper ? pPow(genP(s), 2) : pNeg(pPow(genP(s), 2))) });
    this.altRules.push({ gen: s, repl: hyper ? pSub(pPow(genP(c), 2), constP(1n)) : pSub(constP(1n), pPow(genP(c), 2)) });
  }
  private addSqrtRule(g: number, u: Poly) { this.rules.push({ gen: g, repl: u }); }
  userFunc(name: string, coord: number, order = 0): RF {
    this.funcNames.add(name);
    return this.atomRF({ fn: 'F', name, coord, order, key: `F|${name}|${coord}|${order}` });
  }

  // ---- derivatives ----
  genDeriv(i: number, j: number): RF {
    const g = this.gens[i], key = `${i},${j}`;
    const c = this.derivCache.get(key); if (c) return c;
    let r: RF;
    if (g.kind === 'coord') r = i === j ? this.one() : this.zero();
    else if (g.kind === 'const') r = this.zero();
    else {
      const a = g.atom!;
      if (a.fn === 'F') r = a.coord === j ? this.userFunc(a.name!, a.coord!, a.order! + 1) : this.zero();
      else {
        const du = this.diff(a.arg!, j);
        if (this.isZero(du)) r = this.zero();
        else {
          const u = a.arg!;
          switch (a.fn) {
            case 'sin': r = this.mul(this.func('cos', u), du); break;
            case 'cos': r = this.neg(this.mul(this.func('sin', u), du)); break;
            case 'sinh': r = this.mul(this.func('cosh', u), du); break;
            case 'cosh': r = this.mul(this.func('sinh', u), du); break;
            case 'exp': r = this.mul(this.atomRF(a), du); break;
            case 'ln': r = this.div(du, u); break;
            case 'atan': r = this.div(du, this.add(this.one(), this.mul(u, u))); break;
            case 'sqrt': r = this.div(this.mul(du, this.atomRF(a)), this.scale(u, 2n)); break;
            case 'root': r = this.div(this.mul(du, this.atomRF(a)), this.scale(u, BigInt(a.index!))); break;
            case 'asin': r = this.div(this.mul(du, this.func('sqrt', this.sub(this.one(), this.mul(u, u)))), this.sub(this.one(), this.mul(u, u))); break;
            case 'acos': r = this.neg(this.div(this.mul(du, this.func('sqrt', this.sub(this.one(), this.mul(u, u)))), this.sub(this.one(), this.mul(u, u)))); break;
            default: throw new TensorError(`Cannot differentiate ${a.fn}.`);
          }
        }
      }
    }
    this.derivCache.set(key, r); return r;
  }
  diffPoly(p: Poly, j: number): RF {
    // ∂p/∂x_j = Σ over terms and generators of (coef · e · g^(e−1) · ∏ others) · ∂g/∂x_j
    let acc = this.zero();
    const byGen = new Map<number, Poly>();
    for (const [k, c] of p) for (const [g, e] of decode(k)) {
      const rest = decode(k).map(([a, b]) => (a === g ? ([a, b - 1] as [number, number]) : ([a, b] as [number, number]))).filter(([, b]) => b > 0);
      const m = encode(rest); let t = byGen.get(g); if (!t) { t = new Map(); byGen.set(g, t); } addTo(t, m, c * BigInt(e));
    }
    for (const [g, t] of byGen) { const dg = this.genDeriv(g, j); if (this.isZero(dg)) continue; acc = this.add(acc, this.mul({ n: t, d: constP(1n) }, dg)); }
    return acc;
  }
  diff(a: RF, j: number): RF {
    if (isZeroP(a.n)) return this.zero();
    const dn = this.diffPoly(a.n, j);
    if (isOneP(a.d)) return dn;
    const dd = this.diffPoly(a.d, j);
    // (n/d)' = (n' d − n d') / d²
    const num = this.sub(this.mul(dn, { n: a.d, d: constP(1n) }), this.mul({ n: a.n, d: constP(1n) }, dd));
    return this.div(num, { n: pMul(a.d, a.d), d: constP(1n) });
  }

  // ---- numerical evaluation ----
  evalPoly(p: Poly, vals: number[]): number {
    let s = 0;
    for (const [k, c] of p) { let t = Number(c); for (const [g, e] of decode(k)) t *= vals[g] ** e; s += t; }
    return s;
  }
  evalRF(a: RF, vals: number[]): number { return this.evalPoly(a.n, vals) / this.evalPoly(a.d, vals); }
  /** Values of every generator at a coordinate point (atoms from the functions themselves, never from the symbolic derivatives). */
  genValues(point: number[], consts: Map<number, number>, fparams: Map<string, number[]>): number[] {
    const v: number[] = new Array(this.gens.length).fill(0);
    for (let i = 0; i < this.gens.length; i++) {
      const g = this.gens[i];
      if (g.kind === 'coord') v[i] = point[g.coord!];
      else if (g.kind === 'const') v[i] = consts.get(i) ?? g.value ?? 1;
      else {
        const a = g.atom!;
        if (a.fn === 'F') v[i] = fNum(fparams.get(a.name!)!, point[a.coord!], a.order!);
        else {
          const u = this.evalRF(a.arg!, v);
          v[i] = a.fn === 'sin' ? Math.sin(u) : a.fn === 'cos' ? Math.cos(u) : a.fn === 'sinh' ? Math.sinh(u) : a.fn === 'cosh' ? Math.cosh(u) : a.fn === 'exp' ? Math.exp(u) : a.fn === 'ln' ? Math.log(u) : a.fn === 'atan' ? Math.atan(u) : a.fn === 'sqrt' ? Math.sqrt(u) : a.fn === 'root' ? (u < 0 && a.index! % 2 ? -Math.pow(-u, 1 / a.index!) : Math.pow(u, 1 / a.index!)) : a.fn === 'asin' ? Math.asin(u) : Math.acos(u);
        }
      }
    }
    return v;
  }
}
function isqrtBig(n: bigint): bigint { if (n < 2n) return n; let x = BigInt(Math.floor(Math.sqrt(Number(n)))); while (x * x > n) x--; while ((x + 1n) * (x + 1n) <= n) x++; return x; }
// A smooth stand-in for an undefined function a(x): a polynomial, so its derivatives are known exactly.
const fNum = (c: number[], x: number, order: number) => { let s = 0; for (let k = order; k < c.length; k++) { let f = 1; for (let m = 0; m < order; m++) f *= k - m; s += c[k] * f * x ** (k - order); } return s; };
const fParams = (name: string): number[] => { let h = 7; for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) % 1000; return [1.1 + (h % 7) / 10, 0.35 + (h % 5) / 10, 0.2 + (h % 3) / 10, 0.07 + (h % 4) / 100, 0.01]; };

// ======================= parsing the formulas =======================
type Tok = { k: 'num' | 'id' | 'op' | '(' | ')'; v: string };
function lexFormula(src: string): Tok[] {
  const s = src.replace(/[×·∙]/g, '*').replace(/÷/g, '/').replace(/[−–]/g, '-').replace(/\*\*/g, '^').replace(/²/g, '^2').replace(/³/g, '^3').replace(/√/g, 'sqrt');
  const out: Tok[] = []; let i = 0;
  while (i < s.length) {
    const ch = s[i];
    if (/\s/.test(ch)) { i++; continue; }
    const m = /^(\d+\.?\d*|\.\d+)([eE][-+]?\d+(?![A-Za-zα-ωΑ-Ω(]))?/.exec(s.slice(i));
    if (m) { out.push({ k: 'num', v: m[0] }); i += m[0].length; continue; }
    const id = /^[A-Za-zα-ωΑ-Ω][A-Za-z0-9_α-ωΑ-Ω]*/.exec(s.slice(i));
    if (id) { out.push({ k: 'id', v: id[0] }); i += id[0].length; continue; }
    if ('+-*/^'.includes(ch)) { out.push({ k: 'op', v: ch }); i++; continue; }
    if (ch === '(' || ch === '[') { out.push({ k: '(', v: '(' }); i++; continue; }
    if (ch === ')' || ch === ']') { out.push({ k: ')', v: ')' }); i++; continue; }
    throw new TensorError(`"${ch}" can't be used in a formula.`);
  }
  return out;
}
function decQ(v: string): [bigint, bigint] {
  const m = /^(\d*)(?:\.(\d*))?(?:[eE]([-+]?\d+))?$/.exec(v)!; const frac = m[2] ?? '';
  let n = BigInt((m[1] || '0') + frac), d = 10n ** BigInt(frac.length); const e = m[3] ? Number(m[3]) : 0;
  if (e > 0) n *= 10n ** BigInt(e); else if (e < 0) d *= 10n ** BigInt(-e);
  return [n, d];
}

class Parser {
  alg: Alg; coordIdx: Map<string, number>; constIdx: Map<string, number>;
  constructor(alg: Alg, coordIdx: Map<string, number>, constIdx: Map<string, number>) { this.alg = alg; this.coordIdx = coordIdx; this.constIdx = constIdx; }
  parse(src: string): RF {
    const toks = lexFormula(src); if (!toks.length) throw new TensorError('A metric entry is empty. Type 0 for a zero entry.');
    let p = 0;
    const alg = this.alg, peek = () => toks[p], next = () => toks[p++];
    const startsAtom = (t?: Tok) => !!t && (t.k === 'num' || t.k === 'id' || t.k === '(');
    const expr = (): RF => { let a = term(); while (peek()?.k === 'op' && (peek().v === '+' || peek().v === '-')) { const op = next().v; const b = term(); a = op === '+' ? alg.add(a, b) : alg.sub(a, b); } return a; };
    const term = (): RF => {
      let a = unary();
      for (;;) {
        const t = peek();
        if (t?.k === 'op' && (t.v === '*' || t.v === '/')) { next(); const b = unary(); a = t.v === '*' ? alg.mul(a, b) : alg.div(a, b); continue; }
        if (startsAtom(t)) { a = alg.mul(a, power()); continue; }
        return a;
      }
    };
    const unary = (): RF => { const t = peek(); if (t?.k === 'op' && (t.v === '-' || t.v === '+')) { next(); const a = unary(); return t.v === '-' ? alg.neg(a) : a; } return power(); };
    const power = (): RF => {
      const a = atom();
      if (peek()?.k === 'op' && peek().v === '^') { next(); const e = unary(); return this.powerOf(a, e); }
      return a;
    };
    const atom = (): RF => {
      const t = next(); if (!t) throw new TensorError('The formula ends too soon.');
      if (t.k === 'num') { const [n, d] = decQ(t.v); return alg.mk(constP(n), constP(d)); }
      if (t.k === '(') { const e = expr(); if (next()?.k !== ')') throw new TensorError('A bracket is not closed.'); return e; }
      if (t.k === 'id') {
        const name = normName(t.v), nxt = peek();
        if (FUNCS1.includes(t.v) && nxt?.k === '(') {
          next(); const a = expr(); if (next()?.k !== ')') throw new TensorError('A bracket is not closed.');
          return alg.func(t.v, a);
        }
        if (FUNCS1.includes(t.v)) {
          // sin^2(x) means sin(x)^2
          if (nxt?.k === 'op' && nxt.v === '^') { next(); const e = atom(); if (peek()?.k !== '(') throw new TensorError(`${t.v} needs brackets, like ${t.v}(x).`); next(); const a = expr(); if (next()?.k !== ')') throw new TensorError('A bracket is not closed.'); return this.powerOf(alg.func(t.v, a), e); }
          throw new TensorError(`${t.v} needs brackets, like ${t.v}(x).`);
        }
        if (nxt?.k === '(' && !this.coordIdx.has(name) && !this.constIdx.has(name)) {
          // a(t): an undefined function of one coordinate
          const save = p; next();
          const arg = peek(), close = toks[p + 1];
          if (arg?.k === 'id' && this.coordIdx.has(normName(arg.v)) && close?.k === ')') { p += 2; return alg.userFunc(name, this.coordIdx.get(normName(arg.v))!); }
          p = save;
          throw new TensorError(`"${t.v}(...)" is not a known function. Write a function of one coordinate such as ${t.v}(t), or put a * for a product (for example ${t.v}*(...)).`);
        }
        if (this.coordIdx.has(name)) return alg.gen(this.coordIdx.get(name)!);
        if (name === 'π' || name === 'pi') return alg.gen(this.constIdx.get('π')!);
        let ci = this.constIdx.get(name);
        if (ci === undefined) { ci = alg.addGen({ kind: 'const', name }); this.constIdx.set(name, ci); }
        return alg.gen(ci);
      }
      if (t.k === ')') throw new TensorError('There is a ")" without a matching "(".');
      throw new TensorError(`Unexpected "${t.v}".`);
    };
    const r = expr();
    if (p < toks.length) throw new TensorError(`Unexpected "${toks[p].v}".`);
    return r;
  }
  private powerOf(a: RF, e: RF): RF {
    const cv = this.alg.constValue(e);
    if (!cv) throw new TensorError('Powers must be fixed numbers such as 2, -1 or 1/2 (not a variable).');
    const [n, d] = cv;
    if (d === 1n) { if (n > 60n || n < -60n) throw new TensorError('That power is too large.'); return this.alg.pow(a, Number(n)); }
    if (d === 2n) { const s = this.alg.func('sqrt', a); return this.alg.pow(s, Number(n)); }
    if (d <= 12n && n >= -60n && n <= 60n) { const s = this.alg.root(a, Number(d)); return this.alg.pow(s, Number(n)); }
    throw new TensorError('Powers must be whole numbers or simple fractions such as r^(1/2), r^(2/3) or M^(-1/3) (denominator up to 12).');
  }
}

// ======================= printing =======================
type Style = 'latex' | 'py';
class Printer {
  alg: Alg; hints: Poly[];
  constructor(alg: Alg, hints: Poly[]) { this.alg = alg; this.hints = hints; }
  // Display order inside a product: constants, then coordinates, then functions.
  private order(i: number): number { const g = this.alg.gens[i]; return g.kind === 'const' ? i : g.kind === 'coord' ? 1000 + i : 2000 + i; }
  private isSimpleArg(a: RF) { return isOneP(a.d) && a.n.size === 1 && (() => { const [[k, c]] = [...a.n]; const d = decode(k); return c === 1n && d.length === 1 && d[0][1] === 1; })(); }
  private genText(i: number, st: Style): string {
    const g = this.alg.gens[i];
    if (g.kind !== 'atom') return st === 'latex' ? nameLatex(g.name) : namePy(g.name);
    const a = g.atom!;
    if (a.fn === 'F') {
      const cn = this.alg.gens[a.coord!].name;
      if (st === 'latex' && (cn === 't' || cn === 'τ') && a.order! <= 2 && ![...this.alg.gens].some((x) => x.kind === 'const' && x.name === a.name)) return a.order === 0 ? nameLatex(a.name!) : `${a.order === 1 ? '\\dot' : '\\ddot'}{${nameLatex(a.name!)}}`;
      if (st === 'latex') return `${nameLatex(a.name!)}${"'".repeat(a.order!)}\\left(${nameLatex(cn)}\\right)`;
      const base = `${namePy(a.name!)}(${namePy(cn)})`;
      return a.order ? `Derivative(${base}, ${a.order === 1 ? namePy(cn) : `(${namePy(cn)}, ${a.order})`})` : base;
    }
    const arg = a.arg!, u = this.rf(arg, st);
    if (st === 'py') return a.fn === 'root' ? `root(${u}, ${a.index})` : `${a.fn === 'ln' ? 'log' : a.fn}(${u})`;
    const simple = this.isSimpleArg(arg);
    switch (a.fn) {
      case 'sqrt': return `\\sqrt{${u}}`;
      case 'root': return `\\sqrt[${a.index}]{${u}}`;
      case 'exp': return `e^{${u}}`;
      case 'ln': return simple ? `\\ln ${u}` : `\\ln\\left(${u}\\right)`;
      case 'asin': return `\\arcsin\\left(${u}\\right)`; case 'acos': return `\\arccos\\left(${u}\\right)`; case 'atan': return `\\arctan\\left(${u}\\right)`;
      default: return simple ? `\\${a.fn}\\,${u}` : `\\${a.fn}\\left(${u}\\right)`;
    }
  }
  /** One factor g^e. */
  private factorText(g: number, e: number, st: Style): string {
    const gn = this.alg.gens[g], t = this.genText(g, st);
    if (st === 'py') return e === 1 ? t : `${t}**${e}`;
    if (e === 1) return t;
    if (gn.kind === 'atom') {
      const a = gn.atom!;
      if (a.fn === 'F' && /^\\(dot|ddot)/.test(t) || (a.fn === 'F' && a.order === 0 && !t.includes('('))) return `${t}^{${e}}`;
      if (a.fn === 'exp') return `e^{${e === 1 ? '' : `${e}\\left(${this.rf(a.arg!, 'latex')}\\right)`}}`;
      if (['sin', 'cos', 'tan', 'sinh', 'cosh'].includes(a.fn)) { const m = /^(\\[a-z]+)(.*)$/s.exec(t); if (m && this.isSimpleArg(a.arg!)) return `${m[1]}^{${e}}${m[2]}`; }
      return `\\left(${t}\\right)^{${e}}`;
    }
    return `${t}^{${e}}`;
  }
  private monoText(k: string, st: Style): string {
    const parts = decode(k).slice().sort((x, y) => this.order(x[0]) - this.order(y[0])).map(([g, e]) => this.factorText(g, e, st));
    return st === 'py' ? parts.join('*') : parts.join('');
  }
  private sortedTerms(p: Poly): [string, bigint][] {
    const gs = this.alg.gens;
    const key = (k: string) => { const d = new Map(decode(k)); const pick = (kind: string) => gs.map((g, i) => [g, i] as const).filter(([g]) => g.kind === kind).map(([, i]) => d.get(i) ?? 0); return [...pick('coord'), ...pick('atom'), ...pick('const')]; };
    return [...p].sort((a, b) => { const x = key(a[0]), y = key(b[0]); for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return y[i] - x[i]; return 0; });
  }
  private lead(p: Poly): bigint { return p.size ? this.sortedTerms(p)[0][1] : 1n; }
  /** A polynomial as a sum. */
  poly(p: Poly, st: Style): string {
    if (isZeroP(p)) return '0';
    return this.sortedTerms(p).map(([k, c], i) => {
      const neg = c < 0n, ac = neg ? -c : c;
      const m = k === '' ? '' : this.monoText(k, st);
      const body = k === '' ? `${ac}` : ac === 1n ? m : st === 'py' ? `${ac}*${m}` : `${ac}${m}`;
      return (i === 0 ? (neg ? '-' : '') : neg ? ' - ' : ' + ') + body;
    }).join('');
  }
  /** A polynomial as a product: content, monomial, known factors, the rest. */
  private product(p: Poly, st: Style): { text: string; neg: boolean; sum: boolean; solo?: boolean } {
    if (isZeroP(p)) return { text: '0', neg: false, sum: false };
    const cont = contentP(p);
    let rest: Poly = pScale(p, 1n), mono: [number, number][] | null = null;
    for (const k of rest.keys()) { const d = decode(k); mono = mono === null ? d.slice() : mono.map(([g, e]) => { const f = d.find((t) => t[0] === g); return [g, f ? Math.min(e, f[1]) : 0] as [number, number]; }).filter(([, e]) => e > 0); }
    const mk = encode(mono ?? []);
    if (mk !== '') rest = new Map([...rest].map(([k, c]) => [monoDiv(k, mk)!, c]));
    if (cont !== 1n) rest = new Map([...rest].map(([k, c]) => [k, c / cont]));
    let neg = false;
    const flip = () => { if (this.lead(rest) < 0n) { rest = pNeg(rest); neg = !neg; } };
    flip();
    const factors: { f: Poly; e: number }[] = [];
    if (rest.size > 1) for (const h of this.hints) {
      const hh = this.lead(h) < 0n ? pNeg(h) : h;
      let e = 0;
      for (;;) {
        if (rest.size <= 1) break;
        let q = exactDiv(rest, hh), sgn = false;
        if (!q) { q = exactDiv(rest, pNeg(hh)); sgn = true; }
        if (!q) break;
        rest = q; e++; if (sgn) neg = !neg; flip();
      }
      if (e) factors.push({ f: hh, e });
    }
    const parts: { t: string; sum: boolean }[] = [];
    if (cont !== 1n) parts.push({ t: `${cont}`, sum: false });
    if (mk !== '') parts.push({ t: this.monoText(mk, st), sum: false });
    for (const { f, e } of factors) parts.push({ t: this.poly(f, st), sum: e === 1 && true });
    const restIsOne = rest.size === 1 && rest.get('') === 1n;
    if (!restIsOne) parts.push({ t: this.poly(rest, st), sum: rest.size > 1 });
    if (!parts.length) return { text: '1', neg, sum: false };
    const fe = new Map(factors.map((x) => [this.poly(x.f, st), x.e]));
    if (parts.length === 1) { const only = parts[0]; const e = fe.get(only.t) ?? 1; if (e === 1) return { text: only.t, neg, sum: only.sum, solo: only.sum }; }
    const wrapped = parts.map((x) => { const e = fe.get(x.t) ?? 1; const body = x.sum ? (st === 'latex' ? `\\left(${x.t}\\right)` : `(${x.t})`) : x.t; return e > 1 ? (st === 'latex' ? `${body}^{${e}}` : `${body}**${e}`) : body; });
    const text = st === 'latex' ? wrapped.join('').replace(/^(\d+)(\d)/, '$1$2') : wrapped.join('*');
    return { text, neg, sum: false };
  }
  /** Text of a fraction, plus whether it must be put in brackets when multiplied by something. */
  info(a: RF, st: Style): { text: string; sign: string; paren: boolean } {
    if (isZeroP(a.n)) return { text: '0', sign: '', paren: false };
    const n = this.product(a.n, st), d = this.product(a.d, st);
    const sign = n.neg !== d.neg ? '-' : '';
    if (isOneP(a.d)) { if (n.solo) return { text: this.poly(a.n, st), sign: '', paren: true }; return { text: n.text, sign, paren: n.sum }; }
    if (st === 'latex') return { text: `\\frac{${n.text}}{${d.text}}`, sign, paren: false };
    const nt = n.sum ? `(${n.text})` : n.text, dt = d.sum || /[*+\-]/.test(d.text) ? `(${d.text})` : d.text;
    return { text: `${nt}/${dt}`, sign, paren: false };
  }
  rf(a: RF, st: Style): string { const i = this.info(a, st); return i.sign + i.text; }
  /** Coefficient times a symbolic tail, brackets where needed (for the geodesic equations). */
  coefficientTimes(a: RF, tail: string, st: Style): string {
    const i = this.info(a, st);
    if (i.text === '1') return `${i.sign}${tail}`;
    return `${i.sign}${i.paren ? (st === 'latex' ? `\\left(${i.text}\\right)` : `(${i.text})`) : i.text}${st === 'latex' ? '\\,' : '*'}${tail}`;
  }
}
const leadCoefFor = (p: Poly) => (p.size ? leadCoef(p) : 1n);

// ======================= the computation =======================
export type TensorInput = { coords: string; metric: string; full: boolean };

function splitList(s: string): string[] { return s.split(/[,;\n]+/).map((t) => t.trim()).filter(Boolean); }
export const funcParams = fParams;
export function parseCoords(text: string): string[] {
  const c = text.split(/[\s,;]+/).map((t) => t.trim()).filter(Boolean).map(normName);
  if (c.length < 2 || c.length > 4) throw new TensorError(c.length < 2 ? 'Give 2 to 4 coordinates, for example t, r, θ, φ.' : 'Up to 4 coordinates are supported.');
  for (const n of c) { if (!/^[A-Za-zα-ωΑ-Ω][A-Za-z0-9_α-ωΑ-Ω]*$/.test(n)) throw new TensorError(`"${n}" is not a valid coordinate name.`); if (FUNCS1.includes(n)) throw new TensorError(`"${n}" is a function name; pick another coordinate name.`); }
  if (new Set(c).size !== c.length) throw new TensorError('Each coordinate needs its own name.');
  return c;
}
function parseRows(text: string, n: number, full: boolean): string[][] {
  let t = text.trim();
  if (!t) throw new TensorError('Type the metric.');
  if (!full) {
    const e = splitList(t.replace(/^\[|\]$/g, ''));
    if (e.length !== n) throw new TensorError(`A diagonal metric needs ${n} entries (one per coordinate); you gave ${e.length}.`);
    return e.map((x, i) => e.map((_, j) => (i === j ? x : '0')));
  }
  t = t.replace(/\]\s*,?\s*\[/g, '\n').replace(/[[\]]/g, '');
  const rows = t.split(/\n|;/).map((r) => r.trim()).filter(Boolean).map((r) => r.split(',').map((x) => x.trim()));
  if (rows.length !== n) throw new TensorError(`The matrix needs ${n} rows; you gave ${rows.length}. Put one row per line with entries separated by commas.`);
  rows.forEach((r, i) => { if (r.length !== n || r.some((x) => !x)) throw new TensorError(`Row ${i + 1} needs ${n} entries separated by commas.`); });
  return rows;
}

export function computeTensors(input: TensorInput, numeric = true, at?: { point: number[]; consts: Record<string, number> }): TensorOutput {
  const t0 = Date.now();
  const coords = parseCoords(input.coords), n = coords.length;
  const rowsText = parseRows(input.metric, n, input.full);
  const alg = new Alg();
  const coordIdx = new Map<string, number>(), constIdx = new Map<string, number>();
  coords.forEach((c, i) => { alg.addGen({ kind: 'coord', name: c, coord: i }); coordIdx.set(c, i); });
  alg.nCoords = n;
  constIdx.set('π', alg.addGen({ kind: 'const', name: 'π', value: Math.PI }));
  const parser = new Parser(alg, coordIdx, constIdx);
  const g: RF[][] = rowsText.map((r, i) => r.map((s, j) => { try { return parser.parse(s); } catch (e) { throw new TensorError(`Metric entry (${coords[i]}, ${coords[j]}): ${(e as Error).message}`); } }));
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (!alg.isZero(alg.sub(g[i][j], g[j][i]))) throw new TensorError(`The metric must be symmetric, but the entries (${coords[i]}, ${coords[j]}) and (${coords[j]}, ${coords[i]}) differ.`);
  const R = range(n);
  const diagonal = R.every((i) => R.every((j) => i === j || alg.isZero(g[i][j])));
  // inverse
  const ginv = invertMatrix(alg, g, diagonal);
  const dg: RF[][][] = R.map((k) => R.map((i) => R.map((j) => (j < i ? alg.zero() : alg.diff(g[i][j], k)))));
  R.forEach((k) => R.forEach((i) => R.forEach((j) => { if (j < i) dg[k][i][j] = dg[k][j][i]; })));
  // Christoffel of the first kind and then second kind
  const gam1: RF[][][] = R.map((d) => R.map((b) => R.map((c) => alg.scale(alg.sub(alg.add(dg[b][d][c], dg[c][d][b]), dg[d][b][c]), 1n, 2n))));
  const Gam: RF[][][] = R.map((a) => R.map((b) => R.map((c) => { if (c < b) return alg.zero(); let s = alg.zero(); for (const d of R) { if (alg.isZero(ginv[a][d]) || alg.isZero(gam1[d][b][c])) continue; s = alg.add(s, alg.mul(ginv[a][d], gam1[d][b][c])); } return s; })));
  R.forEach((a) => R.forEach((b) => R.forEach((c) => { if (c < b) Gam[a][b][c] = Gam[a][c][b]; })));
  // Riemann R^a_{bcd} for c<d
  const Riem: RF[][][][] = R.map(() => R.map(() => R.map(() => R.map(() => alg.zero()))));
  for (const a of R) for (const b of R) for (const c of R) for (const d of R) {
    if (d <= c) continue;
    let s = alg.sub(alg.diff(Gam[a][d][b], c), alg.diff(Gam[a][c][b], d));
    for (const e of R) {
      if (!alg.isZero(Gam[a][c][e]) && !alg.isZero(Gam[e][d][b])) s = alg.add(s, alg.mul(Gam[a][c][e], Gam[e][d][b]));
      if (!alg.isZero(Gam[a][d][e]) && !alg.isZero(Gam[e][c][b])) s = alg.sub(s, alg.mul(Gam[a][d][e], Gam[e][c][b]));
    }
    Riem[a][b][c][d] = s; Riem[a][b][d][c] = alg.neg(s);
  }
  // Ricci R_{bd} = R^a_{bad}
  const Ric: RF[][] = R.map((b) => R.map((d) => { if (d < b) return alg.zero(); let s = alg.zero(); for (const a of R) s = alg.add(s, Riem[a][b][a][d]); return s; }));
  R.forEach((b) => R.forEach((d) => { if (d < b) Ric[b][d] = Ric[d][b]; }));
  let scalar = alg.zero();
  for (const b of R) for (const d of R) if (!alg.isZero(ginv[b][d]) && !alg.isZero(Ric[b][d])) scalar = alg.add(scalar, alg.mul(ginv[b][d], Ric[b][d]));
  const Ein: RF[][] = R.map((a) => R.map((b) => (b < a ? alg.zero() : alg.sub(Ric[a][b], alg.scale(alg.mul(scalar, g[a][b]), 1n, 2n)))));
  R.forEach((a) => R.forEach((b) => { if (b < a) Ein[a][b] = Ein[b][a]; }));
  // Kretschmann: K = Σ A^{ab}_{cd} A^{cd}_{ab} with A^{ab}_{cd} = g^{bf} R^a_{fcd}
  const A: RF[][][][] = R.map(() => R.map(() => R.map(() => R.map(() => alg.zero()))));
  for (const a of R) for (const b of R) for (const c of R) for (const d of R) {
    if (d <= c) continue; let s = alg.zero();
    for (const f of R) if (!alg.isZero(ginv[b][f]) && !alg.isZero(Riem[a][f][c][d])) s = alg.add(s, alg.mul(ginv[b][f], Riem[a][f][c][d]));
    A[a][b][c][d] = s;
  }
  let K = alg.zero();
  for (const a of R) for (const b of R) { if (b <= a) continue; for (const c of R) for (const d of R) { if (d <= c) continue; if (alg.isZero(A[a][b][c][d]) || alg.isZero(A[c][d][a][b])) continue; K = alg.add(K, alg.mul(A[a][b][c][d], A[c][d][a][b])); } }
  K = alg.scale(K, 4n);

  // ---- printing ----
  const hints: Poly[] = [];
  const addHint = (p: Poly) => { if (p.size < 2) return; let q = normSign(pScale(p, 1n)); const c = contentP(q); if (c > 1n) q = new Map([...q].map(([k, v]) => [k, v / c])); const key = [...q].sort().join(); if (!hints.some((h) => [...h].sort().join() === key)) hints.push(q); };
  g.flat().forEach((e) => { addHint(e.n); addHint(e.d); });
  const pr = new Printer(alg, hints);
  const best = (x: RF): RF => {
    if (!alg.altRules.length || alg.isZero(x)) return x;
    const alt = alg.mk(x.n, x.d, alg.altRules);
    const cnt = (r: RF) => r.n.size + r.d.size;
    return cnt(alt) < cnt(x) ? alt : x;
  };
  const comp = (x: RF): Component => { const y = best(x); return { latex: pr.rf(y, 'latex'), py: pr.rf(y, 'py') }; };
  const metricOut = g.map((r) => r.map(comp)), invOut = ginv.map((r) => r.map(comp));
  const christoffel: TensorOutput['christoffel'] = [];
  for (const a of R) for (const b of R) for (let c = b; c < n; c++) if (!alg.isZero(Gam[a][b][c])) christoffel.push({ a, b, c, v: comp(Gam[a][b][c]) });
  const riemann: TensorOutput['riemann'] = [];
  for (const a of R) for (const b of R) for (const c of R) for (let d = c + 1; d < n; d++) if (!alg.isZero(Riem[a][b][c][d])) riemann.push({ a, b, c, d, v: comp(Riem[a][b][c][d]) });
  const ricci: TensorOutput['ricci'] = [], einstein: TensorOutput['einstein'] = [];
  for (const a of R) for (let b = a; b < n; b++) { if (!alg.isZero(Ric[a][b])) ricci.push({ a, b, v: comp(Ric[a][b]) }); if (!alg.isZero(Ein[a][b])) einstein.push({ a, b, v: comp(Ein[a][b]) }); }
  // geodesic equations: x''^a + Γ^a_bc x'^b x'^c = 0
  const geodesic: Component[] = R.map((a) => {
    const lt: string[] = [], pt: string[] = [];
    for (const b of R) for (let c = b; c < n; c++) {
      if (alg.isZero(Gam[a][b][c])) continue;
      const co = best(alg.scale(Gam[a][b][c], b === c ? 1n : 2n));
      const cx = (x: number) => `\\dot{${nameLatex(coords[x])}}`;
      lt.push(pr.coefficientTimes(co, b === c ? `${cx(b)}^{2}` : `${cx(b)}${cx(c)}`, 'latex'));
      pt.push(pr.coefficientTimes(co, `d${namePy(coords[b])}${b === c ? '**2' : `*d${namePy(coords[c])}`}`, 'py'));
    }
    const l = `\\ddot{${nameLatex(coords[a])}}` + lt.map((x) => (x.startsWith('-') ? ' - ' + x.slice(1) : ' + ' + x)).join('') + ' = 0';
    return { latex: l, py: `-(${pt.join(' + ') || '0'})` };
  });
  const lineElement = lineElementLatex(alg, pr, g, coords, best);
  // notes
  const notes: string[] = [];
  const zeroTensor = (T: RF[][]) => T.every((r) => r.every((x) => alg.isZero(x)));
  const flat = riemann.length === 0;
  if (flat) notes.push('The Riemann tensor is zero: this space is flat (the metric is flat space in unusual coordinates).');
  else if (zeroTensor(Ric)) notes.push('The Ricci tensor is zero: a vacuum solution of Einstein\'s equations without cosmological constant.');
  else {
    // Einstein space: R_ab = (R/n) g_ab
    const lam = alg.scale(scalar, 1n, BigInt(n));
    if (R.every((a) => R.every((b) => alg.isZero(alg.sub(Ric[a][b], alg.mul(lam, g[a][b])))))) notes.push(`The Ricci tensor is proportional to the metric, R_ab = (R/${n}) g_ab, with R/${n} = ${pr.rf(best(lam), 'latex').replace(/\\left|\\right/g, '')}: an Einstein space (for n = 4, a vacuum solution with a cosmological constant).`);
  }
  const constants = [...constIdx.entries()].filter(([k]) => k !== 'π').map(([k]) => k);
  const used = new Set<number>(); const mark = (x: RF) => { for (const p of [x.n, x.d]) for (const k of p.keys()) for (const [gi] of decode(k)) used.add(gi); };
  g.flat().forEach(mark);
  const usedConsts = constants.filter((c) => { const gi = constIdx.get(c)!; return used.has(gi) || [...alg.atoms.values()].some((ai) => { const at = alg.gens[ai].atom!; return at.arg && [at.arg.n, at.arg.d].some((p) => [...p.keys()].some((k) => decode(k).some(([x]) => x === gi))); }); });
  const out: TensorOutput = {
    coords, coordsLatex: coords.map(nameLatex), metric: metricOut, inverse: invOut, lineElement, christoffel, riemann, ricci, scalar: comp(scalar), einstein, kretschmann: comp(K), geodesic, notes,
    check: { ok: true, maxError: 0, point: '', note: 'not run' }, sympy: '', ms: 0, constants: usedConsts, functions: [...alg.funcNames],
  };
  out.sympy = sympyScript(input, coords, rowsText, usedConsts, [...alg.funcNames]);
  if (numeric) out.check = numericCheck(alg, g, Gam, Riem, Ric, scalar, Ein, K, coords, usedConsts.concat(constants.filter((c) => !usedConsts.includes(c))), constIdx);
  if (at) {
    const cv = new Map<number, number>(); for (const [k, v] of Object.entries(at.consts)) { const gi = constIdx.get(normName(k)); if (gi !== undefined) cv.set(gi, v); }
    const fp = new Map<string, number[]>(); for (const f of alg.funcNames) fp.set(f, fParams(f));
    const sv = alg.genValues(at.point, cv, fp), ev = (x: RF) => alg.evalRF(x, sv);
    out.values = { gamma: Gam.map((a) => a.map((b) => b.map(ev))), riemann: Riem.map((a) => a.map((b) => b.map((c) => c.map(ev)))), ricci: Ric.map((r) => r.map(ev)), scalar: ev(scalar), einstein: Ein.map((r) => r.map(ev)), kretschmann: ev(K) };
  }
  out.ms = Date.now() - t0;
  return out;
}
const range = (n: number) => Array.from({ length: n }, (_, i) => i);

function invertMatrix(alg: Alg, g: RF[][], diagonal: boolean): RF[][] {
  const n = g.length;
  if (diagonal) return g.map((r, i) => r.map((_, j) => (i === j ? alg.inv(g[i][i]) : alg.zero())));
  const M = g.map((r, i) => [...r.map((x) => x), ...range(n).map((j) => (i === j ? alg.one() : alg.zero()))]);
  for (let c = 0; c < n; c++) {
    let p = c; while (p < n && alg.isZero(M[p][c])) p++;
    if (p === n) throw new TensorError('The metric is singular (its determinant is 0), so it has no inverse.');
    [M[c], M[p]] = [M[p], M[c]];
    const iv = alg.inv(M[c][c]); M[c] = M[c].map((x) => alg.mul(x, iv));
    for (let r = 0; r < n; r++) if (r !== c && !alg.isZero(M[r][c])) { const f = M[r][c]; M[r] = M[r].map((x, j) => alg.sub(x, alg.mul(f, M[c][j]))); }
  }
  return M.map((r) => r.slice(n));
}

function lineElementLatex(alg: Alg, pr: Printer, g: RF[][], coords: string[], best: (x: RF) => RF): string {
  const n = coords.length, parts: string[] = [];
  for (let i = 0; i < n; i++) for (let j = i; j < n; j++) {
    if (alg.isZero(g[i][j])) continue;
    const e = best(i === j ? g[i][j] : alg.scale(g[i][j], 2n));
    const inf = pr.info(e, 'latex');
    const dx = i === j ? `d${nameLatex(coords[i])}^{2}` : `d${nameLatex(coords[i])}\\,d${nameLatex(coords[j])}`;
    const neg = inf.sign === '-';
    const body = inf.text === '1' ? dx : `${inf.paren ? `\\left(${inf.text}\\right)` : inf.text}\\,${dx}`;
    parts.push((neg ? '-' : '') + body);
  }
  return 'ds^{2} = ' + parts.map((p, i) => (i === 0 ? p : p.startsWith('-') ? ' - ' + p.slice(1) : ' + ' + p)).join('');
}

// ======================= SymPy script =======================
function pyFormula(s: string): string {
  return s.replace(/[×·]/g, '*').replace(/[−–]/g, '-').replace(/\^/g, '**').replace(/²/g, '**2').replace(/³/g, '**3').replace(/√/g, 'sqrt').replace(/[α-ωΑ-Ω]/g, (c) => GREEK_PY[c] ?? c).replace(/\b(arcsin|arccos|arctan)\b/g, (m) => 'a' + m.slice(3)).replace(/\bln\b/g, 'log');
}
export function sympyScript(input: TensorInput, coords: string[], rows: string[][], consts: string[], funcs: string[]): string {
  const cs = coords.map(namePy), n = coords.length;
  const lines = ['from sympy import *', '', `${cs.join(', ')} = symbols('${cs.join(' ')}', real=True)`];
  const other = consts.map(namePy).filter((c) => !funcs.includes(c));
  if (other.length) lines.push(`${other.join(', ')} = symbols('${other.join(' ')}', positive=True)`);
  for (const f of funcs) lines.push(`${namePy(f)} = Function('${namePy(f)}')`);
  lines.push(`x = [${cs.join(', ')}]`, `g = Matrix([`);
  rows.forEach((r) => lines.push(`    [${r.map((e) => pyFormula(e)).join(', ')}],`));
  lines.push(']))'.slice(0, 2), '');
  lines[lines.length - 2] = '])';
  lines.push('ginv = simplify(g.inv())', `n = ${n}`,
    'Gam = [[[simplify(sum(ginv[a, d] * (diff(g[d, b], x[c]) + diff(g[d, c], x[b]) - diff(g[b, c], x[d])) for d in range(n)) / 2) for c in range(n)] for b in range(n)] for a in range(n)]',
    'Riem = lambda a, b, c, d: simplify(diff(Gam[a][d][b], x[c]) - diff(Gam[a][c][b], x[d]) + sum(Gam[a][c][e] * Gam[e][d][b] - Gam[a][d][e] * Gam[e][c][b] for e in range(n)))',
    'Ric = Matrix(n, n, lambda b, d: simplify(sum(Riem(a, b, a, d) for a in range(n))))',
    'Rs = simplify(sum(ginv[b, d] * Ric[b, d] for b in range(n) for d in range(n)))',
    'G = simplify(Ric - Rs * g / 2)',
    'print(Gam); print(Ric); print(Rs); print(G)');
  return lines.join('\n');
}

// ======================= numerical check =======================
function numericCheck(alg: Alg, g: RF[][], Gam: RF[][][], Riem: RF[][][][], Ric: RF[][], scalar: RF, Ein: RF[][], K: RF, coords: string[], consts: string[], constIdx: Map<string, number>): NumericCheck {
  const n = coords.length, R = range(n), nG = alg.gens.length;
  let seed = 12345; const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
  const fp = new Map<string, number[]>(); for (const f of alg.funcNames) fp.set(f, fParams(f));
  let best: NumericCheck | null = null, good = 0;
  for (let attempt = 0; attempt < 12; attempt++) {
    const point = R.map(() => 0.6 + 1.6 * rnd());
    const cvals = new Map<number, number>(); for (const c of consts) cvals.set(constIdx.get(c)!, 0.4 + 0.5 * rnd());
    const gv = (x: number[]) => { const v = alg.genValues(x, cvals, fp); return g.map((r) => r.map((e) => alg.evalRF(e, v))); };
    const h = 2e-3;
    const dfun = (f: (x: number[]) => number[][], k: number) => (x: number[]) => { const at = (s: number) => { const y = x.slice(); y[k] += s * h; return f(y); }; const a = at(-2), b = at(-1), c = at(1), d = at(2); return a.map((r, i) => r.map((_, j) => (-d[i][j] + 8 * c[i][j] - 8 * b[i][j] + a[i][j]) / (12 * h))); };
    try {
      const g0 = gv(point);
      const dgn = R.map((k) => dfun(gv, k)(point));
      const ddg = R.map((k) => R.map((l) => dfun(dfun(gv, l), k)(point)));
      if ([g0, ...dgn, ...ddg.flat()].some((m) => m.some((r) => r.some((x) => !Number.isFinite(x))))) continue;
      const gi = inv(g0); if (!gi) continue;
      const cond = Math.max(...g0.flat().map(Math.abs)) * Math.max(...gi.flat().map(Math.abs));
      if (cond > 1e6) continue;
      // numeric Γ, ∂Γ
      const G1 = R.map((d) => R.map((b) => R.map((c) => 0.5 * (dgn[b][d][c] + dgn[c][d][b] - dgn[d][b][c]))));
      const Gm = R.map((a) => R.map((b) => R.map((c) => R.reduce((s, d) => s + gi[a][d] * G1[d][b][c], 0))));
      const dgi = R.map((c) => R.map((a) => R.map((e) => -R.reduce((s, p) => s + R.reduce((t, q) => t + gi[a][p] * dgn[c][p][q] * gi[q][e], 0), 0))));
      const dG1 = R.map((c) => R.map((d) => R.map((b) => R.map((cc) => 0.5 * (ddg[c][b][d][cc] + ddg[c][cc][d][b] - ddg[c][d][b][cc])))));
      const dGam = R.map((c) => R.map((a) => R.map((b) => R.map((cc) => R.reduce((s, d) => s + dgi[c][a][d] * G1[d][b][cc] + gi[a][d] * dG1[c][d][b][cc], 0)))));
      const Rm = R.map((a) => R.map((b) => R.map((c) => R.map((d) => dGam[c][a][d][b] - dGam[d][a][c][b] + R.reduce((s, e) => s + Gm[a][c][e] * Gm[e][d][b] - Gm[a][d][e] * Gm[e][c][b], 0)))));
      const Rc = R.map((b) => R.map((d) => R.reduce((s, a) => s + Rm[a][b][a][d], 0)));
      const Rs = R.reduce((s, b) => s + R.reduce((t, d) => t + gi[b][d] * Rc[b][d], 0), 0);
      const En = R.map((a) => R.map((b) => Rc[a][b] - 0.5 * Rs * g0[a][b]));
      let Kn = 0; for (const a of R) for (const b of R) for (const c of R) for (const d of R) { let up = 0; for (const f of R) for (const p of R) for (const q of R) up += gi[b][f] * gi[c][p] * gi[d][q] * Rm[a][f][p][q]; let dn = 0; for (const e of R) dn += g0[a][e] * Rm[e][b][c][d]; Kn += dn * up; }
      const sv = alg.genValues(point, cvals, fp);
      const ev = (x: RF) => alg.evalRF(x, sv);
      const rscale = Math.max(1e-6, ...R.flatMap((a) => R.flatMap((b) => R.flatMap((c) => R.map((d) => Math.abs(Rm[a][b][c][d]))))));
      const cmp = (sym: number[], num: number[], ref = rscale) => { const scale = Math.max(1e-6, 1e-3 * ref, ...num.map(Math.abs), ...sym.map(Math.abs)); return Math.max(0, ...sym.map((s, i) => Math.abs(s - num[i]) / scale)); };
      const errs = [
        cmp(R.flatMap((a) => R.flatMap((b) => R.map((c) => ev(Gam[a][b][c])))), R.flatMap((a) => R.flatMap((b) => R.map((c) => Gm[a][b][c])))),
        cmp(R.flatMap((a) => R.flatMap((b) => R.flatMap((c) => R.map((d) => ev(Riem[a][b][c][d]))))), R.flatMap((a) => R.flatMap((b) => R.flatMap((c) => R.map((d) => Rm[a][b][c][d]))))),
        cmp(R.flatMap((a) => R.map((b) => ev(Ric[a][b]))), R.flatMap((a) => R.map((b) => Rc[a][b]))),
        cmp([ev(scalar)], [Rs]), cmp(R.flatMap((a) => R.map((b) => ev(Ein[a][b]))), R.flatMap((a) => R.map((b) => En[a][b]))), cmp([ev(K)], [Kn], rscale * rscale),
      ];
      if (errs.some((e) => !Number.isFinite(e))) continue;
      const maxError = Math.max(...errs);
      const pt = coords.map((c, i) => `${c} = ${+point[i].toFixed(3)}`).concat(consts.map((c) => `${c} = ${+(cvals.get(constIdx.get(c)!) ?? 1).toFixed(3)}`)).join(', ');
      const res: NumericCheck = { ok: maxError < 1e-4, maxError, point: pt };
      good++;
      if (!best || maxError < best.maxError) best = res;
      if (best.maxError < 1e-6 || good >= 4) break;
    } catch { /* try another point */ }
  }
  void nG;
  return best ?? { ok: false, maxError: NaN, point: '', note: 'No point where the metric is finite and well-behaved could be found for the numerical check.' };
}
function inv(A: number[][]): number[][] | null {
  const n = A.length, M = A.map((r, i) => [...r, ...range(n).map((j) => (i === j ? 1 : 0))]);
  for (let c = 0; c < n; c++) {
    let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    if (Math.abs(M[p][c]) < 1e-12) return null;
    [M[c], M[p]] = [M[p], M[c]]; const d = M[c][c]; M[c] = M[c].map((x) => x / d);
    for (let r = 0; r < n; r++) if (r !== c) { const f = M[r][c]; M[r] = M[r].map((x, j) => x - f * M[c][j]); }
  }
  return M.map((r) => r.slice(n));
}

// ======================= presets =======================
export type TensorPreset = { id: string; name: string; coords: string; metric: string; full: boolean; blurb: string; ref?: string };
export const TENSOR_PRESETS: TensorPreset[] = [
  { id: 'schwarzschild', name: 'Schwarzschild (black hole)', coords: 't, r, θ, φ', metric: '-(1-2M/r), 1/(1-2M/r), r^2, r^2 sin(θ)^2', full: false, blurb: 'A non-rotating black hole of mass M in units G = c = 1. It is a vacuum solution: the Ricci tensor is zero. The Kretschmann scalar is 48M²/r⁶.', ref: 'Kretschmann scalar 48M²/r⁶ and Ricci = 0' },
  { id: 'sphere', name: '2-sphere of radius a', coords: 'θ, φ', metric: 'a^2, a^2 sin(θ)^2', full: false, blurb: 'The surface of a sphere. The curvature is constant: Ricci scalar R = 2/a².', ref: 'R = 2/a²' },
  { id: 'polar', name: 'Polar plane (flat)', coords: 'r, θ', metric: '1, r^2', full: false, blurb: 'The flat plane in polar coordinates: every curvature component is zero.' },
  { id: 'flrw', name: 'FLRW, flat, scale factor a(t)', coords: 't, x, y, z', metric: '-1, a(t)^2, a(t)^2, a(t)^2', full: false, blurb: 'A flat expanding universe. Write a(t) for any unknown function of one coordinate. The Ricci scalar is 6(a″/a + a′²/a²).', ref: 'R = 6(a″a + a′²)/a²' },
  { id: 'rn', name: 'Reissner-Nordström (charged black hole)', coords: 't, r, θ, φ', metric: '-(1-2M/r+Q^2/r^2), 1/(1-2M/r+Q^2/r^2), r^2, r^2 sin(θ)^2', full: false, blurb: 'A charged, non-rotating black hole. The Ricci scalar is zero (the electromagnetic field is traceless) but the Ricci tensor is not.' },
  { id: 'regular', name: 'Regular black hole with M^(2/3) (fractional powers)', coords: 't, r, θ, φ', metric: '-(1-2*M/r*exp(-a*M^(2/3)/r^2)), 1/(1-2*M/r*exp(-a*M^(2/3)/r^2)), r^2, r^2 sin(θ)^2', full: false, blurb: 'A black hole whose lapse has an exponential core, f = 1 − (2M/r) e^(−aM^(2/3)/r²). It shows that fractional powers such as M^(2/3) and r^(1/3) work: they are kept as exact cube roots with correct derivatives. The Ricci scalar is R = 4aM^(5/3)(2aM^(2/3) − r²)e^(−aM^(2/3)/r²)/r⁷.', ref: 'R = 4aM^(5/3)(2aM^(2/3) − r²)e^(−aM^(2/3)/r²)/r⁷' },
  { id: 'desitter', name: 'de Sitter static patch', coords: 't, r, θ, φ', metric: '-(1-r^2/L^2), 1/(1-r^2/L^2), r^2, r^2 sin(θ)^2', full: false, blurb: 'A universe with a positive cosmological constant. It is an Einstein space with Ricci scalar R = 12/L².', ref: 'R = 12/L²' },
];
