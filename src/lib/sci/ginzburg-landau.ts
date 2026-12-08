// Time-dependent Ginzburg-Landau (TDGL) simulation of a type-II superconducting film on a square lattice, with gauge-invariant
// link variables (Kato, Machida, Doria; Gropp et al.), plus a 1D solver for the normal-superconducting wall energy and the
// linearised upper critical field. Plain TypeScript, no DOM; checked in tests/research2/ginzburg-landau.mjs.
//
// Units: lengths in the coherence length xi, order parameter psi in its bulk value, magnetic fields in H0 = sqrt(2) Hc (so
// the thermodynamic field is Hc = 1/sqrt(2) and the upper critical field is Hc2 = kappa), vector potential A so that the
// covariant derivative is (grad - i A). The penetration depth is lambda = kappa xi. Equations (gauge phi = 0, conductivity 1):
//   dpsi/dt = (grad - iA)^2 psi + (1 - |psi|^2) psi
//   dA/dt   = Im[psi* (grad - iA) psi] - kappa curl( B - H ),      B = kappa curl A
// with no current through the sample edge (psi) and B = H just outside (A). Free energy density, per xi^2:
//   g = 1/2 |(grad - iA) psi|^2 + 1/4 (1 - |psi|^2)^2 + 1/2 (B - H)^2.

export type Shape = 'rect' | 'disc';
export type GLParams = { kappa: number; nx: number; ny: number; h: number; shape: Shape; H: number; J: number; seed: number };
export const SQRT2 = Math.SQRT2;
/** Field in units of Hc from the simulation unit H0 = sqrt(2) Hc. */
export const toHc = (H: number) => H * SQRT2;
export const fromHc = (h: number) => h / SQRT2;
/** Upper critical field in units of Hc: sqrt(2) kappa. */
export const hc2OverHc = (kappa: number) => SQRT2 * kappa;
/** Lower critical field in units of Hc (large-kappa London result with Brandt's constant 0.497); NaN below kappa = 1/sqrt(2). */
export const hc1OverHc = (kappa: number) => (kappa > 1 / SQRT2 ? Math.max(0, (Math.log(kappa) + 0.497) / (SQRT2 * kappa)) : NaN);

