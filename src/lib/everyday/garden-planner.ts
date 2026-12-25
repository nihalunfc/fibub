// Garden planner: crop table and date maths (plain TypeScript, no DOM).
export const FT_PER_M = 3.28084;
export type Frost = 'hardy' | 'half' | 'tender';
export interface Crop {
  id: string; name: string;
  perSqFt: number;      // plants in one 1 ft square (square-foot method)
  inRow: number;        // inches between plants in a row
  rowGap: number;       // inches between rows
  days: number;         // days to first harvest, from sowing or from planting out
  frost: Frost;
  offset: number;       // weeks from the last spring frost to sow (or plant out): negative = before
  indoors?: number;     // weeks before planting out to start indoors
}
// fibub's own rounded working (see the page for sources); days are typical, varieties differ.
export const CROPS: Crop[] = [
  { id: 'lettuce', name: 'Lettuce', perSqFt: 4, inRow: 8, rowGap: 12, days: 50, frost: 'hardy', offset: -3 },
  { id: 'spinach', name: 'Spinach', perSqFt: 9, inRow: 4, rowGap: 12, days: 45, frost: 'hardy', offset: -5 },
  { id: 'radish', name: 'Radish', perSqFt: 16, inRow: 2, rowGap: 8, days: 28, frost: 'hardy', offset: -4 },
  { id: 'carrot', name: 'Carrot', perSqFt: 16, inRow: 3, rowGap: 12, days: 70, frost: 'hardy', offset: -3 },
  { id: 'beet', name: 'Beetroot', perSqFt: 9, inRow: 4, rowGap: 12, days: 55, frost: 'hardy', offset: -3 },
  { id: 'peas', name: 'Peas', perSqFt: 8, inRow: 2, rowGap: 24, days: 65, frost: 'hardy', offset: -5 },
  { id: 'onion', name: 'Onion', perSqFt: 9, inRow: 4, rowGap: 12, days: 100, frost: 'hardy', offset: -4 },
  { id: 'kale', name: 'Kale', perSqFt: 1, inRow: 18, rowGap: 24, days: 55, frost: 'hardy', offset: -3, indoors: 6 },
  { id: 'broccoli', name: 'Broccoli', perSqFt: 1, inRow: 18, rowGap: 30, days: 70, frost: 'hardy', offset: -2, indoors: 6 },
  { id: 'chard', name: 'Swiss chard', perSqFt: 4, inRow: 8, rowGap: 18, days: 55, frost: 'half', offset: -2 },
  { id: 'potato', name: 'Potato', perSqFt: 1, inRow: 12, rowGap: 30, days: 90, frost: 'half', offset: -2 },
  { id: 'bush-beans', name: 'Bush beans', perSqFt: 9, inRow: 4, rowGap: 24, days: 55, frost: 'tender', offset: 1 },
  { id: 'cucumber', name: 'Cucumber', perSqFt: 2, inRow: 12, rowGap: 48, days: 55, frost: 'tender', offset: 1 },
  { id: 'zucchini', name: 'Zucchini', perSqFt: 0.25, inRow: 24, rowGap: 36, days: 50, frost: 'tender', offset: 1 },
  { id: 'sweetcorn', name: 'Sweetcorn', perSqFt: 4, inRow: 10, rowGap: 30, days: 80, frost: 'tender', offset: 1 },
  { id: 'basil', name: 'Basil', perSqFt: 4, inRow: 10, rowGap: 18, days: 60, frost: 'tender', offset: 1 },
  { id: 'tomato', name: 'Tomato', perSqFt: 1, inRow: 24, rowGap: 36, days: 75, frost: 'tender', offset: 1, indoors: 6 },
  { id: 'pepper', name: 'Pepper', perSqFt: 1, inRow: 18, rowGap: 30, days: 75, frost: 'tender', offset: 2, indoors: 8 },
];
export const plantsFor = (c: Crop, areaSqFt: number, method: 'sqft' | 'row'): number => {
  if (!(areaSqFt > 0)) return 0;
  return method === 'sqft' ? Math.floor(areaSqFt * c.perSqFt + 1e-9) : Math.floor((areaSqFt * 144) / (c.inRow * c.rowGap) + 1e-9);
};
export const spacingText = (c: Crop, method: 'sqft' | 'row'): string =>
  method === 'sqft' ? `${c.perSqFt >= 1 ? c.perSqFt : '1 per ' + 1 / c.perSqFt} ${c.perSqFt >= 1 ? 'per sq ft' : 'sq ft'}` : `${c.inRow} in apart, rows ${c.rowGap} in apart`;
const DAY = 86400000;
const parse = (s: string): number => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s); return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) : NaN; };
const iso = (t: number) => new Date(t).toISOString().slice(0, 10);
export const fmtDate = (s: string) => { const t = parse(s); return Number.isNaN(t) ? s : new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' }); };
export function planDates(ids: string[], lastFrost: string, firstFrost: string) {
  const last = parse(lastFrost), first = parse(firstFrost);
  const items: { date: string; text: string }[] = [], warnings: string[] = [];
  if (Number.isNaN(last) || Number.isNaN(first)) return { ok: false, items, warnings };
  if (first <= last) warnings.push('Your first autumn frost is not after your last spring frost: check both dates (they should be in the same year).');
  for (const c of CROPS.filter((x) => ids.includes(x.id))) {
    const plant = last + c.offset * 7 * DAY;
    if (c.indoors) {
      items.push({ date: iso(plant - c.indoors * 7 * DAY), text: `${c.name}: start seeds indoors` });
      items.push({ date: iso(plant), text: `${c.name}: plant out${c.frost === 'tender' ? ' (only once frost has passed)' : ''}` });
    } else items.push({ date: iso(plant), text: `${c.name}: sow outdoors${c.frost === 'hardy' ? ' (frost-tolerant, can go in early)' : c.frost === 'half' ? ' (tolerates a light frost)' : ' (frost-tender: wait until frost has passed)'}` });
    const harvest = plant + c.days * DAY;
    items.push({ date: iso(harvest), text: `${c.name}: first harvest about now (${c.days} days)` });
    if (c.frost !== 'hardy' && first > last && harvest > first) warnings.push(`${c.name} may not be ready before your first autumn frost (about ${fmtDate(iso(harvest))} vs ${fmtDate(firstFrost)}): start indoors, choose a quick variety or cover it.`);
  }
  items.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  return { ok: true, items, warnings };
}
