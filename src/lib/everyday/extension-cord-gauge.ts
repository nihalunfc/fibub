// Extension cord wire gauge from load, length and allowed voltage drop. Plain TypeScript, no DOM.
// Copper resistance in ohms per 1,000 ft at about 20 C (standard AWG table). Cord ratings (amps) follow the
// flexible-cord ampacity column for 3 conductors (NEC Table 400.5(A)(1), not re-opened 2026-12-08: check the cord's own label).
export const GAUGES = [
  { awg: 18, ohmsPerKft: 6.385, amps: 7 },
  { awg: 16, ohmsPerKft: 4.016, amps: 10 },
  { awg: 14, ohmsPerKft: 2.525, amps: 15 },
  { awg: 12, ohmsPerKft: 1.588, amps: 20 },
  { awg: 10, ohmsPerKft: 0.9989, amps: 25 },
  { awg: 8, ohmsPerKft: 0.6282, amps: 35 },
] as const;
export const FT_PER_M = 3.28084;

export type Row = { awg: number; ratedAmps: number; dropV: number; dropPct: number; okAmps: boolean; okDrop: boolean; ok: boolean };
export type Result = { ok: true; amps: number; lengthFt: number; rows: Row[]; pick: Row | null; warn: string[] } | { ok: false; msg: string };

/** amps: load current. lengthFt: cord length. limitPct: allowed voltage drop. continuous: derate the cord rating to 80%. */
export function cordGauge(amps: number, volts: number, lengthFt: number, limitPct: number, continuous: boolean): Result {
  if (!(volts > 0)) return { ok: false, msg: 'Pick the supply voltage (120 or 230 V).' };
  if (!(amps > 0) || !Number.isFinite(amps)) return { ok: false, msg: 'Type the load as a number more than 0 (amps or watts).' };
  if (!(lengthFt > 0) || !Number.isFinite(lengthFt)) return { ok: false, msg: 'Type the cord length as a number more than 0.' };
  if (!(limitPct > 0 && limitPct <= 20)) return { ok: false, msg: 'Allowed voltage drop must be more than 0 and at most 20 percent.' };
  const rows: Row[] = GAUGES.map((g) => {
    const dropV = (2 * lengthFt * g.ohmsPerKft / 1000) * amps; // out and back
    const dropPct = (dropV / volts) * 100;
    const rated = continuous ? g.amps * 0.8 : g.amps;
    const okAmps = amps <= rated, okDrop = dropPct <= limitPct;
    return { awg: g.awg, ratedAmps: g.amps, dropV, dropPct, okAmps, okDrop, ok: okAmps && okDrop };
  });
  const pick = rows.find((r) => r.ok) || null;
  const warn: string[] = [];
  if (!pick) warn.push('No common cord gauge fits. Use a shorter cord, a lower load, or ask an electrician about a fixed circuit.');
  if (amps > 15 && volts < 150) warn.push('Over 15 A is more than a normal 120 V household socket and plug are made for.');
  if (lengthFt > 100) warn.push('Cords over 100 ft are rarely a good idea: move the power closer if you can.');
  return { ok: true, amps, lengthFt, rows, pick, warn };
}
export const wattsToAmps = (w: number, v: number) => w / v;
