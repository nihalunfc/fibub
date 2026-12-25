// #T1458 Scan page fixer: pure logic for interleaving fronts and backs, spotting blank pages and exact duplicates.
export interface Ref { src: number; index: number }

/**
 * Put fronts and backs in reading order: front 1, back 1, front 2, back 2 ...
 * `backsReversed`: the backs were scanned last page first (the usual way when you flip the pile over).
 * Returns the order plus a note if the counts differ (the extra pages are put at the end).
 */
export function interleave<T>(fronts: T[], backs: T[], backsReversed: boolean): { order: T[]; note: string } {
  const b = backsReversed ? [...backs].reverse() : [...backs];
  const order: T[] = [];
  const n = Math.max(fronts.length, b.length);
  for (let i = 0; i < n; i++) { if (i < fronts.length) order.push(fronts[i]); if (i < b.length) order.push(b[i]); }
  const note = fronts.length === b.length ? '' : `There are ${fronts.length} fronts and ${b.length} backs. The extra pages were put at the end. A page may be missing from one pile.`;
  return { order, note };
}

/** One PDF with all fronts, then all backs: split it in half. Odd page counts leave the last page as an extra front. */
export function splitOnePdf(count: number, src = 0): { fronts: Ref[]; backs: Ref[]; note: string } {
  const half = Math.ceil(count / 2);
  const all: Ref[] = Array.from({ length: count }, (_, i) => ({ src, index: i }));
  return { fronts: all.slice(0, half), backs: all.slice(half), note: count % 2 ? `The file has ${count} pages (odd), so it cannot split evenly. One page may be missing.` : '' };
}

/** Brightness 0..255 for each pixel of RGBA data. */
export function lumaOf(rgba: ArrayLike<number>): Uint8Array {
  const n = Math.floor(rgba.length / 4), out = new Uint8Array(n);
  for (let i = 0; i < n; i++) out[i] = Math.round(0.299 * rgba[i * 4] + 0.587 * rgba[i * 4 + 1] + 0.114 * rgba[i * 4 + 2]);
  return out;
}

/** Share of pixels (0..1) darker than `darkBelow` (0..255). Ignores a border so scanner edge shadows do not count. */
export function inkCoverage(gray: ArrayLike<number>, w: number, h: number, darkBelow = 160, borderFrac = 0.03): number {
  const bx = Math.floor(w * borderFrac), by = Math.floor(h * borderFrac);
  let dark = 0, total = 0;
  for (let y = by; y < h - by; y++) for (let x = bx; x < w - bx; x++) { total++; if (gray[y * w + x] < darkBelow) dark++; }
  return total ? dark / total : 0;
}

/** Blank if less than `maxInkPercent` percent of the page is ink. */
export const isBlank = (coverage: number, maxInkPercent: number): boolean => coverage * 100 < maxInkPercent;

/** Shrink a grey picture to tw x th by averaging boxes. */
export function boxDownscale(gray: ArrayLike<number>, w: number, h: number, tw: number, th: number): Uint8Array {
  const out = new Uint8Array(tw * th);
  for (let ty = 0; ty < th; ty++) for (let tx = 0; tx < tw; tx++) {
    const x0 = Math.floor((tx * w) / tw), x1 = Math.max(x0 + 1, Math.floor(((tx + 1) * w) / tw));
    const y0 = Math.floor((ty * h) / th), y1 = Math.max(y0 + 1, Math.floor(((ty + 1) * h) / th));
    let s = 0, c = 0;
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { s += gray[y * w + x]; c++; }
    out[ty * tw + tx] = Math.round(s / c);
  }
  return out;
}

/** 32-bit FNV-1a hash, as 8 hex digits. */
export function fnv1a(bytes: ArrayLike<number>): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < bytes.length; i++) { h ^= bytes[i] & 255; h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(16).padStart(8, '0');
}

/** Hash of a page picture: shrink to 32x32, then hash. Equal pictures give equal hashes. */
export const pageHash = (gray: ArrayLike<number>, w: number, h: number): string => w + 'x' + h + ':' + fnv1a(boxDownscale(gray, w, h, 32, 32));

/** Positions of pages whose hash was already seen earlier (the first copy is kept). */
export function findDuplicates(hashes: string[]): number[] {
  const seen = new Set<string>(), dups: number[] = [];
  hashes.forEach((x, i) => { if (seen.has(x)) dups.push(i); else seen.add(x); });
  return dups;
}
