// Frustrated magnets: Lanczos ground states of spin-1/2 Heisenberg/XXZ models with J1 and J2 on finite clusters of the square, triangular,
// honeycomb and kagome lattices (periodic, any supercell), static structure factor, bond (dimer) correlations, spin gap, and the classical
// Luttinger-Tisza ground state. Plain TypeScript, no DOM.
// H = sum_bonds J_b [ Jz Sz_i Sz_j + (Jxy/2)(S+_i S-_j + S-_i S+_j) ], J_b = J1 on nearest and J2 on next-nearest bonds, spin operators S.
import { lowest, symEig, tql2, matvec, rng, type CSR } from './spin-chains.ts';

export type LatticeId = 'square' | 'triangular' | 'honeycomb' | 'kagome';
type Vec = [number, number];
type Lat = { name: string; a1: Vec; a2: Vec; basis: Vec[] };
const S3 = Math.sqrt(3);
export const LATTICES: Record<LatticeId, Lat> = {
  square: { name: 'Square', a1: [1, 0], a2: [0, 1], basis: [[0, 0]] },
  triangular: { name: 'Triangular', a1: [1, 0], a2: [0.5, S3 / 2], basis: [[0, 0]] },
  honeycomb: { name: 'Honeycomb', a1: [1, 0], a2: [0.5, S3 / 2], basis: [[0, 0], [0.5, 1 / (2 * S3)]] },
  kagome: { name: 'Kagome', a1: [2, 0], a2: [1, S3], basis: [[0, 0], [1, 0], [0.5, S3 / 2]] },
};
export const MAX_N = 20;

