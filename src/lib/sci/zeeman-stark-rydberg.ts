// Stark maps of alkali Rydberg atoms: energies against electric field from quantum-defect energies and radial dipole integrals computed by Numerov integration
// in a model potential, diagonalised in a basis of |n l j m_j> states. Plain TypeScript, no DOM.
// Method (as in the ARC library, Sibalic et al., Comput. Phys. Commun. 220, 319 (2017), and Zimmerman et al., Phys. Rev. A 20, 2251 (1979)):
//  - level energies E(n,l,j) = -Ry_M / (n - delta)^2 with the modified Rydberg-Ritz defect delta = d0 + d2/(n-d0)^2 + d4/(n-d0)^4 + ...;
//  - radial functions from the Schroedinger equation in the core model potential of Marinescu, Sadeghpour and Dalgarno, Phys. Rev. A 49, 982 (1994),
//    plus the spin-orbit term, solved inward by the Numerov method on the grid r = x^2 at the quantum-defect energy;
//  - H = H0 + F z, with <n l j m|z|n' l' j' m> = radial integral x angular factor (Clebsch-Gordan sums, spin is a spectator).
// Inputs are atomic units (hartree, bohr); fields in V/cm and energies in GHz or cm-1 are converted at the edges.
import { symEig } from './spin-chains.ts';

