// UK residential property purchase tax: SDLT (England, Northern Ireland), LBTT (Scotland), LTT (Wales).
// Pure maths, no DOM. Rates checked 2026-12-05 against gov.uk, revenue.scot and gov.wales (see the tool guide).
export type Band = [number, number]; // [upper limit of the price slice, rate]
const I = Infinity;
export const SDLT: Band[] = [[125000, 0], [250000, 0.02], [925000, 0.05], [1500000, 0.10], [I, 0.12]];
export const SDLT_FTB: Band[] = [[300000, 0], [500000, 0.05]];
export const SDLT_FTB_MAX = 500000;
export const SDLT_SURCHARGE = 0.05;
export const SDLT_NONRES = 0.02;
export const LBTT: Band[] = [[145000, 0], [250000, 0.02], [325000, 0.05], [750000, 0.10], [I, 0.12]];
export const LBTT_FTB: Band[] = [[175000, 0], [250000, 0.02], [325000, 0.05], [750000, 0.10], [I, 0.12]];
export const LBTT_ADS = 0.08;
export const LTT: Band[] = [[225000, 0], [400000, 0.06], [750000, 0.075], [1500000, 0.10], [I, 0.12]];
export const LTT_HIGHER: Band[] = [[180000, 0.05], [250000, 0.085], [400000, 0.10], [750000, 0.125], [1500000, 0.15], [I, 0.17]];
export const SURCHARGE_MIN = 40000; // England/NI, Scotland and Wales: surcharge or higher rates apply from £40,000

export type Country = 'eng' | 'sco' | 'wal';
export interface Input { country: Country; price: number; ftb: boolean; additional: boolean; nonResident: boolean }
export interface Row { label: string; from: number; to: number; rate: number; amount: number }
export interface Result { tax: number; rows: Row[]; extras: { label: string; rate: number; amount: number }[]; rate: number; name: string; note: string }

const pos = (x: number) => (Number.isFinite(x) && x > 0 ? x : 0);
export const slice = (price: number, bands: Band[]): Row[] => {
  const rows: Row[] = []; let lo = 0;
  for (const [hi, r] of bands) {
    if (price > lo) { const part = Math.min(price, hi) - lo; rows.push({ label: '', from: lo, to: Math.min(price, hi), rate: r, amount: part * r }); }
    lo = hi;
  }
  return rows;
};
export function stampDuty(inp: Input): Result {
  const price = Math.floor(pos(inp.price));
  const extras: Result['extras'] = [];
  let rows: Row[] = []; let name = ''; let note = '';
  if (inp.country === 'eng') {
    name = 'SDLT';
    const ftbOk = inp.ftb && !inp.additional && price <= SDLT_FTB_MAX;
    rows = slice(price, ftbOk ? SDLT_FTB : SDLT);
    if (inp.ftb && !ftbOk) note = inp.additional ? 'First-time buyer relief does not apply when you will own another home.' : 'First-time buyer relief is not available above £500,000, so the standard rates apply.';
    if (inp.additional && price >= SURCHARGE_MIN) extras.push({ label: 'Additional property surcharge', rate: SDLT_SURCHARGE, amount: price * SDLT_SURCHARGE });
    if (inp.nonResident) extras.push({ label: 'Non-resident surcharge', rate: SDLT_NONRES, amount: price * SDLT_NONRES });
  } else if (inp.country === 'sco') {
    name = 'LBTT';
    const ftbOk = inp.ftb && !inp.additional;
    rows = slice(price, ftbOk ? LBTT_FTB : LBTT);
    if (inp.ftb && inp.additional) note = 'First-time buyer relief does not apply when you will own another home.';
    if (inp.additional && price >= SURCHARGE_MIN) extras.push({ label: 'Additional Dwelling Supplement (ADS)', rate: LBTT_ADS, amount: price * LBTT_ADS });
    if (inp.nonResident) note = (note + ' Scotland has no non-resident surcharge.').trim();
  } else {
    name = 'LTT';
    // The higher rates do not apply below £40,000 (GOV.WALES, LTT higher rates guidance).
    rows = slice(price, inp.additional && price >= SURCHARGE_MIN ? LTT_HIGHER : LTT);
    if (inp.ftb) note = 'Wales has no first-time buyer relief.';
    if (inp.nonResident) note = (note + ' Wales has no non-resident surcharge.').trim();
  }
  const base = rows.reduce((s, r) => s + r.amount, 0);
  const tax = Math.floor(base + extras.reduce((s, e) => s + e.amount, 0));
  rows = rows.map((r) => ({ ...r, amount: Math.round(r.amount * 100) / 100 }));
  extras.forEach((e) => { e.amount = Math.round(e.amount * 100) / 100; });
  return { tax, rows, extras, rate: price > 0 ? tax / price : 0, name, note };
}
