// Face tracking for "Blur faces video" (#T2319). Pure maths, no DOM: the page finds faces in sampled frames; this joins
// the boxes of one person into a track, holds a box for a moment when the face is missed, and gives a padded box at any time.
export type Box = { x: number; y: number; w: number; h: number };
export type Sample = { t: number; boxes: Box[] };
export type Track = { id: number; points: { t: number; box: Box; seen: boolean }[]; seen: number };

const area = (b: Box) => b.w * b.h;
export function iou(a: Box, b: Box): number {
  const x0 = Math.max(a.x, b.x), y0 = Math.max(a.y, b.y), x1 = Math.min(a.x + a.w, b.x + b.w), y1 = Math.min(a.y + a.h, b.y + b.h);
  const i = Math.max(0, x1 - x0) * Math.max(0, y1 - y0);
  return i <= 0 ? 0 : i / (area(a) + area(b) - i);
}
/** Closeness of two boxes: overlap, or (for fast movement) the centre distance in face widths. */
export function match(a: Box, b: Box): number {
  const o = iou(a, b);
  if (o > 0.1) return o;
  const dx = a.x + a.w / 2 - (b.x + b.w / 2), dy = a.y + a.h / 2 - (b.y + b.h / 2), d = Math.hypot(dx, dy) / Math.max(a.w, b.w, 1);
  return d < 1.2 ? 0.1 * (1 - d / 1.2) : 0;
}

/**
 * Join the boxes of each sampled frame into tracks. A track that is not matched is kept alive for `hold` seconds
 * (its last box is repeated, marked seen = false); after that a new face starts a new track.
 */
export function trackFaces(samples: Sample[], hold = 0.6): Track[] {
  const tracks: Track[] = [], alive: { tr: Track; last: Box; lastT: number }[] = [];
  let id = 1;
  for (const s of samples) {
    const free = new Set(s.boxes.map((_, i) => i)), cand: { a: number; b: number; m: number }[] = [];
    alive.forEach((a, ai) => s.boxes.forEach((b, bi) => { const m = match(a.last, b); if (m > 0) cand.push({ a: ai, b: bi, m }); }));
    cand.sort((p, q) => q.m - p.m);
    const usedA = new Set<number>();
    for (const c of cand) {
      if (usedA.has(c.a) || !free.has(c.b)) continue;
      usedA.add(c.a); free.delete(c.b);
      const a = alive[c.a], box = s.boxes[c.b];
      a.tr.points.push({ t: s.t, box, seen: true }); a.tr.seen++; a.last = box; a.lastT = s.t;
    }
    for (const bi of free) {
      const tr: Track = { id: id++, points: [{ t: s.t, box: s.boxes[bi], seen: true }], seen: 1 };
      tracks.push(tr); alive.push({ tr, last: s.boxes[bi], lastT: s.t });
    }
    for (let i = alive.length - 1; i >= 0; i--) {
      const a = alive[i];
      if (usedA.has(i) || a.lastT === s.t) continue;
      if (s.t - a.lastT > hold) alive.splice(i, 1);
    }
  }
  // Drop one-off detections (a single sample): usually a false find. Renumber.
  const keep = tracks.filter((t) => t.seen >= Math.min(2, samples.length));
  keep.forEach((t, i) => (t.id = i + 1));
  return keep;
}

/** The track's box at time t: moves smoothly between sightings, holds the last box for `hold` seconds, then is gone (null). */
export function boxAt(tr: Track, t: number, hold = 0.6): Box | null {
  const p = tr.points;
  if (!p.length || t < p[0].t - hold) return null;
  if (t <= p[0].t) return p[0].box;
  for (let i = 1; i < p.length; i++) {
    if (t <= p[i].t) {
      const a = p[i - 1], b = p[i], gap = b.t - a.t;
      if (gap > hold * 2 + 0.5) return t - a.t <= hold ? a.box : t >= b.t - hold ? b.box : null;
      const k = gap > 0 ? (t - a.t) / gap : 1;
      return { x: a.box.x + (b.box.x - a.box.x) * k, y: a.box.y + (b.box.y - a.box.y) * k, w: a.box.w + (b.box.w - a.box.w) * k, h: a.box.h + (b.box.h - a.box.h) * k };
    }
  }
  const last = p[p.length - 1];
  return t - last.t <= hold ? last.box : null;
}

/** Grow a box by `pad` (0.3 = 30% of its size each way) and keep it inside the picture. */
export function padBox(b: Box, pad: number, W: number, H: number): Box {
  const px = b.w * pad, py = b.h * pad, x = Math.max(0, b.x - px), y = Math.max(0, b.y - py);
  return { x, y, w: Math.min(W, b.x + b.w + px) - x, h: Math.min(H, b.y + b.h + py) - y };
}

/** Number of tracks seen in a sample time, for the plain-English summary. */
export const countAt = (tracks: Track[], t: number, hold = 0.6) => tracks.filter((tr) => boxAt(tr, t, hold)).length;
