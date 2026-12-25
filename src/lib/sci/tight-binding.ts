// Tight binding: lattice vectors, orbitals and hoppings in one, two or three dimensions; neighbour-shell hopping rules; bulk bands along a
// k path; density of states (total and per orbital); filling and Fermi level; band velocity and effective mass; open ribbons, slabs and chains
// with edge weights; Berry phase, Wilson loop and Chern number (through the Fukui-Hatsugai-Suzuki code in topological-bands.ts).
// Plain TypeScript, no DOM. Units: energies in your hopping unit, lengths in your lattice unit, hbar = 1, k in reduced coordinates kappa
// (k = sum kappa_i b_i, b_i . a_j = 2 pi delta_ij).
// Convention (PythTB "convention I"): a hop line `i j R value` is <i, cell 0 | H | j, cell R> = value (its conjugate is added), and
// H_ij(k) = sum value * exp(2 pi i kappa . (R + r_j - r_i)) with r in reduced (fractional) coordinates, so eigenvalues are periodic in k.
import { compileExpr, parseParams, hermEig, embedEig, cellWeights, berryPhase, chernFHS, wilsonFlow, type CM, type Num, type Expr, type C } from './topological-bands.ts';

const TAU = 2 * Math.PI;
export type Vec3 = [number, number, number];
export type Orb = { name: string; frac: Vec3; eText: string; e: Expr };
export type Bond = { i: number; j: number; R: Vec3; tText: string; t: Expr };
export type Rule = { dText: string; d: number; tText: string; t: Expr };
export type Model = { dim: 1 | 2 | 3; a: Vec3[]; orbs: Orb[]; bonds: Bond[]; rules: Rule[]; params: { name: string; value: number }[] };
export type TB = {
  dim: 1 | 2 | 3; n: number; names: string[]; a: Vec3[]; b: Vec3[]; frac: Vec3[]; cart: Vec3[]; onsite: Float64Array;
  hops: { i: number; j: number; R: Vec3; re: number; im: number }[];
  /** How many neighbours each rule found around each orbital (one row per rule). */
  found: number[][];
};

