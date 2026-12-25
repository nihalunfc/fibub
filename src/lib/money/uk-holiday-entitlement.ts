// UK statutory holiday: 5.6 weeks a year, capped at 28 days (GOV.UK). Irregular hours accrue at 12.07% of hours worked.
export const HOL = { weeks: 5.6, capDays: 28, accrual: 12.07 };
const r2 = (n: number) => Math.round(n * 100) / 100;
const up = (n: number) => Math.ceil(n * 2 - 1e-9) / 2; // round up to the next half day
export function regular(i: { daysPerWeek: number; hoursPerDay?: number; fraction?: number }) {
  const dpw = Math.max(0, Math.min(7, i.daysPerWeek || 0)), hpd = i.hoursPerDay && i.hoursPerDay > 0 ? i.hoursPerDay : 0;
  const frac = Math.min(1, Math.max(0, i.fraction ?? 1)); // share of the leave year worked (starting or leaving part-way)
  const fullDays = Math.min(HOL.capDays, r2(HOL.weeks * dpw));
  const days = r2(fullDays * frac);
  return { fullDays, days, daysRounded: up(days), hours: hpd ? r2(days * hpd) : 0, capped: HOL.weeks * dpw > HOL.capDays };
}
export function irregular(i: { hours: number; accrual?: number }) {
  const h = Number.isFinite(i.hours) && i.hours > 0 ? i.hours : 0;
  return { hours: r2(h * (i.accrual ?? HOL.accrual) / 100) };
}
// Share of the leave year worked, from whole months (leave year 12 months): 1/12 per month.
export const fractionFromMonths = (m: number) => Math.min(1, Math.max(0, m / 12));
