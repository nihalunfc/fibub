// Medication days-supply maths. Plain TypeScript, no DOM. Arithmetic only: it does not know any drug. Not medical advice.
export interface Input {
  /** Amount in the pack in the same unit as the dose (tablets, mL, puffs, insulin units). */
  total: number;
  /** Amount used per dose. */
  dose: number;
  /** Doses per day (can be a fraction, e.g. 0.5 = every other day). */
  perDay: number;
  /** Extra amount lost each time (insulin pen priming 2 units, inhaler priming). */
  waste?: number;
  /** Throw away this many days after first use (e.g. 28 for many insulin pens), 0 = no limit. */
  discardDays?: number;
  /** Amount already used or lost before you start counting. */
  used?: number;
}
export function supply(i: Input) {
  const waste = i.waste && i.waste > 0 ? i.waste : 0;
  const used = i.used && i.used > 0 ? i.used : 0;
  if (!(i.total > 0) || !(i.dose > 0) || !(i.perDay > 0)) return null;
  const left = i.total - used;
  if (left <= 0) return { perDose: i.dose + waste, doses: 0, days: 0, byAmount: 0, limited: false, discard: i.discardDays || 0 };
  const per = i.dose + waste;
  const doses = Math.floor(left / per);
  const byAmount = doses / i.perDay;
  const dd = i.discardDays && i.discardDays > 0 ? i.discardDays : 0;
  const days = dd && byAmount > dd ? dd : byAmount;
  return { perDose: per, doses, days: Math.floor(days + 1e-9), byAmount, limited: !!dd && byAmount > dd, discard: dd };
}
const DAY = 86400000;
/** Dates are plain y-m-d strings handled in UTC so time zones never shift them. */
export const parseDay = (s: string) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s); return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) : NaN; };
export const fmtDay = (ms: number) => new Date(ms).toISOString().slice(0, 10);
/** First day with no medicine is start + days; the last day you have a dose is start + days - 1. */
export function dates(start: string, days: number, reserve: number) {
  const s = parseDay(start);
  if (!Number.isFinite(s) || days < 1) return null;
  const last = s + (days - 1) * DAY;
  return { last: fmtDay(last), runOut: fmtDay(s + days * DAY), refill: fmtDay(Math.max(s, last - Math.max(0, reserve) * DAY)) };
}
export const fmtDate = (ymd: string) => new Date(parseDay(ymd)).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
