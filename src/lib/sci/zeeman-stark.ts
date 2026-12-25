// Atoms in fields: Landé g-factors, the weak-field Zeeman pattern of a spectral line, the Zeeman to Paschen-Back (Breit-Rabi) levels of any two coupled
// angular momenta (hyperfine: J and I; fine structure: L and S) by exact diagonalisation, and hydrogen Stark maps by diagonalising the
// field in a basis of hydrogen n l m states. Plain TypeScript, no DOM. Method: Breit and Rabi (1931) Physical Review 38, 2082; Bethe and Salpeter,
// Quantum Mechanics of One- and Two-Electron Atoms (1957); Gallagher, Rydberg Atoms (Cambridge, 1994), chapter 6; Steck, alkali D line data.
import { symEig } from './spin-chains.ts';

// CODATA 2018
export const MUB_HZ_T = 13996244937.0; // mu_B / h in Hz per tesla
export const GS = 2.00231930436256;
export const C_CM = 29979245800; // cm/s
export const UNITS = { MHz: MUB_HZ_T / 1e6, GHz: MUB_HZ_T / 1e9, 'cm-1': MUB_HZ_T / C_CM } as const; // mu_B B per tesla in each unit
export type Unit = keyof typeof UNITS;
export const AU_FIELD_V_PER_M = 5.14220674763e11; // atomic unit of electric field
export const HARTREE_CM = 219474.6313632; // Hartree in cm^-1
export const HARTREE_GHZ = 6579683.920502; // Hartree / h in GHz

// ---------------------------------------------------------------- Lande g and angular-momentum algebra
/** Lande g_J for orbital L, spin S, total J (g_L = 1, g_s given). */
export function landeJ(L: number, S: number, J: number, gs = GS): number {
  if (!(J > 0)) return 0;
  const JJ = J * (J + 1);
  return (JJ + L * (L + 1) - S * (S + 1)) / (2 * JJ) + (gs * (JJ + S * (S + 1) - L * (L + 1))) / (2 * JJ);
}
/** g_F of a hyperfine level F (g_I in units of the Bohr magneton, Steck's sign: H = A I.J + mu_B B (g_J J_z + g_I I_z)). */
export function landeF(J: number, I: number, F: number, gJ: number, gI: number): number {
  if (!(F > 0)) return 0;
  const FF = F * (F + 1);
  return (gJ * (FF + J * (J + 1) - I * (I + 1)) + gI * (FF + I * (I + 1) - J * (J + 1))) / (2 * FF);
}
const FACT: number[] = [1]; for (let i = 1; i < 60; i++) FACT[i] = FACT[i - 1] * i;
const fact = (n: number) => { const r = Math.round(n); if (r < 0 || Math.abs(n - r) > 1e-9 || r > 59) return NaN; return FACT[r]; };
/** Wigner 3j symbol (j1 j2 j3; m1 m2 m3), Racah's formula. Arguments may be integers or half-integers. */
export function wigner3j(j1: number, j2: number, j3: number, m1: number, m2: number, m3: number): number {
  if (Math.abs(m1 + m2 + m3) > 1e-9) return 0;
  if (j3 < Math.abs(j1 - j2) - 1e-9 || j3 > j1 + j2 + 1e-9) return 0;
  if (Math.abs(m1) > j1 + 1e-9 || Math.abs(m2) > j2 + 1e-9 || Math.abs(m3) > j3 + 1e-9) return 0;
  if (Math.abs(j1 + j2 + j3 - Math.round(j1 + j2 + j3)) > 1e-9) return 0;
  const tri = (fact(j1 + j2 - j3) * fact(j1 - j2 + j3) * fact(-j1 + j2 + j3)) / fact(j1 + j2 + j3 + 1);
  const pre = Math.sqrt(tri * fact(j1 + m1) * fact(j1 - m1) * fact(j2 + m2) * fact(j2 - m2) * fact(j3 + m3) * fact(j3 - m3));
  let sum = 0;
  for (let k = 0; k < 60; k++) {
    const a = fact(k), b = fact(j3 - j2 + k + m1), c = fact(j3 - j1 + k - m2), d = fact(j1 + j2 - j3 - k), e = fact(j1 - k - m1), f = fact(j2 - k + m2);
    if ([b, c, d, e, f].some((v) => Number.isNaN(v))) continue;
    sum += (k % 2 ? -1 : 1) / (a * b * c * d * e * f);
  }
  const ph = Math.round(j1 - j2 - m3) % 2 ? -1 : 1;
  return ph * pre * sum;
}

