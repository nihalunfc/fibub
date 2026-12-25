// Pure maths for the lease break calculator (#T2371). No DOM.
export type Lease = { rent: number; left: number; notice: number; fee: number; empty: number; reletFee: number; subRent: number; subGap: number; subFee: number };
export type Option = { id: 'stay' | 'fee' | 'relet' | 'sublet'; name: string; cost: number; how: string };
const r2 = (v: number) => v.toFixed(2);
/** Cost from today to the end of the lease for each way out, cheapest first. Months can be fractions. */
export function leaseBreak(i: Lease): { options: Option[]; best: Option; stay: number; saving: number; breakEvenMonths: number | null } | string {
  if (!(i.rent > 0)) return 'Type your monthly rent, more than 0.';
  if (!(i.left > 0) || i.left > 120) return 'Type how many months are left on the lease (up to 120).';
  for (const [k, n] of [['notice', 'Notice'], ['fee', 'The leaving fee'], ['empty', 'Months empty'], ['reletFee', 'The re-letting fee'], ['subRent', 'Subtenant rent'], ['subGap', 'Months before the subtenant moves in'], ['subFee', 'Sublet costs']] as const) if (!(i[k] >= 0)) return `${n} must be a number, 0 or more.`;
  const stay = i.rent * i.left, nt = Math.min(i.notice, i.left), em = Math.min(i.empty, i.left), sub = Math.max(0, i.left - i.subGap);
  const options: Option[] = [
    { id: 'stay', name: 'Keep paying to the end', cost: stay, how: `${i.left} × ${r2(i.rent)}` },
    { id: 'fee', name: 'Pay the leaving fee', cost: i.rent * nt + i.fee, how: `${nt} months of notice × ${r2(i.rent)} + ${r2(i.fee)}` },
    { id: 'relet', name: 'Leave and let the landlord re-let', cost: i.rent * em + i.reletFee, how: `${em} empty months × ${r2(i.rent)} + ${r2(i.reletFee)}` },
  ];
  if (i.subRent > 0) options.push({ id: 'sublet', name: 'Sublet or assign', cost: Math.max(0, stay - i.subRent * sub) + i.subFee, how: `${r2(stay)} − ${sub} × ${r2(i.subRent)} + ${r2(i.subFee)}` });
  options.sort((a, b) => a.cost - b.cost);
  const fee = options.find((o) => o.id === 'fee')!.cost;
  const be = (fee - i.reletFee) / i.rent;
  return { options, best: options[0], stay, saving: stay - options[0].cost, breakEvenMonths: be >= 0 ? Math.min(be, i.left) : null };
}