// ---------------------------------------------------------------- geometry
const cart = (lat: Lat, m: number, n: number, b: number): Vec => [m * lat.a1[0] + n * lat.a2[0] + lat.basis[b][0], m * lat.a1[1] + n * lat.a2[1] + lat.basis[b][1]];
/** Shell distances and neighbour vectors of the infinite lattice: d1 (nearest), d2 (next-nearest) and, for each basis site, the vectors to its neighbours. */
export function shells(id: LatticeId) {
  const lat = LATTICES[id], nb = lat.basis.length, ds: number[] = [];
  const all: { a: number; b: number; v: Vec; d: number }[] = [];
  for (let a = 0; a < nb; a++) for (let m = -4; m <= 4; m++) for (let n = -4; n <= 4; n++) for (let b = 0; b < nb; b++) {
    const p = cart(lat, m, n, b), p0 = lat.basis[a], v: Vec = [p[0] - p0[0], p[1] - p0[1]], d = Math.hypot(v[0], v[1]); if (d > 1e-9) { all.push({ a, b, v, d }); ds.push(d); }
  }
  ds.sort((x, y) => x - y); const u: number[] = []; for (const d of ds) if (!u.length || d - u[u.length - 1] > 1e-6) u.push(d);
  return { d1: u[0], d2: u[1], all, nb, lat };
}
export type Cluster = { id: LatticeId; N: number; pos: Vec[]; bonds1: [number, number][]; bonds2: [number, number][]; d1: number; d2: number; nb: number; T1: Vec; T2: Vec };
/** Periodic cluster from supercell vectors T1 = (t1m, t1n) and T2 in units of the primitive vectors (integers). */
export function makeCluster(id: LatticeId, T1: Vec, T2: Vec): Cluster {
  const sh = shells(id), lat = sh.lat, nb = sh.nb, det = T1[0] * T2[1] - T1[1] * T2[0], ad = Math.abs(det);
  if (!T1.concat(T2).every(Number.isInteger)) throw new Error('The supercell vectors are whole numbers.');
  if (ad === 0) throw new Error('The two supercell vectors must not be parallel.');
  const N = ad * nb; if (N > MAX_N) throw new Error(`That cluster has ${N} sites; up to ${MAX_N} fit in the browser.`);
  if (N < 6) throw new Error(`That cluster has only ${N} sites; use at least 6.`);
  const md = (x: number) => ((x % ad) + ad) % ad, key = (m: number, n: number) => md(m * T2[1] - n * T2[0]) * ad + md(T1[0] * n - T1[1] * m);
  const cells: Vec[] = [[0, 0]], seen = new Set([key(0, 0)]);
  for (let h = 0; h < cells.length && cells.length < ad; h++) for (const [dm, dn] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const m = cells[h][0] + dm, n = cells[h][1] + dn, k = key(m, n); if (!seen.has(k)) { seen.add(k); cells.push([m, n]); } }
  const pos: Vec[] = []; for (const [m, n] of cells) for (let b = 0; b < nb; b++) pos.push(cart(lat, m, n, b));
  const R1: Vec = [T1[0] * lat.a1[0] + T1[1] * lat.a2[0], T1[0] * lat.a1[1] + T1[1] * lat.a2[1]], R2: Vec = [T2[0] * lat.a1[0] + T2[1] * lat.a2[0], T2[0] * lat.a1[1] + T2[1] * lat.a2[1]];
  const bonds1: [number, number][] = [], bonds2: [number, number][] = [];
  for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) for (let p = -3; p <= 3; p++) for (let q = -3; q <= 3; q++) {
    const dx = pos[j][0] + p * R1[0] + q * R2[0] - pos[i][0], dy = pos[j][1] + p * R1[1] + q * R2[1] - pos[i][1], d = Math.hypot(dx, dy);
    if (Math.abs(d - sh.d1) < 1e-6) bonds1.push([i, j]); else if (Math.abs(d - sh.d2) < 1e-6) bonds2.push([i, j]);
  }
  return { id, N, pos, bonds1, bonds2, d1: sh.d1, d2: sh.d2, nb, T1, T2 };
}
/** Smallest displacement between sites i and j over the periodic images (for correlation plots). */
export function minImage(c: Cluster, i: number, j: number): Vec {
  const lat = LATTICES[c.id], R1: Vec = [c.T1[0] * lat.a1[0] + c.T1[1] * lat.a2[0], c.T1[0] * lat.a1[1] + c.T1[1] * lat.a2[1]], R2: Vec = [c.T2[0] * lat.a1[0] + c.T2[1] * lat.a2[0], c.T2[0] * lat.a1[1] + c.T2[1] * lat.a2[1]];
  let best: Vec = [0, 0], bd = Infinity;
  for (let p = -2; p <= 2; p++) for (let q = -2; q <= 2; q++) { const dx = c.pos[j][0] + p * R1[0] + q * R2[0] - c.pos[i][0], dy = c.pos[j][1] + p * R1[1] + q * R2[1] - c.pos[i][1], d = Math.hypot(dx, dy); if (d < bd - 1e-12) { bd = d; best = [dx, dy]; } }
  return best;
}