const lines = (t: string) => t.split(/\r?\n/).map((l) => l.replace(/#.*$/, '').trim()).filter(Boolean);
const real = (s: string, what: string, vars: Record<string, number> = {}): number => {
  const v = compileExpr(s)(vars); if (Math.abs(v[1]) > 1e-12 || !Number.isFinite(v[0])) throw new Error(`${what} must be a real number (got "${s}").`); return v[0];
};
const dot = (u: number[], v: number[]) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
const sub = (u: number[], v: number[]): Vec3 => [u[0] - v[0], u[1] - v[1], u[2] - v[2]];

/** Parse the four text boxes. The number of lattice-vector lines is the dimension (1 to 3). */
export function parseModel(latText: string, orbText: string, hopText: string, ruleText: string, parText: string): Model {
  const params = parseParams(parText), vars = Object.fromEntries(params.map((p) => [p.name, p.value]));
  const la = lines(latText);
  if (la.length < 1 || la.length > 3) throw new Error('Give one, two or three lattice vectors, one per line, like  1 0 0  (x y z).');
  const a: Vec3[] = la.map((l, k) => {
    const w = l.split(/[\s,;]+/).filter(Boolean);
    if (w.length < 1 || w.length > 3) throw new Error(`Lattice vector ${k + 1} ("${l}"): write up to three numbers x y z.`);
    const v = w.map((s) => real(s, `Lattice vector ${k + 1}`, vars)); while (v.length < 3) v.push(0);
    return [v[0], v[1], v[2]] as Vec3;
  });
  const dim = a.length as 1 | 2 | 3;
  // the vectors must be independent
  const g = a.map((u) => a.map((v) => dot(u, v)));
  const det = dim === 1 ? g[0][0] : dim === 2 ? g[0][0] * g[1][1] - g[0][1] * g[1][0] : g[0][0] * (g[1][1] * g[2][2] - g[1][2] * g[2][1]) - g[0][1] * (g[1][0] * g[2][2] - g[1][2] * g[2][0]) + g[0][2] * (g[1][0] * g[2][1] - g[1][1] * g[2][0]);
  if (!(det > 1e-12)) throw new Error('The lattice vectors must point in different directions and not be zero.');
  const orbs: Orb[] = [];
  for (const l of lines(orbText)) {
    const w = l.split(/\s+/);
    if (w.length < dim + 1) throw new Error(`Orbital line "${l}": write  name ${Array.from({ length: dim }, (_, k) => 'f' + (k + 1)).join(' ')} energy  (positions as fractions of the lattice vectors, 0 to 1; the energy may be left out).`);
    if (orbs.some((o) => o.name === w[0])) throw new Error(`Two orbitals are called "${w[0]}".`);
    const f = w.slice(1, 1 + dim).map((s) => real(s, 'An orbital position')); while (f.length < 3) f.push(0);
    const eText = w.slice(1 + dim).join(' ') || '0';
    orbs.push({ name: w[0], frac: [f[0], f[1], f[2]], eText, e: compileExpr(eText) });
  }
  if (!orbs.length) throw new Error('Add at least one orbital.');
  if (orbs.length > 24) throw new Error('This tool handles up to 24 orbitals per cell.');
  const bonds: Bond[] = [];
  for (const l of lines(hopText)) {
    const w = l.split(/\s+/);
    if (w.length < 2 + dim + 1) throw new Error(`Hopping line "${l}": write  i j ${Array.from({ length: dim }, (_, k) => 'n' + (k + 1)).join(' ')} value  (cell offsets are whole numbers).`);
    const i = orbs.findIndex((o) => o.name === w[0]), j = orbs.findIndex((o) => o.name === w[1]);
    if (i < 0 || j < 0) throw new Error(`Hopping line "${l}": "${i < 0 ? w[0] : w[1]}" is not an orbital name.`);
    const R = w.slice(2, 2 + dim).map(Number); if (R.some((v) => !Number.isInteger(v))) throw new Error(`Hopping line "${l}": the cell offsets must be whole numbers.`);
    while (R.length < 3) R.push(0);
    const tText = w.slice(2 + dim).join(' ');
    bonds.push({ i, j, R: [R[0], R[1], R[2]], tText, t: compileExpr(tText) });
  }
  const rules: Rule[] = [];
  for (const l of lines(ruleText)) {
    const m = /^(\S+)\s+(.+)$/.exec(l); if (!m) throw new Error(`Neighbour rule "${l}": write  distance value  (for example 1 -t).`);
    const d = real(m[1], 'A rule distance', vars); if (!(d > 0)) throw new Error(`Neighbour rule "${l}": the distance must be positive.`);
    rules.push({ dText: m[1], d, tText: m[2], t: compileExpr(m[2]) });
  }
  return { dim, a, orbs, bonds, rules, params };
}

/** Reciprocal vectors b_i with b_i . a_j = 2 pi delta_ij (also for 1D and 2D lattices placed in 3D space). */
export function reciprocal(a: Vec3[]): Vec3[] {
  const d = a.length, g = a.map((u) => a.map((v) => dot(u, v)));
  const inv = invert(g);
  return a.map((_, i) => { const b: Vec3 = [0, 0, 0]; for (let j = 0; j < d; j++) for (let c = 0; c < 3; c++) b[c] += TAU * inv[i][j] * a[j][c]; return b; });
}
function invert(m: number[][]): number[][] {
  const n = m.length, A = m.map((r, i) => [...r, ...Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))]);
  for (let c = 0; c < n; c++) {
    let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
    [A[c], A[p]] = [A[p], A[c]]; const d = A[c][c]; for (let k = 0; k < 2 * n; k++) A[c][k] /= d;
    for (let r = 0; r < n; r++) if (r !== c) { const f = A[r][c]; for (let k = 0; k < 2 * n; k++) A[r][k] -= f * A[c][k]; }
  }
  return A.map((r) => r.slice(n));
}
export const toCart = (m: { a: Vec3[] }, f: ArrayLike<number>): Vec3 => { const o: Vec3 = [0, 0, 0]; m.a.forEach((v, i) => { for (let c = 0; c < 3; c++) o[c] += (f[i] ?? 0) * v[c]; }); return o; };

