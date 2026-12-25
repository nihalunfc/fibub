// #T2142 Shift differential pay: base rate plus night, weekend and holiday differentials (flat or percent), overtime on top.
// Plain maths, no DOM. The overtime rule here is the "regular rate" idea (differentials count towards the rate the overtime
// premium is worked from); employers and countries differ, so the tool lets you switch it off. Check your contract or the official source.
export type Mode = 'flat' | 'pct';
export interface Diff { value: number; mode: Mode }
export interface ShiftIn {
  rate: number;
  day: number; night: number; weekend: number; holiday: number; // hours worked in the week at each kind of shift
  nightDiff: Diff; weekendDiff: Diff; holidayDiff: Diff;
  otAfter: number; otMult: number; otIncludesDiff: boolean;
}
const pos = (x: number) => (x > 0 && isFinite(x) ? x : 0);
export const diffAmount = (rate: number, d: Diff) => (d.mode === 'pct' ? (rate * pos(d.value)) / 100 : pos(d.value));
export function shiftPay(a: ShiftIn) {
  const rate = pos(a.rate);
  const kinds = [
    { name: 'Day (no differential)', hours: pos(a.day), extra: 0 },
    { name: 'Night', hours: pos(a.night), extra: diffAmount(rate, a.nightDiff) },
    { name: 'Weekend', hours: pos(a.weekend), extra: diffAmount(rate, a.weekendDiff) },
    { name: 'Holiday', hours: pos(a.holiday), extra: diffAmount(rate, a.holidayDiff) },
  ].map((k) => ({ ...k, rate: rate + k.extra, pay: k.hours * (rate + k.extra), diffPay: k.hours * k.extra }));
  const hours = kinds.reduce((s, k) => s + k.hours, 0);
  const straight = kinds.reduce((s, k) => s + k.pay, 0);
  const diffTotal = kinds.reduce((s, k) => s + k.diffPay, 0);
  const otHours = a.otAfter > 0 ? Math.max(0, hours - a.otAfter) : 0;
  const mult = Math.max(1, pos(a.otMult) || 1);
  const regularRate = hours > 0 ? straight / hours : rate;
  const premiumBase = a.otIncludesDiff ? regularRate : rate;
  const otPremium = otHours * (mult - 1) * premiumBase;
  const gross = straight + otPremium;
  return { kinds, hours, straight, diffTotal, otHours, regularRate, otPremium, gross, effective: hours > 0 ? gross / hours : 0, baseOnly: hours * rate, perYear: gross * 52 };
}
