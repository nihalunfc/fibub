// Hartree-Fock for small molecules with the STO-3G basis (H to Ne, s and p functions): RHF, UHF, MP2 (UMP2), Mulliken charges, dipole moment.
// Integrals by the McMurchie-Davidson scheme (Helgaker, Jorgensen, Olsen, "Molecular Electronic-Structure Theory", ch. 9). Plain TypeScript, no DOM.
// Atomic units internally (bohr, hartree); input geometry in angstrom unless told otherwise.
import { symEig } from './spin-chains.ts';
import { ciCalc, type CIKind, type CIResult } from './hartree-fock-ci.ts';

export const BOHR = 1.8897261246257702; // bohr per angstrom (CODATA 2018)
export const DEBYE = 2.541746473; // debye per atomic unit of dipole
export const SYMBOLS = ['', 'H', 'He', 'Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne'];
export const MASSES = [0, 1.008, 4.0026, 6.94, 9.0122, 10.81, 12.011, 14.007, 15.999, 18.998, 20.18];

// STO-3G: least-squares fits of Slater functions with exponent zeta = 1 by three Gaussians (Hehre, Stewart, Pople 1969), scaled by zeta^2.
const FIT_1S = { a: [2.227660584, 0.4057711562, 0.1098175104], c: [0.1543289673, 0.5353281423, 0.4446345422] };
const FIT_2SP = { a: [0.9942027296, 0.2310313333, 0.0751386610], s: [-0.09996722919, 0.3995128261, 0.7001154689], p: [0.1559162750, 0.6076837186, 0.3919573931] };
// Slater exponents: [1s, 2sp]
const ZETA: Record<number, [number, number]> = { 1: [1.24, 0], 2: [1.69, 0], 3: [2.69, 0.80], 4: [3.68, 1.15], 5: [4.68, 1.50], 6: [5.67, 1.72], 7: [6.67, 1.95], 8: [7.66, 2.25], 9: [8.65, 2.55], 10: [9.64, 2.88] };

export type Atom = { Z: number; r: [number, number, number] };
export type BF = { atom: number; r: [number, number, number]; l: [number, number, number]; a: number[]; c: number[]; label: string };
const dfact = (n: number) => { let r = 1; for (let k = n; k > 1; k -= 2) r *= k; return r; };
function primNorm(a: number, l: number, m: number, n: number) { return Math.pow(2 * a / Math.PI, 0.75) * Math.pow(4 * a, (l + m + n) / 2) / Math.sqrt(dfact(2 * l - 1) * dfact(2 * m - 1) * dfact(2 * n - 1)); }
function makeBF(atom: number, r: [number, number, number], l: [number, number, number], a: number[], c: number[], label: string): BF {
  const L = l[0] + l[1] + l[2], coef = c.map((ci, i) => ci * primNorm(a[i], l[0], l[1], l[2]));
  // normalise the contraction: <phi|phi> = 1
  let s = 0; for (let i = 0; i < a.length; i++) for (let j = 0; j < a.length; j++) { const p = a[i] + a[j]; s += coef[i] * coef[j] * Math.pow(Math.PI / p, 1.5) * dfact(2 * l[0] - 1) * dfact(2 * l[1] - 1) * dfact(2 * l[2] - 1) / Math.pow(2 * p, L); }
  const f = 1 / Math.sqrt(s); return { atom, r, l, a, c: coef.map((x) => x * f), label };
}
export function buildBasis(atoms: Atom[]): BF[] {
  const out: BF[] = [];
  atoms.forEach((at, k) => {
    const z = ZETA[at.Z]; if (!z) throw new Error(`Element with atomic number ${at.Z} is not in the STO-3G set here (H to Ne).`);
    const sym = SYMBOLS[at.Z] + (k + 1);
    out.push(makeBF(k, at.r, [0, 0, 0], FIT_1S.a.map((x) => x * z[0] * z[0]), FIT_1S.c, `${sym} 1s`));
    if (at.Z >= 3) {
      const ex = FIT_2SP.a.map((x) => x * z[1] * z[1]);
      out.push(makeBF(k, at.r, [0, 0, 0], ex, FIT_2SP.s, `${sym} 2s`));
      (['x', 'y', 'z'] as const).forEach((ax, i) => out.push(makeBF(k, at.r, [i === 0 ? 1 : 0, i === 1 ? 1 : 0, i === 2 ? 1 : 0], ex, FIT_2SP.p, `${sym} 2p${ax}`)));
    }
  });
  return out;
}

// ---------------------------------------------------------------- Boys function F_n(x)
function boys(nmax: number, x: number, out: Float64Array) {
  if (x < 35) {
    const ex = Math.exp(-x); let term = 1 / (2 * nmax + 1), sum = term;
    for (let k = 1; k < 400; k++) { term *= (2 * x) / (2 * nmax + 2 * k + 1); sum += term; if (term < 1e-17 * sum) break; }
    out[nmax] = ex * sum;
    for (let n = nmax; n > 0; n--) out[n - 1] = (2 * x * out[n] + ex) / (2 * n - 1);
  } else {
    let f0 = 0.5 * Math.sqrt(Math.PI / x); out[0] = f0;
    const ex = Math.exp(-x);
    for (let n = 1; n <= nmax; n++) out[n] = ((2 * n - 1) * out[n - 1] - ex) / (2 * x);
  }
}

