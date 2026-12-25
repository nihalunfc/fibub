// Cold atoms in a standing-wave optical lattice V(x) = V0 sin^2(kx): Bloch bands (plane waves), tunnelling J and
// on-site interaction U from Wannier functions, the Zwerger (2003) deep-lattice formulas for comparison, mean-field
// Mott lobes of the Bose-Hubbard model, exact diagonalisation of a small Bose-Hubbard ring or chain with a twist
// stiffness (superfluid fraction), and recoil energies. Energies in units of the recoil energy E_R = hbar^2 k^2 / 2m
// unless a name says otherwise; momenta in units of k; positions z = k x (lattice spacing pi).
// Sources: Zwerger 2003, J. Opt. B 5, S9; Jaksch et al. 1998, PRL 81, 3108; Fisher et al. 1989, PRB 40, 546;
// Sheshadri et al. 1993, EPL 22, 257; van Oosten, van der Straten and Stoof 2001, PRA 63, 053601; Kohn 1959, Phys. Rev. 115, 809.
import { symEig, lowest, type CSR } from './spin-chains.ts';

export const HBAR = 1.054571817e-34, H = 6.62607015e-34, KB = 1.380649e-23, AMU = 1.66053906660e-27, A0 = 5.29177210903e-11;

/** Masses in u from the NIST table of relative atomic masses. a_s in units of the Bohr radius (87Rb: 100.4, Egorov et al. 2013). */
export const ATOMS: { id: string; name: string; u: number; a0?: number }[] = [
  { id: 'Rb87', name: '87Rb', u: 86.9091805310, a0: 100.4 }, { id: 'Rb85', name: '85Rb', u: 84.9117897379 }, { id: 'Cs133', name: '133Cs', u: 132.9054519610 },
  { id: 'K39', name: '39K', u: 38.9637064864 }, { id: 'K40', name: '40K', u: 39.963998166 }, { id: 'K41', name: '41K', u: 40.9618252579 },
  { id: 'Na23', name: '23Na', u: 22.9897692820 }, { id: 'Li6', name: '6Li', u: 6.0151228874 }, { id: 'Li7', name: '7Li', u: 7.0160034366 },
  { id: 'Sr87', name: '87Sr', u: 86.9088775 }, { id: 'Sr88', name: '88Sr', u: 87.9056125 }, { id: 'Yb171', name: '171Yb', u: 170.9363302 }, { id: 'Yb174', name: '174Yb', u: 173.9388664 }, { id: 'Er166', name: '166Er', u: 165.9302995 },
];
/** Recoil energy of a lattice of wavelength lambda (m) for atoms of mass m (kg): E_R = h^2 / (2 m lambda^2). */
export const recoil = (m: number, lambda: number) => (H * H) / (2 * m * lambda * lambda);

export const validateS = (s: number) => (!(s >= 0) || !Number.isFinite(s) ? 'The lattice depth must be a number from 0 up.' : s > 60 ? 'Depths above 60 E_R are deep in the tight-binding regime; type a value up to 60.' : null);

