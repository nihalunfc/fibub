// UK dividend tax for a tax year (default 2026-27) on top of other income. Pure maths, no DOM.
// Dividends are the top slice of your income. The 500 allowance is taxed at 0% but still fills up its band.
export interface DivRates { pa: number; taperAt: number; allowance: number; basicLimit: number; higherLimit: number; basic: number; higher: number; additional: number; }
export const DIV_RATES: DivRates = { pa: 12570, taperAt: 100000, allowance: 500, basicLimit: 37700, higherLimit: 125140, basic: 0.1075, higher: 0.3575, additional: 0.3935 };
export interface DivInput { other: number; dividends: number; }
export interface DivResult {
  error: string; pa: number; otherTaxable: number; divTaxable: number; allowanceUsed: number;
  inBasic: number; inHigher: number; inAdditional: number; taxBasic: number; taxHigher: number; taxAdditional: number;
  tax: number; net: number; effective: number; marginal: number;
}
const zero = (error: string): DivResult => ({ error, pa: 0, otherTaxable: 0, divTaxable: 0, allowanceUsed: 0, inBasic: 0, inHigher: 0, inAdditional: 0, taxBasic: 0, taxHigher: 0, taxAdditional: 0, tax: 0, net: 0, effective: 0, marginal: 0 });
export function divTax(i: DivInput, r: DivRates = DIV_RATES): DivResult {
  if (!Number.isFinite(i.other) || !Number.isFinite(i.dividends)) return zero('Type numbers only.');
  if (i.other < 0 || i.dividends < 0) return zero('Amounts cannot be negative.');
  if (i.dividends === 0) return zero('Type your dividends for the year.');
  const ani = i.other + i.dividends;
  const pa = Math.max(0, r.pa - Math.max(0, (ani - r.taperAt) / 2));
  const otherTaxable = Math.max(0, i.other - pa);
  const paLeft = Math.max(0, pa - i.other);
  const divTaxable = Math.max(0, i.dividends - paLeft);
  const slice = (lo: number, hi: number) => Math.max(0, Math.min(otherTaxable + divTaxable, hi) - Math.max(otherTaxable, lo));
  let inB = slice(0, r.basicLimit), inH = slice(r.basicLimit, r.higherLimit), inA = slice(r.higherLimit, Infinity);
  // the allowance covers the lowest 500 of the dividends, in whichever band they sit
  let al = Math.min(r.allowance, divTaxable); const allowanceUsed = al;
  const take = (x: number) => { const t = Math.min(al, x); al -= t; return x - t; };
  const tB = take(inB), tH = take(inH), tA = take(inA);
  const taxBasic = tB * r.basic, taxHigher = tH * r.higher, taxAdditional = tA * r.additional;
  const tax = taxBasic + taxHigher + taxAdditional;
  const marginal = divTaxable <= allowanceUsed ? 0 : (inA > 0 ? r.additional : inH > 0 ? r.higher : r.basic);
  return { error: '', pa, otherTaxable, divTaxable, allowanceUsed, inBasic: inB, inHigher: inH, inAdditional: inA, taxBasic, taxHigher, taxAdditional, tax, net: i.dividends - tax, effective: tax / i.dividends, marginal };
}