/** Evaluate expressions, apply the neighbour rules, and return the numbers. Rules add one bond per pair of sites at the given distance. */
export function evalModel(m: Model, over: Record<string, number> = {}): TB {
  const vars: Record<string, number> = {}; for (const p of m.params) vars[p.name] = p.value; Object.assign(vars, over);
  const n = m.orbs.length, onsite = new Float64Array(n), b = reciprocal(m.a);
  m.orbs.forEach((o, k) => { const e = o.e(vars); if (Math.abs(e[1]) > 1e-12 || !Number.isFinite(e[0])) throw new Error(`The energy of orbital ${o.name} must be a real number.`); onsite[k] = e[0]; });
  const cart = m.orbs.map((o) => toCart(m, o.frac));
  const hops: TB['hops'] = [];
  const val = (t: Expr, text: string) => { const v = t(vars); if (!Number.isFinite(v[0]) || !Number.isFinite(v[1])) throw new Error(`A hopping value is not a finite number (${text}).`); return v as C; };
  for (const bd of m.bonds) { const v = val(bd.t, bd.tText); hops.push({ i: bd.i, j: bd.j, R: bd.R, re: v[0], im: v[1] }); }
  const found: number[][] = [];
  const dim = m.dim, minLen = Math.min(...m.a.map((v) => Math.hypot(...v)));
  for (const r of m.rules) {
    const v = val(r.t, r.tText), cnt = new Array(n).fill(0), reach = Math.min(5, Math.ceil(r.d / minLen) + 1), tol = 1e-4 * r.d + 1e-9;
    const rng = (k: number) => (k < dim ? Array.from({ length: 2 * reach + 1 }, (_, q) => q - reach) : [0]);
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (const n1 of rng(0)) for (const n2 of rng(1)) for (const n3 of rng(2)) {
      if (i === j && n1 === 0 && n2 === 0 && n3 === 0) continue;
      const R: Vec3 = [n1, n2, n3], dc = sub(toCart(m, [m.orbs[j].frac[0] + n1, m.orbs[j].frac[1] + n2, m.orbs[j].frac[2] + n3]), cart[i]);
      if (Math.abs(Math.hypot(...dc) - r.d) > tol) continue;
      cnt[i]++;
      const keep = i < j || (i === j && (n1 > 0 || (n1 === 0 && (n2 > 0 || (n2 === 0 && n3 > 0)))));
      if (keep) hops.push({ i, j, R, re: v[0], im: v[1] });
    }
    found.push(cnt);
  }
  // an on-site hop (same orbital, same cell) is a shift of the energy
  const keep: TB['hops'] = [];
  for (const h of hops) { if (h.i === h.j && !h.R[0] && !h.R[1] && !h.R[2]) onsite[h.i] += h.re; else keep.push(h); }
  return { dim, n, names: m.orbs.map((o) => o.name), a: m.a, b, frac: m.orbs.map((o) => o.frac), cart, onsite, hops: keep, found };
}

// ---------------------------------------------------------------- Bloch Hamiltonian
export function bloch(M: TB, k: ArrayLike<number>): CM {
  const n = M.n, re = new Float64Array(n * n), im = new Float64Array(n * n);
  for (let a = 0; a < n; a++) re[a * n + a] = M.onsite[a];
  const k1 = k[0] ?? 0, k2 = k[1] ?? 0, k3 = k[2] ?? 0;
  for (const h of M.hops) {
    const fi = M.frac[h.i], fj = M.frac[h.j];
    const ph = TAU * (k1 * (h.R[0] + fj[0] - fi[0]) + k2 * (h.R[1] + fj[1] - fi[1]) + k3 * (h.R[2] + fj[2] - fi[2])), c = Math.cos(ph), s = Math.sin(ph);
    const vr = h.re * c - h.im * s, vi = h.re * s + h.im * c;
    re[h.i * n + h.j] += vr; im[h.i * n + h.j] += vi; re[h.j * n + h.i] += vr; im[h.j * n + h.i] -= vi;
  }
  return { n, re, im };
}
export const energies = (M: TB, k: ArrayLike<number>) => hermEig(bloch(M, k), false).values;
export const cartK = (M: TB, k: ArrayLike<number>): Vec3 => { const o: Vec3 = [0, 0, 0]; M.b.forEach((bv, i) => { for (let c = 0; c < 3; c++) o[c] += (k[i] ?? 0) * bv[c]; }); return o; };
/** Reduced coordinates of a Cartesian wave vector. */
export const reducedK = (M: TB, kc: ArrayLike<number>): number[] => M.a.map((av) => (av[0] * kc[0] + av[1] * kc[1] + av[2] * kc[2]) / TAU);

// ---------------------------------------------------------------- k paths and bands
export type KPoint = { label: string; k: number[] };
export function parsePath(text: string, dim: number): KPoint[] {
  const out: KPoint[] = [];
  for (const tok of text.split(/\s*[;\n]+\s*/).map((s) => s.trim()).filter(Boolean)) {
    const m = /^(?:([^:]+):)?\s*(.+)$/.exec(tok)!; const c = m[2].split(',').map((x) => real(x.trim(), 'A path coordinate'));
    if (c.length < dim) throw new Error(`Path point "${tok}": write  label: ${Array.from({ length: dim }, (_, k) => 'k' + (k + 1)).join(', ')}  (reduced coordinates such as G: 0, 0).`);
    out.push({ label: (m[1] ?? String(out.length + 1)).trim(), k: c.slice(0, dim) });
  }
  if (out.length < 2) throw new Error('A path needs at least two points.');
  return out;
}
export function pathCurve(M: { b: Vec3[] }, pts: KPoint[], perSeg: number) {
  const k: number[][] = [], x: number[] = [], ticks: { x: number; label: string }[] = [];
  const cart = (kk: number[]) => { const o = [0, 0, 0]; M.b.forEach((bv, i) => { for (let c = 0; c < 3; c++) o[c] += (kk[i] ?? 0) * bv[c]; }); return o; };
  let acc = 0;
  for (let s = 0; s < pts.length - 1; s++) {
    const A = pts[s].k, B = pts[s + 1].k, len = Math.hypot(...sub(cart(B), cart(A))) || 1e-9; ticks.push({ x: acc, label: pts[s].label });
    for (let i = 0; i < perSeg; i++) { const f = i / perSeg; k.push(A.map((v, c) => v + (B[c] - v) * f)); x.push(acc + len * f); }
    acc += len;
  }
  k.push([...pts[pts.length - 1].k]); x.push(acc); ticks.push({ x: acc, label: pts[pts.length - 1].label });
  return { k, x, ticks };
}
export function bandPath(M: TB, pts: KPoint[], perSeg = 60) {
  const P = pathCurve(M, pts, perSeg), bands: number[][] = Array.from({ length: M.n }, () => []);
  for (const k of P.k) { const e = energies(M, k); for (let q = 0; q < M.n; q++) bands[q].push(e[q]); }
  return { ...P, bands };
}

