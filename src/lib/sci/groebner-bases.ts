// Gröbner bases: polynomial rings over Q (exact BigInt fractions) or Z/p, monomial orders lex, grlex, grevlex and elimination,
// Buchberger with the product and chain criteria, reduced bases, normal forms, ideal and radical membership, dimension, degree
// and Hilbert polynomial, elimination (implicitisation), intersection, quotient, and numeric solving of zero-dimensional systems.
// Plain TypeScript, no DOM, no dependency. Checked against sympy.groebner in tests/research2/groebner-bases.mjs.

export class GbError extends Error {}

// ---------- fields ----------
export interface Field<T> {
  name: string; zero: T; one: T;
  add(a: T, b: T): T; sub(a: T, b: T): T; mul(a: T, b: T): T; inv(a: T): T; neg(a: T): T;
  isZero(a: T): boolean; eq(a: T, b: T): boolean; fromInt(n: bigint): T;
  str(a: T): string; num(a: T): number;
}
const babs = (a: bigint) => (a < 0n ? -a : a);
const gcd = (a: bigint, b: bigint): bigint => { a = babs(a); b = babs(b); while (b) [a, b] = [b, a % b]; return a; };
export type Fr = readonly [bigint, bigint]; // numerator, denominator > 0
const mkFr = (n: bigint, d: bigint): Fr => { if (d < 0n) { n = -n; d = -d; } const g = gcd(n, d); return g > 1n ? [n / g, d / g] : [n, d]; };
export const QField: Field<Fr> = {
  name: 'Q', zero: [0n, 1n], one: [1n, 1n],
  add: (a, b) => (a[1] === b[1] ? mkFr(a[0] + b[0], a[1]) : mkFr(a[0] * b[1] + b[0] * a[1], a[1] * b[1])),
  sub: (a, b) => (a[1] === b[1] ? mkFr(a[0] - b[0], a[1]) : mkFr(a[0] * b[1] - b[0] * a[1], a[1] * b[1])),
  mul: (a, b) => mkFr(a[0] * b[0], a[1] * b[1]),
  inv: (a) => { if (a[0] === 0n) throw new GbError('Division by zero.'); return mkFr(a[1], a[0]); },
  neg: (a) => [-a[0], a[1]], isZero: (a) => a[0] === 0n, eq: (a, b) => a[0] === b[0] && a[1] === b[1], fromInt: (n) => [n, 1n],
  str: (a) => (a[1] === 1n ? a[0].toString() : `${a[0]}/${a[1]}`),
  num: (a) => { const n = a[0], d = a[1]; if (babs(n) < 2n ** 1000n && d < 2n ** 1000n) return Number(n) / Number(d); const sh = BigInt(Math.max(n.toString(2).length, d.toString(2).length) - 900); return Number(n >> sh) / Number(d >> sh); },
};
export function PField(p: number): Field<bigint> {
  const P = BigInt(p), m = (a: bigint) => ((a % P) + P) % P;
  const inv = (a: bigint): bigint => { a = m(a); if (a === 0n) throw new GbError('Division by zero modulo ' + p + '.'); let [r0, r1, s0, s1] = [P, a, 0n, 1n]; while (r1) { const q = r0 / r1; [r0, r1] = [r1, r0 - q * r1]; [s0, s1] = [s1, s0 - q * s1]; } return m(s0); };
  return { name: 'Z/' + p, zero: 0n, one: 1n, add: (a, b) => m(a + b), sub: (a, b) => m(a - b), mul: (a, b) => m(a * b), inv, neg: (a) => m(-a), isZero: (a) => a === 0n, eq: (a, b) => a === b, fromInt: (n) => m(n), str: (a) => a.toString(), num: (a) => Number(a) };
}
export function isPrime(n: number): boolean { if (n < 2 || !Number.isInteger(n)) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; }

// ---------- rings, monomials, polynomials ----------
export type Order = 'lex' | 'grlex' | 'grevlex' | 'elim';
export type Mono = number[];
export type Term<T> = { e: Mono; c: T };
export type Poly<T> = Term<T>[]; // sorted, leading term first, no zero coefficients
export interface Ring<T> { names: string[]; n: number; F: Field<T>; order: Order; elim: number; cmp(a: Mono, b: Mono): number; }

export function makeRing<T>(names: string[], F: Field<T>, order: Order, elim = 0): Ring<T> {
  const n = names.length;
  const lex = (a: Mono, b: Mono, from = 0, to = n) => { for (let i = from; i < to; i++) if (a[i] !== b[i]) return a[i] - b[i]; return 0; };
  const deg = (a: Mono, from = 0, to = n) => { let s = 0; for (let i = from; i < to; i++) s += a[i]; return s; };
  const revlex = (a: Mono, b: Mono, from = 0, to = n) => { for (let i = to - 1; i >= from; i--) if (a[i] !== b[i]) return b[i] - a[i]; return 0; };
  let cmp: (a: Mono, b: Mono) => number;
  if (order === 'lex') cmp = (a, b) => lex(a, b);
  else if (order === 'grlex') cmp = (a, b) => deg(a) - deg(b) || lex(a, b);
  else if (order === 'grevlex') cmp = (a, b) => deg(a) - deg(b) || revlex(a, b);
  else cmp = (a, b) => deg(a, 0, elim) - deg(b, 0, elim) || revlex(a, b, 0, elim) || deg(a, elim, n) - deg(b, elim, n) || revlex(a, b, elim, n);
  return { names, n, F, order, elim, cmp };
}
const mdeg = (e: Mono) => { let s = 0; for (const x of e) s += x; return s; };
const divides = (a: Mono, b: Mono) => { for (let i = 0; i < a.length; i++) if (a[i] > b[i]) return false; return true; };
const mlcm = (a: Mono, b: Mono) => a.map((x, i) => Math.max(x, b[i]));
const msub = (a: Mono, b: Mono) => a.map((x, i) => x - b[i]);
const madd = (a: Mono, b: Mono) => a.map((x, i) => x + b[i]);
const coprime = (a: Mono, b: Mono) => { for (let i = 0; i < a.length; i++) if (a[i] > 0 && b[i] > 0) return false; return true; };
const meq = (a: Mono, b: Mono) => { for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false; return true; };

function padd<T>(R: Ring<T>, p: Poly<T>, q: Poly<T>): Poly<T> {
  const F = R.F, out: Poly<T> = []; let i = 0, j = 0;
  while (i < p.length && j < q.length) {
    const c = R.cmp(p[i].e, q[j].e);
    if (c > 0) out.push(p[i++]); else if (c < 0) out.push(q[j++]);
    else { const s = F.add(p[i].c, q[j].c); if (!F.isZero(s)) out.push({ e: p[i].e, c: s }); i++; j++; }
  }
  while (i < p.length) out.push(p[i++]); while (j < q.length) out.push(q[j++]);
  return out;
}
const pscale = <T,>(R: Ring<T>, p: Poly<T>, e: Mono, c: T): Poly<T> => p.map((t) => ({ e: madd(t.e, e), c: R.F.mul(t.c, c) }));
const pneg = <T,>(R: Ring<T>, p: Poly<T>): Poly<T> => p.map((t) => ({ e: t.e, c: R.F.neg(t.c) }));
export function pmul<T>(R: Ring<T>, p: Poly<T>, q: Poly<T>): Poly<T> { let out: Poly<T> = []; for (const t of q) out = padd(R, out, pscale(R, p, t.e, t.c)); return out; }
export function monic<T>(R: Ring<T>, p: Poly<T>): Poly<T> { if (!p.length) return p; const iv = R.F.inv(p[0].c); return p.map((t) => ({ e: t.e, c: R.F.mul(t.c, iv) })); }
const one = <T,>(R: Ring<T>): Poly<T> => [{ e: new Array(R.n).fill(0), c: R.F.one }];

