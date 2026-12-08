// Pure maths for the Late fee calculator (#T2021). No DOM.
// UK statutory rule (GOV.UK, https://www.gov.uk/late-commercial-payments-interest-debt-recovery/charging-interest-commercial-debt and
// .../claim-debt-recovery-costs, checked 2026-12-08): 8% a year plus the Bank of England base rate, simple interest, daily amount = annual / 365;
// fixed sums 40 (debt under 1,000), 70 (1,000 to 9,999.99), 100 (10,000 or more), charged once per late payment.
export type Method = 'statutory' | 'daily' | 'monthly' | 'yearly';
export const STAT_PREMIUM = 8;
export function statutoryFixedSum(amount: number): number { return amount < 1000 ? 40 : amount < 10000 ? 70 : 100; }

export interface Input {
  amount: number; due: string; asOf: string; method: Method;
  rate: number;          // percent: per day, per month or per year (daily, monthly, yearly modes)
  baseRate: number;      // Bank of England base rate, percent (statutory mode)
  premium: number;       // statutory premium, percent (8)
  flatFee: number;       // fixed fee added once, any currency
  fixedSum: boolean;     // statutory mode: add the statutory fixed sum
}
export interface Result {
  ok: boolean; message: string; days: number; annualRate: number; interest: number; perDay: number; fee: number; fixedSum: number; total: number; owed: number; late: boolean;
}
const r2 = (n: number) => Math.round(n * 100) / 100;
const DAY = 86400000;
/** Days from yyyy-mm-dd a to b (UTC, so no time-zone shifts). NaN when a date cannot be read. */
export function daysBetween(a: string, b: string): number {
  const p = (s: string) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s); if (!m) return NaN; const t = Date.UTC(+m[1], +m[2] - 1, +m[3]); const d = new Date(t); return d.getUTCMonth() === +m[2] - 1 ? t : NaN; };
  return Math.round((p(b) - p(a)) / DAY);
}

export function lateFee(inp: Input): Result {
  const none = (message: string): Result => ({ ok: false, message, days: 0, annualRate: 0, interest: 0, perDay: 0, fee: 0, fixedSum: 0, total: 0, owed: 0, late: false });
  if (!(inp.amount > 0) || !Number.isFinite(inp.amount)) return none('Type the invoice amount (more than 0).');
  if (inp.amount > 1e10) return none('That amount is too large for this tool.');
  const days = daysBetween(inp.due, inp.asOf);
  if (!Number.isFinite(days)) return none('Choose the due date and the date you are working out to.');
  const nums = [inp.rate, inp.baseRate, inp.premium, inp.flatFee];
  if (nums.some((v) => !Number.isFinite(v) || v < 0)) return none('Rates and fees cannot be negative or blank: use 0 for none.');
  if (days <= 0) return { ...none(''), ok: true, days: 0, late: false, owed: r2(inp.amount), total: 0, message: 'Not late yet: interest starts the day after the due date.' };
  // Annual rate that all four methods boil down to (simple interest, 365-day year).
  const annualRate = inp.method === 'statutory' ? inp.premium + inp.baseRate : inp.method === 'daily' ? inp.rate * 365 : inp.method === 'monthly' ? inp.rate * 12 : inp.rate;
  const perDay = (inp.amount * annualRate) / 100 / 365;
  const interest = perDay * days;
  const fixedSum = inp.method === 'statutory' && inp.fixedSum ? statutoryFixedSum(inp.amount) : 0;
  const fee = inp.flatFee + fixedSum;
  const total = interest + fee;
  return { ok: true, message: '', days, annualRate, interest: r2(interest), perDay: r2(perDay), fee: r2(fee), fixedSum, total: r2(total), owed: r2(inp.amount + total), late: true };
}
/** Late-payment total by days late, for a chart. */
export function series(inp: Input, daysList: number[]): number[] {
  return daysList.map((d) => {
    const t = Date.UTC(2026, 0, 1) + d * DAY, due = '2026-01-01', asOf = new Date(t).toISOString().slice(0, 10);
    return lateFee({ ...inp, due, asOf }).total;
  });
}
