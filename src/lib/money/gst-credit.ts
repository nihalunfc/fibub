// Canada Groceries and Essentials Benefit (the GST/HST credit, renamed in 2026) and the Ontario Sales Tax Credit part of the
// Ontario Trillium Benefit (#T1178). Plain TypeScript, no DOM.
// Benefit year July 2026 to June 2027, based on 2025 adjusted family net income (AFNI).
// Sources: canada.ca "Payment amounts" and "Payments chart" for the Canada Groceries and Essentials Benefit; canada.ca "Province of
// Ontario" (Ontario Trillium Benefit 2026-27). Checked 2026-12-05.
export const GST = { year: 'July 2026 to June 2027', adult: 445, child: 234, singleExtra: 234, phaseInFrom: 11564, phaseInRate: 0.02, reduceFrom: 46432, reduceRate: 0.05 };
export const OSTC = { perPerson: 378, rate: 0.04, singleFrom: 29047, familyFrom: 36309 };
export interface In { afni: number; married: boolean; children: number; ontario?: boolean }
export interface Out { max: number; annual: number; quarterly: number; months: string[]; ostcMax: number; ostc: number; ostcMonthly: number; people: number; reduction: number }

const wh = (x: number) => Math.max(0, Math.floor(x));
export function gstCredit(a: In): Out {
  const k = wh(a.children), afni = Math.max(0, a.afni);
  let max: number, base: number;
  // married, or a single parent (the first child counts as the second adult amount), then 234 for every child
  if (a.married || k > 0) { max = GST.adult * 2 + GST.child * k; base = max; }
  else {
    // single, no children: 445, plus 234 phased in at 2% of income over 11,564
    const extra = Math.min(GST.singleExtra, Math.max(0, afni - GST.phaseInFrom) * GST.phaseInRate);
    max = GST.adult + GST.singleExtra; base = GST.adult + extra;
  }
  const reduction = Math.max(0, afni - GST.reduceFrom) * GST.reduceRate;
  const annual = Math.max(0, base - reduction);
  const people = (a.married ? 2 : 1) + k;
  const ostcMax = a.ontario ? OSTC.perPerson * people : 0;
  const from = !a.married && k === 0 ? OSTC.singleFrom : OSTC.familyFrom;
  const ostc = a.ontario ? Math.max(0, ostcMax - Math.max(0, afni - from) * OSTC.rate) : 0;
  return { max, annual, quarterly: annual / 4, months: ['July 2026', 'October 2026', 'January 2027', 'April 2027'], ostcMax, ostc, ostcMonthly: ostc / 12, people, reduction: Math.min(reduction, base) };
}
