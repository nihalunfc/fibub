// 1D electrostatic particle-in-cell (periodic): cloud-in-cell weighting, FFT Poisson solver (spectral or finite-difference
// operators), leapfrog pusher, many species; plus the plasma dispersion function, kinetic linear theory (complex roots of the
// dielectric function), growth/damping-rate fits and omega-k spectra. Plain TypeScript, no DOM.
// Units: time in 1/omega_p of the species with q^2 n / m = 1 (electrons by default), epsilon_0 = 1, velocities in whatever
// unit the user's thermal speeds use (lengths then follow as velocity / omega_p).
import { normInv } from './kuramoto-model.ts';

// ---------------------------------------------------------------- FFT
export function fft(re: Float64Array, im: Float64Array, inverse = false) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) { let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = ((inverse ? 2 : -2) * Math.PI) / len, wr = Math.cos(ang), wi = Math.sin(ang), half = len >> 1;
    for (let i = 0; i < n; i += len) {
      let cr = 1, ci = 0;
      for (let k = 0; k < half; k++) {
        const a = i + k, b = a + half, tr = re[b] * cr - im[b] * ci, ti = re[b] * ci + im[b] * cr;
        re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti;
        const nr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = nr;
      }
    }
  }
  if (inverse) for (let i = 0; i < n; i++) { re[i] /= n; im[i] /= n; }
}
export const isPow2 = (n: number) => n > 0 && (n & (n - 1)) === 0;

// ---------------------------------------------------------------- Faddeeva function w(z) = exp(-z^2) erfc(-i z) (Weideman 1994, N = 36)
const WN = 36, WM = 2 * WN, WM2 = 2 * WM, WL = Math.sqrt(WN / Math.SQRT2);
const WA: number[] = (() => {
  const f = new Array<number>(WM2).fill(0);
  for (let k = -WM + 1; k <= WM - 1; k++) { const th = (k * Math.PI) / WM, t = WL * Math.tan(th / 2); f[k + WM] = Math.exp(-t * t) * (WL * WL + t * t); } // index shifted: f[0] = 0 is the leading zero
  // f as in the reference: [0; f(k = -M+1..M-1)] has length 2M; our f[k + M] with k = -M+1 gives index 1 .. 2M-1
  const g = new Array<number>(WM2); for (let i = 0; i < WM2; i++) g[i] = f[(i + WM) % WM2];
  const a: number[] = [];
  for (let n = 1; n <= WN; n++) { let s = 0; for (let j = 0; j < WM2; j++) s += g[j] * Math.cos((2 * Math.PI * j * n) / WM2); a.push(s / WM2); }
  return a;
})();
/** w(z) for Im z >= 0 (rational approximation), extended to the lower half plane by w(z) = 2 exp(-z^2) - w(-z). Returns [re, im]. */
export function faddeeva(x: number, y: number): [number, number] {
  if (y < 0) {
    const [wr, wi] = faddeeva(-x, -y), er = Math.exp(y * y - x * x), c = Math.cos(-2 * x * y), s = Math.sin(-2 * x * y); // exp(-z^2) = exp(y^2 - x^2) (cos(2xy) - i sin(2xy)), z^2 = x^2 - y^2 + 2ixy
    return [2 * er * Math.cos(2 * x * y) - wr, -2 * er * Math.sin(2 * x * y) - wi + 0 * (c + s)];
  }
  // Z = (L + i z) / (L - i z)
  const dr = WL + y, di = -x, nr = WL - y, ni = x; // L - i z = (L + y) - i x ; L + i z = (L - y) + i x
  const den = dr * dr + di * di, zr = (nr * dr + ni * di) / den, zi = (ni * dr - nr * di) / den;
  // p = sum a_n Z^(n-1), Horner from the top
  let pr = 0, pi = 0;
  for (let n = WN - 1; n >= 0; n--) { const tr = pr * zr - pi * zi + WA[n], ti = pr * zi + pi * zr; pr = tr; pi = ti; }
  // w = 2 p / (L - i z)^2 + (1/sqrt(pi)) / (L - i z)
  const d2r = dr * dr - di * di, d2i = 2 * dr * di, d2 = d2r * d2r + d2i * d2i;
  const a1r = (2 * (pr * d2r + pi * d2i)) / d2, a1i = (2 * (pi * d2r - pr * d2i)) / d2;
  return [a1r + dr / den / Math.sqrt(Math.PI), a1i - di / den / Math.sqrt(Math.PI)];
}
/** Plasma dispersion function Z(zeta) = i sqrt(pi) w(zeta) (Fried and Conte). */
export function plasmaZ(x: number, y: number): [number, number] { const [wr, wi] = faddeeva(x, y), s = Math.sqrt(Math.PI); return [-s * wi, s * wr]; }

