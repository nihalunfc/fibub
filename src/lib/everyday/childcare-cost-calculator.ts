// Pure maths for the childcare cost calculator (#T2380). No DOM.
export type In = { kids: number; weeks: number; dayWeek: number; sibling: number; dayHelp: number; nannyHour: number; nannyHours: number; nannyTax: number; nannyHelp: number; pay: number; extras: number; saved: number };
export type Way = { id: 'daycare' | 'nanny' | 'home'; name: string; gross: number; help: number; net: number };
/** Yearly cost of each choice after the credits and subsidies typed in. A parent at home costs the take-home pay and benefits given up, less work costs saved. */
export function childcare(i: In): Way[] | string {
  if (!(Number.isInteger(i.kids) && i.kids >= 1 && i.kids <= 8)) return 'Type how many children need care, from 1 to 8.';
  if (!(i.weeks > 0 && i.weeks <= 53)) return 'Weeks of care a year must be from 1 to 53.';
  if (!(i.sibling >= 0 && i.sibling <= 100)) return 'The sibling discount must be from 0 to 100%.';
  for (const k of ['dayWeek', 'dayHelp', 'nannyHour', 'nannyHours', 'nannyTax', 'nannyHelp', 'pay', 'extras', 'saved'] as const) if (!(i[k] >= 0)) return 'Every amount must be a number, 0 or more.';
  const day = i.dayWeek * i.weeks * (1 + (i.kids - 1) * (1 - i.sibling / 100));
  const nanny = i.nannyHour * i.nannyHours * i.weeks * (1 + i.nannyTax / 100);
  const mk = (id: Way['id'], name: string, gross: number, help: number): Way => ({ id, name, gross, help: Math.min(help, gross), net: Math.max(0, gross - help) });
  return [mk('daycare', 'Daycare or nursery', day, i.dayHelp), mk('nanny', 'Nanny at home', nanny, i.nannyHelp), mk('home', 'A parent stays home', i.pay + i.extras, i.saved)].sort((a, b) => a.net - b.net);
}
