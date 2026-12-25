// #T2016 RDSP calculator (Canada): CDSG grant, CDSB bond, projection and the 10-year repayment rule. Plain maths, no DOM.
// Figures (canada.ca "How much you could get in grants and bonds", Notice 577 for 2026 and the CDSB infocapsule, checked 2026-12-08;
// check the official source): grant 300% of the first $500 and 200% of the next $1,000 at family income of $117,045 or less, otherwise
// 100% of the first $1,000; at most $3,500 a year (carry-forward up to $10,500), $70,000 for life; bond up to $1,000 a year (carry-forward up to
// $11,000), $20,000 for life, in full at $38,237 or less, nil at $58,523 or more; both stop after December 31 of the year the beneficiary turns 49.
export const R = { low: 38237, mid: 58523, high: 117045, grantYear: 3500, grantCarry: 10500, grantLife: 70000, bondYear: 1000, bondCarry: 11000, bondLife: 20000, lastAge: 49, contribLife: 200000, carryYears: 10 };
const pos = (x: number) => (x > 0 && isFinite(x) ? x : 0);
/** Bond for one year of entitlement at this family income: $1,000 down to nil between the two thresholds. */
export const bondFactor = (income: number) => (income <= R.low ? 1 : income >= R.mid ? 0 : (R.mid - income) / (R.mid - R.low));
/** Grant on a contribution for `years` years of entitlement (1 = this year only). */
export function grantOn(contribution: number, income: number, years = 1) {
  const c = pos(contribution), y = Math.max(1, years);
  const g = income <= R.high ? 3 * Math.min(c, 500 * y) + 2 * Math.min(Math.max(0, c - 500 * y), 1000 * y) : Math.min(c, 1000 * y);
  return Math.min(g, Math.min(R.grantYear * y, R.grantCarry));
}
export interface RdspIn {
  age: number; income: number; perYear: number; rate: number; balance: number;
  unusedGrantYears: number; unusedBondYears: number; stopAge?: number; endAge?: number; /** years of past entitlement, 0 to 10 */
}
export interface RdspRow { age: number; put: number; grant: number; bond: number; balance: number }
export function rdsp(a: RdspIn) {
  const end = a.endAge ?? 60, stop = Math.min(a.stopAge ?? end, end), g = 1 + a.rate / 100, f = bondFactor(a.income);
  let ug = Math.min(R.carryYears, Math.max(0, Math.floor(a.unusedGrantYears))), ub = Math.min(R.carryYears, Math.max(0, Math.floor(a.unusedBondYears)));
  let bal = pos(a.balance), life = 0, gl = 0, bl = 0, own = 0;
  const rows: RdspRow[] = [];
  for (let age = a.age; age < end; age++) {
    let put = age < stop ? pos(a.perYear) : 0;
    if (own + pos(a.balance) + put > R.contribLife) put = Math.max(0, R.contribLife - own - pos(a.balance));
    let grant = 0, bond = 0;
    if (age <= R.lastAge) {
      const n = 1 + ug;
      grant = Math.min(grantOn(put, a.income, n), R.grantLife - gl);
      const full = a.income <= R.high ? 1500 : 1000, used = Math.min(n, put / full);
      ug = Math.min(R.carryYears, Math.max(0, Math.floor(n - used + 1e-9)));
      const bn = 1 + ub;
      bond = Math.min(Math.min(R.bondYear * bn * f, R.bondCarry), R.bondLife - bl);
      if (f > 0) ub = 0; else ub = Math.min(R.carryYears, bn);
      gl += grant; bl += bond;
    }
    own += put; life += put;
    bal = (bal + put + grant + bond) * g;
    rows.push({ age, put, grant, bond, balance: bal });
  }
  const grants = rows.reduce((s, r) => s + r.grant, 0), bonds = rows.reduce((s, r) => s + r.bond, 0);
  return { rows, balance: bal, own, grants, bonds, growth: bal - pos(a.balance) - own - grants - bonds };
}
/** Grants and bonds paid in the 10 years before `age` (the assistance holdback amount), and what a withdrawal of w repays ($3 per $1, up to the holdback). */
export function holdback(rows: RdspRow[], age: number, withdrawal = 0) {
  const hb = rows.filter((r) => r.age >= age - 10 && r.age < age).reduce((s, r) => s + r.grant + r.bond, 0);
  return { holdback: hb, repay: Math.min(hb, 3 * pos(withdrawal)) };
}