// ---------------------------------------------------------------- kinetic linear theory
export type Species = { name?: string; q: number; m: number; n: number; vth: number; v0: number; N: number; kick?: boolean };
type C2 = [number, number];
const cmul = (a: C2, b: C2): C2 => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const cdiv = (a: C2, b: C2): C2 => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
/** Plasma frequency squared of one species: q^2 n / m. */
export const wp2 = (s: Species) => (s.q * s.q * s.n) / s.m;
/** Dielectric function D(k, omega) = 1 + sum_s (omega_ps^2 / (k^2 vth_s^2)) [1 + zeta Z(zeta)] (cold species: -omega_ps^2/(omega - k v0)^2). */
export function dielectric(sp: Species[], k: number, w: C2): C2 {
  let r = 1, i = 0;
  for (const s of sp) {
    if (s.vth < 1e-9) { const d: C2 = [w[0] - k * s.v0, w[1]], d2 = cmul(d, d), t = cdiv([wp2(s), 0], d2); r -= t[0]; i -= t[1]; continue; }
    const kv = Math.SQRT2 * k * s.vth, zeta: C2 = [(w[0] - k * s.v0) / kv, w[1] / kv], Z = plasmaZ(zeta[0], zeta[1]), zz = cmul(zeta, Z), fac = wp2(s) / (k * k * s.vth * s.vth);
    r += fac * (1 + zz[0]); i += fac * zz[1];
  }
  return [r, i];
}
/** Newton (secant in the complex plane) root of D(k, omega) = 0 starting at w0. Returns null if it does not converge. */
export function findRoot(sp: Species[], k: number, w0: C2): C2 | null {
  let a: C2 = [w0[0], w0[1]], b: C2 = [w0[0] * 1.001 + 1e-4, w0[1] * 1.001 + 1e-4], fa = dielectric(sp, k, a), fb = dielectric(sp, k, b);
  for (let it = 0; it < 80; it++) {
    const df = cdiv([fb[0] - fa[0], fb[1] - fa[1]], [b[0] - a[0], b[1] - a[1]]);
    if (!(df[0] * df[0] + df[1] * df[1] > 0)) return null;
    const step = cdiv(fb, df); let sc = 1; const mag = Math.hypot(step[0], step[1]), lim = 0.5 * (1 + Math.hypot(b[0], b[1])); if (mag > lim) sc = lim / mag;
    const c: C2 = [b[0] - sc * step[0], b[1] - sc * step[1]];
    a = b; fa = fb; b = c; fb = dielectric(sp, k, b);
    if (!Number.isFinite(b[0]) || !Number.isFinite(b[1])) return null;
    if (Math.hypot(b[0] - a[0], b[1] - a[1]) < 1e-12 * (1 + Math.hypot(b[0], b[1])) && Math.hypot(fb[0], fb[1]) < 1e-9) return b;
  }
  return Math.hypot(fb[0], fb[1]) < 1e-7 ? b : null;
}
/** The roots of D(k, omega) with omega_r >= 0 found from a grid of starting guesses, most unstable (or least damped) first. */
export function theoryRoots(sp: Species[], k: number, extra: C2[] = []): { wr: number; gamma: number }[] {
  const wpTot = Math.sqrt(sp.reduce((a, s) => a + wp2(s), 0)) || 1, vmax = Math.max(1e-3, ...sp.map((s) => Math.abs(s.v0) + 3 * s.vth));
  const guesses: C2[] = [...extra];
  const wrs = new Set<number>([0.05, 0.1, 0.3, 0.6, 1, 1.5, 2, 3].map((x) => x * wpTot));
  for (const s of sp) { wrs.add(k * s.v0); wrs.add(k * (s.v0 + s.vth)); wrs.add(k * s.v0 + 0.3 * wpTot); wrs.add(k * Math.sqrt(sp.reduce((a, t) => a + (t.q * t.q * t.n) / (t.m), 0)) * 0 + 0); }
  // ion-acoustic style guesses: k * c_s / sqrt(1 + k^2 lambda_D^2)
  const heavy = sp.filter((s) => s.m > 3 * Math.min(...sp.map((t) => t.m))), light = sp.filter((s) => s.m <= 3 * Math.min(...sp.map((t) => t.m)));
  if (heavy.length && light.length) { const Te = light.reduce((a, s) => a + s.m * s.vth * s.vth, 0) / light.length, mi = heavy[0].m, l2 = Te / light.reduce((a, s) => a + wp2(s), 0), cs = Math.sqrt(Te / mi); wrs.add((k * cs) / Math.sqrt(1 + k * k * l2)); wrs.add(2 * (k * cs) / Math.sqrt(1 + k * k * l2)); }
  for (const wr of wrs) for (const wi of [0.6, 0.3, 0.1, 0.01, -0.01, -0.1, -0.3, -0.7, -1.5]) guesses.push([Math.max(wr, 0.001 * wpTot), wi * Math.max(wpTot, 0.1 * vmax * k)]);
  const out: { wr: number; gamma: number }[] = [];
  for (const g of guesses) {
    const r = findRoot(sp, k, g); if (!r) continue;
    if (r[0] < -1e-9 || Math.abs(r[1]) > 50 * wpTot) continue;
    if (Math.hypot(...dielectric(sp, k, r)) > 1e-7) continue;
    if (!out.some((o) => Math.abs(o.wr - r[0]) < 1e-5 * (1 + o.wr) && Math.abs(o.gamma - r[1]) < 1e-5 * (1 + Math.abs(o.gamma)))) out.push({ wr: r[0], gamma: r[1] });
  }
  return out.sort((a, b) => b.gamma - a.gamma);
}
/** Cold two-stream: two equal beams of total plasma frequency 1 (each 1/2) at +-v0: growth rate for wave number k (0 if stable). */
export function coldTwoStream(k: number, v0: number, wpTotal = 1) {
  const a = k * k * v0 * v0, w2 = (wpTotal * wpTotal) / 2, B = 2 * a + 2 * w2, Cc = a * a - 2 * w2 * a, disc = B * B - 4 * Cc;
  const x = (B - Math.sqrt(disc)) / 2; return x < 0 ? Math.sqrt(-x) : 0;
}
/** Bohm-Gross frequency of electrons. */
export const bohmGross = (wp: number, k: number, vth: number) => Math.sqrt(wp * wp + 3 * k * k * vth * vth);

