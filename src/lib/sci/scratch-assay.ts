// Scratch (wound healing) assay: find the cell-free gap from the local texture of a phase-contrast image, let the user
// correct it by hand, measure its area and mean width, and turn a time series into % closure and a migration rate. No DOM.
import { label } from './fluorescence.ts';
import { maskPolygon, type Pt } from './colocalisation.ts';
export type { Pt };

/** Standard deviation of the grey values in a (2r+1) x (2r+1) window around each pixel (window cut at the image edge; population SD). */
export function localStd(g: ArrayLike<number>, w: number, h: number, r: number): Float32Array {
  const S = new Float64Array((w + 1) * (h + 1)), Q = new Float64Array((w + 1) * (h + 1));
  for (let y = 0; y < h; y++) { let rs = 0, rq = 0; for (let x = 0; x < w; x++) { const v = g[y * w + x]; rs += v; rq += v * v; S[(y + 1) * (w + 1) + x + 1] = S[y * (w + 1) + x + 1] + rs; Q[(y + 1) * (w + 1) + x + 1] = Q[y * (w + 1) + x + 1] + rq; } }
  const o = new Float32Array(w * h), rr = Math.max(0, Math.round(r));
  for (let y = 0; y < h; y++) {
    const y0 = Math.max(0, y - rr), y1 = Math.min(h, y + rr + 1);
    for (let x = 0; x < w; x++) {
      const x0 = Math.max(0, x - rr), x1 = Math.min(w, x + rr + 1), n = (x1 - x0) * (y1 - y0);
      const s = S[y1 * (w + 1) + x1] - S[y0 * (w + 1) + x1] - S[y1 * (w + 1) + x0] + S[y0 * (w + 1) + x0];
      const q = Q[y1 * (w + 1) + x1] - Q[y0 * (w + 1) + x1] - Q[y1 * (w + 1) + x0] + Q[y0 * (w + 1) + x0];
      o[y * w + x] = Math.sqrt(Math.max(0, q / n - (s / n) ** 2));
    }
  }
  return o;
}

/** Otsu threshold of the texture values (the level between a smooth gap and a textured cell sheet). */
export function autoThreshold(std: ArrayLike<number>): number {
  let mx = 0; for (let i = 0; i < std.length; i++) if (std[i] > mx) mx = std[i];
  if (!(mx > 0)) return 0;
  const hist = new Float64Array(256), sc = 255 / mx; let n = 0, sum = 0;
  for (let i = 0; i < std.length; i++) { const b = Math.min(255, Math.round(std[i] * sc)); hist[b]++; n++; sum += b; }
  let w0 = 0, s0 = 0, best = -1, t = 0;
  for (let i = 0; i < 255; i++) {
    w0 += hist[i]; s0 += i * hist[i]; const w1 = n - w0; if (w0 === 0 || w1 === 0) continue;
    const m0 = s0 / w0, m1 = (sum - s0) / w1, b = w0 * w1 * (m0 - m1) ** 2; if (b > best * (1 + 1e-12)) { best = b; t = i; }
  }
  return (t + 0.5) / sc;
}

/** Removes connected pieces of `v` (8-connected) smaller than `min` pixels. */
function dropSmall(v: Uint8Array, w: number, h: number, min: number): Uint8Array {
  const { labels, n } = label(v, w, h), cnt = new Int32Array(n + 1); for (let i = 0; i < labels.length; i++) cnt[labels[i]]++;
  const o = new Uint8Array(v.length); for (let i = 0; i < v.length; i++) if (v[i] && cnt[labels[i]] >= min) o[i] = 1; return o;
}

/**
 * The gap: pixels whose local SD is below the threshold, after small bits of cell inside the gap and small smooth
 * patches among the cells (both under `minSize` pixels) are cleaned up. `largestOnly` keeps just the biggest gap.
 */
