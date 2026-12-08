// Tree age calculator: age from trunk circumference at breast height. Plain functions, no DOM.
// Rule of thumb: age (years) = trunk diameter (inches) x growth factor. Factors are rough averages for trees
// growing in open or park conditions; a tree in a crowded forest grows slower and is older than this says.
export type Species = { id: string; name: string; factor: number };
export const SPECIES: Species[] = [
  { id: 'silver-maple', name: 'Silver maple', factor: 3.0 },
  { id: 'red-maple', name: 'Red maple', factor: 4.5 },
  { id: 'sugar-maple', name: 'Sugar maple', factor: 5.0 },
  { id: 'american-elm', name: 'American elm', factor: 4.0 },
  { id: 'white-ash', name: 'White ash', factor: 5.0 },
  { id: 'green-ash', name: 'Green ash', factor: 4.0 },
  { id: 'basswood', name: 'Basswood (linden)', factor: 3.0 },
  { id: 'beech', name: 'American beech', factor: 6.0 },
  { id: 'black-cherry', name: 'Black cherry', factor: 5.0 },
  { id: 'black-walnut', name: 'Black walnut', factor: 4.5 },
  { id: 'cottonwood', name: 'Cottonwood', factor: 2.0 },
  { id: 'honey-locust', name: 'Honey locust', factor: 3.0 },
  { id: 'red-oak', name: 'Red oak', factor: 4.0 },
  { id: 'pin-oak', name: 'Pin oak', factor: 3.0 },
  { id: 'white-oak', name: 'White oak', factor: 5.0 },
  { id: 'shagbark-hickory', name: 'Shagbark hickory', factor: 7.5 },
  { id: 'sweetgum', name: 'Sweetgum', factor: 3.5 },
  { id: 'sycamore', name: 'Sycamore (plane)', factor: 4.0 },
  { id: 'tulip-tree', name: 'Tulip tree', factor: 3.0 },
  { id: 'willow', name: 'Willow', factor: 3.0 },
  { id: 'river-birch', name: 'River birch', factor: 3.5 },
  { id: 'white-birch', name: 'White birch', factor: 5.0 },
];
export const CM_PER_IN = 2.54;
export const BREAST_HEIGHT_M = 1.4;
/** Spread shown around the answer: trees vary a lot, so the tool shows a range (fibub's own, +/-20%). */
export const SPREAD = 0.2;

export type Result = { diameterIn: number; diameterCm: number; age: number; low: number; high: number } | { error: string };

/** circumference in cm or inches (unit), growth factor in years per inch of diameter. */
export function treeAge(circumference: number, unit: 'cm' | 'in', factor: number): Result {
  if (!Number.isFinite(circumference) || circumference <= 0) return { error: 'Type the trunk circumference (a number more than 0).' };
  if (!Number.isFinite(factor) || factor <= 0) return { error: 'Type a growth factor more than 0 (years per inch of trunk width).' };
  const cm = unit === 'cm' ? circumference : circumference * CM_PER_IN;
  if (cm > 3000) return { error: 'That is a trunk of over 9 m across. Check the number and the unit (cm or inches).' };
  const diameterCm = cm / Math.PI, diameterIn = diameterCm / CM_PER_IN, age = diameterIn * factor;
  return { diameterIn, diameterCm, age, low: age * (1 - SPREAD), high: age * (1 + SPREAD) };
}
export const round = (n: number, d = 0) => Math.round(n * 10 ** d) / 10 ** d;
