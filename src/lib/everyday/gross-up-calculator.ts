// #T2000 Gross-up calculator: pure maths, no DOM. Standard algebra, no outside rates (you type the rates).
export const fm = (n: number): string => (Number.isFinite(n) ? n : 0).toLocaleString('en-CA', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const r2 = (x: number) => Math.round((x + Number.EPSILON) * 100) / 100;

export type Input = { net: number; taxPct: number; otherPct: number; fixed: number; employerPct: number };
export type Result =
  | { ok: true; gross: number; tax: number; other: number; fixed: number; net: number; employerCost: number; extra: number; steps: string[] }
  | { ok: false; msg: string };

/** gross x (1 - tax% - other%) - fixed = net, so gross = (net + fixed) / (1 - tax% - other%). */
export function grossUp(i: Input): Result {
  if (!(i.net > 0)) return { ok: false, msg: 'Type the take-home amount you want (more than 0).' };
  if (i.net > 1e9) return { ok: false, msg: 'That amount looks too big. Check it.' };
  if (!(i.taxPct >= 0 && i.otherPct >= 0 && i.fixed >= 0 && i.employerPct >= 0)) return { ok: false, msg: 'Rates and amounts cannot be negative.' };
  const t = i.taxPct / 100, o = i.otherPct / 100;
  if (t + o >= 1) return { ok: false, msg: 'The tax and other deductions add up to 100% or more, so no gross amount can leave you anything. Lower them.' };
  const keep = 1 - t - o;
  const gross = r2((i.net + i.fixed) / keep);
  const tax = r2(gross * t), other = r2(gross * o);
  const net = r2(gross - tax - other - i.fixed);
  const employerCost = r2(gross * (1 + i.employerPct / 100));
  return {
    ok: true, gross, tax, other, fixed: i.fixed, net, employerCost, extra: r2(gross - i.net),
    steps: [
      `You keep ${(keep * 100).toFixed(2).replace(/\.?0+$/, '')}% of each unit of gross (100% minus ${i.taxPct}% tax${o ? ` minus ${i.otherPct}% other` : ''}).`,
      `Gross = (${fm(i.net)} wanted${i.fixed ? ` + ${fm(i.fixed)} fixed deductions` : ''}) / ${keep.toFixed(4).replace(/\.?0+$/, '')} = ${fm(gross)}.`,
      `Check: ${fm(gross)} - ${fm(tax)} tax${o ? ` - ${fm(other)} other` : ''}${i.fixed ? ` - ${fm(i.fixed)} fixed` : ''} = ${fm(net)}.`,
    ],
  };
}
