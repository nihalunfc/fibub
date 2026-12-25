// #T1999 Paycheck frequency converter: pure maths, no DOM. Standard payroll arithmetic, no outside rates.
export type Freq = 'weekly' | 'biweekly' | 'semimonthly' | 'monthly' | 'annual';
export const PER_YEAR: Record<Freq, number> = { weekly: 52, biweekly: 26, semimonthly: 24, monthly: 12, annual: 1 };
export const LABEL: Record<Freq, string> = { weekly: 'Weekly', biweekly: 'Every two weeks', semimonthly: 'Twice a month', monthly: 'Monthly', annual: 'Per year' };
export const FREQS = Object.keys(PER_YEAR) as Freq[];
export const fm = (n: number): string => (Number.isFinite(n) ? n : 0).toLocaleString('en-CA', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const r2 = (x: number) => Math.round((x + Number.EPSILON) * 100) / 100;

/** Annual pay from an amount paid at a frequency. */
export const toAnnual = (amount: number, f: Freq) => amount * PER_YEAR[f];

export function convert(amount: number, from: Freq) {
  const annual = toAnnual(amount, from);
  return FREQS.map((f) => ({ freq: f, perYear: PER_YEAR[f], perCheque: r2(annual / PER_YEAR[f]), monthly: r2(annual / 12) }));
}

/** Every pay date in `year` for a weekly or every-two-weeks schedule that includes `first` (any date on the schedule). Dates are UTC "YYYY-MM-DD". */
export function payDates(first: string, step: 7 | 14, year: number): string[] {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(first);
  if (!m) return [];
  const t0 = Date.UTC(+m[1], +m[2] - 1, +m[3]);
  const start = Date.UTC(year, 0, 1), end = Date.UTC(year, 11, 31), ms = step * 86400000;
  let t = t0 + Math.ceil((start - t0) / ms) * ms;
  const out: string[] = [];
  for (; t <= end; t += ms) out.push(new Date(t).toISOString().slice(0, 10));
  return out;
}

/** Months (1-12) with 3 pays on a biweekly schedule, or 5 pays on a weekly one, and the count per month. */
export function monthCounts(dates: string[]): number[] {
  const c = Array(12).fill(0);
  for (const d of dates) c[+d.slice(5, 7) - 1]++;
  return c;
}
export const extraMonths = (counts: number[], step: 7 | 14) => counts.map((n, i) => [i + 1, n] as const).filter(([, n]) => n > (step === 14 ? 2 : 4)).map(([m]) => m);

/** The same annual pay as 26 every-two-weeks cheques or 24 twice-a-month cheques. */
export function biweeklyVsSemimonthly(annual: number) {
  const bw = r2(annual / 26), sm = r2(annual / 24);
  return { bw, sm, diff: r2(sm - bw) };
}
