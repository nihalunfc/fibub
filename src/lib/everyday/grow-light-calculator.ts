// Pure maths for the grow light calculator (#T2234). No DOM.
// DLI (mol/m2/day) = PPFD (umol/m2/s) x hours x 3600 / 1,000,000 (Virginia Tech SPES-720).
export const LUX_PER_FC = 10.764; // 1 foot-candle = 10.764 lux
// PPFD (umol/m2/s) per lux, by light source. Approximate: lux meters weigh light by the human eye, plants do not.
// Sun, HPS, metal halide and ceramic metal halide: Apogee Instruments table (lux to PPFD), as reprinted by Hydrofarm.
// Cool white fluorescent: from the foot-candle factor 0.146 (Apogee) and 6.87 fc per umol (Virginia Tech), / 10.764 = 0.0135.
// White LED: fibub's estimate (not from an opened source); it changes with the LED's colour, so it is editable.
export const LIGHTS = {
  sun: { name: 'Sunlight', f: 0.0185, est: false },
  led: { name: 'White LED grow light (estimate)', f: 0.015, est: true },
  fluor: { name: 'Cool white fluorescent', f: 0.0135, est: false },
  hps: { name: 'High-pressure sodium (HPS)', f: 0.0122, est: false },
  mh: { name: 'Metal halide', f: 0.0141, est: false },
  cmh: { name: 'Ceramic metal halide 3100 K', f: 0.017, est: false },
} as const;
export type LightId = keyof typeof LIGHTS;
// Target DLI, mol/m2/day. Ranges from Virginia Tech SPES-720 Table 3, except houseplants (fibub's rough estimates).
export const PLANTS = {
  houseLow: { name: 'Low-light houseplants (estimate)', lo: 2, hi: 6 },
  houseMid: { name: 'Bright-light houseplants (estimate)', lo: 6, hi: 12 },
  seedlings: { name: 'Seedlings and cuttings', lo: 5, hi: 10 },
  microgreens: { name: 'Microgreens', lo: 9, hi: 12 },
  lettuce: { name: 'Lettuce', lo: 12, hi: 17 },
  spinach: { name: 'Spinach', lo: 14, hi: 20 },
  parsley: { name: 'Parsley', lo: 10, hi: 15 },
  basil: { name: 'Basil', lo: 15, hi: 25 },
  geranium: { name: 'Geranium, begonia', lo: 12, hi: 19 },
  tomato: { name: 'Tomato, cucumber, zucchini', lo: 20, hi: 30 },
} as const;
export type PlantId = keyof typeof PLANTS;
export const mid = (p: PlantId) => (PLANTS[p].lo + PLANTS[p].hi) / 2;

export type Unit = 'ppfd' | 'lux' | 'fc';
/** turn a meter reading into PPFD; factor = PPFD per lux for the light */
export function toPpfd(value: number, unit: Unit, factor: number): number {
  if (unit === 'ppfd') return value;
  const lux = unit === 'fc' ? value * LUX_PER_FC : value;
  return lux * factor;
}
export const dli = (ppfd: number, hours: number) => (ppfd * hours * 3600) / 1e6;
export const hoursFor = (target: number, ppfd: number) => (ppfd > 0 ? (target * 1e6) / (ppfd * 3600) : Infinity);
export const ppfdFor = (target: number, hours: number) => (hours > 0 ? (target * 1e6) / (hours * 3600) : Infinity);

export type In = { value: number; unit: Unit; factor: number; hours: number; target: number; watts: number; price: number };
export const DEFAULTS: In = { value: 250, unit: 'ppfd', factor: LIGHTS.led.f, hours: 14, target: mid('lettuce'), watts: 100, price: 0.15 };
export type Result = { ppfd: number; dli: number; hoursNeeded: number; ppfdNeeded: number; status: 'low' | 'ok' | 'high'; kwhDay: number; costDay: number; costMonth: number; maxHours: boolean };
export function calc(i: In): Result {
  const ppfd = toPpfd(i.value, i.unit, i.factor);
  const d = dli(ppfd, i.hours);
  const hoursNeeded = hoursFor(i.target, ppfd);
  const ppfdNeeded = ppfdFor(i.target, i.hours);
  const status = d < i.target * 0.9 ? 'low' : d > i.target * 1.25 ? 'high' : 'ok';
  const kwhDay = (i.watts * i.hours) / 1000;
  return { ppfd, dli: d, hoursNeeded, ppfdNeeded, status, kwhDay, costDay: kwhDay * i.price, costMonth: kwhDay * i.price * 30, maxHours: hoursNeeded > 24 };
}