function mulberry(seed: number) {
  let s = (seed >>> 0) || 1;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export type Vortex = { i: number; j: number; n: number };

export class GinzburgLandau {
  readonly nx: number; readonly ny: number; readonly h: number; readonly kappa: number; readonly shape: Shape;
  H: number; J: number; t = 0; steps = 0; dt: number;
  pr: Float64Array; pi: Float64Array; ax: Float64Array; ay: Float64Array;
  mask: Uint8Array; private lx: Uint8Array; private ly: Uint8Array; private pq: Uint8Array;
  private npr: Float64Array; private npi: Float64Array; private nax: Float64Array; private nay: Float64Array; private bpad: Float64Array; private cx: Float64Array; private sx: Float64Array; private cy: Float64Array; private sy: Float64Array;
  private rand: () => number;

  constructor(p: Partial<GLParams> = {}) {
    const q: GLParams = { kappa: 2, nx: 64, ny: 64, h: 0.5, shape: 'rect', H: 0.5, J: 0, seed: 1, ...p };
    if (!(q.kappa >= 0.1 && q.kappa <= 20)) throw new Error('kappa must be between 0.1 and 20.');
    if (!(q.h >= 0.1 && q.h <= 1.5)) throw new Error('The grid spacing must be between 0.1 and 1.5 coherence lengths.');
    if (!(q.nx >= 8 && q.ny >= 8 && q.nx * q.ny <= 400 * 400)) throw new Error('The sample needs at least 8 x 8 grid points and at most 400 x 400.');
    this.nx = q.nx; this.ny = q.ny; this.h = q.h; this.kappa = q.kappa; this.shape = q.shape; this.H = q.H; this.J = q.shape === 'disc' ? 0 : q.J;
    const { nx, ny } = this, n = nx * ny, mk = () => new Float64Array(n);
    this.pr = mk(); this.pi = mk(); this.ax = mk(); this.ay = mk(); this.npr = mk(); this.npi = mk(); this.nax = mk(); this.nay = mk(); this.cx = mk(); this.sx = mk(); this.cy = mk(); this.sy = mk();
    this.bpad = new Float64Array((nx + 1) * (ny + 1));
    this.mask = new Uint8Array(n).fill(1);
    if (q.shape === 'disc') { const R = ((Math.min(nx, ny) - 1) * q.h) / 2 + 1e-9, cx = ((nx - 1) * q.h) / 2, cy = ((ny - 1) * q.h) / 2; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) this.mask[j * nx + i] = Math.hypot(i * q.h - cx, j * q.h - cy) <= R ? 1 : 0; }
    this.lx = new Uint8Array(n); this.ly = new Uint8Array(n); this.pq = new Uint8Array(n);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const id = j * nx + i, m = this.mask;
      this.lx[id] = i < nx - 1 && m[id] && m[id + 1] ? 1 : 0; this.ly[id] = j < ny - 1 && m[id] && m[id + nx] ? 1 : 0;
      this.pq[id] = i < nx - 1 && j < ny - 1 && m[id] && m[id + 1] && m[id + nx] && m[id + nx + 1] ? 1 : 0;
    }
    this.dt = 0.8 * (q.h * q.h / 4) * Math.min(1, 1 / (q.kappa * q.kappa));
    this.rand = mulberry(q.seed * 104729 + 7);
  }
  /** Start in the Meissner state, or field-cooled from small random noise in the applied field. */
  init(kind: 'meissner' | 'cooled' | 'normal', amp = 0.3) {
    const { nx, ny, h } = this;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const id = j * nx + i; this.ax[id] = 0; this.ay[id] = kind === 'meissner' ? 0 : (this.H / this.kappa) * i * h;
      if (!this.mask[id]) { this.pr[id] = 0; this.pi[id] = 0; continue; }
      if (kind === 'meissner') { this.pr[id] = 1; this.pi[id] = 0; } else { const a = (kind === 'normal' ? 0.02 : amp) * (0.3 + 0.7 * this.rand()), ph = 2 * Math.PI * this.rand(); this.pr[id] = a * Math.cos(ph); this.pi[id] = a * Math.sin(ph); }
    }
    this.t = 0; this.steps = 0;
  }
  /** Replace the vector potential by a uniform field B0 (in H0 units) in Landau gauge; used to start vortex-lattice runs. */
  setUniformA(B0: number) { for (let j = 0; j < this.ny; j++) for (let i = 0; i < this.nx; i++) { const id = j * this.nx + i; this.ax[id] = 0; this.ay[id] = (B0 / this.kappa) * i * this.h; } }

  step(n = 1) { for (let s = 0; s < n; s++) this.one(); }
  private one() {
    const { nx, ny, h, kappa: k, dt, pr, pi, ax, ay, npr, npi, nax, nay, bpad, lx, ly, pq, cx, sx, cy, sy } = this, px = nx + 1, ih2 = 1 / (h * h);
    // plaquette field b = B - H (zero outside, +/- J/2 on the top and bottom ghost rows)
    bpad.fill(0); for (let i = 0; i <= nx; i++) { bpad[i] = -this.J / 2; bpad[ny * px + i] = this.J / 2; }
    for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { const id = j * nx + i; if (pq[id]) bpad[(j + 1) * px + i + 1] = (k * (ax[id] + ay[id + 1] - ax[id + nx] - ay[id])) / h - this.H; }
    for (let id = 0; id < nx * ny; id++) { if (lx[id]) { const a = h * ax[id]; cx[id] = Math.cos(a); sx[id] = Math.sin(a); } if (ly[id]) { const a = h * ay[id]; cy[id] = Math.cos(a); sy[id] = Math.sin(a); } }
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const id = j * nx + i; if (!this.mask[id]) continue; const a = pr[id], b = pi[id]; let lr = 0, li = 0;
      if (lx[id]) { const c = pr[id + 1], d = pi[id + 1], u = cx[id], s = sx[id]; lr += u * c + s * d - a; li += u * d - s * c - b; }          // U psi(i+1), U = cos - i sin
      if (i > 0 && lx[id - 1]) { const c = pr[id - 1], d = pi[id - 1], u = cx[id - 1], s = sx[id - 1]; lr += u * c - s * d - a; li += u * d + s * c - b; } // conj(U) psi(i-1)
      if (ly[id]) { const c = pr[id + nx], d = pi[id + nx], u = cy[id], s = sy[id]; lr += u * c + s * d - a; li += u * d - s * c - b; }
      if (j > 0 && ly[id - nx]) { const c = pr[id - nx], d = pi[id - nx], u = cy[id - nx], s = sy[id - nx]; lr += u * c - s * d - a; li += u * d + s * c - b; }
      const f = 1 - a * a - b * b; npr[id] = a + dt * (lr * ih2 + f * a); npi[id] = b + dt * (li * ih2 + f * b);
      // gauge-invariant currents on the two outgoing links
      let jx = 0, jy = 0;
      if (lx[id]) { const c = pr[id + 1], d = pi[id + 1], u = cx[id], s = sx[id]; jx = (a * (u * d - s * c) - b * (u * c + s * d)) / h; const up = bpad[(j + 1) * px + i + 1], dn = bpad[j * px + i + 1]; nax[id] = ax[id] + dt * (jx - (k * (up - dn)) / h); }
      if (ly[id]) { const c = pr[id + nx], d = pi[id + nx], u = cy[id], s = sy[id]; jy = (a * (u * d - s * c) - b * (u * c + s * d)) / h; const rt = bpad[(j + 1) * px + i + 1], lf = bpad[(j + 1) * px + i]; nay[id] = ay[id] + dt * (jy + (k * (rt - lf)) / h); }
    }
    this.pr = npr; this.pi = npi; this.npr = pr; this.npi = pi;
    // links absent keep their (unused) values; copy present ones
    for (let id = 0; id < nx * ny; id++) { if (lx[id]) ax[id] = nax[id]; if (ly[id]) ay[id] = nay[id]; }
    this.t += dt; this.steps++;
  }

  /** B = kappa curl A on each plaquette (NaN where the plaquette is not wholly inside the sample). */
  fieldB(out = new Float64Array(this.nx * this.ny)) {
    const { nx, ny, h, kappa: k } = this; out.fill(NaN);
    for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { const id = j * nx + i; if (this.pq[id]) out[id] = (k * (this.ax[id] + this.ay[id + 1] - this.ax[id + nx] - this.ay[id])) / h; }
    return out;
  }
  meanB() { const B = this.fieldB(); let s = 0, n = 0; for (const v of B) if (v === v) { s += v; n++; } return n ? s / n : 0; }
  /** Mean of |psi|^2 over the sample, or only over nodes farther than `margin` (in xi) from the edge. */
  meanPsi2(margin = 0) {
    const { nx, ny, h } = this; let s = 0, n = 0, R = 0, cx = 0, cy = 0;
    if (this.shape === 'disc') { R = ((Math.min(nx, ny) - 1) * h) / 2; cx = ((nx - 1) * h) / 2; cy = ((ny - 1) * h) / 2; }
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const id = j * nx + i; if (!this.mask[id]) continue;
      const d = this.shape === 'disc' ? R - Math.hypot(i * h - cx, j * h - cy) : Math.min(i, j, nx - 1 - i, ny - 1 - j) * h; if (d < margin) continue;
      s += this.pr[id] ** 2 + this.pi[id] ** 2; n++;
    }
    return n ? s / n : 0;
  }
  /** Winding number of the order parameter around each plaquette (gauge invariant): n = (sum of link phases + flux) / 2 pi. */
  vortices(): Vortex[] {
    const { nx, ny, h } = this, out: Vortex[] = [], TP = 2 * Math.PI;
    const phx = (id: number) => { const c = this.pr[id + 1], d = this.pi[id + 1], a = h * this.ax[id], u = Math.cos(a), s = Math.sin(a); const re = u * c + s * d, im = u * d - s * c; return Math.atan2(this.pr[id] * im - this.pi[id] * re, this.pr[id] * re + this.pi[id] * im); };
    const phy = (id: number) => { const c = this.pr[id + nx], d = this.pi[id + nx], a = h * this.ay[id], u = Math.cos(a), s = Math.sin(a); const re = u * c + s * d, im = u * d - s * c; return Math.atan2(this.pr[id] * im - this.pi[id] * re, this.pr[id] * re + this.pi[id] * im); };
    for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      const id = j * nx + i; if (!this.pq[id]) continue;
      // around the plaquette: (i,j) -> (i+1,j) -> (i+1,j+1) -> (i,j+1) -> (i,j)
      const sum = phx(id) + phy(id + 1) - phx(id + nx) - phy(id), flux = h * h * ((this.ax[id] + this.ay[id + 1] - this.ax[id + nx] - this.ay[id]) / h);
      const n = Math.round((sum + flux) / TP); if (n !== 0) out.push({ i, j, n });
    }
    return out;
  }
  /** Gibbs free energy per the formula above (per xi^2 times the sample area), in gauge-invariant lattice form. */
  freeEnergy() {
    const { nx, ny, h } = this; let g = 0;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const id = j * nx + i; if (!this.mask[id]) continue; const a = this.pr[id], b = this.pi[id];
      if (this.lx[id]) { const c = this.pr[id + 1], d = this.pi[id + 1], an = h * this.ax[id], u = Math.cos(an), s = Math.sin(an), re = u * c + s * d - a, im = u * d - s * c - b; g += 0.5 * (re * re + im * im); }
      if (this.ly[id]) { const c = this.pr[id + nx], d = this.pi[id + nx], an = h * this.ay[id], u = Math.cos(an), s = Math.sin(an), re = u * c + s * d - a, im = u * d - s * c - b; g += 0.5 * (re * re + im * im); }
      g += 0.25 * (1 - a * a - b * b) ** 2 * h * h;
      if (this.pq[id]) { const bb = (this.kappa * (this.ax[id] + this.ay[id + 1] - this.ax[id + nx] - this.ay[id])) / h - this.H; g += 0.5 * bb * bb * h * h; }
    }
    return g;
  }
  /** Apply the gauge transformation psi -> exp(i chi) psi, A -> A + grad(chi) (chi given per node). */
  gaugeTransform(chi: Float64Array) {
    const { nx, ny, h } = this;
    for (let id = 0; id < nx * ny; id++) { const c = Math.cos(chi[id]), s = Math.sin(chi[id]), a = this.pr[id], b = this.pi[id]; this.pr[id] = c * a - s * b; this.pi[id] = s * a + c * b; }
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const id = j * nx + i; if (i < nx - 1) this.ax[id] += (chi[id + 1] - chi[id]) / h; if (j < ny - 1) this.ay[id] += (chi[id + nx] - chi[id]) / h; }
  }
  /** Total supercurrent along x through the vertical cut between columns i and i + 1 (sum of Im[psi* U psi'] over the links); at rest it equals kappa J. */
  currentX(i: number) {
    const { nx, ny, h } = this; let s = 0;
    for (let j = 0; j < ny; j++) { const id = j * nx + i; if (!this.lx[id]) continue; const a = this.pr[id], b = this.pi[id], c = this.pr[id + 1], d = this.pi[id + 1], u = Math.cos(h * this.ax[id]), v = Math.sin(h * this.ax[id]); s += a * (u * d - v * c) - b * (u * c + v * d); }
    return s;
  }
  /** Number of flux quanta threading the sample at the mean field: <B> Area / (2 pi kappa), area in xi^2. */
  fluxQuanta() { const B = this.fieldB(); let s = 0; for (const v of B) if (v === v) s += v; return (s * this.h * this.h) / (2 * Math.PI * this.kappa); }
  area() { let n = 0; for (let id = 0; id < this.pq.length; id++) n += this.pq[id]; return n * this.h * this.h; }
  /** Total vorticity circulation: sum over plaquettes of the winding numbers. */
  vortexCount() { let s = 0; for (const v of this.vortices()) s += v.n; return s; }
  /** The sum of the boundary link phases that closes the identity (flux + boundary phases) / 2 pi = vortex number (used in checks). */
  boundaryPhaseSum(): number {
    const { nx, ny, h } = this; let s = 0;
    const phase = (id: number, id2: number, a: number) => { const c = this.pr[id2], d = this.pi[id2], u = Math.cos(h * a), v = Math.sin(h * a), re = u * c + v * d, im = u * d - v * c; return Math.atan2(this.pr[id] * im - this.pi[id] * re, this.pr[id] * re + this.pi[id] * im); };
    if (this.shape !== 'rect') return NaN;
    for (let i = 0; i < nx - 1; i++) { s += phase(i, i + 1, this.ax[i]); s -= phase((ny - 1) * nx + i, (ny - 1) * nx + i + 1, this.ax[(ny - 1) * nx + i]); }
    for (let j = 0; j < ny - 1; j++) { s += phase(j * nx + nx - 1, (j + 1) * nx + nx - 1, this.ay[j * nx + nx - 1]); s -= phase(j * nx, (j + 1) * nx, this.ay[j * nx]); }
    return s;
  }
}

