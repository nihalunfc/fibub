// Marketing and ad metrics from whatever numbers are known. Plain maths, no DOM.
export type Inputs = { spend: number; impressions: number; clicks: number; conversions: number; revenue: number; otherCosts: number; engagements: number; audience: number };
const ok = (...a: number[]) => a.every((x) => Number.isFinite(x));
const div = (a: number, b: number) => (ok(a, b) && b !== 0 ? a / b : NaN);

export function compute(i: Inputs) {
  const cost = ok(i.spend) ? i.spend + (ok(i.otherCosts) ? i.otherCosts : 0) : NaN;
  return {
    cpm: ok(i.spend, i.impressions) ? div(i.spend, i.impressions) * 1000 : NaN,
    cpc: div(i.spend, i.clicks),
    ctr: div(i.clicks, i.impressions) * 100,
    cvr: div(i.conversions, i.clicks) * 100,
    cpa: div(i.spend, i.conversions),
    roas: div(i.revenue, i.spend),
    roi: ok(i.revenue) ? div(i.revenue - cost, cost) * 100 : NaN,
    engagement: div(i.engagements, i.audience) * 100,
  };
}
