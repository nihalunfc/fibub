// Work order: totals in whole cents and the report sections for PDF, Word and image. Plain TypeScript, no DOM. #T1870
import type { Party } from '../docs/invoice';
import type { Section } from '../report';

export type Part = { desc: string; qty: string; rate: string };
export type Labour = { desc: string; hours: string; rate: string };
export type WO = {
  cur: string; company: Party; customer: Party; number: string; date: string; scheduled: string; priority: string; assigned: string; location: string;
  tasks: string; parts: Part[]; labour: Labour[]; taxName: string; taxRate: string; taxOn: 'both' | 'parts'; notes: string;
};
export const PRIORITIES = ['Low', 'Normal', 'High', 'Urgent'];
export const emptyPart = (): Part => ({ desc: '', qty: '1', rate: '' });
export const emptyLabour = (): Labour => ({ desc: '', hours: '1', rate: '' });
export const emptyWO = (): WO => {
  const d = new Date(), date = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const blank = (): Party => ({ name: '', addr: '', taxId: '', contact: '' });
  return { cur: 'USD', company: blank(), customer: blank(), number: 'WO-1001', date, scheduled: '', priority: 'Normal', assigned: '', location: '',
    tasks: '', parts: [emptyPart()], labour: [emptyLabour()], taxName: 'Tax', taxRate: '', taxOn: 'both', notes: '' };
};
const n = (s: string) => { const v = parseFloat(String(s).replace(/,/g, '')); return Number.isFinite(v) ? v : 0; };
const cents = (qty: number, rate: number) => Math.round(qty * rate * 100 + 1e-7);

export interface Totals {
  parts: { desc: string; qty: number; rate: number; amount: number }[]; labour: { desc: string; hours: number; rate: number; amount: number }[];
  partsTotal: number; labourTotal: number; subtotal: number; tax: number; total: number; negative: boolean;
}
/** Money is in whole cents. Blank lines (no price) are skipped. Tax is on parts and labour, or on parts only. */
export function woTotals(w: WO): Totals {
  const parts = w.parts.filter((p) => n(p.rate) !== 0 && n(p.qty) !== 0).map((p) => ({ desc: p.desc, qty: n(p.qty), rate: n(p.rate), amount: cents(n(p.qty), n(p.rate)) }));
  const labour = w.labour.filter((l) => n(l.rate) !== 0 && n(l.hours) !== 0).map((l) => ({ desc: l.desc, hours: n(l.hours), rate: n(l.rate), amount: cents(n(l.hours), n(l.rate)) }));
  const partsTotal = parts.reduce((a, p) => a + p.amount, 0), labourTotal = labour.reduce((a, l) => a + l.amount, 0);
  const rate = Math.max(0, n(w.taxRate));
  const tax = Math.round(((w.taxOn === 'parts' ? partsTotal : partsTotal + labourTotal) * rate) / 100 + 1e-7);
  const negative = [...w.parts.flatMap((p) => [n(p.qty), n(p.rate)]), ...w.labour.flatMap((l) => [n(l.hours), n(l.rate)]), n(w.taxRate)].some((v) => v < 0);
  return { parts, labour, partsTotal, labourTotal, subtotal: partsTotal + labourTotal, tax, total: partsTotal + labourTotal + tax, negative };
}
export function nextWoNumber(s: string): string {
  const m = s.match(/^(.*?)(\d+)(\D*)$/);
  if (!m) return s ? `${s}-2` : 'WO-1001';
  return m[1] + String(+m[2] + 1).padStart(m[2].length, '0') + m[3];
}
export const taskList = (s: string) => s.split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
const party = (p: Party) => [p.name, p.addr, p.contact].filter((x) => x.trim()).join('\n');
export const hasLines = (t: Totals) => t.parts.length + t.labour.length > 0;

/** Report sections; `fmt` turns cents into money text for the chosen currency (fmt from src/lib/docs/invoice.ts). */
export function woSections(w: WO, fmt: (cents: number, cur: string) => string): { sections: Section[]; subtitle: string; total: string } {
  const t = woTotals(w), f = (c: number) => fmt(c, w.cur);
  const sections: Section[] = [
    { title: 'Job details', facts: [['Work order', w.number || '-'], ['Date', w.date || '-'], ['Scheduled', w.scheduled || '-'], ['Priority', w.priority], ['Assigned to', w.assigned || '-']] },
    { title: 'Company', text: [party(w.company) || '-'] },
    { title: 'Customer', text: [party(w.customer) || '-'] },
  ];
  if (w.location.trim()) sections.push({ title: 'Job location', text: [w.location.trim()] });
  const tasks = taskList(w.tasks);
  if (tasks.length) sections.push({ title: 'Tasks', text: tasks.map((x, i) => `[  ] ${i + 1}. ${x}`) });
  if (t.parts.length) sections.push({ title: 'Parts and materials', table: { head: ['Item', 'Qty', 'Unit price', 'Amount'], align: ['l', 'r', 'r', 'r'], rows: t.parts.map((p) => [p.desc || '-', String(+p.qty.toFixed(4)), f(Math.round(p.rate * 100)), f(p.amount)]) } });
  if (t.labour.length) sections.push({ title: 'Labour', table: { head: ['Work', 'Hours', 'Rate per hour', 'Amount'], align: ['l', 'r', 'r', 'r'], rows: t.labour.map((l) => [l.desc || '-', String(+l.hours.toFixed(4)), f(Math.round(l.rate * 100)), f(l.amount)]) } });
  const facts: [string, string][] = [];
  if (t.parts.length) facts.push(['Parts', f(t.partsTotal)]);
  if (t.labour.length) facts.push(['Labour', f(t.labourTotal)]);
  if (t.tax) facts.push([`${w.taxName || 'Tax'} ${n(w.taxRate)}%`, f(t.tax)]);
  facts.push(['Estimated total', f(t.total)]);
  sections.push({ title: 'Totals', facts });
  if (w.notes.trim()) sections.push({ title: 'Notes', text: [w.notes.trim()] });
  sections.push({ title: 'Sign-off', text: ['Work completed by: ______________________  Date: ____________', 'Customer accepts the work: ______________________  Date: ____________'] });
  return { sections, subtitle: `Work order ${w.number || ''} · ${w.date}`, total: f(t.total) };
}
