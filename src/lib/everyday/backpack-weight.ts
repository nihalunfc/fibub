// Pack weight against body weight. Percent limits are guidance ranges, not rules.
export const LB = 0.45359237; // kg per pound
export type Kind = 'school' | 'childhike' | 'adulthike';
export const KINDS: Record<Kind, { name: string; lo: number; hi: number; note: string }> = {
  school: { name: 'School bag', lo: 10, hi: 15, note: 'The American Academy of Pediatrics advice, as quoted by Children\'s Hospital Los Angeles: no more than 10 to 15% of body weight.' },
  childhike: { name: 'Child on a hike', lo: 10, hi: 20, note: 'Appalachian Mountain Club page: 10 to 20% of body weight; 10% or less is the more careful end; 15 to 20% only for a strong, fit child who is not in a growth spurt.' },
  adulthike: { name: 'Adult on a hike', lo: 10, hi: 20, note: 'A common rule of thumb of 10 to 20%, not confirmed from an official source. Edit the percentages to suit you.' },
};
export interface PackIn { bodyKg: number; baseKg: number; foodKg: number; waterL: number; fuelKg: number; lo: number; hi: number; }
export function pack(i: PackIn) {
  if (!(i.bodyKg > 0)) return { ok: false as const, msg: 'Type a body weight above 0.' };
  if ([i.baseKg, i.foodKg, i.waterL, i.fuelKg].some((v) => !(v >= 0) || !Number.isFinite(v))) return { ok: false as const, msg: 'Weights cannot be negative. Use 0 for none.' };
  if (!(i.lo > 0) || !(i.hi >= i.lo) || i.hi > 100) return { ok: false as const, msg: 'Type a limit range such as 10 to 20 (the second at least the first, up to 100).' };
  const water = i.waterL; // 1 litre of water weighs 1 kg
  const consumables = i.foodKg + water + i.fuelKg;
  const total = i.baseKg + consumables;
  if (!(total > 0)) return { ok: false as const, msg: 'Add some weight to the pack to see the percentage.' };
  const pct = (total / i.bodyKg) * 100;
  const loKg = (i.bodyKg * i.lo) / 100, hiKg = (i.bodyKg * i.hi) / 100;
  return {
    ok: true as const, total, consumables, pct, loKg, hiKg,
    status: pct <= i.lo ? 'within' : pct <= i.hi ? 'inside' : 'over',
    cutToHi: Math.max(0, total - hiKg), cutToLo: Math.max(0, total - loKg),
    consumablesPct: (consumables / total) * 100, basePct: (i.baseKg / i.bodyKg) * 100,
  };
}
