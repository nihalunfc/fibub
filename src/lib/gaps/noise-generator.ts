// Noise for the White noise tool: white, pink and brown noise made from a seeded random number stream, plus mixing and the sleep-timer fade.
// Plain TypeScript, no DOM. Samples are in -1..1.

export type Kind = 'white' | 'pink' | 'brown';
/** Small fast seeded random numbers in 0..1 (mulberry32) so tests can repeat. */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function white(n: number, rand: () => number): Float32Array {
  const o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = rand() * 2 - 1; return o;
}
/** Pink noise (about -3 dB per octave) by Paul Kellet's economy filter on white noise. */
export function pink(n: number, rand: () => number): Float32Array {
  const o = new Float32Array(n); let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
  for (let i = 0; i < n; i++) {
    const w = rand() * 2 - 1;
    b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759; b2 = 0.969 * b2 + w * 0.153852;
    b3 = 0.8665 * b3 + w * 0.3104856; b4 = 0.55 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.016898;
    o[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11; b6 = w * 0.115926;
  }
  return o;
}
/** Brown (red) noise, about -6 dB per octave: white noise added up with a small leak so it stays near zero. */
export function brown(n: number, rand: () => number): Float32Array {
  const o = new Float32Array(n); let last = 0;
  for (let i = 0; i < n; i++) { last = (last + 0.02 * (rand() * 2 - 1)) / 1.02; o[i] = last * 3.5; }
  return o;
}
/** Scale so the loudest sample is `peak` (default 0.9). */
export function normalise(a: Float32Array, peak = 0.9): Float32Array {
  let m = 0; for (let i = 0; i < a.length; i++) m = Math.max(m, Math.abs(a[i]));
  if (m > 0) for (let i = 0; i < a.length; i++) a[i] = (a[i] * peak) / m;
  return a;
}
/** Make a buffer loop without a click: the last `fade` samples are blended into the start. Returns a shorter array. */
export function seamless(a: Float32Array, fade: number): Float32Array {
  const n = a.length - fade, o = a.slice(0, n);
  for (let i = 0; i < fade; i++) { const t = i / fade; o[i] = a[i] * t + a[n + i] * (1 - t); }
  return o;
}
export function makeLoop(kind: Kind, seconds: number, rate: number, seed = 1): Float32Array {
  const rand = rng(seed), fade = Math.round(rate * 0.25), n = Math.round(seconds * rate) + fade;
  const raw = kind === 'white' ? white(n, rand) : kind === 'pink' ? pink(n, rand) : brown(n, rand);
  return normalise(seamless(raw, fade));
}
/** Lag-1 autocorrelation: about 0 for white, higher for pink, near 1 for brown (a quick way to tell them apart). */
export function lag1(a: Float32Array): number {
  let m = 0; for (const v of a) m += v; m /= a.length;
  let num = 0, den = 0; for (let i = 0; i < a.length; i++) { const d = a[i] - m; den += d * d; if (i) num += d * (a[i - 1] - m); }
  return den ? num / den : 0;
}
export const rms = (a: Float32Array) => { let s = 0; for (const v of a) s += v * v; return Math.sqrt(s / a.length); };

/** Presets: mix levels 0..1 for each colour and a low-pass cutoff in Hz (20000 = open). */
export const PRESETS: Record<string, { white: number; pink: number; brown: number; cutoff: number; label: string }> = {
  white: { white: 1, pink: 0, brown: 0, cutoff: 20000, label: 'White' },
  pink: { white: 0, pink: 1, brown: 0, cutoff: 20000, label: 'Pink' },
  brown: { white: 0, pink: 0, brown: 1, cutoff: 20000, label: 'Brown' },
  rain: { white: 0.35, pink: 0.8, brown: 0, cutoff: 5000, label: 'Rain-like' },
  fan: { white: 0, pink: 0.35, brown: 0.9, cutoff: 900, label: 'Fan-like' },
};
/** Slider position 0..1 to gain: squared, so the bottom of the slider is gentle. */
export const volumeGain = (v: number) => Math.max(0, Math.min(1, v)) ** 2;
/** Sleep timer gain at `elapsed` seconds of a `total`-second timer, fading over the last `fade` seconds. 1 before the fade, 0 at the end. */
export function timerGain(elapsed: number, total: number, fade: number): number {
  if (elapsed >= total) return 0; const f = Math.min(fade, total), start = total - f;
  return elapsed <= start || f <= 0 ? 1 : (total - elapsed) / f;
}
export const clock = (s: number) => { s = Math.max(0, Math.ceil(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
