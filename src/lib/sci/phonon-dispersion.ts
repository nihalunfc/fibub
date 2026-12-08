// Phonon dispersion for spring (force-constant) models: dynamical matrix, dispersion along a k-path, density of states,
// harmonic heat capacity against Debye and Einstein, group velocities and eigenvectors. Plain TypeScript, no DOM.
// A bond joins atom i in the home cell to atom j in the cell R, with a central spring k along the bond and an optional
// transverse spring kt: force-constant tensor Phi = k n n^T + kt (1 - n n^T), potential 1/2 (u_j - u_i) Phi (u_j - u_i).
// The self terms follow from the bonds, so the acoustic sum rule (omega = 0 at Gamma) holds by construction.
// Method: Born and von Karman 1912; Maradudin et al. 1971; Togo and Tanaka 2015 Scr. Mater. 108, 1 (phonopy conventions).
import { symEig } from './spin-chains.ts';

export type Vec = [number, number, number];
export type Atom = { name: string; m: number; frac: Vec; pos: Vec };
export type Bond = { i: number; j: number; R: Vec; k: number; kt: number };
export type Crystal = { dim: 1 | 2 | 3; pol: 1 | 2 | 3; a: Vec[]; b: Vec[]; atoms: Atom[]; bonds: Bond[]; cellVolume: number; aLen: number };
export type Spec = { dim: 1 | 2 | 3; pol: 1 | 2 | 3; a: Vec[]; atoms: { name: string; m: number; frac: Vec }[]; shells: { k: number; kt: number }[]; explicit?: Bond[]; aLen?: number };

const dot = (u: Vec, v: Vec) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
const cross = (u: Vec, v: Vec): Vec => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
const norm = (u: Vec) => Math.sqrt(dot(u, u));

/** Reciprocal vectors with a_i . b_j = delta_ij (so q = 2 pi sum f_i b_i), padded for lower dimensions. */
function reciprocal(a: Vec[], dim: number): Vec[] {
  const a1 = a[0], a2 = dim >= 2 ? a[1] : ([0, 1, 0] as Vec), a3 = dim >= 3 ? a[2] : ([0, 0, 1] as Vec);
  const A1: Vec = a1, A2: Vec = a2, A3: Vec = a3, V = dot(A1, cross(A2, A3));
  const c = (u: Vec, v: Vec): Vec => { const x = cross(u, v); return [x[0] / V, x[1] / V, x[2] / V]; };
  return [c(A2, A3), c(A3, A1), c(A1, A2)];
}
export const frac2cart = (f: Vec, a: Vec[]): Vec => [f[0] * a[0][0] + f[1] * a[1][0] + f[2] * a[2][0], f[0] * a[0][1] + f[1] * a[1][1] + f[2] * a[2][1], f[0] * a[0][2] + f[1] * a[1][2] + f[2] * a[2][2]];

export function validateSpec(s: Spec): string {
  if (![1, 2, 3].includes(s.dim)) return 'Choose 1, 2 or 3 dimensions.';
  if (![1, 2, 3].includes(s.pol)) return 'The number of displacement directions must be 1, 2 or 3.';
  if (s.pol < s.dim) return 'You need at least as many displacement directions as lattice dimensions.';
  if (!s.atoms.length) return 'Add at least one atom.';
  if (s.atoms.length > 6) return 'Up to 6 atoms per cell, please.';
  for (const [i, at] of s.atoms.entries()) { if (!(at.m > 0) || !Number.isFinite(at.m)) return `Atom ${i + 1}: the mass must be a number above 0.`; if (at.frac.some((x) => !Number.isFinite(x))) return `Atom ${i + 1}: the position must be numbers.`; }
  for (let d = 0; d < s.dim; d++) for (const x of s.a[d] ?? []) if (!Number.isFinite(x)) return 'The lattice vectors must be numbers.';
  const A = s.a.slice(0, s.dim); if (A.length < s.dim) return 'Type one lattice vector for each dimension.';
  const vol = s.dim === 1 ? norm(A[0]) : s.dim === 2 ? norm(cross(A[0], A[1])) : Math.abs(dot(A[0], cross(A[1], A[2])));
  if (!(vol > 1e-9)) return 'The lattice vectors must not lie on one line or plane.';
  if (!s.shells.length && !(s.explicit && s.explicit.length)) return 'Add at least one spring (a shell constant or an explicit spring).';
  for (const sh of s.shells) if (!Number.isFinite(sh.k) || !Number.isFinite(sh.kt)) return 'Spring constants must be numbers.';
  return '';
}

