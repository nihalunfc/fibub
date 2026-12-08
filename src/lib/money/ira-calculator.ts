// #T2017 IRA calculator (US): 2026 limits, Roth phase-out, growth and Roth vs traditional. Plain maths, no DOM.
// IRS IR-2025-111 (checked 2026-12-08; check the official source): IRA limit $7,500, catch-up $1,100 from age 50;
// Roth phase-out single or head of household $153,000 to $168,000, married filing jointly $242,000 to $252,000;
// traditional deduction phase-out when covered at work: single $81,000 to $91,000, married filing jointly $129,000 to $149,000.
export const IRA = { limit: 7500, catchUp: 1100, roth: { single: [153000, 168000], joint: [242000, 252000] }, deduct: { single: [81000, 91000], joint: [129000, 149000] } } as const;
export type Status = 'single' | 'joint';
const pos = (x: number) => (x > 0 && isFinite(x) ? x : 0);
export const limitFor = (age: number) => IRA.limit + (age >= 50 ? IRA.catchUp : 0);
/** IRS rule: reduce the limit in proportion across the range, round up to the next $10, and keep at least $200 while any room is left. */
export function phaseOut(limit: number, magi: number, range: readonly [number, number]) {
  const [lo, hi] = range;
  if (magi <= lo) return limit;
  if (magi >= hi) return 0;
  const r = Math.ceil((limit * (1 - (magi - lo) / (hi - lo))) / 10) * 10;
  return Math.min(limit, Math.max(200, r));
}
export const rothRoom = (age: number, magi: number, st: Status) => phaseOut(limitFor(age), magi, IRA.roth[st]);
/** Share of a traditional contribution that can be deducted (1 when not covered at work). */
export const deductShare = (age: number, magi: number, st: Status, covered: boolean) => (!covered ? 1 : phaseOut(limitFor(age), magi, IRA.deduct[st]) / limitFor(age));
export interface IraIn { age: number; retire: number; magi: number; status: Status; covered: boolean; put: number; ret: number; taxNow: number; taxLater: number; gainsTax: number }
/** New contributions only (no starting balance), put in at the start of each year. */
export function compare(a: IraIn) {
  const years = Math.max(0, Math.round(a.retire - a.age)), g = 1 + a.ret / 100;
  const lim = limitFor(a.age), wanted = pos(a.put), put = Math.min(wanted, lim);
  const room = rothRoom(a.age, a.magi, a.status), rothPut = Math.min(put, room);
  const share = deductShare(a.age, a.magi, a.status, a.covered);
  const fv = (c: number) => { let b = 0; for (let i = 0; i < years; i++) b = (b + c) * g; return b; };
  const rothEnd = fv(rothPut), tradEnd = fv(put);
  const saved = put * share * (a.taxNow / 100);
  // The tax saved each year is invested outside the IRA at the same return; its gains are taxed at the gains rate.
  const sEnd = fv(saved), sIn = saved * years, savedVal = sEnd - (a.gainsTax / 100) * Math.max(0, sEnd - sIn);
  const tradTax = tradEnd * (a.taxLater / 100), tradAfter = tradEnd - tradTax + savedVal;
  return { years, lim, capped: wanted > lim, put, room, rothPut, share, saved, rothEnd, tradEnd, tradTax, savedVal, tradAfter, rothAfter: rothEnd, diff: rothEnd - tradAfter };
}
