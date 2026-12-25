// Beat-cut maths for Beat sync (#T2321): choose cut times from beat times (every 1, 2 or 4 beats), edit beats by hand,
// hand the pieces to clips and photos in turn, and work out which part of each clip plays. Pure functions, checked in
// tests/creator-b9.mjs. Beat detection itself is src/lib/sci/tempo.ts (the tempo detector's maths).

/** Add a beat at time t (kept sorted; ignored if one is already within `gap` seconds). */
export function addBeat(beats: number[], t: number, gap = 0.08): number[] {
  if (beats.some((b) => Math.abs(b - t) < gap)) return beats;
  return [...beats, t].sort((a, b) => a - b);
}
/** Remove the beat nearest t if it is within `tol` seconds. */
export function removeBeat(beats: number[], t: number, tol: number): number[] {
  let k = -1, best = tol;
  beats.forEach((b, i) => { const d = Math.abs(b - t); if (d <= best) { best = d; k = i; } });
  return k < 0 ? beats : beats.filter((_, i) => i !== k);
}
/** Click on the waveform: remove a beat if one is near, otherwise add one. */
export const toggleBeat = (beats: number[], t: number, tol: number) => { const r = removeBeat(beats, t, tol); return r.length !== beats.length ? r : addBeat(beats, t); };

/** Cut points inside [from, from+length], as seconds from `from`: always 0, then every `every`-th beat (counting from the first beat in the window; `shift` moves which beat counts), ending at length. */
export function cutTimes(beats: number[], every: number, from: number, length: number, shift = 0): number[] {
  const inside = beats.filter((b) => b > from + 0.05 && b < from + length - 0.25).map((b) => b - from);
  const cuts = [0];
  inside.forEach((b, i) => { if ((i + shift) % every === 0 && b - cuts[cuts.length - 1] > 0.2) cuts.push(b); });
  cuts.push(length);
  return cuts;
}

export type Seg = { start: number; end: number; src: number; inPoint: number };
/**
 * Give each piece between cuts to a source in turn. `lens[s]` = length of source s in seconds (photos: Infinity).
 * A video that comes round again carries on from where it stopped (wrapping), so repeats do not look the same.
 * `order`: 'in' = the order added; 'shuffle' = a fixed shuffle from `seed`.
 */
export function assign(cuts: number[], lens: number[], order: 'in' | 'shuffle' = 'in', seed = 1): Seg[] {
  const n = lens.length, segs: Seg[] = [];
  if (!n) return segs;
  const used = lens.map(() => 0);
  const idx = Array.from({ length: n }, (_, i) => i);
  let s = seed >>> 0 || 1;
  const rnd = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
  for (let i = 0; i < cuts.length - 1; i++) {
    if (i % n === 0 && order === 'shuffle' && i > 0) for (let k = n - 1; k > 0; k--) { const j = Math.floor(rnd() * (k + 1)); [idx[k], idx[j]] = [idx[j], idx[k]]; }
    const src = idx[i % n], len = cuts[i + 1] - cuts[i], L = lens[src];
    let inPoint = 0;
    if (Number.isFinite(L)) { const room = Math.max(0, L - len - 0.05); inPoint = room > 0 ? used[src] % (room + 0.0001) : 0; used[src] = inPoint + len; }
    segs.push({ start: cuts[i], end: cuts[i + 1], src, inPoint });
  }
  return segs;
}

/** The piece showing at time t (or the last one). */
export function segAt(segs: Seg[], t: number): Seg | null {
  if (!segs.length) return null;
  let lo = 0, hi = segs.length - 1;
  while (lo < hi) { const m = (lo + hi + 1) >> 1; if (segs[m].start <= t) lo = m; else hi = m - 1; }
  return segs[lo];
}
/** Source time to show at output time t: inside its piece, never past the end of the source. */
export const sourceAt = (seg: Seg, t: number, srcLen: number) => Math.min(Math.max(0, srcLen - 0.05), seg.inPoint + (t - seg.start));

/** Zoom pulse right after a cut: 1 + amount at the cut, easing back to 1 over `decay` seconds. */
export const pulse = (sinceCut: number, amount = 0.07, decay = 0.28) => 1 + amount * Math.max(0, 1 - sinceCut / decay) ** 2;

/** Peaks (min, max) per column for drawing a waveform of x between sample a and b. */
export function peaks(x: Float32Array, a: number, b: number, cols: number): { lo: Float32Array; hi: Float32Array } {
  const lo = new Float32Array(cols), hi = new Float32Array(cols), span = Math.max(1, b - a);
  for (let c = 0; c < cols; c++) {
    const s = Math.floor(a + (c * span) / cols), e = Math.max(s + 1, Math.floor(a + ((c + 1) * span) / cols));
    let mn = 0, mx = 0;
    for (let i = s; i < e && i < x.length; i++) { const v = x[i]; if (v < mn) mn = v; if (v > mx) mx = v; }
    lo[c] = mn; hi[c] = mx;
  }
  return { lo, hi };
}
