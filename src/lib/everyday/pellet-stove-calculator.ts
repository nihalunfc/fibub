// Pellet stove maths. Plain TypeScript, no DOM. #T1992
export const BTU_KWH = 3412.14, LB_KG = 0.45359237;
/** Heat content (BTU per unit) and typical seasonal efficiency of other ways to heat. Editable defaults. */
export const FUELS = [
  { id: 'gas', name: 'Natural gas', unit: 'therm', btu: 100000, eff: 0.92, price: 1.5 },
  { id: 'oil', name: 'Heating oil', unit: 'US gallon', btu: 138500, eff: 0.83, price: 3.8 },
  { id: 'propane', name: 'Propane', unit: 'US gallon', btu: 91500, eff: 0.9, price: 2.6 },
  { id: 'elec', name: 'Electric heaters', unit: 'kWh', btu: BTU_KWH, eff: 1, price: 0.17 },
  { id: 'hp', name: 'Heat pump (COP 3)', unit: 'kWh', btu: BTU_KWH, eff: 3, price: 0.17 },
] as const;
/** Heat the home needs in a season (BTU) from the peak load at a design temperature difference and the heating degree days (deg F days). */
export const seasonHeat = (areaSqft: number, btuPerSqft: number, designDeltaF: number, hddF: number, sharePct: number) =>
  areaSqft > 0 && btuPerSqft > 0 && designDeltaF > 0 && hddF >= 0 ? ((areaSqft * btuPerSqft) / designDeltaF) * hddF * 24 * (sharePct / 100) : NaN;
/** Heat delivered by a fuel you use today (amount x heat content x efficiency). */
export const deliveredFrom = (amount: number, btuPerUnit: number, eff: number) => (amount >= 0 && btuPerUnit > 0 && eff > 0 ? amount * btuPerUnit * eff : NaN);
export type Pellets = { bags: number; lb: number; tons: number; pallets: number; cost: number; perBagHeat: number };
/** Bags of pellets for a delivered heat (BTU): bag weight lb, heat content BTU/lb, stove efficiency 0..1. */
export function pellets(heatBtu: number, bagLb: number, btuLb: number, eff: number, pricePerTon: number): Pellets {
  const perBagHeat = bagLb * btuLb * eff;
  const bags = heatBtu / perBagHeat, lb = bags * bagLb, tons = lb / 2000;
  return { bags, lb, tons, pallets: tons, cost: tons * pricePerTon, perBagHeat };
}
/** Cost to deliver the same heat from another fuel. */
export const fuelCost = (heatBtu: number, btu: number, eff: number, price: number) => (heatBtu / (btu * eff)) * price;
