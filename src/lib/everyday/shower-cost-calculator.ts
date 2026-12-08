// Pure maths for the shower cost calculator (#T2240). No DOM. Money in any currency.
// Energy to heat water: litres x 4.186 kJ/(kg K) x temperature rise / 3600 = kWh (1 litre of water is about 1 kg).
// Showerhead limits: WaterSense labelled heads use at most 2.0 US gal/min, 20% below the US federal 2.5 gal/min
// (EPA WaterSense showerhead tech sheet, opened 2026-12-08). Everything else is an editable estimate.
export const KJ_PER_KG_K = 4.186;
export const L_PER_USGAL = 3.785411784;
export const KWH_PER_THERM = 29.3071;
export const HEATERS = {
  electric: { name: 'Electric (tank or instant)', fuel: 'elec', eff: 0.9 },
  gas: { name: 'Gas boiler or water heater', fuel: 'gas', eff: 0.8 },
  heatpump: { name: 'Heat pump water heater', fuel: 'elec', eff: 3 },
} as const;
export type HeaterId = keyof typeof HEATERS;

export type In = {
  flow: number; // litres a minute
  minutes: number;
  perWeek: number; // showers a week in the home (all people)
  coldC: number; // water from the mains
  showerC: number; // water at the shower head (mixed)
  heater: HeaterId;
  eff: number; // efficiency or COP (1 = 100%)
  elec: number; // price per kWh
  gas: number; // price per kWh of gas
  water: number; // price per 1,000 litres (water plus sewer)
  lowFlow: number; // litres a minute of the low-flow head to compare
  cut: number; // minutes shorter to compare
};
export const DEFAULTS: In = { flow: 9, minutes: 8, perWeek: 7, coldC: 12, showerC: 40, heater: 'electric', eff: 0.9, elec: 0.15, gas: 0.06, water: 4, lowFlow: 7.6, cut: 2 };

export type Shower = { litres: number; heatKwh: number; fuelKwh: number; energy: number; water: number; total: number };
export function perShower(i: In): Shower {
  const litres = Math.max(0, i.flow) * Math.max(0, i.minutes);
  const rise = Math.max(0, i.showerC - i.coldC);
  const heatKwh = (litres * KJ_PER_KG_K * rise) / 3600;
  const eff = i.eff > 0 ? i.eff : 1;
  const fuelKwh = heatKwh / eff;
  const price = HEATERS[i.heater].fuel === 'gas' ? i.gas : i.elec;
  const energy = fuelKwh * price;
  const water = (litres / 1000) * i.water;
  return { litres, heatKwh, fuelKwh, energy, water, total: energy + water };
}
export const WEEKS = 52;
export function calc(i: In) {
  const s = perShower(i);
  const n = i.perWeek * WEEKS;
  const low = perShower({ ...i, flow: Math.min(i.flow, i.lowFlow) });
  const short = perShower({ ...i, minutes: Math.max(0, i.minutes - i.cut) });
  const both = perShower({ ...i, flow: Math.min(i.flow, i.lowFlow), minutes: Math.max(0, i.minutes - i.cut) });
  return {
    shower: s, showersYear: n, week: s.total * i.perWeek, year: s.total * n, litresYear: s.litres * n, kwhYear: s.fuelKwh * n,
    lowSave: (s.total - low.total) * n, shortSave: (s.total - short.total) * n, bothSave: (s.total - both.total) * n,
    bothLitres: (s.litres - both.litres) * n,
  };
}
/** Share of the shower water that comes from the hot tap, for a heater set to hotC. */
export const hotShare = (coldC: number, showerC: number, hotC: number) => (hotC > coldC ? Math.min(1, Math.max(0, (showerC - coldC) / (hotC - coldC))) : 1);
