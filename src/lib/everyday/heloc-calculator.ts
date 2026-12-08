// HELOC limit and payment. Pure maths, no DOM. Rates and limits are the user's to change.
export interface HelocIn { value: number; mortgage: number; maxCombinedPct: number; maxHelocPct: number | null; draw: number; ratePct: number; repayYears: number }
export interface HelocOut {
  ok: boolean; why: string;
  equity: number; ltvPct: number; byCombined: number; byHeloc: number; limit: number; binding: 'combined' | 'heloc' | 'none';
  drawUsed: number; overLimit: boolean; interestOnly: number; repayment: number;
}
const empty = (why: string): HelocOut => ({ ok: false, why, equity: 0, ltvPct: 0, byCombined: 0, byHeloc: 0, limit: 0, binding: 'none', drawUsed: 0, overLimit: false, interestOnly: 0, repayment: 0 });
export function heloc(o: HelocIn): HelocOut {
  if (!(o.value > 0)) return empty('Type the home value.');
  if (!(o.mortgage >= 0)) return empty('Type what you still owe on the mortgage (0 if none).');
  if (!(o.maxCombinedPct > 0 && o.maxCombinedPct <= 100)) return empty('Type a combined limit between 1 and 100 percent.');
  if (o.maxHelocPct !== null && !(o.maxHelocPct > 0 && o.maxHelocPct <= 100)) return empty('Type a HELOC-only limit between 1 and 100 percent.');
  const byCombined = Math.max(0, (o.value * o.maxCombinedPct) / 100 - o.mortgage);
  const byHeloc = o.maxHelocPct === null ? Infinity : (o.value * o.maxHelocPct) / 100;
  const limit = Math.min(byCombined, byHeloc);
  const binding = byHeloc < byCombined ? 'heloc' : byCombined === 0 ? 'none' : 'combined';
  const d = isFinite(o.draw) && o.draw > 0 ? o.draw : limit;
  const r = (isFinite(o.ratePct) && o.ratePct > 0 ? o.ratePct : 0) / 1200;
  const n = Math.round((o.repayYears > 0 ? o.repayYears : 0) * 12);
  const repayment = n > 0 ? (r === 0 ? d / n : (d * r) / (1 - Math.pow(1 + r, -n))) : 0;
  return { ok: true, why: '', equity: o.value - o.mortgage, ltvPct: (o.mortgage / o.value) * 100, byCombined, byHeloc: isFinite(byHeloc) ? byHeloc : 0, limit, binding, drawUsed: d, overLimit: d > limit + 0.005, interestOnly: d * r, repayment };
}
