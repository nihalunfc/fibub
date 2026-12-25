// UK salary sacrifice: income tax, National Insurance and student loan saved, using the 2026/27 maths in uk-income-tax.ts.
// Pure maths, no DOM. Employer NI 15% above £5,000 and minimum wage rates: GOV.UK, checked 2026-12-05.
import { ukTax, type Input } from './uk-income-tax.ts';
export const EMPLOYER_NI = 0.15;
export const SECONDARY_THRESHOLD = 5000;
export const NMW: Record<string, [string, number]> = { '21': ['21 and over', 12.71], '18': ['18 to 20', 10.85], '16': ['under 18', 8.0], app: ['apprentice', 8.0] };
const pos = (x: number) => (Number.isFinite(x) && x > 0 ? x : 0);
const r2 = (x: number) => Math.round(x * 100) / 100;
export interface In { region: 'ruk' | 'scot'; salary: number; sacrifice: number; loans: string[]; hours: number; age: string; bik: number; employerShare: number }
export function salarySacrifice(i: In) {
  const salary = pos(i.salary), S = Math.min(pos(i.sacrifice), salary);
  const base: Input = { region: i.region, salary, other: 0, pension: 0, pensionType: 'none', loans: i.loans };
  const before = ukTax(base);
  const after = ukTax({ ...base, pension: S, pensionType: S > 0 ? 'sacrifice' : 'none' });
  const taxSaved = r2(before.tax - after.tax), niSaved = r2(before.ni - after.ni), loanSaved = r2(before.loans - after.loans);
  const bik = pos(i.bik);
  const takeHomeChange = r2(after.takeHome - before.takeHome - bik); // negative: pay you lose in the bank
  const employerNiSaved = r2(EMPLOYER_NI * Math.max(0, Math.min(S, salary - SECONDARY_THRESHOLD)));
  const hours = pos(i.hours) * 52;
  const rate = NMW[i.age] ?? NMW['21'];
  const hourly = hours > 0 ? (salary - S) / hours : 0;
  const belowMinimum = hours > 0 && hourly + 1e-9 < rate[1];
  const floor = hours > 0 ? Math.max(0, r2(salary - rate[1] * hours)) : null; // most you could sacrifice
  return {
    before, after, sacrifice: S, taxSaved, niSaved, loanSaved, bik,
    savedTotal: r2(taxSaved + niSaved + loanSaved),
    takeHomeChange, cost: r2(S + takeHomeChange), // real cost to you of the S of benefit
    effectiveRelief: S > 0 ? (S + takeHomeChange) / S : 0,
    employerNiSaved, employerPassOn: r2(employerNiSaved * Math.min(1, pos(i.employerShare) / 100)),
    hourly: r2(hourly), minWage: rate[1], minWageBand: rate[0], belowMinimum, maxSacrifice: floor,
  };
}
