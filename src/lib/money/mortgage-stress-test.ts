// #T2015 Mortgage stress test (Canada): qualifying rate, GDS/TDS limits, largest mortgage and home price. Plain maths, no DOM.
// Rules (OSFI minimum qualifying rate page and CMHC "Calculating GDS and TDS", both checked 2026-12-08, check the official source):
// qualifying rate = greater of the contract rate + 2% or 5.25%; GDS at most 39%, TDS at most 44%;
// GDS = principal and interest + property tax + heat + 50% of condo fees; TDS = GDS + all other debt payments.
export const RULES = { buffer: 2, floor: 5.25, gds: 39, tds: 44, condoShare: 0.5 };
const pos = (x: number) => (x > 0 && isFinite(x) ? x : 0);
export const qualifyingRate = (contract: number, buffer = RULES.buffer, floor = RULES.floor) => Math.max(contract + buffer, floor);
/** Canadian mortgages compound twice a year: monthly rate = (1 + r/2)^(1/6) - 1. */
export const monthlyRate = (annualPct: number) => Math.pow(1 + annualPct / 200, 1 / 6) - 1;
export function payment(loan: number, annualPct: number, years: number) {
  const n = Math.round(years * 12), m = monthlyRate(annualPct);
  if (loan <= 0 || n <= 0) return 0;
  return m === 0 ? loan / n : (loan * m) / (1 - Math.pow(1 + m, -n));
}
export function loanFromPayment(pay: number, annualPct: number, years: number) {
  const n = Math.round(years * 12), m = monthlyRate(annualPct);
  if (pay <= 0 || n <= 0) return 0;
  return m === 0 ? pay * n : (pay * (1 - Math.pow(1 + m, -n))) / m;
}
export interface StressIn {
  income: number; debts: number; tax: number; heat: number; condo: number; // yearly income; monthly amounts
  rate: number; years: number; down: number;
  buffer?: number; floor?: number; gds?: number; tds?: number;
}
export function stress(a: StressIn) {
  const buffer = a.buffer ?? RULES.buffer, floor = a.floor ?? RULES.floor, gdsMax = a.gds ?? RULES.gds, tdsMax = a.tds ?? RULES.tds;
  const q = qualifyingRate(a.rate, buffer, floor);
  const monthly = pos(a.income) / 12;
  const housing = pos(a.tax) + pos(a.heat) + RULES.condoShare * pos(a.condo);
  const byGds = Math.max(0, (gdsMax / 100) * monthly - housing);
  const byTds = Math.max(0, (tdsMax / 100) * monthly - housing - pos(a.debts));
  const pi = Math.min(byGds, byTds);
  const loan = loanFromPayment(pi, q, a.years);
  return {
    qRate: q, floorApplies: a.rate + buffer < floor, housing, byGds, byTds, pi, binding: byGds <= byTds ? 'GDS' : 'TDS',
    loan, price: loan + pos(a.down), payContract: payment(loan, a.rate, a.years), payQual: payment(loan, q, a.years),
  };
}
/** Check one home: the loan is price minus down payment (mortgage insurance premium not included). */
export function checkHome(a: StressIn, price: number) {
  const buffer = a.buffer ?? RULES.buffer, floor = a.floor ?? RULES.floor, gdsMax = a.gds ?? RULES.gds, tdsMax = a.tds ?? RULES.tds;
  const q = qualifyingRate(a.rate, buffer, floor), loan = Math.max(0, price - pos(a.down)), monthly = pos(a.income) / 12;
  const pay = payment(loan, q, a.years), housing = pay + pos(a.tax) + pos(a.heat) + RULES.condoShare * pos(a.condo);
  const g = monthly > 0 ? (housing / monthly) * 100 : 0, t = monthly > 0 ? ((housing + pos(a.debts)) / monthly) * 100 : 0;
  return { loan, payQual: pay, payContract: payment(loan, a.rate, a.years), gds: g, tds: t, pass: g <= gdsMax + 1e-9 && t <= tdsMax + 1e-9 };
}
