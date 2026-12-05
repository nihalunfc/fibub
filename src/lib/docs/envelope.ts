// Envelope printer: where the return and recipient addresses go on an envelope, and the PDF (pdf-lib, standard fonts). All sizes in mm.
import { PDFDocument, StandardFonts, degrees, rgb, type PDFFont } from 'pdf-lib';

export interface Env { id: string; name: string; w: number; h: number }
const IN = 25.4;
/** w is the long edge. */
export const ENVELOPES: Env[] = [
  { id: 'no10', name: '#10 (4 1/8 x 9 1/2 in)', w: 9.5 * IN, h: 4.125 * IN },
  { id: 'dl', name: 'DL (110 x 220 mm)', w: 220, h: 110 },
  { id: 'c5', name: 'C5 (162 x 229 mm)', w: 229, h: 162 },
  { id: 'c6', name: 'C6 (114 x 162 mm)', w: 162, h: 114 },
  { id: 'a7', name: 'A7 (5 1/4 x 7 1/4 in)', w: 7.25 * IN, h: 5.25 * IN },
];
export type Feed = 'landscape' | 'portrait-left' | 'portrait-right';
export type FontName = 'Helvetica' | 'Times' | 'Courier';
export interface Opts {
  env: Env; feed: Feed; ret: string[]; retSize: number; recSize: number; font: FontName; upper: boolean;
  /** Nudges in mm, in the way the envelope reads: dx right, dy down. */
  dx: number; dy: number; margin: number;
}
export interface Item { text: string; x: number; y: number; size: number }
export type Measure = (text: string, size: number) => number;

/** Blocks of lines separated by a blank line. */
export function parseBlocks(text: string): string[][] {
  return text.replace(/\r\n?/g, '\n').split(/\n\s*\n/).map((b) => b.split('\n').map((s) => s.trim()).filter(Boolean)).filter((b) => b.length);
}
const PT = 25.4 / 72, LEAD = 1.2;

/** Shrink a block's font size (down to 60%) until its widest line fits. Returns the size in pt. */
export function fitSize(lines: string[], size: number, maxW: number, measure: Measure): number {
  let s = size; const widest = (z: number) => Math.max(0, ...lines.map((l) => measure(l, z) * PT));
  while (s > size * 0.6 && widest(s) > maxW) s -= 0.25;
  return s;
}
/** Positions of every line in the reading frame: x from the left edge, y of the baseline from the top, in mm. */
export function layout(o: Opts, rec: string[], measure: Measure): { items: Item[]; shrunk: boolean } {
  const items: Item[] = [], { w, h } = o.env; let shrunk = false;
  const put = (lines: string[], size: number, x: number, y: number) => lines.forEach((t, i) => items.push({ text: t, x, y: y + i * size * PT * LEAD, size }));
  if (o.ret.length) {
    const s = fitSize(o.ret, o.retSize, w * 0.45 - o.margin, measure); if (s < o.retSize) shrunk = true;
    put(o.ret, s, o.margin, o.margin + s * PT);
  }
  if (rec.length) {
    const x = Math.max(w * 0.4, o.margin) + o.dx, maxW = w - x - o.margin;
    const s = fitSize(rec, o.recSize, maxW, measure); if (s < o.recSize) shrunk = true;
    const blockH = rec.length * s * PT * LEAD, y = Math.max(o.margin + s * PT, h * 0.52 - blockH / 2 + s * PT) + o.dy;
    put(rec, s, x, y);
  }
  return { items, shrunk };
}
/** Page size and where a reading-frame point lands on the page, for each way of feeding. */
export function pageFor(env: Env, feed: Feed) {
  const land = feed === 'landscape';
  return { pw: land ? env.w : env.h, ph: land ? env.h : env.w };
}
/** x, y (from top-left, reading frame) to PDF page coordinates (points, origin bottom-left) and the text angle. */
export function toPage(env: Env, feed: Feed, x: number, y: number) {
  const mm = (v: number) => v / PT;
  if (feed === 'landscape') return { px: mm(x), py: mm(env.h - y), angle: 0 };
  if (feed === 'portrait-right') return { px: mm(env.h - y), py: mm(env.w - x), angle: -90 };
  return { px: mm(y), py: mm(x), angle: 90 };
}
const FONTS: Record<FontName, StandardFonts> = { Helvetica: StandardFonts.Helvetica, Times: StandardFonts.TimesRoman, Courier: StandardFonts.Courier };

/** One page per recipient. Characters the standard fonts cannot print are replaced by "?" and counted. */
export async function buildPdf(o: Opts, recipients: string[][]): Promise<{ bytes: Uint8Array; replaced: number; shrunk: boolean }> {
  const doc = await PDFDocument.create(), font = await doc.embedFont(FONTS[o.font]), set = new Set(font.getCharacterSet());
  let replaced = 0, shrunk = false;
  const clean = (t: string) => { let r = ''; for (const ch of (o.upper ? t.toUpperCase() : t).normalize('NFC')) { if (set.has(ch.codePointAt(0)!)) r += ch; else { r += '?'; replaced++; } } return r; };
  const ret = o.ret.map(clean), opt = { ...o, ret }, measure: Measure = (t, s) => font.widthOfTextAtSize(t, s);
  const { pw, ph } = pageFor(o.env, o.feed), pt = (mm: number) => mm / PT;
  for (const r of recipients.length ? recipients : [[]]) {
    const page = doc.addPage([pt(pw), pt(ph)]), L = layout(opt, r.map(clean), measure); shrunk ||= L.shrunk;
    for (const it of L.items) { const p = toPage(o.env, o.feed, it.x, it.y); page.drawText(it.text, { x: p.px, y: p.py, size: it.size, font, color: rgb(0, 0, 0), rotate: degrees(p.angle) }); }
  }
  doc.setTitle('Envelopes'); doc.setCreator('fibub.com');
  return { bytes: await doc.save(), replaced, shrunk };
}
export type { PDFFont };
