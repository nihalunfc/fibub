// #T2004 Credit utilization calculator: pure maths, no DOM. Standard arithmetic; 30% and 10% are common rules of thumb, not official score cut-offs.
export const fm = (n: number): string => (Number.isFinite(n) ? n : 0).toLocaleString('en-CA', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const r2 = (x: number) => Math.round((x + Number.EPSILON) * 100) / 100;

export type Card = { name: string; balance: number; limit: number };
export type CardRow = { name: string; balance: number; limit: number; pct: number; payTo: number; level: 'ok' | 'mid' | 'high' };
export type Result =
  | { ok: true; rows: CardRow[]; totalBalance: number; totalLimit: number; overall: number; target: number; payOverall: number; payEach: number; highest: CardRow }
  | { ok: false; msg: string };

export const band = (pct: number, target: number): 'ok' | 'mid' | 'high' => (pct <= target ? 'ok' : pct <= 50 ? 'mid' : 'high');

/** Utilization = balance / limit. `payOverall` is the pay-down that brings the combined figure to `target`; `payEach` brings every card to `target`. */
export function utilization(cards: Card[], target: number): Result {
  if (!cards.length) return { ok: false, msg: 'Add at least one card.' };
  if (!(target > 0 && target <= 100)) return { ok: false, msg: 'Pick a target between 0 and 100 percent.' };
  if (cards.some((c) => !(c.limit > 0))) return { ok: false, msg: 'Give every card a credit limit above 0.' };
  if (cards.some((c) => !(c.balance >= 0))) return { ok: false, msg: 'Balances cannot be negative.' };
  if (cards.some((c) => c.balance > 1e9 || c.limit > 1e9)) return { ok: false, msg: 'That amount looks too big. Check it.' };
  const t = target / 100;
  const rows: CardRow[] = cards.map((c, i) => {
    const pct = (c.balance / c.limit) * 100;
    return { name: c.name || `Card ${i + 1}`, balance: c.balance, limit: c.limit, pct, payTo: r2(Math.max(0, c.balance - t * c.limit)), level: band(pct, target) };
  });
  const totalBalance = r2(cards.reduce((a, c) => a + c.balance, 0)), totalLimit = r2(cards.reduce((a, c) => a + c.limit, 0));
  return {
    ok: true, rows, totalBalance, totalLimit, overall: (totalBalance / totalLimit) * 100, target,
    payOverall: r2(Math.max(0, totalBalance - t * totalLimit)),
    payEach: r2(rows.reduce((a, r) => a + r.payTo, 0)),
    highest: rows.reduce((a, b) => (b.pct > a.pct ? b : a)),
  };
}