/** Build the crystal: Cartesian positions, reciprocal vectors and the list of unique bonds from the shell constants and any explicit springs. */
export function buildCrystal(s: Spec): Crystal {
  const bad = validateSpec(s); if (bad) throw new Error(bad);
  const a: Vec[] = [0, 1, 2].map((d) => (d < s.dim ? ([...s.a[d]] as Vec) : d === 1 ? ([0, 1, 0] as Vec) : ([0, 0, 1] as Vec)));
  const atoms: Atom[] = s.atoms.map((t) => ({ ...t, pos: frac2cart(t.frac, a.map((v, d) => (d < s.dim ? v : ([0, 0, 0] as Vec)))) }));
  const dim = s.dim, bonds: Bond[] = [];
  const N = s.shells.length ? 3 : 0, rng = (d: number) => (d < dim ? Array.from({ length: 2 * N + 1 }, (_, i) => i - N) : [0]);
  const cand: { i: number; j: number; R: Vec; d: number }[] = [];
  const canon = (i: number, j: number, R: Vec) => i < j || (i === j && (R[0] > 0 || (R[0] === 0 && (R[1] > 0 || (R[1] === 0 && R[2] > 0)))));
  for (let i = 0; i < atoms.length; i++) for (let j = i; j < atoms.length; j++) for (const x of rng(0)) for (const y of rng(1)) for (const z of rng(2)) {
    const R: Vec = [x, y, z]; if (!canon(i, j, R)) continue;
    const t = frac2cart(R, a.map((v, d) => (d < dim ? v : ([0, 0, 0] as Vec)))), dd = norm([atoms[j].pos[0] + t[0] - atoms[i].pos[0], atoms[j].pos[1] + t[1] - atoms[i].pos[1], atoms[j].pos[2] + t[2] - atoms[i].pos[2]]);
    if (dd > 1e-8) cand.push({ i, j, R, d: dd });
  }
  const dists: number[] = []; for (const c of cand.slice().sort((p, q) => p.d - q.d)) if (!dists.length || c.d - dists[dists.length - 1] > 1e-6 * Math.max(1, c.d)) dists.push(c.d);
  for (const c of cand) { const sh = dists.findIndex((d) => Math.abs(d - c.d) <= 1e-6 * Math.max(1, c.d)); if (sh >= 0 && sh < s.shells.length && (s.shells[sh].k !== 0 || s.shells[sh].kt !== 0)) bonds.push({ i: c.i, j: c.j, R: c.R, k: s.shells[sh].k, kt: s.shells[sh].kt }); }
  for (const e of s.explicit ?? []) bonds.push(e);
  const vol = dim === 1 ? norm(a[0]) : dim === 2 ? norm(cross(a[0], a[1])) : Math.abs(dot(a[0], cross(a[1], a[2])));
  return { dim, pol: s.pol, a, b: reciprocal(a, dim), atoms, bonds, cellVolume: vol, aLen: s.aLen ?? norm(a[0]) };
}
/** The bond vector from atom i in the home cell to atom j in cell R. */
export function bondVector(c: Crystal, b: Bond): Vec {
  const t = frac2cart(b.R, c.a.map((v, d) => (d < c.dim ? v : ([0, 0, 0] as Vec))));
  return [c.atoms[b.j].pos[0] + t[0] - c.atoms[b.i].pos[0], c.atoms[b.j].pos[1] + t[1] - c.atoms[b.i].pos[1], c.atoms[b.j].pos[2] + t[2] - c.atoms[b.i].pos[2]];
}
const phi = (c: Crystal, b: Bond) => {
  const d = bondVector(c, b), r = norm(d), n = d.map((x) => x / r), p = c.pol, P = new Float64Array(p * p);
  for (let u = 0; u < p; u++) for (let v = 0; v < p; v++) P[u * p + v] = b.k * n[u] * n[v] + b.kt * ((u === v ? 1 : 0) - n[u] * n[v]);
  return { P, d };
};

