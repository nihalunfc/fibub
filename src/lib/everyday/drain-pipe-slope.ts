// Drain pipe fall and slope. Plain TypeScript, no DOM. #T1867
// Slope is rise over run as a plain fraction (0.0208 = 2.08% = 1/4 inch per foot = 1 in 48).
export const RUN_UNITS: Record<string, { name: string; m: number }> = {
  ft: { name: 'feet', m: 0.3048 }, in: { name: 'inches', m: 0.0254 }, m: { name: 'metres', m: 1 }, cm: { name: 'centimetres', m: 0.01 }, mm: { name: 'millimetres', m: 0.001 },
};
export const DROP_UNITS: Record<string, { name: string; m: number }> = {
  in: { name: 'inches', m: 0.0254 }, mm: { name: 'millimetres', m: 0.001 }, cm: { name: 'centimetres', m: 0.01 },
};
/** Nominal drain sizes in inches (with the usual millimetre size). */
export const SIZES: { in: number; mm: number }[] = [
  { in: 1.25, mm: 32 }, { in: 1.5, mm: 40 }, { in: 2, mm: 50 }, { in: 2.5, mm: 63 }, { in: 3, mm: 75 }, { in: 4, mm: 100 }, { in: 5, mm: 125 }, { in: 6, mm: 150 }, { in: 8, mm: 200 }, { in: 10, mm: 250 },
];
export type Region = 'ipc' | 'upc' | 'npc';
export const REGIONS: { id: Region; name: string; note: string }[] = [
  { id: 'ipc', name: 'USA, International Plumbing Code (IPC 704.1)', note: '1/4 in per ft up to 2.5 in; 1/8 in per ft for 3 to 6 in; 1/16 in per ft for 8 in and up.' },
  { id: 'upc', name: 'USA, Uniform Plumbing Code (UPC 708.1)', note: '1/4 in per ft is the rule; 4 in and larger may drop to 1/8 in per ft where 1/4 is impractical; 8 in and up may use 1/16 in per ft.' },
  { id: 'npc', name: 'Canada, National Plumbing Code (NPC)', note: '1 in 50 (2%) up to 75 mm; 1 in 100 (1%) for pipes larger than 75 mm.' },
];
/** Minimum slope (rise / run) for a horizontal drain of nominal size `sizeIn`. `relaxed` takes the lower value that the UPC allows for 4 in and up. */
export function minSlope(region: Region, sizeIn: number, relaxed = false): number {
  if (region === 'npc') return sizeIn <= 3 ? 1 / 50 : 1 / 100;
  if (region === 'upc') return sizeIn >= 8 ? 1 / 192 : relaxed && sizeIn >= 4 ? 1 / 96 : 1 / 48;
  return sizeIn <= 2.5 ? 1 / 48 : sizeIn <= 6 ? 1 / 96 : 1 / 192;
}
export type SlopeKind = 'inft' | 'pct' | 'ratio';
/** Slope typed as inches per foot, percent, or "1 in N". Returns null for nonsense. */
export function toFraction(kind: SlopeKind, v: number): number | null {
  if (!Number.isFinite(v) || v <= 0) return null;
  return kind === 'inft' ? v / 12 : kind === 'pct' ? v / 100 : 1 / v;
}
export interface Slope { frac: number; inFt: number; pct: number; oneIn: number; deg: number }
export const describe = (frac: number): Slope => ({ frac, inFt: frac * 12, pct: frac * 100, oneIn: 1 / frac, deg: (Math.atan(frac) * 180) / Math.PI });
/** Drop over a run (both in metres). */
export const dropOver = (runM: number, frac: number) => runM * frac;
/** Slope from a measured drop over a run (metres). Null if either is zero, negative or not a number. */
export function slopeFrom(dropM: number, runM: number): number | null {
  return Number.isFinite(dropM) && Number.isFinite(runM) && dropM > 0 && runM > 0 ? dropM / runM : null;
}
/** Inches as a mixed number to the nearest 1/16, e.g. 5.25 -> "5 1/4". */
export function inchesText(x: number, den = 16): string {
  const total = Math.round(x * den); let whole = Math.floor(total / den), num = total - whole * den, d = den;
  while (num && num % 2 === 0) { num /= 2; d /= 2; }
  return num ? (whole ? `${whole} ${num}/${d}` : `${num}/${d}`) : String(whole);
}
