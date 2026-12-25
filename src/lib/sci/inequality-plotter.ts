// Maths for the Inequality plotter: reading inequalities, exact corner points of linear systems (feasible region,
// linear programming), and interval answers for inequalities in x alone. Plain TypeScript, no DOM.
import { parse, variables, compile, ExprError } from './expr.ts';

export class IneqError extends Error { line: number; constructor(msg: string, line: number) { super(msg); this.line = line; } }

export type Part = { text: string; strict: boolean; h: (v: ArrayLike<number>) => number; usesY: boolean };
export type Item = { src: string; parts: Part[] };
export type System = { items: Item[]; params: string[]; names: string[] };

const OPS = /(<=|>=|<|>)/;
const clean = (s: string) => s.replace(/≤/g, '<=').replace(/≥/g, '>=').replace(/=</g, '<=').replace(/=>/g, '>=').replace(/&le;/g, '<=').replace(/&ge;/g, '>=');

/** Read one inequality per line, such as "x^2 + y^2 < 9" or "1 < x <= 3". Letters other than x and y become parameters (sliders). */
export function parseSystem(text: string): System {
  const lines = text.split(/\n|;/).map((s) => s.trim()).filter(Boolean);
  if (!lines.length) throw new IneqError('Type at least one inequality, for example x^2 + y^2 < 9.', 0);
  const raw: { src: string; segs: string[]; ops: string[] }[] = [];
  const pset: string[] = [];
  lines.forEach((ln, li) => {
    const s = clean(ln);
    if (/!=|≠/.test(s)) throw new IneqError(`Line ${li + 1}: "not equal" cannot be shaded as a region. Use < and > as two lines and the "any" (union) button.`, li);
    const bits = s.split(OPS).map((t) => t.trim());
    const segs: string[] = [], ops: string[] = [];
    bits.forEach((b, i) => (i % 2 ? ops.push(b) : segs.push(b)));
    if (ops.length < 1 || ops.length > 2) throw new IneqError(`Line ${li + 1}: write it with <, <=, > or >= (for example y > sin(x)). A chain such as 1 < x <= 3 is fine.`, li);
    if (segs.some((g) => !g)) throw new IneqError(`Line ${li + 1}: something is missing next to the < or > sign.`, li);
    if (ops.length === 2 && (ops[0][0] === '<') !== (ops[1][0] === '<')) throw new IneqError(`Line ${li + 1}: a chain must point one way, like 1 < x <= 3.`, li);
    for (const g of segs) {
      try { for (const v of variables(parse(g))) if (v !== 'x' && v !== 'y' && !pset.includes(v)) pset.push(v); }
      catch (e) { throw new IneqError(`Line ${li + 1}: ${e instanceof ExprError ? e.message : 'that could not be read.'}`, li); }
    }
    raw.push({ src: ln, segs, ops });
  });
  const names = ['x', 'y', ...pset];
  const items: Item[] = raw.map((r, li) => {
    const parts: Part[] = [];
    for (let k = 0; k < r.ops.length; k++) {
      const op = r.ops[k], L = r.segs[k], R = r.segs[k + 1];
      try {
        const a = compile(parse(L), names), b = compile(parse(R), names);
        const less = op[0] === '<';
        const usesY = variables(parse(L)).includes('y') || variables(parse(R)).includes('y');
        parts.push({ text: `${L} ${op === '<=' ? '≤' : op === '>=' ? '≥' : op} ${R}`, strict: op.length === 1, usesY, h: less ? (v) => b(v) - a(v) : (v) => a(v) - b(v) });
      } catch (e) { throw new IneqError(`Line ${li + 1}: ${e instanceof ExprError ? e.message : 'that could not be read.'}`, li); }
    }
    return { src: r.src, parts };
  });
  return { items, params: pset, names };
}

export const partHolds = (p: Part, v: ArrayLike<number>): boolean => { const h = p.h(v); return p.strict ? h > 0 : h >= 0; };
export const itemHolds = (it: Item, v: ArrayLike<number>) => it.parts.every((p) => partHolds(p, v));

/* ------------------------------------------------------------ linear systems */

