// Equation solver with steps. Own parser (no eval); exact rational arithmetic with BigInt. No DOM.
import { make, simplify, gcd, str, decimal, type Frac } from './fraction-calculator';

const ZERO: Frac = { n: 0n, d: 1n }, ONE: Frac = { n: 1n, d: 1n };
const add = (a: Frac, b: Frac) => simplify(make(a.n * b.d + b.n * a.d, a.d * b.d));
const sub = (a: Frac, b: Frac) => simplify(make(a.n * b.d - b.n * a.d, a.d * b.d));
const mul = (a: Frac, b: Frac) => simplify(make(a.n * b.n, a.d * b.d));
const div = (a: Frac, b: Frac) => simplify(make(a.n * b.d, a.d * b.n));
const neg = (a: Frac): Frac => ({ n: -a.n, d: a.d });
const isZero = (a: Frac) => a.n === 0n;
const babs = (x: bigint) => (x < 0n ? -x : x);
export const show = (f: Frac) => (f.d === 1n ? (f.n < 0n ? `−${-f.n}` : `${f.n}`) : `${f.n < 0n ? '−' : ''}${babs(f.n)}/${f.d}`);
const dec = (f: Frac) => { const d = decimal(f, 12); return d.text + (d.cut ? '…' : ''); };

// ---------- polynomials in several letters ----------
export type Poly = Map<string, Frac>; // key: "x2y1" sorted letters with exponents, "" = constant
const key = (m: Record<string, number>) => Object.keys(m).filter((v) => m[v]).sort().map((v) => v + m[v]).join('');
const unkey = (k: string) => { const m: Record<string, number> = {}; for (const t of k.matchAll(/([a-z])(\d+)/g)) m[t[1]] = Number(t[2]); return m; };
const constant = (f: Frac): Poly => (isZero(f) ? new Map() : new Map([['', f]]));
const padd = (a: Poly, b: Poly, sign = 1): Poly => { const r = new Map(a); for (const [k, v] of b) { const s = sign === 1 ? add(r.get(k) || ZERO, v) : sub(r.get(k) || ZERO, v); if (isZero(s)) r.delete(k); else r.set(k, s); } return r; };
const pmul = (a: Poly, b: Poly): Poly => { let r: Poly = new Map(); for (const [ka, va] of a) for (const [kb, vb] of b) { const m = unkey(ka), n = unkey(kb); for (const v in n) m[v] = (m[v] || 0) + n[v]; r = padd(r, new Map([[key(m), mul(va, vb)]])); } return r; };
const isConst = (p: Poly) => p.size === 0 || (p.size === 1 && p.has(''));
const cval = (p: Poly) => p.get('') || ZERO;

type Tok = { t: 'num' | 'id' | 'op'; v: string };
function lex(s: string): Tok[] | string {
  const out: Tok[] = []; s = s.replace(/[−–]/g, '-').replace(/×|·/g, '*').replace(/÷/g, '/').replace(/²/g, '^2').replace(/³/g, '^3');
  for (let i = 0; i < s.length;) {
    const c = s[i];
    if (/\s/.test(c)) { i++; continue; }
    const m = s.slice(i).match(/^(\d+\.?\d*|\.\d+)/);
    if (m) { out.push({ t: 'num', v: m[1] }); i += m[1].length; continue; }
    if (/[a-zA-Z]/.test(c)) { out.push({ t: 'id', v: c.toLowerCase() }); i++; continue; }
    if ('+-*/^()='.includes(c)) { out.push({ t: 'op', v: c }); i++; continue; }
    return `I do not understand "${c}". Use numbers, letters, + − × ÷ ^ and brackets.`;
  }
  return out;
}
const numFrac = (s: string): Frac => { const [i, f = ''] = s.split('.'); return simplify(make(BigInt((i || '0') + f), 10n ** BigInt(f.length))); };