/** Remainder of f on division by the list G (full reduction of every term). */
export function normalForm<T>(R: Ring<T>, f: Poly<T>, G: Poly<T>[]): Poly<T> {
  const F = R.F; let p = f; const rem: Poly<T>[] = []; const remTerms: Term<T>[] = [];
  void rem;
  let guard = 0;
  while (p.length) {
    const lt = p[0]; let done = false;
    for (const g of G) {
      if (g.length && divides(g[0].e, lt.e)) {
        const c = F.neg(F.mul(lt.c, F.inv(g[0].c)));
        p = padd(R, p, pscale(R, g, msub(lt.e, g[0].e), c)); done = true; break;
      }
    }
    if (!done) { remTerms.push(lt); p = p.slice(1); }
    if (++guard > 5_000_000) throw new GbError('The reduction is taking too long.');
  }
  return remTerms;
}
function spoly<T>(R: Ring<T>, f: Poly<T>, g: Poly<T>): Poly<T> {
  const L = mlcm(f[0].e, g[0].e), F = R.F;
  const a = pscale(R, f, msub(L, f[0].e), F.inv(f[0].c)), b = pscale(R, g, msub(L, g[0].e), F.inv(g[0].c));
  return padd(R, a, pneg(R, b));
}

// ---------- printing ----------
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const sup = (k: number) => String(k).split('').map((c) => SUP[+c]).join('');
export function polyToString<T>(R: Ring<T>, p: Poly<T>, style: 'text' | 'pretty' | 'python' = 'pretty'): string {
  if (!p.length) return '0';
  const F = R.F; let s = '';
  p.forEach((t, idx) => {
    const isOne = t.e.every((x) => x === 0);
    let c = F.str(t.c); const neg = c.startsWith('-'); if (neg) c = c.slice(1);
    const parts: string[] = [];
    t.e.forEach((x, i) => { if (x > 0) parts.push(x === 1 ? R.names[i] : style === 'pretty' ? R.names[i] + sup(x) : style === 'python' ? `${R.names[i]}**${x}` : `${R.names[i]}^${x}`); });
    const mono = parts.join(style === 'pretty' ? '' : '*');
    const coefIsOne = c === '1';
    let body = isOne ? c : coefIsOne ? mono : c + (style === 'pretty' && !c.includes('/') ? '' : '*') + mono;
    if (style === 'pretty' && !isOne && !coefIsOne && c.includes('/')) body = `(${c})` + mono;
    s += (idx === 0 ? (neg ? '-' : '') : neg ? ' - ' : ' + ') + body;
  });
  return s;
}

// ---------- parsing ----------
type Tok = { k: 'num' | 'var' | 'op' | 'lp' | 'rp'; v: string };
export function parsePolys<T>(R: Ring<T>, text: string): Poly<T>[] {
  const lines = text.split(/[\n;,](?![^(]*\))/).map((s) => s.trim()).filter(Boolean);
  return lines.map((l) => parsePoly(R, l));
}
export function parsePoly<T>(R: Ring<T>, src: string): Poly<T> {
  const F = R.F, s = src.replace(/−/g, '-').replace(/×|·/g, '*').replace(/\*\*/g, '^');
  const sorted = R.names.map((n, i) => [n, i] as const).sort((a, b) => b[0].length - a[0].length);
  const toks: Tok[] = []; let i = 0;
  while (i < s.length) {
    const ch = s[i];
    if (/\s/.test(ch)) { i++; continue; }
    if (/[0-9]/.test(ch)) { let j = i; while (j < s.length && /[0-9]/.test(s[j])) j++; toks.push({ k: 'num', v: s.slice(i, j) }); i = j; continue; }
    const hit = sorted.find(([n]) => s.startsWith(n, i));
    if (hit) { toks.push({ k: 'var', v: String(hit[1]) }); i += hit[0].length; continue; }
    if ('+-*/^'.includes(ch)) { toks.push({ k: 'op', v: ch }); i++; continue; }
    if (ch === '(') { toks.push({ k: 'lp', v: ch }); i++; continue; }
    if (ch === ')') { toks.push({ k: 'rp', v: ch }); i++; continue; }
    throw new GbError(`I do not understand "${ch}" in "${src}". Use the ring's variables (${R.names.join(', ')}), whole numbers, + - * / ^ and brackets.`);
  }
  let pos = 0;
  type M = Map<string, T>; // key: exponents
  const key = (e: Mono) => e.join(',');
  const constant = (c: T): M => new Map(F.isZero(c) ? [] : [[key(new Array(R.n).fill(0)), c]]);
  const addM = (a: M, b: M, sign = 1): M => { const o = new Map(a); for (const [k, v] of b) { const w = sign < 0 ? F.neg(v) : v; const x = o.get(k); const s = x === undefined ? w : F.add(x, w); if (F.isZero(s)) o.delete(k); else o.set(k, s); } return o; };
  const mulM = (a: M, b: M): M => { const o: M = new Map(); for (const [ka, va] of a) for (const [kb, vb] of b) { const e = ka.split(',').map((x, i) => +x + +kb.split(',')[i]).join(','); const v = F.mul(va, vb); const x = o.get(e); const s = x === undefined ? v : F.add(x, v); if (F.isZero(s)) o.delete(e); else o.set(e, s); } return o; };
  const peek = () => toks[pos];
  const expr = (): M => {
    let neg = false; while (peek()?.k === 'op' && (peek().v === '+' || peek().v === '-')) { if (peek().v === '-') neg = !neg; pos++; }
    let v = term(); if (neg) v = addM(new Map(), v, -1);
    while (peek()?.k === 'op' && (peek().v === '+' || peek().v === '-')) { const sgn = peek().v === '-' ? -1 : 1; pos++; v = addM(v, term(), sgn); }
    return v;
  };
  const term = (): M => {
    let v = power();
    for (;;) {
      const t = peek();
      if (t?.k === 'op' && t.v === '*') { pos++; v = mulM(v, power()); }
      else if (t?.k === 'op' && t.v === '/') {
        pos++; const d = power(); const keys = [...d.keys()];
        if (keys.length !== 1 || !/^[0,]*$/.test(keys[0])) throw new GbError('You can only divide by a number, not by a variable. Multiply both sides to clear fractions.');
        v = mulM(v, constant(F.inv(d.get(keys[0])!)));
      } else if (t && (t.k === 'var' || t.k === 'lp' || t.k === 'num')) v = mulM(v, power());
      else break;
    }
    return v;
  };
  const power = (): M => {
    const b = atom();
    if (peek()?.k === 'op' && peek().v === '^') {
      pos++; let neg = false; if (peek()?.k === 'op' && peek().v === '-') { neg = true; pos++; }
      const t = peek(); if (!t || t.k !== 'num') throw new GbError('A power must be a whole number, like x^3.');
      pos++; let k = parseInt(t.v, 10); if (k > 400) throw new GbError('That power is too large.');
      if (neg) throw new GbError('Negative powers are not polynomials. Multiply through to clear them.');
      let r = constant(F.one); for (let i = 0; i < k; i++) { r = mulM(r, b); if (r.size > 20000) throw new GbError('That expression is too large to expand.'); } return r;
    }
    return b;
  };
  const atom = (): M => {
    const t = toks[pos++]; if (!t) throw new GbError(`"${src}" ends too early.`);
    if (t.k === 'num') return constant(F.fromInt(BigInt(t.v)));
    if (t.k === 'var') { const e = new Array(R.n).fill(0); e[+t.v] = 1; return new Map([[key(e), F.one]]); }
    if (t.k === 'lp') { const v = expr(); if (toks[pos]?.k !== 'rp') throw new GbError(`A bracket is not closed in "${src}".`); pos++; return v; }
    throw new GbError(`Unexpected "${t.v}" in "${src}".`);
  };
  // "lhs = rhs" is lhs - rhs
  const eqIdx = toks.findIndex((t) => t.k === 'op' && t.v === '=');
  void eqIdx;
  const res = expr();
  if (pos < toks.length) throw new GbError(`I could not read "${src}" after "${toks[pos].v}".`);
  const out: Poly<T> = [...res].map(([k, c]) => ({ e: k.split(',').map(Number), c }));
  out.sort((a, b) => R.cmp(b.e, a.e));
  return out;
}
/** parse "lhs = rhs" or just a polynomial (meaning = 0) */
export function parseEquation<T>(R: Ring<T>, line: string): Poly<T> {
  const parts = line.split('=');
  if (parts.length === 1) return parsePoly(R, line);
  if (parts.length !== 2) throw new GbError(`Use one "=" per equation: "${line}".`);
  return padd(R, parsePoly(R, parts[0]), pneg(R, parsePoly(R, parts[1])));
}
export function parseEquations<T>(R: Ring<T>, text: string): Poly<T>[] {
  const lines = text.split(/[\n;]+/).map((s) => s.trim()).filter(Boolean);
  const out: Poly<T>[] = [];
  for (const l of lines) for (const piece of splitTop(l)) { const p = parseEquation(R, piece); if (p.length) out.push(p); }
  return out;
}
function splitTop(l: string): string[] { const out: string[] = []; let depth = 0, cur = ''; for (const ch of l) { if (ch === '(') depth++; if (ch === ')') depth--; if (ch === ',' && depth === 0) { out.push(cur); cur = ''; } else cur += ch; } out.push(cur); return out.map((s) => s.trim()).filter(Boolean); }

