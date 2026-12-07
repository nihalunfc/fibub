// Home loan prepayment maths (#T1174). Plain TypeScript, no DOM. Builds on the schedule in money3/emi.ts.
import { emi, schedule, yearly, type Prepay, type Plan } from '../money3/emi.ts';
export { emi };

export interface In {
  principal: number; rate: number; months: number;     // the loan now (outstanding balance, rate, months left)
  oneOff: number; oneOffMonth: number;                 // one-off prepayment, in loan month 1..n
  regular: number; every: number; from: number;        // regular prepayment each `every` months from month `from`
  mode: 'tenure' | 'emi';
  invest: number;                                      // yearly return after tax on money you invest instead, in %
  taxRate: number;                                     // old-regime tax rate on top slab, in % (0 = no deduction)
}
export const prepayments = (a: In): Prepay[] => {
  const out: Prepay[] = [];
  if (a.oneOff > 0 && a.oneOffMonth >= 1) out.push({ month: Math.round(a.oneOffMonth), amount: a.oneOff });
  if (a.regular > 0 && a.every >= 1 && a.from >= 1) for (let m = Math.round(a.from); m <= a.months; m += Math.round(a.every)) out.push({ month: m, amount: a.regular });
  return out.filter((p) => p.month <= a.months);
};

/** Wealth at the end of the original tenure: the freed EMI after an early finish, or prepayments invested instead.
 *  Both are compounded monthly at invest% a year. Both plans spend the same money each month (the old EMI plus any
 *  planned prepayment); whatever the loan no longer takes is invested. The loan is gone at the end in both. */
export function prepayOrInvest(a: In, base: Plan, withPrepay: Plan, preps: Prepay[]) {
  const r = a.invest / 1200;
  const n = a.months;
  const by = new Map<number, number>();
  for (const p of preps) by.set(p.month, (by.get(p.month) ?? 0) + p.amount);
  // A: prepay. Each month, invest the part of the old EMI the loan no longer needs (after an early finish, the
  // last smaller instalment, or a lower EMI) and any planned prepayment the loan could not take (it had ended).
  let A = 0;
  for (let m = 1; m <= n; m++) {
    const row = withPrepay.rows[m - 1];
    A = A * (1 + r) + Math.max(0, base.emi - (row?.pay ?? 0)) + Math.max(0, (by.get(m) ?? 0) - (row?.prepay ?? 0));
  }
  // B: no prepayment; invest the prepayment amounts in the month they would have been paid.
  let B = 0;
  for (let m = 1; m <= n; m++) { B = B * (1 + r) + (by.get(m) ?? 0); }
  return { prepay: A, invest: B, diff: A - B };
}

/** Tax saved by the section 24(b) deduction (self-occupied, old regime, up to Rs 2,00,000 a year) in each plan, plus 4% cess. */
export function interestDeduction(rows: { interest: number }[], cap = 200000, taxRate = 0) {
  return rows.reduce((s, y) => s + Math.min(y.interest, cap) * (taxRate / 100) * 1.04, 0);
}

export function compare(a: In) {
  const base = schedule(a.principal, a.rate, a.months, [], 'tenure');
  const preps = prepayments(a);
  const after = schedule(a.principal, a.rate, a.months, preps, a.mode);
  const prepaid = after.rows.reduce((s, r) => s + r.prepay, 0);
  const baseYears = yearly(base.rows), afterYears = yearly(after.rows);
  const taxBase = interestDeduction(baseYears, 200000, a.taxRate), taxAfter = interestDeduction(afterYears, 200000, a.taxRate);
  return {
    base, after, preps, prepaid,
    interestSaved: base.totalInterest - after.totalInterest,
    monthsSaved: base.months - after.months,
    newEmi: a.mode === 'emi' ? (after.rows.length ? after.rows[after.rows.length - 1].pay : after.emi) : after.emi,
    race: prepayOrInvest(a, base, after, preps),
    taxLost: Math.max(0, taxBase - taxAfter),
    baseYears, afterYears,
  };
}
