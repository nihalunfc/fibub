// GST maths for India: add or remove GST, CGST/SGST or IGST split. Plain TypeScript, no DOM.
export type GstLine = { name: string; amount: number; rate: number };
export const r2 = (x: number) => Math.round((x + Number.EPSILON) * 100) / 100;

export function gstLine(amount: number, rate: number, mode: 'add' | 'remove') {
  const base = mode === 'add' ? amount : amount / (1 + rate / 100);
  const gst = mode === 'add' ? r2((amount * rate) / 100) : r2(amount - r2(base));
  const net = mode === 'add' ? amount : r2(base);
  return { base: net, gst, total: r2(net + gst) };
}

export function gstTotals(lines: GstLine[], mode: 'add' | 'remove', inter: boolean) {
  const byRate = new Map<number, { base: number; gst: number }>();
  let base = 0, gst = 0;
  for (const l of lines) {
    if (!Number.isFinite(l.amount) || l.amount <= 0 || !Number.isFinite(l.rate) || l.rate < 0) continue;
    const g = gstLine(l.amount, l.rate, mode);
    base += g.base; gst += g.gst;
    const e = byRate.get(l.rate) || { base: 0, gst: 0 };
    e.base += g.base; e.gst += g.gst; byRate.set(l.rate, e);
  }
  base = r2(base); gst = r2(gst);
  const cgst = inter ? 0 : r2(gst / 2), sgst = inter ? 0 : r2(gst - r2(gst / 2));
  return { base, gst, total: r2(base + gst), cgst, sgst, igst: inter ? gst : 0, byRate: [...byRate.entries()].sort((a, b) => a[0] - b[0]).map(([rate, v]) => ({ rate, base: r2(v.base), gst: r2(v.gst) })) };
}
