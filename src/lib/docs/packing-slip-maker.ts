// Packing slip / delivery note: the order model, a CSV reader that groups rows into orders, and report sections for PDF/Word/PNG.
import { parseCsv } from '../convert/table';
import type { Section } from '../report';

export type SlipLine = { sku: string; desc: string; qty: number; price: number };
export type Slip = { number: string; date: string; from: string; shipTo: string; carrier: string; tracking: string; notes: string; lines: SlipLine[] };
export const emptySlip = (): Slip => ({ number: '1001', date: new Date().toISOString().slice(0, 10), from: '', shipTo: '', carrier: '', tracking: '', notes: '', lines: [{ sku: '', desc: '', qty: 1, price: 0 }] });

const num = (s: string) => { const v = parseFloat(String(s ?? '').replace(/[^0-9.\-]/g, '')); return Number.isFinite(v) ? v : 0; };
const find = (head: string[], names: string[]) => head.findIndex((h) => names.includes(h));

/** Rows with one line each become one slip per order number. Needs an order column and a description or SKU column. */
export function slipsFromCsv(text: string): { slips: Slip[]; problem: string } {
  const t = parseCsv(text).filter((r) => r.some((c) => c.trim()));
  if (t.length < 2) return { slips: [], problem: 'The file needs a header row and at least one line.' };
  const head = t[0].map((h) => h.trim().toLowerCase());
  const ci = {
    order: find(head, ['order', 'order no', 'order number', 'order id', 'order #', 'po']), name: find(head, ['customer', 'name', 'ship to', 'ship to name', 'recipient']),
    addr: find(head, ['address', 'ship to address', 'shipping address']), sku: find(head, ['sku', 'item code', 'code', 'item no']),
    desc: find(head, ['description', 'item', 'product', 'item name']), qty: find(head, ['qty', 'quantity', 'units']), price: find(head, ['price', 'unit price', 'rate']),
    date: find(head, ['date', 'order date']), carrier: find(head, ['carrier', 'shipping method']), tracking: find(head, ['tracking', 'tracking number']),
  };
  if (ci.order < 0) return { slips: [], problem: 'No order column found. Name one column "order" (or "order number").' };
  if (ci.desc < 0 && ci.sku < 0) return { slips: [], problem: 'No item column found. Add a "description" or "sku" column.' };
  const g = (r: string[], i: number) => (i >= 0 ? (r[i] ?? '').trim() : '');
  const map = new Map<string, Slip>();
  for (const r of t.slice(1)) {
    const no = g(r, ci.order); if (!no) continue;
    let s = map.get(no);
    if (!s) { s = { ...emptySlip(), number: no, date: g(r, ci.date) || emptySlip().date, shipTo: [g(r, ci.name), g(r, ci.addr)].filter(Boolean).join('\n'), carrier: g(r, ci.carrier), tracking: g(r, ci.tracking), lines: [] }; map.set(no, s); }
    s.lines.push({ sku: g(r, ci.sku), desc: g(r, ci.desc), qty: ci.qty < 0 ? 1 : Math.max(0, num(g(r, ci.qty))), price: Math.max(0, num(g(r, ci.price))) });
  }
  return { slips: [...map.values()], problem: map.size ? '' : 'No rows had an order number.' };
}

export const units = (s: Slip) => s.lines.reduce((a, l) => a + l.qty, 0);
const money = (v: number) => v.toFixed(2);

export function slipSections(s: Slip, prices: boolean, from = s.from): Section[] {
  const head = prices ? ['SKU', 'Description', 'Qty', 'Price', 'Amount'] : ['SKU', 'Description', 'Qty'];
  const rows = s.lines.map((l) => [l.sku || '-', l.desc || '-', String(+l.qty.toFixed(4)), ...(prices ? [money(l.price), money(l.qty * l.price)] : [])]);
  const facts: [string, string][] = [['Order', s.number || '-'], ['Date', s.date || '-']];
  if (s.carrier) facts.push(['Carrier', s.carrier]);
  if (s.tracking) facts.push(['Tracking', s.tracking]);
  const out: Section[] = [{ title: 'Delivery details', facts }, { title: 'Ship to', text: [s.shipTo || '-'] }];
  if (from.trim()) out.push({ title: 'From', text: [from.trim()] });
  out.push({ title: 'Items', table: { head, rows, align: prices ? ['l', 'l', 'r', 'r', 'r'] : ['l', 'l', 'r'] } });
  const f: [string, string][] = [['Lines', String(s.lines.length)], ['Total units', String(+units(s).toFixed(4))]];
  if (prices) f.push(['Goods value', money(s.lines.reduce((a, l) => a + l.qty * l.price, 0))]);
  out.push({ title: 'Totals', facts: f });
  if (s.notes.trim()) out.push({ title: 'Notes', text: [s.notes.trim()] });
  return out;
}
