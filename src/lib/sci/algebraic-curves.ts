// Plane algebraic curves F(x, y) = 0: parsing, singular points (also complex and at infinity), classification, delta invariants,
// Newton polygon, Puiseux leading terms, genus, Bezout. Plain TypeScript, no DOM. Numerical (floating point), checked against known curves.

export type Cx = [number, number];
export type Terms = { i: number; j: number; c: number }[];
const cadd = (a: Cx, b: Cx): Cx => [a[0] + b[0], a[1] + b[1]];
const csub = (a: Cx, b: Cx): Cx => [a[0] - b[0], a[1] - b[1]];
const cmul = (a: Cx, b: Cx): Cx => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const cdiv = (a: Cx, b: Cx): Cx => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
const cabs = (a: Cx) => Math.hypot(a[0], a[1]);
const cexp = (t: number): Cx => [Math.cos(t), Math.sin(t)];
const ZERO: Cx = [0, 0], ONE: Cx = [1, 0];

// ---------- typed polynomial ----------
export const MAX_DEGREE = 8;
export class CurveError extends Error {}

/** Read a polynomial in x and y: "x^3 + y^3 - 3xy", "(x^2+y^2)^2 = 2(x^2-y^2)", "2x y", "x²". Whole-number powers only; division only by numbers. */
export function parsePoly(src: string): Terms {
  const text = src.replace(/[−–]/g, '-').replace(/[×·]/g, '*').replace(/\*\*/g, '^').replace(/²/g, '^2').replace(/³/g, '^3').replace(/⁴/g, '^4').trim();
  if (!text) throw new CurveError('Type an equation such as x^3 + y^3 = 3xy.');
  if (text.length > 400) throw new CurveError('That formula is too long.');
  const sides = text.split('=');
  if (sides.length > 2) throw new CurveError('Use one "=" sign at most.');
  const side = (s: string): Map<string, number> => {
    let pos = 0;
    const peek = () => { while (pos < s.length && s[pos] === ' ') pos++; return s[pos]; };
    const bad = (m: string): never => { throw new CurveError(m); };
    type P = Map<string, number>;
    const add = (a: P, b: P, sg = 1): P => { const r = new Map(a); for (const [k, v] of b) r.set(k, (r.get(k) || 0) + sg * v); return r; };
    const mul = (a: P, b: P): P => { const r: P = new Map(); for (const [k1, v1] of a) for (const [k2, v2] of b) { const [i1, j1] = k1.split(',').map(Number), [i2, j2] = k2.split(',').map(Number); const k = `${i1 + i2},${j1 + j2}`; r.set(k, (r.get(k) || 0) + v1 * v2); } return r; };
    const cst = (v: number): P => new Map([['0,0', v]]);
    const expr = (): P => { let t = term(); for (;;) { const c = peek(); if (c === '+') { pos++; t = add(t, term()); } else if (c === '-') { pos++; t = add(t, term(), -1); } else return t; } };
    const startsFactor = () => { const c = peek(); return c !== undefined && (/[0-9.xyXY(]/.test(c)); };
    const term = (): P => {
      let t = factor();
      for (;;) {
        const c = peek();
        if (c === '*') { pos++; t = mul(t, factor()); }
        else if (c === '/') { pos++; const d = factor(); if (d.size !== 1 || !d.has('0,0') || d.get('0,0') === 0) bad('You can divide by a number only (not by x or y).'); const q = d.get('0,0')!; t = new Map([...t].map(([k, v]) => [k, v / q])); }
        else if (startsFactor()) t = mul(t, factor());
        else return t;
      }
    };
    const factor = (): P => {
      const c = peek();
      if (c === '-') { pos++; return new Map([...factor()].map(([k, v]) => [k, -v])); }
      if (c === '+') { pos++; return factor(); }
      let base = atom();
      if (peek() === '^') {
        pos++; const m = /^\d+/.exec(s.slice(pos).trimStart());
        if (!m) bad('Powers must be whole numbers like x^2.');
        pos = s.indexOf(m![0], pos) + m![0].length;
        if (s[pos] === '.') bad('Powers must be whole numbers like x^2.');
        const e = Number(m![0]); if (e > 24) bad('That power is too big.');
        let r = cst(1); for (let k = 0; k < e; k++) { r = mul(r, base); if (r.size > 400) bad('That formula is too big.'); } base = r;
      }
      return base;
    };
    const atom = (): P => {
      const c = peek();
      if (c === '(') { pos++; const e = expr(); if (peek() !== ')') bad('A bracket is not closed.'); pos++; return e; }
      if (c === 'x' || c === 'X') { pos++; return new Map([['1,0', 1]]); }
      if (c === 'y' || c === 'Y') { pos++; return new Map([['0,1', 1]]); }
      const m = /^(\d+\.?\d*|\.\d+)(e[-+]?\d+)?/i.exec(s.slice(pos));
      if (m) { pos += m[0].length; return cst(Number(m[0])); }
      if (c === undefined) return bad('The formula stops too soon.');
      return bad(`I do not know what "${c}" means. Use x, y, numbers, + - * / ^ and brackets.`);
    };
    const r = expr();
    if (peek() !== undefined) bad(`Unexpected "${peek()}".`);
    return r;
  };
  let P = side(sides[0]);
  if (sides.length === 2) { const R = side(sides[1]); for (const [k, v] of R) P.set(k, (P.get(k) || 0) - v); }
  const out: Terms = [];
  let big = 0; for (const v of P.values()) big = Math.max(big, Math.abs(v));
  for (const [k, v] of P) { if (Math.abs(v) <= 1e-12 * big || v === 0) continue; const [i, j] = k.split(',').map(Number); out.push({ i, j, c: v }); }
  if (!out.length) throw new CurveError('That equation is always true (everything cancels). Type something with x and y in it.');
  const d = Math.max(...out.map((t) => t.i + t.j));
  if (d > MAX_DEGREE) throw new CurveError(`Degree ${d} is too high here: use degree ${MAX_DEGREE} or less.`);
  if (d === 0) throw new CurveError('That has no x or y in it, so it is not a curve.');
  return out.sort((a, b) => b.i + b.j - (a.i + a.j) || b.i - a.i);
}
export const degreeOf = (t: Terms) => Math.max(...t.map((a) => a.i + a.j));

/** Real value of F at (x, y). */
export function evalReal(t: Terms, x: number, y: number): number {
  let s = 0; for (const a of t) s += a.c * Math.pow(x, a.i) * Math.pow(y, a.j); return s;
}
export function dx(t: Terms): Terms { return t.filter((a) => a.i > 0).map((a) => ({ i: a.i - 1, j: a.j, c: a.c * a.i })); }
export function dy(t: Terms): Terms { return t.filter((a) => a.j > 0).map((a) => ({ i: a.i, j: a.j - 1, c: a.c * a.j })); }

/** Text for a polynomial, like x^3 + y^3 - 3xy. */
export function polyText(t: Terms): string {
  const f = (v: number) => { const r = Math.round(v * 1e6) / 1e6; return String(r); };
  let s = '';
  for (const a of [...t].sort((p, q) => q.i + q.j - (p.i + p.j) || q.i - p.i)) {
    const mono = (a.i ? 'x' + (a.i > 1 ? '^' + a.i : '') : '') + (a.j ? 'y' + (a.j > 1 ? '^' + a.j : '') : '');
    const c = Math.abs(a.c), cs = mono && Math.abs(c - 1) < 1e-12 ? '' : f(c);
    s += (s ? (a.c < 0 ? ' - ' : ' + ') : (a.c < 0 ? '-' : '')) + cs + mono;
  }
  return s || '0';
}

// ---------- dense complex polynomials in two variables ----------
type Dense = Cx[][]; // [i][j] coefficient of u^i v^j, size (d+1) x (d+1)
const dense = (d: number): Dense => Array.from({ length: d + 1 }, () => Array.from({ length: d + 1 }, () => [0, 0] as Cx));
function evalD(c: Dense, u: Cx, v: Cx): Cx {
  let r: Cx = ZERO;
  for (let i = c.length - 1; i >= 0; i--) { let s: Cx = ZERO; for (let j = c.length - 1; j >= 0; j--) s = cadd(cmul(s, v), c[i][j]); r = cadd(cmul(r, u), s); }
  return r;
}
const dU = (c: Dense): Dense => { const n = c.length, r = dense(n - 1); for (let i = 1; i < n; i++) for (let j = 0; j < n; j++) r[i - 1][j] = [c[i][j][0] * i, c[i][j][1] * i]; return r; };
const dV = (c: Dense): Dense => { const n = c.length, r = dense(n - 1); for (let i = 0; i < n; i++) for (let j = 1; j < n; j++) r[i][j - 1] = [c[i][j][0] * j, c[i][j][1] * j]; return r; };
function shiftPoly(c: Cx[], s: Cx): Cx[] { const a = c.map((z) => [z[0], z[1]] as Cx), n = a.length; for (let i = 0; i < n - 1; i++) for (let j = n - 2; j >= i; j--) a[j] = cadd(a[j], cmul(s, a[j + 1])); return a; }
/** p(u0 + a, v0 + b) as a polynomial in a, b. */
function shiftD(c: Dense, u0: Cx, v0: Cx): Dense {
  const n = c.length, r = dense(n - 1);
  for (let j = 0; j < n; j++) { const col = shiftPoly(c.map((row) => row[j]), u0); for (let i = 0; i < n; i++) r[i][j] = col[i]; }
  for (let i = 0; i < n; i++) { const row = shiftPoly(r[i], v0); for (let j = 0; j < n; j++) r[i][j] = row[j]; }
  return r;
}
/** Turn the axes: a = cos t * s - sin t * u, b = sin t * s + cos t * u. */
function rotateD(c: Dense, th: number): Dense {
  const n = c.length, ca = Math.cos(th), sa = Math.sin(th);
  const pw = (l: Cx[], k: number): Dense => { let r = dense(n - 1); r[0][0] = ONE; for (let q = 0; q < k; q++) { const nr = dense(n - 1); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { if (cabs(r[i][j]) === 0) continue; if (i + 1 < n) nr[i + 1][j] = cadd(nr[i + 1][j], cmul(r[i][j], l[0])); if (j + 1 < n) nr[i][j + 1] = cadd(nr[i][j + 1], cmul(r[i][j], l[1])); } r = nr; } return r; };
  const A: Dense[] = [], B: Dense[] = [];
  for (let k = 0; k < n; k++) { A.push(pw([[ca, 0], [-sa, 0]], k)); B.push(pw([[sa, 0], [ca, 0]], k)); }
  const out = dense(n - 1);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const cij = c[i][j]; if (cabs(cij) === 0) continue;
    for (let p = 0; p < n; p++) for (let q = 0; q < n; q++) {
      if (p + q > n - 1) continue; // total degree stays <= d
      for (let p2 = 0; p2 < n; p2++) for (let q2 = 0; q2 < n; q2++) { const x = A[i][p][q], y = B[j][p2][q2]; if (cabs(x) === 0 || cabs(y) === 0) continue; if (p + p2 >= n || q + q2 >= n) continue; out[p + p2][q + q2] = cadd(out[p + p2][q + q2], cmul(cij, cmul(x, y))); }
    }
  }
  return out;
}