// ---------- Buchberger ----------
export type Step = { i: number; j: number; spoly: string; remainder: string; added: boolean };
export type GbStats = { pairs: number; skippedProduct: number; skippedChain: number; zeroReductions: number; added: number };
export type GbOptions = { maxMs?: number; maxSteps?: number; record?: number; shouldStop?: () => boolean };

export function groebner<T>(R: Ring<T>, gens: Poly<T>[], opt: GbOptions = {}): { basis: Poly<T>[]; steps: Step[]; stats: GbStats } {
  const t0 = Date.now(), maxMs = opt.maxMs ?? 20000;
  const G: Poly<T>[] = []; for (const g of gens) if (g.length) G.push(monic(R, g));
  const stats: GbStats = { pairs: 0, skippedProduct: 0, skippedChain: 0, zeroReductions: 0, added: 0 };
  const steps: Step[] = [], record = opt.record ?? 0;
  if (!G.length) return { basis: [], steps, stats };
  let B: [number, number][] = []; const inB = new Set<string>(), pk = (i: number, j: number) => (i < j ? i + ',' + j : j + ',' + i);
  const addPairs = (k: number) => { for (let i = 0; i < k; i++) { B.push([i, k]); inB.add(pk(i, k)); } };
  for (let k = 0; k < G.length; k++) addPairs(k);
  const lcmDeg = (p: [number, number]) => mdeg(mlcm(G[p[0]][0].e, G[p[1]][0].e));
  let n = 0;
  while (B.length) {
    if (++n % 16 === 0 && (Date.now() - t0 > maxMs || opt.shouldStop?.())) throw new GbError('This took too long and was stopped. Try a smaller system, a graded order (grevlex is usually fastest), or work modulo a prime.');
    if (opt.maxSteps && n > opt.maxSteps) throw new GbError('Too many steps.');
    // normal selection strategy: smallest lcm degree, then smallest lcm
    let bi = 0, bd = Infinity;
    for (let q = 0; q < B.length; q++) { const d = lcmDeg(B[q]); if (d < bd) { bd = d; bi = q; } }
    const [i, j] = B[bi]; B.splice(bi, 1); inB.delete(pk(i, j));
    const L = mlcm(G[i][0].e, G[j][0].e);
    if (coprime(G[i][0].e, G[j][0].e)) { stats.skippedProduct++; continue; }
    let chain = false;
    for (let k = 0; k < G.length; k++) if (k !== i && k !== j && divides(G[k][0].e, L) && !inB.has(pk(i, k)) && !inB.has(pk(j, k))) { chain = true; break; }
    if (chain) { stats.skippedChain++; continue; }
    stats.pairs++;
    const sp = spoly(R, G[i], G[j]);
    const r = normalForm(R, sp, G);
    if (steps.length < record) steps.push({ i, j, spoly: polyToString(R, sp), remainder: polyToString(R, r), added: r.length > 0 });
    if (!r.length) { stats.zeroReductions++; continue; }
    G.push(monic(R, r)); stats.added++; addPairs(G.length - 1);
    if (G.length > 4000) throw new GbError('The basis is getting very large. Try a graded order or work modulo a prime.');
  }
  return { basis: reduceBasis(R, G), steps, stats };
}
export function reduceBasis<T>(R: Ring<T>, G: Poly<T>[]): Poly<T>[] {
  // minimal: drop elements whose leading monomial is divisible by another's (keep one of equals)
  let M: Poly<T>[] = [];
  const sorted = G.filter((g) => g.length).map((g) => monic(R, g)).sort((a, b) => R.cmp(a[0].e, b[0].e));
  for (const g of sorted) if (!M.some((h) => divides(h[0].e, g[0].e))) M.push(g);
  // reduce tails
  const out: Poly<T>[] = [];
  for (let i = 0; i < M.length; i++) {
    const others = M.filter((_, k) => k !== i);
    const lead = M[i][0]; const tail = normalForm(R, M[i].slice(1), others);
    out.push(monic(R, [lead, ...tail]));
  }
  out.sort((a, b) => R.cmp(b[0].e, a[0].e));
  return out;
}
export const isOne = <T,>(R: Ring<T>, G: Poly<T>[]) => G.length === 1 && G[0].length === 1 && G[0][0].e.every((x) => x === 0);

