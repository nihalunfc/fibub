// Two-dimensional time-dependent Schrodinger and Gross-Pitaevskii equation by the split-operator FFT method
// (hbar = m = 1, periodic box with optional absorbing edges), eigenstates by imaginary-time subspace iteration
// with Gram-Schmidt and Rayleigh-Ritz, observables and a detection screen. Plain TypeScript with no DOM.
// Checked against numpy (FFT split-operator, dense Hamiltonian) and analytic results in tests/research2/schrodinger-2d.mjs.
import { parse, compile } from './expr.ts';

export function rng(seed: number) {
  let a = seed >>> 0 || 1;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// ---------- FFT ----------
export class FFT2 {
  n: number; private cos: Float64Array; private sin: Float64Array; private rev: Uint32Array; private tr: Float64Array; private ti: Float64Array;
  constructor(n: number) {
    if (n < 2 || (n & (n - 1)) !== 0) throw new Error('The grid size must be a power of two.');
    this.n = n; this.cos = new Float64Array(n / 2); this.sin = new Float64Array(n / 2); this.rev = new Uint32Array(n);
    for (let k = 0; k < n / 2; k++) { this.cos[k] = Math.cos((2 * Math.PI * k) / n); this.sin[k] = Math.sin((2 * Math.PI * k) / n); }
    const bits = Math.log2(n); for (let i = 0; i < n; i++) { let r = 0; for (let b = 0; b < bits; b++) if (i & (1 << b)) r |= 1 << (bits - 1 - b); this.rev[i] = r; }
    this.tr = new Float64Array(n); this.ti = new Float64Array(n);
  }
  private line(re: Float64Array, im: Float64Array, inv: boolean) {
    const n = this.n, { cos, sin, rev } = this;
    for (let i = 0; i < n; i++) { const j = rev[i]; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
    for (let len = 2; len <= n; len <<= 1) {
      const half = len >> 1, step = n / len;
      for (let i = 0; i < n; i += len) for (let k = 0, w = 0; k < half; k++, w += step) {
        const wr = cos[w], wi = inv ? sin[w] : -sin[w], a = i + k, b = a + half;
        const xr = re[b] * wr - im[b] * wi, xi = re[b] * wi + im[b] * wr;
        re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi;
      }
    }
  }
  /** In place 2D transform of an n x n array (row index j = y, column i = x). The inverse is scaled by 1/n^2. */
  run(re: Float64Array, im: Float64Array, inverse: boolean) {
    const n = this.n, { tr, ti } = this;
    for (let j = 0; j < n; j++) { const r = re.subarray(j * n, (j + 1) * n), m = im.subarray(j * n, (j + 1) * n); this.line(r, m, inverse); }
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) { tr[j] = re[j * n + i]; ti[j] = im[j * n + i]; }
      this.line(tr, ti, inverse);
      for (let j = 0; j < n; j++) { re[j * n + i] = tr[j]; im[j * n + i] = ti[j]; }
    }
    if (inverse) { const s = 1 / (n * n); for (let i = 0; i < n * n; i++) { re[i] *= s; im[i] *= s; } }
  }
}

