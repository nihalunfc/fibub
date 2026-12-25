// Amps, watts, volts and kVA for DC, single-phase AC and three-phase AC. Plain TypeScript, no DOM.
export type System = 'dc' | 'ac1' | 'ac3';
export type Known = 'amps' | 'watts' | 'kva';
export const SQRT3 = Math.sqrt(3);

export type Result = { ok: true; amps: number; watts: number; kva: number | null; kw: number; formula: string[] } | { ok: false; msg: string };

/** Given volts, the system, a power factor and ONE known value (amps, watts or kVA), work out the rest. */
export function solve(system: System, volts: number, pf: number, known: Known, value: number): Result {
  if (!(volts > 0)) return { ok: false, msg: 'Type the voltage (a number more than 0).' };
  if (!(value >= 0) || !Number.isFinite(value)) return { ok: false, msg: `Type the ${known === 'amps' ? 'current in amps' : known === 'watts' ? 'power in watts' : 'apparent power in kVA'} (a number, 0 or more).` };
  if (system !== 'dc' && !(pf > 0 && pf <= 1)) return { ok: false, msg: 'Power factor must be above 0 and at most 1 (for example 0.8 or 1).' };
  if (system === 'dc' && known === 'kva') return { ok: false, msg: 'DC has no kVA: pick amps or watts.' };
  const k = system === 'ac3' ? SQRT3 : 1, p = system === 'dc' ? 1 : pf;
  const vk = volts * k; // volts times 1 or root 3
  const vs = system === 'ac3' ? `√3 × ${fmt(volts)} V` : `${fmt(volts)} V`;
  let amps: number, watts: number, kva: number | null = null;
  const formula: string[] = [];
  if (known === 'amps') {
    amps = value; watts = vk * amps * p; kva = system === 'dc' ? null : vk * amps / 1000;
    formula.push(system === 'dc' ? `W = V × A = ${fmt(volts)} × ${fmt(amps)}` : `W = ${vs} × ${fmt(amps)} A × ${fmt(p)}`);
  } else if (known === 'watts') {
    watts = value; amps = watts / (vk * p); kva = system === 'dc' ? null : vk * amps / 1000;
    formula.push(system === 'dc' ? `A = W ÷ V = ${fmt(watts)} ÷ ${fmt(volts)}` : `A = ${fmt(watts)} W ÷ (${vs} × ${fmt(p)})`);
  } else {
    kva = value; amps = (kva * 1000) / vk; watts = kva * 1000 * p;
    formula.push(`A = ${fmt(kva)} kVA × 1000 ÷ (${vs})`, `W = kVA × 1000 × ${fmt(p)}`);
  }
  return { ok: true, amps, watts, kva, kw: watts / 1000, formula };
}
function fmt(v: number) { return String(+v.toPrecision(6)); }