// ---------- invariants ----------
export function leadMonos<T>(G: Poly<T>[]): Mono[] { return G.map((g) => g[0].e); }
export function dimensionOf(n: number, leads: Mono[]): number {
  if (leads.some((e) => e.every((x) => x === 0))) return -1; // empty variety
  let best = 0;
  for (let mask = 0; mask < 1 << n; mask++) {
    let ok = true;
    for (const e of leads) { let inside = true; for (let i = 0; i < n; i++) if (e[i] > 0 && !(mask >> i & 1)) { inside = false; break; } if (inside) { ok = false; break; } }
    if (ok) { let c = 0; for (let i = 0; i < n; i++) if (mask >> i & 1) c++; if (c > best) best = c; }
  }
  return best;
}
export function standardMonomials(n: number, leads: Mono[], cap = 200000): { list: Mono[]; finite: boolean; count: number } {
  const list: Mono[] = []; let finite = true, count = 0;
  const maxdeg = 200;
  const rec = (e: Mono, idx: number) => {
    if (count > cap) return;
    if (idx === n) { count++; if (list.length < 2000) list.push(e.slice()); return; }
    for (let k = 0; ; k++) {
      e[idx] = k; if (leads.some((l) => divides(l, e.map((x, i) => (i <= idx ? x : 0))) )) break;
      if (k > maxdeg) { finite = false; break; }
      rec(e, idx + 1);
    }
    e[idx] = 0;
  };
  rec(new Array(n).fill(0), 0);
  return { list, finite: finite && count <= cap, count };
}
/** Hilbert function of R/I: number of standard monomials of degree <= t (graded order needed for I itself; here via leading monomials). */
export function hilbertFunction(n: number, leads: Mono[], tmax: number): number[] {
  const H = new Array(tmax + 1).fill(0);
  const rec = (e: Mono, idx: number, d: number) => {
    if (idx === n) { for (let t = d; t <= tmax; t++) H[t]++; return; }
    for (let k = 0; d + k <= tmax; k++) {
      e[idx] = k; if (leads.some((l) => divides(l, e.map((x, i) => (i <= idx ? x : 0))))) break;
      rec(e, idx + 1, d + k);
    }
    e[idx] = 0;
  };
  rec(new Array(n).fill(0), 0, 0);
  return H;
}
export type HilbertInfo = { dim: number; degree: string; polynomial: string; values: number[]; regularity: number };
export function hilbertPolynomial(n: number, leads: Mono[], dim: number): HilbertInfo | null {
  if (dim < 0) return null;
  const maxLeadDeg = Math.max(0, ...leads.map(mdeg));
  const tmax = maxLeadDeg * 2 + dim + 6 + n;
  if (n > 7 && tmax > 18) return null;
  const H = hilbertFunction(n, leads, Math.min(tmax, n > 5 ? 22 : 40));
  const T = H.length - 1;
  // finite differences: the dim-th difference is constant for large t
  const diffs: number[][] = [H];
  for (let k = 1; k <= dim + 1; k++) diffs.push(diffs[k - 1].slice(1).map((v, i) => v - diffs[k - 1][i]));
  const dd = diffs[dim], last = dd[dd.length - 1];
  let reg = dd.length - 1; while (reg > 0 && dd[reg - 1] === last) reg--;
  if (dd.length < 3 || dd.length - 1 - reg < 2) return null;
  // Newton interpolation through the last dim+1 points, as a polynomial in t (rational coefficients)
  const pts = []; for (let t = T - dim; t <= T; t++) pts.push([t, H[t]] as [number, number]);
  const poly = interpolate(pts);
  return { dim, degree: String(last), polynomial: polyInT(poly), values: H.slice(0, Math.min(H.length, 12)), regularity: reg };
}
function interpolate(pts: [number, number][]): [bigint, bigint][] { // exact Lagrange, coefficients ascending
  const m = pts.length; let res: [bigint, bigint][] = [];
  const addR = (a: [bigint, bigint], b: [bigint, bigint]): [bigint, bigint] => { let n = a[0] * b[1] + b[0] * a[1], d = a[1] * b[1]; if (d < 0n) { n = -n; d = -d; } const g = gcd(n, d) || 1n; return [n / g, d / g]; };
  const mulR = (a: [bigint, bigint], b: [bigint, bigint]): [bigint, bigint] => { let n = a[0] * b[0], d = a[1] * b[1]; if (d < 0n) { n = -n; d = -d; } const g = gcd(n, d) || 1n; return [n / g, d / g]; };
  res = new Array(m).fill(0).map(() => [0n, 1n] as [bigint, bigint]);
  for (let i = 0; i < m; i++) {
    let num: [bigint, bigint][] = [[1n, 1n]], den = 1n;
    for (let j = 0; j < m; j++) if (j !== i) {
      const nn: [bigint, bigint][] = new Array(num.length + 1).fill(0).map(() => [0n, 1n] as [bigint, bigint]);
      num.forEach((c, k) => { nn[k + 1] = addR(nn[k + 1], c); nn[k] = addR(nn[k], mulR(c, [BigInt(-pts[j][0]), 1n])); });
      num = nn; den *= BigInt(pts[i][0] - pts[j][0]);
    }
    for (let k = 0; k < num.length; k++) res[k] = addR(res[k], mulR(num[k], [BigInt(pts[i][1]), den]));
  }
  return res;
}
function polyInT(c: [bigint, bigint][]): string {
  const parts: string[] = [];
  for (let k = c.length - 1; k >= 0; k--) { const [n, d] = c[k]; if (n === 0n) continue; const neg = n < 0n, a = babs(n), cs = d === 1n ? a.toString() : `${a}/${d}`; const mono = k === 0 ? '' : k === 1 ? 't' : 't' + sup(k); const body = k === 0 ? cs : (cs === '1' ? mono : (d === 1n ? cs + mono : `(${cs})${mono}`)); parts.push((parts.length ? (neg ? ' − ' : ' + ') : neg ? '−' : '') + body); }
  return parts.join('') || '0';
}

// ---------- ideal operations ----------
/** a ring with extra variables placed first (for elimination) */
export function ringWithFirst<T>(R: Ring<T>, extra: string[], order: Order = 'elim'): Ring<T> { return makeRing([...extra, ...R.names], R.F, order, extra.length); }
export function liftFirst<T>(R: Ring<T>, S: Ring<T>, p: Poly<T>, k: number): Poly<T> { const q = p.map((t) => ({ e: [...new Array(k).fill(0), ...t.e], c: t.c })); return q.sort((a, b) => S.cmp(b.e, a.e)); }
export function dropFirst<T>(R: Ring<T>, p: Poly<T>, k: number): Poly<T> { return p.map((t) => ({ e: t.e.slice(k), c: t.c })).sort((a, b) => R.cmp(b.e, a.e)); }
export function convertOrder<T>(from: Ring<T>, to: Ring<T>, p: Poly<T>): Poly<T> { return p.map((t) => ({ e: t.e, c: t.c })).sort((a, b) => to.cmp(b.e, a.e)); }

