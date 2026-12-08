// Topological bands: tight-binding models typed as orbitals + hoppings, bulk bands, Berry (Zak) phase, Berry curvature and Chern
// number (Fukui-Hatsugai-Suzuki), Wilson-loop flow (hybrid Wannier centres) for Z2, ribbons and finite chains, parameter scans.
// Plain TypeScript, no DOM. Units: lattice constant 1, k in reduced coordinates (k = 2 pi kappa, kappa in [0, 1)).
// Convention (same as PythTB "convention I"): a hop line `i j R t` means <i,0|H|j,R> = t (plus its Hermitian conjugate), so H_ij(k) = sum t e^{2 pi i kappa.(R + r_j - r_i)},
// so H(k + G) = D^dagger H(k) D with D = diag(e^{2 pi i G.r_j}); eigenvalues are periodic and the Zak phase is the true polarisation of the cell.
import { symEig } from './spin-chains.ts';

// ---------------------------------------------------------------- complex expressions
export type C = [number, number];
const cmul = (a: C, b: C): C => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const cdiv = (a: C, b: C): C => { const d = b[0] * b[0] + b[1] * b[1]; if (d === 0) throw new Error('Division by zero.'); return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
const cexp = (a: C): C => { const m = Math.exp(a[0]); return [m * Math.cos(a[1]), m * Math.sin(a[1])]; };
const clog = (a: C): C => [Math.log(Math.hypot(a[0], a[1])), Math.atan2(a[1], a[0])];
function cpow(a: C, b: C): C {
  if (a[0] === 0 && a[1] === 0) return b[0] === 0 && b[1] === 0 ? [1, 0] : [0, 0];
  if (b[1] === 0 && Number.isInteger(b[0]) && Math.abs(b[0]) <= 16) { let r: C = [1, 0]; const n = Math.abs(b[0]); for (let i = 0; i < n; i++) r = cmul(r, a); return b[0] < 0 ? cdiv([1, 0], r) : r; }
  return cexp(cmul(b, clog(a)));
}
const csqrt = (a: C): C => { const m = Math.hypot(a[0], a[1]); const re = Math.sqrt((m + a[0]) / 2), im = Math.sqrt(Math.max(0, (m - a[0]) / 2)); return [re, a[1] < 0 ? -im : im]; };
const FUNCS: Record<string, (a: C) => C> = {
  exp: cexp, sqrt: csqrt, conj: (a) => [a[0], -a[1]], abs: (a) => [Math.hypot(a[0], a[1]), 0], re: (a) => [a[0], 0], im: (a) => [a[1], 0], ln: clog,
  cos: (a) => [Math.cos(a[0]) * Math.cosh(a[1]), -Math.sin(a[0]) * Math.sinh(a[1])], sin: (a) => [Math.sin(a[0]) * Math.cosh(a[1]), Math.cos(a[0]) * Math.sinh(a[1])],
  tan: (a) => cdiv(FUNCS.sin(a), FUNCS.cos(a)), step: (a) => [a[0] > 0 ? 1 : 0, 0],
};
export type Expr = (v: Record<string, number>) => C;
/** Compile a complex expression such as `t2*exp(i*phi)`; names are looked up in the variable table; i, pi, e0 reserved: i and pi only. */
export function compileExpr(src: string): Expr {
  const s = src.replace(/×/g, '*').replace(/−/g, '-').replace(/π/g, 'pi').replace(/\*\*/g, '^').replace(/,(?=\d)/g, '.');
  let p = 0;
  const peek = () => { while (s[p] === ' ' || s[p] === '\t') p++; return s[p]; };
  type N = (v: Record<string, number>) => C;
  const fail = (m: string): never => { throw new Error(`${m} (in "${src.trim()}")`); };
  function expr(): N {
    let l = term();
    for (;;) { const c = peek(); if (c === '+' || c === '-') { p++; const r = term(), a = l; l = c === '+' ? (v) => { const x = a(v), y = r(v); return [x[0] + y[0], x[1] + y[1]]; } : (v) => { const x = a(v), y = r(v); return [x[0] - y[0], x[1] - y[1]]; }; } else return l; }
  }
  function term(): N {
    let l = unary();
    for (;;) { const c = peek(); if (c === '*' || c === '/') { p++; const r = unary(), a = l; l = c === '*' ? (v) => cmul(a(v), r(v)) : (v) => cdiv(a(v), r(v)); } else return l; }
  }
  function unary(): N { const c = peek(); if (c === '-') { p++; const u = unary(); return (v) => { const x = u(v); return [-x[0], -x[1]]; }; } if (c === '+') { p++; return unary(); } return power(); }
  function power(): N { const b = atom(); if (peek() === '^') { p++; const e = unary(); return (v) => cpow(b(v), e(v)); } return b; }
  function atom(): N {
    const c = peek();
    if (c === '(') { p++; const e = expr(); if (peek() !== ')') fail('Missing )'); p++; return e; }
    const num = /^(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?/.exec(s.slice(p));
    if (num) { p += num[0].length; const x = Number(num[0]); return () => [x, 0]; }
    const id = /^[A-Za-z_][A-Za-z_0-9]*/.exec(s.slice(p));
    if (id) {
      p += id[0].length; const name = id[0];
      if (peek() === '(') { const f = FUNCS[name]; if (!f) fail(`Unknown function ${name}`); p++; const a = expr(); if (peek() !== ')') fail('Missing )'); p++; return (v) => f(a(v)); }
      if (name === 'i' || name === 'I' || name === 'j') return () => [0, 1];
      if (name === 'pi') return () => [Math.PI, 0];
      return (v) => { if (!(name in v)) throw new Error(`Unknown name "${name}". Add it to the parameters.`); return [v[name], 0]; };
    }
    return fail(c === undefined ? 'The expression ended too early' : `Unexpected "${c}"`);
  }
  const root = expr(); if (peek() !== undefined) fail(`Unexpected "${peek()}"`);
  return root;
}

// ---------------------------------------------------------------- model text
export type Orb = { name: string; x: number; y: number; e: Expr; eText: string };
export type Hop = { i: number; j: number; n1: number; n2: number; t: Expr; tText: string };
export type Model = { dim: 1 | 2; orbs: Orb[]; hops: Hop[]; params: { name: string; value: number }[] };
export type Num = { dim: 1 | 2; n: number; names: string[]; pos: Float64Array; onsite: Float64Array; hops: { i: number; j: number; n1: number; n2: number; re: number; im: number }[] };

const lines = (t: string) => t.split(/\r?\n/).map((l) => l.replace(/#.*$/, '').trim()).filter(Boolean);
export function parseParams(text: string): { name: string; value: number }[] {
  const out: { name: string; value: number }[] = [];
  for (const part of text.split(/[,;\n]+/).map((x) => x.trim()).filter(Boolean)) {
    const m = /^([A-Za-z_][A-Za-z_0-9]*)\s*=\s*(.+)$/.exec(part); if (!m) throw new Error(`Write parameters as name = value, for example t1 = 1 (got "${part}").`);
    if (['i', 'I', 'j', 'pi'].includes(m[1]) || m[1] in FUNCS) throw new Error(`"${m[1]}" is a reserved name; pick another parameter name.`);
    const v = compileExpr(m[2])(Object.fromEntries(out.map((p) => [p.name, p.value]))); if (v[1] !== 0 || !Number.isFinite(v[0])) throw new Error(`Parameter ${m[1]} must be a real number.`);
    out.push({ name: m[1], value: v[0] });
  }
  return out;
}
export function parseModel(dim: 1 | 2, orbText: string, hopText: string, parText: string): Model {
  const params = parseParams(parText), none = {};
  const orbs: Orb[] = [];
  for (const l of lines(orbText)) {
    const w = l.split(/\s+/); const need = dim === 1 ? 3 : 4;
    if (w.length < need) throw new Error(`Orbital line "${l}": write  name ${dim === 1 ? 'x' : 'x y'} energy  (positions in lattice units, 0 to 1 across the cell).`);
    if (orbs.some((o) => o.name === w[0])) throw new Error(`Two orbitals are called "${w[0]}".`);
    const x = compileExpr(w[1])(none), y = dim === 2 ? compileExpr(w[2])(none) : [0, 0] as C;
    const eText = w.slice(need - 1).join(' ');
    orbs.push({ name: w[0], x: x[0], y: y[0], e: compileExpr(eText), eText });
  }
  if (!orbs.length) throw new Error('Add at least one orbital.');
  if (orbs.length > 16) throw new Error('This tool handles up to 16 orbitals per cell.');
  const hops: Hop[] = [];
  for (const l of lines(hopText)) {
    const w = l.split(/\s+/); const need = dim === 1 ? 4 : 5;
    if (w.length < need) throw new Error(`Hopping line "${l}": write  i j ${dim === 1 ? 'n' : 'n1 n2'} value.`);
    const i = orbs.findIndex((o) => o.name === w[0]), j = orbs.findIndex((o) => o.name === w[1]);
    if (i < 0 || j < 0) throw new Error(`Hopping line "${l}": "${i < 0 ? w[0] : w[1]}" is not an orbital name.`);
    const n1 = Number(w[2]), n2 = dim === 2 ? Number(w[3]) : 0;
    if (!Number.isInteger(n1) || !Number.isInteger(n2)) throw new Error(`Hopping line "${l}": the cell offsets must be whole numbers.`);
    const tText = w.slice(need - 1).join(' ');
    hops.push({ i, j, n1, n2, t: compileExpr(tText), tText });
  }
  return { dim, orbs, hops, params };
}
/** Hop lines are `i j n1 n2 value`: the matrix element <i, cell 0 | H | j, cell n> (PythTB's set_hop); the conjugate is added automatically. */
export function evalModel(m: Model, over: Record<string, number> = {}): Num {
  const vars: Record<string, number> = {}; for (const p of m.params) vars[p.name] = p.value; Object.assign(vars, over);
  const n = m.orbs.length, onsite = new Float64Array(n), pos = new Float64Array(2 * n);
  m.orbs.forEach((o, k) => { const e = o.e(vars); if (Math.abs(e[1]) > 1e-12) throw new Error(`The energy of orbital ${o.name} must be real.`); onsite[k] = e[0]; pos[2 * k] = o.x; pos[2 * k + 1] = o.y; });
  const hops = m.hops.map((h) => { const t = h.t(vars); if (!Number.isFinite(t[0]) || !Number.isFinite(t[1])) throw new Error(`A hopping value is not a finite number (${h.tText}).`); return { i: h.i, j: h.j, n1: h.n1, n2: h.n2, re: t[0], im: t[1] }; });
  for (const h of hops) if (h.i === h.j && h.n1 === 0 && h.n2 === 0) onsite[h.i] += h.re;
  return { dim: m.dim, n, names: m.orbs.map((o) => o.name), pos, onsite, hops: hops.filter((h) => !(h.i === h.j && h.n1 === 0 && h.n2 === 0)) };
}

// ---------------------------------------------------------------- Bloch Hamiltonian and Hermitian eigensolver
export type CM = { n: number; re: Float64Array; im: Float64Array };
const TAU = 2 * Math.PI;
export function bloch(M: Num, k1: number, k2 = 0, withPos = true): CM {
  const n = M.n, re = new Float64Array(n * n), im = new Float64Array(n * n);
  for (let a = 0; a < n; a++) re[a * n + a] = M.onsite[a];
  for (const h of M.hops) {
    const dx = h.n1 + (withPos ? M.pos[2 * h.j] - M.pos[2 * h.i] : 0), dy = h.n2 + (withPos ? M.pos[2 * h.j + 1] - M.pos[2 * h.i + 1] : 0);
    const ph = TAU * (k1 * dx + k2 * dy), c = Math.cos(ph), s = Math.sin(ph);
    const vr = h.re * c - h.im * s, vi = h.re * s + h.im * c;
    re[h.i * n + h.j] += vr; im[h.i * n + h.j] += vi; re[h.j * n + h.i] += vr; im[h.j * n + h.i] -= vi;
  }
  return { n, re, im };
}
/** Cyclic Jacobi diagonalisation of a Hermitian matrix. Values ascending; vector m is column m (vre/vim[i * n + m]). */
export function hermEig(H: CM, vectors = true): { values: Float64Array; vre: Float64Array; vim: Float64Array } {
  const n = H.n, ar = Float64Array.from(H.re), ai = Float64Array.from(H.im), vr = new Float64Array(n * n), vi = new Float64Array(n * n);
  for (let i = 0; i < n; i++) vr[i * n + i] = 1;
  let scale = 0; for (let i = 0; i < n * n; i++) scale += ar[i] * ar[i] + ai[i] * ai[i]; scale = Math.sqrt(scale) || 1;
  for (let sweep = 0; sweep < 60; sweep++) {
    let off = 0; for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) off += ar[p * n + q] ** 2 + ai[p * n + q] ** 2;
    if (Math.sqrt(2 * off) < 1e-15 * scale) break;
    for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
      const br = ar[p * n + q], bi = ai[p * n + q], r = Math.hypot(br, bi); if (r < 1e-300) continue;
      const a = ar[p * n + p], d = ar[q * n + q], th = 0.5 * Math.atan2(2 * r, a - d), c = Math.cos(th), s = Math.sin(th), fr = br / r, fi = bi / r; // e^{i phi}
      // U = [[c, -s], [e^{-i phi} s, e^{-i phi} c]]
      const u11 = [c, 0], u12 = [-s, 0], u21 = [s * fr, -s * fi], u22 = [c * fr, -c * fi];
      for (let k = 0; k < n; k++) { // columns: A <- A U, V <- V U
        for (const [Mr, Mi] of [[ar, ai], [vr, vi]] as const) {
          const xr = Mr[k * n + p], xi = Mi[k * n + p], yr = Mr[k * n + q], yi = Mi[k * n + q];
          Mr[k * n + p] = xr * u11[0] - xi * u11[1] + yr * u21[0] - yi * u21[1]; Mi[k * n + p] = xr * u11[1] + xi * u11[0] + yr * u21[1] + yi * u21[0];
          Mr[k * n + q] = xr * u12[0] - xi * u12[1] + yr * u22[0] - yi * u22[1]; Mi[k * n + q] = xr * u12[1] + xi * u12[0] + yr * u22[1] + yi * u22[0];
        }
      }
      for (let k = 0; k < n; k++) { // rows: A <- U^dagger A
        const xr = ar[p * n + k], xi = ai[p * n + k], yr = ar[q * n + k], yi = ai[q * n + k];
        ar[p * n + k] = u11[0] * xr + u11[1] * xi + u21[0] * yr + u21[1] * yi; ai[p * n + k] = u11[0] * xi - u11[1] * xr + u21[0] * yi - u21[1] * yr;
        ar[q * n + k] = u12[0] * xr + u12[1] * xi + u22[0] * yr + u22[1] * yi; ai[q * n + k] = u12[0] * xi - u12[1] * xr + u22[0] * yi - u22[1] * yr;
      }
    }
  }
  const order = Array.from({ length: n }, (_, i) => i).sort((x, y) => ar[x * n + x] - ar[y * n + y]);
  const values = Float64Array.from(order, (i) => ar[i * n + i]), ore = new Float64Array(n * n), oim = new Float64Array(n * n);
  if (vectors) order.forEach((src, m) => { for (let i = 0; i < n; i++) { ore[i * n + m] = vr[i * n + src]; oim[i * n + m] = vi[i * n + src]; } });
  return { values, vre: ore, vim: oim };
}
export const bandsAt = (M: Num, k1: number, k2 = 0) => hermEig(bloch(M, k1, k2), false).values;

// ---------------------------------------------------------------- band paths
export type KPoint = { label: string; k: [number, number] };
export function pathCurve(pts: KPoint[], perSeg: number): { k: [number, number][]; x: number[]; ticks: { x: number; label: string }[] } {
  const k: [number, number][] = [], x: number[] = [], ticks: { x: number; label: string }[] = [];
  let acc = 0;
  for (let s = 0; s < pts.length - 1; s++) {
    const a = pts[s].k, b = pts[s + 1].k, len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-9;
    ticks.push({ x: acc, label: pts[s].label });
    for (let i = 0; i < perSeg; i++) { const f = i / perSeg; k.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]); x.push(acc + len * f); }
    acc += len;
  }
  k.push([...pts[pts.length - 1].k] as [number, number]); x.push(acc); ticks.push({ x: acc, label: pts[pts.length - 1].label });
  return { k, x, ticks };
}
export function parsePath(text: string, dim: 1 | 2): KPoint[] {
  const out: KPoint[] = [];
  for (const tok of text.split(/\s*[;\n]+\s*|\s{2,}/).map((s) => s.trim()).filter(Boolean)) {
    const m = /^(?:([^:]+):)?\s*(.+)$/.exec(tok)!; const c = m[2].split(',').map((x) => compileExpr(x.trim())({})[0]);
    if (c.length < (dim === 1 ? 1 : 2) || c.some((v) => !Number.isFinite(v))) throw new Error(`Path point "${tok}": write label: k1, k2  (reduced coordinates, for example G: 0, 0).`);
    out.push({ label: (m[1] ?? String(out.length + 1)).trim(), k: [c[0], c[1] ?? 0] });
  }
  if (out.length < 2) throw new Error('A path needs at least two points.');
  return out;
}
export function bandPath(M: Num, pts: KPoint[], perSeg = 60) {
  const P = pathCurve(pts, perSeg), bands: number[][] = Array.from({ length: M.n }, () => []);
  for (const k of P.k) { const e = bandsAt(M, k[0], k[1]); for (let b = 0; b < M.n; b++) bands[b].push(e[b]); }
  return { ...P, bands };
}