class P {
  i = 0; constructor(public t: Tok[]) {}
  peek() { return this.t[this.i]; }
  isOp(v: string) { const k = this.peek(); return !!k && k.t === 'op' && k.v === v; }
  expr(): Poly { let r = this.term(); while (this.isOp('+') || this.isOp('-')) { const o = this.t[this.i++].v; r = padd(r, this.term(), o === '+' ? 1 : -1); } return r; }
  term(): Poly {
    let r = this.unary();
    for (;;) {
      if (this.isOp('*')) { this.i++; r = pmul(r, this.unary()); }
      else if (this.isOp('/')) { this.i++; const d = this.unary(); if (!isConst(d)) throw new Error('I can only divide by a plain number.'); if (isZero(cval(d))) throw new Error('You cannot divide by zero.'); const inv = div(ONE, cval(d)); r = pmul(r, constant(inv)); }
      else { const k = this.peek(); if (k && (k.t === 'num' || k.t === 'id' || (k.t === 'op' && k.v === '('))) r = pmul(r, this.power()); else break; }
    }
    return r;
  }
  unary(): Poly { if (this.isOp('-')) { this.i++; return pmul(this.unary(), constant(neg(ONE))); } if (this.isOp('+')) { this.i++; return this.unary(); } return this.power(); }
  power(): Poly {
    const b = this.atom();
    if (this.isOp('^')) {
      this.i++; let sg = 1; if (this.isOp('-')) { this.i++; sg = -1; }
      let e: number; if (this.isOp('(')) { this.i++; let s2 = 1; if (this.isOp('-')) { this.i++; s2 = -1; } const k = this.t[this.i++]; if (!k || k.t !== 'num' || k.v.includes('.')) throw new Error('Powers must be whole numbers.'); e = s2 * Number(k.v); if (!this.isOp(')')) throw new Error('Missing ) after the power.'); this.i++; }
      else { const k = this.t[this.i++]; if (!k || k.t !== 'num' || k.v.includes('.')) throw new Error('Powers must be whole numbers.'); e = Number(k.v); }
      e *= sg;
      if (e < 0) throw new Error('Negative powers are not supported here.');
      if (e > 12) throw new Error('Powers above 12 are not supported.');
      let r = constant(ONE); for (let j = 0; j < e; j++) r = pmul(r, b); return r;
    }
    return b;
  }
  atom(): Poly {
    const k = this.t[this.i++]; if (!k) throw new Error('The equation ends too soon.');
    if (k.t === 'num') return constant(numFrac(k.v));
    if (k.t === 'id') return new Map([[k.v + '1', ONE]]);
    if (k.v === '(') { const r = this.expr(); if (!this.isOp(')')) throw new Error('A bracket is not closed.'); this.i++; return r; }
    throw new Error(`Unexpected "${k.v}".`);
  }
}
export type Eq = { left: Poly; right: Poly; text: string };
export function parseEquation(text: string): Eq | string {
  const toks = lex(text); if (typeof toks === 'string') return toks;
  const eq = toks.findIndex((t) => t.t === 'op' && t.v === '=');
  if (eq < 0) return 'Add an = sign, for example 2x + 3 = 11.';
  if (toks.slice(eq + 1).some((t) => t.t === 'op' && t.v === '=')) return 'Only one = sign per equation.';
  try {
    const run = (ts: Tok[]) => { if (!ts.length) throw new Error('One side of the = is empty.'); const p = new P(ts); const r = p.expr(); if (p.i < ts.length) throw new Error(`Unexpected "${ts[p.i].v}".`); return r; };
    return { left: run(toks.slice(0, eq)), right: run(toks.slice(eq + 1)), text };
  } catch (e) { return (e as Error).message; }
}
const vars = (p: Poly) => { const s = new Set<string>(); for (const k of p.keys()) for (const v in unkey(k)) s.add(v); return s; };
const degreeIn = (p: Poly, v: string) => { let d = 0; for (const k of p.keys()) d = Math.max(d, unkey(k)[v] || 0); return d; };
const coefIn = (p: Poly, v: string, e: number): Frac => { let r = ZERO; for (const [k, c] of p) { const m = unkey(k); if ((m[v] || 0) === e && Object.keys(m).every((x) => x === v || !m[x])) r = add(r, c); } return r; };

/** Write a polynomial in one letter like 2x² − 5x + 3. */
export function fmtPoly(p: Poly, v: string): string {
  const parts: string[] = [];
  for (let e = degreeIn(p, v); e >= 0; e--) {
    const c = coefIn(p, v, e); if (isZero(c)) continue;
    const a = { n: babs(c.n), d: c.d }; const sign = c.n < 0n ? '−' : '+';
    const sup = e === 0 ? '' : e === 1 ? v : v + (e === 2 ? '²' : e === 3 ? '³' : '^' + e);
    const body = e === 0 ? show(a) : (a.n === 1n && a.d === 1n ? '' : show(a)) + sup;
    parts.push(parts.length ? ` ${sign} ${body}` : (c.n < 0n ? '−' : '') + body);
  }
  return parts.join('') || '0';
}

