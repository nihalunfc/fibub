// Price per square foot / metre for homes. Pure maths, no DOM.
export const FT2_PER_M2 = 10.7639104;
export type Unit = 'ft' | 'm';
export interface Listing { price: number; area: number; adjust: number; rentMonthly: number }
export interface Result {
  ok: boolean; why: string;
  adjPrice: number; perFt2: number; perM2: number;
  areaFt2: number; areaM2: number;
  rentPerFt2Year: number; rentPerM2Year: number; grossYieldPct: number; priceToRent: number;
}
const bad = (why: string): Result => ({ ok: false, why, adjPrice: 0, perFt2: 0, perM2: 0, areaFt2: 0, areaM2: 0, rentPerFt2Year: 0, rentPerM2Year: 0, grossYieldPct: 0, priceToRent: 0 });
/** area is in `unit`; adjust is the value you give to a garage, lot, finished basement etc. that is taken off the price first. */
export function perArea(l: Listing, unit: Unit): Result {
  if (!isFinite(l.price) || l.price <= 0) return bad('Type the asking price.');
  if (!isFinite(l.area) || l.area <= 0) return bad('Type the floor area (more than 0).');
  const adj = isFinite(l.adjust) && l.adjust > 0 ? l.adjust : 0;
  if (adj >= l.price) return bad('The amount taken off must be less than the price.');
  const areaFt2 = unit === 'ft' ? l.area : l.area * FT2_PER_M2;
  const areaM2 = unit === 'm' ? l.area : l.area / FT2_PER_M2;
  const adjPrice = l.price - adj;
  const rent = isFinite(l.rentMonthly) && l.rentMonthly > 0 ? l.rentMonthly : 0;
  return {
    ok: true, why: '', adjPrice, areaFt2, areaM2, perFt2: adjPrice / areaFt2, perM2: adjPrice / areaM2,
    rentPerFt2Year: rent ? (rent * 12) / areaFt2 : 0, rentPerM2Year: rent ? (rent * 12) / areaM2 : 0,
    grossYieldPct: rent ? ((rent * 12) / l.price) * 100 : 0, priceToRent: rent ? l.price / (rent * 12) : 0,
  };
}
/** How much more (+) or less (-) A costs per area than B, as a percent. */
export const diffPct = (a: number, b: number) => (b > 0 ? ((a - b) / b) * 100 : 0);