// ---------------------------------------------------------------- density of states and filling
export type Dos = { E: number[]; total: number[]; proj: number[][]; levels: Float64Array; nk: number; n: number; emin: number; emax: number };
/** Gaussian-broadened density of states from a Gamma-centred mesh of N points per periodic direction. total integrates to n (states per cell); proj[a] is the weight on orbital a. */
export function dosMesh(M: TB, N: number, eta: number, ne = 600, opts: { projected?: boolean; onProgress?: (f: number) => void; range?: [number, number] } = {}): Dos {
  if (!(eta > 0)) throw new Error('The smoothing width must be positive.');
  const dim = M.dim, n = M.n, Nk = N ** dim;
  if (Nk * n ** 3 > 6e7) throw new Error('That mesh is too large for this many orbitals; lower the mesh size.');
  const levels = new Float64Array(Nk * n), w = opts.projected ? new Float64Array(Nk * n * n) : null;
  const k = [0, 0, 0];
  for (let q = 0; q < Nk; q++) {
    let r = q; for (let c = 0; c < dim; c++) { k[c] = (r % N) / N; r = Math.floor(r / N); }
    const e = hermEig(bloch(M, k), !!w);
    for (let m = 0; m < n; m++) { levels[q * n + m] = e.values[m]; if (w) for (let a = 0; a < n; a++) w[(q * n + m) * n + a] = e.vre[a * n + m] ** 2 + e.vim[a * n + m] ** 2; }
    if (opts.onProgress && q % 512 === 0) opts.onProgress(q / Nk);
  }
  let lo = Infinity, hi = -Infinity; for (const v of levels) { lo = Math.min(lo, v); hi = Math.max(hi, v); }
  const emin = opts.range ? opts.range[0] : lo - 4 * eta, emax = opts.range ? opts.range[1] : hi + 4 * eta, de = (emax - emin) / (ne - 1);
  const E = Array.from({ length: ne }, (_, i) => emin + i * de), total = new Array(ne).fill(0), proj: number[][] = w ? Array.from({ length: n }, () => new Array(ne).fill(0)) : [];
  const norm = 1 / (Nk * eta * Math.sqrt(TAU)), reach = Math.ceil((5 * eta) / de);
  for (let q = 0; q < Nk * n; q++) {
    const i0 = Math.round((levels[q] - emin) / de);
    for (let i = Math.max(0, i0 - reach); i <= Math.min(ne - 1, i0 + reach); i++) {
      const g = Math.exp(-0.5 * ((E[i] - levels[q]) / eta) ** 2) * norm; total[i] += g;
      if (w) for (let a = 0; a < n; a++) proj[a][i] += g * w[q * n + a];
    }
  }
  return { E, total, proj, levels, nk: Nk, n, emin, emax };
}
export type Filling = { fermi: number; gap: number; metal: boolean; occupied: number; note: string };
/** Fermi level for `electrons` per cell (counting spin when spinDeg = 2) from the mesh levels: halfway between the last filled and first empty level. */
export function fermiLevel(levels: Float64Array, nk: number, electrons: number, spinDeg = 1): Filling {
  const sorted = Float64Array.from(levels).sort(), total = sorted.length, perState = spinDeg, want = (electrons * nk) / perState;
  if (!(electrons >= 0) || want > total + 1e-9) return { fermi: NaN, gap: NaN, metal: false, occupied: 0, note: `The cell has room for ${(total / nk) * spinDeg} electrons; ask for fewer.` };
  const m = Math.round(want);
  if (m <= 0) return { fermi: sorted[0], gap: 0, metal: false, occupied: 0, note: 'No electrons: the Fermi level is at the bottom of the bands.' };
  if (m >= total) return { fermi: sorted[total - 1], gap: 0, metal: false, occupied: total / nk, note: 'Every band is full.' };
  const a = sorted[m - 1], b = sorted[m], gap = b - a, spread = (sorted[total - 1] - sorted[0]) / total;
  const metal = gap < Math.max(1e-9, 3 * spread);
  return { fermi: (a + b) / 2, gap: metal ? 0 : gap, metal, occupied: m / nk * perState, note: metal ? 'Bands cross the Fermi level (a metal or semimetal).' : 'A gap separates filled and empty states on this mesh.' };
}

