// Aspect ratio maths. Plain TypeScript, no DOM.
export const COMMON: [string, number][] = [['1:1', 1], ['5:4', 5 / 4], ['4:3', 4 / 3], ['3:2', 3 / 2], ['16:10', 1.6], ['16:9', 16 / 9], ['2:1', 2], ['21:9', 21 / 9], ['2.39:1', 2.39], ['9:16', 9 / 16], ['3:4', 3 / 4], ['2:3', 2 / 3], ['4:5', 4 / 5]];

export const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));

/** Simplest whole-number ratio of two whole numbers (1920, 1080 gives 16:9). */
export function simplify(w: number, h: number) {
  const g = gcd(Math.round(w), Math.round(h));
  return { w: Math.round(w) / g, h: Math.round(h) / g };
}

/** The listed common ratio closest to w/h, if within `tol` (default 1 %). */
export function nearestCommon(w: number, h: number, tol = 0.01) {
  const r = w / h;
  let best: [string, number] | null = null;
  for (const c of COMMON) if (!best || Math.abs(c[1] / r - 1) < Math.abs(best[1] / r - 1)) best = c;
  return best && Math.abs(best[1] / r - 1) <= tol ? best[0] : null;
}

export const heightFor = (width: number, ar: number) => width / ar;
export const widthFor = (height: number, ar: number) => height * ar;

/** Fit a picture of ratio `ar` inside a frame: its size and the bars left over (letterbox = bars top and bottom, pillarbox = bars at the sides). */
export function fit(frameW: number, frameH: number, ar: number) {
  const fr = frameW / frameH;
  let w: number, h: number;
  if (ar >= fr) { w = frameW; h = frameW / ar; } else { h = frameH; w = frameH * ar; }
  const barX = (frameW - w) / 2, barY = (frameH - h) / 2;
  const kind = barY > 1e-9 ? 'letterbox' : barX > 1e-9 ? 'pillarbox' : 'exact';
  return { w, h, barX, barY, kind };
}

/** Parse "16:9", "16/9", "2.39" or "2.39:1" into a ratio, or NaN. */
export function parseRatio(s: string) {
  const m = s.trim().match(/^(\d*\.?\d+)\s*[:/xX]\s*(\d*\.?\d+)$/);
  if (m) return Number(m[1]) / Number(m[2]);
  const n = Number(s.trim());
  return s.trim() && Number.isFinite(n) ? n : NaN;
}
