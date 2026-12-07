// Heating size: rule-of-thumb BTU per sq ft by climate zone, or volume x temperature difference x a leakiness factor.
export const SQFT = 10.7639, FT = 3.28084, BTU_W = 3.41214;
// Rounded mid-points of widely published BTU/h per sq ft bands (zone 1 mild to zone 6 very cold).
export const ZONES: { id: number; per: number; name: string; design: string }[] = [
  { id: 1, per: 30, name: 'Zone 1: very mild (Gulf, Florida, southern coast)', design: 'about 40 °F / 4 °C' },
  { id: 2, per: 35, name: 'Zone 2: mild', design: 'about 30 °F / -1 °C' },
  { id: 3, per: 40, name: 'Zone 3: cool', design: 'about 20 °F / -7 °C' },
  { id: 4, per: 45, name: 'Zone 4: cold winters', design: 'about 10 °F / -12 °C' },
  { id: 5, per: 50, name: 'Zone 5: very cold', design: 'about 0 °F / -18 °C' },
  { id: 6, per: 55, name: 'Zone 6: coldest (northern prairies, far north)', design: 'about -10 °F / -23 °C' },
];
export const INS_ZONE: Record<string, number> = { good: 0.85, avg: 1, poor: 1.25 };
// BTU/h lost per cubic foot per degree F of difference (whole-house leakiness).
export const INS_VOL: Record<string, number> = { good: 0.05, avg: 0.07, poor: 0.1 };
export const FURNACE_INPUT = [40000, 60000, 80000, 100000, 120000, 140000];
export const TONS = [1.5, 2, 2.5, 3, 3.5, 4, 5];

export type HeatIn = { sqft: number; hFt: number; ins: string; mode: 'zone' | 'temp'; zone: number; outF: number; inF: number };
export function heatNeed(i: HeatIn): number {
  const hf = i.hFt > 8 ? i.hFt / 8 : 1;
  if (i.mode === 'zone') {
    const z = ZONES.find((z) => z.id === i.zone) || ZONES[3];
    return Math.round(i.sqft * z.per * hf * INS_ZONE[i.ins]);
  }
  const dT = Math.max(0, i.inF - i.outF);
  return Math.round(i.sqft * Math.max(i.hFt, 0) * dT * INS_VOL[i.ins]);
}
export const nextUp = (list: number[], v: number) => list.find((x) => x >= v) ?? 0;
export const furnaceInput = (out: number, afue: number) => out / (afue / 100);
export const toKw = (btu: number) => btu / BTU_W / 1000;
