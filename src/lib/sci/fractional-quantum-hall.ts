// Fractional quantum Hall effect: Haldane pseudopotentials, exact diagonalisation of a few electrons on the Haldane sphere
// in the lowest Landau level (Coulomb or pseudopotential interactions), Monte Carlo of the Laughlin state on the sphere
// (energy per particle and pair correlation g(r)), the Jain sequence and Hall plateaus. Plain TypeScript, no DOM.
// Units: magnetic length l = 1, energies in e^2 / (4 pi eps eps0 l). On the sphere 2S flux quanta, radius R = sqrt(S).
import { lowest, type CSR } from './spin-chains.ts';

// ---------------------------------------------------------------- constants and plateaus
export const H_PLANCK = 6.62607015e-34;
export const E_CHARGE = 1.602176634e-19;
/** von Klitzing constant h / e^2 (ohm), exact in the SI. */
export const R_K = H_PLANCK / (E_CHARGE * E_CHARGE);
export const hallResistance = (nu: number) => R_K / nu;
/** Field (T) at which a 2D density n (per m^2) fills nu Landau levels: B = n h / (nu e). */
export const fieldAtFilling = (n: number, nu: number) => (n * H_PLANCK) / (nu * E_CHARGE);
/** Magnetic length (m) at field B (T): sqrt(hbar / e B). */
export const magneticLength = (B: number) => Math.sqrt(H_PLANCK / (2 * Math.PI) / (E_CHARGE * B));
/** Coulomb energy scale e^2/(4 pi eps eps_r l) in kelvin for relative permittivity epsR (GaAs about 12.9). */
export function coulombKelvin(B: number, epsR: number) { const e0 = 8.8541878188e-12, kB = 1.380649e-23; return (E_CHARGE * E_CHARGE) / (4 * Math.PI * e0 * epsR * magneticLength(B)) / kB; }
export type Fraction = { p: number; q: number; nu: number; label: string; family: string; shift: number; pStar: number };
/** Jain sequence nu = p / (2 s p + 1) and its reverse-flux partner p / (2 s p - 1), with the sphere shift for N electrons: 2S = N / nu - shift. */
export function jain(pMax = 6, s = 1): Fraction[] {
  const out: Fraction[] = [];
  for (let p = 1; p <= pMax; p++) {
    out.push({ p, q: 2 * s * p + 1, nu: p / (2 * s * p + 1), label: `${p}/${2 * s * p + 1}`, family: `p/(${2 * s}p+1)`, shift: p + 2 * s, pStar: p });
    if (p > 1) out.push({ p, q: 2 * s * p - 1, nu: p / (2 * s * p - 1), label: `${p}/${2 * s * p - 1}`, family: `p/(${2 * s}p−1)`, shift: -p + 2 * s, pStar: -p });
  }
  const seen = new Set<string>(); return out.filter((f) => (seen.has(f.label) ? false : (seen.add(f.label), true))).sort((a, b) => b.nu - a.nu);
}
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
export const reduce = (p: number, q: number) => { const g = gcd(Math.abs(p), Math.abs(q)); return [p / g, q / g]; };

// ---------------------------------------------------------------- pseudopotentials
const LF: number[] = [0];
export function lnFact(n: number): number { for (let k = LF.length; k <= n; k++) LF[k] = LF[k - 1] + Math.log(k); return LF[n]; }
const lnBinom = (n: number, k: number) => lnFact(n) - lnFact(k) - lnFact(n - k);
/** Coulomb pseudopotential on the sphere for total pair angular momentum L (2S flux quanta), in e^2/(eps l):
 *  V_L = 2 C(4S-2L, 2S-L) C(4S+2L+2, 2S+L+1) / C(4S+2, 2S+1)^2 / sqrt(S). Relative angular momentum m = 2S - L.
 *  (Checked against the Wigner 3j/6j sum of the multipole expansion.) */
