// Macro targets from calories, a protein goal per kg and a fat share, split across meals and snacks. Pure maths, no DOM.
// Energy per gram (Atwater general factors): protein 4, carbohydrate 4, fat 9 kcal.
export const KCAL = { p: 4, c: 4, f: 9 };
export interface In { kcal: number; weightKg: number; proteinPerKg: number; fatPct: number; meals: number; snacks: number; snackPct: number }
export interface Macro { kcal: number; p: number; f: number; c: number }
const pos = (x: number) => (Number.isFinite(x) && x > 0 ? x : 0);
export function macros(i: In): { total: Macro; rows: { label: string; m: Macro }[]; carbPct: number; fatPct: number; proteinPct: number; error: string } {
  const kcal = pos(i.kcal), p = pos(i.weightKg) * pos(i.proteinPerKg);
  const f = (kcal * Math.min(100, pos(i.fatPct)) / 100) / KCAL.f;
  const cKcal = kcal - p * KCAL.p - f * KCAL.f;
  const empty = { total: { kcal, p, f, c: 0 }, rows: [], carbPct: 0, fatPct: 0, proteinPct: 0 };
  if (kcal <= 0) return { ...empty, error: 'Type a calorie target above 0.' };
  if (cKcal < 0) return { ...empty, error: `Protein and fat already use more than ${Math.round(kcal)} calories. Lower the protein or fat, or raise the calories.` };
  const total: Macro = { kcal, p, f, c: cKcal / KCAL.c };
  const meals = Math.min(6, Math.max(1, Math.round(pos(i.meals) || 1))), snacks = Math.min(4, Math.max(0, Math.round(pos(i.snacks))));
  const snackShare = snacks ? Math.min(pos(i.snackPct), 100 / (snacks + 1)) / 100 : 0;
  const mealShare = (1 - snackShare * snacks) / meals;
  const rows: { label: string; m: Macro }[] = [];
  const part = (s: number): Macro => ({ kcal: kcal * s, p: p * s, f: f * s, c: total.c * s });
  for (let n = 1; n <= meals; n++) rows.push({ label: `Meal ${n}`, m: part(mealShare) });
  for (let n = 1; n <= snacks; n++) rows.push({ label: snacks === 1 ? 'Snack' : `Snack ${n}`, m: part(snackShare) });
  return { total, rows, carbPct: cKcal / kcal * 100, fatPct: f * KCAL.f / kcal * 100, proteinPct: p * KCAL.p / kcal * 100, error: '' };
}