// ---------- results ----------
export type Solved = { ok: true; title: string; answer: string[]; steps: string[]; copy: string } | { ok: false; error: string };
const fail = (error: string): Solved => ({ ok: false, error });

// integer square root and squarefree split
const isqrt = (n: bigint): bigint => { if (n < 2n) return n; let x = BigInt(Math.floor(Math.sqrt(Number(n)))); while (x * x > n) x--; while ((x + 1n) * (x + 1n) <= n) x++; return x; };
export function surd(n: bigint): { k: bigint; m: bigint } { // sqrt(n) = k sqrt(m)
  let k = 1n, m = n; for (let p = 2n; p * p <= m && p < 100000n; p++) while (m % (p * p) === 0n) { m /= p * p; k *= p; } return { k, m };
}
const lcmBig = (a: bigint, b: bigint) => (a / gcd(a, b)) * b;

export function solveQuadratic(a: Frac, b: Frac, c: Frac, v = 'x') {
  const steps: string[] = [];
  let L = 1n; for (const f of [a, b, c]) L = lcmBig(L, f.d);
  let A = (a.n * L) / a.d, B = (b.n * L) / b.d, C = (c.n * L) / c.d;
  const eq = (A: bigint, B: bigint, C: bigint) => `${A}${v}² ${B < 0n ? '−' : '+'} ${babs(B)}${v} ${C < 0n ? '−' : '+'} ${babs(C)} = 0`;
  if (L !== 1n) steps.push(`Multiply everything by ${L} to clear fractions: ${eq(A, B, C)}.`);
  // Keep a positive so the roots never show a negative denominator such as "/ -2".
  if (A < 0n) { A = -A; B = -B; C = -C; steps.push(`Multiply both sides by −1 so the ${v}² term is positive: ${eq(A, B, C)}.`); }
  steps.push(`This is a quadratic ${v === 'x' ? '' : ''}a${v}² + b${v} + c = 0 with a = ${A}, b = ${B}, c = ${C}.`);
  const D = B * B - 4n * A * C;
  steps.push(`Discriminant D = b² − 4ac = (${B})² − 4 × ${A} × ${C} = ${B * B} − ${4n * A * C} = ${D}.`);
  const roots: string[] = []; let answer: string[] = [];
  if (D >= 0n) {
    const s = isqrt(D);
    if (s * s === D) {
      const r1 = simplify(make(-B + s, 2n * A)), r2 = simplify(make(-B - s, 2n * A));
      steps.push(`D = ${D} is a perfect square (${s}²), so the roots are rational.`);
      steps.push(`Method 1, factoring: ${eq(A, B, C).replace(' = 0', '')} = ${A === 1n ? '' : A + ' '}(${v} ${r1.n > 0n ? '−' : '+'} ${show(abs1(r1))})${s === 0n ? '²' : `(${v} ${r2.n > 0n ? '−' : '+'} ${show(abs1(r2))})`} = 0.`);
      steps.push(`Method 2, formula: ${v} = (−b ± √D) / 2a = (${-B} ± ${s}) / ${2n * A}.`);
      if (s === 0n) { steps.push(`D = 0, so there is one repeated root: ${v} = ${show(r1)}.`); answer = [`${v} = ${show(r1)}`]; roots.push(dec(r1)); }
      else { steps.push(`${v}₁ = (${-B} + ${s}) / ${2n * A} = ${show(r1)}, ${v}₂ = (${-B} − ${s}) / ${2n * A} = ${show(r2)}.`); answer = [`${v} = ${show(r1)}`, `${v} = ${show(r2)}`]; }
    } else {
      const { k, m } = surd(D); const g = gcd(gcd(babs(B), k), babs(2n * A));
      steps.push(`D = ${D} is positive but not a perfect square, so the roots are real and irrational. √${D} = ${k === 1n ? '' : k}√${m}.`);
      steps.push(`Formula: ${v} = (−b ± √D) / 2a = (${-B} ± ${k === 1n ? '' : k}√${m}) / ${2n * A}.`);
      const den = 2n * A / g, bb = -B / g, kk = k / g;
      const ex = (sg: string) => rad(v, bb, sg, kk, m, den);
      if (g > 1n) steps.push(`Divide the top and bottom by ${g}: ${v} = ${ex('±')}.`);
      const sq = Math.sqrt(Number(D)); const x1 = (Number(-B) + sq) / Number(2n * A), x2 = (Number(-B) - sq) / Number(2n * A);
      steps.push(`In decimals: ${v} ≈ ${x1.toFixed(4)} and ${v} ≈ ${x2.toFixed(4)}. (Factoring over whole numbers is not possible.)`);
      answer = [`${v} = ${ex('+')} ≈ ${x1.toFixed(4)}`, `${v} = ${ex('−')} ≈ ${x2.toFixed(4).replace('-', '−')}`];
    }
  } else {
    const { k, m } = surd(-D);
    steps.push(`D = ${D} is negative, so there are no real roots. The roots are complex: √${D} = ${k === 1n ? '' : k}${m === 1n ? '' : '√' + m} i.`);
    const re = simplify(make(-B, 2n * A));
    if (m === 1n) { const im = simplify(make(k, 2n * A)); const imAbs = { n: babs(im.n), d: im.d }; const it = imAbs.d === 1n ? (imAbs.n === 1n ? 'i' : `${imAbs.n}i`) : `(${show(imAbs)}) i`; const r0 = isZero(re); steps.push(`${v} = (−b ± √D) / 2a = ${r0 ? '' : show(re) + ' '}± ${it}.`); answer = [`${v} = ${r0 ? '' : show(re) + ' + '}${it}`, `${v} = ${r0 ? '−' : show(re) + ' − '}${it}`]; }
    else { const g = gcd(gcd(babs(B), k), babs(2n * A)); const den = (2n * A) / g, bb = -B / g, kk = k / g; const ex = (sg: string) => rad(v, bb, sg, kk, m, den, true); steps.push(`${v} = ${ex('±')}.`); answer = [`${v} = ${ex('+')}`, `${v} = ${ex('−')}`]; }
  }
  return { steps, answer, D };
}
const rad = (v: string, bb: bigint, sg: string, kk: bigint, m: bigint, den: bigint, imag = false) => {
  const r = `${kk === 1n ? '' : kk}√${m}${imag ? ' i' : ''}`;
  const top = bb === 0n ? (sg === '+' ? '' : sg) + r : `${bb < 0n ? '−' + -bb : bb} ${sg} ${r}`;
  return den === 1n ? (bb === 0n ? top : `${top}`) : (bb === 0n ? `(${top})` : `(${top})`) + ` / ${den}`;
};
const abs1 = (f: Frac): Frac => ({ n: babs(f.n), d: f.d });