// ---------------------------------------------------------------- Hermite expansion coefficients, one dimension: E[i][j][t]
function hermiteE(la: number, lb: number, xa: number, xb: number, a: number, b: number): number[][][] {
  const p = a + b, mu = (a * b) / p, xp = (a * xa + b * xb) / p, pa = xp - xa, pb = xp - xb, Q = xa - xb;
  const E: number[][][] = Array.from({ length: la + 1 }, () => Array.from({ length: lb + 1 }, () => new Array(la + lb + 2).fill(0)));
  E[0][0][0] = Math.exp(-mu * Q * Q);
  const get = (i: number, j: number, t: number) => (t < 0 || t > i + j ? 0 : E[i][j][t]);
  for (let i = 0; i <= la; i++) for (let j = 0; j <= lb; j++) {
    if (i === 0 && j === 0) continue;
    for (let t = 0; t <= i + j; t++) E[i][j][t] = i > 0
      ? get(i - 1, j, t - 1) / (2 * p) + pa * get(i - 1, j, t) + (t + 1) * get(i - 1, j, t + 1)
      : get(i, j - 1, t - 1) / (2 * p) + pb * get(i, j - 1, t) + (t + 1) * get(i, j - 1, t + 1);
  }
  return E;
}
// ---------------------------------------------------------------- Hermite Coulomb integrals R_tuv
const RS = 5; // orders up to 4
const Rbuf = new Float64Array(RS * RS * RS * RS), Fbuf = new Float64Array(RS + 1);
function hermiteR(L: number, alpha: number, X: number, Y: number, Z: number): Float64Array {
  const S = RS, idx = (n: number, t: number, u: number, v: number) => ((n * S + t) * S + u) * S + v;
  boys(L, alpha * (X * X + Y * Y + Z * Z), Fbuf);
  let pw = 1; for (let n = 0; n <= L; n++) { Rbuf[idx(n, 0, 0, 0)] = pw * Fbuf[n]; pw *= -2 * alpha; }
  for (let tot = 1; tot <= L; tot++) for (let n = 0; n <= L - tot; n++) for (let t = 0; t <= tot; t++) for (let u = 0; u <= tot - t; u++) {
    const v = tot - t - u; let val: number;
    if (t > 0) val = (t > 1 ? (t - 1) * Rbuf[idx(n + 1, t - 2, u, v)] : 0) + X * Rbuf[idx(n + 1, t - 1, u, v)];
    else if (u > 0) val = (u > 1 ? (u - 1) * Rbuf[idx(n + 1, t, u - 2, v)] : 0) + Y * Rbuf[idx(n + 1, t, u - 1, v)];
    else val = (v > 1 ? (v - 1) * Rbuf[idx(n + 1, t, u, v - 2)] : 0) + Z * Rbuf[idx(n + 1, t, u, v - 1)];
    Rbuf[idx(n, t, u, v)] = val;
  }
  return Rbuf;
}

// ---------------------------------------------------------------- one-electron integrals
export type OneE = { S: Float64Array; T: Float64Array; V: Float64Array; Dx: Float64Array; Dy: Float64Array; Dz: Float64Array };
export function oneElectron(bf: BF[], atoms: Atom[]): OneE {
  const n = bf.length, S = new Float64Array(n * n), T = new Float64Array(n * n), V = new Float64Array(n * n), D = [new Float64Array(n * n), new Float64Array(n * n), new Float64Array(n * n)];
  for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) {
    const A = bf[i], B = bf[j]; let s = 0, t = 0, v = 0; const d = [0, 0, 0];
    for (let ka = 0; ka < A.a.length; ka++) for (let kb = 0; kb < B.a.length; kb++) {
      const a = A.a[ka], b = B.a[kb], p = a + b, cc = A.c[ka] * B.c[kb];
      const E = [0, 1, 2].map((k) => hermiteE(A.l[k], B.l[k] + 2, A.r[k], B.r[k], a, b));
      const pref = Math.pow(Math.PI / p, 1.5), S1 = (k: number, ii: number, jj: number) => (jj < 0 ? 0 : E[k][ii][jj][0]);
      const Sx = [0, 1, 2].map((k) => S1(k, A.l[k], B.l[k])); s += cc * pref * Sx[0] * Sx[1] * Sx[2];
      const T1 = [0, 1, 2].map((k) => { const jj = B.l[k]; return -2 * b * b * S1(k, A.l[k], jj + 2) + b * (2 * jj + 1) * S1(k, A.l[k], jj) - 0.5 * jj * (jj - 1) * S1(k, A.l[k], jj - 2); });
      t += cc * pref * (T1[0] * Sx[1] * Sx[2] + Sx[0] * T1[1] * Sx[2] + Sx[0] * Sx[1] * T1[2]);
      const P = [0, 1, 2].map((k) => (a * A.r[k] + b * B.r[k]) / p);
      for (let k = 0; k < 3; k++) { const m1 = [Sx[0], Sx[1], Sx[2]]; m1[k] = (E[k][A.l[k]][B.l[k]][0] * P[k] + E[k][A.l[k]][B.l[k]][1]); d[k] += cc * pref * m1[0] * m1[1] * m1[2]; }
      // nuclear attraction
      const Ex = hermiteE(A.l[0], B.l[0], A.r[0], B.r[0], a, b), Ey = hermiteE(A.l[1], B.l[1], A.r[1], B.r[1], a, b), Ez = hermiteE(A.l[2], B.l[2], A.r[2], B.r[2], a, b), L = A.l[0] + A.l[1] + A.l[2] + B.l[0] + B.l[1] + B.l[2];
      for (const nuc of atoms) {
        const R = hermiteR(L, p, P[0] - nuc.r[0], P[1] - nuc.r[1], P[2] - nuc.r[2]); let sum = 0;
        for (let tt = 0; tt <= A.l[0] + B.l[0]; tt++) for (let u = 0; u <= A.l[1] + B.l[1]; u++) for (let w = 0; w <= A.l[2] + B.l[2]; w++) sum += Ex[A.l[0]][B.l[0]][tt] * Ey[A.l[1]][B.l[1]][u] * Ez[A.l[2]][B.l[2]][w] * R[((0 * RS + tt) * RS + u) * RS + w];
        v -= cc * nuc.Z * (2 * Math.PI / p) * sum;
      }
    }
    S[i * n + j] = S[j * n + i] = s; T[i * n + j] = T[j * n + i] = t; V[i * n + j] = V[j * n + i] = v;
    for (let k = 0; k < 3; k++) D[k][i * n + j] = D[k][j * n + i] = d[k];
  }
  return { S, T, V, Dx: D[0], Dy: D[1], Dz: D[2] };
}

