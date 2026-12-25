// SPH simulator: smoothed-particle hydrodynamics in 1, 2 and 3 dimensions. Kernels (cubic and quintic B-spline, Wendland C2, Gaussian),
// a weakly compressible 2D dam break (Tait equation of state, Monaghan artificial viscosity, dynamic boundary particles), a 1D Sod shock
// tube with variable smoothing length and artificial conduction, and a self-gravitating Lane-Emden polytrope with spline-softened gravity.
// Plain TypeScript, no DOM. References: Monaghan (1992, 2005), Price (2012), Crespo et al. (2007), Springel (2010).

// ---------------------------------------------------------------- kernels
export type KernelId = 'cubic' | 'quintic' | 'wendland' | 'gaussian';
export type Kernel = { id: KernelId; name: string; /** support radius in units of h */ kappa: number; sigma: (d: number) => number; f: (q: number) => number; df: (q: number) => number };
const pw = Math.pow;
export const KERNELS: Record<KernelId, Kernel> = {
  cubic: { id: 'cubic', name: 'Cubic spline (M4)', kappa: 2, sigma: (d) => [0, 2 / 3, 10 / (7 * Math.PI), 1 / Math.PI][d],
    f: (q) => (q < 1 ? 1 - 1.5 * q * q + 0.75 * q * q * q : q < 2 ? 0.25 * pw(2 - q, 3) : 0),
    df: (q) => (q < 1 ? -3 * q + 2.25 * q * q : q < 2 ? -0.75 * (2 - q) * (2 - q) : 0) },
  quintic: { id: 'quintic', name: 'Quintic spline (M6)', kappa: 3, sigma: (d) => [0, 1 / 120, 7 / (478 * Math.PI), 1 / (120 * Math.PI)][d],
    f: (q) => (q < 1 ? pw(3 - q, 5) - 6 * pw(2 - q, 5) + 15 * pw(1 - q, 5) : q < 2 ? pw(3 - q, 5) - 6 * pw(2 - q, 5) : q < 3 ? pw(3 - q, 5) : 0),
    df: (q) => (q < 1 ? -5 * pw(3 - q, 4) + 30 * pw(2 - q, 4) - 75 * pw(1 - q, 4) : q < 2 ? -5 * pw(3 - q, 4) + 30 * pw(2 - q, 4) : q < 3 ? -5 * pw(3 - q, 4) : 0) },
  wendland: { id: 'wendland', name: 'Wendland C2', kappa: 2, sigma: (d) => [0, 3 / 4, 7 / (4 * Math.PI), 21 / (16 * Math.PI)][d],
    f: (q) => (q < 2 ? pw(1 - q / 2, 4) * (1 + 2 * q) : 0),
    df: (q) => (q < 2 ? -5 * q * pw(1 - q / 2, 3) : 0) },
  gaussian: { id: 'gaussian', name: 'Gaussian (cut at 3h)', kappa: 3, sigma: (d) => 1 / pw(Math.PI, d / 2),
    f: (q) => (q < 3 ? Math.exp(-q * q) : 0),
    df: (q) => (q < 3 ? -2 * q * Math.exp(-q * q) : 0) },
};
/** W(r, h) in d dimensions. */
export const kernelW = (k: Kernel, d: number, r: number, h: number) => (k.sigma(d) / pw(h, d)) * k.f(r / h);
/** dW/dr (negative): the gradient is dW/dr times the unit vector from j to i. */
export const kernelDW = (k: Kernel, d: number, r: number, h: number) => (k.sigma(d) / pw(h, d + 1)) * k.df(r / h);

