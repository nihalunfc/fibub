// Finite-difference solvers for the PDE explorer. Plain TypeScript, no DOM. Each simulator advances one time step
// with step() and reports the numbers a student can check: CFL number, conserved totals, blow-up.
// Methods: FTCS (heat), leapfrog (wave), upwind / Lax-Wendroff / FTCS (advection), Godunov (Burgers),
// Zabusky-Kruskal (KdV), Crank-Nicolson (Schrodinger), explicit Gray-Scott, Jacobi / Gauss-Seidel / SOR (Laplace).

export type Eq1 = 'heat' | 'backheat' | 'wave' | 'advection' | 'burgers' | 'kdv' | 'schrodinger' | 'grayscott';
export type Eq2 = 'heat' | 'wave' | 'laplace' | 'grayscott';

export function rng(seed: number) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export type Opts1 = {
  eq: Eq1; N: number; L: number; u0: (x: number) => number;
  /** time step as a fraction of the stable limit (1 = right at the limit) */
  f: number;
  coef: number; bc: string; scheme: string; noise: number;
  /** extra numbers: k0, V0, wb (barrier), sigma, F, k, Du, Dv */
  x: Record<string, number>;
};

export class Sim1 {
  o: Opts1; N: number; dx: number; x: Float64Array; t = 0; nstep = 0; dt = 0;
  a: Float64Array; b: Float64Array | null = null; im: Float64Array | null = null; V: Float64Array | null = null;
  uo: Float64Array; tmp: Float64Array; tmp2: Float64Array;
  limit = 1; cfl = 0; cflName = 'CFL'; blown = ''; periodic: boolean;
  m0 = 0; e0: number | null = null; tBreak: number | null = null; umax0 = 1; scale = 1; signed = false;
  private cr!: Float64Array; private ci!: Float64Array; private dr!: Float64Array; private di!: Float64Array;
  constructor(o: Opts1) {
    this.o = o; const N = (this.N = o.N);
    this.periodic = o.bc === 'periodic' || ['advection', 'burgers', 'kdv', 'grayscott'].includes(o.eq);
    this.dx = this.periodic ? o.L / N : o.L / (N - 1);
    this.x = new Float64Array(N).map((_, i) => i * this.dx);
    this.a = new Float64Array(N); this.uo = new Float64Array(N); this.tmp = new Float64Array(N); this.tmp2 = new Float64Array(N);
    for (let i = 0; i < N; i++) { const v = o.u0(this.x[i]); this.a[i] = Number.isFinite(v) ? v : 0; }
    this.init();
    this.m0 = this.mass(); this.e0 = this.energy();
  }
  private init() {
    const { o, N, dx, a } = this; const eq = o.eq;
    const maxabs = () => { let m = 0; for (let i = 0; i < N; i++) m = Math.max(m, Math.abs(a[i])); return m; };
    this.signed = ['wave', 'kdv', 'burgers', 'advection', 'backheat'].includes(eq);
    if (eq === 'heat' || eq === 'backheat') {
      if (eq === 'backheat') { const r = rng(7); for (let i = 0; i < N; i++) a[i] += o.noise * (r() * 2 - 1); }
      if (o.bc === 'fixed') { a[0] = 0; a[N - 1] = 0; }
      const D = o.coef; this.cflName = 'r = D·dt/dx²'; this.limit = 0.5;
      this.dt = o.f * 0.5 * dx * dx / D; this.cfl = D * this.dt / (dx * dx);
    } else if (eq === 'wave') {
      const c = o.coef; this.cflName = 'C = c·dt/dx'; this.limit = 1;
      this.dt = o.f * dx / c; this.cfl = c * this.dt / dx;
      if (o.bc === 'fixed') { a[0] = 0; a[N - 1] = 0; }
      this.uo.set(a); this.b = null;
    } else if (eq === 'advection') {
      const c = Math.abs(o.coef) || 1e-9; this.cflName = 'ν = c·dt/dx'; this.limit = o.scheme === 'ftcs' ? 0 : 1;
      this.dt = o.f * dx / c; this.cfl = c * this.dt / dx;
      if (o.scheme === 'ftcs') this.dt = 0.8 * dx / c * o.f, this.cfl = c * this.dt / dx;
    } else if (eq === 'burgers') {
      const um = Math.max(maxabs(), 1e-9); this.umax0 = um; this.cflName = 'max|u|·dt/dx'; this.limit = 1;
      const dtc = dx / um, dtv = o.coef > 0 ? 0.5 * dx * dx / o.coef : Infinity;
      this.dt = o.f * Math.min(dtc, dtv); this.cfl = um * this.dt / dx;
      let mn = 0; for (let i = 0; i < N; i++) { const d = (a[(i + 1) % N] - a[(i - 1 + N) % N]) / (2 * dx); mn = Math.min(mn, d); }
      this.tBreak = mn < 0 ? -1 / mn : null;
    } else if (eq === 'kdv') {
      const um = Math.max(maxabs(), 0.05); this.umax0 = um; this.cflName = 'dt / stable dt'; this.limit = 1;
      const dtmax = dx ** 3 / (4 + 6 * um * dx * dx); this.dt = o.f * dtmax; this.cfl = o.f;
      // one forward-Euler step to start the leapfrog
      const n1 = new Float64Array(N); this.kdvRhs(a, n1);
      for (let i = 0; i < N; i++) n1[i] = a[i] + this.dt * n1[i];
      this.uo.set(a); a.set(n1);
    } else if (eq === 'schrodinger') {
      const { k0, V0, wb, xb } = o.x; this.signed = true;
      const re = a, im = (this.im = new Float64Array(N)); this.b = new Float64Array(N);
      const V = (this.V = new Float64Array(N));
      for (let i = 0; i < N; i++) { const xx = this.x[i]; V[i] = xx >= xb && xx <= xb + wb ? V0 : 0; }
      let nrm = 0; for (let i = 0; i < N; i++) { const env = re[i], ph = k0 * this.x[i]; re[i] = env * Math.cos(ph); im[i] = env * Math.sin(ph); nrm += env * env; }
      nrm = Math.sqrt(nrm * dx) || 1; for (let i = 0; i < N; i++) { re[i] /= nrm; im[i] /= nrm; }
      re[0] = re[N - 1] = im[0] = im[N - 1] = 0;
      this.cflName = 'dt'; this.limit = Infinity;
      if (o.scheme === 'euler') { this.limit = 2 * dx * dx; this.dt = o.f * 0.02 * 0.05; this.cfl = this.dt / (dx * dx); this.cflName = 'dt/dx²'; this.limit = 0.5 * 0 + 1e-12; }
      else { this.dt = o.f * 0.05; this.cfl = this.dt; this.cflName = 'dt (any size is stable)'; this.prepCN(); }
      this.refreshProb();
    } else if (eq === 'grayscott') {
      const { F, k, Du, Dv } = o.x; this.signed = false;
      const U = a, Vv = (this.b = new Float64Array(N)); // a is the seed for v; u starts at 1
      const seed = Float64Array.from(U); const r = rng(11);
      for (let i = 0; i < N; i++) { Vv[i] = Math.max(0, seed[i]) + 0.004 * r(); U[i] = 1 - Vv[i]; }
      void F; void k;
      this.cflName = 'Du·dt/dx²'; this.limit = 0.5;
      this.dt = o.f * 0.5 / Math.max(Du, Dv); this.cfl = Du * this.dt;
    }
  }
  private kdvRhs(u: Float64Array, out: Float64Array) {
    // out = -(2/dx)(u+ + u + u-)(u+ - u-) - (1/dx^3)(u++ - 2u+ + 2u- - u--)   (the right side of u_t, times dt is added by the caller)
    const N = this.N, dx = this.dx, w = (i: number) => (i + N) % N;
    for (let i = 0; i < N; i++) {
      const p = u[w(i + 1)], m = u[w(i - 1)], pp = u[w(i + 2)], mm = u[w(i - 2)], c = u[i];
      out[i] = -(1 / (3 * dx)) * 6 * (p + c + m) * (p - m) / 2 - (1 / (2 * dx ** 3)) * (pp - 2 * p + 2 * m - mm);
    }
  }
  private prepCN() {
    const N = this.N, dx = this.dx, dt = this.dt, V = this.V!;
    // (1 + i dt/2 H) psi' = (1 - i dt/2 H) psi,  H = -1/2 d2/dx2 + V.  Off-diagonal of LHS: i dt/2 * (-1/(2dx^2)).
    const offIm = -dt / 4 / (dx * dx);          // imaginary part of the LHS off-diagonal
    this.cr = new Float64Array(N); this.ci = new Float64Array(N); this.dr = new Float64Array(N); this.di = new Float64Array(N);
    // store the modified denominators (complex) for the Thomas algorithm in dr, di; cr, ci hold the modified upper coefficient
    let denR = 1, denI = dt / 2 * (1 / (dx * dx) + V[0]);
    this.dr[0] = denR; this.di[0] = denI;
    for (let i = 1; i < N; i++) {
      // upper c_{i-1}/den_{i-1}: c = (0, offIm)
      const m = 1 / (this.dr[i - 1] ** 2 + this.di[i - 1] ** 2);
      const qr = (0 * this.dr[i - 1] + offIm * this.di[i - 1]) * m, qi = (offIm * this.dr[i - 1] - 0 * this.di[i - 1]) * m; // c/den
      this.cr[i - 1] = qr; this.ci[i - 1] = qi;
      // den_i = d_i - a_i * (c_{i-1}/den_{i-1}),  a_i = (0, offIm)
      const dI = dt / 2 * (1 / (dx * dx) + V[i]);
      this.dr[i] = 1 - (0 * qr - offIm * qi); this.di[i] = dI - (0 * qi + offIm * qr);
    }
  }
  private refreshProb() { const b = this.b!, re = this.a, im = this.im!; for (let i = 0; i < this.N; i++) b[i] = re[i] * re[i] + im[i] * im[i]; }

