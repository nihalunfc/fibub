// Purchase order: sums reuse the invoice maker's calc (whole cents), plus shipping, and the report sections for PDF/Word/PNG.
import { calc, emptyInv, emptyItem, fmt, type Inv, type Item, type Party } from './invoice';
import type { Section } from '../report';

export type PO = {
  cur: string; buyer: Party; supplier: Party; number: string; date: string; deliver: string; shipTo: string; terms: string;
  taxName: string; taxRate: string; disc: string; shipping: string; notes: string; items: Item[];
};
export const emptyPO = (): PO => {
  const b = emptyInv();
  return { cur: 'USD', buyer: b.buyer, supplier: { ...b.seller }, number: 'PO-1001', date: b.date, deliver: '', shipTo: '', terms: 'Net 30',
    taxName: 'Tax', taxRate: '', disc: '', shipping: '', notes: '', items: [emptyItem()] };
};
const n = (s: string) => { const v = parseFloat(String(s).replace(/,/g, '')); return Number.isFinite(v) ? v : 0; };

/** Totals in whole cents. Tax is worked out on the goods after discount; shipping is added after tax. */
export function poTotals(po: PO) {
  const inv = emptyInv();
  inv.cur = po.cur; inv.items = po.items; inv.discKind = 'pct'; inv.disc = po.disc;
  inv.taxMode = n(po.taxRate) > 0 ? 'one' : 'none'; inv.taxName = po.taxName; inv.taxRate = po.taxRate;
  const c = calc(inv);
  const shipping = Math.max(0, Math.round(n(po.shipping) * 100 + 1e-7));
  const tax = c.taxes.reduce((a, t) => a + t.cents, 0);
  return { ...c, tax, shipping, total: c.subtotal - c.discount + tax + shipping };
}

export function nextPoNumber(s: string): string {
  const m = s.match(/^(.*?)(\d+)(\D*)$/);
  if (!m) return s ? `${s}-2` : 'PO-1001';
  return m[1] + String(+m[2] + 1).padStart(m[2].length, '0') + m[3];
}

const party = (p: Party) => [p.name, p.addr, p.contact].filter((x) => x.trim()).join('\n');

export function poSections(po: PO): { sections: Section[]; subtitle: string; total: string } {
  const t = poTotals(po), f = (c: number) => fmt(c, po.cur);
  const sections: Section[] = [
    { title: 'Order details', facts: [['PO number', po.number || '-'], ['Date', po.date || '-'], ['Delivery wanted by', po.deliver || '-'], ['Payment terms', po.terms || '-']] },
    { title: 'Buyer', text: [party(po.buyer) || '-'] },
    { title: 'Supplier', text: [party(po.supplier) || '-'] },
  ];
  if (po.shipTo.trim()) sections.push({ title: 'Ship to', text: [po.shipTo.trim()] });
  sections.push({
    title: 'Items',
    table: { head: ['#', 'Description', 'Qty', 'Unit price', 'Amount'], align: ['l', 'l', 'r', 'r', 'r'],
      rows: t.lines.map((l, i) => [String(i + 1), l.desc || '-', String(+l.qty.toFixed(4)), f(Math.round(l.rate * 100)), f(l.amount)]) },
  });
  const facts: [string, string][] = [['Subtotal', f(t.subtotal)]];
  if (t.discount) facts.push(['Discount', '-' + f(t.discount)]);
  t.taxes.forEach((x) => facts.push([x.label, f(x.cents)]));
  if (t.shipping) facts.push(['Shipping', f(t.shipping)]);
  facts.push(['Total', f(t.total)]);
  sections.push({ title: 'Totals', facts });
  if (po.notes.trim()) sections.push({ title: 'Terms and notes', text: [po.notes.trim()] });
  return { sections, subtitle: `PO ${po.number || ''} · ${po.date}`, total: f(t.total) };
}
