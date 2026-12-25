// Rice and water maths for #T2008. Plain TypeScript, no DOM.
// Stovetop ratios and times follow USA Rice Federation's cooking chart (checked 2026-12-08). The rice cooker and
// pressure cooker ratios are common rules of thumb chosen by fibub; the cooker's own manual wins.
export type Method = 'stove' | 'cooker' | 'pressure';
export interface Rice { id: string; name: string; water: Record<Method, number>; min: Record<Method, string>; rest: number; yield: number; }
export const RICE: Rice[] = [
  { id: 'white', name: 'White, long grain', water: { stove: 2, cooker: 1.5, pressure: 1 }, min: { stove: '15 to 18 minutes', cooker: 'the cooker\'s white rice setting (about 25 to 35 minutes)', pressure: '3 to 4 minutes at high pressure' }, rest: 10, yield: 3 },
  { id: 'basmati', name: 'Basmati', water: { stove: 2, cooker: 1.5, pressure: 1 }, min: { stove: '15 to 18 minutes', cooker: 'the cooker\'s white rice setting', pressure: '4 minutes at high pressure' }, rest: 10, yield: 3 },
  { id: 'jasmine', name: 'Jasmine', water: { stove: 2, cooker: 1.5, pressure: 1 }, min: { stove: '15 to 18 minutes', cooker: 'the cooker\'s white rice setting', pressure: '3 minutes at high pressure' }, rest: 10, yield: 3 },
  { id: 'sushi', name: 'Sushi (short grain)', water: { stove: 1.25, cooker: 1.1, pressure: 1 }, min: { stove: '15 to 18 minutes', cooker: 'the cooker\'s sushi or white setting', pressure: '5 minutes at high pressure' }, rest: 10, yield: 3 },
  { id: 'brown', name: 'Brown', water: { stove: 2.25, cooker: 2, pressure: 1.25 }, min: { stove: '40 to 45 minutes', cooker: 'the cooker\'s brown rice setting (about 50 to 70 minutes)', pressure: '22 minutes at high pressure' }, rest: 10, yield: 3 },
  { id: 'parboiled', name: 'Parboiled', water: { stove: 2.25, cooker: 1.75, pressure: 1.25 }, min: { stove: '20 minutes', cooker: 'the cooker\'s white rice setting', pressure: '6 minutes at high pressure' }, rest: 5, yield: 3 },
  { id: 'wild', name: 'Wild rice', water: { stove: 3, cooker: 2.5, pressure: 2 }, min: { stove: '40 to 50 minutes', cooker: 'the cooker\'s brown rice setting', pressure: '25 minutes at high pressure' }, rest: 10, yield: 3.5 },
];
export const METHODS: { id: Method; name: string }[] = [{ id: 'stove', name: 'Stovetop pot' }, { id: 'cooker', name: 'Rice cooker' }, { id: 'pressure', name: 'Pressure cooker' }];
export const PORTIONS = [{ id: 'side', name: 'Side dish', cups: 1 / 3 }, { id: 'main', name: 'Main dish', cups: 1 / 2 }, { id: 'big', name: 'Big appetite', cups: 3 / 4 }];
export const SALT = [{ id: 'none', name: 'No salt', tsp: 0 }, { id: 'light', name: 'Light', tsp: 0.25 }, { id: 'normal', name: 'Normal', tsp: 0.5 }];
export const ML_PER_CUP = 240, GRAMS_PER_CUP = 190;
export const find = (id: string): Rice => RICE.find((r) => r.id === id) ?? RICE[0];
/** Dry rice in cups: people x cups each, or a typed amount (if > 0). */
export function dryCups(people: number, perPerson: number, override = NaN): number {
  return override > 0 ? override : people * perPerson;
}
export interface Result { dry: number; grams: number; water: number; waterMl: number; salt: number; cooked: number; ratio: number; minutes: string; rest: number; }
export function cook(rice: Rice, method: Method, dry: number, saltPerCup: number): Result {
  const water = dry * rice.water[method];
  return { dry, grams: Math.round(dry * GRAMS_PER_CUP / 5) * 5, water, waterMl: Math.round(water * ML_PER_CUP / 5) * 5, salt: dry * saltPerCup, cooked: dry * rice.yield, ratio: rice.water[method], minutes: rice.min[method], rest: rice.rest };
}
/** Cups as a mixed fraction to the nearest eighth: 1.375 -> "1 3/8". */
export function frac(c: number): string {
  const eighths = Math.round(c * 8), whole = Math.floor(eighths / 8), r = eighths % 8;
  const f = r === 0 ? '' : r % 4 === 0 ? '1/2' : r % 2 === 0 ? `${r / 2}/4` : `${r}/8`;
  return whole === 0 ? (f || '0') : f ? `${whole} ${f}` : `${whole}`;
}
