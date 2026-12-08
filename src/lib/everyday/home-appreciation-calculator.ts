// Home value growth: future value, or annual growth between two prices. Pure, no DOM.
export const futureValue = (v: number, ratePct: number, years: number) => v * Math.pow(1 + ratePct / 100, years);
/** Compound annual growth rate, percent. */
export const cagr = (start: number, end: number, years: number) => (Math.pow(end / start, 1 / years) - 1) * 100;
/** Real growth rate (percent) after inflation. */
export const realRate = (nominalPct: number, inflationPct: number) => ((1 + nominalPct / 100) / (1 + inflationPct / 100) - 1) * 100;
export const deflate = (v: number, inflationPct: number, years: number) => v / Math.pow(1 + inflationPct / 100, years);
export interface Row { year: number; nominal: number; real: number }
export function path(v: number, ratePct: number, inflationPct: number, years: number): Row[] {
  const out: Row[] = [];
  for (let y = 0; y <= Math.floor(years); y++) out.push({ year: y, nominal: futureValue(v, ratePct, y), real: deflate(futureValue(v, ratePct, y), inflationPct, y) });
  return out;
}
