// Solar panel sizing (plain TypeScript). Output = kW x peak sun hours x 365 x (1 - losses).
export const SQFT = 10.7639;
export type SolarIn = { useKwh: number; sunHours: number; panelW: number; panelM2: number; roofM2: number; lossPct: number; costPerW: number; price: number };
export function solar(i: SolarIn) {
  const perKw = i.sunHours * 365 * (1 - i.lossPct / 100); // kWh a year from each kW of panels
  const needKw = i.useKwh / perKw;
  const needPanels = Math.ceil((needKw * 1000) / i.panelW - 1e-9);
  const maxPanels = i.roofM2 > 0 ? Math.floor(i.roofM2 / i.panelM2 + 1e-9) : Infinity;
  const panels = Math.min(needPanels, maxPanels);
  const kw = (panels * i.panelW) / 1000;
  const yearKwh = kw * perKw;
  const cost = kw * 1000 * i.costPerW;
  const saving = Math.min(yearKwh, i.useKwh) * i.price; // simple: each kWh made offsets a kWh bought, up to your own use (extra kWh are not counted)
  return { perKw, needKw, needPanels, maxPanels, panels, kw, yearKwh, cover: (yearKwh / i.useKwh) * 100, area: panels * i.panelM2, eff: i.panelW / (i.panelM2 * 1000) * 100, cost, saving, payback: saving > 0 ? cost / saving : Infinity, limited: panels < needPanels };
}