// ---------------------------------------------------------------- weak-field Zeeman pattern
export type Term = { L: number; S: number; J: number };
export type Component = { Mu: number; Ml: number; q: number; shift: number; shiftMuB: number; strength: number };
export const LETTERS = 'SPDFGHI';
export const termName = (t: Term) => `${Math.round(2 * t.S + 1)}${LETTERS[t.L] ?? '?'}${fmtJ(t.J)}`;
export const fmtJ = (j: number) => (Number.isInteger(j) ? String(j) : `${Math.round(2 * j)}/2`);
export function validTerm(t: Term): string {
  if (!(Number.isInteger(t.L) && t.L >= 0 && t.L <= 6)) return 'L must be a whole number from 0 (S) to 6 (I).';
  if (!(t.S >= 0 && Math.abs(2 * t.S - Math.round(2 * t.S)) < 1e-9 && t.S <= 5)) return 'S must be 0, 1/2, 1, 3/2 ... (up to 5).';
  if (Math.abs(2 * t.J - Math.round(2 * t.J)) > 1e-9 || t.J < Math.abs(t.L - t.S) - 1e-9 || t.J > t.L + t.S + 1e-9 || Math.abs(t.J - (t.L + t.S) - Math.round(t.J - t.L - t.S)) > 1e-9) return `J = ${fmtJ(t.J)} is not allowed for L = ${t.L}, S = ${fmtJ(t.S)}: J runs from |L - S| to L + S in steps of 1.`;
  return '';
}
/** All Zeeman components of an electric-dipole line from the upper to the lower term in a weak field (B in tesla). shift in Hz-like units of `unit`. */
export function zeemanPattern(up: Term, lo: Term, B: number, unit: Unit = 'GHz', gs = GS): { comps: Component[]; gUp: number; gLo: number; error: string } {
  const gUp = landeJ(up.L, up.S, up.J, gs), gLo = landeJ(lo.L, lo.S, lo.J, gs);
  const dJ = up.J - lo.J;
  if (Math.abs(dJ) > 1 + 1e-9) return { comps: [], gUp, gLo, error: `J changes by ${fmtJ(Math.abs(dJ))}: an electric-dipole line needs J to change by 0 or 1.` };
  if (up.J === 0 && lo.J === 0) return { comps: [], gUp, gLo, error: 'J = 0 to J = 0 is forbidden for electric-dipole lines.' };
  if (Math.abs(up.L - lo.L) > 1) return { comps: [], gUp, gLo, error: 'L may change by 0 or 1 only in an electric-dipole line.' };
  const comps: Component[] = [];
  const mu = UNITS[unit] * B;
  for (let Mu = -up.J; Mu <= up.J + 1e-9; Mu += 1) for (const q of [-1, 0, 1]) {
    const Ml = Mu - q;
    if (Math.abs(Ml) > lo.J + 1e-9) continue;
    const w = wigner3j(up.J, 1, lo.J, -Mu, q, Ml); // photon component q = Mu - Ml
    const strength = w * w;
    if (strength < 1e-12) continue;
    comps.push({ Mu, Ml, q, shiftMuB: gUp * Mu - gLo * Ml, shift: (gUp * Mu - gLo * Ml) * mu, strength });
  }
  comps.sort((a, b) => a.shiftMuB - b.shiftMuB);
  const tot = comps.reduce((s, c) => s + c.strength, 0), mx = Math.max(...comps.map((c) => c.strength));
  comps.forEach((c) => { c.strength = c.strength / mx; void tot; });
  return { comps, gUp, gLo, error: '' };
}

