// Hat sizing (plain TypeScript, no DOM).
export const IN_CM = 2.54;
export const toCm = (v: number, unit: 'cm' | 'in') => (unit === 'in' ? v * IN_CM : v);
const EIGHTHS = ['', ' 1/8', ' 1/4', ' 3/8', ' 1/2', ' 5/8', ' 3/4', ' 7/8'];
// A fitted-hat size is the head circumference in inches divided by pi (the width across), to the nearest 1/8.
export const fraction = (eighths: number) => `${Math.floor(eighths / 8)}${EIGHTHS[eighths % 8]}`;
export const usEighths = (cm: number) => Math.round((cm / IN_CM / Math.PI) * 8);
// Letter bands in cm: XS 53-54.9, S 55-56.9, M 57-58.9, L 59-60.9, XL 61-62.9, XXL 63-64.9.
export const BANDS = [
  { letter: 'XS', min: 53, max: 55 }, { letter: 'S', min: 55, max: 57 }, { letter: 'M', min: 57, max: 59 },
  { letter: 'L', min: 59, max: 61 }, { letter: 'XL', min: 61, max: 63 }, { letter: 'XXL', min: 63, max: 65 },
];
export function hatSize(cm: number) {
  if (!(cm > 0)) return { ok: false as const, msg: 'Type the distance around your head.' };
  if (cm < 30 || cm > 80) return { ok: false as const, msg: 'That looks off for a head: check the unit you picked.' };
  const us = usEighths(cm), uk = us - 1;
  const band = BANDS.find((b) => cm >= b.min && cm < b.max);
  return {
    ok: true as const, cm, us: fraction(us), uk: fraction(uk), usEighths: us,
    letter: band ? band.letter : cm < 53 ? 'Child size' : 'Above XXL',
    inches: cm / IN_CM,
    eu: Math.round(cm),
    note: cm < 53 ? 'Below adult sizes: see the age table for children and babies.' : cm >= 65 ? 'Above the usual table: look for makers of extra-large or adjustable hats.' : '',
  };
}
// Typical head circumference by age, cm (rounded, from WHO growth-standard medians for boys and girls combined). Children vary a lot.
export const AGES = [
  { age: 'Newborn', cm: 34 }, { age: '3 months', cm: 40 }, { age: '6 months', cm: 43 }, { age: '12 months', cm: 45.5 },
  { age: '2 years', cm: 48 }, { age: '3 to 4 years', cm: 49.5 }, { age: '5 to 6 years', cm: 51 }, { age: '7 to 10 years', cm: 52 },
];