/** Eliminate the first k variables of R (names order). Returns the elimination ideal's basis in the remaining variables. */
export function eliminate<T>(R: Ring<T>, gens: Poly<T>[], k: number, opt: GbOptions = {}): { basis: Poly<T>[]; full: Poly<T>[]; S: Ring<T>; E: Ring<T> } {
  const S = makeRing(R.names, R.F, 'elim', k);
  const res = groebner(S, gens.map((g) => convertOrder(R, S, g)), opt);
  const keep = res.basis.filter((g) => g.every((t) => t.e.slice(0, k).every((x) => x === 0)));
  const E = makeRing(R.names.slice(k), R.F, 'grevlex');
  return { basis: keep.map((g) => dropFirst(E, g, k)), full: res.basis, S, E };
}
/** Is f in the ideal? */
export function member<T>(R: Ring<T>, G: Poly<T>[], f: Poly<T>): boolean { return normalForm(R, f, G).length === 0; }
/** f in the radical of I iff 1 is in <I, 1 - t f>. */
export function inRadical<T>(R: Ring<T>, gens: Poly<T>[], f: Poly<T>, opt: GbOptions = {}): { yes: boolean; power?: number } {
  const S = ringWithFirst(R, ['_t'], 'grevlex'); // t is the first variable
  const gl = gens.map((g) => liftFirst(R, S, g, 1));
  const tf = pmul(S, [{ e: [1, ...new Array(R.n).fill(0)], c: R.F.one }], liftFirst(R, S, f, 1));
  const oneP = [{ e: new Array(R.n + 1).fill(0), c: R.F.one }];
  const res = groebner(S, [...gl, padd(S, oneP, pneg(S, tf))], opt);
  const yes = isOne(S, res.basis);
  if (!yes) return { yes };
  // smallest power m with f^m in I (search up to 12)
  let p = f;
  const G = groebner(R, gens, opt).basis;
  for (let m = 1; m <= 12; m++) { if (member(R, G, p)) return { yes, power: m }; p = pmul(R, p, f); }
  return { yes };
}
export function intersect<T>(R: Ring<T>, I: Poly<T>[], J: Poly<T>[], opt: GbOptions = {}): Poly<T>[] {
  const S = ringWithFirst(R, ['_t']); const tm = [{ e: [1, ...new Array(R.n).fill(0)], c: R.F.one }];
  const oneP = [{ e: new Array(R.n + 1).fill(0), c: R.F.one }];
  const omt = padd(S, oneP, pneg(S, tm));
  const gens = [...I.map((g) => pmul(S, tm, liftFirst(R, S, g, 1))), ...J.map((g) => pmul(S, omt, liftFirst(R, S, g, 1)))];
  const res = groebner(S, gens, opt);
  const E = makeRing(R.names, R.F, R.order, R.elim);
  const keep = res.basis.filter((g) => g.every((t) => t.e[0] === 0)).map((g) => dropFirst(E, g, 1));
  return reduceBasis(E, keep);
}
export function quotient<T>(R: Ring<T>, I: Poly<T>[], f: Poly<T>, opt: GbOptions = {}): Poly<T>[] {
  const cap = intersect(R, I, [f], opt); const out: Poly<T>[] = [];
  for (const g of cap) { // g / f
    const q = divideExact(R, g, f); if (!q) throw new GbError('Internal error in the quotient.'); out.push(q);
  }
  return reduceBasis(R, out);
}
function divideExact<T>(R: Ring<T>, g: Poly<T>, f: Poly<T>): Poly<T> | null {
  let p = g; const q: Term<T>[] = []; const F = R.F;
  while (p.length) {
    if (!divides(f[0].e, p[0].e)) return null;
    const e = msub(p[0].e, f[0].e), c = F.mul(p[0].c, F.inv(f[0].c)); q.push({ e, c });
    p = padd(R, p, pneg(R, pscale(R, f, e, c)));
  }
  return q;
}
/** Parametric curve or surface to implicit equations: x_i = f_i(params). */
export function implicitize<T>(F: Field<T>, params: string[], coords: string[], exprs: string[], opt: GbOptions = {}): { basis: Poly<T>[]; E: Ring<T>; steps: number } {
  const names = [...params, ...coords];
  const R = makeRing(names, F, 'elim', params.length);
  const gens: Poly<T>[] = coords.map((c, i) => padd(R, parsePoly(R, c), pneg(R, parsePoly(R, exprs[i]))));
  const res = groebner(R, gens, opt);
  const k = params.length, E = makeRing(coords, F, 'grevlex');
  const keep = res.basis.filter((g) => g.every((t) => t.e.slice(0, k).every((x) => x === 0))).map((g) => dropFirst(E, g, k));
  return { basis: reduceBasis(E, keep), E, steps: res.stats.pairs };
}

// ---------- numeric solutions ----------
export type Cx = [number, number];
const cadd = (a: Cx, b: Cx): Cx => [a[0] + b[0], a[1] + b[1]], cmul = (a: Cx, b: Cx): Cx => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const csub = (a: Cx, b: Cx): Cx => [a[0] - b[0], a[1] - b[1]], cabs = (a: Cx) => Math.hypot(a[0], a[1]);
function cdiv(a: Cx, b: Cx): Cx { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; }
export function polyRoots(c: Cx[]): Cx[] { // c ascending; Aberth with Newton polish
  let n = c.length - 1; while (n > 0 && cabs(c[n]) < 1e-300) n--;
  if (n <= 0) return [];
  const a = c.slice(0, n + 1).map((z) => cdiv(z, c[n]));
  if (n === 1) return [csub([0, 0], a[0])];
  const ev = (z: Cx): [Cx, Cx] => { let p: Cx = [1, 0], dp: Cx = [0, 0]; for (let k = n - 1; k >= 0; k--) { dp = cadd(cmul(dp, z), p); p = cadd(cmul(p, z), a[k]); } return [p, dp]; };
  let rad = 0; for (let k = 0; k < n; k++) rad = Math.max(rad, Math.pow(cabs(a[k]), 1 / (n - k)));
  rad = rad * 1.2 + 1e-3;
  let z: Cx[] = []; for (let k = 0; k < n; k++) { const th = (2 * Math.PI * k) / n + 0.4; z.push([rad * Math.cos(th), rad * Math.sin(th)]); }
  for (let it = 0; it < 500; it++) {
    let maxd = 0;
    for (let k = 0; k < n; k++) {
      const [p, dp] = ev(z[k]); if (cabs(p) < 1e-300) continue;
      const ratio = cdiv(p, dp); let s: Cx = [0, 0];
      for (let j = 0; j < n; j++) if (j !== k) s = cadd(s, cdiv([1, 0], csub(z[k], z[j])));
      const den = csub([1, 0], cmul(ratio, s)); const w = cdiv(ratio, den);
      z[k] = csub(z[k], w); maxd = Math.max(maxd, cabs(w) / (1 + cabs(z[k])));
    }
    if (maxd < 1e-15) break;
  }
  return z;
}
export type Solution = { values: Cx[]; residual: number };
export type SolveResult = { solutions: Solution[]; vectorDim: number; distinct: number; note: string };

