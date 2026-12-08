// hCG change between two blood results. Pure arithmetic: no reference ranges, no verdicts.
// Doubling time follows from steady exponential change: t2 = h1 * 2^(hours / doubling).
export interface HcgResult {
  ok: boolean; msg?: string;
  ratio?: number; pctRise?: number; pct48?: number; pctDay?: number;
  doublingHours?: number; halvingHours?: number; direction?: 'up' | 'down' | 'same';
}
export function hcg(first: number, second: number, hours: number): HcgResult {
  if (!(first > 0)) return { ok: false, msg: 'Type the first result as a number above 0.' };
  if (!(second >= 0) || !Number.isFinite(second)) return { ok: false, msg: 'Type the second result as a number, 0 or more.' };
  if (!(hours > 0) || hours > 24 * 60) return { ok: false, msg: 'Type the hours between the two tests (more than 0, up to 1,440).' };
  if (second === 0) return { ok: false, msg: 'A second result of 0 cannot be turned into a doubling time. Ask your clinician what it means.' };
  const ratio = second / first;
  const pctRise = (ratio - 1) * 100;
  const pct48 = (Math.pow(ratio, 48 / hours) - 1) * 100;
  const pctDay = (Math.pow(ratio, 24 / hours) - 1) * 100;
  const direction = ratio > 1 ? 'up' : ratio < 1 ? 'down' : 'same';
  const doublingHours = ratio > 1 ? (hours * Math.LN2) / Math.log(ratio) : NaN;
  const halvingHours = ratio < 1 ? (hours * Math.LN2) / -Math.log(ratio) : NaN;
  return { ok: true, ratio, pctRise, pct48, pctDay, doublingHours, halvingHours, direction };
}
