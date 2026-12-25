// Pseudo-spectral solver for 2D incompressible Navier-Stokes on a periodic box [0, 2 pi)^2, in vorticity form:
//   dw/dt + u . grad w = nu lap w - nuH (-lap)^p w - mu w + f
// with u = (dpsi/dy, -dpsi/dx), w = -lap psi. Fields live on an N x N grid (N a power of two, up to 512), derivatives are
// exact in Fourier space, the nonlinear term is de-aliased with the 2/3 rule and the linear damping is handled exactly
// by an integrating factor, with classical RK4 for the rest (IFRK4). Plain TypeScript, no DOM; checked in
// tests/research2/turbulence-2d.mjs against a numpy implementation of the same scheme and against exact solutions.

/** Seeded random numbers (mulberry32). */
export function rng(seed: number) {
  let s = (seed >>> 0) || 1;
  const next = () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const gauss = () => { let u = 0; while (u === 0) u = next(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * next()); };
  return { next, gauss };
}

/** 2D complex FFT on an N x N grid (row-major, index iy * N + ix). Forward is unscaled, inverse is scaled by 1/N^2. */
export class Fft2 {
  readonly N: number; private cos: Float64Array; private sin: Float64Array; private rev: Uint32Array; private tr: Float64Array; private ti: Float64Array;
  constructor(N: number) {
    if (!Number.isInteger(N) || N < 4 || (N & (N - 1)) !== 0) throw new Error('The grid size must be a power of two (8, 16, ..., 512).');
    this.N = N; this.cos = new Float64Array(N / 2); this.sin = new Float64Array(N / 2); this.rev = new Uint32Array(N);
    for (let i = 0; i < N / 2; i++) { this.cos[i] = Math.cos((2 * Math.PI * i) / N); this.sin[i] = Math.sin((2 * Math.PI * i) / N); }
    const bits = Math.log2(N);
    for (let i = 0; i < N; i++) { let r = 0; for (let b = 0; b < bits; b++) if (i & (1 << b)) r |= 1 << (bits - 1 - b); this.rev[i] = r; }
    this.tr = new Float64Array(N); this.ti = new Float64Array(N);
  }
  /** In-place 1D transform of the N values re[o + s * j], im[o + s * j]. */
  private line(re: Float64Array, im: Float64Array, o: number, s: number, inv: boolean) {
    const N = this.N, tr = this.tr, ti = this.ti, rev = this.rev;
    for (let j = 0; j < N; j++) { const p = o + s * rev[j]; tr[j] = re[p]; ti[j] = im[p]; }
    const sg = inv ? 1 : -1;
    for (let len = 2; len <= N; len <<= 1) {
      const half = len >> 1, step = N / len;
      for (let i = 0; i < N; i += len) {
        for (let j = 0, t = 0; j < half; j++, t += step) {
          const wr = this.cos[t], wi = sg * this.sin[t], a = i + j, b = a + half;
          const xr = tr[b] * wr - ti[b] * wi, xi = tr[b] * wi + ti[b] * wr;
          tr[b] = tr[a] - xr; ti[b] = ti[a] - xi; tr[a] += xr; ti[a] += xi;
        }
      }
    }
    for (let j = 0; j < N; j++) { const p = o + s * j; re[p] = tr[j]; im[p] = ti[j]; }
  }
  forward(re: Float64Array, im: Float64Array) { const N = this.N; for (let y = 0; y < N; y++) this.line(re, im, y * N, 1, false); for (let x = 0; x < N; x++) this.line(re, im, x, N, false); }
  inverse(re: Float64Array, im: Float64Array) {
    const N = this.N; for (let y = 0; y < N; y++) this.line(re, im, y * N, 1, true); for (let x = 0; x < N; x++) this.line(re, im, x, N, true);
    const sc = 1 / (N * N); for (let i = 0; i < N * N; i++) { re[i] *= sc; im[i] *= sc; }
  }
}

