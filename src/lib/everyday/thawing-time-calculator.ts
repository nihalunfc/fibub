// Thawing times (plain TypeScript, no DOM). Source: USDA FSIS "The Big Thaw" and "Let's Talk Turkey" (checked 2026-12-05 by fibub from memory: see the guide).
export const LB_PER_KG = 2.2046226;
export const KINDS = {
  turkey: { name: 'Whole turkey', big: true },
  poultry: { name: 'Whole chicken, duck or goose', big: true },
  roast: { name: 'Large roast, ham or leg of meat', big: true },
  cuts: { name: 'Steaks, chops or chicken pieces', big: false },
  ground: { name: 'Ground (minced) meat or a small pack', big: false },
} as const;
export type Kind = keyof typeof KINDS;
/** USDA chart for a whole turkey in the fridge (days) and in cold water (hours), by weight in lb. */
export const TURKEY_FRIDGE: [number, string][] = [[12, '1 to 3 days'], [16, '3 to 4 days'], [20, '4 to 5 days'], [24, '5 to 6 days']];
export const TURKEY_WATER: [number, string][] = [[12, '2 to 6 hours'], [16, '6 to 8 hours'], [20, '8 to 10 hours'], [24, '10 to 12 hours']];
export const chart = (rows: [number, string][], lb: number): string | null => { for (const [max, t] of rows) if (lb <= max) return lb >= 4 ? t : null; return null; };
/** Fridge hours: 24 hours for each 4 to 5 lb (low = 5 lb a day, high = 4 lb a day). Small packs: overnight (8 to 24 hours) at least. */
export const fridgeHours = (lb: number, kind: Kind): { lo: number; hi: number } => {
  const lo = (lb / 5) * 24, hi = (lb / 4) * 24;
  return KINDS[kind].big ? { lo, hi } : { lo: Math.max(8, lo), hi: Math.max(24, hi) };
};
/** Cold water: 30 minutes per pound. */
export const waterHours = (lb: number) => lb * 0.5;
export const hoursText = (h: number): string => {
  if (h < 1) return `${Math.round(h * 60)} minutes`;
  if (h < 48) return `${Math.round(h * 10) / 10} hours`;
  return `${Math.round((h / 24) * 10) / 10} days`;
};