// ---------------------------------------------------------------- Berry phase, Wilson loop, Chern number
type Vecs = { n: number; re: Float64Array; im: Float64Array; nocc: number }; // eigenvector columns 0..nocc-1 only
function occupied(M: Num, k1: number, k2: number, nocc: number): Vecs {
  const e = hermEig(bloch(M, k1, k2)); return { n: M.n, re: e.vre, im: e.vim, nocc };
}
/** S_ab = <u_a(from)| D u_b(to)>  (a, b over occupied bands); the twist D = diag(exp(-2 pi i G.r)) maps u(k0) to u(k0 + G). */
function overlap(A: Vecs, B: Vecs, tw?: { re: Float64Array; im: Float64Array }): { re: Float64Array; im: Float64Array } {
  const n = A.n, m = A.nocc, re = new Float64Array(m * m), im = new Float64Array(m * m);
  for (let a = 0; a < m; a++) for (let b = 0; b < m; b++) {
    let sr = 0, si = 0;
    for (let i = 0; i < n; i++) {
      let br = B.re[i * n + b], bi = B.im[i * n + b];
      if (tw) { const t = br * tw.re[i] - bi * tw.im[i]; bi = br * tw.im[i] + bi * tw.re[i]; br = t; }
      const xr = A.re[i * n + a], xi = -A.im[i * n + a]; // conj
      sr += xr * br - xi * bi; si += xr * bi + xi * br;
    }
    re[a * m + b] = sr; im[a * m + b] = si;
  }
  return { re, im };
}
function det(S: { re: Float64Array; im: Float64Array }, m: number): C {
  const re = Float64Array.from(S.re), im = Float64Array.from(S.im); let dr = 1, di = 1; dr = 1; di = 0;
  for (let c = 0; c < m; c++) {
    let piv = c, best = -1; for (let r = c; r < m; r++) { const v = Math.hypot(re[r * m + c], im[r * m + c]); if (v > best) { best = v; piv = r; } }
    if (best < 1e-300) return [0, 0];
    if (piv !== c) { for (let k = 0; k < m; k++) { for (const X of [re, im]) { const t = X[c * m + k]; X[c * m + k] = X[piv * m + k]; X[piv * m + k] = t; } } dr = -dr; di = -di; }
    const pr = re[c * m + c], pi = im[c * m + c]; const t0 = dr * pr - di * pi; di = dr * pi + di * pr; dr = t0;
    for (let r = c + 1; r < m; r++) {
      const q = cdiv([re[r * m + c], im[r * m + c]], [pr, pi]);
      for (let k = c; k < m; k++) { const x = cmul(q, [re[c * m + k], im[c * m + k]]); re[r * m + k] -= x[0]; im[r * m + k] -= x[1]; }
    }
  }
  return [dr, di];
}
const twist = (M: Num, g1: number, g2: number) => { const re = new Float64Array(M.n), im = new Float64Array(M.n); for (let i = 0; i < M.n; i++) { const ph = -TAU * (g1 * M.pos[2 * i] + g2 * M.pos[2 * i + 1]); re[i] = Math.cos(ph); im[i] = Math.sin(ph); } return { re, im }; };
const wrapPi = (x: number) => x - TAU * Math.round(x / TAU);