export function solveZeroDim(R: Ring<Fr>, G: Poly<Fr>[]): SolveResult {
  if (R.order !== 'lex') throw new GbError('Solving needs a lex basis.');
  const n = R.n, F = R.F;
  if (isOne(R, G)) return { solutions: [], vectorDim: 0, distinct: 0, note: 'The equations have no common solution (the basis is {1}).' };
  const leads = leadMonos(G);
  const sm = standardMonomials(n, leads); if (!sm.finite) throw new GbError('The system has infinitely many solutions (not zero-dimensional), so there is no finite list to give.');
  const vdim = sm.count;
  const gnum = G.map((g) => g.map((t) => ({ e: t.e, c: F.num(t.c) })));
  const used = (g: { e: Mono }[]) => { let first = n; for (const t of g) for (let i = 0; i < n; i++) if (t.e[i] > 0 && i < first) first = i; return first; };
  const res: Solution[] = [];
  const evalAt = (g: { e: Mono; c: number }[], k: number, vals: Cx[]): Cx[] => { // polynomial in x_k with complex coefficients
    const out: Cx[] = []; for (const t of g) { let c: Cx = [t.c, 0]; for (let i = k + 1; i < n; i++) for (let m = 0; m < t.e[i]; m++) c = cmul(c, vals[i]); const d = t.e[k]; while (out.length <= d) out.push([0, 0]); out[d] = cadd(out[d], c); } return out; };
  const scaleOf = (g: { e: Mono; c: number }[], vals: Cx[]) => { let s = 0; for (const t of g) { let m = Math.abs(t.c); t.e.forEach((x, i) => { if (x && vals[i]) m *= Math.pow(cabs(vals[i]), x); }); s = Math.max(s, m); } return s || 1; };
  const rec = (k: number, vals: Cx[]) => {
    if (k < 0) {
      let r = 0; for (const g of gnum) { let s: Cx = [0, 0]; for (const t of g) { let c: Cx = [t.c, 0]; t.e.forEach((x, i) => { for (let m = 0; m < x; m++) c = cmul(c, vals[i]); }); s = cadd(s, c); } r = Math.max(r, cabs(s) / scaleOf(g, vals)); }
      res.push({ values: vals.slice(), residual: r }); return;
    }
    const cands = gnum.filter((g) => used(g) === k && g.some((t) => t.e[k] > 0));
    if (!cands.length) return;
    const polys = cands.map((g) => evalAt(g, k, vals));
    // use the one with the fewest terms of highest degree that is not numerically zero
    const usable = polys.map((p) => { let d = p.length - 1; const mx = Math.max(...p.map(cabs)); while (d > 0 && cabs(p[d]) < 1e-9 * mx) d--; return { p: p.slice(0, d + 1), d }; }).filter((u) => u.d >= 1);
    if (!usable.length) return;
    usable.sort((a, b) => a.d - b.d);
    const roots = polyRoots(usable[0].p);
    const taken: Cx[] = [];
    for (const r0 of roots) {
      let r = r0;
      // Newton polish on the chosen polynomial
      for (let it = 0; it < 6; it++) { let p: Cx = [0, 0], dp: Cx = [0, 0]; const q = usable[0].p; for (let m = q.length - 1; m >= 0; m--) { dp = cadd(cmul(dp, r), p); p = cadd(cmul(p, r), q[m]); } if (cabs(dp) < 1e-300) break; const st = cdiv(p, dp); r = csub(r, st); if (cabs(st) < 1e-16) break; }
      if (taken.some((t) => cabs(csub(t, r)) < 1e-6 * (1 + cabs(r)))) continue;
      // filter by the other polynomials
      let ok = true;
      for (const u of polys) { let p: Cx = [0, 0]; for (let m = u.length - 1; m >= 0; m--) p = cadd(cmul(p, r), u[m]); const sc = Math.max(1, ...u.map(cabs)) * Math.pow(1 + cabs(r), u.length - 1); if (cabs(p) > 1e-5 * sc) { ok = false; break; } }
      if (!ok) continue;
      taken.push(r); const nv = vals.slice(); nv[k] = r; rec(k - 1, nv);
    }
  };
  rec(n - 1, new Array(n).fill([0, 0] as Cx));
  const note = res.length === vdim ? `${vdim} solutions, all different.` : `${res.length} different solutions; the quotient ring has dimension ${vdim}, so some are repeated (multiplicity).`;
  return { solutions: res, vectorDim: vdim, distinct: res.length, note };
}
export function fmtCx(z: Cx, digits = 6): string {
  const clean = (x: number) => (Math.abs(x) < 1e-10 ? 0 : x);
  const re = clean(z[0]), im = clean(z[1]);
  const f = (x: number) => { const s = Number(x.toPrecision(digits)); return String(s); };
  if (im === 0) return f(re);
  return `${re === 0 ? '' : f(re) + (im < 0 ? ' − ' : ' + ')}${re === 0 && im < 0 ? '−' : ''}${f(Math.abs(im))}i`;
}
/** points over F_p by brute force (small p^n) */
export function pointsOverFp(R: Ring<bigint>, gens: Poly<bigint>[], p: number, cap = 2_000_000): { count: number; points: number[][] } | null {
  if (Math.pow(p, R.n) > cap) return null;
  const pts: number[][] = []; let count = 0; const e = new Array(R.n).fill(0);
  const P = BigInt(p);
  const ev = (g: Poly<bigint>) => { let s = 0n; for (const t of g) { let v = t.c; for (let i = 0; i < R.n; i++) { for (let m = 0; m < t.e[i]; m++) v = (v * BigInt(e[i])) % P; } s += v; } return ((s % P) + P) % P === 0n; };
  const rec = (i: number) => { if (i === R.n) { if (gens.every(ev)) { count++; if (pts.length < 200) pts.push(e.slice()); } return; } for (let v = 0; v < p; v++) { e[i] = v; rec(i + 1); } };
  rec(0); return { count, points: pts };
}
export const ONE_POLY = one;
export const polyAdd = padd, polyNeg = pneg;

// ---------- the page's single entry point ----------
export type GbTask = 'basis' | 'reduce' | 'solve' | 'eliminate' | 'implicit' | 'radical' | 'intersect' | 'quotient';
export type GbInput = { field: 'Q' | 'p'; p: number; vars: string; order: Order; eqs: string; task: GbTask; f: string; second: string; k: number; params: string; maxMs?: number };
export type GbSection = { title: string; lines: string[]; note?: string };
export type GbOutput = { sections: GbSection[]; facts: [string, string][]; basisText: string[]; basisPy: string; ms: number };

