// Molecular dynamics of Lennard-Jones particles in reduced units (epsilon = sigma = mass = k_B = 1 for species A).
// 2D or 3D, periodic boundaries, cell lists, velocity Verlet, NVE / NVT (Berendsen, Langevin, Nose-Hoover) / NPT (Berendsen),
// two species with Lorentz-Berthelot mixing. Plain TypeScript, no DOM.

export type Ensemble = 'nve' | 'berendsen' | 'langevin' | 'nose-hoover' | 'npt';
export type Config = {
  dim: 2 | 3; n: number; density: number; T: number; dt: number; rcut: number; ensemble: Ensemble;
  tau: number; gamma: number; tauP: number; P0: number; beta: number;
  init: 'lattice' | 'random'; seed: number;
  fracB: number; epsB: number; sigmaB: number; massB: number; chi: number; epsA?: number;
};
export const DEFAULTS: Config = { dim: 2, n: 400, density: 0.7, T: 1, dt: 0.005, rcut: 2.5, ensemble: 'nve', tau: 0.5, gamma: 1, tauP: 2, P0: 1, beta: 0.2, init: 'lattice', seed: 1, fracB: 0, epsB: 1, sigmaB: 1, massB: 1, chi: 1 };

export function rng(seed: number) {
  let s = seed >>> 0;
  const u = () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  let spare: number | null = null;
  const n = () => { if (spare !== null) { const v = spare; spare = null; return v; } let a = 0; while (a === 0) a = u(); const b = u(), r = Math.sqrt(-2 * Math.log(a)); spare = r * Math.sin(2 * Math.PI * b); return r * Math.cos(2 * Math.PI * b); };
  return { u, n };
}

/** One LJ pair: energy (shifted so it is 0 at the cutoff) and force over r (F/r), from r². */
export function ljPair(r2: number, eps: number, sigma: number, rc: number) {
  const s2 = (sigma * sigma) / r2, s6 = s2 * s2 * s2, sc6 = (sigma / rc) ** 6;
  return { u: r2 < rc * rc ? 4 * eps * (s6 * s6 - s6) - 4 * eps * (sc6 * sc6 - sc6) : 0, ff: r2 < rc * rc ? (24 * eps * (2 * s6 * s6 - s6)) / r2 : 0 };
}

/** Positions of a lattice with about n sites at the given number density: triangular (2D) or face-centred cubic (3D). Returns the box too. */
export function latticeSites(dim: 2 | 3, n: number, density: number): { pos: number[]; L: number[]; n: number } {
  const pos: number[] = [];
  if (dim === 2) {
    const a = Math.sqrt(2 / (Math.sqrt(3) * density)), h = (a * Math.sqrt(3)) / 2;
    const nx = Math.max(2, Math.round(Math.sqrt((n * Math.sqrt(3)) / 2))); let ny = Math.max(2, Math.round(n / nx)); if (ny % 2) ny += 1;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) pos.push((i + (j % 2) * 0.5) * a, j * h);
    return { pos, L: [nx * a, ny * h], n: nx * ny };
  }
  const nc = Math.max(2, Math.round(Math.cbrt(n / 4))), a = Math.cbrt(4 / density);
  const b = [[0, 0, 0], [0.5, 0.5, 0], [0.5, 0, 0.5], [0, 0.5, 0.5]];
  for (let i = 0; i < nc; i++) for (let j = 0; j < nc; j++) for (let k = 0; k < nc; k++) for (const o of b) pos.push((i + o[0]) * a, (j + o[1]) * a, (k + o[2]) * a);
  return { pos, L: [nc * a, nc * a, nc * a], n: 4 * nc ** 3 };
}

