// Sitter info sheet: turns the form into sections (for the page, print, copy and PDF). No DOM; the PDF loads pdf-lib on demand.
import { pdfSafe } from '../resume/pdf';
export type Mode = 'baby' | 'pet' | 'house';
export interface Contact { label: string; name: string; phone: string }
export interface Dependent { name: string; age: string; health: string; routine: string }
export interface Sheet { mode: Mode; family: string; address: string; dates: string; sitter: string; emergency: string; contacts: Contact[]; dependents: Dependent[]; routine: string; house: string; rules: string; notes: string }
export interface Item { k?: string; v: string }
export interface Section { title: string; items: Item[] }

export const MODE_TEXT: Record<Mode, { title: string; who: string; whoOne: string; age: string; health: string; routine: string; routineHint: string; rulesHint: string; labels: string[] }> = {
  baby: { title: 'Babysitter information', who: 'Children', whoOne: 'Child', age: 'Age', health: 'Allergies and medicines', routine: 'Routine for this child', routineHint: 'Meals and snacks, naps, bath, bedtime, comfort items.', rulesHint: 'Screen time, snacks, who may visit, where they may play.', labels: ['Parent or guardian 1', 'Parent or guardian 2', 'Neighbour or relative', 'Family doctor'] },
  pet: { title: 'Pet sitter information', who: 'Pets', whoOne: 'Pet', age: 'Age or breed', health: 'Health, allergies and medicines', routine: 'Feeding and walks', routineHint: 'Food amount and times, walks, toilet breaks, medicine times.', rulesHint: 'Off-limits rooms, treats, other animals, what to do if they hide or escape.', labels: ['Owner 1', 'Owner 2', 'Neighbour or relative', 'Vet'] },
  house: { title: 'House sitter information', who: 'Household', whoOne: 'Person or pet', age: 'Age', health: 'Health notes', routine: 'Daily routine', routineHint: 'Bins day, watering plants, mail, lights.', rulesHint: 'Visitors, parking, quiet hours, what to leave alone.', labels: ['Home owner 1', 'Home owner 2', 'Neighbour or relative', 'Plumber or electrician'] },
};
export function blankSheet(mode: Mode = 'baby'): Sheet {
  return { mode, family: '', address: '', dates: '', sitter: '', emergency: '', contacts: MODE_TEXT[mode].labels.map((label) => ({ label, name: '', phone: '' })), dependents: [{ name: '', age: '', health: '', routine: '' }], routine: '', house: '', rules: '', notes: '' };
}
const t = (s: string) => (s || '').trim();
export function sections(s: Sheet): Section[] {
  const M = MODE_TEXT[s.mode]; const out: Section[] = [];
  const top: Item[] = [];
  if (t(s.family)) top.push({ k: 'Family or owner', v: t(s.family) });
  if (t(s.sitter)) top.push({ k: 'Sitter', v: t(s.sitter) });
  if (t(s.address)) top.push({ k: 'Address', v: t(s.address) });
  if (t(s.dates)) top.push({ k: 'Dates and times', v: t(s.dates) });
  if (top.length) out.push({ title: 'About this visit', items: top });
  const em: Item[] = [];
  if (t(s.emergency)) em.push({ k: 'Emergency number', v: t(s.emergency) });
  for (const c of s.contacts) if (t(c.name) || t(c.phone)) em.push({ k: t(c.label) || 'Contact', v: [t(c.name), t(c.phone)].filter(Boolean).join(', ') });
  if (em.length) out.push({ title: 'Emergency and contacts', items: em });
  const dep: Item[] = [];
  for (const d of s.dependents) if (t(d.name) || t(d.health) || t(d.routine)) {
    dep.push({ k: t(d.name) ? t(d.name) + (t(d.age) ? ` (${t(d.age)})` : '') : M.whoOne, v: [t(d.health) ? `${M.health}: ${t(d.health)}` : '', t(d.routine)].filter(Boolean).join('. ') || '-' });
  }
  if (dep.length) out.push({ title: M.who, items: dep });
  if (t(s.routine)) out.push({ title: M.routine.startsWith('Routine for') ? 'Routine' : M.routine, items: [{ v: t(s.routine) }] });
  if (t(s.house)) out.push({ title: 'House notes', items: [{ v: t(s.house) }] });
  if (t(s.rules)) out.push({ title: 'House rules', items: [{ v: t(s.rules) }] });
  if (t(s.notes)) out.push({ title: 'Anything else', items: [{ v: t(s.notes) }] });
  return out;
}
export const sheetTitle = (s: Sheet) => MODE_TEXT[s.mode].title;
export function sheetText(s: Sheet): string {
  return [sheetTitle(s).toUpperCase(), ...sections(s).map((x) => `\n${x.title}\n` + x.items.map((i) => (i.k ? `${i.k}: ` : '') + i.v).join('\n'))].join('\n').trim();
}
export function wrap(text: string, width: number, measure: (s: string) => number): string[] {
  const out: string[] = [];
  for (const para of text.split(/\r?\n/)) {
    let line = '';
    for (const w of para.split(/\s+/).filter(Boolean)) {
      let word = w;
      while (measure(word) > width) { let n = word.length; while (n > 1 && measure(word.slice(0, n)) > width) n--; if (line) { out.push(line); line = ''; } out.push(word.slice(0, n)); word = word.slice(n); }
      const tryLine = line ? line + ' ' + word : word;
      if (measure(tryLine) <= width) line = tryLine; else { if (line) out.push(line); line = word; }
    }
    out.push(line);
  }
  return out;
}
export async function sheetPdf(s: Sheet, paper: 'letter' | 'a4'): Promise<{ bytes: Uint8Array; lost: string[]; pages: number }> {
  const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib');
  const doc = await PDFDocument.create(); const reg = await doc.embedFont(StandardFonts.Helvetica), bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const [W, H] = paper === 'a4' ? [595.28, 841.89] : [612, 792]; const M = 48, width = W - M * 2;
  const lost = new Set<string>(); const safe = (x: string) => { const r = pdfSafe(x); r.lost.forEach((c) => lost.add(c)); return r.text; };
  let page = doc.addPage([W, H]), y = H - M; const ink = rgb(0.05, 0.05, 0.05), line = rgb(0.7, 0.7, 0.7);
  const need = (h: number) => { if (y - h < M) { page = doc.addPage([W, H]); y = H - M; } };
  page.drawText(safe(sheetTitle(s)), { x: M, y: y - 20, size: 20, font: bold, color: ink }); y -= 34;
  for (const sec of sections(s)) {
    need(48); y -= 8; page.drawText(safe(sec.title), { x: M, y: y - 12, size: 13, font: bold, color: ink }); y -= 16;
    page.drawLine({ start: { x: M, y }, end: { x: W - M, y }, thickness: 0.8, color: line }); y -= 6;
    for (const it of sec.items) {
      const key = it.k ? safe(it.k) + ': ' : ''; const kw = key ? bold.widthOfTextAtSize(key, 11) : 0;
      const lines = wrap(safe(it.v), width - kw, (x) => reg.widthOfTextAtSize(x, 11));
      lines.forEach((ln, i) => { need(15); if (i === 0 && key) page.drawText(key, { x: M, y: y - 11, size: 11, font: bold, color: ink }); page.drawText(ln, { x: M + kw, y: y - 11, size: 11, font: reg, color: ink }); y -= 15; });
      y -= 3;
    }
  }
  page.drawText('Made with fibub.com. Made on this device; nothing was uploaded.', { x: M, y: 24, size: 8, font: reg, color: rgb(0.4, 0.4, 0.4) });
  return { bytes: await doc.save(), lost: [...lost], pages: doc.getPageCount() };
}
