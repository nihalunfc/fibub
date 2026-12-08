// UPS / battery backup runtime maths. Plain TypeScript, no DOM. #T2150
// Runtime (h) = battery Wh x usable depth x inverter efficiency x battery health / load W.
// Standard arithmetic; the defaults are typical figures to edit, not standards.
export const CHEMISTRIES = [
  { id: 'lead', name: 'Lead-acid or AGM (sealed UPS battery)', depth: 50 },
  { id: 'lifepo4', name: 'LiFePO4 (lithium iron phosphate)', depth: 80 },
  { id: 'liion', name: 'Lithium-ion', depth: 80 },
] as const;
/** Common UPS ratings in VA, used to suggest a size. */
export const UPS_VA = [350, 500, 650, 750, 850, 1000, 1200, 1500, 2000, 3000, 5000, 6000, 10000];

export interface RunIn { wh: number; loadW: number; depthPct: number; effPct: number; healthPct: number }
/** Energy in Wh from volts, amp-hours and how many identical batteries (series or parallel, the energy adds either way). */
export const packWh = (volts: number, ah: number, count = 1) => volts * ah * count;
export const usableWh = (i: Pick<RunIn, 'wh' | 'depthPct' | 'effPct' | 'healthPct'>) => i.wh * (i.depthPct / 100) * (i.effPct / 100) * (i.healthPct / 100);
export const runtimeHours = (i: RunIn) => (i.loadW > 0 ? usableWh(i) / i.loadW : NaN);
/** Battery Wh needed to carry loadW for the given hours. */
export const whNeeded = (loadW: number, hours: number, depthPct: number, effPct: number, healthPct: number) => (loadW * hours) / ((depthPct / 100) * (effPct / 100) * (healthPct / 100));
export const ahNeeded = (wh: number, volts: number) => wh / volts;
/** VA a load needs: watts / power factor. headroomPct keeps the UPS from running flat out (20 is a common rule). */
export const vaNeeded = (loadW: number, pf: number, headroomPct = 20) => (loadW / pf) / (1 - headroomPct / 100);
export const wattsFromVa = (va: number, pf: number) => va * pf;
export const nextUps = (va: number) => UPS_VA.find((u) => u >= va) ?? null;
/** Split hours into "2 h 15 min" style text. */
export const fmtDuration = (h: number) => {
  if (!Number.isFinite(h) || h < 0) return '';
  const m = Math.round(h * 60);
  if (m < 1) return 'under 1 minute';
  if (m < 60) return `${m} min`;
  const hh = Math.floor(m / 60), mm = m % 60;
  if (hh >= 48) return `${(h / 24).toFixed(1)} days`;
  return mm ? `${hh} h ${mm} min` : `${hh} h`;
};