export function vSphere(S2: number, m: number): number {
  const L = S2 - m; // all in units where 2S = S2
  if (L < 0) return NaN;
  const lb = Math.log(2) + lnBinom(2 * S2 - 2 * L, S2 - L) + lnBinom(2 * S2 + 2 * L + 2, S2 + L + 1) - 2 * lnBinom(2 * S2 + 2, S2 + 1);
  return Math.exp(lb) / Math.sqrt(S2 / 2);
}
/** Coulomb pseudopotential in the plane (lowest Landau level): V_m = Gamma(m + 1/2) / (2 m!). */
export function vDisc(m: number): number { return Math.exp(lnGammaHalf(m) - lnFact(m)) / 2; }
function lnGammaHalf(m: number) { // ln Gamma(m + 1/2) = ln( (2m)! sqrt(pi) / (4^m m!) )
  return lnFact(2 * m) + 0.5 * Math.log(Math.PI) - m * Math.log(4) - lnFact(m);
}

// ---------------------------------------------------------------- Clebsch-Gordan (doubled arguments, Racah formula)
export function cg2(j1: number, m1: number, j2: number, m2: number, J: number, M: number): number {
  // all arguments are twice the physical values
  if (m1 + m2 !== M || Math.abs(m1) > j1 || Math.abs(m2) > j2 || Math.abs(M) > J || J > j1 + j2 || J < Math.abs(j1 - j2)) return 0;
  if ((j1 + m1) % 2 || (j2 + m2) % 2 || (J + M) % 2 || (j1 + j2 + J) % 2) return 0;
  const f = (x: number) => lnFact(x / 2);
  const pre = 0.5 * (Math.log(J + 1) + f(j1 + j2 - J) + f(j1 - j2 + J) + f(-j1 + j2 + J) - f(j1 + j2 + J + 2) + f(j1 + m1) + f(j1 - m1) + f(j2 + m2) + f(j2 - m2) + f(J + M) + f(J - M));
  let s = 0;
  for (let k = 0; k <= j1 + j2 + J; k += 2) {
    const a = [k, j1 + j2 - J - k, j1 - m1 - k, j2 + m2 - k, J - j2 + m1 + k, J - j1 - m2 + k];
    if (a.some((x) => x < 0)) continue;
    const t = Math.exp(pre - a.reduce((acc, x) => acc + f(x), 0));
    s += (k / 2) % 2 ? -t : t;
  }
  return s;
}

