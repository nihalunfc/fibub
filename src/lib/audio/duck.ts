// Auto-ducking for #T2308 Music ducking: turn background music down whenever someone speaks, smoothly, then back up.
// Pure maths on sample arrays (checked in tests/creator-video.mjs).

export type DuckOptions = {
  /** Music level when nobody speaks, in dB (0 = as it is). */ musicDb?: number;
  /** How far the music drops under speech, in dB (e.g. -14). */ duckDb?: number;
  /** Speech counts when the voice is louder than this many dB below its own loudest part. */ thresholdDb?: number;
  /** Seconds to fade down, keep down after speech stops, and fade back up. */ attack?: number; hold?: number; release?: number;
};

/** Level (dBFS, RMS) of the voice in windows of `win` seconds. */
export function levels(chans: Float32Array[], rate: number, win = 0.05): Float32Array {
  const n = Math.max(1, Math.round(win * rate)), len = chans[0]?.length ?? 0, m = Math.ceil(len / n), out = new Float32Array(m);
  for (let k = 0; k < m; k++) {
    let s = 0, c = 0;
    for (const ch of chans) for (let i = k * n; i < Math.min(len, (k + 1) * n); i++) { s += ch[i] * ch[i]; c++; }
    out[k] = 10 * Math.log10(s / Math.max(1, c) + 1e-12);
  }
  return out;
}

/** Which windows have speech: louder than (loudest - threshold) and than -50 dBFS, with short gaps filled by `hold`. */
export function speechMask(lv: Float32Array, win: number, thresholdDb = 26, hold = 0.3): Uint8Array {
  let peak = -120; for (const x of lv) peak = Math.max(peak, x);
  const thr = Math.max(-50, peak - thresholdDb), mask = new Uint8Array(lv.length), h = Math.round(hold / win);
  let last = -1e9;
  for (let k = 0; k < lv.length; k++) { if (lv[k] > thr) last = k; mask[k] = k - last <= h ? 1 : 0; }
  return mask;
}

/** Gain (linear) for every sample of the music: musicDb normally, musicDb + duckDb under speech, with smooth ramps. */
export function duckGain(voice: Float32Array[], rate: number, length: number, o: DuckOptions = {}): Float32Array {
  const win = 0.05, lv = levels(voice, rate, win), mask = speechMask(lv, win, o.thresholdDb ?? 26, o.hold ?? 0.3);
  const up = Math.pow(10, (o.musicDb ?? 0) / 20), down = Math.pow(10, ((o.musicDb ?? 0) + (o.duckDb ?? -14)) / 20);
  const att = Math.max(1, (o.attack ?? 0.15) * rate), rel = Math.max(1, (o.release ?? 0.5) * rate), per = Math.round(win * rate);
  const g = new Float32Array(length);
  let cur = mask[0] ? down : up;
  for (let i = 0; i < length; i++) {
    const target = mask[Math.min(mask.length - 1, Math.floor(i / per))] ? down : up;
    const step = (up - down) / (target < cur ? att : rel);
    cur = target < cur ? Math.max(target, cur - step) : Math.min(target, cur + step);
    g[i] = cur;
  }
  return g;
}

/** Voice plus ducked music, both 48 kHz-style planar stereo arrays of the same rate. Music loops when `loop`. */
export function duckMix(voice: Float32Array[], music: Float32Array[], rate: number, o: DuckOptions & { voiceDb?: number; loop?: boolean; fadeOut?: number } = {}): { mix: Float32Array[]; gain: Float32Array } {
  const n = voice[0].length, g = duckGain(voice, rate, n, o), vg = Math.pow(10, (o.voiceDb ?? 0) / 20);
  const m = music.length === 1 ? [music[0], music[0]] : music, ml = m[0].length, fo = Math.round((o.fadeOut ?? 1.5) * rate);
  const v = voice.length === 1 ? [voice[0], voice[0]] : voice;
  const mix = [new Float32Array(n), new Float32Array(n)];
  for (let c = 0; c < 2; c++) for (let i = 0; i < n; i++) {
    const j = o.loop ? i % ml : i, mv = j < ml ? m[c][j] : 0, f = fo && i > n - fo ? (n - i) / fo : 1;
    mix[c][i] = v[c][i] * vg + mv * g[i] * f;
  }
  return { mix, gain: g };
}
