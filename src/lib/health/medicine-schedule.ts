// Medicine schedule: turns the user's own medicine list (as prescribed) into a daily timetable and a tick-box chart.
// Never suggests, checks or changes a dose. Pure maths, no DOM; the PDF is drawn with pdf-lib, loaded only on download.
export type Food = 'any' | 'with' | 'without';
export interface Med { name: string; dose: string; mode: 'perday' | 'every'; n: number; first: string; food: Food; start: string; end: string }
export const MAX_DAYS = 90;
export const FOOD_TEXT: Record<Food, string> = { any: '', with: 'with food', without: 'on an empty stomach' };
const pad = (n: number) => String(n).padStart(2, '0');
export const toMin = (t: string) => { const m = /^(\d{1,2}):(\d{2})$/.exec((t || '').trim()); if (!m) return null; const h = +m[1], mi = +m[2]; return h < 24 && mi < 60 ? h * 60 + mi : null; };
export const fromMin = (x: number) => `${pad(Math.floor(x / 60) % 24)}:${pad(x % 60)}`;
/** Times of day for one medicine. "n times a day" spreads doses across the waking day starting at the first dose; "every N hours" steps from the first dose through one day. */
export function doseTimes(m: Med): string[] {
  const first = toMin(m.first) ?? 8 * 60;
  const n = Math.floor(m.n);
  if (!(n >= 1)) return [];
  if (m.mode === 'every') {
    if (n > 24) return [];
    const out: number[] = [];
    for (let t = first; t < first + 24 * 60; t += n * 60) out.push(t % (24 * 60));
    return out.sort((a, b) => a - b).map(fromMin);
  }
  if (n > 6) return [];
  if (n === 1) return [fromMin(first)];
  const span = n === 2 ? 12 * 60 : n === 3 ? 7 * 60 : n === 4 ? 5 * 60 : n === 5 ? 4 * 60 : 3 * 60;
  return Array.from({ length: n }, (_, i) => fromMin(first + i * span));
}
const parse = (s: string) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); if (!m) return null; const d = Date.UTC(+m[1], +m[2] - 1, +m[3]); return Number.isNaN(d) ? null : d; };
export const isoOf = (ms: number) => new Date(ms).toISOString().slice(0, 10);
/** Dates the course runs on, inclusive, at most MAX_DAYS. */
export function courseDays(m: Med): { days: string[]; error: string } {
  const a = parse(m.start), b = parse(m.end);
  if (a === null) return { days: [], error: 'Choose a start date.' };
  if (b === null) return { days: [], error: 'Choose an end date.' };
  if (b < a) return { days: [], error: 'The end date is before the start date.' };
  const total = Math.round((b - a) / 86400000) + 1;
  const days: string[] = [];
  for (let i = 0; i < Math.min(total, MAX_DAYS); i++) days.push(isoOf(a + i * 86400000));
  return { days, error: total > MAX_DAYS ? `Only the first ${MAX_DAYS} days are shown.` : '' };
}
export interface Slot { time: string; name: string; dose: string; food: Food }
/** Everything to take in one day, in time order. */
export function timetable(meds: Med[]): Slot[] {
  const out: Slot[] = [];
  for (const m of meds) { if (!m.name.trim()) continue; for (const t of doseTimes(m)) out.push({ time: t, name: m.name.trim(), dose: m.dose.trim(), food: m.food }); }
  return out.sort((x, y) => (toMin(x.time) ?? 0) - (toMin(y.time) ?? 0) || x.name.localeCompare(y.name));
}
export interface Chart { cols: { label: string; time: string; med: number }[]; rows: { date: string; cells: boolean[] }[] }
/** Tick-box chart: one row per date, one column per medicine and time. A cell is false where that medicine is not due. */
export function chart(meds: Med[]): Chart {
  const cols: Chart['cols'] = [];
  const spans: Set<string>[] = [];
  meds.forEach((m, i) => {
    if (!m.name.trim()) return;
    const { days } = courseDays(m); const set = new Set(days);
    for (const t of doseTimes(m)) { cols.push({ label: m.name.trim(), time: t, med: i }); spans.push(set); }
  });
  const all = new Set<string>(); spans.forEach((s) => s.forEach((d) => all.add(d)));
  const dates = [...all].sort().slice(0, MAX_DAYS);
  return { cols, rows: dates.map((date) => ({ date, cells: spans.map((s) => s.has(date)) })) };
}
export const fmtDate = (iso: string) => { const ms = parse(iso); if (ms === null) return iso; const d = new Date(ms); return `${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getUTCDay()]} ${d.getUTCDate()} ${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getUTCMonth()]}`; };
const q = (s: string) => `"${s.replace(/"/g, '""')}"`;
export const timetableCsv = (meds: Med[]) => ['Time,Medicine,Dose as prescribed,With food', ...timetable(meds).map((s) => [s.time, q(s.name), q(s.dose), FOOD_TEXT[s.food] || 'any'].join(','))].join('\n');
export const chartCsv = (meds: Med[]) => { const c = chart(meds); return [['Date', ...c.cols.map((x) => q(`${x.label} ${x.time}`))].join(','), ...c.rows.map((r) => [r.date, ...r.cells.map((b) => (b ? 'due' : ''))].join(','))].join('\n'); };

