// #T1370 Soliton explorer: exact soliton solutions and their numerical evolution. Pure maths, no DOM.
//   KdV             u_t + 6 u u_x + u_xxx = 0           (u = (c/2) sech^2(sqrt(c)/2 (x - c t)): speed c = 2 x height)
//   NLS (bright)    i psi_t + psi_xx/2 + |psi|^2 psi = 0
//   NLS (dark)      i psi_t + psi_xx/2 - |psi|^2 psi = 0
//   sine-Gordon     u_tt - u_xx + sin u = 0

const TAU = 2 * Math.PI;
const sech = (x: number) => 1 / Math.cosh(x);

// ---------- exact solutions ----------
/** One KdV soliton of speed c (height c/2) at x0 when t = 0. */
export const kdv1 = (x: number, t: number, c: number, x0 = 0) => { const k = Math.sqrt(c) / 2, s = sech(k * (x - c * t - x0)); return (c / 2) * s * s; };

/** Hirota two-soliton solution u = 2 (ln f)_xx with f = 1 + e1 + e2 + A e1 e2, e_i = exp(k_i (x - k_i^2 t - x_i)), A = ((k1-k2)/(k1+k2))^2. Speeds k_i^2, heights k_i^2/2. Evaluated with scaled exponents so it never overflows. */
export function kdv2(x: number, t: number, k1: number, k2: number, x1 = 0, x2 = 0): number {
  const e1 = k1 * (x - k1 * k1 * t - x1), e2 = k2 * (x - k2 * k2 * t - x2), A = ((k1 - k2) / (k1 + k2)) ** 2;
  const ex = [0, e1, e2, e1 + e2 + Math.log(Math.max(A, 1e-300))], kk = [0, k1, k2, k1 + k2];
  const m = Math.max(...ex); let f = 0, fx = 0, fxx = 0;
  for (let j = 0; j < 4; j++) { const w = Math.exp(ex[j] - m); f += w; fx += w * kk[j]; fxx += w * kk[j] * kk[j]; }
  return 2 * (f * fxx - fx * fx) / (f * f);
}
/** Position shifts after the collision of KdV solitons with k1 > k2 (speeds k^2): the tall fast one jumps ahead, the short slow one is pushed back. */
export function kdvShifts(k1: number, k2: number) { const L = Math.log((k1 + k2) / (k1 - k2)); return { fast: 2 * L / k1, slow: -2 * L / k2 }; }

/** Bright NLS soliton: height eta, speed v, at x0 when t = 0. */
export function nlsBright(x: number, t: number, eta: number, v = 0, x0 = 0): [number, number] {
  const a = eta * sech(eta * (x - x0 - v * t)), ph = v * x + (eta * eta - v * v) * t / 2; return [a * Math.cos(ph), a * Math.sin(ph)];
}
/** Dark NLS soliton on a background of height 1 (defocusing sign). Speed v with |v| < 1, depth 1 - v^2 on the intensity. */
export function nlsDark(x: number, t: number, v = 0, x0 = 0): [number, number] {
  const b = Math.sqrt(1 - v * v), th = Math.tanh(b * (x - x0 - v * t)); const re = b * th, im = v; const ph = -t; // multiply by exp(-i t)
  return [re * Math.cos(ph) - im * Math.sin(ph), re * Math.sin(ph) + im * Math.cos(ph)];
}
/** Sine-Gordon kink (sign +1) or antikink (-1) with speed v. */
export const sgKink = (x: number, t: number, v = 0, sign = 1, x0 = 0) => { const g = 1 / Math.sqrt(1 - v * v); return sign * 4 * Math.atan(Math.exp(g * (x - x0 - v * t))); };
/** Kink and antikink that start far apart and collide at t = 0: u = 4 atan(sinh(g v t) / (v cosh(g x))). */
export const sgKinkAntikink = (x: number, t: number, v: number) => { const g = 1 / Math.sqrt(1 - v * v); return 4 * Math.atan(Math.sinh(g * v * t) / (v * Math.cosh(g * x))); };
/** Standing breather with frequency w (0 < w < 1): u = 4 atan( sqrt(1-w^2)/w sin(w t) / cosh(sqrt(1-w^2) x) ). */
export const sgBreather = (x: number, t: number, w: number) => { const b = Math.sqrt(1 - w * w); return 4 * Math.atan(b / w * Math.sin(w * t) / Math.cosh(b * x)); };
/** Energy of a sine-Gordon kink with speed v is 8 gamma; of a breather with frequency w is 16 sqrt(1-w^2). */
export const sgKinkEnergy = (v: number) => 8 / Math.sqrt(1 - v * v);
export const sgBreatherEnergy = (w: number) => 16 * Math.sqrt(1 - w * w);

