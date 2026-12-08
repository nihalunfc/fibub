// Quantum Monte Carlo basics: variational (VMC) and diffusion (DMC) Monte Carlo for small atoms, molecules and traps, in atomic units.
// Trial wave functions are explicit (orbital part times a two-body Jastrow factor) so that gradients and Laplacians are analytic.
// Pure TypeScript, no DOM.
import { blocking } from './path-integral-mc.ts';
export { blocking };

export type SysId = 'h' | 'he' | 'h2' | 'hooke' | 'sho1';
export type Setup = { sys: SysId; a: number; b: number; jas: boolean; R: number; omega: number };
export type SysInfo = { id: SysId; name: string; N: number; d: number; exact: number | null; exactNote: string; hf: number | null; paramA: string; paramB: string | null; hasR: boolean; hasOmega: boolean; aDefault: number; bDefault: number };

export const SYSTEMS: SysInfo[] = [
  { id: 'h', name: 'Hydrogen atom', N: 1, d: 3, exact: -0.5, exactNote: 'exact: −1/2 hartree', hf: -0.5, paramA: 'orbital exponent a in exp(−a r)', paramB: null, hasR: false, hasOmega: false, aDefault: 0.8, bDefault: 0 },
  { id: 'he', name: 'Helium atom', N: 2, d: 3, exact: -2.903724377, exactNote: 'exact non-relativistic energy −2.9037244 hartree (Schwartz 2006)', hf: -2.861679996, paramA: 'orbital exponent a in exp(−a r) for each electron', paramB: 'Jastrow b in r12/(2(1 + b r12))', hasR: false, hasOmega: false, aDefault: 1.8, bDefault: 0.35 },
  { id: 'h2', name: 'Hydrogen molecule H₂', N: 2, d: 3, exact: -1.17447571, exactNote: 'exact (Born-Oppenheimer) energy at R = 1.4 bohr: −1.1744757 hartree (Sims and Hagstrom 2006)', hf: null, paramA: 'orbital exponent a in exp(−a r_A) + exp(−a r_B)', paramB: 'Jastrow b in r12/(2(1 + b r12))', hasR: true, hasOmega: false, aDefault: 1.2, bDefault: 0.5 },
  { id: 'hooke', name: "Hooke's atom (2 electrons in a harmonic trap)", N: 2, d: 3, exact: 2, exactNote: 'exact for ω = 1/2: energy 2 hartree (Taut 1993)', hf: null, paramA: 'orbital width c in exp(−c r²/2)', paramB: 'Jastrow b in r12/(2(1 + b r12))', hasR: false, hasOmega: true, aDefault: 0.5, bDefault: 0.5 },
  { id: 'sho1', name: 'Harmonic oscillator, 1D', N: 1, d: 1, exact: 0.5, exactNote: 'exact: ħω/2 = ω/2', hf: 0.5, paramA: 'Gaussian width a in exp(−a x²)', paramB: null, hasR: false, hasOmega: true, aDefault: 0.4, bDefault: 0 },
];
export const sysInfo = (id: SysId) => SYSTEMS.find((s) => s.id === id)!;
/** Exact (or best reference) energy for a setup, or null. Depends on R for H2 and omega for the trap. */
export function exactEnergy(s: Setup): { E: number; note: string } | null {
  const i = sysInfo(s.sys);
  if (s.sys === 'hooke') { if (Math.abs(s.omega - 0.5) < 1e-9) return { E: 2, note: i.exactNote }; if (Math.abs(s.omega - 1) < 1e-9) return null; return null; }
  if (s.sys === 'sho1') return { E: 0.5 * s.omega, note: i.exactNote };
  if (s.sys === 'h2') { if (Math.abs(s.R - 1.4) < 1e-9) return { E: i.exact!, note: i.exactNote }; return null; }
  return i.exact === null ? null : { E: i.exact, note: i.exactNote };
}

