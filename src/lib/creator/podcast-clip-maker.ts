// Podcast clip maths: a small FFT, bar heights for the animated bars at any moment, and the pictures' sizes.
// Plain TypeScript, no DOM; checked in tests/creator-b8.mjs.

/** In-place radix-2 FFT of re/im (length a power of two). */
export function fft(re: Float64Array, im: Float64Array) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = (-2 * Math.PI) / len, wr = Math.cos(ang), wi = Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let cr = 1, ci = 0;
      for (let k = 0; k < len / 2; k++) {
        const a = i + k, b = a + len / 2, tr = re[b] * cr - im[b] * ci, ti = re[b] * ci + im[b] * cr;
        re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti;
        const nr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = nr;
      }
    }
  }
}

const hann = new Float64Array(2048).map((_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / 2048));

/** Heights 0..1 of `bars` bars (low sounds on the left, spaced like musical pitch) for the sound around time t.
 *  Slightly smoothed over the last 2 frames (1/fps apart) so the bars move calmly, with no memory needed between frames. */
export function barLevels(mono: Float32Array, rate: number, t: number, bars: number, fps = 30): Float32Array {
  const out = new Float32Array(bars), N = 2048, frames = [0, 1, 2], wts = [0.5, 0.3, 0.2];
  const lo = 60, hi = Math.min(8000, rate / 2 - 1), edges = Array.from({ length: bars + 1 }, (_, i) => lo * Math.pow(hi / lo, i / bars));
  for (let f = 0; f < frames.length; f++) {
    const c = Math.round((t - frames[f] / fps) * rate) - N / 2;
    const re = new Float64Array(N), im = new Float64Array(N);
    let any = false;
    for (let i = 0; i < N; i++) { const v = mono[c + i] ?? 0; if (v) any = true; re[i] = v * hann[i]; }
    if (!any) continue;
    fft(re, im);
    for (let b = 0; b < bars; b++) {
      const a = Math.max(1, Math.floor((edges[b] * N) / rate)), z = Math.max(a + 1, Math.ceil((edges[b + 1] * N) / rate));
      let m = 0;
      for (let k = a; k < z && k < N / 2; k++) m = Math.max(m, Math.hypot(re[k], im[k]));
      // Amplitude of a full-scale sine is N/4 with a Hann window; show 60 dB of range.
      const db = 20 * Math.log10(m / (N / 4) + 1e-6);
      out[b] += wts[f] * Math.max(0, Math.min(1, (db + 55) / 55));
    }
  }
  return out;
}

/** Overall loudness 0..1 around t (for a pulsing cover). */
export function pulseAt(mono: Float32Array, rate: number, t: number, win = 0.05): number {
  const a = Math.max(0, Math.round((t - win / 2) * rate)), b = Math.min(mono.length, Math.round((t + win / 2) * rate));
  let s = 0; for (let i = a; i < b; i++) s += mono[i] * mono[i];
  const rms = Math.sqrt(s / Math.max(1, b - a));
  return Math.max(0, Math.min(1, (20 * Math.log10(rms + 1e-6) + 40) / 40));
}

export const SIZES: Record<string, { w: number; h: number; label: string }> = {
  '9:16': { w: 1080, h: 1920, label: 'Tall 9:16 (Reels, Shorts, TikTok)' },
  '1:1': { w: 1080, h: 1080, label: 'Square 1:1 (feeds)' },
  '16:9': { w: 1920, h: 1080, label: 'Wide 16:9 (YouTube)' },
};

/** Layout of the pieces (cover, bars, title, captions, progress bar) in pixels for each shape. The title hangs from its top edge; the name goes under it. */
export function layoutFor(shape: string, W: number, H: number) {
  const tall = H > W * 1.2, wide = W > H * 1.2;
  if (wide) {
    const s = H * 0.62, left = W * 0.06, right = left + s + W * 0.05, rw = W - right - W * 0.06;
    return { cover: { x: left, y: H * 0.07, w: s, h: s }, bars: { x: right, y: H * 0.44, w: rw, h: H * 0.25 }, title: { x: right, y: H * 0.1, w: rw, anchor: 'top' as const }, cap: { y: H * 0.9, anchor: 'bottom' as const }, align: 'left' as const, bar: { y: H * 0.95, h: Math.max(6, H * 0.012) } };
  }
  if (tall) {
    const s = W * 0.66;
    return { cover: { x: (W - s) / 2, y: H * 0.07, w: s, h: s }, bars: { x: W * 0.1, y: H * 0.46, w: W * 0.8, h: H * 0.1 }, title: { x: W * 0.08, y: H * 0.6, w: W * 0.84, anchor: 'top' as const }, cap: { y: H * 0.8, anchor: 'middle' as const }, align: 'center' as const, bar: { y: H * 0.93, h: Math.max(6, H * 0.006) } };
  }
  const s = W * 0.36;
  return { cover: { x: (W - s) / 2, y: H * 0.05, w: s, h: s }, bars: { x: W * 0.1, y: H * 0.45, w: W * 0.8, h: H * 0.12 }, title: { x: W * 0.08, y: H * 0.62, w: W * 0.84, anchor: 'top' as const }, cap: { y: H * 0.93, anchor: 'bottom' as const }, align: 'center' as const, bar: { y: H * 0.965, h: Math.max(6, H * 0.008) } };
}
