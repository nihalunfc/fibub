// #T2145 Home loan eligibility (India) from income, existing EMIs and FOIR. Plain maths, no DOM.
// FOIR (fixed obligations to income ratio) limits and the way lenders count income are lender practice, not law: every number here is editable.
export const inr = (n: number) => (isFinite(n) ? n : 0).toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
export function inrWords(n: number) {
  const a = Math.abs(n), s = n < 0 ? '-' : '';
  if (a >= 1e7) return `${s}₹${+(a / 1e7).toFixed(2)} crore`;
  if (a >= 1e5) return `${s}₹${+(a / 1e5).toFixed(2)} lakh`;
  return `${s}₹${Math.round(a).toLocaleString('en-IN')}`;
}
/** Monthly instalment for a loan. */
export function emi(loan: number, ratePct: number, years: number) {
  const n = Math.round(years * 12), r = ratePct / 1200;
  if (n <= 0) return 0;
  return r === 0 ? loan / n : (loan * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
}
/** Largest loan whose instalment is the given amount. */
export function loanFor(emiAmount: number, ratePct: number, years: number) {
  const n = Math.round(years * 12), r = ratePct / 1200;
  if (n <= 0 || emiAmount <= 0) return 0;
  return r === 0 ? emiAmount * n : (emiAmount * (1 - Math.pow(1 + r, -n))) / r;
}
export interface EligIn { income: number; coIncome: number; existing: number; foir: number; rate: number; years: number; price: number; ltv: number }
export function eligibility(a: EligIn) {
  const p = (x: number) => (x > 0 && isFinite(x) ? x : 0);
  const total = p(a.income) + p(a.coIncome), cap = (total * p(a.foir)) / 100;
  const room = Math.max(0, cap - p(a.existing));
  const loan = loanFor(room, a.rate, a.years), soloRoom = Math.max(0, (p(a.income) * p(a.foir)) / 100 - p(a.existing)), soloLoan = loanFor(soloRoom, a.rate, a.years);
  const interest = room * Math.round(a.years * 12) - loan;
  const maxByPrice = p(a.price) > 0 ? (p(a.price) * p(a.ltv)) / 100 : 0;
  const approved = p(a.price) > 0 ? Math.min(loan, maxByPrice) : loan;
  return { total, cap, room, loan, soloRoom, soloLoan, interest, maxByPrice, approved, downPayment: p(a.price) > 0 ? p(a.price) - approved : 0, limited: p(a.price) > 0 && loan > maxByPrice };
}
