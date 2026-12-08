// Phase-field models on a periodic square grid: Cahn-Hilliard (conserved) and Allen-Cahn (not conserved) with the
// double-well free energy f(phi) = (1 - phi^2)^2 / 4, solved by the linearly stabilised semi-implicit Fourier
// spectral scheme of Chen and Shen (1998, Comput. Phys. Commun. 108, 147). No DOM: checked in Node.
import { fft2 } from './latticefft.ts';

export type Model = 'ch' | 'ac';
export type Params = { n: number; dx: number; eps: number; phi0: number; dt: number; model: Model; noise: number; seed: number };

export function rng(seed: number) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
const gauss = (r: () => number) => Math.sqrt(-2 * Math.log(r() || 1e-300)) * Math.cos(2 * Math.PI * r());

/** Wave number (rad per length) of FFT index i on n points of spacing dx. */
export const wave = (i: number, n: number, dx: number) => (2 * Math.PI * (i <= n / 2 ? i : i - n)) / (n * dx);

export class PhaseField {
  p: Params; phi: Float64Array; t = 0; steps = 0;
  private re: Float64Array; private im: Float64Array; private k2: Float64Array; private den: Float64Array; private num: Float64Array;
  private gr: Float64Array; private gi: Float64Array; private tr: Float64Array; private ti: Float64Array;
  readonly a = 2; // stabilisation constant (>= max |f''| / 2 for the bounded range of phi)
  constructor(p: Params) {
    this.p = { ...p }; const n = p.n, N = n * n;
    this.phi = new Float64Array(N); this.re = new Float64Array(N); this.im = new Float64Array(N);
    this.gr = new Float64Array(N); this.gi = new Float64Array(N); this.tr = new Float64Array(N); this.ti = new Float64Array(N);
    this.k2 = new Float64Array(N); this.den = new Float64Array(N); this.num = new Float64Array(N);
    this.prepare(); this.randomise(p.seed);
  }
  prepare() {
    const { n, dx, eps, dt, model } = this.p, a = this.a;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const kx = wave(i, n, dx), ky = wave(j, n, dx), k2 = kx * kx + ky * ky, id = j * n + i; this.k2[id] = k2;
      const m = model === 'ch' ? k2 : 1; // mobility operator: -laplacian (CH) or identity (AC)
      this.den[id] = 1 + dt * m * (eps * eps * k2 + a); this.num[id] = dt * m;
    }
  }
  randomise(seed: number) {
    const r = rng(seed), { noise, phi0 } = this.p;
    for (let i = 0; i < this.phi.length; i++) this.phi[i] = phi0 + noise * gauss(r);
    this.t = 0; this.steps = 0; this.forward();
  }
  setField(f: Float64Array) { this.phi.set(f); this.t = 0; this.steps = 0; this.forward(); }
  private forward() { this.re.set(this.phi); this.im.fill(0); fft2(this.re, this.im, this.p.n, false); }
  /** One step of length dt. */
  step() {
    const N = this.phi.length, phi = this.phi, re = this.re, im = this.im, a = this.a;
    const gr = this.gr, gi = this.gi; gi.fill(0);
    for (let i = 0; i < N; i++) gr[i] = phi[i] * phi[i] * phi[i] - phi[i];
    fft2(gr, gi, this.p.n, false);
    for (let i = 0; i < N; i++) {
      const c = this.num[i], d = this.den[i];
      re[i] = (re[i] - c * (gr[i] - a * re[i])) / d; im[i] = (im[i] - c * (gi[i] - a * im[i])) / d;
    }
    // the update is for the Fourier transform; get phi back
    const tr = this.tr, ti = this.ti; tr.set(re); ti.set(im);
    fft2(tr, ti, this.p.n, true); phi.set(tr);
    this.t += this.p.dt; this.steps++;
  }
  mean() { let s = 0; for (const v of this.phi) s += v; return s / this.phi.length; }
  /** Free energy per unit area: mean of (1 - phi^2)^2/4 + eps^2 |grad phi|^2 / 2 (spectral gradient, Parseval). */
  energy() {
    const N = this.phi.length; let bulk = 0, grad = 0;
    for (let i = 0; i < N; i++) { const q = 1 - this.phi[i] * this.phi[i]; bulk += 0.25 * q * q; grad += this.k2[i] * (this.re[i] * this.re[i] + this.im[i] * this.im[i]); }
    return bulk / N + (0.5 * this.p.eps * this.p.eps * grad) / (N * N);
  }
  /** Fraction of the area with phi > 0. */
  fractionPositive() { let c = 0; for (const v of this.phi) if (v > 0) c++; return c / this.phi.length; }
  /** Circularly averaged structure factor S(k) = <|phi_k|^2> in shells of width 2 pi / (n dx). */
  structure(): { k: number[]; S: number[] } {
    const { n, dx } = this.p, dk = (2 * Math.PI) / (n * dx), nb = Math.floor(n / 2), sum = new Float64Array(nb + 1), cnt = new Float64Array(nb + 1);
    for (let i = 0; i < this.phi.length; i++) {
      const k = Math.sqrt(this.k2[i]) / dk, b = Math.round(k); if (b < 1 || b > nb) continue;
      sum[b] += (this.re[i] * this.re[i] + this.im[i] * this.im[i]) / (n * n) ** 2; cnt[b]++;
    }
    const k: number[] = [], S: number[] = [];
    for (let b = 1; b <= nb; b++) if (cnt[b]) { k.push(b * dk); S.push(sum[b] / cnt[b]); }
    return { k, S };
  }
  /** Interface length scale L = sigma / F (surface tension over the free energy per area): the domain size when the interfaces are thin. */
  lengthEnergy(): number { const e = this.energy(); return e > 0 ? surfaceTension(this.p.eps) / e : NaN; }
  /** Characteristic length L = 2 pi / <k>, with <k> the first moment of S(k) over the shells (zero mode left out). */
  length(): number {
    let num = 0, den = 0; const dk = (2 * Math.PI) / (this.p.n * this.p.dx);
    const n = this.p.n, sum = new Float64Array(n / 2 + 1), cnt = new Float64Array(n / 2 + 1);
    for (let i = 0; i < this.phi.length; i++) { const b = Math.round(Math.sqrt(this.k2[i]) / dk); if (b < 1 || b > n / 2) continue; sum[b] += this.re[i] * this.re[i] + this.im[i] * this.im[i]; cnt[b]++; }
    for (let b = 1; b <= n / 2; b++) if (cnt[b]) { const S = sum[b] / cnt[b]; num += b * dk * S * cnt[b]; den += S * cnt[b]; }
    return den > 0 ? (2 * Math.PI) / (num / den) : NaN;
  }
}

