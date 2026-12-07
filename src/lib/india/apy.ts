// Atal Pension Yojana monthly contribution chart (PFRDA), as published by SBI. Ages 18 to 40, in rupees.
export const PENSIONS = [1000, 2000, 3000, 4000, 5000] as const;
export const CORPUS: Record<number, number> = { 1000: 170000, 2000: 340000, 3000: 510000, 4000: 680000, 5000: 850000 };
export const MONTHLY: Record<number, number[]> = {
  1000: [42, 46, 50, 54, 59, 64, 70, 76, 82, 90, 97, 106, 116, 126, 138, 151, 165, 181, 198, 218, 240, 264, 291],
  2000: [84, 92, 100, 108, 117, 127, 139, 151, 164, 178, 194, 212, 231, 252, 276, 302, 330, 362, 396, 436, 480, 528, 582],
  3000: [126, 138, 150, 162, 177, 192, 208, 226, 246, 268, 292, 318, 347, 379, 414, 453, 495, 543, 594, 654, 720, 792, 873],
  4000: [168, 183, 198, 215, 234, 254, 277, 301, 327, 356, 388, 423, 462, 504, 551, 602, 659, 722, 792, 870, 957, 1054, 1164],
  5000: [210, 228, 248, 269, 292, 318, 346, 376, 409, 446, 485, 529, 577, 630, 689, 752, 824, 902, 990, 1087, 1196, 1318, 1454],
};
export const MIN_AGE = 18, MAX_AGE = 40, VEST_AGE = 60;
export function apy(age: number, pension: number) {
  if (!Number.isInteger(age) || age < MIN_AGE || age > MAX_AGE || !MONTHLY[pension]) return null;
  const monthly = MONTHLY[pension][age - MIN_AGE], years = VEST_AGE - age;
  return { monthly, years, months: years * 12, totalPaid: monthly * years * 12, corpus: CORPUS[pension], yearly: monthly * 12, pensionYearly: pension * 12 };
}
