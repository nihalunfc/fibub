// PTO accrual maths. Plain TypeScript, no DOM. Employers differ: this follows the common rules (a fixed number of hours
// each pay period, or hours earned per hours worked, an optional balance cap and an optional year-end carry-over limit).
// Check your own policy or handbook. Dates are y-m-d strings handled in UTC.
export const PERIODS: Record<string, number> = { weekly: 52, biweekly: 26, semimonthly: 24, monthly: 12 };
const DAY = 86400000;
export const parseDay = (s: string) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s); return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) : NaN; };
export const fmtDay = (ms: number) => new Date(ms).toISOString().slice(0, 10);
export interface Input {
  mode: 'period' | 'worked';
  /** mode period: hours earned each pay period. mode worked: hours of PTO earned per `per` hours worked. */
  rate: number;
  per?: number;
  /** mode worked: hours worked in a week. */
  weekHours?: number;
  freq: keyof typeof PERIODS | string;
  start: string; end: string;
  balance: number;
  /** Most PTO you can hold at once (0 or blank = no cap). */
  cap?: number;
  /** Most you can carry into a new year (blank = no limit); applied at every 1 January crossed. */
  carry?: number;
  /** Hours you plan to take off between the two dates, taken at the end. */
  taken?: number;
}
export const hoursPerPeriod = (i: Pick<Input, 'mode' | 'rate' | 'per' | 'weekHours' | 'freq'>) => {
  const n = PERIODS[i.freq as string];
  if (!n) return NaN;
  if (i.mode === 'period') return i.rate;
  if (!(i.per! > 0)) return NaN;
  return (((i.weekHours ?? 0) * 52) / n) * (i.rate / i.per!);
};
export function accrue(i: Input) {
  const s = parseDay(i.start), e = parseDay(i.end), n = PERIODS[i.freq as string];
  const hp = hoursPerPeriod(i);
  if (!Number.isFinite(s) || !Number.isFinite(e) || e < s || !n || !Number.isFinite(hp) || hp < 0) return null;
  const step = (365.25 * DAY) / n;
  const count = Math.floor((e - s) / step + 1e-9);
  let bal = i.balance, earned = 0, lost = 0;
  const cap = i.cap && i.cap > 0 ? i.cap : Infinity;
  const carry = i.carry != null && i.carry >= 0 && Number.isFinite(i.carry) ? i.carry : Infinity;
  let prevYear = new Date(s).getUTCFullYear();
  const path: { date: string; bal: number }[] = [{ date: i.start, bal }];
  for (let k = 1; k <= count; k++) {
    const t = s + k * step;
    const y = new Date(t).getUTCFullYear();
    if (y > prevYear) { if (bal > carry) { lost += bal - carry; bal = carry; } prevYear = y; }
    const add = Math.min(hp, Math.max(0, cap - bal));
    lost += hp - add; earned += add; bal += add;
    path.push({ date: fmtDay(t), bal });
  }
  // A year end that falls after the last pay date but before the end date still applies.
  if (new Date(e).getUTCFullYear() > prevYear && bal > carry) { lost += bal - carry; bal = carry; }
  const taken = i.taken && i.taken > 0 ? i.taken : 0;
  return { hoursPerPeriod: hp, periods: count, earned, lost, balance: bal, after: bal - taken, path };
}