// ---------- charts of the projective plane ----------
/** Chart 0: Z = 1 (x, y); chart 1: Y = 1 (x, z); chart 2: X = 1 (y, z). F homogenised to degree d. */
export function chartPoly(t: Terms, d: number, chart: number): Dense {
  const D = dense(d);
  for (const a of t) { const k = d - a.i - a.j; const [p, q] = chart === 0 ? [a.i, a.j] : chart === 1 ? [a.i, k] : [a.j, k]; D[p][q] = cadd(D[p][q], [a.c, 0]); }
  return D;
}
/** Chart coordinates -> homogeneous (X, Y, Z). */
export const toProj = (chart: number, u: Cx, v: Cx): [Cx, Cx, Cx] => chart === 0 ? [u, v, ONE] : chart === 1 ? [u, ONE, v] : [ONE, u, v];

/** A projective point scaled so its largest coordinate is 1 and real if it can be: [X, Y, Z]. */
export function normalise(p: [Cx, Cx, Cx]): [Cx, Cx, Cx] {
  let mx = 0; for (let i = 0; i < 3; i++) mx = Math.max(mx, cabs(p[i]));
  let k = 0; while (cabs(p[k]) < mx * (1 - 1e-6)) k++;
  const s = p[k]; return p.map((z) => cdiv(z, s)) as [Cx, Cx, Cx];
}
/** Which chart to look at a normalised point in, and its coordinates there. */
function chartOf(p: [Cx, Cx, Cx]): { ch: number; u: Cx; v: Cx } {
  const ch = cabs(p[2]) >= 0.2 ? 0 : cabs(p[1]) >= cabs(p[0]) ? 1 : 2;
  return ch === 0 ? { ch, u: cdiv(p[0], p[2]), v: cdiv(p[1], p[2]) } : ch === 1 ? { ch, u: cdiv(p[0], p[1]), v: cdiv(p[2], p[1]) } : { ch, u: cdiv(p[1], p[0]), v: cdiv(p[2], p[0]) };
}
/** Real representative (when there is one) as plain numbers, the point at infinity flag included. */
function realInfo(p: [Cx, Cx, Cx]): { real: boolean; inf: boolean; x: number; y: number } {
  const q = realPhase(p), real = q.every((z) => Math.abs(z[1]) < 1e-7), inf = cabs(p[2]) < 1e-7;
  return { real, inf, x: real && !inf ? cdiv(q[0], q[2])[0] + 0 : NaN, y: real && !inf ? cdiv(q[1], q[2])[0] + 0 : NaN };
}
const sameProj = (a: [Cx, Cx, Cx], b: [Cx, Cx, Cx], tol: number) => {
  // the cross product of two representatives is zero exactly when they are the same projective point
  const cr = [csub(cmul(a[1], b[2]), cmul(a[2], b[1])), csub(cmul(a[2], b[0]), cmul(a[0], b[2])), csub(cmul(a[0], b[1]), cmul(a[1], b[0]))];
  const n = (v: Cx[]) => Math.sqrt(v.reduce((s, z) => s + z[0] * z[0] + z[1] * z[1], 0));
  return n(cr) < tol * n(a) * n(b);
};

