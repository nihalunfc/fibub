// Silence cutter maths: short-term loudness in 20 ms steps, a threshold relative to the speech level, pauses of at least
// a minimum length (keeping some padding next to the speech), the parts that stay, and the sound joined with small
// crossfades. Plain TypeScript, no DOM; checked in tests/creator-b8.mjs.

export type Cut = { start: number; end: number };
export type Seg = { start: number; end: number };

/** Loudness (dB, 0 = full scale) of each `win`-second step of a mono signal (RMS). */
export function levelsDb(mono: Float32Array, rate: number, win = 0.02): Float32Array {
  const n = Math.max(1, Math.round(rate * win)), steps = Math.ceil(mono.length / n), out = new Float32Array(steps);
  for (let k = 0; k < steps; k++) {
    let s = 0; const a = k * n, b = Math.min(mono.length, a + n);
    for (let i = a; i < b; i++) s += mono[i] * mono[i];
    out[k] = 10 * Math.log10(s / Math.max(1, b - a) + 1e-12);
  }
  return out;
}

/** The loudness of the talking: the 90th percentile of the steps that are not near-silent (below -70 dB are ignored). */
export function speechLevel(db: ArrayLike<number>): number {
  const v: number[] = [];
  for (let i = 0; i < db.length; i++) if (db[i] > -70) v.push(db[i]);
  if (!v.length) return -70;
  v.sort((a, b) => a - b);
  return v[Math.min(v.length - 1, Math.floor(v.length * 0.9))];
}

/**
 * The parts to cut: runs of steps quieter than `speech - belowDb` that last at least `minPause` seconds. `keep` seconds of
 * each pause stay on both sides, so breaths and word endings are not clipped. Pauses at the very start or end keep
 * padding only on the side next to the speech.
 */
export function findCuts(db: ArrayLike<number>, win: number, speech: number, belowDb: number, minPause: number, keep: number, total: number): Cut[] {
  const thr = speech - belowDb, cuts: Cut[] = [];
  let a = -1;
  const close = (end: number) => {
    const s = a * win, e = Math.min(total, end * win);
    if (e - s >= minPause - 1e-9) {
      const cs = a === 0 ? 0 : s + keep, ce = end * win >= total - 1e-9 ? total : e - keep;
      if (ce - cs > 0.02) cuts.push({ start: cs, end: ce });
    }
    a = -1;
  };
  for (let i = 0; i < db.length; i++) {
    if (db[i] < thr) { if (a < 0) a = i; } else if (a >= 0) close(i);
  }
  if (a >= 0) close(db.length);
  return cuts;
}

/** What stays: the whole length minus the cuts that are switched on. */
export function keptSegs(cuts: Cut[], on: boolean[], total: number): Seg[] {
  const list = cuts.filter((_, i) => on[i] !== false).sort((x, y) => x.start - y.start), out: Seg[] = [];
  let at = 0;
  for (const c of list) { if (c.start - at > 1e-4) out.push({ start: at, end: c.start }); at = Math.max(at, c.end); }
  if (total - at > 1e-4) out.push({ start: at, end: total });
  return out;
}

export const segsLength = (segs: Seg[]) => segs.reduce((s, x) => s + (x.end - x.start), 0);

/** Source time shown at output time t (null past the end). */
export function sourceAt(segs: Seg[], t: number): number | null {
  let at = 0;
  for (const s of segs) { const L = s.end - s.start; if (t < at + L) return s.start + Math.max(0, t - at); at += L; }
  return null;
}

/** The kept parts of the sound joined end to end. At every join `fade` seconds are crossfaded (centred on the join, using
 *  the sound just either side of the cut), so there is no click and the length stays exactly the sum of the parts. */
export function joinSegs(chans: Float32Array[], rate: number, segs: Seg[], fade = 0.01): Float32Array[] {
  const total = segs.reduce((s, x) => s + Math.round((x.end - x.start) * rate), 0);
  const out = chans.map(() => new Float32Array(total));
  let at = 0;
  const lens = segs.map((x) => Math.round((x.end - x.start) * rate));
  segs.forEach((s, k) => {
    const a = Math.round(s.start * rate);
    for (let c = 0; c < chans.length; c++) for (let i = 0; i < lens[k]; i++) out[c][at + i] = chans[c][a + i] ?? 0;
    at += lens[k];
  });
  let j = 0;
  for (let k = 0; k + 1 < segs.length; k++) {
    j += lens[k];
    const f = Math.min(Math.round(fade * rate), Math.floor(Math.min(lens[k], lens[k + 1]) / 2)), h = Math.floor(f / 2);
    const endA = Math.round(segs[k].end * rate), startB = Math.round(segs[k + 1].start * rate);
    for (let c = 0; c < chans.length; c++) for (let i = -h; i < f - h; i++) {
      const w = (i + h + 0.5) / f, pi = j + i;
      if (pi < 0 || pi >= total) continue;
      out[c][pi] = (chans[c][endA + i] ?? 0) * Math.cos((w * Math.PI) / 2) + (chans[c][startB + i] ?? 0) * Math.sin((w * Math.PI) / 2);
    }
  }
  return out;
}

/** Peak of each of `n` equal slices of a mono signal (for drawing a waveform). */
export function peaks(mono: Float32Array, n: number): Float32Array {
  const out = new Float32Array(n), step = mono.length / n;
  for (let k = 0; k < n; k++) { let p = 0; for (let i = Math.floor(k * step); i < Math.min(mono.length, Math.floor((k + 1) * step)); i++) { const a = Math.abs(mono[i]); if (a > p) p = a; } out[k] = p; }
  return out;
}

/** m:ss.s */
export const clock = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`;