// ---------------------------------------------------------------- exact diagonalisation on the sphere
export type Interaction = { kind: 'coulomb' } | { kind: 'pseudo'; V: number[] }; // V[m] for odd m (index = m)
/** Pseudopotentials V_m (m = 0..2S) used in the Hamiltonian. */
export function pseudos(S2: number, I: Interaction): number[] {
  const out: number[] = [];
  for (let m = 0; m <= S2; m++) out.push(I.kind === 'coulomb' ? vSphere(S2, m) : I.V[m] ?? 0);
  return out;
}
export type Basis = { N: number; S2: number; M2: number; states: number[]; index: Map<number, number> };
/** Fermion states (bit i = orbital m = i - S) of N electrons in 2S + 1 orbitals with total 2 Lz = M2. */
export function makeBasis(N: number, S2: number, M2: number): Basis {
  const norb = S2 + 1, target = (M2 + N * S2) / 2; // sum of orbital indices
  const states: number[] = [];
  if (Number.isInteger(target)) {
    const rec = (start: number, left: number, sum: number, mask: number) => {
      if (left === 0) { if (sum === target) states.push(mask); return; }
      for (let i = start; i <= norb - left; i++) {
        // bounds on the remaining sum
        const minRest = sum + i + ((left - 1) * (2 * i + left)) / 2, maxRest = sum + i + ((left - 1) * (2 * norb - left)) / 2;
        if (minRest > target) break;
        if (maxRest < target) continue;
        rec(i + 1, left - 1, sum + i, mask | (1 << i));
      }
    };
    rec(0, N, 0, 0);
  }
  const index = new Map<number, number>(); states.forEach((s, i) => index.set(s, i));
  return { N, S2, M2, states, index };
}
export const sectorDim = (N: number, S2: number, M2: number) => makeBasis(N, S2, M2).states.length;
function popBelow(mask: number, i: number) { let x = mask & ((1 << i) - 1), c = 0; while (x) { x &= x - 1; c++; } return c; }
/** Pair amplitudes A[i][j] -> list of (k, l, value) with i<j, k<l, i+j = k+l: <ij|V|kl> antisymmetrised. */
function pairElements(S2: number, Vm: number[]) {
  const norb = S2 + 1, el = new Map<number, number>();
  for (let i = 0; i < norb; i++) for (let j = i + 1; j < norb; j++) for (let k = 0; k < norb; k++) {
    const l = i + j - k; if (l <= k || l >= norb) continue;
    let v = 0;
    for (let m = 1; m <= S2; m += 2) {
      if (!Vm[m]) continue;
      const L2 = 2 * (S2 - m), M = 2 * (i + j) - 2 * S2; // doubled
      v += Vm[m] * 2 * cg2(S2, 2 * i - S2, S2, 2 * j - S2, L2, M) * cg2(S2, 2 * k - S2, S2, 2 * l - S2, L2, M);
    }
    if (Math.abs(v) > 1e-15) el.set(((i * norb + j) * norb + k) * norb + l, v);
  }
  return el;
}
/** Hamiltonian H = sum_{i<j, k<l} <ij|V|kl> c+_i c+_j c_l c_k in a fixed Lz sector, as a sparse matrix. */
export function buildH(B: Basis, Vm: number[]): CSR {
  const norb = B.S2 + 1, el = pairElements(B.S2, Vm);
  const byKL = new Map<number, [number, number, number][]>();
  for (const [key, v] of el) { const l = key % norb, k = Math.floor(key / norb) % norb, j = Math.floor(key / norb / norb) % norb, i = Math.floor(key / norb / norb / norb); const kl = k * norb + l; if (!byKL.has(kl)) byKL.set(kl, []); byKL.get(kl)!.push([i, j, v]); }
  const n = B.states.length, diag = new Float64Array(n), ptr = new Int32Array(n + 1), cols: number[] = [], vals: number[] = [];
  for (let r = 0; r < n; r++) {
    const s = B.states[r], row = new Map<number, number>();
    for (let k = 0; k < norb; k++) if (s & (1 << k)) for (let l = k + 1; l < norb; l++) if (s & (1 << l)) {
      const list = byKL.get(k * norb + l); if (!list) continue;
      let sg = popBelow(s, k) % 2 ? -1 : 1; let t = s & ~(1 << k);
      sg *= popBelow(t, l) % 2 ? -1 : 1; t &= ~(1 << l);
      for (const [i, j, v] of list) {
        if (t & (1 << i) || t & (1 << j)) continue;
        let sg2 = sg * (popBelow(t, j) % 2 ? -1 : 1); let u = t | (1 << j);
        sg2 *= popBelow(u, i) % 2 ? -1 : 1; u |= 1 << i;
        const c = B.index.get(u); if (c === undefined) continue;
        if (c === r) diag[r] += sg2 * v; else row.set(c, (row.get(c) ?? 0) + sg2 * v);
      }
    }
    for (const [c, v] of row) if (Math.abs(v) > 1e-14) { cols.push(c); vals.push(v); }
    ptr[r + 1] = cols.length;
  }
  let norm = 0;
  for (let r = 0; r < n; r++) { let s = Math.abs(diag[r]); for (let k = ptr[r]; k < ptr[r + 1]; k++) s += Math.abs(vals[k]); norm = Math.max(norm, s); }
  return { n, diag, ptr, col: Int32Array.from(cols), val: Float64Array.from(vals), norm };
}
/** <psi| L- L+ |psi> by applying L+ into the sector M2 + 2. */
export function lPlusNorm2(B: Basis, psi: Float64Array, Bup: Basis): number {
  const norb = B.S2 + 1, S = B.S2 / 2, out = new Float64Array(Bup.states.length);
  for (let r = 0; r < B.states.length; r++) {
    const s = B.states[r]; if (!psi[r]) continue;
    for (let i = 0; i < norb - 1; i++) if (s & (1 << i) && !(s & (1 << (i + 1)))) {
      const m = i - S, c = Math.sqrt(S * (S + 1) - m * (m + 1));
      // c+_{i+1} c_i : no occupied orbitals strictly between i and i+1, so the sign is +1
      const u = (s & ~(1 << i)) | (1 << (i + 1)), idx = Bup.index.get(u);
      if (idx !== undefined) out[idx] += c * psi[r];
    }
  }
  let n2 = 0; for (const v of out) n2 += v * v; return n2;
}
export type Level = { E: number; L: number };
export type EDResult = { N: number; S2: number; dim: number; levels: Level[]; E0: number; gsL: number; psi0: Float64Array; basis: Basis; perParticle: number; perParticleCorrected: number; lanczos: boolean };
/** Background (uniform positive charge on the sphere) energy: electron-background plus background-background = -N^2 / (2R). */
export const backgroundEnergy = (N: number, S2: number) => -(N * N) / (2 * Math.sqrt(S2 / 2));
/** Lowest k levels in the Lz = 0 (or 1/2) sector with their total L, for N electrons in 2S flux quanta. */
export function diagonalise(N: number, S2: number, I: Interaction, k = 8): EDResult {
  const M2 = (N * S2) % 2, B = makeBasis(N, S2, M2), Bup = makeBasis(N, S2, M2 + 2);
  const Vm = pseudos(S2, I), H = buildH(B, Vm);
  const r = lowest(H, Math.min(k, B.states.length), true, 7, 900);
  const levels = r.values.map((E, c) => {
    const l2 = lPlusNorm2(B, r.vectors![c], Bup) + (M2 / 2) ** 2 + M2 / 2;
    return { E, L: Math.round((-1 + Math.sqrt(1 + 4 * Math.max(0, l2))) / 2 * 2) / 2 };
  });
  const E0 = levels[0].E;
  const Ecoul = I.kind === 'coulomb' ? E0 + backgroundEnergy(N, S2) : NaN;
  return { N, S2, dim: B.states.length, levels, E0, gsL: levels[0].L, psi0: r.vectors![0], basis: B, perParticle: Ecoul / N, perParticleCorrected: NaN, lanczos: !r.dense };
}
/** Density-corrected energy per particle: E' = sqrt(2 S nu / N) E (the sphere's density differs from the plane's at finite N). */
export const densityCorrect = (ePer: number, N: number, S2: number, nu: number) => Math.sqrt((S2 * nu) / N) * ePer;
/** Expectation value <psi| H |psi> of a state in the basis for an interaction (e.g. Coulomb energy of the Laughlin state). */
export function expectation(B: Basis, psi: Float64Array, I: Interaction): number {
  const H = buildH(B, pseudos(B.S2, I)); let e = 0;
  for (let r = 0; r < H.n; r++) { let s = H.diag[r] * psi[r]; for (let k = H.ptr[r]; k < H.ptr[r + 1]; k++) s += H.val[k] * psi[H.col[k]]; e += psi[r] * s; }
  return e;
}
/** Laughlin state 1/m as the exact zero-energy ground state of the model Hamiltonian V_1 (and V_3 for m = 5). */
export function laughlinED(N: number, m: 1 | 3 | 5) {
  const S2 = m * (N - 1), V: number[] = []; for (let j = 1; j < m; j += 2) V[j] = 1;
  const B = makeBasis(N, S2, (N * S2) % 2);
  if (m === 1) return { S2, B, psi: Float64Array.of(1), E: 0 };
  const r = lowest(buildH(B, pseudos(S2, { kind: 'pseudo', V })), 1, true, 3, 900);
  return { S2, B, psi: r.vectors![0], E: r.values[0] };
}
export const overlap = (a: Float64Array, b: Float64Array) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return Math.abs(s); };
/** Exact Coulomb energy per particle of the filled lowest Landau level (nu = 1, 2S = N - 1) with background:
 *  E = sum over odd m of (2L + 1) V_L, plus -N^2/(2R). */
