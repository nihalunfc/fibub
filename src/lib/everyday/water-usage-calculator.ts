// Household water use per day from showers, baths, toilets, taps, laundry, dishwasher and garden. Plain TypeScript, no DOM. #T1983
// Everything inside is in litres; the tool converts from US gallons. Defaults are fibub's own typical values, editable.
export const L_GAL = 3.785411784, M2_SQFT = 0.09290304, MM_IN = 25.4;
/** The EPA says the average American family uses more than 300 gallons a day at home, about 70% indoors. */
export const EPA_FAMILY_GAL = 300, EPA_INDOOR_SHARE = 0.7;
export interface In {
  people: number; showersPerPerson: number; showerMin: number; showerLpm: number; // showers a day, minutes, litres per minute
  bathsPerWeek: number; bathL: number; flushesPerPerson: number; flushL: number;
  tapMinPerPerson: number; tapLpm: number; laundryPerWeek: number; laundryL: number;
  dishPerWeek: number; dishL: number; gardenM2: number; gardenMmWeek: number; otherLPerPerson: number;
}
export interface Part { id: string; name: string; lPerDay: number; indoor: boolean }
export interface Out { parts: Part[]; total: number; perPerson: number; indoor: number }
const pos = (v: number) => (Number.isFinite(v) && v > 0 ? v : 0);
export function usage(i: In): Out {
  const p = pos(i.people);
  const parts: Part[] = [
    { id: 'shower', name: 'Showers', lPerDay: p * pos(i.showersPerPerson) * pos(i.showerMin) * pos(i.showerLpm), indoor: true },
    { id: 'bath', name: 'Baths', lPerDay: (pos(i.bathsPerWeek) * pos(i.bathL)) / 7, indoor: true },
    { id: 'toilet', name: 'Toilets', lPerDay: p * pos(i.flushesPerPerson) * pos(i.flushL), indoor: true },
    { id: 'tap', name: 'Taps (washing, brushing, cooking)', lPerDay: p * pos(i.tapMinPerPerson) * pos(i.tapLpm), indoor: true },
    { id: 'laundry', name: 'Laundry', lPerDay: (pos(i.laundryPerWeek) * pos(i.laundryL)) / 7, indoor: true },
    { id: 'dish', name: 'Dishwasher', lPerDay: (pos(i.dishPerWeek) * pos(i.dishL)) / 7, indoor: true },
    { id: 'other', name: 'Other indoor (drinking, cleaning)', lPerDay: p * pos(i.otherLPerPerson), indoor: true },
    { id: 'garden', name: 'Garden', lPerDay: (pos(i.gardenM2) * pos(i.gardenMmWeek)) / 7, indoor: false },
  ];
  const total = parts.reduce((s, x) => s + x.lPerDay, 0);
  return { parts, total, perPerson: p > 0 ? total / p : NaN, indoor: parts.filter((x) => x.indoor).reduce((s, x) => s + x.lPerDay, 0) };
}
/** Total as a share of the EPA's 300 gallon family figure. */
export const vsEpa = (litresPerDay: number) => (litresPerDay > 0 ? litresPerDay / (EPA_FAMILY_GAL * L_GAL) : NaN);
/** Cost over a number of days at a price per 1,000 litres (or per 1,000 gallons with the factor 1000 x L_GAL). */
export const cost = (litres: number, pricePerKL: number) => (litres > 0 && pricePerKL >= 0 ? (litres / 1000) * pricePerKL : NaN);
/** Show-the-saving helper: litres saved per day by cutting every shower by some minutes. */
export const showerSaving = (i: In, minutes: number) => pos(i.people) * pos(i.showersPerPerson) * Math.min(pos(minutes), pos(i.showerMin)) * pos(i.showerLpm);
/** Default household in litres (4 people). */
export const DEFAULT: In = {
  people: 4, showersPerPerson: 1, showerMin: 8, showerLpm: 8, bathsPerWeek: 0, bathL: 110, flushesPerPerson: 5, flushL: 6,
  tapMinPerPerson: 5, tapLpm: 5.7, laundryPerWeek: 5, laundryL: 95, dishPerWeek: 5, dishL: 23, gardenM2: 0, gardenMmWeek: 25, otherLPerPerson: 15,
};