export function runGb(inp: GbInput): GbOutput {
  const t0 = Date.now();
  const names = inp.vars.split(/[\s,]+/).filter(Boolean);
  if (names.length < 1) throw new GbError('List the variables, for example x, y, z.');
  if (names.length > 8) throw new GbError('Use at most 8 variables.');
  if (new Set(names).size !== names.length) throw new GbError('Each variable name must be different.');
  for (const nm of names) if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(nm)) throw new GbError(`"${nm}" is not a valid variable name.`);
  let F: Field<any>;
  if (inp.field === 'p') { if (!isPrime(inp.p) || inp.p > 2147483647) throw new GbError(`${inp.p} is not a prime number (use a prime up to 2 billion, such as 7 or 32003).`); F = PField(inp.p); } else F = QField;
  const maxMs = inp.maxMs ?? 25000;
  const sections: GbSection[] = [], facts: [string, string][] = [];
  const order = inp.task === 'solve' ? 'lex' : inp.order;
  const R = makeRing<any>(names, F, order);
  const show = (r: Ring<any>, p: Poly<any>) => polyToString(r, p, 'pretty');
  const py = (r: Ring<any>, G: Poly<any>[]) => `from sympy import groebner, symbols\n${r.names.join(', ')} = symbols('${r.names.join(' ')}')\nG = groebner([${G.map((g) => polyToString(r, g, 'python')).join(', ')}], ${r.names.join(', ')}, order='${r.order === 'elim' ? 'lex' : r.order}'${inp.field === 'p' ? `, modulus=${inp.p}` : ''})\nprint(G)`;
  let gens: Poly<any>[];
  if (inp.task === 'implicit') gens = [];
  else { gens = parseEquations(R, inp.eqs); if (!gens.length) throw new GbError('Type at least one equation, one per line.'); }
  let basis: Poly<any>[] = [], ringOut: Ring<any> = R;
  const opt = { maxMs, record: 40 };
  const orderName = { lex: 'lex', grlex: 'graded lex', grevlex: 'graded reverse lex', elim: 'elimination' }[order];
  const basisSection = (title: string, r: Ring<any>, B: Poly<any>[], note?: string) => sections.push({ title, lines: B.length ? B.map((g) => show(r, g) + ' = 0') : ['(no polynomials: the ideal is zero)'], note });
  const analyse = (r: Ring<any>, B: Poly<any>[]) => {
    if (isOne(r, B)) { facts.push(['Dimension', 'empty (no solutions)']); sections.push({ title: 'Solutions', lines: ['The basis is {1}, so the equations have no common solution, even over the complex numbers.'] }); return; }
    const leads = leadMonos(B), dim = dimensionOf(r.n, leads);
    facts.push(['Dimension', String(dim)]);
    if (dim === 0) { const sm = standardMonomials(r.n, leads); facts.push(['Solutions (with multiplicity)', String(sm.count)]); sections.push({ title: 'Standard monomials', lines: [sm.list.slice(0, 60).map((e) => { const s = e.map((x, i) => (x ? r.names[i] + (x > 1 ? sup(x) : '') : '')).join(''); return s || '1'; }).join(',  ') + (sm.list.length > 60 ? ', …' : '')], note: `These ${sm.count} monomials are a basis of the quotient ring, so the system has ${sm.count} complex solutions counted with multiplicity.` }); }
    else {
      // Hilbert polynomial from a graded basis
      let gl = leads;
      if (r.order !== 'grevlex' && r.order !== 'grlex') { try { gl = leadMonos(groebner(makeRing(r.names, r.F, 'grevlex'), B.map((g) => convertOrder(r, makeRing(r.names, r.F, 'grevlex'), g)), { maxMs: 8000 }).basis); } catch { gl = []; } }
      const h = gl.length ? hilbertPolynomial(r.n, gl, dim) : null;
      if (h) { facts.push(['Degree', h.degree]); sections.push({ title: 'Hilbert polynomial', lines: [`H(t) = ${h.polynomial}`], note: `H(t) counts the monomials of degree up to t that are not in the leading ideal. Its leading coefficient times ${dim}! is the degree, ${h.degree}. This is the affine Hilbert function, which equals the polynomial from t = ${h.regularity} onward.` }); }
    }
  };
  if (inp.task === 'basis' || inp.task === 'reduce' || inp.task === 'solve' || inp.task === 'radical' || inp.task === 'quotient' || inp.task === 'intersect') {
    const res = groebner(R, gens, opt); basis = res.basis;
    basisSection(`Reduced Gröbner basis (${orderName}, over ${F.name})`, R, basis);
    facts.push(['Basis size', String(basis.length)], ['S-pairs reduced', String(res.stats.pairs)], ['Skipped by criteria', String(res.stats.skippedProduct + res.stats.skippedChain)]);
    if (res.steps.length) sections.push({ title: `Steps: first ${res.steps.length} S-polynomials`, lines: res.steps.map((s, i) => `${i + 1}. S(g${s.i + 1}, g${s.j + 1}) = ${s.spoly}  →  remainder ${s.remainder}${s.added ? '  (added to the basis)' : ' (reduces to 0)'}`), note: 'Each S-polynomial cancels the leading terms of two basis elements; if its remainder is not zero it joins the basis. The input polynomials are g1, g2, ...; new ones are numbered in the order they were added (before the final tidy-up).' });
    if (inp.task === 'basis' || inp.task === 'solve') analyse(R, basis);
  }
  if (inp.task === 'reduce') {
    if (!inp.f.trim()) throw new GbError('Type the polynomial f to reduce.');
    const f = parsePoly(R, inp.f), nf = normalForm(R, f, basis);
    sections.push({ title: 'Normal form of f', lines: [`f = ${show(R, f)}`, `remainder = ${show(R, nf)}`], note: nf.length === 0 ? 'The remainder is 0, so f is in the ideal.' : 'The remainder is not 0, so f is not in the ideal. (The remainder is the same whatever order the basis elements are used in.)' });
    facts.push(['f in the ideal?', nf.length ? 'No' : 'Yes']);
  }
  if (inp.task === 'solve') {
    if (inp.field === 'p') {
      const pts = pointsOverFp(R as Ring<bigint>, gens as Poly<bigint>[], inp.p);
      sections.push({ title: `Solutions in F_${inp.p}`, lines: pts ? [`${pts.count} points`, ...pts.points.slice(0, 40).map((q) => '(' + q.join(', ') + ')')] : ['Too many candidates to list by brute force (p^n above 2 million).'], note: 'Over a finite field this lists points whose coordinates lie in F_p only; there may be more in extensions of F_p.' });
    } else if (!isOne(R, basis)) {
      const sm = standardMonomials(R.n, leadMonos(basis));
      if (!sm.finite) sections.push({ title: 'Solutions', lines: ['This system has infinitely many solutions (it is not zero-dimensional), so there is no finite list. See the dimension above; add equations or use "Eliminate" to describe it.'] });
      else {
        const s = solveZeroDim(R as Ring<Fr>, basis as Poly<Fr>[]);
        const lines = s.solutions.map((sol, i) => `${i + 1}.  ` + names.map((nm, k) => `${nm} = ${fmtCx(sol.values[k])}`).join(',  '));
        sections.push({ title: `Solutions (all complex roots, ${s.distinct})`, lines, note: s.note + ` Largest residual when substituted back: ${Math.max(0, ...s.solutions.map((q) => q.residual)).toExponential(1)}.` });
        facts.push(['Distinct solutions', String(s.distinct)]);
      }
    }
  }
  if (inp.task === 'radical') {
    if (!inp.f.trim()) throw new GbError('Type the polynomial f to test.');
    const f = parsePoly(R, inp.f), r = inRadical(R, gens, f, { maxMs });
    sections.push({ title: 'Radical membership', lines: [r.yes ? `Yes: f is in the radical of the ideal${r.power ? `, and f^${r.power} is in the ideal itself` : ''}.` : 'No: f is not in the radical of the ideal.'], note: 'f is in the radical exactly when f^m is in the ideal for some m. The test (Rabinowitsch) checks whether 1 is in the ideal together with 1 − t·f for a new variable t.' });
    facts.push(['f in the radical?', r.yes ? 'Yes' : 'No']);
  }
  if (inp.task === 'intersect' || inp.task === 'quotient') {
    if (inp.task === 'intersect') {
      const J = parseEquations(R, inp.second); if (!J.length) throw new GbError('Type the second ideal\'s generators in the second box.');
      const K = intersect(R, basis, J, { maxMs }); basisSection('Intersection of the two ideals', R, K, 'Computed with the extra-variable trick: I ∩ J is the elimination ideal of t·I + (1 − t)·J.');
      basis = K;
    } else {
      if (!inp.f.trim()) throw new GbError('Type the polynomial f for the quotient I : f.');
      const K = quotient(R, basis, parsePoly(R, inp.f), { maxMs }); basisSection('Colon ideal I : f', R, K, 'I : f is all g with g·f in I. It removes the part of the variety on which f vanishes.');
      basis = K;
    }
  }
  if (inp.task === 'eliminate') {
    const k = Math.floor(inp.k);
    if (!(k >= 1 && k < names.length)) throw new GbError(`Eliminate between 1 and ${names.length - 1} variables (the first ones in your list).`);
    const e = eliminate(R, gens, k, opt);
    basisSection(`Elimination ideal (without ${names.slice(0, k).join(', ')})`, e.E, e.basis, e.basis.length ? 'These polynomials only involve the remaining variables: they describe the closure of the projection of the solutions.' : 'The elimination ideal is zero: no relation among the remaining variables.');
    basis = e.basis; ringOut = e.E; facts.push(['Eliminated', names.slice(0, k).join(', ')], ['Polynomials left', String(e.basis.length)]);
  }
  if (inp.task === 'implicit') {
    const params = inp.params.split(/[\s,]+/).filter(Boolean);
    if (!params.length) throw new GbError('List the parameters, for example t or u, v.');
    const lines = inp.eqs.split(/[\n;]+/).map((s) => s.trim()).filter(Boolean);
    const coords: string[] = [], exprs: string[] = [];
    for (const l of lines) { const m = /^([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.+)$/.exec(l); if (!m) throw new GbError(`Write each line as coordinate = formula in the parameters, like x = t^2. I could not read "${l}".`); coords.push(m[1]); exprs.push(m[2]); }
    if (!coords.length) throw new GbError('Type the parametrisation, one coordinate per line, like x = t^2.');
    // the ring is params then coordinates; for rational parametrisations write x*(denominator) = numerator is not supported, so clear denominators by hand
    const r = implicitize(F, params, coords, exprs, opt);
    basisSection(`Implicit equations of the image (${coords.join(', ')})`, r.E, r.basis, r.basis.length ? 'Every point of the parametrised curve or surface satisfies these equations. They may also contain extra points (the closure) when the parametrisation misses some.' : 'No relation found: the parametrisation fills the whole space.');
    basis = r.basis; ringOut = r.E; facts.push(['Equations', String(r.basis.length)]);
  }
  const basisText = basis.map((g) => polyToString(ringOut, g, 'text'));
  return { sections, facts, basisText, basisPy: basis.length ? py(ringOut, basis) : '', ms: Date.now() - t0 };
}
export const GB_PRESETS: { id: string; name: string; blurb: string; input: GbInput }[] = [
  { id: 'cyclic3', name: 'Cyclic-3: solve a system', blurb: 'x + y + z = 0, xy + yz + zx = 0, xyz = 1: six complex solutions, the cube roots of unity in different orders.', input: { field: 'Q', p: 7, vars: 'x, y, z', order: 'lex', eqs: 'x + y + z\nx*y + y*z + z*x\nx*y*z - 1', task: 'solve', f: '', second: '', k: 1, params: 't' } },
  { id: 'circle', name: 'Circle and line', blurb: 'The unit circle meets the line y = x at x = ±1/√2.', input: { field: 'Q', p: 7, vars: 'x, y', order: 'lex', eqs: 'x^2 + y^2 = 1\ny = x', task: 'solve', f: '', second: '', k: 1, params: 't' } },
  { id: 'katsura3', name: 'Katsura-3 (8 solutions)', blurb: 'A classic benchmark with 4 unknowns and 8 solutions.', input: { field: 'Q', p: 7, vars: 'a, b, c, d', order: 'lex', eqs: 'a + 2*b + 2*c + 2*d - 1\na^2 + 2*b^2 + 2*c^2 + 2*d^2 - a\n2*a*b + 2*b*c + 2*c*d - b\nb^2 + 2*a*c + 2*b*d - c', task: 'solve', f: '', second: '', k: 1, params: 't' } },
  { id: 'cusp', name: 'Implicitise the cusp x = t², y = t³', blurb: 'Eliminating t gives x³ − y² = 0.', input: { field: 'Q', p: 7, vars: 'x, y', order: 'grevlex', eqs: 'x = t^2\ny = t^3', task: 'implicit', f: '', second: '', k: 1, params: 't' } },
  { id: 'twisted', name: 'Twisted cubic (t, t², t³)', blurb: 'A space curve cut out by three quadrics.', input: { field: 'Q', p: 7, vars: 'x, y, z', order: 'grevlex', eqs: 'x = t\ny = t^2\nz = t^3', task: 'implicit', f: '', second: '', k: 1, params: 't' } },
  { id: 'circlerat', name: 'Circle from a rational parametrisation', blurb: 'Eliminate t from x(1+t²) = 1−t², y(1+t²) = 2t to get x² + y² = 1.', input: { field: 'Q', p: 7, vars: 't, x, y', order: 'grevlex', eqs: 'x*(1 + t^2) = 1 - t^2\ny*(1 + t^2) = 2*t', task: 'eliminate', f: '', second: '', k: 1, params: 't' } },
  { id: 'member', name: 'Ideal membership', blurb: 'Is x⁴ in the ideal (x² + y, y²)? Yes: reduce it to 0.', input: { field: 'Q', p: 7, vars: 'x, y', order: 'grevlex', eqs: 'x^2 + y\ny^2', task: 'reduce', f: 'x^4', second: '', k: 1, params: 't' } },
  { id: 'radical', name: 'Radical membership', blurb: 'x is not in (x², y²) but x² is: x is in the radical.', input: { field: 'Q', p: 7, vars: 'x, y', order: 'grevlex', eqs: 'x^2\ny^2', task: 'radical', f: 'x', second: '', k: 1, params: 't' } },
  { id: 'intersect', name: 'Intersection of ideals', blurb: 'The lines x = 0 and y = 0 together: <x> ∩ <y> = <xy>.', input: { field: 'Q', p: 7, vars: 'x, y', order: 'grevlex', eqs: 'x', task: 'intersect', f: '', second: 'y', k: 1, params: 't' } },
  { id: 'fp', name: 'Circle over F₇', blurb: 'Work modulo 7: x² + y² = 1 has 8 points with coordinates in F₇.', input: { field: 'p', p: 7, vars: 'x, y', order: 'grevlex', eqs: 'x^2 + y^2 - 1', task: 'solve', f: '', second: '', k: 1, params: 't' } },
  { id: 'cyclic4', name: 'Cyclic-4 (a curve of solutions)', blurb: 'Positive-dimensional: there is no finite list, but the dimension and degree are found.', input: { field: 'Q', p: 7, vars: 'x, y, z, w', order: 'grevlex', eqs: 'x + y + z + w\nx*y + y*z + z*w + w*x\nx*y*z + y*z*w + z*w*x + w*x*y\nx*y*z*w - 1', task: 'basis', f: '', second: '', k: 1, params: 't' } },
];
