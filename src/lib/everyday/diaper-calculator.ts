// Diaper maths for the diaper calculator (#T2006). Plain TypeScript, no DOM.
// Sizes and weight ranges follow Pampers' public size chart; changes per day are the "up to" figures on the same
// page. Brand ranges vary, so every number here is an estimate.
export interface Band { size: string; from: number; to: number; perDay: number; lb: [number, number]; }
export const BANDS: Band[] = [
  { size: 'Newborn', from: 0, to: 1, perDay: 10, lb: [0, 10] },
  { size: 'Size 1', from: 1, to: 3, perDay: 9, lb: [8, 14] },
  { size: 'Size 2', from: 3, to: 6, perDay: 8, lb: [10, 22] },
  { size: 'Size 3', from: 6, to: 12, perDay: 7, lb: [13, 26] },
  { size: 'Size 4', from: 12, to: 24, perDay: 7, lb: [15, 34] },
  { size: 'Size 5', from: 24, to: 36, perDay: 6, lb: [20, 37] },
  { size: 'Size 6', from: 36, to: 60, perDay: 6, lb: [23, 44] },
];
export const SIZE7 = { size: 'Size 7', lb: [26, 50] as [number, number] };
export const DAYS_PER_MONTH = 30.4375;
export const LB_PER_KG = 2.20462;

/** Typical size at an age in months (by age, not weight). */
export function sizeAtAge(m: number): Band { return BANDS.find((b) => m >= b.from && m < b.to) ?? BANDS[BANDS.length - 1]; }
/** Changes per day at an age (the size's figure). */
export function perDayAtAge(m: number): number { return sizeAtAge(m).perDay; }

/** Sizes whose weight range holds this weight (in lb). Empty if outside every range. */
export function sizesForWeight(lb: number): string[] {
  if (!(lb > 0)) return [];
  const all = [...BANDS.map((b) => ({ size: b.size, lb: b.lb })), SIZE7];
  return all.filter((b) => lb >= b.lb[0] && lb <= b.lb[1]).map((b) => b.size);
}
export interface Row { size: string; months: number; diapers: number; packs: number; cost: number; }
/** Diapers from age `from` to age `to` (months), stopping at `potty`. `scale` multiplies the changes per day (1 = chart). */
export function plan(from: number, to: number, potty: number, scale: number, packSize: number, packPrice: number): { rows: Row[]; diapers: number; packs: number; cost: number } {
  const end = Math.min(to, potty);
  const rows: Row[] = [];
  for (const b of BANDS) {
    const a = Math.max(from, b.from), z = Math.min(end, b.to);
    if (z <= a) continue;
    const months = z - a;
    const diapers = Math.round(months * DAYS_PER_MONTH * b.perDay * scale);
    const packs = packSize > 0 ? Math.ceil(diapers / packSize) : 0;
    rows.push({ size: b.size, months, diapers, packs, cost: packs * packPrice });
  }
  return { rows, diapers: rows.reduce((s, r) => s + r.diapers, 0), packs: rows.reduce((s, r) => s + r.packs, 0), cost: rows.reduce((s, r) => s + r.cost, 0) };
}
/** Cloth: a stash bought once, plus the wash cost per load. */
export function cloth(diapers: number, stash: number, each: number, perLoad: number, loadCost: number): number {
  return stash * each + (perLoad > 0 ? Math.ceil(diapers / perLoad) * loadCost : 0);
}
