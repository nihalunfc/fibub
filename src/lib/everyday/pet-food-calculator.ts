// Pet food: RER and daily energy (WSAVA / AAHA nutrition guidelines). Factors are editable starting points.
export const rer = (kg: number) => 70 * Math.pow(kg, 0.75);
export const STAGES: Record<'dog' | 'cat', [string, number][]> = {
  dog: [['Neutered adult', 1.6], ['Intact adult', 1.8], ['Inactive or prone to gain', 1.4], ['Weight loss (use ideal weight)', 1.0], ['Puppy under 4 months', 3.0], ['Puppy 4 months to adult', 2.0], ['Senior', 1.4]],
  cat: [['Neutered adult', 1.2], ['Intact adult', 1.4], ['Inactive or prone to gain', 1.0], ['Weight loss (use ideal weight)', 0.8], ['Kitten', 2.5]],
};
/** Daily amount of food: grams (label in kcal/kg or kcal/100 g) or cups (label in kcal/cup). */
export function plan(kg: number, factor: number, energy: number, unit: 'kg' | '100' | 'cup', meals: number, treatPct: number) {
  const r = rer(kg), der = r * factor, treatKcal = der * treatPct / 100, foodKcal = der - treatKcal;
  const cup = unit === 'cup';
  const kcalPerG = unit === 'kg' ? energy / 1000 : unit === '100' ? energy / 100 : 0;
  const amount = cup ? foodKcal / energy : foodKcal / kcalPerG;
  return { rer: r, der, treatKcal, foodKcal, kcalPerG, amount, cup, perMeal: amount / meals };
}
