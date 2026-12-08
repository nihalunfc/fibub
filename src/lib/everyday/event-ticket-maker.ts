// Event ticket maker: numbered admission or coat-check tickets with a tear-off stub, laid out N per page, drawn with pdf-lib. Plain TypeScript, no DOM.
export const PAPER = { a4: [210, 297], letter: [215.9, 279.4] } as const;
export type PaperId = keyof typeof PAPER;
export const SIZES = [
  { id: '150x55', name: '150 x 55 mm (5 per A4)', w: 150, h: 55 },
  { id: '120x45', name: '120 x 45 mm (6 per A4)', w: 120, h: 45 },
  { id: '5.5x2', name: '5.5 x 2 in (US, 5 per Letter)', w: 139.7, h: 50.8 },
  { id: '180x70', name: '180 x 70 mm (large, 4 per A4)', w: 180, h: 70 },
  { id: 'custom', name: 'Custom size', w: 150, h: 55 },
];
export const MAX_TICKETS = 1000, MARGIN = 8;
export type Opts = {
  w: number; h: number; paper: PaperId; stub: number; stubSide: 'left' | 'right'; accent: string; font: 'sans' | 'serif'; cut: boolean;
  event: string; kind: string; when: string; where: string; note: string; prefix: string; digits: number; stubText: string;
};

/** "007" style number: start + index, zero-padded to at least `digits` places, with an optional prefix. */
export const ticketNo = (n: number, digits: number, prefix = '') => prefix + String(n).padStart(Math.max(1, Math.min(8, Math.floor(digits) || 1)), '0');
export function numbers(start: number, count: number, digits: number, prefix = ''): string[] {
  if (!Number.isInteger(start) || start < 0 || start > 99999999 || !Number.isInteger(count) || count < 1) return [];
  return Array.from({ length: Math.min(count, MAX_TICKETS) }, (_, i) => ticketNo(start + i, digits, prefix));
}
/** Digits needed to show the highest number, so every ticket in a run has the same width. */
export const autoDigits = (start: number, count: number) => String(Math.max(0, start + Math.max(1, count) - 1)).length;

export type Grid = { cols: number; rows: number; per: number; x0: number; y0: number; w: number; h: number; pw: number; ph: number };
export function grid(w: number, h: number, paper: PaperId, stub: number, margin = MARGIN): Grid | { error: string } {
  const [pw, ph] = PAPER[paper];
  if (!(w >= 70 && h >= 30)) return { error: 'Make the ticket at least 70 mm wide and 30 mm tall.' };
  if (!(stub >= 15 && stub <= w - 40)) return { error: `The stub must be between 15 mm and ${(w - 40).toFixed(0)} mm wide so the main part keeps at least 40 mm.` };
  const cols = Math.floor((pw - 2 * margin) / w), rows = Math.floor((ph - 2 * margin) / h);
  if (cols < 1 || rows < 1) return { error: `A ticket ${w} x ${h} mm does not fit on ${paper === 'a4' ? 'A4' : 'Letter'}. Make it smaller.` };
  return { cols, rows, per: cols * rows, x0: (pw - cols * w) / 2, y0: (ph - rows * h) / 2, w, h, pw, ph };
}
export const pageCount = (n: number, per: number) => (n ? Math.ceil(n / per) : 0);

const PT = 25.4 / 72, pt = (mm: number) => mm / PT;
export const fit = (width: (s: number) => number, max: number, avail: number, min: number) => { let s = max; while (s > min && width(s) > avail) s -= 0.5; return s; };