// ---------------------------------------------------------------- two-electron integrals (ab|cd), chemists' notation
type PairPrim = { p: number; P: [number, number, number]; idx: number[]; val: number[] }; // Hermite density: t,u,v packed as (t*RS+u)*RS+v
function pairData(A: BF, B: BF): PairPrim[] {
  const out: PairPrim[] = [];
  for (let ka = 0; ka < A.a.length; ka++) for (let kb = 0; kb < B.a.length; kb++) {
    const a = A.a[ka], b = B.a[kb], p = a + b, cc = A.c[ka] * B.c[kb];
    const Ex = hermiteE(A.l[0], B.l[0], A.r[0], B.r[0], a, b), Ey = hermiteE(A.l[1], B.l[1], A.r[1], B.r[1], a, b), Ez = hermiteE(A.l[2], B.l[2], A.r[2], B.r[2], a, b);
    const idx: number[] = [], val: number[] = [];
    for (let t = 0; t <= A.l[0] + B.l[0]; t++) for (let u = 0; u <= A.l[1] + B.l[1]; u++) for (let v = 0; v <= A.l[2] + B.l[2]; v++) {
      const e = cc * Ex[A.l[0]][B.l[0]][t] * Ey[A.l[1]][B.l[1]][u] * Ez[A.l[2]][B.l[2]][v]; if (Math.abs(e) > 1e-14) { idx.push((t * RS + u) * RS + v); val.push(e); }
    }
    if (idx.length) out.push({ p, P: [(a * A.r[0] + b * B.r[0]) / p, (a * A.r[1] + b * B.r[1]) / p, (a * A.r[2] + b * B.r[2]) / p], idx, val });
  }
  return out;
}
export function twoElectron(bf: BF[], progress?: (f: number) => void, cancel?: () => boolean): Float64Array {
  const n = bf.length, G = new Float64Array(n ** 4), pairs: PairPrim[][] = [], pl: number[] = [];
  for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) { pairs.push(pairData(bf[i], bf[j])); pl.push(bf[i].l[0] + bf[i].l[1] + bf[i].l[2] + bf[j].l[0] + bf[j].l[1] + bf[j].l[2]); }
  const np = pairs.length, S = RS, sgn = (x: number) => (x & 1 ? -1 : 1);
  const unp = (code: number) => { const t = Math.floor(code / (S * S)), u = Math.floor(code / S) % S, v = code % S; return [t, u, v]; };
  for (let ab = 0; ab < np; ab++) {
    if (progress && ab % 4 === 0) { progress(ab / np); if (cancel?.()) throw new Error('Stopped.'); }
    const i = Math.floor((Math.sqrt(8 * ab + 1) - 1) / 2), j = ab - (i * (i + 1)) / 2;
    for (let cd = 0; cd <= ab; cd++) {
      const k = Math.floor((Math.sqrt(8 * cd + 1) - 1) / 2), l = cd - (k * (k + 1)) / 2; let sum = 0; const L = pl[ab] + pl[cd];
      for (const P1 of pairs[ab]) for (const P2 of pairs[cd]) {
        const p = P1.p, q = P2.p, alpha = (p * q) / (p + q), R = hermiteR(L, alpha, P1.P[0] - P2.P[0], P1.P[1] - P2.P[1], P1.P[2] - P2.P[2]); let s = 0;
        for (let x = 0; x < P1.idx.length; x++) { const [t, u, v] = unp(P1.idx[x]); let inner = 0; for (let y = 0; y < P2.idx.length; y++) { const [t2, u2, v2] = unp(P2.idx[y]); inner += sgn(t2 + u2 + v2) * P2.val[y] * R[((0 * S + t + t2) * S + u + u2) * S + v + v2]; } s += P1.val[x] * inner; }
        sum += (2 * Math.pow(Math.PI, 2.5) / (p * q * Math.sqrt(p + q))) * s;
      }
      for (const [a, b] of [[i, j], [j, i]]) for (const [c, d] of [[k, l], [l, k]]) { G[((a * n + b) * n + c) * n + d] = sum; G[((c * n + d) * n + a) * n + b] = sum; }
    }
  }
  return G;
}

// ---------------------------------------------------------------- geometry input
export type Molecule = { atoms: Atom[]; charge: number; mult: number; nElec: number; nAlpha: number; nBeta: number };
export function parseXYZ(text: string, unit: 'angstrom' | 'bohr' = 'angstrom'): Atom[] {
  const atoms: Atom[] = [], f = unit === 'angstrom' ? BOHR : 1; const lines = text.split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));
  let rows = lines;
  if (/^\d+$/.test(lines[0] ?? '')) rows = lines.slice(2); // standard XYZ header: count and comment
  rows.forEach((ln, i) => {
    const w = ln.split(/[\s,;]+/).filter(Boolean); if (w.length < 4) throw new Error(`Line ${i + 1}: write each atom as  symbol x y z  (for example O 0 0 0.117).`);
    const sym = w[0].replace(/[^A-Za-z]/g, ''), Z = /^\d+$/.test(w[0]) ? Number(w[0]) : SYMBOLS.findIndex((s) => s.toLowerCase() === sym.toLowerCase());
    if (!(Z >= 1)) throw new Error(`Line ${i + 1}: "${w[0]}" is not an element this tool knows. STO-3G here covers H to Ne.`);
    if (Z > 10) throw new Error(`Line ${i + 1}: element ${SYMBOLS[Z] ?? Z} is beyond neon; this tool covers H to Ne.`);
    const r = w.slice(1, 4).map(Number); if (r.some((x) => !Number.isFinite(x))) throw new Error(`Line ${i + 1}: the coordinates must be numbers.`);
    atoms.push({ Z, r: [r[0] * f, r[1] * f, r[2] * f] });
  });
  if (!atoms.length) throw new Error('Type at least one atom.');
  return atoms;
}
export function makeMolecule(atoms: Atom[], charge: number, mult: number): Molecule {
  if (!Number.isInteger(charge) || !Number.isInteger(mult) || mult < 1) throw new Error('Charge is a whole number and the spin multiplicity is a whole number from 1.');
  const nElec = atoms.reduce((s, a) => s + a.Z, 0) - charge; if (nElec < 1) throw new Error('The molecule has no electrons with this charge.');
  const unpaired = mult - 1; if ((nElec - unpaired) % 2 !== 0 || nElec < unpaired) throw new Error(`${nElec} electrons cannot have spin multiplicity ${mult} (the number of unpaired electrons, ${unpaired}, must have the same parity as ${nElec}).`);
  const nb = (nElec - unpaired) / 2; return { atoms, charge, mult, nElec, nAlpha: nb + unpaired, nBeta: nb };
}
export function nuclearRepulsion(atoms: Atom[]): number { let e = 0; for (let i = 0; i < atoms.length; i++) for (let j = 0; j < i; j++) { const d = Math.hypot(atoms[i].r[0] - atoms[j].r[0], atoms[i].r[1] - atoms[j].r[1], atoms[i].r[2] - atoms[j].r[2]); if (d < 0.05) throw new Error(`Atoms ${j + 1} and ${i + 1} are on top of each other.`); e += (atoms[i].Z * atoms[j].Z) / d; } return e; }

