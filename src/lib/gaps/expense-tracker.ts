// Expense tracker: pure logic (money is added in whole cents so totals have no floating-point drift).
export type Expense = { id: number; date: string; amount: number; category: string; note: string; method: string };
export type Budgets = Record<string, number>;

export const DEFAULT_CATEGORIES = ['Food', 'Transport', 'Housing', 'Bills', 'Health', 'Fun', 'Shopping', 'Other'];
export const METHODS = ['Cash', 'Card', 'Bank transfer', 'Mobile wallet', 'Other'];

export const cents = (x: number) => Math.round(x * 100);
export const money = (c: number) => (c / 100).toFixed(2);
/** "12.5", "1,234.50" or "12,50" to a number with at most 2 decimals; null if it is not a positive amount. */
export function parseAmount(text: string): number | null {
  let t = String(text).trim().replace(/\s/g, '');
  if (!t) return null;
  if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(t)) t = t.replace(/,/g, '');
  else if (/^\d+,\d{1,2}$/.test(t)) t = t.replace(',', '.');
  if (!/^\d+(\.\d{1,2})?$/.test(t)) return null;
  const n = +t;
  return n > 0 && n < 1e9 ? n : null;
}
export function validDate(d: string): boolean {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d);
  if (!m) return false;
  const dt = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return dt.getUTCFullYear() === +m[1] && dt.getUTCMonth() === +m[2] - 1 && dt.getUTCDate() === +m[3];
}
export const monthOf = (d: string) => d.slice(0, 7);

export type Filter = { month?: string; q?: string; category?: string; method?: string };
export function filterExpenses(list: Expense[], f: Filter): Expense[] {
  const q = (f.q || '').trim().toLowerCase();
  return list
    .filter((e) => (!f.month || monthOf(e.date) === f.month) && (!f.category || e.category === f.category) && (!f.method || e.method === f.method)
      && (!q || e.note.toLowerCase().includes(q) || e.category.toLowerCase().includes(q) || e.method.toLowerCase().includes(q) || String(e.amount).includes(q)))
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.id - a.id));
}
export function totalCents(list: Expense[]): number { return list.reduce((s, e) => s + cents(e.amount), 0); }

export type CatTotal = { category: string; cents: number; count: number };
/** Totals per category for the list, biggest first. */
export function byCategory(list: Expense[]): CatTotal[] {
  const m = new Map<string, CatTotal>();
  for (const e of list) { const t = m.get(e.category) ?? { category: e.category, cents: 0, count: 0 }; t.cents += cents(e.amount); t.count++; m.set(e.category, t); }
  return [...m.values()].sort((a, b) => b.cents - a.cents || a.category.localeCompare(b.category));
}

export type BudgetRow = { category: string; spent: number; budget: number; left: number; pct: number; over: boolean; near: boolean };
/** Spent against budget for each category that has a budget. Amounts are in cents. */
export function budgetStatus(totals: CatTotal[], budgets: Budgets): BudgetRow[] {
  const spent = new Map(totals.map((t) => [t.category, t.cents]));
  return Object.entries(budgets).filter(([, b]) => b > 0).map(([category, b]) => {
    const s = spent.get(category) ?? 0, bc = cents(b);
    return { category, spent: s, budget: bc, left: bc - s, pct: Math.round((s / bc) * 100), over: s > bc, near: s <= bc && s >= bc * 0.8 };
  }).sort((a, b) => b.pct - a.pct);
}

const guard = (s: string) => (/^[=+\-@\t\r]/.test(s) ? "'" + s : s);
const cell = (s: string) => (/[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s);
export function toCsv(list: Expense[]): string {
  const rows = [['Date', 'Amount', 'Category', 'Note', 'Payment method'], ...[...list].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : a.id - b.id)).map((e) => [e.date, e.amount.toFixed(2), guard(e.category), guard(e.note), guard(e.method)])];
  return rows.map((r) => r.map(cell).join(',')).join('\r\n') + '\r\n';
}
function rowsOf(text: string): string[][] {
  const rows: string[][] = []; let row: string[] = [], cur = '', q = false;
  const t = text.replace(/^﻿/, '');
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) { if (c === '"') { if (t[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(cur); cur = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && t[i + 1] === '\n') i++; row.push(cur); cur = ''; if (row.some((x) => x.trim())) rows.push(row); row = []; }
    else cur += c;
  }
  row.push(cur); if (row.some((x) => x.trim())) rows.push(row);
  return rows;
}
const unguard = (s: string) => (/^'[=+\-@]/.test(s) ? s.slice(1) : s);
/** Read a CSV with the columns Date, Amount, Category, Note, Payment method (header row optional). Bad rows are listed, good ones kept. */
export function parseCsv(text: string, firstId = 1): { rows: Expense[]; errors: string[] } {
  const all = rowsOf(text), rows: Expense[] = [], errors: string[] = [];
  let start = 0;
  if (all[0] && /^date$/i.test(all[0][0].trim())) start = 1;
  let id = firstId;
  for (let i = start; i < all.length; i++) {
    const r = all[i], n = i + 1;
    const date = (r[0] || '').trim(), amount = parseAmount(r[1] || '');
    if (!validDate(date)) { errors.push(`Row ${n}: the date "${date}" should look like 2026-12-31.`); continue; }
    if (amount === null) { errors.push(`Row ${n}: the amount "${(r[1] || '').trim()}" is not a positive number.`); continue; }
    rows.push({ id: id++, date, amount, category: unguard((r[2] || '').trim()) || 'Other', note: unguard((r[3] || '').trim()), method: unguard((r[4] || '').trim()) || 'Other' });
  }
  return { rows, errors };
}

/** Months (YYYY-MM) that have expenses, newest first. */
export const monthsIn = (list: Expense[]) => [...new Set(list.map((e) => monthOf(e.date)))].sort().reverse();