export type RAtomId = 'rb' | 'cs' | 'na' | 'h';
export type RAtom = { id: RAtomId; name: string; Z: number; massU: number; alphaC: number; alphaD: number; alphaQ: number; a1: number[]; a2: number[]; a3: number[]; a4: number[]; rc: number[]; qd: number[][][]; ieCm: number; nMin: number; ref: string };
const ME_U = 5.48579909065e-4; // electron mass in u
const ALPHA = 7.2973525693e-3; // fine-structure constant
export const HARTREE_GHZ = 6579683.920502; // E_h / h in GHz
export const HARTREE_CM = 219474.6313632; // E_h in cm-1
export const AU_FIELD_V_PER_CM = 5.14220674763e9;
const DATA: RAtom[] = [
  {id: "rb", name: "Rubidium 87", Z: 37, massU: 86.909180652424, alphaC: 9.076, alphaD: 9.089, alphaQ: 16.8, a1: [3.69628474, 4.44088978, 3.78717363, 2.39848933], a2: [1.64915255, 1.92828831, 1.57027864, 1.76810544], a3: [-9.86069196, -16.7959777, -11.6558897, -12.0710678], a4: [0.19579987, -0.8163314, 0.52942835, 0.77256589], rc: [1.66242117, 1.50195124, 4.86851938, 4.79831327], qd: [[[3.1311804, 0.1784, 0.0, 0.0, 0.0, 0.0], [2.6548849, 0.29, 0.0, 0.0, 0.0, 0.0], [1.34809171, -0.60286, 0.0, 0.0, 0.0, 0.0], [0.0165192, -0.085, 0.0, 0.0, 0.0, 0.0], [0.00405, 0.0, 0.0, 0.0, 0.0, 0.0]], [[3.1311804, 0.1784, 0.0, 0.0, 0.0, 0.0], [2.6416737, 0.295, 0.0, 0.0, 0.0, 0.0], [1.34646572, -0.596, 0.0, 0.0, 0.0, 0.0], [0.0165437, -0.086, 0.0, 0.0, 0.0, 0.0], [0.00405, 0.0, 0.0, 0.0, 0.0, 0.0]]], ieCm: 33690.804, nMin: 8, ref: "Li, Mourachko, Noel and Gallagher, Phys. Rev. A 67, 052502 (2003) (S, P, D); Han et al., Phys. Rev. A 74, 054502 (2006) (F); Afrousheh et al., Phys. Rev. A 74, 052508 (2006) (G); core model potential Marinescu et al., Phys. Rev. A 49, 982 (1994)"},
  {id: "cs", name: "Caesium 133", Z: 55, massU: 132.90545214668708, alphaC: 15.644, alphaD: 15.79, alphaQ: 38.7, a1: [3.49546309, 4.69366096, 4.32466196, 3.01048361], a2: [1.475338, 1.71398344, 1.61365288, 1.40000001], a3: [-9.72143084, -24.6562428, -6.7012885, -3.20036138], a4: [0.02629242, -0.09543125, -0.74095193, 0.00034538], rc: [1.9204693, 2.13383095, 0.93007296, 1.99969677], qd: [[[4.0493532, 0.2391, 0.06, 11.0, -209.0, 0.0], [3.5915871, 0.36273, 0.0, 0.0, 0.0, 0.0], [2.4754562, 0.00932, -0.43498, -0.76358, -18.0061, 0.0], [0.03341424, -0.198674, 0.28953, -0.2601, 0.0, 0.0], [0.00703865, -0.049252, 0.01291, 0.0, 0.0, 0.0]], [[4.0493532, 0.2391, 0.06, 11.0, -209.0, 0.0], [3.5590676, 0.37469, 0.0, 0.0, 0.0, 0.0], [2.4663144, 0.01381, -0.392, -1.9, 0.0, 0.0], [0.03341424, -0.198674, 0.28953, -0.2601, 0.0, 0.0], [0.00703865, -0.049252, 0.01291, 0.0, 0.0, 0.0]]], ieCm: 31406.468, nMin: 12, ref: "Deiglmayr et al., Phys. Rev. A 93, 013424 (2016) (S, P, D5/2); Lorenzen and Niemax, Z. Phys. A 315, 127 (1984) (D3/2); Weber and Sansonetti, Phys. Rev. A 35, 4650 (1987) (F, G); core model potential Marinescu et al., Phys. Rev. A 49, 982 (1994)"},
  {id: "na", name: "Sodium 23", Z: 11, massU: 22.98976931411985, alphaC: 0.9448, alphaD: 0.998, alphaQ: 0.351, a1: [4.82223117, 5.08382502, 3.53324124, 1.11056646], a2: [2.45449865, 2.18226881, 2.48697936, 1.05458759], a3: [-1.12255048, -1.19534623, -0.75688448, 1.73203428], a4: [-1.42631393, -1.03142861, -1.27852357, -0.09265696], rc: [0.45489422, 0.45798739, 0.71875312, 28.6735059], qd: [[[1.347964, 0.060673, 0.0233, -0.0085, 0.0, 0.0], [0.85538, 0.11363, 0.0384, 0.1412, 0.0, 0.0], [0.015543, -0.08535, 0.7958, -4.0513, 0.0, 0.0], [0.001453, 0.017312, -0.7809, 7.021, 0.0, 0.0], [0.0, 0.0, 0.0, 0.0, 0.0, 0.0]], [[1.347964, 0.060673, 0.0233, -0.0085, 0.0, 0.0], [0.854565, 0.114195, 0.0352, 0.1533, 0.0, 0.0], [0.015543, -0.08535, 0.7958, -4.0513, 0.0, 0.0], [0.001453, 0.017312, -0.7809, 7.021, 0.0, 0.0], [0.0, 0.0, 0.0, 0.0, 0.0, 0.0]]], ieCm: 41449.44, nMin: 5, ref: "Lorenzen and Niemax, Physica Scripta 27, 300 (1983); core model potential Marinescu et al., Phys. Rev. A 49, 982 (1994)"},
];
const ZERO6 = [0, 0, 0, 0, 0, 0];
const HYDROGEN: RAtom = { id: 'h', name: 'Hydrogen (no quantum defects, a test case)', Z: 1, massU: 1.00782503223, alphaC: 0, alphaD: 0, alphaQ: 0, a1: [0, 0, 0, 0], a2: [0, 0, 0, 0], a3: [0, 0, 0, 0], a4: [0, 0, 0, 0], rc: [1, 1, 1, 1], qd: [0, 1].map(() => [0, 1, 2, 3, 4].map(() => ZERO6)), ieCm: 109678.77, nMin: 2, ref: 'Exact Coulomb potential: the Stark levels are those of hydrogen (E = 3/2 n k F to first order); fine structure left out' };
export const ATOMS: RAtom[] = [...DATA, HYDROGEN];
export const atomById = (id: string) => ATOMS.find((a) => a.id === id) ?? ATOMS[0];
/** The reduced-mass factor (M - m_e) / M that scales the Rydberg constant. */
export const reducedMass = (a: RAtom) => (a.massU - ME_U) / a.massU;