export function filledShellPerParticle(N: number): number {
  const S2 = N - 1; let e = 0; for (let m = 1; m <= S2; m += 2) e += (2 * (S2 - m) + 1) * vSphere(S2, m);
  return (e + backgroundEnergy(N, S2)) / N;
}
/** Thermodynamic exchange energy of the filled lowest Landau level: -sqrt(pi/8). */
export const E_NU1 = -Math.sqrt(Math.PI / 8);

// ---------------------------------------------------------------- Laughlin Monte Carlo on the sphere
export function rng(seed: number) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
export type MC = { N: number; m: number; S2: number; R: number; x: Float64Array; y: Float64Array; z: Float64Array; step: number; acc: number; tries: number; rand: () => number;
  eSum: number; eSum2: number; eN: number; hist: Float64Array; histN: number; bins: number; blocks: number[]; blockSum: number; blockN: number };
export function mcInit(N: number, m: number, seed = 1, bins = 120): MC {
  const S2 = m * (N - 1), R = Math.sqrt(S2 / 2), rand = rng(seed), x = new Float64Array(N), y = new Float64Array(N), z = new Float64Array(N);
  for (let i = 0; i < N; i++) { const u = 2 * rand() - 1, ph = 2 * Math.PI * rand(), s = Math.sqrt(1 - u * u); x[i] = s * Math.cos(ph); y[i] = s * Math.sin(ph); z[i] = u; }
  return { N, m, S2, R, x, y, z, step: 0.5 / Math.sqrt(N), acc: 0, tries: 0, rand, eSum: 0, eSum2: 0, eN: 0, hist: new Float64Array(bins), histN: 0, bins, blocks: [], blockSum: 0, blockN: 0 };
}
/** log of (1 - n_i.n_j)/2 summed over j != i: |u_i v_j - u_j v_i|^2 = (1 - cos theta_ij)/2. */
function logPair(mc: MC, i: number, xi: number, yi: number, zi: number) {
  let s = 0; for (let j = 0; j < mc.N; j++) if (j !== i) s += Math.log(Math.max(1e-300, (1 - (xi * mc.x[j] + yi * mc.y[j] + zi * mc.z[j])) / 2)); return s;
}
/** One sweep: N single-particle Metropolis moves with weight |Psi|^2 = prod |u_i v_j - u_j v_i|^(2m). */
export function mcSweep(mc: MC) {
  const { N, m, rand } = mc;
  for (let t = 0; t < N; t++) {
    const i = Math.floor(rand() * N);
    // small random displacement in the tangent plane, then renormalise
    const gx = (rand() - 0.5) * 2 * mc.step, gy = (rand() - 0.5) * 2 * mc.step, gz = (rand() - 0.5) * 2 * mc.step;
    let nx = mc.x[i] + gx, ny = mc.y[i] + gy, nz = mc.z[i] + gz; const nn = Math.hypot(nx, ny, nz); nx /= nn; ny /= nn; nz /= nn;
    const d = m * (logPair(mc, i, nx, ny, nz) - logPair(mc, i, mc.x[i], mc.y[i], mc.z[i]));
    mc.tries++;
    if (d >= 0 || rand() < Math.exp(d)) { mc.x[i] = nx; mc.y[i] = ny; mc.z[i] = nz; mc.acc++; }
  }
}
/** Coulomb energy per particle (chord distance) with the uniform background, in e^2/(eps l). */
export function mcEnergy(mc: MC): number {
  let s = 0; const { N, R } = mc;
  for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) { const d = Math.hypot(mc.x[i] - mc.x[j], mc.y[i] - mc.y[j], mc.z[i] - mc.z[j]); s += 1 / (R * Math.max(d, 1e-12)); }
  return s / N - N / (2 * R);
}
export function mcMeasure(mc: MC, blockSize = 50) {
  const e = mcEnergy(mc); mc.eSum += e; mc.eSum2 += e * e; mc.eN++;
  mc.blockSum += e; mc.blockN++; if (mc.blockN >= blockSize) { mc.blocks.push(mc.blockSum / mc.blockN); mc.blockSum = 0; mc.blockN = 0; }
  const { N, R, bins } = mc, rmax = 2 * R;
  for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) { const d = R * Math.hypot(mc.x[i] - mc.x[j], mc.y[i] - mc.y[j], mc.z[i] - mc.z[j]); const b = Math.min(bins - 1, Math.floor((d / rmax) * bins)); mc.hist[b]++; }
  mc.histN++;
}
/** Run sweeps (thermalise first), adapting the step towards 50% acceptance during thermalisation. */
export function mcRun(mc: MC, sweeps: number, measure: boolean) {
  for (let s = 0; s < sweeps; s++) {
    mcSweep(mc);
    if (!measure && mc.tries > 200) { const a = mc.acc / mc.tries; mc.step *= a > 0.5 ? 1.1 : 0.9; mc.step = Math.min(1, Math.max(0.005, mc.step)); mc.acc = 0; mc.tries = 0; }
    if (measure) mcMeasure(mc);
  }
}
export function mcStats(mc: MC) {
  const mean = mc.eSum / Math.max(1, mc.eN), nb = mc.blocks.length;
  let err = NaN; if (nb >= 4) { const bm = mc.blocks.reduce((a, b) => a + b, 0) / nb; let v = 0; for (const b of mc.blocks) v += (b - bm) ** 2; err = Math.sqrt(v / (nb * (nb - 1))); }
  return { mean, err, samples: mc.eN, acceptance: mc.tries ? mc.acc / mc.tries : NaN };
}
/** Pair correlation g(r) against chord distance r (units of l), normalised by the uniform pair density on the sphere. */
export function mcG(mc: MC): { r: number[]; g: number[] } {
  const { N, R, bins } = mc, dr = (2 * R) / bins, pairs = (N * (N - 1)) / 2, r: number[] = [], g: number[] = [];
  for (let b = 0; b < bins; b++) {
    const r0 = b * dr, r1 = r0 + dr, p = (r1 * r1 - r0 * r0) / (4 * R * R); // uniform: P(r) dr = r dr / (2 R^2)
    r.push((r0 + r1) / 2); g.push(mc.histN ? mc.hist[b] / (mc.histN * pairs * p) : 0);
  }
  return { r, g };
}
/** Least-squares line y = a + b x; returns intercept a with its standard error (for 1/N extrapolation). */
export function linFit(x: number[], y: number[], w?: number[]) {
  const n = x.length, W = w ?? x.map(() => 1); let sw = 0, sx = 0, sy = 0, sxx = 0, sxy = 0;
  for (let i = 0; i < n; i++) { sw += W[i]; sx += W[i] * x[i]; sy += W[i] * y[i]; sxx += W[i] * x[i] * x[i]; sxy += W[i] * x[i] * y[i]; }
  const d = sw * sxx - sx * sx, b = (sw * sxy - sx * sy) / d, a = (sy - b * sx) / sw;
  return { a, b, aErr: w ? Math.sqrt(sxx / d) : NaN };
}
