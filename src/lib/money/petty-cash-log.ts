// Petty cash: running balance in whole cents, category totals and the count-versus-book check. Plain TypeScript, no DOM.
import type { Section } from '../report';

export type Entry = { date: string; kind: 'in' | 'out'; desc: string; cat: string; receipt: string; cents: number };
export const CATS = ['Office supplies', 'Postage and courier', 'Travel and fuel', 'Refreshments', 'Cleaning', 'Repairs', 'Other'];

/** "12.5", "1,200.00" -> cents; blank or bad -> NaN. */
export function toCents(s: string): number {
  const t = String(s).replace(/,/g, '').trim();
  if (!/^-?\d*\.?\d+$|^-?\d+\.$/.test(t)) return NaN;
  return Math.round(parseFloat(t) * 100 + 1e-7);
}
export const money = (c: number) => `${c < 0 ? '-' : ''}${(Math.abs(c) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export function ledger(opening: number, entries: Entry[]) {
  let bal = opening, topups = 0, spent = 0, lowest = opening;
  const rows = entries.map((e) => {
    if (e.kind === 'in') { bal += e.cents; topups += e.cents; } else { bal -= e.cents; spent += e.cents; }
    lowest = Math.min(lowest, bal);
    return { ...e, balance: bal };
  });
  const byCat = new Map<string, number>();
  entries.filter((e) => e.kind === 'out').forEach((e) => byCat.set(e.cat || 'Other', (byCat.get(e.cat || 'Other') ?? 0) + e.cents));
  return { rows, balance: bal, topups, spent, lowest, byCat: [...byCat.entries()].sort((a, b) => b[1] - a[1]) };
}

/** Count of cash in the box against what the book says should be there. */
export function reconcile(book: number, counted: number): { diff: number; text: string } {
  if (!Number.isFinite(counted)) return { diff: 0, text: '' };
  const diff = counted - book;
  if (diff === 0) return { diff, text: 'The count matches the book.' };
  return { diff, text: diff < 0 ? `Cash is short by ${money(-diff)}. Look for a missing receipt or an unrecorded spend.` : `Cash is over by ${money(diff)}. Look for an unrecorded top-up or a wrong amount.` };
}

export const csvOf = (opening: number, entries: Entry[]) => {
  const q = (s: string) => (/[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
  const L = ledger(opening, entries);
  const out = [['Date', 'Type', 'Description', 'Category', 'Receipt no.', 'In', 'Out', 'Balance'].join(',')];
  out.push(['', 'Opening', 'Opening float', '', '', (opening / 100).toFixed(2), '', (opening / 100).toFixed(2)].join(','));
  L.rows.forEach((r) => out.push([r.date, r.kind === 'in' ? 'Top-up' : 'Spend', q(r.desc), q(r.cat), q(r.receipt), r.kind === 'in' ? (r.cents / 100).toFixed(2) : '', r.kind === 'out' ? (r.cents / 100).toFixed(2) : '', (r.balance / 100).toFixed(2)].join(',')));
  return out.join('\n') + '\n';
};

export function sections(opening: number, entries: Entry[], counted: number): Section[] {
  const L = ledger(opening, entries);
  const facts: [string, string][] = [['Opening float', money(opening)], ['Top-ups', money(L.topups)], ['Spent', money(L.spent)], ['Balance in the book', money(L.balance)]];
  const rc = reconcile(L.balance, counted);
  if (Number.isFinite(counted)) { facts.push(['Cash counted', money(counted)], ['Difference', money(rc.diff)]); }
  const s: Section[] = [{ title: 'Summary', facts }];
  if (L.rows.length) s.push({ title: 'Entries', table: { head: ['Date', 'Type', 'Description', 'Category', 'Receipt', 'Amount', 'Balance'], align: ['l', 'l', 'l', 'l', 'l', 'r', 'r'],
    rows: L.rows.map((r) => [r.date, r.kind === 'in' ? 'Top-up' : 'Spend', r.desc || '-', r.cat, r.receipt || '-', (r.kind === 'in' ? '+' : '-') + money(r.cents), money(r.balance)]) } });
  if (L.byCat.length) s.push({ title: 'Spending by category', table: { head: ['Category', 'Spent'], align: ['l', 'r'], rows: L.byCat.map(([c, v]) => [c, money(v)]) } });
  if (rc.text) s.push({ title: 'Cash count', text: [rc.text] });
  return s;
}
