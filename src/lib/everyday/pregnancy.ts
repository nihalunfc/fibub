// Pregnancy dating. Dates are yyyy-mm-dd strings handled in UTC. Plain TypeScript, no DOM.
const DAY = 86400000;
export const parse = (s: string) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s); if (!m) return NaN; const t = Date.UTC(+m[1], +m[2] - 1, +m[3]); const d = new Date(t); return d.getUTCMonth() === +m[2] - 1 ? t : NaN; };
export const iso = (t: number) => new Date(t).toISOString().slice(0, 10);
export const addDays = (s: string, n: number) => iso(parse(s) + n * DAY);
export const diffDays = (a: string, b: string) => Math.round((parse(b) - parse(a)) / DAY);
export type From = 'lmp' | 'due' | 'conception';
// Returns the "day 0" (first day of last period equivalent). Cycle length only matters for LMP.
export function dayZero(from: From, date: string, cycle = 28) {
  if (from === 'lmp') return addDays(date, cycle - 28); // a longer cycle means later ovulation, so a later due date (Naegele, as in the NHS calculator)
  if (from === 'due') return addDays(date, -280);
  return addDays(date, -14); // conception is about 14 days after day 1; due date = conception + 266 days
}
export function pregnancy(from: From, date: string, today: string, cycle = 28) {
  const z = dayZero(from, date, cycle);
  const dueDate = addDays(z, 280);
  const d = diffDays(z, today);
  const weeks = Math.floor(d / 7), days = ((d % 7) + 7) % 7;
  const trimester = d < 0 ? 0 : d < 13 * 7 ? 1 : d < 28 * 7 ? 2 : 3;
  return { zero: z, dueDate, daysIn: d, weeks, days, trimester, daysToGo: diffDays(today, dueDate), pct: Math.max(0, Math.min(100, (d / 280) * 100)) };
}
// Typical dates as (start week, end week) pairs, shown as date ranges. Your care team sets your own.
export const MILESTONES: { name: string; from: number; to: number; src: string }[] = [
  { name: 'Dating or 12-week scan', from: 10, to: 14, src: 'NHS' },
  { name: 'Mid-pregnancy (anomaly) scan', from: 18, to: 21, src: 'NHS' },
  { name: 'Glucose screening for gestational diabetes', from: 24, to: 28, src: 'ACOG' },
  { name: 'Whooping cough (Tdap) vaccine', from: 27, to: 36, src: 'ACOG' },
  { name: 'Early term', from: 37, to: 38.9, src: 'ACOG' },
  { name: 'Full term', from: 39, to: 40.9, src: 'ACOG' },
  { name: 'Late term', from: 41, to: 41.9, src: 'ACOG' },
];
export const weekStart = (zero: string, w: number) => addDays(zero, Math.floor(w) * 7);
export const weekEnd = (zero: string, w: number) => addDays(zero, Math.floor(w) * 7 + (Number.isInteger(w) ? 6 : 6));