export const LL = 'SPDFGHIKLMNOQRTUV';
export const stateName = (n: number, l: number, j: number) => `${n}${LL[l] ?? '?'}${Math.round(2 * j)}/2`;

// ---------------------------------------------------------------- energies
/** Quantum defect of the level (modified Rydberg-Ritz for l <= 4; the core-polarisation formula of Gallagher / Drake for l >= 5). */
export function quantumDefect(a: RAtom, n: number, l: number, j: number): number {
  if (l <= 4) {
    const c = a.qd[j > l ? 1 : 0][l];
    if (a.id !== 'h' && l < 3 && Math.abs(c[0]) < 1e-9) return NaN;
    const x = n - c[0];
    return c[0] + c[1] / x ** 2 + c[2] / x ** 4 + c[3] / x ** 6 + c[4] / x ** 8 + c[5] / x ** 10;
  }
  if (a.id === 'h') return 0;
  const r4 = (3 * n * n - l * (l + 1)) / (2 * n ** 5 * (l + 1.5) * (l + 1) * (l + 0.5) * l * (l - 0.5));
  const r6 = (35 * n ** 4 - 5 * n * n * (6 * l * (l + 1) - 5) + 3 * (l + 2) * (l + 1) * l * (l - 1)) / (8 * n ** 7 * (l + 2.5) * (l + 2) * (l + 1.5) * (l + 1) * (l + 0.5) * l * (l - 0.5) * (l - 1) * (l - 1.5));
  return 0.5 * (a.alphaD * r4 + a.alphaQ * r6) * n ** 3;
}
/** Level energy in hartree relative to the ionisation limit (negative). For l >= 5 the hydrogenic fine-structure and relativistic corrections are added. */
export function energy(a: RAtom, n: number, l: number, j: number): number {
  const d = quantumDefect(a, n, l, j), ry = reducedMass(a) / 2; // Rydberg in hartree
  let e = -ry / (n - d) ** 2;
  if (l >= 5 && a.id !== 'h') {
    const so = -ry * ALPHA ** 2 * (j * (j + 1) - l * (l + 1) - 0.75) / (2 * l * (l + 0.5) * (l + 1) * n ** 3), rel = (ry / n ** 2) * (ALPHA / n) ** 2 * (n / (l + 0.5) - 0.75);
    e -= so + rel;
  }
  return e;
}