  step() {
    if (this.blown) return;
    const { o, N, dx, dt } = this; const a = this.a, n = this.tmp; const eq = o.eq; const w = (i: number) => (i + N) % N;
    if (eq === 'heat' || eq === 'backheat') {
      const r = (eq === 'heat' ? 1 : -1) * o.coef * dt / (dx * dx);
      if (o.bc === 'periodic') for (let i = 0; i < N; i++) n[i] = a[i] + r * (a[w(i - 1)] - 2 * a[i] + a[w(i + 1)]);
      else {
        for (let i = 1; i < N - 1; i++) n[i] = a[i] + r * (a[i - 1] - 2 * a[i] + a[i + 1]);
        if (o.bc === 'free') { n[0] = a[0] + 2 * r * (a[1] - a[0]); n[N - 1] = a[N - 1] + 2 * r * (a[N - 2] - a[N - 1]); } else { n[0] = 0; n[N - 1] = 0; }
      }
      this.swap();
    } else if (eq === 'wave') {
      const C2 = (o.coef * dt / dx) ** 2, uo = this.uo, first = this.nstep === 0, h = first ? 0.5 : 1;
      const get = (i: number) => a[i];
      for (let i = 1; i < N - 1; i++) n[i] = first ? a[i] + h * C2 * (a[i - 1] - 2 * a[i] + a[i + 1]) : 2 * a[i] - uo[i] + C2 * (a[i - 1] - 2 * a[i] + a[i + 1]);
      const last = N - 1;
      if (o.bc === 'periodic') {
        for (const i of [0, last]) { const l = a[w(i - 1)], rr = a[w(i + 1)]; n[i] = first ? a[i] + h * C2 * (l - 2 * a[i] + rr) : 2 * a[i] - uo[i] + C2 * (l - 2 * a[i] + rr); }
      } else if (o.bc === 'free') {
        n[0] = first ? a[0] + h * C2 * 2 * (a[1] - a[0]) : 2 * a[0] - uo[0] + C2 * 2 * (a[1] - a[0]);
        n[last] = first ? a[last] + h * C2 * 2 * (a[last - 1] - a[last]) : 2 * a[last] - uo[last] + C2 * 2 * (a[last - 1] - a[last]);
      } else if (o.bc === 'absorbing') {
        const cc = (o.coef * dt - dx) / (o.coef * dt + dx);
        n[0] = a[1] + cc * (n[1] - a[0]); n[last] = a[last - 1] + cc * (n[last - 1] - a[last]);
      } else { n[0] = 0; n[last] = 0; }
      void get;
      const old = this.uo; this.uo = this.a; this.a = n; this.tmp = old;
    } else if (eq === 'advection') {
      const c = o.coef, nu = c * dt / dx, s = o.scheme;
      for (let i = 0; i < N; i++) {
        const l = a[w(i - 1)], r = a[w(i + 1)];
        if (s === 'lw') n[i] = a[i] - nu / 2 * (r - l) + nu * nu / 2 * (r - 2 * a[i] + l);
        else if (s === 'ftcs') n[i] = a[i] - nu / 2 * (r - l);
        else n[i] = nu >= 0 ? a[i] - nu * (a[i] - l) : a[i] - nu * (r - a[i]);
      }
      this.swap();
    } else if (eq === 'burgers') {
      const lam = dt / dx, nuv = o.coef * dt / (dx * dx);
      const flux = (ul: number, ur: number) => {
        const fl = ul * ul / 2, fr = ur * ur / 2;
        if (ul <= ur) return ul <= 0 && ur >= 0 ? 0 : Math.min(fl, fr);
        return Math.max(fl, fr);
      };
      for (let i = 0; i < N; i++) {
        const l = a[w(i - 1)], r = a[w(i + 1)];
        n[i] = a[i] - lam * (flux(a[i], r) - flux(l, a[i])) + nuv * (r - 2 * a[i] + l);
      }
      this.swap();
    } else if (eq === 'kdv') {
      const k = this.tmp2; this.kdvRhs(a, k);
      for (let i = 0; i < N; i++) n[i] = this.uo[i] + 2 * dt * k[i];
      const old = this.uo; this.uo = this.a; this.a = n; this.tmp = old;
    } else if (eq === 'schrodinger') {
      this.stepSchro();
    } else if (eq === 'grayscott') {
      const { F, k, Du, Dv } = o.x, U = a, Vv = this.b!, nu = this.tmp, nv = this.tmp2;
      for (let i = 0; i < N; i++) {
        const l = w(i - 1), r = w(i + 1), uvv = U[i] * Vv[i] * Vv[i];
        nu[i] = U[i] + dt * (Du * (U[l] - 2 * U[i] + U[r]) - uvv + F * (1 - U[i]));
        nv[i] = Vv[i] + dt * (Dv * (Vv[l] - 2 * Vv[i] + Vv[r]) + uvv - (F + k) * Vv[i]);
      }
      this.a = nu; this.tmp = U; this.b = nv; this.tmp2 = Vv;
    }
    this.t += dt; this.nstep++;
    // blow-up check
    const A = this.a; let m = 0;
    for (let i = 0; i < N; i++) { const q = Math.abs(A[i]); if (!(q <= m)) m = q; }
    if (!Number.isFinite(m) || m > 1e6 * (this.scale || 1) + 1e6) this.blown = 'Numbers grew without limit (the scheme blew up).';
  }
  private swap() { const t = this.a; this.a = this.tmp; this.tmp = t; }
  private stepSchro() {
    const N = this.N, dx = this.dx, dt = this.dt, V = this.V!, re = this.a, im = this.im!;
    const k2 = 1 / (dx * dx);
    const hr = new Float64Array(N), hi = new Float64Array(N); // H psi
    for (let i = 1; i < N - 1; i++) {
      hr[i] = -0.5 * k2 * (re[i - 1] - 2 * re[i] + re[i + 1]) + V[i] * re[i];
      hi[i] = -0.5 * k2 * (im[i - 1] - 2 * im[i] + im[i + 1]) + V[i] * im[i];
    }
    if (this.o.scheme === 'euler') {
      for (let i = 1; i < N - 1; i++) { const r2 = re[i] + dt * hi[i], i2 = im[i] - dt * hr[i]; re[i] = r2; im[i] = i2; }
    } else {
      // rhs = (1 - i dt/2 H) psi = psi + dt/2 * (H psi_im, -H psi_re)
      const br = new Float64Array(N), bi = new Float64Array(N);
      for (let i = 0; i < N; i++) { br[i] = re[i] + 0.5 * dt * hi[i]; bi[i] = im[i] - 0.5 * dt * hr[i]; }
      br[0] = bi[0] = br[N - 1] = bi[N - 1] = 0;
      const offIm = -dt / 4 * k2; // = -dt/(4 dx^2)
      // forward sweep: y_i = (b_i - a_i y_{i-1}) / den_i with a = (0, offIm)
      const yr = new Float64Array(N), yi = new Float64Array(N);
      for (let i = 0; i < N; i++) {
        let rr = br[i], ri = bi[i];
        if (i > 0) { rr -= 0 * yr[i - 1] - offIm * yi[i - 1]; ri -= 0 * yi[i - 1] + offIm * yr[i - 1]; }
        const m = 1 / (this.dr[i] ** 2 + this.di[i] ** 2);
        yr[i] = (rr * this.dr[i] + ri * this.di[i]) * m; yi[i] = (ri * this.dr[i] - rr * this.di[i]) * m;
      }
      // back substitution: x_i = y_i - (c_i/den_i) x_{i+1}; cr, ci hold c/den
      re[N - 1] = yr[N - 1]; im[N - 1] = yi[N - 1];
      for (let i = N - 2; i >= 0; i--) {
        re[i] = yr[i] - (this.cr[i] * re[i + 1] - this.ci[i] * im[i + 1]);
        im[i] = yi[i] - (this.cr[i] * im[i + 1] + this.ci[i] * re[i + 1]);
      }
      re[0] = im[0] = re[N - 1] = im[N - 1] = 0;
    }
    this.refreshProb(); this.t += dt; this.nstep++;
    let m = 0; for (let i = 0; i < N; i++) { const q = this.b![i]; if (!(q <= m)) m = q; }
    if (!Number.isFinite(m) || m > 1e6) this.blown = 'Numbers grew without limit (the scheme blew up).';
  }