// ---------- potentials ----------
export type PotKind = 'free' | 'harmonic' | 'slits' | 'barrier' | 'well' | 'stadium' | 'lattice' | 'rotating' | 'box' | 'typed';
export const POT_NAMES: Record<PotKind, string> = { free: 'Free space', harmonic: 'Harmonic trap', slits: 'Wall with slits (single or double)', barrier: 'Single or double barrier', well: 'Circular well', stadium: 'Stadium billiard', lattice: 'Square lattice', rotating: 'Rotating elliptical trap (vortices)', box: 'Square box (hard walls)', typed: 'Type V(x, y, t)' };
export type PotSpec = { kind: PotKind; a: number; b: number; c: number; d: number; e: number; f: number; expr: string };
/** Parameter labels per potential kind (a to f). */
export const POT_PARAMS: Record<PotKind, { id: keyof PotSpec; label: string; def: number }[]> = {
  free: [], harmonic: [{ id: 'a', label: 'Frequency omega_x', def: 1 }, { id: 'b', label: 'Frequency omega_y', def: 1 }],
  slits: [{ id: 'a', label: 'Wall position x', def: -2 }, { id: 'b', label: 'Wall thickness', def: 0.4 }, { id: 'c', label: 'Slit width', def: 0.6 }, { id: 'd', label: 'Slit spacing (0 = single slit)', def: 3 }, { id: 'e', label: 'Wall height', def: 400 }],
  barrier: [{ id: 'a', label: 'Barrier position x', def: 0 }, { id: 'b', label: 'Thickness', def: 0.5 }, { id: 'c', label: 'Height', def: 8 }, { id: 'd', label: 'Gap between two barriers (0 = one)', def: 0 }],
  well: [{ id: 'a', label: 'Radius', def: 3 }, { id: 'b', label: 'Wall height', def: 400 }],
  stadium: [{ id: 'a', label: 'Half length of the straight part', def: 2 }, { id: 'b', label: 'Radius of the ends', def: 2 }, { id: 'c', label: 'Wall height', def: 400 }],
  lattice: [{ id: 'a', label: 'Depth V0', def: 6 }, { id: 'b', label: 'Spacing', def: 2 }],
  rotating: [{ id: 'a', label: 'Trap frequency', def: 1 }, { id: 'b', label: 'Ellipticity (0 to 0.5)', def: 0.2 }, { id: 'c', label: 'Rotation rate Omega', def: 0.8 }],
  box: [{ id: 'a', label: 'Box width', def: 6 }, { id: 'b', label: 'Wall height', def: 5000 }],
  typed: [],
};
export const defaultPot = (kind: PotKind): PotSpec => { const s: PotSpec = { kind, a: 0, b: 0, c: 0, d: 0, e: 0, f: 0, expr: '0.5*(x^2+y^2)' }; for (const p of POT_PARAMS[kind]) (s[p.id] as number) = p.def; return s; };
/** A function V(x, y, t), whether it depends on t, and the height of its walls (for drawing). Throws an Error with a plain message for a bad expression. */
export function potentialFn(s: PotSpec): { f: (x: number, y: number, t: number) => number; timeDep: boolean; wall: number } {
  switch (s.kind) {
    case 'free': return { f: () => 0, timeDep: false, wall: 0 };
    case 'harmonic': return { f: (x, y) => 0.5 * (s.a * s.a * x * x + s.b * s.b * y * y), timeDep: false, wall: 0 };
    case 'slits': { const x0 = s.a, th = s.b / 2, w = s.c / 2, sep = s.d / 2; return { f: (x, y) => (Math.abs(x - x0) > th ? 0 : sep === 0 ? (Math.abs(y) < w ? 0 : s.e) : Math.abs(Math.abs(y) - sep) < w ? 0 : s.e), timeDep: false, wall: s.e }; }
    case 'barrier': { const g = s.d / 2, th = s.b / 2; return { f: (x) => (g === 0 ? (Math.abs(x - s.a) < th ? s.c : 0) : Math.abs(Math.abs(x - s.a) - g) < th ? s.c : 0), timeDep: false, wall: s.c }; }
    case 'well': return { f: (x, y) => (x * x + y * y < s.a * s.a ? 0 : s.b), timeDep: false, wall: s.b };
    case 'stadium': return { f: (x, y) => { const dx = Math.max(0, Math.abs(x) - s.a); return dx * dx + y * y < s.b * s.b ? 0 : s.c; }, timeDep: false, wall: s.c };
    case 'lattice': return { f: (x, y) => s.a * Math.cos((Math.PI * x) / s.b) ** 2 * Math.cos((Math.PI * y) / s.b) ** 2, timeDep: false, wall: 0 };
    case 'rotating': { const w2 = s.a * s.a, ep = s.b, om = s.c; return { f: (x, y, t) => { const c = Math.cos(om * t), sn = Math.sin(om * t), u = c * x + sn * y, v = -sn * x + c * y; return 0.5 * w2 * ((1 + ep) * u * u + (1 - ep) * v * v); }, timeDep: om !== 0 && ep !== 0, wall: 0 }; }
    case 'box': { const h = s.a / 2; return { f: (x, y) => (Math.abs(x) < h && Math.abs(y) < h ? 0 : s.b), timeDep: false, wall: s.b }; }
    default: {
      const node = parse(s.expr), fn = compile(node, ['x', 'y', 't']), v = [0, 0, 0]; const test = fn([0.1, 0.2, 0.3]);
      if (!Number.isFinite(test)) throw new Error('V(x, y, t) did not give a number at x = 0.1, y = 0.2, t = 0.3. Check the formula.');
      return { f: (x, y, t) => { v[0] = x; v[1] = y; v[2] = t; return fn(v); }, timeDep: /\bt\b/.test(s.expr), wall: 0 };
    }
  }
}

