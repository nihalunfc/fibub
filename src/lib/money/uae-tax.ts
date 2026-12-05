// UAE VAT (5%) and corporate tax (9% above AED 375,000). Pure maths, no DOM.
// Sources (see the tool guide): Federal Tax Authority tax.gov.ae; Ministry of Finance mof.gov.ae (checked 2026-12-05).
export const VAT_RATE = 0.05;
export const CT_RATE = 0.09;
export const CT_THRESHOLD = 375000;
export const SBR_REVENUE = 3000000; // Small Business Relief: revenue up to AED 3m, tax periods ending on or before 31 Dec 2029
const pos = (x: number) => (Number.isFinite(x) && x > 0 ? x : 0);
const r2 = (x: number) => Math.round(x * 100) / 100;
/** Add VAT to a price without VAT. */
export const vatAdd = (net: number, rate = VAT_RATE) => { const n = pos(net); return { net: r2(n), vat: r2(n * rate), gross: r2(n * (1 + rate)) }; };
/** Take VAT out of a price that already includes it. */
export const vatRemove = (gross: number, rate = VAT_RATE) => { const g = pos(gross); const net = g / (1 + rate); return { net: r2(net), vat: r2(g - net), gross: r2(g) }; };
export function corporateTax(taxable: number, revenue: number | null, relief: boolean) {
  const t = pos(taxable);
  const eligible = revenue !== null && revenue >= 0 && revenue <= SBR_REVENUE;
  const taxed = Math.max(0, t - CT_THRESHOLD);
  const full = r2(taxed * CT_RATE);
  const tax = relief && eligible ? 0 : full;
  return { taxable: r2(t), taxed: r2(taxed), full, tax, eligible, reliefUsed: relief && eligible, effective: t > 0 ? tax / t : 0, afterTax: r2(t - tax) };
}