// ---------------------------------------------------------------- neighbour search
/** Pairs i < j closer than max(s_i, s_j) (support radii), found with a uniform grid. Returned as a flat list. */
export function neighbourPairs(pos: Float64Array, n: number, dim: number, support: Float64Array): { a: Int32Array; b: Int32Array; count: number } {
  let smax = 0; for (let i = 0; i < n; i++) smax = Math.max(smax, support[i]);
  const lo = [0, 0, 0], hi = [0, 0, 0];
  for (let k = 0; k < dim; k++) { lo[k] = Infinity; hi[k] = -Infinity; for (let i = 0; i < n; i++) { const v = pos[i * dim + k]; if (v < lo[k]) lo[k] = v; if (v > hi[k]) hi[k] = v; } }
  const nc = [1, 1, 1]; let cs = smax;
  for (let tries = 0; tries < 20; tries++) { let tot = 1; for (let k = 0; k < dim; k++) { nc[k] = Math.max(1, Math.floor((hi[k] - lo[k]) / cs) + 1); tot *= nc[k]; } if (tot <= 4e6) break; cs *= 1.5; }
  const ncell = nc[0] * nc[1] * nc[2], head = new Int32Array(ncell).fill(-1), next = new Int32Array(n), cell = new Int32Array(n);
  for (let i = 0; i < n; i++) { let c = 0, m = 1; for (let k = 0; k < dim; k++) { const ix = Math.min(nc[k] - 1, Math.max(0, Math.floor((pos[i * dim + k] - lo[k]) / cs))); c += ix * m; m *= nc[k]; } cell[i] = c; next[i] = head[c]; head[c] = i; }
  let cap = Math.max(1024, n * 16), A = new Int32Array(cap), B = new Int32Array(cap), cnt = 0;
  const push = (i: number, j: number) => { if (cnt === cap) { cap *= 2; const A2 = new Int32Array(cap), B2 = new Int32Array(cap); A2.set(A); B2.set(B); A = A2; B = B2; } A[cnt] = i; B[cnt] = j; cnt++; };
  for (let i = 0; i < n; i++) {
    const c = cell[i], cx = c % nc[0], cy = dim > 1 ? Math.floor(c / nc[0]) % nc[1] : 0, cz = dim > 2 ? Math.floor(c / (nc[0] * nc[1])) : 0;
    for (let dz = dim > 2 ? -1 : 0; dz <= (dim > 2 ? 1 : 0); dz++) for (let dy = dim > 1 ? -1 : 0; dy <= (dim > 1 ? 1 : 0); dy++) for (let dx = -1; dx <= 1; dx++) {
      const x = cx + dx, y = cy + dy, z = cz + dz; if (x < 0 || x >= nc[0] || y < 0 || y >= nc[1] || z < 0 || z >= nc[2]) continue;
      for (let j = head[x + nc[0] * (y + nc[1] * z)]; j >= 0; j = next[j]) {
        if (j <= i) continue;
        let r2 = 0; for (let k = 0; k < dim; k++) { const d = pos[i * dim + k] - pos[j * dim + k]; r2 += d * d; }
        const s = Math.max(support[i], support[j]); if (r2 < s * s) push(i, j);
      }
    }
  }
  return { a: A, b: B, count: cnt };
}

/** Density by summation, rho_i = sum_j m_j W(|r_i - r_j|, h_i), for tests and for the 1D and 3D codes. */
export function densitySum(pos: Float64Array, n: number, dim: number, m: Float64Array | number[], h: Float64Array | number[], k: Kernel): Float64Array {
  const sup = new Float64Array(n); for (let i = 0; i < n; i++) sup[i] = k.kappa * h[i];
  const P = neighbourPairs(pos, n, dim, sup), rho = new Float64Array(n);
  for (let i = 0; i < n; i++) rho[i] = m[i] * kernelW(k, dim, 0, h[i]);
  for (let p = 0; p < P.count; p++) {
    const i = P.a[p], j = P.b[p]; let r2 = 0; for (let c = 0; c < dim; c++) { const d = pos[i * dim + c] - pos[j * dim + c]; r2 += d * d; }
    const r = Math.sqrt(r2);
    if (r < sup[i]) rho[i] += m[j] * kernelW(k, dim, r, h[i]);
    if (r < sup[j]) rho[j] += m[i] * kernelW(k, dim, r, h[j]);
  }
  return rho;
}

