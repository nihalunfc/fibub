// Volumetric (dimensional) weight and chargeable weight for parcels.
export type Divisor = { id: string; label: string; value: number; unit: 'cm3kg' | 'in3lb' };
// Common examples only: every carrier sets its own divisor, so people must check their carrier.
export const DIVISORS: Divisor[] = [
  { id: 'd5000', label: '5000 cm³ per kg (common for international couriers)', value: 5000, unit: 'cm3kg' },
  { id: 'd6000', label: '6000 cm³ per kg (common for air freight and some postal services)', value: 6000, unit: 'cm3kg' },
  { id: 'd4000', label: '4000 cm³ per kg (some couriers and freight)', value: 4000, unit: 'cm3kg' },
  { id: 'd139', label: '139 in³ per lb (common for US domestic couriers)', value: 139, unit: 'in3lb' },
  { id: 'd166', label: '166 in³ per lb (common for US international and retail rates)', value: 166, unit: 'in3lb' },
];

export const CM_PER_IN = 2.54;
export const KG_PER_LB = 0.45359237;

export type Box = { l: number; w: number; h: number; weight: number; qty: number };
export type Opts = { dimUnit: 'cm' | 'in'; wtUnit: 'kg' | 'lb'; divisor: number; divUnit: 'cm3kg' | 'in3lb'; step: number };
export type Result = { volumetric: number; actual: number; chargeable: number; volumeCharged: boolean; qty: number; totalChargeable: number };

/** Volumetric weight of one box, in the user's weight unit. */
export function volumetric(b: Box, o: Opts): number {
  if (![b.l, b.w, b.h].every((x) => Number.isFinite(x) && x > 0) || !(o.divisor > 0)) return NaN;
  const f = o.divUnit === 'cm3kg' ? (o.dimUnit === 'cm' ? 1 : CM_PER_IN) : (o.dimUnit === 'in' ? 1 : 1 / CM_PER_IN);
  const vol = b.l * f * b.w * f * b.h * f;
  const w = vol / o.divisor; // kg or lb, as the divisor says
  const asKg = o.divUnit === 'cm3kg' ? w : w * KG_PER_LB;
  return o.wtUnit === 'kg' ? asKg : asKg / KG_PER_LB;
}

/** Round up to the next step (0 = no rounding), tolerant of tiny float noise. */
export function roundUp(x: number, step: number): number {
  if (!(step > 0)) return x;
  return Math.ceil(x / step - 1e-9) * step;
}

export function charge(b: Box, o: Opts): Result | null {
  const vol = volumetric(b, o);
  const actual = Number.isFinite(b.weight) && b.weight >= 0 ? b.weight : NaN;
  if (!Number.isFinite(vol) || !Number.isFinite(actual)) return null;
  const qty = Number.isFinite(b.qty) && b.qty >= 1 ? Math.floor(b.qty) : 1;
  const chargeable = roundUp(Math.max(vol, actual), o.step);
  return { volumetric: vol, actual, chargeable, volumeCharged: vol > actual, qty, totalChargeable: chargeable * qty };
}

export function totals(rs: (Result | null)[]): { chargeable: number; actual: number; pieces: number } {
  let chargeable = 0, actual = 0, pieces = 0;
  for (const r of rs) if (r) { chargeable += r.totalChargeable; actual += r.actual * r.qty; pieces += r.qty; }
  return { chargeable, actual, pieces };
}
