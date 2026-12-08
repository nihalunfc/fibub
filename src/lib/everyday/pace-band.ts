// Pure maths for pace-band (#T1546). Reuses cumTime and MI from the pace calculator's maths.
import { cumTime, MI } from './body.ts';
export { MI };
export type Plan = 'even' | 'neg';
export interface Split { at: number; split: number; total: number }
/** Splits for each whole unit (km or mile) plus a last part. totalSec is the goal time, dist is in `unit`s.
 *  A negative split runs the first half `shiftSec` slower per unit and the second half faster, so the finish time is unchanged. */
export function splits(dist: number, totalSec: number, plan: Plan, shiftSec = 0): Split[] | null {
  if (!(dist > 0 && totalSec > 0) || dist > 200) return null;
  const per = totalSec / dist;
  const sh = plan === 'neg' ? Math.abs(shiftSec) : 0;
  if (per - sh <= 0) return null;
  const out: Split[] = []; const n = Math.ceil(dist - 1e-9);
  for (let i = 1; i <= n; i++) {
    const at = Math.min(i, dist);
    const cum = cumTime(at, dist, per, sh), prev = cumTime(i - 1, dist, per, sh);
    out.push({ at, split: cum - prev, total: cum });
  }
  return out;
}
export const fmt = (sec: number) => {
  const s = Math.round(sec); const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), ss = s % 60;
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${String(ss).padStart(2, '0')}` : `${m}:${String(ss).padStart(2, '0')}`;
};
export const parseT = (s: string) => {
  const p = s.trim().split(':').map((x) => x.trim());
  if (!p[0] || p.some((x) => x === '' || !Number.isFinite(+x) || +x < 0)) return NaN;
  if (p.length === 1) return +p[0] * 60;
  if (p.length === 2) return +p[0] * 60 + +p[1];
  if (p.length === 3) return +p[0] * 3600 + +p[1] * 60 + +p[2];
  return NaN;
};