// ----- linearised onset of superconductivity: Hc2 -----
/** Smallest eigenvalue of the symmetric tridiagonal matrix (diagonal d, off-diagonal e) by Sturm bisection. */
export function tridiagMinEig(d: number[], e: number[]): number {
  const n = d.length; let lo = Infinity, hi = -Infinity;
  for (let i = 0; i < n; i++) { const r = (i > 0 ? Math.abs(e[i - 1]) : 0) + (i < n - 1 ? Math.abs(e[i]) : 0); lo = Math.min(lo, d[i] - r); hi = Math.max(hi, d[i] + r); }
  const below = (x: number) => { let c = 0, q = d[0] - x; if (q < 0) c++; for (let i = 1; i < n; i++) { q = d[i] - x - (e[i - 1] * e[i - 1]) / (q === 0 ? 1e-300 : q); if (q < 0) c++; } return c; };
  for (let it = 0; it < 200; it++) { const mid = (lo + hi) / 2; if (below(mid) >= 1) hi = mid; else lo = mid; if (hi - lo < 1e-14 * Math.max(1, Math.abs(hi))) break; }
  return (lo + hi) / 2;
}
/** Lowest Landau level on the lattice: the smallest eigenvalue of -(grad - iA)^2 for uniform curl A = b (Landau gauge, Fourier in y). */
export function lowestLandau(b: number, h: number): number {
  const w = Math.max(24, 18 / Math.sqrt(b)), n = Math.round(w / h), x0 = (n / 2) * h, k = b * x0, d: number[] = [], e: number[] = [];
  for (let j = 0; j < n; j++) { const x = j * h; d.push(2 / (h * h) + (2 / (h * h)) * (1 - Math.cos(h * (k - b * x)))); if (j < n - 1) e.push(-1 / (h * h)); }
  return tridiagMinEig(d, e);
}
/** The uniform curl A = b' = B / kappa at which the linearised equation first has a solution (lowest Landau level equals 1), found by bisection. */
export function onsetCurl(h: number): number { let lo = 0.2, hi = 2; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (lowestLandau(m, h) < 1) lo = m; else hi = m; } return (lo + hi) / 2; }
/** Hc2 in units of Hc from the lattice onset (-> sqrt(2) kappa as h -> 0). */
export function hc2Linearised(kappa: number, h = 0.1) { return SQRT2 * kappa * onsetCurl(h); }