/** Berry (Zak) phase of the lowest `nocc` bands around the closed loop k0 -> k0 + G in `steps` steps. Returns (-pi, pi]; the polarisation (sum of Wannier centres) is phase / 2 pi mod 1. */
export function berryPhase(M: Num, k0: [number, number], G: [number, number], nocc: number, steps = 200): number {
  let prev = occupied(M, k0[0], k0[1], nocc), first = prev, tot = 0;
  for (let s = 1; s <= steps; s++) {
    let cur: Vecs, tw: ReturnType<typeof twist> | undefined;
    if (s === steps) { cur = first; tw = twist(M, G[0], G[1]); } else cur = occupied(M, k0[0] + (G[0] * s) / steps, k0[1] + (G[1] * s) / steps, nocc);
    const d = det(overlap(prev, cur, tw), nocc); tot -= Math.atan2(d[1], d[0]); prev = cur;
  }
  return wrapPi(tot);
}
/** Same, but the phase is not wrapped and the closing link is part of the sum (for plots that follow it continuously). */
export const zakPhase = (M: Num, nocc: number, steps = 200) => berryPhase(M, [0, 0], [1, 0], nocc, steps);

export type ChernResult = { C: number; Craw: number; curvature: Float64Array; N: number; gapMin: number; gapMax: number };
/** Fukui-Hatsugai-Suzuki lattice Chern number of the lowest `nocc` bands on an N x N grid; also the Berry curvature on each plaquette (per unit of reduced k area, i.e. for kappa in [0, 1)^2 times (2 pi)^2). */
export function chernFHS(M: Num, nocc: number, N = 24, scramble = 0): ChernResult {
  let seed = scramble; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const grid: Vecs[] = []; let gmin = Infinity, gmax = -Infinity;
  for (let a = 0; a < N; a++) for (let b = 0; b < N; b++) {
    const e = hermEig(bloch(M, a / N, b / N)); if (scramble) for (let m = 0; m < M.n; m++) { const ph = TAU * rnd(), c = Math.cos(ph), s = Math.sin(ph); for (let i = 0; i < M.n; i++) { const r = e.vre[i * M.n + m], q = e.vim[i * M.n + m]; e.vre[i * M.n + m] = r * c - q * s; e.vim[i * M.n + m] = r * s + q * c; } }
    grid.push({ n: M.n, re: e.vre, im: e.vim, nocc });
    if (nocc < M.n) { const g = e.values[nocc] - e.values[nocc - 1]; gmin = Math.min(gmin, g); gmax = Math.max(gmax, g); }
  }
  // links U1(a,b) from (a,b) to (a+1,b); U2 from (a,b) to (a,b+1); wraps carry the position twist
  const link = (a: number, b: number, da: number, db: number) => {
    const a2 = a + da, b2 = b + db, wa = a2 >= N, wb = b2 >= N;
    const tw = wa || wb ? twist(M, wa ? 1 : 0, wb ? 1 : 0) : undefined;
    const d = det(overlap(grid[a * N + b], grid[(wa ? 0 : a2) * N + (wb ? 0 : b2)], tw), nocc), r = Math.hypot(d[0], d[1]) || 1;
    return [d[0] / r, d[1] / r] as C;
  };
  const U1: C[] = [], U2: C[] = []; for (let a = 0; a < N; a++) for (let b = 0; b < N; b++) { U1[a * N + b] = link(a, b, 1, 0); U2[a * N + b] = link(a, b, 0, 1); }
  const curv = new Float64Array(N * N); let sum = 0; const area = (TAU / N) ** 2;
  for (let a = 0; a < N; a++) for (let b = 0; b < N; b++) {
    const a1 = (a + 1) % N, b1 = (b + 1) % N;
    let z = cmul(U1[a * N + b], U2[a1 * N + b]); z = cmul(z, cdiv([1, 0], U1[a * N + b1])); z = cmul(z, cdiv([1, 0], U2[a * N + b]));
    const f = -Math.atan2(z[1], z[0]); // sign: A = i<u|dU>, C = (1/2pi) int F
    curv[a * N + b] = f / area; sum += f;
  }
  const Craw = sum / TAU;
  return { C: Math.round(Craw), Craw, curvature: curv, N, gapMin: gmin, gapMax: gmax };
}