export type Forcing =
  | { kind: 'none' }
  | { kind: 'kolmogorov'; amp: number; n: number }              // f_x = amp cos(n y): vorticity forcing amp n sin(n y)
  | { kind: 'band'; eps: number; kf: number; width: number };   // random in time, flat in the shell kf +/- width/2, injects eps per unit time

export type Params = { N: number; nu: number; nuH: number; pH: number; mu: number; forcing: Forcing; seed: number };

export const DEFAULTS: Params = { N: 64, nu: 0.01, nuH: 0, pH: 4, mu: 0, forcing: { kind: 'none' }, seed: 1 };

/** Hyperviscosity coefficient that damps the grid limit k = N/3 at the given rate (per unit time). */
export const nuHFromRate = (rate: number, N: number, pH: number) => (rate <= 0 ? 0 : rate / Math.pow(N / 3, 2 * pH));

export class Turbulence2D {
  readonly N: number; readonly p: Params; readonly fft: Fft2; t = 0; steps = 0;
  /** vorticity in Fourier space (forward FFT of w, unscaled) */
  wr: Float64Array; wi: Float64Array;
  /** velocity from the latest right-hand-side evaluation (real space) */
  u: Float64Array; v: Float64Array;
  private kx: Float64Array; private k2: Float64Array; private mask: Uint8Array; private L: Float64Array;
  private ar: Float64Array; private ai: Float64Array; private br: Float64Array; private bi: Float64Array; private cr: Float64Array; private ci: Float64Array; private dr: Float64Array; private di: Float64Array;
  private sr: Float64Array; private si: Float64Array; private pr: Float64Array; private pi: Float64Array; private qr: Float64Array; private qi: Float64Array;
  private fr: Float64Array | null = null; private fi: Float64Array | null = null; private bandIdx: Int32Array | null = null; private bandSigma = 0;
  private rand: ReturnType<typeof rng>; private eCache = new Map<number, [Float64Array, Float64Array]>();
  px: Float64Array = new Float64Array(0); py: Float64Array = new Float64Array(0);