// ---------------------------------------------------------------- two coupled angular momenta in a field (Breit-Rabi, Paschen-Back)
export type Coupled = { j1: number; j2: number; a: number; g1: number; g2: number };
export type Level = { M: number; k: number; E: number[]; vec0?: Float64Array };
const isHalfInt = (x: number) => Math.abs(2 * x - Math.round(2 * x)) < 1e-9 && x >= 0;
export function validCoupled(c: Coupled): string {
  if (!isHalfInt(c.j1) || !isHalfInt(c.j2) || c.j1 > 8 || c.j2 > 8) return 'The two angular momenta must be 0, 1/2, 1, 3/2 ... (at most 8).';
  if ((2 * c.j1 + 1) * (2 * c.j2 + 1) > 150) return 'Too many states: keep (2 j1 + 1)(2 j2 + 1) at 150 or less.';
  if (!Number.isFinite(c.a) || !Number.isFinite(c.g1) || !Number.isFinite(c.g2)) return 'Enter numbers for the coupling constant and the g-factors.';
  return '';
}
/** Energies (in the unit of `a`) of H = a j1.j2 + muB B (g1 j1z + g2 j2z) for each B in `Bs` (tesla), sector by sector in M = m1 + m2 (levels of one M never cross). */
export function breitRabi(c: Coupled, Bs: number[], unit: Unit): { M: number; E: number[][]; labels: { m1: number; m2: number }[][] }[] {
  const d1 = Math.round(2 * c.j1 + 1), d2 = Math.round(2 * c.j2 + 1);
  const m1s = Array.from({ length: d1 }, (_, i) => c.j1 - i), m2s = Array.from({ length: d2 }, (_, i) => c.j2 - i);
  const sectors = new Map<number, { m1: number; m2: number }[]>();
  for (const m1 of m1s) for (const m2 of m2s) { const M = m1 + m2, key = Math.round(2 * M) / 2; if (!sectors.has(key)) sectors.set(key, []); sectors.get(key)!.push({ m1, m2 }); }
  const out: { M: number; E: number[][]; labels: { m1: number; m2: number }[][] }[] = [];
  const keys = [...sectors.keys()].sort((x, y) => y - x);
  const jp = (j: number, m: number) => Math.sqrt(j * (j + 1) - m * (m + 1)); // <m+1| J+ |m>
  for (const M of keys) {
    const st = sectors.get(M)!, n = st.length, idx = new Map(st.map((s, i) => [`${s.m1}`, i]));
    const E: number[][] = [], labels: { m1: number; m2: number }[][] = [];
    for (const B of Bs) {
      const H = new Float64Array(n * n), zb = UNITS[unit] * B;
      st.forEach((s, i) => {
        H[i * n + i] = c.a * s.m1 * s.m2 + zb * (c.g1 * s.m1 + c.g2 * s.m2);
        // (a/2)(J1+ J2- + J1- J2+): raise m1 and lower m2, or the reverse
        const up = idx.get(`${s.m1 + 1}`);
        if (up !== undefined && s.m1 + 1 <= c.j1 + 1e-9 && s.m2 - 1 >= -c.j2 - 1e-9) { const v = (c.a / 2) * jp(c.j1, s.m1) * jp(c.j2, s.m2 - 1); H[up * n + i] += v; H[i * n + up] += v; }
      });
      const r = symEig(H, n, true);
      E.push(Array.from(r.values));
      // dominant |m1, m2> of each eigenvector
      labels.push(Array.from({ length: n }, (_, k) => { let b = 0, bv = -1; for (let i = 0; i < n; i++) { const v = Math.abs(r.vectors![i * n + k]); if (v > bv) { bv = v; b = i; } } return st[b]; }));
    }
    out.push({ M, E, labels });
  }
  return out;
}
/** Zero-field F of the k-th lowest level of sector M, for H = a j1.j2: levels sorted by energy (a > 0: lowest F first; a < 0: highest F first). */
export function fOfLevel(c: Coupled, M: number, k: number): number {
  const lo = Math.abs(c.j1 - c.j2), hi = c.j1 + c.j2, Fs: number[] = [];
  for (let F = lo; F <= hi + 1e-9; F += 1) if (F >= Math.abs(M) - 1e-9) Fs.push(F);
  const en = (F: number) => (c.a / 2) * (F * (F + 1) - c.j1 * (c.j1 + 1) - c.j2 * (c.j2 + 1));
  Fs.sort((x, y) => en(x) - en(y));
  return Fs[k];
}
export const zeroFieldEnergy = (c: Coupled, F: number) => (c.a / 2) * (F * (F + 1) - c.j1 * (c.j1 + 1) - c.j2 * (c.j2 + 1));
/** Which hyperfine level of the J = 1/2 pair: 'upper' is F = I + 1/2 (the sign + root), 'lower' is F = I - 1/2 (the sign - root), for a positive hyperfine constant A. */
export type Branch = 'upper' | 'lower';
export type BreitRabiClosedArgs = { A: number; I: number; gJ: number; gI: number; B: number; unit: Unit; M: number; branch: Branch };
/**
 * Closed-form Breit-Rabi energy for j1 = 1/2 (J = 1/2) and nuclear spin I: level F = I +- 1/2, projection M. g1 = gJ, g2 = gI.
 * UNITS: the hyperfine constant A must be given in the SAME unit as `unit` (A in MHz with unit 'MHz', as in the presets: Cs-133 A = 2298.157943 MHz), B in tesla,
 * and the energy comes back in that unit too. Two ways to call it:
 *   breitRabiClosed({ A, I, gJ, gI, B, unit, M, branch: 'upper' | 'lower' })   (named fields, recommended)
 *   breitRabiClosed(A, I, gJ, gI, B, unit, M, sign)                            (the original eight positional arguments; sign +1 = upper, -1 = lower)
 * For the stretched states M = +-(I + 1/2) there is only one level and the branch is ignored.
 */