// ---------------------------------------------------------------- the simulation
export type PicConfig = { L: number; Ng: number; dt: number; species: Species[]; eps: number; mode: number; solver: 'spectral' | 'fd'; modes?: number };
export type PicHistory = { t: number[]; we: number[]; ke: number[]; mom: number[]; ekr: number[][]; eki: number[][] };
const vdc = (i: number) => { let f = 0.5, r = 0; while (i > 0) { r += f * (i & 1); i >>= 1; f *= 0.5; } return r; };
export class Pic {
  cfg: PicConfig; n = 0; t = 0; step_ = 0; dx: number; Mk: number;
  x!: Float64Array; v!: Float64Array; spOf!: Uint8Array; off: number[] = []; qw: number[] = []; qom: number[] = []; mw: number[] = []; // per species
  E: Float64Array; rho: Float64Array; re: Float64Array; im: Float64Array; kE: Float64Array; kP2: Float64Array;
  hist: PicHistory;
  constructor(cfg: PicConfig) {
    const v = validate(cfg); if (v) throw new Error(v);
    this.cfg = cfg; const { L, Ng } = cfg; this.dx = L / Ng; this.Mk = Math.min(cfg.modes ?? 24, Ng / 2 - 1);
    this.E = new Float64Array(Ng); this.rho = new Float64Array(Ng); this.re = new Float64Array(Ng); this.im = new Float64Array(Ng);
    this.kE = new Float64Array(Ng); this.kP2 = new Float64Array(Ng);
    for (let j = 0; j < Ng; j++) { const m = j <= Ng / 2 ? j : j - Ng, k = (2 * Math.PI * m) / L, dx = this.dx; if (cfg.solver === 'fd') { this.kE[j] = Math.sin(k * dx) / dx; const s = (2 / dx) * Math.sin((k * dx) / 2); this.kP2[j] = s * s; } else { this.kE[j] = j === Ng / 2 ? 0 : k; this.kP2[j] = k * k; } }
    this.hist = { t: [], we: [], ke: [], mom: [], ekr: Array.from({ length: this.Mk }, () => []), eki: Array.from({ length: this.Mk }, () => []) };
    const sp = cfg.species, tot = sp.reduce((a, s) => a + s.N, 0); this.n = tot; this.x = new Float64Array(tot); this.v = new Float64Array(tot); this.spOf = new Uint8Array(tot);
    const k1 = (2 * Math.PI * cfg.mode) / L; let p = 0;
    sp.forEach((s, si) => {
      this.off.push(p); const w = (s.n * L) / s.N; this.qw.push((s.q * w) / this.dx); this.qom.push(s.q / s.m); this.mw.push(s.m * w);
      for (let i = 0; i < s.N; i++, p++) {
        let x = ((i + 0.5) / s.N) * L; this.v[p] = s.v0 + (s.vth > 0 ? s.vth * normInv(vdc(i + 1)) : 0);
        if (s.kick && cfg.eps) x += (cfg.eps / k1) * Math.sin(k1 * x);
        this.x[p] = x - L * Math.floor(x / L); this.spOf[p] = si;
      }
    });
    this.off.push(tot);
    this.field(); // E at t = 0
    for (let si = 0; si < sp.length; si++) for (let i = this.off[si]; i < this.off[si + 1]; i++) this.v[i] -= 0.5 * cfg.dt * this.qom[si] * this.gather(this.x[i]); // leapfrog: v at -dt/2
  }
  private gather(x: number) { const s = x / this.dx, j = Math.floor(s), f = s - j, Ng = this.cfg.Ng; return (1 - f) * this.E[j % Ng] + f * this.E[(j + 1) % Ng]; }
  /** Deposit charge, solve Poisson in Fourier space, fill E and the stored Fourier modes. */
  field() {
    const { Ng } = this.cfg, rho = this.rho, sp = this.cfg.species; rho.fill(0);
    for (let si = 0; si < sp.length; si++) { const qw = this.qw[si]; for (let i = this.off[si]; i < this.off[si + 1]; i++) { const s = this.x[i] / this.dx, j = Math.floor(s), f = s - j, j1 = j + 1 === Ng ? 0 : j + 1; rho[j] += qw * (1 - f); rho[j1] += qw * f; } }
    let mean = 0; for (let j = 0; j < Ng; j++) mean += rho[j]; mean /= Ng; // the uniform neutralising background
    for (let j = 0; j < Ng; j++) { this.re[j] = rho[j] - mean; this.im[j] = 0; }
    fft(this.re, this.im);
    for (let j = 0; j < Ng; j++) { if (j === 0 || this.kP2[j] === 0) { this.re[j] = 0; this.im[j] = 0; continue; } const f = this.kE[j] / this.kP2[j], a = this.re[j]; this.re[j] = this.im[j] * f; this.im[j] = -a * f; } // E_k = -i k_E rho_k / k^2
    this.lastE = [this.re.slice(0, this.Mk + 1), this.im.slice(0, this.Mk + 1)];
    fft(this.re, this.im, true); for (let j = 0; j < Ng; j++) this.E[j] = this.re[j];
  }
  private lastE: [Float64Array, Float64Array] = [new Float64Array(0), new Float64Array(0)];
  private record(kinetic: { ke: number; mom: number } | null) {
    const { Ng } = this.cfg, h = this.hist; let we = 0; for (let j = 0; j < Ng; j++) we += this.E[j] * this.E[j]; we *= 0.5 * this.dx;
    let ke = 0, mom = 0; if (kinetic) { ke = kinetic.ke; mom = kinetic.mom; } else { const sp = this.cfg.species; for (let si = 0; si < sp.length; si++) for (let i = this.off[si]; i < this.off[si + 1]; i++) { ke += 0.5 * this.mw[si] * this.v[i] * this.v[i]; mom += this.mw[si] * this.v[i]; } }
    h.t.push(this.t); h.we.push(we); h.ke.push(ke); h.mom.push(mom);
    for (let m = 1; m <= this.Mk; m++) { h.ekr[m - 1].push((2 * this.lastE[0][m]) / Ng * 1); h.eki[m - 1].push((2 * this.lastE[1][m]) / Ng); }
  }
  /** One leapfrog step: push velocities with E(x_n), move, then compute E(x_{n+1}) and log diagnostics (kinetic energy centred in time). */
  private recordNow: { ke: number; mom: number } | null = null;
  step() {
    const { L, dt } = this.cfg, sp = this.cfg.species; let ke = 0, mom = 0;
    for (let si = 0; si < sp.length; si++) {
      const c = this.qom[si] * dt, mw = this.mw[si];
      for (let i = this.off[si]; i < this.off[si + 1]; i++) {
        const vo = this.v[i], vn = vo + c * this.gather(this.x[i]); this.v[i] = vn; ke += 0.5 * mw * vo * vn; mom += 0.5 * mw * (vo + vn);
        let x = this.x[i] + vn * dt; x -= L * Math.floor(x / L); this.x[i] = x >= L ? 0 : x;
      }
    }
    this.record({ ke, mom }); this.field(); this.t += dt; this.step_++;
  }
  steps(n: number) { for (let i = 0; i < n; i++) this.step(); }
  /** Peak-to-peak variation of the total energy over the run, relative to its mean . */
  energyDrift() { const n = this.hist.t.length; if (n < 3) return 0; let mn = Infinity, mx = -Infinity, sum = 0; for (let i = 1; i < n; i++) { const e = this.energy(i); mn = Math.min(mn, e); mx = Math.max(mx, e); sum += e; } return (mx - mn) / (sum / (n - 1)); }
  /** Total energy at history index i. */
  energy(i: number) { return this.hist.we[i] + this.hist.ke[i]; }
}
export function validate(c: PicConfig): string {
  if (!isPow2(c.Ng) || c.Ng < 8 || c.Ng > 4096) return 'The number of grid cells must be a power of 2 between 8 and 4096.';
  if (!(c.L > 0) || !(c.dt > 0) || !(c.dt <= 1)) return 'The box length must be above 0 and the time step between 0 and 1.';
  if (!Number.isInteger(c.mode) || c.mode < 1 || c.mode > c.Ng / 2 - 1) return 'The mode number must be a whole number from 1 to half the number of cells.';
  if (!c.species.length) return 'Use at least one species.';
  for (const s of c.species) { if (!(s.m > 0) || !(s.n > 0) || !(s.vth >= 0) || !Number.isFinite(s.q) || s.q === 0 || !Number.isFinite(s.v0)) return 'Every species needs a charge other than 0, a mass and density above 0, and a thermal speed of 0 or more.'; if (!(s.N >= 100) || s.N > 200000) return 'Use between 100 and 200,000 particles per species.'; }
  if (c.species.reduce((a, s) => a + s.N, 0) > 400000) return 'Use at most 400,000 particles in total.';
  return '';
}
/** Which warnings apply to these settings (resolution of the Debye length, time step, particle motion per step). */
export function warnings(c: PicConfig): string[] {
  const w: string[] = [], dx = c.L / c.Ng, wp = Math.sqrt(c.species.reduce((a, s) => a + wp2(s), 0)), vth = Math.max(...c.species.map((s) => s.vth)), lamD = vth > 0 ? vth / wp : 0;
  if (c.dt * wp > 0.5) w.push('The time step is large compared with the plasma period: use ω_p·dt of about 0.2 or less.');
  if (lamD > 0 && dx > 3 * lamD) w.push('The grid cells are much wider than the Debye length: the plasma can heat itself numerically. Use more cells.');
  const vmax = Math.max(...c.species.map((s) => Math.abs(s.v0) + 3 * s.vth)); if (vmax * c.dt > 2 * dx) w.push('Fast particles cross more than two cells per step: use a smaller time step.');
  return w;
}

