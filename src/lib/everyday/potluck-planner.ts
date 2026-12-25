// Pure maths for the potluck planner (#T2203). No DOM.
export const COURSES = [
  { id: 'main', name: 'Mains', per: 1 },
  { id: 'side', name: 'Sides and salads', per: 1.5 },
  { id: 'dessert', name: 'Desserts', per: 1 },
  { id: 'drink', name: 'Drinks', per: 1.5 },
] as const;
export type CourseId = (typeof COURSES)[number]['id'];
export const TAGS = ['Vegetarian', 'Vegan', 'Gluten-free', 'Nut-free', 'Dairy-free', 'Halal', 'Contains nuts'] as const;
export type Row = { who: string; course: CourseId; dish: string; servings: number; tags: string[] };

/** servings needed per course: guests x servings each guest eats from that course (editable) */
export function needed(guests: number, per: number): number { return guests > 0 ? Math.ceil(guests * per) : 0; }
/** dish slots to fill: servings needed divided by servings in a typical dish, rounded up */
export function slots(guests: number, per: number, perDish: number): number { return perDish > 0 ? Math.ceil(needed(guests, per) / perDish) : 0; }

export type CourseSummary = { id: CourseId; name: string; need: number; slots: number; dishes: number; have: number; gap: number; openSlots: number };
export function summary(rows: Row[], guests: number, perDish: number, pers: Partial<Record<CourseId, number>> = {}): CourseSummary[] {
  return COURSES.map((c) => {
    const per = pers[c.id] ?? c.per;
    const mine = rows.filter((r) => r.course === c.id && r.dish.trim() !== '');
    const have = mine.reduce((s, r) => s + (r.servings > 0 ? r.servings : 0), 0);
    const need = needed(guests, per), sl = slots(guests, per, perDish);
    return { id: c.id, name: c.name, need, slots: sl, dishes: mine.length, have, gap: Math.max(0, need - have), openSlots: Math.max(0, sl - mine.length) };
  });
}
/** how many dishes carry each dietary tag, among dishes that are named */
export function tagCounts(rows: Row[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const t of TAGS) out[t] = 0;
  for (const r of rows) if (r.dish.trim() !== '') for (const t of r.tags) if (t in out) out[t]++;
  return out;
}
/** plain-text sheet to copy or paste in a group chat */
export function sheetText(title: string, rows: Row[], guests: number, perDish: number): string {
  const lines = [title || 'Potluck', `${guests} guests`, ''];
  for (const s of summary(rows, guests, perDish)) {
    lines.push(`${s.name}: ${s.have} of ${s.need} servings${s.openSlots ? `, ${s.openSlots} more dish${s.openSlots > 1 ? 'es' : ''} needed` : ''}`);
    for (const r of rows.filter((x) => x.course === s.id && x.dish.trim() !== '')) lines.push(`  - ${r.dish} (${r.who || 'someone'}, ${r.servings} servings${r.tags.length ? ', ' + r.tags.join(', ') : ''})`);
  }
  return lines.join('\n');
}
