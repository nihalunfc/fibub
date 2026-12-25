// GIC maths: pure TypeScript, no DOM. Used by the tool, its test and the blog chart.
export type GicMode = 'annual' | 'semi' | 'monthly' | 'daily' | 'simple' | 'payout';
export const PER_YEAR: Record<GicMode, number> = { annual: 1, semi: 2, monthly: 12, daily: 365, simple: 1, payout: 1 };
export const MODE_NAME: Record<GicMode, string> = {
  annual: 'Compounded yearly', semi: 'Compounded twice a year', monthly: 'Compounded monthly', daily: 'Compounded daily',
  simple: 'Simple interest paid at maturity', payout: 'Interest paid out every year',
};
export interface GicIn { principal: number; ratePct: number; years: number; mode: GicMode }
export interface GicOut {
  interest: number; maturity: number; effectivePct: number; perYearInterest: number;
  rows: { year: number; interest: number; balance: number }[];
}
const r2 = (v: number) => Math.round(v * 100) / 100;
export function gic({ principal, ratePct, years, mode }: GicIn): GicOut {
  const r = ratePct / 100;
  let maturity: number;
  if (mode === 'simple' || mode === 'payout') maturity = principal + principal * r * years;
  else { const n = PER_YEAR[mode]; maturity = principal * Math.pow(1 + r / n, n * years); }
  const interest = maturity - principal;
  const n = PER_YEAR[mode];
  const effectivePct = mode === 'simple' || mode === 'payout' ? ratePct : (Math.pow(1 + r / n, n) - 1) * 100;
  const rows: GicOut['rows'] = [];
  const whole = Math.ceil(years - 1e-9);
  for (let y = 1; y <= whole; y++) {
    const t = Math.min(y, years);
    const bal = mode === 'simple' ? principal * (1 + r * t) : mode === 'payout' ? principal : principal * Math.pow(1 + r / n, n * t);
    const paid = mode === 'payout' ? principal * r * (t - (y - 1)) : mode === 'simple' ? 0 : bal - (rows.length ? rows[rows.length - 1].balance : principal);
    rows.push({ year: y, interest: r2(paid), balance: r2(mode === 'simple' ? bal : bal) });
  }
  return { interest: r2(interest), maturity: r2(maturity), effectivePct, perYearInterest: years > 0 ? r2(interest / years) : 0, rows };
}
// Ladder: the total is split equally into rungs of 1, 2, 3 ... years. rates[i] is the rate for term i+1 years.
export function ladder(total: number, rates: number[], mode: GicMode) {
  const k = rates.length, each = total / k;
  const rungs = rates.map((ratePct, i) => ({ years: i + 1, ratePct, ...gic({ principal: each, ratePct, years: i + 1, mode }) }));
  const interest = r2(rungs.reduce((s, x) => s + x.interest, 0));
  // First year's interest if every rung is renewed at its own rate once matured: show interest earned per year on average over the longest term.
  const first = r2(rungs.reduce((s, x) => s + each * (Math.pow(1 + x.ratePct / 100 / PER_YEAR[mode], PER_YEAR[mode]) - 1), 0));
  return { each: r2(each), rungs, interest, firstYearInterest: first, blendedPct: total > 0 ? (first / total) * 100 : 0 };
}