/** Eigenvalues on a Gamma-centred mesh (no smoothing, no eigenvectors). */
export function levelsMesh(M: TB, N: number): { levels: Float64Array; nk: number } {
  const dim = M.dim, n = M.n, nk = N ** dim, levels = new Float64Array(nk * n), k = [0, 0, 0];
  for (let q = 0; q < nk; q++) { let r = q; for (let c = 0; c < dim; c++) { k[c] = (r % N) / N; r = Math.floor(r / N); } levels.set(hermEig(bloch(M, k), false).values, q * n); }
  return { levels, nk };
}
/** Filling on an N mesh, with a check on a mesh twice as fine (when affordable): a "gap" that shrinks by a third or more is a band touching (a Dirac point the mesh missed), so the result is called gapless. */
export function fermiRefined(M: TB, N: number, electrons: number, spinDeg = 1): Filling & { gapFine?: number } {
  const a = levelsMesh(M, N), f = fermiLevel(a.levels, a.nk, electrons, spinDeg);
  if (!(f.gap > 0) || (2 * N) ** M.dim * M.n ** 3 > 4e7) return f;
  const b = levelsMesh(M, 2 * N), g = fermiLevel(b.levels, b.nk, electrons, spinDeg);
  if (g.gap < 0.67 * f.gap) return { ...g, fermi: f.fermi, gap: 0, metal: true, gapFine: g.gap, note: 'The gap shrinks as the mesh gets finer: the bands touch (a semimetal) or cross.' };
  return { ...f, gapFine: g.gap };
}

// ---------------------------------------------------------------- band velocity and effective mass
export type BandPoint = { E: number; v: Vec3; speed: number; invMass: number[][]; masses: number[] };
/** Energy of one band, its velocity grad E and inverse effective-mass tensor d2E/dk2 (hbar = 1), by central differences of step `h` in Cartesian k. dirs: how many Cartesian axes to use (the lattice's own dimension). */
export function bandPoint(M: TB, kRed: ArrayLike<number>, band: number, h = 1e-4): BandPoint {
  const kc = cartK(M, kRed), d = M.dim, E = (c: number[]) => energies(M, reducedK(M, c))[band];
  const e0 = E(kc), ax = [0, 1, 2].slice(0, Math.max(d, 1)), v: Vec3 = [0, 0, 0];
  const at = (dx: number[]) => E([kc[0] + dx[0], kc[1] + dx[1], kc[2] + dx[2]]);
  const unit = (i: number) => [0, 0, 0].map((_, c) => (c === i ? h : 0));
  for (const i of ax) v[i] = (at(unit(i)) - at(unit(i).map((x) => -x))) / (2 * h);
  const inv: number[][] = ax.map(() => ax.map(() => 0));
  for (const i of ax) for (const j of ax) {
    if (i === j) inv[i][j] = (at(unit(i)) - 2 * e0 + at(unit(i).map((x) => -x))) / (h * h);
    else { const ui = unit(i), uj = unit(j), pp = at(ui.map((x, c) => x + uj[c])), pm = at(ui.map((x, c) => x - uj[c])), mp = at(ui.map((x, c) => -x + uj[c])), mm = at(ui.map((x, c) => -x - uj[c])); inv[i][j] = (pp - pm - mp + mm) / (4 * h * h); }
  }
  const ev = symEigSmall(inv);
  return { E: e0, v, speed: Math.hypot(...v), invMass: inv, masses: ev.map((x) => (Math.abs(x) < 1e-9 ? Infinity : 1 / x)) };
}
/** Speed of a Dirac-like cone: the mean of |E(k + d) - E(k)| / |d| over the four small steps +-x and +-y (hbar = 1). Use where bands touch and the gradient is not defined. */
export function coneSpeed(M: TB, kRed: ArrayLike<number>, band: number, d = 0.01): number {
  const kc = cartK(M, kRed), e0 = energies(M, kRed)[band], dirs = M.dim >= 2 ? [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0]] : [[1, 0, 0], [-1, 0, 0]];
  let s = 0; for (const u of dirs) s += Math.abs(energies(M, reducedK(M, [kc[0] + d * u[0], kc[1] + d * u[1], kc[2]]))[band] - e0) / d;
  return s / dirs.length;
}
function symEigSmall(m: number[][]): number[] {
  const n = m.length, a = m.map((r) => [...r]);
  for (let sweep = 0; sweep < 50; sweep++) {
    let off = 0; for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) off += a[p][q] ** 2; if (off < 1e-24) break;
    for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
      if (Math.abs(a[p][q]) < 1e-300) continue;
      const th = 0.5 * Math.atan2(2 * a[p][q], a[q][q] - a[p][p]), c = Math.cos(th), s = Math.sin(th);
      for (let k = 0; k < n; k++) { const x = a[k][p], y = a[k][q]; a[k][p] = c * x - s * y; a[k][q] = s * x + c * y; }
      for (let k = 0; k < n; k++) { const x = a[p][k], y = a[q][k]; a[p][k] = c * x - s * y; a[q][k] = s * x + c * y; }
    }
  }
  return a.map((r, i) => r[i]).sort((x, y) => x - y);
}

