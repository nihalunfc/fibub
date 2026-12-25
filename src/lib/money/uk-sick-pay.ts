// UK Statutory Sick Pay (SSP). From 6 April 2026: paid from the first full day, no lower earnings limit,
// weekly rate is the lower of the flat rate or 80% of average weekly earnings. Rates editable in the tool.
export const SSP = { weekly: 123.25, pct: 80, maxWeeks: 28 };
export type SspIn = { avg: number; daysPerWeek: number; daysOff: number; waitingDays?: number; weekly?: number; pct?: number; maxWeeks?: number };
const r2 = (n: number) => Math.round(n * 100) / 100;
export function ssp(i: SspIn) {
  const flat = i.weekly ?? SSP.weekly, pct = (i.pct ?? SSP.pct) / 100, maxWeeks = i.maxWeeks ?? SSP.maxWeeks;
  const avg = Number.isFinite(i.avg) && i.avg > 0 ? i.avg : 0;
  const dpw = Math.min(7, Math.max(1, Math.floor(i.daysPerWeek) || 5));
  const off = Math.max(0, Math.floor(i.daysOff) || 0), wait = Math.max(0, Math.floor(i.waitingDays ?? 0));
  const pctPay = r2(avg * pct), weekly = r2(Math.min(flat, pctPay)), capped = flat < pctPay;
  const daily = r2(weekly / dpw);
  const maxDays = Math.round(maxWeeks * dpw);
  const paidDays = Math.min(Math.max(0, off - wait), maxDays);
  const total = avg > 0 ? r2(weekly * paidDays / dpw) : 0;
  return { weekly, pctPay, capped, daily, paidDays, unpaidWaiting: Math.min(off, wait), maxDays, overMax: Math.max(0, off - wait) > maxDays, total, weeksPaid: paidDays / dpw };
}