export class MD {
  cfg: Config; dim: number; n: number; L: number[]; x: Float64Array; v: Float64Array; f: Float64Array; u: Float64Array; sp: Uint8Array; im: Float64Array;
  e4 = new Float64Array(4); s2 = new Float64Array(4); rc2 = new Float64Array(4); shift = new Float64Array(4); rcMax = 0;
  pe = 0; vir = 0; time = 0; xi = 0; vxi = 0; Q = 1; steps = 0; dof: number; T0: number;
  rand: { u: () => number; n: () => number };
  // cell list scratch
  private head = new Int32Array(0); private next = new Int32Array(0);
  // statistics
  series = { t: [] as number[], ke: [] as number[], pe: [] as number[], e: [] as number[], T: [] as number[], P: [] as number[], H: [] as number[] };
  rdfBins = 0; rdfDr = 0.03; rdfMax = 0; rdfFrames = 0; rdfH = [new Float64Array(0), new Float64Array(0), new Float64Array(0)]; rdfV: number[] = [];
  frames: Float64Array[] = []; frameDt = 0; frameEvery = 1; private sampleCount = 0;
  stat = { n: 0, k: 0, k2: 0, e: 0, e2: 0, t: 0, p: 0 };

  constructor(cfg: Config, state?: { x: number[]; L: number[]; sp?: number[] }) {
    this.cfg = { ...cfg }; this.dim = cfg.dim; this.rand = rng(cfg.seed); this.T0 = cfg.T;
    const d = cfg.dim;
    let pos: number[], L: number[], n: number;
    if (state) { pos = state.x; L = state.L.slice(0, d); n = pos.length / d; }
    else if (cfg.init === 'lattice') { const s = latticeSites(d, cfg.n, cfg.density); pos = s.pos; L = s.L; n = s.n; }
    else {
      const side = Math.cbrt(1), V = cfg.n / cfg.density; void side;
      const Ls = d === 2 ? Math.sqrt(V) : Math.cbrt(V), m = Math.ceil(Math.pow(cfg.n, 1 / d));
      const sites: number[][] = [];
      for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) for (let k = 0; k < (d === 3 ? m : 1); k++) sites.push(d === 3 ? [i, j, k] : [i, j]);
      for (let i = sites.length - 1; i > 0; i--) { const j = Math.floor(this.rand.u() * (i + 1)); [sites[i], sites[j]] = [sites[j], sites[i]]; }
      pos = []; n = cfg.n; L = Array(d).fill(Ls);
      for (let i = 0; i < n; i++) for (let k = 0; k < d; k++) pos.push((sites[i][k] + 0.5) * (Ls / m) + (this.rand.u() - 0.5) * 0.1 * (Ls / m));
    }
    this.n = n; this.L = L; this.x = Float64Array.from(pos); this.u = Float64Array.from(pos);
    this.v = new Float64Array(n * d); this.f = new Float64Array(n * d); this.sp = new Uint8Array(n); this.im = new Float64Array(n).fill(1);
    if (state?.sp) this.sp.set(state.sp);
    else { const nb = Math.round(cfg.fracB * n), idx = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(this.rand.u() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; } for (let i = 0; i < nb; i++) this.sp[idx[i]] = 1; }
    this.setSpecies(cfg);
    this.dof = d * (n - 1);
    this.Q = Math.max(this.dof, 1) * cfg.T * cfg.tau * cfg.tau;
    this.randomiseVelocities(cfg.T);
    this.forces();
    this.setRdf();
  }
  setSpecies(c: Config) {
    const eA = c.epsA ?? 1, sA = 1, eB = c.epsB, sB = c.sigmaB, eAB = c.chi * Math.sqrt(eA * eB), sAB = (sA + sB) / 2;
    const E = [eA, eAB, eAB, eB], S = [sA, sAB, sAB, sB];
    for (let k = 0; k < 4; k++) { this.e4[k] = 4 * E[k]; this.s2[k] = S[k] * S[k]; const rc = c.rcut * S[k]; this.rc2[k] = rc * rc; const sc6 = (S[k] / rc) ** 6; this.shift[k] = 4 * E[k] * (sc6 * sc6 - sc6); }
    this.rcMax = c.rcut * Math.max(sA, sB);
    for (let i = 0; i < this.n; i++) this.im[i] = this.sp[i] ? 1 / c.massB : 1;
  }
  get V() { return this.L.reduce((a, b) => a * b, 1); }
  get N() { return this.n; }
  randomiseVelocities(T: number) {
    const { n, dim: d, v } = this;
    for (let i = 0; i < n; i++) { const s = Math.sqrt(T * this.im[i]); for (let k = 0; k < d; k++) v[i * d + k] = s * this.rand.n(); }
    this.zeroMomentum(); this.scaleTo(T);
  }
  zeroMomentum() {
    const { n, dim: d, v } = this; const p = Array(d).fill(0); let m = 0;
    for (let i = 0; i < n; i++) { const mi = 1 / this.im[i]; m += mi; for (let k = 0; k < d; k++) p[k] += mi * v[i * d + k]; }
    for (let i = 0; i < n; i++) for (let k = 0; k < d; k++) v[i * d + k] -= p[k] / m;
  }
  kinetic() { let s = 0; const { n, dim: d, v } = this; for (let i = 0; i < n; i++) { let q = 0; for (let k = 0; k < d; k++) q += v[i * d + k] ** 2; s += q / this.im[i]; } return 0.5 * s; }
  temperature() { return (2 * this.kinetic()) / this.dof; }
  scaleTo(T: number) { const t = this.temperature(); if (t > 0) { const s = Math.sqrt(T / t); for (let i = 0; i < this.v.length; i++) this.v[i] *= s; } }
  pressure() { return (2 * this.kinetic() + this.vir) / (this.dim * this.V); }

  /** Forces, potential energy and virial with a cell list (or all pairs when the box is small). */
  forces() {
    const { n, dim: d, x, f, L, sp } = this;
    f.fill(0); let pe = 0, vir = 0;
    const rc = this.rcMax, nc = L.map((l) => Math.floor(l / rc));
    const useCells = nc.every((c) => c >= 3) && n > 40;
    const pair = (i: number, j: number) => {
      let r2 = 0; const dr0 = this._dr;
      for (let k = 0; k < d; k++) { let q = x[i * d + k] - x[j * d + k]; q -= L[k] * Math.round(q / L[k]); dr0[k] = q; r2 += q * q; }
      const ab = sp[i] * 2 + sp[j];
      if (r2 >= this.rc2[ab] || r2 === 0) return;
      const s2 = this.s2[ab] / r2, s6 = s2 * s2 * s2, ff = (this.e4[ab] * 6 * (2 * s6 * s6 - s6)) / r2;
      for (let k = 0; k < d; k++) { const g = ff * dr0[k]; f[i * d + k] += g; f[j * d + k] -= g; }
      pe += this.e4[ab] * (s6 * s6 - s6) - this.shift[ab]; vir += ff * r2;
    };
    if (!useCells) { for (let i = 0; i < n - 1; i++) for (let j = i + 1; j < n; j++) pair(i, j); }
    else {
      const ncell = nc.reduce((a, b) => a * b, 1);
      if (this.head.length !== ncell) this.head = new Int32Array(ncell);
      if (this.next.length !== n) this.next = new Int32Array(n);
      this.head.fill(-1);
      const cidx = new Int32Array(n * d);
      for (let i = 0; i < n; i++) {
        let c = 0, mult = 1;
        for (let k = 0; k < d; k++) { let q = Math.floor((x[i * d + k] / L[k]) * nc[k]); q = ((q % nc[k]) + nc[k]) % nc[k]; cidx[i * d + k] = q; c += q * mult; mult *= nc[k]; }
        this.next[i] = this.head[c]; this.head[c] = i;
      }
      for (let i = 0; i < n; i++) {
        const cx = cidx[i * d], cy = cidx[i * d + 1], cz = d === 3 ? cidx[i * d + 2] : 0;
        for (let dz = d === 3 ? -1 : 0; dz <= (d === 3 ? 1 : 0); dz++) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const ax = (cx + dx + nc[0]) % nc[0], ay = (cy + dy + nc[1]) % nc[1], az = d === 3 ? (cz + dz + nc[2]) % nc[2] : 0;
          let j = this.head[ax + nc[0] * (ay + nc[1] * az)];
          while (j >= 0) { if (j > i) pair(i, j); j = this.next[j]; }
        }
      }
    }
    this.pe = pe; this.vir = vir;
  }
  private _dr = new Float64Array(3);

  private wrap() {
    const { n, dim: d, x, L } = this;
    for (let i = 0; i < n; i++) for (let k = 0; k < d; k++) { const j = i * d + k; if (x[j] >= L[k] || x[j] < 0) x[j] -= L[k] * Math.floor(x[j] / L[k]); }
  }
  private kick(h: number) { const { n, dim: d, v, f, im } = this; for (let i = 0; i < n; i++) { const a = h * im[i]; for (let k = 0; k < d; k++) v[i * d + k] += a * f[i * d + k]; } }
  private drift(h: number) { const { n, dim: d, v, x, u } = this; for (let i = 0; i < n; i++) for (let k = 0; k < d; k++) { const j = i * d + k, dx = h * v[j]; x[j] += dx; u[j] += dx; } }
  private nhHalf(h: number) {
    // half step of the Nose-Hoover thermostat of length h (Martyna et al. 1992 symmetric splitting)
    const T0 = this.T0, G = (2 * this.kinetic() - this.dof * T0) / this.Q;
    this.vxi += (G * h) / 2;
    const s = Math.exp(-this.vxi * h); for (let i = 0; i < this.v.length; i++) this.v[i] *= s;
    this.xi += this.vxi * h;
    const G2 = (2 * this.kinetic() - this.dof * T0) / this.Q; this.vxi += (G2 * h) / 2;
  }
  /** The Nose-Hoover conserved quantity (should stay constant): KE + PE + Q vxi²/2 + dof T0 xi. */
  conserved() { return this.kinetic() + this.pe + 0.5 * this.Q * this.vxi ** 2 + this.dof * this.T0 * this.xi; }

  step() {
    const c = this.cfg, dt = c.dt, e = c.ensemble;
    if (e === 'langevin') {
      this.kick(dt / 2); this.drift(dt / 2);
      const a = Math.exp(-c.gamma * dt), b = Math.sqrt(1 - a * a), { n, dim: d, v, im } = this;
      for (let i = 0; i < n; i++) { const s = b * Math.sqrt(this.T0 * im[i]); for (let k = 0; k < d; k++) v[i * d + k] = a * v[i * d + k] + s * this.rand.n(); }
      this.drift(dt / 2); this.wrap(); this.forces(); this.kick(dt / 2);
    } else if (e === 'nose-hoover') {
      this.nhHalf(dt / 2); this.kick(dt / 2); this.drift(dt); this.wrap(); this.forces(); this.kick(dt / 2); this.nhHalf(dt / 2);
    } else {
      this.kick(dt / 2); this.drift(dt); this.wrap(); this.forces(); this.kick(dt / 2);
      if (e === 'berendsen' || e === 'npt') {
        const T = this.temperature(), lam = Math.sqrt(Math.max(0.5, Math.min(1.5, 1 + (dt / c.tau) * (this.T0 / Math.max(T, 1e-12) - 1))));
        for (let i = 0; i < this.v.length; i++) this.v[i] *= lam;
      }
      if (e === 'npt') {
        const P = this.pressure(), mu = Math.pow(Math.max(0.9, Math.min(1.1, 1 - (c.beta * dt / c.tauP) * (c.P0 - P))), 1 / this.dim);
        const Lmin = 2.05 * this.rcMax; let m = mu; if (this.L.some((l) => l * m < Lmin)) m = Math.max(m, Math.max(...this.L.map((l) => Lmin / l)));
        if (m !== 1) { for (let i = 0; i < this.x.length; i++) { this.x[i] *= m; this.u[i] *= m; } this.L = this.L.map((l) => l * m); this.forces(); }
      }
    }
    this.steps++; this.time += dt;
  }
  /** Change the target temperature (and the thermostat mass) while running. */
  setTemperature(T: number) { this.T0 = T; this.cfg.T = T; this.Q = Math.max(this.dof, 1) * T * this.cfg.tau ** 2; }

  // ---------- sampling ----------
  setRdf() {
    this.rdfMax = Math.min(Math.min(...this.L) / 2, 4); this.rdfBins = Math.max(10, Math.floor(this.rdfMax / this.rdfDr));
    this.rdfH = [0, 1, 2].map(() => new Float64Array(this.rdfBins)); this.rdfFrames = 0; this.rdfV = [];
  }
  accumulateRdf() {
    const { n, dim: d, x, L, sp } = this, nb = this.rdfBins, dr = this.rdfDr, rmax = nb * dr;
    for (let i = 0; i < n - 1; i++) for (let j = i + 1; j < n; j++) {
      let r2 = 0;
      for (let k = 0; k < d; k++) { let q = x[i * d + k] - x[j * d + k]; q -= L[k] * Math.round(q / L[k]); r2 += q * q; }
      if (r2 >= rmax * rmax) continue;
      const b = Math.floor(Math.sqrt(r2) / dr), t = sp[i] + sp[j]; // 0 AA, 1 AB, 2 BB
      this.rdfH[t][b]++;
    }
    this.rdfFrames++; this.rdfV.push(this.V);
  }
  /** g(r): total, and for a mixture the A-A, A-B and B-B parts. */
  rdf() {
    const { n, dim: d, sp } = this, nb = this.rdfBins, dr = this.rdfDr, F = Math.max(1, this.rdfFrames);
    const nB = sp.reduce((a, b) => a + b, 0), nA = n - nB, Vm = this.rdfV.length ? this.rdfV.reduce((a, b) => a + b, 0) / this.rdfV.length : this.V;
    const shell = (b: number) => (d === 2 ? Math.PI * (((b + 1) * dr) ** 2 - (b * dr) ** 2) : (4 / 3) * Math.PI * (((b + 1) * dr) ** 3 - (b * dr) ** 3));
    const r = Array.from({ length: nb }, (_, b) => (b + 0.5) * dr);
    const mk = (counts: (b: number) => number, pairs: number) => Array.from({ length: nb }, (_, b) => (pairs > 0 ? (counts(b) * Vm) / (F * pairs * shell(b)) : 0));
    const all = mk((b) => this.rdfH[0][b] + this.rdfH[1][b] + this.rdfH[2][b], (n * (n - 1)) / 2);
    return { r, g: all, gAA: mk((b) => this.rdfH[0][b], (nA * (nA - 1)) / 2), gAB: mk((b) => this.rdfH[1][b], nA * nB), gBB: mk((b) => this.rdfH[2][b], (nB * (nB - 1)) / 2), mixed: nA > 0 && nB > 0 };
  }
  /** Record energies, T and P; accumulate statistics for the heat capacity and (optionally) g(r) and trajectory frames. */
  sample(withRdf = false) {
    const ke = this.kinetic(), T = (2 * ke) / this.dof, P = this.pressure(), e = ke + this.pe;
    const s = this.series; s.t.push(this.time); s.ke.push(ke); s.pe.push(this.pe); s.e.push(e); s.T.push(T); s.P.push(P); s.H.push(this.cfg.ensemble === 'nose-hoover' ? this.conserved() : e);
    const st = this.stat; st.n++; st.k += ke; st.k2 += ke * ke; st.e += e; st.e2 += e * e; st.t += T; st.p += P;
    if (withRdf) this.accumulateRdf();
    this.sampleCount++;
    if (this.sampleCount % this.frameEvery === 0) { this.frames.push(Float64Array.from(this.u)); this.frameDt = this.frameEvery * 0; if (this.frames.length > 400) { this.frames = this.frames.filter((_, i) => i % 2 === 0); this.frameEvery *= 2; } }
  }
  resetStats() { this.series = { t: [], ke: [], pe: [], e: [], T: [], P: [], H: [] }; this.stat = { n: 0, k: 0, k2: 0, e: 0, e2: 0, t: 0, p: 0 }; this.frames = []; this.frameEvery = 1; this.sampleCount = 0; this.setRdf(); }
  /** Heat capacity per particle (units of k_B) from fluctuations: NVE uses the kinetic energy (Lebowitz, Percus and Verlet 1967), canonical runs the total energy. */
  heatCapacity(): number {
    const s = this.series, n0 = s.t.length, i0 = Math.floor(n0 / 2), n = n0 - i0; // second half of the run, so the start-up drift is left out
    if (n < 20) return NaN;
    const mean = (a: number[]) => { let m = 0; for (let i = i0; i < n0; i++) m += a[i]; return m / n; };
    const vari = (a: number[], m: number) => { let v = 0; for (let i = i0; i < n0; i++) v += (a[i] - m) ** 2; return v / n; };
    if (this.cfg.ensemble === 'nve') { const mk = mean(s.ke), inv = 2 / this.dof - vari(s.ke, mk) / (mk * mk); return inv > 0 ? 1 / inv / this.n : Infinity; }
    const T = mean(s.T);
    return vari(s.e, mean(s.e)) / (T * T) / this.n;
  }
  /** Mean squared displacement against lag time from stored unwrapped frames, averaged over time origins. */
  msd(frameTime: number): { t: number[]; msd: number[] } {
    const F = this.frames.length; if (F < 3) return { t: [], msd: [] };
    const { n, dim: d } = this, maxLag = Math.floor(F / 2), originStride = Math.max(1, Math.floor((F - maxLag) / 30)), t: number[] = [], m: number[] = [];
    for (let lag = 1; lag <= maxLag; lag++) {
      let s = 0, c = 0;
      for (let o = 0; o + lag < F; o += originStride) { const a = this.frames[o], b = this.frames[o + lag]; let q = 0; for (let i = 0; i < n * d; i++) q += (b[i] - a[i]) ** 2; s += q / n; c++; }
      t.push(lag * frameTime); m.push(s / c);
    }
    return { t, msd: m };
  }
}

