// Dehumidifier sizing helpers. Plain TypeScript, no DOM. #T1787
// Chart in the style of the AHAM/ENERGY STAR sizing tables: pints removed per day for a room of about 8 ft ceilings,
// by floor area (rows) and how damp it is (columns). Values are fibub's editable defaults; check the official source.
export const AREAS = [500, 1000, 1500, 2000, 2500]; // sq ft
export const LEVELS = [
  { id: 'moderate', name: 'Moderately damp', text: 'Musty smell only on humid days' },
  { id: 'damp', name: 'Very damp', text: 'Always musty, damp patches on walls or floor' },
  { id: 'wet', name: 'Wet', text: 'Floor or walls feel wet, seepage after rain' },
  { id: 'soaked', name: 'Extremely wet', text: 'Standing water, condensation running down walls' },
] as const;
export type Level = (typeof LEVELS)[number]['id'];
export const CHART: Record<Level, number[]> = {
  moderate: [10, 14, 18, 22, 26],
  damp: [12, 17, 22, 27, 32],
  wet: [14, 20, 26, 32, 38],
  soaked: [16, 23, 30, 37, 44],
};
export const SQFT = 0.09290304, FT = 0.3048, PINT_L = 0.473176473;
/** Common label sizes in pints a day (the rating on the box). */
export const LABELS = [20, 22, 25, 30, 35, 40, 50, 60, 70];
/** The newer 2019 US test (65 F) gives smaller numbers than the older 80 F label: a box rated 50 pints on the old test is about 35 on the new one. */
export const NEW_TEST_FACTOR = 0.7;

/** Pints per day from the chart for a floor area, by straight-line steps between rows. Below 500 sq ft the first row is scaled down by area; above 2,500 sq ft the last two rows continue. */
export function chartPints(chart: number[], sqft: number): number {
  if (!(sqft > 0)) return NaN;
  const a = AREAS;
  if (sqft <= a[0]) return chart[0] * Math.max(sqft / a[0], 0.4);
  for (let i = 1; i < a.length; i++) if (sqft <= a[i]) return chart[i - 1] + ((chart[i] - chart[i - 1]) * (sqft - a[i - 1])) / (a[i] - a[i - 1]);
  const n = a.length - 1;
  return chart[n] + ((chart[n] - chart[n - 1]) * (sqft - a[n])) / (a[n] - a[n - 1]);
}

export interface Need { base: number; scaled: number; extra: number; need: number; litres: number; label?: number; below?: number }
/** Full answer. height in ft (the chart assumes 8 ft); extra pints for a laundry or drying clothes; share is 1 for the older label or about 0.7 to convert to the 65 F label. */
export function size(chart: number[], sqft: number, heightFt: number, extra: number, share = 1): Need {
  const base = chartPints(chart, sqft);
  const hf = heightFt > 8 ? heightFt / 8 : 1;
  const scaled = base * hf;
  const old = scaled + Math.max(0, extra || 0);
  const need = Math.round(old * share);
  const label = LABELS.find((l) => l >= need);
  const below = [...LABELS].reverse().find((l) => l < need);
  return { base, scaled, extra: Math.max(0, extra || 0), need, litres: need * PINT_L, label, below };
}
