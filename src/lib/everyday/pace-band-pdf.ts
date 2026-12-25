// Layout and PDF for the printable pace band (#T1546). Units are millimetres.
import type { Split } from './pace-band';
import { fmt } from './pace-band';
export interface Item { x: number; y: number; text: string; size: number; bold?: boolean; align?: 'l' | 'r' | 'c' }
export interface Layout { w: number; h: number; items: Item[]; lines: [number, number, number, number][]; cols: number }
export const ROWS_PER_COL = 22, COL_W = 62, ROW_H = 6.4, HEAD = 22;

export function layout(sp: Split[], unit: string, title: string, sub: string): Layout {
  const cols = Math.max(1, Math.ceil(sp.length / ROWS_PER_COL)), perCol = Math.ceil(sp.length / cols);
  const w = cols * COL_W, h = HEAD + (perCol + 1) * ROW_H + 4;
  const items: Item[] = [{ x: 3, y: 7, text: title, size: 13, bold: true }, { x: 3, y: 13, text: sub, size: 8 }];
  const lines: Layout['lines'] = [[0, 0, w, 0], [w, 0, w, h], [w, h, 0, h], [0, h, 0, 0]];
  for (let c = 0; c < cols; c++) {
    const x0 = c * COL_W, y0 = HEAD;
    items.push({ x: x0 + 3, y: y0 + 4.5, text: unit, size: 8, bold: true }, { x: x0 + 31, y: y0 + 4.5, text: 'Split', size: 8, bold: true, align: 'r' }, { x: x0 + COL_W - 3, y: y0 + 4.5, text: 'Total', size: 8, bold: true, align: 'r' });
    lines.push([x0 + 2, y0 + ROW_H - 0.6, x0 + COL_W - 2, y0 + ROW_H - 0.6]);
    sp.slice(c * perCol, (c + 1) * perCol).forEach((s, i) => {
      const y = y0 + ROW_H * (i + 2) - 1.8; const last = s.at !== Math.round(s.at);
      items.push({ x: x0 + 3, y, text: last ? String(+s.at.toFixed(2)) : String(s.at), size: 10, bold: true }, { x: x0 + 31, y, text: fmt(s.split), size: 10, align: 'r' }, { x: x0 + COL_W - 3, y, text: fmt(s.total), size: 10, bold: true, align: 'r' });
      lines.push([x0 + 2, y0 + ROW_H * (i + 2) - 0.6, x0 + COL_W - 2, y0 + ROW_H * (i + 2) - 0.6]);
    });
    if (c > 0) lines.push([x0, 2, x0, h - 2]);
  }
  return { w, h, items, lines, cols };
}

export async function bandPdf(L: Layout): Promise<Uint8Array> {
  const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib');
  const doc = await PDFDocument.create();
  const reg = await doc.embedFont(StandardFonts.Helvetica), bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const mm = 72 / 25.4, W = 210 * mm, H = 297 * mm, ox = (210 - L.w) / 2 * mm, top = 20 * mm;
  const page = doc.addPage([W, H]);
  const px = (x: number) => ox + x * mm, py = (y: number) => H - top - y * mm;
  const ink = rgb(0, 0, 0);
  for (const [a, b, c, d] of L.lines) page.drawLine({ start: { x: px(a), y: py(b) }, end: { x: px(c), y: py(d) }, thickness: 0.5, color: ink, dashArray: undefined });
  for (const it of L.items) {
    const f = it.bold ? bold : reg; const t = it.text.replace(/[^\x20-\x7e]/g, '?'); const wd = f.widthOfTextAtSize(t, it.size);
    const x = it.align === 'r' ? px(it.x) - wd : it.align === 'c' ? px(it.x) - wd / 2 : px(it.x);
    page.drawText(t, { x, y: py(it.y), size: it.size, font: f, color: ink });
  }
  page.drawText('Print at 100% (no scaling), cut along the outline and tape around your wrist or fold into a sleeve.', { x: ox, y: py(L.h + 8), size: 8, font: reg, color: rgb(0.35, 0.35, 0.35) });
  return doc.save();
}

/** Draw the layout on a canvas at `scale` pixels per mm and return a PNG blob. */
export function bandPng(L: Layout, scale = 8): Promise<Blob> {
  const c = document.createElement('canvas'); c.width = Math.round(L.w * scale); c.height = Math.round(L.h * scale);
  const g = c.getContext('2d')!; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#000'; g.strokeStyle = '#000'; g.lineWidth = scale * 0.2;
  for (const [a, b, d, e] of L.lines) { g.beginPath(); g.moveTo(a * scale, b * scale); g.lineTo(d * scale, e * scale); g.stroke(); }
  for (const it of L.items) { g.font = `${it.bold ? 'bold ' : ''}${it.size * 0.3528 * scale}px Helvetica, Arial, sans-serif`; g.textAlign = it.align === 'r' ? 'right' : it.align === 'c' ? 'center' : 'left'; g.fillText(it.text, it.x * scale, it.y * scale); }
  return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('png'))), 'image/png'));
}