/** Diffusion coefficient D = slope / (2 d) of MSD against time, from a straight-line fit through the last `fraction` of the points. */
export function diffusion(t: number[], msd: number[], dim: number, fraction = 0.5): { D: number; slope: number } {
  const i0 = Math.floor(t.length * (1 - fraction)), n = t.length - i0; if (n < 3) return { D: NaN, slope: NaN };
  let sx = 0, sy = 0, sxx = 0, sxy = 0;
  for (let i = i0; i < t.length; i++) { sx += t[i]; sy += msd[i]; sxx += t[i] * t[i]; sxy += t[i] * msd[i]; }
  const slope = (n * sxy - sx * sy) / (n * sxx - sx * sx);
  return { D: slope / (2 * dim), slope };
}
/** Histogram of one velocity component (all components pooled) with the Maxwell-Boltzmann curve for temperature T. */
export function velocityHistogram(v: Float64Array, im: Float64Array, dim: number, T: number, nb = 41) {
  const vmax = 4 * Math.sqrt(Math.max(T, 1e-9)), h = new Float64Array(nb), w = (2 * vmax) / nb; let c = 0;
  for (let i = 0; i < im.length; i++) if (im[i] === 1) for (let k = 0; k < dim; k++) { const q = v[i * dim + k], b = Math.floor((q + vmax) / w); if (b >= 0 && b < nb) h[b]++; c++; }
  const x = Array.from({ length: nb }, (_, b) => -vmax + (b + 0.5) * w);
  return { x, density: Array.from(h, (a) => a / (c * w)), mb: x.map((q) => Math.exp(-(q * q) / (2 * T)) / Math.sqrt(2 * Math.PI * T)) };
}