export type Eval = { lnpsi: number; lap: number; V: number; g: Float64Array };
const norm3 = (x: number, y: number, z: number) => Math.sqrt(x * x + y * y + z * z);
/** ln|psi|, the gradient of ln|psi| (length N*d), the summed Laplacian of ln|psi|, and the potential energy at R. */
export function evalSys(s: Setup, R: Float64Array, out?: Eval): Eval {
  const o = out ?? { lnpsi: 0, lap: 0, V: 0, g: new Float64Array(R.length) }, g = o.g; g.fill(0);
  const { a, b } = s;
  if (s.sys === 'sho1') { const x = R[0]; o.lnpsi = -a * x * x; g[0] = -2 * a * x; o.lap = -2 * a; o.V = 0.5 * s.omega * s.omega * x * x; return o; }
  if (s.sys === 'h') { const r = Math.max(1e-12, norm3(R[0], R[1], R[2])); o.lnpsi = -a * r; for (let k = 0; k < 3; k++) g[k] = (-a * R[k]) / r; o.lap = (-2 * a) / r; o.V = -1 / r; return o; }
  let lnp = 0, lap = 0, V = 0;
  if (s.sys === 'he') {
    const Z = 2;
    for (let e = 0; e < 2; e++) { const x = R[3 * e], y = R[3 * e + 1], z = R[3 * e + 2], r = Math.max(1e-12, norm3(x, y, z)); lnp -= a * r; g[3 * e] = (-a * x) / r; g[3 * e + 1] = (-a * y) / r; g[3 * e + 2] = (-a * z) / r; lap -= (2 * a) / r; V -= Z / r; }
  } else if (s.sys === 'hooke') {
    for (let e = 0; e < 2; e++) { let r2 = 0; for (let k = 0; k < 3; k++) { const x = R[3 * e + k]; r2 += x * x; g[3 * e + k] = -a * x; } lnp -= 0.5 * a * r2; lap -= 3 * a; V += 0.5 * s.omega * s.omega * r2; }
  } else if (s.sys === 'h2') {
    const h = s.R / 2;
    for (let e = 0; e < 2; e++) {
      const x = R[3 * e], y = R[3 * e + 1], z = R[3 * e + 2], rA = Math.max(1e-12, norm3(x, y, z - h)), rB = Math.max(1e-12, norm3(x, y, z + h)), eA = Math.exp(-a * rA), eB = Math.exp(-a * rB), phi = eA + eB;
      const gx = (-a * (eA * x) / rA - a * (eB * x) / rB) / phi, gy = (-a * (eA * y) / rA - a * (eB * y) / rB) / phi, gz = (-a * (eA * (z - h)) / rA - a * (eB * (z + h)) / rB) / phi;
      const lphi = (eA * (a * a - (2 * a) / rA) + eB * (a * a - (2 * a) / rB)) / phi;
      lnp += Math.log(phi); g[3 * e] = gx; g[3 * e + 1] = gy; g[3 * e + 2] = gz; lap += lphi - (gx * gx + gy * gy + gz * gz); V -= 1 / rA + 1 / rB;
    }
    V += 1 / s.R;
  }
  const dx = R[0] - R[3], dy = R[1] - R[4], dz = R[2] - R[5], r12 = Math.max(1e-12, norm3(dx, dy, dz));
  V += 1 / r12;
  if (s.jas) {
    const den = 1 + b * r12, u = r12 / (2 * den), up = 1 / (2 * den * den), upp = -b / (den * den * den);
    lnp += u; const f = up / r12; g[0] += f * dx; g[1] += f * dy; g[2] += f * dz; g[3] -= f * dx; g[4] -= f * dy; g[5] -= f * dz; lap += 2 * (upp + (2 * up) / r12);
  }
  o.lnpsi = lnp; o.lap = lap; o.V = V; return o;
}
/** Local energy -1/2 (lap ln psi + |grad ln psi|^2) + V. */
export function localEnergy(e: Eval): number { let g2 = 0; for (let i = 0; i < e.g.length; i++) g2 += e.g[i] * e.g[i]; return -0.5 * (e.lap + g2) + e.V; }
export const dimOf = (s: Setup) => { const i = sysInfo(s.sys); return i.N * i.d; };

