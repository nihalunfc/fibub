// Baker's percentages: scale a formula to grams, folding a starter's own hydration in (plain TypeScript, no DOM).
export interface Formula { hydration: number; salt: number; yeast: number; starter: number; starterHyd: number; extras: { name: string; pct: number }[] }
export const parseExtras = (text: string) => {
  const out: { name: string; pct: number }[] = [];
  for (const raw of text.split('\n')) {
    const m = /^(.*?)[\s:=,]+(-?\d+(?:\.\d+)?)\s*%?\s*$/.exec(raw.trim());
    if (m && m[1].trim() && Number(m[2]) > 0) out.push({ name: m[1].trim(), pct: Number(m[2]) });
  }
  return out;
};
/** Sum of all percentages with flour = 100. The starter is already inside flour and water, so it is not added. */
export const totalPct = (f: Formula) => 100 + f.hydration + f.salt + f.yeast + f.extras.reduce((a, e) => a + e.pct, 0);
export interface Result { flour: number; water: number; salt: number; yeast: number; extras: { name: string; pct: number; g: number }[]; starter: number; starterFlour: number; starterWater: number; mixFlour: number; mixWater: number; dough: number }
/** Scale by total flour weight in grams. */
export function fromFlour(flour: number, f: Formula): Result {
  const water = (flour * f.hydration) / 100;
  const starter = (flour * f.starter) / 100;
  const sFlour = starter / (1 + f.starterHyd / 100), sWater = starter - sFlour;
  const extras = f.extras.map((e) => ({ ...e, g: (flour * e.pct) / 100 }));
  const salt = (flour * f.salt) / 100, yeast = (flour * f.yeast) / 100;
  return { flour, water, salt, yeast, extras, starter, starterFlour: sFlour, starterWater: sWater, mixFlour: flour - sFlour, mixWater: water - sWater, dough: flour + water + salt + yeast + extras.reduce((a, e) => a + e.g, 0) };
}
export const fromDough = (dough: number, f: Formula) => fromFlour((dough * 100) / totalPct(f), f);