// ---------------------------------------------------------------- Hamiltonian
export type Model = { J1: number; J2: number; Delta: number }; // Delta = Jz/Jxy
export type Sec = { N: number; nup: number; states: Int32Array; index: Int32Array; dim: number };
export function makeSector(N: number, nup: number): Sec {
  const index = new Int32Array(1 << N).fill(-1); let dim = 0;
  for (let x = 0; x < 1 << N; x++) { let c = 0, y = x; while (y) { y &= y - 1; c++; } if (c === nup) dim++; }
  const states = new Int32Array(dim); let k = 0;
  for (let x = 0; x < 1 << N; x++) { let c = 0, y = x; while (y) { y &= y - 1; c++; } if (c === nup) { states[k] = x; index[x] = k++; } }
  return { N, nup, states, index, dim };
}
const allBonds = (c: Cluster, m: Model): { i: number; j: number; J: number }[] => [...(m.J1 !== 0 ? c.bonds1.map(([i, j]) => ({ i, j, J: m.J1 })) : []), ...(m.J2 !== 0 ? c.bonds2.map(([i, j]) => ({ i, j, J: m.J2 })) : [])];
export function buildH(c: Cluster, m: Model, sec: Sec): CSR {
  const bs = allBonds(c, m), n = sec.dim, diag = new Float64Array(n), ptr = new Int32Array(n + 1);
  for (let r = 0; r < n; r++) { const s = sec.states[r]; let cnt = 0; for (const b of bs) if (((s >> b.i) & 1) !== ((s >> b.j) & 1)) cnt++; ptr[r + 1] = ptr[r] + cnt; }
  const col = new Int32Array(ptr[n]), val = new Float64Array(ptr[n]);
  for (let r = 0; r < n; r++) {
    const s = sec.states[r]; let d = 0, k = ptr[r];
    for (const b of bs) { const a = (s >> b.i) & 1, e = (s >> b.j) & 1; if (a === e) d += 0.25 * m.Delta * b.J; else { d -= 0.25 * m.Delta * b.J; col[k] = sec.index[s ^ ((1 << b.i) | (1 << b.j))]; val[k++] = 0.5 * b.J; } }
    diag[r] = d;
  }
  let norm = 0; for (let r = 0; r < n; r++) { let s = Math.abs(diag[r]); for (let k = ptr[r]; k < ptr[r + 1]; k++) s += Math.abs(val[k]); norm = Math.max(norm, s); }
  return { n, diag, ptr, col, val, norm };
}
/** y = (S_i . S_j) x with the XXZ weighting 1 (Heisenberg operator) in the sector. */
function applyBond(sec: Sec, i: number, j: number, x: Float64Array, y: Float64Array) {
  for (let r = 0; r < sec.dim; r++) { const s = sec.states[r], a = (s >> i) & 1, b = (s >> j) & 1; if (a === b) y[r] = 0.25 * x[r]; else { y[r] = -0.25 * x[r] + 0.5 * x[sec.index[s ^ ((1 << i) | (1 << j))]]; } }
}
const dot = (a: Float64Array, b: Float64Array) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; };

// ---------------------------------------------------------------- Lanczos for the lowest level (no re-orthogonalisation; the vector is rebuilt in a second pass)
export function ground(H: CSR, wantVec: boolean, seed = 7): { E: number; vec: Float64Array | null; iterations: number; converged: boolean } {
  const n = H.n;
  if (n <= 400) { const r = lowest(H, 1, wantVec, seed, 400); return { E: r.values[0], vec: wantVec ? r.vectors![0] : null, iterations: 0, converged: true }; }
  const u = rng(seed), v0 = new Float64Array(n); let nv = 0; for (let i = 0; i < n; i++) { v0[i] = u() - 0.5; nv += v0[i] * v0[i]; } nv = Math.sqrt(nv); for (let i = 0; i < n; i++) v0[i] /= nv;
  const alpha: number[] = [], beta: number[] = [0], w = new Float64Array(n); let v = Float64Array.from(v0), vp = new Float64Array(n), E = 0, conv = false, m = 0, last: { th: Float64Array; z: Float64Array } | null = null;
  const solve = (mm: number) => { const d = Float64Array.from(alpha.slice(0, mm)), e = new Float64Array(mm), Z = new Float64Array(mm * mm); for (let i = 0; i < mm; i++) Z[i * mm + i] = 1; for (let i = 1; i < mm; i++) e[i] = beta[i]; tql2(d, e, mm, Z); return { th: d, z: Z }; };
  const tol = 1e-10 * Math.max(1, H.norm);
  for (let j = 0; j < 500; j++) {
    matvec(H, v, w); let a = 0; for (let i = 0; i < n; i++) a += w[i] * v[i]; alpha.push(a);
    for (let i = 0; i < n; i++) w[i] -= a * v[i] + beta[j] * vp[i];
    let b = 0; for (let i = 0; i < n; i++) b += w[i] * w[i]; b = Math.sqrt(b); m = j + 1;
    if (m % 8 === 0 || b < 1e-12) { const r = solve(m); last = r; E = r.th[0]; if (Math.abs(b * r.z[(m - 1) * m]) < tol || b < 1e-12) { conv = true; break; } }
    beta.push(b); const t = vp; vp = v; v = t; for (let i = 0; i < n; i++) v[i] = w[i] / b;
  }
  if (!last || last.th.length !== m) { last = solve(m); E = last.th[0]; }
  let vec: Float64Array | null = null;
  if (wantVec) {
    vec = new Float64Array(n); let x = Float64Array.from(v0), xp = new Float64Array(n); const y = new Float64Array(n);
    for (let j = 0; j < m; j++) {
      const c = last.z[j * m]; for (let i = 0; i < n; i++) vec[i] += c * x[i];
      matvec(H, x, y); for (let i = 0; i < n; i++) y[i] -= alpha[j] * x[i] + beta[j] * xp[i];
      const bj = j + 1 < m ? beta[j + 1] : 1; const t = xp; xp = x; x = t; for (let i = 0; i < n; i++) x[i] = y[i] / bj;
    }
    let nn = 0; for (let i = 0; i < n; i++) nn += vec[i] * vec[i]; nn = Math.sqrt(nn); for (let i = 0; i < n; i++) vec[i] /= nn;
  }
  return { E, vec, iterations: m, converged: conv };
}

