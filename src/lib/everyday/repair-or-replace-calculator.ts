// Pure maths for the repair or replace calculator (#T2374). No DOM.
/** Typical lifetimes in years, for a starting value only. AARP, "lifespan of appliances" (from appliance industry sources), read 2026-12-25; the low end of a range is used. */
export const LIFE: Record<string, [string, number]> = { fridge: ['Fridge', 11], washer: ['Washing machine', 9], dryer: ['Dryer', 13], dishwasher: ['Dishwasher', 12], stove: ['Stove or oven', 12], heater: ['Water heater', 10], other: ['Something else', 10] };
export type In = { repair: number; extra: number; oldRun: number; price: number; life: number; newRun: number };
/** Cost per year of each choice: money spent now ÷ years it buys, plus the running cost per year. */
export function repairOrReplace(i: In) {
  if (!(i.repair >= 0)) return 'Type the repair price, 0 or more.';
  if (!(i.extra > 0)) return 'Type how many more years you expect after the repair, more than 0.';
  if (!(i.price > 0)) return 'Type the price of a new one, more than 0.';
  if (!(i.life > 0)) return 'Type how long a new one should last, more than 0 years.';
  if (!(i.oldRun >= 0 && i.newRun >= 0)) return 'Running costs must be 0 or more.';
  const repairYear = i.repair / i.extra + i.oldRun, replaceYear = i.price / i.life + i.newRun;
  return {
    repairYear, replaceYear, choice: Math.abs(repairYear - replaceYear) < 0.005 ? 'same' : repairYear < replaceYear ? 'repair' : 'replace',
    saving: Math.abs(repairYear - replaceYear),
    /** The most a repair can cost before replacing is cheaper. */ maxRepair: Math.max(0, (replaceYear - i.oldRun) * i.extra),
    /** Years the repair must last to match replacing; null when the old one costs more to run than a new one costs in all. */ minYears: replaceYear > i.oldRun ? i.repair / (replaceYear - i.oldRun) : null,
    share: (i.repair / i.price) * 100,
  };
}