// ---------------------------------------------------------------- radial functions
export type Radial = { n: number; l: number; j: number; i0: number; y: Float64Array; x0: number; h: number };
/** Grid step in x (r = x^2); small enough that the Numerov error is far below the quantum-defect uncertainty. */
export const STEP = 0.01;
function potential(a: RAtom, l: number, j: number, r: number): number {
  if (l < 4) {
    const zeff = 1 + (a.Z - 1) * Math.exp(-a.a1[l] * r) - r * (a.a3[l] + a.a4[l] * r) * Math.exp(-a.a2[l] * r);
    return -zeff / r - (a.alphaC / (2 * r ** 4)) * (1 - Math.exp(-((r / a.rc[l]) ** 6))) + (a.id === 'h' ? 0 : (ALPHA ** 2 / (2 * r ** 3)) * (j * (j + 1) - l * (l + 1) - 0.75) / 2);
  }
  return -1 / r;
}
const cacheR = new Map<string, Radial>();
/** Radial function of one state: y(x) with u(r) = r R(r) = x^(1/2) y(x), normalised on r from the inner limit to 2 n (n + 15). Integrated inward from large r. */
export function radial(a: RAtom, n: number, l: number, j: number): Radial {
  const key = `${a.id}:${n}:${l}:${j}`, hit = cacheR.get(key); if (hit) return hit;
  const mu = reducedMass(a), E = energy(a, n, l, j), rIn = a.id === 'h' ? 0.04 : Math.max(a.alphaC ** (1 / 3), 0.04), x0 = Math.sqrt(rIn), x1 = Math.sqrt(2 * n * (n + 15)), h = STEP;
  const N = Math.floor((x1 - x0) / h) + 1, g = new Float64Array(N);
  for (let i = 0; i < N; i++) { const x = x0 + i * h, r = x * x; g[i] = 4 * r * (l * (l + 1) / (r * r) + 2 * mu * (potential(a, l, j, r) - E)) + 3 / (4 * r); }
  const y = new Float64Array(N), h2 = h * h / 12; y[N - 1] = 1e-20; y[N - 2] = y[N - 1] * Math.exp(h * Math.sqrt(Math.max(g[N - 1], 0)));
  let i0 = 0, peak = 0, allowed = false;
  for (let i = N - 2; i >= 1; i--) {
    y[i - 1] = (2 * y[i] * (1 + 5 * h2 * g[i]) - y[i + 1] * (1 - h2 * g[i + 1])) / (1 - h2 * g[i - 1]);
    const ay = Math.abs(y[i - 1]); if (ay > peak) peak = ay;
    if (g[i] < 0) allowed = true;
    // inside the inner turning point the wanted solution dies away but the inward recursion picks up the other one and grows: cut there
    if (!Number.isFinite(ay) || (allowed && g[i - 1] > 0 && ay > Math.abs(y[i]) && ay > 1e-3 * peak) || (allowed && ay > 1e6 * peak)) { i0 = i; break; }
    if (peak > 1e100) { for (let k = i - 1; k < N; k++) y[k] *= 1e-100; peak *= 1e-100; }
  }
  let s = 0; for (let i = i0; i < N - 1; i++) { const x = x0 + i * h, xx = x + h; s += 0.5 * h * (2 * x * x * y[i] * y[i] + 2 * xx * xx * y[i + 1] * y[i + 1]); }
  const f = 1 / Math.sqrt(s); for (let i = i0; i < N; i++) y[i] *= f;
  const out = { n, l, j, i0, y, x0, h }; cacheR.set(key, out); return out;
}
/** Radial dipole integral <n l j| r |n' l' j'> in bohr. */
export function radialElement(a: RAtom, s1: { n: number; l: number; j: number }, s2: { n: number; l: number; j: number }): number {
  const A = radial(a, s1.n, s1.l, s1.j), B = radial(a, s2.n, s2.l, s2.j), i0 = Math.max(A.i0, B.i0), N = Math.min(A.y.length, B.y.length);
  let t = 0; for (let i = i0; i < N - 1; i++) { const x = A.x0 + i * A.h, xx = x + A.h; t += 0.5 * A.h * (2 * x ** 4 * A.y[i] * B.y[i] + 2 * xx ** 4 * A.y[i + 1] * B.y[i + 1]); }
  return t;
}

// ---------------------------------------------------------------- angular factors
/** <l j m_j | cos(theta) | l' j' m_j> for l' = l +- 1 (spin is a spectator; Clebsch-Gordan coefficients of l x 1/2). */
export function angular(l: number, j: number, l2: number, j2: number, mj: number): number {
  if (Math.abs(l - l2) !== 1) return 0;
  const cg = (L: number, J: number, ms: number) => { // <L, mj - ms; 1/2, ms | J, mj>
    const up = ms > 0, plus = J > L;
    if (plus) return Math.sqrt(Math.max(0, up ? (L + mj + 0.5) : (L - mj + 0.5)) / (2 * L + 1));
    return (up ? -1 : 1) * Math.sqrt(Math.max(0, up ? (L - mj + 0.5) : (L + mj + 0.5)) / (2 * L + 1));
  };
  let t = 0;
  for (const ms of [0.5, -0.5]) {
    const m = mj - ms, lo = Math.min(l, l2); if (Math.abs(m) > lo + 1e-9) continue;
    t += cg(l, j, ms) * cg(l2, j2, ms) * Math.sqrt(((lo + 1) ** 2 - m * m) / ((2 * lo + 1) * (2 * lo + 3)));
  }
  return t;
}

