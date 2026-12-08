// FM synthesis (Chowning 1973): sin(2 pi fc t + beta sin(2 pi fm t)) = sum_n J_n(beta) sin(2 pi (fc + n fm) t).
// Bessel functions, the sideband list with folding of negative and above-Nyquist components, Carson's
// rule, AM and ring modulation, index envelopes and a sample renderer. No DOM.

const TAU = 2 * Math.PI;

/** Bessel function of the first kind, integer order n, real x, from J_n(x) = (1/2pi) integral cos(n t - x sin t) dt.
 *  The trapezoid rule on a periodic integrand converges geometrically once there are more points than |n| + |x|. */
export function besselJ(n: number, x: number): number {
  const sgn = n < 0 && Math.abs(n) % 2 === 1 ? -1 : 1, m = Math.abs(n);
  const N = Math.max(64, Math.ceil(2 * (m + Math.abs(x))) + 48);
  let s = 0;
  for (let k = 0; k < N; k++) { const t = (TAU * k) / N; s += Math.cos(m * t - x * Math.sin(t)); }
  return (sgn * s) / N;
}

/** First zeros of J0 (where the carrier of an FM tone vanishes). */
export const J0_ZEROS = [2.404825557695773, 5.520078110286311, 8.653727912911012, 11.791534439014281, 14.930917708487787];

export type Comp = { n: number; f: number; a: number; fold: 'none' | 'negative' | 'alias'; f2: number; a2: number };

/** Fold a component sin(2 pi f t) into [0, fs/2]: negative frequencies reflect with a sign flip, and so does
 *  anything that wraps past fs/2 (sampling makes f and f - fs the same samples). */
export function foldFreq(f: number, fs: number): { f: number; sign: 1 | -1 } {
  let g = f % fs; if (g < 0) g += fs;
  // sin(2 pi g t) with g in [0, fs): if g > fs/2 it equals -sin(2 pi (fs - g) t)
  if (g > fs / 2) return { f: fs - g, sign: -1 };
  return { f: g, sign: 1 };
}

/** The sideband list of FM: component n sits at fc + n fm with amplitude J_n(beta). */
export function fmComponents(fc: number, fm: number, beta: number, fs: number, minAmp = 1e-4): Comp[] {
  const out: Comp[] = [], K = Math.ceil(Math.abs(beta)) + 12 + Math.ceil(Math.abs(beta) * 0.3);
  for (let n = -K; n <= K; n++) {
    const a = besselJ(n, beta); if (Math.abs(a) < minAmp) continue;
    const f = fc + n * fm, r = foldFreq(f, fs);
    out.push({ n, f, a, fold: f < 0 ? 'negative' : f > fs / 2 ? 'alias' : 'none', f2: r.f, a2: a * r.sign });
  }
  return out;
}

/** AM: (1 + m cos(2 pi fm t)) sin(2 pi fc t): carrier 1 and two sidebands m/2. Ring modulation: cos(2 pi fm t) sin(2 pi fc t): two components 1/2, no carrier. */
export function amComponents(fc: number, fm: number, depth: number, fs: number): Comp[] {
  const mk = (n: number, a: number): Comp => { const f = fc + n * fm, r = foldFreq(f, fs); return { n, f, a, fold: f < 0 ? 'negative' : f > fs / 2 ? 'alias' : 'none', f2: r.f, a2: a * r.sign }; };
  return [mk(-1, depth / 2), mk(0, 1), mk(1, depth / 2)];
}
export function ringComponents(fc: number, fm: number, fs: number): Comp[] {
  const mk = (n: number, a: number): Comp => { const f = fc + n * fm, r = foldFreq(f, fs); return { n, f, a, fold: f < 0 ? 'negative' : f > fs / 2 ? 'alias' : 'none', f2: r.f, a2: a * r.sign }; };
  return [mk(-1, 0.5), mk(1, 0.5)];
}

