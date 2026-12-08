// Dew point maths (Magnus formula, over water). Plain TypeScript, no DOM.
// Constants: Alduchov and Eskridge (1996), a = 17.625, b = 243.04 degrees C; good from about -45 C to 60 C.
export const MA = 17.625, MB = 243.04;
export const cToF = (c: number) => (c * 9) / 5 + 32;
export const fToC = (f: number) => ((f - 32) * 5) / 9;

const gamma = (t: number, rh: number) => Math.log(rh / 100) + (MA * t) / (MB + t);

/** Dew point in C from air temperature in C and relative humidity in % (1 to 100). */
export function dewPoint(tC: number, rh: number): number {
  if (!Number.isFinite(tC) || !Number.isFinite(rh) || rh <= 0 || rh > 100) return NaN;
  const g = gamma(tC, rh);
  return (MB * g) / (MA - g);
}
/** Relative humidity in % from air temperature and dew point (both C). Capped at 100. */
export function rhFrom(tC: number, tdC: number): number {
  if (!Number.isFinite(tC) || !Number.isFinite(tdC)) return NaN;
  return Math.min(100, 100 * Math.exp((MA * tdC) / (MB + tdC) - (MA * tC) / (MB + tC)));
}
/** Saturation vapour pressure in hPa at a temperature in C. */
export const satVapour = (tC: number) => 6.1094 * Math.exp((17.625 * tC) / (243.04 + tC));
/** Absolute humidity in g per cubic metre, from air temperature and RH. */
export const absHumidity = (tC: number, rh: number) => (216.7 * (satVapour(tC) * rh / 100)) / (tC + 273.15);

/** Comfort scale by dew point in C: the bands weather forecasters use (50, 60, 65, 70, 75 F), as a rule of thumb. */
export const COMFORT: { upTo: number; label: string; say: string }[] = [
  { upTo: fToC(50), label: 'Dry', say: 'Dry air; skin and throat may feel dry, and static is likely.' },
  { upTo: fToC(60), label: 'Comfortable', say: 'Most people feel comfortable.' },
  { upTo: fToC(65), label: 'A little humid', say: 'Noticeable humidity, still fine for most people.' },
  { upTo: fToC(70), label: 'Muggy', say: 'Sticky; sweat evaporates slowly.' },
  { upTo: fToC(75), label: 'Very humid', say: 'Oppressive for many people; hard exercise is harder.' },
  { upTo: Infinity, label: 'Oppressive', say: 'Very hard to cool down; heat illness risk rises.' },
];
export const comfort = (tdC: number) => COMFORT.find((c) => tdC < c.upTo)!;

/** Short advice from the gap between air temperature and dew point (C). */
export function gapNote(tC: number, tdC: number): string {
  const g = tC - tdC;
  if (g <= 0.05) return 'The air is saturated: expect fog, dew or condensation on cool surfaces.';
  if (g < 2.5) return 'Only ' + (+g.toFixed(1)) + ' degrees C above the dew point: fog or heavy dew is likely if the air cools a little.';
  if (tdC < 0) return 'The dew point is below freezing, so moisture on surfaces would form frost rather than dew.';
  return 'Surfaces colder than the dew point will collect condensation.';
}