/** The Hermitian dynamical matrix at the Cartesian wave vector q (rad per length): real part A and imaginary part B, size n = atoms x pol. */
export function dynamicalMatrix(c: Crystal, q: Vec, withDeriv = false) {
  const p = c.pol, na = c.atoms.length, n = na * p, A = new Float64Array(n * n), B = new Float64Array(n * n);
  const dA = withDeriv ? [0, 1, 2].map(() => new Float64Array(n * n)) : null, dB = withDeriv ? [0, 1, 2].map(() => new Float64Array(n * n)) : null;
  for (const b of c.bonds) {
    const { P, d } = phi(c, b), ph = q[0] * d[0] + q[1] * d[1] + q[2] * d[2], co = Math.cos(ph), si = Math.sin(ph);
    const mi = c.atoms[b.i].m, mj = c.atoms[b.j].m, wij = 1 / Math.sqrt(mi * mj);
    for (let u = 0; u < p; u++) for (let v = 0; v < p; v++) {
      const f = P[u * p + v];
      A[(b.i * p + u) * n + b.i * p + v] += f / mi; A[(b.j * p + u) * n + b.j * p + v] += f / mj;
      // off-diagonal: -Phi e^{i q.d} / sqrt(mi mj) in block (i,j) and its conjugate transpose in block (j,i)
      A[(b.i * p + u) * n + b.j * p + v] -= f * wij * co; B[(b.i * p + u) * n + b.j * p + v] -= f * wij * si;
      A[(b.j * p + v) * n + b.i * p + u] -= f * wij * co; B[(b.j * p + v) * n + b.i * p + u] += f * wij * si;
      if (withDeriv) for (let x = 0; x < 3; x++) {
        // d/dq_x of the off-diagonal blocks: -Phi (i d_x) e^{i q.d} = -Phi d_x (-sin + i cos)
        dA![x][(b.i * p + u) * n + b.j * p + v] -= f * wij * (-si) * d[x]; dB![x][(b.i * p + u) * n + b.j * p + v] -= f * wij * co * d[x];
        dA![x][(b.j * p + v) * n + b.i * p + u] -= f * wij * (-si) * d[x]; dB![x][(b.j * p + v) * n + b.i * p + u] += f * wij * co * d[x];
      }
    }
  }
  return { n, A, B, dA, dB };
}

const embed = (A: Float64Array, B: Float64Array, n: number) => { const M = new Float64Array(4 * n * n), m = 2 * n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { M[i * m + j] = A[i * n + j]; M[i * m + n + j] = -B[i * n + j]; M[(n + i) * m + j] = B[i * n + j]; M[(n + i) * m + n + j] = A[i * n + j]; } return M; };
export type Mode = { omega: number[]; vec?: { re: Float64Array; im: Float64Array }[] };
/** Frequencies (sorted, negative where the model is unstable) and optionally eigenvectors at q. */
export function modes(c: Crystal, q: Vec, vectors = false): Mode {
  const { n, A, B } = dynamicalMatrix(c, q), M = embed(A, B, n), e = symEig(M, 2 * n, vectors);
  const omega: number[] = [], vec: { re: Float64Array; im: Float64Array }[] = [];
  for (let k = 0; k < n; k++) {
    const w2 = e.values[2 * k]; omega.push(w2 >= 0 ? Math.sqrt(w2) : -Math.sqrt(-w2));
    if (vectors) { const re = new Float64Array(n), im = new Float64Array(n); for (let i = 0; i < n; i++) { re[i] = e.vectors![i * 2 * n + 2 * k]; im[i] = e.vectors![(n + i) * 2 * n + 2 * k]; } let s = 0; for (let i = 0; i < n; i++) s += re[i] ** 2 + im[i] ** 2; s = Math.sqrt(s); for (let i = 0; i < n; i++) { re[i] /= s; im[i] /= s; } vec.push({ re, im }); }
  }
  return vectors ? { omega, vec } : { omega };
}
/** Group velocity of each band at q by the Hellmann-Feynman rule v = <e| dD/dq |e> / (2 omega). Returns the speed (and the vector) per band. */
export function groupVelocities(c: Crystal, q: Vec): { speed: number[]; v: Vec[] } {
  const { n, A, B, dA, dB } = dynamicalMatrix(c, q, true), e = symEig(embed(A, B, n), 2 * n, true), speed: number[] = [], vs: Vec[] = [];
  for (let k = 0; k < n; k++) {
    const w2 = e.values[2 * k], w = Math.sqrt(Math.max(w2, 0)), v: Vec = [0, 0, 0];
    // eigenvector x + i y; <e|dD|e> = sum conj(e_i) dD_ij e_j with dD = dA + i dB
    const re = new Float64Array(n), im = new Float64Array(n); for (let i = 0; i < n; i++) { re[i] = e.vectors![i * 2 * n + 2 * k]; im[i] = e.vectors![(n + i) * 2 * n + 2 * k]; }
    let nn = 0; for (let i = 0; i < n; i++) nn += re[i] ** 2 + im[i] ** 2;
    for (let x = 0; x < 3; x++) { let s = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const a = dA![x][i * n + j], b = dB![x][i * n + j]; s += (re[i] * re[j] + im[i] * im[j]) * a + (re[i] * im[j] - im[i] * re[j]) * -b; } v[x] = w > 1e-9 ? s / nn / (2 * w) : NaN; }
    vs.push(v); speed.push(Math.hypot(v[0], v[1], v[2]));
  }
  return { speed, v: vs };
}