// ---------------------------------------------------------------- random numbers
export class Rng {
  private s: number; private spare: number | null = null;
  constructor(seed: number) { this.s = (seed >>> 0) || 1; }
  next(): number { let t = (this.s += 0x6d2b79f5); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  gauss(): number { if (this.spare !== null) { const v = this.spare; this.spare = null; return v; } let u = 0; while (u < 1e-300) u = this.next(); const v = this.next(), r = Math.sqrt(-2 * Math.log(u)); this.spare = r * Math.sin(2 * Math.PI * v); return r * Math.cos(2 * Math.PI * v); }
}
/** A starting configuration of the electrons near the nuclei (or the trap centre). */
export function startConfig(s: Setup, rng: Rng): Float64Array {
  const n = dimOf(s), R = new Float64Array(n), w = s.sys === 'hooke' ? 1 : 1.2;
  for (let i = 0; i < n; i++) R[i] = w * rng.gauss() * 0.7; if (s.sys === 'h2') { R[2] += s.R / 2; R[5] -= s.R / 2; }
  return R;
}

// ---------------------------------------------------------------- VMC
export class Vmc {
  s: Setup; rng: Rng; R: Float64Array; ev: Eval; N: number; d: number; step: number; acc = 0; tries = 0; el: number[] = []; samples: Float64Array[] = []; every: number; nstore: number; steps = 0;
  private tmp: Float64Array; private ev2: Eval;
  constructor(s: Setup, seed = 1, opts: { step?: number; store?: number } = {}) {
    this.s = s; const i = sysInfo(s.sys); this.N = i.N; this.d = i.d; this.rng = new Rng(seed); this.R = startConfig(s, this.rng); this.ev = evalSys(s, this.R); this.ev2 = evalSys(s, this.R); this.tmp = new Float64Array(this.R.length);
    this.step = opts.step ?? 0.6; this.nstore = opts.store ?? 0; this.every = 1;
  }
  /** One sweep: try to move each electron once. */
  sweep() {
    const { N, d, R, rng, tmp, s } = this;
    for (let e = 0; e < N; e++) {
      tmp.set(R); for (let k = 0; k < d; k++) tmp[e * d + k] += this.step * (rng.next() - 0.5) * 2;
      evalSys(s, tmp, this.ev2); this.tries++;
      if (Math.log(Math.max(1e-300, rng.next())) < 2 * (this.ev2.lnpsi - this.ev.lnpsi)) { R.set(tmp); const t = this.ev; this.ev = this.ev2; this.ev2 = t; this.acc++; }
    }
  }
  /** Tune the step to about 50% acceptance during warm-up. */
  tune(n: number) { for (let r = 0; r < 4; r++) { this.acc = 0; this.tries = 0; for (let i = 0; i < n; i++) this.sweep(); const a = this.acc / this.tries; this.step *= Math.max(0.5, Math.min(2, a / 0.5 + 0.05)); } this.acc = 0; this.tries = 0; }
  advance(n: number) { for (let i = 0; i < n; i++) { this.sweep(); const E = localEnergy(this.ev); this.el.push(E); this.steps++; if (this.nstore && this.steps % this.every === 0 && this.samples.length < this.nstore) this.samples.push(Float64Array.from(this.R)); } }
  get acceptance() { return this.tries ? this.acc / this.tries : 0; }
  result() { const b = blocking(this.el), mean = b.mean; let v = 0; for (const x of this.el) v += (x - mean) ** 2; return { E: b.mean, err: b.err, tau: b.tau, variance: this.el.length > 1 ? v / (this.el.length - 1) : NaN, n: this.el.length, acceptance: this.acceptance }; }
}
/** A whole VMC run in one call (used for scans and checks). */
export function runVmc(s: Setup, steps: number, seed = 1, equil = Math.max(500, steps / 10)) { const v = new Vmc(s, seed); v.tune(Math.min(400, Math.max(100, equil / 4))); v.advance(Math.round(equil)); v.el = []; v.advance(steps); return v.result(); }

/** Exact VMC energy of ln psi expectation for hydrogen with exp(-a r): a^2/2 - a. */
export const hydrogenTrial = (a: number) => 0.5 * a * a - a;
/** Helium with psi = exp(-a (r1 + r2)) (no Jastrow), nuclear charge 2: E = a^2 - 4 a + 5/8 a. */
export const heliumTrial = (a: number) => a * a - 27 / 8 * a;
/** 1D oscillator with exp(-a x^2): E = a/2 + omega^2/(8a). */
export const shoTrial = (a: number, w: number) => a / 2 + (w * w) / (8 * a);

// ---------------------------------------------------------------- parameter optimisation by correlated sampling
type Conf = { R: Float64Array };
export function reweighted(s: Setup, p0: { a: number; b: number }, confs: Float64Array[], p: { a: number; b: number }) {
  const s0: Setup = { ...s, ...p0 }, s1: Setup = { ...s, ...p }; let sw = 0, swE = 0, swE2 = 0, sw2 = 0; const w: number[] = [], E: number[] = [];
  for (const R of confs) { const e0 = evalSys(s0, R), e1 = evalSys(s1, R), wt = Math.exp(2 * (e1.lnpsi - e0.lnpsi)), El = localEnergy(e1); w.push(wt); E.push(El); sw += wt; swE += wt * El; sw2 += wt * wt; }
  if (!(sw > 0) || !Number.isFinite(sw)) return { E: Infinity, variance: Infinity, ess: 0 };
  const mean = swE / sw; for (let i = 0; i < w.length; i++) swE2 += w[i] * (E[i] - mean) ** 2;
  return { E: mean, variance: swE2 / sw, ess: (sw * sw) / sw2 / confs.length };
}
/** Nelder-Mead minimiser in 1 or 2 variables. */
export function nelderMead(f: (x: number[]) => number, x0: number[], steps: number[], iters = 200): { x: number[]; f: number } {
  const n = x0.length; let pts = [x0, ...x0.map((_, i) => x0.map((v, j) => (i === j ? v + steps[i] : v)))].map((x) => ({ x, f: f(x) }));
  for (let it = 0; it < iters; it++) {
    pts.sort((p, q) => p.f - q.f); const best = pts[0], worst = pts[n], cen = x0.map((_, j) => pts.slice(0, n).reduce((a, p) => a + p.x[j], 0) / n);
    const pt = (t: number) => { const x = cen.map((c, j) => c + t * (worst.x[j] - c)); return { x, f: f(x) }; };
    const r = pt(-1);
    if (r.f < best.f) { const e = pt(-2); pts[n] = e.f < r.f ? e : r; } else if (r.f < pts[n - 1].f) pts[n] = r; else { const c = pt(r.f < worst.f ? -0.5 : 0.5); if (c.f < Math.min(r.f, worst.f)) pts[n] = c; else for (let i = 1; i <= n; i++) { const x = pts[i].x.map((v, j) => best.x[j] + 0.5 * (v - best.x[j])); pts[i] = { x, f: f(x) }; } }
    if (Math.abs(pts[n].f - pts[0].f) < 1e-10 && it > 10) break;
  }
  pts.sort((p, q) => p.f - q.f); return { x: pts[0].x, f: pts[0].f };
}
export type OptStep = { a: number; b: number; E: number; variance: number; err: number };
/** Optimise a (and b if the system has a Jastrow factor) by repeated VMC sampling and correlated-sampling minimisation of the energy, the variance, or their mix. */
export function optimise(s: Setup, target: 'energy' | 'variance', nconf = 4000, rounds = 4, seed = 7, sampleSteps = 6000): { final: { a: number; b: number }; history: OptStep[] } {
  const info = sysInfo(s.sys), useB = info.paramB !== null && s.jas; let p = { a: s.a, b: s.b }; const history: OptStep[] = [];
  for (let r = 0; r < rounds; r++) {
    const v = new Vmc({ ...s, ...p }, seed + r, { store: nconf }); v.every = Math.max(1, Math.floor(sampleSteps / nconf)); v.tune(150); v.advance(300); v.el = []; v.advance(sampleSteps); const res = v.result(); history.push({ a: p.a, b: p.b, E: res.E, variance: res.variance, err: res.err });
    const confs = v.samples, cost = (x: number[]) => { const q = { a: Math.abs(x[0]), b: useB ? Math.abs(x[1]) : p.b }; const t = reweighted(s, p, confs, q); if (!(t.ess > 0.1)) return 1e6 + (1 - t.ess) * 100; return target === 'energy' ? t.E : t.variance; };
    const best = nelderMead(cost, useB ? [p.a, p.b] : [p.a], useB ? [0.1 * p.a, 0.2 * Math.max(0.2, p.b)] : [0.1 * p.a], 120);
    p = { a: Math.max(0.02, Math.abs(best.x[0])), b: useB ? Math.max(0, Math.abs(best.x[1])) : p.b };
  }
  const v = new Vmc({ ...s, ...p }, seed + 99); v.tune(150); v.advance(300); v.el = []; v.advance(sampleSteps); const res = v.result(); history.push({ a: p.a, b: p.b, E: res.E, variance: res.variance, err: res.err });
  return { final: p, history };
}

// ---------------------------------------------------------------- DMC
export type DmcResult = { E: number; err: number; Et: number; tau: number; steps: number; walkers: number; acceptance: number; trace: number[]; popTrace: number[] };
/** Importance-sampled diffusion Monte Carlo with branching (Umrigar, Nightingale and Runge 1993), nodeless trial functions only. */
export class Dmc {
  s: Setup; rng: Rng; tau: number; N: number; d: number; walkers: { R: Float64Array; ev: Eval; E: number }[] = []; P0: number; Et: number; trace: number[] = []; popTrace: number[] = []; Etrace: number[] = []; accD = 0; propD = 0; accN = 0; propN = 0; steps = 0; equilSteps = 0;
  constructor(s: Setup, tau: number, nWalkers = 400, seed = 3, E0 = 0) {
    this.s = s; this.tau = tau; this.rng = new Rng(seed); const i = sysInfo(s.sys); this.N = i.N; this.d = i.d; this.P0 = nWalkers;
    const v = new Vmc(s, seed + 1000); v.tune(120); v.advance(200);
    for (let w = 0; w < nWalkers; w++) { v.advance(8); const R = Float64Array.from(v.R), ev = evalSys(s, R); this.walkers.push({ R, ev, E: localEnergy(ev) }); }
    this.Et = E0 || this.walkers.reduce((a, w) => a + w.E, 0) / nWalkers;
  }
  private drift(ev: Eval, out: Float64Array) { // cusp-corrected drift velocity per electron
    const { N, d, tau } = this;
    for (let e = 0; e < N; e++) { let v2 = 0; for (let k = 0; k < d; k++) v2 += ev.g[e * d + k] ** 2; const f = v2 * tau > 1e-12 ? (-1 + Math.sqrt(1 + 2 * v2 * tau)) / (v2 * tau) : 1; for (let k = 0; k < d; k++) out[e * d + k] = f * ev.g[e * d + k]; }
  }
  /** One DMC generation. */
  generation(record: boolean) {
    const { s, tau, rng, walkers } = this, n = walkers[0].R.length, vA = new Float64Array(n), vB = new Float64Array(n), Rn = new Float64Array(n), next: typeof walkers = [];
    const ratio = this.propD > 0 ? Math.max(0.05, this.accD / this.propD) : 1; let sw = 0, swE = 0;
    for (const w of walkers) {
      this.drift(w.ev, vA); let d2 = 0; const disp = new Float64Array(n);
      for (let i = 0; i < n; i++) { disp[i] = tau * vA[i] + Math.sqrt(tau) * rng.gauss(); Rn[i] = w.R[i] + disp[i]; d2 += disp[i] ** 2; }
      const ev2 = evalSys(s, Rn); this.drift(ev2, vB); let lg = 2 * (ev2.lnpsi - w.ev.lnpsi);
      for (let i = 0; i < n; i++) { const fw = Rn[i] - w.R[i] - tau * vA[i], bw = w.R[i] - Rn[i] - tau * vB[i]; lg += (fw * fw - bw * bw) / (2 * tau); }
      this.propD += d2; this.propN++;
      let R1 = w.R, ev1 = w.ev, E1 = w.E, teff = 0;
      if (Math.log(Math.max(1e-300, rng.next())) < lg) { R1 = Float64Array.from(Rn); ev1 = ev2 === w.ev ? ev2 : { lnpsi: ev2.lnpsi, lap: ev2.lap, V: ev2.V, g: Float64Array.from(ev2.g) }; E1 = localEnergy(ev1); this.accD += d2; this.accN++; teff = tau * ratio; }
      else teff = 0;
      const Eavg = 0.5 * (w.E + E1), wt = Math.exp(-teff * (Eavg - this.Et)), m = Math.min(4, Math.floor(wt + rng.next()));
      sw += wt; swE += wt * (E1);
      for (let c = 0; c < m; c++) next.push({ R: c === 0 ? R1 : Float64Array.from(R1), ev: c === 0 ? ev1 : { lnpsi: ev1.lnpsi, lap: ev1.lap, V: ev1.V, g: Float64Array.from(ev1.g) }, E: E1 });
    }
    if (next.length === 0) throw new Error('All walkers died: use a smaller time step or more walkers.');
    this.walkers = next; const P = next.length; const Emix = swE / sw;
    this.Etrace.push(Emix); // reweighted mixed estimate for this generation
    this.Et = Emix - (0.1 / tau) * Math.log(P / this.P0);
    this.steps++; if (record) { this.trace.push(Emix); this.popTrace.push(P); }
  }
  advance(n: number, record = true) { for (let i = 0; i < n; i++) this.generation(record); }
  result(): DmcResult { const b = blocking(this.trace); return { E: b.mean, err: b.err, Et: this.Et, tau: this.tau, steps: this.trace.length, walkers: this.walkers.length, acceptance: this.propN ? this.accN / this.propN : 0, trace: this.trace, popTrace: this.popTrace }; }
}
/** Weighted straight-line fit y = a + b x with errors; returns the intercept and its error. */
export function lineFit(x: number[], y: number[], e: number[]): { a: number; b: number; ea: number } {
  let S = 0, Sx = 0, Sy = 0, Sxx = 0, Sxy = 0; for (let i = 0; i < x.length; i++) { const w = 1 / Math.max(1e-12, e[i] * e[i]); S += w; Sx += w * x[i]; Sy += w * y[i]; Sxx += w * x[i] * x[i]; Sxy += w * x[i] * y[i]; }
  const D = S * Sxx - Sx * Sx; return { a: (Sxx * Sy - Sx * Sxy) / D, b: (S * Sxy - Sx * Sy) / D, ea: Math.sqrt(Sxx / D) };
}
export function validate(s: Setup, p: { steps?: number }): string {
  const i = sysInfo(s.sys);
  if (!(s.a > 0)) return `The ${i.paramA.split(' in ')[0]} must be above 0.`;
  if (i.paramB && s.jas && !(s.b >= 0)) return 'The Jastrow parameter b must be 0 or more.';
  if (i.hasR && !(s.R > 0.2 && s.R < 20)) return 'Use a bond length R between 0.2 and 20 bohr.';
  if (i.hasOmega && !(s.omega > 0)) return 'The trap frequency ω must be above 0.';
  if (p.steps !== undefined && !(p.steps >= 200 && p.steps <= 2e6)) return 'Use 200 to 2,000,000 steps.';
  return '';
}
