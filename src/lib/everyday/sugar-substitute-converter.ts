// Sugar swaps: how much of another sweetener replaces sugar in a recipe, plus the usual liquid and oven changes.
// Rules of thumb from common baking references (not re-opened on 2026-12-08); every ratio is a starting point.
export type Sweetener = {
  id: string; name: string;
  perCup: number;          // cups of this sweetener for 1 cup (200 g) of sugar
  gramsPerCup: number;     // grams in a cup of this sweetener (0 = not shown)
  cutLiquid: number;       // cups of other liquid to remove per cup of this sweetener used
  ovenDropF: number;       // lower the oven by this many °F
  soda: number;            // tsp of baking soda to add per cup of this sweetener (acidic sweeteners like honey)
  note: string;
};
export const TSP_PER_CUP = 48;
export const SUGAR_G_PER_CUP = 200;
export const SWEETENERS: Sweetener[] = [
  { id: 'honey', name: 'Honey', perCup: 0.75, gramsPerCup: 340, cutLiquid: 0.25, ovenDropF: 25, soda: 0.25, note: 'Sweeter than sugar and browns faster, so use less, cut the liquid and bake cooler. Add a pinch of baking soda to balance its acidity.' },
  { id: 'maple', name: 'Maple syrup', perCup: 0.75, gramsPerCup: 315, cutLiquid: 0.1875, ovenDropF: 0, soda: 0, note: 'Thinner than honey, so cut a little less liquid. Watch the colour near the end.' },
  { id: 'agave', name: 'Agave syrup', perCup: 2 / 3, gramsPerCup: 336, cutLiquid: 0.25, ovenDropF: 25, soda: 0, note: 'Sweeter than sugar and runny. Browns quickly, so bake cooler and check early.' },
  { id: 'coconut', name: 'Coconut sugar', perCup: 1, gramsPerCup: 190, cutLiquid: 0, ovenDropF: 0, soda: 0, note: 'A one-for-one swap. It tastes of caramel and bakes a little darker and denser.' },
  { id: 'erythritol', name: 'Erythritol', perCup: 4 / 3, gramsPerCup: 190, cutLiquid: 0, ovenDropF: 0, soda: 0, note: 'About 70% as sweet as sugar, so use a third more by volume. It does not caramelise, can feel cool on the tongue and bakes paler.' },
  { id: 'allulose', name: 'Allulose', perCup: 4 / 3, gramsPerCup: 190, cutLiquid: 0, ovenDropF: 25, soda: 0, note: 'About 70% as sweet as sugar. It browns faster than sugar, so bake a little cooler.' },
  { id: 'monk', name: 'Monk fruit blend (measures like sugar)', perCup: 1, gramsPerCup: 200, cutLiquid: 0, ovenDropF: 0, soda: 0, note: 'Blends are made to be used cup for cup; check the bag, because pure monk fruit extract is far sweeter and is used by the pinch.' },
  { id: 'stevia-blend', name: 'Stevia blend (measures like sugar)', perCup: 1, gramsPerCup: 200, cutLiquid: 0, ovenDropF: 0, soda: 0, note: 'Blends are made to be used cup for cup; check the bag. Sugar also adds bulk and moisture, so cakes can turn out drier.' },
  { id: 'stevia', name: 'Pure stevia powder', perCup: 1 / 48, gramsPerCup: 0, cutLiquid: 0, ovenDropF: 0, soda: 0, note: 'Pure stevia extract is hundreds of times sweeter than sugar, about 1 teaspoon for 1 cup of sugar. Brands differ a lot, so follow the packet. Sugar also gives bulk, so add something like unsweetened applesauce or yoghurt.' },
];
export const byId = (id: string) => SWEETENERS.find((s) => s.id === id) ?? SWEETENERS[0];
export const UNIT_TSP: Record<string, number> = { cup: 48, tbsp: 3, tsp: 1 };
const r1 = (x: number) => Math.round(x * 10) / 10;

/** A quantity in teaspoons, as it would be written in a recipe (1 1/3 cups, 2 tbsp + 1 tsp). */
export function volume(cups: number): string {
  let tsp = Math.round(cups * TSP_PER_CUP * 2) / 2;
  if (tsp < 0.5) return 'a pinch';
  const whole = Math.floor(tsp / 48); const rem = tsp - whole * 48;
  const frac: Record<number, string> = { 12: '1/4', 16: '1/3', 24: '1/2', 32: '2/3', 36: '3/4' };
  const parts: string[] = [];
  if (frac[rem] !== undefined) {
    const f = frac[rem];
    if (whole === 0) return `${f} cup`;
    return `${whole} ${f} cups`;
  }
  if (whole) parts.push(`${whole} ${whole === 1 ? 'cup' : 'cups'}`);
  const tbsp = Math.floor(rem / 3); const t = r1(rem - tbsp * 3);
  if (tbsp) parts.push(`${tbsp} tbsp`);
  if (t) parts.push(`${t} tsp`);
  return parts.join(' + ');
}

export type Result = { error: string } | {
  sweetener: Sweetener; sugarCups: number; cups: number; text: string; grams: number;
  cutLiquidCups: number; cutText: string; sodaTsp: number; ovenDropF: number; ovenDropC: number;
  newOven: string; pureNote: boolean;
};
/** amount of sugar in `unit` (cup, tbsp, tsp or g) to the amount of `s` that replaces it. */
export function convert(amount: number, unit: string, id: string, oven?: { temp: number; unit: 'C' | 'F' }): Result {
  if (!Number.isFinite(amount)) return { error: 'Type how much sugar the recipe uses.' };
  if (amount <= 0) return { error: 'Type an amount of sugar more than 0.' };
  const sugarCups = unit === 'g' ? amount / SUGAR_G_PER_CUP : (amount * (UNIT_TSP[unit] ?? 48)) / 48;
  if (sugarCups > 50) return { error: 'That is more sugar than a home recipe uses (over 50 cups). Check the amount and the unit.' };
  const s = byId(id);
  const cups = sugarCups * s.perCup;
  const cutLiquidCups = cups * s.cutLiquid;
  const dropC = Math.round((s.ovenDropF * 5) / 9 / 5) * 5; // 25 F -> about 15 C
  let newOven = '';
  if (oven && Number.isFinite(oven.temp) && oven.temp > 0 && s.ovenDropF > 0) {
    newOven = oven.unit === 'F' ? `${Math.round(oven.temp - s.ovenDropF)} °F` : `${Math.round(oven.temp - dropC)} °C`;
  }
  return {
    sweetener: s, sugarCups, cups, text: volume(cups), grams: s.gramsPerCup ? Math.round(cups * s.gramsPerCup) : 0,
    cutLiquidCups, cutText: cutLiquidCups > 0 ? volume(cutLiquidCups) : '', sodaTsp: r1(cups * s.soda),
    ovenDropF: s.ovenDropF, ovenDropC: s.ovenDropF ? dropC : 0, newOven, pureNote: s.id === 'stevia',
  };
}
