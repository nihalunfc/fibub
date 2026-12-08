// UK Statutory Maternity Pay (SMP). Rates for 2026-27 from GOV.UK; all editable in the tool.
export const SMP = { flat: 194.32, lel: 129, highWeeks: 6, totalWeeks: 39, pct: 90, minService: 26 };
export type SmpIn = { avg: number; weeksEmployed: number; flat?: number; lel?: number; weeks?: number; highWeeks?: number; pct?: number };
export type SmpOut = { eligible: boolean; reasons: string[]; first: number; later: number; laterIsFlat: boolean; weeks: number; highWeeks: number; laterWeeks: number; total: number; rows: { label: string; weeks: number; weekly: number; sum: number }[] };
const r2 = (n: number) => Math.round(n * 100) / 100;
export function smp(i: SmpIn): SmpOut {
  const flat = i.flat ?? SMP.flat, lel = i.lel ?? SMP.lel, pct = (i.pct ?? SMP.pct) / 100;
  const weeks = Math.max(0, Math.min(52, Math.floor(i.weeks ?? SMP.totalWeeks)));
  const highWeeks = Math.min(weeks, Math.max(0, Math.floor(i.highWeeks ?? SMP.highWeeks)));
  const avg = Number.isFinite(i.avg) && i.avg > 0 ? i.avg : 0;
  const reasons: string[] = [];
  if (!(avg > 0)) reasons.push('Enter your average weekly earnings.');
  else if (avg < lel) reasons.push('Average weekly earnings are below the lower earnings limit (£' + lel + ').');
  if (!(i.weeksEmployed >= SMP.minService)) reasons.push('You need at least ' + SMP.minService + ' weeks with your employer by the qualifying week.');
  const first = r2(avg * pct), pctPay = first, later = r2(Math.min(flat, pctPay));
  const laterWeeks = weeks - highWeeks, laterIsFlat = flat < pctPay;
  const eligible = reasons.length === 0;
  const rows = [{ label: 'First ' + highWeeks + ' weeks at ' + (pct * 100) + '% of average pay', weeks: highWeeks, weekly: first, sum: r2(first * highWeeks) },
    { label: 'Next ' + laterWeeks + ' weeks at the lower of £' + flat + ' or ' + (pct * 100) + '%', weeks: laterWeeks, weekly: later, sum: r2(later * laterWeeks) }];
  return { eligible, reasons, first, later, laterIsFlat, weeks, highWeeks, laterWeeks, total: eligible ? r2(rows[0].sum + rows[1].sum) : 0, rows };
}
