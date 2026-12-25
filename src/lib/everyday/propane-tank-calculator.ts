// Propane tank maths. Plain TypeScript, no DOM.
// Liquid propane: about 4.24 lb per US gallon (0.508 kg per litre) and about 91,500 BTU per gallon, so
// about 21,580 BTU per lb. These are common published figures; they vary a little with temperature and mix.
export const LB_PER_GAL = 4.24;
export const BTU_PER_GAL = 91500;
export const BTU_PER_LB = BTU_PER_GAL / LB_PER_GAL;
export const KG_PER_LB = 0.45359237;
export const L_PER_GAL = 3.785411784;
export const KWH_PER_BTU = 1 / 3412.142;

export interface TankPreset { id: string; name: string; capLb: number; tareLb: number }
// Tare (empty weight) is stamped TW on the collar and differs by maker: these are typical, editable.
export const PRESETS: TankPreset[] = [
  { id: '20', name: '20 lb BBQ tank', capLb: 20, tareLb: 17 },
  { id: '30', name: '30 lb tank', capLb: 30, tareLb: 25 },
  { id: '40', name: '40 lb tank', capLb: 40, tareLb: 29 },
  { id: '100', name: '100 lb cylinder', capLb: 100, tareLb: 68 },
];

/** Propane left (lb) from a gauge reading in percent of a full tank. */
export const lbFromGauge = (pct: number, capLb: number) => (Number.isFinite(pct) && pct >= 0 && pct <= 100 && capLb > 0 ? (pct / 100) * capLb : NaN);
/** Propane left (lb) from the weight on the scale: gross minus tare, never below 0. */
export const lbFromWeight = (grossLb: number, tareLb: number) => (Number.isFinite(grossLb) && grossLb >= 0 && tareLb >= 0 ? Math.max(0, grossLb - tareLb) : NaN);

export interface Left { lb: number; kg: number; gal: number; litres: number; btu: number; kwh: number; pct: (capLb: number) => number }
export function left(lb: number): Left {
  const gal = lb / LB_PER_GAL;
  const btu = lb * BTU_PER_LB;
  return { lb, kg: lb * KG_PER_LB, gal, litres: gal * L_PER_GAL, btu, kwh: btu * KWH_PER_BTU, pct: (c) => (c > 0 ? (lb / c) * 100 : NaN) };
}
/** Hours of burning at a steady BTU/h rating (full burn: real use is usually lower, so this is the shortest case). */
export const hoursLeft = (lb: number, btuPerHour: number) => (lb >= 0 && btuPerHour > 0 ? (lb * BTU_PER_LB) / btuPerHour : NaN);
export const fmtHours = (h: number) => { if (!Number.isFinite(h)) return ''; const m = Math.round(h * 60); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} min`; };