// ---------------------------------------------------------------- Stark basis and map
export type RState = { n: number; l: number; j: number; E: number };
export type RBasis = { atom: RAtom; mj: number; states: RState[]; W: Float64Array; target: number };
export const MAX_BASIS = 520;
export type BasisInput = { n: number; l: number; j: number; mj: number; nMin: number; nMax: number; lMax: number };
export function basisSize(a: RAtom, b: BasisInput): number {
  let c = 0; for (let n = b.nMin; n <= b.nMax; n++) for (let l = 0; l <= Math.min(b.lMax, n - 1); l++) for (const j of l === 0 ? [0.5] : [l - 0.5, l + 0.5]) if (Math.abs(b.mj) <= j + 1e-9) c++;
  void a; return c;
}
/** Check the request; returns a plain message or ''. */
export function checkInput(a: RAtom, b: BasisInput): string {
  if (!(Number.isInteger(b.n) && b.n >= Math.max(a.nMin, 2) && b.n <= 80)) return `n: a whole number from ${Math.max(a.nMin, 2)} to 80 (below that the quantum-defect formulas are not reliable for ${a.name}).`;
  if (!(Number.isInteger(b.l) && b.l >= 0 && b.l < b.n)) return `l: a whole number from 0 to ${b.n - 1}.`;
  if (!(b.l === 0 ? b.j === 0.5 : Math.abs(b.j - b.l) === 0.5)) return 'j must be l + 1/2 or l - 1/2 (only 1/2 for S states).';
  if (!(b.mj > 0 && b.mj <= b.j + 1e-9 && Math.abs(2 * b.mj - Math.round(2 * b.mj)) < 1e-9 && Math.round(2 * b.mj) % 2 === 1)) return `m_j: a positive half-integer not above j (${b.j}). Levels with -m_j are the same.`;
  if (!(b.nMin >= Math.max(a.nMin, 2) && b.nMin <= b.n && b.nMax >= b.n && b.nMax <= 90)) return 'The n range of the basis must contain n and start at or above ' + Math.max(a.nMin, 2) + '.';
  if (!(Number.isInteger(b.lMax) && b.lMax >= 2)) return 'Largest l in the basis: a whole number of at least 2.';
  const sz = basisSize(a, b); if (sz > MAX_BASIS) return `That basis has ${sz} states; the limit is ${MAX_BASIS}. Use a smaller n range or a smaller largest l.`;
  return '';
}
export function starkBasis(a: RAtom, b: BasisInput): RBasis {
  const states: RState[] = [];
  for (let n = b.nMin; n <= b.nMax; n++) for (let l = 0; l <= Math.min(b.lMax, n - 1); l++) for (const j of l === 0 ? [0.5] : [l - 0.5, l + 0.5]) if (Math.abs(b.mj) <= j + 1e-9) { const E = energy(a, n, l, j); if (Number.isFinite(E)) states.push({ n, l, j, E }); }
  const d = states.length, W = new Float64Array(d * d);
  for (let p = 0; p < d; p++) for (let q = p + 1; q < d; q++) {
    const s = states[p], t = states[q]; if (Math.abs(s.l - t.l) !== 1) continue;
    const ang = angular(s.l, s.j, t.l, t.j, b.mj); if (Math.abs(ang) < 1e-14) continue;
    W[p * d + q] = W[q * d + p] = ang * radialElement(a, s, t);
  }
  const target = states.findIndex((s) => s.n === b.n && s.l === b.l && Math.abs(s.j - b.j) < 1e-9);
  return { atom: a, mj: b.mj, states, W, target };
}
/** Eigenvalues (hartree, relative to the ionisation limit) and, if asked, eigenvectors at field F (atomic units). */
export function solve(b: RBasis, F: number, vectors = true) {
  const d = b.states.length, H = new Float64Array(d * d);
  for (let p = 0; p < d; p++) { H[p * d + p] = b.states[p].E; for (let q = 0; q < d; q++) if (p !== q) H[p * d + q] = F * b.W[p * d + q]; }
  return symEig(H, d, vectors);
}
export type RMap = { fields: number[]; E: Float64Array[]; overlap: Float64Array[]; d: number };
/** Energies (all levels) and the weight |<target|psi>|^2 of every level on the chosen state, at each field (V/cm). The target weight lets the page colour the levels that carry it. */
export function starkMapR(b: RBasis, fieldsVcm: number[], onProgress?: (k: number) => void): RMap {
  const d = b.states.length, E: Float64Array[] = [], ov: Float64Array[] = [];
  fieldsVcm.forEach((fv, k) => {
    const r = solve(b, fv / AU_FIELD_V_PER_CM, true), e = new Float64Array(d), w = new Float64Array(d);
    for (let m = 0; m < d; m++) { e[m] = r.values[m]; const c = r.vectors![b.target * d + m]; w[m] = c * c; }
    E.push(e); ov.push(w); onProgress?.(k);
  });
  return { fields: fieldsVcm, E, overlap: ov, d };
}
/** Static scalar polarisability of the chosen state in atomic units, by the sum over states of the basis: alpha = 2 sum |<k|z|0>|^2 / (E_k - E_0) (E shift = -alpha F^2 / 2). */
export function polarisability(b: RBasis): { alphaAu: number; mhzPerVcm2: number; top: { s: RState; part: number }[] } {
  const d = b.states.length, t = b.target; let sum = 0; const parts: { s: RState; part: number }[] = [];
  for (let k = 0; k < d; k++) { if (k === t) continue; const w = b.W[t * d + k]; if (w === 0) continue; const part = 2 * w * w / (b.states[k].E - b.states[t].E); sum += part; parts.push({ s: b.states[k], part }); }
  parts.sort((x, y) => Math.abs(y.part) - Math.abs(x.part));
  return { alphaAu: sum, mhzPerVcm2: sum * HARTREE_GHZ * 1e3 / AU_FIELD_V_PER_CM ** 2, top: parts.slice(0, 5) };
}
/** Inglis-Teller field in V/cm: the manifolds n and n + 1 begin to overlap at F = 1 / (3 n^5) atomic units. */
export const inglisTellerVcm = (n: number) => AU_FIELD_V_PER_CM / (3 * n ** 5);
/** Field (atomic units) of the linear Stark splitting of hydrogen: E = 3/2 n k F. */
export const hydrogenLinear = (n: number, k: number, F: number) => 1.5 * n * k * F;

