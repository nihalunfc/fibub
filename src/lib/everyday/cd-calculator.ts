// US certificate of deposit maths: pure TypeScript, no DOM.
export const COMP: Record<string, number> = { daily: 365, monthly: 12, quarterly: 4, annual: 1 };
export const apyFromApr = (aprPct: number, comp: keyof typeof COMP | string) => (Math.pow(1 + aprPct / 100 / COMP[comp as string], COMP[comp as string]) - 1) * 100;
export interface CdIn { deposit: number; ratePct: number; rateType: 'apy' | 'apr'; comp: string; months: number; penaltyMonths: number; withdrawMonth: number }
const r2 = (v: number) => Math.round(v * 100) / 100;
export function cd(i: CdIn) {
  const apy = i.rateType === 'apy' ? i.ratePct : apyFromApr(i.ratePct, i.comp);
  const apr = i.rateType === 'apr' ? i.ratePct : (Math.pow(1 + apy / 100, 1 / COMP[i.comp]) - 1) * COMP[i.comp] * 100;
  const bal = (m: number) => i.deposit * Math.pow(1 + apy / 100, m / 12);
  const maturity = bal(i.months);
  // Early withdrawal: the penalty is "N months of interest", worked out as N/12 of a year of interest at the APR on the deposit (banks differ: check the terms).
  const penalty = i.deposit * (apr / 100) * (i.penaltyMonths / 12);
  const w = Math.min(i.withdrawMonth, i.months);
  const earned = bal(w) - i.deposit;
  const net = bal(w) - penalty;
  // First month at which interest earned so far covers the penalty (so leaving costs no principal).
  let breakEven = NaN;
  for (let m = 0; m <= i.months; m++) if (bal(m) - i.deposit >= penalty) { breakEven = m; break; }
  return { apy, apr, maturity: r2(maturity), interest: r2(maturity - i.deposit), penalty: r2(penalty), earnedAtWithdraw: r2(earned), netAtWithdraw: r2(net), lostPrincipal: net < i.deposit ? r2(i.deposit - net) : 0, breakEven, withdrawMonth: w };
}
// Ladder: total split equally across 1, 2, 3 ... year CDs, each with its own APY.
export function ladder(total: number, apys: number[]) {
  const each = total / apys.length;
  const rungs = apys.map((a, i) => ({ years: i + 1, apy: a, maturity: r2(each * Math.pow(1 + a / 100, i + 1)) }));
  const firstYear = r2(rungs.reduce((s, x) => s + each * x.apy / 100, 0));
  return { each: r2(each), rungs, firstYear, blendedApy: total > 0 ? firstYear / total * 100 : 0 };
}