// ---------------------------------------------------------------- analysis
export type Analysis = {
  N: number; dim: number; E0: number; E0perSite: number; E0perBond: number; nBonds: number; spinGap: number | null; converged: boolean;
  C: Float64Array; // N x N matrix <S_i . S_j>
  bondE1: number | null; bondE2: number | null; s2: number;
  sq: { qx: number[]; qy: number[]; S: number[]; peak: { qx: number; qy: number; S: number } };
  dimer: { dist: number[]; corr: number[]; ref: number } | null;
};
export type Opts = { spinGap?: boolean; dimer?: boolean };
export function analyse(c: Cluster, m: Model, o: Opts = {}): Analysis {
  const N = c.N, sec = makeSector(N, N / 2), H = buildH(c, m, sec), low = ground(H, true), psi = low.vec!;
  const bonds = allBonds(c, m).length, C = new Float64Array(N * N), tmp = new Float64Array(sec.dim);
  for (let i = 0; i < N; i++) { C[i * N + i] = 0.75; for (let j = i + 1; j < N; j++) { applyBond(sec, i, j, psi, tmp); const v = dot(psi, tmp); C[i * N + j] = v; C[j * N + i] = v; } }
  const avg = (bs: [number, number][]) => (bs.length ? bs.reduce((a, [i, j]) => a + C[i * N + j], 0) / bs.length : null);
  let s2 = 0; for (let i = 0; i < N * N; i++) s2 += C[i];
  // structure factor on a grid of q (in units of 1/d1 so that the nearest-neighbour bond has length 1)
  const qx: number[] = [], qy: number[] = [], S: number[] = [], span = 2 * Math.PI, nq = 61; let peak = { qx: 0, qy: 0, S: -1 };
  for (let a = 0; a < nq; a++) for (let b = 0; b < nq; b++) {
    const x = (-span + (2 * span * a) / (nq - 1)) / c.d1, y = (-span + (2 * span * b) / (nq - 1)) / c.d1; let re = 0;
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) re += C[i * N + j] * Math.cos(x * (c.pos[i][0] - c.pos[j][0]) + y * (c.pos[i][1] - c.pos[j][1]));
    qx.push(x * c.d1); qy.push(y * c.d1); S.push(re / N); if (re / N > peak.S) peak = { qx: x * c.d1, qy: y * c.d1, S: re / N };
  }
  let sgap: number | null = null;
  if (o.spinGap !== false) { const s1 = makeSector(N, N / 2 + 1), l1 = ground(buildH(c, m, s1), false); sgap = l1.E - low.E; }
  let dimer: Analysis['dimer'] = null;
  if (o.dimer !== false && c.bonds1.length) {
    const [ri, rj] = c.bonds1[0], phi = new Float64Array(sec.dim); applyBond(sec, ri, rj, psi, phi);
    const b0 = dot(psi, phi), dist: number[] = [], corr: number[] = [], t2 = new Float64Array(sec.dim), cen = (i: number, j: number): Vec => { const v = minImage(c, i, j); return [c.pos[i][0] + v[0] / 2, c.pos[i][1] + v[1] / 2]; }, c0 = cen(ri, rj);
    c.bonds1.forEach(([i, j], k) => { if (k === 0) return; applyBond(sec, i, j, psi, t2); const bb = dot(psi, t2), v = dot(t2 === phi ? phi : phi, t2); void v; const cc = cen(i, j); let dx = cc[0] - c0[0], dy = cc[1] - c0[1];
      // distance between bond centres, minimum image on the cluster
      const lat = LATTICES[c.id], R1: Vec = [c.T1[0] * lat.a1[0] + c.T1[1] * lat.a2[0], c.T1[0] * lat.a1[1] + c.T1[1] * lat.a2[1]], R2: Vec = [c.T2[0] * lat.a1[0] + c.T2[1] * lat.a2[0], c.T2[0] * lat.a1[1] + c.T2[1] * lat.a2[1]]; let bd = Infinity;
      for (let p = -2; p <= 2; p++) for (let q2 = -2; q2 <= 2; q2++) bd = Math.min(bd, Math.hypot(dx + p * R1[0] + q2 * R2[0], dy + p * R1[1] + q2 * R2[1]));
      dist.push(bd / c.d1); corr.push(dot(t2, phi) - b0 * bb); });
    dimer = { dist, corr, ref: b0 };
  }
  return { N, dim: sec.dim, E0: low.E, E0perSite: low.E / N, E0perBond: bonds ? low.E / bonds : 0, nBonds: bonds, spinGap: sgap, converged: low.converged, C, bondE1: avg(c.bonds1), bondE2: avg(c.bonds2), s2, sq: { qx, qy, S, peak }, dimer };
}