export type Lin = { A: number; B: number; C: number; strict: boolean; text: string };
/** If h(x, y) = A x + B y + C for the given parameter values, return A, B, C; otherwise null. */
export function linearForm(h: (v: ArrayLike<number>) => number, params: number[]): { A: number; B: number; C: number } | null {
  const f = (x: number, y: number) => h([x, y, ...params]);
  const C = f(0, 0), A = f(1, 0) - C, B = f(0, 1) - C;
  if (![A, B, C].every(Number.isFinite)) return null;
  for (const [x, y] of [[2.5, -1.5], [-3.25, 4.75], [7, 11], [-0.5, 0.25]]) { const d = f(x, y) - (A * x + B * y + C); if (!(Math.abs(d) <= 1e-9 * (1 + Math.abs(A * x + B * y + C)))) return null; }
  return { A, B, C };
}
export function linearSystem(sys: System, params: number[]): Lin[] | null {
  const out: Lin[] = [];
  for (const it of sys.items) for (const p of it.parts) { const l = linearForm(p.h, params); if (!l) return null; out.push({ ...l, strict: p.strict, text: p.text }); }
  return out;
}

type Pt = [number, number];
function clip(poly: Pt[], A: number, B: number, C: number): Pt[] {
  const out: Pt[] = [], n = poly.length; if (!n) return out;
  const d = (p: Pt) => A * p[0] + B * p[1] + C;
  for (let i = 0; i < n; i++) {
    const p = poly[i], q = poly[(i + 1) % n], dp = d(p), dq = d(q);
    if (dp >= 0) out.push(p);
    if ((dp >= 0) !== (dq >= 0)) { const t = dp / (dp - dq); out.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]); }
  }
  return out;
}
const BIG = 1e6;
/** Snap a corner to the exact intersection of two of the lines that pass through it. */
function refine(p: Pt, lin: Lin[]): Pt {
  const near = lin.filter((l) => Math.abs(l.A * p[0] + l.B * p[1] + l.C) < 1e-6 * (1 + Math.abs(l.A) + Math.abs(l.B) + Math.abs(l.C)));
  let best: Pt = p, bd = 1e-12;
  for (let i = 0; i < near.length; i++) for (let j = i + 1; j < near.length; j++) {
    const a = near[i], b = near[j], det = a.A * b.B - b.A * a.B;
    if (Math.abs(det) > bd) { bd = Math.abs(det); best = [(-a.C * b.B + b.C * a.B) / det, (-a.A * b.C + b.A * a.C) / det]; }
  }
  return best;
}
export type Feasible = { empty: boolean; bounded: boolean; vertices: Pt[]; area: number; flat: boolean };
/** The convex region where all linear inequalities hold. */
export function feasible(lin: Lin[]): Feasible {
  let poly: Pt[] = [[-BIG, -BIG], [BIG, -BIG], [BIG, BIG], [-BIG, BIG]];
  for (const l of lin) { poly = clip(poly, l.A, l.B, l.C); if (!poly.length) break; }
  if (!poly.length) return { empty: true, bounded: true, vertices: [], area: 0, flat: false };
  // remove repeated vertices
  const v: Pt[] = []; for (const p0 of poly) { const p = Math.abs(p0[0]) < BIG * 0.99 && Math.abs(p0[1]) < BIG * 0.99 ? refine(p0, lin) : p0; if (!v.some((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < 1e-9 * (1 + Math.hypot(p[0], p[1])))) v.push(p); }
  let area = 0; for (let i = 0; i < v.length; i++) { const p = v[i], q = v[(i + 1) % v.length]; area += p[0] * q[1] - q[0] * p[1]; } area = Math.abs(area) / 2;
  const bounded = v.every((p) => Math.abs(p[0]) < BIG * 0.99 && Math.abs(p[1]) < BIG * 0.99);
  const flat = bounded && area < 1e-9;
  const anyStrictActive = flat && lin.some((l) => l.strict && v.some((p) => Math.abs(l.A * p[0] + l.B * p[1] + l.C) < 1e-7 * (1 + Math.abs(l.A) + Math.abs(l.B) + Math.abs(l.C))));
  if (anyStrictActive) return { empty: true, bounded: true, vertices: [], area: 0, flat: false };
  return { empty: false, bounded, vertices: bounded ? v : v.filter((p) => Math.abs(p[0]) < BIG * 0.99 && Math.abs(p[1]) < BIG * 0.99), area: bounded ? area : Infinity, flat };
}

export type Optimum = { kind: 'none' | 'unbounded' | 'point' | 'edge'; point?: Pt; value?: number; sup?: boolean; active: number[] };
/** Best corner for c1 x + c2 y over the feasible region. `sup` is true when the best corner lies on a strict boundary (so it is not reached). */
export function optimise(lin: Lin[], f: Feasible, c1: number, c2: number, maximise: boolean): Optimum {
  if (f.empty) return { kind: 'none', active: [] };
  const sgn = maximise ? 1 : -1;
  let poly: Pt[] = [[-BIG, -BIG], [BIG, -BIG], [BIG, BIG], [-BIG, BIG]];
  for (const l of lin) poly = clip(poly, l.A, l.B, l.C);
  const val = (p: Pt) => sgn * (c1 * p[0] + c2 * p[1]);
  const fin = poly.filter((p) => Math.abs(p[0]) < BIG * 0.99 && Math.abs(p[1]) < BIG * 0.99), edge = poly.filter((p) => !fin.includes(p));
  const bestFin = fin.length ? Math.max(...fin.map(val)) : -Infinity, bestEdge = edge.length ? Math.max(...edge.map(val)) : -Infinity;
  const tol = 1e-9 * (1 + (Number.isFinite(bestFin) ? Math.abs(bestFin) : 0) + (Number.isFinite(bestEdge) ? Math.abs(bestEdge) : 0));
  if (bestEdge > bestFin + tol || !fin.length) return { kind: 'unbounded', active: [] };
  const finR = fin.map((p) => refine(p, lin)); const bests: Pt[] = []; for (const p of finR) if (val(p) >= bestFin - tol && !bests.some((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < 1e-7)) bests.push(p);
  const p = bests[0], active = lin.map((l, i) => (Math.abs(l.A * p[0] + l.B * p[1] + l.C) < 1e-7 * (1 + Math.abs(l.A) + Math.abs(l.B) + Math.abs(l.C)) ? i : -1)).filter((i) => i >= 0);
  const sup = active.some((i) => lin[i].strict);
  return { kind: bests.length > 1 ? 'edge' : 'point', point: p, value: c1 * p[0] + c2 * p[1], sup, active };
}

/** A number as a fraction, a square root, or a rounded decimal. */
export function pretty(r: number): string {
  if (!Number.isFinite(r)) return r > 0 ? '∞' : r < 0 ? '−∞' : '?';
  if (Math.abs(r) < 1e-12) return '0';
  const neg = r < 0 ? '−' : '', a = Math.abs(r);
  if (Math.abs(a - Math.round(a)) < 1e-9 * Math.max(1, a)) return neg + String(Math.round(a));
  for (let d = 2; d <= 1000; d++) { const n = Math.round(a * d); if (n > 0 && Math.abs(a - n / d) < 1e-10 * Math.max(1, a)) return `${neg}${n}/${d}`; }
  const s = a * a; if (Math.abs(s - Math.round(s)) < 1e-8 * Math.max(1, s) && s < 1e5) return `${neg}√${Math.round(s)}`;
  for (let d = 2; d <= 12; d++) { const q = (a * d) ** 2; if (Math.abs(q - Math.round(q)) < 1e-7 * Math.max(1, q) && q < 1e5) return `${neg}√${Math.round(q)}/${d}`; }
  return neg + String(+a.toPrecision(7));
}

/* ------------------------------------------------------------ number line */

export type Interval = { lo: number; hi: number; loClosed: boolean; hiClosed: boolean };
export type Crit = { x: number; kind: 'zero' | 'pole' | 'edge' };
export type Solved = { intervals: Interval[]; crit: Crit[]; tests: number[] };

const tol1 = 1e-9;
const holds1 = (parts: ((x: number) => number)[], strict: boolean[], x: number) => parts.every((h, i) => { const v = h(x); return Number.isFinite(v) && (strict[i] ? v > tol1 : v >= -tol1); });

/** Critical points of one function h on [-R, R]: zeros, poles and the edges of its domain. */
export function criticalPoints(h: (x: number) => number, R: number, n = 20000): Crit[] {
  const out: Crit[] = []; const xs = new Float64Array(n + 1), ys = new Float64Array(n + 1);
  for (let i = 0; i <= n; i++) { xs[i] = -R + (2 * R * i) / n; let v = NaN; try { v = h(xs[i]); } catch { /* undefined */ } ys[i] = v; }
  const fin = (v: number) => Number.isFinite(v);
  for (let i = 0; i < n; i++) {
    const a = ys[i], b = ys[i + 1];
    if (fin(a) && fin(b)) {
      if ((a < 0 && b > 0) || (a > 0 && b < 0) || a === 0) {
        let lo = xs[i], hi = xs[i + 1], flo = a;
        if (a === 0) { out.push({ x: lo, kind: 'zero' }); continue; }
        for (let k = 0; k < 100; k++) { const m = (lo + hi) / 2; const fm = h(m); if (!fin(fm)) break; if ((fm < 0) === (flo < 0)) { lo = m; flo = fm; } else hi = m; }
        const x = (lo + hi) / 2, fx = Math.max(Math.abs(h(lo)), Math.abs(h(hi)));
        out.push({ x, kind: fx > 1e4 ? 'pole' : 'zero' });
      } else if (i > 0 && fin(ys[i - 1]) && Math.abs(a) < Math.abs(ys[i - 1]) && Math.abs(a) <= Math.abs(b) && Math.abs(a) < 1e-3 * (1 + R)) {
        // a possible touching root (double root): refine the smallest |h|
        let lo = xs[i - 1], hi = xs[i + 1];
        for (let k = 0; k < 120; k++) { const m1 = lo + (hi - lo) / 3, m2 = hi - (hi - lo) / 3; if (Math.abs(h(m1)) < Math.abs(h(m2))) hi = m2; else lo = m1; }
        const x = (lo + hi) / 2; if (Math.abs(h(x)) < 1e-9) out.push({ x, kind: 'zero' });
      }
    } else if (fin(a) !== fin(b)) {
      let lo = xs[i], hi = xs[i + 1]; const loFin = fin(a);
      for (let k = 0; k < 100; k++) { const m = (lo + hi) / 2; let fm = NaN; try { fm = h(m); } catch { /* undefined */ } if (fin(fm) === loFin) lo = m; else hi = m; }
      const xe = loFin ? lo : hi; let he = NaN; try { he = h(xe); } catch { /* undefined */ }
      out.push({ x: xe, kind: Number.isFinite(he) && Math.abs(he) > 1e6 ? 'pole' : 'edge' });
    }
  }
  return out;
}

/** Solve inequalities in x alone. `items` is a list of inequalities, each a chain of parts that must all hold. */
export function solve1D(items: { h: (x: number) => number; strict: boolean }[][], mode: 'all' | 'any', R = 1000): Solved {
  const crit: Crit[] = [];
  for (const it of items) for (const p of it) for (const c of criticalPoints(p.h, R)) crit.push(c);
  crit.sort((a, b) => a.x - b.x);
  const cs: Crit[] = []; for (const c of crit) { const last = cs[cs.length - 1]; if (last && Math.abs(last.x - c.x) < 1e-9 * (1 + Math.abs(c.x))) { if (c.kind === 'pole') last.kind = 'pole'; } else cs.push({ ...c }); }
  const truth = (x: number) => { const t = items.map((it) => holds1(it.map((p) => p.h), it.map((p) => p.strict), x)); return mode === 'all' ? t.every(Boolean) : t.some(Boolean); };
  const tests: number[] = [];
  if (!cs.length) tests.push(0); else { tests.push(cs[0].x - 1); for (let i = 0; i + 1 < cs.length; i++) tests.push((cs[i].x + cs[i + 1].x) / 2); tests.push(cs[cs.length - 1].x + 1); }
  // sequence: piece0, point0, piece1, point1, ..., pieceK
  type El = { piece: boolean; t: boolean };
  const seq: El[] = [];
  tests.forEach((x, i) => { seq.push({ piece: true, t: truth(x) }); if (i < cs.length) seq.push({ piece: false, t: cs[i].kind === 'pole' ? false : truth(cs[i].x) }); });
  const intervals: Interval[] = [];
  let i = 0;
  while (i < seq.length) {
    if (!seq[i].t) { i++; continue; }
    let j = i; while (j + 1 < seq.length && seq[j + 1].t) j++;
    const first = seq[i], last = seq[j];
    const lo = first.piece ? (i === 0 ? -Infinity : cs[i / 2 - 1].x) : cs[(i - 1) / 2].x;
    const hi = last.piece ? (j / 2 >= cs.length ? Infinity : cs[j / 2].x) : cs[(j - 1) / 2].x;
    intervals.push({ lo, hi, loClosed: !first.piece, hiClosed: !last.piece });
    i = j + 1;
  }
  return { intervals, crit: cs, tests };
}

/** Interval notation, e.g. (−∞, −2) ∪ [1, 3]. */
export function intervalText(iv: Interval[]): string {
  if (!iv.length) return '∅ (no solution)';
  return iv.map((v) => {
    if (v.lo === v.hi) return `{${pretty(v.lo)}}`;
    return `${v.loClosed && Number.isFinite(v.lo) ? '[' : '('}${pretty(v.lo)}, ${pretty(v.hi)}${v.hiClosed && Number.isFinite(v.hi) ? ']' : ')'}`;
  }).join(' ∪ ');
}
