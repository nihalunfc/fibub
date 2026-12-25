// Untyped lambda calculus: parser, capture-avoiding substitution, normal and applicative order reduction,
// de Bruijn indices, Church encodings, SKI translation. No DOM.

export type Term = { t: 'v'; n: string } | { t: 'l'; x: string; b: Term } | { t: 'a'; f: Term; a: Term };
export const V = (n: string): Term => ({ t: 'v', n });
export const L = (x: string, b: Term): Term => ({ t: 'l', x, b });
export const A = (f: Term, a: Term): Term => ({ t: 'a', f, a });

// ---------- library of named terms ----------
export const LIB_SRC: [string, string, string][] = [
  ['I', 'λx.x', 'identity'],
  ['K', 'λx y.x', 'constant: K a b = a'],
  ['S', 'λx y z.x z (y z)', 'S x y z = x z (y z)'],
  ['TRUE', 'λx y.x', 'Church true: picks the first'],
  ['FALSE', 'λx y.y', 'Church false: picks the second'],
  ['AND', 'λp q.p q p', 'AND p q'],
  ['OR', 'λp q.p p q', 'OR p q'],
  ['NOT', 'λp a b.p b a', 'NOT p'],
  ['IF', 'λp a b.p a b', 'IF p a b'],
  ['SUCC', 'λn f x.f (n f x)', 'add one'],
  ['PLUS', 'λm n f x.m f (n f x)', 'm + n'],
  ['TIMES', 'λm n f.m (n f)', 'm × n'],
  ['POW', 'λb e.e b', 'b to the power e'],
  ['ISZERO', 'λn.n (λx.FALSE) TRUE', 'is n zero?'],
  ['PAIR', 'λx y f.f x y', 'pair x y'],
  ['FST', 'λp.p TRUE', 'first of a pair'],
  ['SND', 'λp.p FALSE', 'second of a pair'],
  ['PRED', 'λn f x.n (λg h.h (g f)) (λu.x) (λu.u)', 'subtract one (Kleene)'],
  ['SUB', 'λm n.n PRED m', 'm − n, stopping at 0'],
  ['Y', 'λf.(λx.f (x x)) (λx.f (x x))', 'Curry fixed-point combinator'],
  ['Z', 'λf.(λx.f (λv.x x v)) (λx.f (λv.x x v))', 'call-by-value fixed-point combinator'],
  ['OMEGA', '(λx.x x) (λx.x x)', 'Ω: reduces to itself for ever'],
  ['FACT', 'Y (λf n.IF (ISZERO n) 1 (TIMES n (f (PRED n))))', 'factorial through Y'],
];
const libTerms = new Map<string, Term>();