// ---------------------------------------------------------------- k-paths
export type KPoint = { label: string; f: Vec }; // fractional coordinates of the reciprocal lattice vectors b_i (q = 2 pi sum f_i b_i)
export const qOf = (c: Crystal, f: Vec): Vec => { const b = c.b.map((v) => v); return [2 * Math.PI * (f[0] * b[0][0] + f[1] * b[1][0] + f[2] * b[2][0]), 2 * Math.PI * (f[0] * b[0][1] + f[1] * b[1][1] + f[2] * b[2][1]), 2 * Math.PI * (f[0] * b[0][2] + f[1] * b[1][2] + f[2] * b[2][2])]; };
/** Fractional coordinates of a Cartesian point given in units of 2 pi / a. */
export const cartToFrac = (c: Crystal, k: Vec): Vec => { return [dot(k, c.a[0]) / c.aLen, c.dim >= 2 ? dot(k, c.a[1]) / c.aLen : 0, c.dim >= 3 ? dot(k, c.a[2]) / c.aLen : 0]; };
export type Path = { points: KPoint[]; breaks: boolean[] }; // breaks[i]: the path jumps between points i and i+1
export function pathData(c: Crystal, path: KPoint[], perSegment = 60, breaks: boolean[] = []): { q: Vec[]; dist: number[]; ticks: { x: number; label: string }[] } {
  const q: Vec[] = [], dist: number[] = [], ticks: { x: number; label: string }[] = []; let x = 0;
  for (let s = 0; s < path.length - 1; s++) {
    const f0 = path[s].f, f1 = path[s + 1].f, q0 = qOf(c, f0), q1 = qOf(c, f1), len = norm([q1[0] - q0[0], q1[1] - q0[1], q1[2] - q0[2]]);
    if (s === 0) ticks.push({ x: 0, label: path[0].label });
    if (breaks[s]) { x += 0; ticks[ticks.length - 1] = { x: ticks[ticks.length - 1].x, label: ticks[ticks.length - 1].label + '|' + path[s + 1].label }; continue; }
    const n = Math.max(2, Math.round(perSegment));
    for (let k = 0; k <= n; k++) { if (k === 0 && s > 0 && !breaks[s - 1]) continue; const t = k / n; q.push([q0[0] + t * (q1[0] - q0[0]), q0[1] + t * (q1[1] - q0[1]), q0[2] + t * (q1[2] - q0[2])]); dist.push(x + t * len); }
    x += len; ticks.push({ x, label: path[s + 1].label });
  }
  return { q, dist, ticks };
}
export function bandsAlong(c: Crystal, q: Vec[]): number[][] { return q.map((v) => modes(c, v).omega); }