// ---------------------------------------------------------------- dense helpers (row-major n x n)
const mm = (A: Float64Array, B: Float64Array, n: number) => { const C = new Float64Array(n * n); for (let i = 0; i < n; i++) for (let k = 0; k < n; k++) { const a = A[i * n + k]; if (a === 0) continue; for (let j = 0; j < n; j++) C[i * n + j] += a * B[k * n + j]; } return C; };
const tr = (A: Float64Array, n: number) => { const C = new Float64Array(n * n); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) C[j * n + i] = A[i * n + j]; return C; };
function invSqrt(S: Float64Array, n: number): { X: Float64Array; min: number } {
  const e = symEig(S, n, true), X = new Float64Array(n * n);
  for (let k = 0; k < n; k++) { const f = 1 / Math.sqrt(e.values[k]); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) X[i * n + j] += e.vectors![i * n + k] * f * e.vectors![j * n + k]; }
  return { X, min: e.values[0] };
}
/** Solve F C = S C e through X = S^-1/2. Returns eigenvalues ascending and C (columns are MOs). */
function roothaan(F: Float64Array, X: Float64Array, n: number) { const Fp = mm(tr(X, n), mm(F, X, n), n), e = symEig(Fp, n, true); return { eps: Array.from(e.values), C: mm(X, e.vectors!, n) }; }
const density = (C: Float64Array, n: number, nocc: number) => { const P = new Float64Array(n * n); for (let k = 0; k < nocc; k++) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) P[i * n + j] += C[i * n + k] * C[j * n + k]; return P; };
function solveLinear(A: number[][], b: number[]): number[] | null {
  const n = b.length, M = A.map((r, i) => [...r, b[i]]);
  for (let c = 0; c < n; c++) { let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; if (Math.abs(M[p][c]) < 1e-14) return null; [M[c], M[p]] = [M[p], M[c]]; for (let r = c + 1; r < n; r++) { const f = M[r][c] / M[c][c]; for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]; } }
  const x = new Array(n).fill(0); for (let r = n - 1; r >= 0; r--) { let s = M[r][n]; for (let k = r + 1; k < n; k++) s -= M[r][k] * x[k]; x[r] = s / M[r][r]; } return x;
}

