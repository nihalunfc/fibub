// RRIF minimum withdrawal maths (#T1172). Plain TypeScript, no DOM.
// Factors: CRA "Chart of prescribed factors" (all other RRIFs column), checked 2026-12-05.
// Under 71 the factor is 1 / (90 - age). Age is the planholder's (or the younger spouse's, if chosen) age on 1 January.
export const FACTORS: Record<number, number> = {
  71: 0.0528, 72: 0.0540, 73: 0.0553, 74: 0.0567, 75: 0.0582, 76: 0.0598, 77: 0.0617, 78: 0.0636, 79: 0.0658, 80: 0.0682,
  81: 0.0708, 82: 0.0738, 83: 0.0771, 84: 0.0808, 85: 0.0851, 86: 0.0899, 87: 0.0955, 88: 0.1021, 89: 0.1099, 90: 0.1192,
  91: 0.1306, 92: 0.1449, 93: 0.1634, 94: 0.1879,
};
export const factor = (age: number): number => {
  const a = Math.floor(age);
  if (!(a >= 0)) return 0;
  if (a >= 95) return 0.2;
  if (a >= 71) return FACTORS[a];
  return 1 / (90 - a);
};
export const minimum = (balance: number, age: number) => Math.max(0, balance) * factor(age);

/** Withholding on the part above the minimum (CRA, tax rates on withdrawals): 10% to $5,000, 20% to $15,000, 30% above;
 *  federal portion 5, 10, 15% in Quebec (Quebec tax is withheld on top). The rate for the whole excess is set by its size. */
export const withholdingRate = (excess: number, quebec = false) => {
  const r = excess <= 5000 ? 0.10 : excess <= 15000 ? 0.20 : 0.30;
  return quebec ? r / 2 : r;
};
export const withholding = (excess: number, quebec = false) => (excess > 0 ? excess * withholdingRate(excess, quebec) : 0);

export interface Row { age: number; year: number; start: number; factor: number; min: number; taken: number; excess: number; withheld: number; growth: number; end: number }
export interface In { balance: number; age: number; spouseAge?: number; useSpouse?: boolean; growth: number; extra: number; startYear: number; quebec?: boolean; toAge?: number }

/** One row per year from the starting age to `toAge` (default 95) or until the money runs out.
 *  Withdrawals are taken evenly through the year, so growth is worked on the balance less half the withdrawal. */
export function schedule(a: In): Row[] {
  const rows: Row[] = [];
  let bal = Math.max(0, a.balance);
  const gap = a.useSpouse && a.spouseAge != null && a.spouseAge < a.age ? a.age - a.spouseAge : 0;
  const to = Math.max(a.age, Math.floor(a.toAge ?? 95));
  for (let age = Math.floor(a.age), i = 0; age <= to && bal > 0.005 && i < 70; age++, i++) {
    const fa = age - gap;
    const f = factor(fa), min = bal * f;
    const wanted = min + Math.max(0, a.extra);
    const taken = Math.min(bal, wanted);
    const excess = Math.max(0, taken - min);
    const g = (bal - taken / 2) * (a.growth / 100);
    const end = Math.max(0, bal - taken + g);
    rows.push({ age, year: a.startYear + i, start: bal, factor: f, min, taken, excess, withheld: withholding(excess, a.quebec), growth: g, end });
    bal = end;
  }
  return rows;
}