// ---------------------------------------------------------------- density of states and thermodynamics
/** All frequencies on a Gamma-centred n1 x n2 x n3 mesh of the Brillouin zone. */
export function meshFrequencies(c: Crystal, mesh: [number, number, number], stop?: () => boolean): { w: Float64Array; nq: number; nb: number } | null {
  const nb = c.atoms.length * c.pol, nq = mesh[0] * (c.dim >= 2 ? mesh[1] : 1) * (c.dim >= 3 ? mesh[2] : 1), w = new Float64Array(nq * nb); let p = 0;
  for (let i = 0; i < mesh[0]; i++) for (let j = 0; j < (c.dim >= 2 ? mesh[1] : 1); j++) for (let k = 0; k < (c.dim >= 3 ? mesh[2] : 1); k++) {
    const m = modes(c, qOf(c, [i / mesh[0], c.dim >= 2 ? j / mesh[1] : 0, c.dim >= 3 ? k / mesh[2] : 0]));
    for (let b = 0; b < nb; b++) w[p++] = m.omega[b]; if (stop && (p / nb) % 256 === 0 && stop()) return null;
  }
  return { w, nq, nb };
}
export type Dos = { w: number[]; g: number[]; total: number; wmax: number };
/** Histogram density of states per unit cell, normalised to the number of modes, smoothed with a Gaussian of width sigma (in omega units; 0 = none). */
export function dosHistogram(freq: { w: Float64Array; nq: number; nb: number }, bins = 240, sigma = 0, wmaxIn?: number): Dos {
  let wmax = wmaxIn ?? 0; if (!wmaxIn) for (const x of freq.w) if (x > wmax) wmax = x; wmax *= 1.02; if (!(wmax > 0)) wmax = 1;
  const h = wmax / bins, g = new Float64Array(bins);
  for (const x of freq.w) { const b = Math.floor(Math.max(0, x) / h); if (b >= 0 && b < bins) g[b] += 1; }
  const s = sigma > 0 ? sigma / h : 0; let gs = g;
  if (s > 0.3) { const rad = Math.ceil(4 * s), ker: number[] = []; for (let k = -rad; k <= rad; k++) ker.push(Math.exp(-0.5 * (k / s) ** 2)); const ks = ker.reduce((p, q) => p + q, 0); gs = new Float64Array(bins); for (let i = 0; i < bins; i++) for (let k = -rad; k <= rad; k++) { let j = i + k; if (j < 0) j = -j - 1; if (j >= bins) j = 2 * bins - 1 - j; if (j >= 0 && j < bins) gs[i] += g[j] * ker[k + rad] / ks; } }
  const w = Array.from({ length: bins }, (_, i) => (i + 0.5) * h), out = Array.from(gs, (v) => v / (freq.nq * h)); // per cell: integral = number of modes per cell
  return { w, g: out, total: out.reduce((p, q) => p + q, 0) * h, wmax };
}
/** Einstein function x^2 e^x / (e^x - 1)^2 (heat capacity of one oscillator in units of k_B). */
export function einsteinC(x: number): number { if (x < 1e-6) return 1 - x * x / 12; if (x > 700) return 0; const e = Math.exp(-x); return (x * x * e) / ((1 - e) * (1 - e)); }
/** Heat capacity per atom, in units of k_B, at temperature T (same units as hbar omega / k_B), from the density of states. */
export function heatCapacity(dos: Dos, T: number, nAtoms: number, hw: number): number {
  const h = dos.wmax / dos.w.length; let s = 0;
  for (let i = 0; i < dos.w.length; i++) { const wi = dos.w[i] * hw; if (wi > 0) s += dos.g[i] * einsteinC(wi / T); }
  return (s * h) / nAtoms;
}
/** Heat capacity per atom in units of k_B directly from every frequency (no histogram error). */
export function heatCapacityExact(freq: { w: Float64Array; nq: number; nb: number }, T: number, nAtoms: number, hw: number): number {
  let top = 0; for (const x of freq.w) if (x > top) top = x; const thr = 1e-7 * top; let s = 0; for (const x of freq.w) if (x > thr) s += einsteinC((x * hw) / T); return s / freq.nq / nAtoms;
}
/** Debye heat capacity in d dimensions, per mode, scaled to `modes` modes per atom (units of k_B): d^2 (T/th)^d integral_0^{th/T} x^{d+1} e^x/(e^x-1)^2 dx. */
export function debyeC(T: number, theta: number, d: 1 | 2 | 3, modesPerAtom: number): number {
  const xm = theta / T, n = 1500, h = xm / n; let s = 0;
  for (let i = 0; i <= n; i++) { const x = i * h, e = Math.exp(-x), v = x < 1e-9 ? (d === 1 ? 1 : 0) : (x ** (d + 1)) * e / ((1 - e) * (1 - e)); s += (i === 0 || i === n ? 0.5 : 1) * v; }
  const per = d * d * (T / theta) ** d * s * h; return per * (modesPerAtom / d);
}
export function fitDebye(T: number[], C: number[], d: 1 | 2 | 3, modesPerAtom: number, lo: number, hi: number): { theta: number; rms: number } {
  const err = (th: number) => { let s = 0; for (let i = 0; i < T.length; i++) s += (debyeC(T[i], th, d, modesPerAtom) - C[i]) ** 2; return Math.sqrt(s / T.length); };
  let a = lo, b = hi; const g = (Math.sqrt(5) - 1) / 2; let x1 = b - g * (b - a), x2 = a + g * (b - a), f1 = err(x1), f2 = err(x2);
  for (let i = 0; i < 60; i++) { if (f1 < f2) { b = x2; x2 = x1; f2 = f1; x1 = b - g * (b - a); f1 = err(x1); } else { a = x1; x1 = x2; f1 = f2; x2 = a + g * (b - a); f2 = err(x2); } }
  const th = (a + b) / 2; return { theta: th, rms: err(th) };
}
export function fitEinstein(T: number[], C: number[], modesPerAtom: number, lo: number, hi: number): { theta: number; rms: number } {
  const err = (th: number) => { let s = 0; for (let i = 0; i < T.length; i++) s += (modesPerAtom * einsteinC(th / T[i]) - C[i]) ** 2; return Math.sqrt(s / T.length); };
  let a = lo, b = hi; const g = (Math.sqrt(5) - 1) / 2; let x1 = b - g * (b - a), x2 = a + g * (b - a), f1 = err(x1), f2 = err(x2);
  for (let i = 0; i < 60; i++) { if (f1 < f2) { b = x2; x2 = x1; f2 = f1; x1 = b - g * (b - a); f1 = err(x1); } else { a = x1; x1 = x2; f1 = f2; x2 = a + g * (b - a); f2 = err(x2); } }
  const th = (a + b) / 2; return { theta: th, rms: err(th) };
}
/** Sound speeds at Gamma: omega / |q| for a tiny q along the direction (Cartesian, normalised here), for every band. */
export function soundSpeeds(c: Crystal, dir: Vec): number[] {
  const nrm = norm(dir) || 1, eps = 1e-4 / c.aLen, q: Vec = [dir[0] / nrm * eps, dir[1] / nrm * eps, dir[2] / nrm * eps];
  return modes(c, q).omega.map((w) => w / eps);
}