// ---------- polynomial roots (Aberth-Ehrlich, Bini starting points) ----------
function polyVal(c: Cx[], z: Cx): [Cx, Cx] { let p: Cx = ZERO, dp: Cx = ZERO; for (let i = c.length - 1; i >= 0; i--) { dp = cadd(cmul(dp, z), p); p = cadd(cmul(p, z), c[i]); } return [p, dp]; }
/** All roots of c[0] + c[1] z + ... (complex coefficients), n of them for degree n. `start` (n values) warm-starts the iteration. */
export function polyRoots(c0: Cx[], start?: Cx[]): Cx[] {
  const c = c0.slice(); const big = Math.max(...c.map(cabs), 1e-300);
  while (c.length > 1 && cabs(c[c.length - 1]) < 1e-15 * big) c.pop();
  const n = c.length - 1;
  if (n < 1) return [];
  let w: Cx[] = [];
  if (start && start.length === n) w = start.map((z) => [z[0], z[1]] as Cx);
  else {
    const pts = c.map((a, k) => [k, cabs(a) > 0 ? Math.log(cabs(a)) : -Infinity] as [number, number]).filter((p) => p[1] > -Infinity);
    const hull: [number, number][] = [];
    for (const p of pts) { while (hull.length >= 2) { const [a, b] = [hull[hull.length - 2], hull[hull.length - 1]]; if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) >= 0) hull.pop(); else break; } hull.push(p); }
    for (let q = 0; q < hull[0][0]; q++) w.push([0, 0]);
    for (let h = 1; h < hull.length; h++) { const k = hull[h][0] - hull[h - 1][0], r = Math.exp((hull[h - 1][1] - hull[h][1]) / k); for (let q = 0; q < k; q++) { const ang = (2 * Math.PI * q) / k + 0.4 + h * 0.7; w.push([r * Math.cos(ang), r * Math.sin(ang)]); } }
    if (w.length !== n) w = Array.from({ length: n }, (_, q) => [Math.cos(0.5 + q * 2.399), Math.sin(0.5 + q * 2.399)] as Cx);
  }
  for (let it = 0; it < 300; it++) {
    let worst = 0;
    for (let i = 0; i < n; i++) {
      const [p, dp] = polyVal(c, w[i]);
      if (cabs(p) === 0) continue;
      const ratio = cabs(dp) === 0 ? ([1e-3, 1e-3] as Cx) : cdiv(p, dp);
      let s: Cx = ZERO; for (let j = 0; j < n; j++) if (j !== i) { const d = csub(w[i], w[j]); s = cadd(s, cabs(d) === 0 ? [1e6, 0] : cdiv(ONE, d)); }
      const den = csub(ONE, cmul(ratio, s)), step = cabs(den) < 1e-300 ? ratio : cdiv(ratio, den);
      w[i] = csub(w[i], step);
      worst = Math.max(worst, cabs(step) / Math.max(cabs(w[i]), 1e-300));
    }
    if (worst < 1e-14) break;
  }
  return w;
}