  /** Total of the quantity that should be conserved (see conservedName). */
  mass(): number {
    const { N, dx } = this, a = this.o.eq === 'schrodinger' ? this.b! : this.o.eq === 'grayscott' ? this.b! : this.a; let s = 0;
    if (this.periodic || this.o.eq === 'schrodinger') { for (let i = 0; i < N; i++) s += a[i]; return s * dx; }
    for (let i = 0; i < N; i++) s += (i === 0 || i === N - 1 ? 0.5 : 1) * a[i];
    return s * dx;
  }
  energy(): number | null {
    const { N, dx } = this, a = this.a, eq = this.o.eq, w = (i: number) => (i + N) % N;
    if (eq === 'wave') {
      if (this.nstep === 0) { let s = 0; for (let i = 0; i < N - 1; i++) s += ((a[i + 1] - a[i]) / dx) ** 2; return 0.5 * this.o.coef ** 2 * s * dx; }
      const uo = this.uo, dt = this.dt; let s = 0;
      for (let i = 0; i < N - 1; i++) s += ((a[i] - uo[i]) / dt) ** 2 + this.o.coef ** 2 * ((a[i + 1] - a[i]) / dx) * ((uo[i + 1] - uo[i]) / dx);
      return 0.5 * s * dx;
    }
    if (eq === 'kdv' || eq === 'burgers' || eq === 'advection') { let s = 0; for (let i = 0; i < N; i++) s += a[i] * a[i]; return s * dx; }
    if (eq === 'schrodinger') {
      const re = this.a, im = this.im!, V = this.V!, k2 = 1 / (dx * dx); let s = 0;
      for (let i = 1; i < N - 1; i++) {
        const hr = -0.5 * k2 * (re[i - 1] - 2 * re[i] + re[i + 1]) + V[i] * re[i], hi = -0.5 * k2 * (im[i - 1] - 2 * im[i] + im[i + 1]) + V[i] * im[i];
        s += re[i] * hr + im[i] * hi;
      }
      return s * dx;
    }
    void w; return null;
  }
  /** Name and meaning of the conserved total (or why it is not conserved). */
  conserved(): { name: string; note: string } {
    const o = this.o;
    switch (o.eq) {
      case 'heat': return o.bc === 'fixed' ? { name: 'Heat ∫u dx', note: 'drains out through the cold ends' } : { name: 'Heat ∫u dx', note: 'conserved: nothing leaves' };
      case 'backheat': return { name: '∫u dx', note: 'conserved, but the answer is still garbage' };
      case 'wave': return { name: 'Energy', note: o.bc === 'absorbing' ? 'leaves through the absorbing ends' : 'should stay constant' };
      case 'advection': return { name: '∫u dx', note: 'conserved by every scheme here' };
      case 'burgers': return { name: '∫u dx', note: 'conserved, shock or not' };
      case 'kdv': return { name: '∫u dx', note: 'conserved (as is ∫u², the energy)' };
      case 'schrodinger': return { name: 'Total probability', note: 'must stay 1' };
      default: return { name: 'Total v', note: 'not conserved: the reaction makes and uses it' };
    }
  }
  /** Colour range [lo, hi] for the picture and the plot. */
  range(): [number, number] {
    let lo = Infinity, hi = -Infinity; const a = this.o.eq === 'schrodinger' ? this.b! : this.o.eq === 'grayscott' ? this.b! : this.a;
    for (let i = 0; i < this.N; i++) { lo = Math.min(lo, a[i]); hi = Math.max(hi, a[i]); }
    return [lo, hi];
  }
}