/** Avoided crossings that involve the chosen state: where two neighbouring levels (in energy order) both carry at least `minShare` of it, at the field where the smaller share is largest. */
export function avoidedCrossings(m: RMap, minShare = 0.15, keep = 10): { field: number; E: number; share: number; k: number }[] {
  const out: { field: number; E: number; share: number; k: number }[] = [];
  for (let k = 0; k + 1 < m.d; k++) for (let f = 1; f + 1 < m.fields.length; f++) {
    const s = (i: number) => Math.min(m.overlap[i][k], m.overlap[i][k + 1]), here = s(f);
    if (here >= minShare && here >= s(f - 1) && here > s(f + 1)) out.push({ field: m.fields[f], E: 0.5 * (m.E[f][k] + m.E[f][k + 1]), share: here, k });
  }
  out.sort((x, y) => y.share - x.share); return out.slice(0, keep).sort((x, y) => x.field - y.field);
}
/** Levels to draw: those whose zero-field energy lies within one manifold spacing (1 / n*^3 hartree) of the state followed. Returns eigenvalue indices at zero field. */
export function levelsInWindow(b: RBasis, E0: number, nStar: number, width = 1.1): number[] {
  const r = solve(b, 0, false), hw = width / nStar ** 3, out: number[] = [];
  for (let m = 0; m < b.states.length; m++) if (Math.abs(r.values[m] - E0) <= hw) out.push(m);
  return out;
}
/** Effective principal quantum number n* = n - delta of a state. */
export const effectiveN = (a: RAtom, n: number, l: number, j: number) => n - quantumDefect(a, n, l, j);
/** A sensible basis for a state: from the manifold just below n* up to n + 1 (the S, P and D states of an alkali atom cross the hydrogen-like manifolds of n - delta). */
export function defaultRange(a: RAtom, n: number, l: number, j: number): { below: number; above: number } {
  const ns = effectiveN(a, n, l, j), nMin = Math.max(a.nMin, Math.ceil(ns) - 1);
  return { below: Math.max(1, Math.min(6, n - nMin)), above: 1 };
}
