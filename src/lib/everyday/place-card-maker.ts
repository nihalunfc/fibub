// Place card maker: guest list parsing, a grid of folded tent cards on A4 / Letter, and a PDF drawn with pdf-lib. Plain TypeScript, no DOM.
export type Guest = { name: string; extra: string };
export const PAPER = { a4: [210, 297], letter: [215.9, 279.4] } as const;
export type PaperId = keyof typeof PAPER;
/** Folded size (what the guest sees). The flat card is the same width and twice the height. */
export const SIZES = [
  { id: '90x45', name: '90 x 45 mm folded (6 per A4)', w: 90, h: 45 },
  { id: '100x55', name: '100 x 55 mm folded (2 per A4)', w: 100, h: 55 },
  { id: '3.5x2', name: '3.5 x 2 in folded (US, 6 per Letter)', w: 88.9, h: 50.8 },
  { id: '120x60', name: '120 x 60 mm folded (large, 2 per A4)', w: 120, h: 60 },
  { id: 'custom', name: 'Custom size', w: 90, h: 45 },
];
export const MAX_CARDS = 300, MARGIN = 8;
export type Opts = { w: number; h: number; paper: PaperId; accent: string; font: 'sans' | 'serif'; both: boolean; cut: boolean; rule: boolean };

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
/** "Name, Table 4, Vegetarian": the first column is the name; the other columns are joined with a middle dot on the second line.
 *  A first row with a "name" heading is skipped; if it has "table"/"seat"/"meal" headings a bare number like 4 becomes "Table 4". */
export function parseGuests(text: string, line2 = ''): Guest[] {
  const rows = csvRows(text);
  if (!rows.length) return [];
  let ni = 0; let heads: string[] = [];
  const h = rows[0].map((x) => x.toLowerCase());
  if (h.includes('name') || h.includes('guest') || h.includes('full name')) {
    ni = Math.max(h.indexOf('name'), h.indexOf('guest'), h.indexOf('full name')); heads = h; rows.shift();
  }
  return rows.map((r) => {
    const parts = r.map((c, i) => ({ c: c.trim(), i })).filter((x) => x.i !== ni && x.c);
    const extra = parts.map((x) => (heads[x.i] === 'table' && /^\d+$/.test(x.c) ? `Table ${x.c}` : x.c)).join(' · ');
    return { name: (r[ni] ?? '').trim(), extra: extra || line2.trim() };
  }).filter((g) => g.name);
}

export type Grid = { cols: number; rows: number; per: number; x0: number; y0: number; cw: number; ch: number; pw: number; ph: number };
/** How many flat cards (w wide, 2h tall) fit on a sheet with a margin for the printer. */
export function grid(w: number, h: number, paper: PaperId, margin = MARGIN): Grid | { error: string } {
  const [pw, ph] = PAPER[paper];
  if (!(w >= 40 && h >= 20)) return { error: 'Make the folded card at least 40 mm wide and 20 mm tall.' };
  const ch = 2 * h, cols = Math.floor((pw - 2 * margin) / w), rows = Math.floor((ph - 2 * margin) / ch);
  if (cols < 1 || rows < 1) return { error: `A card ${w} x ${h} mm folded (${w} x ${ch} mm flat) does not fit on ${paper === 'a4' ? 'A4' : 'Letter'}. Make it smaller.` };
  return { cols, rows, per: cols * rows, x0: (pw - cols * w) / 2, y0: (ph - rows * ch) / 2, cw: w, ch, pw, ph };
}
export const sheetCount = (n: number, per: number) => (n ? Math.ceil(n / per) : 0);

const PT = 25.4 / 72, pt = (mm: number) => mm / PT;
const hexRgb = async (hex: string) => { const { rgb } = await import('pdf-lib'); const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim()); const n = parseInt(m ? m[1] : '1f5fae', 16); return rgb((n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255); };

/** Biggest font size (pt) at or under max that fits the width, never under min. */
export const fit = (width: (s: number) => number, max: number, avail: number, min: number) => { let s = max; while (s > min && width(s) > avail) s -= 0.5; return s; };