/* ---------------------------------------------------------------- 2D */

export type Opts2 = {
  eq: Eq2; N: number; u0: (x: number, y: number) => number; f: number; coef: number; bc: string;
  /** F, k, Du, Dv (Gray-Scott); left, right, bottom, top, rho, omega (Laplace) */
  x: Record<string, number>; scheme: string;
};

export class Sim2 {
  o: Opts2; N: number; dx: number; t = 0; nstep = 0; dt = 0; a: Float64Array; b: Float64Array | null = null; uo: Float64Array; tmp: Float64Array; tmp2: Float64Array;
  cfl = 0; limit = 1; cflName = 'CFL'; blown = ''; m0 = 0; e0: number | null = null; residual = 0; signed = false; mask: Uint8Array | null = null;
  constructor(o: Opts2) {
    this.o = o; const N = (this.N = o.N); this.dx = o.eq === 'grayscott' ? 1 : 1 / (N - 1);
    const n2 = N * N; this.a = new Float64Array(n2); this.uo = new Float64Array(n2); this.tmp = new Float64Array(n2); this.tmp2 = new Float64Array(n2);
    const nrm = o.eq === 'grayscott' ? N : N - 1;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const v = o.u0(i / nrm, j / nrm); this.a[j * N + i] = Number.isFinite(v) ? v : 0; }
    const dx = this.dx, a = this.a;
    if (o.eq === 'heat') {
      this.cflName = 'r = D·dt/dx²'; this.limit = 0.25; this.dt = o.f * 0.25 * dx * dx / o.coef; this.cfl = o.coef * this.dt / (dx * dx);
      if (o.bc === 'fixed') this.edges(a, 0);
    } else if (o.eq === 'wave') {
      this.signed = true; this.cflName = 'C = c·dt/dx'; this.limit = Math.SQRT1_2; this.dt = o.f * dx * Math.SQRT1_2 / o.coef; this.cfl = o.coef * this.dt / dx;
      if (o.bc === 'fixed') this.edges(a, 0);
      this.uo.set(a);
    } else if (o.eq === 'grayscott') {
      const seed = Float64Array.from(a), r = rng(5); const V = (this.b = new Float64Array(n2));
      for (let k = 0; k < n2; k++) { V[k] = Math.max(0, seed[k]) + 0.002 * r(); a[k] = 1 - Math.max(0, seed[k]); }
      this.cflName = 'Du·dt/dx²'; this.limit = 0.25; this.dt = o.f * 0.25 / Math.max(o.x.Du, o.x.Dv); this.cfl = o.x.Du * this.dt;
    } else {
      // Laplace / Poisson: iteration, not time
      this.cflName = 'ω'; this.limit = 2; this.dt = 0; this.cfl = o.scheme === 'sor' ? o.x.omega : 1;
      this.setBoundary();
      let m = 0; for (let k = 0; k < n2; k++) m += a[k]; void m;
      this.residual = this.resid();
    }
    this.m0 = this.mass(); this.e0 = this.energy();
  }
  private edges(a: Float64Array, v: number) { const N = this.N; for (let i = 0; i < N; i++) { a[i] = v; a[(N - 1) * N + i] = v; a[i * N] = v; a[i * N + N - 1] = v; } }
  private setBoundary() {
    const { N, a } = this, x = this.o.x;
    for (let i = 0; i < N; i++) { a[i] = x.bottom; a[(N - 1) * N + i] = x.top; }
    for (let j = 0; j < N; j++) { a[j * N] = x.left; a[j * N + N - 1] = x.right; }
  }
  private rho(i: number, j: number): number {
    const r = this.o.x.rho; if (!r) return 0; const N = this.N, c = (N - 1) / 2; return Math.hypot(i - c, j - c) < N / 12 ? r : 0;
  }
  resid(): number {
    const { N, a } = this, h2 = this.dx * this.dx; let m = 0;
    for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) {
      const k = j * N + i; const lap = (a[k - 1] + a[k + 1] + a[k - N] + a[k + N] - 4 * a[k]) / h2;
      m = Math.max(m, Math.abs(lap + this.rho(i, j)));
    }
    return m;
  }
  step() {
    if (this.blown) return;
    const { o, N, dx, dt } = this, a = this.a, n = this.tmp, eq = o.eq;
    if (eq === 'heat') {
      const r = o.coef * dt / (dx * dx), per = o.bc === 'periodic', free = o.bc === 'free';
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
        const k = j * N + i; let l: number, rr: number, d: number, u: number;
        if (per) { l = a[j * N + (i + N - 1) % N]; rr = a[j * N + (i + 1) % N]; d = a[((j + N - 1) % N) * N + i]; u = a[((j + 1) % N) * N + i]; }
        else if (i === 0 || j === 0 || i === N - 1 || j === N - 1) {
          if (!free) { n[k] = 0; continue; }
          l = a[j * N + Math.max(i - 1, 1)]; rr = a[j * N + Math.min(i + 1, N - 2)]; d = a[Math.max(j - 1, 1) * N + i]; u = a[Math.min(j + 1, N - 2) * N + i];
        } else { l = a[k - 1]; rr = a[k + 1]; d = a[k - N]; u = a[k + N]; }
        n[k] = a[k] + r * (l + rr + d + u - 4 * a[k]);
      }
      this.a = n; this.tmp = a;
    } else if (eq === 'wave') {
      const C2 = (o.coef * dt / dx) ** 2, uo = this.uo, first = this.nstep === 0, per = o.bc === 'periodic', free = o.bc === 'free', ab = o.bc === 'absorbing';
      const sp = ab ? Math.round(N / 10) : 0;
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
        const k = j * N + i; let l: number, rr: number, d: number, u: number;
        if (per) { l = a[j * N + (i + N - 1) % N]; rr = a[j * N + (i + 1) % N]; d = a[((j + N - 1) % N) * N + i]; u = a[((j + 1) % N) * N + i]; }
        else if (i === 0 || j === 0 || i === N - 1 || j === N - 1) {
          if (!free) { n[k] = 0; continue; }
          l = a[j * N + Math.max(i - 1, 1)]; rr = a[j * N + Math.min(i + 1, N - 2)]; d = a[Math.max(j - 1, 1) * N + i]; u = a[Math.min(j + 1, N - 2) * N + i];
        } else { l = a[k - 1]; rr = a[k + 1]; d = a[k - N]; u = a[k + N]; }
        const lap = l + rr + d + u - 4 * a[k];
        let v = first ? a[k] + 0.5 * C2 * lap : 2 * a[k] - uo[k] + C2 * lap;
        if (sp) { const e = Math.min(i, j, N - 1 - i, N - 1 - j); if (e < sp) { const s = (sp - e) / sp; v *= 1 - 0.25 * s * s; } }
        n[k] = v;
      }
      this.uo = a; this.a = n; this.tmp = uo;
    } else if (eq === 'grayscott') {
      const { F, k: kk, Du, Dv } = o.x, U = a, V = this.b!, nu = this.tmp, nv = this.tmp2;
      for (let j = 0; j < N; j++) {
        const jm = ((j + N - 1) % N) * N, jp = ((j + 1) % N) * N, j0 = j * N;
        for (let i = 0; i < N; i++) {
          const im = (i + N - 1) % N, ip = (i + 1) % N, k = j0 + i, u = U[k], v = V[k], uvv = u * v * v;
          nu[k] = u + dt * (Du * (U[j0 + im] + U[j0 + ip] + U[jm + i] + U[jp + i] - 4 * u) - uvv + F * (1 - u));
          nv[k] = v + dt * (Dv * (V[j0 + im] + V[j0 + ip] + V[jm + i] + V[jp + i] - 4 * v) + uvv - (F + kk) * v);
        }
      }
      this.a = nu; this.tmp = U; this.b = nv; this.tmp2 = V;
    } else {
      // one sweep of Jacobi, Gauss-Seidel or SOR on  laplacian(u) = -rho
      const h2 = dx * dx, s = o.scheme, w = s === 'sor' ? o.x.omega : 1;
      if (s === 'jacobi') {
        for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) { const k = j * N + i; n[k] = 0.25 * (a[k - 1] + a[k + 1] + a[k - N] + a[k + N] + h2 * this.rho(i, j)); }
        for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) a[j * N + i] = n[j * N + i];
      } else {
        for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) {
          const k = j * N + i, g = 0.25 * (a[k - 1] + a[k + 1] + a[k - N] + a[k + N] + h2 * this.rho(i, j));
          a[k] += w * (g - a[k]);
        }
      }
      this.residual = this.resid(); this.nstep++;
      if (!Number.isFinite(this.residual) || this.residual > 1e12) this.blown = 'The iteration diverged: the numbers grow every sweep.';
      return;
    }
    this.t += dt; this.nstep++;
    const A = this.a; let m = 0; for (let k = 0; k < A.length; k++) { const q = Math.abs(A[k]); if (!(q <= m)) m = q; }
    if (!Number.isFinite(m) || m > 1e6) this.blown = 'Numbers grew without limit (the scheme blew up).';
  }
  mass(): number {
    const a = this.o.eq === 'grayscott' ? this.b! : this.a; let s = 0; for (let k = 0; k < a.length; k++) s += a[k];
    return s * this.dx * this.dx;
  }
  energy(): number | null {
    if (this.o.eq !== 'wave') return null; const { N, a, dx } = this; let s = 0;
    if (this.nstep === 0) { for (let j = 0; j < N - 1; j++) for (let i = 0; i < N - 1; i++) { const k = j * N + i; s += ((a[k + 1] - a[k]) / dx) ** 2 + ((a[k + N] - a[k]) / dx) ** 2; } return 0.5 * this.o.coef ** 2 * s * dx * dx; }
    const uo = this.uo, dt = this.dt, c2 = this.o.coef ** 2;
    for (let j = 0; j < N - 1; j++) for (let i = 0; i < N - 1; i++) {
      const k = j * N + i; s += ((a[k] - uo[k]) / dt) ** 2 + c2 * (((a[k + 1] - a[k]) * (uo[k + 1] - uo[k]) + (a[k + N] - a[k]) * (uo[k + N] - uo[k])) / (dx * dx));
    }
    return 0.5 * s * dx * dx;
  }
  conserved(): { name: string; note: string } {
    const o = this.o;
    if (o.eq === 'heat') return { name: 'Heat ∫u dA', note: o.bc === 'fixed' ? 'drains out through the cold edges' : 'conserved: nothing leaves' };
    if (o.eq === 'wave') return { name: 'Energy', note: o.bc === 'absorbing' ? 'soaked up by the edge layer' : 'should stay constant' };
    if (o.eq === 'laplace') return { name: 'Residual', note: 'how far u is from solving the equation' };
    return { name: 'Total v', note: 'not conserved: the reaction makes and uses it' };
  }
  range(): [number, number] {
    const a = this.o.eq === 'grayscott' ? this.b! : this.a; let lo = Infinity, hi = -Infinity;
    for (let k = 0; k < a.length; k++) { lo = Math.min(lo, a[k]); hi = Math.max(hi, a[k]); }
    return [lo, hi];
  }
}

