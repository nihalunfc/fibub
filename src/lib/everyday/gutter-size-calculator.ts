// Gutter and downspout sizing. Plain TypeScript, no DOM. #T2154
// Method: effective roof area = footprint x pitch factor; flow to carry = effective area x rainfall intensity.
// Published gutter and downspout capacities are quoted as roof area drained at 1 in/hr, so a gutter handles
// capacity / intensity square feet at a heavier rain. Values are rule-of-thumb chart figures, editable on the page.
export const SQFT = 0.09290304, MM_IN = 25.4;
export const GUTTERS = [
  { id: 'k5', name: '5 inch K-style', cap: 5520 },
  { id: 'k6', name: '6 inch K-style', cap: 7960 },
  { id: 'h5', name: '5 inch half-round', cap: 2500 },
  { id: 'h6', name: '6 inch half-round', cap: 3840 },
] as const;
export const SPOUTS = [
  { id: 'r23', name: '2 x 3 inch rectangular', cap: 600 },
  { id: 'r34', name: '3 x 4 inch rectangular', cap: 1200 },
  { id: 'c3', name: '3 inch round', cap: 706 },
  { id: 'c4', name: '4 inch round', cap: 1255 },
] as const;
/** Pitch factor by rise per 12 (steeper roofs shed water faster, so more reaches the gutter at once). Chart rule of thumb. */
export const pitchFactor = (rise12: number) => (rise12 < 4 ? 1 : rise12 < 6 ? 1.05 : rise12 < 9 ? 1.1 : rise12 < 12 ? 1.2 : 1.3);
/** Roof area (sq ft) one gutter drains at the design rain, after the pitch factor. */
export const effectiveArea = (footprintSqFt: number, rise12: number) => footprintSqFt * pitchFactor(rise12);
/** Design flow in "sq ft at 1 in/hr" units. */
export const load = (footprintSqFt: number, rise12: number, intensity: number) => effectiveArea(footprintSqFt, rise12) * intensity;
/** Roof area a gutter or spout can drain at this intensity. */
export const areaHandled = (cap: number, intensity: number) => cap / intensity;
export const downspouts = (footprintSqFt: number, rise12: number, intensity: number, spoutCap: number) => Math.max(1, Math.ceil(load(footprintSqFt, rise12, intensity) / spoutCap - 1e-9));
/** First (smallest listed) gutter whose capacity covers the load, or null. Order: 5 K, 6 K by capacity. */
export const pickGutter = (ld: number, list: readonly { id: string; name: string; cap: number }[] = GUTTERS) =>
  [...list].sort((a, b) => a.cap - b.cap).find((g) => g.cap >= ld - 1e-9) ?? null;
/** Most downspout-to-downspout run of gutter commonly advised (ft). */
export const MAX_RUN_FT = 40;
export const spoutsForRun = (runFt: number) => Math.max(1, Math.ceil(runFt / MAX_RUN_FT - 1e-9));