export async function cardsPdf(guests: Guest[], o: Opts): Promise<{ bytes: Uint8Array; lost: string[]; pages: number }> {
  const g = grid(o.w, o.h, o.paper);
  if ('error' in g) throw new Error(g.error);
  const { PDFDocument, StandardFonts, rgb, degrees } = await import('pdf-lib');
  const { pdfSafe } = await import('../resume/pdf.ts');
  const doc = await PDFDocument.create(), serif = o.font === 'serif';
  const reg = await doc.embedFont(serif ? StandardFonts.TimesRoman : StandardFonts.Helvetica), bold = await doc.embedFont(serif ? StandardFonts.TimesRomanBold : StandardFonts.HelveticaBold);
  const lost = new Set<string>();
  const safe = (t: string) => { const x = pdfSafe(t); x.lost.forEach((c) => lost.add(c)); return x.text; };
  const col = await hexRgb(o.accent), ink = rgb(0.05, 0.05, 0.05), grey = rgb(0.3, 0.3, 0.3), cutc = rgb(0.75, 0.75, 0.75);
  const W = pt(g.pw), H = pt(g.ph), cw = pt(g.cw), hh = pt(o.h);
  let page = doc.addPage([W, H]);
  guests.slice(0, MAX_CARDS).forEach((p, i) => {
    const k = i % g.per; if (i && k === 0) page = doc.addPage([W, H]);
    const x = pt(g.x0) + (k % g.cols) * cw, yTop = H - pt(g.y0) - Math.floor(k / g.cols) * hh * 2, yFold = yTop - hh, yBot = yTop - 2 * hh;
    if (o.cut) page.drawRectangle({ x, y: yBot, width: cw, height: hh * 2, borderColor: cutc, borderWidth: 0.5 });
    page.drawLine({ start: { x, y: yFold }, end: { x: x + cw, y: yFold }, thickness: 0.6, color: rgb(0.5, 0.5, 0.5), dashArray: [3, 3] });
    const extra = safe(p.extra), maxW = cw * 0.86;
    // A long name that would shrink below 18 pt is split over two lines at the space nearest the middle.
    let nameLines = [safe(p.name)];
    const one = fit((s) => bold.widthOfTextAtSize(nameLines[0], s), Math.min(hh * 0.5, 40), maxW, 7);
    if (one < 18 && nameLines[0].includes(' ')) {
      const t = nameLines[0], mid = t.length / 2; let best = -1;
      for (let i = 0; i < t.length; i++) if (t[i] === ' ' && (best < 0 || Math.abs(i - mid) < Math.abs(best - mid))) best = i;
      nameLines = [t.slice(0, best), t.slice(best + 1)];
    }
    const ns = Math.min(one, fit((s) => Math.max(...nameLines.map((l) => bold.widthOfTextAtSize(l, s))), Math.min(hh * (nameLines.length > 1 ? 0.32 : 0.5), 40), maxW, 7)), es = fit((s) => reg.widthOfTextAtSize(extra, s), Math.min(hh * 0.22, 15), maxW, 6);
    const nl = nameLines.length;
    // The lower half faces the guest; the upper half is drawn turned 180 degrees about its own centre so the card reads right from both sides.
    const draw = (flip: boolean) => {
      const cy = flip ? yTop - hh / 2 : yBot + hh / 2, cx = x + cw / 2, sg = flip ? -1 : 1;
      const put = (t: string, f: typeof reg, size: number, d: number, c: typeof ink) => {
        const w = f.widthOfTextAtSize(t, size);
        page.drawText(t, { x: flip ? cx + w / 2 : cx - w / 2, y: cy + sg * d, size, font: f, color: c, rotate: degrees(flip ? 180 : 0) });
      };
      nameLines.forEach((l, i) => put(l, bold, ns, (extra ? hh * 0.12 : -ns * 0.3 + (nl > 1 ? ns * 0.55 : 0)) + (nl > 1 ? ns * 0.55 : 0) - i * ns * 1.1, ink));
      if (extra) put(extra, reg, es, -hh * 0.2, grey);
      if (o.rule) { const rw = cw * 0.3; page.drawRectangle({ x: cx - rw / 2, y: cy + sg * -hh * 0.32, width: rw, height: 1.5, color: col }); }
    };
    draw(false); if (o.both) draw(true);
  });
  if (!guests.length) page.drawText('No cards', { x: 40, y: H - 60, size: 14, font: reg });
  return { bytes: await doc.save(), lost: [...lost], pages: doc.getPageCount() };
}
