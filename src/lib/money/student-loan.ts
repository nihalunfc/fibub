// US federal student loan repayment estimates: standard, graduated, extended, IBR and RAP.
// Sources (checked 2026-12-05): studentaid.gov "Repayment Assistance Plan" (RAP: up to 10% of AGI, minimum 10 a month,
// 50 off per dependent, forgiveness after 30 years) and "Income-Based Repayment" (10% or 15% of discretionary income,
// 20 or 25 years); RAP bands (1% for each 10,000 of AGI above 10,000, capped at 10% over 100,000) and the 50 dollar principal
// match from the Congressional Research Service summary of Public Law 119-21; 2026 poverty guideline 15,960 plus 5,680 a person
// (HHS ASPE, 48 states and DC). Standard plan lengths by balance for new loans (10, 15, 20, 25 years) are from the law and are
// not confirmed on a studentaid.gov page. All plans are estimates.
export const POVERTY = { first: 15960, each: 5680 };
export const poverty = (household: number) => POVERTY.first + POVERTY.each * Math.max(0, Math.floor(household) - 1);
const pos = (x: number) => (x > 0 && isFinite(x) ? x : 0);
const r2 = (x: number) => Math.round(x * 100) / 100;
export const pmt = (bal: number, apr: number, months: number) => {
  const r = pos(apr) / 1200;
  return months <= 0 ? 0 : r === 0 ? bal / months : (bal * r) / (1 - Math.pow(1 + r, -months));
};
/** Years in the new standard plan by balance. */
export const standardYears = (bal: number) => (bal < 25000 ? 10 : bal < 50000 ? 15 : bal < 100000 ? 20 : 25);
/** RAP percent of AGI: 1% for each 10,000 of AGI above 10,000, to 10% over 100,000. AGI up to 10,000 pays the 10 dollar minimum. */
export const rapPercent = (agi: number) => (agi <= 10000 ? 0 : Math.min(10, Math.ceil(agi / 10000) - 1));
export const rapMonthly = (agi: number, dependents: number) => Math.max(10, (pos(agi) * rapPercent(agi)) / 100 / 12 - 50 * Math.max(0, Math.floor(dependents)));

export interface LInput { balance: number; apr: number; agi: number; household: number; dependents: number; oldIbr: boolean; raise: number; years?: number }
export interface Plan { id: string; name: string; first: number; last: number; total: number; months: number; forgiven: number; interest: number; note: string; ok: boolean }

/** Month by month: pay `pay(m)`, interest accrues; `waive` drops unpaid interest (RAP); `match` adds the RAP principal match. */
function run(bal0: number, apr: number, cap: number, pay: (m: number, bal: number) => number, rap = false) {
  let bal = bal0, paid = 0, m = 0, first = 0, last = 0, interest = 0;
  const r = pos(apr) / 1200;
  while (bal > 0.005 && m < cap) {
    const int = bal * r;
    let p = pay(m, bal);
    if (m === 0) first = p;
    if (rap) {
      p = Math.min(p, bal + int);
      const toInt = Math.min(p, int), principal = Math.max(0, p - int);
      // Principal match (CRS summary of P.L. 119-21): only when the payment cuts principal by less than 50, the
      // government tops the cut up to 50, never by more than the payment itself.
      const match = principal < 50 ? Math.min(50 - principal, p) : 0;
      bal = Math.max(0, bal - principal - match);
      interest += toInt; // unpaid interest is not charged
    } else {
      p = Math.min(p, bal + int);
      bal = bal + int - p; interest += int;
    }
    paid += p; last = p; m++;
  }
  return { paid, months: m, left: bal, first, last, interest };
}
export function loanPlans(i: LInput): Plan[] {
  const bal = pos(i.balance), apr = pos(i.apr), out: Plan[] = [];
  if (bal <= 0) return out;
  const mk = (id: string, name: string, res: ReturnType<typeof run>, note: string, forgiveAfter = 0): Plan => ({
    id, name, first: r2(res.first), last: r2(res.last), total: r2(res.paid), months: res.months, forgiven: r2(res.left), interest: r2(Math.max(0, res.paid - (bal - res.left))), note, ok: true,
  });
  const std = standardYears(bal) * 12, p10 = pmt(bal, apr, 120);
  out.push(mk('std10', 'Standard, 10 years (loans before 1 July 2026)', run(bal, apr, 120, () => p10), 'Fixed payment, paid off in 10 years.'));
  out.push(mk('std', `Standard for new loans (${standardYears(bal)} years at this balance)`, run(bal, apr, std, () => pmt(bal, apr, std)), 'The length depends on how much you owe: under 25,000 is 10 years, then 15, 20 and 25 years.'));
  // Graduated: payments rise every two years by the same factor, interest at least covered.
  const f = 1.2; let lo = 0, hi = bal;
  const sched = (p0: number) => (m: number) => p0 * Math.pow(f, Math.floor(m / 24));
  for (let k = 0; k < 60; k++) { const mid = (lo + hi) / 2; const t = run(bal, apr, 120, sched(mid)); (t.left > 0.01 ? (lo = mid) : (hi = mid)); }
  out.push(mk('grad', 'Graduated, 10 years', run(bal, apr, 120, sched(hi)), 'Starts low and rises every two years. This is a smooth estimate; the real schedule is set by your servicer.'));
  out.push(mk('ext', 'Extended, 25 years', run(bal, apr, 300, () => pmt(bal, apr, 300)), 'Needs more than 30,000 owed in FFEL or Direct loans taken before 1 July 2026. Lower payments, more interest.'));
  // Income driven
  const disc = pos(i.agi) - 1.5 * poverty(i.household);
  const pctIbr = i.oldIbr ? 0.15 : 0.10, ibrYears = i.oldIbr ? 25 : 20;
  const grow = (m: number) => Math.pow(1 + pos(i.raise) / 100, Math.floor(m / 12));
  const ibrPay = (m: number) => Math.min(p10, (pos(disc) * grow(m) * pctIbr) / 12);
  out.push(mk('ibr', `Income-Based Repayment (IBR, ${pctIbr * 100}% , ${ibrYears} years)`, run(bal, apr, ibrYears * 12, (m) => Math.max(0, ibrPay(m))), `${pctIbr * 100}% of income above 150% of the poverty guideline, never more than the 10-year standard payment. Anything left after ${ibrYears} years is forgiven (and may be taxed).`));
  const rapPay = (m: number) => rapMonthly(pos(i.agi) * grow(m), i.dependents);
  out.push(mk('rap', 'Repayment Assistance Plan (RAP, 30 years)', run(bal, apr, 360, rapPay, true), 'Up to 10% of total income, at least 10 a month, 50 off for each dependent. Unpaid interest is not added, and if your payment cuts the balance by less than 50 the government makes up the difference (never more than your payment). Left after 30 years is forgiven.'));
  return out;
}
