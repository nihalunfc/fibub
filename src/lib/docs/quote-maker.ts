// Quote / estimate: labour (hours x rate) and materials (qty x unit price), tax, discount, deposit, valid-until date.
import { addDays, calc, emptyInv, emptyItem, fmt, nextNumber, type Item, type Party } from './invoice';
import type { Section } from '../report';

export type Quote = {
  cur: string; seller: Party; client: Party; number: string; date: string; validDays: string; job: string;
  taxName: string; taxRate: string; disc: string; depositPct: string; notes: string; labour: Item[]; materials: Item[];
};
export const emptyQuote = (): Quote => {
  const b = emptyInv();
  return { cur: 'USD', seller: b.seller, client: b.buyer, number: 'Q-1001', date: b.date, validDays: '30', job: '',
    taxName: 'Tax', taxRate: '', disc: '', depositPct: '', notes: 'Prices are an estimate for the work described. Extra work is quoted separately.',
    labour: [emptyItem()], materials: [emptyItem()] };
};
const n = (s: string) => { const v = parseFloat(String(s).replace(/,/g, '')); return Number.isFinite(v) ? v : 0; };
const group = (q: Quote, items: Item[]) => { const inv = emptyInv(); inv.cur = q.cur; inv.items = items; return calc(inv); };

/** Totals in whole cents. Tax is worked out after the discount; the deposit is a share of the total. */
export function quoteTotals(q: Quote) {
  const inv = emptyInv();
  inv.cur = q.cur; inv.items = [...q.labour, ...q.materials]; inv.discKind = 'pct'; inv.disc = q.disc;
  inv.taxMode = n(q.taxRate) > 0 ? 'one' : 'none'; inv.taxName = q.taxName; inv.taxRate = q.taxRate;
  const c = calc(inv);
  const tax = c.taxes.reduce((a, t) => a + t.cents, 0);
  const total = c.subtotal - c.discount + tax;
  const pct = Math.max(0, Math.min(100, n(q.depositPct)));
  const deposit = Math.round((total * pct) / 100);
  return { ...c, tax, total, labourSub: group(q, q.labour).subtotal, labourLines: group(q, q.labour).lines.length, materialsSub: group(q, q.materials).subtotal, deposit, balance: total - deposit,
    validUntil: n(q.validDays) > 0 ? addDays(q.date, Math.floor(n(q.validDays))) : '' };
}
export const nextQuoteNumber = nextNumber;
const party = (p: Party) => [p.name, p.addr, p.contact].filter((x) => x.trim()).join('\n');

export function quoteSections(q: Quote): { sections: Section[]; subtitle: string; total: string } {
  const t = quoteTotals(q), f = (c: number) => fmt(c, q.cur);
  const rows = (items: Item[], label: string) => { const g = group(q, items); return g.lines.map((l) => [label, l.desc || '-', String(+l.qty.toFixed(4)), f(Math.round(l.rate * 100)), f(l.amount)]); };
  const sections: Section[] = [
    { title: 'Quote details', facts: [['Quote number', q.number || '-'], ['Date', q.date || '-'], ['Valid until', t.validUntil || '-'], ...(q.job.trim() ? [['Job', q.job.trim()] as [string, string]] : [])] },
    { title: 'From', text: [party(q.seller) || '-'] },
    { title: 'Prepared for', text: [party(q.client) || '-'] },
    { title: 'Work and materials', table: { head: ['Type', 'Description', 'Qty / hours', 'Rate / unit price', 'Amount'], align: ['l', 'l', 'r', 'r', 'r'], rows: [...rows(q.labour, 'Labour'), ...rows(q.materials, 'Materials')] } },
  ];
  const facts: [string, string][] = [['Labour', f(t.labourSub)], ['Materials', f(t.materialsSub)], ['Subtotal', f(t.subtotal)]];
  if (t.discount) facts.push(['Discount', '-' + f(t.discount)]);
  t.taxes.forEach((x) => facts.push([x.label, f(x.cents)]));
  facts.push(['Total', f(t.total)]);
  if (t.deposit) facts.push([`Deposit to start (${+n(q.depositPct).toFixed(2)}%)`, f(t.deposit)], ['Balance after deposit', f(t.balance)]);
  sections.push({ title: 'Totals', facts });
  if (q.notes.trim()) sections.push({ title: 'Terms and notes', text: [q.notes.trim()] });
  return { sections, subtitle: `Quote ${q.number || ''} · ${q.date}`, total: f(t.total) };
}
