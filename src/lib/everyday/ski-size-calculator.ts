// Pure maths for the Ski size calculator (#T1735). No DOM. Rules of thumb; ski makers' own charts differ.
export type Ability = 'beginner' | 'intermediate' | 'expert';
export type Style = 'park' | 'allmountain' | 'powder';
export const ABILITY: { id: Ability; name: string; off: number }[] = [
  { id: 'beginner', name: 'Beginner', off: -13 }, { id: 'intermediate', name: 'Intermediate', off: -3 }, { id: 'expert', name: 'Expert', off: 7 },
]; // offsets from height (cm): REI's example for a 178 cm skier is 165 / 175 / 185 cm
export const STYLE: { id: Style; name: string; off: number; note: string }[] = [
  { id: 'park', name: 'Park, moguls and tight trees', off: -5, note: 'Shorter skis turn quicker.' },
  { id: 'allmountain', name: 'All-mountain', off: 0, note: 'The middle of the range.' },
  { id: 'powder', name: 'Powder and open terrain', off: 5, note: 'Longer skis float and are steadier at speed.' },
];
export type SkiResult = { ok: boolean; message: string; lengthCm: number; minCm: number; maxCm: number; poleCm: number; kid: boolean; notes: string[] };
/** Weight (kg) a skier of this height would typically weigh, from a body-mass index of 22. */
export const refWeightKg = (heightCm: number) => 22 * (heightCm / 100) ** 2;
export function skiSize(heightCm: number, weightKg: number, ageYears: number, ability: Ability, style: Style): SkiResult {
  const bad = (message: string): SkiResult => ({ ok: false, message, lengthCm: 0, minCm: 0, maxCm: 0, poleCm: 0, kid: false, notes: [] });
  if (!(heightCm > 0)) return bad('Type your height.');
  if (heightCm < 85 || heightCm > 230) return bad('That height is outside what this tool covers (85 to 230 cm, 2 ft 10 in to 7 ft 7 in).');
  const pole = Math.round((heightCm * 0.7) / 5) * 5;
  const notes: string[] = [];
  if (ageYears > 0 && ageYears < 12) {
    const young = ageYears < 6;
    const lo = Math.round(heightCm * (young ? 0.80 : 0.88)), hi = Math.round(heightCm * (young ? 0.86 : 0.95));
    notes.push(young ? 'For under 6s the tips should not quite reach the chin.' : 'For under 12s the tips should reach the middle or upper face.');
    return { ok: true, message: '', lengthCm: Math.round((lo + hi) / 2), minCm: lo, maxCm: hi, poleCm: pole, kid: true, notes };
  }
  const a = ABILITY.find((x) => x.id === ability)!, s = STYLE.find((x) => x.id === style)!;
  let len = heightCm + a.off + s.off;
  if (weightKg > 0) {
    const ratio = weightKg / refWeightKg(heightCm);
    if (ratio > 1.15) { len += 5; notes.push('Heavier than usual for your height: 5 cm longer.'); }
    else if (ratio < 0.85) { len -= 5; notes.push('Lighter than usual for your height: 5 cm shorter.'); }
  }
  len = Math.round(len);
  if (ability === 'beginner') notes.push('Avoid going too short: beginners need stability too.');
  return { ok: true, message: '', lengthCm: len, minCm: len - 5, maxCm: len + 5, poleCm: pole, kid: false, notes };
}
