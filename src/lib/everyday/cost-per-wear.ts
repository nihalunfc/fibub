// Cost per wear (or per use): what an item really costs each time you use it, with resale value and care costs,
// and how two buys compare. Plain TypeScript, no DOM. Plain arithmetic, no outside rates.

export type Item = {
  name: string; price: number; perMonth: number; months: number; /** or leave perMonth/months and give total uses */ totalUses?: number;
  resale: number; /** money you expect to get back when you sell it on */ care: number; /** cleaning, repairs, resoling: money spent over its whole life */
};
export type Out = { ok: boolean; message: string; uses: number; net: number; perUse: number; perMonthCost: number; careTotal: number; spend: number };

export function cpw(i: Item): Out {
  const bad = (message: string): Out => ({ ok: false, message, uses: 0, net: 0, perUse: 0, perMonthCost: 0, careTotal: 0, spend: 0 });
  if (![i.price, i.resale, i.care].every((v) => Number.isFinite(v) && v >= 0)) return bad('Type the price, resale value and care cost as numbers that are 0 or more.');
  const uses = i.totalUses && i.totalUses > 0 ? i.totalUses : Math.round(i.perMonth * i.months);
  if (!(uses >= 1)) return bad('Type how many times you will use it (at least once).');
  if (i.resale > i.price) return bad('The resale value is more than the price. Check the numbers.');
  const net = i.price + i.care - i.resale;
  return { ok: true, message: '', uses, net, perUse: net / uses, perMonthCost: i.months > 0 && !i.totalUses ? net / i.months : 0, careTotal: i.care, spend: i.price + i.care };
}

/** Cost per use after n uses (price minus resale, plus care, spread over n). */
export const costAt = (i: Pick<Item, 'price' | 'resale' | 'care'>, n: number) => (i.price + i.care - i.resale) / n;

/** Uses needed for `a` to cost the same per use as `b` does at its own planned uses. Null when it can never catch up. */
export function usesToMatch(a: Item, targetPerUse: number): number | null {
  if (!(targetPerUse > 0)) return null;
  const n = Math.ceil((a.price + a.care - a.resale) / targetPerUse - 1e-9);
  return n >= 1 ? n : 1;
}

/** Uses at which a target cost per use is reached, e.g. "under 2 a wear". */
export const usesForTarget = (i: Item, target: number) => usesToMatch(i, target);

export type Compare = { cheaper: 'a' | 'b' | 'tie'; diffPerUse: number; aMatchesB: number | null; bMatchesA: number | null };
export function compare(a: Item, b: Item): Compare | null {
  const x = cpw(a), y = cpw(b);
  if (!x.ok || !y.ok) return null;
  const d = x.perUse - y.perUse;
  return { cheaper: Math.abs(d) < 0.005 ? 'tie' : d < 0 ? 'a' : 'b', diffPerUse: Math.abs(d), aMatchesB: usesToMatch(a, y.perUse), bMatchesA: usesToMatch(b, x.perUse) };
}
