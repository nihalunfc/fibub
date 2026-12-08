// Bike tyre pressure estimate for #T2133. Plain TypeScript, no DOM. An estimate, not a rule.
// Idea (checked 2026-12-08, renehersecycles.com "Tire pressure take-home"): Frank Berto's chart aims at about 15% tyre drop and
// chart weights are per wheel; wider tyres need less pressure, rough ground and gravel allow less, supple tubeless casings run lower.
// The formula below is fibub's own simple fit, not the Berto, SILCA or Rene Herse calculator:
// psi = 230 x wheel load (kg) / width (mm)^1.5, then x surface and tubeless factors. 230 gives about 62 psi for a 40 kg rear wheel on a 28 mm road tyre.
export type Surface = 'road' | 'gravel' | 'mtb';
export const PSI_PER_BAR = 14.5037738;
export const SURFACE: Record<Surface, number> = { road: 1, gravel: 0.85, mtb: 0.8 };
export const TUBELESS = 0.9;
export const LB_PER_KG = 2.2046226;
export const MM_PER_IN = 25.4;
export interface TyreIn { riderKg: number; bikeKg: number; kitKg: number; widthMm: number; surface: Surface; tubeless: boolean; rearPct: number; }
export interface TyreOut { front: number; rear: number; frontLoad: number; rearLoad: number; }
export function psiFor(loadKg: number, widthMm: number, surface: Surface, tubeless: boolean) {
  return (230 * loadKg) / Math.pow(widthMm, 1.5) * SURFACE[surface] * (tubeless ? TUBELESS : 1);
}
export function pressures(i: TyreIn): TyreOut {
  const total = i.riderKg + i.bikeKg + i.kitKg;
  const rearLoad = (total * i.rearPct) / 100, frontLoad = total - rearLoad;
  return { rear: psiFor(rearLoad, i.widthMm, i.surface, i.tubeless), front: psiFor(frontLoad, i.widthMm, i.surface, i.tubeless), frontLoad, rearLoad };
}
export const toBar = (psi: number) => psi / PSI_PER_BAR;