/** Wilson-loop eigenphases (hybrid Wannier centres, as fractions in [0, 1)) of the lowest nocc bands along k1 at fixed k2. */
export function wilsonCentres(M: Num, k2: number, nocc: number, N1 = 60): number[] {
  const ks = Array.from({ length: N1 }, (_, a) => occupied(M, a / N1, k2, nocc));
  const m = nocc; let W = { re: new Float64Array(m * m), im: new Float64Array(m * m) }; for (let i = 0; i < m; i++) W.re[i * m + i] = 1;
  for (let a = 0; a < N1; a++) {
    const nxt = a + 1 === N1 ? ks[0] : ks[a + 1], S = overlap(ks[a], nxt, a + 1 === N1 ? twist(M, 1, 0) : undefined);
    // W <- W S
    const re = new Float64Array(m * m), im = new Float64Array(m * m);
    for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) { let sr = 0, si = 0; for (let k = 0; k < m; k++) { sr += W.re[i * m + k] * S.re[k * m + j] - W.im[i * m + k] * S.im[k * m + j]; si += W.re[i * m + k] * S.im[k * m + j] + W.im[i * m + k] * S.re[k * m + j]; } re[i * m + j] = sr; im[i * m + j] = si; }
    W = { re, im };
  }
  // W is (nearly) unitary: eigenphases from the Hermitian combination cos(a) (W + W^dag)/2 + sin(a) (W - W^dag)/(2i)
  if (m === 1) return [((Math.atan2(W.im[0], W.re[0]) / TAU) % 1 + 1) % 1];
  const al = 0.6180339887, c = Math.cos(al), s = Math.sin(al), A: CM = { n: m, re: new Float64Array(m * m), im: new Float64Array(m * m) };
  for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) {
    const wr = W.re[i * m + j], wi = W.im[i * m + j], cr = W.re[j * m + i], ci = -W.im[j * m + i]; // W^dag_ij
    const hr = (wr + cr) / 2, hi = (wi + ci) / 2, kr = (wi - ci) / 2, ki = -(wr - cr) / 2; // K = (W - W^dag)/(2i)
    A.re[i * m + j] = c * hr + s * kr; A.im[i * m + j] = c * hi + s * ki;
  }
  const e = hermEig(A), out: number[] = [];
  for (let q = 0; q < m; q++) {
    let vr = 0, vi = 0; // v^dag W v
    for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) { const xr = e.vre[i * m + q], xi = -e.vim[i * m + q], yr = e.vre[j * m + q], yi = e.vim[j * m + q]; const wr = W.re[i * m + j], wi = W.im[i * m + j]; const tr = wr * yr - wi * yi, ti = wr * yi + wi * yr; vr += xr * tr - xi * ti; vi += xr * ti + xi * tr; }
    out.push((((Math.atan2(vi, vr) / TAU) % 1) + 1) % 1);
  }
  return out.sort((a, b) => a - b);
}
export type WilsonFlow = { ky: number[]; centres: number[][]; z2: number | null; kramers: boolean; chernFlow: number | null };
/** Flow of the Wannier centres as k2 goes 0 -> 1/2 (z2 = parity of crossings of a reference line, meaningful for time-reversal symmetric models) or 0 -> 1 (net winding = Chern number). */
export function wilsonFlow(M: Num, nocc: number, steps = 40, N1 = 60, full = false): WilsonFlow {
  const ky: number[] = [], centres: number[][] = [], top = full ? 1 : 0.5;
  for (let s = 0; s <= steps; s++) { const k = (top * s) / steps; ky.push(k); centres.push(wilsonCentres(M, k, nocc, N1)); }
  // winding of the centres: follow each sheet's total drift (sum of centres) and count wraps
  let drift = 0; { let prev = 0; centres.forEach((cs, i) => { const sum = cs.reduce((a, b) => a + b, 0); if (i > 0) { let d = sum - prev; d -= Math.round(d); drift += d; } prev = sum; }); }
  const chernFlow = full ? Math.round(drift) : null;
  let z2: number | null = null, kramers = false;
  if (!full && nocc % 2 === 0) {
    const c0 = centres[0], c1 = centres[steps];
    kramers = [c0, c1].every((cs) => cs.every((v, q) => q % 2 === 1 || Math.abs(((cs[q + 1] - v + 0.5) % 1 + 1) % 1 - 0.5) < 5e-3));
    if (kramers) {
      const pts = [...c0, ...c1].sort((a, b) => a - b); let best = -1, ref = 0;
      for (let q = 0; q < pts.length; q++) { const nx = q + 1 < pts.length ? pts[q + 1] : pts[0] + 1, g = nx - pts[q]; if (g > best) { best = g; ref = (pts[q] + g / 2) % 1; } }
      let cross = 0;
      const side = (v: number) => ((v - ref + 1.5) % 1) - 0.5; // wrapped to (-1/2, 1/2]
      for (let s = 1; s <= steps; s++) {
        const a = [...centres[s - 1]].map(side), b = centres[s].map(side);
        // match sheets greedily by nearest wrapped distance
        const used = new Set<number>();
        for (const va of a) { let bi = -1, bd = 9; b.forEach((vb, q) => { if (used.has(q)) return; const d = Math.abs(((vb - va + 1.5) % 1) - 0.5); if (d < bd) { bd = d; bi = q; } }); used.add(bi); const vb = b[bi]; if (Math.sign(va) !== Math.sign(vb) && Math.abs(va - vb) < 0.5) cross++; }
      }
      z2 = cross % 2;
    }
  }
  return { ky, centres, z2, kramers, chernFlow };
}