// ---------- the simulation ----------
export type Cfg = { n: number; L: number; dt: number; g: number; absorb: boolean };
export class Sim {
  n: number; L: number; dx: number; dt: number; g: number; t = 0; imag = false;
  re: Float64Array; im: Float64Array; V: Float64Array; x: Float64Array; k: Float64Array;
  fft: FFT2; timeDep = false; vfn: (x: number, y: number, t: number) => number = () => 0; wall = 0;
  private kinC: Float64Array; private kinS: Float64Array; private vc: Float64Array; private vs: Float64Array; private mask: Float64Array | null = null; private ar: Float64Array; private ai: Float64Array; private kinDt = NaN;
  screen: Float64Array; screenIx = 0;
  constructor(c: Cfg) {
    const n = c.n; this.n = n; this.L = c.L; this.dx = c.L / n; this.dt = c.dt; this.g = c.g; this.fft = new FFT2(n);
    const N2 = n * n; this.re = new Float64Array(N2); this.im = new Float64Array(N2); this.V = new Float64Array(N2); this.ar = new Float64Array(N2); this.ai = new Float64Array(N2);
    this.x = Float64Array.from({ length: n }, (_, i) => -c.L / 2 + i * this.dx); this.k = Float64Array.from({ length: n }, (_, i) => ((2 * Math.PI) / c.L) * (i <= n / 2 ? i : i - n));
    this.kinC = new Float64Array(N2); this.kinS = new Float64Array(N2); this.vc = new Float64Array(N2); this.vs = new Float64Array(N2); this.screen = new Float64Array(n);
    if (c.absorb) { const m = new Float64Array(N2), d = 0.14 * c.L; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const sx = Math.max(0, (Math.abs(this.x[i]) - (c.L / 2 - d)) / d), sy = Math.max(0, (Math.abs(this.x[j]) - (c.L / 2 - d)) / d); m[j * n + i] = (sx * sx + sy * sy) * 10; } this.mask = m; }
    this.setDt(c.dt);
  }
  setDt(dt: number, imag = this.imag) { this.dt = dt; this.imag = imag; this.prepKinetic(); this.prepPotential(); }
  private prepKinetic() {
    const n = this.n, h = this.dt; if (this.kinDt === h + (this.imag ? 1e6 : 0)) return; this.kinDt = h + (this.imag ? 1e6 : 0);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const e = 0.5 * (this.k[i] ** 2 + this.k[j] ** 2) * h; if (this.imag) { this.kinC[j * n + i] = Math.exp(-e); this.kinS[j * n + i] = 0; } else { this.kinC[j * n + i] = Math.cos(e); this.kinS[j * n + i] = -Math.sin(e); } }
  }
  /** Set the potential (static or time dependent) and fill the grid for time t. */
  setPotential(f: (x: number, y: number, t: number) => number, timeDep: boolean, wall = 0) { this.vfn = f; this.timeDep = timeDep; this.wall = wall; this.fillV(this.t); this.prepPotential(); }
  private fillV(t: number) { const n = this.n; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) this.V[j * n + i] = this.vfn(this.x[i], this.x[j], t); }
  private prepPotential() { const h = this.dt / 2, N2 = this.n * this.n; if (this.imag) for (let i = 0; i < N2; i++) { this.vc[i] = Math.exp(-this.V[i] * h); this.vs[i] = 0; } else for (let i = 0; i < N2; i++) { this.vc[i] = Math.cos(this.V[i] * h); this.vs[i] = -Math.sin(this.V[i] * h); } }
  normalise(target = 1) { const s = Math.sqrt(target / this.norm()); for (let i = 0; i < this.re.length; i++) { this.re[i] *= s; this.im[i] *= s; } }
  norm(): number { let s = 0; for (let i = 0; i < this.re.length; i++) s += this.re[i] * this.re[i] + this.im[i] * this.im[i]; return s * this.dx * this.dx; }
  private halfV() {
    const N2 = this.re.length, { re, im, vc, vs } = this, h = this.dt / 2;
    if (this.g === 0) { for (let i = 0; i < N2; i++) { const a = re[i], b = im[i]; re[i] = a * vc[i] - b * vs[i]; im[i] = a * vs[i] + b * vc[i]; } return; }
    for (let i = 0; i < N2; i++) {
      const e = this.V[i] + this.g * (re[i] * re[i] + im[i] * im[i]), a = re[i], b = im[i];
      if (this.imag) { const f = Math.exp(-e * h); re[i] = a * f; im[i] = b * f; } else { const c = Math.cos(e * h), s = -Math.sin(e * h); re[i] = a * c - b * s; im[i] = a * s + b * c; }
    }
  }
  /** One split-operator step (Strang). In imaginary time the state is renormalised to 1 afterwards. */
  step() {
    if (this.timeDep && !this.imag) { this.fillV(this.t + this.dt / 2); this.prepPotential(); }
    this.halfV();
    this.fft.run(this.re, this.im, false);
    const { re, im, kinC, kinS } = this, N2 = re.length;
    for (let i = 0; i < N2; i++) { const a = re[i], b = im[i]; re[i] = a * kinC[i] - b * kinS[i]; im[i] = a * kinS[i] + b * kinC[i]; }
    this.fft.run(re, im, true);
    this.halfV();
    if (this.mask && !this.imag) for (let i = 0; i < N2; i++) { const f = Math.exp(-this.mask[i] * this.dt); re[i] *= f; im[i] *= f; }
    if (this.imag) this.normalise(); else { this.t += this.dt; this.accumulateScreen(); }
  }
  steps(n: number) { for (let i = 0; i < n; i++) this.step(); }
  setScreen(xs: number) { this.screenIx = Math.max(0, Math.min(this.n - 1, Math.round((xs + this.L / 2) / this.dx))); this.screen.fill(0); }
  private accumulateScreen() { const n = this.n, i = this.screenIx; for (let j = 0; j < n; j++) { const a = this.re[j * n + i], b = this.im[j * n + i]; this.screen[j] += (a * a + b * b) * this.dt; } }

  // ----- initial states -----
  gaussian(x0: number, y0: number, sigma: number, px: number, py: number) {
    const n = this.n; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const dx = this.x[i] - x0, dy = this.x[j] - y0, a = Math.exp(-(dx * dx + dy * dy) / (4 * sigma * sigma)), ph = px * this.x[i] + py * this.x[j]; this.re[j * n + i] = a * Math.cos(ph); this.im[j * n + i] = a * Math.sin(ph); }
    this.normalise();
  }
  /** Imaginary-time relaxation to the ground state (of the potential plus the nonlinear term). */
  groundState(dtau = 0.01, maxSteps = 6000, tol = 1e-10) {
    const saveDt = this.dt, saveImag = this.imag, saveT = this.t; this.setDt(dtau, true);
    if (this.timeDep) { this.fillV(0); this.prepPotential(); }
    let last = NaN; const seed = rng(5);
    for (let i = 0; i < this.re.length; i++) { this.re[i] = Math.exp(-(this.x[i % this.n] ** 2 + this.x[Math.floor(i / this.n)] ** 2) / (this.L * this.L / 16)) + 0.01 * seed(); this.im[i] = 0; }
    this.normalise();
    for (let s = 0; s < maxSteps; s++) { this.step(); if (s % 20 === 19) { const E = this.energy().total; if (Math.abs(E - last) < tol * Math.max(1, Math.abs(E))) break; last = E; } }
    this.t = saveT; this.setDt(saveDt, saveImag);
  }
  // ----- observables -----
  momentumDensity(): Float64Array { this.ar.set(this.re); this.ai.set(this.im); this.fft.run(this.ar, this.ai, false); const p = new Float64Array(this.re.length); for (let i = 0; i < p.length; i++) p[i] = this.ar[i] * this.ar[i] + this.ai[i] * this.ai[i]; return p; }
  /** Norm, energy parts, positions, momenta and widths. Everything is per unit norm (so absorbing edges do not distort them). */
  observables() {
    const n = this.n, N2 = n * n, dA = this.dx * this.dx; let nrm = 0, mx = 0, my = 0, mxx = 0, myy = 0, pot = 0, nl = 0;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const idx = j * n + i, d = this.re[idx] ** 2 + this.im[idx] ** 2; nrm += d; mx += d * this.x[i]; my += d * this.x[j]; mxx += d * this.x[i] ** 2; myy += d * this.x[j] ** 2; pot += d * this.V[idx]; nl += d * d; }
    const P = this.momentumDensity(); let ps = 0, kin = 0, px = 0, py = 0;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const w = P[j * n + i]; ps += w; kin += 0.5 * (this.k[i] ** 2 + this.k[j] ** 2) * w; px += this.k[i] * w; py += this.k[j] * w; }
    void N2;
    const kinetic = kin / ps, potential = pot / nrm, interaction = (0.5 * this.g * nl * dA) / nrm;
    return { norm: nrm * dA, x: mx / nrm, y: my / nrm, px: px / ps, py: py / ps, sx: Math.sqrt(Math.max(0, mxx / nrm - (mx / nrm) ** 2)), sy: Math.sqrt(Math.max(0, myy / nrm - (my / nrm) ** 2)), kinetic, potential, interaction, energy: kinetic + potential + interaction };
  }
  energy() { const o = this.observables(); return { total: o.energy, kinetic: o.kinetic, potential: o.potential, interaction: o.interaction }; }
  /** Mean of the force -dV/dx and -dV/dy over the current density (for the Ehrenfest check). */
  meanForce(): [number, number] {
    const n = this.n, h = 1e-4; let nrm = 0, fx = 0, fy = 0;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const idx = j * n + i, d = this.re[idx] ** 2 + this.im[idx] ** 2; nrm += d; const xm = this.vfn(this.x[i] - h / 2, this.x[j], this.t), xp = this.vfn(this.x[i] + h / 2, this.x[j], this.t), ym = this.vfn(this.x[i], this.x[j] - h / 2, this.t), yp = this.vfn(this.x[i], this.x[j] + h / 2, this.t); fx -= (d * (xp - xm)) / h; fy -= (d * (yp - ym)) / h; }
    return [fx / nrm, fy / nrm];
  }
  /** The current potential energy operator applied to psi: used by eigenstates(). */
  applyH(re: Float64Array, im: Float64Array, outR: Float64Array, outI: Float64Array) {
    const N2 = re.length, n = this.n; outR.set(re); outI.set(im); this.fft.run(outR, outI, false);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const e = 0.5 * (this.k[i] ** 2 + this.k[j] ** 2); outR[j * n + i] *= e; outI[j * n + i] *= e; }
    this.fft.run(outR, outI, true); for (let i = 0; i < N2; i++) { outR[i] += this.V[i] * re[i]; outI[i] += this.V[i] * im[i]; }
  }
}

