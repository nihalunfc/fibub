// Kinetic Monte Carlo (rejection-free, residence-time or "BKL" algorithm: Bortz, Kalos and Lebowitz 1975, J. Comput. Phys. 17, 10)
// for crystal growth in the solid-on-solid (SOS) picture on a periodic square lattice: atoms are deposited at random sites at flux F
// (monolayers per second), and the top atom of a column hops to a neighbouring column with the Arrhenius rate
//   k = nu * exp(-(Ed + n Eb + [Es if it lands lower]) / kB T),
// n being the number of lateral nearest-neighbour bonds it has to break. No DOM: checked in Node.

/** Boltzmann constant in eV/K: exact SI value 1.380649e-23 J/K divided by the exact elementary charge 1.602176634e-19 C. */
export const KB_EV = 1.380649e-23 / 1.602176634e-19;

export type Params = { L: number; nu: number; Ed: number; Eb: number; Es: number; T: number; F: number; seed: number };

export function rng(seed: number) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return (s + 0.5) / 4294967296; }; }

/** Arrhenius rate nu exp(-E / kB T), per second, with E in eV and T in K. */
export const arrhenius = (nu: number, E: number, T: number) => nu * Math.exp(-E / (KB_EV * T));

export function validate(p: Params): string | null {
  if (!Number.isInteger(p.L) || p.L < 3 || p.L > 512) return 'The lattice side must be a whole number from 3 to 512.';
  if (!(p.T > 0) || p.T > 3000) return 'The temperature must be between 0 and 3000 K.';
  if (!(p.nu >= 0) || !Number.isFinite(p.nu)) return 'The attempt frequency must be 0 or more.';
  if (!(p.Ed >= 0) || !(p.Eb >= 0) || !(p.Es >= 0) || p.Ed > 5 || p.Eb > 5 || p.Es > 5) return 'The energies must be between 0 and 5 eV.';
  if (!(p.F >= 0) || !Number.isFinite(p.F)) return 'The flux must be 0 or more.';
  if (p.F > 0 && p.nu * Math.exp(-p.Ed / (KB_EV * p.T)) / Math.max(p.F, 1e-300) > 1e12) return 'Diffusion is more than 10^12 times faster than the deposition: that would take far too long to simulate. Lower the temperature or raise the flux.';
  return null;
}

const NCLS = 10; // n = 0..4 bonds, times (no step-edge barrier, step-edge barrier)