export function breitRabiClosed(o: BreitRabiClosedArgs): number;
export function breitRabiClosed(A: number, I: number, gJ: number, gI: number, B: number, unit: Unit, M: number, sign: 1 | -1): number;
export function breitRabiClosed(a: number | BreitRabiClosedArgs, I?: number, gJ?: number, gI?: number, B?: number, unit?: Unit, M?: number, sign?: 1 | -1): number {
  if (typeof a === 'object') { const o = a; return breitRabiClosed(o.A, o.I, o.gJ, o.gI, o.B, o.unit, o.M, o.branch === 'lower' ? -1 : 1); }
  const A = a as number;
  I = I as number; gJ = gJ as number; gI = gI as number; B = B as number; M = M as number; sign = sign as 1 | -1; const u = unit as Unit;
  const dE = A * (I + 0.5), x = ((gJ - gI) * UNITS[u] * B) / dE;
  const rad = 1 + (4 * M * x) / (2 * I + 1) + x * x;
  // for the stretched states M = +-(I + 1/2) the root is a perfect square, (1 +- x)^2, and keeps its sign when x passes 1
  const stretched = Math.abs(Math.abs(M) - (I + 0.5)) < 1e-9, root = stretched ? 1 + Math.sign(M) * x : Math.sqrt(Math.max(0, rad));
  return -dE / (2 * (2 * I + 1)) + gI * UNITS[u] * B * M + (stretched ? 1 : sign) * (dE / 2) * root;
}
/**
 * Second-order Zeeman coefficient beta of the (F = I + 1/2, M = 0) to (F = I - 1/2, M = 0) clock transition, in HZ PER TESLA SQUARED (Hz/T^2):
 * delta_nu = beta B^2 with B in tesla. From the Breit-Rabi formula, nu(B) = nu_hfs sqrt(1 + x^2) with x = (gJ - gI) muB B / (h nu_hfs), so for small x
 * beta = (gJ - gI)^2 (muB / h)^2 / (2 nu_hfs). `nuHfsHz` is the zero-field hyperfine splitting in Hz (9 192 631 770 for caesium-133).
 * 1 Hz/T^2 = 1e-8 Hz/G^2: gauss versus tesla is a factor 10^8 in this number, so the unit is in the name on purpose.
 */
export const secondOrderZeemanHzPerT2 = (nuHfsHz: number, gJ: number = GS, gI = 0) => ((gJ - gI) ** 2 * MUB_HZ_T ** 2) / (2 * nuHfsHz);
/** The same coefficient in HZ PER GAUSS SQUARED (1 gauss = 1e-4 tesla, so this is the Hz/T^2 value times 1e-8). */
export const secondOrderZeemanHzPerG2 = (nuHfsHz: number, gJ: number = GS, gI = 0) => secondOrderZeemanHzPerT2(nuHfsHz, gJ, gI) * 1e-8;
/** The two simple limits of one level: weak field g_F M muB B and strong field (g1 m1 + g2 m2) muB B + a m1 m2, as energy shifts from the zero-field level. */
export const weakShift = (gF: number, M: number, zb: number) => gF * M * zb;
export const strongEnergy = (c: Coupled, m1: number, m2: number, zb: number) => zb * (c.g1 * m1 + c.g2 * m2) + c.a * m1 * m2;