// ---------- XYZ ----------
/** Extended XYZ text for one frame (species A and B; 2D runs get z = 0). */
export function toXyz(sys: { dim: number; n: number; L: number[]; sp: Uint8Array }, pos: ArrayLike<number>, comment = ''): string {
  const d = sys.dim, L = [sys.L[0], sys.L[1], d === 3 ? sys.L[2] : 1];
  const lines = [String(sys.n), `Lattice="${L[0]} 0 0 0 ${L[1]} 0 0 0 ${L[2]}" Properties=species:S:1:pos:R:3 ${comment}`.trim()];
  for (let i = 0; i < sys.n; i++) lines.push(`${sys.sp[i] ? 'B' : 'A'} ${(+pos[i * d].toFixed(6))} ${+pos[i * d + 1].toFixed(6)} ${d === 3 ? +pos[i * d + 2].toFixed(6) : 0}`);
  return lines.join('\n') + '\n';
}
/** Read the first frame of an XYZ file. The box comes from Lattice="..." or three numbers on the comment line; else it is guessed from the extent. */
export function parseXyz(text: string): { x: number[]; sp: number[]; L: number[]; dim: 2 | 3 } | string {
  const lines = text.split(/\r?\n/); const n = parseInt(lines[0], 10);
  if (!(n > 1) || lines.length < n + 2) return 'This does not look like an XYZ file: the first line should be the number of atoms.';
  const comment = lines[1]; let L: number[] | null = null;
  const lat = comment.match(/Lattice="([^"]+)"/i);
  if (lat) { const a = lat[1].trim().split(/\s+/).map(Number); if (a.length === 9) L = [a[0], a[4], a[8]]; }
  else { const a = comment.trim().split(/\s+/).map(Number).filter(Number.isFinite); if (a.length >= 3) L = a.slice(0, 3); }
  const pos: number[][] = [], names: string[] = [];
  for (let i = 0; i < n; i++) { const p = lines[2 + i].trim().split(/\s+/); const c = [+p[1], +p[2], +p[3]]; if (p.length < 4 || c.some((q) => !Number.isFinite(q))) return `Line ${i + 3}: expected "name x y z".`; names.push(p[0]); pos.push(c); }
  const dim: 2 | 3 = pos.every((p) => Math.abs(p[2] - pos[0][2]) < 1e-9) ? 2 : 3;
  const uniq = [...new Set(names)]; if (uniq.length > 2) return 'More than two atom types: this tool handles two species (A and B).';
  if (!L) { L = [0, 1, 2].map((k) => Math.max(...pos.map((p) => p[k])) - Math.min(...pos.map((p) => p[k])) + 1); }
  const lo = [0, 1, 2].map((k) => Math.min(...pos.map((p) => p[k]))), inside = pos.every((p) => [0, 1, 2].every((k) => p[k] >= -1e-6 && p[k] <= L![k] + 1e-6));
  const x: number[] = []; for (const p of pos) for (let k = 0; k < dim; k++) x.push(inside ? ((p[k] % L[k]) + L[k]) % L[k] : p[k] - lo[k]);
  return { x, sp: names.map((s) => (s === uniq[0] ? 0 : 1)), L: L.slice(0, dim), dim };
}

