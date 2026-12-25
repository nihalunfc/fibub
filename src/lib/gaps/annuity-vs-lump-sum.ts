// Annuity (pension) offer against a lump sum. Payments are monthly, paid at the end of each month.
// The yearly increase steps up once every 12 payments. Rates are yearly percentages (effective annual).
export type In = { payment: number; increase: number; years: number; lump: number; ret: number; discount: number; startAge?: number };

const monthly = (annualPct: number) => Math.pow(1 + annualPct / 100, 1 / 12) - 1;
export const payAt = (payment: number, increasePct: number, m: number) => payment * Math.pow(1 + increasePct / 100, Math.floor(m / 12));

/** Present value of the annuity for `years` years at a yearly discount rate. */
export function presentValue(payment: number, increasePct: number, years: number, discountPct: number): number {
  const i = monthly(discountPct), n = Math.round(years * 12);
  let pv = 0;
  for (let m = 0; m < n; m++) pv += payAt(payment, increasePct, m) / Math.pow(1 + i, m + 1);
  return pv;
}
/** Total of all payments, not discounted. */
export function totalPayments(payment: number, increasePct: number, years: number): number {
  let t = 0; const n = Math.round(years * 12);
  for (let m = 0; m < n; m++) t += payAt(payment, increasePct, m);
  return t;
}

export type Sim = { balances: number[]; lastsMonths: number; forever: boolean; balanceAtYears: number };
/** Invest the lump sum at `retPct`, withdraw the same payments, month by month, for up to maxYears. balances[y] is the balance after y years (0 once it has run out). */
export function simulate(lump: number, payment: number, increasePct: number, retPct: number, years: number, maxYears = 100): Sim {
  const i = monthly(retPct);
  let bal = lump, lasts = maxYears * 12, ran = false;
  const balances = [lump];
  let atYears = NaN;
  if (years === 0) atYears = lump;
  for (let m = 0; m < maxYears * 12; m++) {
    const p = payAt(payment, increasePct, m);
    const grown = bal * (1 + i);
    if (!ran && grown < p) { lasts = m + (p > 0 ? Math.max(0, grown) / p : 0); ran = true; bal = 0; }
    else if (!ran) bal = grown - p;
    if ((m + 1) % 12 === 0) balances.push(ran ? 0 : bal);
    if (m + 1 === Math.round(years * 12)) atYears = ran ? 0 : bal;
  }
  return { balances, lastsMonths: lasts, forever: !ran, balanceAtYears: Number.isNaN(atYears) ? (ran ? 0 : bal) : atYears };
}

/** The yearly return that makes the lump sum last exactly `years` years while paying the same amounts. Null when none between -20% and 100%. */
export function breakEvenReturn(lump: number, payment: number, increasePct: number, years: number): number | null {
  const need = (r: number) => presentValue(payment, increasePct, years, r) - lump; // falls as r rises
  let lo = -20, hi = 100;
  if (need(lo) < 0 || need(hi) > 0) return null;
  for (let k = 0; k < 80; k++) { const mid = (lo + hi) / 2; if (need(mid) > 0) lo = mid; else hi = mid; }
  return (lo + hi) / 2;
}

export type Out = {
  ok: boolean; why?: string; pv: number; diff: number; better: 'annuity' | 'lump' | 'equal';
  total: number; sim: Sim; lastsYears: number; breakEvenAge: number | null; breakEvenRate: number | null;
};
export function compare(x: In): Out {
  const bad = (why: string): Out => ({ ok: false, why, pv: NaN, diff: NaN, better: 'equal', total: NaN, sim: { balances: [], lastsMonths: NaN, forever: false, balanceAtYears: NaN }, lastsYears: NaN, breakEvenAge: null, breakEvenRate: null });
  if (!(x.payment > 0)) return bad('Enter the monthly payment (more than 0).');
  if (!(x.lump > 0)) return bad('Enter the lump sum (more than 0).');
  if (!(x.years > 0 && x.years <= 60)) return bad('Years expected should be between 1 and 60.');
  if (![x.increase, x.ret, x.discount].every((v) => Number.isFinite(v) && v > -50 && v < 100)) return bad('Check the rates: they should be percentages like 2 or 5.');
  const pv = presentValue(x.payment, x.increase, x.years, x.discount);
  const sim = simulate(x.lump, x.payment, x.increase, x.ret, x.years);
  const diff = x.lump - pv;
  const lastsYears = sim.lastsMonths / 12;
  return {
    ok: true, pv, diff, better: Math.abs(diff) < 0.005 * pv ? 'equal' : diff > 0 ? 'lump' : 'annuity',
    total: totalPayments(x.payment, x.increase, x.years), sim, lastsYears,
    breakEvenAge: x.startAge && x.startAge > 0 ? x.startAge + lastsYears : null,
    breakEvenRate: breakEvenReturn(x.lump, x.payment, x.increase, x.years),
  };
}
