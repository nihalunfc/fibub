// Sales receipt: sums reuse the invoice maker's calc (whole cents); paid / change / balance; report sections for PDF, Word and PNG.
import { calc, emptyInv, emptyItem, fmt, nextNumber, type Item, type Party } from './invoice';
import type { Section } from '../report';

export type Receipt = {
  cur: string; seller: Party; buyer: Party; number: string; date: string; payBy: string; payRef: string;
  taxName: string; taxRate: string; disc: string; paid: string; notes: string; items: Item[];
};
export const PAY_METHODS = ['Cash', 'Card', 'Bank transfer', 'Cheque', 'Mobile payment', 'Other'];
export const emptyReceipt = (): Receipt => {
  const b = emptyInv();
  return { cur: 'USD', seller: b.seller, buyer: b.buyer, number: 'R-1001', date: b.date, payBy: 'Cash', payRef: '', taxName: 'Tax', taxRate: '', disc: '', paid: '', notes: 'Thank you for your purchase.', items: [emptyItem()] };
};
const n = (s: string) => { const v = parseFloat(String(s).replace(/,/g, '')); return Number.isFinite(v) ? v : 0; };

/** Totals in whole cents. Tax is worked out on the goods after discount. "Paid" left empty means paid in full. */
export function receiptTotals(r: Receipt) {
  const inv = emptyInv();
  inv.cur = r.cur; inv.items = r.items; inv.discKind = 'pct'; inv.disc = r.disc;
  inv.taxMode = n(r.taxRate) > 0 ? 'one' : 'none'; inv.taxName = r.taxName; inv.taxRate = r.taxRate;
  const c = calc(inv);
  const tax = c.taxes.reduce((a, t) => a + t.cents, 0);
  const total = c.subtotal - c.discount + tax;
  const paid = r.paid.trim() === '' ? total : Math.max(0, Math.round(n(r.paid) * 100 + 1e-7));
  return { ...c, tax, total, paid, change: Math.max(0, paid - total), balance: Math.max(0, total - paid) };
}
export const nextReceiptNumber = nextNumber;
const party = (p: Party) => [p.name, p.addr, p.contact].filter((x) => x.trim()).join('\n');

export function receiptSections(r: Receipt): { sections: Section[]; subtitle: string; total: string } {
  const t = receiptTotals(r), f = (c: number) => fmt(c, r.cur);
  const sections: Section[] = [
    { title: 'Receipt details', facts: [['Receipt number', r.number || '-'], ['Date', r.date || '-'], ['Paid by', r.payBy + (r.payRef.trim() ? ` (${r.payRef.trim()})` : '')]] },
    { title: 'Seller', text: [party(r.seller) || '-'] },
  ];
  if (party(r.buyer)) sections.push({ title: 'Received from', text: [party(r.buyer)] });
  sections.push({
    title: 'Items',
    table: { head: ['#', 'Description', 'Qty', 'Unit price', 'Amount'], align: ['l', 'l', 'r', 'r', 'r'],
      rows: t.lines.map((l, i) => [String(i + 1), l.desc || '-', String(+l.qty.toFixed(4)), f(Math.round(l.rate * 100)), f(l.amount)]) },
  });
  const facts: [string, string][] = [['Subtotal', f(t.subtotal)]];
  if (t.discount) facts.push(['Discount', '-' + f(t.discount)]);
  t.taxes.forEach((x) => facts.push([x.label, f(x.cents)]));
  facts.push(['Total', f(t.total)], ['Paid', f(t.paid)]);
  if (t.change) facts.push(['Change given', f(t.change)]);
  if (t.balance) facts.push(['Balance still due', f(t.balance)]);
  sections.push({ title: 'Totals', facts });
  if (r.notes.trim()) sections.push({ title: 'Notes', text: [r.notes.trim()] });
  return { sections, subtitle: `Receipt ${r.number || ''} · ${r.date}`, total: f(t.total) };
}