// ---------------------------------------------------------------- gaps and parameter scans
export function gapInfo(M: Num, nocc: number, N = 24): { direct: number; indirect: number; vmax: number; cmin: number } {
  let direct = Infinity, vmax = -Infinity, cmin = Infinity;
  if (nocc >= M.n || nocc < 1) return { direct: NaN, indirect: NaN, vmax: NaN, cmin: NaN };
  const N2 = M.dim === 2 ? N : 1;
  for (let a = 0; a < N; a++) for (let b = 0; b < N2; b++) { const e = bandsAt(M, a / N, b / N2); direct = Math.min(direct, e[nocc] - e[nocc - 1]); vmax = Math.max(vmax, e[nocc - 1]); cmin = Math.min(cmin, e[nocc]); }
  return { direct, indirect: cmin - vmax, vmax, cmin };
}
export type ScanQuantity = 'topo' | 'gap';
export type ScanPoint = { x: number; y?: number; topo: number | null; gap: number; zak?: number };
/** One or two parameters scanned. topo = Chern (2D), Zak phase / pi (1D, wrapped to (-1, 1]) or Z2 when `z2` is set. */
export function scan(model: Model, px: string, xs: number[], py: string | null, ys: number[], nocc: number, opts: { grid?: number; z2?: boolean; onProgress?: (f: number) => void; cancelled?: () => boolean } = {}): ScanPoint[] {
  const out: ScanPoint[] = [], tot = xs.length * (py ? ys.length : 1); let done = 0;
  for (const y of py ? ys : [undefined]) for (const x of xs) {
    if (opts.cancelled?.()) break;
    const over: Record<string, number> = { [px]: x }; if (py) over[py] = y as number;
    const M = evalModel(model, over); let topo: number | null = null, zak: number | undefined;
    const gi = gapInfo(M, nocc, M.dim === 2 ? 16 : 120);
    if (M.dim === 1) { zak = berryPhase(M, [0, 0], [1, 0], nocc, 160); topo = zak / Math.PI; }
    else if (opts.z2) { const f = wilsonFlow(M, nocc, 16, 24, false); topo = f.z2; }
    else if (Number.isFinite(gi.direct) && gi.direct > 1e-3) topo = chernFHS(M, nocc, opts.grid ?? 14).C;
    out.push({ x, y, topo, gap: gi.indirect, zak }); done++; opts.onProgress?.(done / tot);
  }
  return out;
}
/** Unwrap a list of phases (radians) so consecutive values differ by less than pi. */
export function unwrap(a: number[]): number[] { const o: number[] = []; let off = 0; a.forEach((v, i) => { if (i > 0) { const d = v - a[i - 1]; off -= TAU * Math.round(d / TAU); } o.push(v + off); }); return o; }