// ---------- Fourier transform ----------
export class FFT {
  n: number; private cs: Float64Array; private sn: Float64Array; private rev: Uint32Array;
  constructor(n: number) {
    if (n < 2 || (n & (n - 1)) !== 0) throw new Error('size must be a power of two');
    this.n = n; this.cs = new Float64Array(n / 2); this.sn = new Float64Array(n / 2); this.rev = new Uint32Array(n);
    for (let i = 0; i < n / 2; i++) { this.cs[i] = Math.cos(TAU * i / n); this.sn[i] = Math.sin(TAU * i / n); }
    const bits = Math.log2(n); for (let i = 0; i < n; i++) { let r = 0; for (let b = 0; b < bits; b++) if (i & (1 << b)) r |= 1 << (bits - 1 - b); this.rev[i] = r; }
  }
  /** In place. inverse = true divides by n. */
  run(re: Float64Array, im: Float64Array, inverse = false) {
    const n = this.n, rev = this.rev;
    for (let i = 0; i < n; i++) { const j = rev[i]; if (j > i) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
    const sg = inverse ? 1 : -1;
    for (let size = 2; size <= n; size <<= 1) {
      const half = size >> 1, step = n / size;
      for (let s = 0; s < n; s += size) for (let k = 0; k < half; k++) {
        const wr = this.cs[k * step], wi = sg * this.sn[k * step]; const a = s + k, b = a + half;
        const tr = re[b] * wr - im[b] * wi, ti = re[b] * wi + im[b] * wr;
        re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti;
      }
    }
    if (inverse) for (let i = 0; i < n; i++) { re[i] /= n; im[i] /= n; }
  }
}
/** Wave numbers for an N-point periodic grid of length L, in FFT order. */
export function wavenumbers(N: number, L: number): Float64Array { const k = new Float64Array(N); for (let i = 0; i < N; i++) k[i] = TAU / L * (i <= N / 2 ? i : i - N); return k; }

// ---------- KdV on a periodic box: pseudo-spectral, integrating-factor RK4, 2/3 dealiasing ----------
export class KdV {
  N: number; L: number; x: Float64Array; k: Float64Array; u: Float64Array; t = 0; private f: FFT; private re: Float64Array; private im: Float64Array; private kmax: number;
  constructor(N: number, L: number, u0: (x: number) => number) {
    this.N = N; this.L = L; this.f = new FFT(N); this.x = new Float64Array(N); this.u = new Float64Array(N); this.k = wavenumbers(N, L);
    for (let i = 0; i < N; i++) { this.x[i] = -L / 2 + L * i / N; this.u[i] = u0(this.x[i]); }
    this.re = new Float64Array(N); this.im = new Float64Array(N); this.kmax = Math.PI * N / L;
  }
  /** A time step that is safe for this height. */
  dtFor(): number { let m = 0; for (const v of this.u) m = Math.max(m, Math.abs(v)); return Math.min(0.01, 1.2 / (6 * Math.max(m, 0.5) * this.kmax)); }
  private nonlin(vr: Float64Array, vi: Float64Array, outR: Float64Array, outI: Float64Array) {
    // vr, vi: spectrum of u in the rotated frame is given already unrotated here; compute -3 i k FFT(u^2)
    const N = this.N, f = this.f; const a = Float64Array.from(vr), b = Float64Array.from(vi);
    f.run(a, b, true); for (let i = 0; i < N; i++) { a[i] = a[i] * a[i]; b[i] = 0; } f.run(a, b);
    const cut = (2 / 3) * (N / 2) * TAU / this.L;
    for (let i = 0; i < N; i++) { const k = this.k[i]; if (Math.abs(k) > cut) { outR[i] = 0; outI[i] = 0; continue; } outR[i] = 3 * k * b[i]; outI[i] = -3 * k * a[i]; } // -3 i k * (a + i b)
  }
  step(dt: number) {
    const N = this.N, k = this.k; const ur = Float64Array.from(this.u), ui = new Float64Array(N); this.f.run(ur, ui);
    const E1r = new Float64Array(N), E1i = new Float64Array(N), E2r = new Float64Array(N), E2i = new Float64Array(N);
    for (let i = 0; i < N; i++) { const th = k[i] ** 3 * dt; E1r[i] = Math.cos(th); E1i[i] = Math.sin(th); E2r[i] = Math.cos(th / 2); E2i[i] = Math.sin(th / 2); }
    const Z = () => new Float64Array(N);
    const rot = (ar: Float64Array, ai: Float64Array, er: Float64Array, ei: Float64Array, or: Float64Array, oi: Float64Array) => { for (let i = 0; i < N; i++) { const x = ar[i] * er[i] - ai[i] * ei[i], y = ar[i] * ei[i] + ai[i] * er[i]; or[i] = x; oi[i] = y; } };
    const ar = Z(), ai = Z(), br = Z(), bi = Z(), cr = Z(), ci = Z(), dr = Z(), di = Z(), tr = Z(), ti = Z(), sr = Z(), si = Z();
    this.nonlin(ur, ui, ar, ai); for (let i = 0; i < N; i++) { ar[i] *= dt; ai[i] *= dt; }
    for (let i = 0; i < N; i++) { tr[i] = ur[i] + ar[i] / 2; ti[i] = ui[i] + ai[i] / 2; } rot(tr, ti, E2r, E2i, sr, si);
    this.nonlin(sr, si, br, bi); for (let i = 0; i < N; i++) { br[i] *= dt; bi[i] *= dt; }
    rot(ur, ui, E2r, E2i, tr, ti); for (let i = 0; i < N; i++) { tr[i] += br[i] / 2; ti[i] += bi[i] / 2; }
    this.nonlin(tr, ti, cr, ci); for (let i = 0; i < N; i++) { cr[i] *= dt; ci[i] *= dt; }
    rot(ur, ui, E1r, E1i, tr, ti); rot(cr, ci, E2r, E2i, sr, si); for (let i = 0; i < N; i++) { tr[i] += sr[i]; ti[i] += si[i]; }
    this.nonlin(tr, ti, dr, di); for (let i = 0; i < N; i++) { dr[i] *= dt; di[i] *= dt; }
    // u_new = E u + (E a + 2 E2 (b + c) + d) / 6
    const e1r = Z(), e1i = Z(), e2r = Z(), e2i = Z(); rot(ar, ai, E1r, E1i, e1r, e1i);
    for (let i = 0; i < N; i++) { tr[i] = br[i] + cr[i]; ti[i] = bi[i] + ci[i]; } rot(tr, ti, E2r, E2i, e2r, e2i); rot(ur, ui, E1r, E1i, sr, si);
    for (let i = 0; i < N; i++) { ur[i] = sr[i] + (e1r[i] + 2 * e2r[i] + dr[i]) / 6; ui[i] = si[i] + (e1i[i] + 2 * e2i[i] + di[i]) / 6; }
    this.f.run(ur, ui, true); for (let i = 0; i < N; i++) this.u[i] = ur[i]; this.t += dt;
  }
  mass(): number { let s = 0; for (const v of this.u) s += v; return s * this.L / this.N; }
  /** integral of u^2 (momentum). */
  l2(): number { let s = 0; for (const v of this.u) s += v * v; return s * this.L / this.N; }
  /** KdV energy: integral of (u^3 - u_x^2 / 2), computed spectrally. */
  energy(): number { const N = this.N, ur = Float64Array.from(this.u), ui = new Float64Array(N); this.f.run(ur, ui); let sx = 0; for (let i = 0; i < N; i++) sx += this.k[i] ** 2 * (ur[i] * ur[i] + ui[i] * ui[i]); sx /= N * N; let s3 = 0; for (const v of this.u) s3 += v * v * v; return (s3 / N - sx / 2) * this.L; }
}

// ---------- NLS on a periodic box: split-step Fourier (Strang) ----------
export class NLS {
  N: number; L: number; x: Float64Array; k: Float64Array; re: Float64Array; im: Float64Array; g: number; t = 0; private f: FFT;
  /** g = +1 bright (focusing), g = -1 dark (defocusing). Equation: i psi_t = -psi_xx/2 - g |psi|^2 psi. */
  constructor(N: number, L: number, g: number, psi0: (x: number) => [number, number]) {
    this.N = N; this.L = L; this.g = g; this.f = new FFT(N); this.x = new Float64Array(N); this.re = new Float64Array(N); this.im = new Float64Array(N); this.k = wavenumbers(N, L);
    for (let i = 0; i < N; i++) { this.x[i] = -L / 2 + L * i / N; const p = psi0(this.x[i]); this.re[i] = p[0]; this.im[i] = p[1]; }
  }
  private nl(h: number) { for (let i = 0; i < this.N; i++) { const th = this.g * (this.re[i] ** 2 + this.im[i] ** 2) * h, c = Math.cos(th), s = Math.sin(th); const a = this.re[i] * c - this.im[i] * s, b = this.re[i] * s + this.im[i] * c; this.re[i] = a; this.im[i] = b; } }
  step(dt: number) {
    this.nl(dt / 2); this.f.run(this.re, this.im);
    for (let i = 0; i < this.N; i++) { const th = -(this.k[i] ** 2) * dt / 2, c = Math.cos(th), s = Math.sin(th); const a = this.re[i] * c - this.im[i] * s, b = this.re[i] * s + this.im[i] * c; this.re[i] = a; this.im[i] = b; }
    this.f.run(this.re, this.im, true); this.nl(dt / 2); this.t += dt;
  }
  mass(): number { let s = 0; for (let i = 0; i < this.N; i++) s += this.re[i] ** 2 + this.im[i] ** 2; return s * this.L / this.N; }
  /** Energy: integral of |psi_x|^2/2 - g |psi|^4 / 2. */
  energy(): number {
    const N = this.N, a = Float64Array.from(this.re), b = Float64Array.from(this.im); this.f.run(a, b); let kin = 0; for (let i = 0; i < N; i++) kin += this.k[i] ** 2 * (a[i] * a[i] + b[i] * b[i]); kin /= N * N;
    let q = 0; for (let i = 0; i < N; i++) q += (this.re[i] ** 2 + this.im[i] ** 2) ** 2; return (kin / 2 - this.g * q / N / 2) * this.L;
  }
  /** Momentum: integral of Im(conj(psi) psi_x). */
  momentum(): number { const N = this.N, a = Float64Array.from(this.re), b = Float64Array.from(this.im); this.f.run(a, b); let s = 0; for (let i = 0; i < N; i++) s += this.k[i] * (a[i] * a[i] + b[i] * b[i]); return s / (N * N) * this.L; }
  amp(i: number) { return Math.hypot(this.re[i], this.im[i]); }
}

// ---------- sine-Gordon: leapfrog finite differences, ends held at their start values ----------
export class SineGordon {
  N: number; L: number; x: Float64Array; u: Float64Array; ut: Float64Array; dx: number; t = 0; private prev: Float64Array;
  constructor(N: number, L: number, u0: (x: number) => number, ut0: (x: number) => number = () => 0) {
    this.N = N; this.L = L; this.dx = L / (N - 1); this.x = new Float64Array(N); this.u = new Float64Array(N); this.ut = new Float64Array(N); this.prev = new Float64Array(N);
    for (let i = 0; i < N; i++) { this.x[i] = -L / 2 + i * this.dx; this.u[i] = u0(this.x[i]); this.ut[i] = ut0(this.x[i]); }
    const dt = this.dt(); for (let i = 1; i < N - 1; i++) { const acc = (this.u[i + 1] - 2 * this.u[i] + this.u[i - 1]) / (this.dx * this.dx) - Math.sin(this.u[i]); this.prev[i] = this.u[i] - dt * this.ut[i] + 0.5 * dt * dt * acc; }
    this.prev[0] = this.u[0]; this.prev[N - 1] = this.u[N - 1];
  }
  dt() { return 0.5 * this.dx; }
  /** One leapfrog step with the fixed dt (do not change dt between steps). */
  step() {
    const N = this.N, dt = this.dt(), r = (dt / this.dx) ** 2; const nu = new Float64Array(N); nu[0] = this.u[0]; nu[N - 1] = this.u[N - 1];
    for (let i = 1; i < N - 1; i++) nu[i] = 2 * this.u[i] - this.prev[i] + r * (this.u[i + 1] - 2 * this.u[i] + this.u[i - 1]) - dt * dt * Math.sin(this.u[i]);
    for (let i = 0; i < N; i++) { this.ut[i] = (nu[i] - this.prev[i]) / (2 * dt); }
    this.prev = this.u; this.u = nu; this.t += dt;
  }
  /** Energy: integral of u_t^2/2 + u_x^2/2 + (1 - cos u). The velocity is averaged between the two time levels so the sum is conserved to second order. */
  energy(): number {
    const N = this.N, dt = this.dt(); let s = 0;
    for (let i = 0; i < N - 1; i++) { const ux = (this.u[i + 1] - this.u[i]) / this.dx, um = (this.u[i + 1] + this.u[i]) / 2; const vt = ((this.u[i] - this.prev[i]) + (this.u[i + 1] - this.prev[i + 1])) / 2 / dt; s += 0.5 * vt * vt + 0.5 * ux * ux + 1 - Math.cos(um); }
    return s * this.dx;
  }
}

// ---------- how many solitons will an initial KdV hump make? ----------
/** Negative eigenvalues of -psi'' - u0 psi on [-L/2, L/2] (finite differences, Sturm bisection). Each eigenvalue -kappa^2 becomes one KdV soliton of height 2 kappa^2 and speed 4 kappa^2. */
export function kdvSolitonContent(u0: (x: number) => number, L = 60, N = 2400): { kappa: number; height: number; speed: number }[] {
  const dx = L / N, d: number[] = [], h = -1 / (dx * dx);
  for (let i = 0; i < N; i++) d.push(2 / (dx * dx) - u0(-L / 2 + (i + 0.5) * dx));
  const count = (lam: number) => { let c = 0, q = d[0] - lam; if (q < 0) c++; for (let i = 1; i < N; i++) { if (q === 0) q = 1e-300; q = d[i] - lam - h * h / q; if (q < 0) c++; } return c; };
  let lo = -Math.max(...d.map((v) => Math.abs(v))) - 1; const out: number[] = []; const total = count(0);
  for (let j = 1; j <= total; j++) { let a = lo, b = 0; for (let it = 0; it < 80; it++) { const m = (a + b) / 2; if (count(m) >= j) b = m; else a = m; } out.push((a + b) / 2); }
  return out.map((lam) => { const kappa = Math.sqrt(-lam); return { kappa, height: 2 * kappa * kappa, speed: 4 * kappa * kappa }; }).sort((p, q) => q.height - p.height);
}

/** Positions and heights of the local maxima of a sampled field, tallest first (parabola fitted through the top three points). */
export function peaks(x: ArrayLike<number>, u: ArrayLike<number>, minHeight: number): { x: number; h: number }[] {
  const out: { x: number; h: number }[] = []; const N = u.length; const dx = x[1] - x[0];
  for (let i = 0; i < N; i++) { const a = u[(i + N - 1) % N], b = u[i], c = u[(i + 1) % N]; if (b > a && b >= c && b >= minHeight) { const den = a - 2 * b + c; const off = den < 0 ? 0.5 * (a - c) / den : 0; out.push({ x: x[i] + off * dx, h: b - 0.25 * (a - c) * off }); } }
  return out.sort((p, q) => q.h - p.h);
}
