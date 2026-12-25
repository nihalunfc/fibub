// Maths for "Auto reframe" (#T2304): choose who to follow in a frame, turn per-sample positions into a smooth camera
// path (smoothPath in src/lib/ai/mask.ts), let the person pin keyframes, and work out the crop window. No DOM.
import { smoothPath, clampWindow } from '../ai/mask.ts';

export type Key = { t: number; c: number };
export type FaceBox = { x: number; y: number; w: number; h: number };

/** Who to follow: the biggest face; else the body point set seen best (nose and shoulders); else nobody. Positions 0 to 1. */
export function pickSubject(faces: FaceBox[], bodies: { x: number; y: number; v: number }[][], W: number, H: number): { x: number; y: number } | null {
  if (faces.length) {
    const f = faces.reduce((a, b) => (b.w * b.h > a.w * a.h ? b : a));
    return { x: (f.x + f.w / 2) / W, y: (f.y + f.h / 2) / H };
  }
  let best: { x: number; y: number } | null = null, bv = 0.4;
  for (const b of bodies) {
    // 0 nose, 11 and 12 shoulders, 23 and 24 hips
    const ids = [0, 11, 12, 23, 24].filter((i) => b[i] && b[i].v > 0.3);
    if (!ids.length) continue;
    const v = ids.reduce((s, i) => s + b[i].v, 0) / ids.length;
    if (v > bv) { bv = v; best = { x: ids.reduce((s, i) => s + b[i].x, 0) / ids.length, y: ids.reduce((s, i) => s + b[i].y, 0) / ids.length }; }
  }
  return best;
}

/** Smooth camera path from the positions seen at each sample (null = not seen). `smooth` 0 (follows closely) to 1 (slow, film-like). */
export function autoPath(points: (number | null)[], smooth = 0.5): number[] {
  const stiff = 0.3 - 0.27 * Math.min(1, Math.max(0, smooth));
  return smoothPath(points, stiff, 0.02 + 0.03 * smooth);
}

export function pathAt(path: number[], step: number, t: number): number {
  if (!path.length) return 0.5;
  const f = Math.min(path.length - 1, Math.max(0, t / step)), i = Math.floor(f), j = Math.min(path.length - 1, i + 1);
  return path[i] + (path[j] - path[i]) * (f - i);
}

const smooth01 = (x: number) => x * x * (3 - 2 * x);

/** The final path: keyframes pin the position; between them the crop glides; before the first and after the last it eases to/from the auto path. */
export function finalPath(path: number[], step: number, duration: number, keys: Key[]): (t: number) => number {
  const auto = (t: number) => pathAt(path, step, t);
  if (!keys.length) return auto;
  const ks = keys.slice().sort((a, b) => a.t - b.t);
  if (ks[0].t > 0.001) ks.unshift({ t: 0, c: auto(0) });
  if (ks[ks.length - 1].t < duration - 0.001) ks.push({ t: duration, c: auto(duration) });
  return (t) => {
    if (t <= ks[0].t) return ks[0].c;
    for (let i = 1; i < ks.length; i++) if (t <= ks[i].t) { const a = ks[i - 1], b = ks[i], k = b.t > a.t ? (t - a.t) / (b.t - a.t) : 1; return a.c + (b.c - a.c) * smooth01(k); }
    return ks[ks.length - 1].c;
  };
}

/** The crop window in source pixels for a target shape. `c` is the centre (0 to 1) along the axis that can move. */
export function cropWindow(sw: number, sh: number, ratio: number, c: number) {
  if (sw / sh > ratio) { const w = sh * ratio, x = clampWindow(c, w / sw) * sw; return { x, y: 0, w, h: sh, axis: 'x' as const }; }
  const h = sw / ratio, y = clampWindow(c, h / sh) * sh;
  return { x: 0, y, w: sw, h, axis: 'y' as const };
}
