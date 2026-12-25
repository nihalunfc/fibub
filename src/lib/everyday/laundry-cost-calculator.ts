// Pure maths for the laundry cost calculator (#T2204). No DOM. Money in any currency.
export const KJ_PER_KG_K = 4.186; // specific heat of water, kJ per kg per kelvin (physics constant)
export const HOT_SHARE = { cold: 0, warm: 0.5, hot: 1 } as const; // share of the wash water that comes hot
export type Temp = keyof typeof HOT_SHARE;
export const DRYERS = {
  electric: { name: 'Electric vented dryer', kwh: 2.5, gas: false },
  heatpump: { name: 'Heat pump dryer', kwh: 1, gas: false },
  gas: { name: 'Gas dryer', kwh: 3, gas: true }, // kWh of gas heat per load
  none: { name: 'Line or rack (no dryer)', kwh: 0, gas: false },
} as const;
export type DryerId = keyof typeof DRYERS;

export type In = {
  loads: number; // loads a week
  washKwh: number; // washer motor electricity per load
  waterL: number; // litres of water per load
  temp: Temp;
  heatDeltaC: number; // how many degrees the hot water is heated (15 to 50 = 35)
  heater: 'electric' | 'gas';
  heaterEff: number; // 1 = 100%
  dryer: DryerId;
  dryKwh: number; // dryer energy per load (kWh)
  dryShare: number; // share of loads that go in the dryer, 0 to 1
  elec: number; // price per kWh
  gas: number; // price per kWh of gas
  water: number; // price per 1000 litres
  soap: number; // detergent per load
  lmWash: number; // laundromat price per wash
  lmDry: number; // laundromat price per dry
};
export const DEFAULTS: In = { loads: 5, washKwh: 0.3, waterL: 50, temp: 'warm', heatDeltaC: 35, heater: 'electric', heaterEff: 1, dryer: 'electric', dryKwh: 2.5, dryShare: 1, elec: 0.15, gas: 0.07, water: 3, soap: 0.25, lmWash: 3.5, lmDry: 2.5 };

export type Load = { motor: number; heating: number; water: number; soap: number; dryer: number; total: number; heatKwh: number };
/** cost of one load, by part */
export function perLoad(i: In): Load {
  const heatThermal = (HOT_SHARE[i.temp] * i.waterL * KJ_PER_KG_K * i.heatDeltaC) / 3600; // kWh of heat in the water
  const eff = i.heaterEff > 0 ? i.heaterEff : 1;
  const heatFuel = heatThermal / eff;
  const motor = i.washKwh * i.elec;
  const heating = heatFuel * (i.heater === 'gas' ? i.gas : i.elec);
  const water = (i.waterL / 1000) * i.water;
  const d = DRYERS[i.dryer];
  const dryer = d.kwh === 0 ? 0 : i.dryKwh * (d.gas ? i.gas : i.elec) * i.dryShare;
  const total = motor + heating + water + i.soap + dryer;
  return { motor, heating, water, soap: i.soap, dryer, total, heatKwh: heatFuel };
}
export const WEEKS = 52;
export type Result = { load: Load; week: number; month: number; year: number; coldSave: number; lineSave: number; bothSave: number; laundromatLoad: number; laundromatYear: number; homeVsLaundromat: number };
export function calc(i: In): Result {
  const load = perLoad(i);
  const year = load.total * i.loads * WEEKS;
  const cold = perLoad({ ...i, temp: 'cold' }).total;
  const line = perLoad({ ...i, dryer: 'none' }).total;
  const both = perLoad({ ...i, temp: 'cold', dryer: 'none' }).total;
  const lmLoad = i.lmWash + i.lmDry * i.dryShare;
  const laundromatYear = lmLoad * i.loads * WEEKS;
  return {
    load, week: load.total * i.loads, month: year / 12, year,
    coldSave: (load.total - cold) * i.loads * WEEKS, lineSave: (load.total - line) * i.loads * WEEKS, bothSave: (load.total - both) * i.loads * WEEKS,
    laundromatLoad: lmLoad, laundromatYear, homeVsLaundromat: laundromatYear - year,
  };
}
