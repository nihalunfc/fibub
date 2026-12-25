// Prorated rent: three common ways to charge a part month. The lease or local law decides which applies.
export const DAY = 86400000;
export const parseDay = (s: string) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s); return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) : NaN; };
export const isoDay = (t: number) => new Date(t).toISOString().slice(0, 10);
export const daysInMonth = (t: number) => { const d = new Date(t); return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate(); };
export const daysInYear = (t: number) => { const y = new Date(t).getUTCFullYear(); return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0 ? 366 : 365; };
export type Result = { ok: false; msg: string } | { ok: true; days: number; dim: number; year: number; monthEnd: number; methods: { id: 'actual' | 'thirty' | 'yearly'; name: string; daily: number; days: number; amount: number; how: string }[] };
const r2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;
/** Rent for the days from `from` to `to`, both counted, inside one calendar month. */
export function prorate(rent: number, from: string, to: string): Result {
  if (!Number.isFinite(rent) || rent <= 0) return { ok: false, msg: 'Type the full monthly rent, more than 0.' };
  if (rent > 1e7) return { ok: false, msg: 'That rent is too large. Check the number.' };
  const a = parseDay(from), b = parseDay(to);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return { ok: false, msg: 'Choose the first and last day you pay for.' };
  if (b < a) return { ok: false, msg: 'The last day is before the first day.' };
  const da = new Date(a), db = new Date(b);
  if (da.getUTCFullYear() !== db.getUTCFullYear() || da.getUTCMonth() !== db.getUTCMonth()) return { ok: false, msg: 'Pick two days in the same calendar month. For a longer stay, work out each month on its own.' };
  const dim = daysInMonth(a), year = daysInYear(a), days = Math.round((b - a) / DAY) + 1;
  const monthEnd = Date.UTC(da.getUTCFullYear(), da.getUTCMonth(), dim);
  const d30 = Math.min(days, 30), annual = rent * 12;
  const methods = [
    { id: 'actual' as const, name: 'Actual days in the month', daily: rent / dim, days, how: `rent ÷ ${dim} days in the month × ${days} days` },
    { id: 'thirty' as const, name: '30-day month', daily: rent / 30, days: d30, how: `rent ÷ 30 × ${d30} days${days > 30 ? ' (capped at a full month)' : ''}` },
    { id: 'yearly' as const, name: 'Yearly daily rate', daily: annual / year, days, how: `rent × 12 ÷ ${year} days in the year × ${days} days` },
  ].map((m) => ({ ...m, amount: r2(m.id === 'yearly' ? (annual / year) * m.days : m.daily * m.days) }));
  return { ok: true, days, dim, year, monthEnd, methods };
}
