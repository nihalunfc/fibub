// UK student loan repayment: thresholds and rates for 2026/27 (GOV.UK, checked 2026-12-05), monthly simulation to write-off.
// Pure maths, no DOM. Thresholds are shared with the UK income tax calculator.
import { LOANS } from './uk-income-tax.ts';
export const WRITE_OFF: Record<string, number> = { plan1: 25, plan2: 30, plan4: 30, plan5: 40, pg: 30 };
// Interest rates from 1 September 2026 (GOV.UK announcement: RPI 4.1%; Plan 2 and postgraduate capped at 6%). Plan 2 depends on income, so its default is a middle guess the user can change.
export const DEFAULT_RATE: Record<string, number> = { plan1: 4.1, plan2: 4.1, plan4: 4.1, plan5: 4.1, pg: 6 };
export interface LoanIn { plan: string; balance: number; rate: number; yearsUsed: number }
export interface Opts { salary: number; growth: number; thresholdGrowth: number; loans: LoanIn[]; maxYears?: number }
export interface LoanOut { plan: string; name: string; paid: number; interest: number; years: number; clearedMonth: number | null; writtenOff: number; monthly: number }
const pos = (x: number) => (Number.isFinite(x) && x > 0 ? x : 0);
/** Repayment for one pay month: 9% (6% postgraduate) of the pay above the monthly threshold, never negative. */
export function monthlyDeduction(plan: string, salary: number): number {
  const L = LOANS[plan]; if (!L) return 0;
  return Math.floor(L.rate * pos(pos(salary) - L.from) / 12 * 100) / 100;
}
export function simulate(o: Opts) {
  const loans = o.loans.filter((l) => LOANS[l.plan] && pos(l.balance) > 0);
  const state = loans.map((l) => ({ l, bal: pos(l.balance), paid: 0, interest: 0, cleared: null as number | null, off: 0, end: Math.max(0, (WRITE_OFF[l.plan] - pos(l.yearsUsed)) * 12), done: false }));
  const horizon = Math.min(pos(o.maxYears ?? 40), 40) * 12;
  let m = 0, salary = pos(o.salary);
  const g = 1 + (Number.isFinite(o.growth) ? o.growth : 0) / 100, tg = 1 + (Number.isFinite(o.thresholdGrowth) ? o.thresholdGrowth : 0) / 100;
  for (m = 0; m < Math.max(...state.map((s) => s.end), 0) && m < horizon + 1; m++) {
    if (m > 0 && m % 12 === 0) salary *= g;
    const tf = Math.pow(tg, Math.floor(m / 12));
    for (const s of state) {
      if (s.done) continue;
      if (m >= s.end) { s.off = s.bal; s.bal = 0; s.done = true; continue; }
      const i = s.bal * (s.l.rate / 100) / 12; s.bal += i; s.interest += i;
      const L = LOANS[s.l.plan];
      const pay = Math.min(s.bal, L.rate * pos(salary - L.from * tf) / 12);
      s.bal -= pay; s.paid += pay;
      if (s.bal <= 0.005) { s.bal = 0; s.cleared = m + 1; s.done = true; }
    }
    if (state.every((s) => s.done)) { m++; break; }
  }
  const out: LoanOut[] = state.map((s) => {
    if (!s.done) { s.off = s.bal; }
    return { plan: s.l.plan, name: LOANS[s.l.plan].name, paid: Math.round(s.paid), interest: Math.round(s.interest), years: Math.round(((s.cleared ?? s.end) / 12) * 10) / 10, clearedMonth: s.cleared, writtenOff: Math.round(s.off), monthly: monthlyDeduction(s.l.plan, o.salary) };
  });
  return { loans: out, totalPaid: out.reduce((a, x) => a + x.paid, 0), totalWrittenOff: out.reduce((a, x) => a + x.writtenOff, 0), monthly: out.reduce((a, x) => a + x.monthly, 0) };
}