  constructor(p: Partial<Params> = {}) {
    this.p = { ...DEFAULTS, ...p }; const N = (this.N = this.p.N);
    if (!(this.p.nu >= 0) || !(this.p.nuH >= 0) || !(this.p.mu >= 0)) throw new Error('Viscosity, hyperviscosity and friction cannot be negative.');
    this.fft = new Fft2(N); const n2 = N * N, mk = () => new Float64Array(n2);
    this.wr = mk(); this.wi = mk(); this.u = mk(); this.v = mk();
    this.ar = mk(); this.ai = mk(); this.br = mk(); this.bi = mk(); this.cr = mk(); this.ci = mk(); this.dr = mk(); this.di = mk();
    this.sr = mk(); this.si = mk(); this.pr = mk(); this.pi = mk(); this.qr = mk(); this.qi = mk();
    this.kx = new Float64Array(N); for (let i = 0; i < N; i++) this.kx[i] = i <= N / 2 ? i : i - N;
    this.k2 = mk(); this.mask = new Uint8Array(n2); this.L = mk();
    const kmax = N / 3, { nu, nuH, pH, mu } = this.p;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const a = this.kx[i], b = this.kx[j], k2 = a * a + b * b, id = j * N + i;
      this.k2[id] = k2; this.mask[id] = Math.abs(a) <= kmax && Math.abs(b) <= kmax && !(i === N / 2 || j === N / 2) ? 1 : 0;
      this.L[id] = nu * k2 + (nuH > 0 ? nuH * Math.pow(k2, pH) : 0) + mu;
    }
    this.rand = rng(this.p.seed * 7919 + 13);
    const f = this.p.forcing;
    if (f.kind === 'kolmogorov') {
      // vorticity forcing amp * n * sin(n y), a single Fourier pair at (0, +/- n)
      const fr = (this.fr = mk()), fi = (this.fi = mk()), n = Math.round(f.n);
      if (n < 1 || n >= N / 3) throw new Error('The forcing wavenumber must be between 1 and N/3.');
      const g = f.amp * n; // g sin(n y) = g (e^{iny} - e^{-iny}) / (2i): coefficient -i g/2 at +n, +i g/2 at -n; times N^2 for the unscaled FFT
      fi[n * N] = (-g / 2) * n2; fi[(N - n) * N] = (g / 2) * n2; void fr;
    } else if (f.kind === 'band') {
      const idx: number[] = []; let s = 0;
      for (let id = 0; id < n2; id++) { const k = Math.sqrt(this.k2[id]); if (this.mask[id] && k >= f.kf - f.width / 2 && k < f.kf + f.width / 2 && k > 0) { idx.push(id); s += 1 / this.k2[id]; } }
      if (!idx.length) throw new Error('No Fourier modes lie in the forcing band: widen it or move it inside 1 to N/3.');
      this.bandIdx = Int32Array.from(idx); this.bandSigma = Math.sqrt((2 * f.eps) / s);
    }
  }

  /** Change the damping while running (the time step cache is cleared). */
  setDamping(nu: number, nuH: number, mu: number) {
    if (!(nu >= 0) || !(nuH >= 0) || !(mu >= 0)) throw new Error('Viscosity, hyperviscosity and friction cannot be negative.');
    Object.assign(this.p, { nu, nuH, mu });
    for (let id = 0; id < this.L.length; id++) this.L[id] = nu * this.k2[id] + (nuH > 0 ? nuH * Math.pow(this.k2[id], this.p.pH) : 0) + mu;
    this.eCache.clear();
  }
  private expo(dt: number) {
    let e = this.eCache.get(dt); if (e) return e;
    const n2 = this.N * this.N, h = new Float64Array(n2), f = new Float64Array(n2);
    for (let i = 0; i < n2; i++) { h[i] = Math.exp((-this.L[i] * dt) / 2); f[i] = h[i] * h[i]; }
    if (this.eCache.size > 8) this.eCache.clear();
    e = [h, f]; this.eCache.set(dt, e); return e;
  }

  /** Replace the vorticity by the real-space field w (zero-mean part only, de-aliased). */
  setVorticity(w: ArrayLike<number>) {
    const n2 = this.N * this.N; for (let i = 0; i < n2; i++) { this.wr[i] = w[i]; this.wi[i] = 0; }
    this.fft.forward(this.wr, this.wi); this.project();
  }
  /** Set from a velocity field: w = dv/dx - du/dy. */
  setVelocity(u: ArrayLike<number>, v: ArrayLike<number>) {
    const N = this.N, n2 = N * N, ur = new Float64Array(n2), ui = new Float64Array(n2), vr = new Float64Array(n2), vi = new Float64Array(n2);
    for (let i = 0; i < n2; i++) { ur[i] = u[i]; vr[i] = v[i]; }
    this.fft.forward(ur, ui); this.fft.forward(vr, vi);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const id = j * N + i, kx = this.kx[i], ky = this.kx[j];
      // i kx v - i ky u
      this.wr[id] = -kx * vi[id] + ky * ui[id]; this.wi[id] = kx * vr[id] - ky * ur[id];
    }
    this.project();
  }
  private project() { const n2 = this.N * this.N; this.wr[0] = 0; this.wi[0] = 0; for (let i = 0; i < n2; i++) if (!this.mask[i]) { this.wr[i] = 0; this.wi[i] = 0; } }

  /** Nonlinear term plus deterministic forcing, in Fourier space: out = FFT(-u . grad w) + f. Leaves u, v in this.u, this.v. */
  private rhs(wr: Float64Array, wi: Float64Array, outR: Float64Array, outI: Float64Array) {
    const N = this.N, n2 = N * N, kx = this.kx, k2 = this.k2, pr = this.pr, pi = this.pi, qr = this.qr, qi = this.qi;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const id = j * N + i, a = kx[i], b = kx[j], r = wr[id], m = wi[id], inv = k2[id] > 0 ? 1 / k2[id] : 0, sr = r * inv, si = m * inv;
      pr[id] = a * sr - b * si; pi[id] = b * sr + a * si;           // u-hat + i v-hat
      qr[id] = -a * m - b * r; qi[id] = a * r - b * m;               // dw/dx-hat + i dw/dy-hat
    }
    this.fft.inverse(pr, pi); this.fft.inverse(qr, qi);
    const u = this.u, v = this.v;
    for (let i = 0; i < n2; i++) { u[i] = pr[i]; v[i] = pi[i]; outR[i] = -(pr[i] * qr[i] + pi[i] * qi[i]); outI[i] = 0; }
    this.fft.forward(outR, outI);
    for (let i = 0; i < n2; i++) if (!this.mask[i]) { outR[i] = 0; outI[i] = 0; }
    if (this.fr && this.fi) for (let i = 0; i < n2; i++) { outR[i] += this.fr[i]; outI[i] += this.fi[i]; }
  }

  /** One IFRK4 step of size dt (plus the random band forcing, added as an Ito increment). */
  step(dt: number) {
    const n2 = this.N * this.N, [E, E2] = this.expo(dt), w = this.wr, wi = this.wi;
    const { ar, ai, br, bi, cr, ci, dr, di, sr, si } = this;
    this.rhs(w, wi, ar, ai); for (let i = 0; i < n2; i++) { ar[i] *= dt; ai[i] *= dt; }
    for (let i = 0; i < n2; i++) { sr[i] = E[i] * (w[i] + ar[i] / 2); si[i] = E[i] * (wi[i] + ai[i] / 2); }
    this.rhs(sr, si, br, bi); for (let i = 0; i < n2; i++) { br[i] *= dt; bi[i] *= dt; }
    for (let i = 0; i < n2; i++) { sr[i] = E[i] * w[i] + br[i] / 2; si[i] = E[i] * wi[i] + bi[i] / 2; }
    this.rhs(sr, si, cr, ci); for (let i = 0; i < n2; i++) { cr[i] *= dt; ci[i] *= dt; }
    for (let i = 0; i < n2; i++) { sr[i] = E2[i] * w[i] + E[i] * cr[i]; si[i] = E2[i] * wi[i] + E[i] * ci[i]; }
    this.rhs(sr, si, dr, di); for (let i = 0; i < n2; i++) { dr[i] *= dt; di[i] *= dt; }
    for (let i = 0; i < n2; i++) {
      w[i] = E2[i] * w[i] + (E2[i] * ar[i] + 2 * E[i] * (br[i] + cr[i]) + dr[i]) / 6;
      wi[i] = E2[i] * wi[i] + (E2[i] * ai[i] + 2 * E[i] * (bi[i] + ci[i]) + di[i]) / 6;
    }
    if (this.bandIdx) {
      // Ito noise on the band, Hermitian-symmetric: the same increment on k and -k (conjugated)
      const N = this.N, amp = this.bandSigma * Math.sqrt(dt) * n2 / Math.SQRT2, idx = this.bandIdx;
      for (let q = 0; q < idx.length; q++) {
        const id = idx[q], ix = id % N, iy = (id - ix) / N, jd = ((N - iy) % N) * N + ((N - ix) % N);
        if (jd < id) continue; const g1 = this.rand.gauss() * amp, g2 = this.rand.gauss() * amp;
        w[id] += g1; wi[id] += g2; if (jd !== id) { w[jd] += g1; wi[jd] -= g2; }
      }
    }
    this.t += dt; this.steps++;
  }

  /** Largest speed from the latest evaluation (call after step) or computed fresh when none. */
  maxSpeed() { let m = 0; for (let i = 0; i < this.u.length; i++) { const s = this.u[i] * this.u[i] + this.v[i] * this.v[i]; if (s > m) m = s; } return Math.sqrt(m); }
  /** Refresh this.u and this.v from the current vorticity. */
  updateVelocity() { this.rhs(this.wr, this.wi, this.sr, this.si); }
  /** A time step that keeps u kmax dt about cfl * 1.5 (RK4 is stable to about 2.8). */
  stableDt(cfl = 0.5) { const um = Math.max(this.maxSpeed(), 1e-9), kmax = this.N / 3; return Math.min(0.1, (cfl * 1.5) / (um * kmax * Math.SQRT2)); }

  /** Vorticity in real space. */
  vorticity(out = new Float64Array(this.N * this.N)) { const re = Float64Array.from(this.wr), im = Float64Array.from(this.wi); this.fft.inverse(re, im); out.set(re); return out; }
  /** Energy 1/2 <|u|^2> and enstrophy 1/2 <w^2> (box averages), from Parseval. */
  energy() { const n4 = Math.pow(this.N, 4); let s = 0; for (let i = 1; i < this.wr.length; i++) if (this.k2[i] > 0) s += (this.wr[i] ** 2 + this.wi[i] ** 2) / this.k2[i]; return s / (2 * n4); }
  enstrophy() { const n4 = Math.pow(this.N, 4); let s = 0; for (let i = 0; i < this.wr.length; i++) s += this.wr[i] ** 2 + this.wi[i] ** 2; return s / (2 * n4); }
  /** Shell-summed energy spectrum E(k), k = 1..N/2 (index k - 1); the sum over k is the energy. */
  spectrum() {
    const N = this.N, n4 = Math.pow(N, 4), out = new Float64Array(N / 2);
    for (let i = 1; i < this.wr.length; i++) { const k = Math.round(Math.sqrt(this.k2[i])); if (k >= 1 && k <= N / 2) out[k - 1] += (this.wr[i] ** 2 + this.wi[i] ** 2) / (2 * n4 * this.k2[i]); }
    return out;
  }
  /** Largest |div u| from the FFTs of the real-space velocity, relative to the largest |u_hat k|. A check, ~1e-15. */
  divergence() {
    this.updateVelocity(); const N = this.N, n2 = N * N, ur = Float64Array.from(this.u), ui = new Float64Array(n2), vr = Float64Array.from(this.v), vi = new Float64Array(n2);
    this.fft.forward(ur, ui); this.fft.forward(vr, vi); let m = 0, s = 0;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const id = j * N + i, a = this.kx[i], b = this.kx[j]; if (i === N / 2 || j === N / 2) continue;
      const dre = -a * ui[id] - b * vi[id], dim = a * ur[id] + b * vr[id]; m = Math.max(m, Math.hypot(dre, dim)); s = Math.max(s, Math.hypot(a, b) * Math.hypot(ur[id], ui[id], vr[id], vi[id]));
    }
    return m / Math.max(s, 1e-300);
  }

  // ----- passive tracer particles, advected by the latest velocity with bilinear interpolation -----
  seedTracers(n: number, kind: 'stripes' | 'blob' = 'stripes') {
    this.px = new Float64Array(n); this.py = new Float64Array(n); const r = rng(this.p.seed + 99);
    for (let i = 0; i < n; i++) { this.px[i] = r.next() * 2 * Math.PI; this.py[i] = r.next() * 2 * Math.PI; if (kind === 'blob') { this.px[i] = Math.PI + 0.8 * r.gauss(); this.py[i] = Math.PI + 0.8 * r.gauss(); } }
  }
  advectTracers(dt: number) {
    const N = this.N, h = (2 * Math.PI) / N, TP = 2 * Math.PI, u = this.u, v = this.v;
    for (let q = 0; q < this.px.length; q++) {
      const fx = this.px[q] / h, fy = this.py[q] / h, i0 = Math.floor(fx), j0 = Math.floor(fy), ax = fx - i0, ay = fy - j0, i1 = (i0 + 1) % N, j1 = (j0 + 1) % N, ia = ((i0 % N) + N) % N, ja = ((j0 % N) + N) % N;
      const a = ja * N + ia, b = ja * N + i1, c = j1 * N + ia, d = j1 * N + i1, w00 = (1 - ax) * (1 - ay), w10 = ax * (1 - ay), w01 = (1 - ax) * ay, w11 = ax * ay;
      let x = this.px[q] + dt * (u[a] * w00 + u[b] * w10 + u[c] * w01 + u[d] * w11), y = this.py[q] + dt * (v[a] * w00 + v[b] * w10 + v[c] * w01 + v[d] * w11);
      x %= TP; if (x < 0) x += TP; y %= TP; if (y < 0) y += TP; this.px[q] = x; this.py[q] = y;
    }
  }
}

