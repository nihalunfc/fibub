// Screenshot stitcher: find where phone screenshots overlap by matching rows, then plan the join.
// Pure maths, no DOM. A "signature" is one row boiled down to a few brightness samples (see rowSignatures).

export const SIG = 48;

/** Boil each row of RGBA pixels down to SIG brightness samples (0..255), so rows can be compared fast. */
export function rowSignatures(px: ArrayLike<number>, w: number, h: number): Float32Array {
  const out = new Float32Array(h * SIG);
  for (let y = 0; y < h; y++) for (let s = 0; s < SIG; s++) {
    const x0 = Math.floor((s * w) / SIG), x1 = Math.max(x0 + 1, Math.floor(((s + 1) * w) / SIG));
    let t = 0, n = 0;
    for (let x = x0; x < x1; x++) { const i = (y * w + x) * 4; t += 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2]; n++; }
    out[y * SIG + s] = t / n;
  }
  return out;
}
const rowDiff = (a: Float32Array, ay: number, b: Float32Array, by: number) => { let t = 0; for (let s = 0; s < SIG; s++) t += Math.abs(a[ay * SIG + s] - b[by * SIG + s]); return t / SIG; };
const rowVar = (a: Float32Array, y: number) => { let m = 0; for (let s = 0; s < SIG; s++) m += a[y * SIG + s]; m /= SIG; let v = 0; for (let s = 0; s < SIG; s++) v += Math.abs(a[y * SIG + s] - m); return v / SIG; };

export type Sig = { sig: Float32Array; h: number };

/** How many rows at the top (or bottom) are identical in both screenshots (status bar, header, tab bar). */
export function fixedRows(a: Sig, b: Sig, fromTop: boolean, tol = 2): number {
  const n = Math.min(a.h, b.h, Math.floor(Math.min(a.h, b.h) * 0.35));
  let k = 0;
  for (; k < n; k++) {
    const ya = fromTop ? k : a.h - 1 - k, yb = fromTop ? k : b.h - 1 - k;
    if (rowDiff(a.sig, ya, b.sig, yb) > tol) break;
  }
  return k;
}

export type Match = { overlap: number; score: number; confident: boolean };
/**
 * Find how many content rows at the end of `a` repeat at the start of `b`.
 * `top` rows of both are ignored as fixed header; `bottom` rows as fixed footer.
 * Returns overlap in rows of the content area (0 when nothing matches).
 */
export function findOverlap(a: Sig, b: Sig, top = 0, bottom = 0, minOverlap = 12): Match {
  const aEnd = a.h - bottom, bStart = top;
  const maxO = Math.min(aEnd - top, b.h - bottom - bStart) - 1;
  let best = { overlap: 0, score: Infinity };
  for (let o = Math.min(minOverlap, maxO); o <= maxO; o++) {
    // compare a rows [aEnd-o, aEnd) with b rows [bStart, bStart+o), sampling at most ~40 rows spread out
    const step = Math.max(1, Math.floor(o / 40));
    let t = 0, n = 0, detail = 0;
    for (let k = 0; k < o; k += step) {
      t += rowDiff(a.sig, aEnd - o + k, b.sig, bStart + k); n++; detail += rowVar(b.sig, bStart + k);
      if (t / n > 14 && n > 3) { t = Infinity; break; }
    }
    if (!isFinite(t)) continue;
    // flat overlaps (plain white pages) match everything: ask for some detail
    if (detail / n < 1.5) continue;
    const score = t / n;
    if (score < best.score - 1e-9 || (Math.abs(score - best.score) <= 0.15 && o > best.overlap && score < 3)) best = { overlap: o, score };
  }
  return { overlap: best.overlap, score: best.score, confident: best.overlap > 0 && best.score < 4 };
}

export type Seg = { index: number; y0: number; y1: number };
/**
 * Plan the join. `heights[i]` is image i's height; `overlaps[i]` is the content overlap between image i and i+1 (rows to drop
 * from image i+1's start, after its header). Header rows are kept for the first image only; footer rows for the last only.
 */
export function planStitch(heights: number[], overlaps: number[], top: number, bottom: number): { segs: Seg[]; total: number } {
  const segs: Seg[] = [];
  heights.forEach((h, i) => {
    const y0 = i === 0 ? 0 : top + Math.max(0, overlaps[i - 1] ?? 0);
    const y1 = i === heights.length - 1 ? h : h - bottom;
    if (y1 > y0) segs.push({ index: i, y0, y1 });
  });
  return { segs, total: segs.reduce((t, s) => t + s.y1 - s.y0, 0) };
}
