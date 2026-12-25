// Pure maths for the craft pricing calculator (#T2378). No DOM.
export type Material = { name: string; price: number; pack: number; used: number };
export type Craft = { materials: Material[]; minutes: number; hourly: number; packaging: number; overheadPct: number; profitPct: number; feePct: number; feeFixed: number; wholesalePct: number };
/** Price that leaves cost + profit after the selling fees are taken: (cost × (1 + profit) + fixed fee) ÷ (1 − fee share). */
export function craftPrice(c: Craft) {
  if (!(c.minutes >= 0 && c.hourly >= 0)) return 'Time and hourly pay must be 0 or more.';
  if (!(c.packaging >= 0 && c.overheadPct >= 0 && c.profitPct >= 0 && c.feeFixed >= 0)) return 'Costs, overheads and profit must be 0 or more.';
  if (!(c.feePct >= 0 && c.feePct < 100)) return 'Selling fees must be from 0 to under 100%.';
  if (!(c.wholesalePct >= 0 && c.wholesalePct < 100)) return 'The wholesale discount must be from 0 to under 100%.';
  const lines: { name: string; cost: number }[] = [];
  for (const m of c.materials) {
    if (!(m.price >= 0 && m.pack > 0 && m.used >= 0)) return `Check "${m.name}": pack price 0 or more, pack size more than 0, amount used 0 or more.`;
    lines.push({ name: m.name, cost: (m.price / m.pack) * m.used });
  }
  const materials = lines.reduce((s, l) => s + l.cost, 0), labour = (c.minutes / 60) * c.hourly;
  const overhead = ((materials + labour) * c.overheadPct) / 100, cost = materials + labour + overhead + c.packaging;
  const profit = (cost * c.profitPct) / 100, price = (cost + profit + c.feeFixed) / (1 - c.feePct / 100), fees = price - cost - profit;
  const wholesale = price * (1 - c.wholesalePct / 100);
  return { lines, materials, labour, overhead, packaging: c.packaging, cost, profit, fees, price, wholesale, wholesaleProfit: wholesale - cost };
}
/** What you earn per hour of making at a price you choose, once every other cost and fee is paid. */
export function hourlyAt(price: number, c: Craft): number | null {
  const r = craftPrice(c);
  if (typeof r === 'string' || !(c.minutes > 0)) return null;
  const other = r.materials + r.overhead + r.packaging;
  return (price * (1 - c.feePct / 100) - c.feeFixed - other) / (c.minutes / 60);
}
