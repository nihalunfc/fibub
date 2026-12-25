// Photo print sizer: how many photos of one size fit on a sheet, and the PDF that holds the finished pages. All sizes in mm.
import { PDFDocument } from 'pdf-lib';

export interface Size { id: string; name: string; w: number; h: number }
const IN = 25.4;
export const PHOTO_SIZES: Size[] = [
  { id: '4x6', name: '4 x 6 in (10 x 15 cm)', w: 4 * IN, h: 6 * IN },
  { id: '5x7', name: '5 x 7 in', w: 5 * IN, h: 7 * IN },
  { id: '8x10', name: '8 x 10 in', w: 8 * IN, h: 10 * IN },
  { id: '3.5x5', name: '3.5 x 5 in', w: 3.5 * IN, h: 5 * IN },
  { id: 'wallet', name: 'Wallet, 2.5 x 3.5 in', w: 2.5 * IN, h: 3.5 * IN },
  { id: '2x2', name: '2 x 2 in (US passport)', w: 2 * IN, h: 2 * IN },
  { id: '35x45', name: '35 x 45 mm (UK, EU, India)', w: 35, h: 45 },
  { id: '50x70', name: '50 x 70 mm (Canada passport)', w: 50, h: 70 },
  { id: '13x18', name: '13 x 18 cm', w: 130, h: 180 },
  { id: 'custom', name: 'Custom size', w: 60, h: 80 },
];
export const SHEETS: Size[] = [
  { id: '4x6', name: '4 x 6 in photo paper', w: 4 * IN, h: 6 * IN },
  { id: '5x7', name: '5 x 7 in photo paper', w: 5 * IN, h: 7 * IN },
  { id: 'a4', name: 'A4 (210 x 297 mm)', w: 210, h: 297 },
  { id: 'letter', name: 'Letter (8.5 x 11 in)', w: 8.5 * IN, h: 11 * IN },
  { id: '13x18', name: '13 x 18 cm photo paper', w: 130, h: 180 },
];

export interface Grid { cols: number; rows: number; count: number; cw: number; ch: number; x0: number; y0: number; turned: boolean }
/** Cells of cw x ch on a sheet, with a margin all round and a gap between cells. Centred in the free space. */
export function grid(sw: number, sh: number, cw: number, ch: number, margin: number, gap: number, turned = false): Grid {
  const fit = (avail: number, c: number) => (avail + gap + 1e-6 >= c ? Math.floor((avail + gap + 1e-6) / (c + gap)) : 0);
  const cols = fit(sw - 2 * margin, cw), rows = fit(sh - 2 * margin, ch);
  const usedW = cols * cw + Math.max(0, cols - 1) * gap, usedH = rows * ch + Math.max(0, rows - 1) * gap;
  return { cols, rows, count: cols * rows, cw, ch, x0: (sw - usedW) / 2, y0: (sh - usedH) / 2, turned };
}
/** orientation: 'portrait' and 'landscape' fix the photo's way up on the sheet; 'best' picks whichever holds more (portrait on a tie). */
export function bestGrid(sw: number, sh: number, pw: number, ph: number, margin: number, gap: number, orientation: 'best' | 'portrait' | 'landscape'): Grid {
  const [a, b] = [Math.min(pw, ph), Math.max(pw, ph)];
  const portrait = grid(sw, sh, a, b, margin, gap, false), landscape = grid(sw, sh, b, a, margin, gap, true);
  if (orientation === 'portrait') return portrait; if (orientation === 'landscape') return landscape;
  return landscape.count > portrait.count ? landscape : portrait;
}
/** Which photo goes in each cell, page by page. `copies` of each photo; with `fill`, the last page is topped up by repeating photos in order. */
export function paginate(photos: number, copies: number, perPage: number, fill: boolean): number[][] {
  if (photos < 1 || perPage < 1 || copies < 1) return [];
  const all: number[] = []; for (let p = 0; p < photos; p++) for (let c = 0; c < copies; c++) all.push(p);
  if (fill) { let k = 0; while (all.length % perPage) all.push(k++ % photos); }
  const pages: number[][] = []; for (let i = 0; i < all.length; i += perPage) pages.push(all.slice(i, i + perPage));
  return pages;
}
/** A PDF with one full page image per sheet. `jpgs` are JPEG bytes; sheet size in mm. */
export async function sheetsToPdf(jpgs: Uint8Array[], wMm: number, hMm: number): Promise<Uint8Array> {
  const d = await PDFDocument.create(), pt = (mm: number) => mm / 25.4 * 72;
  for (const j of jpgs) { const im = await d.embedJpg(j), p = d.addPage([pt(wMm), pt(hMm)]); p.drawImage(im, { x: 0, y: 0, width: pt(wMm), height: pt(hMm) }); }
  d.setTitle('Photo print sheets'); d.setCreator('fibub.com');
  return d.save();
}