// ---------------------------------------------------------------- Lane-Emden polytrope
export type LaneEmden = { n: number; xi1: number; omega: number; rhoRatio: number; xi: number[]; theta: number[]; dtheta: number[]; massFrac: number[] };
/** Solve theta'' + (2/xi) theta' + theta^n = 0 from the centre to the first zero (RK4), for 0 <= n < 5. */
export function laneEmden(n: number): LaneEmden {
  const f = (x: number, y: number, z: number): [number, number] => [z, -2 * z / x - Math.pow(Math.max(y, 0), n)];
  let x = 1e-4, y = 1 - (x * x) / 6 + (n * pw(x, 4)) / 120, z = -x / 3 + (n * pw(x, 3)) / 30;
  const xi = [0, x], th = [1, y], dth = [0, z], h = 1e-3;
  for (let it = 0; it < 2e6 && y > 0; it++) {
    const [a1, b1] = f(x, y, z), [a2, b2] = f(x + h / 2, y + (h / 2) * a1, z + (h / 2) * b1), [a3, b3] = f(x + h / 2, y + (h / 2) * a2, z + (h / 2) * b2), [a4, b4] = f(x + h, y + h * a3, z + h * b3);
    const yn = y + (h / 6) * (a1 + 2 * a2 + 2 * a3 + a4), zn = z + (h / 6) * (b1 + 2 * b2 + 2 * b3 + b4);
    if (yn <= 0) { // locate the zero by a secant step on the last interval
      const t = y / (y - yn), xz = x + t * h, zz = z + t * (zn - z); x = xz; y = 0; z = zz; xi.push(x); th.push(0); dth.push(z); break;
    }
    x += h; y = yn; z = zn; if (it % 10 === 9) { xi.push(x); th.push(y); dth.push(z); }
  }
  const xi1 = xi[xi.length - 1], d1 = dth[dth.length - 1], omega = -xi1 * xi1 * d1;
  return { n, xi1, omega, rhoRatio: xi1 / (3 * -d1), xi, theta: th, dtheta: dth, massFrac: xi.map((s, i) => (s * s * -dth[i]) / omega) };
}
const lerpAt = (xs: number[], ys: number[], x: number) => { let lo = 0, hi = xs.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (xs[m] <= x) lo = m; else hi = m; } const t = (x - xs[lo]) / (xs[hi] - xs[lo] || 1); return ys[lo] + t * (ys[hi] - ys[lo]); };
/** Density of the polytrope at radius r for total mass M and radius R (units with G given). Returns rho, K and the central density. */
export function polytropeScale(le: LaneEmden, M: number, R: number, G: number) {
  const alpha = R / le.xi1, rhoc = M / (4 * Math.PI * pw(alpha, 3) * le.omega), K = (4 * Math.PI * G * alpha * alpha * pw(rhoc, 1 - 1 / le.n)) / (le.n + 1);
  const rho = (r: number) => rhoc * pw(Math.max(0, lerpAt(le.xi, le.theta, Math.min(le.xi1, (r / R) * le.xi1))), le.n);
  const massWithin = (r: number) => M * lerpAt(le.xi, le.massFrac, Math.min(le.xi1, (r / R) * le.xi1));
  const radiusOfMassFraction = (fr: number) => { if (fr <= 0) return 0; if (fr >= 1) return R; return (lerpAt(le.massFrac, le.xi, fr) / le.xi1) * R; };
  return { alpha, rhoc, K, rho, massWithin, radiusOfMassFraction, W: (-3 * G * M * M) / ((5 - le.n) * R) };
}

// ---------------------------------------------------------------- softened gravity (Price and Monaghan 2007, cubic spline)
/** Force kernel: g = -G m f(q) / h^2 along r-hat, with f -> 1/q^2 for q >= 2. */
export const gravityF = (q: number) => (q < 1 ? (4 / 3) * q - (6 / 5) * pw(q, 3) + 0.5 * pw(q, 4) : q < 2 ? (8 / 3) * q - 3 * q * q + (6 / 5) * pw(q, 3) - pw(q, 4) / 6 - 1 / (15 * q * q) : 1 / (q * q));
/** Potential kernel: phi = -G m psi(q) / h, with psi -> 1/q for q >= 2. */
export const gravityPsi = (q: number) => (q < 1 ? 7 / 5 - (2 / 3) * q * q + 0.3 * pw(q, 4) - 0.1 * pw(q, 5) : q < 2 ? 8 / 5 - (4 / 3) * q * q + pw(q, 3) - 0.3 * pw(q, 4) + pw(q, 5) / 30 - 1 / (15 * q) : 1 / q);