// ----- 1D normal-superconducting wall -----
export type Wall = { kappa: number; sigma: number; x: number[]; f: number[]; B: number[]; iterations: number; converged: boolean };
/**
 * Wall between a normal region (left) and a superconducting one (right) at the thermodynamic field H = Hc, for a given kappa.
 * Solves f'' = (A^2 - 1) f + f^3 and kappa^2 A'' = f^2 A (lengths in xi, gauge f real) by implicit pseudo-time relaxation.
 * Returns the wall energy per unit length in units of (Hc^2 / 8 pi) xi; it is positive for kappa < 1/sqrt(2) and negative above.
 */
export function wall1D(kappa: number, dx = 0.05, maxIter = 15000, tol = 1e-12): Wall {
  const Hc = 1 / SQRT2, Ln = 14, Ls = 14 + 12 * Math.max(1, kappa), n = Math.round((Ln + Ls) / dx) + 1, x = Array.from({ length: n }, (_, i) => -Ln + i * dx);
  let f = x.map((v) => (v < 0 ? 0 : Math.tanh(v / SQRT2))), A = x.map((v) => (v > 0 ? -Hc * Math.exp(-v / kappa) : -Hc + (Hc / kappa) * v));
  const dt = 0.3, a = new Float64Array(n), b = new Float64Array(n), c = new Float64Array(n), r = new Float64Array(n), cp = new Float64Array(n), dp = new Float64Array(n);
  const thomas = (out: number[]) => { cp[0] = c[0] / b[0]; dp[0] = r[0] / b[0]; for (let i = 1; i < n; i++) { const m = b[i] - a[i] * cp[i - 1]; cp[i] = c[i] / m; dp[i] = (r[i] - a[i] * dp[i - 1]) / m; } out[n - 1] = dp[n - 1]; for (let i = n - 2; i >= 0; i--) out[i] = dp[i] - cp[i] * out[i + 1]; };
  const ih2 = 1 / (dx * dx); let it = 0, conv = false; const fn = new Array<number>(n), An = new Array<number>(n);
  for (; it < maxIter; it++) {
    // f: (1 - dt D2 + dt A^2) f' = f + dt (f - f^3), Dirichlet f = 0 (left), 1 (right)
    for (let i = 0; i < n; i++) { a[i] = -dt * ih2; c[i] = -dt * ih2; b[i] = 1 + 2 * dt * ih2 + dt * A[i] * A[i]; r[i] = f[i] + dt * (f[i] - f[i] ** 3); }
    b[0] = 1; c[0] = 0; r[0] = 0; a[n - 1] = 0; b[n - 1] = 1; r[n - 1] = 1; thomas(fn);
    // A: (1 - dt kappa^2 D2 + dt f^2) A' = A, Neumann A' = H/kappa on the left, A = 0 on the right
    const kk = kappa * kappa;
    for (let i = 0; i < n; i++) { a[i] = -dt * kk * ih2; c[i] = -dt * kk * ih2; b[i] = 1 + 2 * dt * kk * ih2 + dt * fn[i] * fn[i]; r[i] = A[i]; }
    c[0] = -2 * dt * kk * ih2; r[0] = A[0] - (2 * dt * kk * (Hc / kappa)) / dx; a[n - 1] = 0; b[n - 1] = 1; r[n - 1] = 0; thomas(An);
    let dm = 0; for (let i = 0; i < n; i++) { dm = Math.max(dm, Math.abs(fn[i] - f[i]), Math.abs(An[i] - A[i])); }
    f = fn.slice(); A = An.slice(); if (dm < tol) { conv = true; break; }
  }
  // wall energy: integral of (g - 1/4), trapezoid
  const B = new Array<number>(n); for (let i = 0; i < n; i++) { const i0 = Math.max(0, i - 1), i1 = Math.min(n - 1, i + 1); B[i] = (kappa * (A[i1] - A[i0])) / ((i1 - i0) * dx); }
  let sg = 0;
  for (let i = 0; i < n; i++) {
    const i0 = Math.max(0, i - 1), i1 = Math.min(n - 1, i + 1), fp = (f[i1] - f[i0]) / ((i1 - i0) * dx);
    const g = 0.5 * fp * fp + 0.5 * A[i] * A[i] * f[i] * f[i] + 0.25 * (1 - f[i] * f[i]) ** 2 + 0.5 * (B[i] - Hc) ** 2 - 0.25;
    sg += g * dx * (i === 0 || i === n - 1 ? 0.5 : 1);
  }
  return { kappa, sigma: 4 * sg, x, f, B: B.map((v) => v * SQRT2), iterations: it, converged: conv };
}
/** Wall energy with the grid error removed: the error falls as dx^2, so combine the solutions at dx and dx/2 (Richardson). */
export function wallSigma(kappa: number, dx = 0.05) { const a = wall1D(kappa, dx).sigma, b = wall1D(kappa, dx / 2).sigma; return (4 * b - a) / 3; }
/** The kappa at which the wall energy changes sign (bisection on wallSigma); -> 1/sqrt(2) = 0.7071. */
export function kappaCritical(lo = 0.4, hi = 1.2, dx = 0.1) { for (let i = 0; i < 26; i++) { const m = (lo + hi) / 2; if (wallSigma(m, dx) > 0) lo = m; else hi = m; } return (lo + hi) / 2; }

