// Refinance maths: new payment, interest saved, break-even month. Pure, no DOM.
export interface RefiIn {
  balance: number; oldRatePct: number; yearsLeft: number;
  newRatePct: number; newYears: number;
  costs: number;        // closing costs, fees, appraisal, legal
  penalty: number;      // prepayment penalty on the old mortgage
  rollIn: boolean;      // add costs and penalty to the new loan instead of paying cash
  canada: boolean;      // semi-annual compounding
}
export const monthlyRate = (pct: number, canada: boolean) => (canada ? Math.pow(1 + pct / 200, 1 / 6) - 1 : pct / 1200);
export const pmt = (p: number, i: number, n: number) => (n <= 0 ? 0 : i === 0 ? p / n : (p * i) / (1 - Math.pow(1 + i, -n)));
/** Penalty estimate: three months' interest on the balance (one of the two common penalty rules in Canada; the lender may charge the larger interest-rate differential). */
export const threeMonthsInterest = (balance: number, ratePct: number, canada: boolean) => balance * (Math.pow(1 + monthlyRate(ratePct, canada), 3) - 1);
export interface RefiOut {
  ok: boolean; why: string;
  oldPayment: number; newPayment: number; newLoan: number; cash: number;
  monthlySaving: number; oldTotal: number; newTotal: number; oldInterest: number; newInterest: number;
  interestSaved: number; netSaved: number; breakEven: number; // months; Infinity if never
  longer: boolean;
}
const empty = (why: string): RefiOut => ({ ok: false, why, oldPayment: 0, newPayment: 0, newLoan: 0, cash: 0, monthlySaving: 0, oldTotal: 0, newTotal: 0, oldInterest: 0, newInterest: 0, interestSaved: 0, netSaved: 0, breakEven: 0, longer: false });
export function refinance(o: RefiIn): RefiOut {
  if (!(o.balance > 0)) return empty('Type the balance you still owe.');
  if (!(o.yearsLeft > 0 && o.yearsLeft <= 40)) return empty('Type 1 to 40 years left on your current loan.');
  if (!(o.newYears > 0 && o.newYears <= 40)) return empty('Type 1 to 40 years for the new loan.');
  if (!(o.oldRatePct >= 0 && o.newRatePct >= 0 && o.oldRatePct <= 50 && o.newRatePct <= 50)) return empty('Type both rates as a percent, such as 6.5.');
  const costs = Math.max(0, o.costs || 0) + Math.max(0, o.penalty || 0);
  const nOld = Math.round(o.yearsLeft * 12), nNew = Math.round(o.newYears * 12);
  const oldPayment = pmt(o.balance, monthlyRate(o.oldRatePct, o.canada), nOld);
  const newLoan = o.balance + (o.rollIn ? costs : 0);
  const newPayment = pmt(newLoan, monthlyRate(o.newRatePct, o.canada), nNew);
  const cash = o.rollIn ? 0 : costs;
  const oldTotal = oldPayment * nOld, newTotal = newPayment * nNew + cash;
  const monthlySaving = oldPayment - newPayment;
  const oldInterest = oldTotal - o.balance, newInterest = newPayment * nNew - o.balance; // includes any rolled-in costs as interest-free principal
  // Break-even: the month when the lower payments have paid back the cash you spent (or, if rolled in, when total paid so far is lower).
  let breakEven = Infinity;
  if (monthlySaving > 0) breakEven = cash > 0 ? Math.ceil(cash / monthlySaving) : 0;
  return { ok: true, why: '', oldPayment, newPayment, newLoan, cash, monthlySaving, oldTotal, newTotal, oldInterest, newInterest, interestSaved: oldTotal - newTotal + cash, netSaved: oldTotal - newTotal, breakEven, longer: nNew > nOld };
}