/* ---------------------------------------------------------------- colours */

function lut(stops: string[]): Uint8ClampedArray {
  const rgb = stops.map((s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)));
  const out = new Uint8ClampedArray(256 * 3);
  for (let i = 0; i < 256; i++) {
    const p = (i / 255) * (rgb.length - 1), k = Math.min(rgb.length - 2, Math.floor(p)), f = p - k;
    for (let c = 0; c < 3; c++) out[i * 3 + c] = rgb[k][c] + (rgb[k + 1][c] - rgb[k][c]) * f;
  }
  return out;
}
/** Viridis-like (colour-blind safe) for amounts, and a blue-white-orange map for numbers that can be negative. */
export const VIRIDIS = lut(['#440154', '#482878', '#3e4989', '#31688e', '#26828e', '#1f9e89', '#35b779', '#6ece58', '#b5de2b', '#fde725']);
export const DIVERGING = lut(['#2166ac', '#67a9cf', '#d1e5f0', '#f7f7f7', '#fddbc7', '#f1a340', '#b35806']);

export function colour(map: Uint8ClampedArray, v: number, lo: number, hi: number): [number, number, number] {
  const f = hi > lo ? (v - lo) / (hi - lo) : 0.5; const i = Math.max(0, Math.min(255, Math.round((Number.isFinite(f) ? f : 0.5) * 255)));
  return [map[i * 3], map[i * 3 + 1], map[i * 3 + 2]];
}

/** The time at which u = sin-like initial data on a periodic line first has a vertical slope under Burgers' equation. */
export function burgersBreakTime(u0: (x: number) => number, L: number, n = 2000): number | null {
  let mn = 0; const h = L / n;
  for (let i = 0; i < n; i++) { const d = (u0(((i + 1) % n) * h) - u0(((i - 1 + n) % n) * h)) / (2 * h); mn = Math.min(mn, d); }
  return mn < 0 ? -1 / mn : null;
}

/** Exact decay rate of the heat-equation sine mode sin(pi x / L) with u = 0 at both ends: exp(-D (pi/L)^2 t). */
export const heatModeDecay = (D: number, L: number, t: number) => Math.exp(-D * (Math.PI / L) ** 2 * t);

/** The one-soliton KdV solution u_t + 6 u u_x + u_xxx = 0: u = (c/2) sech^2( sqrt(c)/2 (x - c t - x0) ). */
export const kdvSoliton = (c: number, x0: number) => (x: number, t = 0) => (c / 2) / Math.cosh((Math.sqrt(c) / 2) * (x - c * t - x0)) ** 2;
