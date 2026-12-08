// Can sizes to cups, ml and ounces. Pure maths, no DOM. Sizes are typical figures: makers vary a little.
export const ML_PER_CUP = 236.588; // US cup
export const ML_PER_FLOZ = 29.5735; // US fluid ounce
export type Can = { id: string; name: string; note: string; ml: number; oz: string };
// ml is the typical volume of food in the can (cups x 236.588, rounded to the nearest ml).
export const CANS: Can[] = [
  { id: '8oz', name: '8 oz can', note: 'tomato sauce, small', ml: 237, oz: '8 oz' },
  { id: 'n1', name: '#1 picnic', note: 'soup, small veg', ml: 296, oz: '10.5 to 12 oz' },
  { id: 'n300', name: '#300', note: 'beans, pie filling, chilli', ml: 414, oz: '14 to 15.5 oz' },
  { id: 'n303', name: '#303', note: 'vegetables, fruit, tomatoes', ml: 473, oz: '15 to 17 oz' },
  { id: 'n2', name: '#2', note: 'juice, fruit, tomatoes', ml: 591, oz: '18 to 20 oz' },
  { id: 'n25', name: '#2.5', note: 'peaches, pineapple, tomatoes', ml: 828, oz: '27 to 29 oz' },
  { id: 'n3', name: '#3 cylinder', note: 'large juice, canned meats', ml: 1360, oz: '46 to 51 oz' },
  { id: 'n5', name: '#5', note: 'large fruit, juice', ml: 1656, oz: '56 oz' },
  { id: 'n10', name: '#10', note: 'catering, restaurants, bulk', ml: 2839, oz: '96 to 108 oz' },
  { id: 'm200', name: '200 g tin (metric)', note: 'small tin, tuna, tomato purée', ml: 200, oz: '7 oz' },
  { id: 'm400', name: '400 g tin (metric)', note: 'chopped tomatoes, beans, chickpeas', ml: 400, oz: '14 oz' },
  { id: 'm800', name: '800 g tin (metric)', note: 'large tomatoes, beans', ml: 800, oz: '28 oz' },
  { id: 'm2550', name: '2.5 kg tin (A10, metric)', note: 'catering', ml: 2550, oz: '90 oz' },
];
export const find = (id: string) => CANS.find((c) => c.id === id);
export const round = (v: number, d = 2) => Math.round(v * 10 ** d) / 10 ** d;
export const fromMl = (ml: number) => ({ ml: round(ml, 0), cups: round(ml / ML_PER_CUP), flOz: round(ml / ML_PER_FLOZ, 1), tbsp: round(ml / 14.7868, 1), litres: round(ml / 1000, 3) });
export function nice(cups: number): string {
  // Cups as a friendly fraction to the nearest 1/4.
  const q = Math.round(cups * 4) / 4, w = Math.floor(q), f = q - w;
  const fr = f === 0 ? '' : f === 0.25 ? '1/4' : f === 0.5 ? '1/2' : '3/4';
  return (w ? String(w) : '') + (w && fr ? ' ' : '') + fr || '0';
}
/** Volume of n cans of one size. */
export const volume = (id: string, n: number) => { const c = find(id); return c && n >= 0 && Number.isFinite(n) ? fromMl(c.ml * n) : null; };
/** How many cans of `from` fill the same volume as `n` cans of `to`. */
export const equal = (from: string, to: string, n = 1) => { const a = find(from), b = find(to); return a && b && n > 0 ? round((b.ml * n) / a.ml, 2) : null; };
/** Smallest single can with at least `ml`, or null. */
export const smallestFor = (ml: number) => [...CANS].sort((a, b) => a.ml - b.ml).find((c) => c.ml >= ml - 0.5) ?? null;
/** Recipe wants `ml`: how many cans of one size cover it (rounded up) and what is left over. */
export const cansFor = (id: string, ml: number) => { const c = find(id); if (!c || !(ml > 0)) return null; const n = Math.ceil(ml / c.ml - 1e-9); return { n, leftoverMl: round(n * c.ml - ml, 0) }; };
