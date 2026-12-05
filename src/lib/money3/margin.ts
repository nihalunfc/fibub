// Margin, markup, cost, price and profit: any two known (and not margin with markup) give the rest. No DOM.
export type Key = 'cost' | 'price' | 'profit' | 'margin' | 'markup';
export interface Sol { cost: number; price: number; profit: number; margin: number; markup: number }
/** a and b are the two known keys with their values. Price is the price before tax. Returns null (and a reason) when it cannot be solved. */
export function solve(a: [Key, number], b: [Key, number]): { sol?: Sol; why?: string } {
  const v: Partial<Record<Key, number>> = { [a[0]]: a[1], [b[0]]: b[1] };
  if (a[0] === b[0]) return { why: 'Fill two different boxes.' };
  let { cost: c, price: p, profit: pr, margin: m, markup: k } = v;
  if (m !== undefined && m >= 100) return { why: 'A margin has to be below 100%: profit is a share of the price, so it can never be all of it.' };
  if (m !== undefined && k !== undefined) return { why: 'Margin and markup are both percentages, so they need one money amount too. Fill cost, price or profit.' };
  if (c !== undefined && p !== undefined) pr = p - c;
  else if (c !== undefined && pr !== undefined) p = c + pr;
  else if (p !== undefined && pr !== undefined) c = p - pr;
  else if (c !== undefined && m !== undefined) p = c / (1 - m / 100);
  else if (c !== undefined && k !== undefined) { if (k <= -100) return { why: 'A markup below -100% would make the price negative.' }; p = c * (1 + k / 100); }
  else if (p !== undefined && m !== undefined) c = p * (1 - m / 100);
  else if (p !== undefined && k !== undefined) { if (k <= -100) return { why: 'A markup below -100% would make the price negative.' }; c = p / (1 + k / 100); }
  else if (pr !== undefined && m !== undefined) { if (m === 0) return { why: 'A margin of 0% means no profit, so the price cannot be worked out from a profit amount.' }; p = pr / (m / 100); }
  else if (pr !== undefined && k !== undefined) { if (k === 0) return { why: 'A markup of 0% means no profit, so the cost cannot be worked out from a profit amount.' }; c = pr / (k / 100); }
  if (c === undefined) c = p! - (pr ?? 0);
  if (p === undefined) p = c + (pr ?? 0);
  pr = p - c;
  if (c < 0 || p < 0) return { why: 'That combination gives a negative cost or price. Check the numbers.' };
  return { sol: { cost: c, price: p, profit: pr, margin: p === 0 ? 0 : (pr / p) * 100, markup: c === 0 ? 0 : (pr / c) * 100 } };
}
export const markupToMargin = (k: number) => (k / (100 + k)) * 100;
export const marginToMarkup = (m: number) => (m / (100 - m)) * 100;