const NJ = 12; // plane waves j = -NJ..NJ
/** Eigenvalues (E_R, ascending) and eigenvectors of the Bloch Hamiltonian at quasi-momentum q (units of k, edge at q = 1). */
export function bloch(s: number, q: number, nb = 3): { E: number[]; C: number[][] } {
  const n = 2 * NJ + 1, A = new Float64Array(n * n);
  for (let i = 0; i < n; i++) { const j = i - NJ; A[i * n + i] = (q + 2 * j) ** 2 + s / 2; if (i + 1 < n) { A[i * n + i + 1] = -s / 4; A[(i + 1) * n + i] = -s / 4; } }
  const r = symEig(A, n, true);
  const E: number[] = [], C: number[][] = [];
  for (let b = 0; b < nb; b++) { E.push(r.values[b]); C.push(Array.from({ length: n }, (_, i) => r.vectors![i * n + b])); }
  return { E, C };
}
export type Bands = { q: number[]; E: number[][] };
export function bands(s: number, nq = 101, nb = 4): Bands {
  const q: number[] = [], E: number[][] = Array.from({ length: nb }, () => []);
  for (let i = 0; i < nq; i++) { const qq = -1 + (2 * i) / (nq - 1); q.push(qq); const b = bloch(s, qq, nb); for (let k = 0; k < nb; k++) E[k].push(b.E[k]); }
  return { q, E };
}
export type Params = {
  s: number; J: number; J2: number; bandwidth: number; gap: number; Jzw: number; omega: number;
  i4: number; wannier: { x: number[]; w: number[] };
};
/** Lowest-band tunnelling and Wannier integral. J from the Fourier transform of the band (the exact nearest-neighbour matrix element), J2 the next-nearest. */
export function lattice(s: number, nq = 64): Params {
  const e0: number[] = [], qs: number[] = [], vec: number[][] = [];
  for (let i = 0; i < nq; i++) { const q = -1 + (2 * i) / nq; qs.push(q); const b = bloch(s, q, 2); e0.push(b.E[0]); const sg = b.C[0].reduce((a, c) => a + c, 0) < 0 ? -1 : 1; vec.push(b.C[0].map((c) => c * sg)); }
  const J = -e0.reduce((a, e, i) => a + e * Math.cos(Math.PI * qs[i]), 0) / nq, J2 = -e0.reduce((a, e, i) => a + e * Math.cos(2 * Math.PI * qs[i]), 0) / nq;
  const lo = bloch(s, 0, 2), hi = bloch(s, 1, 2);
  // Wannier function by Bloch sum in the gauge where u_q(0) > 0 (real and symmetric: the maximally localised Wannier function of Kohn)
  const nz = 16 * nq, dz = (nq * Math.PI) / nz, xs: number[] = [], w: number[] = [];
  for (let m = 0; m < nz; m++) { const z = -((nq * Math.PI) / 2) + m * dz; let sum = 0; for (let i = 0; i < nq; i++) for (let j = -NJ; j <= NJ; j++) sum += vec[i][j + NJ] * Math.cos((qs[i] + 2 * j) * z); xs.push(z / Math.PI); w.push(sum); }
  let norm = 0; for (const v of w) norm += v * v * dz; const f = 1 / Math.sqrt(norm); for (let i = 0; i < w.length; i++) w[i] *= f;
  let i4 = 0; for (const v of w) i4 += v ** 4 * dz;
  return { s, J, J2, bandwidth: hi.E[0] - lo.E[0], gap: hi.E[1] - hi.E[0], Jzw: zwergerJ(s), omega: 2 * Math.sqrt(s), i4, wannier: { x: xs, w } };
}
/** Zwerger's deep-lattice tunnelling: J / E_R = (4 / sqrt(pi)) s^(3/4) exp(-2 sqrt(s)). */
export const zwergerJ = (s: number) => (4 / Math.sqrt(Math.PI)) * Math.pow(s, 0.75) * Math.exp(-2 * Math.sqrt(s));
/** Zwerger's deep-lattice interaction for a cubic lattice: U / E_R = sqrt(8/pi) (k a_s) s^(3/4). */
export const zwergerU = (s: number, ka: number) => Math.sqrt(8 / Math.PI) * ka * Math.pow(s, 0.75);
/** On-site interaction U / E_R = 8 pi (k a_s) i4(sx) i4(sy) i4(sz), with i4 = integral of w^4 in units of k. */
export const onsiteU = (ka: number, i4: number[]) => 8 * Math.PI * ka * i4.reduce((a, b) => a * b, 1);
export const harmonicI4 = (s: number) => Math.pow(s, 0.25) / Math.sqrt(2 * Math.PI);
export const kaOf = (aS: number, lambda: number) => (2 * Math.PI * aS) / lambda;

// ---- Mean-field Mott lobes
/** Upper and lower edges of the n-th Mott lobe: zJ/U as a function of x = mu/U in (n-1, n). */
export function lobe(n: number, x: number): number { return 1 / ((n + 1) / (n - x) + n / (x - n + 1)); }
export const lobeTip = (n: number) => 2 * n + 1 - 2 * Math.sqrt(n * (n + 1));
export function lobeCurve(n: number, pts = 120): { x: number[]; y: number[] } {
  const x: number[] = [], y: number[] = [];
  for (let i = 1; i < pts; i++) { const mu = n - 1 + i / pts; x.push(mu); y.push(lobe(n, mu)); }
  return { x, y };
}
/** Is the n-th Mott phase stable at this J/U and mu/U for coordination number z? */
export const isMott = (n: number, JU: number, muU: number, z: number) => muU > n - 1 && muU < n && z * JU < lobe(n, muU);
/** Quantum Monte Carlo critical U/J at unit filling: 3D cubic 29.34(2), Capogrosso-Sansone et al. 2007, PRB 75, 134302; 2D square 16.739(8), as quoted by Ziv et al. 2025, arXiv:2512.01091. */
export const QMC_CRIT: Record<string, { UJ: number; src: string }> = { '2': { UJ: 16.739, src: 'quantum Monte Carlo, as quoted by Ziv et al. 2025' }, '3': { UJ: 29.34, src: 'quantum Monte Carlo, Capogrosso-Sansone et al. 2007' } };
export const COORD: Record<string, number> = { '1': 2, '2': 4, '3': 6 };