// ---------------------------------------------------------------- SCF
export type Method = 'RHF' | 'UHF';
export type Ints = { bf: BF[]; one: OneE; eri: Float64Array; enuc: number; n: number };
export function integrals(atoms: Atom[], progress?: (f: number) => void, cancel?: () => boolean): Ints {
  const bf = buildBasis(atoms), n = bf.length; if (n > MAX_BF) throw new Error(`${n} basis functions: this tool is limited to ${MAX_BF}.`);
  return { bf, one: oneElectron(bf, atoms), eri: twoElectron(bf, progress, cancel), enuc: nuclearRepulsion(atoms), n };
}
export const MAX_BF = 30;
export type SCF = {
  method: Method; energy: number; electronic: number; enuc: number; converged: boolean; iterations: number; epsA: number[]; epsB: number[] | null; Ca: Float64Array; Cb: Float64Array | null; Pa: Float64Array; Pb: Float64Array;
  nA: number; nB: number; s2: number | null; history: number[];
};
function fockJK(eri: Float64Array, P: Float64Array, n: number, J: Float64Array, K: Float64Array) {
  J.fill(0); K.fill(0);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { let jj = 0, kk = 0; for (let k = 0; k < n; k++) for (let l = 0; l < n; l++) { const pkl = P[k * n + l]; jj += eri[((i * n + j) * n + k) * n + l] * pkl; kk += eri[((i * n + k) * n + j) * n + l] * pkl; } J[i * n + j] = jj; K[i * n + j] = kk; }
}
export function scf(I: Ints, mol: Molecule, method: Method, opts: { breakSymmetry?: boolean; maxIter?: number; guess?: { Ca: Float64Array; Cb: Float64Array | null }; gwh?: boolean } = {}): SCF {
  const n = I.n, { S, T, V } = I.one, H = Float64Array.from(T, (x, i) => x + V[i]), { X, min } = invSqrt(S, n);
  if (min < 1e-6) throw new Error('The basis is linearly dependent for this geometry (atoms too close).');
  const nA = mol.nAlpha, nB = mol.nBeta;
  if (method === 'RHF' && nA !== nB) throw new Error('RHF needs a closed shell (multiplicity 1). Use UHF for open-shell molecules.');
  if (nA > n) throw new Error('More electrons than the basis can hold.');
  const maxIter = opts.maxIter ?? 150, J = new Float64Array(n * n), K = new Float64Array(n * n), J2 = new Float64Array(n * n), K2 = new Float64Array(n * n);
  const Hg = opts.gwh ? Float64Array.from(H, (h, k) => { const i = Math.floor(k / n), j = k % n; return i === j ? h : 0.875 * S[k] * (H[i * n + i] + H[j * n + j]); }) : H;
  let { eps: ea, C: Ca } = opts.guess ? { eps: [] as number[], C: opts.guess.Ca } : roothaan(Hg, X, n);
  let Cb: Float64Array = opts.guess?.Cb ?? Ca, eb = ea;
  if (method === 'UHF' && !opts.guess?.Cb) {
    Cb = Float64Array.from(Ca);
    if (opts.breakSymmetry && nA === nB && nA < n) { const th = 0.35; for (let i = 0; i < n; i++) { const h = Ca[i * n + nA - 1], l = Ca[i * n + nA]; Ca[i * n + nA - 1] = Math.cos(th) * h + Math.sin(th) * l; Cb[i * n + nB - 1] = Math.cos(th) * h - Math.sin(th) * l; } }
  }
  let Pa = density(Ca, n, nA), Pb = method === 'RHF' ? Pa : density(Cb, n, nB), E = 0, Eold = 0, conv = false, it = 0; const hist: number[] = [], diisF: Float64Array[] = [], diisE: Float64Array[] = [];
  let Fa = H, Fb = H;
  for (; it < maxIter; it++) {
    if (method === 'RHF') {
      const Pt = Float64Array.from(Pa, (x) => 2 * x); fockJK(I.eri, Pt, n, J, K); // J from total density, K from half
      fockJK(I.eri, Pa, n, J2, K2); Fa = Float64Array.from(H, (h, i) => h + J[i] - K2[i]); Fb = Fa;
      let e = 0; for (let i = 0; i < n * n; i++) e += Pa[i] * (H[i] + Fa[i]); E = e + I.enuc;
    } else {
      const Pt = Float64Array.from(Pa, (x, i) => x + Pb[i]); fockJK(I.eri, Pt, n, J, K); fockJK(I.eri, Pa, n, J2, K2); const Ka = Float64Array.from(K2); fockJK(I.eri, Pb, n, J2, K2);
      Fa = Float64Array.from(H, (h, i) => h + J[i] - Ka[i]); Fb = Float64Array.from(H, (h, i) => h + J[i] - K2[i]);
      let e = 0; for (let i = 0; i < n * n; i++) e += 0.5 * (Pt[i] * H[i] + Pa[i] * Fa[i] + Pb[i] * Fb[i]) ; E = e + I.enuc;
    }
    hist.push(E);
    // DIIS error: FPS - SPF (both spins stacked)
    const err = (F: Float64Array, P: Float64Array) => { const a = mm(mm(F, P, n), S, n), b = tr(a, n); return Float64Array.from(a, (x, i) => x - b[i]); };
    const ea1 = err(Fa, Pa), eb1 = method === 'RHF' ? ea1 : err(Fb, Pb), errv = new Float64Array(2 * n * n); errv.set(ea1); errv.set(eb1, n * n);
    let emax = 0; for (const x of errv) emax = Math.max(emax, Math.abs(x));
    if (Math.abs(E - Eold) < 1e-10 && emax < 1e-7 && it > 0) { conv = true; break; }
    Eold = E;
    const FF = new Float64Array(2 * n * n); FF.set(Fa); FF.set(Fb, n * n); diisF.push(FF); diisE.push(errv); if (diisF.length > 8) { diisF.shift(); diisE.shift(); }
    let Fuse = FF;
    if (diisF.length >= 2) {
      const m = diisF.length, B: number[][] = Array.from({ length: m + 1 }, () => new Array(m + 1).fill(0)), rhs = new Array(m + 1).fill(0); rhs[m] = -1;
      for (let a = 0; a < m; a++) { for (let b = 0; b <= a; b++) { let d = 0; for (let k = 0; k < diisE[a].length; k++) d += diisE[a][k] * diisE[b][k]; B[a][b] = B[b][a] = d; } B[a][m] = B[m][a] = -1; }
      const c = solveLinear(B, rhs); if (c) { Fuse = new Float64Array(2 * n * n); for (let a = 0; a < m; a++) for (let k = 0; k < Fuse.length; k++) Fuse[k] += c[a] * diisF[a][k]; }
    }
    const ra = roothaan(Fuse.slice(0, n * n), X, n); Ca = ra.C; ea = ra.eps; Pa = density(Ca, n, nA);
    if (method === 'RHF') { Pb = Pa; eb = ea; } else { const rb = roothaan(Fuse.slice(n * n), X, n); Cb = rb.C; eb = rb.eps; Pb = density(Cb, n, nB); }
  }
  // final orbitals and energies from the last Fock matrices
  const fa = roothaan(Fa, X, n); let fb = fa; Ca = fa.C; ea = fa.eps; if (method === 'UHF') { fb = roothaan(Fb, X, n); Cb = fb.C; eb = fb.eps; }
  const Pa2 = density(Ca, n, nA), Pb2 = method === 'RHF' ? Pa2 : density(Cb, n, nB);
  let s2: number | null = null;
  if (method === 'UHF') { // <S^2> = Sz(Sz+1) + nB - sum_ij |<i alpha|j beta>|^2
    const O = mm(tr(Ca, n), mm(S, Cb, n), n); let ov = 0; for (let i = 0; i < nA; i++) for (let j = 0; j < nB; j++) ov += O[i * n + j] ** 2; const sz = (nA - nB) / 2; s2 = sz * (sz + 1) + nB - ov;
  }
  return { method, energy: E, electronic: E - I.enuc, enuc: I.enuc, converged: conv, iterations: it, epsA: ea, epsB: method === 'UHF' ? eb : null, Ca, Cb: method === 'UHF' ? Cb : null, Pa: Pa2, Pb: Pb2, nA, nB, s2, history: hist };
}

