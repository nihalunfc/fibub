// IELTS overall band and raw-score-to-band maths. Plain TypeScript, no DOM.
// Overall: the average of the four skills, rounded to the nearest half band; .25 rounds up to the half, .75 up to the whole (ielts.org, "IELTS scoring in detail", checked 2026-12-08 through a stored copy).
// Raw tables: approximate, as widely published for practice tests; ielts.org gives only anchor points and says the exact numbers change between test versions.
export function overall(l: number, r: number, w: number, s: number): number {
  const avg = (l + r + w + s) / 4;
  const f = Math.floor(avg), x = avg - f;
  return x < 0.25 ? f : x < 0.75 ? f + 0.5 : f + 1;
}
export function validBand(v: string): string | null {
  if (v.trim() === '') return 'Type all four bands.';
  const n = Number(v);
  if (!Number.isFinite(n) || n < 0 || n > 9) return 'Bands go from 0 to 9.';
  if (Math.round(n * 2) !== n * 2) return 'Bands go in steps of 0.5 (6, 6.5, 7 ...).';
  return null;
}
export type RawKind = 'listening' | 'academic' | 'general';
// [lowest correct answers (out of 40), band]
export const RAW: Record<RawKind, [number, number][]> = {
  listening: [[39, 9], [37, 8.5], [35, 8], [32, 7.5], [30, 7], [26, 6.5], [23, 6], [18, 5.5], [16, 5], [13, 4.5], [10, 4]],
  academic: [[39, 9], [37, 8.5], [35, 8], [33, 7.5], [30, 7], [27, 6.5], [23, 6], [19, 5.5], [15, 5], [13, 4.5], [10, 4]],
  general: [[40, 9], [39, 8.5], [37, 8], [36, 7.5], [34, 7], [32, 6.5], [30, 6], [27, 5.5], [23, 5], [19, 4.5], [15, 4]],
};
/** Approximate band for a raw score, or null when it is under the lowest row (band 3.5 or lower). */
export function rawToBand(kind: RawKind, raw: number): number | null {
  for (const [min, band] of RAW[kind]) if (raw >= min) return band;
  return null;
}
export function validRaw(v: string): string | null {
  if (v.trim() === '') return 'Type the number of correct answers (0 to 40).';
  const n = Number(v);
  if (!Number.isInteger(n) || n < 0 || n > 40) return 'Correct answers are a whole number from 0 to 40.';
  return null;
}