// ---- Exact diagonalisation of the Bose-Hubbard model on a ring or chain
export type BH = { L: number; N: number; J: number; U: number; ring: boolean };
export const MAX_DIM = 40000;
export const dimension = (L: number, N: number) => { let d = 1; for (let i = 1; i <= Math.min(N, L - 1); i++) d = (d * (N + L - i)) / i; return Math.round(d); };
export function validateBH(m: BH): string | null {
  if (!(Number.isInteger(m.L) && m.L >= 2 && m.L <= 12)) return 'Use a whole number of sites from 2 to 12.';
  if (!(Number.isInteger(m.N) && m.N >= 1 && m.N <= 12)) return 'Use a whole number of bosons from 1 to 12.';
  if (!(m.J > 0)) return 'J must be above 0.'; if (!Number.isFinite(m.U) || m.U < 0) return 'U must be 0 or more.';
  if (m.ring && m.L < 3) return 'A ring needs at least 3 sites; choose an open chain for 2.';
  if (dimension(m.L, m.N) > MAX_DIM) return `That is ${dimension(m.L, m.N).toLocaleString('en')} states; the limit here is ${MAX_DIM.toLocaleString('en')}. Use fewer sites or bosons.`;
  return null;
}
type Basis = { states: Int32Array[]; index: Map<number, number>; L: number; N: number };
export function basis(L: number, N: number): Basis {
  const states: Int32Array[] = [], cur = new Int32Array(L);
  const rec = (i: number, left: number) => { if (i === L - 1) { cur[i] = left; states.push(Int32Array.from(cur)); return; } for (let n = left; n >= 0; n--) { cur[i] = n; rec(i + 1, left - n); } };
  rec(0, N);
  const index = new Map<number, number>(); states.forEach((s, r) => index.set(key(s, N), r));
  return { states, index, L, N };
}
const key = (s: Int32Array, N: number) => { let k = 0; for (let i = s.length - 1; i >= 0; i--) k = k * (N + 1) + s[i]; return k; };
const bondsOf = (L: number, ring: boolean) => { const b: [number, number][] = []; for (let i = 0; i + 1 < L; i++) b.push([i, i + 1]); if (ring) b.push([L - 1, 0]); return b; };
/** Hamiltonian as a real symmetric matrix; with a twist phi round a ring the complex matrix is stored as the real 2D x 2D block form. */
export function hamiltonian(m: BH, B: Basis, phi = 0): CSR {
  const D = B.states.length, bonds = bondsOf(m.L, m.ring), th = m.ring ? phi / m.L : 0, c = Math.cos(th), sn = Math.sin(th), tw = phi !== 0 && m.ring;
  const n = tw ? 2 * D : D, diag = new Float64Array(n), ptr = new Int32Array(n + 1), cols: number[] = [], vals: number[] = [];
  const rows: { c: number; v: number }[][] = Array.from({ length: n }, () => []);
  for (let r = 0; r < D; r++) {
    const s = B.states[r]; let e = 0; for (let i = 0; i < m.L; i++) e += (m.U / 2) * s[i] * (s[i] - 1);
    diag[r] = e; if (tw) diag[r + D] = e;
    for (const [i, j] of bonds) {
      // b+_j b_i moves a boson i -> j with phase e^{i th}; b+_i b_j moves j -> i with the conjugate
      for (const dir of [0, 1]) {
        const a = dir ? j : i, b = dir ? i : j; if (s[a] === 0) continue;
        const t = Int32Array.from(s); t[a]--; t[b]++; const r2 = B.index.get(key(t, B.N))!, amp = -m.J * Math.sqrt(s[a] * (s[b] + 1)), sg = dir ? -1 : 1; // column r -> row r2
        if (!tw) rows[r2].push({ c: r, v: amp }); else { const re = amp * c, im = amp * sn * sg; // element (r2, r) = re + i im
          rows[r2].push({ c: r, v: re }); rows[r2 + D].push({ c: r + D, v: re }); rows[r2 + D].push({ c: r, v: im }); rows[r2].push({ c: r + D, v: -im }); }
      }
    }
  }
  for (let r = 0; r < n; r++) { const cc = rows[r]; for (const e of cc) { cols.push(e.c); vals.push(e.v); } ptr[r + 1] = cols.length; }
  let norm = 0; for (let r = 0; r < n; r++) { let s2 = Math.abs(diag[r]); for (let k = ptr[r]; k < ptr[r + 1]; k++) s2 += Math.abs(vals[k]); norm = Math.max(norm, s2); }
  return { n, diag, ptr, col: Int32Array.from(cols), val: Float64Array.from(vals), norm };
}
export const groundEnergy = (m: BH, phi = 0) => lowest(hamiltonian(m, basis(m.L, m.N), phi), 1, false).values[0];
export type BHResult = { dim: number; E0: number; EperSite: number; EperBoson: number; gap: number | null; condensate: number; variance: number; n0: number; fs: number | null; chargeGap: number | null; U0E: number; occ: number[]; rho: number[][] };
export function analyse(m: BH, opt: { gaps?: boolean; twist?: boolean } = {}): BHResult {
  const B = basis(m.L, m.N), H0 = hamiltonian(m, B), low = lowest(H0, opt.gaps ? 2 : 1, true), psi = low.vectors![0], E0 = low.values[0], L = m.L, D = B.states.length;
  const rho = Array.from({ length: L }, () => new Array(L).fill(0)), occ = new Array(L).fill(0); let var0 = 0;
  for (let r = 0; r < D; r++) {
    const s = B.states[r], p = psi[r] * psi[r]; for (let i = 0; i < L; i++) { occ[i] += p * s[i]; rho[i][i] += p * s[i]; }
    var0 += p * s[0] * s[0];
    for (let i = 0; i < L; i++) for (let j = 0; j < L; j++) if (i !== j && s[j] > 0) { const t = Int32Array.from(s); t[j]--; t[i]++; const r2 = B.index.get(key(t, B.N))!; rho[i][j] += psi[r] * psi[r2] * Math.sqrt(s[j] * (s[i] + 1)); }
  }
  const ev = symEig(Float64Array.from(rho.flat()), L, false).values, n0 = ev[L - 1];
  let fs: number | null = null;
  if (opt.twist && m.ring && m.N >= 1) { const phi = 0.3, Ep = groundEnergy(m, phi); fs = (Ep - E0) / (2 * m.N * m.J * (1 - Math.cos(phi / m.L))); }
  let cg: number | null = null;
  if (opt.gaps && m.N > 1) { const up = groundEnergy({ ...m, N: m.N + 1 }), dn = groundEnergy({ ...m, N: m.N - 1 }); cg = up + dn - 2 * E0; }
  return { dim: D, E0, EperSite: E0 / L, EperBoson: E0 / m.N, gap: opt.gaps && low.values.length > 1 ? low.values[1] - E0 : null, condensate: n0 / m.N, variance: var0 - occ[0] ** 2, n0, fs, chargeGap: cg, U0E: m.U, occ, rho };
}
export type Preset = { id: string; name: string; atom: string; lambda: number; s: number; aS: number; note: string };
export const PRESETS: Preset[] = [
  { id: 'rb-1064', name: '87Rb in a 1064 nm lattice', atom: 'Rb87', lambda: 1064, s: 10, aS: 100.4, note: 'The setup of many Bose-Hubbard experiments. For 87Rb at 100.4 a0 the cubic-lattice superfluid-Mott transition (U/J = 29.3 from quantum Monte Carlo) falls at about 13.2 E_R; mean field says 13.8 E_R.' },
  { id: 'rb-852', name: '87Rb in an 852 nm lattice', atom: 'Rb87', lambda: 852, s: 10, aS: 100.4, note: 'A shorter lattice wavelength has a bigger recoil energy and faster tunnelling.' },
  { id: 'li-1064', name: '7Li in a 1064 nm lattice', atom: 'Li7', lambda: 1064, s: 10, aS: 0, note: 'Light atoms have a large recoil energy. Type the scattering length for your magnetic field.' },
];