/** Carson's rule: bandwidth of an FM signal, 2 (peak deviation + fm) with peak deviation = beta fm. */
export const carson = (fm: number, beta: number) => 2 * (Math.abs(beta) * fm + fm);
/** Fraction of the total power in the sidebands with |n| <= K. All of the power is 1/2 (sine of amplitude 1): fraction = sum J_n^2. */
export function powerFraction(beta: number, K: number): number { let s = 0; for (let n = -K; n <= K; n++) s += besselJ(n, beta) ** 2; return s; }
/** Number of sidebands each side that Carson's rule keeps: floor(beta + 1). */
export const carsonOrders = (beta: number) => Math.floor(Math.abs(beta) + 1);

/** Smallest rational a/b with b <= maxDen close to x, as [num, den] in lowest terms. */
export function ratioOf(x: number, maxDen = 12, tol = 0.004): [number, number] | null {
  for (let b = 1; b <= maxDen; b++) { const a = Math.round(x * b); if (a >= 1 && Math.abs(a / b - x) <= tol * x) { const g = gcd(a, b); return [a / g, b / g]; } }
  return null;
}
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
/** Fundamental of the sideband series: fc : fm = a : b gives every component on a multiple of fc / a (when the ratio is that simple). */
export function fundamental(fc: number, fm: number): { f0: number | null; ratio: [number, number] | null } {
  const r = ratioOf(fc / fm); if (!r) return { f0: null, ratio: null };
  return { f0: fc / r[0], ratio: r };
}

export type Env = 'steady' | 'decay' | 'swell' | 'pluck' | 'adsr';
/** Index envelope: the multiplier on beta at time t in [0, 1] of the note. */
export function envelope(kind: Env, u: number): number {
  const t = Math.min(1, Math.max(0, u));
  switch (kind) {
    case 'decay': return Math.exp(-4 * t);
    case 'swell': return Math.sin((Math.PI / 2) * Math.min(1, t / 0.5)) * (t < 0.5 ? 1 : 1 - 0.4 * ((t - 0.5) / 0.5));
    case 'pluck': return Math.exp(-12 * t);
    case 'adsr': return t < 0.1 ? t / 0.1 : t < 0.3 ? 1 - (0.4 * (t - 0.1)) / 0.2 : t < 0.8 ? 0.6 : 0.6 * (1 - (t - 0.8) / 0.2);
    default: return 1;
  }
}
/** Loudness envelope used when the note is played: a short attack and a release so nothing clicks. */
export const loudness = (u: number) => Math.min(1, u / 0.02) * Math.min(1, (1 - u) / 0.08);

export type Mode = 'fm' | 'am' | 'ring';
export type Params = { fc: number; fm: number; beta: number; mode: Mode; env: Env; depth: number };
/** One sample of the signal at time t (seconds) in a note lasting dur seconds. Un-folded maths: sampling it at fs gives what a computer would play. */
export function sample(P: Params, t: number, dur: number): number {
  const u = dur > 0 ? t / dur : 0;
  if (P.mode === 'fm') { const b = P.beta * envelope(P.env, u); return Math.sin(TAU * P.fc * t + b * Math.sin(TAU * P.fm * t)); }
  const d = P.depth * envelope(P.env, u);
  if (P.mode === 'am') return (Math.sin(TAU * P.fc * t) * (1 + d * Math.cos(TAU * P.fm * t))) / (1 + Math.abs(d));
  return Math.sin(TAU * P.fc * t) * Math.cos(TAU * P.fm * t);
}
/** Render samples from t0 for n samples at sample rate fs. */
export function render(P: Params, fs: number, n: number, dur: number, t0 = 0): Float32Array {
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) out[i] = sample(P, t0 + i / fs, dur);
  return out;
}

/** Amplitude at frequency f (which must be a multiple of fs/N for an exact answer) by a single DFT bin, for checks. */
export function binAmplitude(x: ArrayLike<number>, fs: number, f: number): { amp: number; sign: number } {
  const N = x.length; let re = 0, im = 0;
  for (let i = 0; i < N; i++) { const w = (TAU * f * i) / fs; re += x[i] * Math.sin(w); im += x[i] * Math.cos(w); }
  // x = a sin(w) => sum x sin = a N/2, sum x cos = 0
  return { amp: Math.hypot(re, im) * 2 / N, sign: re >= 0 ? 1 : -1 };
}