// ----- reading a field sweep -----
/** Linear extrapolation of the interior |psi|^2 to zero on the up-sweep: the bulk upper critical field Hc2 (in simulation units H0). */
export function estimateHc2(H: number[], psi2: number[]): number {
  const m = Math.max(...psi2); if (!(m > 0.02)) return NaN;
  const pts: [number, number][] = []; for (let i = 0; i < H.length; i++) if (psi2[i] > 0.08 * m && psi2[i] < 0.6 * m && H[i] > H[psi2.indexOf(m)]) pts.push([H[i], psi2[i]]);
  if (pts.length < 2) return NaN;
  const n = pts.length, sx = pts.reduce((a, p) => a + p[0], 0), sy = pts.reduce((a, p) => a + p[1], 0), sxx = pts.reduce((a, p) => a + p[0] * p[0], 0), sxy = pts.reduce((a, p) => a + p[0] * p[1], 0), den = n * sxx - sx * sx;
  if (Math.abs(den) < 1e-14) return NaN; const slope = (n * sxy - sx * sy) / den, icpt = (sy - slope * sx) / n; return slope < 0 ? -icpt / slope : NaN;
}

// ---------------------------------------------------------------- superheating field of the Meissner state (static, 1D)
// Real order parameter f(x) and vector potential A(x) in a half space x > 0 with the field H applied at the surface (units as above, lengths in xi):
//   f'' = A^2 f - (1 - f^2) f,    kappa^2 A'' = f^2 A,    f'(0) = 0,  kappa A'(0) = H,  f -> 1, A -> 0 deep inside.
// For H below the superheating field H_sh there are two such solutions; they merge (a fold) at H_sh and none exists above. The fold gives the limit of
// stability to perturbations that are uniform along the surface. For kappa above about 1.1 perturbations that vary along the surface destabilise the
// Meissner state a little earlier (Kramer 1968), so the value is then an upper bound.
export type Meissner = { H: number; f: number[]; A: number[]; x: number[]; f0: number; converged: boolean };

