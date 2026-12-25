// #T2018 529 college savings (US): monthly saving needed for a target cost. Plain maths, no DOM.
// The 529 rules shown on the page (earnings tax-free for qualified expenses, 10% federal penalty on earnings otherwise, K-12 tuition up to $20,000 a year,
// $10,000 student loan repayment, Roth IRA rollover up to $35,000 after 15 years) come from investor.gov, checked 2026-12-08; check the official source.
const pos = (x: number) => (x > 0 && isFinite(x) ? x : 0);
export interface CollegeIn {
  childAge: number; startAge: number; yearsIn: number; costToday: number; inflation: number; ret: number; balance: number; covers: number; // covers = % of cost to pay from the 529
  monthly: number; stateRate: number;
}
export const monthlyRate = (annualPct: number) => Math.pow(1 + annualPct / 100, 1 / 12) - 1;
/** Cost of year j (0 = first year of college) when enrolment is `wait` years away. */
export const costOf = (a: CollegeIn, j: number) => pos(a.costToday) * Math.pow(1 + a.inflation / 100, Math.max(0, a.startAge - a.childAge) + j);
export function plan(a: CollegeIn) {
  const wait = Math.max(0, Math.round(a.startAge - a.childAge)), n = wait * 12, g = 1 + a.ret / 100, m = monthlyRate(a.ret), share = pos(a.covers) / 100;
  const costs = Array.from({ length: Math.max(0, Math.round(a.yearsIn)) }, (_, j) => costOf(a, j) * share);
  // Withdrawals at the start of each college year; the rest keeps growing.
  const need = costs.reduce((s, c, j) => s + c / Math.pow(g, j), 0), total = costs.reduce((s, c) => s + c, 0);
  const fvBal = pos(a.balance) * Math.pow(g, wait), ann = n === 0 ? 0 : (m === 0 ? n : (Math.pow(1 + m, n) - 1) / m);
  const gap = Math.max(0, need - fvBal), monthlyNeeded = n === 0 ? gap : gap / ann;
  const atMonthly = fvBal + pos(a.monthly) * ann;
  return { wait, costs, total, need, fvBal, monthlyNeeded, atMonthly, covered: need > 0 ? Math.min(100, (atMonthly / need) * 100) : 100, putIn: pos(a.monthly) * n, stateSaving: pos(a.monthly) * 12 * (pos(a.stateRate) / 100), alreadyEnough: gap === 0 };
}
