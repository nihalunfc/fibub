// Speed ramp maths: speed keyframes on the source clip's timeline (0.25x to 4x) joined by smooth ramps, freeze frames,
// the table that turns output time into source time (and back), and sound that follows by changing speed piece by piece.
// Plain TypeScript, no DOM; checked in tests/creator-b8.mjs.
import { stretchChans } from '../audio/stretch.ts';
import { resample } from '../audio/pcm.ts';

export type Key = { t: number; s: number };
export type Freeze = { t: number; hold: number; text: string };
export const MIN_SPEED = 0.25, MAX_SPEED = 4;
export const clampSpeed = (s: number) => Math.min(MAX_SPEED, Math.max(MIN_SPEED, Number.isFinite(s) ? s : 1));

const smooth = (x: number) => { const u = Math.max(0, Math.min(1, x)); return u * u * (3 - 2 * u); };

/**
 * Speed at source time t. Each keyframe is the speed reached at its time. Before the next keyframe the speed holds,
 * then ramps over the last `ramp` seconds with an S-curve (ease in and out), so the speed never jumps. Speeds are mixed
 * on a log scale, so going from 0.5x to 2x passes 1x halfway.
 */
export function speedAt(keys: Key[], t: number, ramp: number): number {
  if (!keys.length) return 1;
  if (t <= keys[0].t) return clampSpeed(keys[0].s);
  const last = keys[keys.length - 1];
  if (t >= last.t) return clampSpeed(last.s);
  let i = 0;
  while (i + 1 < keys.length && keys[i + 1].t <= t) i++;
  const a = keys[i], b = keys[i + 1], gap = b.t - a.t, r = Math.max(1e-3, Math.min(ramp, gap));
  const u = smooth((t - (b.t - r)) / r);
  return clampSpeed(Math.exp(Math.log(clampSpeed(a.s)) * (1 - u) + Math.log(clampSpeed(b.s)) * u));
}

export type Table = {
  /** Pairs of (output seconds, source seconds), output never going backwards. A freeze is two points with the same source time. */
  T: Float64Array; S: Float64Array;
  duration: number;
  /** Where each freeze starts in output time. */
  freezes: { at: number; hold: number; text: string }[];
};

/** Integrate 1/speed over the clip to find how long it lasts at the new speeds. */
export function buildTable(keys: Key[], freezes: Freeze[], dur: number, ramp: number, step = 1 / 240): Table {
  const T: number[] = [0], S: number[] = [0];
  const fz = freezes.filter((f) => f.hold > 0 && f.t >= 0 && f.t <= dur).sort((a, b) => a.t - b.t);
  const placed: Table['freezes'] = [];
  let tau = 0, out = 0, fi = 0;
  const freezeAt = (ft: number) => { placed.push({ at: out, hold: fz[fi].hold, text: fz[fi].text }); out += fz[fi].hold; T.push(out); S.push(ft); fi++; };
  while (fi < fz.length && fz[fi].t <= 1e-9) freezeAt(0);
  while (tau < dur - 1e-9) {
    let next = Math.min(dur, tau + step);
    while (fi < fz.length && fz[fi].t <= next + 1e-9 && fz[fi].t > tau + 1e-9) {
      const ft = fz[fi].t;
      out += (ft - tau) / speedAt(keys, (tau + ft) / 2, ramp); tau = ft; T.push(out); S.push(tau);
      freezeAt(ft);
    }
    next = Math.min(dur, tau + step);
    if (next - tau < 1e-9) { if (tau >= dur - 1e-9) break; tau = next; continue; }
    out += (next - tau) / speedAt(keys, (tau + next) / 2, ramp); tau = next; T.push(out); S.push(tau);
  }
  return { T: Float64Array.from(T), S: Float64Array.from(S), duration: out, freezes: placed };
}

/** Source time to show at output time t. */
export function srcAt(tb: Table, t: number): number {
  const { T, S } = tb;
  if (t <= 0) return S[0];
  if (t >= T[T.length - 1]) return S[S.length - 1];
  let lo = 0, hi = T.length - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (T[m] <= t) lo = m; else hi = m; }
  const d = T[hi] - T[lo];
  return d <= 1e-12 ? S[hi] : S[lo] + ((S[hi] - S[lo]) * (t - T[lo])) / d;
}

/** Output time at which source time `tau` is first reached (after any freeze at that time when `after`). */
export function outAt(tb: Table, tau: number, after = false): number {
  const { T, S } = tb;
  if (tau <= S[0]) return after ? T[T.findIndex((_, i) => S[i] > S[0] + 1e-12) - 1] ?? 0 : 0;
  let lo = 0, hi = S.length - 1;
  if (tau >= S[hi]) return T[hi];
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (S[m] < tau || (after && S[m] <= tau)) lo = m; else hi = m; }
  const d = S[hi] - S[lo];
  return d <= 1e-12 ? T[hi] : T[lo] + ((T[hi] - T[lo]) * (tau - S[lo])) / d;
}

/** The freeze showing at output time t, or null. */
export const freezeShowing = (tb: Table, t: number) => tb.freezes.find((f) => t >= f.at && t < f.at + f.hold) ?? null;

