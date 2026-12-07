// US self-employment tax (Schedule SE) and quarterly estimated tax, 2026.
// SE tax 15.3% = 12.4% Social Security (up to the 184,500 wage base, SSA) + 2.9% Medicare, on 92.35% of net earnings;
// Additional Medicare 0.9% above 200,000 single / 250,000 joint / 125,000 separate (IRS). Brackets, standard deduction: IRS Rev. Proc. 2025-32,
// reused from us-paycheck.ts. Estimated tax due dates: IRS Form 1040-ES / Pub. 505. Checked 2026-12-05.
import { BRACKETS, STD, SS_BASE, bracketTax, marginal, type Status } from './us-paycheck.ts';
export const ADD_MED: Record<Status, number> = { single: 200000, hoh: 200000, mfj: 250000, mfs: 125000 };
export const DUE = ['15 April 2026', '15 June 2026', '15 September 2026', '15 January 2027'];
const pos = (x: number) => (x > 0 && isFinite(x) ? x : 0);
const r2 = (x: number) => Math.round(x * 100) / 100;
export interface SEInput { net: number; wages: number; status: Status; other: number; qbi: boolean; statePct: number; prior?: number }
export function seTax(i: SEInput) {
  const net = pos(i.net), wages = pos(i.wages);
  const earn = net * 0.9235;
  const applies = earn >= 400; // under 400 of net earnings there is no SE tax
  const ssBase = applies ? Math.min(earn, pos(SS_BASE - wages)) : 0;
  const ss = ssBase * 0.124, med = applies ? earn * 0.029 : 0;
  // Form 8959 Part II: 0.9% on SE earnings above the threshold less wages. Wages over it are taxed (and withheld) on the wage side, not here.
  const addMed = applies ? 0.009 * Math.min(earn, pos(earn + wages - ADD_MED[i.status])) : 0;
  const se = ss + med;
  const half = se / 2;
  const agi = pos(net - half + wages + pos(i.other));
  const beforeQbi = pos(agi - STD[i.status]);
  const qbi = i.qbi ? Math.min(0.2 * pos(net - half), 0.2 * beforeQbi) : 0;
  const taxable = pos(beforeQbi - qbi);
  const income = bracketTax(taxable, BRACKETS[i.status]);
  const state = (pos(i.statePct) / 100) * net;
  const total = income + se + addMed + state;
  const q = total / 4;
  return {
    earn: r2(earn), applies, ss: r2(ss), med: r2(med), addMed: r2(addMed), se: r2(se), half: r2(half), agi: r2(agi), qbi: r2(qbi), taxable: r2(taxable),
    income: r2(income), state: r2(state), total: r2(total), quarter: r2(q), keep: r2(net - total), share: net > 0 ? total / net : 0, rate: marginal(taxable, BRACKETS[i.status]),
    priorQuarter: i.prior && i.prior > 0 ? r2(pos(i.prior) / 4) : null,
  };
}
