// Baking conversions. All values are fibub's own rounded figures from published reference weights.
export const STICK_G = 113.4; // 1 US stick = 4 oz
export const BUTTER_UNITS: Record<string, { name: string; g: number }> = {
  stick: { name: 'US sticks', g: STICK_G },
  cup: { name: 'cups', g: STICK_G * 2 },
  tbsp: { name: 'tablespoons', g: STICK_G / 8 },
  tsp: { name: 'teaspoons', g: STICK_G / 24 },
  g: { name: 'grams', g: 1 },
  oz: { name: 'ounces', g: 28.3495 },
};
// USDA minimum weight per dozen in the shell (oz): jumbo 30, extra large 27, large 24, medium 21, small 18.
export const EGG_SIZES: Record<string, { name: string; shell: number }> = {
  jumbo: { name: 'Jumbo', shell: (30 * 28.3495) / 12 },
  xl: { name: 'Extra large', shell: (27 * 28.3495) / 12 },
  large: { name: 'Large', shell: (24 * 28.3495) / 12 },
  medium: { name: 'Medium', shell: (21 * 28.3495) / 12 },
  small: { name: 'Small', shell: (18 * 28.3495) / 12 },
};
export const EDIBLE = 0.88; // the shell is about 12% of an egg
export const eggG = (size: string) => EGG_SIZES[size].shell * EDIBLE;
// Yeast by weight: 3 parts fresh = 1 part active dry = 0.75 part instant.
export const YEAST: Record<string, { name: string; rel: number; tspG?: number }> = {
  fresh: { name: 'Fresh (compressed) yeast', rel: 3 },
  active: { name: 'Active dry yeast', rel: 1, tspG: 3.1 },
  instant: { name: 'Instant (fast-action) yeast', rel: 0.75, tspG: 3.1 },
};
export const yeastConv = (g: number, from: string, to: string) => (g / YEAST[from].rel) * YEAST[to].rel;
// Baking powder to soda + cream of tartar: 1 tsp powder = 1/4 tsp soda + 1/2 tsp cream of tartar. Soda to powder: x3.
export const powderToSoda = (tsp: number) => ({ soda: tsp / 4, tartar: tsp / 2 });
export const sodaToPowder = (tsp: number) => tsp * 3;
export const fmtFrac = (tsp: number) => {
  const whole = Math.floor(tsp + 1e-9), r = tsp - whole;
  const fr: [number, string][] = [[0, ''], [0.125, '1/8'], [0.25, '1/4'], [1 / 3, '1/3'], [0.5, '1/2'], [2 / 3, '2/3'], [0.75, '3/4'], [1, '']];
  let best = fr[0], d = 9;
  for (const f of fr) if (Math.abs(f[0] - r) < d) { d = Math.abs(f[0] - r); best = f; }
  let w = whole + (best[0] === 1 ? 1 : 0), s = best[0] === 1 ? '' : best[1];
  return (w ? String(w) : '') + (w && s ? ' ' : '') + s || '0';
};
