// Car lease payment for #T2022. Plain TypeScript, no DOM.
// Method (checked 2026-12-08, moneyzine.com "Money factors in car leases"): depreciation = net capitalised cost - residual;
// finance charge = (net cap cost + residual) x money factor x term; payment = (depreciation + finance charge) / term;
// APR = money factor x 2400. Sales tax here is charged on each monthly payment (the common US method); rules differ by state,
// province and country, so check the official source.
export interface LeaseIn {
  msrp: number; price: number; residualPct: number; rate: number; rateIsApr: boolean; months: number;
  down: number; fees: number; feesInLease: boolean; taxPct: number;
}
export interface LeaseOut {
  mf: number; apr: number; cap: number; residual: number; depreciation: number; financeCharge: number;
  baseMonthly: number; taxMonthly: number; payment: number; atSigning: number; totalCost: number; effective: number;
}
export const mfToApr = (mf: number) => mf * 2400;
export const aprToMf = (apr: number) => apr / 2400;
export function lease(i: LeaseIn): LeaseOut {
  const mf = i.rateIsApr ? aprToMf(i.rate) : i.rate;
  const cap = i.price + (i.feesInLease ? i.fees : 0) - i.down;
  const residual = (i.msrp * i.residualPct) / 100;
  const depreciation = cap - residual;
  const financeCharge = (cap + residual) * mf * i.months;
  const baseMonthly = (depreciation + financeCharge) / i.months;
  const taxMonthly = (baseMonthly * i.taxPct) / 100;
  const payment = baseMonthly + taxMonthly;
  const atSigning = i.down + (i.feesInLease ? 0 : i.fees) + payment;
  const totalCost = i.down + (i.feesInLease ? 0 : i.fees) + payment * i.months;
  return { mf, apr: mfToApr(mf), cap, residual, depreciation, financeCharge, baseMonthly, taxMonthly, payment, atSigning, totalCost, effective: totalCost / i.months };
}
