// Food storage times: fibub's own wording of the USDA FSIS / FDA cold food storage charts (plain TypeScript, no DOM).
// Fridge at 40 F (4 C) or below; freezer at 0 F (-18 C). Figures written from memory, not re-checked online on 2026-12-05.
export interface Food { id: string; name: string; cat: string; fr: [number, number] | null; fz: [number, number] | null; note?: string }
// fr = fridge days [low, high]; fz = freezer months [low, high] (best quality; frozen food stays safe at 0 F).
export const CATS = ['Eggs and dairy', 'Raw meat and poultry', 'Fish and shellfish', 'Cooked food and leftovers', 'Fruit, vegetables and sauces'] as const;
export const FOODS: Food[] = [
  { id: 'eggs', name: 'Eggs, fresh in the shell', cat: CATS[0], fr: [21, 35], fz: null, note: 'Do not freeze in the shell. Beaten whole eggs, whites and yolks can be frozen (about a year for whites).' },
  { id: 'eggs-hard', name: 'Eggs, hard-cooked', cat: CATS[0], fr: [7, 7], fz: null, note: 'Hard-cooked eggs do not freeze well.' },
  { id: 'milk', name: 'Milk', cat: CATS[0], fr: [7, 7], fz: [3, 3], note: 'Use by the date on the carton if sooner. Leave room for it to expand.' },
  { id: 'yogurt', name: 'Yogurt', cat: CATS[0], fr: [7, 14], fz: [1, 2] },
  { id: 'butter', name: 'Butter', cat: CATS[0], fr: [30, 90], fz: [6, 9] },
  { id: 'cheese-hard', name: 'Hard cheese, opened', cat: CATS[0], fr: [21, 28], fz: [6, 6], note: 'Freezing can make it crumbly.' },
  { id: 'cheese-soft', name: 'Soft cheese, opened', cat: CATS[0], fr: [7, 14], fz: null, note: 'Freezing changes the texture. Follow the pack if it says sooner.' },
  { id: 'icecream', name: 'Ice cream', cat: CATS[0], fr: null, fz: [2, 4], note: 'Keep it in the freezer.' },
  { id: 'mince-red', name: 'Ground beef, pork or lamb, raw', cat: CATS[1], fr: [1, 2], fz: [3, 4] },
  { id: 'mince-poultry', name: 'Ground turkey or chicken, raw', cat: CATS[1], fr: [1, 2], fz: [3, 4] },
  { id: 'steak', name: 'Beef, veal or lamb steaks, raw', cat: CATS[1], fr: [3, 5], fz: [6, 12] },
  { id: 'chops', name: 'Pork chops, raw', cat: CATS[1], fr: [3, 5], fz: [4, 6] },
  { id: 'roast', name: 'Roasts (beef, pork, lamb), raw', cat: CATS[1], fr: [3, 5], fz: [4, 12] },
  { id: 'chicken-whole', name: 'Whole chicken or turkey, raw', cat: CATS[1], fr: [1, 2], fz: [12, 12] },
  { id: 'chicken-parts', name: 'Chicken or turkey pieces, raw', cat: CATS[1], fr: [1, 2], fz: [9, 9] },
  { id: 'sausage', name: 'Fresh sausage, raw', cat: CATS[1], fr: [1, 2], fz: [1, 2] },
  { id: 'bacon', name: 'Bacon', cat: CATS[1], fr: [7, 7], fz: [1, 1] },
  { id: 'hotdogs', name: 'Hot dogs, opened', cat: CATS[1], fr: [7, 7], fz: [1, 2], note: 'Unopened packs keep about 2 weeks.' },
  { id: 'lunchmeat', name: 'Lunch meat, opened', cat: CATS[1], fr: [3, 5], fz: [1, 2], note: 'Unopened packs keep about 2 weeks.' },
  { id: 'ham', name: 'Ham, fully cooked, whole', cat: CATS[1], fr: [7, 7], fz: [1, 2] },
  { id: 'fish-lean', name: 'Lean fresh fish (cod, haddock), raw', cat: CATS[2], fr: [1, 2], fz: [6, 8] },
  { id: 'fish-fatty', name: 'Fatty fresh fish (salmon, mackerel), raw', cat: CATS[2], fr: [1, 2], fz: [2, 3] },
  { id: 'shrimp', name: 'Shrimp and other shellfish, raw', cat: CATS[2], fr: [1, 2], fz: [3, 6] },
  { id: 'cooked-meat', name: 'Cooked meat and poultry', cat: CATS[3], fr: [3, 4], fz: [2, 6] },
  { id: 'cooked-fish', name: 'Cooked fish and shellfish', cat: CATS[3], fr: [3, 4], fz: [4, 6] },
  { id: 'soup', name: 'Soups and stews', cat: CATS[3], fr: [3, 4], fz: [2, 3] },
  { id: 'casserole', name: 'Casseroles and other leftovers', cat: CATS[3], fr: [3, 4], fz: [2, 3] },
  { id: 'rice', name: 'Cooked rice or pasta', cat: CATS[3], fr: [3, 4], fz: [1, 2], note: 'Cool it quickly and chill within 1 hour or 2. The UK Food Standards Agency advises eating cooked rice within 1 day: follow it if you live there.' },
  { id: 'pizza', name: 'Pizza, cooked', cat: CATS[3], fr: [3, 4], fz: [1, 2] },
  { id: 'mayo', name: 'Mayonnaise, shop-bought, opened', cat: CATS[4], fr: [60, 60], fz: null, note: 'Do not freeze.' },
  { id: 'apples', name: 'Apples', cat: CATS[4], fr: [28, 42], fz: null, note: 'Approximate. Slices freeze for several months.' },
  { id: 'carrots', name: 'Carrots', cat: CATS[4], fr: [21, 28], fz: null, note: 'Approximate. Blanched carrots freeze for about 10 to 12 months.' },
  { id: 'lettuce', name: 'Lettuce and salad leaves', cat: CATS[4], fr: [7, 14], fz: null, note: 'Approximate. Bagged salads: use by the date on the bag.' },
  { id: 'berries', name: 'Berries', cat: CATS[4], fr: [3, 7], fz: [8, 12], note: 'Approximate. Wash just before eating.' },
];
const unit = (n: number, u: string) => (n === 1 ? u : u + 's');
export const range = (lo: number, hi: number, u: string): string => (lo === hi ? `${lo} ${unit(lo, u)}` : `${lo} to ${hi} ${unit(hi, u)}`);
export const fridgeText = (f: Food): string => {
  if (!f.fr) return 'Not for the fridge';
  const [lo, hi] = f.fr;
  if (hi >= 60) return range(Math.round(lo / 30), Math.round(hi / 30), 'month');
  if (lo % 7 === 0 && hi % 7 === 0) return range(lo / 7, hi / 7, 'week');
  return range(lo, hi, 'day');
};
export const freezerText = (f: Food): string => (f.fz ? range(f.fz[0], f.fz[1], 'month') : 'Not recommended');
const parse = (s: string): number => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s); return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) : NaN; };
const iso = (t: number) => new Date(t).toISOString().slice(0, 10);
export const addDays = (s: string, d: number): string => { const t = parse(s); return Number.isNaN(t) ? '' : iso(t + d * 86400000); };
// Same day m months later; a day the month does not have (31 Dec + 2 months) becomes that month's last day, not 3 March.
export const addMonths = (s: string, m: number): string => { const t = parse(s); if (Number.isNaN(t)) return ''; const d = new Date(t), day = d.getUTCDate(); d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth() + m); d.setUTCDate(Math.min(day, new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate())); return iso(d.getTime()); };
export const daysBetween = (fromIso: string, toIso: string): number => Math.round((parse(toIso) - parse(fromIso)) / 86400000);
