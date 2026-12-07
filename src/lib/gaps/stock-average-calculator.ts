// Average buy price from several buys, with fees, plus helpers for a target average and profit.
export type Buy = { qty: number; price: number; fee: number };

export function average(buys: Buy[]) {
  const qty = buys.reduce((s, b) => s + b.qty, 0);
  const cost = buys.reduce((s, b) => s + b.qty * b.price + b.fee, 0);
  const fees = buys.reduce((s, b) => s + b.fee, 0);
  return { qty, cost, fees, avg: qty > 0 ? cost / qty : NaN };
}

// How many more shares at 'price' (fee 'fee' for that buy) bring the average down (or up) to 'target'.
export function buyToReach(qty: number, cost: number, price: number, target: number, fee = 0): { ok: boolean; why?: string; shares: number; spend: number } {
  const no = (why: string) => ({ ok: false, why, shares: NaN, spend: NaN });
  if (!(qty > 0)) return no('Add at least one buy first.');
  const avg = cost / qty;
  if (!(price > 0) || !(target > 0)) return no('Enter a price and a target average above 0.');
  if (Math.abs(target - avg) < 1e-12) return { ok: true, shares: 0, spend: 0 };
  // (cost + x*price + fee) / (qty + x) = target  ->  x = (cost + fee - target*qty) / (target - price)
  if ((target < avg && price >= target) || (target > avg && price <= target)) return no(target < avg ? 'To lower your average, buy at a price below the target.' : 'To raise your average, buy at a price above the target.');
  const x = (cost + fee - target * qty) / (target - price);
  if (!(x > 0)) return no('The fee alone keeps the average above that target at this price.');
  return { ok: true, shares: x, spend: x * price + fee };
}

export function profitAt(qty: number, cost: number, current: number, sellFee = 0) {
  const value = qty * current - sellFee;
  const profit = value - cost;
  return { value, profit, pct: cost > 0 ? (profit / cost) * 100 : NaN, breakEven: qty > 0 ? (cost + sellFee) / qty : NaN };
}
