// Business card maker: one card drawn with pdf-lib (front and back), a single-card PDF, and a 10-up print sheet with crop marks. mm unless noted.
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage, type PDFImage } from 'pdf-lib';

export interface CardSize { id: string; name: string; w: number; h: number }
export const CARD_SIZES: CardSize[] = [
  { id: 'us', name: '3.5 x 2 in (US and Canada)', w: 88.9, h: 50.8 },
  { id: 'eu', name: '85 x 55 mm (UK, Europe, India)', w: 85, h: 55 },
];
export interface SheetSize { id: string; name: string; w: number; h: number }
export const SHEETS: SheetSize[] = [
  { id: 'letter', name: 'Letter (8.5 x 11 in)', w: 215.9, h: 279.4 },
  { id: 'a4', name: 'A4 (210 x 297 mm)', w: 210, h: 297 },
];
export interface Data { name: string; title: string; company: string; phone: string; email: string; web: string; address: string }
export interface Logo { bytes: Uint8Array; type: 'png' | 'jpg'; w: number; h: number }
export interface Opts {
  size: CardSize; data: Data; sides: 'two' | 'one'; align: 'left' | 'center'; font: 'Helvetica' | 'Times'; accent: string;
  logo?: Logo | null; /** QR modules (true = dark) or null for none. */ qr?: boolean[][] | null;
}
export const COLS = 2, ROWS = 5;
const PT = 25.4 / 72, mm = (v: number) => v / PT;

