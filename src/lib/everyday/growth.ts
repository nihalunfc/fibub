// WHO Child Growth Standards: LMS z-scores and percentiles, birth to 24 months.
// z = ((x / M)^L - 1) / (L * S), or ln(x / M) / S when L = 0 (Cole and Green 1992; WHO 2006).
import { WHO, type Row } from './whogrowth';

export type Ind = 'wfa' | 'lfa' | 'hca' | 'wfl';

/** Interpolated L, M, S for an age in months (or a length in cm for 'wfl'). null when outside the table. */
export function lms(ind: Ind, sex: 'b' | 'g', at: number): [number, number, number] | null {
  const t: Row[] = WHO[`${ind}-${sex}`];
  if (!Number.isFinite(at) || at < t[0][0] || at > t[t.length - 1][0]) return null;
  let i = 0;
  while (i < t.length - 2 && t[i + 1][0] <= at) i++;
  const a = t[i], b = t[i + 1], f = b[0] === a[0] ? 0 : (at - a[0]) / (b[0] - a[0]);
  return [a[1] + f * (b[1] - a[1]), a[2] + f * (b[2] - a[2]), a[3] + f * (b[3] - a[3])];
}

export function zScore(x: number, [L, M, S]: [number, number, number]): number {
  return L === 0 ? Math.log(x / M) / S : (Math.pow(x / M, L) - 1) / (L * S);
}

/** Value at a given z (the inverse), used for the 3rd, 50th and 97th percentile lines. */
export function valueAtZ(z: number, [L, M, S]: [number, number, number]): number {
  return L === 0 ? M * Math.exp(S * z) : M * Math.pow(1 + L * S * z, 1 / L);
}

/** Standard normal cumulative distribution (Abramowitz and Stegun 26.2.17, error under 7.5e-8). */
export function normCdf(z: number): number {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989422804014327 * Math.exp((-z * z) / 2);
  const p = d * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  return z >= 0 ? 1 - p : p;
}

export const percentile = (z: number) => normCdf(z) * 100;

export function band(z: number): string {
  if (z < -3) return 'far below the WHO median range (below −3 SD)';
  if (z < -2) return 'below the usual range (−3 to −2 SD)';
  if (z <= 2) return 'inside the usual range (−2 to +2 SD)';
  if (z <= 3) return 'above the usual range (+2 to +3 SD)';
  return 'far above the usual range (above +3 SD)';
}

export const LABEL: Record<Ind, string> = { wfa: 'Weight for age', lfa: 'Length for age', hca: 'Head size for age', wfl: 'Weight for length' };
export const UNIT: Record<Ind, string> = { wfa: 'kg', lfa: 'cm', hca: 'cm', wfl: 'kg' };

export function assess(ind: Ind, sex: 'b' | 'g', x: number, at: number) {
  const p = lms(ind, sex, at);
  if (!p) return null;
  const z = zScore(x, p);
  return { z, pct: percentile(z), median: valueAtZ(0, p), p3: valueAtZ(-1.8808, p), p97: valueAtZ(1.8808, p), band: band(z) };
}
