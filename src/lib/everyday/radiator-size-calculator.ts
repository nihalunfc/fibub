// Room heat need and radiator output at the real water temperature. Plain TypeScript, no DOM. #T1866
export const BTU_PER_W = 3.412142; // 1 W = 3.412142 BTU/h
export const FT = 0.3048;
/** Rule-of-thumb heat need per cubic metre of room at 21 C inside and -1 C outside (22 K difference). */
export const LEVELS: { id: string; name: string; wm3: number }[] = [
  { id: 'good', name: 'Well insulated (new or fully upgraded)', wm3: 35 },
  { id: 'avg', name: 'Average (cavity walls, double glazing)', wm3: 45 },
  { id: 'poor', name: 'Poor (old, solid walls, little loft insulation)', wm3: 60 },
];
/** Window U-values in W/m2K; "modern double" is the baseline already inside the W per m3 figures. */
export const GLAZING: { id: string; name: string; u: number }[] = [
  { id: 'single', name: 'Single glazing', u: 4.8 },
  { id: 'olddouble', name: 'Older double glazing', u: 2.8 },
  { id: 'double', name: 'Modern double glazing', u: 1.6 },
  { id: 'triple', name: 'Triple glazing', u: 0.8 },
];
export const BASE_U = 1.6, BASE_DT = 22;
/** Multiplier by number of outside walls the room has. */
export const WALLS = [0.85, 1, 1.1, 1.2];
/** Flow / return water temperatures (C). 75/65 is the catalogue test condition (room 20 C, mean excess 50 K). */
export const WATER: { id: string; name: string; flow: number; ret: number }[] = [
  { id: '7565', name: 'Older gas boiler 75/65', flow: 75, ret: 65 },
  { id: '7050', name: 'Condensing boiler 70/50', flow: 70, ret: 50 },
  { id: '5545', name: 'Low temperature 55/45', flow: 55, ret: 45 },
  { id: '4535', name: 'Heat pump 45/35', flow: 45, ret: 35 },
];
export interface Need { w: number; btu: number; base: number; walls: number; glass: number; extra: number; dt: number }
export interface NeedIn { area: number; height: number; level: string; walls: number; glazed: number; glazing: string; tIn: number; tOut: number; extraPct: number }
/** Heat the room needs (watts) on the coldest design day. Area in m2, height in m. Null for sizes that make no sense. */
export function heatNeed(i: NeedIn): Need | null {
  const lv = LEVELS.find((l) => l.id === i.level), gl = GLAZING.find((g) => g.id === i.glazing);
  const ok = (v: number) => Number.isFinite(v);
  if (!lv || !gl || !(i.area > 0) || !(i.height > 0) || !ok(i.tIn) || !ok(i.tOut) || !(i.glazed >= 0) || !ok(i.extraPct)) return null;
  const dt = i.tIn - i.tOut;
  if (dt <= 0) return null;
  const base = i.area * i.height * lv.wm3 * (dt / BASE_DT);
  const walls = base * WALLS[Math.max(0, Math.min(3, Math.round(i.walls)))];
  const glass = i.glazed * (gl.u - BASE_U) * dt;
  const sub = Math.max(walls + glass, base * 0.5);
  const w = sub * (1 + i.extraPct / 100);
  return { w, btu: w * BTU_PER_W, base, walls: walls - base, glass, extra: w - sub, dt };
}
/** Mean water temperature minus room temperature (K). */
export const meanExcess = (flow: number, ret: number, room: number) => (flow + ret) / 2 - room;
/** EN 442 correction: output at excess dt as a share of the catalogue output at 50 K. n is about 1.3 for panel radiators. */
export const correction = (dt: number, n = 1.3) => (dt > 0 ? (dt / 50) ** n : 0);
/** Radiators needed when each has catalogue output q50 (W at 50 K). */
export const count = (needW: number, q50: number, factor: number) => (needW > 0 && q50 > 0 && factor > 0 ? Math.ceil(needW / (q50 * factor) - 1e-9) : 0);
/** Catalogue output (W at 50 K) each of `k` radiators must have. */
export const q50Each = (needW: number, k: number, factor: number) => (k > 0 && factor > 0 ? needW / k / factor : 0);
