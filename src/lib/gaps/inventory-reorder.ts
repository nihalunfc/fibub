// Economic order quantity, reorder point and safety stock. Plain maths, no DOM.

/** Inverse of the standard normal curve (Acklam's method, error under 1.2e-9). p between 0 and 1. */
export function normInv(p: number): number {
  if (!(p > 0 && p < 1)) return NaN;
  const a = [-3.969683028665376e1, 2.209460984245205e2, -2.759285104469687e2, 1.38357751867269e2, -3.066479806614716e1, 2.506628277459239];
  const b = [-5.447609879822406e1, 1.615858368580409e2, -1.556989798598866e2, 6.680131188771972e1, -1.328068155288572e1];
  const c = [-7.784894002430293e-3, -3.223964580411365e-1, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783];
  const d = [7.784695709041462e-3, 3.224671290700398e-1, 2.445134137142996, 3.754408661907416];
  const lo = 0.02425;
  if (p < lo) { const q = Math.sqrt(-2 * Math.log(p)); return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
  if (p > 1 - lo) { const q = Math.sqrt(-2 * Math.log(1 - p)); return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
  const q = p - 0.5, r = q * q;
  return ((((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q) / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
}

/** EOQ = sqrt(2 D S / H). D yearly demand, S cost per order, H holding cost per unit per year. */
export function eoq(D: number, S: number, H: number): number {
  return Math.sqrt((2 * D * S) / H);
}

export type Inputs = {
  demand: number;        // units per year
  orderCost: number;     // cost of placing one order
  holding: number;       // holding cost per unit per year (already worked out)
  unitCost: number;      // purchase price per unit (0 to leave purchase cost out)
  leadDays: number;      // days from ordering to arrival
  daysPerYear: number;   // days you sell in a year (365, or fewer if closed some days)
  method: 'service' | 'maxmin';
  servicePct: number;    // 0 to 100 (exclusive of 0 and 100)
  sdDaily: number;       // standard deviation of daily demand
  maxDaily: number;      // busiest day's demand (max-min method)
  maxLead: number;       // longest lead time in days (max-min method)
};

export type Result = {
  ok: boolean; why?: string;
  eoq: number; ordersPerYear: number; daysBetween: number;
  daily: number; leadDemand: number; z: number; safety: number; reorderPoint: number;
  orderingCost: number; holdingCost: number; purchaseCost: number; totalVariable: number; totalWithPurchase: number;
};

export function holdingFromPercent(unitCost: number, pct: number): number { return (unitCost * pct) / 100; }

export function compute(i: Inputs): Result {
  const bad = (why: string): Result => ({ ok: false, why, eoq: NaN, ordersPerYear: NaN, daysBetween: NaN, daily: NaN, leadDemand: NaN, z: NaN, safety: NaN, reorderPoint: NaN, orderingCost: NaN, holdingCost: NaN, purchaseCost: NaN, totalVariable: NaN, totalWithPurchase: NaN });
  const nums = [i.demand, i.orderCost, i.holding, i.unitCost, i.leadDays, i.daysPerYear];
  if (nums.some((x) => !Number.isFinite(x))) return bad('Fill in the demand, order cost, holding cost and lead time.');
  if (i.demand <= 0) return bad('Yearly demand must be more than 0.');
  if (i.orderCost < 0 || i.unitCost < 0 || i.leadDays < 0) return bad('Costs and lead time cannot be negative.');
  if (i.holding <= 0) return bad('Holding cost per unit per year must be more than 0.');
  if (i.daysPerYear <= 0 || i.daysPerYear > 366) return bad('Days per year should be between 1 and 366.');
  const q = eoq(i.demand, i.orderCost, i.holding);
  const orders = i.demand / q;
  const daily = i.demand / i.daysPerYear;
  const leadDemand = daily * i.leadDays;
  let z = 0, safety = 0;
  if (i.method === 'service') {
    if (!(i.servicePct > 0 && i.servicePct < 100)) return bad('Service level must be above 0 and below 100.');
    if (!Number.isFinite(i.sdDaily) || i.sdDaily < 0) return bad('Spread of daily demand cannot be negative.');
    z = normInv(i.servicePct / 100);
    safety = Math.max(0, z * i.sdDaily * Math.sqrt(i.leadDays));
  } else {
    if (!Number.isFinite(i.maxDaily) || !Number.isFinite(i.maxLead)) return bad('Fill in the busiest daily demand and the longest lead time.');
    safety = Math.max(0, i.maxDaily * i.maxLead - daily * i.leadDays);
  }
  const orderingCost = orders * i.orderCost, holdingCost = (q / 2) * i.holding;
  const purchaseCost = i.demand * i.unitCost;
  return { ok: true, eoq: q, ordersPerYear: orders, daysBetween: i.daysPerYear / orders, daily, leadDemand, z, safety, reorderPoint: leadDemand + safety, orderingCost, holdingCost, purchaseCost, totalVariable: orderingCost + holdingCost, totalWithPurchase: orderingCost + holdingCost + purchaseCost };
}