/** Jacobi eigenvalues and vectors of a small symmetric matrix (columns of the returned matrix are the vectors), sorted by eigenvalue. */
export function jacobi(A: number[][]): { values: number[]; vectors: number[][] } {
  const n = A.length, a = A.map((r) => r.slice()), v = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)));
  for (let sweep = 0; sweep < 100; sweep++) {
    let off = 0; for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) off += a[p][q] ** 2; if (off < 1e-26) break;
    for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
      if (Math.abs(a[p][q]) < 1e-300) continue;
      const th = (a[q][q] - a[p][p]) / (2 * a[p][q]), t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), s = t * c;
      for (let k = 0; k < n; k++) { const kp = a[k][p], kq = a[k][q]; a[k][p] = c * kp - s * kq; a[k][q] = s * kp + c * kq; }
      for (let k = 0; k < n; k++) { const pk = a[p][k], qk = a[q][k]; a[p][k] = c * pk - s * qk; a[q][k] = s * pk + c * qk; }
      for (let k = 0; k < n; k++) { const kp = v[k][p], kq = v[k][q]; v[k][p] = c * kp - s * kq; v[k][q] = s * kp + c * kq; }
    }
  }
  const order = Array.from({ length: n }, (_, i) => i).sort((i, j) => a[i][i] - a[j][j]);
  return { values: order.map((i) => a[i][i]), vectors: Array.from({ length: n }, (_, r) => order.map((i) => v[r][i])) };
}

