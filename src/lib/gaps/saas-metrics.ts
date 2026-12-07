// SaaS metrics from one month of typed numbers. Plain maths, no DOM.
export type Inputs = {
  custStart: number; custNew: number; custLost: number;
  mrrStart: number; mrrNew: number; mrrExpansion: number; mrrContraction: number; mrrChurned: number;
  spend: number;        // sales and marketing spend in the month
  grossMarginPct: number;
};
const f = Number.isFinite;
const div = (a: number, b: number) => (f(a) && f(b) && b !== 0 ? a / b : NaN);

export function compute(i: Inputs) {
  const custEnd = i.custStart + i.custNew - i.custLost;
  const mrrEnd = i.mrrStart + i.mrrNew + i.mrrExpansion - i.mrrContraction - i.mrrChurned;
  const gm = i.grossMarginPct / 100;
  const arpu = div(mrrEnd, custEnd);
  const customerChurn = div(i.custLost, i.custStart);
  const grossRevenueChurn = div(i.mrrContraction + i.mrrChurned, i.mrrStart);
  const netRevenueChurn = div(i.mrrContraction + i.mrrChurned - i.mrrExpansion, i.mrrStart);
  const nrr = div(i.mrrStart + i.mrrExpansion - i.mrrContraction - i.mrrChurned, i.mrrStart);
  const monthlyProfitPerCustomer = arpu * gm;
  const ltv = customerChurn > 0 ? monthlyProfitPerCustomer / customerChurn : NaN;
  const cac = div(i.spend, i.custNew);
  return {
    custEnd, mrrEnd, arr: mrrEnd * 12, arpu, customerChurn, grossRevenueChurn, netRevenueChurn, nrr,
    lifetimeMonths: customerChurn > 0 ? 1 / customerChurn : NaN,
    ltv, cac, ltvCac: div(ltv, cac), paybackMonths: div(cac, monthlyProfitPerCustomer),
  };
}
