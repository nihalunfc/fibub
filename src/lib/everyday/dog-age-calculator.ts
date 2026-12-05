// Dog and cat age in human years. Sources are on the tool page (sources: in guide.md).
/** Wang et al. 2020 (Cell Systems): human = 16 ln(dog) + 31; null for dogs under 3 months. */
export const dogFormula = (age: number): number | null => (age >= 0.25 ? 16 * Math.log(age) + 31 : null);

/** AVMA chart, dog age 1..16 -> [small, medium, large]. Medium column read from the AVMA poster 2026-12-05; small and large unconfirmed. */
export const DOG_TABLE: number[][] = [
  [15, 15, 15], [24, 24, 24], [28, 28, 28], [32, 32, 33], [36, 36, 36], [40, 42, 45], [44, 47, 50], [48, 51, 55],
  [52, 56, 61], [56, 60, 66], [60, 65, 72], [64, 69, 77], [68, 74, 82], [72, 78, 88], [76, 83, 93], [80, 87, 99],
];
/** Chart value for any age: straight line 0 -> 15 in the first year, between rows after that; null past 16. */
export const dogChart = (age: number, size: number): number | null => {
  if (age > 16) return null;
  if (age <= 1) return 15 * age;
  const i = Math.floor(age), f = age - i;
  const a = DOG_TABLE[i - 1][size], b = i < 16 ? DOG_TABLE[i][size] : a;
  return a + (b - a) * f;
};
/** Cat chart (International Cat Care / AAHA-AAFP): 6 months 10, 1 year 15, 2 years 24, then 4 per year. */
export const catHuman = (age: number): number => (age <= 0.5 ? 20 * age : age <= 1 ? 10 + 10 * (age - 0.5) : age <= 2 ? 15 + 9 * (age - 1) : 24 + 4 * (age - 2));
/** Simple rule of thumb by size (fibub's own): senior from 10 (small), 8 (medium), 7 (large) years. */
export const dogStage = (age: number, size: number): string => {
  const senior = [10, 8, 7][size];
  return age < 1 ? 'Puppy' : age < 3 ? 'Young adult' : age < senior ? 'Mature adult' : 'Senior';
};
export const catStage = (age: number): string =>
  age < 0.5 ? 'Kitten' : age < 3 ? 'Junior' : age < 7 ? 'Prime' : age < 11 ? 'Mature' : age < 15 ? 'Senior' : 'Super-senior';
