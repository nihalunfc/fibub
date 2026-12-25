// Period prediction from logged start dates. Dates are yyyy-mm-dd, UTC arithmetic. Plain TypeScript, no DOM.
import { addDays, diffDays, parse } from './pregnancy.ts';
export type Entry = { start: string; days: number };
export function clean(list: Entry[]): Entry[] {
  const seen = new Set<string>(), out: Entry[] = [];
  for (const e of list) { if (!e || !Number.isFinite(parse(e.start)) || seen.has(e.start)) continue; seen.add(e.start); const d = Math.round(Number(e.days)); out.push({ start: e.start, days: d >= 1 && d <= 14 ? d : 5 }); }
  return out.sort((a, b) => (a.start < b.start ? -1 : 1));
}
export function analyse(list: Entry[], recent = 6) {
  const es = clean(list);
  const cycles: number[] = [];
  for (let i = 1; i < es.length; i++) cycles.push(diffDays(es[i - 1].start, es[i].start));
  const use = cycles.slice(-recent);
  const avgCycle = use.length ? use.reduce((a, b) => a + b, 0) / use.length : NaN;
  const avgPeriod = es.length ? es.reduce((a, e) => a + e.days, 0) / es.length : NaN;
  const spread = use.length ? Math.max(...use) - Math.min(...use) : 0;
  const cyc = Math.round(avgCycle), len = Math.round(avgPeriod);
  const next: { start: string; end: string; ovulation: string; fertileFrom: string; fertileTo: string }[] = [];
  if (es.length && Number.isFinite(cyc) && cyc >= 15) for (let k = 1; k <= 3; k++) {
    const start = addDays(es[es.length - 1].start, cyc * k);
    const ov = addDays(start, -14);
    next.push({ start, end: addDays(start, len - 1), ovulation: ov, fertileFrom: addDays(ov, -5), fertileTo: addDays(ov, 1) });
  }
  return { entries: es, cycles, avgCycle, avgPeriod, spread, irregular: spread > 7, next };
}
