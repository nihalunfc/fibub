// Digital dual-phase lock-in amplifier for recorded data, as in an SR830 or a Zurich Instruments
// lock-in: multiply by a reference (and its quadrature), low-pass filter with 1 to 4 cascaded RC
// stages (6, 12, 18 and 24 dB per octave), and report X, Y, R and theta against time. The reference
// is an internal frequency, a sine fitted to a recorded reference channel, or a software phase-locked
// loop that follows it. Also: equivalent noise bandwidth, settling time, noise density, and a
// simulator of a signal buried in white and 1/f noise with an optional interferer.
// Plain TypeScript, no DOM. Conventions as the SR830: signal A sin(2 pi f t + theta_s), reference
// sin(2 pi h f t + theta_ref), X = A cos(theta_s - theta_ref), Y = A sin(theta_s - theta_ref) (peak amplitude).
import { rng } from './distributions.ts';
import { amplitudeSpectrum, dominant, hann } from './dsp.ts';
import { colouredNoise } from './allan-deviation.ts';

export type Order = 1 | 2 | 3 | 4;
export const SLOPES: Record<Order, string> = { 1: '6 dB/oct (1 pole)', 2: '12 dB/oct (2 poles)', 3: '18 dB/oct (3 poles)', 4: '24 dB/oct (4 poles)' };

const binom = (n: number, k: number) => { let r = 1; for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i; return r; };
/** Equivalent noise bandwidth (Hz) of n cascaded RC stages of time constant tau: C(2n-2, n-1) / (4^n tau): 1/(4 tau), 1/(8 tau), 3/(32 tau), 5/(64 tau). */
export function enbw(tau: number, order: number): number { return binom(2 * order - 2, order - 1) / (Math.pow(4, order) * tau); }
/** Power gain |H(f)|^2 of the filter at frequency f (Hz). */
export const gain2 = (f: number, tau: number, order: number) => Math.pow(1 + Math.pow(2 * Math.PI * f * tau, 2), -order);
/** Amplitude gain |H(f)| at an offset frequency f (Hz) from the reference: what is left of an interferer. */
export const gain = (f: number, tau: number, order: number) => Math.sqrt(gain2(f, tau, order));
/** Step response of n cascaded RC stages at time t (the output rises from 0 to 1). */
export function stepResponse(t: number, tau: number, order: number): number {
  if (t <= 0) return 0;
  const u = t / tau; let term = 1, sum = 1;
  for (let k = 1; k < order; k++) { term *= u / k; sum += term; }
  return 1 - Math.exp(-u) * sum;
}
/** Time for the output to settle to the fraction `frac` (default 99 %) of a step, found by bisection. */
export function settleTime(tau: number, order: number, frac = 0.99): number {
  let lo = 0, hi = 60 * tau;
  for (let i = 0; i < 100; i++) { const mid = (lo + hi) / 2; if (stepResponse(mid, tau, order) < frac) lo = mid; else hi = mid; }
  return (lo + hi) / 2;
}
/** The filter's -3 dB frequency (Hz). */
export const cornerFrequency = (tau: number, order: number) => Math.sqrt(Math.pow(2, 1 / order) - 1) / (2 * Math.PI * tau);

/** Cascade of `order` one-pole low-pass stages (exact RC discretisation for a sampled input), starting from zero like an instrument that has just been switched on. */
export function lowPass(x: Float64Array, dt: number, tau: number, order: number): Float64Array {
  const a = 1 - Math.exp(-dt / tau), n = x.length, out = Float64Array.from(x), st = new Float64Array(order);
  for (let i = 0; i < n; i++) {
    let v = out[i];
    for (let s = 0; s < order; s++) { st[s] += a * (v - st[s]); v = st[s]; }
    out[i] = v;
  }
  return out;
}

// ---------------------------------------------------------------------------------------------
// Frequency and phase of a recorded reference

