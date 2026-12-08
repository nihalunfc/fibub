// Pure maths for the phone plan compare tool (#T2237). No DOM. Money in any currency.
// The visitor types every price; fibub stores no company names or real plan prices.
export type Plan = {
  name: string;
  fee: number; // monthly plan fee
  dataGb: number; // data included a month; 0 or blank = unlimited
  extraPerGb: number; // price of each extra GB over the allowance
  devicePerMonth: number; // device payment a month
  deviceMonths: number; // how many months of device payments
  upfront: number; // paid at the start for the phone (or 0)
  oneTime: number; // activation, connection or SIM fee
};
export type In = { months: number; useGb: number; taxPct: number; plans: Plan[] };

export type PlanResult = {
  name: string; service: number; overage: number; device: number; oneTimes: number; beforeTax: number; tax: number; total: number;
  perMonth: number; perGbAllowance: number | null; perGbUsed: number | null; short: number; unlimited: boolean;
};
export function planCost(p: Plan, i: In): PlanResult {
  const unlimited = !(p.dataGb > 0);
  const short = unlimited ? 0 : Math.max(0, i.useGb - p.dataGb); // GB over the allowance each month
  const overageMonth = short * p.extraPerGb;
  const service = p.fee * i.months;
  const overage = overageMonth * i.months;
  const device = p.devicePerMonth * Math.min(p.deviceMonths, i.months);
  const oneTimes = p.upfront + p.oneTime;
  const beforeTax = service + overage + device + oneTimes;
  const t = i.taxPct / 100;
  const total = beforeTax * (1 + t);
  return {
    name: p.name, service, overage, device, oneTimes, beforeTax, tax: beforeTax * t, total,
    perMonth: total / i.months,
    perGbAllowance: unlimited ? null : (p.fee * (1 + t)) / p.dataGb,
    perGbUsed: i.useGb > 0 ? ((p.fee + overageMonth) * (1 + t)) / i.useGb : null,
    short, unlimited,
  };
}
export function compare(i: In) {
  const rows = i.plans.map((p) => planCost(p, i));
  let best = -1;
  rows.forEach((r, k) => { if (best < 0 || r.total < rows[best].total - 1e-9) best = k; });
  return { rows, best, diffs: rows.map((r) => (best >= 0 ? r.total - rows[best].total : 0)) };
}
export const EXAMPLE: In = {
  months: 24, useGb: 8, taxPct: 13,
  plans: [
    { name: 'Plan A', fee: 45, dataGb: 10, extraPerGb: 0, devicePerMonth: 30, deviceMonths: 24, upfront: 0, oneTime: 50 },
    { name: 'Plan B', fee: 35, dataGb: 5, extraPerGb: 10, devicePerMonth: 0, deviceMonths: 0, upfront: 700, oneTime: 0 },
    { name: 'Plan C', fee: 60, dataGb: 0, extraPerGb: 0, devicePerMonth: 20, deviceMonths: 24, upfront: 0, oneTime: 0 },
  ],
};
export function toCsv(i: In): string {
  const { rows } = compare(i);
  const esc = (s: string) => (/[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
  const out = [`Plan,Plan fees,Extra data,Device,One-time,Tax,Total over ${i.months} months,Per month`];
  for (const r of rows) out.push([esc(r.name), r.service, r.overage, r.device, r.oneTimes, r.tax, r.total, r.perMonth].map((v) => (typeof v === 'number' ? v.toFixed(2) : v)).join(','));
  return out.join('\n');
}
