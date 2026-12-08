// Pure maths for the daily delivery bill (#T2236). No DOM. Money in any currency.
// Each item is billed per unit (milk, newspaper, water cans) or as a monthly wage with leave (house help).
export type Days = 'all' | 'mon-sat' | 'mon-fri';
export const DAY_SETS: Record<Days, string> = { all: 'Every day', 'mon-sat': 'Monday to Saturday', 'mon-fri': 'Monday to Friday' };
export type Item = {
  name: string;
  kind: 'unit' | 'monthly';
  qty: number; // units a day (unit items)
  rate: number; // price per unit, or monthly pay
  days: Days;
  paidLeave: number; // monthly items: days off a month that are still paid
  marks: Record<number, number>; // day of month -> units that day (unit items) or 0 = leave, 2 = extra day (monthly)
};

export const daysInMonth = (y: number, m: number) => new Date(Date.UTC(y, m, 0)).getUTCDate(); // m is 1-12
export const weekday = (y: number, m: number, d: number) => new Date(Date.UTC(y, m - 1, d)).getUTCDay(); // 0 = Sunday
export function scheduled(y: number, m: number, d: number, days: Days): boolean {
  const w = weekday(y, m, d);
  if (days === 'mon-sat') return w !== 0;
  if (days === 'mon-fri') return w !== 0 && w !== 6;
  return true;
}
/** the normal amount for a day: qty on scheduled days, else 0 (monthly items: 1 = worked) */
export const normal = (it: Item, y: number, m: number, d: number) => (scheduled(y, m, d, it.days) ? (it.kind === 'monthly' ? 1 : it.qty) : 0);
/** units (or 0/1/2 for monthly) on one day */
export const onDay = (it: Item, y: number, m: number, d: number) => (d in it.marks ? it.marks[d] : normal(it, y, m, d));
/** what a tap on a day turns it into: normal -> skipped -> one extra -> normal */
export function nextMark(it: Item, y: number, m: number, d: number): number | null {
  const n = normal(it, y, m, d), cur = onDay(it, y, m, d);
  const step = it.kind === 'monthly' ? 1 : n > 0 ? 1 : it.qty;
  const cycle = n > 0 ? [n, 0, n + step] : [0, step, step + 1];
  const i = cycle.indexOf(cur);
  const next = cycle[(i + 1) % cycle.length];
  return next === n ? null : next; // null = back to normal (no mark)
}

export type ItemBill = { name: string; units: number; normalUnits: number; skipped: number; extra: number; total: number; perDay: number; unpaid: number; line: string };
export function itemBill(it: Item, y: number, m: number): ItemBill {
  const dim = daysInMonth(y, m);
  let units = 0, normalUnits = 0, skipped = 0, extra = 0;
  for (let d = 1; d <= dim; d++) {
    const n = normal(it, y, m, d), u = onDay(it, y, m, d);
    units += u; normalUnits += n;
    if (u < n) skipped += n - u; else if (u > n) extra += u - n;
  }
  if (it.kind === 'monthly') {
    const perDay = it.rate / dim;
    const unpaid = Math.max(0, skipped - it.paidLeave);
    const total = it.rate - unpaid * perDay + extra * perDay;
    return { name: it.name, units, normalUnits, skipped, extra, total, perDay, unpaid, line: `${it.name}: pay ${it.rate} − ${unpaid} unpaid leave day(s) × ${perDay.toFixed(2)}${extra ? ` + ${extra} extra day(s)` : ''}` };
  }
  const total = units * it.rate;
  return { name: it.name, units, normalUnits, skipped, extra, total, perDay: it.rate * it.qty, unpaid: 0, line: `${it.name}: ${units} × ${it.rate}` };
}
export function monthBill(items: Item[], y: number, m: number) {
  const rows = items.map((it) => itemBill(it, y, m));
  return { rows, total: rows.reduce((s, r) => s + r.total, 0) };
}
export const EXAMPLE: Item[] = [
  { name: 'Milk (packets)', kind: 'unit', qty: 2, rate: 27, days: 'all', paidLeave: 0, marks: {} },
  { name: 'Newspaper', kind: 'unit', qty: 1, rate: 8, days: 'mon-sat', paidLeave: 0, marks: {} },
  { name: 'House help', kind: 'monthly', qty: 1, rate: 3000, days: 'all', paidLeave: 2, marks: {} },
];
/** bill as CSV text */
export function toCsv(items: Item[], y: number, m: number): string {
  const { rows, total } = monthBill(items, y, m);
  const esc = (s: string) => (/[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
  const out = ['Item,Units or days,Skipped,Extra,Amount'];
  for (const r of rows) out.push([esc(r.name), r.units, r.skipped, r.extra, r.total.toFixed(2)].join(','));
  out.push(['Total', '', '', '', total.toFixed(2)].join(','));
  return out.join('\n');
}