export type SineFit = { f: number; amp: number; phase: number; offset: number; rms: number };
/** Best sine A sin(2 pi f t + phase) + offset through (t, y), the frequency refined from a spectrum peak by golden-section search on the residual. */
export function fitSine(t: Float64Array, y: Float64Array, fGuess?: number): SineFit {
  const n = y.length, dt = (t[n - 1] - t[0]) / (n - 1), T = t[n - 1] - t[0];
  let f0 = fGuess;
  if (!(f0 && f0 > 0)) f0 = estimateFrequency(y, 1 / dt);
  const t0 = t[0];
  const solve = (f: number) => {
    let ss = 0, cc = 0, sc = 0, s1 = 0, c1 = 0, ys = 0, yc = 0, y1 = 0, yy = 0;
    const w = 2 * Math.PI * f;
    for (let i = 0; i < n; i++) {
      const a = w * (t[i] - t0), s = Math.sin(a), c = Math.cos(a), v = y[i];
      ss += s * s; cc += c * c; sc += s * c; s1 += s; c1 += c; ys += v * s; yc += v * c; y1 += v; yy += v * v;
    }
    const M = [[ss, sc, s1], [sc, cc, c1], [s1, c1, n]], b = [ys, yc, y1];
    const p = solve3(M, b);
    const res = yy - (p[0] * ys + p[1] * yc + p[2] * y1);
    return { p, res };
  };
  const halfBin = 1.5 / T;
  let a = f0 - halfBin, b = f0 + halfBin, a1 = 0.618033988749895;
  let c = b - a1 * (b - a), d = a + a1 * (b - a), fc = solve(c).res, fd = solve(d).res;
  for (let i = 0; i < 40 && b - a > 1e-12 * f0; i++) {
    if (fc < fd) { b = d; d = c; fd = fc; c = b - a1 * (b - a); fc = solve(c).res; } else { a = c; c = d; fc = fd; d = a + a1 * (b - a); fd = solve(d).res; }
  }
  const f = (a + b) / 2, { p, res } = solve(f);
  // p0 sin + p1 cos = amp sin(w t + phase): amp cos(phase) = p0, amp sin(phase) = p1
  return { f, amp: Math.hypot(p[0], p[1]), phase: Math.atan2(p[1], p[0]), offset: p[2], rms: Math.sqrt(Math.max(0, res) / n) };
}
function solve3(A: number[][], b: number[]): number[] {
  const M = A.map((r, i) => [...r, b[i]]);
  for (let i = 0; i < 3; i++) {
    let piv = i; for (let r = i + 1; r < 3; r++) if (Math.abs(M[r][i]) > Math.abs(M[piv][i])) piv = r;
    [M[i], M[piv]] = [M[piv], M[i]];
    for (let r = i + 1; r < 3; r++) { const f = M[r][i] / (M[i][i] || 1e-300); for (let k = i; k < 4; k++) M[r][k] -= f * M[i][k]; }
  }
  const x = [0, 0, 0];
  for (let i = 2; i >= 0; i--) { let s = M[i][3]; for (let k = i + 1; k < 3; k++) s -= M[i][k] * x[k]; x[i] = s / (M[i][i] || 1e-300); }
  return x;
}
/** The strongest frequency in a record (Hz), from a Hann-windowed spectrum with interpolation; DC ignored. */
export function estimateFrequency(y: ArrayLike<number>, fs: number): number {
  const n = y.length, w = hann(n); let mean = 0;
  for (let i = 0; i < n; i++) mean += y[i]; mean /= n;
  const z = new Float64Array(n);
  for (let i = 0; i < n; i++) z[i] = (y[i] - mean) * w[i];
  const sp = amplitudeSpectrum(z, fs);
  return dominant(sp, 3 * fs / sp.nfft).f;
}

/** Software phase-locked loop: follows a recorded sine reference and returns its instantaneous phase (rad) at every sample. */
export function pllPhase(ref: Float64Array, dt: number, f0: number, bandwidth: number): { phase: Float64Array; freq: Float64Array } {
  const n = ref.length, phase = new Float64Array(n), freq = new Float64Array(n);
  let mean = 0; for (let i = 0; i < n; i++) mean += ref[i]; mean /= n;
  let amp = 0; for (let i = 0; i < n; i++) amp += (ref[i] - mean) ** 2; amp = Math.sqrt((2 * amp) / n) || 1;
  const wn = 2 * Math.PI * bandwidth, kp = 2 * 0.707 * wn, ki = wn * wn;
  const lpa = 1 - Math.exp(-dt * 2 * Math.PI * Math.max(f0, 4 * bandwidth) / 3);
  let ph = 0, w = 2 * Math.PI * f0, e = 0, integ = 0;
  // Start with the phase of the first cycles from a quick quadrature estimate.
  { const m = Math.min(n, Math.max(8, Math.round(2 / (f0 * dt)))); let s = 0, c = 0; for (let i = 0; i < m; i++) { const a = 2 * Math.PI * f0 * i * dt; s += (ref[i] - mean) * Math.sin(a); c += (ref[i] - mean) * Math.cos(a); } ph = Math.atan2(c, s); }
  for (let i = 0; i < n; i++) {
    phase[i] = ph; freq[i] = w / (2 * Math.PI);
    // detector: ref * cos(ph) is (amp/2) sin(true - ph) plus a term at twice the frequency; smooth that, then a PI controller
    const det = (((ref[i] - mean) / amp) * Math.cos(ph)) * 2;
    e += lpa * (det - e);
    integ += ki * e * dt;
    w = 2 * Math.PI * f0 + integ;
    ph += (w + kp * e) * dt;
  }
  return { phase, freq };
}

