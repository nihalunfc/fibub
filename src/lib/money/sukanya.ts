// Sukanya Samriddhi Account maths (#T1173). Plain TypeScript, no DOM.
// Rules (Sukanya Samriddhi Account Rules, 2016, as notified by the Department of Economic Affairs / India Post):
// deposits Rs 250 to Rs 1,50,000 a financial year for the first 15 years; account matures 21 years after opening;
// interest is worked monthly on the lowest balance between the 5th and the month end and added once a year on 31 March.
export const SSY_MIN = 250, SSY_MAX = 150000, SSY_PAY_YEARS = 15, SSY_YEARS = 21;
export type Timing = 'start' | 'monthly' | 'end';
export interface Row { year: number; paid: number; interest: number; balance: number; deposits: number }
export interface In { deposit: number; rate: number; timing: Timing; years?: number; opening?: number }

export function ssy(a: In): Row[] {
  const r = a.rate / 100 / 12;
  const years = a.years ?? SSY_YEARS;
  let bal = Math.max(0, a.opening || 0), put = bal;
  const rows: Row[] = [];
  for (let y = 1; y <= years; y++) {
    const pay = y <= SSY_PAY_YEARS ? a.deposit : 0;
    let run = bal, earned = 0;
    for (let m = 1; m <= 12; m++) {
      if (a.timing === 'start' && m === 1) run += pay;
      if (a.timing === 'monthly') run += pay / 12;
      earned += run * r;
    }
    if (a.timing === 'end') run += pay;
    bal = run + earned; put += pay;
    rows.push({ year: y, paid: pay, interest: earned, balance: bal, deposits: put });
  }
  return rows;
}
/** Financial year label for the nth year of an account opened in the FY starting April of `fy`. */
export const fyLabel = (fy: number, n: number) => `${fy + n - 1}-${String((fy + n) % 100).padStart(2, '0')}`;
