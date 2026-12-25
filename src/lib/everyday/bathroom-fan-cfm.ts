// Bathroom exhaust fan and range hood sizing. Plain TypeScript, no DOM. #T2152
// Bathroom (HVI rules as widely published): up to 100 sq ft with a 8 ft ceiling, 1 cfm per sq ft, at least 50 cfm;
// bigger rooms add up fixtures (toilet 50, shower 50, tub 50, jetted tub 100); or 8 air changes an hour.
// Kitchen hood (rules of thumb): electric range 100 cfm per foot of range width; gas range total burner BTU/h / 100.
export const SQFT = 0.09290304, FT = 0.3048, M3 = 35.3146667, CFM_LS = 0.47194745;
export const FIXTURES = [
  { id: 'toilet', name: 'Toilet', cfm: 50 },
  { id: 'shower', name: 'Shower', cfm: 50 },
  { id: 'tub', name: 'Bathtub', cfm: 50 },
  { id: 'jet', name: 'Jetted tub', cfm: 100 },
] as const;
export const FAN_SIZES = [50, 70, 80, 90, 110, 130, 150, 200];
export const HOOD_SIZES = [150, 200, 250, 300, 400, 600, 800, 1000, 1200];
export const ACH = 8;
export const areaCfm = (sqft: number) => Math.max(50, sqft);
export const achCfm = (cubicFt: number, ach = ACH) => Math.max(50, (cubicFt * ach) / 60);
export const fixtureCfm = (counts: Record<string, number>) => FIXTURES.reduce((s, f) => s + f.cfm * Math.max(0, counts[f.id] || 0), 0);
export interface BathIn { sqft: number; ceilFt: number; counts: Record<string, number>; ach?: number }
export function bathroom(i: BathIn) {
  const area = areaCfm(i.sqft), vol = achCfm(i.sqft * i.ceilFt, i.ach ?? ACH), fix = fixtureCfm(i.counts);
  const big = i.sqft > 100;
  // Small rooms: area rule; bigger rooms: fixtures. Always at least the air-change figure when the ceiling is high.
  const base = big ? Math.max(fix, 50) : area;
  const tall = i.ceilFt > 8 ? vol : 0;
  const need = Math.max(base, tall);
  return { area, vol, fix, big, need, pick: nextSize(need, FAN_SIZES) };
}
export const nextSize = (x: number, list: number[]) => list.find((s) => s >= x - 1e-9) ?? null;
export function hood(kind: 'electric' | 'gas', widthIn: number, btu: number) {
  const byWidth = (100 * widthIn) / 12;
  const byBtu = kind === 'gas' ? btu / 100 : 0;
  const need = Math.max(byWidth, byBtu);
  return { byWidth, byBtu, need, pick: nextSize(need, HOOD_SIZES) };
}
/** Smallest round duct (in, whole inches from 4) that keeps velocity at or under fpm. */
export function ductFor(cfm: number, fpm = 700) {
  const d = Math.sqrt((4 * cfm * 144) / (Math.PI * fpm));
  return Math.max(4, Math.ceil(d - 1e-9));
}
export const velocity = (cfm: number, dIn: number) => (cfm * 144) / (Math.PI * dIn * dIn / 4);