// ---------------------------------------------------------------- open ribbons, slabs and chains
/** Hamiltonian of Ny cells stacked along the LAST lattice direction (open), with Bloch momentum kPar along the others. */
export function openH(M: TB, kPar: ArrayLike<number>, Ny: number): CM {
  const n = M.n, N = n * Ny, d = M.dim - 1, re = new Float64Array(N * N), im = new Float64Array(N * N);
  for (let y = 0; y < Ny; y++) for (let a = 0; a < n; a++) re[(y * n + a) * N + y * n + a] = M.onsite[a];
  for (const h of M.hops) {
    let ph = 0; for (let c = 0; c < d; c++) ph += (kPar[c] ?? 0) * (h.R[c] + M.frac[h.j][c] - M.frac[h.i][c]);
    ph *= TAU; const cs = Math.cos(ph), sn = Math.sin(ph), vr = h.re * cs - h.im * sn, vi = h.re * sn + h.im * cs, sh = h.R[d];
    for (let y = 0; y < Ny; y++) { const y2 = y + sh; if (y2 < 0 || y2 >= Ny) continue; const r = y * n + h.i, q = y2 * n + h.j; re[r * N + q] += vr; im[r * N + q] += vi; re[q * N + r] += vr; im[q * N + r] -= vi; }
  }
  return { n: N, re, im };
}
export type OpenBands = { x: number[]; ticks: { x: number; label: string }[]; E: number[][]; edge: number[][] };
/** Spectrum of the open structure along a k path in the periodic directions. edge = weight on the first cells minus the weight on the last cells (+1 one edge, -1 the other, 0 bulk). For a 1D chain there is nothing periodic: use openChain. */
export function openBands(M: TB, Ny: number, pts: KPoint[], perSeg = 30, edgeCells = 3): OpenBands {
  if (M.dim < 2) throw new Error('A chain has no periodic direction; use the open chain spectrum.');
  if (Ny * M.n > 240) throw new Error('Keep cells x orbitals at or below 240.');
  const P = pathCurve({ b: M.b.slice(0, M.dim - 1) }, pts.map((p) => ({ label: p.label, k: p.k.slice(0, M.dim - 1) })), perSeg);
  const E: number[][] = [], edge: number[][] = [], ec = Math.max(1, Math.min(edgeCells, Math.floor(Ny / 3)));
  for (const k of P.k) {
    const H = openH(M, k, Ny), e = embedEig(H), N = H.n; E.push(Array.from(e.values)); const ed: number[] = [];
    for (let m = 0; m < N; m++) { const w = cellWeights(e, N, M.n, m); let bt = 0, tp = 0; for (let y = 0; y < ec; y++) { bt += w[y]; tp += w[Ny - 1 - y]; } ed.push(bt - tp); }
    edge.push(ed);
  }
  return { x: P.x, ticks: P.ticks, E, edge };
}
export function openChain(M: TB, Nc: number) {
  if (M.dim !== 1) throw new Error('The open chain is for one-dimensional models.');
  const H = openH(M, [], Nc), e = embedEig(H), N = H.n;
  const edge = Array.from({ length: N }, (_, m) => { const w = cellWeights(e, N, M.n, m), ec = Math.max(1, Math.min(3, Math.floor(Nc / 3))); let b = 0, t = 0; for (let y = 0; y < ec; y++) { b += w[y]; t += w[Nc - 1 - y]; } return b - t; });
  return { values: Array.from(e.values), edge, weights: (m: number) => cellWeights(e, N, M.n, m), e };
}
/** The state of the open structure closest to energy E0 at k (for plotting its profile across the cells). */
export function openState(M: TB, kPar: ArrayLike<number>, Ny: number, E0: number, side: 'any' | 'first' | 'last' = 'any') {
  const H = openH(M, kPar, Ny), e = embedEig(H), N = H.n, n = M.n, ec = Math.max(1, Math.min(3, Math.floor(Ny / 3)));
  let best = 0, bd = Infinity;
  for (let m = 0; m < N; m++) { const w = cellWeights(e, N, n, m); let b = 0, t = 0; for (let y = 0; y < ec; y++) { b += w[y]; t += w[Ny - 1 - y]; } const d = Math.abs(e.values[m] - E0) + (side === 'first' && b < t ? 1e3 : 0) + (side === 'last' && t < b ? 1e3 : 0); if (d < bd) { bd = d; best = m; } }
  return { energy: e.values[best], weights: cellWeights(e, N, n, best) };
}

