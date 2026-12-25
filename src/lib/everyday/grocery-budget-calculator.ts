// Pure maths for the grocery budget calculator (#T2205). No DOM.
// Weekly cost of food at home per person, US dollars, from the USDA Food Plans monthly reports:
// Thrifty = June 2026 report; Low-Cost, Moderate-Cost, Liberal = May 2026 report (the 3-levels report).
// The Thrifty report lists teens as 14-19 and adults as 20-50; they are matched to 14-18 and 19-50 here.
export const PLANS = [
  { id: 'thrifty', name: 'Thrifty' },
  { id: 'low', name: 'Low-cost' },
  { id: 'moderate', name: 'Moderate-cost' },
  { id: 'liberal', name: 'Liberal' },
] as const;
export type PlanId = (typeof PLANS)[number]['id'];

// [thrifty, low, moderate, liberal]
export const GROUPS: { id: string; name: string; w: [number, number, number, number] }[] = [
  { id: 'c1', name: 'Child, 1 year', w: [26.4, 38.3, 43.1, 52.2] },
  { id: 'c2', name: 'Child, 2 to 3', w: [39.9, 39.9, 47.7, 58.0] },
  { id: 'c4', name: 'Child, 4 to 5', w: [43.4, 41.2, 51.1, 61.6] },
  { id: 'c6', name: 'Child, 6 to 8', w: [48.3, 60.3, 70.2, 82.0] },
  { id: 'c9', name: 'Child, 9 to 11', w: [55.8, 62.3, 80.7, 94.0] },
  { id: 'f12', name: 'Girl, 12 to 13', w: [51.7, 61.8, 74.2, 92.2] },
  { id: 'f14', name: 'Girl or woman, 14 to 18', w: [60.0, 62.3, 74.4, 91.8] },
  { id: 'f19', name: 'Woman, 19 to 50', w: [58.5, 63.4, 77.5, 98.8] },
  { id: 'f51', name: 'Woman, 51 to 70', w: [54.5, 61.7, 76.2, 91.8] },
  { id: 'f71', name: 'Woman, 71 and over', w: [60.2, 61.7, 76.1, 91.0] },
  { id: 'm12', name: 'Boy, 12 to 13', w: [59.7, 72.8, 90.2, 105.9] },
  { id: 'm14', name: 'Boy or man, 14 to 18', w: [75.3, 73.9, 92.6, 109.0] },
  { id: 'm19', name: 'Man, 19 to 50', w: [73.5, 72.9, 91.6, 111.8] },
  { id: 'm51', name: 'Man, 51 to 70', w: [64.8, 68.8, 86.4, 103.4] },
  { id: 'm71', name: 'Man, 71 and over', w: [61.8, 68.0, 84.0, 103.3] },
];
export const WEEKS_PER_MONTH = 52 / 12;

/** USDA's household-size adjustment: smaller homes pay more per person, bigger homes less. */
export function sizeFactor(people: number): number {
  if (!(people >= 1)) return 1;
  if (people === 1) return 1.2;
  if (people === 2) return 1.1;
  if (people === 3) return 1.05;
  if (people === 4) return 1;
  if (people <= 6) return 0.95;
  return 0.9;
}
const planIdx = (p: PlanId) => PLANS.findIndex((x) => x.id === p);
/** Adult baseline: average of a woman and a man aged 19 to 50 on a plan. */
export const adultBase = (p: PlanId) => (GROUPS.find((g) => g.id === 'f19')!.w[planIdx(p)] + GROUPS.find((g) => g.id === 'm19')!.w[planIdx(p)]) / 2;

export type Member = { group: string; count: number };
export type Out = { people: number; raw: number; factor: number; weekly: number; monthly: number; yearly: number; perPerson: number; lines: { name: string; count: number; each: number }[] };

/**
 * weekly cost for a household. adultWeekly (optional) is the weekly cost of one average adult
 * in your own country; every person is then scaled by USDA's ratio to an average adult.
 */
export function budget(members: Member[], plan: PlanId, adultWeekly?: number, adjust = true): Out {
  const i = planIdx(plan);
  const base = adultBase(plan);
  const lines: Out['lines'] = [];
  let people = 0, raw = 0;
  for (const m of members) {
    const g = GROUPS.find((x) => x.id === m.group);
    const c = Math.floor(m.count);
    if (!g || !(c > 0)) continue;
    const each = adultWeekly && adultWeekly > 0 ? (g.w[i] / base) * adultWeekly : g.w[i];
    lines.push({ name: g.name, count: c, each });
    people += c; raw += each * c;
  }
  const factor = adjust ? sizeFactor(people) : 1;
  const weekly = raw * factor;
  return { people, raw, factor, weekly, monthly: weekly * WEEKS_PER_MONTH, yearly: weekly * 52, perPerson: people ? weekly / people : 0, lines };
}
