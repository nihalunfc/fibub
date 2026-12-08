// Fuel economy converter maths. Plain TypeScript, no DOM.
// Exact definitions: 1 US gallon = 3.785411784 L, 1 imperial (UK) gallon = 4.54609 L, 1 mile = 1.609344 km.
export const L_US = 3.785411784, L_UK = 4.54609, KM_MI = 1.609344;

export type Unit = 'mpgus' | 'mpguk' | 'l100' | 'kml' | 'mil';
export const UNITS: { id: Unit; label: string; short: string }[] = [
  { id: 'mpgus', label: 'Miles per US gallon (mpg, US)', short: 'mpg (US)' },
  { id: 'mpguk', label: 'Miles per imperial gallon (mpg, UK)', short: 'mpg (UK)' },
  { id: 'l100', label: 'Litres per 100 km (L/100 km)', short: 'L/100 km' },
  { id: 'kml', label: 'Kilometres per litre (km/L)', short: 'km/L' },
  { id: 'mil', label: 'Miles per litre (mi/L)', short: 'mi/L' },
];

/** Everything goes through litres per 100 km (lower is better). Returns NaN for zero, negative or non-numbers. */
export function toL100(v: number, u: Unit): number {
  if (!Number.isFinite(v) || v <= 0) return NaN;
  switch (u) {
    case 'mpgus': return (100 * L_US) / (KM_MI * v);
    case 'mpguk': return (100 * L_UK) / (KM_MI * v);
    case 'l100': return v;
    case 'kml': return 100 / v;
    case 'mil': return 100 / (KM_MI * v);
  }
}
export function fromL100(l: number, u: Unit): number {
  if (!Number.isFinite(l) || l <= 0) return NaN;
  switch (u) {
    case 'mpgus': return (100 * L_US) / (KM_MI * l);
    case 'mpguk': return (100 * L_UK) / (KM_MI * l);
    case 'l100': return l;
    case 'kml': return 100 / l;
    case 'mil': return 100 / (KM_MI * l);
  }
}
export const convertAll = (v: number, u: Unit) => { const l = toL100(v, u); return Object.fromEntries(UNITS.map((x) => [x.id, fromL100(l, x.id)])) as Record<Unit, number>; };

/** Fuel for a year's driving. distance in km. */
export function yearly(l100: number, km: number, pricePerLitre: number) {
  if (!(l100 > 0) || !(km >= 0)) return { litres: NaN, usGal: NaN, ukGal: NaN, cost: NaN };
  const litres = (l100 * km) / 100;
  return { litres, usGal: litres / L_US, ukGal: litres / L_UK, cost: pricePerLitre > 0 ? litres * pricePerLitre : NaN };
}

/** A rough "is this a lot?" label from L/100 km (everyday rule of thumb by fibub, not a standard). */
export function band(l100: number): string {
  if (!(l100 > 0)) return '';
  if (l100 < 4) return 'Very frugal (typical of hybrids and some small diesels)';
  if (l100 < 6.5) return 'Frugal (a small or efficient car)';
  if (l100 < 9) return 'Middling (a typical family car)';
  if (l100 < 13) return 'Thirsty (a large SUV or pickup at gentle use)';
  return 'Very thirsty (heavy truck, towing or a sports car)';
}

export const ROWS_MPGUS = [10, 15, 20, 25, 30, 35, 40, 50, 60];