// ------------------------------------------------------------------ theory
/** f''(phi0) = 3 phi0^2 - 1: negative inside the spinodal |phi0| < 1/sqrt 3. */
export const fpp = (phi0: number) => 3 * phi0 * phi0 - 1;
/** Linear growth rate of a mode of wave number k about the mean phi0. */
export function growthRate(model: Model, phi0: number, eps: number, k: number) {
  const d = fpp(phi0) + eps * eps * k * k; return model === 'ch' ? -k * k * d : -d;
}
/** Fastest-growing wave number of Cahn-Hilliard spinodal decomposition, k_m^2 = -f''/(2 eps^2); 0 outside the spinodal. */
export const fastestK = (phi0: number, eps: number) => (fpp(phi0) < 0 ? Math.sqrt(-fpp(phi0) / (2 * eps * eps)) : 0);
/** Surface tension of a flat interface: (2 sqrt 2 / 3) eps. */
export const surfaceTension = (eps: number) => (2 * Math.SQRT2 * eps) / 3;
/** Equilibrium profile phi = tanh(x / (sqrt 2 eps)); its 10-90 % width is 2 atanh(0.8) sqrt 2 eps. */
export const interfaceWidth = (eps: number) => 2 * Math.atanh(0.8) * Math.SQRT2 * eps;
/** Least-squares slope of log L against log t for points with t >= tmin; null if fewer than 3 points. */
export function exponent(t: number[], L: number[], tmin: number): { slope: number; err: number; n: number } | null {
  const x: number[] = [], y: number[] = [];
  for (let i = 0; i < t.length; i++) if (t[i] >= tmin && t[i] > 0 && L[i] > 0 && Number.isFinite(L[i])) { x.push(Math.log(t[i])); y.push(Math.log(L[i])); }
  const n = x.length; if (n < 3) return null;
  const mx = x.reduce((a, b) => a + b) / n, my = y.reduce((a, b) => a + b) / n;
  let sxx = 0, sxy = 0; for (let i = 0; i < n; i++) { sxx += (x[i] - mx) ** 2; sxy += (x[i] - mx) * (y[i] - my); }
  const slope = sxy / sxx; let rss = 0; for (let i = 0; i < n; i++) rss += (y[i] - my - slope * (x[i] - mx)) ** 2;
  return { slope, err: n > 2 ? Math.sqrt(rss / (n - 2) / sxx) : NaN, n };
}

// ------------------------------------------------------------------ free-energy curves
export type FreeEnergy = 'double' | 'regular';
/** Double well f = (1 - phi^2)^2 / 4 (phi in -1..1), or the regular solution model f / RT = c ln c + (1-c) ln(1-c) + 2 (Tc/T) c (1-c)
 *  (c in 0..1) with the critical temperature Tc = Omega / 2R. */
export function regularF(c: number, TTc: number) { const x = Math.min(Math.max(c, 1e-300), 1 - 1e-16); return x * Math.log(x) + (1 - x) * Math.log(1 - x) + (2 / TTc) * x * (1 - x); }
export const regularFp = (c: number, TTc: number) => Math.log(c / (1 - c)) + (2 / TTc) * (1 - 2 * c);
export const regularFpp = (c: number, TTc: number) => 1 / (c * (1 - c)) - 4 / TTc;
/** Spinodal c(1-c) = T / (4 Tc): the two roots (null above Tc). */
export function regularSpinodal(TTc: number): [number, number] | null { if (TTc >= 1) return null; const s = Math.sqrt(1 - TTc) / 2; return [0.5 - s, 0.5 + s]; }
/** Binodal (symmetric common tangent): the root c < 1/2 of ln(c/(1-c)) = (2 Tc/T)(2c - 1), by bisection. */
export function regularBinodal(TTc: number): [number, number] | null {
  if (TTc >= 1) return null;
  const g = (c: number) => Math.log(c / (1 - c)) - (2 / TTc) * (2 * c - 1);
  const sp = regularSpinodal(TTc)!; let lo = 1e-300, hi = sp[0];
  // g(lo) < 0, g(hi) > 0 on the left branch (g at the spinodal is positive because f'' = 0 there is a local extremum of f')
  lo = 1e-15; for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (g(m) < 0) lo = m; else hi = m; }
  const c = (lo + hi) / 2; return [c, 1 - c];
}
