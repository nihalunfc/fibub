// Name badge maker: parse a list of names (one per line or CSV), fit badges on A4 / Letter sheets and draw them with pdf-lib.
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { pdfSafe } from '../resume/pdf';

export type Person = { name: string; role: string };
export type BadgeSize = { id: string; name: string; w: number; h: number };
/** Generic sizes; real sticker sheets differ a little, so check your sheet's size and use Custom if it does not match. */
export const BADGE_SIZES: BadgeSize[] = [
  { id: '90x55', name: '90 x 55 mm (business-card size, 10 per A4)', w: 90, h: 55 },
  { id: '86x54', name: '86 x 54 mm (bank-card size)', w: 86, h: 54 },
  { id: '99x68', name: '99 x 68 mm (8 per A4, like common address-label sheets)', w: 99.1, h: 67.7 },
  { id: '4x3', name: '4 x 3 in (101.6 x 76.2 mm, landscape)', w: 101.6, h: 76.2 },
  { id: '3x4', name: '3 x 4 in (76.2 x 101.6 mm, portrait)', w: 76.2, h: 101.6 },
  { id: 'custom', name: 'Custom size', w: 90, h: 55 },
];
export const PAPER = { a4: [210, 297], letter: [215.9, 279.4] } as const;
export const MAX_BADGES = 500;
export type Opts = { w: number; h: number; paper: 'a4' | 'letter'; accent: string; band: boolean; cutLines: boolean; font: 'sans' | 'serif'; logo?: { bytes: Uint8Array; w: number; h: number } | null };

function csvRows(text: string): string[][] {
  const rows: string[][] = []; let row: string[] = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
    else if (c === '"' && !cell) q = true;
    else if (c === ',' || c === ';' || c === '\t') { row.push(cell.trim()); cell = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cell.trim()); if (row.some(Boolean)) rows.push(row); row = []; cell = ''; }
    else cell += c;
  }
  row.push(cell.trim()); if (row.some(Boolean)) rows.push(row);
  return rows;
}
/** Names from a pasted list or CSV. A first row with a "name" heading picks the name column and a role, title, company or group column; otherwise column 1 is the name and column 2 the role. */
export function parsePeople(text: string, defaultRole = ''): Person[] {
  const rows = csvRows(text);
  if (!rows.length) return [];
  let ni = 0, ri = 1;
  const head = rows[0].map((h) => h.toLowerCase());
  if (head.includes('name') || head.includes('full name')) {
    ni = Math.max(head.indexOf('name'), head.indexOf('full name'));
    ri = head.findIndex((h) => ['role', 'title', 'company', 'group', 'organisation', 'organization', 'team'].includes(h));
    rows.shift();
  }
  return rows.map((r) => ({ name: (r[ni] ?? '').trim(), role: ((ri >= 0 ? r[ri] : '') ?? '').trim() || defaultRole.trim() })).filter((p) => p.name);
}

export type Grid = { cols: number; rows: number; per: number; x0: number; y0: number; w: number; h: number; pw: number; ph: number };
/** How many badges fit on a sheet, with at least 5 mm of margin so printers do not cut them off. The grid is centred. */
export function grid(w: number, h: number, paper: 'a4' | 'letter', margin = 5): Grid | { error: string } {
  const [pw, ph] = PAPER[paper];
  if (!(w >= 20 && h >= 15)) return { error: 'Make the badge at least 20 mm wide and 15 mm tall.' };
  const cols = Math.floor((pw - 2 * margin) / w), rows = Math.floor((ph - 2 * margin) / h);
  if (cols < 1 || rows < 1) return { error: `A badge ${w} x ${h} mm does not fit on ${paper === 'a4' ? 'A4' : 'Letter'} with 5 mm margins. Make it smaller.` };
  return { cols, rows, per: cols * rows, x0: (pw - cols * w) / 2, y0: (ph - rows * h) / 2, w, h, pw, ph };
}
export const sheetCount = (n: number, per: number) => (n ? Math.ceil(n / per) : 0);

const PT = 25.4 / 72, pt = (mm: number) => mm / PT;
const hexRgb = (h: string) => { const m = /^#?([0-9a-f]{6})$/i.exec(h.trim()); const n = parseInt(m ? m[1] : '1f5fae', 16); return rgb((n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255); };

export async function badgesPdf(people: Person[], o: Opts): Promise<{ bytes: Uint8Array; lost: string[]; pages: number }> {
  const g = grid(o.w, o.h, o.paper);
  if ('error' in g) throw new Error(g.error);
  const doc = await PDFDocument.create();
  const serif = o.font === 'serif';
  const reg = await doc.embedFont(serif ? StandardFonts.TimesRoman : StandardFonts.Helvetica), bold = await doc.embedFont(serif ? StandardFonts.TimesRomanBold : StandardFonts.HelveticaBold);
  const img = o.logo ? await doc.embedPng(o.logo.bytes) : null;
  const lost = new Set<string>();
  const safe = (t: string) => { const x = pdfSafe(t); x.lost.forEach((c) => lost.add(c)); return x.text; };
  const col = hexRgb(o.accent), ink = rgb(0.05, 0.05, 0.05), grey = rgb(0.3, 0.3, 0.3), cut = rgb(0.75, 0.75, 0.75);
  const W = pt(g.pw), H = pt(g.ph), bw = pt(g.w), bh = pt(g.h);
  const shrink = (t: string, f: typeof reg, size: number, max: number, min: number) => { let s = size; while (s > min && f.widthOfTextAtSize(t, s) > max) s -= 0.5; return s; };
  let page = doc.addPage([W, H]);
  people.slice(0, MAX_BADGES).forEach((p, i) => {
    const k = i % g.per; if (i && k === 0) page = doc.addPage([W, H]);
    const x = pt(g.x0) + (k % g.cols) * bw, y = H - pt(g.y0) - (Math.floor(k / g.cols) + 1) * bh;
    if (o.cutLines) page.drawRectangle({ x, y, width: bw, height: bh, borderColor: cut, borderWidth: 0.5 });
    const pad = bw * 0.07; let top = y + bh;
    if (o.band) { const bandH = bh * 0.14; page.drawRectangle({ x, y: y + bh - bandH, width: bw, height: bandH, color: col }); top -= bandH; }
    if (img && o.logo) { const lh = Math.min(bh * 0.2, pt(10)), lw = Math.min(lh * o.logo.w / o.logo.h, bw * 0.3), lhh = lw * o.logo.h / o.logo.w; page.drawImage(img, { x: x + pad, y: top - pad * 0.6 - lhh, width: lw, height: lhh }); }
    const name = safe(p.name), role = safe(p.role), maxW = bw - 2 * pad;
    const nsize = shrink(name, bold, Math.min(bh * 0.3, 38), maxW, 6), rsize = shrink(role, reg, Math.min(bh * 0.14, 16), maxW, 5);
    const midY = y + bh * 0.42;
    page.drawText(name, { x: x + (bw - bold.widthOfTextAtSize(name, nsize)) / 2, y: midY, size: nsize, font: bold, color: ink });
    if (role) page.drawText(role, { x: x + (bw - reg.widthOfTextAtSize(role, rsize)) / 2, y: midY - rsize * 1.5, size: rsize, font: reg, color: grey });
    if (!o.band) page.drawRectangle({ x: x + pad, y: y + bh * 0.12, width: bw - 2 * pad, height: 1.5, color: col });
  });
  if (!people.length) page.drawText('No badges', { x: 40, y: H - 60, size: 14, font: reg });
  return { bytes: await doc.save(), lost: [...lost], pages: doc.getPageCount() };
}