// ----- initial conditions, as real-space vorticity or velocity on the N x N grid -----
const grid = (N: number, f: (x: number, y: number) => number) => { const o = new Float64Array(N * N), h = (2 * Math.PI) / N; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) o[j * N + i] = f(i * h, j * h); return o; };
/** Taylor-Green vortex: u = cos x sin y, v = -sin x cos y, w = -2 cos x cos y (an exact solution, decays as exp(-nu k^2 t) with k^2 = 2). */
export const taylorGreen = (N: number) => grid(N, (x, y) => -2 * Math.cos(x) * Math.cos(y));
/** Double shear layer (Kelvin-Helmholtz): two tanh shear layers of width delta, perturbed by eps sin(x). Returns the velocity. */
export function doubleShear(N: number, delta = Math.PI / 15, eps = 0.05) {
  return { u: grid(N, (_x, y) => (y <= Math.PI ? Math.tanh((y - Math.PI / 2) / delta) : Math.tanh((1.5 * Math.PI - y) / delta))), v: grid(N, (x) => eps * Math.sin(x)) };
}
/** Two like-signed Gaussian vortices a distance d apart with core radius s (periodic images included). */
export function vortexPair(N: number, d = 1.2, s = 0.4, circ = 1) {
  const TP = 2 * Math.PI, g = (x: number, y: number, cx: number, cy: number) => { let acc = 0; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const dx = x - cx + a * TP, dy = y - cy + b * TP; acc += Math.exp(-(dx * dx + dy * dy) / (2 * s * s)); } return acc; };
  return grid(N, (x, y) => (circ / (2 * Math.PI * s * s)) * (g(x, y, Math.PI - d / 2, Math.PI) + g(x, y, Math.PI + d / 2, Math.PI)));
}
/** Random vorticity with an energy spectrum peaked at k0 (Gaussian random phases), scaled to total energy E0. */
export function randomVorticity(N: number, k0 = 10, E0 = 0.5, seed = 1) {
  const t = new Turbulence2D({ N, nu: 0, seed }), r = rng(seed), n2 = N * N, re = new Float64Array(n2), im = new Float64Array(n2);
  for (let i = 0; i < n2; i++) re[i] = r.gauss();
  t.fft.forward(re, im);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = i <= N / 2 ? i : i - N, b = j <= N / 2 ? j : j - N, k = Math.hypot(a, b), f = k === 0 ? 0 : Math.exp(-0.5 * Math.pow((k - k0) / (0.35 * k0), 2)); re[j * N + i] *= f; im[j * N + i] *= f; }
  t.fft.inverse(re, im); t.setVorticity(re); const sc = Math.sqrt(E0 / t.energy()); for (let i = 0; i < n2; i++) re[i] *= sc; return re;
}
/** Laminar Kolmogorov flow: w = (amp n / L) sin(n y) is steady when the damping rate of mode n is L (L = nu n^2 + nuH n^2p + mu), plus small noise to trigger the instability. */
export function kolmogorovFlow(N: number, amp: number, L: number, n: number, noise = 0.05, seed = 1) {
  const A = (amp * n) / L, r = rng(seed), w = grid(N, (_x, y) => A * Math.sin(n * y)); for (let i = 0; i < w.length; i++) w[i] += noise * A * r.gauss() * 0.2; return w;
}
