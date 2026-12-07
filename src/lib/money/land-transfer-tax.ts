// Land transfer tax: Ontario (provincial), Toronto (municipal, new high-value rates from 1 April 2026), British Columbia (property
// transfer tax) and Manitoba. All checked 2026-12-05 on the official pages named in the tool's guide:
// ontario.ca "Calculating land transfer tax" and "Land transfer tax refunds for first-time homebuyers" (refund up to 4,000);
// toronto.ca "Municipal Land Transfer Tax rates and fees" and "rebate opportunities" (first-time rebate up to 4,475);
// gov.bc.ca "Property transfer tax" and "First time home buyers' exemption amounts"; gov.mb.ca "Land transfer tax".
export type Band = [number, number]; // [top of the band, rate]
const I = Infinity;
const pos = (x: number) => (x > 0 && isFinite(x) ? x : 0);
const r2 = (x: number) => Math.round(x * 100) / 100;
export const bands = (v: number, b: Band[]) => { let t = 0, lo = 0; for (const [hi, r] of b) { if (v > lo) t += (Math.min(v, hi) - lo) * r; lo = hi; } return t; };

export const ON_BANDS: Band[] = [[55000, 0.005], [250000, 0.01], [400000, 0.015], [I, 0.02]];
export const ON_BANDS_HOME: Band[] = [[55000, 0.005], [250000, 0.01], [400000, 0.015], [2000000, 0.02], [I, 0.025]]; // one or two single-family homes
export const TO_BANDS_HOME: Band[] = [[55000, 0.005], [250000, 0.01], [400000, 0.015], [2000000, 0.02], [3000000, 0.025], [4000000, 0.044], [5000000, 0.0545], [10000000, 0.065], [20000000, 0.0755], [I, 0.086]];
export const BC_BANDS: Band[] = [[200000, 0.01], [2000000, 0.02], [I, 0.03]];
export const MB_BANDS: Band[] = [[30000, 0], [90000, 0.005], [150000, 0.01], [200000, 0.015], [I, 0.02]];
export const ON_FTB_MAX = 4000, TO_FTB_MAX = 4475;

export function ontarioLtt(v: number, home = true) { return r2(bands(pos(v), home ? ON_BANDS_HOME : ON_BANDS)); }
export function torontoMltt(v: number, home = true) { return r2(bands(pos(v), home ? TO_BANDS_HOME : ON_BANDS)); }
/** First-time buyer refund: the tax, capped at 4,000 for Ontario (which covers a home of about 368,000), the same idea for Toronto (cap 4,475). Share = your part of the home (1 = all buyers are first-time). */
export const ontarioRefund = (v: number, tax: number, share = 1) => r2(Math.min(ON_FTB_MAX, pos(tax)) * share); // the refund is the tax paid, up to 4,000 (tax on about 368,000)
export const torontoRefund = (v: number, tax: number, share = 1) => r2(Math.min(TO_FTB_MAX, tax, bands(Math.min(pos(v), 400000), ON_BANDS)) * share);
export function bcPtt(v: number, ftb = false, extraResidential = true) {
  const x = pos(v);
  let tax = bands(x, BC_BANDS) + (extraResidential ? 0.02 * pos(x - 3000000) : 0);
  let exempt = 0;
  if (ftb) exempt = x <= 500000 ? tax : x <= 835000 ? Math.min(tax, 8000) : x < 860000 ? Math.min(tax, 8000) * ((860000 - x) / 25000) : 0;
  return { tax: r2(tax), exempt: r2(exempt), pay: r2(tax - exempt) };
}
export const manitobaLtt = (v: number) => r2(bands(pos(v), MB_BANDS));
