// Pure maths for quit-smoking-savings (#T1544). No DOM.
export interface Inputs { days: number; perDay: number; packPrice: number; packSize: number }
export const MS_DAY = 86400000;
/** Whole and part days since the quit date (local midnight to now), never negative. */
export const daysSince = (quit: number, now: number) => Math.max(0, (now - quit) / MS_DAY);
export const costPerCig = (price: number, size: number) => price / size;
export const valid = (i: Inputs) => i.perDay > 0 && i.packPrice >= 0 && i.packSize > 0 && i.days >= 0 && [i.perDay, i.packPrice, i.packSize, i.days].every(Number.isFinite);
export const notSmoked = (i: Inputs) => Math.floor(i.days * i.perDay);
export const saved = (i: Inputs) => i.days * i.perDay * costPerCig(i.packPrice, i.packSize);
/** Money saved over a number of years from the quit date, at today's price (no price rises, no interest). */
export const projection = (i: Inputs, years: number) => years * 365 * i.perDay * costPerCig(i.packPrice, i.packSize);
export const packsPerWeek = (i: Inputs) => (i.perDay * 7) / i.packSize;
/** Minutes of smoking time at 5 minutes a cigarette is a rough guide only; we do not use it. Money per day: */
export const perDayCost = (i: Inputs) => i.perDay * costPerCig(i.packPrice, i.packSize);