export function detectGap(std: ArrayLike<number>, w: number, h: number, thr: number, minSize: number, largestOnly = false): Uint8Array {
  let gap = new Uint8Array(w * h); for (let i = 0; i < gap.length; i++) gap[i] = std[i] < thr ? 1 : 0;
  const cells = dropSmall(gap.map((v) => 1 - v) as Uint8Array, w, h, minSize);
  for (let i = 0; i < gap.length; i++) gap[i] = cells[i] ? 0 : 1;
  gap = dropSmall(gap, w, h, minSize);
  if (largestOnly) {
    const { labels, n } = label(gap, w, h), cnt = new Int32Array(n + 1); for (let i = 0; i < labels.length; i++) cnt[labels[i]]++;
    let b = 1; for (let k = 1; k <= n; k++) if (cnt[k] > cnt[b]) b = k;
    for (let i = 0; i < gap.length; i++) if (labels[i] !== b) gap[i] = 0;
  }
  return gap;
}

export type Edit = { mode: 'add' | 'remove'; pts: Pt[] };
/** Applies the user's polygons in order: add them to the gap or take them out of it. */
export function applyEdits(gap: Uint8Array, w: number, h: number, edits: Edit[]): Uint8Array {
  const o = gap.slice();
  for (const e of edits) { const m = maskPolygon(w, h, e.pts); for (let i = 0; i < o.length; i++) if (m[i]) o[i] = e.mode === 'add' ? 1 : 0; }
  return o;
}

export type GapStats = { pixels: number; area: number; percentOfImage: number; meanWidth: number; length: number };
/** Area and mean width. The scratch runs along `along` (y: top to bottom, x: left to right); width = gap area / scratch length. `px` is the size of one pixel in distance units. */
export function measureGap(gap: Uint8Array, w: number, h: number, px: number, along: 'x' | 'y' = 'y'): GapStats {
  let n = 0; for (let i = 0; i < gap.length; i++) n += gap[i];
  const length = (along === 'y' ? h : w) * px;
  return { pixels: n, area: n * px * px, percentOfImage: (100 * n) / (w * h), meanWidth: length > 0 ? (n * px * px) / length : NaN, length };
}

/** Closure (%) of each image relative to the first: (A0 - At) / A0 x 100. */
export function closure(areas: number[]): number[] { const a0 = areas[0]; return areas.map((a) => (a0 > 0 ? ((a0 - a) / a0) * 100 : NaN)); }

/** Least-squares line y = a + b t with r squared. */
export function linFit(t: number[], y: number[]): { slope: number; intercept: number; r2: number; n: number } | null {
  const p = t.map((v, i) => [v, y[i]]).filter(([a, b]) => isFinite(a) && isFinite(b)), n = p.length; if (n < 2) return null;
  const mt = p.reduce((s, q) => s + q[0], 0) / n, my = p.reduce((s, q) => s + q[1], 0) / n;
  let stt = 0, sty = 0, syy = 0; for (const [a, b] of p) { stt += (a - mt) ** 2; sty += (a - mt) * (b - my); syy += (b - my) ** 2; }
  if (!(stt > 0)) return null;
  const slope = sty / stt; return { slope, intercept: my - slope * mt, r2: syy > 0 ? (sty * sty) / (stt * syy) : 1, n };
}
/** Migration rate: how fast the mean width shrinks per unit time (positive when the wound closes). */
export function migrationRate(times: number[], widths: number[]) { const f = linFit(times, widths); return f ? { rate: -f.slope, r2: f.r2, n: f.n, intercept: f.intercept } : null; }

/** A made-up scratch series: textured "cells" (grey 20 to 220) with a smooth, slightly wavy gap that narrows. Returns grey images and the true gap width in pixels for each. */
export function exampleScratch(w = 220, h = 160, widths = [100, 78, 56, 34, 14]) {
  let s = 31; const rnd = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
  const imgs = widths.map((gw) => {
    const g = new Float32Array(w * h);
    for (let y = 0; y < h; y++) {
      const c = w / 2 + 6 * Math.sin(y / 17), x0 = c - gw / 2, x1 = c + gw / 2;
      for (let x = 0; x < w; x++) g[y * w + x] = x >= x0 && x < x1 ? 125 + Math.floor(rnd() * 4) : 20 + Math.floor(rnd() * 200);
    }
    return g;
  });
  return { w, h, imgs, widths };
}