// ---------------------------------------------------------------- classical Luttinger-Tisza
export type LT = { E: number; Eper: number; q: Vec; lambda: number; flat: boolean };
/** Minimum over q of the smallest eigenvalue of J(q); E per site = S^2 lambda_min / 2 for classical spins of length S = 1/2 (exact when the Luttinger-Tisza constraint can be met). */
export function luttingerTisza(id: LatticeId, J1: number, J2: number, S = 0.5): LT {
  const sh = shells(id), lat = sh.lat, nb = sh.nb, det = lat.a1[0] * lat.a2[1] - lat.a1[1] * lat.a2[0];
  const b1: Vec = [(2 * Math.PI * lat.a2[1]) / det, (-2 * Math.PI * lat.a2[0]) / det], b2: Vec = [(-2 * Math.PI * lat.a1[1]) / det, (2 * Math.PI * lat.a1[0]) / det];
  const terms = sh.all.filter((t) => Math.abs(t.d - sh.d1) < 1e-6 || Math.abs(t.d - sh.d2) < 1e-6).map((t) => ({ ...t, J: Math.abs(t.d - sh.d1) < 1e-6 ? J1 : J2 }));
  let best = Infinity, bq: Vec = [0, 0]; const ng = 48, lam: number[] = [];
  for (let a = 0; a < ng; a++) for (let b = 0; b < ng; b++) {
    const q: Vec = [(a / ng) * b1[0] + (b / ng) * b2[0], (a / ng) * b1[1] + (b / ng) * b2[1]], re = new Float64Array(nb * nb), im = new Float64Array(nb * nb);
    for (const t of terms) { const ph = q[0] * t.v[0] + q[1] * t.v[1]; re[t.a * nb + t.b] += t.J * Math.cos(ph); im[t.a * nb + t.b] += t.J * Math.sin(ph); }
    const M = new Float64Array(4 * nb * nb), n2 = 2 * nb;
    for (let i = 0; i < nb; i++) for (let j = 0; j < nb; j++) { M[i * n2 + j] = re[i * nb + j]; M[(i + nb) * n2 + j + nb] = re[i * nb + j]; M[i * n2 + j + nb] = -im[i * nb + j]; M[(i + nb) * n2 + j] = im[i * nb + j]; }
    // symmetrise (the matrix is Hermitian up to rounding)
    for (let i = 0; i < n2; i++) for (let j = i + 1; j < n2; j++) { const v = 0.5 * (M[i * n2 + j] + M[j * n2 + i]); M[i * n2 + j] = v; M[j * n2 + i] = v; }
    const ev = symEig(M, n2, false).values, l = ev[0]; lam.push(l); if (l < best - 1e-12) { best = l; bq = q; }
  }
  const flat = lam.filter((l) => Math.abs(l - best) < 1e-7).length > 0.2 * lam.length;
  return { E: (S * S * best * nb) / 2, Eper: (S * S * best) / 2, q: bq, lambda: best, flat };
}