/** One equation in one letter: linear or quadratic. */
export function solveOne(eq: Eq): Solved {
  const p = padd(eq.left, eq.right, -1);
  const vs = [...vars(p)];
  const lv = new Set([...vars(eq.left), ...vars(eq.right)]);
  if (lv.size === 0) { const t = isZero(cval(p)); return { ok: true, title: 'Check', answer: [t ? 'True: both sides are equal.' : 'False: the two sides are not equal.'], steps: [`Both sides are plain numbers: ${show(cval(eq.left))} and ${show(cval(eq.right))}.`], copy: t ? 'True' : 'False' }; }
  if (lv.size > 1) return fail(`This equation has ${lv.size} letters (${[...lv].join(', ')}). To solve for several, type one equation per line: as many equations as letters.`);
  const v = [...lv][0];
  const deg = vs.length ? degreeIn(p, v) : 0;
  const steps: string[] = [];
  steps.push(`Expand and tidy each side. Left: ${fmtPoly(eq.left, v)}. Right: ${fmtPoly(eq.right, v)}.`);
  steps.push(`Move everything to the left: ${fmtPoly(p, v)} = 0.`);
  if (deg === 0) { return isZero(cval(p)) ? { ok: true, title: 'Every number works', answer: [`Every value of ${v} is a solution.`], steps: [...steps, `The ${v} terms cancel and 0 = 0, which is always true.`], copy: `All ${v}` } : { ok: true, title: 'No solution', answer: ['No solution.'], steps: [...steps, `The ${v} terms cancel and leave ${show(cval(p))} = 0, which is never true.`], copy: 'No solution' }; }
  if (deg === 1) {
    const a = coefIn(p, v, 1), b = coefIn(p, v, 0);
    steps.push(`This is linear: a${v} + b = 0 with a = ${show(a)} and b = ${show(b)}.`);
    steps.push(`Move b across: ${v === 'x' ? '' : ''}${show(a)}${v} = ${show(neg(b))}.`);
    const x = div(neg(b), a);
    steps.push(`Divide both sides by ${show(a)}: ${v} = ${show(neg(b))} / ${show(a)} = ${show(x)}.`);
    if (x.d !== 1n) steps.push(`As a decimal: ${v} = ${dec(x)}.`);
    steps.push(`Check: put ${v} = ${show(x)} back in: left = right = ${show(add(mul(coefIn(eq.left, v, 1), x), coefIn(eq.left, v, 0)))}${degreeIn(eq.left, v) > 1 || degreeIn(eq.right, v) > 1 ? '' : ''}.`);
    return { ok: true, title: 'Linear equation', answer: [`${v} = ${show(x)}${x.d !== 1n ? ` (${dec(x)})` : ''}`], steps, copy: `${v} = ${show(x)}` };
  }
  if (deg === 2) {
    const q = solveQuadratic(coefIn(p, v, 2), coefIn(p, v, 1), coefIn(p, v, 0), v);
    return { ok: true, title: q.D > 0n ? 'Quadratic: two real roots' : q.D === 0n ? 'Quadratic: one repeated root' : 'Quadratic: complex roots', answer: q.answer, steps: [...steps, ...q.steps], copy: q.answer.join(', ') };
  }
  return fail(`This equation has ${v} to the power ${deg}. This page solves up to quadratics; for cubics try the polynomial zeros tool.`);
}

