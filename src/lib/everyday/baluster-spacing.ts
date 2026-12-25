// Baluster count and exact spacing for a railing run. Plain arithmetic, no DOM.
// All lengths are in the same unit (the page converts inches or millimetres first).
export interface BalusterPlan { count: number; gap: number; centres: number; firstCentre: number; positions: number[]; passes: boolean; }

/** Fewest balusters so every clear gap is strictly smaller than maxGap (a sphere of maxGap must not pass). */
export function balusterCount(rail: number, width: number, maxGap: number): number {
  if (!(rail > 0) || !(width > 0) || !(maxGap > 0)) return NaN;
  if (rail < maxGap) return 0;
  return Math.floor((rail - maxGap) / (width + maxGap)) + 1;
}

/** n balusters of the given width in a clear run: n*w + (n+1)*gap = rail. */
export function balusterPlan(rail: number, width: number, maxGap: number, extra = 0): BalusterPlan | null {
  const base = balusterCount(rail, width, maxGap);
  if (!Number.isFinite(base)) return null;
  const count = base + Math.max(0, Math.floor(extra));
  const gap = (rail - count * width) / (count + 1);
  if (gap < 0) return null;
  const positions = Array.from({ length: count }, (_, i) => gap * (i + 1) + width * i + width / 2);
  return { count, gap, centres: gap + width, firstCentre: gap + width / 2, positions, passes: gap < maxGap };
}

/** Nearest 1/16 inch as text, e.g. 3.8125 -> 3 13/16. */
export function inchesText(x: number, denom = 16): string {
  if (!Number.isFinite(x)) return '';
  const neg = x < 0; let t = Math.round(Math.abs(x) * denom), w = Math.floor(t / denom), n = t % denom, d = denom;
  while (n && n % 2 === 0) { n /= 2; d /= 2; }
  return (neg ? '-' : '') + (n ? (w ? `${w} ${n}/${d}` : `${n}/${d}`) : `${w}`);
}

/** "72", "72.5", "72 1/2" or "1/2" -> number; NaN when it cannot be read. */
export function parseLength(s: string): number {
  const t = s.trim().replace(/\s+/g, ' ');
  if (!t) return NaN;
  let m = /^(\d+(?:\.\d+)?)$/.exec(t); if (m) return Number(m[1]);
  m = /^(?:(\d+) )?(\d+)\/(\d+)$/.exec(t); if (m && Number(m[3]) > 0) return Number(m[1] || 0) + Number(m[2]) / Number(m[3]);
  return NaN;
}