// ---------------------------------------------------------------- hydrogen Stark effect
const LN_R0 = Math.log(1e-4);
type Grid = { r: Float64Array; w: Float64Array; n: number };
function makeGrid(nmax: number): Grid {
  const rmax = 2.2 * nmax * nmax + 25 * nmax + 40, N = 12001, t0 = LN_R0, t1 = Math.log(rmax), h = (t1 - t0) / (N - 1);
  const r = new Float64Array(N), w = new Float64Array(N);
  for (let i = 0; i < N; i++) { r[i] = Math.exp(t0 + i * h); const f = i === 0 || i === N - 1 ? 1 : i % 2 ? 4 : 2; w[i] = (f * h / 3) * r[i]; }
  return { r, w, n: N };
}
/** Radial function u(r) = r R(r) of hydrogen n l (atomic units, normalised numerically on the grid). */
function radialU(n: number, l: number, g: Grid): Float64Array {
  const u = new Float64Array(g.n), k = n - l - 1, a = 2 * l + 1;
  let nrm = 0;
  for (let i = 0; i < g.n; i++) {
    const x = (2 * g.r[i]) / n;
    // generalised Laguerre L_k^(a)(x) by recurrence
    let p0 = 1, p1 = 1 + a - x;
    let Lk = k === 0 ? 1 : p1;
    for (let j = 2; j <= k; j++) { const p2 = ((2 * j - 1 + a - x) * p1 - (j - 1 + a) * p0) / j; p0 = p1; p1 = p2; Lk = p2; }
    u[i] = Math.pow(g.r[i], l + 1) * Math.exp(-g.r[i] / n) * Lk;
    nrm += g.w[i] * u[i] * u[i]; // w carries dr = r dt
  }
  const s = 1 / Math.sqrt(nrm);
  // fix the sign: positive near the origin
  let sign = 1; for (let i = 0; i < g.n; i++) { if (Math.abs(u[i]) > 1e-12 * Math.abs(u[g.n - 1] || 1) && g.r[i] > 1e-3) { sign = u[i] < 0 ? -1 : 1; break; } }
  for (let i = 0; i < g.n; i++) u[i] *= s * sign;
  return u;
}
export type StarkBasis = { nmax: number; m: number; states: { n: number; l: number }[]; R: Float64Array; grid: Grid };
const cache = new Map<string, Float64Array>();
/** Radial integral <n l| r |n' l'> in atomic units. */
export function radialR(n: number, l: number, n2: number, l2: number, nmax = Math.max(n, n2)): number {
  const g = gridFor(nmax), a = u(n, l, nmax), b = u(n2, l2, nmax);
  let s = 0; for (let i = 0; i < g.n; i++) s += g.w[i] * g.r[i] * a[i] * b[i]; // integral of u u' r dr
  return s;
}
const grids = new Map<number, Grid>();
const gridFor = (nmax: number) => { let g = grids.get(String(nmax) as any as number); if (!g) { g = makeGrid(nmax); grids.set(String(nmax) as any as number, g); } return g; };
const u = (n: number, l: number, nmax: number) => { const key = `${nmax}:${n}:${l}`; let v = cache.get(key); if (!v) { v = radialU(n, l, gridFor(nmax)); cache.set(key, v); } return v; };

