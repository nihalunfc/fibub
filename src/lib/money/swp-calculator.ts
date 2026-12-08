// #T2144 Systematic withdrawal plan (SWP) from an Indian mutual fund. Plain maths, no DOM.
// Monthly steps with a constant yearly return converted to a monthly rate. Tax is a simple estimate on the gain part of each withdrawal
// (average cost), with an editable rate and yearly exemption; rules can differ by fund and holding time: check the official source.
export const inr = (n: number, d = 0) => (isFinite(n) ? n : 0).toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: d, minimumFractionDigits: d });
export function inrWords(n: number) {
  const a = Math.abs(n), s = n < 0 ? '-' : '';
  if (a >= 1e7) return `${s}₹${+(a / 1e7).toFixed(2)} crore`;
  if (a >= 1e5) return `${s}₹${+(a / 1e5).toFixed(2)} lakh`;
  return `${s}₹${Math.round(a).toLocaleString('en-IN')}`;
}
export interface SwpIn { corpus: number; monthly: number; ret: number; stepUp: number; years: number; atStart: boolean; taxRate: number; exempt: number }
export interface SwpYear { year: number; start: number; withdrawn: number; growth: number; end: number; gains: number; tax: number }
export function swp(a: SwpIn) {
  const corpus = a.corpus > 0 && isFinite(a.corpus) ? a.corpus : 0;
  const m = Math.pow(1 + a.ret / 100, 1 / 12) - 1;
  const maxMonths = 1200; // 100 years
  let b = corpus, cost = corpus, w = a.monthly, months = 0, ended = false;
  const all: SwpYear[] = [];
  let y: SwpYear | null = null;
  const closeYear = () => { if (y) { y.tax = Math.max(0, y.gains - a.exempt) * (a.taxRate / 100); y.end = b; all.push(y); y = null; } };
  while (months < maxMonths && !ended) {
    if (months % 12 === 0) { closeYear(); if (months > 0 && a.stepUp) w *= 1 + a.stepUp / 100; y = { year: months / 12 + 1, start: b, withdrawn: 0, growth: 0, end: 0, gains: 0, tax: 0 }; }
    let take = w;
    if (!a.atStart) { const g = b * m; b += g; y!.growth += g; }
    if (b < take) { take = b; ended = true; }
    // the gain share of this withdrawal is worked at average cost
    const gainShare = b > 0 ? Math.max(0, (b - cost) / b) : 0;
    y!.gains += take * gainShare; cost -= take * (1 - gainShare);
    b -= take; y!.withdrawn += take;
    if (a.atStart && !ended) { const g = b * m; b += g; y!.growth += g; }
    months++;
  }
  closeYear();
  const shown = all.filter((r) => r.year <= Math.max(1, Math.round(a.years)));
  const last = shown[shown.length - 1];
  return {
    months, lasted: ended, capped: !ended && months >= maxMonths,
    paid: shown.reduce((s, r) => s + r.withdrawn, 0), end: last ? last.end : corpus, years: shown,
    taxTotal: shown.reduce((s, r) => s + r.tax, 0), gains: shown.reduce((s, r) => s + r.gains, 0),
    /** Monthly amount that only takes the month's growth, so the money never runs out (at this return, no step-up). */
    sustainable: corpus * m,
  };
}