/** SCF from the core-Hamiltonian guess and from the generalised Wolfsberg-Helmholz guess; the lower converged energy wins (guards against excited-state solutions). */
export function scfBest(I: Ints, mol: Molecule, method: Method, opts: { breakSymmetry?: boolean; maxIter?: number } = {}): SCF {
  const runs: SCF[] = []; for (const gwh of [false, true]) { try { runs.push(scf(I, mol, method, { ...opts, gwh })); } catch (e) { if (!runs.length && gwh) throw e; } }
  const good = runs.filter((r) => r.converged); const pool = good.length ? good : runs; return pool.reduce((a, b) => (b.energy < a.energy - 1e-9 ? b : a));
}

// ---------------------------------------------------------------- MP2
/** Second-order Moller-Plesset correlation energy (RHF or UHF reference), all-electron or with frozen core orbitals. */
export function mp2(I: Ints, r: SCF, frozen = 0): number {
  const n = I.n, G = I.eri;
  const transform = (C1: Float64Array, C2: Float64Array, C3: Float64Array, C4: Float64Array, o1: number[], o2: number[], o3: number[], o4: number[]) => {
    // (pq|rs) for p in o1 (MO index into C1) etc., returned as flat [p][q][r][s]
    const n1 = o1.length, n2 = o2.length, n3 = o3.length, n4 = o4.length;
    let T1 = new Float64Array(n1 * n * n * n); for (let p = 0; p < n1; p++) for (let mu = 0; mu < n; mu++) { const c = C1[mu * n + o1[p]]; if (c === 0) continue; for (let k = 0; k < n * n * n; k++) T1[p * n * n * n + k] += c * G[mu * n * n * n + k]; }
    let T2 = new Float64Array(n1 * n2 * n * n); for (let p = 0; p < n1; p++) for (let q = 0; q < n2; q++) for (let nu = 0; nu < n; nu++) { const c = C2[nu * n + o2[q]]; if (c === 0) continue; for (let k = 0; k < n * n; k++) T2[(p * n2 + q) * n * n + k] += c * T1[(p * n + nu) * n * n + k]; }
    T1 = new Float64Array(0);
    const T3 = new Float64Array(n1 * n2 * n3 * n); for (let pq = 0; pq < n1 * n2; pq++) for (let rr = 0; rr < n3; rr++) for (let la = 0; la < n; la++) { const c = C3[la * n + o3[rr]]; if (c === 0) continue; for (let s = 0; s < n; s++) T3[(pq * n3 + rr) * n + s] += c * T2[(pq * n + la) * n + s]; }
    T2 = new Float64Array(0);
    const T4 = new Float64Array(n1 * n2 * n3 * n4); for (let pqr = 0; pqr < n1 * n2 * n3; pqr++) for (let s = 0; s < n4; s++) { let v = 0; for (let si = 0; si < n; si++) v += C4[si * n + o4[s]] * T3[pqr * n + si]; T4[pqr * n4 + s] = v; }
    return T4;
  };
  const range = (a: number, b: number) => Array.from({ length: Math.max(0, b - a) }, (_, i) => a + i);
  if (r.method === 'RHF') {
    const occ = range(frozen, r.nA), vir = range(r.nA, n), no = occ.length, nv = vir.length; if (!no || !nv) return 0;
    const iajb = transform(r.Ca, r.Ca, r.Ca, r.Ca, occ, vir, occ, vir); let e = 0;
    for (let i = 0; i < no; i++) for (let a = 0; a < nv; a++) for (let j = 0; j < no; j++) for (let b = 0; b < nv; b++) { const x = iajb[((i * nv + a) * no + j) * nv + b], y = iajb[((i * nv + b) * no + j) * nv + a]; e += x * (2 * x - y) / (r.epsA[occ[i]] + r.epsA[occ[j]] - r.epsA[vir[a]] - r.epsA[vir[b]]); }
    return e;
  }
  const Cb = r.Cb!, eA = r.epsA, eB = r.epsB!;
  const oa = range(frozen, r.nA), va = range(r.nA, n), ob = range(frozen, r.nB), vb = range(r.nB, n); let e = 0;
  if (oa.length && va.length) { const g = transform(r.Ca, r.Ca, r.Ca, r.Ca, oa, va, oa, va), no = oa.length, nv = va.length; for (let i = 0; i < no; i++) for (let a = 0; a < nv; a++) for (let j = 0; j < no; j++) for (let b = 0; b < nv; b++) { const x = g[((i * nv + a) * no + j) * nv + b], y = g[((i * nv + b) * no + j) * nv + a]; e += 0.5 * (x - y) * x / (eA[oa[i]] + eA[oa[j]] - eA[va[a]] - eA[va[b]]); } }
  if (ob.length && vb.length) { const g = transform(Cb, Cb, Cb, Cb, ob, vb, ob, vb), no = ob.length, nv = vb.length; for (let i = 0; i < no; i++) for (let a = 0; a < nv; a++) for (let j = 0; j < no; j++) for (let b = 0; b < nv; b++) { const x = g[((i * nv + a) * no + j) * nv + b], y = g[((i * nv + b) * no + j) * nv + a]; e += 0.5 * (x - y) * x / (eB[ob[i]] + eB[ob[j]] - eB[vb[a]] - eB[vb[b]]); } }
  if (oa.length && va.length && ob.length && vb.length) { const g = transform(r.Ca, r.Ca, Cb, Cb, oa, va, ob, vb), na = oa.length, nva = va.length, nb = ob.length, nvb = vb.length; for (let i = 0; i < na; i++) for (let a = 0; a < nva; a++) for (let j = 0; j < nb; j++) for (let b = 0; b < nvb; b++) { const x = g[((i * nva + a) * nb + j) * nvb + b]; e += x * x / (eA[oa[i]] + eB[ob[j]] - eA[va[a]] - eB[vb[b]]); } }
  return e;
}
export const frozenCoreCount = (atoms: Atom[]) => atoms.filter((a) => a.Z >= 3).length;