// ---------- random numbers ----------
function rng(seed: number) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// ---------- solving two equations in a chart by Newton from many complex starts ----------
type Pt = [Cx, Cx, Cx]; // normalised homogeneous point
function newton2(f1: Dense, f2: Dense, u: Cx, v: Cx, iters = 500): { u: Cx; v: Cx; ok: boolean } {
  const a = dU(f1), b = dV(f1), c = dU(f2), d = dV(f2);
  for (let k = 0; k < iters; k++) {
    const F1 = evalD(f1, u, v), F2 = evalD(f2, u, v);
    const A = evalD(a, u, v), B = evalD(b, u, v), C = evalD(c, u, v), D = evalD(d, u, v);
    const det = csub(cmul(A, D), cmul(B, C));
    if (cabs(det) < 1e-300) break;
    const du = cdiv(csub(cmul(D, F1), cmul(B, F2)), det), dv = cdiv(csub(cmul(A, F2), cmul(C, F1)), det);
    u = csub(u, du); v = csub(v, dv);
    if (!Number.isFinite(u[0] + u[1] + v[0] + v[1]) || cabs(u) > 1e6 || cabs(v) > 1e6) return { u, v, ok: false };
    if (cabs(du) + cabs(dv) < 1e-13 * (1 + cabs(u) + cabs(v))) break;
  }
  return { u, v, ok: true };
}
const scaleOf = (H: Dense, u: Cx, v: Cx) => { let s = 0; const r = Math.max(1, cabs(u), cabs(v)); for (let i = 0; i < H.length; i++) for (let j = 0; j < H.length; j++) s += cabs(H[i][j]) * Math.pow(r, i + j); return s || 1; };

/** Solutions (u, v) of f1 = f2 = 0 in each of the 3 charts, from `starts` random complex starting points in each; merged as projective points. */
function solveProjective(polys1: Dense[], polys2: Dense[], starts: number, tolRel: number, seed = 1): Pt[] {
  const out: Pt[] = [], R = rng(seed);
  for (let ch = 0; ch < 3; ch++) {
    for (let s = 0; s < starts; s++) {
      const rad = 0.2 + 3 * R();
      const u0: Cx = [rad * Math.cos(6.2832 * R()), rad * Math.sin(6.2832 * R())], v0: Cx = [3 * (R() - 0.5) * 2, 3 * (R() - 0.5) * 2];
      const r = newton2(polys1[ch], polys2[ch], s % 5 === 0 ? [u0[0], 0] : u0, s % 5 === 0 ? [v0[0], 0] : v0);
      if (!r.ok) continue;
      // accept when all equations of the chart are zero here
      const sc1 = scaleOf(polys1[ch], r.u, r.v), sc2 = scaleOf(polys2[ch], r.u, r.v);
      if (cabs(evalD(polys1[ch], r.u, r.v)) > tolRel * sc1 || cabs(evalD(polys2[ch], r.u, r.v)) > tolRel * sc2) continue;
      const p = normalise(toProj(ch, r.u, r.v));
      if (out.some((q) => sameProj(p, q, 3e-3))) continue;
      out.push(p);
    }
  }
  return out;
}

// ---------- singular points ----------
export type Branch = { exponent: [number, number]; coeff: Cx; count: number };
export type Singular = {
  point: [Cx, Cx, Cx];            // projective, normalised
  x: number; y: number;           // affine coordinates (NaN at infinity)
  atInfinity: boolean; real: boolean;
  multiplicity: number;
  delta: number; deltaExact: boolean;
  branches: number;               // r = number of branches
  kind: string;                   // node, cusp, tacnode, isolated point, ...
  tangents: { slope: number; im?: number; real: boolean; vertical: boolean }[];
  tangentCone: string;
};

/** All singular points of F = 0 in the complex projective plane (so also the complex ones and those at infinity). */
export function singularPoints(t: Terms, starts = 160): { points: Pt[]; many: boolean } {
  const d = degreeOf(t), polys = [0, 1, 2].map((c) => chartPoly(t, d, c));
  // singular: H_u = H_v = 0 (and H = 0); solve the two derivative equations, then check H
  const pts: Pt[] = [], R = rng(11);
  for (let ch = 0; ch < 3; ch++) {
    const H = polys[ch], hu = dU(H), hv = dV(H);
    // starts: random complex ones, plus (chart 1) the points of the curve on the line at infinity, where singular points at infinity must lie
    const first: [Cx, Cx][] = [];
    if (ch === 1) { const line: Cx[] = []; for (let i = 0; i <= d; i++) line.push(H[i][0]); for (const z of polyRoots(line)) first.push([z, [0, 0]]); }
    if (ch === 2) first.push([[0, 0], [0, 0]]);
    for (let s = 0; s < starts + first.length; s++) {
      let u: Cx, v: Cx;
      if (s < first.length) [u, v] = first[s];
      else {
        const rad = 0.1 + 3 * R();
        u = [rad * Math.cos(6.2832 * R()), rad * Math.sin(6.2832 * R())]; v = [6 * (R() - 0.5), 6 * (R() - 0.5)];
        if (s % 4 === 0) { u = [u[0], 0]; v = [v[0], 0]; }
      }
      const r = newton2(hu, hv, u, v, 400); if (!r.ok) continue;
      if (ch === 0 && (cabs(r.u) > 40 || cabs(r.v) > 40)) continue; // belongs to the charts at infinity
      const sc = scaleOf(H, r.u, r.v);
      if (cabs(evalD(H, r.u, r.v)) > 1e-9 * sc || cabs(evalD(hu, r.u, r.v)) > 1e-8 * sc || cabs(evalD(hv, r.u, r.v)) > 1e-8 * sc) continue;
      const p = normalise(toProj(ch, r.u, r.v));
      if (pts.some((q) => sameProj(p, q, 3e-3))) continue;
      pts.push(p);
      if (pts.length > d * d) return { points: pts, many: true };
    }
  }
  return { points: pts, many: pts.length > (d * (d - 1)) / 2 };
}