export type Eigen = { energies: number[]; states: Float64Array[]; iterations: number; converged: boolean; residual: number };
/**
 * Lowest `count` eigenstates of H = -1/2 laplacian + V (the linear problem; g is ignored) with the exact spectral Hamiltonian, by
 * block LOBPCG (locally optimal block preconditioned conjugate gradient: Knyazev 2001, SIAM J. Sci. Comput. 23, 517) with Gram-Schmidt
 * orthonormalisation and a Rayleigh-Ritz rotation, which also separates degenerate levels. `sim` supplies the grid and V.
 */
export function eigenstates(sim: Sim, count: number, opt: { maxIter?: number; tol?: number; extra?: number; seed?: number; progress?: (it: number, e: number[]) => boolean | void } = {}): Eigen {
  const m = count + (opt.extra ?? 2), N2 = sim.re.length, n = sim.n, R = rng(opt.seed ?? 3), tol = opt.tol ?? 1e-7, maxIt = opt.maxIter ?? 400, dA = sim.dx * sim.dx;
  const zero = new Float64Array(N2), tr = new Float64Array(N2), ti = new Float64Array(N2);
  let vmin = Infinity; for (let i = 0; i < N2; i++) vmin = Math.min(vmin, sim.V[i]);
  // Walls higher than 50 are treated as hard walls: the wave function is set to zero inside them (a projected problem, well conditioned).
  const inside = Float64Array.from(sim.V, (v) => (v > 50 ? 0 : 1)), shift = 2;
  const Hv = (v: Float64Array) => { const o = new Float64Array(N2); sim.applyH(v, zero, o, ti); for (let i = 0; i < N2; i++) o[i] = inside[i] ? o[i] : 0; return o; };
  const precond = (v: Float64Array) => { // damp the walls, then divide by (k^2/2 + shift) in Fourier space
    tr.set(v); for (let i = 0; i < N2; i++) tr[i] /= 1 + Math.max(0, Math.min(50, sim.V[i]) - vmin) / 20; ti.fill(0); sim.fft.run(tr, ti, false);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const f = 1 / (0.5 * (sim.k[i] ** 2 + sim.k[j] ** 2) + shift); tr[j * n + i] *= f; ti[j * n + i] *= f; }
    sim.fft.run(tr, ti, true); return Float64Array.from(tr, (x, i) => x * inside[i]);
  };
  const dot = (a: Float64Array, b: Float64Array) => { let s = 0; for (let i = 0; i < N2; i++) s += a[i] * b[i]; return s * dA; };
  const orthonormalise = (vs: Float64Array[]) => { const out: Float64Array[] = []; for (const v0 of vs) { const v = Float64Array.from(v0); for (let pass = 0; pass < 2; pass++) for (const u of out) { const c = dot(u, v); for (let i = 0; i < N2; i++) v[i] -= c * u[i]; } const nr = Math.sqrt(dot(v, v)); if (nr > 1e-9) { for (let i = 0; i < N2; i++) v[i] /= nr; out.push(v); } } return out; };
  let X = orthonormalise(Array.from({ length: m }, () => precond(Float64Array.from({ length: N2 }, () => R() - 0.5)))), P: Float64Array[] = [], lam: number[] = new Array(m).fill(0), conv = false, it = 0, resid = Infinity;
  for (; it < maxIt; it++) {
    const HX = X.map(Hv); lam = X.map((x, a) => dot(x, HX[a]));
    const Rs = X.map((x, a) => { const r = new Float64Array(N2); for (let i = 0; i < N2; i++) r[i] = HX[a][i] - lam[a] * x[i]; return r; });
    const norms = Rs.map((r) => Math.sqrt(dot(r, r)));
    resid = Math.max(...norms.slice(0, count)); if (opt.progress && opt.progress(it, lam.slice(0, count)) === false) break;
    if (resid < tol) { conv = true; break; }
    const W = Rs.map(precond), basis = orthonormalise([...X, ...W, ...P]), HB = basis.map(Hv);
    const k = basis.length, A = Array.from({ length: k }, (_, a) => Array.from({ length: k }, (_, b) => 0));
    for (let a = 0; a < k; a++) for (let b = a; b < k; b++) { const v = dot(basis[a], HB[b]); A[a][b] = A[b][a] = v; }
    const { values, vectors } = jacobi(A), take = Math.min(m, k), newX: Float64Array[] = [], newP: Float64Array[] = [];
    for (let c = 0; c < take; c++) { const x = new Float64Array(N2); for (let b = 0; b < k; b++) { const co = vectors[b][c]; if (co !== 0) { const sb = basis[b]; for (let i = 0; i < N2; i++) x[i] += co * sb[i]; } } newX.push(x); lam[c] = values[c]; }
    // the new search direction is the part of each Ritz vector outside the old X
    for (let c = 0; c < take; c++) { const pv = new Float64Array(N2); for (let b = m; b < k; b++) { const co = vectors[b][c]; if (co !== 0) { const sb = basis[b]; for (let i = 0; i < N2; i++) pv[i] += co * sb[i]; } } newP.push(pv); }
    X = orthonormalise(newX); P = newP.filter((p) => Math.sqrt(dot(p, p)) > 1e-12);
    if (X.length < m) break;
  }
  const HX = X.map(Hv), E = X.map((x, a) => dot(x, HX[a])); const order = E.map((_, i) => i).sort((a, b) => E[a] - E[b]);
  return { energies: order.slice(0, count).map((i) => E[i]), states: order.slice(0, count).map((i) => X[i]), iterations: it + 1, converged: conv, residual: resid };
}

