// Pure maths for the gas cylinder tracker (#T2235). No DOM. Money in any currency.
export const KG_PER_LB = 0.45359237;
// Energy in a kg of LPG, about 46 MJ = 12.8 kWh (lower heating value, rounded; propane and butane mixes are close).
// fibub's rounded estimate, editable on the page.
export const KWH_PER_KG = 12.8;
export const DAYS_PER_MONTH = 30.44; // 365.25 / 12
export const SIZES = [
  { kg: 14.2, name: '14.2 kg (home cylinder in India)' },
  { kg: 5, name: '5 kg (small cylinder)' },
  { kg: 19, name: '19 kg (commercial, India)' },
  { kg: 9.07, name: '20 lb / 9.07 kg (BBQ size, US and Canada)' },
] as const;

export type In = {
  sizeKg: number; // gas in a full cylinder, kg
  mode: 'past' | 'cooking';
  lastDays: number; // how many days the last cylinder lasted
  minutes: number; // burner minutes a day, all burners added
  burnerKw: number; // average burner power, kW
  kwhPerKg: number;
  price: number; // price of one refill
  meals: number; // meals cooked a day
  start: string; // YYYY-MM-DD the cylinder was connected
  leadDays: number; // book this many days before it runs out
};
export const DEFAULTS: In = { sizeKg: 14.2, mode: 'past', lastDays: 35, minutes: 120, burnerKw: 1.75, kwhPerKg: KWH_PER_KG, price: 850, meals: 3, start: '2026-12-01', leadDays: 7 };

/** add whole days to a YYYY-MM-DD date, in UTC so time zones never shift it */
export function addDays(iso: string, days: number): string {
  const [y, m, d] = iso.split('-').map(Number);
  const t = Date.UTC(y, m - 1, d) + Math.round(days) * 86400000;
  return new Date(t).toISOString().slice(0, 10);
}
export const validDate = (iso: string) => /^\d{4}-\d{2}-\d{2}$/.test(iso) && !Number.isNaN(Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)));

export type Result = { kgPerDay: number; days: number; empty: string; book: string; perDay: number; perMonth: number; perYear: number; perMeal: number; refillsYear: number; kgPerMeal: number };
export function calc(i: In): Result {
  const kgPerDay = i.mode === 'past' ? i.sizeKg / i.lastDays : ((i.minutes / 60) * i.burnerKw) / i.kwhPerKg;
  const days = i.sizeKg / kgPerDay;
  const whole = Math.floor(days);
  const empty = addDays(i.start, whole);
  const book = addDays(i.start, Math.max(0, whole - i.leadDays));
  const perDay = i.price / days;
  return { kgPerDay, days, empty, book, perDay, perMonth: perDay * DAYS_PER_MONTH, perYear: perDay * 365, perMeal: i.meals > 0 ? perDay / i.meals : 0, refillsYear: 365 / days, kgPerMeal: i.meals > 0 ? kgPerDay / i.meals : 0 };
}