// ---------------------------------------------------------------- presets
const sqrt3 = Math.sqrt(3), H = sqrt3 / 2;
type Preset = { id: string; name: string; note: string; spec: Spec; path: KPoint[]; breaks?: boolean[]; thermo: { modes: number; d: 1 | 2 | 3 } };
const P0: Vec = [0, 0, 0];
const K = (label: string, c: Vec, spec: Spec): KPoint => { const cr = buildCrystal(spec); return { label, f: cartToFrac(cr, c) }; };
const mk = (spec: Spec, pts: [string, Vec][], breaks: boolean[] = []): { path: KPoint[]; breaks: boolean[] } => ({ path: pts.map(([l, c]) => K(l, c, spec)), breaks });
const one = (id: string, name: string, note: string, spec: Spec, pts: [string, Vec][], breaks: boolean[] = [], d: 1 | 2 | 3 = spec.dim): Preset => ({ id, name, note, spec, ...mk(spec, pts, breaks), thermo: { modes: spec.pol, d } });
const ID = { name: 'A', m: 1, frac: P0 };
export const PRESETS: Preset[] = [
  one('mono1d', '1D monatomic chain (nearest-neighbour springs)', 'omega = 2 sqrt(k/m) |sin(q a / 2)|: one acoustic band, sound speed a sqrt(k/m).',
    { dim: 1, pol: 1, a: [[1, 0, 0]], atoms: [ID], shells: [{ k: 1, kt: 0 }] }, [['Γ', P0], ['X', [0.5, 0, 0]]]),
  one('di1d', '1D diatomic chain (masses 1 and 2)', 'Two bands with a gap between the acoustic and optical branches: omega^2 = k (1/m1 + 1/m2) +- k sqrt((1/m1 + 1/m2)^2 - 4 sin^2(q d) / (m1 m2)), d = spacing.',
    { dim: 1, pol: 1, a: [[2, 0, 0]], atoms: [{ name: 'A', m: 1, frac: P0 }, { name: 'B', m: 2, frac: [0.5, 0, 0] }], shells: [{ k: 1, kt: 0 }] }, [['Γ', P0], ['X', [0.25, 0, 0]]]),
  one('sq2d', '2D square lattice (nearest + next-nearest springs)', 'Two in-plane polarisations; with next-nearest springs the shear resistance is non-zero in every direction.',
    { dim: 2, pol: 2, a: [[1, 0, 0], [0, 1, 0]], atoms: [ID], shells: [{ k: 1, kt: 0 }, { k: 0.5, kt: 0 }] }, [['Γ', P0], ['X', [0.5, 0, 0]], ['M', [0.5, 0.5, 0]], ['Γ', P0]]),
  one('tri2d', '2D triangular lattice (nearest-neighbour springs)', 'Isotropic elastic medium: the transverse and longitudinal sound speeds differ by a factor sqrt(3).',
    { dim: 2, pol: 2, a: [[1, 0, 0], [0.5, H, 0]], atoms: [ID], shells: [{ k: 1, kt: 0 }] }, [['Γ', P0], ['M', [0, 1 / sqrt3, 0]], ['K', [2 / 3, 0, 0]], ['Γ', P0]]),
  one('hex2d', 'Honeycomb sheet, graphene-like (in-plane and flexural, 3 polarisations)', 'Six bands: in-plane acoustic and optical, and out-of-plane (flexural) branches. Pair springs plus a transverse constant give a linear flexural band; the true q^2 dependence of a free sheet needs bond-bending terms.',
    { dim: 2, pol: 3, a: [[1, 0, 0], [0.5, H, 0]], atoms: [{ name: 'A', m: 1, frac: [0, 0, 0] }, { name: 'B', m: 1, frac: [1 / 3, 1 / 3, 0] }], shells: [{ k: 1, kt: 0.15 }, { k: 0.2, kt: 0.03 }] }, [['Γ', P0], ['M', [0, 1 / sqrt3, 0]], ['K', [2 / 3, 0, 0]], ['Γ', P0]]),
  one('sc3d', '3D simple cubic (nearest + next-nearest springs)', 'Three acoustic branches, no optical ones. Next-nearest springs keep the lattice stable against shear.',
    { dim: 3, pol: 3, a: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], atoms: [ID], shells: [{ k: 1, kt: 0 }, { k: 0.5, kt: 0 }] }, [['Γ', P0], ['X', [0.5, 0, 0]], ['M', [0.5, 0.5, 0]], ['Γ', P0], ['R', [0.5, 0.5, 0.5]], ['X', [0.5, 0, 0]], ['M', [0.5, 0.5, 0]], ['R', [0.5, 0.5, 0.5]]], [false, false, false, false, false, true, false]),
  one('bcc3d', '3D body-centred cubic (nearest + next-nearest springs)', 'Primitive cell of the bcc lattice with nearest (8) and next-nearest (6) springs.',
    { dim: 3, pol: 3, a: [[-0.5, 0.5, 0.5], [0.5, -0.5, 0.5], [0.5, 0.5, -0.5]], atoms: [ID], shells: [{ k: 1, kt: 0 }, { k: 0.6, kt: 0 }], aLen: 1 }, [['Γ', P0], ['H', [0, 0, 1]], ['N', [0.5, 0.5, 0]], ['Γ', P0], ['P', [0.5, 0.5, 0.5]], ['H', [0, 0, 1]], ['P', [0.5, 0.5, 0.5]], ['N', [0.5, 0.5, 0]]], [false, false, false, false, false, true, false]),
  one('fcc3d', '3D face-centred cubic (nearest-neighbour springs)', 'Central nearest-neighbour springs only (12 neighbours): omega^2 has a closed form along high-symmetry lines; used in the checks against numpy.',
    { dim: 3, pol: 3, a: [[0, 0.5, 0.5], [0.5, 0, 0.5], [0.5, 0.5, 0]], atoms: [ID], shells: [{ k: 1, kt: 0 }], aLen: 1 }, [['Γ', P0], ['X', [1, 0, 0]], ['W', [1, 0.5, 0]], ['K', [0.75, 0.75, 0]], ['Γ', P0], ['L', [0.5, 0.5, 0.5]], ['U', [1, 0.25, 0.25]], ['W', [1, 0.5, 0]], ['L', [0.5, 0.5, 0.5]], ['K', [0.75, 0.75, 0]]]),
];
