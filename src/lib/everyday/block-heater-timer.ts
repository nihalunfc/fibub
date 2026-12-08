// Engine block heater plug-in time. The thresholds, hours and wattage are fibub's editable estimates, not a standard:
// a heater of a few hundred watts warms the coolant in about 2 hours, and longer adds little (check the official source).
export type In = { tempC: number; leave: number; watts: number; price: number; coldBelowC: number; veryColdBelowC: number; hours: number; hoursVery: number; overnightHours: number; coldDays: number };
export type Out = { ok: false; msg: string } | {
  ok: true; needed: boolean; level: 'no' | 'cold' | 'very'; hours: number; plugAt: number; kwh: number; cost: number;
  overnightKwh: number; overnightCost: number; savedKwh: number; savedCost: number; seasonSavedKwh: number; seasonSavedCost: number;
};
export const f2c = (f: number) => ((f - 32) * 5) / 9;
export const c2f = (c: number) => (c * 9) / 5 + 32;
export function heater(i: In): Out {
  if (!Number.isFinite(i.tempC)) return { ok: false, msg: 'Type the outside temperature.' };
  if (i.tempC < -70 || i.tempC > 60) return { ok: false, msg: 'That temperature is outside what a car meets. Check the number and the unit.' };
  if (!Number.isFinite(i.leave)) return { ok: false, msg: 'Pick the time you leave.' };
  if (!(i.watts > 0) || i.watts > 5000) return { ok: false, msg: 'Heater power must be between 1 and 5000 watts (it is on its label, often 400 to 1000).' };
  if (!(i.hours >= 0) || !(i.hoursVery >= 0) || i.hours > 24 || i.hoursVery > 24) return { ok: false, msg: 'Hours must be between 0 and 24.' };
  if (!(i.overnightHours >= 0) || i.overnightHours > 24) return { ok: false, msg: 'Overnight hours must be between 0 and 24.' };
  if (!(i.price >= 0)) return { ok: false, msg: 'The electricity price must be 0 or more.' };
  const level = i.tempC <= i.veryColdBelowC ? 'very' : i.tempC <= i.coldBelowC ? 'cold' : 'no';
  const hours = level === 'very' ? i.hoursVery : level === 'cold' ? i.hours : 0;
  const kw = i.watts / 1000, kwh = hours * kw, overnightKwh = level === 'no' ? 0 : i.overnightHours * kw;
  const p = i.price || 0, cost = kwh * p, overnightCost = overnightKwh * p;
  const savedKwh = overnightKwh - kwh, savedCost = savedKwh * p, days = Math.max(0, i.coldDays || 0);
  return { ok: true, needed: level !== 'no', level, hours, plugAt: i.leave - hours * 60, kwh, cost, overnightKwh, overnightCost, savedKwh, savedCost, seasonSavedKwh: savedKwh * days, seasonSavedCost: savedCost * days };
}
export function clock(min: number): string {
  const day = Math.floor(min / 1440), m = ((Math.round(min) % 1440) + 1440) % 1440;
  const t = `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  return day < 0 ? `${t} (evening before)` : t;
}
