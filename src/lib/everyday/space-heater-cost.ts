// Running cost of a space heater, compared with a heat pump and a gas furnace for the same heat. Plain TypeScript, no DOM.
export const BTU_PER_KWH = 3412.14;
export const KWH_PER_THERM = 29.3071;
export type Opts = { watts: number; dutyPct: number; hoursPerDay: number; rate: number; daysPerMonth?: number; seasonDays: number; cop: number; gasPerTherm: number; furnaceEff: number };
export type Result = { ok: true; kwhHour: number; kwhDay: number; kwhMonth: number; kwhSeason: number; costHour: number; costDay: number; costMonth: number; costSeason: number;
  btuHour: number; hpDay: number; hpMonth: number; gasDay: number; gasMonth: number; tip: string } | { ok: false; msg: string };

export function heaterCost(o: Opts): Result {
  const bad = (m: string): Result => ({ ok: false, msg: m });
  if (!(o.watts > 0)) return bad('Type the heater watts (a number more than 0; many portable heaters are 1,500 W).');
  if (!(o.dutyPct > 0 && o.dutyPct <= 100)) return bad('Time the element is on must be between 1 and 100 percent.');
  if (!(o.hoursPerDay > 0 && o.hoursPerDay <= 24)) return bad('Hours per day must be more than 0 and at most 24.');
  if (!(o.rate >= 0) || !Number.isFinite(o.rate)) return bad('Type your electricity price per kWh (0 or more).');
  if (!(o.seasonDays > 0 && o.seasonDays <= 366)) return bad('Heating days must be between 1 and 366.');
  if (!(o.cop > 0) || !(o.furnaceEff > 0 && o.furnaceEff <= 1.2) || !(o.gasPerTherm >= 0)) return bad('Check the heat pump COP, furnace efficiency (0 to 1) and gas price.');
  const dm = o.daysPerMonth ?? 30.4;
  const kwhHour = (o.watts / 1000) * (o.dutyPct / 100);
  const kwhDay = kwhHour * o.hoursPerDay;
  const costHour = kwhHour * o.rate, costDay = kwhDay * o.rate;
  // Same heat from other sources: resistance heat is 100 percent efficient, so kWh of heat = kwhDay.
  const hpDay = (kwhDay / o.cop) * o.rate;
  const gasDay = (kwhDay / o.furnaceEff / KWH_PER_THERM) * o.gasPerTherm;
  const tip = o.watts > 1500 ? 'More than 1,500 W is above what a normal 15 A, 120 V socket should carry for hours: check the plug and the circuit.' : '';
  return { ok: true, kwhHour, kwhDay, kwhMonth: kwhDay * dm, kwhSeason: kwhDay * o.seasonDays, costHour, costDay, costMonth: costDay * dm, costSeason: costDay * o.seasonDays,
    btuHour: kwhHour * BTU_PER_KWH, hpDay, hpMonth: hpDay * dm, gasDay, gasMonth: gasDay * dm, tip };
}