export const PRESETS: Record<string, { label: string; hint: string }> = {
  slowmid: { label: 'Slow-mo in the middle', hint: 'Normal speed, slows to 0.3x through the middle third, then back to normal.' },
  fastintro: { label: 'Fast intro', hint: 'The first seconds fly by at 3x and then ease down to normal speed.' },
  beat: { label: 'Hit the beat', hint: 'Fast between beats, a short slow-motion moment right on every beat. Give the tempo and when the first beat is.' },
  flash: { label: 'Speed up the end', hint: 'Normal speed, then 3x for the last part.' },
};

/** Keyframes for a preset on a clip of `dur` seconds. `bpm` and `first` (first beat, seconds) are for 'beat'. */
export function presetKeys(name: string, dur: number, bpm = 120, first = 0): Key[] {
  switch (name) {
    case 'slowmid': return [{ t: 0, s: 1 }, { t: dur * 0.33, s: 1 }, { t: dur * 0.42, s: 0.3 }, { t: dur * 0.62, s: 0.3 }, { t: dur * 0.72, s: 1 }];
    case 'fastintro': { const n = Math.min(dur * 0.35, 2); return [{ t: 0, s: 3 }, { t: n, s: 3 }, { t: n + Math.min(1, dur * 0.2), s: 1 }]; }
    case 'flash': return [{ t: 0, s: 1 }, { t: dur * 0.65, s: 1 }, { t: dur * 0.75, s: 3 }];
    case 'beat': {
      const P = 60 / Math.max(30, Math.min(300, bpm)), keys: Key[] = [];
      for (let b = first; b < dur + P; b += P) {
        keys.push({ t: Math.max(0, b - P * 0.3), s: 3 }, { t: b, s: 0.4 }, { t: b + P * 0.18, s: 0.4 });
      }
      return keys.filter((k) => k.t <= dur).sort((a, c) => a.t - c.t).reduce<Key[]>((o, k) => (o.length && k.t - o[o.length - 1].t < 0.02 ? o : o.concat(k)), []);
    }
    default: return [{ t: 0, s: 1 }];
  }
}

/**
 * The clip's sound at the new speeds. The source is cut into 0.25 s pieces (also at freezes); each piece is stretched
 * (or, in 'tape' mode, resampled like a record) to exactly the time the picture shows it, and neighbours are crossfaded
 * over a short shared edge (20 ms of the source each side). Freezes are silent, with a 5 ms fade at each edge.
 */
export function rampAudio(chans: Float32Array[], rate: number, tb: Table, mode: 'keep-pitch' | 'tape', piece = 0.25): Float32Array[] {
  const total = Math.round(tb.duration * rate), out = chans.map(() => new Float32Array(total));
  const dur = chans[0].length / rate, edge = 0.02;
  const cuts = new Set<number>([0, dur]);
  for (let t = piece; t < dur - 1e-6; t += piece) cuts.add(+t.toFixed(6));
  for (const f of tb.freezes) { const s = srcAt(tb, f.at); if (s > 0 && s < dur) cuts.add(+s.toFixed(6)); }
  const pts = [...cuts].sort((a, b) => a - b);
  type P = { a: number; b: number; oa: number; ob: number; f: number };
  const ps: P[] = [];
  for (let k = 0; k + 1 < pts.length; k++) {
    const a = pts[k], b = pts[k + 1], oa = outAt(tb, a, true), ob = outAt(tb, b, false);
    if (ob - oa > 1e-4 && b - a > 1e-4) ps.push({ a, b, oa, ob, f: (ob - oa) / (b - a) });
  }
  const fade5 = Math.round(0.005 * rate);
  // Half width of the crossfade at the join before each piece; 0 means a gap (freeze), where edges fade out quickly.
  const hJoin = ps.map((p, k) => (k === 0 ? 0 : Math.abs(ps[k - 1].ob - p.oa) > 1e-4 ? -1 : Math.round(edge * Math.min(ps[k - 1].f, p.f) * rate)));
  ps.forEach((p, k) => {
    const ea = Math.max(0, p.a - edge), eb = Math.min(dur, p.b + edge);
    const part = chans.map((c) => c.subarray(Math.round(ea * rate), Math.round(eb * rate)).slice());
    const res = Math.abs(p.f - 1) < 1e-3 ? part : mode === 'tape' ? part.map((c) => resample(c, rate / p.f, rate)) : stretchChans(part, rate, p.f);
    const lead = Math.round((p.a - ea) * p.f * rate), oaS = Math.round(p.oa * rate), obS = Math.round(p.ob * rate), at = oaS - lead;
    const hin = k === 0 ? 0 : hJoin[k], hout = k + 1 < ps.length ? hJoin[k + 1] : 0;
    for (let c = 0; c < out.length; c++) {
      const src = res[c];
      for (let i = 0; i < src.length; i++) {
        const j = at + i; if (j < 0 || j >= total) continue;
        let w = 1;
        if (hin > 0) w *= Math.max(0, Math.min(1, (j - (oaS - hin)) / (2 * hin)));
        else if (j < oaS) continue;
        else if (hin < 0 || k === 0) w *= k === 0 ? 1 : Math.min(1, (j - oaS) / fade5);
        if (hout > 0) w *= 1 - Math.max(0, Math.min(1, (j - (obS - hout)) / (2 * hout)));
        else if (j >= obS) continue;
        else if (hout < 0) w *= Math.min(1, (obS - j) / fade5);
        out[c][j] += src[i] * w;
      }
    }
  });
  return out;
}