// ---------------------------------------------------------------- 2D dam break (weakly compressible SPH)
export type DamSetup = { nw: number; heightRatio: number; tankRatio: number; alpha: number; kernel: KernelId; g?: number; a?: number; rho0?: number };
export type Snapshot = { x: Float64Array; y: Float64Array; speed: Float64Array; p: Float64Array; wall: Uint8Array; n: number; t: number };
export class DamBreak {
  readonly d = 2; n = 0; nFluid = 0; dp: number; h: number; m: number; c0: number; B: number; g: number; rho0: number; a: number; H: number; L: number; Ht: number;
  pos: Float64Array; vel: Float64Array; rho: Float64Array; wall: Uint8Array; acc: Float64Array; drho: Float64Array; t = 0; steps = 0; k: Kernel; alpha: number;
  front: { t: number; z: number }[] = []; energy: { t: number; ek: number; ep: number }[] = [];
  constructor(S: DamSetup) {
    this.g = S.g ?? 9.81; this.a = S.a ?? 1; this.rho0 = S.rho0 ?? 1000; this.k = KERNELS[S.kernel]; this.alpha = S.alpha;
    const a = this.a, nw = S.nw; this.dp = a / nw; this.H = S.heightRatio * a; this.L = S.tankRatio * a; this.Ht = Math.max(3 * a, 1.3 * this.H);
    // sound speed: 10 x the dry-bed front speed 2 sqrt(gH), as in Ren et al. (2023) and Zhang et al. (2024)
    this.h = 1.3 * this.dp; this.m = this.rho0 * this.dp * this.dp; this.c0 = 10 * 2 * Math.sqrt(this.g * this.H); this.B = (this.c0 * this.c0 * this.rho0) / 7;
    const dp = this.dp, xs: number[] = [], rs: number[] = [], ws: number[] = [], nh = Math.round(S.heightRatio * nw);
    for (let i = 0; i < nw; i++) for (let j = 0; j < nh; j++) { const x = dp * (i + 0.5), y = dp * (j + 0.5); xs.push(x, y); ws.push(0); const pH = this.rho0 * this.g * (this.H - y); rs.push(this.rho0 * Math.pow(1 + Math.max(0, pH) / this.B, 1 / 7)); }
    this.nFluid = ws.length;
    const nx = Math.round(this.L / dp), ny = Math.round(this.Ht / dp);
    for (let l = 0; l < 3; l++) {
      for (let i = -3; i < nx + 3; i++) { xs.push(dp * (i + 0.5), -dp * (l + 0.5)); rs.push(this.rho0); ws.push(1); }
      for (let j = 0; j < ny; j++) { xs.push(-dp * (l + 0.5), dp * (j + 0.5)); rs.push(this.rho0); ws.push(1); xs.push(this.L + dp * (l + 0.5), dp * (j + 0.5)); rs.push(this.rho0); ws.push(1); }
    }
    this.n = ws.length; this.pos = Float64Array.from(xs); this.rho = Float64Array.from(rs); this.wall = Uint8Array.from(ws);
    this.vel = new Float64Array(this.n * 2); this.acc = new Float64Array(this.n * 2); this.drho = new Float64Array(this.n);
    this.front.push({ t: 0, z: this.frontPos() }); this.energy.push({ t: 0, ...this.energies() });
  }
  pressure(rho: number) { return Math.max(0, this.B * (Math.pow(rho / this.rho0, 7) - 1)); }
  /** Rates of change at a given state (accelerations and drho/dt), with all the physics of the model. */
  rates(pos: Float64Array, vel: Float64Array, rho: Float64Array, acc = this.acc, drho = this.drho) {
    const n = this.n, h = this.h, sup = new Float64Array(n).fill(this.k.kappa * h), P = neighbourPairs(pos, n, 2, sup), s = this.k.kappa * h;
    acc.fill(0); drho.fill(0);
    for (let i = 0; i < n; i++) if (!this.wall[i]) acc[i * 2 + 1] = -this.g;
    const p = new Float64Array(n); for (let i = 0; i < n; i++) p[i] = this.pressure(rho[i]);
    for (let q = 0; q < P.count; q++) {
      const i = P.a[q], j = P.b[q], dx = pos[i * 2] - pos[j * 2], dy = pos[i * 2 + 1] - pos[j * 2 + 1], r2 = dx * dx + dy * dy;
      if (r2 >= s * s) continue;
      if (this.wall[i] && this.wall[j]) continue;
      const r = Math.sqrt(r2), dW = kernelDW(this.k, 2, r, h), gx = (dW * dx) / r, gy = (dW * dy) / r;
      const vx = vel[i * 2] - vel[j * 2], vy = vel[i * 2 + 1] - vel[j * 2 + 1], vr = vx * dx + vy * dy, vg = vx * gx + vy * gy;
      drho[i] += this.m * vg; drho[j] += this.m * vg;
      let pi = 0;
      if (vr < 0) { const mu = (h * vr) / (r2 + 0.01 * h * h); pi = (-this.alpha * this.c0 * mu) / (0.5 * (rho[i] + rho[j])); }
      const fp = p[i] / (rho[i] * rho[i]) + p[j] / (rho[j] * rho[j]) + pi;
      if (!this.wall[i]) { acc[i * 2] -= this.m * fp * gx; acc[i * 2 + 1] -= this.m * fp * gy; }
      if (!this.wall[j]) { acc[j * 2] += this.m * fp * gx; acc[j * 2 + 1] += this.m * fp * gy; }
    }
  }
  dt() { return (0.25 * this.h) / (this.c0 * 1.1); }
  /** One step: explicit midpoint (second-order Runge-Kutta). */
  step() {
    const n = this.n, dt = this.dt();
    this.rates(this.pos, this.vel, this.rho);
    const x1 = new Float64Array(this.pos), v1 = new Float64Array(this.vel), r1 = new Float64Array(this.rho);
    for (let i = 0; i < n; i++) { if (!this.wall[i]) { x1[i * 2] += 0.5 * dt * this.vel[i * 2]; x1[i * 2 + 1] += 0.5 * dt * this.vel[i * 2 + 1]; v1[i * 2] += 0.5 * dt * this.acc[i * 2]; v1[i * 2 + 1] += 0.5 * dt * this.acc[i * 2 + 1]; } r1[i] += 0.5 * dt * this.drho[i]; if (this.wall[i]) r1[i] = Math.max(this.rho0, r1[i]); }
    this.rates(x1, v1, r1);
    for (let i = 0; i < n; i++) {
      if (!this.wall[i]) { this.pos[i * 2] += dt * v1[i * 2]; this.pos[i * 2 + 1] += dt * v1[i * 2 + 1]; this.vel[i * 2] += dt * this.acc[i * 2]; this.vel[i * 2 + 1] += dt * this.acc[i * 2 + 1]; }
      this.rho[i] += dt * this.drho[i]; if (this.wall[i]) this.rho[i] = Math.max(this.rho0, this.rho[i]);
    }
    this.t += dt; this.steps++;
    if (this.steps % 20 === 0) { this.front.push({ t: this.t, z: this.frontPos() }); this.energy.push({ t: this.t, ...this.energies() }); }
  }
  frontPos() { let z = 0; for (let i = 0; i < this.nFluid; i++) z = Math.max(z, this.pos[i * 2]); return z; }
  energies() { let ek = 0, ep = 0; for (let i = 0; i < this.nFluid; i++) { ek += 0.5 * this.m * (this.vel[i * 2] ** 2 + this.vel[i * 2 + 1] ** 2); ep += this.m * this.g * this.pos[i * 2 + 1]; } return { ek, ep }; }
  /** True if every fluid particle is still inside the tank. */
  contained() { for (let i = 0; i < this.nFluid; i++) { const x = this.pos[i * 2], y = this.pos[i * 2 + 1]; if (!(x > 0 && x < this.L && y > 0) || !Number.isFinite(x + y)) return false; } return true; }
  snapshot(): Snapshot {
    const n = this.n, x = new Float64Array(n), y = new Float64Array(n), speed = new Float64Array(n), p = new Float64Array(n);
    for (let i = 0; i < n; i++) { x[i] = this.pos[i * 2]; y[i] = this.pos[i * 2 + 1]; speed[i] = Math.hypot(this.vel[i * 2], this.vel[i * 2 + 1]); p[i] = this.pressure(this.rho[i]); }
    return { x, y, speed, p, wall: this.wall, n, t: this.t };
  }
  /** Mean pressure of the fluid particles in the lowest layer, divided by rho g H (1 for the hydrostatic column at rest). */
  bottomPressureRatio(): number { let s = 0, c = 0; for (let i = 0; i < this.nFluid; i++) if (this.pos[i * 2 + 1] < 1.5 * this.dp) { s += this.pressure(this.rho[i]); c++; } return c ? s / c / (this.rho0 * this.g * this.H) : NaN; }
  /** Time in units of sqrt(a / g). */
  get T() { return this.t * Math.sqrt(this.g / this.a); }
}