function snap(x: number): number {
  if (Math.abs(x) < 1e-9) return 0;
  for (const q of [1, 2, 3, 4, 5, 6, 8, 10, 12]) { const r = Math.round(x * q) / q; if (Math.abs(x - r) < 1e-7 * Math.max(1, Math.abs(x))) return r; }
  return x;
}

type Local = { G: Dense; m: number; axes: 'xy' | 'yx' | 'rot' };
const nonzero = (c: Cx, scale: number) => cabs(c) > 1e-9 * scale;
function cleanLocal(G: Dense): { G: Dense; m: number } {
  let big = 0; for (const row of G) for (const c of row) big = Math.max(big, cabs(c));
  const H = dense(G.length - 1); let m = Infinity;
  for (let i = 0; i < G.length; i++) for (let j = 0; j < G.length; j++) if (nonzero(G[i][j], big)) { H[i][j] = G[i][j]; m = Math.min(m, i + j); }
  return { G: H, m };
}
/** Smallest power of v in G(0, v), or Infinity. */
const orderInV = (G: Dense) => { for (let j = 0; j < G.length; j++) if (cabs(G[0][j]) > 0) return j; return Infinity; };
const swapD = (G: Dense): Dense => G.map((_, i) => G.map((_, j) => G[j][i]));

/** Roots near 0 of G(e, v) = 0 for small e (complex), the m smallest of the polynomial in v, ordered by size. */
function smallRoots(G: Dense, e: Cx, m: number, start?: Cx[]): Cx[] {
  const n = G.length, coef: Cx[] = [];
  for (let j = 0; j < n; j++) { let s: Cx = ZERO, pw: Cx = ONE; for (let i = 0; i < n; i++) { s = cadd(s, cmul(G[i][j], pw)); pw = cmul(pw, e); } coef.push(s); }
  const all = polyRoots(coef, start);
  return all.sort((p, q) => cabs(p) - cabs(q)).slice(0, m);
}
function allRoots(G: Dense, e: Cx, start?: Cx[]): Cx[] {
  const n = G.length, coef: Cx[] = [];
  for (let j = 0; j < n; j++) { let s: Cx = ZERO, pw: Cx = ONE; for (let i = 0; i < n; i++) { s = cadd(s, cmul(G[i][j], pw)); pw = cmul(pw, e); } coef.push(s); }
  return polyRoots(coef, start);
}

/** log of the product of |t_i - t_j| over ordered pairs i != j. */
const logDisc = (r: Cx[]) => { let s = 0; for (let i = 0; i < r.length; i++) for (let j = 0; j < r.length; j++) if (i !== j) s += Math.log(Math.max(cabs(csub(r[i], r[j])), 1e-300)); return s; };

/**
 * Local invariants at the origin of a cleaned local polynomial G(a, b) of multiplicity m, in axes where the b-axis is not tangent:
 * dord = order of vanishing of the discriminant of the m small roots, r = number of branches (cycles of the roots as e turns once round 0).
 */
function localInvariants(G: Dense, m: number): { dord: number; r: number; cycles: number[]; dordRaw: number } {
  // slope of log disc against log e at a few small e; use the smallest scales that the double precision still resolves
  let best = NaN, raw = NaN;
  for (const e0 of [4e-3, 2e-3, 1e-3]) {
    const r1 = smallRoots(G, [e0, 0], m), r2 = smallRoots(G, [e0 / 2, 0], m);
    const slope = (logDisc(r1) - logDisc(r2)) / Math.log(2);
    best = Math.round(slope); raw = slope;
    if (Math.abs(slope - best) < 0.12) break;
  }
  // monodromy: follow all roots of G(e0 exp(i phi), .) as phi goes 0 -> 2 pi
  const e0 = 1e-3, N = 480;
  let cur = allRoots(G, [e0, 0]);
  const first = cur.map((z) => [z[0], z[1]] as Cx);
  for (let k = 1; k <= N; k++) cur = allRoots(G, cmul([e0, 0], cexp((2 * Math.PI * k) / N)), cur);
  const order = first.map((z, i) => i).sort((p, q) => cabs(first[p]) - cabs(first[q])).slice(0, m);
  const perm = order.map((i) => { let b = 0, bd = Infinity; for (let j = 0; j < cur.length; j++) { const dd = cabs(csub(cur[j], first[i])); if (dd < bd) { bd = dd; b = j; } } return b; });
  const idx = new Map<number, number>(); order.forEach((o, k) => idx.set(o, k));
  const seen = new Array(m).fill(false), cycles: number[] = [];
  for (let k = 0; k < m; k++) { if (seen[k]) continue; let len = 0, c = k; while (!seen[c]) { seen[c] = true; len++; const nxt = idx.get(perm[c]); if (nxt === undefined) break; c = nxt; } cycles.push(len); }
  return { dord: best, r: cycles.length, cycles, dordRaw: raw };
}

