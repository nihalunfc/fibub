// Layout maths for multi-panel journal figures. Plain TypeScript, millimetres in, pixels out.
export const WIDTH_PRESETS = [
  { id: 'single', label: 'Single column (85 mm)', mm: 85 },
  { id: 'one5', label: '1.5 column (114 mm)', mm: 114 },
  { id: 'double', label: 'Double column (174 mm)', mm: 174 },
  { id: 'custom', label: 'Custom width', mm: 0 },
] as const;
export const ASPECTS: Record<string, number> = { '1:1': 1, '4:3': 4 / 3, '3:2': 3 / 2, '16:9': 16 / 9, '3:4': 3 / 4, '2:3': 2 / 3 };
export const mmToPx = (mm: number, dpi: number) => Math.round((mm / 25.4) * dpi);
export const ptToPx = (pt: number, dpi: number) => (pt / 72) * dpi;
export const mmToPt = (mm: number) => (mm / 25.4) * 72;

export type Layout = { cols: number; rows: number; cellW: number; cellH: number; gap: number; width: number; gridH: number; cells: { x: number; y: number }[] };
/** A grid of equal cells across `widthMm` with `gapMm` between cells; cell shape from `aspect` (width / height). Everything in millimetres. */
export function gridLayout(n: number, cols: number, widthMm: number, gapMm: number, aspect: number): Layout {
  const c = Math.max(1, Math.min(cols, n || 1)), rows = Math.max(1, Math.ceil(n / c));
  const cellW = (widthMm - (c - 1) * gapMm) / c, cellH = cellW / aspect;
  const cells = Array.from({ length: n }, (_, i) => ({ x: (i % c) * (cellW + gapMm), y: Math.floor(i / c) * (cellH + gapMm) }));
  return { cols: c, rows, cellW, cellH, gap: gapMm, width: widthMm, gridH: rows * cellH + (rows - 1) * gapMm, cells };
}
/** How an image of iw x ih is placed in a cell of cw x ch: `cover` fills and crops (zoom >= 1, pan -1 to 1), `contain` fits whole.
 *  Returns the drawn rectangle of the whole image relative to the cell's corner. */
export function placeImage(iw: number, ih: number, cw: number, ch: number, fit: 'cover' | 'contain', zoom = 1, panX = 0, panY = 0) {
  const s0 = fit === 'cover' ? Math.max(cw / iw, ch / ih) : Math.min(cw / iw, ch / ih), s = s0 * (fit === 'cover' ? Math.max(1, zoom) : 1);
  const w = iw * s, h = ih * s;
  const ox = fit === 'cover' ? (cw - w) / 2 + (panX * (w - cw)) / 2 * -1 : (cw - w) / 2, oy = fit === 'cover' ? (ch - h) / 2 + (panY * (h - ch)) / 2 * -1 : (ch - h) / 2;
  return { x: ox, y: oy, w, h };
}
export type LabelStyle = 'A' | 'a' | '(a)' | '(A)' | 'A.' | 'a.';
export function panelLabel(i: number, style: LabelStyle): string {
  const base = i < 26 ? String.fromCharCode((style.includes('a') ? 97 : 65) + i) : String(i + 1);
  return style === '(a)' || style === '(A)' ? `(${base})` : style === 'A.' || style === 'a.' ? `${base}.` : base;
}
export type LabelPos = 'tl' | 'tr' | 'bl' | 'br';
/** Top-left corner of the label text box (baseline handled by the caller) inside a cell, `pad` in from the edges. */
export function labelOrigin(pos: LabelPos, cellW: number, cellH: number, textW: number, textH: number, pad: number) {
  return { x: pos === 'tl' || pos === 'bl' ? pad : cellW - pad - textW, y: pos === 'tl' || pos === 'tr' ? pad : cellH - pad - textH };
}
/** Word-wraps text to `maxW` using a measuring function; keeps explicit line breaks. */
export function wrapText(text: string, maxW: number, measure: (s: string) => number): string[] {
  const out: string[] = [];
  for (const para of text.split(/\r?\n/)) {
    let line = '';
    for (const word of para.split(/\s+/).filter(Boolean)) {
      const t = line ? `${line} ${word}` : word;
      if (measure(t) <= maxW || !line) line = t; else { out.push(line); line = word; }
    }
    out.push(line);
  }
  while (out.length > 1 && out[out.length - 1] === '') out.pop();
  return out;
}
export const xmlEsc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