export type Preset = { id: string; name: string; lat: LatticeId; T1: Vec; T2: Vec; J1: number; J2: number; Delta: number; note: string };
export const PRESETS: Preset[] = [
  { id: 'sq16', name: 'Square 4x4, Heisenberg (Neel order)', lat: 'square', T1: [4, 0], T2: [0, 4], J1: 1, J2: 0, Delta: 1, note: 'The unfrustrated reference: 16 spins on a torus, Neel structure factor peak at (pi, pi).' },
  { id: 'sqj2', name: 'Square 4x4, J2 = 0.5 J1 (maximally frustrated)', lat: 'square', T1: [4, 0], T2: [0, 4], J1: 1, J2: 0.5, Delta: 1, note: 'At J2/J1 = 0.5 Neel and stripe order compete; the structure factor peak weakens and moves.' },
  { id: 'sq20', name: 'Square, 20-site tilted cluster', lat: 'square', T1: [4, 2], T2: [-2, 4], J1: 1, J2: 0, Delta: 1, note: 'The 20-site square-lattice cluster with periodic vectors (4,2) and (-2,4), the largest used in many exact studies.' },
  { id: 'tri12', name: 'Triangular 12 sites (120 degree order fits)', lat: 'triangular', T1: [2, 2], T2: [-2, 4], J1: 1, J2: 0, Delta: 1, note: 'A 12-site triangular cluster whose periodic vectors fit the three-sublattice 120 degree order: the structure factor peaks at the K points of the Brillouin zone.' },
  { id: 'tri18', name: 'Triangular 18 sites (3x6 cells)', lat: 'triangular', T1: [3, 0], T2: [0, 6], J1: 1, J2: 0, Delta: 1, note: 'An 18-site triangular cluster that also fits the 120 degree order.' },
  { id: 'kag12', name: 'Kagome 12 sites (2x2 cells)', lat: 'kagome', T1: [2, 0], T2: [0, 2], J1: 1, J2: 0, Delta: 1, note: 'Smallest periodic kagome cluster: a small spin gap and no magnetic Bragg peak, the signature of a quantum spin liquid candidate.' },
  { id: 'kag18', name: 'Kagome 18 sites (3x2 cells)', lat: 'kagome', T1: [3, 0], T2: [0, 2], J1: 1, J2: 0, Delta: 1, note: 'Eighteen kagome spins, 48620 states in the Sz = 0 sector.' },
  { id: 'hon18', name: 'Honeycomb 18 sites (3x3 cells)', lat: 'honeycomb', T1: [3, 0], T2: [0, 3], J1: 1, J2: 0, Delta: 1, note: 'Honeycomb Heisenberg: Neel order on a bipartite lattice with only three neighbours per site.' },
  { id: 'hon18j2', name: 'Honeycomb 18 sites, J2 = 0.3 J1', lat: 'honeycomb', T1: [3, 0], T2: [0, 3], J1: 1, J2: 0.3, Delta: 1, note: 'Next-nearest-neighbour coupling frustrates the honeycomb Neel state.' },
];
