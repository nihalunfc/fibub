// Recipe card maker: lays a recipe out on a card (4x6 in, 3x5 in, A6 or a full page) and writes the PDF. No DOM; pdf-lib loads on demand.
import { pdfSafe } from '../resume/pdf';
export interface Recipe { title: string; from: string; serves: string; prep: string; cook: string; ingredients: string; steps: string; notes: string }
export type CardSize = '4x6' | '3x5' | 'a6' | 'letter' | 'a4';
export const SIZES: Record<CardSize, { name: string; w: number; h: number; card: boolean }> = {
  '4x6': { name: '4 x 6 inch card', w: 288, h: 432, card: true }, '3x5': { name: '3 x 5 inch card', w: 216, h: 360, card: true }, a6: { name: 'A6 card (105 x 148 mm)', w: 297.64, h: 419.53, card: true },
  letter: { name: 'Full page, US Letter', w: 612, h: 792, card: false }, a4: { name: 'Full page, A4', w: 595.28, h: 841.89, card: false },
};
export interface Parsed { ingredients: string[]; steps: string[] }
export const clean = (s: string) => s.trim().replace(/\s+/g, ' ');
export function parseRecipe(r: Recipe): Parsed {
  const lines = (s: string) => s.split(/\r?\n/).map(clean).filter(Boolean);
  return { ingredients: lines(r.ingredients).map((l) => l.replace(/^([-*•●]|\[\s?\])\s*/, '')), steps: lines(r.steps).map((l) => l.replace(/^(step\s*)?\d+\s*[.):-]\s*/i, '')) };
}
export function metaLine(r: Recipe): string {
  const p: string[] = []; if (clean(r.serves)) p.push('Serves ' + clean(r.serves)); if (clean(r.prep)) p.push('Prep ' + clean(r.prep)); if (clean(r.cook)) p.push('Cook ' + clean(r.cook)); return p.join('  |  ');
}
export type Measure = (text: string, size: number, bold: boolean) => number;
export function wrapLine(text: string, width: number, size: number, bold: boolean, m: Measure): string[] {
  const out: string[] = []; let line = '';
  for (let w of text.split(' ').filter(Boolean)) {
    while (m(w, size, bold) > width && w.length > 1) { let n = w.length; while (n > 1 && m(w.slice(0, n), size, bold) > width) n--; if (line) { out.push(line); line = ''; } out.push(w.slice(0, n)); w = w.slice(n); }
    const t = line ? line + ' ' + w : w;
    if (m(t, size, bold) <= width) line = t; else { if (line) out.push(line); line = w; }
  }
  if (line) out.push(line); return out;
}
const lh = (size: number) => size * 1.28;
export interface MLine { text: string; bold?: boolean; italic?: boolean; x: number; size: number; before: number; mark?: string }
export interface Layout { pages: { header: MLine[]; cols: MLine[][] }[]; fontSize: number; cols: 1 | 2; fits: boolean }
export function layout(r: Recipe, size: CardSize, landscape: boolean, m: Measure): Layout {
  const S = SIZES[size]; const W = landscape ? S.h : S.w, H = landscape ? S.w : S.h; const M = S.card ? 18 : 40; const cw = W - M * 2, ch = H - M * 2 - 8;
  const P = parseRecipe(r); const two = landscape && S.card;
  const maxF = S.card ? 11 : 13;
  let last: Layout | null = null;
  for (let fs = maxF; fs >= 6.5; fs -= 0.5) {
    const header: MLine[] = [];
    const tsz = Math.min(fs * 1.7, S.card ? 17 : 24);
    wrapLine(clean(r.title) || 'Untitled recipe', cw, tsz, true, m).forEach((t) => header.push({ text: t, bold: true, x: 0, size: tsz, before: header.length ? 0 : 0 }));
    const meta = metaLine(r); if (meta) wrapLine(meta, cw, fs * 0.9, false, m).forEach((t) => header.push({ text: t, x: 0, size: fs * 0.9, before: 2 }));
    if (clean(r.from)) wrapLine('From ' + clean(r.from), cw, fs * 0.9, false, m).forEach((t) => header.push({ text: t, italic: true, x: 0, size: fs * 0.9, before: 0 }));
    const hh = header.reduce((a, l) => a + lh(l.size) + l.before, 0) + 6;
    const colW = two ? [cw * 0.38 - 6, cw * 0.62 - 6] : [cw];
    const mk = (items: string[], numbered: boolean, w: number, head: string): MLine[] => {
      if (!items.length) return [];
      const out: MLine[] = [{ text: head, bold: true, x: 0, size: fs * 1.15, before: 0 }];
      const mark = (i: number) => (numbered ? `${i + 1}.` : '•'); const ind = Math.max(m(numbered ? `${items.length}. ` : '• ', fs, false), fs);
      items.forEach((t, i) => { wrapLine(t, w - ind, fs, false, m).forEach((ln, k) => out.push({ text: ln, x: ind, size: fs, before: k ? 0 : fs * 0.25, mark: k ? undefined : mark(i) })); });
      return out;
    };
    const notes: MLine[] = clean(r.notes) ? [{ text: 'Notes', bold: true, x: 0, size: fs * 1.15, before: fs * 0.5 }, ...wrapLine(clean(r.notes), colW[two ? 1 : 0], fs, false, m).map((t) => ({ text: t, x: 0, size: fs, before: 0 }))] : [];
    const ing = mk(P.ingredients, false, colW[0], 'Ingredients'), stp = mk(P.steps, true, colW[two ? 1 : 0], 'Method');
    const cols: MLine[][] = two ? [ing, [...stp, ...notes]] : [[...ing, ...(ing.length && stp.length ? [{ text: '', x: 0, size: fs * 0.4, before: 0 } as MLine] : []), ...stp, ...notes]];
    const paginate = (lines: MLine[]) => { const pages: MLine[][] = [[]]; let y = 0; let cap = ch - hh; for (const l of lines) { const h = lh(l.size) + l.before; if (y + h > cap && pages[pages.length - 1].length) { pages.push([]); y = 0; cap = ch; } pages[pages.length - 1].push(l); y += h; } return pages; };
    const pc = cols.map(paginate); const n = Math.max(1, ...pc.map((p) => p.length));
    const lay: Layout = { pages: Array.from({ length: n }, (_, i) => ({ header: i === 0 ? header : [], cols: pc.map((p) => p[i] || []) })), fontSize: fs, cols: two ? 2 : 1, fits: n === 1 };
    last = lay; if (lay.fits) return lay;
  }
  return last!;
}
export interface CardResult { bytes: Uint8Array; pages: number; fontSize: number; fits: boolean; lost: string[] }
export async function cardPdf(r: Recipe, size: CardSize, landscape: boolean): Promise<CardResult> {
  const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib');
  const doc = await PDFDocument.create(); const reg = await doc.embedFont(StandardFonts.Helvetica), bold = await doc.embedFont(StandardFonts.HelveticaBold), ital = await doc.embedFont(StandardFonts.HelveticaOblique);
  const lost = new Set<string>(); const safeR: Recipe = { ...r }; for (const k of Object.keys(r) as (keyof Recipe)[]) { safeR[k] = r[k].split(/\r?\n/).map((ln) => { const x = pdfSafe(ln); x.lost.forEach((c) => lost.add(c)); return x.text; }).join('\n'); }
  const m: Measure = (t, s, b) => (b ? bold : reg).widthOfTextAtSize(t, s);
  const lay = layout(safeR, size, landscape, m); const S = SIZES[size]; const W = landscape ? S.h : S.w, H = landscape ? S.w : S.h; const M = S.card ? 18 : 40; const cw = W - M * 2;
  const ink = rgb(0.05, 0.05, 0.05);
  lay.pages.forEach((pg, pi) => {
    const page = doc.addPage([W, H]); let y = H - M;
    page.drawRectangle({ x: 5, y: 5, width: W - 10, height: H - 10, borderColor: rgb(0.6, 0.6, 0.6), borderWidth: 0.6 });
    for (const l of pg.header) { y -= l.before; y -= lh(l.size) * 0.85; page.drawText(l.text, { x: M, y, size: l.size, font: l.bold ? bold : l.italic ? ital : reg, color: ink }); y -= lh(l.size) * 0.15; }
    if (pg.header.length) { y -= 3; page.drawLine({ start: { x: M, y }, end: { x: M + cw, y }, thickness: 0.8, color: ink }); y -= 3; }
    const top = y; const xs = lay.cols === 2 ? [M, M + cw * 0.38 + 6] : [M];
    pg.cols.forEach((col, ci) => { let cy = top; for (const l of col) { cy -= l.before; cy -= lh(l.size) * 0.85; if (l.mark) page.drawText(l.mark, { x: xs[ci], y: cy, size: l.size, font: reg, color: ink }); if (l.text) page.drawText(l.text, { x: xs[ci] + l.x, y: cy, size: l.size, font: l.bold ? bold : l.italic ? ital : reg, color: ink }); cy -= lh(l.size) * 0.15; } });
    if (lay.pages.length > 1) page.drawText(`${pi + 1} of ${lay.pages.length}`, { x: W - M - 28, y: 9, size: 7, font: reg, color: rgb(0.4, 0.4, 0.4) });
  });
  return { bytes: await doc.save(), pages: lay.pages.length, fontSize: lay.fontSize, fits: lay.fits, lost: [...lost] };
}
export function recipeText(r: Recipe): string {
  const P = parseRecipe(r); const L = [clean(r.title) || 'Untitled recipe']; const meta = metaLine(r).replace(/  \|  /g, ' | '); if (meta) L.push(meta); if (clean(r.from)) L.push('From ' + clean(r.from));
  if (P.ingredients.length) L.push('', 'Ingredients', ...P.ingredients.map((i) => '- ' + i)); if (P.steps.length) L.push('', 'Method', ...P.steps.map((s, i) => `${i + 1}. ${s}`)); if (clean(r.notes)) L.push('', 'Notes', clean(r.notes));
  return L.join('\n');
}