// ---------------------------------------------------------------- analysis
export type RateFit = { gamma: number; t0: number; t1: number; n: number; r2: number; omega: number };
/** Growth (positive) or damping (negative) rate of a mode from its complex amplitude history. */
export function fitRate(t: number[], re: number[], im: number[], lo?: number, hi?: number): RateFit | null {
  const n = t.length; if (n < 8) return null;
  const a = t.map((_, i) => Math.hypot(re[i], im[i]));
  // local maxima give the envelope of an oscillating (standing or travelling) wave; a smooth signal keeps all points
  const peaks: number[] = []; for (let i = 1; i < n - 1; i++) if (a[i] >= a[i - 1] && a[i] > a[i + 1]) peaks.push(i);
  const oscill = peaks.length >= 3 && (() => { let mn = Infinity; for (let i = 1; i < n - 1; i++) if (a[i] <= a[i - 1] && a[i] < a[i + 1]) mn = Math.min(mn, a[i] / Math.max(a[i - 1], a[i + 1])); return mn < 0.6; })();
  const idx = oscill ? peaks : Array.from({ length: n }, (_, i) => i);
  let sel = idx;
  if (lo !== undefined || hi !== undefined) sel = idx.filter((i) => t[i] >= (lo ?? -Infinity) && t[i] <= (hi ?? Infinity));
  else {
    const first = a[idx[0]], amax = Math.max(...a), imax = a.indexOf(amax), grow = a[n - 1] > 4 * first || amax > 20 * first;
    if (grow) {
      let hi_ = imax; while (hi_ > 0 && a[hi_] > amax / 30) hi_--;
      let lo_ = hi_; while (lo_ > 0 && a[lo_ - 1] <= a[lo_] * 1.03) lo_--;
      const base = a[lo_]; let l2 = lo_; while (l2 < hi_ && a[l2] < 4 * base) l2++;
      sel = []; for (let i = l2 >= hi_ - 5 ? lo_ : l2; i <= hi_; i++) sel.push(i);
      if (sel.length < 5) { const lo2 = Math.max(first * 5, amax * 1e-4); sel = idx.filter((i) => i <= imax && a[i] >= lo2 && a[i] <= amax / 5); }
    } else { const lim = first * 0.02; sel = idx.filter((i) => a[i] >= lim); const cut = sel.findIndex((i, j) => j > 2 && a[i] > a[sel[j - 1]] * 1.5); if (cut > 0) sel = sel.slice(0, cut); }
  }
  sel = sel.filter((i) => a[i] > 0); if (sel.length < 3) return null;
  // an automatic window can start inside the noisy first stage; while the straight-line fit is poor, drop the earliest tenth of the points (found by comparing with arXiv 2611.09624, 2026: the window 10 <= t <= 25 gave 0.3541 where the automatic one gave 0.344)
  if (lo === undefined && hi === undefined) {
    const lin = (ix: number[]) => { let sx = 0, sy = 0, sxx = 0, sxy = 0, syy = 0; for (const i of ix) { const x = t[i], y = Math.log(a[i]); sx += x; sy += y; sxx += x * x; sxy += x * y; syy += y * y; } const N = ix.length, den = N * sxx - sx * sx, v = N * syy - sy * sy; return den > 0 && v > 0 ? ((N * sxy - sx * sy) ** 2) / (den * v) : 0; };
    for (let tries = 0; tries < 6 && sel.length > 40 && lin(sel) < 0.99; tries++) { const nxt = sel.slice(Math.max(3, Math.floor(sel.length / 10))); if (lin(nxt) <= lin(sel)) break; sel = nxt; }
  }
  let sx = 0, sy = 0, sxx = 0, sxy = 0, syy = 0; const N = sel.length;
  for (const i of sel) { const x = t[i], y = Math.log(a[i]); sx += x; sy += y; sxx += x * x; sxy += x * y; syy += y * y; }
  const den = N * sxx - sx * sx; if (!(den > 0)) return null;
  const slope = (N * sxy - sx * sy) / den, r2 = Math.max(0, ((N * sxy - sx * sy) ** 2) / (den * (N * syy - sy * sy) || 1));
  // frequency: standing waves oscillate in magnitude (peaks every half period); travelling waves rotate in phase
  const i0 = sel[0], i1 = sel[sel.length - 1]; let omega = 0;
  if (oscill) { const pk = peaks.filter((i) => i >= i0 && i <= i1); if (pk.length >= 2) omega = (Math.PI * (pk.length - 1)) / (t[pk[pk.length - 1]] - t[pk[0]]); }
  else { let ph = 0, prev = Math.atan2(im[i0], re[i0]), sT = 0, sP = 0, sTT = 0, sTP = 0, c = 0; for (let i = i0; i <= i1; i++) { const cur = Math.atan2(im[i], re[i]); let d = cur - prev; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; ph += d; prev = cur; sT += t[i]; sP += ph; sTT += t[i] * t[i]; sTP += t[i] * ph; c++; } const dn = c * sTT - sT * sT; omega = dn > 0 ? Math.abs((c * sTP - sT * sP) / dn) : 0; }
  return { gamma: slope, t0: t[i0], t1: t[i1], n: N, r2, omega };
}
/** Power in omega-k: for each mode, |FFT_t of E_k(t)|^2 with a Hann window. Frequencies 0..omegaMax (negative and positive combined). */
export function omegaK(t: number[], ekr: number[][], eki: number[][], omegaMax: number) {
  const n = t.length; if (n < 16) return null; const dt = (t[n - 1] - t[0]) / (n - 1); let N = 1; while (N < n) N <<= 1; N <<= 1; // zero padded
  const df = (2 * Math.PI) / (N * dt), nf = Math.min(N / 2, Math.floor(omegaMax / df)), P: Float32Array[] = [];
  for (let m = 0; m < ekr.length; m++) {
    const re = new Float64Array(N), im = new Float64Array(N); for (let i = 0; i < n; i++) { const w = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (n - 1)); re[i] = ekr[m][i] * w; im[i] = eki[m][i] * w; }
    fft(re, im); const p = new Float32Array(nf); for (let f = 0; f < nf; f++) { const g = N - f; p[f] = re[f] ** 2 + im[f] ** 2 + (f ? re[g] ** 2 + im[g] ** 2 : 0); } P.push(p);
  }
  return { P, df, nf };
}

