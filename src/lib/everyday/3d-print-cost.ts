// 3D print cost maths. Plain TypeScript, no DOM. Currency is whatever the user types prices in.
export type In = { grams: number; wastePct: number; spoolPrice: number; spoolGrams: number; hours: number; watts: number; kwhPrice: number; wearPerHour: number; failPct: number; markupPct: number; batch: number };
export type Out = { ok: true; filament: number; power: number; kwh: number; wear: number; failure: number; cost: number; price: number; profit: number; batchCost: number; batchPrice: number; grams: number } | { ok: false; msg: string };

export function cost(i: In): Out {
  if (!(i.grams > 0)) return { ok: false, msg: 'Type the grams of filament the print uses (more than 0). Your slicer shows it.' };
  if (!(i.spoolGrams > 0) || !(i.spoolPrice >= 0)) return { ok: false, msg: 'Type the spool price and its weight in grams (1000 for most spools).' };
  if (!(i.hours >= 0)) return { ok: false, msg: 'Type the print time in hours (0 or more).' };
  if (!(i.failPct >= 0 && i.failPct < 100)) return { ok: false, msg: 'Failure rate must be from 0 to under 100%.' };
  if (!(i.batch >= 1)) return { ok: false, msg: 'Prints per batch must be 1 or more.' };
  const g = i.grams * (1 + Math.max(0, i.wastePct || 0) / 100);
  const filament = (g / i.spoolGrams) * i.spoolPrice;
  const kwh = (Math.max(0, i.watts || 0) / 1000) * i.hours, power = kwh * Math.max(0, i.kwhPrice || 0);
  const wear = i.hours * Math.max(0, i.wearPerHour || 0);
  const base = filament + power + wear;
  const total = base / (1 - i.failPct / 100), failure = total - base;
  const price = total * (1 + Math.max(0, i.markupPct || 0) / 100);
  return { ok: true, filament, power, kwh, wear, failure, cost: total, price, profit: price - total, batchCost: total * i.batch, batchPrice: price * i.batch, grams: g };
}
