// Bike gear maths. Wheel size from the ISO/ETRTO bead seat diameter and tyre width (rolled-out size is a little
// smaller than this in real life because tyres squash under load, so treat speeds as close, not exact).
export const MM_PER_IN = 25.4;
export type Wheel = { iso: number; tyre: number };
export type Preset = { id: string; name: string; iso: number; tyre: number };
export const WHEELS: Preset[] = [
  { id: '700-25', name: '700c, 25 mm tyre (road)', iso: 622, tyre: 25 },
  { id: '700-28', name: '700c, 28 mm tyre (road)', iso: 622, tyre: 28 },
  { id: '700-32', name: '700c, 32 mm tyre (hybrid)', iso: 622, tyre: 32 },
  { id: '700-40', name: '700c, 40 mm tyre (gravel, trekking)', iso: 622, tyre: 40 },
  { id: '650b-47', name: '650b (27.5 in), 47 mm tyre (gravel)', iso: 584, tyre: 47 },
  { id: '275-57', name: '27.5 in, 2.25 in tyre (mountain bike)', iso: 584, tyre: 57 },
  { id: '29-57', name: '29 in, 2.25 in tyre (mountain bike)', iso: 622, tyre: 57 },
  { id: '26-50', name: '26 in, 2.0 in tyre (older mountain bike)', iso: 559, tyre: 50 },
  { id: '24', name: '24 in, 1.75 in tyre (kids)', iso: 507, tyre: 44 },
  { id: '20-37', name: '20 in BMX or small wheel, 37 mm', iso: 406, tyre: 37 },
];
export type CassettePreset = { id: string; name: string; cogs: number[] };
export const CASSETTES: CassettePreset[] = [
  { id: 'road-11-28', name: 'Road 11-speed, 11-28', cogs: [11, 12, 13, 14, 15, 17, 19, 21, 23, 25, 28] },
  { id: 'road-11-34', name: 'Road 11-speed, 11-34', cogs: [11, 12, 13, 14, 15, 17, 19, 21, 24, 27, 30, 34] },
  { id: 'road-12-25', name: 'Road 12-speed, 11-25', cogs: [11, 12, 13, 14, 15, 16, 17, 18, 19, 21, 23, 25] },
  { id: 'mtb-10-50', name: '1x 12-speed, 10-50', cogs: [10, 12, 14, 16, 18, 21, 24, 28, 32, 36, 42, 50] },
  { id: 'mtb-11-42', name: 'MTB 11-speed, 11-42', cogs: [11, 13, 15, 17, 19, 21, 24, 28, 32, 37, 42] },
  { id: 'hybrid-7', name: 'Older 7-speed, 12-28', cogs: [12, 14, 16, 18, 21, 24, 28] },
];
export const CHAINRINGS: { id: string; name: string; rings: number[] }[] = [
  { id: 'std', name: 'Road standard 53/39', rings: [53, 39] },
  { id: 'compact', name: 'Road compact 50/34', rings: [50, 34] },
  { id: 'sub', name: 'Sub-compact 46/30', rings: [46, 30] },
  { id: 'gravel', name: 'Gravel 1x 42', rings: [42] },
  { id: 'one40', name: '1x 40', rings: [40] },
  { id: 'trip', name: 'Triple 48/36/26', rings: [48, 36, 26] },
];

/** Read a list of whole tooth counts from text like "50, 34" or "11 12 13". Returns null if anything is not a count of 5 to 120. */
export function parseTeeth(s: string): number[] | null {
  const parts = s.split(/[\s,;/]+/).filter(Boolean);
  if (!parts.length || parts.length > 30) return null;
  const out: number[] = [];
  for (const p of parts) { const n = Number(p); if (!Number.isInteger(n) || n < 5 || n > 120) return null; out.push(n); }
  return out;
}

export const rollDiameterMm = (w: Wheel) => w.iso + 2 * w.tyre;
export const circumferenceM = (w: Wheel) => (Math.PI * rollDiameterMm(w)) / 1000;

export type Gear = { ring: number; cog: number; ratio: number; inches: number; metres: number; gain: number; speeds: number[]; step?: number; near?: boolean };
/** All gears for the chainrings and cogs, sorted from the easiest ratio to the hardest. */
export function gears(rings: number[], cogs: number[], w: Wheel, crankMm: number, rpms: number[], nearPct = 3): Gear[] {
  const diam = rollDiameterMm(w), circ = circumferenceM(w);
  const list: Gear[] = [];
  for (const ring of rings) for (const cog of cogs) {
    const ratio = ring / cog;
    list.push({ ring, cog, ratio, inches: (ratio * diam) / MM_PER_IN, metres: ratio * circ, gain: (ratio * (diam / 2)) / crankMm, speeds: rpms.map((r) => ratio * circ * r * 60 / 1000) });
  }
  list.sort((a, b) => a.ratio - b.ratio || a.ring - b.ring);
  for (let i = 1; i < list.length; i++) {
    const step = (list[i].ratio / list[i - 1].ratio - 1) * 100;
    list[i].step = step;
    if (step < nearPct && list[i].ring !== list[i - 1].ring) { list[i].near = true; list[i - 1].near = true; }
  }
  return list;
}
export const kmhToMph = (v: number) => v / 1.609344;

export type Summary = { count: number; distinct: number; low: Gear; high: Gear; rangePct: number; overlaps: number; biggestStep: number };
export function summarise(list: Gear[]): Summary {
  const low = list[0], high = list[list.length - 1];
  const distinct = new Set(list.map((g) => g.ratio.toFixed(3))).size;
  const steps = list.slice(1).map((g) => g.step ?? 0).filter((s) => s > 0.05);
  return { count: list.length, distinct, low, high, rangePct: (high.ratio / low.ratio) * 100, overlaps: list.filter((g) => g.near).length, biggestStep: steps.length ? Math.max(...steps) : 0 };
}
