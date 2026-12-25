// Pure maths for the foreign transaction fee calculator (#T2379). No DOM.
export type In = { amount: number; rate: number; spread: number; cardFee: number; freeFee: number; dcc: number; atmFixed: number; atmPct: number; withdrawals: number; desk: number };
export type Way = { id: 'card' | 'free' | 'dcc' | 'atm' | 'desk'; name: string; cost: number; extra: number; pct: number };
/** `rate` is home money per 1 unit of foreign money at the mid-market rate. Every way pays for the same `amount`. */
export function foreignFees(i: In): { base: number; ways: Way[] } | string {
  if (!(i.amount > 0)) return 'Type how much you will spend abroad, more than 0.';
  if (!(i.rate > 0)) return 'Type the exchange rate: how much of your money one unit of theirs costs.';
  for (const k of ['spread', 'cardFee', 'freeFee', 'dcc', 'atmPct', 'desk'] as const) if (!(i[k] >= 0 && i[k] <= 50)) return 'Fees and markups must be from 0 to 50%.';
  if (!(i.atmFixed >= 0) || !(i.withdrawals >= 0)) return 'ATM fees and withdrawals must be 0 or more.';
  const base = i.amount * i.rate, net = base * (1 + i.spread / 100);
  const mk = (id: Way['id'], name: string, cost: number): Way => ({ id, name, cost, extra: cost - base, pct: ((cost - base) / base) * 100 });
  const ways = [
    mk('card', 'Your card, paid in local money', net * (1 + i.cardFee / 100)),
    mk('free', 'A low-fee or no-fee card', net * (1 + i.freeFee / 100)),
    mk('dcc', 'Your card, paid in your own currency at the till', base * (1 + i.dcc / 100) * (1 + i.cardFee / 100)),
    mk('atm', 'Cash from an ATM', net * (1 + i.atmPct / 100) + i.atmFixed * i.withdrawals),
    mk('desk', 'Cash from an exchange desk', base * (1 + i.desk / 100)),
  ].sort((a, b) => a.cost - b.cost);
  return { base, ways };
}
