// Battery pack maths: cells in series (S) and parallel (P). Plain TypeScript, no DOM.
export type Chem = { id: string; name: string; nom: number; full: number; empty: number; dod: number };
// Per-cell volts: nominal, fully charged, empty (cut-off). "dod" is a common usable fraction for daily use.
export const CHEMS: Chem[] = [
  { id: 'liion', name: 'Li-ion (NMC, 18650)', nom: 3.6, full: 4.2, empty: 3.0, dod: 0.8 },
  { id: 'lifepo4', name: 'LiFePO4', nom: 3.2, full: 3.65, empty: 2.5, dod: 0.9 },
  { id: 'nimh', name: 'NiMH', nom: 1.2, full: 1.4, empty: 1.0, dod: 0.8 },
  { id: 'lead', name: 'Lead-acid (per 2 V cell)', nom: 2.0, full: 2.15, empty: 1.75, dod: 0.5 },
];

export type PackIn = { s: number; p: number; vNom: number; vFull: number; vEmpty: number; cellAh: number; cRate: number };
export function pack(i: PackIn) {
  const cells = i.s * i.p, ah = i.p * i.cellAh, vNom = i.s * i.vNom;
  const wh = vNom * ah, maxA = ah * i.cRate;
  return { cells, ah, wh, kwh: wh / 1000, vNom, vFull: i.s * i.vFull, vEmpty: i.s * i.vEmpty, maxA, maxW: vNom * maxA };
}
/** Hours a pack can run a load. dod and eff are fractions (0.8 = 80%). eff is the inverter or converter efficiency. */
export function runtime(wh: number, loadW: number, dod: number, eff: number) {
  const usable = wh * dod, hours = (usable * eff) / loadW;
  return { usable, hours, batteryDrawW: loadW / eff };
}
/** Cells in series and parallel for a target pack voltage and capacity. */
export function plan(targetV: number, targetAh: number, cellV: number, cellAh: number) {
  const s = Math.max(1, Math.round(targetV / cellV)), p = Math.max(1, Math.ceil(targetAh / cellAh - 1e-9));
  return { s, p, cells: s * p };
}
/** Format hours as "3 h 41 min". */
export function hm(h: number) {
  if (!Number.isFinite(h)) return '-';
  const m = Math.round(h * 60);
  return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`;
}