// ---------------------------------------------------------------------------------------------
// The lock-in itself

export type LockInOptions = {
  /** reference frequency (Hz) of the fundamental */ f: number;
  /** harmonic: 1 for the fundamental, 2 for 2f ... */ harmonic?: number;
  /** reference phase shift (degrees) */ phaseDeg?: number;
  /** time constant (s) */ tau: number; order: Order;
  /** reference source */ mode?: 'internal' | 'fit' | 'pll';
  /** recorded reference channel, for 'fit' and 'pll' */ ref?: Float64Array;
  /** PLL bandwidth (Hz) */ pllBandwidth?: number;
};
export type LockInResult = { t: Float64Array; X: Float64Array; Y: Float64Array; R: Float64Array; theta: Float64Array; f: number; refPhase0: number; refInfo: string };

/** Demodulate `v` sampled at times t0 + k dt. */
export function lockIn(v: Float64Array, dt: number, o: LockInOptions, t0 = 0): LockInResult {
  const n = v.length, h = o.harmonic ?? 1, th = ((o.phaseDeg ?? 0) * Math.PI) / 180, mode = o.mode ?? 'internal';
  if (!(dt > 0)) throw new Error('The sample interval must be greater than 0.');
  if (!(o.tau > 0)) throw new Error('The time constant must be greater than 0.');
  const I = new Float64Array(n), Q = new Float64Array(n);
  let f = o.f, ph0 = 0, info = `internal reference ${h === 1 ? '' : h + ' × '}${f} Hz`;
  const mean = (() => { let s = 0; for (let i = 0; i < n; i++) s += v[i]; return s / n; })();
  void mean;
  if (mode === 'internal') {
    const w = 2 * Math.PI * h * f;
    for (let i = 0; i < n; i++) { const a = w * i * dt + th; I[i] = v[i] * Math.sin(a); Q[i] = v[i] * Math.cos(a); }
  } else if (mode === 'fit') {
    if (!o.ref || o.ref.length !== n) throw new Error('The reference channel must have as many samples as the signal.');
    const tt = new Float64Array(n); for (let i = 0; i < n; i++) tt[i] = i * dt;
    const fit = fitSine(tt, o.ref, o.f > 0 ? o.f : undefined);
    f = fit.f; ph0 = fit.phase;
    info = `reference channel fitted: ${f.toPrecision(8)} Hz, phase ${((ph0 * 180) / Math.PI).toFixed(2)}°, amplitude ${fit.amp.toPrecision(4)}`;
    const w = 2 * Math.PI * h * f;
    for (let i = 0; i < n; i++) { const a = w * i * dt + h * ph0 + th; I[i] = v[i] * Math.sin(a); Q[i] = v[i] * Math.cos(a); }
  } else {
    if (!o.ref || o.ref.length !== n) throw new Error('The reference channel must have as many samples as the signal.');
    const f0 = o.f > 0 ? o.f : estimateFrequency(o.ref, 1 / dt);
    const p = pllPhase(o.ref, dt, f0, o.pllBandwidth ?? f0 / 50);
    let mf = 0; for (let i = n >> 1; i < n; i++) mf += p.freq[i]; mf /= n - (n >> 1); f = mf; ph0 = p.phase[0];
    info = `PLL locked to the reference channel: about ${f.toPrecision(8)} Hz`;
    for (let i = 0; i < n; i++) { const a = h * p.phase[i] + th; I[i] = v[i] * Math.sin(a); Q[i] = v[i] * Math.cos(a); }
  }
  const X = lowPass(I, dt, o.tau, o.order), Y = lowPass(Q, dt, o.tau, o.order), R = new Float64Array(n), theta = new Float64Array(n), t = new Float64Array(n);
  for (let i = 0; i < n; i++) { X[i] *= 2; Y[i] *= 2; R[i] = Math.hypot(X[i], Y[i]); theta[i] = (Math.atan2(Y[i], X[i]) * 180) / Math.PI; t[i] = t0 + i * dt; }
  return { t, X, Y, R, theta, f, refPhase0: ph0, refInfo: info };
}

