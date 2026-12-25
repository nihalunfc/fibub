// Pure maths and data for the bed size chart (#T2238). No DOM.
// Mattress sizes: Wikipedia "Bed size" (US/Canada nominal, UK, Australia), Wakefit Indian size guide (India),
// Mattressman bedding size guide (UK duvets), common European widths at 200 cm long. Opened 2026-12-08.
// Sizes vary by maker by a centimetre or two; the page says so.
export const CM_PER_IN = 2.54;
export type Unit = 'in' | 'cm';
export type Bed = { id: string; name: string; w: number; l: number; duvet?: [number, number] };
export type Region = { id: string; name: string; unit: Unit; beds: Bed[] };

export const REGIONS: Region[] = [
  { id: 'us', name: 'US and Canada', unit: 'in', beds: [
    { id: 'twin', name: 'Twin', w: 38, l: 75 },
    { id: 'twinxl', name: 'Twin XL', w: 38, l: 80 },
    { id: 'full', name: 'Full (double)', w: 54, l: 75 },
    { id: 'queen', name: 'Queen', w: 60, l: 80 },
    { id: 'king', name: 'King', w: 76, l: 80 },
    { id: 'calking', name: 'California king', w: 72, l: 84 },
  ] },
  { id: 'uk', name: 'UK and Ireland', unit: 'cm', beds: [
    { id: 'smallsingle', name: 'Small single', w: 75, l: 190 },
    { id: 'single', name: 'Single', w: 90, l: 190, duvet: [135, 200] },
    { id: 'smalldouble', name: 'Small double', w: 120, l: 190, duvet: [170, 200] },
    { id: 'double', name: 'Double', w: 135, l: 190, duvet: [200, 200] },
    { id: 'king', name: 'King', w: 150, l: 200, duvet: [225, 220] },
    { id: 'superking', name: 'Super king', w: 180, l: 200, duvet: [260, 220] },
  ] },
  { id: 'eu', name: 'Europe (EU)', unit: 'cm', beds: [
    { id: 's90', name: 'Single 90', w: 90, l: 200 },
    { id: 's100', name: 'Single 100', w: 100, l: 200 },
    { id: 'd140', name: 'Double 140', w: 140, l: 200 },
    { id: 'd160', name: 'Double 160', w: 160, l: 200 },
    { id: 'd180', name: 'Double 180', w: 180, l: 200 },
    { id: 'd200', name: 'Double 200', w: 200, l: 200 },
  ] },
  { id: 'in', name: 'India', unit: 'in', beds: [
    { id: 'single', name: 'Single', w: 36, l: 72 },
    { id: 'singlelong', name: 'Single long', w: 36, l: 78 },
    { id: 'double', name: 'Double (diwan)', w: 48, l: 72 },
    { id: 'queen', name: 'Queen', w: 60, l: 72 },
    { id: 'queenlong', name: 'Queen long', w: 60, l: 78 },
    { id: 'king', name: 'King', w: 72, l: 72 },
    { id: 'kinglong', name: 'King long', w: 72, l: 78 },
  ] },
  { id: 'au', name: 'Australia and NZ', unit: 'cm', beds: [
    { id: 'single', name: 'Single', w: 92, l: 188 },
    { id: 'kingsingle', name: 'King single', w: 107, l: 203 },
    { id: 'double', name: 'Double', w: 138, l: 188 },
    { id: 'queen', name: 'Queen', w: 153, l: 203 },
    { id: 'king', name: 'King', w: 183, l: 203 },
    { id: 'superking', name: 'Super king', w: 204, l: 204 },
  ] },
];

export const toCm = (v: number, u: Unit) => (u === 'cm' ? v : v * CM_PER_IN);
export const fromCm = (cm: number, u: Unit) => (u === 'cm' ? cm : cm / CM_PER_IN);
export const region = (id: string) => REGIONS.find((r) => r.id === id) ?? REGIONS[0];
export const bed = (rid: string, bid: string) => { const r = region(rid); return r.beds.find((b) => b.id === bid) ?? r.beds[0]; };

/** Mattress size in cm, whatever the region's unit. */
export const bedCm = (rid: string, b: Bed) => { const u = region(rid).unit; return { w: toCm(b.w, u), l: toCm(b.l, u) }; };

/** Nearest bed in another region (by total width + length difference in cm). */
export function nearest(rid: string, b: Bed, other: string) {
  const me = bedCm(rid, b);
  let best: Bed | null = null, bestD = Infinity;
  for (const x of region(other).beds) {
    const c = bedCm(other, x);
    const d = Math.abs(c.w - me.w) + Math.abs(c.l - me.l);
    if (d < bestD) { bestD = d; best = x; }
  }
  const c = bedCm(other, best!);
  return { bed: best!, dw: c.w - me.w, dl: c.l - me.l };
}

// Pocket bands from mattress thickness (Purple bed sheet size guide, opened 2026-12-08):
// standard up to 12 in, deep pocket 13 to 17 in, extra deep 18 in or more.
export const POCKET_BANDS_IN = { standard: 12, deep: 17 };
export function pocketBand(thickIn: number): 'standard' | 'deep' | 'extra deep' {
  if (thickIn <= POCKET_BANDS_IN.standard) return 'standard';
  if (thickIn <= POCKET_BANDS_IN.deep) return 'deep';
  return 'extra deep';
}

export type SheetIn = { w: number; l: number; depth: number; topper: number; tuck: number; hang: number };
/** All in one unit (the caller's). tuck = flat sheet tucked under the mattress on each side; hang = duvet hang over each side.
 *  A fitted sheet's pocket must be at least the mattress plus topper thickness. */
export function sheets(i: SheetIn) {
  const thick = i.depth + i.topper;
  const pocket = thick;
  const flatW = i.w + 2 * (thick + i.tuck);
  const flatL = i.l + 2 * (thick + i.tuck);
  const duvetW = i.w + 2 * i.hang;
  return { thick, pocket, flatW, flatL, duvetW };
}
