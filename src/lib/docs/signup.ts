// Sign-up sheet maker: row labels (time slots or items), a plain-text table and a PDF drawn with pdf-lib.
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { pdfSafe } from '../resume/pdf';

export type Sheet = { title: string; note: string; mode: 'slots' | 'items'; start: string; end: string; len: number; items: string; spots: number; extra: number; cols: string[]; paper: 'a4' | 'letter' };

const toMin = (t: string) => { const m = /^(\d{1,2}):(\d{2})/.exec(t); return m ? +m[1] * 60 + +m[2] : -1; };
const hhmm = (m: number) => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
export const MAX_ROWS = 300;

/** The first column: one label per row. Several spots per slot repeat the label. Returns an error text when the inputs do not make a sheet. */
export function rowLabels(s: Sheet): { labels: string[]; error: string } {
  let base: string[] = [];
  if (s.mode === 'slots') {
    const a = toMin(s.start), b = toMin(s.end), len = Math.round(s.len);
    if (a < 0 || b < 0) return { labels: [], error: 'Pick a start and an end time.' };
    if (b <= a) return { labels: [], error: 'The end time must be after the start time.' };
    if (!(len >= 1)) return { labels: [], error: 'Slot length must be at least 1 minute.' };
    for (let t = a; t < b; t += len) base.push(`${hhmm(t)} to ${hhmm(Math.min(t + len, b))}`);
  } else {
    base = s.items.split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
    if (!base.length) return { labels: [], error: 'Type at least one item, one per line.' };
  }
  const spots = Math.max(1, Math.round(s.spots) || 1);
  const labels: string[] = [];
  for (const l of base) for (let i = 0; i < spots; i++) labels.push(l);
  for (let i = 0; i < Math.max(0, Math.round(s.extra) || 0); i++) labels.push('');
  if (labels.length > MAX_ROWS) return { labels: [], error: `That makes ${labels.length} rows; the most is ${MAX_ROWS}. Use a longer slot or fewer spots.` };
  return { labels, error: '' };
}

export const firstHead = (s: Sheet) => (s.mode === 'slots' ? 'Time' : 'Item');

/** Tab-separated table that pastes into a spreadsheet. */
export function toTable(s: Sheet): string {
  const { labels } = rowLabels(s);
  const head = [firstHead(s), ...s.cols];
  return [head, ...labels.map((l) => [l, ...s.cols.map(() => '')])].map((r) => r.join('\t')).join('\n');
}

export async function signupPdf(s: Sheet): Promise<{ bytes: Uint8Array; lost: string[] }> {
  const { labels } = rowLabels(s);
  const doc = await PDFDocument.create();
  const reg = await doc.embedFont(StandardFonts.Helvetica), bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const lost = new Set<string>();
  const safe = (t: string) => { const x = pdfSafe(t); x.lost.forEach((c) => lost.add(c)); return x.text; };
  const [W, H] = s.paper === 'letter' ? [612, 792] : [595.28, 841.89];
  const M = 40, tw = W - M * 2, rowH = 26, ink = rgb(0.05, 0.05, 0.05), line = rgb(0.6, 0.6, 0.6);
  const heads = [firstHead(s), ...s.cols];
  const firstW = s.mode === 'slots' ? 100 : Math.min(190, Math.max(110, tw * 0.28));
  const rest = Math.max(1, s.cols.length), cw = (tw - firstW) / rest;
  const widths = [firstW, ...s.cols.map(() => cw)];
  let page = doc.addPage([W, H]), y = H - M;
  const fit = (t: string, f: typeof reg, size: number, w: number) => { let x = safe(t); while (x.length > 1 && f.widthOfTextAtSize(x, size) > w - 8) x = x.slice(0, -1); return x; };
  const header = (first: boolean) => {
    if (first) {
      page.drawText(fit(s.title || 'Sign-up sheet', bold, 20, tw), { x: M, y: y - 18, size: 20, font: bold, color: ink }); y -= 30;
      if (s.note.trim()) for (const ln of safe(s.note).split(/\r?\n/).slice(0, 4)) { page.drawText(fit(ln, reg, 11, tw), { x: M, y: y - 12, size: 11, font: reg, color: ink }); y -= 15; }
      y -= 8;
    }
    let x = M;
    heads.forEach((h, i) => { page.drawRectangle({ x, y: y - rowH, width: widths[i], height: rowH, borderColor: line, borderWidth: 0.8, color: rgb(0.93, 0.93, 0.93) }); page.drawText(fit(h, bold, 11, widths[i]), { x: x + 4, y: y - 17, size: 11, font: bold, color: ink }); x += widths[i]; });
    y -= rowH;
  };
  header(true);
  for (const l of labels) {
    if (y - rowH < M + 20) { page = doc.addPage([W, H]); y = H - M; header(false); }
    let x = M;
    widths.forEach((w, i) => { page.drawRectangle({ x, y: y - rowH, width: w, height: rowH, borderColor: line, borderWidth: 0.8 }); if (i === 0 && l) page.drawText(fit(l, reg, 11, w), { x: x + 4, y: y - 17, size: 11, font: reg, color: ink }); x += w; });
    y -= rowH;
  }
  page.drawText('fibub.com', { x: M, y: 20, size: 8, font: reg, color: line });
  return { bytes: await doc.save(), lost: [...lost] };
}