export class Kmc {
  p: Params; L: number; N: number; h: Int32Array; t = 0; deposited = 0; hops = 0;
  private nb: Int32Array; private rate: Float64Array; private lists: Int32Array[]; private count: Int32Array; private pos: Int32Array; private cls: Int8Array;
  private rand: () => number; private Rdep: number;
  constructor(p: Params, h0?: Int32Array) {
    const bad = validate(p); if (bad) throw new Error(bad);
    this.p = { ...p }; this.L = p.L; const L = p.L, N = L * L; this.N = N;
    this.h = h0 ? Int32Array.from(h0) : new Int32Array(N);
    this.nb = new Int32Array(4 * N);
    for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) { const i = y * L + x; this.nb[4 * i] = y * L + ((x + 1) % L); this.nb[4 * i + 1] = y * L + ((x + L - 1) % L); this.nb[4 * i + 2] = ((y + 1) % L) * L + x; this.nb[4 * i + 3] = ((y + L - 1) % L) * L + x; }
    this.rate = new Float64Array(NCLS); const kT = KB_EV * p.T;
    for (let n = 0; n <= 4; n++) { this.rate[n] = p.nu * Math.exp(-(p.Ed + n * p.Eb) / kT); this.rate[n + 5] = p.nu * Math.exp(-(p.Ed + n * p.Eb + p.Es) / kT); }
    this.lists = Array.from({ length: NCLS }, () => new Int32Array(4 * N)); this.count = new Int32Array(NCLS);
    this.pos = new Int32Array(4 * N); this.cls = new Int8Array(4 * N).fill(-1);
    this.rand = rng(p.seed); this.Rdep = p.F * N;
    for (let i = 0; i < N; i++) this.refresh(i);
  }
  private classOf(i: number, d: number): number {
    const hi = this.h[i]; if (hi < 1) return -1;
    const j = this.nb[4 * i + d]; let n = 0;
    for (let e = 0; e < 4; e++) if (this.h[this.nb[4 * i + e]] >= hi) n++;
    return n + (this.h[j] + 1 < hi ? 5 : 0);
  }
  private refresh(i: number) {
    for (let d = 0; d < 4; d++) {
      const m = 4 * i + d, c = this.classOf(i, d), old = this.cls[m]; if (c === old) continue;
      if (old >= 0) { const l = this.lists[old], k = this.pos[m], last = l[--this.count[old]]; l[k] = last; this.pos[last] = k; }
      if (c >= 0) { this.lists[c][this.count[c]] = m; this.pos[m] = this.count[c]++; }
      this.cls[m] = c;
    }
  }
  private touch(i: number) { this.refresh(i); for (let d = 0; d < 4; d++) this.refresh(this.nb[4 * i + d]); }
  /** Total rate of all events (per second). */
  totalRate() { let R = this.Rdep; for (let c = 0; c < NCLS; c++) R += this.count[c] * this.rate[c]; return R; }
  /** One event of the residence-time algorithm; returns false if nothing can happen. */
  event(): boolean {
    let R = this.Rdep; for (let c = 0; c < NCLS; c++) R += this.count[c] * this.rate[c];
    if (!(R > 0)) return false;
    this.t += -Math.log(this.rand()) / R;
    let u = this.rand() * R;
    if (u < this.Rdep) { const i = Math.floor(this.rand() * this.N); this.h[i]++; this.deposited++; this.touch(i); return true; }
    u -= this.Rdep;
    let c = -1, last = -1;
    for (let k = 0; k < NCLS; k++) { if (!this.count[k] || !(this.rate[k] > 0)) continue; last = k; const r = this.count[k] * this.rate[k]; if (u < r) { c = k; break; } u -= r; }
    if (c < 0) c = last; if (c < 0) return false;
    const m = this.lists[c][Math.min(this.count[c] - 1, Math.max(0, Math.floor(u / this.rate[c])))], i = m >> 2, j = this.nb[m];
    this.h[i]--; this.h[j]++; this.hops++; this.touch(i); this.touch(j); return true;
  }
  /** Run events until `n` are done, the deposited coverage reaches `thetaMax` (monolayers) or the clock reaches `tMax`. Returns the number done. */
  run(n: number, thetaMax = Infinity, tMax = Infinity): number {
    let k = 0; const cap = thetaMax * this.N;
    while (k < n && this.deposited < cap && this.t < tMax) { if (!this.event()) break; k++; }
    return k;
  }
  coverage() { return this.deposited / this.N; }
  /** Fraction of columns at least k atoms high, for k = 1..kmax. */
  layerFractions(kmax = 6): number[] { const out = new Array(kmax).fill(0); for (let i = 0; i < this.N; i++) { const v = Math.min(this.h[i], kmax); for (let k = 0; k < v; k++) out[k]++; } return out.map((x) => x / this.N); }
  /** RMS roughness of the height. */
  roughness() { let s = 0, s2 = 0; for (let i = 0; i < this.N; i++) { s += this.h[i]; s2 += this.h[i] * this.h[i]; } const m = s / this.N; return Math.sqrt(Math.max(0, s2 / this.N - m * m)); }
  /** Fraction of neighbouring column pairs with different heights (step edge length per site, per two bond directions). */
  stepDensity() { let c = 0; for (let i = 0; i < this.N; i++) { if (this.h[this.nb[4 * i]] !== this.h[i]) c++; if (this.h[this.nb[4 * i + 2]] !== this.h[i]) c++; } return c / (2 * this.N); }
  /** Islands of the first layer: 4-connected clusters of columns at least `minH` high (periodic). Returns sizes. */
  islands(minH = 1): number[] {
    const seen = new Uint8Array(this.N), sizes: number[] = [], stack: number[] = [];
    for (let s = 0; s < this.N; s++) {
      if (seen[s] || this.h[s] < minH) continue; let size = 0; stack.push(s); seen[s] = 1;
      while (stack.length) { const i = stack.pop()!; size++; for (let d = 0; d < 4; d++) { const j = this.nb[4 * i + d]; if (!seen[j] && this.h[j] >= minH) { seen[j] = 1; stack.push(j); } } }
      sizes.push(size);
    }
    return sizes;
  }
  /** Number of atoms with no lateral bond (monomers on the top of their column). */
  monomers() { let c = 0; for (let i = 0; i < this.N; i++) { const hi = this.h[i]; if (hi < 1) continue; let n = 0; for (let e = 0; e < 4; e++) if (this.h[this.nb[4 * i + e]] >= hi) n++; if (n === 0) c++; } return c; }
  /** Lateral bond count sum over neighbouring column pairs of min(h_a, h_b): the energy is -Eb times this (plus a constant). */
  bonds() { let b = 0; for (let i = 0; i < this.N; i++) { b += Math.min(this.h[i], this.h[this.nb[4 * i]]) + Math.min(this.h[i], this.h[this.nb[4 * i + 2]]); } return b; }
}

// ------------------------------------------------------------------ theory
/** Single-atom diffusion coefficient on the lattice: D = k a^2 with k the hop rate per direction (lattice constant a = 1). */
export const diffusion = (p: Pick<Params, 'nu' | 'Ed' | 'T'>) => arrhenius(p.nu, p.Ed, p.T);
/** Island density exponent of irreversible nucleation with critical nucleus size i (Venables 1984): N ~ (D/F)^(-i/(i+2)). */
export const venablesExponent = (i: number) => i / (i + 2);
/** Least-squares line through (x, y): slope, intercept and the standard error of the slope. */
export function linfit(x: number[], y: number[]): { slope: number; intercept: number; err: number } | null {
  const n = x.length; if (n < 3) return null;
  const mx = x.reduce((a, b) => a + b) / n, my = y.reduce((a, b) => a + b) / n; let sxx = 0, sxy = 0;
  for (let i = 0; i < n; i++) { sxx += (x[i] - mx) ** 2; sxy += (x[i] - mx) * (y[i] - my); }
  if (!(sxx > 0)) return null; const slope = sxy / sxx; let rss = 0; for (let i = 0; i < n; i++) rss += (y[i] - my - slope * (x[i] - mx)) ** 2;
  return { slope, intercept: my - slope * mx, err: Math.sqrt(rss / (n - 2) / sxx) };
}
/** Run one deposition to coverage `theta` and return island density, mean island size, monomers and roughness. */
export function islandDensityAt(p: Params, theta: number, maxEvents = 5e7) {
  const k = new Kmc(p); k.run(maxEvents, theta);
  const s = k.islands(); const dens = s.length / k.N;
  return { density: dens, count: s.length, meanSize: s.length ? s.reduce((a, b) => a + b) / s.length : 0, coverage: k.coverage(), t: k.t, hops: k.hops, roughness: k.roughness(), DoverF: diffusion(p) / p.F };
}
