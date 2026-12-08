// Pure maths for the recipe cost calculator (#T2243). No DOM.

export type Unit = 'g' | 'kg' | 'oz' | 'lb' | 'ml' | 'l' | 'tsp' | 'tbsp' | 'cup' | 'floz' | 'each';
export type Dim = 'mass' | 'volume' | 'count';
/** Size of one unit in grams, millilitres or items. Cup = 240 mL (US legal cup), tsp 5 mL, tbsp 15 mL, fl oz = US fluid ounce. */
export const UNITS: Record<Unit, { label: string; dim: Dim; base: number }> = {
  g: { label: 'g', dim: 'mass', base: 1 },
  kg: { label: 'kg', dim: 'mass', base: 1000 },
  oz: { label: 'oz', dim: 'mass', base: 28.349523125 },
  lb: { label: 'lb', dim: 'mass', base: 453.59237 },
  ml: { label: 'mL', dim: 'volume', base: 1 },
  l: { label: 'L', dim: 'volume', base: 1000 },
  tsp: { label: 'tsp (5 mL)', dim: 'volume', base: 5 },
  tbsp: { label: 'tbsp (15 mL)', dim: 'volume', base: 15 },
  cup: { label: 'cup (240 mL)', dim: 'volume', base: 240 },
  floz: { label: 'fl oz (US)', dim: 'volume', base: 29.5735295625 },
  each: { label: 'each (eggs, items)', dim: 'count', base: 1 },
};

export type Ingredient = { name: string; packPrice: number; packSize: number; packUnit: Unit; used: number; usedUnit: Unit };
export type Line = { name: string; cost: number | null; error?: string };

/** Cost of the amount used: pack price / pack size x amount used, in the same base unit. */
export function lineCost(i: Ingredient): Line {
  const P = UNITS[i.packUnit], U = UNITS[i.usedUnit];
  if (!P || !U) return { name: i.name, cost: null, error: 'Pick a unit.' };
  if (!(i.packPrice >= 0) || !Number.isFinite(i.packPrice)) return { name: i.name, cost: null, error: 'Pack price must be 0 or more.' };
  if (!(i.packSize > 0) || !Number.isFinite(i.packSize)) return { name: i.name, cost: null, error: 'Pack size must be more than 0.' };
  if (!(i.used >= 0) || !Number.isFinite(i.used)) return { name: i.name, cost: null, error: 'Amount used must be 0 or more.' };
  if (P.dim !== U.dim) return { name: i.name, cost: null, error: `Pack is by ${P.dim === 'count' ? 'count' : P.dim}, amount used is by ${U.dim === 'count' ? 'count' : U.dim}: use the same kind of unit (or weigh it).` };
  return { name: i.name, cost: (i.packPrice / (i.packSize * P.base)) * (i.used * U.base) };
}

export type Result = { lines: Line[]; ingredients: number; extras: number; batch: number; perServing: number; price: number; priceBatch: number; profitPerServing: number; foodCostPct: number; marginPct: number };

/** Round a price up to the next step (0 = no rounding). Small tolerance so 2.5 stays 2.5. */
export function roundUp(v: number, step: number): number {
  if (!(step > 0)) return v;
  return Math.round(Math.ceil(v / step - 1e-9) * step * 1e6) / 1e6;
}

/** Whole recipe: batch cost, cost per serving and a selling price at a markup on cost. */
export function recipeCost(items: Ingredient[], extras: number, servings: number, markupPct: number, roundStep = 0): Result | string {
  if (!(servings > 0) || !Number.isFinite(servings)) return 'Type how many servings (or pieces) the batch makes: a number more than 0.';
  if (!(extras >= 0) || !Number.isFinite(extras)) return 'Other costs must be 0 or more.';
  if (!(markupPct >= 0) || !Number.isFinite(markupPct) || markupPct > 10000) return 'Markup must be a percentage from 0 to 10,000.';
  const lines = items.map(lineCost);
  const ingredients = lines.reduce((s, l) => s + (l.cost ?? 0), 0);
  const batch = ingredients + extras;
  const perServing = batch / servings;
  const price = roundUp(perServing * (1 + markupPct / 100), roundStep);
  return {
    lines, ingredients, extras, batch, perServing, price,
    priceBatch: price * servings,
    profitPerServing: price - perServing,
    foodCostPct: price > 0 ? (perServing / price) * 100 : 0,
    marginPct: price > 0 ? ((price - perServing) / price) * 100 : 0,
  };
}

/** CSV of the costing, for a spreadsheet. */
export function csv(items: Ingredient[], r: Result, servings: number): string {
  const q = (s: string) => (/[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
  const rows = [['Ingredient', 'Pack price', 'Pack size', 'Pack unit', 'Amount used', 'Used unit', 'Cost']];
  items.forEach((i, k) => rows.push([i.name, String(i.packPrice), String(i.packSize), UNITS[i.packUnit].label, String(i.used), UNITS[i.usedUnit].label, r.lines[k].cost == null ? 'error' : r.lines[k].cost!.toFixed(2)]));
  rows.push(['Other costs (packaging, energy)', '', '', '', '', '', r.extras.toFixed(2)]);
  rows.push(['Batch cost', '', '', '', '', '', r.batch.toFixed(2)]);
  rows.push([`Cost per serving (${servings} servings)`, '', '', '', '', '', r.perServing.toFixed(2)]);
  rows.push(['Selling price per serving', '', '', '', '', '', r.price.toFixed(2)]);
  return rows.map((row) => row.map(q).join(',')).join('\n');
}