/** Build the dipole matrix of z = r cos(theta) between hydrogen n l m states for one |m|, n = 1 ... nmax (atomic units). */
export function starkBasis(nmax: number, m: number): StarkBasis {
  m = Math.abs(m);
  const states: { n: number; l: number }[] = [];
  for (let n = Math.max(1, m + 1); n <= nmax; n++) for (let l = m; l < n; l++) states.push({ n, l });
  const d = states.length, g = gridFor(nmax), R = new Float64Array(d * d);
  const us = states.map((s) => u(s.n, s.l, nmax));
  for (let i = 0; i < d; i++) for (let j = i + 1; j < d; j++) {
    const si = states[i], sj = states[j];
    if (Math.abs(si.l - sj.l) !== 1) continue;
    const lo = Math.min(si.l, sj.l);
    const ang = Math.sqrt(((lo + 1) ** 2 - m * m) / ((2 * lo + 1) * (2 * lo + 3)));
    let s = 0; const a = us[i], b = us[j]; for (let q = 0; q < g.n; q++) s += g.w[q] * g.r[q] * a[q] * b[q];
    R[i * d + j] = R[j * d + i] = s * ang;
  }
  return { nmax, m, states, R, grid: g };
}
/** Eigenvalues and eigenvectors of H0 + F z at field F (atomic units, 1 a.u. = 5.14e11 V/m). */
export function starkSolve(b: StarkBasis, F: number) {
  const d = b.states.length, H = new Float64Array(d * d);
  for (let i = 0; i < d; i++) { H[i * d + i] = -1 / (2 * b.states[i].n ** 2); for (let j = 0; j < d; j++) if (i !== j) H[i * d + j] = F * b.R[i * d + j]; }
  return symEig(H, d, true);
}
export type StarkMap = { F: number[]; E: number[][]; start: number[]; d: number; tracked: number[] };
/** Follow the levels as the field grows (by overlap of eigenvectors, so exact crossings of hydrogen are followed through). Levels shown: those that start in the manifolds nLo to nHi. */
export function starkMap(b: StarkBasis, Fs: number[], nLo: number, nHi: number): { F: number[]; E: number[][]; n0: number[]; label: string[] } {
  const d = b.states.length;
  let prev: Float64Array | null = null; // columns are eigenvectors, ordered as the tracked levels
  const rows: Float64Array[] = [];
  let order: number[] = [];
  for (let fi = 0; fi < Fs.length; fi++) {
    const r = starkSolve(b, Math.max(Fs[fi], fi === 0 ? 1e-9 : Fs[fi]));
    const V = r.vectors!, vals = r.values;
    if (!prev) { order = Array.from({ length: d }, (_, k) => k); prev = V; rows.push(Float64Array.from(order.map((k) => vals[k]))); continue; }
    // greedy assignment by overlap
    const ov: [number, number, number][] = [];
    for (let p = 0; p < d; p++) for (let k = 0; k < d; k++) { let s = 0; for (let i = 0; i < d; i++) s += prev![i * d + p] * V[i * d + k]; ov.push([Math.abs(s), p, k]); }
    ov.sort((x, y) => y[0] - x[0]);
    const usedP = new Set<number>(), usedK = new Set<number>(), assign = new Array<number>(d).fill(-1);
    for (const [, p, k] of ov) { if (usedP.has(p) || usedK.has(k)) continue; usedP.add(p); usedK.add(k); assign[p] = k; }
    const nv = new Float64Array(d * d);
    for (let p = 0; p < d; p++) { const k = assign[p]; let s = 0; for (let i = 0; i < d; i++) s += prev![i * d + p] * V[i * d + k]; const sg = s < 0 ? -1 : 1; for (let i = 0; i < d; i++) nv[i * d + p] = sg * V[i * d + k]; }
    prev = nv; rows.push(Float64Array.from(Array.from({ length: d }, (_, p) => vals[assign[p]])));
  }
  // the levels at the first (tiny) field belong to manifolds by their zero-field energy
  const first = rows[0], n0 = Array.from(first, (e) => Math.round(1 / Math.sqrt(-2 * e)));
  const keep = Array.from({ length: d }, (_, k) => k).filter((k) => n0[k] >= nLo && n0[k] <= nHi);
  return { F: Fs, E: keep.map((k) => rows.map((rw) => rw[k])), n0: keep.map((k) => n0[k]), label: keep.map((k) => `n = ${n0[k]}`) };
}
/** First- and second-order Stark shift of parabolic state (n, k = n1 - n2, m), atomic units (field F in a.u.): E1 = 3/2 n k F, E2 = -(n^4/16)(17 n^2 - 3 k^2 - 9 m^2 + 19) F^2. */
export const starkLinear = (n: number, k: number, F: number) => 1.5 * n * k * F;
export const starkQuadratic = (n: number, k: number, m: number, F: number) => -(n ** 4 / 16) * (17 * n * n - 3 * k * k - 9 * m * m + 19) * F * F;
/** The parabolic quantum numbers k = n1 - n2 present in manifold n for |m|: -(n - |m| - 1) ... (n - |m| - 1) in steps of 2. */
export const parabolicK = (n: number, m: number) => Array.from({ length: Math.max(0, n - Math.abs(m)) }, (_, i) => -(n - Math.abs(m) - 1) + 2 * i);
/** Field (a.u.) at which the Stark manifolds n and n+1 begin to overlap (Inglis-Teller): 1 / (3 n^5). */
export const inglisTeller = (n: number) => 1 / (3 * n ** 5);
export const auToVcm = (F: number) => (F * AU_FIELD_V_PER_M) / 100;
export const vcmToAu = (v: number) => (v * 100) / AU_FIELD_V_PER_M;