// ---------- parser ----------
type Tok = { k: 'l' | '.' | '(' | ')' | 'v' | 'c' | 'n'; s: string; at: number };
function lex(src: string): Tok[] {
  const out: Tok[] = []; let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (/\s/.test(ch)) { i++; continue; }
    if (ch === 'λ' || ch === '\\') { out.push({ k: 'l', s: ch, at: i++ }); continue; }
    if (ch === '.' || ch === '(' || ch === ')') { out.push({ k: ch as '.', s: ch, at: i++ }); continue; }
    let m: RegExpMatchArray | null;
    const rest = src.slice(i);
    if ((m = rest.match(/^[a-z][0-9']*/))) { out.push({ k: 'v', s: m[0], at: i }); i += m[0].length; continue; }
    if ((m = rest.match(/^[A-Z][A-Za-z0-9_]*/))) { out.push({ k: 'c', s: m[0], at: i }); i += m[0].length; continue; }
    if ((m = rest.match(/^[0-9]+/))) { out.push({ k: 'n', s: m[0], at: i }); i += m[0].length; continue; }
    throw new Error(`I do not understand "${ch}" (position ${i + 1}). Use letters, λ or \\, a dot, brackets, numbers and capital-letter names such as PLUS.`);
  }
  return out;
}
export function parse(src: string): Term {
  if (!src.trim()) throw new Error('Type a term, for example λx.x or PLUS 2 3.');
  const toks = lex(src); let p = 0;
  const atom = (): Term | null => {
    const t = toks[p]; if (!t) return null;
    if (t.k === '(') { p++; const e = expr(); if (!toks[p] || toks[p].k !== ')') throw new Error('A bracket is not closed: add a ")".'); p++; return e; }
    if (t.k === 'v') { p++; return V(t.s); }
    if (t.k === 'n') { p++; return church(Math.min(Number(t.s), 200)); }
    if (t.k === 'c') { p++; const d = lib(t.s); if (!d) throw new Error(`Unknown name ${t.s}. Known names: ${LIB_SRC.map((e) => e[0]).join(', ')}.`); return d; }
    return null;
  };
  const expr = (): Term => {
    const t = toks[p];
    if (t && t.k === 'l') {
      p++; const vars: string[] = [];
      while (toks[p] && toks[p].k === 'v') vars.push(toks[p++].s);
      if (!vars.length) throw new Error('A λ needs a variable after it, for example λx.x.');
      if (!toks[p] || toks[p].k !== '.') throw new Error('A λ needs a dot after its variables, for example λx.x.');
      p++; if (p >= toks.length) throw new Error('Nothing after the dot: write the body, for example λx.x.');
      let body = expr(); for (let i = vars.length - 1; i >= 0; i--) body = L(vars[i], body); return body;
    }
    let res: Term | null = null;
    for (;;) {
      const nx = toks[p];
      if (nx && nx.k === 'l') { const l = expr(); res = res ? A(res, l) : l; break; }
      const a = atom(); if (!a) break; res = res ? A(res, a) : a;
    }
    if (!res) throw new Error(toks[p] ? `Unexpected "${toks[p].s}": a term is missing before it.` : 'The term ends too early.');
    return res;
  };
  const r = expr();
  if (p < toks.length) throw new Error(toks[p].k === ')' ? 'There is a ")" with no matching "(".' : `Unexpected "${toks[p].s}".`);
  return r;
}
export function lib(name: string): Term | null {
  if (libTerms.has(name)) return libTerms.get(name)!;
  const e = LIB_SRC.find((x) => x[0] === name); if (!e) return null;
  const t = parse(e[1]); libTerms.set(name, t); return t;
}

// ---------- printing ----------
export function show(t: Term): string {
  const go = (u: Term, ctx: 0 | 1 | 2): string => { // ctx 0 top, 1 function position, 2 argument position
    if (u.t === 'v') return u.n;
    if (u.t === 'l') { const vs = [u.x]; let b = u.b; while (b.t === 'l') { vs.push(b.x); b = b.b; } const s = `λ${vs.join(' ')}.${go(b, 0)}`; return ctx ? `(${s})` : s; }
    const s = `${go(u.f, 1)} ${go(u.a, 2)}`; return ctx === 2 ? `(${s})` : s;
  };
  return go(t, 0);
}
export const size = (t: Term): number => (t.t === 'v' ? 1 : t.t === 'l' ? 1 + size(t.b) : 1 + size(t.f) + size(t.a));
export function freeVars(t: Term, bound: string[] = [], out = new Set<string>()): Set<string> {
  if (t.t === 'v') { if (!bound.includes(t.n)) out.add(t.n); } else if (t.t === 'l') freeVars(t.b, [...bound, t.x], out); else { freeVars(t.f, bound, out); freeVars(t.a, bound, out); }
  return out;
}
export function allNames(t: Term, out = new Set<string>()): Set<string> {
  if (t.t === 'v') out.add(t.n); else if (t.t === 'l') { out.add(t.x); allNames(t.b, out); } else { allNames(t.f, out); allNames(t.a, out); }
  return out;
}
export function fresh(base: string, avoid: Set<string>): string {
  const stem = base.replace(/[0-9']+$/, '') || 'x'; if (!avoid.has(stem)) return stem;
  for (let i = 1; ; i++) if (!avoid.has(stem + i)) return stem + i;
}

// ---------- substitution ----------
export type Note = string;
/** t[x := s]. With naive = true it does NOT rename, so free variables of s can be captured (the classic bug). */
export function subst(t: Term, x: string, s: Term, notes: Note[], naive = false): Term {
  const fvS = naive ? new Set<string>() : freeVars(s);
  const go = (u: Term): Term => {
    if (u.t === 'v') return u.n === x ? s : u;
    if (u.t === 'a') { const f = go(u.f), a = go(u.a); return f === u.f && a === u.a ? u : A(f, a); }
    if (u.x === x) return u;
    if (!freeVars(u.b).has(x)) return u; // x does not occur free in the body: nothing to do
    if (!naive && fvS.has(u.x)) {
      const avoid = new Set<string>([...allNames(u.b), ...fvS, x]); const y = fresh(u.x, avoid);
      notes.push(`Renamed the bound ${u.x} to ${y} so that the free ${u.x} in the argument is not captured.`);
      return L(y, go(subst(u.b, u.x, V(y), [], false)));
    }
    return L(u.x, go(u.b));
  };
  return go(t);
}

// ---------- reduction ----------
export type Path = ('f' | 'a' | 'b')[];
export type Strategy = 'normal' | 'applicative';
export function findRedex(t: Term, strat: Strategy): Path | null {
  const isRedex = (u: Term) => u.t === 'a' && u.f.t === 'l';
  if (strat === 'normal') {
    const go = (u: Term): Path | null => {
      if (isRedex(u)) return [];
      if (u.t === 'a') { const p = go(u.f); if (p) return ['f', ...p]; const q = go(u.a); return q ? ['a', ...q] : null; }
      if (u.t === 'l') { const p = go(u.b); return p ? ['b', ...p] : null; }
      return null;
    };
    return go(t);
  }
  const go = (u: Term): Path | null => {
    if (u.t === 'a') { const p = go(u.f); if (p) return ['f', ...p]; const q = go(u.a); if (q) return ['a', ...q]; return isRedex(u) ? [] : null; }
    if (u.t === 'l') { const p = go(u.b); return p ? ['b', ...p] : null; }
    return null;
  };
  return go(t);
}
export const at = (t: Term, p: Path): Term => { let u = t; for (const s of p) u = s === 'f' ? (u as any).f : s === 'a' ? (u as any).a : (u as any).b; return u; };
function replaceAt(t: Term, p: Path, i: number, r: Term): Term {
  if (i === p.length) return r;
  const s = p[i]; const u = t as any;
  if (s === 'f') return A(replaceAt(u.f, p, i + 1, r), u.a);
  if (s === 'a') return A(u.f, replaceAt(u.a, p, i + 1, r));
  return L(u.x, replaceAt(u.b, p, i + 1, r));
}
export function stepAt(t: Term, p: Path, naive = false): { term: Term; notes: Note[] } {
  const r = at(t, p) as { t: 'a'; f: { t: 'l'; x: string; b: Term }; a: Term }; const notes: Note[] = [];
  const out = subst(r.f.b, r.f.x, r.a, notes, naive); return { term: replaceAt(t, p, 0, out), notes };
}
export type RunStep = { term: Term; path: Path | null; notes: Note[] };
export type Run = { steps: RunStep[]; normal: boolean; count: number; reason: 'normal form' | 'step limit' | 'too big' | 'work limit' };
/** steps[0] is the start; steps[i].path is the redex that was contracted to get from steps[i] to steps[i+1]. */
export function run(t: Term, strat: Strategy, maxSteps = 2000, naive = false, maxSize = 4000): Run {
  const steps: RunStep[] = []; let cur = t, work = 0;
  for (let i = 0; ; i++) {
    const p = findRedex(cur, strat);
    if (!p) { steps.push({ term: cur, path: null, notes: [] }); return { steps, normal: true, count: i, reason: 'normal form' }; }
    if (i >= maxSteps) { steps.push({ term: cur, path: p, notes: [] }); return { steps, normal: false, count: i, reason: 'step limit' }; }
    const sz = size(cur); work += sz;
    if (sz > maxSize) { steps.push({ term: cur, path: p, notes: [] }); return { steps, normal: false, count: i, reason: 'too big' }; }
    if (work > 4e7) { steps.push({ term: cur, path: p, notes: [] }); return { steps, normal: false, count: i, reason: 'work limit' }; }
    const r = stepAt(cur, p, naive); steps.push({ term: cur, path: p, notes: r.notes }); cur = r.term;
  }
}

// ---------- de Bruijn ----------
export function deBruijn(t: Term, env: string[] = []): string {
  if (t.t === 'v') { const i = env.lastIndexOf(t.n); return i >= 0 ? String(env.length - i) : t.n; }
  if (t.t === 'l') return `λ ${deBruijn(t.b, [...env, t.x])}`;
  const f = deBruijn(t.f, env), a = deBruijn(t.a, env);
  return `${t.f.t === 'l' ? `(${f})` : f} ${t.a.t === 'v' ? a : `(${a})`}`;
}
export const alphaEq = (a: Term, b: Term) => deBruijn(a) === deBruijn(b);

// ---------- Church encodings ----------
export const church = (n: number): Term => { let b: Term = V('x'); for (let i = 0; i < n; i++) b = A(V('f'), b); return L('f', L('x', b)); };
export function decodeChurch(t: Term): number | null {
  if (t.t !== 'l' || t.b.t !== 'l') return null; const f = t.x, x = t.b.x; if (f === x) return null;
  let b = t.b.b, n = 0; while (b.t === 'a') { if (b.f.t !== 'v' || b.f.n !== f) return null; b = b.a; n++; }
  return b.t === 'v' && b.n === x ? n : null;
}
/** A friendly reading of a normal form: a numeral, a library term or a pair of readable things. */
export function reading(t: Term): string | null {
  const n = decodeChurch(t); if (n === 0) return 'FALSE (λx y.y), which is also the numeral 0'; if (n !== null) return `the Church numeral ${n}`;
  const d = deBruijn(t);
  for (const name of ['TRUE', 'FALSE', 'I', 'K', 'S', 'ADD']) { const l = lib(name); if (l && deBruijn(l) === d) return name === 'TRUE' ? 'TRUE (λx y.x)' : name === 'FALSE' ? 'FALSE (λx y.y), which is also the numeral 0' : `the library term ${name}`; }
  if (t.t === 'l' && t.b.t === 'a' && t.b.f.t === 'a' && t.b.f.f.t === 'v' && t.b.f.f.n === t.x) { const a = reading(t.b.f.a), b = reading(t.b.a); return `a pair (${a ?? show(t.b.f.a)}, ${b ?? show(t.b.a)})`; }
  return null;
}

// ---------- SKI ----------
export type Ski = { t: 'S' | 'K' | 'I' } | { t: 'v'; n: string } | { t: 'a'; f: Ski; a: Ski };
const sA = (f: Ski, a: Ski): Ski => ({ t: 'a', f, a });
const skiHas = (s: Ski, x: string): boolean => (s.t === 'v' ? s.n === x : s.t === 'a' ? skiHas(s.f, x) || skiHas(s.a, x) : false);
function absSki(x: string, s: Ski): Ski { // bracket abstraction [x]s
  if (s.t === 'v' && s.n === x) return { t: 'I' };
  if (!skiHas(s, x)) return sA({ t: 'K' }, s);
  const a = s as { t: 'a'; f: Ski; a: Ski };
  if (a.a.t === 'v' && a.a.n === x && !skiHas(a.f, x)) return a.f; // eta: [x](M x) = M
  return sA(sA({ t: 'S' }, absSki(x, a.f)), absSki(x, a.a));
}
export function toSki(t: Term): Ski {
  if (t.t === 'v') return { t: 'v', n: t.n };
  if (t.t === 'a') return sA(toSki(t.f), toSki(t.a));
  return absSki(t.x, toSki(t.b));
}
/** Back to a lambda term, so SKI results can be compared with lambda results. */
export function fromSki(s: Ski): Term {
  if (s.t === 'v') return V(s.n); if (s.t === 'a') return A(fromSki(s.f), fromSki(s.a));
  return s.t === 'I' ? lib('I')! : s.t === 'K' ? lib('K')! : lib('S')!;
}
export function showSki(s: Ski, ctx = 0): string {
  if (s.t !== 'a') return s.t === 'v' ? s.n : s.t;
  const r = `${showSki(s.f, 1)} ${showSki(s.a, 2)}`; return ctx === 2 ? `(${r})` : r;
}
export const skiSize = (s: Ski): number => (s.t === 'a' ? skiSize(s.f) + skiSize(s.a) : 1);
/** Normal-order SKI reduction (I x = x, K x y = x, S x y z = x z (y z)). */
export function skiRun(s: Ski, maxSteps = 5000, maxSize = 20000): { term: Ski; steps: number; done: boolean } {
  const step = (u: Ski): Ski | null => {
    const args: Ski[] = []; let h = u; while (h.t === 'a') { args.unshift(h.a); h = h.f; }
    const rebuild = (head: Ski, rest: Ski[]) => rest.reduce((acc, x) => sA(acc, x), head);
    if (h.t === 'I' && args.length >= 1) return rebuild(args[0], args.slice(1));
    if (h.t === 'K' && args.length >= 2) return rebuild(args[0], args.slice(2));
    if (h.t === 'S' && args.length >= 3) return rebuild(sA(sA(args[0], args[2]), sA(args[1], args[2])), args.slice(3));
    for (let i = 0; i < args.length; i++) { const r = step(args[i]); if (r) { const c = args.slice(); c[i] = r; return rebuild(h, c); } }
    return null;
  };
  let cur = s, n = 0;
  while (n < maxSteps) { const nx = step(cur); if (!nx) return { term: cur, steps: n, done: true }; cur = nx; n++; if (skiSize(cur) > maxSize) break; }
  return { term: cur, steps: n, done: false };
}

// ---------- tree layout for drawing ----------
export type TNode = { label: string; kind: 'v' | 'l' | 'a'; x: number; y: number; kids: TNode[]; path: Path; redex?: boolean; inRedex?: boolean };
export function layout(t: Term, redex: Path | null): { root: TNode; w: number; h: number } | null {
  if (size(t) > 70) return null;
  let leaf = 0, maxd = 0;
  const go = (u: Term, path: Path, d: number): TNode => {
    maxd = Math.max(maxd, d);
    const kids: TNode[] = u.t === 'l' ? [go(u.b, [...path, 'b'], d + 1)] : u.t === 'a' ? [go(u.f, [...path, 'f'], d + 1), go(u.a, [...path, 'a'], d + 1)] : [];
    const x = kids.length ? kids.reduce((s, k) => s + k.x, 0) / kids.length : leaf++;
    return { label: u.t === 'v' ? u.n : u.t === 'l' ? `λ${u.x}` : '@', kind: u.t, x, y: d, kids, path };
  };
  const root = go(t, [], 0);
  if (redex) { const mark = (n: TNode, inside: boolean) => { n.inRedex = inside; n.redex = inside && n.path.length === redex.length; n.kids.forEach((k) => mark(k, inside || (k.path.length === redex.length && k.path.every((s, i) => s === redex[i])))); }; mark(root, redex.length === 0); }
  return { root, w: Math.max(1, leaf), h: maxd + 1 };
}