// ---------- drawing ----------
function hsl(h: number, s: number, l: number): [number, number, number] { const a = s * Math.min(l, 1 - l), f = (n: number) => { const k = (n + h * 12) % 12; return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); }; return [f(0) * 255, f(8) * 255, f(4) * 255]; }
export type ShowMode = 'phase' | 'density' | 'phaseonly';
/** RGBA pixels (n x n, top row = largest y) of the density with phase as colour. `ref` is the density that maps to full brightness. */
export function renderImage(sim: { n: number; re: Float64Array; im: Float64Array; V: Float64Array; wall: number }, mode: ShowMode, ref: number, real = false): Uint8ClampedArray {
  const n = sim.n, out = new Uint8ClampedArray(n * n * 4);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const idx = j * n + i, o = ((n - 1 - j) * n + i) * 4, a = sim.re[idx], b = sim.im[idx], d = a * a + b * b, lum = Math.sqrt(Math.min(1, d / ref));
    let r: number, g: number, bl: number;
    if (real) { const v = a / Math.sqrt(ref), s = Math.min(1, Math.abs(v)); [r, g, bl] = v >= 0 ? [255 * s, 140 * s + 20, 20 + 0 * s] : [30, 100 * s + 20, 255 * s]; r = Math.max(r, 12); }
    else if (mode === 'density') { r = g = bl = 255 * lum; }
    else { const h = (Math.atan2(b, a) / (2 * Math.PI) + 1) % 1; [r, g, bl] = hsl(h, mode === 'phaseonly' ? 0.9 : 1, 0.5 * (mode === 'phaseonly' ? 0.6 : lum)); if (mode === 'phase') { const c = hsl(h, 1, 0.5); r = c[0] * lum; g = c[1] * lum; bl = c[2] * lum; } }
    if (sim.wall > 0 && sim.V[idx] >= 0.5 * sim.wall) { r = r * 0.55 + 90; g = g * 0.55 + 90; bl = bl * 0.55 + 90; }
    out[o] = r; out[o + 1] = g; out[o + 2] = bl; out[o + 3] = 255;
  }
  return out;
}

/** Analytic helpers used by the page and the tests. */
export const spreadSigma = (sigma0: number, t: number) => sigma0 * Math.sqrt(1 + (t / (2 * sigma0 * sigma0)) ** 2);
/** Thomas-Fermi mean square radius of a 2D condensate in a trap of frequency w: (2/3) sqrt(g/pi) / w. */
export const tfMeanR2 = (g: number, w = 1) => ((2 / 3) * Math.sqrt(g / Math.PI)) / w;
/** Two-slit fringe spacing on a screen a distance D from slits d apart for a packet with momentum p (hbar = 1). */
export const fringeSpacing = (D: number, d: number, p: number) => (2 * Math.PI * D) / (p * d);
