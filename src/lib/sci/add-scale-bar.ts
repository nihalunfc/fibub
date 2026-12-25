// Scale bar maths: pixel size from a drawn line, "nice" bar lengths and the bar's length in pixels. Plain TypeScript.
export const SB_UNITS = [
  { id: 'nm', label: 'nm', m: 1e-9 },
  { id: 'um', label: 'µm', m: 1e-6 },
  { id: 'mm', label: 'mm', m: 1e-3 },
  { id: 'cm', label: 'cm', m: 1e-2 },
  { id: 'm', label: 'm', m: 1 },
  { id: 'A', label: 'Å', m: 1e-10 },
] as const;
export type SbUnit = (typeof SB_UNITS)[number]['id'];
export const unitLabel = (u: string) => SB_UNITS.find((x) => x.id === u)?.label ?? u;

/** Pixel size (units per pixel) from a line of `px` pixels that stands for `known` units. */
export function pixelSizeFromLine(px: number, known: number): number {
  if (!(px > 0) || !(known > 0) || !isFinite(px) || !isFinite(known)) return NaN;
  return known / px;
}
/** Converts a pixel size between units (e.g. 0.5 µm/px to nm/px). */
export function convertSize(v: number, from: SbUnit, to: SbUnit): number {
  const a = SB_UNITS.find((u) => u.id === from)!.m, b = SB_UNITS.find((u) => u.id === to)!.m;
  return +((v * a) / b).toPrecision(12);
}
/** The largest 1, 2 or 5 times a power of ten that is at most `max`. */
export function niceLength(max: number): number {
  if (!(max > 0) || !isFinite(max)) return NaN;
  const p = Math.pow(10, Math.floor(Math.log10(max))), r = max / p;
  const f = r >= 5 ? 5 : r >= 2 ? 2 : 1;
  return +(f * p).toPrecision(12);
}
/** Bar length in pixels for a bar of `len` units when each pixel is `pxSize` units. */
export const barPixels = (len: number, pxSize: number) => len / pxSize;
/** Formats a number for a label without trailing zeros or float noise. */
export function fmtNum(v: number): string {
  if (!isFinite(v)) return '';
  const s = (+v.toPrecision(10)).toString();
  return s.includes('e') ? (+v.toPrecision(10)).toFixed(0) : s;
}
export type BarPos = 'bl' | 'br' | 'tl' | 'tr';
/** Where the bar's left end and top edge sit for a corner, with a margin, in pixels. Labels sit above the bar. */
export function barBox(imgW: number, imgH: number, barPx: number, thick: number, fontPx: number, pos: BarPos, margin: number, labelAbove = true) {
  const labelH = fontPx * 1.15, gap = Math.max(2, fontPx * 0.25), blockH = thick + (labelH + gap);
  const left = pos === 'bl' || pos === 'tl' ? margin : imgW - margin - barPx;
  const top = pos === 'tl' || pos === 'tr' ? margin : imgH - margin - blockH;
  // the label is above the bar, so the bar is at the bottom of the block
  return { x: left, y: top + labelH + gap, w: barPx, h: thick, labelY: top, blockH, labelAbove };
}
