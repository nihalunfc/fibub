// #T1456 Wedding budget: pure maths. Each row gets a share (%) of the total; the visitor adds actual and paid amounts.
export interface BudgetRow { name: string; pct: number; actual: number; paid: number }
export interface RowResult { name: string; estimate: number; actual: number; paid: number; expected: number; owed: number; diff: number; status: 'none' | 'over' | 'under' | 'on' }
export interface BudgetResult { rows: RowResult[]; estimate: number; actual: number; paid: number; expected: number; owed: number; pctSum: number; perGuest: number; perGuestEstimate: number; left: number; overBudget: boolean; warnings: string[] }

export const DEFAULT_ROWS: { name: string; pct: number }[] = [
  { name: 'Venue', pct: 20 }, { name: 'Food and drink', pct: 25 }, { name: 'Outfits', pct: 10 }, { name: 'Photos and video', pct: 10 },
  { name: 'Decor and flowers', pct: 8 }, { name: 'Music', pct: 5 }, { name: 'Invitations', pct: 2 }, { name: 'Rings', pct: 5 },
  { name: 'Travel', pct: 3 }, { name: 'Honeymoon', pct: 7 }, { name: 'Other', pct: 5 },
];

export const defaultRows = (): BudgetRow[] => DEFAULT_ROWS.map((r) => ({ ...r, actual: 0, paid: 0 }));
const r2 = (x: number) => Math.round((x + Number.EPSILON) * 100) / 100;
const num = (x: unknown) => (typeof x === 'number' && Number.isFinite(x) && x > 0 ? x : 0);

/** Work out every row and the totals. `expected` is the actual cost if one is entered, else the estimate. */
export function compute(total: number, guests: number, rows: BudgetRow[]): BudgetResult {
  const T = num(total), G = Math.floor(num(guests));
  const out: RowResult[] = rows.map((r) => {
    const estimate = r2((T * num(r.pct)) / 100), actual = r2(num(r.actual)), paid = r2(num(r.paid));
    const expected = actual > 0 ? actual : estimate;
    const diff = r2(actual - estimate);
    const status = actual <= 0 ? 'none' : diff > 0.004 ? 'over' : diff < -0.004 ? 'under' : 'on';
    return { name: r.name, estimate, actual, paid, expected, owed: r2(Math.max(0, expected - paid)), diff, status };
  });
  const sum = (f: (r: RowResult) => number) => r2(out.reduce((a, r) => a + f(r), 0));
  const estimate = sum((r) => r.estimate), actual = sum((r) => r.actual), paid = sum((r) => r.paid), expected = sum((r) => r.expected), owed = sum((r) => r.owed);
  const pctSum = Math.round(rows.reduce((a, r) => a + num(r.pct), 0) * 100) / 100;
  const warnings: string[] = [];
  if (T > 0 && Math.abs(pctSum - 100) > 0.005) warnings.push(pctSum > 100 ? `The shares add up to ${pctSum}%, which is over 100%.` : `The shares add up to ${pctSum}%, so ${r2(100 - pctSum)}% of the budget is not given to anything.`);
  const overBudget = T > 0 && expected > T + 0.004;
  if (overBudget) warnings.push(`Expected cost is ${r2(expected - T)} over the total budget.`);
  for (const r of out) if (r.status === 'over') warnings.push(`${r.name} is ${r.diff} over its estimate.`);
  return { rows: out, estimate, actual, paid, expected, owed, pctSum, perGuest: G ? r2(expected / G) : 0, perGuestEstimate: G ? r2(estimate / G) : 0, left: r2(T - expected), overBudget, warnings };
}

/** Scale all shares so they add up to exactly 100 (keeps their proportions). */
export function normalise(rows: BudgetRow[]): BudgetRow[] {
  const s = rows.reduce((a, r) => a + num(r.pct), 0);
  if (s <= 0) return rows.map((r) => ({ ...r }));
  const out = rows.map((r) => ({ ...r, pct: Math.round((num(r.pct) / s) * 10000) / 100 }));
  const d = Math.round((100 - out.reduce((a, r) => a + r.pct, 0)) * 100) / 100;
  if (out.length) out[out.length - 1].pct = Math.round((out[out.length - 1].pct + d) * 100) / 100;
  return out;
}
