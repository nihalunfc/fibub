// Belt sizing (plain TypeScript, no DOM). Inches inside, as belts are sold by the inch in the US, UK and Canada.
export const IN_CM = 2.54;
export const toIn = (v: number, unit: 'cm' | 'in') => (unit === 'cm' ? v / IN_CM : v);
export type Source = 'label' | 'waist' | 'belt';
// label: the number on the trousers (belt = trouser size + 2 in, the usual rule).
// waist: measured round the body where the belt sits (the centre hole fits that, rounded up to a whole inch).
// belt: a belt you own, measured from the fold where the buckle meets the leather to the hole you use most.
export function beltSize(source: Source, value: number, unit: 'cm' | 'in') {
  const v = toIn(value, unit);
  if (!(v > 0)) return { ok: false as const, msg: 'Type a number to start.' };
  if (v < 18 || v > 70) return { ok: false as const, msg: 'That looks off for a waist or belt: check the unit you picked.' };
  const size = source === 'label' ? Math.round(v) + 2 : source === 'waist' ? Math.ceil(v - 1e-9) : Math.round(v);
  const even = size % 2 === 0 ? size : size + 1;
  return {
    ok: true as const, size, even, cm: Math.round(size * IN_CM * 10) / 10,
    eu: Math.round((size * IN_CM) / 5) * 5,
    fitsFrom: size - 2, fitsTo: size + 2, // five holes an inch apart: the waists the belt reaches
    lengthIn: size + 5, // overall length is about 5 in more than the size
  };
}
// Women's letter sizes by waist, inches. A common sample table: makers differ, so check the maker's own chart.
export const WOMENS = [
  { letter: 'XS', min: 24, max: 27 }, { letter: 'S', min: 27, max: 30 }, { letter: 'M', min: 30, max: 33 },
  { letter: 'L', min: 33, max: 36 }, { letter: 'XL', min: 36, max: 39 }, { letter: 'XXL', min: 39, max: 43 },
];
export const womensLetter = (waistIn: number) => WOMENS.find((b) => waistIn >= b.min && waistIn < b.max)?.letter ?? null;