/** Printable PDF: the daily timetable, then the tick-box chart in landscape. */
export async function schedulePdf(meds: Med[], who: string): Promise<Uint8Array> {
  const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib');
  const { pdfSafe } = await import('../resume/pdf');
  const doc = await PDFDocument.create();
  const reg = await doc.embedFont(StandardFonts.Helvetica), bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const safe = (s: string) => pdfSafe(s).text;
  const ink = rgb(0, 0, 0), grey = rgb(0.4, 0.4, 0.4);
  let page = doc.addPage([595.28, 841.89]); let y = 790; const M = 40;
  page.drawText('Medicine schedule', { x: M, y, size: 20, font: bold, color: ink }); y -= 20;
  if (who.trim()) { page.drawText(safe(who.trim()), { x: M, y, size: 12, font: reg, color: ink }); y -= 16; }
  page.drawText('Taken as prescribed by my doctor or pharmacist. This chart does not suggest or change any dose.', { x: M, y, size: 9, font: reg, color: grey }); y -= 26;
  page.drawText('Each day', { x: M, y, size: 14, font: bold, color: ink }); y -= 18;
  for (const s of timetable(meds)) {
    if (y < 60) { page = doc.addPage([595.28, 841.89]); y = 790; }
    page.drawText(s.time, { x: M, y, size: 11, font: bold, color: ink });
    page.drawText(safe([s.name, s.dose, FOOD_TEXT[s.food]].filter(Boolean).join('  -  ')).slice(0, 90), { x: M + 55, y, size: 11, font: reg, color: ink });
    y -= 16;
  }
  const c = chart(meds);
  if (c.cols.length && c.rows.length) {
    const W = 841.89, H = 595.28; const cw = Math.min(70, (W - 2 * M - 90) / c.cols.length);
    const newPage = () => { page = doc.addPage([W, H]); let yy = H - M; page.drawText('Tick when taken', { x: M, y: yy, size: 14, font: bold, color: ink }); yy -= 24;
      c.cols.forEach((col, i) => { page.drawText(safe(col.label).slice(0, Math.floor(cw / 4.6)), { x: M + 90 + i * cw, y: yy + 10, size: 8, font: bold, color: ink }); page.drawText(col.time, { x: M + 90 + i * cw, y: yy, size: 8, font: reg, color: grey }); });
      return yy - 8; };
    y = newPage();
    for (const r of c.rows) {
      if (y < M + 20) y = newPage();
      page.drawText(fmtDate(r.date), { x: M, y: y - 10, size: 10, font: reg, color: ink });
      r.cells.forEach((due, i) => { if (due) page.drawRectangle({ x: M + 90 + i * cw, y: y - 12, width: 13, height: 13, borderColor: ink, borderWidth: 1 }); });
      page.drawLine({ start: { x: M, y: y - 16 }, end: { x: W - M, y: y - 16 }, thickness: 0.3, color: rgb(0.8, 0.8, 0.8) });
      y -= 22;
    }
  }
  return doc.save();
}
