// Cross stitch size maths. Plain TypeScript, no DOM. Fabric count = holes or threads per inch.
export const CM_IN = 2.54;
export type Cloth = 'aida' | 'even2' | 'even1';
export const CLOTHS: { id: Cloth; name: string; counts: number[] }[] = [
  { id: 'aida', name: 'Aida (one stitch per block)', counts: [11, 14, 16, 18, 22] },
  { id: 'even2', name: 'Evenweave or linen, stitched over 2 threads', counts: [25, 28, 32, 36, 40] },
  { id: 'even1', name: 'Evenweave or linen, stitched over 1 thread', counts: [25, 28, 32, 36, 40] },
];

/** Stitches per inch: Aida count as printed; over 2 threads halves the thread count. */
export const stitchesPerInch = (cloth: Cloth, count: number) => (cloth === 'even2' ? count / 2 : count);

export interface SizeIn { w: number; h: number; cloth: Cloth; count: number; margin: number; marginUnit: 'in' | 'cm' }
export interface Size { spi: number; wIn: number; hIn: number; wCm: number; hCm: number; cutWIn: number; cutHIn: number; cutWCm: number; cutHCm: number; stitches: number; marginIn: number }

/** Finished design size and the fabric to cut (design plus margin on every side). */
export function size(s: SizeIn): Size | null {
  const spi = stitchesPerInch(s.cloth, s.count);
  if (![s.w, s.h, spi].every((x) => Number.isFinite(x) && x > 0) || !(s.margin >= 0) || !Number.isFinite(s.margin)) return null;
  const marginIn = s.marginUnit === 'cm' ? s.margin / CM_IN : s.margin;
  const wIn = s.w / spi, hIn = s.h / spi;
  const cutWIn = wIn + 2 * marginIn, cutHIn = hIn + 2 * marginIn;
  return { spi, wIn, hIn, wCm: wIn * CM_IN, hCm: hIn * CM_IN, cutWIn, cutHIn, cutWCm: cutWIn * CM_IN, cutHCm: cutHIn * CM_IN, stitches: s.w * s.h, marginIn };
}
