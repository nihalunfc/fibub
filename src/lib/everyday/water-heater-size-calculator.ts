// Water heater sizing (plain TypeScript). US units inside: gallons, gpm, degrees F. Source: DOE Energy Saver, "Sizing a New Water Heater".
export const GAL_L = 3.785411784;
export const USES = [ // gallons per use, from DOE Energy Saver
  { id: 'shower', name: 'Showers', gal: 20 },
  { id: 'shave', name: 'Shaves', gal: 2 },
  { id: 'hand', name: 'Hand dishwashing or food prep', gal: 3 },
  { id: 'dish', name: 'Automatic dishwasher loads', gal: 7 },
  { id: 'top', name: 'Clothes washer loads (top-loader)', gal: 25 },
  { id: 'hax', name: 'Clothes washer loads (front-loader / H-axis)', gal: 15 },
];
export const peakHourGallons = (counts: Record<string, number>) => USES.reduce((s, u) => s + u.gal * Math.max(0, counts[u.id] || 0), 0);
// Heat needed: 1 gallon of water weighs 8.34 lb and 1 BTU warms 1 lb by 1 F, so BTU/h = gpm x 60 x 8.34 x rise.
export const BTU_PER_GPM_F = 60 * 8.34;
export function tankless(gpm: number, inF: number, outF: number, effPct: number) {
  const rise = outF - inF;
  const btu = gpm * BTU_PER_GPM_F * rise;
  return { rise, btu, kw: btu / 3412.14, gasInput: btu / (effPct / 100) };
}
export const fToC = (f: number) => ((f - 32) * 5) / 9;