// ---------------------------------------------------------------- properties
export type Props = { mulliken: number[]; dipole: [number, number, number]; dipoleDebye: number; orbPop: number[] };
export function properties(I: Ints, atoms: Atom[], r: SCF): Props {
  const n = I.n, P = Float64Array.from(r.Pa, (x, i) => x + r.Pb[i]), PS = mm(P, I.one.S, n), pop = Array.from({ length: n }, (_, i) => PS[i * n + i]), q = atoms.map((a) => a.Z);
  I.bf.forEach((b, i) => { q[b.atom] -= pop[i]; });
  const d: [number, number, number] = [0, 0, 0], D = [I.one.Dx, I.one.Dy, I.one.Dz];
  for (let k = 0; k < 3; k++) { let e = 0; for (let i = 0; i < n * n; i++) e += P[i] * D[k][i]; let nuc = 0; for (const a of atoms) nuc += a.Z * a.r[k]; d[k] = nuc - e; }
  return { mulliken: q, dipole: d, dipoleDebye: Math.hypot(...d) * DEBYE, orbPop: pop };
}

// ---------------------------------------------------------------- the whole calculation
export type Result = { scf: SCF; method: Method; e2: number | null; total: number; props: Props; nbf: number; labels: string[]; mol: Molecule; ints: Ints; frozen: number; note: string; ci: CIResult | null };
export type Settings = { method: Method; mp2: boolean; frozenCore: boolean; breakSymmetry: boolean; ci?: CIKind | 'off' };
/** CI energy (FCI or CISD) on RHF orbitals; for a UHF run of a closed-shell molecule the RHF solution is found first (the full-CI energy does not depend on the orbitals). */
export function ciOn(I: Ints, mol: Molecule, atoms: Atom[], r: SCF, s: Settings): CIResult | null {
  if (!s.ci || s.ci === 'off') return null;
  if (mol.nAlpha !== mol.nBeta) return { ok: false, reason: 'Configuration interaction here needs a closed-shell molecule (multiplicity 1).' };
  const rhf = r.method === 'RHF' ? r : scfBest(I, mol, 'RHF');
  return ciCalc(I, rhf, s.ci, s.frozenCore ? frozenCoreCount(atoms) : 0);
}
export function calculate(atoms: Atom[], charge: number, mult: number, s: Settings, progress?: (f: number) => void, cancel?: () => boolean): Result {
  const mol = makeMolecule(atoms, charge, mult), I = integrals(atoms, progress, cancel);
  let method = s.method, note = ''; if (method === 'RHF' && mol.nAlpha !== mol.nBeta) { method = 'UHF'; note = 'Open shell: UHF was used.'; }
  let r = scfBest(I, mol, method, { breakSymmetry: s.breakSymmetry });
  if (!r.converged) { const r2 = scfBest(I, mol, method, { breakSymmetry: s.breakSymmetry, maxIter: 400 }); if (r2.converged || r2.energy < r.energy) r = r2; }
  const frozen = s.frozenCore ? frozenCoreCount(atoms) : 0, e2 = s.mp2 ? mp2(I, r, frozen) : null;
  const ci = ciOn(I, mol, atoms, r, s);
  return { scf: r, method, e2, total: r.energy + (e2 ?? 0), props: properties(I, atoms, r), nbf: I.n, labels: I.bf.map((b) => b.label), mol, ints: I, frozen, note, ci };
}
/** Energy at several bond lengths: atom j is moved along the line from atom i, the other atoms stay put. */
export function scan(atoms: Atom[], charge: number, mult: number, s: Settings, i: number, j: number, r0: number, r1: number, np: number, onPoint?: (k: number, row: ScanRow) => void, cancel?: () => boolean): ScanRow[] {
  const out: ScanRow[] = []; let guess: { Ca: Float64Array; Cb: Float64Array | null } | undefined;
  const ai = atoms[i].r, aj = atoms[j].r, d = [aj[0] - ai[0], aj[1] - ai[1], aj[2] - ai[2]], len = Math.hypot(...d); if (len < 1e-8) throw new Error('The two chosen atoms are at the same place.');
  for (let k = 0; k < np; k++) {
    if (cancel?.()) throw new Error('Stopped.');
    const R = r0 + ((r1 - r0) * k) / (np - 1), at = atoms.map((a, m) => (m === j ? { Z: a.Z, r: [ai[0] + (d[0] / len) * R * BOHR, ai[1] + (d[1] / len) * R * BOHR, ai[2] + (d[2] / len) * R * BOHR] as [number, number, number] } : a));
    const mol = makeMolecule(at, charge, mult), I = integrals(at); let method = s.method; if (method === 'RHF' && mol.nAlpha !== mol.nBeta) method = 'UHF';
    let rr = scfBest(I, mol, method, { breakSymmetry: s.breakSymmetry }); if (guess) { const r2 = scf(I, mol, method, { breakSymmetry: s.breakSymmetry, guess }); if (r2.converged && (!rr.converged || r2.energy < rr.energy - 1e-9)) rr = r2; } if (rr.converged) guess = { Ca: rr.Ca, Cb: rr.Cb };
    const row: ScanRow = { R, e: rr.energy, e2: s.mp2 ? rr.energy + mp2(I, rr, s.frozenCore ? frozenCoreCount(at) : 0) : null, converged: rr.converged, ci: null };
    if (s.ci && s.ci !== 'off') { const c = ciOn(I, mol, at, rr, s); row.ci = c && c.ok ? c.energy : null; if (c && !c.ok) row.ciNote = c.reason; } out.push(row); onPoint?.(k, row);
  }
  return out;
}
export type ScanRow = { R: number; e: number; e2: number | null; converged: boolean; ci: number | null; ciNote?: string };
/** Minimum of a scan by a parabola through the lowest point and its neighbours. */
export function scanMinimum(rows: ScanRow[], key: 'e' | 'e2' | 'ci' = 'e'): { R: number; e: number } | null {
  const v = rows.map((r) => (key === 'e2' ? r.e2 : key === 'ci' ? r.ci : r.e)); if (v.some((x) => x === null)) return null; let k = 0; v.forEach((x, i) => { if (x! < v[k]!) k = i; }); if (k === 0 || k === rows.length - 1) return null;
  const [x0, x1, x2] = [rows[k - 1].R, rows[k].R, rows[k + 1].R], [y0, y1, y2] = [v[k - 1]!, v[k]!, v[k + 1]!], d = (x0 - x1) * (x0 - x2) * (x1 - x2); if (d === 0) return null;
  const A = (x2 * (y1 - y0) + x1 * (y0 - y2) + x0 * (y2 - y1)) / d, B = (x2 * x2 * (y0 - y1) + x1 * x1 * (y2 - y0) + x0 * x0 * (y1 - y2)) / d; if (A <= 0) return null; const xm = -B / (2 * A);
  return { R: xm, e: y1 - (B * B) / (4 * A) + 0 * xm };
}

