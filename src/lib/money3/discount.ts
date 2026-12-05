// Discount maths, no DOM. Each step takes a percentage or a fixed amount off the running price.
export interface Step { kind: 'pct' | 'amt'; value: number }
export interface Stack { price: number; steps: { after: number; off: number }[]; final: number; saved: number; effective: number; capped: boolean }
export function stack(price: number, steps: Step[]): Stack {
  let cur = price, capped = false;
  const out: { after: number; off: number }[] = [];
  for (const s of steps) {
    if (!(s.value > 0)) continue;
    let off = s.kind === 'pct' ? (cur * s.value) / 100 : s.value;
    if (off > cur) { off = cur; capped = true; }
    cur -= off;
    out.push({ after: cur, off });
  }
  return { price, steps: out, final: cur, saved: price - cur, effective: price > 0 ? ((price - cur) / price) * 100 : 0, capped };
}
/** Buy X, get Y more at Z% off (100 = free). */
export function bxgy(price: number, buy: number, get: number, pctOff: number) {
  const items = buy + get, full = items * price, pay = buy * price + get * price * (1 - pctOff / 100);
  return { items, full, pay, saved: full - pay, each: items > 0 ? pay / items : 0, effective: full > 0 ? ((full - pay) / full) * 100 : 0 };
}
export const withTax = (amount: number, taxPct: number) => ({ tax: (amount * taxPct) / 100, total: amount * (1 + taxPct / 100) });