// ---------------------------------------------------------------- presets
export type CoupledPreset = { id: string; name: string; label1: string; label2: string; j1: number; j2: number; a: number; g1: number; g2: number; unit: Unit; Bmax: number; note: string };
export const COUPLED_PRESETS: CoupledPreset[] = [
  { id: 'h1s', name: 'Hydrogen 1S (hyperfine, the 21 cm line)', label1: 'J', label2: 'I', j1: 0.5, j2: 0.5, a: 1420.405751768, g1: GS, g2: -0.00304203, unit: 'MHz', Bmax: 0.2, note: 'The ground state of hydrogen: electron and proton spin 1/2 coupled with A = 1420.405751768 MHz (the 21 cm line); g_J = 2.00231930436, g_I = -0.00304203 (Bohr magnetons).' },
  { id: 'rb87', name: 'Rubidium 87, 5S1/2 (I = 3/2)', label1: 'J', label2: 'I', j1: 0.5, j2: 1.5, a: 3417.34130545215, g1: GS, g2: -0.0009951414, unit: 'MHz', Bmax: 0.5, note: 'The workhorse of cold-atom labs: A = 3.417341 GHz gives the 6.834682610904 GHz hyperfine splitting of 87Rb (A (I + 1/2) with I = 3/2), g_I = -0.0009951414 (Steck).' },
  { id: 'cs133', name: 'Caesium 133, 6S1/2 (I = 7/2): the clock transition', label1: 'J', label2: 'I', j1: 0.5, j2: 3.5, a: 9192.631770 / 4, g1: GS, g2: -0.00039885395, unit: 'MHz', Bmax: 0.5, note: 'A = 9192.631770 MHz / 4 so that A (I + 1/2) = 9192.631770 MHz, the definition of the second. The (F = 3, M = 0) to (F = 4, M = 0) clock transition moves only to second order, by 427.45 Hz per square gauss.' },
  { id: 'na3p', name: 'Sodium 3P (fine structure: Zeeman to Paschen-Back)', label1: 'L', label2: 'S', j1: 1, j2: 0.5, a: 11.4643, g1: 1, g2: GS, unit: 'cm-1', Bmax: 40, note: 'The sodium D doublet: spin-orbit coupling zeta = 11.46 cm-1 gives 3P1/2 and 3P3/2 17.196 cm-1 apart. Above a few tesla the spin and orbital moments decouple (Paschen-Back).' },
  { id: 'li2p', name: 'Lithium 2P (small fine structure)', label1: 'L', label2: 'S', j1: 1, j2: 0.5, a: 0.2287, g1: 1, g2: GS, unit: 'cm-1', Bmax: 3, note: 'Lithium 2P has a fine-structure splitting of only 0.3426 cm-1 (zeta = 0.2284 cm-1), so the Paschen-Back regime is reached below one tesla.' },
];
export type LinePreset = { id: string; name: string; up: Term; lo: Term; note: string };
export const LINE_PRESETS: LinePreset[] = [
  { id: 'na-d2', name: 'Sodium D2 (589.0 nm), 2P3/2 to 2S1/2', up: { L: 1, S: 0.5, J: 1.5 }, lo: { L: 0, S: 0.5, J: 0.5 }, note: 'Six components: the "anomalous" Zeeman effect, because the g-factors of the two levels differ.' },
  { id: 'na-d1', name: 'Sodium D1 (589.6 nm), 2P1/2 to 2S1/2', up: { L: 1, S: 0.5, J: 0.5 }, lo: { L: 0, S: 0.5, J: 0.5 }, note: 'Four components of equal strength pairs.' },
  { id: 'cd', name: 'Cadmium red (643.8 nm), 1D2 to 1P1: the normal Zeeman triplet', up: { L: 2, S: 0, J: 2 }, lo: { L: 1, S: 0, J: 1 }, note: 'With S = 0 both g-factors are exactly 1, so every component falls on one of three lines: the normal Zeeman effect.' },
  { id: 'hg', name: 'Mercury green (546.1 nm), 3S1 to 3P2', up: { L: 0, S: 1, J: 1 }, lo: { L: 1, S: 1, J: 2 }, note: 'Nine components (3 pi and 6 sigma), unevenly spaced.' },
];