/** Newton solution of the Meissner profile at field H (units H0 = sqrt 2 Hc), optionally starting from a previous profile on the same grid. */
export function meissnerState(kappa: number, H: number, opt: { h?: number; L?: number; guess?: { f: number[]; A: number[] } } = {}): Meissner {
  const h = opt.h ?? Math.min(0.05, kappa / 40), L = opt.L ?? Math.max(14, 12 * kappa), N = Math.round(L / h), x = Array.from({ length: N + 1 }, (_, i) => i * h);
  let f = opt.guess ? opt.guess.f.slice() : x.map(() => 1), A = opt.guess ? opt.guess.A.slice() : x.map((xx) => -H * Math.exp(-xx / kappa));
  const k2 = kappa * kappa, n = N; // unknowns i = 0 .. n-1 (f_n = 1, A_n = 0 fixed)
  let converged = false;
  for (let it = 0; it < 60; it++) {
    // residuals and block-tridiagonal Jacobian
    const Rf = new Array(n), Ra = new Array(n), D = new Array(n), Lo = new Array(n), Up = new Array(n);
    let res = 0;
    for (let i = 0; i < n; i++) {
      const fm = i === 0 ? f[1] : f[i - 1], fp = f[i + 1], am = i === 0 ? A[1] - (2 * h * H) / kappa : A[i - 1], ap = A[i + 1];
      Rf[i] = (fp - 2 * f[i] + fm) / (h * h) - A[i] * A[i] * f[i] + f[i] - f[i] ** 3;
      Ra[i] = (k2 * (ap - 2 * A[i] + am)) / (h * h) - f[i] * f[i] * A[i];
      res = Math.max(res, Math.abs(Rf[i]), Math.abs(Ra[i]));
      D[i] = [[-2 / (h * h) - A[i] * A[i] + 1 - 3 * f[i] * f[i], -2 * A[i] * f[i]], [-2 * f[i] * A[i], (-2 * k2) / (h * h) - f[i] * f[i]]];
      Lo[i] = [[1 / (h * h), 0], [0, k2 / (h * h)]]; Up[i] = [[1 / (h * h), 0], [0, k2 / (h * h)]];
      if (i === 0) Up[i] = [[2 / (h * h), 0], [0, (2 * k2) / (h * h)]];
    }
    if (res < 1e-10) { converged = true; break; }
    // block Thomas: solve J d = -R
    const inv2 = (m: number[][]) => { const d = m[0][0] * m[1][1] - m[0][1] * m[1][0]; return [[m[1][1] / d, -m[0][1] / d], [-m[1][0] / d, m[0][0] / d]]; };
    const mm = (a: number[][], b: number[][]) => [[a[0][0] * b[0][0] + a[0][1] * b[1][0], a[0][0] * b[0][1] + a[0][1] * b[1][1]], [a[1][0] * b[0][0] + a[1][1] * b[1][0], a[1][0] * b[0][1] + a[1][1] * b[1][1]]];
    const mv = (a: number[][], v: number[]) => [a[0][0] * v[0] + a[0][1] * v[1], a[1][0] * v[0] + a[1][1] * v[1]];
    const Cp: number[][][] = new Array(n), dp: number[][] = new Array(n);
    let Di = inv2(D[0]); Cp[0] = mm(Di, Up[0]); dp[0] = mv(Di, [-Rf[0], -Ra[0]]);
    for (let i = 1; i < n; i++) {
      const lc = mm(Lo[i], Cp[i - 1]), Dm = [[D[i][0][0] - lc[0][0], D[i][0][1] - lc[0][1]], [D[i][1][0] - lc[1][0], D[i][1][1] - lc[1][1]]]; Di = inv2(Dm);
      const ld = mv(Lo[i], dp[i - 1]); dp[i] = mv(Di, [-Rf[i] - ld[0], -Ra[i] - ld[1]]); Cp[i] = mm(Di, Up[i]);
    }
    const d: number[][] = new Array(n); d[n - 1] = dp[n - 1];
    for (let i = n - 2; i >= 0; i--) { const t = mv(Cp[i], d[i + 1]); d[i] = [dp[i][0] - t[0], dp[i][1] - t[1]]; }
    let step = 1; for (let i = 0; i < n; i++) if (f[i] + d[i][0] < 0) step = Math.min(step, (0.5 * f[i]) / Math.abs(d[i][0] || 1e-30));
    for (let i = 0; i < n; i++) { f[i] += step * d[i][0]; A[i] += step * d[i][1]; }
  }
  f[n] = 1; A[n] = 0;
  return { H, f, A, x, f0: f[0], converged: converged && f.every((v) => Number.isFinite(v) && v > 0.01) };
}

/** Superheating field H_sh / Hc of the Meissner state: raise H in small steps from H = 0.3 Hc, following the solution, then bisect on the fold. */
export function superheatingField(kappa: number, opt: { h?: number; tol?: number } = {}): { Hsh: number; f0: number; steps: number } {
  const tol = opt.tol ?? 1e-5, Hc = 1 / SQRT2, h = opt.h;
  let lo = 0.3 * Hc, sol = meissnerState(kappa, lo, { h });
  if (!sol.converged) return { Hsh: NaN, f0: NaN, steps: 0 };
  let dH = 0.1 * Hc, steps = 0, hi = NaN;
  while (steps < 400) {
    const t = meissnerState(kappa, lo + dH, { h, guess: sol }); steps++;
    if (t.converged) { lo += dH; sol = t; if (lo > 60 * Hc) return { Hsh: NaN, f0: NaN, steps }; } else { if (dH < tol * Hc) break; dH /= 2; hi = lo + dH * 2; }
  }
  void hi;
  return { Hsh: lo / Hc, f0: sol.f0, steps };
}

/** Asymptotic formulas for H_sh / Hc: kappa << 1 gives 2^(-1/4) / sqrt(kappa); kappa >> 1 gives sqrt(5)/3 = 0.745 (Galaiko 1966, Kramer 1968, Parr 1976; Transtrum, Catelani and Sethna 2011). */
export const superheatingSmallKappa = (kappa: number) => Math.pow(2, -0.25) / Math.sqrt(kappa);
export const superheatingLargeKappa = () => Math.sqrt(5) / 3;

// ----- superheating field of the MeissnerHalf state (half-space, field parallel to the surface) -----
// Transtrum, Catelani and Sethna, PRB 83, 094505 (2011), arXiv 1008.4553. Here lengths are in lambda and fields in sqrt(2) Hc:
//   f''/kappa^2 = f^3 - f + q^2 f,  q'' = f^2 q,  f'(0) = 0, q'(0) = H, f -> 1 and q -> 0 deep inside.
// The MeissnerHalf state is followed from H = 0 by fixing the surface value f(0) = f0 (which passes smoothly through the fold of
// H), and its stability is the sign of the second variation for perturbations ~ cos(k y) along the surface. With the
// transverse current eliminated it is, per unit area,
//   (1/kappa^2)(df'^2 + k^2 df^2) + (q^2 + 3f^2 - 1) df^2 + 4 f q df dq + f^2 dq^2 + f^2/(f^2 + k^2) dq'^2,
// whose lowest eigenvalue first reaches zero at Hs: at k = 0 for kappa < 1.15, at k > 0 above (Transtrum et al.).

