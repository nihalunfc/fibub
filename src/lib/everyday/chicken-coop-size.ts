// Chicken coop sizing. Plain TypeScript, no DOM. #T1850
// Oregon State Extension (EC 1644): at least 3 sq ft per bird in the coop when there is a run; 8 to 10 sq ft if no outdoor access;
// 1 nest box (12 in) per about 4 birds; 5 to 10 in of roost per bird. Breed-size multipliers, run area and vent area are common
// backyard rules of thumb, NOT re-opened on 2026-12-08; every default can be edited on the page.
export const SQFT = 0.09290304, IN = 2.54;
export const SIZES = [
  { id: 'bantam', name: 'Bantam (small, under 2.5 lb)', coop: 2, run: 5, roost: 6 },
  { id: 'standard', name: 'Standard (most laying breeds)', coop: 3, run: 10, roost: 8 },
  { id: 'large', name: 'Large or heavy (Brahma, Orpington, Jersey Giant)', coop: 4, run: 12, roost: 10 },
] as const;
export const size = (id: string) => SIZES.find((s) => s.id === id) ?? SIZES[1];
export interface Opts { birds: number; size: string; run: boolean; coopPer?: number; runPer?: number; roostPer?: number; birdsPerBox?: number; ventPer?: number; }
export function plan(o: Opts) {
  const s = size(o.size), n = Math.floor(o.birds);
  if (!(n >= 1)) return null;
  const coopPer = o.coopPer ?? (o.run ? s.coop : 8), runPer = o.runPer ?? s.run, roostPer = o.roostPer ?? s.roost;
  const perBox = o.birdsPerBox ?? 4, ventPer = o.ventPer ?? 1;
  const coop = n * coopPer, run = o.run ? n * runPer : 0;
  return { birds: n, coop, run, boxes: Math.ceil(n / perBox), roostIn: n * roostPer, roostPoles: Math.ceil((n * roostPer) / 48), vent: n * ventPer, total: coop + run, coopPer, runPer };
}
/** A rectangle that gives this area with a chosen width (same units). */
export const sideFor = (area: number, width: number) => (area > 0 && width > 0 ? area / width : NaN);
