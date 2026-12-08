// Pure maths for the US income tax tool (#T2020): 2026 federal income tax on ordinary income. No DOM.
// Brackets, standard deduction and child tax credit are reused from us-paycheck.ts (IRS Rev. Proc. 2025-32, re-opened and matched 2026-12-08).
// Aged or blind extra standard deduction: 1,650 each, or 2,050 each if single or head of household (Rev. Proc. 2025-32).
import { BRACKETS, STD, CTC, CTC_PHASE, bracketTax, marginal } from './us-paycheck.ts';
import type { Status } from './us-paycheck.ts';
export type { Status };
export { BRACKETS, STD };

export const EXTRA_STD = 1650, EXTRA_STD_UNMARRIED = 2050;
export interface Input {
  status: Status; wages: number; otherIncome: number; adjustments: number; itemized: number; extraStd: number; children: number; withheld: number;
}
export interface Slice { from: number; to: number; rate: number; amount: number; tax: number }
export interface Result {
  ok: boolean; message: string; income: number; agi: number; deduction: number; usedItemized: boolean; taxable: number;
  taxBefore: number; credit: number; tax: number; effective: number; marginal: number; effectiveOnIncome: number;
  withheld: number; balance: number; slices: Slice[]; nextBracketAt: number | null;
}
const pos = (n: number) => (Number.isFinite(n) && n > 0 ? n : 0);
const r2 = (n: number) => Math.round(n * 100) / 100;

export function stdDeduction(status: Status, extraCount: number) {
  const per = status === 'single' || status === 'hoh' ? EXTRA_STD_UNMARRIED : EXTRA_STD;
  return STD[status] + per * Math.max(0, Math.floor(pos(extraCount)));
}

export function usIncomeTax(inp: Input): Result {
  const none = (message: string): Result => ({ ok: false, message, income: 0, agi: 0, deduction: 0, usedItemized: false, taxable: 0, taxBefore: 0, credit: 0, tax: 0, effective: 0, marginal: 0, effectiveOnIncome: 0, withheld: 0, balance: 0, slices: [], nextBracketAt: null });
  if (![inp.wages, inp.otherIncome, inp.adjustments, inp.itemized, inp.withheld, inp.children, inp.extraStd].every((v) => Number.isFinite(v) && v >= 0)) return none('Amounts cannot be negative or blank: use 0 for none.');
  if (inp.wages + inp.otherIncome > 1e9) return none('That income is too large for this tool.');
  if (!BRACKETS[inp.status]) return none('Choose a filing status.');
  const income = inp.wages + inp.otherIncome;
  const agi = pos(income - inp.adjustments);
  const std = stdDeduction(inp.status, inp.extraStd);
  const usedItemized = inp.itemized > std;
  const deduction = usedItemized ? inp.itemized : std;
  const taxable = pos(agi - deduction);
  const br = BRACKETS[inp.status];
  const taxBefore = bracketTax(taxable, br);
  const kids = Math.floor(inp.children);
  const credit = Math.min(taxBefore, pos(kids * CTC - 50 * Math.ceil(pos(agi - CTC_PHASE[inp.status]) / 1000)));
  const tax = pos(taxBefore - credit);
  const slices: Slice[] = [];
  let lo = 0;
  for (const [hi, rate] of br) { if (taxable > lo) { const amt = Math.min(taxable, hi) - lo; slices.push({ from: lo, to: hi, rate, amount: r2(amt), tax: r2(amt * rate) }); } lo = hi; }
  const nb = br.find(([hi]) => taxable < hi);
  return {
    ok: true, message: '', income: r2(income), agi: r2(agi), deduction: r2(deduction), usedItemized, taxable: r2(taxable), taxBefore: r2(taxBefore), credit: r2(credit), tax: r2(tax),
    effective: taxable > 0 ? tax / taxable : 0, effectiveOnIncome: income > 0 ? tax / income : 0, marginal: marginal(taxable, br),
    withheld: r2(inp.withheld), balance: r2(inp.withheld - tax), slices, nextBracketAt: nb && Number.isFinite(nb[0]) ? nb[0] : null,
  };
}