/** Solve A x = b in place for a band matrix (kl sub- and ku super-diagonals) with partial pivoting. a[i][j] holds A(i, j) for |i - j| within the band. */
function bandSolve(n: number, kl: number, ku: number, get: (i: number, j: number) => number, b: Float64Array): Float64Array {
  const w = 2 * kl + ku + 1, M = new Float64Array(n * w), off = kl + ku; // row i stores columns i - kl .. i + kl + ku at index j - i + kl
  const at = (i: number, j: number) => i * w + (j - i + kl);
  for (let i = 0; i < n; i++) for (let j = Math.max(0, i - kl); j <= Math.min(n - 1, i + ku); j++) M[at(i, j)] = get(i, j);
  for (let k = 0; k < n; k++) {
    let p = k, big = Math.abs(M[at(k, k)]); for (let i = k + 1; i <= Math.min(n - 1, k + kl); i++) { const v = Math.abs(M[at(i, k)]); if (v > big) { big = v; p = i; } }
    const last = Math.min(n - 1, k + off);
    if (p !== k) { for (let j = k; j <= last; j++) { const t = M[at(k, j)]; M[at(k, j)] = M[at(p, j)]; M[at(p, j)] = t; } const t = b[k]; b[k] = b[p]; b[p] = t; }
    const d = M[at(k, k)]; if (d === 0) throw new Error('singular');
    for (let i = k + 1; i <= Math.min(n - 1, k + kl); i++) { const m = M[at(i, k)] / d; if (m === 0) continue; for (let j = k; j <= last; j++) M[at(i, j)] -= m * M[at(k, j)]; b[i] -= m * b[k]; }
  }
  const x = new Float64Array(n);
  for (let i = n - 1; i >= 0; i--) { let s = b[i]; for (let j = i + 1; j <= Math.min(n - 1, i + off); j++) s -= M[at(i, j)] * x[j]; x[i] = s / M[at(i, i)]; }
  return x;
}
/** Number of negative eigenvalues of a symmetric band matrix (half-bandwidth m), by LDL^T without pivoting (Sylvester's law of inertia). */
function negCount(n: number, m: number, get: (i: number, j: number) => number): number {
  const w = m + 1, L = new Float64Array(n * w), D = new Float64Array(n); // L[i*w + (i-j)] for j in i-m..i
  let neg = 0;
  for (let i = 0; i < n; i++) {
    for (let j = Math.max(0, i - m); j <= i; j++) {
      let s = get(i, j); for (let k = Math.max(0, i - m, j - m); k < j; k++) s -= L[i * w + (i - k)] * L[j * w + (j - k)] * D[k];
      if (j < i) L[i * w + (i - j)] = s / D[j]; else { D[i] = Math.abs(s) < 1e-300 ? 1e-300 : s; L[i * w] = 1; if (D[i] < 0) neg++; }
    }
  }
  return neg;
}
export type MeissnerHalf = { kappa: number; dx: number; f: Float64Array; q: Float64Array; H: number; ok: boolean };
function halfGrid(kappa: number, fine = 1) { const dx = Math.min(0.04, 0.15 / kappa) / fine, L = 10 * Math.max(1, 1 / kappa), n = Math.round(L / dx) + 1; return { dx, n }; }
/** MeissnerHalf state with surface order parameter f0, by Newton's method from the guess st (changed in place). Returns H in units of Hc. */
function halfStep(st: MeissnerHalf, f0: number): boolean {
  const { kappa, dx, f, q } = st, N = f.length, k2 = kappa * kappa, h2 = 1 / (dx * dx), n = 2 * (N - 1);
  f[0] = f0;
  for (let it = 0; it < 60; it++) {
    // unknowns (f_i, q_i) for i = 0 .. N-2 at 2i, 2i+1; node N-1 is fixed (f = 1, q = 0). Rows: 2i = F_i, 2i+1 = G_i (row 1 = f_0 - f0).
    const fv = (i: number) => (i < 0 ? f[1] : i >= N - 1 ? 1 : f[i]), qv = (i: number) => (i >= N - 1 ? 0 : q[i]);
    const R = new Float64Array(n);
    for (let i = 0; i < N - 1; i++) {
      R[2 * i] = -((fv(i - 1) - 2 * f[i] + fv(i + 1)) * h2 - k2 * (f[i] ** 3 - f[i] + q[i] * q[i] * f[i]));
      R[2 * i + 1] = i === 0 ? -(f[0] - f0) : -((qv(i - 1) - 2 * q[i] + qv(i + 1)) * h2 - f[i] * f[i] * q[i]);
    }
    const get = (r: number, c: number) => {
      const i = r >> 1, j = c >> 1, cf = (c & 1) === 0;
      if ((r & 1) === 0) { // F_i
        if (cf) { if (j === i) return -2 * h2 - k2 * (3 * f[i] * f[i] - 1 + q[i] * q[i]); if (j === i + 1) return i === 0 ? 2 * h2 : h2; if (j === i - 1) return h2; return 0; }
        return j === i ? -2 * k2 * q[i] * f[i] : 0;
      }
      if (i === 0) return c === 0 ? 1 : 0;
      if (!cf) { if (j === i) return -2 * h2 - f[i] * f[i]; if (j === i - 1 || j === i + 1) return h2; return 0; }
      return j === i ? -2 * f[i] * q[i] : 0;
    };
    let d: Float64Array; try { d = bandSolve(n, 3, 3, get, R); } catch { return false; }
    let mx = 0; for (let i = 0; i < N - 1; i++) { f[i] += d[2 * i]; q[i] += d[2 * i + 1]; mx = Math.max(mx, Math.abs(d[2 * i]), Math.abs(d[2 * i + 1])); }
    if (!Number.isFinite(mx)) return false;
    if (mx < 1e-11) { st.H = Math.abs((q[1] - q[0]) / dx - (dx * f0 * f0 * q[0]) / 2) * SQRT2; return true; }
  }
  return false;
}
/** Number of negative modes of the second variation at wavenumber k (in 1/lambda), shifted by sigma. */
function negModes(st: MeissnerHalf, k: number, sigma = 0): number {
  const { kappa, dx, f, q } = st, n = f.length - 1, k2 = kappa * kappa;
  const w = (i: number) => (i === 0 ? dx / 2 : dx), c = (i: number) => { const m = (f[i] + f[i + 1]) / 2, m2 = m * m; return m2 / (m2 + k * k); };
  const get = (r: number, s: number) => {
    if (s > r) { const t = r; r = s; s = t; }
    const i = r >> 1, j = s >> 1, fr = (r & 1) === 0, fs = (s & 1) === 0;
    if (i === j) {
      if (r === s) {
        if (fr) return w(i) * (q[i] * q[i] + 3 * f[i] * f[i] - 1 + (k * k) / k2 - sigma) + (1 / k2 / dx) * (i > 0 ? 2 : 1);
        return w(i) * (f[i] * f[i] - sigma) + (c(i) + (i > 0 ? c(i - 1) : 0)) / dx;
      }
      return w(i) * 2 * f[i] * q[i];
    }
    if (i === j + 1 && fr === fs) return fr ? -1 / k2 / dx : -c(j) / dx;
    return 0;
  };
  return negCount(2 * n, 3, get);
}
/** Lowest eigenvalue of the second variation at wavenumber k (bisection on the inertia), per unit weight. */
export function lowestMode(st: MeissnerHalf, k: number, lo = -2, hi = 2): number {
  for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (negModes(st, k, m) > 0) hi = m; else lo = m; }
  return (lo + hi) / 2;
}
export type SuperheatingStable = { kappa: number; Hs: number; kc: number; f0: number; branch: { f0: number; H: number }[]; fit: number; state: MeissnerHalf };
/** Fits of Transtrum et al. (2011), in units of Hc: Dolgert's Pade form below kappa_c = 1.1495, sqrt(10)/6 + 0.3852/sqrt(kappa) above (in sqrt(2) Hc). */
export function superheatingFit(kappa: number): number {
  const v = kappa < 1.1495 ? 2 ** -0.75 / Math.sqrt(kappa) * (1 + 4.6825120 * kappa + 3.3478315 * kappa * kappa) / (1 + 4.0195994 * kappa + 1.0005712 * kappa * kappa) : Math.sqrt(10) / 6 + 0.3852 / Math.sqrt(kappa);
  return v * SQRT2;
}
/**
 * Static superheating field Hs (units of Hc) of a semi-infinite superconductor with GL parameter kappa (0.05 to 50): the field
 * at which the MeissnerHalf state first becomes unstable, with the critical wavenumber kc along the surface (1/lambda; 0 = 1D),
 * and the branch H(f0) followed up to the instability. fine > 1 refines the grid (dx / fine).
 */
