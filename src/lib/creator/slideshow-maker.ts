// Timing and motion maths for the Slideshow maker (#T2320): photo start times with overlapping transitions, which photos
// show at time t, Ken Burns zoom and pan, and "fit to the music" durations. Pure functions, checked in tests/creator-b9.mjs.

export type Slide = { start: number; len: number };
/** Each photo i lasts durs[i]; the next one starts `td` seconds before it ends (the transition overlaps). */
export function slideLayout(durs: number[], td: number) {
  let t = 0;
  const rows: Slide[] = durs.map((d, i) => { const r = { start: t, len: d }; t += d - (i < durs.length - 1 ? Math.min(td, d / 2) : 0); return r; });
  const total = rows.length ? rows[rows.length - 1].start + rows[rows.length - 1].len : 0;
  return { rows, total };
}

export type Show = { i: number; local: number; len: number; /** 0..1 how far a transition has gone, for the incoming photo; 1 when settled */ p: number; incoming: boolean };
/** The photos on screen at time t: one, or two while a transition runs (the outgoing one first). */
export function slidesAt(durs: number[], td: number, t: number): Show[] {
  const { rows, total } = slideLayout(durs, td), tt = Math.min(Math.max(0, t), Math.max(0, total - 1e-6)), out: Show[] = [];
  rows.forEach((r, i) => {
    if (tt < r.start || tt >= r.start + r.len) return;
    const local = tt - r.start, tdi = Math.min(td, r.len / 2);
    const incoming = i > 0 && local < tdi;
    out.push({ i, local, len: r.len, p: incoming ? local / Math.max(1e-6, tdi) : 1, incoming });
  });
  return out.sort((a, b) => a.i - b.i);
}

/** Even durations so that the show (with its overlaps) is exactly `target` seconds: n photos, transition td. */
export function fitDurations(n: number, td: number, target: number): number[] {
  if (n <= 0) return [];
  const d = Math.max(0.5, (target + (n - 1) * td) / n);
  return Array.from({ length: n }, () => d);
}

/** Ken Burns for photo i at fraction u (0..1) of its time: zoom 1 → 1.18, drifting a different way for each photo. px, py in -1..1. */
export function kenBurns(i: number, u: number, on = true) {
  if (!on) return { zoom: 1, px: 0, py: 0 };
  const e = u * u * (3 - 2 * u), dirs: [number, number][] = [[-1, -0.4], [1, 0.4], [-0.4, 1], [0.4, -1]], [dx, dy] = dirs[i % 4], inward = i % 2 === 0;
  const k = inward ? e : 1 - e;
  return { zoom: 1 + 0.18 * k, px: dx * (inward ? e : 1 - e) * 0.9, py: dy * (inward ? e : 1 - e) * 0.9 };
}

export const TRANSITIONS: Record<string, string> = { none: 'None (hard cut)', fade: 'Cross-fade', slide: 'Slide', zoom: 'Zoom in' };

/** How to draw the incoming photo for a transition at progress p (0..1): alpha, x offset (fraction of width) and extra zoom. */
export function transitionPose(kind: string, p: number) {
  const e = 1 - Math.pow(1 - Math.min(1, Math.max(0, p)), 3);
  switch (kind) {
    case 'fade': return { alpha: e, dx: 0, zoom: 1 };
    case 'slide': return { alpha: 1, dx: 1 - e, zoom: 1 };
    case 'zoom': return { alpha: e, dx: 0, zoom: 1.25 - 0.25 * e };
    default: return { alpha: 1, dx: 0, zoom: 1 };
  }
}
