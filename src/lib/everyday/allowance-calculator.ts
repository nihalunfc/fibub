// Pocket money (allowance) maths. Plain TypeScript, no DOM. Amounts are in whatever currency the family uses.
export type Freq = 'week' | 'fortnight' | 'month';
export const PER_WEEK: Record<Freq, number> = { week: 1, fortnight: 0.5, month: 12 / 52 };
/** Rule of thumb: so much per year of age per week (the popular "a dollar per year of age"). Not an official rate. */
export const baseWeekly = (age: number, perYear: number) => (age >= 0 && perYear >= 0 ? age * perYear : NaN);
/** Weekly money: base plus paid chores. */
export const weeklyTotal = (base: number, chores: number, perChore: number) => base + Math.max(0, chores) * Math.max(0, perChore);
/** Convert a weekly amount into the pay period (a month is 52/12 weeks). */
export const perPeriod = (weekly: number, f: Freq) => weekly / PER_WEEK[f];
/** Split an amount into spend, save and give by percentages (they must add up to 100). */
export function split(total: number, spendPct: number, savePct: number, givePct: number) {
  const sum = spendPct + savePct + givePct;
  if (![spendPct, savePct, givePct].every((p) => p >= 0 && Number.isFinite(p)) || Math.abs(sum - 100) > 0.01) return null;
  return { spend: (total * spendPct) / 100, save: (total * savePct) / 100, give: (total * givePct) / 100 };
}
/** Whole weeks until savings reach a goal (0 if already there; NaN if nothing is saved each week). */
export function weeksToGoal(cost: number, saved: number, weeklySave: number) {
  if (!(cost > 0)) return NaN;
  const need = cost - Math.max(0, saved || 0);
  if (need <= 0) return 0;
  return weeklySave > 0 ? Math.ceil(need / weeklySave - 1e-9) : NaN;
}
export const addWeeks = (d: Date, w: number) => { const x = new Date(d.getTime()); x.setUTCDate(x.getUTCDate() + w * 7); return x; };
