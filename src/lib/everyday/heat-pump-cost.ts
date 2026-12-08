// Yearly heating cost of a heat pump against gas, oil and electric baseboard. No DOM.
export const BTU_PER_KWH = 3412.14;
export const KWH_BTU = BTU_PER_KWH;
// Energy per fuel unit in BTU (US Energy Information Administration energy units, rounded).
export const GAS_UNITS = { therm: 100000, m3: 36589, gj: 947817, kwh: BTU_PER_KWH } as const;
export const OIL_UNITS = { gal: 138500, litre: 36588 } as const;
export type GasUnit = keyof typeof GAS_UNITS;
export type OilUnit = keyof typeof OIL_UNITS;
/** Seasonal COP from HSPF (BTU per watt-hour): COP = HSPF / 3.412. */
export const copFromHspf = (hspf: number) => hspf / BTU_PER_KWH * 1000;
/** Yearly heat the home needs in BTU: heat loss per degree x 24 h x heating degree days. */
export function annualHeatBtu(designLoadBtuH: number, indoorF: number, designOutF: number, hddF: number) {
  const dT = indoorF - designOutF;
  if (!(dT > 0)) return NaN;
  return (designLoadBtuH / dT) * 24 * hddF;
}
export type Prices = { elec: number; gas: number; gasUnit: GasUnit; oil: number; oilUnit: OilUnit };
export type Eff = { cop: number; afueGas: number; afueOil: number };
export function costs(heatBtu: number, p: Prices, e: Eff) {
  const kwhHp = heatBtu / (e.cop * BTU_PER_KWH);
  const kwhBase = heatBtu / BTU_PER_KWH;
  const gasUnits = heatBtu / (e.afueGas * GAS_UNITS[p.gasUnit]);
  const oilUnits = heatBtu / (e.afueOil * OIL_UNITS[p.oilUnit]);
  return {
    heatPump: { amount: kwhHp, cost: kwhHp * p.elec },
    gas: { amount: gasUnits, cost: gasUnits * p.gas },
    oil: { amount: oilUnits, cost: oilUnits * p.oil },
    baseboard: { amount: kwhBase, cost: kwhBase * p.elec },
  };
}
/** Years to pay back an extra install cost from a yearly saving; NaN if there is no saving. */
export const payback = (extra: number, saving: number) => (saving > 0 && extra > 0 ? extra / saving : NaN);