/** Newton polygon of the local polynomial (power of x across, power of y up): the support, and the lower hull from (0, n) to (k, 0). */
export function newtonPolygon(G: Dense): { support: [number, number][]; hull: [number, number][]; edges: { from: [number, number]; to: [number, number]; exponent: [number, number]; length: number; roots: Cx[] }[] } {
  let big = 0; for (const row of G) for (const c of row) big = Math.max(big, cabs(c));
  const sup: [number, number][] = [];
  for (let i = 0; i < G.length; i++) for (let j = 0; j < G.length; j++) if (nonzero(G[i][j], big)) sup.push([i, j]);
  let n = Infinity, k = Infinity;
  for (const [i, j] of sup) { if (i === 0) n = Math.min(n, j); if (j === 0) k = Math.min(k, i); }
  if (!Number.isFinite(n) || !Number.isFinite(k)) return { support: sup, hull: [], edges: [] };
  // points with i <= k and j <= n, sorted by i; lower hull from (0, n) to (k, 0)
  const cand = sup.filter(([i, j]) => i <= k && j <= n).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const hull: [number, number][] = [];
  for (const p of cand) { while (hull.length >= 2) { const [a, b] = [hull[hull.length - 2], hull[hull.length - 1]]; if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) <= 0) hull.pop(); else break; } if (hull.length && hull[hull.length - 1][0] === p[0]) continue; hull.push(p); }
  const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
  const edges = [];
  for (let h = 1; h < hull.length; h++) {
    const [i1, j1] = hull[h - 1], [i2, j2] = hull[h]; if (j1 <= j2) continue;
    const dI = i2 - i1, dJ = j1 - j2, g = gcd(dI, dJ), p = dI / g, q = dJ / g; // y ~ b x^(p/q)
    const L = g, cs: Cx[] = [];
    for (let s = 0; s <= L; s++) cs.push(G[i1 + s * p][j1 - s * q]); // c_s of the points on the edge, in order of decreasing j
    // Phi(w) = sum c_s w^(L - s); w = b^q
    const poly = cs.map((_, a) => cs[L - a]);
    edges.push({ from: [i1, j1] as [number, number], to: [i2, j2] as [number, number], exponent: [p, q] as [number, number], length: L, roots: polyRoots(poly) });
  }
  return { support: sup, hull, edges };
}

/** Axes in which the second axis is not tangent (so G(0, v) starts at v^m); falls back to a slight rotation. */
function chooseAxes(G0: Dense, m: number): Local {
  if (orderInV(G0) === m) return { G: G0, m, axes: 'xy' };
  const sw = swapD(G0); if (orderInV(sw) === m) return { G: sw, m, axes: 'yx' };
  return { G: cleanLocal(rotateD(G0, 0.4115)).G, m, axes: 'rot' };
}

export type Analysis = Singular & {
  polygon: ReturnType<typeof newtonPolygon>;
  axes: 'xy' | 'yx' | 'rot';
  branchTypes: { cycle: number }[];
  puiseux: { text: string; exponent: [number, number]; coeff: Cx }[];
};

/** Full local analysis at a projective point of the curve (singular or not). */
export function analyse(t: Terms, p: [Cx, Cx, Cx]): Analysis {
  const d = degreeOf(t);
  let { ch, u: u0, v: v0 } = chartOf(p);
  // snap to simple rationals when that is exact
  const H = chartPoly(t, d, ch);
  const trySnap = (): [Cx, Cx] => { const a: Cx = [snap(u0[0]), snap(u0[1])], b: Cx = [snap(v0[0]), snap(v0[1])]; const sc = scaleOf(H, a, b); const hu = dU(H), hv = dV(H); if (cabs(evalD(H, a, b)) < 1e-13 * sc && cabs(evalD(hu, a, b)) < 1e-13 * sc && cabs(evalD(hv, a, b)) < 1e-13 * sc) return [a, b]; return [u0, v0]; };
  [u0, v0] = trySnap();
  const pp = normalise(toProj(ch, u0, v0));
  const G0 = cleanLocal(shiftD(H, u0, v0));
  const m = G0.m;
  const { real, inf: atInfinity, x, y } = realInfo(pp);
  // tangent cone
  const cone: Cx[] = []; for (let i = 0; i <= m; i++) cone.push(G0.G[i][m - i]);
  // as a polynomial in s with b = s a: sum_i g_{i,m-i} s^(m-i)  -> coefficients indexed by power of s
  const sPoly: Cx[] = []; for (let k = 0; k <= m; k++) sPoly.push(cone[m - k]);
  let vertical = 0; { const sp = sPoly.slice(); while (sp.length > 1 && cabs(sp[sp.length - 1]) < 1e-9 * Math.max(...sPoly.map(cabs))) { sp.pop(); vertical++; } }
  const sp = sPoly.slice(0, m + 1 - vertical);
  const sRoots = sp.length > 1 ? polyRoots(sp) : [];
  const tangents = sRoots.map((z) => ({ slope: z[0], im: z[1], real: Math.abs(z[1]) < 1e-5 * Math.max(1, Math.abs(z[0])), vertical: false }));
  for (let k = 0; k < vertical; k++) tangents.push({ slope: Infinity, im: 0, real: true, vertical: true });
  // distinct tangent directions
  const dist: typeof tangents = [];
  for (const q of tangents) if (!dist.some((o) => (o.vertical && q.vertical) || (!o.vertical && !q.vertical && Math.hypot(o.slope - q.slope, o.im - q.im) < 1e-4 * Math.max(1, Math.abs(q.slope))))) dist.push(q);
  const tcText = coneText(cone, m);
  // delta from local invariants in generic axes
  let invs = { dord: 0, r: 1, cycles: [1], dordRaw: 0 }, deltaExact = true, delta = 0;
  if (m >= 2) {
    let ok = false;
    for (const th of [0.4115, 0.7331, 1.1, 0.2]) { const R = cleanLocal(rotateD(G0.G, th)); if (orderInV(R.G) === m) { invs = localInvariants(R.G, m); ok = true; break; } }
    const twoDelta = invs.dord - m + invs.r; delta = twoDelta / 2; deltaExact = ok && Math.abs(invs.dordRaw - invs.dord) < 0.2 && Number.isInteger(delta);
    if (!Number.isInteger(delta)) { delta = Math.round(delta); deltaExact = false; }
  } else invs = { dord: 0, r: 1, cycles: [1], dordRaw: 0 };
  // isolated real point: no real roots near the point for small real e of either sign (generic axes)
  let isolated = false;
  if (real && m >= 2) {
    const R = cleanLocal(rotateD(G0.G, 0.4115));
    if (orderInV(R.G) === m) { isolated = true; for (const e of [2e-3, -2e-3, 1e-3, -1e-3]) { const rr = smallRoots(R.G, [e, 0], m); if (rr.some((z) => Math.abs(z[1]) < 1e-7 * Math.max(1e-12, Math.abs(z[0])) + 1e-13)) { isolated = false; break; } } }
  }
  const kind = classify(m, dist, invs.r, delta, isolated, real, sPoly);
  const ax = chooseAxes(G0.G, m);
  const polygon = newtonPolygon(ax.G);
  const puiseux: Analysis['puiseux'] = [];
  for (const e of polygon.edges) for (const w of e.roots) {
    const [pp, qq] = e.exponent; const mag = Math.pow(cabs(w), 1 / qq), ang = Math.atan2(w[1], w[0]) / qq; const b: Cx = [mag * Math.cos(ang), mag * Math.sin(ang)];
    puiseux.push({ text: '', exponent: [pp, qq], coeff: b });
  }
  return { point: p, x, y, atInfinity, real, multiplicity: m, delta, deltaExact, branches: invs.r, kind, tangents: dist, tangentCone: tcText, polygon, axes: ax.axes, branchTypes: invs.cycles.map((c) => ({ cycle: c })), puiseux };
}