export async function ticketsPdf(nos: string[], o: Opts): Promise<{ bytes: Uint8Array; lost: string[]; pages: number }> {
  const g = grid(o.w, o.h, o.paper, o.stub);
  if ('error' in g) throw new Error(g.error);
  const { PDFDocument, StandardFonts, rgb, degrees } = await import('pdf-lib');
  const { pdfSafe } = await import('../resume/pdf.ts');
  const doc = await PDFDocument.create(), serif = o.font === 'serif';
  const reg = await doc.embedFont(serif ? StandardFonts.TimesRoman : StandardFonts.Helvetica), bold = await doc.embedFont(serif ? StandardFonts.TimesRomanBold : StandardFonts.HelveticaBold);
  const lost = new Set<string>();
  const safe = (t: string) => { const x = pdfSafe(t); x.lost.forEach((c) => lost.add(c)); return x.text; };
  const m = /^#?([0-9a-f]{6})$/i.exec(o.accent.trim()), n = parseInt(m ? m[1] : '1f5fae', 16);
  const col = rgb((n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255), ink = rgb(0.05, 0.05, 0.05), grey = rgb(0.3, 0.3, 0.3), cutc = rgb(0.75, 0.75, 0.75);
  const W = pt(g.pw), H = pt(g.ph), tw = pt(g.w), th = pt(g.h), sw = pt(o.stub), pad = th * 0.1;
  const [event, kind, when, where, note, stubText] = [o.event, o.kind, o.when, o.where, o.note, o.stubText].map((t) => safe(t.trim()));
  let page = doc.addPage([W, H]);
  nos.slice(0, MAX_TICKETS).forEach((no, i) => {
    const k = i % g.per; if (i && k === 0) page = doc.addPage([W, H]);
    const x = pt(g.x0) + (k % g.cols) * tw, y = H - pt(g.y0) - (Math.floor(k / g.cols) + 1) * th;
    const stubX = o.stubSide === 'left' ? x : x + tw - sw, mainX = o.stubSide === 'left' ? x + sw : x, mw = tw - sw;
    if (o.cut) page.drawRectangle({ x, y, width: tw, height: th, borderColor: cutc, borderWidth: 0.5 });
    const perfX = o.stubSide === 'left' ? x + sw : x + tw - sw;
    page.drawLine({ start: { x: perfX, y }, end: { x: perfX, y: y + th }, thickness: 0.8, color: rgb(0.45, 0.45, 0.45), dashArray: [3, 3] });
    page.drawRectangle({ x: mainX, y: y + th - th * 0.09, width: mw, height: th * 0.09, color: col });
    // Main part
    const mx = mainX + pad, avail = mw - 2 * pad;
    let ty = y + th - th * 0.09 - pad;
    const line = (t: string, f: typeof reg, max: number, min: number, c: typeof ink, gap: number) => {
      if (!t) return; const s = fit((z) => f.widthOfTextAtSize(t, z), max, avail, min); ty -= s * 0.9; page.drawText(t, { x: mx, y: ty, size: s, font: f, color: c }); ty -= gap;
    };
    line(event, bold, Math.min(th * 0.4, 30), 8, ink, th * 0.04);
    line(kind, bold, Math.min(th * 0.2, 16), 7, col, th * 0.06);
    line(when, reg, Math.min(th * 0.17, 13), 6, ink, th * 0.02);
    line(where, reg, Math.min(th * 0.17, 13), 6, ink, th * 0.02);
    if (note) { const s = fit((z) => reg.widthOfTextAtSize(note, z), 9, avail - pt(0), 5); page.drawText(note, { x: mx, y: y + pad, size: s, font: reg, color: grey }); }
    const nlabel = 'No. ' + no, ns = fit((z) => bold.widthOfTextAtSize(nlabel, z), Math.min(th * 0.28, 24), mw * 0.4, 8);
    page.drawText(nlabel, { x: mainX + mw - pad - bold.widthOfTextAtSize(nlabel, ns), y: y + pad, size: ns, font: bold, color: ink });
    // Stub: number across, label and number turned upright along the stub
    const sx = stubX + sw / 2, ss = fit((z) => bold.widthOfTextAtSize(no, z), Math.min(sw * 0.45, 26), th - 2 * pad, 8);
    page.drawText(no, { x: sx + ss * 0.35, y: y + pad, size: ss, font: bold, color: ink, rotate: degrees(90) });
    if (stubText) { const ts = fit((z) => reg.widthOfTextAtSize(stubText, z), 9, th - 2 * pad - bold.widthOfTextAtSize(no, ss) - 6, 5); page.drawText(stubText, { x: sx - ts * 0.9, y: y + pad + bold.widthOfTextAtSize(no, ss) + 6, size: ts, font: reg, color: grey, rotate: degrees(90) }); }
  });
  if (!nos.length) page.drawText('No tickets', { x: 40, y: H - 60, size: 14, font: reg });
  return { bytes: await doc.save(), lost: [...lost], pages: doc.getPageCount() };
}