export function superheatingStable(kappa: number, fine = 1): SuperheatingStable {
  if (!(kappa >= 0.05 && kappa <= 50)) throw new Error('Use kappa from 0.05 to 50.');
  const { dx, n } = halfGrid(kappa, fine), f = new Float64Array(n).fill(1), q = new Float64Array(n);
  for (let i = 0; i < n; i++) q[i] = 0.02 * Math.exp(-i * dx);
  const st: MeissnerHalf = { kappa, dx, f, q, H: 0, ok: true };
  const ks = [0, ...Array.from({ length: 16 }, (_, i) => 0.05 * Math.pow((3 * Math.sqrt(kappa) + 3) / 0.05, i / 15))];
  const unstable = () => { for (const k of ks) if (negModes(st, k) > 0) return true; return false; };
  const branch: { f0: number; H: number }[] = []; let good: { f: Float64Array; q: Float64Array; f0: number } | null = null, bad = NaN;
  for (let f0 = 0.995; f0 > 0.01; f0 -= 0.01) {
    if (!halfStep(st, f0)) break;
    branch.push({ f0, H: st.H });
    if (unstable()) { bad = f0; break; }
    good = { f: f.slice(), q: q.slice(), f0 };
  }
  if (!good || !Number.isFinite(bad)) throw new Error('Could not follow the MeissnerHalf state to its instability.');
  let lo = good.f0, hi = bad; // lo stable, hi unstable (f0 decreases as H grows)
  for (let it = 0; it < 14; it++) {
    const m = (lo + hi) / 2; f.set(good.f); q.set(good.q);
    if (!halfStep(st, m)) { hi = m; continue; }
    if (unstable()) hi = m; else { lo = m; good = { f: f.slice(), q: q.slice(), f0: m }; }
  }
  f.set(good.f); q.set(good.q); halfStep(st, good.f0);
  // critical wavenumber: the k with the lowest mode at threshold (golden search around the best grid value)
  let kb = 0, eb = Infinity; for (const k of ks) { const e = lowestMode(st, k); if (e < eb) { eb = e; kb = k; } }
  if (kb > 0) { let a = kb / 1.6, b = kb * 1.6; for (let i = 0; i < 25; i++) { const m1 = a + 0.382 * (b - a), m2 = a + 0.618 * (b - a); if (lowestMode(st, m1) < lowestMode(st, m2)) b = m2; else a = m1; } kb = (a + b) / 2; }
  return { kappa, Hs: st.H, kc: kb, f0: good.f0, branch, fit: superheatingFit(kappa), state: st };
}
