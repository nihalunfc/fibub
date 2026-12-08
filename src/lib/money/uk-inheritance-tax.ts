// UK inheritance tax estimate on a death estate. Pure maths, no DOM. Rates are editable on the page.
// 2026-27 figures (thresholds frozen): nil-rate band 325,000; residence nil-rate band 175,000; RNRB tapers by 1 for every 2 of
// estate over 2,000,000; 40% rate, 36% when 10% or more of the baseline amount goes to charity. Source: GOV.UK.
export interface IhtRates { nrb: number; rnrb: number; taperAt: number; rate: number; charityRate: number; charityShare: number; }
export const IHT_RATES: IhtRates = { nrb: 325000, rnrb: 175000, taperAt: 2000000, rate: 0.40, charityRate: 0.36, charityShare: 0.10 };

export interface IhtInput {
  estate: number;          // net estate (assets minus debts and funeral costs)
  homeToKids: number;      // value of the home (or its share) left to children or grandchildren
  spouse: number;          // left to a spouse or civil partner (exempt)
  charity: number;         // left to charity (exempt)
  unusedNrbPct: number;    // % of a late partner's nil-rate band that was unused (0 to 100)
  unusedRnrbPct: number;   // % of a late partner's residence band that was unused (0 to 100)
}
export interface IhtResult {
  error: string; chargeable: number; nrb: number; rnrbMax: number; taperCut: number; rnrbAvail: number; rnrbUsed: number;
  taxable: number; baseline: number; charityNeeded: number; reduced: boolean; rate: number; tax: number; taxAt40: number; effective: number; kept: number;
}
const zero = (error: string): IhtResult => ({ error, chargeable: 0, nrb: 0, rnrbMax: 0, taperCut: 0, rnrbAvail: 0, rnrbUsed: 0, taxable: 0, baseline: 0, charityNeeded: 0, reduced: false, rate: 0, tax: 0, taxAt40: 0, effective: 0, kept: 0 });

export function iht(i: IhtInput, r: IhtRates = IHT_RATES): IhtResult {
  const nums = [i.estate, i.homeToKids, i.spouse, i.charity, i.unusedNrbPct, i.unusedRnrbPct];
  if (nums.some((v) => !Number.isFinite(v))) return zero('Type numbers only.');
  if (i.estate <= 0) return zero('Type the value of the estate, more than 0.');
  if ([i.homeToKids, i.spouse, i.charity].some((v) => v < 0)) return zero('Amounts cannot be negative.');
  if (i.spouse + i.charity > i.estate + 1e-9) return zero('The gifts to a spouse and charity are more than the estate.');
  if (i.homeToKids > i.estate - i.spouse - i.charity + 1e-9) return zero('The home left to children is more than what is left after the spouse and charity gifts.');
  if (i.unusedNrbPct < 0 || i.unusedNrbPct > 100 || i.unusedRnrbPct < 0 || i.unusedRnrbPct > 100) return zero('Unused shares are between 0 and 100%.');
  const chargeable = i.estate - i.spouse - i.charity;
  const nrb = r.nrb * (1 + i.unusedNrbPct / 100);
  const rnrbMax = r.rnrb * (1 + i.unusedRnrbPct / 100);
  const taperCut = Math.max(0, (i.estate - r.taperAt) / 2); // taper counts the whole estate, before exemptions
  const rnrbAvail = Math.max(0, rnrbMax - taperCut);
  const rnrbUsed = Math.min(rnrbAvail, i.homeToKids);
  const taxableNoCharity = (c: number) => Math.max(0, c - nrb - rnrbUsed);
  const baseline = Math.max(0, i.estate - i.spouse - nrb - rnrbUsed);
  const charityNeeded = baseline * r.charityShare;
  const reduced = i.charity > 0 && i.charity + 1e-9 >= charityNeeded && baseline > 0;
  const rate = reduced ? r.charityRate : r.rate;
  const taxable = taxableNoCharity(chargeable);
  const tax = taxable * rate;
  return { error: '', chargeable, nrb, rnrbMax, taperCut, rnrbAvail, rnrbUsed, taxable, baseline, charityNeeded, reduced, rate, tax, taxAt40: taxable * r.rate, effective: tax / i.estate, kept: i.estate - i.charity - tax };
}