// ---------------------------------------------------------------- presets (normalised units: omega_p = 1, thermal speed of the electrons = 1)
export type Preset = { name: string; note: string; cfg: Omit<PicConfig, 'species'>; species: Species[]; tEnd: number; omegaMax: number };
const E_ = (o: Partial<Species>): Species => ({ name: 'electrons', q: -1, m: 1, n: 1, vth: 1, v0: 0, N: 50000, kick: false, ...o });
export const PRESETS: Record<string, Preset> = {
  landau: { name: 'Landau damping (k λD = 0.5)', note: 'A small density ripple in a thermal plasma dies away without any collisions: electrons moving at the wave speed take its energy. Linear theory gives ω = 1.4157 and γ = −0.1534.', cfg: { L: 4 * Math.PI, Ng: 64, dt: 0.1, eps: 0.05, mode: 1, solver: 'spectral' }, species: [E_({ N: 100000, kick: true })], tEnd: 40, omegaMax: 3 },
  cold: { name: 'Cold plasma oscillation', note: 'Cold electrons displaced from a fixed neutralising background oscillate at exactly the plasma frequency ω_p, period 2π, and the field energy swings at twice that.', cfg: { L: 4 * Math.PI, Ng: 64, dt: 0.05, eps: 0.05, mode: 1, solver: 'spectral' }, species: [E_({ vth: 0, N: 20000, kick: true })], tEnd: 30, omegaMax: 3 },
  twostream: { name: 'Two-stream instability', note: 'Two cold electron beams of speed ±1 are unstable; the wave grows until electrons are trapped and the phase space rolls up into a vortex. Cold theory: γ = 0.3534 for k v₀ = 0.6.', cfg: { L: (2 * Math.PI) / 0.6, Ng: 64, dt: 0.1, eps: 1e-5, mode: 1, solver: 'spectral' }, species: [E_({ n: 0.5, vth: 0, v0: 1, N: 20000, kick: true }), E_({ name: 'electrons (other beam)', n: 0.5, vth: 0, v0: -1, N: 20000, kick: true })], tEnd: 40, omegaMax: 3 },
  beam: { name: 'Beam-plasma instability', note: 'A weak fast beam (10 % of the density at speed 5) drives a Langmuir wave unstable when its phase speed matches the beam. Theory below is the full warm-plasma root.', cfg: { L: 10 * Math.PI, Ng: 128, dt: 0.1, eps: 1e-5, mode: 1, solver: 'spectral' }, species: [E_({ name: 'bulk electrons', n: 0.9, N: 80000, kick: true }), E_({ name: 'beam', n: 0.1, vth: 0.1, v0: 5, N: 40000, kick: true })], tEnd: 60, omegaMax: 2 },
  ionacoustic: { name: 'Ion acoustic wave', note: 'Heavy ions (mass 100, T_i = T_e/10) carry the wave and hot electrons supply the pressure; the wave is slow, ω ≈ 0.055 and weakly Landau damped. Ions are kicked, electrons follow.', cfg: { L: 4 * Math.PI, Ng: 64, dt: 0.1, eps: 0.05, mode: 1, solver: 'spectral' }, species: [E_({ N: 60000 }), { name: 'ions', q: 1, m: 100, n: 1, vth: Math.sqrt(0.1 / 100), v0: 0, N: 60000, kick: true }], tEnd: 150, omegaMax: 0.25 },
};