// ---------------------------------------------------------------- topology (1D and 2D models) through topological-bands.ts
export function toNum(M: TB): Num {
  if (M.dim > 2) throw new Error('Berry phase and Chern number are available for one- and two-dimensional models.');
  const pos = new Float64Array(2 * M.n); M.frac.forEach((f, i) => { pos[2 * i] = f[0]; pos[2 * i + 1] = M.dim === 2 ? f[1] : 0; });
  return { dim: M.dim as 1 | 2, n: M.n, names: M.names, pos, onsite: M.onsite, hops: M.hops.map((h) => ({ i: h.i, j: h.j, n1: h.R[0], n2: M.dim === 2 ? h.R[1] : 0, re: h.re, im: h.im })) };
}
export type Topology = { zak?: number; chern?: number; chernRaw?: number; curvature?: Float64Array; N?: number; gapMin?: number; wilson?: { ky: number[]; centres: number[][] } };
export function topology(M: TB, nocc: number, N = 24, wilsonSteps = 24): Topology {
  if (nocc < 1 || nocc >= M.n) throw new Error('Choose how many bands are filled: at least 1 and fewer than the number of orbitals.');
  const num = toNum(M);
  if (M.dim === 1) return { zak: berryPhase(num, [0, 0], [1, 0], nocc, 200) };
  const c = chernFHS(num, nocc, N), w = wilsonFlow(num, nocc, wilsonSteps, 60, true);
  return { chern: c.C, chernRaw: c.Craw, curvature: c.curvature, N: c.N, gapMin: c.gapMin, wilson: { ky: w.ky, centres: w.centres } };
}