// ---------- linear systems ----------
const det2 = (m: Frac[][]) => sub(mul(m[0][0], m[1][1]), mul(m[0][1], m[1][0]));
const det3 = (m: Frac[][]) => {
  const minor = (c: number) => det2(m.slice(1).map((r) => r.filter((_, j) => j !== c)));
  return add(sub(mul(m[0][0], minor(0)), mul(m[0][1], minor(1))), mul(m[0][2], minor(2)));
};
const det = (m: Frac[][]) => (m.length === 2 ? det2(m) : det3(m));
const rowTxt = (r: Frac[], names: string[]) => { const t = names.map((n, j) => ({ c: r[j], n })).filter((x) => !isZero(x.c)).map((x, i) => { const a = abs1(x.c); const co = a.n === 1n && a.d === 1n ? '' : show(a); return (i ? (x.c.n < 0n ? ' − ' : ' + ') : (x.c.n < 0n ? '−' : '')) + co + x.n; }).join('') || '0'; return `${t} = ${show(r[r.length - 1])}`; };

export function solveSystem(eqs: Eq[], method: 'elimination' | 'cramer' = 'elimination'): Solved {
  const n = eqs.length;
  const ps = eqs.map((e) => padd(e.left, e.right, -1));
  const all = new Set<string>(); eqs.forEach((e) => { vars(e.left).forEach((v) => all.add(v)); vars(e.right).forEach((v) => all.add(v)); });
  const names = [...all].sort();
  if (names.length !== n) return fail(`${n} equations need ${n} different letters, but I found ${names.length}${names.length ? ` (${names.join(', ')})` : ''}.`);
  if (n < 2 || n > 3) return fail('This page solves 2 or 3 equations at a time.');
  for (const p of ps) for (const k of p.keys()) { const m = unkey(k); const tot = Object.values(m).reduce((a, b) => a + b, 0); if (tot > 1) return fail('Systems must be linear: letters cannot be squared or multiplied together.'); }
  const M: Frac[][] = ps.map((p) => [...names.map((v) => coefIn(p, v, 1)), neg(cval(p))]);
  const A = M.map((r) => r.slice(0, n));
  const steps: string[] = [];
  steps.push(`Write each equation with the letters on the left and the number on the right:`);
  M.forEach((r) => steps.push('   ' + rowTxt(r, names)));
  const D = det(A);
  const sol = (x: Frac[]) => ({ ok: true as const, title: 'Unique solution', answer: names.map((v, i) => `${v} = ${show(x[i])}${x[i].d !== 1n ? ` (${dec(x[i])})` : ''}`), steps, copy: names.map((v, i) => `${v} = ${show(x[i])}`).join(', ') });
  if (method === 'cramer' && !isZero(D)) {
    steps.push(`Cramer's rule: D is the determinant of the coefficients: D = ${show(D)}.`);
    const xs = names.map((v, i) => { const m = A.map((r, ri) => r.map((c, j) => (j === i ? M[ri][n] : c))); const d = det(m); steps.push(`D${v} (replace the ${v} column by the right-hand numbers) = ${show(d)}.`); return div(d, D); });
    names.forEach((v, i) => steps.push(`${v} = D${v} / D = ${show(mul(xs[i], D))} / ${show(D)} = ${show(xs[i])}.`));
    steps.push(`Check by putting the answers back into the first equation: ${show(M[0].slice(0, n).reduce((s, c, j) => add(s, mul(c, xs[j])), ZERO))} = ${show(M[0][n])}.`);
    return sol(xs);
  }
  // Gauss-Jordan elimination with written row operations
  steps.push(method === 'cramer' ? `The determinant D is 0, so Cramer's rule cannot be used. Using elimination instead.` : `Elimination: use row operations to clear one letter at a time.`);
  const W = M.map((r) => r.slice());
  let row = 0; const piv: number[] = [];
  for (let col = 0; col < n && row < n; col++) {
    let pr = -1; for (let r = row; r < n; r++) if (!isZero(W[r][col])) { pr = r; break; }
    if (pr < 0) continue;
    if (pr !== row) { [W[pr], W[row]] = [W[row], W[pr]]; steps.push(`Swap equation ${pr + 1} and equation ${row + 1}.`); }
    if (!(W[row][col].n === 1n && W[row][col].d === 1n)) { const f = W[row][col]; W[row] = W[row].map((c) => div(c, f)); steps.push(`Divide equation ${row + 1} by ${show(f)}: ${rowTxt(W[row], names)}.`); }
    for (let r = 0; r < n; r++) if (r !== row && !isZero(W[r][col])) { const f = W[r][col]; W[r] = W[r].map((c, j) => sub(c, mul(f, W[row][j]))); steps.push(`Equation ${r + 1} → equation ${r + 1} ${f.n < 0n ? '+' : '−'} ${show(abs1(f))} × equation ${row + 1}: ${rowTxt(W[r], names)}.`); }
    piv.push(col); row++;
  }
  for (let r = row; r < n; r++) if (isZero(W[r][n]) === false && W[r].slice(0, n).every(isZero)) return { ok: true, title: 'No solution', answer: ['No solution: the equations contradict each other.'], steps: [...steps, `An equation became 0 = ${show(W[r][n])}, which is never true.`], copy: 'No solution' };
  if (row < n) return { ok: true, title: 'Infinitely many solutions', answer: ['Infinitely many solutions: the equations do not pin down every letter.'], steps: [...steps, `An equation became 0 = 0, so at least one equation was a copy or multiple of another.`], copy: 'Infinitely many solutions' };
  steps.push(`Each letter now stands alone: ${names.map((v, i) => `${v} = ${show(W[i][n])}`).join(', ')}.`);
  return sol(W.map((r) => r[n]));
}

/** Entry point: one line = single equation; 2 or 3 lines = a system. */
export function solveText(text: string, method: 'elimination' | 'cramer' = 'elimination'): Solved {
  const lines = text.split(/\r?\n|;/).map((l) => l.trim()).filter(Boolean);
  if (!lines.length) return fail('Type an equation, for example 2x + 3 = 11.');
  if (lines.length > 3) return fail('Up to 3 equations at a time.');
  const eqs: Eq[] = [];
  for (const [i, l] of lines.entries()) { const e = parseEquation(l); if (typeof e === 'string') return fail(lines.length > 1 ? `Line ${i + 1}: ${e}` : e); eqs.push(e); }
  return eqs.length === 1 ? solveOne(eqs[0]) : solveSystem(eqs, method);
}