/** The contact lines for the back, skipping blanks. Address keeps its own line breaks. */
export function contactLines(d: Data): string[] {
  return [d.phone, d.email, d.web, ...d.address.split(/\r?\n/)].map((s) => s.trim()).filter(Boolean);
}
/** A vCard 3.0 for the QR code. */
export function vcard(d: Data): string {
  const esc = (s: string) => s.replace(/([,;\\])/g, '\\$1').replace(/\r?\n/g, '\\n');
  const L = ['BEGIN:VCARD', 'VERSION:3.0', `FN:${esc(d.name)}`];
  if (d.company) L.push(`ORG:${esc(d.company)}`); if (d.title) L.push(`TITLE:${esc(d.title)}`);
  if (d.phone) L.push(`TEL:${esc(d.phone)}`); if (d.email) L.push(`EMAIL:${esc(d.email)}`); if (d.web) L.push(`URL:${esc(d.web)}`);
  if (d.address.trim()) L.push(`ADR:;;${esc(d.address.trim().replace(/\r?\n/g, ', '))};;;;`);
  L.push('END:VCARD'); return L.join('\n');
}
const hexRgb = (h: string) => { const m = /^#?([0-9a-f]{6})$/i.exec(h) ?? ['', '000000']; const n = parseInt(m[1], 16); return rgb((n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255); };

interface Fonts { reg: PDFFont; bold: PDFFont; logo?: PDFImage; clean: (t: string) => string; replaced: () => number }
async function loadFonts(doc: PDFDocument, o: Opts): Promise<Fonts> {
  const reg = await doc.embedFont(o.font === 'Times' ? StandardFonts.TimesRoman : StandardFonts.Helvetica), bold = await doc.embedFont(o.font === 'Times' ? StandardFonts.TimesRomanBold : StandardFonts.HelveticaBold);
  const set = new Set(reg.getCharacterSet()); let n = 0;
  const seen = new Map<string, string>();
  const clean = (t: string) => { const hit = seen.get(t); if (hit !== undefined) return hit; let r = ''; for (const ch of t.normalize('NFC')) { if (set.has(ch.codePointAt(0)!)) r += ch; else { r += '?'; n++; } } seen.set(t, r); return r; };
  const logo = o.logo ? (o.logo.type === 'png' ? await doc.embedPng(o.logo.bytes) : await doc.embedJpg(o.logo.bytes)) : undefined;
  return { reg, bold, logo, clean, replaced: () => n };
}
/** Largest size up to `size` at which the text fits `maxW` mm (never below 60%). */
const fit = (f: PDFFont, t: string, size: number, maxW: number) => { let s = size; while (s > size * 0.6 && f.widthOfTextAtSize(t, s) * PT > maxW) s -= 0.25; return s; };
function wrap(f: PDFFont, t: string, size: number, maxW: number): string[] {
  const out: string[] = []; let cur = '';
  for (const w of t.split(/\s+/)) { const tryL = cur ? cur + ' ' + w : w; if (cur && f.widthOfTextAtSize(tryL, size) * PT > maxW) { out.push(cur); cur = w; } else cur = tryL; }
  if (cur) out.push(cur); return out;
}

/** Draw one side of a card with its bottom-left corner at (x, y) in mm. */
export function drawSide(page: PDFPage, F: Fonts, o: Opts, side: 'front' | 'back', x: number, y: number) {
  const { w, h } = o.size, d = o.data, m = 5, col = hexRgb(o.accent), one = o.sides === 'one', center = o.align === 'center';
  const T = (t: string, tx: number, ty: number, size: number, bold = false, c = rgb(0.05, 0.05, 0.05), alignW = 0) => {
    const f = bold ? F.bold : F.reg, s = F.clean(t), wd = f.widthOfTextAtSize(s, size) * PT;
    page.drawText(s, { x: mm(x + (center && alignW ? tx + (alignW - wd) / 2 : tx)), y: mm(y + ty), size, font: f, color: c });
  };
  const showFront = side === 'front', textW = w - 2 * m;
  // The accent bar along the bottom edge, inside the card.
  page.drawRectangle({ x: mm(x), y: mm(y), width: mm(w), height: mm(2.2), color: col });
  if (showFront) {
    let top = h - m;
    if (F.logo && o.logo) {
      const lh = Math.min(h * 0.28, 14), lw = Math.min(lh * o.logo.w / o.logo.h, w * 0.4), lhh = lw * o.logo.h / o.logo.w;
      const lx = one ? w - m - lw : center ? (w - lw) / 2 : m;
      page.drawImage(F.logo, { x: mm(x + lx), y: mm(y + top - lhh), width: mm(lw), height: mm(lhh) });
      if (!one) top -= lhh + 3;
    }
    const nameSize = fit(F.bold, F.clean(d.name || 'Your name'), 17, one && F.logo ? textW * 0.65 : textW);
    const base = one ? h - m - 5 : Math.min(top - 6, h * 0.55);
    T(d.name || 'Your name', m, base, nameSize, true, rgb(0, 0, 0), textW);
    let ty = base - nameSize * PT * 1.35;
    if (d.title) { T(d.title, m, ty, fit(F.reg, F.clean(d.title), 10.5, textW), false, rgb(0.2, 0.2, 0.2), textW); ty -= 5; }
    if (d.company) { T(d.company, m, ty, fit(F.bold, F.clean(d.company), 10, textW), true, col, textW); ty -= 5.5; }
    if (!one) return;
    ty -= 2;
    const qrW = o.qr ? 17 : 0, cw = textW - (qrW ? qrW + 3 : 0);
    for (const line of contactLines(d)) for (const part of wrap(F.reg, F.clean(line), 8.5, cw)) { if (ty < 4.5) break; T(part, m, ty, 8.5, false, rgb(0.1, 0.1, 0.1), cw); ty -= 3.8; }
    if (o.qr) drawQr(page, o.qr, x + w - m - qrW, y + 4.5, qrW);
    return;
  }
  // Back of a two-sided card
  const qrW = o.qr ? Math.min(h - 2 * m - 2, 24) : 0, cw = textW - (qrW ? qrW + 4 : 0);
  let ty = h - m - 3;
  for (const line of contactLines(d)) for (const part of wrap(F.reg, F.clean(line), 10, cw)) { if (ty < 4.5) break; T(part, m, ty, 10, false, rgb(0.05, 0.05, 0.05), cw); ty -= 4.8; }
  if (o.qr) drawQr(page, o.qr, x + w - m - qrW, y + (h - qrW) / 2, qrW);
}
function drawQr(page: PDFPage, q: boolean[][], x: number, y: number, side: number) {
  const n = q.length, cell = side / (n + 2);
  page.drawRectangle({ x: mm(x), y: mm(y), width: mm(side), height: mm(side), color: rgb(1, 1, 1) });
  for (let r = 0; r < n; r++) { let c = 0; while (c < n) { if (!q[r][c]) { c++; continue; } let e = c; while (e < n && q[r][e]) e++; page.drawRectangle({ x: mm(x + (c + 1) * cell), y: mm(y + side - (r + 2) * cell), width: mm((e - c) * cell), height: mm(cell + 0.02), color: rgb(0, 0, 0) }); c = e; } }
}

/** A PDF with the front, then the back, each page the size of the card. */
export async function cardPdf(o: Opts): Promise<{ bytes: Uint8Array; replaced: number }> {
  const doc = await PDFDocument.create(), F = await loadFonts(doc, o), sides: ('front' | 'back')[] = o.sides === 'one' ? ['front'] : ['front', 'back'];
  for (const s of sides) { const p = doc.addPage([mm(o.size.w), mm(o.size.h)]); drawSide(p, F, o, s, 0, 0); }
  doc.setTitle(`Business card, ${o.data.name || 'untitled'}`); doc.setCreator('fibub.com');
  return { bytes: await doc.save(), replaced: F.replaced() };
}
/** Where the 10 cards go on a sheet: left and bottom of each cell, in mm from the sheet's bottom-left. */
export function sheetCells(sheet: SheetSize, size: CardSize, mirror = false) {
  const x0 = (sheet.w - COLS * size.w) / 2, y0 = (sheet.h - ROWS * size.h) / 2, cells: { x: number; y: number }[] = [];
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) cells.push({ x: x0 + (mirror ? COLS - 1 - c : c) * size.w, y: y0 + (ROWS - 1 - r) * size.h });
  return { x0, y0, cells };
}
/** A 10-up sheet: page 1 the fronts, page 2 the backs (columns swapped so a long-edge flip lines them up), with crop marks. */
export async function sheetPdf(o: Opts, sheet: SheetSize): Promise<{ bytes: Uint8Array; replaced: number; pages: number }> {
  const doc = await PDFDocument.create(), F = await loadFonts(doc, o), sides: ('front' | 'back')[] = o.sides === 'one' ? ['front'] : ['front', 'back'];
  for (const s of sides) {
    const p = doc.addPage([mm(sheet.w), mm(sheet.h)]), g = sheetCells(sheet, o.size, s === 'back');
    for (const c of g.cells) drawSide(p, F, o, s, c.x, c.y);
    const { x0, y0 } = g, W = COLS * o.size.w, H = ROWS * o.size.h, len = Math.min(4, x0 - 1, y0 - 1), gap = 1, line = (ax: number, ay: number, bx: number, by: number) => p.drawLine({ start: { x: mm(ax), y: mm(ay) }, end: { x: mm(bx), y: mm(by) }, thickness: 0.4, color: rgb(0.2, 0.2, 0.2) });
    if (len > 0) {
      for (let i = 0; i <= COLS; i++) { const mx = x0 + i * o.size.w; line(mx, y0 - gap, mx, y0 - gap - len); line(mx, y0 + H + gap, mx, y0 + H + gap + len); }
      for (let j = 0; j <= ROWS; j++) { const my = y0 + j * o.size.h; line(x0 - gap, my, x0 - gap - len, my); line(x0 + W + gap, my, x0 + W + gap + len, my); }
    }
  }
  doc.setTitle(`Business cards, ${o.data.name || 'untitled'}`); doc.setCreator('fibub.com');
  return { bytes: await doc.save(), replaced: F.replaced(), pages: sides.length };
}