// ---------------------------------------------------------------- presets (geometries in angstrom)
export type Preset = { id: string; name: string; xyz: string; charge: number; mult: number; method: Method; breakSymmetry?: boolean; note: string; scan?: { i: number; j: number; a: number; b: number } };
const water = (() => { const R = 0.9572, th = (104.52 / 2) * Math.PI / 180; return `O 0 0 0.1173\nH 0 ${(R * Math.sin(th)).toFixed(4)} ${(0.1173 - R * Math.cos(th)).toFixed(4)}\nH 0 ${(-R * Math.sin(th)).toFixed(4)} ${(0.1173 - R * Math.cos(th)).toFixed(4)}`; })();
export const PRESETS: Preset[] = [
  { id: 'h2', name: 'Hydrogen molecule H2 (0.74 Å)', xyz: 'H 0 0 0\nH 0 0 0.74', charge: 0, mult: 1, method: 'RHF', note: 'The textbook case: 2 electrons, 2 basis functions. At R = 1.4 bohr (0.7408 Å) the STO-3G RHF energy is -1.1167 hartree, and MP2 adds a small correlation energy.', scan: { i: 0, j: 1, a: 0.4, b: 3 } },
  { id: 'h2-diss', name: 'H2 stretched, UHF symmetry breaking (2.5 Å)', xyz: 'H 0 0 0\nH 0 0 2.5', charge: 0, mult: 1, method: 'UHF', breakSymmetry: true, note: 'Pulled apart, RHF forces both electrons into one orbital and gives the wrong dissociation limit; UHF with broken spin symmetry gives two hydrogen atoms (about -0.9332 hartree) but with spin contamination <S²> near 1. Run the scan to compare.', scan: { i: 0, j: 1, a: 0.5, b: 4 } },
  { id: 'heh', name: 'Helium hydride ion HeH+', xyz: 'He 0 0 0\nH 0 0 0.7743', charge: 1, mult: 1, method: 'RHF', note: 'A two-electron heteronuclear ion (R = 1.4632 bohr), the second textbook example: the orbital energies and Mulliken charges show where the electrons sit.', scan: { i: 0, j: 1, a: 0.5, b: 3 } },
  { id: 'h2o', name: 'Water H2O', xyz: water, charge: 0, mult: 1, method: 'RHF', note: 'Experimental geometry (O-H 0.9572 Å, H-O-H 104.52°). RHF/STO-3G energy about -74.963 hartree and a dipole moment near 1.7 D.' },
  { id: 'lih', name: 'Lithium hydride LiH (1.595 Å)', xyz: 'Li 0 0 0\nH 0 0 1.595', charge: 0, mult: 1, method: 'RHF', note: 'A strongly polar bond: Li ends up positive and H negative in the Mulliken charges, with a large dipole moment.', scan: { i: 0, j: 1, a: 1.0, b: 3 } },
  { id: 'nh3', name: 'Ammonia NH3', xyz: 'N 0 0 0.1161\nH 0 0.9377 -0.2709\nH 0.8121 -0.4689 -0.2709\nH -0.8121 -0.4689 -0.2709', charge: 0, mult: 1, method: 'RHF', note: 'Pyramidal geometry (N-H 1.012 Å, H-N-H about 106.7°).' },
  { id: 'ch4', name: 'Methane CH4', xyz: 'C 0 0 0\nH 0.6276 0.6276 0.6276\nH -0.6276 -0.6276 0.6276\nH -0.6276 0.6276 -0.6276\nH 0.6276 -0.6276 -0.6276', charge: 0, mult: 1, method: 'RHF', note: 'Tetrahedral, C-H 1.087 Å: 9 basis functions, no dipole moment by symmetry.' },
  { id: 'n2', name: 'Nitrogen N2 (1.0977 Å)', xyz: 'N 0 0 0\nN 0 0 1.0977', charge: 0, mult: 1, method: 'RHF', note: 'Triple bond. Scan the bond length to see where RHF puts the minimum and how it fails when the bond is stretched.', scan: { i: 0, j: 1, a: 0.8, b: 2.2 } },
  { id: 'o2', name: 'Oxygen O2, triplet (1.2075 Å)', xyz: 'O 0 0 0\nO 0 0 1.2075', charge: 0, mult: 3, method: 'UHF', note: 'Two unpaired electrons: a triplet ground state, so UHF is used. <S²> should be close to 2.', scan: { i: 0, j: 1, a: 0.9, b: 2.0 } },
  { id: 'ch3', name: 'Methyl radical CH3 (planar)', xyz: 'C 0 0 0\nH 1.079 0 0\nH -0.5395 0.9344 0\nH -0.5395 -0.9344 0', charge: 0, mult: 2, method: 'UHF', note: 'One unpaired electron (doublet): UHF, with a small spin contamination.' },
  { id: 'h', name: 'Hydrogen atom (doublet)', xyz: 'H 0 0 0', charge: 0, mult: 2, method: 'UHF', note: 'One electron: UHF equals the exact solution of the STO-3G basis, -0.46658 hartree (the exact answer is -0.5, the STO-3G basis is the limit).' },
];