// ---------------------------------------------------------------- ribbons and finite chains (edge states)
export type Edge = { energy: number; bottom: number; top: number };
/** Open-boundary ribbon: periodic along direction 1 (momentum k1), Ny cells along direction 2 (2D models). */
export function ribbonH(M: Num, k1: number, Ny: number): CM {
  const n = M.n, N = n * Ny, re = new Float64Array(N * N), im = new Float64Array(N * N);
  for (let y = 0; y < Ny; y++) for (let a = 0; a < n; a++) re[(y * n + a) * N + y * n + a] = M.onsite[a];
  for (const h of M.hops) {
    const ph = TAU * k1 * (h.n1 + M.pos[2 * h.j] - M.pos[2 * h.i]), c = Math.cos(ph), s = Math.sin(ph), vr = h.re * c - h.im * s, vi = h.re * s + h.im * c;
    for (let y = 0; y < Ny; y++) { const y2 = y + h.n2; if (y2 < 0 || y2 >= Ny) continue; const r = y * n + h.i, q = y2 * n + h.j; re[r * N + q] += vr; im[r * N + q] += vi; re[q * N + r] += vr; im[q * N + r] -= vi; }
  }
  return { n: N, re, im };
}
export function chainH(M: Num, Nc: number): CM { // 1D open chain
  const n = M.n, N = n * Nc, re = new Float64Array(N * N), im = new Float64Array(N * N);
  for (let y = 0; y < Nc; y++) for (let a = 0; a < n; a++) re[(y * n + a) * N + y * n + a] = M.onsite[a];
  for (const h of M.hops) for (let y = 0; y < Nc; y++) { const y2 = y + h.n1; if (y2 < 0 || y2 >= Nc) continue; const r = y * n + h.i, q = y2 * n + h.j; re[r * N + q] += h.re; im[r * N + q] += h.im; re[q * N + r] += h.re; im[q * N + r] -= h.im; }
  return { n: N, re, im };
}
/** Eigenvalues of a Hermitian matrix with eigenvectors, through the real symmetric 2N x 2N embedding. weights(cell) = |psi|^2 summed over the n orbitals of a cell. */
export function embedEig(H: CM): { values: Float64Array; vre: Float64Array; vim: Float64Array } {
  const N = H.n, B = new Float64Array(4 * N * N), W = 2 * N;
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const r = H.re[i * N + j], m = H.im[i * N + j]; B[i * W + j] = r; B[(i + N) * W + j + N] = r; B[i * W + j + N] = -m; B[(i + N) * W + j] = m; }
  const e = symEig(B, W, true), values = new Float64Array(N), vre = new Float64Array(N * N), vim = new Float64Array(N * N);
  for (let m = 0; m < N; m++) { values[m] = 0.5 * (e.values[2 * m] + e.values[2 * m + 1]); for (let i = 0; i < N; i++) { vre[i * N + m] = e.vectors![i * W + 2 * m]; vim[i * N + m] = e.vectors![(i + N) * W + 2 * m]; } }
  // normalise each complex vector
  for (let m = 0; m < N; m++) { let s = 0; for (let i = 0; i < N; i++) s += vre[i * N + m] ** 2 + vim[i * N + m] ** 2; s = Math.sqrt(s) || 1; for (let i = 0; i < N; i++) { vre[i * N + m] /= s; vim[i * N + m] /= s; } }
  return { values, vre, vim };
}
export const cellWeights = (e: { vre: Float64Array; vim: Float64Array }, N: number, n: number, m: number): number[] => { const Nc = N / n, w: number[] = []; for (let y = 0; y < Nc; y++) { let s = 0; for (let a = 0; a < n; a++) { const i = y * n + a; s += e.vre[i * N + m] ** 2 + e.vim[i * N + m] ** 2; } w.push(s); } return w; };
export type RibbonBands = { k: number[]; E: number[][]; edge: number[][]; // edge > 0: weight on bottom cells (-1 .. 0 means top weight negative)
  };
/** Ribbon spectrum; `edge` is the weight on the first cells minus the weight on the last cells (+1 = bottom edge, -1 = top edge) for each state. */
export function ribbonBands(M: Num, Ny: number, nk = 61, kRange: [number, number] = [0, 1], edgeCells = 3): RibbonBands {
  const k: number[] = [], E: number[][] = [], edge: number[][] = [], n = M.n;
  for (let s = 0; s < nk; s++) {
    const kk = kRange[0] + ((kRange[1] - kRange[0]) * s) / (nk - 1), H = ribbonH(M, kk, Ny), e = embedEig(H), N = H.n, ec = Math.min(edgeCells, Math.floor(Ny / 3));
    k.push(kk); E.push(Array.from(e.values)); const ed: number[] = [];
    for (let m = 0; m < N; m++) { const w = cellWeights(e, N, n, m); let b = 0, t = 0; for (let y = 0; y < ec; y++) { b += w[y]; t += w[Ny - 1 - y]; } ed.push(b - t); }
    edge.push(ed);
  }
  return { k, E, edge };
}
/** Wavefunction weight per cell of the state closest to energy E0 at momentum k1 in a ribbon. */
export function ribbonState(M: Num, Ny: number, k1: number, E0: number, side: 'bottom' | 'top' | 'any' = 'any') {
  const H = ribbonH(M, k1, Ny), e = embedEig(H), N = H.n, n = M.n; let best = -1, bd = Infinity;
  for (let m = 0; m < N; m++) { const w = cellWeights(e, N, n, m), ec = Math.min(3, Math.floor(Ny / 3)); let b = 0, t = 0; for (let y = 0; y < ec; y++) { b += w[y]; t += w[Ny - 1 - y]; } const d = Math.abs(e.values[m] - E0) + (side === 'bottom' && b < t ? 1e3 : 0) + (side === 'top' && t < b ? 1e3 : 0); if (d < bd) { bd = d; best = m; } }
  return { energy: e.values[best], weights: cellWeights(e, N, n, best), index: best };
}
export function chainSpectrum(M: Num, Nc: number) { const H = chainH(M, Nc), e = embedEig(H); return { values: Array.from(e.values), e, N: H.n }; }

// ---------------------------------------------------------------- winding number (chiral 1D models)
/** Winding of the phase of the off-diagonal element H_01(k) in the periodic gauge (positions ignored). Defined for two-orbital chiral chains (zero onsite energies). */
export function winding(M: Num, steps = 400): number {
  if (M.dim !== 1 || M.n !== 2) return NaN;
  let tot = 0, prev: number | null = null, first = 0;
  for (let s = 0; s <= steps; s++) { const H = bloch(M, s / steps, 0, false), a = Math.atan2(H.im[1], H.re[1]); if (prev !== null) { let d = a - prev; d -= TAU * Math.round(d / TAU); tot += d; } else first = a; prev = a; }
  void first; return Math.round(tot / TAU) + 0;
}

// ---------------------------------------------------------------- presets

