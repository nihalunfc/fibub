// Child height estimates: Tanner mid-parental height and the "double the height at 2 years" rule of thumb.
export type Sex = 'boy' | 'girl';
export const RANGE_CM = 8.5;
export const CM_PER_IN = 2.54;
export const ftInToCm = (ft: number, inch: number): number => (ft * 12 + inch) * CM_PER_IN;
export const cmToFtIn = (cm: number) => {
  let totalIn = Math.round((cm / CM_PER_IN) * 10) / 10;
  let ft = Math.floor(totalIn / 12);
  let inch = Math.round((totalIn - ft * 12) * 10) / 10;
  if (inch >= 12) { ft += 1; inch = 0; }
  return { ft, inch };
};
export const fmtFtIn = (cm: number): string => { const { ft, inch } = cmToFtIn(cm); return `${ft} ft ${inch} in`; };
export const validParent = (cm: number): boolean => cm >= 120 && cm <= 250;

// Mid-parental (target) height in cm, with the +/- 8.5 cm range (about 2 standard deviations).
export const midParental = (sex: Sex, fatherCm: number, motherCm: number) => {
  const adj = sex === 'boy' ? 13 : -13;
  const target = (fatherCm + motherCm + adj) / 2;
  return { target, low: target - RANGE_CM, high: target + RANGE_CM };
};
// Doubling rule: boys at 2 years, girls at 18 months.
export const doubleRule = (heightCm: number): number => heightCm * 2;
export const ruleAgeLabel = (sex: Sex): string => (sex === 'boy' ? '2 years' : '18 months');