// ---------------------------------------------------------------- 1D Sod shock tube with SPH
export type SodSetup = { nLeft: number; gamma: number; alpha: number; conduction: number; eta: number; kernel: KernelId; tEnd: number };
export class SodSph {
  readonly d = 1; n = 0; x: Float64Array; v: Float64Array; u: Float64Array; m: number; rho: Float64Array; h: Float64Array; p: Float64Array; fixed: Uint8Array; t = 0; steps = 0; S: SodSetup; k: Kernel;
  private fixRho!: Float64Array; private fixP!: Float64Array;
  constructor(S: SodSetup) {
    this.S = S; this.k = KERNELS[S.kernel];
    const nl = S.nLeft, dxl = 0.5 / nl, m = 1 * dxl, nr = Math.max(1, Math.round(0.5 * 0.125 / m)), dxr = 0.5 / nr, pad = 0.12;
    this.m = m; const xs: number[] = [], us: number[] = [], fx: number[] = [];
    const eL = 1 / ((S.gamma - 1) * 1), eR = 0.1 / ((S.gamma - 1) * 0.125);
    for (let x = -pad + 0.5 * dxl; x < 0.5; x += dxl) { xs.push(x); us.push(eL); fx.push(x < 0 ? 1 : 0); }
    for (let x = 0.5 + 0.5 * dxr; x < 1 + pad; x += dxr) { xs.push(x); us.push(eR); fx.push(x > 1 ? 1 : 0); }
    this.n = xs.length; this.x = Float64Array.from(xs); this.u = Float64Array.from(us); this.v = new Float64Array(this.n); this.fixed = Uint8Array.from(fx);
    this.rho = new Float64Array(this.n); this.h = new Float64Array(this.n); this.p = new Float64Array(this.n);
    for (let i = 0; i < this.n; i++) { this.rho[i] = this.x[i] < 0.5 ? 1 : 0.125; this.h[i] = (S.eta * m) / this.rho[i]; }
    this.density(this.x, 6); this.fixRho = new Float64Array(this.n); this.fixP = new Float64Array(this.n);
    for (let i = 0; i < this.n; i++) { const left = this.x[i] < 0.5; this.fixRho[i] = left ? 1 : 0.125; this.fixP[i] = left ? 1 : 0.1; if (this.fixed[i]) { this.rho[i] = this.fixRho[i]; this.h[i] = (S.eta * m) / this.rho[i]; } this.p[i] = (S.gamma - 1) * this.rho[i] * this.u[i]; }
  }
  /** Density and smoothing length by iterating rho = sum m W(h) with h = eta m / rho. */
  density(x: Float64Array, iters = 3) {
    for (let it = 0; it < iters; it++) {
      const r = densitySum(x, this.n, 1, new Float64Array(this.n).fill(this.m), this.h, this.k);
      for (let i = 0; i < this.n; i++) { if (this.fixed[i] && it > 0 && this.fixRho) { this.rho[i] = this.fixRho[i]; } else this.rho[i] = r[i]; this.h[i] = (this.S.eta * this.m) / this.rho[i]; }
    }
  }
  private rates(x: Float64Array, v: Float64Array, u: Float64Array, a: Float64Array, du: Float64Array) {
    const n = this.n, g = this.S.gamma, k = this.k;
    this.density(x, 2);
    for (let i = 0; i < n; i++) { this.p[i] = this.fixed[i] ? this.fixP[i] : (g - 1) * this.rho[i] * u[i]; }
    const sup = new Float64Array(n); for (let i = 0; i < n; i++) sup[i] = k.kappa * this.h[i];
    const P = neighbourPairs(x, n, 1, sup); a.fill(0); du.fill(0);
    const al = this.S.alpha, be = 2 * this.S.alpha, au = this.S.conduction, m = this.m;
    for (let q = 0; q < P.count; q++) {
      const i = P.a[q], j = P.b[q], dx = x[i] - x[j], r = Math.abs(dx), s = dx >= 0 ? 1 : -1;
      const hb = 0.5 * (this.h[i] + this.h[j]), rb = 0.5 * (this.rho[i] + this.rho[j]);
      const dWi = r < sup[i] ? kernelDW(k, 1, r, this.h[i]) : 0, dWj = r < sup[j] ? kernelDW(k, 1, r, this.h[j]) : 0;
      const gi = dWi * s, gj = dWj * s, gb = 0.5 * (gi + gj); // gradients with respect to x_i of the two kernels
      const vij = v[i] - v[j], ci = Math.sqrt(g * this.p[i] / this.rho[i]), cj = Math.sqrt(g * this.p[j] / this.rho[j]), cb = 0.5 * (ci + cj);
      let Pv = 0;
      if (vij * dx < 0) { const mu = (hb * vij * dx) / (dx * dx + 0.01 * hb * hb); Pv = (-al * cb * mu + be * mu * mu) / rb; }
      const pi_ = this.p[i] / (this.rho[i] * this.rho[i]), pj = this.p[j] / (this.rho[j] * this.rho[j]);
      // momentum: each particle's pressure term uses its own kernel gradient (Price 2012); viscosity uses the mean gradient
      const F = m * (pi_ * gi + pj * gj + Pv * gb);
      if (!this.fixed[i]) a[i] -= F; if (!this.fixed[j]) a[j] += F;
      // thermal energy: pressure work plus half the viscous work
      if (!this.fixed[i]) du[i] += m * (pi_ * gi + 0.5 * Pv * gb) * vij; if (!this.fixed[j]) du[j] += m * (pj * gj + 0.5 * Pv * gb) * vij;
      if (au > 0) {
        const vs = Math.sqrt(Math.abs(this.p[i] - this.p[j]) / rb), c = (m * au * vs * (u[i] - u[j]) * 0.5 * (dWi + dWj)) / rb;
        if (!this.fixed[i]) du[i] += c; if (!this.fixed[j]) du[j] -= c;
      }
    }
  }
  dt() { let d = Infinity; const g = this.S.gamma; for (let i = 0; i < this.n; i++) { const c = Math.sqrt((g * this.p[i]) / this.rho[i]); d = Math.min(d, this.h[i] / (c * (1 + 1.2 * this.S.alpha) + Math.abs(this.v[i]) * 2)); } return 0.3 * d; }
  step() {
    const n = this.n, a = new Float64Array(n), du = new Float64Array(n);
    this.rates(this.x, this.v, this.u, a, du);
    const dt = Math.min(this.dt(), this.S.tEnd - this.t);
    const x1 = new Float64Array(n), v1 = new Float64Array(n), u1 = new Float64Array(n);
    for (let i = 0; i < n; i++) { x1[i] = this.x[i] + 0.5 * dt * this.v[i]; v1[i] = this.v[i] + 0.5 * dt * a[i]; u1[i] = Math.max(1e-12, this.u[i] + 0.5 * dt * du[i]); }
    const a2 = new Float64Array(n), du2 = new Float64Array(n); this.rates(x1, v1, u1, a2, du2);
    for (let i = 0; i < n; i++) { this.x[i] += dt * v1[i]; this.v[i] += dt * a2[i]; this.u[i] = Math.max(1e-12, this.u[i] + dt * du2[i]); }
    this.t += dt; this.steps++;
  }
  get done() { return this.t >= this.S.tEnd * (1 - 1e-12); }
  /** Profiles of the free particles (the fixed padding is left out), after a final density update. */
  profile() { this.density(this.x, 3); const out = { x: [] as number[], rho: [] as number[], v: [] as number[], p: [] as number[], u: [] as number[] }; const g = this.S.gamma; for (let i = 0; i < this.n; i++) { if (this.x[i] < 0 || this.x[i] > 1) continue; out.x.push(this.x[i]); out.rho.push(this.rho[i]); out.v.push(this.v[i]); out.u.push(this.u[i]); out.p.push((g - 1) * this.rho[i] * this.u[i]); } return out; }
}

