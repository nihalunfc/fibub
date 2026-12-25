// Property tax from assessed value and a rate the visitor types. No rates are built in: they differ by council and year.
// Rate styles: mills (dollars per 1,000 of value), per cent, dollars per 100 of value.
export type RateKind = 'mills' | 'pct' | 'per100';
const pos = (x: number) => (x > 0 && isFinite(x) ? x : 0);
const r2 = (x: number) => Math.round(x * 100) / 100;
/** Tax rate as a fraction of value. */
export const rateFraction = (rate: number, kind: RateKind) => (kind === 'mills' ? pos(rate) / 1000 : kind === 'pct' ? pos(rate) / 100 : pos(rate) / 100);
export interface PInput { value: number; ratio: number; rate: number; kind: RateKind; exempt: number; fees: number; insurance: number; growth: number; years: number }
export function propertyTax(i: PInput) {
  const assessed = pos(i.value) * (pos(i.ratio) / 100);
  const taxable = pos(assessed - pos(i.exempt));
  const f = rateFraction(i.rate, i.kind);
  const bill = taxable * f + pos(i.fees);
  const escrow = (bill + pos(i.insurance)) / 12;
  const effective = pos(i.value) > 0 ? bill / pos(i.value) : 0;
  const rows: { year: number; value: number; bill: number }[] = [];
  let v = taxable;
  for (let y = 0; y <= Math.min(30, Math.max(0, Math.floor(pos(i.years)))); y++) { rows.push({ year: y, value: r2(v), bill: r2(v * f + pos(i.fees)) }); v *= 1 + pos(i.growth) / 100; }
  return { assessed: r2(assessed), taxable: r2(taxable), bill: r2(bill), monthly: r2(bill / 12), escrow: r2(escrow), effective, mills: r2(f * 1000), saved: r2(Math.min(pos(i.exempt), assessed) * f), rows };
}
