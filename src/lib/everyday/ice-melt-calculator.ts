// How much de-icer or sand a paved area needs. Plain TypeScript, no DOM.
// Salt rates follow the Minnesota Pollution Control Agency table for dry salt (lb per 1,000 sq ft, snow / freezing rain),
// pavement temperature bands; other products are fibub estimates. Checked 2026-12-08 for the MPCA and SmartWinterSalt pages.
export type Product = 'rock-salt' | 'cacl2' | 'mgcl2' | 'sand';
export const PRODUCTS: Record<Product, { name: string; lowF: number | null; factor: number; bagLb: number; bagCost: number; note: string }> = {
  'rock-salt': { name: 'Rock salt (sodium chloride)', lowF: 15, factor: 1, bagLb: 50, bagCost: 8, note: 'Cheapest. Stops working near 15 F (-9 C) pavement. Hard on plants, pet paws, concrete and metal.' },
  'cacl2': { name: 'Calcium chloride', lowF: -20, factor: 0.7, bagLb: 50, bagCost: 35, note: 'Works to about -20 F (-29 C) and gives off heat. Strong on skin and paws: wear gloves, rinse pet feet.' },
  'mgcl2': { name: 'Magnesium chloride', lowF: -10, factor: 0.8, bagLb: 50, bagCost: 25, note: 'Works to about -10 F (-23 C). Milder on plants and concrete than rock salt, still not pet-safe to eat.' },
  'sand': { name: 'Sand (traction only)', lowF: null, factor: 0, bagLb: 50, bagCost: 6, note: 'Never melts ice, but gives grip at any temperature. Sweep it up in spring so it does not wash into drains.' },
};
export const SAND_LB_PER_1000 = 200; // fibub estimate for a thin gritting layer
export const HOME_MAX_LB_PER_1000 = 4; // SmartWinterSalt homeowner maximum for salt

/** Dry-salt lb per 1,000 sq ft for a pavement temperature in F. ice = freezing rain or a glaze, else snow. */
export function saltRate(tempF: number, ice: boolean): number {
  if (tempF > 30) return ice ? 1.5 : 0.75;
  if (tempF > 25) return ice ? 2 : 1.5;
  if (tempF > 20) return ice ? 3 : 2.5;
  if (tempF > 15) return ice ? 3 : 2.75;
  if (tempF >= 0) return 3;
  return 4.5;
}
export type In = { areaSqFt: number; product: Product; tempF: number; ice: boolean; bagLb: number; bagCost: number };
export type Out = { ok: true; lbPer1000: number; lb: number; kg: number; bags: number; cost: number; works: boolean; lowF: number | null; mugs: number; overHome: boolean; note: string } | { ok: false; msg: string };

export function iceMelt(i: In): Out {
  const bad = (m: string): Out => ({ ok: false, msg: m });
  if (!(i.areaSqFt > 0) || !Number.isFinite(i.areaSqFt)) return bad('Type the area as a number more than 0 (length and width, or the area itself).');
  if (!Number.isFinite(i.tempF) || i.tempF < -60 || i.tempF > 60) return bad('Type a pavement temperature between -60 and 60 F (-51 and 16 C).');
  if (!(i.bagLb > 0) || !(i.bagCost >= 0)) return bad('Bag weight must be more than 0 and the price 0 or more.');
  const p = PRODUCTS[i.product];
  const rate = i.product === 'sand' ? SAND_LB_PER_1000 : saltRate(i.tempF, i.ice) * p.factor;
  const lb = (i.areaSqFt / 1000) * rate;
  const bags = Math.max(1, Math.ceil(lb / i.bagLb - 1e-9));
  const works = p.lowF === null ? true : i.tempF >= p.lowF;
  return { ok: true, lbPer1000: rate, lb, kg: lb * 0.45359237, bags, cost: bags * i.bagCost, works, lowF: p.lowF, mugs: lb / 0.75, overHome: i.product !== 'sand' && rate > HOME_MAX_LB_PER_1000, note: p.note };
}