// ---------------------------------------------------------------- self-gravitating polytrope (3D)
export type StarSetup = { n: number; N: number; eta: number; damping: number; tEnd: number; relaxedStart: boolean; seed?: number; G?: number };
export class PolytropeStar {
  readonly d = 3; N = 0; pos: Float64Array; vel: Float64Array; rho: Float64Array; h: Float64Array; m: number; G: number; K: number; le: LaneEmden; sc: ReturnType<typeof polytropeScale>; S: StarSetup; t = 0; steps = 0;
  acc: Float64Array; k: Kernel = KERNELS.cubic; hist: { t: number; rhoc: number; ek: number; u: number; w: number; virial: number }[] = [];
  constructor(S: StarSetup) {
    this.S = S; this.G = S.G ?? 1; this.le = laneEmden(S.n); this.sc = polytropeScale(this.le, 1, 1, this.G); this.K = this.sc.K;
    // equal-mass particles on a simple cubic lattice cut to a sphere; optionally mapped radially onto the Lane-Emden mass profile
    const side = Math.cbrt((4 / 3) * Math.PI / S.N), pts: number[] = [], nl = Math.ceil(1 / side) + 1;
    for (let i = -nl; i <= nl; i++) for (let j = -nl; j <= nl; j++) for (let k = -nl; k <= nl; k++) { const x = (i + 0.5) * side, y = (j + 0.5) * side, z = (k + 0.5) * side; if (x * x + y * y + z * z < 1) pts.push(x, y, z); }
    this.N = pts.length / 3; this.m = 1 / this.N; this.pos = Float64Array.from(pts);
    if (S.relaxedStart) for (let i = 0; i < this.N; i++) { const r = Math.hypot(this.pos[i * 3], this.pos[i * 3 + 1], this.pos[i * 3 + 2]); if (r > 0) { const rn = this.sc.radiusOfMassFraction(Math.pow(r, 3)); const f = rn / r; this.pos[i * 3] *= f; this.pos[i * 3 + 1] *= f; this.pos[i * 3 + 2] *= f; } }
    this.vel = new Float64Array(this.N * 3); this.rho = new Float64Array(this.N); this.h = new Float64Array(this.N).fill(S.eta * Math.cbrt(this.m / 0.8)); this.acc = new Float64Array(this.N * 3);
    this.rates(this.pos); this.record();
  }
  private densityUpdate(x: Float64Array) {
    for (let it = 0; it < 2; it++) { const r = densitySum(x, this.N, 3, new Float64Array(this.N).fill(this.m), this.h, this.k); for (let i = 0; i < this.N; i++) { this.rho[i] = r[i]; this.h[i] = this.S.eta * Math.cbrt(this.m / r[i]); } }
  }
  pressure(rho: number) { return this.K * Math.pow(rho, 1 + 1 / this.S.n); }
  /** Accelerations from pressure and softened gravity (not the damping). */
  private rates(x: Float64Array) {
    const N = this.N, a = this.acc; a.fill(0); this.densityUpdate(x);
    const sup = new Float64Array(N); for (let i = 0; i < N; i++) sup[i] = this.k.kappa * this.h[i];
    const P = neighbourPairs(x, N, 3, sup), p = new Float64Array(N); for (let i = 0; i < N; i++) p[i] = this.pressure(this.rho[i]);
    for (let q = 0; q < P.count; q++) {
      const i = P.a[q], j = P.b[q], dx = x[i * 3] - x[j * 3], dy = x[i * 3 + 1] - x[j * 3 + 1], dz = x[i * 3 + 2] - x[j * 3 + 2], r = Math.sqrt(dx * dx + dy * dy + dz * dz);
      if (r <= 0) continue;
      const gi = r < sup[i] ? kernelDW(this.k, 3, r, this.h[i]) : 0, gj = r < sup[j] ? kernelDW(this.k, 3, r, this.h[j]) : 0;
      const f = this.m * (p[i] / (this.rho[i] * this.rho[i]) * gi + p[j] / (this.rho[j] * this.rho[j]) * gj) / r;
      a[i * 3] -= f * dx; a[i * 3 + 1] -= f * dy; a[i * 3 + 2] -= f * dz; a[j * 3] += f * dx; a[j * 3 + 1] += f * dy; a[j * 3 + 2] += f * dz;
    }
    // direct-sum gravity with the spline softening length of the pair (mean of the two smoothing lengths)
    for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
      const dx = x[i * 3] - x[j * 3], dy = x[i * 3 + 1] - x[j * 3 + 1], dz = x[i * 3 + 2] - x[j * 3 + 2], r2 = dx * dx + dy * dy + dz * dz, r = Math.sqrt(r2) + 1e-30, hb = 0.5 * (this.h[i] + this.h[j]);
      const f = (this.G * this.m * gravityF(r / hb)) / (hb * hb * r);
      a[i * 3] -= f * dx; a[i * 3 + 1] -= f * dy; a[i * 3 + 2] -= f * dz; a[j * 3] += f * dx; a[j * 3 + 1] += f * dy; a[j * 3 + 2] += f * dz;
    }
  }
  /** Kinetic, thermal and gravitational energy, the virial ratio -n W / (3 U) (1 in equilibrium) and the central density of the model over the Lane-Emden value. */
  diagnostics() {
    const N = this.N; let ek = 0, U = 0, W = 0;
    for (let i = 0; i < N; i++) { ek += 0.5 * this.m * (this.vel[i * 3] ** 2 + this.vel[i * 3 + 1] ** 2 + this.vel[i * 3 + 2] ** 2); U += this.m * this.S.n * this.K * Math.pow(this.rho[i], 1 / this.S.n); }
    for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) { const dx = this.pos[i * 3] - this.pos[j * 3], dy = this.pos[i * 3 + 1] - this.pos[j * 3 + 1], dz = this.pos[i * 3 + 2] - this.pos[j * 3 + 2], hb = 0.5 * (this.h[i] + this.h[j]); W -= (this.G * this.m * this.m * gravityPsi(Math.sqrt(dx * dx + dy * dy + dz * dz) / hb)) / hb; }
    const r = this.radial().r, idx = Array.from({ length: N }, (_, i) => i).sort((a, b) => r[a] - r[b]), near = Math.max(4, Math.round(N * 0.02));
    let s1 = 0, s2 = 0; for (let k = 0; k < near; k++) { s1 += this.rho[idx[k]]; s2 += this.sc.rho(r[idx[k]]); }
    return { ek, u: U, w: W, rhocRatio: s1 / s2, virial: (-W * this.S.n) / (3 * U) };
  }
  record() { const d = this.diagnostics(); this.hist.push({ t: this.t, rhoc: d.rhocRatio, ek: d.ek, u: d.u, w: d.w, virial: d.virial }); }
  dt() { let d = Infinity; for (let i = 0; i < this.N; i++) { const c = Math.sqrt(((1 + 1 / this.S.n) * this.pressure(this.rho[i])) / this.rho[i]); const am = Math.hypot(this.acc[i * 3], this.acc[i * 3 + 1], this.acc[i * 3 + 2]); d = Math.min(d, this.h[i] / (c + 1e-9), 0.5 * Math.sqrt(this.h[i] / (am + 1e-12))); } return 0.3 * d; }
  get done() { return this.t >= this.S.tEnd * (1 - 1e-12); }
  step() {
    const N = this.N, dt = Math.min(this.dt(), this.S.tEnd - this.t), damp = this.S.damping;
    for (let i = 0; i < N * 3; i++) this.vel[i] += 0.5 * dt * (this.acc[i] - damp * this.vel[i]);
    for (let i = 0; i < N * 3; i++) this.pos[i] += dt * this.vel[i];
    this.rates(this.pos);
    for (let i = 0; i < N * 3; i++) this.vel[i] = (this.vel[i] + 0.5 * dt * this.acc[i]) / (1 + 0.5 * dt * damp);
    this.t += dt; this.steps++;
    if (this.steps % 5 === 0 || this.done) this.record();
  }
  /** Radial profile: particles' radius and density, plus binned means. */
  radial() { const r = new Float64Array(this.N); for (let i = 0; i < this.N; i++) r[i] = Math.hypot(this.pos[i * 3], this.pos[i * 3 + 1], this.pos[i * 3 + 2]); return { r, rho: this.rho }; }
  /** Radius that contains 95 % of the mass. */
  radius95() { const r = Array.from(this.radial().r).sort((a, b) => a - b); return r[Math.floor(0.95 * (r.length - 1))]; }
}