function coneText(cone: Cx[], m: number): string {
  const r4 = (v: number) => String(Math.round(v * 1e4) / 1e4);
  let out = '';
  for (let i = m; i >= 0; i--) {
    const z = cone[i]; if (cabs(z) < 1e-9) continue;
    const mono = (i ? 'a' + (i > 1 ? '^' + i : '') : '') + (m - i ? 'b' + (m - i > 1 ? '^' + (m - i) : '') : '');
    let co: string, neg = false;
    if (Math.abs(z[1]) < 1e-9) { neg = z[0] < 0; const a = Math.abs(z[0]); co = Math.abs(a - 1) < 1e-9 ? '' : r4(a); } else { co = `(${r4(z[0])}${z[1] < 0 ? '' : '+'}${r4(z[1])}i)`; }
    out += (out ? (neg ? ' - ' : ' + ') : (neg ? '-' : '')) + co + mono;
  }
  return out || '0';
}

function classify(m: number, tangents: { slope: number; im?: number; real: boolean; vertical: boolean }[], r: number, delta: number, isolated: boolean, real: boolean, _s: Cx[]): string {
  const cplx = real ? '' : 'complex ';
  if (m === 1) return 'smooth point';
  if (m === 2) {
    if (tangents.length >= 2) return isolated ? 'isolated point (acnode)' : cplx + 'node';
    // double tangent line
    if (r === 1 && delta === 1) return cplx + 'cusp';
    if (r === 2 && delta === 2) return isolated ? 'isolated point (tacnode type)' : cplx + 'tacnode';
    const k = r === 2 ? 2 * delta - 1 : 2 * delta;
    return `${cplx}higher singularity A${k} (${r} branch${r === 1 ? '' : 'es'}, delta ${delta})`;
  }
  if (r === m && delta === (m * (m - 1)) / 2 && tangents.length === m) return `${cplx}ordinary ${m}-fold point`;
  return `${cplx}${m}-fold point (${r} branch${r === 1 ? '' : 'es'}, delta ${delta})`;
}

export type CurveReport = {
  degree: number;
  pa: number; deltaTotal: number; genus: number;
  singular: Analysis[];
  many: boolean;
  deltaExact: boolean;
  realSingular: Analysis[];
};

/** True when F has a repeated factor (a piece of the curve counted twice): a random line through it meets it in a double root. */
export function hasRepeatedFactor(t: Terms): boolean {
  const d = degreeOf(t), R = rng(99);
  for (let k = 0; k < 2; k++) {
    const a = 0.3 + R(), b = 0.2 + R(), co: Cx[] = Array.from({ length: d + 1 }, () => [0, 0] as Cx);
    for (const q of t) { // x^i (a x + b)^j
      let poly: number[] = [1]; for (let r = 0; r < q.j; r++) { const nx = new Array(poly.length + 1).fill(0); for (let u = 0; u < poly.length; u++) { nx[u] += poly[u] * b; nx[u + 1] += poly[u] * a; } poly = nx; }
      for (let u = 0; u < poly.length; u++) co[u + q.i][0] += q.c * poly[u];
    }
    const roots = polyRoots(co);
    for (let i = 0; i < roots.length; i++) for (let j = i + 1; j < roots.length; j++) if (cabs(csub(roots[i], roots[j])) < 1e-5 * Math.max(1, cabs(roots[i]))) return true;
  }
  return false;
}

/** Everything about the curve: singular points with invariants, the arithmetic genus (d-1)(d-2)/2 and the genus after subtracting every delta. */
export function report(t: Terms): CurveReport {
  const d = degreeOf(t), pa = ((d - 1) * (d - 2)) / 2 + 0;
  const { points, many: m0 } = singularPoints(t);
  const many = m0 || hasRepeatedFactor(t);
  if (many) return { degree: d, pa, deltaTotal: NaN, genus: NaN, singular: [], many: true, deltaExact: false, realSingular: [] };
  const singular = points.map((p) => analyse(t, p)).filter((a) => a.multiplicity >= 2);
  singular.sort((a, b) => Number(b.real && !a.atInfinity) - Number(a.real && !b.atInfinity) || (isFinite(a.x) && isFinite(b.x) ? a.x - b.x || a.y - b.y : 0));
  const deltaTotal = singular.reduce((s, a) => s + a.delta, 0);
  return { degree: d, pa, deltaTotal, genus: pa - deltaTotal, singular, many: false, deltaExact: singular.every((a) => a.deltaExact), realSingular: singular.filter((a) => a.real && !a.atInfinity) };
}