// ---------- presets ----------
export const PRESETS: Record<string, { name: string; note: string; cfg: Partial<Config>; tTarget?: number }> = {
  gas: { name: 'LJ gas', note: 'Dilute and hot: particles mostly fly freely, g(r) is nearly flat, and the pressure is close to ρT.', cfg: { dim: 2, n: 300, density: 0.05, T: 2, ensemble: 'langevin', gamma: 1, init: 'random' } },
  liquid: { name: 'Liquid near the triple point', note: 'Dense and disordered: g(r) shows a first-neighbour peak near 1.1σ and decaying shells; particles still diffuse.', cfg: { dim: 2, n: 400, density: 0.7, T: 0.6, ensemble: 'nose-hoover', tau: 0.5, init: 'lattice' } },
  melting: { name: 'Crystal melting on heating', note: 'Starts as a triangular crystal at low T. Raise the temperature slider and watch g(r) lose its sharp peaks and the MSD start to grow.', cfg: { dim: 2, n: 400, density: 0.95, T: 0.1, ensemble: 'langevin', gamma: 2, init: 'lattice' } },
  mixture: { name: 'Phase separation of a mixture', note: 'A and B repel each other more than they like themselves (cross attraction 0.5). Cooled, they separate into patches.', cfg: { dim: 2, n: 400, density: 0.8, T: 0.5, ensemble: 'langevin', gamma: 1, init: 'random', fracB: 0.5, epsB: 1, sigmaB: 1, chi: 0.5 } },
  liquid3d: { name: '3D liquid (argon-like)', note: 'The classic 3D LJ liquid: density 0.8, T = 1.0 (about 120 K for argon). 256 particles.', cfg: { dim: 3, n: 256, density: 0.8, T: 1.0, ensemble: 'nose-hoover', tau: 0.5, init: 'lattice' } },
};