// ---------------------------------------------------------------- real-space Chern marker (Bianco and Resta 2011) on a finite flake
/** Sign convention for Chern numbers: `pythtb` is this tool's own (Berry connection A = i<u|dU>, the PythTB sign); `berry` is the opposite sign (the plain Fukui-Hatsugai-Suzuki plaquette sum, as many papers quote). */
export type ChernConvention = 'pythtb' | 'berry';
export const applyConvention = (C: number, conv: ChernConvention) => (conv === 'berry' ? -C : C);
export type MarkerResult = {
  L1: number; L2: number; n: number; mu: number; occupied: number; marker: Float64Array; // marker[(c2 * L1 + c1)] per unit cell, in the PythTB sign
  bulk: number; bulkCells: number; total: number; trace: number; // bulk = mean of the central cells (at least `margin` cells from every edge); total = sum over all cells
  energies: Float64Array; gapOk: boolean;
};
/** Local Chern marker c(r) = 4 pi Im sum_alpha (P X P Y P)_{r alpha, r alpha} = -4 pi Im (P X Q Y P) of the lowest states of an L1 x L2 flake with open edges (reduced coordinates, cell area 1), optionally with onsite disorder uniform in [-W/2, W/2]. P projects on the states below the energy `mu` (default: the middle of the bulk gap above the lowest `nocc` bands). */
export function chernMarker(M: Num, nocc: number, L1: number, L2: number, o: { mu?: number; disorder?: number; seed?: number; margin?: number; maxOrbitals?: number } = {}): MarkerResult {
  if (M.dim !== 2) throw new Error('The Chern marker needs a two-dimensional model.');
  const n = M.n, N = n * L1 * L2, cap = o.maxOrbitals ?? 360;
  if (!(L1 >= 3 && L2 >= 3)) throw new Error('The flake needs at least 3 x 3 cells.');
  if (N > cap) throw new Error(`The flake has ${N} orbitals; this page handles up to ${cap}. Use a smaller flake.`);
  if (!(nocc >= 1 && nocc < n)) throw new Error('Set the number of filled bands between 1 and the number of orbitals minus 1.');
  const re = new Float64Array(N * N), im = new Float64Array(N * N), id = (c1: number, c2: number, a: number) => (c2 * L1 + c1) * n + a;
  let seed = ((o.seed ?? 1) >>> 0) || 1; const rnd = () => { seed = (seed + 0x6d2b79f5) >>> 0; let t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  for (let c2 = 0; c2 < L2; c2++) for (let c1 = 0; c1 < L1; c1++) for (let a = 0; a < n; a++) { const i = id(c1, c2, a); re[i * N + i] = M.onsite[a] + (o.disorder ? o.disorder * (rnd() - 0.5) : 0); }
  for (const h of M.hops) for (let c2 = 0; c2 < L2; c2++) for (let c1 = 0; c1 < L1; c1++) {
    const d1 = c1 + h.n1, d2 = c2 + h.n2; if (d1 < 0 || d1 >= L1 || d2 < 0 || d2 >= L2) continue;
    const r = id(c1, c2, h.i), q = id(d1, d2, h.j); re[r * N + q] += h.re; im[r * N + q] += h.im; re[q * N + r] += h.re; im[q * N + r] -= h.im;
  }
  const e = embedEig({ n: N, re, im });
  let mu = o.mu ?? NaN, gapOk = true;
  if (!Number.isFinite(mu)) { const g = gapInfo(M, nocc, 32); mu = (g.vmax + g.cmin) / 2; gapOk = g.indirect > 1e-6; }
  let occ = 0; for (let m = 0; m < N; m++) if (e.values[m] < mu) occ++;
  // P = sum over occupied m of |m><m|
  const Pr = new Float64Array(N * N), Pi = new Float64Array(N * N);
  for (let m = 0; m < occ; m++) for (let i = 0; i < N; i++) { const ar = e.vre[i * N + m], ai = e.vim[i * N + m]; if (ar === 0 && ai === 0) continue; for (let j = 0; j < N; j++) { const br = e.vre[j * N + m], bi = e.vim[j * N + m]; Pr[i * N + j] += ar * br + ai * bi; Pi[i * N + j] += ai * br - ar * bi; } }
  const X = new Float64Array(N), Y = new Float64Array(N);
  for (let c2 = 0; c2 < L2; c2++) for (let c1 = 0; c1 < L1; c1++) for (let a = 0; a < n; a++) { X[id(c1, c2, a)] = c1 + M.pos[2 * a]; Y[id(c1, c2, a)] = c2 + M.pos[2 * a + 1]; }
  // A = P X (scale columns), B = A P (one complex product), then diag(B Y P) = sum_b B[a][b] Y[b] P[b][a]
  const Ar = new Float64Array(N * N), Ai = new Float64Array(N * N); for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { Ar[i * N + j] = Pr[i * N + j] * X[j]; Ai[i * N + j] = Pi[i * N + j] * X[j]; }
  const Br = new Float64Array(N * N), Bi = new Float64Array(N * N);
  for (let i = 0; i < N; i++) for (let k = 0; k < N; k++) { const xr = Ar[i * N + k], xi = Ai[i * N + k]; if (xr === 0 && xi === 0) continue; for (let j = 0; j < N; j++) { const yr = Pr[k * N + j], yi = Pi[k * N + j]; Br[i * N + j] += xr * yr - xi * yi; Bi[i * N + j] += xr * yi + xi * yr; } }
  const marker = new Float64Array(L1 * L2); let total = 0, trace = 0;
  for (let c2 = 0; c2 < L2; c2++) for (let c1 = 0; c1 < L1; c1++) {
    let s = 0; for (let a = 0; a < n; a++) { const i = id(c1, c2, a); let imv = 0; for (let b = 0; b < N; b++) { const pr = Pr[b * N + i], pi = Pi[b * N + i]; imv += Y[b] * (Br[i * N + b] * pi + Bi[i * N + b] * pr); } s += imv; }
    const v = 4 * Math.PI * s; marker[c2 * L1 + c1] = v; total += v;
  }
  for (let i = 0; i < N; i++) trace += Pr[i * N + i];
  const mg = o.margin ?? Math.max(2, Math.floor(Math.min(L1, L2) / 3)); let bs = 0, bn = 0;
  for (let c2 = mg; c2 < L2 - mg; c2++) for (let c1 = mg; c1 < L1 - mg; c1++) { bs += marker[c2 * L1 + c1]; bn++; }
  return { L1, L2, n, mu, occupied: occ, marker, bulk: bn ? bs / bn : NaN, bulkCells: bn, total, trace, energies: e.values, gapOk };
}

export type Preset = { id: string; name: string; dim: 1 | 2; orbs: string; hops: string; params: string; nocc: number; path: string; note: string; scan?: { px: string; x0: number; x1: number; py?: string; y0?: number; y1?: number }; z2?: boolean; edgeY?: number };
const HEX_ORB = (extra = '') => `A 0.3333333333 0.3333333333 ${extra}`;
const HEX_PATH = 'G: 0, 0; K: 2/3, 1/3; M: 1/2, 1/2; K2: 1/3, 2/3; G: 0, 0';
export const PRESETS: Preset[] = [
  { id: 'ssh', name: 'SSH chain (Su-Schrieffer-Heeger)', dim: 1, orbs: 'A -0.25 0\nB 0.25 0', hops: 'A B 0 t1\nB A 1 t2', params: 't1 = 0.5, t2 = 1', nocc: 1, path: 'G: 0; X: 0.5; G2: 1',
    note: 'Two sites per cell with a weak bond inside the cell (t1) and a strong bond between cells (t2). With t2 > t1 the Zak phase is pi, the winding number is 1 and an open chain has a zero-energy state at each end.', scan: { px: 't1', x0: 0, x1: 2 } },
  { id: 'rm', name: 'Rice-Mele chain and Thouless pump', dim: 1, orbs: 'A -0.25 D*sin(th)\nB 0.25 -D*sin(th)', hops: 'A B 0 t + d*cos(th)\nB A 1 t - d*cos(th)', params: 't = 1, d = 0.5, D = 0.5, th = 0.7', nocc: 1, path: 'G: 0; X: 0.5; G2: 1',
    note: 'SSH chain with a staggered potential. Turning the pump angle th through a full circle drags the polarisation by one lattice constant: the Chern number of the (k, th) torus is the charge pumped per cycle.', scan: { px: 'th', x0: 0, x1: 6.283185307 } },
  { id: 'kitaev', name: 'Kitaev chain (Majorana, BdG form)', dim: 1, orbs: 'e 0 -mu\nh 0 mu', hops: 'e e 1 -t\nh h 1 t\ne h 1 Dl\ne h -1 -Dl', params: 't = 1, mu = 1, Dl = 1', nocc: 1, path: 'G: 0; X: 0.5; G2: 1',
    note: 'The Bogoliubov-de Gennes Hamiltonian of a p-wave superconducting wire in the basis (c_k, c-dagger_-k). The Zak phase is pi (topological, Majorana end modes) for |mu| < 2t and 0 otherwise.', scan: { px: 'mu', x0: -4, x1: 4 } },
  { id: 'graphene', name: 'Graphene (honeycomb, nearest neighbours)', dim: 2, orbs: `A 1/3 1/3 0\nB 2/3 2/3 0`, hops: 'A B 0 0 -t\nB A 1 0 -t\nB A 0 1 -t', params: 't = 1', nocc: 1, path: HEX_PATH,
    note: 'Two Dirac cones touch at K and K2 with no gap, so there is no Chern number. Add a sublattice mass to see a trivial gap.' },
  { id: 'haldane', name: 'Haldane model (Chern insulator)', dim: 2, orbs: 'A 1/3 1/3 M\nB 2/3 2/3 -M', hops: 'A B 0 0 t1\nB A 1 0 t1\nB A 0 1 t1\nA A 0 1 t2*exp(i*phi)\nA A 1 -1 t2*exp(i*phi)\nA A -1 0 t2*exp(i*phi)\nB B 0 1 t2*exp(-i*phi)\nB B 1 -1 t2*exp(-i*phi)\nB B -1 0 t2*exp(-i*phi)', params: 't1 = 1, t2 = 0.1, M = 0.2, phi = 1.5707963267948966', nocc: 1, path: HEX_PATH, edgeY: 20,
    note: 'Graphene with complex next-nearest-neighbour hopping t2 e^(i phi) and a sublattice mass M. The band is a Chern insulator (C = +1 or -1) when |M| < 3 sqrt(3) t2 |sin phi|.', scan: { px: 'M', x0: -1.2, x1: 1.2, py: 'phi', y0: -3.1415926, y1: 3.1415926 } },
  { id: 'qwz', name: 'Qi-Wu-Zhang model (square lattice)', dim: 2, orbs: 'a 0 0 m\nb 0 0 -m', hops: 'a a 1 0 1/2\nb b 1 0 -1/2\na b 1 0 -i/2\nb a 1 0 -i/2\na a 0 1 1/2\nb b 0 1 -1/2\na b 0 1 -1/2\nb a 0 1 1/2', params: 'm = 1', nocc: 1, path: 'G: 0, 0; X: 1/2, 0; M: 1/2, 1/2; G: 0, 0', edgeY: 24,
    note: 'H(k) = sin kx sx + sin ky sy + (m + cos kx + cos ky) sz. The Chern number is +-1 for 0 < |m| < 2 (opposite signs on the two sides of m = 0) and 0 for |m| > 2.', scan: { px: 'm', x0: -3, x1: 3 } },
  { id: 'km', name: 'Kane-Mele model (quantum spin Hall)', dim: 2,
    orbs: 'Au 1/3 1/3 lv\nBu 2/3 2/3 -lv\nAd 1/3 1/3 lv\nBd 2/3 2/3 -lv',
    hops: 'Au Bu 0 0 t\nBu Au 1 0 t\nBu Au 0 1 t\nAd Bd 0 0 t\nBd Ad 1 0 t\nBd Ad 0 1 t\n'
      + 'Au Au 0 1 i*lso\nAu Au 1 -1 i*lso\nAu Au -1 0 i*lso\nBu Bu 0 1 -i*lso\nBu Bu 1 -1 -i*lso\nBu Bu -1 0 -i*lso\n'
      + 'Ad Ad 0 1 -i*lso\nAd Ad 1 -1 -i*lso\nAd Ad -1 0 -i*lso\nBd Bd 0 1 i*lso\nBd Bd 1 -1 i*lso\nBd Bd -1 0 i*lso\n'
      + 'Bu Ad 0 0 i*lr*(0.5 + i*0.8660254)\nBd Au 0 0 i*lr*(0.5 - i*0.8660254)\nBu Ad 1 0 i*lr*(0.5 - i*0.8660254)\nBd Au 1 0 i*lr*(0.5 + i*0.8660254)\nBu Ad 0 1 -i*lr\nBd Au 0 1 -i*lr',
    params: 't = 1, lso = 0.06, lv = 0, lr = 0', nocc: 2, path: HEX_PATH, z2: true, edgeY: 16,
    note: 'Two copies of the Haldane model, one per spin, with opposite phases (spin-orbit coupling lso). The Chern number of the occupied pair is 0, but the Z2 invariant is 1. Rashba coupling lr mixes the spins and keeps Z2 = 1 until the gap closes.', scan: { px: 'lv', x0: 0, x1: 0.6 } },
  { id: 'bhz', name: 'Bernevig-Hughes-Zhang model', dim: 2,
    orbs: 'a_u 0 0 M-4*B\nb_u 0 0 -M+4*B\na_d 0 0 M-4*B\nb_d 0 0 -M+4*B',
    hops: 'a_u a_u 1 0 B\na_u a_u 0 1 B\nb_u b_u 1 0 -B\nb_u b_u 0 1 -B\na_u b_u 1 0 -i*A/2\nb_u a_u 1 0 -i*A/2\na_u b_u 0 1 -A/2\nb_u a_u 0 1 A/2\n'
      + 'a_d a_d 1 0 B\na_d a_d 0 1 B\nb_d b_d 1 0 -B\nb_d b_d 0 1 -B\na_d b_d 1 0 i*A/2\nb_d a_d 1 0 i*A/2\na_d b_d 0 1 -A/2\nb_d a_d 0 1 A/2',
    params: 'A = 1, B = 0.5, M = 1', nocc: 2, path: 'G: 0, 0; X: 1/2, 0; M: 1/2, 1/2; G: 0, 0', z2: true, edgeY: 20,
    note: 'The HgTe quantum-well model on a square lattice: a spin-up block H(k) and its time-reversed partner. The system is a quantum spin Hall insulator (Z2 = 1) for 0 < M < 4B, trivial for M < 0, and again for M > 8B (Z2 changes at the three gap closings M = 0, 4B, 8B).', scan: { px: 'M', x0: -1, x1: 5 } },
];
export function presetModel(p: Preset): Model { return parseModel(p.dim, p.orbs, p.hops, p.params); }
// Dirac and TRIM labels used in the paths are plain reduced coordinates; HEX_ORB is kept for tests that build custom honeycombs.
export const hexOrbit = HEX_ORB;
