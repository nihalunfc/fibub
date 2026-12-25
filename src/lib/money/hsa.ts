// Health savings account (HSA): 2026 limits, tax saved through payroll and growth.
// Limits (IRS Rev. Proc. 2025-19, checked 2026-12-05): self-only 4,400, family 8,750, plus 1,000 catch-up from age 55.
// Tax saved uses the federal brackets and FICA from us-paycheck.ts (IRS Rev. Proc. 2025-32; SSA wage base 184,500).
import { BRACKETS, STD, SS_BASE, bracketTax, type Status } from './us-paycheck.ts';
export const HSA = { self: 4400, family: 8750, catch: 1000 };
const pos = (x: number) => (x > 0 && isFinite(x) ? x : 0);
const r2 = (x: number) => Math.round(x * 100) / 100;
export const hsaLimit = (family: boolean, age: number) => (family ? HSA.family : HSA.self) + (age >= 55 ? HSA.catch : 0);
export interface HInput { family: boolean; age: number; pay: number; status: Status; contrib: number; viaPayroll: boolean; statePct: number; medical: number; ret: number; years: number; employer: number; invest: boolean }
export function hsa(i: HInput) {
  const lim = hsaLimit(i.family, i.age);
  const employer = pos(i.employer);
  const room = pos(lim - employer);
  const c = Math.min(pos(i.contrib), room);
  const pay = pos(i.pay);
  const fedTax = (x: number) => bracketTax(pos(x - STD[i.status]), BRACKETS[i.status]);
  const fed = fedTax(pay) - fedTax(pay - c);
  const ficaBase = (x: number) => 0.062 * Math.min(x, SS_BASE) + 0.0145 * x;
  const fica = i.viaPayroll ? ficaBase(pay) - ficaBase(pay - c) : 0; // saved only when it comes straight from pay
  const state = (pos(i.statePct) / 100) * c;
  const saved = fed + fica + state;
  // Tax rate on the next 1,000 of pay: what a bill paid from taxed income really costs.
  const step = Math.min(1000, pay);
  const t = step > 0 ? (fedTax(pay) - fedTax(pay - step) + (i.viaPayroll ? ficaBase(pay) - ficaBase(pay - step) : 0)) / step + pos(i.statePct) / 100 : 0;
  const med = pos(i.medical);
  const billTaxed = med / (1 - Math.min(t, 0.9));
  const m = Math.pow(1 + pos(i.ret) / 100, 1 / 12) - 1;
  const yrs = Math.max(0, Math.floor(pos(i.years)));
  const spend = i.invest ? 0 : Math.min(med, c + employer);
  let bal = 0, tx = 0;
  const after = pos(c - saved);
  for (let y = 0; y < yrs; y++) for (let k = 0; k < 12; k++) { bal = bal * (1 + m) + (c + employer - spend) / 12; tx = tx * (1 + m) + after / 12; }
  const contribs = (c + employer - spend) * yrs;
  return { lim, room, c, capped: pos(i.contrib) > room, fed: r2(fed), fica: r2(fica), state: r2(state), saved: r2(saved), cost: r2(c - saved), bal: r2(bal), contribs: r2(contribs), growth: r2(bal - contribs), plain: r2(tx), billTaxed: r2(billTaxed), billSaves: r2(billTaxed - med), rate: t, employer: r2(employer) };
}
