// Profit per order on a marketplace. Plain maths, no DOM.
export type Inputs = {
  price: number;          // what the customer pays you, before sales tax
  cost: number;           // your product cost per unit
  commissionPct: number;  // marketplace commission, % of price
  fixedFee: number;       // fixed fee per order
  paymentPct: number;     // payment fee, % of price
  shipping: number;       // shipping you pay per order
  adCost: number;         // advertising cost per order
  feeTaxPct: number;      // tax charged on the fees (for example GST on fees)
  returnsPct: number;     // share of orders that come back, 0 to 100
  returnLoss: number;     // money lost on each returned order (return shipping, fees not refunded, damaged stock)
};
const n = (x: number) => (Number.isFinite(x) ? x : 0);

export function compute(i: Inputs) {
  const commission = (i.price * n(i.commissionPct)) / 100;
  const payment = (i.price * n(i.paymentPct)) / 100;
  const fees = commission + payment + n(i.fixedFee);
  const feeTax = (fees * n(i.feeTaxPct)) / 100;
  const profitKept = i.price - n(i.cost) - fees - feeTax - n(i.shipping) - n(i.adCost);
  const r = Math.min(100, Math.max(0, n(i.returnsPct))) / 100;
  const profit = (1 - r) * profitKept - r * n(i.returnLoss);
  return { commission, payment, fixed: n(i.fixedFee), feeTax, totalFees: fees + feeTax, profitKept, profit, marginPct: i.price > 0 ? (profit / i.price) * 100 : NaN, returnDrag: profitKept - profit };
}

/** Price where the expected profit per order equals targetMarginPct of the price (0 = break-even). NaN if fees eat the whole price. */
export function priceFor(i: Inputs, targetMarginPct: number): number {
  const r = Math.min(100, Math.max(0, n(i.returnsPct))) / 100, t = 1 + n(i.feeTaxPct) / 100;
  const a = (1 - r) * (1 - ((n(i.commissionPct) + n(i.paymentPct)) / 100) * t);
  const b = (1 - r) * (n(i.cost) + n(i.fixedFee) * t + n(i.shipping) + n(i.adCost)) + r * n(i.returnLoss);
  const d = a - targetMarginPct / 100;
  return d > 0 ? b / d : NaN;
}
