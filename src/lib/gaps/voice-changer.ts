// Voice changer: simple sound effects on plain Float32Array samples (no DOM). Pitch and speed reuse src/lib/audio/stretch.ts.
import { changeSpeed, shiftPitch } from '../audio/stretch.ts';
import type { Sound } from '../audio/pcm.ts';

export type EffectId = 'chipmunk' | 'deep' | 'robot' | 'echo' | 'reverb' | 'telephone' | 'whisper' | 'reverse' | 'speed';
export type Params = { amount: number }; // 0 to 1 for most effects; speed uses a multiplier; see EFFECTS
export const EFFECTS: Record<EffectId, { label: string; help: string; slider?: { label: string; min: number; max: number; step: number; value: number } }> = {
  chipmunk: { label: 'Chipmunk', help: 'Higher voice, same speed.', slider: { label: 'Semitones up', min: 1, max: 12, step: 1, value: 7 } },
  deep: { label: 'Deep voice', help: 'Lower voice, same speed.', slider: { label: 'Semitones down', min: 1, max: 12, step: 1, value: 6 } },
  robot: { label: 'Robot', help: 'Ring modulation: the voice is multiplied by a tone, which gives a metallic sound.', slider: { label: 'Tone (Hz)', min: 30, max: 400, step: 10, value: 50 } },
  echo: { label: 'Echo', help: 'Repeats that fade away.', slider: { label: 'Delay (ms)', min: 80, max: 800, step: 10, value: 300 } },
  reverb: { label: 'Reverb', help: 'The sound of a large room, made from a generated impulse.', slider: { label: 'Room size (seconds)', min: 0.3, max: 3, step: 0.1, value: 1.5 } },
  telephone: { label: 'Telephone', help: 'Keeps only 300 to 3400 Hz, like an old phone line.' },
  whisper: { label: 'Whisper-ish', help: 'Replaces the voice tone with breathy noise that follows your words.', slider: { label: 'Breathiness (%)', min: 20, max: 100, step: 5, value: 85 } },
  reverse: { label: 'Reverse', help: 'Plays the recording backwards.' },
  speed: { label: 'Speed', help: 'Faster or slower. Pitch stays the same unless you tick the tape box.', slider: { label: 'Speed (x)', min: 0.5, max: 2, step: 0.05, value: 1.5 } },
};

export const reverseChan = (x: Float32Array): Float32Array => x.slice().reverse();

/** Multiply by a sine tone (ring modulation). mix 1 = fully ring-modulated, 0 = untouched. */
export function ringMod(x: Float32Array, rate: number, hz: number, mix = 1): Float32Array {
  const o = new Float32Array(x.length), w = (2 * Math.PI * hz) / rate;
  for (let i = 0; i < x.length; i++) o[i] = x[i] * (1 - mix) + x[i] * Math.sin(w * i) * mix;
  return o;
}

/** Echo: each repeat is `feedback` times quieter. The result is longer so the last repeats are not cut. */
export function echo(x: Float32Array, rate: number, delayMs: number, feedback = 0.45, mix = 0.7): Float32Array {
  const d = Math.max(1, Math.round((rate * delayMs) / 1000)), fb = Math.min(0.9, Math.max(0, feedback));
  const repeats = fb > 0 ? Math.min(12, Math.ceil(Math.log(0.01) / Math.log(fb))) : 0;
  const o = new Float32Array(x.length + d * repeats);
  o.set(x);
  for (let i = d; i < o.length; i++) o[i] += fb * o[i - d]; // feedback: repeat k is fb^k as loud
  // mix scales only the repeats, so the dry voice stays at full level
  for (let i = 0; i < o.length; i++) { const dry = i < x.length ? x[i] : 0; o[i] = dry + (o[i] - dry) * mix; }
  return o;
}

/** Biquad filters (RBJ Audio EQ Cookbook), Butterworth Q. */
function biquad(x: Float32Array, rate: number, hz: number, high: boolean): Float32Array {
  const w = (2 * Math.PI * Math.min(hz, rate / 2 - 1)) / rate, c = Math.cos(w), al = Math.sin(w) / (2 * Math.SQRT1_2);
  const a0 = 1 + al, a1 = (-2 * c) / a0, a2 = (1 - al) / a0;
  const b0 = ((high ? 1 + c : 1 - c) / 2) / a0, b1 = (high ? -(1 + c) : 1 - c) / a0, b2 = b0;
  const o = new Float32Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) { const y = b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x[i]; y2 = y1; y1 = y; o[i] = y; }
  return o;
}
export const lowpass = (x: Float32Array, rate: number, hz: number) => biquad(x, rate, hz, false);
export const highpass = (x: Float32Array, rate: number, hz: number) => biquad(x, rate, hz, true);
/** Band-pass made of a high-pass and a low-pass (each applied twice for a steeper edge). */
export const bandpass = (x: Float32Array, rate: number, lo: number, hi: number) => lowpass(lowpass(highpass(highpass(x, rate, lo), rate, lo), rate, hi), rate, hi);

/** Seeded random numbers in -1..1. */
function noise(seed: number) { let s = seed >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 2147483648 - 1; }; }

