// Helpers for "AI noise removal" (#T2366): feed RNNoise (a small recurrent neural network, BSD-3-Clause, compiled to
// WebAssembly) 10 ms frames at 48 kHz, line its output up with the input, mix some of the original back, and measure
// the background level before and after. Plain TypeScript with no DOM; the page loads the wasm.

/** RNNoise works on 480 samples (10 ms at 48 kHz) and expects 16-bit sized numbers (-32768 to 32767). */
export const FRAME = 480;
export const SCALE = 32768;

/** What the wasm object offers: it changes the 480 numbers in place and returns how likely speech is (0 to 1). */
export type FrameProcessor = (frame: Float32Array) => number;

/**
 * Run a whole 48 kHz channel through the processor. RNNoise answers one frame late, so one silent frame is added at the end
 * and the first output frame is dropped, which keeps the sound exactly in step with the picture. Calls `tick` now and then
 * (return true from it to stop early); resolves with the cleaned samples and the speech chance per frame.
 */
export async function denoiseChannel(x: Float32Array, proc: FrameProcessor, tick?: (done: number, total: number) => Promise<boolean | void> | boolean | void): Promise<{ out: Float32Array; speech: Float32Array } | null> {
  const frames = Math.ceil(x.length / FRAME), total = frames + 1;
  const out = new Float32Array(total * FRAME), speech = new Float32Array(total), buf = new Float32Array(FRAME);
  for (let f = 0; f < total; f++) {
    buf.fill(0);
    const from = f * FRAME, n = Math.max(0, Math.min(FRAME, x.length - from));
    for (let i = 0; i < n; i++) buf[i] = x[from + i] * SCALE;
    speech[f] = proc(buf);
    for (let i = 0; i < FRAME; i++) out[from + i] = buf[i] / SCALE;
    if (tick && f % 200 === 199 && (await tick(f + 1, total))) return null;
  }
  return { out: out.slice(FRAME, FRAME + x.length), speech: speech.slice(1) };
}

/** Mix the cleaned sound with the original: strength 1 = fully cleaned, 0 = original. */
export function mixDryWet(dry: Float32Array, wet: Float32Array, strength: number): Float32Array {
  const s = Math.min(1, Math.max(0, strength)), out = new Float32Array(dry.length);
  for (let i = 0; i < out.length; i++) out[i] = dry[i] * (1 - s) + (wet[i] ?? 0) * s;
  return out;
}

/** Background level in dBFS: the average power of the quietest 10% of 50 ms blocks. Lower is quieter. */
export function noiseFloorDb(x: Float32Array, rate: number): number {
  const block = Math.max(1, Math.round(rate * 0.05)), levels: number[] = [];
  for (let i = 0; i + block <= x.length; i += block) { let s = 0; for (let j = i; j < i + block; j++) s += x[j] * x[j]; levels.push(s / block); }
  if (!levels.length) return -120;
  levels.sort((a, b) => a - b);
  const k = Math.max(1, Math.floor(levels.length * 0.1));
  let m = 0; for (let i = 0; i < k; i++) m += levels[i];
  return Math.max(-120, 10 * Math.log10(m / k + 1e-12));
}

/** Share of frames where speech is likely (above 0.5). */
export const speechShare = (speech: Float32Array) => (speech.length ? speech.reduce((s, v) => s + (v > 0.5 ? 1 : 0), 0) / speech.length : 0);
