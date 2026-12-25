// Sleep debt maths. Plain TypeScript, no DOM. An estimate, not medical advice.
// Need by age: National Sleep Foundation 2015 "appropriate" ranges (Hirshkowitz et al., Sleep Health 1(1)); fibub uses the midpoint.
export interface AgeNeed { id: string; name: string; lo: number; hi: number; mid: number }
export const NEEDS: AgeNeed[] = [
  { id: 'school', name: 'School age (6 to 13)', lo: 9, hi: 11, mid: 10 },
  { id: 'teen', name: 'Teen (14 to 17)', lo: 8, hi: 10, mid: 9 },
  { id: 'young', name: 'Young adult (18 to 25)', lo: 7, hi: 9, mid: 8 },
  { id: 'adult', name: 'Adult (26 to 64)', lo: 7, hi: 9, mid: 8 },
  { id: 'older', name: 'Older adult (65+)', lo: 7, hi: 8, mid: 7.5 },
];
export interface Debt { need: number; nights: number; slept: number; shortfall: number; surplus: number; net: number; avg: number; worst: number; nightsShort: number }
/** hours: sleep per night (NaN or blank entries are skipped). */
export function debt(need: number, hours: number[]): Debt | null {
  const h = hours.filter((v) => Number.isFinite(v) && v >= 0 && v <= 24);
  if (!(need > 0) || !h.length) return null;
  const slept = h.reduce((a, b) => a + b, 0);
  const shortfall = h.reduce((a, v) => a + Math.max(0, need - v), 0);
  const surplus = h.reduce((a, v) => a + Math.max(0, v - need), 0);
  return { need, nights: h.length, slept, shortfall, surplus, net: shortfall - surplus, avg: slept / h.length, worst: Math.min(...h), nightsShort: h.filter((v) => v < need).length };
}
/** Nights to pay off a debt (hours) by sleeping extraMin more each night. */
export const nightsToRepay = (debtHours: number, extraMin: number) => (debtHours <= 0 ? 0 : extraMin > 0 ? Math.ceil((debtHours * 60) / extraMin) : NaN);
export const fmtH = (h: number) => { const m = Math.round(Math.abs(h) * 60); return `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} min`; };