/** Whisper-like: breathy noise shaped by how loud the voice is, plus a little of the high part of the original. */
export function whisper(x: Float32Array, rate: number, amount = 0.85, seed = 7): Float32Array {
  const o = new Float32Array(x.length), r = noise(seed), k = 1 - Math.exp(-1 / (rate * 0.015));
  const hp = highpass(x, rate, 1500);
  let env = 0, prev = 0;
  for (let i = 0; i < x.length; i++) {
    env += k * (Math.abs(x[i]) - env);
    const n = r(), h = n - prev; prev = n; // difference of noise = high-passed, airier
    o[i] = (1 - amount) * hp[i] + amount * h * env * 2.2;
  }
  return o;
}

/** A made-up room: noise that fades away smoothly, 60 dB down after `seconds`. */
export function reverbImpulse(rate: number, seconds: number, seed = 3): Float32Array {
  const n = Math.max(1, Math.round(rate * seconds)), r = noise(seed), ir = new Float32Array(n), k = Math.log(1000) / n;
  for (let i = 0; i < n; i++) ir[i] = r() * Math.exp(-k * i);
  let e = 0; for (const v of ir) e += v * v;
  const g = 1 / Math.sqrt(e || 1); for (let i = 0; i < n; i++) ir[i] *= g;
  return ir;
}

/** In-place radix-2 FFT. */
export function fft(re: Float64Array, im: Float64Array, inverse = false) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = ((inverse ? 2 : -2) * Math.PI) / len, wr = Math.cos(ang), wi = Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let cr = 1, ci = 0;
      for (let k = 0; k < len / 2; k++) {
        const a = i + k, b = a + len / 2, tr = re[b] * cr - im[b] * ci, ti = re[b] * ci + im[b] * cr;
        re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti;
        const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t;
      }
    }
  }
  if (inverse) for (let i = 0; i < n; i++) { re[i] /= n; im[i] /= n; }
}
const pow2 = (n: number) => { let p = 1; while (p < n) p <<= 1; return p; };

/** Convolve a sound with an impulse (overlap-add). Output length = x.length + ir.length - 1. */
export function convolve(x: Float32Array, ir: Float32Array): Float32Array {
  const B = 32768, N = pow2(B + ir.length - 1), out = new Float32Array(x.length + ir.length - 1);
  const hr = new Float64Array(N), hi = new Float64Array(N); hr.set(ir); fft(hr, hi);
  for (let s = 0; s < x.length; s += B) {
    const xr = new Float64Array(N), xi = new Float64Array(N);
    const m = Math.min(B, x.length - s); for (let i = 0; i < m; i++) xr[i] = x[s + i];
    fft(xr, xi);
    for (let i = 0; i < N; i++) { const a = xr[i] * hr[i] - xi[i] * hi[i]; xi[i] = xr[i] * hi[i] + xi[i] * hr[i]; xr[i] = a; }
    fft(xr, xi, true);
    const end = Math.min(N, out.length - s); for (let i = 0; i < end; i++) out[s + i] += xr[i];
  }
  return out;
}

/** Reverb: dry sound plus the room. `mix` 0 to 1. The result is longer by the room's tail. */
export function reverb(x: Float32Array, rate: number, seconds: number, mix = 0.4, seed = 3): Float32Array {
  const wet = convolve(x, reverbImpulse(rate, seconds, seed)), o = new Float32Array(wet.length);
  let px = 0, pw = 0; for (const v of x) px += v * v; for (const v of wet) pw += v * v;
  const g = pw > 0 ? Math.sqrt(px / pw) : 1; // wet as loud as dry before mixing
  for (let i = 0; i < o.length; i++) o[i] = (i < x.length ? x[i] * (1 - mix) : 0) + wet[i] * g * mix;
  return o;
}

/** Keep the loudest sample at or under 0.98 so nothing clips; quiet sounds are left alone. */
export function limitPeak(chans: Float32Array[]): Float32Array[] {
  let p = 0; for (const c of chans) for (let i = 0; i < c.length; i++) { const a = Math.abs(c[i]); if (a > p) p = a; }
  if (p <= 0.98) return chans;
  const g = 0.98 / p; return chans.map((c) => c.map((v) => v * g));
}

/** Pad every channel to the same length (effects such as echo add a tail). */
const same = (chans: Float32Array[]) => { const n = Math.max(...chans.map((c) => c.length)); return chans.map((c) => { if (c.length === n) return c; const o = new Float32Array(n); o.set(c); return o; }); };

/** Apply one effect to a whole sound. `v` is the slider value (see EFFECTS); `tape` only matters for speed. */
export function applyEffect(s: Sound, id: EffectId, v: number, tape = false): Sound {
  const map = (f: (c: Float32Array) => Float32Array): Sound => ({ rate: s.rate, chans: limitPeak(same(s.chans.map(f))) });
  switch (id) {
    case 'chipmunk': return { rate: s.rate, chans: limitPeak(shiftPitch(s, v).chans) };
    case 'deep': return { rate: s.rate, chans: limitPeak(shiftPitch(s, -v).chans) };
    case 'speed': return { rate: s.rate, chans: limitPeak(changeSpeed(s, v, tape ? 'tape' : 'keep-pitch').chans) };
    case 'robot': return map((c) => ringMod(c, s.rate, v));
    case 'echo': return map((c) => echo(c, s.rate, v));
    case 'reverb': return map((c) => reverb(c, s.rate, v));
    case 'telephone': return map((c) => bandpass(c, s.rate, 300, 3400));
    case 'whisper': return map((c) => whisper(c, s.rate, v / 100));
    case 'reverse': return map(reverseChan);
  }
}