// ---------------------------------------------------------------- presets
export type Preset = { id: string; name: string; note: string; lat: string; orbs: string; hops: string; rules: string; params: string; path: string; electrons: number; spin: 1 | 2; nocc: number; openY?: number; mesh?: number; edgeK?: string; edgeE?: number };
const HEX = '1 0\n1/2 sqrt(3)/2';
const HPATH = 'G: 0, 0; K: 2/3, 1/3; M: 1/2, 1/2; G: 0, 0';
export const PRESETS: Preset[] = [
  { id: 'graphene', name: 'Graphene (honeycomb)', note: 'Two sites per cell, nearest-neighbour hopping. Two Dirac cones touch at K; the Fermi velocity is 3 t a / 2 with a the bond length.', lat: HEX, orbs: 'A 1/3 1/3\nB 2/3 2/3', hops: '', rules: '1/sqrt(3) -t', params: 't = 1', path: HPATH, electrons: 1, spin: 1, nocc: 1, openY: 16, mesh: 60 },
  { id: 'chain', name: 'Chain with next-nearest hopping', note: 'One site per cell. Nearest hopping gives E = -2 t cos k; the second rule adds -2 t2 cos 2k.', lat: '1', orbs: 'A 0', hops: '', rules: '1 -t\n2 -t2', params: 't = 1, t2 = 0.25', path: 'G: 0; X: 1/2; G2: 1', electrons: 1, spin: 2, nocc: 1, mesh: 400 },
  { id: 'ssh', name: 'SSH chain', note: 'A weak bond inside the cell (v) and a strong bond between cells (w). With w > v the Zak phase is pi and an open chain has a state at each end.', lat: '1', orbs: 'A -1/4\nB 1/4', hops: 'A B 0 v\nA B -1 w', rules: '', params: 'v = 0.5, w = 1', path: 'G: 0; X: 1/2; G2: 1', electrons: 1, spin: 1, nocc: 1, mesh: 400 },
  { id: 'square', name: 'Square lattice with second neighbours', note: 'E = -2 t (cos kx + cos ky) - 4 t2 cos kx cos ky. The DOS has a logarithmic peak (van Hove) at E = 0 when t2 = 0.', lat: '1 0\n0 1', orbs: 'A 0 0', hops: '', rules: '1 -t\nsqrt(2) -t2', params: 't = 1, t2 = 0', path: 'G: 0, 0; X: 1/2, 0; M: 1/2, 1/2; G: 0, 0', electrons: 1, spin: 2, nocc: 1, openY: 20, mesh: 120 },
  { id: 'triangular', name: 'Triangular lattice', note: 'Six neighbours. E = -2 t (cos kx + cos ky + cos(kx + ky)) in reduced coordinates; the band is asymmetric, with the van Hove peak off centre.', lat: HEX, orbs: 'A 0 0', hops: '', rules: '1 -t', params: 't = 1', path: HPATH, electrons: 1, spin: 2, nocc: 1, mesh: 120 },
  { id: 'kagome', name: 'Kagome lattice', note: 'Three sites per cell. One flat band (a localised-state band) sits at the top, E = 2 t, touched by a Dirac cone.', lat: HEX, orbs: 'A 0 0\nB 1/2 0\nC 0 1/2', hops: '', rules: '1/2 -t', params: 't = 1', path: HPATH, electrons: 1, spin: 1, nocc: 1, openY: 12, mesh: 60 },
  { id: 'lieb', name: 'Lieb lattice', note: 'Square lattice with a site on every bond. A flat band sits at E = 0 and touches a Dirac cone at M.', lat: '1 0\n0 1', orbs: 'A 0 0\nB 1/2 0\nC 0 1/2', hops: '', rules: '1/2 -t', params: 't = 1', path: 'G: 0, 0; X: 1/2, 0; M: 1/2, 1/2; G: 0, 0', electrons: 1, spin: 1, nocc: 1, mesh: 60 },
  { id: 'checker', name: 'Checkerboard lattice', note: 'Two sites per cell; the second-neighbour hopping t2 runs along x on A and along y on B. At t2 = t one band is exactly flat.', lat: '1 0\n0 1', orbs: 'A 0 0\nB 1/2 1/2', hops: 'A A 1 0 -t2\nB B 0 1 -t2', rules: 'sqrt(2)/2 -t', params: 't = 1, t2 = 1', path: 'G: 0, 0; X: 1/2, 0; M: 1/2, 1/2; G: 0, 0', electrons: 1, spin: 1, nocc: 1, mesh: 60 },
  { id: 'haldane', name: 'Haldane model (Chern insulator)', note: 'Graphene with complex next-nearest hopping t2 e^(i phi) and a sublattice mass M: a Chern insulator for |M| < 3 sqrt(3) t2 |sin phi|, with one-way edge states on a ribbon.', lat: HEX, orbs: 'A 1/3 1/3 M\nB 2/3 2/3 -M', hops: 'A B 0 0 t1\nB A 1 0 t1\nB A 0 1 t1\nA A 0 1 t2*exp(i*phi)\nA A 1 -1 t2*exp(i*phi)\nA A -1 0 t2*exp(i*phi)\nB B 0 1 t2*exp(-i*phi)\nB B 1 -1 t2*exp(-i*phi)\nB B -1 0 t2*exp(-i*phi)', rules: '', params: 't1 = 1, t2 = 0.1, M = 0.2, phi = pi/2', path: HPATH, electrons: 1, spin: 1, nocc: 1, openY: 20, mesh: 60, edgeK: '0.5', edgeE: 0.19 },
  { id: 'cubic', name: 'Simple cubic', note: 'E = -2 t (cos kx + cos ky + cos kz). The bandwidth is 12 t.', lat: '1 0 0\n0 1 0\n0 0 1', orbs: 'A 0 0 0', hops: '', rules: '1 -t', params: 't = 1', path: 'G: 0, 0, 0; X: 1/2, 0, 0; M: 1/2, 1/2, 0; G: 0, 0, 0; R: 1/2, 1/2, 1/2; X: 1/2, 0, 0', electrons: 1, spin: 2, nocc: 1, openY: 12, mesh: 16 },
  { id: 'bcc', name: 'Body-centred cubic', note: 'One site per primitive cell, eight neighbours at sqrt(3)/2 (cube edge 1). E = -8 t cos(kx/2) cos(ky/2) cos(kz/2).', lat: '-1/2 1/2 1/2\n1/2 -1/2 1/2\n1/2 1/2 -1/2', orbs: 'A 0 0 0', hops: '', rules: 'sqrt(3)/2 -t', params: 't = 1', path: 'G: 0, 0, 0; H: 1/2, 1/2, 1/2; N: 1/2, 0, 0; G: 0, 0, 0', electrons: 1, spin: 2, nocc: 1, mesh: 16 },
  { id: 'fcc', name: 'Face-centred cubic', note: 'Twelve neighbours at 1/sqrt(2) (cube edge 1). The band minimum is at G (-12 t) and the maximum at X.', lat: '0 1/2 1/2\n1/2 0 1/2\n1/2 1/2 0', orbs: 'A 0 0 0', hops: '', rules: 'sqrt(2)/2 -t', params: 't = 1', path: 'G: 0, 0, 0; X: 0, 1/2, 1/2; W: 1/4, 1/2, 3/4; L: 1/2, 1/2, 1/2; G: 0, 0, 0', electrons: 1, spin: 2, nocc: 1, mesh: 16 },
  { id: 'diamond', name: 'Diamond lattice (s orbitals)', note: 'Two sites per cell, four neighbours each (the diamond or silicon skeleton). With one orbital per site and equal hopping the bands touch at W; real crystals need p orbitals.', lat: '0 1/2 1/2\n1/2 0 1/2\n1/2 1/2 0', orbs: 'A 0 0 0\nB 1/4 1/4 1/4', hops: '', rules: 'sqrt(3)/4 -t', params: 't = 1', path: 'G: 0, 0, 0; X: 0, 1/2, 1/2; W: 1/4, 1/2, 3/4; L: 1/2, 1/2, 1/2; G: 0, 0, 0', electrons: 1, spin: 2, nocc: 1, mesh: 14 },
];