// ---------- Bezout ----------
export type Meeting = { point: [Cx, Cx, Cx]; multiplicity: number; real: boolean; atInfinity: boolean; x: number; y: number };
export type BezoutReport = { d1: number; d2: number; bound: number; counted: number; real: number; realFinite: number; atInfinity: number; complex: number; points: Meeting[]; shared: boolean };

/** Intersection of two curves F = 0 and G = 0 in the complex projective plane, each point with its multiplicity. */
/** True when F = 0 and G = 0 share a whole piece of curve (a random line meets F at points where G is also zero). */
export function shareComponent(f: Terms, g: Terms): boolean {
  const d = degreeOf(f), R = rng(77), a = 0.3 + R(), b = 0.2 + R(), co: Cx[] = Array.from({ length: d + 1 }, () => [0, 0] as Cx);
  for (const q of f) { let poly: number[] = [1]; for (let r = 0; r < q.j; r++) { const nx = new Array(poly.length + 1).fill(0); for (let u = 0; u < poly.length; u++) { nx[u] += poly[u] * b; nx[u + 1] += poly[u] * a; } poly = nx; } for (let u = 0; u < poly.length; u++) co[u + q.i][0] += q.c * poly[u]; }
  const gd = degreeOf(g);
  for (const x of polyRoots(co)) {
    const y = cadd(cmul([a, 0], x), [b, 0]); let val: Cx = ZERO, sc = 0;
    for (const q of g) { const term = cmul([q.c, 0], cmul(cpow(x, q.i), cpow(y, q.j))); val = cadd(val, term); sc += Math.abs(q.c) * Math.pow(Math.max(1, cabs(x), cabs(y)), q.i + q.j); }
    if (cabs(val) < 1e-8 * sc) return true;
  }
  void gd; return false;
}
function cpow(z: Cx, n: number): Cx { let r: Cx = ONE; for (let i = 0; i < n; i++) r = cmul(r, z); return r; }

export function bezout(f: Terms, g: Terms, starts0?: number): BezoutReport {
  const d1 = degreeOf(f), d2 = degreeOf(g);
  if (shareComponent(f, g)) return { d1, d2, bound: d1 * d2, counted: NaN, real: 0, realFinite: 0, atInfinity: 0, complex: 0, points: [], shared: true };
  const P1 = [0, 1, 2].map((c) => chartPoly(f, d1, c)), P2 = [0, 1, 2].map((c) => chartPoly(g, d2, c));
  const starts = starts0 ?? Math.min(1400, 200 + 70 * d1 * d2);
  const pts = solveProjective(P1, P2, starts, 1e-9, 5);
  if (pts.length > d1 * d2) return { d1, d2, bound: d1 * d2, counted: NaN, real: 0, realFinite: 0, atInfinity: 0, complex: 0, points: [], shared: true };
  const out: Meeting[] = [];
  for (const p of pts) {
    let { ch, u: u0, v: v0 } = chartOf(normalise(p));
    const cu = [snap(u0[0]), snap(u0[1])] as Cx, cv = [snap(v0[0]), snap(v0[1])] as Cx;
    const h1 = P1[ch], h2 = P2[ch], sc1 = scaleOf(h1, cu, cv), sc2 = scaleOf(h2, cu, cv);
    if (cabs(evalD(h1, cu, cv)) < 1e-13 * sc1 && cabs(evalD(h2, cu, cv)) < 1e-13 * sc2) { u0 = cu; v0 = cv; }
    // multiplicity: sum over the m small roots t_i(e) of one curve's local polynomial of the order of the other curve's value at (e, t_i(e));
    // the curve with the lower multiplicity at the point goes first (fewer roots, better conditioned)
    let A1 = cleanLocal(shiftD(h1, u0, v0)), A2 = cleanLocal(shiftD(h2, u0, v0));
    if (A2.m < A1.m) [A1, A2] = [A2, A1];
    let mult = 1;
    for (const th of [0.4115, 0.7331, 1.1]) {
      const R1 = cleanLocal(rotateD(A1.G, th)), R2 = cleanLocal(rotateD(A2.G, th)); const m1 = A1.m;
      if (orderInV(R1.G) !== m1) continue;
      const val = (e: number) => { const roots = smallRoots(R1.G, [e, 0], m1); let s = 0; for (const z of roots) s += Math.log(Math.max(cabs(evalD(R2.G, [e, 0], z)), 1e-300)); return s; };
      let res = 1;
      for (const e0 of m1 === 1 ? [2e-5, 1e-4, 1e-3] : [4e-3, 2e-3, 1e-3]) { const sl = (val(e0) - val(e0 / 2)) / Math.log(2); res = Math.max(1, Math.round(sl)); if (Math.abs(sl - Math.round(sl)) < 0.1) break; }
      mult = res; break;
    }
    const pn = normalise(p), ri = realInfo(pn);
    out.push({ point: pn, multiplicity: mult, real: ri.real, atInfinity: ri.inf, x: ri.x, y: ri.y });
  }
  const counted = out.reduce((s, q) => s + q.multiplicity, 0);
  const sum = (fn: (q: Meeting) => boolean) => out.filter(fn).reduce((s, q) => s + q.multiplicity, 0);
  return { d1, d2, bound: d1 * d2, counted, real: sum((q) => q.real), realFinite: sum((q) => q.real && !q.atInfinity), atInfinity: sum((q) => q.atInfinity), complex: sum((q) => !q.real), points: out.sort((a, b) => Number(b.real) - Number(a.real) || a.x - b.x), shared: false };
}
/** Rotate the common phase of a projective point so a real representative shows if there is one. */
function realPhase(p: [Cx, Cx, Cx]): [Cx, Cx, Cx] {
  let k = 0; for (let i = 1; i < 3; i++) if (cabs(p[i]) > cabs(p[k])) k = i;
  const ph = cdiv(ONE, p[k]); const q = p.map((z) => cmul(z, ph)) as [Cx, Cx, Cx];
  return q;
}
