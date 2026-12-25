// Placement maths for overlays on the creator video tools (watermarks, picture-in-picture, progress bars, before/after).
// Pure functions, checked in tests/creator-video.mjs.

/** Top-left of a w×h box in a W×H frame at a corner with a margin. 'move' hops corners every `every` seconds. */
export function watermarkBox(pos: string, t: number, W: number, H: number, w: number, h: number, m: number, every = 6) {
  const order = ['br', 'tl', 'tr', 'bl'];
  const p = pos === 'move' ? order[Math.floor(Math.max(0, t) / every) % 4] : pos;
  const x = p === 'tl' || p === 'bl' ? m : p === 'c' ? (W - w) / 2 : W - w - m;
  const y = p === 'tl' || p === 'tr' ? m : p === 'c' ? (H - h) / 2 : H - h - m;
  return { x, y, corner: p };
}

/** How much of a video has played, 0..1, for a progress bar (clamped). */
export const progressAt = (t: number, dur: number) => (dur > 0 ? Math.max(0, Math.min(1, t / dur)) : 0);

/** Seconds left as m:ss (rounded up, so it reaches 0:00 only at the very end). */
export function countdown(t: number, dur: number) {
  const left = Math.max(0, Math.ceil(dur - t - 1e-9));
  return `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
}

/** Before/after wipe position 0..1 at time t for a video of length dur: still, sweep across, hold, sweep back, hold. */
export function wipeAt(t: number, dur: number, style: 'wipe' | 'wipeback' = 'wipeback') {
  const u = Math.max(0, Math.min(1, t / dur));
  const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  if (style === 'wipe') return u < 0.15 ? 0 : u > 0.75 ? 1 : ease((u - 0.15) / 0.6);
  // 0..0.1 before, 0.1..0.4 sweep to after, 0.4..0.6 after, 0.6..0.9 sweep back to half, then hold half.
  if (u < 0.1) return 0;
  if (u < 0.4) return ease((u - 0.1) / 0.3);
  if (u < 0.6) return 1;
  if (u < 0.9) return 1 - 0.5 * ease((u - 0.6) / 0.3);
  return 0.5;
}

/** Layout boxes for two videos in a W×H frame. */
export function splitBoxes(layout: string, W: number, H: number, gap = 0) {
  const g = gap / 2;
  if (layout === 'lr') return [{ x: 0, y: 0, w: W / 2 - g, h: H }, { x: W / 2 + g, y: 0, w: W / 2 - g, h: H }];
  return [{ x: 0, y: 0, w: W, h: H / 2 - g }, { x: 0, y: H / 2 + g, w: W, h: H / 2 - g }];
}

/** Box for the small video of a picture-in-picture: corner, size as a share of the frame width, margin. */
export function pipBox(corner: string, W: number, H: number, size: number, aspect: number, m: number, round: boolean) {
  const w = W * size, h = round ? w : w / aspect;
  const x = corner.endsWith('l') ? m : W - w - m, y = corner.startsWith('t') ? m : H - h - m;
  return { x, y, w, h };
}