export type Summary = { from: number; n: number; X: number; Y: number; R: number; theta: number; sdX: number; sdY: number; sdR: number; /** estimated input noise density V/sqrt(Hz) from the scatter of X and Y */ noiseDensity: number };
/** Averages of the outputs once the filter has settled (t >= skip). */
export function summarise(r: LockInResult, skip: number, enbwHz: number): Summary | null {
  const t0 = r.t[0]; let i0 = 0;
  while (i0 < r.t.length && r.t[i0] - t0 < skip) i0++;
  if (r.t.length - i0 < 10) i0 = r.t.length >> 1;
  const n = r.t.length - i0; if (n < 4) return null;
  const mean = (a: Float64Array) => { let s = 0; for (let i = i0; i < a.length; i++) s += a[i]; return s / n; };
  const sd = (a: Float64Array, m: number) => { let s = 0; for (let i = i0; i < a.length; i++) s += (a[i] - m) ** 2; return Math.sqrt(s / (n - 1)); };
  const X = mean(r.X), Y = mean(r.Y), R = mean(r.R), sdX = sd(r.X, X), sdY = sd(r.Y, Y), sdR = sd(r.R, R);
  return { from: r.t[i0], n, X, Y, R, theta: (Math.atan2(Y, X) * 180) / Math.PI, sdX, sdY, sdR, noiseDensity: Math.sqrt(((sdX * sdX + sdY * sdY) / 2) / (2 * enbwHz)) };
}

// ---------------------------------------------------------------------------------------------
// Simulated measurement

export type SimOptions = {
  fs: number; duration: number; f: number; amplitude: number; phaseDeg: number;
  /** white noise density, V/sqrt(Hz), one-sided */ white: number;
  /** 1/f noise corner frequency (Hz): the density is white*sqrt(1 + fc/f); 0 for none */ corner: number;
  interfererAmp?: number; interfererF?: number; offset?: number; seed: number;
};
/** A sine of known amplitude and phase in white and 1/f noise with an optional interferer, plus the clean reference channel. */
export function simulate(o: SimOptions): { v: Float64Array; ref: Float64Array; dt: number } {
  const n = Math.max(2, Math.round(o.fs * o.duration)), dt = 1 / o.fs, u = rng(o.seed >>> 0);
  const v = new Float64Array(n), ref = new Float64Array(n);
  const sw = o.white * Math.sqrt(o.fs / 2);
  // white noise with variance e^2 fs / 2 per sample
  for (let i = 0; i < n; i += 2) { const r = Math.sqrt(-2 * Math.log(u())), a = 2 * Math.PI * u(); v[i] = sw * r * Math.cos(a); if (i + 1 < n) v[i + 1] = sw * r * Math.sin(a); }
  if (o.corner > 0 && o.white > 0) {
    const sigma = o.white * Math.sqrt(Math.PI * o.corner);
    const pink = colouredNoise(n, 1, sigma, u);
    for (let i = 0; i < n; i++) v[i] += pink[i];
  }
  const th = (o.phaseDeg * Math.PI) / 180, wf = 2 * Math.PI * o.f, wi = 2 * Math.PI * (o.interfererF ?? 0);
  for (let i = 0; i < n; i++) {
    const t = i * dt;
    v[i] += o.amplitude * Math.sin(wf * t + th) + (o.offset ?? 0) + (o.interfererAmp ? o.interfererAmp * Math.sin(wi * t + 0.7) : 0);
    ref[i] = Math.sin(wf * t);
  }
  return { v, ref, dt };
}

/** Table of what each time constant buys: noise bandwidth, white-noise scatter of X, and settling time. */
export function tradeOff(tau: number[], order: Order, noiseDensity: number, interfererOffset?: number, interfererAmp?: number) {
  return tau.map((T) => ({ tau: T, enbw: enbw(T, order), sdX: noiseDensity * Math.sqrt(2 * enbw(T, order)), settle: settleTime(T, order), interferer: interfererOffset && interfererAmp ? interfererAmp * gain(interfererOffset, T, order) : 0 }));
}
