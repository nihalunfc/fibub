// India: capital gains on selling a house or other immovable property (resident individual). Pure maths, no DOM.
// Post Finance Act 2024: long term (held more than 24 months) gains at 12.5% with no indexation; for property bought before
// 23 July 2024 an individual or HUF may instead choose 20% with indexation. Index values are typed by the user (official CBDT table).
export interface IndiaRates { ltcg: number; ltcgIndexed: number; cutoff: string; months: number; cess: number; ec54Cap: number; }
export const INDIA_RATES: IndiaRates = { ltcg: 0.125, ltcgIndexed: 0.20, cutoff: '2024-07-23', months: 24, cess: 0.04, ec54Cap: 5000000 };
export interface IndiaInput {
  buyDate: string; sellDate: string; // yyyy-mm-dd
  salePrice: number; stampValue: number; // stamp duty value (0 = same as sale)
  buyPrice: number; improvements: number; sellCosts: number;
  ciiBuy: number; ciiImp: number; ciiSell: number; // cost inflation index of the buy year, improvement year, sale year
  slabPct: number; // tax rate for a short-term gain
  surchargePct: number;
  reinvestHouse: number; reinvest54ec: number; // Section 54 and 54EC amounts (long term only)
}
export interface IndiaResult {
  error: string; months: number; longTerm: boolean; canIndex: boolean; consideration: number;
  gainPlain: number; gainIndexed: number; indexedCost: number; plainTax: number; indexedTax: number; best: 'plain' | 'indexed' | 'short';
  exempt54: number; exempt54ec: number; taxable: number; rate: number; taxBeforeCess: number; surcharge: number; cess: number; tax: number; netProceeds: number;
}
const zero = (error: string): IndiaResult => ({ error, months: 0, longTerm: false, canIndex: false, consideration: 0, gainPlain: 0, gainIndexed: 0, indexedCost: 0, plainTax: 0, indexedTax: 0, best: 'plain', exempt54: 0, exempt54ec: 0, taxable: 0, rate: 0, taxBeforeCess: 0, surcharge: 0, cess: 0, tax: 0, netProceeds: 0 });
export function monthsBetween(a: string, b: string): number {
  const x = new Date(a + 'T00:00:00Z'), y = new Date(b + 'T00:00:00Z');
  let m = (y.getUTCFullYear() - x.getUTCFullYear()) * 12 + y.getUTCMonth() - x.getUTCMonth();
  if (y.getUTCDate() < x.getUTCDate()) m -= 1;
  return m;
}
export function indiaGains(i: IndiaInput, r: IndiaRates = INDIA_RATES): IndiaResult {
  const d = /^\d{4}-\d{2}-\d{2}$/;
  if (!d.test(i.buyDate) || !d.test(i.sellDate) || isNaN(Date.parse(i.buyDate)) || isNaN(Date.parse(i.sellDate))) return zero('Choose both dates.');
  if (i.sellDate < i.buyDate) return zero('The sale date is before the purchase date.');
  const vals = [i.salePrice, i.stampValue, i.buyPrice, i.improvements, i.sellCosts, i.slabPct, i.surchargePct, i.reinvestHouse, i.reinvest54ec];
  if (vals.some((v) => !Number.isFinite(v) || v < 0)) return zero('Amounts must be numbers, 0 or more.');
  if (!(i.salePrice > 0)) return zero('Type the sale price, more than 0.');
  if (!(i.buyPrice > 0)) return zero('Type the purchase price, more than 0.');
  if (i.slabPct > 100 || i.surchargePct > 100) return zero('Percentages are between 0 and 100.');
  const months = monthsBetween(i.buyDate, i.sellDate);
  const longTerm = months > r.months;
  // Section 50C: if the stamp duty value is more than 110% of the price, the stamp value is used
  const consideration = i.stampValue > i.salePrice * 1.1 ? i.stampValue : i.salePrice;
  const net = consideration - i.sellCosts;
  const cost = i.buyPrice + i.improvements;
  const gainPlain = net - cost;
  const canIndex = longTerm && i.buyDate < r.cutoff && i.sellDate >= r.cutoff;
  let indexedCost = 0, gainIndexed = gainPlain;
  if (canIndex) {
    if (!(i.ciiBuy > 0) || !(i.ciiSell > 0) || (i.improvements > 0 && !(i.ciiImp > 0))) return zero('Type the cost inflation index for the buying year and the selling year (and the improvement year if you spent on improvements).');
    indexedCost = i.buyPrice * i.ciiSell / i.ciiBuy + (i.improvements > 0 ? i.improvements * i.ciiSell / i.ciiImp : 0);
    gainIndexed = net - indexedCost;
  }
  const plainTax = Math.max(0, gainPlain) * r.ltcg, indexedTax = Math.max(0, gainIndexed) * r.ltcgIndexed;
  let best: IndiaResult['best'] = 'plain', gain = gainPlain, rate = r.ltcg;
  if (!longTerm) { best = 'short'; rate = i.slabPct / 100; }
  else if (canIndex && indexedTax < plainTax) { best = 'indexed'; gain = gainIndexed; rate = r.ltcgIndexed; }
  const taxGain = Math.max(0, gain);
  let exempt54 = 0, exempt54ec = 0;
  if (longTerm) {
    exempt54 = Math.min(taxGain, i.reinvestHouse);
    exempt54ec = Math.min(taxGain - exempt54, i.reinvest54ec, r.ec54Cap);
  }
  const taxable = taxGain - exempt54 - exempt54ec;
  const taxBeforeCess = taxable * rate;
  const surcharge = taxBeforeCess * i.surchargePct / 100;
  const cess = (taxBeforeCess + surcharge) * r.cess;
  const tax = taxBeforeCess + surcharge + cess;
  return { error: '', months, longTerm, canIndex, consideration, gainPlain, gainIndexed, indexedCost, plainTax, indexedTax, best, exempt54, exempt54ec, taxable, rate, taxBeforeCess, surcharge, cess, tax, netProceeds: net - tax };
}
