// Roof snow weight maths. Plain TypeScript, no DOM. #T1993
// Snow load on a roof is quoted per square foot (or metre) of ROOF PLAN AREA, not per square foot of sloped surface.
export const LB_FT3_KG_M3 = 16.01846337, FT = 0.3048, IN = 0.0254, PSF_KPA = 0.04788026, LB_KG = 0.45359237;
/** Typical snow densities in kg/m3 (rules of thumb from snow science; real snow varies a lot). */
export const TYPES = [
  { id: 'fresh', name: 'Fresh, light and fluffy', rho: 80 },
  { id: 'packed', name: 'Settled or packed', rho: 200 },
  { id: 'wet', name: 'Wet and heavy', rho: 400 },
  { id: 'ice', name: 'Ice', rho: 917 },
] as const;
export type Layer = { depthM: number; rho: number };
/** Load in kg per m2 of plan area (1 kg/m2 of water = 1 mm of water equivalent). */
export const loadKgM2 = (layers: Layer[]) => layers.reduce((s, l) => s + (l.depthM > 0 && l.rho > 0 ? l.depthM * l.rho : 0), 0);
export const kgM2ToPsf = (k: number) => (k / LB_KG) * FT * FT; // kg/m2 -> lb/ft2
export const kgM2ToKpa = (k: number) => (k * 9.80665) / 1000;
export const psfToKgM2 = (p: number) => p * LB_KG / (FT * FT);
export const kpaToKgM2 = (k: number) => (k * 1000) / 9.80665;
/** Depth (m) of a snow type that would weigh the same as a design load (kg/m2). */
export const depthForLoad = (kgM2: number, rho: number) => (kgM2 > 0 && rho > 0 ? kgM2 / rho : NaN);
/** Share of a design load (percent). */
export const shareOfDesign = (kgM2: number, design: number) => (design > 0 ? (kgM2 / design) * 100 : NaN);
