// TDS on salary (#T1176): section 192 monthly deduction worked from the yearly tax of india-income-tax.ts. Plain TypeScript.
// The employer estimates the year's tax on salary for the regime you have chosen and spreads it over the months of the year
// (what is still to be deducted, divided by the months left).
import { indiaTax, type Input } from './india-income-tax.ts';

export interface Out {
  chosen: 'new' | 'old'; yearTax: number; otherTax: number; cheaper: 'new' | 'old'; saving: number;
  monthly: number; remaining: number; monthsLeft: number; takeHomeMonthly: number; taxable: number; deductions: { label: string; amount: number }[];
}
export function tds(inp: Input, regime: 'new' | 'old', monthsLeft = 12, alreadyDeducted = 0): Out {
  const t = indiaTax(inp);
  const mine = t[regime], other = t[regime === 'new' ? 'old' : 'new'];
  const months = Math.min(12, Math.max(1, Math.round(monthsLeft)));
  const remaining = Math.max(0, mine.total - Math.max(0, alreadyDeducted));
  const monthly = Math.round(remaining / months);
  return {
    chosen: regime, yearTax: mine.total, otherTax: other.total, cheaper: t.better, saving: t.saving, monthly, remaining, monthsLeft: months,
    takeHomeMonthly: Math.round((mine.gross - mine.total) / 12), taxable: mine.taxable, deductions: mine.deductions,
  };
}
